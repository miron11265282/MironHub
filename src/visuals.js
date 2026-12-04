// Miron Hub 2.4 — темы, живые обои, компактный режим, звуковые пакеты, радио PhoneLogy
(function () {
  let S = {}, wallT = null, raf = 0, radio = null, rIdx = -1, L = () => false;
  const t2 = (ru, en) => (L() ? en : ru);
  const THEMES = [['studio', 'Студия', 'Studio'], ['graphite', 'Студия ночью', 'Studio night'], ['cinema', 'Кино', 'Cinema'], ['dark', 'Ночь', 'Night'], ['light', 'Светлая', 'Light'], ['midnight', 'Полночь', 'Midnight'], ['forest', 'Плата', 'PCB'], ['paper', 'Бумага', 'Paper'], ['contrast', 'Контраст', 'Contrast'], ['snow', 'Снег', 'Snow', 1], ['ember', 'Угли', 'Embers', 1], ['ocean', 'Океан', 'Ocean', 1]];
  const themeOk = z => !z[3] || (window.ECO && ECO.own('theme:' + z[0]));
  const SHOTS = ['phonelogy', 'flashlab', 'techshop', 'techverse', 'x_desk', 'x_service', 'x_city', 'x_garage'];
  const MUSIC = 'https://miron11265282.github.io/PhoneLogy-Miron1126/play/music/';
  const TRACKS = ['workshop-morning', 'warm-iron', 'rain-outside', 'first-snow', 'night-shift', 'old-radio', 'way-home', 'cat-on-boards', 'friday-evening', 'last-bus', 'market-day', 'short-break',
    'r13-city-lights', 'r13-evening-tram', 'r13-first-customer', 'r13-harbour-wind', 'r13-home-again', 'r13-lamp-light', 'r13-late-customer', 'r13-leaves-in-the-yard', 'r13-neighbours', 'r13-old-photos', 'r13-quiet-street', 'r13-repair-groove', 'r13-saturday-fair', 'r13-screwdriver-waltz', 'r13-snowy-roofs', 'r13-soldering-blues', 'r13-stars-over-roof', 'r13-storm-outside', 'r13-sunny-window', 'r13-windowsill-flower',
    'r15-banjo-porch', 'r15-celesta-lullaby', 'r15-cello-in-the-attic', 'r15-clarinet-window', 'r15-flute-and-rain', 'r15-harmonica-road', 'r15-headphones-on', 'r15-hologram-waltz', 'r15-kalimba-garden', 'r15-koto-snow', 'r15-last-light', 'r15-marimba-market', 'r15-midnight-sax', 'r15-monitor-glow', 'r15-muted-trumpet', 'r15-oboe-morning', 'r15-paris-workshop', 'r15-plug-and-play', 'r15-robot-dog-walk', 'r15-steel-pan-sunset', 'r15-studio-mic', 'r15-vibraphone-dots'];
  const nice = f => { const s = f.replace(/^r\d+-/, '').replace(/-/g, ' '); return s[0].toUpperCase() + s.slice(1); };

  // ---------- обои ----------
  function wall(kind) {
    let w = document.getElementById('wall');
    clearInterval(wallT); cancelAnimationFrame(raf);
    if (!kind || kind === 'none') { if (w) w.remove(); return; }
    if (!w) { w = document.createElement('div'); w.id = 'wall'; document.body.prepend(w); }
    w.innerHTML = ''; w.className = 'wall-' + kind;
    if (kind === 'shots') {
      const a = new Image(), b = new Image(); a.className = b.className = 'wl'; w.append(a, b);
      let i = Math.floor(Math.random() * SHOTS.length), front = a;
      const next = () => { const back = front === a ? b : a; back.src = 'img/shots/' + SHOTS[i++ % SHOTS.length] + '.jpg'; back.onload = () => { back.classList.add('on'); front.classList.remove('on'); front = back; }; };
      next(); wallT = setInterval(next, 14000);
    }
    if (kind === 'snow') {
      const c = document.createElement('canvas'); w.append(c);
      const g = c.getContext('2d'); let W = 0, H = 0, fl = [];
      const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; fl = [...Array(Math.round(W * H / 14000))].map(() => ({ x: Math.random() * W, y: Math.random() * H, r: .8 + Math.random() * 2.2, s: .3 + Math.random() * .8, d: Math.random() * 6 })); };
      size(); addEventListener('resize', size);
      const step = () => { g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.55)'; for (const f of fl) { f.y += f.s; f.x += Math.sin((f.y + f.d * 40) / 60) * .3; if (f.y > H) { f.y = -4; f.x = Math.random() * W; } g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.3); g.fill(); } raf = requestAnimationFrame(step); };
      step();
    }
    if (kind === 'pcb') {
      const c = document.createElement('canvas'); w.append(c);
      const g = c.getContext('2d'); let W = 0, H = 0, traces = [];
      const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; g.clearRect(0, 0, W, H); traces = []; };
      size(); addEventListener('resize', size);
      const col = () => getComputedStyle(document.documentElement).getPropertyValue('--rust').trim() || '#e0703f';
      const spawn = () => { const s = 24; traces.push({ x: Math.round(Math.random() * W / s) * s, y: Math.round(Math.random() * H / s) * s, d: Math.floor(Math.random() * 4), left: 8 + Math.random() * 30, s }); };
      let last = 0;
      const step = ts => {
        raf = requestAnimationFrame(step);
        if (ts - last < 60) return; last = ts;
        if (traces.length < 14) spawn();
        g.fillStyle = 'rgba(0,0,0,0.012)'; g.globalCompositeOperation = 'destination-out'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
        g.strokeStyle = col(); g.globalAlpha = .18; g.lineWidth = 2;
        traces.forEach(t => {
          const dx = [1, 0, -1, 0][t.d], dy = [0, 1, 0, -1][t.d], nx = t.x + dx * t.s / 4, ny = t.y + dy * t.s / 4;
          g.beginPath(); g.moveTo(t.x, t.y); g.lineTo(nx, ny); g.stroke(); t.x = nx; t.y = ny; t.left -= .25;
          if (Math.random() < .03) t.d = (t.d + (Math.random() < .5 ? 1 : 3)) % 4;
          if (t.left <= 0) { g.globalAlpha = .3; g.beginPath(); g.arc(t.x, t.y, 3.5, 0, 7); g.stroke(); g.globalAlpha = .18; }
        });
        traces = traces.filter(t => t.left > 0 && t.x > -10 && t.y > -10 && t.x < W + 10 && t.y < H + 10);
      };
      raf = requestAnimationFrame(step);
    }
  }

  // ---------- радио ----------
  function radioBox() {
    let r = document.getElementById('radio');
    if (S.radio === false) { if (r) r.remove(); if (radio) { radio.pause(); } return; }
    if (!r) { r = document.createElement('div'); r.id = 'radio'; const g = document.querySelector('#rail .grow'); g.after(r); }
    const playing = radio && !radio.paused;
    r.innerHTML = `<div class="rt"><small>${t2('Радио PhoneLogy', 'PhoneLogy radio')}</small><b>${rIdx >= 0 ? nice(TRACKS[rIdx]) : t2('Музыка из мастерской', 'Workshop music')}</b></div>`;
    const btn = (ic, title, fn) => { const b = document.createElement('button'); b.innerHTML = ic; b.title = title; b.onclick = fn; r.append(b); return b; };
    btn(playing ? '<svg viewBox="0 0 24 24"><path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>', playing ? t2('Пауза', 'Pause') : t2('Играть', 'Play'), () => { if (playing) radio.pause(); else play(rIdx < 0 ? Math.floor(Math.random() * TRACKS.length) : rIdx, true); });
    btn('<svg viewBox="0 0 24 24"><path d="M6 5.5v13l9-6.5zM16 5h2.5v14H16z" fill="currentColor"/></svg>', t2('Дальше', 'Next'), () => play(Math.floor(Math.random() * TRACKS.length)));
  }
  function play(i, resume) {
    if (!radio) { radio = new Audio(); radio.volume = .45; radio.onended = () => play(Math.floor(Math.random() * TRACKS.length)); radio.onplay = radio.onpause = () => { radioBox(); window.P32 && P32.listening(radio.paused ? null : nice(TRACKS[rIdx])); }; radio.onerror = () => { window.HUBTOAST && HUBTOAST(t2('Радио недоступно, нет сети', 'Radio unavailable, no network')); }; }
    if (!(resume && i === rIdx && radio.src)) { rIdx = i; radio.src = MUSIC + TRACKS[i] + '.mp3'; }
    radio.play().catch(() => {}); radioBox();
  }

  // ---------- применение ----------
  function apply(s, lang) {
    S = s || {}; if (lang) L = lang;
    if (!S.th5 && window.hub && hub.settings) { S.th5 = 1; if (!S.theme || S.theme === 'dark' || S.theme === 'cinema') { S.theme = 'studio'; setTimeout(() => window.HUBTOAST && HUBTOAST(t2('Новый вид Hub 5.0. Старую тему можно вернуть: Настройки, Тема', 'New Hub 5.0 look. Get the old theme back in Settings, Theme')), 2600); } hub.settings({ theme: S.theme, th5: 1 }); }
    const th = THEMES.some(z => z[0] === S.theme && themeOk(z)) ? S.theme : 'studio';
    document.documentElement.dataset.theme = th === 'graphite' ? 'studio' : th;
    document.documentElement.classList.toggle('night', th === 'graphite');
    document.body.classList.toggle('bigtext', !!S.bigtext);
    document.body.classList.toggle('compact', !!S.compact);
    sfx.pack && sfx.pack(S.spack || (th === 'studio' || th === 'graphite' ? 'soft' : 'classic'));
    wall(S.wall || 'none');
    radioBox();
  }
  function settings(s, item, seg, setS, el) {
    s.append(item(t2('Тема', 'Theme'), '', seg(THEMES.filter(themeOk).map(z => [z[0], L() ? z[2] : z[1]]), S.theme || 'studio', v => setS({ theme: v }))));
    s.append(item(t2('Живые обои', 'Live wallpaper'), t2('Едва заметный фон за интерфейсом', 'A subtle background behind the interface'), seg([['none', t2('Нет', 'None')], ['shots', t2('Кадры игр', 'Game shots')], ['pcb', t2('Дорожки платы', 'PCB traces')], ['snow', t2('Снег', 'Snow')]], S.wall || 'none', v => setS({ wall: v }))));
    s.append(item(t2('Звуковой пакет', 'Sound pack'), '', seg([['classic', t2('Обычный', 'Classic')], ['soft', t2('Мягкий', 'Soft')], ['retro', t2('Ретро', 'Retro')], ['click', t2('Только клики', 'Clicks only')]], S.spack || (/^(studio|graphite)$/.test(S.theme || 'studio') ? 'soft' : 'classic'), v => { setS({ spack: v }); setTimeout(() => sfx.done(), 50); })));
    const cb = el('button', 'sw' + (S.compact ? ' on' : '')); cb.onclick = () => setS({ compact: !S.compact });
    const bt = el('button', 'sw' + (S.bigtext ? ' on' : '')); bt.onclick = () => setS({ bigtext: !S.bigtext });
    s.append(item(t2('Крупный текст', 'Large text'), t2('Всё в Hub крупнее на 15%', 'Everything in the Hub 15% larger'), bt));
    s.append(item(t2('Компактный режим', 'Compact mode'), t2('Меньше отступов, больше помещается на экран', 'Less spacing, more fits on screen'), cb));
    const rb = el('button', 'sw' + (S.radio !== false ? ' on' : '')); rb.onclick = () => setS({ radio: S.radio === false });
    s.append(item(t2('Радио PhoneLogy', 'PhoneLogy radio'), t2(`${TRACKS.length} песен из игры, плеер слева внизу. Нужен интернет`, `${TRACKS.length} songs from the game, player at bottom left. Needs internet`), rb));
  }
  window.VIS = { apply, settings, THEMES, radio: { toggle() { if (radio && !radio.paused) radio.pause(); else play(rIdx < 0 ? Math.floor(Math.random() * TRACKS.length) : rIdx, true); }, next() { play(Math.floor(Math.random() * TRACKS.length)); }, vol(v) { if (radio) radio.volume = Math.max(0, Math.min(1, v)); }, now: () => ({ on: !!(radio && !radio.paused), name: rIdx >= 0 ? nice(TRACKS[rIdx]) : '', vol: radio ? radio.volume : .45 }) } };
})();
