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
import GaugeChart from './shared/GaugeChart';

/**
 * CO₂ Emisyon Hesaplayıcı
 * ENV-C01 parametresi için - Karbon Yoğunluğu (kgCO₂/m²/yıl)
 *
 * Özellikler:
 * - Kapsam 1 (Doğrudan) emisyon hesabı: Doğalgaz, LPG, Fuel Oil, Dizel, Kömür
 * - Kapsam 2 (Dolaylı) emisyon hesabı: Elektrik, Yeşil elektrik sertifikası
 * - Bina tipi bazlı benchmark karşılaştırma
 * - CRREM pathway analizi
 * - Dekarbonizasyon önerileri
 */

// Emisyon faktörleri (Türkiye 2024/2025)
const EMISSION_FACTORS = {
  electricity: 0.47, // kgCO₂/kWh (Türkiye şebekesi)
  naturalGas: 1.90, // kgCO₂/m³
  lpg: 2.98, // kgCO₂/kg
  fuelOil: 2.68, // kgCO₂/litre
  diesel: 2.68, // kgCO₂/litre
  coal: 2.60 // kgCO₂/kg (ortalama)
};

// Bina tipi bazlı benchmark değerleri
const BENCHMARKS = {
  konut: { typical: [35, 60], good: 25, name: 'Konut (Apartman)' },
  villa: { typical: [40, 70], good: 30, name: 'Konut (Villa)' },
  ofis: { typical: [50, 100], good: 40, name: 'Ofis' },
  avm: { typical: [80, 150], good: 60, name: 'AVM / Perakende' },
  otel: { typical: [60, 120], good: 50, name: 'Otel' },
  hastane: { typical: [100, 180], good: 80, name: 'Hastane' },
  okul: { typical: [30, 60], good: 25, name: 'Okul' },
  depo: { typical: [20, 50], good: 20, name: 'Depo / Lojistik' },
  veriMerkezi: { typical: [200, 500], good: 150, name: 'Veri Merkezi' }
};

// CRREM hedefleri (Ofis - Türkiye)
const CRREM_TARGETS = {
  2025: 55,
  2030: 40,
  2050: 5
};

// Performans kategorileri
const getPerformanceCategory = (intensity) => {
  if (intensity < 15) {
    return { name: 'Mükemmel', score: 5, color: '#1B5E20', textColor: 'white', level: 1, scoreValue: '0-20' };
  } else if (intensity < 30) {
    return { name: 'Çok İyi', score: 4, color: '#28A745', textColor: 'white', level: 2, scoreValue: '0-20' };
  } else if (intensity < 50) {
    return { name: 'İyi', score: 3, color: '#8BC34A', textColor: 'white', level: 3, scoreValue: '20-40' };
  } else if (intensity < 80) {
    return { name: 'Orta', score: 2, color: '#FFC107', textColor: '#333', level: 4, scoreValue: '40-60' };
  } else if (intensity < 120) {
    return { name: 'Düşük', score: 1, color: '#FF9800', textColor: 'white', level: 5, scoreValue: '60-100' };
  } else {
    return { name: 'Çok Düşük', score: 0, color: '#DC3545', textColor: 'white', level: 6, scoreValue: '100+' };
  }
};

