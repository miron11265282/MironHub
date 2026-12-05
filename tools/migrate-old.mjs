// Перенос данных из старого проекта Supabase в новый: аккаунты (auth), все таблицы public всех игр и файлы хранилища.
// Ничего не удаляет и не меняет в старом проекте. В новом только добавляет строки (on conflict do nothing),
// поэтому запускать можно повторно. Адреса старого проекта внутри данных (картинки, аватары) меняются на новый.
// Запуск: workflow «Migrate old project» (секреты SUPABASE_OLD_TOKEN и SUPABASE_ACCESS_TOKEN).
const OLD = process.env.OLD_REF, NEW = process.env.NEW_REF;
const TOK = { [OLD]: process.env.OLD_TOKEN, [NEW]: process.env.NEW_TOKEN };
const API = 'https://api.supabase.com/v1/projects/';
const CHUNK = 500;
// переименование таблиц: MAP="saves:tv_saves,chat:tv_chat" (старое:новое). Остальные таблицы переносятся под тем же именем.
const MAP = Object.fromEntries((process.env.MAP || '').split(',').filter(Boolean).map(x => x.split(':')));
if (!TOK[OLD] || !TOK[NEW]) { console.log('::error::Нужны секреты SUPABASE_OLD_TOKEN и SUPABASE_ACCESS_TOKEN'); process.exit(1); }

