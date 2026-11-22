@echo off
setlocal enabledelayedexpansion
title GOSHI CLI - 1-Click Installer for Windows
color 0B

echo =========================================================================
echo    ______ ____  _____ __  __ ____   ________    ____
echo   / ____// __ \/ ___// / / //  _/  / ____/ /   /  _/
echo  / / __ / / / /\__ \/ /_/ / / /   / /   / /    / /  
echo / /_/ // /_/ /___/ / __  /_/ /   / /___/ /____/ /   
echo \____/ \____//____/_/ /_//___/   \____/_____/___/   
echo.
echo   ⚡ Next-Gen Autonomous AIX Builder Engine [v1.0.0]
echo   Created by Abid Ali Bhatti (AIX Hub) • https://aixhub.store
echo =========================================================================
echo.

set "CLI_DIR=%~dp0"
set "BIN_DIR=%CLI_DIR%bin"

echo [*] Checking System Requirements...

:: 1. Check Node.js
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo [X] Node.js is NOT installed!
    echo.
    echo Node.js is required to run the Goshi CLI engine.
    echo Would you like to run the automated prerequisites downloader?
    echo.
    choice /M "Launch 1-Click Prerequisites Downloader now"
    if !ERRORLEVEL! EQU 1 (
        call "%CLI_DIR%prerequisites\1-Click-Download-All-Prerequisites.bat"
    ) else (
        echo Please open 'prerequisites\PREREQUISITES_GUIDE.html' for download links.
    )
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('node -v') do set "NODE_VER=%%v"
echo [OK] Node.js detected: %NODE_VER%

:: 2. Check Java
where javac >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    where java >nul 2>&1
    if %ERRORLEVEL% NEQ 0 (
        color 0E
        echo [!] Java JDK not detected in PATH.
        echo Goshi CLI has built-in JDK auto-discovery, but for compiling .aix,
        echo Java JDK 17 is recommended.
        echo Direct link & 1-click downloader available in 'prerequisites\' folder.
        echo.
    ) else (
        echo [OK] Java runtime detected.
    )
) else (
    echo [OK] Java Development Kit (javac) detected.
)

:: 3. Add bin to User PATH environment variable
echo.
echo [*] Registering Goshi CLI into Windows System PATH...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$bin = '%BIN_DIR%'.TrimEnd('\');" ^
    "$userPath = [Environment]::GetEnvironmentVariable('PATH', 'User');" ^
    "if ($userPath -split ';' -notcontains $bin) {" ^
    "    [Environment]::SetEnvironmentVariable('PATH', ($userPath.TrimEnd(';') + ';' + $bin), 'User');" ^
    "    Write-Host '   ↳ Added ' $bin ' to User PATH successfully!' -ForegroundColor Green;" ^
    "} else {" ^
    "    Write-Host '   ↳ Goshi CLI is already registered in User PATH.' -ForegroundColor Cyan;" ^
    "}"

echo.
echo =========================================================================
echo  CONGRATULATIONS! GOSHI CLI IS INSTALLED SUCCESSFULLY!
echo =========================================================================
echo.
echo  Quick Commands Reference:
echo  -------------------------------------------------------------
echo  1. Create New Extension Project:
echo     goshi create MyExtension
echo.
echo  2. Build Production AIX:
echo     cd MyExtension
echo     goshi build
echo.
echo  3. Build with 2027 Bytecode Armor & Anti-Decompile Protection:
echo     goshi build --shield
echo.
echo  4. Verify Environment Readiness:
echo     goshi doctor
echo.
echo  Official Website: https://aixhub.store
echo  Developer:        Abid Ali Bhatti (AIX Hub)
echo =========================================================================
echo.
echo NOTE: Please close this window and open a fresh Command Prompt or
echo       PowerShell to start using the 'goshi' command anywhere!
echo.
pause
