# 게임 사진 만들기

앱의 사진은 전부 직접 만든 3D 장면이에요. 다른 곳에서 가져온 사진이 없어서 저작권 걱정이 없어요.

1. `pip install bpy pillow` (Blender. 파이썬 버전은 bpy 안내에 맞춰요)
2. `tex/`에 글꼴 세 개를 받아요: google/fonts의 `NanumPenScript-Regular.ttf`, `Rokkitt.ttf`, `NanumMyeongjo-ExtraBold.ttf` (OFL)
3. `mkdir r && python textures.py` → 카드 · 종이 그림, `python hwatu.py` → 화투 24장
4. `python scene.py holdem 900 600 40` → `r/holdem.png` (이름 · 가로 · 세로 · 샘플 수, 4코어에서 한 장에 1~3분)

장면: holdem sutda gostop yacht mafia liar score star, 주사위 한 개씩은 die1~die6, 칩은 chip0~chip5 (배경 투명), 탁자 천은 felt · wool, 앱 아이콘은 icon, 카톡 미리보기 바탕은 og.
천 · 칩 · 트럼프 뒷면 · 아이콘은 `python3 scripts/photos/pack.py r tex`로 앱 크기로 줄여 넣어요.
메이플 · 롤 · 주식 사진은 `python textures2.py` 다음에 장면 maple mouse stock desk (`photos/`에 넣어요. 주식은 아직 시안이라 `docs/mockups/data/`. mouse가 lol.jpg, desk는 빛이 비친 왼쪽을 잘라요). 영수증 종이는 `paper.jpg`를 760px로 줄인 것.
새 게임을 넣을 때는 `scene.py` 아래쪽에 `if name=='...'` 장면을 하나 더해요. 창가 빛 하나, 낮은 각도, 배경 흐림을 지키면 같은 자리에서 찍은 것처럼 보여요.
화투는 솔 · 매화 · 벚꽃 같은 전통 소재만 쓰고 그림은 새로 그렸어요.
