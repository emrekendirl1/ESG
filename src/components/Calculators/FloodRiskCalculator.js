/**
 * FloodRiskCalculator (ENV-P01)
 * Sel/Taşkın Risk Değerlendirme Hesaplayıcı
 *
 * Özellikler:
 * - Konum bazlı taşkın bölgesi analizi
 * - Üç sel tipi değerlendirmesi (Pluvial, Nehir, Kıyı)
 * - Bina güvenlik açığı faktörleri
 * - Risk azaltma önlemleri
 * - Sigorta ve maliyet analizi
 */

import React, { useState, useMemo } from 'react';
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

// Türkiye Taşkın Bölgeleri (AFAD Verileri Bazlı)
const FLOOD_ZONES = {
  zone1: {
    name: 'Yüksek Riskli Bölge',
    description: 'Taşkın olasılığı: 100 yılda 1 (1%)',
    baseRisk: 85,
    insuranceFactor: 2.5,
    color: '#dc2626'
  },
  zone2: {
    name: 'Orta-Yüksek Riskli Bölge',
    description: 'Taşkın olasılığı: 500 yılda 1 (0.2%)',
    baseRisk: 60,
    insuranceFactor: 1.8,
    color: '#f59e0b'
  },
  zone3: {
    name: 'Orta Riskli Bölge',
    description: 'Taşkın olasılığı: 1000 yılda 1 (0.1%)',
    baseRisk: 40,
    insuranceFactor: 1.3,
    color: '#eab308'
  },
  zone4: {
    name: 'Düşük Riskli Bölge',
    description: 'Taşkın riski minimal',
    baseRisk: 15,
    insuranceFactor: 1.0,
    color: '#22c55e'
  }
};

// Su Kaynağı Yakınlık Faktörleri
const WATER_PROXIMITY = {
  river_close: { name: 'Nehir/Dere (< 100m)', riskFactor: 1.8, icon: '🏞️' },
  river_medium: { name: 'Nehir/Dere (100-500m)', riskFactor: 1.4, icon: '🏞️' },
  river_far: { name: 'Nehir/Dere (> 500m)', riskFactor: 1.0, icon: '🏞️' },
  coast_close: { name: 'Kıyı (< 200m)', riskFactor: 1.6, icon: '🌊' },
  coast_medium: { name: 'Kıyı (200-1000m)', riskFactor: 1.2, icon: '🌊' },
  coast_far: { name: 'Kıyı (> 1000m)', riskFactor: 1.0, icon: '🌊' },
  none: { name: 'Su kaynağı yakın değil', riskFactor: 0.8, icon: '🏔️' }
};

// Yükseklik Faktörleri
const ELEVATION_FACTORS = {
  below_ground: { name: 'Zemin altında (bodrum)', riskFactor: 2.0, description: 'En yüksek risk' },
  ground_level: { name: 'Zemin seviyesinde', riskFactor: 1.5, description: 'Yüksek risk' },
  elevated_low: { name: 'Hafif yükseltilmiş (< 1m)', riskFactor: 1.2, description: 'Orta risk' },
  elevated_medium: { name: 'Yükseltilmiş (1-2m)', riskFactor: 0.8, description: 'Düşük risk' },
  elevated_high: { name: 'Yüksek (> 2m)', riskFactor: 0.5, description: 'Minimal risk' }
};

// Drenaj Altyapısı
const DRAINAGE_QUALITY = {
  excellent: { name: 'Mükemmel', description: 'Modern, yüksek kapasiteli drenaj', riskFactor: 0.6 },
  good: { name: 'İyi', description: 'Yeterli drenaj sistemi', riskFactor: 0.8 },
  moderate: { name: 'Orta', description: 'Standart drenaj', riskFactor: 1.0 },
  poor: { name: 'Zayıf', description: 'Yetersiz drenaj', riskFactor: 1.4 },
  none: { name: 'Yok', description: 'Drenaj sistemi bulunmuyor', riskFactor: 1.8 }
};

