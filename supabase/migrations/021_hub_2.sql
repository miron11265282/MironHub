-- Miron Hub 2.1: профиль как в Steam (витрина, фон, рамка, статус, аватар-картинка, стена комментариев, таблицы лидеров).
-- Выполнить один раз: Supabase → SQL Editor → вставить всё → Run. Повторный запуск безопасен.

alter table hub_profiles add column if not exists status text check (char_length(status) <= 80);
alter table hub_profiles add column if not exists bg text not null default 'none' check (bg ~ '^[a-z0-9_]{1,20}$');
alter table hub_profiles add column if not exists frame text not null default 'none' check (frame ~ '^[a-z0-9_]{1,20}$');
alter table hub_profiles add column if not exists fav_game text check (char_length(fav_game) <= 20);
alter table hub_profiles add column if not exists showcase text[] not null default '{}' check (cardinality(showcase) <= 6);
alter table hub_profiles add column if not exists avatar_url text check (avatar_url is null or avatar_url like 'https://zzpppkjjajuexqupcvbw.supabase.co/storage/v1/object/public/hub-avatars/%');

-- стена комментариев в профиле
create table if not exists hub_comments (
  id bigint generated always as identity primary key,
  profile_id uuid references auth.users on delete cascade not null,
  author uuid references auth.users on delete cascade default auth.uid(),
  body text not null check (char_length(body) between 1 and 300),
  created_at timestamptz default now()
);
create index if not exists hub_comments_profile on hub_comments (profile_id, created_at desc);
alter table hub_comments enable row level security;
drop policy if exists "hub read comments" on hub_comments;
drop policy if exists "hub write comment" on hub_comments;
drop policy if exists "hub drop comment" on hub_comments;
create policy "hub read comments" on hub_comments for select using (true);
create policy "hub write comment" on hub_comments for insert with check (auth.uid() = author and exists (select 1 from hub_profiles where id = auth.uid()));
create policy "hub drop comment" on hub_comments for delete using (auth.uid() in (author, profile_id));

-- лидеры по часам
create or replace view hub_top_hours with (security_invoker = on) as
  select user_id, sum(minutes)::int as minutes from hub_playtime group by user_id;
grant select on hub_top_hours to anon, authenticated;

-- аватары: публичный бакет, каждый пишет только в свою папку <uid>/
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('hub-avatars', 'hub-avatars', true, 2097152, array['image/webp', 'image/png', 'image/jpeg', 'image/gif'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/webp', 'image/png', 'image/jpeg', 'image/gif'];

drop policy if exists "hub avatar read" on storage.objects;
drop policy if exists "hub avatar insert" on storage.objects;
drop policy if exists "hub avatar update" on storage.objects;
drop policy if exists "hub avatar delete" on storage.objects;
create policy "hub avatar read" on storage.objects for select using (bucket_id = 'hub-avatars');
create policy "hub avatar insert" on storage.objects for insert with check (bucket_id = 'hub-avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "hub avatar update" on storage.objects for update using (bucket_id = 'hub-avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "hub avatar delete" on storage.objects for delete using (bucket_id = 'hub-avatars' and (storage.foldername(name))[1] = auth.uid()::text);
