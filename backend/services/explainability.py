import shap
import numpy as np
import time

from services.model_loader import (
    model,
    label_encoder,
    feature_names
)

from services.preprocessing import preprocess_data

# Initialize once when the backend starts
explainer = shap.TreeExplainer(model)

print("SHAP explainer initialized successfully")

def explain_prediction(data, top_n=10):

    start = time.perf_counter()

    processed = preprocess_data(data)

    if len(processed) != 1:
        raise ValueError("Provide exactly one traffic record")

    # Predict attack class
    prediction = int(model.predict(processed)[0])

    probabilities = model.predict_proba(processed)[0]

    label = str(
        label_encoder.inverse_transform([prediction])[0]
    )

    class_index = int(
        np.where(model.classes_ == prediction)[0][0]
    )

    confidence = float(
        probabilities[class_index] * 100
    )

    # Calculate SHAP values
    shap_values = explainer(processed)

    contributions = shap_values.values[
        0, :, class_index
    ]

    feature_contributions = []

    for i, feature in enumerate(feature_names):

        value = float(contributions[i])

        feature_contributions.append({

            "Feature": feature,

            "Feature Value": float(
                processed.iloc[0, i]
            ),

            "SHAP Value": value,

            "Importance": abs(value),

            "Impact": (
                "Supports prediction" if value > 0
                else "Opposes prediction" if value < 0
                else "Neutral"
            )
        })

    # Sort by absolute SHAP contribution
    feature_contributions.sort(
        key=lambda x: x["Importance"],
        reverse=True
    )

    return {

        "predicted_label": label,

        "confidence": confidence,

        "status": (
            "Normal" if label == "BENIGN"
            else "Attack"
        ),

        "low_confidence": confidence < 80,

        "feature_contributions":
            feature_contributions[:top_n],

        "base_value": float(
            shap_values.base_values[0, class_index]
        ),

        "model_output": float(
            shap_values.base_values[0, class_index]
            + contributions.sum()
        ),

        "execution_time_seconds": round(
            time.perf_counter() - start, 6
        )
    }