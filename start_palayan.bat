@echo off
echo =====================================
echo   PALAYAN Development Environment
echo =====================================
echo.

REM Check if Python is available
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python not found! Please install Python 3.8+ first.
    pause
    exit /b 1
)

REM Check if Node.js is available
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js not found! Please install Node.js first.
    pause
    exit /b 1
)

echo [OK] Python and Node.js found
echo.

REM Check if node_modules exists, if not run npm install
if not exist "node_modules" (
    echo [SETUP] Installing Node.js dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install dependencies!
        pause
        exit /b 1
    )
    echo [OK] Dependencies installed successfully
    echo.
)

REM Check if Python packages are installed
echo [SETUP] Checking Python dependencies...
python -c "import pandas, numpy, sklearn, matplotlib, seaborn, joblib" >nul 2>&1
if %errorlevel% neq 0 (
    echo [SETUP] Installing Python dependencies...
    if exist "requirements.txt" (
        pip install -r requirements.txt
    ) else (
        pip install pandas numpy scikit-learn matplotlib seaborn joblib flask flask-cors
    )
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install Python packages!
        pause
        exit /b 1
    )
    echo [OK] Python dependencies installed successfully
    echo.
)

REM Clear Astro cache to prevent old code from running
echo [CLEAR] Clearing Astro cache for fresh build...
if exist ".astro" (
    rmdir /s /q ".astro" >nul 2>&1
)
if exist "dist" (
    rmdir /s /q "dist" >nul 2>&1
)
if exist "node_modules\.vite" (
    rmdir /s /q "node_modules\.vite" >nul 2>&1
)
echo [OK] Cache cleared (Astro, dist, Vite)

REM Build Astro types
echo [SETUP] Generating Astro types...
call npm run dev -- --help >nul 2>&1
timeout /t 2 /nobreak >nul
echo [OK] Astro setup completed
echo.

echo Starting PALAYAN services...
echo.

REM Start the Flask API in a new window
echo [START] Starting Python ML API server...
start "PALAYAN API" cmd /k "python run_api.py"

REM Wait a moment for the API to start
timeout /t 3 /nobreak >nul

REM Start the Astro frontend
echo [START] Starting Astro frontend...
start "PALAYAN Frontend" cmd /k "npm run dev"

echo.
echo =====================================
echo   PALAYAN Services Started!
echo =====================================
echo.
echo [WEB] Frontend: http://localhost:4321
echo [API] ML API: http://localhost:5000
echo [TEST] API Test: http://localhost:5000/test
echo [EVAL] Model Evaluation: http://localhost:4321/model-evaluation
echo.
echo NOTE: If you see OLD CODE running:
echo   1. Use clean_start.bat instead (clears all caches)
echo   2. Hard refresh browser: Ctrl+Shift+R or Ctrl+F5
echo   3. Or open in Incognito/Private mode
echo.
echo Press any key to exit...
pause >nul
