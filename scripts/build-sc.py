# 스타1 빌드의 "대략 몇 분 몇 초"를 계산해요.
# 순서와 인구수: Liquipedia (CC BY-SA). 9드론 · 9오버풀은 clien.net 13822361 강좌, 9투는 sc1hub.com 9투 글. 생산 시간 · 비용: BWAPI UnitType.cpp. 가장 빠름 속도 1프레임 = 42ms.
# 일꾼은 쉬지 않고 뽑고, 돈이 모이는 대로 다음 것을 짓는다고 봐요. 자원 속도는 원문의 3해처리 뮤탈 스파이어 4:48~4:52에 맞췄어요.
import sys
F=1/.042
D={ # 이름: (미네랄, 가스, 프레임, 인구, 늘어나는 최대 인구)
'depot':(100,0,600,0,8),'rax':(150,0,1200,0,0),'ref':(100,0,600,0,0),'fac':(200,100,1200,0,0),'shop':(50,50,600,0,0),'tank':(150,100,750,2,0),'cc':(400,0,1800,0,10),'siege':(150,150,1200,0,0),
'pylon':(100,0,450,0,8),'forge':(150,0,600,0,0),'nexus':(400,0,1800,0,9),'gate':(150,0,900,0,0),'cannon':(150,0,750,0,0),'gas':(100,0,600,0,0),'core':(200,0,900,0,0),'zeal':(100,0,600,2,0),'goon2':(250,100,1500,4,0),'range':(150,150,2500,0,0),
'ovi':(100,0,600,0,8),'hat':(300,0,1800,-1,1),'pool':(200,0,1200,-1,0),'ext':(50,0,600,-1,0),'ling2':(100,0,420,2,0),'ling6':(150,0,420,3,0),'lair':(150,100,1500,0,0),'mspd':(100,100,1500,0,0),'spire':(200,150,1800,-1,0),'ovi3':(300,0,600,0,24)}
def sim(race,steps,per=float(sys.argv[1]) if len(sys.argv)>1 else 62,gasr=float(sys.argv[2]) if len(sys.argv)>2 else 270):
    m,g,w,sup,cap=50.,0.,4,4,{'T':10,'P':9,'Z':9}[race]
    t=0;dt=4;ev=[];done={};gas=0;cc=[0];lar=3.;hat=1;out=[];left=list(steps)
    while left and t<60*8*F:
        mw=max(0,w-3*gas);b=hat if race=='Z' else len(cc)
        eff=min(mw,9)+max(0,min(mw-9,9))*.75
        if t>4*F: m+=eff*per*dt/(60*F)  # 처음 4초는 미네랄까지 가는 시간
        g+=gas*gasr*dt/(60*F)
        if race=='Z': lar=min(lar+hat*dt/342,3*hat)
        for e in [e for e in ev if e[0]<=t]:
            ev.remove(e);k=e[1]
            if k=='w':w+=1
            elif k in('half','mspd1'):done[k]=1
            else:
                done[k]=done.get(k,0)+1;cap+=D[k][4]
                if k in('ref','gas','ext'):gas+=1
                if k=='hat':hat+=1
                if k in('cc','nexus'):cc.append(t)
        # 다음 것: 앞 건물이 아직 안 끝난 것은 건너뛰고 그 뒤의 것을 먼저 봐요
        st=None
        for x in left:
            if len(x)>2 and not done.get(x[2],0): continue
            st=x;break
        ok=False;c=(0,)
        if st:
            k,need=st[0],st[1];c=D[k];ok=sup>=need
            lv=1 if race=='Z' and k in('ovi','ling2','ling6') else 3 if k=='ovi3' else 0
            if ok and m>=c[0] and g>=c[1] and lar>=lv and (c[3]<=0 or sup+c[3]<=cap):
                m-=c[0];g-=c[1];sup+=c[3];lar-=lv
                if c[3]==-1:w-=1
                ev.append((t+c[2],k))
                if k=='spire': ev.append((t+900,'half'))
                if k=='mspd': ev.append((t,'mspd1'))
                out.append((k,need,t/F));left.remove(st);continue
        # 일꾼: 다음 것이 인구를 기다리거나, 돈이 남을 때
        spare=m-(c[0] if ok else 0)
        if race=='Z':
            if sup<cap and lar>=1 and spare>=50: m-=50;lar-=1;sup+=1;ev.append((t+300,'w'))
        else:
            for j,x in enumerate(cc):
                if x<=t and m>=50 and sup<cap: cc[j]=t+300;m-=50;sup+=1;ev.append((t+300,'w'));break
        t+=dt
    return out
B={
'시즈 탱크 더블 (TvP)':('T',[('depot',9),('rax',12,'depot'),('ref',12),('depot',15),('fac',16,'rax'),('shop',0,'fac'),('tank',0,'shop'),('cc',21),('depot',24),('siege',25,'shop')]),
'원배럭 더블 (TvZ)':('T',[('depot',9),('rax',11,'depot'),('cc',15)]),
'포지 더블 (PvZ)':('P',[('pylon',8),('forge',11,'pylon'),('nexus',15),('pylon',16),('gate',17),('cannon',18,'forge'),('gas',19),('core',20,'gate'),('zeal',22,'gate')]),
'노게이트 더블 (PvT)':('P',[('pylon',8),('nexus',13),('gate',14),('gas',15),('core',17,'gate'),('gate',17),('zeal',17,'gate'),('pylon',21),('goon2',21,'core'),('range',25,'core'),('pylon',27),('goon2',27)]),
'3해처리 뮤탈 (ZvT)':('Z',[('ovi',9),('hat',12),('pool',11),('hat',13),('ext',12),('ling2',0,'pool'),('ovi',16),('lair',0,'pool'),('ext',21),('mspd',0),('spire',0,'lair'),('ovi',24),('ovi3',0,'half')]),
'9드론 (ZvX)':('Z',[('pool',9),('ext',9),('ovi',8),('ling6',0,'pool'),('mspd',0,'pool'),('hat',0,'mspd1')]),
'9오버풀 (ZvP)':('Z',[('ovi',9),('pool',9),('ext',8),('ling6',0,'pool'),('mspd',0,'pool'),('hat',0,'mspd1')]),
'9투 (ZvP)':('Z',[('hat',9),('ovi',9),('pool',9),('ovi',11),('ling6',0,'pool'),('ling6',0,'pool'),('hat',19)]),
'12스포닝풀 (ZvZ)':('Z',[('ovi',9),('pool',12),('ext',11),('hat',11),('ling6',0,'pool'),('mspd',0,'pool'),('lair',0,'pool'),('spire',0,'lair')]),
}
if __name__=='__main__':
    for n,(r,s) in B.items():
        print(n);print('  '+' · '.join(f"{k}{'@'+str(q) if q else ''} {int(t//60)}:{int(t%60):02d}" for k,q,t in sim(r,s)))
