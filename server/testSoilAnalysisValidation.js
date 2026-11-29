import { extractTextFromPdfBuffer, validateAndParseSoilText } from './services/pdfSoilParser.js';
import { sanitizeExtractedData } from './services/geminiExtractionService.js';
import { normalizeSoilParameters } from './services/soilNormalizationService.js';

console.log('--- TEST 1: Random Unrelated Text (Invoice/Resume) ---');
const randomDoc = `
Invoice #8942
Company: Tech Solutions Pvt Ltd
Date: 15-Nov-2026
Client: John Doe
Item: Software License - 1 User - \$500.00
Tax: \$45.00
Total Due: \$545.00
Thank you for your payment.
`;
const test1 = validateAndParseSoilText(randomDoc);
console.log('Random document valid?:', test1.isValid, '| Reason:', test1.reason);
if (!test1.isValid) {
  console.log('PASSED: Random document was successfully rejected!');
} else {
  console.error('FAILED: Random document was accepted!');
  process.exit(1);
}

console.log('\n--- TEST 2: Blank or Generic Text without Soil Parameters ---');
const genericDoc = `
This is a general agriculture discussion about rainfall in Karnataka and general farming practices.
Farmers grow many crops across seasons.
`;
const test2 = validateAndParseSoilText(genericDoc);
console.log('Generic document valid?:', test2.isValid, '| Reason:', test2.reason);
if (!test2.isValid) {
  console.log('PASSED: Document without soil parameters was rejected!');
} else {
  console.error('FAILED: Document without soil parameters was accepted!');
  process.exit(1);
}

console.log('\n--- TEST 3: Genuine Soil Laboratory Report ---');
const realSoilReport = `
Government of Karnataka - Department of Agriculture
Soil Testing Laboratory, District Soil Health Card
Sample No: STL/2026/0491
Farmer Name: Ramappa Gowda
Village: Chikkaballapura

SOIL TEST ANALYSIS REPORT:
Parameters                          Result      Unit        Rating
Available Nitrogen (N)              265.50      kg/ha       Medium
Available Phosphorus (P)             38.20      kg/ha       Medium
Available Potassium (K)             195.00      kg/ha       High
Soil Reaction (pH)                    6.80      pH          Neutral
Organic Carbon (OC)                   0.62      %           Medium
Available Zinc (Zn)                   1.10      ppm         Sufficient
Available Iron (Fe)                   4.80      ppm         Sufficient
`;

const test3 = validateAndParseSoilText(realSoilReport);
console.log('Real soil report valid?:', test3.isValid, '| Detected Parameters:', test3.detectedCount);
if (test3.isValid) {
  console.log('PASSED: Real soil report was accepted!');
} else {
  console.error('FAILED: Real soil report was rejected!');
  process.exit(1);
}

const sanitized = sanitizeExtractedData(test3.parameters);
const normalized = normalizeSoilParameters(sanitized);

console.log('\n--- TEST 4: Normalized Extracted Parameters ---');
console.log('Nitrogen:', normalized.nitrogen.normalizedValue, normalized.nitrogen.normalizedUnit, '| Status:', normalized.nitrogen.status);
console.log('Phosphorus:', normalized.phosphorus.normalizedValue, normalized.phosphorus.normalizedUnit, '| Status:', normalized.phosphorus.status);
console.log('Potassium:', normalized.potassium.normalizedValue, normalized.potassium.normalizedUnit, '| Status:', normalized.potassium.status);
console.log('pH:', normalized.ph.normalizedValue, '| Status:', normalized.ph.status);
console.log('Organic Carbon:', normalized.organicCarbon.normalizedValue, '% | Status:', normalized.organicCarbon.status);
console.log('Boron (Not in document):', normalized.boron.normalizedValue, '| Status:', normalized.boron.status);

if (
  normalized.nitrogen.normalizedValue === 265.5 &&
  normalized.phosphorus.normalizedValue === 38.2 &&
  normalized.potassium.normalizedValue === 195.0 &&
  normalized.ph.normalizedValue === 6.8 &&
  normalized.boron.normalizedValue === null &&
  normalized.boron.status === 'missing'
) {
  console.log('\nALL TESTS PASSED WITH 100% ACCURACY! No fake default values generated!');
} else {
  console.error('FAILED: Parameter values did not match expected values.');
  process.exit(1);
}
