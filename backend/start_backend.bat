@echo off
setlocal
cd /d "%~dp0"

if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo Created .env from .env.example
)

if not exist ".venv\Scripts\python.exe" (
  py -3 -m venv .venv 2>nul
  if errorlevel 1 (
    python -m venv .venv
  )
)

call ".venv\Scripts\activate.bat"
python -m pip install --upgrade pip
pip install -r requirements.txt

python init_db.py
if errorlevel 1 (
  echo Failed to initialize MySQL database. Check your .env values and MySQL service.
  pause
  exit /b 1
)

echo Starting API at http://127.0.0.1:8000
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

endlocal
