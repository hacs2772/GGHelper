from PIL import Image,ImageDraw,ImageFont,ImageFilter
import random,math
T='tex/';F=lambda n,s:ImageFont.truetype(T+n,s)
import glob,subprocess
DV=subprocess.run("fc-list | grep -i 'DejaVuSans.ttf' | cut -d: -f1 | head -1",shell=True,capture_output=True,text=True).stdout.strip()
def rk(s):
    f=F('Rokkitt.ttf',s)
    try:f.set_variation_by_axes([700])
    except Exception:pass
    return f
def suit(ch,s,c):
    im=Image.new('RGBA',(s*2,s*2));d=ImageDraw.Draw(im);d.text((s,s),ch,font=ImageFont.truetype(DV,s),fill=c,anchor='mm');return im.crop(im.getbbox())
def card(name,r,ch,red,pips):
    W,H=750,1050;c=(190,22,34) if red else (22,22,26);im=Image.new('RGB',(W,H),(250,249,245))
    half=Image.new('RGBA',(W,H));d=ImageDraw.Draw(half);d.text((72,95),r,font=rk(165),fill=c,anchor='mm');s=suit(ch,100,c);half.alpha_composite(s,(72-s.width//2,170))
    im.paste(half,(0,0),half);q=half.rotate(180);im.paste(q,(0,0),q)
    if pips==1:s=suit(ch,430,c);im.paste(s,((W-s.width)//2,(H-s.height)//2),s)
    else:
        d=ImageDraw.Draw(im);d.rectangle((150,110,W-150,H-110),outline=c,width=4)
        s=suit(ch,150,c);im.paste(s,(175,135),s);q=s.rotate(180);im.paste(q,(W-175-s.width,H-135-s.height),q)
        d.text((W/2,H/2),r,font=rk(480),fill=c,anchor='mm')
    im.save(T+name+'.png')
def back(name,a,b):
    W,H=750,1050;im=Image.new('RGB',(W,H),(248,246,240));d=ImageDraw.Draw(im);d.rectangle((45,45,W-45,H-45),fill=a)
    for y in range(60,H-60,30):
        for x in range(60,W-60,30):
            if x+26<W-50 and y+26<H-50:d.polygon([(x+13,y+2),(x+24,y+13),(x+13,y+24),(x+2,y+13)],fill=b)
    d.rectangle((60,60,W-60,H-60),outline=(248,246,240),width=5);im.save(T+name+'.png')
HW,HH=700,1100
def hw():im=Image.new('RGB',(HW,HH),(22,20,20));d=ImageDraw.Draw(im);d.rectangle((26,26,HW-26,HH-26),fill=(243,237,220));return im,d
def frame(im):d=ImageDraw.Draw(im);d.rectangle((0,0,HW-1,HH-1),outline=(22,20,20),width=27);return im
def geese(d,x,y,s):
    d.polygon([(x-s*1.6,y-s*.7),(x-s*.3,y),(x+s*.2,y-s*1.3),(x+s*.5,y),(x+s*1.7,y+s*.25),(x+s*.3,y+s*.45),(x-s*.6,y+s*.35)],fill=(26,24,28))
def hill(d):
    d.polygon([(26,HH)]+[(x,760-250*math.sin((x-26)/(HW-52)*math.pi*.86+.12)+6*math.sin(x/9)) for x in range(26,HW-20,6)]+[(HW-26,HH)],fill=(24,23,26))
def rib(n,txt,col,plant):
    im,d=hw();random.seed(n)
    plant(im,d)
    r=Image.new('RGBA',(210,900));q=ImageDraw.Draw(r);q.polygon([(0,20),(190,0),(205,860),(20,890)],fill=col)
    for i,ch in enumerate(txt):q.text((103,230+i*190),ch,font=F('NanumMyeongjo-ExtraBold.ttf',150),fill=(24,20,22),anchor='mm')
    r=r.rotate(-7,expand=1,resample=Image.BICUBIC);im.paste(r,(200,90),r);frame(im).save(T+f'h{n}.png')
def flower(d,x,y,s,c,m):
    a0=random.random()*6
    for k in range(5):
        a=a0+k*math.tau/5;d.ellipse((x+math.cos(a)*s*.6-s*.52,y+math.sin(a)*s*.6-s*.52,x+math.cos(a)*s*.6+s*.52,y+math.sin(a)*s*.6+s*.52),fill=c)
    d.ellipse((x-s*.24,y-s*.24,x+s*.24,y+s*.24),fill=m)
def pine(im,d):
    d.line([(60,1050),(180,760),(110,480)],fill=(120,40,34),width=46,joint='curve')
    for x,y,s in((170,880,170),(520,930,190),(560,640,150),(130,560,150),(540,250,150),(160,240,140)):
        d.pieslice((x-s,y-s*.75,x+s,y+s*1.05),180,360,fill=(28,46,34))
        for k in range(11):a=math.pi+math.pi*k/10;d.line((x,y+s*.1,x+math.cos(a)*s*1.03,y+s*.12+math.sin(a)*s*.92),fill=(90,120,84),width=5)
def plum(im,d):
    d.line([(90,1060),(230,760),(150,470),(330,200)],fill=(40,34,34),width=34,joint='curve');d.line([(230,760),(520,600),(610,330)],fill=(40,34,34),width=22,joint='curve')
    for x,y in((150,470),(330,200),(610,330),(520,600),(560,800),(180,880),(420,950),(110,240),(590,150)):flower(d,x,y,78,(200,34,44),(240,205,96))
def cherry(im,d):
    for _ in range(30):flower(d,random.randint(70,630),random.randint(80,1030),random.randint(56,78),random.choice([(214,60,76),(232,120,130),(240,164,168)]),(250,236,190))
import os;os.makedirs('hwout',exist_ok=True)
K=(26,24,27);RED=(200,28,36);Y=(238,186,52);CR=(243,237,220);PU=(74,58,130)
def leaf(d,x,y,s,a,c,w=.42):
    p=[]
    for k in range(13):
        t=k/12*math.pi;p.append((s*k/12,-math.sin(t)*s*w))
    for k in range(12,-1,-1):
        t=k/12*math.pi;p.append((s*k/12,math.sin(t)*s*w))
    d.polygon([(x+u*math.cos(a)-v*math.sin(a),y+u*math.sin(a)+v*math.cos(a)) for u,v in p],fill=c)
def wist(im,d):
    for x in(110,240,380,510,620):
        L=random.randint(620,1000);d.line([(x,30),(x-14,L//2),(x+8,L)],fill=K,width=7)
        for y in range(80,L,58):leaf(d,x,y,74,math.pi*.28,K,.24);leaf(d,x,y+22,74,math.pi*.72,K,.24)
    for x in(175,445,570):
        for y in range(200,560,48):d.ellipse((x-19,y,x+19,y+40),fill=RED)
def iris(im,d):
    for x,a in((90,-1.45),(190,-1.62),(300,-1.5),(410,-1.66),(520,-1.46),(620,-1.66)):leaf(d,x,1080,760,a,(34,62,48),.055)
    for x,y in((200,330),(470,250),(350,560)):
        d.line((x,y+30,x+10,1070),fill=(34,62,48),width=12)
        for a in(-2.6,-1.57,-.5,.9,2.2):leaf(d,x,y,120,a,PU,.34)
        leaf(d,x,y,70,1.57,Y,.3)
def peony(im,d):
    for x,y,a in((120,930,-.6),(560,980,-2.4),(90,330,.5),(610,420,2.7),(330,1010,-1.6),(420,120,2)):leaf(d,x,y,230,a,(30,54,40),.3)
    for x,y,s in((250,340,190),(470,740,205)):
        for rr,c in((1,RED),(.72,(226,84,92)),(.44,(244,180,176))):
            for k in range(8):a=k*math.tau/8+rr;d.ellipse((x+math.cos(a)*s*rr*.55-s*rr*.42,y+math.sin(a)*s*rr*.55-s*rr*.42,x+math.cos(a)*s*rr*.55+s*rr*.42,y+math.sin(a)*s*rr*.55+s*rr*.42),fill=c)
        d.ellipse((x-24,y-24,x+24,y+24),fill=Y)
def clov(im,d):
    for x,t in((90,-60),(250,40),(400,-30),(540,50),(640,-40)):
        d.line([(x,1075),(x+t//2,560),(x+t,90)],fill=K,width=8)
        for y in range(120,1040,74):
            f=(y-90)/985;xx=x+t*(1-f);c=RED if (y//74)%3 else K
            for a in(-2.5,-.6,-1.57):leaf(d,xx,y,58,a,c,.36)
def chry(im,d):
    for x,y,a in((130,1000,-.5),(520,1010,-2.3),(620,560,2.5),(90,600,.3),(350,180,1)):leaf(d,x,y,200,a,(34,62,48),.34)
    for x,y,s,c in((220,300,165,Y),(480,520,175,RED),(230,800,170,Y)):
        for k in range(22):leaf(d,x,y,s,k*math.tau/22,c,.09)
        for k in range(16):leaf(d,x,y,s*.62,k*math.tau/16+.1,(250,226,150) if c==Y else (232,110,110),.1)
        d.ellipse((x-24,y-24,x+24,y+24),fill=K)
def maple(im,d):
    d.line([(60,1070),(260,650),(200,60)],fill=K,width=24,joint='curve');d.line([(260,650),(600,300)],fill=K,width=16)
    for _ in range(17):
        x,y,s,o=random.randint(90,610),random.randint(90,1010),random.randint(82,112),random.random()*6;c=random.choice([RED,(222,74,40),Y,RED])
        for k,m in((0,1),(1,.86),(-1,.86),(2,.6),(-2,.6)):leaf(d,x,y,s*m,o+k*.72,c,.2)
def paul(im,d):
    for x,y,s in((180,860,250),(510,900,260),(350,620,250)):
        for a in(-2.45,-1.57,-.7,.5,2.64):leaf(d,x,y,s*(.95 if a==-1.57 else .8),a,K,.36)
        for a in(-2.45,-1.57,-.7):d.line((x,y,x+math.cos(a)*s*.7,y+math.sin(a)*s*.7),fill=(110,108,112),width=4)
    for x in(230,350,470):
        for y in range(120,360,46):d.ellipse((x-20,y,x+20,y+36),fill=RED if x==350 else (222,110,110))
def rain(im,d):
    for x in range(70,660,66):
        L=random.randint(560,940);d.line([(x+60,26),(x+20,L//2),(x,L)],fill=K,width=6)
        for y in range(90,L,44):leaf(d,x+60-60*y/L,y,50,1.9,K,.18)
    d.polygon([(26,1074),(26,880),(300,980),(430,900),(674,1010),(674,1074)],fill=RED)
def bird(d,x,y,s,c=RED,c2=Y):
    d.ellipse((x-s,y-s*.55,x+s*.8,y+s*.55),fill=c);d.ellipse((x+s*.35,y-s*.95,x+s*1.15,y-s*.15),fill=c);d.polygon([(x+s*1.1,y-s*.7),(x+s*1.5,y-s*.5),(x+s*1.1,y-s*.4)],fill=K);d.polygon([(x-s*.8,y),(x-s*2,y-s*.5),(x-s*1.9,y+s*.35)],fill=K);d.polygon([(x-s*.4,y-s*.1),(x+s*.3,y-s*.1),(x-s*.9,y-s*1.5)],fill=c2);d.ellipse((x+s*.68,y-s*.68,x+s*.82,y-s*.54),fill=CR)
def crane(d):
    d.ellipse((210,560,520,800),fill=(252,250,244),outline=K,width=8);d.line([(470,610),(560,450),(500,350)],fill=(252,250,244),width=44,joint='curve');d.ellipse((455,300,545,385),fill=(252,250,244),outline=K,width=6);d.pieslice((455,300,545,385),180,350,fill=RED);d.polygon([(460,335),(360,360),(462,365)],fill=K);d.polygon([(230,650),(90,610),(120,760),(260,760)],fill=K);d.line((330,795,310,1000),fill=K,width=12);d.line((400,795,410,1000),fill=K,width=12)
PL={1:pine,2:plum,3:cherry,4:wist,5:iris,6:peony,7:clov,8:lambda im,d:hill(d),9:chry,10:maple,11:paul,12:rain}
def ani(m,im,d):
    if m==2:bird(d,360,330,80,(60,96,60))
    if m==4:bird(d,350,720,85,(210,120,40),RED)
    if m==5:
        for i,(x,y) in enumerate(((60,760),(230,860),(400,760))):d.polygon([(x,y),(x+230,y-60),(x+240,y+10),(x+10,y+70)],fill=(196,120,60),outline=K)
    if m==6:
        for x,y,s in((430,300,120),(180,820,95)):
            for a,c in((-2.5,Y),(-.64,Y),(2.5,PU),(.64,PU)):leaf(d,x,y,s,a,c,.42)
            d.ellipse((x-9,y-s*.4,x+9,y+s*.5),fill=K)
    if m==7:d.ellipse((130,690,530,930),fill=(92,66,58));d.polygon([(480,740),(640,830),(620,880),(480,900)],fill=(92,66,58));d.polygon([(470,730),(500,650),(540,750)],fill=K);d.ellipse((540,790,562,812),fill=CR);[d.line((x,910,x-6,1000),fill=K,width=30) for x in(210,270,420,470)]
    if m==8:[geese(d,x,y,58) for x,y in((250,170),(450,260),(300,390))]
    if m==9:d.pieslice((230,560,590,920),0,180,fill=RED,outline=K,width=8);d.ellipse((230,700,590,780),fill=Y,outline=K,width=8);d.rectangle((370,915,450,970),fill=RED,outline=K,width=6)
    if m==10:
        B=(150,84,40);d.ellipse((180,620,500,800),fill=B);d.polygon([(420,700),(520,440),(590,470),(500,760)],fill=B);d.ellipse((490,390,640,490),fill=B);[d.line((x,780,x+o,1010),fill=B,width=26) for x,o in((230,-14),(290,6),(410,-6),(465,14))];d.line([(545,400),(500,300),(540,220)],fill=K,width=12);d.line([(590,400),(620,300),(590,230)],fill=K,width=12);[d.ellipse((x,y,x+22,y+22),fill=CR) for x,y in((250,670),(320,650),(390,690),(300,720))]
    if m==12:bird(d,330,560,95,Y,RED)
def kw(m,im,d):
    if m==1:d.ellipse((400,70,630,300),fill=RED);crane(d)
    if m==3:
        d.rectangle((26,660,674,1074),fill=CR)
        for i in range(6):d.rectangle((26+i*108,660,80+i*108,1074),fill=RED if i%2 else PU)
        for i in range(4):d.pieslice((26+i*162-10,560,26+i*162+172,790),0,180,fill=(238,228,200),outline=K,width=7)
        d.rectangle((26,650,674,682),fill=K)
    if m==11:bird(d,340,330,110,Y,RED);[d.line([(130,360),(60+i*20,460+i*50)],fill=RED,width=14) for i in range(4)]
    if m==12:d.pieslice((190,330,610,720),180,360,fill=PU,outline=K,width=8);d.line((400,520,400,820),fill=K,width=12);d.polygon([(300,960),(350,640),(450,640),(520,960)],fill=RED);d.ellipse((350,560,440,650),fill=(248,224,196),outline=K,width=6)
G=[*[(m,'k') for m in(1,3,8,11,12)],*[(m,'y') for m in(2,4,5,6,7,8,9,10,12)],*[(m,'h') for m in(1,2,3)],*[(m,'c') for m in(6,9,10)],*[(m,'d') for m in(4,5,7)],(12,'d')]
for i,(m,t) in enumerate(G):
    random.seed(m*7+1);im,d=hw()
    if m==8 and t=='k':im=Image.open(T+'h8k.png')
    else:
        PL[m](im,d)
        if t=='y':ani(m,im,d)
        if t=='k':
            kw(m,im,d);d.ellipse((560,965,655,1060),fill=RED);d.text((607,1012),'광',font=F('NanumMyeongjo-ExtraBold.ttf',62),fill=CR,anchor='mm')
        if t in'hcd':
            r=Image.new('RGBA',(210,900));q=ImageDraw.Draw(r);q.polygon([(0,20),(190,0),(205,860),(20,890)],fill=(38,66,150) if t=='c' else RED)
            for j,ch in enumerate({'h':'홍단','c':'청단','d':''}[t]):q.text((103,230+j*190),ch,font=F('NanumMyeongjo-ExtraBold.ttf',150),fill=K if t=='h' else CR,anchor='mm')
            r=r.rotate(-7,expand=1,resample=Image.BICUBIC);im.paste(r,(200,90),r)
    im=frame(im).resize((210,330),Image.LANCZOS);im.save(f'hwout/{i}.png')
o=Image.new('RGB',(12*150,2*240),'#888')
for i in range(24):
    m=Image.open(f'hwout/{i}.png').resize((144,226)) if os.path.exists(f'hwout/{i}.png') else None
    if m:o.paste(m,(i%12*150,i//12*240))
o.save('t.jpg');print(len(G))
