import time
import argparse
from pathlib import Path

import httpx
import numpy as np
import pandas as pd


BASE_DIR = Path(__file__).resolve().parent.parent

RESULTS_DIR = BASE_DIR / "results"
RESULTS_DIR.mkdir(exist_ok=True)

BASE_URL = "http://127.0.0.1:8000"

parser = argparse.ArgumentParser()

parser.add_argument(
    "--gemini",
    action="store_true",
    help="Include real Gemini report generation"
)

args = parser.parse_args()

df = pd.read_csv(
    BASE_DIR / "data" / "test_traffic.csv"
)

sample = (
    df.iloc[0]
    .drop("Actual Label")
    .to_dict()
)

results = []


def benchmark(
    name,
    request_function,
    repetitions=10,
    records=1,
    require_report=False
):

    times = []
    failures = 0

    for i in range(repetitions):

        try:

            start = time.perf_counter()

            response = request_function()

            elapsed = time.perf_counter() - start

            response.raise_for_status()

            if require_report:

                data = response.json()

                if data.get("security_report_status") != "Generated":

                    failures += 1

                    print("Security report unavailable")

                    continue

            times.append(elapsed * 1000)

            print(
                f"{name} [{i + 1}/{repetitions}]: "
                f"{elapsed * 1000:.2f} ms"
            )

        except Exception as e:

            failures += 1

            print(f"Request failed: {e}")


    average = float(np.mean(times)) if times else None

    result = {
        "Operation": name,
        "Records": records,
        "Requests": repetitions,
        "Successful": len(times),
        "Failed": failures,
        "Mean (ms)": round(average, 4) if times else None,
        "Median (ms)": round(
            float(np.median(times)), 4
        ) if times else None,
        "Min (ms)": round(min(times), 4) if times else None,
        "Max (ms)": round(max(times), 4) if times else None,
        "P95 (ms)": round(
            float(np.percentile(times, 95)), 4
        ) if times else None,
        "Records/sec": round(
            records / (average / 1000), 2
        ) if average else None
    }

    results.append(result)

    print("\nSummary:", result, "\n")


with httpx.Client(
    base_url=BASE_URL,
    timeout=180.0
) as client:

    # Verify backend connection
    try:

        response = client.get("/api/health")

        response.raise_for_status()

    except Exception:

        raise SystemExit(
            "Backend unavailable. Start Uvicorn first."
        )


    print("=" * 60)
    print("EXPLAINABLE IDS - API BENCHMARK")
    print("=" * 60)


    # Warm-up
    for _ in range(5):

        client.post(
            "/api/predict",
            json={"features": sample}
        ).raise_for_status()


    # Health API
    benchmark(
        "Health API",
        lambda: client.get("/api/health"),
        repetitions=30
    )


    # Single prediction
    benchmark(
        "Single Prediction API",
        lambda: client.post(
            "/api/predict",
            json={"features": sample}
        ),
        repetitions=100
    )


    # Local SHAP
    benchmark(
        "Local SHAP API",
        lambda: client.post(
            "/api/explain",
            json={"features": sample}
        ),
        repetitions=30
    )


    # Complete analysis without Gemini
    benchmark(
        "Analysis API without Gemini",
        lambda: client.get(
            "/api/test-analysis",
            params={
                "index": 0,
                "include_report": False
            }
        ),
        repetitions=30
    )


    # Batch prediction
    for size in [100, 1000, len(df)]:

        csv_content = df.head(size).to_csv(
            index=False
        ).encode("utf-8")

        benchmark(
            f"Batch API - {size}",
            lambda: client.post(
                "/api/predict/batch",
                files={
                    "file": (
                        "traffic.csv",
                        csv_content,
                        "text/csv"
                    )
                }
            ),
            repetitions=10,
            records=size
        )


    # Simulation
    benchmark(
        "Traffic Simulation API",
        lambda: client.get(
            "/api/simulation/next",
            params={"mode": "random"}
        ),
        repetitions=50
    )


    # Model evaluation
    benchmark(
        "Model Metrics API",
        lambda: client.get("/api/metrics"),
        repetitions=20
    )


    # Cached global SHAP
    client.get(
        "/api/explain/global",
        params={"sample_size": 500}
    ).raise_for_status()

    benchmark(
        "Global SHAP API - Cached",
        lambda: client.get(
            "/api/explain/global",
            params={"sample_size": 500}
        ),
        repetitions=20,
        records=500
    )


    # Optional Gemini benchmark
    if args.gemini:

        for index in [0, 1, 100, 84, 7250]:

            benchmark(
                f"Gemini Analysis - Record {index}",
                lambda: client.get(
                    "/api/test-analysis",
                    params={
                        "index": index,
                        "include_report": True
                    }
                ),
                repetitions=3,
                require_report=True
            )

    else:

        print(
            "\nGemini benchmark skipped. "
            "Use --gemini to enable it."
        )


filename = (
    "api_benchmark_with_gemini.csv"
    if args.gemini
    else "api_benchmark.csv"
)

pd.DataFrame(results).to_csv(
    RESULTS_DIR / filename,
    index=False
)

print(f"\nResults saved to: {RESULTS_DIR / filename}")