// Dekarbonizasyon önerileri
const RECOMMENDATIONS = {
  1: [
    'Mükemmel performansı sürekli izleme ile koruyun',
    'Karbon nötrlük sertifikası (Net Zero) değerlendirin',
    'En iyi uygulamaları sektör paydaşlarıyla paylaşın',
    'İleri düzey yenilenebilir enerji seçeneklerini araştırın'
  ],
  2: [
    'Enerji verimliliği iyileştirmelerine devam edin',
    'Yenilenebilir enerji payını %75+ seviyesine çıkarın',
    '%100 ısı pompasına geçişi değerlendirin',
    'LEED Platinum veya eşdeğer sertifikasyon hedefleyin'
  ],
  3: [
    'Yenilenebilir enerji kurulumlarını artırın (%50+ hedefleyin)',
    'HVAC sistem verimliliğini optimize edin',
    'Tüm aydınlatmayı LED\'e yükseltin',
    'Bina kabuğu yalıtımını iyileştirin'
  ],
  4: [
    'Kapsamlı enerji denetimi yapın',
    'Güneş PV sistemi kurun (%20-30 kaplama)',
    'Verimsiz gaz kazanlarını ısı pompalarıyla değiştirin',
    'Bina yönetim sistemi (BYS) uygulayın',
    'Yalıtım ve pencereleri yükseltin'
  ],
  5: [
    'Acil: LED aydınlatma retrofiti uygulayın (%10-15 tasarruf)',
    'Eski HVAC sistemlerini verimli modellerle değiştirin',
    'Önemli ölçüde bina yalıtımı ekleyin',
    'Yenilenebilir enerji sistemleri kurun',
    'Kapsamlı bina renovasyonu düşünün',
    'Yeşil elektrik sözleşmelerine geçin'
  ],
  6: [
    'Kritik: Acil derin retrofit gerekli',
    'Tüm fosil yakıt ısıtma sistemlerini aşamalı olarak kaldırın',
    'Bina kabuğu renovasyonunu tamamlayın',
    'Mümkün olan maksimum yenilenebilir enerjiyi kurun',
    'Acil enerji verimliliği önlemleri uygulayın',
    'Mevzuata uyumsuzluk ve varlık değer kaybı riski'
  ]
};

