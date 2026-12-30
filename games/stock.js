/* 주식: 산 것은 직접 적고, 수익률은 앱이 세요. 값은 하루 한 번 서버(server/stock.mjs)가 읽어 줘요.
   추천 = 조건에 맞는 회사 + 이유 + 예전에 맞은 비율. 회사를 누르면 전망(흐름, 좋은 점, 조심할 점) · 실적 · 기사가 나와요. 사고파는 기능은 없어요. 몇 주를 샀는지는 이 폰에만 있고 서버로 안 보내요
   서버나 열쇠가 없으면 지금 값을 손으로 적어요. 예시는 회사도 값도 지어낸 거라 늘 "예시"라고 적어요 */
{
const $ = GG.$, esc = GG.esc, n0 = v => Math.round(v).toLocaleString('ko-KR'), n3 = v => (+v).toLocaleString('ko-KR', { maximumFractionDigits: 3 }), sg = STOCK.pct, cl = v => v > .04 ? 'up' : v < -.04 ? 'dn' : '';
const FROM = '값: 금융위원회 주식시세정보 (공공데이터포털)', dayT = d => /^\d{8}$/.test(d || '') ? `${+d.slice(4, 6)}월 ${+d.slice(6)}일 끝난 값` : '';
// x = { c 종목번호(직접 적은 것은 빈칸), nm, b 산 값, n 몇 주(0이면 보고만), u · d 알람 %, at 지켜보기 시작한 값, p 지금 값, h 석 달 값, ad 쪼개기를 어디까지 맞췄는지 }
let s = Object.assign({ tab: 'my', rule: 0, hide: false, L: [], day: '', bell: 0, fee: .015 }, GG.load('stock', {})); if (!Array.isArray(s.L)) s.L = [];
let pk = null, on = null, ex = null, sel = -1, nw = null, rec = null, err = '', asked = 0, perm = '', timer = 0, sync = 0, sure = false;
const live = () => !!(on && on.stock), L = () => ex ? ex.L : s.L, keep = () => { if (!ex) GG.save('stock', s); }, here = () => GG.now() && GG.now().id === 'stock', redraw = () => { if (here()) GG.draw(); };
const own = x => x.n > 0, ref = x => own(x) ? x.b : x.at, rt = x => ref(x) ? (x.p / ref(x) - 1) * 100 : 0, won = w => { const v = Math.round(w); return `${v > 0 ? '+' : v < 0 ? '−' : ''}${n0(Math.abs(v))}원`; }, shy = () => (ex || s).hide, dw = v => shy() ? '' : won(v);
const hi = x => x.u ? ref(x) * (1 + x.u / 100) : 0, lo = x => x.d ? ref(x) * (1 - x.d / 100) : 0, left = A => { const r = A.map(x => STOCK.net(x, s.fee)).reduce((a, x) => ({ cost: a.cost + x.cost, won: a.won + x.won }), { cost: 0, won: 0 }); return { ...r, pc: r.cost ? r.won / r.cost * 100 : 0 }; }, kept = A => { const r = left(A), t = shy() ? sg(r.pc) : `${won(r.won)} (${sg(r.pc)})`; return `<b class="${cl(r.pc)}">${t}</b>`; },
  sold = () => { const o = ex || s; if (!Array.isArray(o.sold)) o.sold = []; return o.sold; }, dayOf = t => { const d = new Date(t), y = d.getFullYear(); return `${y === new Date().getFullYear() ? '' : y + '년 '}${d.getMonth() + 1}월 ${d.getDate()}일`; },
  same = z => L().find(x => own(x) && (z.c ? x.c === z.c : !x.c && x.nm.replace(/\s/g, '') === (z.nm || '').replace(/\s/g, ''))), near = x => STOCK.ring({ hi: hi(x), lo: lo(x) }, x.p);

/* ---------- 값 받아 오기 ---------- */
async function pull(force) {
  if (ex || !live() || !force && Date.now() - asked < 6e5) return; const C = s.L.filter(x => x.c); if (!C.length) return; asked = Date.now();
  try {
    const r = await GG.ask('stock/my?c=' + C.map(x => x.c).join(',')); err = r.why || ''; const M = new Map(r.list.map(x => [x.c, x])); s.day = r.day || s.day; let said = '';
    for (const x of C) {
      const y = M.get(x.c); if (!y) continue; x.nm = y.nm; x.p = y.p; x.r = y.r; x.h = y.h;
      // 산 뒤에 주식을 쪼개거나 합쳤으면 산 값과 몇 주인지도 똑같이
      for (const [d, f] of y.ev) if (x.ad && d > x.ad) { x.b *= f; x.at *= f; if (x.n) x.n = Math.round(x.n / f * 1000) / 1000; said = y.nm; } x.ad = r.day;
    }
    if (said) GG.toast(`${GG.J(said, '이', '가')} 주식을 쪼개거나 합쳐서 산 값을 맞췄어요`, 5000); keep(); redraw(); if (Date.now() - s.bell > 864e5) send();
  } catch (e) { err = 'net'; asked = 0; redraw(); }
}
async function pullRec() { clearTimeout(timer); if (ex || !live() || !/rec|mkt/.test(s.tab) || !here()) return; try { rec = await GG.ask('stock/rec'); s.day = rec.day || s.day; } catch (e) { rec = rec || { state: 'err', why: 'net' }; } redraw(); if (rec.state !== 'ok') timer = setTimeout(pullRec, rec.state === 'read' ? 3000 : 3e4); }

/* ---------- 알람: 폰의 알람 주소와 걸어 둔 값만 서버로 보내요 ---------- */
const can = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const b64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const subOf = async () => { const r = await navigator.serviceWorker.getRegistration(); return r ? r.pushManager.getSubscription() : null; };
// 서버를 새로 깔면 알람 열쇠가 바뀌어서, 옛 열쇠로 받던 폰은 조용히 안 울려요. 다르면 새 열쇠로 다시 이어요
async function join1() {
  const r = await Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(no, 8000))]), key = b64(on.push); let u = await r.pushManager.getSubscription(), k = u && u.options && u.options.applicationServerKey;
  if (k && String(new Uint8Array(k)) !== String(key)) { await u.unsubscribe(); u = null; s.bell = 0; } if (!u) await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
}
async function check() {
  perm = !can() ? 'no' : Notification.permission; if (perm === 'granted') { try { perm = await subOf() ? 'on' : 'default'; } catch (e) { perm = 'no'; } }
  if (perm === 'on' && sure && on.push) { try { await join1(); if (!s.bell) await send(true); } catch (e) { perm = await subOf().catch(() => null) ? 'on' : 'default'; } } if (s.tab === 'bell') redraw();
}
async function turnOn() {
  try {
    if (await Notification.requestPermission() !== 'granted') { await check(); return; }
    await join1(); await send(true); await check(); GG.toast('알람을 켰어요');
  } catch (e) { GG.toast('알람을 못 켰어요. 조금 뒤에 다시 눌러 주세요'); check(); }
}
async function send(now) {
  clearTimeout(sync); if (!now) { sync = setTimeout(() => send(true), 1500); return; } if (ex || !live() || !can()) return;
  try { const u = await subOf(); if (!u) return; const list = s.L.filter(x => x.c && (x.u || x.d)).map(x => ({ c: x.c, hi: Math.round(hi(x)), lo: Math.round(lo(x)), u: x.u, d: x.d })); const r = await GG.ask('stock/bell', { sub: u.toJSON(), list }); if (r.ok) { s.bell = Date.now(); keep(); } } catch (e) { }
}

