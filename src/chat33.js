// Miron Hub 3.3 — общение: статусы, «печатает», прочитано, ответ/правка/удаление/пересылка/закреп, поиск по чату,
// голосовые сообщения, файлы до 10 МБ, превью ссылок, опросы, каналы и приглашения в группы, настройки микрофона,
// режим рации, громкость каждого, индикатор речи, свой TURN, тихие часы, без звука для чата, кого позвать
(function () {
  let C = null;
  const X = () => ACC._;
  const L = () => C.L();
  const t2 = (ru, en) => (L() ? en : ru);
  const E = s => C.escHTML(s == null ? '' : String(s));
  const LS = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
  const SV = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const WEB = 'https://miron11265282.github.io/MironHub/';
  const FILES = () => X().SB_URL + '/storage/v1/object/public/hub-files/';
  const sqlMiss = e => e && /relation|column|does not exist|schema cache|bucket|function/i.test(e.message || '');
  const SQLMSG = () => t2('Нужно обновить базу: выполни supabase/hub4.sql в Supabase → SQL Editor.', 'The database needs an update: run supabase/hub4.sql in Supabase → SQL Editor.');
  const S = () => LS('hubChat33', {});
  const setS = o => SV('hubChat33', Object.assign(S(), o));
  const popClose = (pk, anchor) => setTimeout(() => document.addEventListener('click', function f(ev) { if (!pk.contains(ev.target) && ev.target !== anchor) { pk.remove(); document.removeEventListener('click', f); } }), 0);
  const fmtSize = n => (n > 1048576 ? (n / 1048576).toFixed(1) + (L() ? ' MB' : ' МБ') : Math.max(1, Math.round(n / 1024)) + (L() ? ' KB' : ' КБ'));
  const fmtSec = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

  // ---------- статус ----------
  const MODES = [['on', 'В сети', 'Online'], ['away', 'Отошёл', 'Away'], ['dnd', 'Не беспокоить', 'Do not disturb'], ['inv', 'Невидимка', 'Invisible']];
  let autoAway = false, idleT = 0;
  const mode = () => S().mode || 'on';
  const status = () => (autoAway && mode() === 'on' ? 'away' : mode());
  const nightNow = () => { if (!S().night) return false; const h = new Date().getHours(); return h >= 23 || h < 8; };
  const muted = id => !!LS('hubMuted', {})[id];
  const quiet = from => mode() === 'dnd' || nightNow() || (from != null && muted(from));
  function retrack() { const x = X(); x && x.retrack && x.retrack(); }
  function idle() {
    clearTimeout(idleT);
    if (autoAway) { autoAway = false; retrack(); }
    idleT = setTimeout(() => { autoAway = true; retrack(); }, 10 * 60e3);
  }
  const stLabel = st => { const m = MODES.find(z => z[0] === st); return m ? (L() ? m[2] : m[1]) : ''; };
  function statusBtn() {
    const b = C.el('button', 'btn st33 s-' + status(), `<i></i><span>${E(stLabel(status()))}</span>`);
    b.title = t2('Твой статус', 'Your status');
    b.onclick = e => {
      e.stopPropagation();
      const pk = C.el('div', 'invmenu st33menu');
      MODES.forEach(m => { const o = C.el('button', 's-' + m[0] + (mode() === m[0] ? ' on' : ''), `<i></i>${E(L() ? m[2] : m[1])}`); o.onclick = () => { pk.remove(); setS({ mode: m[0] }); retrack(); C.refresh(); }; pk.append(o); });
      const n = C.el('button', S().night ? 'on' : '', `${ICON('clock')}${t2('Тихие часы 23:00–8:00', 'Quiet hours 11 PM–8 AM')}`); n.onclick = () => { pk.remove(); setS({ night: !S().night }); C.toast(S().night ? t2('Ночью уведомления без звука', 'Notifications are silent at night') : t2('Тихие часы выключены', 'Quiet hours off')); }; pk.append(n);
      b.after(pk); popClose(pk, b);
    };
    return b;
  }
  // точка и подпись друга с учётом статуса
  const dotCls = on => (!on ? '' : on.playing ? 'play' : on.st === 'dnd' ? 'dnd' : on.st === 'away' ? 'away' : 'on');
  const stText = on => (!on ? t2('не в сети', 'offline') : on.playing ? t2('играет в ', 'playing ') + on.playing : on.st === 'dnd' ? t2('не беспокоить', 'do not disturb') : on.st === 'away' ? t2('отошёл', 'away') : t2('в сети', 'online'));

  // ---------- «печатает» ----------
  const tch = {}; let lastT = 0, gtc = null, gtcId = 0;
  const typingFrom = {};
  async function chanFor(name) {
    const x = X(), c = tch[name];
    if (c) { clearTimeout(c.t); c.t = setTimeout(() => { try { x.sb.removeChannel(c.ch); } catch {} delete tch[name]; }, 60e3); return c.ready; }
    const ch = x.sb.channel(name);
    const o = tch[name] = { ch, ready: new Promise(res => ch.subscribe(s => { if (s === 'SUBSCRIBED') res(ch); })) };
    o.t = setTimeout(() => { try { x.sb.removeChannel(ch); } catch {} delete tch[name]; }, 60e3);
    return o.ready;
  }
  function typing(kind, id) {
    const x = X(); if (!x.me || mode() === 'inv' || Date.now() - lastT < 2500) return; lastT = Date.now();
    if (kind === 'dm') chanFor('hub-me-' + id).then(ch => ch.send({ type: 'broadcast', event: 'typing', payload: { from: x.me.id } })).catch(() => {});
    else if (gtc && gtcId === id) gtc.send({ type: 'broadcast', event: 'typing', payload: { from: x.me.id, gid: id } });
  }
  function groupTyping(gid) {
    const x = X(); if (gtcId === gid && gtc) return;
    if (gtc) try { x.sb.removeChannel(gtc); } catch {}
    gtcId = gid; gtc = x.sb.channel('hub-gt-' + gid, { config: { broadcast: { self: false } } });
    gtc.on('broadcast', { event: 'typing' }, ({ payload }) => onTyping(payload)).subscribe();
  }
  function onTyping(p) {
    const key = p.gid ? 'g:' + p.gid + ':' + p.from : p.from;
    typingFrom[key] = Date.now(); showTyping();
    setTimeout(showTyping, 4200);
  }
  function showTyping() {
    const x = X(), box = document.querySelector('#chat .ctyping'); if (!box) return;
    const cur = String(x.getChat() || ''), now = Date.now();
    const who = Object.entries(typingFrom).filter(([k, t]) => now - t < 4000 && (cur.startsWith('g:') ? k.startsWith(cur + ':') : k === cur)).map(([k]) => (x.profiles[k.split(':').pop()] || {}).nick).filter(Boolean);
    box.textContent = who.length ? who.join(', ') + (who.length > 1 ? t2(' печатают…', ' are typing…') : t2(' печатает…', ' is typing…')) : '';
  }

  // ---------- ответ ----------
  let reply = null;
  function brief(body) {
    body = body || '';
    if (body.startsWith('sticker:')) return t2('стикер', 'sticker');
    if (body.startsWith('img:')) return t2('картинка', 'image');
    if (body.startsWith('voice:')) return t2('голосовое', 'voice message');
    if (body.startsWith('file:')) return t2('файл: ', 'file: ') + (body.split('|')[1] || '');
    if (body.startsWith('poll:')) { try { return t2('опрос: ', 'poll: ') + JSON.parse(body.slice(5)).q; } catch { return t2('опрос', 'poll'); } }
    if (body.startsWith('🎮 invite:')) return t2('приглашение в игру', 'game invite');
    return body.slice(0, 90);
  }
  function setReply(kind, m) {
    const x = X(); reply = { kind, m };
    const bar = document.querySelector('#chat .cin2'); if (!bar) return;
    let r = document.querySelector('#chat .reply33'); if (r) r.remove();
    const p = x.profiles[m.from_id] || { nick: '…' };
    r = C.el('div', 'reply33', `${ICON('send')}<div><b>${t2('Ответ: ', 'Reply to ')}${E(p.nick)}</b><small>${E(brief(m.body))}</small></div>`);
    const cl = C.el('button', 'mini', ICON('close')); cl.onclick = () => { reply = null; r.remove(); }; r.append(cl);
    bar.before(r); const ta = bar.querySelector('textarea'); ta && ta.focus();
  }
  function takeReply(kind) { if (reply && reply.kind === kind) { const r = { reply_to: reply.m.id }; reply = null; return r; } return {}; }

  // ---------- оформление сообщений ----------
  // o: { kind: 'dm'|'grp', gid, peer, list, reload(), owner }
  function decorate(ms, o) {
    const x = X(), byId = {}; o.list.forEach(m => byId[m.id] = m);
    let lastMine = null;
    ms.querySelectorAll('[data-mid]').forEach(el => {
      const m = byId[el.dataset.mid]; if (!m) return;
      if (m.reply_to) {
        const q = byId[m.reply_to], p = q && (x.profiles[q.from_id] || {});
        const qd = C.el('div', 'q33', q ? `<b>${E(p.nick || '…')}</b><span>${E(brief(q.body))}</span>` : `<span>${t2('сообщение удалено или выше в истории', 'message deleted or further up')}</span>`);
        if (q) qd.onclick = () => { const t = ms.querySelector(`[data-mid="${q.id}"]`); if (t) { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.classList.add('flash33'); setTimeout(() => t.classList.remove('flash33'), 1200); } };
        el.prepend(qd);
      }
      const sm = el.querySelector(':scope > small');
      if (m.edited_at && sm) sm.insertAdjacentText('afterbegin', t2('изм. · ', 'edited · '));
      if (m.from_id === x.me.id) lastMine = { el, m };
      el.append(actions(m, o));
    });
    if (o.kind === 'dm' && lastMine && lastMine.m.read) { const sm = lastMine.el.querySelector(':scope > small'); if (sm) sm.insertAdjacentHTML('beforeend', ` · <span class="rd33">${t2('прочитано', 'read')}</span>`); }
    pinBar(ms, o);
  }
  function actions(m, o) {
    const x = X(), mine = m.from_id === x.me.id, a = C.el('div', 'act33');
    const add = (ic, tt, fn) => { const b = C.el('button', '', ICON(ic)); b.title = tt; b.onclick = e => { e.stopPropagation(); fn(b); }; a.append(b); };
    add('send', t2('Ответить', 'Reply'), () => setReply(o.kind, m));
    if (mine && !/^(sticker|img|voice|file|poll):/.test(m.body)) add('edit', t2('Изменить', 'Edit'), () => edit(m, o));
    add('globe', t2('Переслать', 'Forward'), b => forward(m, b));
    if (o.kind === 'dm' || o.owner) add('flag', isPinned(m, o) ? t2('Открепить', 'Unpin') : t2('Закрепить', 'Pin'), () => pin(m, o));
    if (!/^(sticker|img|voice|file|poll):/.test(m.body)) add('check', t2('Скопировать текст', 'Copy text'), () => { navigator.clipboard.writeText(m.body); C.toast(t2('Скопировано', 'Copied')); });
    if (mine || (o.kind === 'grp' && o.owner)) add('close', t2('Удалить', 'Delete'), () => del(m, o));
    return a;
  }
  const table = o => (o.kind === 'dm' ? 'hub_messages' : 'hub_group_messages');
  function edit(m, o) {
    const x = X(), md = C.el('div', 'modal'), box = C.el('div', 'auth');
    box.innerHTML = `<h2>${t2('Изменить сообщение', 'Edit message')}</h2>`;
    const ta = C.el('textarea', 'rep'); ta.maxLength = 2000; ta.value = m.body; box.append(ta);
    const row = C.el('div', 'row'), ok = C.el('button', 'btn main', t2('Сохранить', 'Save')), no = C.el('button', 'btn ghost', t2('Отмена', 'Cancel'));
    no.onclick = () => md.remove();
    ok.onclick = async () => {
      const v = ta.value.trim(); if (!v || v === m.body) { md.remove(); return; }
      const r = await x.sb.from(table(o)).update({ body: v }).eq('id', m.id).select().single();
      if (r.error) { C.toast(sqlMiss(r.error) ? SQLMSG() : r.error.message); return; }
      Object.assign(m, r.data); md.remove(); o.reload();
    };
    ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ok.click(); } if (e.key === 'Escape') md.remove(); };
    row.append(ok, no); box.append(row); md.append(box); md.onclick = e => { if (e.target === md) md.remove(); }; document.body.append(md); ta.focus();
  }
  async function del(m, o) {
    if (!confirm(t2('Удалить сообщение у всех?', 'Delete this message for everyone?'))) return;
    const x = X(), r = await x.sb.from(table(o)).delete().eq('id', m.id);
    if (r.error) { C.toast(sqlMiss(r.error) ? SQLMSG() : r.error.message); return; }
    const i = o.list.indexOf(m); if (i >= 0) o.list.splice(i, 1);
    o.reload();
  }
  function forward(m, btn) {
    const x = X(), pk = C.el('div', 'invmenu fw33');
    pk.append(C.el('small', 'cap', t2('Переслать', 'Forward to')));
    x.friends.filter(f => f.status === 'accepted').forEach(f => {
      const p = x.profiles[f.id] || { nick: '…' };
      const b = C.el('button', '', `${x.avatarHTML(p)}${E(p.nick)}`);
      b.onclick = async () => { pk.remove(); const r = await x.sb.from('hub_messages').insert({ to_id: f.id, body: m.body }); C.toast(r.error ? r.error.message : t2('Переслано: ', 'Forwarded to ') + p.nick); };
      pk.append(b);
    });
    (SOC._g().groups || []).forEach(g => {
      const b = C.el('button', '', `<span class="ava gava" style="--av:#3d4b5c">${E(g.name[0].toUpperCase())}</span>${E(g.name)}`);
      b.onclick = async () => { pk.remove(); const r = await x.sb.from('hub_group_messages').insert({ group_id: g.id, body: m.body }); C.toast(r.error ? r.error.message : t2('Переслано в ', 'Forwarded to ') + g.name); };
      pk.append(b);
    });
    btn.closest('.msg2').append(pk); popClose(pk, btn);
  }
  // закреплённые: в личке — у себя, в группе — у владельца для всех
  const pinKey = o => (o.kind === 'dm' ? 'dm:' + o.peer : 'g:' + o.gid);
  function pins(o) { if (o.kind === 'grp') { const g = (SOC._g().groups || []).find(z => z.id === o.gid); return (g && g.pins) || []; } return LS('hubPins', {})[pinKey(o)] || []; }
  const isPinned = (m, o) => pins(o).includes(m.id);
  async function pin(m, o) {
    const cur = pins(o), next = cur.includes(m.id) ? cur.filter(i => i !== m.id) : [m.id, ...cur].slice(0, 5);
    if (o.kind === 'grp') {
      const x = X(), r = await x.sb.from('hub_groups').update({ pins: next }).eq('id', o.gid);
      if (r.error) { C.toast(sqlMiss(r.error) ? SQLMSG() : r.error.message); return; }
      const g = SOC._g().groups.find(z => z.id === o.gid); if (g) g.pins = next;
    } else { const all = LS('hubPins', {}); all[pinKey(o)] = next; SV('hubPins', all); }
    o.reload();
  }
  function pinBar(ms, o) {
    const ids = pins(o); const old = ms.parentNode && ms.parentNode.querySelector('.pin33'); if (old) old.remove();
    const list = ids.map(i => o.list.find(m => m.id === i)).filter(Boolean); if (!list.length) return;
    const bar = C.el('div', 'pin33', `${ICON('flag')}`);
    list.slice(0, 3).forEach(m => { const b = C.el('button', '', E(brief(m.body))); b.onclick = () => { const t = ms.querySelector(`[data-mid="${m.id}"]`); if (t) { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.classList.add('flash33'); setTimeout(() => t.classList.remove('flash33'), 1200); } }; bar.append(b); });
    ms.before(bar);
  }

  // ---------- поиск по чату ----------
  function searchBtn(head, getMs) {
    const b = C.el('button', 'btn sq ghost', `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>`);
    b.title = t2('Поиск по чату', 'Search chat');
    b.onclick = () => {
      let q = head.querySelector('.srch33'); if (q) { q.remove(); filter(''); return; }
      q = C.el('input', 'srch33'); q.placeholder = t2('Найти в чате…', 'Find in chat…');
      const filter = v => { v = v.trim().toLowerCase(); const ms = getMs(); if (!ms) return; let n = 0; ms.querySelectorAll('.msg2').forEach(m => { const hit = !v || m.querySelector('p').textContent.toLowerCase().includes(v); m.classList.toggle('hid33', !hit); if (hit && v) n++; }); ms.querySelectorAll('.cday,.gfrom').forEach(d => d.classList.toggle('hid33', !!v)); q.title = v ? n + '' : ''; };
      q.oninput = () => filter(q.value); q.onkeydown = e => { if (e.key === 'Escape') { q.value = ''; filter(''); q.remove(); } };
      head.querySelector(':scope > span:not(.ava)').after(q); q.focus();
    };
    function filter(v) { const ms = getMs(); ms && ms.querySelectorAll('.hid33').forEach(m => m.classList.remove('hid33')); }
    return b;
  }

  // ---------- содержимое: голосовые, файлы, опросы, ссылки ----------
  function fill(p, m) {
    const body = m.body || '';
    let r = /^voice:(https:\/\/\S+?)\|(\d+)$/.exec(body);
    if (r && r[1].startsWith(FILES())) { p.innerHTML = ''; p.append(voicePlayer(r[1], +r[2])); p.parentNode.classList.add('vm33'); return true; }
    r = /^file:(https:\/\/[^|]+)\|([^|]{1,120})\|(\d+)$/.exec(body);
    if (r && r[1].startsWith(FILES())) {
      p.innerHTML = `<span class="file33">${ICON('cloud')}<span><b>${E(r[2])}</b><small>${fmtSize(+r[3])} · ${t2('скачать', 'download')}</small></span></span>`;
      p.querySelector('.file33').onclick = () => hub.open(r[1]); return true;
    }
    if (body.startsWith('poll:')) { let d; try { d = JSON.parse(body.slice(5)); } catch {} if (d && d.q && Array.isArray(d.o)) { p.innerHTML = ''; p.append(poll(d, m)); p.parentNode.classList.add('poll33m'); return true; } }
    return false;
  }
  function text(p, body) {
    p.textContent = '';
    const re = /https?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]]/g; let i = 0, mt, first = null;
    while ((mt = re.exec(body))) {
      if (mt.index > i) p.append(document.createTextNode(body.slice(i, mt.index)));
      const u = mt[0], a = document.createElement('a'); a.className = 'lnk33'; a.textContent = u.length > 70 ? u.slice(0, 67) + '…' : u; a.title = u; a.onclick = e => { e.preventDefault(); hub.open(u); };
      p.append(a); if (!first) first = u; i = mt.index + u.length;
    }
    if (i < body.length) p.append(document.createTextNode(body.slice(i)));
    if (first) {
      let host = ''; try { host = new URL(first).hostname.replace(/^www\./, ''); } catch {}
      const yt = /(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(first);
      const card = C.el('span', 'lp33' + (yt ? ' yt' : ''), `${yt ? `<img src="https://i.ytimg.com/vi/${yt[1]}/mqdefault.jpg" alt="" loading="lazy">` : ''}<span><small>${E(host)}</small><b>${yt ? 'YouTube' : E(first.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60))}</b></span>`);
      card.onclick = () => hub.open(first); p.append(card);
    }
  }
  function voicePlayer(url, sec) {
    const w = C.el('span', 'vp33'), a = new Audio(); a.preload = 'none'; a.src = url;
    const b = C.el('button', '', ICON('play')), bar = C.el('i', '', '<s></s>'), tm = C.el('small', '', fmtSec(sec));
    const wave = [...Array(28)].map((_, k) => 30 + Math.abs(Math.sin(k * 1.7 + url.length)) * 70);
    bar.innerHTML = wave.map(h => `<em style="height:${h}%"></em>`).join('');
    b.onclick = () => { if (a.paused) { document.querySelectorAll('.vp33 audio').forEach(z => z !== a && z.pause()); a.play().catch(() => C.toast(t2('Не удалось воспроизвести', 'Could not play'))); } else a.pause(); };
    a.onplay = () => { b.innerHTML = '<svg class="i" viewBox="0 0 24 24"><path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor"/></svg>'; };
    a.onpause = a.onended = () => { b.innerHTML = ICON('play'); };
    a.ontimeupdate = () => { const k = a.currentTime / (a.duration && isFinite(a.duration) ? a.duration : sec || 1); [...bar.children].forEach((e, j) => e.classList.toggle('on', j / bar.children.length <= k)); tm.textContent = fmtSec(a.currentTime); };
    bar.onclick = e => { const r = bar.getBoundingClientRect(), k = (e.clientX - r.left) / r.width; const d = a.duration && isFinite(a.duration) ? a.duration : sec; a.currentTime = k * d; if (a.paused) b.click(); };
    w.append(b, bar, tm, a); return w;
  }
  // опрос: голоса — реакции с кодами pa, pb, pc…
  const PC = i => 'p' + 'abcdefgh'[i];
  function poll(d, m) {
    const x = X(), w = C.el('div', 'poll33', `<b>${E(d.q)}</b>`);
    const list = C.el('div', ''); w.append(list, C.el('small', 'pn', ''));
    const draw = async () => {
      if (!m.id) return;
      const r = await x.sb.from('hub_reactions').select('*').eq('kind', 'grp').eq('msg_id', m.id);
      const rows = (r.data || []).filter(z => /^p[a-h]$/.test(z.code)), tot = new Set(rows.map(z => z.user_id)).size;
      list.innerHTML = '';
      d.o.forEach((o, i) => {
        const n = rows.filter(z => z.code === PC(i)).length, mine = rows.some(z => z.code === PC(i) && z.user_id === x.me.id), pct = tot ? Math.round(n / tot * 100) : 0;
        const b = C.el('button', 'po' + (mine ? ' mine' : ''), `<s style="width:${pct}%"></s><span>${E(o)}</span><em>${n ? pct + '%' : ''}</em>`);
        b.onclick = async e => {
          e.stopPropagation();
          await x.sb.from('hub_reactions').delete().eq('kind', 'grp').eq('msg_id', m.id).eq('user_id', x.me.id).like('code', 'p_');
          if (!mine) { const q = await x.sb.from('hub_reactions').insert({ kind: 'grp', msg_id: m.id, code: PC(i) }); if (q.error) C.toast(q.error.message); else x.unlock('poll_vote'); }
          draw();
        };
        list.append(b);
      });
      w.querySelector('.pn').textContent = tot + ' ' + t2('проголосовали', 'voted');
    };
    draw().catch(() => {});
    return w;
  }
  function pollModal(send) {
    const x = X(), md = C.el('div', 'modal'), box = C.el('div', 'auth');
    box.innerHTML = `<h2>${t2('Опрос', 'Poll')}</h2>`;
    const q = x.input('text', t2('Вопрос', 'Question')); q.maxLength = 120; box.append(x.field(t2('Вопрос', 'Question'), q));
    const opts = C.el('div', 'pollopts'); box.append(opts);
    const addOpt = () => { if (opts.children.length >= 8) return; const i = x.input('text', t2('Вариант ', 'Option ') + (opts.children.length + 1)); i.maxLength = 60; opts.append(i); };
    addOpt(); addOpt();
    const more = C.el('button', 'btn ghost', t2('+ вариант', '+ option')); more.onclick = addOpt; box.append(more);
    const row = C.el('div', 'row'), ok = C.el('button', 'btn main', t2('Отправить', 'Send')), no = C.el('button', 'btn ghost', t2('Отмена', 'Cancel'));
    no.onclick = () => md.remove();
    ok.onclick = () => {
      const o = [...opts.querySelectorAll('input')].map(i => i.value.trim()).filter(Boolean);
      if (!q.value.trim() || o.length < 2) { C.toast(t2('Нужен вопрос и хотя бы два варианта', 'Need a question and at least two options')); return; }
      md.remove(); send('poll:' + JSON.stringify({ q: q.value.trim(), o })); x.unlock('poll1');
    };
    row.append(ok, no); box.append(row); md.append(box); md.onclick = e => { if (e.target === md) md.remove(); }; document.body.append(md); q.focus();
  }

  // ---------- голосовые сообщения и файлы ----------
  async function upFile(blob, name, type) {
    const x = X();
    const path = `${x.me.id}/${Date.now().toString(36)}_${(name || 'file').replace(/[^\w.-]+/g, '_').slice(-60)}`;
    const u = await x.sb.storage.from('hub-files').upload(path, blob, { contentType: type || blob.type || 'application/octet-stream' });
    if (u.error) { C.toast(sqlMiss(u.error) || /not found/i.test(u.error.message) ? SQLMSG() : u.error.message); return null; }
    return FILES() + path;
  }
  function composer(bar, send, o) {
    const x = X();
    const fb = C.el('button', 'btn sq ghost', `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5 12 19.5a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7L9.7 17.2a1.7 1.7 0 0 1-2.4-2.4L15 7"/></svg>`);
    fb.title = t2('Файл до 10 МБ', 'File up to 10 MB');
    fb.onclick = () => {
      const i = document.createElement('input'); i.type = 'file';
      i.onchange = async () => {
        const f = i.files[0]; if (!f) return;
        if (f.size > 10 * 1048576) { C.toast(t2('Файл больше 10 МБ', 'File is over 10 MB')); return; }
        C.toast(t2('Отправляю файл…', 'Sending file…'));
        const url = await upFile(f, f.name, f.type); if (url) { send(`file:${url}|${f.name.replace(/\|/g, ' ').slice(0, 120)}|${f.size}`); x.unlock('file1'); }
      };
      i.click();
    };
    const mb = C.el('button', 'btn sq ghost', ICON('mic')); mb.title = t2('Голосовое сообщение', 'Voice message');
    let rec = null;
    mb.onclick = async () => {
      if (rec) { rec.stop(); return; }
      let st; try { st = await mic(); } catch { C.toast(t2('Нет доступа к микрофону', 'No microphone access')); return; }
      const mt = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
      if (!mt) { st.getTracks().forEach(t => t.stop()); C.toast(t2('Запись голоса не поддерживается', 'Voice recording is not supported')); return; }
      const chunks = [], t0 = Date.now(); let cancel = false;
      rec = new MediaRecorder(st, { mimeType: mt, audioBitsPerSecond: 32000 });
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      const ind = C.el('div', 'rec33', `<i></i><span>0:00</span><small>${t2('Запись. Нажми микрофон, чтобы отправить, Esc — отмена', 'Recording. Click the mic to send, Esc to cancel')}</small>`);
      bar.before(ind); mb.classList.add('rec');
      const tick = setInterval(() => { const s = (Date.now() - t0) / 1000; ind.querySelector('span').textContent = fmtSec(s); if (s >= 120) rec && rec.stop(); }, 250);
      const esc = e => { if (e.key === 'Escape') { cancel = true; rec && rec.stop(); } };
      document.addEventListener('keydown', esc);
      rec.onstop = async () => {
        clearInterval(tick); document.removeEventListener('keydown', esc); st.getTracks().forEach(t => t.stop()); ind.remove(); mb.classList.remove('rec'); rec = null;
        const sec = Math.round((Date.now() - t0) / 1000);
        if (cancel || sec < 1) return;
        const blob = new Blob(chunks, { type: mt.split(';')[0] });
        const url = await upFile(blob, 'voice.' + (mt.includes('ogg') ? 'ogg' : 'webm'), blob.type);
        if (url) { send(`voice:${url}|${sec}`); x.unlock('voice_msg'); }
      };
      rec.start(500);
    };
    bar.prepend(fb, mb);
    if (o && o.kind === 'grp') { const pb = C.el('button', 'btn sq ghost', ICON('trophy')); pb.title = t2('Опрос', 'Poll'); pb.onclick = () => pollModal(send); bar.prepend(pb); }
    const ta = bar.querySelector('textarea');
    if (ta && o) {
      ta.addEventListener('input', () => { typing(o.kind, o.kind === 'dm' ? o.peer : o.gid); ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px'; });
      ta.addEventListener('keydown', e => { if (e.key === 'ArrowUp' && !ta.value) { const mine = [...(o.list || [])].reverse().find(m => m.from_id === x.me.id && !/^(sticker|img|voice|file|poll):/.test(m.body)); if (mine) { e.preventDefault(); edit(mine, o); } } });
    }
    const ty = C.el('div', 'ctyping'); bar.before(ty); showTyping();
  }

  // ---------- микрофон, камера, вывод, TURN ----------
  function micC() { const s = S(); return { deviceId: s.mic ? { exact: s.mic } : undefined, echoCancellation: s.ec !== false, noiseSuppression: s.ns !== false, autoGainControl: s.agc !== false }; }
  async function mic() {
    try { return await navigator.mediaDevices.getUserMedia({ audio: micC() }); }
    catch (e) { if (S().mic) return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); throw e; }
  }
  function ice() {
    const s = S(), l = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
    if (s.turn && s.turn.urls) l.push({ urls: s.turn.urls.split(/[\s,]+/).filter(Boolean), username: s.turn.user || undefined, credential: s.turn.pass || undefined });
    return { iceServers: l };
  }
  const RES = { 480: [854, 480], 720: [1280, 720], 1080: [1920, 1080] };
  function cam() { const r = RES[S().vq || 720]; return { width: r[0], height: r[1], frameRate: 30, deviceId: S().cam ? { exact: S().cam } : undefined }; }
  function sink(a) { const s = S(); if (s.out && a && a.setSinkId) a.setSinkId(s.out).catch(() => {}); }
  const vol = id => { const v = LS('hubVol', {})[id]; return v == null ? 1 : v; };
  function setVol(id, v) { const o = LS('hubVol', {}); o[id] = v; SV('hubVol', o); }
  // уровень звука для индикатора речи
  let actx = null;
  function meter(stream, cb) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const src = actx.createMediaStreamSource(stream), an = actx.createAnalyser(); an.fftSize = 512; src.connect(an);
      const buf = new Uint8Array(an.fftSize);
      const t = setInterval(() => { an.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128)); cb(m / 128); }, 120);
      return () => { clearInterval(t); try { src.disconnect(); } catch {} };
    } catch { return () => {}; }
  }
  // режим рации: микрофон работает, пока зажата клавиша
  function ptt(stream, onChange) {
    const s = S(); if (!s.ptt) return () => {};
    const key = s.pttKey || 'KeyV', set = on => { stream.getAudioTracks().forEach(t => t.enabled = on); onChange && onChange(on); };
    set(false);
    const dn = e => { if (e.code === key && !e.repeat && !/^(INPUT|TEXTAREA)$/.test((e.target || {}).tagName || '')) set(true); };
    const up = e => { if (e.code === key) set(false); };
    window.addEventListener('keydown', dn); window.addEventListener('keyup', up); window.addEventListener('blur', up.bind(null, { code: key }));
    return () => { window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); set(true); };
  }

  // ---------- настройки ----------
  function settings(s, item, seg) {
    const cap = C.el('h3', 'set33', t2('Голос и чат', 'Voice and chat')); s.append(cap);
    const sel = (k, kind) => {
      const se = C.el('select', 'sel33'); se.append(new Option(t2('По умолчанию', 'Default'), ''));
      navigator.mediaDevices && navigator.mediaDevices.enumerateDevices().then(ds => ds.filter(d => d.kind === kind).forEach((d, i) => { const o = new Option(d.label || (kind === 'audioinput' ? t2('Микрофон ', 'Microphone ') : kind === 'videoinput' ? t2('Камера ', 'Camera ') : t2('Устройство ', 'Device ')) + (i + 1), d.deviceId); if (d.deviceId === S()[k]) o.selected = true; se.append(o); })).catch(() => {});
      se.onchange = () => setS({ [k]: se.value }); return se;
    };
    s.append(item(t2('Микрофон', 'Microphone'), t2('Для звонков, голосовых каналов и голосовых сообщений', 'For calls, voice channels and voice messages'), sel('mic', 'audioinput')));
    s.append(item(t2('Вывод звука', 'Audio output'), t2('Наушники или колонки для звонков', 'Headphones or speakers for calls'), sel('out', 'audiooutput')));
    s.append(item(t2('Камера', 'Camera'), '', sel('cam', 'videoinput')));
    const tg = (k, title, sub, def = true) => { const b = C.el('button', 'sw' + ((def ? S()[k] !== false : !!S()[k]) ? ' on' : '')); b.onclick = () => { setS({ [k]: def ? S()[k] === false : !S()[k] }); b.classList.toggle('on'); }; s.append(item(title, sub, b)); };
    tg('ns', t2('Шумоподавление', 'Noise suppression'), t2('Убирает гул и клавиатуру', 'Removes hum and keyboard noise'));
    tg('ec', t2('Эхоподавление', 'Echo cancellation'), t2('Чтобы друг не слышал себя из твоих колонок', 'So your friend does not hear themselves from your speakers'));
    tg('agc', t2('Автогромкость микрофона', 'Automatic mic gain'), '');
    // проверка микрофона
    const tb = C.el('button', 'btn', `${ICON('mic')}<span>${t2('Проверить', 'Test')}</span>`), lv = C.el('i', 'lvl33', '<s></s>');
    const tw = C.el('div', 'row33'); tw.append(lv, tb);
    tb.onclick = async () => {
      let st; try { st = await mic(); } catch { C.toast(t2('Нет доступа к микрофону', 'No microphone access')); return; }
      tb.disabled = true; const stop = meter(st, v => lv.firstChild.style.width = Math.min(100, v * 160) + '%');
      setTimeout(() => { stop(); st.getTracks().forEach(t => t.stop()); lv.firstChild.style.width = '0'; tb.disabled = false; }, 8000);
    };
    s.append(item(t2('Проверка микрофона', 'Microphone test'), t2('Скажи что-нибудь, полоска должна двигаться', 'Say something, the bar should move'), tw));
    // режим рации
    const pk = C.el('button', 'btn keycap', E((S().pttKey || 'KeyV').replace(/^Key|^Digit/, '')));
    pk.onclick = () => { pk.textContent = t2('Нажми клавишу…', 'Press a key…'); const f = e => { e.preventDefault(); document.removeEventListener('keydown', f, true); if (e.key !== 'Escape') setS({ pttKey: e.code }); pk.textContent = (S().pttKey || 'KeyV').replace(/^Key|^Digit/, ''); }; document.addEventListener('keydown', f, true); };
    const pw = C.el('div', 'row33'); pw.append(seg([['open', t2('Всегда', 'Always on')], ['ptt', t2('Рация', 'Push to talk')]], S().ptt ? 'ptt' : 'open', v => setS({ ptt: v === 'ptt' })), pk);
    s.append(item(t2('Микрофон в голосовом канале', 'Mic in voice channels'), t2('«Рация» — говоришь, пока держишь кнопку (окно Hub должно быть активно)', '"Push to talk" — you speak while holding the key (the Hub window must be focused)'), pw));
    s.append(item(t2('Качество видео', 'Video quality'), t2('Для камеры в звонках', 'For the camera in calls'), seg([['480', '480p'], ['720', '720p'], ['1080', '1080p']], String(S().vq || 720), v => setS({ vq: +v }))));
    tg('night', t2('Тихие часы', 'Quiet hours'), t2('С 23:00 до 8:00 сообщения приходят без звука и всплывашек', 'From 11 PM to 8 AM messages arrive without sound or pop-ups'), false);
    // свой TURN
    const tw2 = C.el('div', 'turn33'), tu = S().turn || {};
    const fi = (ph, v, type = 'text') => { const i = C.el('input'); i.type = type; i.placeholder = ph; i.value = v || ''; i.spellcheck = false; tw2.append(i); return i; };
    const u1 = fi('turn:host:3478, turns:host:5349', tu.urls), u2 = fi(t2('Логин', 'Username'), tu.user), u3 = fi(t2('Пароль', 'Password'), tu.pass, 'password');
    const sv = C.el('button', 'btn', t2('Сохранить', 'Save')); sv.onclick = () => { setS({ turn: { urls: u1.value.trim(), user: u2.value.trim(), pass: u3.value } }); C.toast(t2('TURN сохранён, сработает со следующего звонка', 'TURN saved, it applies from the next call')); }; tw2.append(sv);
    s.append(item(t2('Свой TURN-сервер', 'Own TURN server'), t2('Если звонки не соединяются из-за строгой сети. Данные хранятся только на этом компьютере', 'If calls fail to connect on a strict network. Stored only on this computer'), tw2));
  }

  // ---------- группы: каналы и приглашения ----------
  const curCh = {};
  const chanOf = m => m.channel || 'general';
  const chName = c => (c === 'general' ? t2('общий', 'general') : c);
  function channelBar(box, g, redraw) {
    const x = X(), chs = g.channels && g.channels.length ? g.channels : ['general'], cur = curCh[g.id] || 'general';
    const bar = C.el('div', 'chan33');
    chs.forEach(c => { const b = C.el('button', c === cur ? 'on' : '', '# ' + E(chName(c))); b.onclick = () => { curCh[g.id] = c; redraw(); }; if (g.owner === x.me.id && c !== 'general') b.oncontextmenu = async e => { e.preventDefault(); if (!confirm(t2('Удалить канал «', 'Delete channel "') + c + t2('»? Сообщения в нём останутся скрытыми.', '"? Its messages stay hidden.'))) return; const next = chs.filter(z => z !== c); const r = await x.sb.from('hub_groups').update({ channels: next }).eq('id', g.id); if (!r.error) { g.channels = next; curCh[g.id] = 'general'; redraw(); } }; bar.append(b); });
    if (g.owner === x.me.id && chs.length < 10) {
      const a = C.el('button', 'add', ICON('plus')); a.title = t2('Новый канал', 'New channel');
      a.onclick = async () => {
        const n = (prompt(t2('Название канала', 'Channel name')) || '').trim().toLowerCase().replace(/\s+/g, '-').slice(0, 24); if (!n || chs.includes(n)) return;
        const next = [...chs, n]; const r = await x.sb.from('hub_groups').update({ channels: next }).eq('id', g.id);
        if (r.error) { C.toast(sqlMiss(r.error) ? SQLMSG() : r.error.message); return; }
        g.channels = next; curCh[g.id] = n; x.unlock('channel1'); redraw();
      };
      bar.append(a);
    }
    box.querySelector('.chead').after(bar);
    return cur;
  }
  function inviteBtn(g) {
    const x = X(), b = C.el('button', 'btn sq ghost', ICON('globe')); b.title = t2('Ссылка-приглашение', 'Invite link');
    b.onclick = async () => {
      let code = g.invite;
      if (!code) {
        code = [...crypto.getRandomValues(new Uint8Array(10))].map(v => 'abcdefghijkmnpqrstuvwxyz23456789'[v % 32]).join('');
        const r = await x.sb.from('hub_groups').update({ invite: code }).eq('id', g.id);
        if (r.error) { C.toast(sqlMiss(r.error) ? SQLMSG() : r.error.message); return; }
        g.invite = code;
      }
      navigator.clipboard.writeText(WEB + '#join=' + code);
      C.toast(t2('Ссылка скопирована. Код: ', 'Link copied. Code: ') + code);
    };
    return b;
  }
  async function join(code) {
    const x = X(); code = String(code || '').trim().replace(/^.*#join=/, '').toLowerCase();
    if (!/^[a-z0-9]{8,16}$/.test(code)) { C.toast(t2('Неверный код', 'Wrong code')); return; }
    if (!x.me || !x.prof) { C.toast(t2('Сначала войди в аккаунт', 'Sign in first')); return; }
    const r = await x.sb.rpc('hub_join', { code });
    if (r.error) { C.toast(sqlMiss(r.error) ? SQLMSG() : /not found/.test(r.error.message) ? t2('Приглашение не найдено', 'Invite not found') : r.error.message); return; }
    await SOC.reloadGroups(); x.setChat('g:' + r.data); C.go({ v: 'friends' }); x.unlock('group_join');
  }
  function joinBtn() {
    const b = C.el('button', 'mini', ICON('globe')); b.title = t2('Войти по приглашению', 'Join by invite');
    b.onclick = () => { const c = prompt(t2('Ссылка или код приглашения', 'Invite link or code')); if (c) join(c); };
    return b;
  }

  // ---------- кого позвать: играют в те же игры ----------
  async function recs(left) {
    const x = X(); if (!x.me) return;
    const mine = C.PROJECTS.filter(p => C.info[p.id] && C.info[p.id].installed && C.info[p.id].installed.play).sort((a, b) => C.info[b.id].installed.play - C.info[a.id].installed.play)[0];
    if (!mine) return;
    const r = await x.sb.from('hub_playtime').select('user_id,minutes').eq('game', mine.id).order('minutes', { ascending: false }).limit(30);
    const known = new Set([x.me.id, ...x.friends.map(f => f.id)]);
    const ids = (r.data || []).map(z => z.user_id).filter(i => !known.has(i) && !SOC.isBlocked(i)).slice(0, 4);
    if (!ids.length) return;
    const miss = ids.filter(i => !x.profiles[i]); if (miss.length) { const q = await x.sb.from('hub_profiles').select('*').in('id', miss); (q.data || []).forEach(p => x.profiles[p.id] = p); }
    left.append(C.el('div', 'cap', t2('Тоже играют в ', 'Also play ') + E(mine.name)));
    ids.filter(i => x.profiles[i]).forEach(i => {
      const p = x.profiles[i], on = x.online[i];
      const row = C.el('div', 'fr dim rec33', `${x.avatarHTML(p)}<i class="dot ${dotCls(on)}"></i><span><b>${E(p.nick)}</b><small>${E(stText(on))}</small></span>`);
      row.onclick = () => C.go({ v: 'u', id: i });
      const b = C.el('button', 'mini ok', ICON('plus')); b.title = t2('Добавить в друзья', 'Add friend');
      b.onclick = async e => { e.stopPropagation(); const q = await x.sb.from('hub_friends').insert({ b: i }); C.toast(q.error ? q.error.message : t2('Заявка отправлена', 'Request sent')); await x.loadFriends(); row.remove(); };
      row.append(b); left.append(row);
    });
  }

  // ---------- без звука для чата ----------
  function toggleMute(id) { const o = LS('hubMuted', {}); if (o[id]) delete o[id]; else o[id] = 1; SV('hubMuted', o); C.toast(o[id] ? t2('Чат без звука', 'Chat muted') : t2('Звук чата включён', 'Chat unmuted')); }

  function init(ctx) {
    C = ctx;
    ['mousemove', 'keydown', 'mousedown', 'wheel'].forEach(e => window.addEventListener(e, () => { if (!idleT || autoAway) idle(); else { clearTimeout(idleT); idleT = setTimeout(() => { autoAway = true; retrack(); }, 10 * 60e3); } }, { passive: true }));
    idle();
    const m = /#join=([a-z0-9]{8,16})/.exec(location.hash);
    if (m) { history.replaceState(null, '', location.pathname); setTimeout(() => { if (confirm(t2('Вступить в группу по приглашению?', 'Join the group from this invite?'))) join(m[1]); }, 4000); }
  }
  window.C33 = { init, status, quiet, muted, toggleMute, statusBtn, dotCls, stText, typing, groupTyping, onTyping, showTyping, setReply, takeReply, brief, decorate, searchBtn, fill, text, composer, mic, ice, cam, sink, vol, setVol, meter, ptt, settings, channelBar, chanOf, inviteBtn, join, joinBtn, recs };
})();
