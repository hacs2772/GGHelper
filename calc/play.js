/* 포커 스타일: 내가 적은 판에서 버릇을 세고, 선수 스타일이라면 어떻게 했을지 어림해요. 칩이나 돈은 안 봐요
   한 판 = { t 언제, s: [[차례 0~4, 0 다이 · 1 콜(체크) · 2 레이즈, z]] }
   z = 내 이길 확률이 사람 수로 나눈 몫보다 얼마나 좋은지. 0이면 딱 보통이고, 몇 명이서 치든 같은 자로 잴 수 있어요 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.PLAY = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const NEED = 20, KEEP = 500, lg = p => { p = Math.min(.995, Math.max(.005, p)); return Math.log(p / (1 - p)); };
  const zOf = (eq, opp) => lg(eq) - lg(1 / (opp + 1)), pc = (a, b) => b ? a / b : 0, P = v => Math.round(v * 100) + '%';

  /* ---------- 내 스타일 ---------- */
  // 적은 판을 숫자로. 서버로 보내는 것도 이 숫자뿐이에요
  function count(H) {
    const c = { n: 0, in: 0, low: 0, lowin: 0, act: 0, up: 0, upw: 0, good: 0, quiet: 0, end: 0 };
    for (const h of H) {
      if (!h.s || !h.s.length) continue; c.n++; const [, a0, z0] = h.s[0], came = a0 > 0; if (came) c.in++; if (z0 < 0) { c.low++; if (came) c.lowin++; }
      for (const [, a, z] of h.s) { if (!a) continue; c.act++; if (a === 2) { c.up++; if (z < 0) c.upw++; } if (z > .6) { c.good++; if (a === 1) c.quiet++; } }
      if (came && h.s[h.s.length - 1][1] > 0) c.end++;
    }
    return c;
  }
  // 받은 숫자가 말이 되는지 보고 비율로. 스무 판이 안 되면 없음
  function clean(b) {
    const c = {}; for (const k of ['n', 'in', 'low', 'lowin', 'act', 'up', 'upw', 'good', 'quiet', 'end']) { const v = b[k]; if (!Number.isInteger(v) || v < 0 || v > 5000) return null; c[k] = v; }
    if (c.n < NEED || c.in > c.n || c.low > c.n || c.lowin > c.low || c.lowin > c.in || c.up > c.act || c.upw > c.up || c.good > c.act || c.quiet > c.good || c.end > c.in) return null;
    return { ...c, pin: pc(c.in, c.n), plow: c.low >= 5 ? pc(c.lowin, c.low) : null, pup: pc(c.up, c.act), pbl: c.up >= 5 ? pc(c.upw, c.up) : null, pq: c.good >= 5 ? pc(c.quiet, c.good) : null, pend: c.in >= 5 ? pc(c.end, c.in) : null };
  }
  const wide = p => (p.plow == null ? p.pin : p.plow) >= .45, bold = p => p.pup >= .35;
  const title = p => wide(p) ? bold(p) ? '일단 지르고 보는 사람' : '구경은 꼭 하는 사람' : bold(p) ? '기다렸다 한 번에 치는 사람' : '돌다리도 두드리는 사람';
  function say(p) {
    const L = [{ id: 'in', k: '들어간 판', v: `${p.n}판 중 ${p.in}판, ${P(p.pin)}`, t: p.pin >= .65 ? '웬만하면 들어가요. 처음 패가 안 좋으면 버려도 돼요' : p.pin >= .35 ? '들어갈 판과 버릴 판을 나눠서 쳐요' : '아주 고르고 골라서 들어가요' }];
    if (p.plow != null) L.push({ id: 'low', k: '보통보다 약한 패로 들어간 판', v: `${p.low}판 중 ${p.lowin}판, ${P(p.plow)}`, t: p.plow >= .45 ? '패가 약해도 궁금해서 따라가요' : p.plow >= .15 ? '가끔은 약한 패로도 들어가 봐요' : '약한 패는 미련 없이 버려요' });
    L.push({ id: 'up', k: '들어가서 레이즈한 번', v: `${p.act}번 중 ${p.up}번, ${P(p.pup)}`, t: p.pup >= .35 ? '들어가면 먼저 때리는 쪽이에요' : p.pup >= .15 ? '때릴 때와 따라갈 때를 섞어요' : '거의 따라가기만 해요. 좋은 패일 때는 먼저 쳐 봐요' });
    if (p.pbl != null) L.push({ id: 'bluff', k: '레이즈 중에 약한 패였던 번', v: `${p.up}번 중 ${p.upw}번, ${P(p.pbl)}`, t: p.pbl >= .35 ? '없는 패로도 자주 때려요. 친구들이 눈치챘을지도 몰라요' : p.pbl >= .1 ? '가끔 없는 패로 때려서 헷갈리게 해요' : '때리면 진짜예요. 친구들이 알면 다 도망가요' });
    if (p.pq != null) L.push({ id: 'quiet', k: '좋은 패인데 콜만 한 번', v: `${p.good}번 중 ${p.quiet}번, ${P(p.pq)}`, t: p.pq >= .6 ? '좋은 패가 와도 티를 안 내요' : '좋은 패가 오면 바로 티가 나요' });
    if (p.pend != null) L.push({ id: 'end', k: '들어가면 끝까지 간 판', v: `${p.in}판 중 ${p.end}판, ${P(p.pend)}`, t: p.pend >= .7 ? '한번 들어가면 끝을 봐요' : p.pend >= .4 ? '아니다 싶으면 중간에 내려놔요' : '들어갔다가도 금방 내려놔요' });
    return L;
  }

  /* ---------- 선수 스타일이라면 ----------
     기사 · 책에 나온 말을 본뜬 어림이에요. in 들어가는 선 · up 레이즈하는 선 (z). bl 없는 패로 때리는 조건
     뒤로 갈수록 남아 있는 상대의 패가 좋을 때가 많아서 선을 올려요 */
  const LATE = [0, .3, .5, .7, .7];
  const PRO = [
    { id: 'hong', nm: '홍진호', from: '많이 끼어들지 않고, 공격할 때는 확실하게 한다고 인터뷰에서 말했어요', in: .3, up: .55 },
    { id: 'lim', nm: '임요환', from: '포커 스타일을 직접 말한 기사는 못 찾았어요. 심리전을 좋아했다는 기사 한 줄로 어림했어요', in: .12, up: .75, bl: (z, st, opp) => st > 0 && opp <= 2 && z > -.7 },
    { id: 'neg', nm: '대니얼 네그라누', from: '작게 걸면서 많은 판에 들어가는 스몰볼로 알려져 있어요', in: -.12, up: .5, small: true },
    { id: 'hel', nm: '필 헬뮤스', from: '책에서 초보는 제일 좋은 패 열 가지만 치라고 했어요', in: .5, up: .62 },
    { id: 'bru', nm: '도일 브런슨', from: '계속 때려서 상대를 물러나게 하는 파워 포커로 알려져 있어요', in: .05, up: .28, bl: (z, st, opp) => st === 1 && opp <= 3 && z > -.4 },
  ];
  const ACT = ['다이', '콜', '레이즈'];
  function pro(eq, opp, st) {
    const z = zOf(eq, opp), late = LATE[Math.min(4, st)], few = opp <= 1 ? '한 명' : `${opp}명`;
    return PRO.map(p => {
      const a = z >= p.up + late ? 2 : z >= p.in + late ? 1 : p.bl && p.bl(z, st, opp) ? 3 : 0;
      const w = a === 3 ? `상대가 ${few}뿐이라 없는 패로 한번 흔들어요` : a === 2 ? p.small ? '좋은 패예요. 작게 올려서 붙잡아 둬요' : '이 정도면 먼저 때려요' : a === 1 ? p.small ? '싸게 볼 수 있으면 따라가 봐요' : '때리기에는 모자라서 따라만 가요' : st ? '여기까지예요. 내려놓아요' : '이 패로는 안 들어가요';
      return { id: p.id, nm: p.nm, from: p.from, a: a === 3 ? 2 : a, l: a === 2 && p.small ? '작게 레이즈' : ACT[a === 3 ? 2 : a], w };
    });
  }
  return { NEED, KEEP, ACT, PRO, zOf, count, clean, title, say, pro };
});
