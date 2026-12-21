from pathlib import Path
import joblib
import xgboost as xgb

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "models"

# Load preprocessing objects
imputer = joblib.load(
    MODEL_DIR / "imputer.pkl"
)

label_encoder = joblib.load(
    MODEL_DIR / "label_encoder.pkl"
)

feature_names = list(joblib.load(
    MODEL_DIR / "feature_names.pkl"
))

# Load trained XGBoost model
model = xgb.XGBClassifier()

model.load_model(
    MODEL_DIR / "xgboost_model.json"
)

# Verify feature compatibility
if model.n_features_in_ != len(feature_names):
    raise ValueError("Model feature count mismatch")

if model.feature_names_in_.tolist() != feature_names:
    raise ValueError("Model feature order mismatch")

print("XGBoost model loaded successfully")
print("Imputer loaded successfully")
print("Label encoder loaded successfully")
print("Number of features:", len(feature_names))
print("Number of classes:", len(label_encoder.classes_))