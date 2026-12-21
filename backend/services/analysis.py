import time

from services.explainability import explain_prediction
from services.report_generator import generate_security_report

def analyze_network_traffic(
    data,
    include_report=True
):

    start = time.perf_counter()

    explanation = explain_prediction(data)

    prediction_time = time.perf_counter() - start

    report = None
    report_time = 0
    report_status = "Not requested"

    if include_report:

        report_start = time.perf_counter()

        report = generate_security_report(
            explanation
        )

        report_time = (
            time.perf_counter() - report_start
        )

        report_status = (
            "Generated"
            if report is not None
            else "Unavailable"
        )

    return {

        "prediction": {

            "attack_type":
                explanation["predicted_label"],

            "confidence":
                explanation["confidence"],

            "status":
                explanation["status"],

            "low_confidence":
                explanation["low_confidence"]
        },

        "shap_explanation":
            explanation["feature_contributions"],

        "base_value":
            explanation["base_value"],

        "model_output":
            explanation["model_output"],

        "security_report_status":
            report_status,

        "security_report":
            report,

        "performance": {

            "prediction_and_shap_seconds":
                round(prediction_time, 6),

            "report_generation_seconds":
                round(report_time, 6),

            "total_seconds":
                round(
                    time.perf_counter() - start,
                    6
                )
        }
    }