/* ---------- 조각 ---------- */
const plan = x => { const p = x.h, b = own(x) ? x.b : 0, all = b ? [...p, b] : p, a = Math.min(...all), z = Math.max(...all), m = p.length - 1; return { p, b, m, X: i => 4 + i / m * 332, Y: v => 10 + (z - v) / (z - a || 1) * 130 }; };
const chart = x => {
  if (!x.h || x.h.length < 5) return ''; const { p, b, m, X, Y } = plan(x), y = Y(b);
  return `<div class="rd"><h3>석 달 동안 값</h3><span id="cr">${n0(p[m])}원</span></div><svg class="ch" id="ch" viewBox="0 0 340 150" role="img" aria-label="석 달 동안의 값 그래프">${b ? `<line x1="0" x2="340" y1="${y}" y2="${y}" class="rf"/><text x="2" y="${y > 26 ? y - 6 : y + 16}">산 값 ${n0(b)}원</text>` : ''}<path d="M${p.map((v, i) => X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L')}"/><line id="cx" y1="0" y2="150" class="cx" hidden/><circle id="cd" r="4.5" cx="${X(m)}" cy="${Y(p[m])}"/></svg>`;
};
const stp = (l, v, k, m) => GG.step(l, v ? m + v : '끔', k, v ? '%' : '').replace(/data-a="bump"/g, 'data-a="al"');

