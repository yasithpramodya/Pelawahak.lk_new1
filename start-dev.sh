#!/bin/bash
# Pelawahak.lk Development Server Startup Script
# Start both backend and frontend servers

echo "🚀 Starting Pelawahak.lk Development Environment..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo ""

# Start backend in background
echo "🔧 Starting Backend Server on port 5000..."
cd backend
npm run dev &
BACKEND_PID=$!
echo "✅ Backend PID: $BACKEND_PID"
echo ""

# Wait a moment for backend to start
sleep 3

# Start frontend in new window
echo "🎨 Starting Frontend Server on port 3000..."
cd ../frontend
npm run dev &
FRONTEND_PID=$!
echo "✅ Frontend PID: $FRONTEND_PID"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✨ Pelawahak.lk is running!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📱 Frontend: http://localhost:3000"
echo "🔌 Backend:  http://localhost:5000"
echo "📚 API:      http://localhost:5000/api"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
