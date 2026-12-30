/* 빙고: 내 빙고판(다음에 부르면 좋은 칸), 번호 부르기 (계산은 calc/bingo.js) */
{
const B = GGBingo, W = GGWords.all, blank = { st: 'set', mode: 0, n: 5, topic: '숫자', goal: 3, cell: [], on: [], max: 75, out: [], said: 0 };
let s = Object.assign({}, blank, GG.load('bingo', {}));
const TOP = ['숫자', ...Object.keys(W).filter(t => t !== '행동으로 하기')], most = () => s.n * 2 + 2, L = () => B.done(s.n, s.on).length;
const fill = () => { const N = s.n * s.n; return s.topic === '숫자' ? GG.mix([...Array(N)].map((_, i) => String(i + 1))) : GG.mix(W[s.topic].filter(w => w.length < 10 && w.split(' ').every(x => x.length < 6))).slice(0, N); };
const old = () => JSON.parse(JSON.stringify(s));
const sheet = () => GG.sheet(GG.shead('칸 고치기', '종이에 적은 빙고판을 그대로 옮겨 적어도 돼요', '다 됐어요') + `<div class="nms">${s.cell.map((c, i) => `<label>${i + 1}<input data-bingo="${i}" maxlength="8" value="${GG.esc(c)}" aria-label="${i + 1}번째 칸" autocomplete="off"></label>`).join('')}</div>`, { top: true });
document.addEventListener('input', e => { const k = e.target.dataset.bingo; if (k == null) return; s.cell[+k] = e.target.value; GG.save('bingo', s); GG.draw(); });
const word = c => { const k = Math.max(...c.split(' ').map(x => x.length)) + (c.includes(' ') ? 1 : 0); // 띄어 쓴 말은 두 줄로 나와요
  return `<span style="font-size:${k < 3 ? 1 : k < 4 ? .8 : k < 5 ? .66 : .54}em">${GG.esc(c)}</span>`; };
function board() {
  const best = B.best(s.n, s.on), hit = new Set(B.done(s.n, s.on).flat()), k = L(), top = k < s.goal && s.on.some(Boolean) ? best[0] : null;
  const msg = k >= s.goal ? '빙고!' : top ? `다음은 ${GG.esc(s.cell[top[0]].trim()) || `${top[0] + 1}번째 칸`}` : '부른 것을 눌러서 지워요', sub = k >= s.goal ? `${k}줄이 됐어요` : top ? (top[1] ? `${top[1] > 1 ? `${top[1]}줄이 한꺼번에` : '한 줄이'} 돼요` : top[2] ? '한 칸만 더 지우면 한 줄이 돼요' : '여러 줄에 걸친 칸이에요') : `${s.goal}줄을 먼저 만들면 이겨요`;
  return `<div class="bh${k >= s.goal ? ' won' : ''}"><div><p class="say">${msg}</p><p class="m">${sub}</p></div><b>${k}<small>/${s.goal}줄</small></b></div><div class="bg" style="--n:${s.n}">${s.cell.map((c, i) => `<button data-a="tap" data-v="${i}" class="${s.on[i] ? 'on' : ''}${hit.has(i) ? ' hit' : ''}${top && top[0] === i ? ' top' : ''}" aria-pressed="${!!s.on[i]}">${word(c)}</button>`).join('')}</div><div class="card ${s.on.some(Boolean) ? '' : 'two'}">${s.on.some(Boolean) ? '' : '<button class="b" data-a="edit">칸 고치기</button>'}<button class="${k >= s.goal ? 'go' : 'b'}" data-a="again">새 빙고판</button></div>`;
}
const caller = () => { const c = s.out[s.out.length - 1], done = s.out.length >= s.max; return `<div class="cn"><b>${c || '?'}</b><span>${s.max}개 중 ${s.out.length}개 불렀어요</span></div><div class="card"><h3>나온 번호</h3><div class="ca">${[...Array(s.max)].map((_, i) => `<i class="${s.out.includes(i + 1) ? i + 1 === c ? 'on now' : 'on' : ''}">${i + 1}</i>`).join('')}</div></div><div class="dock"><button class="go" data-a="draw" ${done ? 'disabled' : ''}>${done ? '다 불렀어요' : '번호 부르기'}</button></div>`; };
GG.add({
  id: 'bingo', name: '빙고', man: [2, 12], cat: '모임', find: '빙고판 줄 번호 부르기 뽑기', keep: () => GG.save('bingo', s), step: () => s.st,
  view() {
    if (s.st === 'set') return `<div class="in">${GG.head('빙고')}<div class="phl" ${GG.pic('bingo.jpg')}></div>${GG.tabs('mode', s.mode, [[0, '내 빙고판'], [1, '번호 부르기']])}<div class="card"><p>${s.mode ? '폰이 번호를 하나씩 뽑아서 소리 내어 불러요' : '빙고판을 바로 만들고, 다음에 무엇을 부르면 좋은지 알려 줘요'}</p></div><div class="card">${s.mode ? GG.seg('번호', 'max', s.max, [[25, '25까지'], [50, '50까지'], [75, '75까지']]) : `${GG.seg('빙고판', 'size', s.n, [[3, '3칸'], [4, '4칸'], [5, '5칸']])}${GG.step('이기려면', s.goal, 'goal', '줄')}`}</div>${s.mode ? '' : `<div class="card"><h3>무엇을 적을까요?</h3><div class="whos w1">${TOP.map(t => `<button class="who${t === s.topic ? ' on' : ''}" data-a="topic" data-v="${t}">${t === '숫자' ? `숫자 1~${s.n * s.n}` : t}</button>`).join('')}</div></div>`}<div class="dock"><button class="go" data-a="start">${s.mode ? '시작하기' : '빙고판 만들기'}</button></div></div>`;
    return `<div class="in">${GG.head('빙고', `${s.mode ? `${GG.voiceBtn()}<button class="nv" data-a="undo" ${s.out.length ? '' : 'disabled'}>되돌리기</button>` : ''}<button class="nv" data-a="set">처음으로</button>`)}${s.mode ? caller() : board()}</div>`;
  },
  act: {
    mode(v) { s.mode = +v; }, max(v) { s.max = +v; }, size(v) { s.n = +v; s.goal = GG.lim(s.n === 5 ? 3 : 2, 1, most()); }, topic(v) { s.topic = v; }, bump(v) { s.goal = GG.lim(s.goal + +v, 1, most()); },
    start() { if (s.mode) s.out = []; else { s.cell = fill(); s.on = Array(s.n * s.n).fill(0); s.said = 0; } s.st = 'play'; GG.wakeSound(); },
    again() { const o = old(); s.cell = fill(); s.on = Array(s.n * s.n).fill(0); s.said = 0; if (o.on.some(Boolean)) GG.toast('새로 만들었어요', 0, () => { s = o; }); },
    set() { const o = old(); s.st = 'set'; if (s.mode ? s.out.length : s.on.some(Boolean)) GG.toast('하던 판을 그만뒀어요', 0, () => { s = o; }); }, edit() { sheet(); return false; },
    tap(v) { s.on[+v] = +!s.on[+v]; const k = L(); if (k >= s.goal && !s.said) { s.said = 1; GG.speak('빙고!'); GG.beep(); } if (k < s.goal) s.said = 0; },
    draw() { const left = [...Array(s.max)].map((_, i) => i + 1).filter(x => !s.out.includes(x)); if (!left.length) return; const c = left[GG.R(left.length)]; s.out = [...s.out, c]; GG.speak(`${c}번`); GG.buzz(30); }, undo() { s.out = s.out.slice(0, -1); },
  },
  css: `
.bh{display:flex;align-items:center;gap:12px;min-height:90px;padding:12px 0}.bh>div{margin-right:auto}.bh.won .say{font-size:34px;line-height:1.2}.bh>b{font-size:34px;line-height:1;white-space:nowrap}.bh small{font-size:15px;font-weight:400;color:var(--mute)}
.bg{display:grid;grid-template-columns:repeat(var(--n),1fr);margin:0 -16px;padding:12px 12px 16px;background:#f8f6ef;border:solid var(--line);border-width:1px 0}.bg button{position:relative;aspect-ratio:1;margin:0 -1px -1px 0;border:1px solid #1f2844;background:none;color:#1f2844;padding:0 2px;font:calc(min(100vw,520px)/var(--n)*.46)/1 "GG Pen",cursive;word-break:keep-all;overflow:hidden}
.bg span{display:block;line-height:1.1}.bg .on::after{content:"";position:absolute;inset:9%;border:3px solid var(--red);border-radius:50%}.bg .hit{background:#f4d9d2}.bg .top{outline:3px solid #1f2844;outline-offset:-4px;font-weight:700}
.cn,.bg{--mute:#646464;--red:#c4161c}.cn{display:flex;flex-direction:column;align-items:center;gap:10px;margin:0 -16px;padding:18px 0 16px;background:#f8f6ef;border-bottom:1px solid var(--line)}.cn b{font:150px/.9 "GG Pen",cursive;color:var(--red)}.cn span{color:var(--mute);font-size:15px}
.ca{display:grid;grid-template-columns:repeat(10,1fr);text-align:center}.ca i{font-style:normal;font-size:14px;line-height:30px;color:#a5a5a0}.ca .on{color:var(--ink);font-weight:700}.ca .now{background:#c4161c;color:#fff}`,
});
}
