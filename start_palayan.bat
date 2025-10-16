@echo off
echo =====================================
echo   PALAYAN Development Environment
echo =====================================
echo.

REM Check if Python is available
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python not found! Please install Python 3.8+ first.
    pause
    exit /b 1
)

REM Check if Node.js is available
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js not found! Please install Node.js first.
    pause
    exit /b 1
)

echo ✅ Python and Node.js found
echo.
echo Starting PALAYAN services...
echo.

REM Start the Flask API in a new window
echo 🚀 Starting Python ML API server...
start "PALAYAN API" cmd /k "python run_api.py"

REM Wait a moment for the API to start
timeout /t 3 /nobreak >nul

REM Start the Astro frontend
echo 🚀 Starting Astro frontend...
start "PALAYAN Frontend" cmd /k "npm run dev"

echo.
echo =====================================
echo   PALAYAN Services Started!
echo =====================================
echo.
echo 🌐 Frontend: http://localhost:4321
echo 🔧 API: http://localhost:5000
echo 🧪 API Test: http://localhost:5000/test
echo.
echo Press any key to exit...
pause >nul
