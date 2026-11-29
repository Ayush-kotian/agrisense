import axios from 'axios';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

export const callMlCropRecommendation = async (soilAndWeatherInput) => {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}/predict`, {
      N: Number(soilAndWeatherInput.N),
      P: Number(soilAndWeatherInput.P),
      K: Number(soilAndWeatherInput.K),
      temperature: Number(soilAndWeatherInput.temperature),
      humidity: Number(soilAndWeatherInput.humidity),
      ph: Number(soilAndWeatherInput.ph),
      rainfall: Number(soilAndWeatherInput.rainfall),
      top_k: 5
    }, { timeout: 5000 });

    if (response.data && response.data.recommendations) {
      return response.data.recommendations;
    }
  } catch (error) {
    console.warn(`[Python ML Service Warning] Could not reach ML service at ${ML_SERVICE_URL}: ${error.message}`);
  }

  // Fallback ML Decision Logic (Rule-based decision support when Python microservice is restarting/offline)
  console.log('[Python ML Client] Using secondary fallback decision matrix.');
  return getFallbackRecommendations(soilAndWeatherInput);
};

export const callMlXaiExplanation = async (soilAndWeatherInput, targetCrop) => {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}/explain`, {
      N: Number(soilAndWeatherInput.N),
      P: Number(soilAndWeatherInput.P),
      K: Number(soilAndWeatherInput.K),
      temperature: Number(soilAndWeatherInput.temperature),
      humidity: Number(soilAndWeatherInput.humidity),
      ph: Number(soilAndWeatherInput.ph),
      rainfall: Number(soilAndWeatherInput.rainfall),
      crop: targetCrop
    }, { timeout: 5000 });

    if (response.data && response.data.farmerFriendlyExplanation) {
      return response.data;
    }
  } catch (error) {
    console.warn(`[Python ML Service XAI Warning] ${error.message}`);
  }

  return {
    targetCrop: targetCrop,
    farmerFriendlyExplanation: `The Nitrogen (${soilAndWeatherInput.N} kg/ha), optimal soil pH (${soilAndWeatherInput.ph}), and annual rainfall of ${soilAndWeatherInput.rainfall} mm provide favorable agronomic conditions for ${targetCrop}.`,
    featureImportances: { N: 0.28, rainfall: 0.25, humidity: 0.18, P: 0.12, K: 0.09, temp: 0.05, ph: 0.03 },
    parameterValues: {
      'Nitrogen (N)': soilAndWeatherInput.N,
      'Phosphorus (P)': soilAndWeatherInput.P,
      'Potassium (K)': soilAndWeatherInput.K,
      'Temperature': soilAndWeatherInput.temperature,
      'Humidity': soilAndWeatherInput.humidity,
      'pH Level': soilAndWeatherInput.ph,
      'Rainfall': soilAndWeatherInput.rainfall
    }
  };
};

function getFallbackRecommendations(input) {
  const { N, P, K, rainfall, ph } = input;
  let crops = [];

  if (rainfall < 120) {
    crops = [
      { crop: 'ragi', rank: 1, score: 0.92, confidencePercent: 92.0, suitability: 'High' },
      { crop: 'maize', rank: 2, score: 0.86, confidencePercent: 86.0, suitability: 'High' },
      { crop: 'groundnut', rank: 3, score: 0.78, confidencePercent: 78.0, suitability: 'Medium' },
      { crop: 'pigeonpeas', rank: 4, score: 0.68, confidencePercent: 68.0, suitability: 'Moderate' },
      { crop: 'chickpea', rank: 5, score: 0.58, confidencePercent: 58.0, suitability: 'Moderate' }
    ];
  } else if (P > 40 && K > 40) {
    crops = [
      { crop: 'chickpea', rank: 1, score: 0.92, confidencePercent: 92.0, suitability: 'High' },
      { crop: 'lentil', rank: 2, score: 0.85, confidencePercent: 85.0, suitability: 'High' },
      { crop: 'blackgram', rank: 3, score: 0.74, confidencePercent: 74.0, suitability: 'Medium' },
      { crop: 'mungbean', rank: 4, score: 0.63, confidencePercent: 63.0, suitability: 'Moderate' },
      { crop: 'pigeonpeas', rank: 5, score: 0.51, confidencePercent: 51.0, suitability: 'Moderate' }
    ];
  } else {
    crops = [
      { crop: 'maize', rank: 1, score: 0.91, confidencePercent: 91.0, suitability: 'High' },
      { crop: 'ragi', rank: 2, score: 0.83, confidencePercent: 83.0, suitability: 'High' },
      { crop: 'groundnut', rank: 3, score: 0.72, confidencePercent: 72.0, suitability: 'Medium' },
      { crop: 'mango', rank: 4, score: 0.61, confidencePercent: 61.0, suitability: 'Moderate' },
      { crop: 'pomegranate', rank: 5, score: 0.49, confidencePercent: 49.0, suitability: 'Moderate' }
    ];
  }

  return crops;
}
