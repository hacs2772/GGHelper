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
card('AS','A','♠',0,1);card('KH','K','♥',1,0);card('QC','Q','♣',0,0);card('7D','7','♦',1,1);card('10S','10','♠',0,1)
def back(name,a,b):
    W,H=750,1050;im=Image.new('RGB',(W,H),(248,246,240));d=ImageDraw.Draw(im);d.rectangle((45,45,W-45,H-45),fill=a)
    for y in range(60,H-60,30):
        for x in range(60,W-60,30):
            if x+26<W-50 and y+26<H-50:d.polygon([(x+13,y+2),(x+24,y+13),(x+13,y+24),(x+2,y+13)],fill=b)
    d.rectangle((60,60,W-60,H-60),outline=(248,246,240),width=5);im.save(T+name+'.png')
back('back',(150,24,34),(196,70,74))
# 화투: 직접 그린 단순한 그림 (전통 도안의 소재만)
HW,HH=700,1100
def hw():im=Image.new('RGB',(HW,HH),(22,20,20));d=ImageDraw.Draw(im);d.rectangle((26,26,HW-26,HH-26),fill=(243,237,220));return im,d
def frame(im):d=ImageDraw.Draw(im);d.rectangle((0,0,HW-1,HH-1),outline=(22,20,20),width=27);return im
def geese(d,x,y,s):
    d.polygon([(x-s*1.6,y-s*.7),(x-s*.3,y),(x+s*.2,y-s*1.3),(x+s*.5,y),(x+s*1.7,y+s*.25),(x+s*.3,y+s*.45),(x-s*.6,y+s*.35)],fill=(26,24,28))
def hill(d):
    d.polygon([(26,HH)]+[(x,760-250*math.sin((x-26)/(HW-52)*math.pi*.86+.12)+6*math.sin(x/9)) for x in range(26,HW-20,6)]+[(HW-26,HH)],fill=(24,23,26))
im,d=hw();d.rectangle((26,26,HW-26,HH-26),fill=(196,30,36));d.ellipse((130,110,570,550),fill=(246,240,224));hill(d);d.ellipse((560,950,650,1040),fill=(196,30,36));d.text((605,995),'광',font=F('NanumMyeongjo-ExtraBold.ttf',62),fill=(246,240,224),anchor='mm');frame(im).save(T+'h8k.png')
im,d=hw();hill(d);[geese(d,x,y,58) for x,y in((250,170),(450,260),(300,390))];frame(im).save(T+'h8y.png')
im,d=hw();hill(d);frame(im).save(T+'h8p.png')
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
rib(1,'홍단',(204,30,38),pine);rib(2,'홍단',(204,30,38),plum);rib(3,'홍단',(204,30,38),cherry)
def paper(name,W,H,fn,line=0,col=(247,245,238)):
    im=Image.new('RGB',(W,H),col);d=ImageDraw.Draw(im)
    if line:
        for y in range(line,H,line):d.line((0,y,W,y),fill=(178,200,214),width=3)
    fn(im,d);im.save(T+name+'.png')
P=lambda s:F('NanumPenScript-Regular.ttf',s)
def w(t):return lambda im,d:d.text((450,300),t,font=P(330),fill=(28,34,58),anchor='mm')
paper('n1',900,600,w('수박'));paper('n2',900,600,w('?'))
def sheet(im,d):
    ink=(46,46,54);xs=[330,620,910,1200];random.seed(4)
    d.line((205,0,212,1800),fill=ink,width=6);d.line((60,232,1380,226),fill=ink,width=6)
    for x,n in zip(xs,['민지','준호','서연','하람']):d.text((x,140),n,font=P(150),fill=ink,anchor='mm')
    tot=[0]*4
    for r in range(9):
        y=320+r*140;d.text((130,y),str(r+1),font=P(110),fill=(120,120,130),anchor='mm')
        if r<7:
            for i,x in enumerate(xs):
                v=random.choice([3,5,7,8,10,12,15]);tot[i]+=v;d.text((x+random.randint(-14,14),y+random.randint(-8,8)),str(v),font=P(150),fill=ink,anchor='mm')
    d.line((60,1230,1380,1236),fill=ink,width=6)
paper('sheet',1440,1800,sheet,140)
im=Image.new('RGB',(700,1050),(20,19,22));d=ImageDraw.Draw(im);d.rectangle((40,40,660,1010),outline=(170,40,40),width=8);d.text((350,525),'마피아',font=F('NanumMyeongjo-ExtraBold.ttf',170),fill=(206,46,44),anchor='mm');im.save(T+'maf.png')
im=Image.new('RGB',(700,1050),(20,19,22));d=ImageDraw.Draw(im);d.rectangle((40,40,660,1010),outline=(150,140,120),width=8)
for k in range(8):d.rectangle((70+k*18,70+k*26,630-k*18,980-k*26),outline=(90,84,74),width=4)
im.save(T+'mback.png')
print(DV)
