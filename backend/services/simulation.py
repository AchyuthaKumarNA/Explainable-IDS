import random

from services.dataset_loader import load_test_dataset
from services.prediction import predict_traffic


def get_simulation_info():

    df = load_test_dataset()

    return {
        "dataset": "CIC-IDS2017",
        "simulation_type": "Dataset replay",
        "total_records": len(df),
        "supported_modes": ["sequential", "random"]
    }


def simulate_traffic(index=0, mode="sequential"):

    df = load_test_dataset()

    total_records = len(df)

    if mode == "random":

        index = random.randrange(total_records)

    elif mode == "sequential":

        if index < 0 or index >= total_records:
            raise ValueError(
                "Invalid simulation record index"
            )

    else:

        raise ValueError("Invalid simulation mode")

    sample = df.iloc[[index]]

    result = predict_traffic(sample)

    prediction = result["predictions"][0]

    actual_label = str(
        sample.iloc[0]["Actual Label"]
    )

    return {
        "record_index": index,
        "next_index": (index + 1) % total_records,
        "prediction": prediction,
        "actual_label": actual_label,
        "correct_prediction": (
            prediction["attack_type"] == actual_label
        ),
        "execution_time_seconds": (
            result["execution_time_seconds"]
        )
    }