// Miron Hub — окно
(() => {
  const { PROJECTS, LINKS } = window.HUB;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const ico = n => `<svg><use href="#i-${n}"/></svg>`;
  const P = id => PROJECTS.find(p => p.id === id);
  const view = $('#view');

  const T = {
    home: ['Главная', 'Home'], news: ['Новости', 'News'], projects: ['Проекты', 'Projects'], settings: ['Настройки', 'Settings'],
    all: ['Все проекты', 'All projects'], latest: ['Свежее', 'Latest'], allNews: ['Все новости →', 'All news →'],
    where: ['Где меня найти', 'Find me'], install: ['Скачать', 'Install'], update: ['Обновить', 'Update'], play: ['Играть', 'Play'],
    open: ['Открыть', 'Open'], running: ['Запущено', 'Running'], dl: ['Загрузка', 'Downloading'], inst: ['Установка…', 'Installing…'],
    setup: ['Идёт установщик…', 'Installer is running…'], cancel: ['Отмена', 'Cancel'], queue: ['В очереди', 'Queued'], verify: ['Проверить файлы', 'Verify files'], saves: ['Сохранения в облаке', 'Cloud saves'], web: ['В браузере', 'In browser'],
    site: ['Сайт', 'Website'], folder: ['Папка', 'Folder'], remove: ['Удалить', 'Remove'], whatsNew: ['Что нового', "What's new"],
    versions: ['Версии', 'Versions'], about: ['О проекте', 'About'], installed: ['Установлено', 'Installed'], available: ['Доступно', 'Available'],
    size: ['Размер', 'Size'], played: ['Наиграно', 'Played'], stars: ['Звёзды', 'Stars'], notInst: ['не установлено', 'not installed'],
    upToDate: ['последняя', 'latest'], newVer: ['новая', 'new'], tForum: ['Форум', 'Forum'], tMods: ['Моды', 'Mods'], tWiki: ['Вики', 'Wiki'], noBuild: ['Нет сборки для этой системы', 'No build for this system'],
    phoneOnly: ['Для телефона', 'For phones'], links: ['Ссылки', 'Links'], fresh: ['Новая версия', 'New version'],
    offline: ['нет сети — показано сохранённое', 'offline — showing saved data'], loading: ['Загружаю…', 'Loading…'],
    lang: ['Язык', 'Language'], theme: ['Тема', 'Theme'], dark: ['Тёмная', 'Dark'], light: ['Светлая', 'Light'],
    lib: ['Папка для игр', 'Games folder'], change: ['Изменить', 'Change'], hide: ['Сворачивать при запуске', 'Minimize on launch'],
    hideS: ['Hub уходит в панель задач, пока ты играешь', 'Hub goes to the taskbar while you play'],
    hubUpd: ['Обновления Miron Hub', 'Miron Hub updates'], check: ['Проверить', 'Check'], ver: ['Версия', 'Version'],
    hubLatest: ['У тебя последняя версия', 'You have the latest version'], hubErr: ['Не удалось проверить', 'Could not check'],
    hubDl: ['Качаю обновление Hub', 'Downloading Hub update'], hubReady: ['Обновление готово', 'Update ready'], restart: ['Перезапустить', 'Restart'],
    sure: ['Удалить с компьютера? Сохранения игры обычно остаются.', 'Remove from this PC? Game saves usually stay.'],
    locate: ['Указать файл', 'Locate file'], noExec: ['Не нашёл, что запускать. Укажи файл игры вручную.', "Couldn't find what to run. Locate the game file."],
    missing: ['Файл пропал. Скачай заново или укажи вручную.', 'File is gone. Reinstall or locate it.'], err: ['Ошибка', 'Error'],
    done: ['Готово', 'Done'], hubNews: ['Новость Hub', 'Hub news'], private: ['Репозиторий закрыт — скачать пока нельзя', 'Repository is private — downloads unavailable'],
    dmg: ['Открыл образ — перетащи приложение в «Программы»', 'Disk image opened — drag the app to Applications'],
    setupDone: ['Установщик закрыт. Если игра не нашлась — укажи её файл.', 'Installer closed. If the game was not found, locate its file.'],
    hello: ['Все мои проекты в одном месте', 'All my projects in one place'],
    helloS: ['Качай, обновляй и запускай игры и программы miron1126. Новости о каждом релизе — здесь же.', 'Download, update and launch games and apps by miron1126. News on every release, right here.'],
    min: ['мин', 'min'], h: ['ч', 'h'], ago: ['назад', 'ago'], today: ['сегодня', 'today'], yest: ['вчера', 'yesterday'], d: ['дн.', 'd'],
    refresh: ['Обновить список', 'Refresh'], lib3: ['Библиотека', 'Library'], search3: ['Поиск', 'Search'], big3: ['Большой экран', 'Big screen'], friends: ['Друзья', 'Friends'], top: ['Лидеры', 'Leaders'], store: ['Награды', 'Rewards'], manage: ['Управление', 'Manage'], sysinfo: ['Система', 'System']
  };
  let B = { settings: { lang: 'ru', theme: 'studio' }, seen: {}, os: 'win', version: '' };
  const WEB = () => B.os === 'web';
  const L = () => (B.settings.lang === 'en' ? 1 : 0);
  const t = k => (T[k] ? T[k][L()] : k);
  const pname = p => (L() && p.nameEn) || p.name;
  const info = {};
  const prog = {};
  let cur = { v: 'home' };

  // ---------- форматирование ----------
  const mb = b => (b && b < 1048576 ? (L() ? '<1 MB' : '<1 МБ') : b ? (b / 1048576 >= 1000 ? (b / 1073741824).toFixed(1) + ' GB' : Math.round(b / 1048576) + ' MB').replace('MB', L() ? 'MB' : 'МБ').replace('GB', L() ? 'GB' : 'ГБ') : '—');
  function ago(iso) {
    if (!iso) return '';
    const d = (Date.now() - new Date(iso)) / 864e5;
    if (d < 1) return t('today'); if (d < 2) return t('yest');
    if (d < 30) return Math.floor(d) + ' ' + t('d') + ' ' + t('ago');
    return new Date(iso).toLocaleDateString(L() ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  const dur = ms => { const m = Math.round((ms || 0) / 6e4); return m < 60 ? m + ' ' + t('min') : (m / 60).toFixed(1).replace('.0', '') + ' ' + t('h'); };
  const toast = msg => { const d = el('div', '', escHTML(msg)); $('#toast').append(d); setTimeout(() => d.remove(), 4200); };
  window.HUBTOAST = toast;

  // Текст и картинка из описания релиза
  function digest(rel, p) {
    const root = renderMD(rel.body);
    const imgs = $$('img', root).filter(i => !i.classList.contains('badge') && !/shields\.io|badge/.test(i.src));
    // берём картинку после баннера, если есть: она обычно про саму версию
    const img = (imgs[1] || imgs[0] || {}).src || p.img;
    const want = L() ? /what'?s new|🇬🇧/i : /что нового|🇷🇺/i;
    let items = [];
    const hs = $$('h1,h2,h3', root);
    const h = hs.find(x => want.test(x.textContent));
    if (h) { let n = h.nextElementSibling; while (n && !/^H[1-3]$/.test(n.tagName)) { if (n.tagName === 'UL' || n.tagName === 'OL') items.push(...$$('li', n).map(li => li.textContent)); n = n.nextElementSibling; } }
    if (!items.length) items = $$('li', root).map(li => li.textContent);
    let text = items.slice(0, 3).join(' · ');
    if (!text) text = [...$$('p', root)].map(x => x.textContent.trim()).filter(Boolean).find(s => s.length > 20) || '';
    const title = (rel.name || rel.tag || '').replace(/\s+/g, ' ').trim();
    return { img, text: text.replace(/\s+/g, ' ').slice(0, 260), title };
  }

  // ---------- данные ----------
  async function load(id, force) {
    const d = await hub.info(id, force);
    info[id] = d;
    if (d.busy && !prog[id]) prog[id] = d.busy;
    return d;
  }
  async function loadAll(force) { await Promise.all(PROJECTS.map(p => load(p.id, force).catch(() => null))); renderRail(); }
  const hasUpd = d => d && d.installed && d.asset && d.installed.tag !== d.asset.tag && d.installed.tag !== '?';
  const isNew = (p, d) => d && d.releases[0] && B.seen[p.id] && B.seen[p.id] !== d.releases[0].tag;

  // ---------- левая панель ----------
  function renderRail() {
    const box = $('#plist'); box.innerHTML = '';
    for (const p of PROJECTS) {
      const d = info[p.id];
      const a = el('a', 'pl' + (cur.v === 'p' && cur.id === p.id ? ' on' : ''));
      a.style.setProperty('--acc', p.color);
      let sub = d && d.releases[0] ? d.releases[0].tag : '…', cls = '';
      if (d && d.installed) { sub = d.installed.tag; cls = 'inst'; }
      if (hasUpd(d)) { sub = '↑ ' + d.asset.tag; cls = ''; }
      a.innerHTML = `<img src="${p.shot}" alt=""><span class="nm"><b>${escHTML(pname(p))}</b><small class="${cls}">${escHTML(sub)}</small></span>`;
      if (d && d.running) a.append(el('i', 'dot run'));
      else if (hasUpd(d) || isNew(p, d)) a.append(el('i', 'dot'));
      a.onclick = () => go({ v: 'p', id: p.id });
      box.append(a);
    }
    if (window.LCH && !WEB()) LCH.rail(box);
    $$('.nav').forEach(n => n.classList.toggle('on', n.dataset.go === cur.v));
    $('#newsDot').hidden = !PROJECTS.some(p => isNew(p, info[p.id]));
    const ed = $('#ecoDot'); if (ed) ed.hidden = !(window.ECO && ECO.dailyReady());
    if (window.ACC) {
      const ab = $('#accBox'); ab.innerHTML = ''; const ch = ACC.chip(); if (cur.v === 'me') ch.classList.add('on'); ab.append(ch);
      const n = ACC.unreadCount(), fb = $('#frBadge'); fb.hidden = !n; fb.textContent = n > 99 ? '99+' : n;
    }
  }

  // ---------- главная кнопка проекта ----------
  function mainBtn(p) {
    const d = info[p.id], b = el('button', 'btn main');
    b.dataset.pid = p.id;
    b.style.setProperty('--acc', p.color);
    const pr = prog[p.id];
    if (pr) {
      if (pr.phase === 'dl') {
        const pct = pr.total ? Math.min(100, Math.round(pr.got / pr.total * 100)) : 0;
        b.innerHTML = `<i class="bar" style="width:${pct}%"></i><span>${t('dl')} ${pct}%</span><small>${pr.speed ? mb(pr.speed) + '/s' : ''}</small>`;
        b.title = t('cancel'); b.onclick = () => hub.cancel(p.id);
      } else if (pr.phase === 'queue') { b.innerHTML = `<span>${t('queue')}</span><small>${t('cancel')}</small>`; b.onclick = () => hub.cancel(p.id); }
      else { b.innerHTML = `<span>${t(pr.phase === 'setup' ? 'setup' : 'inst')}</span>`; b.disabled = true; }
      return b;
    }
    if (!d) { b.innerHTML = `<span>${t('loading')}</span>`; b.disabled = true; return b; }
    if (window.L31 && L31.LS('hubPaused', {})[p.id] && d.asset) { b.innerHTML = `${ico('dl')}<span>${L() ? 'Resume' : 'Продолжить'}</span><small>${L() ? 'paused' : 'пауза'}</small>`; b.onclick = () => doInstall(p); return b; }
    if (d.running) { b.className = 'btn main play'; b.innerHTML = `${ico('play')}<span>${t('running')}</span>`; b.disabled = true; return b; }
    if (hasUpd(d)) { b.innerHTML = `${ico('up')}<span>${t('update')}</span><small>${mb(d.asset.size)}</small>`; b.onclick = () => doInstall(p); return b; }
    if (d.installed && d.installed.exec) { b.className = 'btn main play'; b.innerHTML = `${ico('play')}<span>${t(p.id === 'mess' || p.id === 'techverse' ? 'open' : 'play')}</span>`; b.onclick = () => doLaunch(p); return b; }
    if (d.asset) { b.innerHTML = `${ico('dl')}<span>${WEB() ? (L() ? 'Download' : 'Скачать') : t('install')}</span><small>${mb(d.asset.size)}</small>`; b.onclick = () => doInstall(p); return b; }
    if (p.mobile) { b.innerHTML = `${ico('phone')}<span>${t('phoneOnly')}</span>`; b.onclick = () => go({ v: 'p', id: p.id }); return b; }
    b.innerHTML = `<span>${d.err && /404/.test(d.err) ? t('private') : t('noBuild')}</span>`; b.disabled = true; b.style.minWidth = 'auto';
    return b;
  }
  async function doInstall(p) {
    prog[p.id] = { phase: 'dl', got: 0, total: info[p.id].asset.size };
    refresh();
    const wasInst = !!(info[p.id] && info[p.id].installed);
    const r = await hub.install(p.id);
    delete prog[p.id]; dlFun();
    if (r.err) {
      if (r.err === 'paused') toast(pname(p) + (L() ? ': paused, progress kept' : ': пауза, скачанное сохранено'));
      else if (/^nospace:/.test(r.err)) { sfx.err(); toast(pname(p) + (L() ? ': not enough disk space, need about ' : ': мало места на диске, нужно около ') + r.err.split(':')[1] + (L() ? ' MB' : ' МБ')); }
      else if (r.err !== 'cancel') { sfx.err(); toast(`${pname(p)}: ${r.err === 'no-exec' ? t('noExec') : t('err') + ' — ' + r.err}`); }
    }
    else {
      { const x = L31.LS('hubPaused', {}); delete x[p.id]; L31.SV('hubPaused', x); }
      info[p.id] = r.ok;
      const k = info[p.id].installed && info[p.id].installed.kind;
      if (k === 'dmg') toast(t('dmg'));
      else if (k === 'setup' && !info[p.id].installed.exec) toast(t('setupDone'));
      else toast(`${pname(p)} — ${t('done')}`);
      sfx.done();
    }
    await load(p.id).catch(() => {});
    if (!r.err && window.ACC) ACC.track('install', { update: wasInst });
    refresh();
  }
  async function doLaunch(p) {
    const r = await hub.launch(p.id);
    if (r.err) { sfx.err(); toast(r.err === 'missing' ? t('missing') : t('noExec')); } else { sfx.launch(); window.ACC && ACC.track('launch', p.id); }
  }

  // ---------- главная ----------
  function folder(p) {
    const d = info[p.id];
    const f = el('div', 'folder');
    f.dataset.no = p.no; f.dataset.skin = p.id; f.dataset.pv = p.id; f.style.setProperty('--acc', p.color);
    let badge = '';
    if (d && d.running) badge = `<span class="badge ok">${t('running')}</span>`;
    else if (hasUpd(d)) badge = `<span class="badge up">↑ ${escHTML(d.asset.tag)}</span>`;
    else if (d && d.installed) badge = `<span class="badge ok">${t('installed')}</span>`;
    else if (d && d.releases[0]) badge = `<span class="badge">${escHTML(d.releases[0].tag)}</span>`;
    f.innerHTML = `<div class="shot"><img src="${p.shot}" alt="" loading="lazy">${badge}</div>
      <div class="bd"><h3>${escHTML(pname(p))}</h3><div class="g">${p.genre[L()]}</div>
      <div class="ft"><span>${d && d.releases[0] ? ago(d.releases[0].date) : '…'}</span>${d && d.stars != null ? `<span class="st">${ico('star')}${d.stars}</span>` : ''}</div></div>`;
    f.onclick = () => go({ v: 'p', id: p.id });
    return f;
  }
  function feed(limit) {
    const items = [];
    for (const p of PROJECTS) {
      const d = info[p.id]; if (!d) continue;
      d.releases.slice(0, limit ? 2 : 3).forEach(r => items.push({ p, r }));
    }
    items.sort((a, b) => new Date(b.r.date) - new Date(a.r.date));
    return limit ? items.slice(0, limit) : items;
  }
  function newsItem({ p, r }, compact) {
    const g = digest(r, p);
    const n = el('div', 'ni' + (compact ? ' compact' : ''));
    n.style.setProperty('--acc', p.color);
    n.innerHTML = `<img src="${escHTML(g.img)}" alt=""><div><div class="meta"><b>${escHTML(pname(p))}</b><span>${escHTML(r.tag)}</span><span>${ago(r.date)}</span></div>
      <h3>${escHTML(g.title)}</h3><p>${escHTML(g.text)}</p></div>`;
    $('img', n).onerror = function () { this.src = p.img; };
    n.onclick = () => go({ v: 'p', id: p.id, tab: 'new', tag: r.tag });
    return n;
  }
  let hubNews = null;
  function hubNewsItems() {
    if (!hubNews || !Array.isArray(hubNews.items)) return [];
    return hubNews.items.slice(0, 20).map(x => {
      const blog = x.kind === 'blog';
      const n = el('div', 'ni hub compact' + (blog ? ' blog' : ''));
      n.innerHTML = `<div><div class="meta"><b>${blog ? (L() ? 'Dev blog · miron1126' : 'Дев-блог · miron1126') : 'Miron Hub'}</b><span>${escHTML(x.date || '')}</span></div><h3>${escHTML((L() && x.titleEn) || x.title || '')}</h3><p>${escHTML((L() && x.textEn) || x.text || '')}</p></div>`;
      const body = (L() && x.bodyEn) || x.body;
      if (body) {
        const more = el('div', 'md more'); more.hidden = true; more.append(renderMD(body)); n.firstChild.append(more);
        n.onclick = e => { if (e.target.closest('a,.blogbar')) return; more.hidden = !more.hidden; n.classList.toggle('open', !more.hidden); if (!more.hidden) { ACC.track('blog'); if (blog && !n._bb && window.FUN) { n._bb = 1; FUN.blog(more, ('blog:' + (x.id || x.date + ' ' + x.title)).slice(0, 80)); } } };
      } else if (x.url && /^https:/.test(x.url)) n.onclick = () => hub.open(x.url);
      return n;
    });
  }

  function renderHome() {
    const w = el('div', 'fade');
    H3.home(w);
    if (window.C36) { C36.feed(w); C36.polls(w); }
    w.append(el('div', 'h-sec', `<h2>${t('all')}</h2><a data-refresh>${t('refresh')}</a>`));
    const g = el('div', 'grid'); PROJECTS.forEach((p, i) => { const f = folder(p); f.style.setProperty('--i', i); g.append(f); }); w.append(g);
    const soon = (hubNews && Array.isArray(hubNews.soon) && hubNews.soon.length) ? hubNews.soon : [{ no: '08', title: 'Секретный проект', titleEn: 'Secret project', text: 'Папка пока закрыта. Первые кадры появятся здесь.', textEn: 'The folder is still closed. First shots will appear here.', color: '#8f7e6b' }];
    w.append(el('div', 'h-sec', `<span class="stamp">${L() ? 'SOON' : 'СКОРО'}</span><h2>${L() ? 'Coming soon' : 'Скоро'}</h2>`));
    const sg = el('div', 'grid soon');
    soon.forEach((x, i) => {
      const c = el('div', 'folder soonf'); c.dataset.no = x.no || '··'; c.style.setProperty('--acc', /^#[0-9a-f]{3,8}$/i.test(x.color || '') ? x.color : '#8f7e6b'); c.style.setProperty('--i', i);
      c.innerHTML = `<div class="shot q">${x.img && /^https:/.test(x.img) ? `<img src="${escHTML(x.img)}" alt="">` : '<b>?</b>'}<span class="badge">${escHTML((L() && x.etaEn) || x.eta || (L() ? 'soon' : 'скоро'))}</span></div><div class="bd"><h3>${escHTML((L() && x.titleEn) || x.title || '')}</h3><div class="g">${escHTML((L() && x.textEn) || x.text || '')}</div></div>`;
      c.onclick = () => hub.open(x.url && /^https:/.test(x.url) ? x.url : LINKS.tg);
      sg.append(c);
    });
    const idea = el('div', 'folder soonf idea'); idea.dataset.no = '+'; idea.style.setProperty('--acc', '#e0703f');
    idea.innerHTML = `<div class="shot q"><b>+</b></div><div class="bd"><h3>${L() ? 'Your idea' : 'Твоя идея'}</h3><div class="g">${L() ? 'Suggest the next project in Telegram' : 'Предложи следующий проект в Telegram'}</div></div>`;
    idea.onclick = () => hub.open(LINKS.tg); sg.append(idea);
    w.append(sg);

    w.append(el('div', 'h-sec', `<span class="stamp">NEW</span><h2>${t('latest')}</h2><a data-go2="news">${t('allNews')}</a>`));
    const nw = el('div', 'news');
    hubNewsItems().slice(0, 1).forEach(n => nw.append(n));
    const items = feed(0);
    if (items.length) items.slice(0, 3).forEach(x => nw.append(newsItem(x)));
    else nw.append(el('div', 'skel'));
    w.append(nw);

    w.append(el('div', 'h-sec', `<span class="stamp">@</span><h2>${t('where')}</h2>`));
    const wh = el('div', 'where');
    [['tg', 'tg', 'Telegram', 't.me/miron1126'], ['yt', 'yt', 'YouTube', '@Miron11265'], ['gh', 'gh', 'GitHub', 'miron11265282'], ['site', 'globe', L() ? 'Website' : 'Сайт', 'miron11265282.github.io']]
      .forEach(([k, i, n, s]) => { const b = el('button', '', `${ico(i)}<span><b>${n}</b><small>${s}</small></span>`); b.onclick = () => hub.open(LINKS[k]); wh.append(b); });
    w.append(wh);
    $('[data-refresh]', w).onclick = async () => { await loadAll(true); refresh(); };
    $('[data-go2]', w).onclick = () => go({ v: 'news' });
    return w;
  }

  function renderNews() {
    const w = el('div', 'fade');
    w.append(el('div', 'h-sec', `<h2 style="font-size:30px">${t('news')}</h2>`));
    const nw = el('div', 'news');
    hubNewsItems().forEach(n => nw.append(n));
    const items = feed(0);
    if (!items.length) nw.append(el('div', 'skel'));
    items.forEach(x => nw.append(newsItem(x)));
    w.append(nw);
    // отметить всё прочитанным
    PROJECTS.forEach(p => { const d = info[p.id]; if (d && d.releases[0]) { B.seen[p.id] = d.releases[0].tag; hub.seen(p.id, d.releases[0].tag); } });
    setTimeout(renderRail, 50);
    return w;
  }


  // ---------- скины: у каждого проекта своё оформление ----------
  const rnd = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  function frameTitle(p) {
    return { flashlab: 'fastboot — flashlab7', techshop: 'TECHSHOP.EXE', mess: 'miron1126mess', techverse: 'Пуск', numerology: '✦ 1 · 9 · 7', phonelogy: '', signallost: 'NO SIGNAL', cooking: 'Бабушкино кафе', party: 'Бросай кубик' }[p.id] || '';
  }
  function preFor(p, tag) {
    if (p.id === 'flashlab') return `<pre class="term"><span>$ fastboot devices</span><span>FL7-${tag.replace(/\W/g, '') || '7'}  fastboot</span><span>$ fastboot flash boot boot.img</span><span class="ok">OKAY [ 0.42s ]</span><i class="cur"></i></pre>`;
    if (p.id === 'techshop') return `<div class="era">${['1995', '2001', '2008', '2014', '2020', '2026'].map((y, i) => `<b style="--i:${i}">${y}</b>`).join('')}</div>`;
    if (p.id === 'numerology') return `<div class="nums">${[1, 9, 7, 3].map(n => `<b>${n}</b>`).join('')}</div>`;
    if (p.id === 'phonelogy') return `<div class="note">${L() ? 'Order' : 'Заказ'} №${p.no} · ${tag}</div>`;
    return '';
  }
  function decoFor(p) {
    if (p.id === 'phonelogy') return '<i class="mat"></i><i class="ruler"></i>';
    if (p.id === 'flashlab') return '<i class="scan"></i>' + rnd(14, i => `<em style="--x:${(i * 37) % 100}%;--d:${(i * 0.7) % 5}s;--s:${6 + (i * 13) % 9}s">${['0x7F', 'boot', 'OKAY', 'sparse', 'lk', 'vbmeta', 'recovery'][i % 7]}</em>`);
    if (p.id === 'techshop') return '<i class="crt"></i><i class="grid"></i>';
    if (p.id === 'numerology') return rnd(18, i => `<em style="--x:${(i * 53) % 100}%;--y:${(i * 29) % 100}%;--d:${(i * 0.6) % 6}s;--z:${14 + (i * 7) % 30}px">${(i * 7) % 9 + 1}</em>`) + rnd(26, i => `<s style="--x:${(i * 41) % 100}%;--y:${(i * 67) % 100}%;--d:${(i * 0.37) % 4}s"></s>`);
    if (p.id === 'mess' || p.id === 'techverse') {
      const cols = p.id === 'mess' ? ['#1ba1e2', '#0e7fbf', '#2fa3b5', '#6bc3e8', '#155a8a', '#1ba1e2'] : ['#00a300', '#e3a21a', '#2d89ef', '#9f00a7', '#ee1111', '#00aba9', '#ff0097', '#603cba'];
      const ic = p.id === 'mess' ? ['✉', '☎', '☺', '#', '♪', '✓'] : ['⌂', '☰', '★', '⚙', '♫', '✎', '⏻', '⊞'];
      return '<div class="tiles">' + rnd(12, i => `<b class="${i % 5 === 0 ? 'w' : ''}" style="--c:${cols[i % cols.length]};--d:${(i * 0.9) % 7}s">${ic[i % ic.length]}</b>`) + '</div>';
    }
    return '';
  }

  // ---------- страница проекта ----------
  function renderProject(id, tab = 'new', tag) {
    const p = P(id), d = info[id];
    const w = el('div', 'fade'); w.style.setProperty('--acc', p.color);
    const top = el('section', 'pp-top');
    const tag0 = d && d.releases[0] ? escHTML(d.releases[0].tag) : '';
    top.innerHTML = `<div class="in"><div class="g">№ ${p.no} · ${p.genre[L()]}</div>${preFor(p, tag0)}<h1>${escHTML(pname(p))}</h1><div class="actions"></div></div>
      <img class="bgimg" src="${p.shot}" alt="">`;
    const act = $('.actions', top);
    act.append(mainBtn(p));
    if (p.web) { const b = el('button', 'btn', `${ico('globe')}<span>${t('web')}</span>`); b.onclick = () => { hub.open(p.web); ACC.track('web'); }; act.append(b); }
    w.append(top);
    top.dataset.form = (window.STUDIO && STUDIO.form(id)) || 'mon';
    setTimeout(() => { if (w.isConnected) w.append(el('div', 'pp-wm', escHTML(pname(p)))); }, 0);

    const facts = el('div', 'facts');
    const inst = d && d.installed;
    const avail = d && (d.asset ? d.asset.tag : d.releases[0] && d.releases[0].tag);
    facts.innerHTML = `
      <div class="fact"><small>${t('installed')}</small><b class="${inst ? 'ok' : ''}">${inst ? escHTML(inst.tag) : t('notInst')}</b></div>
      <div class="fact"><small>${t('available')}</small><b class="${hasUpd(d) ? 'up' : ''}">${avail ? escHTML(avail) : '—'} <small style="display:inline;font-size:11px">${hasUpd(d) ? t('newVer') : inst ? t('upToDate') : ''}</small></b></div>
      <div class="fact"><small>${t('size')}</small><b>${d && d.asset ? mb(d.asset.size) : '—'}</b></div>
      <div class="fact"><small>${inst ? t('played') : t('stars')}</small><b>${inst ? dur(inst.play) : d && d.stars != null ? d.stars : '—'}</b></div>`;
    w.append(facts);

    if (d && d.mobile.length) {
      const m = el('div', 'mob'); m.style.marginTop = '14px';
      d.mobile.forEach(x => { const b = el('button', 'btn', `${ico('phone')}<span>${x.ext === 'apk' ? 'Android APK' : 'iPhone IPA'}</span><small style="font:700 11px var(--mono);opacity:.7">${mb(x.size)}</small>`); b.onclick = () => hub.open(x.url); m.append(b); });
      w.append(m);
    }

    const cols = el('div', 'cols');
    const left = el('div');
    const tabs = el('div', 'tabs');
    [['new', 'whatsNew'], ['ver', 'versions']].concat(window.C36 && !p.mobile ? [['forum', 'tForum'], ['mods', 'tMods'], ['wiki', 'tWiki']] : []).forEach(([k, n]) => { const b = el('button', tab === k ? 'on' : '', t(n)); b.onclick = () => go({ v: 'p', id, tab: k }); tabs.append(b); });
    if (d && d.err) tabs.append(el('span', 'offline', /404/.test(d.err) ? t('private') : t('offline')));
    left.append(tabs);
    if (!d) left.append(el('div', 'skel'));
    else if (tab === 'forum' && window.C36) C36.forum(left, id, tag);
    else if (tab === 'mods' && window.C36) C36.mods(left, id);
    else if (tab === 'wiki' && window.C36) C36.wiki(left, id);
    else if (tab === 'ver') {
      const v = el('div', 'vers');
      d.releases.forEach(r => { const x = el('div', 'ver', `<b>${escHTML(r.tag)}</b><span>${escHTML(r.name || '')}</span><small>${ago(r.date)}</small>`); x.onclick = () => go({ v: 'p', id, tab: 'new', tag: r.tag }); v.append(x); });
      if (!d.releases.length) v.append(el('div', 'empty', L() ? 'Nothing here yet' : 'Пока пусто'));
      left.append(v);
    } else {
      const r = d.releases.find(x => x.tag === tag) || d.releases[0];
      const box = el('div', 'md');
      if (r) { box.append(el('div', '', `<div class="meta" style="font:700 12px var(--mono);color:var(--mute)">${escHTML(r.tag)} · ${ago(r.date)}</div>`)); box.append(renderMD(r.body || r.name)); }
      else box.append(el('div', 'empty', L() ? 'Nothing here yet' : 'Пока пусто'));
      left.append(box);
      if (window.P32 && !p.mobile) P32.reviews(left, id);
      if (r && B.seen[id] !== d.releases[0].tag) { B.seen[id] = d.releases[0].tag; hub.seen(id, B.seen[id]); setTimeout(renderRail, 50); }
    }
    const side = el('aside', 'side');
    const about = el('div', 'box', `<h4>${t('about')}</h4><p>${p.text[L()]}</p>`);
    const links = el('div', 'box', `<h4>${t('links')}</h4>`);
    [['globe', t('site'), p.site], ['gh', 'GitHub', 'https://github.com/' + p.repo], ['dl', 'Releases', 'https://github.com/' + p.repo + '/releases']]
      .forEach(([i, n, u]) => { if (!u) return; const a = el('a', 'lk', `${ico(i)}<span>${n}</span>`); a.onclick = () => hub.open(u); links.append(a); });
    side.append(about, links);
    if (window.L31) side.append(L31.noteBox(id, pname(p)));
    if (d && (d.installed || (d.asset && d.asset.kind === 'setup'))) {
      const mg = el('div', 'box', `<h4>${t('manage')}</h4>`);
      const add = (i, n, fn, cls) => { const x = el('a', 'lk' + (cls ? ' ' + cls : ''), `${ico(i)}<span>${n}</span>`); x.onclick = fn; mg.append(x); };
      if (d.installed) add('folder', t('folder'), () => hub.folder(id));
      if (d.installed) add('check', t('verify'), () => LCH.verify(id, pname(P(id))));
      if (d.installed) add('cloud', t('saves'), () => LCH.saves(id, pname(P(id))));
      add('link', t('locate'), async () => { if (await hub.locate(id)) { await load(id); refresh(); } });
      if (d.installed) add('trash', t('remove'), async () => { if (confirm(t('sure'))) { await hub.uninstall(id); await load(id); refresh(); } }, 'danger');
      side.append(mg);
    }
    cols.append(left, side);
    w.append(cols);
    return w;
  }

  // ---------- настройки ----------
  function seg(opts, val, fn) {
    const s = el('div', 'seg');
    opts.forEach(([v, n]) => { const b = el('button', v === val ? 'on' : '', n); b.onclick = () => fn(v); s.append(b); });
    return s;
  }
  function item(title, sub, ctrl) { const i = el('div', 'it', `<div><b>${title}</b><small>${sub || ''}</small></div>`); if (ctrl) i.append(ctrl); return i; }
  function renderSettings() {
    const w = el('div', 'fade');
    w.append(el('div', 'h-sec', `<h2 style="font-size:30px">${t('settings')}</h2>`));
    const s = el('div', 'set');
    s.append(item(t('lang'), 'Русский / English', seg([['ru', 'RU'], ['en', 'EN']], B.settings.lang, v => setS({ lang: v }))));
    VIS.settings(s, item, seg, setS, el);
    if (WEB()) {
      const sw = el('button', 'sw' + (B.settings.sound !== false ? ' on' : '')); sw.onclick = () => { sfx.toggle(); setS({ sound: B.settings.sound === false }); }; s.append(item(L() ? 'Sounds' : 'Звуки', '', sw));
      const bb = el('button', 'btn', `${ICON('flag')}<span>${L() ? 'Report' : 'Написать'}</span>`); bb.onclick = () => LCH.bug(); s.append(item(L() ? 'Report a bug' : 'Сообщить об ошибке', '', bb));
      const dl = el('button', 'btn main', `${ico('dl')}<span>${L() ? 'Download' : 'Скачать'}</span>`); dl.onclick = () => hub.open('https://github.com/miron11265282/MironHub/releases/latest');
      s.append(item(L() ? 'Hub for Windows' : 'Hub для Windows', L() ? 'Install games in one click, overlay, clips and cloud saves' : 'Установка игр в один клик, оверлей, клипы и облачные сохранения', dl));
      w.append(s); return w;
    }
    const ch = el('button', 'btn', t('change')); ch.onclick = async () => { const d = await hub.pickDir(); if (d) { B.lib = d; refresh(); } };
    s.append(item(t('lib'), `<span class="path">${escHTML(B.lib || '')}</span>`, ch));
    LCH.settings(s, item, seg, setS, el, B);
    L31.settings(s, item, seg, setS, B);
    if (!WEB() || navigator.mediaDevices) C33.settings(s, item, seg);
    if (!WEB()) R35.settings(s, item, seg, setS);
    const sw = el('button', 'sw' + (B.settings.hideOnPlay ? ' on' : '')); sw.onclick = () => setS({ hideOnPlay: !B.settings.hideOnPlay });
    s.append(item(t('hide'), t('hideS'), sw));
    const tg = (k, title, sub) => { const b = el('button', 'sw' + (B.settings[k] ? ' on' : '')); b.onclick = () => { sfx.toggle(); setS({ [k]: !B.settings[k] }); }; s.append(item(title, sub, b)); };
    tg('sound', L() ? 'Sounds' : 'Звуки', L() ? 'Clicks, launch and download sounds' : 'Клики, звук запуска и загрузки');
    tg('hoverSound', L() ? 'Hover sound' : 'Звук наведения', L() ? 'A soft tick when the mouse moves over buttons' : 'Тихий щелчок, когда мышь проходит по кнопкам');
    { const b = el('button', 'sw' + (localStorage.getItem('hubWxOff') !== '1' ? ' on' : '')); b.onclick = () => { localStorage.setItem('hubWxOff', localStorage.getItem('hubWxOff') === '1' ? '0' : '1'); refresh(); }; s.append(item(L() ? 'Weather on home' : 'Погода на главной', L() ? 'By your city from the internet (wttr.in)' : 'По твоему городу из интернета (wttr.in)', b)); }
    { const b = el('button', 'btn', `${ico('play')}<span>${L() ? 'Open' : 'Открыть'}</span>`); b.onclick = () => H3.bigOpen(); s.append(item(L() ? 'Big screen' : 'Большой экран', L() ? 'For a TV and a gamepad. Ctrl+K — search across Hub' : 'Для телевизора и геймпада. Ctrl+K — поиск по всему Hub', b)); }
    tg('splash', L() ? 'Splash screen' : 'Заставка', L() ? 'Logo animation on start' : 'Анимация логотипа при запуске');
    tg('tray', L() ? 'Tray icon' : 'Значок в трее', L() ? 'Closing the window keeps Hub near the clock' : 'Крестик прячет Hub к часам, игры можно запускать оттуда');
    { const b = el('button', 'sw' + (B.settings.overlay !== false ? ' on' : '')); b.onclick = () => { sfx.toggle(); setS({ overlay: B.settings.overlay === false }); }; s.append(item(L() ? 'In-game overlay (Shift+Tab)' : 'Оверлей в игре (Shift+Tab)', L() ? 'Playtime, achievements, friends and chat on top of the game. Shift+F12 takes a screenshot' : 'Время, достижения, друзья и чат поверх игры. Shift+F12 — скриншот', b)); }
    {
      const kb = el('button', 'btn keycap', escHTML(B.settings.ovKey || 'Shift+Tab'));
      kb.onclick = () => {
        kb.textContent = L() ? 'Press keys…' : 'Нажми сочетание…'; kb.classList.add('wait');
        const f = e => {
          e.preventDefault(); if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
          const mods = [e.ctrlKey && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift'].filter(Boolean);
          let k = e.key.length === 1 ? e.key.toUpperCase() : e.key; if (k === ' ') k = 'Space';
          if (e.key === 'Escape') { document.removeEventListener('keydown', f, true); refresh(); return; }
          if (!mods.length && !/^F\d+$/.test(k)) { kb.textContent = L() ? 'Need Ctrl/Alt/Shift or F-key' : 'Нужен Ctrl/Alt/Shift или F-клавиша'; return; }
          document.removeEventListener('keydown', f, true); setS({ ovKey: [...mods, k].join('+') });
        };
        document.addEventListener('keydown', f, true);
      };
      s.append(item(L() ? 'Overlay key' : 'Клавиша оверлея', L() ? 'Click and press a combination' : 'Нажми на кнопку и затем сочетание клавиш', kb));
    }
    tg('clips', L() ? 'Clips (Shift+F11)' : 'Клипы (Shift+F11)', L() ? 'Keeps the last 30 s of the screen while a game runs. Uses some CPU' : 'Пока идёт игра, Hub держит последние 30 секунд экрана. Немного нагружает компьютер');
    if (B.os !== 'linux') tg('autostart', L() ? 'Start with system' : 'Автозапуск', L() ? 'Hub starts hidden in the tray' : 'Hub стартует вместе с системой, тихо в трее');
    const cu = el('button', 'btn', t('check')); cu.onclick = () => hub.checkHub();
    s.append(item(t('hubUpd'), `${t('ver')} ${escHTML(B.version)} · ${t('sysinfo')}: ${B.os} ${B.arch || ''}`, cu));
    const gh = el('button', 'btn', `${ico('gh')}<span>MironHub</span>`); gh.onclick = () => hub.open(LINKS.hub);
    s.append(item('GitHub', 'github.com/miron11265282/MironHub', gh));
    w.append(s);
    return w;
  }
  async function setS(o) { if (o.theme && o.theme !== B.settings.theme) ACC.track('theme'); if (o.lang && o.lang !== B.settings.lang) ACC.track('lang'); B.settings = await hub.settings(o); sfx.set(B.settings.sound !== false); applyS(); refresh(); }
  function applyS() {
    document.documentElement.dataset.l = B.settings.lang;
    VIS.apply(B.settings, L);
    document.documentElement.lang = B.settings.lang;
    $$('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
    $$('[data-t-title]').forEach(e => { e.title = t(e.dataset.tTitle); });
  }

  // ---------- навигация ----------
  const ORDER = ['home', 'lib', 'news', 'store', 'top', 'friends', 'players', 'u', 'me', 'p', 'settings'];
  function go(c) {
    sfx.nav(); const back = ORDER.indexOf(c.v) < ORDER.indexOf(cur.v); cur = c;
    if (window.ACC) { if (c.v === 'p') ACC.track('page', c.id); if (c.v === 'news') ACC.track('news'); }
    H3.transition(() => refresh(true), back);
  }
  function refresh(scroll) {
    const y = view.scrollTop;
    view.innerHTML = '';
    document.body.dataset.skin = cur.v === 'p' ? cur.id : '';
    let n;
    if (cur.v === 'news') n = renderNews();
    else if (cur.v === 'settings') n = renderSettings();
    else if (cur.v === 'me') n = ACC.renderMe();
    else if (cur.v === 'friends') n = ACC.renderFriends();
    else if (cur.v === 'u') n = (ACC.user && cur.id === ACC.user.id) ? ACC.renderMe() : PROF.view(cur.id);
    else if (cur.v === 'top') n = PROF.top(cur.tab);
    else if (cur.v === 'players') n = SOC.players();
    else if (cur.v === 'store') n = ECO.view(cur.tab);
    else if (cur.v === 'p') n = renderProject(cur.id, cur.tab, cur.tag);
    else if (cur.v === 'lib') n = H3.library(cur.tab);
    else n = renderHome();
    if (!scroll) n.classList.remove('fade');
    view.append(n);
    view.scrollTop = scroll ? 0 : y;
    renderRail();
  }
  // во время загрузки обновляем только кнопки, не всю страницу
  function dlFun() { if (window.FUN) FUN.dlCard(Object.values(prog).some(x => x.phase === 'dl' || x.phase === 'queue')); }
  function patchButtons(id) {
    $$(`.btn.main[data-pid="${id}"]`).forEach(b => b.replaceWith(mainBtn(P(id))));
  }

  // ---------- заставка ----------
  function splash() {
    const s = $('#splash');
    if (!s) return;
    if (B.settings.splash === false) { s.remove(); return; }
    s.hidden = false; sfx.boot();
    const bye = () => { s.classList.add('out'); setTimeout(() => s.remove(), 600); };
    s.onclick = bye; setTimeout(bye, 2300);
  }

  // ---------- старт ----------
  async function start() {
    B = await hub.boot();
    sfx.set(B.settings.sound !== false);
    splash();
    $('#ver').textContent = 'v' + B.version;
    // звуки на наведение и клик
    document.addEventListener('pointerover', e => { const x = e.target.closest('.btn,.pl,.nav,.folder,.ni,.social button,.where button,.lk,.ver,.seg button'); if (x && !x.contains(e.relatedTarget) && B.settings.hoverSound === true) sfx.hover(); });
    document.addEventListener('click', e => { if (e.target.closest('button.btn,.seg button,.social button,.where button,.lk')) sfx.click(); }, true);
    // параллакс витрины
    view.addEventListener('pointermove', e => { const h = e.target.closest('.hero,.pp-top'); if (!h) return; const r = h.getBoundingClientRect(); h.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); h.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3)); });
    applyS();
    $$('[data-go]').forEach(a => a.onclick = () => go({ v: a.dataset.go }));
    $('#palBtn').onclick = () => H3.palette(); $('#bigBtn').onclick = () => H3.bigOpen();
    $$('[data-url]').forEach(b => b.onclick = () => hub.open(LINKS[b.dataset.url]));
    $$('[data-w]').forEach(b => b.onclick = () => hub.win(b.dataset.w));
    hub.on('progress', d => {
      if (d.done) { delete prog[d.id]; dlFun(); return; }
      prog[d.id] = d; patchButtons(d.id); dlFun();
    });
    hub.on('running', async d => { if (String(d.id).startsWith('c_')) { await LCH.loadCustom(); if (!d.on) ACC.track('stop'); return refresh(); } if (info[d.id]) info[d.id].running = d.on; if (!d.on) { await load(d.id).catch(() => {}); ACC.track('stop'); ACC.checkAll(); } refresh(); });
    hub.on('deeplink', id => { if (PROJECTS.some(p => p.id === id)) go({ v: 'p', id }); });
    hub.on('hub', d => {
      const u = $('#hubUpd');
      if (d.st === 'latest') return toast(t('hubLatest'));
      if (d.st === 'err') return toast(t('hubErr'));
      u.hidden = false;
      if (d.st === 'dl') u.textContent = `${t('hubDl')}${d.v ? ' ' + d.v : ''}${d.pct != null ? ' · ' + d.pct + '%' : ''}`;
      if (d.st === 'ready') { u.innerHTML = `${t('hubReady')} ${escHTML(d.v || '')}`; const b = el('button', '', t('restart')); b.onclick = () => hub.hubRestart(); u.append(b); }
    });
    $('.brand').onclick = () => ACC.track('logo');
    hub.on('ovReq', () => hub.ovData({ ...ACC.ovData(), ...(window.R35 ? R35.ovExtra() : {}) }));
    // клипы: два рекордера со сдвигом 15 с, каждый перезапускается раз в 30 с → всегда есть 15–30 с последних кадров
    let clipStream = null, recs = [], clipT = null;
    const newRec = () => { const r = { mr: new MediaRecorder(clipStream, { mimeType: 'video/webm;codecs=vp9', videoBitsPerSecond: 6e6 }), chunks: [], t0: Date.now() }; r.mr.ondataavailable = e => e.data.size && r.chunks.push(e.data); r.mr.start(1000); return r; };
    hub.on('clip', async c => {
      if (c.save) {
        const r = recs.slice().sort((a, b) => a.t0 - b.t0)[0]; if (!r) return;
        r.mr.requestData(); await new Promise(res => setTimeout(res, 300));
        const blob = new Blob(r.chunks, { type: 'video/webm' });
        hub.clipSave(await blob.arrayBuffer()); sfx.done(); return;
      }
      if (!c.on) { clearInterval(clipT); recs.forEach(r => { try { r.mr.stop(); } catch {} }); recs = []; if (clipStream) clipStream.getTracks().forEach(t => t.stop()); clipStream = null; return; }
      try {
        clipStream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { mandatory: { chromeMediaSource: 'desktop', chromeMediaSourceId: c.id, maxWidth: c.w, maxHeight: c.h, maxFrameRate: 30 } } });
        recs = [newRec()];
        setTimeout(() => { if (clipStream) recs.push(newRec()); }, 15000);
        clipT = setInterval(() => { const old = recs.find(r => Date.now() - r.t0 > 30000); if (old) { try { old.mr.stop(); } catch {} recs = recs.filter(r => r !== old).concat(newRec()); } }, 1000);
      } catch (e) { toast(L() ? 'Clips: no screen access' : 'Клипы: нет доступа к экрану'); }
    });
    hub.on('ovAct', async x => {
      if (x.kind === 'send') { await ACC.quickSend(x.to, x.body); hub.ovData({ ...ACC.ovData(), thread: { id: x.to, msgs: await ACC.lastMsgs(x.to) } }); }
      if (x.kind === 'thread') hub.ovData({ ...ACC.ovData(), thread: { id: x.to, msgs: await ACC.lastMsgs(x.to) } });
      if (x.kind === 'call') { hub.focus(); ACC.call(x.to); }
      if (window.R35) R35.ovAct(x);
    });
    ACC.init({ el, $, t, L, toast, escHTML, PROJECTS, P, info, go, refresh: () => refresh(), rail: () => renderRail(), cur: () => cur });
    const ctx3 = { el, L, t, info, prog, PROJECTS, P, pname, mainBtn, go, ago, dur, escHTML, ico, hasUpd, feed, toast, showHidden: false, refresh: () => refresh(), launch: p => doLaunch(p), install: p => doInstall(p), reload: id => load(id).then(() => refresh()).catch(() => {}), os: () => B.os, cur: () => cur, setS: o => setS(o), S: () => B.settings };
    if (window.E34) E34.init(ctx3);
    H3.init(ctx3); L31.init(ctx3); P32.init(Object.assign({}, ctx3, { P, escHTML })); C33.init(ctx3); R35.init(ctx3); if (window.C36) C36.init(ctx3);
    if (window.FUN) FUN.eggs();
    LCH.init({ el, L, toast, escHTML, go, refresh: () => refresh(), rail: () => renderRail(), reinstall: id => { const p = P(id); if (p && info[id] && info[id].asset) doInstall(p); } });
    await LCH.loadCustom();
    refresh(true);
    hub.hubNews().then(n => { hubNews = n; if (cur.v === 'home' || cur.v === 'news') refresh(); }).catch(() => {});
    // первым делом ставим «прочитано» для тех, кого ещё не видели — чтобы точка не горела у всех при первом запуске
    await loadAll(false);
    PROJECTS.forEach(p => { const d = info[p.id]; if (d && d.releases[0] && !B.seen[p.id]) { B.seen[p.id] = d.releases[0].tag; hub.seen(p.id, B.seen[p.id]); } });
    ACC.checkAll();
    refresh();
    setInterval(async () => { await loadAll(false); if (!Object.keys(prog).length) refresh(); }, 15 * 60e3);
  }
  start();
})();
