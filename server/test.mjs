// 서버 검사: 가짜 넥슨 · 라이엇 · AI 를 이 PC 안에 띄우고, 진짜처럼 물어봐요. 열쇠도 인터넷도 필요 없어요: node server/test.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { gate } from './gate.mjs';
import { fake, keys, stockKeys, priceOf, log, hit, over, S, GAMES, today, F } from './fake.mjs';
import { bell, goodSub } from './bell.mjs';
import { stock } from './stock.mjs';
import * as push from 'web-push';
import { createECDH, randomBytes } from 'node:crypto';
import STOCK from '../calc/stock.js';
const here = new URL('.', import.meta.url).pathname, DAY = 864e5, wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (c, m) => { console.log((c ? '  맞음 ' : '  틀림 ') + m); if (!c) bad++; };

/* ---------- 진짜 서버 켜기 ---------- */
const dir = fs.mkdtempSync(os.tmpdir() + '/gg-'); let port = 18090, kid;
const boot = async env => { const e = { ...process.env }; for (const k of ['NEXON_KEY', 'RIOT_KEY', 'STOCK_KEY', 'NEWS_ID', 'NEWS_SECRET', 'ANTHROPIC_API_KEY', 'AI_MODEL']) delete e[k]; for (const k in e) if (/proxy/i.test(k)) delete e[k];
  kid = spawn(process.execPath, [here + 'index.mjs'], { env: { ...e, PORT: ++port, DATA_DIR: dir, ...env }, stdio: ['ignore', 'pipe', 'pipe'] }); kid.out = ''; for (const s of [kid.stdout, kid.stderr]) s.on('data', d => kid.out += d); for (let i = 0; i < 80 && !kid.out.includes('켜졌어요'); i++) await wait(50); };
const stop = async () => { const p = new Promise(r => kid.on('exit', r)); kid.kill('SIGTERM'); await p; };
const get = async (p, q) => (await fetch(`http://127.0.0.1:${port}/api/${p}${q ? '?q=' + encodeURIComponent(q) : ''}`)).json();
const till = async (p, q, f = r => r.state !== 'read', seen = []) => { for (let i = 0; i < 400; i++) { const r = await get(p, q); seen.push(r); if (f(r)) return r; await wait(60); } throw Error('너무 오래'); };

console.log('1) 속도 지키기');
{
  const g = gate([[5, 1], [8, 3]]), t = [], t0 = Date.now(), order = []; await Promise.all([...Array.from({ length: 11 }, () => g.turn(1).then(() => { t.push(Date.now() - t0); order.push(1); })), g.turn(0).then(() => { t.push(Date.now() - t0); order.push(0); })]);
  ok(t.every(x => t.filter(y => y >= x && y < x + 1000).length <= 5 && t.filter(y => y >= x && y < x + 3000).length <= 8), '1초 5번 · 3초 8번을 안 넘어요: ' + t.join(' '));
  ok(order.indexOf(0) === 5, '급한 것이 먼저');
}

console.log('2) 열쇠가 없을 때');
await boot({}); { const on = await get('on'); ok(!on.maple && !on.lol && !on.stock && !on.push && !on.ai, JSON.stringify(on)); ok((await get('stock/rec')).why === 'off', '주식도 off'); ok((await get('lol', '아무개')).why === 'off', '이름을 물으면 off'); ok((await fetch(`http://127.0.0.1:${port}/api/etc`)).status === 404, '없는 주소는 404'); } await stop();

