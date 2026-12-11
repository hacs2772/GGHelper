@echo off
chcp 65001 >nul
cd /d "%~dp0"
title GGHelper 임시 주소

echo.
echo  ===========================================
echo   도메인 없이 잠깐 휴대폰으로 보기
echo  ===========================================
echo.

echo [1/3] 최신 코드 받기 (git pull)
git pull

echo.
echo [2/3] Docker 확인
docker info >nul 2>&1
if errorlevel 1 (
    echo   Docker Desktop 이 꺼져 있어요. 켜고 고래 아이콘이 멈추면 이 파일을 다시 실행해 주세요.
    pause
    exit /b 1
)

echo.
echo [3/3] 켜고 임시 주소 받기 (1분쯤)
docker compose --profile quick up -d --build --force-recreate web quick
if errorlevel 1 (
    echo   켜지지 않았어요. 이 창을 캡처해서 Claude에게 보여 주세요.
    pause
    exit /b 1
)

set URL=
for /l %%i in (1,1,40) do (
    if not defined URL (
        timeout /t 2 /nobreak >nul
        for /f "tokens=*" %%u in ('powershell -NoProfile -Command "$m = docker compose logs quick 2>&1 | Select-String -Pattern 'https://(?!api\.)[a-z0-9-]+\.trycloudflare\.com' -AllMatches | Select-Object -Last 1; if ($m) { $m.Matches[-1].Value }"') do set URL=%%u
    )
)

if not defined URL (
    echo   임시 주소를 못 받았어요. 잠시 뒤 다시 실행해 보거나, 아래 줄을 PowerShell에 붙여 넣어 주소를 찾아요:
    echo   docker compose logs quick
    pause
    exit /b 1
)

echo.
echo  임시 주소: %URL%
echo.
echo  PC 화면에 지금 열리는 GGHelper 첫 화면에서
echo  "친구에게 앱 알려 주기" 를 누르면 QR이 나와요. 아이폰 카메라로 찍으면 열려요.
echo.
echo  - 이 주소는 quick.bat 을 다시 켜면 바뀌어요. 끄려면 stop.bat
echo  - 홈 화면에 추가해도 되지만, 주소가 바뀌면 그 아이콘은 안 열려요 (도메인 연결 뒤에 다시 추가)
echo.
start "" "%URL%"
pause
