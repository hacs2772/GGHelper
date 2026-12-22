/* 주식: 조건에 맞는 회사 찾기와, 그 조건이 예전에 얼마나 맞았는지 세기. 서버(server/stock.mjs)와 예시가 같이 써요
   T = { days: 거래한 날 수, co: [{ c 종목번호, nm 이름, s 처음 나온 날, e 마지막 날, p 값, w 사고판 돈(백만 원), m 회사 크기(억 원) }] }
   p 는 주식 쪼개기 · 합치기를 되돌려 이어 붙인 값이에요. 없어진 회사도 넣어야 예전 성적이 부풀지 않아요 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.STOCK = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const NEED = 130, HOLD = 20, TOP = 5; // 넉 달 반은 봐야 고르고, 한 달(20일) 뒤를 세고, 날마다 다섯 개까지만 골라요
  const f0 = v => Math.round(v).toLocaleString('ko-KR');
  // 앞에서부터 더한 값: 어느 며칠의 평균이든 바로 나와요
  function prep(c) {
    const n = c.p.length, P = new Float64Array(n + 1), W = new Float64Array(n + 1), A = new Float64Array(n + 1);
    for (let i = c.s; i <= c.e; i++) { P[i + 1] = P[i] + c.p[i]; W[i + 1] = W[i] + c.w[i]; A[i + 1] = A[i] + (i > c.s ? Math.abs(c.p[i] / c.p[i - 1] - 1) : 0); }
    return { avg: (i, k) => (P[i + 1] - P[i + 1 - k]) / k, won: (i, k) => (W[i + 1] - W[i + 1 - k]) / k, shake: (i, k) => (A[i + 1] - A[i + 1 - k]) / k * 100 };
  }
  const high = (p, i, k) => { let m = 0; for (let j = i - k + 1; j <= i; j++) if (p[j] > m) m = p[j]; return m; };
  const RULE = [
    { id: 'up', l: '꾸준히 오르는', h: '석 달 동안 오르고 있고, 하루에 크게 안 흔들려요', f(p, i, q) { const a = q.avg(i, 20), g = (p[i] / p[i - 60] - 1) * 100; if (!(p[i] > a && a > q.avg(i, 60) && g > 5 && g < 80)) return; const s = q.shake(i, 20); return s < 1.8 && [`석 달 동안 ${g.toFixed(0)}% 올랐어요`, `하루에 평균 ${s.toFixed(1)}%만 움직여요`]; } },
    { id: 'turn', l: '떨어졌다 돌아서는', h: '많이 내려온 뒤에 최근 다시 오르기 시작했어요', f(p, i, q) { const g = (p[i] / p[i - 10] - 1) * 100; if (!(g > 4 && g < 40 && p[i] > q.avg(i, 20))) return; const d = (1 - p[i] / high(p, i, 120)) * 100; return d > 15 && d < 60 && [`여섯 달 중 제일 비쌌을 때보다 ${d.toFixed(0)}% 싸요`, `최근 2주 동안 ${g.toFixed(0)}% 올랐어요`]; } },
    { id: 'rush', l: '갑자기 많이 사는', h: '사고파는 돈이 평소보다 확 늘고 값도 올랐어요', f(p, i, q) { const g = (p[i] / p[i - 3] - 1) * 100; if (!(g > 1 && g < 30)) return; const x = q.won(i, 3) / q.won(i, 60); return x > 2 && [`평소보다 ${x.toFixed(1)}배 많이 사고팔아요`, `사흘 동안 ${g.toFixed(1)}% 올랐어요`]; } },
  ];
  // 너무 작거나 거의 안 사고파는 회사는 빼요: 하루 평균 10억 원, 회사 크기 1,000억 원부터
  const big = (c, i, q) => i - c.s >= NEED && c.m[i] >= 1000 && c.w[i] > 0 && q.won(i, 20) >= 1000;
  /* 날마다 조건에 맞는 것 중 많이 사고파는 다섯 개를 골랐다고 치고, 한 달 뒤를 세요. 같은 회사는 한 달 안에 다시 세지 않아요.
     아무거나 = 그 무렵 고를 수 있던 회사 전부. rest 는 서버가 다른 일도 할 수 있게 가끔 쉬는 자리 */
  async function scan(T, rest = () => { }) {
    const N = T.days, Q = T.co.map(prep), R = RULE.map(r => ({ r, n: 0, up: 0, sum: 0, last: new Map(), now: [] })); let bn = 0, bu = 0, bs = 0;
    for (let i = NEED; i < N; i++) {
      const hit = RULE.map(() => []), end = i === N - 1, past = i + HOLD < N;
      if (past || end) for (let k = 0; k < T.co.length; k++) {
        const c = T.co[k], q = Q[k]; if (i > c.e || !big(c, i, q)) continue;
        if (past) { const g = c.p[Math.min(i + HOLD, c.e)] / c.p[i] - 1; bn++; bu += g > 0; bs += g; }
        for (let j = 0; j < RULE.length; j++) { const why = RULE[j].f(c.p, i, q); if (why) hit[j].push([k, q.won(i, 20), why]); }
      }
      for (let j = 0; j < RULE.length; j++) {
        const L = hit[j].sort((a, b) => b[1] - a[1]).slice(0, TOP), x = R[j];
        if (end) x.now = L.map(([k, , why]) => ({ c: T.co[k].c, nm: T.co[k].nm, p: T.co[k].p[i], why }));
        else for (const [k] of L) { if (i < (x.last.get(k) || 0)) continue; x.last.set(k, i + HOLD); const c = T.co[k], g = c.p[Math.min(i + HOLD, c.e)] / c.p[i] - 1; x.n++; x.up += g > 0; x.sum += g; }
      }
      if (i % 8 === 0) await rest();
    }
    return { days: Math.max(0, N - HOLD - NEED), base: { n: bn, up: bn ? bu / bn : 0, avg: bn ? bs / bn : 0 }, rules: R.map(x => ({ id: x.r.id, l: x.r.l, h: x.r.h, n: x.n, hit: x.up, up: x.n ? x.up / x.n : 0, avg: x.n ? x.sum / x.n : 0, now: x.now })) };
  }
  // 예전 성적을 한마디로. 아무거나보다 못 맞았으면 그렇게 말해요. 적게 세었거나 차이가 작으면 비슷하다고
  function verdict(r, base) {
    if (r.n < 30) return '아직 몇 번 안 돼서 믿기 어려워요';
    const d = (r.up - base.up) * 100, se = Math.sqrt(base.up * (1 - base.up) / r.n) * 100;
    return Math.abs(d) < Math.max(3, 1.5 * se) ? '아무거나 산 것과 비슷했어요' : d > 0 ? '아무거나 산 것보다 잘 맞았어요' : '아무거나 산 것보다 못 맞았어요';
  }
  const pct = v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}%`;
  // 알람 값에 닿았는지: hi 이상 · lo 이하 (0은 안 건 것)
  const ring = (x, p) => x.hi > 0 && p >= x.hi ? 'u' : x.lo > 0 && p <= x.lo ? 'd' : '';
  return { scan, verdict, pct, ring, f0, RULE, NEED, HOLD, TOP };
});
