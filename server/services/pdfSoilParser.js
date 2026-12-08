import fs from 'fs';
import zlib from 'zlib';

/**
 * Native PDF Stream Text Extractor (Pure Node.js, Zero External Dependencies)
 * Extracts text content from text-based PDF files by parsing and inflating FlateDecode streams.
 */
export const extractTextFromPdf = (filePath) => {
  try {
    const buffer = fs.readFileSync(filePath);
    return extractTextFromPdfBuffer(buffer);
  } catch (err) {
    console.error('[PDF Text Extraction Error]', err.message);
    return '';
  }
};

export const extractTextFromPdfBuffer = (buffer) => {
  let fullText = '';
  const rawString = buffer.toString('latin1');

  // Match all PDF object streams: "stream ... endstream"
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;

  while ((match = streamRegex.exec(rawString)) !== null) {
    const streamContent = match[1];
    let decompressed = '';

    try {
      const streamBuf = Buffer.from(streamContent, 'latin1');
      decompressed = zlib.inflateSync(streamBuf).toString('utf-8');
    } catch {
      try {
        const streamBuf = Buffer.from(streamContent, 'latin1');
        decompressed = zlib.inflateRawSync(streamBuf).toString('utf-8');
      } catch {
        decompressed = streamContent;
      }
    }

    if (!decompressed) continue;

    // 1. Extract Tj strings: (text) Tj
    const tjMatches = decompressed.match(/\(([^)]*)\)\s*Tj/g) || [];
    for (const item of tjMatches) {
      const text = item.replace(/^\(/, '').replace(/\)\s*Tj$/, '');
      fullText += decodePdfEscapes(text) + ' ';
    }

    // 2. Extract TJ array strings: [(t)(e)(x)(t)] TJ
    const tjArrayMatches = decompressed.match(/\[([\s\S]*?)\]\s*TJ/g) || [];
    for (const item of tjArrayMatches) {
      const innerStrings = item.match(/\(([^)]*)\)/g) || [];
      for (const str of innerStrings) {
        fullText += decodePdfEscapes(str.slice(1, -1)) + ' ';
      }
    }

    // 3. Fallback: match plain bracketed strings inside BT ... ET blocks
    if (decompressed.includes('BT') && decompressed.includes('ET')) {
      const btBlocks = decompressed.match(/BT[\s\S]*?ET/g) || [];
      for (const block of btBlocks) {
        const strMatches = block.match(/\(([^)]*)\)/g) || [];
        for (const s of strMatches) {
          fullText += decodePdfEscapes(s.slice(1, -1)) + ' ';
        }
      }
    }
  }

  // Also check uncompressed text outside streams
  const uncompressedTj = rawString.match(/\(([^)]*)\)\s*Tj/g) || [];
  for (const item of uncompressedTj) {
    const text = item.replace(/^\(/, '').replace(/\)\s*Tj$/, '');
    fullText += decodePdfEscapes(text) + ' ';
  }

  return fullText.replace(/\s+/g, ' ').trim();
};

const decodePdfEscapes = (str) => {
  return str
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\');
};

/**
 * Normalize common OCR artifacts, units, and chemical formulas so regex extraction is clean
 */
export const normalizeOcrSoilText = (rawText) => {
  return rawText
    .replace(/\|/g, ' ')
    .replace(/[—–]/g, '-')
    // Standardize OCR'd units
    .replace(/\bkg\s*\/\s*(?:ha|na|h\.?a\.?)\b/gi, 'kg/ha')
    .replace(/\bkgha\b/gi, 'kg/ha')
    .replace(/\bkg\s*\/\s*(?:acre|ac)\b/gi, 'kg/acre')
    .replace(/\bmg\s*\/\s*kg\b/gi, 'mg/kg')
    .replace(/\bg\s*\/\s*kg\b/gi, 'g/kg')
    // Remove electrical conductivity units & serial column headers that trigger single-letter false positives
    .replace(/\b(?:dS\s*\/\s*m|mS\s*\/\s*cm)\b/gi, ' ')
    .replace(/\b(?:S\.?\s*No|Sl\.?\s*No|Sr\.?\s*No)\.?\s*:?\s*\d{0,3}/gi, ' ')
    // Normalize chemical formulas P2O5 / K2O (and OCR variants P205, K20) before matching digits
    .replace(/\bP\s*2\s*[O0]\s*5\b/gi, 'Phosphorus')
    .replace(/\bK\s*2\s*[O0]\b/gi, 'Potassium')
    // Clean pH dilution ratio annotations like (1:2.5), 1:2.5, (1:2 water) so ratio numbers aren't extracted as pH
    .replace(/\(?\b1\s*:\s*(?:2\.5|2|5)(?:\s*water)?\)?/gi, ' ')
    // Normalize "p H" -> "pH"
    .replace(/\bp\s+H\b/gi, 'pH');
};

