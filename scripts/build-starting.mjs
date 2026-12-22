// 스타팅 핸드 표 만들기: node scripts/build-starting.mjs
// 시작 패 169가지를 상대 1~9명과 각 N판씩 끝까지 돌려서 calc/starting.js 에 저장해요.
// 표 칸 순서: 행 i, 열 j (0 = A ... 12 = 2). i<j 는 같은 무늬(수딧), i>j 는 다른 무늬, i=j 는 페어
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const E = require('../calc/engine.js');
const N = +(process.argv[2] || 20000);
const out = {};
for (let opp = 1; opp <= 9; opp++) {
  const w = [], t = [];
  for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) {
    const a = 12 - i, b = 12 - j, hi = Math.max(a, b), lo = Math.min(a, b);
    const hole = i === j ? [hi * 4, hi * 4 + 1] : i < j ? [hi * 4, lo * 4] : [hi * 4, lo * 4 + 1];
    const deck = []; for (let c = 0; c < 52; c++) if (!hole.includes(c)) deck.push(c);
    const g = E.grp(-1, [], deck, hole);
    for (let k = 0; k < N; k++) E.sim(g, hole, opp);
    w.push(Math.round(g.w / g.n * 1000)); t.push(Math.round(g.t / g.n * 1000));
  }
  out[opp] = { w, t };
  process.stdout.write(`상대 ${opp}명 끝\n`);
}
const js = `/* GGHelper 스타팅 핸드 표 (scripts/build-starting.mjs 가 만든 파일, 손으로 고치지 않아요)
   상대 1~9명, 시작 패 169가지, 각 ${N}판. w = 이김, t = 비김 (천분율) */
(function (root) {
  const D = ${JSON.stringify(out)};
  const W = i => (i % 13 === Math.floor(i / 13) ? 6 : Math.floor(i / 13) < i % 13 ? 4 : 12);
  // 칸 번호 (i*13+j) 와 시작 패 두 장
  function cell(a, b) {
    const ra = a >> 2, rb = b >> 2, hi = Math.max(ra, rb), lo = Math.min(ra, rb), su = (a & 3) === (b & 3);
    return hi === lo ? (12 - hi) * 14 : su ? (12 - hi) * 13 + (12 - lo) : (12 - lo) * 13 + (12 - hi);
  }
  // 이 패가 전체 1326가지 시작 패 중 위에서 몇 %인지 (비김은 반만 셈)
  function rank(opp, a, b) {
    const d = D[Math.max(1, Math.min(9, opp))], e = d.w.map((w, i) => w + d.t[i] / 2), x = cell(a, b);
    let above = 0; for (let i = 0; i < 169; i++) if (e[i] > e[x]) above += W(i);
    return { w: d.w[x] / 10, t: d.t[x] / 10, top: (above + W(x) / 2) / 1326 * 100 };
  }
  const api = { D, cell, rank, weight: W };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.GGStart = api;
})(typeof self !== 'undefined' ? self : this);
`;
writeFileSync(new URL('../calc/starting.js', import.meta.url), js);
console.log('calc/starting.js', js.length, 'bytes');
