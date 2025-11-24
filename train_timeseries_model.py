"""
Time-Series Weather Prediction Model
Trains a Random Forest Regressor using lagged features to predict future weather conditions.
Training: Data up to end of 2021
Validation: 2022 data used as test set
Prediction: Next 12 months from last known data point
"""

import os
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
import joblib
import json
from datetime import datetime, timedelta

# Load the historical data
def load_data(csv_path='data/Science-Garden-Monthly-Data.csv'):
    """Load and prepare the historical weather data."""
    df = pd.read_csv(csv_path)
    
    # Create date column for better handling
    df['DATE'] = pd.to_datetime(df[['YEAR', 'MONTH']].assign(DAY=1))
    
    # Sort by date
    df = df.sort_values('DATE').reset_index(drop=True)
    
    return df

def create_lagged_features(df, lag=1):
    """
    Create lagged features for time series prediction.
    Each month's prediction uses the previous month's data.
    
    Args:
        df: DataFrame with weather data
        lag: Number of months to lag (default=1)
    
    Returns:
        DataFrame with lagged features
    """
    # Features to use for prediction
    feature_cols = ['RAINFALL', 'TMEAN', 'TMAX', 'TMIN', 'RH', 'WIND_SPEED']
    
    # Create lagged features
    for col in feature_cols:
        df[f'{col}_LAG{lag}'] = df[col].shift(lag)
    
    # Add seasonal features (month as cyclical)
    df['MONTH_SIN'] = np.sin(2 * np.pi * df['MONTH'] / 12)
    df['MONTH_COS'] = np.cos(2 * np.pi * df['MONTH'] / 12)
    
    # Add rolling averages for more stable predictions (especially for wind speed)
    for col in feature_cols:
        df[f'{col}_ROLL3'] = df[col].rolling(window=3, min_periods=1).mean()
    
    # Remove rows with NaN (first row after lagging)
    df = df.dropna()
    
    return df

