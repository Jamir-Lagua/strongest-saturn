# Time-Series Model Training Guide

## Overview

The Training Page now includes a dedicated section for training the **Time-Series Weather Prediction Model**, which is completely separate from the main Rice Yield Prediction Model.

## Features Added

### 1. **Time-Series Model Training Panel**
Located in a new card section on the training page, featuring:

- **Model Information Display**:
  - Algorithm: Random Forest Regressor
  - Training Period: 2012-2021 (10 years)
  - Validation: 2022 test set
  - 6 target variables: RAINFALL, TMEAN, TMAX, TMIN, RH, WIND_SPEED
  - Features: Lagged (LAG1) + Seasonal (MONTH_SIN/COS) + Rolling Averages (3-month)
  - Validation metrics displayed (R² scores)

- **Training Controls**:
  - **Preset Horizons**: 12, 24, or 36 months
  - **Custom Horizon**: Enter any value 1-60 months
  - **Train Button**: Initiates full training pipeline
  - **Generate Button**: Regenerate predictions from existing models

- **Real-time Training Log**: 
  - Shows training progress with colored status messages
  - Displays validation metrics after training
  - Shows file save locations

- **Progress Bar**:
  - Visual indicator of training completion (0-100%)

### 2. **Backend API Endpoints**

Two new endpoints added to `api/app.py`:

#### `/api/train-timeseries` (POST)
Trains the time-series models with specified months_ahead.

**Request Body**:
```json
{
  "months_ahead": 36
}
```

**Response**:
```json
{
  "success": true,
  "months_ahead": 36,
  "validation": {
    "RAINFALL": {"rmse": 87.16, "mae": 67.52, "r2": 0.823},
    "TMEAN": {"rmse": 0.501, "mae": 0.383, "r2": 0.760},
    ...
  },
  "message": "Successfully trained models for 36 months ahead"
}
```

#### `/api/generate-predictions` (POST)
Regenerates predictions using existing trained models.

**Request Body**:
```json
{
  "months_ahead": 24
}
```

**Response**:
```json
{
  "success": true,
  "months_ahead": 24,
  "message": "Successfully generated 24 months of predictions"
}
```

### 3. **Frontend Integration**

The training page now automatically:
- Detects when training completes
- Reloads the Future Prediction component with new data
- Updates the UI to show success status
- Enables the "Generate Predictions" button after training

## How to Use

### Via Web Interface

1. **Navigate to Training Page**: `/training`

2. **Select Prediction Horizon**:
   - Click one of the preset buttons (12/24/36 months)
   - OR enter a custom value (1-60 months)

3. **Start Training**:
   - Click "Train Time-Series Model"
   - Watch the training log for progress
   - Wait ~30-60 seconds for completion

4. **View Results**:
   - Training log shows validation metrics
   - Future Prediction panel automatically refreshes
   - Models saved to `models/` directory

5. **Regenerate Predictions** (Optional):
   - Change the months_ahead selection
   - Click "Generate Predictions"
   - Faster than retraining (~5-10 seconds)

### Via Command Line

You can still train manually:

```powershell
# Train for 12 months
python train_timeseries_model.py 12

# Train for 36 months
python train_timeseries_model.py 36

# Or use batch files
.\train_timeseries_3years.bat
```

### Via API

Direct API calls (requires API server running):

```powershell
# Train model
curl -X POST http://localhost:5000/api/train-timeseries `
  -H "Content-Type: application/json" `
  -d '{"months_ahead": 36}'

# Generate predictions
curl -X POST http://localhost:5000/api/generate-predictions `
  -H "Content-Type: application/json" `
  -d '{"months_ahead": 24}'
```

## Files Modified

### Frontend
- `src/pages/training.astro` - Added Time-Series Training Panel UI
- `src/scripts/training.ts` - Added training control logic and API calls

### Backend
- `api/app.py` - Added `/api/train-timeseries` and `/api/generate-predictions` endpoints

