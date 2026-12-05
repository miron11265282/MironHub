-- TechVerse (System Generator): сохранения, рейтинг, вход в exe/apk по коду, рынок, подарки, чат.
-- Раньше жил в отдельном проекте oridtoghhmcgapevyrzw с таблицами saves/leaders/pair/market/gifts/chat.
-- Здесь те же таблицы с приставкой tv_, потому что saves и chat уже заняты PhoneLogy. Повторный запуск безопасен.
set search_path = public;

create table if not exists public.tv_saves (
  uid uuid primary key references auth.users(id) on delete cascade,
  data text not null,
  ts bigint,
  ver text,
  sum jsonb,
  updated_at timestamptz not null default now()
);
alter table public.tv_saves enable row level security;
drop policy if exists "tv save sel" on public.tv_saves;
drop policy if exists "tv save ins" on public.tv_saves;
drop policy if exists "tv save upd" on public.tv_saves;
drop policy if exists "tv save del" on public.tv_saves;
create policy "tv save sel" on public.tv_saves for select to authenticated using ((select auth.uid()) = uid);
create policy "tv save ins" on public.tv_saves for insert to authenticated with check ((select auth.uid()) = uid and length(data) < 3000000);
create policy "tv save upd" on public.tv_saves for update to authenticated using ((select auth.uid()) = uid) with check ((select auth.uid()) = uid and length(data) < 3000000);
create policy "tv save del" on public.tv_saves for delete to authenticated using ((select auth.uid()) = uid);

create table if not exists public.tv_leaders (
  uid uuid primary key references auth.users(id) on delete cascade,
  nick text check (length(nick) <= 16),
  lvl int, earned bigint, col int, reb int, hard int, t bigint
);
alter table public.tv_leaders enable row level security;
drop policy if exists "tv lead read" on public.tv_leaders;
drop policy if exists "tv lead ins" on public.tv_leaders;
drop policy if exists "tv lead upd" on public.tv_leaders;
drop policy if exists "tv lead del" on public.tv_leaders;
create policy "tv lead read" on public.tv_leaders for select to anon, authenticated using (true);
create policy "tv lead ins" on public.tv_leaders for insert to authenticated with check ((select auth.uid()) = uid);
create policy "tv lead upd" on public.tv_leaders for update to authenticated using ((select auth.uid()) = uid) with check ((select auth.uid()) = uid);
create policy "tv lead del" on public.tv_leaders for delete to authenticated using ((select auth.uid()) = uid);
create index if not exists tv_leaders_earned on public.tv_leaders (earned desc);
create index if not exists tv_leaders_lvl on public.tv_leaders (lvl desc);
create index if not exists tv_leaders_col on public.tv_leaders (col desc);

-- передача входа из браузера в exe/apk (код из 12 символов)
create table if not exists public.tv_pair (
  code text primary key check (code ~ '^[A-Z0-9]{12}$'),
  rt text not null,
  t bigint,
  uid uuid not null default auth.uid()
);
alter table public.tv_pair enable row level security;
drop policy if exists "tv pair ins" on public.tv_pair;
drop policy if exists "tv pair upd" on public.tv_pair;
drop policy if exists "tv pair read" on public.tv_pair;
drop policy if exists "tv pair del" on public.tv_pair;
create policy "tv pair ins" on public.tv_pair for insert to authenticated with check ((select auth.uid()) = uid);
create policy "tv pair upd" on public.tv_pair for update to authenticated using ((select auth.uid()) = uid);
create policy "tv pair read" on public.tv_pair for select to anon, authenticated using (true);
create policy "tv pair del" on public.tv_pair for delete to authenticated using ((select auth.uid()) = uid);

create table if not exists public.tv_market (
  id bigint generated always as identity primary key,
  seller uuid not null default auth.uid() references auth.users(id) on delete cascade,
  seller_nick text check (length(seller_nick) <= 16),
  world int not null check (world in (1, 2, 3)),
  kind text not null check (kind in ('os', 'phone', 'part', 'pc')),
  iid text not null,
  name text not null check (length(name) <= 80),
  rar text,
  item jsonb not null,
  price bigint not null check (price > 0 and price <= 1000000000000),
  status text not null default 'open' check (status in ('open', 'sold', 'cancelled')),
  buyer uuid,
  buyer_nick text,
  claimed boolean not null default false,
  created_at timestamptz not null default now(),
  sold_at timestamptz
);
create index if not exists tv_market_open on public.tv_market (status, world, created_at desc);
create index if not exists tv_market_iid on public.tv_market (iid, status, sold_at desc);
create index if not exists tv_market_seller on public.tv_market (seller, status);
alter table public.tv_market enable row level security;
drop policy if exists "tv market read" on public.tv_market;
drop policy if exists "tv market add" on public.tv_market;
create policy "tv market read" on public.tv_market for select to anon, authenticated using (true);
create policy "tv market add" on public.tv_market for insert to authenticated
  with check (seller = (select auth.uid()) and status = 'open' and buyer is null and claimed = false and length(item::text) < 20000);

