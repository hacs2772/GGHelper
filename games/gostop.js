/* 고스톱 점수: 먹은 패를 누르면 몇 점인지 (계산은 calc/gostop.js). 돈 계산은 하지 않아요 */
{
const { CARDS, MONTHS, score } = GGGostop, blank = () => ({ on: [], pi: 0, go: 0, shake: 0, pibak: false, gwangbak: false });
let s = Object.assign(blank(), GG.load('gostop', {}));
const cards = (t, f) => `<div class="card"><h3>${t}</h3><div class="hwg">${CARDS.map((c, i) => f(c[1]) ? `<button class="hw${s.on.includes(i) ? ' on' : ''}" aria-pressed="${s.on.includes(i)}" aria-label="${c[0]}월 ${MONTHS[c[0]]} ${c[1]}" data-a="tap" data-v="${i}"><i style="background-position:${i % 12 / 11 * 100}% ${i > 11 ? 100 : 0}%"></i>${c[0]}월</button>` : '').join('')}</div></div>`;
const yes = (k, l, no) => `<button class="${s[k] && !no ? 'on' : ''}" aria-pressed="${!!s[k] && !no}" ${no ? 'disabled' : ''} data-a="flip" data-v="${k}"><span>${l}${no ? `<small>${no}</small>` : ''}</span></button>`;
GG.add({
  id: 'gostop', name: '고스톱 점수', cat: '화투', find: '맞고 화투 고스돕 광 피', keep: () => GG.save('gostop', s),
  view() {
    const r = score(s), why = [...r.list.map(x => `${x[0]} ${x[1]}점`), ...(r.base && s.go ? [`${s.go}고 +${s.go}`] : []), ...r.times.map(x => `${x[0]} ×${x[1]}`)];
    return `<div class="in">${GG.head('고스톱 점수', '<button class="nv" data-a="clear">비우기</button>')}<p class="m" style="padding-top:14px">내가 먹은 패를 눌러요</p>
${cards('광', t => t === '광')}${cards('열끗', t => t === '열끗')}${cards('띠', t => /단|띠/.test(t))}
<div class="card">${GG.step('피', s.pi, 'pi', '장')}<button class="b" data-a="two" ${s.pi > 28 ? 'disabled' : ''}>쌍피 먹었어요 (+2장)</button><p class="m" style="margin-top:10px">9월 국진 열끗을 피로 쓰면, 위에서 빼고 쌍피로 더해요</p></div>
<div class="card">${GG.step('고', s.go, 'go', '고')}${GG.step('흔들기', s.shake, 'shake', '번')}</div>
<div class="card"><h3>두 배가 되는 것</h3><div class="tg">${yes('pibak', '상대 피박', r.can.pibak ? '' : '내 피가 10장부터')}${yes('gwangbak', '상대 광박', r.can.gwangbak ? '' : '내 광이 3장부터')}</div></div>
<div class="sum"><b>${r.total}점</b><span>${why.join(' · ') || '아직 점수가 없어요'}</span></div></div>`;
  },
  act: {
    tap(v) { v = +v; s.on = s.on.includes(v) ? s.on.filter(x => x !== v) : [...s.on, v]; GG.buzz(); },
    two() { s.pi = GG.lim(s.pi + 2, 0, 30); }, flip(v) { s[v] = !s[v]; },
    bump(v, b) { const k = b.dataset.k; s[k] = GG.lim(s[k] + +v, 0, { pi: 30, go: 9, shake: 4 }[k]); },
    clear() { const old = s; s = blank(); if (old.on.length || old.pi || old.go) GG.toast('비웠어요'); },
  },
  css: `
.hwg{display:grid;grid-template-columns:repeat(6,1fr);gap:12px 5px}
.hwg .hw{border:0;background:none;padding:0;font-size:13px;color:var(--mute);line-height:1.4}
.hwg i{display:block;aspect-ratio:180/283;border-radius:3px;background:url(photos/hw.jpg) 0 0/1200% 200%;opacity:.34;margin-bottom:3px}
.hwg .on{color:var(--ink);font-weight:700}.hwg .on i{opacity:1;box-shadow:0 2px 6px #0007}
.sum{position:sticky;bottom:0;background:#141414;color:#fff;margin:0 -16px calc(-28px - env(safe-area-inset-bottom,0px));padding:12px 16px calc(16px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:16px;min-height:72px}
.sum b{font-size:40px;font-weight:700;letter-spacing:-.04em;line-height:1;white-space:nowrap}.sum span{font-size:14px;line-height:1.4;color:#d0d0cc}
.tg button{display:flex;width:100%;min-height:52px;align-items:center;justify-content:space-between;border:0;border-bottom:1px solid var(--line);background:none;padding:0;text-align:left}
.tg button::after{content:"아니요";color:var(--mute)}.tg .on::after{content:"네, 두 배";color:var(--red);font-weight:700}
.tg small{display:block;font-size:13px;color:var(--mute)}.tg button:disabled span{color:var(--mute)}.tg button:disabled::after{content:""}`,
});
}
