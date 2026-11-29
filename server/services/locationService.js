/**
 * Location Normalization & Resolution Service
 * Standardizes administrative district names for Karnataka and other Indian states.
 * Resolves canonical district names, state, and geographic coordinates (latitude, longitude).
 */

export const KARNATAKA_DISTRICTS_DATABASE = {
  'Chikkaballapura': {
    state: 'Karnataka',
    canonicalName: 'Chikkaballapura',
    latitude: 13.4355,
    longitude: 77.7315,
    aliases: ['chikkaballapur', 'chikballapur', 'chikballapura', 'chikkaballapura', 'chickballapur'],
    region: 'South Interior Karnataka / Maidan'
  },
  'Udupi': {
    state: 'Karnataka',
    canonicalName: 'Udupi',
    latitude: 13.3409,
    longitude: 74.7421,
    aliases: ['udupi', 'udipi', 'udupii'],
    region: 'Coastal Karnataka / Karavali'
  },
  'Bengaluru Urban': {
    state: 'Karnataka',
    canonicalName: 'Bengaluru Urban',
    latitude: 12.9716,
    longitude: 77.5946,
    aliases: ['bengaluru urban', 'bangalore urban', 'bangalore', 'bengaluru'],
    region: 'South Interior Karnataka'
  },
  'Bengaluru Rural': {
    state: 'Karnataka',
    canonicalName: 'Bengaluru Rural',
    latitude: 13.2257,
    longitude: 77.5750,
    aliases: ['bengaluru rural', 'bangalore rural'],
    region: 'South Interior Karnataka'
  },
  'Kolar': {
    state: 'Karnataka',
    canonicalName: 'Kolar',
    latitude: 13.1367,
    longitude: 78.1291,
    aliases: ['kolar', 'kolara'],
    region: 'South Interior Karnataka'
  },
  'Tumakuru': {
    state: 'Karnataka',
    canonicalName: 'Tumakuru',
    latitude: 13.3379,
    longitude: 77.1173,
    aliases: ['tumakuru', 'tumkur'],
    region: 'South Interior Karnataka'
  },
  'Ramanagara': {
    state: 'Karnataka',
    canonicalName: 'Ramanagara',
    latitude: 12.7209,
    longitude: 77.2799,
    aliases: ['ramanagara', 'ramanagaram', 'ramnagara'],
    region: 'South Interior Karnataka'
  },
  'Mandya': {
    state: 'Karnataka',
    canonicalName: 'Mandya',
    latitude: 12.5218,
    longitude: 76.8951,
    aliases: ['mandya'],
    region: 'South Interior Karnataka'
  },
  'Mysuru': {
    state: 'Karnataka',
    canonicalName: 'Mysuru',
    latitude: 12.2958,
    longitude: 76.6394,
    aliases: ['mysuru', 'mysore'],
    region: 'South Interior Karnataka'
  },
  'Hassan': {
    state: 'Karnataka',
    canonicalName: 'Hassan',
    latitude: 13.0033,
    longitude: 76.1004,
    aliases: ['hassan', 'hassana'],
    region: 'South Interior Karnataka / Malnad'
  },
  'Chitradurga': {
    state: 'Karnataka',
    canonicalName: 'Chitradurga',
    latitude: 14.2251,
    longitude: 76.3980,
    aliases: ['chitradurga', 'chitaldrug'],
    region: 'Central Karnataka'
  },
  'Shivamogga': {
    state: 'Karnataka',
    canonicalName: 'Shivamogga',
    latitude: 13.9299,
    longitude: 75.5681,
    aliases: ['shivamogga', 'shimoga'],
    region: 'Malnad Karnataka'
  },
  'Davanagere': {
    state: 'Karnataka',
    canonicalName: 'Davanagere',
    latitude: 14.4644,
    longitude: 75.9218,
    aliases: ['davanagere', 'davangere'],
    region: 'Central Karnataka'
  },
  'Kodagu': {
    state: 'Karnataka',
    canonicalName: 'Kodagu',
    latitude: 12.4244,
    longitude: 75.7382,
    aliases: ['kodagu', 'coorg', 'mercara'],
    region: 'Malnad Karnataka'
  },
  'Dakshina Kannada': {
    state: 'Karnataka',
    canonicalName: 'Dakshina Kannada',
    latitude: 12.8438,
    longitude: 75.2479,
    aliases: ['dakshina kannada', 'south canara', 'mangalore district', 'mangaluru district'],
    region: 'Coastal Karnataka'
  },
  'Uttara Kannada': {
    state: 'Karnataka',
    canonicalName: 'Uttara Kannada',
    latitude: 14.7937,
    longitude: 74.6869,
    aliases: ['uttara kannada', 'north canara', 'karwar district'],
    region: 'Coastal Karnataka'
  },
  'Belagavi': {
    state: 'Karnataka',
    canonicalName: 'Belagavi',
    latitude: 15.8497,
    longitude: 74.4977,
    aliases: ['belagavi', 'belgaum'],
    region: 'North Interior Karnataka'
  },
  'Dharwad': {
    state: 'Karnataka',
    canonicalName: 'Dharwad',
    latitude: 15.4589,
    longitude: 75.0078,
    aliases: ['dharwad', 'dharwar'],
    region: 'North Interior Karnataka'
  },
  'Vijayapura': {
    state: 'Karnataka',
    canonicalName: 'Vijayapura',
    latitude: 16.8302,
    longitude: 75.7100,
    aliases: ['vijayapura', 'bijapur'],
    region: 'North Interior Karnataka'
  },
  'Bagalkot': {
    state: 'Karnataka',
    canonicalName: 'Bagalkot',
    latitude: 16.1853,
    longitude: 75.6961,
    aliases: ['bagalkot', 'bagalkote'],
    region: 'North Interior Karnataka'
  },
  'Kalaburagi': {
    state: 'Karnataka',
    canonicalName: 'Kalaburagi',
    latitude: 17.3297,
    longitude: 76.8343,
    aliases: ['kalaburagi', 'gulbarga'],
    region: 'North Interior Karnataka'
  },
  'Raichur': {
    state: 'Karnataka',
    canonicalName: 'Raichur',
    latitude: 16.2076,
    longitude: 77.3463,
    aliases: ['raichur', 'raichuru'],
    region: 'North Interior Karnataka'
  },
  'Yadgir': {
    state: 'Karnataka',
    canonicalName: 'Yadgir',
    latitude: 16.7700,
    longitude: 77.1300,
    aliases: ['yadgir', 'yadgiri'],
    region: 'North Interior Karnataka'
  },
  'Ballari': {
    state: 'Karnataka',
    canonicalName: 'Ballari',
    latitude: 15.1394,
    longitude: 76.9214,
    aliases: ['ballari', 'bellary'],
    region: 'North Interior Karnataka'
  },
  'Koppal': {
    state: 'Karnataka',
    canonicalName: 'Koppal',
    latitude: 15.3505,
    longitude: 76.1554,
    aliases: ['koppal', 'koppala'],
    region: 'North Interior Karnataka'
  },
  'Bidar': {
    state: 'Karnataka',
    canonicalName: 'Bidar',
    latitude: 17.9104,
    longitude: 77.5199,
    aliases: ['bidar'],
    region: 'North Interior Karnataka'
  },
  'Gadag': {
    state: 'Karnataka',
    canonicalName: 'Gadag',
    latitude: 15.4319,
    longitude: 75.6355,
    aliases: ['gadag', 'gadaga'],
    region: 'North Interior Karnataka'
  },
  'Chamarajanagar': {
    state: 'Karnataka',
    canonicalName: 'Chamarajanagar',
    latitude: 11.9261,
    longitude: 76.9437,
    aliases: ['chamarajanagar', 'chamarajanagara', 'chamrajnagar'],
    region: 'South Interior Karnataka'
  },
  'Vijayanagara': {
    state: 'Karnataka',
    canonicalName: 'Vijayanagara',
    latitude: 15.2689,
    longitude: 76.3909,
    aliases: ['vijayanagara', 'hospet', 'hosapete'],
    region: 'North Interior Karnataka'
  },
  'Haveri': {
    state: 'Karnataka',
    canonicalName: 'Haveri',
    latitude: 14.7954,
    longitude: 75.3992,
    aliases: ['haveri'],
    region: 'North Interior Karnataka'
  },
  'Chikamagaluru': {
    state: 'Karnataka',
    canonicalName: 'Chikamagaluru',
    latitude: 13.3161,
    longitude: 75.7720,
    aliases: ['chikamagaluru', 'chickmagalur', 'chikkamagaluru'],
    region: 'Malnad Karnataka'
  }
};

