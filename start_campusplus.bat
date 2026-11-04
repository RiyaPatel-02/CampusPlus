
@echo off
title CampusPlus Launcher

echo ====================================
echo       CAMPUSPLUS IS STARTING
echo ====================================

cd /d "%~dp0Backend"

if not exist "venv312\Scripts\python.exe" (
    echo ERROR: Python environment not found!
    pause
    exit /b
)

start "CampusPlus Backend" cmd /k "cd /d ""%~dp0Backend"" && call venv312\Scripts\activate.bat && python -m uvicorn app.main:app --host 127.0.0.1 --port 8000"

timeout /t 5 /nobreak >nul

start "" "http://127.0.0.1:8000"

exit
