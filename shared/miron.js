/* MIRON: общий аккаунт Supabase для всех игр Мирона (PhoneLogy, Signal Lost, CookingMiron1126, Miron1126Party, Miron Hub).
   Источник: MironHub/shared/miron.js. В игры кладётся копия этого файла, правится только здесь.
   Без зависимостей. Сессия лежит в localStorage['miron-auth'] в том же виде, что у supabase-js,
   поэтому веб-версии всех игр на miron11265282.github.io и веб-Hub видят один и тот же аккаунт.
   Схема базы: MironHub/supabase/migrations (общий слой: 060_miron.sql). */
(function (root) {
  'use strict';
  const URL0 = 'https://zzpppkjjajuexqupcvbw.supabase.co';
  const KEY = 'sb_publishable_tH5659YT99mhzk0edJhu5w_YUxSiD9r';
  const SK = 'miron-auth', SENT = 'miron-ach-sent';
  const now = () => Math.floor(Date.now() / 1000);
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
  };
  let legacy = [], busy = null, lastErr = '';

  async function req(path, o = {}) {
    const h = Object.assign({ apikey: KEY, 'Content-Type': 'application/json' }, o.headers || {});
    if (o.token) h.Authorization = 'Bearer ' + o.token;
    const ctl = typeof AbortController === 'function' ? new AbortController() : null, t = ctl && setTimeout(() => ctl.abort(), o.timeout || 10000);
    try {
      const r = await fetch(URL0 + path, { method: o.method || 'GET', headers: h, body: o.body === undefined ? undefined : JSON.stringify(o.body), signal: ctl && ctl.signal });
      const txt = await r.text(); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) { j = txt; }
      if (!r.ok) { const e = new Error((j && (j.msg || j.message || j.error_description || j.error)) || ('HTTP ' + r.status)); e.status = r.status; e.body = j; throw e; }
      return j;
    } finally { t && clearTimeout(t); }
  }
  // ответ /auth/v1/token и /signup → сессия в формате supabase-js
  const norm = j => j && j.access_token ? { access_token: j.access_token, token_type: 'bearer', expires_in: j.expires_in || 3600, expires_at: j.expires_at || now() + (j.expires_in || 3600), refresh_token: j.refresh_token, user: j.user || null } : null;
  // токен другого проекта (после переезда базы) считается истёкшим: его refresh_token перенесён и обменяется на новый
  const ours = t => { try { const p = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); return !p.iss || p.iss.indexOf(URL0) === 0; } catch (e) { return true; } };
  const alive = s => s && s.access_token && (s.expires_at || 0) - 60 > now() && ours(s.access_token);
  async function refresh(s) {
    if (!s || !s.refresh_token) return null;
    try { return norm(await req('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh_token } })); } catch (e) { lastErr = e.message; return null; }
  }
  async function fresh(s) { return alive(s) ? s : refresh(s); }
  async function anon(game) { return norm(await req('/auth/v1/signup', { method: 'POST', body: { data: { game: game || 'miron' } } })); }
  const isAnon = s => !!(s && s.user && (s.user.is_anonymous || !s.user.email));

  // перенос всего со старого аккаунта в новый (см. miron_handoff / miron_claim)
  async function merge(from, to) {
    if (!from || !to || !from.user || !to.user || from.user.id === to.user.id) return 0;
    const code = await req('/rest/v1/rpc/miron_handoff', { method: 'POST', body: {}, token: from.access_token });
    return req('/rest/v1/rpc/miron_claim', { method: 'POST', body: { code }, token: to.access_token });
  }

  // старые ключи игр (plSB, cookingmiron1126.auth, mironhub-auth …) переезжают в общий
  async function adoptLegacy(cur) {
    for (const L of legacy) {
      const raw = ls.get(L.key); if (!raw) continue;
      let conv = null, old = null; try { conv = L.read ? L.read(raw) : raw; old = await fresh(conv); } catch (e) { }
      if (!old) {
        // нет связи: если общего входа ещё нет, берём старый как есть, обновится при следующем запросе
        if (!cur && conv && conv.refresh_token) { cur = conv; try { localStorage.setItem(L.key + '.merged', localStorage.getItem(L.key)); } catch (e) { } ls.set(L.key, null); }
        else if (!conv || !conv.refresh_token) ls.set(L.key, null);
        continue;
      }
      if (!old.user) try { old.user = await req('/auth/v1/user', { token: old.access_token }); } catch (e) { }
      if (!cur) { cur = old; }
      else if (old.user && cur.user && old.user.id !== cur.user.id) {
        // остаётся аккаунт с почтой; если оба анонимные, остаётся тот, что указан приоритетным (Hub)
        const keepOld = (!isAnon(old) && isAnon(cur)) || (L.prefer && isAnon(old) === isAnon(cur));
        try { if (keepOld) { await merge(cur, old); cur = old; } else await merge(old, cur); } catch (e) { lastErr = e.message; continue; }
      }
      try { localStorage.setItem(L.key + '.merged', localStorage.getItem(L.key)); } catch (e) { }
      ls.set(L.key, null);
    }
    return cur;
  }

  async function session(opts = {}) {
    if (busy) return busy;
    busy = (async () => {
      lastErr = ''; const stored = ls.get(SK); let s = stored;
      if (s && !alive(s)) s = await refresh(s);
      if (!s && stored && lastErr && !/invalid|not found|revoked|already used/i.test(lastErr)) return null; // нет сети: старый вход не теряем
      if (legacy.length) s = await adoptLegacy(s);
      if (!s && opts.create !== false) s = await anon(M.game);
      if (s) ls.set(SK, s);
      return s;
    })();
    try { return await busy; } catch (e) { lastErr = e.message; return null; } finally { busy = null; }
  }
  async function token() { const s = await session(); if (!s) throw new Error(lastErr || 'offline'); return s.access_token; }
  const uid = () => { const s = ls.get(SK); return s && s.user ? s.user.id : null; };

  async function rest(path, o = {}) { return req('/rest/v1/' + path.replace(/^\/?(rest\/v1\/)?/, ''), Object.assign({}, o, { token: await token() })); }
  const rpc = (fn, args) => rest('rpc/' + fn, { method: 'POST', body: args || {} });
  const upsert = (table, row, conflict) => rest(table + (conflict ? '?on_conflict=' + conflict : ''), { method: 'POST', body: row, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' } });

  // ---- общий рейтинг и достижения ----
  async function score(game, board, name, value) {
    await upsert('miron_scores', { user_id: (await session()).user.id, game, board: board || 'main', name: String(name || 'Player').slice(0, 24), score: Math.round(+value || 0), updated_at: new Date().toISOString() }, 'user_id,game,board');
  }
  let achQ = [], achT = 0;
  function ach(game, id) {
    if (!id) return; const sent = ls.get(SENT) || {}, k = game + '.' + id; if (sent[k]) return;
    achQ.push({ game, ach: String(id).slice(0, 40) }); clearTimeout(achT); achT = setTimeout(flushAch, 1500);
  }
  async function flushAch() {
    if (!achQ.length) return; const q = achQ; achQ = [];
    try {
      // без аккаунта не создаём новый ради достижений: игра отправит их все, когда игрок зайдёт в онлайн
      const ses = await session({ create: false }); if (!ses) return;
      const me = ses.user.id;
      await rest('miron_achievements?on_conflict=user_id,game,ach', { method: 'POST', body: q.map(x => Object.assign({ user_id: me }, x)), headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' } });
      const sent = ls.get(SENT) || {}; q.forEach(x => sent[x.game + '.' + x.ach] = 1); ls.set(SENT, sent);
    } catch (e) { lastErr = e.message; }
  }
  const top = (game, board, lim) => rpc('miron_top', { g: game || 'all', b: board || null, lim: lim || 10 });
  const me = () => rpc('miron_me');

  // ---- вход по почте (один аккаунт на все игры и Hub) ----
  async function signIn(email, password) {
    const before = await session({ create: false });
    const s = norm(await req('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } }));
    if (before && isAnon(before)) { try { await merge(before, s); } catch (e) { lastErr = e.message; } }
    ls.set(SK, s); M.onChange && M.onChange(s); return s;
  }
  // анонимный аккаунт получает почту и пароль: id тот же, ничего переносить не нужно
  async function signUp(email, password) {
    const s = await session();
    const u = await req('/auth/v1/user', { method: 'PUT', body: { email, password }, token: s.access_token });
    s.user = u; ls.set(SK, s); M.onChange && M.onChange(s); return u;
  }
  function signOut() { const s = ls.get(SK); ls.set(SK, null); ls.set(SENT, null); if (s) req('/auth/v1/logout', { method: 'POST', token: s.access_token }).catch(() => { }); M.onChange && M.onChange(null); }

  // ---- окно «Аккаунт Miron» ----
  function panel(lang) {
    const en = (lang || M.lang) === 'en', T = (r, e) => en ? e : r;
    const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const old = document.getElementById('miron-acc'); if (old) old.remove();
    const o = document.createElement('div'); o.id = 'miron-acc';
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = `<style>#miron-acc{position:fixed;inset:0;z-index:2147483000;background:rgba(10,12,16,.62);display:grid;place-items:center;font:15px/1.45 system-ui,-apple-system,'Segoe UI',sans-serif}
#miron-acc .b{background:#fbf7f1;color:#1f1b16;border-radius:14px;padding:22px 22px 18px;width:min(380px,92vw);box-shadow:0 18px 60px rgba(0,0,0,.35)}
#miron-acc h2{margin:0 0 4px;font-size:20px}#miron-acc p{margin:6px 0;color:#5b5248}#miron-acc input{display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:10px 12px;border:1px solid #d9cfc2;border-radius:9px;font:inherit;background:#fff;color:#1f1b16}
#miron-acc .r{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}#miron-acc button{flex:1;padding:10px 12px;border:0;border-radius:9px;font:inherit;font-weight:600;cursor:pointer;background:#e7ddd0;color:#1f1b16}
#miron-acc button.p{background:#e0703f;color:#fff}#miron-acc button:focus-visible,#miron-acc input:focus-visible{outline:3px solid #2f6fd6;outline-offset:2px}#miron-acc .m{min-height:1.4em;color:#a2401c;font-size:14px}#miron-acc .s{font-size:13px}</style>
<div class="b"><h2>${T('Аккаунт Miron', 'Miron account')}</h2><div id="ma-who"><p>${T('Загрузка…', 'Loading…')}</p></div><div id="ma-form"></div><p class="m" id="ma-m" aria-live="polite"></p><div class="r"><button id="ma-x">${T('Закрыть', 'Close')}</button></div></div>`;
    document.body.appendChild(o);
    const $ = id => o.querySelector('#' + id), msg = t => { $('ma-m').textContent = t; };
    const close = () => { o.remove(); document.removeEventListener('keydown', onKey, true); };
    const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else e.stopPropagation(); };
    document.addEventListener('keydown', onKey, true);
    o.addEventListener('click', e => { if (e.target === o) close(); }); $('ma-x').onclick = close;
    async function draw() {
      const s = await session(); if (!s) { $('ma-who').innerHTML = `<p>${T('Нет связи с сервером. Игры работают и без него.', 'No connection to the server. The games work without it.')}</p>`; return; }
      let info = null; try { info = await me(); } catch (e) { }
      const mail = s.user && !isAnon(s) ? s.user.email : '';
      $('ma-who').innerHTML = `<p><b>${esc((info && info.name) || T('Игрок', 'Player'))}</b>${mail ? ' · ' + esc(mail) : ''}</p>
<p class="s">${mail ? T('Один аккаунт на PhoneLogy, Signal Lost, CookingMiron1126, Party и Miron Hub.', 'One account for PhoneLogy, Signal Lost, CookingMiron1126, Party and Miron Hub.') : T('Сейчас аккаунт без почты: он живёт только на этом устройстве. Добавь почту, чтобы играть с ним везде и в Miron Hub.', 'This account has no email, so it lives on this device only. Add an email to use it everywhere and in Miron Hub.')}</p>
${info ? `<p class="s">${T('Достижений', 'Achievements')}: ${info.ach || 0} · ${T('Общий зачёт', 'Overall')}: ${info.overall || 0}</p>` : ''}`;
      $('ma-form').innerHTML = mail ? `<div class="r"><button id="ma-out">${T('Выйти', 'Sign out')}</button></div>`
        : `<input id="ma-e" type="email" autocomplete="email" placeholder="${T('Почта', 'Email')}" aria-label="${T('Почта', 'Email')}"><input id="ma-p" type="password" autocomplete="current-password" placeholder="${T('Пароль, от 6 символов', 'Password, 6+ characters')}" aria-label="${T('Пароль', 'Password')}">
<div class="r"><button class="p" id="ma-in">${T('Войти', 'Sign in')}</button><button id="ma-up">${T('Создать', 'Create')}</button></div>`;
      if (mail) { $('ma-out').onclick = () => { signOut(); draw(); }; return; }
      const go = async up => {
        const e = $('ma-e').value.trim(), p = $('ma-p').value; if (!/.+@.+\..+/.test(e) || p.length < 6) return msg(T('Нужны почта и пароль от 6 символов.', 'Enter an email and a password of 6+ characters.'));
        msg(T('Секунду…', 'One moment…'));
        try {
          if (up) { await signUp(e, p); msg(T('Готово. Подтверди почту по ссылке из письма, потом входи этой почтой в любой игре и в Hub.', 'Done. Confirm the email from the letter, then sign in with it in any game and in the Hub.')); }
          else { await signIn(e, p); msg(T('Вошёл. Прогресс этого устройства перенесён в аккаунт.', 'Signed in. Progress from this device was moved to the account.')); }
          draw();
        } catch (er) { msg(/invalid login/i.test(er.message) ? T('Неверная почта или пароль.', 'Wrong email or password.') : /confirm/i.test(er.message) ? T('Сначала подтверди почту по ссылке из письма.', 'Confirm your email from the letter first.') : /registered|exists/i.test(er.message) ? T('Эта почта уже занята: нажми «Войти».', 'This email is taken: press “Sign in”.') : er.message); }
      };
      $('ma-in').onclick = () => go(false); $('ma-up').onclick = () => go(true);
    }
    draw(); setTimeout(() => { const f = o.querySelector('input,button'); f && f.focus(); }, 30);
  }

  const M = {
    url: URL0, key: KEY, storageKey: SK, game: 'miron', lang: 'ru', onChange: null,
    // MIRON.init({ game: 'phonelogy', lang: 'ru', legacy: [{ key: 'plSB', read: v => ({...}) }] })
    init(o) { o = o || {}; if (o.game) M.game = o.game; if (o.lang) M.lang = o.lang; if (o.legacy) legacy = legacy.concat(o.legacy); return M; },
    session, token, uid, user: () => (ls.get(SK) || {}).user || null, isAnon: () => isAnon(ls.get(SK)),
    req, rest, rpc, upsert, score, ach, flushAch, top, me, merge, signIn, signUp, signOut, panel,
    get error() { return lastErr; },
  };
  root.MIRON = M;
  if (typeof module === 'object' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
