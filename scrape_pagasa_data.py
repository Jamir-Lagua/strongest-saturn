"""
PAGASA Weather Data Scraper & Validation
Scrapes actual weather data from PAGASA and compares with our predictions
"""

import requests
from bs4 import BeautifulSoup
import pandas as pd
import json
import os
from datetime import datetime

def scrape_pagasa_aws():
    """
    Scrape automated weather station data from PAGASA
    URL: https://bagong.pagasa.dost.gov.ph/automated-weather-station/
    """
    print("=" * 60)
    print("PAGASA Weather Data Scraper")
    print("=" * 60)
    
    url = "https://bagong.pagasa.dost.gov.ph/automated-weather-station/"
    
    try:
        print(f"\n[1/3] Fetching data from PAGASA...")
        print(f"   URL: {url}")
        
        # Add headers to mimic a browser
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
        
        response = requests.get(url, headers=headers, timeout=30)
        response.raise_for_status()
        
        print(f"   Status: {response.status_code} OK")
        
        # Parse HTML
        print("\n[2/3] Parsing weather station data...")
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Find the weather data table
        table = soup.find('table')
        
        if not table:
            print("   ⚠️ Warning: Could not find weather data table")
            return None
        
        # Extract table data
        rows = table.find_all('tr')
        data = []
        headers_found = []
        
        for i, row in enumerate(rows):
            cells = row.find_all(['th', 'td'])
            row_data = [cell.get_text(strip=True) for cell in cells]
            
            if i == 0:  # Header row
                headers_found = row_data
                print(f"   Found columns: {', '.join(headers_found)}")
            else:
                if row_data and len(row_data) > 0:
                    data.append(row_data)
        
        print(f"   Extracted {len(data)} weather stations")
        
        # Convert to DataFrame
        df = pd.DataFrame(data, columns=headers_found if headers_found else None)
        
        # Save raw data
        print("\n[3/3] Saving data...")
        os.makedirs('data/external', exist_ok=True)
        
        csv_path = 'data/external/pagasa_current_weather.csv'
        df.to_csv(csv_path, index=False)
        print(f"   Saved: {csv_path}")
        
        # Display sample
        print("\n" + "=" * 60)
        print("Sample Weather Stations:")
        print("=" * 60)
        print(df.head(10).to_string(index=False))
        
        return df
        
    except requests.RequestException as e:
        print(f"\n❌ Error fetching data: {e}")
        return None
    except Exception as e:
        print(f"\n❌ Error: {e}")
        return None


def scrape_pagasa_climate_data():
    """
    Alternative: Scrape climatological normals from PAGASA
    URL: https://www.pagasa.dost.gov.ph/climate/climatological-normals
    """
    print("\n" + "=" * 60)
    print("PAGASA Climate Normals Scraper")
    print("=" * 60)
    
    url = "https://www.pagasa.dost.gov.ph/climate/climatological-normals"
    
    try:
        print(f"\n[1/2] Fetching climate normals...")
        print(f"   URL: {url}")
        
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
        
        response = requests.get(url, headers=headers, timeout=30)
        response.raise_for_status()
        
        print(f"   Status: {response.status_code} OK")
        
        # Parse HTML
        print("\n[2/2] Parsing climate data...")
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Find tables
        tables = soup.find_all('table')
        print(f"   Found {len(tables)} tables")
        
        all_data = []
        for i, table in enumerate(tables):
            print(f"\n   Processing Table {i+1}...")
            rows = table.find_all('tr')
            
            for row in rows:
                cells = row.find_all(['th', 'td'])
                row_data = [cell.get_text(strip=True) for cell in cells]
                if row_data:
                    all_data.append(row_data)
        
        # Save
        if all_data:
            csv_path = 'data/external/pagasa_climate_normals.csv'
            df = pd.DataFrame(all_data)
            df.to_csv(csv_path, index=False, header=False)
            print(f"\n   Saved: {csv_path}")
            return df
        
        return None
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        return None


