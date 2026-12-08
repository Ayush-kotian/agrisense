import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import { extractTextFromPdf, validateAndParseSoilText } from './pdfSoilParser.js';
import { extractTextFromImageOcr, extractTextFromPdfWithOcr } from './localOcrService.js';

const CANONICAL_KEY_MAP = {
  nitrogen: 'nitrogen', n: 'nitrogen', N: 'nitrogen', Nitrogen: 'nitrogen', 'available nitrogen': 'nitrogen', 'available n': 'nitrogen', 'total nitrogen': 'nitrogen',
  phosphorus: 'phosphorus', p: 'phosphorus', P: 'phosphorus', Phosphorus: 'phosphorus', 'available phosphorus': 'phosphorus', 'available p': 'phosphorus', p2o5: 'phosphorus',
  potassium: 'potassium', k: 'potassium', K: 'potassium', Potassium: 'potassium', 'available potassium': 'potassium', 'available k': 'potassium', k2o: 'potassium', potash: 'potassium',
  ph: 'ph', pH: 'ph', Ph: 'ph', Soil_pH: 'ph', 'soil ph': 'ph', 'ph value': 'ph',
  organiccarbon: 'organicCarbon', organic_carbon: 'organicCarbon', oc: 'organicCarbon', OC: 'organicCarbon', 'organic carbon': 'organicCarbon', 'o.c.': 'organicCarbon',
  organicmatter: 'organicMatter', organic_matter: 'organicMatter', om: 'organicMatter', OM: 'organicMatter', 'organic matter': 'organicMatter',
  sulphur: 'sulphur', s: 'sulphur', S: 'sulphur', Sulfur: 'sulphur', sulfur: 'sulphur', 'available sulphur': 'sulphur',
  zinc: 'zinc', zn: 'zinc', Zn: 'zinc', 'available zinc': 'zinc',
  iron: 'iron', fe: 'iron', Fe: 'iron', 'available iron': 'iron',
  boron: 'boron', b: 'boron', B: 'boron', 'available boron': 'boron',
  calcium: 'calcium', ca: 'calcium', Ca: 'calcium', 'available calcium': 'calcium',
  magnesium: 'magnesium', mg: 'magnesium', Mg: 'magnesium', 'available magnesium': 'magnesium'
};

const ALL_CANONICAL_KEYS = [
  'nitrogen', 'phosphorus', 'potassium', 'ph', 'organicCarbon',
  'sulphur', 'zinc', 'iron', 'boron', 'calcium', 'magnesium'
];

export const sanitizeExtractedData = (rawExtracted) => {
  const result = {};
  for (const k of ALL_CANONICAL_KEYS) {
    result[k] = { value: null, originalUnit: '', confidence: 0 };
  }

  if (rawExtracted && typeof rawExtracted === 'object') {
    for (const [key, item] of Object.entries(rawExtracted)) {
      const cleanKey = key.toLowerCase().trim();
      const canonicalKey = CANONICAL_KEY_MAP[cleanKey] || CANONICAL_KEY_MAP[key];

      if (canonicalKey) {
        let val = null;
        let unit = '';
        let conf = 0.90;

        if (typeof item === 'number' || typeof item === 'string') {
          const num = Number(item);
          if (!isNaN(num)) val = num;
        } else if (item && typeof item === 'object') {
          if (item.value !== null && item.value !== undefined && item.value !== '') {
            const num = Number(item.value);
            if (!isNaN(num)) val = num;
          }
          unit = item.originalUnit || item.unit || '';
          conf = item.confidence || 0.90;
        }

        if (val !== null) {
          result[canonicalKey] = {
            value: val,
            originalUnit: unit || (canonicalKey === 'ph' ? 'pH' : canonicalKey === 'organicCarbon' ? '%' : 'kg/ha'),
            confidence: conf
          };
        }
      }
    }
  }

  return result;
};

