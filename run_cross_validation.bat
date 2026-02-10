@echo off
REM Cross-Validation Script for Time-Series Weather Models
REM Runs time-series cross-validation with 5 folds

echo ============================================
echo Time-Series Cross-Validation
echo ============================================
echo.

echo Running cross-validation with 5 splits...
python cross_validate_timeseries.py --n-splits 5 --test-size 12

echo.
echo ============================================
echo Cross-validation complete!
echo Results saved to: models/cv_timeseries_results.json
echo ============================================
echo.

pause
