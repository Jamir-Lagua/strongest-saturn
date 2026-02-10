# Cross-Validation Guide for Time-Series Weather Models

## Overview
Cross-validation is a robust method to evaluate model performance by testing on multiple time periods. This ensures your model generalizes well and isn't just memorizing the training data.

## What is Time-Series Cross-Validation?

Unlike standard cross-validation, time-series CV respects temporal ordering:
- **Training Set**: Earlier time periods
- **Test Set**: Later time periods
- **Multiple Folds**: Tests model on different time windows

### Example with 5 Folds:
```
Fold 1: Train [2012-2018] → Test [2019]
Fold 2: Train [2012-2019] → Test [2020]
Fold 3: Train [2012-2020] → Test [2021]
Fold 4: Train [2012-2021] → Test [2022]
Fold 5: Train [2012-2022] → Test [2023]
```

## How to Run Cross-Validation

### Quick Start (Recommended)
```batch
run_cross_validation.bat
```

### Manual Execution
```bash
# Basic (5 folds, 12-month test size)
python cross_validate_timeseries.py

# Custom parameters
python cross_validate_timeseries.py --n-splits 7 --test-size 6

# Visualize results
python visualize_cv_results.py
```

## Understanding the Results

### 1. Metrics Explained

#### RMSE (Root Mean Squared Error)
- Measures average prediction error
- **Lower is better**
- Same units as the target variable
- Example: RMSE=87mm means average error of 87mm rainfall

#### MAE (Mean Absolute Error)
- Average absolute difference between predicted and actual
- **Lower is better**
- More interpretable than RMSE
- Less sensitive to outliers

#### R² Score (Coefficient of Determination)
- Proportion of variance explained by the model
- **Range: 0 to 1 (higher is better)**
- Interpretation:
  - **> 0.80**: Excellent prediction
  - **0.70-0.80**: Good prediction
  - **0.50-0.70**: Moderate prediction
  - **< 0.50**: Poor prediction

### 2. Stability Assessment

Measures consistency across folds:
- **R² Std < 0.05**: Excellent Stability
- **R² Std < 0.10**: Good Stability
- **R² Std < 0.15**: Moderate Stability
- **R² Std > 0.15**: Poor Stability (inconsistent predictions)

## Output Files

After running cross-validation:

### JSON Results
```
models/cv_timeseries_results.json
```
- Detailed results for each fold
- Summary statistics
- Stability assessment

### Visualizations
```
models/cv_metrics_by_fold.png          - Metrics across each fold
models/cv_summary_statistics.png       - Mean ± Std for each variable
models/cv_stability_assessment.png     - Stability comparison
models/cv_summary_report.txt          - Text summary report
```

## Interpreting Your Results

### Good Signs ✓
- R² > 0.70 for most variables
- Low R² standard deviation (< 0.10)
- Consistent performance across folds
- Low RMSE/MAE values

### Warning Signs ⚠
- R² < 0.50 (poor predictions)
- High R² standard deviation (> 0.15)
- Large variation between folds
- Increasing error in later folds

### What to Do If Results Are Poor
1. **Add more features**: Weather patterns, historical averages
2. **Try different models**: Gradient Boosting, LSTM
3. **Increase training data**: More years of historical data
4. **Feature engineering**: Better lag features, seasonal components
5. **Tune hyperparameters**: Grid search for optimal settings

## Comparison with Single Train/Test Split

### Single Split (Current Validation)
- Tests on one specific time period (2022)
- May be lucky or unlucky with that year
- Less reliable estimate of future performance

### Cross-Validation (Recommended)
- Tests on multiple time periods
- More robust performance estimate
- Detects overfitting and instability
- Better confidence in predictions

## Expected Results

Based on your current validation (2022):
```
RAINFALL:    R² ≈ 0.82 (Excellent)
TMEAN:       R² ≈ 0.76 (Good)
TMAX:        R² ≈ 0.78 (Good)
TMIN:        R² ≈ 0.70 (Good)
RH:          R² ≈ 0.80 (Excellent)
WIND_SPEED:  R² ≈ 0.38 (Poor - expected due to variability)
```

Cross-validation should show similar results with some variation.

## Advanced Options

### Adjust Number of Splits
```bash
# More folds = more robust but slower
python cross_validate_timeseries.py --n-splits 10
```

### Adjust Test Size
```bash
# Test on 6 months instead of 12
python cross_validate_timeseries.py --test-size 6
```

### Walk-Forward Validation
For production systems, consider implementing walk-forward validation:
- Retrain model after each prediction
- Continuously update with new data
- More realistic for real-world deployment

## API Integration (Future Enhancement)

You can expose CV results via API endpoint:
```python
@app.route('/api/cross-validation-results', methods=['GET'])
def get_cv_results():
    with open('models/cv_timeseries_results.json', 'r') as f:
        return jsonify(json.load(f))
```

## Best Practices

1. **Run CV after any model changes**
2. **Compare CV results before deploying**
3. **Monitor stability over time**
4. **Document any significant changes**
5. **Keep CV results for version comparison**

## Troubleshooting

### Error: "Not enough data for n_splits"
- Reduce `--n-splits` parameter
- Check if you have enough historical data

### Error: "FileNotFoundError: processed_rice_data.csv"
- Run data preprocessing first
- Check data directory path

### Poor CV Results
- Review feature engineering
- Check for data quality issues
- Consider different models
- Add domain-specific features

## Questions?

For more details, check:
- `cross_validate_timeseries.py` - Main CV script
- `visualize_cv_results.py` - Visualization script
- `models/cv_summary_report.txt` - Latest results

---

**Remember**: Cross-validation provides a more realistic estimate of how your model will perform on unseen future data!
