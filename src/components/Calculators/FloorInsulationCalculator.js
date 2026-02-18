/**
 * FloorInsulationCalculator (ENV-E09)
 * Zemin/Taban Yalıtım Hesaplayıcı
 *
 * Zemin üstü ve bodrum taban yalıtımı, U-değeri ve ısı kaybı analizi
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

// Zemin yalıtım durumları
const INSULATION_STATUS = {
  full: { name: 'Tam Yalıtım', score: 5, description: 'Tüm zemin/taban yalıtımlı', color: '#22c55e' },
  partial: { name: 'Kısmi Yalıtım', score: 3, description: 'Kısmen yalıtım mevcut', color: '#f59e0b' },
  none: { name: 'Yalıtım Yok', score: 1, description: 'Zemin yalıtımı yok', color: '#ef4444' }
};

// Zemin tipleri
const FLOOR_TYPES = {
  groundContact: {
    name: 'Toprak Üstü Döşeme',
    description: 'Toprak ile temas eden taban',
    uBase: 0.8,
    icon: '🏠'
  },
  basement: {
    name: 'Bodrum Tavanı',
    description: 'Isıtılmamış bodrum üstü döşeme',
    uBase: 1.2,
    icon: '🏚️'
  },
  piloti: {
    name: 'Pilotis Döşeme',
    description: 'Açık geçit üstü döşeme',
    uBase: 1.5,
    icon: '🏗️'
  },
  crawlSpace: {
    name: 'Havalandırmalı Döşeme',
    description: 'Altı havalandırmalı döşeme',
    uBase: 1.0,
    icon: '🌬️'
  }
};

// Yalıtım malzemeleri
const INSULATION_MATERIALS = {
  xps: { name: 'XPS', lambda: 0.032, description: 'Nem direnci yüksek, zemin altı için ideal' },
  eps: { name: 'EPS', lambda: 0.035, description: 'Ekonomik, iç mekana uygun' },
  pir: { name: 'PIR', lambda: 0.022, description: 'En iyi performans, ince kalınlık' },
  rockwool: { name: 'Taş Yünü', lambda: 0.035, description: 'Yangına dayanıklı, ses yalıtımı' }
};

// İklim bölgesi gereksinimleri (TS 825 - Döşeme)
const CLIMATE_ZONE_REQUIREMENTS = {
  1: { name: '1. Bölge', floorU: 0.60 },
  2: { name: '2. Bölge', floorU: 0.45 },
  3: { name: '3. Bölge', floorU: 0.40 },
  4: { name: '4. Bölge', floorU: 0.30 }
};

const FloorInsulationCalculator = ({ building, onCalculate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('input');
  const [inputs, setInputs] = useState({
    floorType: 'groundContact',
    climateZone: building?.climateZone || '3',
    material: 'xps',
    thickness: '',
    floorArea: '',
    hasUnderfloorHeating: false
  });

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  // Hesaplama sonuçları
  const results = useMemo(() => {
    const floorType = FLOOR_TYPES[inputs.floorType];
    const material = INSULATION_MATERIALS[inputs.material];
    const thickness = parseFloat(inputs.thickness) || 0;
    const floorArea = parseFloat(inputs.floorArea) || 1;
    const requirement = CLIMATE_ZONE_REQUIREMENTS[inputs.climateZone];

    // U-değeri hesabı
    const Rsi = 0.17; // İç yüzey direnci (yatay döşeme)
    const Rse = inputs.floorType === 'groundContact' ? 0 : 0.04;
    const Rfloor = 0.2; // Döşeme malzemesi
    const Rinsulation = thickness > 0 ? (thickness / 100) / material.lambda : 0;
    const Rtotal = Rsi + Rfloor + Rinsulation + Rse;
    const uValue = 1 / Rtotal;

    // TS 825 uyumluluk
    const ts825Compliant = uValue <= requirement.floorU;

    // Hedef kalınlık
    const targetR = (1 / requirement.floorU) - Rsi - Rfloor - Rse;
    const targetThickness = Math.max(0, targetR * material.lambda * 100);

    // Isı kaybı hesabı
    const heatingDegreeDays = inputs.climateZone === '4' ? 4000 :
      inputs.climateZone === '3' ? 2800 :
        inputs.climateZone === '2' ? 1800 : 1200;

    const heatLossWithout = floorType.uBase * floorArea * heatingDegreeDays * 24 / 1000;
    const heatLossWith = uValue * floorArea * heatingDegreeDays * 24 / 1000;
    const savings = heatLossWithout - heatLossWith;
    const savingsPercent = heatLossWithout > 0 ? (savings / heatLossWithout) * 100 : 0;

    // Maliyet analizi
    const baseCost = inputs.material === 'pir' ? 400 : inputs.material === 'xps' ? 280 : 200;
    const costPerSqm = baseCost + thickness * 3;
    const totalCost = costPerSqm * floorArea;
    const annualSavingsCost = savings * 0.8;
    const paybackYears = annualSavingsCost > 0 ? totalCost / annualSavingsCost : 99;

    // Yerden ısıtma etkisi
    const underfloorHeatingBonus = inputs.hasUnderfloorHeating ? 15 : 0; // %15 ek tasarruf

    // Skor belirleme
    let status, score;
    if (thickness >= targetThickness && thickness > 0) {
      status = INSULATION_STATUS.full;
      score = 5;
    } else if (thickness > 0) {
      status = INSULATION_STATUS.partial;
      score = 3;
    } else {
      status = INSULATION_STATUS.none;
      score = 1;
    }

    return {
      uValue: Math.round(uValue * 100) / 100,
      uValueWithout: Math.round(floorType.uBase * 100) / 100,
      requirement,
      ts825Compliant,
      targetThickness: Math.ceil(targetThickness),
      heatLossWithout: Math.round(heatLossWithout),
      heatLossWith: Math.round(heatLossWith),
      savings: Math.round(savings),
      savingsPercent: Math.round(savingsPercent + underfloorHeatingBonus),
      totalCost: Math.round(totalCost),
      annualSavingsCost: Math.round(annualSavingsCost),
      paybackYears: Math.round(paybackYears * 10) / 10,
      status,
      score,
      floorType,
      material
    };
  }, [inputs]);

  const handleCalculate = () => {
    const requiredFields = [
      { key: 'thickness', label: 'Yalıtım Kalınlığı' },
      { key: 'floorArea', label: 'Döşeme Alanı' }
    ];
    if (!validateCalculatorInputs(inputs, requiredFields, toast)) return;

    if (onCalculate) {
      onCalculate({
        scoreValue: results.status.name,
        score: results.score,
        data: {
          uValue: results.uValue,
          ts825Compliant: results.ts825Compliant,
          floorType: inputs.floorType,
          material: inputs.material,
          thickness: inputs.thickness
        }
      });
    }
    setActiveTab('results');
  };

  const tabs = [
    { id: 'input', label: 'Veri Girişi', icon: '📝' },
    { id: 'results', label: 'Analiz', icon: '📊' },
    { id: 'reference', label: 'Referans', icon: '📋' }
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
      backgroundColor: '#6366f1',
      color: 'white'
    },
    inactiveTab: {
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      color: '#94a3b8'
    },
    floorTypeCard: {
      padding: '16px',
      borderRadius: '12px',
      border: '2px solid',
      cursor: 'pointer',
      transition: 'all 0.2s',
      marginBottom: '8px'
    },
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '16px',
      marginTop: '16px'
    }
  };

  return (
    <CalculatorWrapper
      title="Zemin/Taban Yalıtım Hesaplayıcı"
      subtitle="ENV-E09 | Döşeme U-Değeri ve Isı Kaybı Analizi"
      tabs={tabs}
      headerColor="#6366f1"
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
          <CalculatorSection title="Döşeme Tipi" icon="🏠">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              {Object.entries(FLOOR_TYPES).map(([key, floor]) => (
                <div
                  key={key}
                  onClick={() => handleInputChange('floorType', key)}
                  style={{
                    ...styles.floorTypeCard,
                    borderColor: inputs.floorType === key ? '#6366f1' : 'rgba(148, 163, 184, 0.2)',
                    backgroundColor: inputs.floorType === key ? 'rgba(99, 102, 241, 0.1)' : 'rgba(30, 41, 59, 0.6)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '24px' }}>{floor.icon}</span>
                    <div>
                      <div style={{ fontWeight: '600', color: '#e2e8f0', fontSize: '14px' }}>{floor.name}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>{floor.description}</div>
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
                        Baz U: {floor.uBase} W/m²K
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CalculatorSection>

          <CalculatorSection title="Yalıtım Detayları" icon="🧱">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <CalculatorSelect
                label="İklim Bölgesi"
                value={inputs.climateZone}
                onChange={(v) => handleInputChange('climateZone', v)}
                options={Object.entries(CLIMATE_ZONE_REQUIREMENTS).map(([key, val]) => ({
                  value: key,
                  label: `${val.name} (U≤${val.floorU})`
                }))}
              />
              <CalculatorSelect
                label="Yalıtım Malzemesi"
                value={inputs.material}
                onChange={(v) => handleInputChange('material', v)}
                options={Object.entries(INSULATION_MATERIALS).map(([key, mat]) => ({
                  value: key,
                  label: `${mat.name} (λ=${mat.lambda})`
                }))}
              />
              <CalculatorInput
                label="Yalıtım Kalınlığı"
                value={inputs.thickness}
                onChange={(v) => handleInputChange('thickness', v)}
                type="number"
                unit="cm"
                placeholder="Örn: 5"
              />
              <CalculatorInput
                label="Döşeme Alanı"
                value={inputs.floorArea}
                onChange={(v) => handleInputChange('floorArea', v)}
                type="number"
                unit="m²"
                placeholder="Örn: 500"
              />
            </div>

            {/* Yerden Isıtma Seçeneği */}
            <div style={{ marginTop: '16px' }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                padding: '12px 16px',
                borderRadius: '8px',
                backgroundColor: inputs.hasUnderfloorHeating ? 'rgba(34, 197, 94, 0.1)' : 'rgba(30, 41, 59, 0.6)',
                border: `1px solid ${inputs.hasUnderfloorHeating ? '#22c55e' : 'rgba(148, 163, 184, 0.2)'}`
              }}>
                <input
                  type="checkbox"
                  checked={inputs.hasUnderfloorHeating}
                  onChange={(e) => handleInputChange('hasUnderfloorHeating', e.target.checked)}
                  style={{ width: '18px', height: '18px' }}
                />
                <div>
                  <div style={{ color: '#e2e8f0', fontWeight: '500' }}>Yerden Isıtma Sistemi Mevcut</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                    Yerden ısıtma ile yalıtım verimliliği artar
                  </div>
                </div>
              </label>
            </div>
          </CalculatorSection>

          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <button
              onClick={handleCalculate}
              style={{
                padding: '14px 40px',
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Döşeme Analizi Yap
            </button>
          </div>
        </div>
      )}

      {/* Sonuçlar Tab */}
      {activeTab === 'results' && (
        <div>
          <CalculatorSection title="Döşeme U-Değeri" icon="🌡️">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '40px', flexWrap: 'wrap' }}>
              <GaugeChart
                value={results.uValue}
                min={0}
                max={1.5}
                target={results.requirement.floorU}
                unit="W/m²K"
                title="Hesaplanan U-Değeri"
                colorStops={[
                  { value: 0.3, color: '#22c55e' },
                  { value: 0.45, color: '#84cc16' },
                  { value: 0.6, color: '#eab308' },
                  { value: 0.8, color: '#f97316' },
                  { value: 1.5, color: '#ef4444' }
                ]}
              />

              <div style={{
                padding: '24px',
                borderRadius: '16px',
                backgroundColor: results.ts825Compliant ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                border: `2px solid ${results.ts825Compliant ? '#22c55e' : '#ef4444'}`,
                textAlign: 'center'
              }}>
                <div style={{
                  fontSize: '32px',
                  fontWeight: '800',
                  color: results.ts825Compliant ? '#22c55e' : '#ef4444'
                }}>
                  {results.ts825Compliant ? '✓' : '✗'}
                </div>
                <div style={{ fontSize: '14px', color: '#e2e8f0', marginTop: '8px' }}>
                  TS 825 {results.ts825Compliant ? 'UYUMLU' : 'UYUMSUZ'}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                  Gereksinim: ≤{results.requirement.floorU} W/m²K
                </div>
              </div>
            </div>
          </CalculatorSection>

          <CalculatorSection title="Performans Sonuçları" icon="📊">
            <div style={styles.resultGrid}>
              <ResultCard
                title="Mevcut U-Değeri"
                value={results.uValue.toString()}
                subtitle="W/m²K (yalıtımlı)"
                color={results.ts825Compliant ? '#22c55e' : '#ef4444'}
              />
              <ResultCard
                title="Isı Kaybı Azaltma"
                value={`%${results.savingsPercent}`}
                subtitle={`${results.savings.toLocaleString('tr-TR')} kWh/yıl`}
                color="#22c55e"
              />
              <ResultCard
                title="Yıllık Tasarruf"
                value={`₺${results.annualSavingsCost.toLocaleString('tr-TR')}`}
                subtitle="Enerji maliyeti"
                color="#f59e0b"
              />
              <ResultCard
                title="ESG Puanı"
                value={`${results.score}/5`}
                subtitle={results.status.name}
                color={results.status.color}
              />
            </div>
          </CalculatorSection>

          {/* Yatırım Analizi */}
          <CalculatorSection title="Yatırım Analizi" icon="💰">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div style={{
                padding: '16px',
                borderRadius: '12px',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                border: '1px solid rgba(99, 102, 241, 0.3)'
              }}>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Tahmini Yatırım</div>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#e2e8f0' }}>
                  ₺{results.totalCost.toLocaleString('tr-TR')}
                </div>
              </div>
              <div style={{
                padding: '16px',
                borderRadius: '12px',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                border: '1px solid rgba(34, 197, 94, 0.3)'
              }}>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Geri Ödeme Süresi</div>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#22c55e' }}>
                  {results.paybackYears} yıl
                </div>
              </div>
            </div>

            {!results.ts825Compliant && (
              <InfoBox type="warning" title="Önerilen Yalıtım Kalınlığı">
                TS 825 uyumu için minimum <strong>{results.targetThickness} cm</strong> {results.material.name} yalıtım önerilir.
              </InfoBox>
            )}
          </CalculatorSection>
        </div>
      )}

      {/* Referans Tab */}
      {activeTab === 'reference' && (
        <div>
          <CalculatorSection title="Döşeme U-Değeri Gereksinimleri (TS 825)" icon="📖">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
              {Object.entries(CLIMATE_ZONE_REQUIREMENTS).map(([key, val]) => (
                <div key={key} style={{
                  padding: '16px',
                  borderRadius: '12px',
                  backgroundColor: inputs.climateZone === key ? 'rgba(99, 102, 241, 0.2)' : 'rgba(30, 41, 59, 0.6)',
                  textAlign: 'center',
                  border: inputs.climateZone === key ? '2px solid #6366f1' : '1px solid rgba(148, 163, 184, 0.2)'
                }}>
                  <div style={{ fontSize: '14px', color: '#94a3b8' }}>{val.name}</div>
                  <div style={{ fontSize: '28px', fontWeight: '700', color: '#e2e8f0', marginTop: '8px' }}>
                    ≤{val.floorU}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>W/m²K</div>
                </div>
              ))}
            </div>
          </CalculatorSection>

          <CalculatorSection title="Malzeme Karşılaştırması" icon="🧱">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Malzeme</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>λ (W/mK)</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Özellik</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(INSULATION_MATERIALS).map(([key, mat]) => (
                    <tr
                      key={key}
                      style={{
                        borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
                        backgroundColor: inputs.material === key ? 'rgba(99, 102, 241, 0.1)' : 'transparent'
                      }}
                    >
                      <td style={{ padding: '12px', color: '#e2e8f0', fontWeight: '500' }}>{mat.name}</td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#e2e8f0' }}>{mat.lambda}</td>
                      <td style={{ padding: '12px', color: '#94a3b8', fontSize: '12px' }}>{mat.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CalculatorSection>

          <InfoBox type="info" title="Zemin Yalıtım Önerileri">
            <ul style={{ margin: '8px 0 0 16px', color: '#94a3b8', fontSize: '13px' }}>
              <li><strong>Toprak temaslı:</strong> Nem direnci yüksek XPS tercih edilmeli</li>
              <li><strong>Bodrum tavanı:</strong> Yangın sınıfı A1 malzeme (taş yünü) önerilir</li>
              <li><strong>Yerden ısıtma:</strong> İnce ve yüksek performanslı PIR idealdir</li>
              <li><strong>Pilotis:</strong> Rüzgar ve nem koruması ile birlikte uygulanmalı</li>
            </ul>
          </InfoBox>
        </div>
      )}
    </CalculatorWrapper>
  );
};

export default FloorInsulationCalculator;
