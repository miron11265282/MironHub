// Каталог проектов Miron Hub. Общий для main и окна.
// assets: для каждой ОС — список правил по порядку: первое найденное в релизе выигрывает.
// kind: portable — exe без установки; setup — установщик; zip — архив; appimage; dmg; app-zip (mac .app в zip)
(function (root) {
  const GH = 'https://github.com/miron11265282/';
  const IO = 'https://miron11265282.github.io/';
  const P = [
    {
      id: 'phonelogy', no: '01', name: 'PhoneLogy', repo: 'miron11265282/PhoneLogy-Miron1126',
      color: '#e07a3c', img: 'img/phonelogy.jpg', exe: /phonelogy/i,
      genre: ['Игра · ремонт телефонов', 'Game · phone repair'],
      text: ['Уютная мастерская: разбирай телефоны по слоям, паяй, взламывай и обслуживай поток клиентов. 553 модели, 309 достижений, своё радио.',
        'A cozy repair shop: take phones apart layer by layer, solder, hack and serve a stream of customers. 553 models, 309 achievements, its own radio.'],
      site: IO + 'PhoneLogy-Miron1126/', web: IO + 'PhoneLogy-Miron1126/play/',
      assets: {
        win: [[/Portable\.exe$/i, 'portable'], [/Setup\.exe$/i, 'setup']],
        linux: [[/\.AppImage$/i, 'appimage']],
        mac: [[/Mac-{arch}\.zip$/i, 'app-zip'], [/Mac-{arch}\.dmg$/i, 'dmg']]
      }
    },
    {
      id: 'flashlab', no: '02', name: 'Flash Lab 7', repo: 'miron11265282/FlashLab-Miron1126',
      color: '#3f8fd2', img: 'img/flashlab.jpg', exe: /flash ?lab/i,
      genre: ['Игра · прошивка смартфонов', 'Game · flashing phones'],
      text: ['Игра про прошивку и ремонт смартфонов: fastboot, загрузчики, кирпичи и их оживление, 3D-ремонт.',
        'A phone flashing and building simulator: fastboot, bootloaders, bricks and bringing them back.'],
      site: IO + 'FlashLab-Miron1126/',
      assets: {
        win: [[/Setup-{arch}\.exe$/i, 'setup'], [/Setup-x64\.exe$/i, 'setup']],
        linux: [[/x86_64\.AppImage$/i, 'appimage'], [/\.AppImage$/i, 'appimage']],
        mac: [[/mac-{arch}\.dmg$/i, 'dmg'], [/mac\.dmg$/i, 'dmg']]
      }
    },
    {
      id: 'techshop', no: '03', name: 'TechShop', repo: 'miron11265282/TechShop-Miron1126',
      color: '#4bb08a', img: 'img/techshop.jpg', exe: /techshop/i,
      genre: ['Игра · ремонт компьютеров', 'Game · PC repair'],
      text: ['Почини. Собери. Разгони. Мастерская компьютеров на Godot 4 с машиной времени по эпохам железа.',
        'Fix. Build. Overclock. A PC workshop on Godot 4 with a time machine through hardware eras.'],
      site: IO + 'TechShop-Miron1126/', web: IO + 'TechShop-Miron1126/play/',
      assets: {
        win: [[/Windows\.zip$/i, 'zip']],
        linux: [[/Linux\.zip$/i, 'zip']],
        mac: [[/macOS\.zip$/i, 'app-zip']]
      }
    },
    {
      id: 'numerology', no: '04', name: 'Нумерология', nameEn: 'Numerology', repo: 'miron11265282/Numerology-miron1126',
      color: '#a77bd6', img: 'img/numerology.jpg', mobile: true,
      genre: ['Приложение · Android и iPhone', 'App · Android & iPhone'],
      text: ['Приложение для телефона: числа имени и даты рождения, совместимость, прогнозы. Ставится на Android (APK) и iPhone.',
        'A phone app: name and birth date numbers, compatibility, forecasts. Installs on Android (APK) and iPhone.'],
      site: IO + 'Numerology-miron1126/',
      assets: { win: [], linux: [], mac: [] }
    },
    {
      id: 'mess', no: '05', name: 'miron1126mess', repo: 'miron11265282/miron1126mess',
      color: '#2fa3b5', img: 'img/mess.jpg', exe: /mess/i,
      genre: ['Мессенджер · звонки и чаты', 'Messenger · calls & chats'],
      text: ['Мессенджер в стиле Metro: сообщения, звонки, чат-бот Фоня.',
        'A Metro-style messenger: messages, calls and the Fonya chat bot.'],
      site: IO + 'mess/',
      assets: {
        win: [[/Setup.*\.exe$/i, 'setup']],
        linux: [],
        mac: [[/arm64-mac\.zip$/i, 'app-zip', 'arm64'], [/[^4]-mac\.zip$/i, 'app-zip']]
      }
    },
    {
      id: 'techverse', no: '06', name: 'TechVerse', repo: 'miron11265282/TechVerse-Miron1126',
      color: '#d4a63a', img: 'img/techverse.jpg', exe: /system ?generator|techverse/i,
      genre: ['Игра · история ОС', 'Game · OS history'],
      text: ['Фан-игра про историю операционных систем: открывай кейсы с 515 системами от MS-DOS до Windows 11 и Android, запускай их и зарабатывай.',
        'A fan game about OS history: open cases with 515 systems from MS-DOS to Windows 11 and Android, boot them and earn.'],
      site: IO + 'TechVerse-Miron1126/',
      assets: {
        win: [[/windows-x64\.exe$/i, 'portable'], [/setup-x64\.exe$/i, 'setup']],
        linux: [],
        mac: []
      }
    },
    {
      id: 'signallost', no: '07', name: 'Signal Lost', repo: 'miron11265282/SignalLost-Miron1126',
      color: '#e3a64a', img: 'img/signallost.jpg', exe: /signal ?lost/i,
      genre: ['Игра · детектив-головоломка', 'Game · detective puzzle'],
      text: ['Восстанавливай удалённые фото, переписку и голосовые записи со старых телефонов и раскрой историю девушки, пропавшей пятнадцать лет назад.',
        'Recover deleted photos, chats and voice memos from old phones and uncover the story of a girl who vanished fifteen years ago.'],
      site: IO + 'SignalLost-Miron1126/', web: IO + 'SignalLost-Miron1126/play/',
      assets: {
        win: [[/Portable\.exe$/i, 'portable'], [/Setup\.exe$/i, 'setup']],
        linux: [[/\.AppImage$/i, 'appimage']],
        mac: [[/Mac-{arch}\.dmg$/i, 'dmg']]
      }
    },
    {
      id: 'cooking', no: '08', name: 'CookingMiron1126', repo: 'miron11265282/CookingMiron1126',
      color: '#d8402b', img: 'img/cooking.jpg', exe: /cooking ?miron/i,
      genre: ['Игра · уютная готовка', 'Game · cozy cooking'],
      text: ['Бабушкино кафе в маленьком городе: режь, жарь и вари мышью, корми гостей без таймеров. 165 блюд из 12 кухонь, сюжет, город, огород и обмен рецептами онлайн.',
        'Grandma’s cafe in a small town: chop, fry and boil with the mouse and feed guests with no timers. 165 dishes from 12 cuisines, a story, a town, a garden and online recipe swaps.'],
      site: IO + 'CookingMiron1126/',
      assets: {
        win: [[/Portable\.exe$/i, 'portable'], [/Setup\.exe$/i, 'setup']],
        linux: [[/\.AppImage$/i, 'appimage']],
        mac: [[/-{arch}\.zip$/i, 'app-zip'], [/-{arch}\.dmg$/i, 'dmg']]
      }
    },
    {
      id: 'party', no: '09', name: 'Miron1126Party', repo: 'miron11265282/Miron1126Party',
      color: '#F2700C', img: 'img/party.jpg', exe: /miron1126 ?party/i,
      genre: ['Игра · вечеринка на доске', 'Game · party board game'],
      text: ['Вечеринка на 1–4 игроков за одной клавиатурой: доска, кубик, звёзды и 60 мини-игр из миров PhoneLogy, Кухни и Signal Lost. Боты, профили, уровни и 80 достижений.',
        'A party for 1–4 players on one keyboard: a board, dice, stars and 60 mini-games from the worlds of PhoneLogy, Cooking and Signal Lost. Bots, profiles, levels and 80 achievements.'],
      site: IO + 'Miron1126Party/', web: IO + 'Miron1126Party/play/',
      assets: {
        win: [[/Portable\.exe$/i, 'portable'], [/Setup\.exe$/i, 'setup']]
      }
    }
  ];
  const LINKS = {
    tg: 'https://t.me/miron1126', gh: GH.slice(0, -1), yt: 'https://www.youtube.com/@Miron11265',
    site: IO, hub: GH + 'MironHub'
  };
  P.forEach(p => { p.shot = 'img/shots/' + p.id + '.jpg'; });
  const out = { PROJECTS: P, LINKS, HUB_REPO: 'miron11265282/MironHub' };
  if (typeof module !== 'undefined') module.exports = out; else root.HUB = out;
})(this);
