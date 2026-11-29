import sys
import os
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from api.schemas import (
    CropPredictionRequest, CropPredictionResponse,
    XAIExplanationRequest, XAIExplanationResponse
)
from utils.xai_explainer import MLPredictionEngine
from utils.disease_classifier import PlantDiseaseDiagnosisEngine

app = FastAPI(
    title="AgriSense ML & Computer Vision Microservice",
    description="Python FastAPI service for Crop Recommendation ML, Explainable AI (SHAP), and Computer Vision Crop Disease Diagnosis",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

engine = None
disease_engine = None

@app.on_event("startup")
def startup_event():
    global engine, disease_engine
    try:
        engine = MLPredictionEngine()
        print("ML Crop Model and Scaler loaded successfully.")
    except Exception as e:
        print(f"Error loading ML Model: {e}")

    try:
        disease_engine = PlantDiseaseDiagnosisEngine()
        print("Plant Disease Computer Vision Engine initialized successfully.")
    except Exception as e:
        print(f"Error initializing Disease Engine: {e}")

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "agrisense-ml-service",
        "crop_model_loaded": engine is not None,
        "disease_engine_loaded": disease_engine is not None
    }

@app.post("/predict", response_model=CropPredictionResponse)
def predict_crop(request: CropPredictionRequest):
    if not engine:
        raise HTTPException(status_code=500, detail="ML Engine not initialized")
    try:
        recommendations = engine.predict(
            N=request.N,
            P=request.P,
            K=request.K,
            temperature=request.temperature,
            humidity=request.humidity,
            ph=request.ph,
            rainfall=request.rainfall,
            top_k=request.top_k or 5
        )
        return {
            "success": True,
            "recommendations": recommendations
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/explain", response_model=XAIExplanationResponse)
def explain_crop(request: XAIExplanationRequest):
    if not engine:
        raise HTTPException(status_code=500, detail="ML Engine not initialized")
    try:
        explanation = engine.explain(
            N=request.N,
            P=request.P,
            K=request.K,
            temperature=request.temperature,
            humidity=request.humidity,
            ph=request.ph,
            rainfall=request.rainfall,
            crop_name=request.crop
        )
        return {
            "success": True,
            **explanation
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict-disease")
async def predict_disease(request: Request):
    global disease_engine
    if not disease_engine:
        disease_engine = PlantDiseaseDiagnosisEngine()

    try:
        content_type = request.headers.get("content-type", "")
        crop_hint = request.query_params.get("crop_hint", None)
        image_bytes = None

        if "application/json" in content_type:
            data = await request.json()
            crop_hint = data.get("crop_hint") or crop_hint
            b64_str = data.get("image_base64")
            if b64_str:
                import base64
                if "," in b64_str:
                    b64_str = b64_str.split(",")[1]
                image_bytes = base64.b64decode(b64_str)
        else:
            # Fallback to reading raw body bytes
            raw_body = await request.body()
            if raw_body and len(raw_body) > 100:
                image_bytes = raw_body

        if not image_bytes or len(image_bytes) == 0:
            raise HTTPException(status_code=400, detail="Uploaded file is empty.")

        diagnosis = disease_engine.diagnose(image_bytes, crop_hint=crop_hint)

        if not diagnosis.get("is_plant", True):
            raise HTTPException(status_code=400, detail=diagnosis.get("error", "Not a plant image"))

        return {
            "success": True,
            "diagnosis": diagnosis
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Disease prediction failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
