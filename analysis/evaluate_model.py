"""Utility script to evaluate the PALAYAN Random Forest model with RMSE/MAE metrics
and visualization exports.

Usage:
    python analysis/evaluate_model.py --test-size 0.2 --random-state 42
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Optional

import joblib
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
import sklearn
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

# Default file locations relative to the repository root
DATA_PATH = Path("data/processed_rice_data.csv")
MODEL_PATH = Path("models/palayan_rf_model.pkl")
SCALER_PATH = Path("models/palayan_scaler.pkl")
FEATURES_PATH = Path("models/model_features.pkl")
EXPORT_DIR = Path("exports")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Evaluate PALAYAN Random Forest model")
    parser.add_argument(
        "--data",
        type=Path,
        default=DATA_PATH,
        help="Path to the processed dataset (default: data/processed_rice_data.csv)",
    )
    parser.add_argument(
        "--model",
        type=Path,
        default=MODEL_PATH,
        help="Path to the trained model pickle (default: models/palayan_rf_model.pkl)",
    )
    parser.add_argument(
        "--scaler",
        type=Path,
        default=SCALER_PATH,
        help="Path to the fitted scaler pickle (default: models/palayan_scaler.pkl)",
    )
    parser.add_argument(
        "--features",
        type=Path,
        default=FEATURES_PATH,
        help="Path to the feature list pickle (default: models/model_features.pkl)",
    )
    parser.add_argument(
        "--test-size",
        type=float,
        default=0.2,
        help="Hold-out test size fraction (default: 0.2)",
    )
    parser.add_argument(
        "--random-state",
        type=int,
        default=42,
        help="Random seed for train/test split (default: 42)",
    )
    parser.add_argument(
        "--target",
        type=str,
        default="Rice_Yield",
        help="Target column to predict (default: Rice_Yield)",
    )
    parser.add_argument(
        "--no-plots",
        action="store_true",
        help="Skip plot generation and only output metrics",
    )
    return parser.parse_args()


def ensure_paths_exist(args: argparse.Namespace) -> None:
    missing = [
        path for path in [args.data, args.model, args.scaler, args.features] if not path.exists()
    ]
    if missing:
        print("Error: the following required files are missing:", file=sys.stderr)
        for path in missing:
            print(f"  - {path}", file=sys.stderr)
        sys.exit(1)


def load_features(features_path: Path) -> List[str]:
    features = joblib.load(features_path)
    if not isinstance(features, (list, tuple)):
        raise TypeError(
            f"Expected the feature list at {features_path} to be a list/tuple, got {type(features)}"
        )
    return list(features)


def compute_metrics(y_true: np.ndarray, y_pred: np.ndarray) -> Dict[str, float]:
    mae = mean_absolute_error(y_true, y_pred)
    mse = mean_squared_error(y_true, y_pred)
    rmse = float(np.sqrt(mse))
    r2 = r2_score(y_true, y_pred)
    return {"MAE": mae, "RMSE": rmse, "R2": r2}


def patch_scikit_model(model) -> None:
    """Add missing attributes when loading models trained with older scikit-learn versions."""
    if hasattr(model, "estimators_"):
        for estimator in model.estimators_:
            if not hasattr(estimator, "monotonic_cst"):
                estimator.monotonic_cst = None


def save_metrics(metrics: Dict[str, float], export_dir: Path, extra: Optional[Dict[str, str]] = None) -> Path:
    export_dir.mkdir(parents=True, exist_ok=True)
    output_path = export_dir / "model_metrics.json"
    payload: Dict[str, float | str] = {k: round(v, 6) for k, v in metrics.items()}
    if extra:
        payload.update(extra)
    with output_path.open("w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)
    return output_path


def append_metric_history(
    metrics: Dict[str, float], args: argparse.Namespace, export_dir: Path
) -> Path:
    export_dir.mkdir(parents=True, exist_ok=True)
    history_path = export_dir / "model_metrics_history.jsonl"
    record: Dict[str, object] = {
        "timestamp": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "data_path": str(args.data),
        "model_path": str(args.model),
        "scaler_path": str(args.scaler),
        "features_path": str(args.features),
        "test_size": args.test_size,
        "random_state": args.random_state,
        "target": args.target,
        "scikit_learn_version": sklearn.__version__,
    }
    record.update({k: float(v) for k, v in metrics.items()})
    with history_path.open("a", encoding="utf-8") as f:
        json.dump(record, f)
        f.write("\n")
    return history_path


def plot_predictions(y_true: np.ndarray, y_pred: np.ndarray, export_dir: Path) -> None:
    export_dir.mkdir(parents=True, exist_ok=True)
    sns.set_theme(style="whitegrid")

    # 1. Predicted vs Actual
    fig, ax = plt.subplots(figsize=(8, 6))
    ax.scatter(y_true, y_pred, alpha=0.7, edgecolors="w", linewidth=0.5)
    min_val = min(y_true.min(), y_pred.min())
    max_val = max(y_true.max(), y_pred.max())
    ax.plot([min_val, max_val], [min_val, max_val], "r--", label="Ideal fit")
    ax.set_xlabel("Actual Yield")
    ax.set_ylabel("Predicted Yield")
    ax.set_title("Predicted vs Actual Rice Yield")
    ax.legend()
    fig.tight_layout()
    fig.savefig(export_dir / "predicted_vs_actual.png", dpi=300)
    plt.close(fig)

    residuals = y_true - y_pred

    # 2. Residual distribution
    fig, ax = plt.subplots(figsize=(8, 6))
    sns.histplot(residuals, bins=30, kde=True, ax=ax, color="#1f77b4")
    ax.axvline(0, color="red", linestyle="--", linewidth=1)
    ax.set_xlabel("Residual (Actual - Predicted)")
    ax.set_title("Residual Distribution")
    fig.tight_layout()
    fig.savefig(export_dir / "residual_distribution.png", dpi=300)
    plt.close(fig)

    # 3. Residuals vs Predicted
    fig, ax = plt.subplots(figsize=(8, 6))
    ax.scatter(y_pred, residuals, alpha=0.7, edgecolors="w", linewidth=0.5)
    ax.axhline(0, color="red", linestyle="--", linewidth=1)
    ax.set_xlabel("Predicted Yield")
    ax.set_ylabel("Residual (Actual - Predicted)")
    ax.set_title("Residuals vs Predicted Values")
    fig.tight_layout()
    fig.savefig(export_dir / "residuals_vs_predicted.png", dpi=300)
    plt.close(fig)


def plot_metric_overview(metrics: Dict[str, float], export_dir: Path) -> None:
    export_dir.mkdir(parents=True, exist_ok=True)
    sns.set_theme(style="whitegrid")

    fig, ax = plt.subplots(figsize=(6, 4))
    metric_names = list(metrics.keys())
    metric_values = [metrics[m] for m in metric_names]
    ax.bar(metric_names, metric_values, color="#4472C4")
    ax.set_ylabel("Score")
    ax.set_title("Model Evaluation Metrics")

    # Annotate bars with values
    for container in ax.containers:
        ax.bar_label(container, fmt="{:.3f}")

    fig.tight_layout()
    fig.savefig(export_dir / "metric_overview.png", dpi=300)
    plt.close(fig)


def main() -> None:
    args = parse_args()
    ensure_paths_exist(args)

    df = pd.read_csv(args.data)
    feature_names = load_features(args.features)

    missing_features = [col for col in feature_names if col not in df.columns]
    if missing_features:
        print(
            "Error: the dataset is missing the following required feature columns:",
            ", ".join(missing_features),
            file=sys.stderr,
        )
        sys.exit(1)

    if args.target not in df.columns:
        print(f"Error: target column '{args.target}' not found in dataset.", file=sys.stderr)
        sys.exit(1)

    X = df[feature_names]
    y = df[args.target]

    scaler = joblib.load(args.scaler)
    model = joblib.load(args.model)
    patch_scikit_model(model)

    X_scaled = scaler.transform(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=args.test_size, random_state=args.random_state
    )

    y_pred = model.predict(X_test)
    metrics = compute_metrics(y_test, y_pred)

    print("Model evaluation metrics:")
    for name, value in metrics.items():
        print(f"  {name}: {value:.4f}")

    metrics_path = save_metrics(
        metrics,
        EXPORT_DIR,
        extra={"scikit_learn_version": sklearn.__version__},
    )
    print(f"Metric summary saved to {metrics_path}")

    history_path = append_metric_history(metrics, args, EXPORT_DIR)
    print(f"Appended metrics history entry to {history_path}")

    if not args.no_plots:
        plot_predictions(y_test.to_numpy(), y_pred, EXPORT_DIR)
        plot_metric_overview(metrics, EXPORT_DIR)
        print("Visualization exports written to 'exports/' directory.")
    else:
        print("Plot generation skipped (no-plots flag set).")


if __name__ == "__main__":
    main()
