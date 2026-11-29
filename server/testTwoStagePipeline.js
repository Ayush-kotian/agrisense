import { runTwoStageCropRecommendation } from './services/cropCompatibilityEngine.js';

async function testPipeline() {
  console.log('========================================');
  console.log('TEST 1: CHIKKABALLAPURA (Dryland / Red Soil)');
  console.log('========================================');

  const chikkaballapuraInput = {
    N: 75,
    P: 35,
    K: 45,
    ph: 6.5,
    temperature: 26,
    humidity: 60,
    rainfall: 100, // Seasonal rainfall mm (dryland)
    district: 'Chikkaballapura',
    state: 'Karnataka'
  };

  const res1 = await runTwoStageCropRecommendation(chikkaballapuraInput);
  console.log('\n--- Stage 1 Regional Candidates (Chikkaballapura) ---');
  res1.stage1RegionalCandidates.forEach(c => {
    console.log(`- ${c.displayName} (${c.category}, Regional Area Share: ${c.areaShare})`);
  });

  console.log('\n--- Stage 2 Recommended Crops for Farmer Field ---');
  res1.stage2RecommendedCrops.forEach(c => {
    console.log(`Rank ${c.rank}: ${c.displayName} | Suitability: ${c.suitabilityTier} (${c.confidencePercent}%) | Reasons: ${c.reasons.join(', ')}`);
  });

  console.log('\n========================================');
  console.log('TEST 2: UDUPI (Coastal / High Rainfall)');
  console.log('========================================');

  const udupiInput = {
    N: 90,
    P: 45,
    K: 50,
    ph: 6.2,
    temperature: 28,
    humidity: 82,
    rainfall: 250, // Coastal high rainfall
    district: 'Udupi',
    state: 'Karnataka'
  };

  const res2 = await runTwoStageCropRecommendation(udupiInput);
  console.log('\n--- Stage 1 Regional Candidates (Udupi) ---');
  res2.stage1RegionalCandidates.forEach(c => {
    console.log(`- ${c.displayName} (${c.category}, Regional Area Share: ${c.areaShare})`);
  });

  console.log('\n--- Stage 2 Recommended Crops for Farmer Field ---');
  res2.stage2RecommendedCrops.forEach(c => {
    console.log(`Rank ${c.rank}: ${c.displayName} | Suitability: ${c.suitabilityTier} (${c.confidencePercent}%) | Reasons: ${c.reasons.join(', ')}`);
  });

  // Verification Assertion
  const chikkaTopCrops = res1.stage2RecommendedCrops.map(c => c.crop.toLowerCase());
  const udupiTopCrops = res2.stage2RecommendedCrops.map(c => c.crop.toLowerCase());

  console.log('\n========================================');
  console.log('VERIFICATION RESULTS:');
  console.log('Chikkaballapura Top Crops:', chikkaTopCrops.slice(0, 3).join(', '));
  console.log('Udupi Top Crops:', udupiTopCrops.slice(0, 3).join(', '));

  if (!chikkaTopCrops.includes('rice') || chikkaTopCrops.indexOf('rice') > 3) {
    console.log('SUCCESS: Rice is NOT wrongly recommended at top for dryland Chikkaballapura!');
  } else {
    console.error('FAIL: Rice is still appearing at top for Chikkaballapura');
  }

  if (udupiTopCrops.includes('rice') && udupiTopCrops.indexOf('rice') <= 2) {
    console.log('SUCCESS: Rice is correctly recommended at top for coastal Udupi!');
  } else {
    console.error('FAIL: Rice missing from top for Udupi');
  }
}

testPipeline().catch(console.error);
