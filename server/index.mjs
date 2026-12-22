/* GGHelper 기록 서버: 열쇠를 여기에만 두고, 게임 회사에서 기록을 읽어 숫자로 바꿔 줘요.
   GET /api/on              무엇이 켜져 있는지 { maple, lol, ai }
   GET /api/maple?q=이름    GET /api/lol?q=이름%23태그
     { state: read 읽는 중 · ok · err, why, step, got, of, at, data }  data 는 읽는 중에도 먼저 나온 만큼 있어요 */
import http from 'node:http';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { Stop } from './gate.mjs';
import { riot } from './riot.mjs';
import { nexon } from './nexon.mjs';
import { FACTS } from './facts.mjs';

const E = process.env, DIR = E.DATA_DIR || '/data', HOUR = 36e5, DAY = 24 * HOUR, FRESH = 6 * HOUR, KEEP = 30 * DAY;
await fs.mkdir(DIR, { recursive: true });
const rd = async f => { try { return JSON.parse(await fs.readFile(`${DIR}/${f}.json`, 'utf8')); } catch (e) { return null; } };
const wr = async (f, v) => { const t = `${DIR}/${f}.${Math.random().toString(36).slice(2)}.tmp`; await fs.writeFile(t, JSON.stringify(v)); await fs.rename(t, `${DIR}/${f}.json`); };

const SRC = {};
if (E.NEXON_KEY) SRC.maple = nexon({ key: E.NEXON_KEY, base: E.NEXON_URL || undefined, perSec: +E.NEXON_PER_SEC || 5 });
if (E.RIOT_KEY) SRC.lol = riot({ key: E.RIOT_KEY, base: E.RIOT_URL || undefined, ddragon: E.DDRAGON_URL || undefined, names: await rd('champ'), keepNames: v => wr('champ', v).catch(() => { }) });
let talk = null; if (E.ANTHROPIC_API_KEY) try { talk = (await import('./ai.mjs')).ai({ key: E.ANTHROPIC_API_KEY, model: E.AI_MODEL || '' }); } catch (e) { console.log('AI를 못 켰어요', e.message); }
const NAME = { maple: '메이플스토리', lol: '리그 오브 레전드' }, CAP = E.AI_DAILY === undefined || E.AI_DAILY === '' ? 50 : +E.AI_DAILY || 0;

/* ---------- AI: 한 사람 일주일에 한 번, 모두 합쳐 하루 CAP 번 ---------- */
let spent = await rd('ai') || { d: '', n: 0 };
async function reading(game, P, p) {
  if (!talk || P.ai && Date.now() - P.ai.at < 7 * DAY) return;
  const d = new Date(Date.now() + 9 * HOUR).toISOString().slice(0, 10); if (spent.d !== d) spent = { d, n: 0 }; if (spent.n >= CAP) return;
  spent.n++; wr('ai', spent).catch(() => { });
  try { const r = await talk(NAME[game], FACTS[game](p), SRC[game].say(p)); P.ai = { at: Date.now(), title: r.title, t: r.t }; console.log('AI', game, 'tokens', (r.used || []).join(' + ')); } catch (e) { console.log('AI가 못 썼어요', e.status || '', e.message); }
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
const many = ip => { const d = Math.floor(Date.now() / DAY), x = news.get(ip); if (!x || x.d !== d) { if (news.size > 5000) news.clear(); news.set(ip, { d, n: 1 }); return false; } return ++x.n > 40; };
async function api(url, ip) {
  if (url.pathname === '/api/on') return { maple: !!SRC.maple, lol: !!SRC.lol, ai: !!talk };
  const game = url.pathname.slice(5); if (!NAME[game]) return null;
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
const srv = http.createServer(async (req, res) => {
  const out = (c, v) => { res.writeHead(c, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(v)); };
  try {
    const url = new URL(req.url, 'http://x'); if (req.method !== 'GET') return out(405, {});
    if (url.pathname === '/ping') return out(200, { ok: 1 });
    const v = await api(url, req.headers['cf-connecting-ip'] || req.headers['x-real-ip'] || req.socket.remoteAddress); out(v ? 200 : 404, v || {});
  } catch (e) { console.log('잘못', e.message); out(500, { state: 'err', why: 'busy' }); }
});
srv.listen(+E.PORT || 8080, () => console.log('켜졌어요', srv.address().port, 'maple', !!SRC.maple, 'lol', !!SRC.lol, 'ai', !!talk));

// 30일 동안 아무도 안 본 기록은 지워요 (넥슨: 받은 기록은 30일 안에 새로 받거나 지우기)
async function sweep() {
  for (const [f, S] of live) if (!busy.has(S) && Date.now() - S.seen > HOUR) { live.delete(f); }
  for (const f of await fs.readdir(DIR)) if (/^(maple|lol)-.*\.json$|\.tmp$/.test(f)) { const s = await fs.stat(`${DIR}/${f}`).catch(() => null); if (s && Date.now() - s.mtimeMs > (f.endsWith('.tmp') ? HOUR : KEEP)) await fs.unlink(`${DIR}/${f}`).catch(() => { }); }
}
setInterval(() => sweep().catch(() => { }), HOUR).unref(); sweep().catch(() => { });
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, async () => { await Promise.all([...busy].map(S => save(S).catch(() => { }))); process.exit(0); });
