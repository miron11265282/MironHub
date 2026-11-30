// Miron Hub — оверлей поверх игры
(() => {
  const $ = s => document.querySelector(s);
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PJ = window.HUB ? HUB.PROJECTS : [];
  let D = { games: [] }, H = null, tab = 'friends', thread = null, openAt = 0, tick = null, statT = null, site = null, gallery = [], invited = {};
  const en = () => D.lang === 'en';
  const t = (ru, e) => (en() ? e : ru);
  const hms = ms => { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
  const hrs = ms => (ms / 3600000 >= 10 ? Math.round(ms / 3600000) : (ms / 3600000).toFixed(1)) + t(' ч', ' h');
  const ava = (p, cls = '') => `<span class="ava ${cls}" style="--av:${esc(p.color || '#e0703f')}">${esc(p.avatar || '?')}</span>`;
  const G = () => D.games[0] || { id: 'hub', name: 'Miron Hub', color: '#e0703f', session: 0, total: 0, img: 'img/phonelogy.jpg' };
  const I = n => ICON(n);
  const INV = /^🎮 invite:([a-z]+)$/;

  // ---------- островок ----------
  function island() {
    const g = G();
    $('#island').innerHTML = `<img src="${esc(g.img || '')}" alt=""><div class="gn">${esc(g.name)}<small>${esc(g.tag || '')}${g.no ? ' · №' + esc(g.no) : ''}</small></div><div class="sep"></div><div class="live">${I('clock')}${t('В игре', 'In game')} <b id="isess">${hms(g.session)}</b></div><div class="clk" id="clk"></div>`;
    const b = el('button', 'back', `${t('Вернуться в игру', 'Back to game')} <kbd>${esc(D.key || 'Shift+Tab')}</kbd>`); b.onclick = close; $('#island').append(b);
  }
  // ---------- левая колонка: игра + достижения ----------
  function left() {
    const g = G(), st = g.stats || {};
    const L = $('#left'); L.innerHTML = '';
    const gb = el('div', 'glass box');
    const chips = [];
    chips.push(`<div class="chip"><b id="itot">${hrs(g.total)}</b><small>${t('всего', 'total')}</small></div>`);
    if (st.fps != null) chips.push(`<div class="chip"><b>${esc(st.fps)}</b><small>FPS</small></div>`);
    if (st.level != null) chips.push(`<div class="chip"><b>${esc(st.level)}</b><small>${t('уровень', 'level')}</small></div>`);
    if (st.money != null) chips.push(`<div class="chip"><b>${esc(st.money)}</b><small>${t('деньги', 'money')}</small></div>`);
    (st.extra || []).slice(0, 3).forEach(x => chips.push(`<div class="chip"><b>${esc(x.value)}</b><small>${esc(x.label)}</small></div>`));
    gb.innerHTML = `<div class="poster"><img src="${esc(g.img || '')}" alt=""><b>${esc(g.name)}</b></div><div class="timer" id="tsess">${hms(g.session)}</div><div class="tl">${t('эта сессия', 'this session')}</div><div class="chips">${chips.join('')}</div>`;
    L.append(gb);
    // достижения: свои у игры, иначе — Hub
    const ab = el('div', 'glass box achbox');
    const list = Array.isArray(st.achievements) && st.achievements.length ? st.achievements.map(a => ({ icon: a.icon || '★', name: a.name || a.id, desc: a.desc || '', got: !!(a.got || a.at) })) : (H && H.all) || [];
    const own = Array.isArray(st.achievements) && st.achievements.length;
    const n = list.filter(a => a.got).length, pct = list.length ? Math.round(n / list.length * 100) : 0;
    ab.innerHTML = `<div class="cap">${own ? t('Достижения игры', 'Game achievements') : t('Достижения Hub', 'Hub achievements')}<em>${n} ${t('из', 'of')} ${list.length}</em></div><div class="bar"><i></i></div>`;
    const ic = el('div', 'alist');
    if (!list.length) ic.append(el('div', 'empty', t('Игра пока не передаёт достижения в Hub.', 'The game does not report achievements yet.')));
    list.slice().sort((a, b) => b.got - a.got).forEach(a => ic.append(el('div', 'al' + (a.got ? ' got' : ''), `${I(a.got ? 'trophy' : 'lock')}<div><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></div>`)));
    ab.append(ic); L.append(ab);
    requestAnimationFrame(() => setTimeout(() => { const r = ab.querySelector('.bar i'); if (r) r.style.width = pct + '%'; }, 60));
  }
  // ---------- правая колонка: профиль, недавние, позвать в игру ----------
  function right() {
    const R = $('#right'); R.innerHTML = '';
    const pb = el('div', 'glass box pf');
    if (H && H.me) {
      const p = Math.max(0, Math.min(1, (H.me.xp - H.me.base) / Math.max(1, H.me.next - H.me.base)));
      pb.innerHTML = `${ava(H.me, 'xl')}<div><h2>${esc(H.me.nick)}</h2><p><span class="lvb">${H.me.level}</span>${H.me.xp} XP, ${t('до уровня ещё', 'next level in')} ${H.me.next - H.me.xp}</p><div class="bar"><i style="width:${Math.round(p * 100)}%"></i></div></div>`;
    } else pb.innerHTML = `<div class="empty">${I('user')}${t('Войди в Hub, и здесь будут уровень, друзья и чат.', 'Sign in to Hub for levels, friends and chat.')}</div>`;
    R.append(pb);
    if (H && H.recent && H.recent.length) {
      const rb = el('div', 'glass box', `<div class="cap">${t('Недавно открыто', 'Recently unlocked')}</div>`);
      const rc = el('div', 'recent');
      H.recent.slice(0, 3).forEach(a => rc.append(el('div', 'rc', `${I('trophy')}<div><b>${esc(a.name)}</b><small>${new Date(a.at).toLocaleDateString(en() ? 'en-GB' : 'ru-RU')}</small></div>`)));
      rb.append(rc); R.append(rb);
    }
    const g = G(), on = (H && H.friends || []).filter(f => f.online && f.playing !== g.name);
    if (H && H.me && g.id !== 'hub') {
      const ib = el('div', 'glass box', `<div class="cap">${t('Позвать в ', 'Invite to ')}${esc(g.name)}</div>`);
      const il = el('div', 'invl');
      if (!on.length) il.append(el('p', 'empty', t('Сейчас никого из друзей нет в сети.', 'No friends online right now.')));
      on.forEach(f => { const b = el('button', invited[f.id] ? 'sent' : '', `${ava(f)}${esc(f.nick)}<span class="r">${invited[f.id] ? t('позван', 'invited') : t('позвать', 'invite')}</span>`); b.onclick = () => { invited[f.id] = 1; hub.ovAct({ kind: 'send', to: f.id, body: '🎮 invite:' + g.id }); sfx.msg(); b.classList.add('sent'); b.querySelector('.r').textContent = t('позван', 'invited'); }; il.append(b); });
      ib.append(il); R.append(ib);
    }
  }
  // ---------- центр: вкладки ----------
  function tabs() {
    const unread = (H && H.friends || []).reduce((a, f) => a + (f.unread || 0), 0);
    const T = [['friends', 'friends', t('Друзья', 'Friends'), unread], ['web', 'globe', t('Браузер', 'Browser')], ['notes', 'note', t('Заметки', 'Notes')], ['gallery', 'image', t('Галерея', 'Gallery')]];
    const n = $('#tabs'); n.innerHTML = '';
    T.forEach(([k, i, name, badge]) => { const b = el('button', tab === k ? 'on' : '', `${I(i)}${name}${badge ? `<em>${badge}</em>` : ''}`); b.onclick = () => { tab = k; sfx.click(); mid(); }; n.append(b); });
  }
  function mid() {
    tabs();
    const P = $('#pane'); P.innerHTML = ''; P.className = '';
    if (tab === 'friends') return friendsPane(P);
    if (tab === 'web') return webPane(P);
    if (tab === 'notes') { P.className = 'notes'; const ta = el('textarea'); const k = 'ovNote_' + G().id; ta.value = localStorage.getItem(k) || ''; ta.placeholder = t('Заметки к ', 'Notes for ') + G().name + t(': коды, планы, подсказки…', ': codes, plans, hints…'); ta.oninput = () => localStorage.setItem(k, ta.value); ta.onkeydown = e => e.stopPropagation(); P.append(ta); setTimeout(() => ta.focus(), 50); return; }
    if (tab === 'gallery') return galleryPane(P);
  }
  function friendsPane(P) {
    const fr = (H && H.friends) || [];
    if (!H || !H.me) { P.append(el('div', 'empty', `${I('friends')}${t('Войди в аккаунт в Hub, чтобы видеть друзей и переписываться прямо из игры.', 'Sign in to Hub to see friends and chat right from the game.')}`)); return; }
    if (!fr.length) { P.append(el('div', 'empty', `${I('friends')}${t('Друзей пока нет. Добавь их в Hub → Друзья по нику.', 'No friends yet. Add them in Hub → Friends by nickname.')}`)); return; }
    const w = el('div', 'fwrap'), fl = el('div', 'fl');
    const g = G();
    fr.forEach(f => {
      const same = f.online && f.playing === g.name;
      const r = el('div', 'fr' + (thread && thread.id === f.id ? ' on' : '') + (same ? ' same' : ''), `${ava(f)}<i class="dot ${f.online ? (f.playing ? 'play' : 'on') : ''}"></i><span><b>${esc(f.nick)}</b><small>${esc(same ? t('тоже здесь!', 'playing with you!') : f.online ? (f.playing ? t('играет в ', 'playing ') + f.playing : t('в сети', 'online')) : t('не в сети', 'offline'))}</small></span>${f.unread ? `<em>${f.unread}</em>` : ''}`);
      r.onclick = () => { thread = { id: f.id, msgs: null }; f.unread = 0; hub.ovAct({ kind: 'thread', to: f.id }); mid(); };
      fl.append(r);
    });
    w.append(fl);
    const cp = el('div', 'chatp');
    if (!thread) thread = { id: fr[0].id, msgs: null }, hub.ovAct({ kind: 'thread', to: fr[0].id });
    const f = fr.find(x => x.id === thread.id) || fr[0];
    const hh = el('div', 'chh', `${ava(f)}<span><b>${esc(f.nick)}</b><small>${esc(f.online ? (f.playing ? t('играет в ', 'playing ') + f.playing : t('в сети', 'online')) : t('не в сети', 'offline'))}</small></span>`);
    const cb = el('button', 'b', I('phone') + t('Позвонить', 'Call')); cb.onclick = () => hub.ovAct({ kind: 'call', to: f.id });
    hh.append(cb); cp.append(hh);
    const ms = el('div', 'msgs');
    (thread.msgs || []).forEach(m => ms.append(msgEl(m)));
    if (thread.msgs && !thread.msgs.length) ms.append(el('div', 'empty', t('Сообщений пока нет.', 'No messages yet.')));
    if (!thread.msgs) ms.append(el('div', 'empty', '…'));
    cp.append(ms);
    const sd = el('div', 'send'); const i = el('input'); i.placeholder = t('Сообщение…', 'Message…'); i.maxLength = 2000;
    const b = el('button', 'b acc', I('send'));
    const go = () => { const v = i.value.trim(); if (!v) return; hub.ovAct({ kind: 'send', to: thread.id, body: v }); thread.msgs = [...(thread.msgs || []), { mine: true, body: v }]; sfx.click(); mid(); setTimeout(() => { const n = document.querySelector('.send input'); n && n.focus(); }, 0); };
    b.onclick = go; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go(); if (e.key === 'Escape') close(); };
    sd.append(i, b); cp.append(sd); w.append(cp); P.append(w);
    setTimeout(() => { ms.scrollTop = ms.scrollHeight; }, 0);
  }
  function msgEl(m) {
    const iv = INV.exec(m.body || '');
    if (iv) {
      const p = PJ.find(x => x.id === iv[1]);
      if (p) {
        const d = el('div', 'inv' + (m.mine ? ' mine' : ''), `<img src="${esc(p.img)}" alt=""><div><b>${m.mine ? t('Ты позвал в ', 'You invited to ') : t('Зовёт в ', 'Invites you to ')}${esc(p.name)}</b><small>${t('приглашение в игру', 'game invite')}</small></div>`);
        d.style.setProperty('--c', p.color);
        if (!m.mine) { const b = el('button', 'b acc', I('play') + t('Играть', 'Play')); b.onclick = async () => { if (!(await hub.ovLaunch(p.id))) hub.ovOpenHub(); }; d.append(b); }
        return d;
      }
    }
    const d = el('div', 'm' + (m.mine ? ' mine' : '')); d.textContent = m.body; return d;
  }
  function webPane(P) {
    const row = el('div', 'brow');
    const sites = [{ id: 'all', name: t('Все проекты', 'All projects'), url: 'https://miron11265282.github.io/' }, ...PJ.filter(p => p.site && /miron11265282\.github\.io/.test(p.site)).map(p => ({ id: p.id, name: p.name, url: p.site }))];
    if (!site) site = sites.find(s => s.id === G().id) || sites[0];
    sites.forEach(s => { const b = el('button', 'b' + (site.id === s.id ? ' on' : ''), esc(s.name)); b.onclick = () => { site = s; mid(); }; row.append(b); });
    P.append(row);
    const f = el('iframe'); f.src = site.url; f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms'); f.referrerPolicy = 'no-referrer';
    P.append(f);
  }
  async function galleryPane(P) {
    const row = el('div', 'brow');
    const s1 = el('button', 'b acc', I('camera') + t('Скриншот', 'Screenshot')); s1.onclick = doShot;
    const s2 = el('button', 'b', I('film') + t('Клип 30 с', '30 s clip')); s2.onclick = () => { if (!D.clips) { s2.textContent = t('Включи клипы в настройках Hub', 'Turn on clips in Hub settings'); return; } hub.ovClip(); };
    const s3 = el('button', 'b', t('Скриншоты', 'Screenshots')); s3.onclick = () => hub.ovShots();
    const s4 = el('button', 'b', t('Клипы', 'Clips')); s4.onclick = () => hub.ovClips();
    row.append(s1, s2, s3, s4); P.append(row);
    const g = el('div', 'gal'); P.append(g);
    gallery = await hub.ovGallery().catch(() => []);
    if (!gallery.length) g.append(el('div', 'empty', `${I('image')}${t('Здесь появятся скриншоты (Shift+F12) и клипы (Shift+F11).', 'Screenshots (Shift+F12) and clips (Shift+F11) show up here.')}`));
    gallery.forEach(x => { const d = el('div', '', x.kind === 'clip' ? `<video src="${esc(x.url)}" muted preload="metadata"></video><small>${I('film')}${esc(x.name)}</small>` : `<img src="${esc(x.url)}" alt=""><small>${esc(x.name)}</small>`); d.onclick = () => hub.ovOpenFile(x.path); if (x.kind === 'clip') { d.onmouseenter = () => d.firstChild.play().catch(() => {}); d.onmouseleave = () => d.firstChild.pause(); } g.append(d); });
  }
  // ---------- док ----------
  function dock() {
    const d = $('#dock'); d.innerHTML = '';
    const add = (i, name, fn, key = '') => { const b = el('button', '', `${I(i)}${name}${key ? ` <kbd>${key}</kbd>` : ''}`); b.onclick = fn; d.append(b); };
    add('camera', t('Скриншот', 'Screenshot'), doShot, 'Shift+F12');
    if (D.clips) add('film', t('Сохранить клип', 'Save clip'), () => hub.ovClip(), 'Shift+F11');
    add('image', t('Галерея', 'Gallery'), () => { tab = 'gallery'; mid(); });
    d.append(el('i', 'grow'));
    add('home', t('Открыть Hub', 'Open Hub'), () => hub.ovOpenHub());
  }
  async function doShot() { sfx.click(); const f = await hub.ovShot(); if (f) { const fl = $('#flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); if (tab === 'gallery') mid(); } }

  function drawAll() {
    const g = G();
    document.documentElement.style.setProperty('--acc', g.color);
    island(); left(); right(); mid(); dock(); clock();
  }
  function clock() {
    const c = $('#clk'); if (c) c.textContent = new Date().toLocaleTimeString(en() ? 'en-GB' : 'ru-RU', { hour: '2-digit', minute: '2-digit' });
    const g = D.games[0]; if (!g) return;
    const dt = Date.now() - openAt;
    for (const id of ['#isess', '#tsess']) { const e = $(id); if (e) e.textContent = hms(g.session + dt); }
    const tt = $('#itot'); if (tt) tt.textContent = hrs(g.total + dt);
  }
  function close() { hub.ovClose(); }

  hub.on('ov', d => {
    D = d; openAt = Date.now(); invited = {};
    document.documentElement.dataset.l = d.lang;
    $('#bgshot').style.backgroundImage = d.bg ? `url(${d.bg})` : '';
    drawAll();
    clearInterval(tick); tick = setInterval(clock, 1000);
    clearInterval(statT); statT = setInterval(async () => { const s = await hub.ovStats().catch(() => null); if (s && s.games[0] && D.games[0] && JSON.stringify(s.games[0].stats) !== JSON.stringify(D.games[0].stats)) { D.games[0].stats = s.games[0].stats; left(); } }, 3000);
    requestAnimationFrame(() => requestAnimationFrame(() => $('#ov').classList.add('on')));
    sfx.set(true, .35); sfx.nav();
  });
  hub.on('ovHub', d => {
    const keep = H && H.friends ? Object.fromEntries(H.friends.map(f => [f.id, f.unread])) : {};
    H = d;
    if (d.thread && thread && d.thread.id === thread.id) thread.msgs = d.thread.msgs;
    if (d.msg && thread && d.msg.from === thread.id && thread.msgs) thread.msgs = [...thread.msgs, { mine: false, body: d.msg.body }];
    const a = document.activeElement, v = a && a.tagName === 'INPUT' ? a.value : null;
    if (tab === 'friends') mid(); else tabs();
    right(); if (!(D.games[0] && D.games[0].stats && D.games[0].stats.achievements)) left();
    if (v != null) { const n = document.querySelector('.send input'); if (n) { n.value = v; n.focus(); } }
  });
  hub.on('ovHide', () => { $('#ov').classList.remove('on'); clearInterval(tick); clearInterval(statT); });
  hub.on('ovShot', () => { if (tab === 'gallery') mid(); });
  hub.on('ovClip', () => { sfx.done(); if (tab === 'gallery') mid(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  $('#ov').addEventListener('mousedown', e => { if (e.target.id === 'ov') close(); });
})();
