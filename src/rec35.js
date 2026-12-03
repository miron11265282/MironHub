// Miron Hub 3.5 — окно Hub: длинная запись экрана, галерея (обрезка, переименование, удаление, отправка другу, YouTube),
// данные сессии и радио для оверлея, настройки оверлея и записи
(function () {
  let C = null, rec = null, base = null;
  const L = () => C.L();
  const t2 = (ru, en) => (L() ? en : ru);
  const E = s => C.escHTML(s == null ? '' : String(s));
  const S = () => (C.S ? C.S() : {}) || {};
  const fmtSize = n => (n > 1048576 ? (n / 1048576).toFixed(1) + (L() ? ' MB' : ' МБ') : Math.max(1, Math.round(n / 1024)) + (L() ? ' KB' : ' КБ'));
  const fmtT = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const gal = (op, a, b) => hub.o35('gal', op, { a, b });

  // ---------- длинная запись ----------
  async function recStart(c) {
    if (rec) return;
    const video = { mandatory: { chromeMediaSource: 'desktop', chromeMediaSourceId: c.id, maxWidth: c.w, maxHeight: c.h, maxFrameRate: c.fps } };
    let stream = null;
    if (c.audio) try { stream = await navigator.mediaDevices.getUserMedia({ audio: { mandatory: { chromeMediaSource: 'desktop' } }, video }); } catch {}
    if (!stream) try { stream = await navigator.mediaDevices.getUserMedia({ audio: false, video }); } catch { C.toast(t2('Запись: нет доступа к экрану', 'Recording: no screen access')); return; }
    const mt = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
    await hub.o35('recStart');
    const mr = new MediaRecorder(stream, { mimeType: mt, videoBitsPerSecond: c.mbps * 1e6, audioBitsPerSecond: 160000 });
    rec = { mr, stream, t0: Date.now(), q: Promise.resolve() };
    mr.ondataavailable = e => { if (e.data.size) rec && (rec.q = rec.q.then(async () => hub.recChunk(await e.data.arrayBuffer()))); };
    mr.onstop = async () => { const r = rec; rec = null; stream.getTracks().forEach(t => t.stop()); if (r) await r.q; await new Promise(res => setTimeout(res, 200)); const f = await hub.o35('recStop'); if (f) { sfx.done(); C.toast(t2('Запись сохранена', 'Recording saved')); window.ACC && ACC._.unlock('rec1'); } };
    mr.start(1000);
    rec.limit = setTimeout(() => recStop(), 2 * 3600e3);
    C.toast(t2('Идёт запись. Остановить: ', 'Recording. Stop with ') + (S().recKey || 'Shift+F9'));
  }
  function recStop() { if (!rec) return; clearTimeout(rec.limit); try { rec.mr.stop(); } catch {} }

  // ---------- сессия для оверлея ----------
  function onRun(d) {
    if (d && d.on) base = { coins: window.ECO ? ECO.coins : 0, xp: window.ACC && ACC._.xp ? ACC._.xp() : 0, ach: window.ACC ? Object.keys(ACC._.got).length : 0, t: Date.now() };
  }
  function ovExtra() {
    const x = window.ACC && ACC._;
    const s = base ? { coins: (window.ECO ? ECO.coins : 0) - base.coins, xp: (x && x.xp ? x.xp() : 0) - base.xp, ach: (x ? Object.keys(x.got).length : 0) - base.ach } : { coins: 0, xp: 0, ach: 0 };
    return { sess: s, radio: window.VIS && VIS.radio ? VIS.radio.now() : null, rec: !!rec };
  }
  async function ovAct(x) {
    if (x.kind === 'radio' && window.VIS && VIS.radio) { if (x.op === 'toggle') VIS.radio.toggle(); if (x.op === 'next') VIS.radio.next(); if (x.op === 'vol') VIS.radio.vol(x.v); setTimeout(() => hub.ovData({ ...ACC.ovData(), ...ovExtra() }), 400); }
    if (x.kind === 'sendShot') { const ok = await sendShot(x.to, x.path); hub.ovData({ ...ACC.ovData(), ...ovExtra(), sent: ok ? x.path : null }); }
    if (x.kind === 'rec') hub.o35('rec');
    if (x.kind === 'tool' && window.ACC) ACC._.unlock('ov_tools');
  }
  // картинку отправляем как обычную в чат: сжимаем в webp и кладём в hub-chat
  async function sendShot(to, p) {
    const x = window.ACC && ACC._; if (!x || !x.me) return false;
    const buf = await gal('read', p); if (!buf) return false;
    const bmp = await createImageBitmap(new Blob([buf], { type: 'image/png' })); const k = Math.min(1, 1920 / bmp.width);
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/webp', .86));
    const path = `${x.me.id}/${Date.now().toString(36)}shot`;
    const u = await x.sb.storage.from('hub-chat').upload(path, blob, { contentType: 'image/webp' });
    if (u.error) { C.toast(u.error.message); return false; }
    await ACC.quickSend(to, 'img:' + x.sb.storage.from('hub-chat').getPublicUrl(path).data.publicUrl);
    x.unlock('shot_send'); return true;
  }

  // ---------- галерея в библиотеке ----------
  function galleryView(w) {
    const head = C.el('div', 'gal35h');
    const rb = C.el('button', 'btn main', `${ICON('film')}<span>${rec ? t2('Остановить запись', 'Stop recording') : t2('Начать запись', 'Start recording')}</span>`);
    rb.onclick = () => { hub.o35('rec'); setTimeout(() => C.refresh(), 800); };
    const f1 = C.el('button', 'btn', t2('Папка скриншотов', 'Screenshots folder')); f1.onclick = () => hub.ovShots();
    const f2 = C.el('button', 'btn', t2('Папка видео', 'Videos folder')); f2.onclick = () => hub.ovClips();
    const flt = C.el('div', 'seg'); let kind = 'all';
    head.append(rb, f1, f2, C.el('i', 'grow'), flt);
    w.append(head, C.el('p', 'fine', t2('Скриншот — Shift+F12 (сразу и в буфер обмена). Клип последних 30 секунд — Shift+F11. Длинная запись — ', 'Screenshot — Shift+F12 (also copied to clipboard). Last 30 seconds clip — Shift+F11. Long recording — ') + E(S().recKey || 'Shift+F9') + t2('. Показатели ПК поверх игры — Shift+F10.', '. PC stats over the game — Shift+F10.')));
    const grid = C.el('div', 'gal35'); w.append(grid);
    let items = [];
    const draw = () => {
      grid.innerHTML = '';
      const list = items.filter(i => kind === 'all' || i.kind === kind);
      if (!list.length) { grid.append(C.el('div', 'empty', t2('Пока пусто. Сделай скриншот в игре: Shift+F12.', 'Empty for now. Take a screenshot in a game: Shift+F12.'))); return; }
      list.forEach(it => {
        const c = C.el('div', 'g35' + (it.kind === 'clip' ? ' clip' : ''));
        c.innerHTML = `<div class="th">${it.kind === 'clip' ? `<video src="${E(it.url)}" muted preload="metadata"></video><i>${ICON('play')}</i>` : `<img src="${E(it.url)}" alt="" loading="lazy">`}</div><div class="bd"><b title="${E(it.name)}">${E(it.name)}</b><small>${new Date(it.t).toLocaleString(L() ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · ${fmtSize(it.size)}</small></div>`;
        const v = c.querySelector('video'); if (v) { c.onpointerenter = () => v.play().catch(() => {}); c.onpointerleave = () => { v.pause(); v.currentTime = 0; }; }
        c.querySelector('.th').onclick = () => gal('open', it.path);
        const bar = C.el('div', 'act35');
        const add = (ic, tt, fn) => { const b = C.el('button', '', ICON(ic)); b.title = tt; b.onclick = e => { e.stopPropagation(); fn(b); }; bar.append(b); };
        if (it.kind === 'clip') add('edit', t2('Обрезать', 'Trim'), () => trim(it, load));
        if (it.kind === 'shot') add('check', t2('Скопировать картинку', 'Copy image'), async () => { if (await gal('copy', it.path)) C.toast(t2('Картинка в буфере обмена', 'Image copied')); });
        if (it.kind === 'shot') add('send', t2('Отправить другу', 'Send to a friend'), b => friendPick(b, to => sendShot(to, it.path).then(ok => C.toast(ok ? t2('Отправлено', 'Sent') : t2('Не получилось', 'Failed')))));
        if (it.kind === 'clip') add('play', t2('На YouTube', 'To YouTube'), () => { gal('show', it.path); hub.open('https://www.youtube.com/upload'); C.toast(t2('Открыл YouTube и папку с клипом: перетащи файл в окно загрузки', 'Opened YouTube and the clip folder: drag the file into the upload window')); });
        add('globe', t2('Показать в папке', 'Show in folder'), () => gal('show', it.path));
        add('note', t2('Переименовать', 'Rename'), async () => { const n = prompt(t2('Новое имя', 'New name'), it.name.replace(/\.\w+$/, '')); if (!n) return; const r = await gal('rename', it.path, n); if (!r) C.toast(t2('Не получилось: такое имя уже есть или оно пустое', 'Failed: the name exists or is empty')); load(); });
        add('close', t2('Удалить', 'Delete'), async () => { if (!confirm(t2('Удалить файл насовсем?', 'Delete the file for good?'))) return; await gal('del', it.path); load(); });
        c.append(bar); grid.append(c);
      });
    };
    const load = async () => {
      items = (await gal('list', 300)) || [];
      flt.innerHTML = '';
      [['all', t2('Всё', 'All') + ' · ' + items.length], ['shot', t2('Скриншоты', 'Screenshots')], ['clip', t2('Видео', 'Videos')]].forEach(([k, n]) => { const b = C.el('button', kind === k ? 'on' : '', E(n)); b.onclick = () => { kind = k; load(); }; flt.append(b); });
      draw();
    };
    load().catch(() => grid.append(C.el('div', 'empty', t2('Галерея доступна в приложении для Windows', 'The gallery is available in the Windows app'))));
  }
  function friendPick(btn, fn) {
    const x = window.ACC && ACC._; if (!x || !x.me) { C.toast(t2('Войди в аккаунт', 'Sign in first')); return; }
    const pk = C.el('div', 'invmenu');
    x.friends.filter(f => f.status === 'accepted').forEach(f => { const p = x.profiles[f.id] || { nick: '…' }; const b = C.el('button', '', `${x.avatarHTML(p)}${E(p.nick)}`); b.onclick = () => { pk.remove(); fn(f.id); }; pk.append(b); });
    if (!pk.children.length) pk.append(C.el('p', 'fine', t2('Сначала добавь друзей', 'Add friends first')));
    btn.closest('.g35').append(pk);
    setTimeout(() => document.addEventListener('click', function f(e) { if (!pk.contains(e.target)) { pk.remove(); document.removeEventListener('click', f); } }), 0);
  }
  // обрезка: проигрываем нужный кусок и пишем его заново, без сторонних программ
  function trim(it, done) {
    const md = C.el('div', 'modal'), box = C.el('div', 'auth trim35');
    box.innerHTML = `<h2>${t2('Обрезать клип', 'Trim clip')}</h2><video src="${E(it.url)}" controls preload="auto"></video><div class="rng"><label><span>${t2('Начало', 'Start')}</span><input type="range" class="a" min="0" step="0.1" value="0"><em class="ta">0:00</em></label><label><span>${t2('Конец', 'End')}</span><input type="range" class="b" min="0" step="0.1"><em class="tb"></em></label></div><p class="fine msg"></p>`;
    const v = box.querySelector('video'), a = box.querySelector('.a'), b = box.querySelector('.b'), msg = box.querySelector('.msg');
    const sync = () => { box.querySelector('.ta').textContent = fmtT(+a.value); box.querySelector('.tb').textContent = fmtT(+b.value); msg.textContent = t2('Длина: ', 'Length: ') + fmtT(Math.max(0, b.value - a.value)); };
    v.onloadedmetadata = () => {
      let d = v.duration;
      const go = () => { a.max = b.max = d; b.value = d; sync(); };
      if (!isFinite(d)) { v.currentTime = 1e9; v.ontimeupdate = () => { v.ontimeupdate = null; d = v.duration; v.currentTime = 0; go(); }; } else go();
    };
    a.oninput = () => { if (+a.value > +b.value - .5) a.value = Math.max(0, b.value - .5); v.currentTime = +a.value; sync(); };
    b.oninput = () => { if (+b.value < +a.value + .5) b.value = +a.value + .5; v.currentTime = +b.value; sync(); };
    const row = C.el('div', 'row'), ok = C.el('button', 'btn main', t2('Сохранить кусок', 'Save part')), no = C.el('button', 'btn ghost', t2('Отмена', 'Cancel'));
    no.onclick = () => md.remove();
    ok.onclick = async () => {
      ok.disabled = true; no.disabled = true; v.controls = false;
      const st = v.captureStream ? v.captureStream() : null; if (!st) { msg.textContent = t2('Обрезка не поддерживается', 'Trimming is not supported'); return; }
      const mr = new MediaRecorder(st, { mimeType: 'video/webm', videoBitsPerSecond: 8e6 }), ch = [];
      mr.ondataavailable = e => e.data.size && ch.push(e.data);
      v.currentTime = +a.value; await new Promise(r => { v.onseeked = r; }); v.muted = false;
      mr.start(500); await v.play();
      const end = +b.value;
      const tk = setInterval(() => { msg.textContent = t2('Сохраняю… ', 'Saving… ') + Math.round((v.currentTime - a.value) / Math.max(.1, end - a.value) * 100) + '%'; if (v.currentTime >= end || v.ended) { clearInterval(tk); v.pause(); mr.stop(); } }, 100);
      mr.onstop = async () => { const blob = new Blob(ch, { type: 'video/webm' }); const f = await gal('saveNew', it.name, await blob.arrayBuffer()); md.remove(); C.toast(f ? t2('Готово: новый клип рядом со старым', 'Done: the new clip is next to the old one') : t2('Не получилось', 'Failed')); window.ACC && ACC._.unlock('trim1'); done(); };
    };
    row.append(ok, no); box.append(row); md.append(box); document.body.append(md);
  }

  // ---------- настройки ----------
  function settings(s, item, seg, setS) {
    s.append(C.el('h3', 'set33', t2('Оверлей и запись', 'Overlay and recording')));
    const st = S();
    s.append(item(t2('Качество записи', 'Recording quality'), t2('Длинная запись: ', 'Long recording: ') + E(st.recKey || 'Shift+F9') + t2('. Файлы в «Видео → Miron Hub»', '. Files go to Videos → Miron Hub'), seg([['720', '720p'], ['1080', '1080p'], ['1440', '1440p']], String(st.recQ || 1080), v => setS({ recQ: +v }))));
    s.append(item(t2('Кадров в секунду', 'Frames per second'), '', seg([['30', '30'], ['60', '60']], String(st.recFps || 30), v => setS({ recFps: +v }))));
    s.append(item(t2('Битрейт', 'Bitrate'), t2('Больше — чётче, но файл тяжелее', 'Higher is sharper but the file is bigger'), seg([['4', t2('4 Мбит/с', '4 Mbps')], ['8', t2('8 Мбит/с', '8 Mbps')], ['16', t2('16 Мбит/с', '16 Mbps')]], String(st.recMbps || 8), v => setS({ recMbps: +v }))));
    const tg = (k, title, sub, def) => { const on = def ? st[k] !== false : !!st[k]; const b = C.el('button', 'sw' + (on ? ' on' : '')); b.onclick = () => { setS({ [k]: def ? st[k] === false : !st[k] }); }; s.append(item(title, sub, b)); };
    tg('recAudio', t2('Звук игры в записи', 'Game sound in recordings'), t2('Только Windows', 'Windows only'), true);
    tg('shotClip', t2('Скриншот сразу в буфер обмена', 'Copy screenshots to clipboard'), t2('Можно сразу вставить в чат или Discord', 'Paste right into a chat or Discord'), true);
    tg('quietGame', t2('Уведомления без звука во время игры', 'Silent notifications while playing'), '', true);
    tg('hudAuto', t2('Показатели ПК при запуске игры', 'PC stats when a game starts'), t2('Процессор, память, видеокарта (NVIDIA) и FPS, если игра его передаёт. Включить или скрыть — Shift+F10', 'CPU, RAM, GPU (NVIDIA) and FPS if the game reports it. Toggle with Shift+F10'), false);
    s.append(item(t2('Угол для показателей', 'Stats corner'), '', seg([['tl', t2('Слева вверху', 'Top left')], ['tr', t2('Справа вверху', 'Top right')], ['bl', t2('Слева внизу', 'Bottom left')], ['br', t2('Справа внизу', 'Bottom right')]], st.hudCorner || 'tr', v => setS({ hudCorner: v }))));
    s.append(item(t2('Прозрачность оверлея', 'Overlay opacity'), t2('Насколько сильно затемняется игра под оверлеем', 'How much the game is dimmed under the overlay'), seg([['0.6', '60%'], ['0.8', '80%'], ['1', '100%']], String(st.ovAlpha == null ? 1 : st.ovAlpha), v => setS({ ovAlpha: +v }))));
  }

  function init(ctx) {
    C = ctx;
    if (!window.hub || !hub.on) return;
    hub.on('rec', c => { if (c.start) recStart(c); if (c.stop) recStop(); });
    hub.on('running', onRun);
  }
  window.R35 = { init, galleryView, settings, ovExtra, ovAct, recording: () => !!rec };
})();