export const extractSoilReportData = async (filePath, mimeType) => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

  // 1. Try Gemini Multimodal AI when an API key is provided
  if (apiKey && apiKey !== 'your_gemini_api_key_here') {
    const modelsToTry = [
      process.env.GEMINI_VISION_MODEL,
      'gemini-3.5-flash',
      'gemini-3.5-flash-lite',
      'gemini-flash-latest',
      'gemini-2.5-pro',
      'gemini-2.5-flash'
    ].filter(Boolean);

    for (const modelName of modelsToTry) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: { responseMimeType: 'application/json' }
        });

        const fileBuffer = fs.readFileSync(filePath);
        const normalizedMime =
          mimeType === 'application/pdf'
            ? 'application/pdf'
            : mimeType === 'image/jpg'
              ? 'image/jpeg'
              : (mimeType || 'image/png');

        const imagePart = {
          inlineData: {
            data: fileBuffer.toString('base64'),
            mimeType: normalizedMime
          }
        };

        const prompt = `
You are an expert agricultural chemist and document verification system.
Analyze the provided document and determine if it is a genuine agricultural soil laboratory test report (e.g., Soil Health Card, Soil Analysis Report, Agricultural University Soil Lab Certificate).

STEP 1: Document Classification
Check if this document is genuinely a soil testing laboratory report with chemical soil parameters.
If the document is NOT a soil report (e.g. it is a resume, retail bill/invoice, essay, random photo, nature picture, leaf photo, blank page, medical report, or unrelated document), you MUST return:
{
  "isValidSoilReport": false,
  "reason": "The uploaded document is not a soil laboratory report or does not contain soil test data."
}

STEP 2: Parameter Extraction (ONLY if isValidSoilReport is true)
Extract ONLY numerical values that are explicitly printed in the document.
CRITICAL RULES:
- DO NOT invent, hallucinate, or assume any default values.
- If a parameter is NOT in the document, its value MUST be null.
- Check and extract:
  * nitrogen: Available Nitrogen (N) (kg/ha, ppm, or %)
  * phosphorus: Available Phosphorus (P, P2O5) (kg/ha, ppm, or kg/acre)
  * potassium: Available Potassium (K, K2O) (kg/ha, ppm, or kg/acre)
  * ph: Soil pH (numerical value, typically between 3.0 and 11.0)
  * organicCarbon: Organic Carbon (OC) (% or g/kg)
  * sulphur: Available Sulphur (S) (ppm or mg/kg)
  * zinc: Zinc (Zn) (ppm or mg/kg)
  * iron: Iron (Fe) (ppm or mg/kg)
  * boron: Boron (B) (ppm or mg/kg)
  * calcium: Calcium (Ca) (mg/kg or ppm)
  * magnesium: Magnesium (Mg) (mg/kg or ppm)
- Also if ambient temperature (°C), humidity (%), or rainfall (mm) are explicitly printed in the report, extract them inside "reportWeather" (otherwise leave null).

Return valid JSON in this exact structure:
{
  "isValidSoilReport": true,
  "parameters": {
    "nitrogen": { "value": 240, "unit": "kg/ha" },
    "phosphorus": { "value": 32, "unit": "kg/ha" },
    "potassium": { "value": 180, "unit": "kg/ha" },
    "ph": { "value": 6.8, "unit": "pH" },
    "organicCarbon": { "value": null, "unit": "%" }
  },
  "reportWeather": {
    "temperature": null,
    "humidity": null,
    "rainfall": null
  }
}
`;

        const result = await model.generateContent([prompt, imagePart]);
        const text = result.response.text();

        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);

          if (parsed.isValidSoilReport === false) {
            return {
              isValid: false,
              reason: parsed.reason || 'The uploaded document does not appear to be a genuine soil laboratory report.'
            };
          }

          const rawParams = parsed.parameters || parsed;
          const sanitized = sanitizeExtractedData(rawParams);

          // Verify that at least one core nutrient was actually extracted
          const foundCount = Object.values(sanitized).filter(p => p && p.value !== null && !isNaN(p.value)).length;
          if (foundCount === 0) {
            return {
              isValid: false,
              reason: 'The document appears to be related to agriculture, but no measurable soil nutrient values (N, P, K, pH) were found.'
            };
          }

          const rw = parsed.reportWeather || {};
          const reportWeather = {};
          if (rw.temperature !== null && rw.temperature !== undefined && !isNaN(Number(rw.temperature))) {
            reportWeather.temperature = Number(rw.temperature);
          }
          if (rw.humidity !== null && rw.humidity !== undefined && !isNaN(Number(rw.humidity))) {
            reportWeather.humidity = Number(rw.humidity);
          }
          if (rw.rainfall !== null && rw.rainfall !== undefined && !isNaN(Number(rw.rainfall))) {
            reportWeather.rainfall = Number(rw.rainfall);
          }

          return {
            isValid: true,
            source: `Gemini Multimodal Document AI (${modelName})`,
            data: sanitized,
            reportWeather
          };
        }
      } catch (err) {
        console.warn(`[Gemini Extraction API Warning] ${modelName} failed: ${err.message}`);
      }
    }
  }

  // 2. Native PDF Document Parser (+ Scanned PDF OCR fallback)
  const lowerPath = filePath.toLowerCase();
  if (mimeType === 'application/pdf' || lowerPath.endsWith('.pdf')) {
    console.log('[Soil Extractor] Running AgriSense Native PDF Stream Parser.');
    let pdfText = extractTextFromPdf(filePath);
    let extractionSource = 'AgriSense Native Soil Report Engine';

    // If PDF has no text layer (scanned/image PDF), run Local OCR on rendered PDF pages
    if (!pdfText || pdfText.trim().length < 20) {
      console.log('[Soil Extractor] No selectable text in PDF; running Local OCR on PDF pages.');
      pdfText = await extractTextFromPdfWithOcr(filePath);
      extractionSource = 'AgriSense Scanned PDF OCR Engine';
    }

    const parseResult = validateAndParseSoilText(pdfText);

    if (!parseResult.isValid) {
      return {
        isValid: false,
        reason: parseResult.reason || 'Invalid soil report document.'
      };
    }

    const sanitized = sanitizeExtractedData(parseResult.parameters);
    return {
      isValid: true,
      source: extractionSource,
      data: sanitized,
      reportWeather: parseResult.reportWeather || {}
    };
  }

  // 3. Local Image OCR Engine (JPG, PNG, WEBP, BMP, TIFF)
  const isImageFile =
    (mimeType && mimeType.startsWith('image/')) ||
    /\.(jpg|jpeg|png|webp|bmp|tif|tiff)$/i.test(lowerPath);

  if (isImageFile) {
    console.log('[Soil Extractor] Running AgriSense Local Vision OCR Engine on soil report image.');
    const ocrText = await extractTextFromImageOcr(filePath);
    const parseResult = validateAndParseSoilText(ocrText);

    if (!parseResult.isValid) {
      return {
        isValid: false,
        reason: parseResult.reason || 'Could not extract verifiable soil test values from the uploaded image. Please upload a clear, well-lit photo of a soil laboratory report.'
      };
    }

    const sanitized = sanitizeExtractedData(parseResult.parameters);
    return {
      isValid: true,
      source: 'AgriSense Local Vision OCR Engine',
      data: sanitized,
      reportWeather: parseResult.reportWeather || {}
    };
  }

  return {
    isValid: false,
    reason: 'Unsupported soil report file format. Please upload a clear PDF, JPG, PNG, or WEBP soil laboratory test report.'
  };
};

