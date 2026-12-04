// @miron1126games_bot: релизы, рейтинг, игра дня. Telegram шлёт сюда webhook,
// GitHub Actions раз в 10 минут присылает свежие релизы на /releases.
import { createClient } from "jsr:@supabase/supabase-js@2";
import { byId, byRepo, daily, GAMES } from "./games.ts";

const TOKEN = Deno.env.get("TG_TOKEN") ?? "";
const ADMIN = Number(Deno.env.get("ADMIN_ID") || "1044018403");
const CHANNEL = Deno.env.get("CHANNEL") ?? "@miron1126";
const DONATE = "https://www.donationalerts.com/r/miron11265282";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

async function sha(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

// ---------- Telegram ----------
async function tg(method: string, body: Record<string, unknown>) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({ ok: false }));
  if (!j.ok) console.log(method, JSON.stringify(j).slice(0, 300));
  return j;
}
// Ночью (23:00–9:00 по Екатеринбургу) без звука
const quiet = () => { const h = (new Date().getUTCHours() + 5) % 24; return h >= 23 || h < 9; };
const send = (chat: number | string, text: string, extra: Record<string, unknown> = {}) =>
  tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML", disable_web_page_preview: true, disable_notification: quiet(), ...extra });
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---------- время ----------
// День игры начинается в 9:00 по Екатеринбургу (UTC+5) = 04:00 UTC
const dayKey = (shift = 0) => new Date(Date.now() - 4 * 3600e3 + shift * 86400e3).toISOString().slice(0, 10);

// ---------- пользователи ----------
type User = { id: number; name: string; lang: string; subs: string[]; notify: boolean; nick: string | null; streak: number; best: number; last_day: string | null; banned: boolean };
async function getUser(from: { id: number; first_name?: string; username?: string; language_code?: string }): Promise<User> {
  const { data } = await db.from("bot_users").select("*").eq("id", from.id).maybeSingle();
  const name = from.username ? "@" + from.username : (from.first_name ?? "игрок");
  if (data) { db.from("bot_users").update({ last_seen: new Date().toISOString(), name }).eq("id", from.id).then(); return data as User; }
  const u = { id: from.id, name, lang: from.language_code?.startsWith("ru") || !from.language_code ? "ru" : "en" };
  const { data: ins } = await db.from("bot_users").insert(u).select("*").single();
  return ins as User;
}
const L = (u: User) => (ru: string, en: string) => (u.lang === "en" ? en : ru);

function menu(u: User) {
  const t = L(u);
  return { keyboard: [[{ text: t("Игра дня", "Daily game") }, { text: t("Топ", "Top") }], [{ text: t("Игры", "Games") }, { text: t("Релизы", "Releases") }], [{ text: t("Подписка", "Alerts") }, { text: t("Канал", "Channel") }]], resize_keyboard: true, is_persistent: true };
}

// ---------- экраны ----------
async function start(chat: number, u: User) {
  const t = L(u);
  await send(chat, t(
    `Привет, ${esc(u.name)}. Я бот игр Мирона.\n\nКаждый день тут новая мини-игра, есть общий рейтинг и новости о релизах. Жми кнопки снизу.`,
    `Hi, ${esc(u.name)}. I'm the bot for Miron's games.\n\nThere's a new mini-game every day, a shared leaderboard and release news. Use the buttons below.`,
  ), { reply_markup: menu(u) });
}

async function games(chat: number, u: User, priv: boolean) {
  const t = L(u);
  const lines = GAMES.map((g) => `<b>${g.name}</b>\n${t(g.ru, g.en)}`).join("\n\n");
  const kb = GAMES.map((g) => {
    const row: unknown[] = [{ text: g.name, url: g.site }];
    if (g.play) row.push(priv ? { text: t("Играть", "Play"), web_app: { url: g.play } } : { text: t("Играть", "Play"), url: g.play });
    return row;
  });
  await send(chat, lines, { reply_markup: { inline_keyboard: kb } });
}

