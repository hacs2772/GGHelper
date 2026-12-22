# 요트다이스 가장 좋은 전략 표 만들기 → calc/yacht-table.js
#   gcc -O3 -o /tmp/yt scripts/build-yacht.c -lm && /tmp/yt > /tmp/yt.bin && python3 scripts/build-yacht.py /tmp/yt.bin
# 표 = 칸을 쓴 상태(4096가지) × 1~6 합계마다 "앞으로 가장 잘했을 때 평균 몇 점 더 받는지" (0.05점 단위, 63점 보너스 포함)
import sys,struct
E=struct.unpack('<262144f',open(sys.argv[1],'rb').read())
A=''.join(chr(c) for c in range(33,127) if chr(c) not in '\\\'"`$<&');B=len(A);out=[]
for m in range(4096):
    s={0}
    for k in range(6):
        if m>>k&1: s={min(63,a+(k+1)*c) for a in s for c in range(6)}
    p=None
    for u in sorted(s):
        q=round((E[m*64+u]+(35 if u==63 else 0))*20)
        if p is None: out.append(A[q//B]+A[q%B])
        else:
            d=q-p; assert d>=0
            out.append(A[d] if d<B-9 else A[B-9+d//B]+A[d%B])
        p=q
s=''.join(out)
open('calc/yacht-table.js','w').write('/* scripts/build-yacht.py 가 만든 표. 손으로 고치지 않아요 */\n(function(r){const t="'+s+'";if(typeof module==="object"&&module.exports)module.exports=t;else r.GGYachtTable=t})(typeof self!=="undefined"?self:this);\n')
print(len(s))
