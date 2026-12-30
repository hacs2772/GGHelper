/* GGHelper 기록 서버: 열쇠를 여기에만 두고, 게임 회사에서 기록을 읽어 숫자로 바꿔 줘요.
   GET /api/on              무엇이 켜져 있는지 { maple, lol, stock, push, news, ai }
   /api/stock/...           주식 (stock.mjs) · 알람 (bell.mjs) · 기사 (news.mjs) · 실적 (money.mjs)   POST /api/poker  내 포커 숫자를 AI가 읽어요
   POST /api/login { pw }   친구 비밀번호 (lock.mjs)
   GET /api/maple?q=이름    GET /api/lol?q=이름%23태그
   GET /api/lolbook?v=패치  새 패치가 있으면 롤 도감 전체 (lolbook.mjs). 열쇠 없이도 돼요
   GET /api/mevent          메이플 이벤트 { L: [[이름, 끝나는 날, 주소]] }
     { state: read 읽는 중 · ok · err, why, step, got, of, at, data }  data 는 읽는 중에도 먼저 나온 만큼 있어요 */
import http from 'node:http';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { Stop } from './gate.mjs';
import { riot } from './riot.mjs';
import { nexon } from './nexon.mjs';
import { FACTS } from './facts.mjs';
import { lock } from './lock.mjs';
import { lolbook } from './lolbook.mjs';
import PLAY from '../calc/play.js';

const E = process.env, DIR = E.DATA_DIR || '/data', HOUR = 36e5, DAY = 24 * HOUR, FRESH = 6 * HOUR, KEEP = 30 * DAY;
await fs.mkdir(DIR, { recursive: true });
const rd = async f => { try { return JSON.parse(await fs.readFile(`${DIR}/${f}.json`, 'utf8')); } catch (e) { return null; } };
const wr = async (f, v) => { const t = `${DIR}/${f}.${Math.random().toString(36).slice(2)}.tmp`; await fs.writeFile(t, JSON.stringify(v)); await fs.rename(t, `${DIR}/${f}.json`); };

const LK = await lock({ pw: E.APP_PASSWORD, rd, wr }); // 비밀번호가 없으면 null
const SRC = {};
if (E.NEXON_KEY) SRC.maple = nexon({ key: E.NEXON_KEY, base: E.NEXON_URL || undefined, perSec: +E.NEXON_PER_SEC || 5 });
if (E.RIOT_KEY) SRC.lol = riot({ key: E.RIOT_KEY, base: E.RIOT_URL || undefined, ddragon: E.DDRAGON_URL || undefined, names: await rd('champ'), keepNames: v => wr('champ', v).catch(() => { }) });
const LB = lolbook({ base: E.DDRAGON_URL || undefined, rd, wr }); LB.start(); setInterval(LB.start, 36e5).unref();
let ST = null, BL = null, NW = null, MN = null; if (E.STOCK_KEY) { const [{ stock }, { bell }] = await Promise.all([import('./stock.mjs'), import('./bell.mjs')]); BL = bell({ rd, wr }); await BL.start(); MN = (await import('./money.mjs')).money({ key: E.STOCK_KEY, base: E.STOCK_URL || undefined, rd, wr, perSec: Math.min(20, +E.STOCK_PER_SEC || 5) }); ST = stock({ key: E.STOCK_KEY, base: E.STOCK_URL || undefined, dir: DIR, perSec: +E.STOCK_PER_SEC || 5, onDay: (co, d) => BL.day(co, d) }); if (E.NEWS_ID && E.NEWS_SECRET) { const { news } = await import('./news.mjs'); NW = news({ id: E.NEWS_ID, secret: E.NEWS_SECRET, base: E.NEWS_URL || undefined }); } ST.start().catch(e => console.log('주식을 못 켰어요', e.message)); }
let talk = null; if (E.ANTHROPIC_API_KEY) try { talk = (await import('./ai.mjs')).ai({ key: E.ANTHROPIC_API_KEY, model: E.AI_MODEL || '' }); } catch (e) { console.log('AI를 못 켰어요', e.message); }
const NAME = { maple: '메이플스토리', lol: '리그 오브 레전드', poker: '친구끼리 치는 포커' }, CAP = E.AI_DAILY === undefined || E.AI_DAILY === '' ? 50 : +E.AI_DAILY || 0;

/* ---------- AI: 한 사람 일주일에 한 번, 모두 합쳐 하루 CAP 번 ---------- */
let spent = await rd('ai') || { d: '', n: 0 };
async function reading(game, P, p) {
  if (!talk || P.ai && Date.now() - P.ai.at < 7 * DAY) return;
  const d = new Date(Date.now() + 9 * HOUR).toISOString().slice(0, 10); if (spent.d !== d) spent = { d, n: 0 }; if (spent.n >= CAP) return;
  spent.n++; wr('ai', spent).catch(() => { });
  try { const r = await talk(NAME[game], FACTS[game](p), (game === 'poker' ? PLAY : SRC[game]).say(p)); P.ai = { at: Date.now(), title: r.title, t: r.t }; console.log('AI', game, 'tokens', (r.used || []).join(' + ')); } catch (e) { console.log('AI가 못 썼어요', e.status || '', e.message); }
}

