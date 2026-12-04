// Miron Hub — главный процесс
const { app, BrowserWindow, ipcMain, shell, dialog, net, nativeTheme, Tray, Menu, nativeImage, session, Notification, globalShortcut, screen, desktopCapturer, clipboard } = require('electron');
const path = require('path');
const fs = require('fs');
const fsp = fs.promises;
const { spawn, execFile } = require('child_process');
const { PROJECTS, HUB_REPO } = require('./src/projects.js');

const OS = process.platform === 'win32' ? 'win' : process.platform === 'darwin' ? 'mac' : 'linux';
const ARCH = process.arch === 'arm64' ? 'arm64' : 'x64';
const UD = () => app.getPath('userData');
const P = id => PROJECTS.find(p => p.id === id);

if (!app.requestSingleInstanceLock()) app.quit();

let win = null;
let state = { installed: {}, settings: { lang: 'ru', theme: 'studio', dir: '', tray: true, autostart: false, sound: true, splash: true }, seen: {} };
let tray = null, quitting = false;
const running = new Map();
const busy = new Map();

// ---------- хранилище ----------
const STATE = () => path.join(UD(), 'hub-state.json');
function loadState() {
  try { const s = JSON.parse(fs.readFileSync(STATE(), 'utf8')); state = { ...state, ...s, settings: { ...state.settings, ...s.settings } }; if (!state.settings.themeMig5) { state.settings.themeMig5 = 1; if (['dark', 'craft'].includes(state.settings.theme)) state.settings.theme = 'cinema'; } } catch {}
}
let saveT = null;
function saveState() {
  clearTimeout(saveT);
  saveT = setTimeout(() => fsp.writeFile(STATE(), JSON.stringify(state, null, 1)).catch(() => {}), 150);
}
const libDir = () => state.settings.dir || path.join(UD(), 'Library');

// ---------- GitHub ----------
const CACHE = () => path.join(UD(), 'gh-cache.json');
let cache = null;
function readCache() { if (!cache) { try { cache = JSON.parse(fs.readFileSync(CACHE(), 'utf8')); } catch { cache = {}; } } return cache; }
async function ghJSON(url, maxAge = 10 * 60e3, force = false) {
  const c = readCache(), hit = c[url];
  if (hit && !force && Date.now() - hit.t < maxAge) return hit.d;
  try {
    const headers = { 'Accept': 'application/vnd.github+json', 'User-Agent': 'MironHub' };
    if (hit && hit.etag) headers['If-None-Match'] = hit.etag;
    const r = await net.fetch(url, { headers });
    if (r.status === 304 && hit) { hit.t = Date.now(); return hit.d; }
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const d = await r.json();
    c[url] = { t: Date.now(), d, etag: r.headers.get('etag') };
    fsp.writeFile(CACHE(), JSON.stringify(c)).catch(() => {});
    return d;
  } catch (e) {
    if (hit) return hit.d; // офлайн — показываем, что было
    throw e;
  }
}

function pickAsset(p, releases) {
  const rules = (p.assets[OS] || []);
  for (const rel of releases) {
    if (rel.draft) continue;
    for (const [re, kind, onlyArch] of rules) {
      if (onlyArch && onlyArch !== ARCH) continue;
      const rx = new RegExp(re.source.replace('{arch}', ARCH), re.flags);
      const a = rel.assets.find(a => rx.test(a.name));
      if (a) return { tag: rel.tag_name, name: a.name, url: a.browser_download_url, size: a.size, kind, published: rel.published_at };
    }
  }
  return null;
}

async function projectInfo(id, force) {
  const p = P(id);
  let releases = [], repo = null, err = null;
  try { releases = await ghJSON(`https://api.github.com/repos/${p.repo}/releases?per_page=12`, 10 * 60e3, force); }
  catch (e) { err = String(e.message || e); }
  try { repo = await ghJSON(`https://api.github.com/repos/${p.repo}`, 60 * 60e3, force); } catch {}
  releases = Array.isArray(releases) ? releases.filter(r => !r.draft) : [];
  const asset = pickAsset(p, releases);
  const mobile = [];
  for (const rel of releases.slice(0, 3)) for (const a of rel.assets) if (/\.(apk|ipa)$/i.test(a.name) && !mobile.find(m => m.ext === a.name.slice(-3).toLowerCase()))
    mobile.push({ ext: a.name.slice(-3).toLowerCase(), name: a.name, url: a.browser_download_url, size: a.size });
  return {
    id, err, asset, mobile,
    stars: repo ? repo.stargazers_count : null,
    releases: releases.slice(0, 8).map(r => ({ tag: r.tag_name, name: r.name, date: r.published_at, body: r.body || '', url: r.html_url })),
    installed: state.installed[id] || null,
    running: running.has(id),
    busy: busy.get(id) || null
  };
}

// ---------- загрузка ----------
function send(ch, d) { if (win && !win.isDestroyed()) win.webContents.send(ch, d); }
function progress(id, d) { busy.set(id, d); send('progress', { id, ...d }); }

