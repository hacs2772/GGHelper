/* 사다리타기: 가로줄 만들기와 길 따라가기. 브라우저 기능을 쓰지 않아요 */
(function (root) {
  // L[줄][칸] = 1 이면 그 칸과 오른쪽 칸 사이에 가로줄. 옆 칸 가로줄과는 붙지 않아요
  function make(n, rnd) {
    const rows = Math.max(8, n + 3), L = [...Array(rows)].map(() => Array(n - 1).fill(0));
    for (let r = 0; r < rows; r++) for (const c of [...Array(n - 1).keys()].sort(() => rnd() - .5)) if (!L[r][c - 1] && !L[r][c + 1] && rnd() < .5) L[r][c] = 1;
    // 칸마다 가로줄이 두 개는 있게: 모자란 칸은 아무 줄에나 놓고, 붙어 있는 옆 칸 것은 지워요
    const few = () => { for (let c = 0; c < n - 1; c++) if (L.reduce((a, x) => a + x[c], 0) < 2) return c; return -1; };
    for (let g = 0, c; g < 500 && (c = few()) >= 0; g++) { const x = L[Math.floor(rnd() * rows)]; x[c] = 1; if (c) x[c - 1] = 0; if (c < n - 2) x[c + 1] = 0; }
    return L;
  }
  // i 번에서 내려가면 지나는 점들 [칸, 줄]. 마지막 칸이 결과
  function walk(L, i) { let c = i; const P = [[c, -1]]; L.forEach((x, r) => { if (x[c]) { P.push([c, r], [c + 1, r]); c++; } else if (c && x[c - 1]) { P.push([c, r], [c - 1, r]); c--; } }); P.push([c, L.length]); return P; }
  const end = (L, i) => { const P = walk(L, i); return P[P.length - 1][0]; };
  const api = { make, walk, end };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.GGLadder = api;
})(typeof self !== 'undefined' ? self : this);
