/* 숫자야구 계산: 스트라이크 · 볼 세기, 남은 숫자, 다음에 부르면 좋은 숫자. 같은 숫자는 두 번 안 써요.
   브라우저 기능을 쓰지 않아서 node 로도 검사해요 (scripts/check.mjs) */
const GGBaseball = (() => {
  const cache = {};
  // 쓸 수 있는 숫자 전부. n 자리, zero 면 0 도
  function all(n, zero) {
    const k = n + (zero ? 'z' : ''); if (cache[k]) return cache[k];
    const L = [], go = a => { if (a.length === n) return L.push(a.join('')); for (let d = zero ? 0 : 1; d < 10; d++) if (!a.includes(d)) go([...a, d]); }; go([]); return cache[k] = L;
  }
  const score = (g, t) => { let s = 0, b = 0; for (let i = 0; i < g.length; i++) { const j = t.indexOf(g[i]); if (j === i) s++; else if (j >= 0) b++; } return [s, b]; };
  // log: [[부른 숫자, 스트라이크, 볼]]
  const left = (n, zero, log) => all(n, zero).filter(t => log.every(([g, s, b]) => { const x = score(g, t); return x[0] === s && x[1] === b; }));
  // 한 번도 안 부른 숫자끼리는 서로 바꿔도 똑같아서, 작은 것부터 차례로 쓴 숫자만 봐요 (느린 폰에서도 바로 나와요)
  const fresh = (zero, log) => { const used = log.map(x => x[0]).join(''), rest = [...(zero ? '0123456789' : '123456789')].filter(c => !used.includes(c)); return g => { let i = 0; for (const c of g) if (!used.includes(c) && c !== rest[i++]) return false; return true; }; };
  // 어떤 답이 와도 남는 것이 가장 많이 줄어드는 숫자 (정보량). 같으면 바로 정답일 수도 있는 것
  function next(n, zero, log) {
    if (!log.length) return all(n, zero)[zero ? all(n, zero).findIndex(x => x[0] === '1' && x[1] === '2') : 0];
    const L = left(n, zero, log); if (L.length < 3) return L[0] || null;
    const P = L.map(t => { const p = new Uint8Array(10); [...t].forEach((c, i) => { p[+c] = i + 1; }); return p; }), set = new Set(L), N = L.length, W = n + 1, cnt = new Uint16Array(W * W); let best = null, bv = Infinity;
    for (const g of all(n, zero).filter(fresh(zero, log))) {
      cnt.fill(0); const G = [...g].map(Number);
      for (const p of P) { let s = 0, b = 0; for (let i = 0; i < n; i++) { const q = p[G[i]]; if (q === i + 1) s++; else if (q) b++; } cnt[s * W + b]++; }
      let v = 0; for (const c of cnt) if (c) v += c * Math.log(c); v = v / N - (set.has(g) ? 2 / N : 0);
      if (v < bv - 1e-9) { bv = v; best = g; }
    }
    return best;
  }
  const api = { all, score, left, next };
  if (typeof module !== 'undefined') module.exports = api;
  return api;
})();
