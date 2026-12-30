/* 메이플 할 일 · 주간 보스 · 이벤트: 언제 새로 열리는지, 보스 결정석 값, 끝나는 날. 브라우저 기능 없음
   숫자는 모두 넥슨 공식 홈페이지에서 옮겼어요. 값이 바뀌면 여기만 고쳐요
   새로 열리는 때 · 한 주 90개: maplestory.nexon.com/Guide/N23GameInformation/Articles/458, /News/Update/816
   결정석 값: /News/Update/786 → 806 → 813 · 들어가는 레벨: /Guide/N23GameInformation/Articles/459 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.MDO = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const DAY = 864e5, KST = 9 * 36e5;
  // 한국 시간으로 몇 번째 날 · 주 · 달인지. 1970년 1월 1일이 목요일이라서 7로 나누면 목요일에 바뀌어요
  const at = (p, t) => { const d = Math.floor((t + KST) / DAY); if (p === 'd') return d; if (p === 'w') return Math.floor(d / 7); const x = new Date(t + KST); return x.getUTCFullYear() * 12 + x.getUTCMonth(); };
  const start = (p, n) => p === 'd' ? n * DAY - KST : p === 'w' ? n * 7 * DAY - KST : Date.UTC(Math.floor(n / 12), n % 12, 1) - KST;
  const left = (p, t) => start(p, at(p, t) + 1) - t; // 새로 열릴 때까지 (ms)
  const span = ms => { const m = Math.max(1, Math.ceil(ms / 6e4)), h = Math.floor(m / 60), d = Math.floor(h / 24); return d >= 2 ? `${d}일` : d ? `하루 ${h - 24 ? h - 24 + '시간' : ''}`.trim() : h ? `${h}시간${m % 60 ? ` ${m % 60}분` : ''}` : `${m}분`; };

  // p 언제마다 · lv 몇 레벨부터 · all 캐릭터가 여럿이어도 한 번만 · max 몇 번까지 (레벨에 따라 열리는 것은 레벨 목록)
  const T = [
    { id: 'arc', p: 'd', lv: 200, nm: '아케인리버 일일 퀘스트', s: '100마리씩 잡고 심볼 받기' },
    { id: 'gran', p: 'd', lv: 260, nm: '그란디스 일일 퀘스트', s: '100마리씩 잡고 심볼 받기' },
    { id: 'park', p: 'd', lv: 105, nm: '몬스터파크', s: '하루 2번은 공짜', max: 2 },
    { id: 'gift', p: 'd', lv: 33, nm: '데일리 기프트', s: '몬스터 300마리 잡고 받기', all: 1 },
    { id: 'arcw', p: 'w', nm: '아케인리버 주간 컨텐츠', s: '심볼을 많이 줘요', max: [200, 210, 220, 225, 230, 235] },
    { id: 'epic', p: 'w', nm: '에픽 던전', s: '던전마다 한 번. 캐릭터 셋까지', max: [260, 270, 280, 290] },
    { id: 'dojo', p: 'w', lv: 105, nm: '무릉도장', s: '수요일 밤 11시까지' },
    { id: 'union', p: 'w', lv: 60, nm: '유니온 주간 퀘스트', s: '아티팩트 미션도 같이', all: 1 },
    { id: 'flag', p: 'w', lv: 105, nm: '길드 지하 수로', s: '길드가 있으면', all: 1 },
    { id: 'champ', p: 'm', lv: 200, nm: '챔피언 레이드', s: '매달 1일에 새로 열려요', all: 1 },
  ];
  const max = (t, lv) => Array.isArray(t.max) ? t.max.filter(x => lv >= x).length : lv >= t.lv ? t.max || 1 : 0; // 0이면 아직 못 해요
  // 적어 둔 것 [언제, 몇 번] → 이번에 몇 번 했는지
  const done = (rec, p, t) => rec && rec[0] === at(p, t) ? rec[1] : 0;

  // 보스: 난이도마다 결정석 값(만 메소, 혼자 잡았을 때). 0은 공식 글에서 못 찾은 값이라 직접 적게 해요
  const B = [
    ['zakum', '자쿰', 90, { 카오스: 404 }], ['banban', '반반', 180, { 카오스: 407 }], ['queen', '블러디퀸', 180, { 카오스: 407 }], ['pierre', '피에르', 180, { 카오스: 408 }], ['magnus', '매그너스', 175, { 하드: 428 }], ['vellum', '벨룸', 180, { 카오스: 464 }], ['papul', '파풀라투스', 135, { 카오스: 655 }],
    ['suu', '스우', 190, { 노멀: 835, 하드: 4890, 익스트림: 54500 }], ['demian', '데미안', 190, { 노멀: 875, 하드: 4640 }], ['slime', '가디언 엔젤 슬라임', 190, { 노멀: 1270, 카오스: 7130 }], ['lucid', '루시드', 220, { 이지: 1490, 노멀: 1780, 하드: 5970 }], ['will', '윌', 235, { 이지: 1610, 노멀: 2050, 하드: 7320 }],
    ['dusk', '더스크', 245, { 노멀: 2200, 카오스: 6630 }], ['hilla', '진 힐라', 250, { 노멀: 6760, 하드: 10000 }], ['dunkel', '듄켈', 255, { 노멀: 2370, 하드: 8960 }], ['seren', '선택받은 세렌', 260, { 노멀: 16700, 하드: 30200, 익스트림: 184000 }], ['kalos', '감시자 칼로스', 265, { 이지: 23800, 노멀: 47900, 카오스: 123000, 익스트림: 410400 }],
    ['adver', '최초의 대적자', 270, { 이지: 26100, 노멀: 53200, 하드: 139000, 익스트림: 471200 }], ['kaling', '카링', 275, { 이지: 32000, 노멀: 59300, 하드: 156000, 익스트림: 538700 }], ['bellona', '벨로나', 280, { 이지: 39600, 노멀: 82400, 하드: 0 }], ['star', '찬란한 흉성', 280, { 노멀: 57600, 하드: 267800 }],
    ['limbo', '림보', 285, { 노멀: 99500, 하드: 238500, 익스트림: 0 }], ['baldrix', '발드릭스', 290, { 노멀: 132000, 하드: 307800, 익스트림: 0 }], ['jupiter', '유피테르', 295, { 노멀: 156000, 하드: 484500 }], ['black', '검은 마법사', 255, { 하드: 46500, 익스트림: 568000 }, 'm'],
  ].map(([id, nm, lv, V, p = 'w']) => ({ id, nm, lv, V, D: Object.keys(V), p })), by = Object.fromEntries(B.map(b => [b.id, b]));
  const CAP = 12, WORLD = 90; // 한 캐릭터가 한 주에 잡는 주간 보스 · 메이플 ID 하나가 한 주에 파는 결정석

  /* 한 캐릭터가 고른 보스 { id: { d 난이도, n 몇 명이서, at 잡은 때(주나 달 번호) } } · own 직접 적은 값 { 'id:난이도': 만 메소 }
     → 비싼 순서 줄. v 나눠 받는 메소, cut 주간 12마리를 넘어서 못 파는 것 */
  function boss(P, own, t) {
    const L = Object.entries(P || {}).filter(([id, x]) => by[id] && x && by[id].D.includes(x.d)).map(([id, x]) => { const b = by[id], full = own && own[id + ':' + x.d] || b.V[x.d], n = Math.max(1, x.n || 1); return { id, b, d: x.d, n, full, v: Math.floor(full * 1e4 / n), ok: x.at === at(b.p, t), p: b.p }; }).sort((a, b) => b.v - a.v);
    let k = 0; for (const x of L) if (x.p === 'w') x.cut = ++k > CAP; return L;
  }
  // 모든 캐릭터 합: 이번 주에 벌 수 있는 것 · 이미 번 것. 결정석은 한 주에 90개까지라 비싼 것부터 세요
  function total(LL) {
    const A = LL.flatMap(L => L.filter(x => !x.cut)).sort((a, b) => b.v - a.v), sum = L => L.reduce((a, x) => a + x.v, 0), W = A.filter(x => x.p === 'w'), M = A.filter(x => x.p === 'm'), K = A.slice(0, WORLD), G = K.filter(x => x.ok);
    return { all: sum(K), got: sum(G), n: K.length, k: G.length, w: W.length, m: M.length, over: Math.max(0, A.length - WORLD) };
  }

  /* 이벤트 끝나는 날 (홈페이지에서 2026년 12월 30일에 옮겨 적음). 서버에 넥슨 열쇠가 있으면 새 목록으로 바뀌어요 */
  const EV = { at: Date.UTC(2026, 11, 30) - KST, L: [
    ['크리스마스를 기다리며', 20261230], ['윈터 카운트다운', 20261230], ['뉴네임 옥션', 20270113], ['D.Va의 긴급 구조 신호', 20270120], ['닉네임 · 뷰티 익스프레스', 20270120], ['골드리치의 비밀금고', 20270120], ['PC방 이벤트', 20270121], ['챌린저스 길드 아레나', 20270214],
    ['화이트 아르크스 출석', 20270217], ['사막의 함박눈 접속 보상', 20270217], ['스노우 러시', 20270217], ['이벤트 샵', 20270217], ['D.Va MEKA 출격', 20270217],
    ['시즌 보스 힐데', 20270317], ['아이템 버닝 PLUS', 20270317], ['하이퍼 버닝 MAX', 20270317], ['버닝 BEYOND MAX', 20270317], ['HEXA 버닝', 20270317], ['챌린저스 패스', 20270317], ['워밍업 챌린지', 20270317], ['챌린저스 월드 시즌5', 20270318], ['VIP 사우나', 20270616]] };
  const dday = (ymd, t) => { const y = Math.floor(ymd / 1e4), m = Math.floor(ymd / 100) % 100, d = ymd % 100; return Math.round(Date.UTC(y, m - 1, d) / DAY) - at('d', t); };
  const events = (L, t) => L.map(([nm, e, u]) => ({ nm, e, u, d: dday(e, t) })).filter(x => x.d >= 0).sort((a, b) => a.d - b.d);
  const when = d => d === 0 ? '오늘 끝나요' : d === 1 ? '내일 끝나요' : `${d}일 남았어요`;
  return { at, start, left, span, T, max, done, B, by, boss, total, CAP, WORLD, EV, events, dday, when };
});
