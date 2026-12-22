/* 시안용 예시 데이터. 사람도 숫자도 지어낸 거예요.
   항목은 진짜 API에 있는 것만 써요 (롤: match-v5 · champion-mastery-v4 · league-v4, 메이플: 캐릭터 · 장비 · 성향 · 랭킹).
   통계는 예시 기록에서 진짜로 계산해요. 나중에 기록만 서버에서 받은 것으로 바꾸면 돼요 */
const SIM = (() => {
  const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = (r, o) => { const e = Object.entries(o); let x = r() * e.reduce((a, b) => a + b[1], 0); for (const [k, w] of e) if ((x -= w) < 0) return k; return e[0][0]; };
  const nor = (r, m, s) => m + s * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r());
  const poi = (r, l) => { let k = 0, p = Math.exp(-l), x = r(), c = p; while (x > c && k < 40) { k++; p *= l / k; c += p; } return k; };
  const DAY = 864e5, D0 = Date.UTC(2024, 11, 22), DAYS = 730;
  const ymd = t => { const d = new Date(t); return `${d.getUTCFullYear()}.${d.getUTCMonth() + 1}.${d.getUTCDate()}`; };

  /* ---------- 롤 ---------- */
  const LP = [
    { nm: '졸린오리', title: '지고는 못 자는 미드', seed: 5, play: .54, we: 1.25, at: 22.3, sd: 1.5, go: [.44, .73], tier: '골드 2', q: { '솔로랭크': 58, '일반': 14, '자유랭크': 10, '칼바람': 18 }, pos: { '미드': 74, '서포터': 13, '원딜': 7, '탑': 4, '정글': 2 }, wr: .512,
      ch: { '미드': { '아리': 46, '신드라': 22, '오리아나': 13, '빅토르': 9, '사일러스': 6, '요네': 4 }, '서포터': { '룰루': 60, '카르마': 40 }, '원딜': { '케이틀린': 70, '징크스': 30 }, '탑': { '가렌': 100 }, '정글': { '아무무': 100 } } },
    { nm: '새벽배송', title: '새벽 세 시의 정글', seed: 23, play: .74, we: 1.1, at: 24.6, sd: 1.6, go: [.66, .74], tier: '플래티넘 4', q: { '솔로랭크': 80, '일반': 4, '자유랭크': 8, '칼바람': 8 }, pos: { '정글': 86, '탑': 9, '미드': 5 }, wr: .505,
      ch: { '정글': { '리 신': 24, '비에고': 20, '그레이브즈': 18, '자르반 4세': 14, '녹턴': 12, '카직스': 12 }, '탑': { '레넥톤': 100 }, '미드': { '요네': 100 } } },
    { nm: '감자튀김', title: '주말에만 나타나는 서포터', seed: 41, play: .13, we: 5.2, at: 15.5, sd: 2.6, go: [.62, .55], tier: '실버 1', q: { '솔로랭크': 8, '일반': 44, '자유랭크': 22, '칼바람': 26 }, pos: { '서포터': 88, '원딜': 12 }, wr: .53,
      ch: { '서포터': { '유미': 38, '소라카': 26, '룰루': 16, '나미': 12, '쓰레쉬': 8 }, '원딜': { '애쉬': 100 } } },
    { nm: '콩나물국밥', title: '점심에 칼바람 한 판', seed: 77, play: .33, we: .8, at: 12.4, sd: .9, go: [.22, .25], tier: '배치 안 함', q: { '칼바람': 92, '일반': 8 }, pos: { '탑': 60, '미드': 40 }, wr: .5,
      ch: { '탑': { '말파이트': 60, '티모': 40 }, '미드': { '럭스': 100 } } },
  ];
  function lol(p) {
    const r = rng(p.seed), M = [];
    for (let d = 0; d < DAYS; d++) {
      const wd = new Date(D0 + d * DAY).getUTCDay(), sea = 1 + .32 * Math.sin(d / 58 + p.seed) + .12 * Math.sin(d / 17);
      if (r() > p.play * sea * (wd === 0 || wd === 6 ? p.we : 1)) continue;
      let h = nor(r, p.at, p.sd), n = 0, go = true;
      while (go && n < 9) {
        const q = pick(r, p.q), aram = q === '칼바람', pos = aram ? '' : pick(r, p.pos), w = r() < p.wr, sec = Math.round(60 * Math.max(15.4, aram ? nor(r, 18.5, 2.6) : nor(r, 28.4, 5.6)));
        const sup = pos === '서포터', k = poi(r, (w ? 7.2 : 4.5) * (sup ? .35 : 1)), de = poi(r, w ? 4.1 : 6.6), a = poi(r, (w ? 8 : 5) * (sup ? 1.8 : 1));
        go = r() < p.go[w ? 0 : 1]; M.push({ d, h, q, pos, c: pick(r, p.ch[pos || pick(r, p.pos)]), w, sec, k, de, a, tk: Math.max(k + a, poi(r, w ? 27 : 17)), go }); n++;
        h += sec / 3600 + .08 + r() * .1;
      }
    }
    return M;
  }
  function lolStat(p) {
    const M = lol(p), sum = (f, L = M) => L.reduce((a, m) => a + f(m), 0), by = (f, L = M) => { const o = {}; for (const m of L) { const k = f(m), x = o[k] = o[k] || { n: 0, w: 0, sec: 0, k: 0, d: 0, a: 0 }; x.n++; x.w += m.w; x.sec += m.sec; x.k += m.k; x.d += m.de; x.a += m.a; } return Object.entries(o).map(([nm, v]) => ({ nm, ...v })).sort((a, b) => b.n - a.n); };
    const rift = M.filter(m => m.pos), sec = sum(m => m.sec), W = M.filter(m => m.w), L = M.filter(m => !m.w), ch = by(m => m.c);
    const hours = Array(24).fill(0), months = Array(25).fill(0), dd = {};
    for (const m of M) { hours[(Math.floor(m.h) + 24) % 24]++; const t = new Date(D0 + m.d * DAY); months[(t.getUTCFullYear() - 2024) * 12 + t.getUTCMonth() - 11] += m.sec; dd[m.d] = (dd[m.d] || 0) + m.sec; }
    const top = Object.entries(dd).sort((a, b) => b[1] - a[1])[0], hr = sec / 3600;
    return { ...p, n: M.length, sec, hr, wr: W.length / M.length, q: by(m => m.q), pos: by(m => m.pos, rift), rift: rift.length, ch, hours, months, days: Object.keys(dd).length, most: { sec: top[1], t: ymd(D0 + top[0] * DAY) },
      night: M.filter(m => { const h = m.h % 24; return h >= 22 || h < 5; }).length / M.length, top3: ch.slice(0, 3).reduce((a, c) => a + c.n, 0) / M.length, goL: L.filter(m => m.go).length / L.length, goW: W.filter(m => m.go).length / W.length,
      kp: sum(m => m.k + m.a, rift) / Math.max(1, sum(m => m.tk, rift)), old: [Math.round(hr * 1.9 / 100) * 100, Math.round(hr * 2.8 / 100) * 100] };
  }
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- 메이플 ---------- */
  const G = (s, n, st, p) => ({ s, n, st, p });
  const MP = [
    { nm: '졸린오리', title: '빠지는 날이 없는 사냥꾼', seed: 9, cls: '히어로', world: '스카니아', lv: 285, ex: 41.207, made: Date.UTC(2017, 6, 14), guild: '국밥단', cp: 18240, union: 8912, dojo: 71, pop: 64, rk: [48210, 11904, 1377], tr: { '카리스마': 100, '의지': 100, '통찰력': 78, '매력': 64, '감성': 52, '손재주': 31 }, play: .8, mh: 33600,
      gear: [G('무기', '제네시스 무기', 22, '유니크'), G('모자', '에테르넬', 18, '레전드리'), G('상의', '에테르넬', 17, '유니크'), G('하의', '에테르넬', 17, '유니크'), G('신발', '아케인셰이드', 22, '레전드리'), G('장갑', '아케인셰이드', 22, '레전드리'), G('망토', '아케인셰이드', 21, '유니크'), G('어깨장식', '아케인셰이드', 17, '에픽'), G('귀고리', '커맨더 포스 이어링', 22, '유니크'), G('펜던트', '도미네이터 펜던트', 17, '에픽'), G('벨트', '몽환의 벨트', 22, '유니크'), G('반지', '가디언 엔젤 링', 21, '유니크')] },
    { nm: '감자튀김', title: '주말에 몰아서 하는 법사', seed: 31, cls: '비숍', world: '스카니아', lv: 279, ex: 12.88, made: Date.UTC(2020, 11, 24), guild: '국밥단', cp: 9120, union: 8240, dojo: 58, pop: 211, rk: [121400, 30022, 6120], tr: { '카리스마': 74, '의지': 66, '통찰력': 91, '매력': 100, '감성': 100, '손재주': 83 }, play: .32, mh: 27100,
      gear: [G('무기', '아케인셰이드', 17, '유니크'), G('모자', '앱솔랩스', 17, '유니크'), G('상의', '파프니르', 17, '에픽'), G('하의', '파프니르', 17, '에픽'), G('신발', '아케인셰이드', 18, '유니크'), G('장갑', '아케인셰이드', 18, '유니크'), G('망토', '아케인셰이드', 17, '에픽'), G('어깨장식', '앱솔랩스', 15, '에픽'), G('귀고리', '에스텔라 이어링', 17, '유니크'), G('펜던트', '도미네이터 펜던트', 15, '레어'), G('벨트', '타일런트 벨트', 10, '유니크'), G('반지', '가디언 엔젤 링', 17, '에픽')] },
    { nm: '새벽배송', title: '장비부터 끝낸 사람', seed: 57, cls: '나이트로드', world: '루나', lv: 288, ex: 77.02, made: Date.UTC(2014, 1, 3), guild: '새벽반', cp: 42650, union: 10105, dojo: 84, pop: 19, rk: [21380, 4011, 902], tr: { '카리스마': 100, '의지': 100, '통찰력': 100, '매력': 100, '감성': 88, '손재주': 100 }, play: .9, mh: 41800,
      gear: [G('무기', '제네시스 무기', 22, '레전드리'), G('모자', '에테르넬', 22, '레전드리'), G('상의', '에테르넬', 21, '레전드리'), G('하의', '에테르넬', 21, '레전드리'), G('신발', '에테르넬', 21, '레전드리'), G('장갑', '에테르넬', 20, '레전드리'), G('망토', '에테르넬', 21, '유니크'), G('어깨장식', '에테르넬', 18, '유니크'), G('귀고리', '커맨더 포스 이어링', 22, '레전드리'), G('펜던트', '고통의 근원', 22, '레전드리'), G('벨트', '몽환의 벨트', 22, '레전드리'), G('반지', '거대한 공포', 22, '유니크')] },
  ];
  const PG = ['레어', '에픽', '유니크', '레전드리'];
  function mapleStat(p) {
    const r = rng(p.seed), gain = [], hunts = [], T1 = Date.UTC(2026, 11, 21);
    for (let i = 89; i >= 0; i--) { const t = T1 - i * DAY, wd = new Date(t).getUTCDay(), we = wd === 0 || wd === 6; gain.push({ t, v: r() < p.play * (p.play < .5 && we ? 2.7 : p.play < .5 ? .45 : 1) ? +(Math.exp(nor(r, we ? .35 : -.25, .55))).toFixed(2) : 0 }); }
    for (let i = 0; i < 14; i++) { const m = 30 + 10 * Math.floor(r() * 7); hunts.push({ t: T1 - (13 - i) * 2 * DAY, m, v: Math.round(p.mh * m / 60 * (1 + nor(r, 0, .09))) }); }
    const on = gain.filter(g => g.v); let run = 0, best = 0; for (const g of gain) { run = g.v ? run + 1 : 0; best = Math.max(best, run); }
    const tr = Object.entries(p.tr).sort((a, b) => b[1] - a[1]), weak = [...p.gear].sort((a, b) => PG.indexOf(a.p) - PG.indexOf(b.p) || a.st - b.st);
    return { ...p, gain, hunts, on: on.length, sum: on.reduce((a, g) => a + g.v, 0), best, tr, weak, stars: p.gear.reduce((a, g) => a + g.st, 0), leg: p.gear.filter(g => g.p === '레전드리').length, age: Math.round((Date.UTC(2026, 11, 22) - p.made) / DAY), madeT: ymd(p.made) };
  }
  return { lol: LP.map(lolStat), maple: MP.map(mapleStat), rng, nor, ymd, from: ymd(D0), to: ymd(D0 + (DAYS - 1) * DAY), DAYS, PG };
})();
if (typeof module !== 'undefined') module.exports = SIM;
