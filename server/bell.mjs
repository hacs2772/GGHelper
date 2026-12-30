/* 주식 알람: 새 값이 들어오면 걸어 둔 값에 닿았는지 보고 폰으로 보내요 (웹 푸시). 몇 주를 샀는지는 받지 않아요. 한 번 울린 쪽은 다시 걸 때까지 안 울려요
   POST /api/stock/bell { sub 폰의 알람 주소, list: [{ c, hi, lo, u, d }] }  빈 목록이면 지워요
   POST /api/stock/test { sub }  시험 알람 */
import { createHash } from 'node:crypto';
import * as push from 'web-push';
import STOCK from '../calc/stock.js';
// 폰 회사들의 알람 서버로만 보내요 (엉뚱한 주소로 보내게 하지 못하게)
const HOST = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;
const MAX = 3000, KEEP = 180 * 864e5;
export const goodSub = s => { try { const u = new URL(s.endpoint); return u.protocol === 'https:' && !u.port && !u.username && HOST.test(u.hostname) && s.endpoint.length < 900 && /^[\w-]{80,100}={0,2}$/.test(s.keys.p256dh) && /^[\w-]{20,26}={0,2}$/.test(s.keys.auth); } catch (e) { return false; } };
const id = s => createHash('sha256').update(s.endpoint).digest('hex').slice(0, 24);
export function bell({ rd, wr, send = (s, body, o) => push.sendNotification(s, body, o) }) {
  let K = null, B = {}, q = Promise.resolve(); const save = () => (q = q.then(() => wr('bells', B)).catch(e => console.log('알람을 저장 못 했어요', e.message)));
  async function start() { K = await rd('push'); if (!K) { K = push.generateVAPIDKeys(); await wr('push', K); } B = await rd('bells') || {}; }
  const one = async (k, m) => { const x = B[k]; try { await send(x.s, JSON.stringify(m), { TTL: 43200, urgency: 'high', timeout: 15000, vapidDetails: { subject: x.o, publicKey: K.publicKey, privateKey: K.privateKey } }); return true; } catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { delete B[k]; save(); } else console.log('알람을 못 보냈어요', e.statusCode || e.code || e.name); return false; } };
  const sayDay = d => `${+d.slice(4, 6)}월 ${+d.slice(6)}일 끝난 값`;
  return {
    start, get key() { return K.publicKey; }, get size() { return Object.keys(B).length; },
    // today 지금 서버가 가진 마지막 날: 그 뒤에 쪼갠 것만 걸어 둔 값에 맞춰요
    set(b, origin, today = '') {
      if (!goodSub(b.sub) || !Array.isArray(b.list)) return { ok: false }; const k = id(b.sub), n = v => Number.isFinite(+v) && +v > 0 && +v < 1e9 ? +v : 0, i = v => Math.min(999, Math.max(0, Math.round(+v) || 0)), was = new Map(((B[k] || {}).L || []).map(x => [x.c, x]));
      const L = b.list.slice(0, 40).filter(x => x && /^[0-9A-Z]{6}$/.test(x.c)).map(x => { const y = { c: x.c, hi: n(x.hi), lo: n(x.lo), u: i(x.u), d: i(x.d) }, o = was.get(x.c); const near = (a, b) => Math.abs(a - b) <= Math.max(1, b * .001), on = o && o.u === y.u && o.d === y.d && near(o.hi, y.hi) && near(o.lo, y.lo); if (on && o.f) y.f = o.f; y.day = today || (on && o.day) || undefined; return y; }).filter(x => x.hi || x.lo);
      if (!L.length) delete B[k]; else { if (!B[k] && Object.keys(B).length >= MAX) return { ok: false, why: 'full' }; B[k] = { s: { endpoint: b.sub.endpoint, keys: { p256dh: b.sub.keys.p256dh, auth: b.sub.keys.auth } }, o: origin, L, at: Date.now() }; }
      save(); return { ok: true, n: L.length };
    },
    async test(b) { const k = goodSub(b.sub) && id(b.sub); if (!k || !B[k]) return { ok: false }; if (Date.now() - (B[k].t || 0) < 20000) return { ok: false, why: 'busy' }; B[k].t = Date.now(); return { ok: await one(k, { t: '알람이 잘 와요', b: '걸어 둔 값에 닿으면 이렇게 알려 줘요' }) }; },
    // 새 값이 들어온 날. 그날 쪼개거나 합쳤으면 걸어 둔 값도 똑같이 바꿔서 잘못 울리지 않게 해요
    async day(co, d) {
      let sent = 0; for (const k of Object.keys(B)) {
        const X = B[k]; if (Date.now() - X.at > KEEP) { delete B[k]; continue; } const M = [];
        for (const x of X.L) { const y = co.get(x.c); if (!y || x.day === d) continue; const cut = x.day && y.ev ? y.ev.filter(v => v[0] > x.day).reduce((a, v) => a * v[1], 1) : y.f; x.day = d; if (cut > 1.3 || cut < .77) { x.hi *= cut; x.lo *= cut; } const w = STOCK.ring(x, y.p); if (!w || (x.f || '').includes(w)) continue; x.f = (x.f || '') + w; M.push({ t: `${y.nm} ${w === 'u' ? `+${x.u}%` : `−${x.d}%`}에 닿았어요`, b: `${sayDay(d)} ${STOCK.f0(y.p)}원` }); }
        if (M.length > 3) { M.splice(0, M.length, { t: `알람 ${M.length}개에 닿았어요`, b: M.slice(0, 3).map(m => m.t.replace('에 닿았어요', '')).join(', ') + ' 등' }); } for (const m of M) if (B[k]) sent += await one(k, m);
      }
      await save(); if (sent) console.log('알람', sent + '개 보냄'); return sent;
    },
  };
}
