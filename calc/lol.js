/* 롤 기록 → 숫자와 성향. 서버(진짜 기록)와 앱(예시)이 같이 써요. 브라우저 기능 없음
   판 하나 = [시작한 때(ms), 몇 초, 종류, 자리, 챔피언, 이겼나, 킬, 데스, 도움, 우리 팀 킬] */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.LOL = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const DAY = 864e5, KST = 9 * 36e5, SOON = 30 * 6e4; // 끝나고 30분 안에 시작하면 "바로 한 판 더"
  const kst = t => new Date(t + KST), sum = (L, f) => L.reduce((a, x) => a + f(x), 0), rate = (L, f) => L.length ? L.filter(f).length / L.length : null;
  const POS = { TOP: '탑', JUNGLE: '정글', MIDDLE: '미드', BOTTOM: '원딜', UTILITY: '서포터' };
  const QUEUE = { 420: '솔로랭크', 440: '자유랭크', 400: '일반', 430: '일반', 480: '일반', 490: '일반', 700: '격전', 1700: '아레나', 1710: '아레나', 830: 'AI 상대', 840: 'AI 상대', 850: 'AI 상대', 870: 'AI 상대', 880: 'AI 상대', 890: 'AI 상대' };
  const queue = (id, map) => map === 12 ? '칼바람' : QUEUE[id] || '그 밖의 게임';
  const TIER = { IRON: '아이언', BRONZE: '브론즈', SILVER: '실버', GOLD: '골드', PLATINUM: '플래티넘', EMERALD: '에메랄드', DIAMOND: '다이아몬드', MASTER: '마스터', GRANDMASTER: '그랜드마스터', CHALLENGER: '챌린저' };
  const tier = (t, r) => !TIER[t] ? '' : TIER[t] + (/MASTER|CHALLENGER/.test(t) ? '' : ' ' + ({ I: 1, II: 2, III: 3, IV: 4 }[r] || ''));

  // 시작부터 지금까지 어림: 이 사람이 한 시간에 숙련도를 얼마나 받는지 재서, 모은 숙련도 전체를 나눠요.
  // 예전에도 했던 챔피언은 시간에 비해 점수가 많으니, 점수가 가장 적은 셋(최근에 시작한 챔피언)으로 재요. 적게 잡힐 수는 있어도 부풀지 않아요
  function life(ch, mastery, hr) {
    const L = ch.filter(c => c.n >= 8 && mastery[c.nm] > 0).map(c => ({ p: mastery[c.nm], h: c.sec / 3600 })).sort((a, b) => a.p / a.h - b.p / b.h).slice(0, 3);
    if (L.length < 3) return 0;
    const h = sum(Object.values(mastery), v => v) / (sum(L, x => x.p) / sum(L, x => x.h));
    return h < hr * 1.05 ? 0 : h < 1000 ? Math.round(h / 10) * 10 : Math.round(h / 100) * 100;
  }

  /* recs 판들 · o { now, all: 2년치를 다 읽었는지, mastery: {챔피언: 점수}, tier } */
  function stat(recs, o) {
    const M = [...recs].sort((a, b) => a[0] - b[0]).map(r => ({ t: r[0], sec: r[1], q: r[2], pos: r[3], c: r[4], w: !!r[5], k: r[6], d: r[7], a: r[8], tk: r[9] })), n = M.length;
    if (!n) return null;
    const by = (key, L) => { const m = {}; for (const x of L) { const e = m[x[key]] = m[x[key]] || { n: 0, w: 0, sec: 0, k: 0, d: 0, a: 0 }; e.n++; e.w += x.w; e.sec += x.sec; e.k += x.k; e.d += x.d; e.a += x.a; } return Object.entries(m).map(([nm, v]) => ({ ...v, nm })).sort((a, b) => b.n - a.n || b.sec - a.sec); };
    const from = o.all ? o.now - 730 * DAY : M[0].t, span = Math.max(1, Math.ceil((o.now - from) / DAY));
    M.forEach((m, i) => { const e = m.t + m.sec * 1000, x = M[i + 1]; m.go = x ? x.t - e < SOON : o.now - e < SOON ? null : false; });
    const rift = M.filter(m => m.pos), sec = sum(M, m => m.sec), hr = sec / 3600, ch = by('c', M), W = M.filter(m => m.w && m.go !== null), L = M.filter(m => !m.w && m.go !== null);
    const hours = Array(24).fill(0), day = {}, f = kst(from), z = kst(o.now), m0 = f.getUTCFullYear() * 12 + f.getUTCMonth(), months = Array(z.getUTCFullYear() * 12 + z.getUTCMonth() - m0 + 1).fill(0);
    for (const m of M) { const d = kst(m.t); hours[d.getUTCHours()]++; const i = d.getUTCFullYear() * 12 + d.getUTCMonth() - m0; if (i >= 0) months[i] += m.sec; const k = Math.floor((m.t + KST) / DAY); day[k] = (day[k] || 0) + m.sec; }
    const top = Object.entries(day).sort((a, b) => b[1] - a[1])[0], tk = sum(rift, m => m.tk);
    return {
      n, sec, hr, wr: rate(M, m => m.w), all: !!o.all, from, to: o.now, span, days: Object.keys(day).length, tier: o.tier || '배치 안 함',
      q: by('q', M), pos: by('pos', rift), rift: rift.length, ch: ch.slice(0, 10), kinds: ch.length, hours, months, m0, most: { t: top[0] * DAY, sec: top[1] },
      night: rate(M, m => { const h = kst(m.t).getUTCHours(); return h >= 22 || h < 5; }), we: rate(M, m => kst(m.t).getUTCDay() % 6 === 0), top3: sum(ch.slice(0, 3), c => c.n) / n,
      goL: rate(L, m => m.go), goW: rate(W, m => m.go), nL: L.length, nW: W.length, kp: tk > 50 ? sum(rift, m => m.k + m.a) / tk : null, old: o.all && o.mastery ? life(ch, o.mastery, hr) : 0,
    };
  }

  /* 성향: 근거 숫자(v, k)는 늘 여기서 세고, 말(t)과 제목만 AI가 바꿀 수 있어요. AI가 없으면 아래 말을 그대로 써요 */
  const pc = v => Math.round(v * 100), n0 = v => Math.round(v).toLocaleString('ko-KR');
  function say(p) {
    const L = [], a = pc(p.goL), b = pc(p.goW), n = pc(p.night), t = pc(p.top3), k = pc(p.kp);
    if (p.nL >= 10 && p.nW >= 10) L.push({ id: 'again', v: a + '%', k: '지고 나서 바로 한 판 더', t: a - b > 8 ? `이겼을 때는 ${b}%예요. 진 채로는 못 끄는 편이에요.` : b - a > 8 ? `이겼을 때는 ${b}%예요. 지면 깔끔하게 끄는 편이에요.` : `이겼을 때는 ${b}%예요. 이기든 지든 비슷해요.` });
    L.push({ id: 'night', v: n + '%', k: '밤 10시 넘어서 시작한 판', t: n > 80 ? '남들 잘 때가 제일 바빠요.' : n > 45 ? '할 일을 다 끝내고 나서야 켜는 편이에요.' : n > 20 ? '밤에도 가끔 켜지만 주로 그 전에 해요.' : '밤에는 거의 안 해요. 잠은 지켜요.' });
    L.push({ id: 'champ', v: t + '%', k: '많이 하는 챔피언 셋으로 한 판', t: t > 55 ? `손에 익은 것만 골라요. ${p.ch[0].nm} 한 챔피언만 ${n0(p.ch[0].n)}판이에요.` : `골고루 하는 편이에요. 제일 많이 한 ${p.ch[0].nm}도 ${n0(p.ch[0].n)}판이에요.` });
    if (p.kp != null) L.push({ id: 'team', v: k + '%', k: '우리 팀 킬에 같이 있던 비율', t: k > 57 ? '싸움이 나면 자리를 비우지 않아요.' : k > 45 ? '싸움과 자기 할 일을 반반씩 챙겨요.' : '싸움보다 자기 할 일을 먼저 챙겨요.' });
    return L;
  }
  function title(p) {
    const aram = (p.q.find(q => q.nm === '칼바람') || { n: 0 }).n / p.n, pos = p.pos[0] ? p.pos[0].nm : '소환사', tilt = p.nL >= 10 && p.nW >= 10 ? p.goL - p.goW : 0;
    return aram > .6 ? (p.night > .5 ? '밤마다 칼바람 한 판' : '칼바람만 찾는 사람') : p.we > .6 ? `주말에만 나타나는 ${pos}` : p.night > .75 ? `밤에만 켜지는 ${pos}` : tilt > .12 ? `지고는 못 자는 ${pos}` : p.top3 > .6 ? `한 우물만 파는 ${pos}` : tilt < -.12 ? `지면 깔끔하게 끄는 ${pos}` : `골고루 하는 ${pos}`;
  }
  return { stat, say, title, queue, tier, POS, SOON };
});
