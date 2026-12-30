/* 리그 오브 레전드: 이름으로 2년 기록을 찾아 영수증과 숫자로 보여 줘요. 세는 법은 calc/lol.js, 뼈대는 games/me.js */
{
const { n0, pc, hrs, ymd } = ME;
const days = h => { const d = Math.floor(h / 24), r = Math.round(h % 24); return d ? `${d}일 ${r}시간` : `${hrs(h)}시간`; };
const wake = p => (p.hr / p.span / 16 * 100).toFixed(1) + '%', perDay = p => { const m = Math.round(p.sec / 60 / p.span); return m > 90 ? (m / 60).toFixed(1) + '시간' : m + '분'; };
const life = p => { const v = Math.max(p.old, p.hr) / (p.age * 8766) * 100; return v < .1 ? '0.1%도 안 돼요' : '약 ' + v.toFixed(1) + '%'; };
const when = p => p.all ? `${ymd(p.from)} ~ ${ymd(p.to)}` : `최근 ${n0(p.n)}판`, nm = p => p.nm.split('#')[0], day = p => { const d = new Date(p.most.t); return `${d.getUTCFullYear()}.${d.getUTCMonth() + 1}.${d.getUTCDate()}`; };
const main = p => p.pos[0] ? `${p.pos[0].nm} ${pc(p.pos[0].n / p.rift)}%` : '없음';

const receipt = p => [['h', 'GG 게임 영수증'], ['c', '리그 오브 레전드'], ['c', when(p)], ['-'], ['kv', '손님', nm(p)], ['kv', '등급', p.tier], ['-'],
  ['t', '품목', '판', '시간'], ...p.q.slice(0, 6).map(q => ['r', q.nm, n0(q.n), hrs(q.sec / 3600) + '시간']), ['-'],
  ['sum', '합계', hrs(p.hr) + '시간'], ['kv', '날짜로는', days(p.hr)], ['kv', '하루 평균', perDay(p)], ['kv', '깨어 있는 시간의', wake(p)], ['kv', '영화로 치면', n0(p.hr / 2) + '편'], ['-'],
  ['kv', '주 포지션', main(p)], ['kv', '주 챔피언', p.ch[0].nm], ['kv', '승률', pc(p.wr) + '%'], ['kv', '제일 오래 한 날', `${day(p)} ${(p.most.sec / 3600).toFixed(1)}시간`], ['-'],
  ...(p.old || p.age ? [...(p.old ? [['kv', '시작부터 (어림)', `약 ${n0(p.old)}시간`]] : []), ...(p.age ? [['kv', `인생 ${p.age}년 중`, life(p)]] : []), ['-']] : []),
  ['h3', '손님 성향'], ['say', p.title], ...p.say.slice(0, 3).map(x => ['p', `${x.k} ${x.v}. ${x.t}`]), ['bar', p.nm], ['c', '쓴 시간은 환불이 안 돼요']];

const nums = p => {
  const mn = i => { const m = p.m0 + i; return `${Math.floor(m / 12)}년 ${m % 12 + 1}월`; }, M = p.months;
  return `<div class="card hero"><h3>${p.all ? '최근 2년 동안 한 시간' : `최근 ${n0(p.n)}판 동안 한 시간`}</h3><div class="big">${hrs(p.hr)}<small>시간</small></div><p class="m">날짜로는 ${days(p.hr)} · 하루 평균 ${perDay(p)} · 깨어 있는 시간(하루 16시간)의 ${wake(p)}</p></div>
    ${M.length > 2 ? `<div class="card">${ME.cols('달마다', M.map((v, i) => ({ v, t: `${mn(i)} ${n0(v / 3600)}시간` })), [mn(0), mn(M.length - 1)])}</div>` : ''}
    ${p.pos.length ? `<div class="card"><h3>포지션</h3>${ME.bars(p.pos.map(x => ({ l: x.nm, v: x.n, t: pc(x.n / p.rift) + '%', s: n0(x.n) + '판' })))}</div>` : ''}
    <div class="card"><h3>챔피언 ${n0(p.kinds)}명 중 많이 한 순서</h3><table class="tb2"><tr><th>이름</th><th>판</th><th>승률</th><th>평균 킬 / 데스 / 도움</th></tr>${p.ch.slice(0, 7).map(c => `<tr><td>${GG.esc(c.nm)}</td><td>${n0(c.n)}</td><td>${pc(c.w / c.n)}%</td><td>${[c.k, c.d, c.a].map(v => (v / c.n).toFixed(1)).join(' / ')}</td></tr>`).join('')}</table></div>
    <div class="card">${ME.cols('몇 시에 시작하나', p.hours.map((_, i) => (i + 6) % 24).map(h => ({ v: p.hours[h], t: `${h}시 ${n0(p.hours[h])}판` })), ['아침 6시', '낮 12시', '저녁 6시', '밤 12시', '5시'])}</div>
    ${ME.says(p)}
    <div class="card"><h3>시작부터 지금까지 (어림)</h3>${p.old ? `<p class="res">약 ${n0(p.old)}시간</p><p class="m">라이엇은 2년 기록만 남겨요. 그 전은 챔피언 숙련도 점수로 어림했고, 적게 잡힐 수 있어요</p>` : '<p class="m">2년보다 전에 얼마나 했는지는 숙련도만으로 알기 어려워요</p>'}${p.age ? `<p style="margin-top:8px">인생 ${p.age}년 중 <b>${life(p)}</b></p>` : ''}${ME.age(p)}</div>`;
};

ME.game({
  rooms: [['champ', '챔피언', LBK.champ], ['item', '아이템', LBK.item], ['patch', '새 패치', LBK.patch]], seek: '전적 찾기', nth: 3, data: ['lolme', 'lold'], css: LBK.css, note: LBK.note, act: () => LBK.act, enter: LBK.read, onroom: LBK.reset, leave: LBK.reset,
  id: 'lol', name: '리그 오브 레전드', big: '리그 오브<br>레전드', hue: '#16424f', find: '롤 lol 리그오브레전드 라이엇 league 챔피언 아이템 패치 스킬 쿨타임 전적', ask: '롤 이름을 넣어요', label: '이름#태그 (태그가 KR1이면 이름만)', hint: '이름#KR1',
  need: '서버에 라이엇 열쇠를 넣으면 켜져요. 챔피언, 아이템, 새 패치는 지금 바로 볼 수 있어요.', wait: '최근 20판부터 먼저 보여 줘요. 처음 한 번은 2년치를 다 읽느라 20분쯤 걸리고, 그동안 앱을 꺼도 서버가 계속 읽어요.',
  clean: s => { const [n, t] = s.split('#').map(x => x.trim()); return n ? `${n}#${t || 'KR1'}` : ''; }, short: nm, sub: p => `${n0(p.n)}판, ${p.tier}`, steps: ai => ['사람 찾기', '최근 20판', '2년 기록', ...(ai ? ['AI가 읽는 중'] : [])],
  receipt, nums, under: ME.age,
  vs: [
    { l: '시간', h: '최근 2년 동안 한 시간', win: p => ME.best(nm(p), '제일 오래 했어요'), v: p => p.hr, t: v => hrs(v) + '시간' },
    { l: '승률', h: '모든 판. 20판 넘게 한 사람만', win: p => ME.best(nm(p), '제일 잘 이겨요'), v: p => p.n >= 20 ? p.wr * 100 : null, t: v => v.toFixed(1) + '%' },
    { l: '밤', h: '밤 10시 넘어서 시작한 판', win: p => ME.best(nm(p), '제일 늦게 자요'), v: p => p.night * 100, t: v => Math.round(v) + '%' },
    { l: '못 끄는 사람', h: '지고 나서 바로 한 판 더 한 비율', win: p => ME.best(nm(p), '제일 못 꺼요'), v: p => p.nL >= 10 ? p.goL * 100 : null, t: v => Math.round(v) + '%' }],
  foot: "GGHelper isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.",
});
}