console.log('3) 롤');
await boot(keys);
{
  ok((await till('lol', '없는사람#KR1')).why === 'none', '없는 이름'); await wait(100); ok((await get('lol', '없는사람#KR1')).why === 'none', '다시 물어도 또 안 찾아요'); ok(hit('/riot/account') === 1, '찾은 횟수 ' + hit('/riot/account'));
  ok((await get('lol', '../../etc')).why === 'none' && (await get('lol', '')).why === 'none', '이상한 글자는 안 받아요');
  const seen = [], r = await till('lol', '졸린오리', undefined, seen), d = r.data, half = seen.find(x => x.state === 'read' && x.data);
  ok(half && half.data.n >= 20 && !half.data.all, `다 읽기 전에 ${half && half.data.n}판으로 먼저 보여 줘요`);
  ok(d.n === GAMES - 1 && d.all, `${d.n}판 (다시하기 한 판은 빼요)`); ok(Math.abs(d.hr - (GAMES - 1) / 2) < 1e-6, d.hr + '시간'); ok(d.nm === '졸린 오리#KR1' && d.tier === '골드 2', d.nm + ' ' + d.tier);
  ok(d.q[0].nm === '솔로랭크' && d.q[1].nm === '칼바람' && d.pos[0].nm === '미드', d.q.map(q => q.nm + q.n).join(' ') + ' ' + d.pos.map(q => q.nm + q.n).join(' ')); ok(d.ch[0].nm === '아리' && d.ch[1].nm === '리 신', d.ch.map(c => c.nm + c.n).join(' ')); ok(Math.abs(d.kp - 12 / 17) < .001, '킬 참여 ' + d.kp.toFixed(3));
  ok(d.ai && d.title === '지고는 못 자는 미드', d.title); ok(/가짜 AI/.test(d.say.find(s => s.id === 'champ').t), 'AI 문장'); ok(!/87/.test(d.say.find(s => s.id === 'night').t), '숫자를 지어낸 문장은 버리고 원래 말로: ' + d.say.find(s => s.id === 'night').t);
  const m = log.find(x => x.p === '/v1/messages'), b = JSON.parse(m.body); ok(b.model === 'claude-opus-b' && b.fallbacks === 'default' && b.output_config.effort === 'low', '가장 새 모델, ' + b.output_config.effort); ok(!m.body.includes('오리'), 'AI에게 이름은 안 보내요');
  ok(over.riot === 0, '속도 넘은 횟수 ' + over.riot);
}
await stop();

console.log('4) 껐다 켜기 · 새 판만');
{
  const f = fs.readdirSync(dir).filter(x => x.startsWith('lol-')); ok(f.length === 1, '저장된 사람 ' + f.length); const P = JSON.parse(fs.readFileSync(dir + '/' + f[0])); P.at = 1; fs.writeFileSync(dir + '/' + f[0], JSON.stringify(P));
  S.extra = 2; const n0 = hit('/lol/match/v5/matches/KR_'), a0 = hit('/v1/messages'); await boot(keys); const r = await till('lol', '졸린오리#kr1', x => x.state === 'ok');
  ok(r.data.n === GAMES + 1, r.data.n + '판 ' + (r.why || '')); ok(hit('/lol/match/v5/matches/KR_') - n0 <= 4, '새로 읽은 판 ' + (hit('/lol/match/v5/matches/KR_') - n0)); ok(hit('/v1/messages') === a0, 'AI는 일주일에 한 번');
  const c = log.length; await get('lol', '졸린오리'); ok(log.length === c, '방금 읽은 사람은 다시 안 읽어요');
}

