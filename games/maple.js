/* 메이플스토리: 캐릭터 이름으로 90일 기록과 장비를 찾아 보여 줘요. 세는 법은 calc/maple.js, 뼈대는 games/me.js
   넥슨이 메소와 접속 시간은 안 알려 줘서, 시간당 메소는 "사냥 기록"에 시작 · 끝 메소를 적어 재요 (서버 없이도 돼요) */
{
const FROM = 'Data based on NEXON Open API', { n0, pc, md, WD } = ME, man = MAPLE.man, $ = GG.$, esc = GG.esc;
const cp = v => (v >= 10000 ? `${Math.floor(v / 10000)}억 ` : '') + `${n0(v % 10000)}만`;
const born = p => { const d = new Date(p.made); return `${d.getUTCFullYear()}.${d.getUTCMonth() + 1}.${d.getUTCDate()}`; }, old = p => Math.floor((Date.now() + 9 * 36e5 - p.made) / ME.DAY);
const place = (p, A) => { const L = A.filter(x => x.cp).sort((a, b) => b.cp - a.cp); return p.cp && L.length > 1 ? `${L.length}명 중 ${L.indexOf(p) + 1}등` : ''; };

/* 사냥 기록: { log: {캐릭터: [{ t, m 분, v 만 메소 }]}, run: { k, st, t0 } } 이름 없이 잰 것은 '' 칸에 */
let h = Object.assign({ log: {}, run: null }, GG.load('hunt', {})), end = null, last = null, bad = '';
const keep = () => GG.save('hunt', h), sum = H => { const m = H.reduce((a, x) => a + x.m, 0), v = H.reduce((a, x) => a + x.v, 0); return { n: H.length, m, v, h: m ? v / m * 60 : 0 }; }, hm = m => m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}` : m + '분';
const hs = p => sum(p.hunts || h.log[p.nm] || []);

const receipt = (p, A) => {
  const s = hs(p), pl = place(p, A), w = p.weak[0];
  return [['h', 'GG 게임 영수증'], ['c', '메이플스토리'], ['c', '최근 90일'], ['-'], ['kv', '손님', p.nm], ['kv', '직업', `${p.cls} ${p.lv}`], ['kv', '월드 · 길드', p.world + (p.guild ? ' · ' + p.guild : '')], ...(p.made ? [['kv', '태어난 날', born(p)], ['kv', '함께한 날', n0(old(p)) + '일']] : []), ['-'],
    ['sum', '사냥한 날', p.on + '일'], ['kv', '90일 중', pc(p.on / p.gain.length) + '%'], ['kv', '제일 길게 연달아', p.best + '일'], ['kv', '모은 경험치', p.sum.toFixed(1) + '%'], ['-'],
    ...(s.n ? [['sum', '시간당', man(s.h)], ['kv', '사냥 기록', `${s.n}번 ${hm(s.m)}`], ['kv', '번 메소', man(s.v)], ['-']] : []),
    ...(p.cp ? [['kv', '전투력', cp(p.cp)]] : []), ...(pl ? [['kv', '본 사람 중', pl]] : []), ...(w ? [['kv', '레전드리 장비', `${p.weak.length}개 중 ${p.leg}개`], ['kv', '제일 약한 장비', `${w.s} ${w.st}성`]] : []), ...p.rk.map(([a, b]) => ['kv', a + ' 랭킹', n0(b) + '등']), ['-'],
    ['h3', '손님 성향'], ['say', p.title], ...p.say.slice(0, 3).map(x => ['p', `${x.k} ${x.v}. ${x.t}`]), ['bar', p.nm], ['c', '쓴 시간은 환불이 안 돼요'], ['c', FROM]];
};
const gearRow = g => `<tr class="${MAPLE.PG.indexOf(g.p) < 3 ? 'lo' : ''}"><td>${g.s}</td><td class="l">${esc(g.n)}</td><td>${g.st}성</td><td>${g.p || '없음'}</td></tr>`, gearHead = '<tr><th>자리</th><th class="l">이름</th><th>별</th><th>잠재</th></tr>';
const nums = (p, A) => {
  const s = hs(p), pl = place(p, A), mx = Math.max(...p.gain.map(g => g.v)) || 1, f = new Date(p.gain[0].t).getUTCDay(), hi = p.gain.reduce((a, g, i) => g.v > p.gain[a].v ? i : a, 0), gt = g => `${md(g.t)} (${WD[new Date(g.t).getUTCDay()]}) ${g.v ? '경험치 ' + g.v.toFixed(2) + '%' : '쉰 날'}`;
  return `<div class="card hero"><h3>${p.cls} ${p.lv}, 90일 중 사냥한 날</h3><div class="big">${p.on}<small>일</small></div><p class="m">제일 길게 ${p.best}일 연달아${p.made ? ` · 만든 지 ${n0(old(p))}일` : ''}</p></div>
    <div class="card"><div class="rd"><h3>날마다 오른 경험치</h3><span>${gt(p.gain[hi])}</span></div><div class="cal">${'<span></span>'.repeat(f)}${p.gain.map((g, i) => `<button data-a="see" data-t="${gt(g)}" aria-label="${gt(g)}" class="${i === hi ? 'on' : ''}"${g.v ? ` style="background:color-mix(in oklab,var(--ac) ${Math.round(28 + 72 * Math.sqrt(g.v / mx))}%,var(--bg))"` : ''}></button>`).join('')}</div><div class="ax"><span>${md(p.gain[0].t)}</span><span>${md(p.gain[p.gain.length - 1].t)}</span></div></div>
    <div class="card"><h3>한 시간에 버는 메소</h3>${s.n ? `<p class="res">${man(s.h)}</p><p class="m">사냥 기록 ${s.n}번, ${hm(s.m)} 평균</p>` : '<p class="m" style="margin-bottom:12px">넥슨이 메소는 안 알려 줘서 직접 재요. 시작할 때와 끝날 때 메소만 적으면 돼요</p>'}<button class="b" style="margin-top:12px" data-a="tab" data-v="hunt">사냥 기록${s.n ? ' 보기' : ' 재기'}</button></div>
    ${p.weak.length ? `<div class="card"><h3>장비 약한 순서</h3><table class="tb2">${gearHead}${p.weak.slice(0, 6).map(gearRow).join('')}</table>${p.weak.length > 6 ? `<button class="b" style="margin-top:12px" data-a="gear">${p.weak.length}개 다 보기</button>` : ''}</div>` : ''}
    <div class="card"><h3>순위</h3>${p.cp ? `<div class="kv"><span>전투력 ${cp(p.cp)}</span><b>${pl || ''}</b></div>` : ''}${p.rk.map(([a, b]) => `<div class="kv"><span>${a} 랭킹</span><b>${n0(b)}등</b></div>`).join('')}${p.union ? `<div class="kv"><span>유니온</span><b>${n0(p.union)}</b></div>` : ''}${p.dojo ? `<div class="kv"><span>무릉도장</span><b>${p.dojo}층</b></div>` : ''}${p.pop ? `<div class="kv"><span>인기도</span><b>${n0(p.pop)}</b></div>` : ''}</div>
    ${p.tr.length ? `<div class="card"><h3>게임 안 성향</h3>${ME.bars(p.tr.map(([l, v]) => ({ l, v, t: v })))}</div>` : ''}${ME.says(p)}`;
};

/* ---------- 사냥 기록 화면 ---------- */
let key = '', demo = null; // 지금 재는 캐릭터 · 예시 사람의 기록
// 12.4 도, 12억 4,000만 도, 4000만 도 읽어요 → 만 메소
const num = id => { const m = /^(?:(\d+\.?\d*|\.\d+)억?|(\d+\.?\d*)억(\d+)만|(\d+)만)$/.exec((($('#' + id) || {}).value || '').replace(/[,\s]|메소/g, '')); return m ? Math.round((+m[1] || +m[2] || 0) * 10000) + (+m[3] || +m[4] || 0) : null; }, run = () => h.run && h.run.k === key && !demo ? h.run : null, logs = () => demo || h.log[key] || [];
const meso = (id, v) => `<label class="m" for="${id}">지금 메소 (억). 12억 4,000만이면 12.4</label><input class="ip" id="${id}" inputmode="decimal" autocomplete="off" value="${v || ''}" placeholder="12.4">${bad ? `<p class="er" role="alert">${bad}</p>` : ''}`;
function hunt() {
  const L = logs(), s = sum(L), r = run(); let top;
  if (last) top = `<p class="m" style="margin:0">${hm(last.m)} 동안 ${man(last.v)}</p><p class="res" style="font-size:40px;line-height:1.3">시간당 ${man(last.v / last.m * 60)}</p><p class="m">${s.n > 1 ? `평소 평균은 ${man(s.h)}` : '몇 번 더 재면 평균이 정확해져요'}</p><button class="go" data-a="more">또 재기</button>`;
  else if (r && end != null) top = `<h1>끝났어요. 지금 메소는요?</h1>${meso('m1')}${GG.step('사냥한 시간', end, 'mins', '분')}<button class="go" data-a="done" style="margin-top:14px">계산하기</button><button class="b" data-a="nope" style="margin-top:8px">이번 건 지우기</button>`;
  else if (r) top = `<p class="m" style="margin:0">사냥하는 중. 시작 메소 ${man(r.st)}</p><div class="big" id="ht">${GG.mmss((Date.now() - r.t0) / 1000)}</div><p class="m">폰을 꺼도 시간은 계속 가요</p><button class="go" data-a="stop">사냥 끝</button>`;
  else if (h.run && !demo) top = `<h1>${h.run.k ? esc(GG.J(h.run.k, '이', '가')) : '다른 캐릭터가'} 사냥하는 중이에요</h1><p class="m">한 번에 한 캐릭터만 재요</p><button class="go" data-a="nope">그건 지우고 새로 재기</button>`;
  else top = `<h1>지금 메소를 적고 시작해요</h1>${meso('m0')}<button class="go" data-a="start">사냥 시작</button>`;
  const free = !demo && key && (h.log[''] || []).length ? `<button class="b" data-a="mine" style="margin-top:12px">이름 없이 잰 ${h.log[''].length}번을 여기로 옮기기</button>` : '';
  return `<div class="card stage hunt">${top}</div>${L.length || free ? `<div class="card"><h3>지난 기록${s.n > 1 ? `, 평균 시간당 ${man(s.h)}` : ''}</h3>${L.map((x, i) => [x, i]).reverse().slice(0, 20).map(([x, i]) => `<div class="kv"><span>${md(x.t)}, ${hm(x.m)}</span><b>시간당 ${man(x.v / x.m * 60)}</b>${demo ? '' : `<button class="x" data-a="del" data-v="${i}" aria-label="${md(x.t)} 기록 지우기">지우기</button>`}</div>`).join('')}${free}</div>` : ''}`;
}
const clear = () => { end = null; last = null; bad = ''; };

ME.game({
  data: ['hunt', 'price', 'mdo', 'sforce', 'mev'],
  id: 'maple', name: '메이플스토리', big: '메이플<br>스토리', hue: '#b4441c', find: '메이플 maple 메소 넥슨 시간당 시세 경매장 옥션 템값 수수료 할일 일퀘 주간 보스 결정석 스타포스 강화 이벤트', ask: '캐릭터 이름을 넣어요', label: '캐릭터 이름', hint: '캐릭터 이름',
  need: '서버에 넥슨 열쇠를 넣으면 켜져요. 할 일, 보스, 스타포스는 지금 바로 쓸 수 있어요.', wait: '처음에는 30초쯤 걸려요. 다음부터는 바로 나와요.',
  clean: s => s.replace(/\s/g, ''), short: p => p.nm, sub: p => `${p.cls} ${p.lv}`, steps: ai => ['캐릭터 찾기', '장비 · 성향 · 랭킹', '90일 경험치', ...(ai ? ['AI가 읽는 중'] : [])],
  receipt, nums, tabs: [['hunt', '사냥 기록']], css: PRICE.css + MAPDO.css + MSTAR.css, view: (t, p, ex) => { const d = ex ? p.hunts : null; if (key !== p.nm || demo !== d) { clear(); key = p.nm; demo = d; } return hunt(); },
  seek: '캐릭터 찾기', nth: 3, note: MAPDO.note, first: () => h.run ? 'hunt' : 'todo', rooms: [['todo', '할 일', MAPDO.todo], ['boss', '보스', MAPDO.bosses], ['star', '스타포스', MSTAR.view], ['hunt', '사냥', () => { const k = h.run ? h.run.k : ''; if (demo || key !== k) { clear(); demo = null; key = k; } return hunt(); }], ['price', '시세', PRICE.view], ['event', '이벤트', MAPDO.event]],
  onroom() { clear(); PRICE.reset(); }, leave() { clear(); PRICE.reset(); }, enter() { clear(); MAPDO.renew(); },
  tick(now, on) { const e = on && $('#ht'); if (e && h.run) { const t = GG.mmss((now - h.run.t0) / 1000); if (e.textContent !== t) e.textContent = t; } },
  drawn() { for (const id of ['m0', 'm1']) { const e = $('#' + id); if (e) e.onkeydown = v => { if (v.key === 'Enter') $(`[data-a=${id === 'm0' ? 'start' : 'done'}]`).click(); }; } },
  vs: [
    { l: '전투력', h: '템이 제일 좋은 사람', win: p => ME.best(p.nm, '제일 세요'), v: p => p.cp, t: cp },
    { l: '장비 별', h: '낀 장비의 별을 다 더한 것', win: p => ME.best(p.nm, '별이 제일 많아요'), v: p => p.stars, t: v => v + '성' },
    { l: '사냥한 날', h: '최근 90일 중 경험치가 오른 날', win: p => ME.best(p.nm, '제일 자주 해요'), v: p => p.on, t: v => v + '일' },
    { l: '시간당 메소', h: '이 폰에서 잰 사냥 기록 평균', win: p => ME.best(p.nm, '제일 잘 벌어요'), v: p => hs(p).h, t: v => man(Math.round(v / 100) * 100) }],
  foot: FROM, from: FROM,
  act: ({ cur }) => ({
    ...PRICE.act, ...MAPDO.act, ...MSTAR.act,
    start() { if (demo) { GG.toast('예시에서는 못 재요. 첫 화면의 사냥 기록에서 재요'); return false; } const v = num('m0'); if (v == null) { bad = '메소를 숫자로 적어요. 없으면 0'; return; } clear(); h.run = { k: key, st: v, t0: Date.now() }; keep(); },
    stop() { end = Math.max(1, Math.round((Date.now() - h.run.t0) / 60000)); bad = ''; },
    bump(v, b) { const k = b.dataset.k; if (k !== 'mins') return k.startsWith('sf') ? MSTAR.bump(v, k) : MAPDO.bump(v, k); const e = $('#m1'), was = e && e.value; end = GG.lim(end + +v, 1, 1440); setTimeout(() => { const n = $('#m1'); if (n && was) n.value = was; }); },
    done() { const e = num('m1'), v = e == null ? null : e - h.run.st; if (v == null || v <= 0) { bad = v == null ? '메소를 숫자로 적어요' : `시작할 때(${man(h.run.st)})보다 적어요. 다시 봐 주세요`; return; } const x = { t: Date.now() + 9 * 36e5, m: end, v }; (h.log[key] = h.log[key] || []).push(x); if (h.log[key].length > 200) h.log[key].shift(); h.run = null; clear(); last = x; keep(); },
    nope() { const r = h.run; h.run = null; clear(); keep(); GG.toast('재던 것을 지웠어요', 0, () => { h.run = r; keep(); }); }, more: clear, del(v) { const k = key, x = h.log[k].splice(+v, 1)[0]; if (!h.log[k].length) delete h.log[k]; keep(); GG.toast('기록을 지웠어요', 0, () => { (h.log[k] = h.log[k] || []).splice(+v, 0, x); keep(); }); }, mine() { const k = key, a = h.log[k], b = h.log['']; h.log[k] = [...(a || []), ...b].sort((x, y) => x.t - y.t); delete h.log['']; keep(); GG.toast(`${b.length}번을 옮겼어요`, 0, () => { h.log[''] = b; if (a) h.log[k] = a; else delete h.log[k]; keep(); }); },
    gear() { const p = cur(); GG.sheet(GG.shead(`장비 ${p.weak.length}개`, '약한 것부터. 빨간 줄은 잠재가 에픽이거나 더 낮아요') + `<table class="tb2" style="margin-bottom:14px">${gearHead}${p.weak.map(gearRow).join('')}</table>`); return false; },
  }),
});
}