## Output Files

After training, these files are created/updated in `models/`:

- `ts_model_rainfall.pkl` - Rainfall prediction model
- `ts_model_tmean.pkl` - Mean temperature model
- `ts_model_tmax.pkl` - Max temperature model
- `ts_model_tmin.pkl` - Min temperature model
- `ts_model_rh.pkl` - Relative humidity model
- `ts_model_wind_speed.pkl` - Wind speed model
- `ts_scaler.pkl` - StandardScaler for feature normalization
- `ts_features.pkl` - List of feature columns
- `future_predictions.json` - Generated predictions (consumed by frontend)
- `ts_validation_results.json` - Validation metrics from 2022 test set

## Training Process

The training follows these steps:

1. **Load Data**: Read `data/Science-Garden-Monthly-Data.csv` (2012-2023)
2. **Feature Engineering**:
   - Create LAG1 features (previous month's values)
   - Add MONTH_SIN and MONTH_COS (cyclical encoding)
   - Compute 3-month rolling averages
3. **Split Data**: Train on 2012-2021, test on 2022
4. **Train Models**: Separate Random Forest for each of 6 targets
5. **Validate**: Compute RMSE, MAE, R² on 2022 test set
6. **Generate Predictions**: Recursive forecasting for N months ahead
7. **Save Artifacts**: Models, scaler, features, predictions, validation results

## Validation Metrics (Expected)

Based on 2022 test data:

| Variable    | RMSE   | MAE    | R²    | Quality   |
|-------------|--------|--------|-------|-----------|
| RAINFALL    | 87.16  | 67.52  | 0.823 | Excellent |
| TMEAN       | 0.501  | 0.383  | 0.760 | Good      |
| TMAX        | 0.569  | 0.375  | 0.784 | Good      |
| TMIN        | 0.554  | 0.411  | 0.704 | Good      |
| RH          | 2.375  | 1.931  | 0.804 | Excellent |
| WIND_SPEED  | 0.218  | 0.104  | 0.378 | Fair      |

## Confidence Levels

Predictions have different confidence levels based on time horizon:

- **HIGH** (1-12 months): R² ~0.80, historical validation strong
- **MODERATE** (13-24 months): R² ~0.50-0.60, longer-term uncertainty
- **TREND** (25+ months): R² ~0.30-0.40, trend indication only

These badges are displayed in the Future Prediction table.

## Troubleshooting

### Error: "Unable to connect to API server"
- Ensure Flask API is running: `python api/app.py`
- Check port 5000 is not in use
- Verify firewall settings

### Error: "Training endpoint not found"
- API endpoints may not be loaded
- Restart the API server
- Fall back to command line: `python train_timeseries_model.py 36`

### Error: "Required model file not found"
- Click "Train Time-Series Model" first
- Models must be trained before generating predictions

### Training Takes Too Long
- Normal training time: 30-60 seconds
- API timeout: 5 minutes
- If timeout occurs, use command line instead

## Integration with Future Prediction

After training:
1. Models are saved to `models/` directory
2. Predictions saved to `models/future_predictions.json`
3. Future Prediction component reads this JSON file
4. Frontend automatically refreshes to show new predictions

## Best Practices

1. **Train First**: Always train before generating predictions
2. **Validate Metrics**: Check R² scores in the training log
3. **Choose Appropriate Horizon**: 12-24 months recommended for accuracy
4. **Monitor API**: Keep API server running for web training
5. **Backup Models**: Copy `models/` directory before retraining
6. **Update Data**: Add new monthly data to CSV for better predictions

## Next Steps

- Add scheduler for automatic monthly retraining
- Implement model versioning and rollback
- Add comparison charts (predicted vs. actual)
- Export predictions to CSV/Excel
- Email notifications when training completes

---

**Updated**: November 24, 2025  
**Author**: PALAYAN Development Team
