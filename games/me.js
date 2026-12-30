/* 이름으로 기록을 찾는 게임(메이플 · 롤)이 같이 쓰는 뼈대: 이름 적기 → 읽는 중 → 영수증 → 자세히 · 친구 비교, 사진으로 보내기.
   기록은 서버(server/)가 읽어 줘요. 서버나 열쇠가 없으면 예시만 보여 주고, 예시라고 늘 적어요. 본 사람은 이 폰에만 저장해요 */
const ME = (() => {
  const $ = GG.$, esc = GG.esc, n0 = v => Math.round(v).toLocaleString('ko-KR'), pc = v => Math.round(v * 100), DAY = 864e5, KST = 9 * 36e5;
  const kst = t => new Date(t + KST), ymd = t => { const d = kst(t); return `${d.getUTCFullYear()}.${d.getUTCMonth() + 1}.${d.getUTCDate()}`; }, md = t => { const d = new Date(t); return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`; };
  const hrs = h => h < 10 ? h.toFixed(1) : n0(h), WD = '일월화수목금토';

  // 컴퓨터 게임들이 같이 쓰는 모양: 고르는 칸(mcs) · 누르는 줄(tdo) · 큰 숫자(msum) · 이름과 값(kv)
  const ui = `
.kv{display:flex;gap:14px;justify-content:space-between;align-items:center;min-height:44px;padding:6px 0;border-bottom:1px solid var(--line)}.kv b{text-align:right;font-weight:600;margin-left:auto}.kv .x{border:0;background:none;color:var(--mute);height:44px;min-width:44px;padding:0;font-size:14px;margin:-6px 0}
.rd{display:flex;justify-content:space-between;align-items:baseline;gap:10px;min-height:26px}.rd span{font-size:14px;color:var(--mute);font-variant-numeric:tabular-nums;text-align:right}
.mcs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -16px;padding:12px 16px 0}.mcs::-webkit-scrollbar{display:none}.mcs button{flex:none;min-height:44px;padding:0 14px;border:0;border-radius:var(--rs);background:var(--fill);font-size:16px;font-weight:600;white-space:nowrap}.mcs small{font-weight:400;opacity:.7}.mcs .on{background:var(--btn);color:var(--btni)}
.tdo{display:flex;align-items:center;gap:12px;width:100%;min-height:62px;padding:9px 0;border:0;border-bottom:1px solid var(--line);background:none;text-align:left}.card .tdo:last-of-type{border-color:#0000}.tdo i{flex:none;width:28px;height:28px;border-radius:50%;box-shadow:inset 0 0 0 2px var(--fill2)}
.tdo span{min-width:0;margin-right:auto}.tdo b{display:block;font-size:17px;font-weight:600;line-height:1.35}.tdo small{display:block;font-size:14px;color:var(--mute)}.tdo em{flex:none;font-style:normal;font-variant-numeric:tabular-nums;font-size:16px}
.msum{font-size:clamp(34px,11vw,46px);font-weight:700;letter-spacing:-.045em;line-height:1.25;margin:2px 0 10px}`;
  const css = `
:root{--ac:#a8480f}.dark{--ac:#e0702e}:root[data-g=lol]{--ac:#17748c}.dark[data-g=lol]{--ac:#38a5c2}
.ent{padding:22px 0 16px}.ent h1{font-size:28px;margin-bottom:14px}.ent label{display:block;font-size:14px;color:var(--mute);margin-bottom:6px}.ent .b{margin-top:8px}
.er{color:var(--red);margin:0 0 10px}
.ip{display:block;width:100%;height:54px;border:1px solid var(--ink);background:none;font-size:19px;font-weight:600;padding:0 14px;margin-bottom:10px;border-radius:var(--r);-webkit-appearance:none;appearance:none}.ip::placeholder{color:var(--mute);font-weight:400}
.rw{display:flex;align-items:center;gap:12px;width:100%;min-height:58px;border:0;border-bottom:1px solid var(--line);background:none;padding:6px 0;text-align:left}.rw b{font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rw span{margin-left:auto;text-align:right;flex:none}.rw .x{color:var(--red);font-size:15px}
.rh{display:flex;align-items:center;justify-content:space-between}.rh h3{margin:0}.rh .nv{height:44px}
.ld{padding:26px 0}.ld h1{font-size:28px;margin-bottom:18px}.ld .rw{min-height:50px}.ld .rw.w{opacity:.35}
.ex{margin:0 -16px;padding:10px 16px;background:var(--soft);font-size:14px;color:var(--mute);border-bottom:1px solid var(--line)}
.desk{margin:0 -16px calc(-28px - env(safe-area-inset-bottom,0px));padding:0 14px calc(36px + env(safe-area-inset-bottom,0px));min-height:calc(100vh - 103px - var(--st));background:#1a120c url(photos/desk.jpg) center top/cover}
.slot{height:16px;margin:0 -14px;background:linear-gradient(#050505,#1b1b1b);box-shadow:0 3px 10px #000a;position:relative;z-index:1}
.rcw{overflow:hidden;padding:0 4px 14px;filter:drop-shadow(0 10px 14px #000b)}
.rc{max-width:370px;margin:0 auto;padding:30px 20px 38px;color:#2a2a2d;background:#eeede8 url(photos/paper.jpg) center top/100% auto;font:15px/1.55 "GG Receipt",ui-monospace,monospace;letter-spacing:-.01em;-webkit-mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) bottom/11px 100% repeat-x;mask:conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) bottom/11px 100% repeat-x}
.rc.new{animation:pr 1.5s steps(26)}@keyframes pr{from{transform:translateY(-100%)}}@media(prefers-reduced-motion:reduce){.rc.new{animation:none}}
.rc h1{font:inherit;font-weight:700;font-size:25px;text-align:center;letter-spacing:0;margin-bottom:4px}.rc .c{text-align:center;margin:0}.rc hr{border:0;border-top:2px dashed #55555a;margin:12px 0}
.rc h3{font:inherit;font-weight:700;margin:0 0 4px}.rl{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:0 10px}.rl span{text-align:right}.rl span:last-child{min-width:4.6em}.rl.t{color:#66666a}.rl b{font-weight:700}
.rl.kv2{grid-template-columns:auto minmax(0,1fr)}.rl.kv2 span{text-align:left;min-width:0}.rl.kv2 b{text-align:right}
.sum{display:flex;align-items:baseline;justify-content:space-between;font-weight:700;font-size:19px;gap:10px}.sum b{font-size:33px;letter-spacing:-.03em;text-align:right;line-height:1.3}
.rc p{margin:0 0 8px}.rc .say{font-size:16px;font-weight:700;letter-spacing:inherit;line-height:inherit;margin:0}.bc{display:block;width:100%;height:52px;margin:16px 0 4px}
.und{max-width:370px;margin:0 auto;color:#f1f1ef;display:grid;gap:8px}.und .go{background:#f1f1ef;color:#111;border-color:#f1f1ef}.und .b{background:#ffffff38}
.agei{display:flex;align-items:center;gap:12px;min-height:54px;font-size:15px}.agei span{margin-right:auto}.agei input{width:64px;height:44px;flex:none;border:1px solid currentColor;background:#0006;text-align:center;font-size:18px;font-weight:600;border-radius:var(--rs);-webkit-appearance:none;appearance:none}
.hero{padding:22px 0 18px}.hero .big{font-size:clamp(64px,21vw,92px)}.hero .big small{font-size:.32em;letter-spacing:-.02em;margin-left:.12em;color:var(--mute)}
.cols{touch-action:pan-y;display:flex;align-items:stretch;height:120px;border-bottom:1px solid var(--line);margin-top:6px}
.cols button{flex:1;display:flex;align-items:flex-end;justify-content:center;border:0;background:none;padding:0 1px}.cols i{width:100%;max-width:22px;background:var(--ac);border-radius:2px 2px 0 0;min-height:1px}.cols .on i{background:var(--ink)}
.ax{display:flex;justify-content:space-between;font-size:13px;color:var(--mute);padding-top:5px}
.br{display:grid;grid-template-columns:5.4em minmax(0,1fr) auto;gap:10px;align-items:center;min-height:36px;width:100%;border:0;background:none;padding:0;text-align:left;font-size:15px}.br>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.br i{height:10px;background:linear-gradient(var(--ac),var(--ac)) left/var(--w) 100% no-repeat;border-radius:0 2px 2px 0}.br b{text-align:right;font-weight:600;font-variant-numeric:tabular-nums;min-width:3.4em}.br b small{font-weight:400;color:var(--mute);font-size:13px}
button.br{min-height:52px;border-bottom:1px solid var(--line)}.br .me{font-weight:700}
.tb2{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums}.tb2 th{font-weight:400;font-size:13px;color:var(--mute);text-align:right;padding:0 0 4px}.tb2 td{text-align:right;padding:9px 0;border-top:1px solid var(--line)}.tb2 td:first-child,.tb2 th:first-child{text-align:left}.tb2 td+td,.tb2 th+th{padding-left:10px}.tb2 .lo td{color:var(--red)}.tb2 .l{text-align:left}
.cal{display:grid;grid-template-rows:repeat(7,1fr);grid-auto-flow:column;grid-auto-columns:1fr;gap:3px;margin-top:6px}.cal button{aspect-ratio:1;border:0;padding:0;background:var(--soft)}.cal .on{outline:2px solid var(--ink);outline-offset:0}
.sayl{padding:13px 0;border-bottom:1px solid var(--line)}.sayl:last-child{border:0}.sayl p{font-size:16px}.sayl .m{margin-top:2px;font-size:14px}
.card h2{font-size:24px;margin-bottom:4px}.res{font-size:26px;font-weight:700;letter-spacing:-.03em}
.shot{display:block;width:auto;max-width:100%;max-height:min(56vh,560px);margin:4px auto 14px}
.hunt .big{font-size:clamp(60px,19vw,84px)}${ui}`;

  /* ---------- 그림 조각 ---------- */
  const bars = L => { const m = Math.max(...L.map(x => x.v)) || 1; return L.map(x => `<div class="br"><span>${x.l}</span><i style="--w:${Math.max(1, x.v / m * 100)}%"></i><b>${x.t}${x.s ? ` <small>${x.s}</small>` : ''}</b></div>`).join(''); };
  const cols = (h, L, ax) => { const m = Math.max(...L.map(x => x.v)) || 1, k = L.findIndex(x => x.v === m); return `<div class="rd"><h3>${h}</h3><span>${L[Math.max(0, k)].t}</span></div><div class="cols">${L.map((x, i) => `<button data-a="see" data-t="${x.t}" aria-label="${x.t}" class="${i === k ? 'on' : ''}"><i style="height:${x.v / m * 100}%"></i></button>`).join('')}</div><div class="ax">${ax.map(a => `<span>${a}</span>`).join('')}</div>`; };
  const see = b => { const w = b.parentNode, on = w.querySelector('.on'); if (on) on.classList.remove('on'); b.classList.add('on'); w.previousElementSibling.lastElementChild.textContent = b.dataset.t; };
  const says = (p, more = '') => `<div class="card"><h2>${esc(p.title)}</h2>${p.ai ? '<p class="m">위 숫자를 AI가 읽고 썼어요</p>' : ''}${p.say.map(x => `<div class="sayl"><p>${esc(x.t)}</p><p class="m">${x.k} ${x.v}</p></div>`).join('')}${more}</div>`;

  /* ---------- 영수증: 줄 목록 하나로 화면과 사진을 둘 다 그려요 ----------
     ['h' 제목] ['c' 가운데] ['-'] ['kv' 이름, 값] ['t'|'r' 칸 셋] ['sum' 이름, 큰 값] ['h3' 작은 제목] ['say' 별명] ['p' 문장] ['bar' 씨앗] */
  const stripes = s => { let a = [...s].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7), x = 0; const r = () => (a = Math.imul(a, 1103515245) + 12345 | 0, (a >>> 16 & 32767) / 32768), o = []; while (x < 196) { const w = 1 + Math.floor(r() * 3); o.push([x, w]); x += w + 1 + Math.floor(r() * 3); } return o; };
  const row = { h: a => `<h1>${a}</h1>`, c: a => `<p class="c">${a}</p>`, '-': () => '<hr>', kv: (a, b) => `<div class="rl kv2"><span>${a}</span><b>${b}</b></div>`, t: (a, b, c) => `<div class="rl t"><b>${a}</b><span>${b}</span><span>${c}</span></div>`, r: (a, b, c) => `<div class="rl"><b>${a}</b><span>${b}</span><span>${c}</span></div>`, sum: (a, b) => `<div class="sum"><span>${a}</span><b>${b}</b></div>`, h3: a => `<h3>${a}</h3>`, say: a => `<p class="say">${a}</p>`, p: a => `<p>${a}</p>`, bar: a => `<svg class="bc" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">${stripes(a).map(([x, w]) => `<rect x="${x}" width="${w}" height="40"/>`).join('')}</svg>` };
  let fresh = false;
  const receipt = (R, under) => `<div class="desk"><div class="slot"></div><div class="rcw"><div class="rc${fresh ? ' new' : ''}">${R.map(([k, ...a]) => row[k](...a.map(esc))).join('')}</div></div><div class="und">${under}</div></div>`;

  const img = f => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'photos/' + f; });
  // 화면과 같은 줄 목록을 사진 한 장으로. 책상 위에 놓인 영수증
  async function shoot(R) {
    const S = 3, W = 370, M = 26, IN = 20, wide = W - IN * 2, cv = document.createElement('canvas'), c = cv.getContext('2d'), font = (px, b) => `${b ? 700 : 400} ${px}px "GG Receipt",monospace`;
    const [desk, paper] = await Promise.all([img('desk.jpg'), img('paper.jpg'), document.fonts.load(font(15)), document.fonts.load(font(15, 1))]);
    const wrap = (s, w) => { const o = []; let l = ''; for (const word of String(s).split(' ')) { let x = word; if (l && c.measureText(l + ' ' + x).width <= w) { l += ' ' + x; continue; } if (l) o.push(l); while (c.measureText(x).width > w && x.length > 1) { let n = x.length; while (n > 1 && c.measureText(x.slice(0, n)).width > w) n--; o.push(x.slice(0, n)); x = x.slice(n); } l = x; } if (l) o.push(l); return o; };
    const run = go => {
      let y = 30; const L = 23, put = (s, x, al, b, px = 15, col = '#2a2a2d', h = L) => { c.font = font(px, b); c.textAlign = al; c.fillStyle = col; if (go) c.fillText(s, x, y + h / 2); };
      for (const [k, a, b, d] of R) {
        if (k === 'h') { put(a, W / 2, 'center', 1, 25, undefined, 39); y += 43; } else if (k === 'c') { c.font = font(15); for (const s of wrap(a, wide)) { put(s, W / 2, 'center'); y += L; } }
        else if (k === '-') { y += 12; if (go) { c.strokeStyle = '#55555a'; c.lineWidth = 2; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(IN, y + 1); c.lineTo(W - IN, y + 1); c.stroke(); } y += 14; }
        else if (k === 'kv') { put(a, IN, 'left'); c.font = font(15); const room = wide - c.measureText(a).width - 10; c.font = font(15, 1); for (const s of wrap(b, room)) { put(s, W - IN, 'right', 1); y += L; } }
        else if (k === 't' || k === 'r') { const col = k === 't' ? '#66666a' : undefined; put(a, IN, 'left', 1, 15, col); put(b, W - IN - 79, 'right', 0, 15, col); put(d, W - IN, 'right', 0, 15, col); y += L; }
        else if (k === 'sum') { put(a, IN, 'left', 1, 19, undefined, 46); put(b, W - IN, 'right', 1, 33, undefined, 43); y += 43; }
        else if (k === 'h3') { put(a, IN, 'left', 1); y += L + 4; }
        else if (k === 'say' || k === 'p') { const px = k === 'say' ? 16 : 15; c.font = font(px, k === 'say'); for (const s of wrap(a, wide)) { put(s, IN, 'left', k === 'say', px); y += L; } y += 8; }
        else if (k === 'bar') { y += 16; if (go) { c.fillStyle = '#000'; for (const [x, w] of stripes(a)) c.fillRect(IN + x * wide / 200, y, w * wide / 200, 52); } y += 56; }
      }
      return y + 38;
    };
    c.textBaseline = 'middle'; const H = run(false), TW = W + M * 2, TH = H + M * 2 - 6; cv.width = TW * S; cv.height = TH * S; c.scale(S, S); c.textBaseline = 'middle';
    const f = Math.max(TW / desk.width, TH / desk.height); c.fillStyle = '#1a120c'; c.fillRect(0, 0, TW, TH); c.drawImage(desk, (TW - desk.width * f) / 2, 0, desk.width * f, desk.height * f);
    c.translate(M, M - 6); const edge = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); const n = Math.round(W / 11), s = W / n; c.lineTo(W, H - s / 2); for (let i = n; i > 0; i--) { c.lineTo((i - .5) * s, H); c.lineTo((i - 1) * s, H - s / 2); } c.closePath(); };
    c.save(); c.shadowColor = '#000b'; c.shadowBlur = 24 * S; c.shadowOffsetY = 10 * S; c.fillStyle = '#eeede8'; edge(); c.fill(); c.restore(); c.save(); edge(); c.clip(); const ph = paper.height * W / paper.width; for (let y = 0; y < H; y += ph) c.drawImage(paper, 0, y, W, ph); c.restore(); run(true); return cv;
  }
  let shot = null;
  async function photo(R, name) {
    GG.toast('사진을 만들고 있어요');
    try {
      const cv = await shoot(R), blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .9)); shot = new File([blob], `GG영수증-${name}.jpg`, { type: 'image/jpeg' }); $('#toast').hidden = true;
      let can = false; try { can = navigator.canShare && navigator.canShare({ files: [shot] }); } catch (e) { }
      GG.sheet(GG.shead('영수증 사진', can ? '' : '사진을 꾹 누르거나 아래 버튼으로 저장해요') + `<img class="shot" src="${cv.toDataURL('image/jpeg', .85)}" alt="${esc(name)}의 영수증 사진">${can ? '<button class="go" data-a="send" style="margin-bottom:8px">보내기 · 저장하기</button>' : '<button class="go" data-a="down" style="margin-bottom:8px">사진 저장하기</button>'}`);
    } catch (e) { GG.toast('사진을 못 만들었어요. 화면을 캡처해 주세요'); }
  }
  const send = { send() { navigator.share({ files: [shot] }).catch(() => { }); return false; }, down() { const a = document.createElement('a'), u = URL.createObjectURL(shot); a.href = u; a.download = shot.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); return false; } };

  /* ---------- 서버에 묻기 ---------- */
  let on = null; const ask = GG.ask;
  const WHY = { none: '그 이름을 못 찾았어요. 한 글자씩 다시 봐 주세요', empty: '최근 2년 동안 한 판이 없어요', key: '기록을 읽는 열쇠가 끝났어요. 앱 주인에게 알려 주세요', busy: '게임 회사가 점검 중이거나 바빠요. 조금 있다 다시 해요', full: '지금은 찾는 사람이 너무 많아요. 내일 다시 해요', off: '아직 이름으로 못 찾아요', net: '인터넷이 안 돼요' };

  /* o { id, name, find, ask 물어보는 말, label, hint, clean(적은 이름), sub(p), receipt(p, 사람들), nums(p, 사람들), steps(ai), vs: [{ l, h, win, v, t }], foot, need, tabs, view(탭, p), act, home(), enter, tick } */
  /* o.rooms = 사람을 안 찾아도 되는 화면들 [[이름표, 탭 글자, 그리기]]. 첫 화면의 탭이 되고, 그 사이에 이름으로 찾기(o.seek, o.nth 번째 자리)예요 */
  function game(o) {
    let room = '', who = null, ex = null, tab = 'me', by = 0, job = null, wrong = '', cut = false, L = GG.load(o.id, []); if (!Array.isArray(L)) L = [];
    const FRESH = 30 * DAY; L = L.filter(p => p && p.nm && Date.now() - (p.got || 0) < FRESH); // 넥슨: 30일 지난 기록은 새로 받거나 지우기
    const keep = () => GG.save(o.id, L), all = () => ex || L, same = s => s.toLowerCase().replace(/\s/g, ''), idx = nm => L.findIndex(p => same(p.nm) === same(nm)), cur = () => who == null ? null : all()[who], open = () => GG.now() && GG.now().id === o.id;
    const lines = p => { const R = o.receipt(p, all()); return ex ? [R[0], ['c', '예시 (지어낸 기록)'], ...R.slice(1)] : R; };
    const paint = () => document.documentElement.classList.toggle('dark', who != null && (tab === 'me' || tab === 'num') || GG.dusk());
    const show = i => { who = i; tab = 'me'; fresh = true; wrong = ''; GG.mark(); paint(); };
    const put = (d, q) => { const i = idx(d.nm), old = i < 0 ? {} : L[i]; d = { ...d, by: q, got: Date.now(), age: old.age }; const me = cur(); if (i >= 0) L[i] = d; else { L.unshift(d); if (who != null && !ex) who++; if (L.length > 12) L.length = 12; } keep(); if (me && who != null && !ex) who = Math.max(0, L.findIndex(p => p.nm === (same(me.nm) === same(d.nm) ? d.nm : me.nm))); return L.indexOf(d); };

    const calm = j => (who != null || !j.shown) && document.activeElement.tagName !== 'INPUT'; // 글자를 적는 중이면 다시 그리지 않아요
    // 한 사람 읽기. 이미 본 사람이면 예전 것을 보여 주면서 뒤에서 새로 읽어요
    async function read(q, quiet) {
      const me = job = { q, step: 0, got: 0, of: 0, t: Date.now(), quiet, shown: quiet };
      const end = why => { if (job !== me) return; job = null; if (why && !me.shown) wrong = WHY[why] || WHY.busy; else if (why && !quiet) GG.toast(WHY[why] || WHY.busy); if (open()) { paint(); if (calm(me)) GG.draw(); } };
      for (let miss = 0; job === me;) {
        let r; try { r = await ask(`${o.id}?q=${encodeURIComponent(q)}`); miss = 0; } catch (e) { if (++miss > 2) return end(navigator.onLine === false ? 'net' : 'busy'); await new Promise(z => setTimeout(z, 1500)); continue; }
        if (job !== me) return;
        if (r.state === 'err') return end(r.why);
        if (r.got && !me.g0) { me.g0 = r.got; me.t = Date.now(); } if (r.step !== me.step) me.g0 = 0; Object.assign(me, { step: r.step, got: r.got, of: r.of });
        if (r.data) { const i = put(r.data, q); if (!me.shown) { me.shown = true; if (open()) { ex = null; show(i); GG.draw(true); } } }
        if (r.state === 'ok') return end(r.why || (r.data ? '' : 'busy'));
        if (open() && calm(me)) GG.draw();
        await new Promise(z => setTimeout(z, me.shown ? 5000 : 900));
      }
    }
    const left = () => { const j = job, v = j.got - j.g0 > 9 ? (Date.now() - j.t) / (j.got - j.g0) : 1250, m = Math.ceil((j.of - j.got) * v / 6e4); return m > 1 ? `${m}분쯤 남았어요` : '거의 다 됐어요'; };
    const back = () => { if (who != null && tab !== 'me') { tab = 'me'; fresh = false; paint(); GG.draw(true); GG.mark(); return true; } if (who == null && !(job && !job.shown)) return false; if (job && !job.shown) job = null; who = null; ex = null; tab = 'me'; paint(); GG.draw(true); return true; };

    const entry = () => `<div class="ent">${on && !on[o.id]
      ? `<h1>이름으로 찾기는 준비 중이에요</h1><p class="m" style="margin-bottom:14px">${o.need}</p><button class="go" data-a="sample">예시로 보기</button>`
      : `<h1>${o.ask}</h1><label for="nick">${o.label}</label><input class="ip" id="nick" value="${esc(wrong && job === null && last || '')}" placeholder="${o.hint}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">${wrong ? `<p class="er" role="alert">${wrong}</p>` : ''}<button class="go" data-a="find">보기</button><button class="b" data-a="sample">예시 먼저 보기</button>`}</div>
      ${L.length ? `<div class="card"><div class="rh"><h3>본 사람</h3><button class="nv" data-a="cut">${cut ? '그만 지우기' : '지우기'}</button></div>${L.map((p, i) => `<button class="rw" data-a="${cut ? 'drop' : 'who'}" data-v="${i}"><b>${esc(p.nm)}</b><span class="${cut ? 'x' : 'm'}">${cut ? '지우기' : o.sub(p)}</span></button>`).join('')}</div>` : ''}<p class="foot">${o.foot}</p>`;
    const here = () => o.rooms.find(x => x[0] === room), first = () => { room = o.first && o.first() || o.rooms[0][0]; };
    let last = '';
    function vs() {
      const A = all(), M = o.vs, m = M[by], R = A.map((p, i) => ({ i, p, v: m.v(p) })).filter(x => x.v != null && x.v > 0).sort((a, b) => b.v - a.v), mx = R.length ? R[0].v : 1;
      if (A.length < 2) return `<div class="card stage"><h1>한 명 더 찾아요</h1><p class="m">친구 이름을 찾으면 여기에서 바로 비교해요</p><button class="go" data-a="other">친구 찾기</button></div>`;
      return `${GG.tabs('by', by, M.map((x, i) => [i, x.l]))}<div class="card stage"><h1>${R.length ? esc(m.win(R[0].p)) : '아직 비교할 게 없어요'}</h1><p class="m">${m.h}</p>${R.map(x => `<button class="br" data-a="who" data-v="${x.i}"><span class="${x.i === who ? 'me' : ''}">${esc(o.short(x.p))}</span><i style="--w:${Math.max(1, x.v / mx * 100)}%"></i><b>${m.t(x.v, x.p)}</b></button>`).join('')}</div><p class="foot">이름을 누르면 그 사람 영수증으로 가요</p>`;
    }
    GG.add({
      data: o.data,
      id: o.id, name: o.name, big: o.big, hue: o.hue, cat: 'PC', man: [1, 1], find: o.find, css: css + (o.css || ''), dark: false, step: () => [who, tab, !!(job && !job.shown)].join(), note: o.note,
      enter() { first(); paint(); on = on || GG.load('on', null); ask('on').then(r => { const was = JSON.stringify(on); on = r; GG.save('on', r); if (JSON.stringify(r) !== was && open() && who == null) GG.draw(); }, () => { const had = on && on[o.id]; if (navigator.onLine !== false && !had) { on = { [o.id]: false }; if (open() && who == null) GG.draw(); } }); if (o.enter) o.enter(); },
      leave() { if (job && !job.shown) job = null; who = null; ex = null; tab = 'me'; cut = false; wrong = ''; if (o.leave) o.leave(); }, back,
      view() {
        const p = cur(), hd = (t, x = '') => GG.head(t, x);
        if (job && !job.shown) { const S = o.steps(on && on.ai), k = Math.min(job.step, S.length - 1); return `<div class="in">${hd(esc(job.q.split('#')[0]))}<div class="ld"><h1>기록을 읽고 있어요</h1>${S.map((l, i) => `<div class="rw${i > k ? ' w' : ''}"><b>${l}</b><span class="m">${i < k ? '다 됐어요' : i === k && job.of ? `${n0(job.got)} / ${n0(job.of)}` : i === k ? '찾는 중' : ''}</span></div>`).join('')}<p class="foot">${o.wait}</p></div></div>`; }
        if (!p) return `<div class="in">${hd(o.name)}${GG.tabs('room', room, [...o.rooms.slice(0, o.nth), ['find', o.seek], ...o.rooms.slice(o.nth)])}${here() ? here()[2]() : entry()}</div>`;
        const A = all(), more = !ex && job && job.shown && same(job.q) !== '' && idx(job.q) === who && job.of > 20;
        const strip = ex ? '예시예요. 사람도 숫자도 지어낸 거예요' : more ? `${n0(job.got)} / ${n0(job.of)}판 읽었어요. ${left()}` : p.all === false && !job ? `최근 ${n0(p.n)}판까지만 읽었어요` : '';
        const under = `${o.under ? o.under(p) : ''}<button class="go" data-a="tab" data-v="num">숫자로 자세히 보기</button><button class="b" data-a="pic">사진으로 보내기</button>${p.all === false && !job && !ex ? '<button class="b" data-a="again">나머지 이어서 읽기</button>' : ''}`;
        const html = `<div class="in">${hd(esc(o.short(p)), '<button class="nv" data-a="other">다른 사람</button>')}${GG.tabs('tab', tab, [['me', '영수증'], ['num', '자세히'], ['vs', '친구 비교'], ...(o.tabs || [])])}${strip ? `<p class="ex">${strip}</p>` : ''}${tab === 'me' ? receipt(lines(p), under) : tab === 'num' ? o.nums(p, A) + (o.from ? `<p class="foot">${o.from}</p>` : '') : tab === 'vs' ? vs() : o.view(tab, p, !!ex)}</div>`;
        fresh = false; return html;
      },
      drawn() {
        for (const e of document.querySelectorAll('.cols,.cal')) e.onpointerover = v => { const b = v.pointerType === 'mouse' && v.target.closest('button'); if (b) see(b); };
        // 막대는 손가락보다 가늘어서, 누른 채로 옆으로 밀면 하나씩 지나가며 보여 줘요
        for (const e of document.querySelectorAll('.cols')) e.onpointermove = v => { if (v.pointerType === 'mouse') return; const h = document.elementFromPoint(v.clientX, e.getBoundingClientRect().top + 60), b = h && h.closest('.cols button'); if (b && b.parentNode === e && !b.classList.contains('on')) see(b); };
        const i = $('#nick'); if (i) i.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('[data-a=find]').click(); } };
        const a = $('#age'); if (a) { const f = () => { const v = GG.lim(parseInt(a.value, 10) || 0, 0, 99), p = cur(); if (!p || (p.age || 0) === (v < 5 ? 0 : v)) return; p.age = v < 5 ? 0 : v; if (!ex) keep(); GG.draw(); }; a.oninput = () => { if (a.value.length === 2) { a.blur(); f(); } }; a.onchange = f; }
        if (o.drawn) o.drawn();
      },
      tick: o.tick,
      act: {
        room(v) { room = v; wrong = ''; if (o.onroom) o.onroom(v); },
        find() { const v = o.clean($('#nick').value); if (!v) { GG.toast('이름을 적어요'); $('#nick').focus(); return false; } last = $('#nick').value.trim(); wrong = ''; const i = idx(v); if (i >= 0) { show(i); read(L[i].by || v, true); } else { GG.mark(); read(v); } },
        sample() { ex = SAMPLE[o.id](); show(0); }, who(v) { const p = all()[v]; if (who == null) { show(+v); if (!(on && !on[o.id]) && Date.now() - p.got > 36e5) read(p.by || p.nm, true); } else { who = +v; tab = 'me'; fresh = true; paint(); } },
        cut() { cut = !cut; if (!L.length) cut = false; }, drop(v) { const x = L.splice(+v, 1)[0]; keep(); if (!L.length) cut = false; GG.toast(`${GG.J(x.nm, '을', '를')} 지웠어요`, 0, () => { L.splice(+v, 0, x); keep(); }); }, again() { read(cur().by || cur().nm, true); job.quiet = false; },
        other() { if (tab !== 'me') tab = 'me'; GG.back(); return false; }, tab(v) { tab = v; fresh = false; paint(); }, by(v) { by = +v; }, see(v, b) { see(b); return false; }, pic() { const p = cur(); photo(lines(p), o.short(p)); return false; }, ...send, ...(o.act ? o.act({ cur, all, ex: () => !!ex }) : {}),
      },
    });
  }
  const best = (nm, t) => `${GG.J(nm, '이', '가')} ${t}`;
  const age = p => `<label class="agei"><span>${p.age ? '나이' : '나이를 넣으면 인생에서 얼마인지 나와요'}</span><input id="age" inputmode="numeric" maxlength="2" value="${p.age || ''}" aria-label="나이" autocomplete="off"></label>`;
  return { game, ui, bars, cols, says, receipt, best, age, n0, pc, hrs, ymd, md, kst, WD, DAY };
})();
