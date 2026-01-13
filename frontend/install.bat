@echo off
echo Installing dependencies...
cd /d %~dp0
call npm install
if %errorlevel% equ 0 (
    echo.
    echo Installation successful!
    echo.
    echo To start the development server, run:
    echo npm run dev
) else (
    echo.
    echo Installation failed. Please check the error messages above.
    echo.
    echo If you're getting PowerShell execution policy errors, try:
    echo 1. Open Command Prompt (CMD) instead of PowerShell
    echo 2. Or run: powershell -ExecutionPolicy Bypass -Command "npm install"
)
pause

