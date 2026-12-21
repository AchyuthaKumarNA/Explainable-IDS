from pathlib import Path
import pandas as pd

from sklearn.metrics import (
    confusion_matrix,
    classification_report
)

from services.model_loader import label_encoder


BASE_DIR = Path(__file__).resolve().parent.parent
RESULTS_DIR = BASE_DIR / "results"


# Load saved CSV files
def load_csv(filename):

    path = RESULTS_DIR / filename

    if not path.exists():
        raise FileNotFoundError(
            f"{filename} not found"
        )

    return pd.read_csv(path)


# Model evaluation metrics
def get_model_metrics():

    multiclass = load_csv(
        "test_multiclass_results.csv"
    )

    binary = load_csv(
        "test_binary_results.csv"
    )

    return {
        "model": "XGBoost",
        "dataset": "CIC-IDS2017",
        "evaluation_type": "Held-out test dataset",

        "multiclass_metrics":
            multiclass.to_dict(orient="records"),

        "binary_metrics":
            binary.to_dict(orient="records")
    }


# Load final predictions
def get_final_predictions():

    return load_csv("final_predictions.csv")


# Multiclass confusion matrix
def get_multiclass_confusion_matrix():

    df = get_final_predictions()

    labels = label_encoder.classes_.tolist()

    matrix = confusion_matrix(
        df["Actual Label"],
        df["Predicted Label"],
        labels=labels
    )

    return {
        "model": "XGBoost",
        "type": "Multiclass",
        "total_records": len(df),
        "labels": labels,
        "matrix": matrix.tolist()
    }


# Binary confusion matrix
def get_binary_confusion_matrix():

    df = get_final_predictions()

    actual = (
        df["Actual Label"] != "BENIGN"
    ).astype(int)

    predicted = (
        df["Predicted Label"] != "BENIGN"
    ).astype(int)

    matrix = confusion_matrix(
        actual,
        predicted,
        labels=[0, 1]
    )

    tn, fp, fn, tp = matrix.ravel()

    return {
        "model": "XGBoost",
        "type": "Binary",
        "labels": ["Normal", "Attack"],
        "matrix": matrix.tolist(),

        "true_negatives": int(tn),
        "false_positives": int(fp),
        "false_negatives": int(fn),
        "true_positives": int(tp),

        "false_positive_rate":
            round(float(fp / (fp + tn) * 100), 4),

        "attack_detection_rate":
            round(float(tp / (tp + fn) * 100), 4)
    }


# Per-class classification report
def get_classification_report():

    df = get_final_predictions()

    labels = label_encoder.classes_.tolist()

    report = classification_report(
        df["Actual Label"],
        df["Predicted Label"],
        labels=labels,
        output_dict=True,
        zero_division=0
    )

    class_metrics = []

    for label in labels:

        metrics = report[label]

        class_metrics.append({
            "class": label,

            "precision":
                round(metrics["precision"] * 100, 4),

            "recall":
                round(metrics["recall"] * 100, 4),

            "f1_score":
                round(metrics["f1-score"] * 100, 4),

            "support":
                int(metrics["support"])
        })

    return {
        "model": "XGBoost",
        "total_records": len(df),

        "accuracy":
            round(report["accuracy"] * 100, 4),

        "macro_average": {
            "precision":
                round(report["macro avg"]["precision"] * 100, 4),

            "recall":
                round(report["macro avg"]["recall"] * 100, 4),

            "f1_score":
                round(report["macro avg"]["f1-score"] * 100, 4)
        },

        "class_metrics": class_metrics
    }


# Misclassified records
def get_misclassified_records():

    df = get_final_predictions()

    incorrect = df[
        df["Actual Label"] != df["Predicted Label"]
    ].copy()

    incorrect.insert(
        0,
        "record_index",
        incorrect.index
    )

    incorrect = incorrect.sort_values(
        "Confidence (%)",
        ascending=True
    )

    return {
        "total_records": len(df),

        "misclassified_count": len(incorrect),

        "misclassification_rate":
            round(len(incorrect) / len(df) * 100, 4),

        "records":
            incorrect.to_dict(orient="records")
    }