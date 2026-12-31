# 열쇠 넣기 (keys.bat 이 불러요). 열쇠는 이 PC의 .env 파일에만 적고, 확인할 때 그 열쇠를 준 곳에만 물어봐요
# 끝나는 번호: 0 그냥 끝 · 9 start.bat 켜기 · 10 quick.bat 켜기 · 1 문제가 생김
# 윈도우에 처음부터 있는 PowerShell 5.1 이 한글을 읽게 이 파일은 BOM 이 있는 UTF-8 로 둬요
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false; [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch { }
$root = Split-Path -Parent $PSScriptRoot
$file = Join-Path $root '.env'
$utf8 = New-Object System.Text.UTF8Encoding $false
$data = 'https://apis.data.go.kr'; if ($env:GG_TEST_URL) { $data = $env:GG_TEST_URL }

$list = @(
  @{ n = '주식 시세'; d = '추천, 전망, 실적, 알람 (무료)'; k = @('STOCK_KEY'); u = @('https://www.data.go.kr/data/15094808/openapi.do', 'https://www.data.go.kr/data/15094775/openapi.do', 'https://www.data.go.kr/data/15043459/openapi.do'); t = @('세 화면이 열려요. 로그인하고 셋 다 "활용신청"을 눌러요 (열쇠는 하나를 같이 써요)', '마이페이지에서 "일반 인증키"를 복사해요') }
  @{ n = '주식 기사'; d = '기사 제목이 앱에 바로 (없어도 돼요)'; k = @('NEWS_ID', 'NEWS_SECRET'); u = @('https://console.ncloud.com/'); t = @('메뉴, All Services, Application Services, NAVER API HUB 에서 신청하고', 'Application 을 등록하면 Client ID 와 Client Secret 이 나와요') }
  @{ n = '메이플'; d = '캐릭터 이름으로 기록 읽기 (무료)'; k = @('NEXON_KEY'); u = @('https://openapi.nexon.com/ko/'); t = @('내 애플리케이션, 애플리케이션 등록, 메이플스토리, 개발 단계') }
  @{ n = '롤'; d = '이름으로 기록 읽기 (무료)'; k = @('RIOT_KEY'); u = @('https://developer.riotgames.com/'); t = @('첫 화면의 Development API Key 는 24시간 뒤에 꺼져요. 계속 쓰려면 Personal API Key 를 신청해요') }
  @{ n = 'AI'; d = '성향을 글로 써 줘요 (쓴 만큼 돈이 나가요)'; k = @('ANTHROPIC_API_KEY'); u = @('https://platform.claude.com/'); t = @('API keys 에서 만들어요') }
  @{ n = '도메인 터널'; d = '도메인을 산 뒤에'; k = @('TUNNEL_TOKEN'); u = @('https://dash.cloudflare.com/?to=/:account/tunnels'); t = @('docs\deploy.md 의 2단계를 봐요. eyJ 로 시작하는 긴 글자예요') }
  @{ n = '친구 비밀번호'; d = '친구만 앱을 열 수 있게. 도메인을 연결하기 전에 꼭 넣어요'; k = @('APP_PASSWORD'); u = @(); t = @('영어와 숫자로 6글자부터 마음대로 정해요. 친구는 폰마다 한 번만 적어요', '바꾸면 친구들도 새 비밀번호를 다시 적어야 해요') }
)

function Read-Env { return [IO.File]::ReadAllText($file, $utf8) }
function Get-Key($name) { $m = [regex]::Match((Read-Env), '(?m)^' + $name + '=([^\r\n]*)'); if ($m.Success) { $v = $m.Groups[1].Value.Trim(); if ($v -ne 'CHANGE_ME') { return $v } }; return '' }
# 그 줄만 바꾸고 나머지는 그대로. 줄이 없으면 맨 끝에 더해요. 먼저 옆에 다 쓴 다음 바꿔서, 도중에 꺼져도 안 깨져요
function Set-Key($name, $value) {
  $t = Read-Env; $re = New-Object System.Text.RegularExpressions.Regex ('(?m)^' + $name + '=[^\r\n]*'); $line = $name + '=' + $value
  if ($re.IsMatch($t)) { $m = $re.Match($t); $t = $t.Substring(0, $m.Index) + $line + $t.Substring($m.Index + $m.Length) } else { if ($t.Length -and -not $t.EndsWith("`n")) { $t += "`r`n" }; $t += $line + "`r`n" }
  [IO.File]::WriteAllText($file + '.tmp', $t, $utf8); Copy-Item ($file + '.tmp') $file -Force; Remove-Item ($file + '.tmp') -Force
}
function Show($v) { if (-not $v) { return '비어 있음' }; if ($v.Length -lt 12) { return '넣음' }; return '넣음 (끝 글자 ' + $v.Substring($v.Length - 4) + ')' }
# 붙여 넣은 것 다듬기: 앞뒤 빈칸, 따옴표, "STOCK_KEY=" 까지 같이 복사한 것
function Clean($s, $name) { if ($null -eq $s) { return '' }; $s = $s.Trim().Trim('"', "'").Trim(); if ($s.StartsWith($name + '=')) { $s = $s.Substring($name.Length + 1).Trim() }; return $s }
function Wrong($s, $name) {
  if ($name -eq 'APP_PASSWORD') { if ($s -notmatch '^[A-Za-z0-9]{6,30}$') { return '영어와 숫자만, 6글자부터 30글자까지예요' }; return '' }
  if ($s -notmatch '^[\x21-\x7e]+$') { return '빈칸이나 한글이 섞여 있어요. 열쇠만 다시 복사해 주세요' }
  if ($s.Contains('$')) { return '열쇠에 없는 글자($)가 있어요. 다시 복사해 주세요' }
  if ($s.Length -lt 8) { return '너무 짧아요. 처음부터 끝까지 복사했는지 봐 주세요' }
  if ($name -eq 'RIOT_KEY' -and -not $s.StartsWith('RGAPI-')) { return '롤 열쇠는 RGAPI- 로 시작해요' }
  if ($name -eq 'ANTHROPIC_API_KEY' -and -not $s.StartsWith('sk-ant-')) { return 'AI 열쇠는 sk-ant- 로 시작해요' }
  if ($name -eq 'TUNNEL_TOKEN' -and -not $s.StartsWith('eyJ')) { return '터널 토큰은 eyJ 로 시작해요' }
  return ''
}
# 주식 열쇠는 그 자리에서 물어봐요: 활용신청 셋 중에 무엇이 됐는지
function Test-Stock($key) {
  $k = $key; if ($key -notmatch '%[0-9A-Fa-f]{2}') { $k = [Uri]::EscapeDataString($key) }
  $ask = @(@('시세 (주식시세정보)', 'GetStockSecuritiesInfoService_V3/getStockPriceInfo_V3'), @('회사 목록 (KRX상장종목정보)', 'GetKrxListedInfoService_V3/getItemInfo_V3'), @('실적 (기업 재무정보)', 'service/GetFinaStatInfoService_V2/getSummFinaStat_V2')); $bad = 0
  Write-Host ''; Write-Host '  열쇠가 되는지 물어보는 중...'
  foreach ($a in $ask) {
    $say = ''; try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 15 -Uri ($data + '/1160100/' + $a[1] + '?serviceKey=' + $k + '&resultType=json&numOfRows=1&pageNo=1'); if ([string]$r.Content -match '"resultCode"\s*:\s*"0+"') { $say = '돼요' } else { $say = '아직 안 돼요' } }
    catch { if ($_.Exception.Response) { $say = '아직 안 돼요' } else { $say = '지금은 확인을 못 했어요 (인터넷이나 저쪽이 바빠요)' } }
    if ($say -eq '아직 안 돼요') { $bad++ }; Write-Host ('   - ' + $a[0] + ': ' + $say)
  }
  if ($bad) { Write-Host '  안 되는 것은 "활용신청"을 눌렀는지 봐 주세요. 막 신청했으면 한두 시간 걸릴 수 있어요. 열쇠는 저장했으니 그대로 기다려도 돼요.' }
}

