// GGHelper 엔진 검사: node scripts/check.mjs
// 1) 52장에서 나올 수 있는 5장 조합 2,598,960개를 모두 판정해서 족보별 개수가 정답과 같은지
// 2) 족보 이름 · 비교(키커 포함)
// 3) 잘 알려진 승률(AA 대 1명 약 85% 등)과 맞는지
// 4) 살아 있는 상대의 카드가 보였을 때 그 사람 패로 넣어서 계산하는지
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../engine.js');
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

console.log(bad ? `\n${bad}개 틀림` : '\n모두 통과');
process.exit(bad ? 1 : 0);
