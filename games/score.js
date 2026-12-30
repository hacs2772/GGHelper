/* 점수판 + 도구: 점수, 먼저 할 사람, 팀 나누기, 타이머, 주사위 */
{
let s = Object.assign({ tab: 'score', n: 4, s: [], h: [], low: false, tn: 2, sec: 60, dn: 2 }, GG.load('score', {}));
let pick = null, spin = 0, teams = null, end = s.end > Date.now() - 6e4 ? s.end : 0, left = end ? s.sec : s.left || s.sec, dice = null, pad = null, thrown = false;
const nm = i => GG.esc(GG.nm(i)), val = i => s.s[i] || 0, keep = () => GG.save('score', { ...s, end, left }); // 타이머는 폰이 앱을 꺼 버려도 이어서 가요
const hist = () => { s.h.push([...s.s]); if (s.h.length > 50) s.h.shift(); };
const throwDice = () => { dice = [...Array(s.dn)].map(() => 1 + GG.R(6)); };
const padView = () => GG.sheet(GG.shead(nm(pad.i), `지금 ${val(pad.i)}점. 몇 점을 바꿀까요?`) + `<p class="pn">${pad.t || '0'}</p><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '지우기', 0].map(k => `<button data-a="digit" data-v="${k}">${k}</button>`).join('')}</div><div class="two"><button class="b" data-a="give" data-v="-1">− 빼기</button><button class="go" data-a="give" data-v="1">+ 더하기</button></div>`);
GG.add({
  id: 'score', name: '점수판', light: true, man: [2, 12], cat: '도구', find: '점수 타이머 주사위 팀 순서 뽑기 스톱워치', keep, people: () => s.n, step: () => s.tab,
  enter() { if (!dice) throwDice(); },
  view() {
    const all = [...Array(s.n)].map((_, i) => val(i)), best = (s.low ? Math.min : Math.max)(...all), started = all.some(x => x); let b = '';
    if (s.tab === 'score') b = `${all.map((v, i) => { const top = started && v === best; return `<div class="pl"><button class="n" data-a="names">${nm(i)}${top ? '<em>1등</em>' : ''}</button><button class="s${String(v).length > 4 ? ' sm' : ''}" data-a="pad" data-v="${i}" aria-label="${nm(i)} ${v}점, 눌러서 숫자로 바꾸기">${v}</button><div>${[-1, 1, 5, 10].map(x => `<button data-a="add" data-i="${i}" data-v="${x}">${x > 0 ? '+' : '−'}${Math.abs(x)}</button>`).join('')}</div></div>`; }).join('')}<p class="m" style="margin-top:12px">큰 점수는 숫자를 눌러서 적어요</p><div class="card">${GG.step('사람', s.n, 'n', '명')}${GG.seg('1등은', 'low', s.low, [[0, '높은 점수'], [1, '낮은 점수']])}<div class="two" style="margin-top:8px">${GG.nameBtn}<button class="b" data-a="zero" ${all.some(x => x) ? '' : 'disabled'}>모두 0점으로</button></div></div>`;
    if (s.tab === 'first') b = `<div class="card stage"><h1>${pick == null || spin ? '누가 먼저 할까요?' : nm(pick) + ' 먼저!'}</h1><p class="m">버튼을 누르면 한 명을 골라 줘요</p>${GG.whos(s.n, '', pick)}<button class="go" data-a="first" ${spin ? 'disabled' : ''}>${pick == null ? '뽑기' : '다시 뽑기'}</button></div><div class="card">${GG.step('사람', s.n, 'n', '명')}<div style="margin-top:8px">${GG.nameBtn}</div></div>`;
    if (s.tab === 'team') b = `<div class="card">${GG.step('사람', s.n, 'n', '명')}${GG.step('팀', s.tn, 'tn', '팀')}</div>${teams ? teams.map((t, i) => `<div class="card"><h3>${i + 1}팀</h3><p class="tm">${t.map(nm).join(', ')}</p></div>`).join('') : ''}<button class="go" data-a="team">${teams ? '다시 나누기' : '팀 나누기'}</button>`;
    if (s.tab === 'time') b = `<div class="card stage"><div class="big" id="tm">${GG.mmss(Math.ceil(left))}</div>${GG.tabs('sec', s.sec, [[10, '10초'], [30, '30초'], [60, '1분'], [180, '3분'], [300, '5분'], [600, '10분']])}<div class="two" style="margin-top:16px"><button class="b" data-a="again">처음부터</button><button class="go" data-a="run">${end ? '멈추기' : '시작'}</button></div></div>`;
    if (s.tab === 'dice') b = `<div class="card stage"><button class="roll${thrown ? ' tum' : ''}" data-a="throw" aria-label="주사위 굴리기">${dice.map(d => `<div style="width:${s.dn > 3 ? 72 : 104}px">${GG.die(d)}</div>`).join('')}</button><h1>합계 ${dice.reduce((a, x) => a + x, 0)}</h1>${GG.step('주사위', s.dn, 'dn', '개')}<button class="go" data-a="throw">굴리기</button></div>`;
    return `<div class="in">${GG.head('점수판', s.tab === 'score' ? `<button class="nv" data-a="undo" ${s.h.length ? '' : 'disabled'}>되돌리기</button>` : '')}${GG.tabs('tab', s.tab, [['score', '점수'], ['first', '먼저 할 사람'], ['team', '팀'], ['time', '타이머'], ['dice', '주사위']])}${b}</div>`;
  },
  act: {
    tab(v) { s.tab = v; }, low(v) { s.low = v === '1'; },
    add(v, b) { hist(); s.s[+b.dataset.i] = val(+b.dataset.i) + +v; GG.buzz(); },
    undo() { if (s.h.length) s.s = s.h.pop(); }, zero() { const old = s.s, h = [...s.h]; hist(); s.s = []; GG.toast('모두 0점이에요', 0, () => { s.s = old; s.h = h; }); },
    pad(v) { pad = { i: +v, t: '' }; padView(); return false; },
    digit(v) { pad.t = v === '지우기' ? pad.t.slice(0, -1) : (pad.t + v).replace(/^0+/, '').slice(0, 5); padView(); return false; },
    give(v) { const x = +pad.t || 0; if (x) { hist(); s.s[pad.i] = val(pad.i) + v * x; } GG.close(); },
    bump(v, b) { clearInterval(spin); spin = 0; const k = b.dataset.k; s[k] = GG.lim(s[k] + +v, k === 'dn' ? 1 : 2, { n: 12, tn: Math.min(6, s.n), dn: 6 }[k]); s.tn = Math.min(s.tn, s.n); pick = teams = null; if (k === 'dn') throwDice(); },
    first() {
      const f = GG.R(s.n); if (GG.calm()) { pick = f; return; }
      let k = 0; clearInterval(spin); spin = setInterval(() => { k++; pick = k < 14 ? k % s.n : f; if (k >= 14) { clearInterval(spin); spin = 0; GG.buzz(60); } if (GG.now() && GG.now().id === 'score' && s.tab === 'first') GG.draw(); }, 80);
    },
    team() { const m = GG.mix([...Array(s.n).keys()]); teams = [...Array(s.tn)].map((_, i) => m.filter((_, j) => j % s.tn === i)); },
    sec(v) { s.sec = left = +v; end = 0; }, again() { left = s.sec; end = 0; },
    run() { GG.wakeSound(1); if (end) { left = Math.max(0, (end - Date.now()) / 1000); end = 0; } else { if (left <= 0) left = s.sec; end = Date.now() + left * 1000; } },
    throw() { throwDice(); thrown = true; setTimeout(() => { thrown = false; }); GG.buzz(20); },
  },
  // 다른 화면에 가 있어도 시간이 끝나면 알려 줘요
  tick(n, on) {
    if (!end) return; left = Math.max(0, (end - n) / 1000); const t = on && s.tab === 'time' && GG.$('#tm'); if (t) t.textContent = GG.mmss(Math.ceil(left));
    if (!left) { end = 0; keep(); GG.beep(); GG.toast('시간이 다 됐어요', 6000); if (on) GG.draw(); }
  },
  css: `
[data-g=score]{--bg:#f8f6ef;--line:#c9d6de}
.pl{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;padding:10px 0 0;border-bottom:1px solid #b9cbd8}
.pl>button{border:0;background:none;padding:0;min-height:52px}
.pl .n{font:34px/1.1 "GG Pen",cursive;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pl .n em{font:600 13px/1 "GG Sans",sans-serif;color:var(--red);margin-left:8px;vertical-align:6px}
.pl .s{font:64px/.86 "GG Pen",cursive;font-variant-numeric:tabular-nums;min-width:64px;text-align:right}.pl .sm{font-size:46px}
.pl div{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:2px 0 12px}
.pl div button{height:46px;border:1px solid #b9c8d3;border-radius:var(--rs);background:#fffc;font-size:17px;font-weight:500}.pl div button:active{background:#dfe8ee}
.tm{font:34px/1.2 "GG Pen",cursive}
.pn{font:300 64px/1.1 "GG Sans",sans-serif;text-align:center;font-variant-numeric:tabular-nums}
.keys{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:8px 0 14px}.keys button{height:52px;border:0;border-radius:var(--r);background:var(--fill);font-size:23px}.keys button:nth-child(10){font-size:15px}
.roll{border:0;width:calc(100% + 32px);display:flex;justify-content:center;flex-wrap:wrap;gap:14px;margin:-26px -16px 18px;padding:34px 16px;background:#3a2116 url(photos/wood.jpg) center/cover}.roll:active{opacity:1}
.tum img{animation:tum .42s ease-out}.tum div:nth-child(2n) img{animation-duration:.52s}
@keyframes tum{from{transform:translateY(-34px) rotate(-150deg)}65%{transform:rotate(14deg)}}`,
});
}
