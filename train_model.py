import os
import sys
import argparse
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.preprocessing import MinMaxScaler
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import joblib

def log_message(message, web_mode=False):
    """Print a log message that can be parsed by the web interface"""
    if web_mode:
        print(message, flush=True)
    else:
        print(message)

def update_progress(percentage, status, web_mode=False):
    """Update the progress for web interface"""
    if web_mode:
        print(f"PROGRESS:{percentage}:{status}", flush=True)

def complete_training(model_path, accuracy, web_mode=False):
    """Signal training completion to web interface"""
    if web_mode:
        print(f"COMPLETE:{model_path}:{accuracy}", flush=True)

def main():
    # Parse command line arguments
    parser = argparse.ArgumentParser(description='Train the PALAYAN model')
    parser.add_argument('--trees', type=int, default=100, help='Number of trees in the random forest')
    parser.add_argument('--test_size', type=float, default=0.2, help='Proportion of data to use for testing')
    parser.add_argument('--tuning', type=str, default='true', help='Enable hyperparameter tuning')
    parser.add_argument('--web_mode', type=str, default='false', help='Output in format for web interface')
    parser.add_argument('--elevation', type=float, default=42.0, help='Default elevation in meters')
    
    args = parser.parse_args()
    
    num_trees = args.trees
    test_size = args.test_size
    enable_tuning = args.tuning.lower() == 'true'
    web_mode = args.web_mode.lower() == 'true'
    elevation = args.elevation
    
    # Start the training process
    log_message(f"Starting PALAYAN model training with {num_trees} trees", web_mode)
    log_message(f"Test size: {test_size*100}%", web_mode)
    log_message(f"Hyperparameter tuning: {'Enabled' if enable_tuning else 'Disabled'}", web_mode)
    log_message(f"Elevation: {elevation} meters", web_mode)
    
    # Step 1: Load and preprocess data
    update_progress(10, "Loading data", web_mode)
    log_message("Loading rice production and weather data...", web_mode)
    
    try:
        # Create models directory if it doesn't exist
        if not os.path.exists('models'):
            os.makedirs('models')
            log_message("Created models directory", web_mode)
        
        # Define data directory and file paths
        data_dir = os.path.join(os.path.dirname(__file__), 'data')
        processed_data_path = os.path.join(data_dir, 'processed_rice_data.csv')
        
        # Load data from the data directory
        if os.path.exists(processed_data_path):
            df = pd.read_csv(processed_data_path)
            log_message(f"Loaded dataset with {len(df)} rows and {len(df.columns)} columns", web_mode)
        else:
            log_message(f"Error: processed_rice_data.csv not found at {processed_data_path}. Please run data preprocessing first.", web_mode)
            if web_mode:
                sys.exit(1)
            return
        
        # Continue with your existing code for model training...
        # Step 2: Prepare features and target
        update_progress(20, "Preparing features", web_mode)
        
        # Define features and target
        features = [
            'RAINFALL', 'TMAX', 'TMIN', 'TMEAN', 'RH', 'WIND_SPEED', 'WIND_DIRECTION', 
            'elevation', 'TEMP_RANGE', 'HEAT_STRESS', 'DROUGHT_COND', 'SEASON'
        ]
        target = 'Rice_Yield'
        
        # Check if all features and target exist in the dataframe
        missing_columns = [col for col in features + [target] if col not in df.columns]
        if missing_columns:
            log_message(f"Error: Missing columns in dataset: {missing_columns}", web_mode)
            return
        
        X = df[features]
        y = df[target]
        
        # Step 3: Scale features
        update_progress(30, "Scaling features", web_mode)
        log_message("Scaling features...", web_mode)
        
        scaler = MinMaxScaler()
        X_scaled = scaler.fit_transform(X)
        
        # Step 4: Split data
        update_progress(40, "Splitting data", web_mode)
        log_message(f"Splitting data into {(1-test_size)*100}% training and {test_size*100}% testing...", web_mode)
        
        X_train, X_test, y_train, y_test = train_test_split(
            X_scaled, y, test_size=test_size, random_state=42
        )
        
        log_message(f"Training set size: {len(X_train)} samples", web_mode)
        log_message(f"Testing set size: {len(X_test)} samples", web_mode)
        
        # Step 5: Train model
        if enable_tuning:
            update_progress(50, "Tuning hyperparameters", web_mode)
            log_message("Performing hyperparameter tuning...", web_mode)
            
            # Define hyperparameter grid
            param_grid = {
                'n_estimators': [num_trees],
                'max_depth': [None, 10, 15, 20],
                'min_samples_split': [2, 5, 10],
                'min_samples_leaf': [1, 2, 4]
            }
            
            rf = RandomForestRegressor(random_state=42)
            grid_search = GridSearchCV(
                estimator=rf, 
                param_grid=param_grid,
                cv=5,
                n_jobs=-1,
                verbose=1 if not web_mode else 0
            )
            
            grid_search.fit(X_train, y_train)
            model = grid_search.best_estimator_
            
            log_message(f"Best parameters: {grid_search.best_params_}", web_mode)
        else:
            update_progress(50, "Training model", web_mode)
            log_message(f"Training Random Forest with {num_trees} trees...", web_mode)
            
            model = RandomForestRegressor(
                n_estimators=num_trees,
                random_state=42
            )
            model.fit(X_train, y_train)
        
        # Step 6: Evaluate model
        update_progress(70, "Evaluating model", web_mode)
        log_message("Evaluating model performance...", web_mode)
        
        y_pred = model.predict(X_test)
        
        # Calculate metrics
        mae = mean_absolute_error(y_test, y_pred)
        rmse = np.sqrt(mean_squared_error(y_test, y_pred))
        r2 = r2_score(y_test, y_pred)
        
        log_message(f"Mean Absolute Error: {mae:.2f}", web_mode)
        log_message(f"Root Mean Squared Error: {rmse:.2f}", web_mode)
        log_message(f"R² Score: {r2:.2f}", web_mode)
        
        # Calculate accuracy (using 1 - normalized MAE as a proxy for accuracy)
        max_yield = y.max()
        min_yield = y.min()
        normalized_mae = mae / (max_yield - min_yield)
        accuracy = (1 - normalized_mae) * 100
        
        log_message(f"Model accuracy: {accuracy:.2f}%", web_mode)
        
        # Step 7: Feature importance
        update_progress(80, "Analyzing feature importance", web_mode)
        log_message("Calculating feature importance...", web_mode)
        
        feature_importance = pd.DataFrame({
            'Feature': features,
            'Importance': model.feature_importances_
        })
        feature_importance = feature_importance.sort_values('Importance', ascending=False)
        
        log_message("Top 5 most important features:", web_mode)
        for i, (feature, importance) in enumerate(
            zip(feature_importance['Feature'][:5], feature_importance['Importance'][:5])
        ):
            log_message(f"{i+1}. {feature}: {importance:.4f}", web_mode)
        
        # Step 8: Save model
        update_progress(90, "Saving model", web_mode)
        log_message("Saving model and scaler...", web_mode)
        
        model_dir = "models"
        model_path = f"{model_dir}/palayan_rf_model.pkl"
        scaler_path = f"{model_dir}/palayan_scaler.pkl"
        features_path = f"{model_dir}/model_features.pkl"
        
        joblib.dump(model, model_path)
        joblib.dump(scaler, scaler_path)
        joblib.dump(features, features_path)
        
        log_message(f"Model saved to {model_path}", web_mode)
        log_message(f"Scaler saved to {scaler_path}", web_mode)
        log_message(f"Feature list saved to {features_path}", web_mode)
        
        # Signal completion
        update_progress(100, "Complete", web_mode)
        complete_training(model_path, f"{accuracy:.2f}", web_mode)
        
    except Exception as e:
        log_message(f"Error during training: {str(e)}", web_mode)
        if web_mode:
            sys.exit(1)
        return

if __name__ == "__main__":
    main()