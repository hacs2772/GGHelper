// GGHelper 엔진 검사: node scripts/check.mjs
import { readFileSync } from 'node:fs';
// 1) 52장에서 나올 수 있는 5장 조합 2,598,960개를 모두 판정해서 족보별 개수가 정답과 같은지
// 2) 족보 이름 · 비교(키커 포함)
// 3) 잘 알려진 승률(AA 대 1명 약 85% 등)과 맞는지
// 4) 살아 있는 상대의 카드가 보였을 때 그 사람 패로 넣어서 계산하는지
// 5) 넛츠 6) 섯다 족보 · 특수 패 · 승률 7) 스타팅 핸드 표
// 8) 요트다이스 점수 · 전략 표 9) 고스톱 점수
// 10) 롤 · 메이플 11) 세븐포커 12) 포커 스타일 13) 주식 14) 윷놀이 · 블랙잭 · 사다리 · 낱말
// 15) 화면이 불러오는 파일이 다 있는지, 인터넷 없이 쓰기(sw.js) · 서버(Dockerfile) 목록이 맞는지
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../calc/engine.js');
let bad = 0;
const ok = (cond, msg) => { if (!cond) { bad++; console.log('  틀림: ' + msg); } };
const cards = s => s.split(' ').map(E.C);
const score = s => { const c = cards(s); return E.ev(c, c.length); };

console.log('1) 5장 조합 전부 판정');
const want = [1302540, 1098240, 123552, 54912, 10200, 5108, 3744, 624, 40];
const got = new Array(9).fill(0), h = new Int32Array(5);
for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) for (let c = b + 1; c < 52; c++)
  for (let d = c + 1; d < 52; d++) for (let e = d + 1; e < 52; e++) {
    h[0] = a; h[1] = b; h[2] = c; h[3] = d; h[4] = e; got[E.ev(h, 5) >> 20]++;
  }
E.CAT.forEach((n, i) => ok(got[i] === want[i], `${n}: ${got[i]} (정답 ${want[i]})`));

console.log('2) 족보 이름 · 비교');
const names = {
  'As Ks Qs Js 10s 2d 3c': '로열 스트레이트 플러시', '9h 8h 7h 6h 5h Ah 2c': '9 탑 스트레이트 플러시',
  'Qs Qh Qd Qc 5d 2s 3s': 'Q 포카드', 'Ks Kh Kd 7c 7s 7d 3d': 'K 풀하우스 (7 페어)',
  'Ad Jd 8d 6d 2d Kd 3s': 'A 탑 플러시', 'As 2d 3c 4h 5s Kd Kh': '백스트레이트 (A-2-3-4-5)',
  'As Ks Qd Jc 10h 2d 3c': '마운틴 (A 탑 스트레이트)', '8s 8h 8c Kd 3s 4d 9c': '8 트리플',
  'Jh Jc 4s 4d Ac 3c 3d': 'J·4 투페어', 'Ah Qc 9s 5d 3c 2h 7d': 'A 하이카드',
};
for (const [k, v] of Object.entries(names)) ok(E.handName(score(k)) === v, `${k} → ${E.handName(score(k))} (정답 ${v})`);
const win = [
  ['As Ad Kc 7d 2h 3s 9c', 'Ks Kd Ac 7d 2h 3s 9c'],   // AA > KK
  ['Jh Jc 4s 4d 3c 3d Ac', 'Jh Jc 4s 4d 3c 3d Kc'],   // 페어 셋이면 키커 A
  ['2s 3d 4c 5h 6s Kd Kh', 'As 2d 3c 4h 5s Kd Kh'],   // 6 탑 > 백스트레이트
  ['Ah Kh Qh Jh 9h 2c 3d', 'Ah Kh Qh Jh 8h 2c 3d'],   // 플러시 다섯째 카드
  ['Ks Kh Kd 8c 8s 2d 3d', 'Ks Kh Kd 7c 7s 7d 3d'],   // KKK88 > KKK77
];
for (const [a, b] of win) ok(score(a) > score(b), `${a} 가 ${b} 보다 세야 해요`);
ok(score('As Kd Qh Jc 9s 3d 2c') === score('Ad Ks Qc Jh 9d 3s 2h'), '무늬만 다르면 비겨야 해요');

console.log('3) 알려진 승률');
const eq = (hole, opp, n = 80000) => {
  const hc = cards(hole), deck = [];
  for (let c = 0; c < 52; c++) if (!hc.includes(c)) deck.push(c);
  const g = E.grp(-1, [], deck, hc);
  for (let i = 0; i < n; i++) E.sim(g, hc, opp);
  return (g.w + g.t / 2) / g.n * 100;
};
for (const [hole, opp, lo, hi] of [['As Ah', 1, 84.2, 86.2], ['7s 2h', 1, 33.6, 35.6], ['Ks Qs', 1, 62.4, 64.4], ['As Ah', 9, 30, 32.5]]) {
  const v = eq(hole, opp);
  ok(v > lo && v < hi, `${hole} 대 ${opp}명: ${v.toFixed(1)}% (${lo}~${hi}%)`);
}

console.log('4) 상대가 보여 준 카드');
// 내 KK 대 상대 A 한 장이 보임: 보인 카드를 그 사람 패로 넣은 값이,
// 나머지 한 장을 하나하나 정해서 따로 계산한 평균과 같아야 해요 (둘 다 약 67%)
{
  const hc = cards('Ks Kd'), shown = E.C('Ah'), deck = [];
  for (let c = 0; c < 52; c++) if (!hc.includes(c) && c !== shown) deck.push(c);
  const g = E.grp(-1, [], deck, hc);
  for (let i = 0; i < 200000; i++) E.sim(g, hc, 1, [[shown, -1]]);
  const v = (g.w + g.t / 2) / g.n * 100;
  let tot = 0;
  for (const x of deck) {
    const g1 = E.grp(-1, [], deck.filter(c => c !== x), hc);
    for (let i = 0; i < 8000; i++) E.sim(g1, hc, 1, [[shown, x]]);
    tot += (g1.w + g1.t / 2) / g1.n;
  }
  const avg = tot / deck.length * 100;
  ok(Math.abs(v - avg) < 1 && v > 65 && v < 69, `KK 대 A가 보인 상대: ${v.toFixed(1)}% / 따로 계산 ${avg.toFixed(1)}%`);
  // 두 장 다 보이면: KK 대 AA 약 18%
  const aa = [E.C('Ah'), E.C('Ac')], d2 = [];
  for (let c = 0; c < 52; c++) if (!hc.includes(c) && !aa.includes(c)) d2.push(c);
  const g2 = E.grp(-1, [], d2, hc);
  for (let i = 0; i < 80000; i++) E.sim(g2, hc, 1, [aa]);
  const v2 = (g2.w + g2.t / 2) / g2.n * 100;
  ok(v2 > 17 && v2 < 19.5, `KK 대 AA: ${v2.toFixed(1)}% (17~19.5%)`);
}

console.log('5) 넛츠 (나를 이기는 패)');
{
  let r = E.beaters(cards('As Ks'), cards('Qs Js 10s 2d 3c'), []);
  ok(r.beat === 0 && r.tie === 0 && r.total === 990, `로열이면 이기는 패 0개 (${r.beat}/${r.total})`);
  r = E.beaters(cards('9h 9d'), cards('Ks 7h 2c 9c 4d'), []);
  ok(r.beat === 3 && r.groups.length === 1 && r.groups[0].cat === 3, `9 셋 대 K 셋 3조합 (${r.beat})`);
  r = E.beaters(cards('9h 9d'), cards('Ks 7h 2c 9c 4d'), [E.C('Kh')]);
  ok(r.beat === 1, `K 한 장이 버려졌으면 K 셋은 1조합 (${r.beat})`);
}

console.log('6) 섯다');
const SD = require('../calc/sutda.js');
{
  const id = (m, sp) => (m - 1) * 2 + (sp ? 0 : 1);
  const H = (a, b) => SD.hand(a, b);
  const names = [[id(3,1), id(8,1), '38광땡'], [id(1,1), id(8,1), '18광땡'], [id(10,0), id(10,1), '장땡'], [id(9,1), id(9,0), '9땡'],
    [id(1,0), id(2,1), '알리'], [id(1,1), id(4,0), '독사'], [id(4,0), id(6,0), '세륙'], [id(4,1), id(7,1), '암행어사'], [id(3,1), id(7,1), '땡잡이'],
    [id(4,0), id(9,1), '구사'], [id(4,1), id(9,1), '멍텅구리구사'], [id(5,0), id(4,1), '갑오'], [id(2,0), id(8,0), '망통'], [id(3,0), id(8,1), '1끗'], [id(1,0), id(8,0), '9끗']];
  for (const [a, b, n] of names) ok(H(a, b).name === n || (n === '9끗' && H(a, b).name === '갑오'), `섯다 ${SD.label(a)} + ${SD.label(b)} → ${H(a, b).name} (정답 ${n})`);
  // 특수 패
  ok(SD.result([H(id(4,1), id(7,1)), H(id(1,1), id(3,1))]) === 'w', '암행어사가 13광땡을 잡아요');
  ok(SD.result([H(id(4,1), id(7,1)), H(id(3,1), id(8,1))]) === 'l', '암행어사는 38광땡은 못 잡아요');
  ok(SD.result([H(id(3,1), id(7,1)), H(id(9,1), id(9,0))]) === 'w', '땡잡이가 9땡을 잡아요');
  ok(SD.result([H(id(3,1), id(7,1)), H(id(10,1), id(10,0))]) === 'l', '땡잡이는 장땡은 못 잡아요');
  ok(SD.result([H(id(4,0), id(9,0)), H(id(1,0), id(2,0))]) === 't', '구사: 상대가 알리면 다시');
  ok(SD.result([H(id(4,0), id(9,0)), H(id(2,0), id(2,1))]) === 'l', '구사: 상대가 땡이면 짐');
  ok(SD.result([H(id(4,1), id(9,1)), H(id(10,0), id(10,1))]) === 't', '멍텅구리구사: 상대가 장땡이면 다시');
  // 20장에서 나오는 190가지 패의 개수
  const cnt = {}; for (let a = 0; a < 20; a++) for (let b = a + 1; b < 20; b++) { const n = H(a, b).name; cnt[n] = (cnt[n] || 0) + 1; }
  ok(cnt['38광땡'] === 1 && cnt['13광땡'] === 1 && cnt['18광땡'] === 1 && cnt['장땡'] === 1 && cnt['알리'] === 4 && cnt['암행어사'] === 1 && cnt['땡잡이'] === 1 && cnt['멍텅구리구사'] === 1 && cnt['구사'] === 3, '섯다 190가지 패 개수: ' + JSON.stringify(cnt));
  // 한 명일 때: 몬테카를로 값이 전부 센 값과 같아야 해요
  for (const hole of [[id(5,0), id(5,1)], [id(1,0), id(2,1)], [id(3,1), id(7,1)], [id(2,0), id(6,1)]]) {
    const ex = SD.beaters(hole, []), mc = SD.odds(hole, 1, [], [], 60000);
    const wEx = (ex.total - ex.beat - ex.tie) / ex.total * 100;
    ok(Math.abs(mc.w * 100 - wEx) < 1, `섯다 ${ex.me.name} 한 명: ${(mc.w * 100).toFixed(1)}% / 전부 센 값 ${wEx.toFixed(1)}%`);
  }
}

