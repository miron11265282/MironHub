// Miron Hub 3.6 — сообщество: лента друзей, форум у каждой игры, мастерская модов с оценками и комментариями,
// голосования «что делать дальше», вики
(function () {
  let C = null, admin = null;
  const X = () => ACC._;
  const L = () => C.L();
  const t2 = (ru, en) => (L() ? en : ru);
  const E = s => C.escHTML(s == null ? '' : String(s));
  const MODS = 'https://rkoezslxozormipeyutc.supabase.co/storage/v1/object/public/hub-mods/';
  const sqlMiss = e => e && /relation|column|does not exist|schema cache|function|bucket/i.test(e.message || '');
  const SQLMSG = () => t2('Нужно обновить базу: выполни supabase/hub4.sql в Supabase → SQL Editor.', 'The database needs an update: run supabase/hub4.sql in Supabase → SQL Editor.');
  const WIKI = { phonelogy: 'https://miron11265282.github.io/PhoneLogy-Miron1126/wiki.html' };
  const when = d => { const s = (Date.now() - new Date(d)) / 1000; return s < 60 ? t2('только что', 'just now') : s < 3600 ? Math.floor(s / 60) + t2(' мин назад', ' min ago') : s < 86400 ? Math.floor(s / 3600) + t2(' ч назад', ' h ago') : new Date(d).toLocaleDateString(L() ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'short' }); };
  async function profs(ids) {
    const x = X(), miss = [...new Set(ids)].filter(i => i && !x.profiles[i]);
    if (miss.length) { const q = await x.sb.from('hub_profiles').select('*').in('id', miss); (q.data || []).forEach(p => x.profiles[p.id] = p); }
  }
  async function isAdmin() {
    const x = X(); if (!x.me || !x.sb) return false;
    if (admin !== null) return admin;
    const r = await x.sb.from('hub_admins').select('user_id').eq('user_id', x.me.id).maybeSingle();
    return admin = !!(r.data);
  }
  const needAcc = box => { const x = X(); if (x.me && x.prof) return false; box.append(C.el('p', 'fine', t2('Чтобы писать, войди в аккаунт Hub.', 'Sign in to Hub to write.'))); return true; };
  const stars = n => [1, 2, 3, 4, 5].map(i => `<i class="${i <= Math.round(n) ? 'on' : ''}">${ICON('star')}</i>`).join('');

  // ---------- лента друзей ----------
  async function feed(w) {
    const x = X(); if (!x.me || !x.prof) return;
    const ids = x.friends.filter(f => f.status === 'accepted').map(f => f.id); if (!ids.length) return;
    const box = C.el('section', 'feed36'); w.append(C.el('div', 'h-sec', `<span class="stamp">★</span><h2>${t2('Что делают друзья', 'Friends activity')}</h2>`), box);
    const [a, p] = await Promise.all([x.sb.from('hub_achievements').select('*').in('user_id', ids).order('at', { ascending: false }).limit(12), x.sb.from('hub_threads').select('id,game,user_id,title,created_at').in('user_id', ids).order('created_at', { ascending: false }).limit(5)]);
    await profs(ids);
    const rows = [...(a.data || []).map(z => ({ at: z.at, u: z.user_id, k: 'ach', v: z.ach })), ...(p.data || []).map(z => ({ at: z.created_at, u: z.user_id, k: 'thr', v: z }))].sort((q, r) => new Date(r.at) - new Date(q.at)).slice(0, 10);
    if (!rows.length) { box.parentNode && (box.previousSibling.remove(), box.remove()); return; }
    rows.forEach(r => {
      const pr = x.profiles[r.u] || { nick: '…' };
      let txt = '';
      if (r.k === 'ach') { const ac = x.A(r.v); if (!ac) return; txt = `${t2('получил достижение', 'earned')} <b>${E(L() ? ac[3] : ac[2])}</b>`; }
      else { const g = C.P(r.v.game); txt = `${t2('начал тему', 'started a thread')} <b>${E(r.v.title)}</b>${g ? ' · ' + E(g.name) : ''}`; }
      const it = C.el('div', 'fi36', `${x.avatarHTML(pr)}<div><b>${E(pr.nick)}</b> ${txt}<small>${when(r.at)}</small></div>`);
      it.onclick = () => (r.k === 'thr' ? C.go({ v: 'p', id: r.v.game, tab: 'forum' }) : C.go({ v: 'u', id: r.u }));
      box.append(it);
    });
  }

  // ---------- голосования ----------
  async function polls(w) {
    const x = X(); if (!x.sb) return;
    const r = await x.sb.from('hub_polls').select('*').order('created_at', { ascending: false }).limit(3);
    if (r.error || !(r.data || []).length) { if (await isAdmin()) w.append(adminBox()); return; }
    w.append(C.el('div', 'h-sec', `<span class="stamp">?</span><h2>${t2('Что делать дальше', 'What should we do next')}</h2>`));
    for (const p of r.data) w.append(await pollCard(p));
    if (await isAdmin()) w.append(adminBox());
  }
  async function pollCard(p) {
    const x = X(), box = C.el('section', 'eco-box poll36', `<h3>${E(p.q)}</h3>`);
    const v = await x.sb.from('hub_poll_votes').select('*').eq('poll_id', p.id);
    const rows = v.data || [], tot = rows.length, mine = x.me && rows.find(z => z.user_id === x.me.id);
    const closed = p.closes && new Date(p.closes) < new Date();
    p.options.forEach((o, i) => {
      const n = rows.filter(z => z.opt === i).length, pct = tot ? Math.round(n / tot * 100) : 0;
      const b = C.el('button', 'po36' + (mine && mine.opt === i ? ' mine' : ''), `<s style="width:${pct}%"></s><span>${E(o)}</span><em>${tot ? pct + '%' : ''}</em>`);
      b.disabled = !!closed || !x.me || !x.prof;
      b.onclick = async () => {
        const q = mine ? await x.sb.from('hub_poll_votes').update({ opt: i }).eq('poll_id', p.id).eq('user_id', x.me.id) : await x.sb.from('hub_poll_votes').insert({ poll_id: p.id, opt: i });
        if (q.error) { C.toast(sqlMiss(q.error) ? SQLMSG() : q.error.message); return; }
        x.unlock('vote1'); C.refresh();
      };
      box.append(b);
    });
    box.append(C.el('small', 'fine', `${tot} ${t2('голосов', 'votes')}${closed ? ' · ' + t2('закрыто', 'closed') : p.closes ? ' · ' + t2('до ', 'until ') + new Date(p.closes).toLocaleDateString(L() ? 'en-GB' : 'ru-RU') : ''}${!x.me ? ' · ' + t2('войди, чтобы голосовать', 'sign in to vote') : ''}`));
    return box;
  }
  function adminBox() {
    const x = X(), box = C.el('section', 'eco-box', `<h3>${t2('Новое голосование', 'New poll')}<em>${t2('видно только администратору', 'admin only')}</em></h3>`);
    const q = x.input('text', t2('Вопрос', 'Question')), o = x.input('text', t2('Варианты через « | »', 'Options separated by " | "')), d = x.input('number', t2('Дней', 'Days')); d.value = 7; d.min = 1;
    const b = C.el('button', 'btn main', t2('Создать', 'Create'));
    b.onclick = async () => { const opts = o.value.split('|').map(s => s.trim()).filter(Boolean); if (q.value.trim().length < 3 || opts.length < 2) { C.toast(t2('Нужен вопрос и два варианта', 'Need a question and two options')); return; } const r = await x.sb.from('hub_polls').insert({ q: q.value.trim(), options: opts.slice(0, 8), closes: new Date(Date.now() + (+d.value || 7) * 864e5).toISOString() }); if (r.error) C.toast(r.error.message); else C.refresh(); };
    const row = C.el('div', 'row34'); row.append(q, o, d, b); box.append(row); return box;
  }

  // ---------- форум ----------
  async function forum(box, game, tid) {
    const x = X();
    if (!x.sb) return;
    if (tid) return thread(box, game, tid);
    const head = C.el('div', 'h-sec', `<h2 style="font-size:22px">${t2('Обсуждения', 'Discussions')}</h2>`); box.append(head);
    const body = C.el('div', ''); box.append(body);
    const r = await x.sb.from('hub_threads').select('*').eq('game', game).order('pinned', { ascending: false }).order('last_at', { ascending: false }).limit(50);
    if (r.error) { body.append(C.el('p', 'fine', sqlMiss(r.error) ? SQLMSG() : E(r.error.message))); return; }
    await profs(r.data.map(z => z.user_id));
    if (x.me && x.prof) {
      const nb = C.el('button', 'btn main', `${ICON('plus')}<span>${t2('Новая тема', 'New thread')}</span>`);
      nb.onclick = () => newThread(game);
      head.append(nb);
    }
    if (!r.data.length) body.append(C.el('div', 'empty', t2('Здесь пока тихо. Начни первую тему: вопрос, совет или идея.', 'Quiet here so far. Start the first thread: a question, a tip or an idea.')));
    const cnt = await x.sb.from('hub_posts').select('thread_id').in('thread_id', r.data.map(z => z.id)).limit(1000);
    const n = {}; (cnt.data || []).forEach(z => n[z.thread_id] = (n[z.thread_id] || 0) + 1);
    r.data.forEach(z => {
      const p = x.profiles[z.user_id] || { nick: '…' };
      const it = C.el('div', 'th36' + (z.pinned ? ' pin' : ''), `${x.avatarHTML(p)}<div><b>${z.pinned ? `<em>${t2('закреплено', 'pinned')}</em> ` : ''}${E(z.title)}</b><small>${E(p.nick)} · ${when(z.created_at)}</small></div><span>${n[z.id] || 0}<small>${t2('ответов', 'replies')}</small></span>`);
      it.onclick = () => C.go({ v: 'p', id: game, tab: 'forum', tag: String(z.id) });
      body.append(it);
    });
  }
  function newThread(game) {
    const x = X(), md = C.el('div', 'modal'), box = C.el('div', 'auth');
    box.innerHTML = `<h2>${t2('Новая тема', 'New thread')}</h2>`;
    const ti = x.input('text', t2('Заголовок', 'Title')); ti.maxLength = 80;
    const ta = C.el('textarea', 'rep'); ta.maxLength = 2000; ta.placeholder = t2('Расскажи подробнее', 'Tell us more');
    box.append(x.field(t2('Заголовок', 'Title'), ti), ta);
    const row = C.el('div', 'row'), ok = C.el('button', 'btn main', t2('Опубликовать', 'Publish')), no = C.el('button', 'btn ghost', t2('Отмена', 'Cancel'));
    no.onclick = () => md.remove();
    ok.onclick = async () => {
      if (ti.value.trim().length < 3) { C.toast(t2('Заголовок слишком короткий', 'Title is too short')); return; }
      const r = await x.sb.from('hub_threads').insert({ game, title: ti.value.trim(), body: ta.value.trim() }).select().single();
      if (r.error) { C.toast(sqlMiss(r.error) ? SQLMSG() : /row-level/.test(r.error.message) ? t2('Не больше 5 тем в час', 'No more than 5 threads an hour') : r.error.message); return; }
      x.unlock('forum1'); md.remove(); C.go({ v: 'p', id: game, tab: 'forum', tag: String(r.data.id) });
    };
    row.append(ok, no); box.append(row); md.append(box); md.onclick = e => { if (e.target === md) md.remove(); }; document.body.append(md); ti.focus();
  }
  async function thread(box, game, id) {
    const x = X(), adm = await isAdmin();
    const back = C.el('button', 'btn ghost', t2('← Все темы', '← All threads')); back.onclick = () => C.go({ v: 'p', id: game, tab: 'forum' }); box.append(back);
    const [t, ps] = await Promise.all([x.sb.from('hub_threads').select('*').eq('id', id).maybeSingle(), x.sb.from('hub_posts').select('*').eq('thread_id', id).order('created_at').limit(200)]);
    if (!t.data) { box.append(C.el('div', 'empty', t2('Тема не найдена', 'Thread not found'))); return; }
    await profs([t.data.user_id, ...(ps.data || []).map(z => z.user_id)]);
    const post = (z, first) => {
      const p = x.profiles[z.user_id] || { nick: '…' };
      const d = C.el('div', 'po36p' + (first ? ' first' : ''), `${x.avatarHTML(p)}<div><div class="rh"><b>${E(p.nick)}</b><small>${when(z.created_at)}</small></div>${first ? `<h3>${E(t.data.title)}</h3>` : ''}<p></p></div>`);
      d.querySelector('p').textContent = z.body; d.querySelector('.ava').onclick = () => C.go({ v: 'u', id: z.user_id });
      if (x.me && (z.user_id === x.me.id || adm)) { const del = C.el('button', 'btn ghost sm', t2('Удалить', 'Delete')); del.onclick = async () => { if (!confirm(first ? t2('Удалить тему целиком?', 'Delete the whole thread?') : t2('Удалить ответ?', 'Delete the reply?'))) return; await x.sb.from(first ? 'hub_threads' : 'hub_posts').delete().eq('id', z.id); if (first) C.go({ v: 'p', id: game, tab: 'forum' }); else C.refresh(); }; d.lastChild.append(del); }
      if (first && adm) { const pn = C.el('button', 'btn ghost sm', t.data.pinned ? t2('Открепить', 'Unpin') : t2('Закрепить', 'Pin')); pn.onclick = async () => { await x.sb.from('hub_threads').update({ pinned: !t.data.pinned }).eq('id', id); C.refresh(); }; d.lastChild.append(pn); }
      return d;
    };
    box.append(post({ ...t.data, body: t.data.body || '' }, true));
    (ps.data || []).forEach(z => box.append(post(z)));
    if (x.me && x.prof) {
      const f = C.el('div', 'rform'), ta = C.el('textarea', 'rep'); ta.maxLength = 2000; ta.placeholder = t2('Твой ответ', 'Your reply');
      const ok = C.el('button', 'btn main', t2('Ответить', 'Reply'));
      ok.onclick = async () => { const v = ta.value.trim(); if (!v) return; ok.disabled = true; const r = await x.sb.from('hub_posts').insert({ thread_id: +id, body: v }); ok.disabled = false; if (r.error) { C.toast(sqlMiss(r.error) ? SQLMSG() : r.error.message); return; } x.unlock('forum_reply'); window.ECO && ECO.ev('react'); C.refresh(); };
      f.append(ta, ok); box.append(f);
    } else needAcc(box);
  }

  // ---------- мастерская модов ----------
  async function mods(box, game) {
    const x = X(); if (!x.sb) return;
    const head = C.el('div', 'h-sec', `<h2 style="font-size:22px">${t2('Моды', 'Mods')}</h2>`); box.append(head);
    box.append(C.el('p', 'fine', t2('Файлы до 5 МБ: json, zip, txt. Ставь моды только от тех, кому доверяешь: Hub не проверяет их содержимое.', 'Files up to 5 MB: json, zip, txt. Only install mods from people you trust: Hub does not scan their contents.')));
    const list = C.el('div', 'mods36'); box.append(list);
    const [r, v] = await Promise.all([x.sb.from('hub_mods').select('*').eq('game', game).order('created_at', { ascending: false }).limit(60), x.sb.from('hub_mod_votes').select('*').limit(2000)]);
    if (r.error) { list.append(C.el('p', 'fine', sqlMiss(r.error) ? SQLMSG() : E(r.error.message))); return; }
    if (x.me && x.prof) { const ub = C.el('button', 'btn main', `${ICON('plus')}<span>${t2('Загрузить мод', 'Upload a mod')}</span>`); ub.onclick = () => upload(game); head.append(ub); }
    await profs(r.data.map(z => z.user_id));
    const votes = {}; (v.data || []).forEach(z => { (votes[z.mod_id] = votes[z.mod_id] || []).push(z); });
    let sort = 'new';
    const seg = C.el('div', 'seg'); [['new', t2('Новые', 'New')], ['top', t2('Лучшие', 'Top rated')], ['dl', t2('Скачиваемые', 'Most downloaded')]].forEach(([k, n]) => { const b = C.el('button', k === sort ? 'on' : '', E(n)); b.onclick = () => { sort = k; [...seg.children].forEach(c => c.classList.remove('on')); b.classList.add('on'); draw(); }; seg.append(b); });
    head.append(seg);
    const avg = id => { const a = votes[id] || []; return a.length ? a.reduce((s, z) => s + z.stars, 0) / a.length : 0; };
    const draw = () => {
      list.innerHTML = '';
      const rows = r.data.slice().sort((a, b) => sort === 'top' ? avg(b.id) - avg(a.id) : sort === 'dl' ? b.downloads - a.downloads : 0);
      if (!rows.length) list.append(C.el('div', 'empty', t2('Модов пока нет. Загрузи первый!', 'No mods yet. Upload the first one!')));
      rows.forEach(m => {
        const p = x.profiles[m.user_id] || { nick: '…' }, a = avg(m.id), n = (votes[m.id] || []).length, my = x.me && (votes[m.id] || []).find(z => z.user_id === x.me.id);
        const c = C.el('section', 'eco-box mod36', `<div class="mh"><div><h3>${E(m.title)}</h3><small>${E(p.nick)} · ${when(m.created_at)} · ${m.downloads} ${t2('скачиваний', 'downloads')} · ${(m.size / 1024).toFixed(m.size > 10240 ? 0 : 1)} ${t2('КБ', 'KB')}</small></div><span class="stars sm">${stars(a)}<small>${n ? a.toFixed(1) + ' (' + n + ')' : t2('нет оценок', 'no ratings')}</small></span></div><p></p>`);
        c.querySelector('p').textContent = m.descr;
        const row = C.el('div', 'row34');
        const dl = C.el('button', 'btn main', `${ICON('dl')}<span>${t2('Скачать', 'Download')}</span>`);
        dl.onclick = async () => { if (!m.url.startsWith(MODS)) return; const a = document.createElement('a'); a.href = m.url; a.download = m.title.replace(/[^\w.-]+/g, '_'); document.body.append(a); a.click(); a.remove(); x.sb.rpc('hub_mod_dl', { mid: m.id }).then(() => {}, () => {}); x.unlock('mod_dl'); };
        row.append(dl);
        if (x.me && x.prof) {
          const pick = C.el('span', 'stars pick'); const paint = (s) => { pick.innerHTML = stars(s); [...pick.children].forEach((i, k) => { i.onclick = async () => { const q = my ? await x.sb.from('hub_mod_votes').update({ stars: k + 1 }).eq('mod_id', m.id).eq('user_id', x.me.id) : await x.sb.from('hub_mod_votes').insert({ mod_id: m.id, stars: k + 1 }); if (q.error) C.toast(q.error.message); else { x.unlock('mod_rate'); C.refresh(); } }; }); }; paint(my ? my.stars : 0);
          row.append(C.el('small', 'fine', t2('Твоя оценка:', 'Your rating:')), pick);
        }
        const cb = C.el('button', 'btn ghost', t2('Комментарии', 'Comments')); cb.onclick = () => comments(c, m);
        row.append(cb);
        if (x.me && m.user_id === x.me.id) { const d = C.el('button', 'btn ghost', t2('Удалить', 'Delete')); d.onclick = async () => { if (!confirm(t2('Удалить мод?', 'Delete the mod?'))) return; await x.sb.from('hub_mods').delete().eq('id', m.id); await x.sb.storage.from('hub-mods').remove([m.url.slice(MODS.length)]); C.refresh(); }; row.append(d); }
        c.append(row); list.append(c);
      });
    };
    draw();
  }
  async function comments(card, m) {
    const x = X(); let b = card.querySelector('.cm36'); if (b) { b.remove(); return; }
    b = C.el('div', 'cm36'); card.append(b);
    const r = await x.sb.from('hub_mod_comments').select('*').eq('mod_id', m.id).order('created_at').limit(100);
    await profs((r.data || []).map(z => z.user_id));
    (r.data || []).forEach(z => { const p = x.profiles[z.user_id] || { nick: '…' }; const d = C.el('div', 'rit', `${x.avatarHTML(p)}<div><div class="rh"><b>${E(p.nick)}</b><small>${when(z.created_at)}</small></div><p></p></div>`); d.querySelector('p').textContent = z.body; if (x.me && z.user_id === x.me.id) { const del = C.el('button', 'btn ghost sm', ICON('close')); del.onclick = async () => { await x.sb.from('hub_mod_comments').delete().eq('id', z.id); b.remove(); comments(card, m); }; d.lastChild.append(del); } b.append(d); });
    if (!(r.data || []).length) b.append(C.el('p', 'fine', t2('Комментариев нет.', 'No comments.')));
    if (x.me && x.prof) { const i = x.input('text', t2('Комментарий', 'Comment')); i.maxLength = 600; const s = C.el('button', 'btn', ICON('send')); const go = async () => { const v = i.value.trim(); if (!v) return; await x.sb.from('hub_mod_comments').insert({ mod_id: m.id, body: v }); b.remove(); comments(card, m); }; s.onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); }; const row = C.el('div', 'row34'); row.append(i, s); b.append(row); }
  }
  function upload(game) {
    const x = X(), md = C.el('div', 'modal'), box = C.el('div', 'auth');
    box.innerHTML = `<h2>${t2('Загрузить мод', 'Upload a mod')}</h2>`;
    const ti = x.input('text', t2('Название', 'Title')); ti.maxLength = 60;
    const ta = C.el('textarea', 'rep'); ta.maxLength = 600; ta.placeholder = t2('Что делает мод, как его ставить', 'What the mod does and how to install it');
    const fi = C.el('input'); fi.type = 'file'; fi.accept = '.json,.zip,.txt';
    box.append(x.field(t2('Название', 'Title'), ti), ta, fi);
    const msg = C.el('p', 'msg'), row = C.el('div', 'row'), ok = C.el('button', 'btn main', t2('Загрузить', 'Upload')), no = C.el('button', 'btn ghost', t2('Отмена', 'Cancel'));
    no.onclick = () => md.remove();
    ok.onclick = async () => {
      const f = fi.files[0]; if (ti.value.trim().length < 3 || !f) { msg.textContent = t2('Нужны название и файл', 'A title and a file are required'); return; }
      if (f.size > 5 * 1048576) { msg.textContent = t2('Файл больше 5 МБ', 'File is over 5 MB'); return; }
      if (!/\.(json|zip|txt)$/i.test(f.name)) { msg.textContent = t2('Только json, zip или txt', 'Only json, zip or txt'); return; }
      ok.disabled = true; msg.textContent = t2('Загружаю…', 'Uploading…');
      const path = `${x.me.id}/${Date.now().toString(36)}_${f.name.replace(/[^\w.-]+/g, '_').slice(-50)}`;
      const u = await x.sb.storage.from('hub-mods').upload(path, f, { contentType: f.type || 'application/octet-stream' });
      if (u.error) { ok.disabled = false; msg.textContent = sqlMiss(u.error) || /not found/i.test(u.error.message) ? SQLMSG() : u.error.message; return; }
      const r = await x.sb.from('hub_mods').insert({ game, title: ti.value.trim(), descr: ta.value.trim(), url: MODS + path, size: f.size });
      if (r.error) { ok.disabled = false; msg.textContent = r.error.message; return; }
      x.unlock('mod_up'); md.remove(); C.refresh();
    };
    row.append(ok, no); box.append(row, msg); md.append(box); md.onclick = e => { if (e.target === md) md.remove(); }; document.body.append(md);
  }

  // ---------- вики ----------
  function wiki(box, game) {
    const p = C.P(game);
    const w = WIKI[game] || (p && p.site && /miron11265282\.github\.io/.test(p.site) ? p.site : null);
    const c = C.el('section', 'eco-box', `<h3>${t2('Вики', 'Wiki')}</h3><p class="fine">${t2('Подробные описания, советы и управление лежат на сайте игры.', 'Detailed guides, tips and controls live on the game site.')}</p>`);
    if (w) { const b = C.el('button', 'btn main', `${ICON('globe')}<span>${t2('Открыть вики', 'Open the wiki')}</span>`); b.onclick = () => hub.open(w); c.append(b); } else c.append(C.el('p', 'fine', t2('У этой игры вики пока нет.', 'This game has no wiki yet.')));
    box.append(c);
  }

  window.C36 = { init(ctx) { C = ctx; }, feed, polls, forum, mods, wiki };
})();
