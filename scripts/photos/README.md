# 게임 사진 만들기

카드 · 화투 · 주사위 · 점수판 · 주식 사진은 직접 만든 3D 장면이에요. 사람이 나오는 것은 3D로 만들면 조잡해 보여서(사용자 의견) 자유롭게 쓰는 진짜 사진을 써요.

| 사진 | 출처 (CC0) |
|---|---|
| `photos/mafia.jpg` 중절모와 선글라스 | https://pxhere.com/en/photo/922038 |
| `photos/liar.jpg` 가면 쓴 얼굴 | https://pxhere.com/en/photo/947285 |

메이플 · 롤 · 스타는 사진 없이 이름만 크게 써요 (`big`, `hue`). 게임 회사 그림은 넣지 않아요.

1. `pip install bpy pillow` (Blender. 파이썬 버전은 bpy 안내에 맞춰요)
2. `tex/`에 글꼴 세 개를 받아요: google/fonts의 `NanumPenScript-Regular.ttf`, `Rokkitt.ttf`, `NanumMyeongjo-ExtraBold.ttf` (OFL)
3. `mkdir r && python textures.py` → 카드 · 종이 그림, `python hwatu.py` → 화투 24장
4. `python scene.py holdem 900 600 40` → `r/holdem.png` (이름 · 가로 · 세로 · 샘플 수, 4코어에서 한 장에 1~3분)

장면: holdem sutda seven gostop yacht score, 주사위 한 개씩은 die1~die6, 칩은 chip0~chip5 (배경 투명), 탁자 천은 felt · wool, 앱 아이콘은 icon, 카톡 미리보기 바탕은 og.
천 · 칩 · 트럼프 뒷면 · 아이콘 · 바둑판(kaya) · 바둑돌(stone0 검은 돌, stone1 흰 돌)은 `python3 scripts/photos/pack.py r tex`로 앱 크기로 줄여 넣어요.
주식 사진은 `python textures2.py` 다음에 장면 stock desk (desk는 빛이 비친 왼쪽을 잘라요). 영수증 종이는 `paper.jpg`를 760px로 줄인 것.
윷놀이 · 블랙잭 · 사다리 · 퀴즈 · 질문 카드는 `python textures3.py` 다음에 장면 yut blackjack ladder quiz talk baseball bingo clock bomb omok cards wheel, 윷가락 한 개씩은 yut0(등) yut1(배) yut2(빽도 표시가 있는 배).
그림 맞히기는 `python textures4.py` 다음에 장면 draw.
새 게임을 넣을 때는 `scene.py` 아래쪽에 `if name=='...'` 장면을 하나 더해요. 창가 빛 하나, 낮은 각도, 배경 흐림을 지키면 같은 자리에서 찍은 것처럼 보여요.
화투는 솔 · 매화 · 벚꽃 같은 전통 소재만 쓰고 그림은 새로 그렸어요.
