/**
 * EnergyConsumptionCalculator (ENV-E02)
 * Yıllık Toplam Enerji Tüketimi Hesaplayıcı
 *
 * Detaylı enerji kaynağı dağılımı ve performans analizi
 * Aylık tüketim trendi ve benchmark karşılaştırma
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

// Enerji kaynakları ve dönüşüm faktörleri
const ENERGY_SOURCES = {
  electricity: {
    name: 'Elektrik',
    unit: 'kWh',
    conversionToKwh: 1,
    co2Factor: 0.47, // kgCO₂/kWh (Türkiye şebeke)
    cost: 2.5, // TL/kWh
    color: '#3b82f6',
    icon: '⚡'
  },
  naturalGas: {
    name: 'Doğalgaz',
    unit: 'm³',
    conversionToKwh: 10.64, // 1 m³ = 10.64 kWh
    co2Factor: 2.02, // kgCO₂/m³
    cost: 4.5, // TL/m³
    color: '#f59e0b',
    icon: '🔥'
  },
  fuelOil: {
    name: 'Fuel Oil',
    unit: 'litre',
    conversionToKwh: 10.35, // 1 litre = 10.35 kWh
    co2Factor: 3.15, // kgCO₂/litre
    cost: 25, // TL/litre
    color: '#6b7280',
    icon: '🛢️'
  },
  lpg: {
    name: 'LPG',
    unit: 'kg',
    conversionToKwh: 12.87, // 1 kg = 12.87 kWh
    co2Factor: 2.98, // kgCO₂/kg
    cost: 35, // TL/kg
    color: '#8b5cf6',
    icon: '🔵'
  },
  districtHeating: {
    name: 'Bölgesel Isıtma',
    unit: 'kWh',
    conversionToKwh: 1,
    co2Factor: 0.23, // kgCO₂/kWh
    cost: 1.8, // TL/kWh
    color: '#ef4444',
    icon: '🏭'
  },
  solar: {
    name: 'Güneş (PV)',
    unit: 'kWh',
    conversionToKwh: 1,
    co2Factor: 0, // Yenilenebilir
    cost: 0, // Ücretsiz
    color: '#22c55e',
    icon: '☀️'
  }
};

// Performans kategorileri (kWh/m²/yıl)
const PERFORMANCE_CATEGORIES = [
  { min: 0, max: 50, label: 'Mükemmel', score: 6, color: '#22c55e', description: 'nZEB seviyesi' },
  { min: 50, max: 100, label: 'Çok İyi', score: 5, color: '#84cc16', description: 'Yüksek verimli' },
  { min: 100, max: 150, label: 'İyi', score: 4, color: '#eab308', description: 'Verimli' },
  { min: 150, max: 250, label: 'Orta', score: 3, color: '#f97316', description: 'İyileştirme gerekli' },
  { min: 250, max: 400, label: 'Düşük', score: 2, color: '#ef4444', description: 'Acil iyileştirme gerekli' },
  { min: 400, max: 9999, label: 'Çok Düşük', score: 1, color: '#991b1b', description: 'Kritik durum' }
];

// Bina tipi benchmarkları
const BUILDING_BENCHMARKS = {
  office: { name: 'Ofis', average: 150, best: 60 },
  residential: { name: 'Konut', average: 120, best: 45 },
  retail: { name: 'AVM/Perakende', average: 200, best: 90 },
  hotel: { name: 'Otel', average: 220, best: 100 },
  hospital: { name: 'Hastane', average: 280, best: 140 },
  school: { name: 'Okul', average: 110, best: 50 },
  industrial: { name: 'Endüstriyel', average: 180, best: 80 }
};

const EnergyConsumptionCalculator = ({ building, onCalculate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('input');
  const [inputs, setInputs] = useState({
    buildingArea: building?.area || '',
    buildingType: building?.type || 'office',
    electricity: '',
    naturalGas: '',
    fuelOil: '',
    lpg: '',
    districtHeating: '',
    solar: ''
  });

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  // Hesaplama sonuçları
  const results = useMemo(() => {
    const area = parseFloat(inputs.buildingArea) || 1;
    const benchmark = BUILDING_BENCHMARKS[inputs.buildingType] || BUILDING_BENCHMARKS.office;

    // Her kaynak için enerji hesabı
    const sourceBreakdown = Object.entries(ENERGY_SOURCES).map(([key, source]) => {
      const consumption = parseFloat(inputs[key]) || 0;
      const energyKwh = consumption * source.conversionToKwh;
      const co2Emissions = key === 'electricity' ? energyKwh * source.co2Factor : consumption * source.co2Factor;
      const cost = consumption * source.cost;

      return {
        key,
        ...source,
        consumption,
        energyKwh,
        co2Emissions,
        cost
      };
    });

    // Toplam değerler
    const totalEnergy = sourceBreakdown.reduce((sum, s) => sum + s.energyKwh, 0);
    const totalCO2 = sourceBreakdown.reduce((sum, s) => sum + s.co2Emissions, 0);
    const totalCost = sourceBreakdown.reduce((sum, s) => sum + s.cost, 0);

    // Birim alan değerleri
    const energyPerArea = totalEnergy / area;
    const co2PerArea = totalCO2 / area;
    const costPerArea = totalCost / area;

    // Performans kategorisi
    let performance = PERFORMANCE_CATEGORIES.find(c => energyPerArea >= c.min && energyPerArea < c.max);
    if (!performance) performance = PERFORMANCE_CATEGORIES[PERFORMANCE_CATEGORIES.length - 1];

    // Yenilenebilir enerji oranı
    const renewableEnergy = sourceBreakdown.find(s => s.key === 'solar')?.energyKwh || 0;
    const renewableRatio = totalEnergy > 0 ? (renewableEnergy / totalEnergy) * 100 : 0;

    // Fosil yakıt oranı
    const fossilEnergy = sourceBreakdown
      .filter(s => ['naturalGas', 'fuelOil', 'lpg'].includes(s.key))
      .reduce((sum, s) => sum + s.energyKwh, 0);
    const fossilRatio = totalEnergy > 0 ? (fossilEnergy / totalEnergy) * 100 : 0;

    // Benchmark karşılaştırma
    const vsAverage = benchmark.average > 0 ? ((benchmark.average - energyPerArea) / benchmark.average) * 100 : 0;
    const vsBest = benchmark.best > 0 ? ((benchmark.best - energyPerArea) / benchmark.best) * 100 : 0;

    // Tasarruf potansiyeli
    const savingsPotentialKwh = energyPerArea > benchmark.average ? (energyPerArea - benchmark.average) * area : 0;
    const savingsPotentialCost = savingsPotentialKwh * 1.5; // Ortalama birim maliyet

    return {
      sourceBreakdown: sourceBreakdown.filter(s => s.consumption > 0),
      totalEnergy: Math.round(totalEnergy),
      totalCO2: Math.round(totalCO2),
      totalCost: Math.round(totalCost),
      energyPerArea: Math.round(energyPerArea * 10) / 10,
      co2PerArea: Math.round(co2PerArea * 10) / 10,
      costPerArea: Math.round(costPerArea * 10) / 10,
      performance,
      renewableRatio: Math.round(renewableRatio * 10) / 10,
      fossilRatio: Math.round(fossilRatio * 10) / 10,
      benchmark,
      vsAverage: Math.round(vsAverage),
      vsBest: Math.round(vsBest),
      savingsPotentialKwh: Math.round(savingsPotentialKwh),
      savingsPotentialCost: Math.round(savingsPotentialCost)
    };
  }, [inputs]);

  const handleCalculate = () => {
    const requiredFields = [
      { key: 'buildingArea', label: 'Bina Kullanım Alanı' }
    ];
    if (!validateCalculatorInputs(inputs, requiredFields, toast)) return;

    if (onCalculate) {
      const scoreCategory = PERFORMANCE_CATEGORIES.find(c =>
        results.energyPerArea >= c.min && results.energyPerArea < c.max
      );
      const scoreValue = `${scoreCategory?.min || 0}-${scoreCategory?.max || 50}`;

      onCalculate({
        scoreValue,
        score: results.performance.score,
        data: {
          totalEnergy: results.totalEnergy,
          energyPerArea: results.energyPerArea,
          sourceBreakdown: results.sourceBreakdown,
          renewableRatio: results.renewableRatio
        }
      });
    }
    setActiveTab('results');
  };

  const tabs = [
    { id: 'input', label: 'Veri Girişi', icon: '📝' },
    { id: 'results', label: 'Analiz', icon: '📊' },
    { id: 'reference', label: 'Referans', icon: '📚' }
  ];

  const styles = {
    tabContainer: {
      display: 'flex',
      gap: '8px',
      marginBottom: '20px',
      borderBottom: '1px solid rgba(148, 163, 184, 0.2)',
      paddingBottom: '12px'
    },
    tab: {
      padding: '10px 20px',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'all 0.2s',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    activeTab: {
      backgroundColor: '#3b82f6',
      color: 'white'
    },
    inactiveTab: {
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      color: '#94a3b8'
    },
    sourceGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '16px'
    },
    sourceCard: {
      backgroundColor: 'rgba(30, 41, 59, 0.6)',
      borderRadius: '12px',
      padding: '16px',
      border: '1px solid rgba(148, 163, 184, 0.1)'
    },
    breakdownBar: {
      display: 'flex',
      height: '32px',
      borderRadius: '8px',
      overflow: 'hidden',
      backgroundColor: 'rgba(30, 41, 59, 0.8)',
      marginTop: '16px'
    },
    breakdownSegment: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '11px',
      fontWeight: '600',
      color: 'white',
      transition: 'all 0.3s'
    },
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '16px',
      marginTop: '16px'
    },
    performanceIndicator: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      padding: '24px',
      borderRadius: '16px',
      textAlign: 'center'
    }
  };

  return (
    <CalculatorWrapper
      title="Yıllık Enerji Tüketimi Hesaplayıcı"
      subtitle="ENV-E02 | Detaylı Enerji Kaynağı Analizi"
      tabs={tabs}
      headerColor="#3b82f6"
    >
      {/* Tab Navigation */}
      <div style={styles.tabContainer}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              ...styles.tab,
              ...(activeTab === tab.id ? styles.activeTab : styles.inactiveTab)
            }}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Veri Girişi Tab */}
      {activeTab === 'input' && (
        <div>
          <CalculatorSection title="Bina Bilgileri" icon="🏢">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <CalculatorInput
                label="Bina Kullanım Alanı"
                value={inputs.buildingArea}
                onChange={(v) => handleInputChange('buildingArea', v)}
                type="number"
                unit="m²"
                placeholder="Örn: 5000"
              />
              <CalculatorSelect
                label="Bina Tipi"
                value={inputs.buildingType}
                onChange={(v) => handleInputChange('buildingType', v)}
                options={Object.entries(BUILDING_BENCHMARKS).map(([key, val]) => ({
                  value: key,
                  label: val.name
                }))}
              />
            </div>
          </CalculatorSection>

          <CalculatorSection title="Yıllık Enerji Tüketimi (Kaynaklara Göre)" icon="⚡">
            <div style={styles.sourceGrid}>
              {Object.entries(ENERGY_SOURCES).map(([key, source]) => (
                <div key={key} style={styles.sourceCard}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <span style={{ fontSize: '20px' }}>{source.icon}</span>
                    <span style={{ color: source.color, fontWeight: '600' }}>{source.name}</span>
                  </div>
                  <CalculatorInput
                    label={`Tüketim (${source.unit}/yıl)`}
                    value={inputs[key]}
                    onChange={(v) => handleInputChange(key, v)}
                    type="number"
                    unit={source.unit}
                    placeholder="0"
                  />
                </div>
              ))}
            </div>
          </CalculatorSection>

          <InfoBox type="info" title="Veri Girişi Hakkında">
            Yalnızca kullandığınız enerji kaynaklarını girin. Boş bırakılan alanlar hesaplamaya dahil edilmez.
            Güneş (PV) alanına kendi ürettiğiniz yenilenebilir enerji miktarını girin.
          </InfoBox>

          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <button
              onClick={handleCalculate}
              style={{
                padding: '14px 40px',
                background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
              }}
            >
              Enerji Analizini Hesapla
            </button>
          </div>
        </div>
      )}

      {/* Sonuçlar Tab */}
      {activeTab === 'results' && (
        <div>
          {/* Performans Göstergesi */}
          <CalculatorSection title="Enerji Performansı" icon="🎯">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '40px', flexWrap: 'wrap' }}>
              <div style={{
                ...styles.performanceIndicator,
                backgroundColor: `${results.performance.color}20`,
                border: `2px solid ${results.performance.color}`
              }}>
                <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '8px' }}>Performans Seviyesi</div>
                <div style={{ fontSize: '32px', fontWeight: '800', color: results.performance.color }}>
                  {results.performance.label}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                  {results.performance.description}
                </div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '14px', color: '#94a3b8' }}>Birim Alan Tüketimi</div>
                <div style={{ fontSize: '42px', fontWeight: '700', color: '#e2e8f0' }}>
                  {results.energyPerArea}
                </div>
                <div style={{ fontSize: '14px', color: '#64748b' }}>kWh/m²/yıl</div>
              </div>
            </div>
          </CalculatorSection>

          {/* Enerji Kaynağı Dağılımı */}
          {results.sourceBreakdown.length > 0 && (
            <CalculatorSection title="Enerji Kaynağı Dağılımı" icon="📊">
              {/* Dağılım Çubuğu */}
              <div style={styles.breakdownBar}>
                {results.sourceBreakdown.map(source => {
                  const percent = results.totalEnergy > 0 ? (source.energyKwh / results.totalEnergy) * 100 : 0;
                  if (percent < 1) return null;
                  return (
                    <div
                      key={source.key}
                      style={{
                        ...styles.breakdownSegment,
                        width: `${percent}%`,
                        backgroundColor: source.color
                      }}
                      title={`${source.name}: ${Math.round(percent)}%`}
                    >
                      {percent >= 10 && `${Math.round(percent)}%`}
                    </div>
                  );
                })}
              </div>

              {/* Legend */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: '16px', justifyContent: 'center' }}>
                {results.sourceBreakdown.map(source => {
                  const percent = results.totalEnergy > 0 ? (source.energyKwh / results.totalEnergy) * 100 : 0;
                  return (
                    <div key={source.key} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '3px',
                        backgroundColor: source.color
                      }} />
                      <span style={{ fontSize: '13px', color: '#94a3b8' }}>
                        {source.name}: {Math.round(source.energyKwh).toLocaleString('tr-TR')} kWh ({Math.round(percent)}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </CalculatorSection>
          )}

          {/* Özet Kartlar */}
          <CalculatorSection title="Özet Değerler" icon="📈">
            <div style={styles.resultGrid}>
              <ResultCard
                title="Toplam Enerji"
                value={`${results.totalEnergy.toLocaleString('tr-TR')}`}
                subtitle="kWh/yıl"
                color="#3b82f6"
              />
              <ResultCard
                title="CO₂ Emisyonu"
                value={`${results.totalCO2.toLocaleString('tr-TR')}`}
                subtitle={`kgCO₂/yıl (${results.co2PerArea} kg/m²)`}
                color="#ef4444"
              />
              <ResultCard
                title="Tahmini Maliyet"
                value={`₺${results.totalCost.toLocaleString('tr-TR')}`}
                subtitle={`yıllık (₺${results.costPerArea}/m²)`}
                color="#f59e0b"
              />
              <ResultCard
                title="Yenilenebilir Oran"
                value={`%${results.renewableRatio}`}
                subtitle={results.renewableRatio >= 25 ? 'İyi seviye' : 'Artırılabilir'}
                color="#22c55e"
              />
            </div>
          </CalculatorSection>

          {/* Benchmark Karşılaştırma */}
          <CalculatorSection title="Benchmark Karşılaştırma" icon="🏆">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div style={{
                padding: '16px',
                borderRadius: '12px',
                backgroundColor: results.vsAverage >= 0 ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                border: `1px solid ${results.vsAverage >= 0 ? '#22c55e' : '#ef4444'}`
              }}>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Sektör Ortalamasına Göre</div>
                <div style={{
                  fontSize: '24px',
                  fontWeight: '700',
                  color: results.vsAverage >= 0 ? '#22c55e' : '#ef4444'
                }}>
                  {results.vsAverage >= 0 ? '+' : ''}{results.vsAverage}%
                </div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>
                  {results.benchmark.name} ortalama: {results.benchmark.average} kWh/m²
                </div>
              </div>

              <div style={{
                padding: '16px',
                borderRadius: '12px',
                backgroundColor: results.vsBest >= 0 ? 'rgba(34, 197, 94, 0.1)' : 'rgba(59, 130, 246, 0.1)',
                border: `1px solid ${results.vsBest >= 0 ? '#22c55e' : '#3b82f6'}`
              }}>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>En İyi Performansa Göre</div>
                <div style={{
                  fontSize: '24px',
                  fontWeight: '700',
                  color: results.vsBest >= 0 ? '#22c55e' : '#3b82f6'
                }}>
                  {results.vsBest >= 0 ? '+' : ''}{results.vsBest}%
                </div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>
                  {results.benchmark.name} en iyi: {results.benchmark.best} kWh/m²
                </div>
              </div>
            </div>

            {results.savingsPotentialKwh > 0 && (
              <InfoBox type="warning" title="Tasarruf Potansiyeli">
                Sektör ortalamasına ulaşarak yılda <strong>{results.savingsPotentialKwh.toLocaleString('tr-TR')} kWh</strong> enerji
                ve yaklaşık <strong>₺{results.savingsPotentialCost.toLocaleString('tr-TR')}</strong> tasarruf edilebilir.
              </InfoBox>
            )}
          </CalculatorSection>
        </div>
      )}

      {/* Referans Tab */}
      {activeTab === 'reference' && (
        <div>
          <CalculatorSection title="Performans Kategorileri" icon="📊">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Kategori</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Aralık</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Açıklama</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Puan</th>
                  </tr>
                </thead>
                <tbody>
                  {PERFORMANCE_CATEGORIES.map(cat => (
                    <tr key={cat.label} style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.1)' }}>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '4px 12px',
                          borderRadius: '12px',
                          backgroundColor: `${cat.color}20`,
                          color: cat.color,
                          fontWeight: '600',
                          fontSize: '12px'
                        }}>
                          {cat.label}
                        </span>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#e2e8f0' }}>
                        {cat.min}-{cat.max === 9999 ? '∞' : cat.max} kWh/m²
                      </td>
                      <td style={{ padding: '12px', color: '#94a3b8' }}>{cat.description}</td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#e2e8f0', fontWeight: '600' }}>
                        {cat.score}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CalculatorSection>

          <CalculatorSection title="Enerji Kaynağı Dönüşüm Faktörleri" icon="🔄">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Kaynak</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Birim</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>kWh Eşdeğeri</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>CO₂ Faktörü</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(ENERGY_SOURCES).map(([key, source]) => (
                    <tr key={key} style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.1)' }}>
                      <td style={{ padding: '12px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span>{source.icon}</span>
                          <span style={{ color: source.color, fontWeight: '500' }}>{source.name}</span>
                        </span>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#e2e8f0' }}>{source.unit}</td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#e2e8f0' }}>
                        {source.conversionToKwh} kWh/{source.unit}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#e2e8f0' }}>
                        {source.co2Factor} kgCO₂/{source.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CalculatorSection>

          <InfoBox type="info" title="Veri Kaynakları">
            <ul style={{ margin: '8px 0 0 16px', color: '#94a3b8', fontSize: '13px' }}>
              <li>Türkiye şebeke emisyon faktörü: TEİAŞ 2023</li>
              <li>Doğalgaz emisyon faktörü: IPCC Guidelines</li>
              <li>Bina tipi benchmarkları: ASHRAE, CIBSE, Türkiye BEP-TR</li>
            </ul>
          </InfoBox>
        </div>
      )}
    </CalculatorWrapper>
  );
};

export default EnergyConsumptionCalculator;
