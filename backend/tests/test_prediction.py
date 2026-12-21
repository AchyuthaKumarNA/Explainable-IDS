import pytest


def test_attack_prediction(client, attack_sample):

    response = client.post(
        "/api/predict",
        json={"features": attack_sample}
    )

    assert response.status_code == 200

    data = response.json()

    prediction = data["predictions"][0]

    assert data["total_records"] == 1
    assert prediction["attack_type"] == "DDoS"
    assert prediction["status"] == "Attack"
    assert 0 <= prediction["confidence"] <= 100


def test_normal_prediction(client, normal_sample):

    response = client.post(
        "/api/predict",
        json={"features": normal_sample}
    )

    assert response.status_code == 200

    prediction = response.json()["predictions"][0]

    assert prediction["attack_type"] == "BENIGN"
    assert prediction["status"] == "Normal"


def test_missing_feature(client, attack_sample):

    features = attack_sample.copy()

    features.pop(next(iter(features)))

    response = client.post(
        "/api/predict",
        json={"features": features}
    )

    assert response.status_code == 400


def test_extra_feature(client, attack_sample):

    features = attack_sample.copy()

    features["invalid_feature"] = 123

    response = client.post(
        "/api/predict",
        json={"features": features}
    )

    assert response.status_code == 400


def test_invalid_feature_value(client, attack_sample):

    features = attack_sample.copy()

    features[next(iter(features))] = "invalid"

    response = client.post(
        "/api/predict",
        json={"features": features}
    )

    assert response.status_code == 422


def test_missing_request_body(client):

    response = client.post(
        "/api/predict",
        json={}
    )

    assert response.status_code == 422


def test_feature_order_independence(client, attack_sample):

    original = client.post(
        "/api/predict",
        json={"features": attack_sample}
    )

    reversed_features = dict(
        reversed(list(attack_sample.items()))
    )

    reordered = client.post(
        "/api/predict",
        json={"features": reversed_features}
    )

    assert original.status_code == 200
    assert reordered.status_code == 200

    assert (
        original.json()["predictions"]
        == reordered.json()["predictions"]
    )


def test_missing_value_imputation(client, attack_sample):

    features = attack_sample.copy()

    features[next(iter(features))] = None

    response = client.post(
        "/api/predict",
        json={"features": features}
    )

    assert response.status_code == 200


def test_batch_prediction(client, dataset):

    sample = dataset.head(100)

    response = client.post(
        "/api/predict/batch",
        files={
            "file": (
                "traffic.csv",
                sample.to_csv(index=False),
                "text/csv"
            )
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_records"] == 100
    assert len(data["predictions"]) == 100

    summary = data["summary"]

    assert (
        summary["normal_count"]
        + summary["attack_count"]
    ) == 100

    assert 0 <= summary["accuracy"] <= 100


def test_unlabelled_batch(client, dataset):

    sample = (
        dataset.head(100)
        .drop(columns=["Actual Label"])
    )

    response = client.post(
        "/api/predict/batch",
        files={
            "file": (
                "traffic.csv",
                sample.to_csv(index=False),
                "text/csv"
            )
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_records"] == 100
    assert "accuracy" not in data["summary"]


def test_invalid_file_type(client):

    response = client.post(
        "/api/predict/batch",
        files={
            "file": (
                "invalid.txt",
                "invalid content",
                "text/plain"
            )
        }
    )

    assert response.status_code == 400


@pytest.mark.parametrize("index", [-1, 8187, 99999])
def test_invalid_record_index(client, index):

    response = client.get(
        "/api/test-analysis",
        params={
            "index": index,
            "include_report": False
        }
    )

    assert response.status_code == 400