/* ---------- 전망과 기사: 회사를 누르면 그때 읽어요. 10분 동안은 읽어 둔 것을 써요 ---------- */
// 그래프의 날짜: 서버가 준 거래한 날. 예시는 주말만 빼고 거꾸로 세요
const dates = (x, n) => { if (!ex) { const o = (info.get(x.c) || {}).one, D = o && o.days || []; return D.length === n ? D.map(d => `${+d.slice(4, 6)}월 ${+d.slice(6)}일`) : null; } const D = [], t = new Date(); while (D.length < n) { t.setDate(t.getDate() - 1); if (t.getDay() % 6) D.unshift(`${t.getMonth() + 1}월 ${t.getDate()}일`); } return D; };
const info = new Map(), at = () => pk || L()[sel], codeOk = c => /^\d[0-9A-Z]{5}$/.test(c || '');
async function learn(c) {
  if (ex || !live() || !c) return; let I = info.get(c); if (I && Date.now() - I.at < 6e5) return; info.set(c, I = { at: Date.now() }); const show = () => { const x = at(); if (!ex && x && x.c === c && $('#ol') && !$('#ov').hidden) fill(x); }; // 창을 닫았거나 예시로 바꾼 뒤에 온 답은 적어만 둬요
  GG.ask('stock/one?c=' + c).then(r => { I.one = r; if (r.state !== 'ok') I.at = 0; show(); }, () => { I.one = { state: 'err', why: 'net' }; I.at = 0; show(); });
  GG.ask('stock/money?c=' + c).then(r => { I.money = r; if (r.state !== 'ok') I.at = 0; show(); }, () => { I.money = { state: 'err', why: 'net' }; I.at = 0; show(); });
  if (on.news) GG.ask('stock/news?c=' + c).then(r => { I.news = r; if (r.state !== 'ok') I.at = 0; show(); }, () => { I.news = { state: 'err' }; I.at = 0; show(); });
}
const pts = (k, n, A) => A.length ? `<h4 class="${k}">${n}</h4><ul>${A.map(a => `<li>${a}</li>`).join('')}</ul>` : '';
function results(x) {
  const h = '<h3>회사 실적</h3>', no = t => h + `<p class="m">${t}</p>`, m = ex ? ex.money(x.c) : (info.get(x.c) || {}).money; if (!ex && (!live() || !x.c)) return ''; if (!m) return no('읽는 중');
  if (m.state !== 'ok') return no(m.why === 'key' ? '실적은 활용신청을 두 개 더 하면 나와요. 열쇠는 그대로 쓰고, 방법은 docs/keys.md에 있어요' : '지금은 실적을 못 읽었어요. 닫았다가 다시 눌러 주세요'); if (!m.y.length) return no('이 회사는 실적 자료가 없어요');
  const Y = m.y.slice(-3), e = STOCK.earn(m.y, x.nm), c = v => v === null ? '<td>없음</td>' : `<td${v < 0 ? ' class="dn"' : ''}>${STOCK.cash(v)}</td>`, tr = (l, k) => Y.some(y => y[k]) ? `<tr><th scope="row">${l}</th>${Y.map(y => c(y[k])).join('')}</tr>` : '';
  return `${h}<table class="mt"><thead><tr><td></td>${Y.map(y => `<th scope="col">${y.y}년</th>`).join('')}</tr></thead><tbody>${tr('판 돈<small>매출</small>', 's')}${tr('남긴 돈<small>영업이익</small>', 'o')}${tr('다 빼고 남은 돈<small>순이익</small>', 'n')}</tbody></table>${pts('gd', '좋은 점', e.good)}${pts('bd', '조심할 점', e.bad)}<p class="foot">한 해에 한 번 나오는 실적이에요.${m.all ? ' 자회사까지 더했어요.' : ''} 값: 금융위원회 기업 재무정보</p>`;
}
const ago = t => { const m = Math.max(0, (Date.now() - t) / 6e4), d = new Date(t); return m < 60 ? `${Math.max(1, Math.floor(m))}분 전` : m < 1440 ? `${Math.floor(m / 60)}시간 전` : m < 10080 ? `${Math.floor(m / 1440)}일 전` : `${d.getMonth() + 1}월 ${d.getDate()}일`; };
function outlook(x) {
  const h = '<h3>전망</h3>', no = t => h + `<p class="m">${t}</p>`, o = ex ? ex.one(x.c) : (info.get(x.c) || {}).one;
  if (!ex && !live()) return no('시세가 연결되면 나와요'); if (!x.c) return no('직접 적은 주식이라 지난 값을 몰라요. 위의 "시세에 잇기"를 누르면 나와요'); if (!o) return no('읽는 중');
  if (o.state !== 'ok') return no(o.why === 'none' ? '지금은 값이 안 나오는 주식이에요' : WHY[o.why] && o.why !== 'net' ? WHY[o.why] : '지금 서버에 닿지 않아요. 닫았다가 다시 눌러 주세요'); if (!o.see) return no('나온 지 얼마 안 된 주식이라 아직 몰라요');
  const [l, t] = STOCK.FLOW[o.see.f], w = o.past, P = v => Math.round(v * 100), S = v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}%`;
  return `${h}<p class="fl">${l}</p><p class="m">${t}</p>${pts('gd', '좋은 점', o.see.good)}${pts('bd', '조심할 점', o.see.bad.length ? o.see.bad : ['지난 값에서는 눈에 띄는 것이 없어요. 기사도 같이 봐요'])}${w && w.n ? `<h4>예전에 이런 흐름이던 회사는 한 달 뒤</h4><div class="hit"><div class="br"><span>오른 비율</span><i style="--w:${P(w.up)}%"></i><b>${P(w.up)}%</b></div><div class="br"><span>아무거나</span><i class="g" style="--w:${P(w.base.up)}%"></i><b>${P(w.base.up)}%</b></div></div><p class="vd">${STOCK.outlook(w, w.base)}</p><p class="m">열 번 중 여덟 번은 ${S(w.lo)}에서 ${S(w.hi)} 사이였어요</p>` : ''}<p class="foot">지난 값만 보고 센 거예요. 사거나 팔라는 뜻이 아니에요.</p>`;
}
function papers(x) {
  const N = ex ? { state: 'ok', list: ex.news(x.nm) } : (info.get(x.c) || {}).news, q = encodeURIComponent(x.nm + ' 주식'), more = codeOk(x.c) ? `https://m.stock.naver.com/domestic/stock/${x.c}/news` : `https://m.search.naver.com/search.naver?where=m_news&query=${q}`, ask = !ex && live() && on.news && x.c;
  const row = a => { const b = `<b>${esc(a.t)}</b><p class="m">${esc(a.s)}, ${ago(a.at)}</p>`; return ex ? `<button class="rw nw" data-a="paper"><div>${b}</div></button>` : `<a class="rw nw" href="${esc(a.u)}" target="_blank" rel="noopener noreferrer"><div>${b}</div></a>`; };
  const body = !N ? ask ? '<p class="m">읽는 중</p>' : '' : N.state !== 'ok' ? '<p class="m">기사 제목을 못 읽었어요. 아래 버튼으로 볼 수 있어요</p>' : N.list.length ? N.list.map(row).join('') : '<p class="m">최근 한 달 기사를 못 찾았어요</p>';
  return `<h3>기사</h3>${body}${ex ? '' : `<a class="b" href="${more}" target="_blank" rel="noopener noreferrer">네이버에서 기사 ${N && N.list && N.list.length ? '더 ' : ''}보기</a>`}`;
}
function fill(x) {
  const I = ex ? { one: ex.one(x.c) } : info.get(x.c) || {}; if (I.one && I.one.state === 'ok') { x.h = I.one.h; x.p = I.one.p; if (pk) x.r = I.one.r; }
  $('#ol').innerHTML = outlook(x); $('#mn').innerHTML = results(x); $('#np').innerHTML = papers(x); $('#gr').innerHTML = chart(x); const e = $('#pp'); if (e) e.innerHTML = price(x);
  const c = $('#ch'); if (c) { const { p, m, X, Y } = plan(x), D = dates(x, m + 1); c.onpointermove = c.onpointerdown = e => { const r = c.getBoundingClientRect(), i = GG.lim(Math.round((e.clientX - r.left) / r.width * m), 0, m), l = $('#cx'), d = $('#cd'); l.removeAttribute('hidden'); l.setAttribute('x1', X(i)); l.setAttribute('x2', X(i)); d.setAttribute('cx', X(i)); d.setAttribute('cy', Y(p[i])); $('#cr').textContent = `${D ? D[i] : i === m ? '마지막 날' : ''} ${n0(p[i])}원`; }; }
}
const price = x => `${n0(x.p)}원 ${x.r == null ? '' : `<small>하루 전보다 <span class="${cl(x.r * 100)}">${sg(x.r * 100)}</span></small>`}`;
function detail() {
  const x = at(), v = rt(x), mine = !pk, bell = mine && (ex || x.c) ? `<div class="al"><h3>알람</h3>${stp('이만큼 오르면', x.u, 'u', '+')}<p class="m">${x.u ? n0(hi(x)) + '원부터 알려 줘요' : '안 울려요'}</p>${stp('이만큼 내리면', x.d, 'd', '−')}<p class="m">${x.d ? n0(lo(x)) + '원부터 알려 줘요' : '안 울려요'}</p></div>` : '', first = s.tab === 'bell';
  const now = !mine || x.c || ex ? '' : `<label class="m" for="sp">지금 값 (한 주에 얼마)</label><div class="two ed"><input class="ip" id="sp" inputmode="numeric" value="${x.p}"><button class="b" data-a="now">고치기</button></div>${live() ? '<button class="b" data-a="link" style="margin-top:8px">시세에 잇기</button><p class="foot">회사를 찾아 이으면 값이 저절로 바뀌고 전망, 실적, 기사도 나와요</p>' : ''}`;
  const has = !mine && L().some(y => y.c === x.c), more = mine && own(x) ? '<div class="two"><button class="b" data-a="plus">더 샀어요</button><button class="b" data-a="sell">팔았어요</button></div>' : '', foot = mine ? `<button class="b" data-a="del">지우기</button><button class="b" data-a="edit">${own(x) ? '산 값 고치기' : '샀어요'}</button>` : `<button class="b" data-a="watch" data-v="${esc(x.c)}" ${has ? 'disabled' : ''}>${has ? '내 목록에 있어요' : '지켜보기'}</button><button class="b" data-a="buy">샀어요</button>`;
  GG.sheet(GG.shead(esc(x.nm), mine ? own(x) ? `${n3(x.n)}주, 산 값 ${n0(x.b)}원` : '아직 안 산 것. 값만 보고 있어요' : ex ? '예시예요. 지어낸 회사예요' : '') + (mine ? `<p class="res ${cl(v)}">${sg(v)} <small>${own(x) ? dw((x.p - x.b) * x.n) : '지켜본 뒤로'}</small></p>` : `<p class="res" id="pp">${price(x)}</p>`) + (mine && own(x) ? `<p class="nt2">지금 다 팔면 실제로 ${kept([x])}</p>` : '') + `<div id="gr"></div>${now}${first ? bell : ''}<div class="ol" id="ol"></div><div class="ol" id="mn"></div><div class="ol" id="np"></div>${first ? '' : bell}<div style="margin:14px 0">${more}<div class="two" style="margin-top:8px">${foot}</div></div>`, { tall: true });
  fill(x); learn(x.c);
}
const peek = x => { nw = null; fq++; pk = x; detail(); $('#ol').closest('.sh').scrollTop = 0; };
const pickL = F => F.map(x => `<button class="rw" data-a="co" data-v="${x.c}"><b>${esc(x.nm)}</b><span class="m">${n0(x.p)}원</span></button>`).join('');
let found = [], fq = 0; const byHand = q => q && !nw.peek && nw.link == null ? `<button class="rw" data-a="hand"><b>"${esc(q)}" 직접 적기</b><span class="m">지금 값도 손으로</span></button>` : '';
async function look() {
  if (!nw || nw.q == null || !$('#sl')) return; // 치다가 창을 닫았어요
  const q = nw.q.trim(), my = ++fq, e = $('#sl'); if (ex) { found = ex.co.filter(x => !q || x.nm.includes(q)).slice(0, 5); e.innerHTML = pickL(found); return; } if (!q) { e.innerHTML = '<p class="m none">국내 주식을 이름이나 번호로 찾아요</p>'; return; }
  try { const r = await GG.ask('stock/find?q=' + encodeURIComponent(q)); if (my !== fq || !$('#sl')) return; found = r.list || []; s.day = r.day || s.day; e.innerHTML = (pickL(found) + byHand(q)) || '<p class="m none">그런 회사가 없어요</p>'; } catch (x) { if (my === fq && $('#sl')) e.innerHTML = '<p class="m none">지금은 못 찾아요</p>' + byHand(q); }
}
function form() {
  const pick = !nw.nm && (ex || live()), t = nw.at >= 0 ? own(L()[nw.at]) ? '산 값 고치기' : '샀어요' : nw.nm && same(nw) ? '더 샀어요' : '산 주식 적기', had = nw.nm && nw.at < 0 && same(nw), f = (l, id, v, m) => `<label class="m" for="${id}">${l}</label><input class="ip" id="${id}" inputmode="${m || 'numeric'}" value="${v}" autocomplete="off">`;
  GG.sheet(GG.shead(nw.peek ? '회사 찾기' : nw.link != null ? '시세에 잇기' : t, pick ? nw.peek ? '이름을 누르면 전망, 실적, 기사가 나와요' : '회사를 골라요' : '') + (pick ? `<input class="ip" id="sq" value="${esc(nw.q || '')}" placeholder="회사 이름" aria-label="회사 이름" autocomplete="off" enterkeyhint="search"><div id="sl"></div>` : `${nw.c || nw.fix ? `<p class="res" style="margin-bottom:12px">${esc(nw.nm)} <small>${nw.p ? n0(nw.p) + '원' : ''}</small></p>${had ? `<p class="m" style="margin-bottom:12px">벌써 ${n3(had.n)}주 있어요. 새로 산 것만 적으면 합쳐 줘요</p>` : ''}` : `<label class="m" for="sm">이름</label><input class="ip" id="sm" maxlength="20" value="${esc(nw.nm || '')}" autocomplete="off">`}${f(had ? '이번에 산 값 (한 주에 얼마)' : '산 값 (한 주에 얼마)', 'sb', nw.b || '')}${f(had ? '이번에 산 몇 주' : '몇 주', 'sn', nw.n || '', 'decimal')}${nw.c ? '' : f('지금 값 (한 주에 얼마)', 'sp', nw.p || '')}${had ? '<p class="m" id="mx" aria-live="polite"></p>' : ''}<button class="go" data-a="put" style="margin:6px 0 14px">저장</button>`), { top: true });
  if (had) for (const k of ['#sb', '#sn']) $(k).oninput = () => { const b = val('sb'), n = val('sn'), m = b > 0 && n > 0 && STOCK.more(had, b, n); $('#mx').textContent = m ? `합치면 ${n3(m.n)}주, 평균 산 값 ${n0(m.b)}원` : ''; };
  const i = $('#sq'); if (i) { nw.q = nw.q || ''; i.oninput = () => { nw.q = i.value; clearTimeout(i.t); i.t = setTimeout(look, ex ? 0 : 220); }; look(); if (!ex) i.focus(); }
}
const val = id => { const e = $('#' + id); return e ? +e.value.replace(/[^\d.]/g, '') || 0 : 0; };
const WHY = { key: '값을 읽는 열쇠가 틀렸거나 끝났어요. PC에서 keys.bat을 열어 다시 넣어 주세요', busy: '값을 주는 곳이 바빠요. 잠시 뒤에 저절로 다시 해요', net: '지금 서버에 닿지 않아요. 저장해 둔 값을 보여 줘요', wait: '값을 모으기 시작했어요. 잠시 뒤에 나와요' };
const off = t => `<div class="card stage"><h1>${t}</h1><p class="m">PC에서 keys.bat을 열고 1번에 열쇠(무료)를 넣으면 켜져요. 그동안 예시로 볼 수 있어요.</p><button class="go" data-a="ex">예시 보기</button></div>`;