console.log('4-2) 롤 도감 (열쇠 없이)');
{
  let r; for (let i = 0; i < 60; i++) { r = await get('lolbook'); if (r.C) break; await wait(50); } ok(r.v === '15.1.1' && r.C.length === 2 && r.C[1].k === '아리', `새 패치 ${r.v}, 챔피언 ${r.C && r.C.length}`);
  ok(JSON.stringify(r.N[0]) === JSON.stringify({ v: '15.1.1', c: [['Ahri', [['체력', 590, 610], ['Q 구슬 재사용', '7', '9 / 8 / 7 / 6 / 5'], ['Q 구슬 소모', '55', '50']]]], i: [['새 칼', [['값', '', 900]], 'new'], ['긴 칼', [['값', 350, 400]]], ['옛 칼', [], 'out']] }), '바뀐 것: ' + JSON.stringify(r.N[0]));
  const u = await (await fetch(`http://127.0.0.1:${port}/api/lolbook?v=15.1.1`)).json(); ok(u.v === '15.1.1' && !u.C, '같은 패치면 짧게'); ok((await get('on')).lolv === '15.1.1', '첫 화면에 알려 줄 패치'); const n = hit('/cdn/'); await get('lolbook'); ok(hit('/cdn/') === n, '여섯 시간 안에는 또 안 받아요');
}
console.log('5) 메이플');
{
  ok((await till('maple', '없는캐릭')).why === 'none', '없는 이름'); ok((await till('maple', '점검중')).why === 'busy', '점검 중');
  const b0 = hit('/maplestory/v1/character/basic'), r = await till('maple', '감자튀김'), d = r.data, n = hit('/maplestory/v1/character/basic') - b0;
  ok(d.gain.length === 90 && d.on === 29 && Math.abs(d.sum - 58) < .01, `90일 중 ${d.on}일, ${d.sum.toFixed(1)}%`); ok(d.best === d.on, '연달아 ' + d.best); ok(n < 60, `안 한 날은 건너뛰어서 ${n}번만 물어봤어요 (다 물으면 92번)`);
  ok(d.gain[89].t === today - DAY, '마지막 날은 어제'); ok(d.weak.length === 3 && d.weak[0].s === '벨트', d.weak.map(g => g.s + g.st).join(' ')); ok(d.cp === 9120 && d.union === 8240, `${d.cp}만 ${d.union}`);
  ok(JSON.stringify(d.rk) === JSON.stringify([['전체', 121400], ['비숍', 6120]]), '좁혀지지 않은 월드 순위는 빼요: ' + JSON.stringify(d.rk)); ok(d.tr[0][1] === 100 && d.tr[5][0] === '손재주', '성향'); ok(over.nexon === 0, '속도 넘은 횟수 ' + over.nexon);
  const id = log.find(x => x.p.endsWith('v1/id')); ok(id.h['x-nxopen-api-key'] === 'NK', '열쇠는 머리말로');
  const e = await get('mevent'); await get('mevent'); ok(JSON.stringify(e.L) === JSON.stringify([['눈꽃 이벤트', 20270120, 'https://maplestory.nexon.com/News/Event/1'], ['밤 이벤트', 20270217, '']]) && S.evs === 1, '이벤트 끝나는 날 (0시에 끝나면 앞날), 하루 한 번만: ' + JSON.stringify(e.L));
}
await stop();

console.log('6) 열쇠가 끝났을 때');
{ S.keyBad = true; for (const f of fs.readdirSync(dir)) if (f.startsWith('lol-')) { const P = JSON.parse(fs.readFileSync(dir + '/' + f)); P.at = 1; fs.writeFileSync(dir + '/' + f, JSON.stringify(P)); }
  await boot(keys); const r = await till('lol', '졸린오리'); ok(r.state === 'ok' && r.why === 'key' && r.data.n > 200, '예전 기록은 그대로 보여 줘요'); ok((await till('lol', '새사람')).why === 'key', '새 사람은 key'); ok(!/NK|RK|AK/.test(kid.out), '로그에 열쇠가 없어요'); await stop(); }

