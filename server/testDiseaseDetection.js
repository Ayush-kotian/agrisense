import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  detectPlantDisease,
  normalizeCelsiusEncoding
} from './services/diseaseDetectionService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEMO_DIR = path.resolve(__dirname, '../demo-samples');

async function runTests() {
  console.log('--- Testing Gemini Vision + OpenCV Spectral Disease Pipeline ---');

  // Test 1: Empty file rejection
  const emptyFilePath = path.join(__dirname, 'test_empty.jpg');
  fs.writeFileSync(emptyFilePath, Buffer.from([]));
  const result1 = await detectPlantDisease({ filePath: emptyFilePath, mimeType: 'image/jpeg' });
  assert.strictEqual(result1.is_plant, false);
  console.log('Test 1 (Empty file rejection): PASSED ✓', result1.error);
  if (fs.existsSync(emptyFilePath)) fs.unlinkSync(emptyFilePath);

  // Test 2: Non-plant invoice rejection via OpenCV Spectral Analyzer
  const invoicePath = path.join(DEMO_DIR, 'sample_non_plant_invoice.jpg');
  const result2 = await detectPlantDisease({ filePath: invoicePath, mimeType: 'image/jpeg' });
  assert.strictEqual(result2.is_plant, false);
  console.log('Test 2 (Non-plant invoice rejection): PASSED ✓', result2.error);

  // Test 3: Direct Gemini Vision structured output, °C encoding normalization, & severity sync
  const blightPath = path.join(DEMO_DIR, 'sample_tomato_early_blight.jpg');
  const result3 = await detectPlantDisease({
    filePath: blightPath,
    mimeType: 'image/jpeg',
    cropSpecies: '',
    _geminiOverride: async () => ({
      is_plant: true,
      plant_species: 'Tomato',
      disease_name: 'Early Blight',
      title: 'Tomato - Early Blight',
      causal_pathogen: 'Alternaria solani (Fungus)',
      is_healthy: false,
      severity: 'Mild Infection', // Intentionally test server-side OpenCV severity alignment
      observable_symptoms: 'Dark brown concentric lesions with chlorotic yellow haloes visible on the leaf blade.',
      favorable_conditions: 'Warm humid weather at 21-32C with prolonged leaf wetness.',
      treatment_protocol: {
        organic_remedies: 'Spray 5% Neem Seed Kernel Extract or Trichoderma @ 5g/L.',
        chemical_treatment: 'Spray Mancozeb 75% WP @ 2.5g/L water.',
        preventive_practices: 'Prune lower leaves and avoid overhead irrigation.'
      }
    })
  });
  assert.strictEqual(result3.is_plant, true);
  assert.strictEqual(result3.plant_species, 'Tomato');
  assert.strictEqual(result3.disease_name, 'Early Blight');
  assert.strictEqual(result3.title, 'Tomato - Early Blight');
  assert.ok(result3.favorable_conditions.includes('21-32°C'), 'Expected UTF-8 °C normalization');
  assert.strictEqual(result3.severity, 'Severe Infection');
  assert.strictEqual(result3.diagnosisSource, 'Gemini Vision + OpenCV Spectral CV');
  console.log('Test 3 (Gemini Vision structured output + °C + severity sync): PASSED ✓', JSON.stringify({
    title: result3.title,
    severity: result3.severity,
    damagedPercent: result3.damagedPercent,
    metrics: result3.metrics,
    favorable_conditions: result3.favorable_conditions
  }));

  // Test 4: Out-of-scope plant (Maple leaf) + Hard Crop Constraint check
  const mapleResult = await detectPlantDisease({
    filePath: blightPath,
    mimeType: 'image/jpeg',
    cropSpecies: 'Maple',
    _geminiOverride: async ({ prompt }) => {
      assert.ok(prompt.includes('Maple'), 'Expected crop constraint passed to Gemini prompt');
      return {
        is_plant: true,
        plant_species: 'Acer (Maple)',
        disease_name: 'Tar Spot',
        title: 'Maple - Tar Spot',
        causal_pathogen: 'Rhytisma acerinum (Fungus)',
        is_healthy: false,
        severity: 'Severe Infection',
        observable_symptoms: 'Raised pitch-black tar-like stromata spots on upper leaf surface.',
        favorable_conditions: 'Cool damp spring temperatures 15-22C.',
        treatment_protocol: {
          organic_remedies: 'Rake and compost fallen autumn leaves cleanly.',
          chemical_treatment: 'Apply copper fungicide spray at bud break if severe.',
          preventive_practices: 'Improve canopy air circulation around ornamental trees.'
        }
      };
    }
  });
  assert.strictEqual(mapleResult.plant_species, 'Maple');
  assert.strictEqual(mapleResult.title, 'Maple - Tar Spot');
  assert.strictEqual(normalizeCelsiusEncoding('15-22C and 24-29Â°C'), '15-22°C and 24-29°C');
  console.log('Test 4 (Hard crop constraint + UTF-8 °C sanitization): PASSED ✓', mapleResult.title);

  console.log('--- All Disease Detection Tests Passed ---');
}

runTests();
