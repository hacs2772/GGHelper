/* 롤 첫 화면 탭 셋: 챔피언 · 아이템 · 새 패치. 열쇠 없이 바로 써요. 자료는 calc/lol-data.js (무거워서 롤을 열 때만), 서버가 있으면 새 패치를 저절로 받아요
   라이엇 규칙: 상대 주문 · 궁극기 시간을 재 주는 것은 넣지 않아요. 공식 그림도 안 쓰고 이름과 숫자만 보여 줘요
   이 폰에만 적는 것: lolme { fav 내 챔피언, memo {챔피언: 글}, seen 본 패치 } */
const LBK = (() => {
  const { $, esc } = GG, KEY = LBOOK.KEY, n0 = v => Math.round(v).toLocaleString('ko-KR'), P = Object.assign({ fav: [], memo: {}, seen: '' }, GG.load('lolme', {})), keep = () => GG.save('lolme', P);
  let D = null, fail = false, qc = '', qi = '', tag = '', stat = '', more = 1, pv = 0, h = 0, lv = 1, open = null, duel = null, want = false;
  const redraw = () => { if (GG.now() && GG.now().id === 'lol') GG.draw(); }, major = v => v.split('.').slice(0, 2).join('.');
  function use(d) { D = d; if (!P.seen) { P.seen = d.v; keep(); } D.by = Object.fromEntries(D.C.map(c => [c.id, c])); D.it = Object.fromEntries(D.I.map(x => [x.id, x])); D.nm = Object.fromEntries(D.I.map(x => [x.n, x])); D.up = {}; for (const x of D.I) for (const f of new Set(x.f)) (D.up[f] = D.up[f] || []).push(x); D.worth = LBOOK.worth(D.I); D.P = D.N.map(n => ({ ...n, c: n.c.filter(x => D.by[x[0]]) })); }
  const newer = (a, b) => { const A = a.split('.').map(Number), B = b.split('.').map(Number); return A[0] - B[0] || A[1] - B[1] || A[2] - B[2]; };
  function read() {
    if (D) return fresh(); fail = false; const ready = () => { const own = GG.load('lold', null); use(own && own.C && newer(own.v, LOLDATA.v) > 0 ? own : LOLDATA); fresh(); redraw(); };
    if (typeof LOLDATA !== 'undefined') return ready();
    const e = document.createElement('script'); e.src = 'calc/lol-data.js'; e.onload = ready; e.onerror = () => { e.remove(); fail = true; redraw(); }; document.head.append(e);
  }
  // 서버가 하루 몇 번 새 패치를 봐요. 새것이 있으면 받아서 이 폰에 둬요
  let asked = 0; function fresh() { if (Date.now() - asked < 36e5) return; asked = Date.now(); GG.ask('lolbook?v=' + D.v).then(r => { if (!r || !r.C || newer(r.v, D.v) <= 0) return; GG.save('lold', r); use(r); if ($('#ov').hidden && document.activeElement.tagName !== 'INPUT') redraw(); }, () => { }); }
  const wait = () => fail ? '<div class="card stage"><h1>자료를 못 읽었어요</h1><p class="m">인터넷을 확인하고 다시 눌러요</p><button class="go" data-a="lbread">다시 읽기</button></div>' : '<div class="card stage"><h1>읽는 중이에요</h1></div>';
  const from = () => `<p class="foot">패치 ${major(D.v)} 숫자예요. 라이엇이 공개한 자료에는 피해량이 없어서 여기에도 없어요. 라이엇 게임즈와 관계없는 앱이에요</p>`;

  /* ---------- 챔피언 ---------- */
  const secs = (a, k = v => LBOOK.n1(v)) => a.map(k).join(' / '), cd = (q, hs = h) => q[4] ? '충전해서 써요' : !q[1].some(x => x > 0) ? '따로 안 적혀 있어요' : secs(q[1].map(x => LBOOK.haste(x, hs))) + '초';
  const cell = c => `<button data-a="lbc" data-v="${c.id}">${c.k}${P.fav.includes(c.id) ? '<i>★</i>' : ''}</button>`, grid = L => `<div class="lcg">${L.map(cell).join('')}</div>`;
  const hits = () => { const L = LBOOK.find(D.C, qc, c => [c.k, c.id]); return L.length ? grid(L) : `<p class="m" style="padding:14px 0">"${esc(qc.trim())}" 챔피언은 없어요. 첫소리만 적어도 찾아요</p>`; };
  const box = (k, v, t) => `<input class="find" type="search" data-lb="${k}" value="${esc(v)}" placeholder="${t}" aria-label="${t}" autocomplete="off" autocorrect="off" enterkeyhint="search" style="margin-top:14px">`;
  const chips = (a, now, L) => `<div class="mcs">${L.map(([v, t]) => `<button data-a="${a}" data-v="${v}" class="${now === v ? 'on' : ''}" aria-pressed="${now === v}">${t}</button>`).join('')}</div>`;
  function champ() {
    if (!D) return wait(); const F = P.fav.map(x => D.by[x]).filter(Boolean), T = Object.values(LBOOK.TAG), L = D.C.filter(c => !tag || c.g.includes(tag));
    return `${box('c', qc, '챔피언 이름')}<div id="lbf">${qc.trim() ? hits() : ''}</div><div id="lbr"${qc.trim() ? ' hidden' : ''}><div class="card"><h3>내 챔피언</h3>${F.length ? grid(F) : '<p class="m">챔피언을 누르고 "내 챔피언에 넣기"를 누르면 여기에 모여요</p>'}</div>
<div class="card"><h3>챔피언 ${L.length}명</h3>${chips('lbtag', tag, [['', '모두'], ...T.map(t => [t, t])]).replace('class="mcs"', 'class="mcs" style="padding-top:0"')}<div style="height:12px"></div>${grid(L)}<button class="b" data-a="lbany" style="margin-top:12px">${tag ? `${tag} 중에서 ` : ''}하나 골라 줘요</button></div>
<div class="card"><h3>소환사 주문</h3>${D.S.map(([n, c, d]) => `<div class="lsp"><b>${n}</b><em>${c}초</em><small>${d}</small></div>`).join('')}</div></div>${from()}`;
  }
  const slide = (id, l, v, a, b, st, t) => `<label class="lsl"><span>${l}</span><b id="${id}v">${t}</b><input type="range" id="${id}" data-lb="${id}" min="${a}" max="${b}" step="${st}" value="${v}" aria-label="${l}"></label>`;
  const skills = c => c.q.map((q, i) => `<div class="lsk"><i>${KEY[i]}</i><div><b>${q[0]}</b><p class="lcd">${cd(q)}</p>${q[2].length ? `<p class="m">${c.p || '자원'} ${q[2].map(LBOOK.n1).join(' / ')}</p>` : ''}<p class="m">${q[3]}</p></div></div>`).join('');
  const body = c => `<div class="lst">${LBOOK.at(c, lv).map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
  const arrow = (a, b) => a === '' ? b : `${a} <span class="m">→</span> ${b}`, lines = L => L.map(x => { const g = LBOOK.good(x); return `<div class="kv"><span>${x[0]}</span><b class="${g < 0 ? 'lno' : ''}">${arrow(x[1], x[2])}</b></div>`; }).join('');
  function card(id) {
    const c = D.by[id]; open = id; const ch = D.P.map(n => [n.v, (n.c.find(x => x[0] === id) || [])[1]]).filter(x => x[1]), my = P.fav.includes(id);
    GG.sheet(GG.shead(c.k, `${c.t}${c.g.length ? `. ${c.g.join(', ')}` : ''}`) + `<div class="two"><button class="b" data-a="lbfav">${my ? '내 챔피언에서 빼기' : '내 챔피언에 넣기'}</button><button class="b" data-a="lbvs">다른 챔피언과 비교</button></div>
<div class="card"><h3>스킬 재사용 시간</h3>${slide('lbh', '스킬 가속', h, 0, 200, 5, h)}<div id="lbs">${skills(c)}</div><div class="lsk"><i>P</i><div><b>${c.v[0]}</b><p class="m">${c.v[1]}</p></div></div><p class="m">왼쪽부터 스킬 1레벨이에요. 하나만 있으면 다 같아요</p></div>
<div class="card"><h3>능력치</h3>${slide('lbl', '레벨', lv, 1, 18, 1, lv)}<div id="lbt">${body(c)}</div></div>
<div class="card"><h3>내 메모</h3><textarea class="ip lbm" data-lb="m" maxlength="400" placeholder="예: 6레벨 전에는 딜교환 하지 않기" aria-label="${c.k} 메모">${esc(P.memo[id] || '')}</textarea></div>
${ch.length ? `<div class="card"><h3>요즘 바뀐 것</h3>${ch.map(([v, L]) => `<p class="m">${major(v)} 패치</p>${lines(L)}`).join('')}</div>` : ''}`, { tall: 1 });
  }
  const back = id => { card(id); $('#sh').scrollTop = 0; };
  // 비교: 두 챔피언 숫자를 나란히
  function versus() {
    const [a, b] = duel.map(x => D.by[x]); if (!b) { GG.sheet(GG.shead(`${GG.J(a.k, '과', '와')} 누구를 비교해요?`, '', '닫기') + box('d', '', '챔피언 이름').replace('margin-top:14px', '') + `<div id="lbd" style="padding-bottom:14px">${grid(D.C.filter(c => c !== a)).replace(/data-a="lbc"/g, 'data-a="lbd"')}</div>`, { tall: 1 }); return; }
    const X = LBOOK.at(a, lv), Y = LBOOK.at(b, lv), keys = [...new Set([...X, ...Y].map(x => x[0]))], g = (L, k) => L.find(x => x[0] === k), tr = (k, u, v, w = 0) => `<tr><td>${k}</td><td class="${w > 0 ? 'lhi' : ''}">${u}</td><td class="${w < 0 ? 'lhi' : ''}">${v}</td></tr>`;
    GG.sheet(GG.shead(`${a.k}, ${b.k}`, '더 좋은 쪽이 굵어요') + `${slide('lbl', '레벨', lv, 1, 18, 1, lv)}<table class="tb2 lvs"><tr><th></th><th>${a.k}</th><th>${b.k}</th></tr>${keys.map(k => { const u = g(X, k), v = g(Y, k); return tr(k, u ? u[1] : '', v ? v[1] : '', u && v ? Math.sign(+u[1] - +v[1]) : 0); }).join('')}</table><h3 style="margin:22px 0 4px">재사용 시간 (1레벨, 다 찍었을 때)</h3>${slide('lbh', '스킬 가속', h, 0, 200, 5, h)}<table class="tb2 lvs"><tr><th></th><th>${a.k}</th><th>${b.k}</th></tr>${a.q.map((_, i) => { const t = q => q[4] ? '충전' : !q[1].some(x => x > 0) ? '없음' : [...new Set([q[1][0], q[1][q[1].length - 1]])].map(x => LBOOK.n1(LBOOK.haste(x, h))).join(' → ') + '초', z = q => q[4] || !q[1].some(x => x > 0) ? null : q[1][q[1].length - 1], u = z(a.q[i]), v = z(b.q[i]); return tr(KEY[i], t(a.q[i]), t(b.q[i]), u != null && v != null ? Math.sign(v - u) : 0); }).join('')}</table><button class="b" data-a="lbvs2" style="margin:16px 0">다른 챔피언으로 바꾸기</button>`, { tall: 1 });
  }

  /* ---------- 아이템 ---------- */
  const SF = ['공격력', '주문력', '체력', '방어력', '마법 저항력', '공격 속도', '치명타 확률', '스킬 가속', '이동 속도', '마나'];
  const has = x => x.s.map(([k, v, p]) => `${k} ${v}${p ? '%' : ''}`).join(', '), irow = (x, r = '') => `<button class="tdo" data-a="lbi" data-v="${x.id}"><span><b>${x.n}</b><small>${has(x) || x.d.slice(0, 40) || '설명 없음'}</small></span><em>${r || n0(x.c)}</em></button>`;
  const ilist = L => L.slice(0, 30 * more).map(x => irow(x)).join('') + (L.length > 30 * more ? `<button class="b" data-a="lbmore" style="margin-top:12px">더 보기 (${L.length - 30 * more}개)</button>` : '');
  const ihits = () => { const L = LBOOK.find(D.I, qi, x => [x.n, ...x.w.split(' ')]); return L.length ? ilist(L) : `<p class="m" style="padding:14px 0">"${esc(qi.trim())}" 아이템은 없어요</p>`; };
  function item() {
    if (!D) return wait(); const L = D.I.filter(x => !stat || x.s.some(s => s[0] === stat));
    return `${box('i', qi, '아이템 이름 (무대, 트포도 돼요)')}<div id="lbif">${qi.trim() ? ihits() : ''}</div><div id="lbir"${qi.trim() ? ' hidden' : ''}>${chips('lbst', stat, [['', '모두'], ...SF.map(x => [x, x.replace('마법 저항력', '마저').replace('공격 속도', '공속').replace('치명타 확률', '치명타').replace('이동 속도', '이속')])])}<div class="card"><h3>${stat || '아이템'} ${L.length}개, 비싼 순서</h3>${ilist(L)}</div></div>${from()}`;
  }
  function icard(id) {
    const x = D.it[id], w = D.worth(x), up = D.up[id] || [], f = {}; for (const i of x.f) f[i] = (f[i] || 0) + 1; const parts = Object.keys(f).map(i => D.it[i]).filter(Boolean), join = x.c - x.f.reduce((a, i) => a + (D.it[i] ? D.it[i].c : 0), 0);
    GG.sheet(GG.shead(x.n, `${n0(x.c)}골드. 되팔면 ${n0(x.x)}골드`) + `${x.s.length ? `<div class="card" style="padding-top:0"><div class="lst">${x.s.map(([k, v, p]) => `<div><span>${k}</span><b>${v}${p ? '%' : ''}</b></div>`).join('')}</div></div>` : ''}${x.d ? `<div class="card"><h3>효과</h3><p>${x.d}</p></div>` : ''}${w ? `<div class="card"><h3>값어치</h3><p class="res">능력치만 약 ${n0(w)}골드어치</p><p class="m">산 값의 ${Math.round(w / x.c * 100)}%예요. 기본 아이템 값으로 셌고 효과는 안 셌어요</p></div>` : ''}${parts.length ? `<div class="card"><h3>재료${join > 0 ? `, 합치는 값 ${n0(join)}` : ''}</h3>${parts.map(p => irow(p, f[p.id] > 1 ? `${n0(p.c)} × ${f[p.id]}` : '')).join('')}</div>` : ''}${up.length ? `<div class="card"><h3>이걸로 만드는 것 ${up.length}개</h3>${up.map(u => irow(u)).join('')}</div>` : ''}<div style="height:10px"></div>`, { tall: 1 }); $('#sh').scrollTop = 0;
  }

  /* ---------- 새 패치 ---------- */
  const MOOD = { 1: '좋아졌어요', '-1': '나빠졌어요', 0: '바뀌었어요' };
  function patch() {
    if (!D) return wait(); const n = D.P[pv] || D.P[0]; if (P.seen !== D.v) { P.seen = D.v; keep(); } const at = id => { const i = P.fav.indexOf(id); return i < 0 ? 99 : i; }, C = [...n.c].sort((a, b) => at(a[0]) - at(b[0])), mine = C.filter(x => P.fav.includes(x[0])).length;
    const one = ([id, L]) => { const m = LBOOK.mood(L); return `<div class="lpc"><button data-a="lbc" data-v="${id}"><b>${D.by[id].k}</b><span class="${m < 0 ? 'lno' : ''}">${MOOD[m]}</span></button>${lines(L)}</div>`; }, it = ([nm, L, k]) => { const x = D.nm[nm], m = LBOOK.mood(L); return `<div class="lpc"><button ${x ? `data-a="lbi" data-v="${x.id}"` : 'disabled'}><b>${nm}</b><span class="${m < 0 || k === 'out' ? 'lno' : ''}">${k === 'new' ? '새로 나왔어요' : k === 'out' ? '없어졌어요' : MOOD[m]}</span></button>${lines(L)}</div>`; };
    return `<div class="card stage"><h1>${major(n.v)} 패치에서 바뀐 것</h1><p class="m" style="margin:0">챔피언 ${n.c.length}명, 아이템 ${n.i.length}개${mine ? `. 내 챔피언도 ${mine}명 있어요` : ''}</p></div>${GG.seg('', 'lbpv', pv, D.P.map((x, i) => [i, major(x.v)]), '', '', 1).replace('<span></span>', '')}
${C.length ? `<div class="card"><h3>챔피언</h3>${C.map(one).join('')}</div>` : ''}${n.i.length ? `<div class="card"><h3>아이템</h3>${n.i.map(it).join('')}</div>` : ''}${!C.length && !n.i.length ? '<p class="m">숫자가 바뀐 것이 없어요</p>' : ''}<a href="https://www.leagueoflegends.com/ko-kr/news/tags/patch-notes/" class="b mln" target="_blank" rel="noopener">공식 패치 노트 보기</a><p class="foot">재사용 시간, 소모, 능력치, 값처럼 라이엇이 공개한 숫자를 앞 패치와 견줬어요. 피해량이 바뀐 것은 공식 패치 노트에 있어요</p>`;
  }

  document.addEventListener('input', e => {
    const k = e.target.dataset.lb, v = e.target.value; if (!k || !D) return;
    if (k === 'c') { qc = v; $('#lbf').innerHTML = v.trim() ? hits() : ''; $('#lbr').hidden = !!v.trim(); } else if (k === 'i') { qi = v; more = 1; $('#lbif').innerHTML = v.trim() ? ihits() : ''; $('#lbir').hidden = !!v.trim(); }
    else if (k === 'd') $('#lbd').innerHTML = grid((v.trim() ? LBOOK.find(D.C, v, c => [c.k, c.id]) : D.C).filter(c => c.id !== duel[0])).replace(/data-a="lbc"/g, 'data-a="lbd"');
    else if (k === 'm') { if (v.trim()) P.memo[open] = v; else delete P.memo[open]; keep(); }
    else { if (k === 'lbh') h = +v; else lv = +v; $('#' + k + 'v').textContent = v; if (duel) { const y = $('#sh').scrollTop; versus(); $('#sh').scrollTop = y; } else { const c = D.by[open]; if (k === 'lbh') $('#lbs').innerHTML = skills(c); else $('#lbt').innerHTML = body(c); } }
  });
  const act = {
    lbread() { read(); }, lbc(v) { duel = null; back(v); return false; }, lbtag(v) { tag = v; }, lbany() { const L = D.C.filter(c => !tag || c.g.includes(tag)); duel = null; back(L[GG.R(L.length)].id); return false; },
    lbfav() { const i = P.fav.indexOf(open), c = D.by[open]; if (i < 0) P.fav.push(open); else P.fav.splice(i, 1); keep(); const y = $('#sh').scrollTop; card(open); $('#sh').scrollTop = y; GG.toast(`${GG.J(c.k, '을', '를')} 내 챔피언에${i < 0 ? ' 넣었어요' : '서 뺐어요'}`); },
    lbvs() { duel = [open]; versus(); $('#sh').scrollTop = 0; return false; }, lbvs2() { duel = [duel[0]]; versus(); $('#sh').scrollTop = 0; return false; }, lbd(v) { duel = [duel[0], v]; versus(); $('#sh').scrollTop = 0; return false; },
    lbst(v) { stat = v; more = 1; }, lbmore() { more++; if (qi.trim()) { $('#lbif').innerHTML = ihits(); return false; } }, lbi(v) { icard(v); return false; }, lbpv(v) { pv = +v; },
  };
  const css = `
.lcg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:4px 0}#lbf .lcg,#lbd .lcg{padding-top:12px}.lcg button{position:relative;min-height:48px;border:0;border-radius:var(--rs);background:var(--fill);font-size:15px;font-weight:600;line-height:1.25;padding:4px 6px;word-break:keep-all}.lcg i{position:absolute;right:5px;top:3px;font-style:normal;font-size:12px;color:var(--ac)}
@media(min-width:560px){.lcg{grid-template-columns:repeat(5,1fr)}}
.lsp{display:grid;grid-template-columns:1fr auto;padding:10px 0;border-bottom:1px solid var(--line)}.lsp:last-child{border:0}.lsp em{font-style:normal;font-weight:600}.lsp small{grid-column:1/-1;font-size:14px;color:var(--mute)}
.lsl{display:grid;grid-template-columns:1fr auto;align-items:center;font-size:16px}.lsl b{font-size:19px;font-variant-numeric:tabular-nums}.lsl input{grid-column:1/-1;width:100%;height:44px;margin:0;accent-color:var(--ac)}
.lsk{display:grid;grid-template-columns:40px minmax(0,1fr);gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}.lsk:last-of-type{border:0}.lsk>i{width:40px;height:40px;border-radius:var(--rs);background:var(--fill);display:grid;place-items:center;font-style:normal;font-weight:700;font-size:18px}.lsk b{font-size:16px}.lsk p{margin:0}.lcd{font-size:19px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.lsk .m{font-size:14px;margin-top:2px}
.lst{display:grid;grid-template-columns:1fr 1fr;gap:0 20px}.lst div{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:42px;border-bottom:1px solid var(--line);font-size:15px}.lst b{font-variant-numeric:tabular-nums;font-size:16px}.lst span{color:var(--mute)}
.lbm{height:110px;padding:12px 14px;font-size:16px;font-weight:400;line-height:1.5;resize:vertical}.lvs .lhi{font-weight:700}.lvs td{color:var(--mute)}.lvs td:first-child,.lvs .lhi{color:var(--ink)}
.lpc{padding:6px 0 10px}.lpc button{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:46px;border:0;background:none;padding:0;text-align:left}.lpc button b{font-size:18px}.lpc button span{font-size:15px}.lpc .kv{font-size:15px;border:0;min-height:34px;padding:2px 0;flex-wrap:wrap;gap:0 14px}.lpc+.lpc{border-top:1px solid var(--line)}.lno{color:var(--red)}
.mln{display:flex;align-items:center;justify-content:center;color:inherit;text-decoration:none;margin-top:16px}`;
  const note = () => { const o = GG.load('on', null), v = o && o.lolv; return v && P.seen && newer(v, P.seen) > 0 ? `새 패치 ${major(v)}` : ''; };
  return { champ, item, patch, act, css, read, note, reset() { more = 1; duel = null; } };
})();
