@echo off
title WorkManager Pro - Builder
color 0B
echo.
echo  ======================================================
echo   WorkManager Pro - EXE Builder
echo  ======================================================
echo.

REM ── Step 1: Check Python ──────────────────────────────
python --version >nul 2>&1
if errorlevel 1 (
    echo  [ERROR] Python not found. Download from https://python.org
    pause & exit /b 1
)
echo  [OK] Python found.

REM ── Step 2: Install PyInstaller ───────────────────────
echo  [..] Installing PyInstaller...
pip install pyinstaller --quiet
if errorlevel 1 (
    echo  [ERROR] Could not install PyInstaller.
    pause & exit /b 1
)
echo  [OK] PyInstaller ready.

REM ── Step 3: Build EXE ────────────────────────────────
echo  [..] Building WorkManager.exe  (this may take 60-90 sec)...
pyinstaller --onefile --windowed --name "WorkManager Pro" ^
    --icon=NONE ^
    WorkManager.py

if errorlevel 1 (
    echo  [ERROR] Build failed. See above for details.
    pause & exit /b 1
)

echo.
echo  ======================================================
echo   SUCCESS!  Your EXE is in the  dist\  folder.
echo   Run:  dist\WorkManager Pro.exe
echo  ======================================================
echo.
pause
