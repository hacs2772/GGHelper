# GGHelper
보드게임을 위한 아니 포커를 위한

**Good Game Helper.** 친구들끼리 놀 때 휴대폰을 옆에 두는 게임 도우미. 켜면 게임을 고르고, 고르면 그 게임에 맞는 도우미가 나와요.

| 게임 | 하는 일 |
|---|---|
| 텍사스 홀덤 · 섯다 | 카드를 누르면 이길 확률, 나를 이길 수 있는 패 (내 패는 바로 가려져요) |
| 고스톱 점수 | 먹은 패를 누르면 몇 점인지 |
| 요트다이스 | 어떤 주사위를 남기고 어느 칸에 적을지 |
| 마피아 | 폰이 사회자. 역할 나누기, 밤 순서를 말로 |
| 라이어 게임 | 낱말 나누기, 타이머 |
| 점수판 | 점수, 먼저 할 사람, 팀, 타이머, 주사위 |
| 스타 빌드 | 시간마다 무엇을 지을지 (스타크래프트 1) |

- 정한 내용: [`docs/concept.md`](docs/concept.md)
- 게임 더하는 법: [`docs/add-game.md`](docs/add-game.md)
- AI 작업 가이드: [`CLAUDE.md`](CLAUDE.md)

## 파일

| 파일 | 내용 |
|---|---|
| `index.html`, `app.css`, `app.js` | 뼈대: 첫 화면, 뒤로 가기, 저장, 창, 이름, 말하기 |
| `games/` | 게임 하나 = 파일 하나 (`table.js`는 홀덤과 섯다) |
| `calc/` | 계산만 하는 파일 (브라우저 기능 안 씀): `engine.js` 홀덤, `starting.js` 처음 두 장 표, `sutda.js`, `gostop.js`, `yacht.js` + `yacht-table.js` |
| `photos/` | 직접 만든 사진. 만드는 법 [`scripts/photos/`](scripts/photos) |
| `fonts/` | 줄인 글꼴 세 개 (Pretendard, 나눔손글씨 펜, 나눔명조. 모두 OFL). `sh scripts/build-font.sh` |
| `vendor/qrcode.js` | 친구 초대 QR (qrcode-generator, MIT) |
| `og.jpg` | 카카오톡 등에 주소를 보낼 때 뜨는 그림 |
| `sw.js` | 인터넷 없이 쓰기. `node scripts/build-sw.mjs`가 만들어요 |
| `scripts/check.mjs` | 계산 · 파일 검사 (`node scripts/check.mjs`) |
| `Dockerfile`, `deploy/nginx.conf`, `docker-compose.yml` | nginx 웹 + Cloudflare 터널 (`start.bat` / `stop.bat`) |

스타 빌드의 순서와 인구수는 [Liquipedia](https://liquipedia.net/starcraft/) (CC BY-SA)를 따랐어요.

## 휴대폰에 앱처럼 넣기

OracyBlock처럼 내 PC에서 Docker로 띄우고 Cloudflare Tunnel로 내 도메인에 연결해요. 켜는 법: [`docs/deploy.md`](docs/deploy.md) (`start.bat` 더블클릭). 도메인 없이 휴대폰으로 잠깐 보려면 `quick.bat` (임시 주소).
도메인 주소를 폰에서 열고 iPhone은 공유 → 홈 화면에 추가, Android는 메뉴 → 앱 설치.

## 내 PC에서 보기

```bash
npx serve .
```
