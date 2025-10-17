This directory stores the trained ML models:

- palayan_rf_model.pkl - The trained Random Forest model
- palayan_scaler.pkl - The scaler used for feature normalization
- model_features.pkl - List of feature names used by the model

If these files don't exist, the API will fallback to rule-based predictions.