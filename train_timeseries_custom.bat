@echo off
cls
echo ========================================
echo PALAYAN Time-Series Model Training
echo CUSTOM PREDICTION DURATION
echo ========================================
echo.

REM Ask user for prediction duration
:ASK_MONTHS
echo How many months ahead do you want to predict?
echo.
echo Recommended options:
echo   [1] 12 months  - 2023 only (HIGH accuracy)
echo   [2] 24 months  - 2023-2024 (GOOD accuracy)
echo   [3] 36 months  - 2023-2025 (MODERATE accuracy)
echo   [4] Custom number of months
echo.
set /p CHOICE="Enter your choice (1-4): "

if "%CHOICE%"=="1" (
    set MONTHS=12
    set DURATION=2023
    goto START_TRAINING
)
if "%CHOICE%"=="2" (
    set MONTHS=24
    set DURATION=2023-2024
    goto START_TRAINING
)
if "%CHOICE%"=="3" (
    set MONTHS=36
    set DURATION=2023-2025
    goto START_TRAINING
)
if "%CHOICE%"=="4" (
    set /p MONTHS="Enter number of months (1-60): "
    set DURATION=custom
    goto START_TRAINING
)

echo Invalid choice! Please try again.
echo.
goto ASK_MONTHS

:START_TRAINING
echo.
echo ========================================
echo Configuration:
echo   Prediction Duration: %MONTHS% months
echo   Time Period: %DURATION%
echo ========================================
echo.
echo Training data: 2012-2021
echo Validation data: 2022
echo.
echo ACCURACY EXPECTATIONS:
if %MONTHS% LEQ 12 (
    echo   - HIGH accuracy ^(R^2 ~0.70-0.82^)
    echo   - Suitable for operational planning
)
if %MONTHS% GTR 12 if %MONTHS% LEQ 24 (
    echo   - First 12 months: HIGH accuracy ^(R^2 ~0.70-0.82^)
    echo   - Months 13-24: MODERATE accuracy ^(R^2 ~0.50-0.60^)
    echo   - Suitable for tactical planning
)
if %MONTHS% GTR 24 (
    echo   - First 12 months: HIGH accuracy ^(R^2 ~0.70-0.82^)
    echo   - Months 13-24: MODERATE accuracy ^(R^2 ~0.50-0.60^)
    echo   - Months 25+: LOWER accuracy ^(R^2 ~0.30-0.40^)
    echo   - Use for strategic trends only
)
echo.
pause

echo.
echo [STEP 1] Checking Python environment...
python --version
if %errorlevel% neq 0 (
    echo [ERROR] Python not found! Please install Python 3.x
    pause
    exit /b 1
)

echo.
echo [STEP 2] Checking required packages...
python -c "import sklearn, pandas, numpy, joblib" 2>nul
if %errorlevel% neq 0 (
    echo [INSTALL] Installing required packages...
    pip install scikit-learn pandas numpy joblib
)

echo.
echo [STEP 3] Training time-series model with %MONTHS%-month prediction...
python train_timeseries_model.py %MONTHS%

if %errorlevel% neq 0 (
    echo.
    echo ========================================
    echo ERROR!
    echo ========================================
    echo Model training failed. Check the error messages above.
    pause
    exit /b 1
)

echo.
echo ========================================
echo SUCCESS!
echo ========================================
echo.
echo The time-series model has been trained successfully.
echo.
echo Generated files:
echo   - models/ts_model_*.pkl (6 models)
echo   - models/ts_scaler.pkl
echo   - models/ts_features.pkl
echo   - models/future_predictions.json (%MONTHS%-month predictions)
echo   - models/ts_validation_results.json
echo.
echo You can now start the application to view the predictions!
echo Run: start_palayan.bat
echo.
pause
