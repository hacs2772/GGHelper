/* 시세 적기: 내가 본 값을 적으면 날짜별 그래프로 보여 줘요. 메이플스토리(m)와 메이플 월드(w)가 같이 써요. 세는 법은 calc/price.js
   넥슨 공식 API에 경매장이 없어서 값은 직접 적어요. 로그인한 경매장을 자동으로 긁어 오는 것은 계정이 막힐 수 있어서 넣지 않아요 */
const PRICE = (() => {
  const { esc, $ } = GG, { say, read } = MESO, P = Object.assign({ L: [], fee: 5 }, GG.load('price', {})), keep = () => GG.save('price', P);
  const of = (w, nm) => P.L.find(x => x.w === w && x.nm === nm), logs = (w, nm) => (of(w, nm) || { log: [] }).log, last = (w, nm) => { const L = logs(w, nm); return L.length ? L[L.length - 1] : null; };
  const day = t => { const d = new Date(t), y = d.getFullYear(); return `${y === new Date().getFullYear() ? '' : y + '년 '}${d.getMonth() + 1}월 ${d.getDate()}일`; }, pct = d => Math.abs(d) < .5 ? '그대로' : `${d > 0 ? '+' : '-'}${Math.abs(d) < 10 ? Math.abs(d).toFixed(1).replace('.0', '') : Math.round(Math.abs(d)).toLocaleString('ko-KR')}%`;
  let at = null, redo = null, bad = '', sell = ['', ''];   // 지금 연 것 { w, nm } · 다시 그리기

  const units = k => `<div class="pxu">${['억', '만'].map(u => `<button data-a="pxu" data-k="${k}" data-v="${u}">${u}</button>`).join('')}</div>`;
  const field = (k, l, v = '') => `<label class="m" for="px-${k}">${l}</label><div class="pxi"><input class="ip" id="px-${k}" data-px="${k}" inputmode="decimal" autocomplete="off" maxlength="24" value="${esc(v)}" placeholder="0">${units(k)}</div>`;
  const echo = v => { const n = read(v); return !v.trim() ? '숫자를 적고 억이나 만을 눌러요' : n == null ? '이 숫자는 못 읽겠어요. 3억 5000만처럼 적어요' : say(n) + ' 메소'; };

  function chart(L) {
    if (L.length < 2) return ''; const a = Math.min(...L.map(x => x.v)), z = Math.max(...L.map(x => x.v)), t0 = L[0].t, t1 = L[L.length - 1].t, X = x => 8 + (t1 > t0 ? (x.t - t0) / (t1 - t0) : 1) * 324, Y = x => a === z ? 65 : 10 + (z - x.v) / (z - a) * 110, e = L[L.length - 1];
    return `<div class="rd"><h3>적은 값</h3><span id="pxr0">${day(e.t)} ${say(e.v)}</span></div><svg class="ch" id="pxc" viewBox="0 0 340 130" role="img" aria-label="적은 값 ${L.length}번. ${day(t0)} ${say(L[0].v)}에서 ${day(t1)} ${say(e.v)}">${`<path d="M${L.map(x => X(x).toFixed(1) + ' ' + Y(x).toFixed(1)).join('L')}"/>`}${L.map((x, i) => `<circle r="${i === L.length - 1 ? 5 : 3.5}" cx="${X(x).toFixed(1)}" cy="${Y(x).toFixed(1)}" data-t="${day(x.t)} ${say(x.v)}"/>`).join('')}</svg><div class="ax"><span>${day(t0)}</span><span>${day(t0) === day(t1) ? '' : day(t1)}</span></div>`;
  }
  const kv = (a, b) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`;
  const shops = nm => `<div class="pxs"><h3>시세 보러 가기</h3>${[['메소노미', '이름으로 바로 찾아 줘요', 'https://mesonomi.com/search?q=' + encodeURIComponent(nm)], ['아이템프라이스', '옵션별 거래 값. 이름은 복사해서 넣어요', 'https://itemprice.kr/search/'], ['넥슨 메이플 옥션', '진짜 경매장. 200레벨과 넥슨 OTP가 있어야 해요', 'https://auction.maplestory.nexon.com/']].map(([a, b, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer"><b>${a}</b><small>${b}</small></a>`).join('')}<button class="b" data-a="copy" data-v="${esc(nm)}">아이템 이름 복사</button></div>`;
  function body(w, nm) {
    const L = logs(w, nm), k = MESO.look(L);
    return `${w === 'm' ? shops(nm) : '<p class="m">거래할 때 본 값을 적어 두면 비싼지 싼지 알기 쉬워요</p>'}<div class="card">${field('v', '오늘 본 값')}<p class="m pxe" id="pxe" aria-live="polite">${echo('')}</p>${bad ? `<p class="er" role="alert">${bad}</p>` : ''}<button class="go" data-a="pxsave">값 적기</button></div>
${k ? `<div class="card">${k.say ? `<p class="res">${k.say}</p>` : ''}${chart(L)}${kv('마지막 값', say(k.now))}${k.n > 1 ? kv('평균', say(k.avg)) + kv('제일 쌌을 때', `${say(k.lo.v)} <small>${day(k.lo.t)}</small>`) + kv('제일 비쌌을 때', `${say(k.hi.v)} <small>${day(k.hi.t)}</small>`) : ''}${w === 'm' ? kv(`이 값에 팔면 받는 메소`, `${say(MESO.net(k.now, P.fee))} <small>수수료 ${P.fee}%</small>`) : ''}</div>
<div class="card"><h3>지난 기록 ${L.length}번</h3>${L.map((x, i) => [x, i]).reverse().slice(0, 30).map(([x, i]) => `<div class="kv"><span>${day(x.t)}</span><b>${say(x.v)}</b><button class="x" data-a="pxdel" data-v="${i}" aria-label="${day(x.t)} ${say(x.v)} 지우기">지우기</button></div>`).join('')}</div>` : ''}`;
  }
  const open = (w, nm, again) => { at = { w, nm }; bad = ''; redo = again; };
  function sheet(nm) { open('m', nm, () => { const y = $('#sh').scrollTop; draw(); $('#sh').scrollTop = y; }); draw(); $('#sh').scrollTop = 0; }
  const draw = () => GG.sheet(GG.shead(esc(at.nm), '값을 적어 두면 그래프로 보여 줘요') + body(at.w, at.nm) + `${of(at.w, at.nm) ? '<button class="b" data-a="pxout" style="margin:4px 0 16px">이 아이템 빼기</button>' : ''}`, { tall: 1 });

  const need = b => { const e = MESO.even(b, P.fee); return say(e < 1e8 ? e : Math.ceil(e / 1e4) * 1e4); }; // 억이 넘으면 만 단위로 올려요 (버리면 조금 손해라서)
  const calc = () => { const v = read(sell[0]), b = read(sell[1]); if (v == null) return b == null ? '' : `<p class="m">본전이 되려면 <b>${need(b)}</b>에 팔아요</p>`; const g = MESO.net(v, P.fee), d = b == null ? 0 : g - b; return `<p class="res">${say(g)}</p><p class="m">받는 메소. 수수료 ${say(v - g)}</p>${b == null ? '' : `<p class="pxd">${d === 0 ? '딱 본전이에요' : `${say(Math.abs(d))} ${d > 0 ? '남아요' : '손해예요'}`}</p><p class="m">본전이 되려면 ${need(b)}에 팔아요</p>`}`; };
  function view() {
    const L = P.L.filter(x => x.w === 'm').sort((a, b) => (b.log.length ? b.log[b.log.length - 1].t : b.at) - (a.log.length ? a.log[a.log.length - 1].t : a.at));
    return `<div class="card stage"><h1>어떤 아이템이에요?</h1><label class="m" for="px-nm">아이템 이름</label><input class="ip" id="px-nm" data-px="nm" autocomplete="off" maxlength="40" enterkeyhint="done" placeholder="예: 마이스터링">${bad && !at ? `<p class="er" role="alert">${bad}</p>` : ''}<button class="go" data-a="pxadd">시세 보고 적기</button></div>
${L.length ? `<div class="card"><h3>적어 둔 아이템</h3>${L.map(x => { const k = MESO.look(x.log); return `<button class="pxl" data-a="pxsee" data-v="${esc(x.nm)}"><span><b>${esc(x.nm)}</b><small>${k ? `${day(x.log[x.log.length - 1].t)}${k.d == null ? '' : `, 지난번보다 ${pct(k.d)}`}` : '아직 값이 없어요'}</small></span><em>${k ? say(k.now) : '적기'}</em></button>`; }).join('')}</div>` : ''}
<div class="card"><h3>팔면 얼마 받아요?</h3>${field('s0', '파는 값', sell[0])}${field('s1', '산 값 (안 적어도 돼요)', sell[1])}${GG.seg('수수료', 'pxfee', P.fee === 3 ? 1 : 0, [[0, '5%'], [1, '3%']])}<p class="m">MVP 스페셜이거나 프리미엄 PC방이면 3%</p><div id="pxr" aria-live="polite">${calc()}</div></div>
<p class="foot">넥슨이 경매장 값은 앱에 안 알려 줘서 직접 적어요. 메소노미와 아이템프라이스는 넥슨이 만든 곳이 아니에요</p>`;
  }

  document.addEventListener('input', e => { const k = e.target.dataset.px, v = e.target.value; if (k === 'v') $('#pxe').textContent = echo(v); else if (k === 's0' || k === 's1') { sell[+k[1]] = v; $('#pxr').innerHTML = calc(); } });
  document.addEventListener('keydown', e => { const k = e.key === 'Enter' && !e.isComposing && e.target.dataset.px; if (k === 'nm') $('[data-a=pxadd]').click(); else if (k === 'v') $('[data-a=pxsave]').click(); });
  const spot = e => { const s = e.target.closest && e.target.closest('#pxc'); if (!s) return; const r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 340, C = [...s.querySelectorAll('circle')], c = C.reduce((a, b) => Math.abs(b.getAttribute('cx') - x) < Math.abs(a.getAttribute('cx') - x) ? b : a); C.forEach(o => o.classList.toggle('on', o === c)); $('#pxr0').textContent = c.dataset.t; };
  document.addEventListener('pointerdown', spot); document.addEventListener('pointermove', spot);

  function put(w, nm, v, t = Date.now()) { let x = of(w, nm); if (!x) P.L.push(x = { w, nm, log: [], at: t }); x.log.push({ t, v }); if (x.log.length > 200) x.log.shift(); keep(); }
  const act = {
    pxadd() { const nm = (($('#px-nm') || {}).value || '').trim().replace(/\s+/g, ' '); at = null; if (!nm) { bad = '아이템 이름을 적어요'; return; } sheet(nm); return false; },
    pxsee(v) { sheet(v); return false; },
    pxu(v, b) { const e = $('#px-' + b.dataset.k), t = e.value.replace(/\s/g, ''); if (!/\d$/.test(t)) { e.focus(); return false; } e.value = t + v; e.dispatchEvent(new Event('input', { bubbles: true })); e.focus(); return false; },
    pxsave() { const e = $('#px-v'), v = read(e.value); if (v == null) { bad = e.value.trim() ? '값을 못 읽었어요. 3억 5000만처럼 적어요' : '값을 숫자로 적어요'; const was = e.value; redo(); $('#px-v').value = was; $('#pxe').textContent = echo(was); return false; } const { w, nm } = at, first = !of(w, nm); bad = ''; put(w, nm, v); if (first && api.onfirst) api.onfirst(w, nm); redo(); GG.toast(say(v) + ', 적었어요'); return false; },
    pxdel(v) { const x = of(at.w, at.nm), r = redo, o = x.log.splice(+v, 1)[0], show = () => { keep(); if (!$('#ov').hidden && at) r(); }; bad = ''; show(); GG.toast('지웠어요', 0, () => { x.log.splice(+v, 0, o); show(); }); return false; },
    pxout() { const i = P.L.findIndex(x => x.w === at.w && x.nm === at.nm), o = P.L.splice(i, 1)[0]; keep(); GG.close(); GG.toast(`${o.nm}, 뺐어요`, 0, () => { P.L.splice(i, 0, o); keep(); }); },
    pxfee(v) { P.fee = +v ? 3 : 5; keep(); },
  };
  const css = `
.pxi{display:flex;gap:6px;margin:4px 0 6px}.pxi .ip{flex:1;min-width:0;margin:0}.pxu{display:flex;gap:6px}.pxu button{width:48px;border:0;border-radius:var(--rs);background:var(--fill);font-size:17px;font-weight:600}
.pxe{min-height:1.5em;margin:0 0 10px}.pxd{font-size:18px;font-weight:600;margin:10px 0 0}#pxr{margin-top:12px}#pxr .res{margin:0}
.pxl{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;padding:9px 0;border:0;border-bottom:1px solid var(--line);background:none;text-align:left}.pxl:last-child{border:0}.pxl span{margin-right:auto;min-width:0}.pxl b{display:block;font-size:16px;font-weight:600;overflow-wrap:anywhere}.pxl small{display:block;color:var(--mute);font-size:14px}.pxl em{flex:none;font-style:normal;font-weight:600;font-variant-numeric:tabular-nums}
.pxs{margin:6px 0 4px}.pxs h3{font-size:15px}.pxs a{display:block;min-height:56px;padding:8px 24px 8px 0;border-bottom:1px solid var(--line);color:inherit;text-decoration:none;position:relative}.pxs a::after{content:"›";position:absolute;right:4px;top:50%;transform:translateY(-50%);font-size:20px;color:var(--mute)}.pxs a b{display:block;font-size:16px;font-weight:600}.pxs a small{display:block;font-size:14px;color:var(--mute)}.pxs .b{margin-top:12px}
#sh .res+.rd{margin-top:14px}#pxc{display:block;width:100%;height:auto;touch-action:pan-y;border-bottom:1px solid var(--line);cursor:pointer}#pxc path{fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round}#pxc circle{fill:var(--ink);stroke:var(--bg);stroke-width:2}#pxc .on{r:7px}.card>.ax{display:flex;justify-content:space-between;font-size:13px;color:var(--mute);margin:4px 0 8px}
.sh .rd{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.sh .rd span{font-size:14px;color:var(--mute);font-variant-numeric:tabular-nums}.kv small{font-size:13px;font-weight:400;color:var(--mute);white-space:nowrap}`;
  const api = { view, body, field, echo, open, last, put, of, act, css, say, day, onfirst: null, reset() { bad = ''; at = null; } };
  return api;
})();