async function download(id, url, dest, size) {
  const tmp = dest + '.part';
  const job = busy.get(id) || {};
  let tries = 0, t0 = Date.now(), last = 0, base = 0;
  while (true) {
    let got = 0;
    try { got = fs.existsSync(tmp) ? fs.statSync(tmp).size : 0; } catch {}
    if (size && got >= size) break;
    base = base || got;
    const headers = { 'User-Agent': 'MironHub' };
    if (got > 0) headers.Range = 'bytes=' + got + '-';
    let r;
    try { r = await net.fetch(url, { headers }); } catch (e) { if (++tries > 6 || job.cancel || job.pause) throw job.pause ? new Error('paused') : e; await new Promise(res => setTimeout(res, 1500 * tries)); continue; }
    if (!r.ok) throw new Error('HTTP ' + r.status);
    if (got > 0 && r.status !== 206) got = 0; // сервер не умеет докачку — начинаем заново
    const total = size || (Number(r.headers.get('content-length')) || 0) + got;
    const f = fs.createWriteStream(tmp, { flags: got > 0 ? 'a' : 'w' });
    const reader = r.body.getReader();
    let ok = false;
    try {
      while (true) {
        if (job.cancel) { reader.cancel().catch(() => {}); f.destroy(); await fsp.rm(tmp, { force: true }); throw new Error('cancel'); }
        if (job.pause) { reader.cancel().catch(() => {}); await new Promise(res => f.end(res)); throw new Error('paused'); }
        const { done, value } = await reader.read();
        if (done) { ok = true; break; }
        got += value.length;
        if (!f.write(Buffer.from(value))) await new Promise(res => f.once('drain', res));
        const lim = Number(state.settings.speedLimit) || 0; // МБ/с
        if (lim > 0) { const need = (got - base) / (lim * 1048576) * 1000 - (Date.now() - t0); if (need > 5) await new Promise(r => setTimeout(r, Math.min(need, 2000))); }
        const now = Date.now();
        if (now - last > 120) { last = now; progress(id, { ...job, phase: 'dl', got, total, speed: (got - base) / Math.max(1, (now - t0) / 1000) }); }
      }
    } catch (e) {
      if (/cancel|paused/.test(e.message)) throw e;
      await new Promise(res => f.end(res));
      if (++tries > 6) throw e;
      await new Promise(res => setTimeout(res, 1500 * tries));
      continue; // обрыв сети — докачиваем с того же места
    }
    await new Promise((res, rej) => f.end(err => err ? rej(err) : res()));
    if (ok) break;
  }
  await fsp.rename(tmp, dest);
}

function run(cmd, args, opts = {}) {
  return new Promise((res, rej) => execFile(cmd, args, { windowsHide: true, maxBuffer: 1 << 24, ...opts }, (e, out) => e ? rej(e) : res(out)));
}
async function unzip(file, dir) {
  await fsp.mkdir(dir, { recursive: true });
  if (OS === 'win') await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `Expand-Archive -LiteralPath '${file.replace(/'/g, "''")}' -DestinationPath '${dir.replace(/'/g, "''")}' -Force`]);
  else if (OS === 'mac') await run('ditto', ['-xk', file, dir]);
  else { try { await run('unzip', ['-oq', file, '-d', dir]); } catch { await run('bsdtar', ['-xf', file, '-C', dir]); } }
}
async function walk(dir, depth = 3, out = []) {
  let list = [];
  try { list = await fsp.readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of list) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) { if (/\.app$/i.test(e.name)) out.push(f); else if (depth > 0) await walk(f, depth - 1, out); }
    else out.push(f);
  }
  return out;
}
async function findExec(dir, p) {
  const files = await walk(dir);
  if (OS === 'mac') return files.find(f => /\.app$/i.test(f)) || null;
  if (OS === 'win') {
    const exes = files.filter(f => /\.exe$/i.test(f) && !/unins|crash|helper|setup|update/i.test(path.basename(f)));
    return exes.find(f => p.exe && p.exe.test(path.basename(f))) || exes.sort((a, b) => a.length - b.length)[0] || null;
  }
  const cands = [];
  for (const f of files) {
    if (/\.(so|pck|pak|dat|txt|md|json|png|jpg)$/i.test(f)) continue;
    if (/\.(AppImage|x86_64|x86_64\.bin)$/i.test(f)) { cands.unshift(f); continue; }
    try { const st = await fsp.stat(f); if (st.mode & 0o111) cands.push(f); } catch {}
  }
  const exec = cands[0] || null;
  if (exec) await fsp.chmod(exec, 0o755).catch(() => {});
  return exec;
}
// Где искать игру после установщика (NSIS ставит в LOCALAPPDATA\Programs или Program Files)
async function findInstalled(p) {
  if (OS !== 'win') return null;
  const roots = [path.join(process.env.LOCALAPPDATA || '', 'Programs'), process.env.ProgramFiles, process.env['ProgramFiles(x86)']].filter(Boolean);
  for (const r of roots) {
    let dirs = [];
    try { dirs = await fsp.readdir(r, { withFileTypes: true }); } catch { continue; }
    for (const d of dirs) if (d.isDirectory() && p.exe && p.exe.test(d.name.replace(/[-_]/g, ' '))) {
      const e = await findExec(path.join(r, d.name), p);
      if (e) return e;
    }
  }
  return null;
}
function waitExit(cmd, args = []) {
  return new Promise((res, rej) => {
    const ch = spawn(cmd, args, { detached: false, windowsHide: false });
    ch.on('error', rej); ch.on('exit', code => res(code));
  });
}

