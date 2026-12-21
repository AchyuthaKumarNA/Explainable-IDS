# Explainable Network Intrusion Detection System

An AI-powered network intrusion detection system integrating machine learning, Explainable Artificial Intelligence (XAI), and Generative AI to detect, classify, interpret, and investigate malicious network traffic.

## Project Overview

Traditional intrusion detection systems and machine learning classifiers often provide predictions without sufficient explanations. This project addresses that limitation by combining XGBoost-based network traffic classification with SHAP-based explainability and Gemini-powered security report generation.

The system provides an interactive security dashboard for traffic analysis, batch intrusion detection, model evaluation, prediction error investigation, and simulated network monitoring.

## Key Features

- Multiclass network intrusion detection across 15 traffic classes.
- Binary classification of normal and malicious traffic.
- Single-record and batch CSV prediction.
- Global and local SHAP explanations.
- SHAP waterfall visualization.
- AI-generated security reports using Google Gemini.
- Interactive model evaluation and confusion matrices.
- False-positive and false-negative investigation.
- Dataset-based network traffic simulation.
- Security report history and export.
- CSV prediction export.
- Automated backend regression and integration testing.
- Single-command Windows application startup.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Visualization | Recharts, Lucide React |
| Backend | FastAPI, Uvicorn |
| Machine Learning | XGBoost, Random Forest, Scikit-learn |
| Explainable AI | SHAP |
| Generative AI | Google Gemini |
| Data Processing | Pandas, NumPy |
| Model Storage | Joblib, XGBoost JSON |
| Testing | Pytest, HTTPX |
| Benchmarking | Psutil, NumPy, HTTPX |
| Dataset | CIC-IDS2017 |

## System Architecture

```mermaid
flowchart TD
    A[React Security Dashboard] <-->|REST API| B[FastAPI Backend]
    B --> C[Data Preprocessing]
    C --> D[XGBoost Classifier]
    D --> E[Traffic Classification]
    D --> F[SHAP Explainability]
    F --> G[Gemini Security Reports]
    E --> B
    F --> B
    G --> B
    H[(Network Traffic Dataset)] --> C
    I[(Trained Model Artifacts)] --> D
```

Gemini report generation is optional. Intrusion detection and SHAP explainability remain operational when the external AI service is unavailable.

## Dataset

The project uses a processed subset of the CIC-IDS2017 network intrusion detection dataset.

| Dataset characteristic | Value |
|---|---:|
| Cleaned records | 54,575 |
| Input features | 69 |
| Traffic classes | 15 |
| Training split | 70% |
| Validation split | 15% |
| Testing split | 15% |
| Held-out test records | 8,187 |

### Supported Traffic Classes

1. BENIGN
2. Bot
3. DDoS
4. DoS GoldenEye
5. DoS Hulk
6. DoS Slowhttptest
7. DoS slowloris
8. FTP-Patator
9. Heartbleed
10. Infiltration
11. PortScan
12. SSH-Patator
13. Web Attack Brute Force
14. Web Attack Sql Injection
15. Web Attack XSS

## Machine Learning Evaluation

Random Forest was implemented as a baseline classifier and compared with XGBoost using a stratified held-out test dataset.

### Multiclass Classification Results

| Metric | Random Forest | XGBoost |
|---|---:|---:|
| Accuracy | 98.46% | 98.55% |
| Balanced Accuracy | 91.16% | 93.14% |
| Macro Precision | 94.84% | 95.07% |
| Macro Recall | 91.16% | 93.14% |
| Macro F1-score | 92.65% | 93.85% |

XGBoost was selected as the final deployed classifier because of its stronger overall multiclass evaluation performance.

### Binary Intrusion Detection Results

| Metric | XGBoost |
|---|---:|
| Accuracy | 99.89% |
| Precision | 99.90% |
| Attack Detection Rate | 99.97% |
| F1-score | 99.94% |
| False Positive Rate | 0.71% |
| True Negatives | 985 |
| False Positives | 7 |
| False Negatives | 2 |
| True Positives | 7,193 |

The model correctly classified 8,068 of the 8,187 test records into their exact traffic classes.

An autoencoder-based anomaly detection approach was also evaluated during development. It was excluded from the final deployed pipeline because the tested hybrid configuration increased false alarms without detecting additional attacks.

## Explainable Artificial Intelligence

SHAP TreeExplainer is used to interpret XGBoost predictions.

