#!/bin/sh
# 글꼴(Pretendard, OFL)을 앱에 나오는 글자만 남겨서 작게 만들어요 (2MB → 100KB 안팎).
# 줄인 글꼴은 라이선스상 'Pretendard' 이름을 쓸 수 없어서 이름을 'GG Sans'로 바꿔요 (fonts/OFL.txt).
# 화면 글자를 바꾸면 다시 돌려요: sh scripts/build-font.sh
# 시안용은 따로: sh scripts/build-font.sh docs/mockups/more-games.html docs/mockups/more-games.woff2
# 필요한 것: npm, python3 + pip install fonttools brotli
set -e
cd "$(dirname "$0")/.."
T=$(mktemp -d); OUT=${2:-fonts/gg-sans.woff2}
(cd "$T" && npm pack pretendard@1.3.9 --silent >/dev/null && tar xzf pretendard-1.3.9.tgz)
python3 - "$T" $1 <<'PY'
import sys,re,glob
s=''.join(open(f,encoding='utf-8').read() for f in sys.argv[2:] or ['index.html','engine.js','sutda.js','starting.js','manifest.webmanifest'])
chars=set(c for c in s if ord(c)>126)|set(chr(i) for i in range(32,127))|set('…·~')
open(sys.argv[1]+'/chars.txt','w',encoding='utf-8').write(''.join(sorted(chars)))
PY
pyftsubset "$T/package/dist/web/variable/woff2/PretendardVariable.woff2" \
  --text-file="$T/chars.txt" --layout-features='*' --flavor=woff2 \
  --output-file="$T/sub.woff2"
python3 - "$T/sub.woff2" "$OUT" <<'PY'
import sys
from fontTools.ttLib import TTFont
f=TTFont(sys.argv[1]);n=f['name']
for r in list(n.names):
    if r.nameID in (1,16): r.string='GG Sans'
    elif r.nameID==4: r.string='GG Sans '+str(n.getDebugName(2) or 'Regular')
    elif r.nameID==6: r.string='GGSans-Variable'
    elif r.nameID==3: r.string='GG Sans; subset of Pretendard 1.3.9'
    elif r.nameID==25: r.string='GGSans'
f.flavor='woff2';f.save(sys.argv[2])
PY
cp "$T/package/dist/LICENSE.txt" fonts/OFL.txt
rm -rf "$T"
ls -l fonts/
