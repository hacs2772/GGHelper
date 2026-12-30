/* 사다리타기: 당첨 뽑기, 순서 정하기, 직접 적기 (길은 calc/ladder.js) */
{
const L = GGLadder, blank = { st: 'set', n: 4, mode: 0, win: 1, txt: [], L: null, res: [], open: [], cur: -1 };
let s = Object.assign({}, blank, GG.load('ladder', {})), fresh = 0;
const stop = () => { clearTimeout(fresh); fresh = 0; };
const nm = i => GG.esc(GG.nm(i)), VW = () => Math.min(innerWidth, 520) - 4, VH = () => Math.round(Math.min(innerHeight * .44, 320)), X = i => ((i + .5) / s.n * VW()).toFixed(1), yy = r => (12 + (r + 1) / (s.L.length + 1) * (VH() - 24)).toFixed(1);
const result = () => s.mode === 0 ? GG.mix([...Array(s.n)].map((_, i) => i < s.win ? '당첨' : '꽝')) : s.mode === 1 ? GG.mix([...Array(s.n)].map((_, i) => ['첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째'][i])) : [...Array(s.n)].map((_, i) => (s.txt[i] || '').trim() || `${i + 1}번`);
const path = i => L.walk(s.L, i).map(([c, r], k) => `${k ? 'L' : 'M'}${X(c)} ${r < 0 ? 0 : r === s.L.length ? VH() : yy(r)}`).join('');
const sheet = () => GG.sheet(GG.shead('결과 적기', '사다리 아래에 놓을 것을 적어요', '다 됐어요') + `<div class="nms">${[...Array(s.n)].map((_, i) => `<label>${i + 1}<input data-res="${i}" maxlength="8" value="${GG.esc(s.txt[i] || '')}" placeholder="${['설거지', '심부름', '간식 사기', '통과', '노래하기', '어깨 주무르기', '청소하기', '한 번 더'][i]}" aria-label="${i + 1}번 결과" autocomplete="off"></label>`).join('')}</div>`, { top: true });
document.addEventListener('input', e => { const k = e.target.dataset.res; if (k == null) return; for (let i = 0; i < 8; i++) s.txt[i] = s.txt[i] || ''; s.txt[+k] = e.target.value; GG.save('ladder', s); GG.draw(); });
GG.add({
  id: 'ladder', name: '사다리타기', man: [2, 8], cat: '도구', find: '사다리 당첨 꽝 뽑기 순서 내기 벌칙', keep: () => GG.save('ladder', s), people: () => s.n, step: () => s.st,
  view() {
    if (s.st === 'set') return `<div class="in">${GG.head('사다리타기')}<div class="phl" ${GG.pic('ladder.jpg')}></div>${GG.tabs('mode', s.mode, [[0, '당첨 뽑기'], [1, '순서 정하기'], [2, '직접 적기']])}<div class="card">${GG.step('사람', s.n, 'n', '명')}${s.mode === 0 ? GG.step('당첨', s.win, 'win', '명') : ''}<div class="${s.mode === 2 ? 'two' : ''}" style="margin-top:8px">${GG.nameBtn}${s.mode === 2 ? '<button class="b" data-a="write">결과 적기</button>' : ''}</div>${s.mode === 2 ? `<p class="m" style="margin-top:12px">${result().map(GG.esc).join(', ')}</p>` : ''}</div><div class="dock"><button class="go" data-a="make">사다리 만들기</button></div></div>`;
    const any = s.open.some(Boolean), all = s.open.every(Boolean), c = s.cur, hit = i => s.res[L.end(s.L, i)], won = s.open.map((_, i) => i).filter(i => hit(i) === '당첨'), bars = s.L.map((row, r) => row.map((x, k) => x ? `M${X(k)} ${yy(r)}H${X(k + 1)}` : '').join('')).join('');
    return `<div class="in">${GG.head('사다리타기', '<button class="nv" data-a="set">처음으로</button>')}<p class="say ls">${c >= 0 ? fresh ? `${nm(c)}, 내려가는 중` : `${nm(c)}: ${GG.esc(hit(c))}` : all ? won.length ? `당첨은 ${won.map(nm).join(', ')}` : '다 열었어요' : '이름을 누르면 내려가요'}</p>
<div class="lad" style="--n:${s.n}"><div class="lr">${s.open.map((o, i) => `<button data-a="go" data-v="${i}" class="${i === c ? 'on' : o ? 'ok' : ''}">${nm(i)}</button>`).join('')}</div>
<svg viewBox="0 0 ${VW()} ${VH()}" preserveAspectRatio="none" aria-hidden="true"><path d="${s.res.map((_, i) => `M${X(i)} 0V${VH()}`).join('')}${any ? bars : ''}" class="ln"/>${c >= 0 ? `<path d="${path(c)}" class="pt${fresh ? ' an' : ''}" pathLength="1"/>` : ''}</svg>${any ? '' : '<p class="lcv">가로줄은 아직 가려 뒀어요</p>'}
<div class="lr lb">${s.res.map((r, k) => `<div class="${c >= 0 && !fresh && L.end(s.L, c) === k ? 'on' : ''}${r === '당첨' ? ' w' : ''}">${GG.esc(r)}</div>`).join('')}</div></div>
${any ? `<div class="card"><ul class="ll">${s.open.map((o, i) => o && !(fresh && i === c) ? `<li><span>${nm(i)}</span><b class="${hit(i) === '당첨' ? 'w' : ''}">${GG.esc(hit(i))}</b></li>` : '').join('')}</ul></div>` : ''}
<div class="dock"><div class="two"><button class="b" data-a="every" ${all ? 'disabled' : ''}>모두 보기</button><button class="go" data-a="make">새 사다리</button></div></div></div>`;
  },
  act: {
    mode(v) { s.mode = +v; }, bump(v, b) { const k = b.dataset.k; s[k] = GG.lim(s[k] + +v, k === 'n' ? 2 : 1, k === 'n' ? 8 : 7); s.win = GG.lim(s.win, 1, s.n - 1); }, write() { sheet(); return false; },
    make() { const o = { ...s }; stop(); if (o.st === 'play' && o.open.some(Boolean)) GG.toast('새 사다리예요', 0, () => { stop(); s = o; }); Object.assign(s, { st: 'play', L: L.make(s.n, Math.random), res: result(), open: Array(s.n).fill(0), cur: -1 }); },
    go(v) { s.cur = +v; s.open = s.open.map((o, i) => i === +v ? 1 : o); clearTimeout(fresh); fresh = GG.calm() ? 0 : setTimeout(() => { fresh = 0; GG.buzz(40); if (GG.now() && GG.now().id === 'ladder') GG.draw(); }, 1850); GG.buzz(20); }, every() { stop(); s.open = s.open.map(() => 1); }, set() { const o = { ...s }; stop(); s.st = 'set'; if (o.open.some(Boolean)) GG.toast('처음으로 왔어요', 0, () => { s = o; }); },
  },
  css: `
.ls{padding:14px 0 12px;font-size:23px;font-weight:700;letter-spacing:-.035em;min-height:62px}
.lad{position:relative;margin:0 -16px;background:#f8f6ef;border:solid var(--line);border-width:1px 0;padding:12px 2px}.lr{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:2px}
.lr button{min-height:48px;border:1px solid #1f2844;border-radius:3px;background:#fff;padding:2px;font:clamp(17px,5.6vw,24px)/1.05 "GG Pen",cursive;color:#1f2844;word-break:break-all;text-wrap:balance;overflow:hidden}.lr .ok{background:none;border-color:#b9b6a8;color:#6d6b62}.lr button.on{background:#1f2844;color:#fff}
.lad svg{display:block;width:100%;height:min(44vh,320px)}.lad path{fill:none;stroke-linecap:round;stroke-linejoin:round}.ln{stroke:#4a4d5e;stroke-width:3}.pt{stroke:#c4161c;stroke-width:6}
.an{stroke-dasharray:1;animation:ldr 1.8s linear}@keyframes ldr{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.lcv{position:absolute;left:24px;right:24px;top:42%;background:#1f2844;color:#fff;text-align:center;padding:14px 8px;font-size:16px}
.lb div{font:clamp(17px,5.6vw,24px)/1.05 "GG Pen",cursive;color:#1f2844;text-align:center;padding:9px 1px;word-break:break-all;text-wrap:balance;border-bottom:3px solid transparent}.lb .w,.ll .w{color:var(--red)}.lb .w{color:#c4161c}.lb .on{border-color:#c4161c}
.ll{list-style:none;margin:0;padding:0}.ll li{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line)}.ll li:last-child{border:0}.ll b{font-size:17px}`,
});
}