console.log('7) 스타팅 핸드 표');
{
  const ST = require('../calc/starting.js');
  const r1 = ST.rank(1, E.C('As'), E.C('Ah')), r2 = ST.rank(1, E.C('7s'), E.C('2h')), r3 = ST.rank(5, E.C('As'), E.C('Ks'));
  ok(r1.top < 1 && Math.abs(r1.w + r1.t / 2 - 85.2) < 1.2, `AA 한 명: 상위 ${r1.top.toFixed(1)}%, ${r1.w}%`);
  ok(r2.top > 90, `72o 한 명: 상위 ${r2.top.toFixed(1)}%`);
  ok(r3.top < 4, `AKs 다섯 명: 상위 ${r3.top.toFixed(1)}%`);
  let sum = 0; for (let i = 0; i < 169; i++) sum += ST.weight(i); ok(sum === 1326, `시작 패 조합 수 ${sum}`);
}

console.log('8) 요트다이스');
{
  const Y = require('../calc/yacht.js');
  const T = [[0, [1, 1, 3, 1, 6], 3], [5, [6, 6, 1, 2, 3], 12], [6, [1, 2, 3, 4, 6], 16], [7, [5, 5, 5, 5, 2], 22], [7, [5, 5, 5, 2, 2], 0], [8, [5, 5, 5, 2, 2], 19], [8, [5, 5, 5, 2, 3], 0],
    [9, [1, 2, 3, 4, 4], 15], [9, [3, 4, 5, 6, 1], 15], [9, [1, 2, 3, 5, 6], 0], [10, [2, 3, 4, 5, 6], 30], [10, [1, 2, 3, 4, 6], 0], [11, [4, 4, 4, 4, 4], 50], [11, [4, 4, 4, 4, 1], 0]];
  for (const [k, d, w] of T) ok(Y.pts(k, d) === w, `${Y.NAMES[k]} ${d.join('')} → ${Y.pts(k, d)} (정답 ${w})`);
  // 처음 다섯 개를 굴린 모든 경우(7,776가지)마다 가장 좋은 것을 남겼을 때 평균
  const first = e => { let t = 0; for (const d of Y.MS[5]) { let w = 120; for (let n = 1; n < 7; n++) for (let c = d.filter(x => x === n).length; c > 1; c--) w /= c; let b = -1; for (let m = 0; m < 32; m++) b = Math.max(b, e[Y.key(d.filter((_, i) => m >> i & 1))]); t += w * b; } return t / 7776; };
  const yo = first(Y.solve(d => Y.pts(11, d) ? 1 : 0)[2]) * 100;
  ok(Math.abs(yo - 4.603) < .001, `세 번 굴려 요트 ${yo.toFixed(3)}% (정답 4.603%)`);
  ok(Y.total({ 0: 3, 1: 6, 2: 9, 3: 12, 4: 15, 5: 18 }) === 98 && Y.total({ 0: 2, 1: 6, 2: 9, 3: 12, 4: 15, 5: 18 }) === 62, '63점 보너스 35');
  // 표(C로 계산)의 평균 점수가, 다음 칸 표로 여기서 다시 계산한 평균과 같은지: 아무 상황 40가지
  let far = 0, seed = 7; const rnd = n => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
  for (let i = 0; i < 40; i++) {
    const used = {}; for (let k = 0; k < 12; k++) if (rnd(12) < i % 12) used[k] = k < 6 ? (k + 1) * rnd(5) : 0;
    if (Object.keys(used).length === 12) continue;
    far = Math.max(far, Math.abs(first(Y.plan(used)[2]) - Y.average(used)));
  }
  ok(far < .06, `전략 표와 다시 계산한 값의 차이 최대 ${far.toFixed(3)}점`);
  ok(Math.abs(Y.average() - 191.77) < .05, `가장 잘했을 때 평균 ${Y.average().toFixed(2)}점`);
}

console.log('9) 고스톱');
{
  const G = require('../calc/gostop.js'), at = s => s.split(' ').filter(Boolean).map(x => { const m = parseInt(x, 10), t = x.replace(/^\d+/, ''); const i = G.CARDS.findIndex(c => c[0] === m && c[1] === t); ok(i >= 0, `${x} 카드가 없어요`); return i; });
  ok(G.CARDS.length === 24, `그림 카드 ${G.CARDS.length}장`);
  const T = [['1광 3광 8광', {}, 3], ['1광 3광 12광', {}, 2], ['1광 3광 8광 12광', {}, 4], ['1광 3광 8광 11광 12광', {}, 15], ['1광 3광', {}, 0], ['2열끗 4열끗 8열끗', {}, 5], ['2열끗 4열끗 5열끗 6열끗 8열끗', {}, 6],
    ['1홍단 2홍단 3홍단', {}, 3], ['6청단 9청단 10청단', {}, 3], ['4초단 5초단 7초단', {}, 3], ['1홍단 2홍단 6청단 9청단 12비띠', {}, 1], ['1홍단 2홍단 3홍단 6청단 9청단', {}, 4], ['', { pi: 9 }, 0], ['', { pi: 12 }, 3],
    ['1광 3광 8광', { go: 1 }, 4], ['1광 3광 8광', { go: 2 }, 5], ['1광 3광 8광', { go: 3 }, 12], ['1광 3광 8광', { go: 4 }, 28], ['', { go: 2 }, 0], ['1광 3광 8광', { shake: 1 }, 6], ['1광 3광 8광', { shake: 2, gwangbak: true }, 24],
    ['1광 3광 8광', { pibak: true }, 3], ['', { pi: 10, pibak: true }, 2], ['5열끗 6열끗 7열끗 9열끗 10열끗 12열끗 2열끗', {}, 6], ['1홍단 2홍단 3홍단 2열끗 4열끗 8열끗', { pi: 12, go: 1 }, 12]];
  const nx = G.near({ on: at('1광 3광 2열끗 4열끗'), pi: 9 }); ok(nx[0][0] === at('8열끗')[0] && nx[0][1] === 5 && nx.some(x => x[0] === at('12광')[0] && x[1] === 2) && nx.some(x => x[0] === -1 && x[1] === 1), '한 장만 더 먹으면: ' + JSON.stringify(nx));
  for (const [c, o, w] of T) { const r = G.score({ on: at(c), ...o }); ok(r.total === w, `${c || '피'} ${JSON.stringify(o)} → ${r.total}점 (정답 ${w}점)`); }
}

