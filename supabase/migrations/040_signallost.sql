-- Signal Lost: рейтинг. Было: tools/supabase_scores.sql.
-- Изменение: раньше любой мог переписать чужой счёт (вставка и правка без входа).
-- Теперь у строки есть владелец user_id: писать может только он. Старые строки без владельца
-- забирает себе первый, кто войдёт с тем же pid (это id сохранения в игре), так что старые рекорды не теряются.
set search_path = public;

create table if not exists public.signallost_scores (
  pid text primary key check (char_length(pid) between 4 and 24),
  name text not null check (char_length(name) between 1 and 16),
  score integer not null check (score between 0 and 20000),
  updated_at timestamptz not null default now()
);
alter table public.signallost_scores add column if not exists user_id uuid references auth.users on delete set null default auth.uid();
create index if not exists signallost_scores_user on public.signallost_scores (user_id);
create index if not exists signallost_scores_top on public.signallost_scores (score desc);
alter table public.signallost_scores enable row level security;

drop policy if exists "scores readable" on public.signallost_scores;
drop policy if exists "scores insert" on public.signallost_scores;
drop policy if exists "scores update" on public.signallost_scores;
create policy "scores readable" on public.signallost_scores for select using (true);
create policy "scores insert" on public.signallost_scores for insert with check ((select auth.uid()) is not null and user_id = (select auth.uid()));
create policy "scores update" on public.signallost_scores for update
  using (user_id = (select auth.uid()) or user_id is null)
  with check (user_id = (select auth.uid()));
