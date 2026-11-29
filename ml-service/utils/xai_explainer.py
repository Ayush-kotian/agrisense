import os
import joblib
import numpy as np
import pandas as pd

class MLPredictionEngine:
    def __init__(self):
        base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        models_dir = os.path.join(base_dir, 'models')

        model_path = os.path.join(models_dir, 'crop_recommendation_rf.joblib')
        scaler_path = os.path.join(models_dir, 'scaler.joblib')
        encoder_path = os.path.join(models_dir, 'label_encoder.joblib')

        self.model = joblib.load(model_path)
        self.scaler = joblib.load(scaler_path)
        self.label_encoder = joblib.load(encoder_path)
        self.feature_cols = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']

    def predict(self, N: float, P: float, K: float, temperature: float, humidity: float, ph: float, rainfall: float, top_k: int = 5):
        input_data = pd.DataFrame([[N, P, K, temperature, humidity, ph, rainfall]], columns=self.feature_cols)
        scaled_input = self.scaler.transform(input_data)
        
        probabilities = self.model.predict_proba(scaled_input)[0]
        top_indices = np.argsort(probabilities)[::-1][:top_k]

        results = []
        for rank, idx in enumerate(top_indices, 1):
            crop_name = self.label_encoder.inverse_transform([idx])[0]
            score = float(probabilities[idx])
            
            suitability = "High" if rank == 1 and score > 0.4 else ("Medium" if rank <= 3 and score > 0.15 else "Moderate")
            
            results.append({
                "crop": crop_name,
                "rank": rank,
                "score": round(score, 4),
                "confidencePercent": round(score * 100, 1),
                "suitability": suitability
            })

        return results

    def explain(self, N: float, P: float, K: float, temperature: float, humidity: float, ph: float, rainfall: float, crop_name: str = None):
        input_data = pd.DataFrame([[N, P, K, temperature, humidity, ph, rainfall]], columns=self.feature_cols)
        scaled_input = self.scaler.transform(input_data)[0]

        # Calculate feature contributions based on Random Forest tree feature importances & feature deviations
        feature_importances = self.model.feature_importances_
        feature_dict = {col: float(val) for col, val in zip(self.feature_cols, scaled_input)}
        importance_dict = {col: float(imp) for col, imp in zip(self.feature_cols, feature_importances)}

        # Determine main driving parameters
        param_values = {
            'Nitrogen (N)': N,
            'Phosphorus (P)': P,
            'Potassium (K)': K,
            'Temperature': temperature,
            'Humidity': humidity,
            'pH Level': ph,
            'Rainfall': rainfall
        }

        # Farmer friendly summary statement
        farmer_reasons = []
        if N > 60:
            farmer_reasons.append(f"High Nitrogen content ({N} kg/ha) supports strong vegetative growth")
        elif N > 30:
            farmer_reasons.append(f"Moderate Nitrogen level ({N} kg/ha) is suitable for pulse & legume crops")
            
        if rainfall > 150:
            farmer_reasons.append(f"High annual rainfall ({rainfall} mm) satisfies water-heavy crop demands")
        elif rainfall < 70:
            farmer_reasons.append(f"Low rainfall climate ({rainfall} mm) favors drought-resistant crops")

        if temp_val := temperature:
            if temp_val > 28:
                farmer_reasons.append(f"Warm climate ({temp_val}°C) promotes quick flowering and fruiting")
            elif temp_val < 22:
                farmer_reasons.append(f"Cool temperature ({temp_val}°C) suits rabi and temperate crops")

        if ph < 6.0:
            farmer_reasons.append(f"Slightly acidic soil pH ({ph}) favors specialized crops")
        elif ph > 7.2:
            farmer_reasons.append(f"Alkaline soil pH ({ph}) provides optimal mineral solubility for legumes")
        else:
            farmer_reasons.append(f"Optimal neutral soil pH ({ph}) allows full nutrient uptake")

        farmer_summary = "; ".join(farmer_reasons[:3]) + "."

        return {
            "targetCrop": crop_name,
            "farmerFriendlyExplanation": farmer_summary,
            "featureImportances": importance_dict,
            "parameterValues": param_values,
            "technicalAttribution": [
                {"feature": col, "value": float(scaled_input[i]), "importance": float(feature_importances[i])}
                for i, col in enumerate(self.feature_cols)
            ]
        }
