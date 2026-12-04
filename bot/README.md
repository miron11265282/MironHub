# @miron1126games_bot

Telegram-бот игр Мирона: игра дня, общий рейтинг, новости о релизах, посты в канал t.me/miron1126.

- `supabase/functions/miron-bot/` — сам бот (Supabase Edge Function, Deno). `games.ts` — список игр и вопросы игры дня.
- `../supabase/migrations/050_bot.sql` — таблицы `bot_*` (RLS включён, доступ только у функции).
- `.github/workflows/bot-deploy.yml` — выкладка при пуше в `bot/` на main: таблицы, функция, webhook, команды.
- `.github/workflows/bot-releases.yml` — раз в 10 минут отдаёт боту последние релизы.

Секреты репозитория: `SUPABASE_ACCESS_TOKEN`, `MIRON_BOT_TOKEN`.

Команды: /daily /top /games /releases /sub /me /nick /bug /idea /donate /lang.
Для админа: /admin /stats /ideas /bugs /post /broadcast /ban /unban.
Чтобы бот постил в канал, он должен быть админом канала с правом публикации. Релизы Miron Hub в канал не дублирует: их уже постит workflow Telegram.
