from pathlib import Path
from functools import lru_cache

import pandas as pd
import numpy as np
import time

from services.model_loader import feature_names, model
from services.preprocessing import preprocess_data
from services.explainability import explainer
from services.dataset_loader import load_test_dataset


BASE_DIR = Path(__file__).resolve().parent.parent


@lru_cache(maxsize=4)
def get_global_explanation(sample_size=500):

    start = time.perf_counter()

    df = load_test_dataset()

    if df.empty:
        raise ValueError("Test dataset is empty")

    sample_size = min(sample_size, len(df))

    sample = df.sample(
        n=sample_size,
        random_state=42
    )

    processed = preprocess_data(sample)

    shap_values = explainer(processed)

    values = shap_values.values

    # Average absolute SHAP values across
    # sampled records and output classes
    importance = np.abs(values).mean(axis=(0, 2))

    total_importance = importance.sum()

    features = []

    for i, feature in enumerate(feature_names):

        features.append({
            "feature": feature,
            "mean_abs_shap": float(importance[i]),
            "relative_importance": float(
                importance[i] / total_importance * 100
            ) if total_importance > 0 else 0.0
        })

    features.sort(
        key=lambda x: x["mean_abs_shap"],
        reverse=True
    )

    for rank, feature in enumerate(features, start=1):
        feature["rank"] = rank

    return {
        "model": "XGBoost",
        "method": "SHAP TreeExplainer",
        "sample_size": sample_size,
        "total_features": len(feature_names),
        "total_classes": len(model.classes_),
        "aggregation": "Mean absolute SHAP across records and classes",
        "feature_importance": features,
        "execution_time_seconds": round(
            time.perf_counter() - start, 6
        )
    }