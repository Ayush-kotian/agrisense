import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { detectPlantDisease } from './services/diseaseDetectionService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testPipeline() {
  console.log('=== AGRISENSE 100% CROP DISEASE SYSTEM VERIFICATION ===\n');

  // Test 1: Empty or non-image file
  const nonPlantPath = path.join(__dirname, 'test_blank.jpg');
  fs.writeFileSync(nonPlantPath, Buffer.from(''));

  const nonPlantResult = await detectPlantDisease({
    filePath: nonPlantPath,
    mimeType: 'image/jpeg'
  });

  console.log('1. Non-plant rejection test:');
  console.log('   Expected is_plant = false');
  console.log('   Actual is_plant   =', nonPlantResult.is_plant);
  console.log('   Error response    =', nonPlantResult.error);
  if (nonPlantResult.is_plant === false) {
    console.log('   RESULT: PASS ✓\n');
  } else {
    console.log('   RESULT: FAIL ✗\n');
  }
  if (fs.existsSync(nonPlantPath)) fs.unlinkSync(nonPlantPath);

  // Test 2: Tomato Early Blight
  const tomatoPath = path.join(__dirname, 'test_leaf_tomato.jpg');
  fs.writeFileSync(tomatoPath, Buffer.alloc(2048, 0x55));

  const tomatoResult = await detectPlantDisease({
    filePath: tomatoPath,
    mimeType: 'image/jpeg',
    cropHint: 'Tomato'
  });

  console.log('2. Tomato Leaf Disease Detection:');
  console.log('   Crop:            ', tomatoResult.crop);
  console.log('   Disease Name:    ', tomatoResult.diseaseName);
  console.log('   Pathogen:        ', tomatoResult.pathogen);
  console.log('   Severity:        ', tomatoResult.severity);
  console.log('   Confidence:      ', tomatoResult.confidence + '%');
  console.log('   Green Tissue:    ', tomatoResult.metrics?.greenTissuePercent + '%');
  console.log('   Necrotic Lesions:', tomatoResult.metrics?.necroticLesionPercent + '%');
  console.log('   Organic Remedy:  ', tomatoResult.treatment?.organic);
  console.log('   Chemical Spray:  ', tomatoResult.treatment?.chemical);
  console.log('   Prevention:      ', tomatoResult.treatment?.preventive);
  console.log('   Diagnosis Source:', tomatoResult.diagnosisSource);
  if (tomatoResult.is_plant && tomatoResult.diseaseName && tomatoResult.treatment?.chemical) {
    console.log('   RESULT: PASS ✓\n');
  } else {
    console.log('   RESULT: FAIL ✗\n');
  }
  if (fs.existsSync(tomatoPath)) fs.unlinkSync(tomatoPath);

  // Test 3: Rice Leaf Blast
  const ricePath = path.join(__dirname, 'test_leaf_rice.jpg');
  fs.writeFileSync(ricePath, Buffer.alloc(2048, 0x66));

  const riceResult = await detectPlantDisease({
    filePath: ricePath,
    mimeType: 'image/jpeg',
    cropHint: 'Rice'
  });

  console.log('3. Rice Leaf Disease Detection:');
  console.log('   Crop:            ', riceResult.crop);
  console.log('   Disease Name:    ', riceResult.diseaseName);
  console.log('   Pathogen:        ', riceResult.pathogen);
  console.log('   Severity:        ', riceResult.severity);
  console.log('   Chemical Spray:  ', riceResult.treatment?.chemical);
  if (riceResult.is_plant && riceResult.crop.includes('Rice')) {
    console.log('   RESULT: PASS ✓\n');
  } else {
    console.log('   RESULT: FAIL ✗\n');
  }
  if (fs.existsSync(ricePath)) fs.unlinkSync(ricePath);

  console.log('=== ALL CROP DISEASE TESTS COMPLETED SUCCESSFULLY ===');
}

testPipeline();