create or replace function public.tv_buy_listing(lid bigint, nick text)
returns setof public.tv_market language sql security definer set search_path = public as $$
  update public.tv_market set status = 'sold', buyer = auth.uid(), buyer_nick = left(nick, 16), sold_at = now()
  where id = lid and status = 'open' and seller <> auth.uid() and auth.uid() is not null
  returning *;
$$;
create or replace function public.tv_cancel_listing(lid bigint)
returns setof public.tv_market language sql security definer set search_path = public as $$
  update public.tv_market set status = 'cancelled' where id = lid and status = 'open' and seller = auth.uid() returning *;
$$;
create or replace function public.tv_claim_sales()
returns setof public.tv_market language sql security definer set search_path = public as $$
  update public.tv_market set claimed = true where seller = auth.uid() and status = 'sold' and claimed = false returning *;
$$;

create table if not exists public.tv_gifts (
  id bigint generated always as identity primary key,
  sender uuid not null references auth.users(id) on delete cascade,
  sender_nick text,
  recipient uuid not null references auth.users(id) on delete cascade,
  world int not null check (world in (1, 2, 3)),
  kind text not null,
  name text not null,
  rar text,
  item jsonb,
  money bigint not null default 0 check (money >= 0 and money <= 1000000000000),
  note text check (length(note) <= 120),
  claimed boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.tv_gifts enable row level security;
drop policy if exists "tv gifts read" on public.tv_gifts;
create policy "tv gifts read" on public.tv_gifts for select to authenticated using (recipient = (select auth.uid()) or sender = (select auth.uid()));

create or replace function public.tv_send_gift(to_nick text, w int, k text, nm text, r text, it jsonb, m bigint, nt text, my_nick text)
returns text language plpgsql security definer set search_path = public as $$
declare rid uuid;
begin
  if auth.uid() is null then raise exception 'not_logged_in'; end if;
  select uid into rid from public.tv_leaders where lower(nick) = lower(trim(to_nick)) order by t desc nulls last limit 1;
  if rid is null then raise exception 'nick_not_found'; end if;
  if rid = auth.uid() then raise exception 'self_gift'; end if;
  if length(coalesce(it::text, '')) > 20000 then raise exception 'too_big'; end if;
  insert into public.tv_gifts (sender, sender_nick, recipient, world, kind, name, rar, item, money, note)
  values (auth.uid(), left(my_nick, 16), rid, w, k, left(nm, 80), r, it, greatest(coalesce(m, 0), 0), left(nt, 120));
  return 'ok';
end; $$;
create or replace function public.tv_claim_gifts()
returns setof public.tv_gifts language sql security definer set search_path = public as $$
  update public.tv_gifts set claimed = true where recipient = auth.uid() and claimed = false returning *;
$$;

create table if not exists public.tv_chat (
  id bigint generated always as identity primary key,
  uid uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nick text check (length(nick) <= 16),
  text text not null check (length(text) between 1 and 200),
  created_at timestamptz not null default now()
);
create index if not exists tv_chat_time on public.tv_chat (created_at desc);
alter table public.tv_chat enable row level security;
drop policy if exists "tv chat read" on public.tv_chat;
drop policy if exists "tv chat add" on public.tv_chat;
create policy "tv chat read" on public.tv_chat for select to anon, authenticated using (true);
create policy "tv chat add" on public.tv_chat for insert to authenticated with check (uid = (select auth.uid()));

revoke all on function public.tv_buy_listing(bigint, text), public.tv_cancel_listing(bigint), public.tv_claim_sales(),
  public.tv_send_gift(text, int, text, text, text, jsonb, bigint, text, text), public.tv_claim_gifts() from public, anon;
grant execute on function public.tv_buy_listing(bigint, text), public.tv_cancel_listing(bigint), public.tv_claim_sales(),
  public.tv_send_gift(text, int, text, text, text, jsonb, bigint, text, text), public.tv_claim_gifts() to authenticated;
