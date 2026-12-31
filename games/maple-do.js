/* 메이플 첫 화면 탭 셋: 할 일 · 주간 보스 · 이벤트. 이름 찾기나 열쇠 없이 바로 써요. 날짜와 결정석 값은 calc/maple-do.js
   적은 것은 이 폰에만: mdo { c: [{ nm, lv, t: {할 일: [때, 몇 번]}, b: {보스: {d, n, at}}, own: [{id, nm, p}], off: [안 하는 것] }], i 지금 캐릭터, all 캐릭터가 같이 쓰는 할 일, price 직접 적은 값, wk {주: 번 메소} } */
const MAPDO = (() => {
  const { esc, $ } = GG, { say } = MESO, P = Object.assign({ c: [], i: 0, all: {}, price: {}, wk: {} }, GG.load('mdo', {})), now = () => Date.now();
  const fresh = (nm, lv) => ({ nm, lv, t: {}, b: {}, own: [], off: [] });
  if (!Array.isArray(P.c)) P.c = []; P.c = P.c.filter(c => c && typeof c === 'object').map(c => Object.assign(fresh('', 260), c)); if (!P.c.length) P.c = [fresh('', 260)];
  const me = () => P.c[P.i] || P.c[P.i = 0], keep = () => { P.wk[MDO.at('w', now())] = sums().got; for (const k of Object.keys(P.wk).sort((a, b) => a - b).slice(0, -12)) delete P.wk[k]; GG.save('mdo', P); };
  const title = (c, i) => esc(c.nm || (P.c.length > 1 ? `${i + 1}번 캐릭터` : '내 캐릭터')), WHEN = { d: '오늘', w: '이번 주', m: '이번 달' };

  /* ---------- 할 일 ---------- */
  const tasks = c => [...MDO.T.map(t => ({ ...t, max: MDO.max(t, c.lv) })).filter(t => t.max && !c.off.includes(t.id)), ...c.own.map(t => ({ ...t, max: 1, own: 1 }))];
  const box = (c, t) => t.all ? P.all : c.t, did = (c, t) => Math.min(t.max, MDO.done(box(c, t)[t.id], t.p, now()));
  const row = (c, t) => { const n = did(c, t); return `<button class="tdo" data-a="mdo" data-v="${t.id}" aria-pressed="${n >= t.max}"><i></i><span><b>${esc(t.nm)}</b>${t.s || t.all && P.c.length > 1 ? `<small>${t.s}${t.all && P.c.length > 1 ? '. 캐릭터 하나만 해도 돼요' : ''}</small>` : ''}</span>${t.max > 1 ? `<em>${n} / ${t.max}</em>` : ''}</button>`; };
  const open = c => tasks(c).filter(t => did(c, t) < t.max), boss = c => MDO.boss(c.b, P.price, now());
  const who = () => `<div class="mcs">${P.c.map((c, i) => `<button data-a="mwho" data-v="${i}" class="${i === P.i ? 'on' : ''}" aria-pressed="${i === P.i}">${title(c, i)} <small>${c.lv}</small></button>`).join('')}<button data-a="medit">${P.c.length > 1 || me().nm ? '고치기' : '이름 · 레벨 적기'}</button></div>`;
  function todo() {
    const c = me(), T = tasks(c), t = now(), L = p => T.filter(x => x.p === p), n = open(c).filter(x => x.p === 'd').length, B = boss(c).filter(x => !x.cut && x.p === 'w'), bn = B.filter(x => x.ok).length, E = evs().filter(x => x.d < 4);
    const part = (p, more = '') => L(p).length || more ? `<div class="card"><div class="rd"><h3>${WHEN[p]}</h3><span>${MDO.span(MDO.left(p, t))} 뒤에 새로 열려요</span></div>${L(p).map(x => row(c, x)).join('')}${more}</div>` : '';
    return `${who()}<div class="card stage"><h1>${!L('d').length ? '오늘 할 일이 없어요' : n ? `오늘 ${n}개 남았어요` : '오늘 할 일을 다 했어요'}</h1><p class="m" style="margin:0">한 것을 눌러요. 밤 12시가 지나면 저절로 새로 열려요</p></div>
${E.length ? `<button class="tdo" data-a="room" data-v="event"><span><b>${E.length > 1 ? `곧 끝나는 이벤트 ${E.length}개` : esc(E[0].nm)}</b><small>${E.length > 1 ? esc(E.slice(0, 2).map(x => x.nm).join(', ')) : MDO.when(E[0].d)}</small></span><em>보기</em></button>` : ''}
${part('d')}${part('w', `<button class="tdo" data-a="room" data-v="boss" ${B.length && bn >= B.length ? 'aria-pressed="true"' : ''}><i></i><span><b>주간 보스</b><small>${B.length ? '잡은 보스와 번 메소' : '잡는 보스를 고르면 메소를 세어 줘요'}</small></span><em>${B.length ? `${bn} / ${B.length}` : '고르기'}</em></button>`)}${part('m')}<button class="b" data-a="mpick" style="margin-top:16px">할 일 더하기 · 빼기</button><p class="foot">일일은 밤 12시, 주간은 목요일 밤 12시, 월간은 1일에 새로 열려요 (넥슨 공식 안내)</p>`;
  }
  let bad = '', every = 'd';
  const pick = () => { const c = me(), L = MDO.T.map(t => ({ ...t, n: MDO.max(t, c.lv) })); GG.sheet(GG.shead('할 일 더하기 · 빼기', '안 하는 것은 꺼요', '다 됐어요') + `<div class="card" style="padding-top:0"><label class="m" for="mown">내가 하는 다른 일</label><input class="ip" id="mown" maxlength="30" autocomplete="off" enterkeyhint="done" placeholder="예: 출석 도장">${bad ? `<p class="er" role="alert">${bad}</p>` : ''}${GG.seg('언제 해요?', 'mevery', every === 'd' ? 0 : 1, [[0, '날마다'], [1, '주마다']])}<button class="go" data-a="madd">더하기</button></div>
${c.own.length ? `<div class="card"><h3>내가 더한 것</h3>${c.own.map((x, i) => `<div class="kv"><span>${esc(x.nm)} <small>${x.p === 'd' ? '날마다' : '주마다'}</small></span><button class="x" data-a="mdel" data-v="${i}" aria-label="${esc(x.nm)} 지우기">지우기</button></div>`).join('')}</div>` : ''}
<div class="card"><h3>정해진 할 일</h3>${L.map(t => t.n ? GG.seg(t.nm, 'moff', c.off.includes(t.id) ? 0 : 1, [[0, '빼기'], [1, '넣기']], t.id) : `<div class="kv"><span class="m">${t.nm}</span><b class="m">레벨 ${t.lv || t.max[0]}부터</b></div>`).join('')}</div>`, { tall: 1 }); const e = $('#mown'); e.onkeydown = v => { if (v.key === 'Enter' && !v.isComposing) { v.preventDefault(); $('[data-a=madd]').click(); } }; };
  const redo = f => { const y = $('#sh').scrollTop; f(); $('#sh').scrollTop = y; };
  const edit = () => { const c = me(); GG.sheet(GG.shead(P.c.length > 1 ? title(c, P.i) : '내 캐릭터', '레벨에 맞는 할 일만 보여 줘요', '') + `<label class="m" for="mnm">이름 (안 적어도 돼요)</label><input class="ip" id="mnm" maxlength="12" autocomplete="off" value="${esc(c.nm)}" placeholder="캐릭터 이름"><label class="m" for="mlv">레벨</label><input class="ip" id="mlv" inputmode="numeric" maxlength="3" autocomplete="off" value="${c.lv}"><button class="go" data-a="msave">저장</button><button class="b" data-a="mnew" style="margin-top:8px">캐릭터 하나 더 넣기</button>${P.c.length > 1 ? '<button class="b" data-a="mout" style="margin-top:8px">이 캐릭터 빼기</button>' : ''}<div style="height:12px"></div>`); };
  const read = () => { const c = me(), lv = parseInt($('#mlv').value, 10); c.nm = $('#mnm').value.replace(/\s/g, ''); if (lv > 0) c.lv = Math.min(300, lv); };

  /* ---------- 주간 보스 ---------- */
  const sums = () => MDO.total(P.c.map(boss));
  function bosses() {
    const c = me(), L = boss(c), a = sums(), my = MDO.total([L]), w = MDO.at('w', now()), past = Object.entries(P.wk).map(([k, v]) => [w - k, v]).filter(x => x[0] > 0 && x[0] < 9 && x[1] > 0).sort((x, y) => x[0] - y[0]), cut = L.filter(x => x.cut).length, many = P.c.length > 1;
    if (!P.c.some(x => boss(x).length)) return `${who()}<div class="card stage"><h1>어떤 보스를 잡아요?</h1><p class="m">한 번 골라 두면 이번 주에 번 메소를 세어 줘요. 여럿이 잡으면 나눠서 세요</p><button class="go" data-a="bpick">보스 고르기</button></div>${foot}`;
    const line = x => `<button class="tdo" data-a="bdo" data-v="${x.id}" aria-pressed="${x.ok}"><i></i><span><b>${x.b.nm} ${x.d}</b><small>${[x.n > 1 && `${x.n}명이 나눠요`, x.p === 'm' && '한 달에 한 번', x.cut && '12마리가 넘어서 안 세요'].filter(Boolean).join('. ') || '혼자 잡아요'}</small></span><em>${x.v ? say(x.v) : '값 모름'}</em></button>`;
    return `${who()}<div class="card stage"><p class="m" style="margin:0">이번 주에 번 메소${many ? ' (캐릭터 모두)' : ''}</p><p class="msum">${say(a.got)}</p><div class="mbar"><i style="width:${a.all ? a.got / a.all * 100 : 0}%"></i></div><p class="m" style="margin:0">다 잡으면 ${say(a.all)}. ${MDO.span(MDO.left('w', now()))} 남았어요</p></div>
<div class="card"><div class="rd"><h3>${title(c, P.i)}</h3><span>${L.length ? `${my.k} / ${my.n}마리, ${say(my.got)}` : ''}</span></div>${L.length ? L.map(line).join('') : '<p class="m">이 캐릭터가 잡는 보스를 골라요</p>'}${cut ? `<p class="m" style="margin-top:10px">한 캐릭터는 한 주에 ${MDO.CAP}마리까지 잡아요. 비싼 것부터 셌어요</p>` : ''}${a.over ? `<p class="m" style="margin-top:10px">결정석은 메이플 ID 하나에 한 주 ${MDO.WORLD}개까지 팔아요. ${a.over}개는 못 팔아요</p>` : ''}<button class="${L.length ? 'b' : 'go'}" data-a="bpick" style="margin-top:14px">${L.length ? '보스 바꾸기' : '보스 고르기'}</button></div>
${past.length ? `<div class="card"><h3>지난주들</h3>${ME.bars([[0, a.got], ...past].map(([k, v]) => ({ l: k ? k === 1 ? '지난주' : `${k}주 전` : '이번 주', v, t: say(Math.round(v / 1e7) * 1e7) })))}</div>` : ''}${foot}`;
  }
  const foot = '<p class="foot">결정석 값은 넥슨 공식 업데이트 글 (2026년 11월) 숫자예요. 값이 다르면 보스 바꾸기에서 직접 고쳐요</p>';
  let money = null; // 값을 고치는 중인 보스
  function picks() {
    const c = me(), one = b => { const x = c.b[b.id], k = x && b.id + ':' + x.d, full = x && (P.price[k] || b.V[x.d]); return `<div class="bsp${x ? ' on' : ''}"><div class="rd"><b>${b.nm}</b><span>${b.p === 'm' ? '한 달에 한 번. ' : ''}${b.lv}부터</span></div><div class="mcs">${b.D.map(d => `<button data-a="bset" data-v="${b.id}" data-k="${d}" class="${x && x.d === d ? 'on' : ''}" aria-pressed="${!!(x && x.d === d)}">${d}</button>`).join('')}</div>${x ? GG.step('몇 명이 잡아요?', x.n || 1, 'b:' + b.id, '명') + (money === b.id ? PRICE.field('bs', `결정석 값 (혼자 잡았을 때)`, full ? say(full * 1e4) : '') + '<button class="go" data-a="bval" style="margin-bottom:12px">저장</button>' : `<div class="kv"><span class="m">결정석 값</span><b>${full ? say(full * 1e4) : '모르는 값이에요'}</b><button class="x" data-a="bmoney" data-v="${b.id}">${full ? '고치기' : '적기'}</button></div>`) : ''}</div>`; }, n = Object.keys(c.b).filter(id => MDO.by[id] && MDO.by[id].p === 'w').length;
    GG.sheet(GG.shead('보스 고르기', `한 주에 ${MDO.CAP}마리까지. 지금 ${n}마리 골랐어요`, '다 됐어요') + MDO.B.filter(b => b.lv <= c.lv || c.b[b.id]).reverse().map(one).join('') + (MDO.B.some(b => b.lv > c.lv && !c.b[b.id]) ? `<p class="foot">레벨 ${c.lv}이 못 들어가는 보스는 뺐어요</p>` : '') + '<div style="height:12px"></div>', { tall: 1 });
  }

  /* ---------- 이벤트 ---------- */
  let E = GG.load('mev', null); if (!E || !Array.isArray(E.L) || !(E.at > MDO.EV.at)) E = MDO.EV;
  const evs = () => MDO.events(E.L, now()), day = t => { const d = new Date(t + 9 * 36e5); return `${d.getUTCFullYear()}년 ${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`; }, md = e => `${Math.floor(e / 100) % 100}월 ${e % 100}일`;
  const link = '<a href="https://maplestory.nexon.com/News/Event" class="b mln" target="_blank" rel="noopener">메이플 홈페이지에서 보기</a>';
  function event() {
    const L = evs(); if (!L.length) return `<div class="card stage"><h1>적어 둔 이벤트가 다 끝났어요</h1><p class="m">새 이벤트는 홈페이지에 있어요</p>${link}</div>`;
    return `<div class="card stage"><h1>${L[0].d < 8 ? `${esc(L[0].nm)}, ${MDO.when(L[0].d)}` : '이번 주에 끝나는 이벤트는 없어요'}</h1><p class="m" style="margin:0">빨리 끝나는 것부터예요. 보상은 끝나기 전에 받아요</p></div><div class="card">${L.map(x => `<div class="kv"><span>${/^https:\/\/maplestory\.nexon\.com\//.test(x.u || '') ? `<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.nm)}</a>` : esc(x.nm)} <small>${md(x.e)}까지</small></span><b class="${x.d < 8 ? 'mhot' : ''}">${MDO.when(x.d)}</b></div>`).join('')}</div>${link}<p class="foot">${day(E.at)}에 메이플 홈페이지에서 옮겨 적었어요</p>`;
  }
  // 서버에 넥슨 열쇠가 있으면 하루 한 번 새 목록으로
  const renew = () => { if (E.got && now() - E.got < 864e5) return; GG.ask('mevent').then(r => { if (!r || !Array.isArray(r.L) || !r.L.length) return; E = { at: now(), got: now(), L: r.L }; GG.save('mev', E); if (GG.now() && GG.now().id === 'maple') GG.draw(); }, () => { }); };

  const act = {
    mwho(v) { P.i = +v; keep(); }, medit() { edit(); return false; }, msave() { read(); keep(); GG.close(); }, mnew() { read(); const c = me(); P.c.push(fresh('', c.lv)); P.i = P.c.length - 1; keep(); edit(); $('#mnm').focus({ preventScroll: true }); },
    mout() { const i = P.i, c = P.c.splice(i, 1)[0]; P.i = Math.max(0, i - 1); keep(); GG.close(); GG.toast(`${GG.J(c.nm || '캐릭터', '을', '를')} 뺐어요`, 0, () => { P.c.splice(i, 0, c); P.i = i; keep(); }); },
    mdo(v) { const c = me(), t = tasks(c).find(x => x.id === v); if (!t) return; const n = did(c, t); box(c, t)[v] = [MDO.at(t.p, now()), n >= t.max ? 0 : n + 1]; keep(); GG.buzz(); },
    mpick() { bad = ''; pick(); return false; }, mevery(v) { every = +v ? 'w' : 'd'; const was = $('#mown').value; redo(pick); $('#mown').value = was; return false; },
    madd() { const c = me(), nm = $('#mown').value.trim(); bad = nm ? c.own.length >= 20 ? '스무 개까지만 넣어요' : '' : '할 일을 적어요'; if (!bad) { c.own.push({ id: 'o' + now().toString(36), nm, p: every }); keep(); GG.toast(`${GG.J(nm, '을', '를')} 넣었어요`); } pick(); },
    mdel(v) { const c = me(), x = c.own.splice(+v, 1)[0]; keep(); redo(pick); GG.toast(`${GG.J(x.nm, '을', '를')} 지웠어요`, 0, () => { c.own.splice(+v, 0, x); keep(); if (!$('#ov').hidden && $('#mown')) redo(pick); }); },
    moff(v, b) { const c = me(), k = b.dataset.k; c.off = +v ? c.off.filter(x => x !== k) : [...c.off, k]; keep(); redo(pick); },
    bdo(v) { const x = me().b[v], n = MDO.at(MDO.by[v].p, now()); x.at = x.at === n ? 0 : n; keep(); GG.buzz(); },
    bpick() { money = null; picks(); return false; }, bset(v, b) { const c = me(), d = b.dataset.k, x = c.b[v]; money = null; if (x && x.d === d) delete c.b[v]; else c.b[v] = { n: x ? x.n : 1, at: x ? x.at : 0, d }; keep(); redo(picks); },
    bmoney(v) { money = v; redo(picks); $('#px-bs').focus({ preventScroll: true }); return false; }, bval() { const x = me().b[money], n = MESO.read($('#px-bs').value); if (n == null) { GG.toast('값을 못 읽었어요. 1억 2,000만처럼 적어요'); return false; } P.price[money + ':' + x.d] = n / 1e4; money = null; keep(); redo(picks); },
  };
  const bump = (v, k) => { const x = me().b[k.slice(2)]; if (x) { x.n = GG.lim((x.n || 1) + +v, 1, 6); keep(); redo(picks); } };
  // 첫 화면 그림에 적는 한 줄. 한 번이라도 써 본 사람만
  const note = () => { if (!GG.load('mdo', 0)) return ''; const D = P.c.flatMap(c => open(c).filter(t => t.p === 'd')), n = D.filter((t, i) => !t.all || D.findIndex(x => x.id === t.id) === i).length; /* 같이 쓰는 일은 한 번만 */ const e = MDO.events(E.L, now()).filter(x => x.d === 0).length; return (n ? `할 일 ${n}개 남았어요` : '할 일을 다 했어요') + (e ? `<br>이벤트 ${e}개가 오늘 끝나요` : ''); };
  const css = `
.tdo[aria-pressed=true] i{box-shadow:none;background:var(--ac) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 28' fill='none' stroke='%23fff' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M8 14.5l4.2 4.2L20 10.5'/%3E%3C/svg%3E")}.tdo[aria-pressed=true] b{color:var(--mute);font-weight:400}.tdo:active{opacity:.6}
.mbar{height:8px;border-radius:4px;background:var(--fill);overflow:hidden;margin-bottom:10px}.mbar i{display:block;height:8px;background:var(--ac);border-radius:4px}
.bsp{padding:14px 0;border-bottom:1px solid var(--line)}.bsp .mcs{padding-top:8px}.bsp .rd b{font-size:17px}.bsp .kv{border:0}
.kv small{font-size:14px;color:var(--mute)}.mhot{color:var(--red)}.mln{display:flex;align-items:center;justify-content:center;color:inherit;text-decoration:none;margin-top:16px}`;
  return { todo, bosses, event, act, bump, note, css, renew, chars: () => P.c.map(c => c.nm).filter(Boolean) };
})();
