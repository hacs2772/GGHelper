# GGHelper
보드게임을 위한 아니 포커를 위한

**Good Game Helper.** 친구들끼리 놀 때 휴대폰을 옆에 두는 게임 도우미. 켜면 게임을 고르고, 고르면 그 게임에 맞는 도우미가 나와요.

| 게임 | 하는 일 |
|---|---|
| 텍사스 홀덤 · 섯다 | 카드를 누르면 이길 확률, 나를 이길 수 있는 패 (내 패는 바로 가려져요) |
| 세븐포커 | 처음에 버릴 카드와 펼칠 카드, 남들이 펼친 카드까지 넣은 이길 확률 |
| 포커 스타일 | 홀덤 · 세븐포커에서 다이 · 콜 · 레이즈를 누르면 내 버릇, 선수라면 어떻게 했을지 (어림) |
| 블랙잭 | 한 장 더 받을지 멈출지, 그때 이길 확률. 나온 카드를 기억해요 |
| 카드놀이 규칙 | 원카드 · 대부호 · 훌라 · 도둑잡기 · 스피드 · 고 피시. 공격 카드 몇 장인지, 혁명 때 센 순서, 훌라 손 점수도 세요 |
| 고스톱 점수 | 먹은 패를 누르면 몇 점인지, 한 장만 더 먹으면 오르는 카드, 점수표 |
| 윷놀이 | 윷 던지기, 말판, 어느 말을 옮기면 좋은지 (진짜 윷을 던지고 결과만 눌러도 돼요) |
| 오목 | 둘이 두기, 폰이랑 두기(세 단계), 좋은 자리 알려 주기, 쌍삼 막기 |
| 요트다이스 | 어떤 주사위를 남기고 어느 칸에 적을지, 여섯 명까지 점수표 |
| 마피아 | 폰이 사회자. 역할 나누기(군인 · 정치인도), 밤 순서를 말로 |
| 라이어 게임 | 낱말 나누기(열두 가지 주제), 라이어도 모르는 바보 라이어, 타이머 |
| 그림 맞히기 | 낱말을 몰래 보고 폰에 그리면 나머지가 맞혀요. 끝나면 그린 그림 모아 보기 |
| 스피드 퀴즈 | 몸으로 · 말로 설명하기, 첫소리 맞히기 |
| 질문 카드 | 둘 중 하나, 서로 알기, 벌칙 |
| 폭탄 돌리기 | 주제 말하기 · 끝말잇기 · 그냥 돌리기. 언제 터질지 몰라요 |
| 빙고 | 빙고판 만들기, 다음에 부르면 좋은 칸, 번호 부르기 |
| 숫자야구 | 친구 숫자를 맞힐 때 무엇을 부를지, 폰이 낸 숫자 맞히기 |
| 점수판 | 점수, 먼저 할 사람, 팀, 타이머, 주사위 |
| 사다리타기 | 당첨 뽑기, 순서 정하기, 직접 적기 |
| 돌림판 | 점심, 벌칙, 사람, 직접 적기. 나온 것은 빼고 또 돌려요 |
| 차례 시계 | 두 명에서 여섯 명까지, 누가 오래 생각하는지 |
| 메이플스토리 | 캐릭터 이름을 넣으면 90일 기록 영수증, 약한 장비, 시간당 메소 재기. 아이템 시세 적기 (시세 사이트 바로 열기 · 그래프 · 수수료 계산) |
| 메이플 월드 | 옛날 메이플(플래닛 · 메이플랜드 · 클래식 월드) 아이템 · 몬스터 · 맵 · 퀘스트 찾기, 레벨마다 갈 사냥터, 몇 방 · 명중 · 주문서 계산 |
| 리그 오브 레전드 | 이름을 넣으면 2년 동안 쓴 시간, 주 챔피언 · 포지션, 성향 영수증 |
| 주식 | 산 것을 적으면 수익률, 조건에 맞는 회사와 예전에 맞은 비율, 걸어 둔 값에 닿으면 알람 (사고파는 기능은 없어요) |
| 스타 빌드 | 시간마다 무엇을 지을지 (스타크래프트 1), 내 빌드 적기 |

