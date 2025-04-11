from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import pandas as pd
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Load models
model_dir = os.path.join(os.path.dirname(__file__), '..', 'models')
try:
    model = joblib.load(os.path.join(model_dir, 'palayan_rf_model.pkl'))
    scaler = joblib.load(os.path.join(model_dir, 'palayan_scaler.pkl'))
    features = joblib.load(os.path.join(model_dir, 'model_features.pkl'))
    print("Model loaded successfully!")
except Exception as e:
    print(f"Error loading model: {e}")
    # Fallback to default features if model files not found
    features = ['RAINFALL', 'TMAX', 'TMIN', 'TMEAN', 'RH', 'WIND_SPEED', 'WIND_DIRECTION', 
                'elevation', 'TEMP_RANGE', 'HEAT_STRESS', 'DROUGHT_COND', 'SEASON']
    model = None
    scaler = None

@app.route('/api/predict', methods=['POST'])
def predict():
    data = request.json
    print(f"Received prediction request: {data}")
    
    # If model isn't loaded, use rule-based fallback
    if model is None:
        fallback_prediction = calculate_crop_loss_risk(
            data.get('rainfall', 200),
            data.get('temperature', 28),
            data.get('humidity', 75),
            data.get('season', 'wet')
        )
        return jsonify({
            'prediction': float(fallback_prediction),
            'confidence_interval': 5.0,
            'method': 'rule-based-fallback',
            'feature_importance': {
                'rainfall': 0.254,
                'temperature': 0.228,
                'season': 0.195,
                'humidity': 0.142,
                'windSpeed': 0.081,
                'elevation': 0.063,
                'heatStress': 0.037
            }
        })
    
    # Process input data for the model
    processed_data = preprocess_input(data)
    
    # Make prediction
    prediction = model.predict(processed_data)[0]
    
    # Calculate confidence interval based on model
    # In a production app, this would be more sophisticated
    confidence_interval = 5.0
    
    # Get feature importance
    if hasattr(model, 'feature_importances_'):
        feature_importance = dict(zip(features, model.feature_importances_))
    else:
        feature_importance = {
            'rainfall': 0.254,
            'temperature': 0.228,
            'season': 0.195,
            'humidity': 0.142,
            'windSpeed': 0.081,
            'elevation': 0.063,
            'heatStress': 0.037
        }
    
    # Return prediction
    return jsonify({
        'prediction': float(prediction),
        'confidence_interval': confidence_interval,
        'method': 'model-prediction',
        'feature_importance': feature_importance
    })

def preprocess_input(data):
    """Process the input data to match the model's expected format"""
    # Extract needed values
    rainfall = data.get('rainfall', 200)
    tmax = data.get('temperature', 28)  # Using this as max temp
    tmin = tmax - 8  # Approximate min temp based on typical daily range
    tmean = (tmax + tmin) / 2
    humidity = data.get('humidity', 75)
    wind_speed = data.get('windSpeed', 1)
    wind_direction = 220  # Default value
    elevation = 42  # Default for Laguna
    
    # Calculate derived features
    temp_range = tmax - tmin
    heat_stress = 1 if tmax > 35 else 0
    drought_cond = 1 if rainfall < 100 and tmax > 33 else 0
    
    # Get season (1 for wet, 0 for dry)
    season_numeric = 1 if data.get('season', 'wet') == 'wet' else 0
    
    # Create input array
    input_data = np.array([
        rainfall, tmax, tmin, tmean, humidity, wind_speed, wind_direction,
        elevation, temp_range, heat_stress, drought_cond, season_numeric
    ]).reshape(1, -1)
    
    # Scale input if scaler is available
    if scaler is not None:
        input_data = scaler.transform(input_data)
    
    return input_data

def calculate_crop_loss_risk(rainfall, temperature, humidity, season):
    """Fallback function if model isn't available"""
    risk = 0
    
    # Rainfall risk factors
    if rainfall < 50: # Severe drought
        risk += 40
    elif rainfall < 100: # Moderate drought
        risk += 25
    elif rainfall > 600: # Extreme flooding
        risk += 45
    elif rainfall > 400: # Heavy rain
        risk += 30
    elif rainfall > 300: # Above optimal
        risk += 15
    elif rainfall < 150: # Below optimal
        risk += 10
    
    # Temperature risk factors
    if temperature > 33: # Heat stress
        risk += 35
    elif temperature > 31: # Above optimal
        risk += 20
    elif temperature < 25: # Too cool
        risk += 15
    
    # Humidity risk factors
    if humidity > 90: # Very high humidity
        risk += 25 # Fungal disease risk
    elif humidity > 85: # High humidity
        risk += 15
    elif humidity < 60: # Too dry
        risk += 10
    
    # Season factors
    if season == 'wet':
        risk += 10 # Wet season has more weather hazards
    
    # Apply some randomness to the base risk
    risk = risk * (0.9 + np.random.random() * 0.2)
    
    # Ensure risk is between 0-100%
    return min(100, max(0, risk))

if __name__ == '__main__':
    app.run(debug=True, port=5000)