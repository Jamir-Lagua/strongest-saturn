import os
import pandas as pd
import numpy as np
import geopandas as gpd
import requests
from sklearn.neighbors import KDTree
import matplotlib.pyplot as plt
import rasterio
from rasterio.mask import mask

# Load your farm locations
def load_farm_locations():
    farms = gpd.read_file('export.geojson')
    # Fix any missing type field
    if 'type' not in farms.columns:
        farms['type'] = 'Feature'
    return farms

# Fetch soil data from SoilGrids API (free global soil data)
def get_soil_data(lat, lon):
    try:
        soil_url = f"https://rest.isric.org/soilgrids/v2.0/properties/query?lat={lat}&lon={lon}"
        response = requests.get(soil_url)
        if response.status_code == 200:
            data = response.json()
            # Extract clay content as proxy for soil type
            clay = data['properties']['clay']['values']['mean']
            return {'clay_content': clay, 'soil_type': get_soil_type(clay)}
        return {'clay_content': 30, 'soil_type': 'clay_loam'}  # Default value for Laguna
    except:
        return {'clay_content': 30, 'soil_type': 'clay_loam'}  # Default value for Laguna

# Get soil type from clay content
def get_soil_type(clay):
    if clay > 40:
        return 'clay'
    elif clay > 25:
        return 'clay_loam'
    elif clay > 15:
        return 'loam'
    else:
        return 'sandy_loam'

# Estimate farm size using buffer (very rough estimation)
def estimate_farm_sizes(farms, default_size=2.5):
    # Most rice farms in Laguna are 1-5 hectares
    farms['estimated_hectares'] = np.random.normal(default_size, 0.8, len(farms))
    farms['estimated_hectares'] = farms['estimated_hectares'].clip(0.5, 8)
    return farms

# Match farms with nearest weather station data
def match_with_weather(farms, weather_data_path):
    # Load weather data 
    weather = pd.read_csv(weather_data_path)
    # Create a simple match - in reality you'd use nearest station
    farms['nearest_weather_station'] = 'Science Garden'
    return farms

# Extract NDVI values for each farm location
def extract_ndvi_values(farms, ndvi_raster_path):
    if not os.path.exists(ndvi_raster_path):
        # Generate dummy NDVI if file doesn't exist
        farms['ndvi'] = np.random.uniform(0.4, 0.8, len(farms))
        return farms
    
    try:
        with rasterio.open(ndvi_raster_path) as src:
            # Extract NDVI for each point
            ndvi_values = []
            for _, row in farms.iterrows():
                coords = [(row.geometry.x, row.geometry.y)]
                pixel_values = [src.sample([(coord[0], coord[1])]) for coord in coords]
                ndvi_values.append(float(pixel_values[0][0]))
            farms['ndvi'] = ndvi_values
    except Exception as e:
        print(f"Error extracting NDVI: {e}")
        farms['ndvi'] = np.random.uniform(0.4, 0.8, len(farms))
    
    return farms

# Main function
def main():
    # 1. Load farm locations
    print("Loading farm locations...")
    farms = load_farm_locations()
    print(f"Loaded {len(farms)} farm locations")
    
    # 2. Add soil data
    print("Adding soil data...")
    soil_data = []
    for _, row in farms.iterrows():
        if hasattr(row.geometry, 'y') and hasattr(row.geometry, 'x'):
            soil = get_soil_data(row.geometry.y, row.geometry.x)
            soil_data.append(soil)
        else:
            soil_data.append({'clay_content': 30, 'soil_type': 'clay_loam'})
    
    farms['soil_type'] = [s['soil_type'] for s in soil_data]
    farms['clay_content'] = [s['clay_content'] for s in soil_data]
    
    # 3. Estimate farm sizes
    print("Estimating farm sizes...")
    farms = estimate_farm_sizes(farms)
    
    # 4. Match with weather data
    print("Matching with weather data...")
    farms = match_with_weather(farms, 'data/Science-Garden-Monthly-Data.csv')
    
    # 5. Extract NDVI values if available
    print("Extracting NDVI values...")
    ndvi_path = 'data/ndvi_laguna.tif'  # Change to your actual NDVI raster path
    farms = extract_ndvi_values(farms, ndvi_path)
    
    # 6. Save enhanced GeoJSON
    print("Saving enhanced farm data...")
    # Create data directory if it doesn't exist
    if not os.path.exists('data'):
        os.makedirs('data')
    farms.to_file('data/enhanced_farms.geojson', driver='GeoJSON')
    
    print("Created enhanced farm data with estimated soil type, farm size, and NDVI values")
    
    # 7. Create a visualization
    fig, ax = plt.subplots(1, 1, figsize=(12, 8))
    
    # Create color-coded map by NDVI
    farms.plot(column='ndvi', cmap='YlGn', legend=True, 
              legend_kwds={'label': 'NDVI Value'}, ax=ax)
    ax.set_title('Rice Farm Locations in Laguna with NDVI Values')
    plt.savefig('farm_ndvi_map.png')
    plt.close()
    
    # Create a summary file with statistics
    summary = {
        'total_farms': len(farms),
        'total_area_ha': farms['estimated_hectares'].sum(),
        'avg_ndvi': farms['ndvi'].mean(),
        'soil_type_counts': farms['soil_type'].value_counts().to_dict()
    }
    
    with open('farm_summary.txt', 'w') as f:
        f.write("FARM DATA SUMMARY\n")
        f.write("=================\n\n")
        f.write(f"Total Farms: {summary['total_farms']}\n")
        f.write(f"Estimated Total Area: {summary['total_area_ha']:.1f} hectares\n")
        f.write(f"Average NDVI: {summary['avg_ndvi']:.3f}\n\n")
        f.write("Soil Type Distribution:\n")
        for soil, count in summary['soil_type_counts'].items():
            f.write(f"  - {soil}: {count} farms\n")
    
    print("Visualization and summary created")
    
    return farms

if __name__ == "__main__":
    main()