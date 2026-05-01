# api.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import numpy as np

app = FastAPI(title="Penguin Clustering API")

# --- NEW: Add CORS Middleware ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins (for local testing)
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods (POST, GET, etc.)
    allow_headers=["*"],  # Allows all headers
)
# --------------------------------

scaler = joblib.load('scaler.joblib')
model = joblib.load('kmeans_model.joblib')

class PenguinData(BaseModel):
    culmen_length_mm: float
    culmen_depth_mm: float
    flipper_length_mm: float
    body_mass_g: float

@app.post("/predict")
def predict_cluster(data: PenguinData):
    features = np.array([[
        data.culmen_length_mm, 
        data.culmen_depth_mm, 
        data.flipper_length_mm, 
        data.body_mass_g
    ]])
    scaled_features = scaler.transform(features)
    cluster = model.predict(scaled_features)[0]
    return {"cluster_assignment": int(cluster)}