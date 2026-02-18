/**
 * ESG Hesaplayıcıları
 * Parametre bazlı özelleştirilmiş hesaplayıcı komponentleri
 */

// Wrapper ve ortak komponentler
export { default as CalculatorWrapper } from './CalculatorWrapper';
export {
  CalculatorSection,
  CalculatorInput,
  CalculatorSelect,
  ResultCard,
  InfoBox
} from './CalculatorWrapper';

// Shared komponentler
export { default as GaugeChart } from './shared/GaugeChart';
export { default as PerformanceBadge } from './shared/PerformanceBadge';
export {
  ComparativeBadge,
  PerformanceCard,
  NZEBBadge
} from './shared/PerformanceBadge';

// Hesaplayıcılar - Enerji Verimliliği
export { default as EKBCalculator } from './EKBCalculator';
export { default as EnergyConsumptionCalculator } from './EnergyConsumptionCalculator';
export { default as PrimaryEnergyCalculator } from './PrimaryEnergyCalculator';
export { default as HeatingSystemCalculator } from './HeatingSystemCalculator';
export { default as CoolingSystemCalculator } from './CoolingSystemCalculator';
export { default as FacadeInsulationCalculator } from './FacadeInsulationCalculator';
export { default as FloorInsulationCalculator } from './FloorInsulationCalculator';
export { default as RoofInsulationCalculator } from './RoofInsulationCalculator';
export { default as WindowTypeCalculator } from './WindowTypeCalculator';
export { default as WindowUValueCalculator } from './WindowUValueCalculator';
export { default as LightingSystemCalculator } from './LightingSystemCalculator';
export { default as PVSystemCalculator } from './PVSystemCalculator';
export { default as CO2EmissionsCalculator } from './CO2EmissionsCalculator';

// Yenilenebilir Enerji Hesaplayıcıları
export { default as PVCapacityCalculator } from './PVCapacityCalculator';
export { default as PVProductionCalculator } from './PVProductionCalculator';
export { default as SolarThermalCalculator } from './SolarThermalCalculator';
export { default as HeatPumpCalculator } from './HeatPumpCalculator';
export { default as RenewableRatioCalculator } from './RenewableRatioCalculator';

// Karbon Emisyon Hesaplayıcıları
export { default as Scope1EmissionsCalculator } from './Scope1EmissionsCalculator';
export { default as Scope2EmissionsCalculator } from './Scope2EmissionsCalculator';
export { default as CarbonNeutralityCalculator } from './CarbonNeutralityCalculator';

// Fiziksel İklim Riski Hesaplayıcıları
export { default as FloodRiskCalculator } from './FloodRiskCalculator';

/**
 * Parametre koduna göre uygun hesaplayıcıyı getir
 * @param {string} code - Parametre kodu (örn: ENV-E12)
 * @returns {Object|null} Hesaplayıcı bilgisi
 */
