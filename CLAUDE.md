# GGHelper · AI 작업 가이드

**Good Game Helper.** 친구들끼리 포커 칠 때 휴대폰을 옆에 두고, 카드를 탭해서 넣으면 바로 승률을 보여 주는 웹앱(PWA).
지금은 **텍사스 홀덤**과 **섯다**. 첫 화면 "게임 고르기"에 고스톱 · 세븐 포커를 나중에 붙여요.
사용자의 다른 프로젝트 **OracyBlock**(`hacs2772/OracyBlock`)의 일하는 방식을 따라요.

## 작업 전에 꼭 읽기

1. [`docs/concept.md`](docs/concept.md): 사용자와 **확정한 내용**. 여기 적힌 것이 기준이에요.
2. [`docs/mockups/`](docs/mockups): 사용자에게 보여 준 시안. 고른 결과는 concept.md에 적어요.

## 정해진 기술 · 운영

- **OracyBlock과 같은 방식으로 띄워요**: 사용자의 집 PC + Docker(`docker compose`) + Cloudflare Tunnel + 사용자가 살 도메인. 켜는 법 [`docs/deploy.md`](docs/deploy.md), `start.bat` / `stop.bat`
  - 컨테이너는 nginx 하나(`Dockerfile`, `deploy/nginx.conf`)와 터널 하나. DB · 서버 코드 없음. 내 PC 확인용 `http://localhost:8092` (asmrBlock 8088, OracyBlock 8090)
  - 도메인 없이 잠깐 보기: `quick.bat` (compose profile `quick`, trycloudflare 임시 주소, 토큰 필요 없음)
  - 코드에 도메인을 적지 않아요. QR은 지금 열린 주소를 그대로 써요
  - 파일을 더하면 `Dockerfile`의 `COPY` 줄에도 넣어요
- 휴대폰에서 앱처럼 쓰는 **PWA** (`manifest.webmanifest`, `sw.js`). 한 번 열면 인터넷 없이도 돼요
- 빌드 도구 없음. `index.html`(화면) + 계산 파일 `engine.js`(홀덤) · `sutda.js`(섯다) · `starting.js`(스타팅 핸드 표, `scripts/build-starting.mjs`로 만듦) + `vendor/qrcode.js`(QR, MIT) + `fonts/gg-sans.woff2`(Pretendard를 앱 글자만 남겨 줄인 것, 이름은 OFL 때문에 GG Sans. 화면 글자를 바꾸면 `sh scripts/build-font.sh`) + `og.jpg`(카톡 미리보기)
  - 바깥 사이트에서 불러오는 파일은 없어요 (CDN 금지). 인터넷 없이 첫 화면까지 그대로 보여야 해서
  - 계산 파일은 **브라우저 기능을 쓰지 않아요** (document, window 금지). node 검사 `scripts/check.mjs`가 그대로 불러서 지켜요
  - 검사: `node scripts/check.mjs` (5장 조합 2,598,960개 족보 개수 · 이름 · 비교 · 알려진 승률 · 섯다 · 화면이 불러오는 파일이 `sw.js`와 `Dockerfile` 목록에 다 있는지). `main`에 올라가면 `.github/workflows/check.yml`이 돌려요 (GitHub Pages는 쓰지 않아요)
- 파일을 더하면 `sw.js`의 `SHELL` 목록에도 넣고 `V`(캐시 이름) 숫자를 올려요. 안 그러면 휴대폰에 옛 화면이 남아요
- 저장은 휴대폰 안(localStorage `gghelper.v1`, 안내를 몇 번 봤는지만 `gghelper.v1.tip`)에만. 키 이름을 바꾸면 예전 기록을 옮겨 줘요

## 사용자와 일하는 방식

- 한국어, 쉬운 말로. 전문 용어는 줄여요
- 사용자는 주로 **휴대폰에서 미리보기 링크**로 확인해요. 바뀐 점은 링크와 함께 짧게 알려 줘요
- 크게 바꾸기 전에는 **시안을 몇 개 보여 주고 고르게** 해요. 섣불리 만들지 않고 의견을 먼저 주고받아요
- 사용자가 요청하기 전에는 PR을 만들지 않아요. 작업 브랜치: `claude/gghelper`. **커밋하면 `main`에도 같이 올려요** (`git push origin claude/gghelper:main`)

## 꼭 지킬 것

- **카드 치면서 한 손으로.** 버튼은 44px 이상, 카드 한 장 넣는 데 탭은 최대한 적게
- **내 패는 넣자마자 가려요.** 가린 동안에는 족보 이름 · 아웃츠 · 최종 족보 표도 가려요 (옆 사람이 화면을 봐도 패를 모르게). 카드 고르는 창에서도 내 패를 흐리게 표시하지 않아요
- 공용 카드는 가리지 않아요
- **칩 · 돈 계산은 넣지 않아요** (팟 오즈, 칩 기록). 확률만
- 살아 있는 상대의 보인 카드는 덱에서 빼기만 하면 안 되고 **그 사람 패로** 넣어서 계산해요 (`engine.js` `sim`의 `fix`)
- 확률은 지어내지 않아요. 계산 방식을 바꾸면 `scripts/check.mjs`가 통과해야 해요
- **AI가 만든 티 안 나게**: 보라 그라데이션, 이모지, 반짝이(✦✨), em dash(—), 작은 머리말(eyebrow), "1·2·3 단계" 카드 묶음, 긴 설명 문단 금지
- **둥근 카드 상자 · 알약 버튼 · 단색 벡터 그림도 AI 티로 봐요** (사용자 의견). 사진 같은 장면(`scripts/photos/`), 각진 모서리, 얇은 줄을 써요
- **게임이 수십 개로 늘어날 것을 생각하고** 만들어요. 첫 화면 · 파일 나누기 모두
- **휴대폰 먼저**: 320px 폭(아이폰 SE)에서도 넘치지 않게
- 4색 카드(♠검정 ♥빨강 ♦파랑 ♣초록)는 그대로. 하트와 다이아를 헷갈리지 않게 하려고 정한 거예요
- 다른 포커 앱 · 카지노의 이름 · 로고 · 그림을 쓰지 않아요
