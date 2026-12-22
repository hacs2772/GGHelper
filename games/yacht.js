/* 요트다이스: 나온 주사위를 누르면 무엇을 남길지, 어느 칸에 적을지 (계산은 calc/yacht.js) */
{
const Y = GGYacht, blank = () => ({ d: [], left: 2, used: {}, k: null });
let s = Object.assign(blank(), GG.load('yacht', {})), hist = [];
const snap = () => { hist.push(JSON.stringify(s)); if (hist.length > 60) hist.shift(); };
// 추천을 주사위 다섯 개의 남김 · 다시로 바꿔요
const marks = keep => { const c = [...keep]; return s.d.map(x => { const i = c.indexOf(String(x)); if (i < 0) return false; c.splice(i, 1); return true; }); };
GG.add({
  id: 'yacht', name: '요트다이스', cat: '주사위', find: '야추 야찌 yacht 요트 주사위', keep: () => GG.save('yacht', s),
  step: () => Object.keys(s.used).length,
  view() {
    const d = s.d, full = d.length === 5, open = Y.NAMES.map((_, k) => k).filter(k => !(k in s.used)), end = !open.length;
    const best = full && s.left && !end ? marks(Y.keep(d, s.left, s.used)) : null, k = best ? s.k || best : null, mine = !!(k && s.k && s.k.join() !== best.join());
    const kept = k ? d.filter((_, i) => k[i]) : [], stay = !!k && kept.length === 5, write = full && !end && (!s.left || stay), rec = write ? Y.cell(d, s.used) : -1;
    const up = Y.upper(s.used), tot = Y.total(s.used), nm = i => i < 6 ? `${i + 1} 모으기` : Y.NAMES[i];
    const say = end ? `끝! ${tot}점이에요` : !full ? (d.length ? `주사위 ${5 - d.length}개 더 눌러요` : '굴려서 나온 주사위를 눌러요') : write ? `"${nm(rec)}" 칸에 적어요` : !kept.length ? '다섯 개 모두 다시 굴려요' : `${[...kept].sort().join(' ')} 남기고 ${5 - kept.length}개 다시 굴려요`;
    const sub = !full && d.length ? '잘못 눌렀으면 그 주사위를 다시 눌러요' : end ? (up >= 63 ? '1~6 보너스 35점까지 받았어요' : '한 판 더 해 볼까요?') : mine ? '내가 고른 대로예요' : write && s.left ? '더 굴리지 않는 게 좋아요' : ['마지막으로 굴린 주사위', '두 번째로 굴린 주사위', '첫 번째로 굴린 주사위'][s.left];
    const odds = k && !stay ? [7, 8, 9, 10, 11].filter(c => !(c in s.used)).map(c => [c, Y.chance(c, Y.key(kept), s.left) * 100]).filter(x => x[1] > 1e-9).sort((a, b) => b[1] - a[1]) : [];
    return `<div class="in">${GG.head('요트다이스', `<b>${tot}점</b><button class="nv" data-a="undo" ${hist.length ? '' : 'disabled'}>되돌리기</button>`)}
<div class="card"><p class="say">${say}</p><p class="m">${sub}</p>
${end ? '' : `<div class="dice${k && !stay && kept.length ? ' pick' : ''}">${[0, 1, 2, 3, 4].map(i => d[i] ? `<button data-a="die" data-v="${i}" class="${k && k[i] ? 'k' : ''}" aria-label="${d[i]} ${k ? (k[i] ? '남김, 누르면 다시 굴리기' : '다시 굴림, 누르면 남기기') : '지우기'}">${GG.die(d[i])}<small>${k ? (k[i] ? '남겨요' : '다시') : ''}</small></button>` : `<div class="e${i === d.length ? ' nxt' : ''}"></div>`).join('')}</div>
${full ? (k ? `<div class="stack">${stay ? '' : '<button class="go" data-a="roll">다시 굴렸어요</button>'}${mine ? '<button class="b" data-a="rec">추천대로 할래요</button>' : ''}</div>${s.left ? '<p class="m" style="margin-top:10px">주사위를 누르면 남길 것을 직접 바꿀 수 있어요</p>' : ''}` : '') : `<div class="dk">${[1, 2, 3, 4, 5, 6].map(n => `<button data-a="put" data-v="${n}" aria-label="${n}">${GG.die(n)}</button>`).join('')}</div>`}`}</div>
${odds.length ? `<div class="card"><h3>이렇게 남기면 나올 확률</h3>${odds.map(([c, p]) => `<div class="bar"><span>${Y.NAMES[c]}</span><i style="--w:${p}%"></i><b>${p < .1 ? '<0.1' : p.toFixed(p < 10 ? 1 : 0)}%</b></div>`).join('')}</div>` : ''}
<div class="card"><h3>점수표 <span class="m">${full && !end ? '누르면 그 칸에 적어요' : ''}</span></h3><div class="cells">${Y.NAMES.map((n, c) => { const u = c in s.used; return `<button data-a="cell" data-v="${c}" class="${u ? 'used' : c === rec ? 'rec' : ''}" ${u || !full ? 'disabled' : ''}>${c < 6 ? nm(c) : n.replace('스트레이트', '스트')}<b>${u ? s.used[c] : full ? Y.pts(c, d) : ''}</b></button>`; }).join('')}</div><p class="m" style="margin-top:10px">1~6 합계 ${up} / 63. 63점을 채우면 35점을 더 받아요</p></div>
<button class="${end ? 'go' : 'b'}" data-a="fresh">새 판</button></div>`;
  },
  act: {
    put(v) { if (s.d.length < 5) { snap(); s.d = [...s.d, +v]; s.k = null; GG.buzz(); } },
    die(v) { v = +v; if (s.d.length < 5) { snap(); s.d = s.d.filter((_, i) => i !== v); return; } if (!s.left) return; const k = s.k || marks(Y.keep(s.d, s.left, s.used)); s.k = k.map((x, i) => i === v ? !x : x); },
    rec() { s.k = null; },
    roll() { snap(); const k = s.k || marks(Y.keep(s.d, s.left, s.used)); s.d = s.d.filter((_, i) => k[i]); s.left--; s.k = null; },
    cell(v) { snap(); s.used = { ...s.used, [v]: Y.pts(+v, s.d) }; s.d = []; s.left = 2; s.k = null; },
    undo() { if (hist.length) s = JSON.parse(hist.pop()); }, fresh() { const old = s; snap(); s = blank(); if (old.d.length || Object.keys(old.used).length) GG.toast('새 판이에요', 0, () => { s = old; hist.pop(); }); },
  },
  css: `
.dice{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin:12px -16px 14px;padding:22px 14px 14px;background:#3a2116 url(photos/wood.jpg) center/cover}
.dice button,.dk button{background:none;border:0;padding:0}
.dice small{display:block;height:24px;font-size:13px;line-height:24px;text-align:center;color:#e2d2c5;margin-top:6px}
.dice .k small{color:#fff;background:#b3151b;font-weight:600}.dice.pick button:not(.k) img{opacity:.5}
.dice .e{aspect-ratio:1;border:1px solid #fff6;margin:0 2px 34px;border-radius:4px}.dice .nxt{border:2px solid #fff}
.dk{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:-14px -16px 0;padding:4px 14px 18px;background:#24140d}.dk button{min-height:48px}
.say{font-size:23px;font-weight:700;letter-spacing:-.035em;line-height:1.3;margin-bottom:2px}
.cells{display:grid;grid-template-columns:repeat(2,1fr);gap:0 20px}
.cells button{min-height:46px;border:0;border-bottom:1px solid var(--line);background:none;padding:0 2px;font-size:15px;text-align:left;display:flex;align-items:center;justify-content:space-between;color:var(--mute)}
.cells b{font-size:18px;font-weight:400;color:var(--mute)}.cells .used{color:var(--ink)}.cells .used b{font:34px/1 "GG Pen",cursive;color:var(--ink)}
.cells .rec{background:#fbe9e9;color:var(--red);font-weight:700}.cells .rec b{color:var(--red);font-weight:700}
`,
});
}
