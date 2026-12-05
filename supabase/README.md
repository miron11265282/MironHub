# Supabase всех игр Мирона

Один проект Supabase (`zzpppkjjajuexqupcvbw`) на все игры: PhoneLogy, Signal Lost, CookingMiron1126, Miron1126Party, Miron Hub и Telegram-бот.
Вся схема лежит здесь, в `migrations/`. Файлы выполняются по порядку номеров, и каждый можно запускать сколько угодно раз: он создаёт недостающее и ничего не удаляет.

| Файл | Что внутри | Было раньше |
|---|---|---|
| `010_phonelogy.sql` | профиль и рейтинг, чат, обмен деталями, трансляции, друзья, кланы, моды, сохранения | `supabase.sql` + `supabase_v8.sql` |
| `020…023_hub_*.sql` | всё Miron Hub (`hub_*`), бакеты картинок, сохранений, модов | `hub.sql`, `hub2.sql`, `hub3.sql`, `hub4.sql` |
| `030_cooking.sql` | `cooking_*` | CookingMiron1126 `supabase/cooking.sql` |
| `040_signallost.sql` | `signallost_scores` | Signal Lost `tools/supabase_scores.sql` |
| `050_bot.sql` | `bot_*` (только для бота) | `bot/sql/bot.sql` |
| `055_techverse.sql` | `tv_*` (сохранения, рейтинг, рынок, подарки, чат TechVerse) | TechVerse `docs/supabase*.sql` (бывший проект oridtoghhmcgapevyrzw) |
| `056_flashlab.sql` | `flashlab_*` (Flash Lab) и `techshop_scores` | бывший проект oridtoghhmcgapevyrzw, создано `tools/ddl.mjs` |
| `060_miron.sql` | общий слой: один аккаунт, общий рейтинг, достижения всех игр, перенос прогресса | новое |

## Как применить

Само: при каждом пуше в `main`, который меняет `supabase/migrations/`, запускается workflow **Database** (`.github/workflows/db.yml`).
Вручную: GitHub → Actions → Database → Run workflow. Нужен секрет `SUPABASE_ACCESS_TOKEN`.

Без GitHub: открыть Supabase → SQL Editor → New query, вставить файлы по порядку (или один общий файл из папки проекта `supabase/ALL.sql`) → Run.

## Общий слой (060)

- **Аккаунт.** Все игры используют `shared/miron.js` (копия лежит в каждой игре). Сессия хранится в `localStorage['miron-auth']` в формате supabase-js, поэтому веб-версии игр и веб-Hub на `miron11265282.github.io` сразу видят один аккаунт. В десктопных сборках надо один раз войти по почте (кнопка «Аккаунт Miron»).
- **Перенос прогресса.** Игра без почты создаёт анонимный аккаунт. При входе по почте старый аккаунт отдаёт код (`miron_handoff`), новый его забирает (`miron_claim`), и все строки всех игр переезжают. Если у нового аккаунта уже есть своя строка (например, профиль), остаётся она, старая не удаляется.
- **Рейтинг.** Вид `miron_leaderboard` собирает рейтинги всех игр из их таблиц, `miron_top(game, board, lim)` отдаёт топ игры, `miron_top('all')` даёт общий зачёт (100 очков за игру, 10 за достижение). Для игр без своей таблицы есть `miron_scores`.
- **Достижения.** `miron_achievements (user_id, game, ach)`; достижения Hub остаются в `hub_achievements` и тоже видны в `miron_all_achievements`.
- **Профиль.** `miron_me()` возвращает имя (ник Hub, если есть), очки по играм, число достижений и общий зачёт.

## Что поменялось в защите

- PhoneLogy `trades`: отметить обмен «забран» может только получатель (раньше мог кто угодно).
- Signal Lost: у счёта есть владелец `user_id`; чужой счёт больше нельзя переписать. Старые строки без владельца забирает тот, кто первым отправит счёт с тем же id сохранения.
- Все `create policy` теперь с `drop policy if exists`, публикация realtime в `do`-блоке: повторный запуск больше не падает.

## Проверка

Схему проверял на локальном Postgres (PGlite) с заглушками `auth`/`storage`: сначала старые файлы как есть, потом все миграции дважды, потом сценарии RLS и переноса аккаунта.
