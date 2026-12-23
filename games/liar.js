/* 라이어 게임: 한 명만 낱말을 몰라요. 폰을 돌려 보고 한마디씩 설명해요. 낱말은 calc/words.js
   바보 라이어(fool)는 라이어도 비슷한 낱말을 받아요. 자기가 라이어인 줄 몰라요 */
{
const W = Object.fromEntries(Object.entries(GGWords.all).filter(([k]) => k !== '행동으로 하기')), PAIRS = GGWords.pairs;
const TOP = Object.keys(W), blank = { st: 'set', n: 5, fool: 0, topic: '음식', now: '음식', word: '', fake: '', liar: 0, first: 0, i: 0, end: 0, rung: 0, used: {} };
let s = Object.assign({}, blank, GG.load('liar', {})); if (!W[s.topic] && s.topic !== '아무거나') s.topic = '음식';
const size = w => w.length > 7 ? 'xl' : w.length > 4 ? 'long' : '';
const deal = () => {
  const t = s.fool ? '짝' : s.topic === '아무거나' ? TOP[GG.R(TOP.length)] : s.topic, all = s.fool ? PAIRS.map(p => p[0]) : W[t];
  let u = s.used[t] || []; if (u.length >= all.length) u = [];
  const left = all.filter(w => !u.includes(w)), w = left[GG.R(left.length)]; // 나온 낱말은 다 돌 때까지 다시 안 나와요
  const p = GG.mix(s.fool ? PAIRS.find(x => x[0] === w) : [w, '']);
  s.used[t] = [...u, w]; Object.assign(s, { st: 'deal', i: 0, now: s.fool ? '' : t, word: s.fool ? p[0] : w, fake: s.fool ? p[1] : '', liar: GG.R(s.n), first: GG.R(s.n), rung: 0 });
};
GG.add({
  id: 'liar', name: '라이어 게임', man: [3, 12], cat: '모임', find: '라이어게임 거짓말 낱말 단어', keep: () => GG.save('liar', s), people: () => s.n,
  step: () => s.st + s.i,
  view() {
    const h = GG.head('라이어 게임', s.st === 'set' ? '' : '<button class="nv" data-a="set">처음으로</button>'); let b;
    if (s.st === 'set') b = `<div class="phl" ${GG.pic('liar.jpg')}></div><div class="card">${GG.step('사람', s.n, 'n', '명')}${GG.nameBtn}</div><div class="card">${GG.seg('라이어는', 'fool', s.fool, [[0, '낱말을 몰라요'], [1, '다른 낱말']])}<p class="m">${s.fool ? '바보 라이어예요. 라이어도 비슷한 낱말을 받아서, 자기가 라이어인 줄 몰라요' : '라이어는 자기가 라이어인 걸 알고, 아는 척해요'}</p></div>${s.fool ? '' : `<div class="card"><h3>무엇으로 할까요?</h3><div class="whos w1">${['아무거나', ...TOP].map(t => `<button class="who${t === s.topic ? ' on' : ''}" aria-pressed="${t === s.topic}" data-a="topic" data-v="${t}">${t}</button>`).join('')}</div></div>`}<div class="card"><h3>이렇게 해요</h3><p>${s.fool ? '한 명만 다른 낱말을 받아요.' : '한 명만 낱말을 몰라요.'} 폰을 돌려 보고, 돌아가며 낱말을 한마디로 설명해요. ${s.fool ? '누구 낱말이 다른지' : '누가 라이어인지'} 찾아요. 들켜도 낱말을 맞히면 라이어가 이겨요.</p></div><div class="dock"><button class="go" data-a="deal">시작하기</button></div>`;
    else if (s.st === 'deal' && s.fool) { const w = s.i === s.liar ? s.fake : s.word; b = GG.pass(s.i, s.n, w, '내 낱말만 다를 수도 있어요', size(w)); }
    else if (s.st === 'deal') b = GG.pass(s.i, s.n, s.i === s.liar ? '라이어' : s.word, s.i === s.liar ? `낱말을 몰라요. 아는 척해요 (${s.now})` : '라이어에게 들키지 않게 설명해요', s.i !== s.liar ? size(s.word) : '');
    else if (s.st === 'talk') b = `<div class="card stage"><h1>${GG.esc(GG.nm(s.first))}부터 한마디씩</h1><p class="m">낱말을 말하지 말고 설명해요. ${s.fool ? '나 혼자 다른 낱말 같으면 얼른 맞춰서 말해요' : '주제는 ' + s.now}</p><div class="big" id="tm">${left()}</div><div class="stack" style="margin-top:16px"><button class="b" data-a="more">1분 더</button><button class="go" data-a="show">라이어 보기</button></div></div>`;
    else b = `<div class="card stage"><p class="m" style="margin:0">라이어는</p><h1 style="font-size:46px">${GG.esc(GG.nm(s.liar))}</h1><p class="m">${s.fool ? `라이어만 "${s.fake}", 나머지는 "${s.word}"` : `낱말은 "${s.word}"`}${GG.J(s.word, '이었어요', '였어요').slice(s.word.length)}. 라이어가 ${s.fool ? '모두의 ' : ''}낱말을 맞히면 라이어가 이겨요</p><button class="go" data-a="deal">한 판 더</button></div>`;
    return `<div class="in">${h}${b}</div>`;
  },
  act: {
    bump(v) { s.n = GG.lim(s.n + +v, 3, 12); }, topic(v) { s.topic = v; }, fool(v) { s.fool = +v; }, deal, set() {
      const old = { ...s }, t = Date.now(); s.st = 'set';
      if (old.st !== 'end') GG.toast('하던 판을 그만뒀어요', 0, () => { if (old.end) old.end += Date.now() - t; s = old; });
    }, show() { s.st = 'end'; },
    next() { if (++s.i >= s.n) { s.st = 'talk'; s.end = Date.now() + 180000; GG.wakeSound(1); } },
    more() { s.end = Math.max(Date.now(), s.end) + 60000; s.rung = 0; GG.wakeSound(1); },
  },
  tick(n, on) {
    if (s.st !== 'talk') return; const t = GG.$('#tm'); if (on && t) t.textContent = left();
    if (on && !s.rung && n >= s.end) { s.rung = 1; GG.beep(); GG.speak('시간이 다 됐어요. 라이어를 골라요'); GG.save('liar', s); }
  },
  css: `[data-g=liar] .secret{background:#fbfaf5;color:#222;box-shadow:0 1px 0 #0002,0 8px 22px #0002;border-radius:1px}[data-g=liar] .secret b{background:none;color:#444}
[data-g=liar] .secret.open b{font:clamp(76px,25vw,100px)/1.05 "GG Pen",cursive;color:#1f2844}[data-g=liar] .secret.long b{font-size:clamp(56px,17vw,72px)}[data-g=liar] .secret.xl b{font-size:clamp(42px,13vw,54px);word-break:keep-all}[data-g=liar] .secret.open span{color:#555}`,
});
function left() { return GG.mmss(Math.max(0, Math.ceil((s.end - Date.now()) / 1000))); }
}
