import React, { useState, useEffect, useCallback } from 'react';
import CalculatorWrapper, {
  CalculatorSection,
  CalculatorInput,
  CalculatorSelect,
  ResultCard,
  InfoBox,
  validateCalculatorInputs
} from './CalculatorWrapper';
import { useToast } from '../../hooks/useToast';
import {
  PV_REGIONAL_YIELDS,
  CO2_EMISSION_FACTOR
} from '../../constants/calculatorConstants';

/**
 * PV Sistemi Hesaplayıcı - Gelişmiş Versiyon
 * ENV-R01 parametresi için
 *
 * Özellikler:
 * - PV sistem durumu değerlendirmesi
 * - Detaylı sistem bilgisi girişi
 * - Fizibilite hesaplayıcı
 * - Ekonomik analiz
 * - Türkiye pazar bilgisi
 */

// Panel tipleri - HTML3 prototipinden
const PANEL_TYPES = {
  mono: {
    name: 'Monokristal (Mono-Si)',
    efficiency: [18, 22],
    lifespan: '25-30 yıl',
    wpPerM2: 200,
    description: 'En yaygın, yüksek verimlilik, koyu/siyah renk'
  },
  poly: {
    name: 'Polikristal (Poly-Si)',
    efficiency: [15, 18],
    lifespan: '25 yıl',
    wpPerM2: 170,
    description: 'Daha ekonomik, mavi renk'
  },
  thin: {
    name: 'İnce Film',
    efficiency: [10, 13],
    lifespan: '20-25 yıl',
    wpPerM2: 120,
    description: 'Esnek, hafif, düşük verimlilik'
  },
  bifacial: {
    name: 'Çift Taraflı (Bifacial)',
    efficiency: [20, 25],
    lifespan: '25-30 yıl',
    wpPerM2: 220,
    description: 'İki taraf da üretir, arkadan %5-25 ekstra'
  },
  perc: {
    name: 'PERC / TOPCon',
    efficiency: [20, 24],
    lifespan: '25-30 yıl',
    wpPerM2: 210,
    description: 'Gelişmiş monokristal, güncel standart'
  },
  hjt: {
    name: 'HJT (Heterojunction)',
    efficiency: [22, 26],
    lifespan: '30 yıl',
    wpPerM2: 230,
    description: 'Premium, en yüksek verimlilik, iyi sıcaklık performansı'
  }
};

// Montaj tipleri
const MOUNTING_TYPES = {
  rooftop: { name: 'Çatı Üstü', icon: '🏠', description: 'En yaygın uygulama' },
  bipv: { name: 'Bina Entegre (BIPV)', icon: '🏢', description: 'Cephe ve çatı entegrasyonu' },
  carport: { name: 'Otopark/Gölgelik', icon: '🚗', description: 'Araç park alanları' },
  ground: { name: 'Arazi Tipi', icon: '🌍', description: 'Büyük ölçekli santraller' }
};

// Bağlantı tipleri
const CONNECTION_TYPES = {
  'on-grid': { name: 'Şebekeye Bağlı', description: 'Grid bağlantılı' },
  'off-grid': { name: 'Şebekeden Bağımsız', description: 'Akülü bağımsız sistem' },
  'hybrid': { name: 'Hibrit', description: 'Şebeke + Akü kombinasyonu' }
};

// Türkiye bölgesel veriler - şehir örnekleriyle
const REGIONAL_DATA = {
  guneydogu: {
    name: 'Güneydoğu Anadolu',
    yield: { min: 1600, max: 1750 },
    cities: ['Şanlıurfa', 'Gaziantep', 'Mardin'],
    color: '#ef4444'
  },
  akdeniz: {
    name: 'Akdeniz',
    yield: { min: 1550, max: 1700 },
    cities: ['Antalya', 'Mersin', 'Adana'],
    color: '#f97316'
  },
  icanadolu: {
    name: 'İç Anadolu',
    yield: { min: 1450, max: 1600 },
    cities: ['Konya', 'Ankara', 'Kayseri'],
    color: '#fbbf24'
  },
  ege: {
    name: 'Ege',
    yield: { min: 1450, max: 1600 },
    cities: ['İzmir', 'Aydın', 'Denizli'],
    color: '#22c55e'
  },
  marmara: {
    name: 'Marmara',
    yield: { min: 1300, max: 1450 },
    cities: ['İstanbul', 'Bursa', 'Kocaeli'],
    color: '#3b82f6'
  },
  karadeniz: {
    name: 'Karadeniz',
    yield: { min: 1100, max: 1300 },
    cities: ['Samsun', 'Trabzon', 'Zonguldak'],
    color: '#6366f1'
  },
  doguanadolu: {
    name: 'Doğu Anadolu',
    yield: { min: 1400, max: 1550 },
    cities: ['Erzurum', 'Van', 'Malatya'],
    color: '#8b5cf6'
  }
};

