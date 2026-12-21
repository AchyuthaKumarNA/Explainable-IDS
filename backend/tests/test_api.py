def test_root(client):

    response = client.get("/")

    assert response.status_code == 200


def test_health(client):

    response = client.get("/api/health")

    assert response.status_code == 200

    data = response.json()

    assert data["model_loaded"] is True


def test_model_info(client):

    response = client.get("/api/model/info")

    assert response.status_code == 200

    data = response.json()

    assert data["model"] == "XGBoost"
    assert data["number_of_features"] == 69
    assert data["number_of_classes"] == 15
    assert "BENIGN" in data["classes"]
    assert "DDoS" in data["classes"]


def test_features(client):

    response = client.get("/api/features")

    assert response.status_code == 200

    data = response.json()

    assert data["total_features"] == 69
    assert len(data["features"]) == 69
    assert len(set(data["features"])) == 69


def test_dataset_stats(client):

    response = client.get("/api/dataset/stats")

    assert response.status_code == 200

    data = response.json()

    assert data["total_records"] == 8187
    assert data["total_features"] == 69
    assert data["total_classes"] == 15
    assert data["normal_records"] == 992
    assert data["attack_records"] == 7195

    assert sum(
        data["class_distribution"].values()
    ) == 8187


def test_invalid_endpoint(client):

    response = client.get("/api/nonexistent")

    assert response.status_code == 404