// очередь: одна загрузка за раз, остальные ждут
let installChain = Promise.resolve(), queued = 0;
function install(id) {
  if (busy.has(id)) return Promise.resolve();
  const job = { phase: 'queue' }; busy.set(id, job);
  if (queued > 0) progress(id, job);
  queued++;
  const run = installChain.then(() => { busy.delete(id); if (job.cancel) { send('progress', { id, done: true }); throw new Error('cancel'); } return doInstall(id); });
  installChain = run.catch(() => {}).then(() => { queued--; });
  return run;
}
async function doInstall(id) {
  const p = P(id);
  if (busy.has(id)) return;
  const info = await projectInfo(id);
  const a = info.asset;
  if (!a) throw new Error('no-build');
  const free = await L3.disk(libDir());
  if (free && a.size && free.free < a.size * 2.2) throw new Error('nospace:' + Math.ceil(a.size * 2.2 / 1048576));
  progress(id, { phase: 'dl', got: 0, total: a.size });
  let okDl = false;
  try {
    const base = path.join(libDir(), id);
    const dir = path.join(base, a.tag.replace(/[^\w.-]/g, '_'));
    await fsp.mkdir(path.join(base, '_dl'), { recursive: true });
    const file = path.join(base, '_dl', a.name);
    await download(id, a.url, file, a.size);
    progress(id, { phase: 'install' });
    let exec = null;
    const prev = state.installed[id];
    if (a.kind === 'portable' || a.kind === 'appimage') {
      await fsp.mkdir(dir, { recursive: true });
      exec = path.join(dir, a.name);
      await fsp.rename(file, exec);
      if (OS !== 'win') await fsp.chmod(exec, 0o755);
    } else if (a.kind === 'zip' || a.kind === 'app-zip') {
      await unzip(file, dir);
      await fsp.rm(file, { force: true });
      exec = await findExec(dir, p);
    } else if (a.kind === 'setup') {
      progress(id, { phase: 'setup' });
      await waitExit(file);
      exec = await findInstalled(p);
      await fsp.rm(file, { force: true }).catch(() => {});
    } else if (a.kind === 'dmg') {
      await shell.openPath(file);
      exec = null;
    }
    if (!exec && a.kind !== 'dmg' && a.kind !== 'setup') throw new Error('no-exec');
    // старая версия в нашей папке больше не нужна
    if (prev && prev.dir && prev.dir !== dir && prev.dir.startsWith(libDir())) fsp.rm(prev.dir, { recursive: true, force: true }).catch(() => {});
    state.installed[id] = { tag: a.tag, exec, kind: a.kind, dir: a.kind === 'setup' ? (exec ? path.dirname(exec) : null) : dir, at: Date.now(), size: a.size, play: prev ? prev.play || 0 : 0, last: prev && prev.last, saves: prev && prev.saves };
    if (a.kind !== 'setup' && a.kind !== 'dmg') state.installed[id].manifest = await manifest(dir).catch(() => null);
    saveState();
    makeTray();
    okDl = true;
  } finally {
    state.dlHist = [{ id, tag: a.tag, size: a.size, at: Date.now(), ok: okDl }, ...(state.dlHist || [])].slice(0, 60); saveState();
    busy.delete(id);
    send('progress', { id, done: true });
  }
  return projectInfo(id);
}

// ---------- проверка файлов ----------
async function manifest(dir) {
  const out = {}; let n = 0;
  const go = async (d, rel) => {
    let list = []; try { list = await fsp.readdir(d, { withFileTypes: true }); } catch { return; }
    for (const e of list) {
      if (++n > 30000) return;
      const f = path.join(d, e.name), r = rel ? rel + '/' + e.name : e.name;
      if (e.isDirectory()) await go(f, r); else { try { out[r] = (await fsp.stat(f)).size; } catch {} }
    }
  };
  await go(dir, '');
  return out;
}
async function verify(id) {
  const it = state.installed[id];
  if (!it) return { err: 'not-installed' };
  if (it.exec && !fs.existsSync(it.exec)) return { ok: false, missing: [path.basename(it.exec)], changed: [] };
  if (!it.manifest || !it.dir) return { ok: true, light: true };
  const now = await manifest(it.dir), missing = [], changed = [];
  for (const [k, v] of Object.entries(it.manifest)) { if (!(k in now)) missing.push(k); else if (now[k] !== v) changed.push(k); }
  return { ok: !missing.length && !changed.length, missing: missing.slice(0, 50), changed: changed.slice(0, 50), total: Object.keys(it.manifest).length };
}

// ---------- свои игры ----------
function addCustom(o) {
  const id = 'c_' + Date.now().toString(36);
  state.custom = state.custom || [];
  state.custom.push({ id, name: String(o.name || 'Game').slice(0, 40), img: typeof o.img === 'string' && o.img.startsWith('data:image/') && o.img.length < 600000 ? o.img : null });
  state.installed[id] = { tag: '', exec: o.exec, kind: 'custom', dir: path.dirname(o.exec), at: Date.now(), play: 0 };
  saveState(); makeTray();
  return id;
}