export const generateGeminiCropExplanation = async (payload) => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  const { district, state, inputs, stage1RegionalCandidates, topRecommendations, lang } = payload;

  const isKannada = lang === 'kn';

  if (apiKey && apiKey !== 'your_gemini_api_key_here') {
    const modelsToTry = [
      process.env.GEMINI_VISION_MODEL,
      'gemini-3.5-flash',
      'gemini-3.5-flash-lite',
      'gemini-flash-latest',
      'gemini-2.5-pro'
    ].filter(Boolean);

    for (const modelName of modelsToTry) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: modelName });

      const prompt = isKannada ? `
ನೀವು ಕೃಷಿಸೈನ್ಸ್ AI ಸಹಾಯಕ. ${district}, ${state} ನ ರೈತರಿಗೆ ಬೆಳೆ ಶಿಫಾರಸನ್ನು ಸರಳ ಕನ್ನಡದಲ್ಲಿ ವಿವರಿಸಿ.

ದತ್ತಾಂಶ:
ಸ್ಥಳ: ${district}, ${state}
ಮಣ್ಣಿನ ಮೌಲ್ಯಗಳು: ಸಾರಜನಕ N=${inputs.N} kg/ha, ರಂಜಕ P=${inputs.P} kg/ha, ಪೊಟ್ಯಾಷಿಯಂ K=${inputs.K} kg/ha, pH=${inputs.ph}
ಹವಾಮಾನ: ತಾಪಮಾನ=${inputs.temperature}°C, ಆರ್ದ್ರತೆ=${inputs.humidity}%, ಮಳೆ=${inputs.rainfall} mm
ಪ್ರಾದೇಶಿಕ ಬೆಳೆಗಳು: ${stage1RegionalCandidates.map(c => c.displayName).join(', ')}
ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆಗಳು: ${topRecommendations.map((r, i) => `${i + 1}. ${r.displayName} (${r.confidencePercent}% ಸೂಕ್ತತೆ)`).join(', ')}

ಕಾರ್ಯ: 3 ಸರಳ ಕನ್ನಡ ಮುಖ್ಯಾಂಶಗಳಲ್ಲಿ (bullet points) ಏಕೆ ಈ ಬೆಳೆಗಳು ಅವರ ಜಮೀನಿಗೆ ಅತ್ಯಂತ ಸೂಕ್ತವಾಗಿವೆ ಎಂಬುದನ್ನು ವಿವರಿಸಿ. ಯಾವುದೇ ಇಂಗ್ಲಿಷ್ ಶೀರ್ಷಿಕೆಗಳನ್ನು ಸೇರಿಸಬೇಡಿ.
` : `
You are AgriSense AI Assistant explaining crop recommendations to a farmer in ${district}, ${state}.

Data:
Location: ${district}, ${state}
Soil Values: N=${inputs.N} kg/ha, P=${inputs.P} kg/ha, K=${inputs.K} kg/ha, pH=${inputs.ph}
Weather: Temp=${inputs.temperature}°C, Humidity=${inputs.humidity}%, Rainfall=${inputs.rainfall} mm
Regional Crops: ${stage1RegionalCandidates.map(c => c.displayName).join(', ')}
Recommended Crops: ${topRecommendations.map((r, i) => `${i + 1}. ${r.displayName} (${r.confidencePercent}% confidence)`).join('\n')}

Task: Write a concise 3-bullet point agronomic summary explaining why these top crops fit their field in ${district}. Do NOT include AI titles or raw markdown formatting.
`;

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      return text.trim();
      } catch (err) {
        console.warn(`[Gemini Explanation API Warning] ${modelName}: ${err.message}`);
      }
    }
  }

  const topCrop = topRecommendations && topRecommendations.length > 0 ? topRecommendations[0] : { displayName: 'Ragi', confidencePercent: 94 };
  const c1 = stage1RegionalCandidates[0]?.displayName || 'Ragi';
  const c2 = stage1RegionalCandidates[1]?.displayName || 'Maize';
  const c3 = stage1RegionalCandidates[2]?.displayName || 'Mulberry';

  if (isKannada) {
    return `• ಪ್ರಾದೇಶಿಕ ಹವಾಮಾನ ಪೂರಕತೆ: ${district} ಜಿಲ್ಲೆಯಲ್ಲಿ ${c1}, ${c2}, ${c3} ನಂತಹ ಬೆಳೆಗಳು ಐತಿಹಾಸಿಕವಾಗಿ ಪ್ರಮುಖವಾಗಿ ಬೆಳೆಯಲ್ಪಡುತ್ತವೆ.
• ಜಮೀನಿನ ಮಣ್ಣಿನ ಹೊಂದಾಣಿಕೆ: ನಿಮ್ಮ ಜಮೀನಿನ ಸಾರಜನಕ (${inputs.N} kg/ha), ರಂಜಕ (${inputs.P} kg/ha), ಪೊಟ್ಯಾಷಿಯಂ (${inputs.K} kg/ha), ಮತ್ತು pH (${inputs.ph}) ಮೌಲ್ಯಗಳು ${topCrop.displayName} ಬೆಳೆಗೆ (${topCrop.confidencePercent}% ಸೂಕ್ತತೆ) ಅತ್ಯಂತ ಸೂಕ್ತವಾಗಿದೆ.
• ಸಂಪನ್ಮೂಲ ಮತ್ತು ಹವಾಮಾನ ಹೊಂದಾಣಿಕೆ: ಸ್ಥಳೀಯ ತಾಪಮಾನ (${inputs.temperature}°C) ಮತ್ತು ಮಳೆ (${inputs.rainfall} mm) ಗರಿಷ್ಠ ಇಳುವರಿಗೆ ಅನುಕೂಲಕರವಾಗಿದೆ.`;
  }

  return `• Regional Agro-Climatic Alignment: In ${district}, crops like ${c1}, ${c2}, ${c3} have strong historical prevalence.
• Farm Soil Compatibility: Your field's Nitrogen (${inputs.N} kg/ha), Phosphorus (${inputs.P} kg/ha), Potassium (${inputs.K} kg/ha), and pH (${inputs.ph}) provide optimal conditions for ${topCrop.displayName} (${topCrop.confidencePercent}% suitability).
• Resource & Climate Fit: The local temperature (${inputs.temperature}°C) and rainfall (${inputs.rainfall} mm) match the water and nutrient intake requirements for peak yield.`;
};
