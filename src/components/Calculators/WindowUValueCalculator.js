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
import PerformanceBadge from './shared/PerformanceBadge';
import {
  CLIMATE_ZONES,
  WINDOW_TYPES,
  U_VALUE_PERFORMANCE,
  checkClimateCompliance
} from '../../constants/calculatorConstants';

/**
 * Pencere U-Değeri Hesaplayıcı
 * ENV-E12 parametresi için
 *
 * Özellikler:
 * - Gauge görselleştirme (0.5 - 6.0 W/m²K)
 * - Uw formül hesaplayıcı: (Ag×Ug + Af×Uf + lg×ψ) / Aw
 * - İklim bölgesi uyumluluk kontrolü
 * - Pencere tipi karşılaştırma
 * - Enerji tasarruf analizi
 */
const WindowUValueCalculator = ({
  building,
  onCalculate,
  initialData = null
}) => {
  const toast = useToast();
  // Giriş değerleri
  const [inputs, setInputs] = useState({
    windowType: initialData?.windowType || '',
    customUValue: initialData?.customUValue || '',
    climateZone: initialData?.climateZone || building?.climateZone || '2',
    // Detaylı hesaplama için
    glassArea: initialData?.glassArea || '',
    frameArea: initialData?.frameArea || '',
    glassUValue: initialData?.glassUValue || '',
    frameUValue: initialData?.frameUValue || '',
    edgeLength: initialData?.edgeLength || '',
    psiValue: initialData?.psiValue || 0.06,
    // Bina bilgileri
    totalWindowArea: initialData?.totalWindowArea || building?.windowArea || 100
  });

  // Hesaplama sonuçları
  const [results, setResults] = useState(null);

  // Seçilen pencere tipi bilgisi
  const selectedWindowType = inputs.windowType ? WINDOW_TYPES[inputs.windowType] : null;

  // U-Değeri hesapla
  const calculateUValue = useCallback(() => {
    let uValue = 0;
    let calculationMethod = 'selection';

    // Özel U-değeri girilmişse
    if (inputs.customUValue && parseFloat(inputs.customUValue) > 0) {
      uValue = parseFloat(inputs.customUValue);
      calculationMethod = 'custom';
    }
    // Detaylı hesaplama
    else if (inputs.glassArea && inputs.frameArea && inputs.glassUValue && inputs.frameUValue) {
      const Ag = parseFloat(inputs.glassArea);
      const Af = parseFloat(inputs.frameArea);
      const Ug = parseFloat(inputs.glassUValue);
      const Uf = parseFloat(inputs.frameUValue);
      const lg = parseFloat(inputs.edgeLength) || 0;
      const psi = parseFloat(inputs.psiValue) || 0.06;
      const Aw = Ag + Af;

      if (Aw > 0) {
        uValue = (Ag * Ug + Af * Uf + lg * psi) / Aw;
        calculationMethod = 'detailed';
      }
    }
    // Pencere tipi seçilmişse
    else if (selectedWindowType) {
      uValue = (selectedWindowType.uValueRange.min + selectedWindowType.uValueRange.max) / 2;
      calculationMethod = 'type';
    }

    if (uValue <= 0) return null;

    // İklim bölgesi uyumluluğu
    const compliance = checkClimateCompliance(uValue, 'window', parseInt(inputs.climateZone));
    const requirement = CLIMATE_ZONES[inputs.climateZone]?.requirements?.window;

    // Performans seviyesi
    let performanceLevel = null;
    for (const [key, range] of Object.entries(U_VALUE_PERFORMANCE)) {
      if (uValue >= range.min && uValue < range.max) {
        performanceLevel = { key, ...range };
        break;
      }
    }

    // Isı kaybı hesaplama (örnek: 20m², 20°C sıcaklık farkı)
    const referenceArea = 20;
    const tempDiff = 20;
    const heatLoss = uValue * referenceArea * tempDiff;

    // Enerji tasarruf potansiyeli (Low-E'ye geçiş)
    const lowEUValue = 1.2;
    let savingsPotential = null;
    if (uValue > lowEUValue) {
      const currentLoss = uValue * parseFloat(inputs.totalWindowArea) * 24 * 180 * tempDiff / 1000; // kWh/sezon
      const improvedLoss = lowEUValue * parseFloat(inputs.totalWindowArea) * 24 * 180 * tempDiff / 1000;
      const annualSavings = currentLoss - improvedLoss;
      const costSavings = annualSavings * 2.5; // TL/kWh
      savingsPotential = {
        currentLoss: currentLoss.toFixed(0),
        improvedLoss: improvedLoss.toFixed(0),
        annualSavings: annualSavings.toFixed(0),
        costSavings: costSavings.toFixed(0)
      };
    }

    // Skor hesaplama (0-100)
    let score = 0;
    if (uValue <= 0.8) score = 100;
    else if (uValue <= 1.4) score = 80;
    else if (uValue <= 2.0) score = 60;
    else if (uValue <= 2.8) score = 40;
    else if (uValue <= 4.0) score = 20;
    else score = 0;

    return {
      uValue: parseFloat(uValue.toFixed(2)),
      calculationMethod,
      compliance,
      requirement,
      performanceLevel,
      heatLoss: Math.round(heatLoss),
      savingsPotential,
      score,
      climateZone: inputs.climateZone
    };
  }, [inputs, selectedWindowType]);

  // Otomatik hesaplama
  useEffect(() => {
    const result = calculateUValue();
    setResults(result);
  }, [calculateUValue]);

  // Input değişikliği
  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  // Hesapla butonuna tıklama
  const handleCalculate = () => {
    const requiredFields = [
      { key: 'windowType', label: 'Pencere Tipi' }
    ];
    if (!validateCalculatorInputs(inputs, requiredFields, toast)) return;

    const result = calculateUValue();
    if (result && onCalculate) {
      onCalculate({
        scoreValue: result.score,
        data: {
          ...inputs,
          ...result
        }
      });
    }
  };

  // Sıfırla
  const handleReset = () => {
    setInputs({
      windowType: '',
      customUValue: '',
      climateZone: building?.climateZone || '2',
      glassArea: '',
      frameArea: '',
      glassUValue: '',
      frameUValue: '',
      edgeLength: '',
      psiValue: 0.06,
      totalWindowArea: building?.windowArea || 100
    });
    setResults(null);
  };

  const tabs = [
    { id: 'quick', label: 'Hızlı Hesaplama', icon: '⚡' },
    { id: 'detailed', label: 'Detaylı Hesaplama', icon: '📐' },
    { id: 'comparison', label: 'Karşılaştırma', icon: '📊' }
  ];

  // Pencere tipi seçenekleri
  const windowTypeOptions = Object.entries(WINDOW_TYPES).map(([key, type]) => ({
    value: key,
    label: `${type.name} (U: ${type.uValueRange.min}-${type.uValueRange.max})`
  }));

  // İklim bölgesi seçenekleri
  const climateZoneOptions = Object.entries(CLIMATE_ZONES).map(([key, zone]) => ({
    value: key,
    label: `${zone.name} - ${zone.cities.split(',')[0]}...`
  }));

  const styles = {
    gaugeContainer: {
      display: 'flex',
      justifyContent: 'center',
      padding: '20px'
    },
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '16px',
      marginTop: '20px'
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
    statusBadge: (color) => ({
      display: 'inline-block',
      padding: '4px 8px',
      borderRadius: '4px',
      backgroundColor: `${color}20`,
      color: color,
      fontSize: '11px',
      fontWeight: '600'
    }),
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
      gridTemplateColumns: 'repeat(2, 1fr)',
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

  return (
    <CalculatorWrapper
      title="Pencere U-Değeri Hesaplayıcı"
      subtitle="TS EN ISO 10077-1 standardına göre"
      tabs={tabs}
      onCalculate={handleCalculate}
      onReset={handleReset}
      headerColor="#3b82f6"
    >
      {({ activeTab }) => (
        <>
          {/* Hızlı Hesaplama Sekmesi */}
          {activeTab === 'quick' && (
            <>
              <CalculatorSection
                title="Pencere Bilgileri"
                description="Pencere tipini seçin veya U-değerini doğrudan girin"
                columns={2}
              >
                <CalculatorSelect
                  label="Pencere Tipi"
                  value={inputs.windowType}
                  onChange={(v) => handleInputChange('windowType', v)}
                  options={windowTypeOptions}
                  placeholder="Pencere tipi seçin..."
                />
                <CalculatorInput
                  label="Özel U-Değeri (Opsiyonel)"
                  value={inputs.customUValue}
                  onChange={(v) => handleInputChange('customUValue', v)}
                  unit="W/m²K"
                  placeholder="Ör: 1.4"
                  min={0.3}
                  max={6}
                  step={0.1}
                  helpText="Sertifikadan bilinen değeri girin"
                />
              </CalculatorSection>

              <CalculatorSection
                title="Bina Bilgileri"
                columns={2}
              >
                <CalculatorSelect
                  label="İklim Bölgesi"
                  value={inputs.climateZone}
                  onChange={(v) => handleInputChange('climateZone', v)}
                  options={climateZoneOptions}
                />
                <CalculatorInput
                  label="Toplam Pencere Alanı"
                  value={inputs.totalWindowArea}
                  onChange={(v) => handleInputChange('totalWindowArea', v)}
                  unit="m²"
                  min={1}
                  helpText="Binada toplam pencere alanı"
                />
              </CalculatorSection>

              {/* Sonuçlar */}
              {results && (
                <>
                  <div style={styles.gaugeContainer}>
                    <GaugeChart
                      value={results.uValue}
                      min={0}
                      max={6}
                      unit="W/m²K"
                      climateRequirement={results.requirement}
                      title="Pencere Isı Geçirgenlik Katsayısı"
                    />
                  </div>

                  <div style={styles.resultGrid}>
                    <ResultCard
                      title="U-Değeri"
                      value={results.uValue}
                      unit="W/m²K"
                      color={results.performanceLevel?.color || '#94a3b8'}
                      icon="🪟"
                    />
                    <ResultCard
                      title="Performans"
                      value={results.performanceLevel?.badge || '-'}
                      color={results.performanceLevel?.color || '#94a3b8'}
                      icon="📊"
                    />
                    <ResultCard
                      title="Referans Isı Kaybı"
                      value={results.heatLoss}
                      unit="W"
                      color="#ff9800"
                      icon="🔥"
                    />
                    <ResultCard
                      title="Skor"
                      value={results.score}
                      unit="/ 100"
                      color={results.score >= 60 ? '#28a745' : results.score >= 40 ? '#ffc107' : '#dc3545'}
                      icon="⭐"
                    />
                  </div>

                  {/* Uyumluluk Bilgisi */}
                  <div style={{ marginTop: '20px' }}>
                    {results.compliance?.compliant ? (
                      <InfoBox type="success" title="İklim Bölgesi Uyumlu">
                        Pencere U-değeri ({results.uValue} W/m²K) {CLIMATE_ZONES[results.climateZone]?.name} için
                        gerekli maksimum değerin ({results.requirement} W/m²K) altında.
                      </InfoBox>
                    ) : (
                      <InfoBox type="warning" title="İklim Bölgesi Uyumsuz">
                        Pencere U-değeri ({results.uValue} W/m²K) {CLIMATE_ZONES[results.climateZone]?.name} için
                        gerekli maksimum değerin ({results.requirement} W/m²K) üzerinde.
                        %{Math.abs(results.compliance?.difference || 0)} iyileştirme gerekli.
                      </InfoBox>
                    )}
                  </div>

                  {/* Tasarruf Potansiyeli */}
                  {results.savingsPotential && (
                    <div style={styles.savingsPanel}>
                      <div style={styles.savingsTitle}>💡 Low-E Cam Yükseltme Potansiyeli</div>
                      <div style={styles.savingsGrid}>
                        <div style={styles.savingsItem}>
                          <div style={styles.savingsValue}>{results.savingsPotential.annualSavings}</div>
                          <div style={styles.savingsLabel}>kWh/yıl tasarruf</div>
                        </div>
                        <div style={styles.savingsItem}>
                          <div style={styles.savingsValue}>₺{Number(results.savingsPotential.costSavings).toLocaleString('tr-TR')}</div>
                          <div style={styles.savingsLabel}>Yıllık maliyet tasarrufu</div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* Detaylı Hesaplama Sekmesi */}
          {activeTab === 'detailed' && (
            <>
              <InfoBox type="info" title="Uw Hesaplama Formülü">
                Uw = (Ag × Ug + Af × Uf + lg × ψ) / Aw
                <br />
                <small>Ag: Cam alanı, Ug: Cam U-değeri, Af: Çerçeve alanı, Uf: Çerçeve U-değeri, lg: Kenar uzunluğu, ψ: Lineer termal köprü</small>
              </InfoBox>

              <CalculatorSection
                title="Cam Özellikleri"
                columns={2}
                style={{ marginTop: '20px' }}
              >
                <CalculatorInput
                  label="Cam Alanı (Ag)"
                  value={inputs.glassArea}
                  onChange={(v) => handleInputChange('glassArea', v)}
                  unit="m²"
                  placeholder="Ör: 1.5"
                />
                <CalculatorInput
                  label="Cam U-Değeri (Ug)"
                  value={inputs.glassUValue}
                  onChange={(v) => handleInputChange('glassUValue', v)}
                  unit="W/m²K"
                  placeholder="Ör: 1.1"
                  helpText="Cam sertifikasından"
                />
              </CalculatorSection>

              <CalculatorSection
                title="Çerçeve Özellikleri"
                columns={2}
              >
                <CalculatorInput
                  label="Çerçeve Alanı (Af)"
                  value={inputs.frameArea}
                  onChange={(v) => handleInputChange('frameArea', v)}
                  unit="m²"
                  placeholder="Ör: 0.3"
                />
                <CalculatorInput
                  label="Çerçeve U-Değeri (Uf)"
                  value={inputs.frameUValue}
                  onChange={(v) => handleInputChange('frameUValue', v)}
                  unit="W/m²K"
                  placeholder="Ör: 1.8"
                />
              </CalculatorSection>

              <CalculatorSection
                title="Termal Köprü"
                columns={2}
              >
                <CalculatorInput
                  label="Cam-Çerçeve Kenar Uzunluğu (lg)"
                  value={inputs.edgeLength}
                  onChange={(v) => handleInputChange('edgeLength', v)}
                  unit="m"
                  placeholder="Ör: 5.0"
                />
                <CalculatorInput
                  label="Lineer Termal Köprü Katsayısı (ψ)"
                  value={inputs.psiValue}
                  onChange={(v) => handleInputChange('psiValue', v)}
                  unit="W/mK"
                  step={0.01}
                  helpText="Tipik değer: 0.04-0.08"
                />
              </CalculatorSection>

              <CalculatorSelect
                label="İklim Bölgesi"
                value={inputs.climateZone}
                onChange={(v) => handleInputChange('climateZone', v)}
                options={climateZoneOptions}
              />

              {/* Detaylı Sonuç */}
              {results && results.calculationMethod === 'detailed' && (
                <div style={{ marginTop: '20px' }}>
                  <div style={styles.gaugeContainer}>
                    <GaugeChart
                      value={results.uValue}
                      min={0}
                      max={6}
                      unit="W/m²K"
                      climateRequirement={results.requirement}
                      title="Hesaplanan Pencere U-Değeri (Uw)"
                    />
                  </div>

                  <InfoBox type={results.compliance?.compliant ? 'success' : 'warning'}>
                    <strong>Hesaplama Detayı:</strong><br />
                    Uw = ({inputs.glassArea} × {inputs.glassUValue} + {inputs.frameArea} × {inputs.frameUValue} + {inputs.edgeLength} × {inputs.psiValue}) / {parseFloat(inputs.glassArea) + parseFloat(inputs.frameArea)}
                    <br />
                    <strong>= {results.uValue} W/m²K</strong>
                  </InfoBox>
                </div>
              )}
            </>
          )}

          {/* Karşılaştırma Sekmesi */}
          {activeTab === 'comparison' && (
            <>
              <CalculatorSection
                title="Pencere Tipleri Karşılaştırması"
                description="Farklı pencere tiplerinin U-değeri ve performans karşılaştırması"
              >
                <table style={styles.comparisonTable}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Pencere Tipi</th>
                      <th style={styles.th}>U-Değeri</th>
                      <th style={styles.th}>Isı Kaybı</th>
                      <th style={styles.th}>Durum</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(WINDOW_TYPES).map(([key, type]) => {
                      const avgU = (type.uValueRange.min + type.uValueRange.max) / 2;
                      const isSelected = inputs.windowType === key;
                      return (
                        <tr
                          key={key}
                          style={{
                            backgroundColor: isSelected ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                            cursor: 'pointer'
                          }}
                          onClick={() => handleInputChange('windowType', key)}
                        >
                          <td style={styles.td}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{
                                width: '12px',
                                height: '12px',
                                borderRadius: '50%',
                                backgroundColor: type.color
                              }}></span>
                              {type.name}
                              {isSelected && <span style={{ color: '#3b82f6' }}>✓</span>}
                            </div>
                          </td>
                          <td style={styles.td}>
                            {type.uValueRange.min} - {type.uValueRange.max} W/m²K
                          </td>
                          <td style={styles.td}>{type.heatLoss} W</td>
                          <td style={styles.td}>
                            <span style={styles.statusBadge(type.color)}>
                              {type.status === 'excellent' && 'Mükemmel'}
                              {type.status === 'premium' && 'Premium'}
                              {type.status === 'good' && 'İyi'}
                              {type.status === 'standard' && 'Standart'}
                              {type.status === 'obsolete' && 'Eskimiş'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </CalculatorSection>

              <CalculatorSection
                title="İklim Bölgesi Gereksinimleri"
                description="TS 825 standardına göre pencere U-değeri limitleri"
              >
                <table style={styles.comparisonTable}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Bölge</th>
                      <th style={styles.th}>Şehirler</th>
                      <th style={styles.th}>Max U-Değeri</th>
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
                            backgroundColor: isSelected ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                            cursor: 'pointer'
                          }}
                          onClick={() => handleInputChange('climateZone', key)}
                        >
                          <td style={styles.td}>
                            {zone.name}
                            {isSelected && <span style={{ color: '#3b82f6', marginLeft: '8px' }}>✓</span>}
                          </td>
                          <td style={{ ...styles.td, fontSize: '12px', color: '#94a3b8' }}>
                            {zone.cities}
                          </td>
                          <td style={styles.td}>
                            <strong>{zone.requirements.window} W/m²K</strong>
                          </td>
                          <td style={styles.td}>{zone.hdd}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </CalculatorSection>

              {/* Mevcut seçimin performansı */}
              {results && (
                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center' }}>
                  <PerformanceBadge
                    value={results.uValue}
                    type="uValue"
                    size="large"
                  />
                </div>
              )}
            </>
          )}
        </>
      )}
    </CalculatorWrapper>
  );
};

export default WindowUValueCalculator;
