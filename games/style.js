/* 포커 스타일: 홀덤과 세븐포커가 같이 써요. 차례마다 내가 한 것을 한 번 누르면 버릇을 세고, 선수라면 어떻게 했을지 보여 줘요
   계산은 calc/play.js. 적은 판은 이 폰에만 (gghelper.v1.play), 카드는 안 적고 이길 확률이 좋았는지만 적어요 */
const STYLE = (() => {
  const $ = GG.$, esc = GG.esc; let tab = 'pro', ex = false, wait = false, sure = false, open = false;
  const all = () => { const p = GG.load('play', null); return p && Array.isArray(p.H) ? p : { H: [] }; };
  // c = { g 게임, st 차례, l 차례 이름, eq 이길 확률, opp 남은 상대, ready, s 그 게임의 판 (did · hid), save }
  const out = did => Object.values(did || {}).some(x => x[0] === 0);
  const row = c => { if (!c.ready) return ''; const d = c.s.did[c.st], o = out(c.s.did) && !(d && d[0] === 0); return `<span>나는</span><div class="thr" role="group" aria-label="${c.l}에서 내가 한 것">${['다이', '콜·체크', '레이즈'].map((l, i) => `<button data-a="did" data-v="${i}" class="${d && d[0] === i ? 'on' : ''}" aria-pressed="${!!(d && d[0] === i)}" ${o ? 'disabled' : ''}>${l}</button>`).join('')}</div><button class="nv" data-a="pros">선수라면?</button>`; };
  function put(c, v) {
    if (c.s.sample) return GG.toast('예시 판이라 안 적어요. 새 판에서 눌러 주세요'); if (c.eq == null) return GG.toast('계산이 끝나면 눌러 주세요');
    const d = c.s.did, was = d[c.st]; if (was && was[0] === v) delete d[c.st]; else d[c.st] = [v, Math.round(PLAY.zOf(c.eq, c.opp) * 100) / 100]; if (v === 0) for (const k in d) if (+k > c.st) delete d[k];
    if (!c.s.hid) c.s.hid = Date.now(); const P = all(), h = { t: c.s.hid, g: c.g, s: Object.keys(d).sort((a, b) => a - b).map(k => [+k, ...d[k]]) }, i = P.H.findIndex(x => x.t === h.t);
    if (i >= 0) P.H.splice(i, 1); if (h.s.length) P.H.push(h); P.H = P.H.slice(-PLAY.KEEP); GG.save('play', P); GG.buzz(); if (h.s.length && P.H.length === PLAY.NEED && i < 0) GG.toast('스무 판을 적었어요. 선수라면? 에서 내 스타일을 봐요', 4000); c.save(v === 0 || !!was && was[0] === 0);
  }

  /* ---------- 창 ---------- */
  const EX = { n: 64, in: 45, low: 30, lowin: 17, act: 96, up: 21, upw: 4, good: 31, quiet: 20, end: 32 }; // 예시: 구경은 꼭 하는 사람
  const pros = c => !c.ready || c.eq == null ? '<p class="m none">내 패를 넣으면 나와요</p>' : `${PLAY.pro(c.eq, c.opp, c.st).map(p => `<div class="pr"><div class="rd"><h3>${p.nm}</h3><b class="a${p.a}">${p.l}</b></div><p>${p.w}</p><p class="m">${p.from}</p></div>`).join('')}<p class="foot">기사와 책에 나온 스타일을 본떠서 앱이 어림한 거예요. 본인이 한 말이 아니에요. 칩은 안 보고 이길 확률과 남은 사람 수만 봐요. 앞에 아무도 안 걸었으면 다이 말고 체크해요.</p>`;
  function mine() {
    const P = all(), n = P.H.length, p = PLAY.clean(ex ? EX : PLAY.count(P.H)), on = GG.load('on', null);
    if (!p) return `<div class="card stage"><h1>스무 판을 적으면 나와요</h1><p class="m">차례마다 다이, 콜, 레이즈 중에 내가 한 것을 한 번만 눌러요.</p><div class="bar"><span>적은 판</span><i style="--w:${n / PLAY.NEED * 100}%"></i><b>${n}판</b></div><button class="b" data-a="pex" style="margin-top:14px">예시 보기</button></div>`;
    const A = !ex && P.ai && P.ai.n === n ? P.ai : null, L = PLAY.say(p);
    return `<div class="card"><p class="m">${ex ? '예시예요. 지어낸 숫자예요' : `${n}판을 적었어요`}</p><h2 class="tt">${esc(A && A.title || PLAY.title(p))}</h2>${A ? '<p class="m">아래 숫자를 AI가 읽고 썼어요</p>' : ''}${L.map(x => `<div class="sy"><p>${esc(A && A.t[x.id] || x.t)}</p><p class="m">${x.k}: ${x.v}</p></div>`).join('')}</div>${ex ? '<button class="b" data-a="pex">예시 닫기</button>' : `<div class="stack">${on && on.ai && !A ? `<button class="go" data-a="pai" ${wait ? 'disabled' : ''}>${wait ? '읽는 중' : 'AI에게 읽어 달라고 하기'}</button>` : ''}<button class="b" data-a="pclr">${sure ? '정말 다 지울까요? 한 번 더 눌러요' : '적은 판 모두 지우기'}</button></div>`}<p class="foot">좋은 패, 약한 패는 그때 이길 확률이 사람 수로 나눈 것보다 높았는지로 갈라요. 홀덤과 세븐포커를 같이 세요.</p>`;
  }
  function sheet(c) { open = true; GG.sheet(GG.shead(tab === 'pro' ? '선수라면 어떻게 할까' : '내 스타일', tab === 'pro' && c.ready ? `${c.l}, 상대 ${c.opp}명` : '') + GG.tabs('ptab', tab, [['pro', '선수라면'], ['me', '내 스타일']]) + (tab === 'pro' ? pros(c) : mine()), { tall: 1 }); }
  const act = ctx => ({
    did(v) { put(ctx(), +v); }, pros() { tab = 'pro'; ex = sure = false; sheet(ctx()); if (!GG.load('on', null)) GG.ask('on').then(r => GG.save('on', r), () => { }); }, ptab(v) { tab = v; ex = sure = false; sheet(ctx()); }, pex() { ex = !ex; sheet(ctx()); },
    pclr() { if (!sure) sure = true; else { sure = false; GG.save('play', { H: [] }); GG.toast('다 지웠어요'); } sheet(ctx()); },
    pai() { const P = all(), n = P.H.length; wait = true; sheet(ctx()); GG.ask('poker', PLAY.count(P.H)).then(r => { wait = false; if (r.ok) { const Q = all(); Q.ai = { n, title: r.title, t: r.t }; GG.save('play', Q); } else GG.toast(r.why === 'full' ? '오늘은 많이 읽었어요. 내일 다시 눌러요' : '지금은 AI가 바빠요. 조금 뒤에 다시 눌러요'); if (open) sheet(ctx()); }, () => { wait = false; GG.toast('지금 서버에 닿지 않아요'); if (open) sheet(ctx()); }); },
  });
  const css = `
.did{display:flex;align-items:center;gap:10px;padding:10px 0 4px}.did:empty{display:none}.did>span{font-size:15px;font-weight:600;flex:none}.did .nv{height:44px;color:var(--ink);text-decoration:underline;text-underline-offset:3px}
.thr{flex:1;display:grid;grid-template-columns:4fr 5fr 5fr}.thr button{min-height:44px;border:1px solid var(--line);margin-right:-1px;background:none;font-weight:600;font-size:15px;padding:0 2px;white-space:nowrap}.thr .on{background:var(--btn);color:var(--btni);position:relative}.thr button:disabled{opacity:.35}
.pr{padding:14px 0;border-bottom:1px solid var(--line)}.pr h3{font-size:18px}.pr .m{margin-top:3px}.rd{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.rd b{font-size:19px;white-space:nowrap}.a0{color:var(--mute)}.a2{color:#ff7a70}
.tt{font-size:26px;margin:2px 0 6px}.sy{padding:13px 0;border-bottom:1px solid var(--line)}.sy:last-child{border:0}`;
  return { row, out, act, css, close() { open = false; } };
})();
