from pathlib import Path
from functools import lru_cache

import pandas as pd


BASE_DIR = Path(__file__).resolve().parent.parent

DATA_PATH = BASE_DIR / "data" / "test_traffic.csv"


@lru_cache(maxsize=1)
def load_test_dataset():

    if not DATA_PATH.exists():
        raise FileNotFoundError(
            "Test dataset not found"
        )

    df = pd.read_csv(DATA_PATH)

    if df.empty:
        raise ValueError(
            "Test dataset is empty"
        )

    return df