async function releases(chat: number, u: User) {
  const t = L(u);
  const { data } = await db.from("bot_seen").select("repo,tag,at").order("at", { ascending: false });
  if (!data?.length) return send(chat, t("Пока не знаю ни одного релиза. Загляни через 10 минут.", "No releases known yet. Check back in 10 minutes."));
  const lines = data.map((r) => { const g = byRepo(r.repo); return `<b>${g?.name ?? r.repo}</b> ${esc(r.tag)}  <a href="https://github.com/miron11265282/${r.repo}/releases/tag/${encodeURIComponent(r.tag)}">${t("скачать", "download")}</a>`; });
  await send(chat, t("Последние версии:\n\n", "Latest versions:\n\n") + lines.join("\n"));
}

// ---------- рейтинг ----------
type Row = { name: string; score: number };
async function topOf(id: string): Promise<Row[] | null> {
  const pick = (d: unknown, n: string, s: string) => ((d as Record<string, unknown>[]) ?? []).map((x) => ({ name: String(x[n] ?? "?"), score: Number(x[s] ?? 0) }));
  try {
    if (id === "phonelogy") { const { data, error } = await db.from("profiles").select("name,earned").order("earned", { ascending: false }).limit(10); if (error) throw error; return pick(data, "name", "earned"); }
    if (id === "signallost") { const { data, error } = await db.from("signallost_scores").select("name,score").order("score", { ascending: false }).limit(10); if (error) throw error; return pick(data, "name", "score"); }
    if (id === "cooking") {
      const { data: w } = await db.from("cooking_scores").select("week").order("week", { ascending: false }).limit(1);
      if (!w?.length) return [];
      const { data, error } = await db.from("cooking_scores").select("name,score").eq("week", w[0].week).order("score", { ascending: false }).limit(10); if (error) throw error; return pick(data, "name", "score");
    }
    if (id === "hub") { const { data, error } = await db.from("hub_profiles").select("nick,xp").order("xp", { ascending: false }).limit(10); if (error) throw error; return pick(data, "nick", "xp"); }
    if (id.startsWith("daily")) {
      const span = id === "daily_d" ? 0 : id === "daily_w" ? 6 : 3650;
      const { data, error } = await db.from("bot_daily").select("uid,name,pts").gte("day", dayKey(-span)); if (error) throw error;
      const m = new Map<number, Row>();
      for (const r of data ?? []) { const x = m.get(r.uid) ?? { name: r.name, score: 0 }; x.score += r.pts; m.set(r.uid, x); }
      return [...m.values()].filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 10);
    }
  } catch (e) { console.log("top", id, e); return null; }
  return null;
}
function topKb(u: User) {
  const t = L(u);
  return { inline_keyboard: [
    [{ text: t("Игра дня: сегодня", "Daily: today"), callback_data: "t:daily_d" }, { text: t("неделя", "week"), callback_data: "t:daily_w" }, { text: t("всё время", "all time"), callback_data: "t:daily_a" }],
    [{ text: "PhoneLogy", callback_data: "t:phonelogy" }, { text: "Signal Lost", callback_data: "t:signallost" }],
    [{ text: "Cooking", callback_data: "t:cooking" }, { text: "Miron Hub", callback_data: "t:hub" }],
  ] };
}
async function topText(id: string, u: User) {
  const t = L(u);
  const title: Record<string, string> = { daily_d: t("Игра дня, сегодня", "Daily game, today"), daily_w: t("Игра дня, неделя", "Daily game, week"), daily_a: t("Игра дня, всё время", "Daily game, all time"), phonelogy: "PhoneLogy", signallost: "Signal Lost", cooking: t("CookingMiron1126, эта неделя", "CookingMiron1126, this week"), hub: "Miron Hub (XP)" };
  const rows = await topOf(id);
  let s = `<b>${title[id] ?? id}</b>\n\n`;
  if (rows === null) s += t("Рейтинг сейчас недоступен.", "Leaderboard is unavailable right now.");
  else if (!rows.length) s += t("Пока пусто. Будь первым.", "Empty so far. Be the first.");
  else s += rows.map((r, i) => `${i + 1}. ${esc(r.name)}  <b>${r.score}</b>`).join("\n");
  const me = id.startsWith("daily") ? u.name : u.nick;
  if (rows?.length && me) {
    const i = rows.findIndex((r) => r.name.toLowerCase() === me.toLowerCase());
    s += "\n\n" + (i >= 0 ? t(`Ты на ${i + 1} месте.`, `You're #${i + 1}.`) : t("Тебя пока нет в топ-10.", "You're not in the top 10 yet."));
  } else if (!id.startsWith("daily") && !u.nick) s += "\n\n" + t("Чтобы видеть своё место, напиши /nick и ник из игры.", "To see your place, send /nick and your in-game name.");
  return s;
}

