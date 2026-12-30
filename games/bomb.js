/* 폭탄 돌리기: 주제에 맞는 말을 하고 폰을 넘겨요. 언제 터질지는 아무도 몰라요 */
{
const Q = `과일 이름|채소 이름|바다에 사는 것|빨간색인 것|노란색인 것|초록색인 것|하얀 것|까만 것|동그란 것|네모난 것|길쭉한 것|냉장고에 있는 것|교실에 있는 것|화장실에 있는 것|부엌에 있는 것|가방에 넣는 것|주머니에 들어가는 것|편의점에서 파는 것|문구점에서 파는 것|시장에서 파는 것|나라 이름|우리나라 도시 이름|산 이름이나 강 이름|외국 도시 이름|네 발로 걷는 동물|날아다니는 것|다리가 여섯 개보다 많은 것|털이 있는 동물|아이스크림 맛|라면에 넣어 먹는 것|김밥에 들어가는 것|비빔밥에 들어가는 것|피자에 올라가는 것|국이나 찌개 이름|빵 이름|과자 종류|마시는 것|매운 음식|차가운 음식|아침에 먹는 것|명절에 먹는 것|운동 이름|공으로 하는 운동|악기 이름|탈것 이름|직업 이름|병원에 있는 것|소방서에 있는 것|놀이공원에서 타는 것|바닷가에서 하는 것|비 오는 날 생각나는 것|겨울에 하는 것|여름에 하는 것|잠들기 전에 하는 것|아침에 일어나서 하는 것|주말에 하고 싶은 것|선물로 받고 싶은 것|엄마가 자주 하는 말|선생님이 자주 하는 말|두 글자 낱말|세 글자 낱말|네 글자 낱말|거꾸로 해도 말이 되는 낱말|소리를 흉내 내는 말|모양을 흉내 내는 말|몸의 한 부분|옷 종류|신발 종류|꽃 이름|나무 이름|새 이름|물고기 이름|벌레 이름|뜨거운 것|차가운 것|부드러운 것|무거운 것|시끄러운 것|냄새나는 것|물에 뜨는 것|전기로 움직이는 것|바퀴가 있는 것|구멍이 있는 것|손으로 돌리는 것|종이로 만든 것|나무로 만든 것|유리로 만든 것|보드게임 이름|영어 낱말|3의 배수`.split('|');
const FIRST = '기차 나무 바다 우산 사과 고기 가위 시계 의자 모자 토끼 노래 구두 자두 하마 포도 다리 주사 라디오 비누 가지 수박 강아지 도시 이사 소나기 마루 피자 거미 휴지 사자 나비 지구 우유 호수 영화 화분 분수 아기 과자 부자 상자 의사 가수 교사 시장 장미 미소 전화 지도 도로 배구 농구 축구 친구 가구 야구 동화 만화 국화 무지개 조개 번개 베개 날개 안개 주전자 그림자 고구마 치마 이마 아버지 편지 반지 바지 돼지 단추 고추 배추 대추 국수 박수 옥수수 대문 신문 질문 비행기 세탁기 냉장고 창고 사진 공원 병원 정원 학교 교실 거실 화장실 수건 물건 동전 사전 자전거 보석 방석 참외 주사위 바위 거위'.split(' '), CH = 'ㄱㄴㄷㅁㅂㅅㅇㅈㅎ', LEN = [[12, 25], [20, 45], [35, 75]];
const blank = { st: 'set', mode: 0, n: 4, len: 1, word: '', used: [], end: 0, pts: [], r: 0, hit: -1 };
let s = Object.assign({}, blank, GG.load('bomb', {})), last = 0;
const nm = i => GG.esc(GG.nm(i)), HOW = ['화면에 나온 것을 하나 말하고 폰을 옆 사람에게 넘겨요. 앞에서 나온 말은 안 돼요', '앞 사람 말의 마지막 글자로 시작하는 낱말을 말하고 넘겨요', '아무 말 없이 돌리기만 해요. 음악을 틀고 하면 더 재밌어요'];
function light() {
  let L = s.mode === 1 ? FIRST : Q, u = s.used.filter(x => L.includes(x)); if (u.length >= L.length) u = []; const left = L.filter(x => !u.includes(x)); let w = left[GG.R(left.length)]; s.used = [...u, w];
  if (s.mode === 0 && GG.R(5) === 0) w = `${CH[GG.R(CH.length)]}으로 시작하는 낱말`; if (s.mode === 2) w = '돌려요!';
  const [a, b] = LEN[s.len]; Object.assign(s, { st: 'play', word: w, hit: -1, end: Date.now() + (a + Math.random() * (b - a)) * 1000 });
}
const table = () => `<ul class="bt">${[...Array(s.n).keys()].sort((a, b) => s.pts[a] - s.pts[b]).map(i => `<li><span>${nm(i)}</span><b>${s.pts[i]}번</b></li>`).join('')}</ul>`;
GG.add({
  id: 'bomb', name: '폭탄 돌리기', man: [2, 12], cat: '모임', find: '시한폭탄 끝말잇기 벌칙 돌리기 주제 말하기', keep: () => GG.save('bomb', s), people: () => s.n, step: () => s.st + s.r, leave() { if (s.st === 'play') { s.st = 'ready'; s.end = 0; GG.save('bomb', s); } },
  view() {
    const h = x => GG.head('폭탄 돌리기', x || ''), end = '<button class="nv" data-a="set">처음으로</button>';
    if (s.st === 'set') return `<div class="in">${h()}<div class="phl" ${GG.pic('bomb.jpg')}></div>${GG.tabs('mode', s.mode, [[0, '주제 말하기'], [1, '끝말잇기'], [2, '그냥 돌리기']])}<div class="card"><p>${HOW[s.mode]}</p></div><div class="card">${GG.step('사람', s.n, 'n', '명')}${GG.seg('터지는 시간', 'len', s.len, [[0, '짧게'], [1, '보통'], [2, '길게']])}<div style="margin-top:8px">${GG.nameBtn}</div>${GG.loud()}</div><div class="dock"><button class="go" data-a="start">시작하기</button></div></div>`;
    if (s.st === 'ready') return `<div class="in">${h(end)}<div class="card stage"><h1>멈춰 있어요</h1><p class="m">준비되면 새 폭탄에 불을 붙여요</p></div><div class="dock"><button class="go" data-a="next">불 붙이기</button></div></div>`;
    if (s.st === 'play') return `<div class="bm"><div class="in">${h(end)}<div class="bw ${s.word.length > 9 ? 'sm' : ''}"><span>${['이것을 말해요', '이 낱말부터 이어 가요', ''][s.mode]}</span><b>${s.word}</b></div><div class="bp" ${GG.pic('bomb.jpg')}></div><p>말했으면 얼른 옆 사람에게 넘겨요</p></div></div>`;
    if (s.hit < 0) return `<div class="bm pop"><div class="in">${h(end)}<h1>펑!</h1><p>누가 들고 있었어요?</p>${GG.whos(s.n, 'hit')}</div></div>`;
    return `<div class="in">${h(end)}<div class="card stage"><h1>${nm(s.hit)}에게서 터졌어요</h1><p class="m">${s.r}번째 판</p><button class="b" data-a="fix">사람을 잘못 골랐어요</button></div><div class="card"><h3>터진 횟수</h3>${table()}</div><div class="dock"><button class="go" data-a="next">다음 폭탄</button></div></div>`;
  },
  act: {
    mode(v) { s.mode = +v; }, len(v) { s.len = +v; }, bump(v) { s.n = GG.lim(s.n + +v, 2, 12); }, start() { GG.wakeSound(1); s.pts = Array(s.n).fill(0); s.r = 0; light(); }, next() { GG.wakeSound(1); light(); },
    hit(v) { s.hit = +v; s.pts = s.pts.map((p, i) => i === +v ? p + 1 : p); s.r++; }, fix() { s.pts = s.pts.map((p, i) => i === s.hit ? p - 1 : p); s.r--; s.hit = -1; }, set() { const o = { ...s }; s.st = 'set'; if (o.r) GG.toast('처음으로 왔어요', 0, () => { s = o; if (s.st === 'play') { s.st = 'ready'; s.end = 0; } }); },
  },
  tick(n, on) { if (s.st !== 'play' || !on) return; if (n - last > 900) { last = n; GG.blip(420, .04, .16); } if (n >= s.end) { s.st = 'boom'; s.end = 0; s.hit = -1; GG.beep(); GG.buzz([500, 100, 500]); GG.save('bomb', s); GG.draw(1); } },
  css: `
.bm{min-height:calc(100dvh - var(--st));background:var(--bg);margin-bottom:calc(-28px - env(safe-area-inset-bottom,0px))}.bm .in{display:flex;flex-direction:column;min-height:calc(100dvh - var(--st))}.bw{--mute:#646464;display:flex;flex-direction:column;justify-content:center;gap:8px;min-height:36vh;margin:0 -16px;padding:18px 14px;background:#f8f6ef;border-bottom:1px solid var(--line);text-align:center}.bw b{font:clamp(54px,17vw,84px)/1.05 "GG Pen",cursive;color:#1f2844;word-break:keep-all}.bw.sm b{font-size:clamp(44px,13vw,62px)}.bw span{color:var(--mute)}
.bp{flex:1;min-height:180px;margin:0 -16px;background:#222 center/cover}.bm .bp+p{padding:14px 0;text-align:center;font-weight:600}
.pop{background:#b3261e;color:#fff}.pop .hd{background:#b3261eee;border-color:#ffffff55}.pop .nv{color:#fff}.pop .nv::before{background:#ffffff2e}.pop h1{font:clamp(130px,44vw,200px)/1 "GG Pen",cursive;text-align:center;margin:3vh 0 0}.pop p{text-align:center;font-size:20px;font-weight:600;margin-bottom:18px}.pop .who{background:#ffffff2e;min-height:64px;font-size:18px}
.bt{list-style:none;margin:0;padding:0}.bt li{display:flex;justify-content:space-between;padding:11px 0;border-bottom:1px solid var(--line)}.bt li:last-child{border:0}`,
});
}
