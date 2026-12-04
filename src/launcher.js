// Miron Hub 2.5 — проверка файлов, облачные сохранения, скорость, очередь, свои игры, отчёт об ошибке
(function () {
  let C = null, custom = [];
  const t2 = (ru, en) => (C.L() ? en : ru);
  const E = s => C.escHTML(s == null ? '' : String(s));
  const hrs = ms => (ms / 3600000 >= 10 ? Math.round(ms / 3600000) : (ms / 3600000).toFixed(1)) + t2(' ч', ' h');
  const modal = (title, sub) => { const m = C.el('div', 'modal'), b = C.el('div', 'auth'); b.innerHTML = `<h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}`; m.append(b); m.onclick = e => { if (e.target === m) m.remove(); }; document.body.append(m); return [m, b]; };

  // ---------- проверка файлов ----------
  async function verify(id, name) {
    const [m, b] = modal(t2('Проверка файлов', 'Verify files'), E(name));
    const st = C.el('p', 'vstat', t2('Сверяю файлы с тем, что было установлено…', 'Comparing files with the install…')); b.append(st);
    const r = await hub.verify(id);
    if (r.err) { st.textContent = r.err; return; }
    if (r.ok) { st.innerHTML = `${ICON('check')} ${r.light ? t2('Файл игры на месте.', 'The game file is in place.') : t2(`Все ${r.total} файлов в порядке.`, `All ${r.total} files are fine.`)}`; st.className = 'vstat ok'; sfx.done(); }
    else {
      st.className = 'vstat bad';
      st.innerHTML = `${ICON('flag')} ${t2('Есть проблемы', 'Problems found')}: ${r.missing.length} ${t2('пропало', 'missing')}, ${r.changed.length} ${t2('изменено', 'changed')}`;
      const l = C.el('pre', 'vlist', E([...r.missing.map(f => '− ' + f), ...r.changed.map(f => '≠ ' + f)].join('\n'))); b.append(l);
      const fix = C.el('button', 'btn main', t2('Починить: скачать заново', 'Repair: download again'));
      fix.onclick = () => { m.remove(); C.reinstall(id); };
      b.append(fix);
    }
    const cl = C.el('button', 'btn ghost', t2('Закрыть', 'Close')); cl.onclick = () => m.remove(); b.append(cl);
  }

  // ---------- облачные сохранения ----------
  async function saves(id, name) {
    const x = ACC._;
    const [m, b] = modal(t2('Облачные сохранения', 'Cloud saves'), E(name));
    if (!x.me) { b.append(C.el('p', 'fine', t2('Войди в аккаунт, чтобы хранить сохранения в облаке.', 'Sign in to keep saves in the cloud.'))); return; }
    const where = await hub.saves('where', id);
    const info = C.el('div', 'svinfo');
    const draw = async (dir) => {
      const list = await x.sb.storage.from('hub-saves').list(x.me.id, { search: id + '.zip' });
      const f = (list.data || []).find(z => z.name === id + '.zip');
      info.innerHTML = `<div><small>${t2('Папка сохранений', 'Save folder')}</small><b>${dir ? E(dir) : t2('не найдена, укажи вручную', 'not found, pick it manually')}</b></div><div><small>${t2('В облаке', 'In the cloud')}</small><b>${f ? new Date(f.updated_at || f.created_at).toLocaleString(C.L() ? 'en-GB' : 'ru-RU') + ' · ' + Math.round((f.metadata && f.metadata.size || 0) / 1024) + ' KB' : t2('пока нет', 'nothing yet')}</b></div>`;
    };
    await draw(where); b.append(info);
    const msg = C.el('p', 'msg');
    const row = C.el('div', 'row');
    const up = C.el('button', 'btn main', t2('Сохранить в облако', 'Upload to cloud'));
    up.onclick = async () => {
      msg.textContent = t2('Упаковываю…', 'Packing…');
      const r = await hub.saves('pack', id);
      if (r.err) { msg.textContent = r.err === 'running' ? t2('Сначала закрой игру', 'Close the game first') : r.err === 'no-dir' ? t2('Укажи папку сохранений', 'Pick the save folder') : r.err === 'too-big' ? t2('Больше 50 МБ', 'Over 50 MB') : r.err; return; }
      msg.textContent = t2('Загружаю…', 'Uploading…');
      const u = await x.sb.storage.from('hub-saves').upload(`${x.me.id}/${id}.zip`, new Blob([r.buf], { type: 'application/zip' }), { upsert: true, contentType: 'application/zip' });
      if (u.error) { msg.textContent = /bucket|not found/i.test(u.error.message) ? t2('Нужно обновить базу: Actions → Database в репозитории MironHub', 'Database update needed: Actions → Database in the MironHub repo') : u.error.message; return; }
      msg.textContent = t2('Готово, сохранения в облаке.', 'Done, saves are in the cloud.'); sfx.done(); x.unlock('cloud1'); draw(r.dir);
    };
    const down = C.el('button', 'btn', t2('Восстановить из облака', 'Restore from cloud'));
    down.onclick = async () => {
      if (!confirm(t2('Заменить сохранения на этом компьютере облачными? Старые будут скопированы рядом в папку .bak.', 'Replace local saves with the cloud copy? Old ones are copied next to it as .bak.'))) return;
      msg.textContent = t2('Скачиваю…', 'Downloading…');
      const d = await x.sb.storage.from('hub-saves').download(`${x.me.id}/${id}.zip`);
      if (d.error) { msg.textContent = t2('В облаке пока ничего нет', 'Nothing in the cloud yet'); return; }
      const r = await hub.saves('unpack', id, new Uint8Array(await d.data.arrayBuffer()));
      msg.textContent = r.err ? (r.err === 'running' ? t2('Сначала закрой игру', 'Close the game first') : r.err) : t2('Восстановлено.', 'Restored.'); if (!r.err) sfx.done();
    };
    const pick = C.el('button', 'btn ghost', t2('Указать папку', 'Pick folder'));
    pick.onclick = async () => { const d = await hub.saves('pick', id); if (d) draw(d); };
    row.append(up, down, pick); b.append(row, msg);
  }

  // ---------- отчёт об ошибке ----------
  async function bug() {
    const x = ACC._, si = await hub.sysinfo();
    const [m, b] = modal(t2('Сообщить об ошибке', 'Report a bug'), t2('Что сломалось и как это повторить? Версия и система добавятся сами.', 'What broke and how to repeat it? Version and system are added automatically.'));
    const ta = C.el('textarea', 'rep'); ta.maxLength = 3500; b.append(ta);
    const sys = `Miron Hub ${si.version} · ${si.os} ${si.osv} ${si.arch} · Electron ${si.electron} · ${si.cpu || ''} · ${si.mem}`;
    b.append(C.el('p', 'fine', E(sys)));
    const msg = C.el('p', 'msg'), row = C.el('div', 'row');
    const send = C.el('button', 'btn main', t2('Отправить', 'Send'));
    send.onclick = async () => {
      const v = ta.value.trim(); if (!v) { msg.textContent = t2('Опиши проблему', 'Describe the problem'); return; }
      if (x.me) { const r = await x.sb.from('hub_reports').insert({ kind: 'bug', body: v + '\n\n' + sys }); if (!r.error) { m.remove(); C.toast(t2('Спасибо! Отчёт отправлен.', 'Thanks! Report sent.')); return; } }
      openIssue(v, sys); m.remove();
    };
    const gh = C.el('button', 'btn', `${ICON('flag')}<span>${t2('Открыть на GitHub', 'Open on GitHub')}</span>`); gh.onclick = () => { openIssue(ta.value.trim(), sys); };
    const no = C.el('button', 'btn ghost', t2('Отмена', 'Cancel')); no.onclick = () => m.remove();
    row.append(send, gh, no); b.append(row, msg); ta.focus();
  }
  function openIssue(text, sys) {
    const u = 'https://github.com/miron11265282/MironHub/issues/new?title=' + encodeURIComponent((text || 'Bug').split('\n')[0].slice(0, 80)) + '&body=' + encodeURIComponent((text || '') + '\n\n---\n' + sys);
    hub.open(u.slice(0, 7000));
  }

  // ---------- свои игры ----------
  async function loadCustom() { custom = (await hub.custom('list').catch(() => [])) || []; return custom; }
  function addGame() {
    const [m, b] = modal(t2('Добавить свою игру', 'Add your own game'), t2('Любая игра с компьютера: Hub будет считать время, запускать её и показывать оверлей.', 'Any game on this computer: Hub will track time, launch it and show the overlay.'));
    let exec = null, img = null;
    const pickB = C.el('button', 'btn', t2('Выбрать файл игры…', 'Pick the game file…'));
    const path = C.el('p', 'path', '');
    const nm = ACC._.input('text', t2('Название', 'Name'));
    pickB.onclick = async () => { const f = await hub.custom('pick'); if (f) { exec = f; path.textContent = f; if (!nm.value) nm.value = f.split(/[\\/]/).pop().replace(/\.(exe|lnk|bat|app|x86_64|AppImage)$/i, ''); } };
    const prev = C.el('div', 'cgprev', t2('Обложка (необязательно)', 'Cover (optional)'));
    prev.onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = async () => { const f = i.files[0]; if (!f) return; const bmp = await createImageBitmap(f); const c = document.createElement('canvas'); c.width = 640; c.height = 360; const g = c.getContext('2d'); const k = Math.max(640 / bmp.width, 360 / bmp.height); g.drawImage(bmp, (640 - bmp.width * k) / 2, (360 - bmp.height * k) / 2, bmp.width * k, bmp.height * k); img = c.toDataURL('image/jpeg', .82); prev.style.backgroundImage = `url(${img})`; prev.textContent = ''; }; i.click(); };
    b.append(pickB, path, ACC._.field(t2('Название', 'Name'), nm), prev);
    const msg = C.el('p', 'msg'), row = C.el('div', 'row'), ok = C.el('button', 'btn main', t2('Добавить', 'Add')), no = C.el('button', 'btn ghost', t2('Отмена', 'Cancel'));
    no.onclick = () => m.remove();
    ok.onclick = async () => { if (!exec) { msg.textContent = t2('Выбери файл игры', 'Pick the game file'); return; } const id = await hub.custom('add', { exec, name: nm.value.trim() || 'Game', img }); if (!id) { msg.textContent = t2('Не получилось', 'Failed'); return; } m.remove(); await loadCustom(); ACC._.unlock('custom1'); C.refresh(); C.rail(); };
    row.append(ok, no); b.append(row, msg);
  }
  function section(w) {
    w.append(C.el('div', 'h-sec', `<h2>${t2('Мои игры', 'My games')}</h2>`));
    const g = C.el('div', 'grid');
    custom.forEach(c => {
      const f = C.el('div', 'folder cg');
      f.innerHTML = `<div class="shot">${c.img ? `<img src="${c.img}" alt="">` : `<span class="cgph">${E(c.name[0] || '?')}</span>`}${c.running ? `<span class="badge ok">${t2('Запущено', 'Running')}</span>` : ''}</div><div class="bd"><h3>${E(c.name)}</h3><div class="g">${t2('Своя игра', 'Own game')}</div><div class="ft"><span>${hrs(c.play || 0)}</span></div></div>`;
      const pl = C.el('button', 'btn main play cgplay', `${ICON('play')}<span>${t2('Играть', 'Play')}</span>`);
      pl.onclick = async e => { e.stopPropagation(); const r = await hub.launch(c.id); if (r.err) { sfx.err(); C.toast(t2('Файл игры не найден', 'Game file not found')); } else { sfx.launch(); ACC.track('launch', c.id); } };
      const rm = C.el('button', 'btn sq ghost cgrm', ICON('close')); rm.title = t2('Убрать из Hub', 'Remove from Hub');
      rm.onclick = async e => { e.stopPropagation(); if (!confirm(t2('Убрать игру из Hub? Сама игра останется на диске.', 'Remove from Hub? The game stays on disk.'))) return; await hub.custom('remove', c.id); await loadCustom(); C.refresh(); C.rail(); };
      f.querySelector('.bd').append(pl); f.append(rm); g.append(f);
    });
    const add = C.el('div', 'folder cgadd', `<div class="shot"><span class="cgph">${ICON('plus')}</span></div><div class="bd"><h3>${t2('Добавить игру', 'Add a game')}</h3><div class="g">${t2('Steam, итч, что угодно', 'Steam, itch, anything')}</div></div>`);
    add.onclick = addGame; g.append(add);
    w.append(g);
  }
  function rail(box) {
    custom.forEach(c => {
      const a = C.el('a', 'pl');
      a.innerHTML = `${c.img ? `<img src="${c.img}" alt="">` : `<span class="cgmini">${E(c.name[0] || '?')}</span>`}<span class="nm"><b>${E(c.name)}</b><small>${hrs(c.play || 0)}</small></span>${c.running ? '<i class="dot run"></i>' : ''}`;
      a.onclick = () => { C.go({ v: 'home' }); setTimeout(() => { const s = [...document.querySelectorAll('.h-sec h2')].find(h => /Мои игры|My games/.test(h.textContent)); s && s.scrollIntoView({ behavior: 'smooth' }); }, 80); };
      box.append(a);
    });
  }

  // ---------- настройки ----------
  function settings(s, item, seg, setS, el, B) {
    s.append(item(t2('Ограничение скорости', 'Download speed limit'), t2('Чтобы загрузка не мешала игре или видео', 'So downloads do not slow games or video'), seg([[0, t2('Нет', 'Off')], [1, '1 МБ/с'], [5, '5 МБ/с'], [10, '10 МБ/с'], [25, '25 МБ/с']].map(([v, n]) => [String(v), n]), String(B.settings.speedLimit || 0), v => setS({ speedLimit: Number(v) }))));
    const bb = el('button', 'btn', `${ICON('flag')}<span>${t2('Написать', 'Report')}</span>`); bb.onclick = bug;
    s.append(item(t2('Сообщить об ошибке', 'Report a bug'), t2('Отчёт уйдёт автору Hub вместе с версией и системой', 'The report goes to the Hub author with version and system info'), bb));
  }

  window.LCH = { init(ctx) { C = ctx; }, verify, saves, bug, loadCustom, addGame, section, rail, settings, get custom() { return custom; } };
})();
