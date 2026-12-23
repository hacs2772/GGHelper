/* GGHelper 고스톱 점수 계산 (피가 아닌 24장 + 피 장수)
   삼광 3 (비광이 끼면 2) · 사광 4 · 오광 15 · 고도리 5 · 열끗 5장부터 1점씩 · 띠 5장부터 1점씩 · 홍단 · 청단 · 초단 3 · 피 10장부터 1점씩
   1고 +1, 2고 +2, 3고부터 더하기에 두 배씩 (3고 ×2, 4고 ×4 ...). 흔들기 · 피박 · 광박 · 멍따(열끗 7장)는 두 배씩
   점수만 계산하고 돈은 계산하지 않아요. 브라우저 기능을 쓰지 않아요 */
(function (root) {
  const MONTHS = ['', '송학', '매조', '벚꽃', '흑싸리', '난초', '모란', '홍싸리', '공산', '국진', '단풍', '오동', '비'];
  // 순서는 photos/hw.jpg 그림 순서와 같아요 (12장씩 두 줄)
  const CARDS = [...[1, 3, 8, 11, 12].map(m => [m, '광']), ...[2, 4, 5, 6, 7, 8, 9, 10, 12].map(m => [m, '열끗']),
    ...[1, 2, 3].map(m => [m, '홍단']), ...[6, 9, 10].map(m => [m, '청단']), ...[4, 5, 7].map(m => [m, '초단']), [12, '비띠']];
  const BIRD = [2, 4, 8];
  function score({ on = [], pi = 0, go = 0, shake = 0, pibak = false, gwangbak = false }) {
    const h = [...on].map(i => CARDS[i]), n = t => h.filter(c => c[1] === t).length, list = [];
    const kw = n('광'), rain = h.some(c => c[1] === '광' && c[0] === 12), yk = n('열끗'), ti = n('홍단') + n('청단') + n('초단') + n('비띠');
    if (kw >= 3) list.push(kw === 5 ? ['오광', 15] : kw === 4 ? ['사광', 4] : rain ? ['비 삼광', 2] : ['삼광', 3]);
    if (h.filter(c => c[1] === '열끗' && BIRD.includes(c[0])).length === 3) list.push(['고도리', 5]);
    if (yk >= 5) list.push([`열끗 ${yk}장`, yk - 4]);
    for (const t of ['홍단', '청단', '초단']) if (n(t) === 3) list.push([t, 3]);
    if (ti >= 5) list.push([`띠 ${ti}장`, ti - 4]);
    if (pi >= 10) list.push([`피 ${pi}장`, pi - 9]);
    const base = list.reduce((a, x) => a + x[1], 0), can = { pibak: pi >= 10, gwangbak: kw >= 3 };
    if (!base) return { total: 0, base, list, times: [], can };
    const times = [];
    if (go > 2) times.push([`${go}고`, 2 ** (go - 2)]);
    if (shake) times.push([shake > 1 ? `흔들기 ${shake}번` : '흔들기', 2 ** shake]);
    if (pibak && can.pibak) times.push(['피박', 2]);
    if (gwangbak && can.gwangbak) times.push(['광박', 2]);
    if (yk >= 7) times.push(['멍따', 2]);
    return { total: times.reduce((a, x) => a * x[1], base + go), base, list, times, can };
  }
  // 한 장만 더 먹으면 점수가 오르는 카드: [카드 번호(-1 은 피), 오르는 점수, 이유] 많이 오르는 것부터
  function near(s) {
    const now = score(s), names = new Set(now.list.map(x => x[0])), L = [], on = s.on || [];
    const add = (i, r) => { const up = r.total - now.total; if (up > 0) L.push([i, up, r.list.filter(x => !names.has(x[0])).map(x => x[0]).join(', ')]); };
    CARDS.forEach((_, i) => { if (!on.includes(i)) add(i, score({ ...s, on: [...on, i] })); }); if ((s.pi || 0) < 30) add(-1, score({ ...s, pi: (s.pi || 0) + 1 }));
    return L.sort((a, b) => b[1] - a[1]);
  }
  const api = { MONTHS, CARDS, score, near };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.GGGostop = api;
})(typeof self !== 'undefined' ? self : this);
