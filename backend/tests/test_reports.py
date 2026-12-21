from unittest.mock import patch


def test_analysis_without_report(client):

    response = client.get(
        "/api/test-analysis",
        params={
            "index": 0,
            "include_report": False
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["prediction"]["attack_type"] == "DDoS"

    assert len(data["shap_explanation"]) == 10

    assert data["security_report"] is None

    assert (
        data["security_report_status"]
        == "Not requested"
    )


def test_successful_report_generation(client):

    mock_report = {
        "summary": "Possible DDoS traffic detected.",
        "attack_description": "Potential denial of service.",
        "risk_level": "High",
        "key_indicators": [
            "Unusual traffic characteristics"
        ],
        "prediction_explanation":
            "SHAP features support the prediction.",
        "potential_impact": [
            "Service disruption"
        ],
        "recommended_actions": [
            "Review network monitoring logs"
        ],
        "uncertainty_note":
            "The prediction requires verification."
    }

    with patch(
        "services.analysis.generate_security_report",
        return_value=mock_report
    ) as generator:

        response = client.get(
            "/api/test-analysis",
            params={
                "index": 0,
                "include_report": True
            }
        )

        generator.assert_called_once()

    assert response.status_code == 200

    data = response.json()

    assert (
        data["security_report_status"]
        == "Generated"
    )

    assert data["security_report"] == mock_report


def test_report_generation_failure(client):

    with patch(
        "services.analysis.generate_security_report",
        return_value=None
    ):

        response = client.get(
            "/api/test-analysis",
            params={
                "index": 0,
                "include_report": True
            }
        )

    assert response.status_code == 200

    data = response.json()

    assert (
        data["security_report_status"]
        == "Unavailable"
    )

    assert data["security_report"] is None

    assert data["prediction"]["attack_type"] == "DDoS"

    assert len(data["shap_explanation"]) == 10


def test_report_not_requested(client):

    with patch(
        "services.analysis.generate_security_report"
    ) as generator:

        response = client.get(
            "/api/test-analysis",
            params={
                "index": 0,
                "include_report": False
            }
        )

        generator.assert_not_called()

    assert response.status_code == 200