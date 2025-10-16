# Philippines Weather Data Collection System for PALAYAN

## Overview

The Philippines Weather Data Collection System is a comprehensive solution designed to provide accurate, real-time, and historical weather data for the PALAYAN agricultural platform. This system integrates multiple data sources to ensure reliable weather information for agricultural decision-making across the Philippines.

## Architecture

### 1. Weather Data Collector (Standalone Service)
- **Location**: `/weather-collector/` directory
- **Purpose**: Dedicated service for collecting weather data from multiple sources
- **Data Sources**:
  - NASA POWER API (Historical satellite data)
  - OpenWeatherMap API (Real-time weather)
  - Extensible for additional sources

### 2. PALAYAN Integration Module
- **Location**: `/src/scripts/enhanced_weather.py`
- **Purpose**: Seamless integration with the main PALAYAN platform
- **Features**: Fallback mechanisms, data formatting, ML integration

## Data Sources

### NASA POWER API
- **Type**: Historical satellite-based meteorological data
- **Coverage**: Global, including Philippines
- **Parameters**: Temperature, humidity, precipitation, wind, solar radiation
- **Frequency**: Daily data with 40+ years of historical records
- **Cost**: Free, no API key required
- **Accuracy**: Research-grade, validated data

### OpenWeatherMap API
- **Type**: Real-time weather observations
- **Coverage**: Global weather stations
- **Parameters**: Current temperature, humidity, wind, pressure
- **Frequency**: Real-time updates
- **Cost**: Free tier available (requires API key)
- **Accuracy**: Good for current conditions

### Philippine Weather Stations
- **Coverage**: 15 strategic locations across all Philippine regions
- **Locations**:
  - **Luzon**: Manila, Los Baños, Baguio, Laoag, Tuguegarao, San Fernando, Cabanatuan
  - **Visayas**: Cebu, Iloilo, Tacloban, Legazpi
  - **Mindanao**: Davao, Cagayan de Oro, Zamboanga, Butuan

## System Components

### 1. Weather Collector Service (`weather-collector/app.py`)
```python
# Main components:
- WeatherCollector: Data collection engine
- DatabaseManager: SQLite database management
- Flask API: RESTful web service
- Scheduler: Automated collection (every 6 hours)
```

### 2. Web Dashboard (`weather-collector/templates/dashboard.html`)
- Real-time weather monitoring
- Interactive Philippines map
- Data visualization charts
- Collection status and controls
- Statistics and analytics

### 3. Integration Module (`src/scripts/enhanced_weather.py`)
- Seamless PALAYAN integration
- Multiple data source fallbacks
- ML model data formatting
- Simulation data preparation

### 4. Database Schema
```sql
-- weather_data table
CREATE TABLE weather_data (
    id INTEGER PRIMARY KEY,
    location TEXT NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    timestamp DATETIME NOT NULL,
    temperature REAL,
    humidity REAL,
    precipitation REAL,
    wind_speed REAL,
    wind_direction REAL,
    pressure REAL,
    solar_radiation REAL,
    data_source TEXT NOT NULL,
    region TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Installation and Setup

### 1. Weather Collector Setup
```bash
# Navigate to weather collector directory
cd weather-collector

# Run the setup script
start_weather_collector.bat

# Manual setup (alternative)
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
# Edit .env with your API keys
python app.py
```

### 2. Configuration
```env
# .env file configuration
OPENWEATHER_API_KEY=your_openweather_api_key
DATABASE_PATH=weather_data.db
FLASK_ENV=development
COLLECTION_INTERVAL_HOURS=6
```

### 3. PALAYAN Integration
```python
# In PALAYAN scripts
from src.scripts.enhanced_weather import (
    get_current_weather_for_palayan,
    get_historical_weather_for_palayan,
    get_weather_for_simulation,
    get_weather_for_ml
)

# Get current weather
current_weather = get_current_weather_for_palayan()

