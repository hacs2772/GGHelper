# 메이플 · 롤 기록을 켜는 열쇠

열쇠(API 키)는 "이 앱이 물어봐도 돼요"라는 비밀번호 같은 거예요. **넣은 것만 켜져요.** 하나도 안 넣어도 앱은 그대로 되고, 메이플 · 롤은 예시와 사냥 기록만 나와요.

- 열쇠는 **내 PC의 `.env` 파일에만** 적어요. 채팅, 카톡, 깃허브에 올리지 않아요
- 순서는 메이플 → 롤 → AI를 추천해요. 메이플이 제일 쉬워요

## 넣는 법

1. `GGHelper` 폴더의 `.env`를 메모장으로 열어요 (없으면 `start.bat`을 한 번 눌러요)
2. 아래에서 받은 열쇠를 `=` 바로 뒤에 붙여 넣고 저장해요. 그 줄이 없으면 새로 적어요

   ```
   NEXON_KEY=
   RIOT_KEY=
   ANTHROPIC_API_KEY=
   ```

3. **start.bat**을 다시 더블클릭해요. 폰에서 메이플 · 롤을 열면 이름 적는 칸이 나와요

## 메이플 (무료)

1. [NEXON Open API](https://openapi.nexon.com/ko/)에 넥슨 ID로 로그인
2. **내 애플리케이션** → **애플리케이션 등록** → 메이플스토리 → **개발 단계** → 서비스명 `GGHelper`
3. 등록하면 열쇠가 바로 나와요. `NEXON_KEY=` 뒤에 붙여요

- 개발 단계 열쇠는 1초에 5번, 하루 1,000번까지예요. 처음 보는 사람은 한 명에 40~100번을 써서 **하루에 새 사람 10명 남짓**이에요. 한 번 본 사람은 훨씬 적게 써요
- 도메인이 생기면 **서비스 단계**로 새로 등록해요 (하루 2,000만 번). 새 열쇠로 바꾸고 `NEXON_PER_SEC=50`으로 올려요
- 1년 넘게 안 쓰면 열쇠가 지워질 수 있어요

## 롤 (무료)

1. [Riot Developer Portal](https://developer.riotgames.com/)에 라이엇 계정으로 로그인
2. 첫 화면의 **Development API Key**를 `RIOT_KEY=` 뒤에 붙이면 바로 시험해 볼 수 있어요. **24시간 뒤에 꺼져요**
3. 계속 쓰려면 **Register Product** → **Personal API Key**를 신청해요. 나와 친구들끼리만 쓰는 용도예요. 설명 칸에는 이렇게 적으면 돼요

   > A small private helper for me and a few friends. It reads our own match history (account-v1, match-v5, league-v4, champion-mastery-v4) and shows play time, main champions and positions. No MMR, no in-game advice.

- 2분에 100번까지라 **처음 한 번은 20분쯤** 걸려요. 최근 20판은 바로 보여 주고, 나머지는 서버가 뒤에서 읽어요
- 아무나 쓰는 공개 사이트로 만들려면 도메인이 있는 채로 Production 열쇠를 따로 심사받아야 해요. 친구들에게만 알려 주세요

## AI가 쓰는 성향 (돈이 조금 나가요, 없어도 돼요)

없으면 정해 둔 말로 성향이 나와요. 넣으면 AI가 그 사람 숫자를 읽고 새로 써 줘요.

1. [Claude Console](https://platform.claude.com/)에 가입하고 카드로 조금만 충전 (자동 충전은 꺼 두기)
2. **API keys**에서 열쇠를 만들어 `ANTHROPIC_API_KEY=` 뒤에 붙여요

- 한 사람 한 번에 몇십 원쯤이에요 (어림). 같은 사람은 일주일에 한 번만, 모두 합쳐 하루 `AI_DAILY=50`번까지만 불러요
- AI에게는 **센 숫자만** 보내요. 이름 · 길드 · 월드는 안 보내요
- 기본 모델은 보낸 내용을 30일 동안 보관해요. 모델은 제일 새 Opus를 저절로 골라요. 다른 것을 쓰려면 `AI_MODEL=`에 적어요

## 안 될 때

| 화면에 나오는 말 | 까닭 |
|---|---|
| 이름으로 찾기는 준비 중이에요 | 열쇠를 안 넣었거나 `start.bat`을 다시 안 눌렀어요 |
| 기록을 읽는 열쇠가 끝났어요 | 롤 시험용 열쇠가 24시간이 지났어요. 새로 받아서 바꿔요 |
| 점검 중이거나 바빠요 | 게임 점검이거나 오늘 쓸 수 있는 번수를 다 썼어요 |

```bash
docker compose --env-file .env logs api --tail 40
```

열쇠는 기록(로그)에 찍히지 않아요.
