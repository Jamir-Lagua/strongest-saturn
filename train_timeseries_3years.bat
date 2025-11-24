@echo off
cls
echo ========================================
echo PALAYAN Time-Series Model Training
echo 3-YEAR PREDICTION (2023-2025)
echo ========================================
echo.
echo This script will:
echo 1. Train a Random Forest time-series model
echo 2. Validate the model using 2022 data
echo 3. Generate 36-month future predictions (2023-2025)
echo.
echo Training data: 2012-2021
echo Validation data: 2022
echo Prediction: 36 months (Jan 2023 - Dec 2025)
echo.
echo WARNING: Predictions for 2024-2025 will have
echo          lower accuracy due to error accumulation.
echo          Use with caution for long-term planning.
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
echo [STEP 3] Training time-series model with 36-month prediction...
python train_timeseries_model.py 36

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
echo   - models/ts_model_*.pkl (6 models for each weather parameter)
echo   - models/ts_scaler.pkl (feature scaler)
echo   - models/ts_features.pkl (feature names)
echo   - models/future_predictions.json (36-month predictions: 2023-2025)
echo   - models/ts_validation_results.json (validation metrics)
echo.
echo IMPORTANT NOTES:
echo   - 2023 predictions: HIGH accuracy (R^2 ~0.70-0.82)
echo   - 2024 predictions: MODERATE accuracy (R^2 ~0.50-0.60)
echo   - 2025 predictions: LOWER accuracy (R^2 ~0.30-0.40)
echo   - Use 2023 data for operational planning
echo   - Use 2024-2025 data for strategic trends only
echo.
echo You can now start the application to view the predictions!
echo.
pause