console.log('7) 주식');
S.keyBad = false; const postTo = (p, b, h = {}) => fetch(`http://127.0.0.1:${port}/api/${p}`, { method: 'POST', headers: { 'content-type': 'application/json', origin: `http://127.0.0.1:${port}`, ...h }, body: typeof b === 'string' ? b : JSON.stringify(b) });
const ec = createECDH('prime256v1'); ec.generateKeys(); const sub = { endpoint: 'https://fcm.googleapis.com/fcm/send/abc', keys: { p256dh: ec.getPublicKey('base64url'), auth: randomBytes(16).toString('base64url') } };
{
  await boot({ ...keys, ...stockKeys }); const on = await get('on'); ok(on.stock && on.push.length > 80, '주식 켜짐, 알람 열쇠 ' + on.push.length + '글자');
  const seen = [], t0 = Date.now(), r = await till('stock/rec', '', undefined, seen); ok(seen.some(x => x.state === 'read' && x.got > 0 && x.of === 420), '모으는 중에는 몇 일째인지 알려 줘요'); ok(r.state === 'ok' && r.days === 420 - STOCK.HOLD - STOCK.NEED, `${r.days}일 치 성적, ${((Date.now() - t0) / 1000).toFixed(1)}초`);
  ok(r.rules.map(x => x.id).join() === 'up,turn,rush' && r.base.n > 5000, `아무거나 ${r.base.n}번 중 ${(r.base.up * 100).toFixed(0)}%`); for (const x of r.rules) console.log('     ', x.l, x.hit + '/' + x.n, x.now.map(y => y.nm + ': ' + y.why.join(', ')).join(' | '));
  ok(r.rules[0].now.some(x => x.nm === '오름전자') && r.rules[1].now.some(x => x.nm === '돌아선조선') && r.rules[2].now.some(x => x.nm === '북적게임즈'), '심어 둔 회사를 다 찾아요'); ok(r.rules.every(x => x.now.length <= 5 && !x.now.some(y => y.nm === '없어진상사')), '없어진 회사는 추천 안 해요');
  const f = await get('stock/find', '전자'); ok(f.list[0].nm === '오름전자' && f.list[0].p === priceOf(0, 0), `${f.list[0].nm} ${f.list[0].p}`); ok((await get('stock/find', '000020')).list[0].nm === '쪼갠식품' && !(await get('stock/find', '코넥스')).list.length && !(await get('stock/find', '없어진')).list.length, '번호로도 찾고, 코넥스와 없어진 회사는 안 나와요');
  const m = await (await fetch(`http://127.0.0.1:${port}/api/stock/my?c=000020,000010,zzz`)).json(); ok(m.list.length === 2 && m.list[0].h.length === 60 && m.list[0].ev.length === 1 && Math.abs(m.list[0].ev[0][1] - .2) < .001, `쪼갠 날을 알려 줘요 ${JSON.stringify(m.list[0].ev)}`);
  { const o = await get('stock/one', '000010').catch(() => ({})), one = async c => (await fetch(`http://127.0.0.1:${port}/api/stock/one?c=${c}`)).json(), nw = async c => (await fetch(`http://127.0.0.1:${port}/api/stock/news?c=${c}`)).json(), a = await one('000010'), z = await one('zzz');
    ok(on.news && a.state === 'ok' && a.see.f === 'up' && a.see.good.length > 0 && a.h.length === 60 && a.past.n > 100 && a.past.lo < a.past.hi && z.why === 'none' && o, `전망: ${a.nm} ${STOCK.FLOW[a.see.f][0]}, ${(a.past.up * 100).toFixed(0)}% (아무거나 ${(a.past.base.up * 100).toFixed(0)}%), ${a.see.good.concat(a.see.bad).join(' / ')}`);
    const c0 = hit('/search/v1/news'), [w] = await Promise.all([nw('000010'), nw('000010')]), T = w.list.map(x => x.t); ok(w.state === 'ok' && hit('/search/v1/news') - c0 === 1, '같은 회사 기사는 한 번만 물어봐요'); ok(T.length === 3 && T[0] === '오름전자, 1분기 이익 "깜짝" 늘어 & 또' && T[1] === '오늘 많이 산 주식' && w.list.every(x => /^https:/.test(x.u) && x.s === 'shinmun.example'), '비슷한 제목 · 딴 이야기 · 나쁜 주소 · 오래된 기사는 빼요: ' + T.join(' | ')); ok((await nw('zzz')).why === 'none', '없는 회사는 안 찾아요');
    const mn = async c => (await fetch(`http://127.0.0.1:${port}/api/stock/money?c=${c}`)).json(), m0 = await mn('000010'), m1 = await mn('000020'), h0 = hit('/getSummFinaStat_V2') || hit('/1160100/service'); await mn('000010');
    ok(m0.all && m0.y.map(x => x.y).join() === '2022,2023,2024,2025' && m0.y[2].s === 22e11 && m0.y[1].o === -5e10, `실적: 네 해, 연결 먼저, 같은 해는 나중 것 (${m0.y.map(x => STOCK.cash(x.o)).join(' ')})`); ok(!m1.all && m1.y.length === 1, '연결이 없으면 별도'); ok((hit('/getSummFinaStat_V2') || hit('/1160100/service')) === h0, '실적은 하루 동안 다시 안 물어봐요'); ok((await mn('000090')).y.length === 0 && (await mn('zzz')).why === 'none', '자료가 없는 회사');
    S.noMoney = true; ok((await mn('000040')).why === 'key' && (await one('000040')).state === 'ok', '실적만 신청을 안 했으면 실적만 안 나와요'); S.noMoney = false;
    S.newsBad = true; const b = await nw('000020'); ok(b.why === 'key', '기사 열쇠가 틀리면 key'); S.newsBad = false; }
  ok((await postTo('stock/bell', { sub, list: [] }, { origin: 'https://evil.example' })).status === 403, '다른 사이트에서 보낸 것은 안 받아요'); ok((await postTo('stock/bell', 'x'.repeat(30000))).status === 413 && (await postTo('stock/bell', '{')).status === 400, '너무 길거나 깨진 것');
  ok(!(await (await postTo('stock/bell', { sub: { ...sub, endpoint: 'https://127.0.0.1/x' }, list: [{ c: '000010', hi: 1 }] })).json()).ok, '엉뚱한 알람 주소는 안 받아요'); ok((await (await postTo('stock/bell', { sub, list: [{ c: '000010', hi: 99999, lo: 0, u: 10, d: 0 }] })).json()).n === 1, '알람을 걸어요');
  const pk = { n: 40, in: 26, low: 20, lowin: 9, act: 60, up: 24, upw: 5, good: 20, quiet: 8, end: 12 }, a = await (await postTo('poker', pk)).json(); ok(a.ok && a.title && a.t.in, 'AI가 포커 숫자를 읽어요: ' + a.title); ok(!(await (await postTo('poker', { ...pk, in: 41 })).json()).ok && !(await (await postTo('poker', { ...pk, n: 5 })).json()).ok, '말이 안 되거나 적은 숫자는 안 보내요');
  await stop(); ok(!/S\+K|S%2BK|NSK/.test(kid.out), '로그에 열쇠가 없어요'); const c0 = hit('/1160100'); await boot({ ...stockKeys }); await wait(500); ok((await get('stock/rec')).state === 'ok' && hit('/1160100') - c0 <= 6, `껐다 켜면 저장한 것으로 바로, ${hit('/1160100') - c0}번만 물어봤어요`); ok(JSON.parse(fs.readFileSync(dir + '/bells.json')) && Object.keys(JSON.parse(fs.readFileSync(dir + '/bells.json'))).length === 1, '걸어 둔 알람도 남아 있어요'); await stop();
  // 중간에 끊겨도 알람은 가고, 망가진 파일은 다시 받아요
  { const d3 = fs.mkdtempSync(os.tmpdir() + '/gg-'), told = [], mk = (base, onDay = async (co, d) => { told.push(d); }) => stock({ key: 'S+K/=', base, dir: d3, perSec: 2000, onDay }), box = d3 + '/stock', upto = async f => { for (let i = 0; i < 300 && !f(); i++) await wait(40); }; fs.cpSync(dir + '/stock', box, { recursive: true });
    const F1 = fs.readdirSync(box).filter(f => /^\d/.test(f)).sort(), top = F1[F1.length - 1], midf = F1[200]; fs.unlinkSync(`${box}/${top}`); fs.writeFileSync(`${box}/${midf}`, ''); fs.writeFileSync(box + '/none.json', '');
    let first = true; const A = mk(F, async (co, d) => { if (first) { first = false; throw Error('끊김'); } told.push(d); }); await A.start(); ok(A.co.size > 30, '망가진 파일이 있어도 켜져요'); await upto(() => A.day === top.slice(0, 8) && fs.statSync(`${box}/${midf}`, { throwIfNoEntry: false })?.size > 0); await wait(200); ok(fs.statSync(`${box}/${midf}`).size > 100, '망가진 날은 다시 받아요');
    ok(A.day === top.slice(0, 8) && told.length === 0, '알람을 보내다 끊기면'); await A.look(); ok(told.join() === A.day, '다음에 다시 보내요'); await A.look(); ok(told.length === 1, '한 번만'); A.stop();
    fs.unlinkSync(`${box}/${top}`); fs.unlinkSync(`${box}/${F1[F1.length - 3]}`); told.length = 0; S.oneDay = true; const C = mk(F); await C.start(); await upto(() => told.length); ok(told.join() === top.slice(0, 8), '새 값을 받은 뒤에 끊겨도 그날 알람은 가요'); S.oneDay = false; C.stop();
    const o = C.api.one('000010'); ok(o.days.length === o.h.length && o.days[59] === top.slice(0, 8), '그래프에 날짜가 붙어요'); fs.rmSync(d3, { recursive: true }); }
  S.keyBad = true; const d2 = fs.mkdtempSync(os.tmpdir() + '/gg-'); await boot({ ...stockKeys, DATA_DIR: d2 }); await wait(300); ok((await get('stock/rec')).why === 'key', '열쇠가 틀리면 key'); await stop(); fs.rmSync(d2, { recursive: true }); S.keyBad = false;
}

