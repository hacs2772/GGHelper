@echo off
chcp 65001 >nul
cd /d "%~dp0"
title GGHelper 서버

echo.
echo  ===========================================
echo   GGHelper 서버 켜기
echo  ===========================================
echo.

echo [1/4] 최신 코드 받기 (git pull)
git pull

echo.
echo [2/4] Docker 확인
docker info >nul 2>&1
if errorlevel 1 (
    echo   Docker Desktop 이 꺼져 있어요. 켜고 고래 아이콘이 멈추면 이 파일을 다시 실행해 주세요.
    pause
    exit /b 1
)

echo.
echo [3/4] 설정 파일 확인 (.env)
if not exist ".env" copy ".env.example" ".env" >nul
findstr /c:"=CHANGE_ME" ".env" >nul
if not errorlevel 1 (
    echo.
    echo   메모장이 열리면 TUNNEL_TOKEN 의 CHANGE_ME 를 Cloudflare 터널 토큰으로 바꾸고 저장해 주세요.
    echo   저장한 뒤 이 파일을 다시 실행하면 돼요.
    notepad ".env"
    pause
    exit /b 1
)

echo.
echo [4/4] 서버 켜기 (1분쯤)
docker compose --profile public --env-file .env up -d --build --wait --wait-timeout 300
if errorlevel 1 (
    echo.
    echo   서버가 제대로 켜지지 않았어요. 아래 줄을 PowerShell에 붙여 넣으면 원인 글이 보여요:
    echo   docker compose --env-file .env logs --tail 60
    pause
    exit /b 1
)

echo.
echo  켜졌어요!  https://gghelper.app 으로 열어 보세요
echo  (내 PC 확인용: http://localhost:8092)
echo.
findstr /r /c:"^APP_PASSWORD=[A-Za-z0-9]" ".env" >nul
if errorlevel 1 (
    echo  [꼭 봐 주세요] 친구 비밀번호가 없어서 주소를 아는 사람은 누구나 열 수 있어요.
    echo  keys.bat 을 열고 7번에서 넣어 주세요.
    echo.
)
echo  이 창은 닫아도 서버는 계속 켜져 있어요.
echo  PC를 다시 켜면 Docker Desktop 이 켜질 때 저절로 다시 켜져요.
echo  끄려면: stop.bat
echo.
pause
