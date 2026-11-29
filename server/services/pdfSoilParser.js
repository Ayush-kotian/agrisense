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
        // Stream was not compressed or uncompressed text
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

    // 3. Fallback: match plain bracketed strings if BT ... ET block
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
 * Domain-Specific Agricultural Soil Report Validator & Parameter Extractor
 */
export const validateAndParseSoilText = (rawText) => {
  if (!rawText || typeof rawText !== 'string' || rawText.trim().length < 10) {
    return {
      isValid: false,
      reason: 'The uploaded PDF document contains no readable text or is an empty/scanned document without an optical text layer.'
    };
  }

  const lower = rawText.toLowerCase();

  // 1. Domain Relevance Verification
  const SOIL_DOMAIN_KEYWORDS = [
    'soil', 'soil health', 'soil test', 'soil testing', 'soil analysis',
    'soil sample', 'soil fertility', 'krishi', 'icar', 'nutrient', 'nutrients',
    'nitrogen', 'phosphorus', 'potassium', 'organic carbon', 'ph value',
    'fertilizer', 'micronutrient', 'macronutrient', 'npk', 'agmarknet'
  ];

  const matchedKeywords = SOIL_DOMAIN_KEYWORDS.filter(kw => lower.includes(kw));

  // If there are less than 2 soil-related keywords, this is not a soil report
  if (matchedKeywords.length < 2) {
    return {
      isValid: false,
      reason: 'The uploaded PDF does not contain agricultural soil test keywords or laboratory indicators. Please upload a genuine soil test report.'
    };
  }

  // 2. Strict Parameter Patterns
  const patterns = {
    nitrogen: {
      regex: /(?:\bavailable\s*nitrogen\b|\btotal\s*nitrogen\b|\bnitrogen\b|\bavailable\s*n\b|\bn\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,35})([0-9]+(?:\.[0-9]+)?)\s*(kg\/ha|kg\/acre|ppm|mg\/kg|%)?/i,
      defaultUnit: 'kg/ha'
    },
    phosphorus: {
      regex: /(?:\bavailable\s*phosphorus\b|\bphosphorus\b|\bavailable\s*p\b|\bp2o5\b|\bp\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,35})([0-9]+(?:\.[0-9]+)?)\s*(kg\/ha|kg\/acre|ppm|mg\/kg|%)?/i,
      defaultUnit: 'kg/ha'
    },
    potassium: {
      regex: /(?:\bavailable\s*potassium\b|\bavailable\s*potash\b|\bpotassium\b|\bpotash\b|\bavailable\s*k\b|\bk2o\b|\bk\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,35})([0-9]+(?:\.[0-9]+)?)\s*(kg\/ha|kg\/acre|ppm|mg\/kg|%)?/i,
      defaultUnit: 'kg/ha'
    },
    ph: {
      regex: /(?:\bsoil\s*ph\b|\bph\s*(?:value|level)?\b|\breaction\s*\(?ph\)?\b)(?!\w)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,25})([0-9]+(?:\.[0-9]+)?)/i,
      defaultUnit: 'pH',
      validate: (v) => v >= 2.5 && v <= 12.0
    },
    organicCarbon: {
      regex: /(?:\borganic\s*carbon\b|\bo\.c\.?\b|\boc\b)(?!\w)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,30})([0-9]+(?:\.[0-9]+)?)\s*(%|g\/kg)?/i,
      defaultUnit: '%'
    },
    sulphur: {
      regex: /(?:\bavailable\s*sulphur\b|\bavailable\s*sulfur\b|\bsulphur\b|\bsulfur\b|\bs\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,30})([0-9]+(?:\.[0-9]+)?)\s*(ppm|mg\/kg|kg\/ha)?/i,
      defaultUnit: 'ppm'
    },
    zinc: {
      regex: /(?:\bavailable\s*zinc\b|\bzinc\b|\bzn\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,30})([0-9]+(?:\.[0-9]+)?)\s*(ppm|mg\/kg)?/i,
      defaultUnit: 'ppm'
    },
    iron: {
      regex: /(?:\bavailable\s*iron\b|\biron\b|\bfe\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,30})([0-9]+(?:\.[0-9]+)?)\s*(ppm|mg\/kg)?/i,
      defaultUnit: 'ppm'
    },
    boron: {
      regex: /(?:\bavailable\s*boron\b|\bboron\b|\bb\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,30})([0-9]+(?:\.[0-9]+)?)\s*(ppm|mg\/kg)?/i,
      defaultUnit: 'ppm'
    },
    calcium: {
      regex: /(?:\bavailable\s*calcium\b|\bcalcium\b|\bca\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,30})([0-9]+(?:\.[0-9]+)?)\s*(mg\/kg|ppm)?/i,
      defaultUnit: 'mg/kg'
    },
    magnesium: {
      regex: /(?:\bavailable\s*magnesium\b|\bmagnesium\b|\bmg\b)(?:\s*\([^)]*\))?(?:[^\d\n\r]{0,30})([0-9]+(?:\.[0-9]+)?)\s*(mg\/kg|ppm)?/i,
      defaultUnit: 'mg/kg'
    }
  };

  const extracted = {};
  let detectedCount = 0;

  for (const [key, cfg] of Object.entries(patterns)) {
    const match = rawText.match(cfg.regex);
    if (match) {
      const val = parseFloat(match[1]);
      if (!isNaN(val)) {
        if (!cfg.validate || cfg.validate(val)) {
          extracted[key] = {
            value: val,
            originalUnit: match[2] || cfg.defaultUnit,
            confidence: 0.92
          };
          detectedCount++;
          continue;
        }
      }
    }

    // Explicitly set null for missing parameters (DO NOT fabricate)
    extracted[key] = {
      value: null,
      originalUnit: cfg.defaultUnit,
      confidence: 0
    };
  }

  // 3. Validation Threshold
  // Must detect at least 1 actual numeric soil parameter (e.g. N, P, K, pH)
  if (detectedCount === 0) {
    return {
      isValid: false,
      reason: 'The document mentions agricultural keywords, but no numerical nutrient values (Nitrogen, Phosphorus, Potassium, or pH) could be found in the report.'
    };
  }

  return {
    isValid: true,
    detectedCount,
    parameters: extracted
  };
};
