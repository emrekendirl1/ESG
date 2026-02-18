/**
 * ESG Parametre Şablonları
 * Kategori bazlı özelleştirilmiş arayüzler ve hesaplayıcılar
 */

// Çevresel (Environmental) Şablonlar
import EnergyEfficiencyTemplate from './EnergyEfficiencyTemplate';
import RenewableEnergyTemplate from './RenewableEnergyTemplate';
import EmissionsTemplate from './EmissionsTemplate';
import WaterManagementTemplate from './WaterManagementTemplate';
import CertificateTemplate from './CertificateTemplate';
import ClimateRiskTemplate from './ClimateRiskTemplate';

// Sosyal (Social) Şablonlar
import SafetyTemplate from './SafetyTemplate';

// Yönetişim (Governance) Şablonlar
import GovernanceComplianceTemplate from './GovernanceComplianceTemplate';

// Hesaplayıcılar
import {
  getCalculatorForParameter,
  getCalculatorComponent,
  calculatorList as importedCalculatorList
} from '../Calculators';

// Export all templates
export {
  EnergyEfficiencyTemplate,
  RenewableEnergyTemplate,
  EmissionsTemplate,
  WaterManagementTemplate,
  CertificateTemplate,
  ClimateRiskTemplate,
  SafetyTemplate,
  GovernanceComplianceTemplate
};

/**
 * Parametre koduna göre uygun şablonu seç
 * @param {string} code - Parametre kodu (örn: ENV-E05, SOC-HS01, GOV-D01)
 * @returns {React.Component|null} Uygun şablon komponenti
 */
export const getTemplateForParameter = (code) => {
  if (!code) return null;

  // Çevresel - Enerji Performansı (ENV-E03 - ENV-E13)
  if (code.match(/^ENV-E(0[3-9]|1[0-3])$/)) {
    return EnergyEfficiencyTemplate;
  }

  // Çevresel - Yenilenebilir Enerji (ENV-R01 - ENV-R06)
  if (code.match(/^ENV-R0[1-6]$/)) {
    return RenewableEnergyTemplate;
  }

  // Çevresel - Karbon Emisyonları (ENV-C01 - ENV-C05)
  if (code.match(/^ENV-C0[1-5]$/)) {
    return EmissionsTemplate;
  }

  // Çevresel - Su Yönetimi (ENV-W01 - ENV-W06)
  if (code.match(/^ENV-W0[1-6]$/)) {
    return WaterManagementTemplate;
  }

  // Çevresel - Yeşil Bina Sertifikaları (ENV-S01 - ENV-S06)
  if (code.match(/^ENV-S0[1-6]$/)) {
    return CertificateTemplate;
  }

  // Çevresel - Fiziksel İklim Riskleri (ENV-P01 - ENV-P09)
  if (code.match(/^ENV-P0[1-9]$/)) {
    return ClimateRiskTemplate;
  }

  // Sosyal - Sağlık & Güvenlik parametreleri
  if (code.match(/^SOC-(HS|SA|AC|CF)/)) {
    return SafetyTemplate;
  }

  // Yönetişim parametreleri
  if (code.match(/^GOV-/)) {
    return GovernanceComplianceTemplate;
  }

  // Varsayılan olarak null döndür (standart form kullanılacak)
  return null;
};

/**
 * Tüm şablonların listesi
 */