// ---------- игра дня ----------
const PTS = [10, 6, 3];
async function dailyShow(chat: number, u: User) {
  const t = L(u);
  const day = dayKey();
  const g = daily(day);
  const { data: st } = await db.from("bot_daily").select("*").eq("day", day).eq("uid", u.id).maybeSingle();
  if (st?.done) return send(chat, t(`Сегодня ты уже сыграл: ${st.won ? `+${st.pts} очков` : "не угадал"}. Новая игра в 9:00 по Екатеринбургу.`, `You've played today: ${st.won ? `+${st.pts} pts` : "no luck"}. Next game at 9:00 Yekaterinburg time.`), { reply_markup: { inline_keyboard: [[{ text: t("Рейтинг дня", "Today's top"), callback_data: "t:daily_d" }]] } });
  const tried: number[] = st?.state?.tried ?? [];
  const left = 3 - (st?.tries ?? 0);
  if (g.kind === "num") {
    const kb = [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]].map((r) => r.filter((n) => !tried.includes(n)).map((n) => ({ text: String(n), callback_data: `d:${day}:${n}` })));
    return send(chat, t(`<b>Игра дня: код замка</b>\nЯ загадал число от 1 до 10. Попыток: ${left}. После промаха подскажу, больше или меньше.`, `<b>Daily game: lock code</b>\nI picked a number from 1 to 10. Tries: ${left}. After a miss I'll say higher or lower.`), { reply_markup: { inline_keyboard: kb } });
  }
  const head = g.kind === "fault" ? t("Игра дня: угадай поломку", "Daily game: guess the fault") : t("Игра дня: викторина", "Daily game: quiz");
  const kb = g.opts.map((o, i) => (tried.includes(i) ? null : [{ text: t(o[0], o[1]), callback_data: `d:${day}:${i}` }])).filter(Boolean);
  await send(chat, `<b>${head}</b>\n${t(g.ru, g.en)}\n\n${t("Попыток", "Tries")}: ${left}`, { reply_markup: { inline_keyboard: kb } });
}

