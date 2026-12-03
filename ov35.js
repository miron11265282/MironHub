// Miron Hub 3.5 — главный процесс: показатели ПК (HUD), длинная запись, галерея (удаление, переименование, обрезка, отправка)
const path = require('path');
const fs = require('fs');
const fsp = fs.promises;
const os = require('os');
const { execFile } = require('child_process');

module.exports = function (X) {
  const { app, BrowserWindow, screen, desktopCapturer, clipboard, nativeImage, shell, Notification, globalShortcut } = X;
  const S = () => X.st().settings;
  const dirs = () => [path.join(app.getPath('pictures'), 'Miron Hub'), path.join(app.getPath('videos'), 'Miron Hub')];
  const safe = p => { if (typeof p !== 'string') return null; const r = path.resolve(p); return dirs().some(d => r.startsWith(d + path.sep)) ? r : null; };
  const en = () => S().lang === 'en';
  const note = (ru, e) => { try { new Notification({ title: 'Miron Hub', body: en() ? e : ru, silent: X.running().size > 0 }).show(); } catch {} };

  // ---------- показатели ПК ----------
  let lastCpu = os.cpus().map(c => c.times), gpu = null, gpuAt = 0, hasSmi = null;
  function cpuLoad() {
    const now = os.cpus().map(c => c.times); let idle = 0, tot = 0;
    now.forEach((t, i) => { const o = lastCpu[i] || t; const d = k => t[k] - o[k]; const all = d('user') + d('nice') + d('sys') + d('idle') + d('irq'); idle += d('idle'); tot += all; });
    lastCpu = now; return tot ? Math.round(100 - idle / tot * 100) : 0;
  }
  function readGpu() {
    if (hasSmi === false || Date.now() - gpuAt < 2000) return;
    gpuAt = Date.now();
    execFile('nvidia-smi', ['--query-gpu=utilization.gpu,temperature.gpu,memory.used,memory.total,name', '--format=csv,noheader,nounits'], { timeout: 1500, windowsHide: true }, (e, out) => {
      if (e) { hasSmi = false; gpu = null; return; }
      hasSmi = true; const [u, t, mu, mt, name] = String(out).split('\n')[0].split(',').map(s => s.trim());
      gpu = { load: +u, temp: +t, vram: Math.round(+mu / Math.max(1, +mt) * 100), name };
    });
  }
  function perf() {
    readGpu();
    const g = [...X.running().keys()][0], st = g ? X.gameStats(g) : null;
    return { cpu: cpuLoad(), ram: Math.round((1 - os.freemem() / os.totalmem()) * 100), ramGb: +((os.totalmem() - os.freemem()) / 1073741824).toFixed(1), gpu, fps: st && st.fps != null ? st.fps : null, cpuName: (os.cpus()[0] || {}).model || '', rec: rec ? Date.now() - rec.t0 : null, lang: S().lang };
  }

  // ---------- HUD в углу поверх игры ----------
  let hud = null, hudT = null;
  function hudPos() {
    const d = screen.getPrimaryDisplay().workArea, w = 250, h = 132, m = 14, c = S().hudCorner || 'tr';
    return { x: c.includes('l') ? d.x + m : d.x + d.width - w - m, y: c.includes('t') ? d.y + m : d.y + d.height - h - m, width: w, height: h };
  }
  function hudToggle(force) {
    const on = force != null ? force : !hud;
    if (!on) { clearInterval(hudT); if (hud) { hud.destroy(); hud = null; } return false; }
    if (hud) return true;
    hud = new BrowserWindow({ ...hudPos(), frame: false, transparent: true, resizable: false, movable: false, focusable: false, skipTaskbar: true, show: false, hasShadow: false, backgroundColor: '#00000000',
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true } });
    hud.setAlwaysOnTop(true, 'screen-saver'); hud.setIgnoreMouseEvents(true); hud.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    hud.loadFile(path.join(__dirname, 'src', 'hud.html'));
    hud.webContents.once('did-finish-load', () => { hud && hud.showInactive(); });
    hud.on('closed', () => { hud = null; clearInterval(hudT); });
    hudT = setInterval(() => { if (hud) hud.webContents.send('hud', { ...perf(), alpha: S().hudAlpha || .78 }); }, 1000);
    return true;
  }

  // ---------- длинная запись: окно Hub пишет, мы складываем куски в файл ----------
  let rec = null;
  async function recToggle() {
    const win = X.win(); if (!win) return;
    if (rec) { win.webContents.send('rec', { stop: true }); return; }
    const d = screen.getPrimaryDisplay();
    const src = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 1, height: 1 } }).catch(() => []);
    const s = src.find(x => String(x.display_id) === String(d.id)) || src[0]; if (!s) return;
    const q = S().recQ || 1080, h = Math.min(q, d.size.height * d.scaleFactor), w = Math.round(h * d.size.width / d.size.height);
    win.webContents.send('rec', { start: true, id: s.id, w, h, fps: S().recFps || 30, audio: S().recAudio !== false && X.OS === 'win', mbps: S().recMbps || 8 });
  }
  async function recStart() {
    const dir = dirs()[1]; await fsp.mkdir(dir, { recursive: true });
    const game = [...X.running().keys()][0] || 'hub';
    const f = path.join(dir, `${game}-rec-${new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19)}.webm`);
    rec = { f, ws: fs.createWriteStream(f), t0: Date.now() };
    const ov = X.overlay(); if (ov) ov.webContents.send('rec', { on: true });
    return true;
  }
  function recChunk(buf) { if (rec && buf) rec.ws.write(Buffer.from(buf)); return !!rec; }
  async function recStop() {
    if (!rec) return null; const r = rec; rec = null;
    await new Promise(res => r.ws.end(res));
    const ov = X.overlay(); if (ov) ov.webContents.send('rec', { on: false, f: r.f });
    note('Запись сохранена: ' + path.basename(r.f), 'Recording saved: ' + path.basename(r.f));
    return r.f;
  }

  // ---------- галерея ----------
  async function list(n = 200) {
    const out = [];
    for (const [kind, dir] of [['shot', dirs()[0]], ['clip', dirs()[1]]]) {
      let l = []; try { l = await fsp.readdir(dir); } catch {}
      for (const f of l) { if (!/\.(png|webm)$/i.test(f)) continue; const p = path.join(dir, f); try { const st = await fsp.stat(p); out.push({ kind, path: p, url: require('url').pathToFileURL(p).href, t: st.mtimeMs, name: f, size: st.size }); } catch {} }
    }
    return out.sort((a, b) => b.t - a.t).slice(0, n);
  }
  async function gal(op, a, b) {
    if (op === 'list') return list(a || 200);
    if (op === 'saveNew') { // обрезанный клип
      const dir = dirs()[1]; await fsp.mkdir(dir, { recursive: true });
      const base = String(a || 'clip').replace(/[^\w.-]+/g, '_').replace(/\.webm$/i, '').slice(0, 60);
      const f = path.join(dir, `${base}-cut-${Date.now().toString(36)}.webm`); await fsp.writeFile(f, Buffer.from(b)); return f;
    }
    const p = safe(a); if (!p) return null;
    if (op === 'del') { await fsp.unlink(p).catch(() => {}); return true; }
    if (op === 'rename') { const nm = String(b || '').replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 80); if (!nm) return null; const q = path.join(path.dirname(p), nm + path.extname(p)); if (fs.existsSync(q)) return null; await fsp.rename(p, q); return q; }
    if (op === 'read') { const st = await fsp.stat(p); if (st.size > 60 * 1048576) return null; return await fsp.readFile(p); }
    if (op === 'copy') { if (!/\.png$/i.test(p)) return false; clipboard.writeImage(nativeImage.createFromPath(p)); return true; }
    if (op === 'show') { shell.showItemInFolder(p); return true; }
    if (op === 'open') { shell.openPath(p); return true; }
    return null;
  }

  function keys() {
    try { globalShortcut.register(S().recKey || 'Shift+F9', recToggle); } catch {}
    try { globalShortcut.register('Shift+F10', () => hudToggle()); } catch {}
    if (S().hudAuto) hudToggle(true);
  }
  function stopAll() { hudToggle(false); if (rec) { const w = X.win(); if (w) w.webContents.send('rec', { stop: true }); } }

  return { perf, hudToggle, recToggle, recStart, recChunk, recStop, gal, keys, stopAll, get recOn() { return !!rec; } };
};