// ---------- облачные сохранения: упаковать / распаковать папку ----------
const SAVE_GUESS = { phonelogy: ['PhoneLogy', 'phonelogy-desktop'], flashlab: ['FlashLab', 'Flash Lab 7'], techverse: ['TechVerse'], mess: ['miron1126mess'] };
function saveDir(id) {
  const it = state.installed[id] || {};
  if (it.saves && fs.existsSync(it.saves)) return it.saves;
  for (const n of SAVE_GUESS[id] || []) { const d = path.join(app.getPath('appData'), n); if (fs.existsSync(d)) return d; }
  return null;
}
async function packSaves(id) {
  const dir = saveDir(id); if (!dir) return { err: 'no-dir' };
  if (running.has(id)) return { err: 'running' };
  const zip = path.join(app.getPath('temp'), 'mironhub-save-' + id + '.zip');
  await fsp.rm(zip, { force: true });
  if (OS === 'win') await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `Compress-Archive -Path '${dir.replace(/'/g, "''")}\*' -DestinationPath '${zip.replace(/'/g, "''")}' -Force`]);
  else if (OS === 'mac') await run('ditto', ['-c', '-k', '--sequesterRsrc', dir, zip]);
  else await run('zip', ['-rq', zip, '.'], { cwd: dir });
  const buf = await fsp.readFile(zip); await fsp.rm(zip, { force: true });
  if (buf.length > 50 * 1048576) return { err: 'too-big', size: buf.length };
  return { buf, dir };
}
async function unpackSaves(id, buf) {
  const dir = saveDir(id) || path.join(app.getPath('appData'), (SAVE_GUESS[id] || [id])[0]);
  if (running.has(id)) return { err: 'running' };
  if (fs.existsSync(dir)) await fsp.cp(dir, dir + '.bak-' + new Date().toISOString().slice(0, 10), { recursive: true, force: true }).catch(() => {});
  const zip = path.join(app.getPath('temp'), 'mironhub-restore-' + id + '.zip');
  await fsp.writeFile(zip, Buffer.from(buf));
  await unzip(zip, dir); await fsp.rm(zip, { force: true });
  return { ok: true, dir };
}

