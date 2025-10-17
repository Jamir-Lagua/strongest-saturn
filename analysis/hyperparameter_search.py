"""Hyperparameter search utility for the PALAYAN Random Forest model.

This script performs a randomized search over a predefined hyperparameter space
using cross-validation scored by negative RMSE. It reports the best settings,
prints test-set metrics, and exports detailed search results for inspection.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Dict, List

import joblib
import numpy as np
import pandas as pd
import sklearn
from scipy.stats import randint
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import RandomizedSearchCV, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import MinMaxScaler

DATA_PATH = Path("data/processed_rice_data.csv")
FEATURES_PATH = Path("models/model_features.pkl")
EXPORT_DIR = Path("exports")
MODELS_DIR = Path("models")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Randomized hyperparameter search for PALAYAN RF model")
    parser.add_argument(
        "--data",
        type=Path,
        default=DATA_PATH,
        help="Path to the processed dataset (default: data/processed_rice_data.csv)",
    )
    parser.add_argument(
        "--features",
        type=Path,
        default=FEATURES_PATH,
        help="Path to the feature list pickle (default: models/model_features.pkl)",
    )
    parser.add_argument(
        "--target",
        type=str,
        default="Rice_Yield",
        help="Target column to predict (default: Rice_Yield)",
    )
    parser.add_argument(
        "--iterations",
        type=int,
        default=25,
        help="Number of randomized search iterations (default: 25)",
    )
    parser.add_argument(
        "--cv",
        type=int,
        default=5,
        help="Number of cross-validation folds (default: 5)",
    )
    parser.add_argument(
        "--test-size",
        type=float,
        default=0.2,
        help="Hold-out test fraction for evaluating the tuned model (default: 0.2)",
    )
    parser.add_argument(
        "--random-state",
        type=int,
        default=42,
        help="Random seed for reproducibility (default: 42)",
    )
    parser.add_argument(
        "--n-jobs",
        type=int,
        default=-1,
        help="Number of parallel jobs for RandomizedSearchCV (default: use all cores)",
    )
    parser.add_argument(
        "--save-best",
        action="store_true",
        help="Persist the best pipeline to models/palayan_rf_model_tuned.pkl",
    )
    parser.add_argument(
        "--quick",
        action="store_true",
        help="Run a tiny search (iterations=5, cv=3) for smoke-testing the script",
    )
    return parser.parse_args()


def load_features(features_path: Path) -> List[str]:
    features = joblib.load(features_path)
    if not isinstance(features, (list, tuple)):
        raise TypeError(
            f"Expected the feature list at {features_path} to be a list/tuple, got {type(features)}"
        )
    return list(features)


def compute_metrics(y_true: np.ndarray, y_pred: np.ndarray) -> Dict[str, float]:
    mae = mean_absolute_error(y_true, y_pred)
    rmse = float(np.sqrt(mean_squared_error(y_true, y_pred)))
    r2 = r2_score(y_true, y_pred)
    return {"MAE": mae, "RMSE": rmse, "R2": r2}


def build_search(iterations: int, cv: int, random_state: int, n_jobs: int) -> RandomizedSearchCV:
    pipeline = Pipeline(
        steps=[
            ("scaler", MinMaxScaler()),
            (
                "model",
                RandomForestRegressor(
                    random_state=random_state,
                ),
            ),
        ]
    )

    param_distributions = {
        "model__n_estimators": randint(100, 601),
        "model__max_depth": [None, 10, 15, 20, 30],
        "model__min_samples_split": randint(2, 11),
        "model__min_samples_leaf": randint(1, 6),
        "model__max_features": ["sqrt", "log2", 0.7, 0.9],
        "model__bootstrap": [True, False],
    }

    search = RandomizedSearchCV(
        estimator=pipeline,
        param_distributions=param_distributions,
        n_iter=iterations,
        cv=cv,
        scoring="neg_root_mean_squared_error",
        random_state=random_state,
        n_jobs=n_jobs,
        verbose=2,
        return_train_score=False,
    )
    return search


def export_results(
    search: RandomizedSearchCV,
    metrics: Dict[str, float],
    args: argparse.Namespace,
    n_samples: int,
) -> None:
    EXPORT_DIR.mkdir(parents=True, exist_ok=True)

    summary = {
        "best_params": search.best_params_,
        "best_cv_rmse": float(-search.best_score_),
        "test_metrics": metrics,
        "scikit_learn_version": sklearn.__version__,
        "iterations": args.iterations if not args.quick else 5,
        "cv_folds": args.cv if not args.quick else 3,
        "random_state": args.random_state,
    "n_samples": n_samples,
    }

    summary_path = EXPORT_DIR / "hyperparameter_search_summary.json"
    with summary_path.open("w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)

    results_df = pd.DataFrame(search.cv_results_)
    results_path = EXPORT_DIR / "hyperparameter_cv_results.csv"
    results_df.to_csv(results_path, index=False)

    print(f"Saved best parameter summary to {summary_path}")
    print(f"Saved detailed CV results to {results_path}")


def maybe_save_pipeline(search: RandomizedSearchCV) -> None:
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    output_path = MODELS_DIR / "palayan_rf_model_tuned.pkl"
    joblib.dump(search.best_estimator_, output_path)
    print(f"Persisted best pipeline (scaler + RF) to {output_path}")
    print("Note: this pipeline bundles scaling and the estimator. "
          "Update inference code accordingly before using it in production.")


def main() -> None:
    args = parse_args()

    if args.quick:
        args.iterations = 5
        args.cv = 3

    if not args.data.exists():
        raise FileNotFoundError(f"Dataset not found at {args.data}")
    if not args.features.exists():
        raise FileNotFoundError(f"Feature list not found at {args.features}")

    df = pd.read_csv(args.data)
    feature_names = load_features(args.features)

    missing_features = [col for col in feature_names if col not in df.columns]
    if missing_features:
        raise KeyError(
            f"Dataset is missing expected feature columns: {', '.join(missing_features)}"
        )

    if args.target not in df.columns:
        raise KeyError(f"Target column '{args.target}' not found in dataset")

    X = df[feature_names]
    y = df[args.target]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=args.test_size, random_state=args.random_state
    )

    search = build_search(args.iterations, args.cv, args.random_state, args.n_jobs)
    print(
        f"Running randomized search with {search.n_iter} iterations, "
        f"{search.cv} CV folds, scoring=neg_root_mean_squared_error"
    )
    search.fit(X_train, y_train)

    best_pipeline = search.best_estimator_
    y_pred = best_pipeline.predict(X_test)
    metrics = compute_metrics(y_test.to_numpy(), y_pred)

    print("Best hyperparameters:")
    for key, value in search.best_params_.items():
        print(f"  {key}: {value}")

    print("Performance on hold-out test set:")
    for name, value in metrics.items():
        print(f"  {name}: {value:.4f}")

    export_results(search, metrics, args, len(X_train))

    if args.save_best:
        maybe_save_pipeline(search)


if __name__ == "__main__":
    main()
