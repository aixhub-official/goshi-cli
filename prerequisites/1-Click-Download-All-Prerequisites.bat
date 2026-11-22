@echo off
setlocal enabledelayedexpansion
title GOSHI CLI - 1-Click Prerequisites Downloader
color 0B

echo =========================================================================
echo    ______ ____  _____ __  __ ____   ________    ____
echo   / ____// __ \/ ___// / / //  _/  / ____/ /   /  _/
echo  / / __ / / / /\__ \/ /_/ / / /   / /   / /    / /  
echo / /_/ // /_/ /___/ / __  /_/ /   / /___/ /____/ /   
echo \____/ \____//____/_/ /_//___/   \____/_____/___/   
echo.
echo   ⚡ Prerequisites Auto-Downloader for Goshi CLI
echo   Platform: AIX Hub Store 2027 • https://aixhub.store
echo   Developer: Abid Ali Bhatti (AIX Hub)
echo =========================================================================
echo.

set "TARGET_DIR=%~dp0"

echo [*] Checking System Requirements...
echo.

:: Check Node.js
where node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    for /f "tokens=*" %%v in ('node -v') do set "NVER=%%v"
    echo [OK] Node.js is ALREADY installed: !NVER!
) else (
    echo [!] Node.js is NOT installed.
    echo [*] Downloading official Node.js LTS Installer (node-v22.11.0-x64.msi)...
    powershell -NoProfile -ExecutionPolicy Bypass -Command ^
        "$url = 'https://nodejs.org/dist/v22.11.0/node-v22.11.0-x64.msi';" ^
        "$out = Join-Path '%TARGET_DIR%' 'node-v22.11.0-x64.msi';" ^
        "Write-Host 'Downloading from:' $url '...';" ^
        "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12;" ^
        "(New-Object System.Net.WebClient).DownloadFile($url, $out);" ^
        "Write-Host 'Node.js download completed!' -ForegroundColor Green;"
    echo.
    echo [!] Launching Node.js installer...
    start "" "%TARGET_DIR%node-v22.11.0-x64.msi"
)

echo.
:: Check Java JDK
where javac >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    for /f "tokens=*" %%j in ('javac -version 2^>^&1') do set "JVER=%%j"
    echo [OK] Java JDK Compiler is ALREADY installed: !JVER!
) else (
    echo [!] Java JDK is NOT installed.
    echo [*] Downloading official OpenJDK 17 LTS (Adoptium Temurin 17.0.13)...
    powershell -NoProfile -ExecutionPolicy Bypass -Command ^
        "$url = 'https://github.com/adoptium/temurin17-binaries/releases/download/jdk-17.0.13%%2B11/OpenJDK17U-jdk_x64_windows_hotspot_17.0.13_11.msi';" ^
        "$out = Join-Path '%TARGET_DIR%' 'OpenJDK17U-jdk_x64_windows_hotspot_17.0.13_11.msi';" ^
        "Write-Host 'Downloading from:' $url '...';" ^
        "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12;" ^
        "(New-Object System.Net.WebClient).DownloadFile($url, $out);" ^
        "Write-Host 'JDK 17 download completed!' -ForegroundColor Green;"
    echo.
    echo [!] Launching JDK 17 installer...
    start "" "%TARGET_DIR%OpenJDK17U-jdk_x64_windows_hotspot_17.0.13_11.msi"
)

echo.
echo =========================================================================
echo [*] When both installations finish, run:
echo     ..\install-windows.bat
echo =========================================================================
echo.
pause
