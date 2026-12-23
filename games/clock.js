/* 차례 시계: 보드게임 · 장기 · 바둑에서 누가 오래 생각하는지 재요. 2~6명 */
{
const blank = { st: 'set', n: 2, mode: 0, min: 10, inc: 0, sec: 60, me: 0, left: [], used: [], cnt: 0, t: 0, out: [], pause: 0, rang: 0, prev: null };
let s = Object.assign({}, blank, GG.load('clock', {})), last = -1;
const nm = i => GG.esc(GG.nm(i)), full = () => (s.mode ? s.sec : s.min * 60) * 1000, live = () => s.st === 'play' && !s.pause, gone = () => live() ? Date.now() - s.t : 0;
const ms = i => Math.max(0, s.left[i] - (i === s.me ? gone() : 0)), txt = i => { const x = Math.ceil(ms(i) / 1000); return x >= 3600 ? `${Math.floor(x / 3600)}:${GG.mmss(x % 3600).padStart(5, '0')}` : GG.mmss(x); };
const long = x => { x = Math.round(x / 1000); return x < 60 ? `${x}초` : `${Math.floor(x / 60)}분${x % 60 ? ` ${x % 60}초` : ''}`; };
const nextOf = i => { for (let k = 1; k <= s.n; k++) { const j = (i + k) % s.n; if (!s.out[j]) return j; } return i; };
const hold = () => { if (!live()) return; const g = gone(); s.left[s.me] = Math.max(0, s.left[s.me] - g); s.used[s.me] += g; s.pause = 1; };
const face = (i, turn) => `<button class="fc${i === s.me ? ' on' : ''}${turn ? ' up' : ''}${s.out[i] ? ' out' : ''}" data-a="${i === s.me ? 'tap' : 'none'}" data-v="${i}" ${i === s.me ? '' : 'disabled'}><span>${nm(i)}</span><b data-t="${i}">${txt(i)}</b><em>${s.out[i] ? '시간이 끝났어요' : i === s.me ? s.pause ? '멈췄어요' : '다 했으면 눌러요' : ''}</em></button>`;
GG.add({
  id: 'clock', name: '차례 시계', man: [2, 6], cat: '도구', find: '체스 시계 장기 바둑 초읽기 타이머 시간 재기 턴', keep: () => GG.save('clock', s), people: () => s.n, step: () => s.st, leave() { hold(); GG.save('clock', s); },
  view() {
    if (s.st === 'set') return `<div class="in">${GG.head('차례 시계')}<div class="phl" ${GG.pic('clock.jpg')}></div>${GG.tabs('mode', s.mode, [[0, '한 사람 시간'], [1, '한 차례 시간']])}<div class="card"><p>${s.mode ? '차례마다 시간을 새로 줘요. 끝나 가면 소리가 나요' : '저마다 시간을 나눠 받고, 자기 차례에만 줄어들어요'}</p></div><div class="card">${GG.step('사람', s.n, 'n', '명')}${s.mode ? GG.seg('한 차례', 'sec', s.sec, [[30, '30초'], [60, '1분'], [120, '2분']]) : `${GG.step('한 사람', s.min, 'min', '분')}${GG.seg('누를 때마다', 'inc', s.inc, [[0, '그대로'], [5, '+5초'], [10, '+10초']])}`}<div style="margin-top:8px">${GG.nameBtn}</div>${GG.loud()}</div><div class="card"><h3>누가 먼저 해요?</h3>${GG.whos(s.n, 'first', s.me)}</div><div class="dock"><button class="go" data-a="start">시작하기</button></div></div>`;
    if (s.st === 'end') { const L = [...Array(s.n).keys()].sort((a, b) => s.used[b] - s.used[a]), top = s.used[L[0]] || 1; return `<div class="in">${GG.head('차례 시계')}<div class="card stage"><h1>${GG.J(nm(L[0]), '이', '가')} 가장 오래 생각했어요</h1><p class="m">모두 ${s.cnt}번 차례가 돌았어요</p></div><div class="card"><ul class="ul">${L.map(i => `<li><span>${nm(i)}</span><i><u style="width:${(s.used[i] / top * 100).toFixed(0)}%"></u></i><b>${long(s.used[i])}</b></li>`).join('')}</ul></div><div class="dock"><button class="go" data-a="set">다시 하기</button></div></div>`; }
    const btn = `<div class="cb"><button class="b" data-a="stop">그만하기</button><button class="b" data-a="back1" ${s.prev ? '' : 'disabled'}>되돌리기</button><button class="go" data-a="hold">${s.pause ? '이어서' : '잠깐 멈춤'}</button></div>`;
    return `<div class="in ck">${s.n === 2 ? face(1, true) + btn + face(0) : `${face(s.me)}<div class="co">${[...Array(s.n - 1)].map((_, k) => { const i = (s.me + 1 + k) % s.n; return `<div class="${s.out[i] ? 'out' : ''}"><span>${i === nextOf(s.me) ? '다음 ' : ''}${nm(i)}</span><b data-t="${i}">${txt(i)}</b></div>`; }).join('')}</div>${btn}`}</div>`;
  },
  act: {
    mode(v) { s.mode = +v; }, sec(v) { s.sec = +v; }, inc(v) { s.inc = +v; }, first(v) { s.me = +v; }, bump(v, b) { const k = b.dataset.k; s[k] = k === 'n' ? GG.lim(s.n + +v, 2, 6) : GG.lim(s.min + +v, 1, 90); if (s.me >= s.n) s.me = 0; },
    start() { GG.wakeSound(1); Object.assign(s, { st: 'play', left: Array(s.n).fill(full()), used: Array(s.n).fill(0), out: Array(s.n).fill(0), cnt: 0, pause: 0, rang: 0, prev: null, t: Date.now() }); },
    tap() {
      if (s.pause) { s.pause = 0; s.t = Date.now(); return; }
      GG.wakeSound(1); GG.blip(700, .06, .25); GG.buzz(25); const g = gone(); s.prev = { me: s.me, left: [...s.left], used: [...s.used], out: [...s.out], cnt: s.cnt };
      s.used[s.me] += g; s.left[s.me] = s.mode ? full() : Math.max(0, s.left[s.me] - g) + (s.out[s.me] ? 0 : s.inc * 1000); s.cnt++; s.me = nextOf(s.me); s.rang = 0; s.t = Date.now();
    },
    back1() { const p = s.prev; if (!p) return; s.me = p.me; s.left = p.left; s.used = p.used; s.out = p.out; s.cnt = p.cnt; s.prev = null; s.rang = 0; s.t = Date.now(); },
    hold() { if (s.pause) { s.pause = 0; s.t = Date.now(); } else hold(); }, stop() { hold(); s.st = 'end'; GG.toast('그만했어요', 0, () => { s.st = 'play'; s.pause = 1; }); }, set() { s.st = 'set'; }, none() { return false; },
  },
  tick(n, on) {
    if (!live() || !on) return; document.querySelectorAll('.ck [data-t]').forEach(e => { const i = +e.dataset.t, t = txt(i); if (e.textContent !== t) e.textContent = t; });
    const x = Math.ceil(ms(s.me) / 1000), f = GG.$('.fc.on'); if (f) f.classList.toggle('hot', x <= 10); if (x !== last && x > 0 && x <= 10) GG.blip(x < 4 ? 1500 : 1000, .06, .25); last = x;
    if (!x && !s.rang) { s.rang = 1; GG.beep(); if (!s.mode) s.out[s.me] = 1; GG.save('clock', s); if (!s.mode && s.out.filter(o => !o).length < 1) { hold(); s.st = 'end'; } GG.draw(); }
  },
  css: `
.ck{display:flex;flex-direction:column;min-height:calc(100dvh - var(--st));padding:0!important;margin-bottom:calc(-28px - env(safe-area-inset-bottom,0px))!important}.fc{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:100%;min-height:190px;border:0;background:#e9e7df;color:#6d6b62;padding:10px}.fc:disabled{opacity:1}.fc.up{transform:rotate(180deg)}.fc span{font-size:19px;font-weight:600}.fc b{font-size:clamp(76px,25vw,128px);font-weight:300;line-height:1;letter-spacing:-.04em;font-variant-numeric:tabular-nums}.fc em{font-style:normal;font-size:16px;min-height:24px}
.fc.on{background:#17181b;color:#fff}.fc.hot{background:var(--red)}.fc.on:active{opacity:.85}.fc.out:not(.on){text-decoration:line-through;opacity:.6}
.cb{display:grid;grid-template-columns:1fr 1fr 1.2fr;gap:8px;padding:10px 12px;background:var(--bg)}.cb button{padding:6px 4px;font-size:15px}.cb:last-child{padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))}
.co{background:var(--bg)}.co div{display:flex;justify-content:space-between;align-items:center;min-height:48px;padding:0 16px;border-bottom:1px solid var(--line)}.co b{font-size:21px;font-weight:500;font-variant-numeric:tabular-nums}.co .out{opacity:.45;text-decoration:line-through}
.ul{list-style:none;margin:0;padding:0}.ul li{display:grid;grid-template-columns:88px 1fr auto;align-items:center;gap:10px;min-height:48px;border-bottom:1px solid var(--line)}.ul li:last-child{border:0}.ul span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ul i{height:4px;background:var(--line)}.ul u{display:block;height:4px;background:var(--ink)}`,
});
}
