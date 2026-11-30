-- Miron Hub 2.2–2.6: группы и голосовые каналы, реакции, картинки в чате, блокировки и жалобы,
-- монеты, магазин, карточки, сезонный пропуск, облачные сохранения, лайки и комментарии в блоге.
-- Выполнить один раз: Supabase → SQL Editor → New query → вставить всё → Run. Повторный запуск безопасен.

-- ===== 2.2 группы =====
create table if not exists hub_groups (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 40),
  owner uuid references auth.users on delete cascade default auth.uid(),
  created_at timestamptz default now()
);
create table if not exists hub_group_members (
  group_id bigint references hub_groups on delete cascade,
  user_id uuid references auth.users on delete cascade,
  primary key (group_id, user_id)
);
create table if not exists hub_group_messages (
  id bigint generated always as identity primary key,
  group_id bigint references hub_groups on delete cascade not null,
  from_id uuid references auth.users on delete cascade default auth.uid(),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz default now()
);
create index if not exists hub_gm_group on hub_group_messages (group_id, created_at desc);

create or replace function hub_is_member(g bigint) returns boolean
language sql security definer stable set search_path = public as
$fn$ select exists (select 1 from hub_group_members where group_id = g and user_id = auth.uid()) $fn$;

alter table hub_groups enable row level security;
alter table hub_group_members enable row level security;
alter table hub_group_messages enable row level security;
drop policy if exists "hub grp read" on hub_groups;
drop policy if exists "hub grp make" on hub_groups;
drop policy if exists "hub grp edit" on hub_groups;
drop policy if exists "hub grp drop" on hub_groups;
create policy "hub grp read" on hub_groups for select using (owner = auth.uid() or hub_is_member(id));
create policy "hub grp make" on hub_groups for insert with check (owner = auth.uid());
create policy "hub grp edit" on hub_groups for update using (owner = auth.uid());
create policy "hub grp drop" on hub_groups for delete using (owner = auth.uid());
drop policy if exists "hub gmem read" on hub_group_members;
drop policy if exists "hub gmem add" on hub_group_members;
drop policy if exists "hub gmem del" on hub_group_members;
create policy "hub gmem read" on hub_group_members for select using (hub_is_member(group_id) or exists (select 1 from hub_groups g where g.id = group_id and g.owner = auth.uid()));
create policy "hub gmem add" on hub_group_members for insert with check (exists (select 1 from hub_groups g where g.id = group_id and g.owner = auth.uid()));
create policy "hub gmem del" on hub_group_members for delete using (user_id = auth.uid() or exists (select 1 from hub_groups g where g.id = group_id and g.owner = auth.uid()));
drop policy if exists "hub gmsg read" on hub_group_messages;
drop policy if exists "hub gmsg send" on hub_group_messages;
create policy "hub gmsg read" on hub_group_messages for select using (hub_is_member(group_id));
create policy "hub gmsg send" on hub_group_messages for insert with check (from_id = auth.uid() and hub_is_member(group_id));

-- ===== 2.2 реакции, блокировки, жалобы =====
create table if not exists hub_reactions (
  kind text not null check (kind in ('dm', 'grp')),
  msg_id bigint not null,
  user_id uuid references auth.users on delete cascade default auth.uid(),
  code text not null check (code ~ '^[a-z]{2,12}$'),
  primary key (kind, msg_id, user_id, code)
);
create table if not exists hub_blocks (
  a uuid references auth.users on delete cascade default auth.uid(),
  b uuid references auth.users on delete cascade,
  primary key (a, b)
);
create table if not exists hub_reports (
  id bigint generated always as identity primary key,
  from_id uuid references auth.users on delete cascade default auth.uid(),
  target uuid references auth.users on delete set null,
  kind text not null default 'user' check (kind in ('user', 'bug')),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz default now()
);
alter table hub_reactions enable row level security;
alter table hub_blocks enable row level security;
alter table hub_reports enable row level security;
drop policy if exists "hub react read" on hub_reactions;
drop policy if exists "hub react add" on hub_reactions;
drop policy if exists "hub react del" on hub_reactions;
create policy "hub react read" on hub_reactions for select using (auth.uid() is not null);
create policy "hub react add" on hub_reactions for insert with check (user_id = auth.uid());
create policy "hub react del" on hub_reactions for delete using (user_id = auth.uid());
drop policy if exists "hub block own" on hub_blocks;
create policy "hub block own" on hub_blocks for all using (a = auth.uid()) with check (a = auth.uid());
drop policy if exists "hub report add" on hub_reports;
create policy "hub report add" on hub_reports for insert with check (from_id = auth.uid());