def train_prediction_model(save_dir='models'):
    """
    Train the time-series prediction model.
    
    Training data: Up to end of 2021
    Test data: 2022 (for validation)
    """
    print("=" * 60)
    print("Time-Series Weather Prediction Model Training")
    print("=" * 60)
    
    # Load data
    print("\n[1/6] Loading historical data...")
    df = load_data()
    print(f"   Total records: {len(df)} months ({df['YEAR'].min()}-{df['YEAR'].max()})")
    
    # Create lagged features
    print("\n[2/6] Creating lagged features...")
    df_lagged = create_lagged_features(df, lag=1)
    print(f"   Features created. Records after lagging: {len(df_lagged)}")
    
    # Split data: Train (up to 2021), Test (2022)
    print("\n[3/6] Splitting data...")
    train_df = df_lagged[df_lagged['YEAR'] <= 2021].copy()
    test_df = df_lagged[df_lagged['YEAR'] == 2022].copy()
    
    print(f"   Training set: {len(train_df)} months (up to Dec 2021)")
    print(f"   Test set: {len(test_df)} months (2022)")
    
    # Define features and targets
    feature_cols = [col for col in df_lagged.columns if 'LAG' in col or 'SIN' in col or 'COS' in col or 'ROLL' in col]
    target_cols = ['RAINFALL', 'TMEAN', 'TMAX', 'TMIN', 'RH', 'WIND_SPEED']
    
    X_train = train_df[feature_cols]
    y_train = train_df[target_cols]
    
    X_test = test_df[feature_cols]
    y_test = test_df[target_cols]
    
    print(f"   Feature columns: {feature_cols}")
    print(f"   Target columns: {target_cols}")
    
    # Scale features
    print("\n[4/6] Scaling features...")
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Train models for each target variable
    print("\n[5/6] Training Random Forest models...")
    models = {}
    predictions = {}
    metrics = {}
    
    for target in target_cols:
        print(f"\n   Training model for {target}...")
        
        # Special handling for WIND_SPEED (mostly constant)
        if target == 'WIND_SPEED':
            # Use a simpler model with different hyperparameters for wind speed
            print(f"      Using optimized parameters for wind speed (low variance data)...")
            model = RandomForestRegressor(
                n_estimators=200,  # More trees for low-variance data
                max_depth=5,       # Shallower trees
                min_samples_split=2,
                min_samples_leaf=1,
                max_features='sqrt',  # Reduce overfitting
                random_state=42,
                n_jobs=-1
            )
        else:
            # Standard Random Forest for other weather parameters
            model = RandomForestRegressor(
                n_estimators=100,
                max_depth=10,
                min_samples_split=5,
                min_samples_leaf=2,
                random_state=42,
                n_jobs=-1
            )
        
        model.fit(X_train_scaled, train_df[target])
        
        # Make predictions on test set
        y_pred = model.predict(X_test_scaled)
        y_true = test_df[target].values
        
        # Calculate metrics
        mse = mean_squared_error(y_true, y_pred)
        rmse = np.sqrt(mse)
        mae = mean_absolute_error(y_true, y_pred)
        r2 = r2_score(y_true, y_pred)
        
        models[target] = model
        predictions[target] = y_pred
        metrics[target] = {
            'RMSE': rmse,
            'MAE': mae,
            'R2': r2
        }
        
        print(f"      RMSE: {rmse:.3f}")
        print(f"      MAE: {mae:.3f}")
        print(f"      R²: {r2:.3f}")
    
    # Save models
    print("\n[6/6] Saving models...")
    os.makedirs(save_dir, exist_ok=True)
    
    for target, model in models.items():
        model_path = os.path.join(save_dir, f'ts_model_{target.lower()}.pkl')
        joblib.dump(model, model_path)
        print(f"   Saved: {model_path}")
    
    # Save scaler
    scaler_path = os.path.join(save_dir, 'ts_scaler.pkl')
    joblib.dump(scaler, scaler_path)
    print(f"   Saved: {scaler_path}")
    
    # Save feature names
    features_path = os.path.join(save_dir, 'ts_features.pkl')
    joblib.dump(feature_cols, features_path)
    print(f"   Saved: {features_path}")
    
    # Save validation results
    validation_results = {
        'test_year': 2022,
        'metrics': metrics,
        'feature_cols': feature_cols,
        'target_cols': target_cols,
        'training_date': datetime.now().isoformat()
    }
    
    results_path = os.path.join(save_dir, 'ts_validation_results.json')
    with open(results_path, 'w') as f:
        json.dump(validation_results, f, indent=2)
    print(f"   Saved: {results_path}")
    
    # Display validation summary
    print("\n" + "=" * 60)
    print("VALIDATION RESULTS (2022 Test Set)")
    print("=" * 60)
    for target, metric in metrics.items():
        print(f"\n{target}:")
        print(f"   RMSE: {metric['RMSE']:.3f}")
        print(f"   MAE:  {metric['MAE']:.3f}")
        print(f"   R²:   {metric['R2']:.3f}")
    
    print("\n" + "=" * 60)
    print("Model training complete!")
    print("=" * 60)
    
    return models, scaler, feature_cols, metrics

