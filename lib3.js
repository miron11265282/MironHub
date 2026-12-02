// Miron Hub 3.1 — игры из Steam, Epic, GOG и itch, обложки, место на диске, статистика по дням, ярлыки, перенос
const path = require('path');
const fs = require('fs');
const fsp = fs.promises;
const os = require('os');
const { execFile } = require('child_process');

module.exports = function (X) {
  // X: { st() → state, save, OS, shell, net, libDir, send }
  const run = (cmd, args) => new Promise(res => execFile(cmd, args, { windowsHide: true, maxBuffer: 1 << 22 }, (e, out) => res(e ? '' : String(out))));
  const exists = p => { try { return fs.existsSync(p); } catch { return false; } };
  const read = async p => { try { return await fsp.readFile(p, 'utf8'); } catch { return ''; } };

  // ---------- простой разбор VDF/ACF (формат Valve) ----------
  function vdf(text) {
    const root = {}, stack = [root]; let key = null;
    const re = /"((?:[^"\\]|\\.)*)"|([{}])/g; let m;
    while ((m = re.exec(text))) {
      if (m[2] === '{') { const o = {}; stack[stack.length - 1][key] = o; stack.push(o); key = null; }
      else if (m[2] === '}') { stack.pop(); key = null; }
      else if (key == null) key = m[1];
      else { stack[stack.length - 1][key] = m[1].replace(/\\\\/g, '\\'); key = null; }
    }
    return root;
  }
  async function regValue(keyPath, name) {
    const out = await run('reg', ['query', keyPath, '/v', name]);
    const m = out.match(new RegExp(name + '\\s+REG_\\w+\\s+(.+)', 'i'));
    return m ? m[1].trim() : '';
  }

  // ---------- Steam ----------
  async function steamRoot() {
    if (X.OS === 'win') {
      const r = (await regValue('HKCU\\Software\\Valve\\Steam', 'SteamPath')).replace(/\//g, '\\');
      for (const c of [r, 'C:\\Program Files (x86)\\Steam', 'C:\\Program Files\\Steam']) if (c && exists(path.join(c, 'steamapps'))) return c;
    } else if (X.OS === 'mac') { const c = path.join(os.homedir(), 'Library/Application Support/Steam'); if (exists(c)) return c; }
    else for (const c of ['.steam/steam', '.local/share/Steam', '.var/app/com.valvesoftware.Steam/data/Steam']) { const p = path.join(os.homedir(), c); if (exists(path.join(p, 'steamapps'))) return p; }
    return null;
  }
  async function steam() {
    const root = await steamRoot(); if (!root) return [];
    const libs = new Set([path.join(root, 'steamapps')]);
    const lf = vdf(await read(path.join(root, 'steamapps', 'libraryfolders.vdf')));
    Object.values(lf.libraryfolders || lf.LibraryFolders || {}).forEach(v => { const p = typeof v === 'string' ? v : v && v.path; if (p) libs.add(path.join(p, 'steamapps')); });
    const out = [];
    for (const lib of libs) {
      let files = []; try { files = await fsp.readdir(lib); } catch { continue; }
      for (const f of files.filter(f => /^appmanifest_\d+\.acf$/.test(f))) {
        const a = (vdf(await read(path.join(lib, f))).AppState) || {};
        if (!a.appid || !a.name || /^(Steamworks Common|Steam Linux Runtime|Proton|SteamVR)/i.test(a.name)) continue;
        out.push({ id: 's_' + a.appid, src: 'steam', appid: a.appid, name: a.name, dir: path.join(lib, 'common', a.installdir || ''), size: +a.SizeOnDisk || 0, last: (+a.LastPlayed || 0) * 1000,
          img: `https://cdn.cloudflare.steamstatic.com/steam/apps/${a.appid}/header.jpg` });
      }
    }
    return out;
  }

  // ---------- Epic ----------
  async function epic() {
    const dir = X.OS === 'win' ? 'C:\\ProgramData\\Epic\\EpicGamesLauncher\\Data\\Manifests' : X.OS === 'mac' ? path.join(os.homedir(), 'Library/Application Support/Epic/EpicGamesLauncher/Data/Manifests') : null;
    if (!dir || !exists(dir)) return [];
    const out = [];
    for (const f of (await fsp.readdir(dir).catch(() => [])).filter(f => /\.item$/i.test(f))) {
      try {
        const j = JSON.parse(await read(path.join(dir, f)));
        if (!j.DisplayName || j.bIsIncompleteInstall || (j.AppCategories || []).includes('plugins')) continue;
        out.push({ id: 'e_' + String(j.AppName).replace(/\W/g, '').slice(0, 40), src: 'epic', name: j.DisplayName, dir: j.InstallLocation, size: +j.InstallSize || 0,
          url: `com.epicgames.launcher://apps/${encodeURIComponent(j.CatalogNamespace + ':' + j.CatalogItemId + ':' + j.AppName)}?action=launch&silent=true`,
          exe: j.LaunchExecutable ? path.join(j.InstallLocation || '', j.LaunchExecutable) : null });
      } catch {}
    }
    return out;
  }

  // ---------- GOG ----------
  async function gog() {
    if (X.OS !== 'win') return [];
    const out = [];
    const list = await run('reg', ['query', 'HKLM\\SOFTWARE\\WOW6432Node\\GOG.com\\Games']);
    for (const k of list.split(/\r?\n/).map(s => s.trim()).filter(s => /GOG\.com\\Games\\\d+$/i.test(s))) {
      const txt = await run('reg', ['query', k]);
      const v = n => { const m = txt.match(new RegExp('\\s' + n + '\\s+REG_\\w+\\s+(.+)', 'i')); return m ? m[1].trim() : ''; };
      const name = v('gameName'), exe = v('exe'), dir = v('path');
      if (name && exe) out.push({ id: 'g_' + k.split('\\').pop(), src: 'gog', name, dir, exe });
    }
    return out;
  }

  // ---------- itch ----------
  async function itch() {
    const base = X.OS === 'win' ? path.join(process.env.APPDATA || '', 'itch', 'apps') : X.OS === 'mac' ? path.join(os.homedir(), 'Library/Application Support/itch/apps') : path.join(os.homedir(), '.config/itch/apps');
    if (!exists(base)) return [];
    const out = [];
    for (const d of await fsp.readdir(base, { withFileTypes: true }).catch(() => [])) {
      if (!d.isDirectory()) continue;
      const dir = path.join(base, d.name);
      const files = await fsp.readdir(dir).catch(() => []);
      const exe = files.find(f => X.OS === 'win' ? /\.exe$/i.test(f) && !/unins|crash|setup/i.test(f) : !/\./.test(f));
      if (exe) out.push({ id: 'i_' + d.name.replace(/\W/g, '').slice(0, 40), src: 'itch', name: d.name.replace(/[-_]+/g, ' '), dir, exe: path.join(dir, exe) });
    }
    return out;
  }

  // ---------- обложки из интернета (поиск в магазине Steam) ----------
  async function cover(name) {
    const st = X.st(); st.covers = st.covers || {};
    const k = String(name).toLowerCase();
    if (k in st.covers) return st.covers[k];
    let url = null;
    try {
      const r = await X.net.fetch('https://store.steampowered.com/api/storesearch/?l=russian&cc=us&term=' + encodeURIComponent(name), { headers: { 'User-Agent': 'MironHub' } });
      const j = await r.json();
      const it = (j.items || [])[0];
      if (it) url = `https://cdn.cloudflare.steamstatic.com/steam/apps/${it.id}/header.jpg`;
    } catch { return null; }
    st.covers[k] = url; X.save();
    return url;
  }

  async function scan() {
    const st = X.st();
    const [s, e, g, i] = await Promise.all([steam().catch(() => []), epic().catch(() => []), gog().catch(() => []), itch().catch(() => [])]);
    for (const x of [...e, ...g, ...i]) if (!x.img) x.img = await cover(x.name).catch(() => null);
    // GOG/itch/Epic с exe запускаем сами — так считается время
    for (const x of [...g, ...i]) {
      const prev = st.installed[x.id] || {};
      st.installed[x.id] = { ...prev, tag: '', exec: x.exe, kind: 'store', dir: x.dir, play: prev.play || 0, last: prev.last };
    }
    st.stores = { at: Date.now(), steam: s, epic: e, gog: g, itch: i };
    X.save();
    return st.stores;
  }
  function list(force) {
    const st = X.st();
    if (!force && st.stores && Date.now() - st.stores.at < 10 * 60e3) return st.stores;
    return scan();
  }
  async function launchStore(id) {
    const st = X.st(), all = st.stores || {};
    const x = [...(all.steam || []), ...(all.epic || [])].find(z => z.id === id);
    if (!x) return false;
    if (x.src === 'steam') await X.shell.openExternal('steam://rungameid/' + x.appid);
    else await X.shell.openExternal(x.url);
    x.last = Date.now(); day(id, 0); X.save();
    return true;
  }

  // ---------- статистика по дням ----------
  function day(id, ms) {
    const st = X.st(); st.daily = st.daily || {};
    const d = new Date(); const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const o = st.daily[k] = st.daily[k] || {};
    o[id] = (o[id] || 0) + ms;
    st.launches = st.launches || {}; if (!ms) st.launches[k] = (st.launches[k] || 0) + 1;
    // держим последние 400 дней
    const keys = Object.keys(st.daily).sort(); while (keys.length > 400) delete st.daily[keys.shift()];
    X.save();
  }

  // ---------- диск ----------
  async function disk(dir) {
    try { const s = await fsp.statfs(dir || X.libDir()); return { free: s.bavail * s.bsize, total: s.blocks * s.bsize }; } catch { return null; }
  }
  async function dirSize(dir, depth = 8) {
    let n = 0;
    const go = async (d, k) => {
      let list = []; try { list = await fsp.readdir(d, { withFileTypes: true }); } catch { return; }
      for (const e of list) { const f = path.join(d, e.name); if (e.isDirectory()) { if (k > 0) await go(f, k - 1); } else { try { n += (await fsp.stat(f)).size; } catch {} } }
    };
    await go(dir, depth);
    return n;
  }

  // ---------- ярлык на рабочем столе ----------
  async function shortcut(id, name, exec) {
    const desk = path.join(os.homedir(), 'Desktop');
    const safe = String(name).replace(/[\\/:*?"<>|]/g, '').slice(0, 60) || 'Game';
    if (X.OS === 'win') return X.shell.writeShortcutLink(path.join(desk, safe + '.lnk'), 'create', { target: exec, cwd: path.dirname(exec), description: safe });
    if (X.OS === 'linux') { await fsp.writeFile(path.join(desk, safe + '.desktop'), `[Desktop Entry]\nType=Application\nName=${safe}\nExec="${exec}"\nPath=${path.dirname(exec)}\n`, { mode: 0o755 }); return true; }
    return false;
  }

  // ---------- перенос игры в другую папку ----------
  async function move(id, to) {
    const st = X.st(), it = st.installed[id];
    if (!it || !it.dir || !exists(it.dir)) throw new Error('no-dir');
    const dest = path.join(to, id, path.basename(it.dir));
    await fsp.mkdir(path.dirname(dest), { recursive: true });
    await fsp.cp(it.dir, dest, { recursive: true });
    const rel = it.exec ? path.relative(it.dir, it.exec) : null;
    await fsp.rm(it.dir, { recursive: true, force: true });
    it.dir = dest; if (rel) it.exec = path.join(dest, rel);
    X.save();
    return it;
  }

  return { list, scan, launchStore, cover, day, disk, dirSize, shortcut, move };
};
