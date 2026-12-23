/* 고스톱 점수: 먹은 패를 누르면 몇 점인지 (계산은 calc/gostop.js). 돈 계산은 하지 않아요 */
{
const { CARDS, MONTHS, score, near } = GGGostop, pos = i => `background-position:${i % 12 / 11 * 100}% ${i > 11 ? 100 : 0}%`, blank = () => ({ on: [], pi: 0, go: 0, shake: 0, pibak: false, gwangbak: false });
let s = Object.assign(blank(), GG.load('gostop', {}));
const cards = (t, f) => `<div class="card"><h3>${t}${(n => n ? ` <span class="m">${n}장</span>` : '')(s.on.filter(i => f(CARDS[i][1])).length)}</h3><div class="hwg">${CARDS.map((c, i) => f(c[1]) ? `<button class="hw${s.on.includes(i) ? ' on' : ''}" aria-pressed="${s.on.includes(i)}" aria-label="${c[0]}월 ${MONTHS[c[0]]} ${c[1]}" data-a="tap" data-v="${i}"><i style="${pos(i)}"></i>${c[0]}월</button>` : '').join('')}</div></div>`;
const yes = (k, l, no) => GG.seg(l, 'flip', !no && s[k], [[0, '아니요'], [1, '네, 두 배']], k, no);
// 점수표: 처음 하는 사람도 보고 셀 수 있게
const T = [['오광', '광 다섯 장', '15점', [0, 1, 2, 3, 4]], ['사광', '광 네 장', '4점', [0, 1, 2, 3]], ['삼광', '비광 빼고 광 세 장', '3점', [0, 1, 2]], ['비 삼광', '비광이 낀 광 세 장', '2점', [0, 1, 4]], ['고도리', '새 다섯 마리. 2월 4월 8월 열끗', '5점', [5, 6, 10]], ['홍단', '글씨 있는 빨간 띠. 1월 2월 3월', '3점', [14, 15, 16]], ['청단', '파란 띠. 6월 9월 10월', '3점', [17, 18, 19]], ['초단', '글씨 없는 빨간 띠. 4월 5월 7월', '3점', [20, 21, 22]]];
const guide = () => GG.sheet(GG.shead('고스톱 점수표', '먹은 패가 이렇게 모이면 점수예요') + T.map(([n, d, p, c]) => `<div class="gt"><h3>${n}<b>${p}</b></h3><p class="m">${d}</p><div class="hwm">${c.map(i => `<i style="${pos(i)}"></i>`).join('')}</div></div>`).join('') + `<ul class="rules"><li>열끗 다섯 장이면 1점, 한 장 늘 때마다 1점씩 더해요</li><li>띠 다섯 장이면 1점, 한 장 늘 때마다 1점씩 더해요</li><li>피 열 장이면 1점, 한 장 늘 때마다 1점씩 더해요</li><li>보통 셋이 치면 3점, 둘이 치면 7점부터 멈추거나 "고"를 할 수 있어요</li><li>1고는 +1점, 2고는 +2점, 3고부터는 두 배씩 늘어요</li><li>피박: 진 사람 피가 아주 적으면 두 배. 광박: 진 사람 광이 없으면 두 배</li><li>동네마다 규칙이 조금씩 달라요. 이 앱은 위 규칙으로 세요</li></ul>`, { tall: 1 });
GG.add({
  id: 'gostop', name: '고스톱 점수', man: [2, 4], cat: '화투', find: '맞고 화투 고스돕 광 피', keep: () => GG.save('gostop', s),
  view() {
    const r = score(s), why = [...r.list.map(x => `${x[0]} ${x[1]}점`), ...(r.base && s.go ? [`${s.go}고 +${s.go}`] : []), ...r.times.map(x => `${x[0]} ×${x[1]}`)];
    return `<div class="in">${GG.head('고스톱 점수', '<button class="nv" data-a="guide">점수표</button><button class="nv" data-a="clear">비우기</button>')}<p class="m" style="padding-top:14px">내가 먹은 패를 눌러요. 다시 누르면 빠져요</p>
${cards('광', t => t === '광')}${cards('열끗', t => t === '열끗')}${cards('띠', t => /단|띠/.test(t))}
<div class="card">${GG.step('피', s.pi, 'pi', '장')}<div class="two"><button class="b" data-a="plus" data-v="2" ${s.pi > 28 ? 'disabled' : ''}>쌍피 +2장</button><button class="b" data-a="plus" data-v="3" ${s.pi > 27 ? 'disabled' : ''}>쓰리피 +3장</button></div><p class="m" style="margin-top:10px">9월 국진 열끗을 피로 쓰면, 위에서 빼고 쌍피로 더해요</p></div>
<div class="card">${GG.step('고', s.go, 'go', '고')}${GG.step('흔들기', s.shake, 'shake', '번')}</div>
<div class="card"><h3>두 배가 되는 것</h3>${yes('pibak', '상대 피박', r.can.pibak ? '' : '내 피가 10장부터')}${yes('gwangbak', '상대 광박', r.can.gwangbak ? '' : '내 광이 3장부터')}</div>
${(L => L.length ? `<div class="card"><h3>한 장만 더 먹으면</h3><div class="nrs">${L.map(([i, up, w]) => `<div><i style="${i < 0 ? '' : pos(i)}" class="${i < 0 ? 'pi' : ''}"></i><span>${i < 0 ? '피 한 장' : `${CARDS[i][0]}월 ${CARDS[i][1]}`}<small>${w || '점수가 늘어요'}</small></span><b>+${up}점</b></div>`).join('')}</div></div>` : '')(near(s).slice(0, 4))}
<div class="sum"><b>${r.total}점</b><span>${why.join(' · ') || '아직 점수가 없어요'}</span></div></div>`;
  },
  act: {
    tap(v) { v = +v; s.on = s.on.includes(v) ? s.on.filter(x => x !== v) : [...s.on, v]; GG.buzz(); },
    guide() { guide(); return false; }, plus(v) { s.pi = GG.lim(s.pi + +v, 0, 30); }, flip(v, b) { s[b.dataset.k] = v === '1'; },
    bump(v, b) { const k = b.dataset.k; s[k] = GG.lim(s[k] + +v, 0, { pi: 30, go: 9, shake: 4 }[k]); },
    clear() { const old = s; s = blank(); if (old.on.length || old.pi || old.go || old.shake) GG.toast('비웠어요', 0, () => { s = old; }); },
  },
  css: `
.gt{padding:14px 0;border-bottom:1px solid var(--line)}.gt h3{display:flex;justify-content:space-between;margin:0}.gt .m{margin:0 0 8px}.hwm{display:flex;gap:5px}.hwm i,.nrs i{display:block;width:36px;aspect-ratio:180/283;border-radius:2px;background:url(photos/hw.jpg) 0 0/1200% 200%}
.nrs div{display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)}.nrs div:last-child{border:0}.nrs span{margin-right:auto;line-height:1.35}.nrs small{display:block;font-size:13px;color:var(--mute)}.nrs b{font-size:18px}.nrs .pi{background:#8f1319}
.hwg{display:grid;grid-template-columns:repeat(6,1fr);gap:12px 5px}
.hwg .hw{border:0;background:none;padding:0;font-size:13px;color:var(--mute);line-height:1.4}
.hwg i{display:block;aspect-ratio:180/283;border-radius:3px;background:url(photos/hw.jpg) 0 0/1200% 200%;opacity:.5;margin-bottom:3px}
.hwg .on{color:var(--ink);font-weight:700}.hwg .on i{opacity:1;position:relative;box-shadow:0 0 0 2px var(--ink)}
.hwg .on i::after{content:"";position:absolute;right:-2px;top:-2px;width:22px;height:22px;background:var(--ink) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 22 22'%3E%3Cpath d='M6 11.5l3.5 3.5L16 8' fill='none' stroke='%23fff' stroke-width='2.4'/%3E%3C/svg%3E")}
.sum{position:sticky;bottom:0;background:#141414;color:#fff;margin:0 -16px calc(-28px - env(safe-area-inset-bottom,0px));padding:12px 16px calc(16px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:16px;min-height:72px}
.sum b{font-size:40px;font-weight:700;letter-spacing:-.04em;line-height:1;white-space:nowrap}.sum span{font-size:14px;line-height:1.4;color:#d0d0cc}`,
});
}
