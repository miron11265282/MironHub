-- Общий слой для всех игр Мирона: один аккаунт, общий рейтинг, общие достижения.
-- Таблицы отдельных игр (profiles, cooking_*, signallost_scores, hub_*, tv_*, flashlab_*, techshop_scores) не меняются: этот файл их только читает.
-- Повторный запуск безопасен.
set search_path = public;

-- ===== счёт в играх, у которых нет своей таблицы рейтинга (Party и будущие игры) =====
create table if not exists public.miron_scores (
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  game text not null check (game ~ '^[a-z0-9_]{1,24}$'),
  board text not null default 'main' check (board ~ '^[a-z0-9_:.-]{1,32}$'),
  name text not null check (char_length(name) between 1 and 24),
  score bigint not null check (score between -1000000000000 and 1000000000000),
  updated_at timestamptz not null default now(),
  primary key (user_id, game, board)
);
create index if not exists miron_scores_top on public.miron_scores (game, board, score desc);
alter table public.miron_scores enable row level security;
drop policy if exists "ms read" on public.miron_scores;
drop policy if exists "ms add" on public.miron_scores;
drop policy if exists "ms upd" on public.miron_scores;
create policy "ms read" on public.miron_scores for select using (true);
create policy "ms add" on public.miron_scores for insert with check (user_id = (select auth.uid()));
create policy "ms upd" on public.miron_scores for update using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ===== достижения всех игр (у Hub остаётся своя hub_achievements, она тоже видна в общих видах) =====
create table if not exists public.miron_achievements (
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  game text not null check (game ~ '^[a-z0-9_]{1,24}$'),
  ach text not null check (char_length(ach) between 1 and 40),
  at timestamptz not null default now(),
  primary key (user_id, game, ach)
);
create index if not exists miron_ach_game on public.miron_achievements (game, ach);
alter table public.miron_achievements enable row level security;
drop policy if exists "ma read" on public.miron_achievements;
drop policy if exists "ma add" on public.miron_achievements;
create policy "ma read" on public.miron_achievements for select using (true);
create policy "ma add" on public.miron_achievements for insert with check (user_id = (select auth.uid())
  and (select count(*) from public.miron_achievements a where a.user_id = (select auth.uid())) < 3000);

-- ===== общий рейтинг: собирается из таблиц всех игр =====
-- Виды пересоздаются целиком, потому что create or replace не умеет менять столбцы.
drop view if exists public.miron_top_overall;
drop view if exists public.miron_all_achievements;
drop view if exists public.miron_leaderboard;
create view public.miron_leaderboard with (security_invoker = on) as
  select 'phonelogy'::text as game, 'earned'::text as board, id as user_id, name, earned::bigint as score, updated_at from public.profiles
  union all select 'phonelogy', 'fixed', id, name, fixed::bigint, updated_at from public.profiles
  union all select 'cooking', 'week:' || week, uid, name, score::bigint, updated_at from public.cooking_scores
  union all select 'cooking', 'served', id, name, served::bigint, updated_at from public.cooking_profiles
  union all select 'signallost', 'score', user_id, name, score::bigint, updated_at from public.signallost_scores
  union all select 'hub', 'xp', id, nick, xp::bigint, coalesce(last_seen, created_at) from public.hub_profiles
  union all select 'techverse', 'earned', uid, nick, earned::bigint, to_timestamp(t / 1000.0) from public.tv_leaders
  union all select 'flashlab', 'earned', uid, nick, earned::bigint, to_timestamp(t / 1000.0) from public.flashlab_leaders where not hidden
  union all select 'techshop', 'money', user_id, nickname, money, updated_at from public.techshop_scores
  union all select game, board, user_id, name, score, updated_at from public.miron_scores;
grant select on public.miron_leaderboard to anon, authenticated;

create view public.miron_all_achievements with (security_invoker = on) as
  select user_id, game, ach, at from public.miron_achievements
  union all select user_id, 'hub', ach, at from public.hub_achievements;
grant select on public.miron_all_achievements to anon, authenticated;

