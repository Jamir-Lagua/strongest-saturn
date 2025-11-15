@echo off
echo =====================================
echo   PALAYAN - CLEAN START
echo =====================================
echo.
echo This will clear ALL caches and start fresh.
echo Use this if you see old code running!
echo.

REM Kill any running Node/Python processes
echo [STOP] Stopping any running services...
taskkill /f /im node.exe >nul 2>&1
taskkill /f /im python.exe >nul 2>&1
timeout /t 1 /nobreak >nul

REM Clear Astro cache
echo [CLEAN] Clearing Astro cache (.astro directory)...
if exist ".astro" (
    rmdir /s /q ".astro" >nul 2>&1
    echo [OK] .astro cleared
) else (
    echo [OK] No .astro cache found
)

REM Clear build output
echo [CLEAN] Clearing build output (dist directory)...
if exist "dist" (
    rmdir /s /q "dist" >nul 2>&1
    echo [OK] dist cleared
) else (
    echo [OK] No dist output found
)

REM Clear Vite cache (can cause timeout errors)
echo [CLEAN] Clearing Vite cache (node_modules/.vite)...
if exist "node_modules\.vite" (
    rmdir /s /q "node_modules\.vite" >nul 2>&1
    echo [OK] Vite cache cleared
) else (
    echo [OK] No Vite cache found
)

REM Clear node_modules cache (optional, takes time to reinstall)
set /p CLEAN_MODULES="Clear node_modules? (y/n, takes 2-3 min to reinstall): "
if /i "%CLEAN_MODULES%"=="y" (
    echo [CLEAN] Clearing node_modules...
    if exist "node_modules" (
        rmdir /s /q "node_modules" >nul 2>&1
        echo [OK] node_modules cleared
        echo [INSTALL] Reinstalling packages...
        call npm install
        if %errorlevel% neq 0 (
            echo [ERROR] Failed to reinstall packages!
            pause
            exit /b 1
        )
        echo [OK] Packages reinstalled
    )
)

echo.
echo =====================================
echo   CACHE CLEARED!
echo =====================================
echo.
echo Now starting PALAYAN with fresh code...
echo.

REM Start the Flask API in a new window
echo [START] Starting Python ML API server...
start "PALAYAN API" cmd /k "python run_api.py"

REM Wait for API to start
timeout /t 3 /nobreak >nul

REM Start the Astro frontend
echo [START] Starting Astro frontend (fresh build)...
start "PALAYAN Frontend" cmd /k "npm run dev"

echo.
echo =====================================
echo   PALAYAN Started with Fresh Code!
echo =====================================
echo.
echo [WEB] Frontend: http://localhost:4321
echo [API] ML API: http://localhost:5000
echo.
echo If you STILL see old code:
echo   1. Close browser
echo   2. Clear browser cache (Ctrl+Shift+Delete)
echo   3. Open browser in Incognito/Private mode
echo   4. Go to http://localhost:4321
echo.
echo Press any key to exit...
pause >nul
