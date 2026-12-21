import time

from services.model_loader import model, label_encoder
from services.preprocessing import preprocess_data


def predict_traffic(data):

    start = time.perf_counter()

    processed = preprocess_data(data)

    predictions = model.predict(processed)

    probabilities = model.predict_proba(processed)

    labels = label_encoder.inverse_transform(
        predictions.astype(int)
    )

    results = []

    for i, label in enumerate(labels):

        confidence = float(
            probabilities[i].max() * 100
        )

        results.append({
            "attack_type": str(label),
            "confidence": round(confidence, 4),
            "status": (
                "Normal" if label == "BENIGN"
                else "Attack"
            ),
            "low_confidence": confidence < 80
        })

    execution_time = time.perf_counter() - start

    return {
        "total_records": len(results),
        "predictions": results,
        "execution_time_seconds": round(
            execution_time, 6
        )
    }