export const templateList = [
  {
    id: 'energy-efficiency',
    name: 'Enerji Verimliliği',
    component: EnergyEfficiencyTemplate,
    codes: ['ENV-E03', 'ENV-E04', 'ENV-E05', 'ENV-E06', 'ENV-E07', 'ENV-E08', 'ENV-E09', 'ENV-E10', 'ENV-E11', 'ENV-E12', 'ENV-E13'],
    description: 'Birincil enerji, ısıtma, soğutma, yalıtım ve aydınlatma sistemleri'
  },
  {
    id: 'renewable-energy',
    name: 'Yenilenebilir Enerji',
    component: RenewableEnergyTemplate,
    codes: ['ENV-R01', 'ENV-R02', 'ENV-R03', 'ENV-R04', 'ENV-R05', 'ENV-R06'],
    description: 'Güneş paneli, ısı pompası, yenilenebilir enerji oranı'
  },
  {
    id: 'emissions',
    name: 'Karbon Emisyonları',
    component: EmissionsTemplate,
    codes: ['ENV-C01', 'ENV-C02', 'ENV-C03', 'ENV-C04', 'ENV-C05'],
    description: 'CO2 emisyonları, Kapsam 1/2, karbon nötrlük hedefleri'
  },
  {
    id: 'water-management',
    name: 'Su Yönetimi',
    component: WaterManagementTemplate,
    codes: ['ENV-W01', 'ENV-W02', 'ENV-W03', 'ENV-W04', 'ENV-W05', 'ENV-W06'],
    description: 'Su tüketimi, tasarruf, geri dönüşüm sistemleri'
  },
  {
    id: 'certificates',
    name: 'Yeşil Bina Sertifikaları',
    component: CertificateTemplate,
    codes: ['ENV-S01', 'ENV-S02', 'ENV-S03', 'ENV-S04', 'ENV-S05', 'ENV-S06'],
    description: 'LEED, BREEAM, ÇEDBİK, EDGE, WELL sertifikaları'
  },
  {
    id: 'climate-risk',
    name: 'İklim Riskleri',
    component: ClimateRiskTemplate,
    codes: ['ENV-P01', 'ENV-P02', 'ENV-P03', 'ENV-P04', 'ENV-P05', 'ENV-P06', 'ENV-P07', 'ENV-P08', 'ENV-P09'],
    description: 'Sel, yangın, deprem, kuraklık riskleri'
  },
  {
    id: 'safety',
    name: 'Sağlık & Güvenlik',
    component: SafetyTemplate,
    codes: ['SOC-HS*', 'SOC-SA*', 'SOC-AC*', 'SOC-CF*'],
    description: 'Yangın, acil durum, iş güvenliği, hava kalitesi'
  },
  {
    id: 'governance',
    name: 'Yönetişim & Uyum',
    component: GovernanceComplianceTemplate,
    codes: ['GOV-*'],
    description: 'Mülkiyet, sigorta, çevre uyumu, belge yönetimi'
  }
];

/**
 * Hesaplayıcı kategorileri
 * Parametre bazlı detaylı hesaplama araçları
 */