/**
 * Normalizes input district string to canonical district name and state.
 */
export const normalizeLocation = (districtInput, stateInput = 'Karnataka') => {
  if (!districtInput) {
    return {
      success: false,
      error: 'District input is required'
    };
  }

  const cleanInput = districtInput.toLowerCase().trim();

  // Search Karnataka Districts Database by key or aliases
  for (const [key, info] of Object.entries(KARNATAKA_DISTRICTS_DATABASE)) {
    if (key.toLowerCase() === cleanInput || info.aliases.includes(cleanInput)) {
      return {
        success: true,
        state: 'Karnataka',
        district: info.canonicalName,
        latitude: info.latitude,
        longitude: info.longitude,
        region: info.region,
        formattedName: `${info.canonicalName}, Karnataka`
      };
    }
  }

  // Fallback for non-Karnataka or custom locations
  const formattedDistrict = districtInput.charAt(0).toUpperCase() + districtInput.slice(1).trim();
  const formattedState = stateInput ? (stateInput.charAt(0).toUpperCase() + stateInput.slice(1).trim()) : 'Karnataka';

  return {
    success: true,
    state: formattedState,
    district: formattedDistrict,
    latitude: 13.0,
    longitude: 77.5,
    region: 'Agricultural District',
    formattedName: `${formattedDistrict}, ${formattedState}`
  };
};

export const getSupportedKarnatakaDistricts = () => {
  return Object.values(KARNATAKA_DISTRICTS_DATABASE).map(d => ({
    district: d.canonicalName,
    state: d.state,
    region: d.region
  }));
};