console.log('8) 알람');
{
  const box = {}, out = [], B = bell({ rd: async f => box[f] ? JSON.parse(box[f]) : null, wr: async (f, v) => { box[f] = JSON.stringify(v); }, send: async (s, b, o) => { push.generateRequestDetails(s, b, o); if (s.endpoint.endsWith('gone')) throw Object.assign(Error(), { statusCode: 410 }); out.push(JSON.parse(b)); } }); await B.start();
  ok(goodSub(sub) && goodSub({ ...sub, endpoint: 'https://web.push.apple.com/Qx' }) && !goodSub({ ...sub, endpoint: 'https://push.apple.com.evil.kr/' }) && !goodSub({ ...sub, endpoint: 'http://fcm.googleapis.com/x' }) && !goodSub({}), '폰 회사 주소만');
  const co = (p, f = 1) => new Map([['000010', { nm: '오름전자', p, f }]]), L = [{ c: '000010', hi: 11000, lo: 9500, u: 10, d: 5 }], O = 'https://gg.example'; B.set({ sub, list: L }, O);
  await B.day(co(10900), '20261201'); ok(!out.length, '안 닿으면 조용'); await B.day(co(11050), '20261202'); ok(out.length === 1 && out[0].t === '오름전자 +10%에 닿았어요' && out[0].b === '12월 2일 끝난 값 11,050원', JSON.stringify(out[0])); await B.day(co(11200), '20261203'); ok(out.length === 1, '한 번 울리면 또 안 울려요');
  B.set({ sub, list: L }, O); await B.day(co(11300), '20261204'); ok(out.length === 1, '같은 값으로 다시 보내도 또 안 울려요'); await B.day(co(9400), '20261205'); ok(out.length === 2 && /−5%/.test(out[1].t), '반대쪽은 따로 울려요');
  B.set({ sub, list: [{ ...L[0], hi: 12000, u: 20 }] }, O); await B.day(co(2300, .2), '20261208'); ok(out.length === 2, '5대 1로 쪼갠 날은 걸어 둔 값도 바꿔서 안 울려요'); await B.day(co(2450), '20261209'); ok(out.length === 3 && /\+20%/.test(out[2].t), '쪼갠 뒤에도 맞게 울려요');
  { const C = bell({ rd: async () => null, wr: async () => { }, send: async (s, b) => { out2.push(JSON.parse(b)); } }), out2 = [], c2 = (p, ev, f = 1) => new Map([['000010', { nm: '오름전자', p, f, ev }]]); await C.start(); C.set({ sub, list: L }, O, '20261201'); await C.day(c2(2100, [['20261203', .2]]), '20261207'); ok(!out2.length, 'PC가 꺼진 사이에 쪼갠 것도 맞춰요'); await C.day(c2(2250, [['20261203', .2]]), '20261208'); ok(out2.length === 1, '한 번만 맞춰요: ' + JSON.stringify(out2)); C.set({ sub, list: [{ ...L[0], hi: 2200, lo: 1900 }] }, O, '20261208'); await C.day(c2(2260, [['20261203', .2]]), '20261209'); ok(out2.length === 1, '폰이 맞춘 값을 다시 보내도 또 안 울려요'); }
  ok((await B.test({ sub })).ok && (await B.test({ sub })).why === 'busy', '시험 알람은 20초에 한 번'); const g = { ...sub, endpoint: sub.endpoint + 'gone' }; B.set({ sub: g, list: L }, O); ok(B.size === 2, '두 대'); await B.day(co(20000), '20261210'); ok(B.size === 1, '앱을 지운 폰은 목록에서 빼요'); B.set({ sub, list: [] }, O); ok(B.size === 0, '빈 목록이면 지워요');
}

