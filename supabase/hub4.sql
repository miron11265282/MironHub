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

-- ===== 3.3 общение =====
-- ответ, правка, удаление своих сообщений
alter table hub_messages add column if not exists reply_to bigint;
alter table hub_messages add column if not exists edited_at timestamptz;
alter table hub_group_messages add column if not exists reply_to bigint;
alter table hub_group_messages add column if not exists edited_at timestamptz;
alter table hub_group_messages add column if not exists channel text not null default 'general' check (char_length(channel) between 1 and 24);
create index if not exists hub_gm_chan on hub_group_messages (group_id, channel, created_at desc);

-- получатель может только отметить прочитанным, текст меняет только автор
create or replace function hub_msg_guard() returns trigger language plpgsql as $fn$
begin
  if auth.uid() = old.from_id then
    new.from_id := old.from_id; new.to_id := old.to_id; new.created_at := old.created_at;
    if new.body is distinct from old.body then new.edited_at := now(); end if;
    if auth.uid() <> old.to_id then new.read := old.read; end if;
  else
    new.from_id := old.from_id; new.to_id := old.to_id; new.body := old.body; new.reply_to := old.reply_to;
    new.edited_at := old.edited_at; new.created_at := old.created_at;
  end if;
  return new;
end $fn$;
drop trigger if exists hub_msg_guard on hub_messages;
create trigger hub_msg_guard before update on hub_messages for each row execute function hub_msg_guard();
drop policy if exists "hub mark read" on hub_messages;
drop policy if exists "hub edit msg" on hub_messages;
drop policy if exists "hub del msg" on hub_messages;
create policy "hub mark read" on hub_messages for update using (auth.uid() in (from_id, to_id));
create policy "hub del msg" on hub_messages for delete using (auth.uid() = from_id);

create or replace function hub_gmsg_guard() returns trigger language plpgsql as $fn$
begin
  new.from_id := old.from_id; new.group_id := old.group_id; new.channel := old.channel; new.created_at := old.created_at;
  if new.body is distinct from old.body then new.edited_at := now(); end if;
  return new;
end $fn$;
drop trigger if exists hub_gmsg_guard on hub_group_messages;
create trigger hub_gmsg_guard before update on hub_group_messages for each row execute function hub_gmsg_guard();
drop policy if exists "hub gmsg edit" on hub_group_messages;
drop policy if exists "hub gmsg del" on hub_group_messages;
create policy "hub gmsg edit" on hub_group_messages for update using (from_id = auth.uid());
create policy "hub gmsg del" on hub_group_messages for delete using (from_id = auth.uid() or exists (select 1 from hub_groups g where g.id = group_id and g.owner = auth.uid()));

-- каналы, закреплённые сообщения, приглашение по ссылке
alter table hub_groups add column if not exists channels text[] not null default '{general}';
alter table hub_groups add column if not exists pins bigint[] not null default '{}';
alter table hub_groups add column if not exists invite text unique check (invite is null or invite ~ '^[a-z0-9]{8,16}$');
create or replace function hub_join(code text) returns bigint
language plpgsql security definer set search_path = public as $fn$
declare g bigint;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select id into g from hub_groups where invite = code;
  if g is null then raise exception 'invite not found'; end if;
  if (select count(*) from hub_group_members where group_id = g) >= 50 then raise exception 'group is full'; end if;
  insert into hub_group_members (group_id, user_id) values (g, auth.uid()) on conflict do nothing;
  return g;
end $fn$;
revoke all on function hub_join(text) from public, anon;
grant execute on function hub_join(text) to authenticated;

-- голосовые сообщения и файлы до 10 МБ
insert into storage.buckets (id, name, public, file_size_limit)
values ('hub-files', 'hub-files', true, 10485760)
on conflict (id) do update set public = true, file_size_limit = 10485760;
drop policy if exists "hub files read" on storage.objects;
drop policy if exists "hub files add" on storage.objects;
drop policy if exists "hub files del" on storage.objects;
create policy "hub files read" on storage.objects for select using (bucket_id = 'hub-files');
create policy "hub files add" on storage.objects for insert with check (bucket_id = 'hub-files' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "hub files del" on storage.objects for delete using (bucket_id = 'hub-files' and (storage.foldername(name))[1] = auth.uid()::text);

do $$ begin
  begin alter publication supabase_realtime add table hub_groups; exception when others then null; end;
end $$;