console.log('10) 롤 · 메이플 기록 세기');
{
  const LOL = require('../calc/lol.js'), MAPLE = require('../calc/maple.js'), SAMPLE = require('../calc/sample.js'), at = s => Date.parse(s + '+09:00'), near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
  const g = (t, min, w, c = '아리', pos = '미드') => [at(t), min * 60, pos ? '솔로랭크' : '칼바람', pos, c, w, 5, 2, 5, 20], now = at('2026-12-22T12:00:00');
  // 밤 11시에 져서 12시 5분 전에 끝, 10분 뒤 또 시작(지고 바로) → 이기고 끝. 다음 날 낮에 지고 끝
  const p = LOL.stat([g('2026-12-21T14:00:00', 30, 0, '가렌', '탑'), g('2026-12-19T23:25:00', 30, 0), g('2026-12-20T00:05:00', 30, 1), g('2026-12-20T00:40:00', 60, 1, '럭스', '')], { now, all: true });
  ok(p.n === 4 && near(p.hr, 2.5) && near(p.wr, .5), `${p.n}판 ${p.hr}시간 승률 ${p.wr}`);
  ok(near(p.goL, .5) && near(p.goW, .5) && near(p.night, .75), `지고 바로 ${p.goL} · 이기고 바로 ${p.goW} · 밤 ${p.night} (정답 0.5 · 0.5 · 0.75)`);
  ok(new Date(p.most.t).toISOString().slice(0, 10) === '2026-12-20' && p.most.sec === 5400 && p.days === 3, '자정이 지난 판은 다음 날로 세요'); ok(p.hours[23] === 1 && p.hours[0] === 2 && p.hours[14] === 1, '시작한 시각');
  ok(p.months.length === 25 && p.months[24] === 9000, `달 ${p.months.length}칸`); ok(p.rift === 3 && p.pos[0].nm === '미드' && near(p.kp, .5), `자리 ${p.pos.map(x => x.nm + x.n).join(' ')} · 킬 참여 ${p.kp}`);
  ok(LOL.stat([g('2026-12-22T11:20:00', 30, 0)], { now, all: true }).goL === null, '방금 끝난 판은 아직 몰라서 빼요'); ok(LOL.stat([], { now }) === null, '한 판도 없으면 없음');
  // 어림: 모두 한 시간에 1,000점씩 받는 사람이 예전에 300시간을 더 했으면 전체 400시간
  const R = []; ['가', '나', '다', '라'].forEach((c, i) => { for (let k = 0; k < 25; k++) R.push(g(`2026-0${i + 1}-${String(k + 1).padStart(2, '0')}T15:00:00`, 60, k % 2, c)); });
  ok(LOL.stat(R, { now, all: true, mastery: { 가: 325000, 나: 25000, 다: 25000, 라: 25000 } }).old === 400, '시작부터 어림 400시간'); ok(LOL.stat(R, { now, all: true, mastery: { 가: 25000, 나: 25000, 다: 25000, 라: 25000 } }).old === 0, '2년보다 전 기록이 없으면 어림을 안 보여 줘요');
  ok(near(MAPLE.gain([279, 99.5], [280, 1]), 1.5) && MAPLE.gain([280, 5], [280, 4]) === 0 && MAPLE.gain(null, [1, 1]) === 0, '레벨이 오른 날 · 경험치가 깎인 날 · 기록 없는 날');
  { const g = MAPLE.stat({ cls: '비숍' }, [null, [280, 5], null, [280, 9], [280, 9]], 0); ok(g.gain.map(x => x.v).join() === '0,0,4,0' && g.on === 1, '기록이 빈 날이 있어도 그 뒤 경험치를 안 놓쳐요'); }
  { const S = require('../calc/stock.js'); ok(S.pct(-.04) === '0.0%' && S.pct(.04) === '0.0%' && S.pct(-1.25) === '−1.2%' && S.pct(3.14) === '+3.1%', '아주 작은 숫자에는 + − 를 안 붙여요 ' + S.pct(-1.25)); }
  const lv = Array.from({ length: 91 }, (_, i) => [280, i < 81 ? 10 : 10 + (i - 80) * 2]), m = MAPLE.stat({ cls: '비숍', tr: { 의지: 3, 매력: 9 }, gear: [{ s: '모자', st: 20, p: '유니크' }, { s: '벨트', st: 22, p: '' }, { s: '신발', st: 18, p: '유니크' }] }, lv, Date.UTC(2026, 8, 23));
  ok(m.on === 10 && m.best === 10 && near(m.sum, 20, .001), `사냥한 날 ${m.on} · 연달아 ${m.best} · ${m.sum}%`); ok(m.weak.map(x => x.s).join('') === '벨트신발모자' && m.stars === 60 && m.tr[0][0] === '매력', '약한 장비 순서: ' + m.weak.map(x => x.s).join(' ')); ok(MAPLE.man(33600) === '3억 3,600만' && MAPLE.man(0) === '0' && MAPLE.man(20000) === '2억', '메소 읽기');
  for (const x of [...SAMPLE.lol(now), ...SAMPLE.maple(now)]) ok(x.title && x.say.length > 2 && !/undefined|NaN|null/.test(JSON.stringify(x.say) + x.title), `예시 ${x.nm}: ${x.title}`);
}

console.log('11) 세븐포커');
{
  const V = require('../calc/seven.js'), E = require('../calc/engine.js'), at = s => s.split(' ').map(E.C), sc = (s, su = true) => { const c = at(s); return V.score(c, c.length, su); }, near = (a, b, e) => Math.abs(a - b) < e;
  // 센 순서대로. 앞의 것이 늘 이겨야 해요
  const O = ['10h Jh Qh Kh Ah 2c 3d', 'Ad 2d 3d 4d 5d 9c Kc', '9c 10c Jc Qc Kc 2d 2h', 'Qs Qd Qh Qc 5d 5h 2c', 'Ks Kd Kh 7c 7s 2d 3h', 'Ad Jd 8d 6d 2d Kc Kh', '10c Jd Qs Kh Ac 2c 2d', 'As 2d 3h 4c 5s Kc 9d', '9c 10h Js Qd Kc 2h 4d', '6c 7h 8s 9d 10c 2h Kd', '8s 8d 8h Kc 3d 4h Jd', 'Js Jh 4d 4c Ac 2d 8h', '10s 10d Ac 3h 6c 8d Kh', 'As Kd 9c 7h 5d 3c 2s'];
  for (let i = 1; i < O.length; i++) ok(sc(O[i - 1]) > sc(O[i]), `${O[i - 1]} 가 ${O[i]} 를 이겨야 해요`);
  ok(sc('10s 10c Ad 3h 6c 8d Kh') > sc('10d 10h Ac 3s 6d 8c Kd'), '무늬: 스페이드가 있는 페어가 이겨요'); ok(sc('Ad 9d 7d 4d 2d') > sc('Ah 9h 7h 4h 2h') && sc('Ah 9h 7h 4h 2h') > sc('Ac 9c 7c 4c 2c') && sc('As 9s 7s 4s 2s') > sc('Ad 9d 7d 4d 2d'), '무늬 순서 ♠ ♦ ♥ ♣'); ok(sc('Ad 9d 7d 4d 2d', false) === sc('Ah 9h 7h 4h 2h', false), '무늬를 끄면 비겨요');
  ok(sc('As 2d 3h 4c 5c') > sc('Ad 2s 3s 4s 5s'), '백스트레이트의 무늬는 에이스로');
  // 정답을 다 세어 본 것과 비교: 내 패 일곱 장, 상대는 네 장이 보이고 세 장은 몰라요
  const me = at('Ks Kd 9c 9h 4s 2d Jc'), op = at('Qh Jh 10h 3c'), dead = at('Ac 5h'), u = new Set([...me, ...op, ...dead]), D = [...Array(52).keys()].filter(c => !u.has(c)), mine = V.score(me, 7, true); let w = 0, n = 0;
  for (let a = 0; a < D.length; a++) for (let b = a + 1; b < D.length; b++) for (let c = b + 1; c < D.length; c++) { n++; if (V.score([...op, D[a], D[b], D[c]], 7, true) < mine) w++; }
  const r = V.odds(me, [op], dead, true, 60000); ok(near(r.w, w / n, .008), `다 세어 보면 ${(w / n * 100).toFixed(1)}%, 계산은 ${(r.w * 100).toFixed(1)}%`);
  for (const k of [1, 4]) { const x = V.odds([], Array(k).fill([]), [], true, 60000); ok(near(x.w, 1 / (k + 1), .008) && x.t === 0, `아무 카드도 없으면 ${k + 1}명이 똑같이 ${(x.w * 100).toFixed(1)}%`); }
  const g = V.run(V.start(at('As Ah Kd'), [[], at('7c')], [], true), 20000); ok(g.beat[0] / g.n > .2 && near(g.beat[0] / g.n, g.beat[1] / g.n, .06), `상대마다 ${(g.beat[0] / g.n * 100).toFixed(0)}% ${(g.beat[1] / g.n * 100).toFixed(0)}%`);
  const f = V.first(at('As 2c Ah 7d'), 4, true, 6000); ok([1, 3].includes(f.drop) && ![0, 2].includes(f.open), 'A 두 장은 숨기고 다른 것을 버리거나 펼쳐요');
}

console.log('12) 포커 스타일');
{
  const P = require('../calc/play.js'), near = (a, b, e = 1e-9) => Math.abs(a - b) < e; ok(near(P.zOf(1 / 6, 5), 0) && near(P.zOf(.5, 1), 0) && P.zOf(.49, 5) > 1.4, '보통 패는 몇 명이든 0');
  const H = [...Array(12).fill({ s: [[0, 0, -.4]] }), ...Array(6).fill({ s: [[0, 1, -.2], [1, 1, .7], [2, 1, .1], [3, 1, .2]] }), ...Array(6).fill({ s: [[0, 2, .9], [1, 0, -.3]] })], c = P.count(H), p = P.clean(c);
  ok(c.n === 24 && c.in === 12 && c.low === 18 && c.lowin === 6 && c.act === 30 && c.up === 6 && c.upw === 0 && c.good === 12 && c.quiet === 6 && c.end === 6, JSON.stringify(c)); ok(p && near(p.pin, .5) && near(p.pup, .2) && P.title(p) === '돌다리도 두드리는 사람', P.title(p)); ok(P.clean({ ...c, n: 3 }) === null && P.clean({ ...c, up: 99 }) === null && P.clean({ n: 'x' }) === null, '이상한 숫자는 안 받아요'); ok(P.say(p).every(x => x.t && x.v && !/NaN|undefined/.test(x.v)), '문장');
  for (const [eq, opp, st] of [[.95, 3, 0], [.02, 3, 2]]) { const a = P.pro(eq, opp, st).map(x => x.a); ok(new Set(a).size === 1 && a[0] === (eq > .5 ? 2 : 0), '아주 좋거나 나쁜 패는 다섯 명이 다 같아요'); } ok(new Set(P.pro(.3, 3, 0).map(x => x.a)).size > 1, '애매한 패는 갈려요'); ok(P.pro(.3, 3, 0).every(x => x.from && x.w), '근거를 늘 같이');
}

