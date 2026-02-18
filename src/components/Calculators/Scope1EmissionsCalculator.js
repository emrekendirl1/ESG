/**
 * Scope1EmissionsCalculator (ENV-C02)
 * Kapsam 1 Emisyon Hesaplayıcı
 *
 * Doğrudan sera gazı emisyonlarını hesaplar:
 * - Yakıt yanması (doğalgaz, fuel oil, dizel, LPG)
 * - Soğutucu gaz kaçakları (GWP bazlı)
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

// Emisyon faktörleri (kgCO₂/birim)
const EMISSION_FACTORS = {
  naturalGas: { value: 2.02, unit: 'm³', label: 'Doğalgaz' },
  fuelOil: { value: 3.15, unit: 'litre', label: 'Fuel Oil' },
  diesel: { value: 2.68, unit: 'litre', label: 'Dizel' },
  lpg: { value: 2.98, unit: 'kg', label: 'LPG' }
};

// Soğutucu gazlar ve GWP değerleri
const REFRIGERANTS = [
  { id: 'R-410A', gwp: 2088, label: 'R-410A (GWP: 2.088)' },
  { id: 'R-32', gwp: 675, label: 'R-32 (GWP: 675)' },
  { id: 'R-134a', gwp: 1430, label: 'R-134a (GWP: 1.430)' },
  { id: 'R-407C', gwp: 1774, label: 'R-407C (GWP: 1.774)' },
  { id: 'R-404A', gwp: 3922, label: 'R-404A (GWP: 3.922)' },
  { id: 'R-22', gwp: 1810, label: 'R-22 (GWP: 1.810)' },
  { id: 'R-290', gwp: 3, label: 'R-290 Propan (GWP: 3)' },
  { id: 'R-744', gwp: 1, label: 'R-744 CO₂ (GWP: 1)' }
];

// Performans kategorileri (kgCO₂e/m²/yıl)
const PERFORMANCE_CATEGORIES = [
  { max: 5, label: 'Mükemmel', score: 5, color: '#1B5E20', description: 'Çok düşük doğrudan emisyon - muhtemelen ısı pompası veya elektrik sistemi' },
  { max: 15, label: 'Çok İyi', score: 4, color: '#28A745', description: 'Düşük fosil yakıt kullanımı, verimli operasyonlar' },
  { max: 30, label: 'İyi', score: 3, color: '#8BC34A', description: 'Orta düzey fosil yakıt tüketimi' },
  { max: 50, label: 'Orta', score: 2, color: '#FFC107', description: 'Standart fosil yakıt tüketimi, iyileştirme mümkün' },
  { max: 80, label: 'Düşük', score: 1, color: '#FF9800', description: 'Yüksek fosil yakıt bağımlılığı, aksiyon gerekli' },
  { max: Infinity, label: 'Çok Düşük', score: 0, color: '#DC3545', description: 'Çok yüksek emisyonlar, acil müdahale gerekli' }
];

// Bina tipi benchmarkları
const BUILDING_BENCHMARKS = {
  residential: { label: 'Konut (Gazlı Isıtma)', typical: [15, 35], good: 15 },
  office: { label: 'Ofis (Gazlı Isıtma)', typical: [10, 25], good: 10 },
  mall: { label: 'AVM', typical: [5, 20], good: 8 },
  hotel: { label: 'Otel', typical: [15, 40], good: 15 },
  hospital: { label: 'Hastane', typical: [25, 60], good: 25 },
  restaurant: { label: 'Restoran', typical: [30, 80], good: 30 },
  warehouse: { label: 'Depo (Isıtmasız)', typical: [0, 3], good: 1 }
};

const Scope1EmissionsCalculator = ({ building, initialData, onCalculate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('input');
  const [formData, setFormData] = useState(initialData || {
    buildingArea: building?.area || '',
    buildingType: building?.type || 'office',
    naturalGas: '',
    fuelOil: '',
    diesel: '',
    lpg: ''
  });

  const [refrigerantSystems, setRefrigerantSystems] = useState(initialData?.refrigerantSystems || []);
  const [newRefrigerant, setNewRefrigerant] = useState({
    type: 'R-410A',
    charge: '',
    leakRate: 5
  });

  // Hesaplamalar
  const calculations = useMemo(() => {
    const buildingArea = parseFloat(formData.buildingArea) || 0;

    if (buildingArea === 0) {
      return null;
    }

    // Yakıt emisyonları (kgCO₂e)
    const fuelEmissions = {
      naturalGas: (parseFloat(formData.naturalGas) || 0) * EMISSION_FACTORS.naturalGas.value,
      fuelOil: (parseFloat(formData.fuelOil) || 0) * EMISSION_FACTORS.fuelOil.value,
      diesel: (parseFloat(formData.diesel) || 0) * EMISSION_FACTORS.diesel.value,
      lpg: (parseFloat(formData.lpg) || 0) * EMISSION_FACTORS.lpg.value
    };

    // Soğutucu gaz emisyonları (kgCO₂e)
    const refrigerantEmissions = refrigerantSystems.reduce((sum, system) => {
      const refrigerant = REFRIGERANTS.find(r => r.id === system.type);
      const gwp = refrigerant?.gwp || 0;
      const leakage = system.charge * (system.leakRate / 100);
      return sum + (leakage * gwp);
    }, 0);

    // Toplam emisyonlar
    const totalFuelEmissions = Object.values(fuelEmissions).reduce((sum, val) => sum + val, 0);
    const totalEmissionsKg = totalFuelEmissions + refrigerantEmissions;
    const totalEmissionsTon = totalEmissionsKg / 1000;
    const emissionIntensity = totalEmissionsKg / buildingArea;

    // Performans kategorisi belirleme
    let category = PERFORMANCE_CATEGORIES[PERFORMANCE_CATEGORIES.length - 1];
    for (const cat of PERFORMANCE_CATEGORIES) {
      if (emissionIntensity <= cat.max) {
        category = cat;
        break;
      }
    }

    // Kaynak dökümü
    const sources = [
      { name: 'Doğalgaz', value: fuelEmissions.naturalGas, icon: '🔥' },
      { name: 'Fuel Oil', value: fuelEmissions.fuelOil, icon: '🛢️' },
      { name: 'Dizel', value: fuelEmissions.diesel, icon: '⛽' },
      { name: 'LPG', value: fuelEmissions.lpg, icon: '💨' },
      { name: 'Soğutucu Gaz Kaçağı', value: refrigerantEmissions, icon: '❄️' }
    ].filter(source => source.value > 0);

    // Benchmark karşılaştırma
    const benchmark = BUILDING_BENCHMARKS[formData.buildingType] || BUILDING_BENCHMARKS.office;
    let benchmarkStatus = 'poor';
    if (emissionIntensity < benchmark.good) {
      benchmarkStatus = 'excellent';
    } else if (emissionIntensity < benchmark.typical[1]) {
      benchmarkStatus = 'above-target';
    }

    return {
      totalEmissionsKg,
      totalEmissionsTon,
      emissionIntensity,
      category,
      sources,
      totalSources: totalEmissionsKg,
      benchmark,
      benchmarkStatus,
      fuelEmissions,
      refrigerantEmissions
    };
  }, [formData, refrigerantSystems]);

  const handleCalculate = () => {
    if (!validateCalculatorInputs(formData, [
      { key: 'buildingArea', label: 'Bina Alanı (m²)' }
    ], toast)) return;

    if (!calculations) return;

    const result = {
      scoreValue: calculations.category.score,
      score: calculations.category.label,
      data: {
        ...formData,
        refrigerantSystems,
        totalEmissions: calculations.totalEmissionsTon,
        emissionIntensity: calculations.emissionIntensity,
        category: calculations.category.label
      }
    };

    onCalculate?.(result);
    setActiveTab('results');
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addRefrigerant = () => {
    if (!newRefrigerant.charge || parseFloat(newRefrigerant.charge) <= 0) return;

    const refrigerant = REFRIGERANTS.find(r => r.id === newRefrigerant.type);
    setRefrigerantSystems(prev => [...prev, {
      type: newRefrigerant.type,
      label: refrigerant?.label,
      gwp: refrigerant?.gwp,
      charge: parseFloat(newRefrigerant.charge),
      leakRate: parseFloat(newRefrigerant.leakRate) || 5
    }]);

    setNewRefrigerant({ type: 'R-410A', charge: '', leakRate: 5 });
  };

  const removeRefrigerant = (index) => {
    setRefrigerantSystems(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <CalculatorWrapper
      title="Kapsam 1 Emisyon Hesaplayıcı"
      subtitle="ENV-C02 - Doğrudan Sera Gazı Emisyonları"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      tabs={['input', 'results', 'benchmark']}
      tabLabels={['Veri Girişi', 'Sonuçlar', 'Benchmark']}
    >
      {activeTab === 'input' && (
        <div>
          <CalculatorSection title="Bina Bilgileri">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <CalculatorInput
                label="Bina Alanı (m²)"
                type="number"
                value={formData.buildingArea}
                onChange={(e) => handleInputChange('buildingArea', e.target.value)}
                placeholder="örn: 10000"
              />
              <CalculatorSelect
                label="Bina Tipi"
                value={formData.buildingType}
                onChange={(e) => handleInputChange('buildingType', e.target.value)}
                options={Object.entries(BUILDING_BENCHMARKS).map(([key, val]) => ({
                  value: key,
                  label: val.label
                }))}
              />
            </div>
            <InfoBox style={{ marginTop: '16px' }}>
              <strong>Kapsam 1 Tanımı:</strong> Kuruluşunuzun sahip olduğu veya kontrol ettiği kaynaklardan
              doğrudan emisyonlar - yakıt yanması ve soğutucu gaz kaçakları dahil.
            </InfoBox>
          </CalculatorSection>

          <CalculatorSection title="Yakıt Tüketimi">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              {Object.entries(EMISSION_FACTORS).map(([key, factor]) => (
                <CalculatorInput
                  key={key}
                  label={`${factor.label} (${factor.unit}/yıl)`}
                  type="number"
                  value={formData[key]}
                  onChange={(e) => handleInputChange(key, e.target.value)}
                  placeholder="0"
                  helperText={`Emisyon Faktörü: ${factor.value} kgCO₂/${factor.unit}`}
                />
              ))}
            </div>
          </CalculatorSection>

          <CalculatorSection title="Soğutucu Gaz Kaçakları">
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: '12px', alignItems: 'end' }}>
              <CalculatorSelect
                label="Soğutucu Tipi"
                value={newRefrigerant.type}
                onChange={(e) => setNewRefrigerant(prev => ({ ...prev, type: e.target.value }))}
                options={REFRIGERANTS.map(r => ({ value: r.id, label: r.label }))}
              />
              <CalculatorInput
                label="Şarj (kg)"
                type="number"
                value={newRefrigerant.charge}
                onChange={(e) => setNewRefrigerant(prev => ({ ...prev, charge: e.target.value }))}
                placeholder="örn: 50"
              />
              <CalculatorInput
                label="Kaçak Oranı (%/yıl)"
                type="number"
                value={newRefrigerant.leakRate}
                onChange={(e) => setNewRefrigerant(prev => ({ ...prev, leakRate: e.target.value }))}
                placeholder="5"
              />
              <button
                onClick={addRefrigerant}
                style={{
                  padding: '12px 16px',
                  background: '#28A745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  marginBottom: '4px'
                }}
              >
                + Ekle
              </button>
            </div>

            {refrigerantSystems.length > 0 && (
              <div style={{ marginTop: '16px' }}>
                {refrigerantSystems.map((system, index) => {
                  const leakage = system.charge * (system.leakRate / 100);
                  const emissions = leakage * system.gwp / 1000;
                  return (
                    <div key={index} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 16px',
                      background: 'rgba(40, 167, 69, 0.1)',
                      borderRadius: '8px',
                      borderLeft: '4px solid #28A745',
                      marginBottom: '8px'
                    }}>
                      <div>
                        <strong style={{ color: '#e2e8f0' }}>{system.type}</strong>
                        <span style={{ color: '#94a3b8', marginLeft: '8px' }}>(GWP: {system.gwp?.toLocaleString('tr-TR')})</span>
                        <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                          Şarj: {system.charge} kg | Kaçak: %{system.leakRate} |
                          Kaçak: {leakage.toFixed(2)} kg/yıl |
                          Emisyon: {emissions.toFixed(2)} tCO₂e/yıl
                        </div>
                      </div>
                      <button
                        onClick={() => removeRefrigerant(index)}
                        style={{
                          padding: '6px 12px',
                          background: '#DC3545',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        Kaldır
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <InfoBox type="warning" style={{ marginTop: '16px' }}>
              <strong>⚠️ Not:</strong> Soğutucu gaz kaçakları, yüksek GWP değerleri nedeniyle Kapsam 1 emisyonlarına
              önemli ölçüde katkıda bulunabilir. Düzenli bakım ve kaçak tespiti kritik öneme sahiptir.
            </InfoBox>
          </CalculatorSection>

          <button
            onClick={handleCalculate}
            disabled={!formData.buildingArea}
            style={{
              width: '100%',
              padding: '16px',
              background: formData.buildingArea ? 'linear-gradient(135deg, #667eea, #764ba2)' : '#64748b',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: formData.buildingArea ? 'pointer' : 'not-allowed',
              marginTop: '16px'
            }}
          >
            🔄 Emisyonları Hesapla
          </button>
        </div>
      )}

      {activeTab === 'results' && calculations && (
        <div>
          {/* Özet Kartları */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div style={{
              background: 'linear-gradient(135deg, #667eea, #764ba2)',
              borderRadius: '12px',
              padding: '20px',
              color: 'white'
            }}>
              <div style={{ fontSize: '13px', opacity: 0.8, marginBottom: '8px' }}>Toplam Kapsam 1 Emisyon</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>
                {calculations.totalEmissionsTon.toFixed(2)}
                <span style={{ fontSize: '14px', marginLeft: '8px', opacity: 0.8 }}>tCO₂e/yıl</span>
              </div>
            </div>
            <ResultCard
              label="Emisyon Yoğunluğu"
              value={calculations.emissionIntensity.toFixed(2)}
              unit="kgCO₂e/m²/yıl"
            />
            <ResultCard
              label="Performans Puanı"
              value={calculations.category.score}
              unit="/5"
              highlight={true}
            />
          </div>

          {/* Gauge */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <GaugeChart
              value={Math.min(calculations.emissionIntensity, 100)}
              maxValue={100}
              label="Emisyon Yoğunluğu"
              unit="kgCO₂e/m²"
              color={calculations.category.color}
              reverse={true}
            />
            <div style={{
              display: 'inline-block',
              padding: '12px 24px',
              borderRadius: '25px',
              backgroundColor: calculations.category.color,
              color: 'white',
              fontWeight: 'bold',
              fontSize: '16px',
              marginTop: '16px'
            }}>
              {calculations.category.label}
            </div>
            <p style={{ color: '#94a3b8', marginTop: '12px' }}>
              {calculations.category.description}
            </p>
          </div>

          {/* Kaynak Dökümü */}
          <CalculatorSection title="Kaynağa Göre Emisyonlar">
            {calculations.sources.map((source, index) => (
              <div key={index} style={{ marginBottom: '16px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '4px',
                  color: '#e2e8f0'
                }}>
                  <span>{source.icon} {source.name}</span>
                  <span>
                    {(source.value / 1000).toFixed(2)} tCO₂e
                    ({((source.value / calculations.totalSources) * 100).toFixed(1)}%)
                  </span>
                </div>
                <div style={{
                  background: '#1e293b',
                  height: '24px',
                  borderRadius: '12px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${(source.value / calculations.totalSources) * 100}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #667eea, #764ba2)',
                    borderRadius: '12px',
                    transition: 'width 0.5s ease'
                  }} />
                </div>
              </div>
            ))}
          </CalculatorSection>
        </div>
      )}

      {activeTab === 'benchmark' && (
        <div>
          <CalculatorSection title="Sektör Benchmarkları (kgCO₂e/m²/yıl)">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #334155' }}>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Bina Tipi</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Tipik Aralık</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>İyi Performans</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Sizin Değeriniz</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(BUILDING_BENCHMARKS).map(([key, benchmark]) => {
                  const isCurrentType = key === formData.buildingType;
                  const intensity = calculations?.emissionIntensity || 0;
                  let status = '';
                  if (isCurrentType && calculations) {
                    if (intensity < benchmark.good) {
                      status = '✅ Mükemmel';
                    } else if (intensity < benchmark.typical[1]) {
                      status = '⚠️ Hedefin Üstünde';
                    } else {
                      status = '❌ Düşük';
                    }
                  }

                  return (
                    <tr key={key} style={{
                      borderBottom: '1px solid #334155',
                      backgroundColor: isCurrentType ? 'rgba(102, 126, 234, 0.1)' : 'transparent'
                    }}>
                      <td style={{ padding: '12px', color: '#e2e8f0', fontWeight: isCurrentType ? 'bold' : 'normal' }}>
                        {benchmark.label}
                      </td>
                      <td style={{ padding: '12px', color: '#94a3b8' }}>
                        {benchmark.typical[0]} - {benchmark.typical[1]}
                      </td>
                      <td style={{ padding: '12px', color: '#28A745' }}>
                        &lt; {benchmark.good}
                      </td>
                      <td style={{ padding: '12px', color: isCurrentType ? '#e2e8f0' : '#64748b' }}>
                        {isCurrentType && calculations ? `${intensity.toFixed(2)} ${status}` : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CalculatorSection>

          <CalculatorSection title="Performans Aralıkları">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #334155' }}>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Aralık (kgCO₂e/m²)</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Kategori</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Puan</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Açıklama</th>
                </tr>
              </thead>
              <tbody>
                {PERFORMANCE_CATEGORIES.map((cat, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '12px', color: '#e2e8f0' }}>
                      {index === 0 ? `0 - ${cat.max}` :
                       cat.max === Infinity ? `${PERFORMANCE_CATEGORIES[index-1].max}+` :
                       `${PERFORMANCE_CATEGORIES[index-1].max} - ${cat.max}`}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        borderRadius: '12px',
                        backgroundColor: cat.color,
                        color: 'white',
                        fontSize: '12px',
                        fontWeight: 'bold'
                      }}>
                        {cat.label}
                      </span>
                    </td>
                    <td style={{ padding: '12px', color: '#e2e8f0' }}>{cat.score}</td>
                    <td style={{ padding: '12px', color: '#94a3b8' }}>{cat.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CalculatorSection>

          <CalculatorSection title="Emisyon Faktörleri">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #334155' }}>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Yakıt</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Emisyon Faktörü</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Birim</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(EMISSION_FACTORS).map(([key, factor]) => (
                  <tr key={key} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '12px', color: '#e2e8f0' }}>{factor.label}</td>
                    <td style={{ padding: '12px', color: '#28A745', fontWeight: 'bold' }}>{factor.value}</td>
                    <td style={{ padding: '12px', color: '#94a3b8' }}>kgCO₂/{factor.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CalculatorSection>
        </div>
      )}
    </CalculatorWrapper>
  );
};

export default Scope1EmissionsCalculator;
