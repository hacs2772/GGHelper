/* 시세 적기: 말로 쓴 메소 읽기, 수수료, 적은 값 정리. 브라우저 기능 없음 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.MESO = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const U = { 억: 1e8, 천만: 1e7, 백만: 1e6, 만: 1e4, 천: 1e3, 백: 100, '': 1 };
  /* "3억 5,000만" "3.5억" "350만" "1억 2천"(= 1억 2천만) "35000000" → 메소. 못 읽으면 null */
  function read(t) {
    t = String(t || '').replace(/[,\s]|메소/g, ''); if (!/^(\d+(\.\d+)?(억|천만|백만|만|천|백)?)+$/.test(t)) return null;
    let sum = 0, was = Infinity, eok = false; const T = [...t.matchAll(/(\d+(?:\.\d+)?)(억|천만|백만|만|천|백)?/g)], man = T.some(x => /만$/.test(x[2] || ''));
    for (const [, n, u = ''] of T) { let k = U[u]; if (eok && !man && k < 1e4) k *= 1e4; else if (man && was > 1e4 && (u === '천' || u === '백')) k *= 1e4; if (k >= was) return null; was = k; if (u === '억') eok = true; sum += n * k; }
    sum = Math.round(sum); return sum > 0 && sum < 1e15 ? sum : null;
  }
  const n0 = v => v.toLocaleString('ko-KR');
  // 350000000 → 3억 5,000만. 억이 넘으면 만보다 작은 것은 버려요
  function say(v) { v = Math.round(v); const g = v < 0 ? '-' : ''; v = Math.abs(v); const e = Math.floor(v / 1e8), m = Math.floor(v % 1e8 / 1e4), r = e ? 0 : v % 1e4; return g + ([e && n0(e) + '억', m && n0(m) + '만', r && n0(r)].filter(Boolean).join(' ') || '0'); }
  const net = (v, fee) => Math.floor(v * (100 - fee) / 100), even = (cost, fee) => Math.ceil(cost * 100 / (100 - fee)); // 팔면 받는 것 · 본전이 되는 판매 값
  // 적은 값들 [{ t, v }] → 지금 · 지난번보다 몇 % · 평균 · 제일 쌌을 때 · 제일 비쌌을 때 · 한마디
  function look(L) {
    if (!L.length) return null; const V = L.map(x => x.v), now = V[V.length - 1], avg = V.reduce((a, b) => a + b, 0) / V.length, by = f => L.reduce((a, x) => f(x.v, a.v) ? x : a), lo = by((a, b) => a <= b), hi = by((a, b) => a >= b), d = Math.round((now / avg - 1) * 100);
    return { now, n: V.length, d: V.length > 1 ? (now / V[V.length - 2] - 1) * 100 : null, avg, lo, hi, say: V.length < 3 || lo.v === hi.v ? '' : now === lo.v ? '적은 것 중에 제일 싸요' : now === hi.v ? '적은 것 중에 제일 비싸요' : !d ? '평균과 비슷해요' : `평균보다 ${Math.abs(d)}% ${d < 0 ? '싸요' : '비싸요'}` };
  }
  return { read, say, net, even, look };
});
