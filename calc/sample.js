/* 예시 사람들 (메이플 · 롤)과 예시 회사들 (주식). 사람도 회사도 숫자도 지어낸 거예요. 열쇠가 없거나 먼저 구경하고 싶을 때만 보여 주고, 화면에 늘 "예시"라고 적어요
   기록만 지어내고, 통계는 진짜와 똑같이 calc/lol.js · calc/maple.js 가 세요 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./lol.js'), require('./maple.js'), require('./stock.js')); else root.SAMPLE = f(root.LOL, root.MAPLE, root.STOCK); })(typeof self !== 'undefined' ? self : this, function (LOL, MAPLE, STOCK) {
  const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = (r, o) => { const e = Object.entries(o); let x = r() * e.reduce((a, b) => a + b[1], 0); for (const [k, w] of e) if ((x -= w) < 0) return k; return e[0][0]; };
  const nor = (r, m, s) => m + s * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  const poi = (r, l) => { let k = 0, p = Math.exp(-l), x = r(), c = p; while (x > c && k < 40) { k++; p *= l / k; c += p; } return k; };
  const DAY = 864e5, HOUR = 36e5;

  const LP = [
    { nm: '졸린오리', seed: 5, play: .54, we: 1.25, at: 22.3, sd: 1.5, go: [.44, .73], tier: '골드 2', q: { '솔로랭크': 58, '일반': 14, '자유랭크': 10, '칼바람': 18 }, pos: { '미드': 74, '서포터': 13, '원딜': 7, '탑': 4, '정글': 2 }, wr: .512, ago: 2.6,
      ch: { '미드': { '아리': 46, '신드라': 22, '오리아나': 13, '빅토르': 9, '사일러스': 6, '요네': 4 }, '서포터': { '룰루': 60, '카르마': 40 }, '원딜': { '케이틀린': 70, '징크스': 30 }, '탑': { '가렌': 100 }, '정글': { '아무무': 100 } } },
    { nm: '새벽배송', seed: 23, play: .74, we: 1.1, at: 24.6, sd: 1.6, go: [.66, .74], tier: '플래티넘 4', q: { '솔로랭크': 80, '일반': 4, '자유랭크': 8, '칼바람': 8 }, pos: { '정글': 86, '탑': 9, '미드': 5 }, wr: .505, ago: 1.9,
      ch: { '정글': { '리 신': 24, '비에고': 20, '그레이브즈': 18, '자르반 4세': 14, '녹턴': 12, '카직스': 12 }, '탑': { '레넥톤': 100 }, '미드': { '요네': 100 } } },
    { nm: '감자튀김', seed: 41, play: .13, we: 5.2, at: 15.5, sd: 2.6, go: [.62, .55], tier: '실버 1', q: { '솔로랭크': 8, '일반': 44, '자유랭크': 22, '칼바람': 26 }, pos: { '서포터': 88, '원딜': 12 }, wr: .53, ago: 3.4,
      ch: { '서포터': { '유미': 38, '소라카': 26, '룰루': 16, '나미': 12, '쓰레쉬': 8 }, '원딜': { '애쉬': 100 } } },
  ];
  function lol(now = Date.now()) {
    const d0 = Math.floor((now + 9 * HOUR) / DAY) * DAY - 9 * HOUR - 729 * DAY; // 2년 전 그날 0시 (한국)
    return LP.map(p => {
      const r = rng(p.seed), recs = [], hrs = {};
      for (let d = 0; d < 728; d++) {
        const wd = new Date(d0 + d * DAY + 9 * HOUR).getUTCDay(), sea = 1 + .32 * Math.sin(d / 58 + p.seed) + .12 * Math.sin(d / 17); if (r() > p.play * sea * (wd % 6 ? 1 : p.we)) continue;
        let h = nor(r, p.at, p.sd), n = 0, go = true;
        while (go && n++ < 9) {
          const q = pick(r, p.q), aram = q === '칼바람', pos = aram ? '' : pick(r, p.pos), c = pick(r, p.ch[pos || pick(r, p.pos)]), w = r() < p.wr, sec = Math.round(60 * Math.max(15.4, aram ? nor(r, 18.5, 2.6) : nor(r, 28.4, 5.6))), sup = pos === '서포터', k = poi(r, (w ? 7.2 : 4.5) * (sup ? .35 : 1)), de = poi(r, w ? 4.1 : 6.6), a = poi(r, (w ? 8 : 5) * (sup ? 1.8 : 1));
          go = r() < p.go[w ? 0 : 1]; recs.push([Math.round(d0 + d * DAY + h * HOUR), sec, q, pos, c, w ? 1 : 0, k, de, a, Math.max(k + a, poi(r, w ? 27 : 17))]); hrs[c] = (hrs[c] || 0) + sec / 3600; h += sec / 3600 + .08 + r() * .1;
        }
      }
      // 숙련도: 많이 하는 챔피언은 2년보다 더 전부터 했던 것으로
      const L = Object.entries(hrs).sort((a, b) => b[1] - a[1]), mastery = Object.fromEntries(L.map(([c, h], i) => [c, Math.round(h * 1100 * (i < 4 ? p.ago : 1))])), s = LOL.stat(recs, { now, all: true, mastery, tier: p.tier });
      return { ...s, nm: p.nm, title: LOL.title(s), say: LOL.say(s), age: 27 };
    });
  }

  const G = (s, n, st, p) => ({ s, n, st, p });
  const MP = [
    { nm: '졸린오리', seed: 9, cls: '히어로', world: '스카니아', lv: 285, ex: 41.207, made: Date.UTC(2017, 6, 14), guild: '국밥단', cp: 18240, union: 8912, dojo: 71, pop: 64, rk: [48210, 11904, 1377], tr: { '카리스마': 100, '의지': 100, '통찰력': 78, '매력': 64, '감성': 52, '손재주': 31 }, play: .8, mh: 33600,
      gear: [G('무기', '제네시스 무기', 22, '유니크'), G('모자', '에테르넬', 18, '레전드리'), G('상의', '에테르넬', 17, '유니크'), G('하의', '에테르넬', 17, '유니크'), G('신발', '아케인셰이드', 22, '레전드리'), G('장갑', '아케인셰이드', 22, '레전드리'), G('망토', '아케인셰이드', 21, '유니크'), G('어깨장식', '아케인셰이드', 17, '에픽'), G('귀고리', '커맨더 포스 이어링', 22, '유니크'), G('펜던트', '도미네이터 펜던트', 17, '에픽'), G('벨트', '몽환의 벨트', 22, '유니크'), G('반지1', '가디언 엔젤 링', 21, '유니크')] },
    { nm: '감자튀김', seed: 31, cls: '비숍', world: '스카니아', lv: 279, ex: 12.88, made: Date.UTC(2020, 11, 24), guild: '국밥단', cp: 9120, union: 8240, dojo: 58, pop: 211, rk: [121400, 30022, 6120], tr: { '카리스마': 74, '의지': 66, '통찰력': 91, '매력': 100, '감성': 100, '손재주': 83 }, play: .32, mh: 27100,
      gear: [G('무기', '아케인셰이드', 17, '유니크'), G('모자', '앱솔랩스', 17, '유니크'), G('상의', '파프니르', 17, '에픽'), G('하의', '파프니르', 17, '에픽'), G('신발', '아케인셰이드', 18, '유니크'), G('장갑', '아케인셰이드', 18, '유니크'), G('망토', '아케인셰이드', 17, '에픽'), G('어깨장식', '앱솔랩스', 15, '에픽'), G('귀고리', '에스텔라 이어링', 17, '유니크'), G('펜던트', '도미네이터 펜던트', 15, '레어'), G('벨트', '타일런트 벨트', 10, '유니크'), G('반지1', '가디언 엔젤 링', 17, '에픽')] },
    { nm: '새벽배송', seed: 57, cls: '나이트로드', world: '루나', lv: 288, ex: 77.02, made: Date.UTC(2014, 1, 3), guild: '새벽반', cp: 42650, union: 10105, dojo: 84, pop: 19, rk: [21380, 4011, 902], tr: { '카리스마': 100, '의지': 100, '통찰력': 100, '매력': 100, '감성': 88, '손재주': 100 }, play: .9, mh: 41800,
      gear: [G('무기', '제네시스 무기', 22, '레전드리'), G('모자', '에테르넬', 22, '레전드리'), G('상의', '에테르넬', 21, '레전드리'), G('하의', '에테르넬', 21, '레전드리'), G('신발', '에테르넬', 21, '레전드리'), G('장갑', '에테르넬', 20, '레전드리'), G('망토', '에테르넬', 21, '유니크'), G('어깨장식', '에테르넬', 18, '유니크'), G('귀고리', '커맨더 포스 이어링', 22, '레전드리'), G('펜던트', '고통의 근원', 22, '레전드리'), G('벨트', '몽환의 벨트', 22, '레전드리'), G('반지1', '거대한 공포', 22, '유니크')] },
  ];
  function maple(now = Date.now()) {
    const end = Math.floor((now + 9 * HOUR) / DAY) * DAY - DAY, day0 = end - 89 * DAY;
    return MP.map(p => {
      const r = rng(p.seed), up = [], hunts = [];
      for (let i = 0; i < 90; i++) { const we = new Date(day0 + i * DAY).getUTCDay() % 6 === 0; up.push(r() < p.play * (p.play < .5 ? (we ? 2.7 : .45) : 1) ? +Math.exp(nor(r, we ? .35 : -.25, .55)).toFixed(3) : 0); }
      for (let i = 0; i < 14; i++) { const m = 30 + 10 * Math.floor(r() * 7); hunts.push({ t: end - (13 - i) * 2 * DAY, m, v: Math.round(p.mh * m / 60 * (1 + nor(r, 0, .09))) }); }
      // 오늘 경험치에서 거꾸로 빼서 날마다 값을 만들어요
      let x = p.lv * 100 + p.ex; const lv = [[Math.floor(x / 100), x % 100]]; for (let i = 89; i >= 0; i--) { x -= up[i]; lv.unshift([Math.floor(x / 100), x % 100]); }
      const { seed, play, mh, ...c } = p, s = MAPLE.stat({ ...c, rk: [['전체', p.rk[0]], [p.world, p.rk[1]], [p.cls, p.rk[2]]] }, lv, day0);
      return { ...s, hunts, title: MAPLE.title(s), say: MAPLE.say(s) };
    });
  }
  // 예시 회사 열둘, 두 해 값. 추천과 예전 성적은 진짜와 똑같이 calc/stock.js 가 세요
  async function stock() {
    const N = 420, CO = [['가나전자', 71200, 1], ['다라식품', 312000, 2], ['마바조선', 48500, 5], ['사아게임즈', 27300, 9], ['자차제약', 9840, 13], ['카타화학', 156500, 17], ['파하은행', 58900, 21], ['거너항공', 21450, 26], ['더러건설', 13700, 31], ['머버반도체', 187000, 34], ['서어화장품', 94300, 39], ['저처에너지', 36200, 45]].map(([nm, last, seed], k) => {
      const r = rng(seed * 4447), vol = .009 + r() * .016, p = new Float64Array(N), w = new Float64Array(N); let dr = 0, v = 1, hot = 0;
      for (let i = 0; i < N; i++) { if (i % 45 === 0) dr = nor(r, .0004, .0013); if (r() < .012 || nm === '더러건설' && i === N - 3) hot = 3; const x = nor(r, dr, vol) + (hot ? .012 : 0); v *= 1 + x; p[i] = v; w[i] = 9000 * Math.exp(nor(r, 0, .3)) * (hot ? 2.6 : 1); if (hot) hot--; }
      const u = last > 1e5 ? 500 : last > 2e4 ? 50 : 10, z = last / v; for (let i = 0; i < N; i++) p[i] = Math.round(p[i] * z / u) * u; return { c: 'EX' + String(k).padStart(4, '0'), nm, s: 0, e: N - 1, p, w, m: new Float64Array(N).fill(9000) };
    });
    const co = CO.map(x => ({ c: x.c, nm: x.nm, p: x.p[N - 1], r: x.p[N - 1] / x.p[N - 2] - 1, h: [...x.p.slice(-60)], ev: [] })), mine = (k, b, n, u, d) => ({ ...co[k], b, n, u, d, at: co[k].p });
    const rec = { state: 'ok', ...await STOCK.scan({ days: N, co: CO }), mkt: STOCK.market({ days: N, co: CO }) }, see = STOCK.today({ days: N, co: CO });
    const one = c => { const x = co.find(y => y.c === c), v = see.get(c); return { state: 'ok', ...x, see: v, past: { ...rec.flow[v.f], base: rec.base } }; };
    const news = nm => [[`${nm}, 석 달 실적 발표 앞두고 거래 늘어`, 3], [`${nm} 새 공장 내년에 문 연다`, 27], [`같은 업종 회사들 나란히 움직여, ${nm}도`, 75]].map(([t, h]) => ({ t, s: '예시 신문', at: Date.now() - h * HOUR }));
    const money = c => { const k = co.findIndex(y => y.c === c), r = rng(k * 77 + 5), s0 = 10 ** (11.6 + r() * 1.8), g = .94 + r() * .3, m = -.03 + r() * .16, last = new Date().getFullYear() - 1, d = .3 + r() * 2.2; return { state: 'ok', all: k % 3 !== 0, y: [3, 2, 1, 0].map(a => { const s = s0 * g ** (3 - a) * (.96 + r() * .08), o = s * (m + (r() - .5) * .05), e = s0 * .8; return { y: last - a, s, o, n: o * .76, d: e * d, e }; }) }; };
    return { co, one, news, money, rec, L: [mine(0, 64800, 25, 15, 5), mine(6, 61500, 40, 0, 10), mine(3, 25100, 60, 20, 0), { ...mine(9, 0, 0, 5, 5), at: 183500 }] };
  }
  return { lol, maple, stock };
});