-- общий зачёт: 100 очков за каждую игру, где ты есть в рейтинге, и 10 за каждое достижение
create view public.miron_top_overall with (security_invoker = on) as
  with g as (select user_id, count(distinct game)::int as games from public.miron_leaderboard where user_id is not null and score > 0 group by user_id),
       a as (select user_id, count(*)::int as ach from public.miron_all_achievements group by user_id)
  select g.user_id, coalesce(
           (select h.nick from public.hub_profiles h where h.id = g.user_id),
           (select l.name from public.miron_leaderboard l where l.user_id = g.user_id order by l.updated_at desc nulls last limit 1)) as name,
         g.games, coalesce(a.ach, 0) as ach, g.games * 100 + coalesce(a.ach, 0) * 10 as points
  from g left join a using (user_id);
grant select on public.miron_top_overall to anon, authenticated;

-- топ одной игры или общий: select * from miron_top('phonelogy', 'earned', 10); miron_top('all')
create or replace function public.miron_top(g text default 'all', b text default null, lim int default 10)
returns table (place int, user_id uuid, name text, score bigint)
language sql stable set search_path = public as $fn$
  select (row_number() over (order by s desc))::int, u, n, s from (
    select o.user_id as u, o.name as n, o.points::bigint as s from miron_top_overall o where g = 'all'
    union all
    select l.user_id, l.name, l.score from miron_leaderboard l
      where g <> 'all' and l.game = g
        and l.board = coalesce(b, case g when 'phonelogy' then 'earned' when 'cooking' then 'week:' || floor((extract(epoch from now()) / 86400 + 3) / 7)::int
                                         when 'signallost' then 'score' when 'hub' then 'xp' when 'techverse' then 'earned' when 'flashlab' then 'earned' when 'techshop' then 'money' else 'main' end)
  ) t order by s desc limit least(greatest(lim, 1), 100)
$fn$;
grant execute on function public.miron_top(text, text, int) to anon, authenticated;

-- ===== мой общий профиль: имя, игры, достижения =====
create or replace function public.miron_me() returns jsonb
language sql stable security definer set search_path = public as $fn$
  select jsonb_build_object(
    'id', auth.uid(),
    'anonymous', coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false),
    'nick', (select nick from hub_profiles where id = auth.uid()),
    'name', coalesce((select nick from hub_profiles where id = auth.uid()),
                     (select name from miron_leaderboard where user_id = auth.uid() order by updated_at desc nulls last limit 1)),
    'games', coalesce((select jsonb_object_agg(game || '.' || board, score) from miron_leaderboard where user_id = auth.uid()), '{}'::jsonb),
    'ach', (select count(*) from miron_all_achievements where user_id = auth.uid()),
    'overall', (select points from miron_top_overall where user_id = auth.uid()))
  where auth.uid() is not null
$fn$;
revoke all on function public.miron_me() from public, anon;
grant execute on function public.miron_me() to authenticated;

