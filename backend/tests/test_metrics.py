import pytest


def test_model_metrics(client):

    response = client.get("/api/metrics")

    assert response.status_code == 200

    data = response.json()

    xgb = next(
        item
        for item in data["multiclass_metrics"]
        if item["Model"] == "XGBoost"
    )

    assert xgb["Accuracy (%)"] == pytest.approx(
        98.5465,
        abs=0.01
    )

    assert xgb["F1-score (%)"] == pytest.approx(
        93.8509,
        abs=0.01
    )


def test_binary_confusion_matrix(client):

    response = client.get(
        "/api/metrics/binary-confusion-matrix"
    )

    assert response.status_code == 200

    data = response.json()

    assert data["true_negatives"] == 985
    assert data["false_positives"] == 7
    assert data["false_negatives"] == 2
    assert data["true_positives"] == 7193

    assert data["matrix"] == [
        [985, 7],
        [2, 7193]
    ]

    assert data["false_positive_rate"] == pytest.approx(
        0.7056,
        abs=0.001
    )


def test_multiclass_confusion_matrix(client):

    response = client.get(
        "/api/metrics/confusion-matrix"
    )

    assert response.status_code == 200

    data = response.json()

    matrix = data["matrix"]

    assert len(matrix) == 15

    assert all(
        len(row) == 15
        for row in matrix
    )

    assert sum(
        sum(row)
        for row in matrix
    ) == 8187

    correct = sum(
        matrix[i][i]
        for i in range(15)
    )

    assert correct == 8068


def test_classification_report(client):

    response = client.get(
        "/api/metrics/classification-report"
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data["class_metrics"]) == 15

    assert sum(
        item["support"]
        for item in data["class_metrics"]
    ) == 8187


def test_misclassified_records(client):

    response = client.get(
        "/api/metrics/misclassified"
    )

    assert response.status_code == 200

    data = response.json()

    assert data["misclassified_count"] == 119
    assert len(data["records"]) == 119

    for record in data["records"]:

        assert (
            record["Actual Label"]
            != record["Predicted Label"]
        )


def test_error_categories(client):

    response = client.get(
        "/api/metrics/misclassified"
    )

    assert response.status_code == 200

    records = response.json()["records"]

    false_positives = sum(
        r["Actual Label"] == "BENIGN"
        and r["Predicted Label"] != "BENIGN"
        for r in records
    )

    false_negatives = sum(
        r["Actual Label"] != "BENIGN"
        and r["Predicted Label"] == "BENIGN"
        for r in records
    )

    subtype_errors = sum(
        r["Actual Label"] != "BENIGN"
        and r["Predicted Label"] != "BENIGN"
        for r in records
    )

    assert false_positives == 7
    assert false_negatives == 2
    assert subtype_errors == 110