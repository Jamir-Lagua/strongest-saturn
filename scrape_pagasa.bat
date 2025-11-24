@echo off
cls
echo ========================================
echo PALAYAN - PAGASA Web Scraper
echo ========================================
echo.
echo This script will scrape current weather data
echo from PAGASA automated weather stations.
echo.
echo Source: https://bagong.pagasa.dost.gov.ph/automated-weather-station/
echo.
pause

echo.
echo [STEP 1] Installing dependencies...
pip install requests beautifulsoup4 lxml -q

echo.
echo [STEP 2] Scraping PAGASA data...
python scrape_pagasa_data.py 1

if %errorlevel% neq 0 (
    echo.
    echo ========================================
    echo Scraping failed
    echo ========================================
    echo.
    echo Possible reasons:
    echo   - No internet connection
    echo   - PAGASA website structure changed
    echo   - Firewall blocking requests
    echo.
    echo You can manually download data from:
    echo   https://bagong.pagasa.dost.gov.ph/automated-weather-station/
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo Success!
echo ========================================
echo.
echo Data saved to: data/external/pagasa_current_weather.csv
echo.
echo You can now compare this with your predictions.
echo.
pause