function launch(id) {
  const it = state.installed[id];
  if (!it || !it.exec) throw new Error('no-exec');
  if (!fs.existsSync(it.exec)) throw new Error('missing');
  let ch;
  if (OS === 'mac' && /\.app$/i.test(it.exec)) ch = spawn('open', ['-W', '-a', it.exec], { detached: true });
  else if (OS === 'win' && it.admin) {
    const q = s => "'" + String(s).replace(/'/g, "''") + "'";
    ch = spawn('powershell.exe', ['-NoProfile', '-Command', `Start-Process -FilePath ${q(it.exec)} -WorkingDirectory ${q(path.dirname(it.exec))} -Verb RunAs -Wait` + (it.args ? ` -ArgumentList ${q(it.args)}` : '')], { windowsHide: true });
  }
  else ch = spawn(it.exec, it.args ? (it.args.match(/"[^"]*"|\S+/g) || []).map(a => a.replace(/^"|"$/g, '')) : [], { cwd: path.dirname(it.exec), detached: true, stdio: 'ignore' });
  L3.day(id, 0);
  const t0 = Date.now();
  running.set(id, ch);
  sessions.set(id, t0);
  hotkeys();
  send('running', { id, on: true });
  ch.on('error', () => { running.delete(id); sessions.delete(id); hotkeys(); send('running', { id, on: false }); });
  ch.on('exit', () => {
    running.delete(id); sessions.delete(id); hotkeys(); if (!running.size) hideOverlay();
    if (state.installed[id]) { state.installed[id].play = (state.installed[id].play || 0) + (Date.now() - t0); state.installed[id].last = Date.now(); L3.day(id, Date.now() - t0); saveState(); }
    send('running', { id, on: false });
  });
  state.installed[id].last = Date.now(); saveState();
  if (state.settings.hideOnPlay && win) win.minimize();
}

async function uninstall(id) {
  const it = state.installed[id];
  if (!it) return;
  if (it.kind === 'setup' && it.dir) {
    const files = await walk(it.dir, 0);
    const un = files.find(f => /^unins.*\.exe$/i.test(path.basename(f)));
    if (un) { await waitExit(un).catch(() => {}); }
  } else if (it.dir && it.dir.startsWith(libDir())) {
    await fsp.rm(path.join(libDir(), id), { recursive: true, force: true });
  }
  delete state.installed[id];
  saveState();
}

// ---------- IPC ----------
ipcMain.handle('boot', () => ({ os: OS, arch: ARCH, version: app.getVersion(), settings: state.settings, seen: state.seen, lib: libDir() }));
ipcMain.handle('info', (_, id, force) => projectInfo(id, force));
ipcMain.handle('hubNews', async (_, force) => {
  try { return await ghJSON(`https://raw.githubusercontent.com/${HUB_REPO}/main/news.json`, 30 * 60e3, force); } catch { return null; }
});
ipcMain.handle('install', async (_, id) => { try { return { ok: await install(id) }; } catch (e) { return { err: String(e.message || e) }; } });
ipcMain.handle('verify', (_, id) => verify(id));
ipcMain.handle('custom', async (_, op, o) => {
  if (op === 'list') return (state.custom || []).map(c => ({ ...c, play: (state.installed[c.id] || {}).play || 0, last: (state.installed[c.id] || {}).last, running: running.has(c.id) }));
  if (op === 'pick') { const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: OS === 'win' ? [{ name: 'Games', extensions: ['exe', 'lnk', 'bat'] }] : [] }); return r.canceled ? null : r.filePaths[0]; }
  if (op === 'add' && o && typeof o.exec === 'string' && fs.existsSync(o.exec)) return addCustom(o);
  if (op === 'remove' && o && /^c_\w+$/.test(o)) { state.custom = (state.custom || []).filter(c => c.id !== o); delete state.installed[o]; saveState(); makeTray(); return true; }
  return null;
});
ipcMain.handle('saves', async (_, op, id, buf) => {
  try {
    if (op === 'where') return saveDir(id);
    if (op === 'pick') { const r = await dialog.showOpenDialog(win, { properties: ['openDirectory'] }); if (r.canceled) return null; state.installed[id] = state.installed[id] || {}; state.installed[id].saves = r.filePaths[0]; saveState(); return r.filePaths[0]; }
    if (op === 'pack') return await packSaves(id);
    if (op === 'unpack') return await unpackSaves(id, buf);
  } catch (e) { return { err: String(e.message || e) }; }
  return null;
});
ipcMain.handle('sysinfo', () => ({ os: OS, arch: ARCH, version: app.getVersion(), electron: process.versions.electron, osv: require('os').release(), mem: Math.round(require('os').totalmem() / 1073741824) + ' GB', cpu: (require('os').cpus()[0] || {}).model }));
ipcMain.handle('cancel', (_, id) => { const j = busy.get(id); if (j) j.cancel = true; });
const L3 = require('./lib3.js')({ st: () => state, save: saveState, OS, shell, net, libDir, send });
ipcMain.handle('lib3', async (_, op, a, b) => {
  try {
    if (op === 'list') return await L3.list(a);
    if (op === 'launch') { const ok = await L3.launchStore(a); return ok ? { ok: 1 } : { err: 'missing' }; }
    if (op === 'disk') return await L3.disk(a);
    if (op === 'size') { const it = state.installed[a]; return it && it.dir ? await L3.dirSize(it.dir) : 0; }
    if (op === 'shortcut') { const it = state.installed[a]; return it && it.exec ? await L3.shortcut(a, b, it.exec) : false; }
    if (op === 'move') { const r = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] }); if (r.canceled || !r.filePaths[0]) return null; await L3.move(a, r.filePaths[0]); return true; }
    if (op === 'opts') { const it = state.installed[a]; if (!it) return null; if (b && 'args' in b) it.args = String(b.args || '').slice(0, 300); if (b && 'admin' in b) it.admin = !!b.admin; saveState(); return { args: it.args || '', admin: !!it.admin }; }
    if (op === 'stats') return { daily: state.daily || {}, launches: state.launches || {}, installed: Object.fromEntries(Object.entries(state.installed).map(([k, v]) => [k, { play: v.play || 0, last: v.last || 0 }])) };
    if (op === 'hist') return state.dlHist || [];
    if (op === 'pause') { const j = busy.get(a); if (j) j.pause = true; return true; }
    if (op === 'cover') return await L3.cover(a);
  } catch (e) { return { err: String(e.message || e) }; }
  return null;
});
// фоновые обновления: сразу или ночью (с 2 до 6)
setInterval(async () => {
  const m = state.settings.autoUpd; if (!m || m === 'off') return;
  const h = new Date().getHours(); if (m === 'night' && (h < 2 || h >= 6)) return;
  for (const p of PROJECTS) {
    const it = state.installed[p.id]; if (!it || running.has(p.id) || busy.has(p.id) || it.kind === 'setup') continue;
    try { const d = await projectInfo(p.id); if (d.asset && d.asset.tag !== it.tag) { await install(p.id); send('autoUpd', { id: p.id, tag: d.asset.tag }); } } catch {}
  }
}, 20 * 60e3);
ipcMain.handle('launch', (_, id) => { try { launch(id); return { ok: 1 }; } catch (e) { return { err: String(e.message || e) }; } });
ipcMain.handle('locate', async (_, id) => {
  const r = await dialog.showOpenDialog(win, { title: P(id).name, properties: ['openFile'], filters: OS === 'win' ? [{ name: 'exe', extensions: ['exe'] }] : [] });
  if (r.canceled || !r.filePaths[0]) return null;
  const prev = state.installed[id] || {};
  state.installed[id] = { ...prev, tag: prev.tag || '?', exec: r.filePaths[0], kind: prev.kind || 'manual', dir: prev.dir || path.dirname(r.filePaths[0]), at: prev.at || Date.now() };
  saveState(); return state.installed[id];
});
ipcMain.handle('uninstall', async (_, id) => { await uninstall(id); return true; });
ipcMain.handle('folder', (_, id) => { const it = state.installed[id]; shell.openPath(it && it.dir && fs.existsSync(it.dir) ? it.dir : libDir()); });
ipcMain.handle('open', (_, url) => { if (/^https:\/\//.test(url)) shell.openExternal(url); });
ipcMain.handle('settings', (_, s) => {
  state.settings = { ...state.settings, ...s }; saveState();
  if (s.theme) nativeTheme.themeSource = ['light', 'paper', 'studio'].includes(s.theme) ? 'light' : 'dark';
  if ('autostart' in s) applyAutostart();
  if ('tray' in s || 'lang' in s) makeTray();
  if ('overlay' in s || 'ovKey' in s || 'clips' in s) { globalShortcut.unregisterAll(); keysOn = false; hotkeys(); }
  return state.settings;
});
ipcMain.handle('seen', (_, id, tag) => { state.seen[id] = tag; saveState(); });
ipcMain.handle('pickDir', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] });
  if (r.canceled || !r.filePaths[0]) return null;
  state.settings.dir = path.join(r.filePaths[0], 'MironHub'); saveState(); return state.settings.dir;
});
ipcMain.handle('win', (_, a) => {
  if (!win) return;
  if (a === 'min') win.minimize();
  else if (a === 'quit') { quitting = true; app.quit(); }
  else if (a === 'max') win.isMaximized() ? win.unmaximize() : win.maximize();
  else if (a === 'full') win.setFullScreen(true);
  else if (a === 'unfull') win.setFullScreen(false);
  else if (a === 'close') win.close();
});
ipcMain.handle('checkHub', () => checkHub(true));
ipcMain.handle('notify', (_, title, body) => {
  if (win && win.isVisible() && win.isFocused()) return;
  try { const n = new Notification({ silent: running.size > 0 && state.settings.quietGame !== false, title: String(title).slice(0, 80), body: String(body).slice(0, 200), icon: path.join(__dirname, 'build', 'icon.png') }); n.on('click', showWin); n.show(); } catch {}
  if (win && OS === 'win') win.flashFrame(true);
});
ipcMain.handle('focus', () => showWin());

