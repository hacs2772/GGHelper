/* 스타포스: 별마다 성공 · 파괴, 드는 메소, 목표까지 평균과 운 나쁠 때. 브라우저 기능 없음
   성공 · 파괴 · 파괴 방지: 넥슨 공식 글 maplestory.nexon.com/News/Update/767, 799, 813, /Guide/N23GameInformation/Articles/412 (스타캐치가 없어지고 성공 1.05배가 늘 붙어요)
   한 번에 드는 메소는 공식 글에 식이 없어서 사람들이 쓰는 식이에요. 그래서 화면에 "약"이라고 적어요 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.SFORCE = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const S = [95, 90, 85, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 35, 30, 30, 30, 15, 15, 15, 30, 15, 15, 10, 10, 10, 7, 5, 3, 1], X = { 15: 2.1, 16: 2.1, 17: 6.8, 18: 6.8, 19: 8.5, 20: 10.5, 21: 12.75, 22: 17, 23: 18, 24: 18, 25: 18, 26: 18.6, 27: 19, 28: 19.4, 29: 19.8 };
  const Q = { 10: 400, 11: 220, 12: 150, 13: 110, 14: 75, 17: 150, 18: 70, 19: 45, 21: 125 };
  const top = lv => lv < 95 ? 5 : lv < 108 ? 8 : lv < 118 ? 10 : lv < 128 ? 15 : lv < 138 ? 20 : 30;
  const cost = (lv, s) => 100 * Math.round(10 + (s < 10 ? lv ** 3 * (s + 1) / 2500 : lv ** 3 * (s + 1) ** 2.7 / (100 * (Q[s] || 200))));
  // o { lv 장비 레벨, safe 파괴 방지(15~17성), sale 30% 할인, less 파괴 30% 덜(21성까지), low 터지면 12성부터 }
  function odds(s, o = {}) {
    const p = S[s] * 1.05 / 100; let x = (X[s] || 0) / 100 * (1 - p) / (1 - S[s] / 100); const safe = o.safe && s >= 15 && s <= 17; if (safe) x = 0; else if (o.less && s <= 21) x *= .7;
    const c = cost(o.lv, s); return { p, x, c: Math.round(c * (o.sale ? .7 : 1) + (safe ? 2 * c : 0)) };
  }
  // 터진 뒤: 별 그대로 살리면 (23성부터는 22성) 같은 장비가 여러 개, 12성부터면 하나
  const back = (s, o) => o.low ? { to: 12, k: 1 } : { to: Math.min(s, 22), k: s <= 18 ? 1 : s <= 20 ? 2 : s === 21 ? 3 : 4 };
  // 별 a 에서 b 까지 평균: 메소 · 누르는 횟수 · 터지는 횟수 · 같은 장비 몇 개 · 한 번도 안 터질 확률
  function mean(a, b, o) {
    let lo = a; for (let s = a; s < b; s++) if (odds(s, o).x) lo = Math.min(lo, back(s, o).to);
    const n = b - lo, M = Array.from({ length: n }, () => Array(n + 4).fill(0));
    for (let i = 0; i < n; i++) { const s = lo + i, q = odds(s, o), r = M[i]; r[i] += q.p + q.x; if (i + 1 < n) r[i + 1] -= q.p; if (q.x) r[back(s, o).to - lo] -= q.x; r[n] = q.c; r[n + 1] = 1; r[n + 2] = q.x; r[n + 3] = q.x ? q.x * back(s, o).k : 0; }
    for (let i = 0; i < n; i++) { let k = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[k][i])) k = j; [M[i], M[k]] = [M[k], M[i]]; const d = M[i][i]; for (let c = i; c < n + 4; c++) M[i][c] /= d; for (let j = 0; j < n; j++) if (j !== i && M[j][i]) { const m = M[j][i]; for (let c = i; c < n + 4; c++) M[j][c] -= m * M[i][c]; } }
    let ok = 1; for (let s = a; s < b; s++) { const q = odds(s, o); ok *= q.p / (q.p + q.x); }
    const r = M[a - lo]; return { meso: r[n], tries: r[n + 1], boom: r[n + 2], item: r[n + 3], ok };
  }
  // 한 번 누르기: 1 성공, 0 그대로, -1 터짐
  const roll = (s, o, rnd) => { const q = odds(s, o), r = rnd(); return r < q.p ? 1 : r < q.p + q.x ? -1 : 0; };
  // 여러 번 해 본 결과에서 줄 세우기: half 절반은 이 안에, bad 열에 아홉은 이 안에. price 는 같은 장비 하나 값
  function luck(a, b, o, price = 0, N = 3000, seed = 7) {
    const m = mean(a, b, o); if (m.tries > 1500) return null; let z = seed; const rnd = () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const T = Array.from({ length: 30 }, (_, s) => { const q = odds(s, o), k = back(s, o); return [q.p, q.p + q.x, q.c, k.to, k.k]; }), V = new Float64Array(N); let sum = 0;
    for (let i = 0; i < N; i++) { let s = a, v = 0; while (s < b) { const q = T[s], r = rnd(); v += q[2]; if (r < q[0]) s++; else if (r < q[1]) { v += q[4] * price; s = q[3]; } } V[i] = v; sum += v; }
    V.sort(); return { half: V[N >> 1], bad: V[Math.floor(N * .9)], avg: sum / N };
  }
  return { S, X, top, cost, odds, back, mean, luck, roll };
});
