// Сборка веб-версии Hub для GitHub Pages: node tools/web.js [out]
// Копирует src/, подключает мост src/web/hub-web.js вместо Electron, добавляет манифест PWA.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = path.join(root, 'src'), out = path.resolve(process.argv[2] || path.join(root, '_site'));
const ver = require(path.join(root, 'package.json')).version;
const SKIP = new Set(['overlay.html', 'overlay.js', 'overlay.css', '_t.html']);
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(src, out, { recursive: true, filter: f => !SKIP.has(path.basename(f)) && !f.includes(path.join('src', 'web')) });
fs.writeFileSync(path.join(out, 'hub-web.js'), fs.readFileSync(path.join(src, 'web', 'hub-web.js'), 'utf8').replace('__HUB_VER__', ver));
fs.writeFileSync(path.join(out, 'sw.js'), fs.readFileSync(path.join(src, 'web', 'sw.js'), 'utf8').replace('__HUB_VER__', ver));
fs.mkdirSync(path.join(out, 'img'), { recursive: true });
fs.copyFileSync(path.join(root, 'build', 'icon.png'), path.join(out, 'img', 'icon.png'));
for (const s of [192, 512]) { const f = path.join(root, 'build', `icon-${s}.png`); if (fs.existsSync(f)) fs.copyFileSync(f, path.join(out, 'img', `icon-${s}.png`)); }
fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({
  name: 'Miron Hub', short_name: 'Miron Hub', start_url: './', scope: './', display: 'standalone',
  background_color: '#101317', theme_color: '#101317', lang: 'ru',
  description: 'Все игры и приложения miron1126: новости, друзья, чат, достижения.',
  icons: [{ src: 'img/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'img/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }]
}, null, 1));
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
html = html.replace('<head>', '<head>\n<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#101317"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="img/icon-192.png"><link rel="apple-touch-icon" href="img/icon-192.png">');
html = html.replace(/<script src="/, '<script src="hub-web.js"></script>\n<script src="');
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log('web', ver, '→', out);
