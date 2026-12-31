/* GGHelper 뼈대: 첫 화면(게임 고르기), 화면 바꾸기, 뒤로 가기, 저장, 창, 이름, 말하기.
   게임은 games/*.js 가 GG.add({...}) 로 하나씩 끼워 넣어요. 더하는 법은 docs/add-game.md */
const GG = (() => {
  const $ = s => document.querySelector(s), app = $('#app'), root = document.documentElement;
  const games = [], by = {}, CATS = ['PC', '카드', '화투', '주사위', '모임', '도구'];
  let cur = null, spot = false;

  /* ---------- 게임 끼우기 ----------
     id 주소와 저장 이름 · name 이름 · cat 종류(CATS 중 하나) · find 찾을 때 쓸 다른 이름 · photo 첫 화면 사진 · big 사진 대신 크게 쓸 이름(두 줄)과 hue 바탕색 · dark 어두운 화면인지
     css 이 게임만의 모양 · view() 화면 글 · act {버튼 이름(v, 버튼)} · step() 바뀌면 맨 위로 올릴 화면 이름
     data ['hunt'] id 말고 더 쓰는 저장 이름 (망가지면 같이 지워요)
     enter() 들어올 때 · leave() 나갈 때 · back() 뒤로 가기를 직접 처리했으면 true · tick(지금, 보이는지) 0.2초마다 */
  // man [가장 적은 사람, 가장 많은 사람]: 첫 화면의 "몇 명?"으로 고를 때 써요
  const add = g => { games.push(g); by[g.id] = g; };
  // 지금 연 게임의 모양만 켜요. 게임이 수십 개여도 이름이 서로 부딪히지 않아요
  const look = document.head.appendChild(document.createElement('style'));

  /* ---------- 저장: 이 폰 안에만 ---------- */
  const PRE = 'gghelper.v1', mem = {}, kk = k => k ? PRE + '.' + k : PRE;
  const load = (k, d) => { try { const s = kk(k) in mem ? mem[kk(k)] : localStorage.getItem(kk(k)); const v = s == null ? d : JSON.parse(s); return v == null ? d : v; } catch (e) { return d; } };
  const drop = k => { delete mem[kk(k)]; try { localStorage.removeItem(kk(k)); } catch (e) { } };
  // 한글도 되는 글자 ↔ 코드
  const b64 = t => { let s = ''; for (const c of new TextEncoder().encode(t)) s += String.fromCharCode(c); return btoa(s); }, unb64 = t => new TextDecoder().decode(Uint8Array.from(atob(t), c => c.charCodeAt(0)));
  const save = (k, v) => { const s = JSON.stringify(v); mem[kk(k)] = s; try { localStorage.setItem(kk(k), s); } catch (e) { } };

  /* ---------- 자주 쓰는 것 ---------- */
  const R = n => Math.floor(Math.random() * n);
  const mix = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = R(i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const pic = f => `style="background-image:url(photos/${f})"`;
  const die = n => `<img src="photos/die${n}.png" alt="${n}" width="118" height="118">`;
  // 무거운 파일은 쓸 때만 읽어요 (요트 표 · QR · 롤과 메이플 월드 자료). 못 읽으면 다음에 다시
  const got = {}, need = src => got[src] = got[src] || new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = () => ok(); e.onerror = () => { e.remove(); delete got[src]; no(Error(src)); }; document.head.append(e); });
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const buzz = n => { try { navigator.vibrate && navigator.vibrate(n || 8); } catch (e) { } };
  const head = (t, x = '') => `<div class="hd"><button class="nv" data-a="home"><svg viewBox="0 0 12 20" width="11" height="19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2L2.5 10l7.5 8"/></svg>게임</button><h2>${t}</h2>${x}</div>`;
  const step = (l, v, k, u = '') => `<div class="stp"><span>${l}</span><button data-a="bump" data-v="-1" data-k="${k}" aria-label="${l} 줄이기">−</button><b>${v}${u}</b><button data-a="bump" data-v="1" data-k="${k}" aria-label="${l} 늘리기">+</button></div>`;
  // 하나 고르기: 지금 무엇인지 한눈에 보이게. 켜고 끄는 것은 스위치로, 말이 길면 아랫줄에 넓게
  const OFF = /^(끄기|없이|빼기)$/;
  const seg = (l, a, now, L, k = '', no = '', wide = 0) => L.length === 2 && OFF.test(L[0][1]) ? `<div class="sgr"><span>${l}${no ? `<small>${no}</small>` : ''}</span><button class="sw" role="switch" data-a="${a}" data-v="${+now === L[1][0] ? L[0][0] : L[1][0]}"${k ? ` data-k="${k}"` : ''} aria-checked="${+now === L[1][0]}" aria-label="${l}" ${no ? 'disabled' : ''}><i></i></button></div>` : `<div class="sgr${wide ? ' wide' : ''}"><span>${l}${no ? `<small>${no}</small>` : ''}</span><div role="group">${L.map(([v, t]) => `<button data-a="${a}" data-v="${v}"${k ? ` data-k="${k}"` : ''} class="${+now === v ? 'on' : ''}" aria-pressed="${+now === v}" ${no ? 'disabled' : ''}>${t}</button>`).join('')}</div></div>`;
  const tabs = (a, now, L) => `<div class="tabs">${L.map(([v, l]) => `<button data-a="${a}" data-v="${v}" class="${String(now) === String(v) ? 'on' : ''}"${String(now) === String(v) ? ' aria-current="true"' : ''}>${l}</button>`).join('')}</div>`;
  // 우리 서버(api/)에 묻기. body 가 있으면 보내기
  const ask = async (p, body) => { const r = await fetch('api/' + p, { cache: 'no-store', ...(body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}) }); const js = /json/.test(r.headers.get('content-type') || ''); if (r.status === 401 && js && (await r.json()).why === 'lock') lockUp(); if (!r.ok || !js) throw Error(r.status); return r.json(); };
  /* 친구 비밀번호: 서버가 401을 주면 앱을 덮어요. 폰마다 한 번만 적고(쿠키), 서버가 꺼져 있으면 묻지 않아요.
     화면만 가리는 거라 진짜로 막는 것은 서버예요: 비밀번호 없이는 api/ 를 못 써요 */
  function lockUp() {
    if ($('#lk')) return; save('lock', 1); app.inert = true;
    const e = document.body.appendChild(Object.assign(document.createElement('form'), { id: 'lk', noValidate: true })); e.innerHTML = '<h1>GGHelper</h1><label for="pw">친구 비밀번호</label><input class="ip" id="pw" maxlength="40" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"><p class="er" role="alert"></p><button class="go">들어가기</button><p class="foot">이 폰에서는 한 번만 적으면 돼요. 모르면 앱을 알려 준 친구에게 물어봐요.</p>';
    const i = $('#pw'), b = e.querySelector('button'), say = t => { e.querySelector('.er').textContent = t; }; i.focus({ preventScroll: true });
    e.onsubmit = async v => {
      v.preventDefault(); if (b.disabled) return; if (!i.value.trim()) { say('비밀번호를 적어요'); return i.focus(); } b.disabled = true; say('');
      try { const r = await ask('login', { pw: i.value }); if (r.ok) { drop('lock'); return location.reload(); } say(r.why === 'many' ? '너무 많이 틀렸어요. 15분 뒤에 다시 해요' : '비밀번호가 달라요. 다시 적어요'); i.select(); } catch (x) { say('지금 서버에 닿지 않아요. 조금 뒤에 다시 눌러요'); } b.disabled = false;
    };
  }
  // 켤 때 한 번 물어봐요: 비밀번호가 있는 서버인지, 이 폰이 벌써 적었는지
  const knock = () => { if (load('lock', 0)) lockUp(); if (/^https?:$/.test(location.protocol) && window.top === window) ask('on').then(r => { save('on', r); const e = $('#lk'); if (load('lock', 0)) drop('lock'); if (e) { e.remove(); app.inert = false; } }, () => { }); };
  // back 을 주면 "되돌리기" 버튼이 같이 나와요. 지우거나 처음으로 갈 때는 꼭 줘요
  let toastT, oops = null, toastN = 0;
  const toast = (t, ms = 2600, back = null) => {
    const e = $('#toast'); e.textContent = t; oops = back; toastN++;
    if (back) { const b = document.createElement('button'); b.dataset.a = 'oops'; b.textContent = '되돌리기'; e.append(b); ms = 7000; }
    e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => e.hidden = true, ms);
  };

  /* ---------- 같이 하는 사람 이름 (점수판 · 마피아 · 라이어가 같이 써요) ---------- */
  const NMAX = 12; let names = load('names', []); if (!Array.isArray(names)) names = [];
  const nm = i => (names[i] || '').trim() || `${i + 1}번`;
  // 받침이 있으면 앞의 것, 없으면 뒤의 것: J('민지', '이', '가') → 민지가
  const J = (w, a, b) => { const c = w.replace(/&#(\d+);$/, (_, n) => String.fromCharCode(n)).slice(-1).charCodeAt(0); const has = c >= 0xac00 && c <= 0xd7a3 ? (c - 0xac00) % 28 > 0 : /[013678lmnrLMNR]$/.test(w); return w + (has ? a : b); };
  const whos = (n, a, on, off) => `<div class="whos">${[...Array(n)].map((_, i) => `<button class="who${on === i ? ' on' : ''}${off && off[i] ? ' off' : ''}" ${off && off[i] || !a ? 'disabled' : ''} data-a="${a}" data-v="${i}">${esc(nm(i))}</button>`).join('')}</div>`;
  const nameBtn = '<button class="b" data-a="names">이름 적기</button>';
  let nameN = NMAX;
  function editNames(n) {
    nameN = n;
    sheet(shead('이름 적기', '한 번 적으면 다른 게임에서도 그대로 써요', '다 됐어요') + `<div class="nms">${[...Array(n)].map((_, i) => `<label>${i + 1}<input data-name="${i}" maxlength="6" value="${esc(names[i] || '')}" placeholder="${i + 1}번" aria-label="${i + 1}번 이름" autocomplete="off" enterkeyhint="${i < n - 1 ? 'next' : 'done'}"></label>`).join('')}</div>`, { top: true });
  }

  /* ---------- 폰 돌려 보기 (마피아 · 라이어): 카드를 꾹 누르는 동안만 보여요 ---------- */
  let hid = null;
  function pass(i, n, big, small, cls = '') {
    hid = { big, small, cls };
    return `<div class="pass"><p class="m">${n}명 중 ${i + 1}번째</p><h1>${esc(nm(i))}에게 폰을 주세요</h1><button class="secret" id="sec"><b>꾹 누르면 보여요</b></button><button class="go" data-a="next" id="secok" disabled>카드를 먼저 봐요</button></div>`;
  }
  const peek = on => {
    const s = $('#sec'); if (!s || !hid || s.classList.contains('open') === on) return;
    s.className = 'secret' + (on ? ' open ' + hid.cls : ''); s.innerHTML = on ? `<b>${hid.big}</b><span>${hid.small}</span>` : '<b>꾹 누르면 보여요</b>';
    if (!on) { const k = $('#secok'); k.disabled = false; k.textContent = '봤어요'; }
  };
  document.addEventListener('pointerdown', e => { if (e.target.closest('#sec')) peek(true); });
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => peek(false));
  document.addEventListener('keydown', e => { if (e.target.id === 'sec' && (e.key === ' ' || e.key === 'Enter')) peek(true); });
  document.addEventListener('keyup', () => peek(false));
  document.addEventListener('contextmenu', e => { if (e.target.closest('#sec')) e.preventDefault(); });

  /* ---------- 말하기 · 소리 ---------- */
  let voice = load('voice', true);
  const canTalk = () => 'speechSynthesis' in window;
  const speak = t => { if (!voice || !canTalk()) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; speechSynthesis.speak(u); } catch (e) { } };
  const hush = () => { try { speechSynthesis.cancel(); } catch (e) { } };
  const voiceBtn = () => canTalk() ? `<button class="nv" data-a="voice">소리 ${voice ? '켜짐' : '꺼짐'}</button>` : '';
  let ac = null; // 아이폰은 버튼을 누를 때 한 번 켜 둬야 나중에 소리가 나요
  // need = 소리가 꼭 나야 하는 게임(폭탄 · 타이머): 아이폰이 무음이어도 나게 해요. 대신 폰에서 듣던 음악은 멈출 수 있어요
  let dull = 0; const newSound = () => new (window.AudioContext || window.webkitAudioContext)();
  const wakeSound = need => { H(() => { if (navigator.audioSession) navigator.audioSession.type = need ? 'playback' : 'auto'; }); H(() => { ac = ac || newSound(); }); hearAgain(); };
  // 전화가 오거나 다른 앱에 다녀오면 아이폰이 소리를 멈춰 둬요. 돌아왔을 때 · 화면을 누를 때 다시 켜고, 그래도 안 켜지면 새로 만들어요
  const hearAgain = tap => { if (!ac) return; if (ac.state === 'running') { dull = 0; return; } H(() => { if (tap && ++dull > 2) { dull = 0; const old = ac; ac = newSound(); old.close(); } else { const p = ac.resume(); if (p && p.catch) p.catch(() => { }); } }); };
  const beep = () => { buzz([200, 100, 200, 100, 200]); if (!ac) return; try { for (let i = 0; i < 4; i++) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .28; o.frequency.value = 880; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .22); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .24); } } catch (e) { } };

  // 소리가 중요한 게임의 첫 화면에: 아이폰은 무음이면 앱 소리가 안 나요
  const loud = () => iOS ? '<p class="m" style="margin-top:10px">소리가 안 나면 아이폰 옆의 무음 스위치를 꺼요</p>' : '';
  // 짧은 소리 한 번 (초읽기 · 째깍)
  const blip = (f = 1200, d = .05, v = .2) => { if (!ac) return; try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .02); } catch (e) { } };

  /* ---------- 창 ---------- */
  const ov = $('#ov'), sh = $('#sh'); let onhide = null;
  const shead = (t, sub, btn = '닫기') => `<div class="shh"><div><h2>${t}</h2>${sub ? `<p class="m">${sub}</p>` : ''}</div>${btn ? `<button class="nv" data-a="close">${btn}</button>` : ''}</div>`;
  function sheet(html, o = {}) { const g = ov.hidden ? null : seen(sh); sh.innerHTML = html; sh.classList.toggle('tall', !!o.tall); ov.classList.toggle('top', !!o.top); if (ov.hidden) { mark(); sh.scrollTop = 0; } ov.hidden = false; if (g) glide(sh, g); }
  const EASE = 'cubic-bezier(.32,.72,0,1)';
  // 다시 그려도 고르는 칸과 스위치가 미끄러지듯 움직이게: 그리기 전 자리(seen)를 기억했다가 새 그림에서 이어 줘요
  const PICK = '.sgr div .on,.sw', seen = r => calm() ? null : [...r.querySelectorAll(PICK)].map(e => ({ k: e.dataset.a + e.dataset.k, x: e.offsetLeft, w: e.offsetWidth, c: e.getAttribute('aria-checked') }));
  const glide = (r, S) => { if (S) H(() => [...r.querySelectorAll(PICK)].forEach((e, i) => {
    const o = S[i]; if (!o || o.k !== e.dataset.a + e.dataset.k) return; const c = e.getAttribute('aria-checked'), T = { pseudoElement: '::before', duration: 260, easing: EASE };
    if (c) { if (c !== o.c) e.firstElementChild.animate([{ transform: `translate(${c === 'true' ? 2 : 22}px,2px)` }, {}], T); return; }
    const d = o.x - e.offsetLeft; if (d) e.animate([{ left: 3 + d + 'px', right: 3 + e.offsetWidth - o.w - d + 'px' }, {}], T);
  })); };
  // 게임을 열면 오른쪽에서, 첫 화면으로 가면 왼쪽에서 들어와요. 손으로 밀어서 뒤로 갈 때는 폰이 하니까 안 해요
  const enter = x => { if (!calm()) H(() => app.animate([{ transform: `translateX(${x}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: EASE })); };
  // 닫을 때: 창은 바로 없애고, 똑같은 그림만 잠깐 남겨서 아래로 내려보내요 (누를 수 없고 읽히지도 않아요)
  function bye() {
    if (calm() || ov.classList.contains('top') || document.hidden) return; for (const e of document.querySelectorAll('.bye')) e.remove();
    const g = ov.cloneNode(true), s = g.firstElementChild, y = sh.scrollTop; const I = sh.querySelectorAll('input,textarea'); g.querySelectorAll('input,textarea').forEach((e, i) => { e.value = I[i].value; }); for (const e of [g, ...g.querySelectorAll('*')]) for (const k of ['id', 'data-a', ...e.matches('input,textarea') ? Object.keys(e.dataset).map(k => 'data-' + k) : []]) e.removeAttribute(k); g.classList.add('bye', 'st'); g.inert = true; g.setAttribute('aria-hidden', 'true');
    s.style.setProperty('--y', (parseFloat(sh.style.transform.slice(11)) || 0) + 'px'); s.style.transform = ''; document.body.append(g); s.scrollTop = y; s.offsetHeight; g.classList.remove('st'); setTimeout(() => g.remove(), 280);
  }
  // 창 위쪽을 잡고 내리면 닫혀요. 조금만 내리면 제자리로
  let pull = null;
  sh.addEventListener('pointerdown', e => { if (e.isPrimary && !ov.classList.contains('top') && e.target.closest('.shh') && !e.target.closest('button,input,a')) pull = { y: e.clientY, t: e.timeStamp, d: 0, v: 0 }; });
  addEventListener('pointermove', e => { if (!pull || !e.isPrimary) return; const d = Math.max(0, e.clientY - pull.y); pull.v = (d - pull.d) / Math.max(1, e.timeStamp - pull.t); pull.t = e.timeStamp; pull.d = d; sh.style.transform = pull.d ? `translateY(${pull.d}px)` : ''; });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => {
    if (!pull || !e.isPrimary) return; const { d, v, t: t0 } = pull, fast = d > 30 && v > .4 && e.timeStamp - t0 < 90; pull = null;
    if (t === 'pointerup' && (d > 110 || fast)) ACT.close(); else if (d) { sh.style.transform = ''; if (!calm()) sh.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 250, easing: EASE }); }
  });
  function close() { if (ov.hidden) return; bye(); pull = null; sh.style.transform = ''; ov.hidden = true; sh.innerHTML = ''; if (cur && cur.onclose) cur.onclose(); }

  /* ---------- 화면 바꾸기와 뒤로 가기 ----------
     첫 화면 → 게임 → (창) 순서로 기록을 쌓아서, 폰의 뒤로 가기가 창 닫기 → 첫 화면 순서로 움직여요 */
  const H = f => { try { f(); } catch (e) { } };
  H(() => { history.scrollRestoration = 'manual'; }); // 어디로 갈지는 우리가 정해요
  const base = () => location.href.split('#')[0];
  // 뒤로 가기 한 번을 쓸 자리 만들기 (창 · 인원 고르기)
  function mark() { if (!spot) { spot = true; H(() => history.pushState({ g: cur ? cur.id : '', s: 1 }, '')); } }
  function go(id) { if (!by[id] || cur) return; spot = false; H(() => history.pushState({ g: id }, '', base() + '#' + id)); show(id); enter(70); }
  // 화면 안의 버튼으로 뒤로 가기. 빠르게 두 번 눌러도 한 번만 가요
  let busy = false;
  function back() { if (busy) return; if (!spot) { if (cur && cur.back) cur.back(); return; } busy = true; setTimeout(() => { busy = false; }, 600); H(() => history.back()); }
  function home() { const st = history.state; show(''); enter(-70); spot = false; if (st && st.g) H(() => history.go(st.s ? -2 : -1)); }
  addEventListener('popstate', () => {
    busy = false;
    const st = history.state || {}, id = st.g || (history.state ? '' : location.hash.slice(1)), was = spot; spot = !!st.s;
    if (!ov.hidden) return close();
    if (was && !st.s && cur && cur.back && cur.back()) return;
    if (was && !st.s && id === (cur ? cur.id : '')) return H(() => history.back());
    if (id !== (cur ? cur.id : '')) show(by[id] ? id : '');
  });
  function show(id) {
    close(); hush(); $('#toast').hidden = true;
    if (cur && cur.leave) cur.leave();
    cur = by[id] || null; if (cur) { q = ''; save('last', cur.id); save('recent', [cur.id, ...recent().filter(x => x !== cur.id)].slice(0, 8)); }
    look.textContent = cur && cur.css || '';
    tone(); root.dataset.g = id;
    document.title = cur ? `${cur.name} · GGHelper` : 'GGHelper 게임 도우미';
    hurt = false; if (cur && cur.enter) try { cur.enter(); } catch (e) { ouch(e); }
    draw(1); // 첫 화면도 맨 위부터: 별표와 방금 한 게임이 맨 앞에 있어요
  }
  // 저장해 둔 것이 망가져서 게임이 안 열릴 때: 빈 화면 대신, 그 게임만 새로 시작하는 버튼 (지운 것은 ~ 를 붙여 남겨 둬요)
  let hurt = false; const ouch = e => { hurt = true; setTimeout(() => { throw e; }); };
  const sick = () => `<div class="in">${head(cur.name)}<div class="card stage"><h1>이 게임이 안 열려요</h1><p class="m">저장해 둔 것이 망가졌어요. 지우고 새로 시작하면 다시 열려요. 다른 게임은 그대로예요</p></div><div class="dock"><button class="go" data-a="mend">새로 시작</button></div></div>`;
  function mend() { for (const k of [cur.id, ...cur.data || []]) { const v = load(k, null); if (v != null) save(k + '~', v); drop(k); } location.reload(); }
  // 옆으로 미는 줄: 다시 그려도 민 자리 그대로, 새로 나온 줄은 고른 것이 보이게
  const ROW = '.tabs,.cp,.sn', rowId = e => { const b = e.querySelector('button'), d = b ? b.dataset : {}; return [e.className, d.a, d.k, b && b.textContent].join('|'); };
  function bring(e) { const o = e.scrollWidth > e.clientWidth && e.querySelector('.on'); if (!o) return; const r = e.getBoundingClientRect(), q = o.getBoundingClientRect(); if (q.right > r.right - 16 || q.left < r.left) e.scrollLeft += q.left - r.left - (r.width - q.width) / 2; }
  function draw(top) {
    // 다시 그려도 누르던 버튼에 그대로 있게 (자판 · 화면 읽기로 쓰는 사람)
    const f = document.activeElement, d = f && app.contains(f) && f.dataset.a ? f.dataset : null, y = scrollY;
    const sx = new Map(top ? [] : [...app.querySelectorAll(ROW)].map(e => [rowId(e), e.scrollLeft])), g = top ? null : seen(app);
    let html = ''; if (!hurt) try { html = cur ? cur.view() : homeView(); } catch (e) { ouch(e); } // 첫 화면이 아니면 다시 살릴 수 있어요
    app.innerHTML = hurt && cur ? sick() : html;
    app.querySelectorAll(ROW).forEach(e => { const x = sx.get(rowId(e)); if (x != null) { if (x) e.scrollLeft = x; } else bring(e); });
    glide(app, g); if (cur && !hurt && cur.drawn) cur.drawn(); if (!cur) { setInstall(); news(); }
    scrollTo(0, top ? 0 : y);
    if (d) { const e = [...app.querySelectorAll(`[data-a="${d.a}"]`)].find(e => e.dataset.v === d.v && e.dataset.k === d.k && e.dataset.i === d.i); if (e) e.focus({ preventScroll: true }); }
  }

  /* ---------- 첫 화면 ---------- */
  let cat = '전체', q = '', men = 0; // men 몇 명이 할지 (0 이면 상관없음)
  // 글자를 자모로 풀어서 찾아요: "홀"을 치는 중인 "호"도, 첫소리만 친 "ㅎㄷ"도 홀덤을 찾아요
  const flat = s => s.toLowerCase().replace(/\s/g, '').normalize('NFKD'), first = s => s.replace(/[\u1161-\u11ff]/g, '');
  const recent = () => { const r = load('recent', null), l = load('last', ''); return Array.isArray(r) ? r : l ? [l] : []; };
  const favs = () => { const f = load('fav', []); return Array.isArray(f) ? f : []; };
  const STAR = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17l-5.4 3 1.1-6.1L3.2 9.6l6.1-.8z"/></svg>';
  const fits = (g, n) => !g.man || n >= g.man[0] && n <= g.man[1];
  // 내 화면: 안 하는 게임(hide), 그림 크기 · 글자 크기 · 화면 색(my). 즐겨찾기(fav)는 놓은 순서대로
  const hides = () => { const h = load('hide', []), F = favs(); return Array.isArray(h) ? h.filter(x => by[x] && !F.includes(x)) : []; };
  const my = () => { const m = load('my', null); return m && typeof m === 'object' ? m : {}; };
  const tile = (g, F, note) => `<div><button data-a="open" data-v="${g.id}" ${g.big ? `class="big" style="background:${g.hue}"` : pic(g.photo || g.id + '.jpg')}>${note ? `<em>${note}</em>` : ''}<b>${g.big || g.name}</b></button><button class="fv" data-a="fav" data-v="${g.id}" aria-pressed="${F.includes(g.id)}" aria-label="${g.name} 즐겨찾기">${STAR}</button></div>`;
  const wall = (L, F, c = '', last) => `<div class="pg${my().three ? ' tri' : ''}${c}">${L.map(g => tile(g, F, g.id === last ? '지난번에 했어요' : '')).join('')}</div>`;
  const more = () => { const n = hides().length; return n ? `<button class="b" data-a="mine" style="margin-top:16px">숨긴 게임 ${n}개 보기</button>` : ''; };
  // 오늘: 써 본 컴퓨터 게임이 알려 줄 것이 있으면 맨 위에 한 줄씩 (게임의 note() 가 한 줄을 돌려줘요. 없으면 빈칸)
  const today = X => { const L = games.filter(g => g.note && !X.includes(g.id)).map(g => { let t = ''; try { t = g.note(); } catch (e) { } return [g, t]; }).filter(x => x[1]); return L.length ? `<div class="sec"><h2>오늘</h2></div><div class="tdy">${L.map(([g, t]) => `<button data-a="open" data-v="${g.id}"><i ${thumb(g)}>${g.big ? g.name[0] : ''}</i><b>${g.name}</b><span>${t}</span></button>`).join('')}</div>` : ''; };
  // 서버에 새 패치 같은 새 소식이 있는지 첫 화면에서 가끔 물어봐요
  let asked = 0; const news = () => { if (Date.now() - asked < 36e5 || !recent().some(x => by[x] && by[x].note)) return; asked = Date.now(); ask('on').then(r => { save('on', r); if (!cur && !q && $('#gl')) $('#gl').innerHTML = grid(); }, () => { }); };
  function grid() {
    const F = favs().filter(x => by[x]), X = hides(), R = recent().filter(x => by[x]), w = flat(q);
    // 찾기 · 종류 · 몇 명으로 고를 때는 한 줄로 죽. 즐겨찾기가 맨 앞이에요. 숨긴 게임도 이름으로 찾으면 나와요
    if (w || men || cat !== '전체') {
      const L = games.filter(g => { if (cat !== '전체' && g.cat !== cat || men && !fits(g, men) || !w && X.includes(g.id)) return false; const n = flat(g.name + ' ' + (g.find || '')); return !w || n.includes(w) || first(n).includes(w); }), at = g => { const f = F.indexOf(g.id); return f < 0 ? 99 : f; };
      if (!w) L.sort((a, b) => at(a) - at(b));
      return L.length ? wall(L, F) + (w ? '' : more()) : `<div class="none"><p>${w ? `"${esc(q.trim())}" 게임은 아직 없어요` : men ? `${men}명이 하는 게임은 여기에 없어요` : '여기 게임은 모두 숨겨 뒀어요'}</p><button class="b" data-a="all">게임 모두 보기</button></div>${w ? '' : more()}`;
    }
    const S = R.filter(x => !F.includes(x) && !X.includes(x)).slice(0, 4), rest = games.filter(g => !F.includes(g.id) && !X.includes(g.id));
    return `${today(X)}<div class="sec"><h2>즐겨찾기</h2><button class="nv" data-a="mine">${F.length ? '순서 바꾸기' : '고르기'}</button></div>${F.length ? wall(F.map(x => by[x]), F, F.length % 2 ? ' odd' : '', R[0]) : `<button class="fh" data-a="mine">${STAR}<span>자주 하는 게임의 별을 눌러요<small>여기 맨 위에 모여요</small></span></button>`}
${S.length ? `<div class="sec"><h2>요즘 한 게임</h2></div><div class="lately">${S.map(x => by[x]).map(g => `<button data-a="open" data-v="${g.id}"><i ${thumb(g)}>${g.big ? g.name[0] : ''}</i>${g.name}</button>`).join('')}</div>` : ''}
${rest.length ? `<div class="sec"><h2>${F.length ? '다른 게임' : '모든 게임'}</h2></div>${wall(rest, F)}` : ''}${more()}`;
  }
  const thumb = g => g.big ? `style="background:${g.hue}"` : pic(g.photo || g.id + '.jpg');
  /* 내 화면 창: 크기 · 색, 즐겨찾기 순서, 숨기기. 누를 때마다 바로 저장해요 */
  const UP = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  function mineHTML() {
    const F = favs().filter(x => by[x]), X = hides(), m = my(), row = (g, i) => `<li${X.includes(g.id) ? ' class="off"' : ''}><i ${thumb(g)}>${g.big ? g.name[0] : ''}</i><span>${g.name}</span>${i > 0 ? `<button data-a="up" data-v="${g.id}" aria-label="${g.name} 앞으로 옮기기">${UP}</button>` : ''}${i < 0 ? `<button class="w" data-a="hide" data-v="${g.id}" aria-pressed="${X.includes(g.id)}">${X.includes(g.id) ? '다시 보이기' : '숨기기'}</button>` : ''}<button class="st" data-a="fav" data-v="${g.id}" aria-pressed="${i >= 0}" aria-label="${g.name} 즐겨찾기">${STAR}</button></li>`;
    return shead('내 화면', '쓰기 편한 대로 바꿔요', '다 됐어요') + `<div class="card" style="padding-top:0">${canBig() ? seg('글자', 'my', +!!m.big, [[0, '보통'], [1, '크게']], 'big') : ''}${seg('게임 그림', 'my', +!!m.three, [[0, '크게'], [1, '작게']], 'three')}${seg('어두운 화면', 'my', +!!m.dark, [[0, '게임마다'], [1, '늘']], 'dark')}</div>
<div class="card"><h3>즐겨찾기</h3>${F.length ? `<ul class="gl">${F.map((x, i) => row(by[x], i)).join('')}</ul>${F.length > 1 ? '<p class="m" style="margin-top:10px">화살표를 누르면 한 칸 앞으로 가요</p>' : ''}` : '<p class="m">아직 없어요. 아래에서 별을 눌러요</p>'}</div>
<div class="card"><h3>다른 게임</h3><ul class="gl">${games.filter(g => !F.includes(g.id)).map(g => row(g, -1)).join('')}</ul></div>`;
  }
  const mineSheet = () => sheet(mineHTML(), { tall: 1 });
  // 창이 열려 있으면 창도 같이 고쳐요 (보던 자리 그대로)
  const again = () => { draw(); if (!ov.hidden && $('.gl')) { const y = sh.scrollTop; sheet(mineHTML(), { tall: 1 }); sh.scrollTop = y; } };
  // 글자 크게: 폰 화면을 조금 좁은 폭으로 그려서 모두 같이 커지게. 작은 폰은 이미 꽉 차서 안 나와요
  const VP = $('meta[name=viewport]'), VP0 = VP && VP.content, side = () => { const a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height); return matchMedia('(orientation:landscape)').matches ? b : a; };
  const canBig = () => window.top === window && navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) >= 344 && Math.min(screen.width, screen.height) < 600;
  const fit = () => { if (VP) VP.content = my().big && canBig() ? `width=${Math.max(320, Math.round(side() / 1.15))}, viewport-fit=cover` : VP0; };
  H(() => matchMedia('(orientation:landscape)').addEventListener('change', fit));
  const dusk = () => !!my().dark && !(cur && cur.light); // 늘 어둡게. 종이 그림인 점수판은 그대로
  const tone = () => root.classList.toggle('dark', !cur || !!cur.dark || dusk());
  const cats = () => tabs('cat', cat, ['전체', ...CATS.filter(c => games.some(g => g.cat === c))].map(c => [c, c]));
  // 몇 명인지 고르면 할 수 있는 게임만. 못 정하겠으면 하나 골라 줘요
  const menSheet = () => sheet(shead('몇 명이 해요?', '할 수 있는 게임만 보여 줘요') + `<div class="mn">${[...Array(12)].map((_, i) => `<button data-a="men" data-v="${i + 1}" class="${men === i + 1 ? 'on' : ''}" aria-pressed="${men === i + 1}">${i + 1}</button>`).join('')}</div><div class="two"><button class="b" data-a="men" data-v="0">상관없어요</button><button class="go" data-a="lucky">하나 골라 줘요</button></div>`);
  const homeView = () => `<div class="home"><div class="wm"><span>GGHelper</span><button class="nv" data-a="mine">내 화면</button><button class="nv" data-a="invite">친구 초대</button></div><div class="ad" id="ad" hidden></div><div class="fr"><input class="find" id="find" type="search" value="${esc(q)}" placeholder="게임 이름 찾기" aria-label="게임 이름 찾기" autocomplete="off" enterkeyhint="search"><button data-a="howmany" class="${men ? 'on' : ''}">${men ? men + '명' : '몇 명?'}</button></div><div id="ct">${cats()}</div><div id="gl">${grid()}</div><div class="hf"><button class="b" id="inst" data-a="install" hidden>홈 화면에 앱으로 넣기</button><button class="b" data-a="move">기록 옮기기</button></div></div>`;

  /* 홈 화면에 앱으로 넣기 (첫 화면 위쪽 안내 #ad, 맨 아래 버튼 #inst): 안드로이드는 바로 설치 창, 아이폰은 방법 안내, 카톡 안에서 열었으면 인터넷 앱으로 */
  const UA = navigator.userAgent, inKakao = /KAKAOTALK/i.test(UA), iOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let askInstall = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); askInstall = e; setInstall(); });
  addEventListener('appinstalled', () => { askInstall = null; setInstall(); });
  // 네이버 · 인스타 같은 앱 안의 화면에서는 홈 화면에 못 넣어요. 인터넷 앱으로 열게 알려 줘요
  const inOther = /NAVER\(|DaumApps|Instagram|FBAN|FBAV|\bLine\/|Threads|Barcelona/i.test(UA), web = iOS ? '사파리' : '크롬';
  function setInstall() {
    const b = $('#inst'), t = $('#ad'); if (!b) return;
    const m = isApp() || window.top !== window ? '' : inKakao ? 'kakao' : inOther && (iOS || /Android/i.test(UA)) ? 'other' : askInstall ? 'prompt' : iOS ? 'ios' : /Android/i.test(UA) ? 'android' : '';
    b.dataset.mode = m; b.hidden = !m; b.textContent = m === 'kakao' ? '카톡 말고 인터넷 앱으로 열기' : '홈 화면에 앱으로 넣기';
    t.hidden = !m || !!load('noad', 0); if (t.hidden) return;
    t.innerHTML = `<img src="icon-192.png" alt="" width="48" height="48"><p>${m === 'kakao' ? '인터넷으로 열어요' : '앱처럼 써 봐요'}<small>${m === 'kakao' ? '앱으로 넣을 수 있어요' : '홈 화면에 넣어요'}</small></p><button class="go" data-a="install">${m === 'kakao' ? '열기' : '넣기'}</button><button class="nv" data-a="noad">닫기</button>`;
  }
  // 눌러야 하는 버튼의 모양을 그대로 보여 줘요
  const IC = p => `<i><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg></i>`, SHARE = IC('<path d="M8.5 9H6v11.5h12V9h-2.5M12 15V3M8.5 6.3L12 3l3.5 3.3"/>'), PLUS = IC('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>'), DONE = IC('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), DOTS = IC('<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></g>');
  const how = L => `<ol class="how">${L.map(([i, a, b]) => `<li>${i}<p>${a}<small>${b}</small></p></li>`).join('')}</ol>`;
  function install() {
    const m = $('#inst').dataset.mode, t = shead('홈 화면에 앱으로 넣기', '한 번만 하면 앱처럼 열려요'), url = esc(location.origin + location.pathname);
    if (m === 'kakao') { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href); return; }
    if (m === 'prompt' && askInstall) { askInstall.prompt(); askInstall.userChoice.finally(() => { askInstall = null; setInstall(); }); return; }
    if (m === 'other') return sheet(shead(`${web}에서 열어요`, '이 앱 안에서는 홈 화면에 못 넣어요') + `<p class="url">${url}</p><button class="go" data-a="copy" data-v="${url}">주소 복사</button><p class="foot">${J(web, '을', '를')} 열고 주소창에 붙여 넣어요</p>`);
    if (m === 'android') return sheet(t + how([[DOTS, '<b>메뉴</b>를 눌러요', '오른쪽 위에 있어요. 삼성 인터넷은 오른쪽 아래 줄 세 개예요'], [PLUS, '<b>앱 설치</b>나 <b>홈 화면에 추가</b>를 눌러요', '폰마다 이름이 조금 달라요'], [DONE, '<b>설치</b>나 <b>추가</b>를 누르면 끝', '홈 화면의 GGHelper를 눌러서 열어요']]));
    sheet(t + how([[SHARE, '<b>공유</b>를 눌러요', '이 모양이 안 보이면 주소창 옆 메뉴 버튼을 먼저 눌러요'], [PLUS, '<b>홈 화면에 추가</b>를 눌러요', '목록을 위로 올리면 있어요. 없으면 맨 아래 "동작 편집"에서 넣어요'], [DONE, '<b>추가</b>를 누르면 끝', '"웹 앱으로 열기"가 보이면 켜 둬요']]) + '<p class="foot">홈 화면 앱은 기록을 따로 저장해요. 여기에 적은 것이 있으면 먼저 첫 화면 맨 아래 "기록 옮기기"에서 복사해요</p>');
  }
  /* 기록 옮기기: 저장은 주소마다 · 홈 화면 앱마다 따로라서, 주소나 폰을 바꾸면 복사해서 가져가요 */
  const SKIP = /^(last|undo|starrun|on|lock|pics|noad|lold|mev)$|~$/, mine = () => { const o = {}; H(() => { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k === PRE || k.startsWith(PRE + '.')) o[k.slice(PRE.length + 1)] = 1; } }); for (const k in mem) o[k.slice(PRE.length + 1)] = 1; for (const k in o) if (SKIP.test(k)) delete o[k]; else { o[k] = load(k, null); if (k === 'stock' && o[k] && Array.isArray(o[k].L)) o[k] = { ...o[k], L: o[k].L.map(({ h, ...x }) => x) }; } return o; };
  const pack = o => 'GG1.' + b64(JSON.stringify(o));
  // 남이 준 글을 붙여 넣을 수도 있어서, 화면에 끼어들 수 있는 글자는 빼요
  const wash = x => typeof x === 'string' ? x.replace(/[<>"]/g, '') : Array.isArray(x) ? x.map(wash) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [wash(k), wash(v)])) : x;
  const unpack = t => { try { const o = JSON.parse(unb64(t.replace(/\s/g, '').match(/GG1\.([A-Za-z0-9+/=]+)/)[1])), r = {}; for (const k in o) if (/^[a-z]{0,12}$/.test(k) && !SKIP.test(k) && o[k] != null) r[k] = wash(o[k]); return Object.keys(r).length ? r : null; } catch (e) { return null; } };
  const moveSheet = () => sheet(shead('기록 옮기기', '이름, 점수, 내 주식처럼 이 폰에 적은 것을 새 주소나 새 폰으로 가져가요') + '<h3 style="margin-bottom:10px">지금 쓰는 곳에서</h3><button class="go" data-a="pack">기록 복사하기</button><h3 style="margin:24px 0 6px">새로 쓸 곳에서</h3><textarea class="ip" id="mv" rows="3" style="height:auto;padding:12px 14px;resize:none" placeholder="여기를 꾹 눌러 붙여 넣어요" aria-label="복사한 기록" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><p class="er" id="me" role="alert"></p><button class="b" data-a="unpack">기록 넣기</button><p class="foot">같은 게임의 기록은 새로 넣은 것으로 바뀌어요</p>', { top: true });
  function packIt(v, b) {
    const o = mine(); if (!Object.keys(o).some(k => !/^(recent|voice)$/.test(k))) { b.textContent = '아직 적은 기록이 없어요'; return; }
    const t = pack(o), ok = () => { b.textContent = '복사했어요. 새로 쓸 곳에서 붙여 넣어요'; }, no = () => { const e = $('#mv'); e.value = t; e.focus(); e.select(); let y = false; H(() => { y = document.execCommand('copy'); }); if (y) { e.value = ''; ok(); } else b.textContent = '아래 글을 모두 복사해요'; };
    try { navigator.clipboard.writeText(t).then(ok, no); } catch (e) { no(); }
  }
  function unpackIt() {
    const o = unpack($('#mv').value); if (!o) { $('#me').textContent = $('#mv').value.trim() ? '복사한 기록이 아니거나 글이 잘렸어요. 다시 복사해서 넣어 주세요' : '먼저 복사한 기록을 붙여 넣어요'; return; }
    const old = {}; for (const k in o) old[k] = load(k, null); for (const k in o) save(k, o[k]); save('undo', { t: Date.now(), old }); location.reload();
  }
  function moved() {
    const u = load('undo', null); if (!u) return; drop('undo'); if (Date.now() - u.t > 6e4) return;
    toast('기록을 넣었어요', 9000, () => { for (const k in u.old) if (u.old[k] == null) drop(k); else save(k, u.old[k]); location.reload(); });
  }
  function invite() {
    // 지금 열려 있는 주소 그대로 (도메인을 바꿔도 코드는 그대로). 내 PC · 미리보기에서는 QR을 만들지 않아요
    const url = location.origin + location.pathname, ok = /^https?:$/.test(location.protocol) && window.top === window && !/^(localhost|127\.|0\.0\.0\.0|192\.168\.|10\.)/.test(location.hostname);
    if (!ok) return sheet(shead('친구 초대', '') + '<p class="m">내 도메인 주소로 열었을 때 그 주소의 QR이 나와요. 지금은 내 PC나 미리보기 화면이라 만들지 않았어요.</p>');
    if (typeof qrcode === 'undefined') return void need('vendor/qrcode.js').then(() => { if (!cur && ov.hidden) invite(); }, () => toast('인터넷을 확인하고 다시 눌러요'));
    let svg = ''; try { const c = qrcode(0, 'M'); c.addData(url); c.make(); svg = c.createSvgTag(6, 2); } catch (e) { }
    sheet(shead('친구 초대', '친구 폰 카메라로 찍으면 바로 열려요') + `<div class="qr" role="img" aria-label="앱 주소 QR 코드">${svg}</div><p class="url">${url}</p><button class="b" data-a="copy" data-v="${url}">주소 복사</button>${(load('on', null) || {}).pw ? '<p class="foot">친구가 처음 열 때 비밀번호를 물어봐요. 비밀번호도 같이 알려 주세요.</p>' : ''}`);
  }

  /* ---------- 누르기 ---------- */
  const ACT = {
    home, open: go, close, install, invite, mend, move: moveSheet, pack: packIt, unpack: unpackIt,
    cat(v) { cat = v; q = ''; draw(); }, all() { cat = '전체'; q = ''; men = 0; draw(); }, howmany: menSheet, men(v) { men = +v; q = ''; close(); draw(1); },
    // PC 게임과 도구는 빼고, 요즘 안 한 것부터 골라요
    lucky() { const X = hides(), L0 = games.filter(g => !['PC', '도구'].includes(g.cat) && fits(g, men || 4)), L1 = L0.filter(g => !X.includes(g.id)), L = L1.length ? L1 : L0, N = L.filter(g => !recent().includes(g.id)); close(); go(mix(N.length ? N : L)[0].id); },
    oops() { const f = oops, s = cur && cur.step ? cur.step() : 0; oops = null; $('#toast').hidden = true; if (!f) return; f(); if (cur && cur.keep) cur.keep(); draw(!!(cur && cur.step && cur.step() !== s)); },
    fav(v) {
      const old = load('fav', []), F = favs().filter(x => by[x]), on = !F.includes(v), g = by[v]; if (!g) return; save('fav', on ? [...F, v] : F.filter(x => x !== v)); buzz(); again();
      toast(on ? `${J(g.name, '을', '를')} 즐겨찾기에 넣었어요` : `${J(g.name, '을', '를')} 즐겨찾기에서 뺐어요`, on ? 2600 : 0, on ? null : () => { save('fav', old); again(); });
    },
    noad() { save('noad', 1); setInstall(); toast('맨 아래 버튼으로 언제든 넣을 수 있어요', 0, () => { drop('noad'); }); },
    mine: mineSheet, my(v, b) { save('my', { ...my(), [b.dataset.k]: +v }); fit(); tone(); again(); },
    up(v) { const F = favs().filter(x => by[x]), i = F.indexOf(v); if (i < 1) return; F.splice(i, 1); F.splice(i - 1, 0, v); save('fav', F); again(); },
    hide(v) { const X = hides(), on = !X.includes(v), g = by[v]; if (!g) return; save('hide', on ? [...X, v] : X.filter(x => x !== v)); again(); if (on) toast(`${J(g.name, '을', '를')} 숨겼어요`, 0, () => { save('hide', X); again(); }); },
    names() { editNames(cur && cur.people ? cur.people() : NMAX); },
    voice() { voice = !voice; save('voice', voice); if (!voice) hush(); draw(); },
    reload() { location.reload(); },
    copy(v, b) { const no = () => { b.textContent = '길게 눌러 위 주소를 복사해요'; }; try { navigator.clipboard.writeText(v).then(() => { b.textContent = '복사했어요'; }, no); } catch (e) { no(); } },
  };
  document.addEventListener('click', e => {
    if (e.target === ov) return close();
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    const a = b.dataset.a, f = cur && a !== 'mend' && cur.act && cur.act[a];
    if (f) { const s = cur.step ? cur.step() : 0, g = cur, n = toastN; if (f(b.dataset.v, b) !== false && cur === g) { if (g.keep) g.keep(); const moved = g.step && g.step() !== s; if (moved && n === toastN) $('#toast').hidden = true; draw(moved); } return; }
    if (ACT[a]) ACT[a](b.dataset.v, b);
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'find') { q = t.value; if (cat !== '전체') { cat = '전체'; $('#ct').innerHTML = cats(); } $('#gl').innerHTML = grid(); }
    if (t.dataset.name) { names[+t.dataset.name] = t.value; for (let i = 0; i < NMAX; i++) names[i] = names[i] || ''; save('names', names); if (cur) draw(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') return close();
    if (e.key === 'Enter' && e.target.dataset.name && !e.isComposing) { const n = sh.querySelector(`[data-name="${+e.target.dataset.name + 1}"]`); n ? n.focus() : close(); }
    if (e.key === 'Enter' && e.target.id === 'find') e.target.blur();
  });
  setInterval(() => { const n = Date.now(); for (const g of games) if (g.tick) try { g.tick(n, g === cur); } catch (e) { g.tick = null; setTimeout(() => { throw e; }); } }, 200);

  // − + 는 꾹 누르고 있으면 계속 바뀌어요
  let rep = 0; const stop = () => clearTimeout(rep);
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-a="bump"]'); stop(); if (!b) return; const { v, k } = b.dataset;
    rep = setTimeout(function more() { const n = [...app.querySelectorAll('[data-a="bump"]')].find(x => x.dataset.v === v && x.dataset.k === k); if (!n) return; n.click(); rep = setTimeout(more, 110); }, 450);
  });
  for (const t of ['pointerup', 'pointercancel', 'blur', 'scroll']) addEventListener(t, stop);
  document.addEventListener('touchstart', () => { }, { passive: true }); // 아이폰은 이게 있어야 누를 때 버튼 색이 바뀌어요

  // 쓰는 동안 화면이 꺼지지 않게 (지원하는 폰에서만)
  let wake = null;
  async function keepAwake() { try { if (!wake && 'wakeLock' in navigator && document.visibilityState === 'visible') { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch (e) { } }
  document.addEventListener('visibilitychange', () => { keepAwake(); if (document.visibilityState !== 'visible') return; hearAgain(); if (cur && cur.wake) cur.wake(); if (!cur && !q && $('#ov').hidden && $('#gl')) { $('#gl').innerHTML = grid(); news(); } });
  document.addEventListener('pointerdown', () => { keepAwake(); hearAgain(1); }, { passive: true });

  /* ---------- 켜기 ---------- */
  function start(d) {
    if (d && d.mem) Object.assign(mem, d.mem);
    names = load('names', []); if (!Array.isArray(names)) names = [];
    fit(); const id = location.hash.slice(1), st = history.state; spot = !!(st && st.s);
    if (by[id] && !(st && st.g)) { H(() => history.replaceState({}, '', base())); H(() => history.pushState({ g: id }, '', base() + '#' + id)); }
    show(by[id] ? id : ''); moved(); knock();
    if (isApp()) H(() => { const p = navigator.storage && navigator.storage.persist && navigator.storage.persist(); if (p) p.catch(() => { }); }); // 앱으로 넣은 폰에서는 기록을 함부로 지우지 말라고 부탁해요
  }
  const after = f => document.readyState === 'complete' ? f() : addEventListener('load', f, { once: true });
  function boot() {
    const hot = window.claude && window.claude.hot;
    try { hot && hot.snapshot && hot.snapshot(() => ({ mem })); } catch (e) { }
    if (hot && hot.ready) hot.ready(start); else start(hot && hot.data || {});
    H(() => {
      if (!('serviceWorker' in navigator) || window.top !== window || !(location.protocol === 'https:' || location.hostname === 'localhost')) return;
      // 새 버전을 올리면 다음에 열 때 새 sw.js가 자리를 잡아요. 그때 "새 버전이 있어요" (처음 설치 때는 안 띄워요)
      const had = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) $('#upd').hidden = false; });
      after(() => navigator.serviceWorker.register('sw.js').then(r => { try { r.update(); } catch (e) { } }).catch(() => { }));
    });
    // 아래쪽 그림은 맨 위 그림을 다 읽은 다음에 (느린 인터넷에서 첫 화면이 빨리 뜨게)
    after(() => root.classList.remove('late')); setTimeout(() => root.classList.remove('late'), 5000);
  }
  return { add, need, boot, load, save, ask, draw, sheet, shead, close, mark, toast, speak, hush, beep, blip, loud, back, wakeSound, dusk, voiceBtn, canTalk, buzz, calm, R, mix, lim, esc, mmss, pic, die, head, step, seg, tabs, nm, J, whos, nameBtn, NMAX, pass, $, now: () => cur };
})();
