// Оверлей Miron Hub поверх игры (Shift+Tab)
(() => {
  const $ = s => document.querySelector(s);
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let D = { games: [] }, H = null, thread = null, lastShot = null, tick = null, openAt = 0;
  const en = () => D.lang === 'en';
  const t = (ru, e) => (en() ? e : ru);
  const hms = ms => { const s = Math.floor(ms / 1000); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}:${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${m}:${String(s % 60).padStart(2, '0')}`; };
  const hrs = ms => (ms / 3600000 >= 10 ? Math.round(ms / 3600000) : (ms / 3600000).toFixed(1)) + t(' ч', ' h');
  const ava = p => `<span class="ava" style="--av:${esc(p.color || '#e0703f')}">${esc(p.avatar || '?')}</span>`;

  function draw() {
    const g = D.games[0] || { name: 'Miron Hub', color: '#e0703f', session: 0, total: 0 };
    document.documentElement.style.setProperty('--acc', g.color);
    $('#gname').innerHTML = `<i>${esc(g.no || '')}</i>${esc(g.name)}<small>${esc(g.tag || '')}</small>`;
    $('#bShot').textContent = '📷 ' + t('Скриншот', 'Screenshot');
    $('#bHub').textContent = t('Открыть Hub', 'Open Hub');
    $('#hint').innerHTML = `<kbd>Shift</kbd>+<kbd>Tab</kbd> ${t('закрыть', 'close')} · <kbd>Esc</kbd> ${t('закрыть', 'close')} · <kbd>Shift</kbd>+<kbd>F12</kbd> ${t('скриншот', 'screenshot')}`;
    const grid = $('#grid'); grid.innerHTML = '';

    // 1. игра и время
    const gc = el('section', 'card game');
    gc.innerHTML = `<h3>${t('Сейчас играешь', 'Now playing')}</h3><div class="big" id="sess">${hms(g.session)}</div><div class="lab">${t('эта сессия', 'this session')}</div>
      <div class="row"><div><b id="tot">${hrs(g.total)}</b><small>${t('всего', 'total')}</small></div>${g.stats && g.stats.level != null ? `<div><b>${esc(g.stats.level)}</b><small>${t('уровень', 'level')}</small></div>` : ''}${g.stats && g.stats.money != null ? `<div><b>${esc(g.stats.money)}</b><small>${t('деньги', 'money')}</small></div>` : ''}</div>`;
    grid.append(gc);

    // 2. профиль и уровень
    const me = el('section', 'card profc');
    if (H && H.me) {
      const p = Math.max(0, Math.min(100, Math.round((H.me.xp - H.me.base) / Math.max(1, H.me.next - H.me.base) * 100)));
      me.innerHTML = `<h3>${t('Профиль', 'Profile')}</h3><div class="me"><div class="ring" style="--p:${p}"><b>${H.me.level}<small>${t('УР.', 'LV.')}</small></b></div><div>${ava(H.me)}<div class="nk">${esc(H.me.nick)}</div><div class="xp">${H.me.xp} XP · ${t('до след. уровня', 'to next level')} ${H.me.next - H.me.xp}</div></div></div>`;
    } else me.innerHTML = `<h3>${t('Профиль', 'Profile')}</h3><p class="empty">${t('Войди в Hub, чтобы копить уровень и видеть друзей.', 'Sign in to Hub to level up and see friends.')}</p>`;
    grid.append(me);

    // 3. друзья + чат (на две строки)
    const fc = el('section', 'card friends');
    const fr = H && H.friends || [];
    const on = fr.filter(f => f.online).length;
    fc.innerHTML = `<h3>${t('Друзья', 'Friends')}<em>${on} ${t('в сети', 'online')}</em></h3>`;
    const fl = el('div', 'fl');
    if (!fr.length) fl.append(el('p', 'empty', H && H.me ? t('Добавь друзей в Hub → Друзья.', 'Add friends in Hub → Friends.') : '—'));
    fr.forEach(f => {
      const r = el('div', 'fr' + (thread && thread.id === f.id ? ' on' : ''), `${ava(f)}<i class="dot ${f.online ? (f.playing ? 'play' : 'on') : ''}"></i><span><b>${esc(f.nick)}</b><small>${esc(f.online ? (f.playing ? t('играет в ', 'playing ') + f.playing : t('в сети', 'online')) : t('не в сети', 'offline'))}</small></span>${f.unread ? `<em>${f.unread}</em>` : ''}`);
      const c = el('button', 'call', '📞'); c.title = t('Позвонить', 'Call'); c.onclick = e => { e.stopPropagation(); hub.ovAct({ kind: 'call', to: f.id }); };
      r.append(c);
      r.onclick = () => { thread = { id: f.id, msgs: null }; hub.ovAct({ kind: 'thread', to: f.id }); draw(); };
      fl.append(r);
    });
    fc.append(fl);
    if (thread) {
      const f = fr.find(x => x.id === thread.id);
      const th = el('div', 'thread');
      const ms = el('div', 'msgs');
      (thread.msgs || []).forEach(m => { const d = el('div', 'm' + (m.mine ? ' mine' : '')); d.textContent = m.body; ms.append(d); });
      if (!thread.msgs) ms.append(el('p', 'empty', '…'));
      const sd = el('div', 'send'); const i = el('input'); i.placeholder = t('Сообщение для ', 'Message to ') + (f ? f.nick : '');
      const b = el('button', 'btn', '➤');
      const go = () => { const v = i.value.trim(); if (!v) return; hub.ovAct({ kind: 'send', to: thread.id, body: v }); thread.msgs = [...(thread.msgs || []), { mine: true, body: v }]; draw(); setTimeout(() => { const n = document.querySelector('.send input'); n && n.focus(); }, 0); };
      b.onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); e.stopPropagation(); };
      sd.append(i, b); th.append(ms, sd); fc.append(th);
      setTimeout(() => { ms.scrollTop = ms.scrollHeight; }, 0);
    }
    grid.append(fc);

    // 4. достижения
    const ac = el('section', 'card achc');
    const ga = g.stats && Array.isArray(g.stats.achievements) ? g.stats.achievements : null;
    if (ga && ga.length) {
      const gotN = ga.filter(a => a.got || a.at).length;
      ac.innerHTML = `<h3>${t('Достижения игры', 'Game achievements')}<em>${gotN}/${ga.length}</em></h3><div class="bar"><s style="width:${Math.round(gotN / ga.length * 100)}%"></s></div>`;
      const box = el('div', 'achs');
      ga.slice().sort((a, b) => !!(b.got || b.at) - !!(a.got || a.at)).slice(0, 30).forEach(a => box.append(el('div', 'ach' + (a.got || a.at ? ' got' : ''), `<i>${esc(a.icon || '★')}</i><div><b>${esc(a.name || a.id)}</b><small>${esc(a.desc || '')}</small></div>`)));
      ac.append(box);
    } else if (H) {
      ac.innerHTML = `<h3>${t('Достижения Hub', 'Hub achievements')}<em>${H.got}/${H.total}</em></h3><div class="bar"><s style="width:${Math.round(H.got / H.total * 100)}%"></s></div>`;
      const box = el('div', 'achs');
      const per = H.per && H.per[g.id];
      if (per) box.append(el('div', 'ach' + (per.got ? ' got' : ''), `<i>${esc(per.icon)}</i><div><b>${esc(per.name)}</b><small>${esc(per.desc)}</small></div>`));
      H.recent.filter(a => a.id !== 'play_' + g.id).slice(0, 3).forEach(a => box.append(el('div', 'ach got', `<i>${esc(a.icon)}</i><div><b>${esc(a.name)}</b><small>${new Date(a.at).toLocaleDateString(en() ? 'en-GB' : 'ru-RU')}</small></div>`)));
      H.next.slice(0, 3).forEach(a => box.append(el('div', 'ach', `<i>${esc(a.icon)}</i><div><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></div><em>+${a.xp}</em>`)));
      ac.append(box);
    } else ac.innerHTML = `<h3>${t('Достижения', 'Achievements')}</h3><p class="empty">…</p>`;
    grid.append(ac);

    // 5. заметки
    const nc = el('section', 'card notes');
    nc.innerHTML = `<h3>${t('Заметки', 'Notes')} · ${esc(g.name)}</h3>`;
    const ta = el('textarea'); ta.placeholder = t('Пароль от сейфа, код из игры, план на вечер…', 'Safe code, in-game hint, plan for tonight…');
    const key = 'ovNote_' + (g.id || 'hub'); ta.value = localStorage.getItem(key) || '';
    ta.oninput = () => localStorage.setItem(key, ta.value); ta.onkeydown = e => e.stopPropagation();
    nc.append(ta); grid.append(nc);

    // 6. скриншоты
    const sc = el('section', 'card shots');
    sc.innerHTML = `<h3>${t('Скриншоты', 'Screenshots')}</h3><p>${lastShot ? t('Сохранён: ', 'Saved: ') + `<code>${esc(lastShot.split(/[\\/]/).pop())}</code>` : t('Сделай снимок игры, он сохранится в «Изображения/Miron Hub».', 'Take a game shot, it goes to Pictures/Miron Hub.')}</p>`;
    const row = el('div', 'send');
    const b1 = el('button', 'btn', '📷 ' + t('Снять', 'Capture')); b1.onclick = doShot;
    const b2 = el('button', 'btn', t('Папка', 'Folder')); b2.onclick = () => hub.ovShots();
    row.append(b1, b2); sc.append(row); grid.append(sc);
  }
  async function doShot() { sfx.click(); const f = await hub.ovShot(); if (f) { lastShot = f; const fl = el('div', 'flash go'); document.body.append(fl); setTimeout(() => fl.remove(), 600); draw(); } }

  function clock() {
    const d = new Date(); $('#clock').textContent = d.toLocaleTimeString(en() ? 'en-GB' : 'ru-RU', { hour: '2-digit', minute: '2-digit' });
    const g = D.games[0]; if (!g) return;
    const dt = Date.now() - openAt;
    const s = $('#sess'); if (s) s.textContent = hms(g.session + dt);
    const tt = $('#tot'); if (tt) tt.textContent = hrs(g.total + dt);
  }
  function close() { hub.ovClose(); }

  hub.on('ov', d => { D = d; openAt = Date.now(); document.documentElement.dataset.l = d.lang; draw(); clock(); clearInterval(tick); tick = setInterval(clock, 1000); requestAnimationFrame(() => $('#ov').classList.add('on')); sfx.set(true, .35); sfx.nav(); });
  hub.on('ovHub', d => { H = d; if (d.thread && thread && d.thread.id === thread.id) thread.msgs = d.thread.msgs; if (d.msg && thread && d.msg.from === thread.id) { thread.msgs = [...(thread.msgs || []), { mine: false, body: d.msg.body }]; } const a = document.activeElement, v = a && a.tagName === 'INPUT' ? a.value : null; draw(); if (v != null) { const n = document.querySelector('.send input'); if (n) { n.value = v; n.focus(); } } });
  hub.on('ovHide', () => { $('#ov').classList.remove('on'); clearInterval(tick); });
  hub.on('ovShot', f => { lastShot = f; draw(); });
  $('#bX').onclick = close; $('#bHub').onclick = () => hub.ovOpenHub(); $('#bShot').onclick = doShot;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  $('#ov').addEventListener('mousedown', e => { if (e.target.id === 'ov' || e.target.id === 'grid') close(); });
})();
