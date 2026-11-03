@echo off
cd /d "%~dp0Backend"
if exist venv\Scripts\activate.bat call venv\Scripts\activate.bat
echo CampusPlus is starting at http://127.0.0.1:8000
uvicorn app.main:app --reload
pause
