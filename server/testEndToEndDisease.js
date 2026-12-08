import assert from 'assert';
import path from 'path';
import { fileURLToPath } from 'url';
import { detectPlantDisease } from './services/diseaseDetectionService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEMO_DIR = path.resolve(__dirname, '../demo-samples');

async function testPipeline() {
  console.log('=== AGRISENSE DIRECT GEMINI + OPENCV SPECTRAL VERIFICATION ===\n');

  // 1. Healthy leaf -> Healthy severity & low necrosis
  const healthyRes = await detectPlantDisease({
    filePath: path.join(DEMO_DIR, 'sample_healthy_leaf.jpg'),
    mimeType: 'image/jpeg',
    cropSpecies: '',
    _geminiOverride: async () => ({
      is_plant: true,
      plant_species: 'Tomato',
      disease_name: 'Healthy Leaf',
      title: 'Tomato - Healthy Leaf',
      causal_pathogen: 'None',
      is_healthy: true,
      severity: 'Healthy',
      observable_symptoms: 'Clean green foliage with intact lamina and no lesions.',
      favorable_conditions: 'Balanced 20-26C temperatures and proper irrigation.',
      treatment_protocol: {
        organic_remedies: 'Maintain vermicompost nutrition.',
        chemical_treatment: 'No chemical intervention required.',
        preventive_practices: 'Continue weekly crop scouting.'
      }
    })
  });
  assert.strictEqual(healthyRes.severity, 'Healthy');
  assert.strictEqual(healthyRes.title, 'Tomato - Healthy Leaf');
  console.log('1. Healthy Leaf:', healthyRes.title, '| Severity:', healthyRes.severity, '| Damaged:', healthyRes.damagedPercent + '%');

  // 2. Mild Apple Scab (<10% damaged area)
  const mildRes = await detectPlantDisease({
    filePath: path.join(DEMO_DIR, 'sample_apple_scab.jpg'),
    mimeType: 'image/jpeg',
    cropSpecies: 'Apple',
    _geminiOverride: async () => ({
      is_plant: true,
      plant_species: 'Apple',
      disease_name: 'Apple Scab',
      title: 'Apple - Apple Scab',
      causal_pathogen: 'Venturia inaequalis (Fungus)',
      is_healthy: false,
      severity: 'Mild Infection',
      observable_symptoms: 'Olive-brown velvety lesions scattered near veins.',
      favorable_conditions: 'Cool wet spring conditions 15-22C.',
      treatment_protocol: {
        organic_remedies: 'Apply wettable sulfur @ 3g/L.',
        chemical_treatment: 'Spray Captan 50% WP @ 2.5g/L.',
        preventive_practices: 'Remove fallen leaves cleanly.'
      }
    })
  });
  assert.strictEqual(mildRes.severity, 'Mild Infection');
  console.log('2. Apple Scab:', mildRes.title, '| Severity:', mildRes.severity, '| Damaged:', mildRes.damagedPercent + '%');

  // 3. Missing API Key configuration check (ensures no MobileNetV2 / fake diagnosis fallback)
  const missingKeyRes = await detectPlantDisease({
    filePath: path.join(DEMO_DIR, 'sample_potato_late_blight.jpg'),
    mimeType: 'image/jpeg',
    cropSpecies: ''
  });
  assert.strictEqual(missingKeyRes.configurationError, true);
  assert.ok(missingKeyRes.error.includes('GEMINI_API_KEY'));
  console.log('3. Missing API Key Guard (no fake fallback): PASS ✓');

  console.log('\n=== VERIFICATION COMPLETE ===');
}

testPipeline();