// ---------- оверлей Shift+Tab поверх игры ----------
const sessions = new Map();
let overlay = null, keysOn = false;
function hotkeys() {
  const want = running.size > 0 && state.settings.overlay !== false;
  if (want && !keysOn) {
    try { keysOn = globalShortcut.register(state.settings.ovKey || 'Shift+Tab', toggleOverlay); } catch { keysOn = globalShortcut.register('Shift+Tab', toggleOverlay); }
    globalShortcut.register('Shift+F12', shot);
    if (state.settings.clips) { globalShortcut.register('Shift+F11', saveClip); clipCtl(true); }
    O35.keys();
  } else if (!want && keysOn) { clipCtl(false); O35.stopAll(); globalShortcut.unregisterAll(); keysOn = false; }
}
function gameStats(id) {
  // игры могут писать свои достижения и статистику в общий файл
  try { return JSON.parse(fs.readFileSync(path.join(app.getPath('appData'), 'MironHub', 'games', id + '.json'), 'utf8')); } catch { return null; }
}
function ovPayload() {
  const games = [...running.keys()].map(id => {
    const c = (state.custom || []).find(z => z.id === id);
    const p = P(id) || { name: c ? c.name : id, color: '#8b949e', no: '', img: c && c.img }, it = state.installed[id] || {};
    return { id, name: p.name, color: p.color, no: p.no, img: p.shot || p.img || '', session: Date.now() - (sessions.get(id) || Date.now()), total: (it.play || 0) + (Date.now() - (sessions.get(id) || Date.now())), last: it.last, tag: it.tag, stats: gameStats(id) };
  });
  return { games, lang: state.settings.lang, shots: path.join(app.getPath('pictures'), 'Miron Hub') };
}
function toggleOverlay() {
  if (overlay && overlay.isVisible()) return hideOverlay();
  const d = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  if (!overlay) {
    overlay = new BrowserWindow({
      x: d.bounds.x, y: d.bounds.y, width: d.bounds.width, height: d.bounds.height,
      frame: false, transparent: true, resizable: false, movable: false, skipTaskbar: true, show: false, hasShadow: false,
      fullscreenable: false, backgroundColor: '#00000000',
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true }
    });
    overlay.setAlwaysOnTop(true, 'screen-saver');
    overlay.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    overlay.loadFile(path.join(__dirname, 'src', 'overlay.html'));
    overlay.on('blur', () => {});
    overlay.on('closed', () => { overlay = null; });
    overlay.webContents.once('did-finish-load', () => openOverlay(d));
  } else openOverlay(d);
}
async function grabScreen(d, w) {
  try {
    const src = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: w, height: Math.round(w * d.size.height / d.size.width) } });
    const s = src.find(x => String(x.display_id) === String(d.id)) || src[0];
    return s ? s.thumbnail : null;
  } catch { return null; }
}
async function openOverlay(d) {
  overlay.setBounds(d.bounds);
  const img = await grabScreen(d, 960);
  overlay.webContents.send('ov', { ...ovPayload(), hub: null, bg: img ? img.toDataURL() : null, key: state.settings.ovKey || 'Shift+Tab', clips: !!state.settings.clips, alpha: state.settings.ovAlpha == null ? 1 : state.settings.ovAlpha, rec: O35.recOn, recKey: state.settings.recKey || 'Shift+F9', perf: O35.perf() });
  if (win) win.webContents.send('ovReq');
  overlay.show(); overlay.focus();
}
function hideOverlay() { if (overlay && overlay.isVisible()) { overlay.webContents.send('ovHide'); setTimeout(() => overlay && overlay.hide(), 180); } }
ipcMain.on('ovData', (_, d) => { if (overlay) overlay.webContents.send('ovHub', d); });
ipcMain.on('ovAct', (_, a) => { if (win) win.webContents.send('ovAct', a); });
ipcMain.handle('ovClose', () => hideOverlay());
ipcMain.handle('ovOpenHub', () => { hideOverlay(); showWin(); });
async function shot() {
  try {
    const d = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
    const vis = overlay && overlay.isVisible();
    if (vis) overlay.hide();
    await new Promise(r => setTimeout(r, 120));
    const src = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: d.size.width * d.scaleFactor, height: d.size.height * d.scaleFactor } });
    const s = src.find(x => String(x.display_id) === String(d.id)) || src[0];
    const dir = path.join(app.getPath('pictures'), 'Miron Hub');
    await fsp.mkdir(dir, { recursive: true });
    const game = [...running.keys()][0] || 'hub';
    const f = path.join(dir, `${game}-${new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19)}.png`);
    await fsp.writeFile(f, s.thumbnail.toPNG());
    if (state.settings.shotClip !== false) try { clipboard.writeImage(s.thumbnail); } catch {}
    if (vis) overlay.show();
    if (overlay) overlay.webContents.send('ovShot', f);
    try { new Notification({ title: 'Miron Hub', body: (state.settings.lang === 'en' ? 'Screenshot saved' : 'Скриншот сохранён') + ': ' + path.basename(f) }).show(); } catch {}
    return f;
  } catch (e) { return null; }
}
ipcMain.handle('ovShot', () => shot());
ipcMain.handle('ovShots', () => shell.openPath(path.join(app.getPath('pictures'), 'Miron Hub')));
app.on('will-quit', () => globalShortcut.unregisterAll());

