# GGHelper
보드게임을 위한 아니 포커를 위한

**Good Game Helper.** 친구들끼리 포커 칠 때 옆에 두는 확률 도우미.
카드를 탭해서 넣으면 지금 이길 확률, 기다릴 만한 카드, 최종 족보 확률, 나를 이길 수 있는 패를 바로 보여 줘요. 텍사스 홀덤과 섯다.

- 정한 내용: [`docs/concept.md`](docs/concept.md)
- 첫 화면 시안: [`docs/mockups/first-screen.html`](docs/mockups/first-screen.html)
- AI 작업 가이드: [`CLAUDE.md`](CLAUDE.md)

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 화면 전체 |
| `engine.js` | 홀덤 족보 판정 · 몬테카를로 승률 · 나를 이기는 패 (브라우저 기능 안 씀) |
| `sutda.js` | 섯다 족보 · 특수 패 · 승률 |
| `starting.js` | 스타팅 핸드 표 (`node scripts/build-starting.mjs 20000`로 다시 만듦) |
| `vendor/qrcode.js` | 친구 초대 QR (qrcode-generator, MIT) |
| `fonts/` | 글꼴 GG Sans (Pretendard를 줄인 것, OFL). 다시 만들기: `sh scripts/build-font.sh` |
| `og.jpg` | 카카오톡 등에 주소를 보낼 때 뜨는 미리보기 그림 |
| `scripts/check.mjs` | 엔진 검사 (`node scripts/check.mjs`) |
| `manifest.webmanifest`, `sw.js`, `icon*` | 홈 화면 앱 · 인터넷 없이 쓰기 |
| `Dockerfile`, `deploy/nginx.conf`, `docker-compose.yml` | nginx 웹 + Cloudflare 터널 (`start.bat` / `stop.bat`) |

## 휴대폰에 앱처럼 넣기

OracyBlock처럼 내 PC에서 Docker로 띄우고 Cloudflare Tunnel로 내 도메인에 연결해요. 켜는 법: [`docs/deploy.md`](docs/deploy.md) (`start.bat` 더블클릭). 도메인 없이 휴대폰으로 잠깐 보려면 `quick.bat` (임시 주소).
도메인 주소를 폰에서 열고 iPhone은 공유 → 홈 화면에 추가, Android는 메뉴 → 앱 설치.

## 내 PC에서 보기

```bash
npx serve .
```
