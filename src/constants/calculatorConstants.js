/**
 * ESG Hesaplayıcıları için Sabit Değerler
 * Türkiye standartlarına uygun değerler (TS 825, BEP-TR)
 */

// Birincil Enerji Faktörleri (PEF) - Türkiye
export const PEF_FACTORS = {
  electricity: { value: 2.36, label: 'Şebeke Elektriği', unit: 'kWh', type: 'non-renewable' },
  naturalGas: { value: 1.0, label: 'Doğalgaz', unit: 'm³', conversionToKwh: 10.64, type: 'direct' },
  fuelOil: { value: 1.07, label: 'Fuel Oil', unit: 'litre', conversionToKwh: 10.0, type: 'direct' },
  lpg: { value: 1.05, label: 'LPG', unit: 'kg', conversionToKwh: 12.87, type: 'direct' },
  coal: { value: 1.05, label: 'Kömür', unit: 'kg', conversionToKwh: 7.5, type: 'solid' },
  districtHeating: { value: 1.3, label: 'Bölgesel Isıtma', unit: 'kWh', type: 'district' },
  solar: { value: 0, label: 'Güneş Enerjisi', unit: 'kWh', type: 'renewable' },
  other: { value: 1.0, label: 'Diğer', unit: 'kWh', type: 'other' }
};

// İklim Bölgesi Gereksinimleri (TS 825)
export const CLIMATE_ZONES = {
  1: {
    name: 'Bölge 1 - Sıcak',
    cities: 'Antalya, Mersin, Adana, Hatay',
    hdd: 1500, // Isıtma Derece-Gün
    requirements: {
      roof: 0.40,    // U-değeri W/m²K
      wall: 0.60,
      floor: 0.60,
      window: 2.4
    }
  },
  2: {
    name: 'Bölge 2 - Ilıman',
    cities: 'İstanbul, İzmir, Bursa, Aydın',
    hdd: 2700,
    requirements: {
      roof: 0.30,
      wall: 0.50,
      floor: 0.50,
      window: 2.0
    }
  },
  3: {
    name: 'Bölge 3 - Soğuk',
    cities: 'Ankara, Konya, Eskişehir, Kayseri',
    hdd: 3500,
    requirements: {
      roof: 0.25,
      wall: 0.40,
      floor: 0.40,
      window: 1.8
    }
  },
  4: {
    name: 'Bölge 4 - Çok Soğuk',
    cities: 'Erzurum, Kars, Ağrı, Sivas',
    hdd: 4500,
    requirements: {
      roof: 0.20,
      wall: 0.30,
      floor: 0.30,
      window: 1.6
    }
  }
};

// Enerji Performans Sınıflandırması (kWh/m²/yıl)
export const ENERGY_PERFORMANCE_RANGES = {
  excellent: { min: 0, max: 50, label: 'Mükemmel', color: '#1B5E20', badge: 'A+' },
  veryGood: { min: 50, max: 100, label: 'Çok İyi', color: '#28a745', badge: 'A' },
  good: { min: 100, max: 150, label: 'İyi', color: '#8bc34a', badge: 'B' },
  medium: { min: 150, max: 250, label: 'Orta', color: '#ffc107', badge: 'C' },
  low: { min: 250, max: 400, label: 'Düşük', color: '#ff9800', badge: 'D' },
  veryLow: { min: 400, max: Infinity, label: 'Çok Düşük', color: '#dc3545', badge: 'E' }
};

// nZEB (Yaklaşık Sıfır Enerjili Bina) Eşikleri
export const NZEB_THRESHOLDS = {
  primaryEnergy: 75,  // kWh/m²/yıl
  renewableShare: 30  // % minimum yenilenebilir enerji oranı
};

// Pencere Tipleri ve Özellikleri
export const WINDOW_TYPES = {
  singleGlaze: {
    code: 'tek-cam',
    name: 'Tek Cam',
    uValueRange: { min: 5.0, max: 5.8 },
    shgc: 0.87,
    score: 0,
    status: 'obsolete',
    heatLoss: 2200, // W @ 20m², 20°C ΔT
    color: '#dc3545'
  },
  doubleGlaze: {
    code: 'cift-cam',
    name: 'Çift Cam',
    uValueRange: { min: 2.8, max: 3.0 },
    shgc: 0.76,
    score: 50,
    status: 'standard',
    heatLoss: 1160,
    color: '#ffc107'
  },
  insulated: {
    code: 'isicam',
    name: 'Isıcam (Argon)',
    uValueRange: { min: 1.6, max: 2.0 },
    shgc: 0.65,
    score: 75,
    status: 'good',
    heatLoss: 720,
    color: '#28a745'
  },
  lowE: {
    code: 'low-e',
    name: 'Low-E Kaplama',
    uValueRange: { min: 1.0, max: 1.4 },
    shgc: 0.45,
    score: 100,
    status: 'excellent',
    heatLoss: 480,
    color: '#1B5E20'
  },
  tripleLowE: {
    code: 'triple-low-e',
    name: 'Üçlü Low-E',
    uValueRange: { min: 0.5, max: 0.8 },
    shgc: 0.35,
    score: 100,
    status: 'premium',
    heatLoss: 280,
    color: '#1B5E20'
  }
};

// U-Değeri Performans Sınıflandırması
export const U_VALUE_PERFORMANCE = {
  excellent: { min: 0, max: 1.0, label: 'Mükemmel', color: '#1B5E20', badge: 'A++' },
  veryGood: { min: 1.0, max: 1.4, label: 'Çok İyi', color: '#28a745', badge: 'A+' },
  good: { min: 1.4, max: 2.0, label: 'İyi', color: '#8bc34a', badge: 'A' },
  medium: { min: 2.0, max: 2.8, label: 'Orta', color: '#ffc107', badge: 'B' },
  low: { min: 2.8, max: 4.0, label: 'Düşük', color: '#ff9800', badge: 'C' },
  veryLow: { min: 4.0, max: Infinity, label: 'Çok Düşük', color: '#dc3545', badge: 'D' }
};

