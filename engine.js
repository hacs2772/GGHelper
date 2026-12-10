/* GGHelper 계산 엔진
   족보 판정(7장 중 가장 좋은 5장)과 몬테카를로 시뮬레이션.
   브라우저 기능(document, window)을 쓰지 않아요. 그래서 scripts/check.mjs가 node로 그대로 불러 검사해요. */
(function (root) {
  const RK=['2','3','4','5','6','7','8','9','10','J','Q','K','A'],RT=['2','3','4','5','6','7','8','9','T','J','Q','K','A'];
  const SU=['♠','♥','♦','♣'],SUN=['스페이드','하트','다이아','클로버'];
  const CAT=['하이카드','원페어','투페어','트리플','스트레이트','플러시','풀하우스','포카드','스트레이트 플러시'];
  const C=t=>RK.indexOf(t.slice(0,-1))*4+'shdc'.indexOf(t.slice(-1));

  /* ---------- 7-card evaluator: bigger score wins ---------- */
  const STR=new Int8Array(8192),POP=new Uint8Array(8192);
  for(let m=0;m<8192;m++){let p=0,x=m;while(x){p+=x&1;x>>=1}POP[m]=p;let s=-1;for(let t=12;t>=4;t--)if(((m>>(t-4))&31)===31){s=t;break}if(s<0&&(m&4111)===4111)s=3;STR[m]=s}
  const CNT=new Uint8Array(13),SM=new Int32Array(4);
  const top5=m=>{let v=0,k=0;for(let r=12;r>=0&&k<5;r--)if(m>>r&1){v=v<<4|r;k++}return v<<4*(5-k)};
  function ev(cs,n){
    CNT.fill(0);SM[0]=SM[1]=SM[2]=SM[3]=0;let rm=0;
    for(let i=0;i<n;i++){const c=cs[i],r=c>>2;CNT[r]++;SM[c&3]|=1<<r;rm|=1<<r}
    for(let s=0;s<4;s++)if(POP[SM[s]]>=5){const m=SM[s],t=STR[m];return t>=0?8<<20|t<<16:5<<20|top5(m)}
    let q=-1,t1=-1,t2=-1,p1=-1,p2=-1;
    for(let r=12;r>=0;r--){const k=CNT[r];if(k===4)q=r;else if(k===3){if(t1<0)t1=r;else if(t2<0)t2=r}else if(k===2){if(p1<0)p1=r;else if(p2<0)p2=r}}
    if(q>=0)return 7<<20|q<<16|(top5(rm&~(1<<q))>>16)<<12;
    if(t1>=0&&(t2>=0||p1>=0))return 6<<20|t1<<16|Math.max(t2,p1)<<12;
    const st=STR[rm];if(st>=0)return 4<<20|st<<16;
    if(t1>=0)return 3<<20|t1<<16|(top5(rm&~(1<<t1))>>12)<<8;
    if(p2>=0)return 2<<20|p1<<16|p2<<12|(top5(rm&~(1<<p1)&~(1<<p2))>>16)<<8;
    if(p1>=0)return 1<<20|p1<<16|(top5(rm&~(1<<p1))>>8)<<4;
    return top5(rm);
  }
  function handName(sc){
    const c=sc>>20,a=RK[sc>>16&15],b=RK[sc>>12&15],t=sc>>16&15;
    return c===8?(t===12?'로열 스트레이트 플러시':`${a} 탑 스트레이트 플러시`):c===7?`${a} 포카드`:c===6?`${a} 풀하우스 (${b} 페어)`:c===5?`${a} 탑 플러시`:
      c===4?(t===12?'마운틴 (A 탑 스트레이트)':t===3?'백스트레이트 (A-2-3-4-5)':`${a} 탑 스트레이트`):c===3?`${a} 트리플`:c===2?`${a}·${b} 투페어`:c===1?`${a} 원페어`:`${a} 하이카드`;
  }

  /* ---------- Monte Carlo ---------- */
  let seed=(Date.now()^0x9e3779b9)>>>0||7;
  const rnd=n=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%n};
  const H=new Int32Array(7),O=new Int32Array(7);
  // fix: 살아 있는 상대 중 카드가 보인 사람들의 패. [[a,b],...] 모르는 칸은 -1. 그 카드는 덱(g.D)에서 이미 빠져 있어야 해요
  function sim(g,hole,opp,fix){
    const D=g.D,B=g.B,k=B.length;let L=D.length;
    H[0]=hole[0];H[1]=hole[1];
    for(let i=0;i<k;i++)H[2+i]=B[i];
    for(let i=k;i<5;i++){const j=rnd(L),c=D[j];D[j]=D[--L];D[L]=c;H[2+i]=c}
    const me=ev(H,7);g.cat[me>>20]++;g.n++;
    for(let i=2;i<7;i++)O[i]=H[i];
    let tie=0;
    for(let p=0;p<opp;p++){
      const f=fix&&fix[p];let j,c;
      if(f&&f[0]>=0)O[0]=f[0];else{j=rnd(L);c=D[j];D[j]=D[--L];D[L]=c;O[0]=c}
      if(f&&f[1]>=0)O[1]=f[1];else{j=rnd(L);c=D[j];D[j]=D[--L];D[L]=c;O[1]=c}
      const v=ev(O,7);if(v>me)return;if(v===me)tie=1;
    }
    if(tie)g.t++;else g.w++;
  }
  const grp=(c,B,deck,hole)=>({c,B,D:Int32Array.from(c<0?deck:deck.filter(x=>x!==c)),w:0,t:0,n:0,cat:new Float64Array(9),ac:c<0?-1:ev([...hole,...B],2+B.length)>>20});

  // 지금 보드에서 나를 이기는 상대 패: 남은 카드로 만들 수 있는 두 장 조합을 전부 따져요 (최대 1081개)
  // dead: 덱에서 확실히 빠진 카드 (다이하며 깐 패, 흘린 카드). 살아 있는 상대의 보인 카드는 넣지 않아요
  function beaters(hole,board,dead){
    const k=board.length,mine=[...hole,...board],me=ev(mine,mine.length),used=new Set([...mine,...(dead||[])]),deck=[];
    for(let c=0;c<52;c++)if(!used.has(c))deck.push(c);
    const T=new Int32Array(7);for(let i=0;i<k;i++)T[2+i]=board[i];
    const g={};let total=0,beat=0,tie=0;
    for(let i=0;i<deck.length;i++)for(let j=i+1;j<deck.length;j++){
      T[0]=deck[i];T[1]=deck[j];const v=ev(T,2+k);total++;
      if(v>me){beat++;const c=v>>20,x=g[c]||(g[c]={cat:c,n:0,best:0,ex:null});x.n++;if(v>x.best){x.best=v;x.ex=[deck[i],deck[j]]}}
      else if(v===me)tie++;
    }
    return{me,total,beat,tie,groups:Object.values(g).sort((a,b)=>b.cat-a.cat)};
  }

  const api = { RK, RT, SU, SUN, CAT, C, STR, ev, handName, sim, grp, beaters };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GGEngine = api;
})(typeof self !== 'undefined' ? self : this);
