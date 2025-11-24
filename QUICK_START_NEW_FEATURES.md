# Quick Start Guide: Historical Data & Future Predictions

## 🚀 Getting Started in 3 Steps

### Step 1: Install Dependencies
```bash
pip install scikit-learn pandas numpy joblib
```

### Step 2: Train the Prediction Model
```bash
train_timeseries.bat
```
This will:
- Train 6 Random Forest models (one for each weather parameter)
- Validate using 2022 data
- Generate 12-month predictions
- Save all models and predictions to `models/` directory

**Expected Runtime**: 1-2 minutes

### Step 3: Start the Application
```bash
start_palayan.bat
```
Or manually:
```bash
# Terminal 1: Start API server
python api/app.py

# Terminal 2: Start Astro dev server
npm run dev
```

### Step 4: View the Features
Open browser to `http://localhost:4321`

Scroll down to find:
1. **Historical Data Viewer** - Select a year (2012-2023) to view historical data
2. **Future Prediction** - View AI-generated 12-month weather forecast

---

## 📊 Feature Overview

### Feature A: Historical Data Viewer
- **What**: Interactive viewer for 12 years of historical weather data (2012-2023)
- **How**: Select a year from dropdown to view monthly data
- **Shows**: Rainfall, Temperature (avg/max/min), Humidity, Wind Speed
- **Includes**: Data table, summary statistics, and interactive chart

### Feature B: Future Prediction
- **What**: AI-powered 12-month weather forecast
- **Model**: Random Forest Regressor with lagged features
- **Training**: Data up to 2021
- **Validation**: 2022 data (test set)
- **Predictions**: Next 12 months from December 2022
- **Shows**: Monthly forecasts with chart and detailed table

---

## 🔧 Troubleshooting

### "Predictions Unavailable" message?
➤ Run `train_timeseries.bat` to train the model first

### "Unable to connect to API" error?
➤ Ensure API server is running: `python api/app.py`

### Python package errors?
➤ Install requirements: `pip install scikit-learn pandas numpy joblib`

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `train_timeseries_model.py` | Model training script |
| `train_timeseries.bat` | Convenient training launcher |
| `api/app.py` | API endpoints (updated) |
| `src/components/HistoricalDataViewer.astro` | Historical data component |
| `src/components/FuturePrediction.astro` | Future prediction component |
| `models/future_predictions.json` | Generated predictions |

---

## 📖 Full Documentation

For detailed information, see: `docs/HISTORICAL_AND_FUTURE_PREDICTION_FEATURES.md`

---

## ✅ Verification Checklist

- [ ] Dependencies installed
- [ ] Model trained (`train_timeseries.bat` completed)
- [ ] Files exist in `models/` directory:
  - [ ] `ts_model_*.pkl` (6 files)
  - [ ] `ts_scaler.pkl`
  - [ ] `future_predictions.json`
- [ ] API server running on port 5000
- [ ] Application accessible at http://localhost:4321
- [ ] Historical Data Viewer displays data when year selected
- [ ] Future Prediction shows 12-month forecast

---

## 🎯 What's Next?

After setup, you can:
1. Browse historical weather patterns (2012-2023)
2. View AI predictions for the next 12 months
3. Compare predictions with actual historical trends
4. Use predictions for agricultural planning
5. Integrate with existing Monte Carlo simulation

Enjoy your enhanced PALAYAN application! 🌾
