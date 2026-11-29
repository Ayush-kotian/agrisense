import { calculateProfitMatrix } from './services/profitCalculationService.js';
import { getRegionalCropCandidates } from './services/regionalCropService.js';

async function testProfit() {
  console.log('========================================');
  console.log('PROFIT MATRIX TEST 1: CHIKKABALLAPURA');
  console.log('========================================');

  const chikkaRegional = getRegionalCropCandidates('Chikkaballapura', 'Karnataka');
  const matrix1 = await calculateProfitMatrix(chikkaRegional.primaryRegionalCrops.slice(0, 6), 2.5, 'Chikkaballapura');

  console.log('Chikkaballapura Profit Matrix Crops:');
  matrix1.forEach(row => {
    console.log(`- ${row.displayName}: Yield ${row.totalYield} Q | APMC Price ₹${row.expectedPricePerQuintal}/Q | Cost ₹${row.totalCost.toLocaleString()} | Net Profit ₹${row.totalProfit.toLocaleString()}`);
  });

  console.log('\n========================================');
  console.log('PROFIT MATRIX TEST 2: UDUPI');
  console.log('========================================');

  const udupiRegional = getRegionalCropCandidates('Udupi', 'Karnataka');
  const matrix2 = await calculateProfitMatrix(udupiRegional.primaryRegionalCrops.slice(0, 6), 2.5, 'Udupi');

  console.log('Udupi Profit Matrix Crops:');
  matrix2.forEach(row => {
    console.log(`- ${row.displayName}: Yield ${row.totalYield} Q | APMC Price ₹${row.expectedPricePerQuintal}/Q | Cost ₹${row.totalCost.toLocaleString()} | Net Profit ₹${row.totalProfit.toLocaleString()}`);
  });

  const chikkaCrops = matrix1.map(m => m.crop.toLowerCase());
  const udupiCrops = matrix2.map(m => m.crop.toLowerCase());

  if (chikkaCrops.includes('mulberry') && !chikkaCrops.includes('rice')) {
    console.log('\nSUCCESS: Chikkaballapura profit matrix includes Mulberry and excludes Rice!');
  } else {
    console.error('\nFAIL: Chikkaballapura profit matrix mismatch');
  }

  if (udupiCrops.includes('rice')) {
    console.log('SUCCESS: Udupi profit matrix includes Rice!');
  } else {
    console.error('FAIL: Udupi profit matrix missing Rice');
  }
}

testProfit().catch(console.error);