def validate_predictions_vs_actual():
    """
    Compare our model predictions with actual PAGASA data for 2023-2025
    """
    print("\n" + "=" * 60)
    print("Prediction Validation Analysis")
    print("=" * 60)
    
    # Load our predictions
    predictions_path = 'models/future_predictions.json'
    
    if not os.path.exists(predictions_path):
        print(f"\n❌ Predictions file not found: {predictions_path}")
        print("   Please train the model first with: train_timeseries_3years.bat")
        return
    
    with open(predictions_path, 'r') as f:
        predictions = json.load(f)
    
    pred_df = pd.DataFrame(predictions)
    
    print(f"\n[1/3] Loaded predictions:")
    print(f"   Total months: {len(pred_df)}")
    print(f"   Date range: {pred_df['YEAR'].min()}/{pred_df['MONTH'].min()} to {pred_df['YEAR'].max()}/{pred_df['MONTH'].max()}")
    
    # Load actual data (from our CSV)
    actual_path = 'data/Science-Garden-Monthly-Data.csv'
    actual_df = pd.read_csv(actual_path)
    
    # Filter for 2023-2025
    actual_2023_2025 = actual_df[actual_df['YEAR'].isin([2023, 2024, 2025])].copy()
    
    print(f"\n[2/3] Loaded actual data:")
    print(f"   Total months available: {len(actual_2023_2025)}")
    print(f"   Years: {sorted(actual_2023_2025['YEAR'].unique())}")
    
    if len(actual_2023_2025) == 0:
        print("\n⚠️ No actual data for 2023-2025 available yet in CSV")
        print("   This is expected - you can update the CSV with real data as it becomes available")
        return
    
    # Merge predictions with actual
    print(f"\n[3/3] Comparing predictions vs actual...")
    
    comparison = pred_df.merge(
        actual_2023_2025[['YEAR', 'MONTH', 'RAINFALL', 'TMEAN', 'TMAX', 'TMIN', 'RH', 'WIND_SPEED']],
        on=['YEAR', 'MONTH'],
        how='inner',
        suffixes=('_pred', '_actual')
    )
    
    if len(comparison) == 0:
        print("   No overlapping dates found between predictions and actual data")
        return
    
    print(f"   Overlapping months: {len(comparison)}")
    
    # Calculate errors
    metrics = {}
    for param in ['RAINFALL', 'TMEAN', 'RH']:
        pred_col = f'{param}_pred'
        actual_col = f'{param}_actual'
        
        if pred_col in comparison.columns and actual_col in comparison.columns:
            mae = (comparison[pred_col] - comparison[actual_col]).abs().mean()
            rmse = ((comparison[pred_col] - comparison[actual_col]) ** 2).mean() ** 0.5
            
            metrics[param] = {
                'MAE': mae,
                'RMSE': rmse
            }
    
    # Display results
    print("\n" + "=" * 60)
    print("VALIDATION RESULTS (Predictions vs Actual)")
    print("=" * 60)
    
    for param, metric in metrics.items():
        print(f"\n{param}:")
        print(f"   MAE:  {metric['MAE']:.2f}")
        print(f"   RMSE: {metric['RMSE']:.2f}")
    
    # Show detailed comparison
    print("\n" + "=" * 60)
    print("Detailed Comparison:")
    print("=" * 60)
    print(comparison[['YEAR', 'MONTH', 
                      'RAINFALL_pred', 'RAINFALL_actual',
                      'TMEAN_pred', 'TMEAN_actual']].to_string(index=False))
    
    # Save comparison
    comparison_path = 'data/external/prediction_validation.csv'
    comparison.to_csv(comparison_path, index=False)
    print(f"\n✅ Saved comparison: {comparison_path}")
    
    return comparison


def fetch_pagasa_api_data():
    """
    Try to fetch data from PAGASA public files (if available)
    """
    print("\n" + "=" * 60)
    print("PAGASA Public Data API Check")
    print("=" * 60)
    
    # PAGASA public files base URL
    base_url = "https://pubfiles.pagasa.dost.gov.ph"
    
    # Try common endpoints
    endpoints = [
        "/climps/climateforum/outlook.pdf",  # Climate outlook
        "/pagasaweb/files/climate/Monthly_Climate.pdf",  # Monthly climate
    ]
    
    print("\nChecking for available data sources...")
    
    for endpoint in endpoints:
        url = base_url + endpoint
        try:
            response = requests.head(url, timeout=10)
            if response.status_code == 200:
                print(f"   ✅ Available: {url}")
            else:
                print(f"   ❌ Not accessible: {url} ({response.status_code})")
        except Exception as e:
            print(f"   ❌ Error: {url}")
    
    print("\n💡 Note: PAGASA data may require manual download or API key")
    print("   Visit: https://www.pagasa.dost.gov.ph/climate/climate-data")


if __name__ == '__main__':
    import sys
    
    print("\n" + "=" * 60)
    print("PALAYAN - PAGASA Data Integration Tool")
    print("=" * 60)
    print("\nOptions:")
    print("  1. Scrape current weather stations")
    print("  2. Scrape climate normals")
    print("  3. Validate predictions vs actual data")
    print("  4. Check PAGASA API endpoints")
    print("  5. Run all")
    
    if len(sys.argv) > 1:
        choice = sys.argv[1]
    else:
        choice = input("\nEnter choice (1-5): ").strip()
    
    if choice == '1':
        scrape_pagasa_aws()
    elif choice == '2':
        scrape_pagasa_climate_data()
    elif choice == '3':
        validate_predictions_vs_actual()
    elif choice == '4':
        fetch_pagasa_api_data()
    elif choice == '5':
        scrape_pagasa_aws()
        scrape_pagasa_climate_data()
        validate_predictions_vs_actual()
        fetch_pagasa_api_data()
    else:
        print("\nRunning validation only...")
        validate_predictions_vs_actual()
    
    print("\n" + "=" * 60)
    print("Complete!")
    print("=" * 60)
