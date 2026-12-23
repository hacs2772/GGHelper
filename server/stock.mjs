/* 주식 시세: 공공데이터포털의 금융위원회 주식시세정보(하루 한 번, 다음 거래일 오후 1시 뒤). 두 해 남짓을 하루치씩 모아 두고 조건을 세요
   GET /api/stock/find?q=삼성      회사 찾기
   GET /api/stock/my?c=005930,..  지금 값 · 석 달 그래프 · 쪼개기
   GET /api/stock/one?c=005930    한 회사: 지금 값 · 석 달 그래프 · 전망 (흐름, 좋은 점, 조심할 점, 비슷한 흐름의 예전 비율)
   GET /api/stock/rec             추천과 예전 성적 */
import fs from 'node:fs/promises';
import { gzip, gunzip } from 'node:zlib';
import { promisify } from 'node:util';
import { gate, ask, Stop, sleep } from './gate.mjs';
import STOCK from '../calc/stock.js';
const zip = promisify(gzip), unzip = promisify(gunzip), DAY = 864e5, KST = 9 * 36e5, WANT = 420, BACK = 640, ROWS = 1000;
const dstr = t => new Date(t).toISOString().slice(0, 10).replace(/-/g, ''), num = v => +String(v ?? '').replace(/,/g, '') || 0;
const rest = () => new Promise(r => setImmediate(r));

