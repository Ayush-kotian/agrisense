/**
 * Soil Data Normalization Service
 * Standardizes extracted soil laboratory values into canonical units (kg/ha for macronutrients N, P, K; pH unitless).
 * Preserves original values and original units.
 */

export const normalizeSoilParameters = (rawParameters) => {
  const normalized = {};

  for (const [paramKey, item] of Object.entries(rawParameters)) {
    if (!item || item.value === null || item.value === undefined) {
      normalized[paramKey] = {
        value: null,
        originalUnit: '',
        normalizedValue: null,
        normalizedUnit: '',
        confidence: 0,
        status: 'missing',
        isManuallyEdited: false
      };
      continue;
    }

    const val = Number(item.value);
    const unit = (item.originalUnit || '').toLowerCase().trim();
    let normVal = val;
    let normUnit = unit;
    let status = 'extracted';

    if (isNaN(val)) {
      normalized[paramKey] = {
        value: null,
        originalUnit: item.originalUnit || '',
        normalizedValue: null,
        normalizedUnit: '',
        confidence: item.confidence || 0,
        status: 'verify',
        isManuallyEdited: false
      };
      continue;
    }

    // Normalization logic based on nutrient type
    if (['nitrogen', 'phosphorus', 'potassium'].includes(paramKey)) {
      normUnit = 'kg/ha';
      if (unit === 'kg/ha' || unit === 'kg/hectare' || unit === 'kg/h' || unit === 'kg/na') {
        normVal = val;
      } else if (unit === 'kg/acre' || unit === 'kg/ac') {
        // 1 hectare = 2.471 acres
        normVal = Math.round(val * 2.471 * 100) / 100;
      } else if (unit === 'ppm' || unit === 'mg/kg') {
        // 1 ppm in topsoil (~2,200,000 kg soil/ha) = 2.24 kg/ha approx
        normVal = Math.round(val * 2.24 * 100) / 100;
      } else if (unit === '%') {
        // 1% N = 10,000 ppm = 22,400 kg/ha approx
        normVal = Math.round(val * 22400 * 100) / 100;
      } else {
        // Unknown or unverified conversion: flag for verification
        normVal = val;
        normUnit = unit;
        status = 'verify';
      }
    } else if (paramKey === 'ph') {
      normUnit = 'pH';
      normVal = val;
      if (val < 3.0 || val > 10.5) {
        status = 'verify';
      }
    } else if (['organicCarbon', 'organicMatter'].includes(paramKey)) {
      normUnit = '%';
      if (unit === '%' || unit === 'percent') {
        normVal = val;
      } else if (unit === 'g/kg') {
        normVal = Math.round((val / 10) * 100) / 100;
      } else {
        normVal = val;
        normUnit = unit;
        status = 'verify';
      }
    } else if (['sulphur', 'zinc', 'iron', 'boron', 'manganese', 'copper'].includes(paramKey)) {
      normUnit = 'ppm';
      if (unit === 'ppm' || unit === 'mg/kg') {
        normVal = val;
      } else {
        normVal = val;
        normUnit = unit;
        status = 'verify';
      }
    } else if (['calcium', 'magnesium'].includes(paramKey)) {
      normUnit = 'mg/kg';
      if (unit === 'mg/kg' || unit === 'ppm') {
        normVal = val;
      } else {
        normVal = val;
        normUnit = unit;
        status = 'verify';
      }
    }

    normalized[paramKey] = {
      value: val,
      originalUnit: item.originalUnit || '',
      normalizedValue: normVal,
      normalizedUnit: normUnit,
      confidence: item.confidence || 0.90,
      status: status,
      isManuallyEdited: false
    };
  }

  return normalized;
};
