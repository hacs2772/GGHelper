/* 스타 빌드 (스타크래프트 1): 시간마다 무엇을 지을지 말로 알려 줘요
   순서 · 인구수: Liquipedia (CC BY-SA), 시간: scripts/build-sc.py 로 계산한 어림값. 게임 그림 · 로고는 쓰지 않아요 */
{
// n 이름, r 종족, v 상대, d 설명, w 일꾼, s [초, 인구수, 할 일, 덧붙일 말]
const SB=[
{"n":"시즈 탱크 더블","r":"테란","v":"프로토스","d":"탱크로 지키면서 앞마당을 먹어요","w":"SCV","s":[[55,9,"서플라이 디팟"],[95,12,"배럭"],[95,12,"리파이너리","다 지으면 SCV 3기를 가스에"],[130,15,"서플라이 디팟"],[145,16,"팩토리"],[195,0,"머신 샵","팩토리가 다 지어지면 바로"],[205,21,"앞마당 커맨드"],[220,0,"시즈 탱크","머신 샵이 다 지어지면 바로"],[220,24,"서플라이 디팟"],[230,25,"시즈 모드 개발"]]},
{"n":"원배럭 더블","r":"테란","v":"저그","d":"배럭 하나 짓고 빠르게 앞마당","w":"SCV","s":[[55,9,"서플라이 디팟"],[85,11,"배럭"],[135,15,"앞마당 커맨드"]]},
{"n":"포지 더블","r":"프로토스","v":"저그","d":"캐논으로 막으면서 앞마당을 먹어요","w":"프로브","s":[[50,8,"파일런"],[85,11,"포지"],[135,15,"앞마당 넥서스"],[145,16,"파일런"],[160,17,"게이트웨이"],[175,18,"포토 캐논"],[185,19,"어시밀레이터","다 지으면 프로브 3기를 가스에"],[200,20,"사이버네틱스 코어"],[210,22,"질럿"]]},
{"n":"노게이트 더블","r":"프로토스","v":"테란","d":"아주 빠르게 앞마당. 초반 공격은 조심","w":"프로브","s":[[50,8,"파일런"],[115,13,"앞마당 넥서스"],[130,14,"게이트웨이"],[145,15,"어시밀레이터","다 지으면 프로브 3기를 가스에"],[160,17,"게이트웨이"],[175,17,"사이버네틱스 코어"],[190,17,"질럿"],[200,21,"파일런"],[225,21,"드라군 2기"],[245,25,"드라군 사거리 업"],[255,27,"파일런"],[275,27,"드라군 2기"]]},
{"n":"3해처리 뮤탈","r":"저그","v":"테란","d":"돈을 많이 벌고 뮤탈리스크로 흔들어요","w":"드론","s":[[55,9,"오버로드"],[100,12,"해처리"],[120,11,"스포닝 풀"],[160,13,"해처리"],[165,12,"익스트랙터","다 지으면 드론 3기를 가스에"],[175,0,"저글링 2마리","스포닝 풀이 다 지어지면 바로"],[195,16,"오버로드"],[210,0,"레어","가스 100이 모이면 바로"],[235,21,"익스트랙터","다 지으면 드론 3기를 가스에"],[245,0,"저글링 발업","가스 100이 모이면 바로"],[265,24,"오버로드"],[285,0,"스파이어","레어가 되면 바로"],[335,0,"오버로드 3기","스파이어가 반쯤 지어지면. 뮤탈 인구를 미리 만들어요"],[360,0,"뮤탈리스크 9기","스파이어가 다 지어지면 바로"]]},
{"n":"12스포닝풀","r":"저그","v":"저그","d":"안전하게 시작해서 스파이어까지","w":"드론","s":[[55,9,"오버로드"],[90,12,"스포닝 풀"],[95,12,"익스트랙터","다 지으면 드론 3기를 가스에"],[135,11,"해처리"],[160,0,"저글링 6마리","스포닝 풀이 다 지어지면 바로"],[170,0,"저글링 발업","가스 100이 모이면 바로"],[190,0,"레어","가스 100이 모이면 바로"],[250,0,"스파이어","레어가 되면 바로"]]}];
let race = GG.load('star', '테란'), b = null, t = 0, run = false, last = 0, said = -1;
const at = () => { const s = SB[b].s; let i = -1; s.forEach((x, j) => { if (x[0] <= t) i = j; }); return i; };
function paint() {
  if (!GG.$('#nw')) return; const B = SB[b], s = B.s, i = at(), c = s[i], n = s[i + 1], same = c ? s.filter(x => x[0] === c[0]) : [];
  GG.$('#ck').textContent = GG.mmss(t);
  GG.$('#nw').innerHTML = c ? `<p>지금${c[1] ? ` · 인구 ${c[1]}` : ''}</p><h1>${same.map(x => x[2]).join('<br>')}</h1><p>${same.length < 2 && c[3] || B.w + ' 계속 뽑아요'}</p>` : t || run ? `<p>지금</p><h1>${B.w} 계속</h1><p>다음 건물까지 일꾼만 뽑아요</p>` : `<h1>게임이 시작되면 아래 버튼을 눌러요</h1><p>그때부터 시간을 재서 할 일을 말해 줘요</p>`;
  GG.$('#nx').innerHTML = n ? `<span>다음: ${n[2]}</span><b>${Math.max(0, Math.ceil(n[0] - t))}초 뒤</b>` : '<span>빌드 끝! 이제 상대를 보면서 해요</span>';
  document.querySelectorAll('#tl li').forEach((e, j) => { e.className = c && s[j][0] === c[0] ? 'cur' : j < i ? 'past' : ''; });
  if (run && i > said) { said = i; GG.speak(same.map(x => x[2]).join(', ')); }
}
GG.add({
  id: 'star', name: '스타 빌드', big: '스타<br>빌드', hue: '#3a3f4a', cat: 'PC', dark: true, find: '스타크래프트 테란 프로토스 저그 빌드오더', step: () => String(b),
  leave() { run = false; }, back() { if (b == null) return false; b = null; run = false; GG.draw(1); return true; }, drawn() { if (b != null) paint(); },
  view() {
    if (b == null) return `<div class="in">${GG.head('스타 빌드')}${GG.tabs('race', race, [['테란', '테란'], ['프로토스', '프로토스'], ['저그', '저그']])}${SB.map((x, i) => x.r === race ? `<button class="bd" data-a="build" data-v="${i}"><b>${x.n}</b><span>${x.d}</span><em>${x.v} 상대</em></button>` : '').join('')}<p class="foot">스타크래프트 1, 가장 빠름 기준이에요. 순서와 인구수는 <a href="https://liquipedia.net/starcraft/" target="_blank" rel="noopener">Liquipedia</a>(CC BY-SA)를 따랐어요. 시간은 생산 시간과 자원으로 계산한 어림값이라 10~15초쯤 다를 수 있어요. 블리자드와 관계없는 앱이에요.</p></div>`;
    const B = SB[b];
    return `<div class="in">${GG.head(B.n, GG.voiceBtn())}<div class="clk"><button data-a="move" data-v="-5" aria-label="5초 뒤로">−5초</button><b id="ck">${GG.mmss(t)}</b><button data-a="move" data-v="5" aria-label="5초 앞으로">+5초</button></div><div class="nowb" id="nw"></div><div id="nx"></div><div class="two" style="margin-bottom:12px"><button class="b" data-a="${t && !run ? 'zero' : 'list'}">${t && !run ? '0초부터' : '다른 빌드'}</button><button class="go" data-a="run">${run ? '멈추기' : t ? '이어서' : '게임 시작!'}</button></div><div class="card" style="padding:0"><ol class="tl" id="tl">${B.s.map(x => `<li><span>${GG.mmss(x[0])}</span><span>${x[1] ? '인구 ' + x[1] : ''}</span>${x[2]}</li>`).join('')}</ol></div></div>`;
  },
  act: {
    race(v) { race = v; GG.save('star', v); }, build(v) { b = +v; t = 0; run = false; said = -1; GG.mark(); }, list() { b = null; run = false; }, zero() { t = 0; said = -1; },
    run() { run = !run; last = Date.now(); if (run && !t) GG.speak('시작! ' + SB[b].w + ' 계속 뽑아요'); }, move(v) { t = Math.max(0, t + +v); if (v < 0) said = Math.min(said, at()); },
  },
  tick(n, on) { if (!on || !run) return; t += (n - last) / 1000; last = n; paint(); },
  css: `
.bd{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 10px;align-items:center;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line);padding:15px 0}
.bd b{font-size:18px;font-weight:600}.bd span{color:var(--mute);font-size:14px;grid-column:1}.bd em{font-style:normal;grid-row:1/3;grid-column:2;font-size:14px}
.nowb{padding:14px 0 18px;min-height:168px;display:grid;align-content:center}
.nowb h1{font-size:clamp(38px,11.5vw,50px);letter-spacing:-.045em;line-height:1.12}.nowb p{font-size:16px;color:var(--mute)}
.clk{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);margin:0 -16px;padding:6px 16px}
.clk b{font-size:48px;font-weight:300;letter-spacing:-.03em;line-height:1.2;font-variant-numeric:tabular-nums}
.clk button{min-width:60px;height:46px;padding:0 6px;border:1px solid var(--edge);border-radius:3px;background:none;font-size:16px}
#nx{display:flex;justify-content:space-between;gap:10px;padding:13px 16px;margin:0 -16px 14px;background:var(--soft);font-weight:600}#nx b{color:var(--red);white-space:nowrap}
.tl{list-style:none;margin:0;padding:0}
.tl li{display:grid;grid-template-columns:3em 3.6em minmax(0,1fr);gap:8px;padding:9px 0;border-bottom:1px solid var(--line);align-items:baseline}
.tl li:last-child{border:0}.tl span{color:var(--mute);font-variant-numeric:tabular-nums;font-size:15px}.tl .past{opacity:.45}.tl .cur{font-weight:700}.tl .cur span{color:var(--ink)}`,
});
}
