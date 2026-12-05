// Печатает схему public проекта (таблицы, столбцы, ограничения, политики, функции) — только чтение.
const REF = process.env.REF, TOK = process.env.TOK;
const q = async s => { const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, { method: 'POST', headers: { Authorization: 'Bearer ' + TOK, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: s }) }); const t = await r.text(); if (!r.ok) throw new Error(r.status + ' ' + t); return JSON.parse(t); };
const pr = await fetch(`https://api.supabase.com/v1/projects/${REF}`, { headers: { Authorization: 'Bearer ' + TOK } });
const pj = await pr.json(); console.log('project:', pj.name, '| status:', pj.status, '| org:', pj.organization_id, '| region:', pj.region);
const all = await (await fetch('https://api.supabase.com/v1/projects', { headers: { Authorization: 'Bearer ' + TOK } })).json();
for (const x of all) console.log('all:', x.id, '|', x.name, '|', x.status, '|', x.organization_id);
const show = (title, rows) => { console.log('\n### ' + title); for (const r of rows) console.log(Object.values(r).join(' | ')); };
show('tables', await q(`select c.relname, c.reltuples::bigint as approx_rows, c.relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' order by 1`));
show('columns', await q(`select table_name, column_name, data_type, is_nullable, column_default, is_identity, identity_generation from information_schema.columns where table_schema='public' order by table_name, ordinal_position`));
show('constraints', await q(`select conrelid::regclass, conname, pg_get_constraintdef(oid) from pg_constraint where connamespace='public'::regnamespace order by 1,2`));
show('indexes', await q(`select indexname, indexdef from pg_indexes where schemaname='public' order by 1`));
show('policies', await q(`select tablename, policyname, cmd, roles::text, qual, with_check from pg_policies where schemaname='public' order by 1,2`));
show('functions', await q(`select p.proname, pg_get_functiondef(p.oid) from pg_proc p where p.pronamespace='public'::regnamespace`));
show('views', await q(`select viewname, definition from pg_views where schemaname='public'`));
show('counts', await q(`select 'auth.users' t, count(*) from auth.users`));
show('buckets', await q(`select id, public, (select count(*) from storage.objects o where o.bucket_id=b.id) from storage.buckets b`));
show('publication', await q(`select tablename from pg_publication_tables where pubname='supabase_realtime'`));
