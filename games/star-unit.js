/* 스타 탭 셋: 몇 방에 죽나 · 유닛 · 내 전적. 숫자와 세는 법은 calc/starunit.js. 게임 그림은 쓰지 않아요
   이 폰에만: starvs { a 때리는 쪽, d 맞는 쪽, up, r } · starlog [{ t, me, op, w, b }] */
const SUNIT = (() => {
  const { esc } = GG, { by, U, RACE } = SCU, V = Object.assign({ a: '질럿', d: '저글링', up: { a: 0, d: 0, s: 0 }, r: 'Z', me: '테란', op: '저그', b: '' }, GG.load('starvs', {})), keep = () => GG.save('starvs', V);
  let L = GG.load('starlog', []), side = 'a', pr = 'T', all = false; if (!Array.isArray(L)) L = []; if (!by[V.a]) V.a = '질럿'; if (!by[V.d]) V.d = '저글링';
  const save = () => GG.save('starlog', L), races = (a, now) => GG.seg('', a, 'TZP'.indexOf(now), [[0, '테란'], [1, '저그'], [2, '프로토스']], '', '', 1).replace('<span></span>', ''), secs = s => s < .05 ? '한 번에' : s < 10 ? `약 ${s.toFixed(1)}초` : `약 ${Math.round(s)}초`;

  /* ---------- 몇 방 ---------- */
  function hit() {
    const a = by[V.a], d = by[V.d], h = SCU.hits(a, d, V.up), more = [], w = SCU.can(a, d); if (h && w[1]) for (let u = V.up.a + 1, was = h.n; u <= 3; u++) { const n = SCU.hits(a, d, { ...V.up, a: u }).n; if (n !== was) more.push(`공격 ${u}업이면 ${n}방`); was = n; }
    const T = U.filter(u => u.r === V.r).map(u => [u, SCU.hits(a, u, V.up)]);
    return `<div class="svs"><button data-a="svpick" data-v="a"><small>때리는 쪽</small><b>${V.a}</b></button><button class="svx" data-a="svswap" aria-label="서로 바꾸기"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg></button><button data-a="svpick" data-v="d"><small>맞는 쪽</small><b>${V.d}</b></button></div>
<div class="svr">${h ? `<div class="big">${h.n}<small>방</small></div><p class="m">${h.n > 1 ? `혼자 때리면 ${secs(h.sec)}` : '한 번에 죽어요'}${more.length ? `. ${more.join(', ')}` : ''}</p>` : `<h1>${SCU.SKIP.includes(V.a) ? '셈하기 어려워요' : d.air ? '하늘은 못 때려요' : a.A ? '땅은 못 때려요' : '공격이 없어요'}</h1><p class="m">${SCU.SKIP.includes(V.a) ? `${GG.J(V.a, '은', '는')} 몇 대가 닿는지 그때그때 달라요` : '다른 유닛을 골라요'}</p>`}</div>
<div class="card">${GG.step(`${V.a} 공격 업`, V.up.a, 'sva')}${GG.step(`${V.d} 방어 업`, V.up.d, 'svd')}${d.sh ? GG.step(`${V.d} 실드 업`, V.up.s, 'svs') : ''}</div>
<div class="card"><h3>${GG.J(V.a, '이', '가')} 때리면</h3>${races('svr', V.r)}${T.map(([u, x]) => `<button class="tdo" data-a="svto" data-v="${u.k}"><span><b>${u.k}</b></span><em>${x ? `<b>${x.n}방</b>` : '못 때려요'}</em></button>`).join('')}</div>${foot}`;
  }
  const foot = '<p class="foot">스타크래프트 1, 가장 빠름 기준이에요. 숫자는 <a href="https://github.com/bwapi/bwapi" target="_blank" rel="noopener">BWAPI</a> 표를 따랐어요. 저그 회복, 메딕, 스플래시, 언덕은 안 셌어요</p>';
  const pick = () => GG.sheet(GG.shead(side === 'a' ? '누가 때려요?' : '누가 맞아요?', '') + races('svpr', pr) + `<div class="lcg2">${U.filter(u => u.r === pr && (side === 'd' || u.G || u.A)).map(u => `<button data-a="svset" data-v="${u.k}" class="${V[side] === u.k ? 'on' : ''}">${u.k}</button>`).join('')}</div>`, { tall: 1 });

  /* ---------- 유닛 ---------- */
  const cost = u => u.c ? `미네랄 ${u.c[0]}${u.c[1] ? `, 가스 ${u.c[1]}` : ''}` : '', two = u => /저글링|스커지/.test(u.k), FROM = { 러커: '히드라리스크', 가디언: '뮤탈리스크', 디바우러: '뮤탈리스크' };
  const list = () => `${races('sur', pr)}<p class="m" style="text-align:right;padding-top:10px">미네랄 / 가스</p><div>${U.filter(u => u.r === pr).map(u => `<button class="tdo" data-a="suone" data-v="${u.k}"><span><b>${u.k}</b><small>체력 ${u.hp}${u.sh ? `, 실드 ${u.sh}` : ''}</small></span><em>${u.c ? `${u.c[0]}${u.c[1] ? ` / ${u.c[1]}` : ''}` : ''}</em></button>`).join('')}</div>${foot}`;
  function one(k) {
    const u = by[k], kv = (a, b) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`, gun = (t, w) => w ? `<div class="card"><h3>${t}</h3>${kv('공격력', `${w[0]}${w[2] > 1 ? ` × ${w[2]}` : ''}`)}${w[1] ? kv('공격 업 하나마다', `+${w[1]}${w[2] > 1 ? ` × ${w[2]}` : ''}`) : ''}${w[3] ? kv('종류', w[3] === 1 ? '폭발형. 작으면 절반만' : '진동형. 크면 조금만') : ''}${kv('사거리', w[5] < 1 ? '바로 옆' : w[5])}${w[4] > 1 ? kv('다시 때릴 때까지', `${(w[4] * .042).toFixed(1)}초`) : ''}</div>` : '';
    GG.sheet(GG.shead(u.k, `${RACE[u.r]}, ${SCU.SIZE[u.sz]}${u.air ? ', 하늘' : ''}`) + `<div class="card" style="padding-top:0">${kv('체력', u.hp)}${u.sh ? kv('실드', u.sh) : ''}${kv('방어력', u.ar)}${u.c ? kv(two(u) ? '둘에' : FROM[k] ? `${FROM[k]}에서 바꿀 때` : '값', cost(u)) + (u.c[3] ? kv('인구', u.c[3]) : '') + kv('만드는 시간', `${u.c[2]}초`) : ''}</div>${gun('땅 공격', u.G)}${gun('하늘 공격', u.A)}${!u.G && !u.A ? `<p class="m" style="padding:12px 0">${k === '캐리어' ? '인터셉터가 대신 때려요' : '직접 때리는 공격이 없어요'}</p>` : ''}<div class="two" style="margin:14px 0">${u.G || u.A ? `<button class="go" data-a="sugo" data-v="${k}" data-k="a">몇 방에 잡나</button>` : ''}<button class="b" data-a="sugo" data-v="${k}" data-k="d">몇 방에 죽나</button></div>`, { tall: 1 });
  }

  /* ---------- 내 전적 ---------- */
  const R3 = ['테란', '저그', '프로토스'], pc = r => `${Math.round(r.w / r.n * 100)}%`, day = t => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
  function log(builds) {
    const r = SCU.record(L, V.me), B = builds(V.me); if (V.b && !B.includes(V.b)) V.b = ''; const seg = (l, a, now) => GG.seg(l, a, R3.indexOf(now), R3.map((x, i) => [i, x]), '', '', 1);
    const bar = ([k, x]) => `<div class="sbr"><span>${esc(k)}</span><i style="--w:${x.w / x.n * 100}%"></i><b>${pc(x)}</b><small>${x.n}판 ${x.w}승</small></div>`;
    return `<div class="card" style="padding-top:6px">${seg('내 종족', 'slme', V.me)}${seg('상대 종족', 'slop', V.op)}<label class="sgr" for="slb"><span>쓴 빌드</span><select id="slb" class="ssel"><option value="">안 적기</option>${B.map(b => `<option${b === V.b ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></label><div class="two" style="margin-top:6px"><button class="go" data-a="slw" data-v="1">이겼어요</button><button class="b" data-a="slw" data-v="0">졌어요</button></div></div>
${r.all.n ? `<div class="card"><h3>${GG.J(V.me, '으로', '로')} 한 판</h3><p class="msum">${pc(r.all)}</p><p class="m">${r.all.n}판 ${r.all.w}승 ${r.all.n - r.all.w}패${r.all.n < 10 ? '. 열 판은 넘어야 믿을 만해요' : ''}</p></div><div class="card"><h3>상대 종족마다</h3>${r.op.map(bar).join('')}</div>${r.b.length ? `<div class="card"><h3>빌드마다</h3>${r.b.map(bar).join('')}</div>` : ''}` : `<div class="card"><p class="m">한 판 끝날 때마다 눌러 두면 어느 종족한테 약한지 보여 줘요</p></div>`}
${L.length ? `<div class="card"><h3>지난 판</h3>${L.map((x, i) => [x, i]).reverse().slice(0, all ? 300 : 8).map(([x, i]) => `<div class="kv"><span>${day(x.t)}. ${x.me} 대 ${x.op}${x.b ? ` <small>${esc(x.b)}</small>` : ''}</span><b class="slr${x.w ? '' : ' slno'}">${x.w ? '이김' : '짐'}</b><button class="x" data-a="sldel" data-v="${i}" aria-label="${day(x.t)} 기록 지우기">지우기</button></div>`).join('')}${L.length > 8 && !all ? `<button class="b" data-a="slall" style="margin-top:12px">${L.length}판 다 보기</button>` : ''}</div>` : ''}`;
  }
  document.addEventListener('change', e => { if (e.target.id === 'slb') { V.b = e.target.value; keep(); } });
  const bump = (v, k) => { const u = { sva: 'a', svd: 'd', svs: 's' }[k]; if (u) { V.up[u] = GG.lim(V.up[u] + +v, 0, 3); keep(); } };
  const act = {
    svpick(v) { side = v; pr = by[V[v]].r; pick(); return false; }, svpr(v) { pr = 'TZP'[v]; pick(); return false; }, svset(v) { V[side] = v; if (side === 'd') V.r = by[v].r; keep(); GG.close(); }, svswap() { const a = by[V.d]; if (!a.G && !a.A) { GG.toast(`${GG.J(a.k, '은', '는')} 때리지 못해요`); return false; } [V.a, V.d] = [V.d, V.a]; [V.up.a, V.up.d] = [V.up.d, V.up.a]; keep(); }, svr(v) { V.r = 'TZP'[v]; keep(); }, svto(v) { V.d = v; keep(); scrollTo(0, 0); },
    sur(v) { pr = 'TZP'[v]; }, suone(v) { one(v); return false; },
    slme(v) { V.me = R3[v]; keep(); }, slop(v) { V.op = R3[v]; keep(); }, slw(v) { L.push({ t: Date.now(), me: V.me, op: V.op, w: +v, ...(V.b ? { b: V.b } : {}) }); if (L.length > 2000) L.shift(); save(); GG.toast(+v ? '이긴 판을 적었어요' : '진 판을 적었어요', 0, () => { L.pop(); save(); }); }, sldel(v) { const x = L.splice(+v, 1)[0]; save(); GG.toast('기록을 지웠어요', 0, () => { L.splice(+v, 0, x); save(); }); }, slall() { all = true; },
  };
  const css = `
.svs{display:grid;grid-template-columns:1fr 48px 1fr;gap:6px;padding-top:14px}.svs button{min-height:76px;border:0;border-radius:var(--r);background:var(--fill);padding:8px;font-size:18px}.svs small{display:block;font-size:14px;color:var(--mute)}.svs b{word-break:keep-all;line-height:1.25}.svs .svx{background:none;padding:0;display:grid;place-items:center}
.svr{text-align:center;padding:14px 0 18px;min-height:176px;display:grid;align-content:center}.svr .big{font-weight:600}.svr .big small{font-size:.36em;margin-left:.1em;letter-spacing:-.02em}.svr h1{font-size:26px}
.lcg2{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;padding:12px 0 16px}.lcg2 button{min-height:50px;border:0;border-radius:var(--rs);background:var(--fill);font-size:16px;font-weight:600}.lcg2 .on{background:var(--btn);color:var(--btni)}
.ssel{height:44px;max-width:60%;border:0;border-radius:var(--rs);background:var(--fill);color:inherit;font:inherit;font-size:16px;padding:0 12px}.ssel option{color:#111;background:#fff}
.sbr{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;padding:10px 0;align-items:baseline}.sbr i{grid-row:2;grid-column:1/-1;height:8px;border-radius:4px;background:linear-gradient(var(--ink),var(--ink)) left/var(--w) 100% no-repeat,var(--fill)}.sbr small{display:none}.sbr span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.slr{white-space:nowrap}.slno{color:var(--red)}.kv small{font-size:14px;color:var(--mute)}`;
  const note = () => { const A = L.slice(-10); return A.length < 3 ? '' : `최근 ${A.length}판 ${A.filter(x => x.w).length}승`; };
  return { hit, list, log, act, bump, css, note, go(k, s) { V[s] = k; if (s === 'd') V.r = by[k].r; keep(); } };
})();
