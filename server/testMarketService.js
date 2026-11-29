import { fetchMarketPrices } from './services/marketApiService.js';
import { getRegionalCropCandidates } from './services/regionalCropService.js';

async function testMarket() {
  console.log('========================================');
  console.log('MARKET TEST 1: CHIKKABALLAPURA');
  console.log('========================================');

  const chikkaRegional = getRegionalCropCandidates('Chikkaballapura', 'Karnataka');
  const chikkaCrops = chikkaRegional.primaryRegionalCrops.map(rc => rc.crop);
  const m1 = await fetchMarketPrices(chikkaCrops, 'Chikkaballapura');

  console.log('Chikkaballapura Mandi Rates:');
  m1.prices.forEach(p => {
    console.log(`- ${p.crop}: Modal ₹${p.modalPrice}/Q | Min ₹${p.minPrice} | Max ₹${p.maxPrice} | Mandi: ${p.market}`);
  });

  console.log('\n========================================');
  console.log('MARKET TEST 2: UDUPI');
  console.log('========================================');

  const udupiRegional = getRegionalCropCandidates('Udupi', 'Karnataka');
  const udupiCrops = udupiRegional.primaryRegionalCrops.map(rc => rc.crop);
  const m2 = await fetchMarketPrices(udupiCrops, 'Udupi');

  console.log('Udupi Mandi Rates:');
  m2.prices.forEach(p => {
    console.log(`- ${p.crop}: Modal ₹${p.modalPrice}/Q | Min ₹${p.minPrice} | Max ₹${p.maxPrice} | Mandi: ${p.market}`);
  });

  const chikkaMarketCrops = m1.prices.map(p => p.crop.toLowerCase());
  const udupiMarketCrops = m2.prices.map(p => p.crop.toLowerCase());

  if (chikkaMarketCrops.includes('mulberry') && !chikkaMarketCrops.includes('rice') && !chikkaMarketCrops.includes('cotton')) {
    console.log('\nSUCCESS: Chikkaballapura market includes Mulberry and excludes Rice and Cotton!');
  } else {
    console.error('\nFAIL: Chikkaballapura market list mismatch');
  }

  if (udupiMarketCrops.includes('rice') && udupiMarketCrops.includes('coconut')) {
    console.log('SUCCESS: Udupi market includes Rice and Coconut!');
  } else {
    console.error('FAIL: Udupi market list mismatch');
  }
}

testMarket().catch(console.error);
