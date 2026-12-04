// Miron Hub 2.2 — группы, голосовые каналы, стикеры, картинки, реакции, блокировка, все игроки
(function () {
  let C = null, gch = null, groups = [], gmsgs = {}, gunread = {}, blocks = new Set(), vc = null;
  const X = () => ACC._;
  const t2 = (ru, en) => (C.L() ? en : ru);
  const E = s => C.escHTML(s == null ? '' : String(s));
  const SQL3 = () => t2('Нужно обновить базу: Actions → Database в репозитории MironHub.', 'Database update needed: Actions → Database in the MironHub repo.');
  const sqlErr = e => e && /relation|does not exist|schema cache|column|bucket/i.test(e.message || '');

  // ---------- свои стикеры (рисованные SVG) ----------
  const S = (body, bg) => `<svg viewBox="0 0 120 120"><rect x="6" y="6" width="108" height="108" rx="22" fill="${bg}" stroke="#1b1f24" stroke-width="5"/>${body}</svg>`;
  const STK = {
    ok: S('<path d="M30 62l20 20 40-44" fill="none" stroke="#1b1f24" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>', '#7fd18b'),
    gg: S('<text x="60" y="78" text-anchor="middle" font-family="Segoe UI,Arial" font-weight="900" font-size="50" fill="#1b1f24">GG</text>', '#f2c14e'),
    lol: S('<circle cx="42" cy="48" r="7" fill="#1b1f24"/><circle cx="78" cy="48" r="7" fill="#1b1f24"/><path d="M32 66q28 34 56 0z" fill="#1b1f24"/><path d="M42 76q18 12 36 0" fill="#e86a5a"/>', '#ffd36b'),
    sad: S('<circle cx="42" cy="50" r="7" fill="#1b1f24"/><circle cx="78" cy="50" r="7" fill="#1b1f24"/><path d="M38 86q22-20 44 0" fill="none" stroke="#1b1f24" stroke-width="8" stroke-linecap="round"/><path d="M80 60q6 12 0 16q-6-4 0-16z" fill="#5aa9e6"/>', '#9fc3e8'),
    phone: S('<rect x="38" y="22" width="44" height="76" rx="9" fill="#2b313a" stroke="#1b1f24" stroke-width="5"/><rect x="44" y="32" width="32" height="50" rx="3" fill="#7fd6c4"/><circle cx="54" cy="52" r="4" fill="#1b1f24"/><circle cx="66" cy="52" r="4" fill="#1b1f24"/><path d="M52 62q8 7 16 0" fill="none" stroke="#1b1f24" stroke-width="4" stroke-linecap="round"/>', '#e07a3c'),
    fix: S('<path d="M78 26a18 18 0 0 0-22 24L28 78a8 8 0 0 0 12 12l28-28a18 18 0 0 0 24-22l-11 11-10-3-3-10z" fill="#d7dde3" stroke="#1b1f24" stroke-width="5" stroke-linejoin="round"/>', '#5c8fd6'),
    win: S('<path d="M38 26h44v22a22 22 0 0 1-44 0z" fill="#f2c14e" stroke="#1b1f24" stroke-width="5"/><path d="M60 70v14M44 96h32M50 84h20v12H50z" fill="#f2c14e" stroke="#1b1f24" stroke-width="5" stroke-linejoin="round"/><path d="M38 32H26c0 12 6 18 14 19M82 32h12c0 12-6 18-14 19" fill="none" stroke="#1b1f24" stroke-width="5"/>', '#a77bd6'),
    zzz: S('<text x="34" y="80" font-family="Segoe UI,Arial" font-weight="900" font-size="40" fill="#1b1f24">z</text><text x="58" y="64" font-family="Segoe UI,Arial" font-weight="900" font-size="30" fill="#1b1f24">z</text><text x="78" y="48" font-family="Segoe UI,Arial" font-weight="900" font-size="22" fill="#1b1f24">z</text>', '#b9c4cf'),
    go: S('<path d="M60 20c18 14 24 34 18 56H42c-6-22 0-42 18-56z" fill="#eef1f4" stroke="#1b1f24" stroke-width="5"/><circle cx="60" cy="50" r="8" fill="#5aa9e6" stroke="#1b1f24" stroke-width="4"/><path d="M44 76l-10 16h14M76 76l10 16H72M52 82h16l-8 18z" fill="#e8613c" stroke="#1b1f24" stroke-width="4" stroke-linejoin="round"/>', '#3d4b5c'),
    hi: S('<path d="M46 92V50a7 7 0 0 1 14 0v-14a7 7 0 0 1 14 0v8a7 7 0 0 1 14 0v34c0 12-10 20-24 20h-4c-8 0-14-6-14-6z" fill="#f4c7a1" stroke="#1b1f24" stroke-width="5" stroke-linejoin="round"/><path d="M30 34l8 6M26 50h10M32 22l6 10" stroke="#1b1f24" stroke-width="5" stroke-linecap="round"/>', '#7fd18b'),
    help: S('<text x="60" y="86" text-anchor="middle" font-family="Segoe UI,Arial" font-weight="900" font-size="72" fill="#1b1f24">?</text>', '#e86a5a'),
    love: S('<path d="M60 92S26 70 26 46a16 16 0 0 1 34-6 16 16 0 0 1 34 6c0 24-34 46-34 46z" fill="#e8613c" stroke="#1b1f24" stroke-width="5" stroke-linejoin="round"/>', '#ffd1dc')
  };
  // реакции: свои значки
  const RX = { like: ['thumb', '#57a7e0'], love: ['heart', '#e8613c'], fun: ['smile', '#f2c14e'], wow: ['star', '#a77bd6'], ok: ['check', '#5fb67a'] };
  const RXI = {
    thumb: '<path d="M7 11v9H4v-9zM7 11l4-7c1.5 0 2.5 1 2.2 2.6L12.6 10H18a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7"/>',
    heart: '<path d="M12 19.5S4 14.8 4 9.3A4 4 0 0 1 12 7.7a4 4 0 0 1 8 1.6c0 5.5-8 10.2-8 10.2z"/>',
    smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.3 13.5c1.8 2.6 5.6 2.6 7.4 0M9 9.5h.01M15 9.5h.01"/>',
    star: '<path d="m12 4 2.4 5 5.4.7-4 3.7 1 5.4L12 16.2 7.2 18.8l1-5.4-4-3.7 5.4-.7z"/>',
    check: '<path d="m5 12.5 4.3 4.3L19 7"/>'
  };
  const rxIcon = k => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${RXI[RX[k][0]]}</svg>`;

  // ---------- содержимое сообщения ----------
  function fill(p, m) {
    const x = X(), body = m.body || '';
    if (window.C33 && C33.fill(p, m)) return;
    let r = /^sticker:([a-z]+)$/.exec(body);
    if (r && STK[r[1]]) { p.innerHTML = `<span class="stk">${STK[r[1]]}</span>`; p.parentNode.classList.add('stkm'); return; }
    r = /^img:(https:\/\/\S+)$/.exec(body);
    if (r && r[1].startsWith(x.SB_URL + '/storage/v1/object/public/hub-chat/')) { const i = document.createElement('img'); i.className = 'cimg'; i.src = r[1]; i.alt = ''; i.loading = 'lazy'; i.onclick = () => hub.open(r[1]); p.innerHTML = ''; p.append(i); p.parentNode.classList.add('imgm'); return; }
    if (window.C33) C33.text(p, body); else p.textContent = body;
  }

  // ---------- реакции ----------
  async function reacts(kind, list, root) {
    const x = X(); if (!list.length || !x.me) return;
    const ids = list.map(m => m.id).filter(Boolean);
    const r = await x.sb.from('hub_reactions').select('*').eq('kind', kind).in('msg_id', ids);
    const by = {}; (r.data || []).forEach(z => { (by[z.msg_id] = by[z.msg_id] || []).push(z); });
    root.querySelectorAll('[data-mid]').forEach(el => drawRx(el, kind, +el.dataset.mid, by[el.dataset.mid] || []));
  }
  function drawRx(el, kind, id, rows) {
    const x = X();
    let bar = el.querySelector('.rxs'); if (bar) bar.remove();
    bar = C.el('div', 'rxs');
    const cnt = {}; rows.forEach(z => { cnt[z.code] = cnt[z.code] || { n: 0, mine: false }; cnt[z.code].n++; if (z.user_id === x.me.id) cnt[z.code].mine = true; });
    Object.entries(cnt).forEach(([k, v]) => { if (!RX[k]) return; const b = C.el('button', 'rx' + (v.mine ? ' mine' : ''), `${rxIcon(k)}<b>${v.n}</b>`); b.style.setProperty('--c', RX[k][1]); b.onclick = () => toggleRx(el, kind, id, k, rows); bar.append(b); });
    const add = C.el('button', 'rx add', rxIcon('like').replace('class="i"', 'class="i"')); add.title = t2('Реакция', 'React');
    add.onclick = e => {
      e.stopPropagation();
      const pk = C.el('div', 'rxpick');
      Object.keys(RX).forEach(k => { const b = C.el('button', '', rxIcon(k)); b.style.color = RX[k][1]; b.onclick = () => { pk.remove(); toggleRx(el, kind, id, k, rows); }; pk.append(b); });
      bar.append(pk); setTimeout(() => document.addEventListener('click', function f(ev) { if (!pk.contains(ev.target)) { pk.remove(); document.removeEventListener('click', f); } }), 0);
    };
    bar.append(add);
    el.append(bar);
  }
  async function toggleRx(el, kind, id, code, rows) {
    const x = X(), sb = x.sb, mine = rows.find(z => z.user_id === x.me.id && z.code === code);
    const r = mine ? await sb.from('hub_reactions').delete().match({ kind, msg_id: id, user_id: x.me.id, code }) : await sb.from('hub_reactions').insert({ kind, msg_id: id, code });
    if (r.error) { C.toast(sqlErr(r.error) ? SQL3() : r.error.message); return; }
    if (!mine) { x.unlock('react1'); window.ECO && ECO.ev('react'); }
    const q = await sb.from('hub_reactions').select('*').eq('kind', kind).eq('msg_id', id);
    drawRx(el, kind, id, q.data || []);
  }

  // ---------- панель ввода: стикеры и картинки ----------
  function composer(bar, send) {
    const sk = C.el('button', 'btn sq ghost', ICON('star')); sk.title = t2('Стикеры', 'Stickers');
    sk.onclick = e => {
      e.stopPropagation();
      const pk = C.el('div', 'stkpick');
      Object.keys(STK).forEach(k => { const b = C.el('button', '', STK[k]); b.onclick = () => { pk.remove(); send('sticker:' + k); X().unlock('sticker1'); window.ECO && ECO.ev('sticker'); }; pk.append(b); });
      bar.append(pk); setTimeout(() => document.addEventListener('click', function f(ev) { if (!pk.contains(ev.target)) { pk.remove(); document.removeEventListener('click', f); } }), 0);
    };
    const im = C.el('button', 'btn sq ghost', ICON('image')); im.title = t2('Картинка', 'Image');
    im.onclick = () => pickImage(url => send('img:' + url));
    bar.prepend(sk, im);
    // вставка картинки из буфера
    const ta = bar.querySelector('textarea');
    if (ta) ta.addEventListener('paste', e => { const f = [...(e.clipboardData.files || [])].find(f => /^image\//.test(f.type)); if (f) { e.preventDefault(); uploadImage(f).then(u => u && send('img:' + u)); } });
  }
  function pickImage(done) {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/png,image/jpeg,image/webp,image/gif';
    i.onchange = async () => { const f = i.files[0]; if (f) { const u = await uploadImage(f); if (u) done(u); } };
    i.click();
  }
  async function uploadImage(f) {
    const x = X();
    if (f.size > 5 * 1024 * 1024) { C.toast(t2('Картинка больше 5 МБ', 'Image is over 5 MB')); return null; }
    let blob = f, type = f.type;
    if (type !== 'image/gif') {
      const bmp = await createImageBitmap(f); const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
      blob = await new Promise(r => c.toBlob(r, 'image/webp', .88)); type = 'image/webp';
    }
    const path = `${x.me.id}/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    const u = await x.sb.storage.from('hub-chat').upload(path, blob, { contentType: type });
    if (u.error) { C.toast(/not found|bucket/i.test(u.error.message) ? SQL3() : u.error.message); return null; }
    x.unlock('img1');
    return x.sb.storage.from('hub-chat').getPublicUrl(path).data.publicUrl;
  }

  // ---------- блокировка и жалоба ----------
  async function loadBlocks() {
    const x = X(); if (!x.me) return;
    const r = await x.sb.from('hub_blocks').select('b').eq('a', x.me.id);
    blocks = new Set((r.data || []).map(z => z.b));
  }
  function userMenu(btn, id) {
    const x = X();
    const menu = C.el('div', 'invmenu umenu');
    const add = (txt, fn, cls = '') => { const b = C.el('button', cls, txt); b.onclick = () => { menu.remove(); fn(); }; menu.append(b); };
    add(t2('Открыть профиль', 'Open profile'), () => C.go({ v: 'u', id }));
    if (blocks.has(id)) add(t2('Разблокировать', 'Unblock'), async () => { await x.sb.from('hub_blocks').delete().match({ a: x.me.id, b: id }); blocks.delete(id); C.toast(t2('Разблокирован', 'Unblocked')); C.refresh(); });
    else add(t2('Заблокировать', 'Block'), async () => { if (!confirm(t2('Заблокировать? Его сообщения перестанут приходить.', 'Block? Their messages will stop coming.'))) return; const r = await x.sb.from('hub_blocks').insert({ b: id }); if (r.error) { C.toast(sqlErr(r.error) ? SQL3() : r.error.message); return; } blocks.add(id); C.toast(t2('Заблокирован', 'Blocked')); C.refresh(); }, 'danger');
    if (window.C33) add(C33.muted(id) ? t2('Включить звук чата', 'Unmute chat') : t2('Без звука', 'Mute chat'), () => C33.toggleMute(id));
    add(t2('Пожаловаться', 'Report'), () => report(id), 'danger');
    btn.after(menu); setTimeout(() => document.addEventListener('click', function f(e) { if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', f); } }), 0);
  }
  function report(id) {
    const x = X(), m = C.el('div', 'modal'), box = C.el('div', 'auth');
    box.innerHTML = `<h2>${t2('Жалоба', 'Report')}</h2><p class="sub">${t2('Опиши, что случилось. Жалобу прочитает автор Hub.', 'Describe what happened. The Hub author will read it.')}</p>`;
    const ta = C.el('textarea', 'rep'); ta.maxLength = 2000; box.append(ta);
    const row = C.el('div', 'row'), ok = C.el('button', 'btn main', t2('Отправить', 'Send')), no = C.el('button', 'btn ghost', t2('Отмена', 'Cancel'));
    no.onclick = () => m.remove();
    ok.onclick = async () => { const v = ta.value.trim(); if (!v) return; const r = await x.sb.from('hub_reports').insert({ target: id, kind: 'user', body: v }); if (r.error) { C.toast(sqlErr(r.error) ? SQL3() : r.error.message); return; } m.remove(); C.toast(t2('Жалоба отправлена', 'Report sent')); };
    row.append(ok, no); box.append(row); m.append(box); m.onclick = e => { if (e.target === m) m.remove(); }; document.body.append(m); ta.focus();
  }

  // ---------- группы ----------
  async function loadGroups() {
    const x = X(); if (!x.me) return;
    const r = await x.sb.from('hub_groups').select('*').order('created_at');
    if (r.error) { groups = null; return; }
    groups = r.data || [];
    if (groups.length) {
      const m = await x.sb.from('hub_group_members').select('*').in('group_id', groups.map(g => g.id));
      groups.forEach(g => { g.members = (m.data || []).filter(z => z.group_id === g.id).map(z => z.user_id); });
      const miss = [...new Set(groups.flatMap(g => g.members))].filter(i => !x.profiles[i]);
      if (miss.length) { const q = await x.sb.from('hub_profiles').select('*').in('id', miss); (q.data || []).forEach(p => x.profiles[p.id] = p); }
    }
  }
  function groupSection(left, cur) {
    const x = X();
    const cap = C.el('div', 'cap capr', `<span>${t2('Группы', 'Groups')}</span>`);
    const nb = C.el('button', 'mini', ICON('plus')); nb.title = t2('Новая группа', 'New group'); nb.onclick = newGroup; if (window.C33) cap.append(C33.joinBtn()); cap.append(nb);
    left.append(cap);
    if (groups === null) { left.append(C.el('p', 'fine', SQL3())); return; }
    if (!groups.length) left.append(C.el('p', 'fine', t2('Собери друзей в общий чат с голосовым каналом.', 'Gather friends in a shared chat with a voice channel.')));
    groups.forEach(g => {
      const inVc = vc && vc.gid === g.id;
      const r = C.el('div', 'fr grp' + (cur === 'g:' + g.id ? ' on' : ''), `<span class="ava gava" style="--av:#3d4b5c">${E((g.name || '?')[0].toUpperCase())}</span><span><b>${E(g.name)}</b><small>${g.members ? g.members.length : 1} ${t2('уч.', 'members')}${inVc ? ' · ' + t2('ты в голосовом', 'you are in voice') : ''}</small></span>${gunread[g.id] ? `<em>${gunread[g.id]}</em>` : ''}`);
      r.onclick = () => { delete gunread[g.id]; x.setChat('g:' + g.id); C.refresh(); C.rail(); };
      left.append(r);
    });
  }
  function newGroup() {
    const x = X(), m = C.el('div', 'modal'), box = C.el('div', 'auth');
    box.innerHTML = `<h2>${t2('Новая группа', 'New group')}</h2>`;
    const nm = x.input('text', t2('Название', 'Name')); nm.maxLength = 40; box.append(x.field(t2('Название', 'Name'), nm));
    box.append(C.el('div', 'cz-cap', t2('Кого позвать', 'Who to add')));
    const pick = C.el('div', 'gpick'), sel = new Set();
    x.friends.filter(f => f.status === 'accepted').forEach(f => { const p = x.profiles[f.id] || { nick: '…' }; const b = C.el('button', '', `${x.avatarHTML(p)}<span>${E(p.nick)}</span>`); b.onclick = () => { if (sel.has(f.id)) sel.delete(f.id); else sel.add(f.id); b.classList.toggle('on'); }; pick.append(b); });
    if (!pick.children.length) pick.append(C.el('p', 'fine', t2('Сначала добавь друзей.', 'Add friends first.')));
    box.append(pick);
    const msg = C.el('p', 'msg'), row = C.el('div', 'row'), ok = C.el('button', 'btn main', t2('Создать', 'Create')), no = C.el('button', 'btn ghost', t2('Отмена', 'Cancel'));
    no.onclick = () => m.remove();
    ok.onclick = async () => {
      const name = nm.value.trim(); if (!name) { msg.textContent = t2('Нужно название', 'Name is required'); return; }
      const r = await x.sb.from('hub_groups').insert({ name }).select().single();
      if (r.error) { msg.textContent = sqlErr(r.error) ? SQL3() : r.error.message; return; }
      await x.sb.from('hub_group_members').insert([x.me.id, ...sel].map(u => ({ group_id: r.data.id, user_id: u })));
      x.unlock('group1'); m.remove(); await loadGroups(); x.setChat('g:' + r.data.id); C.refresh();
    };
    row.append(ok, no); box.append(row, msg); m.append(box); m.onclick = e => { if (e.target === m) m.remove(); }; document.body.append(m); nm.focus();
  }
  async function drawGroup(box, gid) {
    const x = X(), g = (groups || []).find(z => z.id === gid);
    if (!g) { box.innerHTML = `<div class="cempty">${t2('Группа не найдена', 'Group not found')}</div>`; return; }
    if (!gmsgs[gid]) { const r = await x.sb.from('hub_group_messages').select('*').eq('group_id', gid).order('created_at', { ascending: false }).limit(200); gmsgs[gid] = (r.data || []).reverse(); }
    if (window.C33) C33.groupTyping(gid);
    const names = (g.members || []).map(i => (x.profiles[i] || {}).nick).filter(Boolean).join(', ');
    box.innerHTML = `<div class="chead"><span class="ava gava" style="--av:#3d4b5c">${E(g.name[0].toUpperCase())}</span><span><b>${E(g.name)}</b><small>${E(names)}</small></span></div><div class="vcbar"></div><div class="cmsgs"></div><div class="cin2"></div>`;
    const head = box.querySelector('.chead');
    const vb = C.el('button', 'btn sq' + (vc && vc.gid === gid ? ' main' : ''), ICON('mic')); vb.title = vc && vc.gid === gid ? t2('Выйти из голосового', 'Leave voice') : t2('Голосовой канал', 'Voice channel');
    vb.onclick = () => (vc && vc.gid === gid ? leaveVoice() : joinVoice(gid));
    const ab = C.el('button', 'btn sq', ICON('plus')); ab.title = t2('Добавить участника', 'Add member');
    ab.onclick = () => addMember(g, ab);
    const lv = C.el('button', 'btn sq ghost', ICON('close')); lv.title = g.owner === x.me.id ? t2('Удалить группу', 'Delete group') : t2('Выйти из группы', 'Leave group');
    lv.onclick = async () => {
      if (!confirm(g.owner === x.me.id ? t2('Удалить группу для всех?', 'Delete the group for everyone?') : t2('Выйти из группы?', 'Leave the group?'))) return;
      if (g.owner === x.me.id) await x.sb.from('hub_groups').delete().eq('id', gid); else await x.sb.from('hub_group_members').delete().match({ group_id: gid, user_id: x.me.id });
      if (vc && vc.gid === gid) leaveVoice();
      x.setChat(null); await loadGroups(); C.refresh();
    };
    head.append(vb); if (g.owner === x.me.id) head.append(ab); if (window.C33 && g.owner === x.me.id) head.append(C33.inviteBtn(g)); head.append(lv);
    if (window.C33) vb.before(C33.searchBtn(head, () => box.querySelector('.cmsgs')));
    const chan = window.C33 ? C33.channelBar(box, g, () => drawGroup(box, gid)) : 'general';
    drawVcBar(box.querySelector('.vcbar'), gid);
    const ms = box.querySelector('.cmsgs');
    const list = gmsgs[gid].filter(m => !blocks.has(m.from_id) && (!window.C33 || C33.chanOf(m) === chan));
    let lastDay = '', lastFrom = '';
    list.forEach(m => {
      const d = new Date(m.created_at), day = d.toLocaleDateString(C.L() ? 'en-GB' : 'ru-RU');
      if (day !== lastDay) { ms.append(C.el('div', 'cday', day)); lastDay = day; lastFrom = ''; }
      const mine = m.from_id === x.me.id, p = x.profiles[m.from_id] || { nick: '…' };
      if (!mine && m.from_id !== lastFrom) { const n = C.el('div', 'gfrom', `${x.avatarHTML(p)}<b>${E(p.nick)}</b>`); n.onclick = () => C.go({ v: 'u', id: m.from_id }); ms.append(n); }
      lastFrom = m.from_id;
      const b = C.el('div', 'msg2 ' + (mine ? 'mine' : ''), `<p></p><small>${d.toLocaleTimeString(C.L() ? 'en-GB' : 'ru-RU', { hour: '2-digit', minute: '2-digit' })}</small>`);
      b.dataset.mid = m.id; fill(b.querySelector('p'), m); ms.append(b);
    });
    if (!list.length) ms.append(C.el('div', 'cempty', t2('Сообщений пока нет.', 'No messages yet.')));
    const o33 = { kind: 'grp', gid, list: gmsgs[gid], owner: g.owner === x.me.id, reload: () => drawGroup(box, gid) };
    if (window.C33) C33.decorate(ms, o33);
    ms.scrollTop = ms.scrollHeight;
    reacts('grp', list, ms).then(() => { ms.scrollTop = ms.scrollHeight; });
    const inp = C.el('textarea'); inp.rows = 1; inp.placeholder = chan !== 'general' ? '# ' + chan : t2('Сообщение в группу…', 'Message the group…'); inp.maxLength = 2000;
    const send = C.el('button', 'btn main sq', ICON('send'));
    const go = async body => {
      body = (body || '').trim(); if (!body) return;
      const r = await x.sb.from('hub_group_messages').insert({ group_id: gid, body, ...(chan !== 'general' ? { channel: chan } : {}), ...(window.C33 ? C33.takeReply('grp') : {}) }).select().single();
      if (r.error) { sfx.err(); C.toast(r.error.message); return; }
      if (!gmsgs[gid].some(z => z.id === r.data.id)) gmsgs[gid].push(r.data);
      x.countSent(); drawGroup(box, gid).then(() => { const n = box.querySelector('textarea'); n && n.focus(); });
    };
    send.onclick = () => { const v = inp.value; inp.value = ''; go(v); };
    inp.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send.click(); } };
    const bar = box.querySelector('.cin2'); bar.append(inp, send); composer(bar, go);
    if (window.C33) C33.composer(bar, go, o33);
  }
  function addMember(g, btn) {
    const x = X(), menu = C.el('div', 'invmenu');
    const cand = x.friends.filter(f => f.status === 'accepted' && !(g.members || []).includes(f.id));
    if (!cand.length) menu.append(C.el('p', 'fine', t2('Все друзья уже здесь', 'All friends are already here')));
    cand.forEach(f => { const p = x.profiles[f.id] || { nick: '…' }; const b = C.el('button', '', `${x.avatarHTML(p)}${E(p.nick)}`); b.onclick = async () => { menu.remove(); await x.sb.from('hub_group_members').insert({ group_id: g.id, user_id: f.id }); await loadGroups(); C.refresh(); }; menu.append(b); });
    btn.after(menu); setTimeout(() => document.addEventListener('click', function f(e) { if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', f); } }), 0);
  }

  // ---------- голосовой канал группы (каждый с каждым, до 6 человек) ----------
  const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] };
  async function joinVoice(gid) {
    const x = X();
    if (vc) leaveVoice();
    let stream;
    try { stream = await (window.C33 ? C33.mic() : navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })); }
    catch { C.toast(t2('Нет доступа к микрофону', 'No microphone access')); return; }
    vc = { gid, stream, peers: {}, members: {}, muted: false, spk: {} };
    if (window.C33) { vc.offMeter = C33.meter(stream, v => speak(x.me.id, v)); vc.offPtt = C33.ptt(stream, on => { vc && (vc.ptt = on); redrawVc(); }); }
    const ch = x.sb.channel('hub-vc-' + gid, { config: { presence: { key: x.me.id }, broadcast: { self: false } } });
    vc.ch = ch;
    ch.on('presence', { event: 'sync' }, () => {
      const st = ch.presenceState(); vc.members = {};
      for (const k in st) vc.members[k] = st[k][0] || {};
      // новые участники: соединяется тот, у кого id меньше
      for (const k in vc.members) if (k !== x.me.id && !vc.peers[k] && x.me.id < k) callPeer(k);
      for (const k in vc.peers) if (!vc.members[k]) dropPeer(k);
      redrawVc();
    });
    ch.on('broadcast', { event: 'sig' }, ({ payload: m }) => { if (m.to === x.me.id) onSig(m); });
    ch.subscribe(s => { if (s === 'SUBSCRIBED') ch.track({ nick: x.prof.nick, muted: false }); });
    x.unlock('voice1'); sfx.done(); redrawVc();
  }
  function peer(id) {
    const x = X(), pc = new RTCPeerConnection(window.C33 ? C33.ice() : ICE);
    const a = new Audio(); a.autoplay = true;
    vc.peers[id] = { pc, a, ice: [] };
    vc.stream.getTracks().forEach(t => pc.addTrack(t, vc.stream));
    pc.onicecandidate = e => { if (e.candidate) sig(id, { kind: 'ice', c: e.candidate }); };
    pc.ontrack = e => { a.srcObject = e.streams[0]; if (window.C33) { C33.sink(a); a.volume = C33.vol(id); vc.peers[id] && (vc.peers[id].offMeter = C33.meter(e.streams[0], v => speak(id, v))); } a.play().catch(() => {}); };
    pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) dropPeer(id); redrawVc(); };
    return vc.peers[id];
  }
  function sig(to, p) { if (vc && vc.ch) vc.ch.send({ type: 'broadcast', event: 'sig', payload: { ...p, to, from: X().me.id } }); }
  async function callPeer(id) { const p = peer(id); const o = await p.pc.createOffer(); await p.pc.setLocalDescription(o); sig(id, { kind: 'offer', sdp: o }); }
  async function onSig(m) {
    if (!vc) return;
    if (m.kind === 'offer') { const p = vc.peers[m.from] || peer(m.from); await p.pc.setRemoteDescription(m.sdp); for (const c of p.ice) p.pc.addIceCandidate(c).catch(() => {}); const a = await p.pc.createAnswer(); await p.pc.setLocalDescription(a); sig(m.from, { kind: 'answer', sdp: a }); }
    const p = vc.peers[m.from]; if (!p) return;
    if (m.kind === 'answer') { await p.pc.setRemoteDescription(m.sdp); for (const c of p.ice) p.pc.addIceCandidate(c).catch(() => {}); }
    if (m.kind === 'ice') { if (p.pc.remoteDescription) p.pc.addIceCandidate(m.c).catch(() => {}); else p.ice.push(m.c); }
  }
  function dropPeer(id) { const p = vc && vc.peers[id]; if (!p) return; p.offMeter && p.offMeter(); try { p.pc.close(); } catch {} p.a.srcObject = null; delete vc.peers[id]; }
  function leaveVoice() {
    if (!vc) return;
    Object.keys(vc.peers).forEach(dropPeer);
    vc.offMeter && vc.offMeter(); vc.offPtt && vc.offPtt();
    try { vc.stream.getTracks().forEach(t => t.stop()); } catch {}
    try { X().sb.removeChannel(vc.ch); } catch {}
    vc = null; sfx.toggle(); redrawVc(); if (C.cur().v === 'friends') C.refresh();
  }
  function toggleMute() { if (!vc) return; vc.muted = !vc.muted; vc.stream.getAudioTracks().forEach(t => t.enabled = !vc.muted); vc.ch.track({ nick: X().prof.nick, muted: vc.muted }); redrawVc(); }
  function drawVcBar(el, gid) {
    if (!el) return; el.innerHTML = '';
    if (!vc || vc.gid !== gid) { el.hidden = true; return; }
    el.hidden = false;
    const x = X();
    el.append(C.el('span', 'vcl', `${ICON('mic')}${t2('Голосовой канал', 'Voice channel')}`));
    Object.entries(vc.members).forEach(([id, m]) => { const p = x.profiles[id] || { nick: m.nick || '…' }; const pr = vc.peers[id]; const st = id === x.me.id ? '' : pr && pr.pc.connectionState === 'connected' ? ' ok' : ' wait'; const it = C.el('span', 'vcm' + st + (m.muted ? ' muted' : ''), `${x.avatarHTML(p)}${E(p.nick || m.nick)}`); it.dataset.uid = id;
      if (window.C33 && id !== x.me.id) { it.title = t2('Громкость: колесо мыши', 'Volume: mouse wheel'); it.onwheel = e => { e.preventDefault(); const v = Math.max(0, Math.min(1, C33.vol(id) + (e.deltaY < 0 ? .1 : -.1))); C33.setVol(id, Math.round(v * 10) / 10); if (pr) pr.a.volume = v; C.toast((p.nick || m.nick) + ': ' + Math.round(v * 100) + '%'); }; }
      el.append(it); });
    if (vc.ptt === false) el.append(C.el('small', 'ptt33', t2('рация: держи ', 'push to talk: hold ') + ((JSON.parse(localStorage.getItem('hubChat33') || '{}').pttKey || 'KeyV').replace(/^Key|^Digit/, ''))));
    const mu = C.el('button', 'btn sq' + (vc.muted ? '' : ''), ICON('mic')); mu.title = vc.muted ? t2('Включить микрофон', 'Unmute') : t2('Выключить микрофон', 'Mute'); if (vc.muted) mu.classList.add('off'); mu.onclick = toggleMute;
    const lv = C.el('button', 'btn sq danger', ICON('close')); lv.title = t2('Выйти', 'Leave'); lv.onclick = leaveVoice;
    el.append(C.el('i', 'grow'), mu, lv);
  }
  function speak(id, v) { if (!vc) return; const on = v > .08 && !(id === X().me.id && (vc.muted || vc.ptt === false)); if (!!vc.spk[id] === on) return; vc.spk[id] = on; const e = document.querySelector(`#chat .vcm[data-uid="${id}"]`); e && e.classList.toggle('spk', on); }
  function redrawVc() { const el = document.querySelector('#chat .vcbar'); const x = X(); if (el && x.getChat() && String(x.getChat()).startsWith('g:')) drawVcBar(el, +String(x.getChat()).slice(2)); }

  // ---------- все игроки ----------
  function players() {
    const x = X(), w = C.el('div', 'fade lb');
    w.append(C.el('div', 'h-sec', `<h2 style="font-size:30px">${t2('Все игроки', 'All players')}</h2>`));
    const q = x.input('text', t2('Поиск по нику', 'Search by nickname')); q.className = 'psearch'; w.append(q);
    const list = C.el('div', 'lbl'); w.append(list);
    const load = async () => {
      let rq = x.sb.from('hub_profiles').select('*').order('last_seen', { ascending: false, nullsFirst: false }).limit(100);
      if (q.value.trim()) rq = rq.ilike('nick', '%' + q.value.trim().replace(/[%_]/g, '') + '%');
      const r = await rq; list.innerHTML = '';
      (r.data || []).forEach(p => {
        x.profiles[p.id] = x.profiles[p.id] || p;
        const on = x.online[p.id], f = x.friends.find(z => z.id === p.id), me = x.me && p.id === x.me.id;
        const it = C.el('div', 'lbr', `<em><i class="pdot ${on ? (on.playing ? 'play' : 'on') : ''}"></i></em>${x.avatarHTML(p)}<div><b>${E(p.nick)}</b><small>${E(on && on.playing ? t2('играет в ', 'playing ') + on.playing : p.status || (on ? t2('в сети', 'online') : ''))}</small></div><span>${t2('ур. ', 'lv ')}${x.level(p.xp || 0)}</span>`);
        it.onclick = () => C.go({ v: 'u', id: p.id });
        if (!me && !f && x.me && x.prof) { const b = C.el('button', 'btn sq', ICON('plus')); b.title = t2('Добавить в друзья', 'Add friend'); b.onclick = async e => { e.stopPropagation(); const r = await x.sb.from('hub_friends').insert({ b: p.id }); C.toast(r.error ? r.error.message : t2('Заявка отправлена', 'Request sent')); await x.loadFriends(); b.remove(); }; it.append(b); }
        list.append(it);
      });
      if (!list.children.length) list.append(C.el('div', 'empty', t2('Никого не нашёл', 'Nobody found')));
    };
    let tm; q.oninput = () => { clearTimeout(tm); tm = setTimeout(load, 300); };
    load();
    return w;
  }

  // ---------- «друг запустил игру» ----------
  function presence(prev, now) {
    const x = X();
    for (const id in now) {
      const was = prev[id] && prev[id].playing, is = now[id] && now[id].playing;
      if (is && is !== was && x.friends.some(f => f.id === id && f.status === 'accepted')) {
        const p = x.profiles[id] || { nick: now[id].nick || '…' };
        C.toast(`${p.nick} ${t2('запустил', 'started')} ${is}`);
        if (x.notifyGames()) hub.notify(p.nick, t2('Запустил ', 'Started ') + is);
      }
    }
  }

  // ---------- реалтайм групп ----------
  function start() {
    const x = X();
    loadBlocks(); loadGroups().then(() => { if (C.cur().v === 'friends') C.refresh(); });
    if (gch) try { x.sb.removeChannel(gch); } catch {}
    gch = x.sb.channel('hub-grp-' + x.me.id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'hub_group_messages' }, ({ new: m }) => {
        if (m.from_id === x.me.id || blocks.has(m.from_id)) return;
        if (gmsgs[m.group_id] && !gmsgs[m.group_id].some(z => z.id === m.id)) gmsgs[m.group_id].push(m);
        const open = x.getChat() === 'g:' + m.group_id && C.cur().v === 'friends';
        if (open) { const box = document.getElementById('chat'); box && drawGroup(box, m.group_id); }
        else { gunread[m.group_id] = (gunread[m.group_id] || 0) + 1; C.rail(); }
        if (window.C33 && C33.quiet('g:' + m.group_id)) return;
        sfx.msg();
        const g = (groups || []).find(z => z.id === m.group_id), p = x.profiles[m.from_id];
        if (!open) { C.toast(`${g ? g.name : ''} · ${p ? p.nick : '…'}: ${m.body.startsWith('sticker:') ? t2('стикер', 'sticker') : m.body.startsWith('img:') ? t2('картинка', 'image') : m.body.slice(0, 80)}`); hub.notify(g ? g.name : 'Miron Hub', (p ? p.nick + ': ' : '') + m.body.slice(0, 120)); }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'hub_group_messages' }, ({ new: m }) => { const l = gmsgs[m.group_id], z = l && l.find(q => q.id === m.id); if (z) { Object.assign(z, m); redrawGroup(m.group_id); } })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'hub_group_messages' }, ({ old: m }) => { for (const k in gmsgs) { const i = gmsgs[k].findIndex(q => q.id === m.id); if (i >= 0) { gmsgs[k].splice(i, 1); redrawGroup(+k); } } })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'hub_groups' }, ({ new: g }) => { const z = (groups || []).find(q => q.id === g.id); if (z) { Object.assign(z, g); redrawGroup(g.id); } })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'hub_group_members' }, () => loadGroups().then(() => { if (C.cur().v === 'friends') C.refresh(); }))
      .subscribe();
  }
  function redrawGroup(gid) { const x = X(); if (x.getChat() === 'g:' + gid && C.cur().v === 'friends' && !document.querySelector('#chat textarea:focus,#chat .srch33')) { const box = document.getElementById('chat'); box && drawGroup(box, gid); } }
  function stop() { const x = X(); if (gch) try { x.sb.removeChannel(gch); } catch {} gch = null; leaveVoice(); groups = []; gmsgs = {}; gunread = {}; blocks = new Set(); }
  const unread = () => Object.values(gunread).reduce((a, b) => a + b, 0);

  window.SOC = { init(ctx) { C = ctx; }, _g: () => ({ groups, gmsgs }), reloadGroups: () => loadGroups(), fill, reacts, composer, userMenu, groupSection, drawGroup, players, presence, start, stop, unread, isBlocked: id => blocks.has(id), STK };
})();
