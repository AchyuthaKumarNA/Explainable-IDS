import pandas as pd
from collections import Counter

from services.prediction import predict_traffic


def predict_batch(df):

    result = predict_traffic(df)

    predictions = result["predictions"]

    attack_count = sum(
        p["status"] == "Attack"
        for p in predictions
    )

    normal_count = len(predictions) - attack_count

    low_confidence_count = sum(
        p["low_confidence"]
        for p in predictions
    )

    distribution = Counter(
        p["attack_type"]
        for p in predictions
    )

    result["summary"] = {
        "total_records": len(predictions),
        "normal_count": normal_count,
        "attack_count": attack_count,
        "low_confidence_count": low_confidence_count,
        "attack_percentage": round(
            attack_count / len(predictions) * 100, 2
        ) if predictions else 0,
        "class_distribution": dict(distribution)
    }

    # Include actual labels if available
    if "Actual Label" in df.columns:

        actual_labels = df["Actual Label"].astype(str).tolist()

        correct = 0

        for prediction, actual in zip(
            predictions, actual_labels
        ):

            prediction["actual_label"] = actual

            prediction["correct_prediction"] = (
                prediction["attack_type"] == actual
            )

            correct += prediction["correct_prediction"]

        result["summary"]["accuracy"] = round(
            correct / len(predictions) * 100, 2
        ) if predictions else 0

    return result