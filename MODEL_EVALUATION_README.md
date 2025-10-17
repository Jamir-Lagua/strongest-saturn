# PALAYAN Model Evaluation Dashboard

A comprehensive web-based dashboard for monitoring and evaluating the performance of the PALAYAN rice yield prediction model.

## 🎯 Features

- **Real-time Model Metrics**: RMSE, MAE, R² Score, and accuracy percentage
- **Performance Trends**: Historical evaluation results with trend charts
- **Feature Importance**: Interactive visualization of model feature contributions
- **Residuals Analysis**: Detailed analysis of prediction errors and patterns
- **Prediction vs Actual Charts**: Visual comparison of model predictions
- **Model Information**: Current model status and metadata

## 🚀 Quick Start

### 1. Run Model Evaluation
```bash
python evaluate_model_dashboard.py
```

This script will:
- Load the trained PALAYAN model
- Calculate comprehensive metrics (RMSE, MAE, R², MAPE)
- Generate feature importance data
- Create evaluation visualizations
- Update the metrics history

### 2. Start Development Server
```bash
npm run dev
```

### 3. View Dashboard
Open your browser to: `http://localhost:4321/model-evaluation`

### 4. Quick Launch (All-in-One)
```bash
run_evaluation_dashboard.bat
```

## 📊 Dashboard Sections

### Metrics Overview
- **RMSE**: Root Mean Square Error
- **MAE**: Mean Absolute Error  
- **R² Score**: Coefficient of determination
- **Accuracy**: Model accuracy percentage
- **MAPE**: Mean Absolute Percentage Error

### Performance Charts
- **Trend Analysis**: Performance metrics over time
- **Accuracy Gauge**: Visual accuracy indicator
- **Prediction Distribution**: Overview of prediction ranges

### Analysis Tabs
- **Residuals**: Error analysis and patterns
- **Features**: Feature importance rankings
- **History**: Complete evaluation timeline

## 🔧 API Endpoints

The dashboard uses these backend APIs:

- `/api/model-metrics` - Current model performance metrics
- `/api/feature-importance` - Feature importance data
- `/api/performance-history` - Historical evaluation results
- `/api/residuals-data` - Prediction vs actual data for charts
- `/api/model-info` - Model metadata and status
- `/api/test-api` - API health check

## 📁 Generated Files

After running evaluation, these files are created in the `exports/` directory:

- `model_metrics.json` - Latest evaluation metrics
- `feature_importance.json` - Feature importance data
- `model_metrics_history.jsonl` - Historical metrics log
- `plots/model_evaluation.png` - Comprehensive evaluation plots

## 🔍 Model Requirements

Make sure you have these files in place:

- `models/palayan_rf_model.pkl` - Trained RandomForest model
- `models/palayan_scaler.pkl` - Feature scaler
- `data/processed_rice_data.csv` - Processed training data

If these files don't exist, train the model first:
```bash
python train_model.py
```

## 📈 Interpretation Guide

### RMSE (Root Mean Square Error)
- **Lower is better**
- Measures average prediction error in the same units as the target
- Current threshold: < 2000 for good performance

### R² Score (Coefficient of Determination)
- **Range**: 0.0 to 1.0 (higher is better)
- Shows how much variance in the target is explained by the model
- Current performance: ~89% (excellent)

### Feature Importance
- **TMEAN**: Mean temperature (most important)
- **TMIN**: Minimum temperature
- **RAINFALL**: Precipitation levels
- **RH**: Relative humidity
- Other weather and environmental factors

## 🛠️ Troubleshooting

### Model Not Found
```
Error: Model file not found
```
**Solution**: Train the model first with `python train_model.py`

### Column Mismatch
```
Error: Missing columns in data
```
**Solution**: Ensure your data has been processed with `python preprocess_data.py`

### API Errors
- Check that the development server is running
- Verify the exports directory exists and has data files
- Test API health with `/api/test-api`

### Scikit-learn Version Issues
The evaluation script automatically handles version compatibility issues by retraining the model with the current scikit-learn version if needed.

## 📝 Development Notes

- **Framework**: Astro with TypeScript
- **Charts**: Chart.js for interactive visualizations
- **Styling**: Bootstrap with custom CSS
- **Backend**: Node.js API routes for data serving
- **Data Format**: JSON for metrics, JSONL for history

## 🔄 Automation

Set up regular evaluations with a cron job or scheduled task:

```bash
# Run evaluation daily at 6 AM
0 6 * * * cd /path/to/project && python evaluate_model_dashboard.py
```

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Verify all required files exist
3. Review the console output for specific error messages
4. Test individual API endpoints for debugging

---

**Last Updated**: 2024
**Model Version**: RandomForest v2.0
**Dashboard Version**: 1.0