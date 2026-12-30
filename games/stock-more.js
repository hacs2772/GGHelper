/* 주식의 두 칸: 시장(장이 열렸나, 쉬는 날, 오늘 움직인 회사) · 계산(물타기, 팔 값, 나눠 사기). 열쇠가 없어도 돼요
   셈은 calc/stock.js, 달력은 calc/market.js. 적은 숫자는 이 폰에만: stockcalc { w 어느 계산, a 물타기, b 팔 값, c 나눠 사기 } */
const SMORE = (() => {
  const { esc, seg, step } = GG, n0 = v => Math.round(v).toLocaleString('ko-KR'), cl = v => v > .04 ? 'up' : v < -.04 ? 'dn' : '', sg = STOCK.pct, kv = (a, b) => `<div class="kv"><span>${a}</span><b>${b}</b></div>`;
  let C, mv = 0, X = null; const reset = () => { const V = GG.load('stockcalc', {}); C = { w: V.w || 0, a: { b: '', n: '', p: '', m: '', nm: '', ...V.a }, b: { b: '', n: '', g: 10, nm: '', ...V.b }, c: { w: '', p: '', k: 3, d: 5, ...V.c } }; }, keep = () => { if (!X || !X.ex) GG.save('stockcalc', C); }; reset(); // 예시에서 적은 것은 저장하지 않아요
  const num = v => +String(v || '').replace(/[^\d.]/g, '') || 0, com = v => { const t = String(v || '').replace(/[^\d.]/g, '').slice(0, 13), [a, b] = t.split('.'); return t ? (a ? (+a).toLocaleString('en-US') : '0') + (b !== undefined ? '.' + b.replace(/\D/g, '').slice(0, 3) : '') : ''; };

  /* ---------- 시장 ---------- */
  const line = (k, l) => { const t = Date.now(), s = MKT.say(k, t); return s ? `<div class="mks"><span>${l}</span><b>${s[0]}</b><p class="m">${s[1]}</p></div>` : ''; };
  const top = () => { const s = MKT.say('kr', Date.now()); return s ? `<button class="mkl" data-a="tab" data-v="mkt"><b>한국 장 ${s[0].replace('이에요', '')}</b><span>${s[1].replace(/^[^.]*\. /, '')}</span></button>` : ''; };
  const row = (x, i) => `<button class="rw" data-a="mkone" data-v="${i}"><b>${esc(x.nm)}</b><span><b class="${cl(x.r * 100)}">${sg(x.r * 100)}</b><p class="m">${mv === 2 ? STOCK.cash(x.w * 1e6) + '원 오감' : n0(x.p) + '원'}</p></span></button>`;
  function market(o) {
    X = o; const M = o.rec && o.rec.mkt, L = M ? [M.hi, M.lo, M.won][mv] : [], R = MKT.rest('kr', Date.now()), all = M ? M.up + M.dn + M.eq : 0, q = v => v / all * 100;
    return `<div class="card mkt">${line('kr', '한국')}${line('us', '미국')}</div>
${M ? `<div class="card"><h3>${o.day || '마지막 날'}</h3><div class="mkb"><b class="up">오름 ${n0(M.up)}</b><i style="--a:${q(M.up)}%;--b:${q(M.up + M.eq)}%"></i><b class="dn">내림 ${n0(M.dn)}</b></div><p class="m">${M.up > M.dn * 1.5 ? '오른 회사가 훨씬 많았어요' : M.dn > M.up * 1.5 ? '내린 회사가 훨씬 많았어요' : '오른 회사와 내린 회사가 비슷했어요'}</p></div>
<div class="card">${seg('', 'mkmv', mv, [[0, '많이 오른'], [1, '많이 내린'], [2, '돈 몰린']], '', '', 1).replace('<span></span>', '')}<div style="padding-top:6px">${L.map(row).join('') || '<p class="m none">그런 회사가 없었어요</p>'}</div><p class="m">너무 작은 회사는 뺐어요. 많이 올랐다고 더 오르는 건 아니에요.</p></div>`
      : o.live && !(o.rec && /ok|err/.test(o.rec.state)) ? '<p class="m none">오늘 움직인 회사를 읽는 중</p>' : ''}
<div class="card"><h3>바로 보기</h3>${[['코스피', 'domestic/index/KOSPI/total'], ['코스닥', 'domestic/index/KOSDAQ/total'], ['나스닥', 'worldstock/index/.IXIC/total'], ['환율', 'marketindex/exchange/FX_USDKRW']].map(([l, u]) => `<a href="https://m.stock.naver.com/${u}" class="rw mka" target="_blank" rel="noopener"><b>${l}</b><span class="m">네이버 증권</span></a>`).join('')}</div>
${R.length ? `<div class="card"><h3>장이 쉬는 날</h3>${R.slice(0, 3).map(day).join('')}<button class="b" data-a="mkoff" style="margin-top:12px">모두 보기</button></div>` : ''}${M || o.live ? '' : `<div class="card"><h3>오늘 많이 오른 회사도 볼 수 있어요</h3><p class="m">열쇠를 넣으면 여기에 나와요. 어떻게 보이는지는 예시로 볼 수 있어요.</p><button class="b" data-a="ex" style="margin-top:12px">예시 보기</button></div>`}`;
  }
  const day = x => `<div class="kv"><span>${MKT.name(x.d)}<small>${x.why}</small></span><b>${x.n === 0 ? '오늘' : x.n === 1 ? '내일' : x.n + '일 뒤'}</b></div>`;
  const offs = () => GG.sheet(GG.shead('장이 쉬는 날', '주말은 뺐어요') + `<div class="card"><h3>한국</h3>${MKT.rest('kr', Date.now()).map(day).join('')}</div><div class="card"><h3>미국</h3>${MKT.rest('us', Date.now()).map(day).join('')}</div><p class="foot">한국은 2027년 공휴일 기준이에요. 거래소가 따로 정하면 바뀔 수 있어요.</p>`, { tall: 1 });

  /* ---------- 계산 ---------- */
  const inp = (k, l, v, u) => `<div><label class="m" for="sc-${k}">${l}</label><div class="sci"><input class="ip" id="sc-${k}" data-sc="${k}" inputmode="decimal" autocomplete="off" maxlength="16" value="${com(v)}" placeholder="0"><i>${u}</i></div></div>`;
  const big = (t, b, m) => `<p class="m">${t}</p><p class="msum">${b}</p>${m ? `<p class="m">${m}</p>` : ''}`;
  function water() {
    const { b, n, p, m } = Object.fromEntries(['b', 'n', 'p', 'm'].map(k => [k, num(C.a[k])])); if (!(b && n && p)) return '<p class="m none">산 값, 몇 주, 지금 값을 적어요</p>'; const bk = STOCK.back(b, p), x = { b, n };
    const y = m ? STOCK.more(x, p, m) : null, T = [10, 5, 3].filter(g => g < bk - .05).map(g => [g, STOCK.need(x, p, p * (1 + g / 100))]).filter(t => t[1]);
    return (y ? big('새 평균 산 값', `${n0(y.b)}원`, y.b < b ? `${n0(b - y.b)}원 내려가요` : y.b > b ? `${n0(y.b - b)}원 올라가요` : '그대로예요') + kv('모두', `${(+y.n).toLocaleString('ko-KR')}주`) + kv('더 드는 돈', `${n0(p * m)}원`) + kv('넣은 돈 모두', `${n0(y.b * y.n)}원`) + (bk > 0 ? kv('본전까지', `${sg(bk)}에서 ${sg(STOCK.back(y.b, p))}`) : '') : bk > 0 ? big('본전까지', sg(bk), '이만큼 올라야 산 값이 돼요') : big('지금', sg(-bk / (1 + bk / 100)), '산 값보다 올라 있어요'))
      + (T.length ? `<h3 class="sch">조금만 올라도 본전이 되려면</h3>${T.map(([g, k]) => `<button class="tdo" data-a="scm" data-v="${k}"><span><b>+${g}%면 본전</b><small>${n0(k * p)}원 더 들어요</small></span><em><b>${n0(k)}주 더</b></em></button>`).join('')}` : '') + (bk > 0 ? '<p class="foot">평균은 내려가도 넣은 돈은 늘어요. 더 내리면 잃는 돈도 더 커져요.</p>' : '');
  }
  function goal(fee) {
    const b = num(C.b.b), n = num(C.b.n); if (!b) return '<p class="m none">산 값을 적어요</p>'; const f = g => STOCK.goal(b, g, fee, C.b.nm), p = f(C.b.g), get = q => STOCK.net({ nm: C.b.nm, b, n, p: q }, fee).won, won = v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${n0(Math.abs(v))}원`;
    return big(`${C.b.g}% 남기려면`, `${n0(p)}원`, `이 값에 팔아요${n ? `. 실제로 ${won(get(p))}` : ''}`) + `<h3 class="sch">다른 값</h3>${[-20, -10, -5, 0, 5, 10, 20, 30, 50].map(g => { const q = f(g); return kv(`<span class="${cl(g)}">${g ? sg(g).replace('.0', '') : '본전'}</span>`, `${n0(q)}원${n ? `<small>${g ? won(get(q)) : '0원'}</small>` : ''}`); }).join('')}<p class="foot">팔 때 세금 ${STOCK.tax(C.b.nm)}%와 수수료 ${fee}%를 뺀 뒤의 퍼센트예요. 해외 주식은 세금이 달라요.</p>`;
  }
  function split() {
    const w = num(C.c.w), p = num(C.c.p); if (!(w && p)) return '<p class="m none">쓸 돈과 한 주 값을 적어요</p>'; let n = 0, sum = 0; const one = w / C.c.k, R = [];
    for (let i = 0; i < C.c.k; i++) { const t = STOCK.tick(p * (1 - C.c.d / 100) ** i), q = Math.max(t, Math.round(p * (1 - C.c.d / 100) ** i / t) * t), k = Math.floor((one * (i + 1) - sum) / q + 1e-9); n += k; sum += k * q; R.push([q, k, n ? sum / n : 0]); }
    if (!n) return '<p class="m none">한 주도 못 사요. 쓸 돈을 늘려요</p>'; const all = Math.floor(w / p);
    return big('다 사면 평균', `${n0(sum / n)}원`, `${n0(n)}주, ${n0(sum)}원. ${n0(w - sum)}원 남아요`) + R.map(([q, k, a], i) => `<div class="kv"><span>${i + 1}번째, ${n0(q)}원에</span><b>${n0(k)}주<small>평균 ${n0(a)}원</small></b></div>`).join('') + `<p class="foot">${C.c.d ? `한 번에 다 사면 ${n0(p)}원에 ${n0(all)}주예요. 값이 안 내려오면 뒤 번은 못 살 수도 있어요.` : '때를 나눠 사면 하루 값에 덜 흔들려요.'}</p>`;
  }
  const out = () => [water, () => goal(X.fee), split][C.w]();
  function calc(o) {
    X = o; const O = o.L.filter(x => x.n > 0), sel = [C.a, C.b, {}][C.w].nm;
    return `<div style="padding-top:12px">${seg('', 'scw', C.w, [[0, '물타기'], [1, '팔 값'], [2, '나눠 사기']], '', '', 1).replace('<span></span>', '')}</div>${O.length && C.w < 2 ? `<div class="mcs">${O.map((x, i) => `<button data-a="scfill" data-v="${o.L.indexOf(x)}" class="${x.nm === sel ? 'on' : ''}">${esc(x.nm)}</button>`).join('')}</div>` : ''}
<div class="scg">${C.w === 0 ? inp('b', '산 값 (평균)', C.a.b, '원') + inp('n', '몇 주', C.a.n, '주') + inp('p', '지금 값', C.a.p, '원') + inp('m', '더 살 주', C.a.m, '주') : C.w === 1 ? inp('b', '산 값', C.b.b, '원') + inp('n', '몇 주', C.b.n, '주') : inp('w', '쓸 돈', C.c.w, '원') + inp('p', '한 주 값', C.c.p, '원')}</div>${C.w === 1 ? step('벌고 싶은 만큼', C.b.g, 'scg', '%') : C.w === 2 ? step('몇 번에', C.c.k, 'sck', '번') + step('살 때마다 더 싸게', C.c.d, 'scd', '%') : ''}
<div class="card" id="sco" aria-live="polite" style="margin-top:10px">${out()}</div>`;
  }
  document.addEventListener('input', e => { const k = e.target.dataset.sc, i = e.target; if (!k) return; const end = i.selectionStart === i.value.length, v = com(i.value); if (v !== i.value && !/\.$/.test(v)) { const back = i.value.length - i.selectionStart; i.value = v; const at = end ? v.length : Math.max(0, v.length - back); i.setSelectionRange(at, at); } [C.a, C.b, C.c][C.w][k] = v.replace(/,/g, ''); if (/[bn]/.test(k) && C.w < 2) { [C.a, C.b][C.w].nm = ''; document.querySelectorAll('.mcs .on').forEach(x => x.classList.remove('on')); } keep(); const o = document.getElementById('sco'); if (o) o.innerHTML = out(); });
  const bump = (v, k) => { if (k === 'scg') C.b.g = GG.lim(C.b.g + +v * (C.b.g + +v > 20 ? 5 : 1), 1, 300); else if (k === 'sck') C.c.k = GG.lim(C.c.k + +v, 2, 10); else if (k === 'scd') C.c.d = GG.lim(C.c.d + +v, 0, 20); keep(); };
  const act = {
    mkmv(v) { mv = +v; }, mkoff() { offs(); return false; }, scw(v) { C.w = +v; keep(); }, scm(v) { C.a.m = v; keep(); scrollTo(0, 0); },
    scfill(v) { const x = X.L[v], s = String; if (C.w) Object.assign(C.b, { nm: x.nm, b: s(Math.round(x.b)), n: s(x.n) }); else Object.assign(C.a, { nm: x.nm, b: s(Math.round(x.b)), n: s(x.n), p: s(x.p) }); keep(); },
  };
  const note = () => { if (!GG.load('recent', []).includes('stock')) return ''; const s = MKT.state('kr', Date.now()); if (!s) return ''; return s.open ? '장이 열려 있어요' : MKT.when(s.at, Date.now()).replace(/ (.요일 )?(아침|낮) /, ' ') + '에 열어요'; };
  const css = `
.mkl{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0 12px;width:calc(100% + 32px);margin:0 -16px;min-height:46px;padding:6px 16px;border:0;border-bottom:1px solid var(--line);background:var(--soft);text-align:left;font-size:15px}.mkl span{color:var(--mute);font-size:14px}
.mks{display:grid;grid-template-columns:3em minmax(0,1fr);gap:0 10px;padding:13px 0;border-bottom:1px solid var(--line);align-items:baseline}.mks:last-child{border:0}.mks>span{color:var(--mute);font-size:15px}.mks b{font-size:22px;letter-spacing:-.03em}.mks p{grid-column:2;margin:0}
.mkb{display:grid;grid-template-columns:auto minmax(20px,1fr) auto;gap:12px;align-items:center;padding:8px 0 4px;font-size:16px;font-variant-numeric:tabular-nums}.mkb i{height:12px;background:linear-gradient(90deg,var(--up) var(--a),var(--fill2) var(--a) var(--b),var(--dn) var(--b))}
.mka{color:inherit;text-decoration:none}.kv small{display:block;font-size:14px;font-weight:400;color:var(--mute);letter-spacing:0}
.scg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 10px;padding-top:16px}.sci{position:relative}.sci .ip{padding-right:34px;margin-bottom:10px}.sci i{position:absolute;right:13px;top:19px;font-style:normal;color:var(--mute);font-size:15px;pointer-events:none}.sch{margin:20px 0 4px}`;
  return { market, calc, reset, act, bump, css, note, top, pick: i => { const M = X && X.rec && X.rec.mkt; return M && [M.hi, M.lo, M.won][mv][i]; } };
})();