async function q(ref, query) {
  for (let i = 0; ; i++) {
    const r = await fetch(API + ref + '/database/query', { method: 'POST', headers: { Authorization: 'Bearer ' + TOK[ref], 'Content-Type': 'application/json' }, body: JSON.stringify({ query }) });
    const t = await r.text();
    if (r.ok) return t ? JSON.parse(t) : [];
    if ((r.status === 429 || r.status >= 500) && i < 4) { await new Promise(s => setTimeout(s, 3000 * (i + 1))); continue; }
    const e = new Error(`${ref} HTTP ${r.status}: ${t.slice(0, 400)}`); e.status = r.status; throw e;
  }
}
const lit = s => "'" + String(s).replace(/'/g, "''") + "'";
const id = s => '"' + String(s).replace(/"/g, '""') + '"';

async function columns(ref, schema, table) {
  return q(ref, `select column_name as c, is_identity as ident, identity_generation as gen from information_schema.columns
    where table_schema = ${lit(schema)} and table_name = ${lit(table)} and is_generated = 'NEVER' order by ordinal_position`);
}

async function copyTable(schema, table) {
  const dst = schema === 'public' && MAP[table] || table;
  const [oc, nc] = await Promise.all([columns(OLD, schema, table), columns(NEW, schema, dst)]);
  const have = new Set(oc.map(x => x.c)), cols = nc.filter(x => have.has(x.c));
  if (!cols.length) return { rows: 0, added: 0 };
  const list = cols.map(x => id(x.c)).join(', ');
  const over = cols.some(x => x.gen === 'ALWAYS') ? ' overriding system value' : '';
  const src = id(schema) + '.' + id(table), full = id(schema) + '.' + id(dst);
  let off = 0, rows = 0, added = 0;
  for (;;) {
    const [{ j }] = await q(OLD, `select coalesce(json_agg(r_), '[]'::json)::text as j from (select ${list} from ${src} order by ctid offset ${off} limit ${CHUNK}) r_`);
    const data = JSON.parse(j); if (!data.length) break;
    let text = j.split(`https://${OLD}.supabase.co`).join(`https://${NEW}.supabase.co`); // только адреса проекта, не любой текст
    for (const [a, b] of REMAP) text = text.split(a).join(b);
    let tag = 'm' + Math.random().toString(36).slice(2, 10); while (text.includes('$' + tag + '$')) tag += 'x';
    const res = await q(NEW, `with ins as (insert into ${full} (${list})${over} select ${list} from json_populate_recordset(null::${full}, $${tag}$${text}$${tag}$::json) on conflict do nothing returning 1) select count(*)::int as n from ins`);
    rows += data.length; added += res[0].n; off += data.length;
    if (data.length < CHUNK) break;
  }
  // счётчики id продолжаются после перенесённых строк
  for (const x of cols.filter(x => x.ident === 'YES'))
    await q(NEW, `select setval(pg_get_serial_sequence(${lit(schema + '.' + dst)}, ${lit(x.c)}), greatest((select max(${id(x.c)}) from ${full}), 1))`);
  return { rows, added };
}

async function keyOf(ref) {
  const r = await fetch(API + ref + '/api-keys?reveal=true', { headers: { Authorization: 'Bearer ' + TOK[ref] } });
  if (!r.ok) throw new Error(ref + ' api-keys HTTP ' + r.status);
  const ks = await r.json();
  const k = ks.find(k => k.type === 'secret' && k.api_key) || ks.find(k => k.name === 'service_role' && k.api_key);
  if (!k) throw new Error(ref + ': нет секретного ключа');
  console.log('::add-mask::' + k.api_key);
  return k.api_key;
}

async function copyFiles() {
  const [ko, kn] = [await keyOf(OLD), await keyOf(NEW)];
  const enc = n => n.split('/').map(encodeURIComponent).join('/');
  let off = 0, ok = 0, bad = 0;
  for (;;) {
    const objs = await q(OLD, `select bucket_id as b, name as n from storage.objects where name is not null order by bucket_id, name offset ${off} limit 500`);
    if (!objs.length) break;
    for (const o of objs) {
      try {
        const g = await fetch(`https://${OLD}.supabase.co/storage/v1/object/${o.b}/${enc(o.n)}`, { headers: { apikey: ko, Authorization: 'Bearer ' + ko } });
        if (!g.ok) throw new Error('get ' + g.status);
        const body = Buffer.from(await g.arrayBuffer());
        const p = await fetch(`https://${NEW}.supabase.co/storage/v1/object/${o.b}/${enc(o.n)}`, { method: 'POST', headers: { apikey: kn, Authorization: 'Bearer ' + kn, 'x-upsert': 'true', 'Content-Type': g.headers.get('content-type') || 'application/octet-stream' }, body });
        if (!p.ok) throw new Error('put ' + p.status + ' ' + (await p.text()).slice(0, 120));
        ok++;
      } catch (e) { bad++; console.log(`файл ${o.b}/${o.n}: ${e.message}`); }
    }
    off += objs.length; if (objs.length < 500) break;
  }
  return { ok, bad };
}

// та же почта уже есть в новом проекте под другим id: все ссылки старого id переводим на существующий аккаунт
const emails = ref => q(ref, `select id::text as id, lower(email) as e from auth.users where email is not null`);
const [eo, en] = [await emails(OLD), await emails(NEW)];
const byMail = new Map(en.map(x => [x.e, x.id]));
const REMAP = eo.filter(x => byMail.has(x.e) && byMail.get(x.e) !== x.id).map(x => [x.id, byMail.get(x.e)]);
console.log('Аккаунтов с той же почтой (объединяются): ' + REMAP.length);

const auth = ['users', 'identities', 'sessions', 'refresh_tokens'];
const listPublic = ref => q(ref, `select table_name as t from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by 1`);
const [po, pn] = [await listPublic(OLD), await listPublic(NEW)];
const inNew = new Set(pn.map(x => x.t));
const pub = po.map(x => x.t).filter(t => (MAP[t] || inNew.has(t)) && t !== 'miron_handoffs');
const missing = po.map(x => x.t).filter(t => !inNew.has(MAP[t] || t));
if (missing.length) { console.log('::error::В новом проекте нет таблиц, сначала добавь их в supabase/migrations: ' + missing.join(', ')); process.exit(1); }

let todo = [...auth.map(t => ['auth', t]), ...pub.map(t => ['public', t])], report = [], failed = [];
// несколько проходов: таблица, которая ссылается на ещё не перенесённую, переносится в следующем
for (let pass = 1; pass <= 4 && todo.length; pass++) {
  failed = [];
  for (const [s, t] of todo) {
    try { const r = await copyTable(s, t); report.push(`${s}.${t}${MAP[t] ? ' → ' + MAP[t] : ''}: ${r.rows} строк, добавлено ${r.added}`); }
    catch (e) { failed.push([s, t, e.message]); }
  }
  todo = failed.map(([s, t]) => [s, t]);
}
console.log(report.join('\n'));
for (const [s, t, m] of failed) console.log(`::error::${s}.${t}: ${m}`);

let files = { ok: 0, bad: 0 };
try { files = await copyFiles(); } catch (e) { console.log('::error::Файлы: ' + e.message); failed.push(['storage', 'objects', e.message]); }
console.log(`Файлы хранилища: скопировано ${files.ok}, ошибок ${files.bad}`);
if (failed.length || files.bad) process.exit(1);
