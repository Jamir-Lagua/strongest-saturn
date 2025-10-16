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
- **Node.js 18+** - [Download from nodejs.org](https://nodejs.org)
- **Python 3.8+** - [Download from python.org](https://python.org)
- **Git** - For cloning the repository

### First-Time Setup (Windows)
1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd strong-saturn
   ```

2. **Run the setup script** (Recommended for Windows)
   ```bash
   setup_palayan.bat
   ```
   This will automatically:
   - Verify Python and Node.js installations
   - Install all Node.js dependencies (`npm install`)
   - Install Python packages (`pandas`, `numpy`, `scikit-learn`, etc.)
   - Generate Astro configuration files
   - Set up the development environment

3. **Start the system**
   ```bash
   start_palayan.bat
   ```

### Manual Setup (All Platforms)
1. **Install frontend dependencies**
   ```bash
   npm install
   ```

2. **Install Python dependencies**
   ```bash
   # Core ML packages
   pip install pandas numpy scikit-learn matplotlib seaborn joblib
   
   # API requirements (if using Flask API)
   pip install flask flask-cors
   ```

3. **Generate Astro configuration** (Important!)
   ```bash
   npm run dev
   # Let it run for a few seconds to generate .astro/ files, then stop (Ctrl+C)
   ```

4. **Start the development environment**
   ```bash
   # Option 1: Use the batch file (Windows)
   start_palayan.bat
   
   # Option 2: Manual start
   # Terminal 1 - Frontend
   npm run dev
   
   # Terminal 2 - API Server (if needed)
   python run_api.py
   ```

5. **Access the application**
   - **Frontend**: http://localhost:4321 (or check terminal for actual port)
   - **Model Evaluation Dashboard**: http://localhost:4321/model-evaluation
   - **API**: http://localhost:5000 (if running Flask API)

### Important Notes
- **Astro Configuration**: The `.astro/` directory contains generated types and is now included in the repository for immediate functionality
- **Environment Variables**: `.env` files are included since this is a private repository
- **First Run**: The setup script will handle dependency installation automatically
- **Port Conflicts**: If port 4321 is busy, Astro will automatically use the next available port

## New Features

### 🧠 **Model Evaluation Dashboard**
- **Automated Evaluation**: One-click model performance assessment
- **Real-time Metrics**: RMSE, R², MAE, and accuracy scores
- **Interactive Charts**: Predictions vs actual, residuals analysis
- **Feature Importance**: Visualize which factors matter most
- **Historical Tracking**: Performance trends over time

### 🔧 **Automatic Setup**
- **Smart Dependencies**: Automatic installation of required packages
- **Configuration Generation**: Auto-setup of Astro and development environment
- **Windows Compatibility**: Native batch scripts for easy startup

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
- `POST /api/run-evaluation` - **NEW**: Automated model evaluation
- `GET /api/model-metrics` - **NEW**: Current model performance metrics
- `GET /api/feature-importance` - **NEW**: Feature importance data
- `GET /api/residuals-data` - **NEW**: Model residuals for analysis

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