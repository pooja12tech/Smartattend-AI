@echo off
title SmartAttend-AI Auto-Launcher
cd /d "%~dp0"

:: 1. Check if backend port 8000 is listening
netstat -ano | findstr ":8000 " | findstr "LISTENING" >nul
if %errorlevel% neq 0 (
    echo Starting SmartAttend Backend...
    start "" /b ".\backend\venv\Scripts\python.exe" -m uvicorn main:app --host 127.0.0.1 --port 8000 --app-dir backend
)

:: 2. Check if frontend port 5173 is listening
netstat -ano | findstr ":5173 " | findstr "LISTENING" >nul
if %errorlevel% neq 0 (
    echo Starting SmartAttend Frontend...
    start "" /b cmd /c "npm --prefix frontend run dev"
)

:: 3. Wait up to 5 seconds for frontend to become ready
set count=0
:WAIT_LOOP
curl -s -o nul http://localhost:5173/
if %errorlevel% equ 0 goto LAUNCH_APP
timeout /t 1 /nobreak >nul
set /a count+=1
if %count% lss 8 goto WAIT_LOOP

:LAUNCH_APP
start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --app=http://localhost:5173 --source-shortcut-location=taskbar
exit