def predict_future(models, scaler, feature_cols, last_data, months_ahead=12):
    """
    Predict future weather conditions using the trained models.
    
    Args:
        models: Dictionary of trained models for each target
        scaler: Fitted StandardScaler
        feature_cols: List of feature column names
        last_data: Dictionary with last known data point
        months_ahead: Number of months to predict
    
    Returns:
        DataFrame with predictions
    """
    predictions = []
    current_data = last_data.copy()
    
    for i in range(months_ahead):
        # Calculate next month
        current_month = (current_data['MONTH'] % 12) + 1
        current_year = current_data['YEAR'] + (1 if current_month == 1 else 0)
        
        # Create features for prediction
        features = {
            'RAINFALL_LAG1': current_data['RAINFALL'],
            'TMEAN_LAG1': current_data['TMEAN'],
            'TMAX_LAG1': current_data['TMAX'],
            'TMIN_LAG1': current_data['TMIN'],
            'RH_LAG1': current_data['RH'],
            'WIND_SPEED_LAG1': current_data['WIND_SPEED'],
            'MONTH_SIN': np.sin(2 * np.pi * current_month / 12),
            'MONTH_COS': np.cos(2 * np.pi * current_month / 12),
            # Rolling averages (use current values as approximation)
            'RAINFALL_ROLL3': current_data.get('RAINFALL_ROLL3', current_data['RAINFALL']),
            'TMEAN_ROLL3': current_data.get('TMEAN_ROLL3', current_data['TMEAN']),
            'TMAX_ROLL3': current_data.get('TMAX_ROLL3', current_data['TMAX']),
            'TMIN_ROLL3': current_data.get('TMIN_ROLL3', current_data['TMIN']),
            'RH_ROLL3': current_data.get('RH_ROLL3', current_data['RH']),
            'WIND_SPEED_ROLL3': current_data.get('WIND_SPEED_ROLL3', current_data['WIND_SPEED'])
        }
        
        # Create feature array in correct order
        X = np.array([[features.get(col, 0) for col in feature_cols]])
        X_scaled = scaler.transform(X)
        
        # Predict each target
        prediction = {
            'YEAR': current_year,
            'MONTH': current_month
        }
        
        for target, model in models.items():
            pred_value = model.predict(X_scaled)[0]
            
            # Apply reasonable bounds
            if target == 'RAINFALL':
                pred_value = max(0, pred_value)  # No negative rainfall
            elif target in ['TMEAN', 'TMAX', 'TMIN']:
                pred_value = max(20, min(40, pred_value))  # Temperature bounds
            elif target == 'RH':
                pred_value = max(40, min(100, pred_value))  # Humidity bounds
            elif target == 'WIND_SPEED':
                pred_value = max(0, pred_value)  # No negative wind speed
            
            prediction[target] = pred_value
        
        predictions.append(prediction)
        
        # Update current_data for next iteration (recurrent forecasting)
        # Update rolling averages (simple moving average of last 3 predictions)
        if i >= 2:
            rainfall_roll3 = np.mean([predictions[i-2]['RAINFALL'], predictions[i-1]['RAINFALL'], prediction['RAINFALL']])
            tmean_roll3 = np.mean([predictions[i-2]['TMEAN'], predictions[i-1]['TMEAN'], prediction['TMEAN']])
            tmax_roll3 = np.mean([predictions[i-2]['TMAX'], predictions[i-1]['TMAX'], prediction['TMAX']])
            tmin_roll3 = np.mean([predictions[i-2]['TMIN'], predictions[i-1]['TMIN'], prediction['TMIN']])
            rh_roll3 = np.mean([predictions[i-2]['RH'], predictions[i-1]['RH'], prediction['RH']])
            wind_roll3 = np.mean([predictions[i-2]['WIND_SPEED'], predictions[i-1]['WIND_SPEED'], prediction['WIND_SPEED']])
        elif i == 1:
            rainfall_roll3 = np.mean([current_data['RAINFALL'], prediction['RAINFALL']])
            tmean_roll3 = np.mean([current_data['TMEAN'], prediction['TMEAN']])
            tmax_roll3 = np.mean([current_data['TMAX'], prediction['TMAX']])
            tmin_roll3 = np.mean([current_data['TMIN'], prediction['TMIN']])
            rh_roll3 = np.mean([current_data['RH'], prediction['RH']])
            wind_roll3 = np.mean([current_data['WIND_SPEED'], prediction['WIND_SPEED']])
        else:
            rainfall_roll3 = prediction['RAINFALL']
            tmean_roll3 = prediction['TMEAN']
            tmax_roll3 = prediction['TMAX']
            tmin_roll3 = prediction['TMIN']
            rh_roll3 = prediction['RH']
            wind_roll3 = prediction['WIND_SPEED']
        
        current_data = {
            'YEAR': current_year,
            'MONTH': current_month,
            'RAINFALL': prediction['RAINFALL'],
            'TMEAN': prediction['TMEAN'],
            'TMAX': prediction['TMAX'],
            'TMIN': prediction['TMIN'],
            'RH': prediction['RH'],
            'WIND_SPEED': prediction['WIND_SPEED'],
            'RAINFALL_ROLL3': rainfall_roll3,
            'TMEAN_ROLL3': tmean_roll3,
            'TMAX_ROLL3': tmax_roll3,
            'TMIN_ROLL3': tmin_roll3,
            'RH_ROLL3': rh_roll3,
            'WIND_SPEED_ROLL3': wind_roll3
        }
    
    return pd.DataFrame(predictions)

