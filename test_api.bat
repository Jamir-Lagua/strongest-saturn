@echo off
echo ========================================
echo Testing PALAYAN API Endpoints
echo ========================================
echo.

echo [1/3] Testing API health check...
curl -s http://localhost:5000/test
echo.
echo.

echo [2/3] Testing time-series training endpoint (12 months)...
curl -X POST http://localhost:5000/api/train-timeseries ^
  -H "Content-Type: application/json" ^
  -d "{\"months_ahead\": 12}"
echo.
echo.

echo [3/3] Testing future predictions endpoint...
curl -s http://localhost:5000/predict/future
echo.
echo.

echo ========================================
echo Test Complete
echo ========================================
echo.
echo If you see errors:
echo 1. Make sure API is running: python api/app.py
echo 2. Check port 5000 is not blocked
echo 3. Verify Flask CORS is enabled
echo.
pause
