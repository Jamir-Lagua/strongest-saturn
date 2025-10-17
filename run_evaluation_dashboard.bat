@echo off
echo ====================================
echo PALAYAN Model Evaluation Dashboard
echo ====================================
echo.

echo [1/3] Running model evaluation...
python evaluate_model_dashboard.py

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Model evaluation failed!
    pause
    exit /b 1
)

echo.
echo [2/3] Starting development server...
echo 📊 Dashboard will be available at: http://localhost:4321/model-evaluation
echo.

start "" "http://localhost:4321/model-evaluation"

echo [3/3] Starting Astro dev server...
npm run dev

pause