# System Architecture: Historical Data Viewer & Future Prediction

## Component Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         PALAYAN Web Application                      │
│                         (http://localhost:4321)                      │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
         ┌──────────▼──────────┐       ┌───────────▼──────────┐
         │   Feature A:        │       │   Feature B:         │
         │ Historical Data     │       │ Future Prediction    │
         │     Viewer          │       │                      │
         └─────────────────────┘       └──────────────────────┘
                    │                               │
         ┌──────────▼──────────┐       ┌───────────▼──────────┐
         │ HistoricalData      │       │ FuturePrediction     │
         │ Viewer.astro        │       │ .astro               │
         └─────────────────────┘       └──────────────────────┘
                    │                               │
         ┌──────────▼──────────┐       ┌───────────▼──────────┐
         │ historical-data.js  │       │ future-prediction.js │
         │ (Embedded Dataset)  │       │ (API Client)         │
         └─────────────────────┘       └──────────────────────┘
                                                    │
                                        ┌───────────▼──────────┐
                                        │   Flask API Server   │
                                        │ (http://localhost:   │
                                        │       5000)          │
                                        └──────────────────────┘
                                                    │
                              ┌─────────────────────┼─────────────────────┐
                              │                     │                     │
                    ┌─────────▼──────────┐ ┌────────▼────────┐ ┌─────────▼─────────┐
                    │ /predict/future    │ │ /historical/    │ │ /predict          │
                    │ (New Endpoint)     │ │ <year>          │ │ (Existing)        │
                    └────────────────────┘ │ (New Endpoint)  │ └───────────────────┘
                                           └─────────────────┘
                                                    │
                                        ┌───────────▼──────────┐
                                        │   Model Files        │
                                        │   (models/)          │
                                        └──────────────────────┘
                                                    │
                ┌───────────────────────────────────┼───────────────────────────────┐
                │                                   │                               │
    ┌───────────▼───────────┐       ┌──────────────▼──────────┐    ┌──────────────▼────────────┐
    │ future_predictions    │       │ 6x ts_model_*.pkl       │    │ ts_validation_results     │
    │ .json                 │       │ (RF Regressors)         │    │ .json                     │
    └───────────────────────┘       └─────────────────────────┘    └───────────────────────────┘
                                                    │
                                        ┌───────────▼──────────┐
                                        │ train_timeseries     │
                                        │ _model.py            │
                                        └──────────────────────┘
                                                    │
                                        ┌───────────▼──────────┐
                                        │ Science-Garden-      │
                                        │ Monthly-Data.csv     │
                                        └──────────────────────┘
```

## Data Flow Diagrams

### Feature A: Historical Data Viewer

```
User Interaction
       │
       ▼
  [Year Selector Dropdown]
       │
       ▼
  Year Selected (e.g., 2013)
       │
       ▼
  historical-data.js
       │
       ├─► Filter embedded dataset by year
       │
       ├─► Calculate summary statistics
       │   (Total rainfall, avg temp, avg humidity)
       │
       ├─► Generate monthly data rows
       │   (12 months × 7 parameters)
       │
       └─► Create Chart.js visualization
           (Multi-axis line chart)
```

### Feature B: Future Prediction

#### Training Phase (One-Time Setup)

```
[Science-Garden-Monthly-Data.csv]
              │
              ▼
┌─────────────────────────────┐
│ train_timeseries_model.py  │
├─────────────────────────────┤
│ 1. Load CSV data            │
│ 2. Create lagged features   │
│    (RAINFALL_LAG1, etc.)    │
│ 3. Split: Train/Test        │
│    Train: ≤2021             │
│    Test: 2022               │
│ 4. Train 6 RF models        │
│    (one per parameter)      │
│ 5. Validate on 2022         │
│ 6. Calculate metrics        │
│    (RMSE, MAE, R²)          │
│ 7. Generate 12-month        │
│    predictions              │
│ 8. Save all outputs         │
└─────────────────────────────┘
              │
              ▼
┌─────────────────────────────┐
│    models/ directory        │
├─────────────────────────────┤
│ • ts_model_rainfall.pkl     │
│ • ts_model_tmean.pkl        │
│ • ts_model_tmax.pkl         │
│ • ts_model_tmin.pkl         │
│ • ts_model_rh.pkl           │
│ • ts_model_wind_speed.pkl   │
│ • ts_scaler.pkl             │
│ • ts_features.pkl           │
│ • future_predictions.json   │
│ • ts_validation_results.json│
└─────────────────────────────┘
```

#### Prediction Phase (Runtime)

```
User Loads Page
       │
       ▼
future-prediction.js loads
       │
       ▼
API Request: GET /predict/future
       │
       ▼
Flask API (app.py)
       │
       ├─► Load future_predictions.json
       │
       ├─► Add month names
       │
       ├─► Round values
       │
       └─► Return JSON response
              │
              ▼
    future-prediction.js
              │
              ├─► Parse response
              │
              ├─► Calculate summary stats
              │   (Total rainfall, avg temp, avg humidity)
              │
              ├─► Populate data table
              │   (12 rows of predictions)
              │
              └─► Create Chart.js visualization
                  (Multi-axis line chart)
```

## Machine Learning Model Architecture

### Time-Series Prediction Model

```
Month (t-1) Features                    Month (t) Predictions
┌──────────────────────┐               ┌──────────────────────┐
│ RAINFALL_LAG1        │               │ RAINFALL (predicted) │
│ TMEAN_LAG1           │───┐           │ TMEAN (predicted)    │
│ TMAX_LAG1            │   │           │ TMAX (predicted)     │
│ TMIN_LAG1            │   │           │ TMIN (predicted)     │
│ RH_LAG1              │   │           │ RH (predicted)       │
│ WIND_SPEED_LAG1      │   │           │ WIND_SPEED (pred.)   │
│ MONTH_SIN (cyclic)   │   │           └──────────────────────┘
│ MONTH_COS (cyclic)   │   │
└──────────────────────┘   │
                           │
                           ▼
                ┌──────────────────────┐
                │  StandardScaler      │
                │  (Feature Scaling)   │
                └──────────────────────┘
                           │
            ┌──────────────┼──────────────┐
            │              │              │
            ▼              ▼              ▼
    ┌──────────┐   ┌──────────┐   ┌──────────┐
    │ RF Model │   │ RF Model │   │ RF Model │
    │ RAINFALL │   │  TMEAN   │   │   TMAX   │
    └──────────┘   └──────────┘   └──────────┘
            │              │              │
            │              ▼              │
            │      ┌──────────┐          │
            │      │ RF Model │          │
            │      │   TMIN   │          │
            │      └──────────┘          │
            │              │              │
            │              ▼              │
            │      ┌──────────┐          │
            │      │ RF Model │          │
            │      │    RH    │          │
            │      └──────────┘          │
            │              │              │
            └──────────────┼──────────────┘
                           │
                           ▼
                   ┌──────────────┐
                   │  RF Model    │
                   │ WIND_SPEED   │
                   └──────────────┘
                           │
                           ▼
            ┌──────────────────────────────┐
            │ 6 Predicted Values for       │
            │ Month (t)                    │
            └──────────────────────────────┘
```

### Recursive Forecasting Process

```
Starting Point: December 2022 (Last Known Data)
│
├─► Predict January 2023
│   Input: Dec 2022 actual data
│   Output: Jan 2023 predictions
│   
├─► Predict February 2023
│   Input: Jan 2023 predictions (from previous step)
│   Output: Feb 2023 predictions
│   
├─► Predict March 2023
│   Input: Feb 2023 predictions (from previous step)
│   Output: Mar 2023 predictions
│   
│   ... (continue for 12 months)
│   
└─► Predict December 2023
    Input: Nov 2023 predictions (from previous step)
    Output: Dec 2023 predictions
    
Total: 12 months of predictions
```

## Component Hierarchy

```
index.astro (Main Page)
│
├─► Header.astro
│
├─► Hero.astro
│
├─► WeatherForecast.astro
│
├─► NDVIMap.astro
│
├─► RiceSupplyData.astro
│
├─► HistoricalDataViewer.astro ◄── Feature A (NEW)
│   │
│   └─► historical-data.js
│       │
│       └─► Embedded Dataset (2012-2023)
│
├─► FuturePrediction.astro ◄── Feature B (NEW)
│   │
│   └─► future-prediction.js
│       │
│       └─► API Call: /predict/future
│
├─► SimulationPanel.astro (Existing - Retained)
│
└─► Footer.astro
```

## Technology Stack

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend Layer                        │
├─────────────────────────────────────────────────────────────┤
│ • Astro (Static Site Generator)                             │
│ • Bootstrap 5 (UI Framework)                                │
│ • Chart.js (Data Visualization)                             │
│ • Vanilla JavaScript (Interactivity)                        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       Backend Layer                          │
├─────────────────────────────────────────────────────────────┤
│ • Flask (Web Framework)                                     │
│ • Python 3.x (Runtime)                                      │
│ • CORS enabled (Cross-origin support)                       │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Machine Learning Layer                    │
├─────────────────────────────────────────────────────────────┤
│ • scikit-learn (ML Library)                                 │
│   - RandomForestRegressor (6 models)                        │
│   - StandardScaler (Feature normalization)                  │
│ • pandas (Data manipulation)                                │
│ • numpy (Numerical computing)                               │
│ • joblib (Model persistence)                                │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        Data Layer                            │
├─────────────────────────────────────────────────────────────┤
│ • CSV files (Historical data)                               │
│ • JSON files (Predictions, validation results)              │
│ • PKL files (Serialized models)                             │
└─────────────────────────────────────────────────────────────┘
```

## API Endpoints

```
Flask API Server (http://localhost:5000)
│
├─► /test [GET]
│   └─► Health check endpoint
│
├─► /predict [POST] (Existing)
│   └─► Crop loss prediction
│
├─► /predict/future [GET] ◄── NEW
│   │
│   ├─► Load: models/future_predictions.json
│   ├─► Format: Add month names, round values
│   └─► Return: 12-month predictions
│
└─► /historical/<year> [GET] ◄── NEW
    │
    ├─► Load: data/Science-Garden-Monthly-Data.csv
    ├─► Filter: By specified year
    └─► Return: Monthly data for that year
```

## Model Training Pipeline

```
1. Data Loading
   ├─► Read CSV file
   ├─► Parse dates
   └─► Sort chronologically

2. Feature Engineering
   ├─► Create lagged features (shift by 1 month)
   ├─► Encode month cyclically (sin/cos)
   └─► Remove NaN rows

3. Data Splitting
   ├─► Training: 2012-2021 (120 months)
   └─► Testing: 2022 (12 months)

4. Feature Scaling
   ├─► Fit StandardScaler on training data
   └─► Transform train and test sets

5. Model Training (×6)
   ├─► Train separate model for each parameter
   ├─► Use RandomForestRegressor
   └─► Fit on scaled training data

6. Validation
   ├─► Predict on 2022 test set
   ├─► Calculate RMSE, MAE, R²
   └─► Save validation results

7. Future Prediction
   ├─► Start from Dec 2022 (last known)
   ├─► Predict month-by-month (recursive)
   ├─► Apply reasonable bounds
   └─► Generate 12-month forecast

8. Persistence
   ├─► Save 6 trained models (.pkl)
   ├─► Save scaler (.pkl)
   ├─► Save feature names (.pkl)
   ├─► Save predictions (.json)
   └─► Save validation results (.json)
```

## User Interaction Flow

### Historical Data Viewer

```
[User visits page]
       │
       ▼
[Sees "Historical Weather Data Viewer" section]
       │
       ▼
[Dropdown shows "-- Choose a year --"]
       │
       ▼
[User clicks dropdown]
       │
       ▼
[Sees years: 2012, 2013, ..., 2023]
       │
       ▼
[User selects "2013"]
       │
       ▼
[Table animates in with 12 months of data]
       │
       ├─► Summary cards update
       │   (Total: 2,479.5mm, Avg Temp: 27.7°C, Avg RH: 80%)
       │
       └─► Chart appears below
           (Rainfall, Temperature, Humidity trends)
```

### Future Prediction

```
[User visits page]
       │
       ▼
[Component shows loading spinner]
       │
       ▼
[JavaScript fetches /predict/future]
       │
       ├─► Success: Predictions available
       │   │
       │   ├─► Loading spinner disappears
       │   │
       │   ├─► Summary cards populate
       │   │   (Total: X mm, Avg Temp: Y°C, Avg RH: Z%)
       │   │
       │   ├─► Chart displays 12-month forecast
       │   │
       │   └─► Table shows detailed monthly data
       │
       └─► Error: API unavailable or model not trained
           │
           └─► Shows helpful error message
               "Run train_timeseries.bat to generate predictions"
```

## File Dependencies

```
Feature A (Historical Data Viewer)
└─► HistoricalDataViewer.astro
    └─► historical-data.js
        └─► Embedded dataset (no external dependencies)

Feature B (Future Prediction)
└─► FuturePrediction.astro
    └─► future-prediction.js
        └─► API: /predict/future
            └─► Flask API
                └─► models/future_predictions.json
                    └─► train_timeseries_model.py
                        └─► data/Science-Garden-Monthly-Data.csv
```

## Development Workflow

```
[Initial Setup]
       │
       ├─► Install dependencies
       │   pip install scikit-learn pandas numpy joblib
       │
       └─► Train model
           train_timeseries.bat
                  │
                  ▼
          [Models generated]
                  │
                  ▼
          [Start application]
                  │
          ├─► Start API: python api/app.py
          │
          └─► Start Astro: npm run dev
                  │
                  ▼
          [Access http://localhost:4321]
                  │
                  ▼
          [Test both features]
```

This architecture ensures:
- ✅ Clean separation of concerns
- ✅ Modular, maintainable code
- ✅ Scalable ML pipeline
- ✅ Responsive user interface
- ✅ Comprehensive error handling
- ✅ Production-ready implementation
