# GGHelper
보드게임을 위한 아니 포커를 위한

**Good Game Helper.** 친구들끼리 포커 칠 때 옆에 두는 확률 도우미.
카드를 탭해서 넣으면 지금 이길 확률, 기다릴 만한 카드, 최종 족보 확률을 바로 보여 줘요. 지금은 텍사스 홀덤만.

- 정한 내용: [`docs/concept.md`](docs/concept.md)
- 첫 화면 시안: [`docs/mockups/first-screen.html`](docs/mockups/first-screen.html)
- AI 작업 가이드: [`CLAUDE.md`](CLAUDE.md)

## 파일

| 파일 | 내용 |
|---|---|
| `index.html` | 화면 전체 |
| `engine.js` | 족보 판정 · 몬테카를로 승률 계산 (브라우저 기능 안 씀) |
| `scripts/check.mjs` | 엔진 검사 (`node scripts/check.mjs`) |
| `manifest.webmanifest`, `sw.js`, `icon*` | 홈 화면 앱 · 인터넷 없이 쓰기 |

## 휴대폰에 앱처럼 넣기

`main`에 올라가면 GitHub Pages로 자동 배포돼요 (처음 한 번만 Settings → Pages → Source 를 **GitHub Actions** 로).
주소를 폰에서 열고 iPhone은 공유 → 홈 화면에 추가, Android는 메뉴 → 앱 설치.

## 내 PC에서 보기

```bash
npx serve .
```
