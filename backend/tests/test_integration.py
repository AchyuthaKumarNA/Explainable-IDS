import pytest


@pytest.mark.parametrize(
    "index",
    [0, 1, 100, 84, 1837, 177, 7250]
)
def test_cross_module_consistency(
    client, dataset, index
):

    sample = (
        dataset.iloc[index]
        .drop("Actual Label")
        .to_dict()
    )

    # Single prediction
    prediction_response = client.post(
        "/api/predict",
        json={"features": sample}
    )

    # Traffic analysis
    analysis_response = client.get(
        "/api/test-analysis",
        params={
            "index": index,
            "include_report": False
        }
    )

    # SHAP explanation
    explanation_response = client.post(
        "/api/explain",
        json={"features": sample}
    )

    # Traffic simulation
    simulation_response = client.get(
        "/api/simulation/next",
        params={
            "index": index,
            "mode": "sequential"
        }
    )

    # Verify successful responses
    for response in [
        prediction_response,
        analysis_response,
        explanation_response,
        simulation_response
    ]:
        assert response.status_code == 200

    prediction = prediction_response.json()[
        "predictions"
    ][0]

    analysis = analysis_response.json()[
        "prediction"
    ]

    explanation = explanation_response.json()

    simulation = simulation_response.json()[
        "prediction"
    ]

    # Verify identical predicted classes
    assert (
        prediction["attack_type"]
        == analysis["attack_type"]
        == explanation["predicted_label"]
        == simulation["attack_type"]
    )

    # Verify consistent confidence
    for confidence in [
        analysis["confidence"],
        explanation["confidence"],
        simulation["confidence"]
    ]:

        assert confidence == pytest.approx(
            prediction["confidence"],
            abs=0.001
        )

    # Verify traffic status
    assert (
        prediction["status"]
        == analysis["status"]
        == explanation["status"]
        == simulation["status"]
    )

    # Verify actual dataset label
    assert (
        analysis_response.json()["actual_label"]
        == simulation_response.json()["actual_label"]
        == dataset.iloc[index]["Actual Label"]
    )


def test_full_dataset_consistency(client, dataset):

    response = client.post(
        "/api/predict/batch",
        files={
            "file": (
                "test_traffic.csv",
                dataset.to_csv(index=False),
                "text/csv"
            )
        }
    )

    assert response.status_code == 200

    data = response.json()
    summary = data["summary"]

    assert data["total_records"] == 8187

    assert summary["normal_count"] == 987
    assert summary["attack_count"] == 7200

    assert summary["accuracy"] == pytest.approx(
        98.5465,
        abs=0.01
    )

    incorrect = sum(
        not record["correct_prediction"]
        for record in data["predictions"]
    )

    assert incorrect == 119


def test_error_record_alignment(client, dataset):

    response = client.get(
        "/api/metrics/misclassified"
    )

    assert response.status_code == 200

    records = response.json()["records"]

    for record in records:

        index = record["record_index"]

        assert (
            dataset.iloc[index]["Actual Label"]
            == record["Actual Label"]
        )

    # Verify predictions for selected error records
    for record in records[:5]:

        response = client.get(
            "/api/test-analysis",
            params={
                "index": record["record_index"],
                "include_report": False
            }
        )

        assert response.status_code == 200

        result = response.json()

        assert result["correct_prediction"] is False

        assert (
            result["prediction"]["attack_type"]
            == record["Predicted Label"]
        )