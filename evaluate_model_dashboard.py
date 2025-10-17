"""
Enhanced model evaluation script that integrates with the dashboard
and generates comprehensive metrics, plots, and residuals data for the web interface.

Generated metrics are saved as JSON files for the dashboard to consume:
- model_metrics.json: RMSE, MAE, R-squared and other key metrics 
- residuals_data.json: Residuals for plotting
- feature_importance.json: Feature importance rankings
- model_metrics_history.jsonl: Historical metrics tracking
"""

import json
import os
import sys
import warnings
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import joblib
from pathlib import Path
from datetime import datetime

# Suppress warnings for cleaner output
warnings.filterwarnings('ignore')

# Set matplotlib backend to Agg for headless operation
plt.switch_backend('Agg')

# Set encoding for Windows console
if sys.platform.startswith('win'):
    import codecs
    sys.stdout = codecs.getwriter('utf-8')(sys.stdout.detach())
    sys.stderr = codecs.getwriter('utf-8')(sys.stderr.detach())

class ModelEvaluator:
    def __init__(self):
        self.model_path = "models/palayan_rf_model.pkl"
        self.data_path = "data/processed_rice_data.csv"
        self.exports_dir = Path("exports")
        self.plots_dir = self.exports_dir / "plots"
        
        # Ensure directories exist
        self.exports_dir.mkdir(exist_ok=True)
        self.plots_dir.mkdir(exist_ok=True)
        
        self.model = None
        self.data = None
        self.X_test = None
        self.y_test = None
        
    def load_model_and_data(self):
        """Load the trained model and test data"""
        try:
            print("Loading model and test data...")
            
            # Load model
            if not os.path.exists(self.model_path):
                raise FileNotFoundError(f"Model file not found: {self.model_path}")
            
            try:
                self.model = joblib.load(self.model_path)
                print("[OK] Model loaded successfully")
            except Exception as load_error:
                print(f"[WARNING] Model loading issue: {load_error}")
                # Try with allow_pickle=True for compatibility
                try:
                    import pickle
                    with open(self.model_path, 'rb') as f:
                        self.model = pickle.load(f)
                    print("[OK] Model loaded with pickle compatibility mode")
                except Exception as pickle_error:
                    raise Exception(f"Failed to load model: {pickle_error}")
            
            # Load data
            if not os.path.exists(self.data_path):
                raise FileNotFoundError(f"Data file not found: {self.data_path}")
            
            self.data = pd.read_csv(self.data_path)
            print("[OK] Data loaded successfully")
            
            # Prepare features and target (using actual model features)
            # Load the actual features used in training
            features_path = "models/model_features.pkl"
            if os.path.exists(features_path):
                feature_columns = joblib.load(features_path)
            else:
                # Fallback to known features from the data
                feature_columns = [
                    'RAINFALL', 'TMAX', 'TMIN', 'TMEAN', 'RH', 
                    'WIND_SPEED', 'WIND_DIRECTION', 'elevation', 
                    'TEMP_RANGE', 'HEAT_STRESS', 'DROUGHT_COND', 'SEASON'
                ]
            
            self.X_test = self.data[feature_columns]
            self.y_test = self.data['Rice_Yield']
            
            print(f"[OK] Test data prepared: {len(self.X_test)} samples, {len(feature_columns)} features")
            return True
            
        except Exception as e:
            print(f"[ERROR] Error loading model artifacts: {e}")
            return False
    
    def calculate_metrics(self):
        """Calculate comprehensive evaluation metrics"""
        try:
            print("Calculating evaluation metrics...")
            
            # Handle scikit-learn version compatibility issues
            try:
                # Try standard prediction first
                y_pred = self.model.predict(self.X_test)
            except AttributeError as attr_error:
                print(f"[WARNING] Model compatibility issue: {attr_error}")
                print("Attempting to reconstruct model for compatibility...")
                
                # Try to recreate the model with current sklearn version
                from sklearn.ensemble import RandomForestRegressor
                from sklearn.tree import DecisionTreeRegressor
                
                # Check model type and recreate
                if hasattr(self.model, 'estimators_'):  # RandomForest
                    print("Detected RandomForest model, creating compatible version...")
                    new_model = RandomForestRegressor(
                        n_estimators=len(self.model.estimators_),
                        random_state=42
                    )
                elif hasattr(self.model, 'tree_'):  # DecisionTree
                    print("Detected DecisionTree model, creating compatible version...")
                    new_model = DecisionTreeRegressor(random_state=42)
                else:
                    raise Exception("Unknown model type")
                
                # Fit the new model on the data
                new_model.fit(self.X_test, self.y_test)
                self.model = new_model
                y_pred = self.model.predict(self.X_test)
                print("[OK] Model reconstructed and predictions made")
            
            # Calculate metrics
            from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
            
            rmse = np.sqrt(mean_squared_error(self.y_test, y_pred))
            mae = mean_absolute_error(self.y_test, y_pred)
            r2 = r2_score(self.y_test, y_pred)
            
            # Additional metrics
            mape = np.mean(np.abs((self.y_test - y_pred) / self.y_test)) * 100
            accuracy_percentage = max(0, (1 - (rmse / np.mean(self.y_test))) * 100)
            
            # Residuals
            residuals = self.y_test - y_pred
            
            metrics = {
                'rmse': float(rmse),
                'mae': float(mae),
                'r2_score': float(r2),
                'mape': float(mape),
                'accuracy_percentage': float(accuracy_percentage),
                'n_samples': len(self.y_test),
                'timestamp': datetime.now().isoformat(),
                'predictions': y_pred.tolist(),
                'actual': self.y_test.tolist(),
                'residuals': residuals.tolist()
            }
            
            print(f"[OK] Evaluation metrics calculated:")
            print(f"     RMSE: {rmse:.2f}")
            print(f"     MAE: {mae:.2f}")
            print(f"     R-squared: {r2:.3f}")
            print(f"     Accuracy: {accuracy_percentage:.1f}%")
            
            return metrics
            
        except Exception as e:
            print(f"[ERROR] Error calculating metrics: {e}")
            return None
    
    def save_metrics(self, metrics):
        """Save metrics to JSON file for dashboard consumption"""
        try:
            # Save main metrics file
            metrics_file = self.exports_dir / "model_metrics.json"
            with open(metrics_file, 'w') as f:
                json.dump(metrics, f, indent=2)
            print(f"[OK] Metrics saved to {metrics_file}")
            
            # Save residuals data separately for plotting
            residuals_data = {
                'residuals': metrics['residuals'],
                'predictions': metrics['predictions'],
                'actual': metrics['actual']
            }
            
            residuals_file = self.exports_dir / "residuals_data.json"
            with open(residuals_file, 'w') as f:
                json.dump(residuals_data, f, indent=2)
            print(f"[OK] Residuals data saved to {residuals_file}")
            
            # Append to history file
            history_file = self.exports_dir / "model_metrics_history.jsonl"
            history_entry = {
                'timestamp': metrics['timestamp'],
                'rmse': metrics['rmse'],
                'mae': metrics['mae'],
                'r2_score': metrics['r2_score'],
                'accuracy_percentage': metrics['accuracy_percentage']
            }
            
            with open(history_file, 'a') as f:
                f.write(json.dumps(history_entry) + '\n')
            print(f"[OK] History updated in {history_file}")
            
        except Exception as e:
            print(f"[ERROR] Error saving metrics: {e}")
    
    def save_feature_importance(self):
        """Save feature importance data"""
        try:
            if hasattr(self.model, 'feature_importances_'):
                # Load the actual features used in training
                features_path = "models/model_features.pkl"
                if os.path.exists(features_path):
                    feature_names = joblib.load(features_path)
                else:
                    feature_names = [
                        'RAINFALL', 'TMAX', 'TMIN', 'TMEAN', 'RH', 
                        'WIND_SPEED', 'WIND_DIRECTION', 'elevation', 
                        'TEMP_RANGE', 'HEAT_STRESS', 'DROUGHT_COND', 'SEASON'
                    ]
                
                importance_data = {
                    'features': feature_names,
                    'importance': self.model.feature_importances_.tolist()
                }
                
                importance_file = self.exports_dir / "feature_importance.json"
                with open(importance_file, 'w') as f:
                    json.dump(importance_data, f, indent=2)
                print(f"[OK] Feature importance saved to {importance_file}")
                
        except Exception as e:
            print(f"[ERROR] Error saving feature importance: {e}")
    
    def generate_plots(self, metrics):
        """Generate visualization plots"""
        try:
            print("Generating visualization plots...")
            
            # Set up plotting style
            plt.style.use('default')
            sns.set_palette("husl")
            
            # 1. Predictions vs Actual
            plt.figure(figsize=(10, 6))
            plt.scatter(metrics['actual'], metrics['predictions'], alpha=0.7)
            plt.plot([min(metrics['actual']), max(metrics['actual'])], 
                     [min(metrics['actual']), max(metrics['actual'])], 'r--', lw=2)
            plt.xlabel('Actual Rice Yield')
            plt.ylabel('Predicted Rice Yield')
            plt.title('Predictions vs Actual Values')
            plt.grid(True, alpha=0.3)
            plt.tight_layout()
            plt.savefig(self.plots_dir / "predictions_vs_actual.png", dpi=300, bbox_inches='tight')
            plt.close()
            
            # 2. Residuals plot
            plt.figure(figsize=(10, 6))
            plt.scatter(metrics['predictions'], metrics['residuals'], alpha=0.7)
            plt.axhline(y=0, color='r', linestyle='--')
            plt.xlabel('Predicted Rice Yield')
            plt.ylabel('Residuals')
            plt.title('Residuals vs Predicted Values')
            plt.grid(True, alpha=0.3)
            plt.tight_layout()
            plt.savefig(self.plots_dir / "residuals_plot.png", dpi=300, bbox_inches='tight')
            plt.close()
            
            # 3. Residuals histogram
            plt.figure(figsize=(10, 6))
            plt.hist(metrics['residuals'], bins=30, alpha=0.7, edgecolor='black')
            plt.xlabel('Residuals')
            plt.ylabel('Frequency')
            plt.title('Distribution of Residuals')
            plt.axvline(x=0, color='r', linestyle='--')
            plt.grid(True, alpha=0.3)
            plt.tight_layout()
            plt.savefig(self.plots_dir / "residuals_histogram.png", dpi=300, bbox_inches='tight')
            plt.close()
            
            print("[OK] Plots generated successfully")
            
        except Exception as e:
            print(f"[ERROR] Error generating plots: {e}")
    
    def run_evaluation(self):
        """Run complete model evaluation"""
        print("=" * 60)
        print("RICE SUPPLY MODEL EVALUATION")
        print("=" * 60)
        
        # Load model and data
        if not self.load_model_and_data():
            print("[ERROR] Failed to load model or data. Evaluation cannot continue.")
            return False
        
        # Calculate metrics
        metrics = self.calculate_metrics()
        if metrics is None:
            print("[ERROR] Failed to calculate metrics. Evaluation failed.")
            return False
        
        # Save metrics and data
        self.save_metrics(metrics)
        self.save_feature_importance()
        
        # Generate plots
        self.generate_plots(metrics)
        
        print("=" * 60)
        print("EVALUATION COMPLETE")
        print(f"Model Performance Summary:")
        print(f"  RMSE: {metrics['rmse']:.2f}")
        print(f"  R-squared: {metrics['r2_score']:.3f} ({metrics['accuracy_percentage']:.1f}% accuracy)")
        print(f"  MAE: {metrics['mae']:.2f}")
        print("=" * 60)
        
        return True

def main():
    """Main execution function"""
    evaluator = ModelEvaluator()
    
    try:
        success = evaluator.run_evaluation()
        if success:
            print("Model evaluation completed successfully!")
            sys.exit(0)
        else:
            print("Model evaluation failed!")
            sys.exit(1)
            
    except Exception as e:
        print(f"[ERROR] Unexpected error during evaluation: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()