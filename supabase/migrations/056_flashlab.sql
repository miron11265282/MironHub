-- Flash Lab (flashlab_*) и рейтинг TechShop (techshop_scores) из бывшего проекта oridtoghhmcgapevyrzw.
-- Создано tools/ddl.mjs по живой схеме, повторный запуск безопасен.
set search_path = public;
set check_function_bodies = off;

create sequence if not exists public.flashlab_auction_id_seq;
create sequence if not exists public.flashlab_comments_id_seq;
create sequence if not exists public.flashlab_games_id_seq;
create sequence if not exists public.flashlab_gchat_id_seq;
create sequence if not exists public.flashlab_gifts_all_id_seq;
create sequence if not exists public.flashlab_guestbook_id_seq;
create sequence if not exists public.flashlab_news_id_seq;
create sequence if not exists public.flashlab_posts_id_seq;
create sequence if not exists public.flashlab_rduel_id_seq;
create sequence if not exists public.flashlab_records_id_seq;
create sequence if not exists public.flashlab_reports_id_seq;
create sequence if not exists public.flashlab_save_hist_id_seq;
create sequence if not exists public.flashlab_trades_id_seq;
create table if not exists public.flashlab_saves (
  "uid" uuid not null,
  "data" text not null,
  "ts" bigint,
  "ver" text,
  "updated_at" timestamp with time zone default now() not null
);
alter table public.flashlab_saves add column if not exists "uid" uuid;
alter table public.flashlab_saves add column if not exists "data" text;
alter table public.flashlab_saves add column if not exists "ts" bigint;
alter table public.flashlab_saves add column if not exists "ver" text;
alter table public.flashlab_saves add column if not exists "updated_at" timestamp with time zone default now();
alter table public.flashlab_saves enable row level security;
create table if not exists public.flashlab_leaders (
  "uid" uuid not null,
  "nick" text,
  "lvl" integer,
  "earned" bigint,
  "flashes" integer,
  "reb" integer,
  "rating" integer,
  "t" bigint,
  "repairs" integer,
  "story" integer,
  "week" text,
  "wscore" integer,
  "duels" integer,
  "bp" integer,
  "hidden" boolean default false not null
);
alter table public.flashlab_leaders add column if not exists "uid" uuid;
alter table public.flashlab_leaders add column if not exists "nick" text;
alter table public.flashlab_leaders add column if not exists "lvl" integer;
alter table public.flashlab_leaders add column if not exists "earned" bigint;
alter table public.flashlab_leaders add column if not exists "flashes" integer;
alter table public.flashlab_leaders add column if not exists "reb" integer;
alter table public.flashlab_leaders add column if not exists "rating" integer;
alter table public.flashlab_leaders add column if not exists "t" bigint;
alter table public.flashlab_leaders add column if not exists "repairs" integer;
alter table public.flashlab_leaders add column if not exists "story" integer;
alter table public.flashlab_leaders add column if not exists "week" text;
alter table public.flashlab_leaders add column if not exists "wscore" integer;
alter table public.flashlab_leaders add column if not exists "duels" integer;
alter table public.flashlab_leaders add column if not exists "bp" integer;
alter table public.flashlab_leaders add column if not exists "hidden" boolean default false;
alter table public.flashlab_leaders enable row level security;
create table if not exists public.flashlab_market (
  "id" bigint generated always as identity not null,
  "seller" uuid default auth.uid() not null,
  "nick" text,
  "model" text not null,
  "dev" text not null,
  "price" integer not null,
  "created_at" timestamp with time zone default now() not null,
  "buyer" uuid,
  "buyer_nick" text,
  "sold_at" timestamp with time zone
);
alter table public.flashlab_market add column if not exists "id" bigint;
alter table public.flashlab_market add column if not exists "seller" uuid default auth.uid();
alter table public.flashlab_market add column if not exists "nick" text;
alter table public.flashlab_market add column if not exists "model" text;
alter table public.flashlab_market add column if not exists "dev" text;
alter table public.flashlab_market add column if not exists "price" integer;
alter table public.flashlab_market add column if not exists "created_at" timestamp with time zone default now();
alter table public.flashlab_market add column if not exists "buyer" uuid;
alter table public.flashlab_market add column if not exists "buyer_nick" text;
alter table public.flashlab_market add column if not exists "sold_at" timestamp with time zone;
alter table public.flashlab_market enable row level security;
create table if not exists public.flashlab_chat (
  "id" bigint generated always as identity not null,
  "uid" uuid default auth.uid() not null,
  "nick" text,
  "text" text not null,
  "created_at" timestamp with time zone default now() not null,
  "room" text default 'global'::text not null
);
alter table public.flashlab_chat add column if not exists "id" bigint;
alter table public.flashlab_chat add column if not exists "uid" uuid default auth.uid();
alter table public.flashlab_chat add column if not exists "nick" text;
alter table public.flashlab_chat add column if not exists "text" text;
alter table public.flashlab_chat add column if not exists "created_at" timestamp with time zone default now();
alter table public.flashlab_chat add column if not exists "room" text default 'global'::text;
alter table public.flashlab_chat enable row level security;
create table if not exists public.flashlab_duels (
  "id" bigint generated always as identity not null,
  "a" uuid default auth.uid() not null,
  "a_nick" text,
  "a_ms" integer,
  "b" uuid,
  "b_nick" text,
  "b_ms" integer,
  "seed" integer not null,
  "created_at" timestamp with time zone default now() not null
);
alter table public.flashlab_duels add column if not exists "id" bigint;
alter table public.flashlab_duels add column if not exists "a" uuid default auth.uid();
alter table public.flashlab_duels add column if not exists "a_nick" text;
alter table public.flashlab_duels add column if not exists "a_ms" integer;
alter table public.flashlab_duels add column if not exists "b" uuid;
alter table public.flashlab_duels add column if not exists "b_nick" text;
alter table public.flashlab_duels add column if not exists "b_ms" integer;
alter table public.flashlab_duels add column if not exists "seed" integer;
alter table public.flashlab_duels add column if not exists "created_at" timestamp with time zone default now();
alter table public.flashlab_duels enable row level security;
create table if not exists public.flashlab_profiles (
  "uid" uuid default auth.uid() not null,
  "nick" text,
  "ava" integer,
  "lvl" integer,
  "reb" integer,
  "title" text,
  "frame" text,
  "biz" integer,
  "ach" integer,
  "earned" bigint,
  "repairs" integer,
  "flashes" integer,
  "clan" text,
  "online" timestamp with time zone default now(),
  "extra" jsonb
);
alter table public.flashlab_profiles add column if not exists "uid" uuid default auth.uid();
alter table public.flashlab_profiles add column if not exists "nick" text;
alter table public.flashlab_profiles add column if not exists "ava" integer;
alter table public.flashlab_profiles add column if not exists "lvl" integer;
alter table public.flashlab_profiles add column if not exists "reb" integer;
alter table public.flashlab_profiles add column if not exists "title" text;
alter table public.flashlab_profiles add column if not exists "frame" text;
alter table public.flashlab_profiles add column if not exists "biz" integer;
alter table public.flashlab_profiles add column if not exists "ach" integer;
alter table public.flashlab_profiles add column if not exists "earned" bigint;
alter table public.flashlab_profiles add column if not exists "repairs" integer;
alter table public.flashlab_profiles add column if not exists "flashes" integer;
alter table public.flashlab_profiles add column if not exists "clan" text;
alter table public.flashlab_profiles add column if not exists "online" timestamp with time zone default now();
alter table public.flashlab_profiles add column if not exists "extra" jsonb;
alter table public.flashlab_profiles enable row level security;
create table if not exists public.flashlab_friends (
  "a" uuid default auth.uid() not null,
  "b" uuid not null,
  "status" text default 'pending'::text not null,
  "created_at" timestamp with time zone default now() not null
);
alter table public.flashlab_friends add column if not exists "a" uuid default auth.uid();
alter table public.flashlab_friends add column if not exists "b" uuid;
alter table public.flashlab_friends add column if not exists "status" text default 'pending'::text;
alter table public.flashlab_friends add column if not exists "created_at" timestamp with time zone default now();
alter table public.flashlab_friends enable row level security;
create table if not exists public.flashlab_dm (
  "id" bigint generated always as identity not null,
  "sender" uuid default auth.uid() not null,
  "receiver" uuid not null,
  "text" text not null,
  "created_at" timestamp with time zone default now() not null
);
alter table public.flashlab_dm add column if not exists "id" bigint;
alter table public.flashlab_dm add column if not exists "sender" uuid default auth.uid();
alter table public.flashlab_dm add column if not exists "receiver" uuid;
alter table public.flashlab_dm add column if not exists "text" text;
alter table public.flashlab_dm add column if not exists "created_at" timestamp with time zone default now();
alter table public.flashlab_dm enable row level security;
create table if not exists public.flashlab_gifts (
  "id" bigint generated always as identity not null,
  "sender" uuid default auth.uid() not null,
  "sender_nick" text,
  "receiver" uuid not null,
  "kind" text not null,
  "what" text,
  "qty" integer not null,
  "note" text,
  "created_at" timestamp with time zone default now() not null,
  "claimed" boolean default false not null
);
alter table public.flashlab_gifts add column if not exists "id" bigint;
alter table public.flashlab_gifts add column if not exists "sender" uuid default auth.uid();
alter table public.flashlab_gifts add column if not exists "sender_nick" text;
alter table public.flashlab_gifts add column if not exists "receiver" uuid;
alter table public.flashlab_gifts add column if not exists "kind" text;
alter table public.flashlab_gifts add column if not exists "what" text;
alter table public.flashlab_gifts add column if not exists "qty" integer;
alter table public.flashlab_gifts add column if not exists "note" text;
alter table public.flashlab_gifts add column if not exists "created_at" timestamp with time zone default now();
alter table public.flashlab_gifts add column if not exists "claimed" boolean default false;
alter table public.flashlab_gifts enable row level security;
create table if not exists public.flashlab_clans (
  "id" bigint generated always as identity not null,
  "name" text not null,
  "tag" text not null,
  "owner" uuid default auth.uid() not null,
  "descr" text,
  "created_at" timestamp with time zone default now() not null
);
alter table public.flashlab_clans add column if not exists "id" bigint;
alter table public.flashlab_clans add column if not exists "name" text;
alter table public.flashlab_clans add column if not exists "tag" text;
alter table public.flashlab_clans add column if not exists "owner" uuid default auth.uid();
alter table public.flashlab_clans add column if not exists "descr" text;
alter table public.flashlab_clans add column if not exists "created_at" timestamp with time zone default now();
alter table public.flashlab_clans enable row level security;
create table if not exists public.flashlab_clan_members (
  "uid" uuid default auth.uid() not null,
  "clan" bigint not null,
  "nick" text,
  "score" bigint default 0 not null,
  "joined_at" timestamp with time zone default now() not null
);
alter table public.flashlab_clan_members add column if not exists "uid" uuid default auth.uid();
alter table public.flashlab_clan_members add column if not exists "clan" bigint;
alter table public.flashlab_clan_members add column if not exists "nick" text;
alter table public.flashlab_clan_members add column if not exists "score" bigint default 0;
alter table public.flashlab_clan_members add column if not exists "joined_at" timestamp with time zone default now();
alter table public.flashlab_clan_members enable row level security;
create table if not exists public.flashlab_coop (
  "code" text not null,
  "host" uuid default auth.uid() not null,
  "host_nick" text,
  "guest" uuid,
  "guest_nick" text,
  "queue" text default '[]'::text not null,
  "host_state" text,
  "guest_state" text,
  "bonus" integer default 0 not null,
  "updated_at" timestamp with time zone default now() not null
);
alter table public.flashlab_coop add column if not exists "code" text;
alter table public.flashlab_coop add column if not exists "host" uuid default auth.uid();
alter table public.flashlab_coop add column if not exists "host_nick" text;
alter table public.flashlab_coop add column if not exists "guest" uuid;
alter table public.flashlab_coop add column if not exists "guest_nick" text;
alter table public.flashlab_coop add column if not exists "queue" text default '[]'::text;
alter table public.flashlab_coop add column if not exists "host_state" text;
alter table public.flashlab_coop add column if not exists "guest_state" text;
alter table public.flashlab_coop add column if not exists "bonus" integer default 0;
alter table public.flashlab_coop add column if not exists "updated_at" timestamp with time zone default now();
alter table public.flashlab_coop enable row level security;
create table if not exists public.flashlab_daily (
  "day" text not null,
  "uid" uuid default auth.uid() not null,
  "nick" text,
  "ms" integer not null
);
alter table public.flashlab_daily add column if not exists "day" text;
alter table public.flashlab_daily add column if not exists "uid" uuid default auth.uid();
alter table public.flashlab_daily add column if not exists "nick" text;
alter table public.flashlab_daily add column if not exists "ms" integer;
alter table public.flashlab_daily enable row level security;
create table if not exists public.flashlab_games (
  "id" bigint default nextval('flashlab_games_id_seq'::regclass) not null,
  "kind" text not null,
  "a" uuid default auth.uid() not null,
  "b" uuid,
  "st" jsonb default '{}'::jsonb not null,
  "created_at" timestamp with time zone default now(),
  "updated_at" timestamp with time zone default now()
);
alter table public.flashlab_games add column if not exists "id" bigint default nextval('flashlab_games_id_seq'::regclass);
alter table public.flashlab_games add column if not exists "kind" text;
alter table public.flashlab_games add column if not exists "a" uuid default auth.uid();
alter table public.flashlab_games add column if not exists "b" uuid;
alter table public.flashlab_games add column if not exists "st" jsonb default '{}'::jsonb;
alter table public.flashlab_games add column if not exists "created_at" timestamp with time zone default now();
alter table public.flashlab_games add column if not exists "updated_at" timestamp with time zone default now();
alter table public.flashlab_games enable row level security;
create table if not exists public.flashlab_league (
  "uid" uuid default auth.uid() not null,
  "season" integer not null,
  "pts" integer default 0 not null,
  "nick" text,
  "clan" bigint
);
alter table public.flashlab_league add column if not exists "uid" uuid default auth.uid();
alter table public.flashlab_league add column if not exists "season" integer;
alter table public.flashlab_league add column if not exists "pts" integer default 0;
alter table public.flashlab_league add column if not exists "nick" text;
alter table public.flashlab_league add column if not exists "clan" bigint;
alter table public.flashlab_league enable row level security;
create table if not exists public.flashlab_rduel (
  "id" bigint default nextval('flashlab_rduel_id_seq'::regclass) not null,
  "a" uuid default auth.uid() not null,
  "b" uuid,
  "kind" text,
  "seed" integer,
  "a_step" integer default 0,
  "b_step" integer default 0,
  "winner" uuid,
  "created_at" timestamp with time zone default now()
);
alter table public.flashlab_rduel add column if not exists "id" bigint default nextval('flashlab_rduel_id_seq'::regclass);
alter table public.flashlab_rduel add column if not exists "a" uuid default auth.uid();
alter table public.flashlab_rduel add column if not exists "b" uuid;
alter table public.flashlab_rduel add column if not exists "kind" text;
alter table public.flashlab_rduel add column if not exists "seed" integer;
alter table public.flashlab_rduel add column if not exists "a_step" integer default 0;
alter table public.flashlab_rduel add column if not exists "b_step" integer default 0;
alter table public.flashlab_rduel add column if not exists "winner" uuid;
alter table public.flashlab_rduel add column if not exists "created_at" timestamp with time zone default now();
alter table public.flashlab_rduel enable row level security;
create table if not exists public.flashlab_trades (
  "id" bigint default nextval('flashlab_trades_id_seq'::regclass) not null,
  "a" uuid default auth.uid() not null,
  "b" uuid not null,
  "give" text,
  "want" text,
  "status" text default 'open'::text not null,
  "created_at" timestamp with time zone default now()
);
alter table public.flashlab_trades add column if not exists "id" bigint default nextval('flashlab_trades_id_seq'::regclass);
alter table public.flashlab_trades add column if not exists "a" uuid default auth.uid();
alter table public.flashlab_trades add column if not exists "b" uuid;
alter table public.flashlab_trades add column if not exists "give" text;
alter table public.flashlab_trades add column if not exists "want" text;
alter table public.flashlab_trades add column if not exists "status" text default 'open'::text;
alter table public.flashlab_trades add column if not exists "created_at" timestamp with time zone default now();
alter table public.flashlab_trades enable row level security;
create table if not exists public.flashlab_guestbook (
  "id" bigint default nextval('flashlab_guestbook_id_seq'::regclass) not null,
  "owner" uuid not null,
  "author" uuid default auth.uid() not null,
  "nick" text,
  "text" text,
  "liked" boolean default false,
  "created_at" timestamp with time zone default now()
);
alter table public.flashlab_guestbook add column if not exists "id" bigint default nextval('flashlab_guestbook_id_seq'::regclass);
alter table public.flashlab_guestbook add column if not exists "owner" uuid;
alter table public.flashlab_guestbook add column if not exists "author" uuid default auth.uid();
alter table public.flashlab_guestbook add column if not exists "nick" text;
alter table public.flashlab_guestbook add column if not exists "text" text;
alter table public.flashlab_guestbook add column if not exists "liked" boolean default false;
alter table public.flashlab_guestbook add column if not exists "created_at" timestamp with time zone default now();
alter table public.flashlab_guestbook enable row level security;
create table if not exists public.flashlab_save_hist (
  "id" bigint default nextval('flashlab_save_hist_id_seq'::regclass) not null,
  "uid" uuid not null,
  "data" text not null,
  "ts" bigint,
  "created" timestamp with time zone default now() not null
);
alter table public.flashlab_save_hist add column if not exists "id" bigint default nextval('flashlab_save_hist_id_seq'::regclass);
alter table public.flashlab_save_hist add column if not exists "uid" uuid;
alter table public.flashlab_save_hist add column if not exists "data" text;
alter table public.flashlab_save_hist add column if not exists "ts" bigint;
alter table public.flashlab_save_hist add column if not exists "created" timestamp with time zone default now();
alter table public.flashlab_save_hist enable row level security;
create table if not exists public.flashlab_slots (
  "uid" uuid not null,
  "slot" smallint not null,
  "data" text not null,
  "ts" bigint
);
alter table public.flashlab_slots add column if not exists "uid" uuid;
alter table public.flashlab_slots add column if not exists "slot" smallint;
alter table public.flashlab_slots add column if not exists "data" text;
alter table public.flashlab_slots add column if not exists "ts" bigint;
alter table public.flashlab_slots enable row level security;
create table if not exists public.flashlab_admins (
  "uid" uuid not null
);
alter table public.flashlab_admins add column if not exists "uid" uuid;
alter table public.flashlab_admins enable row level security;
create table if not exists public.flashlab_news (
  "id" bigint default nextval('flashlab_news_id_seq'::regclass) not null,
  "title" text not null,
  "body" text,
  "created" timestamp with time zone default now() not null,
  "active" boolean default true not null
);
alter table public.flashlab_news add column if not exists "id" bigint default nextval('flashlab_news_id_seq'::regclass);
alter table public.flashlab_news add column if not exists "title" text;
alter table public.flashlab_news add column if not exists "body" text;
alter table public.flashlab_news add column if not exists "created" timestamp with time zone default now();
alter table public.flashlab_news add column if not exists "active" boolean default true;
alter table public.flashlab_news enable row level security;
create table if not exists public.flashlab_gifts_all (
  "id" bigint default nextval('flashlab_gifts_all_id_seq'::regclass) not null,
  "title" text not null,
  "money" integer default 0 not null,
  "created" timestamp with time zone default now() not null,
  "until" timestamp with time zone
);
alter table public.flashlab_gifts_all add column if not exists "id" bigint default nextval('flashlab_gifts_all_id_seq'::regclass);
alter table public.flashlab_gifts_all add column if not exists "title" text;
alter table public.flashlab_gifts_all add column if not exists "money" integer default 0;
alter table public.flashlab_gifts_all add column if not exists "created" timestamp with time zone default now();
alter table public.flashlab_gifts_all add column if not exists "until" timestamp with time zone;
alter table public.flashlab_gifts_all enable row level security;
create table if not exists public.flashlab_gift_claims (
  "uid" uuid not null,
  "gift" bigint not null
);
alter table public.flashlab_gift_claims add column if not exists "uid" uuid;
alter table public.flashlab_gift_claims add column if not exists "gift" bigint;
alter table public.flashlab_gift_claims enable row level security;
create table if not exists public.flashlab_bans (
  "uid" uuid not null,
  "reason" text,
  "created" timestamp with time zone default now() not null
);
alter table public.flashlab_bans add column if not exists "uid" uuid;
alter table public.flashlab_bans add column if not exists "reason" text;
alter table public.flashlab_bans add column if not exists "created" timestamp with time zone default now();
alter table public.flashlab_bans enable row level security;
create table if not exists public.flashlab_gchat (
  "id" bigint default nextval('flashlab_gchat_id_seq'::regclass) not null,
  "uid" uuid not null,
  "nick" text,
  "text" text not null,
  "created" timestamp with time zone default now() not null
);
alter table public.flashlab_gchat add column if not exists "id" bigint default nextval('flashlab_gchat_id_seq'::regclass);
alter table public.flashlab_gchat add column if not exists "uid" uuid;
alter table public.flashlab_gchat add column if not exists "nick" text;
alter table public.flashlab_gchat add column if not exists "text" text;
alter table public.flashlab_gchat add column if not exists "created" timestamp with time zone default now();
alter table public.flashlab_gchat enable row level security;
create table if not exists public.flashlab_reports (
  "id" bigint default nextval('flashlab_reports_id_seq'::regclass) not null,
  "uid" uuid not null,
  "target" uuid,
  "msg" bigint,
  "reason" text,
  "created" timestamp with time zone default now() not null
);
alter table public.flashlab_reports add column if not exists "id" bigint default nextval('flashlab_reports_id_seq'::regclass);
alter table public.flashlab_reports add column if not exists "uid" uuid;
alter table public.flashlab_reports add column if not exists "target" uuid;
alter table public.flashlab_reports add column if not exists "msg" bigint;
alter table public.flashlab_reports add column if not exists "reason" text;
alter table public.flashlab_reports add column if not exists "created" timestamp with time zone default now();
alter table public.flashlab_reports enable row level security;
create table if not exists public.flashlab_auction (
  "id" bigint default nextval('flashlab_auction_id_seq'::regclass) not null,
  "seller" uuid not null,
  "seller_nick" text,
  "item" jsonb not null,
  "start_price" integer not null,
  "bid" integer,
  "bidder" uuid,
  "bidder_nick" text,
  "ends" timestamp with time zone not null,
  "state" text default 'open'::text not null,
  "created" timestamp with time zone default now() not null
);
alter table public.flashlab_auction add column if not exists "id" bigint default nextval('flashlab_auction_id_seq'::regclass);
alter table public.flashlab_auction add column if not exists "seller" uuid;
alter table public.flashlab_auction add column if not exists "seller_nick" text;
alter table public.flashlab_auction add column if not exists "item" jsonb;
alter table public.flashlab_auction add column if not exists "start_price" integer;
alter table public.flashlab_auction add column if not exists "bid" integer;
alter table public.flashlab_auction add column if not exists "bidder" uuid;
alter table public.flashlab_auction add column if not exists "bidder_nick" text;
alter table public.flashlab_auction add column if not exists "ends" timestamp with time zone;
alter table public.flashlab_auction add column if not exists "state" text default 'open'::text;
alter table public.flashlab_auction add column if not exists "created" timestamp with time zone default now();
alter table public.flashlab_auction enable row level security;
create table if not exists public.flashlab_posts (
  "id" bigint default nextval('flashlab_posts_id_seq'::regclass) not null,
  "uid" uuid not null,
  "nick" text,
  "text" text,
  "pic" text,
  "story" boolean default false not null,
  "likes" integer default 0 not null,
  "created" timestamp with time zone default now() not null
);
alter table public.flashlab_posts add column if not exists "id" bigint default nextval('flashlab_posts_id_seq'::regclass);
alter table public.flashlab_posts add column if not exists "uid" uuid;
alter table public.flashlab_posts add column if not exists "nick" text;
alter table public.flashlab_posts add column if not exists "text" text;
alter table public.flashlab_posts add column if not exists "pic" text;
alter table public.flashlab_posts add column if not exists "story" boolean default false;
alter table public.flashlab_posts add column if not exists "likes" integer default 0;
alter table public.flashlab_posts add column if not exists "created" timestamp with time zone default now();
alter table public.flashlab_posts enable row level security;
create table if not exists public.flashlab_post_likes (
  "uid" uuid not null,
  "post" bigint not null
);
alter table public.flashlab_post_likes add column if not exists "uid" uuid;
alter table public.flashlab_post_likes add column if not exists "post" bigint;
alter table public.flashlab_post_likes enable row level security;
create table if not exists public.flashlab_comments (
  "id" bigint default nextval('flashlab_comments_id_seq'::regclass) not null,
  "post" bigint not null,
  "uid" uuid not null,
  "nick" text,
  "text" text not null,
  "created" timestamp with time zone default now() not null
);
alter table public.flashlab_comments add column if not exists "id" bigint default nextval('flashlab_comments_id_seq'::regclass);
alter table public.flashlab_comments add column if not exists "post" bigint;
alter table public.flashlab_comments add column if not exists "uid" uuid;
alter table public.flashlab_comments add column if not exists "nick" text;
alter table public.flashlab_comments add column if not exists "text" text;
alter table public.flashlab_comments add column if not exists "created" timestamp with time zone default now();
alter table public.flashlab_comments enable row level security;
create table if not exists public.flashlab_records (
  "id" bigint default nextval('flashlab_records_id_seq'::regclass) not null,
  "uid" uuid not null,
  "nick" text,
  "kind" text not null,
  "score" integer not null,
  "meta" text,
  "created" timestamp with time zone default now() not null
);
alter table public.flashlab_records add column if not exists "id" bigint default nextval('flashlab_records_id_seq'::regclass);
alter table public.flashlab_records add column if not exists "uid" uuid;
alter table public.flashlab_records add column if not exists "nick" text;
alter table public.flashlab_records add column if not exists "kind" text;
alter table public.flashlab_records add column if not exists "score" integer;
alter table public.flashlab_records add column if not exists "meta" text;
alter table public.flashlab_records add column if not exists "created" timestamp with time zone default now();
alter table public.flashlab_records enable row level security;
create table if not exists public.techshop_scores (
  "user_id" uuid not null,
  "nickname" text default 'Мастер'::text not null,
  "money" bigint default 0 not null,
  "rep" integer default 0 not null,
  "jobs" integer default 0 not null,
  "year" integer default 1995 not null,
  "stage" integer default 0 not null,
  "updated_at" timestamp with time zone default now() not null
);
alter table public.techshop_scores add column if not exists "user_id" uuid;
alter table public.techshop_scores add column if not exists "nickname" text default 'Мастер'::text;
alter table public.techshop_scores add column if not exists "money" bigint default 0;
alter table public.techshop_scores add column if not exists "rep" integer default 0;
alter table public.techshop_scores add column if not exists "jobs" integer default 0;
alter table public.techshop_scores add column if not exists "year" integer default 1995;
alter table public.techshop_scores add column if not exists "stage" integer default 0;
alter table public.techshop_scores add column if not exists "updated_at" timestamp with time zone default now();
alter table public.techshop_scores enable row level security;
alter sequence public.flashlab_auction_id_seq owned by flashlab_auction.id;
alter sequence public.flashlab_comments_id_seq owned by flashlab_comments.id;
alter sequence public.flashlab_games_id_seq owned by flashlab_games.id;
alter sequence public.flashlab_gchat_id_seq owned by flashlab_gchat.id;
alter sequence public.flashlab_gifts_all_id_seq owned by flashlab_gifts_all.id;
alter sequence public.flashlab_guestbook_id_seq owned by flashlab_guestbook.id;
alter sequence public.flashlab_news_id_seq owned by flashlab_news.id;
alter sequence public.flashlab_posts_id_seq owned by flashlab_posts.id;
alter sequence public.flashlab_rduel_id_seq owned by flashlab_rduel.id;
alter sequence public.flashlab_records_id_seq owned by flashlab_records.id;
alter sequence public.flashlab_reports_id_seq owned by flashlab_reports.id;
alter sequence public.flashlab_save_hist_id_seq owned by flashlab_save_hist.id;
alter sequence public.flashlab_trades_id_seq owned by flashlab_trades.id;

