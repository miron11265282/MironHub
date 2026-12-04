// Miron Hub 2.3 — монеты, ежедневные награды и задания, магазин, карточки проектов, сезонный пропуск
(function () {
  let C = null, W = null, syncT = null;
  const X = () => ACC._;
  const t2 = (ru, en) => (C.L() ? en : ru);
  const E = s => C.escHTML(s == null ? '' : String(s));
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const LS = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const COIN = '<svg class="i coin" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#d9a93c" stroke="#8a6416" stroke-width="1.6"/><circle cx="12" cy="12" r="6.2" fill="none" stroke="#f6d47a" stroke-width="1.4"/><path d="M9.5 15.5v-7l2.5 3.3 2.5-3.3v7" fill="none" stroke="#6b4a0c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const money = n => `<span class="money">${COIN}<b>${Number(n).toLocaleString('ru-RU')}</b></span>`;

  // ---------- сезон ----------
  const SEASONS = [
    [{ id: 's1', ru: 'Сезон 1 · Зимняя мастерская', en: 'Season 1 · Winter workshop', end: '2027-03-01', per: 120 }, [
      [60, 'coins'], ['pack', 'any'], [80, 'coins'], ['color:#9fd3ff', 'item'], [100, 'coins'], ['pack', 'any'], [120, 'coins'], ['title:winter', 'item'], [140, 'coins'], ['pack', 'any'],
      [160, 'coins'], ['bg:x_xp', 'item'], [180, 'coins'], ['pack', 'any'], [200, 'coins'], ['color:#f2f6fa', 'item'], [250, 'coins'], ['pack', 'any'], [300, 'coins'], ['title:s1', 'item'],
      // новогодняя часть
      ['frame:x_snow', 'item'], [200, 'coins'], ['pack', 'any'], ['theme:snow', 'item'], [250, 'coins'], ['pack', 'any'], ['title:newyear', 'item'], [300, 'coins'], ['pack', 'any'], ['frame:x_garland', 'item']]],
    [{ id: 's2', ru: 'Сезон 2 · Весенний апгрейд', en: 'Season 2 · Spring upgrade', end: '2027-06-01', per: 130 }, [
      [70, 'coins'], ['pack', 'any'], [90, 'coins'], ['color:#7fd18b', 'item'], [110, 'coins'], ['frame:x_bloom', 'item'], [130, 'coins'], ['pack', 'any'], [150, 'coins'], ['title:spring', 'item'],
      [170, 'coins'], ['pack', 'any'], [190, 'coins'], ['theme:ocean', 'item'], [220, 'coins'], ['pack', 'any'], [250, 'coins'], ['color:#ffb3c7', 'item'], [300, 'coins'], ['title:s2', 'item']]]
  ];
  const [SEASON, TIERS] = SEASONS.find(s => Date.now() < new Date(s[0].end).getTime()) || SEASONS[SEASONS.length - 1];
  // ---------- магазин ----------
  const SHOP = [
    ['color:#e8613c', 120, 'Цвет ника: огонь', 'Name colour: fire'], ['color:#57a7e0', 120, 'Цвет ника: небо', 'Name colour: sky'], ['color:#8fbf5a', 120, 'Цвет ника: плата', 'Name colour: PCB'],
    ['color:#d9a93c', 200, 'Цвет ника: золото', 'Name colour: gold'], ['color:#a77bd6', 150, 'Цвет ника: сирень', 'Name colour: lilac'],
    ['title:solder', 200, 'Титул «Мастер пайки»', 'Title "Solder master"'], ['title:flash', 200, 'Титул «Прошивальщик»', 'Title "Flasher"'], ['title:retro', 200, 'Титул «Ретро-сборщик»', 'Title "Retro builder"'],
    ['title:hacker', 250, 'Титул «Взломщик»', 'Title "Hacker"'], ['title:collector', 300, 'Титул «Коллекционер»', 'Title "Collector"'],
    ['bg:x_desk', 300, 'Фон: стол PhoneLogy', 'Background: PhoneLogy desk'], ['bg:x_service', 300, 'Фон: сервис Flash Lab', 'Background: Flash Lab service'], ['bg:x_garage', 300, 'Фон: гараж Flash Lab', 'Background: Flash Lab garage'],
    ['bg:x_city', 300, 'Фон: город TechShop', 'Background: TechShop city'], ['bg:x_club', 300, 'Фон: клуб TechShop', 'Background: TechShop club'],
    ['frame:x_pulse', 350, 'Рамка «Пульс»', 'Frame "Pulse"'], ['frame:x_dash', 300, 'Рамка «Строчка в движении»', 'Frame "Moving stitch"'], ['frame:x_rainbow', 600, 'Рамка «Спектр»', 'Frame "Spectrum"'],
    ['theme:ember', 700, 'Набор «Угли»: тема, обои и звуки', 'Bundle "Embers": theme, wallpaper and sounds'], ['theme:ocean', 700, 'Набор «Океан»: тема, обои и звуки', 'Bundle "Ocean": theme, wallpaper and sounds'],
    ['pack', 100, 'Набор из 3 карточек', 'Pack of 3 cards']
  ];
  const TITLES = { solder: ['Мастер пайки', 'Solder master'], flash: ['Прошивальщик', 'Flasher'], retro: ['Ретро-сборщик', 'Retro builder'], hacker: ['Взломщик', 'Hacker'], collector: ['Коллекционер', 'Collector'], winter: ['Зимний мастер', 'Winter master'], s1: ['Ветеран сезона 1', 'Season 1 veteran'], newyear: ['Дед Паяльник', 'Solder Claus'], spring: ['Весенний апгрейд', 'Spring upgrade'], s2: ['Ветеран сезона 2', 'Season 2 veteran'], lucky: ['Везунчик', 'Lucky one'], trader: ['Торговец', 'Trader'] };
  // ---------- карточки: 5 у каждого проекта, арт = кадр игры ----------
  const CARDS = {
    phonelogy: [['Стол', 'Desk', '20% 40%'], ['Клиентка Аня', 'Client Anya', '92% 25%'], ['Плата', 'Board', '45% 45%'], ['Поток деталей', 'Parts', '72% 20%'], ['Заказ', 'Order', '92% 75%']],
    flashlab: [['Плата', 'Board', '50% 45%'], ['Батарея', 'Battery', '42% 30%'], ['Корпус', 'Shell', '75% 55%'], ['Коврик', 'Mat', '12% 80%'], ['Пинцет', 'Tweezers', '62% 18%']],
    techshop: [['Windows XP', 'Windows XP', '45% 40%'], ['Почта', 'Mail', '60% 45%'], ['Рабочий стол', 'Desktop', '20% 35%'], ['Кот', 'Cat', '97% 92%'], ['Меню', 'Menu', '50% 5%']],
    numerology: [['Число дня', 'Number of the day', '75% 25%'], ['Плитки', 'Tiles', '75% 70%'], ['Синий', 'Blue', '10% 50%'], ['Аффирмация', 'Affirmation', '80% 40%'], ['Меню', 'Menu', '75% 98%']],
    mess: [['Чаты', 'Chats', '20% 30%'], ['Окно', 'Window', '55% 50%'], ['Кнопка', 'Button', '50% 90%'], ['Небо', 'Sky', '5% 10%'], ['Профиль', 'Profile', '90% 90%']],
    techverse: [['Windows 11', 'Windows 11', '50% 35%'], ['Сведения', 'About', '55% 50%'], ['Обои', 'Wallpaper', '90% 40%'], ['Панель', 'Taskbar', '50% 95%'], ['Значки', 'Icons', '5% 25%']],
    cooking: [['Сковорода', 'Frying pan', '47% 55%'], ['Разделочная доска', 'Cutting board', '14% 45%'], ['Кладовая', 'Pantry', '13% 85%'], ['Гость', 'Guest', '57% 14%'], ['Рецепт', 'Recipe', '90% 40%']],
    signallost: [['Старый телефон', 'Old phone', '30% 40%'], ['Удалённые фото', 'Deleted photos', '70% 30%'], ['Голосовая заметка', 'Voice memo', '50% 70%'], ['Улика', 'Clue', '85% 55%'], ['Дело закрыто', 'Case closed', '15% 85%']],
    party: [['Доска', 'Board', '50% 50%'], ['Кубик', 'Dice', '30% 40%'], ['Звезда', 'Star', '70% 30%'], ['Монеты', 'Coins', '20% 80%'], ['Мини-игра', 'Mini-game', '85% 70%']]
  };
  const cardId = (g, i) => g + '.' + i;

  // ---------- кошелёк ----------
  function fresh() { return { coins: 50, rev: 0, daily: { last: '', streak: 0 }, quests: { day: '', list: [], done: {} }, cards: {}, inv: [], season: { id: SEASON.id, xp: 0, claimed: [] }, playDrop: {}, earned: 0 }; }
  function load() { W = Object.assign(fresh(), LS('hubWallet', {})); if (W.season.id !== SEASON.id) W.season = { id: SEASON.id, xp: 0, claimed: [] }; rollQuests(); }
  function save(nosync) { W.rev++; localStorage.setItem('hubWallet', JSON.stringify(W)); if (!nosync) { clearTimeout(syncT); syncT = setTimeout(push, 1500); } }
  async function push() { const x = X(); if (!x.me || !x.sb) return; const { coins, ...data } = W; await x.sb.from('hub_wallet').upsert({ user_id: x.me.id, coins, data, updated_at: new Date().toISOString() }).then(() => {}, () => {}); }
  async function pull() {
    const x = X(); if (!x.me || !x.sb) return;
    const r = await x.sb.from('hub_wallet').select('*').eq('user_id', x.me.id).maybeSingle();
    if (r.data && r.data.data && (r.data.data.rev || 0) > W.rev) { W = Object.assign(fresh(), r.data.data, { coins: r.data.coins }); save(true); C.rail(); }
    else push();
  }
  function add(n, why) {
    if (!n) return;
    W.coins += n; if (n > 0) { W.earned += n; W.season.xp += n; }
    save(); C.rail();
    if (n > 0 && why) toastCoins(n, why);
  }
  function toastCoins(n, why) {
    const d = C.el('div', 'coinpop', `${COIN}<b>+${n}</b><span>${E(why)}</span>`);
    document.body.append(d); setTimeout(() => d.classList.add('out'), 2400); setTimeout(() => d.remove(), 2800);
  }

  // ---------- ежедневное ----------
  const DAILY = [10, 15, 20, 25, 30, 40, 60];
  function canDaily() { return W.daily.last !== today(); }
  function claimDaily() {
    if (!canDaily()) return;
    const y = new Date(Date.now() - 864e5); const ys = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
    W.daily.streak = W.daily.last === ys ? W.daily.streak % 7 + 1 : 1; W.daily.last = today();
    add(DAILY[W.daily.streak - 1], t2('Ежедневная награда', 'Daily reward')); sfx.done();
  }
  const QPOOL = [
    ['launch', 1, 25, 'Запусти любую игру', 'Launch any game'], ['play30', 30, 40, 'Поиграй 30 минут', 'Play for 30 minutes'], ['msg', 5, 25, 'Отправь 5 сообщений', 'Send 5 messages'],
    ['news', 1, 15, 'Загляни в новости', 'Check the news'], ['pages', 3, 20, 'Открой 3 страницы проектов', 'Open 3 project pages'], ['react', 2, 20, 'Поставь 2 реакции', 'Give 2 reactions'],
    ['sticker', 1, 15, 'Отправь стикер', 'Send a sticker'], ['profile', 1, 15, 'Открой профиль друга', "Open a friend's profile"], ['web', 1, 20, 'Сыграй в браузере', 'Play in the browser']
  ];
  function rollQuests() {
    if (W.quests.day === today()) return;
    const seed = [...today()].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7);
    const pool = [...QPOOL]; const list = [];
    for (let i = 0, s = seed; i < 3; i++) { s = (s * 1103515245 + 12345) >>> 0; list.push(pool.splice(s % pool.length, 1)[0][0]); }
    W.quests = { day: today(), list, done: {}, prog: {} };
    save(true);
  }
  function ev(kind, n = 1) {
    if (!W) return;
    window.E34 && E34.wev(kind, n);
    rollQuests();
    if (!W.quests.list.includes(kind) || W.quests.done[kind]) return;
    const q = QPOOL.find(z => z[0] === kind);
    W.quests.prog = W.quests.prog || {};
    W.quests.prog[kind] = (W.quests.prog[kind] || 0) + n;
    if (W.quests.prog[kind] >= q[1]) { W.quests.done[kind] = 1; add(q[2], t2('Задание: ', 'Quest: ') + (C.L() ? q[4] : q[3])); if (Object.keys(W.quests.done).length === 3) add(30, t2('Все задания дня', 'All daily quests')); }
    else save();
  }

  // ---------- игровое время → монеты и карточки ----------
  function onPlay() {
    W.playDrop = W.playDrop || {};
    for (const p of C.PROJECTS) {
      const d = C.info[p.id]; if (!d || !d.installed || !d.installed.play) continue;
      const mins = Math.floor(d.installed.play / 60000), seen = W.playDrop[p.id];
      if (seen == null) { W.playDrop[p.id] = mins; continue; } // не платим за то, что наиграно до 2.3
      const gained = mins - seen; if (gained <= 0) continue;
      const before = Math.floor(seen / 30), after = Math.floor(mins / 30);
      W.playDrop[p.id] = mins;
      W.dayPlay = W.dayPlay && W.dayPlay.d === today() ? W.dayPlay : { d: today(), n: 0 };
      const coins = Math.min(Math.floor(gained / 10), Math.max(0, 150 - W.dayPlay.n)); W.dayPlay.n += coins;
      window.E34 && E34.wev('play', gained);
      if (coins) add(coins, t2('Время в ', 'Time in ') + p.name);
      if (CARDS[p.id]) for (let i = before; i < after; i++) dropCard(p.id);
      ev('play30', gained);
    }
    save();
  }
  function dropCard(g) {
    const i = Math.floor(Math.random() * 5), foil = Math.random() < .05, id = cardId(g, i) + (foil ? '*' : '');
    W.cards[id] = (W.cards[id] || 0) + 1; save();
    const c = CARDS[g][i], p = C.P(g);
    const d = C.el('div', 'coinpop card', `<span class="mini-card${foil ? ' foil' : ''}" style="background-image:url(${p.shot});background-position:${c[2]}"></span><span><small>${foil ? t2('Фольга! ', 'Foil! ') : ''}${t2('Новая карточка', 'New card')} · ${E(p.name)}</small><b>${E(C.L() ? c[1] : c[0])}</b></span>`);
    document.body.append(d); setTimeout(() => d.classList.add('out'), 3200); setTimeout(() => d.remove(), 3600);
    if (foil) X().unlock('foil1');
    return id;
  }
  function openPack() {
    const got = []; for (let k = 0; k < 3; k++) { const cp = C.PROJECTS.filter(p => CARDS[p.id]), g = cp[Math.floor(Math.random() * cp.length)].id; got.push(dropCard(g)); }
    return got;
  }
  function craft(g) {
    const ids = CARDS[g].map((_, i) => cardId(g, i));
    if (!ids.every(id => W.cards[id] > 0)) return;
    ids.forEach(id => { W.cards[id]--; });
    W.badges = W.badges || {}; W.badges[g] = (W.badges[g] || 0) + 1;
    add(100, t2('Значок ', 'Badge ') + C.P(g).name);
    X().unlock('card_' + g);
    sfx.done(); save();
  }

  // ---------- покупки ----------
  const own = id => !!W && W.inv.includes(id);
  function buy(id, price) {
    if (id !== 'pack' && own(id)) return;
    if (window.E34) price = E34.price(id, price);
    if (W.coins < price) { sfx.err(); C.toast(t2('Не хватает монет', 'Not enough coins')); return; }
    W.coins -= price;
    W.hist = [{ id, price, at: Date.now() }, ...(W.hist || [])].slice(0, 100);
    if (id === 'pack') openPack(); else W.inv.push(id);
    save(); C.rail(); sfx.done();
  }
  async function equip(kind, val) {
    const x = X(); if (!x.me || !x.prof) { C.toast(t2('Войди в аккаунт', 'Sign in first')); return; }
    if (kind === 'theme') { window.E34 && E34.applyBundle(val); return; }
    const upd = kind === 'color' ? { name_color: val } : kind === 'frame' ? { frame: val || 'none' } : { title: val };
    const r = await x.sb.from('hub_profiles').update(upd).eq('id', x.me.id).select().single();
    if (r.error) { C.toast(/column/i.test(r.error.message) ? t2('Нужно обновить базу: Actions → Database в репозитории MironHub', 'Database update needed: Actions → Database in the MironHub repo') : r.error.message); return; }
    Object.assign(x.prof, r.data); C.refresh();
  }

  // ---------- экран «Награды и магазин» ----------
  function view(tab = 'daily') {
    const w = C.el('div', 'fade eco');
    w.append(C.el('div', 'h-sec', `<h2 style="font-size:30px">${t2('Награды и магазин', 'Rewards and store')}</h2><span class="balance">${money(W.coins)}</span>`));
    const tabs = C.el('div', 'tabs');
    [['daily', t2('Награды', 'Rewards')], ['wheel', t2('Колесо', 'Wheel')], ['shop', t2('Магазин', 'Store')], ['cases', t2('Кейсы', 'Cases')], ['cards', t2('Карточки', 'Cards')], ['market', t2('Рынок', 'Market')], ['trade', t2('Обмен и подарки', 'Trades and gifts')], ['pass', t2('Пропуск', 'Pass')], ['hist', t2('Покупки', 'Purchases')]].forEach(([k, n]) => { const b = C.el('button', tab === k ? 'on' : '', n); b.onclick = () => C.go({ v: 'store', tab: k }); tabs.append(b); });
    w.append(tabs);
    if (window.E34 && E34.tab(tab, w)) {} else if (tab === 'daily') { daily(w); window.E34 && E34.weekly(w); } else if (tab === 'shop') { window.E34 && E34.shopTop(w); shop(w); } else if (tab === 'cards') cards(w); else pass(w);
    if (window.E34) w.querySelector('.h-sec').append(E34.donate());
    return w;
  }
  function daily(w) {
    rollQuests();
    const box = C.el('section', 'eco-box');
    box.innerHTML = `<h3>${t2('Ежедневная награда', 'Daily reward')}<em>${t2('серия', 'streak')}: ${W.daily.streak}</em></h3>`;
    const row = C.el('div', 'days');
    const next = canDaily() ? (W.daily.last && W.daily.streak ? W.daily.streak % 7 : 0) : -1;
    DAILY.forEach((n, i) => { const done = !canDaily() ? i < W.daily.streak : i < next; row.append(C.el('div', 'day' + (done ? ' done' : '') + (i === next ? ' now' : ''), `<small>${t2('День', 'Day')} ${i + 1}</small>${COIN}<b>${n}</b>`)); });
    box.append(row);
    const b = C.el('button', 'btn main', canDaily() ? t2('Забрать', 'Claim') : t2('Завтра будет ещё', 'Come back tomorrow'));
    b.disabled = !canDaily(); b.onclick = () => { claimDaily(); C.refresh(); };
    box.append(b); w.append(box);
    const qb = C.el('section', 'eco-box', `<h3>${t2('Задания на сегодня', "Today's quests")}<em>${t2('новые в полночь', 'new at midnight')}</em></h3>`);
    W.quests.list.forEach(k => {
      const q = QPOOL.find(z => z[0] === k), pr = Math.min(q[1], (W.quests.prog || {})[k] || 0), done = W.quests.done[k];
      qb.append(C.el('div', 'quest' + (done ? ' done' : ''), `${ICON(done ? 'check' : 'flag')}<div><b>${E(C.L() ? q[4] : q[3])}</b><i><s style="width:${pr / q[1] * 100}%"></s></i></div><span>${money(q[2])}</span>`));
    });
    qb.append(C.el('p', 'fine', t2('Монеты также дают достижения (половина их опыта) и время в играх: 1 монета за 10 минут. Каждые 30 минут в игре выпадает её карточка.', 'Coins also come from achievements (half their XP) and play time: 1 coin per 10 minutes. Every 30 minutes in a game drops one of its cards.')));
    w.append(qb);
  }
  function shop(w) {
    const x = X(), g = C.el('div', 'shopg');
    const extra = W.inv.filter(i => !SHOP.some(z => z[0] === i)).map(i => { const [k, v] = i.split(':'); return [i, 0, k === 'title' ? 'Титул «' + TITLES[v][0] + '» (сезон)' : k === 'color' ? 'Цвет ника (сезон)' : k === 'frame' ? 'Рамка (сезон)' : k === 'theme' ? 'Набор оформления (сезон)' : 'Фон профиля (сезон)', k === 'title' ? 'Title "' + TITLES[v][1] + '" (season)' : k === 'color' ? 'Name colour (season)' : k === 'frame' ? 'Frame (season)' : k === 'theme' ? 'Theme bundle (season)' : 'Profile background (season)']; });
    [...extra, ...SHOP].forEach(([id, price, ru, en]) => {
      const [kind, val] = id.split(':'), has = own(id);
      const prev = window.E34 && E34.prev(kind, val) ? E34.prev(kind, val) : kind === 'color' ? `<div class="sp-prev"><b style="color:${val}">${E(x.prof ? x.prof.nick : 'miron1126')}</b></div>` : kind === 'title' ? `<div class="sp-prev"><span class="ptitle">${E(TITLES[val][C.L() ? 1 : 0])}</span></div>` : kind === 'bg' ? `<div class="sp-prev img" style="background-image:url(img/shots/${val}.jpg)"></div>` : `<div class="sp-prev packs"><span></span><span></span><span></span></div>`;
      const c = C.el('div', 'shopi' + (has ? ' own' : ''), `${prev}<div class="sp-b"><b>${E(C.L() ? en : ru)}</b></div>`);
      const act = C.el('div', 'sp-a');
      const pr = window.E34 ? E34.price(id, price) : price;
      if (!has) { const b = C.el('button', 'btn' + (W.coins >= pr ? ' main' : ''), money(pr) + (pr < price ? `<s class="old">${price}</s>` : '')); b.onclick = () => { buy(id, price); C.refresh(); }; act.append(b); }
      else if (kind === 'color' || kind === 'title' || kind === 'frame' || kind === 'theme') {
        const on = kind === 'color' ? x.prof && x.prof.name_color === val : kind === 'frame' ? x.prof && x.prof.frame === val : kind === 'theme' ? window.E34 && E34.bundleOn(val) : x.prof && x.prof.title === val;
        const b = C.el('button', 'btn' + (on ? '' : ' main'), on ? t2('Снять', 'Remove') : t2('Надеть', 'Equip')); b.onclick = () => equip(kind, on ? null : val); act.append(b);
      } else act.append(C.el('small', 'fine', t2('Выбери в оформлении профиля', 'Pick it in profile customization')));
      c.append(act); g.append(c);
    });
    w.append(g);
  }
  function cards(w) {
    if (window.E34) E34.album(w);
    w.append(C.el('p', 'fine', t2('Собери все 5 карточек проекта, чтобы сделать его значок: +100 монет и достижение. Значок можно собирать снова, он растёт в уровне.', 'Collect all 5 cards of a project to craft its badge: +100 coins and an achievement. Badges can be crafted again to level up.')));
    C.PROJECTS.filter(p => CARDS[p.id]).forEach(p => {
      const sec = C.el('section', 'eco-box');
      const n = CARDS[p.id].filter((_, i) => W.cards[cardId(p.id, i)] > 0).length, lvl = (W.badges || {})[p.id] || 0;
      sec.innerHTML = `<h3>${E(p.name)}<em>${n} / 5${lvl ? ' · ' + t2('значок ур. ', 'badge lv ') + lvl : ''}</em></h3>`;
      const row = C.el('div', 'cardrow');
      CARDS[p.id].forEach((c, i) => { const k = W.cards[cardId(p.id, i)] || 0, f = W.cards[cardId(p.id, i) + '*'] || 0; row.append(C.el('div', 'tcard' + (k || f ? '' : ' none') + (f ? ' foil' : ''), `<span class="art" style="background-image:url(${p.shot});background-position:${c[2]}"></span><b>${E(C.L() ? c[1] : c[0])}</b>${k > 1 ? `<em>×${k}</em>` : ''}${f ? `<i class="fl">${t2('фольга', 'foil')}${f > 1 ? ' ×' + f : ''}</i>` : ''}`)); });
      const cb = C.el('button', 'btn' + (n === 5 ? ' main' : ''), t2('Собрать значок', 'Craft badge')); cb.disabled = n < 5; cb.onclick = () => { craft(p.id); C.refresh(); };
      row.append(cb); sec.append(row); w.append(sec);
    });
  }
  function pass(w) {
    const lv = Math.min(TIERS.length, Math.floor(W.season.xp / SEASON.per));
    const left = Math.max(0, Math.ceil((new Date(SEASON.end) - Date.now()) / 864e5));
    const head = C.el('section', 'eco-box pass-h', `<h3>${E(C.L() ? SEASON.en : SEASON.ru)}<em>${t2('осталось дней', 'days left')}: ${left}</em></h3><p class="fine">${t2('Очки сезона = заработанные монеты. Каждые', 'Season points = coins earned. Every')} ${SEASON.per} ${t2('очков открывают новый уровень.', 'points unlock a tier.')}</p><div class="pbar"><s style="width:${Math.min(100, W.season.xp / (SEASON.per * TIERS.length) * 100)}%"></s></div><small>${W.season.xp} / ${SEASON.per * TIERS.length}</small>`);
    w.append(head);
    const g = C.el('div', 'tiers');
    TIERS.forEach(([r], i) => {
      const open = i < lv, got = W.season.claimed.includes(i);
      const label = typeof r === 'number' ? money(r) : r === 'pack' ? t2('3 карточки', '3 cards') : r.startsWith('color:') ? `<b style="color:${r.slice(6)}">${t2('цвет ника', 'name colour')}</b>` : r.startsWith('title:') ? `«${E(TITLES[r.slice(6)][C.L() ? 1 : 0])}»` : r.startsWith('frame:') ? t2('рамка', 'frame') : r.startsWith('theme:') ? t2('набор оформления', 'theme bundle') : t2('фон профиля', 'profile background');
      const c = C.el('div', 'tier' + (open ? ' open' : '') + (got ? ' got' : ''), `<small>${i + 1}</small><div>${label}</div>`);
      if (open && !got) { const b = C.el('button', 'btn main', t2('Забрать', 'Claim')); b.onclick = () => { W.season.claimed.push(i); if (typeof r === 'number') add(r, t2('Сезонный пропуск', 'Season pass')); else if (r === 'pack') openPack(); else if (!own(r)) W.inv.push(r); save(); C.refresh(); }; c.append(b); }
      else if (got) c.append(C.el('span', 'ok', ICON('check')));
      else c.append(C.el('span', 'lk', ICON('lock')));
      g.append(c);
    });
    w.append(g);
  }

  window.ECO = {
    init(ctx) { C = ctx; load(); },
    get coins() { return W ? W.coins : 0; }, money, COIN, dailyReady: () => !!W && canDaily(),
    ev, add, onPlay, pull, view, own, TITLES,
    onAch(xp) { add(Math.round(xp / 2), t2('Достижение', 'Achievement')); window.E34 && E34.wev('ach', 1); },
    _: { get W() { return W; }, save, dropCard, openPack, CARDS, cardId, toastCoins, SHOP, TITLES, today, buy },
    bgOwned: id => W && W.inv.includes('bg:' + id),
    bgs: () => (W ? W.inv.filter(i => i.startsWith('bg:')).map(i => i.slice(3)) : [])
  };
})();
