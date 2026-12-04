-- Telegram-бот @miron1126games_bot. Только таблицы bot_*, остальное не трогает.
-- Читает и пишет их только сам бот (Edge Function), поэтому RLS включён без политик.
create table if not exists public.bot_users (
  id bigint primary key,
  name text not null default '',
  lang text not null default 'ru',
  subs text[] not null default array['phonelogy','signallost','cooking','party','hub'],
  notify boolean not null default false,
  nick text,
  streak int not null default 0,
  best int not null default 0,
  last_day date,
  banned boolean not null default false,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);
create table if not exists public.bot_daily (
  day date not null,
  uid bigint not null,
  name text not null default '',
  tries int not null default 0,
  won boolean not null default false,
  done boolean not null default false,
  pts int not null default 0,
  state jsonb not null default '{}'::jsonb,
  primary key (day, uid)
);
create table if not exists public.bot_seen (
  repo text primary key,
  tag text not null,
  at timestamptz not null default now()
);
create table if not exists public.bot_notes (
  id bigint generated always as identity primary key,
  uid bigint not null,
  kind text not null,
  text text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.bot_kv (
  k text primary key,
  v jsonb not null
);
alter table public.bot_users enable row level security;
alter table public.bot_daily enable row level security;
alter table public.bot_seen enable row level security;
alter table public.bot_notes enable row level security;
alter table public.bot_kv enable row level security;
revoke all on public.bot_users, public.bot_daily, public.bot_seen, public.bot_notes, public.bot_kv from anon, authenticated;
create index if not exists bot_daily_uid on public.bot_daily (uid);