- 정한 내용: [`docs/concept.md`](docs/concept.md)
- 메이플 · 롤 · 주식을 켜는 열쇠: [`docs/keys.md`](docs/keys.md)
- 게임 더하는 법: [`docs/add-game.md`](docs/add-game.md)
- AI 작업 가이드: [`CLAUDE.md`](CLAUDE.md)

## 파일

| 파일 | 내용 |
|---|---|
| `index.html`, `app.css`, `app.js` | 뼈대: 첫 화면, 뒤로 가기, 저장, 기록 옮기기, 창, 이름, 말하기 |
| `games/` | 게임 하나 = 파일 하나 (`table.js`는 홀덤과 섯다, `me.js`는 메이플과 롤, `style.js`는 홀덤과 세븐포커가 같이 쓰는 뼈대) |
| `calc/` | 계산만 하는 파일 (브라우저 기능 안 씀): `engine.js` 홀덤, `starting.js` 처음 두 장 표, `sutda.js`, `gostop.js`, `yacht.js` + `yacht-table.js`, `seven.js`, `play.js` 포커 스타일, `yut.js`, `blackjack.js`, `ladder.js`, `baseball.js`, `bingo.js`, 낱말 모음 `words.js`, `lol.js`, `maple.js`, `stock.js`, `market.js` 장 여는 때, `maple-do.js` 메이플 할 일과 보스, `starforce.js`, `lolbook.js` + `lol-data.js` 롤 도감, `starunit.js` 스타 유닛, 지어낸 예시 `sample.js` |
| `server/` | 메이플 · 롤 기록과 주식 값을 읽고 알람을 보내는 작은 서버. 검사 `node server/test.mjs` |
| `photos/` | 사진. 만드는 법과 출처 [`scripts/photos/`](scripts/photos) |
| `fonts/` | 줄인 글꼴 네 가지 (Pretendard, 나눔손글씨 펜, 나눔명조, 나눔고딕코딩. 모두 OFL). `sh scripts/build-font.sh` |
| `vendor/qrcode.js` | 친구 초대 QR (qrcode-generator, MIT) |
| `og.jpg` | 카카오톡 등에 주소를 보낼 때 뜨는 그림 |
| `sw.js` | 인터넷 없이 쓰기. `node scripts/build-sw.mjs`가 만들어요 |
| `scripts/check.mjs` | 계산 · 파일 검사 (`node scripts/check.mjs`) |
| `Dockerfile`, `deploy/nginx.conf`, `docker-compose.yml` | nginx 웹 + 기록 서버 + Cloudflare 터널 (`start.bat` / `stop.bat`). 열쇠 넣기는 `keys.bat` → `scripts/keys.ps1` |

스타 빌드의 순서와 인구수는 [Liquipedia](https://liquipedia.net/starcraft/) (CC BY-SA)를 따랐어요. 저그 9드론 · 9오버풀은 [클리앙 강좌](https://www.clien.net/service/board/lecture/13822361), 9투는 [sc1hub 글](https://sc1hub.com/boards/zvspboard/readPost?postNum=10).
주식 값: 금융위원회 주식시세정보 ([공공데이터포털](https://www.data.go.kr/data/15094808/openapi.do), 공공누리 제1유형).

MapleStory: Data based on NEXON Open API.
GGHelper isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.

## 휴대폰에 앱처럼 넣기

OracyBlock처럼 내 PC에서 Docker로 띄우고 Cloudflare Tunnel로 내 도메인에 연결해요. 켜는 법: [`docs/deploy.md`](docs/deploy.md) (`start.bat` 더블클릭). 도메인 없이 휴대폰으로 잠깐 보려면 `quick.bat` (임시 주소).
`https://gghelper.app` 을 폰에서 열고 iPhone은 공유 → 홈 화면에 추가, Android는 메뉴 → 앱 설치.

## 내 PC에서 보기

```bash
npx serve .
```
