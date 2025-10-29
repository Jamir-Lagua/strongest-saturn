# 🏗️ PALAYAN Project - Complete Tech Stack & Architecture

## Project Overview

**PALAYAN** is an advanced agricultural intelligence platform that combines **machine learning rice yield prediction** with **real-time typhoon simulation and damage assessment** for Philippine farms. It integrates meteorological data, geospatial analysis, and predictive modeling to help farmers and agricultural planners make data-driven decisions.

---

## 📋 Table of Contents

1. [Frontend Stack](#frontend-stack)
2. [Backend Stack](#backend-stack)
3. [ML & Data Stack](#ml--data-stack)
4. [Core Features & Modules](#core-features--modules)
5. [Architecture Overview](#architecture-overview)
6. [Project Structure](#project-structure)
7. [Technology Integration](#technology-integration)

---

## 🎨 Frontend Stack

### Framework & Build Tools
- **Astro 5.5.4** - Static site generation framework with SSR support
- **TypeScript** - Strongly-typed JavaScript for type safety
- **Tailwind CSS 4.0.17** - Utility-first CSS framework
- **Bootstrap 5.3.3** - Responsive UI component framework
- **PostCSS 8.4.14** - CSS transformation processor

### Mapping & Geospatial
- **Leaflet.js 1.9.4** - Interactive web mapping library
- **Leaflet Heatmap** - Heatmap visualization layer
- **GeoJSON** - Geographic data format support

### Visualization & Charts
- **Chart.js** - Responsive JavaScript charting library
- **Matplotlib (Python)** - Statistical plotting for model evaluation
- **Seaborn (Python)** - Advanced data visualization
- **SVG/Canvas** - Native graphics rendering

### UI/UX Components
- Bootstrap grid system & components
- Tailwind custom utility classes
- Custom theme switcher (light/dark mode)
- Responsive design system

---

## 🔧 Backend Stack

### Runtime & Server
- **Node.js** - JavaScript runtime environment
- **Python 3.8+** - ML and data processing runtime
- **Flask** - Lightweight Python web framework
- **Astro SSR** - Server-side rendering capabilities

### API & Communication
- **REST API** - RESTful API architecture
- **Node.js Child Process API** - Cross-process execution
- **CORS (Flask-CORS)** - Cross-origin resource sharing

### Key Backend Modules
- `run_api.py` - Flask API server for ML predictions
- `api/api_server.py` - API server initialization
- `evaluate_model_dashboard.py` - Model evaluation engine
- `src/pages/api/` - Astro API routes

---

## 🧠 ML & Data Stack

### Machine Learning
- **scikit-learn** - ML algorithms and preprocessing
  - Random Forest Regressor (primary model)
  - Model training and evaluation
  - Feature engineering and scaling
- **Joblib** - Model serialization and persistence
- **NumPy** - Numerical computing
- **Pandas** - Data manipulation and analysis

### Data Processing
- **CSV** - Data file format (processed_rice_data.csv)
- **Pickle** - Model artifact serialization
- **JSON** - Configuration and output format
- **JSONL** - Line-delimited JSON for metrics history

### Data Science Tools
- **Matplotlib** - Plotting and visualization
- **Seaborn** - Statistical data visualization
- **SciPy** - Scientific computing functions
- **Scikit-image** - Image processing (satellite data)

### Model Artifacts
- `models/palayan_rf_model.pkl` - Trained Random Forest model
- `models/palayan_scaler.pkl` - Feature scaling transformer
- `models/model_features.pkl` - Feature names and order
- `exports/model_metrics.json` - Performance metrics
- `exports/model_metrics_history.jsonl` - Historical metrics log

---

## 🎯 Core Features & Modules

### 1. **Typhoon Simulation & Damage Assessment**

#### Files
- `src/scripts/typhoon-simulator.ts` - Main typhoon animation engine
- `src/scripts/wind-physics.ts` - Rankine vortex wind physics model
- `src/scripts/damage-calculator.ts` - Multi-factor damage calculation
- `src/scripts/farmland-integration.ts` - Farm data and algorithms
- `src/scripts/farmland-simulator.ts` - Typhoon-farm integration
- `src/scripts/farmland-renderer.ts` - Visualization layer
- `src/pages/typhoon-simulator.astro` - UI Page

#### Functions
- **Typhoon Animation**: Frame-by-frame typhoon path visualization
- **Wind Physics**: Rankine vortex calculation for realistic wind distribution
- **Damage Calculation**: Multi-factor assessment (wind speed, distance, crop stage, soil type)
- **Real-time Dashboard**: Live damage statistics and farm impact
- **Custom Path Creation**: User-defined typhoon trajectories
- **Farm Database**: 25 farms across 11 Philippine regions

#### Key Technologies
- Leaflet.js for interactive mapping
- TypeScript for type-safe calculations
- Wind physics engine for realistic simulations
- Vulnerability indexing for risk assessment

---

### 2. **Machine Learning Model**

#### Files
- `pythonMLModel.py` - Model training pipeline
- `train_model.py` - Training execution script
- `preprocess_data.py` - Data preprocessing
- `analysis/evaluate_model.py` - Model evaluation
- `evaluate_model_dashboard.py` - Dashboard integration
- `src/scripts/training.ts` - UI for training management
- `src/pages/training.astro` - Training page

#### Functions
- **Data Preprocessing**: Feature normalization, missing value handling
- **Model Training**: Random Forest with hyperparameter tuning
- **Feature Importance**: Analysis of influential factors
- **Metrics Calculation**: RMSE, MAE, R², residuals analysis
- **Prediction Service**: Real-time yield predictions
- **Model Persistence**: Artifact saving and loading

#### Key Metrics
- Root Mean Square Error (RMSE)
- Mean Absolute Error (MAE)
- R² Score (coefficient of determination)
- Feature importance rankings
- Cross-validation scores

---

### 3. **Model Evaluation Dashboard**

#### Files
- `src/pages/model-evaluation.astro` - Evaluation page UI
- `src/scripts/model-evaluation.ts` - Frontend logic
- `evaluate_model_dashboard.py` - Evaluation engine
- `analysis/evaluate_model.py` - Analysis utilities
- `analysis/hyperparameter_search.py` - Hyperparameter optimization

#### Functions
- **Metrics Display**: 13+ performance metrics visualization
- **Residuals Analysis**: Distribution and correlation plots
- **Feature Importance**: Ranking and visualization
- **Model Comparison**: Historical performance tracking
- **Automated Evaluation**: One-click evaluation trigger
- **Export Reports**: JSON and image exports

#### Visualizations
- Predicted vs Actual scatter plot
- Residual distribution histogram
- Residuals vs Predicted pattern
- Feature importance bar chart
- Model metrics history tracking

---

### 4. **Weather Data Collection System**

#### Files
- `enhanced_weather.py` - Integration module
- `weather.js` - Weather UI and controls
- `weather-simulation.js` - Simulation integration
- `docs/PHILIPPINES_WEATHER_SYSTEM.md` - Architecture docs

#### Functions
- **Real-time Data Collection**: Weather station integration
- **Multiple Data Sources**: Fallback support
- **Geographic Coverage**: Philippines-wide monitoring
- **Data Formatting**: ML model compatibility
- **Simulation Data**: Weather-based prediction

#### Data Points
- Temperature, humidity, rainfall
- Wind speed and direction
- Atmospheric pressure
- Solar radiation
- Soil moisture

---

### 5. **Monte Carlo Simulation**

#### Files
- `src/scripts/simulation.js` - Core simulation engine
- `src/scripts/simulation-panel.js` - UI controls
- `src/pages/model-evaluation.astro` - Integration page

#### Functions
- **Risk Analysis**: Multi-scenario simulation
- **Model Integration**: ML model predictions
- **Uncertainty Quantification**: Confidence intervals
- **Farm-specific Forecasting**: Per-farm predictions
- **Comparative Analysis**: Model vs baseline comparison

#### Simulation Types
- Weather-based scenarios
- Seasonal forecasting
- Risk stratification
- Sensitivity analysis

---

### 6. **Farmland Management System**

#### Farm Database
- **Total Farms**: 25 monitored farms
- **Geographic Coverage**: 11 Philippine regions
- **Regions Covered**:
  - Laguna (15 farms)
  - Ilocos Sur, Negros Occidental, Batangas
  - Camarines Sur, Cebu, Misamis Oriental
  - Davao City, South Cotabato, Benguet, Cagayan

#### Data Structure
- Farm ID and location coordinates
- Area in hectares
- Primary crop and variety
- Soil type and irrigation method
- Asset values (land, crops, infrastructure)
- Vulnerability indices
- Climate risk profiles
- Historical damage records

#### Functions
- **Farm Mapping**: Geographic visualization
- **Damage Assessment**: Real-time impact calculation
- **Recovery Tracking**: Time to recovery estimation
- **Historical Analysis**: Trend analysis over time
- **Risk Profiling**: Vulnerability scoring

---

## 🏛️ Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    PALAYAN System                        │
└─────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│                    Frontend Layer (Astro)                     │
├──────────────────────────────────────────────────────────────┤
│ • Pages: Home, Typhoon Simulator, Model Evaluation, Training │
│ • Components: Cards, Charts, Maps, Forms                     │
│ • Scripts: Typhoon simulation, ML training, Weather data     │
│ • Styling: Tailwind CSS + Bootstrap + Custom themes          │
└──────────────────────────────────────────────────────────────┘
                              ↑↓
┌──────────────────────────────────────────────────────────────┐
│                    API Layer (Node.js/Python)                │
├──────────────────────────────────────────────────────────────┤
│ • Astro Routes: /api/run-evaluation, /api/train             │
│ • Flask Server: ML predictions, data processing              │
│ • Cross-process: Python script execution                     │
└──────────────────────────────────────────────────────────────┘
                              ↑↓
┌──────────────────────────────────────────────────────────────┐
│                  ML & Data Processing Layer                  │
├──────────────────────────────────────────────────────────────┤
│ • Model: Random Forest Regressor                             │
│ • Data: processed_rice_data.csv (training dataset)           │
│ • Preprocessing: Scaling, feature engineering                │
│ • Evaluation: Metrics, residuals, feature importance         │
│ • Artifacts: Pickled models and scalers                      │
└──────────────────────────────────────────────────────────────┘
                              ↑↓
┌──────────────────────────────────────────────────────────────┐
│                   Simulation Engines                         │
├──────────────────────────────────────────────────────────────┤
│ • Wind Physics: Rankine vortex model                         │
│ • Typhoon: Path animation & wind zone visualization          │
│ • Damage: Multi-factor assessment algorithm                  │
│ • Monte Carlo: Scenario-based forecasting                    │
│ • Weather: Geographic data collection & simulation           │
└──────────────────────────────────────────────────────────────┘
                              ↑↓
┌──────────────────────────────────────────────────────────────┐
│                    Data Sources & Storage                    │
├──────────────────────────────────────────────────────────────┤
│ • Dataset: processed_rice_data.csv (25 farms)                │
│ • Models: palayan_rf_model.pkl, palayan_scaler.pkl           │
│ • Exports: JSON metrics, PNG plots, GeoJSON maps             │
│ • Weather: Real-time & historical data                       │
│ • Maps: Leaflet + satellite imagery                          │
└──────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
strong-saturn/
│
├── 📄 Frontend Configuration
│   ├── astro.config.mjs          # Astro framework config
│   ├── tailwind.config.js         # Tailwind CSS config
│   ├── postcss.config.js          # PostCSS config
│   ├── tsconfig.json              # TypeScript config
│   └── package.json               # Node.js dependencies
│
├── 📁 src/ - Frontend Source Code
│   ├── pages/
│   │   ├── index.astro            # Home page
│   │   ├── typhoon-simulator.astro # Typhoon simulation UI
│   │   ├── model-evaluation.astro  # ML evaluation dashboard
│   │   ├── training.astro          # Model training page
│   │   └── api/                    # Astro API routes
│   │
│   ├── scripts/
│   │   ├── typhoon-simulator.ts   # Typhoon animation engine
│   │   ├── wind-physics.ts        # Wind calculation physics
│   │   ├── damage-calculator.ts   # Damage assessment
│   │   ├── farmland-*.ts          # Farm integration (3 files)
│   │   ├── model-evaluation.ts    # Evaluation dashboard logic
│   │   ├── training.ts            # Training workflow
│   │   ├── simulation.js          # Monte Carlo simulation
│   │   ├── weather-*.js           # Weather system (2 files)
│   │   ├── charts.js              # Chart.js integration
│   │   ├── theme-switcher.js      # Dark/light mode
│   │   └── *.py                   # Python utilities
│   │
│   ├── styles/
│   │   └── *.css                  # Custom stylesheets
│   │
│   ├── components/
│   │   └── *.astro                # Reusable UI components
│   │
│   ├── layouts/
│   │   └── *.astro                # Page layouts
│   │
│   ├── assets/
│   │   └── *.*                    # Static assets
│   │
│   └── img/
│       └── *.*                    # Image files
│
├── 🐍 Python Backend
│   ├── pythonMLModel.py           # ML model pipeline
│   ├── train_model.py             # Training execution
│   ├── preprocess_data.py         # Data preprocessing
│   ├── run_api.py                 # API server startup
│   ├── evaluate_model_dashboard.py # Evaluation engine
│   ├── integrate_farms.py         # Farm integration
│   │
│   ├── api/
│   │   ├── app.py                 # Flask application
│   │   ├── api_server.py          # Server setup
│   │   └── requirements.txt        # API dependencies
│   │
│   └── analysis/
│       ├── evaluate_model.py      # Evaluation utilities
│       ├── hyperparameter_search.py # Hyperparameter tuning
│       └── README.md              # Analysis docs
│
├── 📊 Data & Models
│   ├── data/
│   │   ├── processed_rice_data.csv        # Main dataset
│   │   ├── Science-Garden-Monthly-Data.csv
│   │   └── external/               # External data sources
│   │
│   └── models/
│       ├── palayan_rf_model.pkl   # Trained model
│       ├── palayan_scaler.pkl     # Feature scaler
│       └── model_features.pkl     # Feature metadata
│
├── 📤 Exports & Results
│   ├── exports/
│   │   ├── model_metrics.json            # Current metrics
│   │   ├── model_metrics_history.jsonl   # Historical log
│   │   ├── feature_importance.json       # Feature rankings
│   │   ├── residuals_data.json           # Residuals data
│   │   ├── export.geojson                # Geographic data
│   │   └── plots/                        # Generated charts
│   │
│   └── public/
│       └── *.*                    # Static public files
│
├── 📚 Documentation
│   ├── docs/
│   │   ├── PHILIPPINES_WEATHER_SYSTEM.md
│   │   ├── API_INTEGRATION.md
│   │   ├── PALAYAN_CALCULATION_DOCUMENTATION.md
│   │   ├── MODEL_EVALUATION.md
│   │   ├── TYPHOON_ANIMATION_FEATURES.md
│   │   ├── ZOOM_EARTH_SIMULATION_GUIDE.md
│   │   └── README.md
│   │
│   ├── TECHSTACK.md               # This document
│   ├── README.md                  # Project overview
│   ├── MODEL_EVALUATION_README.md
│   └── PALAYAN_Calculation_Process_Summary.html
│
├── 🧪 Testing & Backups
│   ├── test-files/
│   │   └── *.html                 # Test demos
│   │
│   └── backup/
│       └── *.js                   # Backup files
│
├── 🚀 Setup & Configuration
│   ├── setup_palayan.bat          # Windows setup script
│   ├── start_palayan.bat          # Start script
│   ├── requirements.txt            # Python dependencies
│   └── requirements-eval.txt       # Evaluation dependencies
│
└── 🗂️ Build Output
    └── dist/                      # Built static site
```

---

## 🔗 Technology Integration

### Data Flow

```
1. TRAINING PIPELINE
   Data CSV → Preprocessing → Feature Scaling → Model Training
   ↓
   Trained Model + Scaler + Features → Saved Artifacts (.pkl)

2. EVALUATION PIPELINE
   Trained Model + Test Data → Evaluation Script
   ↓
   Metrics + Plots + Residuals → JSON Export
   ↓
   Dashboard Display (Charts, Tables, Visualizations)

3. PREDICTION PIPELINE
   User Input → Feature Formatting → ML Model
   ↓
   Yield Prediction + Confidence Intervals
   ↓
   Dashboard Display (Charts, Recommendations)

4. TYPHOON SIMULATION PIPELINE
   Typhoon Data → Path Animation → Wind Physics
   ↓
   Wind Zones → Farm Location Check → Damage Calculation
   ↓
   Real-time Dashboard + Impact Report

5. MONTE CARLO SIMULATION
   Historical Data + ML Model → Scenario Generation
   ↓
   Multiple Runs → Statistical Analysis
   ↓
   Risk Profiles + Confidence Intervals
```

### Communication Patterns

**Frontend ↔ Backend (HTTP REST)**
- Astro API routes handle requests
- Node.js executes Python scripts
- JSON request/response format
- CORS enabled for cross-origin

**Frontend ↔ Python Services (Child Process)**
- Node.js spawns Python processes
- stdin/stdout/stderr communication
- Synchronous or async execution
- Result JSON parsing

**Browser Features**
- WebSocket support (potential)
- LocalStorage for persistence
- IndexedDB for large datasets
- Canvas/SVG for graphics

---

## 📊 Key Metrics & Performance

### Model Performance
- **RMSE**: Root Mean Square Error for regression
- **MAE**: Mean Absolute Error
- **R² Score**: Coefficient of determination
- **Cross-validation**: K-fold validation scores

### Simulation Performance
- **Animation FPS**: Frame rate for smooth typhoon animation
- **Farm Processing**: 25 farms simultaneously
- **Damage Calculation**: Real-time updates per frame
- **Dashboard Updates**: Sub-100ms UI refresh

### Data Processing
- **Dataset Size**: 1000+ rice yield records
- **Feature Count**: 10-15 agricultural features
- **Model Complexity**: Random Forest with 100+ trees
- **Processing Time**: < 1 second per prediction

---

## 🔐 Security Considerations

- **Input Validation**: Server-side validation for all inputs
- **CORS Policy**: Restricted cross-origin requests
- **Python Execution**: Sandboxed subprocess execution
- **File Access**: Restricted to project directories
- **Error Handling**: Graceful error messages to frontend

---

## 🚀 Deployment Architecture

### Development Environment
- Local Astro dev server (port 4321)
- Local Flask API server (port 5000)
- Hot module reloading enabled
- Full source maps for debugging

### Production Build
```bash
npm run build
# Generates: dist/ folder with static HTML/CSS/JS
# Served via any static hosting (Netlify, Vercel, etc.)
```

### Runtime Requirements
- **Node.js** 16+ (frontend & Astro)
- **Python** 3.8+ (ML & data processing)
- **Modern Browser** (ES6+ support)
- **4GB+ RAM** (for model training)
- **2GB+ Disk** (for models and datasets)

---

## 📦 Dependencies Summary

### npm Dependencies (8)
```json
{
  "astro": "^5.5.4",
  "bootstrap": "^5.3.3",
  "tailwindcss": "^4.0.17",
  "@tailwindcss/postcss": "^4.0.17",
  "@tailwindcss/vite": "^4.0.16",
  "autoprefixer": "^10.4.7",
  "postcss": "^8.4.14"
}
```

### Python Dependencies
```
pandas>=1.5.0
numpy>=1.23.0
scikit-learn>=1.3.0
matplotlib>=3.7.0
seaborn>=0.12.0
joblib>=1.3.0
flask>=2.3.0
flask-cors>=4.0.0
scipy>=1.10.0
```

### JavaScript Libraries (CDN)
- Chart.js (charting)
- Leaflet.js (mapping)
- Font Awesome (icons)
- Bootstrap Icons (icons)

---

## 🎯 Future Enhancement Opportunities

1. **Real-time Data Integration**
   - WebSocket connections for live weather
   - IoT sensor integration
   - Real-time SMS/push notifications

2. **Advanced ML Models**
   - Deep learning (Neural Networks)
   - Ensemble methods (Gradient Boosting)
   - Time series forecasting (LSTM)

3. **Mobile Application**
   - React Native mobile app
   - Offline-first capabilities
   - Push notifications

4. **Cloud Deployment**
   - AWS/Azure/GCP integration
   - Serverless functions
   - Auto-scaling infrastructure

5. **API Extensions**
   - GraphQL API option
   - Webhooks for integrations
   - Third-party plugin system

6. **Advanced Analytics**
   - Predictive maintenance alerts
   - Insurance premium calculation
   - Carbon credit estimation

---

## 📞 Support & Documentation

- **Setup Guide**: `setup_palayan.bat` / `start_palayan.bat`
- **API Docs**: `docs/API_INTEGRATION.md`
- **Weather System**: `docs/PHILIPPINES_WEATHER_SYSTEM.md`
- **Model Evaluation**: `docs/MODEL_EVALUATION.md`
- **Typhoon System**: `docs/TYPHOON_ANIMATION_FEATURES.md`

---

**Last Updated**: October 29, 2025  
**Version**: 1.0  
**Project Status**: Active Development
