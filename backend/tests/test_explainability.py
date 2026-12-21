import math

import pytest


def test_local_explanation(client, attack_sample):

    response = client.post(
        "/api/explain",
        json={"features": attack_sample}
    )

    assert response.status_code == 200

    data = response.json()

    assert data["predicted_label"] == "DDoS"

    contributions = data["feature_contributions"]

    assert len(contributions) == 10

    for feature in contributions:

        assert "Feature" in feature
        assert "Feature Value" in feature
        assert "SHAP Value" in feature
        assert "Impact" in feature

        assert math.isfinite(
            feature["SHAP Value"]
        )

        assert feature["Importance"] == pytest.approx(
            abs(feature["SHAP Value"])
        )


def test_shap_feature_ranking(client, attack_sample):

    response = client.post(
        "/api/explain",
        json={"features": attack_sample}
    )

    assert response.status_code == 200

    contributions = response.json()[
        "feature_contributions"
    ]

    importance = [
        feature["Importance"]
        for feature in contributions
    ]

    assert importance == sorted(
        importance,
        reverse=True
    )


def test_global_explanation(client):

    response = client.get(
        "/api/explain/global",
        params={"sample_size": 100}
    )

    assert response.status_code == 200

    data = response.json()

    assert data["sample_size"] == 100
    assert data["total_features"] == 69
    assert data["total_classes"] == 15

    features = data["feature_importance"]

    assert len(features) == 69

    assert len({
        feature["feature"]
        for feature in features
    }) == 69

    total_importance = sum(
        feature["relative_importance"]
        for feature in features
    )

    assert total_importance == pytest.approx(
        100,
        abs=0.001
    )


def test_invalid_global_sample_size(client):

    response = client.get(
        "/api/explain/global",
        params={"sample_size": 200}
    )

    assert response.status_code == 400


def test_shap_additivity(attack_sample):

    import pandas as pd
    import numpy as np

    from services.model_loader import model
    from services.preprocessing import preprocess_data
    from services.explainability import explainer

    processed = preprocess_data(
        pd.DataFrame([attack_sample])
    )

    prediction = model.predict(processed)[0]

    class_index = int(
        np.where(model.classes_ == prediction)[0][0]
    )

    shap_values = explainer(processed)

    baseline = shap_values.base_values[
        0, class_index
    ]

    contributions = shap_values.values[
        0, :, class_index
    ]

    reconstructed_output = (
        baseline + contributions.sum()
    )

    actual_output = model.predict(
        processed,
        output_margin=True
    )[0, class_index]

    assert len(contributions) == 69

    assert reconstructed_output == pytest.approx(
        actual_output,
        abs=0.001
    )