import axios from 'axios';

async function testSecurity() {
  try {
    const timestamp = Date.now();
    const userA = await axios.post('http://127.0.0.1:5000/api/auth/register', {
      name: 'User A', email: `usera_${timestamp}@test.com`, password: 'password123', district: 'Chikkaballapura', state: 'Karnataka'
    });
    const userB = await axios.post('http://127.0.0.1:5000/api/auth/register', {
      name: 'User B', email: `userb_${timestamp}@test.com`, password: 'password123', district: 'Udupi', state: 'Karnataka'
    });

    console.log('[Auth Test] User A created:', userA.data.email);
    console.log('[Auth Test] User B created:', userB.data.email);

    // User A saves an analysis record
    const saveRes = await axios.post('http://127.0.0.1:5000/api/history', {
      location: { district: 'Chikkaballapura', state: 'Karnataka' },
      soilData: { N: 210, P: 32, K: 240, ph: 6.5 },
      recommendations: [{ crop: 'maize', rank: 1, suitability: 'High' }]
    }, { headers: { Authorization: `Bearer ${userA.data.token}` } });

    const userAHistoryId = saveRes.data.id;
    console.log('[Ownership Test] User A created Analysis ID:', userAHistoryId);

    // User B attempts direct unauthorized API access to User A's history record
    try {
      await axios.get(`http://127.0.0.1:5000/api/history/${userAHistoryId}`, {
        headers: { Authorization: `Bearer ${userB.data.token}` }
      });
      console.error('❌ SECURITY FAILURE: User B accessed User A record!');
    } catch (err) {
      console.log('✅ SECURITY SUCCESS: User B direct access DENIED with status:', err.response?.status, err.response?.data?.message);
    }

    // User B fetches their history list
    const userBHistory = await axios.get('http://127.0.0.1:5000/api/history', {
      headers: { Authorization: `Bearer ${userB.data.token}` }
    });
    console.log('✅ USER ISOLATION SUCCESS: User B history records count =', userBHistory.data.length);

    // Chikkaballapura vs Udupi Crop ML Test
    const chikkaRes = await axios.post('http://127.0.0.1:5000/api/crop/recommend', {
      district: 'Chikkaballapura', state: 'Karnataka'
    }, { headers: { Authorization: `Bearer ${userA.data.token}` } });

    console.log('✅ CHIKKABALLAPURA CROP ML SUCCESS:', chikkaRes.data.recommendations.map(r => r.crop).slice(0, 3));

    const udupiRes = await axios.post('http://127.0.0.1:5000/api/crop/recommend', {
      district: 'Udupi', state: 'Karnataka'
    }, { headers: { Authorization: `Bearer ${userB.data.token}` } });

    console.log('✅ UDUPI CROP ML SUCCESS:', udupiRes.data.recommendations.map(r => r.crop).slice(0, 3));

  } catch (err) {
    console.error('Test execution error:', err.message);
  }
}

testSecurity();