/* 팔았어요: 판 값과 몇 주 → 세금과 수수료를 뺀 실제로 번 돈. 남은 것이 없으면 목록에서 빠지고 "판 주식"에 남아요 */
const sale = (x, p, n) => { const r = STOCK.net({ nm: x.nm, b: x.b, n, p }, s.fee); return { won: Math.round(r.won), pc: r.won / r.cost * 100 }; };
function sell() {
  const x = L()[sel], f = (l, id, v, m) => `<label class="m" for="${id}">${l}</label><input class="ip" id="${id}" inputmode="${m}" value="${v}" autocomplete="off">`;
  GG.sheet(GG.shead('팔았어요', `${esc(x.nm)}, ${n3(x.n)}주 있어요`) + f('판 값 (한 주에 얼마)', 'sb', x.p, 'numeric') + f('판 몇 주', 'sn', x.n, 'decimal') + '<p class="m" id="mx" aria-live="polite"></p><button class="go" data-a="sellok" style="margin:6px 0 14px">저장</button>', { top: true });
  const see = () => { const p = val('sb'), n = val('sn'), r = p > 0 && n > 0 && n <= x.n && sale(x, p, n); $('#mx').innerHTML = r ? `실제로 <b class="${cl(r.pc)}">${won(r.won)} (${sg(r.pc)})</b>` : n > x.n ? `${n3(x.n)}주보다 많이 팔 수는 없어요` : ''; }; $('#sb').oninput = $('#sn').oninput = see; see();
}
// 손으로 적어 둔 주식을 진짜 시세에 이어요. 벌써 있는 회사면 한 줄로 합쳐요
function join(y) {
  const A = L(), was = [...A], z = A[nw.link], old = { ...z }, o = A.find(x => x !== z && x.c === y.c), oo = o && { ...o };
  if (o && own(o)) { if (own(z)) Object.assign(o, STOCK.more(o, z.b, z.n), { p: y.p }); A.splice(A.indexOf(z), 1); } else { if (o) A.splice(A.indexOf(o), 1); Object.assign(z, { c: y.c, nm: y.nm, p: y.p, r: y.r, ad: s.day }); }
  GG.close(); GG.toast(`${y.nm}, 시세에 이었어요`, 0, () => { delete z.h; Object.assign(z, old); if (o) Object.assign(o, oo); A.splice(0, A.length, ...was); send(); }); pull(true); send();
}
let every = false;
function gone() {
  const S = sold(); if (!S.length) return ''; const sum = S.reduce((a, x) => a + x.won, 0), B = every ? S : S.slice(0, 3);
  return `<div class="card"><h3>판 주식</h3>${shy() ? '' : `<p class="nt2" style="margin:4px 0 6px">판 것을 다 더하면 <b class="${sum > 0 ? 'up' : sum < 0 ? 'dn' : ''}">${won(sum)}</b></p>`}${B.map((x, i) => `<button class="rw st" data-a="old" data-v="${i}"><div><b>${esc(x.nm)}</b><p class="m">${dayOf(x.at)}, ${n3(x.n)}주</p></div><span><b class="${cl(x.pc)}">${sg(x.pc)}</b><p class="m">${dw(x.won)}</p></span></button>`).join('')}${S.length > 3 ? `<button class="b" data-a="every">${every ? '접기' : `${S.length}개 모두 보기`}</button>` : ''}</div>`;
}

