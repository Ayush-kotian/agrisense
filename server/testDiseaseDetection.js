import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { detectPlantDisease } from './services/diseaseDetectionService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runTests() {
  console.log('--- Testing Plant Disease Detection Pipeline ---');

  // Test 1: Empty file / invalid
  const emptyFilePath = path.join(__dirname, 'test_empty.jpg');
  fs.writeFileSync(emptyFilePath, Buffer.from([]));

  const result1 = await detectPlantDisease({
    filePath: emptyFilePath,
    mimeType: 'image/jpeg'
  });

  console.log('Test 1 (Empty file rejection):', !result1.is_plant ? 'PASSED ✓' : 'FAILED ✗', result1.error);
  if (fs.existsSync(emptyFilePath)) fs.unlinkSync(emptyFilePath);

  // Test 2: Valid plant simulation
  const mockFilePath = path.join(__dirname, 'test_sample_leaf.jpg');
  // Write a 1KB mock file
  fs.writeFileSync(mockFilePath, Buffer.alloc(1024, 0x42));

  const result2 = await detectPlantDisease({
    filePath: mockFilePath,
    mimeType: 'image/jpeg',
    cropHint: 'Tomato'
  });

  console.log('Test 2 (Crop leaf diagnosis):', result2.is_plant ? 'PASSED ✓' : 'FAILED ✗');
  console.log('  Crop:', result2.crop);
  console.log('  Disease:', result2.diseaseName);
  console.log('  Pathogen:', result2.pathogen);
  console.log('  Severity:', result2.severity);
  console.log('  Confidence:', result2.confidence + '%');
  console.log('  Organic Treatment:', result2.treatment?.organic?.substring(0, 50) + '...');
  console.log('  Chemical Treatment:', result2.treatment?.chemical?.substring(0, 50) + '...');
  console.log('  Diagnosis Source:', result2.diagnosisSource);

  if (fs.existsSync(mockFilePath)) fs.unlinkSync(mockFilePath);

  console.log('--- Disease Detection Tests Complete ---');
}

runTests();
