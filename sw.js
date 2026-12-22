// GGHelper: 한 번 열면 인터넷 없이도 돼요. scripts/build-sw.mjs 가 만든 파일이라 손으로 고치지 않아요
const V = 'gghelper-dc4abb29c6';
const SHELL = [
  './',
  './index.html',
  './app.css',
  './app.js',
  './calc/engine.js',
  './calc/gostop.js',
  './calc/lol.js',
  './calc/maple.js',
  './calc/sample.js',
  './calc/starting.js',
  './calc/sutda.js',
  './calc/yacht-table.js',
  './calc/yacht.js',
  './games/gostop.js',
  './games/liar.js',
  './games/lol.js',
  './games/mafia.js',
  './games/maple.js',
  './games/me.js',
  './games/score.js',
  './games/star.js',
  './games/table.js',
  './games/yacht.js',
  './vendor/qrcode.js',
  './fonts/gg-pen.woff2',
  './fonts/gg-print.woff2',
  './fonts/gg-receipt-bold.woff2',
  './fonts/gg-receipt.woff2',
  './fonts/gg-sans.woff2',
  './photos/back.jpg',
  './photos/chip0.png',
  './photos/chip1.png',
  './photos/chip2.png',
  './photos/chip3.png',
  './photos/chip4.png',
  './photos/chip5.png',
  './photos/desk.jpg',
  './photos/die1.png',
  './photos/die2.png',
  './photos/die3.png',
  './photos/die4.png',
  './photos/die5.png',
  './photos/die6.png',
  './photos/felt.jpg',
  './photos/gostop.jpg',
  './photos/holdem.jpg',
  './photos/hw.jpg',
  './photos/liar.jpg',
  './photos/lol.jpg',
  './photos/mafia.jpg',
  './photos/maple.jpg',
  './photos/mback.jpg',
  './photos/paper.jpg',
  './photos/score.jpg',
  './photos/star.jpg',
  './photos/sutda.jpg',
  './photos/wood.jpg',
  './photos/wool.jpg',
  './photos/yacht.jpg',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// 저장해 둔 것을 바로 보여 줘요. 새 버전은 이 파일이 바뀌면 한꺼번에 받아서, 옛 파일과 새 파일이 섞이지 않아요
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
