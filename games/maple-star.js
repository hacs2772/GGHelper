/* 메이플 첫 화면 탭: 스타포스. 목표까지 평균 메소 · 터지는 횟수, 별마다 보기, 연습으로 눌러 보기. 세는 법은 calc/starforce.js */
const MSTAR = (() => {
  const { $ } = GG, { say } = MESO, LV = [140, 150, 160, 200, 250], s = Object.assign({ lv: 200, a: 17, b: 22, safe: 0, sale: 0, less: 0, low: 0, v: '' }, GG.load('sforce', {})), keep = () => GG.save('sforce', s);
  const TOP = 26, rnd = v => v < 1e8 ? Math.round(v / 1e4) * 1e4 : v < 1e11 ? Math.round(v / 1e6) * 1e6 : Math.round(v / 1e8) * 1e8, meso = v => '약 ' + say(rnd(v)), pc = (v, n = 1) => `${+(v * 100).toFixed(n)}%`;
  const kv = (a, b) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`, price = () => MESO.read(s.v) || 0;
  const res = () => {
    const m = SFORCE.mean(s.a, s.b, s), v = price(), all = m.meso + m.item * v, l = SFORCE.luck(s.a, s.b, s, v), b = m.boom;
    return `<p class="m" style="margin:0">평균으로 드는 메소${v ? ' (장비 값까지)' : ''}</p><p class="msum">${meso(all)}</p>${b > 0 ? kv('터지는 횟수', b < .1 ? '거의 안 터져요' : `평균 ${b.toFixed(1)}번`) + (b >= .1 ? kv('살리는 데 쓰는 같은 장비', `평균 ${m.item.toFixed(1)}개`) : '') + kv('한 번도 안 터질 확률', pc(m.ok)) : kv('터지는 횟수', '안 터져요')}${l ? kv('둘 중 한 명은', `${say(rnd(l.half))} 안에`) + kv('열 명 중 아홉은', `${say(rnd(l.bad))} 안에`) : ''}`;
  };
  function view() {
    return `<div class="card stage" style="padding-top:18px"><h1>${s.a}성에서 ${s.b}성까지</h1>${GG.seg('장비 레벨', 'sflv', s.lv, LV.map(v => [v, v]), '', '', 1)}${GG.step('지금 별', s.a, 'sfa', '성')}${GG.step('바라는 별', s.b, 'sfb', '성')}</div>
<div class="card" id="sfr">${res()}</div><div class="card"><button class="go" data-a="sftry">연습으로 눌러 보기</button><button class="b" data-a="sftab" style="margin-top:8px">별마다 성공 확률 보기</button></div>
<div class="card"><h3>바꿔 보기</h3>${GG.seg('파괴 방지', 'sfset', s.safe, [[0, '끄기'], [1, '켜기']], 'safe').replace('</span><button', '<small>15성에서 17성까지. 메소가 3배</small></span><button')}${GG.seg('강화 메소 30% 할인', 'sfset', s.sale, [[0, '끄기'], [1, '켜기']], 'sale')}${GG.seg('파괴 확률 30% 감소', 'sfset', s.less, [[0, '끄기'], [1, '켜기']], 'less').replace('</span><button', '<small>썬데이 메이플. 21성까지</small></span><button')}${GG.seg('터지면', 'sfset', s.low, [[0, '별 그대로 살리기'], [1, '12성부터']], 'low', '', 1)}<p class="m">별 그대로 살리면 같은 장비가 18성까지 1개, 20성까지 2개, 21성 3개, 22성부터 4개 들어요. 12성부터 다시 하면 1개예요</p></div>
<div class="card">${PRICE.field('sf', '같은 장비 하나 값 (안 적어도 돼요)', s.v)}<p class="m">적으면 장비 값까지 더해서 보여 줘요</p></div>
<p class="foot">확률은 <a href="https://maplestory.nexon.com/News/Update/767" target="_blank" rel="noopener">넥슨 공식 글</a> 숫자예요. 메소는 사람들이 쓰는 계산식이라 조금 다를 수 있고, 장비를 살릴 때 드는 메소와 MVP · PC방 할인은 빠졌어요</p>`;
  }
  const table = () => GG.sheet(GG.shead('별마다 성공 확률', `${s.lv}레벨 장비${s.safe ? ', 파괴 방지' : ''}${s.sale ? ', 30% 할인' : ''}${s.less ? ', 파괴 30% 감소' : ''}`) + `<table class="tb2" style="margin-bottom:14px"><tr><th>별</th><th>성공</th><th>파괴</th><th>한 번에</th></tr>${[...Array(SFORCE.top(s.lv))].map((_, i) => { const q = SFORCE.odds(i, s); return `<tr class="${i >= s.a && i < s.b ? 'sfon' : ''}"><td>${i}→${i + 1}</td><td>${pc(q.p, 2)}</td><td>${q.x ? pc(q.x, 2) : '없음'}</td><td>${say(Math.round(q.c / 1e4) * 1e4)}</td></tr>`; }).join('')}</table>`, { tall: 1 });

  /* 연습: 진짜 확률 그대로 한 번씩 눌러 봐요. 메소는 안 들어요 */
  let t = null; const again = () => { t = { s: s.a, v: 0, n: 0, boom: 0, item: 0, r: 0 }; };
  function play() {
    const end = t.s >= s.b, q = end ? null : SFORCE.odds(t.s, s), said = t.r === 1 ? '성공했어요' : t.r === -1 ? `터졌어요. ${t.s}성으로 살렸어요` : t.n ? '그대로예요' : `${s.b}성까지 가 봐요`;
    GG.sheet(GG.shead('연습', '진짜와 같은 확률이에요') + `<div class="sfp${t.r === 1 ? ' up' : t.r === -1 ? ' no' : ''}"><div class="big">${t.s}<small>성</small></div><p class="say">${end ? `${s.b}성! ${t.n}번 눌렀어요` : said}</p><p class="m">${q ? `성공 ${pc(q.p, 2)}${q.x ? `, 파괴 ${pc(q.x, 2)}` : ''}` : t.boom ? `${t.boom}번 터졌어요` : '한 번도 안 터졌어요'}</p></div>${end ? '<button class="go" data-a="sfnew">처음부터 다시</button>' : `<button class="go" data-a="sfhit">강화하기</button>`}${end ? '' : `<div class="two" style="margin-top:8px"><button class="b" data-a="sfrun">끝까지 해 보기</button><button class="b" data-a="sfnew" ${t.n ? '' : 'disabled'}>처음부터</button></div>`}<div class="card" style="border:0">${kv('쓴 메소', '약 ' + say(rnd(t.v)))}${kv('누른 횟수', t.n + '번')}${kv('터진 횟수', t.boom + '번')}${kv('쓴 같은 장비', t.item + '개')}</div>`);
  }
  const hit = () => { const q = SFORCE.odds(t.s, s); t.v += q.c; t.n++; t.r = SFORCE.roll(t.s, s, Math.random); if (t.r === 1) t.s++; else if (t.r === -1) { const k = SFORCE.back(t.s, s); t.boom++; t.item += k.k; t.s = k.to; } };
  const act = {
    sflv(v) { s.lv = +v; fix(); keep(); }, sfset(v, b) { s[b.dataset.k] = +v; keep(); }, sftab() { table(); return false; }, sftry() { again(); play(); return false; }, sfnew() { again(); play(); return false; },
    sfhit() { hit(); GG.buzz(t.r === -1 ? 60 : 8); play(); return false; }, sfrun() { let i = 0; while (t.s < s.b && i++ < 2e5) hit(); t.r = 1; play(); return false; },
  };
  const fix = () => { const m = Math.min(TOP, SFORCE.top(s.lv)); s.b = GG.lim(s.b, 1, m); s.a = GG.lim(s.a, 0, s.b - 1); }; fix();
  const bump = (v, k) => { const m = Math.min(TOP, SFORCE.top(s.lv)); if (k === 'sfa') { s.a = GG.lim(s.a + +v, 0, m - 1); s.b = Math.max(s.b, s.a + 1); } else { s.b = GG.lim(s.b + +v, 1, m); s.a = Math.min(s.a, s.b - 1); } keep(); };
  document.addEventListener('input', e => { if (e.target.dataset.px !== 'sf') return; s.v = e.target.value; keep(); const r = $('#sfr'); if (r) r.innerHTML = res(); });
  const css = `
.sfp{text-align:center;padding:4px 0 16px}.sfp .big{font-weight:600}.sfp .big small{font-size:.36em;letter-spacing:-.02em;margin-left:.1em}.sfp.up .say{color:var(--ac)}.sfp.no .say{color:var(--red)}.sfon td{font-weight:700}`;
  return { view, act, bump, css };
})();
