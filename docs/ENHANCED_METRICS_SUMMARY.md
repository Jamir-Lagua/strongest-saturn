# Enhanced Model Evaluation Metrics

## Summary of Improvements

### 1. **Enhanced Metrics Calculations** (`evaluate_model_dashboard.py`)

Added comprehensive advanced diagnostics to the model evaluation script:

#### Cross-Validation Metrics
- **5-Fold Cross-Validation R² Score**: Provides a more robust estimate of model generalization
  - Current: `0.563 ± 0.091` (average R² across 5 folds)
  - Helps detect overfitting/underfitting compared to test R²

#### Residual Analysis
- **Shapiro-Wilk Normality Test**: Tests if residuals are normally distributed
  - p-value interpretation: p > 0.05 indicates normal distribution
  - Current: `p=0.0000` (residuals are NOT normally distributed)
  - Flag: "No" - indicates potential bias in the model predictions

#### Confidence Intervals (95%)
- **RMSE 95% CI**: ±233.47 (uncertainty bound on RMSE)
- **MAE 95% CI**: ±159.62 (uncertainty bound on MAE)
- Helps quantify prediction uncertainty for stakeholders

#### Outlier Detection
- **Method**: Interquartile Range (IQR) method
- **Current**: 31 outliers detected (21.53% of test data)
- Identifies unusual prediction errors that warrant investigation

#### Overfitting Detection
- **Gap Analysis**: Compares cross-validation performance to test performance
- **Current**: -0.380 (negative gap indicates some underfitting, not overfitting)
- **Flag**: "Low" - model is NOT overfitting

#### Error Distribution Quantiles
- **Q1 (25th percentile)**: 218.67
- **Q2 (50th percentile, Median)**: 573.52
- **Q3 (75th percentile)**: 1375.46
- Shows how errors are distributed across the dataset

#### Residuals Statistics
- **Mean**: Should be close to 0 for unbiased predictions
- **Std Dev**: Standard deviation of residuals
- **Min/Max**: Range of residual values

---

### 2. **Updated Web Dashboard** (`src/pages/model-evaluation.astro`)

Added a new "Advanced Diagnostics" card that displays:

```
Advanced Diagnostics Card
├── Cross-Validation R² Score (with std dev)
├── Residual Normality Test (with p-value)
├── Confidence Intervals (RMSE & MAE 95% CI)
├── Outliers Detected (count & percentage)
├── Overfitting Status (with gap value)
└── Error Distribution Quantiles (Q1, Q2, Q3)

Residuals Summary (in Prediction Accuracy Card)
├── Mean residual value
├── Standard deviation
└── Min/Max residual range
```

---

### 3. **Frontend Update** (`src/scripts/model-evaluation.ts`)

- Added `AdvancedDiagnostics` interface to type-check new metrics
- Implemented `updateAdvancedDiagnostics()` function to render all diagnostics
- Integrated diagnostics display into the main page initialization
- Added color-coded status indicators (success/warning)

#### CSS Enhancements (`src/styles/model-evaluation.css`)

- `.diagnostics-info`: Container layout for all diagnostic items
- `.diagnostic-item`: Individual metric styling with separators
- `.diagnostic-label`: Uppercase labels with proper spacing
- `.diagnostic-value`: Large, readable metric values with color coding
- `.residuals-summary`: Highlighted summary box with green accent border

---

## Model Performance Insights

### Current Evaluation Results

| Metric | Value | Interpretation |
|--------|-------|-----------------|
| **RMSE** | 1429.44 ± 233.47 | Lower is better; 233.47 is 95% CI |
| **MAE** | 977.27 ± 159.62 | Average absolute prediction error |
| **R²** | 0.944 (94.4%) | Excellent - explains 94.4% of variance |
| **CV R²** | 0.563 ± 0.091 | Moderate - suggests overfitting on test set |
| **MAPE** | 13.9% | Relative error ~14% on average |
| **Accuracy** | 86.8% | Strong model performance |
| **Residuals Normal** | No (p=0.0000) | Predictions may be biased |
| **Outliers** | 31 (21.53%) | Notable number of edge cases |
| **Overfitting** | Low | Model is NOT overfitting |

### Key Findings

1. **High Test R² vs Lower CV R²**: The 0.38 gap suggests the model performs much better on the test set than in cross-validation
   - Possible causes: Test set distribution differs from training, or model has high variance
   - Recommendation: Use cross-validation scores for more realistic performance estimates

2. **Non-Normal Residuals**: Residuals are not normally distributed
   - Indicates systematic bias in predictions
   - May need: Feature engineering, regularization, or different model type

3. **Significant Outliers (21.53%)**: Over 1 in 5 predictions have unusual errors
   - Consider: Separate models for different scenarios or robust loss functions

4. **Confidence Intervals**: Error bounds help communicate model uncertainty
   - RMSE can vary by ±233 units around the reported 1429.44
   - Use for risk assessment in production deployments

---

## How to View Results

### On the Web Dashboard
1. Navigate to: `http://localhost:4321/model-evaluation`
2. Scroll to the right side panel labeled "Advanced Diagnostics"
3. View all metrics and interpretations in real-time

### Run New Evaluation
```bash
python evaluate_model_dashboard.py
```

### View Raw Metrics
```bash
# Display all metrics as JSON
python -c "import json; print(json.dumps(json.load(open('exports/model_metrics.json')), indent=2))"
```

---

## Files Modified

1. **Backend**: `evaluate_model_dashboard.py` (+120 lines)
   - Added advanced diagnostics calculations
   - Imports: scipy.stats, sklearn.model_selection

2. **Frontend (HTML)**: `src/pages/model-evaluation.astro`
   - Added Advanced Diagnostics card section
   - Enhanced Prediction Accuracy card with residuals summary

3. **Frontend (TypeScript)**: `src/scripts/model-evaluation.ts`
   - New `AdvancedDiagnostics` interface
   - New `updateAdvancedDiagnostics()` function
   - Integrated into `initializePage()` initialization

4. **Frontend (CSS)**: `src/styles/model-evaluation.css`
   - New diagnostic styling classes (~40 lines)
   - Color-coded status indicators
   - Responsive layout for diagnostic cards

---

## Next Steps / Recommendations

1. **Investigate Residual Non-Normality**
   - Check if data needs transformation (log, sqrt, etc.)
   - Consider different algorithms or ensemble methods

2. **Address Overfitting Gap**
   - Reduce model complexity or increase regularization
   - Collect more diverse training data
   - Use stratified cross-validation by target ranges

3. **Handle Outlier Cases**
   - Analyze outlier characteristics
   - Consider separate models or outlier detection preprocessing
   - Adjust loss function to be more robust

4. **Monitor Metrics Over Time**
   - Track CV scores, outlier % in historical log
   - Set up alerts if metrics degrade
   - Use cross-validation metrics as primary KPI

---

**Last Updated**: 2025-10-25
**Model Type**: Random Forest Regressor
**Test Samples**: 144
**Features**: 12
