# Historical Data Viewer & Future Prediction Features

## Overview

Two new major features have been added to the PALAYAN application:

1. **Feature A: Historical Data Viewer** - Interactive interface to explore 12 years of historical weather data
2. **Feature B: Future Prediction** - AI-powered time-series forecasting for next 12 months

---

## Feature A: Historical Data Viewer

### Purpose
Provides a user-friendly way to view raw historical weather data from the Science Garden dataset (2012-2023) without affecting existing prediction logic.

### Components

#### 1. **HistoricalDataViewer.astro**
Location: `src/components/HistoricalDataViewer.astro`

- Year selector dropdown (2012-2023)
- Monthly data table with all weather parameters
- Summary statistics cards (Total Rainfall, Avg Temperature, Avg Humidity)
- Interactive Chart.js visualization

#### 2. **historical-data.js**
Location: `src/scripts/historical-data.js`

- Complete dataset embedded (all 12 years)
- Interactive year selection
- Dynamic table population
- Multi-axis chart generation

### Features

✅ **Year Selector**: Dropdown menu to select any year from 2012-2023  
✅ **Data Display**: Shows monthly data for:
- Rainfall (mm/month)
- Average Temperature (T_MEAN °C)
- Maximum Temperature (T_MAX °C)
- Minimum Temperature (T_MIN °C)
- Relative Humidity (RH %)
- Wind Speed (m/s)

✅ **Summary Statistics**: Annual totals and averages  
✅ **Visualization**: Multi-line chart showing trends  
✅ **Non-intrusive**: Existing features remain unchanged

### Usage

1. Navigate to the PALAYAN homepage
2. Scroll to "Historical Weather Data Viewer" section
3. Select a year from the dropdown (e.g., 2013)
4. View the complete monthly data table and chart

---

## Feature B: Future Prediction (Machine Learning)

### Purpose
Uses a time-series Random Forest model to predict future weather conditions based on historical patterns.

### Architecture

#### 1. **Model Training Script**
**File**: `train_timeseries_model.py`

