import sys
import time
import platform
from pathlib import Path

import numpy as np
import pandas as pd
import psutil


BASE_DIR = Path(__file__).resolve().parent.parent

sys.path.insert(0, str(BASE_DIR))

from services.prediction import predict_traffic
from services.explainability import explain_prediction
from services.global_explainability import get_global_explanation


RESULTS_DIR = BASE_DIR / "results"
RESULTS_DIR.mkdir(exist_ok=True)

process = psutil.Process()

df = pd.read_csv(
    BASE_DIR / "data" / "test_traffic.csv"
)

results = []


def benchmark(name, function, records=1, repetitions=10):

    times = []

    for _ in range(repetitions):

        start = time.perf_counter()

        function()

        elapsed = time.perf_counter() - start

        times.append(elapsed * 1000)

    average = np.mean(times)

    result = {
        "Operation": name,
        "Records": records,
        "Repetitions": repetitions,
        "Mean (ms)": round(float(average), 4),
        "Median (ms)": round(float(np.median(times)), 4),
        "Min (ms)": round(float(np.min(times)), 4),
        "Max (ms)": round(float(np.max(times)), 4),
        "P95 (ms)": round(float(np.percentile(times, 95)), 4),
        "Records/sec": round(records / (average / 1000), 2)
    }

    results.append(result)

    print(f"\n{name}")

    for key, value in result.items():

        print(f"{key}: {value}")

    return result


print("=" * 60)
print("EXPLAINABLE IDS - MODEL BENCHMARK")
print("=" * 60)

print("Operating System:", platform.platform())
print("Processor:", platform.processor())
print("Logical CPU Cores:", psutil.cpu_count())
print("Physical CPU Cores:", psutil.cpu_count(logical=False))

print(
    "System RAM (GB):",
    round(psutil.virtual_memory().total / 1024**3, 2)
)

print("Dataset Records:", len(df))


# Warm-up
print("\nWarming up model...")

for _ in range(5):

    predict_traffic(df.iloc[[0]])
    explain_prediction(df.iloc[[0]])


memory_before = process.memory_info().rss / 1024**2

cpu_before = process.cpu_times()

benchmark_start = time.perf_counter()


# 1. Single-record prediction
samples = df.sample(n=100, random_state=42)

sample_iterator = iter(
    samples.iloc[[i]]
    for i in range(len(samples))
)

benchmark(
    "Single Record Prediction",
    lambda: predict_traffic(next(sample_iterator)),
    records=1,
    repetitions=100
)


# 2. Batch prediction
for size in [100, 500, 1000, 5000, len(df)]:

    batch = df.head(size)

    benchmark(
        f"Batch Prediction - {size}",
        lambda: predict_traffic(batch),
        records=size,
        repetitions=10
    )


# 3. Local SHAP
shap_samples = df.sample(n=30, random_state=42)

shap_iterator = iter(
    shap_samples.iloc[[i]]
    for i in range(len(shap_samples))
)

benchmark(
    "Local SHAP Explanation",
    lambda: explain_prediction(next(shap_iterator)),
    records=1,
    repetitions=30
)


# 4. Global SHAP without cached results
for size in [100, 250, 500, 1000]:

    def run_global_shap():

        get_global_explanation.cache_clear()

        return get_global_explanation(size)

    benchmark(
        f"Global SHAP - {size}",
        run_global_shap,
        records=size,
        repetitions=5
    )


# 5. Cached global SHAP
get_global_explanation.cache_clear()

get_global_explanation(500)

benchmark(
    "Global SHAP - 500 (Cached)",
    lambda: get_global_explanation(500),
    records=500,
    repetitions=100
)


# Resource usage
elapsed = time.perf_counter() - benchmark_start

cpu_after = process.cpu_times()

cpu_seconds = (
    cpu_after.user + cpu_after.system
    - cpu_before.user - cpu_before.system
)

memory_after = process.memory_info().rss / 1024**2


resources = {
    "Operating System": platform.platform(),
    "Processor": platform.processor(),
    "Logical CPU Cores": psutil.cpu_count(),
    "Physical CPU Cores": psutil.cpu_count(logical=False),
    "System RAM (GB)": round(
        psutil.virtual_memory().total / 1024**3, 2
    ),
    "Initial Memory (MB)": round(memory_before, 2),
    "Final Memory (MB)": round(memory_after, 2),
    "Memory Change (MB)": round(
        memory_after - memory_before, 2
    ),
    "Average Process CPU (%)": round(
        cpu_seconds / elapsed * 100, 2
    ),
    "Benchmark Duration (s)": round(elapsed, 2)
}


print("\n" + "=" * 60)
print("RESOURCE USAGE")
print("=" * 60)

for key, value in resources.items():

    print(f"{key}: {value}")


pd.DataFrame(results).to_csv(
    RESULTS_DIR / "model_benchmark.csv",
    index=False
)

pd.DataFrame([resources]).to_csv(
    RESULTS_DIR / "resource_benchmark.csv",
    index=False
)

print("\nBenchmark results saved successfully.")