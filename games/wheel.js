/* 돌림판: 점심, 벌칙, 사람, 직접 적기 */
{
const DEF = { eat: ['짜장면', '김밥', '피자', '떡볶이', '치킨', '라면', '햄버거', '국밥'], dare: ['노래 한 소절', '설거지', '심부름', '통과', '성대모사', '간식 사기', '막춤 추기', '한 번 더'], own: ['예', '아니요'] };
let s = Object.assign({ tab: 'eat', L: {}, out: [], n: 4, res: -1, rot: 0 }, GG.load('wheel', {})), ang = s.rot, raf = 0;
const all = () => s.tab === 'who' ? [...Array(s.n)].map((_, i) => GG.nm(i)) : (s.L[s.tab] || DEF[s.tab]).map(x => x.trim()).filter(Boolean);
const list = () => all().map((t, i) => [t, i]).filter(x => !s.out.includes(x[1])), fresh = () => { s.out = []; s.res = -1; };
const COL = ['#c8463d', '#e3ad3c', '#4f87ad', '#6f9c5c'];
function disc(L) {
  const n = L.length, a = Math.PI * 2 / n, pt = (r, t) => `${(200 + r * Math.sin(t)).toFixed(1)} ${(200 - r * Math.cos(t)).toFixed(1)}`, col = i => i === n - 1 && n % 4 === 1 && n > 1 ? 2 : i % 4;
  let g = `<defs>${COL.map((c, i) => `<pattern id="pc${i}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(${38 + i * 9})"><path d="M1 0V7M3.4 0V7M5.6 0V7" stroke="${c}" stroke-width="1.7" opacity=".62"/></pattern>`).join('')}</defs>`;
  g += '<circle cx="200" cy="200" r="194" fill="#f6f3ea"/>';
  L.forEach((_, i) => { g += n < 2 ? `<circle cx="200" cy="200" r="188" fill="url(#pc0)"/>` : `<path d="M200 200L${pt(188, i * a)}A188 188 0 ${n < 2 ? 1 : 0} 1 ${pt(188, (i + 1) * a)}Z" fill="url(#pc${col(i)})" stroke="#1f2844" stroke-width="2"/>`; });
  g += '<circle cx="200" cy="200" r="188" fill="none" stroke="#1f2844" stroke-width="3"/>';
  // 글자: 옆으로 눕히는 것과 바깥으로 뻗는 것 중에 더 크게 써지는 쪽으로
  L.forEach(([t], i) => {
    const cut = t.includes(' ') ? t.split(' ') : [t], mid = Math.ceil(cut.length / 2), R = cut.length > 1 ? [cut.slice(0, mid).join(' '), cut.slice(mid).join(' ')] : cut, k = Math.max(...R.map(x => x.length)), w = n < 3 ? 210 : Math.min(210, 2 * 132 * Math.tan(a / 2)), h = n < 3 ? 80 : 2 * 104 * Math.tan(Math.min(a / 2, 1.2));
    const f1 = Math.min(44, w * 1.02 / k), f2 = Math.min(40, 128 / k * 1.15, h * .62 / R.length), side = f2 > f1 * 1.1, f = Math.max(f1, f2), d = (i + .5) * 360 / n;
    g += `<g transform="rotate(${d.toFixed(2)} 200 200)${side ? ' rotate(-90 200 88)' : ''}"><text x="200" y="${side ? 88 : 70}" text-anchor="middle" font-size="${f.toFixed(1)}" fill="#1f2844">${R.map((x, j) => `<tspan x="200" dy="${j ? f * .92 : f * (.32 - (R.length - 1) * .46)}">${GG.esc(x)}</tspan>`).join('')}</text></g>`;
  });
  return `<div class="wh"><i></i><svg id="disc" viewBox="0 0 400 400" style="transform:rotate(${ang}deg)" role="img" aria-label="돌림판. ${L.map(x => GG.esc(x[0])).join(', ')}">${g}</svg><b></b></div>`;
}
const sheet = () => { const L = s.L[s.tab] || DEF[s.tab]; GG.sheet(GG.shead('칸 고치기', '비워 두면 그 칸은 없어져요. 열두 개까지 돼요', '다 됐어요') + `<div class="nms">${[...Array(12)].map((_, i) => `<label>${i + 1}<input data-wheel="${i}" maxlength="12" value="${GG.esc(L[i] || '')}" aria-label="${i + 1}번째 칸" autocomplete="off"></label>`).join('')}</div>${s.L[s.tab] && s.tab !== 'own' ? '<button class="b" data-a="reset" style="margin-bottom:14px">처음 목록으로</button>' : ''}`, { top: true }); };
document.addEventListener('input', e => { const k = e.target.dataset.wheel; if (k == null) return; const L = [...(s.L[s.tab] || DEF[s.tab])]; for (let i = 0; i < 12; i++) L[i] = L[i] || ''; L[+k] = e.target.value; s.L[s.tab] = L; fresh(); GG.save('wheel', s); GG.draw(); });
const halt = () => { cancelAnimationFrame(raf); raf = 0; ang = s.rot; };
GG.add({
  id: 'wheel', name: '돌림판', man: [1, 12], cat: '도구', find: '룰렛 뽑기 점심 메뉴 벌칙 돌리기 결정 추첨', keep: () => GG.save('wheel', s), people: () => s.n, step: () => s.tab, leave: halt,
  view() {
    const L = list(), hit = L.find(x => x[1] === s.res);
    return `<div class="in">${GG.head('돌림판')}${GG.tabs('tab', s.tab, [['eat', '점심'], ['dare', '벌칙'], ['who', '사람'], ['own', '직접 적기']])}<p class="say wr">${raf ? '빙글빙글' : hit ? `${GG.esc(hit[0])}!` : L.length < 2 ? L.length ? `${GG.esc(L[0][0])}만 남았어요` : '칸을 적어 주세요' : '무엇이 나올까요?'}</p>${L.length ? disc(L) : ''}
<div class="card">${s.tab === 'who' ? GG.step('사람', s.n, 'n', '명') + GG.nameBtn : '<button class="b" data-a="edit">칸 고치기</button>'}${s.out.length ? `<p class="m" style="margin:12px 0 0">뺀 것: ${s.out.map(i => GG.esc(all()[i] || '')).join(', ')}</p><button class="b" data-a="refill" style="margin-top:8px">다시 다 넣기</button>` : ''}</div>
<div class="dock">${hit && !raf && L.length > 1 ? `<div class="two"><button class="b" data-a="drop">이건 빼기</button><button class="go" data-a="go">또 돌리기</button></div>` : `<button class="go" data-a="go" ${raf || L.length < 2 ? 'disabled' : ''}>돌리기</button>`}</div></div>`;
  },
  act: {
    tab(v) { halt(); s.tab = v; fresh(); }, bump(v) { halt(); s.n = GG.lim(s.n + +v, 2, 12); fresh(); }, edit() { halt(); sheet(); return false; }, reset() { delete s.L[s.tab]; fresh(); GG.close(); }, refill() { halt(); fresh(); },
    drop() { const o = { ...s }; s.out = [...s.out, s.res]; s.res = -1; GG.toast('뺐어요', 0, () => { s = o; halt(); }); },
    go() {
      const L = list(), n = L.length; if (raf || n < 2) return false; GG.wakeSound(); const k = GG.R(n), a = 360 / n, from = ang % 360, end = 360 - (k + .15 + Math.random() * .7) * a, to = end + 360 * (end < from ? 7 : 6), T = 4600, t0 = performance.now();
      const done = () => { raf = 0; s.rot = ang = to % 360; s.res = L[k][1]; GG.buzz([60, 50, 60]); GG.blip(1320, .25, .25); GG.save('wheel', s); if (GG.now() && GG.now().id === 'wheel') GG.draw(); };
      if (GG.calm()) { done(); return false; }
      let cell = 0; const run = t => { const x = Math.min(1, Math.max(0, (t - t0) / T)); ang = from + (to - from) * (1 - (1 - x) ** 4); const e = document.getElementById('disc'); if (e) e.style.transform = `rotate(${ang}deg)`; const c = Math.floor(ang / a); if (c !== cell) { cell = c; GG.blip(700, .025, .12); } if (x < 1) raf = requestAnimationFrame(run); else done(); };
      s.res = -1; raf = requestAnimationFrame(run);
    },
  },
  css: `
.wr{padding:14px 0 12px;font-size:23px;font-weight:700;letter-spacing:-.035em;min-height:62px;line-height:1.3}
.wh{position:relative;margin:0 -16px;padding:26px 12px 12px;background:#3a2213 url(photos/wood.jpg) center/cover;display:flex;justify-content:center;overflow:hidden}
.wh svg{display:block;width:min(100%,400px,46vh);height:auto;aspect-ratio:1;border-radius:50%;box-shadow:0 5px 16px #0009;will-change:transform}.wh text{font-family:"GG Pen",cursive}
.wh i{position:absolute;z-index:1;top:9px;left:50%;margin-left:-15px;border:15px solid transparent;border-top:28px solid #c4231e;border-bottom:0;filter:drop-shadow(0 2px 2px #0007)}
.wh b{position:absolute;top:calc(50% + 7px);left:50%;width:26px;height:26px;margin:-13px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#ff8d84,#c4231e 45%,#7d100d);box-shadow:0 3px 5px #0007}`,
});
}
