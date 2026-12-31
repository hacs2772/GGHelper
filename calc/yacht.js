/* GGHelper 요트다이스 계산
   칸: 0~5 = 1~6 모으기, 6 초이스, 7 포카드, 8 풀하우스, 9 작은 스트레이트, 10 큰 스트레이트, 11 요트
   점수: 초이스 · 포카드 · 풀하우스는 다섯 개 합, 작은 스트레이트 15, 큰 스트레이트 30, 요트 50, 1~6 합계가 63 이상이면 +35
   어떤 주사위를 남길지는 끝까지 가장 잘했을 때 평균 점수가 가장 높은 쪽 (calc/yacht-table.js, scripts/build-yacht.c 로 전부 계산)
   브라우저 기능을 쓰지 않아요 (scripts/check.mjs 가 node로 불러 검사해요) */
(function (root) {
  const NAMES = ['1', '2', '3', '4', '5', '6', '초이스', '포카드', '풀하우스', '작은 스트레이트', '큰 스트레이트', '요트'];
  const sum = d => d.reduce((a, x) => a + x, 0);
  function pts(k, d) {
    const c = [0, 0, 0, 0, 0, 0, 0]; for (const x of d) c[x]++;
    let run = 0, best = 0; for (let i = 1; i < 7; i++) { run = c[i] ? run + 1 : 0; if (run > best) best = run; }
    const mx = Math.max(...c);
    return k < 6 ? c[k + 1] * (k + 1) : k === 6 ? sum(d) : k === 7 ? (mx >= 4 ? sum(d) : 0) : k === 8 ? (mx === 5 || (c.includes(3) && c.includes(2)) ? sum(d) : 0)
      : k === 9 ? (best >= 4 ? 15 : 0) : k === 10 ? (best >= 5 ? 30 : 0) : mx === 5 ? 50 : 0;
  }
  // 주사위 0~5개를 순서 없이 늘어놓은 462가지
  const MS = [[[]]]; for (let n = 1; n <= 5; n++) { MS[n] = []; for (const a of MS[n - 1]) for (let d = a[a.length - 1] || 1; d <= 6; d++) MS[n].push([...a, d]); }
  const key = a => [...a].sort().join('');
  const SUB = {}; for (const d of MS[5]) { const o = {}; for (let m = 0; m < 32; m++) o[key(d.filter((_, i) => m >> i & 1))] = 1; SUB[key(d)] = Object.keys(o); }
  const NEXT = MS.slice(0, 5).map(L => L.map(a => [key(a), [1, 2, 3, 4, 5, 6].map(d => key([...a, d]))]));
  // 남긴 주사위마다 평균값: 하나씩 더 굴린 평균을 거꾸로 채워요
  const mean = V => { const e = Object.assign({}, V); for (let n = 4; n >= 0; n--) for (const [k, q] of NEXT[n]) { let t = 0; for (const x of q) t += e[x]; e[k] = t / 6; } return e; };
  // f(다섯 개) = 다 굴렸을 때 값 → 한 번 남았을 때(1), 두 번 남았을 때(2) 무엇을 남기면 평균 얼마인지
  function solve(f) {
    const V = {}; for (const d of MS[5]) V[key(d)] = f(d);
    const one = mean(V), W = {}; for (const k in SUB) W[k] = Math.max(...SUB[k].map(s => one[s]));
    return { 1: one, 2: mean(W) };
  }
  // 표 풀기
  let T = null;
  function table() {
    if (T) return T;
    const s = typeof module === 'object' && module.exports ? require('./yacht-table.js') : root.GGYachtTable;
    const A = []; let B = 0; for (let c = 33; c < 127; c++) if (!'\\\'"`$<&'.includes(String.fromCharCode(c))) A[c] = B++;
    T = new Float32Array(4096 * 64); let i = 0;
    for (let m = 0; m < 4096; m++) {
      let r = new Set([0]); for (let k = 0; k < 6; k++) if (m >> k & 1) { const n = new Set(); for (const a of r) for (let c = 0; c < 6; c++) n.add(Math.min(63, a + (k + 1) * c)); r = n; }
      let q = -1; for (const u of [...r].sort((a, b) => a - b)) {
        let d = A[s.charCodeAt(i++)];
        if (q < 0) q = d * B + A[s.charCodeAt(i++)];
        else { if (d >= B - 9) d = (d - B + 9) * B + A[s.charCodeAt(i++)]; q += d; }
        T[m * 64 + u] = q / 20;
      }
    }
    return T;
  }
  const mask = used => Object.keys(used).reduce((a, k) => a | 1 << k, 0);
  const upper = used => Object.keys(used).reduce((a, k) => a + (k < 6 ? used[k] : 0), 0);
  // 칸 k에 적으면: 지금 점수 + 앞으로 받을 평균
  const worth = (k, d, m, u) => { const p = pts(k, d); return p + table()[(m | 1 << k) * 64 + Math.min(63, k < 6 ? u + p : u)]; };
  let ck = '', cs = null;
  function plan(used) {
    const m = mask(used), u = Math.min(63, upper(used)), q = m + ',' + u;
    if (q !== ck) { ck = q; cs = solve(d => { let b = -1; for (let k = 0; k < 12; k++) if (!(m >> k & 1)) b = Math.max(b, worth(k, d, m, u)); return b; }); }
    return cs;
  }
  // 남길 주사위 (left = 남은 굴리기 1 · 2)
  function keep(d, left, used) { const e = plan(used)[left]; return SUB[key(d)].reduce((a, b) => e[b] > e[a] + 1e-6 || (Math.abs(e[b] - e[a]) <= 1e-6 && b.length > a.length) ? b : a); }
  // 어느 칸에 적을지
  function cell(d, used) { const m = mask(used), u = Math.min(63, upper(used)); let b = -1, v = -1; for (let k = 0; k < 12; k++) if (!(m >> k & 1)) { const w = worth(k, d, m, u); if (w > v + 1e-6) { v = w; b = k; } } return b; }
  // 그렇게 남겼을 때 칸마다 점수가 될 확률 (그 칸만 노릴 때)
  const IND = {};
  const chance = (k, kept, left) => (IND[k] || (IND[k] = solve(d => pts(k, d) > 0 ? 1 : 0)))[left][kept];
  const total = used => Object.values(used).reduce((a, x) => a + x, 0) + (upper(used) >= 63 ? 35 : 0);
  const ready = () => !!T || typeof module === 'object' && !!module.exports || !!root.GGYachtTable; // 추천에 쓰는 표를 읽었는지 (무거워서 요트를 열 때 읽어요)
  const api = { ready, NAMES, pts, solve, keep, cell, chance, upper, total, key, MS, average: (used = {}) => table()[mask(used) * 64 + Math.min(63, upper(used))], plan };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.GGYacht = api;
})(typeof self !== 'undefined' ? self : this);
