/* 오목 계산: 다섯 줄, 쌍삼(3-3), 어디에 두면 좋은지. 판은 1차원 배열, 0 빈칸 1 흑 2 백.
   브라우저 기능을 쓰지 않아서 node 로도 검사해요 (scripts/check.mjs) */
const GGOmok = (() => {
  const N = 15, DIR = [[1, 0], [0, 1], [1, 1], [1, -1]], CELLS = N * N;
  const at = (B, x, y) => x < 0 || y < 0 || x >= N || y >= N ? 3 : B[y * N + x];
  // 그 자리를 지나는 다섯 줄 이상 (여섯 줄도 이긴 것으로 쳐요). 없으면 null
  function five(B, i) {
    const c = B[i]; if (!c) return null; const x = i % N, y = i / N | 0;
    for (const [dx, dy] of DIR) { const L = [i]; for (const s of [1, -1]) for (let k = 1; at(B, x + dx * k * s, y + dy * k * s) === c; k++) L.push((y + dy * k * s) * N + x + dx * k * s); if (L.length > 4) return L; }
    return null;
  }
  // 한 방향으로 아홉 칸을 읽어요. 1 내 돌, 0 빈칸, 2 막힘 (가운데가 그 자리)
  const line = (B, x, y, dx, dy, c) => { const L = []; for (let k = -4; k < 5; k++) { const v = k ? at(B, x + dx * k, y + dy * k) : c; L.push(v === c ? 1 : v ? 2 : 0); } return L; };
  // 모양 점수. L[4] 는 늘 내 돌: 5 다섯, 4 열린 넷, 3.5 넷, 3 열린 셋, 2.5 막힌 셋, 2 열린 둘, 1 둘, 0
  const memo = new Map();
  function shape(L) {
    let key = 0; for (const v of L) key = key * 3 + v; let r = memo.get(key); if (r !== undefined) return r;
    const has5 = A => { for (let i = 0; i < 5; i++) if (A[i] === 1 && A[i + 1] === 1 && A[i + 2] === 1 && A[i + 3] === 1 && A[i + 4] === 1) return true; return false; };
    const fives = A => { let n = 0; for (let i = 0; i < 9; i++) if (!A[i]) { A[i] = 1; if (has5(A)) n++; A[i] = 0; } return n; };
    // 열린 넷: 한가운데 이어진 네 개의 양쪽이 모두 다섯이 되는 자리
    const best = A => { if (has5(A)) return 5; const f = fives(A); return f > 1 ? 4 : f ? 3.5 : 0; };
    r = best(L);
    if (!r) { let o4 = 0, f4 = 0; for (let i = 0; i < 9; i++) if (!L[i]) { L[i] = 1; const b = best(L); if (b === 4) o4++; else if (b === 3.5) f4++; L[i] = 0; } r = o4 ? 3 : f4 ? 2.5 : 0;
      if (!r) { let o3 = 0; for (let i = 0; i < 9 && o3 < 2; i++) if (!L[i]) { L[i] = 1; for (let j = 0; j < 9; j++) if (!L[j]) { L[j] = 1; if (best(L) === 4) { o3++; L[j] = 0; break; } L[j] = 0; } L[i] = 0; } r = o3 > 1 ? 2 : o3 ? 1 : 0; } }
    memo.set(key, r); return r;
  }
  const shapes = (B, i, c) => { const x = i % N, y = i / N | 0; return DIR.map(([dx, dy]) => shape(line(B, x, y, dx, dy, c))); };
  // 쌍삼: 한 번에 열린 셋이 두 개 이상. 다섯이 되거나 넷이 같이 되면 둘 수 있어요
  const double3 = (B, i, c) => { const S = shapes(B, i, c); return !S.some(v => v >= 3.5) && S.filter(v => v === 3).length > 1; };
  const PT = { 5: 1e6, 4: 6e4, 3.5: 2600, 3: 2400, 2.5: 260, 2: 230, 1: 24, 0: 0 };
  // 그 자리에 두면 얼마나 좋은지: 줄마다의 점수에, 넷과 셋이 같이 되면 더
  function worth(S) { let v = 0, four = 0, three = 0; for (const s of S) { v += PT[s]; if (s === 3.5) four++; if (s === 3) three++; } if (four > 1 || four && three) v += 4e4; else if (three > 1) v += 1.4e4; return v; }
  const near = B => { const out = []; for (let i = 0; i < CELLS; i++) { if (B[i]) continue; const x = i % N, y = i / N | 0; let ok = false; for (let dy = -2; dy < 3 && !ok; dy++) for (let dx = -2; dx < 3; dx++) { const v = at(B, x + dx, y + dy); if (v === 1 || v === 2) { ok = true; break; } } if (ok) out.push(i); } return out; };
  // 둘 만한 자리: [자리, 내 점수, 상대가 두면 상대 점수, 합]
  function list(B, c, ban) {
    const o = 3 - c, out = [];
    for (const i of near(B)) { const a = shapes(B, i, c); if (ban && !a.some(v => v >= 3.5) && a.filter(v => v === 3).length > 1) continue; const b = shapes(B, i, o), x = worth(a), y = ban && !b.some(v => v >= 3.5) && b.filter(v => v === 3).length > 1 ? 0 : worth(b), m = 7 - Math.max(Math.abs(i % N - 7), Math.abs((i / N | 0) - 7)); out.push([i, x, y, x * 1.12 + y + m]); }
    return out.sort((p, q) => q[3] - p[3]);
  }
  // 그 자리에 둔 뒤 다섯이 되는 빈칸 (넷을 막아야 하는 자리)
  function gap(B, i, c) { const x = i % N, y = i / N | 0; for (const [dx, dy] of DIR) for (let k = -4; k < 5; k++) { const X = x + dx * k, Y = y + dy * k; if (!k || at(B, X, Y)) continue; const j = Y * N + X; B[j] = c; const f = five(B, j); B[j] = 0; if (f) return j; } return -1; }
  // 넷을 이어 두어 이기는 길 (상대는 막을 수밖에 없어요). 첫 수를 돌려줘요. 없으면 -1. left.n 은 살펴볼 수 있는 양
  function win4(B, c, d, ban, left) {
    if (left.n-- < 0) return -1; const L = list(B, c, ban), w = L.find(m => m[1] >= 1e6); if (w) return w[0]; if (d < 1) return -1;
    const must = L.filter(m => m[2] >= 1e6); if (must.length > 1) return -1; // 상대가 바로 이길 수 있으면 그 자리만
    for (const [i, x] of must.length ? must : L.filter(m => m[1] >= 2600).slice(0, 8)) {
      if (x < 2600) continue; const S = shapes(B, i, c); if (S.includes(4) || S.filter(v => v === 3.5).length > 1) return i; if (!S.includes(3.5)) continue;
      B[i] = c; const j = gap(B, i, c); let r = -1; if (j >= 0) { if (ban && double3(B, j, 3 - c)) r = j; else { B[j] = 3 - c; r = five(B, j) ? -1 : win4(B, c, d - 1, ban, left); B[j] = 0; } } B[i] = 0; if (r >= 0) return i;
    }
    return -1;
  }
  // 판 전체가 누구에게 좋은지: 한 사람 돌만 있는 다섯 칸을 모두 세요
  const FIVES = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const [dx, dy] of DIR) { const ex = x + dx * 4, ey = y + dy * 4; if (ex < N && ey < N && ey >= 0) FIVES.push([0, 1, 2, 3, 4].map(k => (y + dy * k) * N + x + dx * k)); }
  const WT = [0, 1, 9, 60, 300, 0];
  function whole(B, c) { let v = 0; for (const F of FIVES) { let a = 0, b = 0; for (let k = 0; k < 5; k++) { const t = B[F[k]]; if (t === c) a++; else if (t) b++; } if (!b) v += WT[a]; else if (!a) v -= WT[b]; } return v; }
  // 몇 수 앞까지 보기 (둘 만한 자리만)
  function look(B, c, d, a, b, ban, w) {
    const L = list(B, c, ban).slice(0, w); if (!L.length) return 0; if (L[0][1] >= 1e6 || L.some(m => m[1] >= 1e6)) return 1e6 + d;
    const must = L.filter(m => m[2] >= 1e6); if (must.length > 1) return -(1e6 + d - 1);
    if (!d) return whole(B, c) + (must.length ? 0 : L.some(m => m[1] >= 4e4) ? 1e4 : 60);
    let v = -Infinity; for (const [i] of must.length ? must : L) { B[i] = c; const x = -look(B, 3 - c, d - 1, -b, -a, ban, w); B[i] = 0; if (x > v) v = x; if (v > a) a = v; if (a >= b) break; } return v;
  }
  /* 다음 수. level 0 쉬움 1 보통 2 어려움. ban 이면 쌍삼 금지. 돌려주는 것: { i, why }
     why: win 이겨요, block 막아야 해요, four 넷을 이어 이겨요, stop3 열린 셋을 막아요, make 줄을 늘려요, first 첫 수 */
  function best(B, c, ban, level = 2, rnd = null) {
    if (!B.some(Boolean)) return { i: (CELLS - 1) / 2, why: 'first' };
    const L = list(B, c, ban); if (!L.length) { const i = B.findIndex((v, k) => !v && !(ban && double3(B, k, c))); return i < 0 ? null : { i, why: 'make' }; }
    const w = L.find(m => m[1] >= 1e6); if (w) return { i: w[0], why: 'win' };
    const bl = L.filter(m => m[2] >= 1e6).sort((p, q) => q[1] - p[1])[0]; if (bl) return { i: bl[0], why: 'block' };
    if (level > 0) { const f = win4(B, c, level > 1 ? 7 : 1, ban, { n: 150 }); if (f >= 0) return { i: f, why: 'four' }; }
    const hot = L.some(m => m[2] >= 6e4), why = m => m[2] >= 6e4 ? 'stop3' : 'make';
    if (level < 1) { const T = L.slice(0, 6), m = hot && (rnd ? rnd() : 0) < .75 ? L.reduce((p, q) => q[2] > p[2] ? q : p) : T[Math.floor((rnd ? rnd() : 0) * T.length)]; return { i: m[0], why: why(m) }; }
    const W = level > 1 ? 9 : 6, D = level > 1 ? 3 : 1; let top = null, v = -Infinity, a = -Infinity;
    for (const m of L.slice(0, W + 3)) { B[m[0]] = c; let x = -look(B, 3 - c, D, -Infinity, -a, ban, W); if (level > 1 && x > -1e6 && win4(B, 3 - c, 4, ban, { n: 30 }) >= 0) x -= 5e5; B[m[0]] = 0; x += Math.min(m[3], 5e3) * .004; if (x > v) { v = x; top = m; } if (v > a) a = v; }
    return { i: top[0], why: why(top) };
  }
  const api = { N, five, shapes, double3, list, best };
  if (typeof module !== 'undefined') module.exports = api;
  return api;
})();
