-- PhoneLogy: профиль и рейтинг, чат, обмен деталями, трансляции, друзья, кланы, моды, сохранения.
-- Было: supabase.sql + supabase_v8.sql. Теперь повторный запуск безопасен.
-- Изменение: отметить обмен «забран» может только получатель (раньше мог любой).
set search_path = public;

create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 24),
  ava text default '🧑‍🔧',
  earned bigint default 0, fixed int default 0, level int default 1, day int default 1,
  tour_week int default 0, tour_pts int default 0,
  shop jsonb default '{}'::jsonb,
  updated_at timestamptz default now()
);
create table if not exists trades (
  id bigint generated always as identity primary key,
  from_id uuid references auth.users on delete cascade default auth.uid(),
  to_name text not null, item jsonb not null, taken boolean default false,
  created_at timestamptz default now()
);
create table if not exists chat (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users on delete cascade default auth.uid(),
  name text not null, msg text not null check (char_length(msg) between 1 and 200),
  created_at timestamptz default now()
);
create table if not exists rooms (
  id text primary key, host uuid references auth.users on delete cascade default auth.uid(),
  state jsonb default '{}'::jsonb, updated_at timestamptz default now()
);
alter table profiles enable row level security;
alter table trades enable row level security;
alter table chat enable row level security;
alter table rooms enable row level security;
drop policy if exists "read profiles" on profiles;
create policy "read profiles" on profiles for select using (true);
drop policy if exists "own profile" on profiles;
create policy "own profile" on profiles for all using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "read trades" on trades;
create policy "read trades" on trades for select using (true);
drop policy if exists "send trade" on trades;
create policy "send trade" on trades for insert with check (auth.uid() = from_id);
drop policy if exists "take trade" on trades;
create policy "take trade" on trades for update using (to_name = (select p.name from profiles p where p.id = auth.uid())) with check (to_name = (select p.name from profiles p where p.id = auth.uid()));
drop policy if exists "read chat" on chat;
create policy "read chat" on chat for select using (true);
drop policy if exists "write chat" on chat;
create policy "write chat" on chat for insert with check (auth.uid() = user_id);
drop policy if exists "read rooms" on rooms;
create policy "read rooms" on rooms for select using (true);
drop policy if exists "host room" on rooms;
create policy "host room" on rooms for all using (auth.uid() = host) with check (auth.uid() = host);
do $$ declare t text; begin
  foreach t in array array['chat','rooms','trades'] loop
    begin execute format('alter publication supabase_realtime add table public.%I', t); exception when duplicate_object then null; end;
  end loop;
end $$;

-- ===== v8: друзья, кланы, моды, облачные сохранения, испытание дня, глобальное событие, баги, отзывы =====
create table if not exists friends (user_id uuid references auth.users on delete cascade default auth.uid(), friend_id uuid references auth.users on delete cascade, created_at timestamptz default now(), primary key (user_id, friend_id));
create table if not exists clans (id text primary key check (id ~ '^[A-ZА-Я0-9]{2,5}$'), name text not null check (char_length(name) between 1 and 24), owner uuid references auth.users on delete cascade default auth.uid(), created_at timestamptz default now());
create table if not exists clan_members (user_id uuid primary key references auth.users on delete cascade default auth.uid(), clan_id text references clans on delete cascade, joined_at timestamptz default now());
create table if not exists mods (id bigint generated always as identity primary key, author uuid references auth.users on delete cascade default auth.uid(), author_name text, name text not null check (char_length(name) between 1 and 40), data jsonb not null check (pg_column_size(data) < 200000), created_at timestamptz default now());
create table if not exists saves (user_id uuid primary key references auth.users on delete cascade default auth.uid(), code text unique not null check (code ~ '^[A-Z0-9]{6}$'), data jsonb not null check (pg_column_size(data) < 3000000), updated_at timestamptz default now());
create table if not exists daily (day date not null, user_id uuid references auth.users on delete cascade default auth.uid(), name text not null, score int not null check (score between 50 and 36000), primary key (day, user_id));
create table if not exists global_ev (week int not null, user_id uuid references auth.users on delete cascade default auth.uid(), amount int not null check (amount between 0 and 500), primary key (week, user_id));
create table if not exists bugs (id bigint generated always as identity primary key, user_id uuid default auth.uid(), msg text not null check (char_length(msg) between 5 and 1000), info jsonb, created_at timestamptz default now());
create table if not exists events (id bigint generated always as identity primary key, user_id uuid default auth.uid(), kind text not null, data jsonb, created_at timestamptz default now());
create table if not exists reviews (id bigint generated always as identity primary key, user_id uuid references auth.users on delete cascade default auth.uid(), name text not null, stars int not null check (stars between 1 and 5), msg text check (char_length(msg) <= 500), created_at timestamptz default now());
alter table friends enable row level security; alter table clans enable row level security; alter table clan_members enable row level security; alter table mods enable row level security;
alter table saves enable row level security; alter table daily enable row level security; alter table global_ev enable row level security; alter table bugs enable row level security; alter table events enable row level security; alter table reviews enable row level security;
drop policy if exists "own friends" on friends;
create policy "own friends" on friends for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "read clans" on clans;
create policy "read clans" on clans for select using (true);
drop policy if exists "make clan" on clans;
create policy "make clan" on clans for insert with check (auth.uid() = owner);
drop policy if exists "owner clan" on clans;
create policy "owner clan" on clans for delete using (auth.uid() = owner);
drop policy if exists "read members" on clan_members;
create policy "read members" on clan_members for select using (true);
drop policy if exists "own membership" on clan_members;
create policy "own membership" on clan_members for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "read mods" on mods;
create policy "read mods" on mods for select using (true);
drop policy if exists "share mod" on mods;
create policy "share mod" on mods for insert with check (auth.uid() = author);
drop policy if exists "delete own mod" on mods;
create policy "delete own mod" on mods for delete using (auth.uid() = author);
drop policy if exists "own save" on saves;
create policy "own save" on saves for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "read daily" on daily;
create policy "read daily" on daily for select using (true);
drop policy if exists "own daily" on daily;
create policy "own daily" on daily for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "read global" on global_ev;
create policy "read global" on global_ev for select using (true);
drop policy if exists "own global" on global_ev;
create policy "own global" on global_ev for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "send bug" on bugs;
create policy "send bug" on bugs for insert with check (auth.uid() = user_id);
drop policy if exists "send event" on events;
create policy "send event" on events for insert with check (auth.uid() = user_id);
drop policy if exists "read reviews" on reviews;
create policy "read reviews" on reviews for select using (true);
drop policy if exists "write review" on reviews;
create policy "write review" on reviews for insert with check (auth.uid() = user_id);
-- load a save by its transfer code (does not expose other saves)
create or replace function load_save(c text) returns jsonb language sql security definer set search_path = public as $$ select data from saves where code = upper(c) limit 1 $$;
grant execute on function load_save(text) to anon, authenticated;
-- anti-cheat: impossible numbers are rejected by the server
alter table profiles drop constraint if exists sane_numbers;
alter table profiles add constraint sane_numbers check (earned <= greatest(day, 1)::bigint * 20000 and fixed <= greatest(day, 1) * 60 and level <= 200) not valid;
