@echo off
echo =====================================
echo   PALAYAN First-Time Setup
echo =====================================
echo.
echo This script will set up PALAYAN for first-time use after
echo downloading from Git.
echo.

REM Check if Python is available
echo [CHECK] Verifying Python installation...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python not found! 
    echo Please install Python 3.8+ from https://python.org
    echo Make sure to check "Add Python to PATH" during installation
    pause
    exit /b 1
)
python --version
echo [OK] Python found

REM Check if Node.js is available
echo.
echo [CHECK] Verifying Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js not found!
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)
node --version
npm --version
echo [OK] Node.js and npm found

REM Install Node.js dependencies
echo.
echo [SETUP] Installing Node.js dependencies...
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install Node.js dependencies!
    echo Try running: npm cache clean --force
    echo Then run this setup again.
    pause
    exit /b 1
)
echo [OK] Node.js dependencies installed

REM Create and configure virtual environment
echo.
echo [SETUP] Setting up Python virtual environment...
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to create virtual environment!
        echo Try running: python -m pip install --upgrade pip
        pause
        exit /b 1
    )
    echo [OK] Virtual environment created
) else (
    echo [OK] Virtual environment already exists
)

REM Activate virtual environment and install dependencies
echo.
echo [SETUP] Installing Python dependencies in virtual environment...
call venv\Scripts\activate.bat
if %errorlevel% neq 0 (
    echo [ERROR] Failed to activate virtual environment!
    pause
    exit /b 1
)

REM Upgrade pip first
python -m pip install --upgrade pip

REM Install dependencies
if exist "requirements.txt" (
    echo Installing from requirements.txt...
    pip install -r requirements.txt
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install Python dependencies!
        echo Check your internet connection and try again.
        call venv\Scripts\deactivate.bat
        pause
        exit /b 1
    )
) else (
    echo Installing core packages...
    pip install pandas numpy scikit-learn matplotlib seaborn joblib flask flask-cors
)

REM Verify critical packages
echo.
echo [CHECK] Verifying Python packages...
python -c "import sklearn, pandas, joblib; print('✓ All critical packages installed')" >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Some critical packages may be missing!
    echo Try running: pip install scikit-learn pandas joblib
) else (
    echo [OK] All critical packages verified
)

call venv\Scripts\deactivate.bat
echo [OK] Python environment configured successfully

REM Generate Astro types and build configuration
echo.
echo [SETUP] Setting up Astro configuration...
call npm run dev --silent >nul 2>&1 &
timeout /t 5 /nobreak >nul
taskkill /f /im node.exe >nul 2>&1
echo [OK] Astro configuration generated

echo.
echo =====================================
echo   SETUP COMPLETE!
echo =====================================
echo.
echo Your PALAYAN system is now ready to use!
echo.
echo To start the system:
echo   1. Double-click start_palayan.bat
echo   2. Or run: npm run dev
echo.
echo Key URLs after starting:
echo   Frontend: http://localhost:4321
echo   Model Dashboard: http://localhost:4321/model-evaluation  
echo   API: http://localhost:5000
echo.
echo Press any key to exit...
pause >nul