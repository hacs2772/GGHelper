# 메이플 · 롤 · 주식에 쓰는 그림: tex/leaf.png tex/leafv.png tex/graph.png, 영수증 종이 paper.jpg. python textures2.py
# 단풍잎(당단풍처럼 7갈래) 그림: 투명 바탕
import numpy as np,random,math
from PIL import Image,ImageDraw,ImageFilter
random.seed(4);np.random.seed(4);N=1800;cx,cy=N/2,N*.66;R=N*.60
L=[(0,1,.150),(37,.93,.140),(-37,.95,.142),(74,.74,.118),(-74,.71,.115),(113,.42,.082),(-113,.45,.085)]
mask=Image.new('L',(N,N),0);d=ImageDraw.Draw(mask);vein=Image.new('L',(N,N),0);v=ImageDraw.Draw(vein)
def P(a,t,o,ln):
    a2=math.radians(a+6*math.sin(t*2.2)*(1 if a>0 else -1 if a<0 else .3));dx,dy=math.sin(a2),-math.cos(a2);return(cx+dx*t*ln*R-dy*o*R,cy+dy*t*ln*R+dx*o*R)
for a,ln,w in L:
    prof=lambda t:w*(max(t,0)**.62)*(max(1-t,0)**.80)*2.05
    side=[];K=22
    for s in(1,-1):
        pts=[]
        for i in range(K*2+1):
            t=i/(K*2);saw=0 if i%2==0 else .017*(1-t)**.35*(1 if .2<t<.97 else .2)
            pts.append(P(a,min(1,t+(.012 if i%2 else 0)),s*(prof(t)+saw*random.uniform(.7,1.3)),ln))
        side.append(pts)
    d.polygon(side[0]+side[1][::-1],fill=255)
    for i in range(40):
        t=i/40;v.line([P(a,t,0,ln),P(a,t+1/40,0,ln)],fill=255,width=max(2,int(11*(1-t))))
    for i in range(2,15):
        t=i/16
        for s in(1,-1):
            q=[P(a,min(.99,t+.11*u),s*prof(min(.98,t+.05))*u*.93,ln) for u in np.linspace(0,1,7)];v.line(q,fill=150,width=3)
d.ellipse((cx-R*.07,cy-R*.07,cx+R*.07,cy+R*.07),fill=255)
mask=mask.filter(ImageFilter.GaussianBlur(1.6))
st=[(cx+R*.05*math.sin(t*2.6),cy+t*R*.50) for t in np.linspace(0,1,30)];d2=ImageDraw.Draw(mask);d2.line(st,fill=255,width=15,joint='curve')
def noise(s,seed):
    r=np.random.default_rng(seed).random((s,s))*255;return np.asarray(Image.fromarray(r.astype('uint8')).resize((N,N),Image.BICUBIC)).astype(float)/255
n=.5*noise(6,1)+.3*noise(18,2)+.2*noise(60,3);yy,xx=np.mgrid[0:N,0:N];rr=np.hypot(xx-cx,yy-cy)/R
k=np.clip(rr*.75+(n-.5)*1.1,0,1)[...,None]
c=np.array([214,92,18.])*(1-k)+np.array([150,14,10.])*k;fine=noise(420,5)[...,None];c*=.86+.28*fine
brown=np.clip((noise(26,8)-.78)*6,0,1)[...,None]*np.clip(rr*1.4-.3,0,1)[...,None];c=c*(1-.6*brown)+np.array([70,30,12.])*.6*brown
ve=np.asarray(vein.filter(ImageFilter.GaussianBlur(1.3))).astype(float)[...,None]/255;c=c*(1-.55*ve)+np.array([232,150,70.])*.55*ve
stm=np.zeros((N,N));im=Image.new('L',(N,N),0);ImageDraw.Draw(im).line(st,fill=255,width=15);stm=np.asarray(im)[...,None]/255.;c=c*(1-stm)+np.array([120,40,22.])*stm
o=np.dstack([np.clip(c,0,255),np.asarray(mask)]).astype('uint8');Image.fromarray(o,'RGBA').save('tex/leaf.png')
Image.fromarray(np.asarray(vein.filter(ImageFilter.GaussianBlur(3)))).save('tex/leafv.png')
# 모눈종이에 색연필로 그린 봉 그래프 (빨강 = 오름, 파랑 = 내림): 주식
random.seed(21);W,H=1800,1400;im=Image.new('RGB',(W,H),(240,238,230));d=ImageDraw.Draw(im)
for i in range(0,W,40):d.line((i,0,i,H),fill=(196,212,214) if i%200 else (160,186,192),width=2)
for i in range(0,H,40):d.line((0,i,W,i),fill=(196,212,214) if i%200 else (160,186,192),width=2)
p=980;xs=150
def sk(a,b,c,w):
    for _ in range(3):d.line([(a[0]+random.uniform(-2,2),a[1]+random.uniform(-2,2)),(b[0]+random.uniform(-2,2),b[1]+random.uniform(-2,2))],fill=c,width=w)
for k in range(21):
    dy=random.uniform(-95,62)-9;o,c=p,p+dy;c=max(200,min(1150,c));col=(196,40,38) if c<o else (38,74,160);t,b=min(o,c),max(o,c);x=xs+k*74
    sk((x+20,t-random.uniform(15,60)),(x+20,b+random.uniform(15,60)),col,4)
    for yy in np.arange(t,b,7):sk((x,yy+random.uniform(-2,2)),(x+40,yy+random.uniform(-4,4)),col,5)
    sk((x,t),(x+40,t),col,4);sk((x,b),(x+40,b),col,4);sk((x,t),(x,b),col,4);sk((x+40,t),(x+40,b),col,4);p=c
sk((110,150),(110,1270),(60,60,64),5);sk((110,1270),(1720,1270),(60,60,64),5)
im.filter(ImageFilter.GaussianBlur(.8)).save('tex/graph.png')
# 영수증 종이: 살짝 구겨진 감열지. 창가 빛이 왼쪽 위에서
import numpy as np
from PIL import Image
rg=np.random.default_rng(11);W,H=900,3000;yy,xx=np.mgrid[0:H,0:W].astype('float32')
def sm(sx,sy,seed):
    r=np.random.default_rng(seed).random((sy,sx)).astype('float32');return np.asarray(Image.fromarray(r,'F').resize((W,H),Image.BICUBIC))-.5
h=26*sm(3,9,1)+9*sm(7,22,2)
for _ in range(34):
    x0,y0=rg.random()*W,rg.random()*H;a=rg.normal(0,.5) if rg.random()<.6 else rg.random()*3.14;dx,dy=np.cos(a),np.sin(a)
    u=(xx-x0)*dx+(yy-y0)*dy;v=-(xx-x0)*dy+(yy-y0)*dx;ln=rg.uniform(120,520);w=rg.uniform(10,60);amp=rg.uniform(-2.6,2.6)
    h+=amp*np.exp(-np.abs(v)/w)*np.exp(-(u/ln)**2)
gx=np.gradient(h,axis=1);gy=np.gradient(h,axis=0);s=1-(gx*.75+gy*.9)*.5
s=np.clip(s,.80,1.10);s*=.965+.035*(1-xx/W)*1.4
edge=np.minimum(xx,W-xx);s*=1-.07*np.exp(-edge/16)
g=rg.normal(0,1,(H,W))*.9
base=np.array([239,238,233.]);o=base*s[...,None]+g[...,None];Image.fromarray(np.clip(o,0,252).astype('uint8')).save('paper.jpg',quality=80,optimize=True)
