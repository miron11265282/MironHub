// Miron Hub 2.6 — мини-игра на время загрузки, пасхалки, лайки и комментарии в дев-блоге
(function () {
  const L = () => document.documentElement.dataset.l === 'en';
  const t2 = (ru, en) => (L() ? en : ru);
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const X = () => window.ACC && ACC._;

  // ---------- мини-игра «Сортировка деталей» ----------
  // Сверху падают детали, ловишь их лотком. Брак (треснутые) ловить нельзя.
  const PARTS = [
    ['chip', '#3a4250', (g, s) => { g.fillRect(-s * .5, -s * .5, s, s); g.fillStyle = '#c9ced6'; for (let i = -2; i <= 2; i++) { g.fillRect(i * s * .18 - 1, -s * .66, 2, s * .14); g.fillRect(i * s * .18 - 1, s * .52, 2, s * .14); } }],
    ['cap', '#3f7fd0', (g, s) => { g.fillRect(-s * .28, -s * .5, s * .56, s); g.fillStyle = '#c9ced6'; g.fillRect(-s * .18, s * .5, 2, s * .25); g.fillRect(s * .14, s * .5, 2, s * .25); }],
    ['bat', '#5fb67a', (g, s) => { g.fillRect(-s * .35, -s * .55, s * .7, s * 1.1); g.fillStyle = '#20262d'; g.fillRect(-s * .15, -s * .65, s * .3, s * .12); }],
    ['cam', '#20262d', (g, s) => { g.fillRect(-s * .5, -s * .35, s, s * .7); g.fillStyle = '#7fb2f6'; g.beginPath(); g.arc(0, 0, s * .22, 0, 7); g.fill(); }],
    ['scr', '#15181c', (g, s) => { g.fillRect(-s * .32, -s * .6, s * .64, s * 1.2); g.fillStyle = '#2d4a6b'; g.fillRect(-s * .26, -s * .5, s * .52, s * .98); }]
  ];
  function game() {
    const m = document.createElement('div'); m.className = 'modal';
    const b = document.createElement('div'); b.className = 'auth mg';
    b.innerHTML = `<h2>${t2('Сортировка деталей', 'Parts sorting')}</h2><p class="sub">${t2('Лови детали лотком: мышь или стрелки. Треснутые (красные) не бери. Три промаха — конец смены.', 'Catch parts with the tray: mouse or arrows. Skip the cracked (red) ones. Three misses end the shift.')}</p><canvas width="460" height="300"></canvas><div class="mgbar"><span class="sc"></span><span class="best"></span></div>`;
    const again = document.createElement('button'); again.className = 'btn main'; again.textContent = t2('Ещё раз', 'Again');
    const cl = document.createElement('button'); cl.className = 'btn ghost'; cl.textContent = t2('Закрыть', 'Close');
    const row = document.createElement('div'); row.className = 'row'; row.append(again, cl); b.append(row);
    m.append(b); document.body.append(m);
    const c = b.querySelector('canvas'), g = c.getContext('2d'), W = c.width, H = c.height;
    const css = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
    let best = +localStorage.getItem('hubMiniBest') || 0, st, raf = 0, keys = {};
    const reset = () => { st = { x: W / 2, items: [], score: 0, miss: 0, t: 0, over: false, speed: 2 }; };
    const hud = () => { b.querySelector('.sc').textContent = t2('Очки: ', 'Score: ') + st.score + ' · ' + t2('промахи: ', 'misses: ') + st.miss + '/3'; b.querySelector('.best').textContent = t2('Рекорд: ', 'Best: ') + best; };
    c.onpointermove = e => { const r = c.getBoundingClientRect(); st.x = (e.clientX - r.left) / r.width * W; };
    const kd = e => { keys[e.key] = e.type === 'keydown'; if (/Arrow(Left|Right)/.test(e.key)) e.preventDefault(); };
    addEventListener('keydown', kd); addEventListener('keyup', kd);
    const close = () => { cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', kd); m.remove(); };
    cl.onclick = close; m.onclick = e => { if (e.target === m) close(); };
    again.onclick = () => { reset(); hud(); };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      g.fillStyle = css('--card') || '#1b1f24'; g.fillRect(0, 0, W, H);
      g.fillStyle = css('--line') || '#2d333b'; for (let x = 0; x < W; x += 20) for (let y = 0; y < H; y += 20) g.fillRect(x, y, 1, 1);
      if (!st.over) {
        st.t++;
        if (keys.ArrowLeft) st.x -= 7; if (keys.ArrowRight) st.x += 7;
        st.x = Math.max(40, Math.min(W - 40, st.x));
        if (st.t % Math.max(16, 42 - st.score) === 0) { const p = PARTS[Math.random() * PARTS.length | 0]; st.items.push({ p, x: 20 + Math.random() * (W - 40), y: -20, bad: Math.random() < .18, r: Math.random() * 6, v: st.speed + Math.random() }); }
        st.speed = 2 + st.score / 20;
        st.items.forEach(it => { it.y += it.v; it.r += .03; });
        st.items = st.items.filter(it => {
          if (it.y > H - 34 && it.y < H - 14 && Math.abs(it.x - st.x) < 46) {
            if (it.bad) { st.miss++; window.sfx && sfx.err && sfx.err(); } else { st.score++; window.sfx && sfx.click && sfx.click(); }
            hud(); return false;
          }
          if (it.y > H + 20) { if (!it.bad) { st.miss++; hud(); } return false; }
          return true;
        });
        if (st.miss >= 3) {
          st.over = true;
          if (st.score > best) { best = st.score; localStorage.setItem('hubMiniBest', best); }
          if (st.score >= 30 && X()) X().unlock('mini30');
          hud();
        }
      }
      st.items.forEach(it => {
        g.save(); g.translate(it.x, it.y); g.rotate(Math.sin(it.r) * .3); g.fillStyle = it.bad ? '#c0503a' : it.p[1]; it.p[2](g, 22);
        if (it.bad) { g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-6, -9); g.lineTo(1, -1); g.lineTo(-3, 3); g.lineTo(5, 10); g.stroke(); }
        g.restore();
      });
      g.fillStyle = css('--rust') || '#e0703f'; g.fillRect(st.x - 44, H - 22, 88, 8); g.fillRect(st.x - 44, H - 34, 6, 14); g.fillRect(st.x + 38, H - 34, 6, 14);
      if (st.over) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = '600 22px Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillText(t2('Смена окончена: ', 'Shift over: ') + st.score, W / 2, H / 2); }
    };
    reset(); hud(); frame();
    if (X()) X().unlock('mini1');
  }

  // карточка «пока качается» в углу
  let dlShown = false;
  function dlCard(active) {
    let d = document.getElementById('dlfun');
    if (!active || localStorage.getItem('hubMiniOff') === '1') { if (d) d.remove(); dlShown = false; return; }
    if (d) return;
    d = document.createElement('div'); d.id = 'dlfun';
    d.innerHTML = `<div><b>${t2('Идёт загрузка', 'Downloading')}</b><small>${t2('Можно разложить детали, пока ждёшь', 'Sort some parts while you wait')}</small></div>`;
    const p = document.createElement('button'); p.className = 'btn main'; p.textContent = t2('Играть', 'Play'); p.onclick = game;
    const x = document.createElement('button'); x.className = 'btn sq ghost'; x.innerHTML = window.ICON ? ICON('close') : '×'; x.title = t2('Не показывать', 'Do not show');
    x.onclick = () => { localStorage.setItem('hubMiniOff', '1'); d.remove(); };
    d.append(p, x); document.body.append(d); dlShown = true;
  }

  // ---------- пасхалки ----------
  function eggs() {
    const KON = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let k = 0, typed = '';
    addEventListener('keydown', e => {
      if (e.target.closest && e.target.closest('input,textarea,[contenteditable]')) return;
      k = (e.key === KON[k] || e.key.toLowerCase() === KON[k]) ? k + 1 : (e.key === KON[0] ? 1 : 0);
      if (k === KON.length) {
        k = 0; document.body.classList.add('egg-retro'); setTimeout(() => document.body.classList.remove('egg-retro'), 12000);
        window.HUBTOAST && HUBTOAST(t2('Режим 1998 года включён на 12 секунд', '1998 mode on for 12 seconds'));
        X() && X().unlock('konami');
      }
      if (e.key.length === 1) {
        typed = (typed + e.key).slice(-8);
        if (typed.endsWith('1126')) { typed = ''; game(); X() && X().unlock('num1126'); }
      }
    });
    const d = new Date(); if (d.getHours() === 11 && d.getMinutes() === 26) setTimeout(() => X() && X().unlock('time1126'), 4000);
  }

  // ---------- дев-блог: лайки и комментарии ----------
  async function blog(box, key) {
    const x = X(); if (!x || !x.sb) return;
    const bar = document.createElement('div'); bar.className = 'blogbar'; box.append(bar);
    bar.onclick = e => e.stopPropagation();
    const draw = async () => {
      const [lk, cm] = await Promise.all([
        x.sb.from('hub_blog_likes').select('user_id').eq('post', key),
        x.sb.from('hub_blog_comments').select('*').eq('post', key).order('created_at', { ascending: true }).limit(100)
      ]);
      const likes = lk.data || [], comments = cm.data || [];
      const mine = x.me && likes.some(l => l.user_id === x.me.id);
      const need = [...new Set(comments.map(c => c.author))].filter(id => !x.profiles[id]);
      if (need.length) { const p = await x.sb.from('hub_profiles').select('*').in('id', need); (p.data || []).forEach(z => x.profiles[z.id] = z); }
      bar.innerHTML = '';
      const lb = document.createElement('button'); lb.className = 'btn lkb' + (mine ? ' on' : '');
      lb.innerHTML = `${ICON('star')}<span>${likes.length}</span>`; lb.title = t2('Нравится', 'Like');
      lb.onclick = async () => {
        if (!x.me) { window.HUBTOAST && HUBTOAST(t2('Войди в аккаунт, чтобы ставить лайки', 'Sign in to like posts')); return; }
        if (mine) await x.sb.from('hub_blog_likes').delete().eq('post', key).eq('user_id', x.me.id);
        else { await x.sb.from('hub_blog_likes').insert({ post: key }); x.unlock('blog_like'); }
        draw();
      };
      bar.append(lb, Object.assign(document.createElement('span'), { className: 'cnt', textContent: t2('Комментарии: ', 'Comments: ') + comments.length }));
      const list = document.createElement('div'); list.className = 'bcl';
      comments.forEach(c => {
        const p = x.profiles[c.author] || { nick: '?' };
        const r = document.createElement('div'); r.className = 'bc';
        r.innerHTML = `${x.avatarHTML(p, 'sm')}<div><b>${E(p.nick)}</b><small>${new Date(c.created_at).toLocaleDateString(L() ? 'en-GB' : 'ru-RU')}</small><p>${E(c.body)}</p></div>`;
        if (x.me && c.author === x.me.id) { const d = document.createElement('button'); d.className = 'btn sq ghost'; d.innerHTML = ICON('close'); d.title = t2('Удалить', 'Delete'); d.onclick = async () => { await x.sb.from('hub_blog_comments').delete().eq('id', c.id); draw(); }; r.append(d); }
        list.append(r);
      });
      bar.append(list);
      if (x.me && x.prof) {
        const f = document.createElement('div'); f.className = 'bcf';
        const i = x.input('text', t2('Написать комментарий…', 'Write a comment…')); i.maxLength = 500;
        const s = document.createElement('button'); s.className = 'btn main'; s.innerHTML = ICON('send');
        const go = async () => { const v = i.value.trim(); if (!v) return; s.disabled = true; const r = await x.sb.from('hub_blog_comments').insert({ post: key, body: v }); s.disabled = false; if (r.error) { window.HUBTOAST && HUBTOAST(t2('Не отправилось', 'Not sent')); return; } x.unlock('blog_com'); draw(); };
        s.onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); };
        f.append(i, s); bar.append(f);
      } else bar.append(Object.assign(document.createElement('p'), { className: 'fine', textContent: t2('Войди в аккаунт, чтобы комментировать.', 'Sign in to comment.') }));
    };
    draw().catch(() => { bar.textContent = t2('Комментарии не загрузились', 'Comments did not load'); });
  }

  window.FUN = { game, dlCard, eggs, blog, get dlShown() { return dlShown; } };
})();