/* ---------- 화면 셋 ---------- */
function my() {
  const A = L(), O = A.filter(own), cost = O.reduce((a, x) => a + x.b * x.n, 0), now = O.reduce((a, x) => a + x.p * x.n, 0), r = cost ? (now / cost - 1) * 100 : 0;
  if (!A.length) return `${SMORE.top()}<div class="phl" ${GG.pic('stock.jpg')}></div><div class="card stage"><h1>산 주식을 적어요</h1><p class="m">산 값과 몇 주인지 적으면 수익률이 나와요. 이 폰에만 저장돼요.</p><button class="go" data-a="add">산 주식 적기</button><button class="b" data-a="ex" style="margin-top:8px">예시 보기</button></div>${gone()}`;
  const row = x => { const v = rt(x), i = A.indexOf(x); return `<button class="rw st" data-a="see" data-v="${i}"><div><b>${esc(x.nm)}</b><p class="m">${own(x) ? n3(x.n) + '주, ' : ''}지금 ${n0(x.p)}원</p></div><span><b class="${cl(v)}">${sg(v)}</b><p class="m">${own(x) ? dw((x.p - x.b) * x.n) : '지켜본 뒤로'}</p></span></button>`; }, W = A.filter(x => !own(x));
  return `${ex ? '' : SMORE.top()}${O.length ? `<div class="card hero"><h3>내 수익률</h3><div class="big ${cl(r)}"${sg(r).length > 7 ? ` style="font-size:${Math.floor(135 / sg(r).length)}vw"` : ''}>${sg(r).replace('%', '')}<small>%</small></div><div class="hr"><p class="m">${shy() ? '금액은 가렸어요' : `${won(now - cost)}<br>넣은 돈 ${n0(cost)}원`}</p><button class="nv" data-a="hide">${shy() ? '금액 보기' : '금액 가리기'}</button></div><p class="nt2">지금 다 팔면 실제로 ${kept(O)}</p></div><div class="card"><h3>산 주식</h3>${O.map(row).join('')}</div>` : ''}${W.length ? `<div class="card"><h3>보고만 있는 주식</h3>${W.map(row).join('')}</div>` : ''}${gone()}<button class="go" data-a="add">산 주식 적기</button>${O.length ? `<p class="foot">실제로 남는 돈은 팔 때 세금 ${STOCK.TAX}%(2026년 기준)와 사고팔 때 수수료 ${s.fee}%를 뺀 거예요. 해외 주식은 세금이 달라요.</p><button class="b" data-a="fee">수수료 고치기</button>` : ''}`;
}
function recs() {
  const D = ex ? ex.rec : rec; if (!ex && !live()) return off('추천은 준비 중이에요'); if (!D) return '<p class="m none">읽는 중</p>';
  if (D.state === 'err') return `<div class="card stage"><h1>추천을 못 읽었어요</h1><p class="m">${WHY[D.why] || WHY.net}</p></div>`;
  if (D.state === 'read') return `<div class="card stage"><h1>지난 값을 모으는 중</h1><p class="m">두 해 가까운 값을 처음 한 번만 모아요. 10분쯤 걸리고, 앱을 꺼도 PC가 계속 모아요.</p>${D.of ? `<div class="bar"><span>모은 날</span><i style="--w:${D.got / D.of * 100}%"></i><b>${D.got}일</b></div>` : ''}</div>`;
  const R = D.rules[s.rule] || D.rules[0], P = v => Math.round(v * 100), h = P(R.up), g = P(D.base.up);
  return `<button class="b" data-a="seek">회사 이름으로 찾기</button>${GG.tabs('rule', s.rule, D.rules.map((x, i) => [i, x.l]))}<div class="card"><p>${R.h}</p>${R.n ? `<div class="hit"><div class="br"><span>이 조건</span><i style="--w:${h}%"></i><b>${h}%</b></div><div class="br"><span>아무거나</span><i class="g" style="--w:${g}%"></i><b>${g}%</b></div></div>` : ''}<p class="vd">${STOCK.verdict(R, D.base)}</p>${R.n ? `<p class="m">예전에 이 조건으로 골랐을 때 한 달 뒤에 오른 비율이에요. ${n0(R.n)}번 중 ${n0(R.hit)}번. 한 달 뒤 평균은 ${sg(R.avg * 100)}, 아무거나는 ${sg(D.base.avg * 100)}.</p>` : ''}</div>${R.now.map(x => { const has = L().some(y => y.c === x.c); return `<div class="card rec"><div class="rd"><h2>${esc(x.nm)}</h2><span>${n0(x.p)}원</span></div>${x.why.map(w => `<p>${w}</p>`).join('')}<div class="two"><button class="b" data-a="peek" data-v="${x.c}">전망, 기사 보기</button><button class="b" data-a="watch" data-v="${x.c}" ${has ? 'disabled' : ''}>${has ? '목록에 있어요' : '지켜보기'}</button></div></div>`; }).join('') || '<p class="none m">오늘은 이 조건에 맞는 회사가 없어요</p>'}<p class="foot">조건에 맞는 회사를 찾아 주는 거예요. 사라는 뜻이 아니에요.</p>`;
}
function bells() {
  if (!ex && !live()) return off('알람은 준비 중이에요');
  const A = L().filter(x => (ex || x.c) && (x.u || x.d)), left = x => { const v = rt(x), o = [x.u && [x.u - v, `+${x.u}%까지`], x.d && [v + x.d, `−${x.d}%까지`]].filter(Boolean).sort((a, b) => a[0] - b[0])[0]; return near(x) ? '닿았어요' : `${o[1]} ${Math.max(.1, o[0]).toFixed(1)}% 남았어요`; };
  const st = ex ? '<button class="go" data-a="show">알람이 어떻게 오는지 보기</button>' : perm === 'on' ? '<button class="b" data-a="test">시험 알람 보내기</button><p class="foot">알람이 켜져 있어요. 하루 한 번, 새 값이 나오는 오후에 봐요. 한 번 울리면 퍼센트를 바꿀 때까지 다시 안 울려요.</p>' : perm === 'denied' ? '<p class="foot">이 폰에서 알림을 막아 뒀어요. 폰 설정에서 이 앱의 알림을 켜 주세요.</p>' : perm === 'no' ? `<p class="foot">${ios ? '아이폰은 홈 화면에 앱으로 넣은 뒤, 그 앱에서 열어야 알람이 와요. 첫 화면에 넣는 버튼이 있어요.' : '이 브라우저에서는 알람을 못 받아요. 크롬이나 삼성 인터넷으로 열어 주세요.'}</p>` : `<button class="go" data-a="bellon" ${on.push ? '' : 'disabled'}>이 폰으로 알람 받기</button><p class="foot">걸어 둔 값에 닿으면 앱을 꺼도 와요. 하루 한 번, 새 값이 나오는 오후에 봐요.</p>`;
  return `<div class="card">${A.map(x => `<button class="rw st" data-a="see" data-v="${L().indexOf(x)}"><div><b>${esc(x.nm)}</b><p class="m">${left(x)}</p></div><span><b>${[x.u ? `+${x.u}%` : '', x.d ? `−${x.d}%` : ''].filter(Boolean).join(', ')}</b></span></button>`).join('') || '<p class="none m">걸어 둔 알람이 없어요. 내 주식을 누르면 걸 수 있어요.</p>'}</div>${st}`;
}
const example = async () => { const E = await SAMPLE.stock(), z = E.co.find(x => !E.L.some(y => y.c === x.c)), b = Math.round(z.p * .92 / 100) * 100; ex = { ...E, L: E.L.map(x => ({ ...x })), one: E.one, news: E.news, money: E.money, sold: [{ c: z.c, nm: z.nm, n: 10, b, p: z.p, ...sale({ nm: z.nm, b }, z.p, 10), at: Date.now() - 6 * 864e5 }] }; };