export const getCalculatorForParameter = (code) => {
  const calculatorMap = {
    // EKB Sınıfı
    'ENV-E01': {
      component: 'EKBCalculator',
      type: 'ekb',
      title: 'EKB Sınıfı Hesaplayıcı'
    },
    // Enerji Tüketimi
    'ENV-E02': {
      component: 'EnergyConsumptionCalculator',
      type: 'energyConsumption',
      title: 'Enerji Tüketim Hesaplayıcı'
    },
    // Birincil Enerji
    'ENV-E03': {
      component: 'PrimaryEnergyCalculator',
      type: 'primaryEnergy',
      title: 'Birincil Enerji Hesaplayıcı'
    },
    // Isıtma Sistemi
    'ENV-E04': {
      component: 'HeatingSystemCalculator',
      type: 'heatingSystem',
      title: 'Isıtma Sistemi Hesaplayıcı'
    },
    // Soğutma Sistemi
    'ENV-E06': {
      component: 'CoolingSystemCalculator',
      type: 'coolingSystem',
      title: 'Soğutma Sistemi Hesaplayıcı'
    },
    // Cephe Yalıtımı
    'ENV-E08': {
      component: 'FacadeInsulationCalculator',
      type: 'facadeInsulation',
      title: 'Cephe Yalıtım Hesaplayıcı'
    },
    // Zemin Yalıtımı
    'ENV-E09': {
      component: 'FloorInsulationCalculator',
      type: 'floorInsulation',
      title: 'Zemin Yalıtım Hesaplayıcı'
    },
    // Çatı Yalıtımı
    'ENV-E10': {
      component: 'RoofInsulationCalculator',
      type: 'roofInsulation',
      title: 'Çatı Yalıtım Hesaplayıcı'
    },
    // Pencere Tipi
    'ENV-E11': {
      component: 'WindowTypeCalculator',
      type: 'windowType',
      title: 'Pencere Tipi Değerlendirme'
    },
    // Pencere U-Değeri
    'ENV-E12': {
      component: 'WindowUValueCalculator',
      type: 'windowUValue',
      title: 'Pencere U-Değeri Hesaplayıcı'
    },
    // Aydınlatma Sistemi
    'ENV-E13': {
      component: 'LightingSystemCalculator',
      type: 'lightingSystem',
      title: 'Aydınlatma Sistemi Hesaplayıcı'
    },
    // PV Sistemi
    'ENV-R01': {
      component: 'PVSystemCalculator',
      type: 'pvSystem',
      title: 'PV Sistem Fizibilite Hesaplayıcı'
    },
    // CO₂ Emisyonları
    'ENV-C01': {
      component: 'CO2EmissionsCalculator',
      type: 'co2Emissions',
      title: 'CO₂ Emisyon Hesaplayıcı'
    },
    // PV Kurulu Güç
    'ENV-R02': {
      component: 'PVCapacityCalculator',
      type: 'pvCapacity',
      title: 'PV Kurulu Güç Hesaplayıcı'
    },
    // Yıllık PV Üretimi
    'ENV-R03': {
      component: 'PVProductionCalculator',
      type: 'pvProduction',
      title: 'PV Üretim Performans Hesaplayıcı'
    },
    // Güneş Termal
    'ENV-R04': {
      component: 'SolarThermalCalculator',
      type: 'solarThermal',
      title: 'Güneş Termal Sistem Hesaplayıcı'
    },
    // Isı Pompası
    'ENV-R05': {
      component: 'HeatPumpCalculator',
      type: 'heatPump',
      title: 'Isı Pompası Performans Hesaplayıcı'
    },
    // Yenilenebilir Oran
    'ENV-R06': {
      component: 'RenewableRatioCalculator',
      type: 'renewableRatio',
      title: 'Yenilenebilir Enerji Oranı Hesaplayıcı'
    },
    // Kapsam 1 Emisyonları
    'ENV-C02': {
      component: 'Scope1EmissionsCalculator',
      type: 'scope1Emissions',
      title: 'Kapsam 1 Emisyon Hesaplayıcı'
    },
    // Kapsam 2 Emisyonları
    'ENV-C03': {
      component: 'Scope2EmissionsCalculator',
      type: 'scope2Emissions',
      title: 'Kapsam 2 Emisyon Hesaplayıcı'
    },
    // Karbon Nötrlük
    'ENV-C04': {
      component: 'CarbonNeutralityCalculator',
      type: 'carbonNeutrality',
      title: 'Karbon Nötrlük Hedefi Hesaplayıcı'
    },
    // Fiziksel İklim Riskleri
    'ENV-P01': {
      component: 'FloodRiskCalculator',
      type: 'floodRisk',
      title: 'Sel/Taşkın Risk Hesaplayıcı'
    }
  };

  return calculatorMap[code] || null;
};

/**
 * Hesaplayıcı tipine göre komponenti getir
 * @param {string} type - Hesaplayıcı tipi
 * @returns {React.Component|null}
 */
export const getCalculatorComponent = (type) => {
  const components = {
    // Enerji Verimliliği
    ekb: require('./EKBCalculator').default,
    energyConsumption: require('./EnergyConsumptionCalculator').default,
    primaryEnergy: require('./PrimaryEnergyCalculator').default,
    heatingSystem: require('./HeatingSystemCalculator').default,
    coolingSystem: require('./CoolingSystemCalculator').default,
    facadeInsulation: require('./FacadeInsulationCalculator').default,
    floorInsulation: require('./FloorInsulationCalculator').default,
    roofInsulation: require('./RoofInsulationCalculator').default,
    windowType: require('./WindowTypeCalculator').default,
    windowUValue: require('./WindowUValueCalculator').default,
    lightingSystem: require('./LightingSystemCalculator').default,
    pvSystem: require('./PVSystemCalculator').default,
    co2Emissions: require('./CO2EmissionsCalculator').default,
    // Yenilenebilir Enerji
    pvCapacity: require('./PVCapacityCalculator').default,
    pvProduction: require('./PVProductionCalculator').default,
    solarThermal: require('./SolarThermalCalculator').default,
    heatPump: require('./HeatPumpCalculator').default,
    renewableRatio: require('./RenewableRatioCalculator').default,
    // Karbon Emisyonlar
    scope1Emissions: require('./Scope1EmissionsCalculator').default,
    scope2Emissions: require('./Scope2EmissionsCalculator').default,
    carbonNeutrality: require('./CarbonNeutralityCalculator').default,
    // Fiziksel İklim Riskleri
    floodRisk: require('./FloodRiskCalculator').default
  };

  return components[type] || null;
};

/**
 * Tüm hesaplayıcıların listesi
 */
