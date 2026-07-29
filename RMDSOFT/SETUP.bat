@echo off
cd /d "%~dp0"
echo.
echo  ====================================
echo   S S ASSOCIATES - First Time Setup
echo  ====================================
echo.

REM Create data files
if not exist "SSAssociates_tasks.json" (
    echo [] > SSAssociates_tasks.json
    echo [OK] Tasks file created
)
if not exist "SSAssociates_agents.json" (
    echo [] > SSAssociates_agents.json
    echo [OK] Agents file created
)
if not exist "SSAssociates_settings.json" (
    echo {} > SSAssociates_settings.json
    echo [OK] Settings file created
)

REM Add 27 clients
echo.
echo [..] Adding 27 clients...
python add_clients.py
echo [OK] Clients added!

echo.
echo  ====================================
echo   Setup Complete! Starting App...
echo  ====================================
echo.
start "" pythonw WorkManager.py