export const calculatorCategories = [
  {
    id: 'energy-calculators',
    name: 'Enerji Verimliliği Hesaplayıcıları',
    icon: '⚡',
    color: '#3b82f6',
    calculators: [
      { code: 'ENV-E01', type: 'ekb', name: 'EKB Sınıfı Hesaplayıcı', description: 'Enerji Kimlik Belgesi sınıfı ve EU Taxonomy uyumluluk kontrolü' },
      { code: 'ENV-E02', type: 'energyConsumption', name: 'Enerji Tüketim Hesaplayıcı', description: 'Enerji kaynağı bazlı tüketim analizi ve karbon ayak izi' },
      { code: 'ENV-E03', type: 'primaryEnergy', name: 'Birincil Enerji Hesaplayıcı', description: 'Birincil enerji faktörleri ile nZEB uyumluluk kontrolü' },
      { code: 'ENV-E04', type: 'heatingSystem', name: 'Isıtma Sistemi Hesaplayıcı', description: 'Isıtma sistemi COP analizi ve dekarbonizasyon yol haritası' },
      { code: 'ENV-E06', type: 'coolingSystem', name: 'Soğutma Sistemi Hesaplayıcı', description: 'Soğutma sistemi EER/SEER analizi ve verimlilik sınıfı' },
      { code: 'ENV-E08', type: 'facadeInsulation', name: 'Cephe Yalıtım Hesaplayıcı', description: 'Dış cephe U-değeri hesaplayıcı ve TS 825 uyumluluk' },
      { code: 'ENV-E09', type: 'floorInsulation', name: 'Zemin Yalıtım Hesaplayıcı', description: 'Zemin U-değeri hesaplayıcı ve TS 825 uyumluluk' },
      { code: 'ENV-E10', type: 'roofInsulation', name: 'Çatı Yalıtım Hesaplayıcı', description: 'Çatı yalıtım durumu ve U-değeri hesaplayıcı' },
      { code: 'ENV-E11', type: 'windowType', name: 'Pencere Tipi Değerlendirme', description: 'Pencere tipi karşılaştırma ve yükseltme tasarruf analizi' },
      { code: 'ENV-E12', type: 'windowUValue', name: 'Pencere U-Değeri Hesaplayıcı', description: 'Pencere ısı geçirgenlik ve iklim bölgesi uyumluluk' },
      { code: 'ENV-E13', type: 'lightingSystem', name: 'Aydınlatma Sistemi Hesaplayıcı', description: 'Aydınlatma değerlendirme ve LED dönüşüm ROI' }
    ]
  },
  {
    id: 'renewable-calculators',
    name: 'Yenilenebilir Enerji Hesaplayıcıları',
    icon: '☀️',
    color: '#10b981',
    calculators: [
      { code: 'ENV-R01', type: 'pvSystem', name: 'PV Sistem Fizibilite', description: 'Güneş paneli fizibilite ve yatırım geri dönüş analizi' },
      { code: 'ENV-R02', type: 'pvCapacity', name: 'PV Kurulu Güç Hesaplayıcı', description: 'PV sistem kapasite ve çatı alanı bazlı fizibilite' },
      { code: 'ENV-R03', type: 'pvProduction', name: 'PV Üretim Performansı', description: 'Yıllık PV üretim analizi ve bölgesel verim karşılaştırma' },
      { code: 'ENV-R04', type: 'solarThermal', name: 'Güneş Termal Hesaplayıcı', description: 'Güneş enerjili sıcak su sistemi ve tasarruf analizi' },
      { code: 'ENV-R05', type: 'heatPump', name: 'Isı Pompası Performansı', description: 'Isı pompası COP analizi ve enerji tasarrufu' },
      { code: 'ENV-R06', type: 'renewableRatio', name: 'Yenilenebilir Oran Hesaplayıcı', description: 'Toplam tüketimdeki yenilenebilir enerji oranı ve nZEB kontrolü' }
    ]
  },
  {
    id: 'carbon-calculators',
    name: 'Karbon Emisyon Hesaplayıcıları',
    icon: '🌍',
    color: '#f59e0b',
    calculators: [
      { code: 'ENV-C01', type: 'co2Emissions', name: 'CO₂ Emisyon Hesaplayıcı', description: 'Karbon emisyon hesaplayıcı ve CRREM pathway karşılaştırma' },
      { code: 'ENV-C02', type: 'scope1Emissions', name: 'Kapsam 1 Emisyon', description: 'Doğrudan emisyon hesaplayıcı, yakıt ve soğutucu gaz kaynaklı' },
      { code: 'ENV-C03', type: 'scope2Emissions', name: 'Kapsam 2 Emisyon', description: 'Dolaylı emisyon hesaplayıcı, Location/Market-based yöntemler' },
      { code: 'ENV-C04', type: 'carbonNeutrality', name: 'Karbon Nötrlük Hedefi', description: 'Net sıfır karbon hedefi takibi ve azaltım ilerleme analizi' }
    ]
  },
  {
    id: 'climate-calculators',
    name: 'Fiziksel İklim Riski Hesaplayıcıları',
    icon: '🌊',
    color: '#ef4444',
    calculators: [
      { code: 'ENV-P01', type: 'floodRisk', name: 'Sel/Taşkın Risk Hesaplayıcı', description: 'Kapsamlı sel riski, AFAD bölge analizi, sigorta ve önlem tavsiyeleri' }
    ]
  }
];

/**
 * Tüm hesaplayıcıların düz listesi
 */
export const calculatorList = importedCalculatorList;

/**
 * Hesaplayıcı fonksiyonlarını re-export et
 */
export { getCalculatorForParameter, getCalculatorComponent };