**Model Specifications**:
- **Algorithm**: Random Forest Regressor
- **Input Features**: Lagged features (previous month's data)
  - RAINFALL_LAG1, TMEAN_LAG1, TMAX_LAG1, TMIN_LAG1, RH_LAG1, WIND_SPEED_LAG1
  - MONTH_SIN, MONTH_COS (cyclic encoding)
- **Target Variables**: RAINFALL, TMEAN, TMAX, TMIN, RH, WIND_SPEED
- **Training Data**: 2012 - 2021 (all available historical data up to 2021)
- **Validation Data**: 2022 (used as test set for accuracy validation)
- **Hyperparameters**:
  - n_estimators: 100
  - max_depth: 10
  - min_samples_split: 5
  - min_samples_leaf: 2

**Training Process**:
1. Load historical data from CSV
2. Create lagged features (uses previous month to predict current month)
3. Split data: Train (≤2021), Test (2022)
4. Train 6 separate models (one for each weather parameter)
5. Validate using 2022 data
6. Generate 12-month predictions using recursive forecasting

**Validation**:
- 2022 actual data compared against model predictions
- Metrics calculated: RMSE, MAE, R²
- Results saved in `models/ts_validation_results.json`

**Prediction Method**:
- **Recurrent Forecasting**: Each month's prediction uses the previous month's predicted values
- **Starting Point**: December 2022 (last known data point)
- **Output**: 12 months ahead (January 2023 - December 2023)

#### 2. **API Endpoints**
**File**: `api/app.py` (updated)

**New Routes**:

##### `/predict/future` [GET]
Returns 12-month weather predictions

**Response Format**:
```json
{
  "success": true,
  "predictions": [
    {
      "YEAR": 2023,
      "MONTH": 1,
      "MONTH_NAME": "January",
      "RAINFALL": 145.3,
      "TMEAN": 26.8,
      "TMAX": 31.2,
      "TMIN": 22.4,
      "RH": 74.5,
      "WIND_SPEED": 1.0
    },
    ...
  ],
  "model_type": "Random Forest Time-Series",
  "note": "Predictions use recursive forecasting from last known data point (Dec 2022)"
}
```

##### `/historical/<year>` [GET]
Returns historical data for a specific year

#### 3. **Frontend Component**
**File**: `src/components/FuturePrediction.astro`

**Features**:
- Summary statistics cards
- 12-month forecast chart
- Detailed monthly predictions table
- Model validation information
- Error handling with helpful messages

#### 4. **Frontend Script**
**File**: `src/scripts/future-prediction.js`

**Functionality**:
- Fetches predictions from API
- Displays loading/error states
- Generates interactive Chart.js visualization
- Populates data table
- Calculates summary statistics

---

## Installation & Setup

### Prerequisites
```bash
pip install scikit-learn pandas numpy joblib
```

### Training the Model

**Method 1: Using Batch Script (Windows)**
```bash
train_timeseries.bat
```

**Method 2: Manual Python**
```bash
python train_timeseries_model.py
```

### Expected Output
```
models/
├── ts_model_rainfall.pkl
├── ts_model_tmean.pkl
├── ts_model_tmax.pkl
├── ts_model_tmin.pkl
├── ts_model_rh.pkl
├── ts_model_wind_speed.pkl
├── ts_scaler.pkl
├── ts_features.pkl
├── future_predictions.json
└── ts_validation_results.json
```

### Starting the Application

1. **Train the model** (one-time setup):
   ```bash
   train_timeseries.bat
   ```

2. **Start the API server**:
   ```bash
   python api/app.py
   ```
   Or use existing startup scripts:
   ```bash
   start_palayan.bat
   ```

3. **Access the application**:
   - Open browser to `http://localhost:4321`
   - Navigate to the new sections:
     - Historical Data Viewer (above Monte Carlo simulation)
     - Future Prediction (above Monte Carlo simulation)

---

## Component Layout

The components are positioned in the following order on the homepage:

1. Hero
2. Weather Forecast
3. NDVI Map
4. Rice Supply Data
5. **Historical Data Viewer** ← NEW
6. **Future Prediction** ← NEW
7. Monte Carlo Simulation

---

## Technical Details

### Data Flow

```
Historical CSV Data
    ↓
train_timeseries_model.py
    ↓
Trained Models (.pkl) + Predictions (.json)
    ↓
API Server (Flask)
    ↓ (HTTP)
Frontend Components (Astro + JS)
    ↓
User Interface
```

### Model Performance Validation

The model is validated using 2022 actual data. Expected metrics:
- **Rainfall**: RMSE varies, typically < 150mm
- **Temperature**: RMSE typically < 2°C, R² > 0.7
- **Humidity**: RMSE typically < 5%, R² > 0.6

Check `models/ts_validation_results.json` for actual metrics after training.

### Prediction Methodology

**Recursive Forecasting**:
1. Use December 2022 actual data as initial input
2. Predict January 2023
3. Use January 2023 prediction to predict February 2023
4. Repeat for 12 months

**Feature Engineering**:
- **Lagged Features**: Previous month's values
- **Cyclic Time**: Sin/Cos encoding of month (captures seasonality)
- **Standardization**: Features scaled using StandardScaler

### Error Handling

The frontend gracefully handles:
- API server not running
- Model not trained yet
- Network errors
- Invalid responses

Users see helpful error messages with instructions on how to resolve issues.

---

## Validation & Testing

### Verify Historical Data Viewer
1. Open application
2. Navigate to Historical Data Viewer
3. Select year "2013"
4. Verify data displays correctly
5. Check chart renders properly

### Verify Future Predictions
1. Ensure model is trained (`train_timeseries.bat`)
2. Start API server
3. Navigate to Future Prediction section
4. Verify predictions load
5. Check summary cards, chart, and table

---

## Files Created/Modified

### New Files
- `src/components/HistoricalDataViewer.astro`
- `src/components/FuturePrediction.astro`
- `src/scripts/historical-data.js`
- `src/scripts/future-prediction.js`
- `train_timeseries_model.py`
- `train_timeseries.bat`

### Modified Files
- `src/pages/index.astro` - Added new component imports and scripts
- `api/app.py` - Added `/predict/future` and `/historical/<year>` endpoints

---

## Maintenance

### Updating Historical Data
To add new historical data:
1. Update `data/Science-Garden-Monthly-Data.csv`
2. Update the dataset in `src/scripts/historical-data.js`
3. Retrain the model: `python train_timeseries_model.py`

### Retraining the Model
Retrain when:
- New historical data is available
- Model performance degrades
- Changing hyperparameters

Simply run:
```bash
train_timeseries.bat
```

---

## Troubleshooting

### "Predictions Unavailable" Error
**Cause**: Model hasn't been trained yet  
**Solution**: Run `train_timeseries.bat`

### "Unable to connect to API" Error
**Cause**: API server not running  
**Solution**: Start API server with `python api/app.py`

### Model Training Fails
**Cause**: Missing dependencies  
**Solution**: `pip install scikit-learn pandas numpy joblib`

### Chart Not Displaying
**Cause**: Chart.js not loaded  
**Solution**: Ensure Chart.js is included in base layout

---

## Future Enhancements

Potential improvements:
- Add confidence intervals to predictions
- Implement ensemble methods (combine multiple models)
- Add seasonal decomposition analysis
- Real-time model retraining
- User-selectable prediction horizons
- Export predictions to CSV
- Compare predictions vs actual data over time

---

## API Documentation

### GET /predict/future
Returns 12-month weather predictions.

**Response**: 200 OK
```json
{
  "success": true,
  "predictions": [...],
  "model_type": "Random Forest Time-Series",
  "note": "..."
}
```

**Error**: 404 Not Found (model not trained)
**Error**: 500 Internal Server Error

### GET /historical/<year>
Returns historical data for specified year.

**Parameters**:
- `year` (int): Year between 2012-2023

**Response**: 200 OK
```json
{
  "success": true,
  "year": 2022,
  "data": [...]
}
```

**Error**: 404 Not Found (year not available)

---

## Summary

Both features are now fully integrated into the PALAYAN application:

✅ **Historical Data Viewer**: Browse 12 years of historical weather data  
✅ **Future Prediction**: AI-powered 12-month weather forecast  
✅ **Non-Intrusive**: Existing features remain fully functional  
✅ **Well-Documented**: Comprehensive code comments and documentation  
✅ **Production-Ready**: Error handling, validation, and user feedback  

Position: Both features appear **above the Monte Carlo Simulation** section as requested.
