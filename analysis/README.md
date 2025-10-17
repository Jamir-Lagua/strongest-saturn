# Model Evaluation Utilities

This folder contains helper scripts for evaluating the PALAYAN Random Forest regression model after training.

## evaluate_model.py

`evaluate_model.py` reproduces the hold-out validation workflow used during training and exports common regression metrics and visual diagnostics, including the project-standard RMSE.

### Prerequisites

Install the required Python dependencies in your virtual environment:

```bash
pip install -r requirements-eval.txt
```

### Basic usage

```bash
python analysis/evaluate_model.py
```

By default the script expects:

- Processed dataset at `data/processed_rice_data.csv`
- Trained model at `models/palayan_rf_model.pkl`
- Scaler at `models/palayan_scaler.pkl`
- Feature list at `models/model_features.pkl`

You can override any of these via CLI flags (`--data`, `--model`, `--scaler`, `--features`). Additional options:

- `--test-size`: hold-out fraction (default `0.2`)
- `--random-state`: random seed for the split (default `42`)
- `--target`: target column name (default `Rice_Yield`)
- `--no-plots`: skip generating figures if you only need metrics

### Outputs

- Standard metrics (MAE, RMSE, R²) printed to stdout and saved to `exports/model_metrics.json`
- Visualizations exported to `exports/`:
  - `predicted_vs_actual.png`
  - `residual_distribution.png`
  - `residuals_vs_predicted.png`
  - `metric_overview.png`
- A cumulative log file `exports/model_metrics_history.jsonl` where each run appends a JSON record with timestamp, hyperparameters, and metrics for easy tracking.

## hyperparameter_search.py

`hyperparameter_search.py` performs a randomized search over a curated Random Forest hyperparameter space.

### Usage

```bash
python analysis/hyperparameter_search.py --iterations 25 --cv 5 --random-state 42
```

Useful flags:

- `--quick`: short smoke-test run (`iterations=5`, `cv=3`).
- `--save-best`: persist the best pipeline (scaler + model) to `models/palayan_rf_model_tuned.pkl`.
- `--n-jobs`: control parallelism (default `-1` for all cores).

### Outputs

- `exports/hyperparameter_search_summary.json`: best params, CV RMSE, test-set metrics, metadata.
- `exports/hyperparameter_cv_results.csv`: full cross-validation results for further analysis.
- Optional tuned pipeline (`models/palayan_rf_model_tuned.pkl`) when `--save-best` is provided.

The plots can be ingested directly in the Astro frontend or shared with stakeholders.
