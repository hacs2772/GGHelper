/* 메이플 월드: 메이플 플래닛 · 메이플랜드 · 클래식 월드처럼 옛날(빅뱅 전) 메이플을 하는 사람의 헬퍼
   찾기(아이템 · 몬스터 · 맵 · 퀘스트가 서로 이어져요) · 레벨업 · 퀘스트 · 계산기 · 찜
   세는 법은 calc/mworld.js, 자료는 calc/mworld-data.js (무거워서 이 게임을 열 때만 읽어요) */
{
const { esc, J } = GG, n0 = n => Math.round(n).toLocaleString('ko-KR'), pc = x => x >= .995 ? '100%' : x < .001 ? '0%' : x < .1 ? (x * 100).toFixed(1) + '%' : Math.round(x * 100) + '%', short = n => n >= 1e8 ? (n / 1e8).toFixed(1) + '억' : n >= 1e4 ? (n < 1e5 ? Math.round(n / 1e3) / 10 : n0(n / 1e4)) + '만' : n0(n);
let s = Object.assign({ w: 'planet', lv: 30, job: 0, lo: 0, hi: 0, acc: 0, int: 0, luk: 0, rate: 0, set: 0, tab: 'find', by: 'gear', part: {}, qt: 'now', calc: 'scroll', fav: [], seen: [], done: [], sc: [7, 60, 0], ex: [0, 0, 10], mob: 0 }, GG.load('mworld', {}));
const keep = () => GG.save('mworld', s), world = () => MW.WORLD.find(w => w[0] === s.w) || MW.WORLD[0], rate = () => s.rate || world()[2], job = () => (MW.JOBS.find(j => j[0] === s.job) || [0, ''])[1], mage = () => s.job === 2;
let D = null, fail = false, q = '', more = 1, path = [], here = null;

function read() {
  if (D) return; fail = false; const ready = () => { D = MW.open(MWD); for (const f of s.fav) if (f.p && f.t === 'item' && D.get('item', f.id)) { const v = MESO.read(f.p); if (v) { PRICE.put('w', D.get('item', f.id).name, v); delete f.p; keep(); } } if (GG.now() && GG.now().id === 'mworld') GG.draw(); };
  if (typeof MWD !== 'undefined') return ready();
  const e = document.createElement('script'); e.src = 'calc/mworld-data.js'; e.onload = ready; e.onerror = () => { e.remove(); fail = true; if (GG.now() && GG.now().id === 'mworld') GG.draw(); }; document.head.append(e);
}

/* ---------- 사람들이 많이 가는 사냥터 ----------
   P 메이플 플래닛: hiki-trivia.com 2026-05 · 09, damagoci.postincome.co.kr 2026-07 · L 메이플랜드: ldplayer 2026-01-20. [부터, 까지, 맵 번호들, 덧붙일 말] */
const GO = { P: [[1, 10, [], '메이플 아일랜드 퀘스트'], [10, 20, [104040000], '전직관 퀘스트도 같이'], [20, 30, [105050000, 105070001]], [30, 40, [260020300, 260020700, 260020600]], [30, 42, [106020100, 106020200], '버섯의 성 퀘스트'], [35, 50, [103040100, 103040200, 103040300], '커닝스퀘어'], [40, 50, [261020600]], [42, 50, [220040000, 220040400, 105040302, 105040303, 200060000]], [50, 70, [103040203, 103040303, 261020300, 261020400, 211041100, 211041400]], [70, 90, [261020400, 251010402, 240010800]], [90, 120, [240020100, 230040100]], [120, 200, [240040520, 240040511, 240040800]]],
  L: [[8, 13, [104040000, 100040001, 101010000]], [12, 18, [100020000]], [18, 22, [103010001]], [21, 25, [200080200]], [21, 30, [105050000]], [25, 30, [101030103]], [25, 35, [101030001, 105070000]], [28, 38, [220010500, 220010600]], [30, 40, [221024400]], [32, 42, [221023800, 101030405]], [35, 40, [200082100, 200020000, 222020200]], [38, 45, [220040000]], [40, 52, [220040400, 230010100, 200060000]], [40, 55, [221020700, 230010200]], [42, 52, [200050000]], [43, 53, [222010000]], [52, 82, [200080000, 211041100, 211041400], '죽은나무의숲은 전사 57부터'], [55, 70, [211030000]], [60, 82, [211050000, 105040306]], [65, 75, [101030110]], [74, 85, [220070201]], [81, 90, [240010800]], [83, 110, [240020100], '물약을 많이 먹어요'], [85, 110, [240020000]], [90, 100, [240010400]], [90, 120, [230040100]], [96, 160, [240040210], '체력 2,350과 명중 139쯤부터'], [98, 160, [240040200]], [100, 120, [230040300]], [105, 200, [240040520]]] };
const PQ = [[20, 25, '월묘의 떡', '헤네시스'], [21, 30, '커닝시티 파티 퀘스트', '커닝시티'], [35, 50, '루디브리엄 파티 퀘스트', '루디브리엄'], [60, 70, '여신의 흔적', '오르비스']], PQP = [[20, 25, '월묘의 떡', '헤네시스'], [25, 30, '킹슬라임 파티 퀘스트', '커닝시티'], [35, 50, '차원의 균열', '루디브리엄']];

/* ---------- 줄 하나 ---------- */
const star = x => s.fav.some(f => f.t === x.t && f.id === x.id), my = m => s.lo && s.hi ? MW.hits(m.hp, s.lo, s.hi) : null, blows = h => h.a === h.b || h.one > .995 ? `${h.a}방` : h.avg - h.a < .35 ? `${h.a}방쯤` : `${h.a}~${Math.ceil(h.avg + .5)}방`;
const myHit = m => mage() ? (s.int ? MW.hitMag(s.int, s.luk, m.ev, m.lv, s.lv) : null) : s.acc ? MW.hit(s.acc, m.ev, m.lv, s.lv) : null;
const stats = o => MW.stat(o.st).map(([a, v]) => `${a} ${v > 0 ? '+' : ''}${v}`).join(', ');
const sub = x => x.t === 'mob' ? `몬스터 · 레벨 ${x.lv}${x.boss ? ' 보스' : ''}, 체력 ${n0(x.hp)}` : x.t === 'map' ? `맵 · ${esc(x.st)}${x.mobs.length ? `, ${x.mobs.slice(0, 3).map(([m]) => esc(D.get('mob', m).name)).join(', ')}` : ''}` : x.t === 'quest' ? `퀘스트 · ${from(x)}, ${esc(x.npc || '')}` : x.kind === '주문서' ? `주문서 · 성공 ${x.pc}%${x.st ? ', ' + stats(x) : ''}` : x.gear ? `${x.kind} · 레벨 ${x.lv}, ${MW.jobs(x.job)}` : `${x.kind}${x.hp ? ` · 체력 ${n0(x.hp)}` : ''}${x.mp ? ` · 마나 ${n0(x.mp)}` : ''}${x.st ? ' · ' + stats(x) : ''}`;
const row = (x, right = '', under = '') => `<button class="mr" data-a="see" data-v="${x.id}" data-k="${x.t}"><span><b>${esc(x.name)}</b><small>${under || sub(x)}</small></span>${right ? `<em>${right}</em>` : ''}</button>`;
const list = (L, f = x => row(x), n = 30) => `<div class="ml">${L.slice(0, n * more).map(x => f(x)).join('')}</div>${L.length > n * more ? `<button class="b" data-a="more" style="margin-top:12px">더 보기 (${n0(L.length - n * more)}개 남았어요)</button>` : ''}`;
const chips = (k, now, L) => `<div class="cp" role="group">${L.map(([v, t]) => `<button data-a="pick" data-k="${k}" data-v="${v}" class="${String(now) === String(v) ? 'on' : ''}" aria-pressed="${String(now) === String(v)}">${t}</button>`).join('')}</div>`;
const none = t => `<p class="m none">${t}</p>`;

/* ---------- 찾기 ---------- */
const ARMS = { 1: ['한손검', '두손검', '한손도끼', '두손도끼', '한손둔기', '두손둔기', '창', '폴암'], 2: ['완드', '스태프'], 4: ['활', '석궁'], 8: ['아대', '단검', '블레이드', '표창'], 16: ['너클', '건', '불릿'] }, WEAR = ['모자', '전신', '상의', '하의', '장갑', '신발', '망토', '방패', '귀고리', '얼굴장식', '펜던트', '벨트'];
const PART = ['장갑', '망토', '신발', '투구', '귀 장식', '전신', '상의', '하의', '방패', '한손검', '두손검', '한손도끼', '두손도끼', '한손둔기', '두손둔기', '창', '폴암', '완드', '스태프', '활', '석궁', '아대', '단검', '너클', '건', '혼돈', '백의'];
const AREA = { 0: '메이플 아일랜드', 1: '메이플 아일랜드', 100: '헤네시스', 101: '엘리니아', 102: '페리온', 103: '커닝시티', 104: '리스항구', 105: '슬리피우드', 106: '빅토리아 던전', 107: '늪지대', 110: '플로리나', 120: '노틸러스', 130: '에레브', 140: '리엔', 200: '오르비스', 211: '엘나스', 220: '루디브리엄', 221: '에오스탑 · 지구방위본부', 222: '아랫마을', 230: '아쿠아리움', 240: '리프레', 250: '무릉', 251: '백초마을', 260: '아리안트', 261: '마가티아', 270: '시간의 신전', 300: '엘린 숲' }, area = x => AREA[Math.floor(x.id / 1e6)] || '그 밖', lvs = x => { const L = x.mobs.map(([m]) => D.get('mob', m).lv), a = Math.min(...L), b = Math.max(...L); return a === b ? `레벨 ${a}` : `레벨 ${a}~${b}`; };
const browse = {
  gear() { const K = [...(s.job ? ARMS[s.job] : Object.values(ARMS).flat()), ...WEAR], k = K.includes(s.part.gear) ? s.part.gear : K[0], L = D.items.filter(x => x.kind === k && (!s.job || !x.job || x.job & s.job) && x.lv >= s.lv - 20 && x.lv <= s.lv + 10 && (x.from.length || x.gift.length)).sort((a, b) => b.lv - a.lv || a.id - b.id); return chips('gear', k, K.map(x => [x, x])) + `<p class="m lead">레벨 ${Math.max(0, s.lv - 20)}~${s.lv + 10}${s.job ? ` ${job()}` : ''} ${k}, 구할 곳을 아는 것</p>` + (L.length ? list(L, x => row(x, x.gear ? `레벨 ${x.lv}` : '', stats(x) || sub(x))) : none('이 레벨에는 없어요. 위 이름표에서 레벨을 바꿔 봐요')); },
  scroll() { const k = s.part.scroll || PART[0], L = D.items.filter(x => x.kind === '주문서' && x.name.startsWith(k) && x.from.length).sort((a, b) => a.name.localeCompare(b.name, 'ko', { numeric: true })); return chips('scroll', k, PART.map(x => [x, x])) + (L.length ? list(L, x => row(x, `${x.pc}%`, `${stats(x) || '옵션이 바뀌어요'} · ${x.from.length}마리가 줘요`)) : none('떨어뜨리는 몬스터 자료가 없어요')); },
  mob() { const B = s.part.mob === 'boss', L = D.mobs.filter(x => x.maps.length && (B ? x.boss : !x.boss && Math.abs(x.lv - s.lv) <= 10)).sort((a, b) => a.lv - b.lv || a.id - b.id); return chips('mob', B ? 'boss' : 'near', [['near', '내 레벨'], ['boss', '보스']]) + `<p class="m lead">${B ? `보스 ${L.length}마리` : `내 레벨 앞뒤로 10레벨, ${L.length}가지`}</p>` + list(L, x => { const h = my(x); return row(x, B ? '레벨 ' + x.lv : h ? blows(h) : `경험치 ${n0(x.xp * rate())}`, B ? `체력 ${n0(x.hp)}, ${esc(D.get('map', x.maps[0][0]).name)}` : ''); }); },
  map() { const M = D.maps.filter(x => x.mobs.length), S = [...new Set(M.map(area))], k = S.includes(s.part.map) ? s.part.map : S[1], L = M.filter(x => area(x) === k).sort((a, b) => D.get('mob', a.mobs[0][0]).lv - D.get('mob', b.mobs[0][0]).lv || a.id - b.id); return chips('map', k, [...S.filter(x => x !== '그 밖'), '그 밖'].map(x => [x, x])) + `<p class="m lead">사냥터 ${L.length}곳</p>` + list(L, x => row(x, lvs(x), `${esc(x.st)}, ${x.mobs.slice(0, 4).map(([m]) => esc(D.get('mob', m).name)).join(', ')}`)); },
};
const found = () => { if (!q.trim()) return ''; const L = D.find(q); return L.length ? `<p class="m lead">${n0(L.length)}개 찾았어요</p>` + list(L) : none(`"${esc(q.trim())}" 은 없어요. 줄여서 "장공60"처럼 적거나 첫소리만 적어도 돼요`); };
const find = () => `<input class="find" type="search" data-mw="q" value="${esc(q)}" placeholder="아이템, 몬스터, 맵, 퀘스트 이름" aria-label="이름으로 찾기" autocomplete="off" autocorrect="off" enterkeyhint="search"><div id="mwf">${found()}</div><div id="mwb"${q.trim() ? ' hidden' : ''}>${s.seen.length ? `<div class="sn">${s.seen.map(([t, id]) => D.get(t, id)).filter(Boolean).map(x => `<button data-a="see" data-v="${x.id}" data-k="${x.t}">${esc(x.name)}</button>`).join('')}</div>` : ''}${GG.seg('', 'by', ['gear', 'scroll', 'mob', 'map'].indexOf(s.by), [[0, '장비'], [1, '주문서'], [2, '몬스터'], [3, '맵']])}${browse[s.by]()}</div>`;

/* ---------- 레벨업 ---------- */
const spotRow = (r, x = r.p) => { const h = r.p.mobs.map(([m]) => my(D.get('mob', m))).filter(Boolean); return row(x, `${n0(r.xp * rate())}<i>한 마리</i>`, `${x.mobs.slice(0, 3).map(([m]) => { const o = D.get('mob', m); return `${esc(o.name)} ${o.lv}`; }).join(', ')}<br>${r.n}마리${h.length ? `, ${Math.min(...h.map(k => k.a))}~${Math.max(...h.map(k => Math.ceil(k.avg)))}방` : ''}${r.hit < .995 ? `, ${pc(r.hit)} 맞아요` : ''}`); };
const opt = () => ({ dmg: s.lo && s.hi ? [s.lo, s.hi] : null, acc: !mage() && s.acc ? s.acc : null, int: mage() ? s.int : 0, luk: s.luk });
const walk = () => s.w === 'planet' ? GO.P : GO.L, party = () => s.w === 'planet' ? PQP : PQ, wn = () => s.w === 'planet' ? '메이플 플래닛' : '메이플랜드';
const goRow = ([a, b, ids, say]) => `<div class="gr${s.lv >= a && s.lv <= b ? ' on' : ''}"><h4>${a}~${b}</h4><div>${ids.map(i => D.get('map', i)).filter(Boolean).map(p => `<button data-a="see" data-k="map" data-v="${p.id}">${esc(p.name)}</button>`).join('')}${say ? `<p class="m">${say}</p>` : ''}</div></div>`;
function level() {
  const now = walk().filter(g => s.lv >= g[0] && s.lv <= g[1]), pq = party().filter(g => s.lv >= g[0] && s.lv <= g[1]), L = D.spots(s.lv, opt()), need = MW.exp(s.lv), best = L[0];
  return `<div class="card lvc">${GG.step('내 레벨', s.lv, 'lv')}${need ? `<p class="m">다음 레벨까지 경험치 ${n0(need)}${best ? `. ${esc(best.p.name)}에서 약 ${n0(Math.ceil(need / (best.xp * rate())))}마리` : ''}</p>` : '<p class="m">200레벨, 다 컸어요</p>'}</div>
${now.length || pq.length ? `<div class="card"><h3>사람들이 많이 가는 곳</h3>${now.map(goRow).join('')}${pq.map(([a, b, n, w]) => `<div class="gr on"><h4>${a}~${b}</h4><div><p><b>${n}</b></p><p class="m">${w}에서 파티로</p></div></div>`).join('')}<p class="foot">${wn()} 공략 글에서 모았어요</p></div>` : ''}
<div class="card"><h3>숫자로 고른 사냥터</h3>${L.length ? `<div class="ml">${L.slice(0, 8 * more).map(r => spotRow(r)).join('')}</div>${L.length > 8 * more ? '<button class="b" data-a="more" style="margin-top:12px">더 보기</button>' : ''}` : none('이 레벨에 맞는 곳을 못 찾았어요')}<p class="foot">${s.lo ? '내 데미지로 몇 방인지와 마릿수로 골랐어요. ' : '내 레벨 몬스터를 두 방에 잡는 사람으로 보고 골랐어요. 위 이름표에 데미지를 적으면 더 정확해요. '}마릿수는 나오는 자리 수예요. 맵이 넓은지, 위험한지는 못 세요</p></div>
<div class="card"><h3>1부터 200까지 길</h3><button class="b" data-a="road">길 모두 보기</button></div>`;
}

/* ---------- 퀘스트 ---------- */
const canJob = x => !x.job || (s.job && x.job & s.job) || (x.job & 32 && s.lv <= 10);
// 레벨 제한이 안 적힌 퀘스트: 잡을 몬스터가 너무 세거나 경험치가 내 레벨업보다 크면 아직 이르다고 봐요
const easy = x => x.xp <= MW.exp(s.lv) && x.kill.every(([m]) => (D.get('mob', m) || { lv: 0 }).lv <= s.lv + 10), from = x => x.lo ? `레벨 ${x.lo}부터` : '레벨 제한 없음';
function quests() {
  const X = new Set(s.done), L = D.quests.filter(x => s.qt === 'done' ? X.has(x.id) : !X.has(x.id) && canJob(x) && (!x.hi || s.lv <= x.hi) && (s.qt === 'now' ? x.lo <= s.lv && x.lo >= s.lv - 25 && (x.lo || easy(x)) && x.pre.every(p => X.has(p) || !D.get('quest', p)) : x.lo > s.lv && x.lo <= s.lv + 10)).sort((a, b) => s.qt === 'next' ? a.lo - b.lo : b.xp - a.xp);
  return GG.seg('', 'qt', ['now', 'next', 'done'].indexOf(s.qt), [[0, '지금'], [1, '곧'], [2, '다 했어요']]) + `<p class="m lead">${s.qt === 'now' ? `레벨 ${s.lv}에 받을 수 있는 것, 경험치 많은 순서` : s.qt === 'next' ? '열 레벨 안에 열리는 것' : '한 번 더 누르면 되돌려요'}</p>` + (L.length ? list(L, x => row(x, x.xp ? `${short(x.xp)}<i>경험치</i>` : '', `${from(x)}, ${esc(x.npc || '')}${x.gift.length ? `. ${x.gift.slice(0, 2).map(([i]) => esc(D.get('item', i).name)).join(', ')}` : ''}`)) : none(s.qt === 'done' ? '다 한 퀘스트를 눌러 "다 했어요"를 누르면 여기로 와요' : '지금은 없어요')) + '<p class="foot">앞 퀘스트를 해야 열리는 것은 앞 것을 "다 했어요"로 두면 나와요. 퀘스트 경험치는 배수를 곱하지 않은 값이에요</p>';
}

/* ---------- 계산기 ---------- */
const nin = (k, l, v, u = '') => `<label class="ni"><span>${l}</span><input data-mw="${k}" inputmode="decimal" autocomplete="off" value="${v || ''}" placeholder="0" aria-label="${l}">${u ? `<i>${u}</i>` : ''}</label>`;
const calc = {
  scroll() { const [n, p, b] = s.sc, r = MW.scroll(n, p, b), top = Math.max(...r.P); return `${GG.step('바르는 횟수', n, 'sc0', '번')}<p class="m" style="margin:10px 0 8px">성공 확률</p>${chips('sp', `${p}/${b}`, [['100/0', '100%'], ['70/50', '70%'], ['60/0', '60%'], ['30/50', '30%'], ['10/0', '10%'], ['1/0', '1%']])}<p class="res">평균 ${r.avg.toFixed(1)}번 붙어요</p>${b ? `<p class="m">실패하면 ${b}%로 부서져요. ${n}번 다 바를 때까지 안 부서질 확률은 <b>${pc(r.live)}</b></p>` : ''}<div class="pb">${r.P.map((v, k) => `<div><span>${k}번</span><i style="--w:${(v / top * 100).toFixed(1)}%"></i><b>${pc(v)}</b></div>`).join('')}</div><p class="m">${[...Array(n)].map((_, k) => k + 1).filter(k => k > 1 && r.least(k) > .01 && r.least(k) < .99).slice(0, 4).map(k => `${k}번 이상 붙을 확률 ${pc(r.least(k))}`).join('<br>')}</p>`; },
  exp() { const need = MW.exp(s.lv), [a, b, m] = s.ex, up = b - a, left = 100 - b, L = D.spots(s.lv, opt()).slice(0, 4); return `${GG.step('내 레벨', s.lv, 'lv')}<p class="res">${n0(need)}</p><p class="m">다음 레벨까지 드는 경험치 (옛 표, 100%)</p><div class="nis">${nin('ex0', '사냥 전', a, '%')}${nin('ex1', '사냥 뒤', b, '%')}${nin('ex2', '사냥한 시간', m, '분')}</div><p class="res" id="mwe">${left100(up, left, m)}</p>${L.length ? `<h3 style="margin-top:22px">레벨업까지 몇 마리</h3><div class="ml">${L.map(r => row(r.p, `${n0(Math.ceil(need / (r.xp * rate())))}<i>마리</i>`)).join('')}</div>` : ''}`; },
  acc() { const L = D.mobs.filter(x => x.maps.length && !x.boss && x.lv >= s.lv - 5 && x.lv <= s.lv + 15).sort((a, b) => a.lv - b.lv || a.ev - b.ev); return `${GG.step('내 레벨', s.lv, 'lv')}<p class="m" style="margin:8px 0">${mage() ? '다 맞히려면 (지력 ÷ 10) + (행운 ÷ 10) 이 이만큼 있어야 해요' : '한 번도 안 빗나가려면 스탯창 명중이 이만큼 있어야 해요'}. 약이에요</p>${list(L, x => { const h = myHit(x); return row(x, `${mage() ? MW.needMag(x.ev, x.lv, s.lv) : MW.needAcc(x.ev, x.lv, s.lv)}${h != null ? `<i>지금 ${pc(h)}</i>` : ''}`, `레벨 ${x.lv}, 회피 ${x.ev}`); })}`; },
  gap() { return s.w !== 'planet' ? none('레벨 차이로 드랍이 줄어드는 규칙은 메이플 플래닛 것만 알아요. 위 이름표에서 월드를 바꿀 수 있어요') : `<p class="m" style="margin:14px 0 6px">내가 몬스터보다 많이 높으면 아이템과 메소가 줄어요. 경험치는 그대로예요</p><table class="tb2"><tr><th class="l">레벨 차이</th><th>아이템</th><th>메소</th></tr>${[['20까지', 0], ['21~30', 25], ['31~40', 35], ['41부터', 45]].map(([t, d]) => { const c = MW.cut(100, 100 - d); return `<tr><td class="l">${t}</td><td>${c[0]}배</td><td>${c[1]}배</td></tr>`; }).join('')}</table><p class="res" style="margin-top:20px">레벨 ${Math.max(1, s.lv - 20)}부터 사냥해요</p><p class="m">지금 레벨 ${s.lv}이면 ${Math.max(1, s.lv - 20)}보다 낮은 몬스터는 덜 줘요</p><p class="foot">2026년 9월 17일부터, 120레벨까지의 일반 몬스터 기준. 보스와 퀘스트 아이템은 안 줄어요. 배수는 공략 글의 계산이에요</p>`; },
};
const left100 = (up, left, m) => { if (!(up > 0 && m > 0 && left >= 0)) return '<small>경험치를 적으면 남은 시간을 알려 줘요</small>'; const t = Math.ceil(left / up * m); return `레벨업까지 ${t >= 60 ? `${n0(Math.floor(t / 60))}시간 ` : ''}${t % 60}분`; };

/* ---------- 찜 ---------- */
const favs = () => s.fav.length ? s.fav.map((f, i) => { const x = D.get(f.t, f.id); return x ? `<div class="fvr${f.t === 'item' ? ' w' : ''}">${row(x)}${f.t === 'item' ? (o => `<span class="m">${o ? `${PRICE.say(o.v)}, ${PRICE.day(o.t)}` : esc(f.p || '')}</span><button class="nv" data-a="price" data-v="${x.id}" aria-label="${esc(x.name)} 값 적기">값 적기</button>`)(PRICE.last('w', x.name)) : ''}<button class="nv" data-a="star" data-v="${x.id}" data-k="${x.t}">빼기</button></div>` : ''; }).join('') : none('마음에 드는 것을 눌러서 "찜하기"를 누르면 여기 모여요. 아이템은 값도 적어 둘 수 있어요');

/* ---------- 자세히 (창) ---------- */
const kv = (a, b) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`, sec = (t, b, c = '') => b ? `<div class="card"><h3>${t}</h3>${b}${c}</div>` : '';
const cutList = (L, f, k) => { const all = here.all.includes(k); return L.length ? `<div class="ml">${(all ? L : L.slice(0, 8)).map(f).join('')}</div>${!all && L.length > 8 ? `<button class="b" data-a="all" data-v="${k}" style="margin-top:10px">${L.length}개 모두 보기</button>` : ''}` : ''; };
const page = {
  mob(x) {
    const h = my(x), c = MW.cut(s.lv, x.lv), el = MW.elem(x.el), ht = myHit(x), I = x.drop.map(i => D.get('item', i)), G = [['장비', I.filter(i => i.gear)], ['주문서', I.filter(i => i.kind === '주문서' || i.kind === '연성서' || i.kind === '스킬북')], ['물약과 표창', I.filter(i => ['소비', '표창', '불릿', '화살'].includes(i.kind))], ['기타', I.filter(i => ['기타', '제작', '의자'].includes(i.kind))]];
    return `<div class="card">${kv('체력', n0(x.hp))}${kv('경험치' + (rate() !== 1 ? ` (${rate()}배)` : ''), n0(x.xp * rate()))}${h ? kv('내 데미지로', `${blows(h)} <small>${h.a}방에 죽을 확률 ${pc(h.one)}</small>`) : ''}${kv(mage() ? '다 맞히는 마법 명중' : '다 맞히는 명중', `약 ${n0(mage() ? MW.needMag(x.ev, x.lv, s.lv) : MW.needAcc(x.ev, x.lv, s.lv))}${ht != null ? ` <small>지금 ${pc(ht)}</small>` : ''}`)}${kv('공격', `${n0(x.pa)}${x.ma ? ` <small>마법 ${n0(x.ma)}</small>` : ''}`)}${kv('방어', `${n0(x.pd)} <small>마법 ${n0(x.md)}</small>`)}${el.weak.length ? kv('약한 속성', el.weak.join(', ')) : ''}${el.half.length ? kv('잘 버티는 속성', el.half.join(', ')) : ''}${el.none.length ? kv('안 통하는 속성', el.none.join(', ')) : ''}${x.undead ? kv('언데드', '힐로 때릴 수 있어요') : ''}${s.w === 'planet' && !x.boss ? kv('내 레벨에서 드랍', `아이템 ${c[0]}배 <small>메소 ${c[1]}배</small>`) : ''}</div>
${sec('사는 곳', cutList(x.maps, ([p, n]) => row(D.get('map', p), x.boss ? '' : `${n}마리`, esc(D.get('map', p).st)), 'maps')) || sec('사는 곳', '<p class="m">자료에 없어요. 불러내거나 퀘스트에서 나오는 몬스터일 수 있어요</p>')}
${I.length ? G.map(([t, L], i) => sec(`${t} ${L.length}가지`.replace(/^(.*) 0가지$/, ''), cutList(L, o => row(o), 'd' + i))).join('') + '<p class="foot">떨어질 확률은 자료에 없어요</p>' : sec('주는 것', '<p class="m">자료에 없어요</p>')}`;
  },
  item(x) {
    const S = MW.stat(x.st);
    return `<div class="card">${x.gear ? kv('레벨', x.lv || '없음') + kv('직업', MW.jobs(x.job)) + (x.rq ? kv('필요한 스탯', stats({ st: x.rq })) : '') : ''}${x.kind === '주문서' ? kv('성공 확률', x.pc + '%') + (x.boom ? kv('실패하면 부서질 확률', x.boom + '%') : '') : ''}${!x.gear && x.lv ? kv('레벨', x.lv) : ''}${S.map(([a, v]) => kv(a, (v > 0 ? '+' : '') + v)).join('')}${x.hp ? kv('체력 회복', n0(x.hp)) : ''}${x.mp ? kv('마나 회복', n0(x.mp)) : ''}${x.up ? kv('주문서 바르는 횟수', x.up + '번') : ''}${x.gear && !S.length && !x.up ? '<p class="m">옵션이 없어요</p>' : ''}</div>${x.kind === '주문서' ? `<button class="b" data-a="tocalc" data-v="${x.id}" style="margin:14px 0">몇 번 붙을지 계산하기</button>` : ''}
${sec('떨어뜨리는 몬스터', cutList(x.from, m => { const o = D.get('mob', m); return row(o, `레벨 ${o.lv}`, o.maps.length ? `${esc(D.get('map', o.maps[0][0]).name)}${o.maps.length > 1 ? ` 등 ${o.maps.length}곳` : ''}` : '사는 곳 자료 없음'); }, 'from'), '<p class="foot">확률은 자료에 없어요</p>')}${sec('주는 퀘스트', cutList(x.gift, i => row(D.get('quest', i)), 'gift'))}${sec('쓰는 퀘스트', cutList(x.use, i => row(D.get('quest', i)), 'use'))}${!x.from.length && !x.gift.length ? sec('구하는 곳', '<p class="m">몬스터나 퀘스트 자료에 없어요. 상점, 제작, 이벤트에서 나올 수 있어요</p>') : ''}`;
  },
  map(x) {
    const W = D.way(x.id).map(i => D.get('map', i)), R = D.spots(s.lv, { ...opt(), lo: -300, hi: 300 }).find(r => r.p === x);
    return `${sec('몬스터', x.mobs.length ? `<div class="ml">${x.mobs.map(([m, n]) => { const o = D.get('mob', m), h = my(o); return row(o, o.boss ? '보스' : `${n}마리`, `레벨 ${o.lv}, 경험치 ${n0(o.xp * rate())}${h ? ', ' + blows(h) : ''}`); }).join('')}</div>${R && MW.exp(s.lv) ? `<p class="m" style="margin-top:10px">여기서 레벨업까지 약 ${n0(Math.ceil(MW.exp(s.lv) / (R.xp * rate())))}마리</p>` : ''}` : `<p class="m">${x.town ? '마을이에요' : '몬스터가 없어요'}</p>`)}
${W.length > 1 ? sec('가는 길', `<ol class="way">${W.map(p => `<li><button data-a="see" data-k="map" data-v="${p.id}"${p === x ? ' disabled' : ''}>${esc(p.name)}</button></li>`).join('')}</ol>`, `<p class="foot">${esc(W[0].name)}에서 걸어서 ${W.length - 1}번 옮겨 가요</p>`) : x.home && D.get('map', x.home) ? sec('가까운 마을', row(D.get('map', x.home))) : ''}${x.near.length ? sec('이어진 맵', cutList(x.near.filter(i => D.get('map', i)), i => row(D.get('map', i)), 'near')) : ''}`;
  },
  quest(x) {
    const L = (A, t) => cutList(A.filter(([i]) => D.get(t, i)), ([i, n]) => row(D.get(t, i), `${n0(n)}${t === 'mob' ? '마리' : '개'}`), t), pre = x.pre.map(i => D.get('quest', i)).filter(Boolean), at = (x.at || []).map(i => D.get('map', i)).filter(Boolean), done = s.done.includes(x.id);
    return `<div class="card">${kv('레벨', `${x.lo ? x.lo + '부터' : x.hi ? '' : '제한 없음'}${x.hi ? ` ${x.hi}까지` : ''}`)}${kv('주는 사람', esc(x.npc || '자료 없음'))}${x.xp ? kv('경험치', n0(x.xp) + (rate() !== 1 ? ' <small>배수 빼고</small>' : '')) : ''}${x.meso ? kv('메소', n0(x.meso)) : ''}</div><button class="${done ? 'b' : 'go'}" data-a="done" data-v="${x.id}" style="margin:14px 0">${done ? '다 했어요 취소' : '다 했어요'}</button>${sec('만나는 곳', at.length ? `<div class="ml">${at.map(p => row(p, '', p.st !== p.name ? esc(p.st) : p.town ? '마을' : ' ')).join('')}</div>` : '')}${sec('모을 것', L(x.want, 'item'))}${sec('잡을 것', L(x.kill, 'mob'))}${sec('받는 것', L(x.gift, 'item').replace(/data-v="item"/, 'data-v="gift"'))}${sec('먼저 할 퀘스트', pre.length ? `<div class="ml">${pre.map(p => row(p, s.done.includes(p.id) ? '다 함' : '')).join('')}</div>` : '')}`;
  },
  price: x => PRICE.body('w', x.name),
  road() { return `<div class="card">${walk().map(goRow).join('')}</div><div class="card"><h3>파티 퀘스트</h3>${party().map(([a, b, n, w]) => kv(`${a}~${b} ${n}`, w)).join('')}</div><p class="foot" style="margin-bottom:16px">${wn()} 공략 글에서 모았어요. ${s.w === 'planet' ? '2026년 5월에서 9월' : '2026년 1월'} 글이라 지금은 조금 다를 수 있어요</p>`; },
};
function show(keepY) {
  const pr = here.t === 'price', x = here.t === 'road' ? null : D.get(pr ? 'item' : here.t, here.id), y = GG.$('#sh').scrollTop, on = x && star(x);
  GG.sheet(`<div class="shh"><div><h2>${x ? esc(x.name) : '1부터 200까지 길'}</h2>${x ? `<p class="m">${pr ? '내가 본 값' : sub(x)}</p>` : ''}</div>${path.length ? '<button class="nv" data-a="prev">‹ 뒤로</button>' : ''}<button class="nv" data-a="close">닫기</button></div>${x && !pr ? `<button class="b" data-a="star" data-v="${x.id}" data-k="${x.t}" aria-pressed="${on}">${on ? '찜 빼기' : '찜하기'}</button>${x.t === 'item' ? (o => `<button class="b" data-a="price" data-v="${x.id}" style="margin-top:8px">${o ? `내가 본 값 ${PRICE.say(o.v)}` : '내가 본 값 적기'}</button>`)(PRICE.last('w', x.name)) : ''}` : ''}${page[here.t](x)}`, { tall: 1 }); GG.$('#sh').scrollTop = keepY ? y : 0;
}
const go = (t, id) => { if (here && !GG.$('#ov').hidden) path.push({ ...here, y: GG.$('#sh').scrollTop }); else path = []; here = { t, id: +id, all: [] }; if (t === 'price') PRICE.open('w', D.get('item', id).name, () => show(1)); else if (t !== 'road') { s.seen = [[t, +id], ...s.seen.filter(a => a[0] !== t || a[1] !== +id)].slice(0, 8); keep(); } show(); };

/* ---------- 내 이름표 ---------- */
const who = () => GG.sheet(GG.shead('내 캐릭터', '적을수록 추천이 정확해져요', '다 됐어요') + `<p class="m">어디서 해요?</p><div class="stack" style="margin:8px 0 6px">${MW.WORLD.map(([k, n, r]) => `<button class="b${s.w === k ? ' on' : ''}" data-a="world" data-v="${k}" aria-pressed="${s.w === k}">${n}</button>`).join('')}</div>${GG.step('레벨', s.lv, 'lv')}<p class="m" style="margin:10px 0 0">직업</p>${chips('job', s.job, MW.JOBS)}
<div class="nis">${nin('rate', '경험치 배수', rate(), '배')}</div><p class="m">${s.w === 'planet' ? '메이플 플래닛은 늘 4배예요 (2026년 9월)' : '이벤트가 있으면 바꿔요'}</p>
<h3 style="margin:20px 0 2px">몇 방인지 알고 싶으면</h3><p class="m">한 번 칠 때 뜨는 숫자. 여러 번 때리는 기술은 다 더해요</p><div class="nis">${nin('lo', '제일 작은 숫자', s.lo)}${nin('hi', '제일 큰 숫자', s.hi)}</div>
<h3 style="margin:20px 0 2px">맞히는지 알고 싶으면</h3><div class="nis">${mage() ? nin('int', '지력', s.int) + nin('luk', '행운', s.luk) : nin('acc', '스탯창 명중', s.acc)}</div>`, { tall: 1 });

const TAB = [['find', '찾기'], ['level', '레벨업'], ['quest', '퀘스트'], ['calc', '계산기'], ['fav', '찜']];
function view() {
  if (!D) return `<div class="in">${GG.head('메이플 월드')}${fail ? '<div class="card stage"><h1>자료를 못 받았어요</h1><p class="m">인터넷을 확인하고 다시 눌러요</p></div><button class="go" data-a="again">다시 받기</button>' : '<p class="m none" role="status">자료를 여는 중이에요</p>'}</div>`;
  return `<div class="in">${GG.head('메이플 월드')}<button class="mee" data-a="who"><b>레벨 ${s.lv}${job() ? ' ' + job() : ''}</b><span>${world()[1]}</span><em>${s.set ? '바꾸기' : '내 캐릭터 넣기'}</em></button>${GG.tabs('tab', s.tab, TAB)}
${s.tab === 'find' ? find() : s.tab === 'level' ? level() : s.tab === 'quest' ? quests() : s.tab === 'fav' ? favs() : `${GG.seg('', 'calc', ['scroll', 'exp', 'acc', 'gap'].indexOf(s.calc), [[0, '주문서'], [1, '레벨업'], [2, '명중'], [3, '드랍']])}${calc[s.calc]()}`}
<p class="foot">빅뱅 전 옛 메이플 숫자라 월드마다 조금 달라요. 자료의 주인은 넥슨이고, 이 앱은 넥슨과 상관없어요</p></div>`;
}

const SET = { lv: [1, 200], rate: [0, 100], lo: [0, 199999], hi: [0, 199999], acc: [0, 999], int: [0, 1999], luk: [0, 1999] };
document.addEventListener('input', e => {
  const k = e.target.dataset.mw; if (!k) return; const v = e.target.value;
  if (k === 'q') { q = v; more = 1; GG.$('#mwf').innerHTML = found(); GG.$('#mwb').hidden = !!q.trim(); return; }
  const n = parseFloat(v.replace(/,/g, '')) || 0; if (/^ex\d$/.test(k)) { s.ex[+k[2]] = GG.lim(n, 0, k === 'ex2' ? 999 : 100); keep(); GG.$('#mwe').innerHTML = left100(s.ex[1] - s.ex[0], 100 - s.ex[1], s.ex[2]); return; }
  s[k] = GG.lim(n, ...SET[k]); s.set = 1; keep();
});
// 값을 처음 적으면 찜에도 넣어요. 그래야 다시 찾기 쉬워요
PRICE.onfirst = w => { if (w === 'w' && here && !s.fav.some(f => f.t === 'item' && f.id === here.id)) { s.fav.unshift({ t: 'item', id: here.id }); keep(); } };
const fixDmg = () => { if (s.lo && s.hi && s.lo > s.hi) [s.lo, s.hi] = [s.hi, s.lo]; if (!s.lo !== !s.hi) s.lo = s.hi = s.lo || s.hi; keep(); };

GG.add({
  id: 'mworld', name: '메이플 월드', big: '메이플<br>월드', hue: '#2f6a4f', man: [1, 1], cat: 'PC', find: '메이플월드 메이플랜드 메랜 메이플 플래닛 메플 클래식 월드 옛날 메이플 빅뱅 전 템 검색 드랍 사냥터 레벨업 주문서 maple',
  data: ['price'], enter: read, leave() { q = ''; more = 1; path = []; here = null; }, step: () => s.tab,
  onclose() { path = []; here = null; fixDmg(); if (GG.now() && GG.now().id === 'mworld') GG.draw(); },
  view,
  act: {
    again() { read(); }, tab(v) { s.tab = v; more = 1; keep(); }, by(v) { s.by = ['gear', 'scroll', 'mob', 'map'][v]; more = 1; keep(); }, qt(v) { s.qt = ['now', 'next', 'done'][v]; more = 1; keep(); }, calc(v) { s.calc = ['scroll', 'exp', 'acc', 'gap'][v]; more = 1; keep(); },
    more() { more++; if (q.trim() && s.tab === 'find') { GG.$('#mwf').innerHTML = found(); return false; } },
    pick(v, b) { const k = b.dataset.k; if (k === 'job') { s.job = s.job === +v ? 0 : +v; s.set = 1; keep(); who(); return; } if (k === 'sp') { const [p, x] = v.split('/'); s.sc[1] = +p; s.sc[2] = +x; } else s.part[k] = v; more = 1; keep(); },
    bump(v, b) { const k = b.dataset.k; if (k === 'sc0') s.sc[0] = GG.lim(s.sc[0] + +v, 1, 15); else { s.lv = GG.lim(s.lv + +v, 1, 200); s.set = 1; more = 1; } keep(); if (!GG.$('#ov').hidden) { const y = GG.$('#sh').scrollTop; who(); GG.$('#sh').scrollTop = y; } },
    who() { who(); return false; }, world(v) { s.w = v; s.rate = 0; s.set = 1; keep(); who(); },
    ...PRICE.act, price(v) { go('price', v); return false; }, see(v, b) { go(b.dataset.k, v); return false; }, road() { go('road', 0); return false; }, prev() { here = path.pop(); const y = here.y; show(); GG.$('#sh').scrollTop = y; return false; }, all(v) { here.all.push(v); show(1); return false; },
    star(v, b) { const t = b.dataset.k, i = s.fav.findIndex(f => f.t === t && f.id === +v), re = () => { keep(); if (here && !GG.$('#ov').hidden) show(1); }; if (i < 0) { s.fav.unshift({ t, id: +v, p: '' }); GG.toast('찜했어요'); } else { const o = s.fav.splice(i, 1)[0]; GG.toast('찜에서 뺐어요', 0, () => { s.fav.splice(i, 0, o); re(); }); } re(); },
    done(v) { const i = s.done.indexOf(+v); if (i < 0) s.done.push(+v); else s.done.splice(i, 1); keep(); show(1); },
    tocalc(v) { const x = D.get('item', v); s.sc = [s.sc[0], x.pc, x.boom || 0]; s.calc = 'scroll'; s.tab = 'calc'; keep(); GG.close(); },
  },
  css: `
.mee{display:flex;align-items:center;gap:10px;width:100%;min-height:56px;border:0;border-bottom:1px solid var(--line);background:none;padding:0;text-align:left}.mee b{font-size:18px}.mee span{color:var(--mute);font-size:15px;margin-right:auto}.mee em{font-style:normal;font-size:15px;text-decoration:underline;text-underline-offset:3px;white-space:nowrap}
.find{margin-top:14px}.lead{margin:14px 0 2px}.tabs+.sgr>span:empty,.sgr>span:empty{display:none}.sgr:has(>span:empty) div{flex:1}.sgr:has(>span:empty) button{flex:1;padding:0 4px;min-width:0}
.ml{margin:0}.mr{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;padding:9px 0;border:0;border-bottom:1px solid var(--line);background:none;text-align:left}.mr span{margin-right:auto}.mr b{display:block;font-size:16px;font-weight:600;line-height:1.35}.mr small{display:block;color:var(--mute);font-size:14px;line-height:1.4}.mr em{flex:none;max-width:42%;font-style:normal;font-size:15px;font-weight:600;text-align:right;font-variant-numeric:tabular-nums}.mr i{display:block;font-style:normal;font-weight:400;font-size:13px;color:var(--mute)}
.ml .mr:last-child{border:0}
.cp{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:4px -16px 0;padding:4px 16px}.cp::-webkit-scrollbar{display:none}.cp button{flex:none;min-width:52px;height:44px;border:0;border-radius:var(--rs);background:var(--fill);padding:0 12px;font-size:15px;white-space:nowrap}.cp .on{background:var(--btn);color:var(--btni);border-color:var(--btn);font-weight:600}
.sn{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:12px -16px 0;padding:0 16px}.sn::-webkit-scrollbar{display:none}.sn button{flex:none;height:44px;border:0;border-radius:var(--rs);background:var(--fill);padding:0 12px;font-size:15px;white-space:nowrap}
.kv{display:flex;gap:14px;justify-content:space-between;align-items:center;min-height:44px;padding:6px 0;border-bottom:1px solid var(--line)}.kv:last-child{border:0}.kv span{color:var(--mute);flex:none;max-width:60%}.kv b{text-align:right;font-weight:600}.kv small{display:block;font-size:13px;font-weight:400;color:var(--mute)}
.gr{display:flex;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)}.gr h4{flex:none;width:66px;margin:0;padding-top:11px;font-size:15px;font-weight:600;font-variant-numeric:tabular-nums}.gr:not(.on) h4{color:var(--mute);font-weight:400}.gr div{display:flex;flex-wrap:wrap;gap:6px;flex:1}.gr button{min-height:44px;border:0;border-radius:var(--rs);background:var(--fill);padding:4px 11px;font-size:15px}.gr p{width:100%}.gr p:first-child{padding-top:9px}
.way{margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:4px 0}.way li{display:flex;align-items:center}.way button{min-height:44px;min-width:44px;border:0;background:none;padding:0 4px;font-size:15px;text-decoration:underline;text-underline-offset:3px}.way button:disabled{font-weight:700;text-decoration:none;color:var(--ink)}.way li+li::before{content:"›";color:var(--mute);padding:0 4px}
.nis{display:grid;gap:0}.ni{display:flex;align-items:center;gap:8px;min-height:54px;border-bottom:1px solid var(--line)}.ni span{margin-right:auto}.ni input{width:120px;height:44px;border:0;border-radius:var(--rs);background:var(--fill);padding:0 10px;font-size:17px;text-align:right}.ni i{font-style:normal;width:20px;color:var(--mute)}
.res{font-size:26px;font-weight:700;letter-spacing:-.03em;margin-top:16px;line-height:1.35}.res small{font-size:15px;font-weight:400;letter-spacing:0;color:var(--mute)}
.pb{margin:14px 0}.pb div{display:grid;grid-template-columns:3.2em 1fr 3.4em;align-items:center;gap:10px;min-height:30px;font-size:15px}.pb i{height:12px;width:max(2px,var(--w));background:var(--ink)}.pb b{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
.tb2{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.tb2 th{font-weight:400;font-size:14px;color:var(--mute);text-align:right;padding:6px 0}.tb2 td{text-align:right;padding:11px 0;border-top:1px solid var(--line)}.tb2 .l{text-align:left}
.fvr{display:flex;align-items:center;gap:0 10px;border-bottom:1px solid var(--line)}.fvr.w{flex-wrap:wrap;padding-bottom:6px}.fvr:not(.w) .mr{width:auto;flex:1}.fvr .mr{border:0}.fvr .ni{flex:1;border:0}.fvr.w .m{margin-right:auto}`+PRICE.css+`
.stack .on{background:var(--btn);color:var(--btni)}.shh+.b{margin:0 0 4px}.shh .nv+.nv{margin-left:-4px}.lvc .m{margin-top:4px}`,
});
}
