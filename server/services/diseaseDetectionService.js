import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';
import axios from 'axios';
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';

const execFileAsync = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SPECTRAL_SCRIPT = path.resolve(__dirname, '../../ml-service/utils/disease_classifier.py');

const GEMINI_DISEASE_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    is_plant: { type: SchemaType.BOOLEAN },
    rejection_reason: { type: SchemaType.STRING },
    plant_species: { type: SchemaType.STRING },
    disease_name: { type: SchemaType.STRING },
    title: { type: SchemaType.STRING },
    causal_pathogen: { type: SchemaType.STRING },
    is_healthy: { type: SchemaType.BOOLEAN },
    severity: { type: SchemaType.STRING },
    observable_symptoms: { type: SchemaType.STRING },
    favorable_conditions: { type: SchemaType.STRING },
    treatment_protocol: {
      type: SchemaType.OBJECT,
      properties: {
        organic_remedies: { type: SchemaType.STRING },
        chemical_treatment: { type: SchemaType.STRING },
        preventive_practices: { type: SchemaType.STRING }
      },
      required: ['organic_remedies', 'chemical_treatment', 'preventive_practices']
    }
  },
  required: [
    'is_plant',
    'plant_species',
    'disease_name',
    'title',
    'causal_pathogen',
    'is_healthy',
    'severity',
    'observable_symptoms',
    'favorable_conditions',
    'treatment_protocol'
  ]
};

/**
 * Fix broken degree symbols like "21-32C", "25 C", "24Â°C", or replacement chars to clean UTF-8 "°C".
 */
export const normalizeCelsiusEncoding = (text) => {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/(\d(?:\.\d+)?(?:\s*[-–to]+\s*\d+(?:\.\d+)?)?)\s*(?:Â°|°|\uFFFD|deg\s*)?\s*C\b/gi, '$1°C')
    .replace(/Â°C/g, '°C');
};

/**
 * Align severity strictly with OpenCV damaged leaf area (necrotic + chlorosis):
 *   Healthy                 -> when is_healthy is true and damaged < 10%
 *   Mild Infection          -> damaged < 10%
 *   Moderate Infection      -> 10% <= damaged <= 30%
 *   Severe Infection        -> damaged > 30%
 */
export const computeSynchronizedSeverity = (isHealthy, damagedPercent) => {
  const damaged = Number(damagedPercent ?? 0);
  if (isHealthy && damaged < 10.0) {
    return { severity: 'Healthy', severityLabel: 'Healthy', effectiveHealthy: true };
  }
  if (damaged < 10.0) {
    return { severity: 'Mild Infection', severityLabel: 'Mild Infection', effectiveHealthy: false };
  }
  if (damaged <= 30.0) {
    return { severity: 'Moderate Infection', severityLabel: 'Moderate Infection', effectiveHealthy: false };
  }
  return { severity: 'Severe Infection', severityLabel: 'Severe Infection', effectiveHealthy: false };
};

/**
 * Run OpenCV CIELAB + HSV Otsu segmented spectral foliage analyzer (background excluded).
 */
export const runPythonSpectralAnalysis = async ({ filePath }) => {
  const stats = fs.statSync(filePath);
  if (!stats || stats.size < 500) {
    return {
      is_plant: false,
      error: 'Uploaded image file is empty or corrupted. Please upload a clear photo of the plant leaf.'
    };
  }

  const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';
  try {
    const fileBuffer = fs.readFileSync(filePath);
    const base64Image = fileBuffer.toString('base64');

    const res = await axios.post(
      `${mlServiceUrl}/predict-disease`,
      { image_base64: base64Image },
      { timeout: 15000 }
    );

    if (res.data && res.data.success && res.data.spectrum) {
      return res.data.spectrum;
    }
  } catch (mlErr) {
    if (mlErr.response && mlErr.response.status === 400) {
      return {
        is_plant: false,
        error: mlErr.response.data?.detail || 'The uploaded photograph does not appear to be a plant leaf.'
      };
    }
    console.warn('[DiseaseDetection] Python FastAPI unreachable, running OpenCV spectral CLI directly:', mlErr.message);
  }

  const pythonBin = process.env.PYTHON_EXECUTABLE || 'python';
  const { stdout } = await execFileAsync(pythonBin, [SPECTRAL_SCRIPT, '--spectrum', filePath], {
    timeout: 30000,
    maxBuffer: 2 * 1024 * 1024
  });

  const jsonLine = stdout.trim().split('\n').pop();
  return JSON.parse(jsonLine);
};

