@echo off
setlocal

set "ROOT=%~dp0"
cd /d "%ROOT%"

echo ==========================================
echo Baw Baw Full System Launcher (Windows)
echo ==========================================

if not exist "frontend\.env" (
  if exist "frontend\.env.example" (
    copy "frontend\.env.example" "frontend\.env" >nul
    echo Created frontend\.env from frontend\.env.example
  )
)

if not exist "frontend\node_modules" (
  echo Installing frontend dependencies...
  pushd "frontend"
  call npm install
  if errorlevel 1 (
    echo Frontend dependency install failed.
    popd
    pause
    exit /b 1
  )
  popd
)

echo Starting backend in a new window...
start "Baw Baw Backend" cmd /k "cd /d ""%ROOT%backend"" && call start_backend.bat"

timeout /t 2 >nul

echo Starting frontend in a new window...
start "Baw Baw Frontend" cmd /k "cd /d ""%ROOT%frontend"" && npm run dev -- --host 127.0.0.1 --port 5173"

echo.
echo Backend:  http://127.0.0.1:8000
echo Frontend: http://127.0.0.1:5173
echo.
echo Close this window after both servers are running.

endlocal
