/* 시안: 주식. 산 것은 직접 적고, 수익률과 알람은 앱이. 추천은 "조건에 맞는 종목 + 이유 + 예전에 맞은 비율".
   회사 이름도 값도 지어낸 거예요. 조건 찾기와 "예전에 맞은 비율"은 이 예시 값으로 진짜 계산해요 */
{
const IMG = 'docs/mockups/data/', $ = GG.$, n0 = v => Math.round(v).toLocaleString('ko-KR');
const N = 500, DR = .0013, CO = [['가나전자', 71200, 1], ['다라식품', 312000, 2], ['마바조선', 48500, 5], ['사아게임즈', 27300, 9], ['자차제약', 9840, 13], ['카타화학', 156500, 17], ['파하은행', 58900, 21], ['거너항공', 21450, 26], ['더러건설', 13700, 31], ['머버반도체', 187000, 34], ['서어화장품', 94300, 39], ['저처에너지', 36200, 45]].map(([nm, last, seed]) => {
  const r = SIM.rng(seed * 4447), vol = .009 + r() * .016, p = [1], v = []; let dr = 0;
  for (let i = 0; i < N; i++) { if (i % 45 === 0) dr = SIM.nor(r, .0004, DR); const x = SIM.nor(r, dr, vol); p.push(p[i] * (1 + x)); v.push(Math.exp(SIM.nor(r, 0, .35)) * (1 + 28 * Math.max(0, Math.abs(x) - vol))); }
  const k = last / p[N]; return { nm, v, p: p.slice(1).map(q => Math.round(q * k / (last > 1e5 ? 500 : last > 2e4 ? 50 : 10)) * (last > 1e5 ? 500 : last > 2e4 ? 50 : 10)) };
});
const avg = (a, i, n) => { let s = 0; for (let k = i - n + 1; k <= i; k++) s += a[k]; return s / n; }, top = (a, i, n) => Math.max(...a.slice(i - n + 1, i + 1));
const shake = (p, i) => { let s = 0; for (let k = i - 19; k <= i; k++) s += Math.abs(p[k] / p[k - 1] - 1); return s / 20 * 100; };
const RULE = [
  { l: '꾸준히 오르는', h: '석 달 동안 오르고 있고, 하루에 크게 안 흔들려요', f: (c, i) => { const g = (c.p[i] / c.p[i - 60] - 1) * 100, s = shake(c.p, i); return c.p[i] > avg(c.p, i, 20) && avg(c.p, i, 20) > avg(c.p, i, 60) && g > 5 && s < 1.5 && [`석 달 동안 ${g.toFixed(0)}% 올랐어요`, `하루에 평균 ${s.toFixed(1)}%만 움직여요`]; } },
  { l: '떨어졌다 돌아서는', h: '많이 내려온 뒤에 최근 다시 오르기 시작했어요', f: (c, i) => { const d = (1 - c.p[i] / top(c.p, i, 120)) * 100, g = (c.p[i] / c.p[i - 10] - 1) * 100; return d > 15 && g > 4 && [`제일 비쌌을 때보다 ${d.toFixed(0)}% 싸요`, `최근 2주 동안 ${g.toFixed(0)}% 올랐어요`]; } },
  { l: '갑자기 많이 사는', h: '사고파는 사람이 평소보다 확 늘고 값도 올랐어요', f: (c, i) => { const x = avg(c.v, i, 3) / avg(c.v, i, 60), g = (c.p[i] / c.p[i - 3] - 1) * 100; return x > 1.35 && g > 1 && [`평소보다 ${x.toFixed(1)}배 많이 사고팔아요`, `사흘 동안 ${g.toFixed(1)}% 올랐어요`]; } },
];
// 예전에 이 조건이 맞았을 때 한 달(20일) 뒤 올랐는지 전부 세어 봐요
for (const R of RULE) { let n = 0, up = 0; for (const c of CO) for (let i = 130, w = 0; i < N - 21; i++) if (i >= w && R.f(c, i)) { n++; up += c.p[i + 20] > c.p[i]; w = i + 20; } R.n = n; R.up = up; R.now = CO.map((c, i) => ({ i, c, why: R.f(c, N - 1) })).filter(x => x.why); }
let bn = 0, bu = 0; for (const c of CO) for (let i = 130; i < N - 21; i++) { bn++; bu += c.p[i + 20] > c.p[i]; }
const base = Math.round(bu / bn * 100), now = i => CO[i].p[N - 1];

let s = Object.assign({ tab: 'my', rule: 0, hide: false, L: [{ c: 0, b: 64800, n: 25, u: 15, d: 5 }, { c: 6, b: 61500, n: 40, u: 0, d: 10 }, { c: 3, b: 25100, n: 60, u: 20, d: 0 }, { c: 9, b: 0, n: 0, u: 5, d: 5, at: now(9) }] }, GG.load('stock', {}));
let sel = -1, nw = null;
const keep = () => GG.save('stock', s), own = x => x.n > 0, ref = x => own(x) ? x.b : x.at, rt = x => (now(x.c) / ref(x) - 1) * 100;
const sg = v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}%`, cl = v => v > 0 ? 'up' : v < 0 ? 'dn' : '', won = v => s.hide ? '가렸어요' : n0(v) + '원', dw = v => s.hide ? '' : `${v > 0 ? '+' : v < 0 ? '−' : ''}${n0(Math.abs(v))}원`;
const bell = x => [x.u ? `+${x.u}%` : '', x.d ? `−${x.d}%` : ''].filter(Boolean).join(', ');
const chart = x => {
  const p = CO[x.c].p.slice(-60), b = own(x) ? x.b : 0, all = b ? [...p, b] : p, lo = Math.min(...all), hi = Math.max(...all), W = 340, H = 150, X = i => 4 + i / 59 * (W - 8), Y = v => 10 + (hi - v) / (hi - lo || 1) * (H - 20);
  return `<div class="rd"><h3>석 달 동안 값</h3><span id="cr">지금 ${n0(p[59])}원</span></div><svg class="ch" id="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="석 달 동안의 값 그래프">${b ? `<line x1="0" x2="${W}" y1="${Y(b)}" y2="${Y(b)}" class="rf"/><text x="2" y="${Y(b) > 26 ? Y(b) - 6 : Y(b) + 16}">산 값 ${n0(b)}원</text>` : ''}<path d="M${p.map((v, i) => X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L')}"/><line id="cx" y1="0" y2="${H}" class="cx" hidden/><circle id="cd" r="4.5" cx="${X(59)}" cy="${Y(p[59])}"/></svg>`;
};
const detail = () => {
  const x = s.L[sel], v = rt(x), nm = CO[x.c].nm;
  GG.sheet(GG.shead(nm, own(x) ? `${n0(x.n)}주, 산 값 ${n0(x.b)}원` : '아직 안 산 것. 값만 보고 있어요') + `<p class="res ${cl(v)}">${sg(v)} <small>${own(x) ? dw((now(x.c) - x.b) * x.n) : '적은 날부터'}</small></p>${chart(x)}<div class="al"><h3>알람</h3>${step('이만큼 오르면', x.u, 'u', '+')}<p class="m">${x.u ? n0(ref(x) * (1 + x.u / 100)) + '원에 닿으면 알려 줘요' : '안 울려요'}</p>${step('이만큼 내리면', x.d, 'd', '−')}<p class="m">${x.d ? n0(ref(x) * (1 - x.d / 100)) + '원에 닿으면 알려 줘요' : '안 울려요'}</p></div><div class="two" style="margin:14px 0"><button class="b" data-a="del">지우기</button><button class="b" data-a="edit">${own(x) ? '산 값 고치기' : '샀어요'}</button></div>`);
  const c = $('#ch'), p = CO[x.c].p.slice(-60); c.onpointermove = c.onpointerdown = e => { const r = c.getBoundingClientRect(), i = GG.lim(Math.round((e.clientX - r.left) / r.width * 59), 0, 59), b = own(x) ? x.b : 0, all = b ? [...p, b] : p, lo = Math.min(...all), hi = Math.max(...all), X = 4 + i / 59 * 332, l = $('#cx'), d = $('#cd'); l.removeAttribute('hidden'); l.setAttribute('x1', X); l.setAttribute('x2', X); d.setAttribute('cx', X); d.setAttribute('cy', 10 + (hi - p[i]) / (hi - lo || 1) * 130); $('#cr').textContent = `${i === 59 ? '지금' : 59 - i + '일 전'} ${n0(p[i])}원`; };
};
const step = (l, v, k, m) => GG.step(l, v ? m + v : '끔', k, v ? '%' : '').replace(/data-a="bump"/g, 'data-a="al"');
const form = () => {
  const q = (nw.q || '').trim(), F = nw.c == null ? CO.map((c, i) => [c.nm, i]).filter(x => !q || x[0].includes(q)).slice(0, 4) : [];
  GG.sheet(GG.shead(nw.at >= 0 ? '산 값 고치기' : '산 주식 적기', nw.c == null ? '회사 이름을 골라요' : '') + (nw.c == null ? `<input class="ip" id="sq" value="${GG.esc(q)}" placeholder="회사 이름" aria-label="회사 이름" autocomplete="off"><div id="sl">${pickL(F)}</div>` : `<p class="res" style="margin-bottom:12px">${CO[nw.c].nm} <small>지금 ${n0(now(nw.c))}원</small></p><label class="m" for="sb">산 값 (한 주에 얼마)</label><input class="ip" id="sb" inputmode="numeric" value="${nw.b || now(nw.c)}"><label class="m" for="sn">몇 주</label><input class="ip" id="sn" inputmode="numeric" value="${nw.n || 10}"><button class="go" data-a="put" style="margin:6px 0 14px">저장</button>`), { top: nw.c == null });
  const i = $('#sq'); if (i) { i.oninput = () => { nw.q = i.value; $('#sl').innerHTML = pickL(CO.map((c, k) => [c.nm, k]).filter(x => x[0].includes(i.value.trim())).slice(0, 4)); }; }
};
const pickL = F => F.map(([n, i]) => `<button class="rw" data-a="co" data-v="${i}"><b>${n}</b><span class="m">${n0(now(i))}원</span></button>`).join('') || '<p class="m none">그런 이름은 없어요</p>';
GG.add({
  id: 'stock', name: '주식', cat: '도구', find: '주식 수익률 알람 추천 투자 증권', photo: '../docs/mockups/data/stock.jpg', keep, step: () => s.tab,
  view() {
    const L = s.L, O = L.filter(own), cost = O.reduce((a, x) => a + x.b * x.n, 0), val = O.reduce((a, x) => a + now(x.c) * x.n, 0), r = cost ? (val / cost - 1) * 100 : 0; let b = '';
    const row = x => { const v = rt(x), i = L.indexOf(x); return `<button class="rw st" data-a="see" data-v="${i}"><div><b>${CO[x.c].nm}</b><p class="m">${own(x) ? `${n0(x.n)}주 · 지금 ${n0(now(x.c))}원` : `지금 ${n0(now(x.c))}원`}</p></div><span><b class="${cl(v)}">${sg(v)}</b><p class="m">${own(x) ? dw((now(x.c) - x.b) * x.n) : '적은 날부터'}</p></span></button>`; };
    if (s.tab === 'my') b = `<div class="card hero"><h3>내 수익률</h3><div class="big ${cl(r)}">${sg(r).replace('%', '')}<small>%</small></div><p class="m">${s.hide ? '금액은 가렸어요' : `${dw(val - cost)} · 넣은 돈 ${won(cost)}`}<button class="nv" data-a="hide">${s.hide ? '금액 보기' : '금액 가리기'}</button></p></div>${O.length ? `<div class="card"><h3>산 주식</h3>${O.map(row).join('')}</div>` : ''}${L.length > O.length ? `<div class="card"><h3>보고만 있는 주식</h3>${L.filter(x => !own(x)).map(row).join('')}</div>` : ''}<button class="go" data-a="add">산 주식 적기</button>`;
    if (s.tab === 'rec') { const R = RULE[s.rule], h = Math.round(R.up / R.n * 100); b = `${GG.tabs('rule', s.rule, RULE.map((x, i) => [i, x.l]))}<div class="card"><p>${R.h}</p><div class="hit"><div class="br"><span>이 조건</span><i style="--w:${h}%"></i><b>${h}%</b></div><div class="br"><span>아무거나</span><i class="g" style="--w:${base}%"></i><b>${base}%</b></div></div><p class="m">지난 1년 반, 한 달 뒤에 값이 오른 비율이에요. 이 조건은 ${R.n}번 중 ${R.up}번 맞았어요.</p></div>${R.now.length ? R.now.map(x => { const on = L.some(y => y.c === x.i); return `<div class="card rec"><div class="rd"><h2>${x.c.nm}</h2><span>${n0(now(x.i))}원</span></div>${x.why.map(w => `<p>${w}</p>`).join('')}<button class="b" data-a="watch" data-v="${x.i}" ${on ? 'disabled' : ''}>${on ? '내 목록에 있어요' : '알람 걸고 지켜보기'}</button></div>`; }).join('') : '<p class="none m">오늘은 이 조건에 맞는 주식이 없어요</p>'}<p class="foot">조건에 맞는 것을 찾아 주는 거예요. 사라는 뜻이 아니에요.</p>`; }
    if (s.tab === 'bell') { const A = L.filter(x => x.u || x.d); b = `<div class="card">${A.map(x => { const v = rt(x), nx = [x.u ? [x.u - v, `+${x.u}%까지 ${Math.max(0, x.u - v).toFixed(1)}%`] : null, x.d ? [v + x.d, `−${x.d}%까지 ${Math.max(0, v + x.d).toFixed(1)}%`] : null].filter(Boolean).sort((a, c) => a[0] - c[0])[0]; return `<button class="rw st" data-a="see" data-v="${L.indexOf(x)}"><div><b>${CO[x.c].nm}</b><p class="m">${nx[0] <= 0 ? '닿았어요' : nx[1] + ' 남았어요'}</p></div><span><b>${bell(x)}</b></span></button>`; }).join('') || '<p class="none m">걸어 둔 알람이 없어요</p>'}</div><button class="go" data-a="test">알람이 어떻게 오는지 보기</button><p class="foot">아이폰은 홈 화면에 앱으로 추가해야 알람이 와요.</p>`; }
    return `<div class="in">${GG.head('주식')}${GG.tabs('tab', s.tab, [['my', '내 주식'], ['rec', '추천'], ['bell', '알람']])}${b}<p class="foot">시안이에요. 회사도 값도 지어낸 거예요. 12월 21일 끝난 값.</p></div>`;
  },
  act: {
    tab(v) { s.tab = v; }, rule(v) { s.rule = +v; }, hide() { s.hide = !s.hide; }, see(v) { sel = +v; detail(); return false; },
    al(v, b) { const x = s.L[sel], k = b.dataset.k; x[k] = GG.lim(x[k] + v * (x[k] + +v > 20 ? 5 : 1), 0, 100); detail(); }, del() { const x = s.L.splice(sel, 1)[0]; GG.close(); GG.toast(`${GG.J(CO[x.c].nm, '을', '를')} 지웠어요`); },
    add() { nw = { at: -1 }; form(); return false; }, edit() { const x = s.L[sel]; nw = { at: sel, c: x.c, b: x.b, n: x.n }; form(); return false; }, co(v) { nw.c = +v; form(); return false; },
    put() { const b = Math.round(+$('#sb').value.replace(/[^\d.]/g, '')), n = +$('#sn').value.replace(/[^\d.]/g, ''); if (!(b > 0 && n > 0)) { GG.toast('산 값과 몇 주인지 적어요'); return false; } if (nw.at >= 0) Object.assign(s.L[nw.at], { b, n }); else s.L.push({ c: nw.c, b, n, u: 10, d: 5 }); GG.close(); GG.toast(nw.at >= 0 ? '고쳤어요' : `${GG.J(CO[nw.c].nm, '을', '를')} 적었어요. 알람은 +10%, −5%`); },
    watch(v) { s.L.push({ c: +v, b: 0, n: 0, u: 5, d: 5, at: now(+v) }); GG.toast('5% 움직이면 알려 줘요. 알람에서 바꿔요'); },
    test() { const x = s.L.find(own) || s.L[0], e = $('#nt') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'nt' })), nm = x ? CO[x.c].nm : '가나전자', u = x && x.u || 10, f = x ? ref(x) : 70000; e.innerHTML = `<img src="icon-192.png" alt=""><div><b>${GG.J(nm, '이', '가')} +${u}%에 닿았어요</b><p>기준 ${n0(f)}원, 지금 ${n0(f * (1 + u / 100))}원</p></div>`; e.className = 'on'; GG.buzz([80, 60, 80]); clearTimeout(e.t); e.t = setTimeout(() => e.className = '', 4200); return false; },
  },
  leave() { const e = $('#nt'); if (e) e.remove(); },
  css: `
:root{--ac:#141414;--up:#cf2030;--dn:#1a5fd0}.up{color:var(--up)}.dn{color:var(--dn)}
.hero{padding:20px 0 14px}.hero .big{font-size:clamp(64px,21vw,96px)}.hero .big small{font-size:.4em;margin-left:.08em}.hero p{display:flex;align-items:center;justify-content:space-between;gap:10px}.hero .nv{height:44px;color:var(--ink);text-decoration:underline;text-underline-offset:3px}
.rw{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;border:0;border-bottom:1px solid var(--line);background:none;padding:8px 0;text-align:left}.rw:last-child{border:0}.rw b{font-size:17px}.rw span{margin-left:auto;text-align:right;flex:none}.st span b{font-size:20px;font-weight:600;font-variant-numeric:tabular-nums}
.res{font-size:30px;font-weight:700;letter-spacing:-.03em}.res small{font-size:15px;font-weight:400;letter-spacing:0;color:var(--mute)}
.ip{display:block;width:100%;height:52px;border:1px solid var(--ink);background:none;font-size:19px;font-weight:600;padding:0 14px;margin:4px 0 12px;border-radius:3px;-webkit-appearance:none;appearance:none}
.rd{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.rd span{font-size:14px;color:var(--mute);font-variant-numeric:tabular-nums}
.ch{display:block;width:100%;height:auto;touch-action:pan-y;margin:2px 0 10px;border-bottom:1px solid var(--line)}.ch path{fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round}.ch circle{fill:var(--ink);stroke:var(--bg);stroke-width:2}.ch .rf{stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 4}.ch .cx{stroke:var(--line)}.ch text{font-size:13px;fill:var(--mute);stroke:var(--bg);stroke-width:5px;paint-order:stroke}
.al h3{font-size:15px}.al .m{margin:-4px 0 6px}
.hit{margin:12px 0 8px}.br{display:grid;grid-template-columns:4.6em minmax(0,1fr) 3em;gap:10px;align-items:center;min-height:30px;font-size:15px}.br i{height:10px;background:linear-gradient(var(--ink),var(--ink)) left/var(--w) 100% no-repeat}.br i.g{background-image:linear-gradient(#a9a9a5,#a9a9a5)}.br b{text-align:right;font-weight:600}
.rec h2{font-size:21px}.rec p{font-size:16px}.rec .b{margin-top:12px}.none{padding:22px 0}
#nt{position:fixed;z-index:20;top:calc(10px + var(--st));left:10px;right:10px;max-width:460px;margin:0 auto;display:flex;gap:12px;align-items:center;background:#f4f4f2;color:#111;padding:12px 14px;border-radius:14px;box-shadow:0 10px 34px #0007;transform:translateY(-140%);transition:transform .3s}#nt.on{transform:none}#nt img{width:40px;height:40px;border-radius:9px}#nt b{font-size:15px}#nt p{font-size:15px}`,
});
}
