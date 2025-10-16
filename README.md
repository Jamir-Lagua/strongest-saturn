# PALAYAN: Predictive Analysis and Learning AI for Agricultural Yield and Natural Disaster Risk Assessment

## Project Overview
PALAYAN is an AI-powered system designed to predict rice yield and assess disaster risks in farming areas, specifically in Laguna, Philippines. By utilizing Monte Carlo Simulation and Random Forest Regression, the system analyzes historical data to provide insights for farmers, agricultural experts, and policymakers.

## Key Features
- **🌾 Rice Yield Prediction**: ML-based predictions using weather and environmental data
- **🌪️ Typhoon Damage Simulation**: Interactive mapping and damage assessment
- **📊 Real-time Weather Integration**: Live weather data for accurate forecasting  
- **🗺️ NDVI Mapping**: Satellite imagery analysis for crop health monitoring
- **📱 Modern Web Interface**: Responsive Astro.js frontend with dark theme support

## Project Structure
```
strong-saturn/
├── src/                          # Frontend source code
│   ├── components/               # Astro components
│   ├── pages/                    # Application pages
│   ├── scripts/                  # JavaScript/TypeScript files
│   └── styles/                   # CSS stylesheets
├── api/                          # Python Flask API
├── data/                         # Dataset files
│   ├── external/                 # External data sources
│   └── processed/                # Processed datasets
├── models/                       # Trained ML models
├── docs/                         # Documentation
├── test-files/                   # Test and demo files
├── exports/                      # Generated exports
└── backup/                       # Backup files
```

## Quick Start

### Prerequisites
- Node.js 18+ 
- Python 3.8+
- Git

### Installation
1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd strong-saturn
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install Python dependencies**
   ```bash
   pip install -r api/requirements.txt
   ```

4. **Start the development environment**
   ```bash
   # Option 1: Use the batch file (Windows)
   start_palayan.bat
   
   # Option 2: Manual start
   # Terminal 1 - Frontend
   npm run dev
   
   # Terminal 2 - API Server  
   python run_api.py
   ```

5. **Access the application**
   - Frontend: http://localhost:4321
   - API: http://localhost:5000

## Features

### 🌾 Agricultural Prediction System
- **Weather-based Modeling**: Integration with PAGASA climate data
- **Monte Carlo Simulation**: Risk assessment and yield forecasting
- **Farm Location Analysis**: Laguna-specific agricultural insights

### 🌪️ Disaster Risk Assessment  
- **Interactive Typhoon Simulator**: Draw storm paths and assess damage
- **Multi-factor Analysis**: Wind speed, rainfall, storm surge effects
- **Recovery Time Estimation**: Crop resilience and adaptation suggestions

### 🗺️ Geospatial Analysis
- **NDVI Mapping**: Vegetation health monitoring
- **Rice Farm Visualization**: Interactive maps of agricultural areas
- **Real-time Data Integration**: Live weather and satellite data

### 📊 Data Visualization
- **Production Analytics**: National rice supply trends
- **Interactive Charts**: Historical data analysis
- **Risk Indicators**: Color-coded threat assessments

## Technology Stack
- **Frontend**: Astro.js, Bootstrap 5, Leaflet.js
- **Backend**: Python Flask, scikit-learn
- **Database**: CSV/JSON data files
- **Mapping**: Leaflet, OpenStreetMap
- **Charts**: Chart.js
- **Styling**: Bootstrap + Custom CSS with dark theme

## API Endpoints
- `GET /test` - API health check
- `POST /predict` - Crop loss prediction
- `POST /api/typhoon-simulations` - Typhoon simulation management

## Documentation
- [API Integration Guide](docs/API_INTEGRATION.md)
- [Weather System Documentation](docs/PHILIPPINES_WEATHER_SYSTEM.md)
- [Development Recommendations](docs/recomendation.txt)

## Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Data Sources
- **Weather Data**: DOST-PAGASA Climate Data
- **Agricultural Data**: Philippine Statistics Authority (PSA)
- **Satellite Imagery**: NASA MODIS, Sentinel-2
- **Geographic Data**: OpenStreetMap

## License
© 2025 PALAYAN. All rights reserved.

## Contact
For questions and support, please refer to the documentation in the `docs/` folder.