// Yalıtım Malzemeleri
export const INSULATION_MATERIALS = {
  eps: { name: 'EPS (Strafor)', lambda: 0.038, fireClass: 'B1', cost: 'Düşük' },
  xps: { name: 'XPS', lambda: 0.032, fireClass: 'B1', cost: 'Orta' },
  rockwool: { name: 'Taş Yünü', lambda: 0.038, fireClass: 'A1', cost: 'Orta' },
  glasswool: { name: 'Cam Yünü', lambda: 0.036, fireClass: 'A1', cost: 'Düşük' },
  pur: { name: 'PUR/PIR', lambda: 0.025, fireClass: 'B2', cost: 'Yüksek' },
  cellulose: { name: 'Selüloz', lambda: 0.040, fireClass: 'B2', cost: 'Orta' }
};

// Çatı Yalıtım Durumları
export const INSULATION_STATUS = {
  none: {
    score: 0,
    label: 'Yok',
    color: '#dc3545',
    uValue: '1.5 - 3.0',
    heatLoss: '25-30%',
    description: 'Çatıda hiç ısı yalıtımı yok. Acil müdahale gerekli.'
  },
  partial: {
    score: 50,
    label: 'Kısmi',
    color: '#ffc107',
    uValue: '0.5 - 1.5',
    heatLoss: '15-20%',
    description: 'Yetersiz kalınlık veya hasarlı yalıtım. İyileştirme önerilir.'
  },
  full: {
    score: 100,
    label: 'Tam',
    color: '#28a745',
    uValue: '0.15 - 0.40',
    heatLoss: '5-10%',
    description: 'Standartlara uygun yeterli yalıtım mevcut.'
  }
};

// Aydınlatma Sistemleri
export const LIGHTING_TYPES = {
  led: {
    name: 'LED',
    efficiency: { min: 80, max: 150 }, // lm/W
    lifespan: { min: 25000, max: 100000 }, // saat
    score: 100,
    color: '#28a745',
    status: 'optimal'
  },
  fluorescent: {
    name: 'Floresan',
    efficiency: { min: 50, max: 100 },
    lifespan: { min: 10000, max: 20000 },
    score: 60,
    color: '#ffc107',
    status: 'transition'
  },
  incandescent: {
    name: 'Akkor/Halojen',
    efficiency: { min: 10, max: 18 },
    lifespan: { min: 750, max: 2000 },
    score: 0,
    color: '#dc3545',
    status: 'obsolete'
  },
  mixed: {
    name: 'Karışık',
    efficiency: { min: 30, max: 80 },
    lifespan: { min: 5000, max: 50000 },
    score: 40,
    color: '#ff9800',
    status: 'assessment'
  }
};

// PV Sistem Bölgesel Verim Değerleri (kWh/kWp/yıl)
export const PV_REGIONAL_YIELDS = {
  southeast: { name: 'Güneydoğu Anadolu', yield: { min: 1600, max: 1750 }, color: '#1B5E20' },
  mediterranean: { name: 'Akdeniz', yield: { min: 1550, max: 1700 }, color: '#28a745' },
  central: { name: 'İç Anadolu / Ege', yield: { min: 1450, max: 1600 }, color: '#8bc34a' },
  marmara: { name: 'Marmara', yield: { min: 1300, max: 1450 }, color: '#ffc107' },
  blacksea: { name: 'Karadeniz', yield: { min: 1100, max: 1300 }, color: '#ff9800' },
  eastern: { name: 'Doğu Anadolu', yield: { min: 1400, max: 1550 }, color: '#8bc34a' }
};

// CO2 Emisyon Faktörü (Türkiye şebeke ortalaması)
export const CO2_EMISSION_FACTOR = 0.47; // kg CO2/kWh

// Yardımcı fonksiyonlar
export const getPerformanceLevel = (value, type = 'energy') => {
  const ranges = type === 'uValue' ? U_VALUE_PERFORMANCE : ENERGY_PERFORMANCE_RANGES;
  for (const [key, range] of Object.entries(ranges)) {
    if (value >= range.min && value < range.max) {
      return { key, ...range };
    }
  }
  return { key: 'unknown', label: 'Bilinmiyor', color: '#6c757d', badge: '?' };
};

export const checkClimateCompliance = (uValue, element, zone) => {
  const requirement = CLIMATE_ZONES[zone]?.requirements?.[element];
  if (!requirement) return null;
  return {
    compliant: uValue <= requirement,
    requirement,
    actual: uValue,
    difference: ((uValue - requirement) / requirement * 100).toFixed(1)
  };
};

export const calculatePrimaryEnergy = (energySources, area) => {
  let totalPrimary = 0;
  let totalFinal = 0;

  Object.entries(energySources).forEach(([source, value]) => {
    if (value && PEF_FACTORS[source]) {
      const factor = PEF_FACTORS[source];
      let kwhValue = value;

      // Birim dönüşümü
      if (factor.conversionToKwh) {
        kwhValue = value * factor.conversionToKwh;
      }

      totalFinal += kwhValue;
      totalPrimary += kwhValue * factor.value;
    }
  });

  return {
    totalPrimary,
    totalFinal,
    intensity: area > 0 ? totalPrimary / area : 0,
    nzebCompliant: area > 0 && (totalPrimary / area) <= NZEB_THRESHOLDS.primaryEnergy
  };
};
