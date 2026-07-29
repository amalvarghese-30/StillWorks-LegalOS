@echo off
cd /d "%~dp0"
if not exist "SSAssociates_tasks.json" echo [] > SSAssociates_tasks.json
if not exist "SSAssociates_agents.json" echo [] > SSAssociates_agents.json
if not exist "SSAssociates_settings.json" echo {} > SSAssociates_settings.json
start "" pythonw "%~dp0WorkManager.py"
