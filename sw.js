// GGHelper: 한 번 열면 인터넷 없이도 돼요. scripts/build-sw.mjs 가 만든 파일이라 손으로 고치지 않아요
const V = 'gghelper-422b3da79d';
const SHELL = [
  './',
  './index.html',
  './app.css',
  './app.js',
  './calc/baseball.js',
  './calc/bingo.js',
  './calc/blackjack.js',
  './calc/engine.js',
  './calc/gostop.js',
  './calc/ladder.js',
  './calc/lol.js',
  './calc/maple.js',
  './calc/play.js',
  './calc/sample.js',
  './calc/seven.js',
  './calc/starting.js',
  './calc/stock.js',
  './calc/sutda.js',
  './calc/words.js',
  './calc/yacht-table.js',
  './calc/yacht.js',
  './calc/yut.js',
  './games/baseball.js',
  './games/bingo.js',
  './games/blackjack.js',
  './games/bomb.js',
  './games/clock.js',
  './games/gostop.js',
  './games/ladder.js',
  './games/liar.js',
  './games/lol.js',
  './games/mafia.js',
  './games/maple.js',
  './games/me.js',
  './games/quiz.js',
  './games/score.js',
  './games/seven.js',
  './games/star.js',
  './games/stock.js',
  './games/style.js',
  './games/table.js',
  './games/talk.js',
  './games/yacht.js',
  './games/yut.js',
  './vendor/qrcode.js',
  './fonts/gg-pen.woff2',
  './fonts/gg-print.woff2',
  './fonts/gg-receipt-bold.woff2',
  './fonts/gg-receipt.woff2',
  './fonts/gg-sans.woff2',
  './photos/back.jpg',
  './photos/baseball.jpg',
  './photos/bingo.jpg',
  './photos/blackjack.jpg',
  './photos/bomb.jpg',
  './photos/chip0.png',
  './photos/chip1.png',
  './photos/chip2.png',
  './photos/chip3.png',
  './photos/chip4.png',
  './photos/chip5.png',
  './photos/clock.jpg',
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
  './photos/ladder.jpg',
  './photos/liar.jpg',
  './photos/mafia.jpg',
  './photos/mback.jpg',
  './photos/paper.jpg',
  './photos/quiz.jpg',
  './photos/score.jpg',
  './photos/seven.jpg',
  './photos/stock.jpg',
  './photos/sutda.jpg',
  './photos/talk.jpg',
  './photos/wood.jpg',
  './photos/wool.jpg',
  './photos/yacht.jpg',
  './photos/yut.jpg',
  './photos/yut0.png',
  './photos/yut1.png',
  './photos/yut2.png',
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
// 주식 알람 (server/bell.mjs 가 보내요). 누르면 주식 화면이 열려요
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch (x) { }
  e.waitUntil(self.registration.showNotification(m.t || 'GGHelper', { body: m.b || '', icon: 'icon-192.png' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => L.length ? L[0].focus().then(c => c.navigate('./#stock')) : self.clients.openWindow('./#stock')));
});
