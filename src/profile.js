// Miron Hub 2.1 — профиль как в Steam: фон из кадра игры, рамка, статус, значки, витрина, часы, стена, таблицы лидеров
(function () {
  let C = null;
  const X = () => ACC._;
  const t2 = (ru, en) => (C.L() ? en : ru);
  const E = s => C.escHTML(s == null ? '' : String(s));
  const hrs = m => (m >= 600 ? Math.round(m / 60) : (m / 60).toFixed(1)) + t2(' ч', ' h');
  const SQL_HINT = () => t2('На сервере не хватает новых полей профиля. Выполни supabase/hub2.sql в Supabase → SQL Editor.', 'The server is missing new profile fields. Run supabase/hub2.sql in Supabase → SQL Editor.');
  const isSqlErr = e => e && /column|relation|does not exist|schema cache|bucket/i.test(e.message || '');

  // рамки: открываются уровнем
  const FRAMES = [['none', 1, 'Без рамки', 'No frame'], ['bronze', 5, 'Бронза', 'Bronze'], ['silver', 10, 'Серебро', 'Silver'], ['gold', 20, 'Золото', 'Gold'], ['duo', 30, 'Двойная', 'Double'], ['stitch', 50, 'Строчка', 'Stitch']];
  // значки за события и рубежи
  const BADGES = [
    ['lvl5', 'star', 'Уровень 5', 'Level 5', d => d.lvl >= 5], ['lvl10', 'star', 'Уровень 10', 'Level 10', d => d.lvl >= 10], ['lvl25', 'star', 'Уровень 25', 'Level 25', d => d.lvl >= 25],
    ['h10', 'clock', '10 часов в играх', '10 hours played', d => d.min >= 600], ['h100', 'clock', '100 часов в играх', '100 hours played', d => d.min >= 6000],
    ['a10', 'trophy', '10 достижений', '10 achievements', d => d.n >= 10], ['a25', 'trophy', '25 достижений', '25 achievements', d => d.n >= 25],
    ['pioneer', 'flag', 'Первопроходец', 'Pioneer', d => d.has('pioneer')], ['ev_hub2', 'flag', 'Запуск Hub 2', 'Hub 2 launch', d => d.has('ev_hub2')], ['ev_ny27', 'star', 'Новый 2027', 'New Year 2027', d => d.has('ev_ny27')],
    ['all6', 'pad', 'Все шесть проектов', 'All six projects', d => ['phonelogy', 'flashlab', 'techshop', 'numerology', 'mess', 'techverse'].every(id => d.games[id] > 0)]
  ];
  const shotOf = id => { if (/^v_/.test(id)) id = id.slice(2); if (/^x_[a-z]+$/.test(id)) return 'img/shots/' + id + '.jpg'; const p = C.P(id); return p ? p.shot : ''; };

  async function load(id) {
    const x = X(), sb = x.sb, mine = x.me && id === x.me.id;
    let p = mine ? x.prof : null;
    if (!p) { const r = await sb.from('hub_profiles').select('*').eq('id', id).maybeSingle(); p = r.data; }
    if (!p) return null;
    const [ra, rp, rc] = await Promise.all([
      mine ? { data: Object.entries(x.got).map(([ach, at]) => ({ ach, at: new Date(at).toISOString() })) } : sb.from('hub_achievements').select('ach,at').eq('user_id', id),
      sb.from('hub_playtime').select('game,minutes').eq('user_id', id),
      sb.from('hub_profiles').select('id', { count: 'exact', head: true }).gt('xp', mine ? x.xp() : p.xp)
    ]);
    const games = {}; (rp.data || []).forEach(g => games[g.game] = g.minutes);
    if (mine) C.PROJECTS.forEach(q => { const d = C.info[q.id]; if (d && d.installed && d.installed.play) games[q.id] = Math.max(games[q.id] || 0, Math.round(d.installed.play / 60000)); });
    const ach = {}; (ra.data || []).forEach(a => { if (x.A(a.ach)) ach[a.ach] = a.at; });
    const xp = mine ? x.xp() : p.xp, lvl = x.level(xp);
    const min = Object.values(games).reduce((a, b) => a + b, 0);
    const n = Object.keys(ach).length;
    const has = k => !!ach[k];
    return { p, mine, ach, games, xp, lvl, min, n, has, rank: (rc.count || 0) + 1 };
  }

  function frameOk(f, lvl) { if (/^x_/.test(f)) return !!(window.ECO && ECO.own('frame:' + f)); const fr = FRAMES.find(x => x[0] === f); return fr && lvl >= fr[1]; }
  function bgOk(bg, d) { if (/^v_/.test(bg)) return bgOk(bg.slice(2), d) && bg !== 'v_none'; if (/^x_/.test(bg)) return !!(window.ECO && ECO.bgOwned(bg)); return bg === 'none' || (C.P(bg) && (d.games[bg] > 0 || d.has('play_' + bg))); }

  // ---------- профиль ----------
  function view(id) {
    const w = C.el('div', 'fade pv');
    w.append(C.el('div', 'skel', ''));
    load(id).then(d => draw(w, d)).catch(e => { w.innerHTML = ''; w.append(C.el('div', 'empty', E(e.message))); });
    return w;
  }
  function draw(w, d) {
    w.innerHTML = '';
    if (!d) { w.append(C.el('div', 'empty', t2('Профиль не найден', 'Profile not found'))); return; }
    const x = X(), p = d.p, sb = x.sb;
    if (!d.mine) ACC.track('profile');
    const bg = p.bg && p.bg !== 'none' && (C.P(p.bg.replace(/^v_/, '')) || /^x_[a-z]+$/.test(p.bg)) ? p.bg : (p.fav_game && C.P(p.fav_game) ? p.fav_game : null);
    const on = x.online[p.id];
    const st = d.mine ? (x.prof.playing ? t2('играет в ', 'playing ') + x.prof.playing : t2('в сети', 'online')) : on ? (on.playing ? t2('играет в ', 'playing ') + on.playing : t2('в сети', 'online')) : t2('не в сети', 'offline');
    const head = C.el('section', 'pv-head' + (bg ? ' has-bg' : ''));
    if (bg) head.style.setProperty('--c', C.P(bg.replace(/^v_/, '')) ? C.P(bg.replace(/^v_/, '')).color : '#e0703f');
    head.innerHTML = `${bg ? `<img class="bgimg" src="${shotOf(bg)}" alt="">` : ''}
      <div class="pv-ava">${x.avatarHTML(p, 'huge')}</div>
      <div class="pv-id"><h1${p.name_color ? ` style="color:${E(p.name_color)}"` : ''}>${E(p.nick)}</h1>${p.title && window.ECO && ECO.TITLES[p.title] ? `<span class="ptitle">${E(ECO.TITLES[p.title][C.L() ? 1 : 0])}</span>` : ''}${p.status ? `<p class="pv-st">${E(p.status)}</p>` : ''}<small class="pv-on ${on || d.mine ? (on && on.playing ? 'play' : 'on') : ''}">${E(st)}</small>${p.bio ? `<p class="pv-bio">${E(p.bio)}</p>` : ''}</div>
      <div class="pv-lv"><span>${t2('Уровень', 'Level')}</span><b>${d.lvl}</b><small>${d.xp} XP</small></div>`;
    const acts = C.el('div', 'pv-acts');
    if (d.mine) {
      const a = C.el('button', 'btn main', `${ICON('edit')}<span>${t2('Оформление', 'Customize')}</span>`); a.onclick = () => customize(d, () => draw(w, d));
      const b = C.el('button', 'btn', t2('Ник и о себе', 'Name and bio')); b.onclick = () => x.editProfile();
      const c = C.el('button', 'btn ghost', t2('Выйти', 'Sign out')); c.onclick = () => x.signOut();
      acts.append(a, b, c);
    } else if (x.me && x.prof) {
      const f = x.friends.find(f => f.id === p.id);
      if (f && f.status === 'accepted') {
        const a = C.el('button', 'btn main', `${ICON('send')}<span>${t2('Написать', 'Message')}</span>`); a.onclick = () => x.chat(p.id);
        const b = C.el('button', 'btn', `${ICON('phone')}<span>${t2('Позвонить', 'Call')}</span>`); b.onclick = () => x.call(p.id);
        acts.append(a, b);
      } else if (f) acts.append(C.el('button', 'btn', t2('Заявка отправлена', 'Request sent')));
      else {
        const a = C.el('button', 'btn main', `${ICON('plus')}<span>${t2('Добавить в друзья', 'Add friend')}</span>`);
        a.onclick = async () => { const r = await sb.from('hub_friends').insert({ b: p.id }); if (r.error) C.toast(r.error.message); else { C.toast(t2('Заявка отправлена', 'Request sent')); await x.loadFriends(); draw(w, d); } };
        acts.append(a);
      }
    }
    head.append(acts);
    // значки
    const bd = BADGES.filter(b => b[4](d));
    if (bd.length) { const row = C.el('div', 'pv-badges'); bd.forEach(b => row.append(C.el('span', 'bdg', `${ICON(b[1])}<b>${E(C.L() ? b[3] : b[2])}</b>`))); head.append(row); }
    w.append(head);
    if (window.P32) P32.head(head, d);

    const cols = C.el('div', 'pv-cols'), L = C.el('div', 'pv-main'), R = C.el('div', 'pv-side');
    // витрина
    const fav = p.fav_game && C.P(p.fav_game);
    const sc = (p.showcase || []).filter(k => d.ach[k] && x.A(k));
    if (fav || sc.length) {
      const box = C.el('section', 'pv-box');
      box.innerHTML = `<h3>${t2('Витрина', 'Showcase')}</h3>`;
      if (fav) {
        const g = C.el('div', 'pv-fav', `<img src="${fav.shot}" alt=""><div><small>${t2('Любимая игра', 'Favourite game')}</small><b>${E(fav.name)}</b><span>${hrs(d.games[fav.id] || 0)} ${t2('в игре', 'played')}</span></div>`);
        g.style.setProperty('--c', fav.color); g.onclick = () => C.go({ v: 'p', id: fav.id }); box.append(g);
      }
      if (sc.length) { const r = C.el('div', 'pv-sc'); sc.forEach(k => { const a = x.A(k); r.append(C.el('div', 'sci', `<i>${ICON(a[1])}</i><b>${E(C.L() ? a[3] : a[2])}</b><small>${E(C.L() ? a[5] : a[4])}</small>`)); }); box.append(r); }
      L.append(box);
    } else if (d.mine) {
      const box = C.el('section', 'pv-box pv-hint', `<h3>${t2('Витрина', 'Showcase')}</h3><p>${t2('Выбери любимую игру и до шести достижений, их увидят все, кто откроет твой профиль.', 'Pick a favourite game and up to six achievements. Everyone who opens your profile will see them.')}</p>`);
      const b = C.el('button', 'btn', t2('Собрать витрину', 'Set up showcase')); b.onclick = () => customize(d, () => draw(w, d)); box.append(b); L.append(box);
    }
    // часы по играм
    const played = C.PROJECTS.filter(q => d.games[q.id] > 0).sort((a, b) => d.games[b.id] - d.games[a.id]);
    const gb = C.el('section', 'pv-box', `<h3>${t2('Игры', 'Games')}<em>${hrs(d.min)}</em></h3>`);
    if (!played.length) gb.append(C.el('p', 'pv-none', t2('Пока ни одной сыгранной игры.', 'No games played yet.')));
    const mx = Math.max(1, ...played.map(q => d.games[q.id]));
    played.forEach(q => { const r = C.el('div', 'pv-game', `<img src="${q.shot}" alt=""><div><b>${E(q.name)}</b><i><s style="width:${Math.max(3, d.games[q.id] / mx * 100)}%;background:${q.color}"></s></i></div><span>${hrs(d.games[q.id])}</span>`); r.onclick = () => C.go({ v: 'p', id: q.id }); gb.append(r); });
    L.append(gb);
    // достижения
    const ab = C.el('section', 'pv-box', `<h3>${t2('Достижения', 'Achievements')}<em>${d.n} ${t2('из', 'of')} ${x.ACH.length}</em></h3>`);
    if (d.mine) ab.append(x.achGrid([...x.ACH].sort((a, b) => (x.got[b[0]] || 0) - (x.got[a[0]] || 0))));
    else { const list = x.ACH.filter(a => d.ach[a[0]]); if (!list.length) ab.append(C.el('p', 'pv-none', t2('Пока ни одного.', 'None yet.'))); else ab.append(x.achGrid(list)); }
    L.append(ab);
    if (window.P32) { const g = ab.querySelector('.achs'); if (g) { P32.rarity(g); if (d.mine) P32.hints(g); } P32.main(L, d); }

    // справа: сводка, стена
    const sum = C.el('section', 'pv-box pv-sum');
    const joined = p.created_at ? new Date(p.created_at).toLocaleDateString(C.L() ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    sum.innerHTML = `<div><small>${t2('Место по уровню', 'Level rank')}</small><b>#${d.rank}</b></div><div><small>${t2('Наиграно', 'Played')}</small><b>${hrs(d.min)}</b></div><div><small>${t2('Достижений', 'Achievements')}</small><b>${d.n}</b></div><div><small>${t2('В Hub с', 'In Hub since')}</small><b>${E(joined)}</b></div>`;
    const tb = C.el('button', 'btn', `${ICON('trophy')}<span>${t2('Таблицы лидеров', 'Leaderboards')}</span>`); tb.onclick = () => C.go({ v: 'top' });
    sum.append(tb);
    R.append(sum);
    R.append(wall(p.id, d.mine));
    cols.append(L, R); w.append(cols);
  }

  // ---------- стена комментариев ----------
  function wall(pid, mine) {
    const x = X(), sb = x.sb;
    const box = C.el('section', 'pv-box pv-wall', `<h3>${t2('Комментарии', 'Comments')}</h3>`);
    const list = C.el('div', 'wl');
    if (x.me && x.prof) {
      const f = C.el('div', 'wf'); const ta = C.el('textarea'); ta.maxLength = 300; ta.placeholder = mine ? t2('Напиши что-нибудь у себя…', 'Write something…') : t2('Оставь комментарий…', 'Leave a comment…');
      const b = C.el('button', 'btn main', t2('Отправить', 'Post'));
      b.onclick = async () => {
        const v = ta.value.trim(); if (!v) return;
        const r = await sb.from('hub_comments').insert({ profile_id: pid, body: v });
        if (r.error) { C.toast(isSqlErr(r.error) ? SQL_HINT() : r.error.message); return; }
        ta.value = ''; if (!mine) x.unlock('wall1'); fill();
      };
      ta.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) b.click(); };
      f.append(ta, b); box.append(f);
    }
    box.append(list);
    async function fill() {
      const r = await sb.from('hub_comments').select('*').eq('profile_id', pid).order('created_at', { ascending: false }).limit(40);
      list.innerHTML = '';
      if (r.error) { list.append(C.el('p', 'pv-none', isSqlErr(r.error) ? SQL_HINT() : E(r.error.message))); return; }
      if (!r.data.length) { list.append(C.el('p', 'pv-none', t2('Пока пусто.', 'Nothing here yet.'))); return; }
      const ids = [...new Set(r.data.map(c => c.author))].filter(i => !x.profiles[i]);
      if (ids.length) { const q = await sb.from('hub_profiles').select('*').in('id', ids); (q.data || []).forEach(p => x.profiles[p.id] = p); }
      if (x.prof) x.profiles[x.me.id] = x.prof;
      r.data.forEach(c => {
        const a = x.profiles[c.author] || { nick: '…' };
        const it = C.el('div', 'wc', `${x.avatarHTML(a)}<div><div class="wh"><a>${E(a.nick)}</a><small>${new Date(c.created_at).toLocaleString(C.L() ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></div><p></p></div>`);
        it.querySelector('p').textContent = c.body;
        it.querySelector('a').onclick = () => C.go({ v: 'u', id: c.author });
        if (x.me && (c.author === x.me.id || pid === x.me.id)) { const del = C.el('button', 'wdel', ICON('close')); del.title = t2('Удалить', 'Delete'); del.onclick = async () => { await sb.from('hub_comments').delete().eq('id', c.id); fill(); }; it.append(del); }
        list.append(it);
      });
    }
    fill();
    return box;
  }

  // ---------- оформление ----------
  function customize(d, done) {
    const x = X(), sb = x.sb, p = x.prof;
    let bg = p.bg || 'none', fr = p.frame || 'none', fav = p.fav_game || '', sc = [...(p.showcase || [])], stv = p.status || '';
    const m = C.el('div', 'modal'), box = C.el('div', 'auth wide');
    const draw = () => {
      box.innerHTML = `<h2>${t2('Оформление профиля', 'Customize profile')}</h2>`;
      // аватар
      const av = C.el('div', 'cz-av', `${x.avatarHTML(p, 'big')}<div><b>${t2('Аватар', 'Avatar')}</b><small>${t2('Картинка до 2 МБ: PNG, JPG, WebP или GIF. Её видят все.', 'Image up to 2 MB: PNG, JPG, WebP or GIF. Everyone can see it.')}</small></div>`);
      const up = C.el('button', 'btn', t2('Загрузить', 'Upload')); up.onclick = () => { keep(); upload(() => draw()); };
      av.append(up);
      if (p.avatar_url) { const rm = C.el('button', 'btn ghost', t2('Убрать', 'Remove')); rm.onclick = async () => { const r = await sb.from('hub_profiles').update({ avatar_url: null }).eq('id', x.me.id).select().single(); if (!r.error) { Object.assign(p, r.data); C.rail(); draw(); } }; av.append(rm); }
      box.append(av);
      // статус
      const s = x.input('text', t2('Например: чиню Galaxy S24 в PhoneLogy', 'E.g. fixing a phone in PhoneLogy'), stv); s.maxLength = 80; s.id = 'czst';
      box.append(x.field(t2('Статус', 'Status'), s));
      // фон
      box.append(C.el('div', 'cz-cap', `${t2('Фон', 'Background')}<small>${t2('кадр из игры, в которую ты играл', 'a shot from a game you played')}</small>`));
      const bgs = C.el('div', 'cz-bgs');
      ['none', ...C.PROJECTS.map(q => q.id), ...(window.H3 ? C.PROJECTS.filter(q => H3.prevSrc(q.id)).map(q => 'v_' + q.id) : []), ...(window.ECO ? ECO.bgs() : [])].forEach(id => {
        const ok = bgOk(id, d), q = C.P(id.replace(/^v_/, ''));
        const b = C.el('button', (bg === id ? 'on' : '') + (ok ? '' : ' lock'), id === 'none' ? `<span>${t2('Без фона', 'None')}</span>` : `<img src="${shotOf(id)}" alt=""><span>${E(q ? q.name : t2('из магазина', 'from store'))}</span>${ok ? '' : ICON('lock')}`);
        b.title = ok ? '' : t2('Сыграй в эту игру, чтобы открыть фон', 'Play this game to unlock');
        b.onclick = () => { if (!ok) return; bg = id; keep(); draw(); }; bgs.append(b);
      });
      box.append(bgs);
      // рамка
      box.append(C.el('div', 'cz-cap', `${t2('Рамка аватара', 'Avatar frame')}<small>${t2('открываются уровнем', 'unlocked by level')}</small>`));
      const frs = C.el('div', 'cz-frs');
      [...FRAMES, ...(window.E34 && window.ECO ? Object.keys(E34.FRAMES).filter(k => ECO.own('frame:' + k)).map(k => [k, 0, E34.FRAMES[k][0], E34.FRAMES[k][1]]) : [])].forEach(([id, lv, ru, en]) => {
        const ok = /^x_/.test(id) || d.lvl >= lv;
        const b = C.el('button', (fr === id ? 'on' : '') + (ok ? '' : ' lock'), `${x.avatarHTML({ ...p, frame: id }, 'mid')}<span>${C.L() ? en : ru}</span><small>${ok ? '' : t2('ур. ', 'lv ') + lv}</small>`);
        b.onclick = () => { if (!ok) return; fr = id; keep(); draw(); }; frs.append(b);
      });
      box.append(frs);
      // любимая игра
      box.append(C.el('div', 'cz-cap', t2('Любимая игра', 'Favourite game')));
      const fg = C.el('div', 'seg cz-seg');
      [['', t2('Нет', 'None')], ...C.PROJECTS.map(q => [q.id, q.name])].forEach(([id, n]) => { const b = C.el('button', fav === id ? 'on' : '', E(n)); b.onclick = () => { fav = id; keep(); draw(); }; fg.append(b); });
      box.append(fg);
      // витрина
      box.append(C.el('div', 'cz-cap', `${t2('Витрина достижений', 'Achievement showcase')}<small>${sc.length} / 6</small>`));
      const sg = C.el('div', 'cz-sc');
      const gotList = x.ACH.filter(a => x.got[a[0]]);
      if (!gotList.length) sg.append(C.el('p', 'pv-none', t2('Сначала открой хотя бы одно достижение.', 'Unlock an achievement first.')));
      gotList.forEach(a => { const on = sc.includes(a[0]); const b = C.el('button', on ? 'on' : '', `${ICON(a[1])}<span>${E(C.L() ? a[3] : a[2])}</span>`); b.onclick = () => { if (on) sc = sc.filter(k => k !== a[0]); else if (sc.length < 6) sc.push(a[0]); keep(); draw(); }; sg.append(b); });
      box.append(sg);
      const msg = C.el('p', 'msg'), row = C.el('div', 'row');
      const ok = C.el('button', 'btn main', t2('Сохранить', 'Save')), no = C.el('button', 'btn ghost', t2('Отмена', 'Cancel'));
      no.onclick = () => m.remove();
      ok.onclick = async () => {
        const st = (box.querySelector('#czst').value || '').trim().slice(0, 80) || null;
        const r = await sb.from('hub_profiles').update({ status: st, bg, frame: fr, fav_game: fav || null, showcase: sc }).eq('id', x.me.id).select().single();
        if (r.error) { sfx.err(); msg.textContent = isSqlErr(r.error) ? SQL_HINT() : r.error.message; return; }
        Object.assign(x.prof, r.data); d.p = x.prof;
        if (sc.length || fav) x.unlock('showcase');
        if (bg !== 'none' && fr !== 'none') x.unlock('dressed');
        m.remove(); C.rail(); done();
      };
      row.append(ok, no); box.append(row, msg);
    };
    const keep = () => { const s = box.querySelector('#czst'); if (s) stv = s.value; };
    m.append(box); m.onclick = e => { if (e.target === m) m.remove(); };
    document.body.append(m);
    draw();
  }

  // загрузка аватарки в Supabase Storage (бакет hub-avatars, папка = свой id)
  function upload(after) {
    const x = X(), sb = x.sb;
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp,image/gif';
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      if (f.size > 2 * 1024 * 1024) { C.toast(t2('Файл больше 2 МБ', 'File is over 2 MB')); return; }
      let blob = f, type = f.type;
      if (type !== 'image/gif') {
        const bmp = await createImageBitmap(f); const s = Math.min(bmp.width, bmp.height);
        const c = document.createElement('canvas'); c.width = c.height = 256;
        c.getContext('2d').drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, 256, 256);
        blob = await new Promise(r => c.toBlob(r, 'image/webp', .9)); type = 'image/webp';
      }
      const path = `${x.me.id}/avatar`;
      const u = await sb.storage.from('hub-avatars').upload(path, blob, { upsert: true, contentType: type, cacheControl: '60' });
      if (u.error) { C.toast(isSqlErr(u.error) || /not found|bucket/i.test(u.error.message) ? SQL_HINT() : u.error.message); return; }
      const url = sb.storage.from('hub-avatars').getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
      const r = await sb.from('hub_profiles').update({ avatar_url: url }).eq('id', x.me.id).select().single();
      if (r.error) { C.toast(isSqlErr(r.error) ? SQL_HINT() : r.error.message); return; }
      Object.assign(x.prof, r.data); x.unlock('photo'); x.unlock('avatar'); C.rail(); after();
    };
    inp.click();
  }

  // ---------- таблицы лидеров ----------
  function top(kind = 'lvl') {
    const w = C.el('div', 'fade lb');
    const x = X();
    w.append(C.el('div', 'h-sec', `<h2 style="font-size:30px">${t2('Таблицы лидеров', 'Leaderboards')}</h2>`));
    if (!x.sb) { w.append(C.el('div', 'empty', t2('Онлайн недоступен', 'Online is unavailable'))); return w; }
    const tabs = C.el('div', 'tabs');
    [['lvl', t2('Уровень', 'Level')], ['hrs', t2('Часы', 'Hours')], ...(window.P32 ? [['coins', t2('Монеты', 'Coins')], ['cards', t2('Карточки', 'Cards')]] : []), ...C.PROJECTS.filter(p => !p.mobile).map(p => [p.id, p.name])].forEach(([k, n]) => { const b = C.el('button', kind === k ? 'on' : '', E(n)); b.onclick = () => C.go({ v: 'top', tab: k }); tabs.append(b); });
    w.append(tabs);
    const list = C.el('div', 'lbl'); list.append(C.el('div', 'skel', '')); w.append(list);
    (async () => {
      const sb = x.sb; let rows = [];
      if (kind === 'lvl') {
        const r = await sb.from('hub_profiles').select('*').order('xp', { ascending: false }).limit(50);
        rows = (r.data || []).map(p => ({ p, v: x.level(p.xp), s: p.xp + ' XP' }));
        if (x.me && rows.slice(0, 10).some(r => r.p.id === x.me.id)) x.unlock('top10');
      } else if (kind === 'coins' || kind === 'cards') {
        const q = await P32.topRows(kind);
        if (q.err) { list.innerHTML = ''; list.append(C.el('div', 'empty', E(q.err))); return; }
        rows = q.rows;
      } else {
        const r = kind === 'hrs' ? await sb.from('hub_top_hours').select('*').order('minutes', { ascending: false }).limit(50) : await sb.from('hub_playtime').select('user_id,minutes').eq('game', kind).order('minutes', { ascending: false }).limit(50);
        if (r.error) { list.innerHTML = ''; list.append(C.el('div', 'empty', isSqlErr(r.error) ? SQL_HINT() : E(r.error.message))); return; }
        const ids = r.data.map(z => z.user_id), miss = ids.filter(i => !x.profiles[i]);
        if (miss.length) { const q = await sb.from('hub_profiles').select('*').in('id', miss); (q.data || []).forEach(p => x.profiles[p.id] = p); }
        rows = r.data.filter(z => x.profiles[z.user_id] && z.minutes > 0).map(z => ({ p: x.profiles[z.user_id], v: hrs(z.minutes), s: '' }));
      }
      list.innerHTML = '';
      if (!rows.length) { list.append(C.el('div', 'empty', t2('Пока никого. Стань первым!', 'Nobody yet. Be the first!'))); return; }
      rows.forEach((r, i) => {
        const me = x.me && r.p.id === x.me.id;
        const it = C.el('div', 'lbr' + (me ? ' me' : '') + (i < 3 ? ' top' + (i + 1) : ''), `<em>${i + 1}</em>${x.avatarHTML(r.p)}<div><b>${E(r.p.nick)}</b><small>${E(r.p.status || r.p.playing || '')}</small></div><span>${kind === 'lvl' ? t2('ур. ', 'lv ') : ''}${E(r.v)}<small>${E(r.s)}</small></span>`);
        it.onclick = () => C.go({ v: 'u', id: r.p.id });
        list.append(it);
      });
    })();
    return w;
  }

  window.PROF = { init(ctx) { C = ctx; }, view, top };
})();
