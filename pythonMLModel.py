from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import os

app = Flask(__name__)
CORS(app)  # Enable cross-origin requests

# Load the model and related files
try:
    model_path = os.path.join(os.path.dirname(__file__), 'models')
    model = joblib.load(os.path.join(model_path, 'palayan_rf_model.pkl'))
    scaler = joblib.load(os.path.join(model_path, 'palayan_scaler.pkl'))
    features = joblib.load(os.path.join(model_path, 'model_features.pkl'))
    print("Successfully loaded ML model and related files")
except Exception as e:
    print(f"Error loading model files: {e}")
    # Creating placeholder objects if loading fails
    model = None
    scaler = None
    features = ['RAINFALL', 'TMEAN', 'TMIN', 'TMAX', 'RH', 'TEMP_RANGE', 'NDVI', 'SOIL_TYPE']

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    print(f"Received prediction request: {data}")
    
    try:
        # Extract all inputs
        rainfall = data.get('rainfall', 0)
        temperature = data.get('temperature', 0)
        humidity = data.get('humidity', 0)
        season = data.get('season', 'dry')
        temp_range = data.get('tempRange', 8.0)
        heat_stress = data.get('heatStress', 0)
        drought_cond = data.get('droughtCond', 0)
        elevation = data.get('elevation', 42)
        
        # Extract farm data if available
        farm_data = data.get('farm_data')
        soil_type = farm_data.get('soil_type', 'unknown') if farm_data else 'unknown'
        ndvi = farm_data.get('ndvi', 0.5) if farm_data else 0.5
        
        # If model isn't loaded properly, use rule-based approach
        if model is None or scaler is None or features is None:
            return jsonify({
                'risk': rule_based_prediction(rainfall, temperature, humidity, season, soil_type, ndvi),
                'modelType': 'rule_based_fallback',
                'confidenceScore': 0.7,
                'note': 'Using rule-based model as ML model failed to load'
            })
        
        # Feature mapping - match your model's expected features
        feature_values = []
        
        for feature_name in features:
            if feature_name == 'RAINFALL':
                feature_values.append(rainfall)
            elif feature_name == 'TMEAN':
                feature_values.append(temperature)
            elif feature_name == 'TMIN':
                feature_values.append(temperature - (temp_range/2))
            elif feature_name == 'TMAX':
                feature_values.append(temperature + (temp_range/2))
            elif feature_name == 'RH':
                feature_values.append(humidity)
            elif feature_name == 'TEMP_RANGE':
                feature_values.append(temp_range)
            elif feature_name == 'NDVI':
                feature_values.append(ndvi)
            elif feature_name == 'SOIL_TYPE_clay' and soil_type == 'clay':
                feature_values.append(1)
            elif feature_name == 'SOIL_TYPE_loam' and soil_type == 'loam':
                feature_values.append(1)
            elif feature_name == 'SOIL_TYPE_sandy_loam' and soil_type == 'sandy_loam':
                feature_values.append(1)
            elif feature_name == 'SEASON_wet' and season == 'wet':
                feature_values.append(1)
            elif feature_name == 'SEASON_dry' and season == 'dry':
                feature_values.append(1)
            elif feature_name == 'ELEVATION':
                feature_values.append(elevation)
            elif feature_name.startswith('SOIL_TYPE_') or feature_name.startswith('SEASON_'):
                feature_values.append(0)  # For categorical columns not matching current values
            else:
                feature_values.append(0)  # Default for any unmatched features
        
        # Scale input features if needed
        if scaler:
            scaled_features = scaler.transform([feature_values])
        else:
            scaled_features = [feature_values]
            
        # Make prediction with model
        prediction = float(model.predict(scaled_features)[0])
        
        # Ensure prediction is within 0-100 range
        prediction = max(0, min(100, prediction))
        
        return jsonify({
            'risk': prediction,
            'modelType': 'random_forest',
            'confidenceScore': 0.89,
            'featuresUsed': [str(f) for f in features]
        })
    
    except Exception as e:
        print(f"Error making prediction: {e}")
        # Fallback to rule-based if any error occurs
        return jsonify({
            'risk': rule_based_prediction(
                data.get('rainfall', 0), 
                data.get('temperature', 0), 
                data.get('humidity', 0), 
                data.get('season', 'dry'),
                data.get('farm_data', {}).get('soil_type', 'unknown') if data.get('farm_data') else 'unknown',
                data.get('farm_data', {}).get('ndvi', 0.5) if data.get('farm_data') else 0.5
            ),
            'modelType': 'rule_based_fallback',
            'confidenceScore': 0.7,
            'error': str(e)
        })

def rule_based_prediction(rainfall, temperature, humidity, season, soil_type, ndvi):
    """Fallback rule-based model if ML model fails"""
    risk = 0
    
    # Rainfall risk factors
    if rainfall < 50: 
        risk += 40  # Severe drought
    elif rainfall < 100:
        risk += 25  # Moderate drought
    elif rainfall > 600:
        risk += 45  # Extreme flooding
    elif rainfall > 400:
        risk += 30  # Heavy rain
    elif rainfall > 300:
        risk += 15  # Above optimal
    elif rainfall < 150:
        risk += 10  # Below optimal
    
    # Temperature risk factors
    if temperature > 33:
        risk += 35  # Heat stress
    elif temperature > 31:
        risk += 20  # Above optimal
    elif temperature < 25:
        risk += 15  # Too cool
    
    # Humidity risk factors
    if humidity > 90:
        risk += 25  # Fungal disease risk
    elif humidity > 85:
        risk += 15  # High humidity
    elif humidity < 60:
        risk += 10  # Too dry
    
    # Season factors
    if season == 'wet':
        risk += 10  # Wet season has more weather hazards
    
    # Soil adjustments
    if soil_type == 'clay' and rainfall > 300:
        risk += 5  # Clay soil flooding risk
    elif soil_type == 'sandy_loam' and rainfall < 100:
        risk += 5  # Sandy soil drought risk
    
    # NDVI adjustment
    if ndvi < 0.4:
        risk += 10  # Poor vegetation health
    elif ndvi > 0.7:
        risk -= 5   # Good vegetation health
    
    # Ensure risk is between 0-100%
    return min(100, max(0, risk))

if __name__ == '__main__':
    port = 5000
    print(f"Starting PALAYAN ML API server on port {port}...")
    app.run(host='0.0.0.0', port=port, debug=True)