# Get historical data for ML
historical_data = get_weather_for_ml()
```

## API Endpoints

### Weather Data Endpoints
- `GET /api/weather/current/<location>` - Current weather for location
- `GET /api/weather/historical/<location>?days=30` - Historical weather data
- `GET /api/weather/all` - All locations current weather
- `GET /api/weather/regions` - Weather grouped by region

### Collection Control
- `GET /api/collect/manual` - Trigger manual collection
- `GET /api/status` - Service status and statistics

### Dashboard
- `GET /` - Web dashboard interface

## Features

### 1. Automated Data Collection
- Scheduled collection every 6 hours
- Retry logic with exponential backoff
- Error handling and logging
- Rate limiting for API calls

### 2. Data Quality Assurance
- Data validation and cleaning
- Missing value handling
- Outlier detection
- Source verification

### 3. Scalability
- Modular architecture
- Easy addition of new data sources
- Extensible location management
- Cloud deployment ready

### 4. Integration Ready
- RESTful API for easy integration
- Formatted data for ML models
- Simulation-ready data formats
- PALAYAN platform compatibility

## Usage Examples

### Basic Weather Data Retrieval
```python
import requests

# Get current weather for Los Baños
response = requests.get('http://localhost:5001/api/weather/current/Los Baños')
weather = response.json()

print(f"Temperature: {weather['temperature']}°C")
print(f"Humidity: {weather['humidity']}%")
print(f"Precipitation: {weather['precipitation']}mm")
```

### Historical Data for ML Training
```python
from src.scripts.enhanced_weather import get_weather_for_ml
import pandas as pd

# Get weather data for machine learning
weather_data = get_weather_for_ml()
df = pd.DataFrame(weather_data)

# Use in your ML model
X = df[['temperature', 'humidity', 'precipitation', 'wind_speed']]
```

### Simulation Integration
```python
from src.scripts.enhanced_weather import get_weather_for_simulation

# Get weather for simulation
weather = get_weather_for_simulation()

# Use in rice yield simulation
predicted_yield = simulate_rice_yield(
    temperature=weather['temperature'],
    humidity=weather['humidity'],
    precipitation=weather['precipitation']
)
```

## Data Flow

1. **Collection**: Automated collection from NASA POWER and OpenWeatherMap
2. **Storage**: SQLite database with indexed queries
3. **Processing**: Data validation and formatting
4. **API**: RESTful endpoints for data access
5. **Integration**: PALAYAN platform consumption
6. **Visualization**: Web dashboard for monitoring

## Monitoring and Maintenance

### Health Checks
- Database connectivity
- API endpoint availability
- Data freshness validation
- Collection success rates

### Logging
- Collection activities
- API requests and responses
- Error conditions
- Performance metrics

### Maintenance Tasks
- Database cleanup (old records)
- Log rotation
- API key rotation
- Data quality monitoring

## Benefits for PALAYAN Platform

### 1. Improved Accuracy
- Multiple data sources provide redundancy
- Research-grade NASA data for historical analysis
- Real-time data for current conditions

### 2. Comprehensive Coverage
- 15 strategic locations across Philippines
- Regional weather patterns
- Laguna-specific data for rice monitoring

### 3. Enhanced ML Models
- Large historical dataset for training
- Consistent data formats
- Quality-assured data inputs

### 4. Reliable Service
- Automated collection with fallbacks
- Error handling and retry logic
- Service monitoring and alerting

## Future Enhancements

### 1. Additional Data Sources
- Philippine Atmospheric, Geophysical and Astronomical Services Administration (PAGASA)
- NOAA Global Summary of the Month (GSOM)
- European Centre for Medium-Range Weather Forecasts (ECMWF)

### 2. Enhanced Analytics
- Weather pattern analysis
- Climate trend identification
- Extreme weather prediction

### 3. Mobile Integration
- Mobile app for field weather monitoring
- Push notifications for weather alerts
- Offline data synchronization

### 4. Cloud Deployment
- Azure deployment for scalability
- Geographic distribution
- Real-time processing pipelines

## Conclusion

The Philippines Weather Data Collection System provides a robust, scalable, and reliable solution for weather data needs in the PALAYAN agricultural platform. By integrating multiple data sources and providing comprehensive coverage across the Philippines, this system ensures that agricultural decisions are based on accurate, timely weather information.

The system's modular architecture allows for easy extension and integration with additional data sources, while its automated collection and monitoring capabilities ensure continuous availability of weather data for agricultural intelligence applications.
