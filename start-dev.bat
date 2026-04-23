@echo off
REM Pelawahak.lk Development Server Startup Script for Windows

echo.
echo ========================================
echo   Pelawahak.lk Development Environment
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js installed
node --version
echo.

REM Start backend server
echo Starting Backend Server on port 5000...
start "Pelawahak Backend" cmd /k "cd backend && npm run dev"
echo ✓ Backend started
echo.

REM Wait a moment for backend to initialize
timeout /t 3 /nobreak

REM Start frontend server
echo Starting Frontend Server on port 3000...
start "Pelawahak Frontend" cmd /k "cd frontend && npm run dev"
echo ✓ Frontend started
echo.

echo ========================================
echo   Servers Running!
echo ========================================
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo API:      http://localhost:5000/api
echo.
echo Close command windows to stop servers
echo ========================================
echo.

pause
