/* 마피아: 폰이 사회자. 역할을 몰래 나눠 주고, 밤마다 순서를 말로 알려 줘요
   밤에는 모두 눈을 감으니까 저절로 넘어가요. 경찰 · 의사가 이미 나갔어도 똑같이 말하고 기다려서 티가 안 나요 */
{
const ROLE = { 마피아: '밤에 한 명을 골라요. 들키지 마세요', 경찰: '밤마다 한 명이 마피아인지 알아봐요', 의사: '밤마다 한 명을 지켜 줘요', 군인: '밤에 마피아가 골라도 한 번은 버텨요', 정치인: '투표를 가장 많이 받아도 안 나가요', 시민: '낮에 마피아를 찾아요' };
const NIGHT = { maf: ['마피아', '내보낼 사람을 골라요', 'pol'], pol: ['경찰', '궁금한 사람을 골라요', 'doc'], doc: ['의사', '지켜 줄 사람을 골라요', 'day'] };
const MORE = ['군인', '정치인'], plus = () => s.n < 7 ? [] : MORE.filter(r => s.more[r]); // 일곱 명부터 넣을 수 있는 역할
const blank = { st: 'set', n: 7, maf: 2, more: {}, hit: 0, role: [], i: 0, out: [], night: 1, kill: null, pick: null, seen: null, due: 0, to: '', msg: '', end: 0, rung: 0 };
let s = Object.assign({}, blank, GG.load('mafia', {}));
const nm = i => GG.esc(GG.nm(i)), save = () => GG.save('mafia', s), eun = w => GG.J(w, '은', '는');
const alive = r => s.role.some((x, i) => x === r && !s.out[i]);
const winner = () => { const a = s.role.filter((_, i) => !s.out[i]), m = a.filter(r => r === '마피아').length; return !m ? '시민' : m * 2 >= a.length ? '마피아' : ''; };
function go(st) {
  Object.assign(s, { st, pick: null, seen: null, due: 0 });
  if (st === 'sleep') { s.due = Date.now() + 7000; s.to = 'maf'; GG.speak('밤이 됐어요. 모두 눈을 감아요'); }
  if (NIGHT[st]) {
    const [r, what] = NIGHT[st]; GG.speak(`${eun(r)} 눈을 떠요. ${what}`);
    if (!alive(r)) { s.due = Date.now() + 8000 + GG.R(5000); s.to = 'shut'; }
  }
  if (st === 'day') {
    const saved = s.kill == null || s.kill === s.save, tough = !saved && s.role[s.kill] === '군인' && !s.hit, safe = saved || tough; if (tough) s.hit = 1; if (!safe) s.out[s.kill] = 1;
    s.msg = tough ? '군인이 마피아를 막아 냈어요' : safe ? '밤사이 아무도 안 나갔어요' : `${GG.J(GG.nm(s.kill), '이', '가')} 나갔어요`;
    GG.speak(`아침이 됐어요. 모두 눈을 떠요. ${s.msg}`); Object.assign(s, { end: Date.now() + 180000, rung: 0 }); if (winner()) s.st = 'over';
  }
}
// 눈 감기 → 잠깐 쉬고 → 다음 사람
function shut(st) { const [r, , to] = NIGHT[st]; Object.assign(s, { st: 'gap', msg: `${eun(r)} 눈을 감아요`, due: Date.now() + 4500, to, pick: null, seen: null }); GG.speak(s.msg); }
const left = () => GG.mmss(Math.max(0, Math.ceil((s.end - Date.now()) / 1000)));
const moon = `<div class="phl" style="background-image:url(photos/mafia.jpg);margin-top:-26px;margin-bottom:22px"></div>`;
GG.add({
  id: 'mafia', name: '마피아', man: [5, 12], cat: '모임', dark: true, find: '사회자 시민 경찰 의사', keep: save, people: () => s.n, step: () => s.st + s.i + (s.seen != null),
  view() {
    let b;
    if (s.st === 'set') b = `<div class="phl" ${GG.pic('mafia.jpg')}></div><div class="card">${GG.step('사람', s.n, 'n', '명')}${GG.step('마피아', s.maf, 'maf', '명')}<p class="m" style="margin:4px 0 12px">경찰 1명, 의사 1명, ${plus().map(r => r + ' 1명, ').join('')}시민 ${s.n - s.maf - 2 - plus().length}명</p>${GG.nameBtn}</div><div class="card"><h3>역할 더 넣기</h3>${MORE.map(r => GG.seg(r, 'role', s.n >= 7 && !!s.more[r], [[0, '빼기'], [1, '넣기']], r, s.n < 7 ? '일곱 명부터' : '') + `<p class="m">${ROLE[r]}</p>`).join('')}</div><div class="card"><h3>이렇게 해요</h3><p>폰을 돌려 가며 자기 역할을 몰래 봐요. 다 보면 폰을 가운데 놓아요. 폰이 말로 순서를 알려 줘서 사회자가 없어도 돼요.</p><p style="margin-top:8px">마피아를 모두 내보내면 시민이 이겨요. 남은 사람의 절반이 마피아면 마피아가 이겨요.</p><p class="m" style="margin-top:10px">${GG.canTalk() ? '소리를 켜 주세요. 아이폰은 옆의 무음 스위치도 꺼요' : '이 폰은 말을 못 해요. 한 명이 화면을 읽어 주세요'}</p></div><div class="dock"><button class="go" data-a="deal">역할 나누기</button></div>`;
    else if (s.st === 'deal') b = GG.pass(s.i, s.n, s.role[s.i], ROLE[s.role[s.i]], s.role[s.i] === '마피아' ? 'red' : '');
    else if (s.st === 'ready') b = `<div class="card stage">${moon}<h1>폰을 가운데 놓아요</h1><p class="m">소리를 키우고, 준비되면 눌러요</p><button class="go" data-a="night">첫 번째 밤 시작</button></div>`;
    else if (s.st === 'sleep') b = `<div class="card stage">${moon}<p class="m" style="margin:0">${s.night}번째 밤</p><h1>모두 눈을 감아요</h1><p class="m">조금 있으면 저절로 넘어가요</p></div>`;
    else if (s.st === 'gap') b = `<div class="card stage">${moon}<h1>${s.msg}</h1></div>`;
    else if (NIGHT[s.st]) {
      const [r, what] = NIGHT[s.st], here = alive(r);
      b = `<div class="card stage"><p class="m" style="margin:0">${s.night}번째 밤</p><h1>${eun(r)} 눈을 떠요</h1>${s.seen != null ? `<h1 class="ans">${GG.J(nm(s.seen), '은', '는')} ${s.role[s.seen] === '마피아' ? '마피아예요' : '마피아가 아니에요'}</h1><button class="go" data-a="shut">봤어요. 눈 감기</button>` : here ? `<p class="m">${what}</p>${GG.whos(s.n, 'pick', s.pick, s.out)}<button class="go" data-a="ok" ${s.pick == null ? 'disabled' : ''}>정했어요</button>` : '<p class="m">잠깐 기다려요</p>'}</div>`;
    }
    else if (s.st === 'day') b = `<div class="card stage"><h1>${GG.esc(s.msg)}</h1><p class="m">누가 마피아일까요? 이야기하고 투표해요</p><div class="big" id="tm">${left()}</div><div class="stack" style="margin-top:16px"><button class="b" data-a="more">1분 더</button><button class="go" data-a="vote">투표하기</button></div></div>`;
    else if (s.st === 'vote') b = `<div class="card stage"><h1>누가 나가요?</h1><p class="m">표를 가장 많이 받은 사람을 눌러요</p>${GG.whos(s.n, 'pick', s.pick, s.out)}<div class="stack"><button class="go" data-a="gone" ${s.pick == null ? 'disabled' : ''}>${s.pick == null ? '사람을 골라요' : GG.J(nm(s.pick), '이', '가') + ' 나가요'}</button><button class="b" data-a="stay">아무도 안 나가요</button></div></div>`;
    else if (s.st === 'told') b = `<div class="card stage"><h1>${GG.esc(s.msg)}</h1><p class="m">이제 다시 밤이 돼요</p><button class="go" data-a="night">다음 밤으로</button></div>`;
    else b = `<div class="card stage">${winner() === '마피아' ? moon : ''}<h1>${GG.J(winner() || '시민', '이', '가')} 이겼어요!</h1><p class="m">${GG.esc(s.msg)}</p><div class="rolls">${s.role.map((r, i) => `<div class="${r === '마피아' ? 'mf' : ''}"><span>${nm(i)}</span><b>${r}</b></div>`).join('')}</div><button class="go" data-a="set">한 판 더</button></div>`;
    return `<div class="in">${GG.head('마피아', (s.st === 'set' || s.st === 'over' ? '' : '<button class="nv" data-a="set">처음으로</button>') + GG.voiceBtn())}${b}</div>`;
  },
  act: {
    bump(v, b) { if (b.dataset.k === 'n') s.n = GG.lim(s.n + +v, 5, 12); else s.maf += +v; s.maf = GG.lim(s.maf, 1, Math.floor((s.n - 1) / 3)); },
    deal() { const r = GG.mix([...Array(s.n)].map((_, i) => i < s.maf ? '마피아' : i === s.maf ? '경찰' : i === s.maf + 1 ? '의사' : plus()[i - s.maf - 2] || '시민')); s = { ...blank, n: s.n, maf: s.maf, more: s.more, role: r, out: [], st: 'deal' }; },
    role(v, b) { s.more = { ...s.more, [b.dataset.k]: +v }; },
    next() { if (++s.i >= s.n) s.st = 'ready'; }, set() {
      GG.hush(); const old = s, t = Date.now(); s = { ...blank, n: s.n, maf: s.maf, more: s.more, out: [] };
      if (old.st !== 'over') GG.toast('하던 판을 그만뒀어요', 0, () => { const d = Date.now() - t; if (old.due) old.due += d; if (old.end) old.end += d; s = old; });
    },
    night() { if (s.st === 'told') s.night++; GG.wakeSound(1); go('sleep'); },
    pick(v) { s.pick = +v === s.pick ? null : +v; },
    ok() { if (s.st === 'maf') s.kill = s.pick; if (s.st === 'doc') s.save = s.pick; if (s.st === 'pol') { s.seen = s.pick; return; } shut(s.st); },
    shut() { shut('pol'); }, vote() { s.st = 'vote'; s.pick = null; }, more() { s.end = Math.max(Date.now(), s.end) + 60000; s.rung = 0; },
    gone() {
      const i = s.pick; if (s.role[i] === '정치인') { s.msg = `${GG.J(GG.nm(i), '은', '는')} 정치인이라 안 나가요`; s.st = 'told'; GG.speak(s.msg); return; }
      s.out[i] = 1; s.msg = `${GG.J(GG.nm(i), '은', '는')} ${s.role[i] === '마피아' ? '마피아였어요' : '마피아가 아니었어요'}`; s.st = winner() ? 'over' : 'told'; GG.speak(s.msg + (winner() ? `. ${GG.J(winner(), '이', '가')} 이겼어요` : '')); },
    stay() { s.msg = '아무도 안 나갔어요'; s.st = 'told'; },
  },
  tick(n, on) {
    if (!on) return;
    if (s.due && n >= s.due) { s.due = 0; if (s.to === 'shut') shut(s.st); else { if (s.to === 'maf') { s.kill = null; s.save = null; } go(s.to); } save(); GG.draw(1); }
    if (s.st === 'day') { const t = GG.$('#tm'); if (t) t.textContent = left(); if (!s.rung && n >= s.end) { s.rung = 1; save(); GG.beep(); GG.speak('시간이 다 됐어요. 투표해요'); } }
  },
  css: `.ans{margin:22px 0!important;font-size:32px!important}.rolls{margin-bottom:18px;border-top:1px solid var(--line)}.rolls div{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--line)}.rolls b{font-weight:600}.rolls .mf b{color:var(--red)}`,
});
}
