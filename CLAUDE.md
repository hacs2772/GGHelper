# GGHelper · AI 작업 가이드

**Good Game Helper.** 친구들끼리 놀 때 휴대폰을 옆에 두고 쓰는 게임 도우미 웹앱(PWA). 켜면 게임을 고르고, 고르면 그 게임 도우미가 나와요.
지금은 홀덤 · 섯다 · 고스톱 점수 · 요트다이스 · 마피아 · 라이어 게임 · 점수판 · 메이플 · 롤(이름으로 기록 읽기) · 스타 빌드. 게임은 계속 늘어나요: 더하는 법 [`docs/add-game.md`](docs/add-game.md)
사용자의 다른 프로젝트 **OracyBlock**(`hacs2772/OracyBlock`)의 일하는 방식을 따라요.

## 작업 전에 꼭 읽기

1. [`docs/concept.md`](docs/concept.md): 사용자와 **확정한 내용**. 여기 적힌 것이 기준이에요.
2. [`docs/mockups/`](docs/mockups): 사용자에게 보여 준 시안. 고른 결과는 concept.md에 적어요.

## 정해진 기술 · 운영

- **OracyBlock과 같은 방식으로 띄워요**: 사용자의 집 PC + Docker(`docker compose`) + Cloudflare Tunnel + 사용자가 살 도메인. 켜는 법 [`docs/deploy.md`](docs/deploy.md), `start.bat` / `stop.bat`
  - 컨테이너는 셋: `web`(nginx, `Dockerfile`, `deploy/nginx.conf`) · `api`(기록 읽는 작은 서버, `server/`) · 터널. DB 없음. 내 PC 확인용 `http://localhost:8092` (asmrBlock 8088, OracyBlock 8090)
  - 도메인 없이 잠깐 보기: `quick.bat` (compose profile `quick`, trycloudflare 임시 주소, 토큰 필요 없음)
  - 코드에 도메인을 적지 않아요. QR은 지금 열린 주소를 그대로 써요
  - 새 폴더를 만들면 `Dockerfile`의 `COPY` 줄에도 넣어요
- **기록 서버 `server/`** (메이플 · 롤 · AI). 열쇠는 PC의 `.env`에만 ([`docs/keys.md`](docs/keys.md)). 열쇠가 없거나 서버가 꺼져도 나머지 앱은 그대로 돼야 해요
  - 화면은 `api/on`(무엇이 켜졌나), `api/maple?q=`, `api/lol?q=`만 불러요. 다 읽을 때까지 계속 물어보면 단계와 숫자를 알려 줘요
  - **숫자는 코드가 세고 AI는 말로만 풀어요.** AI가 쓴 글에 숫자가 있으면 버려요. 이름 · 길드 · 월드는 AI에게 안 보내요. 모델 이름은 코드에 적지 않아요 (가장 새것을 저절로)
  - 게임 회사 규칙: 부르는 속도 지키기(`gate.mjs`), 안내 문구(라이엇 · 넥슨) 지우지 않기, MMR 계산 · 게임 중 지시 금지, 넥슨 기록은 30일이 지나면 새로 받거나 지우기
  - 검사: `node server/test.mjs` (가짜 넥슨 · 라이엇 · AI `fake.mjs`로 15초). 처음이면 `server`에서 `npm ci`
- 휴대폰에서 앱처럼 쓰는 **PWA** (`manifest.webmanifest`, `sw.js`). 한 번 열면 인터넷 없이도 돼요
- 빌드 도구 없음. 뼈대 `index.html` · `app.css` · `app.js`, 게임 하나 = `games/`의 파일 하나, 계산만 하는 파일은 `calc/`, 직접 만든 사진은 `photos/`, 줄인 글꼴은 `fonts/`(이름은 OFL 때문에 GG Sans · GG Pen · GG Print · GG Receipt)
  - 게임의 모양(css)은 그 게임을 열었을 때만 켜져요. 게임끼리 이름이 겹쳐도 돼요. `app.css`의 이름과는 겹치지 않게
  - 요트다이스 전략 표 `calc/yacht-table.js`는 `scripts/build-yacht.c` · `.py`가 만들어요 (끝까지 가장 잘했을 때 평균 191.8점)
  - 화면 글자를 바꾸면 `sh scripts/build-font.sh`
  - 바깥 사이트에서 불러오는 파일은 없어요 (CDN 금지). 인터넷 없이 첫 화면까지 그대로 보여야 해서
  - 계산 파일은 **브라우저 기능을 쓰지 않아요** (document, window 금지). node 검사 `scripts/check.mjs`가 그대로 불러서 지켜요
  - 검사: `node scripts/check.mjs` (5장 조합 2,598,960개 족보 개수 · 이름 · 비교 · 알려진 승률 · 섯다 · 요트다이스 · 고스톱 · 롤과 메이플 세기 · 파일 목록). `main`에 올라가면 `.github/workflows/check.yml`이 돌려요 (GitHub Pages는 쓰지 않아요)