The system provides:

- Global feature importance.
- Individual prediction explanations.
- Positive and negative feature contributions.
- SHAP waterfall visualization.
- Explanation of incorrectly classified records.

The SHAP contributions represent changes in the model's raw output and should not be interpreted as direct probability percentages or causal relationships.

## Generative AI Integration

Google Gemini converts structured model predictions and SHAP evidence into human-readable security reports containing:

- Security event summary.
- Predicted attack description.
- Advisory risk assessment.
- Important traffic indicators.
- Prediction explanation.
- Potential security impact.
- Recommended defensive actions.
- Uncertainty and verification notes.

The generative AI component does not determine or modify the XGBoost classification.

## Application Modules

### 1. Security Dashboard

Displays model performance, dataset statistics, attack distributions, and classification metrics.

### 2. Traffic Analysis

Analyzes individual traffic records and displays predictions, confidence, SHAP explanations, and optional AI-generated reports.

### 3. Batch Detection

Supports CSV uploads, bulk predictions, attack distribution visualization, filtering, and prediction export.

### 4. Explainable AI

Provides global feature importance, local SHAP explanations, and waterfall visualization.

### 5. Security Reports

Generates and stores security reports locally in the browser, with viewing, filtering, and export functionality.

### 6. Model Evaluation

Displays model comparisons, confusion matrices, binary detection metrics, and class-wise performance.

### 7. Error Analysis

Investigates false positives, false negatives, attack subtype errors, and confidence-related misclassifications.

### 8. Traffic Simulation

Replays dataset records in sequential or random order to demonstrate continuous intrusion monitoring and attack alerts.

Traffic simulation is dataset replay rather than live network packet capture.

## Performance Benchmarking

The following mean execution times were measured in the local development environment after optimization.

| Operation | Mean latency |
|---|---:|
| Single-record prediction | 11.64 ms |
| Local SHAP explanation | 19.80 ms |
| Global SHAP — 100 records | 64.59 ms |
| Global SHAP — 500 records | 221.36 ms |
| Global SHAP — 1,000 records | 408.72 ms |
| Batch prediction — 8,187 records | 118.34 ms |
| Single prediction API | 19.63 ms |
| Traffic Analysis API | 30.95 ms |
| Traffic Simulation API | 15.53 ms |
| Full dataset batch API | 304.21 ms |

Dataset caching reduced Traffic Analysis API mean latency by approximately 60.82% in the recorded benchmark comparison.

Some API operations showed increased latency after optimization, although the measured core operations remained within the project's suggested performance targets.

These results represent sequential local benchmarks and do not establish production-scale concurrent throughput.

## Installation and Setup

### Prerequisites

- Python 3.13 recommended.
- Node.js and npm compatible with the project's Vite version.
- Git.
- Google Gemini API key for optional security report generation.
- Required trained model artifacts and processed dataset files.

### Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd Explainable-IDS
```

### Backend Setup

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Copy `.env.example` to `.env` and configure the Gemini API credentials.

```dotenv
GEMINI_API_KEY=your_api_key_here
GEMINI_MODEL=your_supported_model_name
```

Start the backend:

```powershell
python -m uvicorn main:app
```

Backend URL: http://127.0.0.1:8000

API documentation: http://127.0.0.1:8000/docs

### Frontend Setup

Open a separate terminal:

```powershell
cd frontend
npm ci
```

Copy `.env.example` to `.env`.

```dotenv
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```powershell
npm run dev
```

Application URL: http://localhost:5173

### Single-Command Startup

After completing the initial installation, Windows users can launch both services using:

```powershell
.\start.bat
```

The startup script launches the backend, verifies its health, starts the frontend, and opens the application in the browser.

## Required Model and Dataset Files

The backend requires the following files:

```text
backend/
├── models/
│   ├── xgboost_model.json
│   ├── imputer.pkl
│   ├── label_encoder.pkl
│   └── feature_names.pkl
├── data/
│   └── test_traffic.csv
└── results/
    ├── test_multiclass_results.csv
    ├── test_binary_results.csv
    └── final_predictions.csv
```

