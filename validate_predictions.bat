@echo off
cls
echo ========================================
echo PALAYAN - PAGASA Data Validation
echo ========================================
echo.
echo This script will:
echo 1. Compare your predictions with actual PAGASA data
echo 2. Calculate accuracy metrics (MAE, RMSE)
echo 3. Generate validation report
echo.
pause

echo.
echo [STEP 1] Checking dependencies...
pip install requests beautifulsoup4 -q

echo.
echo [STEP 2] Running validation...
python scrape_pagasa_data.py 3

if %errorlevel% neq 0 (
    echo.
    echo ========================================
    echo Note: Validation requires actual data
    echo ========================================
    echo.
    echo To validate predictions:
    echo   1. Update data/Science-Garden-Monthly-Data.csv
    echo      with actual 2023-2025 weather data
    echo   2. Run this script again
    echo.
    pause
    exit /b 0
)

echo.
echo ========================================
echo Validation complete!
echo ========================================
echo.
echo Check data/external/prediction_validation.csv
echo for detailed comparison results.
echo.
pause