/* ---------- 포커: 폰이 센 숫자만 받아서 읽어 줘요. 아무것도 저장하지 않아요 ---------- */
const same = new Map();
async function poker(b, ip) {
  if (!talk) return { ok: false, why: 'off' }; const p = PLAY.clean(b); if (!p) return { ok: false, why: 'few' };
  const k = JSON.stringify(p), P = same.get(k) || {}; if (!P.ai) { if (many('p' + ip, 5)) return { ok: false, why: 'full' }; await reading('poker', P, p); if (P.ai) { if (same.size > 300) same.clear(); same.set(k, P); } }
  return P.ai ? { ok: true, title: P.ai.title, t: P.ai.t } : { ok: false, why: 'busy' };
}

/* ---------- 사람 하나: 읽기 · 저장 ---------- */
const live = new Map(), busy = new Set();
const save = S => { S.P.v = 1; return wr(S.f, S.P); };
async function find(game, q) {
  const f = game + '-' + createHash('sha256').update(q.toLowerCase().replace(/\s/g, '')).digest('hex').slice(0, 24); let S = live.get(f);
  if (!S) { const P = await rd(f); S = live.get(f) || { f, game, P: P || { name: q }, step: 0, got: 0, of: 0 }; live.set(f, S); }
  S.seen = Date.now(); return S;
}
async function run(S) {
  const src = SRC[S.game]; busy.add(S); S.why = ''; S.step = S.got = S.of = 0;
  try {
    await src.read(S.P, (step, got = 0, of = 0) => { Object.assign(S, { step, got, of, ver: (S.ver || 0) + 1 }); }, () => save(S));
    S.step = 3; S.got = S.of = 0; await reading(S.game, S.P, src.stat(S.P)); S.P.at = Date.now();
  } catch (e) { S.why = e instanceof Stop ? e.why : 'busy'; S.whyAt = Date.now(); console.log('못 읽었어요', S.game, S.why, e.message); }
  busy.delete(S); S.ver = (S.ver || 0) + 1;
  if (S.why !== 'none') { S.P.seen = S.seen; await save(S).catch(e => console.log('저장을 못 했어요', e.message)); }
}
function view(S) {
  const src = SRC[S.game], on = busy.has(S);
  // 읽는 중에는 스무 판마다 다시 세요 (롤 2,000판도 몇 ms)
  if (S.madeAt !== S.ver && (!on || !S.data || Date.now() - S.dataAt > 4000)) { const p = src.stat(S.P); S.data = p && (S.game === 'maple' || !on || p.n >= Math.min(20, S.of || 20)) ? p : null; S.madeAt = S.ver; S.dataAt = Date.now(); }
  const p = S.data, a = !on && S.P.ai || {}, data = p && { ...p, nm: S.P.name, title: a.title || src.title(p), say: src.say(p).map(x => ({ ...x, t: a.t && a.t[x.id] || x.t })), ai: !!(a.title || a.t && Object.keys(a.t).length) };
  return { state: on ? 'read' : S.why && !data ? 'err' : 'ok', why: S.why || undefined, step: S.step, got: S.got, of: S.of, at: S.P.at || 0, data: data || undefined };
}

