/* 스타 빌드 (스타크래프트 1): 시간마다 무엇을 지을지 말로 알려 줘요
   순서 · 인구수: Liquipedia (CC BY-SA). 9드론 · 9오버풀은 클리앙 강좌, 9투는 sc1hub 글. 시간: scripts/build-sc.py 로 계산한 어림값. 게임 그림 · 로고는 쓰지 않아요 */
{
// n 이름, r 종족, v 상대, d 설명, w 일꾼, s [초, 인구수, 할 일, 덧붙일 말]
const SB=[
{"n":"시즈 탱크 더블","r":"테란","v":"프로토스","d":"탱크로 지키면서 앞마당을 먹어요","w":"SCV","s":[[55,9,"서플라이 디팟"],[95,12,"배럭"],[95,12,"리파이너리","다 지으면 SCV 3기를 가스에"],[130,15,"서플라이 디팟"],[145,16,"팩토리"],[195,0,"머신 샵","팩토리가 다 지어지면 바로"],[205,21,"앞마당 커맨드"],[220,0,"시즈 탱크","머신 샵이 다 지어지면 바로"],[220,24,"서플라이 디팟"],[230,25,"시즈 모드 개발"]]},
{"n":"원배럭 더블","r":"테란","v":"저그","d":"배럭 하나 짓고 빠르게 앞마당","w":"SCV","s":[[55,9,"서플라이 디팟"],[85,11,"배럭"],[135,15,"앞마당 커맨드"]]},
{"n":"포지 더블","r":"프로토스","v":"저그","d":"캐논으로 막으면서 앞마당을 먹어요","w":"프로브","s":[[50,8,"파일런"],[85,11,"포지"],[135,15,"앞마당 넥서스"],[145,16,"파일런"],[160,17,"게이트웨이"],[175,18,"포토 캐논"],[185,19,"어시밀레이터","다 지으면 프로브 3기를 가스에"],[200,20,"사이버네틱스 코어"],[210,22,"질럿"]]},
{"n":"노게이트 더블","r":"프로토스","v":"테란","d":"아주 빠르게 앞마당. 초반 공격은 조심","w":"프로브","s":[[50,8,"파일런"],[115,13,"앞마당 넥서스"],[130,14,"게이트웨이"],[145,15,"어시밀레이터","다 지으면 프로브 3기를 가스에"],[160,17,"게이트웨이"],[175,17,"사이버네틱스 코어"],[190,17,"질럿"],[200,21,"파일런"],[225,21,"드라군 2기"],[245,25,"드라군 사거리 업"],[255,27,"파일런"],[275,27,"드라군 2기"]]},
{"n":"3해처리 뮤탈","r":"저그","v":"테란","d":"돈을 많이 벌고 뮤탈리스크로 흔들어요","w":"드론","s":[[55,9,"오버로드"],[100,12,"해처리"],[120,11,"스포닝 풀"],[160,13,"해처리"],[165,12,"익스트랙터","다 지으면 드론 3기를 가스에"],[175,0,"저글링 2마리","스포닝 풀이 다 지어지면 바로"],[195,16,"오버로드"],[210,0,"레어","가스 100이 모이면 바로"],[235,21,"익스트랙터","다 지으면 드론 3기를 가스에"],[245,0,"저글링 발업","가스 100이 모이면 바로"],[265,24,"오버로드"],[285,0,"스파이어","레어가 되면 바로"],[335,0,"오버로드 3기","스파이어가 반쯤 지어지면. 뮤탈 인구를 미리 만들어요"],[360,0,"뮤탈리스크 9기","스파이어가 다 지어지면 바로"]]},
{"n":"9드론","r":"저그","v":"모든 종족","d":"빠른 저글링으로 먼저 찔러요","w":"드론","s":[[65,9,"스포닝 풀"],[75,9,"익스트랙터","다 지으면 드론 3기를 가스에"],[90,8,"오버로드"],[115,0,"저글링 6마리","스포닝 풀이 다 지어지면 바로. 그 뒤로 저글링 계속"],[145,0,"저글링 발업","가스 100이 모이면 바로. 드론은 다시 미네랄로"],[180,0,"해처리","미네랄 300이 모이면"]]},
{"n":"9오버풀","r":"저그","v":"프로토스","d":"드론을 조금 더 뽑고 저글링으로","w":"드론","s":[[55,9,"오버로드"],[75,9,"스포닝 풀"],[80,8,"익스트랙터","다 지으면 드론 3기를 가스에"],[125,0,"저글링 6마리","스포닝 풀이 다 지어지면 바로. 그 뒤로 저글링 계속"],[145,0,"저글링 발업","가스 100이 모이면 바로. 드론은 다시 미네랄로"],[175,0,"해처리","미네랄 300이 모이면"]]},
{"n":"9투 저글링","r":"저그","v":"프로토스","d":"해처리 둘에서 저글링을 쏟아 내요","w":"드론","s":[[75,9,"해처리"],[95,9,"오버로드"],[115,9,"스포닝 풀"],[145,11,"오버로드"],[165,11,"저글링 계속","스포닝 풀이 다 지어지면 바로. 12마리 넘게 모아서 가요"],[205,19,"해처리","세 번째 기지. 저글링은 계속 뽑아요"]]},
{"n":"12스포닝풀","r":"저그","v":"저그","d":"안전하게 시작해서 스파이어까지","w":"드론","s":[[55,9,"오버로드"],[90,12,"스포닝 풀"],[95,12,"익스트랙터","다 지으면 드론 3기를 가스에"],[135,11,"해처리"],[160,0,"저글링 6마리","스포닝 풀이 다 지어지면 바로"],[170,0,"저글링 발업","가스 100이 모이면 바로"],[190,0,"레어","가스 100이 모이면 바로"],[250,0,"스파이어","레어가 되면 바로"]]}];
// 내가 적은 빌드: 한 줄에 "1:05 스포닝 풀" 처럼
let mine = GG.load('mybuild', []); if (!Array.isArray(mine)) mine = [];
const WORK = { 테란: 'SCV', 프로토스: '프로브', 저그: '드론' }, all = () => [...SB, ...mine], cur = () => all()[b], keepMine = () => GG.save('mybuild', mine);
const parse = t => {
  const L = [], bad = [];
  t.split('\n').map(x => x.trim()).filter(Boolean).forEach(x => { const m = x.match(/^(\d{1,2})\s*[:분]\s*(\d{1,2})\s*초?\s*(?:인구\s*(\d+)\s+)?(.+)$/); if (m && +m[2] < 60) L.push([+m[1] * 60 + +m[2], +(m[3] || 0), m[4].slice(0, 24)]); else bad.push(x); });
  return { s: L.sort((a, c) => a[0] - c[0]), bad };
};
const R3 = ['테란', '저그', '프로토스']; let ed = -1; // 고치는 중인 내 빌드 (-1 이면 새로)
const form = () => { const x = mine[ed]; GG.sheet(GG.shead(x ? '내 빌드 고치기' : '내 빌드 적기', `${race} 빌드로 저장돼요`) + `<label class="m" for="mn">빌드 이름</label><input class="ip" id="mn" maxlength="14" value="${GG.esc(x ? x.n : '')}" placeholder="내 투팩" autocomplete="off"><label class="m" for="mt">한 줄에 하나씩, 시간과 할 일</label><textarea class="ip ta" id="mt" rows="7" placeholder="0:55 서플라이 디팟\n1:35 배럭\n2:25 인구 16 팩토리" spellcheck="false">${GG.esc(x ? x.s.map(y => `${GG.mmss(y[0])} ${y[1] ? `인구 ${y[1]} ` : ''}${y[2]}`).join('\n') : '')}</textarea><p class="er" id="me" role="alert"></p><button class="go" data-a="savemine">저장하기</button>${x ? '<button class="b" data-a="delmine" style="margin-top:8px">이 빌드 지우기</button>' : ''}`, { top: true }); };
let pg = 'build', race = GG.load('star', '테란'), b = null, t = 0, run = false, last = 0, said = -1;
// 게임하는 동안 폰이 앱을 꺼 버려도, 한 시간 안에 다시 열면 그 시간에서 이어 가요
const keep = () => GG.save('starrun', { b, t, run, last, w: Date.now() }), was = GG.load('starrun', {});
if (all()[was.b] && was.t >= 0 && Date.now() - was.w < 36e5) { b = was.b; t = was.t; run = !!was.run; last = was.last; race = cur().r; }
const at = () => { const s = cur().s; let i = -1; s.forEach((x, j) => { if (x[0] <= t) i = j; }); return i; };
function paint() {
  if (!GG.$('#nw')) return; const B = cur(), s = B.s, i = at(), c = s[i], n = s[i + 1], same = c ? s.filter(x => x[0] === c[0]) : [];
  GG.$('#ck').textContent = GG.mmss(t);
  GG.$('#nw').innerHTML = c ? `<p>지금${c[1] ? ` · 인구 ${c[1]}` : ''}</p><h1>${same.map(x => GG.esc(x[2])).join('<br>')}</h1><p>${same.length < 2 && c[3] || B.w + ' 계속 뽑아요'}</p>` : t || run ? `<p>지금</p><h1>${B.w} 계속</h1><p>다음 건물까지 일꾼만 뽑아요</p>` : `<h1>게임이 시작되면 아래 버튼을 눌러요</h1><p>그때부터 시간을 재서 할 일을 말해 줘요</p>`;
  GG.$('#nx').innerHTML = n ? `<span>다음: ${GG.esc(n[2])}</span><b>${Math.max(0, Math.ceil(n[0] - t))}초 뒤</b>` : '<span>빌드 끝! 이제 상대를 보면서 해요</span>';
  document.querySelectorAll('#tl li').forEach((e, j) => { e.className = c && s[j][0] === c[0] ? 'cur' : j < i ? 'past' : ''; });
  if (run && i > said) { said = i; GG.speak(same.map(x => x[2]).join(', ')); }
}
GG.add({
  id: 'star', name: '스타크래프트', big: '스타<br>크래프트', hue: '#3a3f4a', man: [1, 1], cat: 'PC', data: ['mybuild', 'starrun', 'starvs', 'starlog'], dark: true, find: '스타크래프트 스타 빌드 테란 프로토스 저그 빌드오더 유닛 몇 방 전적', step: () => String(b),
  keep, leave() { run = false; pg = 'build'; keep(); }, back() { if (b == null) return false; b = null; run = false; keep(); GG.draw(1); return true; }, drawn() { if (b != null) paint(); },
  note: () => SUNIT.note(),
  view() {
    const top = `<div class="in">${GG.head('스타크래프트')}${GG.tabs('pg', pg, [['build', '빌드'], ['hit', '몇 방?'], ['unit', '유닛'], ['log', '내 전적']])}`;
    if (b == null && pg !== 'build') return `${top}${pg === 'hit' ? SUNIT.hit() : pg === 'unit' ? SUNIT.list() : SUNIT.log(r => all().filter(x => x.r === r).map(x => x.n))}</div>`;
    if (b == null) return `${top}${GG.seg('', 'race', R3.indexOf(race), R3.map((x, i) => [i, x]), '', '', 1).replace('<span></span>', '')}${all().map((x, i) => x.r === race ? `<button class="bd" data-a="build" data-v="${i}"><b>${GG.esc(x.n)}</b><span>${x.my ? `내가 적은 빌드, ${x.s.length}단계` : x.d}</span><em>${x.my ? '내 빌드' : x.v + ' 상대'}</em></button>` : '').join('')}<button class="b" data-a="write" style="margin-top:16px">내 빌드 적기</button><p class="foot">스타크래프트 1, 가장 빠름 기준이에요. 순서와 인구수는 <a href="https://liquipedia.net/starcraft/" target="_blank" rel="noopener">Liquipedia</a>(CC BY-SA)를 따랐고, 9드론과 9오버풀은 <a href="https://www.clien.net/service/board/lecture/13822361" target="_blank" rel="noopener">클리앙 강좌</a>, 9투는 <a href="https://sc1hub.com/boards/zvspboard/readPost?postNum=10" target="_blank" rel="noopener">sc1hub 글</a>을 따랐어요. 시간은 생산 시간과 자원으로 계산한 어림값이라 10~15초쯤 다를 수 있어요. 블리자드와 관계없는 앱이에요.</p></div>`;
    const B = cur();
    return `<div class="in">${GG.head(GG.esc(B.n), (B.my && !run ? '<button class="nv" data-a="fix">고치기</button>' : '') + GG.voiceBtn())}<div class="clk"><button data-a="move" data-v="-5" aria-label="5초 뒤로">−5초</button><b id="ck">${GG.mmss(t)}</b><button data-a="move" data-v="5" aria-label="5초 앞으로">+5초</button></div><div class="nowb" id="nw"></div><div id="nx"></div><div class="two" style="margin-bottom:12px"><button class="b" data-a="${t && !run ? 'zero' : 'list'}">${t && !run ? '0초부터' : '다른 빌드'}</button><button class="go" data-a="run">${run ? '멈추기' : t ? '이어서' : '게임 시작!'}</button></div><div class="card" style="padding:0"><ol class="tl" id="tl">${B.s.map(x => `<li><span>${GG.mmss(x[0])}</span><span>${x[1] ? '인구 ' + x[1] : ''}</span>${GG.esc(x[2])}</li>`).join('')}</ol></div></div>`;
  },
  act: {
    write() { ed = -1; form(); return false; }, fix() { ed = b - SB.length; form(); return false; },
    savemine() {
      const n = GG.$('#mn').value.trim(), r = parse(GG.$('#mt').value), e = GG.$('#me');
      e.textContent = !r.s.length && !r.bad.length ? '할 일을 한 줄 넘게 적어요' : r.bad.length ? `"${r.bad[0].slice(0, 14)}" 줄은 앞에 시간을 적어요. 이렇게요: 1:35 배럭` : ''; if (e.textContent) return false;
      const x = { my: 1, n: n || '내 빌드', r: race, v: '', d: '', w: WORK[race], s: r.s }; if (ed < 0) mine = [...mine, x]; else mine = mine.map((y, i) => i === ed ? x : y); keepMine(); t = 0; said = -1; GG.close();
    },
    delmine() { const old = mine; mine = mine.filter((_, i) => i !== ed); keepMine(); b = null; GG.close(); GG.toast('빌드를 지웠어요', 0, () => { mine = old; keepMine(); }); },
    ...SUNIT.act, pg(v) { pg = v; }, sugo(v, x) { SUNIT.go(v, x.dataset.k); pg = 'hit'; GG.close(); scrollTo(0, 0); }, bump(v, x) { SUNIT.bump(v, x.dataset.k); },
    race(v) { race = R3[v]; GG.save('star', race); }, build(v) { b = +v; t = 0; run = false; said = -1; GG.mark(); }, list() { b = null; run = false; }, zero() { t = 0; said = -1; },
    run() { run = !run; last = Date.now(); if (run && !t) GG.speak('시작! ' + cur().w + ' 계속 뽑아요'); }, move(v) { t = Math.max(0, t + +v); if (v < 0) said = Math.min(said, at()); },
  },
  tick(n, on) { if (!on || !run) return; t += (n - last) / 1000; last = n; paint(); },
  css: ME.ui + SUNIT.css + `
.ip.ta{height:auto;min-height:190px;padding:10px 12px;line-height:1.6;resize:vertical}
.bd{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 10px;align-items:center;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line);padding:15px 0}
.bd b{font-size:18px;font-weight:600}.bd span{color:var(--mute);font-size:14px;grid-column:1}.bd em{font-style:normal;grid-row:1/3;grid-column:2;font-size:14px}
.nowb{padding:14px 0 18px;min-height:168px;display:grid;align-content:center}
.nowb h1{font-size:clamp(38px,11.5vw,50px);letter-spacing:-.045em;line-height:1.12}.nowb p{font-size:16px;color:var(--mute)}
.clk{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);margin:0 -16px;padding:6px 16px}
.clk b{font-size:48px;font-weight:300;letter-spacing:-.03em;line-height:1.2;font-variant-numeric:tabular-nums}
.clk button{min-width:60px;height:46px;padding:0 6px;border:0;border-radius:var(--rs);background:var(--fill);font-size:16px}
#nx{display:flex;justify-content:space-between;gap:10px;padding:13px 16px;margin:0 -16px 14px;background:var(--soft);font-weight:600}#nx b{color:var(--red);white-space:nowrap}
.tl{list-style:none;margin:0;padding:0}
.tl li{display:grid;grid-template-columns:3em 3.6em minmax(0,1fr);gap:8px;padding:9px 0;border-bottom:1px solid var(--line);align-items:baseline}
.tl li:last-child{border:0}.tl span{color:var(--mute);font-variant-numeric:tabular-nums;font-size:15px}.tl .past{opacity:.45}.tl .cur{font-weight:700}.tl .cur span{color:var(--ink)}`,
});
}