export const calculatorList = [
  // Enerji Verimliliği Hesaplayıcıları
  {
    id: 'ekb',
    code: 'ENV-E01',
    name: 'EKB Sınıfı',
    description: 'Enerji Kimlik Belgesi sınıfı hesaplayıcı ve EU Taxonomy uyumluluk kontrolü'
  },
  {
    id: 'energyConsumption',
    code: 'ENV-E02',
    name: 'Enerji Tüketimi',
    description: 'Enerji kaynağı bazlı tüketim analizi, karbon ayak izi ve yenilenebilir oran hesaplama'
  },
  {
    id: 'primaryEnergy',
    code: 'ENV-E03',
    name: 'Birincil Enerji',
    description: 'Birincil enerji faktörleri ile toplam enerji hesabı ve nZEB uyumluluk kontrolü'
  },
  {
    id: 'heatingSystem',
    code: 'ENV-E04',
    name: 'Isıtma Sistemi',
    description: 'Isıtma sistemi karşılaştırma, COP analizi ve dekarbonizasyon yol haritası'
  },
  {
    id: 'coolingSystem',
    code: 'ENV-E06',
    name: 'Soğutma Sistemi',
    description: 'Soğutma sistemi EER/SEER analizi, verimlilik sınıfı ve yükseltme senaryoları'
  },
  {
    id: 'facadeInsulation',
    code: 'ENV-E08',
    name: 'Cephe Yalıtımı',
    description: 'Dış cephe U-değeri hesaplayıcı, TS 825 uyumluluk ve yalıtım malzeme karşılaştırma'
  },
  {
    id: 'floorInsulation',
    code: 'ENV-E09',
    name: 'Zemin Yalıtımı',
    description: 'Zemin U-değeri hesaplayıcı, TS 825 uyumluluk ve zemin tipi bazlı analiz'
  },
  {
    id: 'roofInsulation',
    code: 'ENV-E10',
    name: 'Çatı Yalıtımı',
    description: 'Çatı yalıtım durumu değerlendirme ve U-değeri hesaplayıcı'
  },
  {
    id: 'windowType',
    code: 'ENV-E11',
    name: 'Pencere Tipi',
    description: 'Pencere tipi karşılaştırma ve yükseltme tasarruf analizi'
  },
  {
    id: 'windowUValue',
    code: 'ENV-E12',
    name: 'Pencere U-Değeri',
    description: 'Pencere ısı geçirgenlik katsayısı hesaplayıcı ve iklim bölgesi uyumluluk kontrolü'
  },
  {
    id: 'lightingSystem',
    code: 'ENV-E13',
    name: 'Aydınlatma Sistemi',
    description: 'Aydınlatma sistemi değerlendirme ve LED dönüşüm ROI hesaplayıcı'
  },
  {
    id: 'pvSystem',
    code: 'ENV-R01',
    name: 'PV Sistemi',
    description: 'Güneş paneli fizibilite hesaplayıcı ve yatırım geri dönüş analizi'
  },
  {
    id: 'co2Emissions',
    code: 'ENV-C01',
    name: 'CO₂ Emisyonları',
    description: 'Karbon emisyon hesaplayıcı, Kapsam 1/2 analizi ve CRREM pathway karşılaştırma'
  },
  // Yenilenebilir Enerji Hesaplayıcıları
  {
    id: 'pvCapacity',
    code: 'ENV-R02',
    name: 'PV Kurulu Güç',
    description: 'PV sistem kapasite hesaplayıcı, çatı alanı bazlı kurulum fizibilitesi'
  },
  {
    id: 'pvProduction',
    code: 'ENV-R03',
    name: 'PV Üretim Performansı',
    description: 'Yıllık PV üretim analizi, performans oranı ve bölgesel verim karşılaştırma'
  },
  {
    id: 'solarThermal',
    code: 'ENV-R04',
    name: 'Güneş Termal',
    description: 'Güneş enerjili sıcak su sistemi hesaplayıcı ve tasarruf analizi'
  },
  {
    id: 'heatPump',
    code: 'ENV-R05',
    name: 'Isı Pompası',
    description: 'Isı pompası performans hesaplayıcı, COP analizi ve enerji tasarrufu'
  },
  {
    id: 'renewableRatio',
    code: 'ENV-R06',
    name: 'Yenilenebilir Oran',
    description: 'Toplam tüketimdeki yenilenebilir enerji oranı ve nZEB uyumluluk kontrolü'
  },
  // Karbon Emisyon Hesaplayıcıları
  {
    id: 'scope1Emissions',
    code: 'ENV-C02',
    name: 'Kapsam 1 Emisyonları',
    description: 'Doğrudan emisyon hesaplayıcı, yakıt ve soğutucu gaz kaynaklı GHG analizi'
  },
  {
    id: 'scope2Emissions',
    code: 'ENV-C03',
    name: 'Kapsam 2 Emisyonları',
    description: 'Dolaylı emisyon hesaplayıcı, Location/Market-based yöntemler'
  },
  {
    id: 'carbonNeutrality',
    code: 'ENV-C04',
    name: 'Karbon Nötrlük',
    description: 'Net sıfır karbon hedefi takibi ve azaltım ilerleme analizi'
  },
  // Fiziksel İklim Riski Hesaplayıcıları
  {
    id: 'floodRisk',
    code: 'ENV-P01',
    name: 'Sel/Taşkın Riski',
    description: 'Kapsamlı sel riski değerlendirme, AFAD bölge analizi, sigorta ve önlem tavsiyeleri'
  }
];
