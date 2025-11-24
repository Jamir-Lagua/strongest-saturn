@echo off
echo ========================================
echo PALAYAN Project Cleanup Script
echo ========================================
echo.
echo This script will move redundant files to an ARCHIVE folder
echo for safekeeping. No files will be deleted.
echo.
pause

REM Create archive directory structure
echo Creating archive directories...
mkdir "ARCHIVE\backup" 2>nul
mkdir "ARCHIVE\documentation" 2>nul
mkdir "ARCHIVE\test-files" 2>nul
mkdir "ARCHIVE\html-exports" 2>nul
mkdir "ARCHIVE\old-scripts" 2>nul

echo.
echo Moving backup files...
move "backup\*.js" "ARCHIVE\backup\" 2>nul

echo Moving redundant documentation...
move "ALL_FIXES_SUMMARY.md" "ARCHIVE\documentation\" 2>nul
move "EXACT_RMSE_R2_ACCURACY_CODE.md" "ARCHIVE\documentation\" 2>nul
move "IMPLEMENTATION_SUMMARY.md" "ARCHIVE\documentation\" 2>nul
move "QUICK_START_NEW_FEATURES.md" "ARCHIVE\documentation\" 2>nul
move "RICE_FIELD_MONITORING_UPDATE.md" "ARCHIVE\documentation\" 2>nul
move "RMSE_R2_ACCURACY_BREAKDOWN.md" "ARCHIVE\documentation\" 2>nul
move "TYPHOON_SIMULATOR_FIXES.md" "ARCHIVE\documentation\" 2>nul
move "VERIFICATION_CHECKLIST.md" "ARCHIVE\documentation\" 2>nul

echo Moving HTML exports...
move "TECHSTACK.html" "ARCHIVE\html-exports\" 2>nul
move "TECHSTACK_COMPLETE.html" "ARCHIVE\html-exports\" 2>nul
move "PALAYAN_Calculation_Process_Summary.html" "ARCHIVE\html-exports\" 2>nul
move "METRICS_VISUAL_BREAKDOWN.html" "ARCHIVE\html-exports\" 2>nul

echo Moving test files...
move "test-files\*.html" "ARCHIVE\test-files\" 2>nul

echo Moving old Python scripts...
move "integrate_farms.py" "ARCHIVE\old-scripts\" 2>nul
move "pythonMLModel.py" "ARCHIVE\old-scripts\" 2>nul
move "evaluate_model_dashboard.py" "ARCHIVE\old-scripts\" 2>nul

echo.
echo ========================================
echo Cleanup Summary
echo ========================================
echo.
echo Files have been moved to ARCHIVE folder
echo You can safely delete the ARCHIVE folder if you confirm
echo everything works correctly.
echo.
echo Recommended next steps:
echo 1. Test the application: npm run dev
echo 2. Test the API: python api/app.py
echo 3. If everything works, you can delete ARCHIVE folder
echo.
pause
