/* 블랙잭: 내 카드와 딜러 카드를 누르면 한 장 더 받을지 멈출지, 이길 확률은 얼마인지 (계산은 calc/blackjack.js)
   거는 돈은 계산하지 않아요 */
{
const B = GGBlackjack, RK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10'], blank = () => ({ my: [], up: null, seen: Array(10).fill(0), n: 6, to: 'my' });
let s = Object.assign(blank(), GG.load('blackjack', {})), hist = [], memo = ['', null];
const snap = () => { hist.push(JSON.stringify(s)); if (hist.length > 60) hist.shift(); };
const deck = () => { const d = B.full(s.n).map((x, i) => x - s.seen[i]); for (const c of [...s.my, ...(s.up == null ? [] : [s.up])]) d[c]--; return d; };
const answer = () => { const k = JSON.stringify([s.my, s.up, s.seen, s.n]); if (memo[0] !== k) memo = [k, B.advise(s.my, s.up, deck())]; return memo[1]; };
const card = (c, k, i) => c == null ? `<button class="bjc e${s.to === k ? ' nx' : ''}" data-a="to" data-v="${k}" aria-label="빈 자리">?</button>` : `<button class="bjc" data-a="cut" data-k="${k}" data-v="${i}" aria-label="${RK[c]}, 눌러서 지우기">${RK[c]}</button>`;
// 비기면 반만 이긴 것으로 쳐요. 추천도 같은 숫자로 정해요
const pw = x => (x[0] + x[1] / 2) * 100, row = (n, x, y, on) => `<div class="bar${on ? ' hi' : ''}"><span>${n}</span><i style="--w:${pw(x)}%"></i><b>${pw(x).toFixed(Math.round(pw(x)) === Math.round(pw(y)) ? 1 : 0)}%</b></div>`;
GG.add({
  id: 'blackjack', name: '블랙잭', man: [1, 8], cat: '카드', find: 'blackjack 21 히트 스탠드 딜러', keep: () => GG.save('blackjack', s),
  view() {
    const [t, soft] = B.total(s.my), ready = s.my.length > 1 && s.up != null, a = ready && t <= 21 ? answer() : null, D = deck(), seen = s.seen.reduce((x, y) => x + y, 0); let say, sub = '';
    if (s.my.length < 2) { say = s.my.length ? '한 장 더 눌러요' : '내 카드 두 장을 눌러요'; sub = 'J Q K는 10과 같아요'; }
    else if (t > 21) { say = `${t}점, 넘었어요`; sub = '이번 판은 졌어요. 다음 판을 눌러요'; }
    else if (s.up == null) { say = '딜러 카드를 눌러요'; sub = '딜러가 펼쳐 놓은 한 장이에요'; }
    else if (a.bj) { say = '블랙잭이에요!'; sub = a.stand[1] > .005 ? `딜러도 블랙잭이면 비겨요 (${Math.round(a.stand[1] * 100)}%)` : '이겼어요'; }
    else if (t === 21) { say = '21점, 멈춰요'; sub = '더 좋은 점수는 없어요'; }
    else { say = a.best === 'hit' ? '한 장 더 받아요' : '멈춰요'; sub = a.split ? '같은 카드 두 장은 둘로 나눌 수 있으면 나누는 게 더 좋아요 (스플릿)' : a.dbl ? '딱 한 장만 더 받는 더블을 할 수 있으면 더 좋아요' : a.best === 'hit' ? a.bust ? `한 장 더 받아서 21점을 넘을 확률은 ${Math.round(a.bust * 100)}%` : '한 장 더 받아도 넘을 일이 없어요' : `한 장 더 받으면 ${Math.round(a.bust * 100)}%는 21점을 넘어요`; }
    return `<div class="in">${GG.head('블랙잭', `<button class="nv" data-a="undo" ${hist.length ? '' : 'disabled'}>되돌리기</button><button class="nv" data-a="next" ${ready || t > 21 ? '' : 'disabled'}>다음 판</button>`)}
<div class="bjt"><div><span>딜러</span><div>${card(s.up, 'up', 0)}</div></div><div><span>나${s.my.length ? ` <b>${t}점</b>${soft && t < 21 ? '<small>A는 11</small>' : ''}` : ''}</span><div>${s.my.map((c, i) => card(c, 'my', i)).join('')}${s.my.length < 2 || s.to === 'my' && t < 21 ? card(null, 'my') : ''}</div></div></div>
<div class="card"><p class="say">${say}</p><p class="m">${sub}</p>${a && a.hit ? `<div style="margin-top:12px">${row('한 장 더', a.hit, a.stand, a.best === 'hit')}${row('멈추기', a.stand, a.hit, a.best !== 'hit')}</div><p class="m">이길 확률이에요. 비기면 반으로 쳐요</p>` : ''}</div>
<div class="card">${GG.tabs('to', s.to, [['my', '내 카드'], ['up', '딜러 카드'], ['seen', `다른 카드${seen ? ' ' + seen : ''}`]])}<div class="bjk">${RK.map((r, i) => `<button data-a="put" data-v="${i}" ${D[i] > 0 && (s.to !== 'my' || t < 21 || s.my.length < 2) ? '' : 'disabled'}>${i === 9 ? '10<small>J Q K</small>' : r}${s.to === 'seen' && s.seen[i] ? `<em>${s.seen[i]}</em>` : ''}</button>`).join('')}</div><p class="m" style="margin-top:10px">${s.to === 'seen' ? '다른 사람 카드처럼 이미 나온 카드를 눌러요. 많이 넣을수록 더 정확해요' : '카드를 다시 누르면 지워져요'}</p></div>
<div class="card">${GG.step('카드', s.n, 'n', '벌')}<button class="b" data-a="shuffle" ${seen ? '' : 'disabled'}>카드를 새로 섞었어요</button><p class="m" style="margin-top:10px">다음 판을 누르면 이번에 본 카드를 기억했다가 계산에 넣어요. 새로 섞으면 잊어버려요</p></div>
<div class="card"><h3>이렇게 해요</h3><ul class="rules"><li>카드를 더한 점수가 21에 가까운 쪽이 이겨요. 21을 넘으면 바로 져요</li><li>J Q K는 10점, A는 1점이나 11점 중에 좋은 쪽으로 세요</li><li>두 장을 받고, 한 장 더 받을지 멈출지 정해요</li><li>처음 두 장이 A와 10점짜리면 블랙잭이에요</li></ul></div>
<p class="foot">딜러는 17점부터 멈추고, 처음에 블랙잭이 아닌지 확인한다고 보고 세요. 카지노에서는 이런 도움을 받으면서 할 수 없어요. 집에서 재미로 할 때만 써요.</p></div>`;
  },
  act: {
    to(v) { s.to = v; },
    put(v) { snap(); v = +v; if (s.to === 'seen') s.seen = s.seen.map((x, i) => i === v ? x + 1 : x); else if (s.to === 'up') { s.up = v; s.to = 'my'; } else { s.my = [...s.my, v]; if (s.my.length === 2 && s.up == null) s.to = 'up'; } GG.buzz(); },
    cut(v, b) { snap(); if (b.dataset.k === 'up') { s.up = null; s.to = 'up'; } else { s.my = s.my.filter((_, i) => i !== +v); s.to = 'my'; } },
    next() { snap(); const n = [...s.seen]; for (const c of [...s.my, ...(s.up == null ? [] : [s.up])]) n[c]++; const left = B.full(s.n).reduce((a, x, i) => a + x - n[i], 0); s = { ...s, my: [], up: null, seen: left < 20 ? Array(10).fill(0) : n, to: 'my' }; if (left < 20) GG.toast('카드가 거의 다 나와서 새로 섞은 것으로 할게요'); },
    shuffle() { const old = s; snap(); s = { ...s, seen: Array(10).fill(0) }; GG.toast('새로 섞었어요', 0, () => { s = old; }); },
    bump(v) { const n = GG.lim(s.n + +v, 1, 8), f = B.full(n), used = [...s.seen]; for (const c of [...s.my, ...(s.up == null ? [] : [s.up])]) used[c]++; if (used.some((x, i) => x > f[i])) return GG.toast('이미 나온 카드가 더 많아요'); s.n = n; }, undo() { if (hist.length) s = JSON.parse(hist.pop()); },
  },
  css: `
.bjt{margin:0 -16px;padding:12px 16px 16px;background:#0f3b26 url(photos/felt.jpg) center/cover;color:#fff;display:grid;gap:10px}.bjt>div>span{display:flex;align-items:baseline;gap:8px;font-size:15px;margin-bottom:4px}.bjt b{font-size:19px}.bjt small{font-size:13px;opacity:.85}.bjt>div>div{display:flex;flex-wrap:wrap;gap:7px;min-height:66px}
.bjc{width:48px;height:66px;border:0;border-radius:4px;background:#fbfaf6;color:#1b1b1f;font-size:24px;font-weight:700;letter-spacing:-.04em;padding:0;box-shadow:0 2px 5px #0006}.bjc.e{background:none;color:#fff;border:1px solid #fff8;box-shadow:none;font-weight:400;font-size:22px}.bjc.nx{border:2px solid #fff}
.say{font-size:27px;font-weight:700;letter-spacing:-.035em;line-height:1.3;margin-bottom:2px}.bar.hi{font-weight:700}
.bjk{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:12px}.bjk button{position:relative;height:56px;border:1px solid var(--edge);border-radius:3px;background:none;font-size:21px;font-weight:600;padding:0;line-height:1.1}.bjk button:disabled{opacity:.35}.bjk small{display:block;font-size:13px;font-weight:400}.bjk em{position:absolute;right:3px;top:3px;min-width:18px;padding:0 4px;background:var(--red);color:#fff;font:600 13px/18px "GG Sans",sans-serif}`,
});
}
