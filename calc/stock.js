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
  /* 흐름 다섯 가지: 지금 값 · 한 달(20일) 평균 · 석 달(60일) 평균의 순서로 나눠요. 어느 날이든 하나에만 들어가요 */
  const FLOW = {
    up: ['오르는 흐름', '한 달 평균이 석 달 평균보다 높고, 지금 값은 그보다도 높아요'],
    rest: ['오르다 쉬는 흐름', '석 달로 보면 올랐는데, 지금은 한 달 평균보다 내려왔어요'],
    back: ['내리다 돌아서는 흐름', '석 달로 보면 내렸는데, 지금은 한 달 평균보다 올라왔어요'],
    down: ['내리는 흐름', '한 달 평균이 석 달 평균보다 낮고, 지금 값은 그보다도 낮아요'],
    flat: ['제자리 흐름', '지금 값과 한 달 평균, 석 달 평균이 거의 같아요'],
  };
  const flow = (p, i, q) => { const a = q.avg(i, 20), b = q.avg(i, 60), x = p[i] / a - 1, y = a / b - 1; return Math.abs(x) < .02 && Math.abs(y) < .02 ? 'flat' : y >= 0 ? x >= 0 ? 'up' : 'rest' : x >= 0 ? 'back' : 'down'; };
  // 한 달 뒤가 얼마였는지 1%씩 칸에 세요. 열 번 중 여덟 번이 들어간 자리(lo ~ hi)를 알려고
  const BIN = 161, tally = () => ({ n: 0, up: 0, sum: 0, b: new Uint32Array(BIN) }), put = (t, g) => { t.n++; t.up += g > 0; t.sum += g; t.b[Math.max(0, Math.min(BIN - 1, Math.round(g * 100) + 60))]++; };
  const cut = (t, k) => { let c = 0; for (let j = 0; j < BIN; j++) if ((c += t.b[j]) >= t.n * k) return j - 60; return 0; }, sum = t => ({ n: t.n, up: t.n ? t.up / t.n : 0, avg: t.n ? t.sum / t.n : 0, lo: cut(t, .1), hi: cut(t, .9) });
  /* 회사마다 지금 어떤 흐름이고, 좋은 점과 조심할 점이 무엇인지. 값 · 사고판 돈 · 회사 크기만 봐요
     { f 흐름, good, bad, big 예전 비율을 보여 줘도 되는 크기인지 } */
  function today(T) {
    const i = T.days - 1, A = T.co.filter(c => c.e === i && i - c.s >= 61).map(c => { const q = prep(c); return { c, q, g: (c.p[i] / c.p[i - 60] - 1) * 100, big: big(c, i, q) }; }), G = A.filter(x => x.big).map(x => x.g).sort((a, b) => a - b), mid = G.length ? G[G.length >> 1] : 0, M = new Map();
    for (const { c, q, g, big } of A) {
      const p = c.p, good = [], bad = [], s = q.shake(i, 20), mon = (p[i] / p[i - 20] - 1) * 100, wk = (p[i] / p[i - 5] - 1) * 100, k = Math.min(120, i - c.s + 1), d = (1 - p[i] / high(p, i, k)) * 100, w = q.won(i, 5) / (q.won(i, 60) || 1), half = k === 120 ? '여섯 달' : '석 달', vs = `석 달 동안 ${pct(g)}, 보통 회사는 ${pct(mid)}`;
      if (!(c.w[i] > 0)) bad.push('마지막 날에 거래가 없었어요. 거래가 멈춘 주식일 수 있어요'); else if (q.won(i, 20) < 1000) bad.push('사고파는 사람이 적어서, 팔고 싶을 때 잘 안 팔릴 수 있어요');
      if (mon > 30) bad.push(`한 달 만에 ${mon.toFixed(0)}% 올랐어요. 빨리 오른 만큼 빨리 내릴 수도 있어요`);
      if (w > 1.8 && Math.abs(wk) > 1) (wk > 0 ? good : bad).push(`이번 주에 평소보다 ${w.toFixed(1)}배 많이 사고팔면서 값이 ${wk > 0 ? '올랐어요' : '내렸어요'}`);
      if (g - mid > 8) good.push(vs + '였어요'); else if (g - mid < -8) bad.push(vs + '였어요');
      if (d < 3) good.push(`${half} 중 제일 비쌌던 값에 가까워요`); else if (d > 25) bad.push(`${half} 중 제일 비쌌을 때보다 ${d.toFixed(0)}% 내려왔어요`);
      if (s < 1.5 && c.w[i] > 0) good.push(`하루에 평균 ${s.toFixed(1)}%만 움직여서 덜 흔들려요`); else if (s > 3.5) bad.push(`하루에 평균 ${s.toFixed(1)}%씩 움직여서 많이 흔들려요`);
      if (c.m[i] >= 1e5) good.push('우리나라에서 손꼽히게 큰 회사예요'); else if (c.m[i] < 1000) bad.push('작은 회사라 값이 갑자기 크게 바뀔 수 있어요');
      M.set(c.c, { f: flow(p, i, q), good: good.slice(0, 3), bad: bad.slice(0, 3), big });
    }
    return M;
  }
  /* 날마다 조건에 맞는 것 중 많이 사고파는 다섯 개를 골랐다고 치고, 한 달 뒤를 세요. 같은 회사는 한 달 안에 다시 세지 않아요.
     아무거나 = 그 무렵 고를 수 있던 회사 전부. rest 는 서버가 다른 일도 할 수 있게 가끔 쉬는 자리 */
  async function scan(T, rest = () => { }) {
    const N = T.days, Q = T.co.map(prep), R = RULE.map(r => ({ r, n: 0, up: 0, sum: 0, last: new Map(), now: [] })), B = tally(), F = Object.fromEntries(Object.keys(FLOW).map(k => [k, tally()]));
    for (let i = NEED; i < N; i++) {
      const hit = RULE.map(() => []), end = i === N - 1, past = i + HOLD < N;
      if (past || end) for (let k = 0; k < T.co.length; k++) {
        const c = T.co[k], q = Q[k]; if (i > c.e || !big(c, i, q)) continue;
        if (past) { const g = c.p[Math.min(i + HOLD, c.e)] / c.p[i] - 1; put(B, g); put(F[flow(c.p, i, q)], g); }
        for (let j = 0; j < RULE.length; j++) { const why = RULE[j].f(c.p, i, q); if (why) hit[j].push([k, q.won(i, 20), why]); }
      }
      for (let j = 0; j < RULE.length; j++) {
        const L = hit[j].sort((a, b) => b[1] - a[1]).slice(0, TOP), x = R[j];
        if (end) x.now = L.map(([k, , why]) => ({ c: T.co[k].c, nm: T.co[k].nm, p: T.co[k].p[i], why }));
        else for (const [k] of L) { if (i < (x.last.get(k) || 0)) continue; x.last.set(k, i + HOLD); const c = T.co[k], g = c.p[Math.min(i + HOLD, c.e)] / c.p[i] - 1; x.n++; x.up += g > 0; x.sum += g; }
      }
      if (i % 8 === 0) await rest();
    }
    return { days: Math.max(0, N - HOLD - NEED), base: sum(B), flow: Object.fromEntries(Object.entries(F).map(([k, t]) => [k, sum(t)])), rules: R.map(x => ({ id: x.r.id, l: x.r.l, h: x.r.h, n: x.n, hit: x.up, up: x.n ? x.up / x.n : 0, avg: x.n ? x.sum / x.n : 0, now: x.now })) };
  }
  // 예전 성적을 한마디로. 아무거나보다 못 맞았으면 그렇게 말해요. 적게 세었거나 차이가 작으면 비슷하다고
  function verdict(r, base) {
    if (r.n < 30) return '아직 몇 번 안 돼서 믿기 어려워요';
    const d = (r.up - base.up) * 100, se = Math.sqrt(base.up * (1 - base.up) / r.n) * 100;
    return Math.abs(d) < Math.max(3, 1.5 * se) ? '아무거나 산 것과 비슷했어요' : d > 0 ? '아무거나 산 것보다 잘 맞았어요' : '아무거나 산 것보다 못 맞았어요';
  }
  // 흐름은 날마다 겹쳐 세니까, 한 달에 한 번만 센 것으로 쳐서 더 조심스럽게 말해요
  const outlook = (r, base) => verdict({ ...r, n: r.n / HOLD }, base).replace('산 것보다 잘 맞았어요', '산 것보다 오른 때가 많았어요').replace('산 것보다 못 맞았어요', '산 것보다 오른 때가 적었어요');
  // 돈을 짧게: 301조 · 2.3조 · 4,520억
  const cash = v => { const a = Math.abs(v), m = v < 0 ? '−' : ''; return a >= 1e13 ? `${m}${f0(a / 1e12)}조` : a >= 1e12 ? `${m}${(a / 1e12).toFixed(1)}조` : a >= 1e8 ? `${m}${f0(a / 1e8)}억` : a >= 1e4 ? `${m}${f0(a / 1e4)}만` : '0'; };
  /* 실적 읽기: 해마다의 [{ y, s 매출, o 영업이익, n 순이익, d 빚, e 내 돈 }] → 좋은 점 · 조심할 점.
     은행 · 보험처럼 남의 돈을 맡는 회사는 빚이 많은 것이 보통이라 빚 이야기를 빼요 */
  function earn(Y, nm = '') {
    const good = [], bad = [], z = Y[Y.length - 1], y = Y[Y.length - 2], ok = y && y.y === z.y - 1; if (!z) return { good, bad };
    const how = (a, b) => (a / b - 1) * 100, big = g => g >= 900 ? '크게 늘었어요' : g >= 200 ? `${(g / 100 + 1).toFixed(1).replace('.0', '')}배가 됐어요` : g <= -95 ? '거의 다 줄었어요' : `${Math.abs(g).toFixed(0)}% ${g > 0 ? '늘었어요' : '줄었어요'}`;
    if (z.o !== null) {
      let k = 0; for (let i = Y.length - 1; i >= 0 && Y[i].o !== null && Y[i].o < 0 && (i === Y.length - 1 || Y[i].y === Y[i + 1].y - 1); i--) k++;
      if (z.o < 0) bad.push(k > 1 ? `${k}년 이어서 장사로 손해를 봤어요` : `${z.y}년에 장사로 손해를 봤어요`);
      else if (ok && y.o !== null && y.o < 0) good.push(`${y.y}년에는 손해였는데 ${z.y}년에는 돈을 남겼어요`);
      else if (ok && y.o > 0) { const g = how(z.o, y.o); if (g >= 900) good.push(`${y.y}년에는 남긴 돈이 거의 없다가 ${z.y}년에 크게 늘었어요`); else if (Math.abs(g) >= 10) (g > 0 ? good : bad).push(`${z.y}년에 남긴 돈이 한 해 전보다 ${big(g)}`); }
    }
    if (ok && z.s > 0 && y.s > 0) { const g = how(z.s, y.s); if (Math.abs(g) >= 10) (g > 0 ? good : bad).push(`${z.y}년에 판 돈이 한 해 전보다 ${big(g)}`); }
    if (z.d !== null && z.e !== null && !/은행|금융|증권|보험|화재|생명|손해|캐피탈|카드|투자/.test(nm)) { if (z.e <= 0) bad.push('빚이 회사가 가진 것보다 많아요'); else { const r = z.d / z.e; if (r > 2) bad.push(`빚이 회사 돈의 ${r.toFixed(1)}배예요`); else if (r < .5) good.push('빚이 회사 돈의 절반도 안 돼요'); } }
    return { good, bad };
  }
  const pct = w => { const v = Math.round(w * 10) / 10; return `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}%`; };
  /* 지금 다 팔면 손에 남는 돈: 살 때 수수료, 팔 때 수수료와 세금을 빼요. fee 는 수수료 %.
     세금은 국내 주식을 팔 때 0.2% (2026년 기준. 해가 바뀌면 증권거래세법 시행령 제5조를 봐요. 코스피는 거래세 0.05 + 농특세 0.15, 코스닥은 거래세 0.2). ETF 는 이 세금이 없어요 */
  const TAX = .2, ETF = /^(KODEX|TIGER|ACE|RISE|SOL|HANARO|KBSTAR|ARIRANG|PLUS|KOSEF|KIWOOM|KINDEX|TIMEFOLIO|TIME|KoAct|1Q|WON|FOCUS|BNK|UNICORN|마이티|파워|히어로즈)\s/i;
  const tax = nm => ETF.test(nm || '') ? 0 : TAX, net = (x, fee) => { const cost = x.b * x.n * (1 + fee / 100), get = x.p * x.n * (1 - (fee + tax(x.nm)) / 100); return { cost, get, won: get - cost }; };
  // 같은 주식을 더 샀을 때: 평균 산 값과 모두 몇 주인지
  const more = (x, b, n) => { const m = Math.round((x.n + n) * 1000) / 1000; return { b: (x.b * x.n + b * n) / m, n: m }; };
  /* 계산기 셋. 셈만 해요
     goal: 세금 · 수수료를 빼고도 g% 남으려면 얼마에 팔아야 하나 (0이면 본전). need: 평균을 want 로 만들려면 p 에 몇 주를 사야 하나 (안 되면 null) · back: 본전까지 몇 % 올라야 하나 */
  const tick = p => p < 2000 ? 1 : p < 5000 ? 5 : p < 2e4 ? 10 : p < 5e4 ? 50 : p < 2e5 ? 100 : p < 5e5 ? 500 : 1000, up = p => { const t = tick(p); return Math.ceil(p / t - 1e-9) * t; };
  const goal = (b, g, fee, nm) => up(b * (1 + fee / 100) * (1 + g / 100) / (1 - (fee + tax(nm)) / 100)), need = (x, p, want) => p < want && want < x.b ? Math.ceil(x.n * (x.b - want) / (want - p) - 1e-9) : null, back = (b, p) => (b / p - 1) * 100;
  /* 오늘 시장: 어제보다 오른 회사 · 내린 회사가 몇 개인지, 많이 움직인 회사, 돈이 많이 몰린 회사. 너무 작은 회사는 빼고 골라요 */
  function market(T) {
    const i = T.days - 1, A = T.co.filter(c => c.e === i && c.s < i && c.w[i] > 0).map(c => ({ c: c.c, nm: c.nm, p: (c.raw || c.p)[i], r: c.p[i] / c.p[i - 1] - 1, w: Math.round(c.w[i]), m: c.m[i] })), B = A.filter(x => x.m >= 1000 && x.w >= 1000), cut = L => L.slice(0, 7).map(({ m, ...x }) => ({ ...x, r: +x.r.toFixed(4) }));
    return { up: A.filter(x => x.r > 0).length, dn: A.filter(x => x.r < 0).length, eq: A.filter(x => x.r === 0).length, hi: cut(B.filter(x => x.r > 0).sort((a, b) => b.r - a.r)), lo: cut(B.filter(x => x.r < 0).sort((a, b) => a.r - b.r)), won: cut([...B].sort((a, b) => b.w - a.w)) };
  }
  // 알람 값에 닿았는지: hi 이상 · lo 이하 (0은 안 건 것)
  const ring = (x, p) => x.hi > 0 && p >= x.hi ? 'u' : x.lo > 0 && p <= x.lo ? 'd' : '';
  return { scan, today, market, goal, need, back, tick, earn, cash, verdict, outlook, FLOW, pct, ring, tax, net, more, TAX, f0, RULE, NEED, HOLD, TOP };
});
