// Miron Hub в браузере и на телефоне: заменяет мост Electron (window.hub).
// Игры не ставятся — кнопки открывают веб-версии и файлы релизов.
(function () {
  if (window.hub) return;
  const VER = '__HUB_VER__';
  const REPO = 'miron11265282/MironHub';
  const ANDROID = /Android/i.test(navigator.userAgent);
  const LS = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const st = { settings: LS('hubWebSettings', { lang: /^ru|^uk|^be|^kk/i.test(navigator.language) ? 'ru' : 'en', theme: 'studio', sound: true }), seen: LS('hubWebSeen', {}) };
  const save = () => { localStorage.setItem('hubWebSettings', JSON.stringify(st.settings)); localStorage.setItem('hubWebSeen', JSON.stringify(st.seen)); };
  async function gh(url, maxAge = 10 * 60e3) {
    const k = 'gh:' + url;
    try { const c = JSON.parse(sessionStorage.getItem(k)); if (c && Date.now() - c.t < maxAge) return c.d; } catch {}
    const r = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const d = await r.json();
    try { sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch {}
    return d;
  }
  const P = id => HUB.PROJECTS.find(p => p.id === id);
  function pick(p, rel) {
    const rules = (p.assets && p.assets.win) || [];
    for (const r of rel) for (const [re, kind] of rules) {
      const rx = new RegExp(re.source.replace('{arch}', 'x64'), re.flags);
      const a = r.assets.find(a => rx.test(a.name));
      if (a) return { tag: r.tag_name, name: a.name, url: a.browser_download_url, size: a.size, kind, published: r.published_at };
    }
    return null;
  }
  const noop = async () => null;
  window.hub = {
    web: true,
    boot: async () => ({ os: 'web', arch: ANDROID ? 'android' : '', version: VER, settings: st.settings, seen: st.seen, lib: '' }),
    async info(id) {
      const p = P(id); let rel = [], err = null, repo = null;
      try { rel = (await gh(`https://api.github.com/repos/${p.repo}/releases?per_page=12`)).filter(r => !r.draft); } catch (e) { err = String(e.message || e); }
      try { repo = await gh(`https://api.github.com/repos/${p.repo}`, 60 * 60e3); } catch {}
      const mobile = [];
      for (const r of rel.slice(0, 3)) for (const a of r.assets) if (/\.(apk|ipa)$/i.test(a.name) && !mobile.find(m => m.ext === a.name.slice(-3).toLowerCase())) mobile.push({ ext: a.name.slice(-3).toLowerCase(), name: a.name, url: a.browser_download_url, size: a.size });
      // на телефоне вместо exe предлагаем apk, если он есть
      let asset = ANDROID ? (mobile.find(m => m.ext === 'apk') ? { ...mobile.find(m => m.ext === 'apk'), tag: rel[0] && rel[0].tag_name, kind: 'apk' } : null) : pick(p, rel);
      return { id, err, asset, mobile, stars: repo ? repo.stargazers_count : null, releases: rel.slice(0, 8).map(r => ({ tag: r.tag_name, name: r.name, date: r.published_at, body: r.body || '', url: r.html_url })), installed: null, running: false, busy: null };
    },
    hubNews: async () => { try { return await gh(`https://raw.githubusercontent.com/${REPO}/main/news.json`, 30 * 60e3); } catch { return null; } },
    async install(id) { const d = await this.info(id); if (d.asset) window.open(d.asset.url, '_blank', 'noopener'); return { err: 'cancel' }; },
    launch: async id => { const p = P(id); if (p && (p.web || p.site)) { window.open(p.web || p.site, '_blank', 'noopener'); return { ok: 1 }; } return { err: 'missing' }; },
    open: async u => { if (/^https:\/\//.test(u)) window.open(u, '_blank', 'noopener'); },
    settings: async o => { st.settings = { ...st.settings, ...(o || {}) }; save(); return st.settings; },
    seen: async (id, tag) => { st.seen[id] = tag; save(); },
    sysinfo: async () => ({ os: 'web', arch: '', version: VER, electron: '-', osv: navigator.userAgent.slice(0, 120), mem: (navigator.deviceMemory || '?') + ' GB', cpu: (navigator.hardwareConcurrency || '?') + ' threads' }),
    custom: async op => (op === 'list' ? [] : null),
    lib3: async () => null,
    notify: async o => { try { if (document.hidden && Notification.permission === 'granted') new Notification(o.title || 'Miron Hub', { body: o.body || '', icon: 'img/icon.png' }); } catch {} },
    win: async a => { try { if (a === 'full') await document.documentElement.requestFullscreen(); if (a === 'unfull' && document.fullscreenElement) await document.exitFullscreen(); } catch {} },
    cancel: noop, locate: noop, uninstall: noop, folder: noop, pickDir: noop, checkHub: noop, verify: noop, saves: noop, hubRestart: noop, focus: noop,
    ovClose: noop, ovOpenHub: noop, ovShot: noop, ovShots: async () => [], ovClip: noop, ovClips: async () => [], clipSave: noop, ovLaunch: noop, ovStats: noop, ovGallery: noop, ovOpenFile: noop,
    ovData: () => {}, ovAct: () => {}, on: () => {}
  };
  document.documentElement.classList.add('web');
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