These artifacts must originate from the same training and evaluation pipeline. Their feature ordering, labels, and dataset record ordering must remain consistent.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Backend health |
| GET | /api/model/info | Model information |
| GET | /api/features | Required input features |
| GET | /api/dataset/stats | Dataset statistics |
| GET | /api/samples | Sample traffic records |
| POST | /api/predict | Single prediction |
| POST | /api/predict/batch | Batch prediction |
| POST | /api/explain | Local SHAP explanation |
| GET | /api/explain/global | Global SHAP explanation |
| POST | /api/analyze | Integrated traffic analysis |
| POST | /api/report | AI security report |
| GET | /api/test-analysis | Dataset record analysis |
| GET | /api/metrics | Evaluation metrics |
| GET | /api/metrics/confusion-matrix | Multiclass confusion matrix |
| GET | /api/metrics/binary-confusion-matrix | Binary confusion matrix |
| GET | /api/metrics/classification-report | Class-wise metrics |
| GET | /api/metrics/misclassified | Prediction errors |
| GET | /api/simulation/info | Simulation information |
| GET | /api/simulation/next | Next simulated traffic event |

## Testing

The backend includes automated API, prediction, explainability, evaluation, report integration, simulation, and cross-module consistency tests.

Install development dependencies:

```powershell
python -m pip install -r requirements-dev.txt
```

Execute the test suite:

```powershell
python -m pytest tests -v
```

The project contains 51 planned automated test cases, including mocked Gemini success and failure scenarios.

## Performance Benchmarks

Run the model benchmark:

```powershell
python benchmarks/benchmark_model.py
```

With the backend running, execute:

```powershell
python benchmarks/benchmark_api.py
```

Optional Gemini benchmark:

```powershell
python benchmarks/benchmark_api.py --gemini
```

Compare preserved before-and-after results:

```powershell
python benchmarks/compare_benchmarks.py
```

Benchmark results are saved as CSV files in the backend results directory.

## Screenshots

### 1. Security Dashboard

![Security Dashboard](docs/screenshots/dashboard.png)

### 2. Traffic Analysis

![Traffic Analysis](docs/screenshots/traffic_analysis.png)

### 3. Batch Detection

![Batch Detection](docs/screenshots/batch_detection.png)

### 4. Explainable AI

![Explainable AI](docs/screenshots/explainable_ai.png)

### 5. Security Reports

![Security Reports](docs/screenshots/Security_reports.png)

### 6. Model Evaluation

![Model Evaluation](docs/screenshots/model_evaluation.png)

### 7. Error Analysis

![Error Analysis](docs/screenshots/error_analysis.png)

### 8. Traffic Simulation

![Traffic Simulation](docs/screenshots/traffic_simulation.png)

### 9. Automated Testing

![Automated Testing](docs/screenshots/Automated_testing.png)

### 10. Performance Benchmarking

![Performance Benchmarking](docs/screenshots/benchmark.png)


## Security and Reliability

- Backend-only API key storage.
- Explicit CORS configuration.
- Input feature validation.
- CSV upload size and record limits.
- Missing value handling.
- Structured generative AI responses.
- Gemini failure fallback.
- CSV export sanitization.
- Bounded simulation history.
- Automated regression testing.

## Limitations

- The system is trained on a processed subset of CIC-IDS2017.
- Generalization to modern and previously unseen network environments requires additional evaluation.
- Some attack classes have very limited test samples.
- Web attack subtype classification remains challenging.
- Model confidence is not a guarantee of prediction correctness.
- SHAP explanations describe model behavior rather than causal relationships.
- Gemini report generation depends on external API availability and quota limits.
- Traffic simulation does not capture live network packets.
- The application is intended for local academic demonstration rather than production deployment.

## Future Enhancements

- Live network traffic capture and flow feature extraction.
- Evaluation using newer intrusion detection datasets.
- Improved classification of minority attack classes.
- Detection of previously unseen attacks.
- User authentication and role-based access control.
- Persistent database-backed security event storage.
- Integration with SIEM platforms.
- Containerized deployment and concurrent load testing.

## Author

**Achyutha Kumar N A**

M.Tech. in Data Sciences  
Department of Information Science and Engineering  
Ramaiah Institute of Technology, Bengaluru

Academic Year: 2026–2027

## Acknowledgements

- Canadian Institute for Cybersecurity — CIC-IDS2017 Dataset.
- XGBoost and Scikit-learn development communities.
- SHAP development community.
- Google Gemini.
- FastAPI and React development communities.

## Disclaimer

This project is developed for academic and educational purposes. Predictions and AI-generated security recommendations require independent verification before being used for operational cybersecurity decisions.