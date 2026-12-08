/**
 * Location Normalization & Resolution Service
 * Strictly restricted to the 9 supported Karnataka agricultural districts:
 * Chikkaballapura, Udupi, Mangaluru (Dakshina Kannada), Kodagu,
 * Bengaluru Rural, Bengaluru Urban, Shivamogga, Mysuru, Mandya.
 */

export const KARNATAKA_DISTRICTS_DATABASE = {
  'Chikkaballapura': {
    state: 'Karnataka',
    canonicalName: 'Chikkaballapura',
    displayName: 'Chikkaballapura',
    latitude: 13.4355,
    longitude: 77.7315,
    aliases: ['chikkaballapura', 'chikkaballapur', 'chickaballapur', 'chikballapur', 'chikballapura'],
    region: 'South Interior Karnataka / Eastern Dry Zone'
  },
  'Udupi': {
    state: 'Karnataka',
    canonicalName: 'Udupi',
    displayName: 'Udupi',
    latitude: 13.3409,
    longitude: 74.7421,
    aliases: ['udupi', 'udipi', 'udupii'],
    region: 'Coastal Karnataka / Karavali'
  },
  'Dakshina Kannada': {
    state: 'Karnataka',
    canonicalName: 'Dakshina Kannada',
    displayName: 'Mangaluru (Dakshina Kannada)',
    latitude: 12.9141,
    longitude: 74.8560,
    aliases: [
      'dakshina kannada', 'mangalore', 'mangaluru', 'manglore',
      'mangaluru (dakshina kannada)', 'dakshina kannada (mangaluru)',
      'south canara', 'mangalore district', 'mangaluru district'
    ],
    region: 'Coastal Karnataka'
  },
  'Kodagu': {
    state: 'Karnataka',
    canonicalName: 'Kodagu',
    displayName: 'Kodagu',
    latitude: 12.4244,
    longitude: 75.7382,
    aliases: ['kodagu', 'coorg', 'mercara'],
    region: 'Malnad Karnataka'
  },
  'Bengaluru Rural': {
    state: 'Karnataka',
    canonicalName: 'Bengaluru Rural',
    displayName: 'Bengaluru Rural',
    latitude: 13.2257,
    longitude: 77.5750,
    aliases: ['bengaluru rural', 'bangalore rural', 'bengluru rural'],
    region: 'South Interior Karnataka'
  },
  'Bengaluru Urban': {
    state: 'Karnataka',
    canonicalName: 'Bengaluru Urban',
    displayName: 'Bengaluru Urban',
    latitude: 12.9716,
    longitude: 77.5946,
    aliases: ['bengaluru urban', 'bangalore urban', 'bengluru urban', 'bengaluru', 'bangalore', 'bengluru'],
    region: 'South Interior Karnataka'
  },
  'Shivamogga': {
    state: 'Karnataka',
    canonicalName: 'Shivamogga',
    displayName: 'Shivamogga',
    latitude: 13.9299,
    longitude: 75.5681,
    aliases: ['shivamogga', 'shimoga', 'shivmogga'],
    region: 'Malnad Karnataka'
  },
  'Mysuru': {
    state: 'Karnataka',
    canonicalName: 'Mysuru',
    displayName: 'Mysuru',
    latitude: 12.2958,
    longitude: 76.6394,
    aliases: ['mysuru', 'mysore'],
    region: 'South Interior Karnataka'
  },
  'Mandya': {
    state: 'Karnataka',
    canonicalName: 'Mandya',
    displayName: 'Mandya',
    latitude: 12.5218,
    longitude: 76.8951,
    aliases: ['mandya', 'manday'],
    region: 'South Interior Karnataka'
  }
};

export const RESTRICTED_DISTRICT_NAMES = Object.keys(KARNATAKA_DISTRICTS_DATABASE);

/**
 * Normalizes input district string strictly against the 9 supported Karnataka districts.
 */
export const normalizeLocation = (districtInput, stateInput = 'Karnataka') => {
  if (!districtInput) {
    return {
      success: false,
      error: 'District input is required'
    };
  }

  const cleanInput = districtInput.toLowerCase().trim();

  for (const [key, info] of Object.entries(KARNATAKA_DISTRICTS_DATABASE)) {
    if (key.toLowerCase() === cleanInput || info.aliases.includes(cleanInput)) {
      return {
        success: true,
        state: 'Karnataka',
        district: info.canonicalName,
        displayName: info.displayName,
        latitude: info.latitude,
        longitude: info.longitude,
        region: info.region,
        formattedName: `${info.displayName}, Karnataka`
      };
    }
  }

  return {
    success: false,
    error: `Region "${districtInput}" is not supported. Supported districts: Chikkaballapura, Udupi, Mangaluru (Dakshina Kannada), Kodagu, Bengaluru Rural, Bengaluru Urban, Shivamogga, Mysuru, and Mandya.`
  };
};

export const getSupportedKarnatakaDistricts = () => {
  return Object.values(KARNATAKA_DISTRICTS_DATABASE).map(d => ({
    district: d.canonicalName,
    displayName: d.displayName,
    state: d.state,
    region: d.region
  }));
};
