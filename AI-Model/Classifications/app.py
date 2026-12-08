from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import numpy as np
from typing import List, Optional
import os
from datetime import datetime
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

# Initialiser FastAPI
app = FastAPI(
    title="Medical ML Classification API",
    description="API pour classifier les constantes vitales",
    version="1.0.0"
)

# Configuration CORS - autoriser le backend NestJS et le frontend React
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:3000")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[BACKEND_URL, FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Charger le modèle au démarrage
MODEL_PATH = "decision_tree_model.pkl"
try:
    model = joblib.load(MODEL_PATH)
    print(f"✅ Modèle chargé avec succès depuis {MODEL_PATH}")
except Exception as e:
    print(f"❌ Erreur lors du chargement du modèle: {e}")
    model = None

# Schémas Pydantic
class VitalSigns(BaseModel):
    heartRate: float = Field(..., gt=0, description="Fréquence cardiaque (BPM)")
    respiration: float = Field(..., gt=0, description="Fréquence respiratoire (BPM)")
    oxygenSaturation: float = Field(..., ge=0, le=100, description="Saturation en oxygène (%)")
    temperature: float = Field(..., gt=0, description="Température corporelle (°C)")

class VitalSignsWithId(VitalSigns):
    constantId: Optional[int] = None

class PredictionResponse(BaseModel):
    constantId: Optional[int] = None
    prediction: str  # "Normal" ou "Abnormal"
    confidence: float
    vitalSigns: VitalSigns

class BatchPredictionResponse(BaseModel):
    predictions: List[PredictionResponse]
    timestamp: str

# Routes
@app.get("/")
def read_root():
    return {
        "service": "Medical ML Classification API",
        "status": "running",
        "model_loaded": model is not None
    }

@app.get("/health")
def health_check():
    if model is None:
        raise HTTPException(status_code=503, detail="Modèle non chargé")
    return {
        "status": "healthy",
        "model": "DecisionTreeClassifier",
        "timestamp": datetime.now().isoformat()
    }

@app.post("/predict", response_model=PredictionResponse)
def predict_single(vital_signs: VitalSigns):
    """Prédire si les constantes vitales sont normales ou anormales"""
    if model is None:
        raise HTTPException(status_code=503, detail="Modèle non disponible")
    
    try:
        # IMPORTANT: Ordre des features doit correspondre à l'entraînement
        # [HR (BPM), RESP (BPM), SpO2 (%), TEMP (*C)]
        features = np.array([[
            vital_signs.heartRate,
            vital_signs.respiration,
            vital_signs.oxygenSaturation,
            vital_signs.temperature
        ]])
        
        # Prédiction
        prediction = model.predict(features)[0]
        
        # Calculer la confiance (pour DecisionTree)
        probabilities = model.predict_proba(features)[0]
        confidence = float(max(probabilities))
        
        result = "Normal" if prediction == 0 else "Abnormal"
        
        return PredictionResponse(
            prediction=result,
            confidence=confidence,
            vitalSigns=vital_signs
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur de prédiction: {str(e)}")

@app.post("/predict/batch", response_model=BatchPredictionResponse)
def predict_batch(vital_signs_list: List[VitalSignsWithId]):
    """Prédire un lot de constantes vitales"""
    if model is None:
        raise HTTPException(status_code=503, detail="Modèle non disponible")
    
    try:
        predictions = []
        
        for vital_signs in vital_signs_list:
            features = np.array([[
                vital_signs.heartRate,
                vital_signs.respiration,
                vital_signs.oxygenSaturation,
                vital_signs.temperature
            ]])
            
            prediction = model.predict(features)[0]
            probabilities = model.predict_proba(features)[0]
            confidence = float(max(probabilities))
            
            result = "Normal" if prediction == 0 else "Abnormal"
            
            predictions.append(PredictionResponse(
                constantId=vital_signs.constantId,
                prediction=result,
                confidence=confidence,
                vitalSigns=VitalSigns(
                    heartRate=vital_signs.heartRate,
                    respiration=vital_signs.respiration,
                    oxygenSaturation=vital_signs.oxygenSaturation,
                    temperature=vital_signs.temperature
                )
            ))
        
        return BatchPredictionResponse(
            predictions=predictions,
            timestamp=datetime.now().isoformat()
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur de prédiction: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)