@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title RepairConnect - Startup

echo ==========================================
echo       RepairConnect local startup
echo ==========================================

where node >nul 2>nul || (echo ERROR: Install Node.js 20 or newer first.& pause & exit /b 1)
where npm >nul 2>nul || (echo ERROR: npm was not found. Reinstall Node.js with npm.& pause & exit /b 1)

if not exist "backend\.env" (
  copy "backend\.env.example" "backend\.env" >nul
  echo Created backend\.env. Default local MongoDB URI is configured.
)
if not exist "frontend\.env" copy "frontend\.env.example" "frontend\.env" >nul

where docker >nul 2>nul
if %errorlevel%==0 (
  echo Waiting for Docker MongoDB service...
  docker compose up -d --wait mongo
  if errorlevel 1 (
    echo WARNING: Docker MongoDB did not become healthy.
    echo Start Docker Desktop and run this file again, or install MongoDB locally.
    pause
    exit /b 1
  )
) else (
  echo Docker was not found. Checking local MongoDB on port 27017...
  powershell -NoProfile -Command "try { $c=New-Object Net.Sockets.TcpClient; $a=$c.BeginConnect('127.0.0.1',27017,$null,$null); if(-not $a.AsyncWaitHandle.WaitOne(1500)){throw 'timeout'}; $c.EndConnect($a); $c.Close(); exit 0 } catch { exit 1 }"
  if errorlevel 1 (
    echo ERROR: MongoDB is not running.
    echo Install/start MongoDB Community Server, or install Docker Desktop and rerun this file.
    pause
    exit /b 1
  )
)

echo Installing backend dependencies...
cd backend
call npm install
if errorlevel 1 goto install_error
cd ..
echo Installing frontend dependencies...
cd frontend
call npm install
if errorlevel 1 goto install_error
cd ..

echo Starting backend API...
start "RepairConnect API" cmd /k "cd /d ""%~dp0backend"" && npm run dev"
echo Waiting for API health check...
powershell -NoProfile -Command "$ok=$false; for($i=0;$i -lt 40;$i++){try{$r=Invoke-RestMethod 'http://127.0.0.1:5000/api/v1/health' -TimeoutSec 2; if($r.success){$ok=$true;break}}catch{}; Start-Sleep -Seconds 2}; if($ok){exit 0}else{exit 1}"
if errorlevel 1 (
  echo ERROR: API did not become ready. Check the RepairConnect API terminal.
  echo Confirm backend\.env contains a valid MONGODB_URI and MongoDB is healthy.
  pause
  exit /b 1
)
echo API is ready. Starting frontend...
start "RepairConnect Web" cmd /k "cd /d ""%~dp0frontend"" && npm run dev"
echo.
echo Website:   http://localhost:5173
echo API health: http://localhost:5000/api/v1/health
echo.
echo IMPORTANT: If this is your first run, choose Create an account before signing in.
echo If login fails, read the exact [API ...] error in the RepairConnect API window.
echo Keep both terminal windows open while using RepairConnect.
pause
exit /b 0

:install_error
echo ERROR: npm dependency installation failed. Check internet access and npm logs.
pause
exit /b 1