// Bina Yapı Özellikleri
const BUILDING_FEATURES = {
  basement: { name: 'Bodrum kat var', riskImpact: 15 },
  ground_storage: { name: 'Zemin katta kritik ekipman', riskImpact: 10 },
  waterproof_basement: { name: 'Su geçirmez bodrum', riskImpact: -10 },
  sump_pump: { name: 'Dalgıç pompa sistemi', riskImpact: -8 },
  flood_barriers: { name: 'Taşkın bariyerleri', riskImpact: -12 },
  elevated_utilities: { name: 'Yükseltilmiş tesisat', riskImpact: -6 },
  flood_sensors: { name: 'Sel sensörleri/alarm', riskImpact: -5 },
  backup_power: { name: 'Yedek güç sistemi', riskImpact: -4 }
};

// Tarihsel Sel Olayları
const HISTORICAL_EVENTS = {
  none: { name: 'Son 50 yılda sel olmadı', riskFactor: 0.7 },
  once: { name: '1 kez (son 50 yılda)', riskFactor: 1.0 },
  few: { name: '2-3 kez (son 50 yılda)', riskFactor: 1.3 },
  multiple: { name: '4+ kez (son 50 yılda)', riskFactor: 1.6 },
  recent: { name: 'Son 5 yılda sel yaşandı', riskFactor: 1.8 }
};

// İklim Değişikliği Projeksiyonları
const CLIMATE_PROJECTIONS = {
  low: { name: 'Düşük artış beklentisi', futureRiskFactor: 1.1, horizon: '2050' },
  moderate: { name: 'Orta artış beklentisi', futureRiskFactor: 1.3, horizon: '2050' },
  high: { name: 'Yüksek artış beklentisi', futureRiskFactor: 1.5, horizon: '2050' },
  extreme: { name: 'Ekstrem artış beklentisi', futureRiskFactor: 1.8, horizon: '2050' }
};

