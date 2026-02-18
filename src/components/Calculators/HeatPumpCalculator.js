import React, { useState, useMemo } from 'react';
import { CalculatorSection, CalculatorInput, CalculatorSelect, InfoBox, validateCalculatorInputs } from './CalculatorWrapper';
import { useToast } from '../../hooks/useToast';
import GaugeChart from './shared/GaugeChart';

/**
 * ENV-R05: Isı Pompası Hesaplayıcı
 * Isı pompası kullanımı değerlendirme ve performans hesaplama
 */

// Isı pompası tipleri ve özellikleri
const HEAT_PUMP_TYPES = {
  none: { name: 'Yok', score: 0, copRange: [0, 0], color: '#6c757d' },
  air: { name: 'Hava Kaynaklı', score: 3, copRange: [3.0, 4.5], color: '#8bc34a' },
  ground: { name: 'Toprak Kaynaklı', score: 4, copRange: [4.0, 5.0], color: '#28a745' },
  water: { name: 'Su Kaynaklı', score: 5, copRange: [4.5, 5.5], color: '#1b5e20' }
};

// Alt tipler
const SUBTYPES = {
  air: [
    { value: 'air-to-air', label: 'Hava-Hava (Split/VRF)' },
    { value: 'air-to-water', label: 'Hava-Su (Hidronik)' }
  ],
  ground: [
    { value: 'vertical', label: 'Dikey (Sondaj)' },
    { value: 'horizontal', label: 'Yatay' },
    { value: 'spiral', label: 'Spiral/Slinky' },
    { value: 'energy-piles', label: 'Enerji Kazıkları' }
  ],
  water: [
    { value: 'groundwater', label: 'Yeraltı Suyu' },
    { value: 'lake', label: 'Göl/Rezervuar' },
    { value: 'river', label: 'Nehir/Dere' },
    { value: 'seawater', label: 'Deniz Suyu' },
    { value: 'wastewater', label: 'Atık Su' }
  ]
};

// Yıllık ısı gereksinimi hesabı için varsayımlar (kWh/m²/yıl)
const HEATING_DEMAND_PER_M2 = 100;