console.log('13) 주식');
{
  const K = require('../calc/stock.js'), N = 300, mk = (c, f, w = () => 5000) => ({ c, nm: c, s: 0, e: N - 1, p: Float64Array.from({ length: N }, (_, i) => f(i)), w: Float64Array.from({ length: N }, (_, i) => w(i)), m: new Float64Array(N).fill(5000) });
  const T = { days: N, co: [mk('up', i => 1000 * 1.004 ** i), mk('flat', () => 1000), mk('down', i => 9000 * .996 ** i), mk('small', i => 1000 * 1.004 ** i, () => 10), { ...mk('gone', i => 1000 * 1.004 ** Math.min(i, 200)), e: 200 }] }, R = await K.scan(T), [a, b] = R.rules;
  ok(a.now.map(x => x.c).join() === 'up', '꾸준히 오르는: ' + a.now.map(x => x.c).join()); ok(b.now.length === 0 && a.up === 1 && a.n > 5, `${a.hit}/${a.n}`); ok(near(R.base.up, 1, 1) && R.base.n === 3 * 150 + 71, `아무거나 ${R.base.n}번 (작은 회사는 빼고, 없어진 회사는 넣고)`); ok(near(a.avg, 1.004 ** 20 - 1, .01), `한 달 뒤 평균 ${(a.avg * 100).toFixed(1)}%`);
  ok(/비슷/.test(K.verdict({ n: 400, up: .52 }, { up: .5 })) && /못 맞/.test(K.verdict({ n: 400, up: .4 }, { up: .5 })) && /잘 맞/.test(K.verdict({ n: 400, up: .6 }, { up: .5 })) && /믿기/.test(K.verdict({ n: 5, up: 1 }, { up: .5 })), '한마디'); ok(K.ring({ hi: 110, lo: 90 }, 110) === 'u' && K.ring({ hi: 110, lo: 90 }, 90) === 'd' && K.ring({ hi: 0, lo: 0 }, 5) === '' && K.pct(-1.26) === '−1.3%', '알람 값');
  const V = K.today(T), F = Object.values(R.flow); ok(V.get('up').f === 'up' && V.get('down').f === 'down' && V.get('flat').f === 'flat' && !V.has('gone') && !V.get('small').big, '흐름: ' + [...V].map(([c, v]) => c + ' ' + v.f).join(', '));
  ok(F.reduce((a, x) => a + x.n, 0) === R.base.n && R.flow.up.up > .99 && R.flow.down.up === 0 && R.flow.up.hi === 8 && R.flow.down.hi === -8, `흐름을 다 더하면 아무거나와 같아요 (${F.map(x => x.n).join(' + ')}), 한 달 뒤 ${R.flow.up.hi}%`);
  ok(V.get('up').good.length && !V.get('up').bad.length && V.get('down').bad.length && /팔고 싶을 때/.test(V.get('small').bad[0]) && [...V.values()].every(v => v.good.length <= 3 && v.bad.length <= 3), '좋은 점 · 조심할 점: ' + V.get('down').bad.join(' / ')); ok(/비슷/.test(K.outlook({ n: 40000, up: .52 }, { up: .5 })) && /적었어요/.test(K.outlook({ n: 40000, up: .4 }, { up: .5 })) && /믿기/.test(K.outlook({ n: 300, up: .9 }, { up: .5 })), '전망 한마디');
  const Y = (...a) => a.map(([s, o], i) => ({ y: 2023 + i, s, o, n: o, d: 10, e: 100 })), E1 = K.earn(Y([100, 10], [100, 10], [130, 40])), E2 = K.earn(Y([100, 5], [100, -5], [80, -9])), E3 = K.earn(Y([100, -5], [100, 5])); ok(E1.good.join('|') === '2025년에 남긴 돈이 한 해 전보다 4배가 됐어요|2025년에 판 돈이 한 해 전보다 30% 늘었어요|빚이 회사 돈의 절반도 안 돼요' && !E1.bad.length, E1.good.join('|')); ok(E2.bad.join('|') === '2년 이어서 장사로 손해를 봤어요|2025년에 판 돈이 한 해 전보다 20% 줄었어요', E2.bad.join('|')); ok(/손해였는데/.test(E3.good[0]) && !K.earn([]).good.length, '실적 말');
  const D = [{ y: 2025, s: null, o: null, n: 1, d: 900, e: 100 }]; ok(K.earn(D, '가나전자').bad[0] === '빚이 회사 돈의 9.0배예요' && !K.earn(D, '파하은행').bad.length && K.earn([{ ...D[0], e: -1 }], '가').bad.length === 1, '빚'); ok([301e12, 2.34e12, 4520e8, -31e8, 5e6].map(K.cash).join() === '301조,2.3조,4,520억,−31억,500만', [301e12, 2.34e12, 4520e8, -31e8, 5e6].map(K.cash).join());
  const E4 = K.earn(Y([1000, .1], [1000, 90])), E5 = K.earn(Y([1000, 90], [20, 1])); ok(E4.good[0] === '2023년에는 남긴 돈이 거의 없다가 2024년에 크게 늘었어요' && E5.bad.every(t => /거의 다 줄었어요$/.test(t)) && !/\d{3}\.\d배/.test(JSON.stringify([E4, E5])), '거의 없다가 늘면 배로 안 세요: ' + E4.good[0]);
  const n1 = K.net({ nm: '가나전자', b: 10000, n: 10, p: 11000 }, .015), n2 = K.net({ nm: 'KODEX 200', b: 10000, n: 10, p: 11000 }, 0), n3 = K.net({ nm: '가', b: 10000, n: 1, p: 10000 }, .015); ok(near(n1.cost, 100015, .01) && near(n1.get, 110000 - 220 - 16.5, .01) && n2.won === 10000 && n3.won < 0, `세금과 수수료를 빼면 ${n1.won.toFixed(1)}원, 산 값 그대로 팔면 손해 ${n3.won.toFixed(1)}원`); ok(K.tax('SOL 미국배당') === 0 && K.tax('SOLUM') === .2 && K.tax('파워로직스') === .2, 'ETF만 세금이 없어요');
  const m1 = K.more({ b: 70000, n: 10 }, 74000, 5), m2 = K.more({ b: 100, n: .1 }, 100, .2); ok(m1.n === 15 && near(m1.b, 71333.33, .01) && m2.n === .3 && near(m2.b, 100, 1e-6), '더 사면 평균 산 값 ' + Math.round(m1.b));
  function near(x, y, e) { return Math.abs(x - y) <= e; }
}

console.log('14) 메이플 할 일 · 스타포스');
{
  const near = (a, b, e) => Math.abs(a - b) < e, M = require('../calc/maple-do.js'), F = require('../calc/starforce.js'), z = s => Date.parse(s + '+09:00'), p = (k, a, b) => M.at(k, z(a)) === M.at(k, z(b));
  ok(!p('d', '2026-12-30T23:59', '2026-12-31T00:00') && p('d', '2026-12-30T00:00', '2026-12-30T23:59'), '하루는 밤 12시에'); ok(!p('w', '2026-12-30T23:59', '2026-12-31T00:00') && p('w', '2026-12-31T00:00', '2027-01-06T23:59') && !p('w', '2027-01-06T23:59', '2027-01-07T00:00'), '한 주는 목요일 0시에'); ok(!p('m', '2026-12-31T23:59', '2027-01-01T00:00') && M.start('m', M.at('m', z('2027-01-05T10:00'))) === z('2027-01-01T00:00'), '한 달은 1일 0시에');
  const t = z('2026-12-31T10:00'), w = M.at('w', t), P = Object.fromEntries(M.B.filter(b => b.p === 'w').slice(0, 14).map(b => [b.id, { d: b.D[0], n: 1 }])), L = M.boss(P, {}, t), I = M.total([L]);
  ok(L.filter(x => x.p === 'w' && !x.cut).length === 12 && L.filter(x => x.cut).length === 2 && L.filter(x => x.cut).every(x => L.filter(y => !y.cut).every(y => y.v >= x.v)), '한 캐릭터는 비싼 열두 마리까지'); ok(I.n === 12 && I.got === 0 && M.total(Array(9).fill(L)).n === 90 && M.total(Array(9).fill(L)).over === 18, '한 주에 90개까지');
  const two = M.boss({ suu: { d: '하드', n: 2, at: w } }, {}, t)[0], own = M.boss({ limbo: { d: '익스트림', n: 1 } }, { 'limbo:익스트림': 5e5 }, t)[0]; ok(two.v === 4890e4 / 2 && two.ok && !M.boss({ suu: { d: '하드', n: 1, at: w - 1 } }, {}, t)[0].ok, '둘이 잡으면 반, 지난주에 잡은 것은 새로: ' + two.v); ok(own.v === 5e9, '공식 값을 모르면 직접 적은 값으로');
  ok(M.B.every(b => b.D.length && Object.values(b.V).every(v => v >= 0)) && new Set(M.B.map(b => b.id)).size === M.B.length && M.EV.L.every(([n, e]) => n && /^20\d{6}$/.test(e)), '보스 · 이벤트 표'); ok(M.dday(20261231, z('2026-12-31T23:59')) === 0 && M.dday(20270101, z('2026-12-31T00:00')) === 1 && M.events([['가', 20261230]], t).length === 0, '끝난 이벤트는 빠져요');
  const o = { lv: 200 }, all = [...Array(30).keys()].every(s => { const q = F.odds(s, o); return q.p > 0 && q.x >= 0 && q.p + q.x <= 1 + 1e-9 && q.c > 0; }); ok(all, '확률'); ok(near(F.odds(15, o).p, .315, 1e-9) && near(F.odds(17, o).x, .068 * (1 - .1575) / .85, 1e-9) && F.odds(16, { lv: 200, safe: 1 }).x === 0 && F.odds(18, { lv: 200, safe: 1 }).x > 0, '15성 성공 31.5%, 파괴 방지는 17성까지');
  ok(F.cost(200, 10) === 100 * Math.round(10 + 8e6 * 11 ** 2.7 / 4e4) && F.odds(16, { lv: 200, safe: 1 }).c === 3 * F.cost(200, 16) && F.odds(16, { lv: 200, sale: 1 }).c === Math.round(.7 * F.cost(200, 16)), '한 번에 드는 메소');
  const one = F.mean(5, 6, o); ok(near(one.tries, 1 / F.odds(5, o).p, 1e-9), '한 별만 올리면 확률의 거꾸로'); for (const [a, b, q] of [[12, 17, { lv: 160 }], [15, 20, { lv: 200, low: 1 }], [17, 21, { lv: 200 }]]) { const m = F.mean(a, b, q).meso, g = F.luck(a, b, q, 0, 40000, 11); ok(near(m / g.avg, 1, .03) && g.half < g.bad, `${a}성에서 ${b}성: 셈 ${(m / 1e8).toFixed(1)}억, 4만 번 해 보면 ${(g.avg / 1e8).toFixed(1)}억`); }
}

