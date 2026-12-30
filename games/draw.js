/* 그림 맞히기: 한 명이 낱말을 몰래 보고 폰에 그려요. 먼저 맞힌 사람과 그린 사람이 1점씩. 낱말은 calc/words.js
   선은 [색, 굵기, 길] 로 적어 둬요 (종이는 가로 세로 1000칸). 그림은 커서 'pics'에 따로 저장하고 기록 옮기기에는 안 넣어요 */
{
const W = Object.fromEntries(Object.entries(GGWords.all).filter(([k]) => k !== '행동으로 하기')), TOP = Object.keys(W);
const INK = [['검정', '#1d1d1f'], ['빨강', '#d0262b'], ['파랑', '#1f5fbf'], ['초록', '#17803f'], ['노랑', '#f2b51d']], PAPER = '#fbfaf5', KEEP = 24; // 그림은 KEEP장까지만 모아요
const blank = { st: 'set', n: 4, rd: 2, sec: 90, topic: '아무거나', now: '', word: '', i: 0, r: 0, pts: [], hit: -1, end: 0, rest: 0, c: 0, fat: 0, used: {} };
let s = Object.assign({}, blank, GG.load('draw', {})), P = GG.load('pics', null); if (!P || !Array.isArray(P.L) || !Array.isArray(P.now)) P = { now: [], L: [] };
if (s.topic !== '아무거나' && !W[s.topic]) s.topic = '아무거나';
const inks = () => GG.save('pics', P), secs = () => Math.max(0, Math.ceil((s.end - Date.now()) / 1000)), size = w => w.length > 7 ? 'xl' : w.length > 4 ? 'long' : '';
const last = () => s.i + 1 >= s.n && s.r + 1 >= s.rd, next = () => (s.i + 1) % s.n;
function pull() { // 나온 낱말은 다 돌 때까지 다시 안 나와요
  const t = s.topic === '아무거나' ? TOP[GG.R(TOP.length)] : s.topic, all = W[t]; let u = s.used[t] || []; if (u.length >= all.length) u = [];
  const left = all.filter(w => !u.includes(w)); s.word = left[GG.R(left.length)]; s.now = t; s.used[t] = [...u, s.word];
}
const line = ([c, w, d]) => `<path d="${d}" stroke="${c < 0 ? PAPER : INK[c][1]}" stroke-width="${w}"/>`;
// 다 지우기도 한 획처럼 적어 둬서([-2]) 되돌리기를 누르면 그림이 돌아와요
const seen = L => L.slice(L.map(x => x[0]).lastIndexOf(-2) + 1);
const pic = (L, name, cls = '') => `<svg class="dw ${cls}" viewBox="0 0 1000 1000" role="img" aria-label="${name}">${seen(L).map(line).join('')}</svg>`;
function turn() { pull(); P.now = []; inks(); Object.assign(s, { st: 'peek', hit: -1, end: 0, rest: 0 }); }
function stop() { s.st = 'turn'; s.end = 0; if (P.now.length) { P.L = [...P.L, { w: s.word, by: s.i, l: seen(P.now) }].slice(-KEEP); inks(); } }
const rank = () => s.pts.map((p, i) => [i, p]).sort((a, b) => b[1] - a[1]);
GG.add({
  id: 'draw', name: '그림 맞히기', man: [3, 12], cat: '모임', find: '그림 그리기 그려서 맞히기 그림 퀴즈 스케치 낙서 낱말', data: ['pics'], keep: () => GG.save('draw', s), people: () => s.n, step: () => s.st + s.i + s.r,
  // 다른 화면에 다녀오면 시계를 멈춰 둬요
  leave() { if (s.st === 'play' && s.end) { s.rest = Math.max(1000, s.end - Date.now()); s.end = 0; GG.save('draw', s); } }, enter() { if (s.st === 'play' && !s.end) { s.end = Date.now() + (s.rest || 1000); GG.save('draw', s); } },
  view() {
    const h = GG.head('그림 맞히기', s.st === 'set' ? '' : '<button class="nv" data-a="set">처음으로</button>'), me = GG.esc(GG.nm(s.i)); let b;
    if (s.st === 'set') b = `<div class="phl" ${GG.pic('draw.jpg')}></div><div class="card">${GG.step('사람', s.n, 'n', '명')}${GG.step('한 사람이', s.rd, 'rd', '번씩')}${GG.nameBtn}<div class="sgr" style="margin-top:6px"><span>시간</span><div role="group" aria-label="시간">${[60, 90, 120].map(x => `<button data-a="sec" data-v="${x}" class="${s.sec === x ? 'on' : ''}" aria-pressed="${s.sec === x}">${x}초</button>`).join('')}</div></div></div><div class="card"><h3>무엇을 그릴까요?</h3><div class="whos w1">${['아무거나', ...TOP].map(t => `<button class="who${t === s.topic ? ' on' : ''}" aria-pressed="${t === s.topic}" data-a="topic" data-v="${t}">${t}</button>`).join('')}</div></div><div class="card"><h3>이렇게 해요</h3><p>한 명이 낱말을 몰래 보고 폰에 그림을 그려요. 나머지는 보면서 답을 외쳐요. 먼저 맞힌 사람과 그린 사람이 1점씩 받아요. 글자와 숫자는 쓰면 안 돼요.</p>${GG.loud()}</div><div class="dock"><button class="go" data-a="start">시작하기</button></div>`;
    else if (s.st === 'peek') b = `${GG.pass(s.i, s.n, s.word, '말하지 말고 그림으로만 그려요', size(s.word))}<button class="b" data-a="swap">어려우면 다른 낱말</button>`;
    else if (s.st === 'play') b = `<div class="dt"><span>${me}</span><b id="tm">${secs()}</b><span>${s.now}</span></div>${pic(P.now, `${me}의 그림`, 'on')}<div class="dc" role="group" aria-label="색">${INK.map(([n, c], i) => `<button data-a="ink" data-v="${i}" aria-label="${n}" aria-pressed="${s.c === i}" class="${s.c === i ? 'on' : ''}" style="--c:${c}"></button>`).join('')}<button data-a="ink" data-v="-1" aria-pressed="${s.c < 0}" class="er2 ${s.c < 0 ? 'on' : ''}">지우개</button></div><div class="dn"><button data-a="fat" class="${s.fat ? 'on' : ''}" aria-pressed="${!!s.fat}">굵게</button><button data-a="undo" ${P.now.length ? '' : 'disabled'}>되돌리기</button><button data-a="wipe" ${seen(P.now).length ? '' : 'disabled'}>다 지우기</button></div><div class="dock"><button class="go" data-a="got">맞혔어요</button></div>`;
    else if (s.st === 'who') b = `<div class="card stage"><h1>누가 맞혔어요?</h1><p class="m">${s.rest ? '시계는 멈춰 뒀어요' : '맞힌 사람을 눌러요'}</p>${GG.whos(s.n, 'win', -1, [...Array(s.n)].map((_, i) => i === s.i))}</div><div class="dock">${s.rest ? '<button class="b" data-a="more">아직이에요, 계속 그리기</button>' : '<button class="b" data-a="none">아무도 못 맞혔어요</button>'}</div>`;
    else if (s.st === 'turn') b = `<div class="card"><p class="say">${s.hit < 0 ? '아무도 못 맞혔어요' : `${GG.esc(GG.J(GG.nm(s.hit), '이', '가'))} 맞혔어요!`}</p><p class="ans">답은 <b>${s.word}</b></p>${pic(P.now, `${me}의 그림`)}<button class="b" data-a="fix" style="margin-top:12px">${s.hit < 0 ? '아니에요, 맞힌 사람이 있어요' : '맞힌 사람을 잘못 골랐어요'}</button></div><div class="card">${table()}</div><div class="dock"><button class="go" data-a="next">${last() ? '점수 보기' : `다음은 ${GG.esc(GG.nm(next()))}`}</button></div>`;
    else { const R = rank(), top = R[0][1], w = R.filter(x => x[1] === top).map(x => GG.nm(x[0])), t = w.join(', '); b = `<div class="card stage"><h1>${!top ? '아무도 점수를 못 냈어요' : w.length > 1 ? `${GG.esc(GG.J(t, '이', '가'))} 비겼어요!` : `${GG.esc(GG.J(t, '이', '가'))} 이겼어요!`}</h1></div><div class="card">${table()}</div>${P.L.length ? `<div class="card"><h3>오늘 그린 그림</h3><div class="dg">${P.L.map(x => `<figure>${pic(x.l, x.w)}<figcaption><b>${x.w}</b><span>${GG.esc(GG.nm(x.by))}</span></figcaption></figure>`).join('')}</div></div>` : ''}<div class="dock"><button class="go" data-a="start">한 판 더</button></div>`; }
    return `<div class="in">${h}${b}</div>`;
  },
  act: {
    bump(v, b) { const k = b.dataset.k; s[k] = GG.lim(s[k] + +v, k === 'n' ? 3 : 1, k === 'n' ? 12 : 5); }, topic(v) { s.topic = v; }, sec(v) { s.sec = +v; },
    start() { P.L = []; Object.assign(s, { i: 0, r: 0, pts: Array(s.n).fill(0) }); turn(); }, swap() { pull(); },
    next(v) { if (s.st === 'peek') { GG.wakeSound(1); s.st = 'play'; s.c = 0; s.fat = 0; s.end = Date.now() + s.sec * 1000; return; } if (last()) { s.st = 'over'; return; } if (++s.i >= s.n) { s.i = 0; s.r++; } turn(); },
    ink(v) { s.c = +v; }, fat() { s.fat = s.fat ? 0 : 1; }, undo() { P.now = P.now.slice(0, -1); inks(); }, wipe() { P.now = [...P.now, [-2]]; inks(); },
    got() { s.rest = Math.max(1000, s.end - Date.now()); s.end = 0; s.st = 'who'; }, more() { s.end = Date.now() + s.rest; s.st = 'play'; GG.wakeSound(1); },
    win(v) { s.hit = +v; s.pts = s.pts.map((p, i) => p + (i === s.hit || i === s.i ? 1 : 0)); GG.buzz(60); stop(); },
    none() { s.hit = -1; stop(); },
    // 잘못 골랐으면 점수와 모아 둔 그림을 물리고 다시 골라요
    fix() { if (s.hit >= 0) s.pts = s.pts.map((p, i) => p - (i === s.hit || i === s.i ? 1 : 0)); if (P.now.length) { P.L = P.L.slice(0, -1); inks(); } s.hit = -1; s.rest = 0; s.st = 'who'; },
    set() { const o = { ...s }, t = Date.now(), p = P; s.st = 'set'; if (o.st !== 'over') GG.toast('하던 판을 그만뒀어요', 0, () => { if (o.end) o.end += Date.now() - t; s = o; P = p; }); },
  },
  drawn() {
    const g = GG.$('.dw.on'); if (!g) return; let id = null, l = null, e = null, x0 = 0, y0 = 0;
    const at = v => { const r = g.getBoundingClientRect(); return [GG.lim(Math.round((v.clientX - r.left) / r.width * 1000), 0, 1000), GG.lim(Math.round((v.clientY - r.top) / r.height * 1000), 0, 1000)]; };
    // 폰이 화면 밀기로 착각하면 그린 다음에 처음 누른 버튼이 안 먹혀요
    g.addEventListener('touchstart', v => v.preventDefault(), { passive: false });
    g.onpointerdown = v => {
      if (id !== null || v.button) return; v.preventDefault(); id = v.pointerId; try { g.setPointerCapture(id); } catch (x) { } [x0, y0] = at(v);
      l = [s.c, s.c < 0 ? 70 : s.fat ? 40 : 13, `M${x0} ${y0}l0 0`]; g.insertAdjacentHTML('beforeend', line(l)); e = g.lastElementChild; P.now = [...P.now, l]; // 그리는 중에 다른 사람이 버튼을 눌러도 선이 안 없어지게 바로 적어요
    };
    g.onpointermove = v => {
      if (v.pointerId !== id) return; const L = v.getCoalescedEvents ? v.getCoalescedEvents() : []; let d = '';
      for (const q of L.length ? L : [v]) { const [x, y] = at(q); if (Math.hypot(x - x0, y - y0) < 6) continue; d += `L${x} ${y}`; x0 = x; y0 = y; } if (d) { l[2] += d; e.setAttribute('d', l[2]); }
    };
    const up = v => { if (v.pointerId !== id) return; id = null; inks(); GG.$('[data-a=undo]').disabled = GG.$('[data-a=wipe]').disabled = false; };
    g.onpointerup = g.onpointercancel = up;
  },
  tick(n, on) { if (s.st !== 'play' || !on || !s.end) return; const t = GG.$('#tm'); if (t) { t.textContent = secs(); t.classList.toggle('hot', secs() <= 10); } if (n >= s.end) { s.hit = -1; stop(); GG.beep(); GG.save('draw', s); GG.draw(1); } },
  css: `
.dt{display:flex;align-items:center;justify-content:space-between;height:46px}.dt b{font-size:34px;font-weight:300;line-height:1;font-variant-numeric:tabular-nums}.dt .hot{color:var(--red);font-weight:700}.dt span{width:7em;font-size:15px;color:var(--mute);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.dt span:last-child{text-align:right}
.dw{display:block;width:100%;aspect-ratio:1;background:${PAPER};border:1px solid var(--line)}.dw path{pointer-events:none;fill:none;stroke-linecap:round;stroke-linejoin:round}
.dw.on{width:min(100vw,520px,calc(100vh - var(--st) - 300px));width:min(100vw,520px,calc(100dvh - var(--st) - 300px - env(safe-area-inset-bottom,0px)));align-self:center;margin:0 -16px;border-color:var(--edge);touch-action:none;cursor:crosshair;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.dc,.dn{display:flex;gap:6px;margin-top:8px}.dc button,.dn button{flex:1;height:46px;border:0;border-radius:var(--rs);background:var(--fill);padding:0;font-size:15px;font-weight:600}.dc button:not(.er2){background:var(--c);border-color:transparent}.dc .er2{flex:1.6}.dn button:disabled{opacity:.4}
.dc .on{outline:3px solid var(--ink);outline-offset:-1px;box-shadow:inset 0 0 0 4px #fff}.dn .on,.dc .er2.on{background:var(--btn);color:var(--btni);box-shadow:none;outline:0}.dn+.dock{margin-top:auto}.dn{margin-bottom:10px}
@media(orientation:landscape) and (max-height:520px){.in:has(>.dw.on){max-width:760px;display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto auto auto auto 1fr;gap:0 16px;min-height:0;height:calc(100vh - var(--st));height:calc(100dvh - var(--st));margin-bottom:calc(-28px - env(safe-area-inset-bottom,0px))}.in:has(>.dw.on)>.hd{grid-column:1/-1}.dw.on{grid-area:2/1/6/2;width:calc(100vh - var(--st) - 74px);width:calc(100dvh - var(--st) - 74px - env(safe-area-inset-bottom,0px));margin:10px 0 0;align-self:start}.dw.on~*{grid-column:2}.dt{grid-column:2;height:36px;margin-top:6px}.dc{flex-wrap:wrap;margin-top:4px}.dw.on~.dn{margin-bottom:0}.dc button,.dc .er2{flex:1 0 30%}.dw.on~.dock{align-self:end;margin:0;padding:8px 0 calc(10px + env(safe-area-inset-bottom,0px));border:0;background:none;-webkit-backdrop-filter:none;backdrop-filter:none}}
.pass+.b{margin:0 0 16px}.ans{margin:2px 0 14px;font-size:17px}.dp{list-style:none;margin:0;padding:0}.dp li{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--line);font-size:17px}.dp li:last-child{border:0}.dp .on{font-weight:700}
.dg{display:grid;grid-template-columns:1fr 1fr;gap:14px 10px}.dg figure{margin:0}.dg figcaption{display:flex;justify-content:space-between;gap:8px;padding-top:4px;font-size:15px}.dg figcaption span{flex:none;color:var(--mute)}
[data-g=draw] .secret{background:#fbfaf5;color:#222;box-shadow:0 1px 0 #0002,0 8px 22px #0002;border-radius:1px}[data-g=draw] .secret b{background:none;color:#444}[data-g=draw] .secret.open b{font:clamp(76px,25vw,100px)/1.05 "GG Pen",cursive;color:#1f2844}[data-g=draw] .secret.long b{font-size:clamp(56px,17vw,72px)}[data-g=draw] .secret.xl b{font-size:clamp(42px,13vw,54px);word-break:keep-all}[data-g=draw] .secret.open span{color:#555}`,
});
function table() { return `<ul class="dp">${rank().map(([i, p]) => `<li class="${s.st === 'over' && p === rank()[0][1] && p ? 'on' : ''}"><span>${GG.esc(GG.nm(i))}</span><b>${p}점</b></li>`).join('')}</ul>`; }
}
