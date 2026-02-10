"""
Time-Series Cross-Validation for Weather Prediction Models

This script performs time-series cross-validation to evaluate model performance
across different temporal splits, providing robust accuracy estimates.

Usage:
    python cross_validate_timeseries.py [--n-splits 5] [--months-ahead 12]
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
from sklearn.model_selection import TimeSeriesSplit
import json
import argparse
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

# Feature columns
FEATURE_COLS = [
    'RAINFALL_LAG1', 'TMEAN_LAG1', 'TMAX_LAG1', 'TMIN_LAG1', 'RH_LAG1', 'WIND_SPEED_LAG1',
    'MONTH_SIN', 'MONTH_COS',
    'RAINFALL_ROLL3', 'TMEAN_ROLL3', 'TMAX_ROLL3', 'TMIN_ROLL3', 'RH_ROLL3', 'WIND_SPEED_ROLL3'
]

# Target columns
TARGET_COLS = ['RAINFALL', 'TMEAN', 'TMAX', 'TMIN', 'RH', 'WIND_SPEED']

def load_and_prepare_data():
    """Load and prepare the dataset for cross-validation"""
    print("Loading data...")
    df = pd.read_csv('data/processed_rice_data.csv')
    
    # Check if we have YEAR and MONTH columns, or need to create DATE
    if 'DATE' not in df.columns and 'YEAR' in df.columns and 'MONTH' in df.columns:
        # Create DATE from YEAR and MONTH
        df['DATE'] = pd.to_datetime(df[['YEAR', 'MONTH']].assign(DAY=1))
    elif 'DATE' in df.columns:
        df['DATE'] = pd.to_datetime(df['DATE'])
    else:
        raise ValueError("Dataset must have either 'DATE' column or both 'YEAR' and 'MONTH' columns")
    
    df = df.sort_values('DATE').reset_index(drop=True)
    
    # Ensure MONTH and YEAR columns exist
    if 'MONTH' not in df.columns:
        df['MONTH'] = df['DATE'].dt.month
    if 'YEAR' not in df.columns:
        df['YEAR'] = df['DATE'].dt.year
    
    # Create cyclical month features
    df['MONTH_SIN'] = np.sin(2 * np.pi * df['MONTH'] / 12)
    df['MONTH_COS'] = np.cos(2 * np.pi * df['MONTH'] / 12)
    
    # Create lagged features (previous month)
    for col in TARGET_COLS:
        df[f'{col}_LAG1'] = df[col].shift(1)
    
    # Create rolling features (3-month average)
    for col in TARGET_COLS:
        df[f'{col}_ROLL3'] = df[col].rolling(window=3, min_periods=1).mean()
    
    # Drop rows with NaN values
    df = df.dropna()
    
    print(f"Dataset shape: {df.shape}")
    print(f"Date range: {df['DATE'].min()} to {df['DATE'].max()}")
    
    return df

def time_series_cross_validation(df, n_splits=5, test_size=12):
    """
    Perform time-series cross-validation
    
    Args:
        df: DataFrame with features and targets
        n_splits: Number of CV splits
        test_size: Number of months to use for testing in each split
    
    Returns:
        Dictionary with cross-validation results
    """
    print(f"\n{'='*60}")
    print(f"TIME-SERIES CROSS-VALIDATION")
    print(f"{'='*60}")
    print(f"Number of splits: {n_splits}")
    print(f"Test size: {test_size} months")
    print(f"{'='*60}\n")
    
    # Initialize TimeSeriesSplit
    tscv = TimeSeriesSplit(n_splits=n_splits, test_size=test_size)
    
    # Store results for each target variable
    cv_results = {target: {'rmse': [], 'mae': [], 'r2': [], 'splits': []} for target in TARGET_COLS}
    
    fold = 1
    for train_idx, test_idx in tscv.split(df):
        print(f"\nFold {fold}/{n_splits}")
        print("-" * 40)
        
        # Split data
        train_df = df.iloc[train_idx]
        test_df = df.iloc[test_idx]
        
        train_start = train_df['DATE'].min()
        train_end = train_df['DATE'].max()
        test_start = test_df['DATE'].min()
        test_end = test_df['DATE'].max()
        
        print(f"Train: {train_start.strftime('%Y-%m')} to {train_end.strftime('%Y-%m')} ({len(train_df)} samples)")
        print(f"Test:  {test_start.strftime('%Y-%m')} to {test_end.strftime('%Y-%m')} ({len(test_df)} samples)")
        
        # Train and evaluate each target variable
        for target in TARGET_COLS:
            X_train = train_df[FEATURE_COLS]
            y_train = train_df[target]
            X_test = test_df[FEATURE_COLS]
            y_test = test_df[target]
            
            # Train model
            model = RandomForestRegressor(
                n_estimators=100,
                max_depth=10,
                min_samples_split=5,
                min_samples_leaf=2,
                random_state=42,
                n_jobs=-1
            )
            model.fit(X_train, y_train)
            
            # Make predictions
            y_pred = model.predict(X_test)
            
            # Calculate metrics
            rmse = np.sqrt(mean_squared_error(y_test, y_pred))
            mae = mean_absolute_error(y_test, y_pred)
            r2 = r2_score(y_test, y_pred)
            
            # Store results
            cv_results[target]['rmse'].append(rmse)
            cv_results[target]['mae'].append(mae)
            cv_results[target]['r2'].append(r2)
            cv_results[target]['splits'].append({
                'fold': fold,
                'train_start': train_start.strftime('%Y-%m'),
                'train_end': train_end.strftime('%Y-%m'),
                'test_start': test_start.strftime('%Y-%m'),
                'test_end': test_end.strftime('%Y-%m'),
                'rmse': float(rmse),
                'mae': float(mae),
                'r2': float(r2)
            })
            
            print(f"  {target:12s}: RMSE={rmse:7.3f}, MAE={mae:7.3f}, R²={r2:6.3f}")
        
        fold += 1
    
    return cv_results

def calculate_summary_statistics(cv_results):
    """Calculate mean and standard deviation of metrics across folds"""
    print(f"\n{'='*60}")
    print(f"CROSS-VALIDATION SUMMARY STATISTICS")
    print(f"{'='*60}\n")
    
    summary = {}
    
    print(f"{'Variable':<12} {'Metric':<6} {'Mean':<10} {'Std':<10} {'Min':<10} {'Max':<10}")
    print("-" * 60)
    
    for target in TARGET_COLS:
        rmse_array = np.array(cv_results[target]['rmse'])
        mae_array = np.array(cv_results[target]['mae'])
        r2_array = np.array(cv_results[target]['r2'])
        
        summary[target] = {
            'rmse_mean': float(rmse_array.mean()),
            'rmse_std': float(rmse_array.std()),
            'rmse_min': float(rmse_array.min()),
            'rmse_max': float(rmse_array.max()),
            'mae_mean': float(mae_array.mean()),
            'mae_std': float(mae_array.std()),
            'mae_min': float(mae_array.min()),
            'mae_max': float(mae_array.max()),
            'r2_mean': float(r2_array.mean()),
            'r2_std': float(r2_array.std()),
            'r2_min': float(r2_array.min()),
            'r2_max': float(r2_array.max())
        }
        
        print(f"{target:<12} RMSE   {rmse_array.mean():10.3f} {rmse_array.std():10.3f} {rmse_array.min():10.3f} {rmse_array.max():10.3f}")
        print(f"{target:<12} MAE    {mae_array.mean():10.3f} {mae_array.std():10.3f} {mae_array.min():10.3f} {mae_array.max():10.3f}")
        print(f"{target:<12} R²     {r2_array.mean():10.3f} {r2_array.std():10.3f} {r2_array.min():10.3f} {r2_array.max():10.3f}")
        print("-" * 60)
    
    return summary

def assess_model_stability(cv_results):
    """Assess model stability based on variance across folds"""
    print(f"\n{'='*60}")
    print(f"MODEL STABILITY ASSESSMENT")
    print(f"{'='*60}\n")
    
    print(f"{'Variable':<12} {'R² Std':<10} {'Assessment':<20}")
    print("-" * 60)
    
    stability_report = {}
    
    for target in TARGET_COLS:
        r2_std = np.array(cv_results[target]['r2']).std()
        
        if r2_std < 0.05:
            assessment = "Excellent Stability"
        elif r2_std < 0.10:
            assessment = "Good Stability"
        elif r2_std < 0.15:
            assessment = "Moderate Stability"
        else:
            assessment = "Poor Stability"
        
        stability_report[target] = {
            'r2_std': float(r2_std),
            'assessment': assessment
        }
        
        print(f"{target:<12} {r2_std:10.3f} {assessment:<20}")
    
    return stability_report

def save_results(cv_results, summary, stability_report):
    """Save cross-validation results to JSON file"""
    output = {
        'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        'cv_type': 'TimeSeriesSplit',
        'detailed_results': cv_results,
        'summary_statistics': summary,
        'stability_assessment': stability_report
    }
    
    output_path = 'models/cv_timeseries_results.json'
    with open(output_path, 'w') as f:
        json.dump(output, f, indent=2)
    
    print(f"\n{'='*60}")
    print(f"Results saved to: {output_path}")
    print(f"{'='*60}\n")

def main():
    parser = argparse.ArgumentParser(description='Time-Series Cross-Validation for Weather Models')
    parser.add_argument('--n-splits', type=int, default=5, help='Number of CV splits (default: 5)')
    parser.add_argument('--test-size', type=int, default=12, help='Test size in months (default: 12)')
    args = parser.parse_args()
    
    print(f"\n{'='*60}")
    print(f"TIME-SERIES MODEL CROSS-VALIDATION")
    print(f"{'='*60}\n")
    
    # Load data
    df = load_and_prepare_data()
    
    # Perform cross-validation
    cv_results = time_series_cross_validation(df, n_splits=args.n_splits, test_size=args.test_size)
    
    # Calculate summary statistics
    summary = calculate_summary_statistics(cv_results)
    
    # Assess model stability
    stability_report = assess_model_stability(cv_results)
    
    # Save results
    save_results(cv_results, summary, stability_report)
    
    print("\nCross-validation complete!")
    print("\nKey Findings:")
    print("-" * 40)
    for target in TARGET_COLS:
        r2_mean = summary[target]['r2_mean']
        r2_std = summary[target]['r2_std']
        print(f"{target:12s}: R² = {r2_mean:.3f} ± {r2_std:.3f}")

if __name__ == '__main__':
    main()
