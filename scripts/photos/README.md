# 게임 사진 만들기

앱의 사진은 전부 직접 만든 3D 장면이에요. 게임 회사의 그림 · 로고 · 캐릭터는 가져오지도 따라 그리지도 않아요.
**게임마다 이름을 안 봐도 떠오르는 그림**이어야 해요. 카드 · 화투 · 주사위는 물건 그대로, 이야기가 있는 게임은 사람이나 세계가 나오게. 전부 똑같은 책상 위 사진으로 만들지 않아요.

1. `pip install bpy pillow` (Blender. 파이썬 버전은 bpy 안내에 맞춰요)
2. `tex/`에 글꼴 세 개를 받아요: google/fonts의 `NanumPenScript-Regular.ttf`, `Rokkitt.ttf`, `NanumMyeongjo-ExtraBold.ttf` (OFL)
3. `mkdir r && python textures.py` → 카드 · 종이 그림, `python hwatu.py` → 화투 24장
4. `python scene.py holdem 900 600 40` → `r/holdem.png` (이름 · 가로 · 세로 · 샘플 수, 4코어에서 한 장에 1~3분)

장면: holdem sutda seven gostop yacht score, 주사위 한 개씩은 die1~die6, 칩은 chip0~chip5 (배경 투명), 탁자 천은 felt · wool, 앱 아이콘은 icon, 카톡 미리보기 바탕은 og.
천 · 칩 · 트럼프 뒷면 · 아이콘은 `python3 scripts/photos/pack.py r tex`로 앱 크기로 줄여 넣어요.
주식 사진은 `python textures2.py` 다음에 장면 stock desk (desk는 빛이 비친 왼쪽을 잘라요). 영수증 종이는 `paper.jpg`를 760px로 줄인 것.

**사람 · 세계 장면** (`python people.py mafia mafia.png 900 600 48`, `python world.py maple maple.png 900 600 48`, 한 장에 1~2분)

| 장면 | 그림 |
|---|---|
| `people.py` mafia | 중절모와 줄무늬 정장, 둥근 탄창 총을 든 마피아 |
| `people.py` liar | 거짓말하다 코가 길어진 사람 |
| `people.py` lol | 푸른 수정을 모으는 두건 마법사, 뒤에 두 진영의 탑 (새로 만든 영웅) |
| `world.py` maple | 떠 있는 섬 위의 단풍잎 친구 (새로 만든 캐릭터) |
| `world.py` star | 붉은 행성 위를 나는 우주 함대 (새로 만든 배) |

`people.py`는 Blender 확장 [MPFB](https://extensions.blender.org/add-ons/mpfb/)와 [MakeHuman 자료](https://static.makehumancommunity.org/assets/assetpacks.html)(CC0) 가운데 makehuman_system_assets · suits01 · suits02가 있어야 해요. 자세는 `pose.py`가 잡아요: 손이 갈 자리와 팔꿈치 쪽만 정하면 팔이 따라가요.

새 게임을 넣을 때는 `scene.py` 아래쪽에 `if name=='...'` 장면을 하나 더해요. 창가 빛 하나, 낮은 각도, 배경 흐림을 지키면 같은 자리에서 찍은 것처럼 보여요.
화투는 솔 · 매화 · 벚꽃 같은 전통 소재만 쓰고 그림은 새로 그렸어요.
