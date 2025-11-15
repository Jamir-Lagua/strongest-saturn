@echo off
echo =====================================
echo   FIX: Vite Timeout Error
echo =====================================
echo.
echo This fixes: "transport invoke timed out after 60000ms"
echo.

REM Kill any running processes
echo [STOP] Stopping all services...
taskkill /f /im node.exe >nul 2>&1
taskkill /f /im python.exe >nul 2>&1
timeout /t 2 /nobreak >nul

REM Clear ALL caches
echo [CLEAN] Clearing all caches...
if exist ".astro" rmdir /s /q ".astro" >nul 2>&1
if exist "dist" rmdir /s /q "dist" >nul 2>&1
if exist "node_modules\.vite" rmdir /s /q "node_modules\.vite" >nul 2>&1
echo [OK] All caches cleared

REM Check for large files that might slow down file watcher
echo.
echo [CHECK] Checking for issues...
echo.

REM List large TypeScript files (over 2000 lines)
for %%f in (src\scripts\*.ts) do (
    for /f %%a in ('find /c /v "" ^< "%%f"') do (
        if %%a GTR 2000 (
            echo [WARN] Large file: %%f (%%a lines^)
        )
    )
)

echo.
echo [INFO] Fixes applied:
echo   1. Cleared .astro cache
echo   2. Cleared dist folder
echo   3. Cleared node_modules\.vite cache
echo   4. Killed running processes
echo   5. astro.config.mjs now has 2-minute timeout
echo.
echo Starting with fresh cache...
echo.

REM Start services
start "PALAYAN API" cmd /k "python run_api.py"
timeout /t 3 /nobreak >nul
start "PALAYAN Frontend" cmd /k "npm run dev"

echo.
echo =====================================
echo   Services Started
echo =====================================
echo.
echo If timeout error STILL happens:
echo.
echo 1. The file is being processed (just wait 2 minutes)
echo 2. Close any heavy applications (IDE, browser tabs)
echo 3. Check Task Manager - high CPU/disk usage?
echo 4. Try restarting your computer (clears all caches)
echo.
echo Frontend should be at: http://localhost:4321
echo.
pause
