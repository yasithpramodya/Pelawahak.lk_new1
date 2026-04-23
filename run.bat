@echo off
title Pelawahak - Full Stack App

echo Starting Backend Server...
START cmd /k "cd backend && node server.js"

timeout /t 3

echo Starting Frontend Server...
START cmd /k "cd frontend && npx vite"

echo.
echo ========================================
echo ✅ Pelawahak is Starting!
echo ========================================
echo 🔙 Backend: http://localhost:5000
echo 🎨 Frontend: http://localhost:5173
echo.
echo Wait 10 seconds for servers to start...
timeout /t 10
start http://localhost:5173
