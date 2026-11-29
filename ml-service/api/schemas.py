from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any

class CropPredictionRequest(BaseModel):
    N: float = Field(..., description="Nitrogen content in soil (kg/ha)")
    P: float = Field(..., description="Phosphorus content in soil (kg/ha)")
    K: float = Field(..., description="Potassium content in soil (kg/ha)")
    temperature: float = Field(..., description="Temperature in Celsius")
    humidity: float = Field(..., description="Relative humidity percentage")
    ph: float = Field(..., description="Soil pH value")
    rainfall: float = Field(..., description="Rainfall in mm")
    top_k: Optional[int] = 5

class CropRecommendationItem(BaseModel):
    crop: str
    rank: int
    score: float
    confidencePercent: float
    suitability: str

class CropPredictionResponse(BaseModel):
    success: bool
    recommendations: List[CropRecommendationItem]

class XAIExplanationRequest(BaseModel):
    N: float
    P: float
    K: float
    temperature: float
    humidity: float
    ph: float
    rainfall: float
    crop: Optional[str] = None

class XAIExplanationResponse(BaseModel):
    success: bool
    targetCrop: Optional[str]
    farmerFriendlyExplanation: str
    featureImportances: Dict[str, float]
    parameterValues: Dict[str, float]
    technicalAttribution: List[Dict[str, Any]]
