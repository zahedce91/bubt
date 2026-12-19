@echo off
title BUBT Course Distribution System
echo ========================================================================
echo   BUBT Course Distribution System Launcher
echo ========================================================================
echo.

python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Python not detected. 
    echo     Manual Pip Command: pip install python-docx openpyxl pandas
    echo     Opening web app directly in browser...
    start index.html
    goto END
)

echo Starting local web server at http://localhost:8080 ...
echo.

start http://localhost:8080
python -m http.server 8080

:END
pause
