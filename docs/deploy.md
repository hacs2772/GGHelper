# GGHelper 열기 (내 PC + Docker + Cloudflare Tunnel)

OracyBlock을 켜는 방법과 같아요. 처음 한 번만 1~6단계를 하고, 그다음부터는 `start.bat`만 더블클릭하면 돼요.
DB가 없어서 OracyBlock보다 훨씬 가벼워요 (웹 하나 + 기록 읽는 작은 서버 하나 + 터널 하나).

## 준비물

- OracyBlock · asmrBlock 서버로 쓰는 그 PC (Docker Desktop, Git)
- Cloudflare 계정 (같은 계정)
- 도메인 **gghelper.app** (2026-12-31에 정했어요. gghelper.com과 ggh.com은 다른 사람 것이에요)
- 셋을 동시에 켜도 돼요. 내 PC 확인용 주소가 따로예요 (asmrBlock 8088, OracyBlock 8090, GGHelper 8092)

## 먼저. 친구 비밀번호 정하기

도메인을 연결하면 주소를 아는 사람은 누구나 열 수 있어요. 메이플 · 주식 열쇠의 하루 몫을 남이 쓰거나, AI 열쇠로 돈이 나가지 않게 비밀번호를 정해요.

1. **keys.bat** 더블클릭 → **7** → 영어와 숫자로 6글자부터 적고 Enter → 그냥 Enter를 누르면 서버를 다시 켜요
2. 친구에게 주소와 비밀번호를 같이 알려 줘요. 폰마다 처음 한 번만 물어봐요

- 아이폰은 사파리와 홈 화면 앱이 따로라서, 홈 화면에 추가한 뒤 앱에서 한 번 더 적어요
- 비밀번호를 바꾸면 모두 다시 적어야 해요. 새어 나갔을 때 이렇게 막아요
- 열 번 틀리면 그곳에서는 15분 동안 못 적어요
- 막는 것은 서버가 주는 것(메이플 · 롤 · 주식 · AI)이에요. 포커 계산이나 점수판 같은 화면 파일에는 비밀이 없어서 따로 숨기지 않아요
- 비워 두면 안 물어봐요 (`.env`의 `APP_PASSWORD`)

## 1단계. 도메인 사기 (처음 한 번)

asmrblock.com, oracyblock.com과 같게 **Cloudflare에서** 사요. 그러면 연결까지 저절로 돼요.

1. Cloudflare → **Register domains** → `gghelper.app` 검색 → **Purchase**
2. 기간 1년, 이름과 주소는 영어로, 카드 확인 → **Complete purchase**
3. 확인 메일이 오면 꼭 눌러요. 안 누르면 도메인이 멈춰요

- 환불이 안 돼요. 사기 전에 철자를 한 번 더 봐요
- 해마다 저절로 연장돼요
- `www`는 따로 사지 않아요. 4단계에서 붙여요

다른 곳에서 샀다면: Cloudflare → **Add a domain** → **Free** 요금제 → 알려 주는 네임서버 2개를 산 곳의 "네임서버 변경"에 넣고 "Active"가 될 때까지 기다려요.

## 2단계. 터널 만들기 (처음 한 번)

다른 사이트 터널과 섞이지 않게 **새 터널**을 하나 만들어요. 무료예요.

1. Cloudflare → **Networking** → **Tunnels** → **Create a tunnel** → 이름 `gghelper` → **Create Tunnel**
2. 설치 명령어 안의 긴 글자(`eyJ`로 시작)가 **터널 토큰**이에요. 복사해 두기 (설치 명령은 실행하지 않아요. Docker가 대신 해요. 토큰은 아무에게도 보내지 않아요)
3. 이 화면은 그대로 열어 두고 3단계로 가요

## 3단계. 코드 받고 켜기

1. (처음 한 번) PowerShell에서 OracyBlock을 받아 둔 폴더와 같은 곳으로 가서:

```bash
git clone https://github.com/hacs2772/GGHelper.git
```

2. Docker Desktop을 켜고 `GGHelper` 폴더의 **start.bat** 더블클릭
3. 처음이면 메모장이 열려요. `TUNNEL_TOKEN=CHANGE_ME`의 `CHANGE_ME`를 2단계 토큰으로 바꾸고 저장
4. **start.bat 다시 더블클릭** → "켜졌어요!"가 나오면 끝
5. **keys.bat → 7**에서 친구 비밀번호 정하기 (위의 "먼저")

메이플 · 롤을 이름으로 찾거나 주식 추천 · 알람을 켜려면 열쇠가 더 필요해요. 나중에 넣어도 돼요: [`keys.md`](keys.md)

## 4단계. 도메인과 터널 연결하기 (처음 한 번)