/* ---------- 받는 곳 ---------- */
const news = new Map(); // 한 곳에서 하루에 새 이름 40개까지
const many = (ip, max = 40) => { const d = Math.floor(Date.now() / DAY), x = news.get(ip); if (!x || x.d !== d) { if (news.size > 5000) news.clear(); news.set(ip, { d, n: 1 }); return false; } return ++x.n > max; };
async function api(url, ip) {
  if (url.pathname === '/api/on') return { maple: !!SRC.maple, lol: !!SRC.lol, stock: !!ST, push: BL ? BL.key : '', news: !!NW, pw: !!LK, ai: !!talk, lolv: LB.v() };
  if (url.pathname === '/api/stock/news') { const nm = NW && ST.name((url.searchParams.get('c') || '').slice(0, 12)); return !NW ? { state: 'err', why: 'off' } : !nm ? { state: 'err', why: 'none' } : many('n' + ip, 400) ? { state: 'err', why: 'busy' } : NW(nm); }
  if (url.pathname === '/api/stock/money') { const c = MN && ST.base((url.searchParams.get('c') || '').slice(0, 12)); return !MN ? { state: 'err', why: 'off' } : !c ? { state: 'err', why: 'none' } : many('m' + ip, 400) ? { state: 'err', why: 'busy' } : MN(c); }
  const sk = /^\/api\/stock\/(find|my|one|rec)$/.exec(url.pathname); if (sk) return ST ? ST.api[sk[1]]((url.searchParams.get(/my|one/.test(sk[1]) ? 'c' : 'q') || '').normalize('NFC').slice(0, 300)) : { state: 'err', why: 'off' };
  if (url.pathname === '/api/lolbook') return LB.api((url.searchParams.get('v') || '').slice(0, 20));
  if (url.pathname === '/api/mevent') { const L = SRC.maple && await SRC.maple.events().catch(() => null); return { L: L || [] }; }
  const game = url.pathname.slice(5); if (game !== 'maple' && game !== 'lol') return null;
  if (!SRC[game]) return { state: 'err', why: 'off' };
  let q = (url.searchParams.get('q') || '').normalize('NFC').trim();
  if (game === 'lol') { let [n, t] = q.split('#').map(s => s.trim()); q = n ? `${n}#${t || 'KR1'}` : ''; }
  if (!q || q.length > 30 || /[\u0000-\u001f\/\\?]/.test(q)) return { state: 'err', why: 'none' };
  const S = await find(game, q), old = !S.P.at || Date.now() - S.P.at > FRESH;
  if (!busy.has(S) && old && !(S.why && Date.now() - S.whyAt < 60000)) {
    if (busy.size >= 30 || !S.P.at && !S.P.recs && many(ip)) return { state: 'err', why: 'full' };
    run(S); await new Promise(r => setTimeout(r, 150));
  }
  return view(S);
}
// 폰이 보내는 것: 알람 목록 · 시험 알람 · 포커 숫자. 우리 화면에서 보낸 것만 받아요
async function post(url, req, ip) {
  const o = req.headers.origin || ''; let host = ''; try { host = new URL(o).host; } catch (e) { } if (!/^application\/json/.test(req.headers['content-type'] || '') || host !== (req.headers['x-forwarded-host'] || req.headers.host)) return [403, {}];
  req.setEncoding('utf8'); let s = ''; for await (const c of req) { s += c; if (s.length > 20000) return [413, {}]; } let b = null; try { b = JSON.parse(s); } catch (e) { } if (!b || typeof b !== 'object') return [400, {}];
  if (LK && url.pathname === '/api/login') { const w = LK.login(b, ip); return w ? [200, { ok: false, why: w }] : [200, { ok: true }, { 'set-cookie': LK.cookie(/^https:/.test(o)) }]; }
  if (LK && !LK.ok(req)) return [401, { why: 'lock' }];
  if (url.pathname === '/api/stock/bell') return [200, BL ? BL.set(b, 'https://' + host, ST.day) : { ok: false, why: 'off' }];
  if (url.pathname === '/api/stock/test') return [200, BL ? await BL.test(b) : { ok: false, why: 'off' }];
  if (url.pathname === '/api/poker') return [200, await poker(b, ip)];
  return [404, {}];
}
const srv = http.createServer(async (req, res) => {
  const out = (c, v, h = {}) => { res.writeHead(c, { ...h, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(v)); };
  try {
    const url = new URL(req.url, 'http://x'); const ip = req.headers['cf-connecting-ip'] || req.headers['x-real-ip'] || req.socket.remoteAddress; if (req.method === 'POST') return out(...await post(url, req, ip)); if (req.method !== 'GET') return out(405, {});
    if (url.pathname === '/ping') return out(200, { ok: 1 });
    if (LK && !LK.ok(req)) return out(401, { state: 'err', why: 'lock' });
    // 쓰는 폰은 쿠키를 새로 줘서 기한이 안 끝나게
    const v = await api(url, ip); out(v ? 200 : 404, v || {}, LK && url.pathname === '/api/on' ? { 'set-cookie': LK.cookie(/https/.test(req.headers['x-forwarded-proto'] || req.headers['cf-visitor'] || '')) } : {});
  } catch (e) { console.log('잘못', e.message); out(500, { state: 'err', why: 'busy' }); }
});
srv.listen(+E.PORT || 8080, () => console.log('켜졌어요', srv.address().port, 'maple', !!SRC.maple, 'lol', !!SRC.lol, 'stock', !!ST, 'ai', !!talk));

// 30일 동안 아무도 안 본 기록은 지워요 (넥슨: 받은 기록은 30일 안에 새로 받거나 지우기)
async function sweep() {
  for (const [f, S] of live) if (!busy.has(S) && Date.now() - S.seen > HOUR) { live.delete(f); }
  for (const f of await fs.readdir(DIR)) if (/^(maple|lol)-.*\.json$|\.tmp$/.test(f)) { const s = await fs.stat(`${DIR}/${f}`).catch(() => null); if (s && Date.now() - s.mtimeMs > (f.endsWith('.tmp') ? HOUR : KEEP)) await fs.unlink(`${DIR}/${f}`).catch(() => { }); }
}
setInterval(() => sweep().catch(() => { }), HOUR).unref(); sweep().catch(() => { });
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, async () => { await Promise.all([...busy].map(S => save(S).catch(() => { }))); process.exit(0); });
