@echo off
cd /d "%~dp0"
python -m pip install -r requirements.txt || goto end
python -m playwright install chromium || goto end
python browser_bridge.py
:end
pause
