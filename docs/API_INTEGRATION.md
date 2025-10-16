# PALAYAN API Integration Guide

## Overview

The PALAYAN system now supports both JavaScript-based and Python ML-based crop loss predictions. The frontend can seamlessly switch between models using the toggle in the UI.

## Architecture

```
Frontend (Astro.js)
├── WeatherForecast.astro        # Main UI component
├── weather-simulation.js       # Simulation logic with API integration
└── Model Toggle                # Switch between JS and Python models

Backend (Flask API)
├── app.py                      # Main Flask application
├── /predict endpoint           # ML prediction service
└── Rule-based fallback         # Backup when ML models unavailable
```

## API Endpoints

### Test Endpoint
```
GET http://localhost:5000/test
```
Response:
```json
{
  "status": "API is running"
}
```

### Prediction Endpoint
```
POST http://localhost:5000/predict
```

Request Body:
```json
{
  "rainfall": 150.5,
  "temperature": 29.2,
  "humidity": 78.5,
  "season": "wet",
  "tempRange": 8.0,
  "heatStress": 0,
  "droughtCond": 0,
  "elevation": 42,
  "farm_data": {
    "soil_type": "loam",
    "ndvi": 0.65
  }
}
```

Response:
```json
{
  "risk": 23.4,
  "modelType": "python_model",
  "confidenceScore": 0.89,
  "note": "Using calibrated Python model"
}
```

## Running the System

### 1. Start the API Server
```bash
# Option 1: Use the runner script
python run_api.py

# Option 2: Direct Flask execution
cd api
python app.py
```

### 2. Start the Frontend
```bash
npm run dev
```

### 3. Using the UI
1. Open http://localhost:4321 (or your Astro dev server URL)
2. Navigate to the "Crop Loss Risk Forecast" section
3. Toggle between "JavaScript Model" and "Python ML Model"
4. Click "Run Simulation" to see predictions

## Model Comparison

| Feature | JavaScript Model | Python ML Model |
|---------|------------------|-----------------|
| **Speed** | Instant | ~500ms |
| **Accuracy** | Rule-based estimates | ML-trained predictions |
| **Reliability** | Always available | Requires API server |
| **Customization** | Easy to modify | Requires model retraining |
| **Dependencies** | None | Flask, scikit-learn, numpy |

## API Integration Details

### Frontend Implementation
The `weather-simulation.js` script automatically:
- Detects if the ML toggle is enabled
- Makes API calls to `localhost:5000/predict`
- Falls back to JavaScript calculation if API is unavailable
- Shows which model was used in the results

### Backend Implementation
The Flask API:
- Loads pre-trained ML models if available
- Provides rule-based fallback predictions
- Handles CORS for frontend requests
- Returns consistent JSON responses

## Troubleshooting

### API Not Responding
1. Check if Flask server is running: `curl http://localhost:5000/test`
2. Verify Python dependencies: `pip install flask flask-cors joblib numpy`
3. Check console logs for error messages

### Model Toggle Not Working
1. Open browser console (F12)
2. Look for JavaScript errors or API connection issues
3. Verify the model indicator updates when toggling

### Predictions Seem Incorrect
1. The rule-based model provides reasonable estimates
2. ML models may need retraining with more data
3. Check if input parameters are in expected ranges

## Development Notes

- The API uses CORS to allow requests from any origin during development
- The JavaScript fallback ensures the system works even without the Python backend
- Model predictions are cached for 1000 Monte Carlo iterations to improve performance
- The system gracefully handles API failures and network issues

## Future Enhancements

1. **Real Weather Data**: Integrate with actual weather APIs
2. **Model Persistence**: Save/load different ML models
3. **Historical Analysis**: Compare predictions with actual outcomes
4. **Farm-Specific Models**: Train models for specific farm locations
5. **Real-time Updates**: WebSocket integration for live predictions
