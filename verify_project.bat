@echo off
echo ========================================
echo PALAYAN Project Verification Script
echo ========================================
echo.
echo This script checks if all essential files
echo and dependencies are present after cleanup.
echo.
pause

set ERROR_COUNT=0

echo.
echo [1/6] Checking Node.js dependencies...
if exist "node_modules\" (
    echo [OK] node_modules folder exists
) else (
    echo [WARN] node_modules not found - run: npm install
    set /a ERROR_COUNT+=1
)

if exist "package.json" (
    echo [OK] package.json exists
) else (
    echo [ERROR] package.json missing!
    set /a ERROR_COUNT+=1
)

echo.
echo [2/6] Checking Python environment...
if exist "venv\" (
    echo [OK] Python virtual environment exists
) else (
    echo [INFO] No venv found - optional
)

if exist "requirements.txt" (
    echo [OK] requirements.txt exists
) else (
    echo [ERROR] requirements.txt missing!
    set /a ERROR_COUNT+=1
)

echo.
echo [3/6] Checking source code structure...
if exist "src\" (
    echo [OK] src/ folder exists
    if exist "src\pages\" (
        echo [OK] src/pages/ exists
    ) else (
        echo [ERROR] src/pages/ missing!
        set /a ERROR_COUNT+=1
    )
    if exist "src\components\" (
        echo [OK] src/components/ exists
    ) else (
        echo [ERROR] src/components/ missing!
        set /a ERROR_COUNT+=1
    )
    if exist "src\scripts\" (
        echo [OK] src/scripts/ exists
    ) else (
        echo [ERROR] src/scripts/ missing!
        set /a ERROR_COUNT+=1
    )
) else (
    echo [ERROR] src/ folder missing!
    set /a ERROR_COUNT+=1
)

echo.
echo [4/6] Checking API and models...
if exist "api\" (
    echo [OK] api/ folder exists
    if exist "api\app.py" (
        echo [OK] api/app.py exists
    ) else (
        echo [ERROR] api/app.py missing!
        set /a ERROR_COUNT+=1
    )
) else (
    echo [ERROR] api/ folder missing!
    set /a ERROR_COUNT+=1
)

if exist "models\" (
    echo [OK] models/ folder exists
) else (
    echo [WARN] models/ folder not found - run training scripts
)

echo.
echo [5/6] Checking data files...
if exist "data\" (
    echo [OK] data/ folder exists
    if exist "data\Science-Garden-Monthly-Data.csv" (
        echo [OK] Historical weather data exists
    ) else (
        echo [ERROR] Science-Garden-Monthly-Data.csv missing!
        set /a ERROR_COUNT+=1
    )
    if exist "data\2E4EVCP0.csv" (
        echo [OK] Rice production data exists
    ) else (
        echo [ERROR] 2E4EVCP0.csv missing!
        set /a ERROR_COUNT+=1
    )
) else (
    echo [ERROR] data/ folder missing!
    set /a ERROR_COUNT+=1
)

echo.
echo [6/6] Checking documentation...
if exist "docs\" (
    echo [OK] docs/ folder exists
) else (
    echo [WARN] docs/ folder missing
)

if exist "PROJECT_README.md" (
    echo [OK] PROJECT_README.md exists
) else (
    echo [INFO] PROJECT_README.md not found
)

if exist "README.md" (
    echo [OK] README.md exists
) else (
    echo [WARN] README.md missing
)

echo.
echo ========================================
echo Verification Summary
echo ========================================
echo.

if %ERROR_COUNT% EQU 0 (
    echo [SUCCESS] All critical files present! ✓
    echo.
    echo You can now:
    echo 1. Start development: npm run dev
    echo 2. Start API: python api/app.py
    echo 3. Or use: start_palayan.bat
) else (
    echo [WARNING] Found %ERROR_COUNT% issue(s)
    echo.
    echo Please review the errors above and:
    echo 1. Run: npm install
    echo 2. Run: pip install -r requirements.txt
    echo 3. Check if files were accidentally deleted
)

echo.
echo ========================================
echo Quick Commands
echo ========================================
echo.
echo Install dependencies:
echo   npm install
echo   pip install -r requirements.txt
echo.
echo Start application:
echo   start_palayan.bat
echo.
echo Train models:
echo   python train_model.py
echo   python train_timeseries_model.py 12
echo.
pause