GG.add({
  id: 'stock', name: '주식', man: [1, 1], cat: 'PC', find: '주식 수익률 알람 추천 투자 증권 코스피 코스닥 물타기 평단 쉬는 날 휴장일', keep, step: () => s.tab + !!ex,
  enter() { ex = null; on = GG.load('on', null); GG.ask('on').then(r => { const was = JSON.stringify(on); on = r; GG.save('on', r); sure = true; if (JSON.stringify(r) !== was) redraw(); pull(); pullRec(); check(); }, () => { if (live()) { err = 'net'; redraw(); } }); check(); },
  wake() { pull(); pullRec(); }, leave() { clearTimeout(timer); ex = null; SMORE.reset(); const e = $('#nt'); if (e) e.remove(); }, back() { if (!ex) return false; ex = null; SMORE.reset(); GG.draw(1); return true; }, onclose() { nw = pk = null; fq++; },
  view: () => `<div class="in">${GG.head('주식', ex ? '<button class="nv" data-a="exoff">예시 닫기</button>' : '')}${ex ? '<p class="ex">예시예요. 회사도 값도 지어낸 거예요.</p>' : ''}${GG.tabs('tab', s.tab, [['my', '내 주식'], ['mkt', '시장'], ['rec', '추천'], ['calc', '계산'], ['bell', '알람']])}${!ex && err && L().length ? `<p class="ex">${WHY[err] || WHY.net}</p>` : ''}${{ my, mkt: () => SMORE.market({ rec: ex ? ex.rec : rec, live: !!ex || live(), day: ex ? '예시로 만든 하루' : dayT(rec && rec.day).replace(' 끝난 값', '') }), rec: recs, calc: () => SMORE.calc({ L: L(), fee: s.fee, ex: !!ex }), bell: bells }[s.tab]()}${ex ? '' : live() ? `<p class="foot">${dayT(s.day || rec && rec.day) ? dayT(s.day || rec && rec.day) + '이에요. 하루 한 번 바뀌어요.<br>' : ''}${FROM}</p>` : ''}</div>`,
  note: () => SMORE.note(),
  act: {
    ...SMORE.act, bump(v, b) { SMORE.bump(v, b.dataset.k); }, mkone(v) { const x = SMORE.pick(+v); peek({ c: x.c, nm: x.nm, p: x.p, r: x.r }); return false; },
    tab(v) { s.tab = v; if (/rec|mkt/.test(v)) pullRec(); if (v === 'bell') check(); }, rule(v) { s.rule = +v; }, hide() { const o = ex || s; o.hide = !o.hide; }, see(v) { pk = null; sel = +v; detail(); return false; }, seek() { nw = { at: -1, peek: 1 }; form(); return false; },
    peek(v) { const D = ex ? ex.rec : rec, x = D.rules.flatMap(r => r.now).find(y => y.c === v); peek({ c: x.c, nm: x.nm, p: x.p }); return false; }, paper() { GG.toast('예시라서 기사가 없어요. 진짜 주식에서는 기사가 열려요'); return false; },
    buy() { const x = pk; pk = null; nw = { at: -1, c: x.c, nm: x.nm, p: x.p, r: x.r }; form(); return false; },
    ex() { example().then(() => { GG.mark(); GG.draw(1); }); return false; }, exoff() { ex = null; SMORE.reset(); },
    al(v, b) { const x = L()[sel], k = b.dataset.k; x[k] = GG.lim(x[k] + v * (x[k] + +v > 20 ? 5 : 1), 0, k === 'd' ? 95 : 300); detail(); send(); },
    now() { const p = val('sp'); if (!(p > 0)) { GG.toast('지금 값을 숫자로 적어요'); return false; } L()[sel].p = p; GG.close(); },
    del() { const i = sel, x = L().splice(i, 1)[0]; GG.close(); GG.toast(`${GG.J(x.nm, '을', '를')} 지웠어요`, 0, () => { L().splice(i, 0, x); send(); }); send(); },
    add() { nw = { at: -1 }; form(); return false; }, hand() { nw.nm = nw.q.trim().slice(0, 20); nw.c = ''; nw.fix = 1; form(); return false; },
    plus() { const x = L()[sel]; nw = { at: -1, c: x.c, nm: x.nm, fix: 1, p: x.p, r: x.r }; form(); const e = $('#sb'); if (e && !ex) e.focus(); return false; },
    sell() { sell(); return false; }, link() { nw = { at: -1, link: sel, q: L()[sel].nm }; form(); return false; }, every() { every = !every; },
    sellok() {
      const A = L(), i = sel, x = A[i], p = val('sb'), n = val('sn'); if (!(p > 0 && n > 0) || n > x.n) { GG.toast(n > x.n ? `${n3(x.n)}주보다 많이 팔 수는 없어요` : '판 값과 몇 주인지 적어요'); return false; }
      const z = { c: x.c, nm: x.nm, n, b: x.b, p, ...sale(x, p, n), at: Date.now() }, had = x.n, S = sold(); x.n = Math.round((x.n - n) * 1000) / 1000; if (!x.n) A.splice(i, 1); S.unshift(z);
      GG.close(); GG.toast(shy() ? '적었어요' : `실제로 ${won(z.won)}${x.n ? `, ${n3(x.n)}주 남았어요` : ''}`, 0, () => { x.n = had; if (!A.includes(x)) A.splice(i, 0, x); S.splice(S.indexOf(z), 1); send(); }); send();
    },
    old(v) { const x = sold()[v]; GG.sheet(GG.shead(esc(x.nm), `${dayOf(x.at)}에 ${n3(x.n)}주를 팔았어요`) + `<p class="res ${cl(x.pc)}">${sg(x.pc)} <small>${dw(x.won)}</small></p><p>산 값 ${n0(x.b)}원, 판 값 ${n0(x.p)}원</p><p class="foot">세금과 수수료를 뺀 거예요.</p><button class="b" data-a="oldx" data-v="${v}" style="margin:14px 0">기록 지우기</button>`); return false; },
    oldx(v) { const S = sold(), x = S.splice(+v, 1)[0]; GG.close(); GG.toast('판 기록을 지웠어요', 0, () => { S.splice(+v, 0, x); }); },
    fee() { GG.sheet(GG.shead('수수료 고치기', '증권사마다 달라요. 증권사 앱에서 볼 수 있어요') + `<label class="m" for="sf">주식을 사고팔 때 수수료 (%)</label><input class="ip" id="sf" inputmode="decimal" value="${s.fee}" autocomplete="off"><button class="go" data-a="feeok" style="margin:6px 0 14px">저장</button>`, { top: true }); return false; },
    feeok() { const v = $('#sf').value.replace(',', '.').trim(); if (!/^\d*\.?\d+$/.test(v) || +v > 3) { GG.toast('0부터 3까지 숫자로 적어요'); return false; } s.fee = +v; GG.save('stock', s); GG.close(); GG.toast('고쳤어요'); },
    edit() { const x = L()[sel]; nw = { at: sel, c: x.c, nm: x.nm, fix: 1, b: own(x) ? Math.round(x.b) : '', n: x.n || '', p: x.p }; form(); return false; }, co(v) { const x = found.find(y => y.c === v); if (nw.link != null) { join(x); return; } if (nw.peek) { peek({ c: x.c, nm: x.nm, p: x.p, r: x.r }); return false; } Object.assign(nw, { c: x.c, nm: x.nm, p: x.p, r: x.r }); form(); const e = $('#sb'); if (e && !ex) e.focus(); return false; },
    put() {
      const b = val('sb'), n = val('sn'), e = $('#sm'), nm = e ? e.value.trim() : nw.nm, p = nw.c ? nw.p : val('sp'); if (!nm || !(b > 0 && n > 0 && p > 0)) { GG.toast(!nm ? '이름을 적어요' : nw.c ? '산 값과 몇 주인지 적어요' : '산 값, 몇 주, 지금 값을 다 적어요'); return false; }
      let o3 = null; const A = L(), was = nw.at >= 0; const o2 = !was && same({ c: nw.c, nm });
      if (o2) { const old = { ...o2 }; Object.assign(o2, STOCK.more(o2, b, n), { p }); GG.close(); GG.toast(`모두 ${n3(o2.n)}주, 평균 산 값 ${n0(o2.b)}원`, 0, () => { Object.assign(o2, { b: old.b, n: old.n, p: old.p }); send(); }); pull(true); send(); return; }
      if (was) Object.assign(A[nw.at], { nm, b: b === Math.round(A[nw.at].b) ? A[nw.at].b : b, n, p }); else { const y = ex && ex.co.find(z => z.c === nw.c), o = o3 = nw.c && A.find(z => z.c === nw.c && !own(z)); if (o) Object.assign(o, { b, n, p }); else A.push(o3 = { c: nw.c || '', nm, b, n, p, r: nw.r || 0, u: 10, d: 5, at: p, h: y && y.h, ad: s.day }); }
      const al = nw.c && o3 && [o3.u && `+${o3.u}%`, o3.d && `−${o3.d}%`].filter(Boolean).join(', '); GG.close(); GG.toast(was ? '고쳤어요' : `${GG.J(nm, '을', '를')} 적었어요${al ? '. 알람은 ' + al : ''}`); pull(true); send();
    },
    watch(v) { const D = ex ? ex.rec : rec, x = pk || D.rules.flatMap(r => r.now).find(y => y.c === v), y = ex && ex.co.find(z => z.c === v); L().push({ c: x.c, nm: x.nm, b: 0, n: 0, u: 5, d: 5, at: x.p, p: x.p, r: 0, h: y && y.h, ad: s.day }); if (pk) GG.close(); GG.toast('5% 움직이면 알려 줘요. 알람에서 바꿔요'); pull(true); send(); },
    bellon() { turnOn(); return false; }, test() { send(true).then(subOf).then(u => GG.ask('stock/test', { sub: u.toJSON() })).then(r => GG.toast(r.ok ? '보냈어요. 곧 와요' : r.why === 'busy' ? '20초 뒤에 다시 눌러요' : '못 보냈어요. 알람을 하나 걸고 다시 눌러요'), () => GG.toast('지금은 서버에 닿지 않아요')); return false; },
    show() { const x = L().find(own) || L()[0], e = $('#nt') || document.body.appendChild(Object.assign(document.createElement('div'), { id: "nt", onclick() { this.className = ''; } })), u = x && x.u || 10; e.innerHTML = `<img src="icon-192.png" alt=""><div><b>${x ? esc(x.nm) : '가나전자'} +${u}%에 닿았어요</b><p>예시, ${n0(x ? ref(x) * (1 + u / 100) : 77000)}원</p></div>`; void e.offsetWidth; e.className = 'on'; GG.buzz([80, 60, 80]); clearTimeout(e.t); e.t = setTimeout(() => e.className = '', 4200); return false; },
  },
  css: ME.ui + SMORE.css + `
:root{--up:#cf2030;--dn:#1a5fd0}.dark{--up:#ff6f75;--dn:#74a7ff}.up{color:var(--up)}.dn{color:var(--dn)}
.ex{margin:0 -16px;padding:10px 16px;background:var(--soft);font-size:14px;color:var(--mute);border-bottom:1px solid var(--line)}
.hero{padding:20px 0 14px}.hero .big{font-size:clamp(64px,21vw,96px);white-space:nowrap}.hero .big small{font-size:.4em;margin-left:.08em}.hr{display:flex;align-items:flex-end;justify-content:space-between;gap:10px}.hr p{font-size:15px;font-variant-numeric:tabular-nums}.hr .nv{height:44px}
.nt2{margin:12px 0 0;font-size:16px}.nt2 b{font-variant-numeric:tabular-nums;white-space:nowrap}
.rw{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;border:0;border-bottom:1px solid var(--line);background:none;padding:8px 0;text-align:left}.rw:last-child{border:0}.rw b{font-size:17px}.rw span{margin-left:auto;text-align:right;flex:none}.st div{flex:1}.st div b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.st span b{font-size:20px;font-weight:600;font-variant-numeric:tabular-nums}
.res{font-size:30px;font-weight:700;letter-spacing:-.03em}.res small{font-size:15px;font-weight:400;letter-spacing:0;color:var(--mute)}
.ip{display:block;width:100%;height:52px;border:1px solid var(--ink);background:none;font-size:19px;font-weight:600;padding:0 14px;margin:4px 0 12px;border-radius:var(--r);-webkit-appearance:none;appearance:none}.ed{grid-template-columns:1fr 6em;margin:4px 0 0}.ed .ip{margin:0}.res+.rd{margin-top:14px}
.rd{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.rd span{font-size:14px;color:var(--mute);font-variant-numeric:tabular-nums;flex:none}
.ch{display:block;width:100%;height:auto;touch-action:pan-y;margin:2px 0 10px;border-bottom:1px solid var(--line)}.ch path{fill:none;stroke:var(--ink);stroke-width:2;stroke-linejoin:round}.ch circle{fill:var(--ink);stroke:var(--bg);stroke-width:2}.ch .rf{stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 4}.ch .cx{stroke:var(--line)}.ch text{font-size:13px;fill:var(--mute);stroke:var(--bg);stroke-width:5px;paint-order:stroke}
.al h3{font-size:15px}.al .m{margin:-4px 0 6px}
.hit{margin:12px 0 8px}.br{display:grid;grid-template-columns:4.6em minmax(0,1fr) 3em;gap:10px;align-items:center;min-height:30px;font-size:15px}.br i{height:10px;background:linear-gradient(var(--ink),var(--ink)) left/var(--w) 100% no-repeat}.br i.g{background-image:linear-gradient(#a9a9a5,#a9a9a5)}.br b{text-align:right;font-weight:600}.vd{font-weight:600;margin:4px 0}
.ol{margin:22px 0 4px}.ol>h3{font-size:15px;margin-bottom:8px}.ol .fl{font-size:24px;font-weight:700;letter-spacing:-.03em}.ol h4{font-size:15px;font-weight:600;margin:16px 0 4px}.ol ul{list-style:none;margin:0;padding:0}.sh .al{margin-top:26px}#gr{margin-top:16px}.in>.b+.tabs{margin-top:10px}.ol li{font-size:16px;padding:7px 0 7px 14px;border-bottom:1px solid var(--line);position:relative}.ol li::before{content:"";position:absolute;left:0;top:11px;bottom:11px;width:4px;background:var(--ink)}.ol .bd+ul li::before{background:#a9a9a5}.ol .hit{margin:4px 0}.ol .foot{margin-top:10px}
.ol:empty{display:none}.mt{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.mt th,.mt td{padding:8px 0 8px 6px;border-bottom:1px solid var(--line);text-align:right;font-size:15px;font-weight:600;white-space:nowrap}.mt thead th{font-weight:400;font-size:14px;color:var(--mute);padding-top:0}.mt tbody th{text-align:left;padding-left:0;font-weight:400;white-space:normal}.mt th small{display:block;font-size:12px;color:var(--mute)}
.nw{text-decoration:none;color:inherit}.nw b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:16px;font-weight:600;line-height:1.4}a.b{display:flex;align-items:center;justify-content:center;text-decoration:none;margin-top:10px}
.rec h2{font-size:21px}.rec p{font-size:16px}.rec .b{margin-top:12px}.none{padding:22px 0}
#nt{position:fixed;z-index:20;top:calc(10px + var(--st));left:10px;right:10px;max-width:460px;margin:0 auto;display:flex;gap:12px;align-items:center;background:#f4f4f2;color:#111;padding:12px 14px;border-radius:14px;box-shadow:0 10px 34px #0007;transform:translateY(-140%);transition:transform .3s}#nt.on{transform:none}#nt img{width:40px;height:40px;border-radius:9px}#nt b{font-size:15px}#nt p{font-size:15px}`,
});
}
