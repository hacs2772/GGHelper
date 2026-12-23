/* 오목: 둘이 두기, 폰이랑 두기, 좋은 자리 (계산은 calc/omok.js) */
{
const O = GGOmok, N = O.N, blank = { st: 'set', mode: 0, lv: 1, me: 1, ban: 1, M: [] };
let s = Object.assign({}, blank, GG.load('omok', {})), pick = -1, tip = null, wait = 0, B = [];
const turn = () => s.M.length % 2 + 1, name = c => c === 1 ? '흑' : '백', mine = () => !s.mode || turn() === s.me;
const lay = () => { B = Array(N * N).fill(0); s.M.forEach((i, k) => { B[i] = k % 2 + 1; }); }, line = () => s.M.length ? O.five(B, s.M[s.M.length - 1]) : null, full = () => s.M.length >= N * N;
const TIP = { win: '여기 두면 이겨요', block: '여기를 막아야 해요', four: '넷을 이어 가면 이겨요', stop3: '여기를 막는 게 좋아요', make: '여기가 좋아요', first: '한가운데부터 둬요', ban: '쌍삼이라 못 둬요' };
const P = i => [10 + i % N * 20, 10 + (i / N | 0) * 20];
function board(win) {
  let g = `<path d="${[...Array(N)].map((_, i) => `M10 ${10 + i * 20}H${N * 20 - 10}M${10 + i * 20} 10V${N * 20 - 10}`).join('')}" stroke="#2a1a08" stroke-width=".8" fill="none"/>${[48, 56, 112, 168, 176].map(i => { const [x, y] = P(i); return `<circle cx="${x}" cy="${y}" r="2.3" fill="#2a1a08"/>`; }).join('')}`;
  s.M.forEach((i, k) => { const [x, y] = P(i); g += `<ellipse cx="${x + 1.2}" cy="${y + 1.8}" rx="9.2" ry="9" fill="#2a1a08" opacity=".35"/><image href="photos/stone${k % 2}.png" x="${x - 9.6}" y="${y - 9.6}" width="19.2" height="19.2"/>`; });
  if (win) for (const i of win) { const [x, y] = P(i); g += `<circle cx="${x}" cy="${y}" r="9.4" fill="none" stroke="#e0302a" stroke-width="2.6"/>`; }
  else if (s.M.length) { const [x, y] = P(s.M[s.M.length - 1]); g += `<circle cx="${x}" cy="${y}" r="3" fill="#e0302a"/>`; }
  if (pick >= 0 && !win) { const [x, y] = P(pick); g += `<path d="M${x} 0V${N * 20}M0 ${y}H${N * 20}" stroke="#e0302a" stroke-width="1"/><image href="photos/stone${turn() - 1}.png" x="${x - 9.6}" y="${y - 9.6}" width="19.2" height="19.2" opacity=".8"/><circle cx="${x}" cy="${y}" r="10.6" fill="none" stroke="#e0302a" stroke-width="1.8"/>`; }
  return `<svg id="gob" class="gob" viewBox="0 0 ${N * 20} ${N * 20}" role="img" aria-label="오목판. 흑 ${Math.ceil(s.M.length / 2)}개, 백 ${s.M.length >> 1}개">${g}</svg>`;
}
const show = () => { if (GG.now() && GG.now().id === 'omok') GG.draw(); };
const later = (f, ms) => { clearTimeout(wait); wait = setTimeout(() => { wait = 0; f(); GG.save('omok', s); show(); }, ms); };
function put(i) { s.M = [...s.M, i]; B[i] = s.M.length % 2 ? 1 : 2; pick = -1; tip = null; GG.buzz(15); GG.blip(320, .05, .3); if (line()) GG.buzz([80, 60, 80]); else phone(); }
// 폰 차례면 잠깐 뒤에 둬요
function phone() { if (s.st !== 'play' || mine() || line() || full()) return; later(() => { const m = O.best(B, turn(), !!s.ban, s.lv, Math.random); if (m) put(m.i); }, 450); }
const stop = () => { clearTimeout(wait); wait = 0; pick = -1; tip = null; };
document.addEventListener('click', e => {
  const b = e.target.closest('#gob'); if (!b || wait || !mine() || line()) return; const r = b.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N); if (x < 0 || y < 0 || x >= N || y >= N) return; const i = y * N + x;
  if (B[i]) { pick = -1; tip = null; return show(); }
  if (s.ban && O.double3(B, i, turn())) { pick = -1; tip = 'ban'; GG.buzz([30, 40, 30]); return show(); }
  if (i === pick) { GG.wakeSound(); put(i); GG.save('omok', s); } else { pick = i; tip = null; } show();
});
GG.add({
  id: 'omok', name: '오목', man: [1, 2], cat: '모임', find: '바둑판 바둑돌 다섯 개 쌍삼 흑 백 오목판', keep: () => GG.save('omok', s), step: () => s.st,
  enter() { lay(); phone(); }, leave: stop,
  view() {
    if (s.st === 'set') return `<div class="in">${GG.head('오목')}<div class="phl" ${GG.pic('omok.jpg')}></div>${GG.tabs('mode', s.mode, [[0, '둘이 둬요'], [1, '폰이랑 둬요']])}<div class="card"><p>${s.mode ? '폰이 상대가 돼 줘요. 막히면 좋은 자리를 물어봐요' : '한 폰으로 번갈아 둬요. 진짜 판에 두면서 똑같이 놓으면 좋은 자리를 알려 줘요'}</p></div><div class="card">${s.mode ? GG.seg('폰 실력', 'lv', s.lv, [[0, '쉬움'], [1, '보통'], [2, '어려움']]) + GG.seg('나는', 'me', s.me, [[1, '흑, 먼저'], [2, '백, 나중']]) : ''}${GG.seg('쌍삼', 'ban', s.ban, [[1, '못 둬요'], [0, '돼요']])}<ul class="rules"><li>돌 다섯 개를 먼저 한 줄로 이으면 이겨요. 가로, 세로, 대각선 다 돼요</li><li>쌍삼은 양쪽이 뚫린 셋을 한 번에 두 줄 만드는 거예요</li></ul></div><div class="dock"><button class="go" data-a="start">시작하기</button></div></div>`;
    const w = line(), me = turn(), any = s.mode ? s.M.length >= s.me : s.M.length;
    const say = w ? s.mode ? s.M.length % 2 + 1 !== s.me ? '이겼어요!' : '폰이 이겼어요' : `${name(3 - me)}이 이겼어요!` : full() ? '비겼어요' : tip ? TIP[tip] : !mine() ? '폰이 생각해요' : wait ? '좋은 자리를 찾아요' : s.mode ? '내 차례예요' : `${name(me)} 차례예요`;
    const sub = w ? `돌 ${s.M.length}개를 뒀어요` : full() ? '더 둘 자리가 없어요' : pick >= 0 ? '한 번 더 누르면 놓여요' : tip === 'ban' ? '다른 자리를 눌러요': mine() && !wait ? '둘 자리를 눌러요' : '';
    return `<div class="in">${GG.head('오목', `<button class="nv" data-a="undo" ${any ? '' : 'disabled'}>되돌리기</button><button class="nv" data-a="set">처음으로</button>`)}<div class="os"><img src="photos/stone${(w ? 2 - me : me - 1)}.png" alt="${name(w ? 3 - me : me)}"><div><p class="say">${say}</p><p class="m">${sub || '&nbsp;'}</p></div></div>${board(w)}
<div class="dock">${w || full() ? '<button class="go" data-a="start">한 판 더</button>' : `<div class="two"><button class="b" data-a="hint" ${mine() && !wait ? '' : 'disabled'}>좋은 자리</button><button class="go" data-a="here" ${pick >= 0 ? '' : 'disabled'}>여기에 두기</button></div>`}</div></div>`;
  },
  act: {
    mode(v) { s.mode = +v; }, lv(v) { s.lv = +v; }, me(v) { s.me = +v; }, ban(v) { s.ban = +v; },
    start() { stop(); GG.wakeSound(); s.st = 'play'; s.M = []; lay(); phone(); },
    set() { const o = { ...s }, w = line(); stop(); s.st = 'set'; if (o.M.length && !w) GG.toast('하던 판을 그만뒀어요', 0, () => { s = o; lay(); phone(); }); },
    here() { if (pick >= 0) put(pick); },
    hint() { later(() => { const m = O.best(B, turn(), !!s.ban, 2); if (m) { pick = m.i; tip = m.why; } }, 60); },
    undo() { stop(); do s.M = s.M.slice(0, -1); while (s.mode && s.M.length && !mine()); lay(); phone(); },
  },
  css: `
.os{display:flex;align-items:center;gap:12px;min-height:80px;padding:10px 0}.os img{width:44px;height:44px;flex:none;filter:drop-shadow(1px 2px 2px #0006)}
.os .say{font-size:22px;font-weight:700;letter-spacing:-.03em;line-height:1.3}
.gob{display:block;width:calc(100% + 32px);margin:0 -16px;aspect-ratio:1;background:#cda36a url(photos/kaya.jpg) center/cover;touch-action:manipulation;cursor:pointer;-webkit-user-select:none;user-select:none}`,
});
}
