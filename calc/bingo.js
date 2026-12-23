/* 빙고 계산: 몇 줄인지, 다음에 무엇을 부르면 좋은지 (scripts/check.mjs 가 검사해요) */
const GGBingo = (() => {
  // n 칸짜리 판의 줄 전부: 가로 n, 세로 n, 대각선 2
  const lines = n => { const I = [...Array(n).keys()]; return [...I.map(r => I.map(c => r * n + c)), ...I.map(c => I.map(r => r * n + c)), I.map(i => i * n + i), I.map(i => i * n + n - 1 - i)]; };
  const done = (n, on) => lines(n).filter(L => L.every(i => on[i]));
  // 아직 안 지운 칸을 좋은 차례로: [칸, 바로 되는 줄 수, 한 칸만 남게 되는 줄 수]
  function best(n, on) {
    const L = lines(n), out = [];
    for (let i = 0; i < n * n; i++) if (!on[i]) { let v = 0, a = 0, b = 0; for (const l of L) if (l.includes(i)) { const k = l.filter(x => !on[x]).length - 1; if (!k) a++; if (k === 1) b++; v += 100 ** (n - k); } out.push([i, a, b, v]); }
    return out.sort((x, y) => y[3] - x[3]).map(x => x.slice(0, 3));
  }
  const api = { lines, done, best };
  if (typeof module !== 'undefined') module.exports = api;
  return api;
})();
