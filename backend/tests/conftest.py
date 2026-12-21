from pathlib import Path

import pandas as pd
import pytest

from fastapi.testclient import TestClient
from main import app


BASE_DIR = Path(__file__).resolve().parent.parent


@pytest.fixture(scope="session")
def client():

    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(scope="session")
def dataset():

    return pd.read_csv(
        BASE_DIR / "data" / "test_traffic.csv"
    )


@pytest.fixture
def attack_sample(dataset):

    return (
        dataset.iloc[0]
        .drop("Actual Label")
        .to_dict()
    )


@pytest.fixture
def normal_sample(dataset):

    return (
        dataset.iloc[1]
        .drop("Actual Label")
        .to_dict()
    )