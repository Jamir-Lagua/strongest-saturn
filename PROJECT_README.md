# 🌾 PALAYAN - Rice Field Monitoring & Prediction System

A comprehensive web-based platform for rice field monitoring, risk assessment, and weather prediction in Laguna Province, Philippines.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ (for Astro frontend)
- Python 3.8+ (for ML models and API)
- Modern web browser

### Installation

1. **Install Node.js dependencies**:
   ```powershell
   npm install
   ```

2. **Install Python dependencies**:
   ```powershell
   pip install -r requirements.txt
   ```

3. **Start the application**:
   ```powershell
   .\start_palayan.bat
   ```
   This will start both the Astro dev server (port 4321) and Flask API (port 5000).

## 📁 Project Structure

```
strong-saturn/
├── src/                      # Frontend source code (Astro)
│   ├── components/          # Reusable UI components
│   ├── layouts/             # Page layouts
│   ├── pages/               # Route pages
│   ├── scripts/             # Client-side JavaScript
│   └── styles/              # CSS stylesheets
│
├── api/                     # Flask API backend
│   ├── app.py              # Main API server
│   └── models/             # Deployed production models
│
├── models/                  # Trained ML models (local development)
│   ├── palayan_rf_model.pkl        # Rice yield prediction model
│   ├── ts_model_*.pkl              # Time-series weather models
│   └── future_predictions.json     # Generated predictions
│
├── data/                    # Training datasets
│   ├── Science-Garden-Monthly-Data.csv  # Historical weather (2012-2023)
│   ├── 2E4EVCP0.csv                     # Rice production data
│   ├── processed_rice_data.csv          # Processed training data
│   └── external/                        # External data sources
│
├── docs/                    # Comprehensive documentation
│   ├── QUICK_START_GUIDE.md
│   ├── TIME_SERIES_TRAINING_GUIDE.md
│   ├── API_INTEGRATION.md
│   └── ...
│
├── public/                  # Static assets
│   ├── images/             # Icons, logos
│   ├── laguna_*.html       # Map integration pages
│   └── ...
│
├── analysis/                # Model evaluation scripts
│   ├── evaluate_model.py
│   └── hyperparameter_search.py
│
├── *.bat                    # Windows batch scripts for quick tasks
├── package.json            # Node.js dependencies
├── requirements.txt        # Python dependencies
└── astro.config.mjs        # Astro configuration
```

## 🎯 Key Features

### 1. **Rice Yield Risk Prediction**
- Monte Carlo simulation (10,000 iterations)
- Random Forest ML model
- Real-time risk assessment
- Interactive typhoon simulator

### 2. **Time-Series Weather Forecasting**
- 12-36 month predictions
- 6 weather variables (rainfall, temperature, humidity, wind)
- Confidence scoring (HIGH/MODERATE/TREND)
- Historical data viewer (2012-2023)

### 3. **Geographic Integration**
- Laguna province farmland mapping
- NDVI (vegetation health) visualization
- Real-time weather integration
- Municipal-level data

### 4. **Model Training Interface**
- Web-based training controls
- Real-time training logs
- Model deployment management
- Dataset upload and management

## 🛠️ Available Scripts

### Frontend (Astro)
```powershell
npm run dev          # Start development server (port 4321)
npm run build        # Build for production
npm run preview      # Preview production build
```

### Backend (Flask API)
```powershell
python api/app.py    # Start API server (port 5000)
```

### Training Scripts
```powershell
# Rice Yield Model
python train_model.py

# Time-Series Weather Model
.\train_timeseries.bat              # 12 months
.\train_timeseries_3years.bat       # 36 months
.\train_timeseries_custom.bat       # Custom months
python train_timeseries_model.py 24 # 24 months via CLI
```

### Data Scripts
```powershell
.\scrape_pagasa.bat              # Fetch PAGASA weather data
.\validate_predictions.bat       # Validate predictions vs actual
python preprocess_data.py        # Preprocess training data
```

### Utility Scripts
```powershell
.\start_palayan.bat             # Start both frontend and API
.\clean_start.bat               # Clean build and restart
.\cleanup_project.bat           # Archive redundant files
```

## 📊 Machine Learning Models

### Rice Yield Prediction Model
- **Algorithm**: Random Forest Regressor
- **Features**: Weather, soil, elevation, NDVI, seasonal factors
- **Validation**: R² ~0.85 on test set
- **Location**: `models/palayan_rf_model.pkl`

