import os
import sys
import pandas as pd
import numpy as np
import argparse

def log_message(message):
    """Print log message"""
    print(message, flush=True)

def main():
    # Parse command line arguments
    parser = argparse.ArgumentParser(description='Preprocess PALAYAN data')
    parser.add_argument('--elevation', type=float, default=42.0, help='Default elevation in meters')
    
    args = parser.parse_args()
    default_elevation = args.elevation
    
    log_message("Starting data preprocessing...")
    
    # Define paths
    data_dir = os.path.join(os.path.dirname(__file__), 'data')
    weather_file = os.path.join(data_dir, 'Science-Garden-Monthly-Data.csv')
    production_file = os.path.join(data_dir, '2E4EVCP0.csv')
    elevation_file = os.path.join(data_dir, 'elevation-data.csv')
    output_file = os.path.join(data_dir, 'processed_rice_data.csv')
    
    # Create data directory if it doesn't exist
    os.makedirs(data_dir, exist_ok=True)
    
    # If the directory doesn't exist but the original files are in the root,
    # copy them to the data directory
    if not os.path.exists(weather_file) and os.path.exists('Science-Garden-Monthly-Data.csv'):
        weather_file = 'Science-Garden-Monthly-Data.csv'
        
    if not os.path.exists(production_file) and os.path.exists('2E4EVCP0.csv'):
        production_file = '2E4EVCP0.csv'
    
    # Check if input files exist
    if not os.path.exists(weather_file):
        log_message(f"Error: Weather data file not found at {weather_file}")
        return False
        
    if not os.path.exists(production_file):
        log_message(f"Error: Production data file not found at {production_file}")
        return False
    
    # Load weather data
    log_message("Loading weather data...")
    try:
        weather_df = pd.read_csv(weather_file)
        log_message(f"Loaded {len(weather_df)} weather records")
    except Exception as e:
        log_message(f"Error loading weather data: {str(e)}")
        return False
    
    # Load production data (which is semicolon-separated)
    log_message("Loading rice production data...")
    try:
        # Skip first row which is just a title
        production_df = pd.read_csv(production_file, sep=';', skiprows=1)
        log_message(f"Loaded rice production data with {len(production_df)} rows")
    except Exception as e:
        log_message(f"Error loading production data: {str(e)}")
        return False
    
    # Load elevation data if it exists, otherwise use default
    elevation = default_elevation
    if os.path.exists(elevation_file):
        try:
            elevation_df = pd.read_csv(elevation_file)
            # Assuming elevation file has columns 'Location' and 'Elevation'
            laguna_elevation = elevation_df[elevation_df['Location'] == 'Laguna']['Elevation'].values[0]
            elevation = laguna_elevation if not pd.isna(laguna_elevation) else default_elevation
            log_message(f"Using elevation: {elevation} meters from elevation data file")
        except Exception as e:
            log_message(f"Error loading elevation data, using default: {str(e)}")
    else:
        log_message(f"Elevation data file not found, using default: {elevation} meters")
    
    # Process weather data
    log_message("Processing weather data...")
    # Add derived features
    weather_df['TEMP_RANGE'] = weather_df['TMAX'] - weather_df['TMIN']
    weather_df['HEAT_STRESS'] = (weather_df['TMAX'] > 35).astype(int)
    weather_df['DROUGHT_COND'] = ((weather_df['RAINFALL'] < 100) & (weather_df['TMAX'] > 33)).astype(int)
    
    # Add season column (1=wet: Jun-Nov, 0=dry: Dec-May)
    weather_df['SEASON'] = weather_df['MONTH'].apply(lambda m: 1 if 6 <= m <= 11 else 0)
    
    # Add station and elevation column
    weather_df['Station'] = 'Science Garden'
    weather_df['elevation'] = elevation
    
    # Extract rice production for Laguna from the production data
    log_message("Extracting Laguna rice production data...")
    try:
        # Extract only the Palay (not Irrigated or Rainfed) for Laguna
        laguna_production = production_df[production_df['Ecosystem/Croptype'] == 'Palay']
        laguna_production = laguna_production[laguna_production['Geolocation'] == '....Laguna']
        
        # The data is in a wide format with columns for years and quarters
        # We need to reshape it to match our weather data which is in monthly format
        
        # Create a mapping from year-quarter to rice yield
        quarterly_yield = {}
        
        # Extract years from column names
        year_columns = [col for col in laguna_production.columns if 
                          (col.startswith('19') or col.startswith('20')) and 'Quarter' in col]
        
        # For each year column that represents a quarter
        for col in year_columns:
            parts = col.split()
            if len(parts) >= 2 and parts[1] == 'Quarter':
                year = int(parts[0])
                quarter = int(parts[2])
                
                # Map quarter to months
                if quarter == 1:
                    months = [1, 2, 3]
                elif quarter == 2:
                    months = [4, 5, 6]
                elif quarter == 3:
                    months = [7, 8, 9]
                else:  # quarter == 4
                    months = [10, 11, 12]
                
                # Get the yield value
                if not laguna_production.empty and col in laguna_production.columns:
                    yield_value = laguna_production[col].values[0]
                    
                    # Assign to each month in the quarter
                    for month in months:
                        quarterly_yield[(year, month)] = yield_value
        
        log_message(f"Extracted quarterly rice yield data for {len(quarterly_yield)} year-month combinations")
    except Exception as e:
        log_message(f"Error processing production data: {str(e)}")
        return False
    
    # Join rice yield data with weather data
    log_message("Joining weather and rice production data...")
    try:
        # Create a Rice_Yield column in weather_df
        weather_df['Rice_Yield'] = weather_df.apply(
            lambda row: quarterly_yield.get((row['YEAR'], row['MONTH']), np.nan), 
            axis=1
        )
        
        # Drop rows with missing Rice_Yield
        weather_df = weather_df.dropna(subset=['Rice_Yield'])
        log_message(f"Final dataset has {len(weather_df)} rows after joining")
    except Exception as e:
        log_message(f"Error joining data: {str(e)}")
        return False
    
    # Save the processed data
    log_message(f"Saving processed data to {output_file}...")
    try:
        # Create the data directory if it doesn't exist
        os.makedirs(os.path.dirname(output_file), exist_ok=True)
        
        weather_df.to_csv(output_file, index=False)
        log_message("Data preprocessing completed successfully!")
        return True
    except Exception as e:
        log_message(f"Error saving processed data: {str(e)}")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)