async function dailyAnswer(cb: Cb, u: User, day: string, pick: number) {
  const t = L(u);
  const chat = cb.message!.chat;
  const priv = chat.type === "private";
  if (day !== dayKey()) return tg("answerCallbackQuery", { callback_query_id: cb.id, text: t("Это вчерашняя игра. Открой новую: «Игра дня».", "That's yesterday's game. Open the new one: Daily game."), show_alert: true });
  const g = daily(day);
  const { data: st0 } = await db.from("bot_daily").select("*").eq("day", day).eq("uid", u.id).maybeSingle();
  const st = st0 ?? { day, uid: u.id, name: u.name, tries: 0, won: false, done: false, pts: 0, state: { tried: [] } };
  if (st.done) return tg("answerCallbackQuery", { callback_query_id: cb.id, text: t("Ты уже сыграл сегодня.", "You've already played today."), show_alert: true });
  const tried: number[] = st.state?.tried ?? [];
  if (tried.includes(pick)) return tg("answerCallbackQuery", { callback_query_id: cb.id });
  const ok = g.kind === "num" ? pick === g.secret : pick === g.ans;
  tried.push(pick);
  st.tries += 1; st.state = { tried }; st.name = u.name;
  let msg: string;
  if (ok) { st.won = true; st.done = true; st.pts = PTS[st.tries - 1]; msg = t(`Верно! +${st.pts} очков.`, `Correct! +${st.pts} pts.`); }
  else if (st.tries >= 3) {
    st.done = true;
    const right = g.kind === "num" ? String(g.secret) : t(g.opts[g.ans][0], g.opts[g.ans][1]);
    msg = t(`Попытки кончились. Ответ: ${right}.`, `Out of tries. Answer: ${right}.`);
  } else {
    const hint = g.kind === "num" ? (g.secret > pick ? t(" Нужно больше.", " Go higher.") : t(" Нужно меньше.", " Go lower.")) : "";
    msg = t(`Мимо.${hint} Осталось попыток: ${3 - st.tries}.`, `Miss.${hint} Tries left: ${3 - st.tries}.`);
  }
  await db.from("bot_daily").upsert(st);
  if (st.done) {
    const streak = u.last_day === dayKey(-1) ? u.streak + 1 : u.last_day === day ? u.streak : 1;
    await db.from("bot_users").update({ streak, best: Math.max(u.best, streak), last_day: day }).eq("id", u.id);
    if (streak > 1) msg += t(` Серия: ${streak} дн.`, ` Streak: ${streak} days.`);
  }
  if (priv) {
    // В личке обновляю сообщение: убираю нажатую кнопку или всю клавиатуру
    const kb = st.done ? [] : (cb.message!.reply_markup?.inline_keyboard ?? []).map((r) => r.filter((b) => b.callback_data !== cb.data)).filter((r) => r.length);
    await tg("editMessageReplyMarkup", { chat_id: chat.id, message_id: cb.message!.message_id, reply_markup: { inline_keyboard: kb } });
    await tg("answerCallbackQuery", { callback_query_id: cb.id });
    await send(chat.id, msg, st.done ? { reply_markup: { inline_keyboard: [[{ text: t("Рейтинг дня", "Today's top"), callback_data: "t:daily_d" }]] } } : {});
  } else {
    // В группе каждый играет сам за себя, ответ во всплывашке
    await tg("answerCallbackQuery", { callback_query_id: cb.id, text: msg, show_alert: true });
    if (st.won) await send(chat.id, t(`${esc(u.name)} угадал с ${st.tries}-й попытки.`, `${esc(u.name)} got it on try ${st.tries}.`));
  }
}

// ---------- подписки ----------
function subsKb(u: User) {
  const t = L(u);
  const rows = GAMES.map((g) => [{ text: `${u.subs.includes(g.id) ? "✓" : "·"} ${g.name}`, callback_data: `s:${g.id}` }]);
  rows.unshift([{ text: u.notify ? t("Уведомления: вкл", "Alerts: on") : t("Уведомления: выкл", "Alerts: off"), callback_data: "n" }]);
  rows.push([{ text: u.lang === "en" ? "Русский" : "English", callback_data: "l" }]);
  return { inline_keyboard: rows };
}
const subsText = (u: User) => L(u)("Новые версии игр буду присылать в личку. Выбери, какие игры интересны.", "I'll DM you new game versions. Pick the games you care about.");

async function me(chat: number, u: User) {
  const t = L(u);
  const { data } = await db.from("bot_daily").select("pts,won").eq("uid", u.id);
  const pts = (data ?? []).reduce((a, r) => a + r.pts, 0), wins = (data ?? []).filter((r) => r.won).length;
  const badge = u.best >= 30 ? t("Месяц подряд", "A month straight") : u.best >= 7 ? t("Неделя подряд", "A week straight") : u.best >= 3 ? t("Три дня подряд", "Three days straight") : "";
  await send(chat, t(
    `<b>${esc(u.name)}</b>\nОчки игры дня: ${pts}\nПобед: ${wins}\nСерия: ${u.streak} (лучшая ${u.best})${badge ? `\nЗначок: ${badge}` : ""}\nНик в играх: ${u.nick ? esc(u.nick) : "не указан, /nick"}`,
    `<b>${esc(u.name)}</b>\nDaily points: ${pts}\nWins: ${wins}\nStreak: ${u.streak} (best ${u.best})${badge ? `\nBadge: ${badge}` : ""}\nIn-game name: ${u.nick ? esc(u.nick) : "not set, /nick"}`,
  ));
}