const CO2EmissionsCalculator = ({
  building,
  onCalculate,
  initialData = null
}) => {
  const toast = useToast();
  const [inputs, setInputs] = useState({
    // Bina bilgileri
    buildingType: initialData?.buildingType || 'ofis',
    buildingArea: initialData?.buildingArea || building?.area || '',
    // Kapsam 2 - Dolaylı Emisyonlar
    electricityConsumption: initialData?.electricityConsumption || '',
    greenElectricity: initialData?.greenElectricity || 0,
    // Kapsam 1 - Doğrudan Emisyonlar
    naturalGas: initialData?.naturalGas || '',
    otherFuelType: initialData?.otherFuelType || 'none',
    otherFuelAmount: initialData?.otherFuelAmount || '',
    refrigerantLeakage: initialData?.refrigerantLeakage || 0,
    // Detaylı faktörler
    gridEmissionFactor: initialData?.gridEmissionFactor || EMISSION_FACTORS.electricity,
    gasEmissionFactor: initialData?.gasEmissionFactor || EMISSION_FACTORS.naturalGas
  });

  const [results, setResults] = useState(null);

  const calculate = useCallback(() => {
    const {
      buildingType,
      buildingArea,
      electricityConsumption,
      greenElectricity,
      naturalGas,
      otherFuelType,
      otherFuelAmount,
      refrigerantLeakage,
      gridEmissionFactor,
      gasEmissionFactor
    } = inputs;

    const area = parseFloat(buildingArea) || 0;
    if (area <= 0) return null;

    // Kapsam 2 hesaplama (Dolaylı - Elektrik)
    const electricity = parseFloat(electricityConsumption) || 0;
    const green = parseFloat(greenElectricity) || 0;
    const netElectricity = Math.max(0, electricity - green);
    const scope2Emissions = netElectricity * parseFloat(gridEmissionFactor);

    // Kapsam 1 hesaplama (Doğrudan)
    const gas = parseFloat(naturalGas) || 0;
    let scope1Emissions = gas * parseFloat(gasEmissionFactor);

    // Diğer yakıtlar
    if (otherFuelType !== 'none' && otherFuelAmount) {
      const fuelAmount = parseFloat(otherFuelAmount) || 0;
      const fuelFactors = {
        lpg: EMISSION_FACTORS.lpg,
        fuelOil: EMISSION_FACTORS.fuelOil,
        diesel: EMISSION_FACTORS.diesel,
        coal: EMISSION_FACTORS.coal
      };
      scope1Emissions += fuelAmount * (fuelFactors[otherFuelType] || 0);
    }

    // Soğutucu gaz kaçağı
    scope1Emissions += parseFloat(refrigerantLeakage) || 0;

    // Toplam ve yoğunluk hesaplama
    const totalEmissions = scope1Emissions + scope2Emissions;
    const carbonIntensity = totalEmissions / area;

    // Performans değerlendirmesi
    const performance = getPerformanceCategory(carbonIntensity);
    const benchmark = BENCHMARKS[buildingType] || BENCHMARKS.ofis;

    // CRREM analizi (sadece ofis için detaylı)
    let crremAnalysis = null;
    if (buildingType === 'ofis') {
      crremAnalysis = {
        target2025: CRREM_TARGETS[2025],
        target2030: CRREM_TARGETS[2030],
        target2050: CRREM_TARGETS[2050],
        isCompliant2025: carbonIntensity <= CRREM_TARGETS[2025],
        isCompliant2030: carbonIntensity <= CRREM_TARGETS[2030],
        gap2025: Math.max(0, carbonIntensity - CRREM_TARGETS[2025]),
        gap2030: Math.max(0, carbonIntensity - CRREM_TARGETS[2030])
      };
    }

    return {
      carbonIntensity: parseFloat(carbonIntensity.toFixed(1)),
      scope1Emissions: Math.round(scope1Emissions),
      scope2Emissions: Math.round(scope2Emissions),
      totalEmissions: Math.round(totalEmissions),
      totalEmissionsTons: (totalEmissions / 1000).toFixed(1),
      scope1Percent: totalEmissions > 0 ? Math.round((scope1Emissions / totalEmissions) * 100) : 0,
      scope2Percent: totalEmissions > 0 ? Math.round((scope2Emissions / totalEmissions) * 100) : 0,
      performance,
      benchmark,
      crremAnalysis,
      recommendations: RECOMMENDATIONS[performance.level] || [],
      scoreValue: performance.scoreValue
    };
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
      { key: 'buildingArea', label: 'Bina Brüt Alanı' }
    ];
    if (!validateCalculatorInputs(inputs, requiredFields, toast)) return;

    const result = calculate();
    if (result && onCalculate) {
      onCalculate({
        scoreValue: result.scoreValue,
        data: { ...inputs, ...result }
      });
    }
  };

  const handleReset = () => {
    setInputs({
      buildingType: 'ofis',
      buildingArea: building?.area || '',
      electricityConsumption: '',
      greenElectricity: 0,
      naturalGas: '',
      otherFuelType: 'none',
      otherFuelAmount: '',
      refrigerantLeakage: 0,
      gridEmissionFactor: EMISSION_FACTORS.electricity,
      gasEmissionFactor: EMISSION_FACTORS.naturalGas
    });
    setResults(null);
  };

  const tabs = [
    { id: 'input', label: 'Veri Girişi', icon: '📊' },
    { id: 'results', label: 'Sonuçlar', icon: '📈' },
    { id: 'benchmark', label: 'Karşılaştırma', icon: '🎯' }
  ];

  const buildingTypeOptions = Object.entries(BENCHMARKS).map(([key, data]) => ({
    value: key,
    label: data.name
  }));

  const fuelTypeOptions = [
    { value: 'none', label: 'Yok' },
    { value: 'lpg', label: 'LPG (kg)' },
    { value: 'fuelOil', label: 'Fuel Oil (litre)' },
    { value: 'diesel', label: 'Dizel (litre)' },
    { value: 'coal', label: 'Kömür (kg)' }
  ];

  const styles = {
    resultCard: {
      background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(30, 41, 59, 0.6) 100%)',
      borderRadius: '16px',
      padding: '30px',
      textAlign: 'center',
      border: results ? `3px solid ${results.performance.color}` : '3px solid rgba(148, 163, 184, 0.3)',
      marginBottom: '20px'
    },
    resultValue: {
      fontSize: '56px',
      fontWeight: '700',
      color: results?.performance?.color || '#e2e8f0',
      marginBottom: '8px'
    },
    resultUnit: {
      fontSize: '18px',
      color: '#94a3b8',
      marginBottom: '16px'
    },
    performanceBadge: {
      display: 'inline-block',
      padding: '10px 24px',
      borderRadius: '25px',
      fontWeight: '600',
      fontSize: '16px',
      backgroundColor: results?.performance?.color || '#64748b',
      color: results?.performance?.textColor || 'white'
    },
    breakdownGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '16px',
      marginTop: '20px'
    },
    breakdownCard: {
      backgroundColor: 'rgba(30, 41, 59, 0.5)',
      padding: '20px',
      borderRadius: '12px',
      textAlign: 'center'
    },
    breakdownValue: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#e2e8f0'
    },
    breakdownLabel: {
      fontSize: '12px',
      color: '#94a3b8',
      marginTop: '4px'
    },
    barContainer: {
      marginTop: '20px'
    },
    barItem: {
      marginBottom: '16px'
    },
    barLabel: {
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: '6px',
      fontSize: '14px'
    },
    barTrack: {
      height: '12px',
      backgroundColor: 'rgba(148, 163, 184, 0.2)',
      borderRadius: '6px',
      overflow: 'hidden'
    },
    barFill: (percent, color) => ({
      height: '100%',
      width: `${percent}%`,
      backgroundColor: color,
      borderRadius: '6px',
      transition: 'width 0.5s ease'
    }),
    benchmarkCard: {
      backgroundColor: 'rgba(30, 41, 59, 0.5)',
      padding: '16px',
      borderRadius: '10px',
      marginBottom: '12px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    crremSection: {
      backgroundColor: 'rgba(255, 193, 7, 0.1)',
      border: '1px solid rgba(255, 193, 7, 0.3)',
      borderRadius: '12px',
      padding: '20px',
      marginTop: '20px'
    },
    recommendationsList: {
      marginTop: '16px'
    },
    recommendationItem: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '10px',
      padding: '12px',
      backgroundColor: 'rgba(30, 41, 59, 0.5)',
      borderRadius: '8px',
      marginBottom: '8px',
      fontSize: '13px'
    },
    factorsBox: {
      backgroundColor: 'rgba(30, 41, 59, 0.5)',
      padding: '16px',
      borderRadius: '10px',
      marginTop: '20px',
      fontSize: '12px',
      color: '#94a3b8'
    }
  };

  return (
    <CalculatorWrapper
      title="CO₂ Emisyon Hesaplayıcı"
      subtitle="Karbon yoğunluğu hesaplama ve değerlendirme (kgCO₂/m²/yıl)"
      tabs={tabs}
      onCalculate={handleCalculate}
      onReset={handleReset}
      headerColor="#2E7D32"
    >
      {({ activeTab }) => (
        <>
          {/* Veri Girişi Sekmesi */}
          {activeTab === 'input' && (
            <>
              <CalculatorSection title="Bina Bilgileri" columns={2}>
                <CalculatorSelect
                  label="Bina Tipi"
                  value={inputs.buildingType}
                  onChange={(v) => handleInputChange('buildingType', v)}
                  options={buildingTypeOptions}
                />
                <CalculatorInput
                  label="Bina Brüt Alanı"
                  value={inputs.buildingArea}
                  onChange={(v) => handleInputChange('buildingArea', v)}
                  unit="m²"
                  placeholder="Ör: 3000"
                  helpText="Toplam brüt inşaat alanı"
                />
              </CalculatorSection>

              <CalculatorSection
                title="Kapsam 2: Dolaylı Emisyonlar (Satın Alınan Enerji)"
                style={{ marginTop: '20px' }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <CalculatorInput
                    label="Yıllık Elektrik Tüketimi"
                    value={inputs.electricityConsumption}
                    onChange={(v) => handleInputChange('electricityConsumption', v)}
                    unit="kWh"
                    placeholder="Ör: 400000"
                    helpText="Yıllık toplam şebeke elektrik tüketimi"
                  />
                  <CalculatorInput
                    label="Yeşil Elektrik Sertifikası"
                    value={inputs.greenElectricity}
                    onChange={(v) => handleInputChange('greenElectricity', v)}
                    unit="kWh"
                    placeholder="Ör: 0"
                    helpText="I-REC veya YEK-G sertifikaları (opsiyonel)"
                  />
                </div>
              </CalculatorSection>

              <CalculatorSection
                title="Kapsam 1: Doğrudan Emisyonlar"
                style={{ marginTop: '20px' }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <CalculatorInput
                    label="Doğalgaz Tüketimi"
                    value={inputs.naturalGas}
                    onChange={(v) => handleInputChange('naturalGas', v)}
                    unit="m³"
                    placeholder="Ör: 25000"
                    helpText="Yıllık doğalgaz tüketimi"
                  />
                  <CalculatorSelect
                    label="Diğer Yakıt Tüketimi"
                    value={inputs.otherFuelType}
                    onChange={(v) => handleInputChange('otherFuelType', v)}
                    options={fuelTypeOptions}
                  />
                </div>

                {inputs.otherFuelType !== 'none' && (
                  <div style={{ marginTop: '16px' }}>
                    <CalculatorInput
                      label="Yakıt Miktarı"
                      value={inputs.otherFuelAmount}
                      onChange={(v) => handleInputChange('otherFuelAmount', v)}
                      placeholder="0"
                    />
                  </div>
                )}
              </CalculatorSection>

              <CalculatorSection
                title="Detaylı Emisyon Faktörleri"
                columns={2}
                style={{ marginTop: '20px' }}
              >
                <CalculatorInput
                  label="Şebeke Emisyon Faktörü"
                  value={inputs.gridEmissionFactor}
                  onChange={(v) => handleInputChange('gridEmissionFactor', v)}
                  unit="kgCO₂/kWh"
                  helpText="Türkiye varsayılan: 0.47"
                />
                <CalculatorInput
                  label="Doğalgaz Emisyon Faktörü"
                  value={inputs.gasEmissionFactor}
                  onChange={(v) => handleInputChange('gasEmissionFactor', v)}
                  unit="kgCO₂/m³"
                  helpText="Türkiye varsayılan: 1.90"
                />
                <CalculatorInput
                  label="Soğutucu Gaz Kaçağı"
                  value={inputs.refrigerantLeakage}
                  onChange={(v) => handleInputChange('refrigerantLeakage', v)}
                  unit="kgCO₂e/yıl"
                  placeholder="0"
                  helpText="CO₂ eşdeğerine çevrilmiş"
                />
              </CalculatorSection>

              <div style={styles.factorsBox}>
                <strong>Varsayılan Emisyon Faktörleri (Türkiye 2024/2025):</strong><br />
                • Şebeke Elektriği: 0.47 kgCO₂/kWh<br />
                • Doğalgaz: 1.90 kgCO₂/m³<br />
                • LPG: 2.98 kgCO₂/kg<br />
                • Fuel Oil: 2.68 kgCO₂/litre<br />
                • Dizel: 2.68 kgCO₂/litre<br />
                • Kömür: 2.30-2.90 kgCO₂/kg
              </div>
            </>
          )}

          {/* Sonuçlar Sekmesi */}
          {activeTab === 'results' && (
            <>
              {results ? (
                <>
                  {/* Ana Sonuç Kartı */}
                  <div style={styles.resultCard}>
                    <div style={{ fontSize: '14px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      Karbon Yoğunluğu
                    </div>
                    <div style={styles.resultValue}>{results.carbonIntensity}</div>
                    <div style={styles.resultUnit}>kgCO₂/m²/yıl</div>
                    <div style={styles.performanceBadge}>
                      {results.performance.name} - Skor: {results.performance.score}/5
                    </div>
                  </div>

                  {/* Gauge */}
                  <div style={{ marginBottom: '20px' }}>
                    <GaugeChart
                      value={results.carbonIntensity}
                      min={0}
                      max={150}
                      thresholds={[
                        { value: 15, color: '#1B5E20' },
                        { value: 30, color: '#28A745' },
                        { value: 50, color: '#8BC34A' },
                        { value: 80, color: '#FFC107' },
                        { value: 120, color: '#FF9800' },
                        { value: 150, color: '#DC3545' }
                      ]}
                      label="kgCO₂/m²/yıl"
                    />
                  </div>

                  {/* Emisyon Dağılımı */}
                  <CalculatorSection title="Emisyon Dağılımı">
                    <div style={styles.breakdownGrid}>
                      <div style={styles.breakdownCard}>
                        <div style={{ ...styles.breakdownValue, color: '#FF9800' }}>
                          {(results.scope1Emissions / 1000).toFixed(1)}
                        </div>
                        <div style={styles.breakdownLabel}>Kapsam 1 (tCO₂)</div>
                      </div>
                      <div style={styles.breakdownCard}>
                        <div style={{ ...styles.breakdownValue, color: '#2196F3' }}>
                          {(results.scope2Emissions / 1000).toFixed(1)}
                        </div>
                        <div style={styles.breakdownLabel}>Kapsam 2 (tCO₂)</div>
                      </div>
                      <div style={styles.breakdownCard}>
                        <div style={{ ...styles.breakdownValue, color: '#2E7D32' }}>
                          {results.totalEmissionsTons}
                        </div>
                        <div style={styles.breakdownLabel}>Toplam (tCO₂/yıl)</div>
                      </div>
                    </div>

                    <div style={styles.barContainer}>
                      <div style={styles.barItem}>
                        <div style={styles.barLabel}>
                          <span style={{ color: '#e2e8f0', fontWeight: '600' }}>Kapsam 1 (Doğrudan)</span>
                          <span style={{ color: '#FF9800', fontWeight: '600' }}>{results.scope1Percent}%</span>
                        </div>
                        <div style={styles.barTrack}>
                          <div style={styles.barFill(results.scope1Percent, '#FF9800')} />
                        </div>
                      </div>
                      <div style={styles.barItem}>
                        <div style={styles.barLabel}>
                          <span style={{ color: '#e2e8f0', fontWeight: '600' }}>Kapsam 2 (Dolaylı)</span>
                          <span style={{ color: '#2196F3', fontWeight: '600' }}>{results.scope2Percent}%</span>
                        </div>
                        <div style={styles.barTrack}>
                          <div style={styles.barFill(results.scope2Percent, '#2196F3')} />
                        </div>
                      </div>
                    </div>
                  </CalculatorSection>

                  {/* Dekarbonizasyon Önerileri */}
                  {results.recommendations.length > 0 && (
                    <CalculatorSection title="Dekarbonizasyon Stratejileri" style={{ marginTop: '20px' }}>
                      <div style={styles.recommendationsList}>
                        {results.recommendations.map((rec, idx) => (
                          <div key={idx} style={styles.recommendationItem}>
                            <span style={{ color: '#2196F3', fontSize: '16px' }}>✓</span>
                            <span style={{ color: '#e2e8f0' }}>{rec}</span>
                          </div>
                        ))}
                      </div>
                    </CalculatorSection>
                  )}
                </>
              ) : (
                <InfoBox type="info">
                  Sonuçları görmek için "Veri Girişi" sekmesinden bina bilgilerini girin ve "Hesapla" butonuna tıklayın.
                </InfoBox>
              )}
            </>
          )}

          {/* Karşılaştırma Sekmesi */}
          {activeTab === 'benchmark' && (
            <>
              {results ? (
                <>
                  {/* Benchmark Karşılaştırması */}
                  <CalculatorSection title="Benchmark Karşılaştırması">
                    <div style={styles.benchmarkCard}>
                      <div>
                        <div style={{ fontWeight: '600', color: '#e2e8f0' }}>Bina Tipi Ortalaması</div>
                        <div style={{ fontSize: '12px', color: '#94a3b8' }}>{results.benchmark.name}</div>
                      </div>
                      <div style={{
                        padding: '8px 16px',
                        backgroundColor: 'rgba(148, 163, 184, 0.2)',
                        borderRadius: '8px',
                        fontWeight: '600',
                        color: '#e2e8f0'
                      }}>
                        {results.benchmark.typical[0]}-{results.benchmark.typical[1]} kgCO₂/m²/yıl
                      </div>
                    </div>
                    <div style={styles.benchmarkCard}>
                      <div>
                        <div style={{ fontWeight: '600', color: '#e2e8f0' }}>İyi Performans Hedefi</div>
                        <div style={{ fontSize: '12px', color: '#94a3b8' }}>Sektör lideri seviye</div>
                      </div>
                      <div style={{
                        padding: '8px 16px',
                        backgroundColor: 'rgba(34, 197, 94, 0.2)',
                        borderRadius: '8px',
                        fontWeight: '600',
                        color: '#22c55e'
                      }}>
                        &lt; {results.benchmark.good} kgCO₂/m²/yıl
                      </div>
                    </div>
                    <div style={styles.benchmarkCard}>
                      <div>
                        <div style={{ fontWeight: '600', color: '#e2e8f0' }}>Mevcut Değeriniz</div>
                        <div style={{ fontSize: '12px', color: '#94a3b8' }}>Hesaplanan karbon yoğunluğu</div>
                      </div>
                      <div style={{
                        padding: '8px 16px',
                        backgroundColor: `${results.performance.color}30`,
                        borderRadius: '8px',
                        fontWeight: '600',
                        color: results.performance.color
                      }}>
                        {results.carbonIntensity} kgCO₂/m²/yıl
                      </div>
                    </div>
                  </CalculatorSection>

                  {/* CRREM Analizi (sadece ofis için) */}
                  {results.crremAnalysis && (
                    <div style={{
                      ...styles.crremSection,
                      backgroundColor: results.crremAnalysis.isCompliant2025
                        ? 'rgba(34, 197, 94, 0.1)'
                        : 'rgba(255, 193, 7, 0.1)',
                      borderColor: results.crremAnalysis.isCompliant2025
                        ? 'rgba(34, 197, 94, 0.3)'
                        : 'rgba(255, 193, 7, 0.3)'
                    }}>
                      <div style={{
                        fontWeight: '600',
                        color: results.crremAnalysis.isCompliant2025 ? '#22c55e' : '#fbbf24',
                        marginBottom: '12px'
                      }}>
                        CRREM Patika Analizi
                      </div>

                      {results.crremAnalysis.isCompliant2025 ? (
                        <div style={{ color: '#22c55e', marginBottom: '12px' }}>
                          <strong>✓ İyi:</strong> Binanız CRREM 2025 patika hedefinin ({CRREM_TARGETS[2025]} kgCO₂/m²/yıl) altında veya eşit.
                          2030 (~{CRREM_TARGETS[2030]} kgCO₂/m²/yıl) ve 2050 hedeflerine (~{CRREM_TARGETS[2050]} kgCO₂/m²/yıl) ulaşmak için izlemeye devam edin.
                        </div>
                      ) : (
                        <div style={{ color: '#fbbf24', marginBottom: '12px' }}>
                          <strong>⚠ Uyarı:</strong> Binanız CRREM 2025 patika hedefini (~{CRREM_TARGETS[2025]} kgCO₂/m²/yıl) aşıyor.
                          Bu, atıl varlık riski ve acil dekarbonizasyon önlemleri ihtiyacı anlamına geliyor.
                          <br /><br />
                          <strong>Fark:</strong> {results.crremAnalysis.gap2025.toFixed(1)} kgCO₂/m²/yıl azaltım gerekli
                        </div>
                      )}

                      <div style={{ fontSize: '13px', color: '#94a3b8' }}>
                        <strong>CRREM Hedefleri (Ofis - Türkiye):</strong><br />
                        2025: ~{CRREM_TARGETS[2025]} kgCO₂/m²/yıl | 2030: ~{CRREM_TARGETS[2030]} kgCO₂/m²/yıl | 2050: ~{CRREM_TARGETS[2050]} kgCO₂/m²/yıl
                      </div>
                    </div>
                  )}

                  {/* Tüm Bina Tipleri Karşılaştırması */}
                  <CalculatorSection title="Tüm Bina Tipleri Karşılaştırması" style={{ marginTop: '20px' }}>
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid rgba(148,163,184,0.2)', color: '#94a3b8', fontSize: '12px' }}>Bina Tipi</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid rgba(148,163,184,0.2)', color: '#94a3b8', fontSize: '12px' }}>Tipik Aralık</th>
                            <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid rgba(148,163,184,0.2)', color: '#94a3b8', fontSize: '12px' }}>İyi Hedef</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(BENCHMARKS).map(([key, data]) => (
                            <tr key={key} style={{
                              backgroundColor: inputs.buildingType === key ? 'rgba(34, 197, 94, 0.1)' : 'transparent'
                            }}>
                              <td style={{ padding: '12px', borderBottom: '1px solid rgba(148,163,184,0.1)', color: '#e2e8f0', fontSize: '13px', fontWeight: inputs.buildingType === key ? '600' : '400' }}>
                                {data.name} {inputs.buildingType === key && '✓'}
                              </td>
                              <td style={{ padding: '12px', borderBottom: '1px solid rgba(148,163,184,0.1)', color: '#94a3b8', fontSize: '13px' }}>
                                {data.typical[0]}-{data.typical[1]} kgCO₂/m²/yıl
                              </td>
                              <td style={{ padding: '12px', borderBottom: '1px solid rgba(148,163,184,0.1)', color: '#22c55e', fontSize: '13px' }}>
                                &lt; {data.good} kgCO₂/m²/yıl
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CalculatorSection>
                </>
              ) : (
                <InfoBox type="info">
                  Karşılaştırma için önce "Veri Girişi" sekmesinden hesaplama yapın.
                </InfoBox>
              )}
            </>
          )}
        </>
      )}
    </CalculatorWrapper>
  );
};

export default CO2EmissionsCalculator;
