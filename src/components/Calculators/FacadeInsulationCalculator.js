/**
 * FacadeInsulationCalculator (ENV-E08)
 * Dış Cephe Yalıtım Hesaplayıcı
 *
 * Cephe yalıtım durumu değerlendirme, U-değeri hesaplama ve TS 825 uyumluluk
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

// Yalıtım durumları
const INSULATION_STATUS = {
  full: { name: 'Tam Yalıtım', score: 5, description: 'Tüm cephelerde yeterli yalıtım', color: '#22c55e' },
  partial: { name: 'Kısmi Yalıtım', score: 3, description: 'Bazı cephelerde yalıtım mevcut', color: '#f59e0b' },
  none: { name: 'Yalıtım Yok', score: 1, description: 'Yalıtım yapılmamış', color: '#ef4444' }
};

// Yalıtım malzemeleri ve özellikleri
const INSULATION_MATERIALS = {
  eps: {
    name: 'EPS (Strafor)',
    lambda: 0.035, // W/mK
    density: '15-30 kg/m³',
    fireClass: 'B-s2,d0',
    cost: '₺180-250/m²',
    advantages: ['Ekonomik', 'Hafif', 'Kolay uygulama'],
    disadvantages: ['Orta yangın direnci', 'Nem hassasiyeti']
  },
  xps: {
    name: 'XPS',
    lambda: 0.032,
    density: '25-45 kg/m³',
    fireClass: 'B-s2,d0',
    cost: '₺250-350/m²',
    advantages: ['Yüksek basınç dayanımı', 'Nem direnci', 'Uzun ömür'],
    disadvantages: ['EPS\'den pahalı', 'Daha ağır']
  },
  rockwool: {
    name: 'Taş Yünü',
    lambda: 0.035,
    density: '40-200 kg/m³',
    fireClass: 'A1 (yanmaz)',
    cost: '₺280-400/m²',
    advantages: ['Yangına dayanıklı', 'Ses yalıtımı', 'Nefes alabilir'],
    disadvantages: ['EPS\'den pahalı', 'Nem koruması gerekli']
  },
  glasswool: {
    name: 'Cam Yünü',
    lambda: 0.032,
    density: '12-48 kg/m³',
    fireClass: 'A1 (yanmaz)',
    cost: '₺200-300/m²',
    advantages: ['Hafif', 'Yangına dayanıklı', 'Ses yalıtımı'],
    disadvantages: ['Basınç dayanımı düşük', 'Nem koruması gerekli']
  },
  pir: {
    name: 'PIR/PUR',
    lambda: 0.022,
    density: '30-45 kg/m³',
    fireClass: 'B-s1,d0',
    cost: '₺400-600/m²',
    advantages: ['En iyi ısıl performans', 'İnce kalınlık yeterli'],
    disadvantages: ['Pahalı', 'Yangın performansı orta']
  }
};

// İklim bölgesi gereksinimleri (TS 825)
const CLIMATE_ZONE_REQUIREMENTS = {
  1: { name: '1. Bölge', wallU: 0.60, description: 'Güneydoğu - En sıcak' },
  2: { name: '2. Bölge', wallU: 0.50, description: 'Ege/Akdeniz - Sıcak' },
  3: { name: '3. Bölge', wallU: 0.40, description: 'Marmara/İç Anadolu - Orta' },
  4: { name: '4. Bölge', wallU: 0.30, description: 'Doğu Anadolu - Soğuk' }
};

// Duvar tipleri ve özellikleri
const WALL_TYPES = {
  brick: { name: 'Tuğla (19cm)', uBase: 1.75, thickness: 0.19 },
  concrete: { name: 'Betonarme (20cm)', uBase: 3.5, thickness: 0.20 },
  block: { name: 'Bims Blok (20cm)', uBase: 1.2, thickness: 0.20 },
  aac: { name: 'Gazbeton (25cm)', uBase: 0.55, thickness: 0.25 }
};

const FacadeInsulationCalculator = ({ building, onCalculate }) => {
  const toast = useToast();
  const [inputs, setInputs] = useState({
    status: building?.scores?.['ENV-E08'] || '',
    climateZone: building?.climateZone || '3',
    material: 'eps',
    thickness: '',
    facadeArea: '',
    wallType: 'brick', // brick, concrete, block
    buildingArea: building?.area || ''
  });

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  // Hesaplama sonuçları
  const results = useMemo(() => {
    const material = INSULATION_MATERIALS[inputs.material];
    const wallType = WALL_TYPES[inputs.wallType];
    const thickness = parseFloat(inputs.thickness) || 0;
    const facadeArea = parseFloat(inputs.facadeArea) || 1;
    const requirement = CLIMATE_ZONE_REQUIREMENTS[inputs.climateZone];

    // U-değeri hesabı
    // U = 1 / (Rsi + Rduvar + Ryalıtım + Rse)
    const Rsi = 0.13; // İç yüzey direnci
    const Rse = 0.04; // Dış yüzey direnci
    const Rwall = wallType.thickness / 1.0; // Duvar ısıl direnci (yaklaşık)
    const Rinsulation = thickness > 0 ? (thickness / 100) / material.lambda : 0;
    const Rtotal = Rsi + Rwall + Rinsulation + Rse;
    const uValue = 1 / Rtotal;

    // TS 825 uyumluluk
    const ts825Compliant = uValue <= requirement.wallU;
    const complianceGap = ts825Compliant ? 0 : uValue - requirement.wallU;

    // Hedef kalınlık hesabı (TS 825 uyumu için)
    const targetR = (1 / requirement.wallU) - Rsi - Rwall - Rse;
    const targetThickness = targetR * material.lambda * 100;

    // Isı kaybı hesabı (yıllık, derece-gün yöntemi)
    const heatingDegreeDays = inputs.climateZone === '4' ? 4000 :
      inputs.climateZone === '3' ? 2800 :
        inputs.climateZone === '2' ? 1800 : 1200;

    const heatLossWithout = wallType.uBase * facadeArea * heatingDegreeDays * 24 / 1000; // kWh/yıl
    const heatLossWith = uValue * facadeArea * heatingDegreeDays * 24 / 1000;
    const savings = heatLossWithout - heatLossWith;
    const savingsPercent = (savings / heatLossWithout) * 100;

    // Maliyet analizi
    const costPerSqm = parseFloat(material.cost.split('-')[0].replace('₺', '')) + parseFloat(thickness) * 2;
    const totalCost = costPerSqm * facadeArea;
    const annualSavingsCost = savings * 0.8; // TL/kWh varsayımı
    const paybackYears = totalCost / annualSavingsCost;

    // Skor belirleme
    let status, score;
    if (thickness >= targetThickness) {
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
      uValueWithout: Math.round(wallType.uBase * 100) / 100,
      requirement,
      ts825Compliant,
      complianceGap: Math.round(complianceGap * 100) / 100,
      targetThickness: Math.ceil(targetThickness),
      heatLossWithout: Math.round(heatLossWithout),
      heatLossWith: Math.round(heatLossWith),
      savings: Math.round(savings),
      savingsPercent: Math.round(savingsPercent),
      totalCost: Math.round(totalCost),
      annualSavingsCost: Math.round(annualSavingsCost),
      paybackYears: Math.round(paybackYears * 10) / 10,
      status,
      score,
      material
    };
  }, [inputs]);

  const handleCalculate = (setActiveTab) => {
    const requiredFields = [
      { key: 'thickness', label: 'Yalıtım Kalınlığı' },
      { key: 'facadeArea', label: 'Cephe Alanı' }
    ];
    if (!validateCalculatorInputs(inputs, requiredFields, toast)) return;

    if (onCalculate) {
      onCalculate({
        scoreValue: results.status.name,
        score: results.score,
        data: {
          uValue: results.uValue,
          ts825Compliant: results.ts825Compliant,
          material: inputs.material,
          thickness: inputs.thickness
        }
      });
    }
    if (setActiveTab) {
      setActiveTab('results');
    }
  };

  const tabs = [
    { id: 'input', label: 'Veri Girişi', icon: '🧱' },
    { id: 'results', label: 'Analiz', icon: '📊' },
    { id: 'materials', label: 'Malzemeler', icon: '📋' }
  ];

  const styles = {
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '16px',
      marginTop: '16px'
    },
    uValueDisplay: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '40px',
      padding: '24px',
      flexWrap: 'wrap'
    }
  };

  return (
    <CalculatorWrapper
      title="Dış Cephe Yalıtım Hesaplayıcı"
      subtitle="ENV-E08 | U-Değeri Analizi ve TS 825 Uyumluluk"
      tabs={tabs}
      headerColor="#8b5cf6"
      showActions={false}
    >
      {({ activeTab, setActiveTab }) => (
        <>
          {/* Veri Girişi Tab */}
          {activeTab === 'input' && (
        <div>
          <CalculatorSection title="Bina ve Konum" icon="🏢">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <CalculatorSelect
                label="İklim Bölgesi"
                value={inputs.climateZone}
                onChange={(v) => handleInputChange('climateZone', v)}
                options={Object.entries(CLIMATE_ZONE_REQUIREMENTS).map(([key, val]) => ({
                  value: key,
                  label: `${val.name} - ${val.description}`
                }))}
              />
              <CalculatorInput
                label="Cephe Alanı"
                value={inputs.facadeArea}
                onChange={(v) => handleInputChange('facadeArea', v)}
                type="number"
                unit="m²"
                placeholder="Örn: 1000"
              />
              <CalculatorSelect
                label="Duvar Tipi"
                value={inputs.wallType}
                onChange={(v) => handleInputChange('wallType', v)}
                options={Object.entries(WALL_TYPES).map(([key, val]) => ({
                  value: key,
                  label: `${val.name} (U=${val.uBase})`
                }))}
              />
            </div>
          </CalculatorSection>

          <CalculatorSection title="Yalıtım Detayları" icon="🧱">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <CalculatorSelect
                label="Yalıtım Malzemesi"
                value={inputs.material}
                onChange={(v) => handleInputChange('material', v)}
                options={Object.entries(INSULATION_MATERIALS).map(([key, val]) => ({
                  value: key,
                  label: `${val.name} (λ=${val.lambda})`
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
            </div>

            {/* Hızlı Kalınlık Seçimi */}
            <div style={{ marginTop: '16px' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>Hızlı Kalınlık Seçimi:</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {[0, 3, 5, 8, 10, 12, 15].map(t => (
                  <button
                    key={t}
                    onClick={() => handleInputChange('thickness', t.toString())}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: inputs.thickness === t.toString() ? '2px solid #8b5cf6' : '1px solid rgba(148, 163, 184, 0.2)',
                      backgroundColor: inputs.thickness === t.toString() ? 'rgba(139, 92, 246, 0.2)' : 'rgba(30, 41, 59, 0.6)',
                      color: '#e2e8f0',
                      cursor: 'pointer',
                      fontSize: '13px'
                    }}
                  >
                    {t === 0 ? 'Yok' : `${t} cm`}
                  </button>
                ))}
              </div>
            </div>
          </CalculatorSection>

          <InfoBox type="info" title="TS 825 Gereksinimleri">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginTop: '8px' }}>
              {Object.entries(CLIMATE_ZONE_REQUIREMENTS).map(([key, val]) => (
                <div key={key} style={{
                  padding: '8px',
                  borderRadius: '8px',
                  backgroundColor: inputs.climateZone === key ? 'rgba(139, 92, 246, 0.2)' : 'rgba(30, 41, 59, 0.6)',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>{val.name}</div>
                  <div style={{ fontSize: '16px', fontWeight: '700', color: '#e2e8f0' }}>
                    ≤{val.wallU}
                  </div>
                  <div style={{ fontSize: '10px', color: '#64748b' }}>W/m²K</div>
                </div>
              ))}
            </div>
          </InfoBox>

          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <button
              onClick={() => handleCalculate(setActiveTab)}
              style={{
                padding: '14px 40px',
                background: 'linear-gradient(135deg, #8b5cf6, #a855f7)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              U-Değeri Hesapla
            </button>
          </div>
        </div>
      )}

      {/* Sonuçlar Tab */}
      {activeTab === 'results' && (
        <div>
          {/* U-Değeri Gösterimi */}
          <CalculatorSection title="Cephe U-Değeri" icon="🌡️">
            <div style={styles.uValueDisplay}>
              <GaugeChart
                value={results.uValue}
                min={0}
                max={2}
                target={results.requirement.wallU}
                unit="W/m²K"
                title="Hesaplanan U-Değeri"
                colorStops={[
                  { value: 0.3, color: '#22c55e' },
                  { value: 0.5, color: '#84cc16' },
                  { value: 0.7, color: '#eab308' },
                  { value: 1.0, color: '#f97316' },
                  { value: 2.0, color: '#ef4444' }
                ]}
              />

              {/* Uyumluluk Durumu */}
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
                  Gereksinim: ≤{results.requirement.wallU} W/m²K
                </div>
                {!results.ts825Compliant && (
                  <div style={{ fontSize: '11px', color: '#f59e0b', marginTop: '8px' }}>
                    Önerilen kalınlık: ≥{results.targetThickness} cm
                  </div>
                )}
              </div>
            </div>
          </CalculatorSection>

          {/* Sonuç Kartları */}
          <CalculatorSection title="Performans Analizi" icon="📊">
            <div style={styles.resultGrid}>
              <ResultCard
                title="Mevcut U-Değeri"
                value={results.uValue.toString()}
                subtitle="W/m²K (yalıtımlı)"
                color={results.ts825Compliant ? '#22c55e' : '#ef4444'}
              />
              <ResultCard
                title="Yalıtımsız U-Değeri"
                value={results.uValueWithout.toString()}
                subtitle="W/m²K"
                color="#6b7280"
              />
              <ResultCard
                title="Isı Kaybı Azaltma"
                value={`%${results.savingsPercent}`}
                subtitle={`${results.savings.toLocaleString('tr-TR')} kWh/yıl`}
                color="#22c55e"
              />
              <ResultCard
                title="ESG Puanı"
                value={`${results.score}/5`}
                subtitle={results.status.name}
                color={results.status.color}
              />
            </div>
          </CalculatorSection>

          {/* Ekonomik Analiz */}
          <CalculatorSection title="Ekonomik Analiz" icon="💰">
            <div style={styles.resultGrid}>
              <ResultCard
                title="Tahmini Yatırım"
                value={`₺${results.totalCost.toLocaleString('tr-TR')}`}
                subtitle="Yalıtım maliyeti"
                color="#8b5cf6"
              />
              <ResultCard
                title="Yıllık Tasarruf"
                value={`₺${results.annualSavingsCost.toLocaleString('tr-TR')}`}
                subtitle="Enerji tasarrufu"
                color="#22c55e"
              />
              <ResultCard
                title="Geri Ödeme Süresi"
                value={`${results.paybackYears} yıl`}
                subtitle={results.paybackYears <= 5 ? 'Hızlı geri ödeme' : 'Orta vadeli'}
                color={results.paybackYears <= 5 ? '#22c55e' : '#f59e0b'}
              />
            </div>

            {parseFloat(inputs.thickness) < results.targetThickness && (
              <InfoBox type="warning" title="Yalıtım Önerisi">
                TS 825 uyumu için yalıtım kalınlığını <strong>{results.targetThickness} cm</strong>'ye çıkarmanız önerilir.
                Bu, ısı kayıplarını daha da azaltacak ve enerji maliyetlerini düşürecektir.
              </InfoBox>
            )}
          </CalculatorSection>
        </div>
      )}

      {/* Malzemeler Tab */}
      {activeTab === 'materials' && (
        <div>
          <CalculatorSection title="Yalıtım Malzemeleri Karşılaştırması" icon="📋">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Malzeme</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>λ (W/mK)</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Yangın Sınıfı</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Maliyet</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(INSULATION_MATERIALS).map(([key, mat]) => (
                    <tr
                      key={key}
                      style={{
                        borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
                        backgroundColor: inputs.material === key ? 'rgba(139, 92, 246, 0.1)' : 'transparent'
                      }}
                    >
                      <td style={{ padding: '12px', color: '#e2e8f0', fontWeight: '500' }}>{mat.name}</td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#e2e8f0' }}>{mat.lambda}</td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '6px',
                          backgroundColor: mat.fireClass.includes('A1') ? 'rgba(34, 197, 94, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                          color: mat.fireClass.includes('A1') ? '#22c55e' : '#f59e0b',
                          fontSize: '12px'
                        }}>
                          {mat.fireClass}
                        </span>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>{mat.cost}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CalculatorSection>

          {/* Seçili Malzeme Detayları */}
          {INSULATION_MATERIALS[inputs.material] && (
            <CalculatorSection title={`${INSULATION_MATERIALS[inputs.material].name} Detayları`} icon="🔍">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#22c55e', marginBottom: '8px' }}>
                    ✓ Avantajlar
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '20px', color: '#94a3b8', fontSize: '13px' }}>
                    {INSULATION_MATERIALS[inputs.material].advantages.map((adv, i) => (
                      <li key={i} style={{ marginBottom: '4px' }}>{adv}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#ef4444', marginBottom: '8px' }}>
                    ✗ Dezavantajlar
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '20px', color: '#94a3b8', fontSize: '13px' }}>
                    {INSULATION_MATERIALS[inputs.material].disadvantages.map((dis, i) => (
                      <li key={i} style={{ marginBottom: '4px' }}>{dis}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </CalculatorSection>
          )}

          <InfoBox type="info" title="Malzeme Seçim Kriterleri">
            <ul style={{ margin: '8px 0 0 16px', color: '#94a3b8', fontSize: '13px' }}>
              <li><strong>λ (Lambda):</strong> Düşük değer = Daha iyi yalıtım performansı</li>
              <li><strong>Yangın Sınıfı:</strong> A1 = Yanmaz, B = Sınırlı yanıcı</li>
              <li><strong>Yüksek binalar:</strong> A1 sınıfı (Taş yünü/Cam yünü) zorunlu</li>
              <li><strong>Zemin altı:</strong> Nem direnci yüksek XPS önerilir</li>
            </ul>
          </InfoBox>
        </div>
      )}
        </>
      )}
    </CalculatorWrapper>
  );
};

export default FacadeInsulationCalculator;