- **앱 파일을 고치면 `node scripts/build-sw.mjs`**. 저장할 파일 목록과 버전을 저절로 적어요. 안 돌리면 휴대폰에 옛 화면이 남아요 (`check.mjs`가 알려 줘요)
- 저장은 휴대폰 안(localStorage `gghelper.v1.<게임 id>`, 같이 하는 사람 이름 `.names`, 지난번 게임 `.last`)에만. 예전 `gghelper.v1`(홀덤 · 섯다가 한 자리를 쓰던 때)도 읽어요. 키 이름을 바꾸면 예전 기록을 옮겨 줘요

## 사용자와 일하는 방식

- 한국어, 쉬운 말로. 전문 용어는 줄여요
- 사용자는 주로 **휴대폰에서 미리보기 링크**로 확인해요. 바뀐 점은 링크와 함께 짧게 알려 줘요
- 크게 바꾸기 전에는 **시안을 몇 개 보여 주고 고르게** 해요. 섣불리 만들지 않고 의견을 먼저 주고받아요
- 사용자가 요청하기 전에는 PR을 만들지 않아요. 작업 브랜치: `claude/gghelper`. **커밋하면 `main`에도 같이 올려요** (`git push origin claude/gghelper:main`)

## 꼭 지킬 것

- **카드 치면서 한 손으로.** 버튼은 44px 이상, 카드 한 장 넣는 데 탭은 최대한 적게
- **내 패는 넣자마자 가려요.** 가린 동안에는 족보 이름 · 아웃츠 · 최종 족보 표도 가려요 (옆 사람이 화면을 봐도 패를 모르게). 카드 고르는 창에서도 내 패를 흐리게 표시하지 않아요. 마피아 역할 · 라이어 낱말도 꾹 누르는 동안만 화면에 있어요
- 공용 카드는 가리지 않아요
- 지어낸 예시는 화면에도 보내는 사진에도 "예시"라고 적어요. 어림한 숫자는 "약" · "어림"이라고 적어요
- **칩 · 돈 계산은 넣지 않아요** (팟 오즈, 칩 기록). 확률만
- 살아 있는 상대의 보인 카드는 덱에서 빼기만 하면 안 되고 **그 사람 패로** 넣어서 계산해요 (`engine.js` `sim`의 `fix`)
- 확률은 지어내지 않아요. 계산 방식을 바꾸면 `scripts/check.mjs`가 통과해야 해요
- **AI가 만든 티 안 나게**: 보라 그라데이션, 이모지, 반짝이(✦✨), em dash(—), 작은 머리말(eyebrow), "1·2·3 단계" 카드 묶음, 긴 설명 문단 금지
- **둥근 카드 상자 · 알약 버튼 · 단색 벡터 그림도 AI 티로 봐요** (사용자 의견). 사진 같은 장면(`scripts/photos/`), 각진 모서리, 얇은 줄을 써요
- **게임이 수십 개로 늘어날 것을 생각하고** 만들어요. 첫 화면 · 파일 나누기 모두
- **휴대폰 먼저**: 320px 폭(아이폰 SE)에서도 넘치지 않게
- 4색 카드(♠검정 ♥빨강 ♦파랑 ♣초록)는 그대로. 하트와 다이아를 헷갈리지 않게 하려고 정한 거예요
- 다른 포커 앱 · 카지노의 이름 · 로고 · 그림을 쓰지 않아요
