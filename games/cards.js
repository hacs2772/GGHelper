/* 카드놀이: 원카드 · 대부호 · 훌라 · 도둑잡기 · 스피드 · 고 피시 규칙과, 옆에서 세어 주는 것 */
{
let s = Object.assign({ g: 'one', hit: [], sa: 5, rev: 0, n: 5, fin: [], sum: [] }, GG.load('cards', {}));
const ul = L => `<ul class="rules">${L.map(x => `<li>${x}</li>`).join('')}</ul>`, sec = (t, b) => `<div class="card"><h3>${t}</h3>${b}</div>`, face = (t, r = 0, x = '') => `<i class="cf${r ? ' r' : ''}">${t}${x ? `<small>${x}</small>` : ''}</i>`;
const nm = i => GG.esc(GG.nm(i));
/* 원카드: 공격 카드. 약한 것부터 */
const ATK = [['2', '', 0], ['A', '', 1], ['A', '♠', 0], ['조커', '흑백', 0], ['조커', '컬러', 1]], cnt = k => [2, 3, s.sa, 5, 7][k], an = k => ['2', 'A', '♠A', '흑백 조커', '컬러 조커'][k];
function one() {
  const t = s.hit.reduce((a, k) => a + cnt(k), 0), last = s.hit[s.hit.length - 1];
  const by = last === 4 ? '흑백 조커로만 막아요. 못 막는 모임도 있어요' : last != null ? `막으려면 ${[0, 1, 2, 3, 4].filter(k => k >= last && (k !== last || k < 2)).map(an).join(', ')}` : '나온 공격 카드를 차례대로 눌러요';
  return `<div class="card"><p class="say">${t ? `못 막으면 ${t}장 먹어요` : '공격이 나오면 몇 장 먹어요?'}</p><p class="m">${by}</p><div class="at">${ATK.map(([a, b, r], k) => `<button data-a="atk" data-v="${k}" class="${r ? 'r' : ''}" aria-label="${an(k)}, ${cnt(k)}장"><b class="${a.length > 1 ? 'j' : ''}">${b === '♠' ? '♠' : ''}${a}</b><small>${b && b !== '♠' ? b + ' ' : ''}+${cnt(k)}</small></button>`).join('')}</div><div class="two"><button class="b" data-a="unatk" ${t ? '' : 'disabled'}>하나 지우기</button><button class="b" data-a="ate" ${t ? '' : 'disabled'}>먹었어요</button></div>${GG.seg('♠A는', 'sa', s.sa, [[5, '다섯 장'], [3, '세 장']])}</div>
${sec('이렇게 해요', ul(['2~6명, 다섯 장이나 일곱 장씩 나눠요. 조커 두 장도 넣어요', '바닥 카드와 무늬나 숫자가 같은 카드를 내요', '낼 것이 없으면 한 장 가져와요', '한 장 남으면 "원카드"를 외쳐요. 남이 먼저 외치면 한 장 가져와요', '먼저 다 내면 이겨요']))}
${sec('카드가 하는 일', `<ul class="cw">${[['J', '다음 사람을 건너뛰어요'], ['Q', '도는 방향이 바뀌어요'], ['K', '한 장 더 내요'], ['7', '무늬를 마음대로 바꿔요']].map(([a, t]) => `<li>${face(a)}<span>${t}</span></li>`).join('')}</ul>`)}`;
}
/* 대부호: 센 순서(혁명), 등수대로 카드 바꾸기 */
const RK = n => n < 5 ? ['부호', ...Array(n - 2).fill('평민'), '빈민'] : ['대부호', '부호', ...Array(n - 4).fill('평민'), '빈민', '대빈민'];
function rich() {
  const O = ['2', 'A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3'], V = s.rev ? [...O].reverse() : O, F = s.fin, done = F.length >= s.n - 1, all = done ? [...F, ...[...Array(s.n).keys()].filter(i => !F.includes(i))].slice(0, s.n) : F, R = RK(s.n), g = (a, b, k) => `<li><b>${nm(a)}</b> → <b>${nm(b)}</b> 가장 센 것 ${k}장</li><li><b>${nm(b)}</b> → <b>${nm(a)}</b> 아무거나 ${k}장</li>`;
  return `<div class="card"><p class="say">${s.rev ? '혁명! 3이 가장 세요' : '2가 가장 세요'}</p><p class="m">왼쪽이 센 카드예요. 조커는 늘 가장 세요</p><div class="or">${face('조커', 1)}${V.map(c => face(c)).join('')}</div><button class="${s.rev ? 'b' : 'go'}" data-a="rev">${s.rev ? '원래대로' : '혁명이 났어요'}</button></div>
<div class="card"><h3>다음 판 카드 바꾸기</h3>${GG.step('사람', s.n, 'n', '명')}${done ? `<ul class="ex">${all.map((p, i) => `<li><span>${i + 1}등</span><b>${nm(p)}</b><em>${R[i]}</em></li>`).join('')}</ul><ul class="ex gv">${s.n < 5 ? g(all[s.n - 1], all[0], 1) : g(all[s.n - 1], all[0], 2) + g(all[s.n - 2], all[1], 1)}</ul><p class="m">${nm(all[s.n - 1])}부터 시작해요</p>` : `<p class="m" style="margin:4px 0 10px">${F.length ? `${F.map((p, i) => `${i + 1}등 ${nm(p)}`).join(', ')}` : '먼저 끝낸 사람부터 눌러요'}</p>${GG.whos(s.n, 'fin', -1, [...Array(s.n).keys()].map(i => F.includes(i)))}`}<div class="two" style="margin-top:12px">${GG.nameBtn}<button class="b" data-a="unfin" ${F.length ? '' : 'disabled'}>${done ? '다시 고르기' : '하나 지우기'}</button></div></div>
${sec('이렇게 해요', ul(['3~6명, 조커 한 장을 넣고 모두 나눠요', '앞 사람과 같은 장수로 더 센 것을 내요. 못 내면 넘겨요', '한 장, 같은 숫자 두 장에서 네 장, 같은 무늬로 이어지는 세 장이 돼요', '모두 넘기면 마지막에 낸 사람이 새로 내요', '같은 숫자 네 장을 내면 혁명. 센 순서가 거꾸로 돼요', '8을 내면 바로 끊고 새로 내요. 안 쓰는 모임도 있어요']))}`;
}
/* 훌라: 손에 든 점수 세기 */
const V = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], hv = k => k === 6 ? 14 : k + 1;
function hoola() {
  const t = s.sum.reduce((a, k) => a + hv(k), 0), raw = s.sum.reduce((a, k) => a + k + 1, 0), big = s.sum.length === 7 && (raw <= 15 || raw >= 83);
  return `<div class="card"><p class="say">${s.sum.length ? `손에 ${t}점` : '손에 든 카드를 눌러요'}</p><p class="m">${!s.sum.length ? '스톱해도 되는지 세어 줘요' : big ? `일곱 장을 더해 ${raw}. 하나도 안 내려놨으면 바로 이겨요` : t <= 10 ? '10점 이하라 스톱할 수 있어요' : `${t - 10}점 더 줄이면 스톱할 수 있어요`}</p><div class="hk">${V.map((v, k) => `<button data-a="hk" data-v="${k}" ${s.sum.length > 7 || s.sum.filter(x => x === k).length > 3 ? 'disabled' : ''}>${v}</button>`).join('')}</div><div class="or" style="min-height:52px">${s.sum.map(k => face(V[k], k === 6)).join('')}</div><div class="two"><button class="b" data-a="unhk" ${s.sum.length ? '' : 'disabled'}>하나 지우기</button><button class="b" data-a="hk0" ${s.sum.length ? '' : 'disabled'}>모두 지우기</button></div></div>
${sec('이렇게 해요', ul(['일곱 장씩 나눠요. 조커는 빼요', '차례마다 한 장 가져오고, 마지막에 한 장 버려요', '같은 숫자 세 장이나 같은 무늬로 이어지는 세 장은 내려놓을 수 있어요. 7은 한 장만으로도 돼요', '바닥에 내려놓은 것에 맞는 카드를 붙일 수 있어요', '방금 버린 카드로 내려놓을 수 있으면 "땡큐"를 외치고 가져와요']))}
${sec('이기려면', ul(['손에 든 것을 먼저 다 내려놓으면 이겨요', '차례가 시작될 때 10점 이하면 "스톱". 점수가 가장 적은 사람이 이겨요', '스톱했는데 나와 같거나 더 적은 사람이 있으면 내가 져요', 'A는 1점, J 11점, Q 12점, K 13점, 손에 남은 7은 14점']))}`;
}
const old = () => sec('이렇게 해요', ul(['2명부터 여럿이 해요. 조커를 한 장만 넣고 모두 나눠요', '같은 숫자 두 장은 짝을 지어 먼저 버려요', '차례대로 옆 사람 카드를 안 보고 한 장 뽑아요. 짝이 맞으면 버려요', '다 버린 사람은 나가요'])) + sec('이기려면', ul(['마지막까지 조커를 들고 있는 사람이 져요', '조커가 없으면 Q 한 장을 빼고 해요. 짝 없는 Q가 남아요']));
const speed = () => sec('이렇게 놓아요', `<div class="sp"><div>${face('')}<span>5장</span></div><div>${face('8')}<span>한 장</span></div><div>${face('Q', 1)}<span>한 장</span></div><div>${face('')}<span>5장</span></div></div>` + ul(['두 명이 해요. 조커는 빼요', '저마다 손에 다섯 장, 내 더미 열다섯 장', '가운데는 펼친 카드 두 장, 양옆은 엎어 둔 다섯 장씩'])) + sec('이렇게 해요', ul(['차례가 없어요. 둘이 한꺼번에 해요', '가운데 카드보다 하나 크거나 작은 것을 한 장씩 올려요. K와 A도 이어져요', '낸 만큼 내 더미에서 채워 늘 다섯 장을 들어요', '둘 다 낼 것이 없으면 양옆 더미를 한 장씩 같이 뒤집어요', '먼저 다 낸 사람이 이겨요']));
const fish = () => sec('이렇게 해요', ul(['3~6명은 다섯 장씩, 두 명이면 일곱 장씩 나눠요', '한 사람을 골라 "8 있어요?"처럼 물어요. 내가 든 숫자만 물을 수 있어요', '있으면 그 숫자를 모두 받고 한 번 더 물어요', '없으면 "고 피시!" 더미에서 한 장 가져와요. 물어본 숫자가 나오면 한 번 더 해요', '같은 숫자 네 장을 모으면 내려놓아요'])) + sec('이기려면', ul(['더미가 떨어지거나 손이 비면 끝나요', '네 장 묶음이 가장 많은 사람이 이겨요']));
const G = { one: ['원카드', one], rich: ['대부호', rich], hoola: ['훌라', hoola], old: ['도둑잡기', old], speed: ['스피드', speed], fish: ['고 피시', fish] };
GG.add({
  id: 'cards', name: '카드놀이 규칙', man: [2, 6], cat: '카드', find: '원카드 대부호 대빈민 혁명 훌라 도둑잡기 스피드 고피시 고 피시 트럼프 조커 공격 땡큐 스톱', keep: () => GG.save('cards', s), people: () => s.n, step: () => s.g,
  view: () => `<div class="in">${GG.head('카드놀이 규칙')}${GG.tabs('g', s.g, Object.entries(G).map(([k, v]) => [k, v[0]]))}${G[s.g][1]()}<p class="foot">모임마다 조금씩 달라요. 시작하기 전에 맞춰 봐요</p></div>`,
  act: {
    g(v) { s.g = v; }, sa(v) { s.sa = +v; }, atk(v) { s.hit = [...s.hit, +v].slice(-20); GG.buzz(15); }, unatk() { s.hit = s.hit.slice(0, -1); }, ate() { const o = s.hit; s.hit = []; GG.toast('비웠어요', 0, () => { s.hit = o; }); },
    rev() { s.rev = +!s.rev; GG.buzz(30); }, bump(v) { s.n = GG.lim(s.n + +v, 3, 8); s.fin = []; }, fin(v) { s.fin = [...s.fin, +v]; }, unfin() { s.fin = s.fin.length >= s.n - 1 ? [] : s.fin.slice(0, -1); },
    hk(v) { s.sum = [...s.sum, +v]; }, unhk() { s.sum = s.sum.slice(0, -1); }, hk0() { const o = s.sum; s.sum = []; GG.toast('비웠어요', 0, () => { s.sum = o; }); },
  },
  css: `
.card>.say{font-size:22px;font-weight:700;letter-spacing:-.03em;line-height:1.3}
.at{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:14px 0 10px}.at button{height:86px;border:1px solid #c9c7be;border-radius:5px;background:#fdfdfb;color:#16161a;padding:0 2px;box-shadow:0 1px 2px #0003}.at .r{color:#c4231e}.at b{display:block;font:700 28px/1.2 "GG Sans",sans-serif;letter-spacing:-.05em;white-space:nowrap}.at .j{font-size:19px;line-height:34px}.at small{font-size:13px;color:#55554f;white-space:nowrap}
.cf{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;min-width:34px;height:46px;padding:0 5px;border:1px solid #c9c7be;border-radius:4px;background:#fdfdfb;color:#16161a;font:700 18px/1 "GG Sans",sans-serif;letter-spacing:-.04em}.cf.r{color:#c4231e}
.cw{list-style:none;margin:0;padding:0}.cw li{display:flex;align-items:center;gap:14px;padding:7px 0;border-bottom:1px solid var(--line)}.cw li:last-child{border:0}
.or{display:flex;flex-wrap:wrap;gap:5px;margin:12px 0}
.hk{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:4px;margin:12px 0 0}.hk button{height:48px;border:1px solid var(--edge);border-radius:3px;background:none;font-size:18px;font-weight:600;padding:0}.hk button:disabled{opacity:.3}
.ex{list-style:none;margin:6px 0 10px;padding:0}.ex li{display:flex;gap:10px;align-items:center;min-height:42px;border-bottom:1px solid var(--line)}.ex span{width:32px;color:var(--mute);font-size:14px}.ex em{font-style:normal;margin-left:auto;color:var(--mute)}.gv li{gap:6px;border:0;min-height:34px}
.sp{display:grid;grid-template-columns:repeat(4,1fr);text-align:center;font-size:14px;color:var(--mute)}.sp div{display:grid;justify-items:center;gap:6px}.sp .cf{width:52px;height:74px;font-size:24px}.sp .cf:empty{background:url(photos/back.jpg) center/cover}
.card .rules{margin-top:6px}`,
});
}
