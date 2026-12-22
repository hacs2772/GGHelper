/* 라이어 게임: 한 명만 낱말을 몰라요. 폰을 돌려 보고 한마디씩 설명해요 */
{
const W = {
  음식: '김밥 수박 라면 붕어빵 피자 미역국 솜사탕 만두 떡볶이 비빔밥 삼겹살 치킨 냉면 짜장면 딸기 바나나 옥수수 고구마 계란말이 된장찌개 햄버거 초밥 팥빙수 호떡 아이스크림 식빵 김치 파인애플 순대 도넛 감자튀김 복숭아 샌드위치 삼계탕 군밤 송편 포도 돈가스 핫도그 요구르트',
  동물: '펭귄 기린 고슴도치 문어 캥거루 부엉이 하마 다람쥐 코끼리 호랑이 토끼 거북이 악어 돌고래 상어 여우 늑대 원숭이 낙타 판다 앵무새 공작 개구리 뱀 나비 꿀벌 개미 달팽이 해파리 불가사리 얼룩말 고릴라 코뿔소 오리 까마귀 두더지 수달 박쥐 타조 햄스터',
  장소: '놀이터 도서관 찜질방 공항 수영장 편의점 캠핑장 영화관 병원 학교 미용실 우체국 놀이공원 동물원 박물관 시장 바닷가 지하철역 주유소 노래방 은행 경찰서 소방서 식물원 스키장 목욕탕 빵집 꽃집 농장 등대 기차역 버스 정류장 옥상 엘리베이터 결혼식장 야구장 서점 세탁소 휴게소 치과',
  물건: '우산 냉장고 칫솔 자전거 베개 손전등 리모컨 돋보기 가위 거울 세탁기 선풍기 안경 양말 모자 시계 지갑 열쇠 텔레비전 카메라 연필 지우개 풍선 비누 수건 냄비 젓가락 청소기 헤드폰 사다리 망치 빗자루 텐트 촛불 단추 달력 저금통 신발끈 이불 줄넘기',
  직업: '소방관 요리사 의사 경찰관 선생님 가수 농부 어부 화가 과학자 우주비행사 간호사 배우 운동선수 미용사 제빵사 택시기사 조종사 기자 변호사 판사 마술사 사진작가 수의사 목수 군인 집배원 약사 개그맨 작가 축구선수 해녀 통역사 경호원 치과의사 버스기사 사육사 모델 지휘자 잠수부',
  놀이: '숨바꼭질 줄다리기 공기놀이 윷놀이 제기차기 연날리기 가위바위보 보물찾기 눈싸움 축구 농구 야구 배드민턴 탁구 볼링 수영 스키 스케이트 태권도 씨름 등산 낚시 캠핑 번지점프 달리기 양궁 골프 배구 팽이치기 딱지치기 썰매 그네 시소 미끄럼틀 퍼즐 맞추기 종이접기 물총놀이 술래잡기 훌라후프 롤러스케이트',
};
// 두 낱말짜리 이름은 다시 붙여요
const list = t => W[t].replace('버스 정류장', '버스_정류장').replace('퍼즐 맞추기', '퍼즐_맞추기').split(' ').map(x => x.replace('_', ' '));
const TOP = Object.keys(W), blank = { st: 'set', n: 5, topic: '음식', now: '음식', word: '', liar: 0, first: 0, i: 0, end: 0, rung: 0, used: {} };
let s = Object.assign({}, blank, GG.load('liar', {}));
const deal = () => {
  const t = s.topic === '아무거나' ? TOP[GG.R(TOP.length)] : s.topic, all = list(t);
  let u = s.used[t] || []; if (u.length >= all.length) u = [];
  const left = all.filter(w => !u.includes(w)), w = left[GG.R(left.length)]; // 나온 낱말은 다 돌 때까지 다시 안 나와요
  s.used[t] = [...u, w]; Object.assign(s, { st: 'deal', i: 0, now: t, word: w, liar: GG.R(s.n), first: GG.R(s.n), rung: 0 });
};
GG.add({
  id: 'liar', name: '라이어 게임', cat: '모임', find: '라이어게임 거짓말 낱말 단어', keep: () => GG.save('liar', s), people: () => s.n,
  step: () => s.st + s.i,
  view() {
    const h = GG.head('라이어 게임', s.st === 'set' ? '' : '<button class="nv" data-a="set">처음으로</button>'); let b;
    if (s.st === 'set') b = `<div class="phl" ${GG.pic('liar.jpg')}></div><div class="card">${GG.step('사람', s.n, 'n', '명')}${GG.nameBtn}</div><div class="card"><h3>무엇으로 할까요?</h3><div class="whos w1">${[...TOP, '아무거나'].map(t => `<button class="who${t === s.topic ? ' on' : ''}" aria-pressed="${t === s.topic}" data-a="topic" data-v="${t}">${t}</button>`).join('')}</div></div><div class="card"><h3>이렇게 해요</h3><p>한 명만 낱말을 몰라요. 폰을 돌려 보고, 돌아가며 낱말을 한마디로 설명해요. 누가 모르는 척하는지 찾아요.</p></div><div class="dock"><button class="go" data-a="deal">시작하기</button></div>`;
    else if (s.st === 'deal') b = GG.pass(s.i, s.n, s.i === s.liar ? '라이어' : s.word, s.i === s.liar ? `낱말을 몰라요. 아는 척해요 (${s.now})` : '라이어에게 들키지 않게 설명해요', s.word.length > 4 && s.i !== s.liar ? 'long' : '');
    else if (s.st === 'talk') b = `<div class="card stage"><h1>${GG.esc(GG.nm(s.first))}부터 한마디씩</h1><p class="m">낱말을 말하지 말고 설명해요. 주제는 ${s.now}</p><div class="big" id="tm">${left()}</div><div class="stack" style="margin-top:16px"><button class="b" data-a="more">1분 더</button><button class="go" data-a="show">라이어 보기</button></div></div>`;
    else b = `<div class="card stage"><p class="m" style="margin:0">라이어는</p><h1 style="font-size:46px">${GG.esc(GG.nm(s.liar))}</h1><p class="m">낱말은 "${s.word}"였어요. 라이어가 낱말을 맞히면 라이어가 이겨요</p><button class="go" data-a="deal">한 판 더</button></div>`;
    return `<div class="in">${h}${b}</div>`;
  },
  act: {
    bump(v) { s.n = GG.lim(s.n + +v, 3, 12); }, topic(v) { s.topic = v; }, deal, set() {
      const old = { ...s }, t = Date.now(); s.st = 'set';
      if (old.st !== 'end') GG.toast('하던 판을 그만뒀어요', 0, () => { if (old.end) old.end += Date.now() - t; s = old; });
    }, show() { s.st = 'end'; },
    next() { if (++s.i >= s.n) { s.st = 'talk'; s.end = Date.now() + 180000; GG.wakeSound(); } },
    more() { s.end = Math.max(Date.now(), s.end) + 60000; s.rung = 0; GG.wakeSound(); },
  },
  tick(n, on) {
    if (s.st !== 'talk') return; const t = GG.$('#tm'); if (on && t) t.textContent = left();
    if (on && !s.rung && n >= s.end) { s.rung = 1; GG.beep(); GG.speak('시간이 다 됐어요. 라이어를 골라요'); GG.save('liar', s); }
  },
  css: `[data-g=liar] .secret{background:#fbfaf5;color:#222;box-shadow:0 1px 0 #0002,0 8px 22px #0002;border-radius:1px}[data-g=liar] .secret b{background:none;color:#444}
[data-g=liar] .secret.open b{font:clamp(76px,25vw,100px)/1.05 "GG Pen",cursive;color:#1f2844}[data-g=liar] .secret.long b{font-size:clamp(56px,17vw,72px)}[data-g=liar] .secret.open span{color:#555}`,
});
function left() { return GG.mmss(Math.max(0, Math.ceil((s.end - Date.now()) / 1000))); }
}