### Time-Series Weather Models
- **Algorithm**: Random Forest Regressor (per variable)
- **Training Data**: 2012-2021 (10 years)
- **Validation**: 2022 test set
- **Targets**: RAINFALL, TMEAN, TMAX, TMIN, RH, WIND_SPEED
- **Features**: Lagged (LAG1) + Seasonal (SIN/COS) + Rolling averages
- **Performance**:
  - Rainfall: R² 0.823
  - Temperature: R² 0.760
  - Humidity: R² 0.804
  - Wind Speed: R² 0.378

## 🌐 API Endpoints

### Prediction Endpoints
- `POST /predict` - Rice yield risk prediction
- `GET /predict/future` - Get future weather predictions
- `GET /historical/<year>` - Get historical data for year

### Training Endpoints
- `POST /api/train-timeseries` - Train time-series models
- `POST /api/generate-predictions` - Generate predictions from trained models

### Management Endpoints
- `GET /test` - API health check
- `POST /api/deploy-model` - Deploy trained model to production
- `GET /api/deploy-model` - Get model deployment info

## 📖 Documentation

Comprehensive documentation available in `docs/`:

- **Getting Started**
  - [Quick Start Guide](docs/QUICK_START_GUIDE.md)
  - [Setup Instructions](SETUP_INSTRUCTIONS.md)
  - [Startup Scripts Guide](STARTUP_SCRIPTS_GUIDE.md)

- **Feature Guides**
  - [Time-Series Training Guide](docs/TIME_SERIES_TRAINING_GUIDE.md)
  - [API Integration Guide](docs/API_INTEGRATION.md)
  - [Farmland Integration Guide](docs/FARMLAND_INTEGRATION_GUIDE.md)
  - [Model Evaluation](docs/MODEL_EVALUATION.md)

- **Technical Documentation**
  - [Tech Stack](TECHSTACK.md)
  - [Philippines Weather System](docs/PHILIPPINES_WEATHER_SYSTEM.md)
  - [Palayan Calculation Documentation](docs/PALAYAN_CALCULATION_DOCUMENTATION.md)

## 🔧 Configuration

### Astro Configuration (`astro.config.mjs`)
- Port: 4321
- Output: Static site generation
- Integrations: Tailwind CSS, PostCSS

### API Configuration (`api/app.py`)
- Port: 5000
- CORS: Enabled for all origins
- Debug mode: Enabled in development

## 🧪 Testing

### Manual Testing
1. Start the application: `.\start_palayan.bat`
2. Navigate to http://localhost:4321
3. Test features:
   - Monte Carlo simulation
   - Weather predictions
   - Map integrations
   - Training interface

### Model Evaluation
```powershell
cd analysis
python evaluate_model.py
```

## 📦 Dependencies

### Frontend (Node.js)
- Astro 4.x
- Bootstrap 5.3
- Chart.js 4.x
- Leaflet (mapping)
- TypeScript

### Backend (Python)
- Flask (API server)
- scikit-learn (ML models)
- pandas (data processing)
- numpy (numerical computing)
- joblib (model serialization)

## 🐛 Troubleshooting

### Port Already in Use
```powershell
# Kill process on port 4321 or 5000
netstat -ano | findstr :4321
taskkill /PID <PID> /F
```

### API Connection Issues
- Ensure Flask API is running on port 5000
- Check firewall settings
- Verify CORS is enabled

### Model Not Found
- Train models first: `python train_model.py`
- Check `models/` directory for .pkl files
- Ensure paths are correct in API code

### Build Errors
```powershell
# Clean rebuild
.\clean_start.bat
```

## 📝 Development Workflow

1. **Feature Development**:
   ```powershell
   npm run dev  # Start dev server with hot reload
   ```

2. **API Development**:
   ```powershell
   python api/app.py  # Flask auto-reloads on changes
   ```

3. **Model Training**:
   - Use web interface at `/training`
   - Or use CLI scripts for automation

4. **Testing**:
   - Manual testing in browser
   - Model evaluation via scripts

5. **Deployment**:
   ```powershell
   npm run build    # Build production frontend
   # Deploy models via training interface
   ```

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## 📄 License

[Your License Here]

## 👥 Team

PALAYAN Development Team

---

**Last Updated**: November 24, 2025  
**Version**: 2.0  
**Status**: Production Ready ✅
