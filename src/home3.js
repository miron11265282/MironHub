// Miron Hub 3.0 — витрина, библиотека, большой экран, Ctrl+K, превью, погода
(function () {
  let C = null;
  const L = () => C.L();
  const t2 = (ru, en) => (L() ? en : ru);
  const E = s => C.escHTML(s == null ? '' : String(s));
  const PREV = new Set(['phonelogy', 'flashlab', 'techshop', 'numerology', 'mess', 'techverse', 'party']);
  const prevSrc = id => (PREV.has(id) ? 'img/prev/' + id + '.webm' : '');

  // ---------- видео-превью при наведении ----------
  function hoverPreviews() {
    let timer = 0, curEl = null;
    const stop = () => { clearTimeout(timer); if (curEl) { const v = curEl.querySelector('video.pv'); if (v) { v.classList.remove('on'); setTimeout(() => v.remove(), 250); } curEl = null; } };
    document.addEventListener('pointerover', e => {
      const f = e.target.closest('[data-pv]');
      if (f === curEl) return;
      stop();
      if (!f || !prevSrc(f.dataset.pv)) return;
      curEl = f;
      timer = setTimeout(() => {
        const box = f.querySelector('.shot') || f;
        const v = document.createElement('video');
        v.className = 'pv'; v.muted = true; v.loop = true; v.playsInline = true; v.src = prevSrc(f.dataset.pv);
        v.oncanplay = () => v.classList.add('on');
        box.append(v); v.play().catch(() => {});
      }, 450);
    });
    document.addEventListener('pointerleave', stop);
  }

  // ---------- часы и погода ----------
  let wx = null, wxAt = 0;
  async function weather() {
    if (wx && Date.now() - wxAt < 30 * 60e3) return wx;
    try {
      const c = JSON.parse(localStorage.getItem('hubWx') || 'null');
      if (c && Date.now() - c.t < 30 * 60e3) { wx = c.d; wxAt = c.t; return wx; }
    } catch {}
    const r = await fetch('https://wttr.in/?format=j1&lang=' + (L() ? 'en' : 'ru'));
    if (!r.ok) throw new Error('wx');
    const j = await r.json(), cc = j.current_condition[0], area = (j.nearest_area || [])[0];
    wx = { temp: +cc.temp_C, feels: +cc.FeelsLikeC, code: +cc.weatherCode, text: ((L() ? cc.weatherDesc : cc.lang_ru || cc.weatherDesc) || [{}])[0].value || '', city: area ? (area.areaName[0] || {}).value : '' };
    wxAt = Date.now(); localStorage.setItem('hubWx', JSON.stringify({ t: wxAt, d: wx }));
    return wx;
  }
  function wxIcon(code) {
    if (code === 113) return 'sun'; if ([116, 119, 122].includes(code)) return 'cloud';
    if (code >= 179 && code <= 395 && [179, 182, 185, 227, 230, 323, 326, 329, 332, 335, 338, 368, 371, 392, 395].includes(code)) return 'snow';
    if (code >= 200) return 'rain'; return 'cloud';
  }
  const WXI = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    cloud: '<path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.1 4.7 4.7 0 0 0 7 18.5z"/>',
    rain: '<path d="M7 15.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 6.1 4.7 4.7 0 0 0 7 15.5zM9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5"/>',
    snow: '<path d="M7 15.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 6.1 4.7 4.7 0 0 0 7 15.5z"/><circle cx="9" cy="19.5" r=".8"/><circle cx="13" cy="20.5" r=".8"/><circle cx="17" cy="19.5" r=".8"/>'
  };
  function clockBox() {
    const b = C.el('div', 'h3clock');
    const draw = () => {
      if (!b.isConnected && b._t) { clearInterval(b._t); return; }
      const d = new Date(), loc = L() ? 'en-GB' : 'ru-RU';
      const h = d.getHours(), greet = h < 5 ? t2('Доброй ночи', 'Good night') : h < 12 ? t2('Доброе утро', 'Good morning') : h < 18 ? t2('Добрый день', 'Good afternoon') : t2('Добрый вечер', 'Good evening');
      const nick = window.ACC && ACC._ && ACC._.prof ? ', ' + ACC._.prof.nick : '';
      b.querySelector('.g').textContent = greet + nick;
      b.querySelector('.tm').textContent = d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' });
      b.querySelector('.dt').textContent = d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' });
    };
    b.innerHTML = `<div class="l"><div class="g"></div><div class="dt"></div></div><div class="tm"></div><div class="wx"></div>`;
    draw(); b._t = setInterval(draw, 15e3);
    if (localStorage.getItem('hubWxOff') !== '1') weather().then(w => {
      const x = b.querySelector('.wx');
      x.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${WXI[wxIcon(w.code)]}</svg><div><b>${w.temp > 0 ? '+' : ''}${w.temp}°</b><small>${E(w.text)}${w.city ? ' · ' + E(w.city) : ''}</small></div>`;
      x.title = t2('Ощущается как ', 'Feels like ') + w.feels + '°';
    }).catch(() => {});
    return b;
  }

  // ---------- карусель ----------
  function carousel() {
    const items = C.feed(0);
    const seen = new Set(), slides = [];
    items.forEach(x => { if (!seen.has(x.p.id)) { seen.add(x.p.id); slides.push(x); } });
    C.PROJECTS.forEach(p => { if (!seen.has(p.id)) slides.push({ p, r: null }); });
    const box = C.el('section', 'car3');
    let i = 0, timer = 0, paused = false;
    const stage = C.el('div', 'stage'), dots = C.el('div', 'dots');
    box.append(stage, dots);
    const prev = C.el('button', 'nav3 l', '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    const next = C.el('button', 'nav3 r', '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    prev.onclick = () => show(i - 1, true); next.onclick = () => show(i + 1, true);
    box.append(prev, next);
    slides.forEach((s, k) => {
      const d = C.el('button', '', `<img src="${s.p.shot}" alt=""><span>${E(C.pname(s.p))}</span><i></i>`);
      d.onclick = () => show(k, true); dots.append(d);
    });
    function show(k, user) {
      i = (k + slides.length) % slides.length;
      const s = slides[i], p = s.p, d = C.info[p.id];
      box.style.setProperty('--acc', p.color); box.dataset.form = (window.STUDIO && STUDIO.form(p.id)) || 'mon';
      const old = stage.firstChild;
      const sl = C.el('div', 'sl');
      const vs = prevSrc(p.id);
      sl.innerHTML = `<div class="wm" aria-hidden="true">${E(C.pname(p).split(' ')[0])}</div><img class="bg" src="${p.shot}" alt="">${vs ? `<video class="bg v" src="${vs}" muted loop playsinline></video>` : ''}<div class="sh"></div>
        <div class="in"><div class="kick">${s.r ? t2('Новая версия', 'New version') + ' · ' + E(s.r.tag) + ' · ' + C.ago(s.r.date) : E(p.genre[L()])}</div>
        <h1>${E(C.pname(p))}</h1><p>${p.text[L()]}</p><div class="row"></div></div>`;
      const row = sl.querySelector('.row');
      row.append(C.mainBtn(p));
      if (p.web) { const b = C.el('button', 'btn', `${C.ico('globe')}<span>${t2('В браузере', 'In browser')}</span>`); b.onclick = () => { hub.open(p.web); ACC.track('web'); }; row.append(b); }
      const more = C.el('button', 'btn', `<span>${t2('Страница игры', 'Game page')}</span>`); more.onclick = () => C.go({ v: 'p', id: p.id }); row.append(more);
      const v = sl.querySelector('video'); if (v) { v.oncanplay = () => v.classList.add('on'); v.play().catch(() => {}); }
      stage.append(sl);
      requestAnimationFrame(() => sl.classList.add('on'));
      if (old) { old.classList.remove('on'); old.classList.add('out'); setTimeout(() => old.remove(), 600); }
      [...dots.children].forEach((x, n) => { x.classList.toggle('on', n === i); x.querySelector('i').style.animation = 'none'; });
      const bar = dots.children[i].querySelector('i'); void bar.offsetWidth; bar.style.animation = '';
      if (user) window.sfx && sfx.click();
      clearTimeout(timer); timer = setTimeout(tick, 9000);
    }
    function tick() { if (!box.isConnected) return; if (paused || document.hidden) { timer = setTimeout(tick, 1500); return; } show(i + 1); }
    box.onpointerenter = () => { paused = true; box.classList.add('hold'); };
    box.onpointerleave = () => { paused = false; box.classList.remove('hold'); };
    show(0);
    return box;
  }

  // ---------- полки ----------
  function shelf(title, cards, link) {
    if (!cards.length) return null;
    const s = C.el('section', 'shelf3');
    s.innerHTML = `<div class="h-sec"><h2>${title}</h2>${link ? `<a>${link[0]}</a>` : ''}</div>`;
    if (link) s.querySelector('a').onclick = link[1];
    const row = C.el('div', 'row3');
    cards.forEach(c => row.append(c));
    const wrap = C.el('div', 'rowwrap'); wrap.append(row);
    const mk = (cls, dir) => { const b = C.el('button', 'scr ' + cls, `<svg viewBox="0 0 24 24"><path d="${dir > 0 ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`); b.onclick = () => row.scrollBy({ left: dir * row.clientWidth * .8, behavior: 'smooth' }); return b; };
    wrap.append(mk('l', -1), mk('r', 1));
    s.append(wrap);
    return s;
  }
  function wideCard(p, sub, onPlay) {
    const c = C.el('div', 'wc3'); c.dataset.pv = p.id; c.style.setProperty('--acc', p.color);
    c.innerHTML = `<div class="shot"><img src="${p.shot}" alt="" loading="lazy"></div><div class="bd"><b>${E(C.pname(p))}</b><small>${sub}</small></div>`;
    if (onPlay) { const b = C.el('button', 'btn main play sm', `${C.ico('play')}`); b.title = t2('Играть', 'Play'); b.onclick = e => { e.stopPropagation(); onPlay(); }; c.querySelector('.bd').append(b); }
    c.onclick = () => C.go({ v: 'p', id: p.id });
    return c;
  }
  function continueShelf() {
    const list = C.PROJECTS.map(p => ({ p, d: C.info[p.id] })).filter(x => x.d && x.d.installed && x.d.installed.exec)
      .sort((a, b) => (b.d.installed.last || 0) - (a.d.installed.last || 0));
    const cards = list.map(({ p, d }) => wideCard(p, (d.installed.last ? t2('Последний запуск: ', 'Last played: ') + C.ago(new Date(d.installed.last).toISOString()) : t2('Ещё не запускал', 'Not played yet')) + (d.installed.play ? ' · ' + C.dur(d.installed.play) : ''), () => C.launch(p)));
    (window.LCH ? LCH.custom : []).forEach(g => {
      const c = C.el('div', 'wc3');
      c.innerHTML = `<div class="shot">${g.img ? `<img src="${g.img}" alt="">` : `<span class="cgph">${E((g.name || '?')[0])}</span>`}</div><div class="bd"><b>${E(g.name)}</b><small>${t2('Своя игра', 'Own game')}${g.play ? ' · ' + C.dur(g.play) : ''}</small></div>`;
      const b = C.el('button', 'btn main play sm', C.ico('play')); b.onclick = async e => { e.stopPropagation(); const r = await hub.launch(g.id); if (!r.err) { sfx.launch(); ACC.track('launch', g.id); } }; c.querySelector('.bd').append(b);
      c.onclick = () => C.go({ v: 'lib', tab: 'own' }); cards.push(c);
    });
    if (window.L31) {
      const st = L31.tabs().flatMap(k => L31.items(k)).filter(g => g.last && Date.now() - g.last < 30 * 864e5 && !L31.isHidden(g.id)).sort((a, b) => b.last - a.last).slice(0, 8);
      st.forEach(g => {
        const c = C.el('div', 'wc3');
        c.innerHTML = `<div class="shot">${g.img ? `<img src="${E(g.img)}" alt="" loading="lazy">` : `<span class="cgph">${E((g.name || '?')[0])}</span>`}<span class="src31">${L31.STORE[g.src]}</span></div><div class="bd"><b>${E(g.name)}</b><small>${t2('Последний запуск: ', 'Last played: ')}${C.ago(new Date(g.last).toISOString())}</small></div>`;
        const b = C.el('button', 'btn main play sm', C.ico('play')); b.onclick = e => { e.stopPropagation(); L31.launch(g); }; c.querySelector('.bd').append(b);
        c.onclick = () => C.go({ v: 'lib', tab: g.src }); cards.push(c);
      });
    }
    return shelf(t2('Продолжить', 'Continue'), cards, [t2('Вся библиотека →', 'Whole library →'), () => C.go({ v: 'lib' })]);
  }
  function newShelf() {
    const cards = C.feed(10).map(({ p, r }) => {
      const c = C.el('div', 'nc3'); c.dataset.pv = p.id; c.style.setProperty('--acc', p.color);
      c.innerHTML = `<div class="shot"><img src="${p.shot}" alt="" loading="lazy"><span class="badge">${E(r.tag)}</span></div><div class="bd"><small>${E(C.pname(p))} · ${C.ago(r.date)}</small><b>${E((r.name || r.tag).replace(/\s+/g, ' ').slice(0, 70))}</b></div>`;
      c.onclick = () => C.go({ v: 'p', id: p.id, tab: 'new', tag: r.tag });
      return c;
    });
    return shelf(t2('Новое', 'New'), cards, [t2('Все новости →', 'All news →'), () => C.go({ v: 'news' })]);
  }
  function friendsShelf() {
    const x = window.ACC && ACC._;
    const cnt = {}, who = {};
    if (x && x.friends) x.friends.forEach(f => {
      const pr = x.profiles[f.id] || {};
      const g = [pr.playing && C.PROJECTS.find(p => p.name === pr.playing || p.id === pr.playing), C.PROJECTS.find(p => p.id === pr.fav_game)].find(Boolean);
      if (g) { cnt[g.id] = (cnt[g.id] || 0) + 1; (who[g.id] = who[g.id] || []).push(pr.nick); }
    });
    let ids = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
    let title = t2('Популярное у друзей', 'Popular with friends');
    if (!ids.length) {
      ids = C.PROJECTS.map(p => p.id).sort((a, b) => ((C.info[b] || {}).stars || 0) - ((C.info[a] || {}).stars || 0));
      title = t2('Популярное', 'Popular');
    }
    const cards = ids.map(id => {
      const p = C.PROJECTS.find(q => q.id === id); if (!p) return null;
      const n = cnt[id];
      return wideCard(p, n ? t2(`${n} ${n === 1 ? 'друг играет' : 'друга играют'}`, `${n} friend${n > 1 ? 's' : ''} play`) + ' · ' + E(who[id].slice(0, 2).join(', ')) : `${C.ico('star')} ${(C.info[id] || {}).stars || 0} · ${E(p.genre[L()])}`);
    }).filter(Boolean);
    return shelf(title, cards);
  }

  // ---------- библиотека ----------
  let libS = JSON.parse(localStorage.getItem('hubLib') || '{"view":"grid","sort":"name","filter":"all","coll":""}');
  const saveLib = () => localStorage.setItem('hubLib', JSON.stringify(libS));
  function library(tab) {
    tab = tab || 'hub';
    const w = C.el('div', 'fade lib3');
    w.append(C.el('div', 'h-sec', `<h2 style="font-size:30px">${t2('Библиотека', 'Library')}</h2>`));
    const tabs = C.el('div', 'tabs3');
    const L31 = window.L31;
    const TABS = [['hub', 'Miron Hub'], ...(L31 ? L31.tabs().map(k => [k, L31.STORE[k]]) : []), ['own', t2('Другие', 'Other')], ['sep'], ['stats', t2('Статистика', 'Stats')], ['dl', t2('Загрузки', 'Downloads')], ...(window.R35 && !/github\.io|^http/.test(location.protocol) ? [['gal', t2('Галерея', 'Gallery')]] : [])];
    TABS.forEach(([k, n]) => {
      if (k === 'sep') { tabs.append(C.el('span', 'grow')); return; }
      const cnt = k === 'hub' ? C.PROJECTS.length : k === 'own' ? (window.LCH ? LCH.custom.length : 0) : L31 && L31.STORE[k] ? L31.items(k).length : null;
      const b = C.el('button', k === tab ? 'on' : '', `${n}${cnt ? ` <small>${cnt}</small>` : ''}`); b.onclick = () => C.go({ v: 'lib', tab: k }); tabs.append(b);
    });
    w.append(tabs);
    if (tab === 'stats') { L31.statsView(w); return w; }
    if (tab === 'dl') { L31.downloadsView(w); return w; }
    if (tab === 'gal' && window.R35) { R35.galleryView(w); return w; }
    const bar = C.el('div', 'libbar');
    const seg = (opts, key) => { const s = C.el('div', 'seg'); opts.forEach(([v, n]) => { const b = C.el('button', libS[key] === v ? 'on' : '', n); b.onclick = () => { libS[key] = v; saveLib(); C.refresh(); }; s.append(b); }); return s; };
    if (tab === 'hub') bar.append(seg([['all', t2('Все', 'All')], ['inst', t2('Установлено', 'Installed')], ['upd', t2('Есть обновление', 'Has update')], ['no', t2('Не установлено', 'Not installed')]], 'filter'));
    bar.append(seg([['name', t2('По названию', 'By name')], ['time', t2('По времени', 'By playtime')], ['last', t2('По запуску', 'By last played')]], 'sort'),
      seg([['grid', t2('Сетка', 'Grid')], ['list', t2('Список', 'List')]], 'view'));
    w.append(bar);
    if (L31) { if (libS.coll && !(libS.coll in L31.LS('hubColl', {}))) libS.coll = ''; w.append(L31.collBar(libS.coll || '', n => { libS.coll = n; saveLib(); C.refresh(); })); }
    let items = [];
    if (tab === 'hub') items = C.PROJECTS.map(p => { const d = C.info[p.id] || {}; const i = d.installed || {}; return { kind: 'hub', id: p.id, p, name: C.pname(p), play: i.play || 0, last: i.last || 0, inst: !!d.installed, upd: C.hasUpd(d) }; });
    else if (tab === 'own') items = (window.LCH ? LCH.custom : []).map(g => ({ kind: 'own', id: g.id, g: { ...g, src: 'own' }, name: g.name, play: g.play || 0, last: g.last || 0, inst: true }));
    else if (L31) items = L31.items(tab).map(g => ({ kind: tab, id: g.id, g, name: g.name, play: g.play || 0, last: g.last || 0, inst: true }));
    const f = tab === 'hub' ? libS.filter : 'all';
    items = items.filter(x => f === 'all' || (f === 'inst' && x.inst) || (f === 'upd' && x.upd) || (f === 'no' && !x.inst));
    if (L31) items = items.filter(x => L31.inColl(libS.coll || '', x.id) && (C.showHidden ? L31.isHidden(x.id) : !L31.isHidden(x.id)));
    items.sort((a, b) => libS.sort === 'time' ? b.play - a.play : libS.sort === 'last' ? b.last - a.last : a.name.localeCompare(b.name));
    if (!items.length) {
      const msg = C.showHidden ? t2('Скрытых игр нет.', 'No hidden games.') : libS.coll ? t2('В этой коллекции пока пусто. Добавь игры через «⋯» на карточке.', 'This collection is empty. Add games with "⋯" on a card.') : tab === 'steam' || tab === 'epic' ? t2('Hub не нашёл игр ' + L31.STORE[tab] + ' на этом компьютере. Если они есть, нажми «Искать снова».', 'Hub found no ' + L31.STORE[tab] + ' games on this computer. If you have some, press "Scan again".') : tab === 'own' ? t2('Здесь будут игры, которые ты добавишь сам.', 'Games you add yourself will be here.') : t2('Под этот фильтр ничего не подходит.', 'Nothing matches this filter.');
      const e = C.el('div', 'empty3', `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2"><rect x="10" y="18" width="44" height="32" rx="3"/><path d="M10 26h44M22 18v-4h20v4"/></svg><p>${msg}</p>`);
      if (tab === 'own' && window.LCH) { const b = C.el('button', 'btn main', `${ICON('plus')}<span>${t2('Добавить игру', 'Add a game')}</span>`); b.onclick = () => LCH.addGame(); e.append(b); }
      if ((tab === 'steam' || tab === 'epic') && L31) { const b = C.el('button', 'btn', t2('Искать снова', 'Scan again')); b.onclick = async () => { b.disabled = true; await L31.load(true); C.refresh(); }; e.append(b); }
      w.append(e); return w;
    }
    const g = C.el('div', libS.view === 'list' ? 'llist' : 'grid lgrid');
    const notes = L31 ? L31.notes() : {};
    items.forEach(x => {
      const c = C.el('div', 'lcard');
      if (x.kind === 'hub') {
        const p = x.p, d = C.info[p.id] || {};
        c.dataset.pv = p.id; c.style.setProperty('--acc', p.color);
        c.innerHTML = `<div class="shot"><img src="${p.shot}" alt="" loading="lazy">${x.upd ? `<span class="badge up">↑ ${E(d.asset.tag)}</span>` : x.inst ? `<span class="badge ok">${t2('Установлено', 'Installed')}</span>` : ''}</div><div class="bd"><b>${E(x.name)}</b><small>${x.play ? C.dur(x.play) : t2('не запускал', 'not played')}${x.last ? ' · ' + C.ago(new Date(x.last).toISOString()) : ''}</small></div>`;
        c.querySelector('.bd').append(C.mainBtn(p));
        c.onclick = e => { if (!e.target.closest('button')) C.go({ v: 'p', id: p.id }); };
      } else {
        const gm = x.g;
        c.innerHTML = `<div class="shot">${gm.img ? `<img src="${E(gm.img)}" alt="" loading="lazy">` : `<span class="cgph">${E((gm.name || '?')[0])}</span>`}${gm.running ? `<span class="badge ok">${t2('Запущено', 'Running')}</span>` : ''}${L31 && L31.STORE[gm.src] ? `<span class="src31">${L31.STORE[gm.src]}</span>` : ''}</div><div class="bd"><b>${E(gm.name)}</b><small>${x.play ? C.dur(x.play) : gm.src === 'steam' || gm.src === 'epic' ? (x.last ? t2('запуск ', 'played ') + C.ago(new Date(x.last).toISOString()) : t2('ещё не запускал', 'not played yet')) : t2('не запускал в Hub', 'not played in Hub')}${gm.size ? ' · ' + Math.round(gm.size / 1073741824 * 10) / 10 + t2(' ГБ', ' GB') : ''}</small></div>`;
        const b = C.el('button', 'btn main play', `${C.ico('play')}<span>${t2('Играть', 'Play')}</span>`);
        b.onclick = () => (L31 ? L31.launch(gm) : hub.launch(gm.id));
        c.querySelector('.bd').append(b);
        const img = c.querySelector('.shot img'); if (img) img.onerror = () => { img.replaceWith(C.el('span', 'cgph', E((gm.name || '?')[0]))); };
      }
      if (L31) {
        const mb = C.el('button', 'btn sq ghost more31', '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg>');
        mb.title = t2('Ещё', 'More'); mb.onclick = e => { e.stopPropagation(); L31.menu(mb, { id: x.id, name: x.name, kind: x.kind, src: x.g && x.g.src }); };
        c.querySelector('.shot').append(mb);
        if (notes[x.id]) { const n = C.el('div', 'nt31', `${ICON('note')}<span>${E(notes[x.id].split('\n')[0].slice(0, 80))}</span>`); n.title = notes[x.id]; n.onclick = e => { e.stopPropagation(); L31.note(x.id, x.name); }; c.querySelector('.bd').insertBefore(n, c.querySelector('.bd .btn')); }
      }
      g.append(c);
    });
    w.append(g);
    if (tab === 'own' && window.LCH) { const b = C.el('button', 'btn', `${ICON('plus')}<span>${t2('Добавить игру', 'Add a game')}</span>`); b.style.marginTop = '18px'; b.onclick = () => LCH.addGame(); w.append(b); }
    if ((tab === 'steam' || tab === 'epic' || tab === 'gog' || tab === 'itch') && L31) { const b = C.el('button', 'btn ghost', t2('Искать снова', 'Scan again')); b.style.marginTop = '18px'; b.onclick = async () => { b.disabled = true; await L31.load(true); C.refresh(); }; w.append(b); }
    return w;
  }

  // ---------- большой экран ----------
  let bp = null;
  function bigOpen() {
    if (bp) return;
    hub.win('full');
    const all = C.PROJECTS.filter(p => C.info[p.id]);
    let i = 0;
    bp = C.el('div', 'bp3');
    bp.innerHTML = `<div class="bg"></div><div class="top"><b>Miron Hub</b><span class="clk"></span><button class="btn ghost x">${t2('Выйти', 'Exit')} <kbd>Esc</kbd></button></div><div class="info"></div><div class="tiles"></div><div class="help"><span><kbd>←</kbd><kbd>→</kbd> ${t2('выбор', 'select')}</span><span><kbd>Enter</kbd> / <kbd>A</kbd> ${t2('играть', 'play')}</span><span><kbd>Esc</kbd> / <kbd>B</kbd> ${t2('назад', 'back')}</span></div>`;
    const tiles = bp.querySelector('.tiles');
    all.forEach((p, k) => { const t = C.el('button', 'tile', `<img src="${p.shot}" alt=""><span>${E(C.pname(p))}</span>`); t.onclick = () => (k === i ? act() : sel(k)); tiles.append(t); });
    const clk = () => { if (!bp) return; bp.querySelector('.clk').textContent = new Date().toLocaleTimeString(L() ? 'en-GB' : 'ru-RU', { hour: '2-digit', minute: '2-digit' }); };
    clk(); const ct = setInterval(clk, 15e3);
    function sel(k) {
      i = (k + all.length) % all.length; const p = all[i], d = C.info[p.id];
      [...tiles.children].forEach((x, n) => x.classList.toggle('on', n === i));
      tiles.children[i].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      const vs = prevSrc(p.id);
      bp.querySelector('.bg').innerHTML = `<img src="${p.shot}" alt="">${vs ? `<video src="${vs}" muted loop autoplay playsinline></video>` : ''}`;
      const st = d.running ? t2('Запущено', 'Running') : d.installed ? (C.hasUpd(d) ? t2('Есть обновление', 'Update available') : t2('Готово к игре', 'Ready to play')) : t2('Не установлено', 'Not installed');
      bp.querySelector('.info').innerHTML = `<h1>${E(C.pname(p))}</h1><p>${E(p.genre[L()])} · ${st}${d.installed && d.installed.play ? ' · ' + C.dur(d.installed.play) : ''}</p>`;
      window.sfx && sfx.hover();
    }
    function act() {
      const p = all[i], d = C.info[p.id];
      if (d.installed && d.installed.exec && !C.hasUpd(d)) C.launch(p);
      else if (d.asset) { C.install(p); C.toast(t2('Скачиваю ', 'Downloading ') + C.pname(p)); }
      else if (p.web) hub.open(p.web);
    }
    function close() { if (!bp) return; clearInterval(ct); cancelAnimationFrame(raf); removeEventListener('keydown', key, true); bp.remove(); bp = null; hub.win('unfull'); }
    const key = e => {
      if (['ArrowRight', 'd'].includes(e.key)) sel(i + 1); else if (['ArrowLeft', 'a'].includes(e.key)) sel(i - 1);
      else if (e.key === 'Enter' || e.key === ' ') act(); else if (e.key === 'Escape' || e.key === 'Backspace') close(); else return;
      e.preventDefault(); e.stopPropagation();
    };
    addEventListener('keydown', key, true);
    bp.querySelector('.x').onclick = close;
    // геймпад
    let raf = 0, held = {}, rep = 0;
    const pad = () => {
      raf = requestAnimationFrame(pad);
      const g = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(Boolean); if (!g) return;
      const x = g.axes[0] || 0, now = performance.now();
      const btn = n => g.buttons[n] && g.buttons[n].pressed;
      const edge = (k, v) => { const was = held[k]; held[k] = v; return v && !was; };
      const right = btn(15) || x > .5, left = btn(14) || x < -.5;
      if ((right || left) && now > rep) { sel(i + (right ? 1 : -1)); rep = now + (held.dir ? 180 : 350); held.dir = 1; } else if (!right && !left) { held.dir = 0; rep = 0; }
      if (edge('a', btn(0))) act();
      if (edge('b', btn(1))) close();
    };
    raf = requestAnimationFrame(pad);
    document.body.append(bp);
    sel(0);
    window.ACC && ACC._ && ACC._.unlock('bigscreen');
  }

  // ---------- Ctrl+K ----------
  function palette() {
    if (document.querySelector('.pal3')) return;
    const m = C.el('div', 'modal pal3m'), b = C.el('div', 'pal3');
    b.innerHTML = `<div class="in"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5" stroke-linecap="round"/></svg><input placeholder="${t2('Игра, страница, друг, действие…', 'Game, page, friend, action…')}" spellcheck="false"><kbd>Esc</kbd></div><div class="res"></div>`;
    m.append(b); document.body.append(m);
    const inp = b.querySelector('input'), res = b.querySelector('.res');
    const x = window.ACC && ACC._;
    const all = [];
    C.PROJECTS.forEach(p => {
      all.push({ g: t2('Игры', 'Games'), n: C.pname(p), s: p.genre[L()], img: p.shot, f: () => C.go({ v: 'p', id: p.id }) });
      const d = C.info[p.id];
      if (d && d.installed && d.installed.exec) all.push({ g: t2('Действия', 'Actions'), n: t2('Запустить ', 'Launch ') + C.pname(p), s: '', ic: 'play', f: () => C.launch(p) });
    });
    (window.LCH ? LCH.custom : []).forEach(g => all.push({ g: t2('Игры', 'Games'), n: g.name, s: t2('своя игра', 'own game'), ic: 'pad', f: () => hub.launch(g.id) }));
    if (window.L31) L31.tabs().forEach(k => L31.items(k).forEach(g => all.push({ g: t2('Игры', 'Games'), n: g.name, s: L31.STORE[k], img: g.img, f: () => L31.launch(g) })));
    [['stats', t2('Статистика игр', 'Game stats')], ['dl', t2('Загрузки', 'Downloads')], ['gal', t2('Галерея скриншотов и видео', 'Screenshots and videos')]].forEach(([tab, n]) => all.push({ g: t2('Страницы', 'Pages'), n, s: '', ic: 'clock', f: () => C.go({ v: 'lib', tab }) }));
    [['home', t2('Главная', 'Home'), 'home'], ['lib', t2('Библиотека', 'Library'), 'pad'], ['news', t2('Новости', 'News'), 'note'], ['store', t2('Награды и магазин', 'Rewards and store'), 'star'], ['top', t2('Лидеры', 'Leaders'), 'trophy'], ['friends', t2('Друзья и чат', 'Friends and chat'), 'friends'], ['players', t2('Все игроки', 'All players'), 'globe'], ['settings', t2('Настройки', 'Settings'), 'edit'], ['me', t2('Мой профиль', 'My profile'), 'user']]
      .forEach(([v, n, ic]) => all.push({ g: t2('Страницы', 'Pages'), n, s: '', ic, f: () => C.go({ v }) }));
    all.push({ g: t2('Действия', 'Actions'), n: t2('Большой экран', 'Big screen'), s: t2('для телевизора и геймпада', 'for TV and gamepad'), ic: 'pad', f: bigOpen });
    all.push({ g: t2('Действия', 'Actions'), n: t2('Добавить свою игру', 'Add own game'), s: '', ic: 'plus', f: () => window.LCH && LCH.addGame() });
    all.push({ g: t2('Действия', 'Actions'), n: t2('Сообщить об ошибке', 'Report a bug'), s: '', ic: 'flag', f: () => window.LCH && LCH.bug() });
    all.push({ g: t2('Действия', 'Actions'), n: t2('Мини-игра', 'Mini-game'), s: t2('Сортировка деталей', 'Parts sorting'), ic: 'pad', f: () => window.FUN && FUN.game() });
    if (x && x.friends) x.friends.forEach(f => { const p = x.profiles[f.id] || {}; all.push({ g: t2('Друзья', 'Friends'), n: p.nick || '?', s: x.online[f.id] ? t2('в сети', 'online') : '', av: p, f: () => { x.setChat(f.id); C.go({ v: 'friends' }); } }); });
    let sel = 0, shown = [];
    const norm = s => String(s).toLowerCase().replace(/ё/g, 'е');
    const draw = () => {
      const q = norm(inp.value.trim());
      shown = (q ? all.filter(a => norm(a.n + ' ' + a.s).includes(q)) : all.filter(a => a.g !== t2('Действия', 'Actions') || /Большой|Big/.test(a.n))).slice(0, 12);
      sel = Math.min(sel, Math.max(0, shown.length - 1));
      res.innerHTML = ''; let lastG = '';
      if (!shown.length) res.append(C.el('p', 'none', t2('Ничего не нашёл', 'Nothing found')));
      shown.forEach((a, k) => {
        if (a.g !== lastG) { res.append(C.el('div', 'grp', E(a.g))); lastG = a.g; }
        const r = C.el('button', 'it' + (k === sel ? ' on' : ''));
        const lead = a.img ? `<img src="${a.img}" alt="">` : a.av ? x.avatarHTML(a.av, 'sm') : `<i>${ICON(a.ic || 'star')}</i>`;
        r.innerHTML = `${lead}<span><b>${E(a.n)}</b>${a.s ? `<small>${E(a.s)}</small>` : ''}</span>`;
        r.onclick = () => run(a); r.onpointermove = () => { if (sel !== k) { sel = k; [...res.querySelectorAll('.it')].forEach((z, n) => z.classList.toggle('on', n === sel)); } };
        res.append(r);
      });
    };
    const close = () => m.remove();
    const run = a => { close(); a.f(); };
    inp.oninput = () => { sel = 0; draw(); };
    inp.onkeydown = e => {
      if (e.key === 'ArrowDown') { sel = (sel + 1) % Math.max(1, shown.length); draw(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = (sel - 1 + shown.length) % Math.max(1, shown.length); draw(); e.preventDefault(); }
      else if (e.key === 'Enter' && shown[sel]) run(shown[sel]);
      else if (e.key === 'Escape') close();
    };
    m.onclick = e => { if (e.target === m) close(); };
    draw(); inp.focus();
  }

  // ---------- переходы между страницами ----------
  function transition(fn, back) {
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return fn();
    const h = document.documentElement; h.classList.toggle('vt-back', !!back); h.classList.add('vt');
    const v = document.startViewTransition(() => fn()); v.finished.finally(() => h.classList.remove('vt'));
  }

  function init(ctx) {
    C = ctx;
    hoverPreviews();
    addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'л')) { e.preventDefault(); palette(); }
    });
  }
  function home(w) {
    w.append(clockBox(), carousel());
    const c = continueShelf(); if (c) w.append(c);
    const n = newShelf(); if (n) w.append(n);
    const f = friendsShelf(); if (f) w.append(f);
  }
  window.H3 = { init, home, library, bigOpen, palette, transition, prevSrc, get bigOn() { return !!bp; } };
})();
