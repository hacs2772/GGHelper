// 서버 검사: 가짜 넥슨 · 라이엇 · AI 를 이 PC 안에 띄우고, 진짜처럼 물어봐요. 열쇠도 인터넷도 필요 없어요: node server/test.mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { gate } from './gate.mjs';
import { fake, keys, log, hit, over, S, GAMES, today } from './fake.mjs';
const here = new URL('.', import.meta.url).pathname, DAY = 864e5, wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0; const ok = (c, m) => { console.log((c ? '  맞음 ' : '  틀림 ') + m); if (!c) bad++; };

/* ---------- 진짜 서버 켜기 ---------- */
const dir = fs.mkdtempSync(os.tmpdir() + '/gg-'); let port = 18090, kid;
const boot = async env => { const e = { ...process.env }; for (const k of ['NEXON_KEY', 'RIOT_KEY', 'ANTHROPIC_API_KEY', 'AI_MODEL']) delete e[k]; for (const k in e) if (/proxy/i.test(k)) delete e[k];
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
await boot({}); { const on = await get('on'); ok(!on.maple && !on.lol && !on.ai, JSON.stringify(on)); ok((await get('lol', '아무개')).why === 'off', '이름을 물으면 off'); ok((await fetch(`http://127.0.0.1:${port}/api/etc`)).status === 404, '없는 주소는 404'); } await stop();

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

console.log('5) 메이플');
{
  ok((await till('maple', '없는캐릭')).why === 'none', '없는 이름'); ok((await till('maple', '점검중')).why === 'busy', '점검 중');
  const b0 = hit('/maplestory/v1/character/basic'), r = await till('maple', '감자튀김'), d = r.data, n = hit('/maplestory/v1/character/basic') - b0;
  ok(d.gain.length === 90 && d.on === 29 && Math.abs(d.sum - 58) < .01, `90일 중 ${d.on}일, ${d.sum.toFixed(1)}%`); ok(d.best === d.on, '연달아 ' + d.best); ok(n < 60, `안 한 날은 건너뛰어서 ${n}번만 물어봤어요 (다 물으면 92번)`);
  ok(d.gain[89].t === today - DAY, '마지막 날은 어제'); ok(d.weak.length === 3 && d.weak[0].s === '벨트', d.weak.map(g => g.s + g.st).join(' ')); ok(d.cp === 9120 && d.union === 8240, `${d.cp}만 ${d.union}`);
  ok(JSON.stringify(d.rk) === JSON.stringify([['전체', 121400], ['비숍', 6120]]), '좁혀지지 않은 월드 순위는 빼요: ' + JSON.stringify(d.rk)); ok(d.tr[0][1] === 100 && d.tr[5][0] === '손재주', '성향'); ok(over.nexon === 0, '속도 넘은 횟수 ' + over.nexon);
  const id = log.find(x => x.p.endsWith('v1/id')); ok(id.h['x-nxopen-api-key'] === 'NK', '열쇠는 머리말로');
}
await stop();

console.log('6) 열쇠가 끝났을 때');
{ S.keyBad = true; for (const f of fs.readdirSync(dir)) if (f.startsWith('lol-')) { const P = JSON.parse(fs.readFileSync(dir + '/' + f)); P.at = 1; fs.writeFileSync(dir + '/' + f, JSON.stringify(P)); }
  await boot(keys); const r = await till('lol', '졸린오리'); ok(r.state === 'ok' && r.why === 'key' && r.data.n > 200, '예전 기록은 그대로 보여 줘요'); ok((await till('lol', '새사람')).why === 'key', '새 사람은 key'); ok(!/NK|RK|AK/.test(kid.out), '로그에 열쇠가 없어요'); await stop(); }

fake.close(); fake.closeAllConnections(); fs.rmSync(dir, { recursive: true });
console.log(bad ? `\n${bad}개 틀림` : '\n모두 통과'); process.exit(bad ? 1 : 0);