// ---------- клипы: последние ~30 секунд экрана (по желанию, выключено по умолчанию) ----------
async function clipCtl(on) {
  if (!win) return;
  if (!on) return win.webContents.send('clip', { on: false });
  const d = screen.getPrimaryDisplay();
  const src = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 1, height: 1 } }).catch(() => []);
  const s = src.find(x => String(x.display_id) === String(d.id)) || src[0];
  if (s) win.webContents.send('clip', { on: true, id: s.id, w: Math.min(1920, d.size.width * d.scaleFactor), h: Math.min(1080, d.size.height * d.scaleFactor) });
}
function saveClip() { if (win) win.webContents.send('clip', { save: true }); }
ipcMain.handle('clipSave', async (_, buf) => {
  const dir = path.join(app.getPath('videos'), 'Miron Hub');
  await fsp.mkdir(dir, { recursive: true });
  const game = [...running.keys()][0] || 'hub';
  const f = path.join(dir, `${game}-${new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19)}.webm`);
  await fsp.writeFile(f, Buffer.from(buf));
  if (overlay) overlay.webContents.send('ovClip', f);
  try { new Notification({ title: 'Miron Hub', body: (state.settings.lang === 'en' ? 'Clip saved' : 'Клип сохранён') + ': ' + path.basename(f) }).show(); } catch {}
  return f;
});
ipcMain.handle('ovClip', () => saveClip());
ipcMain.handle('ovStats', () => ovPayload());
ipcMain.handle('ovGallery', async () => {
  const out = [];
  for (const [kind, dir] of [['shot', path.join(app.getPath('pictures'), 'Miron Hub')], ['clip', path.join(app.getPath('videos'), 'Miron Hub')]]) {
    let list = []; try { list = await fsp.readdir(dir); } catch {}
    for (const f of list) { if (!/\.(png|webm)$/i.test(f)) continue; const p = path.join(dir, f); try { const st = await fsp.stat(p); out.push({ kind, path: p, url: require('url').pathToFileURL(p).href, t: st.mtimeMs, name: f }); } catch {} }
  }
  return out.sort((a, b) => b.t - a.t).slice(0, 12);
});
ipcMain.handle('ovOpenFile', (_, p) => { if (typeof p === 'string' && /Miron Hub/.test(p)) shell.openPath(p); });
ipcMain.handle('ovClips', () => shell.openPath(path.join(app.getPath('videos'), 'Miron Hub')));
const O35 = require('./ov35.js')({ app, BrowserWindow, screen, desktopCapturer, clipboard, nativeImage, shell, Notification, globalShortcut, OS, st: () => state, running: () => running, gameStats, win: () => win, overlay: () => overlay });
ipcMain.handle('o35', (_, op, a, b) => {
  if (op === 'perf') return O35.perf();
  if (op === 'hud') return O35.hudToggle(a);
  if (op === 'rec') return O35.recToggle();
  if (op === 'recStart') return O35.recStart();
  if (op === 'recStop') return O35.recStop();
  if (op === 'gal') return O35.gal(a, b && b.a, b && b.b);
  return null;
});
ipcMain.on('recChunk', (_, buf) => O35.recChunk(buf));
ipcMain.handle('ovLaunch', (_, id) => { try { launch(id); return true; } catch { return false; } });

