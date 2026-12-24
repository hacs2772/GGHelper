@echo off
chcp 65001 >nul
cd /d "%~dp0"
title GGHelper 열쇠 넣기
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\keys.ps1"
if errorlevel 10 goto quick
if errorlevel 9 goto start
if errorlevel 1 pause
exit /b
:start
call "%~dp0start.bat"
exit /b
:quick
call "%~dp0quick.bat"
exit /b