do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_admins_pkey' and conrelid = 'flashlab_admins'::regclass) then alter table flashlab_admins add constraint "flashlab_admins_pkey" PRIMARY KEY (uid); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_auction_pkey' and conrelid = 'flashlab_auction'::regclass) then alter table flashlab_auction add constraint "flashlab_auction_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_bans_pkey' and conrelid = 'flashlab_bans'::regclass) then alter table flashlab_bans add constraint "flashlab_bans_pkey" PRIMARY KEY (uid); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_chat_pkey' and conrelid = 'flashlab_chat'::regclass) then alter table flashlab_chat add constraint "flashlab_chat_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_clan_members_pkey' and conrelid = 'flashlab_clan_members'::regclass) then alter table flashlab_clan_members add constraint "flashlab_clan_members_pkey" PRIMARY KEY (uid); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_clans_pkey' and conrelid = 'flashlab_clans'::regclass) then alter table flashlab_clans add constraint "flashlab_clans_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_comments_pkey' and conrelid = 'flashlab_comments'::regclass) then alter table flashlab_comments add constraint "flashlab_comments_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_coop_pkey' and conrelid = 'flashlab_coop'::regclass) then alter table flashlab_coop add constraint "flashlab_coop_pkey" PRIMARY KEY (code); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_daily_pkey' and conrelid = 'flashlab_daily'::regclass) then alter table flashlab_daily add constraint "flashlab_daily_pkey" PRIMARY KEY (day, uid); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_dm_pkey' and conrelid = 'flashlab_dm'::regclass) then alter table flashlab_dm add constraint "flashlab_dm_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_duels_pkey' and conrelid = 'flashlab_duels'::regclass) then alter table flashlab_duels add constraint "flashlab_duels_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_friends_pkey' and conrelid = 'flashlab_friends'::regclass) then alter table flashlab_friends add constraint "flashlab_friends_pkey" PRIMARY KEY (a, b); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_games_pkey' and conrelid = 'flashlab_games'::regclass) then alter table flashlab_games add constraint "flashlab_games_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gchat_pkey' and conrelid = 'flashlab_gchat'::regclass) then alter table flashlab_gchat add constraint "flashlab_gchat_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gift_claims_pkey' and conrelid = 'flashlab_gift_claims'::regclass) then alter table flashlab_gift_claims add constraint "flashlab_gift_claims_pkey" PRIMARY KEY (uid, gift); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gifts_pkey' and conrelid = 'flashlab_gifts'::regclass) then alter table flashlab_gifts add constraint "flashlab_gifts_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gifts_all_pkey' and conrelid = 'flashlab_gifts_all'::regclass) then alter table flashlab_gifts_all add constraint "flashlab_gifts_all_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_guestbook_pkey' and conrelid = 'flashlab_guestbook'::regclass) then alter table flashlab_guestbook add constraint "flashlab_guestbook_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_leaders_pkey' and conrelid = 'flashlab_leaders'::regclass) then alter table flashlab_leaders add constraint "flashlab_leaders_pkey" PRIMARY KEY (uid); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_league_pkey' and conrelid = 'flashlab_league'::regclass) then alter table flashlab_league add constraint "flashlab_league_pkey" PRIMARY KEY (uid, season); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_market_pkey' and conrelid = 'flashlab_market'::regclass) then alter table flashlab_market add constraint "flashlab_market_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_news_pkey' and conrelid = 'flashlab_news'::regclass) then alter table flashlab_news add constraint "flashlab_news_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_post_likes_pkey' and conrelid = 'flashlab_post_likes'::regclass) then alter table flashlab_post_likes add constraint "flashlab_post_likes_pkey" PRIMARY KEY (uid, post); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_posts_pkey' and conrelid = 'flashlab_posts'::regclass) then alter table flashlab_posts add constraint "flashlab_posts_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_profiles_pkey' and conrelid = 'flashlab_profiles'::regclass) then alter table flashlab_profiles add constraint "flashlab_profiles_pkey" PRIMARY KEY (uid); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_rduel_pkey' and conrelid = 'flashlab_rduel'::regclass) then alter table flashlab_rduel add constraint "flashlab_rduel_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_records_pkey' and conrelid = 'flashlab_records'::regclass) then alter table flashlab_records add constraint "flashlab_records_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_reports_pkey' and conrelid = 'flashlab_reports'::regclass) then alter table flashlab_reports add constraint "flashlab_reports_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_save_hist_pkey' and conrelid = 'flashlab_save_hist'::regclass) then alter table flashlab_save_hist add constraint "flashlab_save_hist_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_saves_pkey' and conrelid = 'flashlab_saves'::regclass) then alter table flashlab_saves add constraint "flashlab_saves_pkey" PRIMARY KEY (uid); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_slots_pkey' and conrelid = 'flashlab_slots'::regclass) then alter table flashlab_slots add constraint "flashlab_slots_pkey" PRIMARY KEY (uid, slot); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_trades_pkey' and conrelid = 'flashlab_trades'::regclass) then alter table flashlab_trades add constraint "flashlab_trades_pkey" PRIMARY KEY (id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'techshop_scores_pkey' and conrelid = 'techshop_scores'::regclass) then alter table techshop_scores add constraint "techshop_scores_pkey" PRIMARY KEY (user_id); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_clans_name_key' and conrelid = 'flashlab_clans'::regclass) then alter table flashlab_clans add constraint "flashlab_clans_name_key" UNIQUE (name); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_auction_seller_nick_check' and conrelid = 'flashlab_auction'::regclass) then alter table flashlab_auction add constraint "flashlab_auction_seller_nick_check" CHECK ((length(seller_nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_auction_start_price_check' and conrelid = 'flashlab_auction'::regclass) then alter table flashlab_auction add constraint "flashlab_auction_start_price_check" CHECK (((start_price >= 1) AND (start_price <= 100000000))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_auction_state_check' and conrelid = 'flashlab_auction'::regclass) then alter table flashlab_auction add constraint "flashlab_auction_state_check" CHECK ((state = ANY (ARRAY['open'::text, 'done'::text, 'cancel'::text]))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_chat_nick_check' and conrelid = 'flashlab_chat'::regclass) then alter table flashlab_chat add constraint "flashlab_chat_nick_check" CHECK ((length(nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_chat_text_check' and conrelid = 'flashlab_chat'::regclass) then alter table flashlab_chat add constraint "flashlab_chat_text_check" CHECK (((length(text) >= 1) AND (length(text) <= 200))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_clan_members_nick_check' and conrelid = 'flashlab_clan_members'::regclass) then alter table flashlab_clan_members add constraint "flashlab_clan_members_nick_check" CHECK ((length(nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_clans_descr_check' and conrelid = 'flashlab_clans'::regclass) then alter table flashlab_clans add constraint "flashlab_clans_descr_check" CHECK ((length(descr) <= 120)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_clans_name_check' and conrelid = 'flashlab_clans'::regclass) then alter table flashlab_clans add constraint "flashlab_clans_name_check" CHECK (((length(name) >= 3) AND (length(name) <= 24))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_clans_tag_check' and conrelid = 'flashlab_clans'::regclass) then alter table flashlab_clans add constraint "flashlab_clans_tag_check" CHECK (((length(tag) >= 2) AND (length(tag) <= 5))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_comments_nick_check' and conrelid = 'flashlab_comments'::regclass) then alter table flashlab_comments add constraint "flashlab_comments_nick_check" CHECK ((length(nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_comments_text_check' and conrelid = 'flashlab_comments'::regclass) then alter table flashlab_comments add constraint "flashlab_comments_text_check" CHECK (((length(text) >= 1) AND (length(text) <= 300))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_coop_code_check' and conrelid = 'flashlab_coop'::regclass) then alter table flashlab_coop add constraint "flashlab_coop_code_check" CHECK ((length(code) = 6)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_coop_guest_nick_check' and conrelid = 'flashlab_coop'::regclass) then alter table flashlab_coop add constraint "flashlab_coop_guest_nick_check" CHECK ((length(guest_nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_coop_guest_state_check' and conrelid = 'flashlab_coop'::regclass) then alter table flashlab_coop add constraint "flashlab_coop_guest_state_check" CHECK ((length(guest_state) <= 200)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_coop_host_nick_check' and conrelid = 'flashlab_coop'::regclass) then alter table flashlab_coop add constraint "flashlab_coop_host_nick_check" CHECK ((length(host_nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_coop_host_state_check' and conrelid = 'flashlab_coop'::regclass) then alter table flashlab_coop add constraint "flashlab_coop_host_state_check" CHECK ((length(host_state) <= 200)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_coop_queue_check' and conrelid = 'flashlab_coop'::regclass) then alter table flashlab_coop add constraint "flashlab_coop_queue_check" CHECK ((length(queue) < 20000)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_daily_day_check' and conrelid = 'flashlab_daily'::regclass) then alter table flashlab_daily add constraint "flashlab_daily_day_check" CHECK ((length(day) <= 10)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_daily_ms_check' and conrelid = 'flashlab_daily'::regclass) then alter table flashlab_daily add constraint "flashlab_daily_ms_check" CHECK (((ms >= 5000) AND (ms <= 3600000))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_daily_nick_check' and conrelid = 'flashlab_daily'::regclass) then alter table flashlab_daily add constraint "flashlab_daily_nick_check" CHECK ((length(nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_dm_text_check' and conrelid = 'flashlab_dm'::regclass) then alter table flashlab_dm add constraint "flashlab_dm_text_check" CHECK (((length(text) >= 1) AND (length(text) <= 300))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_duels_a_nick_check' and conrelid = 'flashlab_duels'::regclass) then alter table flashlab_duels add constraint "flashlab_duels_a_nick_check" CHECK ((length(a_nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_duels_b_nick_check' and conrelid = 'flashlab_duels'::regclass) then alter table flashlab_duels add constraint "flashlab_duels_b_nick_check" CHECK ((length(b_nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_friends_check' and conrelid = 'flashlab_friends'::regclass) then alter table flashlab_friends add constraint "flashlab_friends_check" CHECK ((a <> b)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_friends_status_check' and conrelid = 'flashlab_friends'::regclass) then alter table flashlab_friends add constraint "flashlab_friends_status_check" CHECK ((status = ANY (ARRAY['pending'::text, 'ok'::text]))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gchat_nick_check' and conrelid = 'flashlab_gchat'::regclass) then alter table flashlab_gchat add constraint "flashlab_gchat_nick_check" CHECK ((length(nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gchat_text_check' and conrelid = 'flashlab_gchat'::regclass) then alter table flashlab_gchat add constraint "flashlab_gchat_text_check" CHECK (((length(text) >= 1) AND (length(text) <= 300))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gifts_kind_check' and conrelid = 'flashlab_gifts'::regclass) then alter table flashlab_gifts add constraint "flashlab_gifts_kind_check" CHECK ((kind = ANY (ARRAY['money'::text, 'part'::text]))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gifts_note_check' and conrelid = 'flashlab_gifts'::regclass) then alter table flashlab_gifts add constraint "flashlab_gifts_note_check" CHECK ((length(note) <= 100)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gifts_qty_check' and conrelid = 'flashlab_gifts'::regclass) then alter table flashlab_gifts add constraint "flashlab_gifts_qty_check" CHECK (((qty >= 1) AND (qty <= 100000))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gifts_sender_nick_check' and conrelid = 'flashlab_gifts'::regclass) then alter table flashlab_gifts add constraint "flashlab_gifts_sender_nick_check" CHECK ((length(sender_nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gifts_what_check' and conrelid = 'flashlab_gifts'::regclass) then alter table flashlab_gifts add constraint "flashlab_gifts_what_check" CHECK ((length(what) <= 24)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gifts_all_money_check' and conrelid = 'flashlab_gifts_all'::regclass) then alter table flashlab_gifts_all add constraint "flashlab_gifts_all_money_check" CHECK (((money >= 0) AND (money <= 1000000))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gifts_all_title_check' and conrelid = 'flashlab_gifts_all'::regclass) then alter table flashlab_gifts_all add constraint "flashlab_gifts_all_title_check" CHECK ((length(title) <= 80)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_guestbook_nick_check' and conrelid = 'flashlab_guestbook'::regclass) then alter table flashlab_guestbook add constraint "flashlab_guestbook_nick_check" CHECK ((length(nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_guestbook_text_check' and conrelid = 'flashlab_guestbook'::regclass) then alter table flashlab_guestbook add constraint "flashlab_guestbook_text_check" CHECK ((length(text) <= 200)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_leaders_nick_check' and conrelid = 'flashlab_leaders'::regclass) then alter table flashlab_leaders add constraint "flashlab_leaders_nick_check" CHECK ((length(nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_league_nick_check' and conrelid = 'flashlab_league'::regclass) then alter table flashlab_league add constraint "flashlab_league_nick_check" CHECK ((length(nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_league_pts_check' and conrelid = 'flashlab_league'::regclass) then alter table flashlab_league add constraint "flashlab_league_pts_check" CHECK (((pts >= 0) AND (pts <= 1000000))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_market_buyer_nick_check' and conrelid = 'flashlab_market'::regclass) then alter table flashlab_market add constraint "flashlab_market_buyer_nick_check" CHECK ((length(buyer_nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_market_dev_check' and conrelid = 'flashlab_market'::regclass) then alter table flashlab_market add constraint "flashlab_market_dev_check" CHECK ((length(dev) < 4000)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_market_model_check' and conrelid = 'flashlab_market'::regclass) then alter table flashlab_market add constraint "flashlab_market_model_check" CHECK ((length(model) <= 24)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_market_nick_check' and conrelid = 'flashlab_market'::regclass) then alter table flashlab_market add constraint "flashlab_market_nick_check" CHECK ((length(nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_market_price_check' and conrelid = 'flashlab_market'::regclass) then alter table flashlab_market add constraint "flashlab_market_price_check" CHECK (((price >= 10) AND (price <= 1000000))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_news_body_check' and conrelid = 'flashlab_news'::regclass) then alter table flashlab_news add constraint "flashlab_news_body_check" CHECK ((length(body) <= 2000)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_news_title_check' and conrelid = 'flashlab_news'::regclass) then alter table flashlab_news add constraint "flashlab_news_title_check" CHECK ((length(title) <= 120)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_posts_nick_check' and conrelid = 'flashlab_posts'::regclass) then alter table flashlab_posts add constraint "flashlab_posts_nick_check" CHECK ((length(nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_posts_pic_check' and conrelid = 'flashlab_posts'::regclass) then alter table flashlab_posts add constraint "flashlab_posts_pic_check" CHECK ((length(pic) <= 120)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_posts_text_check' and conrelid = 'flashlab_posts'::regclass) then alter table flashlab_posts add constraint "flashlab_posts_text_check" CHECK ((length(text) <= 500)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_profiles_clan_check' and conrelid = 'flashlab_profiles'::regclass) then alter table flashlab_profiles add constraint "flashlab_profiles_clan_check" CHECK ((length(clan) <= 24)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_profiles_frame_check' and conrelid = 'flashlab_profiles'::regclass) then alter table flashlab_profiles add constraint "flashlab_profiles_frame_check" CHECK ((length(frame) <= 20)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_profiles_nick_check' and conrelid = 'flashlab_profiles'::regclass) then alter table flashlab_profiles add constraint "flashlab_profiles_nick_check" CHECK ((length(nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_profiles_title_check' and conrelid = 'flashlab_profiles'::regclass) then alter table flashlab_profiles add constraint "flashlab_profiles_title_check" CHECK ((length(title) <= 40)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_rduel_kind_check' and conrelid = 'flashlab_rduel'::regclass) then alter table flashlab_rduel add constraint "flashlab_rduel_kind_check" CHECK ((length(kind) < 20)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_records_kind_check' and conrelid = 'flashlab_records'::regclass) then alter table flashlab_records add constraint "flashlab_records_kind_check" CHECK ((kind = ANY (ARRAY['speedrun'::text, 'quiz'::text, 'race'::text, 'runner'::text, 'td'::text, 'match3'::text]))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_records_meta_check' and conrelid = 'flashlab_records'::regclass) then alter table flashlab_records add constraint "flashlab_records_meta_check" CHECK ((length(meta) <= 60)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_records_nick_check' and conrelid = 'flashlab_records'::regclass) then alter table flashlab_records add constraint "flashlab_records_nick_check" CHECK ((length(nick) <= 16)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_records_score_check' and conrelid = 'flashlab_records'::regclass) then alter table flashlab_records add constraint "flashlab_records_score_check" CHECK (((score >= 0) AND (score <= 100000000))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_reports_reason_check' and conrelid = 'flashlab_reports'::regclass) then alter table flashlab_reports add constraint "flashlab_reports_reason_check" CHECK ((length(reason) <= 200)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_slots_data_check' and conrelid = 'flashlab_slots'::regclass) then alter table flashlab_slots add constraint "flashlab_slots_data_check" CHECK ((length(data) < 3000000)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_slots_slot_check' and conrelid = 'flashlab_slots'::regclass) then alter table flashlab_slots add constraint "flashlab_slots_slot_check" CHECK (((slot >= 0) AND (slot <= 4))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_trades_give_check' and conrelid = 'flashlab_trades'::regclass) then alter table flashlab_trades add constraint "flashlab_trades_give_check" CHECK ((length(give) < 20)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_trades_want_check' and conrelid = 'flashlab_trades'::regclass) then alter table flashlab_trades add constraint "flashlab_trades_want_check" CHECK ((length(want) < 20)); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'techshop_scores_nickname_check' and conrelid = 'techshop_scores'::regclass) then alter table techshop_scores add constraint "techshop_scores_nickname_check" CHECK (((char_length(nickname) >= 2) AND (char_length(nickname) <= 24))); end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_admins_uid_fkey' and conrelid = 'flashlab_admins'::regclass) then alter table flashlab_admins add constraint "flashlab_admins_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_auction_seller_fkey' and conrelid = 'flashlab_auction'::regclass) then alter table flashlab_auction add constraint "flashlab_auction_seller_fkey" FOREIGN KEY (seller) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_bans_uid_fkey' and conrelid = 'flashlab_bans'::regclass) then alter table flashlab_bans add constraint "flashlab_bans_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_chat_uid_fkey' and conrelid = 'flashlab_chat'::regclass) then alter table flashlab_chat add constraint "flashlab_chat_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_clan_members_clan_fkey' and conrelid = 'flashlab_clan_members'::regclass) then alter table flashlab_clan_members add constraint "flashlab_clan_members_clan_fkey" FOREIGN KEY (clan) REFERENCES flashlab_clans(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_clan_members_uid_fkey' and conrelid = 'flashlab_clan_members'::regclass) then alter table flashlab_clan_members add constraint "flashlab_clan_members_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_clans_owner_fkey' and conrelid = 'flashlab_clans'::regclass) then alter table flashlab_clans add constraint "flashlab_clans_owner_fkey" FOREIGN KEY (owner) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_comments_post_fkey' and conrelid = 'flashlab_comments'::regclass) then alter table flashlab_comments add constraint "flashlab_comments_post_fkey" FOREIGN KEY (post) REFERENCES flashlab_posts(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_comments_uid_fkey' and conrelid = 'flashlab_comments'::regclass) then alter table flashlab_comments add constraint "flashlab_comments_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_coop_guest_fkey' and conrelid = 'flashlab_coop'::regclass) then alter table flashlab_coop add constraint "flashlab_coop_guest_fkey" FOREIGN KEY (guest) REFERENCES auth.users(id) ON DELETE SET NULL; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_coop_host_fkey' and conrelid = 'flashlab_coop'::regclass) then alter table flashlab_coop add constraint "flashlab_coop_host_fkey" FOREIGN KEY (host) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_daily_uid_fkey' and conrelid = 'flashlab_daily'::regclass) then alter table flashlab_daily add constraint "flashlab_daily_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_dm_receiver_fkey' and conrelid = 'flashlab_dm'::regclass) then alter table flashlab_dm add constraint "flashlab_dm_receiver_fkey" FOREIGN KEY (receiver) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_dm_sender_fkey' and conrelid = 'flashlab_dm'::regclass) then alter table flashlab_dm add constraint "flashlab_dm_sender_fkey" FOREIGN KEY (sender) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_duels_a_fkey' and conrelid = 'flashlab_duels'::regclass) then alter table flashlab_duels add constraint "flashlab_duels_a_fkey" FOREIGN KEY (a) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_duels_b_fkey' and conrelid = 'flashlab_duels'::regclass) then alter table flashlab_duels add constraint "flashlab_duels_b_fkey" FOREIGN KEY (b) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_friends_a_fkey' and conrelid = 'flashlab_friends'::regclass) then alter table flashlab_friends add constraint "flashlab_friends_a_fkey" FOREIGN KEY (a) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_friends_b_fkey' and conrelid = 'flashlab_friends'::regclass) then alter table flashlab_friends add constraint "flashlab_friends_b_fkey" FOREIGN KEY (b) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gchat_uid_fkey' and conrelid = 'flashlab_gchat'::regclass) then alter table flashlab_gchat add constraint "flashlab_gchat_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gift_claims_gift_fkey' and conrelid = 'flashlab_gift_claims'::regclass) then alter table flashlab_gift_claims add constraint "flashlab_gift_claims_gift_fkey" FOREIGN KEY (gift) REFERENCES flashlab_gifts_all(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gift_claims_uid_fkey' and conrelid = 'flashlab_gift_claims'::regclass) then alter table flashlab_gift_claims add constraint "flashlab_gift_claims_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gifts_receiver_fkey' and conrelid = 'flashlab_gifts'::regclass) then alter table flashlab_gifts add constraint "flashlab_gifts_receiver_fkey" FOREIGN KEY (receiver) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_gifts_sender_fkey' and conrelid = 'flashlab_gifts'::regclass) then alter table flashlab_gifts add constraint "flashlab_gifts_sender_fkey" FOREIGN KEY (sender) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_leaders_uid_fkey' and conrelid = 'flashlab_leaders'::regclass) then alter table flashlab_leaders add constraint "flashlab_leaders_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_market_buyer_fkey' and conrelid = 'flashlab_market'::regclass) then alter table flashlab_market add constraint "flashlab_market_buyer_fkey" FOREIGN KEY (buyer) REFERENCES auth.users(id) ON DELETE SET NULL; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_market_seller_fkey' and conrelid = 'flashlab_market'::regclass) then alter table flashlab_market add constraint "flashlab_market_seller_fkey" FOREIGN KEY (seller) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_post_likes_post_fkey' and conrelid = 'flashlab_post_likes'::regclass) then alter table flashlab_post_likes add constraint "flashlab_post_likes_post_fkey" FOREIGN KEY (post) REFERENCES flashlab_posts(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_post_likes_uid_fkey' and conrelid = 'flashlab_post_likes'::regclass) then alter table flashlab_post_likes add constraint "flashlab_post_likes_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_posts_uid_fkey' and conrelid = 'flashlab_posts'::regclass) then alter table flashlab_posts add constraint "flashlab_posts_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_profiles_uid_fkey' and conrelid = 'flashlab_profiles'::regclass) then alter table flashlab_profiles add constraint "flashlab_profiles_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_records_uid_fkey' and conrelid = 'flashlab_records'::regclass) then alter table flashlab_records add constraint "flashlab_records_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_reports_uid_fkey' and conrelid = 'flashlab_reports'::regclass) then alter table flashlab_reports add constraint "flashlab_reports_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_save_hist_uid_fkey' and conrelid = 'flashlab_save_hist'::regclass) then alter table flashlab_save_hist add constraint "flashlab_save_hist_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_saves_uid_fkey' and conrelid = 'flashlab_saves'::regclass) then alter table flashlab_saves add constraint "flashlab_saves_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'flashlab_slots_uid_fkey' and conrelid = 'flashlab_slots'::regclass) then alter table flashlab_slots add constraint "flashlab_slots_uid_fkey" FOREIGN KEY (uid) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
do $$ begin if not exists (select 1 from pg_constraint where conname = 'techshop_scores_user_id_fkey' and conrelid = 'techshop_scores'::regclass) then alter table techshop_scores add constraint "techshop_scores_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE; end if; end $$;
create index if not exists flashlab_chat_room ON public.flashlab_chat USING btree (room, id DESC);
create index if not exists flashlab_chat_uid_time ON public.flashlab_chat USING btree (uid, created_at DESC);
create index if not exists flashlab_dm_pair ON public.flashlab_dm USING btree (sender, receiver, id DESC);
create index if not exists flashlab_dm_recv ON public.flashlab_dm USING btree (receiver, id DESC);
create index if not exists flashlab_gchat_t ON public.flashlab_gchat USING btree (created DESC);
create index if not exists flashlab_leaders_earned ON public.flashlab_leaders USING btree (earned DESC);
create index if not exists flashlab_leaders_flashes ON public.flashlab_leaders USING btree (flashes DESC);
create index if not exists flashlab_leaders_lvl ON public.flashlab_leaders USING btree (lvl DESC);
create index if not exists flashlab_leaders_reb ON public.flashlab_leaders USING btree (reb DESC);
create index if not exists flashlab_leaders_week ON public.flashlab_leaders USING btree (week, wscore DESC);
create index if not exists flashlab_market_open ON public.flashlab_market USING btree (created_at DESC) WHERE (buyer IS NULL);
create index if not exists flashlab_market_seller ON public.flashlab_market USING btree (seller);
create index if not exists flashlab_posts_t ON public.flashlab_posts USING btree (created DESC);
create index if not exists flashlab_profiles_nick ON public.flashlab_profiles USING btree (lower(nick));
create index if not exists flashlab_records_k ON public.flashlab_records USING btree (kind, score);
create index if not exists flashlab_save_hist_uid ON public.flashlab_save_hist USING btree (uid, ts DESC);