try {
  if (-not (Test-Path $file)) { Copy-Item (Join-Path $root '.env.example') $file }
  $changed = $false
  while ($true) {
    Write-Host ''; Write-Host ' ==========================================='; Write-Host '  GGHelper 열쇠 넣기. 필요한 것만 넣으면 돼요'; Write-Host ' ==========================================='; Write-Host ''
    for ($i = 0; $i -lt $list.Count; $i++) { $x = $list[$i]; $v = @($x.k | ForEach-Object { Get-Key $_ }); $e = @($v | Where-Object { -not $_ }).Count; $st = Show $v[0]; if ($e -and $e -lt $v.Count) { $st = '하나가 비어 있음' }; Write-Host ('  {0}. {1}: {2}' -f ($i + 1), $x.n, $st); Write-Host ('     ' + $x.d) }
    Write-Host ''; $c = Read-Host '  번호를 적고 Enter (다 했으면 그냥 Enter)'; if ($null -eq $c -or -not $c.Trim()) { break }
    $n = 0; if (-not [int]::TryParse($c.Trim(), [ref]$n) -or $n -lt 1 -or $n -gt $list.Count) { Write-Host ('  1부터 ' + $list.Count + ' 중에 적어 주세요'); continue }
    $x = $list[$n - 1]; Write-Host ''; Write-Host ('  [' + $x.n + ']'); foreach ($t in $x.t) { Write-Host ('  ' + $t) }
    $o = ''; if ($x.u.Count) { $o = Read-Host '  열쇠를 받는 사이트를 열까요? 열려면 1, 벌써 받았으면 그냥 Enter' }; if ($o -and $o.Trim() -eq '1') { foreach ($u in $x.u) { try { Start-Process $u } catch { Write-Host ('  ' + $u) } } }
    $done = $true; $new = @{}
    foreach ($k in $x.k) {
      while ($true) {
        $label = '열쇠'; if ($k -eq 'NEWS_ID') { $label = 'Client ID' } elseif ($k -eq 'NEWS_SECRET') { $label = 'Client Secret' } elseif ($k -eq 'APP_PASSWORD') { $label = '비밀번호' }
        $s = Clean (Read-Host ('  ' + $label + ' 적고 Enter (그만두려면 그냥 Enter, 지우려면 x)')) $k
        if (-not $s) { $done = $false; break }; if ($s -eq 'x') { $new[$k] = ''; break }
        $w = Wrong $s $k; if ($w) { Write-Host ('  ' + $w); continue }; $new[$k] = $s; break
      }
      if (-not $done) { break }
    }
    if (-not $done) { Write-Host '  바꾸지 않았어요.'; continue }
    foreach ($k in $x.k) { $v = $new[$k]; if (-not $v -and $k -eq 'TUNNEL_TOKEN') { $v = 'CHANGE_ME' }; Set-Key $k $v }; $changed = $true; Write-Host '  저장했어요.'
    if ($new['STOCK_KEY']) { Test-Stock $new['STOCK_KEY'] }
  }
  if (-not $changed) { exit 0 }
  Write-Host ''; $q = Read-Host '  서버를 다시 켜야 새 열쇠를 써요. 지금 켤까요? 켜려면 Enter, 나중에 하려면 n'; if ($q -and $q.Trim() -match '^[nN]') { exit 0 }
  if (Get-Key 'TUNNEL_TOKEN') { exit 9 }; Write-Host '  도메인 터널이 아직 비어 있어서 임시 주소로 켜요 (quick.bat).'; exit 10
} catch { Write-Host ''; Write-Host '  문제가 생겼어요. 이 창의 아래 줄을 Claude에게 보여 주세요. 위에 열쇠가 보이면 가리고요.'; Write-Host ('  ' + $_.Exception.Message); exit 1 }
