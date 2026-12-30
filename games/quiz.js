/* 스피드 퀴즈: 몸으로 · 말로 설명하기, 첫소리 맞히기. 낱말은 calc/words.js */
{
const W = GGWords.all, BODY = '행동으로 하기', MODE = ['몸으로', '말로', '첫소리'], HOW = ['한 명이 폰을 보고 몸으로만 흉내 내요. 말하면 안 돼요. 같은 팀이 맞혀요', '한 명이 폰을 보고 말로 설명해요. 낱말에 있는 글자는 말하면 안 돼요', '첫소리만 보고 무슨 낱말인지 먼저 외쳐요. 모두 같이 해요'];
const blank = { st: 'set', mode: 0, tm: 2, sec: 60, topic: BODY, rd: 1, me: 0, r: 0, pts: [], log: [], word: '', now: '', open: 0, q: 0, end: 0, used: {} };
let s = Object.assign({}, blank, GG.load('quiz', {})), prev = null;
const topics = () => Object.keys(W).filter(t => t !== BODY || s.mode !== 2), teams = [...Array(4)].map((_, i) => `${i + 1}팀`), QN = 10;
const size = w => w.length > 8 ? 'xs' : w.length > 5 ? 'sm' : w.length > 3 ? 'md' : '';
function pull() {
  const T = topics(), t = W[s.topic] && T.includes(s.topic) ? s.topic : T[GG.R(T.length)], all = W[t].filter(w => s.mode !== 2 || w.length > 1); let u = s.used[t] || []; if (u.length >= all.length) u = [];
  const left = all.filter(w => !u.includes(w)); s.word = left[GG.R(left.length)]; s.now = t; s.used[t] = [...u, s.word]; s.open = 0;
}
const left = () => Math.max(0, Math.ceil((s.end - Date.now()) / 1000));
const score = () => `<div class="qz">${s.pts.map((p, i) => `<div class="${i === s.me && s.st !== 'over' && s.mode !== 2 ? 'on' : ''}"><span>${teams[i]}</span><b>${p}</b></div>`).join('')}</div>`;
function answer(ok) { s.log = [...s.log, [s.word, ok]]; if (ok) { s.pts = s.pts.map((p, i) => i === s.me ? p + 1 : p); GG.buzz(40); } pull(); }
function fin() { s.end = 0; s.st = 'turn'; GG.beep(); }
GG.add({
  id: 'quiz', name: '스피드 퀴즈', man: [3, 12], cat: '모임', find: '몸으로 말해요 초성 퀴즈 낱말 맞히기 제스처 단어', keep: () => GG.save('quiz', s), step: () => s.st + s.me + s.r + s.q, leave() { if (s.st === 'play') { s.st = 'turn'; s.end = 0; GG.save('quiz', s); } },
  view() {
    const h = GG.head('스피드 퀴즈', s.st === 'set' ? '' : `${s.mode === 2 && prev ? '<button class="nv" data-a="undo">되돌리기</button>' : ''}<button class="nv" data-a="set">처음으로</button>`); let b;
    if (s.st === 'set') b = `<div class="phl" ${GG.pic('quiz.jpg')}></div>${GG.tabs('mode', s.mode, MODE.map((m, i) => [i, i < 2 ? m + ' 설명' : '첫소리 맞히기']))}<div class="card"><p>${HOW[s.mode]}</p>${s.mode < 2 ? GG.loud() : ''}</div><div class="card">${GG.step('팀', s.tm, 'tm', '팀')}${s.mode === 2 ? '' : `${GG.step('한 팀에', s.rd, 'rd', '번씩')}<div class="sgr"><span>시간</span><div role="group">${[60, 90, 120].map(x => `<button data-a="sec" data-v="${x}" class="${s.sec === x ? 'on' : ''}" aria-pressed="${s.sec === x}">${x}초</button>`).join('')}</div></div>`}</div><div class="card"><h3>무엇으로 할까요?</h3><div class="whos w1">${['아무거나', ...topics()].map(t => `<button class="who${t === s.topic || !topics().includes(s.topic) && t === '아무거나' ? ' on' : ''}" data-a="topic" data-v="${t}">${t}</button>`).join('')}</div></div><div class="dock"><button class="go" data-a="start">시작하기</button></div>`;
    else if (s.st === 'ready') b = `${score()}<div class="card stage"><h1>${teams[s.me]} 차례예요</h1><p class="m">문제를 낼 사람이 폰을 들어요. 시작을 누르면 낱말이 나와요</p></div><div class="dock"><button class="go" data-a="play">시작, ${s.sec}초</button></div>`;
    else if (s.st === 'play') b = `<div class="qt"><span>${teams[s.me]}</span><b id="tm">${left()}</b><span>${s.log.filter(x => x[1]).length}개 맞힘</span></div><div class="qw ${size(s.word)}"><b>${s.word}</b><span>${s.now}</span></div><div class="dock"><div class="two"><button class="b" data-a="no">통과</button><button class="go" data-a="yes">맞혔어요</button></div></div>`;
    else if (s.st === 'turn') { const ok = s.log.filter(x => x[1]).length, last = s.r + 1 >= s.rd && s.me + 1 >= s.tm; b = `${score()}<div class="card"><p class="say">${teams[s.me]}, ${ok}개 맞혔어요</p>${s.log.length ? `<p class="m">잘못 눌렀으면 그 낱말을 눌러서 바꿔요</p><ul class="ql">${s.log.map(([w, o], i) => `<li><button data-a="flip" data-v="${i}" class="${o ? '' : 'no'}"><span>${w}</span><i>${o ? '맞힘' : '통과'}</i></button></li>`).join('')}</ul>` : ''}</div><div class="dock"><button class="go" data-a="nextteam">${last ? '점수 보기' : `${teams[(s.me + 1) % s.tm]} 차례로`}</button></div>`; }
    else if (s.st === 'cho') b = `${score()}<div class="qw ${size(s.word)}"><b>${s.open ? s.word : GGWords.cho(s.word)}</b><span>${s.now}, ${s.q + 1}번째 문제</span></div><div class="dock">${s.open ? `<p class="m" style="margin-bottom:8px">누가 맞혔어요?</p><div class="qa">${s.pts.map((_, i) => `<button class="b" data-a="got" data-v="${i}">${teams[i]}</button>`).join('')}<button class="b" data-a="got" data-v="-1">아무도</button></div>` : '<button class="go" data-a="open1">답 보기</button>'}</div>`;
    else { const top = Math.max(...s.pts), w = teams.filter((_, i) => s.pts[i] === top); b = `${score()}<div class="card stage"><h1>${w.length > 1 ? `${w.join(', ')}이 비겼어요!` : `${w[0]}이 이겼어요!`}</h1><p class="m">${top}개를 맞혔어요</p></div><div class="dock"><button class="go" data-a="start">한 판 더</button></div>`; }
    return `<div class="in">${h}${b}</div>`;
  },
  act: {
    mode(v) { s.mode = +v; if (!topics().includes(s.topic)) s.topic = '아무거나'; }, topic(v) { s.topic = v; }, sec(v) { s.sec = +v; }, bump(v, b) { const k = b.dataset.k; s[k] = GG.lim(s[k] + +v, k === 'tm' ? 2 : 1, k === 'tm' ? 4 : 5); },
    start() { prev = null; Object.assign(s, { st: s.mode === 2 ? 'cho' : 'ready', me: 0, r: 0, q: 0, pts: Array(s.tm).fill(0), log: [], end: 0 }); if (s.mode === 2) pull(); },
    play() { GG.wakeSound(1); s.log = []; pull(); s.st = 'play'; s.end = Date.now() + s.sec * 1000; }, yes() { answer(1); }, no() { answer(0); },
    nextteam() { s.log = []; if (++s.me >= s.tm) { s.me = 0; s.r++; } s.st = s.r >= s.rd ? 'over' : 'ready'; },
    open1() { s.open = 1; }, flip(v) { const o = !s.log[+v][1]; s.log = s.log.map((x, i) => i === +v ? [x[0], +o] : x); s.pts = s.pts.map((p, i) => i === s.me ? p + (o ? 1 : -1) : p); }, undo() { if (prev) { s = JSON.parse(prev); prev = null; } },
    got(v) { prev = JSON.stringify(s); if (+v >= 0) s.pts = s.pts.map((p, i) => i === +v ? p + 1 : p); if (++s.q >= QN) s.st = 'over'; else pull(); },
    set() { const old = JSON.stringify(s), t = Date.now(); s.st = 'set'; const o = JSON.parse(old); if (o.st !== 'over') GG.toast('하던 판을 그만뒀어요', 0, () => { if (o.end) o.end += Date.now() - t; s = o; }); },
  },
  tick(n, on) { if (s.st !== 'play' || !on) return; const t = GG.$('#tm'); if (t) { t.textContent = left(); t.classList.toggle('hot', left() <= 10); } if (n >= s.end) { fin(); GG.save('quiz', s); GG.draw(1); } },
  css: `
.qz{display:flex;margin:0 -16px;border-bottom:1px solid var(--line)}.qz div{flex:1;text-align:center;padding:8px 4px;color:var(--mute);border-right:1px solid var(--line)}.qz div:last-child{border:0}.qz span{display:block;font-size:14px}.qz b{font-size:24px;line-height:1.2}.qz .on{background:var(--btn);color:var(--btni)}
.qt{display:flex;align-items:center;justify-content:space-between;padding:10px 0}.qt b{font-size:44px;font-weight:300;line-height:1;font-variant-numeric:tabular-nums}.qt .hot{color:var(--red);font-weight:700}.qt span{min-width:76px;font-size:15px;color:var(--mute)}.qt span:last-child{text-align:right}
.qw{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:min(54vh,460px);margin:0 -16px 16px;padding:20px 14px;background:#f8f6ef;border:solid var(--line);border-width:1px 0;text-align:center}.qw b{font:clamp(84px,27vw,124px)/1.05 "GG Pen",cursive;color:#1f2844;word-break:keep-all}.qw.md b{font-size:clamp(62px,20vw,92px)}.qw.sm b{font-size:clamp(48px,15vw,70px)}.qw.xs b{font-size:clamp(40px,12.5vw,56px)}.qw span{color:var(--mute);font-size:15px}
.qa{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:8px}
.ql{list-style:none;margin:10px 0 0;padding:0}.ql li{border-bottom:1px solid var(--line)}.ql button{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:52px;border:0;background:none;padding:0;text-align:left;color:var(--good)}.ql i{font-style:normal;font-size:15px;font-weight:600;border:1px solid var(--edge);border-radius:3px;padding:6px 12px}.ql span{color:var(--ink);font-size:17px}.ql .no,.ql .no span{color:var(--mute)}.ql .no i{font-weight:400}.say{font-size:23px;font-weight:700;letter-spacing:-.035em}`,
});
}
