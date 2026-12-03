// Miron Hub 3.2 — профиль: живые фоны, значки событий, престиж, ссылка, «слушает», отзывы, скриншоты и клипы,
// редкость достижений, сравнение с другом, карточка игрока, итоги года, серия входов, основатель, мастерство, подсказки
(function () {
  let C = null;
  const X = () => ACC._;
  const L = () => C.L();
  const t2 = (ru, en) => (L() ? en : ru);
  const E = s => C.escHTML(s == null ? '' : String(s));
  const LS = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
  const SV = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const WEB = 'https://miron11265282.github.io/MironHub/';
  const MEDIA = 'https://rkoezslxozormipeyutc.supabase.co/storage/v1/object/public/hub-media/';
  const sqlMiss = e => e && /relation|column|does not exist|schema cache|bucket/i.test(e.message || '');
  const SQLMSG = () => t2('Нужно обновить базу: выполни supabase/hub4.sql в Supabase → SQL Editor.', 'The database needs an update: run supabase/hub4.sql in Supabase → SQL Editor.');

  // ---------- мастерство игры по часам ----------
  const MAST = [[3000, 'gold', 'Золото', 'Gold'], [1200, 'silver', 'Серебро', 'Silver'], [300, 'bronze', 'Бронза', 'Bronze']];
  const mastery = min => MAST.find(m => min >= m[0]);

  // ---------- серия входов ----------
  function streak() {
    const s = LS('hubStreak', { last: '', n: 0, best: 0 });
    const d = new Date(), k = d.toDateString(), y = new Date(d - 864e5).toDateString();
    if (s.last !== k) { s.n = s.last === y ? s.n + 1 : 1; s.last = k; s.best = Math.max(s.best || 0, s.n); SV('hubStreak', s); }
    return s;
  }
  // ---------- история уровней ----------
  function lvlHist(lvl) {
    const h = LS('hubLvlHist', {});
    if (lvl && !h[lvl]) { h[lvl] = Date.now(); SV('hubLvlHist', h); }
    return h;
  }

  // ---------- значки событий (добавляются к значкам 2.1) ----------
  const EVENTS = [
    ['ev_hub3', 'Запуск Hub 3', 'Hub 3 launch', () => Date.now() < new Date('2027-01-15').getTime()],
    ['ev_winter', 'Зима 2026–27', 'Winter 2026–27', () => { const m = new Date().getMonth(); return m === 11 || m <= 1; }],
    ['ev_bday', 'День рождения Hub', "Hub's birthday", () => { const d = new Date(); return d.getMonth() === 11 && d.getDate() <= 7; }]
  ];
  function events() { const x = X(); EVENTS.forEach(e => { if (e[3]()) x.unlock(e[0]); }); }

  // ---------- шапка профиля ----------
  async function head(head, d) {
    const x = X(), p = d.p;
    // живой фон
    if (/^v_[a-z0-9]+$/.test(p.bg || '') && window.H3 && H3.prevSrc(p.bg.slice(2))) {
      head.classList.add('has-bg');
      const v = document.createElement('video'); v.className = 'bgimg bgv'; v.src = H3.prevSrc(p.bg.slice(2)); v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
      const old = head.querySelector('.bgimg'); if (old) old.replaceWith(v); else head.prepend(v);
      v.play().catch(() => {});
      const pr = C.P(p.bg.slice(2)); if (pr) head.style.setProperty('--c', pr.color);
    }
    // престиж
    if (p.prestige > 0) { const lv = head.querySelector('.pv-lv'); if (lv) lv.append(C.el('em', 'prest', '★'.repeat(Math.min(5, p.prestige)) + (p.prestige > 5 ? '×' + p.prestige : ''))); }
    // слушает
    if (p.listening) { const id = head.querySelector('.pv-id'); if (id) id.append(C.el('small', 'pv-listen', `${ICON('note')}<span>${t2('Слушает: ', 'Listening: ')}${E(p.listening)}</span>`)); }
    // доп. значки
    const row = head.querySelector('.pv-badges') || (() => { const r = C.el('div', 'pv-badges'); head.append(r); return r; })();
    const add = (ic, n, cls) => row.append(C.el('span', 'bdg' + (cls ? ' ' + cls : ''), `${ICON(ic)}<b>${E(n)}</b>`));
    EVENTS.forEach(e => { if (d.has(e[0])) add('flag', L() ? e[2] : e[1], 'ev'); });
    if (d.mine) { const s = streak(); if (s.n >= 3) add('clock', t2(`Серия ${s.n} дн.`, `${s.n}-day streak`)); }
    x.sb.from('hub_profiles').select('id', { count: 'exact', head: true }).lt('created_at', p.created_at || new Date().toISOString())
      .then(r => { if (r.count != null && r.count < 100) { add('star', t2('Основатель', 'Founder'), 'gold'); if (d.mine) x.unlock('founder'); } }).catch(() => {});
    const masters = C.PROJECTS.filter(q => mastery(d.games[q.id] || 0));
    masters.slice(0, 3).forEach(q => { const m = mastery(d.games[q.id]); add('trophy', `${q.name}: ${L() ? m[3] : m[2]}`, 'm-' + m[1]); });
    // кнопки
    const acts = head.querySelector('.pv-acts');
    if (acts) {
      const link = C.el('button', 'btn ghost', `${ICON('globe')}<span>${t2('Ссылка', 'Link')}</span>`);
      link.title = t2('Ссылка на профиль, открывается в браузере', 'Profile link, opens in a browser');
      link.onclick = () => { navigator.clipboard.writeText(WEB + '#u=' + p.id); C.toast(t2('Ссылка скопирована', 'Link copied')); };
      acts.append(link);
      if (d.mine) {
        const card = C.el('button', 'btn ghost', `${ICON('image')}<span>${t2('Карточка', 'Card')}</span>`); card.onclick = () => shareCard(d); acts.append(card);
        if (new Date().getMonth() === 11 || new Date().getMonth() === 0) { const yr = C.el('button', 'btn ghost', `${ICON('star')}<span>${t2('Мой год', 'My year')}</span>`); yr.onclick = () => yearRecap(d); acts.append(yr); }
        if (d.lvl >= 50) { const pb = C.el('button', 'btn ghost', `${ICON('star')}<span>${t2('Престиж', 'Prestige')}</span>`); pb.onclick = () => prestige(d); acts.append(pb); }
      } else if (x.me) { const cmp = C.el('button', 'btn ghost', `${ICON('trophy')}<span>${t2('Сравнить', 'Compare')}</span>`); cmp.onclick = () => compare(d); acts.append(cmp); }
    }
    if (d.mine) lvlHist(d.lvl);
  }

  // ---------- основная колонка: скриншоты, клипы, мастерство ----------
  function main(col, d) {
    const x = X();
    const box = C.el('section', 'pv-box media32', `<h3>${t2('Скриншоты и клипы', 'Screenshots and clips')}<em></em></h3>`);
    const grid = C.el('div', 'mg32'); box.append(grid);
    col.insertBefore(box, col.children[1] || null);
    const draw = async () => {
      const r = await x.sb.from('hub_media').select('*').eq('user_id', d.p.id).order('created_at', { ascending: false }).limit(24);
      grid.innerHTML = '';
      if (r.error) { if (d.mine) grid.append(C.el('p', 'pv-none', sqlMiss(r.error) ? SQLMSG() : E(r.error.message))); else box.remove(); return; }
      box.querySelector('em').textContent = r.data.length || '';
      if (!r.data.length && !d.mine) { box.remove(); return; }
      r.data.forEach(m => {
        if (!m.url.startsWith(MEDIA)) return;
        const it = C.el('div', 'mi32' + (m.kind === 'clip' ? ' clip' : ''));
        it.innerHTML = m.kind === 'clip' ? `<video src="${E(m.url)}" muted preload="metadata"></video><i>${ICON('play')}</i>` : `<img src="${E(m.url)}" alt="" loading="lazy">`;
        if (m.title) it.append(C.el('span', '', E(m.title)));
        it.onclick = () => viewer(m, d.mine, draw);
        if (m.kind === 'clip') { const v = it.querySelector('video'); it.onpointerenter = () => v.play().catch(() => {}); it.onpointerleave = () => { v.pause(); v.currentTime = 0; }; }
        grid.append(it);
      });
      if (d.mine) {
        const add = C.el('label', 'mi32 add', `${ICON('plus')}<span>${t2('Добавить кадр или клип', 'Add a shot or clip')}</span>`);
        const inp = C.el('input'); inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp,video/webm,video/mp4'; inp.hidden = true; add.append(inp);
        inp.onchange = () => inp.files[0] && upload(inp.files[0], draw);
        grid.append(add);
      }
    };
    draw().catch(() => box.remove());
    // мастерство по играм в списке часов
    setTimeout(() => col.querySelectorAll('.pv-game').forEach(r => {
      const nm = r.querySelector('b'); const q = C.PROJECTS.find(p => p.name === nm.textContent); if (!q) return;
      const m = mastery(d.games[q.id] || 0); if (m) nm.insertAdjacentHTML('beforeend', ` <span class="mst m-${m[1]}">${L() ? m[3] : m[2]}</span>`);
    }), 0);
  }
  async function upload(file, done) {
    const x = X();
    const clip = file.type.startsWith('video/');
    if (file.size > 25 * 1048576) { C.toast(t2('Файл больше 25 МБ', 'File is over 25 MB')); return; }
    C.toast(t2('Загружаю…', 'Uploading…'));
    let blob = file, ext = (file.name.split('.').pop() || 'bin').toLowerCase();
    if (!clip && file.type !== 'image/webp') {
      // уменьшаем картинку до 1920 по ширине и сжимаем в webp
      const img = await createImageBitmap(file); const k = Math.min(1, 1920 / img.width);
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      blob = await new Promise(r => c.toBlob(r, 'image/webp', .88)); ext = 'webp';
    }
    const name = `${x.me.id}/${Date.now().toString(36)}.${ext}`;
    const up = await x.sb.storage.from('hub-media').upload(name, blob, { contentType: blob.type || file.type, upsert: false });
    if (up.error) { C.toast(sqlMiss(up.error) ? SQLMSG() : up.error.message); return; }
    const url = MEDIA + name;
    const r = await x.sb.from('hub_media').insert({ kind: clip ? 'clip' : 'shot', url, title: file.name.replace(/\.[^.]+$/, '').slice(0, 60) });
    if (r.error) { C.toast(r.error.message); return; }
    x.unlock(clip ? 'clip_pub' : 'shot_pub'); done();
  }
  function viewer(m, mine, done) {
    const md = C.el('div', 'modal viewer32');
    md.innerHTML = m.kind === 'clip' ? `<video src="${E(m.url)}" controls autoplay></video>` : `<img src="${E(m.url)}" alt="">`;
    const bar = C.el('div', 'vb');
    if (m.title) bar.append(C.el('b', '', E(m.title)));
    const cp = C.el('button', 'btn', t2('Скопировать ссылку', 'Copy link')); cp.onclick = () => { navigator.clipboard.writeText(m.url); C.toast(t2('Скопировано', 'Copied')); }; bar.append(cp);
    if (mine) { const del = C.el('button', 'btn ghost', t2('Удалить', 'Delete')); del.onclick = async () => { if (!confirm(t2('Удалить из профиля?', 'Remove from profile?'))) return; const x = X(); await x.sb.from('hub_media').delete().eq('id', m.id); await x.sb.storage.from('hub-media').remove([m.url.slice(MEDIA.length)]); md.remove(); done(); }; bar.append(del); }
    md.append(bar); md.onclick = e => { if (e.target === md) md.remove(); };
    document.body.append(md);
  }

  // ---------- редкость достижений ----------
  let rar = null, rarAt = 0, users = 0;
  async function rarity(grid) {
    const x = X(); if (!x.sb) return;
    if (!rar || Date.now() - rarAt > 10 * 60e3) {
      const [r, u] = await Promise.all([x.sb.from('hub_ach_rarity').select('*'), x.sb.from('hub_profiles').select('id', { count: 'exact', head: true })]);
      if (r.error) return;
      rar = {}; r.data.forEach(z => rar[z.ach] = z.n); users = u.count || 1; rarAt = Date.now();
    }
    grid.querySelectorAll('.ach[data-ach]').forEach(c => {
      const pct = Math.round((rar[c.dataset.ach] || 0) / users * 1000) / 10;
      const cls = pct <= 5 ? 'r-ultra' : pct <= 20 ? 'r-rare' : '';
      if (!c.querySelector('.rar')) c.querySelector('div').append(C.el('span', 'rar ' + cls, t2(`есть у ${pct}% игроков`, `${pct}% of players`)));
    });
  }
  // подсказка для скрытого достижения за монеты
  function hints(grid) {
    const x = X(); const open = LS('hubHints', {});
    grid.querySelectorAll('.ach[data-ach]').forEach(c => {
      const a = x.A(c.dataset.ach); if (!a || !a[7] || x.got[a[0]]) return;
      const s = c.querySelector('small');
      if (open[a[0]]) { s.textContent = L() ? a[5] : a[4]; return; }
      const b = C.el('button', 'hint32', t2('Подсказка за 50', 'Hint for 50') + ' ' + (window.ECO ? ECO.COIN : ''));
      b.onclick = () => { if (!window.ECO || ECO.coins < 50) { C.toast(t2('Не хватает монет', 'Not enough coins')); return; } ECO.add(-50); const o = LS('hubHints', {}); o[a[0]] = 1; SV('hubHints', o); s.textContent = L() ? a[5] : a[4]; b.remove(); };
      s.after(b);
    });
  }

  // ---------- сравнение достижений ----------
  async function compare(d) {
    const x = X(), mine = x.got;
    const md = C.el('div', 'modal'), b = C.el('div', 'auth cmp32');
    const both = x.ACH.filter(a => mine[a[0]] && d.ach[a[0]]), onlyMe = x.ACH.filter(a => mine[a[0]] && !d.ach[a[0]]), onlyThem = x.ACH.filter(a => !mine[a[0]] && d.ach[a[0]]);
    b.innerHTML = `<h2>${t2('Сравнение достижений', 'Achievement comparison')}</h2><div class="cmpH"><div>${x.avatarHTML(x.prof)}<b>${E(x.prof.nick)}</b><em>${Object.keys(mine).length}</em></div><span>vs</span><div>${x.avatarHTML(d.p)}<b>${E(d.p.nick)}</b><em>${d.n}</em></div></div>`;
    const col = (title, list) => { const s = C.el('div', 'cmpC', `<h4>${title} <small>${list.length}</small></h4>`); list.slice(0, 40).forEach(a => s.append(C.el('div', 'ci', `${ICON(a[1])}<span>${E(L() ? a[3] : a[2])}</span>`))); return s; };
    const g = C.el('div', 'cmpG'); g.append(col(t2('Есть только у тебя', 'Only you'), onlyMe), col(t2('У обоих', 'Both'), both), col(t2('Есть только у ', 'Only ') + E(d.p.nick), onlyThem));
    b.append(g);
    const cl = C.el('button', 'btn ghost', t2('Закрыть', 'Close')); cl.onclick = () => md.remove(); b.append(cl);
    md.append(b); md.onclick = e => { if (e.target === md) md.remove(); }; document.body.append(md);
  }

  // ---------- престиж ----------
  async function prestige(d) {
    if (!confirm(t2('Престиж: уровень начнётся заново, а у ника появится звезда. Достижения и монеты останутся. Продолжить?', 'Prestige: your level starts over and your name gets a star. Achievements and coins stay. Continue?'))) return;
    const x = X(), n = (d.p.prestige || 0) + 1;
    const off = LS('hubXpOff', 0) + x.xp();
    SV('hubXpOff', off);
    const r = await x.sb.from('hub_profiles').update({ prestige: n, xp: 0 }).eq('id', x.me.id);
    if (r.error) { SV('hubXpOff', off - x.xp()); C.toast(sqlMiss(r.error) ? SQLMSG() : r.error.message); return; }
    x.prof.prestige = n; x.unlock('prestige1'); C.toast(t2('Престиж ', 'Prestige ') + n + '!'); C.refresh();
  }

  // ---------- карточка игрока картинкой ----------
  async function shareCard(d) {
    const x = X(), p = d.p, W = 1200, H = 630;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const load = src => new Promise(r => { const i = new Image(); if (/^https?:/.test(src)) i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
    const bgId = (p.bg || '').replace(/^v_/, ''); const bp = C.P(bgId) || C.P(p.fav_game || '') || C.PROJECTS[0];
    let bg = await load(bp.shot);
    // картинка с file:// портит canvas; тогда карточка без фона
    if (bg) { try { const t = document.createElement('canvas'); t.width = t.height = 1; const tg = t.getContext('2d'); tg.drawImage(bg, 0, 0, 1, 1); t.toDataURL(); } catch { bg = null; } }
    g.fillStyle = '#101317'; g.fillRect(0, 0, W, H);
    if (bg) { const k = Math.max(W / bg.width, H / bg.height); g.globalAlpha = .55; g.drawImage(bg, (W - bg.width * k) / 2, (H - bg.height * k) / 2, bg.width * k, bg.height * k); g.globalAlpha = 1; }
    const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(16,19,23,.96)'); gr.addColorStop(.62, 'rgba(16,19,23,.75)'); gr.addColorStop(1, 'rgba(16,19,23,.2)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = p.color || '#e0703f'; g.fillRect(70, 90, 150, 150);
    const av = p.avatar_url ? await load(p.avatar_url) : null;
    if (av) g.drawImage(av, 70, 90, 150, 150); else { g.fillStyle = '#fff'; g.font = '800 84px Manrope, sans-serif'; g.textAlign = 'center'; g.fillText((p.avatar || p.nick[0] || '?').slice(0, 2), 145, 195); }
    g.textAlign = 'left'; g.fillStyle = p.name_color || '#fff'; g.font = '800 64px Manrope, sans-serif'; g.fillText(p.nick, 250, 160);
    g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '500 26px Segoe UI, sans-serif'; g.fillText((p.status || t2('Игрок Miron Hub', 'Miron Hub player')).slice(0, 50), 252, 205);
    const stat = (n, v, i) => { const xx = 70 + i * 260; g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '600 22px Segoe UI, sans-serif'; g.fillText(n, xx, 360); g.fillStyle = '#fff'; g.font = '800 54px Manrope, sans-serif'; g.fillText(v, xx, 420); };
    stat(t2('Уровень', 'Level'), String(d.lvl), 0); stat(t2('Часов', 'Hours'), String(Math.round(d.min / 60)), 1); stat(t2('Достижений', 'Achievements'), String(d.n), 2); stat(t2('Место', 'Rank'), '#' + d.rank, 3);
    g.fillStyle = bp.color || '#e0703f'; g.fillRect(70, 500, 60, 6);
    g.fillStyle = 'rgba(255,255,255,.8)'; g.font = '700 24px Manrope, sans-serif'; g.fillText('Miron Hub', 70, 550);
    g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '500 20px Segoe UI, sans-serif'; g.fillText('miron11265282.github.io/MironHub', 70, 580);
    let url; try { url = c.toDataURL('image/png'); } catch { C.toast(t2('Не получилось нарисовать карточку', 'Could not draw the card')); return; }
    const md = C.el('div', 'modal'), b = C.el('div', 'auth card32');
    b.innerHTML = `<h2>${t2('Карточка игрока', 'Player card')}</h2><img src="${url}" alt="">`;
    const row = C.el('div', 'row');
    const dl = C.el('a', 'btn main', t2('Сохранить картинку', 'Save image')); dl.href = url; dl.download = 'miron-hub-' + p.nick + '.png';
    const cp = C.el('button', 'btn', t2('Скопировать', 'Copy')); cp.onclick = async () => { try { const bl = await (await fetch(url)).blob(); await navigator.clipboard.write([new ClipboardItem({ 'image/png': bl })]); C.toast(t2('Картинка скопирована', 'Image copied')); } catch { C.toast(t2('Не получилось', 'Failed')); } };
    const cl = C.el('button', 'btn ghost', t2('Закрыть', 'Close')); cl.onclick = () => md.remove();
    row.append(dl, cp, cl); b.append(row); md.append(b); md.onclick = e => { if (e.target === md) md.remove(); }; document.body.append(md);
  }

  // ---------- итоги года ----------
  async function yearRecap(d) {
    const x = X(), yr = new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear();
    const st = window.L31 ? (await hub.lib3('stats')) || {} : {};
    let ms = 0, days = 0; const per = {};
    Object.entries(st.daily || {}).forEach(([k, o]) => { if (+k.slice(0, 4) !== yr) return; const s = Object.values(o).reduce((a, b) => a + b, 0); if (s > 0) days++; ms += s; Object.entries(o).forEach(([g, v]) => per[g] = (per[g] || 0) + v); });
    const topG = Object.entries(per).sort((a, b) => b[1] - a[1])[0];
    const topP = topG && C.P(topG[0]);
    const ach = Object.values(x.got).filter(t => new Date(t).getFullYear() === yr).length;
    const s = LS('hubStreak', { best: 0 });
    const md = C.el('div', 'modal'), b = C.el('div', 'auth yr32');
    b.style.setProperty('--c', topP ? topP.color : '#e0703f');
    b.innerHTML = `${topP ? `<img class="bgimg" src="${topP.shot}" alt="">` : ''}<div class="in"><small>Miron Hub</small><h2>${t2('Мой ' + yr, 'My ' + yr)}</h2>
      <div class="yg"><div><b>${C.dur(ms || d.min * 60000)}</b><span>${t2('в играх', 'played')}</span></div><div><b>${days || '—'}</b><span>${t2('дней с играми', 'days with games')}</span></div><div><b>${ach}</b><span>${t2('достижений', 'achievements')}</span></div><div><b>${s.best || 1}</b><span>${t2('дней подряд, рекорд', 'day streak, best')}</span></div></div>
      ${topP ? `<p>${t2('Игра года: ', 'Game of the year: ')}<b>${E(topP.name)}</b> · ${C.dur(topG[1])}</p>` : ''}<p>${t2('Уровень ', 'Level ')}${d.lvl} · ${(window.ECO ? ECO.coins : 0)} ${t2('монет', 'coins')}</p></div>`;
    const cl = C.el('button', 'btn', t2('Закрыть', 'Close')); cl.onclick = () => md.remove(); b.querySelector('.in').append(cl);
    md.append(b); md.onclick = e => { if (e.target === md) md.remove(); }; document.body.append(md);
    x.unlock('year1');
  }

  // ---------- отзывы на странице игры ----------
  function reviews(box, game) {
    const x = X();
    const s = C.el('section', 'rev32', `<div class="h-sec"><h2>${t2('Отзывы игроков', 'Player reviews')}</h2></div>`);
    box.append(s);
    if (!x || !x.sb) return;
    const body = C.el('div', ''); s.append(body);
    const draw = async () => {
      const r = await x.sb.from('hub_reviews').select('*').eq('game', game).order('created_at', { ascending: false }).limit(50);
      body.innerHTML = '';
      if (r.error) { body.append(C.el('p', 'fine', sqlMiss(r.error) ? SQLMSG() : E(r.error.message))); return; }
      const list = r.data, avg = list.length ? list.reduce((a, b) => a + b.stars, 0) / list.length : 0;
      const need = list.map(z => z.user_id).filter(i => !x.profiles[i]);
      if (need.length) { const q = await x.sb.from('hub_profiles').select('*').in('id', need); (q.data || []).forEach(p => x.profiles[p.id] = p); }
      const stars = n => [1, 2, 3, 4, 5].map(i => `<i class="${i <= Math.round(n) ? 'on' : ''}">${ICON('star')}</i>`).join('');
      const sum = C.el('div', 'rsum', `<b>${list.length ? avg.toFixed(1) : '—'}</b><div><span class="stars">${stars(avg)}</span><small>${list.length} ${t2('отзывов', 'reviews')}</small></div>`);
      body.append(sum);
      const mineR = x.me && list.find(z => z.user_id === x.me.id);
      if (x.me && x.prof) {
        const f = C.el('div', 'rform');
        let st = mineR ? mineR.stars : 0;
        const pick = C.el('span', 'stars pick'); const paint = () => { pick.innerHTML = stars(st); [...pick.children].forEach((i, k) => { i.onclick = () => { st = k + 1; paint(); }; }); }; paint();
        const ta = C.el('textarea', 'rep'); ta.maxLength = 600; ta.placeholder = t2('Что понравилось, что нет…', 'What you liked and what you did not…'); ta.value = mineR ? mineR.body : '';
        const ok = C.el('button', 'btn main', mineR ? t2('Обновить отзыв', 'Update review') : t2('Оставить отзыв', 'Post review'));
        ok.onclick = async () => { if (!st) { C.toast(t2('Поставь оценку звёздами', 'Pick a star rating')); return; } const q = await x.sb.from('hub_reviews').upsert({ game, user_id: x.me.id, stars: st, body: ta.value.trim() }); if (q.error) { C.toast(q.error.message); return; } x.unlock('review1'); if (window.ECO && !mineR) { const o = LS('hubRevPaid', {}); if (!o[game]) { o[game] = 1; SV('hubRevPaid', o); ECO.add(20, t2('Отзыв', 'Review')); } } draw(); };
        f.append(C.el('small', '', mineR ? t2('Твой отзыв', 'Your review') : t2('Твоя оценка', 'Your rating')), pick, ta, ok);
        if (mineR) { const del = C.el('button', 'btn ghost', t2('Удалить', 'Delete')); del.onclick = async () => { await x.sb.from('hub_reviews').delete().eq('game', game).eq('user_id', x.me.id); draw(); }; f.append(del); }
        body.append(f);
      }
      list.forEach(z => {
        const p = x.profiles[z.user_id] || { nick: '?' };
        const it = C.el('div', 'rit', `${x.avatarHTML(p)}<div><div class="rh"><b>${E(p.nick)}</b><span class="stars sm">${stars(z.stars)}</span><small>${new Date(z.created_at).toLocaleDateString(L() ? 'en-GB' : 'ru-RU')}</small></div>${z.body ? `<p>${E(z.body)}</p>` : ''}</div>`);
        it.querySelector('.ava').onclick = () => C.go({ v: 'u', id: p.id });
        body.append(it);
      });
    };
    draw().catch(() => {});
  }

  // ---------- «слушает» ----------
  let lt = 0;
  function listening(track) {
    clearTimeout(lt);
    lt = setTimeout(() => { const x = X(); if (!x || !x.me || !x.prof) return; x.prof.listening = track || null; x.sb.from('hub_profiles').update({ listening: track ? 'PhoneLogy · ' + track : null }).eq('id', x.me.id).then(() => {}, () => {}); }, 1500);
  }

  // ---------- лидеры по монетам и карточкам ----------
  async function topRows(kind) {
    const x = X();
    const r = await x.sb.from('hub_top_wallet').select('*').order(kind === 'coins' ? 'coins' : 'cards', { ascending: false }).limit(50);
    if (r.error) return { err: sqlMiss(r.error) ? SQLMSG() : r.error.message };
    const miss = r.data.map(z => z.user_id).filter(i => !x.profiles[i]);
    if (miss.length) { const q = await x.sb.from('hub_profiles').select('*').in('id', miss); (q.data || []).forEach(p => x.profiles[p.id] = p); }
    return { rows: r.data.filter(z => x.profiles[z.user_id] && z[kind] > 0).map(z => ({ p: x.profiles[z.user_id], v: String(z[kind]), s: kind === 'coins' ? t2('монет', 'coins') : t2('карточек', 'cards') })) };
  }

  // ---------- публичная ссылка в веб-версии ----------
  function hashRoute() {
    const m = location.hash.match(/^#u=([0-9a-f-]{36})$/i);
    if (m) setTimeout(() => C.go({ v: 'u', id: m[1] }), 600);
  }

  function init(ctx) { C = ctx; streak(); setTimeout(() => { try { events(); } catch {} }, 5000); hashRoute(); }
  window.P32 = { init, head, main, rarity, hints, reviews, listening, topRows, mastery, compare, shareCard, yearRecap };
})();