console.log('9) 친구 비밀번호');
{
  const d = fs.mkdtempSync(os.tmpdir() + '/gg-'), go = (p, o = {}) => fetch(`http://127.0.0.1:${port}/api/${p}`, o), H = (c, ip) => ({ ...(c ? { cookie: c } : {}), ...(ip ? { 'cf-connecting-ip': ip } : {}) }), login = (pw, ip = '1.1.1.1', o = {}) => go('login', { method: 'POST', headers: { 'content-type': 'application/json', origin: `http://127.0.0.1:${port}`, 'cf-connecting-ip': ip, ...o }, body: JSON.stringify({ pw }) }), ck = r => (r.headers.get('set-cookie') || '').split(';')[0];
  await boot({ DATA_DIR: d, APP_PASSWORD: 'Friend77' }); const a = await go('on'); ok(a.status === 401 && (await a.json()).why === 'lock' && (await go('stock/find?q=a')).status === 401 && (await go('maple?q=a')).status === 401, '비밀번호 없이는 아무것도 안 줘요'); ok((await go('poker', { method: 'POST', headers: { 'content-type': 'application/json', origin: `http://127.0.0.1:${port}` }, body: '{}' })).status === 401, '보내는 것도');
  const no = await login('wrong'), yes = await login(' friend77 '), c = ck(yes); ok((await no.json()).why === 'no' && !ck(no) && (await yes.json()).ok && /^gg=[0-9a-f]{64}$/.test(c) && /HttpOnly; SameSite=Lax/.test(yes.headers.get('set-cookie')), '틀리면 no, 맞으면 쿠키 (큰 글자와 빈칸은 봐줘요)'); const on = await go('on', { headers: H(c) }); ok(on.status === 200 && (await on.json()).pw === true && ck(on) === c, '쿠키가 있으면 열려요'); ok((await go('on', { headers: H('gg=' + 'a'.repeat(64)) })).status === 401, '지어낸 쿠키는 안 돼요'); ok((await login('Friend77', '1.1.1.1', { origin: 'https://evil.example' })).status === 403, '다른 사이트에서는 못 넣어요');
  for (const x of [null, 5, { a: 1 }, 'x'.repeat(5000)]) await login(x, '3.3.3.3'); for (let i = 0; i < 10; i++) await login('bad' + i, '2.2.2.2'); ok((await (await login('Friend77', '2.2.2.2')).json()).why === 'many' && (await (await login('Friend77', '4.4.4.4')).json()).ok, '열 번 틀린 곳만 잠깐 막아요');
  await stop(); ok(!/friend77/i.test(kid.out), '로그에 비밀번호가 없어요'); await boot({ DATA_DIR: d, APP_PASSWORD: 'Friend77' }); ok((await go('on', { headers: H(c) })).status === 200, '서버를 껐다 켜도 다시 안 물어봐요'); await stop(); await boot({ DATA_DIR: d, APP_PASSWORD: 'other88' }); ok((await go('on', { headers: H(c) })).status === 401, '비밀번호를 바꾸면 다시 물어봐요'); await stop(); await boot({ DATA_DIR: d, APP_PASSWORD: '' }); const f = await go('on'); ok(f.status === 200 && (await f.json()).pw === false, '비워 두면 안 물어봐요'); await stop(); fs.rmSync(d, { recursive: true });
  const { lock } = await import('./lock.mjs'); let t = 0; const L = await lock({ pw: 'abcdef', rd: async () => null, wr: async () => { }, now: () => t }); for (let i = 0; i < 10; i++) L.login({ pw: 'x' }, '2001:db8:1:2::' + i); ok(L.login({ pw: 'abcdef' }, '2001:db8:1:2::99') === 'many', '같은 집의 긴 주소는 하나로 쳐요'); t = 16 * 6e4; ok(L.login({ pw: 'abcdef' }, '2001:db8:1:2::99') === '', '15분 뒤에는 다시 돼요');
}

fake.close(); fake.closeAllConnections(); fs.rmSync(dir, { recursive: true });
console.log(bad ? `\n${bad}개 틀림` : '\n모두 통과'); process.exit(bad ? 1 : 0);
