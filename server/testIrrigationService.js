import { calculateIrrigationRecommendation } from './services/irrigationRecommendationService.js';

async function testIrrigation() {
  console.log('========================================');
  console.log('IRRIGATION TEST 1: CHIKKABALLAPURA (Ragi)');
  console.log('========================================');

  const res1 = calculateIrrigationRecommendation('ragi', { ph: 6.5, N: 75 }, { temperature: 26, humidity: 60, rainfall: 40 }, 'Chikkaballapura', 'Karnataka');
  console.log('District:', res1.district);
  console.log('Regional Crops List:', res1.regionalCrops.map(c => c.displayName).join(', '));
  console.log('Water Demand:', res1.waterRequirement);
  console.log('Interval:', `Every ${res1.recommendedIntervalDays} Days`);
  console.log('Action:', res1.recommendation);

  console.log('\n========================================');
  console.log('IRRIGATION TEST 2: UDUPI (Rice/Paddy)');
  console.log('========================================');

  const res2 = calculateIrrigationRecommendation('rice', { ph: 6.2, N: 90 }, { temperature: 28, humidity: 82, rainfall: 250 }, 'Udupi', 'Karnataka');
  console.log('District:', res2.district);
  console.log('Regional Crops List:', res2.regionalCrops.map(c => c.displayName).join(', '));
  console.log('Water Demand:', res2.waterRequirement);
  console.log('Interval:', `Every ${res2.recommendedIntervalDays} Days`);
  console.log('Action:', res2.recommendation);

  if (res1.regionalCrops.map(c => c.crop.toLowerCase()).includes('mulberry')) {
    console.log('\nSUCCESS: Mulberry is included in Chikkaballapura regional crops!');
  } else {
    console.error('\nFAIL: Mulberry missing from Chikkaballapura');
  }
}

testIrrigation().catch(console.error);
