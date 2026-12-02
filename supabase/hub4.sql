-- Miron Hub 3.x: профиль (отзывы, скриншоты и клипы, редкость достижений, лидеры по монетам и карточкам, «слушает»),
-- дальше в этот же файл добавляются таблицы следующих версий 3.x.
-- Выполнить: Supabase → SQL Editor → New query → вставить всё → Run. Повторный запуск безопасен.

-- ===== 3.2 профиль =====
alter table hub_profiles add column if not exists listening text check (listening is null or char_length(listening) <= 80);
alter table hub_profiles add column if not exists prestige int not null default 0 check (prestige between 0 and 99);

-- отзывы на игры: один отзыв от игрока на игру
create table if not exists hub_reviews (
  game text not null check (game ~ '^[a-z0-9_]{1,24}$'),
  user_id uuid references auth.users on delete cascade default auth.uid(),
  stars int not null check (stars between 1 and 5),
  body text not null default '' check (char_length(body) <= 600),
  created_at timestamptz default now(),
  primary key (game, user_id)
);
alter table hub_reviews enable row level security;
drop policy if exists "hub rev read" on hub_reviews;
drop policy if exists "hub rev add" on hub_reviews;
drop policy if exists "hub rev edit" on hub_reviews;
drop policy if exists "hub rev del" on hub_reviews;
create policy "hub rev read" on hub_reviews for select using (true);
create policy "hub rev add" on hub_reviews for insert with check (user_id = auth.uid() and exists (select 1 from hub_profiles where id = auth.uid()));
create policy "hub rev edit" on hub_reviews for update using (user_id = auth.uid());
create policy "hub rev del" on hub_reviews for delete using (user_id = auth.uid());

-- скриншоты и клипы в профиле
create table if not exists hub_media (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users on delete cascade default auth.uid(),
  kind text not null check (kind in ('shot', 'clip')),
  url text not null check (url like 'https://rkoezslxozormipeyutc.supabase.co/storage/v1/object/public/hub-media/%'),
  game text check (game is null or char_length(game) <= 40),
  title text check (title is null or char_length(title) <= 80),
  created_at timestamptz default now()
);
create index if not exists hub_media_user on hub_media (user_id, created_at desc);
alter table hub_media enable row level security;
drop policy if exists "hub media read" on hub_media;
drop policy if exists "hub media add" on hub_media;
drop policy if exists "hub media del" on hub_media;
create policy "hub media read" on hub_media for select using (true);
create policy "hub media add" on hub_media for insert with check (user_id = auth.uid() and (select count(*) from hub_media m where m.user_id = auth.uid()) < 60);
create policy "hub media del" on hub_media for delete using (user_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('hub-media', 'hub-media', true, 26214400, array['image/webp', 'image/png', 'image/jpeg', 'video/webm', 'video/mp4'])
on conflict (id) do update set public = true, file_size_limit = 26214400, allowed_mime_types = array['image/webp', 'image/png', 'image/jpeg', 'video/webm', 'video/mp4'];
drop policy if exists "hub media file read" on storage.objects;
drop policy if exists "hub media file add" on storage.objects;
drop policy if exists "hub media file del" on storage.objects;
create policy "hub media file read" on storage.objects for select using (bucket_id = 'hub-media');
create policy "hub media file add" on storage.objects for insert with check (bucket_id = 'hub-media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "hub media file del" on storage.objects for delete using (bucket_id = 'hub-media' and (storage.foldername(name))[1] = auth.uid()::text);

-- редкость достижений: сколько игроков получили каждое
create or replace view hub_ach_rarity with (security_invoker = on) as
  select ach, count(*)::int as n from hub_achievements group by ach;
grant select on hub_ach_rarity to anon, authenticated;

-- лидеры по монетам и карточкам (кошелёк закрыт, наружу только числа)
create or replace view hub_top_wallet as
  select user_id, coins, (select count(*) from jsonb_object_keys(coalesce(data->'cards', '{}'::jsonb)))::int as cards
  from hub_wallet;
grant select on hub_top_wallet to anon, authenticated;