-- сообщения от заблокировавшего тебя не доходят
drop policy if exists "hub send msg" on hub_messages;
create policy "hub send msg" on hub_messages for insert with check (
  auth.uid() = from_id
  and exists (select 1 from hub_friends f where f.status = 'accepted' and ((f.a = from_id and f.b = to_id) or (f.b = from_id and f.a = to_id)))
  and not exists (select 1 from hub_blocks k where k.a = to_id and k.b = from_id)
);

-- ===== 2.3 монеты, магазин, карточки, пропуск =====
create table if not exists hub_wallet (
  user_id uuid primary key references auth.users on delete cascade default auth.uid(),
  coins int not null default 0 check (coins between 0 and 100000000),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);
alter table hub_wallet enable row level security;
drop policy if exists "hub wallet own" on hub_wallet;
create policy "hub wallet own" on hub_wallet for all using (user_id = auth.uid()) with check (user_id = auth.uid());
alter table hub_profiles add column if not exists title text check (char_length(title) <= 30);
alter table hub_profiles add column if not exists name_color text check (name_color is null or name_color ~ '^#[0-9a-fA-F]{6}$');

-- ===== 2.6 лайки и комментарии в дев-блоге =====
create table if not exists hub_blog_likes (
  post text not null check (char_length(post) <= 80),
  user_id uuid references auth.users on delete cascade default auth.uid(),
  primary key (post, user_id)
);
create table if not exists hub_blog_comments (
  id bigint generated always as identity primary key,
  post text not null check (char_length(post) <= 80),
  author uuid references auth.users on delete cascade default auth.uid(),
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz default now()
);
alter table hub_blog_likes enable row level security;
alter table hub_blog_comments enable row level security;
drop policy if exists "hub like read" on hub_blog_likes;
drop policy if exists "hub like own" on hub_blog_likes;
drop policy if exists "hub like del" on hub_blog_likes;
create policy "hub like read" on hub_blog_likes for select using (true);
create policy "hub like own" on hub_blog_likes for insert with check (user_id = auth.uid());
create policy "hub like del" on hub_blog_likes for delete using (user_id = auth.uid());
drop policy if exists "hub bc read" on hub_blog_comments;
drop policy if exists "hub bc add" on hub_blog_comments;
drop policy if exists "hub bc del" on hub_blog_comments;
create policy "hub bc read" on hub_blog_comments for select using (true);
create policy "hub bc add" on hub_blog_comments for insert with check (author = auth.uid() and exists (select 1 from hub_profiles where id = auth.uid()));
create policy "hub bc del" on hub_blog_comments for delete using (author = auth.uid());

-- ===== realtime =====
do $$ begin
  begin alter publication supabase_realtime add table hub_group_messages; exception when others then null; end;
  begin alter publication supabase_realtime add table hub_reactions; exception when others then null; end;
end $$;
alter table hub_reactions replica identity full;

-- ===== хранилище: картинки в чате (публичные) и облачные сохранения (только свои) =====
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('hub-chat', 'hub-chat', true, 5242880, array['image/webp', 'image/png', 'image/jpeg', 'image/gif'])
on conflict (id) do update set public = true, file_size_limit = 5242880;
insert into storage.buckets (id, name, public, file_size_limit)
values ('hub-saves', 'hub-saves', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists "hub chat read" on storage.objects;
drop policy if exists "hub chat add" on storage.objects;
drop policy if exists "hub saves own" on storage.objects;
create policy "hub chat read" on storage.objects for select using (bucket_id = 'hub-chat');
create policy "hub chat add" on storage.objects for insert with check (bucket_id = 'hub-chat' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "hub saves own" on storage.objects for all using (bucket_id = 'hub-saves' and (storage.foldername(name))[1] = auth.uid()::text) with check (bucket_id = 'hub-saves' and (storage.foldername(name))[1] = auth.uid()::text);