CREATE OR REPLACE FUNCTION public.flashlab_auction_bid(a bigint, amount integer, nick text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r public.flashlab_auction;
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  select * into r from public.flashlab_auction where id = a for update;
  if r.id is null or r.state <> 'open' or r.ends < now() then raise exception 'лот закрыт'; end if;
  if r.seller = auth.uid() then raise exception 'свой лот'; end if;
  if amount < greatest(r.start_price, coalesce(r.bid,0) + greatest(1, coalesce(r.bid,0)/20)) then raise exception 'ставка мала'; end if;
  update public.flashlab_auction set bid = amount, bidder = auth.uid(), bidder_nick = left(nick,16) where id = a;
  return amount;
end $function$;
revoke all on function public.flashlab_auction_bid(a bigint, amount integer, nick text) from public, anon, authenticated;
grant execute on function public.flashlab_auction_bid(a bigint, amount integer, nick text) to public, anon, authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_buy(item bigint, bnick text)
 RETURNS flashlab_market
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r public.flashlab_market;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  update public.flashlab_market
     set buyer = auth.uid(), buyer_nick = left(coalesce(bnick, 'игрок'), 16), sold_at = now()
   where id = item and buyer is null and seller <> auth.uid()
  returning * into r;
  if r.id is null then raise exception 'already_sold'; end if;
  return r;
end $function$;
revoke all on function public.flashlab_buy(item bigint, bnick text) from public, anon, authenticated;
grant execute on function public.flashlab_buy(item bigint, bnick text) to authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_chat_recent()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (select 1 from public.flashlab_chat c where c.uid = auth.uid() and c.created_at > now() - interval '3 seconds');
$function$;
revoke all on function public.flashlab_chat_recent() from public, anon, authenticated;
grant execute on function public.flashlab_chat_recent() to public, anon, authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_claim_all(g bigint)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare m int;
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  select money into m from public.flashlab_gifts_all where id = g and (until is null or until > now());
  if m is null then raise exception 'нет подарка'; end if;
  insert into public.flashlab_gift_claims(uid, gift) values (auth.uid(), g);
  return m;
exception when unique_violation then raise exception 'уже получен';
end $function$;
revoke all on function public.flashlab_claim_all(g bigint) from public, anon, authenticated;
grant execute on function public.flashlab_claim_all(g bigint) to public, anon, authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_clan_top()
 RETURNS TABLE(id bigint, name text, tag text, members bigint, score numeric)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select c.id, c.name, c.tag, count(m.uid), coalesce(sum(m.score), 0) from public.flashlab_clans c left join public.flashlab_clan_members m on m.clan = c.id
  group by c.id order by 5 desc limit 50;
$function$;
revoke all on function public.flashlab_clan_top() from public, anon, authenticated;
grant execute on function public.flashlab_clan_top() to public, anon, authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_clan_war(s integer)
 RETURNS TABLE(id bigint, name text, tag text, pts bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select c.id, c.name, c.tag, coalesce(sum(l.pts),0)::bigint from public.flashlab_clans c
  join public.flashlab_clan_members m on m.clan = c.id left join public.flashlab_league l on l.uid = m.uid and l.season = s
  group by c.id, c.name, c.tag order by 4 desc limit 20 $function$;
revoke all on function public.flashlab_clan_war(s integer) from public, anon, authenticated;
grant execute on function public.flashlab_clan_war(s integer) to public, anon, authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_collect()
 RETURNS SETOF flashlab_market
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  return query delete from public.flashlab_market where seller = auth.uid() and buyer is not null returning *;
end $function$;
revoke all on function public.flashlab_collect() from public, anon, authenticated;
grant execute on function public.flashlab_collect() to authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_coop_join(c text, nick text)
 RETURNS flashlab_coop
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r public.flashlab_coop;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  update public.flashlab_coop set guest = auth.uid(), guest_nick = left(coalesce(nick,'игрок'),16), updated_at = now()
   where code = upper(c) and (guest is null or guest = auth.uid()) and host <> auth.uid() returning * into r;
  if r.code is null then raise exception 'no_room'; end if;
  return r;
end $function$;
revoke all on function public.flashlab_coop_join(c text, nick text) from public, anon, authenticated;
grant execute on function public.flashlab_coop_join(c text, nick text) to authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_daily_submit(d text, t integer, nick text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare best int;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if t < 5000 or t > 3600000 then raise exception 'bad_time'; end if;
  insert into public.flashlab_daily (day, uid, nick, ms) values (d, auth.uid(), left(coalesce(nick,'игрок'),16), t)
  on conflict (day, uid) do update set ms = least(public.flashlab_daily.ms, excluded.ms), nick = excluded.nick;
  select ms into best from public.flashlab_daily where day = d and uid = auth.uid();
  return best;
end $function$;
revoke all on function public.flashlab_daily_submit(d text, t integer, nick text) from public, anon, authenticated;
grant execute on function public.flashlab_daily_submit(d text, t integer, nick text) to authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_duel_join(duel bigint, nick text)
 RETURNS flashlab_duels
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r public.flashlab_duels;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  update public.flashlab_duels set b = auth.uid(), b_nick = left(coalesce(nick, 'игрок'), 16)
   where id = duel and b is null and a <> auth.uid() returning * into r;
  if r.id is null then raise exception 'taken'; end if;
  return r;
end $function$;
revoke all on function public.flashlab_duel_join(duel bigint, nick text) from public, anon, authenticated;
grant execute on function public.flashlab_duel_join(duel bigint, nick text) to authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_duel_time(duel bigint, ms integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if ms < 3000 or ms > 600000 then raise exception 'bad_time'; end if;
  update public.flashlab_duels set a_ms = ms where id = duel and a = auth.uid() and a_ms is null;
  update public.flashlab_duels set b_ms = ms where id = duel and b = auth.uid() and b_ms is null;
end $function$;
revoke all on function public.flashlab_duel_time(duel bigint, ms integer) from public, anon, authenticated;
grant execute on function public.flashlab_duel_time(duel bigint, ms integer) to authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_friend_accept(other uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  update public.flashlab_friends set status = 'ok' where a = other and b = auth.uid();
end $function$;
revoke all on function public.flashlab_friend_accept(other uuid) from public, anon, authenticated;
grant execute on function public.flashlab_friend_accept(other uuid) to authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_game_join(gid bigint)
 RETURNS SETOF flashlab_games
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  update public.flashlab_games set b = auth.uid(), updated_at = now() where id = gid and b is null and a <> auth.uid();
  return query select * from public.flashlab_games where id = gid and (a = auth.uid() or b = auth.uid());
end $function$;
revoke all on function public.flashlab_game_join(gid bigint) from public, anon, authenticated;
grant execute on function public.flashlab_game_join(gid bigint) to anon, authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_gift_claim()
 RETURNS SETOF flashlab_gifts
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  return query update public.flashlab_gifts set claimed = true where receiver = auth.uid() and claimed = false returning *;
end $function$;
revoke all on function public.flashlab_gift_claim() from public, anon, authenticated;
grant execute on function public.flashlab_gift_claim() to authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_is_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists(select 1 from public.flashlab_admins where uid = auth.uid())
$function$;
revoke all on function public.flashlab_is_admin() from public, anon, authenticated;
grant execute on function public.flashlab_is_admin() to public, anon, authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_is_friend(x uuid, y uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (select 1 from public.flashlab_friends f where f.status = 'ok' and ((f.a = x and f.b = y) or (f.a = y and f.b = x)));
$function$;
revoke all on function public.flashlab_is_friend(x uuid, y uuid) from public, anon, authenticated;
grant execute on function public.flashlab_is_friend(x uuid, y uuid) to public, anon, authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_leaders_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  new.hidden := exists(select 1 from public.flashlab_bans where uid = new.uid)
    or coalesce(new.lvl,0) > 2000 or coalesce(new.earned,0) > 50000000000 or coalesce(new.flashes,0) > 5000000 or coalesce(new.reb,0) > 500;
  return new;
end $function$;
revoke all on function public.flashlab_leaders_guard() from public, anon, authenticated;
grant execute on function public.flashlab_leaders_guard() to public, anon, authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_like(p bigint)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare n int;
begin
  if auth.uid() is null then raise exception 'auth'; end if;
  insert into public.flashlab_post_likes(uid, post) values (auth.uid(), p) on conflict do nothing;
  if found then update public.flashlab_posts set likes = likes + 1 where id = p; end if;
  select likes into n from public.flashlab_posts where id = p; return n;
end $function$;
revoke all on function public.flashlab_like(p bigint) from public, anon, authenticated;
grant execute on function public.flashlab_like(p bigint) to public, anon, authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_rduel_finish(did bigint)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare w uuid; begin
  update public.flashlab_rduel set winner = auth.uid() where id = did and winner is null and b is not null and (a = auth.uid() or b = auth.uid()) returning winner into w;
  return w is not null; end $function$;
revoke all on function public.flashlab_rduel_finish(did bigint) from public, anon, authenticated;
grant execute on function public.flashlab_rduel_finish(did bigint) to anon, authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_rduel_join()
 RETURNS SETOF flashlab_rduel
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare d bigint; begin
  select id into d from public.flashlab_rduel where b is null and a <> auth.uid() and winner is null and created_at > now() - interval '10 minutes' order by id limit 1 for update skip locked;
  if d is null then return; end if;
  update public.flashlab_rduel set b = auth.uid() where id = d; return query select * from public.flashlab_rduel where id = d; end $function$;
revoke all on function public.flashlab_rduel_join() from public, anon, authenticated;
grant execute on function public.flashlab_rduel_join() to anon, authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_room_ok(r text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select r = 'global' or exists (select 1 from public.flashlab_clan_members m where m.uid = auth.uid() and r = 'clan:' || m.clan);
$function$;
revoke all on function public.flashlab_room_ok(r text) from public, anon, authenticated;
grant execute on function public.flashlab_room_ok(r text) to public, anon, authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_save_hist_trg()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if old.data is distinct from new.data and coalesce(old.ts,0) <> coalesce(new.ts,0) then
    insert into public.flashlab_save_hist(uid, data, ts) values (old.uid, old.data, old.ts);
    delete from public.flashlab_save_hist h where h.uid = old.uid and h.id not in
      (select id from public.flashlab_save_hist where uid = old.uid order by ts desc nulls last, id desc limit 5);
  end if;
  return new;
end $function$;
revoke all on function public.flashlab_save_hist_trg() from public, anon, authenticated;
grant execute on function public.flashlab_save_hist_trg() to public, anon, authenticated;
CREATE OR REPLACE FUNCTION public.flashlab_trade_act(tid bigint, act text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare n int; begin
  if act = 'accept' then update public.flashlab_trades set status = 'done' where id = tid and b = auth.uid() and status = 'open';
  elsif act = 'decline' then update public.flashlab_trades set status = 'declined' where id = tid and b = auth.uid() and status = 'open';
  elsif act = 'cancel' then update public.flashlab_trades set status = 'cancelled' where id = tid and a = auth.uid() and status in ('open','declined');
  elsif act = 'claim' then update public.flashlab_trades set status = 'claimed' where id = tid and a = auth.uid() and status = 'done';
  else return false; end if;
  get diagnostics n = row_count; return n > 0; end $function$;
revoke all on function public.flashlab_trade_act(tid bigint, act text) from public, anon, authenticated;
grant execute on function public.flashlab_trade_act(tid bigint, act text) to anon, authenticated;

drop policy if exists "fl admins: self" on public.flashlab_admins;
create policy "fl admins: self" on public.flashlab_admins as permissive for select to authenticated using ((auth.uid() = uid));
drop policy if exists "fl auc: create" on public.flashlab_auction;
create policy "fl auc: create" on public.flashlab_auction as permissive for insert to authenticated with check (((auth.uid() = seller) AND (state = 'open'::text) AND (bid IS NULL) AND (bidder IS NULL) AND (ends <= (now() + '3 days'::interval))));
drop policy if exists "fl auc: read" on public.flashlab_auction;
create policy "fl auc: read" on public.flashlab_auction as permissive for select to authenticated using (true);
drop policy if exists "fl auc: seller" on public.flashlab_auction;
create policy "fl auc: seller" on public.flashlab_auction as permissive for update to authenticated using ((auth.uid() = seller)) with check ((auth.uid() = seller));
drop policy if exists "fl bans: admin" on public.flashlab_bans;
create policy "fl bans: admin" on public.flashlab_bans as permissive for all to authenticated using (flashlab_is_admin()) with check (flashlab_is_admin());
drop policy if exists "fl bans: self" on public.flashlab_bans;
create policy "fl bans: self" on public.flashlab_bans as permissive for select to authenticated using ((auth.uid() = uid));
drop policy if exists "fl chat: delete own" on public.flashlab_chat;
create policy "fl chat: delete own" on public.flashlab_chat as permissive for delete to authenticated using ((uid = auth.uid()));
drop policy if exists "fl chat: read" on public.flashlab_chat;
create policy "fl chat: read" on public.flashlab_chat as permissive for select to anon,authenticated using (flashlab_room_ok(room));
drop policy if exists "fl chat: write own" on public.flashlab_chat;
create policy "fl chat: write own" on public.flashlab_chat as permissive for insert to authenticated with check (((uid = auth.uid()) AND flashlab_room_ok(room) AND (NOT flashlab_chat_recent())));
drop policy if exists "fl cm: join" on public.flashlab_clan_members;
create policy "fl cm: join" on public.flashlab_clan_members as permissive for insert to authenticated with check (((uid = auth.uid()) AND (( SELECT count(*) AS count
   FROM flashlab_clan_members m
  WHERE (m.clan = flashlab_clan_members.clan)) < 30)));
drop policy if exists "fl cm: leave" on public.flashlab_clan_members;
create policy "fl cm: leave" on public.flashlab_clan_members as permissive for delete to authenticated using ((uid = auth.uid()));
drop policy if exists "fl cm: read" on public.flashlab_clan_members;
create policy "fl cm: read" on public.flashlab_clan_members as permissive for select to anon,authenticated using (true);
drop policy if exists "fl cm: update own" on public.flashlab_clan_members;
create policy "fl cm: update own" on public.flashlab_clan_members as permissive for update to authenticated using ((uid = auth.uid())) with check ((uid = auth.uid()));
drop policy if exists "fl clans: create" on public.flashlab_clans;
create policy "fl clans: create" on public.flashlab_clans as permissive for insert to authenticated with check (((owner = auth.uid()) AND (NOT (EXISTS ( SELECT 1
   FROM flashlab_clans c
  WHERE (c.owner = auth.uid()))))));
drop policy if exists "fl clans: owner delete" on public.flashlab_clans;
create policy "fl clans: owner delete" on public.flashlab_clans as permissive for delete to authenticated using ((owner = auth.uid()));
drop policy if exists "fl clans: read" on public.flashlab_clans;
create policy "fl clans: read" on public.flashlab_clans as permissive for select to anon,authenticated using (true);
drop policy if exists "fl com: delete" on public.flashlab_comments;
create policy "fl com: delete" on public.flashlab_comments as permissive for delete to authenticated using (((auth.uid() = uid) OR flashlab_is_admin()));
drop policy if exists "fl com: read" on public.flashlab_comments;
create policy "fl com: read" on public.flashlab_comments as permissive for select to authenticated using (true);
drop policy if exists "fl com: write" on public.flashlab_comments;
create policy "fl com: write" on public.flashlab_comments as permissive for insert to authenticated with check ((auth.uid() = uid));
drop policy if exists "fl coop: create" on public.flashlab_coop;
create policy "fl coop: create" on public.flashlab_coop as permissive for insert to authenticated with check (((host = auth.uid()) AND (guest IS NULL)));
drop policy if exists "fl coop: delete host" on public.flashlab_coop;
create policy "fl coop: delete host" on public.flashlab_coop as permissive for delete to authenticated using ((host = auth.uid()));
drop policy if exists "fl coop: read" on public.flashlab_coop;
create policy "fl coop: read" on public.flashlab_coop as permissive for select to authenticated using (true);
drop policy if exists "fl coop: update members" on public.flashlab_coop;
create policy "fl coop: update members" on public.flashlab_coop as permissive for update to authenticated using (((host = auth.uid()) OR (guest = auth.uid()))) with check (((host = auth.uid()) OR (guest = auth.uid())));
drop policy if exists "fl daily: read" on public.flashlab_daily;
create policy "fl daily: read" on public.flashlab_daily as permissive for select to anon,authenticated using (true);
drop policy if exists "fl dm: read mine" on public.flashlab_dm;
create policy "fl dm: read mine" on public.flashlab_dm as permissive for select to authenticated using (((sender = auth.uid()) OR (receiver = auth.uid())));
drop policy if exists "fl dm: send" on public.flashlab_dm;
create policy "fl dm: send" on public.flashlab_dm as permissive for insert to authenticated with check (((sender = auth.uid()) AND flashlab_is_friend(sender, receiver) AND (NOT (EXISTS ( SELECT 1
   FROM flashlab_dm d
  WHERE ((d.sender = auth.uid()) AND (d.created_at > (now() - '00:00:02'::interval))))))));
drop policy if exists "fl duels: create own" on public.flashlab_duels;
create policy "fl duels: create own" on public.flashlab_duels as permissive for insert to authenticated with check (((a = auth.uid()) AND (b IS NULL) AND (a_ms IS NULL) AND (b_ms IS NULL) AND (( SELECT count(*) AS count
   FROM flashlab_duels d
  WHERE ((d.a = auth.uid()) AND (d.b IS NULL))) < 5)));
drop policy if exists "fl duels: read" on public.flashlab_duels;
create policy "fl duels: read" on public.flashlab_duels as permissive for select to authenticated using (true);
drop policy if exists "fl fr: delete mine" on public.flashlab_friends;
create policy "fl fr: delete mine" on public.flashlab_friends as permissive for delete to authenticated using (((a = auth.uid()) OR (b = auth.uid())));
drop policy if exists "fl fr: read mine" on public.flashlab_friends;
create policy "fl fr: read mine" on public.flashlab_friends as permissive for select to authenticated using (((a = auth.uid()) OR (b = auth.uid())));
drop policy if exists "fl fr: request" on public.flashlab_friends;
create policy "fl fr: request" on public.flashlab_friends as permissive for insert to authenticated with check (((a = auth.uid()) AND (status = 'pending'::text)));
drop policy if exists "games_ins" on public.flashlab_games;
create policy "games_ins" on public.flashlab_games as permissive for insert to authenticated with check (((a = auth.uid()) AND (b IS NULL) AND (length(kind) < 20)));
drop policy if exists "games_sel" on public.flashlab_games;
create policy "games_sel" on public.flashlab_games as permissive for select to authenticated using (((a = auth.uid()) OR (b = auth.uid()) OR (b IS NULL)));
drop policy if exists "games_upd" on public.flashlab_games;
create policy "games_upd" on public.flashlab_games as permissive for update to authenticated using (((a = auth.uid()) OR (b = auth.uid()))) with check (((a = auth.uid()) OR (b = auth.uid())));
drop policy if exists "fl gchat: delete" on public.flashlab_gchat;
create policy "fl gchat: delete" on public.flashlab_gchat as permissive for delete to authenticated using (((auth.uid() = uid) OR flashlab_is_admin()));
drop policy if exists "fl gchat: read" on public.flashlab_gchat;
create policy "fl gchat: read" on public.flashlab_gchat as permissive for select to authenticated using (true);
drop policy if exists "fl gchat: write" on public.flashlab_gchat;
create policy "fl gchat: write" on public.flashlab_gchat as permissive for insert to authenticated with check (((auth.uid() = uid) AND (NOT (EXISTS ( SELECT 1
   FROM flashlab_bans b
  WHERE (b.uid = auth.uid()))))));
drop policy if exists "fl claims: own read" on public.flashlab_gift_claims;
create policy "fl claims: own read" on public.flashlab_gift_claims as permissive for select to authenticated using ((auth.uid() = uid));
drop policy if exists "fl gifts: read mine" on public.flashlab_gifts;
create policy "fl gifts: read mine" on public.flashlab_gifts as permissive for select to authenticated using (((sender = auth.uid()) OR (receiver = auth.uid())));
drop policy if exists "fl gifts: send" on public.flashlab_gifts;
create policy "fl gifts: send" on public.flashlab_gifts as permissive for insert to authenticated with check (((sender = auth.uid()) AND (claimed = false) AND flashlab_is_friend(sender, receiver) AND (( SELECT count(*) AS count
   FROM flashlab_gifts g
  WHERE ((g.sender = auth.uid()) AND (g.created_at > (now() - '1 day'::interval)))) < 20)));
drop policy if exists "fl giftsall: admin" on public.flashlab_gifts_all;
create policy "fl giftsall: admin" on public.flashlab_gifts_all as permissive for all to authenticated using (flashlab_is_admin()) with check (flashlab_is_admin());
drop policy if exists "fl giftsall: read" on public.flashlab_gifts_all;
create policy "fl giftsall: read" on public.flashlab_gifts_all as permissive for select to authenticated using (true);
drop policy if exists "gb_del" on public.flashlab_guestbook;
create policy "gb_del" on public.flashlab_guestbook as permissive for delete to authenticated using (((owner = auth.uid()) OR (author = auth.uid())));
drop policy if exists "gb_ins" on public.flashlab_guestbook;
create policy "gb_ins" on public.flashlab_guestbook as permissive for insert to authenticated with check (((author = auth.uid()) AND (owner <> auth.uid())));
drop policy if exists "gb_sel" on public.flashlab_guestbook;
create policy "gb_sel" on public.flashlab_guestbook as permissive for select to authenticated using (true);
drop policy if exists "fl leaders: delete own" on public.flashlab_leaders;
create policy "fl leaders: delete own" on public.flashlab_leaders as permissive for delete to authenticated using ((auth.uid() = uid));
drop policy if exists "fl leaders: insert own" on public.flashlab_leaders;
create policy "fl leaders: insert own" on public.flashlab_leaders as permissive for insert to authenticated with check ((auth.uid() = uid));
drop policy if exists "fl leaders: read" on public.flashlab_leaders;
create policy "fl leaders: read" on public.flashlab_leaders as permissive for select to anon,authenticated using (((NOT hidden) OR (auth.uid() = uid) OR flashlab_is_admin()));
drop policy if exists "fl leaders: update own" on public.flashlab_leaders;
create policy "fl leaders: update own" on public.flashlab_leaders as permissive for update to authenticated using ((auth.uid() = uid)) with check ((auth.uid() = uid));
drop policy if exists "lg_ins" on public.flashlab_league;
create policy "lg_ins" on public.flashlab_league as permissive for insert to authenticated with check ((uid = auth.uid()));
drop policy if exists "lg_sel" on public.flashlab_league;
create policy "lg_sel" on public.flashlab_league as permissive for select to public using (true);
drop policy if exists "lg_upd" on public.flashlab_league;
create policy "lg_upd" on public.flashlab_league as permissive for update to authenticated using ((uid = auth.uid())) with check ((uid = auth.uid()));
drop policy if exists "fl market: delete own unsold" on public.flashlab_market;
create policy "fl market: delete own unsold" on public.flashlab_market as permissive for delete to authenticated using (((seller = auth.uid()) AND (buyer IS NULL)));
drop policy if exists "fl market: insert own" on public.flashlab_market;
create policy "fl market: insert own" on public.flashlab_market as permissive for insert to authenticated with check (((seller = auth.uid()) AND (buyer IS NULL) AND (sold_at IS NULL) AND (( SELECT count(*) AS count
   FROM flashlab_market m
  WHERE ((m.seller = auth.uid()) AND (m.buyer IS NULL))) < 8)));
drop policy if exists "fl market: read" on public.flashlab_market;
create policy "fl market: read" on public.flashlab_market as permissive for select to anon,authenticated using (true);
drop policy if exists "fl news: admin" on public.flashlab_news;
create policy "fl news: admin" on public.flashlab_news as permissive for all to authenticated using (flashlab_is_admin()) with check (flashlab_is_admin());
drop policy if exists "fl news: read" on public.flashlab_news;
create policy "fl news: read" on public.flashlab_news as permissive for select to anon,authenticated using ((active OR flashlab_is_admin()));
drop policy if exists "fl plikes: own" on public.flashlab_post_likes;
create policy "fl plikes: own" on public.flashlab_post_likes as permissive for select to authenticated using ((auth.uid() = uid));
drop policy if exists "fl posts: delete" on public.flashlab_posts;
create policy "fl posts: delete" on public.flashlab_posts as permissive for delete to authenticated using (((auth.uid() = uid) OR flashlab_is_admin()));
drop policy if exists "fl posts: read" on public.flashlab_posts;
create policy "fl posts: read" on public.flashlab_posts as permissive for select to authenticated using (((NOT story) OR (created > (now() - '24:00:00'::interval))));
drop policy if exists "fl posts: write" on public.flashlab_posts;
create policy "fl posts: write" on public.flashlab_posts as permissive for insert to authenticated with check (((auth.uid() = uid) AND (likes = 0) AND (NOT (EXISTS ( SELECT 1
   FROM flashlab_bans b
  WHERE (b.uid = auth.uid()))))));
drop policy if exists "fl prof: read" on public.flashlab_profiles;
create policy "fl prof: read" on public.flashlab_profiles as permissive for select to anon,authenticated using (true);
drop policy if exists "fl prof: update own" on public.flashlab_profiles;
create policy "fl prof: update own" on public.flashlab_profiles as permissive for update to authenticated using ((uid = auth.uid())) with check ((uid = auth.uid()));
drop policy if exists "fl prof: write own" on public.flashlab_profiles;
create policy "fl prof: write own" on public.flashlab_profiles as permissive for insert to authenticated with check ((uid = auth.uid()));
drop policy if exists "rd_ins" on public.flashlab_rduel;
create policy "rd_ins" on public.flashlab_rduel as permissive for insert to authenticated with check (((a = auth.uid()) AND (b IS NULL) AND (winner IS NULL)));
drop policy if exists "rd_sel" on public.flashlab_rduel;
create policy "rd_sel" on public.flashlab_rduel as permissive for select to authenticated using (((a = auth.uid()) OR (b = auth.uid())));
drop policy if exists "rd_upd" on public.flashlab_rduel;
create policy "rd_upd" on public.flashlab_rduel as permissive for update to authenticated using (((a = auth.uid()) OR (b = auth.uid()))) with check ((((a = auth.uid()) OR (b = auth.uid())) AND (winner IS NULL)));
drop policy if exists "fl rec: read" on public.flashlab_records;
create policy "fl rec: read" on public.flashlab_records as permissive for select to anon,authenticated using (true);
drop policy if exists "fl rec: write" on public.flashlab_records;
create policy "fl rec: write" on public.flashlab_records as permissive for insert to authenticated with check (((auth.uid() = uid) AND (NOT (EXISTS ( SELECT 1
   FROM flashlab_bans b
  WHERE (b.uid = auth.uid()))))));
drop policy if exists "fl reports: admin" on public.flashlab_reports;
create policy "fl reports: admin" on public.flashlab_reports as permissive for all to authenticated using (flashlab_is_admin());
drop policy if exists "fl reports: write" on public.flashlab_reports;
create policy "fl reports: write" on public.flashlab_reports as permissive for insert to authenticated with check ((auth.uid() = uid));
drop policy if exists "fl hist: read own" on public.flashlab_save_hist;
create policy "fl hist: read own" on public.flashlab_save_hist as permissive for select to authenticated using ((auth.uid() = uid));
drop policy if exists "fl save: delete" on public.flashlab_saves;
create policy "fl save: delete" on public.flashlab_saves as permissive for delete to authenticated using ((auth.uid() = uid));
drop policy if exists "fl save: insert" on public.flashlab_saves;
create policy "fl save: insert" on public.flashlab_saves as permissive for insert to authenticated with check (((auth.uid() = uid) AND (length(data) < 3000000)));
drop policy if exists "fl save: select" on public.flashlab_saves;
create policy "fl save: select" on public.flashlab_saves as permissive for select to authenticated using ((auth.uid() = uid));
drop policy if exists "fl save: update" on public.flashlab_saves;
create policy "fl save: update" on public.flashlab_saves as permissive for update to authenticated using ((auth.uid() = uid)) with check (((auth.uid() = uid) AND (length(data) < 3000000)));
drop policy if exists "fl slots: own" on public.flashlab_slots;
create policy "fl slots: own" on public.flashlab_slots as permissive for all to authenticated using ((auth.uid() = uid)) with check ((auth.uid() = uid));
drop policy if exists "tr_ins" on public.flashlab_trades;
create policy "tr_ins" on public.flashlab_trades as permissive for insert to authenticated with check (((a = auth.uid()) AND (status = 'open'::text) AND (b <> auth.uid()) AND flashlab_is_friend(auth.uid(), b)));
drop policy if exists "tr_sel" on public.flashlab_trades;
create policy "tr_sel" on public.flashlab_trades as permissive for select to authenticated using (((a = auth.uid()) OR (b = auth.uid())));
drop policy if exists "techshop own insert" on public.techshop_scores;
create policy "techshop own insert" on public.techshop_scores as permissive for insert to public with check ((auth.uid() = user_id));
drop policy if exists "techshop own update" on public.techshop_scores;
create policy "techshop own update" on public.techshop_scores as permissive for update to public using ((auth.uid() = user_id));
drop policy if exists "techshop scores readable" on public.techshop_scores;
create policy "techshop scores readable" on public.techshop_scores as permissive for select to public using (true);

drop trigger if exists "flashlab_leaders_guard_t" on flashlab_leaders;
CREATE TRIGGER flashlab_leaders_guard_t BEFORE INSERT OR UPDATE ON public.flashlab_leaders FOR EACH ROW EXECUTE FUNCTION flashlab_leaders_guard();
drop trigger if exists "flashlab_save_hist_t" on flashlab_saves;
CREATE TRIGGER flashlab_save_hist_t BEFORE UPDATE ON public.flashlab_saves FOR EACH ROW EXECUTE FUNCTION flashlab_save_hist_trg();
reset check_function_bodies;
