# Model Evaluation Guide

This guide explains how to interpret the regression metrics used in PALAYAN and how to visualise the model's performance using the exported figures from `analysis/evaluate_model.py`.

## Key Metrics

- **Root Mean Squared Error (RMSE)**: $\sqrt{\frac{1}{n}\sum_{i=1}^{n}(y_i - \hat{y}_i)^2}$
  - Sensitive to large errors and expressed in the same units as the rice yield.
  - Lower values indicate better predictive accuracy.
- **Mean Absolute Error (MAE)**: $\frac{1}{n}\sum_{i=1}^{n}|y_i - \hat{y}_i|$
  - Easier to interpret; communicates the average absolute deviation in yield.
- **Coefficient of Determination (R²)**: Measures how much of the variance in the target is captured by the model (1.0 = perfect fit).

Use RMSE when large mistakes are costly and MAE for straightforward communication. Report both alongside R² for a balanced perspective.

## Running the Evaluation Script

```bash
python analysis/evaluate_model.py
```

The script writes a JSON summary (`exports/model_metrics.json`) and four diagnostic charts in `exports/`.

## Visual Diagnostics

1. **Predicted vs Actual (`predicted_vs_actual.png`)**
   - Points close to the red dashed 45° line indicate accurate predictions.
2. **Residual Distribution (`residual_distribution.png`)**
   - A narrow, symmetrical distribution around zero suggests unbiased predictions.
3. **Residuals vs Predicted (`residuals_vs_predicted.png`)**
   - Highlights systematic bias; look for random scatter around the zero line.
4. **Metric Overview (`metric_overview.png`)**
   - Quick bar chart for comparing MAE, RMSE, and R² across runs.

## Recommended Workflow

1. Train the model with `python train_model.py` (or through the web interface).
2. Run `python analysis/evaluate_model.py` to compute metrics and export plots.
3. Share `model_metrics.json` and the PNGs with stakeholders or surface them in the Astro dashboard.
4. Leverage the automatically updated `exports/model_metrics_history.jsonl` file to monitor RMSE/MAE trends across experiments and environments.
5. Use `analysis/hyperparameter_search.py` to explore improved Random Forest hyperparameters when you notice metric degradation or want to push accuracy further.
