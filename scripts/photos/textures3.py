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