export const formatGeminiDiagnosis = ({ parsed, spectrum, hardCropConstraint }) => {
  const necroticLesionPercent = Number(spectrum?.necrotic_lesion_percent ?? 0);
  const chlorosisPercent = Number(spectrum?.chlorosis_percent ?? 0);
  const damagedPercent = Number(spectrum?.damaged_percent ?? (necroticLesionPercent + chlorosisPercent).toFixed(1));

  const plantSpecies = (hardCropConstraint || parsed.plant_species || 'Unknown Plant').trim();
  const isHealthyRaw = Boolean(parsed.is_healthy) || /^healthy(\s+leaf)?$/i.test((parsed.disease_name || '').trim());
  const { severityLabel, effectiveHealthy } = computeSynchronizedSeverity(isHealthyRaw, damagedPercent);

  const diseaseName = effectiveHealthy
    ? 'Healthy Leaf'
    : (parsed.disease_name || 'Leaf Pathology Detected').trim();
  const title = `${plantSpecies} - ${diseaseName}`;
  const causalPathogen = effectiveHealthy
    ? 'None (Healthy Foliage)'
    : normalizeCelsiusEncoding(parsed.causal_pathogen || 'Pathogen under evaluation');

  const observableSymptoms = normalizeCelsiusEncoding(parsed.observable_symptoms || '');
  const favorableConditions = normalizeCelsiusEncoding(parsed.favorable_conditions || '');
  const organicRemedies = normalizeCelsiusEncoding(parsed.treatment_protocol?.organic_remedies || '');
  const chemicalTreatment = normalizeCelsiusEncoding(parsed.treatment_protocol?.chemical_treatment || '');
  const preventivePractices = normalizeCelsiusEncoding(parsed.treatment_protocol?.preventive_practices || '');

  return {
    is_plant: true,
    // Requested Image-Grounded Gemini JSON fields
    plant_species: plantSpecies,
    disease_name: diseaseName,
    title,
    causal_pathogen: causalPathogen,
    is_healthy: effectiveHealthy,
    severity: severityLabel,
    observable_symptoms: observableSymptoms,
    favorable_conditions: favorableConditions,
    treatment_protocol: {
      organic_remedies: organicRemedies,
      chemical_treatment: chemicalTreatment,
      preventive_practices: preventivePractices
    },
    // Controller / DB / UI aliases
    crop: plantSpecies,
    diseaseName,
    pathogen: causalPathogen,
    isHealthy: effectiveHealthy,
    severityLabel,
    damagedPercent,
    metrics: {
      necroticLesionPercent,
      chlorosisPercent,
      damagedPercent
    },
    symptoms: observableSymptoms,
    causes: favorableConditions,
    treatment: {
      organic: organicRemedies,
      chemical: chemicalTreatment,
      preventive: preventivePractices
    },
    diagnosisSource: 'Gemini Vision + OpenCV Spectral CV'
  };
};

/**
 * Direct Gemini Vision (`gemini-2.5-flash`) + OpenCV Spectral Foliage Pipeline (/pest-detection).
 * Completely free of closed-set MobileNetV2 classification.
 */
