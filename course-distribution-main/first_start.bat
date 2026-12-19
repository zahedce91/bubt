@echo off
title BUBT Course Distribution System - Setup & Dependency Checker
color 0A
echo ========================================================================
echo   BUBT Course Distribution System - First Time Setup & Launcher
echo ========================================================================
echo.

:: Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    color 0E
    echo =================================================-----------------------
    echo  [!] PYTHON WAS NOT DETECTED ON THIS COMPUTER
    echo =================================================================-------
    echo.
    echo  PROCEDURE TO INSTALL PYTHON & DEPENDENCIES:
    echo.
    echo  Step 1: Download & Install Python
    echo          • Download from Official Web: https://www.python.org/downloads/
    echo          • OR run Windows command: winget install Python.Python.3.12
    echo          • IMPORTANT: Make sure to check "Add Python to PATH"!
    echo.
    echo  Step 2: Install Python Dependencies (Run in Command Prompt / Terminal):
    echo          pip install python-docx openpyxl pandas
    echo.
    echo =================================================================-------
    echo  [NOTE] You can still run the web app & export Word (.docx) / Excel (.xlsx)
    echo         100%% natively inside your browser WITHOUT installing Python!
    echo =================================================================-------
    echo.
    echo  Press [1] to open index.html directly in your Browser
    echo  Press [2] to Exit setup
    echo.
    set /p choice="Enter Choice [1 or 2]: "
    if "%choice%"=="1" (
        start index.html
        goto END
    )
    goto END
)

echo [✓] Python is detected!
echo.
echo Checking and installing required packages...
echo Command: pip install python-docx openpyxl pandas
echo.
python -m pip install python-docx openpyxl pandas

if %errorlevel% neq 0 (
    echo.
    echo [!] Package installation encountered an error.
    echo If needed, run this exact command manually in CMD:
    echo    pip install python-docx openpyxl pandas
    echo.
) else (
    echo.
    echo [✓] All Python dependencies are installed and ready!
)

echo.
echo Starting local web server at http://localhost:8080 ...
start http://localhost:8080
python -m http.server 8080

:END
echo.
pause
