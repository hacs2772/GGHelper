# 윷 · 사다리 · 낱말 카드 그림: tex/yutr.png(등) yutf.png(배) yutm.png(배, 빽도 표시) ladder.png w1~w3.png q1~q2.png. python textures3.py
import random,numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageFont
PEN='tex/NanumPenScript-Regular.ttf';PR='tex/NanumMyeongjo-ExtraBold.ttf'
def wood(W,H,a,b,seed,out,marks=None):
    r=np.random.default_rng(seed)
    def n(w,h):return np.asarray(Image.fromarray(r.random((h,w)).astype('float32'),'F').resize((W,H),Image.BICUBIC))
    k=np.clip(.5*n(5,18)+.35*n(9,60)+.25*n(30,120)-.05,0,1)[...,None];c=np.array(a,float)*(1-k)+np.array(b,float)*k;c*=(.9+.2*n(60,H//2))[...,None]
    im=Image.fromarray(np.clip(c,0,255).astype('uint8'))
    if marks:
        m=Image.new('L',(W,H),0);marks(ImageDraw.Draw(m),W,H);m=m.filter(ImageFilter.GaussianBlur(3));im.paste(Image.new('RGB',(W,H),(26,12,6)),(0,0),m.point(lambda v:int(v*.93)))
    im.save(f'tex/{out}.png')
def xs(d,W,H):
    for cx in(.3,.5,.7):
        x=W*cx;s=W*.05
        for t in(-1,1):d.line((x-s,H*.5-t*H*.27,x+s,H*.5+t*H*.27),fill=255,width=17)
def one(d,W,H):
    x=W*.5
    for t in(-1,1):d.line((x-55,H*.5-t*70,x+55,H*.5+t*70),fill=255,width=17)
wood(2000,460,(92,46,20),(140,80,40),1,'yutr',xs);wood(2000,300,(226,190,136),(204,160,104),2,'yutf');wood(2000,300,(226,190,136),(204,160,104),3,'yutm',one)
def paper(W,H,seed,c=(242,240,232)):
    r=np.random.default_rng(seed);g=r.normal(0,2.2,(H,W,1));return Image.fromarray(np.clip(np.array(c,float)+g,0,255).astype('uint8'))
random.seed(6)
def pen(d,pts,c,w):
    for _ in range(3):
        q=[(x+random.uniform(-2.5,2.5),y+random.uniform(-2.5,2.5)) for x,y in pts];d.line(q,fill=c,width=w,joint='curve')
W,H=1800,1500;im=paper(W,H,5);d=ImageDraw.Draw(im);ink=(38,40,50);X=[240+i*330 for i in range(5)];T,Bm=310,1190;f=ImageFont.truetype(PEN,150)
for x,t in zip(X,('민지','도윤','서아','준호','나')):d.text((x,200),t,font=f,fill=ink,anchor='mm')
for x in X:pen(d,[(x,T),(x+4,(T+Bm)/2),(x,Bm)],ink,9)
R=[(0,380),(2,430),(1,520),(3,560),(0,650),(2,700),(1,790),(3,830),(0,900),(2,960),(1,1040),(3,1100)]
for g,y in R:pen(d,[(X[g],y),(X[g+1],y+random.uniform(-14,14))],ink,9)
for x,t in zip(X,('꽝','꽝','당첨','꽝','꽝')):d.text((x,1310),t,font=f,fill=(190,34,30) if t=='당첨' else ink,anchor='mm')
c=0;y=T;p=[(X[0],T)]
for g,yy in R:
    if g==c or g+1==c:p.append((X[c],yy));c=c+1 if g==c else c-1;p.append((X[c],yy))
p.append((X[c],Bm));pen(d,p,(200,30,28),13);im.filter(ImageFilter.GaussianBlur(.8)).save('tex/ladder.png')
def word(t,out,font=PEN,size=430,c=(30,32,44),seed=9,W=1500,H=1000):
    im=paper(W,H,seed);d=ImageDraw.Draw(im);d.multiline_text((W/2,H*.5),t,font=ImageFont.truetype(font,size),fill=c,anchor='mm',align='center',spacing=30);im.filter(ImageFilter.GaussianBlur(.8)).save(f'tex/{out}.png')
word('펭귄','w1',size=560);word('소방관','w2',seed=10,size=500);word('줄다리기','w3',seed=11,size=440)
word('산?','q1',seed=12,size=620,c=(24,92,60));word('바다?','q2',seed=13,size=560,c=(24,70,140))
# 숫자야구 · 빙고 종이, 차례 시계 글자판
W,H=1440,1800;im=paper(W,H,15);d=ImageDraw.Draw(im);f=ImageFont.truetype(PEN,260);red=(190,34,30)
for y in range(150,H,150):d.line((0,y,W,y),fill=(178,200,214),width=3)
for i,(a,b,c) in enumerate((('123','0S 2B',ink),('247','0S 0B',ink),('315','1S 1B',ink),('361','2S 0B',ink),('381','3S !',red))):
    y=260+i*300;d.text((150,y),'  '.join(a),font=f,fill=c,anchor='lm');d.text((820,y),b,font=f,fill=(24,70,140) if c==ink else red,anchor='lm')
im.filter(ImageFilter.GaussianBlur(.8)).save('tex/nums.png')
W=H=1600;im=paper(W,H,16);d=ImageDraw.Draw(im);random.seed(9);N=list(range(1,26));random.shuffle(N);A,S=130,268;f=ImageFont.truetype(PEN,190)
for i in range(6):pen(d,[(A,A+i*S),(A+5*S,A+i*S+random.uniform(-6,6))],ink,8);pen(d,[(A+i*S,A),(A+i*S+random.uniform(-6,6),A+5*S)],ink,8)
on={0,3,6,7,10,11,12,13,14,18,20,24,1}
for i,n in enumerate(N):
    x,y=A+S*(i%5+.5),A+S*(i//5+.5);d.text((x,y),str(n),font=f,fill=ink,anchor='mm')
    if i in on:pen(d,[(x+100*np.cos(t),y+92*np.sin(t)) for t in np.linspace(.3,6.7,30)],red,11)
pen(d,[(60,A+S*2.5),(1540,A+S*2.5)],red,15);im.filter(ImageFilter.GaussianBlur(.8)).save('tex/bingo.png')
def dial(out,mn,seed):
    W=1200;im=Image.new('RGB',(W,W),(244,241,230));d=ImageDraw.Draw(im);c=W/2;f=ImageFont.truetype(PR,120)
    for i in range(60):
        a=np.pi*i/30;r=c-40;q=r-(70 if i%5==0 else 34);d.line((c+np.sin(a)*r,c-np.cos(a)*r,c+np.sin(a)*q,c-np.cos(a)*q),fill=(24,24,26),width=14 if i%5==0 else 5)
    for i in range(1,13):a=np.pi*i/6;d.text((c+np.sin(a)*(c-190),c-np.cos(a)*(c-190)),str(i),font=f,fill=(24,24,26),anchor='mm')
    def hand(a,l,w,k=(16,16,18)):
        s,o=np.sin(a),np.cos(a);d.polygon([(c-o*w,c-s*w),(c+s*l,c-o*l),(c+o*w,c+s*w),(c-s*90,c+o*90)],fill=k)
    hand(np.pi*mn/30,470,20);hand(np.pi/6*(11+mn/60),300,28);hand(np.pi*seed/30,500,7,(190,30,28));d.ellipse((c-36,c-36,c+36,c+36),fill=(16,16,18));im.filter(ImageFilter.GaussianBlur(.7)).save(f'tex/{out}.png')
dial('dial1',48,20);dial('dial2',55,41)
# 돌림판: 종이에 색연필로 칠하고 펜으로 적은 것
def wheel(out,L,seed=21,W=1600):
    im=paper(W,W,seed);c=W/2;random.seed(seed);n=len(L);lay=Image.new('RGBA',(W,W),(0,0,0,0));q=ImageDraw.Draw(lay);col=[(206,70,62),(236,190,84),(92,140,176),(120,160,104)]
    for i in range(n):
        a,b=360*i/n,360*(i+1)/n;m=Image.new('L',(W,W),0);ImageDraw.Draw(m).pieslice((40,40,W-40,W-40),a,b,fill=255);h=Image.new('RGBA',(W,W),(0,0,0,0));hd=ImageDraw.Draw(h);y=0
        while y<W*2:hd.line((0,y,y*1.0,0),fill=(*col[i%4],random.randint(120,175)),width=random.randint(7,11));y+=random.uniform(9,13)
        z=Image.new('RGBA',(W,W),(0,0,0,0));z.paste(h,(0,0),m);lay=Image.alpha_composite(lay,z)
    im.paste(lay,(0,0),lay);d=ImageDraw.Draw(im)
    for i in range(n):
        a=2*np.pi*i/n;pen(d,[(c,c),(c+(c-40)*np.cos(a),c+(c-40)*np.sin(a))],ink,8);t=Image.new('RGBA',(W,W),(0,0,0,0));ImageDraw.Draw(t).text((c+c*.56,c),L[i],font=ImageFont.truetype(PEN,190),fill=ink,anchor='mm');t=t.rotate(-360*(i+.5)/n,resample=Image.BICUBIC);im.paste(t,(0,0),t)
    pen(d,[(c+(c-40)*np.cos(t),c+(c-40)*np.sin(t)) for t in np.linspace(0,6.3,120)],ink,9);im.filter(ImageFilter.GaussianBlur(.8)).save(f'tex/{out}.png')
wheel('wheel',['짜장면','김밥','피자','떡볶이','치킨','라면','햄버거','국밥'])
