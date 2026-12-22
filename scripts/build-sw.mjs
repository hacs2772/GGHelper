// 인터넷 없이 쓰기 파일(sw.js) 만들기: node scripts/build-sw.mjs
// 앱 파일을 하나라도 고치거나 더하면 다시 돌려요. 저장할 파일 목록과 버전(내용으로 만든 숫자)을 저절로 적어요.
// 잊으면 scripts/check.mjs 가 알려 줘요
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const at = f => new URL('../' + f, import.meta.url);
const dir = (d, re) => readdirSync(at(d)).filter(f => re.test(f)).sort().map(f => d + f);
export function build() {
  const files = ['index.html', 'app.css', 'app.js', ...dir('calc/', /\.js$/), ...dir('games/', /\.js$/), ...dir('vendor/', /\.js$/), ...dir('fonts/', /\.woff2$/), ...dir('photos/', /\.(jpg|png)$/), 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
  const h = createHash('sha256'); for (const f of files) h.update(f).update(readFileSync(at(f)));
  return `// GGHelper: 한 번 열면 인터넷 없이도 돼요. scripts/build-sw.mjs 가 만든 파일이라 손으로 고치지 않아요
const V = 'gghelper-${h.digest('hex').slice(0, 10)}';
const SHELL = [
  './',
${files.map(f => `  './${f}',\n`).join('')}];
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
`;
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) { writeFileSync(at('sw.js'), build()); console.log('sw.js 새로 만들었어요'); }
