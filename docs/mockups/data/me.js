/* 시안: 메이플 · 롤 "나는 어떤 사람?" 이름을 넣으면 얼마나 했는지, 뭘 주로 하는지, 성향이 나와요.
   결과 모양 세 가지(가 영수증, 나 기사, 다 숫자)는 아래 검은 줄에서 바꿔 봐요 */
{
const P = '../docs/mockups/data/', IMG = 'docs/mockups/data/', $ = GG.$, esc = GG.esc;
const n0 = v => Math.round(v).toLocaleString('ko-KR'), pc = v => Math.round(v * 100);
const meso = m => { m = Math.round(m); const e = Math.floor(m / 10000), r = m % 10000; return (e ? n0(e) + '억' : '') + (r ? (e ? ' ' : '') + n0(r) + '만' : '') || '0'; };
const days = h => { const d = Math.floor(h / 24), r = Math.round(h % 24); return `${d}일 ${r}시간`; };
const md = t => { const d = new Date(t); return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`; }, WD = '일월화수목금토';
const LOOK = [['a', '가 영수증'], ['b', '나 기사'], ['c', '다 숫자']];
let look = GG.load('look', 'a'); if (!'abc'.includes(look)) look = 'a';
let age = GG.load('age', 27);

const css = `
:root{--ac:#a8480f;--ac2:#f0ddd0}.dark{--ac:#e0702e;--ac2:#3a241a}
:root[data-g=lol]{--ac:#17748c;--ac2:#d3e6eb}.dark[data-g=lol]{--ac:#38a5c2;--ac2:#17323a}
.in{padding-bottom:76px}
.vz{position:fixed;z-index:6;left:0;right:0;bottom:0;background:#000;color:#fff;display:flex;justify-content:center;padding:0 8px env(safe-area-inset-bottom,0px)}
.vz button{flex:0 1 130px;height:52px;border:0;background:none;color:#a9a9a5;font-size:15px;padding:0}.vz .on{color:#fff;font-weight:700;box-shadow:inset 0 3px 0 #fff}
.top{height:min(230px,34vh);margin:0 -16px;background:#222 center/cover}
.ent{padding:22px 0 6px}.ent h1{font-size:28px;margin-bottom:14px}.ent label{display:block;font-size:14px;color:var(--mute);margin-bottom:6px}
.ip{display:block;width:100%;height:54px;border:1px solid var(--ink);background:none;font-size:19px;font-weight:600;padding:0 14px;margin-bottom:10px;border-radius:3px;-webkit-appearance:none;appearance:none}
.rw{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;border:0;border-bottom:1px solid var(--line);background:none;padding:6px 0;text-align:left}.rw b{font-size:17px}.rw span{margin-left:auto;text-align:right}
.ld{padding:26px 0}.ld h1{font-size:28px;margin-bottom:18px}.ld .rw{min-height:50px}.ld .rw.w{opacity:.35}
/* 가 영수증 */
.desk{margin:0 -16px calc(-104px - env(safe-area-inset-bottom,0px));padding:0 14px calc(112px + env(safe-area-inset-bottom,0px));min-height:calc(100vh - 103px);background:#1a120c url(${IMG}desk.jpg) center top/cover}
.slot{height:16px;margin:0 -14px;background:linear-gradient(#050505,#1b1b1b);box-shadow:0 3px 10px #000a;position:relative;z-index:1}
.rcw{overflow:hidden;padding:0 4px 14px;filter:drop-shadow(0 10px 14px #000b)}
.rc{max-width:370px;margin:0 auto;padding:30px 20px 38px;color:#2a2a2d;background:#eeede8 url(${IMG}paper.jpg) center top/100% auto;font:15px/1.55 "GG Receipt",ui-monospace,monospace;letter-spacing:-.01em;-webkit-mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) bottom/11px 100% repeat-x;mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) bottom/11px 100% repeat-x}
.rc.new{animation:pr 1.5s steps(26)}@keyframes pr{from{transform:translateY(-100%)}}
.rc h1{font:inherit;font-weight:700;font-size:25px;text-align:center;letter-spacing:0;margin-bottom:4px}.rc .c{text-align:center}.rc hr{border:0;border-top:2px dashed #55555a;margin:12px 0}
.rc h3{font:inherit;font-weight:700;margin:0 0 4px}.rl{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:0 10px}.rl span{text-align:right}.rl span:last-child{min-width:4.6em}.rl.t{color:#66666a}
.rl.two2{grid-template-columns:auto minmax(0,1fr);display:grid}.rl.two2 b{text-align:right}
.sum{display:flex;align-items:baseline;justify-content:space-between;font-weight:700;font-size:19px}.sum b{font-size:33px;letter-spacing:-.03em}
.rc p{margin:0 0 8px}.rc .say{font-size:16px}.bc{display:block;width:100%;height:52px;margin:16px 0 4px}
.und{max-width:370px;margin:0 auto;color:#f1f1ef;--line:#ffffff40}.und .go{background:#f1f1ef;color:#111;border-color:#f1f1ef;margin-top:14px}
/* 나 기사 */
.ph{margin:0 -16px;aspect-ratio:3/2;background:#222 center/cover}
.art h1{font:800 clamp(34px,10.4vw,46px)/1.18 "GG Print",serif;letter-spacing:-.045em;padding:20px 0 10px}
.art .by{color:var(--mute);font-size:14px;padding-bottom:16px;border-bottom:3px solid var(--ink)}
.art .fx{display:grid;grid-template-columns:112px minmax(0,1fr);gap:14px;padding:16px 0;border-bottom:1px solid var(--line);align-items:start}
.art .fx>b{font:800 40px/1 "GG Print",serif;letter-spacing:-.05em;white-space:nowrap}.art .fx>b.s{font-size:28px;line-height:1.35}.art .fx h3{font-size:16px;margin-bottom:4px}.art .fx p{font-size:16px}
.art h2{font-size:19px;padding:22px 0 6px}
.kv{display:flex;gap:14px;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line)}.kv b{text-align:right;font-weight:600}
/* 다 숫자 */
.hero{padding:22px 0 18px}.hero .big{font-size:clamp(64px,21vw,92px)}.hero .big small{font-size:.32em;letter-spacing:-.02em;margin-left:.12em;color:var(--mute)}
.cols{display:flex;align-items:stretch;height:120px;border-bottom:1px solid var(--line);margin-top:6px}
.cols button{flex:1;display:flex;align-items:flex-end;justify-content:center;border:0;background:none;padding:0 1px}.cols i{width:100%;max-width:22px;background:var(--ac);border-radius:2px 2px 0 0;min-height:1px}.cols .on i{background:var(--ink)}
.ax{display:flex;justify-content:space-between;font-size:13px;color:var(--mute);padding-top:5px}
.rd{display:flex;justify-content:space-between;align-items:baseline;gap:10px;min-height:26px}.rd span{font-size:14px;color:var(--mute);font-variant-numeric:tabular-nums}
.br{display:grid;grid-template-columns:5.4em minmax(0,1fr) auto;gap:10px;align-items:center;min-height:36px;width:100%;border:0;background:none;padding:0;text-align:left;font-size:15px}
.br i{height:10px;background:linear-gradient(var(--ac),var(--ac)) left/var(--w) 100% no-repeat;border-radius:0 2px 2px 0}.br b{text-align:right;font-weight:600;font-variant-numeric:tabular-nums;min-width:3.4em}.br b small{font-weight:400;color:var(--mute);font-size:13px}
button.br{min-height:52px;border-bottom:1px solid var(--line)}.br .me{font-weight:700}
.tb2{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums}.tb2 th{font-weight:400;font-size:13px;color:var(--mute);text-align:right;padding:0 0 4px}.tb2 td{text-align:right;padding:9px 0;border-top:1px solid var(--line)}.tb2 td:first-child,.tb2 th:first-child{text-align:left}.tb2 td+td,.tb2 th+th{padding-left:10px}.tb2 .lo td{color:var(--red)}
.cal{display:grid;grid-template-rows:repeat(7,1fr);grid-auto-flow:column;grid-auto-columns:1fr;gap:3px;margin-top:6px}.cal button{aspect-ratio:1;border:0;padding:0;background:var(--soft)}.cal .on{outline:2px solid var(--ink);outline-offset:0}
.sayl{padding:13px 0;border-bottom:1px solid var(--line)}.sayl:last-child{border:0}.sayl p{font-size:16px}.sayl .m{margin-top:2px}
.card h2{font-size:24px;margin-bottom:4px}
/* 사냥 기록 */
.hunt .big{font-size:clamp(60px,19vw,84px)}.hunt .ip{text-align:right}
.res{font-size:26px;font-weight:700;letter-spacing:-.03em}`;

/* ---------- 그림 조각 ---------- */
const bars = L => { const m = Math.max(...L.map(x => x.v)); return L.map(x => `<div class="br"><span>${x.l}</span><i style="--w:${Math.max(1, x.v / m * 100)}%"></i><b>${x.t}${x.s ? ` <small>${x.s}</small>` : ''}</b></div>`).join(''); };
const cols = (h, L, ax) => { const m = Math.max(...L.map(x => x.v)), k = L.findIndex(x => x.v === m); return `<div class="rd"><h3>${h}</h3><span>${L[k].t}</span></div><div class="cols">${L.map((x, i) => `<button data-a="see" data-t="${x.t}" aria-label="${x.t}" class="${i === k ? 'on' : ''}"><i style="height:${x.v / m * 100}%"></i></button>`).join('')}</div><div class="ax">${ax.map(a => `<span>${a}</span>`).join('')}</div>`; };
const see = b => { const w = b.parentNode, on = w.querySelector('.on'); if (on) on.classList.remove('on'); b.classList.add('on'); w.previousElementSibling.lastElementChild.textContent = b.dataset.t; };
const code = s => { const r = SIM.rng([...s].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)); let x = 0, o = ''; while (x < 200) { const w = 1 + Math.floor(r() * 3), g = 1 + Math.floor(r() * 3); o += `<rect x="${x}" width="${w}" height="40"/>`; x += w + g; } return `<svg class="bc" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">${o}</svg>`; };
const kv = (a, b) => `<div class="rl two2"><span style="text-align:left">${a}</span><b>${b}</b></div>`;
let fresh = false;
const receipt = (p, body) => `<div class="desk"><div class="slot"></div><div class="rcw"><div class="rc${fresh ? ' new' : ''}">${body}</div></div>`;

/* ---------- 롤: 성향 네 줄. 숫자는 전부 경기 기록에서 센 것 ---------- */
const lolSay = p => {
  const a = pc(p.goL), b = pc(p.goW), n = pc(p.night), t = pc(p.top3), k = pc(p.kp);
  return [
    { v: a + '%', k: '지고 나서 바로 한 판 더', t: a - b > 12 ? `이겼을 때는 ${b}%예요. 진 채로는 못 끄는 편이에요.` : b - a > 8 ? `이겼을 때는 ${b}%예요. 지면 깔끔하게 끄는 편이에요.` : `이겼을 때도 ${b}%예요. 이기든 지든 똑같아요.` },
    { v: n + '%', k: '밤 10시 넘어서 시작한 판', t: n > 85 ? '남들 잘 때가 제일 바빠요.' : n > 50 ? '할 일을 다 끝내고 나서야 켜는 편이에요.' : '밤에는 거의 안 해요. 잠은 지켜요.' },
    { v: t + '%', k: '많이 하는 챔피언 셋으로 한 판', t: t > 58 ? `손에 익은 것만 골라요. ${p.ch[0].nm} 한 챔피언만 ${n0(p.ch[0].n)}판이에요.` : `골고루 하는 편이에요. 제일 많이 한 ${p.ch[0].nm}도 ${n0(p.ch[0].n)}판이에요.` },
    { v: k + '%', k: '우리 팀 킬에 같이 있던 비율', t: k > 57 ? '싸움이 나면 자리를 비우지 않아요.' : '싸움보다 자기 할 일을 먼저 챙길 때도 있어요.' }];
};
const life = p => { const mid = (p.old[0] + p.old[1]) / 2, v = mid / (age * 8766) * 100; return v < .1 ? '0.1% 아래' : '약 ' + v.toFixed(1) + '%'; };
const wake = p => (p.hr / SIM.DAYS / 16 * 100).toFixed(1);
const ageStep = () => GG.step('나이', age, 'age', '살');
const lolView = p => {
  const say = lolSay(p), pos = p.pos[0], perDay = Math.round(p.sec / 60 / SIM.DAYS);
  if (look === 'a') return receipt(p, `<h1>GG 게임 영수증</h1><p class="c">리그 오브 레전드<br>${SIM.from} ~ ${SIM.to}</p><hr>${kv('손님', esc(p.nm))}${kv('등급', p.tier)}<hr>
    <div class="rl t"><b>품목</b><span>판</span><span>시간</span></div>${p.q.map(q => `<div class="rl"><b>${q.nm}</b><span>${n0(q.n)}</span><span>${n0(q.sec / 3600)}시간</span></div>`).join('')}<hr>
    <div class="sum"><span>합계</span><b>${n0(p.hr)}시간</b></div>${kv('날짜로는', days(p.hr))}${kv('하루 평균', perDay + '분')}${kv('깨어 있는 시간의', wake(p) + '%')}${kv('영화로 치면', n0(p.hr / 2) + '편')}<hr>
    ${kv('주 포지션', pos ? `${pos.nm} ${pc(pos.n / p.rift)}%` : '없음')}${kv('주 챔피언', p.ch[0].nm)}${kv('승률', pc(p.wr) + '%')}${kv('제일 오래 한 날', `${p.most.t} ${(p.most.sec / 3600).toFixed(1)}시간`)}<hr>
    ${kv('시작부터 (어림)', `${n0(p.old[0])}~${n0(p.old[1])}시간`)}${kv(`인생 ${age}년 중`, life(p))}<hr>
    <h3>손님 성향</h3><p class="say"><b>${p.title}</b></p>${say.slice(0, 3).map(x => `<p>${x.k} ${x.v}. ${x.t}</p>`).join('')}${code(p.nm)}<p class="c" style="margin:0">쓴 시간은 환불이 안 돼요</p>`) + `<div class="und">${ageStep()}<button class="go" data-a="pic">사진으로 저장해서 보내기</button></div></div>`;
  if (look === 'b') return `<div class="ph" style="background-image:url(${IMG}lol.jpg)"></div><div class="art"><h1>${p.title}</h1><p class="by">${esc(p.nm)}의 최근 2년, ${n0(p.n)}판을 AI가 읽고 썼어요</p>${say.map(x => `<div class="fx"><b>${x.v}</b><div><h3>${x.k}</h3><p>${x.t}</p></div></div>`).join('')}
    <h2>얼마나 했나</h2><div class="fx"><b class="s">${n0(p.hr)}시간</b><div><h3>날짜로는 ${days(p.hr)}</h3><p>하루 평균 ${perDay}분. 깨어 있는 시간의 ${wake(p)}%예요.</p></div></div>
    <h2>뭘 했나</h2><div class="kv"><span>주 포지션</span><b>${pos ? `${pos.nm} ${pc(pos.n / p.rift)}%` : '없음'}</b></div>${p.ch.slice(0, 3).map((c, i) => `<div class="kv"><span>${i ? '' : '주 챔피언'}</span><b>${c.nm} ${n0(c.n)}판, 승률 ${pc(c.w / c.n)}%</b></div>`).join('')}<div class="kv"><span>시작부터 (어림)</span><b>${n0(p.old[0])}~${n0(p.old[1])}시간</b></div><div class="kv"><span>인생 ${age}년 중</span><b>${life(p)}</b></div>${ageStep()}<button class="go" style="margin-top:16px" data-a="pic">사진으로 저장해서 보내기</button></div>`;
  const mn = i => { const y = 2024 + Math.floor((i + 11) / 12), m = (i + 11) % 12 + 1; return `${y}년 ${m}월`; };
  return `<div class="card hero"><h3>${esc(p.nm)}, 최근 2년 동안 한 시간</h3><div class="big">${n0(p.hr)}<small>시간</small></div><p class="m">날짜로는 ${days(p.hr)} · 하루 평균 ${perDay}분 · 깨어 있는 시간의 ${wake(p)}%</p></div>
    <div class="card">${cols('달마다', p.months.map((v, i) => ({ v, t: `${mn(i)} ${n0(v / 3600)}시간` })), ['2024년 12월', '2026년 12월'])}</div>
    <div class="card"><h3>포지션</h3>${bars(p.pos.map(x => ({ l: x.nm, v: x.n, t: pc(x.n / p.rift) + '%', s: n0(x.n) + '판' })))}</div>
    <div class="card"><h3>챔피언</h3><table class="tb2"><tr><th>이름</th><th>판</th><th>승률</th><th>평균 킬 / 데스 / 도움</th></tr>${p.ch.slice(0, 5).map(c => `<tr><td>${c.nm}</td><td>${n0(c.n)}</td><td>${pc(c.w / c.n)}%</td><td>${[c.k, c.d, c.a].map(v => (v / c.n).toFixed(1)).join(' / ')}</td></tr>`).join('')}</table></div>
    <div class="card">${cols('몇 시에 시작하나', p.hours.map((_, i) => (i + 6) % 24).map(h => ({ v: p.hours[h], t: `${h}시 ${n0(p.hours[h])}판` })), ['아침 6시', '낮 12시', '저녁 6시', '밤 12시', '5시'])}</div>
    <div class="card"><h2>${p.title}</h2><p class="m">AI가 위 숫자를 읽고 썼어요</p>${say.map(x => `<div class="sayl"><p>${x.t}</p><p class="m">${x.k} ${x.v}</p></div>`).join('')}</div>
    <div class="card"><h3>시작부터 지금까지 (어림)</h3><p class="res">${n0(p.old[0])}~${n0(p.old[1])}시간</p><p class="m">인생 ${age}년 중 ${life(p)}</p>${ageStep()}</div><button class="go" data-a="pic">사진으로 저장해서 보내기</button>`;
};

/* ---------- 메이플 ---------- */
let hunts = GG.load('hunts', null);
const hs = p => { const H = [...p.hunts, ...(p.nm === '졸린오리' && hunts || [])], m = H.reduce((a, h) => a + h.m, 0), v = H.reduce((a, h) => a + h.v, 0); return { H, m, v, h: m ? v / m * 60 : 0 }; };
const rank = p => { const L = [...SIM.maple].sort((a, b) => b.cp - a.cp); return L.indexOf(p) + 1; };
const cp = v => (v >= 10000 ? `${Math.floor(v / 10000)}억 ` : '') + `${n0(v % 10000)}만`;
const mapleSay = p => {
  const o = p.on / 90, [t1, t2] = p.tr, lo = p.tr[p.tr.length - 1], w = p.weak[0], w2 = p.weak[1], we = p.gain.filter(g => { const d = new Date(g.t).getUTCDay(); return g.v && (d === 0 || d === 6); }).length / p.on;
  return [
    { v: p.on + '일', k: '90일 중 경험치가 오른 날', t: o > .7 ? `제일 길게는 ${p.best}일을 하루도 안 빠졌어요.` : we > .5 ? `그중 ${pc(we)}%가 주말이에요. 평일에는 쉬어요.` : '하고 싶을 때만 켜는 편이에요.' },
    { v: `${lo[1]}`, k: `게임 안 성향 중 제일 낮은 ${lo[0]}`, t: lo[1] < 80 ? `${t1[0]} ${t1[1]}, ${t2[0]} ${t2[1]}이랑 차이가 커요. ${{ '손재주': '만드는 일은 귀찮아해요.', '의지': '사냥은 오래 안 해요.', '카리스마': '보스는 급하지 않아요.' }[lo[0]] || '하는 것만 해요.'}` : '여섯 가지가 다 높아요. 하나를 해도 끝까지 채우는 편이에요.' },
    { v: `${p.stars}성`, k: '장비 12개의 별을 다 더하면', t: `${GG.J(w.s, '과', '와')} ${GG.J(w2.s, '이', '가')} 제일 뒤처져요. ${w.st}성 ${w.p}, 다음은 여기예요.` },
    { v: n0(p.union), k: '유니온 레벨', t: p.union > 8500 ? '한 캐릭터만 키우는 게 아니라 여러 캐릭터를 같이 키웠어요.' : '본캐에 더 집중하는 편이에요.' }];
};
const gearRow = g => `<tr class="${SIM.PG.indexOf(g.p) < 2 ? 'lo' : ''}"><td>${g.s}</td><td style="text-align:left">${g.n}</td><td>${g.st}성</td><td>${g.p}</td></tr>`;
const mapleView = p => {
  const say = mapleSay(p), h = hs(p), rk = [['전체', p.rk[0]], [p.world, p.rk[1]], [p.cls, p.rk[2]]];
  if (look === 'a') return receipt(p, `<h1>GG 게임 영수증</h1><p class="c">메이플스토리<br>최근 90일</p><hr>${kv('손님', esc(p.nm))}${kv('직업', `${p.cls} ${p.lv}`)}${kv('월드 · 길드', `${p.world} · ${p.guild}`)}${kv('태어난 날', p.madeT)}${kv('함께한 날', n0(p.age) + '일')}<hr>
    <div class="sum"><span>사냥한 날</span><b>${p.on}일</b></div>${kv('90일 중', pc(p.on / 90) + '%')}${kv('제일 길게 연달아', p.best + '일')}${kv('모은 경험치', p.sum.toFixed(1) + '%')}<hr>
    <div class="sum"><span>시간당</span><b>${meso(h.h)}</b></div>${kv('사냥 기록', `${h.H.length}번 ${Math.floor(h.m / 60)}시간 ${h.m % 60}분`)}${kv('번 메소', meso(h.v))}<hr>
    ${kv('전투력', cp(p.cp))}${kv('친구 중', `${SIM.maple.length}명 중 ${rank(p)}등`)}${kv('레전드리 장비', `12개 중 ${p.leg}개`)}${kv('제일 약한 장비', `${p.weak[0].s} ${p.weak[0].st}성`)}${rk.map(([a, b]) => kv(a + ' 랭킹', n0(b) + '등')).join('')}<hr>
    <h3>손님 성향</h3><p class="say"><b>${p.title}</b></p>${say.slice(0, 3).map(x => `<p>${x.k} ${x.v}. ${x.t}</p>`).join('')}${code(p.nm)}<p class="c" style="margin:0">쓴 시간은 환불이 안 돼요</p>`) + '<div class="und"><button class="go" data-a="pic">사진으로 저장해서 보내기</button></div></div>';
  if (look === 'b') return `<div class="ph" style="background-image:url(${IMG}maple.jpg)"></div><div class="art"><h1>${p.title}</h1><p class="by">${esc(p.nm)}, ${p.cls} ${p.lv}. 최근 90일을 AI가 읽고 썼어요</p>${say.map(x => `<div class="fx"><b>${x.v}</b><div><h3>${x.k}</h3><p>${x.t}</p></div></div>`).join('')}
    <h2>얼마나 버나</h2><div class="fx"><b class="s">${meso(h.h).split(' ')[0]}</b><div><h3>한 시간에 ${meso(h.h)} 메소</h3><p>사냥 기록 ${h.H.length}번, ${Math.floor(h.m / 60)}시간 ${h.m % 60}분을 잰 평균이에요.</p></div></div>
    <h2>어디쯤인가</h2><div class="kv"><span>전투력</span><b>${cp(p.cp)}, 친구 ${SIM.maple.length}명 중 ${rank(p)}등</b></div>${rk.map(([a, b]) => `<div class="kv"><span>${a} 랭킹</span><b>${n0(b)}등</b></div>`).join('')}<div class="kv"><span>함께한 날</span><b>${n0(p.age)}일 (${p.madeT}부터)</b></div><button class="go" style="margin-top:16px" data-a="pic">사진으로 저장해서 보내기</button></div>`;
  const mx = Math.max(...p.gain.map(g => g.v)), f = new Date(p.gain[0].t).getUTCDay(), hi = p.gain.reduce((a, g, i) => g.v > p.gain[a].v ? i : a, 0), gt = g => `${md(g.t)} (${WD[new Date(g.t).getUTCDay()]}) ${g.v ? '경험치 ' + g.v.toFixed(2) + '%' : '쉰 날'}`;
  return `<div class="card hero"><h3>${esc(p.nm)}, ${p.cls} ${p.lv}. 90일 중 사냥한 날</h3><div class="big">${p.on}<small>일</small></div><p class="m">제일 길게 ${p.best}일 연달아 · 만든 지 ${n0(p.age)}일</p></div>
    <div class="card"><div class="rd"><h3>날마다 오른 경험치</h3><span>${gt(p.gain[hi])}</span></div><div class="cal">${'<span></span>'.repeat(f)}${p.gain.map((g, i) => `<button data-a="see" data-t="${gt(g)}" aria-label="${gt(g)}" class="${i === hi ? 'on' : ''}"${g.v ? ` style="background:color-mix(in oklab,var(--ac) ${Math.round(28 + 72 * Math.sqrt(g.v / mx))}%,var(--bg))"` : ''}></button>`).join('')}</div><div class="ax"><span>${md(p.gain[0].t)}</span><span>${md(p.gain[89].t)}</span></div></div>
    <div class="card"><h3>한 시간에 버는 메소</h3><p class="res">${meso(h.h)}</p><p class="m">사냥 기록 ${h.H.length}번, ${Math.floor(h.m / 60)}시간 ${h.m % 60}분 평균</p></div>
    <div class="card"><h3>장비 약한 순서</h3><table class="tb2"><tr><th>자리</th><th style="text-align:left">이름</th><th>별</th><th>잠재</th></tr>${p.weak.slice(0, 6).map(gearRow).join('')}</table><button class="b" style="margin-top:12px" data-a="gear">12개 다 보기</button></div>
    <div class="card"><h3>순위</h3><div class="kv"><span>전투력 ${cp(p.cp)}</span><b>친구 ${SIM.maple.length}명 중 ${rank(p)}등</b></div>${rk.map(([a, b]) => `<div class="kv"><span>${a} 랭킹</span><b>${n0(b)}등</b></div>`).join('')}</div>
    <div class="card"><h3>게임 안 성향</h3>${bars([...p.tr.map(([l, v]) => ({ l, v, t: v }))])}</div>
    <div class="card"><h2>${p.title}</h2><p class="m">AI가 위 숫자를 읽고 썼어요</p>${say.map(x => `<div class="sayl"><p>${x.t}</p><p class="m">${x.k} ${x.v}</p></div>`).join('')}</div><button class="go" data-a="pic">사진으로 저장해서 보내기</button>`;
};

/* ---------- 두 게임이 같이 쓰는 뼈대 ---------- */
function game(o) {
  const all = SIM[o.id]; let who = null, load = 0, tab = 'me', by = 0, timer = 0;
  GG.add({
    id: o.id, name: o.name, cat: 'PC', find: o.find, photo: P + o.id + '.jpg', css, dark: false, step: () => [who, load > 0, tab, look].join(),
    enter() { paint(); }, leave() { clearInterval(timer); who = null; load = 0; tab = 'me'; }, back() { if (who == null) return false; clearInterval(timer); who = null; load = 0; tab = 'me'; paint(); GG.draw(true); return true; },
    view() {
      if (who == null) return `<div class="in">${GG.head(o.name)}<div class="top" style="background-image:url(${IMG}${o.id}.jpg)"></div><div class="ent"><h1>${o.ask}</h1><label for="nick">${o.label}</label><input class="ip" id="nick" value="${o.ex}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button class="go" data-a="find">보기</button></div><div class="card"><h3>지난번에 본 사람</h3>${all.map((p, i) => `<button class="rw" data-a="who" data-v="${i}"><b>${p.nm}</b><span class="m">${o.sub(p)}</span></button>`).join('')}</div><p class="foot">${o.foot}</p></div>`;
      const p = all[who], hd = GG.head(esc(p.nm), `<button class="nv" data-a="other">다른 사람</button>`);
      if (load > 0) { const S = o.steps(p), k = Math.min(S.length, Math.floor(load)), f = load % 1; return `<div class="in">${hd}<div class="ld"><h1>${esc(p.nm)}의 기록을 읽고 있어요</h1>${S.map(([l, n], i) => `<div class="rw${i > k ? ' w' : ''}"><b>${l}</b><span class="m">${i < k ? (n > 1 ? n0(n) + ' / ' + n0(n) : '다 됐어요') : i === k && n > 1 ? n0(n * f) + ' / ' + n0(n) : ''}</span></div>`).join('')}<p class="foot">${o.wait}</p></div></div>`; }
      const body = tab === 'me' ? o.view(p) : tab === 'vs' ? vs() : o.hunt();
      const html = `<div class="in">${hd}${GG.tabs('tab', tab, [['me', '결과'], ['vs', '친구 비교'], ...(o.hunt ? [['hunt', '사냥 기록']] : [])])}${body}</div>${tab === 'me' ? `<div class="vz" role="group" aria-label="결과 모양 시안 고르기">${LOOK.map(([v, l]) => `<button data-a="look" data-v="${v}" class="${look === v ? 'on' : ''}"${look === v ? ' aria-current="true"' : ''}>${l}</button>`).join('')}</div>` : ''}`;
      fresh = false; return html;
    },
    drawn() { for (const e of document.querySelectorAll('.cols,.cal')) e.onpointerover = v => { const b = v.pointerType === 'mouse' && v.target.closest('button'); if (b) see(b); }; const i = $('#nick'); if (i) i.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('[data-a=find]').click(); } }; },
    act: {
      find() { const v = $('#nick').value.split('#')[0].trim(), i = all.findIndex(p => p.nm === v); if (!v) { GG.toast('이름을 적어요'); return false; } if (i < 0) GG.toast('시안이라 예시 사람으로 보여 줘요'); open(Math.max(0, i)); },
      who(v) { open(+v, tab === 'vs'); if (tab === 'vs') tab = 'me'; }, other() { g_back(); return false; },
      look(v) { look = v; GG.save('look', v); fresh = v === 'a'; paint(); }, tab(v) { tab = v; fresh = v === 'me'; paint(); }, by(v) { by = +v; },
      see(v, b) { see(b); return false; }, pic() { GG.toast('진짜 앱에서는 이 화면이 사진으로 저장돼요'); return false; },
      gear() { const p = all[who]; GG.sheet(GG.shead('장비 12개', '약한 것부터. 빨간 줄은 잠재가 에픽이거나 더 낮아요') + `<table class="tb2" style="margin-bottom:14px"><tr><th>자리</th><th style="text-align:left">이름</th><th>별</th><th>잠재</th></tr>${p.weak.map(gearRow).join('')}</table>`); return false; },
      bump(v, b) { if (b.dataset.k === 'age') { age = GG.lim(age + +v, 8, 90); GG.save('age', age); } else if (o.bump) o.bump(b.dataset.k, +v); }, ...o.act,
    },
  });
  const g_back = () => history.back();
  // 시안 셋의 바탕색: 가 · 다는 어둡게, 나와 나머지 화면은 밝게
  function paint() { document.documentElement.classList.toggle('dark', who != null && !load && tab === 'me' && look !== 'b'); }
  function open(i, quick) {
    if (who == null) GG.mark(); who = i; if (quick) { fresh = true; load = 0; paint(); return; }
    load = .01; paint(); clearInterval(timer); const S = o.steps(all[i]).length;
    timer = setInterval(() => { load += .11; if (load >= S) { clearInterval(timer); load = 0; fresh = true; paint(); GG.draw(true); } else if (GG.now() && GG.now().id === o.id) GG.draw(); }, 60);
  }
  function vs() {
    const M = o.vs, m = M[by], L = all.map((p, i) => ({ i, p, v: m.v(p) })).sort((a, b) => b.v - a.v), mx = Math.max(...L.map(x => x.v)) || 1;
    return `${GG.tabs('by', by, M.map((x, i) => [i, x.l]))}<div class="card stage"><h1>${m.win(L[0].p)}</h1><p class="m">${m.h}</p>${L.map(x => `<button class="br" data-a="who" data-v="${x.i}"><span class="${x.i === who ? 'me' : ''}">${x.p.nm}</span><i style="--w:${Math.max(1, x.v / mx * 100)}%"></i><b>${m.t(x.v, x.p)}</b></button>`).join('')}</div><p class="foot">이름을 누르면 그 사람 결과로 가요</p>`;
  }
}
const best = (p, t) => `${GG.J(p.nm, '이', '가')} ${t}`;
game({
  id: 'maple', name: '메이플스토리', find: '메이플 메이플스토리 maple 메소 넥슨', ask: '캐릭터 이름만 넣어요', label: '캐릭터 이름', ex: '졸린오리', sub: p => `${p.cls} ${p.lv}`, view: mapleView,
  steps: p => [['캐릭터 찾기', 1], ['장비 · 성향 · 랭킹', 6], ['90일 경험치', 90], ['AI가 읽는 중', 1]], wait: '처음에는 30초쯤 걸려요. 하루에 한 번만 새로 읽어요.',
  foot: '시안이에요. 사람도 숫자도 지어낸 거예요.<br>Data based on NEXON Open API',
  vs: [
    { l: '전투력', h: '템이 제일 좋은 사람', win: p => best(p, '제일 세요'), v: p => p.cp, t: v => cp(v) },
    { l: '장비 별', h: '장비 12개의 별을 다 더한 것', win: p => best(p, '별이 제일 많아요'), v: p => p.stars, t: v => v + '성' },
    { l: '사냥한 날', h: '최근 90일 중 경험치가 오른 날', win: p => best(p, '제일 자주 해요'), v: p => p.on, t: v => v + '일' },
    { l: '시간당 메소', h: '사냥 기록으로 잰 평균', win: p => best(p, '제일 잘 벌어요'), v: p => hs(p).h, t: v => meso(Math.round(v / 100) * 100) }],
  ...(() => {
    // 사냥 기록: 넥슨이 메소와 접속 시간을 안 알려 줘서, 시작할 때와 끝날 때 메소만 적으면 나머지를 계산해요
    let st = null, end = null, t0 = 0, mins = 0, last = null;
    const num = id => Math.round((parseFloat(($('#' + id) || {}).value) || 0) * 10000);
    return {
      hunt() {
        const h = hs(SIM.maple[0]), list = [...h.H].reverse().slice(0, 5).map(x => `<div class="kv"><span>${md(x.t)}, ${x.m}분</span><b>시간당 ${meso(x.v / x.m * 60)}</b></div>`).join('');
        let top = `<div class="card stage hunt"><h1>지금 메소를 적고 시작해요</h1><label class="m" for="m0">지금 메소 (억)</label><input class="ip" id="m0" inputmode="decimal" value="12.4"><button class="go" data-a="start">사냥 시작</button></div>`;
        if (st != null && end == null) top = `<div class="card stage hunt"><p class="m" style="margin:0">사냥하는 중. 시작 메소 ${meso(st)}</p><div class="big" id="ht">${GG.mmss((Date.now() - t0) / 1000)}</div><button class="go" data-a="stop">사냥 끝</button></div>`;
        if (end != null) top = `<div class="card stage hunt"><h1>끝났어요. 지금 메소는요?</h1><label class="m" for="m1">지금 메소 (억)</label><input class="ip" id="m1" inputmode="decimal" value="${((st + 33800 * mins / 60) / 10000).toFixed(2)}">${GG.step('사냥한 시간', mins, 'mins', '분')}<button class="go" data-a="done" style="margin-top:14px">계산하기</button></div>`;
        if (last) top = `<div class="card stage hunt"><p class="m" style="margin:0">${last.m}분 동안 ${meso(last.v)}</p><div class="res" style="font-size:40px">시간당 ${meso(last.v / last.m * 60)}</div><p class="m">평소 평균은 ${meso(h.h)}이에요</p><button class="go" data-a="more">또 재기</button></div>`;
        return top + `<div class="card"><h3>지난 기록</h3>${list}</div>`;
      },
      bump(k, v) { if (k === 'mins') { end = num('m1'); mins = GG.lim(mins + v * 5, 5, 600); } },
      act: {
        start() { st = num('m0'); end = null; last = null; t0 = Date.now(); }, stop() { mins = Math.max(5, Math.round((Date.now() - t0) / 60000)); if (mins === 5) { mins = 40; GG.toast('시안이라 40분 했다고 칠게요'); } end = 1; },
        done() { const v = num('m1') - st; if (v <= 0) { GG.toast('시작할 때보다 메소가 적어요'); return false; } last = { t: Date.UTC(2026, 11, 22), m: mins, v }; hunts = [...(hunts || []), last]; GG.save('hunts', hunts); st = end = null; }, more() { last = null; },
      },
    };
  })(),
});
setInterval(() => { const e = $('#ht'); if (e) { const [m, s] = e.textContent.split(':'); e.textContent = GG.mmss(+m * 60 + +s + 1); } }, 1000);
game({
  id: 'lol', name: '리그 오브 레전드', find: '롤 lol 리그오브레전드 라이엇', ask: '롤 이름만 넣어요', label: '이름 #태그', ex: '졸린오리#예시', sub: p => `${n0(p.n)}판, ${p.tier}`, view: lolView,
  steps: p => [['사람 찾기', 1], ['최근 20판', 20], ['2년 기록', p.n], ['AI가 읽는 중', 1]], wait: '처음 한 번은 2년치를 읽느라 20분쯤 걸려요. 최근 20판부터 먼저 보여 줄 거예요.',
  foot: "시안이에요. 사람도 숫자도 지어낸 거예요.<br>GGHelper isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.",
  vs: [
    { l: '시간', h: '최근 2년 동안 한 시간', win: p => best(p, '제일 오래 했어요'), v: p => p.hr, t: v => n0(v) + '시간' },
    { l: '승률', h: '모든 판', win: p => best(p, '제일 잘 이겨요'), v: p => p.wr * 100, t: v => v.toFixed(1) + '%' },
    { l: '밤', h: '밤 10시 넘어서 시작한 판', win: p => best(p, '제일 늦게 자요'), v: p => p.night * 100, t: v => Math.round(v) + '%' },
    { l: '못 끄는 사람', h: '지고 나서 바로 한 판 더 한 비율', win: p => best(p, '제일 못 꺼요'), v: p => p.goL * 100, t: v => Math.round(v) + '%' }],
});
}