const FloodRiskCalculator = ({ building, onCalculate }) => {
  const toast = useToast();
  const [inputs, setInputs] = useState({
    floodZone: building?.floodZone || 'zone3',
    waterProximity: 'river_far',
    coastProximity: 'coast_far',
    elevation: 'ground_level',
    drainageQuality: 'moderate',
    historicalEvents: 'none',
    climateProjection: 'moderate',
    buildingFeatures: [],
    buildingArea: building?.area || 5000,
    buildingValue: '',
    hasInsurance: false,
    insuranceCoverage: ''
  });

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  const handleFeatureToggle = (feature) => {
    setInputs(prev => ({
      ...prev,
      buildingFeatures: prev.buildingFeatures.includes(feature)
        ? prev.buildingFeatures.filter(f => f !== feature)
        : [...prev.buildingFeatures, feature]
    }));
  };

  // Hesaplama sonuçları
  const results = useMemo(() => {
    const zone = FLOOD_ZONES[inputs.floodZone];
    const waterProx = WATER_PROXIMITY[inputs.waterProximity];
    const coastProx = WATER_PROXIMITY[inputs.coastProximity];
    const elevation = ELEVATION_FACTORS[inputs.elevation];
    const drainage = DRAINAGE_QUALITY[inputs.drainageQuality];
    const history = HISTORICAL_EVENTS[inputs.historicalEvents];
    const climate = CLIMATE_PROJECTIONS[inputs.climateProjection];

    // Temel risk hesaplama
    let baseRisk = zone.baseRisk;

    // Yakınlık faktörleri
    const proximityFactor = Math.max(waterProx.riskFactor, coastProx.riskFactor);
    baseRisk *= proximityFactor;

    // Yükseklik faktörü
    baseRisk *= elevation.riskFactor;

    // Drenaj faktörü
    baseRisk *= drainage.riskFactor;

    // Tarihsel faktör
    baseRisk *= history.riskFactor;

    // Bina özellikleri etkisi
    let featureImpact = 0;
    inputs.buildingFeatures.forEach(feature => {
      featureImpact += BUILDING_FEATURES[feature].riskImpact;
    });
    baseRisk += featureImpact;

    // 0-100 aralığında tut
    const currentRisk = Math.max(0, Math.min(100, Math.round(baseRisk)));

    // Gelecek risk (iklim değişikliği ile)
    const futureRisk = Math.min(100, Math.round(currentRisk * climate.futureRiskFactor));

    // Üç sel tipi için ayrı riskler
    const pluvialRisk = Math.round(currentRisk * (drainage.riskFactor / 1.0));
    const riverRisk = Math.round(currentRisk * (waterProx.riskFactor / 1.0));
    const coastalRisk = Math.round(currentRisk * (coastProx.riskFactor / 1.0));

    // Risk seviyesi
    let riskLevel, riskColor;
    if (currentRisk >= 80) {
      riskLevel = 'Çok Yüksek';
      riskColor = '#dc2626';
    } else if (currentRisk >= 60) {
      riskLevel = 'Yüksek';
      riskColor = '#f59e0b';
    } else if (currentRisk >= 40) {
      riskLevel = 'Orta';
      riskColor = '#eab308';
    } else if (currentRisk >= 20) {
      riskLevel = 'Düşük';
      riskColor = '#22c55e';
    } else {
      riskLevel = 'Çok Düşük';
      riskColor = '#059669';
    }

    // ESG Skoru (düşük risk = yüksek skor)
    let score;
    if (currentRisk < 20) score = 4;
    else if (currentRisk < 40) score = 3;
    else if (currentRisk < 60) score = 2;
    else score = 1;

    // Maliyet analizi
    const buildingValue = parseFloat(inputs.buildingValue) || (inputs.buildingArea * 15000); // m² başına 15,000 TL
    const potentialDamage = buildingValue * (currentRisk / 100) * 0.3; // Risk % × 30% hasar oranı
    const annualExpectedLoss = potentialDamage * (zone.baseRisk / 100 / 10); // Yıllık beklenen kayıp

    // Sigorta primi tahmini
    const baseInsurancePremium = buildingValue * 0.002; // %0.2 temel prim
    const adjustedPremium = baseInsurancePremium * zone.insuranceFactor * proximityFactor;

    // Azaltma önlemleri maliyeti ve etkisi
    const mitigationOptions = [
      { name: 'Dalgıç pompa sistemi', cost: 50000, riskReduction: 8, roi: 3 },
      { name: 'Taşkın bariyerleri', cost: 150000, riskReduction: 12, roi: 5 },
      { name: 'Su geçirmez bodrum', cost: 300000, riskReduction: 10, roi: 7 },
      { name: 'Sel sensörleri/alarm', cost: 25000, riskReduction: 5, roi: 2 },
      { name: 'Yükseltilmiş tesisat', cost: 100000, riskReduction: 6, roi: 4 },
      { name: 'Yedek güç sistemi', cost: 200000, riskReduction: 4, roi: 6 }
    ].filter(opt => !inputs.buildingFeatures.includes(opt.name.toLowerCase().replace(/ /g, '_')));

    return {
      currentRisk,
      futureRisk,
      pluvialRisk: Math.min(100, pluvialRisk),
      riverRisk: Math.min(100, riverRisk),
      coastalRisk: Math.min(100, coastalRisk),
      riskLevel,
      riskColor,
      score,
      zone,
      potentialDamage: Math.round(potentialDamage),
      annualExpectedLoss: Math.round(annualExpectedLoss),
      insurancePremium: Math.round(adjustedPremium),
      mitigationOptions,
      climate
    };
  }, [inputs]);

  const handleCalculate = (setActiveTab) => {
    if (!validateCalculatorInputs(inputs, [
      { key: 'floodZone', label: 'Taşkın Bölgesi' }
    ], toast)) return;

    if (onCalculate) {
      onCalculate({
        scoreValue: results.riskLevel,
        score: results.score,
        data: {
          currentRisk: results.currentRisk,
          futureRisk: results.futureRisk,
          floodZone: inputs.floodZone,
          riskLevel: results.riskLevel
        }
      });
    }
    if (setActiveTab) {
      setActiveTab('results');
    }
  };

  const tabs = [
    { id: 'input', label: 'Konum & Bina', icon: '📍' },
    { id: 'results', label: 'Risk Analizi', icon: '🌊' },
    { id: 'mitigation', label: 'Önlemler', icon: '🛡️' },
    { id: 'insurance', label: 'Sigorta', icon: '📋' }
  ];

  const styles = {
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
      gap: '16px',
      marginTop: '16px'
    },
    riskTypeGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '16px',
      marginTop: '16px'
    },
    riskTypeCard: (color) => ({
      padding: '20px',
      borderRadius: '12px',
      backgroundColor: `${color}15`,
      border: `2px solid ${color}`,
      textAlign: 'center'
    }),
    featureGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '12px',
      marginTop: '12px'
    },
    featureButton: (isSelected, isPositive) => ({
      padding: '12px 16px',
      borderRadius: '8px',
      border: isSelected
        ? `2px solid ${isPositive ? '#22c55e' : '#ef4444'}`
        : '1px solid rgba(148, 163, 184, 0.2)',
      backgroundColor: isSelected
        ? (isPositive ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)')
        : 'rgba(30, 41, 59, 0.6)',
      color: '#e2e8f0',
      cursor: 'pointer',
      textAlign: 'left',
      fontSize: '13px',
      transition: 'all 0.2s'
    }),
    mitigationCard: {
      padding: '16px',
      borderRadius: '12px',
      backgroundColor: 'rgba(30, 41, 59, 0.6)',
      border: '1px solid rgba(148, 163, 184, 0.2)',
      marginBottom: '12px'
    },
    gaugeContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: '40px',
      padding: '24px',
      flexWrap: 'wrap'
    }
  };

  return (
    <CalculatorWrapper
      title="Sel/Taşkın Risk Değerlendirme"
      subtitle="ENV-P01 | Fiziksel İklim Riski Analizi"
      tabs={tabs}
      headerColor="#0ea5e9"
      showActions={false}
    >
      {({ activeTab, setActiveTab }) => (
        <>
          {/* Konum & Bina Tab */}
          {activeTab === 'input' && (
            <div>
              <CalculatorSection title="Taşkın Bölgesi" icon="🗺️">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                  <CalculatorSelect
                    label="AFAD Taşkın Bölgesi"
                    value={inputs.floodZone}
                    onChange={(v) => handleInputChange('floodZone', v)}
                    options={Object.entries(FLOOD_ZONES).map(([key, val]) => ({
                      value: key,
                      label: `${val.name} - ${val.description}`
                    }))}
                  />
                  <CalculatorSelect
                    label="Tarihsel Sel Olayları"
                    value={inputs.historicalEvents}
                    onChange={(v) => handleInputChange('historicalEvents', v)}
                    options={Object.entries(HISTORICAL_EVENTS).map(([key, val]) => ({
                      value: key,
                      label: val.name
                    }))}
                  />
                </div>
              </CalculatorSection>

              <CalculatorSection title="Su Kaynakları Yakınlığı" icon="💧">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                  <CalculatorSelect
                    label="Nehir/Dere Yakınlığı"
                    value={inputs.waterProximity}
                    onChange={(v) => handleInputChange('waterProximity', v)}
                    options={[
                      { value: 'river_close', label: '🏞️ Çok yakın (< 100m)' },
                      { value: 'river_medium', label: '🏞️ Yakın (100-500m)' },
                      { value: 'river_far', label: '🏞️ Uzak (> 500m)' },
                      { value: 'none', label: '🏔️ Nehir/dere yok' }
                    ]}
                  />
                  <CalculatorSelect
                    label="Deniz/Göl Yakınlığı"
                    value={inputs.coastProximity}
                    onChange={(v) => handleInputChange('coastProximity', v)}
                    options={[
                      { value: 'coast_close', label: '🌊 Kıyıda (< 200m)' },
                      { value: 'coast_medium', label: '🌊 Yakın (200-1000m)' },
                      { value: 'coast_far', label: '🌊 Uzak (> 1000m)' },
                      { value: 'none', label: '🏔️ Kıyı bölgesi değil' }
                    ]}
                  />
                </div>
              </CalculatorSection>

              <CalculatorSection title="Bina Özellikleri" icon="🏢">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                  <CalculatorSelect
                    label="Zemin Seviyesi"
                    value={inputs.elevation}
                    onChange={(v) => handleInputChange('elevation', v)}
                    options={Object.entries(ELEVATION_FACTORS).map(([key, val]) => ({
                      value: key,
                      label: `${val.name} - ${val.description}`
                    }))}
                  />
                  <CalculatorSelect
                    label="Drenaj Altyapısı"
                    value={inputs.drainageQuality}
                    onChange={(v) => handleInputChange('drainageQuality', v)}
                    options={Object.entries(DRAINAGE_QUALITY).map(([key, val]) => ({
                      value: key,
                      label: `${val.name} - ${val.description}`
                    }))}
                  />
                  <CalculatorInput
                    label="Bina Alanı"
                    value={inputs.buildingArea}
                    onChange={(v) => handleInputChange('buildingArea', v)}
                    type="number"
                    unit="m²"
                    placeholder="5000"
                  />
                  <CalculatorSelect
                    label="İklim Değişikliği Projeksiyonu"
                    value={inputs.climateProjection}
                    onChange={(v) => handleInputChange('climateProjection', v)}
                    options={Object.entries(CLIMATE_PROJECTIONS).map(([key, val]) => ({
                      value: key,
                      label: `${val.name} (2050)`
                    }))}
                  />
                </div>
              </CalculatorSection>

              <CalculatorSection title="Bina Güvenlik Özellikleri" icon="🛡️">
                <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '12px' }}>
                  Binanızda bulunan özellikleri seçin (yeşil: koruyucu, kırmızı: risk artırıcı)
                </div>
                <div style={styles.featureGrid}>
                  {Object.entries(BUILDING_FEATURES).map(([key, feature]) => {
                    const isPositive = feature.riskImpact < 0;
                    const isSelected = inputs.buildingFeatures.includes(key);
                    return (
                      <button
                        key={key}
                        onClick={() => handleFeatureToggle(key)}
                        style={styles.featureButton(isSelected, isPositive)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>{feature.name}</span>
                          <span style={{
                            color: isPositive ? '#22c55e' : '#ef4444',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}>
                            {feature.riskImpact > 0 ? '+' : ''}{feature.riskImpact}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </CalculatorSection>

              <div style={{ marginTop: '20px', textAlign: 'center' }}>
                <button
                  onClick={() => handleCalculate(setActiveTab)}
                  style={{
                    padding: '14px 40px',
                    background: 'linear-gradient(135deg, #0ea5e9, #06b6d4)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer'
                  }}
                >
                  Risk Analizi Yap
                </button>
              </div>
            </div>
          )}

          {/* Risk Analizi Tab */}
          {activeTab === 'results' && (
            <div>
              <CalculatorSection title="Genel Risk Skoru" icon="🎯">
                <div style={styles.gaugeContainer}>
                  <GaugeChart
                    value={results.currentRisk}
                    min={0}
                    max={100}
                    unit="%"
                    title="Mevcut Sel Riski"
                    colorStops={[
                      { value: 20, color: '#22c55e' },
                      { value: 40, color: '#84cc16' },
                      { value: 60, color: '#eab308' },
                      { value: 80, color: '#f97316' },
                      { value: 100, color: '#ef4444' }
                    ]}
                  />

                  <div style={{
                    padding: '24px',
                    borderRadius: '16px',
                    backgroundColor: `${results.riskColor}15`,
                    border: `2px solid ${results.riskColor}`,
                    textAlign: 'center',
                    minWidth: '180px'
                  }}>
                    <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '8px' }}>
                      Risk Seviyesi
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: '800', color: results.riskColor }}>
                      {results.riskLevel}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '8px' }}>
                      ESG Puanı: {results.score}/4
                    </div>
                  </div>

                  <div style={{
                    padding: '24px',
                    borderRadius: '16px',
                    backgroundColor: 'rgba(139, 92, 246, 0.15)',
                    border: '2px solid #8b5cf6',
                    textAlign: 'center',
                    minWidth: '180px'
                  }}>
                    <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '8px' }}>
                      2050 Projeksiyonu
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: '800', color: '#8b5cf6' }}>
                      {results.futureRisk}%
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '8px' }}>
                      {results.climate.name}
                    </div>
                  </div>
                </div>
              </CalculatorSection>

              <CalculatorSection title="Sel Tipi Bazlı Risk Dağılımı" icon="🌊">
                <div style={styles.riskTypeGrid}>
                  <div style={styles.riskTypeCard('#3b82f6')}>
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>💧</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>Pluvial Sel</div>
                    <div style={{ fontSize: '28px', fontWeight: '700', color: '#3b82f6' }}>
                      {results.pluvialRisk}%
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                      Yağmur/Yüzey Suyu
                    </div>
                  </div>
                  <div style={styles.riskTypeCard('#0ea5e9')}>
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>🏞️</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>Nehir Seli</div>
                    <div style={{ fontSize: '28px', fontWeight: '700', color: '#0ea5e9' }}>
                      {results.riverRisk}%
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                      Taşkın/Akarsu
                    </div>
                  </div>
                  <div style={styles.riskTypeCard('#06b6d4')}>
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>🌊</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>Kıyı Seli</div>
                    <div style={{ fontSize: '28px', fontWeight: '700', color: '#06b6d4' }}>
                      {results.coastalRisk}%
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                      Deniz Seviyesi
                    </div>
                  </div>
                </div>
              </CalculatorSection>

              <CalculatorSection title="Finansal Etki Analizi" icon="💰">
                <div style={styles.resultGrid}>
                  <ResultCard
                    title="Potansiyel Hasar"
                    value={`₺${results.potentialDamage.toLocaleString('tr-TR')}`}
                    subtitle="Maksimum kayıp senaryosu"
                    color="#ef4444"
                  />
                  <ResultCard
                    title="Yıllık Beklenen Kayıp"
                    value={`₺${results.annualExpectedLoss.toLocaleString('tr-TR')}`}
                    subtitle="Olasılık ağırlıklı"
                    color="#f59e0b"
                  />
                  <ResultCard
                    title="Önerilen Sigorta Primi"
                    value={`₺${results.insurancePremium.toLocaleString('tr-TR')}`}
                    subtitle="Yıllık tahmini prim"
                    color="#8b5cf6"
                  />
                  <ResultCard
                    title="Taşkın Bölgesi"
                    value={results.zone.name}
                    subtitle={`Sigorta faktörü: ${results.zone.insuranceFactor}x`}
                    color={results.zone.color}
                  />
                </div>
              </CalculatorSection>

              {results.currentRisk >= 60 && (
                <InfoBox type="warning" title="Yüksek Risk Uyarısı">
                  Bu bina yüksek sel riskine sahiptir. Risk azaltma önlemlerinin alınması ve
                  kapsamlı sel sigortası yaptırılması şiddetle önerilir. "Önlemler" sekmesinden
                  detaylı önerileri inceleyebilirsiniz.
                </InfoBox>
              )}
            </div>
          )}

          {/* Önlemler Tab */}
          {activeTab === 'mitigation' && (
            <div>
              <CalculatorSection title="Önerilen Risk Azaltma Önlemleri" icon="🛡️">
                {results.mitigationOptions.map((option, idx) => (
                  <div key={idx} style={styles.mitigationCard}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontSize: '15px', fontWeight: '600', color: '#e2e8f0', marginBottom: '8px' }}>
                          {option.name}
                        </div>
                        <div style={{ display: 'flex', gap: '16px', fontSize: '13px' }}>
                          <span style={{ color: '#94a3b8' }}>
                            Maliyet: <span style={{ color: '#f59e0b', fontWeight: '600' }}>
                              ₺{option.cost.toLocaleString('tr-TR')}
                            </span>
                          </span>
                          <span style={{ color: '#94a3b8' }}>
                            Risk Azaltma: <span style={{ color: '#22c55e', fontWeight: '600' }}>
                              -{option.riskReduction}%
                            </span>
                          </span>
                          <span style={{ color: '#94a3b8' }}>
                            Geri Ödeme: <span style={{ color: '#8b5cf6', fontWeight: '600' }}>
                              ~{option.roi} yıl
                            </span>
                          </span>
                        </div>
                      </div>
                      <div style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(34, 197, 94, 0.2)',
                        color: '#22c55e',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        Önerilir
                      </div>
                    </div>
                  </div>
                ))}

                {results.mitigationOptions.length === 0 && (
                  <InfoBox type="success" title="Tüm Önlemler Uygulanmış">
                    Binanızda mevcut tüm risk azaltma önlemleri uygulanmış görünüyor.
                  </InfoBox>
                )}
              </CalculatorSection>

              <CalculatorSection title="Acil Durum Planı Kontrol Listesi" icon="📋">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '12px' }}>
                  {[
                    'Sel acil durum planı oluşturulmuş',
                    'Tahliye rotaları belirlenmiş',
                    'Acil durum iletişim listesi güncel',
                    'Kritik ekipman envanteri yapılmış',
                    'Yedek güç kaynağı test edilmiş',
                    'Personel eğitimi verilmiş',
                    'Sel bariyerleri depolanmış',
                    'Sigorta poliçesi güncel'
                  ].map((item, idx) => (
                    <div key={idx} style={{
                      padding: '12px 16px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(30, 41, 59, 0.6)',
                      border: '1px solid rgba(148, 163, 184, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}>
                      <span style={{ fontSize: '16px' }}>☐</span>
                      <span style={{ fontSize: '13px', color: '#e2e8f0' }}>{item}</span>
                    </div>
                  ))}
                </div>
              </CalculatorSection>
            </div>
          )}

          {/* Sigorta Tab */}
          {activeTab === 'insurance' && (
            <div>
              <CalculatorSection title="Sigorta Analizi" icon="📋">
                <div style={styles.resultGrid}>
                  <ResultCard
                    title="Tavsiye Edilen Teminat"
                    value={`₺${results.potentialDamage.toLocaleString('tr-TR')}`}
                    subtitle="Minimum teminat tutarı"
                    color="#0ea5e9"
                  />
                  <ResultCard
                    title="Yıllık Prim Tahmini"
                    value={`₺${results.insurancePremium.toLocaleString('tr-TR')}`}
                    subtitle="Risk bazlı hesaplama"
                    color="#8b5cf6"
                  />
                  <ResultCard
                    title="Risk/Prim Oranı"
                    value={`${(results.insurancePremium / results.potentialDamage * 100).toFixed(2)}%`}
                    subtitle="Yıllık prim / teminat"
                    color="#22c55e"
                  />
                  <ResultCard
                    title="Bölge Faktörü"
                    value={`${results.zone.insuranceFactor}x`}
                    subtitle={results.zone.name}
                    color={results.zone.color}
                  />
                </div>
              </CalculatorSection>

              <CalculatorSection title="DASK ve Özel Sigortalar" icon="🏛️">
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                        <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Sigorta Türü</th>
                        <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Kapsam</th>
                        <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Sel Teminatı</th>
                        <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Öneri</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.1)' }}>
                        <td style={{ padding: '12px', color: '#e2e8f0' }}>DASK (Zorunlu)</td>
                        <td style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Deprem</td>
                        <td style={{ padding: '12px', textAlign: 'center' }}>
                          <span style={{ color: '#ef4444' }}>Kapsamaz</span>
                        </td>
                        <td style={{ padding: '12px', textAlign: 'center', color: '#f59e0b' }}>Zorunlu</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.1)' }}>
                        <td style={{ padding: '12px', color: '#e2e8f0' }}>Konut Sigortası</td>
                        <td style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Genel</td>
                        <td style={{ padding: '12px', textAlign: 'center' }}>
                          <span style={{ color: '#f59e0b' }}>Ek teminat</span>
                        </td>
                        <td style={{ padding: '12px', textAlign: 'center', color: '#22c55e' }}>Önerilir</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.1)' }}>
                        <td style={{ padding: '12px', color: '#e2e8f0' }}>İşyeri Sigortası</td>
                        <td style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Ticari</td>
                        <td style={{ padding: '12px', textAlign: 'center' }}>
                          <span style={{ color: '#f59e0b' }}>Ek teminat</span>
                        </td>
                        <td style={{ padding: '12px', textAlign: 'center', color: '#22c55e' }}>Önerilir</td>
                      </tr>
                      <tr>
                        <td style={{ padding: '12px', color: '#e2e8f0' }}>Sel Özel Poliçe</td>
                        <td style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Sel/Taşkın</td>
                        <td style={{ padding: '12px', textAlign: 'center' }}>
                          <span style={{ color: '#22c55e' }}>Tam kapsam</span>
                        </td>
                        <td style={{ padding: '12px', textAlign: 'center' }}>
                          {results.currentRisk >= 60 ? (
                            <span style={{ color: '#ef4444', fontWeight: '600' }}>Şiddetle Önerilir</span>
                          ) : results.currentRisk >= 40 ? (
                            <span style={{ color: '#f59e0b' }}>Önerilir</span>
                          ) : (
                            <span style={{ color: '#94a3b8' }}>Opsiyonel</span>
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CalculatorSection>

              <InfoBox type="info" title="Sigorta Tavsiyeleri">
                <ul style={{ margin: '8px 0 0 16px', color: '#94a3b8', fontSize: '13px' }}>
                  <li>Sel teminatı için poliçenizi kontrol edin - çoğu standart poliçe seli kapsamaz</li>
                  <li>Yüksek riskli bölgelerde sel özel poliçesi yaptırmanız önerilir</li>
                  <li>Bodrum katı olan binalarda su baskını teminatını artırın</li>
                  <li>İş kesintisi sigortası ekleyerek operasyonel riskleri de karşılayın</li>
                </ul>
              </InfoBox>
            </div>
          )}
        </>
      )}
    </CalculatorWrapper>
  );
};

export default FloodRiskCalculator;