// Sistem maliyetleri (2026 tahminleri)
const SYSTEM_COSTS = [
  { capacity: 'Konut (<10 kWp)', cost: '800 - 1,100', unit: 'USD/kWp', application: 'Çatı, anahtar teslim' },
  { capacity: 'Ticari (10-100 kWp)', cost: '650 - 900', unit: 'USD/kWp', application: 'Ölçek ekonomisi başlangıcı' },
  { capacity: 'Endüstriyel (100-1000 kWp)', cost: '550 - 750', unit: 'USD/kWp', application: 'Büyük çatı sistemleri' },
  { capacity: 'Arazi Tipi (>1 MWp)', cost: '450 - 650', unit: 'USD/kWp', application: 'En düşük birim maliyet' }
];

// PV sisteminin faydaları
const PV_BENEFITS = [
  { icon: '♻️', title: 'Yenilenebilir Enerji', description: 'Sıfır emisyonlu elektrik üretimi' },
  { icon: '💰', title: 'Maliyet Tasarrufu', description: 'Düşen elektrik faturaları' },
  { icon: '🌍', title: 'Karbon Azaltımı', description: '~0.47 kg CO₂/kWh tasarruf' },
  { icon: '⚡', title: 'Enerji Bağımsızlığı', description: 'Azalan şebeke bağımlılığı' },
  { icon: '🏆', title: 'Yeşil Sertifika', description: 'LEED, BREEAM puanları' },
  { icon: '📈', title: 'Mülk Değeri', description: 'Artan bina değeri' }
];