export function stock({ key, base = 'https://apis.data.go.kr', dir, onDay = async () => { }, perSec = 5, now = () => Date.now() }) {
  const G = gate([[perSec, 1]]), K = /%[0-9A-Fa-f]{2}/.test(key) ? key : encodeURIComponent(key); // 열쇠는 두 가지 모양(Encoding · Decoding) 다 돼요
  const box = dir + '/stock'; let have = [], none = {}, S = { why: 'wait', got: 0, of: 0 }, co = new Map(), list = [], rec = null, day = '';

  // 하루치. 쉬는 날이거나 아직 안 나온 날이면 null
  async function one(d) {
    const out = []; let all = 1;
    for (let page = 1; out.length < all && page <= 12; page++) {
      const r = await ask(`${base}/1160100/GetStockSecuritiesInfoService_V3/getStockPriceInfo_V3?serviceKey=${K}&resultType=json&numOfRows=${ROWS}&pageNo=${page}&basDt=${d}`, {}, () => G.turn()), t = await r.text();
      let j = null; try { j = JSON.parse(t); } catch (e) { }
      const code = j && j.OpenAPI_ServiceResponse ? String((j.OpenAPI_ServiceResponse.cmmMsgHeader || {}).returnReasonCode) : (/<returnReasonCode>(\d+)/.exec(t) || [])[1], res = j && (j.response || j), rc = res && res.header && String(res.header.resultCode);
      if (code || !r.ok || !res || !res.body || rc && rc !== '00' && rc !== '0') { const c = code || rc || 'http ' + r.status; throw new Stop(/^(20|29|30|31|32|33)$/.test(c) || !code && (r.status === 401 || r.status === 403) ? 'key' : 'busy', '주식 ' + c); }
      const it = res.body.items && res.body.items.item, L = Array.isArray(it) ? it : it ? [it] : []; all = num(res.body.totalCount); if (!L.length) break; out.push(...L);
    }
    if (!out.length) return null; if (out.length < all) throw new Stop('busy', `주식 ${d} ${out.length}/${all}`);
    return out.filter(x => /^(KOSPI|KOSDAQ)$/.test(x.mrktCtg)).map(x => [String(x.srtnCd).replace(/^A(?=\d{6}$)/, ''), x.itmsNm, num(x.clpr), num(x.vs), Math.round(num(x.trPrc) / 1e6), Math.round(num(x.mrktTotAmt) / 1e8)]);
  }

  // 모아 둔 날을 이어 붙여요. 전날 끝난 값과 오늘의 기준 값(끝난 값 − 오른 값)이 다르면 그날 쪼개거나 합친 것
  async function build() {
    const D = have.slice(-WANT), N = D.length, M = new Map(); if (!N) return;
    for (let i = 0; i < N; i++) {
      const rows = JSON.parse(await unzip(await fs.readFile(`${box}/${D[i]}.json.gz`)));
      for (const [c, nm, p, vs, w, m] of rows) {
        if (!(p > 0)) continue; let x = M.get(c); if (!x) M.set(c, x = { c, nm, s: i, e: i, raw: new Float64Array(N), f: new Float64Array(N).fill(1), w: new Float32Array(N), m: new Float32Array(N) });
        for (let k = x.e + 1; k < i; k++) { x.raw[k] = x.raw[x.e]; x.m[k] = x.m[x.e]; } // 하루 빠진 날은 그대로 둔 것으로
        if (i > x.s) { const r = (p - vs) / x.raw[i - 1]; if (r > 0 && Math.abs(r - 1) > .004) x.f[i] = r; }
        x.nm = nm; x.e = i; x.raw[i] = p; x.w[i] = w; x.m[i] = m;
      }
      await rest();
    }
    const C = [...M.values()].map(x => { const p = new Float64Array(N); let k = 1; for (let i = x.e; i >= x.s; i--) { p[i] = x.raw[i] * k; k *= x.f[i]; } return { c: x.c, nm: x.nm, s: x.s, e: x.e, p, w: x.w, m: x.m, f: x.f, raw: x.raw }; });
    const live = C.filter(x => x.e === N - 1), see = STOCK.today({ days: N, co: C }), next = new Map(live.map(x => [x.c, { c: x.c, nm: x.nm, p: x.raw[N - 1], r: x.e > x.s ? x.p[N - 1] / x.p[N - 2] - 1 : 0, m: x.m[N - 1], f: x.f[N - 1], see: see.get(x.c), h: Array.from(x.p.slice(Math.max(x.s, N - 60)), v => +v.toPrecision(6)), ev: Array.from(x.f, (v, i) => [D[i], +v.toFixed(6)]).filter(v => v[1] > 1.3 || v[1] < .77) }]));
    co = next; list = live.map(x => ({ c: x.c, nm: x.nm, k: x.nm.toLowerCase().replace(/\s/g, ''), m: x.m[N - 1] })).sort((a, b) => b.m - a.m); day = D[N - 1];
    // 추천은 보통주만 (끝자리 0), 다른 회사를 사려고 만든 빈 회사(스팩)는 빼요
    if (N >= 220) { const r = await STOCK.scan({ days: N, co: C.filter(x => x.c.endsWith('0') && !/스팩/.test(x.nm)) }, rest); rec = { ...r, from: D[STOCK.NEED], to: D[N - 1 - STOCK.HOLD], day }; }
  }

  let on = false, stop = false;
  async function look() {
    if (on) return; on = true;
    try {
      const t0 = Math.floor((now() + KST) / DAY) * DAY, L = []; for (let i = 1; i <= BACK; i++) { const t = t0 - i * DAY, w = new Date(t).getUTCDay(), d = dstr(t); if (w % 6 && !none[d]) L.push([d, i]); }
      const was = have[have.length - 1] || '', set = new Set(have); let fresh = 0; S.of = WANT; S.got = Math.min(WANT, have.length);
      for (const [d, i] of L) {
        if (stop || have.length >= WANT && d < have[0]) break; if (set.has(d)) continue;
        const r = await one(d);
        if (r) { await fs.writeFile(`${box}/${d}.tmp`, await zip(JSON.stringify(r))); await fs.rename(`${box}/${d}.tmp`, `${box}/${d}.json.gz`); have.push(d); have.sort(); fresh++; S.got = Math.min(WANT, have.length); if (have.length === 1 || have.length === 65) await build(); }
        else if (i > 6) { none[d] = 1; }
      }
      if (fresh) { await fs.writeFile(`${box}/none.json`, JSON.stringify(none)); await build(); for (const d of have.splice(0, Math.max(0, have.length - WANT - 5))) await fs.unlink(`${box}/${d}.json.gz`).catch(() => { }); console.log('주식', day, co.size + '개', have.length + '일'); }
      S.why = co.size ? '' : 'wait'; if (day && day > was) await onDay(co, day);
    } catch (e) { S.why = e instanceof Stop ? e.why : 'busy'; console.log('주식을 못 읽었어요', e.message); if (have.length && day !== have[have.length - 1]) await build().catch(() => { }); }
    on = false;
  }
  async function start() {
    await fs.mkdir(box, { recursive: true }); have = (await fs.readdir(box)).filter(f => /^\d{8}\.json\.gz$/.test(f)).map(f => f.slice(0, 8)).sort(); none = JSON.parse(await fs.readFile(box + '/none.json', 'utf8').catch(() => '{}'));
    await build(); if (co.size) S.why = '';
    // 새 값은 오후 1시 뒤에 나와요. 30분마다 물어보고, 처음 모을 때는 다 모을 때까지 이어서
    (async () => { for (; !stop;) { const h = new Date(now() + KST).getUTCHours(); if (h >= 8 && h < 22 || have.length < WANT) await look(); await sleep(S.why === 'busy' && have.length < WANT ? 3e5 : 18e5); } })();
  }
  const pub = x => ({ c: x.c, nm: x.nm, p: x.p, r: x.r });
  const api = {
    find(q) { const k = q.toLowerCase().replace(/\s/g, ''); if (!k) return { list: [] }; const a = [], b = []; for (const x of list) { if (x.k.startsWith(k) || x.c.startsWith(k)) a.push(x); else if (x.k.includes(k)) b.push(x); if (a.length >= 8) break; } return { day, list: [...a, ...b].slice(0, 8).map(x => pub(co.get(x.c))) }; },
    my(q) { return { day, why: S.why || undefined, list: [...new Set(q.split(','))].slice(0, 40).map(c => co.get(c)).filter(Boolean).map(x => ({ ...pub(x), h: x.h, ev: x.ev })) }; },
    one(q) { const x = co.get(q); if (!x) return { state: 'err', why: list.length ? 'none' : S.why || 'wait' }; const f = rec && x.see && x.see.big && rec.flow[x.see.f]; return { state: 'ok', day, ...pub(x), h: x.h, see: x.see, past: f ? { ...f, base: rec.base } : undefined }; },
    rec() { return rec ? { state: 'ok', why: S.why || undefined, ...rec } : S.why && S.why !== 'wait' && !on ? { state: 'err', why: S.why } : { state: 'read', got: S.got, of: S.of }; },
  };
  return { start, look, api, get day() { return day; }, get co() { return co; }, name: c => (co.get(c.slice(0, 5) + '0') || co.get(c) || {}).nm || '', stop: () => { stop = true; } };
}
