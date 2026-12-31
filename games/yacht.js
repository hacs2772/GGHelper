/* 요트다이스: 나온 주사위를 누르면 무엇을 남길지, 어느 칸에 적을지 (계산은 calc/yacht.js) */
{
// all = 사람마다 적은 칸, me = 지금 차례. used 는 지금 차례인 사람 것
const Y = GGYacht, blank = (n = 1) => ({ d: [], left: 2, n, me: 0, all: [...Array(n)].map(() => ({})), k: null });
const old = GG.load('yacht', {}); let s = Object.assign(blank(), old.used ? { d: old.d, left: old.left, k: old.k, all: [old.used] } : old), hist = [];
const full12 = u => Object.keys(u).length === 12, begun = () => !!s.d.length || s.all.some(u => Object.keys(u).length);
let look = -1; // 이름을 누르면 그 사람 점수표
const snap = () => { hist.push(JSON.stringify(s)); if (hist.length > 60) hist.shift(); };
// 추천을 주사위 다섯 개의 남김 · 다시로 바꿔요
const marks = keep => { const c = [...keep]; return s.d.map(x => { const i = c.indexOf(String(x)); if (i < 0) return false; c.splice(i, 1); return true; }); };
// 칸마다 무엇을 모으는지
const CELLS = [['1~6 모으기', '그 숫자만 모아서 더해요. 여섯 칸을 더해 63점을 채우면 35점을 더 받아요', '44421'], ['초이스', '아무거나 돼요. 다섯 개를 다 더해요', '65542'], ['포카드', '같은 숫자 네 개. 다섯 개를 다 더해요', '55552'], ['풀하우스', '같은 숫자 세 개와 두 개. 다섯 개를 다 더해요', '33366'], ['작은 스트레이트', '숫자 네 개가 이어져요. 15점', '12346'], ['큰 스트레이트', '숫자 다섯 개가 이어져요. 30점', '23456'], ['요트', '다섯 개가 모두 같아요. 50점', '66666']];
const guide = () => GG.sheet(GG.shead('요트다이스 규칙') + `<ul class="rules" style="margin:0 0 6px"><li>차례마다 주사위를 세 번까지 굴려요. 남길 것은 두고 나머지만 다시 굴려요</li><li>다 굴리면 빈칸 하나를 골라 점수를 적어요. 맞는 칸이 없으면 0점을 적어요</li><li>열두 칸을 다 채웠을 때 점수가 높은 사람이 이겨요</li></ul>` + CELLS.map(([n, d, x]) => `<div class="yg"><h3>${n}</h3><p class="m">${d}</p><div>${[...x].map(c => GG.die(+c)).join('')}</div></div>`).join('') + '<p class="foot">집마다 점수가 조금씩 달라요. 이 앱은 위 점수로 계산해요</p>', { tall: 1 });
let lost = false; // 추천 표를 못 읽었을 때
// 처음 계산할 때 버벅이지 않게, 화면을 보는 동안 조금씩 미리 해 둬요
const warm = (c = 7) => setTimeout(() => { if (GG.now() && GG.now().id === 'yacht') { if (c === 7) Y.plan(s.all[s.me]); Y.chance(c, '', 1); if (c < 11) warm(c + 1); } }, 120);
GG.add({
  id: 'yacht', name: '요트다이스', man: [1, 6], cat: '주사위', find: '야추 야찌 yacht 요트 주사위', keep: () => GG.save('yacht', s),
  people: () => s.n, step: () => s.me + ':' + Object.keys(s.all[s.me]).length,
  view() {
    const used = s.all[s.me], many = s.n > 1, d = s.d, wait = d.length === 5 && !Y.ready(), full = d.length === 5 && !wait, end = s.all.every(full12), sc = s.all.map(u => Y.total(u)), top = Math.max(...sc);
    const best = full && s.left && !end ? marks(Y.keep(d, s.left, used)) : null, k = best ? s.k || best : null, mine = !!(k && s.k && s.k.join() !== best.join());
    const kept = k ? d.filter((_, i) => k[i]) : [], stay = !!k && kept.length === 5, write = full && !end && (!s.left || stay), rec = write ? Y.cell(d, used) : -1;
    const see = many && look >= 0 && look < s.n ? look : end ? sc.indexOf(top) : s.me, mineS = see === s.me, sheet = s.all[see], up = Y.upper(sheet), tot = sc[s.me], nm = i => i < 6 ? `${i + 1} 모으기` : Y.NAMES[i];
    const say = end ? (many ? `${GG.J(s.all.map((_, i) => i).filter(i => sc[i] === top).map(i => GG.esc(GG.nm(i))).join(', '), '이', '가')} 이겼어요!` : `끝! ${tot}점이에요`) : wait ? (lost ? '추천 표를 못 읽었어요' : '무엇이 좋은지 보고 있어요') : !full ? (d.length ? `주사위 ${5 - d.length}개 더 눌러요` : '굴려서 나온 주사위를 눌러요') : write ? `"${nm(rec)}" 칸에 적어요` : !kept.length ? '다섯 개 모두 다시 굴려요' : `${[...kept].sort().join(' ')} 남기고 ${5 - kept.length}개 다시 굴려요`;
    const sub = wait ? (lost ? '인터넷을 확인하고 요트다이스를 다시 열어요' : '잠깐이면 돼요') : !full && d.length ? '잘못 눌렀으면 그 주사위를 다시 눌러요' : end ? (many ? `${top}점이에요. 한 판 더 해 볼까요?` : up >= 63 ? '1~6 보너스 35점까지 받았어요' : '한 판 더 해 볼까요?') : mine ? '내가 고른 대로예요' : write && s.left ? '더 굴리지 않는 게 좋아요' : ['마지막으로 굴린 주사위', '두 번째로 굴린 주사위', '첫 번째로 굴린 주사위'][s.left];
    const odds = k && !stay ? [7, 8, 9, 10, 11].filter(c => !(c in used)).map(c => [c, Y.chance(c, Y.key(kept), s.left) * 100]).filter(x => x[1] > 1e-9).sort((a, b) => b[1] - a[1]) : [];
    return `<div class="in">${GG.head('요트다이스', `${many ? '' : `<b>${tot}점</b>`}<button class="nv" data-a="undo" ${hist.length ? '' : 'disabled'}>되돌리기</button>`)}
${many ? `<div class="turns">${sc.map((x, i) => `<button data-a="see" data-v="${i}" class="${i === s.me && !end ? 'on' : ''}" aria-label="${GG.esc(GG.nm(i))} ${x}점, 눌러서 점수표 보기"><span>${GG.esc(GG.nm(i))}</span><b>${x}</b></button>`).join('')}</div>` : ''}<div class="card">${many && !end ? `<p class="m" style="margin-bottom:2px"><b>${GG.esc(GG.nm(s.me))}</b> 차례</p>` : ''}<p class="say">${say}</p><p class="m">${sub}</p>
${end ? '' : `<div class="dice${k && !stay && kept.length ? ' pick' : ''}">${[0, 1, 2, 3, 4].map(i => d[i] ? `<button data-a="die" data-v="${i}" class="${k && k[i] ? 'k' : ''}" aria-label="${d[i]} ${k ? (k[i] ? '남김, 누르면 다시 굴리기' : '다시 굴림, 누르면 남기기') : '지우기'}">${GG.die(d[i])}<small>${k ? (k[i] ? '남겨요' : '다시') : ''}</small></button>` : `<div class="e${i === d.length ? ' nxt' : ''}"></div>`).join('')}</div>
${full ? (k ? `<div class="stack">${stay ? '' : '<button class="go" data-a="roll">다시 굴렸어요</button>'}${mine ? '<button class="b" data-a="rec">추천대로 할래요</button>' : ''}</div>${s.left ? '<p class="m" style="margin-top:10px">주사위를 누르면 남길 것을 직접 바꿀 수 있어요</p>' : ''}` : '') : `<div class="dk">${[1, 2, 3, 4, 5, 6].map(n => `<button data-a="put" data-v="${n}" aria-label="${n}">${GG.die(n)}</button>`).join('')}</div>`}`}</div>
${odds.length ? `<div class="card"><h3>이렇게 남기면 나올 확률</h3>${odds.map(([c, p]) => `<div class="bar"><span>${Y.NAMES[c]}</span><i style="--w:${p}%"></i><b>${p < .1 ? '<0.1' : p.toFixed(p < 10 ? 1 : 0)}%</b></div>`).join('')}</div>` : ''}
${begun() ? '' : `<div class="card">${GG.step('사람', s.n, 'n', '명')}${many ? GG.nameBtn : ''}<p class="m" style="margin-top:8px">여럿이 하면 차례대로 점수표를 따로 적어 줘요</p></div>`}
<div class="card"><h3>${many ? GG.esc(GG.nm(see)) + ' ' : ''}점수표 <span class="m">${full && !end && mineS ? '누르면 그 칸에 적어요' : ''}</span></h3><div class="cells">${Y.NAMES.map((n, c) => { const u = c in sheet; return `<button data-a="cell" data-v="${c}" class="${u ? 'used' : c === rec && mineS ? 'rec' : ''}" ${u || !full || !mineS ? 'disabled' : ''}>${c < 6 ? nm(c) : n.replace('스트레이트', '스트')}<b>${u ? sheet[c] : full && mineS ? Y.pts(c, d) : ''}</b></button>`; }).join('')}</div><p class="m" style="margin-top:10px">1~6 합계 ${up} / 63. 63점을 채우면 35점을 더 받아요</p><button class="b" style="margin-top:12px" data-a="guide">규칙과 칸 설명 보기</button></div>
<button class="${end ? 'go' : 'b'}" data-a="fresh" ${begun() ? '' : 'hidden'}>새 판</button></div>`;
  },
  enter() { lost = false; if (Y.ready()) return void warm(); const go = bad => { lost = bad; if (GG.now() && GG.now().id === 'yacht') { if (s.d.length === 5) GG.draw(); if (!bad) warm(); } }; GG.need('calc/yacht-table.js').then(() => go(false), () => go(true)); },
  act: {
    guide, put(v) { if (s.d.length < 5) { snap(); s.d = [...s.d, +v]; s.k = null; GG.buzz(); } },
    die(v) { v = +v; if (s.d.length < 5 || !Y.ready()) { snap(); s.d = s.d.filter((_, i) => i !== v); return; } if (!s.left) return; const k = s.k || marks(Y.keep(s.d, s.left, s.all[s.me])); s.k = k.map((x, i) => i === v ? !x : x); },
    rec() { s.k = null; },
    roll() { snap(); const k = s.k || marks(Y.keep(s.d, s.left, s.all[s.me])); s.d = s.d.filter((_, i) => k[i]); s.left--; s.k = null; },
    see(v) { look = look === +v || +v === s.me ? -1 : +v; setTimeout(() => { const e = GG.$('.cells'); if (e) e.scrollIntoView({ block: 'center', behavior: GG.calm() ? 'auto' : 'smooth' }); }); },
    cell(v) {
      look = -1;
      snap(); const p = Y.pts(+v, s.d), who = GG.nm(s.me); s.all = s.all.map((u, i) => i === s.me ? { ...u, [v]: p } : u); s.d = []; s.left = 2; s.k = null;
      if (s.n > 1 && !s.all.every(full12)) { do s.me = (s.me + 1) % s.n; while (full12(s.all[s.me])); GG.toast(`${who} ${p}점. 다음은 ${GG.nm(s.me)}`); }
    },
    bump(v) { s = blank(GG.lim(s.n + +v, 1, 6)); hist = []; },
    undo() { if (hist.length) s = JSON.parse(hist.pop()); }, fresh() { const old = s; snap(); s = blank(old.n); if (old.d.length || old.all.some(u => Object.keys(u).length)) GG.toast('새 판이에요', 0, () => { s = old; hist.pop(); }); },
  },
  css: `
.yg{padding:12px 0;border-bottom:1px solid var(--line)}.yg h3{font-size:17px}.yg div{display:flex;gap:6px;margin-top:8px}.yg img{width:38px;height:38px}
.turns{display:flex;overflow-x:auto;scrollbar-width:none;margin:0 -16px;border-bottom:1px solid var(--line)}.turns button{flex:1 0 74px;padding:9px 8px 7px;text-align:center;border:0;border-right:1px solid var(--line);background:none;color:var(--mute);min-width:0}.turns button:last-child{border:0}.turns span{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.turns b{font-size:20px;font-variant-numeric:tabular-nums}.turns .on{background:var(--btn);color:var(--btni)}
.dice{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:12px -16px 14px;padding:22px 14px 14px;background:#3a2116 url(photos/wood.jpg) center/cover}
.dice button,.dk button{background:none;border:0;padding:0}
.dice small{display:block;height:24px;font-size:13px;line-height:24px;text-align:center;color:#e2d2c5;margin-top:6px}
.dice .k small{color:#fff;background:#b3151b;font-weight:600}.dice.pick button:not(.k) img{opacity:.5}
.dice .e{aspect-ratio:1;border:1px solid #fff6;margin:0 2px 34px;border-radius:4px}.dice .nxt{border:2px solid #fff}
.dk{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:-14px -16px 0;padding:4px 14px 18px;background:#24140d}.dk button{min-height:48px}.card:has(>.dk),.card:has(>.stack:empty){border:0;padding-bottom:0}
.cells{display:grid;grid-template-columns:repeat(2,1fr);gap:0 20px}
.cells button{min-height:46px;border:0;border-bottom:1px solid var(--line);background:none;padding:0 2px;font-size:15px;text-align:left;display:flex;align-items:center;justify-content:space-between;color:var(--mute)}
.cells b{font-size:18px;font-weight:400;color:var(--mute)}.cells .used{color:var(--ink)}.cells .used b{font:34px/1 "GG Pen",cursive;color:var(--ink)}
.cells .rec{background:color-mix(in srgb,var(--red) 12%,var(--bg));color:var(--red);font-weight:700}.cells .rec b{color:var(--red);font-weight:700}
`,
});
}