1. 열어 둔 Cloudflare 화면에서 연결됐다고 나오면 **Continue**
2. `gghelper` 터널 → **Routes** → **Add route** → **Published application**
3. Subdomain은 비우고, Domain `gghelper.app`, Service URL `http://web:80` → **Add route**
4. 하나 더: Subdomain `www`, 나머지는 똑같이. www로 들어오면 www 없는 주소로 넘겨줘요

## 5단계. 확인

하나씩 눌러 볼 목록: [`phone-check.md`](phone-check.md)

- 휴대폰으로 `https://gghelper.app` 열기 → iPhone은 공유 → 홈 화면에 추가, Android는 메뉴 → 앱 설치
- 한 번 열면 인터넷이 없어도 돼요
- 첫 화면 "친구 초대"를 누르면 그 도메인 주소의 QR이 나와요. 도메인을 바꿔도 코드는 그대로예요
- 카카오톡에 주소를 보내면 GGHelper 미리보기 그림이 떠요. 처음에 안 뜨면 [카카오 공유 디버거](https://developers.kakao.com/tool/debugger/sharing)에 주소를 넣고 "캐시 초기화"

## 6단계. 검색에 나오게 하기 (무료, 한 번만)

구글과 네이버가 읽는 파일(`robots.txt`, `sitemap.xml`)과 진짜 주소 표시는 `deploy/nginx.conf`가 지금 도메인을 붙여서 만들어 줘요. 등록만 하면 돼요.
검색에 나오면 모르는 사람도 들어와요. **친구 비밀번호를 먼저 정해요.** 롤 Personal 열쇠는 나와 친구들끼리만 쓰는 열쇠예요 ([`keys.md`](keys.md)).

**구글 (Search Console)**

1. https://search.google.com/search-console → 구글 계정으로 로그인
2. **속성 추가** → **도메인** 칸에 `gghelper.app`
3. Cloudflare가 보이면 로그인하고 허용. 안 보이면 구글이 준 TXT 글자를 Cloudflare → gghelper.app → **DNS** → **Records** → **Add record**(Type `TXT`, Name `@`)에 넣고 확인
4. **Sitemaps** → `https://gghelper.app/sitemap.xml` 제출

**네이버 (서치어드바이저)**

1. https://searchadvisor.naver.com → 로그인 → **웹마스터 도구** → `https://gghelper.app` 등록
2. **HTML 태그**를 고르고 `content="…"` 안의 글자를 Claude에게 보내기 (비밀이 아니에요). `index.html`에 `naver-site-verification`으로 넣어 줘요
3. **start.bat** 다시 켜기 → 네이버에서 **소유확인**
4. **요청** → **사이트맵 제출** → `https://gghelper.app/sitemap.xml`

검색에 나오기까지 며칠에서 2주쯤 걸려요.

## 도메인 없이 잠깐 휴대폰으로 보기 (quick.bat)

도메인을 사기 전에 아이폰으로 먼저 보고 싶을 때. Cloudflare 가입도, 토큰도 필요 없어요.

1. Docker Desktop을 켜고, 3단계의 1번처럼 코드를 받아요
2. **quick.bat** 더블클릭. 1분쯤 뒤 `https://○○○.trycloudflare.com` 같은 임시 주소가 나오고 PC 브라우저가 열려요
3. PC 화면에서 "친구 초대"를 눌러 QR을 띄우고, 아이폰 카메라로 찍어요
4. 다 보면 **stop.bat**

- 진짜 https 주소라서 홈 화면에 추가 · 인터넷 없이 열기까지 그대로 시험할 수 있어요
- 켤 때마다 주소가 바뀌어요. 그래서 여기서 만든 홈 화면 아이콘은 끄고 나면 안 열려요. 도메인을 산 뒤에 다시 추가해요
- 시험용이에요. 친구들과 오래 쓸 주소는 위의 1~4단계로 만들어요

## 업데이트

새 버전이 `main`에 올라가면 **start.bat**을 다시 더블클릭해요 (git pull → 다시 만들기). 휴대폰은 다음에 열 때 새 화면으로 바뀌어요.

## 끄기

**stop.bat** 더블클릭. 판 기록은 각자 휴대폰에 있어서 지워지지 않아요. 서버가 읽어 둔 메이플 · 롤 기록도 PC에 남아 있다가 30일 동안 아무도 안 보면 지워져요.

## 사이트가 꺼지면 알림 (선택)

UptimeRobot 같은 무료 감시에 `https://gghelper.app/ping`을 넣으면 꺼졌을 때 메일이 와요.

## 문제가 생기면

```bash
docker compose --env-file .env logs --tail 60
```
