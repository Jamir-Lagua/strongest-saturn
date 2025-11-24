@echo off
echo ========================================
echo PALAYAN Time-Series Model Training
echo ========================================
echo.
echo This script will:
echo 1. Train a Random Forest time-series model
echo 2. Validate the model using 2022 data
echo 3. Generate 12-month future predictions
echo.
echo Training data: 2012-2021
echo Validation data: 2022
echo Prediction: Next 12 months from Dec 2022
echo.
pause

echo.
echo [STEP 1] Checking Python environment...
python --version
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    pause
    exit /b 1
)

echo.
echo [STEP 2] Checking required packages...
python -c "import sklearn; import pandas; import numpy; import joblib" 2>nul
if errorlevel 1 (
    echo WARNING: Some required packages may be missing
    echo Installing required packages...
    pip install scikit-learn pandas numpy joblib
)

echo.
echo [STEP 3] Training time-series model...
python train_timeseries_model.py
if errorlevel 1 (
    echo.
    echo ERROR: Model training failed!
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
echo   - models/ts_model_*.pkl (6 models for each weather parameter)
echo   - models/ts_scaler.pkl (feature scaler)
echo   - models/ts_features.pkl (feature names)
echo   - models/future_predictions.json (12-month predictions)
echo   - models/ts_validation_results.json (validation metrics)
echo.
echo You can now start the application to view the predictions!
echo.
pause
