@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo GGHelper 서버를 끕니다 (각자 휴대폰에 남은 판 기록은 그대로예요)
if exist ".env" (docker compose --profile public --profile quick --env-file .env down) else (docker compose --profile public --profile quick down)
pause
