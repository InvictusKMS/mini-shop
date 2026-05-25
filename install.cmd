@echo off
setlocal

set "REQ_FILE=requirements"

if /I "%~1"=="-r" (
    if "%~2"=="" (
        echo [ERROR] Missing requirements file after -r
        exit /b 1
    )
    set "REQ_FILE=%~2"
) else if not "%~1"=="" (
    echo Usage:
    echo   install -r requirements
    exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1" -RequirementsFile "%REQ_FILE%"
exit /b %errorlevel%