// ---------- админ ----------
async function admin(chat: number, cmd: string, arg: string) {
  if (cmd === "/stats") {
    const c = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
    const all = await c(db.from("bot_users").select("*", { count: "exact", head: true }));
    const week = await c(db.from("bot_users").select("*", { count: "exact", head: true }).gte("last_seen", new Date(Date.now() - 7 * 86400e3).toISOString()));
    const subs = await c(db.from("bot_users").select("*", { count: "exact", head: true }).eq("notify", true));
    const today = await c(db.from("bot_daily").select("*", { count: "exact", head: true }).eq("day", dayKey()));
    return send(chat, `Пользователей: ${all}\nЗаходили за неделю: ${week}\nС уведомлениями: ${subs}\nИграли сегодня: ${today}`);
  }
  if (cmd === "/ideas" || cmd === "/bugs") {
    const { data } = await db.from("bot_notes").select("uid,text,created_at").eq("kind", cmd === "/ideas" ? "idea" : "bug").order("id", { ascending: false }).limit(15);
    return send(chat, data?.length ? data.map((n) => `${n.created_at.slice(5, 16).replace("T", " ")}  <code>${n.uid}</code>\n${esc(n.text)}`).join("\n\n") : "Пусто.");
  }
  if (cmd === "/post") { if (!arg) return send(chat, "/post текст"); const r = await send(CHANNEL, esc(arg)); return send(chat, r.ok ? "Опубликовано в канале." : "Не вышло. Бот админ канала?"); }
  if (cmd === "/broadcast") {
    if (!arg) return send(chat, "/broadcast текст");
    await db.from("bot_kv").upsert({ k: "pending_broadcast", v: { text: arg } });
    const { count } = await db.from("bot_users").select("*", { count: "exact", head: true }).eq("banned", false);
    return send(chat, `Отправить всем (${count ?? 0})?\n\n${esc(arg)}`, { reply_markup: { inline_keyboard: [[{ text: "Да, отправить", callback_data: "b:yes" }, { text: "Отмена", callback_data: "b:no" }]] } });
  }
  if (cmd === "/ban" || cmd === "/unban") { const id = Number(arg); if (!id) return send(chat, `${cmd} id`); await db.from("bot_users").update({ banned: cmd === "/ban" }).eq("id", id); return send(chat, "Готово."); }
  if (cmd === "/admin") return send(chat, "/stats, /ideas, /bugs, /post текст, /broadcast текст, /ban id, /unban id, /release (проверить релизы сейчас)");
}
async function broadcast(text: string) {
  let n = 0, from = 0;
  for (;;) {
    const { data } = await db.from("bot_users").select("id").eq("banned", false).range(from, from + 999);
    if (!data?.length) break;
    for (const r of data) { const j = await send(r.id, esc(text)); if (j.ok) n++; await new Promise((s) => setTimeout(s, 40)); }
    from += 1000;
  }
  return n;
}

