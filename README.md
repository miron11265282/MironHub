<p align="center"><img src=".github/media/icon.png" width="96" alt="Miron Hub"></p>
<h1 align="center">Miron Hub</h1>
<p align="center"><b>Все проекты miron1126 в одном приложении</b> · All miron1126 projects in one app</p>
<p align="center">
<a href="https://github.com/miron11265282/MironHub/releases/latest/download/MironHub-Setup.exe"><img src="https://img.shields.io/badge/⬇_Windows-Скачать-15171B?style=for-the-badge" alt="Windows"></a>
<a href="https://github.com/miron11265282/MironHub/releases/latest"><img src="https://img.shields.io/badge/Mac_·_Linux-Releases-15171B?style=for-the-badge" alt="Releases"></a>
<a href="https://t.me/miron1126"><img src="https://img.shields.io/badge/Telegram-miron1126-15171B?style=for-the-badge" alt="Telegram"></a>
</p>

<p align="center"><img src=".github/media/home.jpg" width="92%" alt="Miron Hub"></p>

## 🇷🇺 Что умеет

- **Аккаунт как в Steam:** профиль, уровень, 30 достижений (есть скрытые)
- **Оверлей Shift+Tab поверх игры:** время сессии и всего, достижения, друзья и чат, заметки, скриншоты (Shift+F12)
- **Друзья:** статус «в сети / играет в…», сообщения и голосовые звонки
- **Тема «Студия» (5.0)** в стиле сайтов: светлый стол, чёрные капсулы, оранжевый акцент, кадры игр как экраны
- **Заставка, звуки, трей и автозапуск**, витрина «Скоро», дев-блог
- **У каждого проекта свой мир:** мастерская PhoneLogy, терминал Flash Lab, ЭЛТ-монитор TechShop, звёзды Нумерологии, Metro у mess и TechVerse, кухня CookingMiron1126
- **Восемь проектов на одной полке:** PhoneLogy, Flash Lab 7, TechShop, Нумерология, miron1126mess, TechVerse, Signal Lost, CookingMiron1126
- **Скачать, обновить, запустить** одной кнопкой. Hub сам выбирает сборку под твою систему из GitHub Releases
- **Точка на проекте** — вышла новая версия. Кнопка «Обновить» ставит её поверх
- **Новости:** что нового в каждом релизе, прямо в окне
- **Счётчик наигранного времени**, папка игры, удаление
- **Играть в браузере** — для PhoneLogy и TechShop
- Ссылки на Telegram, YouTube, GitHub и сайт
- Тёмная и светлая тема, русский и английский
- Обновляется сам

Windows может показать «Windows защитила ваш компьютер» — нажми **«Подробнее» → «Выполнить в любом случае»** (у exe нет платной подписи).

## 🇬🇧 Features

- **Eight projects on one shelf:** PhoneLogy, Flash Lab 7, TechShop, Numerology, miron1126mess, TechVerse, Signal Lost, CookingMiron1126
- **Download, update, launch** with one button. Hub picks the right build for your OS from GitHub Releases
- A dot on a project means a new version is out; **Update** installs it
- **News:** what's new in every release, right in the window
- Playtime counter, game folder, uninstall
- **Play in browser** for PhoneLogy and TechShop
- Dark and light themes, Russian and English; updates itself

<p align="center"><img src=".github/media/overlay.jpg" width="92%" alt="overlay"></p>

<p align="center"><img src=".github/media/profile.jpg" width="92%" alt="profile"></p>

<p align="center"><img src=".github/media/project.jpg" width="49%"> <img src=".github/media/news.jpg" width="49%"></p>

## Для разработчика

```
npm install
npm start          # запустить
npm run dist       # собрать под свою систему
```

Сборка и релиз — workflow **Build** (вручную или при изменении `package.json` в main): Windows (Setup + Portable), Linux AppImage, Mac dmg. Новости Hub — в `news.json`, приложение читает его прямо из main, без новой сборки. Список проектов — `src/projects.js`.

**Достижения игры в оверлее.** Игра может писать файл `%APPDATA%/MironHub/games/<id>.json` (Mac: `~/Library/Application Support/MironHub/games`, Linux: `~/.config/MironHub/games`), где `<id>` — phonelogy, flashlab, techshop, techverse, mess, signallost, cooking, party:

```json
{ "level": 12, "money": "$4 300",
  "achievements": [ { "id": "first_fix", "icon": "🔧", "name": "Первый ремонт", "desc": "Почини телефон", "got": true } ] }
```

---

**Другие проекты:** [PhoneLogy](https://github.com/miron11265282/PhoneLogy-Miron1126) · [Flash Lab 7](https://github.com/miron11265282/FlashLab-Miron1126) · [TechShop](https://github.com/miron11265282/TechShop-Miron1126) · [Нумерология](https://github.com/miron11265282/Numerology-miron1126) · [miron1126mess](https://github.com/miron11265282/miron1126mess) · [TechVerse](https://github.com/miron11265282/TechVerse-Miron1126) · [Signal Lost](https://github.com/miron11265282/SignalLost-Miron1126) · [CookingMiron1126](https://github.com/miron11265282/CookingMiron1126) · [Сайт](https://miron11265282.github.io/) · [Telegram](https://t.me/miron1126)