console.log('15) 롤 도감');
{
  const near = (a, b, e) => Math.abs(a - b) < e, B = require('../calc/lolbook.js'), D = JSON.parse(readFileSync(new URL('../calc/lol-data.js', import.meta.url), 'utf8').replace(/^[\s\S]*?LOLDATA ?= ?/, '').replace(/;\s*$/, '')), f = q => B.find(D.C, q, c => [c.k, c.id])[0]; ok(D.C.length > 165 && D.I.length > 150 && D.N.length === 3 && D.v === D.N[0].v, `${D.v} 챔피언 ${D.C.length} 아이템 ${D.I.length}`);
  ok(D.C.every(c => c.q.length === 4 && c.q.every(q => q[0] && q[1].length) && c.s.every(Number.isFinite) && c.g.length) && !/<|\{\{|undefined|NaN/.test(JSON.stringify(D)), '빈 칸이나 남은 표시가 없어요'); ok(D.N.every(n => n.c.every(([id, L]) => L.length && D.C.some(c => c.id === id))), '바뀐 챔피언이 목록에 있어요');
  for (const [q, k] of [['아리', '아리'], ['ㅇㄹ', '아리'], ['ahri', '아리'], ['리신', '리 신'], ['트페', '트위스티드 페이트'], ['카이사', '카이사'], ['잭', '잭스']]) ok(f(q) && f(q).k === k, `"${q}" → ${f(q) && f(q).k}`); ok(!B.find(D.C, '없는이름', c => [c.k]).length && !B.find(D.C, ' ', c => [c.k]).length, '없는 이름');
  ok(near(B.haste(100, 100), 50, 1e-9) && near(B.haste(9, 20), 7.5, 1e-9), '스킬 가속 100이면 반'); const a = D.C.find(c => c.id === 'Garen'), h = n => +B.at(a, n)[0][1]; ok(h(1) === a.s[0] && Math.abs(h(18) - (a.s[0] + 17 * a.s[1])) < 1, `가렌 체력 1레벨 ${h(1)}, 18레벨 ${h(18)}`);
  ok(B.good(['Q 재사용', '9', '7']) === 1 && B.good(['체력', 600, 580]) === -1 && B.good(['값', 300, 400]) === -1 && B.good(['효과', '', '바뀜']) === 0 && B.mood([['체력', 1, 2], ['값', 1, 2]]) === 0, '좋아졌는지 나빠졌는지'); ok(JSON.stringify(B.vers(['16.2.2', '16.2.1', '16.1.1', 'lolpatch_7.20', '15.24.1'], 3)) === '["16.2.2","16.1.1","15.24.1"]', '패치 번호');
  const u = [{ id: 'A', q: [], v: ['', ''], s: Array(18).fill(1) }]; ok(!B.diff(u, u, [], []).c.length, '같으면 바뀐 것이 없어요');
}

console.log('16) 스타 유닛');
{
  const S = require('../calc/starunit.js'), b = S.by, h = (a, d, u) => { const r = S.hits(b[a], b[d], u); return r && r.n; }; ok(S.U.length === 45 && new Set(S.U.map(u => u.k)).size === 45, '유닛 45개');
  for (const [a, d, u, n] of [['질럿', '저글링', {}, 3], ['질럿', '저글링', { a: 1 }, 2], ['질럿', '저글링', { a: 1, d: 1 }, 3], ['마린', '저글링', {}, 6], ['시즈 탱크 (시즈)', '히드라리스크', {}, 2], ['벌처', '질럿', {}, 9], ['드라군', '벌처', {}, 6], ['다크 템플러', '마린', {}, 1], ['뮤탈리스크', '드론', {}, 5], ['스커지', '레이스', {}, 2]]) ok(h(a, d, u) === n, `${a} → ${d} ${JSON.stringify(u)} ${h(a, d, u)}방`);
  ok(h('질럿', '뮤탈리스크') === null && h('메딕', '마린') === null && h('파이어뱃', '질럿') === null, '못 때리는 것'); ok(S.U.every(a => S.U.every(d => { const n = h(a.k, d.k); return n === null || n > 0 && n < 2000 && h(a.k, d.k, { a: 3 }) <= n && h(a.k, d.k, { d: 3, s: 3 }) >= n; })), '공격 업은 덜 때리게, 방어 업은 더 때리게');
  const r = S.record([{ me: '테란', op: '저그', w: 1, b: '가' }, { me: '테란', op: '저그', w: 0 }, { me: '저그', op: '테란', w: 1 }], '테란'); ok(r.all.n === 2 && r.all.w === 1 && r.op.length === 1 && r.b[0][1].n === 1, '전적');
}

console.log('17) 주식 장 · 계산기');
{
  const near = (a, b, e) => Math.abs(a - b) < e, M = require('../calc/market.js'), K = require('../calc/stock.js'), z = s => Date.parse(s + '+09:00'), at = (k, s) => { const r = M.state(k, z(s)); return r && (r.open ? '엶 ' : '닫음 ') + new Date(r.at + 324e5).toISOString().slice(0, 16); };
  for (const [k, s, x] of [['kr', '2026-12-30T10:00', '엶 2026-12-30T15:30'], ['kr', '2026-12-30T15:30', '닫음 2027-01-04T10:00'], ['kr', '2027-01-04T10:00', '엶 2027-01-04T15:30'], ['kr', '2027-02-05T16:00', '닫음 2027-02-10T09:00'], ['kr', '2027-09-13T16:00', '닫음 2027-09-17T09:00'], ['us', '2026-12-31T23:30', '엶 2027-01-01T06:00'], ['us', '2027-03-15T22:30', '엶 2027-03-16T05:00'], ['us', '2027-03-12T22:30', '닫음 2027-03-12T23:30'], ['us', '2027-11-26T23:30', '엶 2027-11-27T03:00'], ['us', '2027-07-05T23:00', '닫음 2027-07-06T22:30']]) ok(at(k, s) === x, `${k} ${s} → ${at(k, s)}`);
  ok(M.state('kr', z('2028-02-01T10:00')) === null && M.say('us', z('2028-02-01T10:00')) === null, '모르는 해는 말하지 않아요'); ok(Object.keys({ ...M.KR, ...M.US }).every(d => ![0, 6].includes(new Date(d.replace(/(....)(..)(..)/, '$1-$2-$3')).getUTCDay())), '쉬는 날 목록에 주말이 없어요');
  if (Date.now() > Date.parse('2027-12-01')) ok(M.LAST > 20280000, '새 해 쉬는 날을 calc/market.js 에 넣어요');
  for (const [b, g] of [[64800, 10], [1234, 0], [350000, 30], [9990, -10]]) { const p = K.goal(b, g, .015, '가'), r = q => { const x = K.net({ nm: '가', b, n: 1, p: q }, .015); return x.won / x.cost * 100; }; ok(r(p) >= g - 1e-6 && r(p - K.tick(p) * 1.01) < g, `${b}원을 ${p}원에 팔면 ${r(p).toFixed(2)}%`); }
  const x = { b: 100, n: 10 }, k = K.need(x, 60, 66); ok(K.more(x, 60, k).b <= 66 && K.more(x, 60, k - 1).b > 66 && K.need(x, 60, 60) === null && K.need(x, 60, 120) === null, `물타기 ${k}주`); ok(near(K.back(100, 80), 25, 1e-9), '20% 내리면 25% 올라야 본전');
  const c = (nm, a, b, w = 5000, m = 5000) => ({ c: nm, nm, s: 0, e: 1, p: [a, b], w: [w, w], m: [m, m] }), R = K.market({ days: 2, co: [c('가', 100, 110), c('나', 100, 90), c('다', 100, 100, 9000), c('라', 100, 130, 5), c('마', 100, 120, 0)] }); ok(R.up === 2 && R.dn === 1 && R.eq === 1 && R.hi.map(v => v.nm).join() === '가' && R.lo[0].nm === '나' && R.won[0].nm === '다', '오늘 시장: ' + JSON.stringify(R.hi));
}

console.log('18) 윷놀이 · 블랙잭 · 사다리 · 낱말');
{
  const Y = require('../calc/yut.js'), at = (p, k, h = []) => Y.move({ p, h }, k), sum = a => a.reduce((x, y) => x + y, 0), near = (a, b, e) => Math.abs(a - b) <= e;
  for (const b of [true, false]) ok(near(sum(Object.values(Y.prob(b))), 1, 1e-9), '윷 확률 합이 1');
  for (const [p, k, w, h] of [[0, 3, 3], [4, 2, 6], [5, 1, 21], [5, 3, 23], [5, 5, 25], [22, 2, 24, [5, 21]], [10, 3, 23], [27, 2, 28, [10, 26]], [23, 1, 28, [22]], [23, 3, 20, [22]], [25, 1, 15], [15, 5, 20], [19, 1, 20], [20, 1, 99], [19, 3, 99], [1, -1, 20], [23, -1, 22, [5, 21, 22]], [8, -1, 7, [6, 7]]]) ok(at(p, k, h).p === w, `${Y.NAMES[p] || '대기'} 에서 ${Y.THROW[k]} → ${Y.NAMES[at(p, k, h).p]} (정답 ${Y.NAMES[w] || '나감'})`);
  ok(Y.move({ p: 0, h: [] }, -1) === null && Y.read([1, 0, 0, 0], true) === -1 && Y.read([1, 0, 0, 0], false) === 1 && Y.read([0, 0, 0, 0], true) === 5 && Y.read([1, 1, 1, 1], true) === 4, '윷 읽기');
  const N = n => Array.from({ length: n }, () => ({ p: 0, h: [] })), r = Y.play([[{ p: 2, h: [1] }, ...N(3)], [{ p: 4, h: [] }, { p: 4, h: [] }, ...N(2)]], 0, [0], 2); ok(r.got === 2 && r.P[1].every(t => t.p === 0), '업은 말은 한꺼번에 잡혀요'); ok(Y.play([[{ p: 2, h: [] }, { p: 4, h: [] }], N(2)], 0, [0], 2).up === 1, '업기');
  ok(Y.advise([[{ p: 2, h: [1] }, { p: 16, h: [] }], [{ p: 4, h: [] }, ...N(3)]], 0, [2], true)[0].got === 1, '잡을 수 있으면 잡아요'); ok(Y.advise([[{ p: 19, h: [] }, { p: 1, h: [] }], N(2)], 0, [3], true)[0].to === 99, '나갈 수 있으면 나가요');
  // 추천대로 둔 쪽과 "잡기 먼저, 아니면 맨 앞 말" 쪽이 겨루면 추천이 더 많이 이겨야 해요
  let sd = 11, win = 0; const rnd = () => (sd = (sd * 48271) % 2147483647) / 2147483647, G = 120, T = Y.turns(true), simple = (P, me, R) => { let b = null; for (const k of new Set(R)) for (const g of Y.groups(P[me])) { const x = Y.play(P, me, g, k); if (!x) continue; const v = (x.got ? 100 : 0) + (x.up ? 50 : 0) - T[x.to]; if (!b || v > b.v) b = { v, k, ids: g }; } return b ? [b] : []; };
  for (let g = 0; g < G; g++) { let P = [N(4), N(4)], me = g % 2, over = -1; for (let t = 0; t < 300 && over < 0; t++) { let R = [], th = 1; while ((th || R.length) && over < 0) { while (th) { th--; const k = Y.read(Y.toss(rnd), true); R.push(k); if (k > 3) th++; } const m = (me ? simple(P, me, R) : Y.advise(P, me, R, true))[0]; if (!m) break; const x = Y.play(P, me, m.ids, m.k); P = x.P; R.splice(R.indexOf(m.k), 1); if (x.got && m.k < 4) th++; if (P[me].every(t => t.p === 99)) over = me; } me = 1 - me; } if (over === 0) win++; }
  ok(win / G > .6, `추천대로 두면 ${G}판 중 ${win}판 이겨요`);

  const B = require('../calc/blackjack.js'), D = (n, ...c) => { const d = B.full(n); for (const x of c) d[x]--; return d; }, d6 = B.dealer(D(6, 5), 5); ok(near(sum(d6), 1, 1e-9) && near(d6[5], .423, .004), `딜러가 6일 때 터질 확률 ${(d6[5] * 100).toFixed(1)}% (알려진 값 약 42.3%)`); ok(near(B.dealer(D(6, 0), 0)[6], 96 / 311, 1e-9), '딜러 A일 때 블랙잭'); ok(B.total([0, 0, 8]).join() === '21,true' && B.total([0, 9, 5]).join() === '17,false' && B.total([9, 9, 5])[0] === 26, '점수 세기');
  // 널리 알려진 기본 전략
  for (const [m, u, best, more] of [[[9, 5], 9, 'hit'], [[9, 5], 5, 'stand'], [[9, 1], 1, 'hit'], [[9, 2], 1, 'stand'], [[9, 6], 0, 'stand'], [[0, 6], 8, 'hit'], [[0, 6], 6, 'stand'], [[5, 4], 5, 'hit', 'dbl'], [[6, 3], 8, 'hit', 'dbl'], [[7, 7], 9, 'hit', 'split'], [[0, 0], 5, 'hit', 'split'], [[9, 9], 5, 'stand', '!split'], [[4, 4], 5, 'hit', '!split'], [[9, 7], 3, 'stand']]) { const a = B.advise(m, u, D(6, ...m, u)); ok(a.best === best && (!more || (more[0] === '!' ? !a[more.slice(1)] : a[more])), `${m.map(x => x + 1).join('+')} 대 ${u + 1}: ${a.best} (정답 ${best} ${more || ''})`); }
  for (const u of [0, 5, 9]) { const a = B.dealer(D(6, u), u, true), q = B.quick(D(6, u), u); ok(Math.max(...q.map((x, i) => Math.abs(x - a[i]))) < .004, '빠른 셈'); }

  const LD = require('../calc/ladder.js'); for (let n = 2; n <= 8; n++) for (let k = 0; k < 20; k++) { const L = LD.make(n, rnd), e = Array.from({ length: n }, (_, i) => LD.end(L, i)); if (new Set(e).size !== n || L.some(r => r.some((x, i) => x && r[i + 1])) || Array.from({ length: n - 1 }, (_, c) => sum(L.map(r => r[c]))).some(x => x < 2)) { ok(false, `사다리 ${n}명`); break; } }

  const W = require('../calc/words.js'), all = new Set(Object.values(W.all).flat()); for (const k in W.all) { const a = W.all[k]; ok(a.length >= 30 && new Set(a).size === a.length && a.every(x => x && x === x.trim() && x.length < 14), `낱말 ${k}: ${a.filter((x, i) => a.indexOf(x) !== i || !x).join(' ')} (${a.length}개)`); }
  ok(W.pairs.length > 100 && W.pairs.every(p => p.length === 2 && p[0] !== p[1] && p.every(x => all.has(x))) && new Set(W.pairs.map(p => p[0])).size === W.pairs.length, '바보 라이어 짝: ' + W.pairs.flat().filter(x => !all.has(x)).join(' ')); ok(W.cho('버스 정류장') === 'ㅂㅅ ㅈㄹㅈ', '첫소리');

  const N9 = require('../calc/baseball.js'); ok(N9.all(3, false).length === 504 && N9.all(3, true).length === 720 && N9.all(4, false).length === 3024 && N9.all(4, true).length === 5040, '숫자야구 숫자 개수');
  for (const [g, t, w] of [['123', '381', '0,2'], ['247', '381', '0,0'], ['315', '381', '1,1'], ['361', '381', '2,0'], ['381', '381', '3,0'], ['1230', '0123', '0,4']]) ok(N9.score(g, t).join() === w, `숫자야구 ${g} 대 ${t}: ${N9.score(g, t)}`);
  // 추천대로 부르면 모든 숫자를 일곱 번 안에, 화면에 적은 평균 번수로 맞혀요
  for (const [n, z, avg] of [[3, false, 4.7], [3, true, 5.0]]) { let tot = 0, most = 0; const go = (log, L, d) => { const g = N9.next(n, z, log), G = {}; for (const x of L) (G[N9.score(g, x).join()] ??= []).push(x); for (const k in G) { const [a, b] = k.split(',').map(Number); if (a === n) { tot += d; most = Math.max(most, d); } else go([...log, [g, a, b]], G[k], d + 1); } }; go([], N9.all(n, z), 1); ok(most <= 7 && Math.abs(tot / N9.all(n, z).length - avg) < .05, `숫자야구 ${n}자리 평균 ${(tot / N9.all(n, z).length).toFixed(2)}번, 가장 많이 ${most}번`); }
  ok(N9.next(3, false, [['789', 2, 0], ['789', 0, 0]]) === null, '앞뒤가 안 맞으면 없음');

  const BG = require('../calc/bingo.js'), on = (n, ...a) => Array.from({ length: n * n }, (_, i) => +a.includes(i)); ok(BG.lines(5).length === 12 && BG.lines(3).length === 8, '빙고 줄 수'); ok(BG.done(5, on(5, 0, 6, 12, 18, 24)).length === 1 && BG.done(3, on(3, 0, 1, 2, 3, 4, 5, 6, 7, 8)).length === 8 && BG.done(4, on(4, 0, 1, 2)).length === 0, '빙고 줄 세기');
  ok(BG.best(5, on(5, 0, 1, 2, 3))[0].join() === '4,1,0' && BG.best(5, on(5))[0][0] === 12 && BG.best(3, on(3, 0, 1, 6, 4))[0][1] === 2, '빙고 다음 칸');
}

console.log('오목');
{
  const O = require('../calc/omok.js'), N = O.N, at = t => { const B = Array(N * N).fill(0); t.split('/').forEach((r, y) => [...r].forEach((c, x) => { B[(y + 4) * N + x + 4] = c === 'X' ? 1 : c === 'O' ? 2 : 0; })); return B; }, I = (x, y) => (y + 4) * N + x + 4;
  ok(O.double3(at('..../.XX./X.../X...'), I(0, 1), 1) && O.double3(at('...../..X.X/.X.../.X...'), I(1, 1), 1), '쌍삼 (붙은 셋, 띈 셋)'); ok(!O.double3(at('..../.XXO/X.../X...'), I(0, 1), 1) && !O.double3(at('...../.XXX./X..../X....'), I(0, 1), 1), '막힌 셋과 4-3은 쌍삼이 아니에요');
  ok(O.five(at('XXXXX'), I(2, 0)).length === 5 && O.five(at('XXXXXX'), I(0, 0)).length === 6 && !O.five(at('XXXX'), I(0, 0)) && O.five(at('X/.X/..X/...X/....X'), I(4, 4)), '다섯 줄');
  const w = O.best(at('XXXX/OOOO'), 1, true); ok([I(-1, 0), I(4, 0)].includes(w.i) && w.why === 'win', '이길 수 있으면 바로'); const b = O.best(at('OXXXX/.....'), 2, true); ok(b.i === I(5, 0) && b.why === 'block', '넷은 막아요'); ok([I(-1, 0), I(3, 0), I(-2, 0), I(4, 0)].includes(O.best(at('XXX/...OO'), 2, true).i), '열린 셋은 막아요'); ok(O.best(Array(N * N).fill(0), 1, true).i === 112, '첫 수는 한가운데');
  let sd = 5, win = 0; const rnd = () => (sd = (sd * 48271) % 2147483647) / 2147483647; for (let g = 0; g < 6; g++) { const B = Array(N * N).fill(0); let c = 1; for (let n = 0; n < 200; n++) { const lv = (c === 1) === (g % 2 === 0) ? 1 : 0, m = O.best(B, c, true, lv, rnd); if (B[m.i] || O.double3(B, m.i, c)) { ok(false, '둘 수 없는 자리'); break; } B[m.i] = c; if (O.five(B, m.i)) { win += lv; break; } c = 3 - c; } } ok(win >= 5, `보통이 쉬움을 ${win}/6 이겨요`);
}

console.log('19) 메이플 월드');
{
  const W = require('../calc/mworld.js'), d = require('../calc/mworld-data.js'), D = W.open(d), near = (a, b, e) => Math.abs(a - b) <= e, sum = L => L.reduce((a, b) => a + b, 0);
  ok(sum([...Array(9)].map((_, i) => W.exp(i + 1))) === 3347 && W.exp(1) === 15 && W.exp(51) === Math.floor(W.exp(50) * 1.0548) && [...Array(198)].every((_, i) => W.exp(i + 2) > W.exp(i + 1)) && W.exp(200) === 0, '경험치 표: 1~9 합 ' + sum([...Array(9)].map((_, i) => W.exp(i + 1))));
  for (const [ev, mob, me] of [[15, 40, 40], [20, 60, 50], [35, 100, 68]]) { const n = W.needAcc(ev, mob, me); ok(W.hit(n, ev, mob, me) === 1 && W.hit(n - 1, ev, mob, me) < 1 && W.hit(1, ev, mob, me) === 0, `명중 ${n}`); const m = W.needMag(ev, mob, me); ok(W.hitMag(m * 10, 0, ev, mob, me) > .97 && W.hitMag(m * 4, 0, ev, mob, me) < .5, `마법 명중 ${m}`); }
  // 몇 방: 아무렇게나 3만 번 쳐 본 것과 비교
  let sd = 7; const rnd = () => (sd = sd * 48271 % 2147483647) / 2147483647; for (const [hp, lo, hi, n] of [[1000, 300, 500, 3], [2100, 300, 500, 5], [5000, 300, 700, 10], [9200, 300, 700, 18]]) { let c = 0; for (let i = 0; i < 3e4; i++) { let s = 0; for (let k = 0; k < n; k++) s += lo + rnd() * (hi - lo); c += s >= hp; } ok(near(W.dead(hp, lo, hi, n), c / 3e4, .012), `${n}방 안에 ${W.dead(hp, lo, hi, n).toFixed(3)}, 쳐 보면 ${(c / 3e4).toFixed(3)}`); }
  const h = W.hits(1000, 300, 500); ok(h.a === 2 && h.b === 4 && near(h.avg, 3.02, .02) && W.hits(100, 0, 5) === null && W.hits(100, 100, 100).avg === 1, '몇 방 ' + JSON.stringify(h));
  for (const [n, p, b] of [[7, 60, 0], [5, 10, 0], [10, 30, 50], [3, 100, 0]]) { const r = W.scroll(n, p, b); ok(near(sum(r.P), 1, 1e-9) && near(sum(r.P.map((v, k) => v * k)), r.avg, 1e-9) && (b ? r.live < 1 : r.live === 1), `주문서 ${n}번 ${p}%`); }
  ok(W.cut(50, 30)[0] === 4 && W.cut(50, 29)[0] === 3.2 && W.cut(50, 19)[0] === .5 && W.cut(50, 9)[0] === .2 && W.cut(200, 121)[0] === 4, '플래닛 레벨 차이');
  // 자료: 서로 가리키는 번호가 다 있고, 이름이 비지 않고, 설명 글이나 주소가 안 섞였는지
  ok(D.mobs.length > 350 && D.maps.length > 550 && D.items.length > 2500 && D.quests.length > 400, `몬스터 ${D.mobs.length} · 맵 ${D.maps.length} · 아이템 ${D.items.length} · 퀘스트 ${D.quests.length}`);
  for (const [t, L] of [['mob', D.mobs], ['map', D.maps], ['item', D.items], ['quest', D.quests]]) { ok(new Set(L.map(x => x.id)).size === L.length, t + ' 번호가 겹쳐요'); const X = L.filter(x => !x.name || x.name.length > 45 || /undefined|null|NaN|https?:|\\|삭제/.test(x.name)); ok(!X.length, t + ' 이름: ' + X.slice(0, 5).map(x => x.id + x.name).join(', ')); }
  ok(D.mobs.every(m => m.drop.every(i => D.get('item', i)) && m.lv > 0 && m.hp > 0) && D.maps.every(p => p.near.every(i => D.get('map', i))) && D.quests.every(q => q.npc && q.want.every(([i]) => D.get('item', i)) && q.gift.every(([i]) => D.get('item', i))), '번호가 끊긴 곳');
  ok(JSON.stringify(d).length < 9e5, '자료가 너무 커요: ' + JSON.stringify(d).length);
  const first = q => (D.find(q)[0] || {}).name; for (const [q, n] of [['장공60', '장갑 공격력 주문서 60%'], ['귀지10', '귀 장식 지력 주문서 10%'], ['머쉬맘', '머쉬맘'], ['망용둥', '망가진 용의 둥지'], ['일비', '일비 표창'], ['하늘둥지입구', '하늘 둥지 입구'], ['개미굴1', '개미굴1']]) ok(first(q) === n, `"${q}" → ${first(q)}`); ok(D.find('ㅁㅅㅁ').some(x => x.name === '머쉬맘') && !D.find('ㅋㅌㅊㅍㅋㅌ').length && !D.find('').length, '첫소리로 찾기');
  ok(D.way(211041100).length > 5 && D.get('map', D.way(211041100)[0]).name === '엘나스' && D.way(105050000).length === 2, '마을에서 가는 길');
  for (const [m, p] of [['마노', '해안가풀숲3'], ['데우', '로얄 카투스 사막'], ['레비아탄', '레비아탄의 협곡'], ['자쿰', '자쿰의 제단']]) { const x = D.find(m).find(x => x.t === 'mob' && x.maps.length); ok(x && x.boss && x.maps.some(([i]) => D.get('map', i).name === p), `${m} 사는 곳`); }
  for (let l = 5; l <= 200; l += 5) { const S = D.spots(l); ok(S.length > 2 && S.every(r => r.xp > 0 && r.sc > 0 && isFinite(r.sc)), `레벨 ${l} 사냥터 ${S.length}곳`); } { const a = D.spots(50, { dmg: [900, 1500] }), b = D.spots(50, { dmg: [900, 1500], acc: 1 }); ok(a.length && b.every(r => r.hit <= 1) && b[0].sc < a[0].sc, '명중이 낮으면 점수도 낮아요'); }
  // 사람들이 많이 가는 곳: 맵이 있고, 몬스터가 그 레벨에 터무니없지 않은지
  const src = (await import('node:fs')).readFileSync(new URL('../games/mworld.js', import.meta.url), 'utf8'), GO = new Function('return ' + src.match(/const GO = (\{[\s\S]*?\});\nconst PQ/)[1])(); for (const k of 'PL') { let was = 0; for (const [a, b, ids] of GO[k]) { ok(a < b && a >= was - 1, `길 순서 ${a}`); was = a; for (const i of ids) { const p = D.get('map', i), L = p ? p.mobs.map(([m]) => D.get('mob', m).lv) : []; ok(L.length && Math.min(...L) <= b + 10 && Math.max(...L) >= a - 16, `${k} ${a}~${b} ${i} ${p && p.name}: ${L}`); } } }
}

console.log('20) 시세 적기');
{
  const M = require('../calc/price.js'), eq = (a, b) => ok(a === b, `${a} ≠ ${b}`);
  for (const [t, v] of [['3억 5,000만', 35e7], ['3.5억', 35e7], ['350만', 35e5], ['1억 2천', 12e7], ['1억2천만', 12e7], ['3억 5000', 35e7], ['3억5천2백', 352e6], ['5천만', 5e7], ['2천3백만', 23e6], ['35,000,000 메소', 35e6], ['4500', 4500], ['12억', 12e8], ['0.5억', 5e7], ['3만 4500', 34500]]) ok(M.read(t) === v, `"${t}" → ${M.read(t)}`);
  for (const t of ['', '억', '3만 2억', '가나다', '-5', '1e9', '3..5억', '0', '5만5만']) ok(M.read(t) === null, `"${t}"는 못 읽어야 해요: ${M.read(t)}`);
  for (const v of [1, 4500, 34500, 1e4, 35e5, 1e8, 35e7, 123456e4, 98765e8]) eq(M.read(M.say(v)), v); eq(M.say(35e7), '3억 5,000만'); eq(M.say(0), '0'); eq(M.say(-5e4), '-5만');
  eq(M.net(1e9, 5), 95e7); eq(M.net(1e9, 3), 97e7); for (const c of [1, 7, 333, 98e7, 123456789]) for (const f of [5, 3]) { const e = M.even(c, f); ok(M.net(e, f) >= c && M.net(e - 1, f) < c, `본전 ${c} ${f}% ${e}`); }
  const L = [100, 80, 120, 90].map((v, t) => ({ t, v })), k = M.look(L); ok(k.now === 90 && k.avg === 97.5 && k.lo.v === 80 && k.hi.v === 120 && k.d === -25 && k.say === '평균보다 8% 싸요', JSON.stringify(k)); eq(M.look([]), null); eq(M.look(L.slice(0, 2)).say, ''); eq(M.look(L.slice(0, 3)).say, '적은 것 중에 제일 비싸요');
}

console.log('21) 파일 목록');
{
  const fs = require('node:fs'), rd = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), has = f => fs.existsSync(new URL('../' + f, import.meta.url));
  const { build } = await import('./build-sw.mjs');
  const html = rd('index.html'), sw = rd('sw.js'), dock = rd('Dockerfile'), games = fs.readdirSync(new URL('../games/', import.meta.url)), calc = fs.readdirSync(new URL('../calc/', import.meta.url));
  ok(sw === build(), 'sw.js가 옛날 거예요. node scripts/build-sw.mjs 를 돌려요 (안 그러면 폰에 옛 화면이 남아요)');
  const files = new Set(['sw.js', 'manifest.webmanifest']);
  for (const m of html.matchAll(/(?:src|href)="([^"#:?]+\.[a-z0-9]+)"/g)) files.add(m[1]);
  for (const m of rd('manifest.webmanifest').matchAll(/"src":\s*"([^"]+)"/g)) files.add(m[1].replace(/^\.\//, ''));
  const code = ['app.css', 'app.js', ...games.map(g => 'games/' + g)].map(rd).join('\n');
  for (const m of code.matchAll(/url\(((?:photos|fonts)\/[^)$]+)\)/g)) files.add(m[1]);
  for (const m of code.matchAll(/pic\('([a-z0-9]+\.jpg)'\)/g)) files.add('photos/' + m[1]);
  // 쓸 때만 읽는 무거운 파일: 폰에 미리 담아 두는지, 첫 화면에서는 안 읽는지
  { const late = [...code.matchAll(/\bneed\('([^']+)'\)/g)].map(m => m[1]); ok(late.length === 4, '쓸 때만 읽는 파일: ' + late.join(' ')); for (const f of late) { files.add(f); ok(!html.includes(`src="${f}"`), `${f}는 무거워서 index.html에 넣지 않아요`); } }
  for (const n of ['yut0', 'yut1', 'yut2', 'stone0', 'stone1', ...[1, 2, 3, 4, 5, 6].map(i => 'die' + i)]) files.add(`photos/${n}.png`);
  // 게임마다 첫 화면 사진이 있는지 (이름만 크게 쓰는 게임은 빼고)
  const ids = [...games.map(g => rd('games/' + g)).join('\n').matchAll(/(?:\bid: '|\bgame\(')([a-z]+)'(?! \+)/g)].map(m => m[1]);
  ok(ids.length >= 8 && new Set(ids).size === ids.length, '게임 이름표: ' + ids.join(' ')); const big = [...code.matchAll(/\bid: '([a-z]+)', name: '[^']+', big: '/g)].map(m => m[1]); for (const id of ids) if (!big.includes(id)) files.add(`photos/${id}.jpg`);
  // 끝말잇기 첫 낱말이 넉넉하고 겹치지 않는지, 화면 높이를 다 쓰는 곳은 아이폰 카메라 자리(--st)를 뺐는지
  const fw = rd('games/bomb.js').match(/const FIRST = '([^']*)'/)[1].split(' '); ok(fw.length >= 80 && new Set(fw).size === fw.length && fw.every(w => /^[가-힣]{2,4}$/.test(w)), '끝말잇기 첫 낱말');
  for (const p of ['app.css', ...games.map(x => 'games/' + x)]) ok(!/height:100d?vh/.test(rd(p).replace(/body\{[^}]*\}/, '')), `${p}: 100dvh 에서 var(--st)를 빼야 아이폰 앱에서 아래가 안 잘려요`);
  // 질문 카드 · 폭탄 돌리기 글이 겹치지 않는지, 게임마다 몇 명이 하는지 적었는지
  for (const [g, name] of [['talk', 'TWO'], ['talk', 'KNOW'], ['talk', 'DARE'], ['bomb', 'Q']]) { const t = rd(`games/${g}.js`).match(new RegExp(`const ${name} = (['\`])([\\s\\S]*?)\\1\\.split\\('(.)'`)), a = t ? t[2].split(t[3]) : []; ok(a.length > 60 && new Set(a).size === a.length && a.every(x => x.trim() && (name !== 'TWO' || x.split('/').length === 2)), `${g} ${name} ${a.length}개, 겹친 것: ` + a.filter((x, i) => a.indexOf(x) !== i).join(' ')); }
  ok(games.map(g => (rd('games/' + g).match(/\bman: ?\[\d+, ?\d+\]/g) || []).length).reduce((a, b) => a + b) === 25, '게임마다 man (몇 명)');
  // app.css 와 게임이 같은 이름(.rc 같은)을 따로 쓰면 게임 화면이 깨져요. 일부러 고쳐 쓰는 것만 빼고
  { const names = s => [...s.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{[^{}]*\}/g)].flatMap(m => m[1].split(',').map(x => (x.trim().match(/^\.([a-z][\w-]*)$/) || [])[1])).filter(Boolean), base = new Set(names(rd('app.css'))), own = 'dark er ip find none sh'.split(' ');
    for (const g of games) for (const c of rd('games/' + g).matchAll(/css\s*[:=]\s*`([\s\S]*?)`/g)) for (const n of names(c[1])) ok(!base.has(n) || own.includes(n), `games/${g}의 .${n} 이름이 app.css와 겹쳐요`); }
  // 게임이 쓰는 글자 모양 이름(class)이 그 게임을 열었을 때 정말 있는지. 다른 게임에만 있으면 중요한 안내가 작게 나와요
  { const lib = { seven: ['table'], lol: ['me', 'lol-book'], 'lol-book': ['me'], maple: ['me', 'price', 'maple-do', 'maple-star'], 'maple-do': ['me', 'price'], 'maple-star': ['me', 'price'], mworld: ['price'], price: ['me'], star: ['me', 'star-unit'], 'star-unit': ['me', 'star'], stock: ['me', 'stock-more'], 'stock-more': ['me', 'stock'] }, mark = 'ch m0 gb info'.split(' '), base = rd('app.css') + rd('app.js') + html;
    for (const g of games) { const me = g.replace('.js', ''), t = rd('games/' + g), all = [base, t, ...(lib[me] || []).map(x => rd(`games/${x}.js`))].join('\n'), used = new Set([...t.matchAll(/class="([^"]*)"/g)].flatMap(m => m[1].replace(/\$\{[^}]*\}/g, ' ').split(/\s+/)).filter(c => /^[a-z][\w-]*$/.test(c)));
      for (const c of used) ok(mark.includes(c) || new RegExp(`\\.${c}(?![\\w-])`).test(all), `games/${g}가 쓰는 .${c} 모양이 없어요`); } }
  // 버튼이 하는 일(act)에 같은 이름이 두 번 있으면 뒤엣것만 남아요
  for (const g of games) { const t = rd('games/' + g), i = t.indexOf('  act: {'); if (i < 0) continue; let d = 0, top = ''; for (let j = i + 7; j < t.length; j++) { if ('{(['.includes(t[j])) { d++; if (d > 1) continue; } else if ('})]'.includes(t[j])) { if (!--d) break; if (d === 1) top += '|'; continue; } if (d === 1) top += t[j]; } const n = [...top.matchAll(/([a-z0-9]+)\|/g)].map(m => m[1]); ok(new Set(n).size === n.length, `games/${g} act 이름이 겹쳐요: ` + n.filter((x, k) => n.indexOf(x) !== k).join(' ')); }
  for (const g of games) ok(html.includes(`games/${g}`), `index.html이 games/${g}를 불러오지 않아요`);
  for (const f of files) {
    ok(has(f), `${f} 파일이 없어요`);
    if (f !== 'sw.js') ok(sw.includes(`'./${f}'`), `sw.js 목록에 ${f}가 없어요`);
    ok(f.includes('/') ? dock.includes(`COPY ${f.split('/')[0]}/`) : new RegExp(`COPY [^\\n]*\\b${f.replace(/\./g, '\\.')}\\b`).test(dock), `Dockerfile COPY에 ${f}가 없어요`);
  }
  // 열쇠 넣기 파일: 한글이 안 깨지게 BOM, 열쇠 이름은 .env.example · docker-compose.yml 과 같게
  { const ps = rd('scripts/keys.ps1'), K = [...ps.matchAll(/; k = @\(([^)]*)\)/g)].flatMap(m => m[1].match(/[A-Z_]+/g)), env = rd('.env.example'), dc = rd('docker-compose.yml'); ok(ps.charCodeAt(0) === 0xFEFF, 'scripts/keys.ps1 앞에 BOM이 없어요 (윈도우에서 한글이 깨져요)'); ok(K.length === 8 && K.every(k => new RegExp(`^${k}=`, 'm').test(env) && dc.includes('${' + k)), '열쇠 이름이 서로 달라요: ' + K); }
  const sd = rd('server/Dockerfile'); for (const m of ['index', 'riot', 'nexon', 'stock', 'bell', 'money', 'news', 'open', 'lock', 'lolbook'].map(f => rd(`server/${f}.mjs`)).join('\n').matchAll(/from '\.\.\/(calc\/[a-z]+\.js)'/g)) ok(sd.includes(m[1]), `server/Dockerfile COPY에 ${m[1]}가 없어요`);
  ok(!/(?:src|href)="https?:|url\(https?:|cdn\./.test(html + code.replace(/<a href="https:[^>]+>/g, '')), '바깥 사이트 파일을 불러와요 (인터넷 없을 때 깨져요)');
  // 검색 로봇용 주소: 화면에는 "/"만 적고 nginx가 지금 도메인을 붙여요. 글자가 하나라도 다르면 안 붙어서 여기서 봐요
  { const ng = rd('deploy/nginx.conf'), subs = [...ng.matchAll(/sub_filter '([^']+)' '([^']+)'/g)]; ok(subs.length === 3, 'nginx가 주소를 붙이는 곳이 셋이 아니에요'); for (const [, a, b] of subs) ok(html.split(a).length === 2 && b.includes('https://$host/'), `index.html에 ${a} 가 하나가 아니에요`); for (const f of ['robots.txt', 'sitemap.xml']) ok(ng.includes(`location = /${f} {`), `nginx에 ${f}가 없어요`); }
  for (const c of calc) ok(!/\b(document|window|localStorage|navigator)\./.test(rd('calc/' + c)), `calc/${c}가 브라우저 기능을 써요`);
}

console.log(bad ? `\n${bad}개 틀림` : '\n모두 통과');
process.exit(bad ? 1 : 0);