// ---------- релизы (из GitHub Actions) ----------
type Rel = { repo: string; tag: string; name?: string; url: string; body?: string };
async function onReleases(list: Rel[]) {
  const { data: seen } = await db.from("bot_seen").select("repo,tag");
  const first = !seen?.length;
  const out: string[] = [];
  for (const r of list) {
    const g = byRepo(r.repo); if (!g || !r.tag) continue;
    const old = seen?.find((s) => s.repo === g.repo);
    if (old?.tag === r.tag) continue;
    await db.from("bot_seen").upsert({ repo: g.repo, tag: r.tag, at: new Date().toISOString() });
    if (first || !old) continue; // первый запуск: просто запоминаю текущие версии, без спама
    out.push(g.repo + " " + r.tag);
    const notes = (r.body ?? "").split("\n").map((s) => s.replace(/^[\s*\-#>]+/, "").replace(/\*\*/g, "").trim()).filter((s) => s.length > 3 && !/^!\[|^<|^https?:/.test(s)).slice(0, 5);
    const text = (ru: boolean) => `<b>${g.name} ${esc(r.tag)}</b>\n${notes.map((s) => "· " + esc(s.slice(0, 160))).join("\n")}\n\n<a href="${r.url}">${ru ? "Скачать" : "Download"}</a>${g.play ? ` · <a href="${g.play}">${ru ? "Играть в браузере" : "Play in browser"}</a>` : ""}`;
    const img = `https://opengraph.githubassets.com/${Date.now()}/miron11265282/${g.repo}`;
    if (g.channel) {
      const p = await tg("sendPhoto", { chat_id: CHANNEL, photo: img, caption: text(true).slice(0, 1024), parse_mode: "HTML", disable_notification: quiet() });
      if (!p.ok) await send(CHANNEL, text(true));
    }
    const { data: users } = await db.from("bot_users").select("id,lang,subs").eq("notify", true).eq("banned", false).contains("subs", [g.id]);
    for (const u of users ?? []) { await send(u.id, text(u.lang !== "en")); await new Promise((s) => setTimeout(s, 40)); }
  }
  return { first, posted: out };
}

// ---------- обработка апдейтов ----------
type Msg = { message_id: number; chat: { id: number; type: string }; from?: { id: number; first_name?: string; username?: string; language_code?: string }; text?: string; reply_markup?: { inline_keyboard: { text: string; callback_data?: string }[][] } };
type Cb = { id: string; from: { id: number; first_name?: string; username?: string; language_code?: string }; message?: Msg; data?: string };

async function onMessage(m: Msg) {
  if (!m.from || !m.text) return;
  const u = await getUser(m.from);
  if (u.banned) return;
  const chat = m.chat.id, priv = m.chat.type === "private";
  const t = L(u);
  const raw = m.text.trim();
  const [c0, ...rest] = raw.split(/\s+/);
  const cmd = c0.toLowerCase().replace(/@miron1126games_bot$/, "");
  const arg = rest.join(" ").trim();
  const isAdmin = ADMIN && m.from.id === ADMIN;

  if (cmd === "/start") return start(chat, u);
  if (cmd === "/help") return send(chat, t(
    "/daily игра дня\n/donate поддержать\n/top рейтинг\n/games игры\n/releases версии\n/sub уведомления\n/me профиль\n/nick ник из игр\n/bug сообщить о баге\n/idea предложить идею\n/lang язык",
    "/daily daily game\n/donate support\n/top leaderboard\n/games games\n/releases versions\n/sub alerts\n/me profile\n/nick in-game name\n/bug report a bug\n/idea suggest an idea\n/lang language"));
  if (cmd === "/daily" || raw === "Игра дня" || raw === "Daily game") return dailyShow(chat, u);
  if (cmd === "/top" || raw === "Топ" || raw === "Top") return send(chat, await topText("daily_d", u), { reply_markup: topKb(u) });
  if (cmd === "/games" || raw === "Игры" || raw === "Games") return games(chat, u, priv);
  if (cmd === "/releases" || raw === "Релизы" || raw === "Releases") return releases(chat, u);
  if (cmd === "/sub" || raw === "Подписка" || raw === "Alerts") return send(chat, subsText(u), { reply_markup: subsKb(u) });
  if (cmd === "/channel" || raw === "Канал" || raw === "Channel") return send(chat, t("Канал Мирона: новости, скриншоты, планы.", "Miron's channel: news, screenshots, plans."), { reply_markup: { inline_keyboard: [[{ text: "t.me/miron1126", url: "https://t.me/miron1126" }], [{ text: t("Поддержать", "Support"), url: DONATE }]] } });
  if (cmd === "/me") return me(chat, u);
  if (cmd === "/donate") return send(chat, t("Если хочешь поддержать игры:", "If you'd like to support the games:"), { reply_markup: { inline_keyboard: [[{ text: "DonationAlerts", url: DONATE }]] } });
  if (cmd === "/lang") { const lang = u.lang === "en" ? "ru" : "en"; await db.from("bot_users").update({ lang }).eq("id", u.id); u.lang = lang; return send(chat, lang === "en" ? "Language: English" : "Язык: русский", { reply_markup: menu(u) }); }
  if (cmd === "/nick") {
    const nick = arg.slice(0, 24);
    await db.from("bot_users").update({ nick: nick || null }).eq("id", u.id);
    return send(chat, nick ? t(`Запомнил ник: ${esc(nick)}. Теперь в /top видно твоё место.`, `Saved: ${esc(nick)}. /top now shows your place.`) : t("Напиши так: /nick ТвойНик", "Send it like this: /nick YourName"));
  }
  if (cmd === "/bug" || cmd === "/idea") {
    if (arg.length < 5) return send(chat, cmd === "/bug" ? t("Опиши баг после команды: /bug в PhoneLogy вылетает при…", "Describe it after the command: /bug PhoneLogy crashes when…") : t("Напиши идею после команды: /idea добавить…", "Write it after the command: /idea add…"));
    await db.from("bot_notes").insert({ uid: u.id, kind: cmd.slice(1), text: arg.slice(0, 2000) });
    if (ADMIN) await send(ADMIN, `${cmd === "/bug" ? "Баг" : "Идея"} от ${esc(u.name)} (<code>${u.id}</code>):\n${esc(arg.slice(0, 2000))}`);
    return send(chat, t("Спасибо, передал Мирону.", "Thanks, sent to Miron."));
  }
  if (isAdmin && ["/stats", "/ideas", "/bugs", "/post", "/broadcast", "/ban", "/unban", "/admin"].includes(cmd)) return admin(chat, cmd, arg);
  // пасхалки
  if (raw === "1126") return send(chat, t("11:26. Самое время что-нибудь починить.", "11:26. Perfect time to fix something."));
  if (cmd === "/petrovich") return send(chat, t("«Не тот винт крутишь. Вон тот, длинный. Он всегда длинный.»", "\"Wrong screw. That one, the long one. It's always the long one.\""));
  if (priv && !raw.startsWith("/")) return send(chat, t("Не понял. Жми кнопки снизу или /help.", "Didn't get that. Use the buttons below or /help."), { reply_markup: menu(u) });
}

async function onCallback(cb: Cb) {
  const u = await getUser(cb.from);
  if (u.banned || !cb.data || !cb.message) return tg("answerCallbackQuery", { callback_query_id: cb.id });
  const [k, a, b] = cb.data.split(":");
  const chat = cb.message.chat.id, mid = cb.message.message_id;
  if (k === "d") return dailyAnswer(cb, u, a, Number(b));
  if (k === "t") {
    await tg("editMessageText", { chat_id: chat, message_id: mid, text: await topText(a, u), parse_mode: "HTML", reply_markup: topKb(u), disable_web_page_preview: true });
    return tg("answerCallbackQuery", { callback_query_id: cb.id });
  }
  if (k === "s" || k === "n" || k === "l") {
    if (k === "s") u.subs = u.subs.includes(a) ? u.subs.filter((x) => x !== a) : [...u.subs, a];
    if (k === "n") u.notify = !u.notify;
    if (k === "l") u.lang = u.lang === "en" ? "ru" : "en";
    await db.from("bot_users").update({ subs: u.subs, notify: u.notify, lang: u.lang }).eq("id", u.id);
    await tg("editMessageText", { chat_id: chat, message_id: mid, text: subsText(u), reply_markup: subsKb(u) });
    return tg("answerCallbackQuery", { callback_query_id: cb.id });
  }
  if (k === "b" && ADMIN && cb.from.id === ADMIN) {
    const { data } = await db.from("bot_kv").select("v").eq("k", "pending_broadcast").maybeSingle();
    await db.from("bot_kv").delete().eq("k", "pending_broadcast");
    await tg("editMessageReplyMarkup", { chat_id: chat, message_id: mid, reply_markup: { inline_keyboard: [] } });
    await tg("answerCallbackQuery", { callback_query_id: cb.id });
    if (a !== "yes" || !data) return send(chat, "Отменено.");
    const n = await broadcast(data.v.text);
    return send(chat, `Отправлено: ${n}.`);
  }
  return tg("answerCallbackQuery", { callback_query_id: cb.id });
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  if (req.method !== "POST") return new Response("ok");
  if (url.pathname.endsWith("/releases")) {
    if (req.headers.get("x-cron-key") !== await sha(TOKEN + ":cron")) return new Response("no", { status: 401 });
    const res = await onReleases(await req.json());
    return Response.json(res);
  }
  if (req.headers.get("x-telegram-bot-api-secret-token") !== (await sha(TOKEN + ":hook")).slice(0, 48)) return new Response("no", { status: 401 });
  const up = await req.json();
  try {
    if (up.message) await onMessage(up.message);
    else if (up.callback_query) await onCallback(up.callback_query);
  } catch (e) { console.log("err", e); }
  return new Response("ok");
});
