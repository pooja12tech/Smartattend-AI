@echo off
title SmartAttend-AI Launcher
echo =========================================================
echo  Starting SmartAttend-AI (Backend ^& Frontend Coordinated)
echo =========================================================
echo Backend API:  http://localhost:8000
echo Frontend App: http://localhost:5173
echo =========================================================
echo Launching SmartAttend portal in 3 seconds...
start "" /b cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:5173"
npm run dev
