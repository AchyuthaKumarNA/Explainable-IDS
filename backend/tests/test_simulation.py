import pytest


def test_simulation_info(client):

    response = client.get(
        "/api/simulation/info"
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_records"] == 8187

    assert "sequential" in data["supported_modes"]
    assert "random" in data["supported_modes"]


def test_sequential_simulation(client):

    response = client.get(
        "/api/simulation/next",
        params={
            "index": 0,
            "mode": "sequential"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["record_index"] == 0
    assert data["next_index"] == 1

    assert (
        data["prediction"]["attack_type"]
        == "DDoS"
    )


def test_random_simulation(client):

    for _ in range(5):

        response = client.get(
            "/api/simulation/next",
            params={"mode": "random"}
        )

        assert response.status_code == 200

        data = response.json()

        assert 0 <= data["record_index"] < 8187


def test_simulation_wraparound(client):

    response = client.get(
        "/api/simulation/next",
        params={"index": 8186}
    )

    assert response.status_code == 200

    assert response.json()["next_index"] == 0


@pytest.mark.parametrize("index", [-1, 8187])
def test_invalid_simulation_index(client, index):

    response = client.get(
        "/api/simulation/next",
        params={"index": index}
    )

    assert response.status_code == 400


def test_invalid_simulation_mode(client):

    response = client.get(
        "/api/simulation/next",
        params={"mode": "invalid"}
    )

    assert response.status_code == 422