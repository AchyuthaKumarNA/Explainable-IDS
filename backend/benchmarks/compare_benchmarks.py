from pathlib import Path

import pandas as pd


BASE_DIR = Path(__file__).resolve().parent.parent
RESULTS_DIR = BASE_DIR / "results"


for name in ["model_benchmark", "api_benchmark"]:

    before = pd.read_csv(
        RESULTS_DIR / f"{name}_before.csv"
    )

    after = pd.read_csv(
        RESULTS_DIR / f"{name}.csv"
    )

    comparison = before.merge(
        after,
        on="Operation",
        suffixes=("_Before", "_After")
    )

    comparison["Latency Improvement (%)"] = (
        (
            comparison["Mean (ms)_Before"]
            - comparison["Mean (ms)_After"]
        )
        / comparison["Mean (ms)_Before"] * 100
    )

    output = comparison[[
        "Operation",
        "Mean (ms)_Before",
        "Mean (ms)_After",
        "Latency Improvement (%)"
    ]].round(4)

    print("\n", name.upper())

    print(output.to_string(index=False))

    output.to_csv(
        RESULTS_DIR / f"{name}_comparison.csv",
        index=False
    )