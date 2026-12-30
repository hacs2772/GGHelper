/* 텍사스 홀덤 · 섯다: 카드를 누르면 바로 나오는 이길 확률
   내 패는 넣자마자 가려요. 살아 있는 상대의 보인 카드는 그 사람 패로 넣어서 계산해요. 칩 · 돈 계산은 하지 않아요 */
{
const {RK,RT,SU,SUN,CAT,C,STR,ev,handName,sim,grp,beaters}=GGEngine,ST=GGStart,SD=GGSutda,{$,head,shead,sheet,close,load,save:put1,calm,buzz}=GG;
// 0이나 100이 아닌데 0.0 · 100.0으로 보이지 않게 (아주 작으면 <0.1, 아주 크면 >99.9)
const pf=x=>x>0&&x<.05?'<0.1':x>99.95&&x<100?'>99.9':x>0&&x<1||x>=99.5&&x<100?x.toFixed(1):String(Math.round(x));

let S=null,hist=[],job=0,P=null,big=false; // big = 인원 고르는 화면이 떠 있는지
const isH=()=>S.game!=='sutda',on=()=>GG.now()===G.holdem||GG.now()===G.sutda,G={};
/* ---------- 카드 ---------- */
const cls=c=>isH()?`s${c&3}`:'hw';
// 섯다 카드 20장이 photos/hw.jpg 의 몇 번째 그림인지 (앞 = 광 · 열끗, 뒤 = 띠. 8월은 광과 열끗)
const HW=[0,14,5,15,1,16,6,20,7,21,8,17,9,22,2,10,11,18,12,19];
const hpos=c=>`style="background-position:${HW[c]%12/11*100}% ${HW[c]>11?100:0}%"`;
const MN=GGGostop.MONTHS;
const face=c=>isH()?`<span class="ix">${RK[c>>2]}<i>${SU[c&3]}</i></span><span class="pip">${SU[c&3]}</span>`:`<i class="hp" ${hpos(c)}></i><b class="hl">${SD.label(c)}</b>`;
const mini=c=>isH()?`<span class="mc s${c&3}">${RK[c>>2]}${SU[c&3]}</span>`:`<span class="mh"><i class="hp" ${hpos(c)}></i>${SD.label(c)}</span>`;
const cname=c=>isH()?`${RK[c>>2]} ${SUN[c&3]}`:`${SD.month(c)}월 ${MN[SD.month(c)]} ${SD.tagOf(c)}`;
/* ---------- 판 ---------- */
const blank=(n,game)=>({game,n,hole:[null,null],board:[null,null,null,null,null],folds:{},shown:{},seen:[],sample:false,hide:false,at:0,did:{},hid:0});
const sample=game=>game==='sutda'?Object.assign(blank(4,game),{hole:[1,2],folds:{2:true},sample:true}):Object.assign(blank(6,'holdem'),{hole:[C('Ah'),C('Kh')],board:[C('Qh'),C('7c'),C('2h'),null,null],folds:{2:true,4:true},shown:{4:[C('9h'),C('9c')]},sample:true});
const valid=(s,game)=>{if(!s||typeof s!=='object')return null;if(!Array.isArray(s.seen))s.seen=[];if(!s.did)s.did={};if(s.game!=='sutda')s.game='holdem';
  return s.game===game&&Number.isInteger(s.n)&&s.n>=2&&s.n<=10&&Array.isArray(s.hole)&&s.hole.length===2&&Array.isArray(s.board)&&s.board.length===5&&s.folds&&typeof s.folds==='object'&&s.shown&&typeof s.shown==='object'?s:null};
const save=()=>put1(S.game,S);
const known=i=>(S.shown[i]||[]).filter(c=>c!=null);
const shownCards=()=>{const a=[];for(const k in S.shown)a.push(...known(k));return a};
const used=()=>[...S.hole,...(isH()?S.board:[]),...shownCards(),...S.seen].filter(c=>c!=null);
const oppsLeft=()=>{let n=0;for(let i=1;i<S.n;i++)if(!S.folds[i])n++;return n};
const deadCards=()=>{const a=[...S.seen];for(let i=1;i<S.n;i++)if(S.folds[i])a.push(...known(i));return a};
const fixList=()=>{const f=[];for(let i=1;i<S.n;i++)if(!S.folds[i]){const a=known(i);if(a.length)f.push([a[0],a[1]??-1])}return f};
const getS=s=>s.k==='hole'?S.hole[s.i]:s.k==='board'?S.board[s.i]:s.k==='seen'?(S.seen[s.i]??null):((S.shown[s.seat]||[])[s.i]??null);
const setS=(s,c)=>{if(s.k==='hole')S.hole[s.i]=c;else if(s.k==='board')S.board[s.i]=c;else if(s.k==='seen'){if(c==null)S.seen.splice(s.i,1);else S.seen[s.i]=c}else (S.shown[s.seat]||(S.shown[s.seat]=[null,null]))[s.i]=c};
function mut(f){hist.push(JSON.stringify(S));if(hist.length>80)hist.shift();f();S.sample=false;S.at=Date.now();render()}
const order=()=>isH()?[{k:'hole',i:0},{k:'hole',i:1},...[0,1,2,3,4].map(i=>({k:'board',i}))]:[{k:'hole',i:0},{k:'hole',i:1}];
const nextSlot=()=>order().find(s=>getS(s)==null);
const slotName=s=>s.k==='hole'?'내 패':s.i<3?'플랍':s.i===3?'턴':'리버';
const hiding=()=>!!S.hide&&S.hole.every(c=>c!=null);
function applyHide(){const h=hiding(),e=$('#eye');document.body.classList.toggle('hid',h);e.hidden=!S.hole.every(c=>c!=null);e.textContent=h?'내 패 보기':'내 패 가리기'}
function put(s,c){const first=s.k==='hole'&&!S.hide;mut(()=>{setS(s,c);if(s.k==='hole'&&S.hole.every(x=>x!=null))S.hide=true});if(first&&S.hide)tip();buzz()}
// 자판에서 누른 카드가 자리로 날아가 놓여요
function fly(r,s){
  if(calm())return;const el=document.querySelector(`#cards [data-k="${s.k}"][data-i="${s.i}"]`);if(!el||!el.animate)return;
  const t=el.getBoundingClientRect(),dx=r.left+r.width/2-t.left-t.width/2,dy=r.top+r.height/2-t.top-t.height/2;
  // 날아가는 동안은 눌리지 않게 (빨리 연달아 누를 때 날아가는 카드가 대신 눌리던 문제)
  el.style.zIndex=3;el.style.pointerEvents='none';const an=el.animate([{transform:`translate(${dx}px,${dy}px) scale(${Math.min(1.3,r.width/t.width)})`,opacity:.5},{transform:'none',opacity:1}],{duration:300,easing:'cubic-bezier(.2,.8,.25,1)'});
  an.onfinish=an.oncancel=()=>{el.style.zIndex='';el.style.pointerEvents=''};
}
// 처음 두 번만 "꾹 누르면 보여요" 알려 줘요
function say(x,ms=3500){const t=$('#tip');t.textContent=x;t.hidden=false;clearTimeout(say.h);say.h=setTimeout(()=>{t.hidden=true},ms)}
function tip(){const n=+load('tip',0)||0;put1('tip',n+1);if(n<2)say('카드를 꾹 누르면 잠깐 보여요',6000)}

/* ---------- 자판: 아래에 늘 떠 있고, 창 안에서도 같은 모양 ---------- */
function keys(act,cur){
  const u=new Set(used()),veil=hiding()?new Set(S.hole):null;
  const one=(c,lab)=>{const mine=veil&&veil.has(c)&&c!==cur,dis=u.has(c)&&c!==cur&&!mine;return `<button class="${cls(c)}" data-a="${act}" data-c="${c}"${dis?' disabled':''}${mine?' data-mine="1"':''} aria-label="${cname(c)}">${lab}</button>`};
  let g='';
  if(isH()){const narrow=matchMedia('(max-width:560px)').matches;
    for(let s=0;s<4;s++){if(narrow&&s)g+='<span class="sp"></span>';for(let r=12;r>=0;r--)g+=one(r*4+s,`${RK[r]}<i>${SU[s]}</i>`);if(narrow)g+='<span></span>'}
    return `<div class="kp">${g}</div>`}
  [[1,2,3,4,5],[6,7,8,9,10]].forEach((half,h)=>{if(h)g+='<span class="sp"></span>';for(const sp of [0,1])for(const m of half){const c=(m-1)*2+sp;g+=one(c,`<i class="hp" ${hpos(c)}></i><span>${m}<em>${SD.tagOf(c)}</em></span>`)}});
  return `<div class="kp hwk">${g}</div>`;
}
function shake(b){b.classList.remove('no');void b.offsetWidth;b.classList.add('no')}

/* ---------- 탁자 ---------- */
const HTML=()=>`<div class="in tb" data-game="${S.game}">${head(isH()?'홀덤':'섯다',`<b class="hpct" id="hpct"></b><button class="nv" data-a="launch">${S.n}명 바꾸기</button><button class="nv" data-a="guide">족보</button>`)}
<div class="cols"><div>
<section class="felt" aria-label="탁자"><div class="seats" id="seats"></div><p class="hint" id="left"></p><div class="cards" id="cards"></div><div class="blab" id="blab"></div><p class="tip" id="tip" hidden></p></section>
<section class="res"><div class="rl"><p><b>이길 확률</b> <span class="m" id="sub"></span></p><button class="b eye" id="eye" data-a="eye" hidden>내 패 가리기</button></div><div id="pct">?</div></section>
<div class="wtl" aria-hidden="true"><span class="w" id="bw"></span><span class="t" id="bt"></span><span class="l" id="bl"></span></div><div class="legend" id="leg"></div>
${isH()?'<section class="did" id="did"></section>':''}
<section class="pad" id="pad" aria-label="카드 자판"><div class="padh"><b id="phint"></b><button class="nv" id="undo" data-a="undo">되돌리기</button><button class="nv" id="nexth" data-a="next">다음 판</button></div><div id="kp"></div></section>
<div class="dead" id="dead"></div>
</div><div class="info">
<div class="card" id="empty" hidden><p class="m" id="emptyP"></p></div>
<div class="card made" id="mine" hidden><span class="m">지금 내 패</span><p class="hidn m">가려 뒀어요. 카드를 꾹 누르면 잠깐 보여요</p><h2 id="made"></h2><p id="madeN" class="m"></p></div>
<div class="card" id="nutc" hidden><h3 id="nutT"></h3><div id="nut"></div></div>
<div class="card" id="nextc" hidden><h3 id="nextT"></h3><div id="outs"></div><details class="more"><summary class="b">카드마다 자세히 보기</summary><div class="heat" id="heat"></div><p class="hleg m" id="hleg"></p></details></div>
<div class="card" id="distc" hidden><h3>마지막 카드까지 갔을 때 내 족보</h3><div id="dist"></div></div>
</div></div></div>`;
function render(){
  if(!$('.tb'))return;
  let h='<span class="seat"><span class="chip c0" aria-label="나">나</span><small></small></span>';
  for(let i=1;i<S.n;i++){const f=!!S.folds[i],kn=!f&&known(i).length;h+=`<button class="seat" data-a="seat" data-seat="${i}" aria-label="상대 ${i}${f?', 다이':kn?', 카드 보임':''}"><span class="chip c${(i-1)%5+1}${f?' out':''}">${i}</span><small class="${f?'o':kn?'k':''}">${f?'다이':kn?'보임':''}</small></button>`}
  $('#seats').innerHTML=h;
  const left=oppsLeft();
  $('#left').textContent=S.sample?'예시 판이에요. ‘다음 판’을 누르면 내 판을 시작해요':`상대 ${left}명 남음 · 다이하면 그 칩을 눌러요`;
  const dd=[];
  for(let i=1;i<S.n;i++){const a=known(i);if(a.length)dd.push(`<button class="dg" data-a="seat" data-seat="${i}">상대 ${i} ${S.folds[i]?'버린 패':'손에'} ${a.map(mini).join('')}</button>`)}
  S.seen.forEach((c,j)=>dd.push(`<button class="dg" data-a="seenedit" data-j="${j}">보인 카드 ${mini(c)}</button>`));
  $('#dead').innerHTML=dd.join('')+'<button class="dg add" data-a="seenadd">+ 다른 카드가 보였어요</button>';
  const nx=nextSlot();
  const slot=(c,k,i,lab)=>{const on=nx&&nx.k===k&&nx.i===i;return c==null?`<button class="slot empty${on?' nx':''}" data-a="slot" data-k="${k}" data-i="${i}" aria-label="${lab} 자리"></button>`:k==='hole'?`<button class="slot hole ${cls(c)}" data-a="slot" data-k="${k}" data-i="${i}" aria-label="내 패, 꾹 누르면 보기"><span class="f">${face(c)}</span></button>`:`<button class="slot ${cls(c)}" data-a="slot" data-k="${k}" data-i="${i}" aria-label="${lab} ${cname(c)}, 눌러서 바꾸기">${face(c)}</button>`};
  $('#cards').innerHTML=S.hole.map((c,i)=>slot(c,'hole',i,'내 패')).join('')+(isH()?'<span></span>'+S.board.map((c,i)=>slot(c,'board',i,i<3?'플랍':i===3?'턴':'리버')+(i===2?'<span></span>':'')).join(''):'');
  $('#blab').innerHTML=isH()?'<span style="grid-column:1/3">내 패</span><span style="grid-column:4/7">플랍</span><span style="grid-column:8">턴</span><span style="grid-column:9">리버</span>':'';
  const rest=isH()?S.board.filter((c,i)=>i<3&&c==null).length:0;
  const out=isH()&&STYLE.out(S.did),done=!nx||out||(!oppsLeft()&&S.hole.every(c=>c!=null));
  $('#phint').textContent=out?'다이했어요. 다음 판을 눌러요':!oppsLeft()?'모두 다이했어요':!nx?'판 끝! 다음 판을 눌러요':nx.k==='hole'?(S.hole[0]==null&&S.hole[1]==null?'받은 내 패 두 장을 눌러요':'내 패 한 장 더'):nx.i<3?`플랍 카드 (${rest}장 남음)`:nx.i===3?'턴 카드를 눌러요':'리버 카드를 눌러요';
  $('#kp').innerHTML=done?'':keys('key');$('#pad').classList.toggle('done',done);
  $('#undo').disabled=!hist.length;
  applyHide();save();eqNow=null;analyze();drawDid();
}

function madeText(h,b){
  const hi=Math.max(h[0]>>2,h[1]>>2),lo=Math.min(h[0]>>2,h[1]>>2),su=(h[0]&3)===(h[1]&3);
  if(b.length<3){
    const opp=Math.max(1,oppsLeft()),r=ST.rank(opp,h[0],h[1]),top=Math.max(1,Math.round(r.top));
    const say=r.top<=5?'최상위 패예요':r.top<=15?'좋은 패, 들어갈 만해요':r.top<=35?'괜찮은 편이에요':r.top<=60?'애매한 패예요':'약한 패, 보통은 다이해요';
    const t=hi===lo?`포켓 페어 ${RK[hi]}${RK[hi]}`:`${RK[hi]}·${RK[lo]} ${su?'수딧':'오프수트'}`;
    return{t,d:`상대 ${opp}명 기준 상위 ${top}% · ${say}`,cat:hi===lo?1:-1};
  }
  const all=[...h,...b],sc=ev(all,all.length),bs=ev(b,b.length),c=sc>>20,d=[];
  if(sc===bs)d.push('깔린 카드만으로 된 패라 다른 사람도 똑같이 가져요');
  else if(c>0&&c===bs>>20&&(sc>>16&15)===(bs>>16&15))d.push('족보가 깔린 카드에 있어서 남은 카드 숫자로 승부가 나요');
  if(b.length<5&&c<5){
    for(let s=0;s<4;s++){const n=all.filter(x=>(x&3)===s).length;if(n===4&&h.some(x=>(x&3)===s)){d.push(`${SU[s]} 한 장 더 오면 플러시`);break}}
    if(c<4){let am=0,bm=0;for(const x of all)am|=1<<(x>>2);for(const x of b)bm|=1<<(x>>2);
      let n=0;for(let r=0;r<13;r++)if(!(am>>r&1)&&STR[am|1<<r]>=0&&STR[bm|1<<r]<0)n++;
      if(n>=2)d.push('스트레이트까지 한 장 (기다리는 카드 8장)');else if(n===1)d.push('스트레이트까지 한 장 (기다리는 카드 4장)');}
  }
  return{t:handName(sc),d:d.join(' · '),cat:c};
}

/* ---------- 계산해서 보여 주기 ---------- */
const vis=(s,on)=>{$(s).hidden=!on};
// 확률 숫자는 휙 바뀌지 않고 올라가거나 내려가며 바뀌어요
let shownP=null,goalP=null,pRaf=0;
function drawP(v){if(!$('#pct'))return;$('#pct').innerHTML=v==null?'<span class="m0">?</span><small>%</small>':pf(v)+'<small>%</small>';$('#hpct').textContent=v!=null&&S.hole.every(c=>c!=null)?`승률 ${pf(v)}%`:''}
function setPct(v){
  goalP=v;
  if(v==null||shownP==null||calm()){cancelAnimationFrame(pRaf);pRaf=0;shownP=v;return drawP(v)}
  if(pRaf)return;
  const step=()=>{const d=goalP-shownP;if(Math.abs(d)<.06){shownP=goalP;pRaf=0;return drawP(shownP)}shownP+=d*.2;drawP(shownP);pRaf=requestAnimationFrame(step)};
  pRaf=requestAnimationFrame(step);
}
function bar(W,T,L){$('#bw').style.width=W+'%';$('#bt').style.width=T+'%';$('#bl').style.width=L+'%';
  $('#leg').innerHTML=`<span class="w">이김 <b>${pf(W)}%</b></span><span>비김 <b>${pf(T)}%</b></span><span class="l">짐 <b>${pf(L)}%</b></span>`}
function common(){
  const ready=S.hole.every(c=>c!=null);
  vis('#empty',!ready);vis('#mine',ready);
  if(!ready){vis('#nextc',0);vis('#distc',0);vis('#nutc',0);setPct(null);$('#sub').textContent='내 패를 넣어 주세요';bar(0,0,0);$('#leg').innerHTML='';
    $('#emptyP').textContent=isH()?'받은 두 장, 그다음 공용 카드가 깔리는 대로 한 장씩 누르면 돼요. 내 패는 넣자마자 가려져요.':'받은 두 장을 누르면 바로 가려지고 승률이 나와요. 광 · 열끗 표시가 있는 카드는 그 칸을 눌러요.';return false}
  if(!oppsLeft()){vis('#nextc',0);vis('#distc',0);vis('#nutc',0);setPct(100);$('#made').textContent=isH()?madeText(S.hole,S.board.filter(c=>c!=null)).t:SD.hand(S.hole[0],S.hole[1]).name;$('#madeN').textContent='상대가 모두 다이해서 내가 가져가요';$('#sub').textContent='상대가 모두 다이했어요';bar(100,0,0);return false}
  return true;
}
function nutsHTML(r,name,ex,final){
  if(!r.beat)return `<p class="lead good"><b>지금은 넛츠예요</b></p><p class="m">${r.tie?`나보다 센 패는 없어요. 같은 패 ${r.tie}가지와는 비겨요`:'나보다 센 패가 하나도 없어요'}${final?'':'. 다음 카드에 따라 바뀔 수 있어요'}</p>`;
  return `<p class="lead bad"><b>${r.beat}가지</b> 조합이 나를 이겨요 <span class="m">· 상대 한 명이 들고 있을 확률 ${pf(r.beat/r.total*100)}%</span></p>`+r.groups.slice(0,6).map(g=>`<div class="og"><div class="ogh">${name(g)}<span>${g.n}가지</span></div><div class="chips"><span class="m">예:</span>${ex(g).map(mini).join('')}</div></div>`).join('');
}
const analyze=()=>isH()?analyzeH():analyzeS();
function analyzeS(){
  const id=++job;vis('#nextc',0);vis('#distc',0);
  if(!common())return;
  const me=SD.hand(S.hole[0],S.hole[1]);$('#made').textContent=me.name;
  const why={am:'13 · 18광땡을 만나면 잡아요. 아니면 1끗',tj:'1땡~9땡을 만나면 잡아요. 아니면 망통',gs:'다른 사람이 알리 이하면 다시 쳐요. 아니면 3끗',mg:'다른 사람이 장땡 이하면 다시 쳐요. 아니면 3끗'};
  const dead=deadCards(),fx=fixList(),opp=Math.min(oppsLeft(),Math.floor((18-dead.length)/2));
  const nb=SD.beaters(S.hole,dead);
  $('#madeN').textContent=why[me.f]||(nb.beat?`남은 카드로 나올 수 있는 패 ${nb.total}가지 중 ${nb.beat}가지가 나보다 세요`:'남은 카드로는 나를 이길 패가 없어요');
  vis('#nutc',1);$('#nutT').textContent='나를 이길 수 있는 패 (한 명과 붙을 때)';$('#nut').innerHTML=nutsHTML(nb,g=>g.name,g=>g.ex,true);
  const lab=opp<oppsLeft()?`카드가 모자라 상대 ${opp}명만`:`상대 ${opp}명`;
  $('#sub').textContent=`${lab} · 계산 중`;
  setTimeout(()=>{if(id!==job||!on())return;const r=SD.odds(S.hole,opp,dead,fx,40000);const W=r.w*100,T=r.t*100;
    setPct(W);$('#sub').textContent=fx.length?`${lab} · 보인 카드 반영`:opp<oppsLeft()?`${lab}으로 계산`:`${lab} 기준`;bar(W,T,Math.max(0,100-W-T))},0);
}
function analyzeH(){
  const id=++job,hole=S.hole,b=S.board.filter(c=>c!=null),k=b.length;
  if(!common())return;
  const m=madeText(hole,b);$('#made').textContent=m.t;$('#madeN').textContent=m.d;
  const opp=oppsLeft(),fix=fixList(),dead=deadCards();
  vis('#nutc',k>=3);
  if(k>=3){$('#nutT').textContent=k<5?'지금 나를 이길 수 있는 패':'나를 이기는 패';$('#nut').innerHTML=nutsHTML(beaters(hole,b,dead),g=>CAT[g.cat],g=>g.ex,k===5)}
  const u=new Set(used()),deck=[];for(let c=0;c<52;c++)if(!u.has(c))deck.push(c);
  const nx=k===3||k===4,G=nx?deck.map(c=>grp(c,[...b,c],deck,hole)):[grp(-1,b,deck,hole)];
  const goal=nx?(k===3?900:1400):40000,per=nx?6:250,t0=performance.now();let last=0;
  vis('#nextc',nx);vis('#distc',k<5);
  if(nx){$('#nextT').textContent=`다음 카드(${k===3?'턴':'리버'})에 뭐가 나오면 좋을까`;$('#outs').innerHTML='<p class="lead m">계산 중…</p>'}
  const step=()=>{
    if(id!==job||!on())return;
    const ts=performance.now();
    while(performance.now()-ts<14&&G[0].n<goal)for(const g of G)for(let r=0;r<per;r++)sim(g,hole,opp,fix);
    const now=performance.now(),done=G[0].n>=goal||now-t0>2200;
    if(done||now-last>160){last=now;paint(G,nx,done,opp,k,m.cat,deck.length,fix.length)}
    if(!done)setTimeout(step,0);
  };
  step();
}
// 이번 차례에 내가 한 것 적기 · 선수라면 (games/style.js)
let eqNow=null;const stOf=()=>{const k=S.board.filter(c=>c!=null).length;return k<3?0:k-2};
const ctx=()=>({g:'holdem',st:stOf(),l:['처음 두 장','플랍','턴','리버'][stOf()],eq:eqNow,opp:oppsLeft(),ready:S.hole.every(c=>c!=null)&&oppsLeft()>0,s:S,save(all){save();if(all)render();else drawDid()}});
const drawDid=()=>{const e=$('#did');if(e)e.innerHTML=STYLE.row(ctx())};
function paint(G,nx,done,opp,k,cur,left,nk){
  let w=0,t=0,n=0;const cat=new Float64Array(9);
  for(const g of G){if(!g.n)continue;n++;w+=g.w/g.n;t+=g.t/g.n;for(let i=0;i<9;i++)cat[i]+=g.cat[i]/g.n}
  if(!n)return;w/=n;t/=n;
  const W=w*100,T=t*100,L=Math.max(0,100-W-T);
  setPct(W);eqNow=(W+T/2)/100;
  $('#sub').textContent=(nk?`상대 ${opp}명 · 보인 카드 반영`:`상대 ${opp}명 기준`)+(done?'':' · 계산 중');
  bar(W,T,L);
  if(k<5){let h='';for(let i=8;i>=0;i--){const p=cat[i]/n*100;if(p<.05&&i!==cur)continue;h+=`<div class="bar${i===cur?' cur':''}"><span>${CAT[i]}</span><i style="--w:${Math.min(100,p).toFixed(1)}%"></i><b>${p<.1?'&lt;0.1':pf(p)}%</b></div>`}$('#dist').innerHTML=h}
  if(nx)heat(G,done,left,cur);
}
function heat(G,done,left,cur){
  const M=new Map(),vals=[];
  for(const g of G)if(g.n){const v=g.w/g.n*100;M.set(g.c,{...g,v});vals.push(v)}
  vals.sort((a,b)=>a-b);const med=vals[vals.length>>1];
  let h='';
  for(let s=0;s<4;s++){h+=`<span class="rh s${s}">${SU[s]}</span>`;
    for(let r=12;r>=0;r--){const c=r*4+s,x=M.get(c);
      if(!x){h+=`<span class="hc x"><b>${RK[r]}</b>&nbsp;</span>`;continue}
      const d=x.v-med,a=Math.min(1,Math.abs(d)/30)*.82+.1;
      h+=`<span class="hc${a>.55?' dk':''}" style="background:${d>=0?'rgba(95,211,154,':'rgba(255,122,112,'}${a.toFixed(2)})"><b>${RK[r]}</b>${Math.min(99,Math.round(x.v))}</span>`}}
  $('#heat').innerHTML=h;
  $('#hleg').textContent=`숫자 = 그 카드가 떴을 때 이길 확률(%). 평범한 카드면 약 ${Math.round(med)}%, 초록일수록 유리하고 빨강일수록 불리해요.`;
  if(!done)return;
  const all=[...M.values()],good=all.filter(x=>x.v>=med+8).sort((a,b)=>b.v-a.v),bad=all.filter(x=>x.v<=med-8).sort((a,b)=>a.v-b.v);
  const by={};for(const x of good)(by[x.ac]||(by[x.ac]=[])).push(x);
  const avg=a=>Math.round(a.reduce((s,x)=>s+x.v,0)/a.length);
  const srt=a=>a.sort((x,y)=>(x.c&3)-(y.c&3)||y.c-x.c).map(x=>mini(x.c)).join('');
  let h2=good.length?`<p class="lead good"><b>좋은 카드 ${good.length}장</b> · 다음 한 장에 뜰 확률 ${pf(good.length/left*100)}%</p>`:`<p class="lead m">${bad.length?'지금보다 더 좋아질 카드는 거의 없어요. 아래 카드만 조심하세요':'판을 바꿀 카드가 없어요. 어떤 카드가 와도 비슷해요'}</p>`;
  for(const c of Object.keys(by).sort((a,b)=>b-a)){const a=by[c];h2+=`<div class="og"><div class="ogh">${+c===cur?'족보는 그대로지만 나에게 유리':CAT[c]+' 완성'}<span>${a.length}장 · 약 ${avg(a)}%</span></div><div class="chips">${srt(a)}</div></div>`}
  if(bad.length)h2+=`<div class="og bad"><div class="ogh">조심할 카드<span>${bad.length}장 · 약 ${avg(bad)}%</span></div><div class="chips">${srt(bad)}</div></div>`;
  $('#outs').innerHTML=h2;
}


/* ---------- 창 ---------- */
function openPick(name,slots,single){P={name,slots,single,i:Math.max(0,slots.findIndex(s=>getS(s)==null))};drawPick()}
function drawPick(){
  const cur=getS(P.slots[P.i]);
  const prev=P.single||P.slots.length<2?'':`<div class="prev">${P.slots.map((s,j)=>{const c=getS(s);return `<button class="ps${j===P.i?' on':''}" data-a="ps" data-j="${j}" aria-label="${j+1}번째">${c==null?'?':isH()?mini(c):SD.month(c)}</button>`}).join('')}</div>`;
  sheet(`<div class="shh"><div><h2>${P.name}</h2><p class="m">${P.single?'다른 카드를 고르면 바뀌어요':`${P.slots.length}장 중 ${P.i+1}번째`}</p></div>${prev}<button class="nv" data-a="close">다 됐어요</button></div>${keys('card',cur)}${P.single&&cur!=null?'<button class="b" style="margin-top:14px" data-a="clear">이 카드 빼기</button>':''}`);
}
function pick(c){
  const s=P.slots[P.i];put(s,c);
  if(P.single)return close();
  let j=P.slots.findIndex((x,i)=>i>P.i&&getS(x)==null);if(j<0)j=P.slots.findIndex(x=>getS(x)==null);
  if(j<0)return close();
  P.i=j;drawPick();
}
const shownG=i=>[0,1].map(j=>({k:'shown',seat:i,i:j}));
function seatSheet(i){
  const f=!!S.folds[i],kn=known(i).length,B=(a,t,go)=>`<button class="${go?'go':'b'}" data-a="${a}" data-seat="${i}">${t}</button>`;
  sheet(shead(`상대 ${i}`,f?'다이한 사람이에요. 깐 패는 덱에서 빼고 계산해요':'남아 있는 사람이에요. 보인 카드는 이 사람 패로 계산해요')+`<div class="stack">${f?B('showpick','보여 준 카드 넣기',1)+B('revive','다이 취소'):B('fold','다이했어요',1)+B('foldshow','다이하면서 카드를 보여 줬어요')+B('showpick',kn?'보인 카드 바꾸기':'아직 안 죽었는데 카드가 보였어요')+(kn?B('liveclear','보인 카드 지우기'):'')}</div>`);
}

/* ---------- 인원 고르기 ---------- */
const going=()=>S.sample||[...S.hole,...S.board].some(c=>c!=null);
const LAUNCH=()=>{let h='';for(let n=2;n<=10;n++)h+=`<button class="${n===S.n?'on':''}" data-a="n" data-v="${n}" aria-label="${n}명">${n}</button>`;
  return `<div class="in">${head(isH()?'텍사스 홀덤':'섯다','<button class="nv" data-a="guide">족보</button>')}<div class="phl" ${GG.pic(S.game+'.jpg')}></div><div class="card stage"><h1>몇 명이서 쳐요?</h1><p class="m">나까지 포함해서 골라요. 누르면 바로 시작해요</p><div class="nums">${h}</div>${going()?`<button class="b" data-a="resume">${S.sample?'예시 판 둘러보기':'하던 판 이어서 보기'}</button>`:''}</div></div>`};

/* ---------- 족보 · 용어 ---------- */
const shade=k=>`rgb(${[[241,34],[241,34],[236,36]].map(([g,d])=>Math.round(d+(g-d)*k)).join(',')})`;
const RINFO=[['로열 스트레이트 플러시','같은 무늬 10·J·Q·K·A. 가장 센 패','As Ks Qs Js 10s','0.003%'],['스트레이트 플러시','같은 무늬로 숫자 5장이 이어짐','9h 8h 7h 6h 5h','0.03%'],['포카드','같은 숫자 4장','Qs Qh Qd Qc 5d','0.17%'],['풀하우스','트리플 + 원페어','Ks Kh Kd 7c 7s','2.6%'],['플러시','같은 무늬 5장','Ad Jd 8d 6d 2d','3.0%'],['스트레이트','숫자 5장이 이어짐 (무늬 상관없음)','10c 9d 8s 7h 6c','4.6%'],['트리플','같은 숫자 3장','8s 8h 8c Kd 3s','4.8%'],['투페어','페어가 두 개','Jh Jc 4s 4d Ac','23.5%'],['원페어','같은 숫자 2장','10h 10s Kc 6d 3h','43.8%'],['하이카드','아무 족보도 없음. 높은 카드부터 비교','Ah Qc 9s 5d 3c','17.4%']];
const WORDS=[['프리플랍','공용 카드가 깔리기 전, 내 패 2장만 본 상태'],['플랍 · 턴 · 리버','처음 깔리는 공용 카드 3장 · 4번째 카드 · 5번째(마지막) 카드'],['아웃츠 (Outs)','떴을 때 내 패를 이기는 패로 만들어 주는 남은 카드'],['2·4 법칙','아웃츠 × 2 ≈ 다음 한 장에 맞을 확률(%). 플랍에서 × 4 ≈ 리버까지 맞을 확률'],['수딧 / 오프수트','내 패 두 장이 같은 무늬 / 다른 무늬'],['키커','같은 족보끼리 붙었을 때 승부를 가르는 나머지 카드'],['드로우','한두 장만 더 오면 완성되는 패. 플러시 드로우, 스트레이트 드로우'],['양방 · 거트샷','양쪽 끝 어느 숫자가 와도 되는 스트레이트 드로우(8장) · 가운데 한 숫자만 되는 드로우(4장)'],['넛츠','지금 보드에서 나올 수 있는 가장 센 패'],['마운틴 · 백스트레이트','A-K-Q-J-10 스트레이트 · A-2-3-4-5 스트레이트'],['다이 (폴드)','패를 버리고 이번 판에서 빠지는 것']];
function guide(tab){
  P=null;
  if(!isH()){
    const row=([n,d,p])=>`<div class="rr2"><h3>${n}</h3><span class="pc"></span><p>${d}${p?` · ${p}`:''}</p></div>`;
    return sheet(shead('섯다 족보','위에 있을수록 세요')+`${SD.RANKS.map(row).join('')}<h3 style="margin:26px 0 4px">특수 패</h3>${SD.SPECIAL.map(row).join('')}<ul class="rules"><li>두 장씩 받아서 한 번에 겨뤄요</li><li>광은 1 · 3 · 8월, 열끗은 4 · 7 · 9월의 그림 카드예요. 자판에서 광 · 열끗 표시가 붙은 칸이 그 카드예요</li><li>동네마다 규칙이 조금씩 달라요. 이 앱은 위 규칙으로 계산해요</li></ul>`,{tall:1});
  }
  let body='';
  if(tab==='rank')body=RINFO.map(([n,d,cs,p])=>`<div class="rr2"><h3>${n}</h3><span class="pc">${p}</span><p>${d}</p><div class="chips">${cs.split(' ').map(t=>`<span class="mc s${C(t)&3}">${RK[C(t)>>2]}${SU[C(t)&3]}</span>`).join('')}</div></div>`).join('')+`<ul class="rules"><li>내 패 2장 + 공용 5장, 7장 중 가장 좋은 5장으로 겨뤄요</li><li>같은 족보면 높은 숫자, 그다음 키커 순으로 비교해요</li><li>홀덤은 무늬에 순위가 없어요. 완전히 같으면 팟을 나눠요</li><li>A는 가장 높지만 A-2-3-4-5에서는 1로 쓰여요</li><li>오른쪽 숫자는 7장 중에 그 족보가 나올 확률이에요</li></ul>`;
  else if(tab==='odds'){
    // 모두 카드 장수로 바로 세는 값: 플랍까지 본 다섯 장을 빼면 47장이 남아요
    const p=x=>(x*100).toFixed(x<.1?1:0)+'%',turn=o=>o/47,both=o=>1-(47-o)*(46-o)/(47*46),C2=n=>n*(n-1)/2,C3=n=>n*(n-1)*(n-2)/6;
    const R=[['같은 무늬 네 장, 한 장 더 오면 플러시',9],['숫자 네 장이 이어짐, 양쪽 다 되면 스트레이트',8],['가운데 한 장이 비어서 스트레이트',4],['플러시도 스트레이트도 될 때',15],['투페어가 풀하우스로',4],['원페어가 트리플로',2],['내 두 장이 바닥보다 높을 때, 페어로',6]];
    const F=[['처음 두 장이 페어',78/C2(52)],['처음 두 장에 A가 한 장이라도',1-C2(48)/C2(52)],['처음 두 장이 같은 무늬',4*C2(13)/C2(52)],['처음 두 장이 A A',6/C2(52)],['페어를 들고 플랍에서 트리플 이상',1-C3(48)/C3(50)],['페어 없이 플랍에서 하나라도 맞음',1-C3(44)/C3(50)],['같은 무늬 두 장으로 플랍에서 바로 플러시',C3(11)/C3(50)]];
    body=`<h3>플랍을 봤을 때, 나에게 필요한 카드가 올 확률</h3><div class="odt"><div class="h"><span></span><b>다음 장</b><b>끝까지</b></div>${R.map(([n,o])=>`<div><span>${n}<small>필요한 카드 ${o}장</small></span><b>${p(turn(o))}</b><b>${p(both(o))}</b></div>`).join('')}</div><h3 style="margin-top:28px">처음 두 장과 플랍</h3><div class="odt one">${F.map(([n,x])=>`<div><span>${n}</span><b>${p(x)}</b></div>`).join('')}</div><p class="foot">쉽게 세는 법: 필요한 카드 장수에 2를 곱하면 다음 한 장, 플랍에서 4를 곱하면 끝까지 볼 때와 비슷해요</p>`;
  }
  else if(tab==='word')body=`<dl class="gd">${WORDS.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  else{
    const opp=Math.max(1,Math.min(9,big?S.n-1:oppsLeft()||S.n-1)),d=ST.D[opp],e=d.w.map((w,i)=>w+d.t[i]/2);
    TOP=e.map((x,i)=>{let a=0;for(let j=0;j<169;j++)if(e[j]>x)a+=ST.weight(j);return (a+ST.weight(i)/2)/1326*100});
    const me=S.hole.every(c=>c!=null)&&!hiding()?ST.cell(S.hole[0],S.hole[1]):-1;
    let cells='';for(let i=0;i<13;i++)for(let j=0;j<13;j++){const x=i*13+j,a=12-i,b=12-j,hi=Math.max(a,b),lo=Math.min(a,b),t=1-TOP[x]/100;
      cells+=`<button class="${t*t>.4?'dk':''}${x===me?' me':''}" style="background:${shade(t*t)}" data-a="sc" data-x="${x}" aria-label="${RT[hi]}${RT[lo]}${i===j?'':i<j?' 수딧':' 오프수트'}">${RT[hi]}${RT[lo]}</button>`}
    body=`<p class="m">상대 ${opp}명이 끝까지 따라왔을 때 처음 두 장으로 이길 확률 순서예요. 밝을수록 좋은 패. 오른쪽 위는 같은 무늬, 왼쪽 아래는 다른 무늬, 대각선은 페어, T는 10.</p><p class="sinfo" id="sinfo">칸을 누르면 숫자를 볼 수 있어요</p><div class="sg" id="sg" data-opp="${opp}">${cells}</div>`;
  }
  sheet(shead('홀덤 도우미','')+GG.tabs('tab',tab,[['rank','족보'],['odds','확률'],['start','처음 두 장'],['word','용어']])+`<div class="gb">${body}</div>`,{tall:1});
}
let TOP=[];

/* ---------- 누르기 ---------- */
const newHand=(n)=>{scrollTo(0,0);big=false;const g=S.game;hist.push(JSON.stringify(S));S=blank(n,g);S.at=Date.now();GG.draw(1)};
const A={
  key(v,b){if(b.dataset.mine)return shake(b);const s=nextSlot();if(!s)return;const r=b.getBoundingClientRect();put(s,+b.dataset.c);fly(r,s)},
  card(v,b){if(b.dataset.mine)return shake(b);pick(+b.dataset.c)},
  next(){newHand(S.n)},n(v){newHand(+v)},
  eye(){S.hide=!S.hide;applyHide();save()},
  ps(v,b){P.i=+b.dataset.j;drawPick()},
  clear(){const s=P.slots[P.i];close();mut(()=>setS(s,null))},
  slot(v,b){const k=b.dataset.k,i=+b.dataset.i,c=k==='hole'?S.hole[i]:S.board[i];
    if(k==='hole'&&c!=null&&hiding())return say('꾹 누르고 있으면 보여요');
    if(c!=null)return openPick(`${slotName({k,i})} 바꾸기`,[{k,i}],true);
    // 빈 칸은 순서대로: 플랍 전에 턴 칸을 눌러도 플랍부터 채워요 (계산이 어긋나지 않게)
    const o=order(),nx=nextSlot(),at=o.findIndex(x=>x.k===k&&x.i===i),ni=nx?o.findIndex(x=>x.k===nx.k&&x.i===nx.i):at;
    const from=Math.min(at,ni),g=o.slice(from).filter(x=>getS(x)==null&&(x.k==='hole'?x.k===o[from].k:o[from].k==='board'&&(o[from].i<3?x.i<3:x.i===o[from].i)));
    openPick(slotName(o[from]),g.length?g:[{k,i}],g.length<2)},
  undo(){if(!hist.length)return;const n=S.n,h=S.hide;S=JSON.parse(hist.pop());if(h&&S.hole.every(c=>c!=null))S.hide=true;/* 가려 둔 패는 되돌려도 가려진 채로 */if(S.n!==n)return GG.draw();render()},
  launch(){big=true;GG.mark();GG.draw(1)},resume(){big=false;GG.draw(1)},
  seat(v,b){seatSheet(+b.dataset.seat)},
  fold(v,b){close();mut(()=>{S.folds[b.dataset.seat]=true})},
  foldshow(v,b){const i=+b.dataset.seat;mut(()=>{S.folds[i]=true});openPick(`상대 ${i} · 보여 준 카드`,shownG(i),false)},
  showpick(v,b){const i=+b.dataset.seat;openPick(`상대 ${i} · ${S.folds[i]?'보여 준 카드':'보인 카드'}`,shownG(i),false)},
  revive(v,b){close();mut(()=>{delete S.folds[b.dataset.seat]})},
  liveclear(v,b){close();mut(()=>{delete S.shown[b.dataset.seat]})},
  seenadd(){openPick('누구 건지 모르는 카드',[{k:'seen',i:S.seen.length}],false)},
  seenedit(v,b){openPick('보인 카드 바꾸기',[{k:'seen',i:+b.dataset.j}],true)},
  guide(){guide('rank')},tab(v){guide(v)},
  sc(v,b){const x=+b.dataset.x,opp=+$('#sg').dataset.opp,d=ST.D[opp],i=Math.floor(x/13),j=x%13;
    $('#sinfo').innerHTML=`<b>${b.textContent} ${i===j?'페어':i<j?'수딧':'오프수트'}</b> · 상위 ${Math.max(1,Math.round(TOP[x]))}% · 이김 ${pf(d.w[x]/10)}% · 비김 ${pf(d.t[x]/10)}%`},
};
Object.assign(A,STYLE.act(ctx));
for(const k in A){const f=A[k];A[k]=(v,b)=>{f(v,b);return false}} // 이 화면은 바뀐 곳만 스스로 고쳐요
document.addEventListener('pointerdown',e=>{if(S&&on()&&hiding()&&e.target.closest('.slot.hole')){document.body.classList.add('peek');$('#tip').hidden=true}});
for(const t of ['pointerup','pointercancel','blur'])addEventListener(t,()=>document.body.classList.remove('peek'));
document.addEventListener('contextmenu',e=>{if(e.target.closest('#cards'))e.preventDefault()});
try{matchMedia('(max-width:560px)').addEventListener('change',()=>{if(S&&on()&&!big)render()})}catch(e){}
// 숫자가 화면 위로 지나가면 맨 위 줄에 승률을 보여 줘요
const far=()=>{const p=$('.tb')&&$('#pct');document.body.classList.toggle('far',!!p&&p.offsetParent!==null&&p.getBoundingClientRect().bottom<60)};
addEventListener('scroll',far,{passive:true});

const game=(id,o)=>{G[id]={id,cat:'카드',dark:true,act:A,...o,
  enter(){
    let s=valid(load(id),id);if(!s){s=valid(load(''),id)} // 예전 버전은 두 게임을 한 자리에 저장했어요
    hist=[];shownP=goalP=null;S=s||sample(id);
    // 두 시간 안에 치던 판이 있으면 바로 그 판으로
    big=!(going()&&!S.sample&&Date.now()-(S.at||0)<72e5);
  },
  leave(){job++;document.body.classList.remove('hid','far','peek')},
  back(){if(!big||!going())return false;big=false;GG.draw(1);return true},
  onclose(){P=null;STYLE.close()},
  view:()=>big?LAUNCH():HTML(),
  drawn(){job++;document.body.classList.remove('hid','far');if(!big){shownP=goalP=null;render()}},
};GG.add(G[id])};
const css=`
.nums{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 16px}
.nums button{height:clamp(64px,18vw,84px);border:0;border-radius:var(--r);background:var(--fill);font-size:32px;font-weight:400;font-variant-numeric:tabular-nums}
.nums .on{background:var(--btn);color:var(--btni);font-weight:600;position:relative}
.tb{--win:#5fd39a;--tie:#bdbdb8;--lose:#ff7a70;--s0:#15171a;--s1:#d81f2e;--s2:#1463d6;--s3:#10863a;--l0:#f2f5f3;--l1:#ff8a93;--l2:#8cbaff;--l3:#8fe6ad}
.sh{--win:#5fd39a;--lose:#ff7a70;--s0:#15171a;--s1:#d81f2e;--s2:#1463d6;--s3:#10863a}
@media(min-width:900px){.tb{max-width:1100px}.cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:44px;align-items:start}.tb .felt{margin:16px 0 0}}
.hpct{display:none;font-variant-numeric:tabular-nums;white-space:nowrap}.hpct small{font-size:inherit}
.far .tb .hd h2{display:none}.far .hpct{display:block;margin-right:auto;font-size:17px}
.felt{margin:0 -16px;padding:10px 14px 12px;background:#0b3d29 url(photos/felt.jpg) center/cover}
.tb[data-game=sutda] .felt{background:#4a0a0c url(photos/wool.jpg) center/cover}
.seats{display:flex;flex-wrap:wrap;gap:2px 7px}
.seat{display:grid;justify-items:center;background:none;border:0;padding:0;color:inherit}
.chip{width:46px;height:46px;display:grid;place-items:center;font-weight:700;font-size:17px;color:#fff;background:center/100% 100%;filter:drop-shadow(0 3px 3px #0007);text-shadow:0 1px 2px #0009}
.c0{background-image:url(photos/chip0.png);color:#2a1d00;text-shadow:none}.c1{background-image:url(photos/chip1.png)}.c2{background-image:url(photos/chip2.png)}.c3{background-image:url(photos/chip3.png)}.c4{background-image:url(photos/chip4.png)}.c5{background-image:url(photos/chip5.png)}
.chip.out{filter:grayscale(1) brightness(.5);opacity:.6}
.seat small{height:16px;font-size:13px;line-height:16px;font-weight:600;white-space:nowrap;color:#fff}.seat .o{color:#d5d5d0}
.hint{margin:2px 0 8px;font-size:14px;color:#ffffffd9}
.cards{display:grid;gap:5px;grid-template-columns:repeat(2,minmax(0,1fr)) 6px repeat(3,minmax(0,1fr)) 4px repeat(2,minmax(0,1fr));max-width:560px}
[data-game=sutda] .cards{grid-template-columns:repeat(2,minmax(0,92px));gap:10px}
.blab{display:grid;gap:5px;grid-template-columns:repeat(2,minmax(0,1fr)) 6px repeat(3,minmax(0,1fr)) 4px repeat(2,minmax(0,1fr));margin-top:4px;font-size:13px;color:#ffffffd0;text-align:center;max-width:560px}
.blab:empty{display:none}
/* 카드: 왼쪽 위 숫자 + 오른쪽 아래 큰 무늬. 글자 크기는 카드 폭에 맞춰요(cqw) */
.slot{position:relative;container-type:inline-size;overflow:hidden;aspect-ratio:5/7;border-radius:4px;border:0;padding:0;background:#fbfaf6;line-height:1;font-weight:800;box-shadow:0 1px 1px #0006,0 5px 9px #0005}
.slot .ix{position:absolute;left:8%;top:6%;display:grid;justify-items:center;font-size:43cqw;letter-spacing:-.06em;line-height:.95}
.slot .ix i{font-style:normal;font-size:30cqw;margin-top:1px}
.slot .pip{position:absolute;right:6%;bottom:2%;font-size:60cqw;line-height:1}
.slot .f{display:contents}
.hp{display:block;background:url(photos/hw.jpg) 0 0/1200% 200%}
.slot.hw{aspect-ratio:180/283;background:#171414}
.slot .hp{position:absolute;inset:0}
.hl{position:absolute;left:0;bottom:0;background:#111;color:#fff;font-size:15px;font-weight:600;padding:4px 7px 3px}
.slot.empty{background:#0003;border:1px solid #fff6;box-shadow:none}
[data-game=sutda] .slot.empty{aspect-ratio:180/283}
.slot.nx{border:2px solid #fff;background:#fff2}
.s0{color:var(--s0)}.s1{color:var(--s1)}.s2{color:var(--s2)}.s3{color:var(--s3)}
.slot.hole{-webkit-touch-callout:none;user-select:none;-webkit-user-select:none}
.hid:not(.peek) .slot.hole{background:#9a1c28 url(photos/back.jpg) center/100% 100%}
.hid:not(.peek) .slot.hole.hw{background:linear-gradient(120deg,#b3202a,#7d0f18)}
.hid:not(.peek) .slot.hole .f{display:none}
.tip{margin-top:10px;font-size:14px;font-weight:600}
.res{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;padding:10px 0 7px}
.rl{flex:1;display:grid;gap:8px;justify-items:start}.eye{width:auto;min-height:44px;font-size:15px;border-color:var(--line);padding:6px 14px}
#pct{flex:none;text-align:right;font-size:clamp(58px,17vw,92px);font-weight:300;line-height:.95;letter-spacing:-.05em;font-variant-numeric:tabular-nums;white-space:nowrap}
#pct small{font-size:.42em;margin-left:2px;color:var(--mute);letter-spacing:0}
.wtl{display:flex;height:3px;background:var(--line)}.wtl span{transition:width .3s}.wtl .w{background:var(--win)}.wtl .t{background:var(--tie)}.wtl .l{background:var(--lose)}
.legend{display:flex;justify-content:space-between;gap:8px;margin-top:5px;font-size:14px;font-variant-numeric:tabular-nums}
.legend .w b,.lead.good b{color:var(--win)}.legend .l b,.lead.bad b,.bad .ogh{color:var(--lose)}
.pad{margin-top:8px;border-top:1px solid var(--line)}
.padh{display:flex;align-items:center;gap:8px;min-height:50px}.padh b{margin-right:auto;font-size:16px;line-height:1.3}.padh .nv{height:50px;color:var(--ink)}
.pad.done #nexth{background:var(--btn);color:var(--btni);height:46px;padding:0 18px;font-weight:700;border-radius:var(--rs)}.pad.done #nexth::before{display:none}
.kp{display:grid;grid-template-columns:repeat(13,minmax(0,1fr));gap:3px}
.kp button{height:50px;border:0;border-radius:6px;background:#fbfaf6;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;font-weight:800;font-size:17px;letter-spacing:-.05em}
.kp button i{font-style:normal;font-size:15px}
.kp button:disabled{opacity:.16}
.kp button:not(:disabled):active{opacity:.6}
.kp .no{animation:no .3s}@keyframes no{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
.kp .sp{grid-column:1/-1;height:2px}
@media(max-width:560px){.kp{grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.kp button{height:44px;flex-direction:row;gap:2px;font-size:19px}.kp button i{font-size:16px}}
/* 섯다 자판: 화투 그림 + 월 */
.kp.hwk{grid-template-columns:repeat(5,minmax(0,1fr));gap:6px 4px}
.kp.hwk button{height:62px;flex-direction:row;justify-content:flex-start;gap:0;background:#1d1d1d;color:#fff;font-size:20px;font-weight:700}
.kp.hwk .hp{width:39px;height:62px;flex:none}
.kp.hwk span:not(.sp){flex:1;display:grid;justify-items:center;line-height:1.1}
.kp.hwk em{font-style:normal;font-size:12px;font-weight:600;letter-spacing:0;color:#ffb3ab;min-height:14px}
@media(max-width:360px){.seats{gap:2px 3px}.chip{width:45px;height:45px}.kp.hwk button{height:54px;font-size:17px}.kp.hwk .hp{width:34px;height:54px}.kp.hwk em{font-size:11px;letter-spacing:-.06em}}
.dead{display:flex;flex-wrap:wrap;gap:0 18px;align-items:center;margin-top:8px;border-top:1px solid var(--line)}
.dg{display:inline-flex;gap:5px;align-items:center;background:none;border:0;padding:0;min-height:48px;font-size:15px}.dg.add{color:var(--mute)}
.mc{display:inline-block;background:#fbfaf6;border-radius:2px;padding:1px 5px;font-weight:800;font-size:15px;line-height:1.35;white-space:nowrap}
.mh{display:inline-flex;align-items:center;gap:5px;font-size:14px;margin-right:6px;white-space:nowrap}.mh .hp{width:24px;height:38px}
.made h2{font-size:26px;margin:2px 0}.hidn{display:none}
.hid:not(.peek) .hidn{display:block}
.hid:not(.peek) :is(#made,#madeN,#nutc,#nextc,#distc){display:none!important}
.lead{margin:0 0 12px;font-size:15px}.lead b{font-size:17px}
.og{margin-bottom:14px}.og:last-child{margin-bottom:0}
.ogh{display:flex;justify-content:space-between;gap:8px;font-weight:600;margin-bottom:5px}.ogh span{color:var(--mute);font-weight:400;font-size:14px;white-space:nowrap}
.chips{display:flex;flex-wrap:wrap;align-items:center;gap:4px}
.tb .bar{grid-template-columns:8.4em minmax(0,1fr) 3.4em}.bar.cur{font-weight:700}
.heat{display:grid;grid-template-columns:18px repeat(13,minmax(0,1fr));gap:2px;margin-top:12px}
.hc{padding:4px 0 3px;text-align:center;line-height:1.15;font-size:13px;letter-spacing:-.04em;font-variant-numeric:tabular-nums;color:#fff}
.hc b{display:block;font-weight:700}.hc.x{opacity:.25}.hc.dk{color:#0b1a12}
.rh{display:grid;place-items:center;font-size:15px}.rh.s0{color:var(--l0)}.rh.s1{color:var(--l1)}.rh.s2{color:var(--l2)}.rh.s3{color:var(--l3)}
.hleg{margin-top:10px}
.more summary{list-style:none;display:grid;place-items:center;min-height:46px;margin-top:10px;border-color:var(--line);font-size:15px;cursor:pointer}.more summary::-webkit-details-marker{display:none}
.prev{display:flex;gap:4px}.ps{border:1px solid var(--line);background:none;min-width:44px;height:44px;padding:0;display:grid;place-items:center;font-weight:700}.ps.on{border:2px solid var(--ink)}
.sh .tabs{margin-bottom:12px}
.odt>div{display:grid;grid-template-columns:minmax(0,1fr) 58px 58px;gap:6px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);font-size:15px;line-height:1.4}.odt.one>div{grid-template-columns:minmax(0,1fr) 64px}.odt small{display:block;color:var(--mute);font-size:13px}.odt b{text-align:right;font-size:17px;font-variant-numeric:tabular-nums}.odt .h{padding:0 0 4px}.odt .h b{font-size:13px;font-weight:400;color:var(--mute)}
.rr2{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;padding:13px 0;border-bottom:1px solid var(--line)}
.rr2 h3{font-size:17px}.rr2 p{font-size:14px;color:var(--mute);grid-column:1}.rr2 .chips{grid-column:1/-1}.rr2 .pc{grid-row:1;grid-column:2;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.sg{display:grid;grid-template-columns:repeat(13,minmax(0,1fr));gap:1px;margin:6px 0 10px}
.sg button{aspect-ratio:1;border:0;padding:0;font-size:13px;font-weight:700;letter-spacing:-.06em;color:#fff}.sg .dk{color:#111}.sg .me{outline:3px solid #ff7a70;outline-offset:-1px;z-index:1}
.sinfo{min-height:1.6em;font-size:16px;margin-top:10px}
.gd{margin:0;display:grid;gap:12px}.gd dt{font-weight:700}.gd dd{margin:0;color:var(--mute);font-size:15px}
`;
GG.cardCss=css+STYLE.css; // 세븐포커도 같은 탁자 모양을 써요
game('holdem',{name:'텍사스 홀덤',man:[2,10],find:'포커 카드 승률 확률 스타일 홍진호 임요환',css:GG.cardCss});
game('sutda',{name:'섯다',cat:'화투',man:[2,10],find:'화투 승률 확률',css});
}
