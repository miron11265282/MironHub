// Miron Hub 3.4 — экономика: колесо удачи, кейсы (только за монеты), анимированные рамки, наборы оформления,
// подарки, обмен карточками, рынок, еженедельные испытания, фольга, альбом, дубликаты в монеты, витрина дня,
// скидки по выходным, история покупок и возврат в течение часа, монеты за отзывы, поддержка автора
(function () {
  let C = null;
  const X = () => ACC._;
  const Q = () => ECO._;
  const W = () => ECO._.W;
  const L = () => C.L();
  const t2 = (ru, en) => (L() ? en : ru);
  const E = s => C.escHTML(s == null ? '' : String(s));
  const money = n => ECO.money(n);
  const DONATE = 'https://www.donationalerts.com/r/miron11265282';
  const sqlMiss = e => e && /relation|column|does not exist|schema cache|function/i.test(e.message || '');
  const SQLMSG = () => t2('Нужно обновить базу: выполни supabase/hub4.sql в Supabase → SQL Editor.', 'The database needs an update: run supabase/hub4.sql in Supabase → SQL Editor.');
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const pickW = list => { const tot = list.reduce((a, z) => a + z[0], 0); let r = Math.random() * tot; for (const z of list) { r -= z[0]; if (r <= 0) return z; } return list[list.length - 1]; };

  // ---------- рамки и наборы ----------
  const FRAMES = { x_pulse: ['Пульс', 'Pulse'], x_dash: ['Строчка в движении', 'Moving stitch'], x_rainbow: ['Спектр', 'Spectrum'], x_snow: ['Снежная', 'Snowy'], x_garland: ['Гирлянда', 'Garland'], x_bloom: ['Цветение', 'Bloom'], x_lucky: ['Удача', 'Luck'] };
  const BUNDLES = { snow: { ru: 'Снег', en: 'Snow', wall: 'snow', spack: 'soft' }, ember: { ru: 'Угли', en: 'Embers', wall: 'pcb', spack: 'retro' }, ocean: { ru: 'Океан', en: 'Ocean', wall: 'shots', spack: 'soft' } };
  function prev(kind, val) {
    const x = X(), p = (x && x.prof) || { nick: 'M', avatar: 'M', color: '#e0703f' };
    if (kind === 'frame') return `<div class="sp-prev fr34">${x ? x.avatarHTML({ ...p, avatar_url: null, frame: val }, 'big') : ''}</div>`;
    if (kind === 'theme') return `<div class="sp-prev th34 th-${E(val)}"><i></i><i></i><i></i></div>`;
    return '';
  }
  const bundleOn = v => document.documentElement.dataset.theme === v;
  function applyBundle(v) {
    const b = BUNDLES[v]; if (!b || !C.setS) return;
    if (bundleOn(v)) C.setS({ theme: 'studio' }); else { C.setS({ theme: v, wall: b.wall, spack: b.spack }); X().unlock('bundle1'); }
  }

  // ---------- цены: скидки по выходным, витрина дня ----------
  const weekend = () => [0, 6].includes(new Date().getDay());
  function daySeed() { return [...Q().today()].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 11); }
  function dayDeals() {
    const pool = Q().SHOP.filter(z => z[0] !== 'pack').map(z => z[0]); const out = []; let s = daySeed();
    while (out.length < 3 && pool.length) { s = (s * 1103515245 + 12345) >>> 0; out.push(pool.splice(s % pool.length, 1)[0]); }
    return out;
  }
  function price(id, base) {
    let k = 1;
    if (weekend()) k -= .2;
    if (dayDeals().includes(id)) k -= .25;
    return Math.max(1, Math.round(base * k));
  }
  function shopTop(w) {
    const box = C.el('section', 'eco-box deals34', `<h3>${t2('Витрина дня', 'Deals of the day')}<em>${t2('обновится в полночь', 'refreshes at midnight')}</em></h3>`);
    if (weekend()) box.append(C.el('p', 'wk34', t2('Выходные: всё в магазине на 20% дешевле', 'Weekend: everything in the store is 20% off')));
    const row = C.el('div', 'dl34');
    dayDeals().forEach(id => {
      const it = Q().SHOP.find(z => z[0] === id); if (!it) return;
      const pr = price(id, it[1]), has = ECO.own(id);
      const c = C.el('div', 'dli' + (has ? ' own' : ''), `<b>${E(L() ? it[3] : it[2])}</b><span>${money(pr)}<s class="old">${it[1]}</s></span>`);
      if (!has) { const b = C.el('button', 'btn main sm', t2('Купить', 'Buy')); b.onclick = () => { Q().buy(id, it[1]); C.refresh(); }; c.append(b); } else c.append(C.el('small', 'fine', t2('уже есть', 'owned')));
      row.append(c);
    });
    box.append(row); w.append(box);
  }

  // ---------- колесо удачи ----------
  const WHEEL = [[22, 'c', 10], [20, 'c', 25], [16, 'c', 50], [10, 'c', 100], [4, 'c', 250], [14, 'card'], [9, 'pack'], [5, 'frame']];
  const segLabel = s => s[1] === 'c' ? String(s[2]) : s[1] === 'card' ? t2('карта', 'card') : s[1] === 'pack' ? t2('3 карты', '3 cards') : t2('рамка', 'frame');
  const wheelState = () => { const w = W(); w.wheel = w.wheel && w.wheel.d === Q().today() ? w.wheel : { d: Q().today(), n: 0 }; return w.wheel; };
  function wheel(w) {
    const st = wheelState(), free = st.n === 0, cost = 60, maxPaid = 3;
    const box = C.el('section', 'eco-box wheel34', `<h3>${t2('Колесо удачи', 'Wheel of luck')}<em>${t2('раз в день бесплатно', 'free once a day')}</em></h3>`);
    const n = WHEEL.length, R = 150, cols = ['#e0703f', '#2b3138', '#d9a93c', '#2b3138', '#57a7e0', '#2b3138', '#8fbf5a', '#2b3138'];
    let svg = `<svg viewBox="-160 -160 320 320" class="wh"><g class="rot">`;
    WHEEL.forEach((s, i) => {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2, am = (a0 + a1) / 2;
      svg += `<path d="M0 0L${R * Math.cos(a0)} ${R * Math.sin(a0)}A${R} ${R} 0 0 1 ${R * Math.cos(a1)} ${R * Math.sin(a1)}Z" fill="${cols[i]}" stroke="#14171b" stroke-width="3"/>`;
      svg += `<text x="${R * .64 * Math.cos(am)}" y="${R * .64 * Math.sin(am)}" transform="rotate(${am * 180 / Math.PI + 90} ${R * .64 * Math.cos(am)} ${R * .64 * Math.sin(am)})" text-anchor="middle" dominant-baseline="middle">${E(segLabel(s))}</text>`;
    });
    svg += `</g><circle r="26" fill="#14171b" stroke="#d9a93c" stroke-width="4"/><path d="M-12 -162L12 -162L0 -134Z" fill="#f2f6fa" stroke="#14171b" stroke-width="2"/></svg>`;
    const stage = C.el('div', 'whs', svg); box.append(stage);
    const res = C.el('p', 'whr', '');
    const b = C.el('button', 'btn main', free ? t2('Крутить бесплатно', 'Spin for free') : st.n <= maxPaid ? t2('Ещё раз за ', 'Again for ') + cost : t2('Завтра снова', 'Come back tomorrow'));
    b.disabled = st.n > maxPaid;
    let rot = 0;
    b.onclick = () => {
      if (!free && ECO.coins < cost) { sfx.err(); C.toast(t2('Не хватает монет', 'Not enough coins')); return; }
      if (!free) ECO.add(-cost);
      st.n++; Q().save();
      const s = pickW(WHEEL), i = WHEEL.indexOf(s);
      rot += 360 * 5 + (360 - (i + .5) * 360 / n) - (rot % 360) + (Math.random() - .5) * (300 / n);
      const g = stage.querySelector('.rot'); g.style.transform = `rotate(${rot}deg)`;
      b.disabled = true; sfx.click && sfx.click();
      setTimeout(() => { give(s, res); X().unlock('wheel1'); wev('wheel', 1); setTimeout(() => C.refresh(), 1600); }, 4300);
    };
    box.append(b, res, C.el('p', 'fine', t2('Шансы: 10 монет — 22%, 25 — 20%, 50 — 16%, 100 — 10%, 250 — 4%, карточка — 14%, 3 карточки — 9%, рамка «Удача» — 5% (если уже есть, то 150 монет). Колесо только за монеты Hub, реальные деньги не участвуют.', 'Odds: 10 coins 22%, 25 20%, 50 16%, 100 10%, 250 4%, a card 14%, 3 cards 9%, "Luck" frame 5% (150 coins if you have it). The wheel uses Hub coins only, never real money.')));
    w.append(box);
  }
  function give(s, res) {
    if (s[1] === 'c') { ECO.add(s[2], t2('Колесо удачи', 'Wheel of luck')); res.textContent = '+' + s[2] + t2(' монет', ' coins'); }
    else if (s[1] === 'card') { const cp = C.PROJECTS.filter(p => Q().CARDS[p.id]); Q().dropCard(rnd(cp).id); res.textContent = t2('Карточка!', 'A card!'); }
    else if (s[1] === 'pack') { Q().openPack(); res.textContent = t2('Три карточки!', 'Three cards!'); }
    else if (s[1] === 'frame') { if (ECO.own('frame:x_lucky')) { ECO.add(150, t2('Колесо удачи', 'Wheel of luck')); res.textContent = '+150'; } else { W().inv.push('frame:x_lucky'); Q().save(); res.textContent = t2('Рамка «Удача»! Надень её в магазине или в оформлении профиля.', 'The "Luck" frame! Equip it in the store or profile customization.'); } }
    sfx.done();
  }

  // ---------- кейсы ----------
  const CASES = [
    { id: 'basic', ru: 'Обычный', en: 'Basic', price: 150, col: '#8a929b', loot: [[40, 'c', 60], [25, 'c', 120], [20, 'card'], [9, 'pack'], [5, 'color'], [1, 'c', 600]] },
    { id: 'rare', ru: 'Редкий', en: 'Rare', price: 400, col: '#57a7e0', loot: [[30, 'c', 200], [20, 'c', 350], [20, 'pack'], [12, 'color'], [10, 'title'], [6, 'foil'], [2, 'c', 1500]] },
    { id: 'legend', ru: 'Легендарный', en: 'Legendary', price: 1000, col: '#d9a93c', loot: [[25, 'c', 600], [20, 'c', 900], [20, 'frame'], [15, 'foil'], [12, 'title'], [8, 'c', 4000]] }
  ];
  const CASE_COLORS = ['#ff8f6b', '#6bd6ff', '#c58bff', '#ffd36b', '#7fe3a5', '#ff6b9a'];
  const CASE_TITLES = ['lucky', 'trader'];
  const lootLabel = l => l[1] === 'c' ? l[2] + t2(' монет', ' coins') : { card: t2('карточка', 'card'), pack: t2('3 карточки', '3 cards'), color: t2('цвет ника', 'name colour'), title: t2('титул', 'title'), foil: t2('карточка из фольги', 'foil card'), frame: t2('анимированная рамка', 'animated frame') }[l[1]];
  const lootCls = l => l[1] === 'c' ? (l[2] >= 1500 ? 'gold' : l[2] >= 300 ? 'blue' : '') : ['frame', 'foil', 'title'].includes(l[1]) ? 'gold' : l[1] === 'color' ? 'blue' : '';
  function cases(w) {
    w.append(C.el('p', 'fine', t2('Кейсы открываются только за монеты Hub. Реальные деньги здесь не участвуют. Шансы каждого кейса написаны под ним.', 'Cases open for Hub coins only. Real money is never involved. The odds of each case are listed below it.')));
    const g = C.el('div', 'cases34'); w.append(g);
    CASES.forEach(cs => {
      const tot = cs.loot.reduce((a, z) => a + z[0], 0);
      const c = C.el('section', 'eco-box case34', `<div class="cbox" style="--c:${cs.col}"><span></span></div><h3>${E(L() ? cs.en : cs.ru)}</h3><ul>${cs.loot.map(l => `<li><span>${E(lootLabel(l))}</span><em>${Math.round(l[0] / tot * 1000) / 10}%</em></li>`).join('')}</ul>`);
      const b = C.el('button', 'btn' + (ECO.coins >= cs.price ? ' main' : ''), t2('Открыть за ', 'Open for ') + money(cs.price));
      b.onclick = () => openCase(cs);
      c.append(b); g.append(c);
    });
  }
  function openCase(cs) {
    if (ECO.coins < cs.price) { sfx.err(); C.toast(t2('Не хватает монет', 'Not enough coins')); return; }
    ECO.add(-cs.price);
    const win = pickW(cs.loot), strip = [];
    for (let i = 0; i < 44; i++) strip.push(i === 36 ? win : pickW(cs.loot));
    const md = C.el('div', 'modal'), box = C.el('div', 'auth roll34');
    box.innerHTML = `<h2>${E(L() ? cs.en : cs.ru)}</h2><div class="rl"><div class="tr">${strip.map(l => `<span class="${lootCls(l)}">${E(lootLabel(l))}</span>`).join('')}</div><i class="mk"></i></div><p class="res"></p>`;
    md.append(box); document.body.append(md);
    const tr = box.querySelector('.tr');
    requestAnimationFrame(() => { const itW = 132; tr.style.transform = `translateX(${-(36 * itW) + box.querySelector('.rl').clientWidth / 2 - itW / 2 + (Math.random() - .5) * 80}px)`; });
    setTimeout(() => {
      const msg = grant(win);
      box.querySelector('.res').textContent = msg; sfx.done(); X().unlock('case1');
      W().hist = [{ id: 'case:' + cs.id, price: cs.price, at: Date.now(), got: msg, norefund: 1 }, ...(W().hist || [])].slice(0, 100); Q().save();
      const row = C.el('div', 'row'), again = C.el('button', 'btn main', t2('Ещё раз', 'Again')), cl = C.el('button', 'btn ghost', t2('Закрыть', 'Close'));
      again.onclick = () => { md.remove(); openCase(cs); }; cl.onclick = () => { md.remove(); C.refresh(); };
      row.append(again, cl); box.append(row);
    }, 5200);
  }
  function grant(l) {
    const w = W(), inv = k => { if (w.inv.includes(k)) return false; w.inv.push(k); Q().save(); return true; };
    if (l[1] === 'c') { ECO.add(l[2], t2('Кейс', 'Case')); return '+' + l[2] + t2(' монет', ' coins'); }
    if (l[1] === 'card') { const cp = C.PROJECTS.filter(p => Q().CARDS[p.id]); Q().dropCard(rnd(cp).id); return t2('Карточка', 'A card'); }
    if (l[1] === 'pack') { Q().openPack(); return t2('Три карточки', 'Three cards'); }
    if (l[1] === 'foil') { const cp = C.PROJECTS.filter(p => Q().CARDS[p.id]), g = rnd(cp).id, i = Math.floor(Math.random() * 5), id = Q().cardId(g, i) + '*'; w.cards[id] = (w.cards[id] || 0) + 1; Q().save(); X().unlock('foil1'); return t2('Карточка из фольги: ', 'Foil card: ') + C.P(g).name; }
    if (l[1] === 'color') { const c = rnd(CASE_COLORS); if (inv('color:' + c)) return t2('Новый цвет ника', 'New name colour'); ECO.add(100, t2('Кейс', 'Case')); return t2('Цвет уже был: +100 монет', 'Colour already owned: +100 coins'); }
    if (l[1] === 'title') { const k = rnd(CASE_TITLES); if (inv('title:' + k)) return t2('Титул «', 'Title "') + Q().TITLES[k][L() ? 1 : 0] + t2('»', '"'); ECO.add(200, t2('Кейс', 'Case')); return t2('Титул уже был: +200 монет', 'Title already owned: +200 coins'); }
    if (l[1] === 'frame') { const k = rnd(['x_pulse', 'x_dash', 'x_rainbow', 'x_lucky']); if (inv('frame:' + k)) return t2('Рамка «', 'Frame "') + FRAMES[k][L() ? 1 : 0] + t2('»', '"'); ECO.add(400, t2('Кейс', 'Case')); return t2('Рамка уже была: +400 монет', 'Frame already owned: +400 coins'); }
    return '';
  }

  // ---------- альбом, фольга, дубликаты ----------
  function album(w) {
    const wl = W(), cp = C.PROJECTS.filter(p => Q().CARDS[p.id]), all = cp.length * 5;
    let have = 0, foil = 0, dupes = 0, fd = 0;
    cp.forEach(p => Q().CARDS[p.id].forEach((_, i) => { const k = wl.cards[Q().cardId(p.id, i)] || 0, f = wl.cards[Q().cardId(p.id, i) + '*'] || 0; if (k) have++; if (f) foil++; dupes += Math.max(0, k - 1); fd += Math.max(0, f - 1); }));
    const box = C.el('section', 'eco-box alb34', `<h3>${t2('Альбом', 'Album')}<em>${have} / ${all} · ${t2('фольга', 'foil')} ${foil} / ${all}</em></h3><i class="bar"><s style="width:${have / all * 100}%"></s><s class="f" style="width:${foil / all * 100}%"></s></i>`);
    const pay = dupes * 15 + fd * 60;
    const b = C.el('button', 'btn' + (pay ? ' main' : ''), pay ? t2('Сдать дубликаты: ', 'Sell duplicates: ') + money(pay) : t2('Дубликатов нет', 'No duplicates'));
    b.disabled = !pay;
    b.onclick = () => { if (!confirm(t2('Оставить по одной карточке каждого вида, а лишние обменять на монеты?', 'Keep one of each card and trade the extras for coins?'))) return; Object.keys(wl.cards).forEach(k => { if (wl.cards[k] > 1) wl.cards[k] = 1; }); ECO.add(pay, t2('Дубликаты', 'Duplicates')); C.refresh(); };
    box.append(b, C.el('small', 'fine', t2(' Обычный дубликат — 15 монет, из фольги — 60. Карточки можно также продать на рынке или обменять с другом.', ' A regular duplicate is 15 coins, a foil one 60. You can also sell cards on the market or trade with a friend.')));
    w.append(box);
  }
  function cardName(id) {
    const [g, r] = id.split('.'), i = parseInt(r, 10), c = Q().CARDS[g] && Q().CARDS[g][i], p = C.P(g);
    return c ? `${p ? p.name : g} · ${L() ? c[1] : c[0]}${id.endsWith('*') ? t2(' (фольга)', ' (foil)') : ''}` : id;
  }
  function cardArt(id, cls = '') {
    const [g, r] = id.split('.'), c = Q().CARDS[g] && Q().CARDS[g][parseInt(r, 10)], p = C.P(g);
    return `<span class="mini-card ${cls}${id.endsWith('*') ? ' foil' : ''}" style="background-image:url(${p ? p.shot : ''});background-position:${c ? c[2] : '50% 50%'}"></span>`;
  }
  const myCards = () => Object.entries(W().cards).filter(([k, n]) => n > 0 && Q().CARDS[k.split('.')[0]]).map(([k]) => k);
  const allCards = () => C.PROJECTS.filter(p => Q().CARDS[p.id]).flatMap(p => Q().CARDS[p.id].map((_, i) => Q().cardId(p.id, i)));
  function cardSelect(list, ph) { const s = C.el('select', 'sel33'); s.append(new Option(ph, '')); list.forEach(k => s.append(new Option(cardName(k) + (W().cards[k] > 1 ? ' ×' + W().cards[k] : ''), k))); return s; }

  // ---------- рынок ----------
  function market(w) {
    const x = X();
    if (!x.me || !x.prof) { w.append(C.el('div', 'empty', t2('Войди в аккаунт, чтобы торговать', 'Sign in to trade'))); return; }
    const sell = C.el('section', 'eco-box', `<h3>${t2('Продать карточку', 'Sell a card')}<em>${t2('до 20 лотов', 'up to 20 listings')}</em></h3>`);
    const row = C.el('div', 'row34'), cs = cardSelect(myCards(), t2('Какую карточку', 'Which card')), pi = x.input('number', t2('Цена', 'Price')); pi.min = 5; pi.max = 5000; pi.value = 50;
    const sb = C.el('button', 'btn main', t2('Выставить', 'List'));
    sb.onclick = async () => {
      const k = cs.value, p = Math.round(+pi.value); if (!k || !(p >= 5 && p <= 5000)) { C.toast(t2('Выбери карточку и цену от 5 до 5000', 'Pick a card and a price from 5 to 5000')); return; }
      if (!(W().cards[k] > 0)) return;
      W().cards[k]--; Q().save();
      const r = await x.sb.from('hub_market').insert({ card: k, price: p });
      if (r.error) { W().cards[k]++; Q().save(); C.toast(sqlMiss(r.error) ? SQLMSG() : r.error.message); return; }
      C.toast(t2('Выставлено', 'Listed')); C.refresh();
    };
    row.append(cs, pi, sb); sell.append(row); w.append(sell);
    const mine = C.el('section', 'eco-box', `<h3>${t2('Мои лоты', 'My listings')}</h3>`), all = C.el('section', 'eco-box', `<h3>${t2('Все лоты', 'All listings')}<em></em></h3>`);
    const fl = C.el('input', 'srch33'); fl.placeholder = t2('Поиск карточки…', 'Find a card…'); all.querySelector('h3').append(fl);
    const list = C.el('div', 'mk34'); all.append(list);
    w.append(mine, all);
    (async () => {
      await collect();
      const [m, a] = await Promise.all([x.sb.from('hub_market').select('*').eq('seller', x.me.id).is('buyer', null).order('created_at', { ascending: false }), x.sb.from('hub_market').select('*').is('buyer', null).neq('seller', x.me.id).order('price').limit(120)]);
      if (a.error) { all.append(C.el('p', 'fine', sqlMiss(a.error) ? SQLMSG() : E(a.error.message))); return; }
      (m.data || []).forEach(z => { const it = C.el('div', 'mki', `${cardArt(z.card)}<b>${E(cardName(z.card))}</b><span>${money(z.price)}</span>`); const c = C.el('button', 'btn ghost sm', t2('Снять', 'Remove')); c.onclick = async () => { const r = await x.sb.from('hub_market').delete().eq('id', z.id).is('buyer', null).select(); if (r.data && r.data.length) { W().cards[z.card] = (W().cards[z.card] || 0) + 1; Q().save(); } C.refresh(); }; it.append(c); mine.append(it); });
      if (!(m.data || []).length) mine.append(C.el('p', 'fine', t2('Пока ничего не выставлено.', 'Nothing listed yet.')));
      const draw = () => {
        list.innerHTML = ''; const q = fl.value.trim().toLowerCase();
        const rows = (a.data || []).filter(z => !q || cardName(z.card).toLowerCase().includes(q));
        all.querySelector('h3 em').textContent = rows.length;
        rows.forEach(z => {
          const has = (W().cards[z.card] || 0) > 0;
          const it = C.el('div', 'mki' + (has ? '' : ' need'), `${cardArt(z.card)}<b>${E(cardName(z.card))}${has ? '' : `<small>${t2('нет в альбоме', 'missing from album')}</small>`}</b><span>${money(z.price)}</span>`);
          const b = C.el('button', 'btn sm' + (ECO.coins >= z.price ? ' main' : ''), t2('Купить', 'Buy'));
          b.onclick = async () => {
            if (ECO.coins < z.price) { sfx.err(); C.toast(t2('Не хватает монет', 'Not enough coins')); return; }
            const r = await x.sb.rpc('hub_market_buy', { lid: z.id });
            if (r.error) { C.toast(/sold/.test(r.error.message) ? t2('Уже купили', 'Already sold') : r.error.message); C.refresh(); return; }
            ECO.add(-z.price); W().cards[z.card] = (W().cards[z.card] || 0) + 1; Q().save(); sfx.done(); X().unlock('market1'); C.toast(t2('Куплено: ', 'Bought: ') + cardName(z.card)); C.refresh();
          };
          it.append(b); list.append(it);
        });
        if (!rows.length) list.append(C.el('p', 'fine', t2('Лотов нет.', 'No listings.')));
      };
      fl.oninput = draw; draw();
    })().catch(() => {});
  }
  // продавец забирает монеты за проданные лоты
  async function collect() {
    const x = X(); if (!x || !x.me) return;
    const r = await x.sb.from('hub_market').select('*').eq('seller', x.me.id).not('buyer', 'is', null).eq('collected', false);
    for (const z of r.data || []) {
      const u = await x.sb.from('hub_market').update({ collected: true }).eq('id', z.id).eq('collected', false).select();
      if (u.data && u.data.length) { ECO.add(z.price, t2('Продано: ', 'Sold: ') + cardName(z.card)); X().unlock('market_sell'); }
    }
  }

  // ---------- подарки и обмен ----------
  function trade(w) {
    const x = X();
    if (!x.me || !x.prof) { w.append(C.el('div', 'empty', t2('Войди в аккаунт', 'Sign in first'))); return; }
    const friends = x.friends.filter(f => f.status === 'accepted');
    const fsel = () => { const s = C.el('select', 'sel33'); s.append(new Option(t2('Кому', 'To whom'), '')); friends.forEach(f => s.append(new Option((x.profiles[f.id] || {}).nick || '…', f.id))); return s; };
    // входящие
    const inb = C.el('section', 'eco-box', `<h3>${t2('Входящие', 'Incoming')}</h3>`); w.append(inb);
    // подарок
    const gb = C.el('section', 'eco-box', `<h3>${t2('Подарить', 'Send a gift')}</h3>`);
    const r1 = C.el('div', 'row34'), to = fsel(), kind = C.el('select', 'sel33');
    [['coins', t2('Монеты', 'Coins')], ['card', t2('Карточку', 'A card')], ['item', t2('Вещь из магазина', 'A store item')]].forEach(([k, n]) => kind.append(new Option(n, k)));
    const amt = x.input('number', t2('Сколько', 'How many')); amt.min = 1; amt.max = 5000; amt.value = 50;
    const cs = cardSelect(myCards(), t2('Карточка', 'Card')); cs.hidden = true;
    const is = C.el('select', 'sel33'); is.hidden = true; is.append(new Option(t2('Вещь', 'Item'), '')); Q().SHOP.filter(z => z[0] !== 'pack').forEach(z => is.append(new Option(`${L() ? z[3] : z[2]} — ${price(z[0], z[1])}`, z[0])));
    kind.onchange = () => { amt.hidden = kind.value !== 'coins'; cs.hidden = kind.value !== 'card'; is.hidden = kind.value !== 'item'; };
    const note = x.input('text', t2('Подпись (необязательно)', 'Note (optional)')); note.maxLength = 140;
    const send = C.el('button', 'btn main', `${ICON('send')}<span>${t2('Подарить', 'Send')}</span>`);
    send.onclick = async () => {
      if (!to.value) { C.toast(t2('Выбери друга', 'Pick a friend')); return; }
      let row = { to_id: to.value, kind: kind.value, note: note.value.trim() || null }, undo;
      if (kind.value === 'coins') { const n = Math.round(+amt.value); if (!(n >= 1 && n <= 5000) || ECO.coins < n) { C.toast(t2('Не хватает монет', 'Not enough coins')); return; } row.amount = n; ECO.add(-n); undo = () => ECO.add(n); }
      else if (kind.value === 'card') { const k = cs.value; if (!k || !(W().cards[k] > 0)) { C.toast(t2('Выбери карточку', 'Pick a card')); return; } row.val = k; W().cards[k]--; Q().save(); undo = () => { W().cards[k]++; Q().save(); }; }
      else { const k = is.value, it = Q().SHOP.find(z => z[0] === k); if (!it) { C.toast(t2('Выбери вещь', 'Pick an item')); return; } const p = price(k, it[1]); if (ECO.coins < p) { C.toast(t2('Не хватает монет', 'Not enough coins')); return; } row.val = k; ECO.add(-p); undo = () => ECO.add(p); }
      const r = await x.sb.from('hub_gifts').insert(row);
      if (r.error) { undo(); C.toast(sqlMiss(r.error) ? SQLMSG() : /row-level/.test(r.error.message) ? t2('Сегодня уже 20 подарков, хватит :)', 'That is 20 gifts today, enough :)') : r.error.message); return; }
      sfx.done(); X().unlock('gift1'); C.toast(t2('Подарок отправлен', 'Gift sent')); C.refresh();
    };
    r1.append(to, kind, amt, cs, is, note, send); gb.append(r1); w.append(gb);
    // обмен
    const tb = C.el('section', 'eco-box', `<h3>${t2('Предложить обмен', 'Offer a trade')}</h3>`);
    const r2 = C.el('div', 'row34'), to2 = fsel(), give = cardSelect(myCards(), t2('Отдаю', 'I give')), want = cardSelect(allCards(), t2('Хочу', 'I want'));
    const ob = C.el('button', 'btn main', t2('Предложить', 'Offer'));
    ob.onclick = async () => {
      if (!to2.value || !give.value || !want.value) { C.toast(t2('Выбери друга и обе карточки', 'Pick a friend and both cards')); return; }
      if (!(W().cards[give.value] > 0)) return;
      W().cards[give.value]--; Q().save();
      const r = await x.sb.from('hub_trades').insert({ to_id: to2.value, give: give.value, want: want.value });
      if (r.error) { W().cards[give.value]++; Q().save(); C.toast(sqlMiss(r.error) ? SQLMSG() : r.error.message); return; }
      C.toast(t2('Предложение отправлено. Карточка отложена до ответа.', 'Offer sent. The card is held until they answer.')); C.refresh();
    };
    r2.append(to2, give, want, ob); tb.append(r2); w.append(tb);
    if (!friends.length) { gb.append(C.el('p', 'fine', t2('Сначала добавь друзей.', 'Add friends first.'))); }
    inbox(inb).catch(() => {});
  }
  async function inbox(box) {
    const x = X();
    const [g, t] = await Promise.all([x.sb.from('hub_gifts').select('*').eq('to_id', x.me.id).eq('claimed', false), x.sb.from('hub_trades').select('*').or(`from_id.eq.${x.me.id},to_id.eq.${x.me.id}`).in('status', ['open', 'accepted', 'declined']).order('created_at', { ascending: false })]);
    if (g.error) { box.append(C.el('p', 'fine', sqlMiss(g.error) ? SQLMSG() : E(g.error.message))); return; }
    await settle(t.data || []);
    const nick = id => (x.profiles[id] || {}).nick || '…';
    (g.data || []).forEach(z => {
      const what = z.kind === 'coins' ? money(z.amount) : z.kind === 'card' ? cardArt(z.val) + E(cardName(z.val)) : E(itemName(z.val));
      const it = C.el('div', 'gift34', `${ICON('star')}<div><b>${t2('Подарок от ', 'Gift from ')}${E(nick(z.from_id))}</b><span>${what}</span>${z.note ? `<small>«${E(z.note)}»</small>` : ''}</div>`);
      const b = C.el('button', 'btn main sm', t2('Забрать', 'Claim')); b.onclick = () => claim(z).then(() => C.refresh()); it.append(b); box.append(it);
    });
    (t.data || []).filter(z => z.status === 'open').forEach(z => {
      const inc = z.to_id === x.me.id;
      const it = C.el('div', 'gift34 tr34', `<div class="tw">${cardArt(z.give)}<span>⇄</span>${cardArt(z.want)}</div><div><b>${inc ? t2('Обмен от ', 'Trade from ') + E(nick(z.from_id)) : t2('Ты предложил обмен ', 'You offered a trade to ') + E(nick(z.to_id))}</b><small>${inc ? t2('Ты получишь: ', 'You get: ') + E(cardName(z.give)) + ' · ' + t2('отдашь: ', 'you give: ') + E(cardName(z.want)) : t2('ждём ответа', 'waiting for an answer')}</small></div>`);
      if (inc) {
        const ok = C.el('button', 'btn main sm', t2('Принять', 'Accept')), no = C.el('button', 'btn ghost sm', t2('Отказать', 'Decline'));
        if (!(W().cards[z.want] > 0)) { ok.disabled = true; ok.title = t2('У тебя нет этой карточки', 'You do not have this card'); }
        ok.onclick = async () => { if (!(W().cards[z.want] > 0)) return; const r = await x.sb.from('hub_trades').update({ status: 'accepted' }).eq('id', z.id).eq('status', 'open').select(); if (r.data && r.data.length) { W().cards[z.want]--; W().cards[z.give] = (W().cards[z.give] || 0) + 1; Q().save(); sfx.done(); X().unlock('trade1'); } C.refresh(); };
        no.onclick = async () => { await x.sb.from('hub_trades').update({ status: 'declined' }).eq('id', z.id).eq('status', 'open'); C.refresh(); };
        it.append(ok, no);
      } else { const c = C.el('button', 'btn ghost sm', t2('Отменить', 'Cancel')); c.onclick = async () => { const r = await x.sb.from('hub_trades').update({ status: 'cancelled' }).eq('id', z.id).eq('status', 'open').select(); if (r.data && r.data.length) { W().cards[z.give] = (W().cards[z.give] || 0) + 1; Q().save(); } C.refresh(); }; it.append(c); }
      box.append(it);
    });
    if (!box.querySelector('.gift34')) box.append(C.el('p', 'fine', t2('Пока ничего нет.', 'Nothing yet.')));
  }
  // мои предложения, на которые ответили: забираем карточку или возвращаем свою
  async function settle(list) {
    const x = X();
    for (const z of list.filter(q => q.from_id === x.me.id && (q.status === 'accepted' || q.status === 'declined'))) {
      const r = await x.sb.from('hub_trades').update({ status: 'done' }).eq('id', z.id).eq('status', z.status).select(); if (!(r.data && r.data.length)) continue;
      if (z.status === 'accepted') { W().cards[z.want] = (W().cards[z.want] || 0) + 1; C.toast(t2('Обмен состоялся: ', 'Trade done: ') + cardName(z.want)); X().unlock('trade1'); }
      else { W().cards[z.give] = (W().cards[z.give] || 0) + 1; C.toast(t2('Обмен отклонён, карточка вернулась', 'Trade declined, your card is back')); }
      Q().save();
    }
  }
  const itemName = k => { const it = Q().SHOP.find(z => z[0] === k); return it ? (L() ? it[3] : it[2]) : k; };
  async function claim(z) {
    const x = X(), r = await x.sb.from('hub_gifts').update({ claimed: true }).eq('id', z.id).eq('claimed', false).select();
    if (!(r.data && r.data.length)) return;
    const w = W();
    if (z.kind === 'coins') ECO.add(z.amount, t2('Подарок', 'Gift'));
    else if (z.kind === 'card') { w.cards[z.val] = (w.cards[z.val] || 0) + 1; Q().save(); }
    else if (z.val === 'pack') Q().openPack();
    else if (w.inv.includes(z.val)) { const it = Q().SHOP.find(q => q[0] === z.val); ECO.add(it ? it[1] : 100, t2('Подарок (уже было)', 'Gift (already owned)')); }
    else { w.inv.push(z.val); Q().save(); }
    sfx.done(); X().unlock('gift_got');
  }
  // уведомление о подарках и ответах на обмен
  async function poll() {
    const x = X(); if (!x || !x.me || !x.sb) return;
    try {
      const [g, t] = await Promise.all([x.sb.from('hub_gifts').select('id', { count: 'exact', head: true }).eq('to_id', x.me.id).eq('claimed', false), x.sb.from('hub_trades').select('*').or(`from_id.eq.${x.me.id},to_id.eq.${x.me.id}`).in('status', ['open', 'accepted', 'declined'])]);
      await settle(t.data || []); await collect();
      const n = (g.count || 0) + (t.data || []).filter(z => z.to_id === x.me.id && z.status === 'open').length;
      if (n && n !== pending) C.toast(t2('Тебе подарок или обмен: Награды → Обмен и подарки', 'You have a gift or trade: Rewards → Trades and gifts'));
      pending = n;
    } catch {}
  }
  let pending = 0;

  // ---------- еженедельные испытания ----------
  const WEEK = [
    ['play', 300, 250, 'Наиграй 5 часов', 'Play for 5 hours'], ['msg', 40, 150, 'Отправь 40 сообщений', 'Send 40 messages'], ['ach', 5, 250, 'Получи 5 достижений', 'Earn 5 achievements'],
    ['launch', 7, 150, 'Запусти игры 7 раз', 'Launch games 7 times'], ['react', 15, 120, 'Поставь 15 реакций', 'Give 15 reactions'], ['wheel', 5, 200, 'Покрути колесо 5 дней', 'Spin the wheel on 5 days'],
    ['pages', 10, 100, 'Открой 10 страниц проектов', 'Open 10 project pages'], ['news', 4, 100, 'Загляни в новости 4 раза', 'Check the news 4 times']
  ];
  function weekId() { const d = new Date(), j = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + '-w' + Math.ceil(((d - j) / 864e5 + j.getDay() + 1) / 7); }
  function weekState() {
    const w = W(), id = weekId();
    if (!w.week || w.week.id !== id) {
      let s = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 5); const pool = [...WEEK], list = [];
      for (let i = 0; i < 3; i++) { s = (s * 1103515245 + 12345) >>> 0; list.push(pool.splice(s % pool.length, 1)[0][0]); }
      w.week = { id, list, prog: {}, done: {} };
    }
    return w.week;
  }
  const wheelDays = new Set();
  function wev(kind, n = 1) {
    if (!W()) return;
    const st = weekState(); if (!st.list.includes(kind) || st.done[kind]) return;
    if (kind === 'wheel') { st.days = st.days || []; if (st.days.includes(Q().today())) return; st.days.push(Q().today()); }
    const q = WEEK.find(z => z[0] === kind);
    st.prog[kind] = (st.prog[kind] || 0) + n;
    if (st.prog[kind] >= q[1]) { st.done[kind] = 1; ECO.add(q[2], t2('Испытание недели', 'Weekly challenge')); if (Object.keys(st.done).length === 3) { Q().openPack(); X().unlock('week3'); } }
    Q().save(true);
  }
  function weekly(w) {
    const st = weekState();
    const d = new Date(), left = 7 - ((d.getDay() + 6) % 7);
    const box = C.el('section', 'eco-box', `<h3>${t2('Испытания недели', 'Weekly challenges')}<em>${t2('осталось дней: ', 'days left: ')}${left}</em></h3>`);
    st.list.forEach(k => {
      const q = WEEK.find(z => z[0] === k), pr = Math.min(q[1], st.prog[k] || 0), done = st.done[k];
      box.append(C.el('div', 'quest' + (done ? ' done' : ''), `${ICON(done ? 'check' : 'trophy')}<div><b>${E(L() ? q[4] : q[3])}</b><i><s style="width:${pr / q[1] * 100}%"></s></i><small>${k === 'play' ? Math.floor(pr / 60) + ' / ' + q[1] / 60 + t2(' ч', ' h') : pr + ' / ' + q[1]}</small></div><span>${money(q[2])}</span>`));
    });
    box.append(C.el('p', 'fine', t2('За все три — набор из 3 карточек. Монеты за время в играх: не больше 150 в день.', 'All three give a pack of 3 cards. Play time coins: up to 150 a day.')));
    w.append(box);
  }

  // ---------- история покупок и возврат ----------
  function hist(w) {
    const wl = W(), list = wl.hist || [];
    const box = C.el('section', 'eco-box', `<h3>${t2('История покупок', 'Purchase history')}<em>${t2('вернуть можно в течение часа', 'refunds within an hour')}</em></h3>`);
    if (!list.length) box.append(C.el('p', 'fine', t2('Покупок пока не было.', 'No purchases yet.')));
    list.forEach((h, i) => {
      const nm = h.id.startsWith('case:') ? t2('Кейс «', 'Case "') + ((CASES.find(c => 'case:' + c.id === h.id) || {})[L() ? 'en' : 'ru'] || '') + t2('»', '"') + (h.got ? ' → ' + h.got : '') : h.id === 'pack' ? t2('Набор из 3 карточек', 'Pack of 3 cards') : itemName(h.id);
      const can = !h.refunded && !h.norefund && h.id !== 'pack' && Date.now() - h.at < 3600e3 && wl.inv.includes(h.id);
      const it = C.el('div', 'hi34' + (h.refunded ? ' ref' : ''), `<div><b>${E(nm)}</b><small>${new Date(h.at).toLocaleString(L() ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}${h.refunded ? ' · ' + t2('возвращено', 'refunded') : ''}</small></div><span>${money(h.price)}</span>`);
      if (can) {
        const b = C.el('button', 'btn ghost sm', t2('Вернуть', 'Refund'));
        b.onclick = async () => {
          const x = X(), [kind, val] = h.id.split(':');
          if (x.prof && ((kind === 'color' && x.prof.name_color === val) || (kind === 'title' && x.prof.title === val) || (kind === 'frame' && x.prof.frame === val))) await ECO_unequip(kind);
          if (kind === 'theme' && bundleOn(val)) C.setS({ theme: 'studio' });
          wl.inv = wl.inv.filter(z => z !== h.id); h.refunded = 1; ECO.add(h.price); Q().save(); C.toast(t2('Монеты вернулись', 'Coins refunded')); C.refresh();
        };
        it.append(b);
      }
      box.append(it);
    });
    w.append(box);
  }
  async function ECO_unequip(kind) { const x = X(); const upd = kind === 'color' ? { name_color: null } : kind === 'frame' ? { frame: 'none' } : { title: null }; const r = await x.sb.from('hub_profiles').update(upd).eq('id', x.me.id).select().single(); if (!r.error) Object.assign(x.prof, r.data); }

  // ---------- поддержка автора ----------
  function donate() {
    const b = C.el('button', 'btn ghost don34', `${ICON('star')}<span>${t2('Поддержать автора', 'Support the author')}</span>`);
    b.title = 'DonationAlerts';
    b.onclick = () => hub.open(DONATE);
    return b;
  }

  function tab(t, w) {
    if (t === 'wheel') wheel(w); else if (t === 'cases') cases(w); else if (t === 'market') market(w); else if (t === 'trade') trade(w); else if (t === 'hist') hist(w); else return false;
    return true;
  }
  function init(ctx) { C = ctx; setTimeout(poll, 8000); setInterval(poll, 5 * 60e3); }
  window.E34 = { init, tab, weekly, wev, album, shopTop, price, prev, bundleOn, applyBundle, donate, FRAMES, BUNDLES, DONATE, cardName };
})();
