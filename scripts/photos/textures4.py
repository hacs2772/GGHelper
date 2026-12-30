# 그림 맞히기: 스케치북에 색연필로 그린 고양이 tex/sketch.png. python textures4.py
import random,numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageChops
random.seed(6);W,H=2000,1500;g=np.random.default_rng(31).normal(0,2.4,(H,W,1));im=Image.fromarray(np.clip(np.array((244,242,235),float)+g,0,255).astype('uint8'))
grain=Image.fromarray((np.clip(np.random.default_rng(32).normal(.80,.22,(H//2,W//2)),0,1)*255).astype('uint8')).resize((W,H),Image.BILINEAR)
def put(m,c,k=1.):im.paste(Image.new('RGB',(W,H),c),(0,0),ImageChops.multiply(m.filter(ImageFilter.GaussianBlur(1.1)),grain).point(lambda v:int(v*k)))
def smooth(P,n=14,close=False):
    P=[np.array(p,float) for p in P];L=len(P);o=[]
    for i in range(L if close else L-1):
        a,b,c,d=[P[(i+k)%L] if close else P[min(max(i+k,0),L-1)] for k in(-1,0,1,2)]
        for t in np.linspace(0,1,n,endpoint=False):o.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return o+([o[0]] if close else [tuple(P[-1])])
def line(P,c,w=15,close=False):
    q=smooth(P,close=close);m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m)
    for r in range(3):
        a,b=random.uniform(0,6),random.uniform(0,6);z=[(x+5*np.sin(i*.11+a)+random.uniform(-1,1),y+5*np.sin(i*.09+b)+random.uniform(-1,1)) for i,(x,y) in enumerate(q)];d.line(z,fill=225,width=w-r*3,joint='curve')
    put(m,c)
def fill(P,c,ang=1.,gap=15,k=.8):
    m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon(smooth(P,close=True),fill=255);h=Image.new('L',(W,H),0);d=ImageDraw.Draw(h);y=-W
    while y<H+W:d.line([(x,y+x*ang*.6+9*np.sin(x*.006+y)) for x in range(0,W+40,40)],fill=random.randint(120,225),width=random.randint(9,15));y+=random.uniform(gap*.7,gap*1.3)
    put(ImageChops.multiply(m,h),c,k)
ink=(44,42,50);org=(226,122,34)
body=[(760,1240),(700,1060),(740,860),(860,760),(1040,770),(1150,880),(1190,1070),(1130,1240),(950,1270)]
head=[(660,600),(690,440),(700,270),(810,370),(950,350),(1090,370),(1210,270),(1210,440),(1240,600),(1180,730),(1050,800),(860,800),(730,730)]
tail=[(1160,1210),(1330,1220),(1440,1120),(1430,960),(1500,880)]
fill(body,org,1,12,1.);fill(head,org,-1,12,1.);line(tail,org,58);line(tail,org,40);line(body,ink,14,True);fill(head,(236,150,60),.4,40,.5);line(head,ink,15,True)
for s in(-1,1):
    c=950+s*140;line([(c-34,560),(c,528),(c+34,560)],ink,17);line([(950,655),(950+s*42,700),(950+s*92,672)],ink,13)
    for k in range(3):line([(950+s*190,630+k*36),(950+s*400,590+k*56)],ink,9)
    line([(950+s*95,1250),(950+s*85,1170),(950+s*30,1165),(950+s*20,1255)],ink,12)
m=Image.new('L',(W,H),0);ImageDraw.Draw(m).polygon([(915,620),(985,620),(950,662)],fill=240);put(m,(206,60,74))
sun=[(1640+120*np.cos(a),300+120*np.sin(a)) for a in np.linspace(0,6.28,9)[:-1]];fill(sun,(240,182,30),1);line(sun,(232,150,20),13,True)
for a in np.linspace(0,6.28,11)[:-1]:line([(1640+165*np.cos(a),300+165*np.sin(a)),(1640+238*np.cos(a),300+238*np.sin(a))],(232,150,20),13)
line([(140,1290),(420,1272),(700,1296),(1100,1284),(1500,1300),(1860,1280)],(60,134,72),16)
for x in range(170,1850,62):
    if not 690<x<1210:line([(x,1284),(x+random.uniform(-14,14),1284-random.uniform(40,78))],(60,134,72),10)
for x,y,c in((300,1040,(52,96,170)),(480,1120,(200,54,80))):
    line([(x,y+40),(x+8,1280)],(60,134,72),12)
    for a in np.linspace(0,6.28,6)[:-1]:p=[(x+44*np.cos(a)+30*np.cos(t),y+44*np.sin(a)+30*np.sin(t)) for t in np.linspace(0,6.28,7)[:-1]];fill(p,c,1,10,.9);line(p,c,8,True)
im.save('tex/sketch.png')
