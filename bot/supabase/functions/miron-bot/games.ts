// Игры, ссылки и задания для игры дня.
export type Game = { id: string; repo: string; name: string; ru: string; en: string; site: string; play?: string; channel: boolean };

const IO = "https://miron11265282.github.io/";
export const GAMES: Game[] = [
  { id: "phonelogy", repo: "PhoneLogy-Miron1126", name: "PhoneLogy", ru: "Чинишь телефоны в своей мастерской: разборка, пайка, клиенты, взлом.", en: "Fix phones in your own workshop: teardown, soldering, clients, hacking.", site: IO + "PhoneLogy-Miron1126/", play: IO + "PhoneLogy-Miron1126/play/", channel: true },
  { id: "signallost", repo: "SignalLost-Miron1126", name: "Signal Lost", ru: "Детектив: восстанавливаешь стёртые данные со старых телефонов.", en: "Detective story: recover wiped data from old phones.", site: IO + "SignalLost-Miron1126/", play: IO + "SignalLost-Miron1126/play/", channel: true },
  { id: "cooking", repo: "CookingMiron1126", name: "CookingMiron1126", ru: "Своё кафе: готовишь, подаёшь, открываешь рецепты.", en: "Your own cafe: cook, serve, unlock recipes.", site: IO + "CookingMiron1126/", channel: true },
  { id: "party", repo: "Miron1126Party", name: "Miron1126Party", ru: "Пати-доска и сотни мини-игр с друзьями.", en: "A party board and hundreds of mini-games with friends.", site: IO + "Miron1126Party/", play: IO + "Miron1126Party/play/", channel: true },
  // Релизы Hub уже постит в канал workflow Telegram в MironHub, поэтому channel: false.
  { id: "hub", repo: "MironHub", name: "Miron Hub", ru: "Лаунчер всех игр: друзья, чат, достижения.", en: "Launcher for all the games: friends, chat, achievements.", site: IO + "MironHub/", play: IO + "MironHub/", channel: false },
];
export const byId = (id: string) => GAMES.find((g) => g.id === id);
export const byRepo = (r: string) => GAMES.find((g) => g.repo.toLowerCase() === r.toLowerCase());

type Q = { ru: string; en: string; a: [string, string]; w: [string, string][] };

// Угадай поломку
export const FAULTS: Q[] = [
  { ru: "Телефон заряжается, только если держать кабель под углом.", en: "The phone charges only if you hold the cable at an angle.", a: ["Разъём зарядки", "Charging port"], w: [["Аккумулятор", "Battery"], ["Шлейф дисплея", "Display flex"], ["Динамик", "Speaker"]] },
  { ru: "Экран светится, но картинки нет, а звук звонка есть.", en: "The screen glows but shows nothing, the ringtone plays.", a: ["Шлейф дисплея", "Display flex"], w: [["Разъём зарядки", "Charging port"], ["Микрофон", "Microphone"], ["Кнопка питания", "Power button"]] },
  { ru: "Собеседник не слышит меня, а я его слышу.", en: "The other person can't hear me, I can hear them.", a: ["Микрофон", "Microphone"], w: [["Разговорный динамик", "Earpiece"], ["Антенна", "Antenna"], ["Аккумулятор", "Battery"]] },
  { ru: "Задняя крышка выгнулась, корпус слегка раздуло.", en: "The back cover bulges, the body is slightly swollen.", a: ["Вздутый аккумулятор", "Swollen battery"], w: [["Перегрев процессора", "CPU overheating"], ["Камера", "Camera"], ["Рамка экрана", "Screen frame"]] },
  { ru: "Нет сети, хотя SIM-карта рабочая и в другом телефоне ловит.", en: "No signal, though the SIM works in another phone.", a: ["Антенна или модем", "Antenna or modem"], w: [["Разъём зарядки", "Charging port"], ["Дисплей", "Display"], ["Динамик", "Speaker"]] },
  { ru: "Сенсор сам нажимает в углу экрана, когда телефон лежит.", en: "The touchscreen taps by itself in a corner while lying still.", a: ["Тачскрин", "Touch panel"], w: [["Аккумулятор", "Battery"], ["Камера", "Camera"], ["Вибромотор", "Vibration motor"]] },
  { ru: "Фото выходят мутными, камера жужжит при запуске.", en: "Photos are blurry, the camera buzzes when it starts.", a: ["Автофокус камеры", "Camera autofocus"], w: [["Вспышка", "Flash"], ["Процессор", "Processor"], ["Шлейф кнопок", "Button flex"]] },
  { ru: "Телефон выключается на 30% заряда, особенно на холоде.", en: "The phone dies at 30% charge, especially in the cold.", a: ["Изношенный аккумулятор", "Worn battery"], w: [["Разъём зарядки", "Charging port"], ["Дисплей", "Display"], ["Микрофон", "Microphone"]] },
  { ru: "Не реагирует ни на что, но при подключении к ПК слышен звук подключения.", en: "Unresponsive, but a PC plays the connect sound when plugged in.", a: ["Дисплей или его шлейф", "Display or its flex"], w: [["Разъём зарядки", "Charging port"], ["Антенна", "Antenna"], ["Вибромотор", "Vibration motor"]] },
  { ru: "Музыка через динамик хрипит на любой громкости.", en: "Music through the speaker crackles at any volume.", a: ["Основной динамик", "Loudspeaker"], w: [["Микрофон", "Microphone"], ["Аудиокодек", "Audio codec"], ["Аккумулятор", "Battery"]] },
  { ru: "После падения в воду телефон греется сам по себе в выключенном виде.", en: "After a dip in water, the phone heats up while switched off.", a: ["Замыкание на плате", "Short on the board"], w: [["Камера", "Camera"], ["Тачскрин", "Touch panel"], ["Динамик", "Speaker"]] },
  { ru: "Кнопка громкости проваливается и не щёлкает.", en: "The volume button sinks in and doesn't click.", a: ["Шлейф кнопок", "Button flex"], w: [["Процессор", "Processor"], ["Антенна", "Antenna"], ["Аккумулятор", "Battery"]] },
  { ru: "Ноутбук гудит вентилятором и тормозит через 10 минут работы.", en: "The laptop fan roars and it slows down after 10 minutes.", a: ["Засохшая термопаста и пыль", "Dry thermal paste and dust"], w: [["Матрица", "Screen panel"], ["Клавиатура", "Keyboard"], ["Wi-Fi модуль", "Wi-Fi module"]] },
  { ru: "Часы не заряжаются на родной док-станции, контакты позеленели.", en: "The watch won't charge on its dock, the contacts turned green.", a: ["Окисленные контакты", "Oxidized contacts"], w: [["Ремешок", "Strap"], ["Экран", "Screen"], ["Датчик пульса", "Heart rate sensor"]] },
  { ru: "Экран при разговоре не гаснет, щекой нажимаются кнопки.", en: "The screen stays on during calls, the cheek presses buttons.", a: ["Датчик приближения", "Proximity sensor"], w: [["Микрофон", "Microphone"], ["Аккумулятор", "Battery"], ["Вибромотор", "Vibration motor"]] },
];

