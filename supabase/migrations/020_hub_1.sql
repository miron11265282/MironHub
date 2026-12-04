-- Miron Hub: аккаунты, достижения, друзья, сообщения.
-- Выполнить один раз: Supabase → SQL Editor → вставить всё → Run. Повторный запуск безопасен.

create table if not exists hub_profiles (
  id uuid primary key references auth.users on delete cascade default auth.uid(),
  nick text unique not null check (nick ~ '^[A-Za-zА-Яа-яЁё0-9_.-]{3,20}$'),
  avatar text not null default 'M' check (char_length(avatar) <= 8),
  color text not null default '#e0703f' check (color ~ '^#[0-9a-fA-F]{6}$'),
  bio text not null default '' check (char_length(bio) <= 160),
  playing text check (char_length(playing) <= 40),
  xp int not null default 0 check (xp between 0 and 1000000),
  last_seen timestamptz default now(),
  created_at timestamptz default now()
);

create table if not exists hub_achievements (
  user_id uuid references auth.users on delete cascade default auth.uid(),
  ach text not null check (char_length(ach) <= 40),
  at timestamptz default now(),
  primary key (user_id, ach)
);

create table if not exists hub_playtime (
  user_id uuid references auth.users on delete cascade default auth.uid(),
  game text not null check (char_length(game) <= 20),
  minutes int not null default 0 check (minutes between 0 and 10000000),
  primary key (user_id, game)
);

-- заявка: a → b; status pending / accepted
create table if not exists hub_friends (
  a uuid references auth.users on delete cascade default auth.uid(),
  b uuid references auth.users on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz default now(),
  primary key (a, b),
  check (a <> b)
);

create table if not exists hub_messages (
  id bigint generated always as identity primary key,
  from_id uuid references auth.users on delete cascade default auth.uid(),
  to_id uuid references auth.users on delete cascade not null,
  body text not null check (char_length(body) between 1 and 2000),
  read boolean not null default false,
  created_at timestamptz default now()
);
create index if not exists hub_messages_pair on hub_messages (least(from_id, to_id), greatest(from_id, to_id), created_at desc);

alter table hub_profiles enable row level security;
alter table hub_achievements enable row level security;
alter table hub_playtime enable row level security;
alter table hub_friends enable row level security;
alter table hub_messages enable row level security;

drop policy if exists "hub read profiles" on hub_profiles;
drop policy if exists "hub own profile" on hub_profiles;
create policy "hub read profiles" on hub_profiles for select using (true);
create policy "hub own profile" on hub_profiles for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "hub read ach" on hub_achievements;
drop policy if exists "hub own ach" on hub_achievements;
create policy "hub read ach" on hub_achievements for select using (true);
create policy "hub own ach" on hub_achievements for insert with check (auth.uid() = user_id);

drop policy if exists "hub read play" on hub_playtime;
drop policy if exists "hub own play" on hub_playtime;
create policy "hub read play" on hub_playtime for select using (true);
create policy "hub own play" on hub_playtime for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "hub see friends" on hub_friends;
drop policy if exists "hub ask friend" on hub_friends;
drop policy if exists "hub accept friend" on hub_friends;
drop policy if exists "hub drop friend" on hub_friends;
create policy "hub see friends" on hub_friends for select using (auth.uid() in (a, b));
create policy "hub ask friend" on hub_friends for insert with check (auth.uid() = a and status = 'pending');
create policy "hub accept friend" on hub_friends for update using (auth.uid() = b) with check (auth.uid() = b and status = 'accepted');
create policy "hub drop friend" on hub_friends for delete using (auth.uid() in (a, b));

drop policy if exists "hub read msg" on hub_messages;
drop policy if exists "hub send msg" on hub_messages;
drop policy if exists "hub mark read" on hub_messages;
create policy "hub read msg" on hub_messages for select using (auth.uid() in (from_id, to_id));
-- писать можно только друзьям
create policy "hub send msg" on hub_messages for insert with check (
  auth.uid() = from_id and exists (
    select 1 from hub_friends f where f.status = 'accepted'
      and ((f.a = from_id and f.b = to_id) or (f.b = from_id and f.a = to_id))));
create policy "hub mark read" on hub_messages for update using (auth.uid() = to_id) with check (auth.uid() = to_id);

-- новые сообщения и заявки приходят мгновенно
do $$ begin
  begin alter publication supabase_realtime add table hub_messages; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table hub_friends; exception when duplicate_object then null; end;
end $$;
