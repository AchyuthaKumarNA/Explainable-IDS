@echo off
setlocal

title Explainable IDS Launcher

cd /d "%~dp0"

if not exist "backend\.venv\Scripts\python.exe" (
    echo ERROR: Backend virtual environment not found.
    pause
    exit /b 1
)

"backend\.venv\Scripts\python.exe" launcher.py

if errorlevel 1 (
    echo.
    echo Application exited with an error.
    pause
)

endlocal