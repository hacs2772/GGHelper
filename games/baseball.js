/* 숫자야구: 친구 숫자를 맞힐 때 무엇을 부를지, 폰이 낸 숫자 맞히기 (계산은 calc/baseball.js) */
{
const B = GGBaseball, blank = { st: 'set', mode: 0, n: 3, zero: 0, log: [], g: '', own: 0, S: 0, B: 0, ans: '', open: 0 };
let s = Object.assign({}, blank, GG.load('baseball', {}));
const say = ([a, b]) => a || b ? `${a ? `${a}스트라이크` : ''}${a && b ? ' ' : ''}${b ? `${b}볼` : ''}` : '아웃';
const AVG = { '30': '4.7', '31': '5.0', '40': '5.0', '41': '5.2' };
const won = () => { const l = s.log[s.log.length - 1]; return !!l && l[1] === s.n; };
const boxes = (g, cls = '', del = '') => `<div class="dg ${cls}">${[...Array(s.n)].map((_, i) => `<b class="${g[i] ? '' : 'e'}">${g[i] || ''}</b>`).join('')}${del}</div>`;
const wipe = () => `<button class="b" data-a="wipe" ${s.g ? '' : 'disabled'}>지우기</button>`;
const keys = () => `<div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9, ...(s.zero ? [0] : [])].map(key).join('')}</div>`;
const key = d => `<button data-a="key" data-v="${d}" ${s.g.includes(d) || s.g.length >= s.n ? 'disabled' : ''}>${d}</button>`;
const list = () => s.log.length ? `<div class="card"><h3>지금까지</h3><ul class="bl">${s.log.map(([g, a, b], i) => `<li><span>${i + 1}</span><b>${g}</b><em class="${a || b ? '' : 'o'}">${say([a, b])}</em>${s.mode ? '' : `<button class="nv" data-a="del" data-v="${i}">지우기</button>`}</li>`).join('')}</ul></div>` : '';
const pick = (l, k, now, max, bad) => `<div class="sgr"><span>${l}</span><div role="group">${[...Array(max + 1)].map((_, v) => `<button data-a="set1" data-k="${k}" data-v="${v}" class="${now === v ? 'on' : ''}" aria-pressed="${now === v}" ${bad(v) ? 'disabled' : ''}>${v}</button>`).join('')}</div></div>`;
let memo = ['', null]; // 화면을 다시 그릴 때마다 또 세지 않게
const hint = () => { const k = s.n + '|' + s.zero + '|' + s.log.join(';'); if (memo[0] !== k) memo = [k, { L: B.left(s.n, !!s.zero, s.log), g: B.next(s.n, !!s.zero, s.log) }]; return memo[1]; };
const add = r => { s.log = [...s.log, r]; s.g = ''; s.S = s.B = s.own = 0; };
GG.add({
  id: 'baseball', name: '숫자야구', man: [1, 2], cat: '모임', find: '숫자 야구 스트라이크 볼 아웃 맞히기 추리', keep: () => GG.save('baseball', s), step: () => s.st + s.log.length,
  view() {
    const h = GG.head('숫자야구', s.st === 'set' ? '' : '<button class="nv" data-a="set">처음으로</button>');
    if (s.st === 'set') return `<div class="in">${h}<div class="phl" ${GG.pic('baseball.jpg')}></div>${GG.tabs('mode', s.mode, [[0, '친구 숫자 맞히기'], [1, '폰이 낸 숫자 맞히기']])}<div class="card"><p>${s.mode ? '폰이 숫자를 숨겨 둬요. 불러 보면 맞은 만큼 알려 줘요' : '친구가 정한 숫자를 맞힐 때, 무엇을 부르면 좋은지 알려 줘요'}</p><ul class="rules" style="margin-top:10px"><li>숫자도 자리도 맞으면 스트라이크, 숫자만 맞으면 볼</li><li>하나도 안 맞으면 아웃. 같은 숫자는 두 번 안 써요</li></ul></div><div class="card">${GG.seg('몇 자리', 'dig', s.n, [[3, '세 자리'], [4, '네 자리']])}${GG.seg('숫자', 'zero', s.zero, [[0, '1~9'], [1, '0~9']])}</div><div class="dock"><button class="go" data-a="start">시작하기</button></div></div>`;
    if (won()) return `<div class="in">${h}<div class="card stage"><h1>${s.log.length}번 만에 맞혔어요!</h1>${boxes(s.ans || s.log[s.log.length - 1][0], 'ok')}</div>${list()}<div class="dock"><button class="go" data-a="start">한 판 더</button></div></div>`;
    if (s.mode) return `<div class="in">${h}<div class="card"><p class="say">${s.open ? '정답은 이거였어요' : `${s.log.length + 1}번째, 숫자를 불러요`}</p>${boxes(s.open ? s.ans : s.g, '', s.open ? '' : wipe())}${s.open ? '' : keys()}</div>${list()}<div class="dock">${s.open ? '<button class="go" data-a="start">한 판 더</button>' : `<div class="two"><button class="b" data-a="give">답 보기</button><button class="go" data-a="call" ${s.g.length < s.n ? 'disabled' : ''}>확인</button></div>`}</div></div>`;
    const { L, g } = hint(), now = s.own ? s.g : g;
    if (!L.length) return `<div class="in">${h}<div class="card"><p class="say">맞는 숫자가 없어요</p><p class="m">적은 것 중에 틀린 것이 있어요. 친구에게 다시 물어보고 틀린 줄을 지워요</p></div>${list()}</div>`;
    return `<div class="in">${h}<div class="card"><p class="say">${s.own ? '부른 숫자를 눌러요' : L.length === 1 ? '정답은 이거예요' : '이 숫자를 불러요'}</p>${boxes(now, s.own ? '' : 'pen', s.own ? wipe() : '')}${s.own ? keys() : `<p class="m">남은 숫자 ${L.length}개${L.length > 1 && L.length < 9 ? ': ' + L.join(', ') : ''}${s.log.length ? '' : `. 추천대로 부르면 평균 ${AVG['' + s.n + s.zero]}번 만에 맞혀요`}</p>`}<button class="b" data-a="own" style="margin-top:12px">${s.own ? '추천 숫자로 부를래요' : '다른 숫자를 불렀어요'}</button></div>
<div class="card">${pick('스트라이크', 'S', s.S, s.n, v => v + s.B > s.n || v === s.n - 1 && s.B === 1)}${pick('볼', 'B', s.B, s.n, v => v + s.S > s.n || v === 1 && s.S === s.n - 1)}</div>${list()}
<div class="dock"><button class="go" data-a="note" ${now.length < s.n ? 'disabled' : ''}>${say([s.S, s.B])}, 다음 숫자 보기</button></div></div>`;
  },
  act: {
    mode(v) { s.mode = +v; }, dig(v) { s.n = +v; }, zero(v) { s.zero = +v; },
    start() { const all = B.all(s.n, !!s.zero); Object.assign(s, { st: 'play', log: [], g: '', own: 0, S: 0, B: 0, open: 0, ans: s.mode ? all[GG.R(all.length)] : '' }); },
    set() { const o = s; s = { ...s, st: 'set' }; if (o.log.length && !won() && !o.open) GG.toast('하던 판을 그만뒀어요', 0, () => { s = o; }); },
    key(v) { s.g += v; }, wipe() { s.g = s.g.slice(0, -1); }, own() { s.own = +!s.own; s.g = ''; }, set1(v, b) { s[b.dataset.k] = +v; },
    note() { add([s.own ? s.g : hint().g, s.S, s.B]); }, call() { const g = s.g; add([g, ...B.score(g, s.ans)]); if (won()) GG.buzz([60, 60, 60]); }, give() { s.open = 1; },
    del(v) { const o = s; s = { ...s, log: s.log.filter((_, i) => i !== +v) }; GG.toast('한 줄 지웠어요', 0, () => { s = o; }); },
  },
  css: `
.dg{display:flex;gap:8px;margin:12px 0}.dg b{--red:#c4161c;flex:1;max-width:84px;height:92px;display:flex;align-items:center;justify-content:center;border:1px solid var(--ink);background:#f8f6ef;color:#1f2844;font:72px/1 "GG Pen",cursive}.dg .e{border-color:var(--edge);background:none}.dg.ok b{color:var(--red)}.stage .dg{justify-content:center}
.kp{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.kp button{min-height:50px;border:0;border-radius:var(--rs);background:var(--fill);font-size:20px;font-weight:600}.dg .b{width:auto;flex:none;margin-left:auto;padding:0 10px;min-width:52px;align-self:center;font-size:15px;font-weight:400}.kp button:disabled{opacity:.3}
.sgr button{min-width:46px}
.bl{list-style:none;margin:0;padding:0}.bl li{display:flex;align-items:center;gap:12px;min-height:50px;border-bottom:1px solid var(--line)}.bl li:last-child{border:0}.bl span{width:18px;color:var(--mute);font-size:14px}.bl b{font:34px/1 "GG Pen",cursive;letter-spacing:.12em;min-width:86px}.bl em{font-style:normal;margin-right:auto;font-weight:600}.bl .o{color:var(--mute)}`,
});
}