def generate_future_predictions(save_dir='models', months_ahead=12):
    """
    Generate and save future predictions.
    """
    print("\n" + "=" * 60)
    print("Generating Future Predictions")
    print("=" * 60)
    
    # Load models
    print("\n[1/3] Loading trained models...")
    models = {}
    target_cols = ['RAINFALL', 'TMEAN', 'TMAX', 'TMIN', 'RH', 'WIND_SPEED']
    
    for target in target_cols:
        model_path = os.path.join(save_dir, f'ts_model_{target.lower()}.pkl')
        models[target] = joblib.load(model_path)
    
    scaler = joblib.load(os.path.join(save_dir, 'ts_scaler.pkl'))
    feature_cols = joblib.load(os.path.join(save_dir, 'ts_features.pkl'))
    print("   Models loaded successfully")
    
    # Get last known data point (December 2022)
    print("\n[2/3] Preparing last known data point...")
    df = load_data()
    df_last = df[df['YEAR'] == 2022].tail(3)  # Get last 3 months for rolling average
    last_row = df_last.iloc[-1]
    
    # Calculate rolling averages from actual data
    rainfall_roll3 = df_last['RAINFALL'].mean()
    tmean_roll3 = df_last['TMEAN'].mean()
    tmax_roll3 = df_last['TMAX'].mean()
    tmin_roll3 = df_last['TMIN'].mean()
    rh_roll3 = df_last['RH'].mean()
    wind_roll3 = df_last['WIND_SPEED'].mean()
    
    last_data = {
        'YEAR': int(last_row['YEAR']),
        'MONTH': int(last_row['MONTH']),
        'RAINFALL': float(last_row['RAINFALL']),
        'TMEAN': float(last_row['TMEAN']),
        'TMAX': float(last_row['TMAX']),
        'TMIN': float(last_row['TMIN']),
        'RH': float(last_row['RH']),
        'WIND_SPEED': float(last_row['WIND_SPEED']),
        'RAINFALL_ROLL3': float(rainfall_roll3),
        'TMEAN_ROLL3': float(tmean_roll3),
        'TMAX_ROLL3': float(tmax_roll3),
        'TMIN_ROLL3': float(tmin_roll3),
        'RH_ROLL3': float(rh_roll3),
        'WIND_SPEED_ROLL3': float(wind_roll3)
    }
    
    print(f"   Last data point: {last_data['YEAR']}-{last_data['MONTH']:02d}")
    
    # Generate predictions
    print(f"\n[3/3] Predicting next {months_ahead} months...")
    predictions_df = predict_future(models, scaler, feature_cols, last_data, months_ahead)
    
    # Save predictions
    predictions_path = os.path.join(save_dir, 'future_predictions.json')
    predictions_df.to_json(predictions_path, orient='records', indent=2)
    print(f"   Saved: {predictions_path}")
    
    # Display predictions
    print("\n" + "=" * 60)
    print("FUTURE PREDICTIONS")
    print("=" * 60)
    print(predictions_df.to_string(index=False))
    
    print("\n" + "=" * 60)
    print("Future predictions complete!")
    print("=" * 60)
    
    return predictions_df

if __name__ == '__main__':
    import sys
    
    # Check for command line argument for months_ahead
    months_ahead = 12  # Default: 12 months
    if len(sys.argv) > 1:
        try:
            months_ahead = int(sys.argv[1])
            if months_ahead < 1 or months_ahead > 60:
                print("Warning: months_ahead should be between 1-60. Using 12.")
                months_ahead = 12
        except ValueError:
            print("Warning: Invalid months_ahead argument. Using 12.")
    
    # Train the model
    models, scaler, feature_cols, metrics = train_prediction_model()
    
    # Generate future predictions
    predictions = generate_future_predictions(months_ahead=months_ahead)
