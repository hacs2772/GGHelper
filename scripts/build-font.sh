#!/bin/sh
# 글꼴 네 가지를 앱에 필요한 글자만 남겨서 작게 만들어요. 화면 글자를 바꾸면 다시 돌려요: sh scripts/build-font.sh
#   gg-sans  = Pretendard, 앱에 나오는 글자만 (사람 이름처럼 없는 글자는 폰 글꼴로 나와요)
#   gg-pen   = 나눔손글씨 펜, 자주 쓰는 한글 2,350자 (점수판의 이름이 무엇이든 손글씨로 나오게)
#   gg-print = 나눔명조 ExtraBold, 마피아 역할 이름만
#   gg-receipt(-bold) = 나눔고딕코딩, 자주 쓰는 한글 2,350자 (메이플 · 롤 영수증. 누구 이름이든 AI가 뭐라고 쓰든 같은 글씨로)
# 줄인 글꼴은 라이선스(OFL)상 원래 이름을 쓸 수 없어서 이름을 바꿔요 (fonts/OFL*.txt)
# 시안용은 따로: sh scripts/build-font.sh docs/mockups/more-games.html docs/mockups/more-games.woff2 (gg-sans 만)
# 필요한 것: npm, curl, python3 + pip install fonttools brotli
set -e
cd "$(dirname "$0")/.."
T=$(mktemp -d); OUT=${2:-fonts/gg-sans.woff2}
(cd "$T" && npm pack pretendard@1.3.9 --silent >/dev/null && tar xzf pretendard-1.3.9.tgz)
if [ -z "$1" ]; then
  G=https://raw.githubusercontent.com/google/fonts/main/ofl
  curl -fsSL -o "$T/pen.ttf" $G/nanumpenscript/NanumPenScript-Regular.ttf
  curl -fsSL -o "$T/print.ttf" $G/nanummyeongjo/NanumMyeongjo-ExtraBold.ttf
  curl -fsSL -o "$T/code.ttf" $G/nanumgothiccoding/NanumGothicCoding-Regular.ttf
  curl -fsSL -o "$T/codeb.ttf" $G/nanumgothiccoding/NanumGothicCoding-Bold.ttf
fi
python3 - "$T" "$OUT" $1 <<'PY'
import sys,re,glob
from fontTools.ttLib import TTFont
from fontTools import subset
T,OUT,args=sys.argv[1],sys.argv[2],sys.argv[3:]
asc=''.join(map(chr,range(32,127)))
def make(src,chars,out,name,ps,orig,hint=True):
    o=subset.Options();o.hinting=hint;o.flavor='woff2';o.layout_features=['*']
    f=subset.load_font(src,o);s=subset.Subsetter(o);s.populate(text=chars);s.subset(f);n=f['name']
    for r in list(n.names):
        if r.nameID in(1,16):r.string=name
        elif r.nameID==4:r.string=name+' '+str(n.getDebugName(2) or 'Regular')
        elif r.nameID==6:r.string=ps
        elif r.nameID==3:r.string=name+'; subset of '+orig
        elif r.nameID==25:r.string=ps
    f.flavor='woff2';f.save(out)
files=args or ['index.html','app.js','app.css','manifest.webmanifest',*glob.glob('games/*.js'),*[c for c in glob.glob('calc/*.js') if 'table' not in c]]
text=''.join(open(f,encoding='utf-8').read() for f in files)
make(T+'/package/dist/web/variable/woff2/PretendardVariable.woff2',asc+''.join(c for c in set(text) if ord(c)>126)+'…·~',OUT,'GG Sans','GGSans-Variable','Pretendard 1.3.9')
if not args:
    ks=''.join(bytes([a,b]).decode('euc-kr') for a in range(0xb0,0xc9) for b in range(0xa1,0xff))
    make(T+'/pen.ttf',asc+ks+'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ','fonts/gg-pen.woff2','GG Pen','GGPen-Regular','Nanum Pen Script')
    for f,b in(('code',''),('codeb','-bold')):make(T+f'/{f}.ttf',asc+ks+'·…~−',f'fonts/gg-receipt{b}.woff2','GG Receipt','GGReceipt'+('-Bold' if b else '-Regular'),'Nanum Gothic Coding',False)
    make(T+'/print.ttf','마피아경찰의사시민군인정치','fonts/gg-print.woff2','GG Print','GGPrint-ExtraBold','Nanum Myeongjo ExtraBold')
PY
cp "$T/package/dist/LICENSE.txt" fonts/OFL.txt
rm -rf "$T"
ls -l fonts/
