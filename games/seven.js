/* 세븐포커: 내 카드와 남들이 펼친 카드를 누르면 이길 확률 (계산은 calc/seven.js)
   숨긴 카드는 넣자마자 가려요. 펼친 카드는 모두가 보는 거라 안 가려요. 칩 · 돈 계산은 하지 않아요 */
{
const { $, calm, buzz } = GG, E = GGEngine, { RK, SU, SUN, CAT } = E, KEY = 'seven', HID = [0, 1, 6];
const pf = x => x > 0 && x < .05 ? '<0.1' : x > 99.95 && x < 100 ? '>99.9' : x > 0 && x < 1 || x >= 99.5 && x < 100 ? x.toFixed(1) : String(Math.round(x));
const mini = c => `<span class="mc s${c & 3}">${RK[c >> 2]}${SU[c & 3]}</span>`, cname = c => `${RK[c >> 2]} ${SUN[c & 3]}`;
const blank = (n, four, suit) => ({ n, four, suit, first: [null, null, null, null], tag: null, me: Array(7).fill(null), op: Array.from({ length: n - 1 }, () => [null, null, null, null]), folds: {}, dead: [], skip: 0, hide: false, at: 0, did: {}, hid: 0 });
// 처음 연 사람이 눌러 보는 예시 판: K 원페어를 숨기고 있고, 네 장까지 받았어요
const sample = () => { const c = t => t.split(' ').map(E.C), s = blank(4, true, true); s.me.splice(0, 4, ...c('Ks Kd 9h 4c')); s.dead = c('6d'); [['10h', 'Jh'], ['8c', '3s'], ['Ad', '7d']].forEach((a, i) => s.op[i].splice(0, 2, ...a.map(E.C))); s.folds = { 1: true }; return Object.assign(s, { sample: true }); };
const good = s => s && Number.isInteger(s.n) && s.n >= 2 && s.n <= 6 && Array.isArray(s.me) && s.me.length === 7 && Array.isArray(s.op) && s.op.length === s.n - 1 && Array.isArray(s.first) && Array.isArray(s.dead) && s.did ? s : null;
let S = null, big = true, hist = [], job = 0, eq = null, P = null;
const on = () => GG.now() && GG.now().id === KEY, save = () => GG.save(KEY, S), picking = () => S.four && S.me[0] == null, going = () => [...S.first, ...S.me].some(c => c != null);
const liveOp = () => S.op.map((_, i) => i).filter(i => !S.folds[i]), mine = () => S.me.filter(c => c != null), hidden = () => picking() ? S.first.filter(c => c != null) : HID.map(i => S.me[i]).filter(c => c != null);
const used = () => [...(picking() ? S.first : S.me), ...S.op.flat(), ...S.dead].filter(c => c != null);
// 받는 순서: 내 카드 → 남아 있는 상대가 펼친 카드 → 다음 장
const order = () => { if (picking()) return [0, 1, 2, 3].map(i => ({ k: 'first', i })); const o = [{ k: 'me', i: 0 }, { k: 'me', i: 1 }]; for (let r = 0; r < 4; r++) { o.push({ k: 'me', i: 2 + r }); if (r >= S.skip) for (const p of liveOp()) o.push({ k: 'op', p, i: r }); } o.push({ k: 'me', i: 6 }); return o; };
const get = s => s.k === 'op' ? S.op[s.p][s.i] : S[s.k][s.i], set = (s, c) => { if (s.k === 'op') S.op[s.p][s.i] = c; else S[s.k][s.i] = c; }, next = () => order().find(s => get(s) == null);
const cnt = () => mine().length, street = () => Math.max(0, cnt() - 3);
const hiding = () => S.hide && hidden().length > 0;
function mut(f) { hist.push(JSON.stringify(S)); if (hist.length > 80) hist.shift(); f(); S.sample = false; S.at = Date.now(); render(); }
function put(s, c) { const secret = s.k === 'first' || s.k === 'me' && HID.includes(s.i), first = secret && !S.hide; mut(() => { set(s, c); if (s.k === 'first') S.tag = null; if (secret && (s.k === 'me' || S.first.every(x => x != null))) S.hide = true; }); buzz(); if (first && S.hide && !(+GG.load('tip', 0) > 1)) { GG.save('tip', (+GG.load('tip', 0) || 0) + 1); GG.toast('카드를 꾹 누르면 잠깐 보여요', 5000); } }

// 내가 버린 카드도 남들은 몰라요. 그래서 자판에서 흐리게 안 하고, 누르면 흔들려요
function keys(act, cur) {
  const u = new Set(used()), veil = hiding() ? new Set([...hidden(), ...S.dead]) : null, narrow = matchMedia('(max-width:560px)').matches; let g = '';
  for (let s = 0; s < 4; s++) { if (narrow && s) g += '<span class="sp"></span>'; for (let r = 12; r >= 0; r--) { const c = r * 4 + s, m = veil && veil.has(c) && c !== cur; g += `<button class="s${s}" data-a="${act}" data-c="${c}" ${u.has(c) && c !== cur && !m ? 'disabled' : ''}${m ? ' data-mine="1"' : ''} aria-label="${cname(c)}">${RK[r]}<i>${SU[s]}</i></button>`; } if (narrow) g += '<span></span>'; }
  return `<div class="kp">${g}</div>`;
}
const face = c => `<span class="ix">${RK[c >> 2]}<i>${SU[c & 3]}</i></span><span class="pip">${SU[c & 3]}</span>`;
const TAG = { d: '버려요', o: '펼쳐요', h: '숨겨요' };

/* ---------- 화면 ---------- */
const HTML = () => `<div class="in tb sv">${GG.head('세븐포커', `<b class="hpct" id="hpct"></b><button class="nv" data-a="launch">${S.n}명 바꾸기</button><button class="nv" data-a="guide">족보</button>`)}
<div class="cols"><div><section class="felt" aria-label="탁자"><div class="ops" id="ops"></div><p class="hint" id="left"></p><div class="cards" id="cards"></div><div class="blab" id="blab"></div></section>
<section class="res"><div class="rl"><p><b>이길 확률</b> <span class="m" id="sub"></span></p><button class="b eye" id="eye" data-a="eye">내 패 가리기</button></div><div id="pct">?</div></section>
<div class="wtl" aria-hidden="true"><span class="w" id="bw"></span><span class="t" id="bt"></span><span class="l" id="bl"></span></div><section class="did" id="did"></section>
<section class="pad" id="pad" aria-label="카드 자판"><div class="padh"><b id="phint"></b><button class="nv" data-a="undo" id="undo">되돌리기</button><button class="nv" id="nexth" data-a="nexth">다음 판</button></div><div id="kp"></div></section></div>
<div class="info"><div class="card made" id="mine"><span class="m">지금 내 패</span><p class="hidn m">가려 뒀어요. 카드를 꾹 누르면 잠깐 보여요</p><h2 id="made"></h2></div>
<div class="card" id="whoc"><h3>상대마다 나를 이길 확률</h3><div id="who"></div></div>
<div class="card" id="distc"><h3>일곱 장을 다 받았을 때 내 족보</h3><div id="dist"></div></div></div></div></div>`;
function render() {
  if (!$('.sv')) return; const nx = next(), pick = picking(), out = STYLE.out(S.did), left = liveOp().length, h = hiding();
  $('#ops').innerHTML = S.op.map((o, i) => `<div class="op${S.folds[i] ? ' x' : ''}"><button class="chip c${i % 5 + 1}${S.folds[i] ? ' out' : ''}" data-a="fold" data-v="${i}" aria-label="상대 ${i + 1} ${S.folds[i] ? '다이 취소' : '다이'}">${i + 1}</button><button class="ocs" data-a="opc" data-v="${i}" aria-label="상대 ${i + 1} 펼친 카드 바꾸기">${o.map((c, r) => c == null ? `<i class="oc${nx && nx.k === 'op' && nx.p === i && nx.i === r ? ' nx' : ''}"></i>` : `<i class="oc f s${c & 3}">${RK[c >> 2]}<u>${SU[c & 3]}</u></i>`).join('')}</button></div>`).join('');
  $('#left').textContent = S.sample ? '예시 판이에요. ‘다음 판’을 누르면 내 판을 시작해요' : `상대 ${left}명 남음 · 다이하면 그 칩을 눌러요`;
  const slot = (c, k, i, lab, hid) => c == null ? `<button class="slot empty${nx && nx.k === k && nx.i === i ? ' nx' : ''}" data-a="slot" data-k="${k}" data-v="${i}" aria-label="${lab} 자리"></button>` : `<button class="slot s${c & 3}${hid ? ' hole' : ''}" data-a="slot" data-k="${k}" data-v="${i}" aria-label="${hid ? '숨긴 카드, 꾹 누르면 보기' : `${lab} ${cname(c)}`}">${hid ? `<span class="f">${face(c)}</span>` : face(c)}</button>`;
  $('#cards').innerHTML = pick ? S.first.map((c, i) => slot(c, 'first', i, '받은 카드', true)).join('') : S.me.map((c, i) => slot(c, 'me', i, HID.includes(i) ? '숨긴 카드' : '펼친 카드', HID.includes(i))).join('');
  $('#blab').innerHTML = pick ? (S.tag ? S.tag.map((t, i) => `<button data-a="tag" data-v="${i}" class="t${t}">${TAG[t]}</button>`).join('') : '') : ['숨김', '숨김', '펼침', '펼침', '펼침', '펼침', '숨김'].map(t => `<span>${t}</span>`).join(''); $('.sv').dataset.first = pick ? 1 : '';
  const ready = pick && S.tag, end = !nx && !pick, done = ready || end || out || !left;
  $('#phint').textContent = out ? '다이했어요. 다음 판을 눌러요' : !left ? '모두 다이했어요' : pick ? S.first.every(c => c != null) ? S.tag ? '이게 제일 유리해요' : '계산 중' : S.first.every(c => c == null) ? '처음 받은 네 장을 눌러요' : `${S.first.filter(c => c == null).length}장 더 눌러요` : end ? '판 끝! 다음 판을 눌러요' : nx.k === 'op' ? `${GG.J('상대 ' + (nx.p + 1), '이', '가')} 펼친 카드` : nx.i < 2 ? '내가 숨긴 카드 두 장' : nx.i === 6 ? '마지막 숨긴 카드' : `내 ${nx.i + 1}번째 카드 (펼침)`;
  $('#kp').innerHTML = ready ? '<button class="go" data-a="ok">이대로 해요</button><p class="m" style="margin-top:8px">바꾸고 싶으면 카드 아래 글자를 눌러요</p>' : done || pick && S.first.every(c => c != null) ? '' : keys('key');
  const sk = !done && nx && nx.k === 'op', nb = $('#nexth'); nb.dataset.a = sk ? 'skip' : 'nexth'; nb.textContent = sk ? '건너뛰기' : '다음 판';
  $('#pad').classList.toggle('done', !!(done && !ready)); $('#undo').disabled = !hist.length;
  document.body.classList.toggle('hid', h); const e = $('#eye'); e.hidden = !hidden().length; e.textContent = h ? '숨긴 카드 보기' : '숨긴 카드 가리기'; save(); calc(); did();
}
const ctx = () => ({ g: KEY, st: street(), l: `${Math.max(3, cnt())}구`, eq, opp: liveOp().length, ready: !picking() && cnt() >= 3 && liveOp().length > 0, s: S, save(all) { if (all) render(); else { save(); did(); } } });
const did = () => { const e = $('#did'); if (e) e.innerHTML = STYLE.row(ctx()); };

/* ---------- 계산 ---------- */
const pct = v => { $('#pct').innerHTML = v == null ? '<span class="m0">?</span><small>%</small>' : `${pf(v)}<small>%</small>`; $('#hpct').textContent = v == null ? '' : `승률 ${pf(v)}%`; };
const show = (id, v) => { $(id).hidden = !v; };
function calc() {
  const id = ++job, me = mine(), L = liveOp(); eq = null;
  if (picking()) { show('#mine', 0); show('#whoc', 0); show('#distc', 0); pct(null); $('#sub').textContent = ''; bar(0, 0); if (S.first.every(c => c != null) && !S.tag) setTimeout(() => { if (id !== job || !on()) return; const r = SEVEN.first(S.first, Math.max(1, L.length), S.suit); S.tag = [0, 1, 2, 3].map(i => i === r.drop ? 'd' : i === r.open ? 'o' : 'h'); render(); }, 30); return; }
  const ok = cnt() >= 3; show('#mine', ok); show('#whoc', ok && L.length); show('#distc', ok && cnt() < 7); if (!ok) { pct(null); $('#sub').textContent = '내 카드를 넣어 주세요'; bar(0, 0); return; }
  const sc = E.ev(me, me.length); $('#made').textContent = E.handName(sc); if (!L.length) { pct(100); $('#sub').textContent = '상대가 모두 다이했어요'; bar(100, 0); return; }
  const g = SEVEN.start(me, L.map(i => S.op[i].filter(c => c != null)), [...S.dead, ...S.op.flatMap((o, i) => S.folds[i] ? o.filter(c => c != null) : [])], S.suit), t0 = performance.now(); let last = 0; const cur = sc >> 20;
  const step = () => {
    if (id !== job || !on()) return; const ts = performance.now(); while (performance.now() - ts < 14 && g.n < 30000) SEVEN.run(g, 200); const now = performance.now(), end = g.n >= 30000 || now - t0 > 2200;
    if (end || now - last > 160) { last = now; const W = g.w / g.n * 100, T = g.t / g.n * 100, was = eq; eq = (W + T / 2) / 100; pct(W); bar(W, T); $('#sub').textContent = `상대 ${L.length}명 기준${end ? '' : ' · 계산 중'}`; if (was == null) did();
      $('#who').innerHTML = L.map((i, k) => [i, g.beat[k] / g.n * 100]).sort((a, b) => b[1] - a[1]).map(([i, p]) => `<div class="bar"><span>상대 ${i + 1}</span><i style="--w:${p.toFixed(1)}%"></i><b>${pf(p)}%</b></div>`).join('');
      if (cnt() < 7) { let h = ''; for (let i = 8; i >= 0; i--) { const p = g.cat[i] / g.n * 100; if (p < .05 && i !== cur) continue; h += `<div class="bar${i === cur ? ' cur' : ''}"><span>${CAT[i]}</span><i style="--w:${p.toFixed(1)}%"></i><b>${p < .1 ? '&lt;0.1' : pf(p)}%</b></div>`; } $('#dist').innerHTML = h; } }
    if (!end) setTimeout(step, 0);
  }; step();
}
const bar = (W, T) => { $('#bw').style.width = W + '%'; $('#bt').style.width = T + '%'; $('#bl').style.width = (W || T ? 100 - W - T : 0) + '%'; };

/* ---------- 창 · 인원 ---------- */
function pickSheet(nm, slots) { P = { nm, slots, i: Math.max(0, slots.findIndex(s => get(s) == null)) }; drawPick(); }
function drawPick() { const cur = get(P.slots[P.i]), many = P.slots.length > 1; GG.sheet(`<div class="shh"><div><h2>${P.nm}</h2><p class="m">${cur == null ? '카드를 눌러요' : '다른 카드를 누르면 바뀌어요'}</p></div><button class="nv" data-a="close">다 됐어요</button></div>${many ? `<div class="prev pv4">${P.slots.map((s, j) => `<button class="ps${j === P.i ? ' on' : ''}" data-a="ps" data-v="${j}" aria-label="${j + 1}번째">${get(s) == null ? '?' : mini(get(s))}</button>`).join('')}</div>` : ''}${keys('card', cur)}${cur == null ? '' : '<button class="b" style="margin-top:14px" data-a="clear">이 카드 빼기</button>'}`); }
const LAUNCH = () => `<div class="in">${GG.head('세븐포커', '<button class="nv" data-a="guide">족보</button>')}<div class="phl" ${GG.pic('seven.jpg')}></div><div class="card stage"><h1>몇 명이서 쳐요?</h1><p class="m">나까지 포함해서 골라요. 누르면 바로 시작해요</p><div class="nums n5">${[2, 3, 4, 5, 6].map(n => `<button class="${n === S.n ? 'on' : ''}" data-a="n" data-v="${n}" aria-label="${n}명">${n}</button>`).join('')}</div>${going() ? `<button class="b" data-a="resume">${S.sample ? '예시 판 둘러보기' : '하던 판 이어서 보기'}</button>` : ''}</div>
<div class="card"><h3>우리 동네 규칙</h3><div class="opt"><span>처음에</span>${GG.tabs('four', S.four ? 1 : 0, [[1, '네 장 받고 하나 버려요'], [0, '세 장 받아요']])}</div><div class="opt"><span>숫자까지 똑같으면</span>${GG.tabs('suit', S.suit ? 1 : 0, [[1, '무늬로 갈라요'], [0, '비겨요']])}</div></div></div>`;
const RANKS = [['로열 스트레이트 플러시', '10s Js Qs Ks As'], ['백 스트레이트 플러시', 'Ah 2h 3h 4h 5h'], ['스트레이트 플러시', '5c 6c 7c 8c 9c'], ['포카드', 'Qs Qd Qh Qc'], ['풀하우스', 'Ks Kd Kh 7c 7s'], ['플러시', '2d 6d 8d Jd Ad'], ['마운틴', '10c Jd Qs Kh Ac'], ['백스트레이트', 'As 2d 3h 4c 5s'], ['스트레이트', '6c 7h 8s 9d 10c'], ['트리플', '8s 8d 8h'], ['투페어', 'Js Jh 4d 4c'], ['원페어', '10s 10d'], ['하이카드', 'Ah']];
const guide = () => GG.sheet(GG.shead('세븐포커 족보', '위에 있을수록 세요') + RANKS.map(([n, c]) => `<div class="rr2"><h3>${n}</h3><div class="chips">${c.split(' ').map(t => mini(E.C(t))).join('')}</div></div>`).join('') + `<ul class="rules"><li>일곱 장 중에 제일 좋은 다섯 장으로 겨뤄요</li><li>백스트레이트(A-2-3-4-5)는 마운틴 바로 다음으로 세요</li><li>${S.suit ? '숫자까지 똑같으면 무늬로 갈라요. 스페이드, 다이아, 하트, 클로버 순서예요' : '숫자까지 똑같으면 비겨요'}</li><li>동네마다 조금씩 달라요. 시작 화면에서 바꿀 수 있어요. 낮은 패가 이기는 로우는 계산하지 않아요</li></ul>`, { tall: 1 });

/* ---------- 누르기 ---------- */
const fresh = n => { hist.push(JSON.stringify(S)); S = blank(n, S.four, S.suit); S.at = Date.now(); big = false; GG.draw(1); };
const A = {
  n(v) { fresh(+v); }, resume() { big = false; GG.draw(1); }, launch() { big = true; GG.mark(); GG.draw(1); }, nexth() { fresh(S.n); }, guide,
  four(v) { const t = S; S = blank(t.n, +v === 1, t.suit); save(); GG.draw(); }, suit(v) { S.suit = +v === 1; S.tag = null; save(); GG.draw(); },
  key(v, b) { if (b.dataset.mine) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); return; } const s = next(); if (s) put(s, +b.dataset.c); },
  card(v, b) { if (b.dataset.mine) return; put(P.slots[P.i], +b.dataset.c); const j = P.slots.findIndex(s => get(s) == null); if (P.slots.length < 2 || j < 0) return GG.close(); P.i = j; drawPick(); },
  ps(v) { P.i = +v; drawPick(); }, clear() { const s = P.slots[P.i]; GG.close(); mut(() => { set(s, null); if (s.k === 'first') S.tag = null; }); },
  slot(v, b) { const s = { k: b.dataset.k, i: +v }, c = get(s), sec = s.k === 'first' || HID.includes(s.i); if (c != null && sec && hiding()) return GG.toast('꾹 누르고 있으면 보여요'); if (c == null) { const nx = next(); if (nx && nx.k === s.k && nx.i === s.i || !nx) return; if (s.k === 'me' && S.me.slice(0, s.i).every(x => x != null)) return mut(() => { S.skip = Math.max(S.skip, s.i - 2); }); return; } pickSheet(sec ? '숨긴 카드 바꾸기' : '펼친 카드 바꾸기', [s]); },
  opc(v) { pickSheet(`${GG.J('상대 ' + (+v + 1), '이', '가')} 펼친 카드`, [0, 1, 2, 3].map(i => ({ k: 'op', p: +v, i }))); }, fold(v) { mut(() => { if (S.folds[v]) delete S.folds[v]; else S.folds[v] = true; }); },
  skip() { const nx = next(); if (nx && nx.k === 'op') mut(() => { S.skip = nx.i + 1; }); },
  tag(v) { v = +v; const T = S.tag, to = { d: 'o', o: 'h', h: 'd' }[T[v]], j = T.findIndex((t, i) => i !== v && t === to); mut(() => { T[j] = T[v]; T[v] = to; }); },
  ok() { mut(() => { const T = S.tag, F = S.first, h = [0, 1, 2, 3].filter(i => T[i] === 'h'); S.me[0] = F[h[0]]; S.me[1] = F[h[1]]; S.me[2] = F[T.indexOf('o')]; S.dead = [F[T.indexOf('d')]]; }); },
  eye() { S.hide = !S.hide; render(); }, undo() { if (!hist.length) return; const n = S.n, h = S.hide; S = JSON.parse(hist.pop()); if (h) S.hide = true; /* 가려 둔 패는 되돌려도 가려진 채로 */ if (S.n !== n) GG.draw(); else render(); },
  ...STYLE.act(ctx),
};
for (const k in A) { const f = A[k]; A[k] = (v, b) => { f(v, b); return false; }; }
document.addEventListener('pointerdown', e => { if (S && on() && hiding() && e.target.closest('.slot.hole')) document.body.classList.add('peek'); });
GG.add({
  id: 'seven', name: '세븐포커', man: [2, 6], cat: '카드', dark: true, find: '7포커 세븐 포커 카드 승률 확률 스타일 홍진호 임요환', act: A,
  enter() { S = good(GG.load(KEY, null)) || sample(); hist = []; big = !(going() && !S.sample && Date.now() - (S.at || 0) < 72e5); },
  leave() { job++; document.body.classList.remove('hid', 'peek', 'far'); }, back() { if (!big || !going()) return false; big = false; GG.draw(1); return true; }, onclose() { P = null; STYLE.close(); },
  view: () => big ? LAUNCH() : HTML(), drawn() { job++; document.body.classList.remove('hid'); if (!big) render(); },
  css: GG.cardCss + `
.ops{display:grid;grid-template-columns:1fr 1fr;gap:4px 14px}.op{display:flex;align-items:center;gap:7px}.op .chip{flex:none;border:0;padding:0;background-color:transparent}.ocs{flex:1;display:grid;grid-template-columns:repeat(4,1fr);gap:3px;border:0;background:none;padding:2px 0;max-width:170px}
.oc{display:flex;flex-direction:column;align-items:center;justify-content:center;height:44px;border:1px solid #fff6;border-radius:3px;font-style:normal;font-weight:800;font-size:16px;line-height:1;letter-spacing:-.06em}.oc u{text-decoration:none;font-size:14px}.oc.f{background:#fbfaf6;border:0}.oc.nx{border:2px solid #fff;background:#fff2}.op.x .ocs{opacity:.35}
.sv .cards,.sv .blab{grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.sv[data-first="1"] :is(.cards,.blab){grid-template-columns:repeat(4,minmax(0,78px));gap:8px}
.blab button{min-height:44px;border:1px solid #fff6;background:#0004;color:#fff;font-weight:600;font-size:14px;padding:0}.blab .td{background:#111;border-color:#111}.blab .to{background:#fff;color:#111}
.sv[data-first="1"] :is(.res,.wtl){display:none}.pv4{margin:-4px 0 12px}.n5{grid-template-columns:repeat(5,1fr)}.opt{padding:6px 0}.opt>span{font-size:14px;color:var(--mute)}.opt .tabs{margin:0;padding:0}.opt .tabs button:first-child{padding-left:0}`,
});
}