const HeatPumpCalculator = ({ building, initialData, onCalculate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('input');
  const [formData, setFormData] = useState({
    heatPumpType: initialData?.heatPumpType || 'none',
    subtype: initialData?.subtype || '',
    cop: initialData?.cop || 3.5,
    capacity: initialData?.capacity || '',
    buildingArea: initialData?.buildingArea || building?.area || ''
  });

  // Hesaplamalar
  const calculations = useMemo(() => {
    const type = HEAT_PUMP_TYPES[formData.heatPumpType];
    if (formData.heatPumpType === 'none') {
      return {
        type,
        score: 0,
        energySavings: 0,
        co2Reduction: 0,
        annualOperatingCost: 0
      };
    }

    const cop = parseFloat(formData.cop) || type.copRange[0];
    const capacity = parseFloat(formData.capacity) || 0;
    const buildingArea = parseFloat(formData.buildingArea) || 0;

    // Yıllık ısı gereksinimi
    const annualHeatingDemand = buildingArea * HEATING_DEMAND_PER_M2;

    // Isı pompası ile enerji tüketimi
    const hpElectricityConsumption = annualHeatingDemand / cop;

    // Gaz kazanı ile karşılaştırma (verim 0.92)
    const gasConsumption = annualHeatingDemand / 0.92 / 10.6; // m³ gaz

    // Enerji tasarrufu yüzdesi
    const gasEquivalentEnergy = gasConsumption * 10.6; // kWh
    const energySavings = ((gasEquivalentEnergy - hpElectricityConsumption) / gasEquivalentEnergy) * 100;

    // CO2 azaltımı (gaz: 2.02 kgCO2/m³, elektrik: 0.47 kgCO2/kWh)
    const gasEmissions = gasConsumption * 2.02 / 1000; // ton
    const hpEmissions = hpElectricityConsumption * 0.47 / 1000; // ton
    const co2Reduction = gasEmissions - hpEmissions;

    // Yıllık işletme maliyeti (elektrik: 3 TL/kWh)
    const annualOperatingCost = hpElectricityConsumption * 3;

    return {
      type,
      score: type.score,
      cop,
      capacity,
      annualHeatingDemand,
      hpElectricityConsumption,
      gasConsumption,
      energySavings,
      co2Reduction,
      annualOperatingCost,
      gasEmissions,
      hpEmissions
    };
  }, [formData]);

  // Skor değeri belirleme
  const getScoreValue = () => {
    switch (formData.heatPumpType) {
      case 'none': return 'Yok';
      case 'air': return 'Hava Kaynaklı';
      case 'ground': return 'Toprak Kaynaklı';
      case 'water': return 'Su Kaynaklı';
      default: return '';
    }
  };

  const handleCalculate = () => {
    if (formData.heatPumpType !== 'none') {
      if (!validateCalculatorInputs(formData, [
        { key: 'buildingArea', label: 'Bina Alanı (m²)' }
      ], toast)) return;
    }

    if (onCalculate) {
      onCalculate({
        scoreValue: getScoreValue(),
        score: calculations.score,
        data: {
          ...formData,
          ...calculations
        }
      });
    }
    setActiveTab('results');
  };

  const styles = {
    container: {
      background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
      borderRadius: '16px',
      padding: '24px',
      color: '#e2e8f0'
    },
    tabs: {
      display: 'flex',
      gap: '8px',
      marginBottom: '24px',
      borderBottom: '1px solid rgba(255,255,255,0.1)',
      paddingBottom: '16px'
    },
    tab: (active) => ({
      padding: '10px 20px',
      borderRadius: '8px',
      border: 'none',
      background: active ? 'rgba(16, 185, 129, 0.3)' : 'transparent',
      color: active ? '#6ee7b7' : '#94a3b8',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600'
    }),
    card: {
      background: 'rgba(30, 41, 59, 0.5)',
      borderRadius: '12px',
      padding: '20px',
      marginBottom: '16px',
      border: '1px solid rgba(255,255,255,0.05)'
    },
    typeSelector: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '12px',
      marginBottom: '20px'
    },
    typeCard: (selected, color) => ({
      padding: '16px',
      borderRadius: '12px',
      border: `2px solid ${selected ? color : 'rgba(255,255,255,0.1)'}`,
      background: selected ? `${color}20` : 'transparent',
      cursor: 'pointer',
      textAlign: 'center',
      transition: 'all 0.2s'
    }),
    resultCard: (color) => ({
      background: `linear-gradient(135deg, ${color} 0%, ${color}80 100%)`,
      borderRadius: '12px',
      padding: '24px',
      marginBottom: '16px',
      color: 'white',
      textAlign: 'center'
    }),
    metricsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '12px',
      marginTop: '16px'
    },
    metricBox: {
      background: 'rgba(15, 23, 42, 0.5)',
      padding: '16px',
      borderRadius: '10px',
      textAlign: 'center'
    },
    comparisonTable: {
      width: '100%',
      borderCollapse: 'collapse',
      marginTop: '16px'
    },
    th: {
      background: 'rgba(16, 185, 129, 0.2)',
      padding: '12px',
      textAlign: 'left',
      fontSize: '12px',
      color: '#6ee7b7',
      fontWeight: '600'
    },
    td: {
      padding: '12px',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      fontSize: '13px',
      color: '#e2e8f0'
    },
    calculateBtn: {
      width: '100%',
      padding: '14px',
      borderRadius: '10px',
      border: 'none',
      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      color: 'white',
      fontSize: '15px',
      fontWeight: '600',
      cursor: 'pointer',
      marginTop: '16px'
    }
  };

  return (
    <div style={styles.container}>
      {/* Tabs */}
      <div style={styles.tabs}>
        <button style={styles.tab(activeTab === 'input')} onClick={() => setActiveTab('input')}>
          🌡️ Veri Girişi
        </button>
        <button style={styles.tab(activeTab === 'results')} onClick={() => setActiveTab('results')}>
          📊 Sonuçlar
        </button>
        <button style={styles.tab(activeTab === 'comparison')} onClick={() => setActiveTab('comparison')}>
          ⚖️ Karşılaştırma
        </button>
      </div>

      {/* Input Tab */}
      {activeTab === 'input' && (
        <div>
          <div style={styles.card}>
            <CalculatorSection title="Isı Pompası Tipi">
              <div style={styles.typeSelector}>
                {Object.entries(HEAT_PUMP_TYPES).map(([key, type]) => (
                  <div
                    key={key}
                    style={styles.typeCard(formData.heatPumpType === key, type.color)}
                    onClick={() => setFormData({ ...formData, heatPumpType: key, subtype: '' })}
                  >
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>
                      {key === 'none' ? '❌' : key === 'air' ? '💨' : key === 'ground' ? '🌍' : '💧'}
                    </div>
                    <div style={{ fontWeight: '600', color: formData.heatPumpType === key ? type.color : '#94a3b8' }}>
                      {type.name}
                    </div>
                    {key !== 'none' && (
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                        COP: {type.copRange[0]} - {type.copRange[1]}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CalculatorSection>

            {formData.heatPumpType !== 'none' && (
              <>
                {SUBTYPES[formData.heatPumpType] && (
                  <CalculatorSelect
                    label="Alt Tip"
                    value={formData.subtype}
                    onChange={(e) => setFormData({ ...formData, subtype: e.target.value })}
                    options={[
                      { value: '', label: 'Seçiniz...' },
                      ...SUBTYPES[formData.heatPumpType]
                    ]}
                  />
                )}

                <CalculatorInput
                  label="COP (Performans Katsayısı)"
                  value={formData.cop}
                  onChange={(e) => setFormData({ ...formData, cop: e.target.value })}
                  type="number"
                  min={HEAT_PUMP_TYPES[formData.heatPumpType].copRange[0]}
                  max={HEAT_PUMP_TYPES[formData.heatPumpType].copRange[1]}
                  step="0.1"
                  hint={`Önerilen aralık: ${HEAT_PUMP_TYPES[formData.heatPumpType].copRange[0]} - ${HEAT_PUMP_TYPES[formData.heatPumpType].copRange[1]}`}
                />

                <CalculatorInput
                  label="Isıtma Kapasitesi (kW)"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  type="number"
                  min="0"
                  step="0.5"
                  placeholder="Örn: 15"
                />

                <CalculatorInput
                  label="Bina Alanı (m²)"
                  value={formData.buildingArea}
                  onChange={(e) => setFormData({ ...formData, buildingArea: e.target.value })}
                  type="number"
                  min="0"
                  placeholder="Örn: 500"
                  hint="Enerji tasarrufu hesabı için"
                />
              </>
            )}

            <button style={styles.calculateBtn} onClick={handleCalculate}>
              🔄 Hesapla
            </button>
          </div>

          <InfoBox type="info">
            <strong>COP (Coefficient of Performance):</strong> Isı pompasının 1 birim elektrik ile kaç birim ısı ürettiğini gösterir. Örneğin COP=4 olan bir sistem, 1 kWh elektrik ile 4 kWh ısı üretir.
          </InfoBox>
        </div>
      )}

      {/* Results Tab */}
      {activeTab === 'results' && (
        <div>
          <div style={styles.resultCard(calculations.type.color)}>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>Sistem Tipi</div>
            <div style={{ fontSize: '32px', fontWeight: '700', margin: '8px 0' }}>
              {calculations.type.name}
            </div>
            {formData.heatPumpType !== 'none' && (
              <div style={{ fontSize: '16px', opacity: 0.9 }}>
                COP: {calculations.cop}
              </div>
            )}
          </div>

          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <GaugeChart
              value={calculations.score}
              min={0}
              max={5}
              label="Performans Skoru"
              color={calculations.type.color}
            />
          </div>

          {formData.heatPumpType !== 'none' && (
            <>
              <div style={styles.metricsGrid}>
                <div style={styles.metricBox}>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#10b981' }}>
                    %{calculations.energySavings.toFixed(0)}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>Enerji Tasarrufu</div>
                </div>
                <div style={styles.metricBox}>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#10b981' }}>
                    {calculations.co2Reduction.toFixed(2)}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>ton CO₂/yıl Azaltım</div>
                </div>
                <div style={styles.metricBox}>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#f1f5f9' }}>
                    {calculations.hpElectricityConsumption.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>kWh/yıl Elektrik</div>
                </div>
                <div style={styles.metricBox}>
                  <div style={{ fontSize: '24px', fontWeight: '700', color: '#f1f5f9' }}>
                    {calculations.annualOperatingCost.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>₺/yıl İşletme</div>
                </div>
              </div>

              <InfoBox type="success" style={{ marginTop: '16px' }}>
                <strong>Çevresel Etki:</strong> Isı pompası ile gaz kazanına göre yılda {calculations.co2Reduction.toFixed(2)} ton CO₂ emisyonu önlenmektedir.
              </InfoBox>
            </>
          )}

          {formData.heatPumpType === 'none' && (
            <InfoBox type="warning">
              <strong>Öneri:</strong> Isı pompası kurulumu yaparak enerji verimliliğinizi %35-53 oranında artırabilirsiniz.
            </InfoBox>
          )}
        </div>
      )}

      {/* Comparison Tab */}
      {activeTab === 'comparison' && (
        <div style={styles.card}>
          <h3 style={{ color: '#e2e8f0', marginBottom: '16px' }}>Sistem Karşılaştırması</h3>

          <table style={styles.comparisonTable}>
            <thead>
              <tr>
                <th style={styles.th}>Sistem Tipi</th>
                <th style={styles.th}>COP Aralığı</th>
                <th style={styles.th}>Verimlilik</th>
                <th style={styles.th}>Skor</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={styles.td}>
                  <span style={{ color: '#1b5e20', fontWeight: '600' }}>💧 Su Kaynaklı</span>
                </td>
                <td style={styles.td}>4.5 - 5.5</td>
                <td style={styles.td}>★★★★★</td>
                <td style={styles.td}>5</td>
              </tr>
              <tr>
                <td style={styles.td}>
                  <span style={{ color: '#28a745', fontWeight: '600' }}>🌍 Toprak Kaynaklı</span>
                </td>
                <td style={styles.td}>4.0 - 5.0</td>
                <td style={styles.td}>★★★★☆</td>
                <td style={styles.td}>4</td>
              </tr>
              <tr>
                <td style={styles.td}>
                  <span style={{ color: '#8bc34a', fontWeight: '600' }}>💨 Hava Kaynaklı</span>
                </td>
                <td style={styles.td}>3.0 - 4.5</td>
                <td style={styles.td}>★★★☆☆</td>
                <td style={styles.td}>3</td>
              </tr>
              <tr>
                <td style={styles.td}>
                  <span style={{ color: '#6c757d', fontWeight: '600' }}>🔥 Gaz Kazanı</span>
                </td>
                <td style={styles.td}>0.85 - 0.95</td>
                <td style={styles.td}>★☆☆☆☆</td>
                <td style={styles.td}>0</td>
              </tr>
            </tbody>
          </table>

          <h4 style={{ color: '#10b981', marginTop: '24px', marginBottom: '12px' }}>✓ Avantajlar</h4>
          <ul style={{ color: '#94a3b8', fontSize: '13px', lineHeight: '1.8', paddingLeft: '20px' }}>
            <li>Yüksek enerji verimliliği: 1 birim elektrik ile 3-5 birim ısı</li>
            <li>Çift fonksiyon: Tek sistemle ısıtma ve soğutma</li>
            <li>Düşük karbon emisyonu: Fosil yakıt yanması yok</li>
            <li>Düşük işletme maliyeti: Gaz/yakıt sistemlerine göre %50-70 tasarruf</li>
            <li>Uzun ömür: Tipe göre 15-25 yıl</li>
          </ul>

          <h4 style={{ color: '#f59e0b', marginTop: '16px', marginBottom: '12px' }}>⚠️ Dikkat Edilecekler</h4>
          <ul style={{ color: '#94a3b8', fontSize: '13px', lineHeight: '1.8', paddingLeft: '20px' }}>
            <li>Yüksek ilk yatırım maliyeti</li>
            <li>Dış sıcaklığa göre performans değişimi (hava kaynaklı)</li>
            <li>Profesyonel kurulum gereksinimi</li>
            <li>Düzenli bakım ihtiyacı</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default HeatPumpCalculator;