// ---------- обновление самого лаунчера ----------
let updater = null;
function checkHub(manual) {
  if (!app.isPackaged || OS === 'mac') return { off: 1 };
  try {
    if (!updater) {
      updater = require('electron-updater').autoUpdater;
      updater.autoDownload = true;
      updater.on('update-available', i => send('hub', { st: 'dl', v: i.version }));
      updater.on('download-progress', p => send('hub', { st: 'dl', pct: Math.round(p.percent) }));
      updater.on('update-downloaded', i => send('hub', { st: 'ready', v: i.version }));
      updater.on('update-not-available', () => manual && send('hub', { st: 'latest' }));
      updater.on('error', () => manual && send('hub', { st: 'err' }));
    }
    updater.checkForUpdates().catch(() => {});
  } catch {}
  return { ok: 1 };
}
ipcMain.handle('hubRestart', () => { if (updater) updater.quitAndInstall(false, true); });

// ---------- окно ----------
function createWindow() {
  nativeTheme.themeSource = ['light', 'paper', 'studio'].includes(state.settings.theme) ? 'light' : 'dark';
  win = new BrowserWindow({
    width: 1240, height: 780, minWidth: 980, minHeight: 620,
    frame: false, show: false, backgroundColor: state.settings.theme === 'light' ? '#f3e9d8' : ['dark', 'cinema', 'midnight', 'forest', 'contrast', 'ember', 'ocean'].includes(state.settings.theme) ? '#0b0c0f' : '#E7E9EC',
    title: 'Miron Hub', icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.once('ready-to-show', () => { if (!process.argv.includes('--hidden')) win.show(); });
  win.on('close', e => { if (!quitting && state.settings.tray && tray) { e.preventDefault(); win.hide(); } });
  win.on('maximize', () => send('max', true));
  win.on('unmaximize', () => send('max', false));
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); } });
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
}

function showWin() { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
function applyAutostart() {
  if (OS === 'linux' || !app.isPackaged) return;
  try { app.setLoginItemSettings({ openAtLogin: !!state.settings.autostart, args: ['--hidden'] }); } catch {}
}
function makeTray() {
  if (!state.settings.tray) { if (tray) { tray.destroy(); tray = null; } return; }
  const ru = state.settings.lang !== 'en';
  if (!tray) {
    const img = nativeImage.createFromPath(path.join(__dirname, 'build', 'icon.png')).resize({ width: OS === 'mac' ? 18 : 32, height: OS === 'mac' ? 18 : 32 });
    tray = new Tray(img);
    tray.setToolTip('Miron Hub');
    tray.on('click', showWin);
  }
  const games = PROJECTS.filter(p => state.installed[p.id] && state.installed[p.id].exec).map(p => ({
    label: (ru ? '▶ ' : '▶ ') + p.name, click: () => { try { launch(p.id); } catch { showWin(); } }
  }));
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: ru ? 'Открыть Miron Hub' : 'Open Miron Hub', click: showWin },
    { type: 'separator' },
    ...(games.length ? games : [{ label: ru ? 'Пока ничего не установлено' : 'Nothing installed yet', enabled: false }]),
    { type: 'separator' },
    { label: ru ? 'Выход' : 'Quit', click: () => { quitting = true; app.quit(); } }
  ]));
}
app.on('before-quit', () => { quitting = true; });
// ссылки mironhub://open/<id> с сайтов открывают страницу игры в Hub
let pendingLink = process.argv.find(a => /^mironhub:\/\//i.test(a)) || null;
function deepLink(u) {
  const m = /^mironhub:\/\/(?:open|game|p)\/([a-z0-9]+)/i.exec(u || '');
  showWin(); if (m && win) win.webContents.send('deeplink', m[1].toLowerCase());
}
app.on('second-instance', (e, argv) => { const u = (argv || []).find(a => /^mironhub:\/\//i.test(a)); if (u) deepLink(u); else showWin(); });
app.on('open-url', (e, u) => { e.preventDefault(); if (win) deepLink(u); else pendingLink = u; });
app.whenReady().then(() => {
  loadState();
  // микрофон только для звонков, остальное запрещено
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb((perm === 'media' || perm === 'notifications' || perm === 'display-capture') && /^file:/.test(wc.getURL())));
  if (session.defaultSession.setDisplayMediaRequestHandler) session.defaultSession.setDisplayMediaRequestHandler((req, cb) => { desktopCapturer.getSources({ types: ['screen'] }).then(s => cb(s[0] ? { video: s[0] } : {})).catch(() => cb({})); });
  session.defaultSession.setPermissionCheckHandler((wc, perm) => perm === 'media' || perm === 'notifications');
  try { app.setAsDefaultProtocolClient('mironhub'); } catch {}
  createWindow();
  if (pendingLink) win.webContents.once('did-finish-load', () => setTimeout(() => { deepLink(pendingLink); pendingLink = null; }, 1500));
  makeTray();
  applyAutostart();
  setTimeout(() => checkHub(false), 4000);
});
app.on('window-all-closed', () => app.quit());
