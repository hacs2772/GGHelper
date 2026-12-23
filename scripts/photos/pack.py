# 렌더링한 그림(r/*.png)을 앱에서 쓰는 크기로 줄여 photos/ 에 넣어요: python3 scripts/photos/pack.py <r 폴더> <tex 폴더>
import sys,os
from PIL import Image,ImageDraw,ImageFilter,ImageChops
R,T=sys.argv[1]+'/',sys.argv[2]+'/'
# 바닥 천: 가운데가 밝고 가장자리가 어둡게, 글자가 잘 보이게 조금 눌러요
for n,k in(('felt',.82),('wool',.62)):
    im=Image.open(R+n+'.png').convert('RGB').resize((640,640),Image.LANCZOS).point(lambda v:int(v*k));im.save(f'photos/{n}.jpg',quality=80,optimize=True)
# 칩: 위에서 찍은 것에 가장자리 흰 무늬 여섯 개
for i in range(6):
    c=Image.open(f'{R}chip{i}.png').convert('RGBA').resize((396,396),Image.LANCZOS);box=c.getbbox();c=c.crop(box).resize((396,396),Image.LANCZOS);al=c.getchannel('A')
    m=Image.new('L',(396,396),0);d=ImageDraw.Draw(m)
    for k in range(6):d.pieslice((0,0,395,395),k*60+i*9,k*60+i*9+22,fill=255)
    d.ellipse((50,50,345,345),fill=0);m=m.filter(ImageFilter.GaussianBlur(1))
    l=c.convert('L').filter(ImageFilter.GaussianBlur(12));mx=l.getextrema()[1] or 1
    w=Image.merge('RGB',[l.point(lambda v,t=t:min(255,int(t*(.55+.45*v/mx)))) for t in(238,234,222)])
    body=c.convert('RGB').point(lambda v:int(255*(v/255)**1.5));body.paste(w,(0,0),m);body.putalpha(al);body.resize((132,132),Image.LANCZOS).save(f'photos/chip{i}.png',optimize=True)
# 트럼프 뒷면
b=Image.open(T+'back.png').convert('RGB').resize((250,350),Image.LANCZOS);b.save('photos/back.jpg',quality=80,optimize=True)
# 오목: 바둑판 나무와 바둑돌
if os.path.exists(R+'kaya.png'):
    from PIL import ImageStat;k=Image.open(R+'kaya.png').convert('RGB').resize((720,720),Image.LANCZOS);a=ImageStat.Stat(k).mean # 진한 나무색으로 맞춰요
    Image.merge('RGB',[c.point(lambda v,m=m,a=a:min(255,int(m*(v/a)**1.6))) for c,m,a in zip(k.split(),(207,164,106),a)]).save('photos/kaya.jpg',quality=80,optimize=True)
    for i in(0,1):
        c=Image.open(f'{R}stone{i}.png').convert('RGBA');c.crop(c.getbbox()).resize((132,132),Image.LANCZOS).save(f'photos/stone{i}.png',optimize=True)
if os.path.exists(R+'icon.png'):
    im=Image.open(R+'icon.png').convert('RGB')
    for s,n in((192,'icon-192.png'),(512,'icon-512.png'),(512,'icon-maskable-512.png')):im.resize((s,s),Image.LANCZOS).quantize(255,dither=1).save(n,optimize=True)