const SOIL_PARAM_PATTERNS = {
  nitrogen: {
    regex: /(?:\bavailable\s*nitrogen\b|\btotal\s*nitrogen\b|\bmineralizable\s*nitrogen\b|\bnitrogen\b|\bavailable\s*n\b|\bavail\.?\s*n\b|\(n\)|\bn\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,35})([0-9]+(?:\.[0-9]+)?)\s*(kg\/ha|kg\/acre|ppm|mg\/kg|%)?/i,
    defaultUnit: 'kg/ha',
    validate: (v) => v >= 0 && v <= 5000
  },
  phosphorus: {
    regex: /(?:\bavailable\s*phosphorus\b|\bavailable\s*phosphorous\b|\bphosphorus\b|\bphosphorous\b|\bavailable\s*p\b|\bavail\.?\s*p\b|\(p\)|\bp\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,35})([0-9]+(?:\.[0-9]+)?)\s*(kg\/ha|kg\/acre|ppm|mg\/kg|%)?/i,
    defaultUnit: 'kg/ha',
    validate: (v) => v >= 0 && v <= 2000
  },
  potassium: {
    regex: /(?:\bavailable\s*potassium\b|\bavailable\s*potash\b|\bpotassium\b|\bpotash\b|\bavailable\s*k\b|\bavail\.?\s*k\b|\(k\)|\bk\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,35})([0-9]+(?:\.[0-9]+)?)\s*(kg\/ha|kg\/acre|ppm|mg\/kg|%)?/i,
    defaultUnit: 'kg/ha',
    validate: (v) => v >= 0 && v <= 5000
  },
  ph: {
    regex: /(?:\bsoil\s*reaction\b|\bsoil\s*ph\b|\bph\s*(?:value|level|reaction)?\b|\breaction\s*\(?ph\)?\b|\(ph\))(?!\w)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,25})([0-9]+(?:\.[0-9]+)?)/i,
    defaultUnit: 'pH',
    validate: (v) => v >= 2.5 && v <= 12.0
  },
  organicCarbon: {
    regex: /(?:\borganic\s*carbon\b|\borg\.?\s*carbon\b|\bo\.c\.?\b|\boc\b)(?!\w)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,30})([0-9]+(?:\.[0-9]+)?)\s*(%|g\/kg)?/i,
    defaultUnit: '%',
    validate: (v) => v >= 0 && v <= 50
  },
  sulphur: {
    regex: /(?:\bavailable\s*sulphur\b|\bavailable\s*sulfur\b|\bsulphur\b|\bsulfur\b|\(s\)|\bs\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,30})([0-9]+(?:\.[0-9]+)?)\s*(ppm|mg\/kg|kg\/ha)?/i,
    defaultUnit: 'ppm',
    validate: (v) => v >= 0 && v <= 2000
  },
  zinc: {
    regex: /(?:\bavailable\s*zinc\b|\bzinc\b|\bzn\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,30})([0-9]+(?:\.[0-9]+)?)\s*(ppm|mg\/kg)?/i,
    defaultUnit: 'ppm',
    validate: (v) => v >= 0 && v <= 500
  },
  iron: {
    regex: /(?:\bavailable\s*iron\b|\biron\b|\bfe\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,30})([0-9]+(?:\.[0-9]+)?)\s*(ppm|mg\/kg)?/i,
    defaultUnit: 'ppm',
    validate: (v) => v >= 0 && v <= 1000
  },
  boron: {
    regex: /(?:\bavailable\s*boron\b|\bboron\b|\(b\)|\bb\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,30})([0-9]+(?:\.[0-9]+)?)\s*(ppm|mg\/kg)?/i,
    defaultUnit: 'ppm',
    validate: (v) => v >= 0 && v <= 500
  },
  calcium: {
    regex: /(?:\bavailable\s*calcium\b|\bexchangeable\s*calcium\b|\bcalcium\b|\bca\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,30})([0-9]+(?:\.[0-9]+)?)\s*(mg\/kg|ppm)?/i,
    defaultUnit: 'mg/kg',
    validate: (v) => v >= 0 && v <= 20000
  },
  magnesium: {
    regex: /(?:\bavailable\s*magnesium\b|\bexchangeable\s*magnesium\b|\bmagnesium\b|\bmg\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,30})([0-9]+(?:\.[0-9]+)?)\s*(mg\/kg|ppm)?/i,
    defaultUnit: 'mg/kg',
    validate: (v) => v >= 0 && v <= 10000
  }
};

const extractFromCandidateText = (candidateText, cfg) => {
  const match = candidateText.match(cfg.regex);
  if (!match) return null;
  const val = parseFloat(match[1]);
  if (isNaN(val)) return null;
  if (cfg.validate && !cfg.validate(val)) return null;
  return {
    value: val,
    originalUnit: match[2] || cfg.defaultUnit,
    confidence: 0.92
  };
};

