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
import {
  CLIMATE_ZONES,
  INSULATION_MATERIALS,
  INSULATION_STATUS,
  checkClimateCompliance
} from '../../constants/calculatorConstants';

/**
 * Çatı Yalıtım Hesaplayıcı
 * ENV-E10 parametresi için
 *
 * Özellikler:
 * - Yalıtım durumu değerlendirme
 * - U-değeri hesaplayıcı (malzeme + kalınlık)
 * - İklim bölgesi gereksinimleri (TS 825)
 * - Malzeme karşılaştırma
 * - Isı kaybı hesaplama
 */
const RoofInsulationCalculator = ({
  building,
  onCalculate,
  initialData = null
}) => {
  const toast = useToast();
  const [inputs, setInputs] = useState({
    status: initialData?.status || '',
    material: initialData?.material || '',
    thickness: initialData?.thickness || '',
    climateZone: initialData?.climateZone || building?.climateZone || '2',
    roofArea: initialData?.roofArea || building?.roofArea || '',
    existingUValue: initialData?.existingUValue || ''
  });

  const [results, setResults] = useState(null);

  // U-Değeri hesaplama
  const calculate = useCallback(() => {
    const { status, material, thickness, climateZone, roofArea, existingUValue } = inputs;

    if (!status) return null;

    let uValue = 0;
    let calculatedThickness = null;

    // Mevcut U-değeri girilmişse
    if (existingUValue && parseFloat(existingUValue) > 0) {
      uValue = parseFloat(existingUValue);
    }
    // Malzeme ve kalınlıktan hesapla
    else if (material && thickness && parseFloat(thickness) > 0) {
      const materialData = INSULATION_MATERIALS[material];
      if (materialData) {
        // U = lambda / kalınlık (m cinsinden)
        // Basitleştirilmiş hesap - gerçekte katmanlar toplam R değeri üzerinden hesaplanır
        const thicknessM = parseFloat(thickness) / 100; // cm -> m
        const R_insulation = thicknessM / materialData.lambda;
        const R_surface = 0.17; // İç + dış yüzey dirençleri
        const R_total = R_insulation + R_surface;
        uValue = 1 / R_total;
      }
    }
    // Duruma göre varsayılan değerler
    else {
      const statusData = INSULATION_STATUS[status];
      if (statusData) {
        const uRange = statusData.uValue.split(' - ');
        uValue = (parseFloat(uRange[0]) + parseFloat(uRange[1])) / 2;
      }
    }

    if (uValue <= 0) return null;

    // İklim bölgesi uyumluluğu
    const compliance = checkClimateCompliance(uValue, 'roof', parseInt(climateZone));
    const requirement = CLIMATE_ZONES[climateZone]?.requirements?.roof;

    // Gerekli kalınlık hesaplama (uyumluluk için)
    if (material && requirement) {
      const materialData = INSULATION_MATERIALS[material];
      if (materialData) {
        // R_required = 1/U_required - R_surface
        const R_required = 1 / requirement - 0.17;
        calculatedThickness = (R_required * materialData.lambda * 100).toFixed(1); // cm
      }
    }

    // Isı kaybı hesaplama
    let heatLoss = null;
    const area = parseFloat(roofArea);
    if (area > 0) {
      const tempDiff = 20; // °C iç-dış sıcaklık farkı
      const annualHours = 24 * 180; // Isıtma sezonu
      heatLoss = {
        power: Math.round(uValue * area * tempDiff), // W
        annual: Math.round(uValue * area * tempDiff * annualHours / 1000) // kWh/sezon
      };
    }

    // Potansiyel tasarruf (mevcut -> gereksinim)
    let savings = null;
    if (area > 0 && requirement && uValue > requirement) {
      const currentLoss = uValue * area * 20 * 24 * 180 / 1000;
      const improvedLoss = requirement * area * 20 * 24 * 180 / 1000;
      savings = {
        energy: Math.round(currentLoss - improvedLoss),
        cost: Math.round((currentLoss - improvedLoss) * 2.5),
        percentage: Math.round((1 - requirement / uValue) * 100)
      };
    }

    // Skor
    const statusData = INSULATION_STATUS[status];
    let score = statusData?.score || 0;

    // Uyumluluk bonusu
    if (compliance?.compliant) {
      score = Math.min(100, score + 20);
    }

    return {
      uValue: parseFloat(uValue.toFixed(2)),
      status,
      statusData,
      compliance,
      requirement,
      calculatedThickness,
      heatLoss,
      savings,
      score,
      climateZone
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
      { key: 'status', label: 'Yalıtım Durumu' }
    ];
    if (!validateCalculatorInputs(inputs, requiredFields, toast)) return;

    const result = calculate();
    if (result && onCalculate) {
      onCalculate({
        scoreValue: result.score,
        data: { ...inputs, ...result }
      });
    }
  };

  const handleReset = () => {
    setInputs({
      status: '',
      material: '',
      thickness: '',
      climateZone: building?.climateZone || '2',
      roofArea: building?.roofArea || '',
      existingUValue: ''
    });
    setResults(null);
  };

  const tabs = [
    { id: 'assessment', label: 'Değerlendirme', icon: '🏠' },
    { id: 'calculator', label: 'U-Değeri Hesaplama', icon: '📐' },
    { id: 'materials', label: 'Malzeme Karşılaştırma', icon: '📊' }
  ];

  // Seçenekler
  const statusOptions = Object.entries(INSULATION_STATUS).map(([key, data]) => ({
    value: key,
    label: `${data.label} (U: ${data.uValue} W/m²K)`
  }));

  const materialOptions = Object.entries(INSULATION_MATERIALS).map(([key, data]) => ({
    value: key,
    label: `${data.name} (λ: ${data.lambda})`
  }));

  const climateZoneOptions = Object.entries(CLIMATE_ZONES).map(([key, zone]) => ({
    value: key,
    label: `${zone.name}`
  }));

  const styles = {
    statusCards: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '16px',
      marginTop: '16px'
    },
    statusCard: (isSelected, color) => ({
      padding: '20px',
      borderRadius: '12px',
      backgroundColor: isSelected ? `${color}20` : 'rgba(30, 41, 59, 0.5)',
      border: `2px solid ${isSelected ? color : 'transparent'}`,
      cursor: 'pointer',
      textAlign: 'center',
      transition: 'all 0.2s ease'
    }),
    statusIcon: {
      fontSize: '32px',
      marginBottom: '8px'
    },
    statusLabel: (color) => ({
      color: color,
      fontWeight: '600',
      fontSize: '14px'
    }),
    statusDesc: {
      color: '#94a3b8',
      fontSize: '11px',
      marginTop: '8px'
    },
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '16px',
      marginTop: '20px'
    },
    gaugeContainer: {
      display: 'flex',
      justifyContent: 'center',
      padding: '20px'
    },
    comparisonTable: {
      width: '100%',
      borderCollapse: 'collapse',
      marginTop: '16px'
    },
    th: {
      padding: '12px',
      textAlign: 'left',
      borderBottom: '1px solid rgba(148, 163, 184, 0.2)',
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
    savingsPanel: {
      backgroundColor: 'rgba(40, 167, 69, 0.1)',
      border: '1px solid rgba(40, 167, 69, 0.3)',
      borderRadius: '12px',
      padding: '16px',
      marginTop: '20px'
    },
    savingsTitle: {
      color: '#28a745',
      fontSize: '14px',
      fontWeight: '600',
      marginBottom: '12px'
    },
    savingsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '12px'
    },
    savingsItem: {
      textAlign: 'center'
    },
    savingsValue: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#28a745'
    },
    savingsLabel: {
      fontSize: '11px',
      color: '#94a3b8'
    }
  };

  const statusIcons = {
    none: '❌',
    partial: '⚠️',
    full: '✅'
  };

  return (
    <CalculatorWrapper
      title="Çatı Yalıtım Değerlendirme"
      subtitle="TS 825 standardına göre"
      tabs={tabs}
      onCalculate={handleCalculate}
      onReset={handleReset}
      headerColor="#f97316"
    >
      {({ activeTab }) => (
        <>
          {/* Değerlendirme Sekmesi */}
          {activeTab === 'assessment' && (
            <>
              <CalculatorSection
                title="Mevcut Yalıtım Durumu"
                description="Çatının yalıtım durumunu seçin"
              >
                <div style={styles.statusCards}>
                  {Object.entries(INSULATION_STATUS).map(([key, data]) => (
                    <div
                      key={key}
                      style={styles.statusCard(inputs.status === key, data.color)}
                      onClick={() => handleInputChange('status', key)}
                    >
                      <div style={styles.statusIcon}>{statusIcons[key]}</div>
                      <div style={styles.statusLabel(data.color)}>{data.label}</div>
                      <div style={styles.statusDesc}>
                        U: {data.uValue} W/m²K
                        <br />
                        Isı Kaybı: {data.heatLoss}
                      </div>
                    </div>
                  ))}
                </div>
              </CalculatorSection>

              <CalculatorSection columns={2}>
                <CalculatorSelect
                  label="İklim Bölgesi"
                  value={inputs.climateZone}
                  onChange={(v) => handleInputChange('climateZone', v)}
                  options={climateZoneOptions}
                />
                <CalculatorInput
                  label="Çatı Alanı"
                  value={inputs.roofArea}
                  onChange={(v) => handleInputChange('roofArea', v)}
                  unit="m²"
                  placeholder="Ör: 500"
                />
              </CalculatorSection>

              {/* Sonuçlar */}
              {results && (
                <>
                  <div style={styles.resultGrid}>
                    <ResultCard
                      title="Yalıtım Durumu"
                      value={results.statusData?.label || '-'}
                      color={results.statusData?.color || '#94a3b8'}
                      icon="🏠"
                    />
                    <ResultCard
                      title="U-Değeri"
                      value={results.uValue}
                      unit="W/m²K"
                      color={results.compliance?.compliant ? '#28a745' : '#ff9800'}
                      icon="📊"
                    />
                    <ResultCard
                      title="Skor"
                      value={results.score}
                      unit="/ 100"
                      color={results.score >= 60 ? '#28a745' : results.score >= 40 ? '#ffc107' : '#dc3545'}
                      icon="⭐"
                    />
                    {results.heatLoss && (
                      <ResultCard
                        title="Yıllık Isı Kaybı"
                        value={results.heatLoss.annual.toLocaleString('tr-TR')}
                        unit="kWh/sezon"
                        color="#dc3545"
                        icon="🔥"
                      />
                    )}
                  </div>

                  {/* Uyumluluk */}
                  <div style={{ marginTop: '20px' }}>
                    {results.compliance?.compliant ? (
                      <InfoBox type="success" title="İklim Bölgesi Uyumlu">
                        Çatı U-değeri ({results.uValue} W/m²K) {CLIMATE_ZONES[results.climateZone]?.name} için
                        gerekli maksimum değerin ({results.requirement} W/m²K) altında.
                      </InfoBox>
                    ) : (
                      <InfoBox type="warning" title="İklim Bölgesi Uyumsuz">
                        Çatı U-değeri ({results.uValue} W/m²K) {CLIMATE_ZONES[results.climateZone]?.name} için
                        gerekli maksimum değerin ({results.requirement} W/m²K) üzerinde.
                      </InfoBox>
                    )}
                  </div>

                  {/* Tasarruf Potansiyeli */}
                  {results.savings && (
                    <div style={styles.savingsPanel}>
                      <div style={styles.savingsTitle}>💡 İyileştirme Potansiyeli</div>
                      <div style={styles.savingsGrid}>
                        <div style={styles.savingsItem}>
                          <div style={styles.savingsValue}>{results.savings.energy.toLocaleString('tr-TR')}</div>
                          <div style={styles.savingsLabel}>kWh/yıl tasarruf</div>
                        </div>
                        <div style={styles.savingsItem}>
                          <div style={styles.savingsValue}>₺{results.savings.cost.toLocaleString('tr-TR')}</div>
                          <div style={styles.savingsLabel}>Yıllık maliyet</div>
                        </div>
                        <div style={styles.savingsItem}>
                          <div style={styles.savingsValue}>%{results.savings.percentage}</div>
                          <div style={styles.savingsLabel}>Azaltım oranı</div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* U-Değeri Hesaplama Sekmesi */}
          {activeTab === 'calculator' && (
            <>
              <InfoBox type="info" title="U-Değeri Hesaplama">
                U = 1 / (R_yüzey + R_yalıtım)
                <br />
                R_yalıtım = kalınlık(m) / λ
              </InfoBox>

              <CalculatorSection
                title="Yalıtım Özellikleri"
                columns={2}
                style={{ marginTop: '20px' }}
              >
                <CalculatorSelect
                  label="Yalıtım Malzemesi"
                  value={inputs.material}
                  onChange={(v) => handleInputChange('material', v)}
                  options={materialOptions}
                  placeholder="Malzeme seçin..."
                />
                <CalculatorInput
                  label="Kalınlık"
                  value={inputs.thickness}
                  onChange={(v) => handleInputChange('thickness', v)}
                  unit="cm"
                  placeholder="Ör: 10"
                  min={1}
                  max={50}
                />
              </CalculatorSection>

              <CalculatorSection columns={2}>
                <CalculatorSelect
                  label="İklim Bölgesi"
                  value={inputs.climateZone}
                  onChange={(v) => handleInputChange('climateZone', v)}
                  options={climateZoneOptions}
                />
                <CalculatorInput
                  label="Mevcut U-Değeri (Opsiyonel)"
                  value={inputs.existingUValue}
                  onChange={(v) => handleInputChange('existingUValue', v)}
                  unit="W/m²K"
                  placeholder="Ör: 0.30"
                  helpText="Bilinen değeri doğrudan girin"
                />
              </CalculatorSection>

              {results && (
                <div style={styles.gaugeContainer}>
                  <GaugeChart
                    value={results.uValue}
                    min={0}
                    max={3}
                    unit="W/m²K"
                    climateRequirement={results.requirement}
                    title="Çatı U-Değeri"
                    thresholds={[
                      { value: 0.20, color: '#1B5E20', label: 'Mükemmel' },
                      { value: 0.30, color: '#28a745', label: 'Çok İyi' },
                      { value: 0.40, color: '#8bc34a', label: 'İyi' },
                      { value: 0.60, color: '#ffc107', label: 'Orta' },
                      { value: 1.0, color: '#ff9800', label: 'Düşük' },
                      { value: 3.0, color: '#dc3545', label: 'Çok Düşük' }
                    ]}
                  />
                </div>
              )}

              {/* Gerekli kalınlık önerisi */}
              {results?.calculatedThickness && !results.compliance?.compliant && (
                <InfoBox type="warning" title="Gerekli Kalınlık">
                  {CLIMATE_ZONES[inputs.climateZone]?.name} için uyumluluk sağlamak üzere
                  <strong> {INSULATION_MATERIALS[inputs.material]?.name}</strong> ile en az
                  <strong> {results.calculatedThickness} cm</strong> kalınlık gerekmektedir.
                </InfoBox>
              )}
            </>
          )}

          {/* Malzeme Karşılaştırma Sekmesi */}
          {activeTab === 'materials' && (
            <>
              <CalculatorSection
                title="Yalıtım Malzemeleri Karşılaştırması"
                description="TS 825 standardına uygun malzeme özellikleri"
              >
                <table style={styles.comparisonTable}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Malzeme</th>
                      <th style={styles.th}>λ (W/mK)</th>
                      <th style={styles.th}>Yangın Sınıfı</th>
                      <th style={styles.th}>Maliyet</th>
                      <th style={styles.th}>
                        {inputs.climateZone && `Bölge ${inputs.climateZone} için`}
                        <br />
                        Gerekli Kalınlık
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(INSULATION_MATERIALS).map(([key, data]) => {
                      const requirement = CLIMATE_ZONES[inputs.climateZone]?.requirements?.roof || 0.25;
                      const R_required = 1 / requirement - 0.17;
                      const requiredThickness = (R_required * data.lambda * 100).toFixed(1);
                      const isSelected = inputs.material === key;

                      return (
                        <tr
                          key={key}
                          style={{
                            backgroundColor: isSelected ? 'rgba(249, 115, 22, 0.1)' : 'transparent',
                            cursor: 'pointer'
                          }}
                          onClick={() => handleInputChange('material', key)}
                        >
                          <td style={styles.td}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              {data.name}
                              {isSelected && <span style={{ color: '#f97316' }}>✓</span>}
                            </div>
                          </td>
                          <td style={styles.td}>{data.lambda}</td>
                          <td style={styles.td}>
                            <span style={{
                              padding: '2px 8px',
                              borderRadius: '4px',
                              backgroundColor: data.fireClass === 'A1' ? 'rgba(40, 167, 69, 0.2)' : 'rgba(255, 193, 7, 0.2)',
                              color: data.fireClass === 'A1' ? '#28a745' : '#ffc107',
                              fontSize: '12px'
                            }}>
                              {data.fireClass}
                            </span>
                          </td>
                          <td style={styles.td}>{data.cost}</td>
                          <td style={styles.td}>
                            <strong>{requiredThickness} cm</strong>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </CalculatorSection>

              <CalculatorSection
                title="İklim Bölgesi Gereksinimleri"
                style={{ marginTop: '20px' }}
              >
                <table style={styles.comparisonTable}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Bölge</th>
                      <th style={styles.th}>Max U-Değeri (Çatı)</th>
                      <th style={styles.th}>Max U-Değeri (Duvar)</th>
                      <th style={styles.th}>HDD</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(CLIMATE_ZONES).map(([key, zone]) => {
                      const isSelected = inputs.climateZone === key;
                      return (
                        <tr
                          key={key}
                          style={{
                            backgroundColor: isSelected ? 'rgba(249, 115, 22, 0.1)' : 'transparent',
                            cursor: 'pointer'
                          }}
                          onClick={() => handleInputChange('climateZone', key)}
                        >
                          <td style={styles.td}>
                            {zone.name}
                            {isSelected && <span style={{ color: '#f97316', marginLeft: '8px' }}>✓</span>}
                          </td>
                          <td style={styles.td}><strong>{zone.requirements.roof} W/m²K</strong></td>
                          <td style={styles.td}>{zone.requirements.wall} W/m²K</td>
                          <td style={styles.td}>{zone.hdd}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </CalculatorSection>
            </>
          )}
        </>
      )}
    </CalculatorWrapper>
  );
};

export default RoofInsulationCalculator;
