/* 주식 장이 언제 열고 닫는지, 언제 쉬는지. 브라우저 기능 없음. 시각은 모두 밀리초, 말은 한국 시각으로 해요
   한국: 거래소의 연말 · 새해 안내(12월 31일 쉼, 1월 4일은 10시에 엶)와 2027년 달력 공휴일. 거래소가 2027년 목록을 따로 내면 KR 을 맞춰 봐요
   미국: 뉴욕증권거래소가 낸 2027년 목록. 해마다 12월에 KR · US · LAST 를 새 해 것으로 늘려요 */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.MKT = f(); })(typeof self !== 'undefined' ? self : this, function () {
  const KR = { 20261231: '한 해 마지막 날', 20270101: '새해 첫날', 20270208: '설날 대체공휴일', 20270209: '설날 대체공휴일', 20270301: '삼일절', 20270503: '노동절 대체공휴일', 20270505: '어린이날', 20270513: '부처님오신날', 20270719: '제헌절 대체공휴일', 20270816: '광복절 대체공휴일', 20270914: '추석 연휴', 20270915: '추석', 20270916: '추석 연휴', 20271004: '개천절 대체공휴일', 20271011: '한글날 대체공휴일', 20271227: '성탄절 대체공휴일', 20271231: '한 해 마지막 날' };
  const US = { 20270101: '새해 첫날', 20270118: '마틴 루터 킹의 날', 20270215: '대통령의 날', 20270326: '성금요일', 20270531: '현충일', 20270618: '노예 해방의 날', 20270705: '독립기념일', 20270906: '노동절', 20271125: '추수감사절', 20271224: '성탄절' };
  const LATE = { 20270104: 600 }, HALF = { 20271126: 780 }, LAST = 20271231, H = 36e5, DAY = 864e5, WD = '일월화수목금토';
  const num = t => { const d = new Date(t); return d.getUTCFullYear() * 1e4 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); }, utc = d => Date.UTC(Math.floor(d / 1e4), Math.floor(d / 100) % 100 - 1, d % 100), dow = d => new Date(utc(d)).getUTCDay();
  // 미국 서머타임: 3월 둘째 일요일부터 11월 첫째 일요일 앞날까지
  const nth = (y, m, k) => { const a = y * 1e4 + m * 100 + 1; return a + (7 - dow(a)) % 7 + (k - 1) * 7; }, summer = d => { const y = Math.floor(d / 1e4); return d >= nth(y, 3, 2) && d < nth(y, 11, 1); };
  const off = (k, d) => (k === 'us' ? US : KR)[d] || ([0, 6].includes(dow(d)) ? '주말' : '');
  // 그 나라 날짜 d 에 여는 때와 닫는 때. 쉬면 null
  function day(k, d) { if (off(k, d)) return null; const z = utc(d) - (k === 'us' ? (summer(d) ? -4 : -5) : 9) * H; return k === 'us' ? [z + 9.5 * H, z + (HALF[d] || 960) * 6e4] : [z + (LATE[d] || 540) * 6e4, z + 15.5 * H]; }
  // 지금 어떤지: { open, at 다음에 바뀌는 때, off 오늘 쉬는 까닭, done 오늘은 끝났는지 }. 아는 달력이 끝나면 null
  function state(k, t) {
    const now = num(t + (k === 'us' ? (summer(num(t - 5 * H)) ? -4 : -5) : 9) * H); if (now > LAST) return null; const T = day(k, now);
    if (T && t >= T[0] && t < T[1]) return { open: true, at: T[1], off: '', done: false };
    for (let i = 0, d = now; i < 15; i++, d = num(utc(d) + DAY)) { if (d > LAST) return null; const x = day(k, d); if (x && x[0] > t) return { open: false, at: x[0], off: off(k, now), done: !!T && t >= T[1] }; }
    return null;
  }
  const clock = t => { const d = new Date(t + 9 * H), h = d.getUTCHours(), m = d.getUTCMinutes(); return `${h < 5 ? '새벽' : h < 12 ? '아침' : h < 18 ? '낮' : '밤'} ${h % 12 || 12}시${m ? ` ${m}분` : ''}`; };
  const when = (t, now) => { const a = num(t + 9 * H), n = Math.round((utc(a) - utc(num(now + 9 * H))) / DAY); return `${n === 0 ? '오늘' : n === 1 ? '내일' : `${Math.floor(a / 100) % 100}월 ${a % 100}일 ${WD[dow(a)]}요일`} ${clock(t)}`; };
  // 화면에 쓸 말 두 줄 [큰 글, 작은 글]
  function say(k, t) { const s = state(k, t); if (!s) return null; return s.open ? ['열려 있어요', `${when(s.at, t)}에 닫아요`] : [num(s.at + 9 * H) === num(t + 9 * H) ? '아직 안 열렸어요' : s.off ? '쉬는 날이에요' : s.done ? '오늘은 끝났어요' : '닫혀 있어요', `${s.off && s.off !== '주말' ? s.off + '. ' : ''}${when(s.at, t)}에 열어요`]; }
  // 앞으로 쉬는 날 (주말 빼고) [{ d, why, n 며칠 남았나 }]
  const rest = (k, t) => { const a = num(t + 9 * H); return Object.entries(k === 'us' ? US : KR).map(([d, why]) => ({ d: +d, why, n: Math.round((utc(+d) - utc(a)) / DAY) })).filter(x => x.n >= 0).sort((a, b) => a.d - b.d); };
  const name = d => `${Math.floor(d / 100) % 100}월 ${d % 100}일 ${WD[dow(d)]}요일`;
  return { KR, US, LAST, day, off, state, say, rest, name, when, summer };
});
