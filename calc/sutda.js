/* GGHelper 섯다 계산 엔진 (두 장 섯다)
   화투 20장: 1~10월 두 장씩. 카드 번호 id = (월-1)*2 + (특수 카드면 0, 피면 1)
   특수 카드: 1 · 3 · 8월은 광, 4 · 7 · 9월은 열끗 (2 · 5 · 6 · 10월은 섯다에서 구별이 필요 없어요)
   족보: 38광땡 > 13 · 18광땡 > 장땡 > 9땡 ... 1땡 > 알리 > 독사 > 구삥 > 장삥 > 장사 > 세륙 > 갑오 > 8끗 ... 1끗 > 망통
   특수: 암행어사(4열끗+7열끗)는 13 · 18광땡을 잡고, 땡잡이(3광+7열끗)는 1~9땡을 잡아요.
         구사(4+9)는 나머지 가장 센 패가 알리 이하면, 멍텅구리구사(4열끗+9열끗)는 장땡 이하면 다시 쳐요.
   브라우저 기능을 쓰지 않아요 (scripts/check.mjs 가 node로 불러 검사해요) */
(function (root) {
  const month = id => (id >> 1) + 1;
  const special = id => (id & 1) === 0;
  const TAG = m => (m === 1 || m === 3 || m === 8 ? '광' : m === 4 || m === 7 || m === 9 ? '열끗' : '');
  const tagOf = id => (special(id) ? TAG(month(id)) : '');
  const label = id => month(id) + (tagOf(id) ? ' ' + tagOf(id) : '');
  const MID = { '1,2': [700, '알리'], '1,4': [690, '독사'], '1,9': [680, '구삥'], '1,10': [670, '장삥'], '4,10': [660, '장사'], '4,6': [650, '세륙'] };

  // s: 비교 점수 (클수록 셈), name: 이름, f: 특수 (am 암행어사, tj 땡잡이, gs 구사, mg 멍텅구리구사)
  function hand(a, b) {
    const ma = month(a), mb = month(b), sa = special(a), sb = special(b), lo = Math.min(ma, mb), hi = Math.max(ma, mb);
    const gw = m => m === 1 || m === 3 || m === 8;
    if (sa && sb && gw(ma) && gw(mb)) return lo === 3 && hi === 8 ? { s: 1000, name: '38광땡' } : { s: 900, name: `${lo}${hi}광땡` };
    if (ma === mb) return { s: 800 + ma, name: ma === 10 ? '장땡' : `${ma}땡` };
    let f = '';
    if (lo === 4 && hi === 7 && sa && sb) f = 'am';
    else if (lo === 3 && hi === 7 && sa && sb) f = 'tj';
    else if (lo === 4 && hi === 9) f = sa && sb ? 'mg' : 'gs';
    const m = MID[lo + ',' + hi];
    if (m) return { s: m[0], name: m[1], f };
    const k = (ma + mb) % 10;
    const base = k === 9 ? '갑오' : k === 0 ? '망통' : `${k}끗`;
    const name = f === 'am' ? '암행어사' : f === 'tj' ? '땡잡이' : f === 'mg' ? '멍텅구리구사' : f === 'gs' ? '구사' : base;
    return { s: 500 + k, name, f, base };
  }

  // 판 결과: H[0]이 나. 'w' 이김 · 't' 비김(나눠 갖거나 다시 침) · 'l' 짐
  function result(H) {
    for (let i = 0; i < H.length; i++) {
      const f = H[i].f;
      if (f !== 'gs' && f !== 'mg') continue;
      let top = 0; for (let j = 0; j < H.length; j++) if (j !== i && H[j].s > top) top = H[j].s;
      if ((f === 'gs' && top <= 700) || (f === 'mg' && top <= 810)) return 't';
    }
    let top = 0; for (const h of H) if (h.s > top) top = h.s;
    let win = [];
    if (top === 900) win = H.map((h, i) => (h.f === 'am' ? i : -1)).filter(i => i >= 0);
    else if (top >= 801 && top <= 809) win = H.map((h, i) => (h.f === 'tj' ? i : -1)).filter(i => i >= 0);
    if (!win.length) win = H.map((h, i) => (h.s === top ? i : -1)).filter(i => i >= 0);
    return win.includes(0) ? (win.length === 1 ? 'w' : 't') : 'l';
  }

  let seed = (Date.now() ^ 0x2545f491) >>> 0 || 9;
  const rnd = n => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) % n; };

  // 몬테카를로: 남은 카드에서 상대 패를 나눠 n판. fix: 살아 있는 상대 중 카드가 보인 사람 [[a,b],...], 모르는 칸 -1
  function odds(hole, opp, dead, fix, n) {
    const used = new Set([...hole, ...(dead || []), ...((fix || []).flat().filter(c => c >= 0))]), deck = [];
    for (let c = 0; c < 20; c++) if (!used.has(c)) deck.push(c);
    const me = hand(hole[0], hole[1]), H = new Array(opp + 1);
    let w = 0, t = 0, l = 0;
    for (let k = 0; k < n; k++) {
      let L = deck.length; const draw = () => { const j = rnd(L), c = deck[j]; deck[j] = deck[--L]; deck[L] = c; return c; };
      H[0] = me;
      for (let p = 0; p < opp; p++) {
        const f = fix && fix[p];
        const a = f && f[0] >= 0 ? f[0] : draw(), b = f && f[1] >= 0 ? f[1] : draw();
        H[p + 1] = hand(a, b);
      }
      const r = result(H);
      if (r === 'w') w++; else if (r === 't') t++; else l++;
    }
    return { w: w / n, t: t / n, l: l / n, me };
  }

  // 한 명과 붙었을 때 나를 이기는 · 비기는 패를 남은 카드 조합 전부로 세요
  function beaters(hole, dead) {
    const used = new Set([...hole, ...(dead || [])]), deck = [];
    for (let c = 0; c < 20; c++) if (!used.has(c)) deck.push(c);
    const me = hand(hole[0], hole[1]), g = {};
    let total = 0, beat = 0, tie = 0;
    for (let i = 0; i < deck.length; i++) for (let j = i + 1; j < deck.length; j++) {
      const o = hand(deck[i], deck[j]), r = result([me, o]); total++;
      if (r === 'l') { beat++; const x = g[o.name] || (g[o.name] = { name: o.name, s: o.s, n: 0, ex: [deck[i], deck[j]] }); x.n++; }
      else if (r === 't') tie++;
    }
    return { me, total, beat, tie, groups: Object.values(g).sort((a, b) => b.s - a.s) };
  }

  const RANKS = [
    ['38광땡', '3광 + 8광', '가장 센 패'], ['13 · 18광땡', '1광 + 3광, 1광 + 8광', '암행어사에게 잡혀요'], ['장땡', '10 + 10', ''],
    ['9땡 ~ 1땡', '같은 월 두 장', '숫자가 클수록 셈, 땡잡이에게 잡혀요'], ['알리', '1 + 2', ''], ['독사', '1 + 4', ''], ['구삥', '1 + 9', ''],
    ['장삥', '1 + 10', ''], ['장사', '4 + 10', ''], ['세륙', '4 + 6', ''], ['갑오 (9끗)', '두 장 합의 끝자리가 9', ''],
    ['8끗 ~ 1끗', '두 장 합의 끝자리', ''], ['망통 (0끗)', '끝자리가 0', '가장 약한 패'],
  ];
  const SPECIAL = [
    ['암행어사', '4열끗 + 7열끗', '13 · 18광땡을 잡아요. 아니면 1끗'], ['땡잡이', '3광 + 7열끗', '1땡~9땡을 잡아요. 아니면 망통'],
    ['구사', '4 + 9', '나머지 가장 센 패가 알리 이하면 다시 쳐요. 아니면 3끗'], ['멍텅구리구사', '4열끗 + 9열끗', '나머지 가장 센 패가 장땡 이하면 다시 쳐요. 아니면 3끗'],
  ];

  const api = { month, special, tagOf, label, hand, result, odds, beaters, RANKS, SPECIAL };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.GGSutda = api;
})(typeof self !== 'undefined' ? self : this);
