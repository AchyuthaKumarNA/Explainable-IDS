import pandas as pd
import numpy as np

from services.model_loader import imputer, feature_names


def preprocess_data(data):

    df = pd.DataFrame(data).copy()

    # Remove optional label columns
    df = df.drop(
        columns=["Label", "Actual Label"],
        errors="ignore"
    )

    # Check missing features
    missing = [
        feature for feature in feature_names
        if feature not in df.columns
    ]

    if missing:
        raise ValueError(f"Missing features: {missing}")

    # Check unexpected features
    extra = [
        feature for feature in df.columns
        if feature not in feature_names
    ]

    if extra:
        raise ValueError(f"Unexpected features: {extra}")

    # Maintain training feature order
    df = df[feature_names]

    # Convert values to numerical format
    df = df.apply(pd.to_numeric, errors="raise")

    # Replace infinite values
    df = df.replace([np.inf, -np.inf], np.nan)

    # Apply saved imputer
    processed = imputer.transform(df)

    processed = pd.DataFrame(
        processed,
        columns=feature_names
    )

    return processed