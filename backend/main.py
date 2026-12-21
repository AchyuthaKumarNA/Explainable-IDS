from importlib.resources import path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pathlib import Path
import pandas as pd
from services.model_loader import (
    model,
    feature_names,
    label_encoder
)

from services.prediction import predict_traffic
from fastapi import UploadFile, File
from io import BytesIO
from services.batch_prediction import predict_batch
from services.explainability import explain_prediction
from services.analysis import analyze_network_traffic
from services.metrics import (
    get_model_metrics,
    get_final_predictions,
    get_multiclass_confusion_matrix,
    get_binary_confusion_matrix,
    get_classification_report,
    get_misclassified_records
)
from fastapi import Query
from services.global_explainability import get_global_explanation
from typing import Literal
from services.simulation import (
    get_simulation_info,
    simulate_traffic
)

from services.dataset_loader import load_test_dataset


app = FastAPI(
    title="Explainable Network Intrusion Detection System",
    description="AI-powered network security analysis",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

BASE_DIR = Path(__file__).resolve().parent


class PredictionRequest(BaseModel):
    features: dict[str, float | None]


@app.get("/")
def home():

    return {
        "message": "Intrusion Detection System API",
        "status": "Running"
    }


@app.get("/api/health")
def health():

    return {
        "status": "healthy",
        "model_loaded": True
    }


@app.get("/api/model/info")
def model_info():

    return {
        "model": "XGBoost",
        "number_of_features": len(feature_names),
        "number_of_classes": len(
            label_encoder.classes_
        ),
        "classes": label_encoder.classes_.tolist()
    }


@app.get("/api/features")
def get_features():

    return {
        "total_features": len(feature_names),
        "features": feature_names
    }


@app.post("/api/predict")
def predict(request: PredictionRequest):

    try:

        return predict_traffic(
            [request.features]
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


@app.get("/api/samples")
def get_samples(limit: int = 5):

    if not 1 <= limit <= 100:

        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 100"
        )

    df = load_test_dataset()

    return {
        "total_records": len(df),
        "samples": df.head(limit).to_dict(
            orient="records"
        )
    }


@app.get("/api/test-prediction")
def test_prediction():

    df = load_test_dataset()

    sample = df.iloc[[0]]

    actual_label = str(
        sample["Actual Label"].iloc[0]
    )

    result = predict_traffic(sample)

    result["actual_label"] = actual_label

    result["correct_prediction"] = (
        result["predictions"][0]["attack_type"]
        == actual_label
    )

    return result

@app.post("/api/predict/batch")
def batch_prediction(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".csv"):

        raise HTTPException(
            status_code=400,
            detail="Only CSV files are supported"
        )

    try:

        content = file.file.read(20 * 1024 * 1024 + 1)

        if len(content) > 20 * 1024 * 1024:
            raise ValueError("File exceeds 20 MB limit")

        df = pd.read_csv(BytesIO(content))

        if df.empty:
            raise ValueError("CSV file is empty")

        if len(df) > 50000:
            raise ValueError("Maximum 50000 records allowed")

        return predict_batch(df)

    except (ValueError, pd.errors.ParserError) as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

@app.post("/api/explain")
def explain(request: PredictionRequest):

    try:

        return explain_prediction(
            [request.features]
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

@app.get("/api/test-explanation")
def test_explanation(index: int = 0):

    df = load_test_dataset()

    if not 0 <= index < len(df):

        raise HTTPException(
            status_code=400,
            detail="Invalid record index"
        )

    sample = df.iloc[[index]]

    result = explain_prediction(sample)

    result["actual_label"] = str(
        sample["Actual Label"].iloc[0]
    )

    result["correct_prediction"] = (
        result["predicted_label"]
        == result["actual_label"]
    )

    return result

@app.post("/api/analyze")
def analyze(
    request: PredictionRequest,
    include_report: bool = False
):

    try:

        return analyze_network_traffic(
            [request.features],
            include_report=include_report
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

@app.post("/api/report")
def generate_report(request: PredictionRequest):

    try:

        return analyze_network_traffic(
            [request.features],
            include_report=True
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

@app.get("/api/test-analysis")
def test_analysis(
    index: int = 0,
    include_report: bool = False
):

    df = load_test_dataset()

    if not 0 <= index < len(df):

        raise HTTPException(
            status_code=400,
            detail="Invalid record index"
        )

    sample = df.iloc[[index]]

    result = analyze_network_traffic(
        sample,
        include_report=include_report
    )

    result["actual_label"] = str(
        sample["Actual Label"].iloc[0]
    )

    result["correct_prediction"] = (
        result["prediction"]["attack_type"]
        == result["actual_label"]
    )

    return result

@app.get("/api/metrics")
def model_metrics():

    try:

        return get_model_metrics()

    except FileNotFoundError as e:

        raise HTTPException(
            status_code=404,
            detail=str(e)
        )

@app.get("/api/dataset/stats")
def dataset_statistics():

    path = BASE_DIR / "data" / "test_traffic.csv"

    if not path.exists():

        raise HTTPException(
            status_code=404,
            detail="Test dataset not found"
        )

    df = pd.read_csv(path)

    distribution = (
        df["Actual Label"]
        .value_counts()
        .to_dict()
    )

    normal_count = int(
        (df["Actual Label"] == "BENIGN").sum()
    )

    attack_count = len(df) - normal_count

    return {

        "dataset": "CIC-IDS2017",

        "dataset_type": "Test dataset",

        "total_records": len(df),

        "total_features": len(feature_names),

        "total_classes": len(
            label_encoder.classes_
        ),

        "normal_records": normal_count,

        "attack_records": attack_count,

        "class_distribution": distribution
    }

@app.get("/api/metrics/confusion-matrix")
def multiclass_confusion():

    try:
        return get_multiclass_confusion_matrix()

    except FileNotFoundError as e:
        raise HTTPException(
            status_code=404,
            detail=str(e)
        )


@app.get("/api/metrics/binary-confusion-matrix")
def binary_confusion():

    try:
        return get_binary_confusion_matrix()

    except FileNotFoundError as e:
        raise HTTPException(
            status_code=404,
            detail=str(e)
        )


@app.get("/api/metrics/classification-report")
def classification_metrics():

    try:
        return get_classification_report()

    except FileNotFoundError as e:
        raise HTTPException(
            status_code=404,
            detail=str(e)
        )


@app.get("/api/metrics/misclassified")
def misclassified_records():

    try:
        return get_misclassified_records()

    except FileNotFoundError as e:
        raise HTTPException(
            status_code=404,
            detail=str(e)
        )

@app.get("/api/explain/global")
def global_explanation(
    sample_size: int = Query(default=500)
):

    if sample_size not in [100, 250, 500, 1000]:
        raise HTTPException(
            status_code=400,
            detail="Sample size must be 100, 250, 500 or 1000"
        )

    try:

        return get_global_explanation(sample_size)

    except FileNotFoundError as e:

        raise HTTPException(
            status_code=404,
            detail=str(e)
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

@app.get("/api/simulation/info")
def simulation_info():

    try:

        return get_simulation_info()

    except FileNotFoundError as e:

        raise HTTPException(
            status_code=404,
            detail=str(e)
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


@app.get("/api/simulation/next")
def simulation_next(
    index: int = 0,
    mode: Literal["sequential", "random"] = "sequential"
):

    try:

        return simulate_traffic(index, mode)

    except FileNotFoundError as e:

        raise HTTPException(
            status_code=404,
            detail=str(e)
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )