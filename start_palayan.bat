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

REM Build Astro if .astro directory is missing or empty
if not exist ".astro\types.d.ts" (
    echo [SETUP] Building Astro types and configuration...
    call npm run build 2>nul || (
        echo [SETUP] Running initial Astro setup...
        call npx astro add astro >nul 2>&1
    )
    echo [OK] Astro setup completed
    echo.
)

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
echo [WEB] Frontend: http://localhost:4321 (or check terminal for actual port)
echo [API] ML API: http://localhost:5000
echo [TEST] API Test: http://localhost:5000/test
echo [EVAL] Model Evaluation: http://localhost:4321/model-evaluation
echo.
echo Press any key to exit...
pause >nul
