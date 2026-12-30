/* 윷놀이: 윷도 던져 주고 말판도 대신해 줘요. 어느 말을 옮기면 좋은지도 알려 줘요 (계산은 calc/yut.js)
   진짜 윷을 던졌으면 나온 것을 눌러도 돼요 */
{
const Y = GGYut, OUT = Y.OUT, TEAM = [['빨강', '#c4161c', '#fff'], ['파랑', '#1c4fa3', '#fff'], ['초록', '#0c6b40', '#fff'], ['노랑', '#f2b705', '#222']];
const blank = { st: 'set', tm: 2, pc: 4, back: 1, hint: 1, P: [], me: 0, R: [], th: 1, sticks: null, msg: '' };
let s = Object.assign({}, blank, GG.load('yut', {})), hist = [], roll = false, memo = ['', []];
const snap = () => { hist.push(JSON.stringify(s)); if (hist.length > 60) hist.shift(); };
// 말판 자리 좌표. 참먹이(20)가 오른쪽 아래, 거기서 위로 올라가요
const XY = (() => { const A = 26, Z = 314, u = (Z - A) / 5, L = [], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let i = 1; i <= 5; i++) { L[i] = [Z, Z - u * i]; L[5 + i] = [Z - u * i, A]; L[10 + i] = [A, A + u * i]; L[15 + i] = [A + u * i, Z]; } [21, 22, 23, 24, 25].forEach((p, i) => { L[p] = mix(L[5], L[15], (i + 1) / 6); }); [26, 27, 0, 28, 29].forEach((p, i) => { if (p) L[p] = mix(L[10], L[20], (i + 1) / 6); }); return L; })();
const done = a => s.P[a].filter(t => t.p === OUT).length, team = a => TEAM[a][0] + ' 팀';
const moves = () => {
  const k = JSON.stringify([s.P, s.me, s.R, s.back, s.hint]); if (memo[0] === k) return memo[1];
  let L = []; if (s.hint) L = Y.advise(s.P, s.me, s.R, !!s.back); else for (const r of new Set(s.R)) for (const g of Y.groups(s.P[s.me])) { const x = Y.play(s.P, s.me, g, r); if (x) L.push({ k: r, ids: g, from: s.P[s.me][g[0]].p, to: x.to, got: x.got, up: x.up }); }
  memo = [k, L]; return L;
};
const mark = (x, y, a, n) => `<g transform="translate(${x} ${y})"><circle r="15" fill="${TEAM[a][1]}" stroke="#fff" stroke-width="2"/><text y="5" fill="${TEAM[a][2]}" font-size="14" font-weight="700">${TEAM[a][0][0]}</text>${n > 1 ? `<g transform="translate(13 -12)"><circle r="9" fill="#fff" stroke="#222"/><text y="4.5" font-size="12" font-weight="700" fill="#222">${n}</text></g>` : ''}</g>`;
function board(L) {
  let g = `<path d="M${XY[20]}L${XY[5]}L${XY[10]}L${XY[15]}ZM${XY[5]}L${XY[15]}M${XY[10]}L${XY[20]}" fill="none" stroke="#f3e3c8" stroke-width="2.5" opacity=".7"/>`;
  for (let p = 1; p <= 29; p++) { const c = p % 5 === 0 && p <= 20 || p === 23, [x, y] = XY[p]; g += `<circle cx="${x}" cy="${y}" r="${c ? 17 : 11}" fill="#2b170d" stroke="#f3e3c8" stroke-width="${c ? 3 : 2}"/>`; }
  // 번호마다 어디서 어디로 가는지 점선으로 (지나는 자리를 따라가요)
  L.forEach(m => { const t = s.P[s.me][m.ids[0]], at = [t.p || 20], st = m.k < 0 ? [-1] : [...Array(m.k)].map((_, i) => i + 1); for (const k of st) { const n = Y.move(t, k); if (!n || n.p === OUT) { if (at[at.length - 1] !== 20) at.push(20); break; } at.push(n.p); } g += `<path d="${at.map((p, i) => (i ? 'L' : 'M') + XY[p]).join('')}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/>`; });
  g += `<circle cx="${XY[20][0]}" cy="${XY[20][1]}" r="17" fill="#2b170d" stroke="#f3e3c8" stroke-width="3"/><text x="${XY[20][0]}" y="${XY[20][1] + 4}" font-size="12" fill="#f3e3c8">출발</text>`;
  s.P.forEach((T, a) => { for (const p of new Set(T.map(t => t.p))) if (p && p !== OUT) g += mark(...XY[p], a, T.filter(t => t.p === p).length); });
  const to = {}; L.forEach((m, i) => { const p = m.to === OUT ? 20 : m.to; to[p] = [...(to[p] || []), i + 1]; }); Object.entries(to).forEach(([k, no]) => { const p = +k, [x, y] = XY[p], t = no.join('·'); g += `<g transform="translate(${x} ${y})"><circle r="19" fill="${s.P.some(T => T.some(t => t.p === p)) ? 'none' : '#fff'}" stroke="#fff" stroke-width="3"/>${s.P.some(T => T.some(t => t.p === p)) ? `<g transform="translate(-14 -14)"><circle r="10" fill="#fff" stroke="#222"/><text y="4.5" font-size="${no.length > 1 ? 10 : 13}" font-weight="700" fill="#222">${t}</text></g>` : `<text y="6" font-size="${no.length > 1 ? 14 : 17}" font-weight="700" fill="#222">${t}</text>`}</g>`; });
  return `<svg class="ybd" viewBox="0 0 340 340" role="img" aria-label="윷판. ${s.P.map((T, a) => `${team(a)} ${T.map(t => t.p === OUT ? '나감' : t.p ? Y.NAMES[t.p] : '대기').join(' ')}`).join(', ')}">${g}</svg>`;
}
const label = m => { const n = m.ids.length > 1 && m.from ? `업은 말 ${m.ids.length}개` : m.from ? '말' : '새 말'; return m.to === OUT ? `${n} 내보내기` : m.from ? `${n} ${m.k < 0 ? '한 칸 뒤로' : m.k + '칸'}` : '새 말 놓기'; };
const why = m => [m.got ? `상대 말 ${m.got > 1 ? m.got + '개를 ' : ''}잡고 ${m.k < 4 ? '한 번 더 던져요' : '가요'}` : '', m.up ? '내 말을 업고 같이 가요' : '', [5, 10, 23].includes(m.to) ? '다음에 지름길로 가요' : '', m.risk > .005 ? `바로 잡힐 확률 ${Math.round(m.risk * 100)}%` : ''].filter(Boolean).join(', ');
const btn = (m, i, L, c = '') => `<button data-a="mv" data-v="${i}" class="${c}"><i>${i + 1}</i><span>${s.R.length > 1 ? Y.THROW[m.k] + ': ' : ''}${label(m)}${why(m) ? `<small>${why(m)}</small>` : ''}</span></button>`;
function add(k, st) {
  snap(); s.sticks = st || null; s.th--; if (k) s.R = [...s.R, k]; if (k > 3) s.th++;
  s.msg = !k ? '낙이에요. 이번 것은 없어요' : Y.THROW[k] + (k > 3 ? '! 한 번 더 던져요' : '!'); GG.buzz(k > 3 ? 60 : 15); if (!s.th && !s.R.length) { turn(); s.msg = `낙! 이제 ${team(s.me)} 차례예요`; }
}
function turn() { s.me = (s.me + 1) % s.tm; s.R = []; s.th = 1; s.sticks = null; s.msg = ''; }
GG.add({
  id: 'yut', name: '윷놀이', man: [2, 12], cat: '모임', find: '윷 도 개 걸 모 빽도 명절 설날 추석 말판', keep: () => GG.save('yut', s), step: () => s.st + s.me + s.P.some(T => T.every(t => t.p === OUT)),
  view() {
    if (s.st === 'set') return `<div class="in">${GG.head('윷놀이')}<div class="phl" ${GG.pic('yut.jpg')}></div><div class="card">${GG.step('팀', s.tm, 'tm', '팀')}${GG.step('말', s.pc, 'pc', '개씩')}${GG.seg('빽도', 'flip', s.back, [[0, '없이'], [1, '넣기']], 'back')}${GG.seg('좋은 수 알려 주기', 'flip', s.hint, [[0, '끄기'], [1, '켜기']], 'hint')}</div><div class="card"><h3>이렇게 해요</h3><ul class="rules"><li>도 한 칸, 개 두 칸, 걸 세 칸, 윷 네 칸, 모 다섯 칸${s.back ? ', 빽도는 한 칸 뒤로' : ''}</li><li>윷이나 모가 나오면 한 번 더 던져요</li><li>상대 말이 있는 자리에 가면 잡고, 한 번 더 던져요</li><li>내 말이 있는 자리에 가면 업고 같이 다녀요</li><li>큰 동그라미에 딱 멈추면 지름길로 가요</li><li>오른쪽 아래에서 출발해서 한 바퀴 돌아오면 나가요. 말을 먼저 다 내보낸 팀이 이겨요</li></ul></div><div class="dock"><button class="go" data-a="start">시작하기</button></div></div>`;
    const win = s.P.findIndex(T => T.every(t => t.p === OUT)), L = win < 0 && !s.th ? moves() : [], top = s.hint && L[0];
    const sticks = s.sticks ? `<div class="stk${roll ? ' tum' : ''}">${s.sticks.map((f, i) => `<img src="photos/yut${f ? (i || !s.back ? 1 : 2) : 0}.png" alt="${f ? '배' : '등'}" width="48" height="240">`).join('')}</div>` : '';
    const chips = s.R.length ? `<p class="yr">${s.R.map(k => `<b>${Y.THROW[k]}</b>`).join('')}</p>` : '';
    let b;
    if (win >= 0) b = `<div class="card stage"><h1>${team(win)}이 이겼어요!</h1><p class="m">말 ${s.pc}개를 모두 내보냈어요</p></div><div class="dock"><button class="go" data-a="start">한 판 더</button></div>`;
    else if (s.th) b = `<div class="card"><div class="yl"><h3 class="yh">${s.msg || `${team(s.me)}, 윷을 던져요`}</h3>${sticks}</div>${chips}<p class="m" style="margin-top:8px">진짜 윷을 던졌으면 나온 것을 눌러요</p><div class="yk">${[...(s.back ? [-1] : []), 1, 2, 3, 4, 5, 0].map(k => `<button data-a="real" data-v="${k}">${k ? Y.THROW[k] : '낙'}</button>`).join('')}</div></div><div class="dock"><button class="go" data-a="throw">윷 던지기</button></div>`;
    else b = `<div class="card"><div class="yl"><h3 class="yh">${team(s.me)}: ${s.R.map(k => Y.THROW[k]).join(', ')}${L.length ? `<small>${top && L.length > 1 ? '검은 버튼이 가장 좋은 수예요' : L.length > 1 ? '어떻게 옮길까요?' : ''}</small>` : '<small>옮길 수 있는 말이 없어요</small>'}</h3>${sticks}</div>${top && L.length > 1 ? `<div class="ym">${L.map((m, i) => i ? btn(m, i, L) : '').join('')}</div>` : ''}</div><div class="dock">${!L.length ? '<button class="go" data-a="skip">다음 팀으로</button>' : `<div class="ym">${top || L.length < 2 ? btn(L[0], 0, L, 'best') : L.map((m, i) => btn(m, i, L)).join('')}</div>`}</div>`;
    return `<div class="in">${GG.head('윷놀이', `<button class="nv" data-a="undo" ${hist.length ? '' : 'disabled'}>되돌리기</button><button class="nv" data-a="set">처음으로</button>`)}<div class="yt">${s.P.map((T, a) => `<div class="${a === s.me && win < 0 ? 'on' : ''}" style="--c:${TEAM[a][1]}"><span>${TEAM[a][0]}</span><b>${done(a)}<small>/${s.pc}</small></b></div>`).join('')}</div>${board(L)}${b}</div>`;
  },
  act: {
    bump(v, b) { const k = b.dataset.k; s[k] = GG.lim(s[k] + +v, 2, 4); }, flip(v, b) { s[b.dataset.k] = +v; },
    start() { hist = []; Object.assign(s, { st: 'play', P: [...Array(s.tm)].map(() => [...Array(s.pc)].map(() => ({ p: 0, h: [] }))), me: 0, R: [], th: 1, sticks: null, msg: '' }); },
    set() { const old = JSON.stringify(s), h = hist; s.st = 'set'; if (!s.P.some(T => T.every(t => t.p === OUT))) GG.toast('하던 판을 그만뒀어요', 0, () => { s = JSON.parse(old); hist = h; }); },
    throw() { const st = Y.toss(Math.random); roll = true; setTimeout(() => { roll = false; }); add(Y.read(st, !!s.back), st); }, real(v) { add(+v); },
    mv(v) {
      const m = moves()[+v]; if (!m) return; snap(); const r = Y.play(s.P, s.me, m.ids, m.k), R = [...s.R]; R.splice(R.indexOf(m.k), 1); s.P = r.P; s.R = R; s.sticks = null; s.msg = '';
      if (s.P[s.me].every(t => t.p === OUT)) { s.R = []; s.th = 0; GG.buzz(80); return; }
      if (r.got) { if (m.k < 4) s.th++; s.msg = m.k < 4 ? '잡았어요! 한 번 더 던져요' : ''; GG.buzz(60); } if (!s.th && !s.R.length) turn();
    },
    skip() { snap(); turn(); }, undo() { if (hist.length) s = JSON.parse(hist.pop()); },
  },
  css: `
.yt{display:flex;margin:0 -16px;border-bottom:1px solid var(--line)}.yt div{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;font-size:15px;color:var(--mute);border-bottom:4px solid transparent}.yt span::before{content:"";display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--c);margin-right:6px}.yt b{font-size:19px}.yt small{font-size:13px;font-weight:400}.yt .on{color:var(--ink);font-weight:700;border-color:var(--c)}
.ybd{display:block;width:calc(100% + 32px);max-height:min(50vh,480px);margin:0 -16px;background:#3a2116 url(photos/wood.jpg) center/cover}.ybd text{text-anchor:middle;font-family:"GG Sans",sans-serif}
.yl{display:flex;align-items:center;justify-content:space-between;gap:12px}.yl:has(.stk){margin:-22px -16px 0 0}.yh{font-size:22px;letter-spacing:-.03em;line-height:1.3;margin:0}.yh small{display:block;font-size:14px;font-weight:400;letter-spacing:0;color:var(--mute)}.stk{flex:none;display:flex;justify-content:center;gap:5px;height:84px;padding:6px 12px;background:#5d1216 url(photos/wool.jpg) center/cover;overflow:hidden}.stk img{width:auto;height:72px}
.yr{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0}.yr b{border:1px solid var(--ink);min-width:44px;text-align:center;padding:5px 8px;font-size:17px}
.yk{display:grid;grid-template-columns:repeat(auto-fit,minmax(44px,1fr));gap:5px;margin-top:8px}.yk button{height:46px;border:1px solid var(--edge);border-radius:3px;background:none;font-size:15px;font-weight:600;padding:0}
.ym{display:grid;gap:8px}.card .ym{margin-top:10px}.ym button{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:8px 12px;border:1px solid var(--ink);border-radius:3px;background:none;text-align:left;font-size:17px;font-weight:600}.ym i{flex:none;width:28px;height:28px;line-height:26px;border-radius:50%;border:1px solid currentColor;text-align:center;font-style:normal;font-size:15px}.ym small{display:block;font-size:14px;font-weight:400;color:var(--mute);line-height:1.4}.ym .best{background:var(--btn);color:var(--btni)}.ym .best small{color:#cfcfca}
.tum img{animation:yth .5s ease-out}.tum img:nth-child(2n){animation-duration:.62s}@keyframes yth{from{transform:translateY(-70px) rotate(200deg)}70%{transform:rotate(-12deg)}}`,
});
}
