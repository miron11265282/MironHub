// Miron Hub — аккаунт, достижения, друзья, сообщения, звонки (Supabase)
(function () {
  const SB_URL = 'https://rkoezslxozormipeyutc.supabase.co';
  const SB_KEY = 'sb_publishable_uo17vCXdPHkBC8g2pm2ocg_XQwHXVcn';
  let C = null;            // контекст из app.js
  let sb = null, me = null, prof = null, online = {}, friends = [], profiles = {}, unread = {}, chatWith = null, chatMsgs = [];
  let presence = null, callCh = null, myCh = null, call = null, sqlMissing = false;

  // ---------- достижения ----------
  const ACH = [
    ['first_install', 'plus', 'Первая установка', 'First install', 'Скачай любой проект', 'Install any project', 20],
    ['collector', 'image', 'Коллекционер', 'Collector', 'Установи 4 проекта', 'Install 4 projects', 60],
    ['updater', 'check', 'Всегда свежее', 'Always fresh', 'Обнови проект до новой версии', 'Update a project', 25],
    ['first_play', '▶', 'Поехали!', 'Here we go!', 'Запусти игру из Hub', 'Launch a game from Hub', 20],
    ['play_phonelogy', 'pad', 'Мастер на все руки', 'Handyman', 'Запусти PhoneLogy', 'Launch PhoneLogy', 15],
    ['play_flashlab', 'pad', 'fastboot flash', 'fastboot flash', 'Запусти Flash Lab 7', 'Launch Flash Lab 7', 15],
    ['play_techshop', 'pad', 'Разгон', 'Overclock', 'Запусти TechShop', 'Launch TechShop', 15],
    ['play_techverse', 'pad', 'Открыватель кейсов', 'Case opener', 'Запусти TechVerse', 'Launch TechVerse', 15],
    ['play_mess', 'send', 'На связи', 'Online', 'Открой miron1126mess', 'Open miron1126mess', 15],
    ['play_1h', 'clock', 'Час в деле', 'An hour in', 'Наиграй 1 час', 'Play for 1 hour', 30],
    ['play_10h', 'clock', 'Затянуло', 'Hooked', 'Наиграй 10 часов', 'Play for 10 hours', 80],
    ['play_50h', 'star', 'Легенда мастерской', 'Workshop legend', 'Наиграй 50 часов', 'Play for 50 hours', 200],
    ['night', 'clock', 'Ночная смена', 'Night shift', 'Запусти игру с 0 до 5 утра', 'Launch a game between 0 and 5 AM', 25, 1],
    ['web', 'globe', 'Без установки', 'No install', 'Сыграй в браузере', 'Play in the browser', 10],
    ['tour', 'flag', 'Экскурсия', 'Grand tour', 'Открой страницы всех 6 проектов', 'Visit all 6 project pages', 30],
    ['news5', 'note', 'В курсе', 'Up to date', 'Открой новости 5 раз', 'Open news 5 times', 15],
    ['blog', 'note', 'Читатель блога', 'Blog reader', 'Прочитай пост в дев-блоге', 'Read a dev blog post', 10],
    ['theme', 'edit', 'Дизайнер', 'Designer', 'Смени тему', 'Change the theme', 10],
    ['lang', 'globe', 'Полиглот', 'Polyglot', 'Переключи язык', 'Switch the language', 10],
    ['streak3', 'check', 'Три дня подряд', 'Three in a row', 'Открывай Hub 3 дня подряд', 'Open Hub 3 days in a row', 30],
    ['streak7', 'check', 'Неделя с Hub', 'A week with Hub', 'Открывай Hub 7 дней подряд', 'Open Hub 7 days in a row', 70],
    ['pioneer', 'flag', 'Первопроходец', 'Pioneer', 'Пользуйся Hub до 2027 года', 'Use Hub before 2027', 50, 1],
    ['signup', 'user', 'Свой человек', 'One of us', 'Создай аккаунт', 'Create an account', 40],
    ['avatar', 'user', 'Новое лицо', 'New face', 'Настрой аватар', 'Customize your avatar', 15],
    ['friend1', 'friends', 'Первый друг', 'First friend', 'Добавь друга', 'Add a friend', 30],
    ['friend5', 'friends', 'Компания', 'Squad', '5 друзей', '5 friends', 70],
    ['chat1', 'send', 'Привет!', 'Hello!', 'Отправь сообщение', 'Send a message', 15],
    ['chat100', 'send', 'Болтун', 'Chatterbox', 'Отправь 100 сообщений', 'Send 100 messages', 80],
    ['vote1', 'star', 'Голос услышан', 'Voice heard', 'Проголосуй в опросе', 'Vote in a poll', 15],
    ['forum1', 'send', 'Первая тема', 'First thread', 'Создай тему на форуме', 'Start a forum thread', 20],
    ['forum_reply', 'send', 'В обсуждении', 'In the thread', 'Ответь на форуме', 'Reply on the forum', 15],
    ['mod_dl', 'dl', 'Любитель модов', 'Mod fan', 'Скачай мод', 'Download a mod', 15],
    ['mod_rate', 'star', 'Критик', 'Critic', 'Оцени мод', 'Rate a mod', 15],
    ['mod_up', 'dl', 'Мододел', 'Modder', 'Загрузи свой мод', 'Upload a mod', 40],
    ['call1', 'phone', 'Алло?', 'Hello?', 'Позвони другу', 'Call a friend', 30],
    ['secret', 'star', 'Пасхалка', 'Easter egg', 'Нажми на логотип 7 раз', 'Click the logo 7 times', 25, 1],
    ['showcase', 'trophy', 'Витрина', 'Showcase', 'Собери витрину в профиле', 'Set up your profile showcase', 20],
    ['dressed', 'edit', 'При параде', 'Dressed up', 'Поставь фон и рамку профиля', 'Pick a profile background and frame', 20],
    ['photo', 'camera', 'Своё фото', 'Own photo', 'Загрузи свою аватарку', 'Upload your own avatar', 20],
    ['wall1', 'edit', 'Автограф', 'Autograph', 'Оставь комментарий в чужом профиле', "Comment on someone's profile", 20],
    ['top10', 'trophy', 'В десятке', 'Top ten', 'Попади в топ-10 по уровню', 'Reach the top 10 by level', 60],
    ['ev_hub2', 'flag', 'Запуск Hub 2', 'Hub 2 launch', 'Зайди в Hub в первые две недели 2.x', 'Open Hub in the first two weeks of 2.x', 30],
    ['group1', 'friends', 'Своя компания', 'Own crew', 'Создай группу', 'Create a group', 20],
    ['voice1', 'mic', 'В эфире', 'On air', 'Зайди в голосовой канал группы', 'Join a group voice channel', 25],
    ['video1', 'camera', 'Лицом к лицу', 'Face to face', 'Включи камеру в звонке', 'Turn on the camera in a call', 25],
    ['screen1', 'image', 'Смотри, что у меня', 'Look at this', 'Покажи экран в звонке', 'Share your screen in a call', 25],
    ['sticker1', 'star', 'Стикерпак', 'Sticker pack', 'Отправь стикер', 'Send a sticker', 10],
    ['img1', 'image', 'Фотоотчёт', 'Photo report', 'Отправь картинку в чат', 'Send an image to chat', 10],
    ['react1', 'check', 'Оценил', 'Reacted', 'Поставь реакцию на сообщение', 'React to a message', 10],
    ['card_phonelogy', 'image', 'Коллекция PhoneLogy', 'PhoneLogy set', 'Собери значок из карточек PhoneLogy', 'Craft the PhoneLogy card badge', 40],
    ['card_flashlab', 'image', 'Коллекция Flash Lab', 'Flash Lab set', 'Собери значок из карточек Flash Lab 7', 'Craft the Flash Lab 7 card badge', 40],
    ['card_techshop', 'image', 'Коллекция TechShop', 'TechShop set', 'Собери значок из карточек TechShop', 'Craft the TechShop card badge', 40],
    ['card_numerology', 'image', 'Коллекция Нумерологии', 'Numerology set', 'Собери значок из карточек Нумерологии', 'Craft the Numerology card badge', 40],
    ['card_mess', 'image', 'Коллекция mess', 'mess set', 'Собери значок из карточек miron1126mess', 'Craft the miron1126mess card badge', 40],
    ['card_techverse', 'image', 'Коллекция TechVerse', 'TechVerse set', 'Собери значок из карточек TechVerse', 'Craft the TechVerse card badge', 40],
    ['cloud1', 'cloud', 'Облако', 'Cloud', 'Сохрани игру в облако', 'Upload a save to the cloud', 20],
    ['mini1', 'pad', 'Пока качается', 'While it downloads', 'Сыграй в мини-игру', 'Play the mini-game', 10],
    ['mini30', 'pad', 'Сортировщик', 'Sorter', 'Набери 30 очков в мини-игре', 'Score 30 in the mini-game', 30],
    ['blog_like', 'star', 'Читатель', 'Reader', 'Поставь лайк посту в дев-блоге', 'Like a dev blog post', 10],
    ['blog_com', 'note', 'Голос из зала', 'From the crowd', 'Оставь комментарий в дев-блоге', 'Comment on a dev blog post', 15],
    ['konami', 'pad', '1998', '1998', 'Введи старый код из приставок', 'Enter the old console code', 30, 1],
    ['num1126', 'star', 'Свой номер', 'The number', 'Набери на клавиатуре число автора', 'Type the author number', 20, 1],
    ['time1126', 'clock', 'Точно в срок', 'Right on time', 'Открой Hub в 11:26', 'Open Hub at 11:26', 30, 1],
    ['bigscreen', 'pad', 'На диване', 'On the couch', 'Открой большой экран', 'Open the big screen', 15],
    ['coll1', 'star', 'Порядок на полке', 'Tidy shelf', 'Создай коллекцию игр', 'Create a game collection', 10],
    ['founder', 'star', 'Основатель', 'Founder', 'Будь среди первых 100 игроков Hub', 'Be among the first 100 Hub players', 50, 1],
    ['shot_pub', 'image', 'Фотограф', 'Photographer', 'Добавь скриншот в профиль', 'Add a screenshot to your profile', 10],
    ['clip_pub', 'play', 'Режиссёр', 'Director', 'Добавь клип в профиль', 'Add a clip to your profile', 15],
    ['review1', 'edit', 'Критик', 'Critic', 'Напиши отзыв на игру', 'Write a game review', 10],
    ['prestige1', 'star', 'Престиж', 'Prestige', 'Начни уровень заново после 50-го', 'Restart your level after level 50', 100, 1],
    ['year1', 'clock', 'Итоги года', 'Year in review', 'Посмотри свои итоги года', 'Open your year in review', 10],
    ['ev_hub3', 'flag', 'Запуск Hub 3', 'Hub 3 launch', 'Зайди в Hub 3 в первые недели', 'Open Hub 3 in its first weeks', 20],
    ['ev_winter', 'flag', 'Зима 2026–27', 'Winter 2026–27', 'Зайди в Hub зимой', 'Open Hub in winter', 10],
    ['ev_bday', 'flag', 'День рождения Hub', "Hub's birthday", 'Зайди в Hub в первую неделю декабря', 'Open Hub in the first week of December', 20, 1],
    ['voice_msg', 'mic', 'Голос в чате', 'Voice in chat', 'Отправь голосовое сообщение', 'Send a voice message', 10],
    ['file1', 'cloud', 'Посылка', 'Parcel', 'Отправь файл другу', 'Send a file to a friend', 10],
    ['poll1', 'trophy', 'Демократия', 'Democracy', 'Создай опрос в группе', 'Create a poll in a group', 10],
    ['poll_vote', 'check', 'Голос учтён', 'Vote counted', 'Проголосуй в опросе', 'Vote in a poll', 5],
    ['channel1', 'plus', 'Свой сервер', 'Own server', 'Добавь канал в группу', 'Add a channel to a group', 15],
    ['group_join', 'globe', 'По приглашению', 'By invite', 'Вступи в группу по ссылке', 'Join a group by link', 10],
    ['wheel1', 'star', 'Крутани', 'Give it a spin', 'Покрути колесо удачи', 'Spin the wheel of luck', 5],
    ['case1', 'star', 'Сюрприз', 'Surprise', 'Открой кейс', 'Open a case', 10],
    ['foil1', 'star', 'Блестяшка', 'Shiny', 'Получи карточку из фольги', 'Get a foil card', 25],
    ['gift1', 'send', 'Щедрость', 'Generosity', 'Подари что-нибудь другу', 'Give a friend a gift', 15],
    ['gift_got', 'star', 'Мне подарок', 'A gift for me', 'Получи подарок', 'Receive a gift', 10],
    ['trade1', 'check', 'Сделка', 'Deal', 'Обменяйся карточками', 'Trade cards', 15],
    ['market1', 'cloud', 'Покупатель', 'Buyer', 'Купи карточку на рынке', 'Buy a card on the market', 10],
    ['market_sell', 'cloud', 'Продавец', 'Seller', 'Продай карточку на рынке', 'Sell a card on the market', 15],
    ['week3', 'trophy', 'Неделя закрыта', 'Week cleared', 'Выполни все испытания недели', 'Clear all weekly challenges', 30],
    ['bundle1', 'edit', 'Новый образ', 'New look', 'Примени набор оформления', 'Apply a theme bundle', 10],
    ['rec1', 'film', 'Режиссёр монтажа', 'Editor', 'Запиши видео из игры', 'Record a game video', 15],
    ['trim1', 'edit', 'Ножницы', 'Scissors', 'Обрежь клип в Hub', 'Trim a clip in Hub', 10],
    ['shot_send', 'camera', 'Смотри!', 'Look!', 'Отправь скриншот другу', 'Send a screenshot to a friend', 10],
    ['ov_tools', 'clock', 'Всё под рукой', 'Everything at hand', 'Включи таймер в оверлее', 'Start a timer in the overlay', 5],
    ['custom1', 'plus', 'Своя полка', 'Own shelf', 'Добавь в Hub свою игру', 'Add your own game to Hub', 20],
    ['ev_ny27', 'star', 'Новый 2027', 'New Year 2027', 'Открой Hub с 25 декабря по 10 января', 'Open Hub between Dec 25 and Jan 10', 40]
  ];
  const A = id => ACH.find(a => a[0] === id);
  const LS = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const SV = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  let got = LS('hubAch', {}), stats = LS('hubStats', { news: 0, pages: [], days: [], sent: 0 });
  const L = () => C.L(), t2 = (ru, en) => (L() ? en : ru);

  function unlock(id) {
    if (got[id] || !A(id)) return;
    got[id] = Date.now(); SV('hubAch', got);
    const a = A(id);
    sfx.done();
    achToast(a);
    if (me) sb.from('hub_achievements').insert({ ach: id }).then(() => {}, () => {});
    syncXP();
    if (window.ECO) ECO.onAch(a[6]);
  }
  function achToast(a) {
    const d = C.el('div', 'achpop', `<i>${ICON(a[1])}</i><div><small>${t2('Достижение открыто', 'Achievement unlocked')} · +${a[6]} XP</small><b>${C.escHTML(L() ? a[3] : a[2])}</b></div>`);
    document.body.append(d);
    setTimeout(() => d.classList.add('out'), 3800); setTimeout(() => d.remove(), 4400);
  }
  function totalPlay() { let m = 0; for (const p of C.PROJECTS) { const d = C.info[p.id]; if (d && d.installed) m += d.installed.play || 0; } return m; }
  function xp() { let x = 0; for (const id in got) { const a = A(id); if (a) x += a[6]; } return Math.max(0, x + Math.floor(totalPlay() / 360000) - (+localStorage.getItem('hubXpOff') || 0)); }
  const level = x => Math.floor(Math.sqrt(x / 40)) + 1;
  const lvlBase = l => (l - 1) * (l - 1) * 40;

  function checkAll() {
    const inst = C.PROJECTS.filter(p => C.info[p.id] && C.info[p.id].installed);
    if (inst.length) unlock('first_install');
    if (inst.length >= 4) unlock('collector');
    const h = totalPlay() / 3600000;
    if (h >= 1) unlock('play_1h'); if (h >= 10) unlock('play_10h'); if (h >= 50) unlock('play_50h');
    const now = new Date();
    if (now.getFullYear() < 2027) unlock('pioneer');
    if (now < new Date('2026-12-15')) unlock('ev_hub2');
    if (now >= new Date('2026-12-25') && now < new Date('2027-01-11')) unlock('ev_ny27');
  }
  function track(ev, data) {
    if (ev === 'install') { unlock('first_install'); if (data && data.update) unlock('updater'); checkAll(); }
    if (ev === 'launch') {
      unlock('first_play'); unlock('play_' + data); window.ECO && ECO.ev('launch');
      const hr = new Date().getHours(); if (hr < 5) unlock('night');
      setPlaying(C.P(data).name);
    }
    if (ev === 'stop') { setPlaying(null); window.ECO && ECO.onPlay(); }
    if (ev === 'web') { unlock('web'); window.ECO && ECO.ev('web'); }
    if (ev === 'page' && window.ECO) ECO.ev('pages');
    if (ev === 'profile' && window.ECO) ECO.ev('profile');
    if (ev === 'page') { if (!stats.pages.includes(data)) { stats.pages.push(data); SV('hubStats', stats); } if (stats.pages.length >= 6) unlock('tour'); }
    if (ev === 'news' && window.ECO) ECO.ev('news');
    if (ev === 'news') { stats.news++; SV('hubStats', stats); if (stats.news >= 5) unlock('news5'); }
    if (ev === 'blog') unlock('blog');
    if (ev === 'theme') unlock('theme');
    if (ev === 'lang') unlock('lang');
    if (ev === 'logo') { stats.logo = (stats.logo || 0) + 1; if (stats.logo >= 7) unlock('secret'); }
  }
  function day() {
    const today = new Date().toISOString().slice(0, 10);
    if (!stats.days.includes(today)) { stats.days.push(today); stats.days = stats.days.slice(-30); SV('hubStats', stats); }
    let run = 1; const ds = new Set(stats.days);
    for (let i = 1; i < 30; i++) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); if (ds.has(d)) run++; else break; }
    if (run >= 3) unlock('streak3'); if (run >= 7) unlock('streak7');
  }

  // ---------- Supabase ----------
  async function initSB() {
    if (!window.supabase) return;
    // общий аккаунт всех игр: ключ miron-auth (как в играх); старый вход Hub переезжает туда сам
    if (window.MIRON) { MIRON.init({ game: 'hub', legacy: [{ key: 'mironhub-auth', prefer: true }] }); try { await MIRON.session({ create: false }); } catch (e) { } }
    sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, storageKey: 'miron-auth', autoRefreshToken: true } });
    const { data } = await sb.auth.getSession();
    if (data && data.session) await onLogin(data.session.user);
    sb.auth.onAuthStateChange((e, s) => { if (e === 'SIGNED_OUT') onLogout(); });
  }
  async function onLogin(user) {
    me = user;
    const r = await sb.from('hub_profiles').select('*').eq('id', me.id).maybeSingle();
    if (r.error && /relation|does not exist|schema cache/i.test(r.error.message)) { sqlMissing = true; C.refresh(); return; }
    prof = r.data;
    if (!prof) { C.refresh(); return; } // нужно выбрать ник
    unlock('signup');
    // локальные достижения → в облако, облачные → локально
    const ra = await sb.from('hub_achievements').select('ach,at').eq('user_id', me.id);
    if (ra.data) for (const x of ra.data) if (!got[x.ach]) got[x.ach] = new Date(x.at).getTime();
    SV('hubAch', got);
    const have = new Set((ra.data || []).map(x => x.ach));
    const miss = Object.keys(got).filter(k => !have.has(k) && A(k)).map(ach => ({ ach }));
    if (miss.length) sb.from('hub_achievements').insert(miss).then(() => {}, () => {});
    syncXP(); syncPlay();
    await loadFriends();
    startRealtime();
    if (window.SOC) SOC.start();
    if (window.ECO) ECO.pull();
    C.refresh();
  }
  function onLogout() {
    if (window.SOC) SOC.stop();
    me = null; prof = null; friends = []; online = {}; unread = {};
    try { presence && sb.removeChannel(presence); myCh && sb.removeChannel(myCh); } catch {}
    presence = myCh = null;
    C.refresh();
  }
  function syncXP() { if (me && prof) { const x = xp(); if (x !== prof.xp) { prof.xp = x; sb.from('hub_profiles').update({ xp: x, last_seen: new Date().toISOString() }).eq('id', me.id).then(() => {}, () => {}); } } }
  function syncPlay() {
    if (!me) return;
    const rows = C.PROJECTS.filter(p => C.info[p.id] && C.info[p.id].installed && C.info[p.id].installed.play).map(p => ({ user_id: me.id, game: p.id, minutes: Math.round(C.info[p.id].installed.play / 60000) }));
    if (rows.length) sb.from('hub_playtime').upsert(rows).then(() => {}, () => {});
  }
  function msgChanged(m) { const z = chatMsgs.find(q => q.id === m.id); if (z) { Object.assign(z, m); if (C.cur().v === 'friends' && !document.querySelector('#chat .srch33:focus,#chat textarea:focus')) drawChat(); } }
  function trackMe() {
    if (!presence || !prof) return;
    const st = window.C33 ? C33.status() : 'on';
    if (st === 'inv') presence.untrack(); else presence.track({ nick: prof.nick, playing: prof.playing || null, st });
  }
  function setPlaying(name) {
    if (!me || !prof) return;
    prof.playing = name;
    sb.from('hub_profiles').update({ playing: name, last_seen: new Date().toISOString() }).eq('id', me.id).then(() => {}, () => {});
    trackMe();
    if (!name) syncPlay();
  }

  async function loadFriends() {
    if (!me) return;
    const r = await sb.from('hub_friends').select('*').or(`a.eq.${me.id},b.eq.${me.id}`);
    friends = (r.data || []).map(f => ({ id: f.a === me.id ? f.b : f.a, status: f.status, incoming: f.b === me.id && f.status === 'pending', outgoing: f.a === me.id && f.status === 'pending', raw: f }));
    const ids = friends.map(f => f.id).filter(id => !profiles[id]);
    if (ids.length) { const p = await sb.from('hub_profiles').select('*').in('id', ids); (p.data || []).forEach(x => profiles[x.id] = x); }
    const ok = friends.filter(f => f.status === 'accepted').length;
    if (ok >= 1) unlock('friend1'); if (ok >= 5) unlock('friend5');
    const u = await sb.from('hub_messages').select('from_id').eq('to_id', me.id).eq('read', false).limit(500);
    unread = {}; (u.data || []).forEach(m => unread[m.from_id] = (unread[m.from_id] || 0) + 1);
  }
  function startRealtime() {
    presence = sb.channel('hub-online', { config: { presence: { key: me.id } } });
    presence.on('presence', { event: 'sync' }, () => {
      const st = presence.presenceState(), prev = online; online = {};
      for (const k in st) online[k] = st[k][0] || {};
      if (window.SOC) SOC.presence(prev, online);
      if (C.cur().v === 'friends') C.refresh(); C.rail();
    }).subscribe(s => { if (s === 'SUBSCRIBED') trackMe(); });

    myCh = sb.channel('hub-me-' + me.id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'hub_messages', filter: 'to_id=eq.' + me.id }, async ({ new: m }) => {
        if (window.SOC && SOC.isBlocked(m.from_id)) return;
        if (chatWith === m.from_id && C.cur().v === 'friends') { chatMsgs.push(m); sb.from('hub_messages').update({ read: true }).eq('id', m.id).then(() => {}); drawChat(); }
        else { unread[m.from_id] = (unread[m.from_id] || 0) + 1; C.rail(); }
        if (window.C33 && C33.quiet(m.from_id)) return;
        sfx.msg();
        hub.ovData && hub.ovData({ ...ovData(), msg: { from: m.from_id, body: m.body } });
        const p = profiles[m.from_id];
        const pv = m.body.startsWith('sticker:') ? t2('стикер', 'sticker') : m.body.startsWith('img:') ? t2('картинка', 'image') : m.body.startsWith('🎮 invite:') ? t2('зовёт в игру', 'game invite') : m.body;
        C.toast(`${p ? p.nick : '…'}: ${pv.slice(0, 80)}`);
        hub.notify(p ? p.nick : 'Miron Hub', pv);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hub_friends' }, async () => { await loadFriends(); C.rail(); if (C.cur().v === 'friends') C.refresh(); })
      .on('broadcast', { event: 'call' }, ({ payload }) => onCallSignal(payload))
      .on('broadcast', { event: 'typing' }, ({ payload }) => window.C33 && C33.onTyping(payload))
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'hub_messages', filter: 'from_id=eq.' + me.id }, ({ new: m }) => msgChanged(m))
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'hub_messages', filter: 'to_id=eq.' + me.id }, ({ new: m }) => msgChanged(m))
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'hub_messages' }, ({ old: m }) => { const i = chatMsgs.findIndex(z => z.id === m.id); if (i >= 0) { chatMsgs.splice(i, 1); if (C.cur().v === 'friends') drawChat(); } })
      .subscribe();
  }

  // ---------- звонки (WebRTC, сигналы через Realtime broadcast) ----------
  const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] };
  async function sendSig(to, payload) {
    const ch = sb.channel('hub-me-' + to);
    await new Promise(res => ch.subscribe(s => { if (s === 'SUBSCRIBED') res(); }));
    await ch.send({ type: 'broadcast', event: 'call', payload: { ...payload, from: me.id } });
    setTimeout(() => sb.removeChannel(ch), 1500);
  }
  async function startCall(to, video) {
    if (call) return;
    let stream;
    try { stream = await (window.C33 ? C33.mic() : navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })); }
    catch { C.toast(t2('Нет доступа к микрофону', 'No microphone access')); return; }
    call = { id: Math.random().toString(36).slice(2), peer: to, stream, out: true, st: 'ring', t0: 0, ice: [] };
    makePC();
    stream.getTracks().forEach(tr => call.pc.addTrack(tr, stream));
    call.vs = call.pc.addTransceiver('video', { direction: 'sendrecv' }).sender;
    if (video) setTimeout(() => camOn(), 0);
    const offer = await call.pc.createOffer(); await call.pc.setLocalDescription(offer);
    await sendSig(to, { kind: 'offer', cid: call.id, sdp: offer, nick: prof.nick });
    unlock('call1');
    drawCall();
    call.timeout = setTimeout(() => { if (call && call.st === 'ring') hang(true); }, 40000);
  }
  function makePC() {
    const pc = new RTCPeerConnection(window.C33 ? C33.ice() : ICE);
    call.pc = pc;
    pc.onicecandidate = e => { if (e.candidate) sendSig(call.peer, { kind: 'ice', cid: call.id, c: e.candidate }); };
    pc.ontrack = e => {
      if (e.track.kind === 'video') { e.track.onunmute = () => { call && (call.rv = true); drawCall(); }; e.track.onmute = () => { call && (call.rv = false); drawCall(); }; return; }
      const a = document.getElementById('callAudio'); if (a) { window.C33 && C33.sink(a); a.srcObject = new MediaStream([e.track]); a.play().catch(() => {}); }
    };
    pc.onconnectionstatechange = () => {
      if (!call) return;
      if (pc.connectionState === 'connected') { call.st = 'on'; call.t0 = Date.now(); stopRing(); drawCall(); }
      if (['failed', 'closed'].includes(pc.connectionState)) { if (pc.connectionState === 'failed') C.toast(t2('Не удалось соединиться: сеть не пропускает звонок', 'Could not connect: the network blocks the call')); hang(false); }
    };
  }
  async function onCallSignal(m) {
    if (m.kind === 'offer') {
      if (call) { sendSig(m.from, { kind: 'busy', cid: m.cid }); return; }
      call = { id: m.cid, peer: m.from, out: false, st: 'incoming', offer: m.sdp, ice: [], nick: m.nick };
      if (!profiles[m.from]) { const p = await sb.from('hub_profiles').select('*').eq('id', m.from).maybeSingle(); if (p.data) profiles[m.from] = p.data; }
      ring(); hub.notify(t2('Входящий звонок', 'Incoming call'), m.nick || ''); hub.focus(); drawCall();
      call.timeout = setTimeout(() => { if (call && call.st === 'incoming') hang(false); }, 40000);
      return;
    }
    if (!call || m.cid !== call.id) return;
    if (m.kind === 'answer') { clearTimeout(call.timeout); await call.pc.setRemoteDescription(m.sdp); call.st = 'connecting'; drawCall(); for (const c of call.ice) call.pc.addIceCandidate(c).catch(() => {}); }
    if (m.kind === 'ice') { if (call.pc && call.pc.remoteDescription) call.pc.addIceCandidate(m.c).catch(() => {}); else call.ice.push(m.c); }
    if (m.kind === 'hang' || m.kind === 'busy' || m.kind === 'decline') { if (m.kind !== 'hang') C.toast(t2('Друг сейчас не может ответить', 'Your friend cannot answer now')); hang(false); }
  }
  async function accept() {
    if (!call || call.st !== 'incoming') return;
    clearTimeout(call.timeout); stopRing();
    try { call.stream = await (window.C33 ? C33.mic() : navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })); }
    catch { C.toast(t2('Нет доступа к микрофону', 'No microphone access')); decline(); return; }
    makePC();
    call.stream.getTracks().forEach(tr => call.pc.addTrack(tr, call.stream));
    await call.pc.setRemoteDescription(call.offer);
    const vt = call.pc.getTransceivers().find(t => t.receiver.track && t.receiver.track.kind === 'video');
    if (vt) { vt.direction = 'sendrecv'; call.vs = vt.sender; }
    for (const c of call.ice) call.pc.addIceCandidate(c).catch(() => {});
    const ans = await call.pc.createAnswer(); await call.pc.setLocalDescription(ans);
    call.st = 'connecting'; drawCall();
    sendSig(call.peer, { kind: 'answer', cid: call.id, sdp: ans });
    unlock('call1');
  }
  function decline() { if (call) sendSig(call.peer, { kind: 'decline', cid: call.id }); hang(false); }
  function hang(notify) {
    if (!call) return;
    if (notify !== false) sendSig(call.peer, { kind: 'hang', cid: call.id });
    clearTimeout(call.timeout); stopRing();
    try { call.pc && call.pc.close(); } catch {}
    try { call.stream && call.stream.getTracks().forEach(tr => tr.stop()); } catch {}
    try { call.cam && call.cam.getTracks().forEach(tr => tr.stop()); call.scr && call.scr.getTracks().forEach(tr => tr.stop()); } catch {}
    clearInterval(call.tick); call = null; drawCall();
  }
  // камера и показ экрана: подменяем видеодорожку без пересогласования
  async function camOn() {
    if (!call || !call.vs) return;
    if (call.cam) { call.cam.getTracks().forEach(t => t.stop()); call.cam = null; await call.vs.replaceTrack(call.scr ? call.scr.getVideoTracks()[0] : null); drawCall(); return; }
    try { call.cam = await navigator.mediaDevices.getUserMedia({ video: window.C33 ? C33.cam() : { width: 1280, height: 720 } }); }
    catch { C.toast(t2('Нет доступа к камере', 'No camera access')); return; }
    if (call.scr) { call.scr.getTracks().forEach(t => t.stop()); call.scr = null; }
    await call.vs.replaceTrack(call.cam.getVideoTracks()[0]); unlock('video1'); drawCall();
  }
  async function screenOn() {
    if (!call || !call.vs) return;
    if (call.scr) { call.scr.getTracks().forEach(t => t.stop()); call.scr = null; await call.vs.replaceTrack(call.cam ? call.cam.getVideoTracks()[0] : null); drawCall(); return; }
    try { call.scr = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false }); }
    catch { C.toast(t2('Показ экрана отменён', 'Screen share cancelled')); return; }
    const tr = call.scr.getVideoTracks()[0]; tr.onended = () => { if (call && call.scr) screenOn(); };
    await call.vs.replaceTrack(tr); unlock('screen1'); drawCall();
  }
  let ringT = null;
  function ring() { stopRing(); sfx.msg(); ringT = setInterval(() => sfx.msg(), 1400); }
  function stopRing() { clearInterval(ringT); ringT = null; }
  function drawCall() {
    let box = document.getElementById('callBox');
    if (!call) { if (box) box.remove(); return; }
    if (!box) { box = C.el('div', ''); box.id = 'callBox'; document.body.append(box); }
    const p = profiles[call.peer] || { nick: call.nick || '…', avatar: '?', color: '#888' };
    const st = { ring: t2('Звоним…', 'Calling…'), incoming: t2('Входящий звонок', 'Incoming call'), connecting: t2('Соединяем…', 'Connecting…'), on: '' }[call.st];
    box.className = 'call ' + call.st;
    const vid = call.st === 'on' && (call.rv || call.cam || call.scr);
    box.className = 'call ' + call.st + (vid ? ' vid' : '');
    box.innerHTML = `<audio id="callAudio" autoplay></audio>${vid ? '<div class="cvid"><video id="callVideo" autoplay playsinline></video><video id="callSelf" autoplay playsinline muted></video></div>' : ''}${avatarHTML(p, 'big')}<div class="ci"><b>${C.escHTML(p.nick)}</b><small class="ct">${st}</small></div><div class="cb"></div>`;
    if (vid) {
      const rv = call.pc.getTransceivers().find(t => t.receiver.track && t.receiver.track.kind === 'video');
      const v = box.querySelector('#callVideo'); if (rv && call.rv) { v.srcObject = new MediaStream([rv.receiver.track]); v.play().catch(() => {}); } else v.hidden = true;
      const me2 = call.scr || call.cam, sv = box.querySelector('#callSelf'); if (me2) { sv.srcObject = me2; sv.play().catch(() => {}); } else sv.hidden = true;
      v.ondblclick = () => v.requestFullscreen && v.requestFullscreen();
    }
    const cb = box.querySelector('.cb');
    const btn = (cls, txt, fn) => { const b = C.el('button', 'cbtn ' + cls, txt); b.onclick = fn; cb.append(b); return b; };
    if (call.st === 'incoming') { btn('ok', ICON('phone'), accept); btn('no', ICON('close'), decline); }
    else {
      if (call.st === 'on') {
        const m = btn('mute' + (call.stream.getAudioTracks()[0].enabled ? '' : ' off'), ICON('mic'), () => { const tr = call.stream.getAudioTracks()[0]; tr.enabled = !tr.enabled; m.classList.toggle('off', !tr.enabled); }); m.title = t2('Микрофон', 'Microphone');
        const c = btn('mute' + (call.cam ? ' on' : ''), ICON('camera'), camOn); c.title = t2('Камера', 'Camera');
        const sc = btn('mute' + (call.scr ? ' on' : ''), ICON('image'), screenOn); sc.title = t2('Показать экран', 'Share screen');
      }
      btn('no', ICON('close'), () => hang(true));
    }
    if (call.st === 'on' && call.pc) { const a = box.querySelector('#callAudio'); const r = call.pc.getReceivers()[0]; if (r && r.track) { a.srcObject = new MediaStream([r.track]); a.play().catch(() => {}); } }
    if (call.st === 'on') { clearInterval(call.tick); call.tick = setInterval(() => { const ct = box.querySelector('.ct'); if (!call || !ct) return; const s = Math.floor((Date.now() - call.t0) / 1000); ct.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000); }
  }

  // ---------- вёрстка ----------
  function avatarHTML(p, cls = '') {
    const a = (p && p.avatar) || '?', fr = p && p.frame && p.frame !== 'none' ? ' fr-' + p.frame : '';
    const url = p && p.avatar_url && p.avatar_url.startsWith(SB_URL + '/storage/') ? p.avatar_url : '';
    return `<span class="ava ${cls}${fr}${url ? ' pic' : ''}" style="--av:${(p && p.color) || '#e0703f'}">${url ? `<img src="${C.escHTML(url)}" alt="">` : C.escHTML(a)}</span>`;
  }
  function chip() {
    const box = C.el('a', 'acc nav');
    if (prof) {
      const x = xp(), l = level(x), pct = Math.min(100, Math.round((x - lvlBase(l)) / (lvlBase(l + 1) - lvlBase(l)) * 100));
      box.innerHTML = `${avatarHTML(prof)}<span class="an"><b>${C.escHTML(prof.nick)}</b><small>${t2('Ур.', 'Lv.')} ${l} <i style="--p:${pct}%"></i></small></span>${window.ECO ? `<span class="acoin">${ECO.COIN}${ECO.coins}</span>` : ''}`;
    } else box.innerHTML = `<span class="ava" style="--av:#5c4c3f">?</span><span class="an"><b>${t2('Войти', 'Sign in')}</b><small>${t2('Профиль · друзья', 'Profile · friends')}</small></span>`;
    box.onclick = () => C.go({ v: 'me' });
    return box;
  }
  const unreadCount = () => Object.values(unread).reduce((a, b) => a + b, 0) + friends.filter(f => f.incoming).length + (window.SOC ? SOC.unread() : 0);

  function field(lbl, inp) { const l = C.el('label', 'fl', `<span>${lbl}</span>`); l.append(inp); return l; }
  function input(type, ph, v = '') { const i = C.el('input'); i.type = type; i.placeholder = ph; i.value = v; i.spellcheck = false; return i; }

  function renderLogin(w) {
    const box = C.el('div', 'auth');
    let mode = 'in';
    const draw = () => {
      box.innerHTML = `<h2>${mode === 'in' ? t2('Вход', 'Sign in') : t2('Регистрация', 'Sign up')}</h2><p class="sub">${t2('Аккаунт нужен для профиля, достижений в облаке, друзей, сообщений и звонков.', 'An account gives you a profile, cloud achievements, friends, messages and calls.')}</p>`;
      const em = input('email', 'email@example.com'), pw = input('password', t2('Пароль, от 6 символов', 'Password, 6+ characters'));
      box.append(field('Email', em), field(t2('Пароль', 'Password'), pw));
      const go = C.el('button', 'btn main', `<span>${mode === 'in' ? t2('Войти', 'Sign in') : t2('Создать аккаунт', 'Create account')}</span>`);
      const msg = C.el('p', 'msg');
      go.onclick = async () => {
        msg.textContent = '…';
        const r = mode === 'in' ? await sb.auth.signInWithPassword({ email: em.value.trim(), password: pw.value }) : await sb.auth.signUp({ email: em.value.trim(), password: pw.value });
        if (r.error) { sfx.err(); msg.textContent = errText(r.error.message); return; }
        if (!r.data.session) { msg.textContent = t2('Готово! Подтверди почту по ссылке из письма и войди.', 'Done! Confirm your email from the letter, then sign in.'); mode = 'in'; return; }
        await onLogin(r.data.user);
      };
      const sw = C.el('a', 'swm', mode === 'in' ? t2('Нет аккаунта? Регистрация', 'No account? Sign up') : t2('Уже есть аккаунт? Войти', 'Have an account? Sign in'));
      sw.onclick = () => { mode = mode === 'in' ? 'up' : 'in'; draw(); };
      const anon = C.el('button', 'btn ghost', `<span>${t2('Без почты, только ник', 'No email, just a nickname')}</span>`);
      anon.onclick = async () => { const r = await sb.auth.signInAnonymously(); if (r.error) { msg.textContent = errText(r.error.message); return; } await onLogin(r.data.user); };
      const row = C.el('div', 'row'); row.append(go, anon);
      box.append(row, msg, sw);
      box.append(C.el('p', 'fine', t2('Без почты аккаунт живёт только на этом компьютере: если выйти, войти обратно не получится.', 'Without email the account lives on this PC only: once you sign out you cannot sign back in.')));
    };
    draw();
    w.append(box);
  }
  function errText(m) {
    if (/Invalid login/i.test(m)) return t2('Неверная почта или пароль', 'Wrong email or password');
    if (/already registered/i.test(m)) return t2('Эта почта уже зарегистрирована, попробуй войти', 'This email is already registered, try signing in');
    if (/Password should/i.test(m)) return t2('Пароль слишком короткий', 'Password is too short');
    if (/Anonymous sign-ins are disabled/i.test(m)) return t2('Вход без почты выключен на сервере', 'Anonymous sign-in is disabled on the server');
    if (/rate limit/i.test(m)) return t2('Слишком часто, подожди минуту', 'Too many tries, wait a minute');
    return m;
  }
  const EMO = ['M', 'A', 'B', 'D', 'K', 'N', 'R', 'S', 'T', 'X', 'Z', '7', '9', '#', '?', '!'];
  const COL = ['#e0703f', '#3f8fd2', '#4bb08a', '#a77bd6', '#2fa3b5', '#d4a63a', '#d0533b', '#6c7a89'];
  function renderNick(w) {
    const box = C.el('div', 'auth');
    let av = 'M', col = COL[0];
    box.innerHTML = `<h2>${t2('Как тебя называть?', 'Pick a nickname')}</h2><p class="sub">${t2('Ник видят друзья. 3–20 символов: буквы, цифры, _ . -', 'Friends see it. 3–20 chars: letters, digits, _ . -')}</p>`;
    const nk = input('text', 'miron1126'); box.append(field(t2('Ник', 'Nickname'), nk));
    const pick = C.el('div', 'avpick'); box.append(pick);
    const drawPick = () => {
      pick.innerHTML = '';
      EMO.forEach(e => { const b = C.el('button', e === av ? 'on' : '', C.escHTML(e)); b.style.setProperty('--av', col); b.onclick = () => { av = e; drawPick(); }; pick.append(b); });
      const cs = C.el('div', 'cols2'); COL.forEach(c => { const b = C.el('button', c === col ? 'on' : ''); b.style.background = c; b.onclick = () => { col = c; drawPick(); }; cs.append(b); }); pick.append(cs);
    };
    drawPick();
    const msg = C.el('p', 'msg');
    const ok = C.el('button', 'btn main', `<span>${t2('Готово', 'Done')}</span>`);
    ok.onclick = async () => {
      const r = await sb.from('hub_profiles').insert({ id: me.id, nick: nk.value.trim(), avatar: av, color: col, xp: xp() }).select().single();
      if (r.error) { sfx.err(); msg.textContent = /duplicate|unique/i.test(r.error.message) ? t2('Такой ник уже занят', 'Nickname taken') : /check/i.test(r.error.message) ? t2('Ник: 3–20 букв или цифр', 'Nickname: 3–20 letters or digits') : r.error.message; return; }
      prof = r.data; if (av !== 'M') unlock('avatar');
      await onLogin(me);
    };
    box.append(ok, msg);
    w.append(box);
  }

  function achGrid(list, all) {
    const g = C.el('div', 'achs');
    list.forEach(a => {
      const has = got[a[0]], hidden = a[7] && !has;
      const c = C.el('div', 'ach' + (has ? ' got' : '')); c.dataset.ach = a[0];
      c.innerHTML = `<i>${ICON(hidden ? 'lock' : a[1])}</i><div><b>${hidden ? t2('Скрытое достижение', 'Hidden achievement') : C.escHTML(L() ? a[3] : a[2])}</b><small>${hidden ? '…' : C.escHTML(L() ? a[5] : a[4])}</small></div><em>${has ? new Date(has).toLocaleDateString(L() ? 'en-GB' : 'ru-RU') : '+' + a[6]}</em>`;
      g.append(c);
    });
    return g;
  }
  function renderMe() {
    const w = C.el('div', 'fade');
    if (!sb) { w.append(C.el('div', 'empty', t2('Онлайн недоступен', 'Online is unavailable'))); return w; }
    if (sqlMissing) w.append(C.el('div', 'empty', t2('Сервер ещё не настроен: нужно запустить Actions → Database в репозитории MironHub.', 'Server is not set up yet: run Actions → Database in the MironHub repo.')));
    else if (!me) renderLogin(w);
    else if (!prof) renderNick(w);
    else { w.append(PROF.view(me.id)); return w; }
    w.append(C.el('div', 'h-sec', `<span class="stamp">${Object.keys(got).filter(A).length}/${ACH.length}</span><h2>${t2('Достижения', 'Achievements')}</h2>`));
    const sorted = [...ACH].sort((a, b) => (got[b[0]] || 0) - (got[a[0]] || 0));
    w.append(achGrid(sorted));
    if (!me) w.append(C.el('p', 'fine', t2('Достижения копятся и без аккаунта. Войди, чтобы их видели друзья.', 'Achievements count without an account too. Sign in so friends can see them.')));
    return w;
  }
  function editProfile() {
    const m = C.el('div', 'modal');
    const box = C.el('div', 'auth');
    let av = prof.avatar, col = prof.color;
    box.innerHTML = `<h2>${t2('Профиль', 'Profile')}</h2>`;
    const nk = input('text', '', prof.nick), bio = input('text', t2('Пара слов о себе', 'A few words about you'), prof.bio || '');
    box.append(field(t2('Ник', 'Nickname'), nk), field(t2('О себе', 'About'), bio));
    const pick = C.el('div', 'avpick'); box.append(pick);
    const drawPick = () => {
      pick.innerHTML = '';
      EMO.forEach(e => { const b = C.el('button', e === av ? 'on' : '', C.escHTML(e)); b.style.setProperty('--av', col); b.onclick = () => { av = e; drawPick(); }; pick.append(b); });
      const cs = C.el('div', 'cols2'); COL.forEach(c => { const b = C.el('button', c === col ? 'on' : ''); b.style.background = c; b.onclick = () => { col = c; drawPick(); }; cs.append(b); }); pick.append(cs);
    };
    drawPick();
    const msg = C.el('p', 'msg');
    const row = C.el('div', 'row');
    const ok = C.el('button', 'btn main', t2('Сохранить', 'Save'));
    const cancel = C.el('button', 'btn ghost', t2('Отмена', 'Cancel')); cancel.onclick = () => m.remove();
    ok.onclick = async () => {
      const r = await sb.from('hub_profiles').update({ nick: nk.value.trim(), bio: bio.value.trim().slice(0, 160), avatar: av, color: col }).eq('id', me.id).select().single();
      if (r.error) { sfx.err(); msg.textContent = /duplicate|unique/i.test(r.error.message) ? t2('Такой ник уже занят', 'Nickname taken') : r.error.message; return; }
      prof = r.data; if (av !== 'M' || col !== COL[0]) unlock('avatar'); m.remove(); C.refresh();
    };
    row.append(ok, cancel); box.append(row, msg);
    m.append(box); m.onclick = e => { if (e.target === m) m.remove(); };
    document.body.append(m);
  }

  // ---------- друзья и чат ----------
  function renderFriends() {
    const w = C.el('div', 'fade friendsv');
    if (!me || !prof) { w.append(C.el('div', 'h-sec', `<h2 style="font-size:30px">${t2('Друзья', 'Friends')}</h2>`)); const e = C.el('div', 'empty', t2('Войди в аккаунт, чтобы добавлять друзей, писать и звонить.', 'Sign in to add friends, chat and call.')); const b = C.el('button', 'btn main', t2('Войти', 'Sign in')); b.onclick = () => C.go({ v: 'me' }); e.append(C.el('br'), b); w.append(e); return w; }
    const wrap = C.el('div', 'fwrap');
    const left = C.el('div', 'flist');
    const add = C.el('div', 'fadd');
    const q = input('text', t2('Ник друга', "Friend's nickname"));
    const ab = C.el('button', 'btn', '+');
    const am = C.el('small', 'msg');
    ab.onclick = async () => {
      const r = await sb.from('hub_profiles').select('*').ilike('nick', q.value.trim()).limit(1).maybeSingle();
      if (!r.data) { am.textContent = t2('Не нашёл такого ника', 'No such nickname'); return; }
      if (r.data.id === me.id) { am.textContent = t2('Это ты :)', "That's you :)"); return; }
      profiles[r.data.id] = r.data;
      const back = friends.find(f => f.id === r.data.id && f.incoming);
      const x = back ? await sb.from('hub_friends').update({ status: 'accepted' }).eq('a', r.data.id).eq('b', me.id) : await sb.from('hub_friends').insert({ b: r.data.id });
      am.textContent = x.error ? (/duplicate/i.test(x.error.message) ? t2('Заявка уже есть', 'Request already sent') : x.error.message) : back ? t2('Теперь вы друзья!', 'You are friends now!') : t2('Заявка отправлена', 'Request sent');
      await loadFriends(); C.refresh();
    };
    q.onkeydown = e => { if (e.key === 'Enter') ab.click(); };
    add.append(q, ab); left.append(add, am);
    const sec = (title, list, fn) => { if (!list.length) return; left.append(C.el('div', 'cap', title)); list.forEach(f => left.append(fn(f))); };
    const row = f => {
      const p = profiles[f.id] || { nick: '…' };
      const on = online[f.id];
      const r = C.el('div', 'fr' + (chatWith === f.id ? ' on' : ''));
      const st = window.C33 ? C33.stText(on) : on ? (on.playing ? t2('играет в ', 'playing ') + on.playing : t2('в сети', 'online')) : t2('не в сети', 'offline');
      const blk = window.SOC && SOC.isBlocked(f.id);
      r.innerHTML = `${avatarHTML(p)}<i class="dot ${window.C33 ? C33.dotCls(on) : on ? (on.playing ? 'play' : 'on') : ''}"></i><span><b>${C.escHTML(p.nick)}</b><small>${C.escHTML(blk ? t2('заблокирован', 'blocked') : st)}</small></span>${unread[f.id] ? `<em>${unread[f.id]}</em>` : ''}`;
      r.onclick = () => openChat(f.id);
      r.querySelector('.ava').onclick = e => { e.stopPropagation(); C.go({ v: 'u', id: f.id }); };
      return r;
    };
    sec(t2('Заявки', 'Requests'), friends.filter(f => f.incoming), f => {
      const p = profiles[f.id] || { nick: '…' };
      const r = C.el('div', 'fr req', `${avatarHTML(p)}<span><b>${C.escHTML(p.nick)}</b><small>${t2('хочет дружить', 'wants to be friends')}</small></span>`);
      const y = C.el('button', 'mini ok', ICON('check')), n = C.el('button', 'mini no', ICON('close'));
      y.onclick = async e => { e.stopPropagation(); await sb.from('hub_friends').update({ status: 'accepted' }).eq('a', f.id).eq('b', me.id); await loadFriends(); C.refresh(); };
      n.onclick = async e => { e.stopPropagation(); await sb.from('hub_friends').delete().eq('a', f.id).eq('b', me.id); await loadFriends(); C.refresh(); };
      r.append(y, n); return r;
    });
    const acc = friends.filter(f => f.status === 'accepted').sort((a, b) => (online[b.id] ? 1 : 0) - (online[a.id] ? 1 : 0));
    sec(t2('Друзья', 'Friends'), acc, row);
    sec(t2('Ждут ответа', 'Pending'), friends.filter(f => f.outgoing), f => { const p = profiles[f.id] || { nick: '…' }; return C.el('div', 'fr dim', `${avatarHTML(p)}<span><b>${C.escHTML(p.nick)}</b><small>${t2('заявка отправлена', 'request sent')}</small></span>`); });
    if (window.SOC) SOC.groupSection(left, chatWith);
    if (window.C33) C33.recs(left).catch(() => {});
    if (!friends.length) left.append(C.el('p', 'fine', t2('Пока пусто. Найди друга по нику: он есть у каждого в профиле.', 'Empty for now. Find a friend by nickname, it is on their profile.')));
    const right = C.el('div', 'chat');
    right.id = 'chat';
    wrap.append(left, right);
    w.append(C.el('div', 'h-sec', `<h2 style="font-size:30px">${t2('Друзья', 'Friends')}</h2><span class="mynick">${t2('Твой ник', 'Your nick')}: <b>${C.escHTML(prof.nick)}</b></span><a data-players>${t2('Все игроки', 'All players')}</a>`), wrap);
    w.querySelector('[data-players]').onclick = () => C.go({ v: 'players' });
    if (window.C33) w.querySelector('.h-sec .mynick').before(C33.statusBtn());
    setTimeout(drawChat, 0);
    return w;
  }
  async function openChat(id) {
    chatWith = id;
    const r = await sb.from('hub_messages').select('*').or(`and(from_id.eq.${me.id},to_id.eq.${id}),and(from_id.eq.${id},to_id.eq.${me.id})`).order('created_at', { ascending: false }).limit(100);
    chatMsgs = (r.data || []).reverse();
    if (unread[id]) { sb.from('hub_messages').update({ read: true }).eq('from_id', id).eq('to_id', me.id).eq('read', false).then(() => {}); delete unread[id]; }
    C.refresh(); C.rail();
  }
  function drawChat() {
    const box = document.getElementById('chat');
    if (!box) return;
    if (!chatWith) { box.innerHTML = `<div class="cempty">${t2('Выбери друга или группу слева', 'Pick a friend or a group on the left')}</div>`; return; }
    if (String(chatWith).startsWith('g:')) { SOC.drawGroup(box, +String(chatWith).slice(2)); return; }
    const p = profiles[chatWith] || { nick: '…' };
    const on = online[chatWith];
    box.innerHTML = `<div class="chead">${avatarHTML(p)}<span><b>${C.escHTML(p.nick)}</b><small>${C.escHTML(window.C33 ? C33.stText(on) : on ? (on.playing ? t2('играет в ', 'playing ') + on.playing : t2('в сети', 'online')) : t2('не в сети', 'offline'))}</small></span></div><div class="cmsgs"></div><div class="cin2"></div>`;
    const callB = C.el('button', 'btn sq', ICON('phone')); callB.title = t2('Позвонить', 'Call'); callB.onclick = () => startCall(chatWith);
    const invB = C.el('button', 'btn sq', ICON('pad')); invB.title = t2('Позвать в игру', 'Invite to a game');
    invB.onclick = () => {
      const menu = C.el('div', 'invmenu');
      C.PROJECTS.filter(p => !p.mobile).forEach(p => { const x = C.el('button', '', `<img src="${p.img}" alt="">${C.escHTML(p.name)}`); x.onclick = async () => { menu.remove(); await quickSend(chatWith, '🎮 invite:' + p.id); openChat(chatWith); }; menu.append(x); });
      invB.after(menu); setTimeout(() => document.addEventListener('click', function f(e) { if (!menu.contains(e.target)) { menu.remove(); document.removeEventListener('click', f); } }), 0);
    };
    const del = C.el('button', 'btn sq ghost', ICON('close')); del.title = t2('Удалить из друзей', 'Remove friend');
    del.onclick = async () => { if (!confirm(t2('Удалить из друзей?', 'Remove this friend?'))) return; await sb.from('hub_friends').delete().or(`and(a.eq.${me.id},b.eq.${chatWith}),and(a.eq.${chatWith},b.eq.${me.id})`); chatWith = null; await loadFriends(); C.refresh(); };
    const vidB = C.el('button', 'btn sq', ICON('camera')); vidB.title = t2('Видеозвонок', 'Video call'); vidB.onclick = () => startCall(chatWith, true);
    const menuB = C.el('button', 'btn sq ghost', ICON('flag')); menuB.title = t2('Ещё', 'More'); menuB.onclick = e => { e.stopPropagation(); SOC.userMenu(menuB, chatWith); };
    box.querySelector('.chead').append(invB, callB, vidB, menuB, del);
    if (window.C33) invB.before(C33.searchBtn(box.querySelector('.chead'), () => box.querySelector('.cmsgs')));
    const hb = box.querySelector('.chead b'); hb.style.cursor = 'pointer'; hb.title = t2('Открыть профиль', 'Open profile'); hb.onclick = () => C.go({ v: 'u', id: chatWith });
    const ms = box.querySelector('.cmsgs');
    let lastDay = '';
    const shown = chatMsgs.filter(m => !(window.SOC && SOC.isBlocked(m.from_id) && m.from_id !== me.id));
    shown.forEach(m => {
      const d = new Date(m.created_at), day = d.toLocaleDateString(L() ? 'en-GB' : 'ru-RU');
      if (day !== lastDay) { ms.append(C.el('div', 'cday', day)); lastDay = day; }
      const iv = /^🎮 invite:([a-z]+)$/.exec(m.body), ip = iv && C.P(iv[1]);
      const b = C.el('div', 'msg2 ' + (m.from_id === me.id ? 'mine' : '') + (ip ? ' invite' : ''), `<p></p><small>${d.toLocaleTimeString(L() ? 'en-GB' : 'ru-RU', { hour: '2-digit', minute: '2-digit' })}</small>`);
      if (ip) {
        b.style.setProperty('--c', ip.color);
        b.querySelector('p').innerHTML = `<img src="${ip.img}" alt=""><span><b>${m.from_id === me.id ? t2('Ты позвал в ', 'You invited to ') : t2('Зовёт в ', 'Invites you to ')}${C.escHTML(ip.name)}</b><small>${t2('приглашение в игру', 'game invite')}</small></span>`;
        if (m.from_id !== me.id) { const pb = C.el('button', 'btn main', '▶ ' + t2('Играть', 'Play')); pb.onclick = () => C.go({ v: 'p', id: ip.id }); b.querySelector('p').append(pb); }
      } else SOC.fill(b.querySelector('p'), m);
      b.dataset.mid = m.id;
      ms.append(b);
    });
    if (!chatMsgs.length) ms.append(C.el('div', 'cempty', t2('Сообщений пока нет.', 'No messages yet.')));
    if (window.C33) C33.decorate(ms, { kind: 'dm', peer: chatWith, list: chatMsgs, reload: () => drawChat() });
    ms.scrollTop = ms.scrollHeight;
    SOC.reacts('dm', shown, ms).then(() => { ms.scrollTop = ms.scrollHeight; });
    const inp = C.el('textarea'); inp.rows = 1; inp.placeholder = t2('Сообщение…', 'Message…'); inp.maxLength = 2000;
    const send = C.el('button', 'btn main sq', ICON('send'));
    const doSend = async (raw) => {
      const typed = typeof raw !== 'string';
      const body = (typed ? inp.value : raw).trim(); if (!body) return;
      if (typed) inp.value = '';
      const r = await sb.from('hub_messages').insert({ to_id: chatWith, body, ...(window.C33 ? C33.takeReply('dm') : {}) }).select().single();
      if (r.error) { sfx.err(); C.toast(r.error.message); if (typed) inp.value = body; return; }
      chatMsgs.push(r.data); stats.sent = (stats.sent || 0) + 1; SV('hubStats', stats); window.ECO && ECO.ev('msg');
      unlock('chat1'); if (stats.sent >= 100) unlock('chat100');
      drawChat(); const ni = document.querySelector('#chat textarea'); if (ni) ni.focus();
    };
    send.onclick = () => doSend();
    inp.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); doSend(); } };
    box.querySelector('.cin2').append(inp, send);
    SOC.composer(box.querySelector('.cin2'), b => doSend(b));
    if (window.C33) C33.composer(box.querySelector('.cin2'), b => doSend(b), { kind: 'dm', peer: chatWith, list: chatMsgs, reload: () => drawChat() });
  }

  // ---------- данные для оверлея ----------
  function ovData() {
    const x = xp(), l = level(x);
    const fr = friends.filter(f => f.status === 'accepted').map(f => { const p = profiles[f.id] || {}; const on = online[f.id]; return { id: f.id, nick: p.nick || '…', avatar: p.avatar || '?', color: p.color || '#888', online: !!on, playing: on && on.playing || null, unread: unread[f.id] || 0 }; })
      .sort((a, b) => (b.online - a.online) || (b.unread - a.unread));
    const recent = Object.entries(got).filter(([k]) => A(k)).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, at]) => { const a = A(k); return { id: k, icon: a[1], name: L() ? a[3] : a[2], at }; });
    const per = {};
    for (const p of C.PROJECTS) { const a = A('play_' + p.id); if (a) per[p.id] = { icon: a[1], name: L() ? a[3] : a[2], desc: L() ? a[5] : a[4], got: !!got[a[0]] }; }
    const next = ACH.filter(a => !got[a[0]] && !a[7]).slice(0, 4).map(a => ({ icon: a[1], name: L() ? a[3] : a[2], desc: L() ? a[5] : a[4], xp: a[6] }));
    const all = ACH.map(a => ({ id: a[0], icon: a[7] && !got[a[0]] ? '?' : a[1], name: a[7] && !got[a[0]] ? (L() ? 'Hidden' : 'Скрытое') : (L() ? a[3] : a[2]), desc: a[7] && !got[a[0]] ? '…' : (L() ? a[5] : a[4]), got: !!got[a[0]] }));
    return { all, me: prof ? { nick: prof.nick, avatar: prof.avatar, color: prof.color, level: l, xp: x, next: lvlBase(l + 1), base: lvlBase(l) } : null, friends: fr, recent, per, next, got: Object.keys(got).filter(A).length, total: ACH.length };
  }
  async function quickSend(to, body) {
    if (!me || !body) return;
    const r = await sb.from('hub_messages').insert({ to_id: to, body: body.slice(0, 2000) }).select().single();
    if (!r.error) { if (chatWith === to) chatMsgs.push(r.data); stats.sent = (stats.sent || 0) + 1; SV('hubStats', stats); unlock('chat1'); if (stats.sent >= 100) unlock('chat100'); }
  }
  async function lastMsgs(id) {
    if (!me) return [];
    const r = await sb.from('hub_messages').select('*').or(`and(from_id.eq.${me.id},to_id.eq.${id}),and(from_id.eq.${id},to_id.eq.${me.id})`).order('created_at', { ascending: false }).limit(12);
    return (r.data || []).reverse().map(m => ({ mine: m.from_id === me.id, body: m.body, at: m.created_at }));
  }

  window.ACC = {
    ovData, quickSend, lastMsgs, call: id => startCall(id),
    async init(ctx) { C = ctx; window.ECO && ECO.init(ctx); window.PROF && PROF.init(ctx); window.SOC && SOC.init(ctx); day(); checkAll(); try { await initSB(); } catch (e) { console.warn(e); } },
    chip, track, unreadCount, renderMe, renderFriends, checkAll, syncPlay,
    get user() { return me; },
    _: { get sb() { return sb; }, get me() { return me; }, get prof() { return prof; }, set prof(v) { prof = v; }, get got() { return got; }, get friends() { return friends; }, get online() { return online; },
      achGrid, ACH, A, xp, level, lvlBase, totalPlay, unlock, avatarHTML, profiles, t2, input, field, editProfile: () => editProfile(), signOut: async () => { if (me.is_anonymous && !confirm(t2('Аккаунт без почты нельзя вернуть после выхода. Выйти?', 'A no-email account cannot be restored after signing out. Sign out?'))) return; await sb.auth.signOut(); onLogout(); },
      chat: id => { chatWith = id; C.go({ v: 'friends' }); openChat(id); },
      setChat: id => { chatWith = id; chatMsgs = []; }, getChat: () => chatWith,
      countSent: () => { window.ECO && ECO.ev('msg'); stats.sent = (stats.sent || 0) + 1; SV('hubStats', stats); unlock('chat1'); if (stats.sent >= 100) unlock('chat100'); },
      retrack: () => trackMe(),
      notifyGames: () => !(C.settings && C.settings().notifyGames === false), call: id => startCall(id), loadFriends, SB_URL }
  };
})();