-- ===== объединение аккаунтов =====
-- Игра без почты создаёт анонимный аккаунт. Когда игрок входит по почте (или открывает игру, где уже есть
-- общий аккаунт), игра сначала просит код передачи от старого аккаунта (miron_handoff), потом от имени
-- нового вызывает miron_claim(code): всё старое переезжает в новый аккаунт. Где у нового уже есть своя строка
-- (например, профиль), остаётся строка нового, старая не удаляется.
create table if not exists public.miron_handoffs (
  code text primary key,
  from_id uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.miron_handoffs enable row level security;
revoke all on public.miron_handoffs from anon, authenticated;

create or replace function public.miron_handoff() returns text
language plpgsql volatile security definer set search_path = public, extensions as $fn$
declare c text;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from miron_handoffs where created_at < now() - interval '15 minutes' or from_id = auth.uid();
  c := md5(gen_random_uuid()::text || clock_timestamp()::text);
  insert into miron_handoffs (code, from_id) values (c, auth.uid());
  return c;
end $fn$;
revoke all on function public.miron_handoff() from public, anon;
grant execute on function public.miron_handoff() to authenticated;

create or replace function public.miron_claim(code text) returns int
language plpgsql volatile security definer set search_path = public as $fn$
declare
  me uuid := auth.uid(); old uuid; moved int := 0; n int; r record; pair text[];
  cols constant text[][] := array[
    ['profiles','id'], ['trades','from_id'], ['chat','user_id'], ['friends','user_id'], ['friends','friend_id'],
    ['clans','owner'], ['clan_members','user_id'], ['mods','author'], ['saves','user_id'], ['daily','user_id'],
    ['global_ev','user_id'], ['bugs','user_id'], ['events','user_id'], ['reviews','user_id'],
    ['signallost_scores','user_id'],
    ['cooking_profiles','id'], ['cooking_saves','id'], ['cooking_scores','uid'], ['cooking_recipes','author'],
    ['cooking_likes','uid'], ['cooking_reviews','author'], ['cooking_reviews','cafe'],
    ['hub_profiles','id'], ['hub_achievements','user_id'], ['hub_playtime','user_id'], ['hub_friends','a'], ['hub_friends','b'],
    ['hub_messages','from_id'], ['hub_messages','to_id'], ['hub_comments','profile_id'], ['hub_comments','author'],
    ['hub_groups','owner'], ['hub_group_members','user_id'], ['hub_group_messages','from_id'], ['hub_reactions','user_id'],
    ['hub_blocks','a'], ['hub_blocks','b'], ['hub_reports','from_id'], ['hub_wallet','user_id'], ['hub_blog_likes','user_id'],
    ['hub_blog_comments','author'], ['hub_reviews','user_id'], ['hub_media','user_id'], ['hub_gifts','from_id'], ['hub_gifts','to_id'],
    ['hub_trades','from_id'], ['hub_trades','to_id'], ['hub_market','seller'], ['hub_market','buyer'], ['hub_threads','user_id'],
    ['hub_posts','user_id'], ['hub_mods','user_id'], ['hub_mod_votes','user_id'], ['hub_mod_comments','user_id'], ['hub_poll_votes','user_id'],
    ['tv_saves','uid'], ['tv_leaders','uid'], ['tv_pair','uid'], ['tv_market','seller'], ['tv_market','buyer'],
    ['tv_gifts','sender'], ['tv_gifts','recipient'], ['tv_chat','uid'],
    ['flashlab_admins','uid'], ['flashlab_auction','seller'], ['flashlab_bans','uid'], ['flashlab_chat','uid'],
    ['flashlab_clan_members','uid'], ['flashlab_clans','owner'], ['flashlab_comments','uid'], ['flashlab_coop','guest'],
    ['flashlab_coop','host'], ['flashlab_daily','uid'], ['flashlab_dm','receiver'], ['flashlab_dm','sender'],
    ['flashlab_duels','a'], ['flashlab_duels','b'], ['flashlab_friends','a'], ['flashlab_friends','b'], ['flashlab_gchat','uid'],
    ['flashlab_gift_claims','uid'], ['flashlab_gifts','receiver'], ['flashlab_gifts','sender'], ['flashlab_leaders','uid'],
    ['flashlab_market','buyer'], ['flashlab_market','seller'], ['flashlab_post_likes','uid'], ['flashlab_posts','uid'],
    ['flashlab_profiles','uid'], ['flashlab_records','uid'], ['flashlab_reports','uid'], ['flashlab_save_hist','uid'],
    ['flashlab_saves','uid'], ['flashlab_slots','uid'], ['techshop_scores','user_id'], 
    ['miron_scores','user_id'], ['miron_achievements','user_id']];
begin
  if me is null then raise exception 'not signed in'; end if;
  delete from miron_handoffs h where h.code = miron_claim.code and h.created_at > now() - interval '15 minutes' returning h.from_id into old;
  if old is null then raise exception 'code not found'; end if;
  if old = me then return 0; end if;
  perform set_config('miron.merge', '1', true);
  foreach pair slice 1 in array cols loop
    if to_regclass('public.' || quote_ident(pair[1])) is null then continue; end if;
    for r in execute format('select ctid from public.%I where %I = $1', pair[1], pair[2]) using old loop
      begin
        execute format('update public.%I set %I = $1 where ctid = $2', pair[1], pair[2]) using me, r.ctid;
        get diagnostics n = row_count; moved := moved + n;
      exception when unique_violation or check_violation or foreign_key_violation then null;
      end;
    end loop;
  end loop;
  -- трансляция PhoneLogy хранит id комнаты = id игрока; старая комната просто устареет сама
  perform set_config('miron.merge', '0', true);
  return moved;
end $fn$;
revoke all on function public.miron_claim(text) from public, anon;
grant execute on function public.miron_claim(text) to authenticated;