const PVSystemCalculator = ({
  building,
  onCalculate,
  initialData = null
}) => {
  const toast = useToast();
  const [inputs, setInputs] = useState({
    hasSystem: initialData?.hasSystem || '',
    // Mevcut sistem bilgileri
    installedCapacity: initialData?.installedCapacity || '',
    commissioningDate: initialData?.commissioningDate || '',
    panelType: initialData?.panelType || 'mono',
    mountingType: initialData?.mountingType || 'rooftop',
    connectionType: initialData?.connectionType || 'on-grid',
    annualProduction: initialData?.annualProduction || '',
    selfConsumptionRate: initialData?.selfConsumptionRate || 70,
    performanceRatio: initialData?.performanceRatio || 80,
    // Fizibilite için
    roofArea: initialData?.roofArea || building?.roofArea || '',
    usablePercentage: initialData?.usablePercentage || 70,
    region: initialData?.region || 'marmara',
    // Ekonomik parametreler
    electricityPrice: initialData?.electricityPrice || 3.00,
    yekdemPrice: initialData?.yekdemPrice || 1.00,
    systemCostPerKwp: initialData?.systemCostPerKwp || 25000
  });

  const [results, setResults] = useState(null);

  const calculate = useCallback(() => {
    const {
      hasSystem,
      installedCapacity,
      annualProduction,
      selfConsumptionRate,
      panelType,
      region,
      roofArea,
      usablePercentage,
      electricityPrice,
      yekdemPrice,
      systemCostPerKwp
    } = inputs;

    const regionData = REGIONAL_DATA[region] || PV_REGIONAL_YIELDS[region];
    if (!regionData) return null;

    const avgYield = (regionData.yield.min + regionData.yield.max) / 2;
    const panel = PANEL_TYPES[panelType] || PANEL_TYPES.mono;

    let calculationResults = {
      region: regionData,
      avgYield,
      panelType: panel
    };

    // Mevcut sistem varsa
    if (hasSystem === 'yes' && installedCapacity) {
      const capacity = parseFloat(installedCapacity);
      const production = annualProduction ? parseFloat(annualProduction) : capacity * avgYield;
      const selfRate = parseFloat(selfConsumptionRate) / 100;

      const selfConsumed = production * selfRate;
      const gridExport = production * (1 - selfRate);

      const savingsFromSelf = selfConsumed * parseFloat(electricityPrice);
      const incomeFromExport = gridExport * parseFloat(yekdemPrice);
      const totalAnnualBenefit = savingsFromSelf + incomeFromExport;

      const co2Savings = production * CO2_EMISSION_FACTOR;

      calculationResults = {
        ...calculationResults,
        hasSystem: true,
        installedCapacity: capacity,
        annualProduction: Math.round(production),
        selfConsumed: Math.round(selfConsumed),
        gridExport: Math.round(gridExport),
        savingsFromSelf: Math.round(savingsFromSelf),
        incomeFromExport: Math.round(incomeFromExport),
        totalAnnualBenefit: Math.round(totalAnnualBenefit),
        co2Savings: Math.round(co2Savings),
        co2SavingsTons: (co2Savings / 1000).toFixed(2),
        score: 100
      };
    }
    // Fizibilite hesaplaması
    else if (roofArea) {
      const area = parseFloat(roofArea);
      const usable = parseFloat(usablePercentage) / 100;
      const usableArea = area * usable;

      const potentialCapacity = (usableArea * panel.wpPerM2) / 1000;
      const production = potentialCapacity * avgYield;
      const co2Savings = production * CO2_EMISSION_FACTOR;

      const price = parseFloat(electricityPrice);
      const tariff = parseFloat(yekdemPrice);
      const costPerKwp = parseFloat(systemCostPerKwp);

      const totalInvestment = potentialCapacity * costPerKwp;
      const selfConsumption = 0.7;
      const gridExportRate = 0.3;

      const annualSavings = production * selfConsumption * price;
      const annualIncome = production * gridExportRate * tariff;
      const totalAnnualBenefit = annualSavings + annualIncome;

      const paybackYears = totalInvestment / totalAnnualBenefit;
      const roi25Year = ((totalAnnualBenefit * 25) - totalInvestment) / totalInvestment * 100;

      calculationResults = {
        ...calculationResults,
        hasSystem: false,
        roofArea: area,
        usableArea: Math.round(usableArea),
        potentialCapacity: parseFloat(potentialCapacity.toFixed(1)),
        annualProduction: Math.round(production),
        co2Savings: Math.round(co2Savings),
        co2SavingsTons: (co2Savings / 1000).toFixed(2),
        totalInvestment: Math.round(totalInvestment),
        annualSavings: Math.round(annualSavings),
        annualIncome: Math.round(annualIncome),
        totalAnnualBenefit: Math.round(totalAnnualBenefit),
        paybackYears: parseFloat(paybackYears.toFixed(1)),
        roi25Year: Math.round(roi25Year),
        score: hasSystem === 'no' ? 0 : 50
      };
    }

    return calculationResults;
  }, [inputs]);

  useEffect(() => {
    const result = calculate();
    setResults(result);
  }, [calculate]);

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  const handleCalculate = () => {
    const requiredFields = [
      { key: 'hasSystem', label: 'PV Sistemi Durumu' }
    ];
    if (!validateCalculatorInputs(inputs, requiredFields, toast)) return;

    const result = calculate();
    if (result && onCalculate) {
      onCalculate({
        scoreValue: result.hasSystem ? 'Var' : 'Yok',
        data: { ...inputs, ...result }
      });
    }
  };

  const handleReset = () => {
    setInputs({
      hasSystem: '',
      installedCapacity: '',
      commissioningDate: '',
      panelType: 'mono',
      mountingType: 'rooftop',
      connectionType: 'on-grid',
      annualProduction: '',
      selfConsumptionRate: 70,
      performanceRatio: 80,
      roofArea: building?.roofArea || '',
      usablePercentage: 70,
      region: 'marmara',
      electricityPrice: 3.00,
      yekdemPrice: 1.00,
      systemCostPerKwp: 25000
    });
    setResults(null);
  };

  const tabs = [
    { id: 'status', label: 'Sistem Durumu', icon: '☀️' },
    { id: 'feasibility', label: 'Fizibilite', icon: '📐' },
    { id: 'economics', label: 'Ekonomik Analiz', icon: '💰' },
    { id: 'market', label: 'Pazar Bilgisi', icon: '📊' }
  ];

  const panelOptions = Object.entries(PANEL_TYPES).map(([key, data]) => ({
    value: key,
    label: `${data.name} (${data.efficiency[0]}-${data.efficiency[1]}%)`
  }));

  const mountingOptions = Object.entries(MOUNTING_TYPES).map(([key, data]) => ({
    value: key,
    label: `${data.icon} ${data.name}`
  }));

  const connectionOptions = Object.entries(CONNECTION_TYPES).map(([key, data]) => ({
    value: key,
    label: data.name
  }));

  const regionOptions = Object.entries(REGIONAL_DATA).map(([key, data]) => ({
    value: key,
    label: `${data.name} (${data.yield.min}-${data.yield.max} kWh/kWp)`
  }));

  const styles = {
    statusCards: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '20px'
    },
    statusCard: (isSelected, color) => ({
      padding: '30px',
      borderRadius: '16px',
      backgroundColor: isSelected ? `${color}20` : 'rgba(30, 41, 59, 0.5)',
      border: `2px solid ${isSelected ? color : 'transparent'}`,
      cursor: 'pointer',
      textAlign: 'center',
      transition: 'all 0.2s ease'
    }),
    statusIcon: {
      fontSize: '48px',
      marginBottom: '12px'
    },
    statusLabel: (color) => ({
      color: color,
      fontWeight: '600',
      fontSize: '16px'
    }),
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '16px',
      marginTop: '20px'
    },
    scoreDisplay: {
      textAlign: 'center',
      padding: '30px',
      background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(34, 197, 94, 0.05) 100%)',
      borderRadius: '16px',
      marginTop: '20px'
    },
    scoreCircle: (isGreen) => ({
      width: '120px',
      height: '120px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 20px',
      fontSize: '36px',
      fontWeight: 'bold',
      color: 'white',
      background: isGreen
        ? 'linear-gradient(135deg, #22c55e 0%, #10b981 100%)'
        : 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
    }),
    benefitGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '12px',
      marginTop: '16px'
    },
    benefitCard: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '12px',
      padding: '16px',
      backgroundColor: 'rgba(30, 41, 59, 0.5)',
      borderRadius: '10px'
    },
    benefitIcon: {
      width: '36px',
      height: '36px',
      borderRadius: '50%',
      backgroundColor: 'rgba(34, 197, 94, 0.2)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '18px',
      flexShrink: 0
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      marginTop: '16px'
    },
    th: {
      padding: '12px',
      textAlign: 'left',
      borderBottom: '2px solid rgba(148, 163, 184, 0.2)',
      color: '#94a3b8',
      fontSize: '12px',
      fontWeight: '600'
    },
    td: {
      padding: '12px',
      borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
      color: '#e2e8f0',
      fontSize: '13px'
    },
    regionGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '12px',
      marginTop: '16px'
    },
    regionCard: (isSelected, color) => ({
      padding: '16px',
      borderRadius: '10px',
      backgroundColor: isSelected ? `${color}20` : 'rgba(15, 23, 42, 0.5)',
      border: `2px solid ${isSelected ? color : 'transparent'}`,
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    }),
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '16px',
      marginTop: '20px'
    },
    statCard: {
      background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(99, 102, 241, 0.05) 100%)',
      padding: '20px',
      borderRadius: '12px',
      textAlign: 'center'
    },
    statValue: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#e2e8f0'
    },
    statLabel: {
      fontSize: '12px',
      color: '#94a3b8',
      marginTop: '4px'
    },
    economicPanel: {
      backgroundColor: 'rgba(34, 197, 94, 0.1)',
      border: '1px solid rgba(34, 197, 94, 0.3)',
      borderRadius: '12px',
      padding: '20px',
      marginTop: '20px'
    },
    co2Panel: {
      backgroundColor: 'rgba(34, 197, 94, 0.1)',
      border: '1px solid rgba(34, 197, 94, 0.3)',
      borderRadius: '12px',
      padding: '24px',
      marginTop: '20px',
      textAlign: 'center'
    }
  };

  return (
    <CalculatorWrapper
      title="PV Sistemi Değerlendirme"
      subtitle="Güneş enerjisi sistem analizi ve fizibilite"
      tabs={tabs}
      onCalculate={handleCalculate}
      onReset={handleReset}
      headerColor="#22c55e"
    >
      {({ activeTab }) => (
        <>
          {/* Sistem Durumu Sekmesi */}
          {activeTab === 'status' && (
            <>
              <CalculatorSection
                title="Mevcut PV Sistemi Var mı?"
                description="Binada kurulu güneş paneli sistemi"
              >
                <div style={styles.statusCards}>
                  <div
                    style={styles.statusCard(inputs.hasSystem === 'yes', '#22c55e')}
                    onClick={() => handleInputChange('hasSystem', 'yes')}
                  >
                    <div style={styles.statusIcon}>☀️</div>
                    <div style={styles.statusLabel('#22c55e')}>✓ Evet - PV Sistemi Kurulu</div>
                  </div>
                  <div
                    style={styles.statusCard(inputs.hasSystem === 'no', '#ef4444')}
                    onClick={() => handleInputChange('hasSystem', 'no')}
                  >
                    <div style={styles.statusIcon}>❌</div>
                    <div style={styles.statusLabel('#ef4444')}>✗ Hayır - Sistem Yok</div>
                  </div>
                </div>
              </CalculatorSection>

              {/* Mevcut sistem detayları */}
              {inputs.hasSystem === 'yes' && (
                <>
                  <CalculatorSection
                    title="PV Sistem Detayları"
                    columns={2}
                    style={{ marginTop: '20px' }}
                  >
                    <CalculatorInput
                      label="Kurulu Kapasite (kWp)"
                      value={inputs.installedCapacity}
                      onChange={(v) => handleInputChange('installedCapacity', v)}
                      placeholder="Ör: 50"
                    />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <label style={{ fontSize: '13px', fontWeight: '500', color: '#94a3b8', marginBottom: '8px' }}>
                        Devreye Alma Tarihi
                      </label>
                      <input
                        type="date"
                        value={inputs.commissioningDate}
                        onChange={(e) => handleInputChange('commissioningDate', e.target.value)}
                        style={{
                          padding: '12px',
                          borderRadius: '8px',
                          border: '1px solid rgba(148, 163, 184, 0.3)',
                          backgroundColor: 'rgba(15, 23, 42, 0.8)',
                          color: '#e2e8f0',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                    <CalculatorSelect
                      label="Panel Tipi"
                      value={inputs.panelType}
                      onChange={(v) => handleInputChange('panelType', v)}
                      options={panelOptions}
                    />
                    <CalculatorSelect
                      label="Montaj Tipi"
                      value={inputs.mountingType}
                      onChange={(v) => handleInputChange('mountingType', v)}
                      options={mountingOptions}
                    />
                    <CalculatorSelect
                      label="Bağlantı Tipi"
                      value={inputs.connectionType}
                      onChange={(v) => handleInputChange('connectionType', v)}
                      options={connectionOptions}
                    />
                    <CalculatorInput
                      label="Yıllık Üretim (kWh/yıl)"
                      value={inputs.annualProduction}
                      onChange={(v) => handleInputChange('annualProduction', v)}
                      placeholder="Ör: 70000"
                    />
                    <CalculatorInput
                      label="Öz Tüketim Oranı (%)"
                      value={inputs.selfConsumptionRate}
                      onChange={(v) => handleInputChange('selfConsumptionRate', v)}
                      min={0}
                      max={100}
                    />
                    <CalculatorInput
                      label="Performans Oranı (%)"
                      value={inputs.performanceRatio}
                      onChange={(v) => handleInputChange('performanceRatio', v)}
                      min={0}
                      max={100}
                    />
                  </CalculatorSection>

                  {/* Finansal Hesaplama */}
                  <CalculatorSection
                    title="Finansal & Çevresel Etki Hesaplayıcı"
                    columns={2}
                    style={{ marginTop: '20px' }}
                  >
                    <CalculatorInput
                      label="Elektrik Fiyatı (TL/kWh)"
                      value={inputs.electricityPrice}
                      onChange={(v) => handleInputChange('electricityPrice', v)}
                    />
                    <CalculatorInput
                      label="YEKDEM Fiyatı (TL/kWh)"
                      value={inputs.yekdemPrice}
                      onChange={(v) => handleInputChange('yekdemPrice', v)}
                    />
                  </CalculatorSection>

                  {/* Sonuçlar */}
                  {results && results.hasSystem && (
                    <>
                      <div style={styles.resultGrid}>
                        <ResultCard
                          title="Öz Tüketim"
                          value={results.selfConsumed?.toLocaleString('tr-TR') || '-'}
                          unit="kWh/yıl"
                          color="#3b82f6"
                          icon="🏠"
                        />
                        <ResultCard
                          title="Şebekeye Satış"
                          value={results.gridExport?.toLocaleString('tr-TR') || '-'}
                          unit="kWh/yıl"
                          color="#f97316"
                          icon="🔌"
                        />
                        <ResultCard
                          title="Öz Tüketim Tasarrufu"
                          value={`₺${results.savingsFromSelf?.toLocaleString('tr-TR') || '-'}`}
                          color="#22c55e"
                          icon="💰"
                        />
                        <ResultCard
                          title="Satış Geliri"
                          value={`₺${results.incomeFromExport?.toLocaleString('tr-TR') || '-'}`}
                          color="#8b5cf6"
                          icon="💵"
                        />
                        <ResultCard
                          title="Toplam Yıllık Fayda"
                          value={`₺${results.totalAnnualBenefit?.toLocaleString('tr-TR') || '-'}`}
                          color="#22c55e"
                          icon="📈"
                        />
                        <ResultCard
                          title="CO₂ Azaltımı"
                          value={results.co2SavingsTons || '-'}
                          unit="ton/yıl"
                          color="#10b981"
                          icon="🌱"
                        />
                      </div>

                      {/* Skor Gösterimi */}
                      <div style={styles.scoreDisplay}>
                        <div style={styles.scoreCircle(true)}>
                          <span>{results.score}</span>
                        </div>
                        <div style={{ fontSize: '18px', fontWeight: '600', color: '#22c55e' }}>
                          PV Sistemi Kurulu ve Çalışıyor
                        </div>
                        <div style={{ fontSize: '14px', color: '#94a3b8', marginTop: '8px' }}>
                          Çevresel Performans Skoru
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}

              {/* Sistem yok bilgilendirmesi */}
              {inputs.hasSystem === 'no' && (
                <>
                  <InfoBox type="warning" title="⚠️ Yenilenebilir Enerji Fırsatı" style={{ marginTop: '20px' }}>
                    <p>Şu anda kurulu PV sistemi bulunmuyor. Güneş enerjisi üretim potansiyelini değerlendirmek için fizibilite çalışması yapılması önerilir.</p>
                    <ul style={{ marginTop: '12px', marginLeft: '20px', color: '#94a3b8' }}>
                      <li>Mevcut çatı alanı ve yönelimi</li>
                      <li>Yıllık elektrik tüketim profili</li>
                      <li>Şebeke bağlantı kapasitesi</li>
                      <li>Bölgesel güneş radyasyonu (Türkiye ort: 1,527 kWh/m²/yıl)</li>
                      <li>Finansal teşvikler ve YEKDEM desteği</li>
                    </ul>
                  </InfoBox>

                  {/* Türkiye bölgesel potansiyel tablosu */}
                  <CalculatorSection title="Türkiye Bölgesel Güneş Potansiyeli" style={{ marginTop: '20px' }}>
                    <table style={styles.table}>
                      <thead>
                        <tr>
                          <th style={styles.th}>Bölge</th>
                          <th style={styles.th}>Spesifik Verim (kWh/kWp/yıl)</th>
                          <th style={styles.th}>Örnek Şehirler</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(REGIONAL_DATA).map(([key, data]) => (
                          <tr key={key}>
                            <td style={{ ...styles.td, color: data.color, fontWeight: '600' }}>{data.name}</td>
                            <td style={styles.td}>{data.yield.min} - {data.yield.max}</td>
                            <td style={styles.td}>{data.cities.join(', ')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </CalculatorSection>

                  {/* Skor Gösterimi */}
                  <div style={styles.scoreDisplay}>
                    <div style={styles.scoreCircle(false)}>
                      <span>0</span>
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: '600', color: '#6b7280' }}>
                      PV Sistemi Yok
                    </div>
                    <div style={{ fontSize: '14px', color: '#94a3b8', marginTop: '8px' }}>
                      Çevresel Performans Skoru
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* Fizibilite Sekmesi */}
          {activeTab === 'feasibility' && (
            <>
              <CalculatorSection title="Çatı Bilgileri" columns={2}>
                <CalculatorInput
                  label="Toplam Çatı Alanı"
                  value={inputs.roofArea}
                  onChange={(v) => handleInputChange('roofArea', v)}
                  unit="m²"
                  placeholder="Ör: 500"
                />
                <CalculatorInput
                  label="Kullanılabilir Oran"
                  value={inputs.usablePercentage}
                  onChange={(v) => handleInputChange('usablePercentage', v)}
                  unit="%"
                  min={10}
                  max={90}
                  helpText="Gölgesiz, uygun eğimli alan"
                />
              </CalculatorSection>

              <CalculatorSection columns={2}>
                <CalculatorSelect
                  label="Panel Tipi"
                  value={inputs.panelType}
                  onChange={(v) => handleInputChange('panelType', v)}
                  options={panelOptions}
                />
                <CalculatorSelect
                  label="Bölge"
                  value={inputs.region}
                  onChange={(v) => handleInputChange('region', v)}
                  options={regionOptions}
                />
              </CalculatorSection>

              {/* Bölgesel Verim Haritası */}
              <CalculatorSection title="Türkiye Güneş Enerjisi Potansiyeli">
                <div style={styles.regionGrid}>
                  {Object.entries(REGIONAL_DATA).map(([key, data]) => (
                    <div
                      key={key}
                      style={styles.regionCard(inputs.region === key, data.color)}
                      onClick={() => handleInputChange('region', key)}
                    >
                      <div style={{ color: data.color, fontWeight: '600', fontSize: '14px', marginBottom: '4px' }}>
                        {data.name} {inputs.region === key && '✓'}
                      </div>
                      <div style={{ color: '#94a3b8', fontSize: '12px' }}>
                        {data.yield.min}-{data.yield.max} kWh/kWp/yıl
                      </div>
                      <div style={{ color: '#64748b', fontSize: '11px', marginTop: '4px' }}>
                        {data.cities.join(', ')}
                      </div>
                    </div>
                  ))}
                </div>
              </CalculatorSection>

              {/* Fizibilite Sonuçları */}
              {results && !results.hasSystem && results.potentialCapacity && (
                <>
                  <div style={styles.resultGrid}>
                    <ResultCard
                      title="Kullanılabilir Alan"
                      value={results.usableArea}
                      unit="m²"
                      color="#3b82f6"
                      icon="📐"
                    />
                    <ResultCard
                      title="Potansiyel Kapasite"
                      value={results.potentialCapacity}
                      unit="kWp"
                      color="#22c55e"
                      icon="☀️"
                    />
                    <ResultCard
                      title="Yıllık Üretim"
                      value={results.annualProduction.toLocaleString('tr-TR')}
                      unit="kWh"
                      color="#f97316"
                      icon="⚡"
                    />
                    <ResultCard
                      title="CO₂ Azaltımı"
                      value={results.co2SavingsTons}
                      unit="ton/yıl"
                      color="#10b981"
                      icon="🌱"
                    />
                  </div>

                  <InfoBox type="success" title="Potansiyel Sonucu" style={{ marginTop: '20px' }}>
                    {results.roofArea} m² çatı alanınızda <strong>{results.potentialCapacity} kWp</strong> kapasiteli
                    bir PV sistemi kurulabilir. Bu sistem yılda yaklaşık <strong>{results.annualProduction.toLocaleString('tr-TR')} kWh</strong> elektrik üretebilir.
                  </InfoBox>
                </>
              )}
            </>
          )}

          {/* Ekonomik Analiz Sekmesi */}
          {activeTab === 'economics' && (
            <>
              <CalculatorSection title="Ekonomik Parametreler" columns={2}>
                <CalculatorInput
                  label="Elektrik Birim Fiyatı"
                  value={inputs.electricityPrice}
                  onChange={(v) => handleInputChange('electricityPrice', v)}
                  unit="TL/kWh"
                />
                <CalculatorInput
                  label="YEKDEM Satış Fiyatı"
                  value={inputs.yekdemPrice}
                  onChange={(v) => handleInputChange('yekdemPrice', v)}
                  unit="TL/kWh"
                  helpText="Fazla üretimin satış fiyatı"
                />
                <CalculatorInput
                  label="Sistem Maliyeti"
                  value={inputs.systemCostPerKwp}
                  onChange={(v) => handleInputChange('systemCostPerKwp', v)}
                  unit="TL/kWp"
                  helpText="Kurulum dahil ortalama"
                />
                <CalculatorInput
                  label="Çatı Alanı"
                  value={inputs.roofArea}
                  onChange={(v) => handleInputChange('roofArea', v)}
                  unit="m²"
                />
              </CalculatorSection>

              {/* Ekonomik Sonuçlar */}
              {results && !results.hasSystem && results.totalInvestment && (
                <>
                  <div style={styles.economicPanel}>
                    <div style={{ color: '#22c55e', fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>
                      💰 Ekonomik Analiz Sonuçları
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                      <div style={{ textAlign: 'center', padding: '16px', backgroundColor: 'rgba(15, 23, 42, 0.5)', borderRadius: '10px' }}>
                        <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#22c55e' }}>
                          ₺{results.totalInvestment.toLocaleString('tr-TR')}
                        </div>
                        <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Toplam Yatırım</div>
                      </div>
                      <div style={{ textAlign: 'center', padding: '16px', backgroundColor: 'rgba(15, 23, 42, 0.5)', borderRadius: '10px' }}>
                        <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#22c55e' }}>
                          ₺{results.totalAnnualBenefit.toLocaleString('tr-TR')}
                        </div>
                        <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Yıllık Toplam Getiri</div>
                      </div>
                      <div style={{ textAlign: 'center', padding: '16px', backgroundColor: 'rgba(15, 23, 42, 0.5)', borderRadius: '10px' }}>
                        <div style={{
                          fontSize: '28px',
                          fontWeight: 'bold',
                          color: results.paybackYears < 5 ? '#22c55e' : results.paybackYears < 8 ? '#ffc107' : '#ef4444'
                        }}>
                          {results.paybackYears} yıl
                        </div>
                        <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Geri Ödeme Süresi</div>
                      </div>
                      <div style={{ textAlign: 'center', padding: '16px', backgroundColor: 'rgba(15, 23, 42, 0.5)', borderRadius: '10px' }}>
                        <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#22c55e' }}>
                          %{results.roi25Year}
                        </div>
                        <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>25 Yıllık ROI</div>
                      </div>
                    </div>
                  </div>

                  {/* Detay Tablosu */}
                  <CalculatorSection title="Getiri Detayı" style={{ marginTop: '20px' }}>
                    <table style={styles.table}>
                      <thead>
                        <tr>
                          <th style={styles.th}>Kalem</th>
                          <th style={styles.th}>Yıllık</th>
                          <th style={styles.th}>25 Yıllık</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td style={styles.td}>Öz Tüketim Tasarrufu (%70)</td>
                          <td style={styles.td}>₺{results.annualSavings.toLocaleString('tr-TR')}</td>
                          <td style={styles.td}>₺{(results.annualSavings * 25).toLocaleString('tr-TR')}</td>
                        </tr>
                        <tr>
                          <td style={styles.td}>Şebekeye Satış Geliri (%30)</td>
                          <td style={styles.td}>₺{results.annualIncome.toLocaleString('tr-TR')}</td>
                          <td style={styles.td}>₺{(results.annualIncome * 25).toLocaleString('tr-TR')}</td>
                        </tr>
                        <tr style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)' }}>
                          <td style={{ ...styles.td, fontWeight: 'bold' }}>Toplam Getiri</td>
                          <td style={{ ...styles.td, fontWeight: 'bold', color: '#22c55e' }}>
                            ₺{results.totalAnnualBenefit.toLocaleString('tr-TR')}
                          </td>
                          <td style={{ ...styles.td, fontWeight: 'bold', color: '#22c55e' }}>
                            ₺{(results.totalAnnualBenefit * 25).toLocaleString('tr-TR')}
                          </td>
                        </tr>
                        <tr>
                          <td style={styles.td}>Yatırım</td>
                          <td style={styles.td}>-</td>
                          <td style={{ ...styles.td, color: '#ef4444' }}>
                            -₺{results.totalInvestment.toLocaleString('tr-TR')}
                          </td>
                        </tr>
                        <tr style={{ backgroundColor: 'rgba(34, 197, 94, 0.2)' }}>
                          <td style={{ ...styles.td, fontWeight: 'bold' }}>Net Kazanç</td>
                          <td style={styles.td}>-</td>
                          <td style={{ ...styles.td, fontWeight: 'bold', color: '#22c55e' }}>
                            ₺{((results.totalAnnualBenefit * 25) - results.totalInvestment).toLocaleString('tr-TR')}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </CalculatorSection>

                  <InfoBox type={results.paybackYears < 6 ? 'success' : 'info'} style={{ marginTop: '20px' }}>
                    {results.paybackYears < 6 ? (
                      <><strong>Yüksek Karlılık:</strong> {results.paybackYears} yıllık geri ödeme süresi ile bu yatırım oldukça cazip görünüyor.</>
                    ) : (
                      <><strong>Değerlendirme:</strong> Geri ödeme süresi {results.paybackYears} yıl. Elektrik fiyatlarındaki artışlar bu süreyi kısaltabilir.</>
                    )}
                  </InfoBox>
                </>
              )}

              {(!results || !results.totalInvestment) && (
                <InfoBox type="info">
                  Ekonomik analizi görmek için "Fizibilite" sekmesinden çatı alanı bilgilerini girin.
                </InfoBox>
              )}
            </>
          )}

          {/* Pazar Bilgisi Sekmesi */}
          {activeTab === 'market' && (
            <>
              {/* PV Sisteminin Faydaları */}
              <CalculatorSection title="PV Sisteminin Faydaları">
                <div style={styles.benefitGrid}>
                  {PV_BENEFITS.map((benefit, idx) => (
                    <div key={idx} style={styles.benefitCard}>
                      <div style={styles.benefitIcon}>{benefit.icon}</div>
                      <div>
                        <div style={{ fontWeight: '600', color: '#e2e8f0', fontSize: '14px' }}>{benefit.title}</div>
                        <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{benefit.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CalculatorSection>

              {/* Türkiye PV Pazar Bilgisi */}
              <CalculatorSection title="Türkiye PV Pazar Özeti" style={{ marginTop: '20px' }}>
                <div style={styles.statsGrid}>
                  <div style={styles.statCard}>
                    <div style={styles.statValue}>2,640</div>
                    <div style={styles.statLabel}>Yıllık Güneşlenme Saati</div>
                  </div>
                  <div style={styles.statCard}>
                    <div style={styles.statValue}>1,527</div>
                    <div style={styles.statLabel}>Ort. Radyasyon (kWh/m²/yıl)</div>
                  </div>
                  <div style={styles.statCard}>
                    <div style={styles.statValue}>1,300-1,700</div>
                    <div style={styles.statLabel}>PV Üretim (kWh/kWp/yıl)</div>
                  </div>
                </div>
              </CalculatorSection>

              {/* Sistem Maliyetleri */}
              <CalculatorSection title="Sistem Maliyetleri (2026 Tahminleri)" style={{ marginTop: '20px' }}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Kapasite</th>
                      <th style={styles.th}>Birim Maliyet (USD/kWp)</th>
                      <th style={styles.th}>Uygulama</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SYSTEM_COSTS.map((item, idx) => (
                      <tr key={idx}>
                        <td style={styles.td}>{item.capacity}</td>
                        <td style={styles.td}>{item.cost}</td>
                        <td style={styles.td}>{item.application}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CalculatorSection>

              {/* Panel Teknolojileri Karşılaştırma */}
              <CalculatorSection title="PV Panel Teknolojileri Karşılaştırması" style={{ marginTop: '20px' }}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Panel Tipi</th>
                      <th style={styles.th}>Verimlilik</th>
                      <th style={styles.th}>Ömür</th>
                      <th style={styles.th}>Özellikler</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(PANEL_TYPES).map(([key, data]) => (
                      <tr key={key}>
                        <td style={{ ...styles.td, fontWeight: '600' }}>{data.name}</td>
                        <td style={styles.td}>{data.efficiency[0]}-{data.efficiency[1]}%</td>
                        <td style={styles.td}>{data.lifespan}</td>
                        <td style={styles.td}>{data.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CalculatorSection>

              {/* Teşvikler */}
              <CalculatorSection title="Teşvikler & Destek" style={{ marginTop: '20px' }}>
                <div style={styles.benefitGrid}>
                  <div style={styles.benefitCard}>
                    <div style={styles.benefitIcon}>💵</div>
                    <div>
                      <div style={{ fontWeight: '600', color: '#e2e8f0', fontSize: '14px' }}>YEKDEM</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>Üretilen elektrik için garantili alım fiyatı</div>
                    </div>
                  </div>
                  <div style={styles.benefitCard}>
                    <div style={styles.benefitIcon}>🏭</div>
                    <div>
                      <div style={{ fontWeight: '600', color: '#e2e8f0', fontSize: '14px' }}>Yerli Katkı</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>Yerli panel/inverter kullanımı için ek ödeme</div>
                    </div>
                  </div>
                  <div style={styles.benefitCard}>
                    <div style={styles.benefitIcon}>📋</div>
                    <div>
                      <div style={{ fontWeight: '600', color: '#e2e8f0', fontSize: '14px' }}>KDV İstisnası</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>Belirli dönemlerde PV ekipmanında KDV indirimi</div>
                    </div>
                  </div>
                  <div style={styles.benefitCard}>
                    <div style={styles.benefitIcon}>🌐</div>
                    <div>
                      <div style={{ fontWeight: '600', color: '#e2e8f0', fontSize: '14px' }}>Gümrük Muafiyeti</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>Belirli ekipmanlarda gümrük vergisi muafiyeti</div>
                    </div>
                  </div>
                </div>
              </CalculatorSection>

              <InfoBox type="success" title="Lisanssız Elektrik Üretimi" style={{ marginTop: '20px' }}>
                <strong>Yasal Çerçeve:</strong> Elektrik Piyasasında Lisanssız Elektrik Üretimi Yönetmeliği
                <br /><br />
                <strong>Kapasite Limitleri (2026):</strong>
                <ul style={{ marginTop: '8px', marginLeft: '20px' }}>
                  <li>Konut: Sözleşme gücüne kadar (tipik 5-15 kW)</li>
                  <li>Ticari/Endüstriyel: Sözleşme gücüne kadar (MW seviyesine kadar)</li>
                  <li>Çatı Uygulaması: Trafo kapasitesinin veya bağlantı gücünün %50'si</li>
                </ul>
              </InfoBox>
            </>
          )}
        </>
      )}
    </CalculatorWrapper>
  );
};

export default PVSystemCalculator;