const WEATHER_PARAM_PATTERNS = {
  temperature: {
    regex: /(?:\bambient\s*temp(?:erature)?\b|\bair\s*temp(?:erature)?\b|\bsoil\s*temp(?:erature)?\b|\btemp(?:erature)?\b)(?:\s*\([^)]*\))?(?:[^\d\n\r-]{0,25})(-?[0-9]+(?:\.[0-9]+)?)\s*(?:°?\s*c|celsius)?/i,
    validate: (v) => v >= -5 && v <= 55
  },
  humidity: {
    regex: /(?:\brelative\s*humidity\b|\bhumidity\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,25})([0-9]+(?:\.[0-9]+)?)\s*%?/i,
    validate: (v) => v >= 0 && v <= 100
  },
  rainfall: {
    regex: /(?:\bannual\s*rainfall\b|\bseasonal\s*rainfall\b|\brainfall\b|\bprecipitation\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,25})([0-9]+(?:\.[0-9]+)?)\s*(?:mm|cm)?/i,
    validate: (v) => v >= 0 && v <= 5000
  }
};

const extractOptionalReportWeather = (lines) => {
  const weather = {};
  const flatText = lines.join(' ');
  for (const [key, cfg] of Object.entries(WEATHER_PARAM_PATTERNS)) {
    let found = null;
    for (const line of lines) {
      const m = line.match(cfg.regex);
      if (m) {
        const val = parseFloat(m[1]);
        if (!isNaN(val) && (!cfg.validate || cfg.validate(val))) {
          found = val;
          break;
        }
      }
    }
    if (found === null) {
      const m = flatText.match(cfg.regex);
      if (m) {
        const val = parseFloat(m[1]);
        if (!isNaN(val) && (!cfg.validate || cfg.validate(val))) {
          found = val;
        }
      }
    }
    if (found !== null) {
      weather[key] = found;
    }
  }
  return weather;
};

/**
 * Domain-Specific Agricultural Soil Report Validator & Parameter Extractor
 */
export const validateAndParseSoilText = (rawText) => {
  if (!rawText || typeof rawText !== 'string' || rawText.trim().length < 10) {
    return {
      isValid: false,
      reason: 'The uploaded document contains no readable text or is an unclear/blank image.'
    };
  }

  const normalizedText = normalizeOcrSoilText(rawText);
  const lower = normalizedText.toLowerCase();

  // 1. Domain Relevance Verification
  const SOIL_DOMAIN_KEYWORDS = [
    'soil', 'soil health', 'soil test', 'soil testing', 'soil analysis',
    'soil sample', 'soil fertility', 'soil reaction', 'krishi', 'icar',
    'nutrient', 'nutrients', 'nitrogen', 'phosphorus', 'phosphorous',
    'potassium', 'potash', 'organic carbon', 'ph value', 'fertilizer',
    'micronutrient', 'macronutrient', 'npk', 'agmarknet', 'kvk',
    'electrical conductivity', 'kg/ha', 'soil lab', 'agronomy'
  ];

  const matchedKeywords = SOIL_DOMAIN_KEYWORDS.filter(kw => lower.includes(kw));

  // 2. Line-by-line extraction first (prevents cross-row value bleed on OCR tables)
  const lines = normalizedText
    .split(/\r?\n/)
    .map(l => l.replace(/^\s*\d{1,2}[\.\)]\s+/, '').trim())
    .filter(l => l.length > 0);

  const extracted = {};
  let detectedCount = 0;

  for (const [key, cfg] of Object.entries(SOIL_PARAM_PATTERNS)) {
    let found = null;

    // Pass A: single-line match
    for (let i = 0; i < lines.length; i++) {
      found = extractFromCandidateText(lines[i], cfg);
      if (found) break;

      // Pass B: label on line i and value on line i+1 (multi-line OCR wrap)
      if (i + 1 < lines.length) {
        found = extractFromCandidateText(`${lines[i]} ${lines[i + 1]}`, cfg);
        if (found) break;
      }
    }

    // Pass C: flattened full-text fallback (for uncompressed PDF token streams)
    if (!found) {
      const flatText = lines.join(' ');
      found = extractFromCandidateText(flatText, cfg);
    }

    if (found) {
      extracted[key] = found;
      detectedCount++;
    } else {
      // Explicitly set null for missing parameters (DO NOT fabricate)
      extracted[key] = {
        value: null,
        originalUnit: cfg.defaultUnit,
        confidence: 0
      };
    }
  }

  // Reject unrelated documents (invoices, resumes, leaf photos, random text)
  const isSoilDomain =
    matchedKeywords.length >= 2 ||
    (matchedKeywords.length >= 1 && detectedCount >= 2);

  if (!isSoilDomain) {
    return {
      isValid: false,
      reason: 'The uploaded document does not contain agricultural soil test indicators or laboratory report labels. Please upload a genuine soil test report.'
    };
  }

  // 3. Validation Threshold: must detect at least 1 real numeric soil parameter
  if (detectedCount === 0) {
    return {
      isValid: false,
      reason: 'The document mentions agricultural keywords, but no numerical nutrient values (Nitrogen, Phosphorus, Potassium, or pH) could be found in the report.'
    };
  }

  const reportWeather = extractOptionalReportWeather(lines);

  return {
    isValid: true,
    detectedCount,
    parameters: extracted,
    reportWeather
  };
};
