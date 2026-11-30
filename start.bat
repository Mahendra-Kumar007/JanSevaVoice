@echo off
title JanSeva Voice Launcher
color 0B
echo ========================================================
echo        Starting JanSeva Voice Platform (Phase 1)
echo ========================================================
echo.

echo [1/3] Starting Backend API (FastAPI on http://127.0.0.1:8000)...
start "JanSeva Voice - Backend API" cmd /k "title JanSeva Backend API && color 0A && cd /d "%~dp0backend" && echo Starting FastAPI server on port 8000... && python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"

echo [2/3] Starting Frontend (React + Vite on http://localhost:5173)...
start "JanSeva Voice - Frontend" cmd /k "title JanSeva Frontend UI && color 09 && cd /d "%~dp0frontend" && echo Starting Vite dev server on port 5173... && npm run dev"

echo [3/3] Waiting 4 seconds for servers to spin up...
timeout /t 4 /nobreak >nul

echo.
echo Opening JanSeva Voice in your default browser...
start http://localhost:5173

echo.
echo ========================================================
echo  All services launched successfully!
echo  - Frontend Web UI:  http://localhost:5173
echo  - Backend API:      http://127.0.0.1:8000
echo  - Swagger API Docs: http://127.0.0.1:8000/docs
echo ========================================================
echo.
echo Note: Keep the two opened terminal windows open while using the app.
echo Press any key to close this launcher window...
pause >nul
