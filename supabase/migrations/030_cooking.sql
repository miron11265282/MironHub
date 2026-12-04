-- CookingMiron1126: профиль, облачное сохранение, турнир недели, рецепты, лайки, отзывы о кафе.
-- Было: cooking/supabase/cooking.sql. Теперь повторный запуск безопасен.
create table if not exists public.cooking_profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 24),
  cafe text not null default '' check (char_length(cafe) <= 28),
  level int not null default 0, served int not null default 0, stars3 int not null default 0,
  rating real not null default 3, day int not null default 1, dishes int not null default 0,
  look jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now()
);
create table if not exists public.cooking_saves (
  id uuid primary key references auth.users on delete cascade,
  data jsonb not null, updated_at timestamptz not null default now()
);
create table if not exists public.cooking_scores (
  uid uuid references auth.users on delete cascade, week int not null,
  name text not null check (char_length(name) between 1 and 24), score int not null default 0,
  updated_at timestamptz not null default now(), primary key (uid, week)
);
create table if not exists public.cooking_recipes (
  id bigint generated always as identity primary key,
  author uuid not null references auth.users on delete cascade default auth.uid(),
  author_name text not null check (char_length(author_name) between 1 and 24),
  name text not null check (char_length(name) between 2 and 40),
  spec jsonb not null, created_at timestamptz not null default now()
);
create table if not exists public.cooking_likes (
  uid uuid not null references auth.users on delete cascade default auth.uid(),
  recipe bigint not null references public.cooking_recipes on delete cascade, primary key (uid, recipe)
);
create table if not exists public.cooking_reviews (
  id bigint generated always as identity primary key,
  cafe uuid not null references auth.users on delete cascade,
  author uuid not null references auth.users on delete cascade default auth.uid(),
  author_name text not null check (char_length(author_name) between 1 and 24),
  stars int not null check (stars between 1 and 5),
  text text not null default '' check (char_length(text) <= 140), created_at timestamptz not null default now()
);
create index if not exists cooking_scores_week on public.cooking_scores (week, score desc);
create index if not exists cooking_reviews_cafe on public.cooking_reviews (cafe, created_at desc);

alter table public.cooking_profiles enable row level security;
alter table public.cooking_saves enable row level security;
alter table public.cooking_scores enable row level security;
alter table public.cooking_recipes enable row level security;
alter table public.cooking_likes enable row level security;
alter table public.cooking_reviews enable row level security;

drop policy if exists "cp read" on public.cooking_profiles;
create policy "cp read" on public.cooking_profiles for select using (true);
drop policy if exists "cp write" on public.cooking_profiles;
create policy "cp write" on public.cooking_profiles for insert with check ((select auth.uid()) = id);
drop policy if exists "cp update" on public.cooking_profiles;
create policy "cp update" on public.cooking_profiles for update using ((select auth.uid()) = id);
drop policy if exists "cs own read" on public.cooking_saves;
create policy "cs own read" on public.cooking_saves for select using ((select auth.uid()) = id);
drop policy if exists "cs own write" on public.cooking_saves;
create policy "cs own write" on public.cooking_saves for insert with check ((select auth.uid()) = id);
drop policy if exists "cs own update" on public.cooking_saves;
create policy "cs own update" on public.cooking_saves for update using ((select auth.uid()) = id);
drop policy if exists "csc read" on public.cooking_scores;
create policy "csc read" on public.cooking_scores for select using (true);
drop policy if exists "csc write" on public.cooking_scores;
create policy "csc write" on public.cooking_scores for insert with check ((select auth.uid()) = uid);
drop policy if exists "csc update" on public.cooking_scores;
create policy "csc update" on public.cooking_scores for update using ((select auth.uid()) = uid);
drop policy if exists "cr read" on public.cooking_recipes;
create policy "cr read" on public.cooking_recipes for select using (true);
drop policy if exists "cr write" on public.cooking_recipes;
create policy "cr write" on public.cooking_recipes for insert with check ((select auth.uid()) = author);
drop policy if exists "cr delete" on public.cooking_recipes;
create policy "cr delete" on public.cooking_recipes for delete using ((select auth.uid()) = author);
drop policy if exists "cl read" on public.cooking_likes;
create policy "cl read" on public.cooking_likes for select using (true);
drop policy if exists "cl write" on public.cooking_likes;
create policy "cl write" on public.cooking_likes for insert with check ((select auth.uid()) = uid);
drop policy if exists "cl delete" on public.cooking_likes;
create policy "cl delete" on public.cooking_likes for delete using ((select auth.uid()) = uid);
drop policy if exists "crv read" on public.cooking_reviews;
create policy "crv read" on public.cooking_reviews for select using (true);
drop policy if exists "crv write" on public.cooking_reviews;
create policy "crv write" on public.cooking_reviews for insert with check ((select auth.uid()) = author and author <> cafe);
drop policy if exists "crv delete" on public.cooking_reviews;
create policy "crv delete" on public.cooking_reviews for delete using ((select auth.uid()) = author);