// Викторина по играм
export const QUIZ: Q[] = [
  { ru: "О чём Signal Lost?", en: "What is Signal Lost about?", a: ["Стёртые данные со старых телефонов", "Wiped data from old phones"], w: [["Гонки на телефонах", "Phone racing"], ["Кафе", "A cafe"], ["Космос", "Space"]] },
  { ru: "Что такое Miron Hub?", en: "What is Miron Hub?", a: ["Лаунчер всех игр Мирона", "A launcher for all of Miron's games"], w: [["Мессенджер для работы", "A work messenger"], ["Фоторедактор", "A photo editor"], ["Браузер", "A browser"]] },
  { ru: "Чем занимаешься в PhoneLogy?", en: "What do you do in PhoneLogy?", a: ["Чинишь технику клиентам", "Repair gadgets for clients"], w: [["Продаёшь пиццу", "Sell pizza"], ["Строишь дороги", "Build roads"], ["Ловишь рыбу на время", "Fish against the clock"]] },
  { ru: "Где в PhoneLogy никогда не лежат винты?", en: "Where are screws never placed in PhoneLogy?", a: ["На экране", "On the screen"], w: [["На задней крышке", "On the back cover"], ["Под аккумулятором", "Under the battery"], ["На рамке", "On the frame"]] },
  { ru: "Как называется терминал взлома в PhoneLogy?", en: "What is the hacking terminal in PhoneLogy called?", a: ["SHADOW//UNLOCK", "SHADOW//UNLOCK"], w: [["ROOT//ME", "ROOT//ME"], ["DARK//PORT", "DARK//PORT"], ["ZERO//KEY", "ZERO//KEY"]] },
  { ru: "Что за игра Miron1126Party?", en: "What kind of game is Miron1126Party?", a: ["Пати-доска с мини-играми", "A party board with mini-games"], w: [["Шутер", "A shooter"], ["Симулятор фермы", "A farm sim"], ["Карточный пасьянс", "Solitaire"]] },
  { ru: "Что готовят в CookingMiron1126?", en: "What do you do in CookingMiron1126?", a: ["Блюда для гостей своего кафе", "Dishes for your cafe guests"], w: [["Ремонт плит", "Fix stoves"], ["Доставка посылок", "Deliver parcels"], ["Ничего, это головоломка", "Nothing, it's a puzzle"]] },
  { ru: "Кто из них есть в сюжете PhoneLogy?", en: "Who of these is in PhoneLogy's story?", a: ["Петрович", "Petrovich"], w: [["Михалыч", "Mikhalych"], ["Семёныч", "Semyonych"], ["Палыч", "Palych"]] },
  { ru: "Сколько концовок у кампании PhoneLogy?", en: "How many endings does PhoneLogy's campaign have?", a: ["3", "3"], w: [["1", "1"], ["5", "5"], ["12", "12"]] },
  { ru: "Где можно поиграть в PhoneLogy без установки?", en: "Where can you play PhoneLogy without installing?", a: ["В браузере на сайте", "In the browser on the site"], w: [["Только на приставке", "Only on a console"], ["Только в Steam", "Only on Steam"], ["Нигде", "Nowhere"]] },
  { ru: "Какое число спрятано в нике автора?", en: "Which number is hidden in the author's nick?", a: ["1126", "1126"], w: [["2077", "2077"], ["1337", "1337"], ["404", "404"]] },
];

// PRNG от строки дня, чтобы у всех было одно и то же задание
function hash(s: string) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function rng(seed: number) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export type Daily =
  | { kind: "fault" | "quiz"; ru: string; en: string; opts: [string, string][]; ans: number }
  | { kind: "num"; secret: number };

export function daily(day: string): Daily {
  const r = rng(hash("miron1126:" + day));
  const n = Math.floor(Date.parse(day) / 86400000);
  const kind = ["fault", "quiz", "num"][n % 3];
  if (kind === "num") return { kind: "num", secret: 1 + Math.floor(r() * 10) };
  const pool = kind === "fault" ? FAULTS : QUIZ;
  // идём по списку с шагом 7, чтобы вопросы не повторялись подряд
  const q = pool[(Math.floor(n / 3) * 7) % pool.length];
  const opts = [q.a, ...q.w];
  for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  return { kind: kind as "fault" | "quiz", ru: q.ru, en: q.en, opts, ans: opts.indexOf(q.a) };
}