export const detectPlantDisease = async ({ filePath, mimeType, cropHint, cropSpecies, _geminiOverride }) => {
  const rawHint = (cropSpecies || cropHint || '').trim();
  const isSpecificCrop =
    Boolean(rawHint) &&
    !['auto', 'auto-detect', 'auto-detect crop', 'unknown', 'none'].includes(rawHint.toLowerCase());

  // 1. OpenCV Segmented Spectral Analysis + Non-Plant Validation
  let spectrum;
  try {
    spectrum = await runPythonSpectralAnalysis({ filePath });
  } catch (err) {
    console.error('[DiseaseDetection] Spectral CV error:', err.message);
    return {
      is_plant: false,
      error: `Failed to inspect uploaded leaf image: ${err.message}`
    };
  }

  if (!spectrum || spectrum.is_plant === false) {
    return {
      is_plant: false,
      error: spectrum?.error || 'The uploaded photograph does not appear to be a clear plant leaf or foliage specimen.'
    };
  }

  // 2. Direct Gemini Vision Diagnosis (gemini-2.5-flash)
  const hardCropConstraint = isSpecificCrop ? rawHint : null;
  const prompt = `
You are an expert Senior Plant Pathologist, Horticulturist, and Agricultural Diagnostician.
Analyze the uploaded photograph directly and carefully.

CROP HINT / CONSTRAINT:
${
  hardCropConstraint
    ? `MANDATORY CROP SPECIES CONSTRAINT: The user explicitly selected "${hardCropConstraint}". Diagnose ONLY diseases, pests, or healthy condition specific to "${hardCropConstraint}". Set plant_species to "${hardCropConstraint}".`
    : `AUTO-DETECT MODE: Identify the exact plant or crop species visible in the photo from its leaf morphology, venation, serrated/lobed margins, and lesions (including agricultural crops, spices like Chilli/Pepper, ornamentals, or trees like Maple/Oak). If healthy, set disease_name to "Healthy Leaf".`
}

OPENCV SEGMENTED LEAF FOREGROUND TELEMETRY (Background Excluded):
- Necrotic Lesions / Dead Area (dark borders + gray/tan centers): ${spectrum.necrotic_lesion_percent}%
- Chlorosis / Yellowing: ${spectrum.chlorosis_percent}%
- Total Damaged Leaf Area: ${spectrum.damaged_percent}%
- Expected Synchronized Severity Band: ${spectrum.severity}

STRICT INSTRUCTIONS:
1. Validate whether this photograph shows a plant leaf/foliage (set is_plant = false with rejection_reason if it is an invoice, face, object, blurry empty scene, etc.).
2. Populate "title" strictly as "<Plant Species> - <Disease Name>".
3. Populate "observable_symptoms" by describing ONLY the exact visual spots, lesions, borders, colors, textures, powdery coatings, holes, or yellowing visibly present in THIS uploaded image. Never paste textbook descriptions that contradict what is visible in the photo.
4. Set "severity" strictly from ["Healthy", "Mild Infection", "Moderate Infection", "Severe Infection"], aligned with the ${spectrum.damaged_percent}% damaged leaf area (<10% Mild Infection, 10-30% Moderate Infection, >30% Severe Infection; "Healthy" only if truly healthy with <10% damage).
5. In "favorable_conditions", include exact environmental conditions and temperature ranges formatted cleanly with UTF-8 degree symbol "°C" (e.g., "21-32°C"), never bare "C".
6. Provide actionable Indian/global agronomic guidance in "treatment_protocol":
   - organic_remedies
   - chemical_treatment (active ingredient + dosage per liter of water; if healthy say "No chemical intervention required.")
   - preventive_practices
`;

  if (typeof _geminiOverride === 'function') {
    const parsed = await _geminiOverride({ prompt, filePath, mimeType });
    if (parsed.is_plant === false) {
      return {
        is_plant: false,
        error: parsed.rejection_reason || 'The uploaded photograph does not appear to be a plant leaf.'
      };
    }
    return formatGeminiDiagnosis({ parsed, spectrum, hardCropConstraint });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return {
      is_plant: true,
      configurationError: true,
      error:
        'GEMINI_API_KEY is not configured in server/.env. Please add a valid Google Gemini API key to enable direct Gemini Vision (gemini-2.5-flash) plant disease diagnosis.',
      spectrum
    };
  }

  const fileBuffer = fs.readFileSync(filePath);
  const imagePart = {
    inlineData: {
      data: fileBuffer.toString('base64'),
      mimeType: mimeType || 'image/jpeg'
    }
  };

  const visionModels = [
    process.env.GEMINI_VISION_MODEL,
    'gemini-3.5-flash',
    'gemini-3.5-flash-lite',
    'gemini-flash-latest',
    'gemini-2.5-pro',
    'gemini-2.5-flash'
  ].filter(Boolean);

  let lastError = null;
  for (const modelName of visionModels) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: GEMINI_DISEASE_SCHEMA
        }
      });

      const response = await model.generateContent([prompt, imagePart]);
      const parsed = JSON.parse(response.response.text());

      if (parsed.is_plant === false) {
        return {
          is_plant: false,
          error:
            parsed.rejection_reason ||
            'The uploaded photograph does not appear to be an agricultural plant leaf or botanical foliage specimen.'
        };
      }

      return formatGeminiDiagnosis({ parsed, spectrum, hardCropConstraint });
    } catch (err) {
      lastError = err;
      console.warn(`[DiseaseDetection] Gemini model ${modelName} failed, trying next available model:`, err.message);
    }
  }

  console.error('[DiseaseDetection] All Gemini Vision models failed:', lastError?.message);
  return {
    is_plant: true,
    configurationError: true,
    error: `Gemini Vision diagnosis failed: ${lastError?.message || 'Unknown API error'}`
  };
};
