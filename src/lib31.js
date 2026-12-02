// Miron Hub 3.1 — игры из магазинов, коллекции, скрытые, заметки, параметры запуска, статистика, загрузки
(function () {
  let C = null, stores = { steam: [], epic: [], gog: [], itch: [] }, stats = null, loading = null;
  const L = () => C.L();
  const t2 = (ru, en) => (L() ? en : ru);
  const E = s => C.escHTML(s == null ? '' : String(s));
  const LS = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const SV = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const gb = b => (b >= 1073741824 ? (b / 1073741824).toFixed(1) + t2(' ГБ', ' GB') : Math.max(1, Math.round(b / 1048576)) + t2(' МБ', ' MB'));
  const STORE = { steam: 'Steam', epic: 'Epic Games', gog: 'GOG', itch: 'itch.io' };

  async function load(force) {
    if (!window.hub || !hub.lib3) return stores;
    if (loading && !force) return loading;
    loading = (async () => {
      const [s, st] = await Promise.all([hub.lib3('list', !!force), hub.lib3('stats')]);
      if (s && !s.err) stores = s;
      if (st && !st.err) stats = st;
      return stores;
    })();
    const r = await loading; loading = null; return r;
  }
  function items(tab) {
    const inst = (stats && stats.installed) || {};
    return (stores[tab] || []).map(g => ({ ...g, play: (inst[g.id] || {}).play || 0, last: Math.max(g.last || 0, (inst[g.id] || {}).last || 0) }));
  }
  const tabs = () => Object.keys(STORE).filter(k => k === 'steam' || k === 'epic' || (stores[k] || []).length);
  async function launch(g) {
    const r = g.src === 'steam' || g.src === 'epic' ? await hub.lib3('launch', g.id) : await hub.launch(g.id);
    if (r && r.err) { sfx.err(); C.toast(t2('Не получилось запустить', 'Could not launch')); return; }
    sfx.launch(); ACC.track('launch', g.id);
    if (g.src === 'steam' || g.src === 'epic') C.toast(t2('Запускаю через ', 'Launching via ') + STORE[g.src]);
  }

  // ---------- коллекции и скрытые ----------
  const coll = () => LS('hubColl', {});
  const hidden = () => LS('hubHidden', []);
  function inColl(name, id) { const c = coll(); return name === '' || (c[name] || []).includes(id); }
  function isHidden(id) { return hidden().includes(id); }
  function collBar(cur, onPick) {
    const c = coll(), names = Object.keys(c);
    const s = C.el('div', 'collbar');
    s.append(C.el('span', 'lbl', t2('Коллекции:', 'Collections:')));
    const chip = (n, label, cnt) => { const b = C.el('button', 'chip' + (cur === n ? ' on' : ''), `${E(label)}${cnt != null ? ` <small>${cnt}</small>` : ''}`); b.onclick = () => onPick(n); s.append(b); return b; };
    chip('', t2('Все', 'All'));
    names.forEach(n => { const b = chip(n, n, c[n].length); b.oncontextmenu = e => { e.preventDefault(); if (confirm(t2('Удалить коллекцию «' + n + '»? Игры останутся.', 'Delete collection "' + n + '"? Games stay.'))) { const x = coll(); delete x[n]; SV('hubColl', x); onPick(''); } }; });
    const add = C.el('button', 'chip add', `${ICON('plus')}<span>${t2('Новая', 'New')}</span>`);
    add.onclick = () => ask(t2('Название коллекции', 'Collection name'), '', v => { if (!v) return; const x = coll(); x[v.slice(0, 24)] = x[v.slice(0, 24)] || []; SV('hubColl', x); ACC._.unlock('coll1'); onPick(v.slice(0, 24)); });
    s.append(add);
    const hb = C.el('button', 'chip' + (C.showHidden ? ' on' : ''), t2('Скрытые', 'Hidden') + (hidden().length ? ` <small>${hidden().length}</small>` : ''));
    hb.onclick = () => { C.showHidden = !C.showHidden; C.refresh(); };
    s.append(hb);
    return s;
  }
  function ask(title, val, fn, multi) {
    const m = C.el('div', 'modal'), b = C.el('div', 'auth');
    b.innerHTML = `<h2>${E(title)}</h2>`;
    const i = multi ? C.el('textarea', 'rep') : ACC._.input('text', ''); i.value = val || ''; if (!multi) i.maxLength = 40;
    const row = C.el('div', 'row'), ok = C.el('button', 'btn main', t2('Сохранить', 'Save')), no = C.el('button', 'btn ghost', t2('Отмена', 'Cancel'));
    ok.onclick = () => { m.remove(); fn(i.value.trim()); }; no.onclick = () => m.remove();
    if (!multi) i.onkeydown = e => { if (e.key === 'Enter') ok.click(); };
    row.append(ok, no); b.append(multi ? i : ACC._.field('', i), row); m.append(b); m.onclick = e => { if (e.target === m) m.remove(); };
    document.body.append(m); i.focus();
  }

  // ---------- меню игры «⋯» ----------
  function menu(btn, g) {
    document.querySelectorAll('.menu31').forEach(x => x.remove());
    const m = C.el('div', 'menu31');
    const add = (ic, n, fn, cls) => { const b = C.el('button', cls || '', `${ICON(ic)}<span>${n}</span>`); b.onclick = e => { e.stopPropagation(); m.remove(); fn(); }; m.append(b); };
    const c = coll();
    Object.keys(c).forEach(n => {
      const on = (c[n] || []).includes(g.id);
      add(on ? 'check' : 'plus', (on ? t2('Убрать из «', 'Remove from "') : t2('В «', 'Add to "')) + n + (L() ? '"' : '»'), () => { const x = coll(); x[n] = on ? x[n].filter(z => z !== g.id) : [...x[n], g.id]; SV('hubColl', x); C.refresh(); });
    });
    add('plus', t2('Новая коллекция…', 'New collection…'), () => ask(t2('Название коллекции', 'Collection name'), '', v => { if (!v) return; const x = coll(); x[v.slice(0, 24)] = [...(x[v.slice(0, 24)] || []), g.id]; SV('hubColl', x); C.refresh(); }));
    add('note', t2('Заметка', 'Note'), () => note(g.id, g.name));
    if (g.kind === 'hub' || g.src === 'own' || g.src === 'gog' || g.src === 'itch' || !g.src) add('edit', t2('Параметры запуска', 'Launch options'), () => opts(g));
    add(isHidden(g.id) ? 'check' : 'close', isHidden(g.id) ? t2('Вернуть из скрытых', 'Unhide') : t2('Скрыть', 'Hide'), () => { const h = hidden(); SV('hubHidden', isHidden(g.id) ? h.filter(z => z !== g.id) : [...h, g.id]); C.refresh(); });
    document.body.append(m);
    const r = btn.getBoundingClientRect();
    m.style.left = Math.max(10, Math.min(innerWidth - 250, r.left)) + 'px';
    m.style.top = Math.min(innerHeight - m.offsetHeight - 10, r.bottom + 4) + 'px';
    setTimeout(() => addEventListener('pointerdown', function off(e) { if (!m.contains(e.target)) { m.remove(); removeEventListener('pointerdown', off); } }), 0);
  }

  // ---------- заметки ----------
  const notes = () => LS('hubNotes', {});
  function note(id, name) { ask(t2('Заметка: ', 'Note: ') + name, notes()[id] || '', v => { const n = notes(); if (v) n[id] = v.slice(0, 2000); else delete n[id]; SV('hubNotes', n); C.refresh(); }, true); }
  function noteBox(id, name) {
    const b = C.el('div', 'box note31', `<h4>${t2('Мои заметки', 'My notes')}</h4>`);
    const ta = C.el('textarea', 'rep'); ta.placeholder = t2('Где остановился, что попробовать, коды…', 'Where you stopped, what to try, codes…'); ta.value = notes()[id] || ''; ta.maxLength = 2000;
    let tm = 0; ta.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { const n = notes(); if (ta.value.trim()) n[id] = ta.value; else delete n[id]; SV('hubNotes', n); }, 400); };
    b.append(ta); return b;
  }

  // ---------- параметры запуска ----------
  async function opts(g) {
    const id = g.id, m = C.el('div', 'modal'), b = C.el('div', 'auth');
    b.innerHTML = `<h2>${t2('Параметры', 'Options')}</h2><p class="sub">${E(g.name)}</p>`;
    m.append(b); document.body.append(m); m.onclick = e => { if (e.target === m) m.remove(); };
    const o = (await hub.lib3('opts', id)) || { args: '', admin: false };
    const args = ACC._.input('text', '-fullscreen -lang ru'); args.value = o.args || '';
    b.append(ACC._.field(t2('Аргументы запуска', 'Launch arguments'), args));
    let admin = !!o.admin;
    if (C.os() === 'win') { const sw = C.el('button', 'sw' + (admin ? ' on' : '')); sw.onclick = () => { admin = !admin; sw.classList.toggle('on', admin); }; const r = C.el('div', 'optrow', `<span>${t2('Запускать от имени администратора', 'Run as administrator')}<small>${t2('Время игры в этом режиме не считается', 'Playtime is not tracked in this mode')}</small></span>`); r.append(sw); b.append(r); }
    const info = C.el('div', 'svinfo', `<div><small>${t2('Занимает на диске', 'Size on disk')}</small><b class="sz">…</b></div><div><small>${t2('Свободно на диске', 'Free space')}</small><b class="fr">…</b></div>`);
    b.append(info);
    hub.lib3('size', id).then(n => { info.querySelector('.sz').textContent = n ? gb(n) : '—'; });
    hub.lib3('disk').then(d => { info.querySelector('.fr').textContent = d ? gb(d.free) + t2(' из ', ' of ') + gb(d.total) : '—'; });
    const row = C.el('div', 'row wrap');
    const sc = C.el('button', 'btn', `${ICON('plus')}<span>${t2('Ярлык на рабочий стол', 'Desktop shortcut')}</span>`);
    sc.onclick = async () => { const r = await hub.lib3('shortcut', id, g.name); C.toast(r ? t2('Ярлык создан', 'Shortcut created') : t2('Не получилось', 'Failed')); };
    row.append(sc);
    if (g.kind === 'hub') { const mv = C.el('button', 'btn', `${ICON('image')}<span>${t2('Перенести в другую папку', 'Move to another folder')}</span>`); mv.onclick = async () => { mv.disabled = true; mv.querySelector('span').textContent = t2('Переношу…', 'Moving…'); const r = await hub.lib3('move', id); mv.disabled = false; mv.querySelector('span').textContent = t2('Перенести в другую папку', 'Move to another folder'); if (r === true) { C.toast(t2('Игра перенесена', 'Game moved')); await C.reload(id); } else if (r && r.err) C.toast(r.err); }; row.append(mv); }
    b.append(row);
    const r2 = C.el('div', 'row'), ok = C.el('button', 'btn main', t2('Сохранить', 'Save')), no = C.el('button', 'btn ghost', t2('Закрыть', 'Close'));
    ok.onclick = async () => { await hub.lib3('opts', id, { args: args.value, admin }); m.remove(); C.toast(t2('Сохранено', 'Saved')); };
    no.onclick = () => m.remove(); r2.append(ok, no); b.append(r2);
  }

  // ---------- статистика ----------
  function statsView(w) {
    if (!stats) { w.append(C.el('div', 'skel')); load().then(() => C.refresh()); return; }
    const daily = stats.daily || {}, days = [], now = new Date();
    for (let k = 29; k >= 0; k--) { const d = new Date(now); d.setDate(d.getDate() - k); const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); const o = daily[key] || {}; days.push({ d, ms: Object.values(o).reduce((a, b) => a + b, 0), o }); }
    const total = days.reduce((a, b) => a + b.ms, 0), week = days.slice(-7).reduce((a, b) => a + b.ms, 0);
    const best = days.reduce((a, b) => (b.ms > a.ms ? b : a), days[0]);
    const per = {}; Object.values(daily).forEach(o => Object.entries(o).forEach(([k, v]) => { per[k] = (per[k] || 0) + v; }));
    const inst = stats.installed || {};
    Object.entries(inst).forEach(([k, v]) => { if (!per[k] || per[k] < v.play) per[k] = v.play; });
    const nameOf = id => { const p = C.PROJECTS.find(x => x.id === id); if (p) return [C.pname(p), p.color]; const all = [...Object.values(stores).flat(), ...(window.LCH ? LCH.custom : [])]; const g = all.find(x => x.id === id); return [g ? g.name : id, '#8b949e']; };
    w.append(C.el('div', 'facts st31', `<div class="fact"><small>${t2('За 30 дней', '30 days')}</small><b>${C.dur(total)}</b></div><div class="fact"><small>${t2('За неделю', 'This week')}</small><b>${C.dur(week)}</b></div><div class="fact"><small>${t2('В среднем в день', 'Daily average')}</small><b>${C.dur(total / 30)}</b></div><div class="fact"><small>${t2('Лучший день', 'Best day')}</small><b>${best.ms ? best.d.toLocaleDateString(L() ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'short' }) : '—'}</b></div>`));
    // столбики по дням, слоями по играм
    const max = Math.max(3600e3, ...days.map(x => x.ms));
    const W = 900, H = 200, bw = W / 30;
    let bars = '';
    days.forEach((x, k) => {
      let y = H;
      Object.entries(x.o).sort((a, b) => b[1] - a[1]).forEach(([id, ms]) => { if (!ms) return; const h = ms / max * (H - 20); y -= h; bars += `<rect x="${k * bw + 3}" y="${y.toFixed(1)}" width="${bw - 6}" height="${h.toFixed(1)}" rx="2" fill="${nameOf(id)[1]}"><title>${E(nameOf(id)[0])}: ${C.dur(ms)}</title></rect>`; });
      if (k % 5 === 4 || k === 29) bars += `<text x="${k * bw + bw / 2}" y="${H + 16}" text-anchor="middle">${x.d.getDate()}.${String(x.d.getMonth() + 1).padStart(2, '0')}</text>`;
    });
    const hl = [1, 2, 4, 8].filter(h => h * 3600e3 < max).map(h => { const y = H - h * 3600e3 / max * (H - 20); return `<line x1="0" x2="${W}" y1="${y}" y2="${y}"/><text x="${W}" y="${y - 4}" text-anchor="end">${h} ${t2('ч', 'h')}</text>`; }).join('');
    const ch = C.el('div', 'box chart31', `<h4>${t2('Время в играх по дням', 'Playtime by day')}</h4><svg viewBox="0 -4 ${W} ${H + 24}" preserveAspectRatio="none">${hl}${bars}</svg>`);
    w.append(ch);
    const top = Object.entries(per).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const mx = top.length ? top[0][1] : 1;
    const list = C.el('div', 'box top31', `<h4>${t2('Всего по играм', 'Total by game')}</h4>`);
    if (!top.length) list.append(C.el('p', 'fine', t2('Запусти игру через Hub — время появится здесь.', 'Launch a game through Hub and the time will show up here.')));
    top.forEach(([id, v]) => { const [n, col] = nameOf(id); list.append(C.el('div', 'tr', `<span>${E(n)}</span><i><b style="width:${(v / mx * 100).toFixed(1)}%;background:${col}"></b></i><em>${C.dur(v)}</em>`)); });
    w.append(list);
  }

  // ---------- загрузки ----------
  function downloadsView(w) {
    const act = C.el('div', 'box dl31', `<h4>${t2('Сейчас', 'Now')}</h4>`);
    const ids = Object.keys(C.prog);
    const paused = LS('hubPaused', {});
    if (!ids.length && !Object.keys(paused).length) act.append(C.el('p', 'fine', t2('Ничего не качается.', 'Nothing is downloading.')));
    ids.forEach(id => {
      const p = C.PROJECTS.find(x => x.id === id); if (!p) return;
      const pr = C.prog[id], pct = pr.total ? Math.round(pr.got / pr.total * 100) : 0;
      const r = C.el('div', 'dlr', `<img src="${p.shot}" alt=""><div><b>${E(C.pname(p))}</b><small>${pr.phase === 'queue' ? t2('В очереди', 'Queued') : pr.phase === 'dl' ? `${pct}% · ${gb(pr.got || 0)} / ${gb(pr.total || 0)}${pr.speed ? ' · ' + gb(pr.speed) + '/s' : ''}` : t2('Установка…', 'Installing…')}</small><i><b style="width:${pct}%"></b></i></div>`);
      if (pr.phase === 'dl') { const pb = C.el('button', 'btn', t2('Пауза', 'Pause')); pb.onclick = () => { const x = LS('hubPaused', {}); x[id] = 1; SV('hubPaused', x); hub.lib3('pause', id); }; r.append(pb); }
      const cb = C.el('button', 'btn ghost', t2('Отмена', 'Cancel')); cb.onclick = () => hub.cancel(id); r.append(cb);
      act.append(r);
    });
    Object.keys(paused).filter(id => !C.prog[id]).forEach(id => {
      const p = C.PROJECTS.find(x => x.id === id); if (!p) return;
      const r = C.el('div', 'dlr', `<img src="${p.shot}" alt=""><div><b>${E(C.pname(p))}</b><small>${t2('На паузе, скачанное сохранено', 'Paused, progress kept')}</small></div>`);
      const go = C.el('button', 'btn main', t2('Продолжить', 'Resume')); go.onclick = () => C.install(p); r.append(go);
      act.append(r);
    });
    w.append(act);
    const disk = C.el('div', 'box', `<h4>${t2('Место на диске', 'Disk space')}</h4><p class="fine dsk">…</p>`);
    hub.lib3('disk').then(d => { if (!d) return; const used = d.total - d.free; disk.querySelector('.dsk').outerHTML = `<div class="dbar"><b style="width:${(used / d.total * 100).toFixed(1)}%"></b></div><p class="fine">${t2('Свободно ', 'Free ')}${gb(d.free)}${t2(' из ', ' of ')}${gb(d.total)}</p>`; });
    w.append(disk);
    const h = C.el('div', 'box', `<h4>${t2('История', 'History')}</h4>`);
    w.append(h);
    hub.lib3('hist').then(list => {
      if (!list || !list.length) { h.append(C.el('p', 'fine', t2('Пока пусто.', 'Empty for now.'))); return; }
      list.slice(0, 30).forEach(x => { const p = C.PROJECTS.find(q => q.id === x.id); h.append(C.el('div', 'hr31', `<span class="${x.ok ? 'ok' : 'bad'}">${ICON(x.ok ? 'check' : 'close')}</span><b>${E(p ? C.pname(p) : x.id)}</b><small>${E(x.tag || '')}</small><small>${x.size ? gb(x.size) : ''}</small><small>${new Date(x.at).toLocaleString(L() ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small>`)); });
    });
  }

  function settings(s, item, seg, setS, B) {
    s.append(item(t2('Обновлять игры сами', 'Update games automatically'), t2('Hub скачает новые версии без тебя. «Ночью» — с 2 до 6 утра', 'Hub downloads new versions for you. "At night" means 2 to 6 AM'),
      seg([['off', t2('Нет', 'Off')], ['now', t2('Сразу', 'Right away')], ['night', t2('Ночью', 'At night')]], B.settings.autoUpd || 'off', v => setS({ autoUpd: v }))));
  }

  function init(ctx) {
    C = ctx;
    if (window.hub && hub.on) hub.on('autoUpd', d => { const p = C.PROJECTS.find(x => x.id === d.id); C.toast((p ? C.pname(p) : d.id) + t2(' обновлена до ', ' updated to ') + d.tag); C.reload(d.id); });
    load().then(() => { if (['lib', 'home'].includes(C.cur().v)) C.refresh(); }).catch(() => {});
  }
  window.L31 = { init, load, items, tabs, launch, collBar, inColl, isHidden, menu, noteBox, note, notes, opts, statsView, downloadsView, settings, STORE, LS, SV };
})();
