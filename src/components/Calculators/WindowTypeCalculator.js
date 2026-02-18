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
  CLIMATE_ZONES,
  WINDOW_TYPES
} from '../../constants/calculatorConstants';

/**
 * Pencere Tipi Hesaplayıcı
 * ENV-E11 parametresi için
 *
 * Özellikler:
 * - Pencere tipi seçimi
 * - Isı kaybı karşılaştırma
 * - Yükseltme tasarruf hesaplayıcı
 * - U-değeri görselleştirme
 */
const WindowTypeCalculator = ({
  building,
  onCalculate,
  initialData = null
}) => {
  const toast = useToast();
  const [inputs, setInputs] = useState({
    currentType: initialData?.currentType || '',
    targetType: initialData?.targetType || '',
    climateZone: initialData?.climateZone || building?.climateZone || '2',
    windowArea: initialData?.windowArea || building?.windowArea || 100,
    energyCost: initialData?.energyCost || 2.5
  });

  const [results, setResults] = useState(null);

  const calculate = useCallback(() => {
    const { currentType, targetType, windowArea, energyCost, climateZone } = inputs;

    if (!currentType) return null;

    const current = WINDOW_TYPES[currentType];
    const target = targetType ? WINDOW_TYPES[targetType] : null;
    const area = parseFloat(windowArea) || 100;
    const cost = parseFloat(energyCost) || 2.5;

    // Mevcut tip için hesaplamalar
    const currentUValue = (current.uValueRange.min + current.uValueRange.max) / 2;
    const tempDiff = 20; // °C
    const heatingHours = 24 * 180; // sezon

    // Yıllık ısı kaybı
    const currentAnnualLoss = currentUValue * area * tempDiff * heatingHours / 1000; // kWh

    // İklim bölgesi kontrolü
    const requirement = CLIMATE_ZONES[climateZone]?.requirements?.window;
    const isCompliant = currentUValue <= requirement;

    // Karşılaştırma hesapları
    let comparison = null;
    if (target) {
      const targetUValue = (target.uValueRange.min + target.uValueRange.max) / 2;
      const targetAnnualLoss = targetUValue * area * tempDiff * heatingHours / 1000;
      const energySavings = currentAnnualLoss - targetAnnualLoss;
      const costSavings = energySavings * cost;
      const percentageSavings = ((currentAnnualLoss - targetAnnualLoss) / currentAnnualLoss * 100);

      // Basit ROI hesabı (pencere maliyeti tahmini)
      const windowCostPerM2 = {
        singleGlaze: 500,
        doubleGlaze: 800,
        insulated: 1200,
        lowE: 1800,
        tripleLowE: 2500
      };
      const upgradeCost = (windowCostPerM2[targetType] - windowCostPerM2[currentType]) * area;
      const paybackYears = upgradeCost > 0 ? upgradeCost / costSavings : 0;

      comparison = {
        targetType: target,
        targetUValue,
        targetAnnualLoss: Math.round(targetAnnualLoss),
        energySavings: Math.round(energySavings),
        costSavings: Math.round(costSavings),
        percentageSavings: percentageSavings.toFixed(1),
        upgradeCost: Math.round(upgradeCost),
        paybackYears: paybackYears.toFixed(1),
        isTargetCompliant: targetUValue <= requirement
      };
    }

    return {
      currentType: current,
      currentUValue,
      currentAnnualLoss: Math.round(currentAnnualLoss),
      currentAnnualCost: Math.round(currentAnnualLoss * cost),
      isCompliant,
      requirement,
      comparison,
      score: current.score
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
      { key: 'currentType', label: 'Mevcut Pencere Tipi' }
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
      currentType: '',
      targetType: '',
      climateZone: building?.climateZone || '2',
      windowArea: building?.windowArea || 100,
      energyCost: 2.5
    });
    setResults(null);
  };

  const tabs = [
    { id: 'selection', label: 'Pencere Seçimi', icon: '🪟' },
    { id: 'upgrade', label: 'Yükseltme Analizi', icon: '📈' },
    { id: 'comparison', label: 'Tüm Tipler', icon: '📊' }
  ];

  const typeOptions = Object.entries(WINDOW_TYPES).map(([key, type]) => ({
    value: key,
    label: type.name
  }));

  const climateZoneOptions = Object.entries(CLIMATE_ZONES).map(([key, zone]) => ({
    value: key,
    label: zone.name
  }));

  const styles = {
    typeCards: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '16px'
    },
    typeCard: (isSelected, color, isDisabled) => ({
      padding: '16px',
      borderRadius: '12px',
      backgroundColor: isSelected ? `${color}20` : 'rgba(30, 41, 59, 0.5)',
      border: `2px solid ${isSelected ? color : 'transparent'}`,
      cursor: isDisabled ? 'not-allowed' : 'pointer',
      opacity: isDisabled ? 0.5 : 1,
      transition: 'all 0.2s ease'
    }),
    typeName: (color) => ({
      color: color,
      fontWeight: '600',
      fontSize: '14px',
      marginBottom: '8px'
    }),
    typeDetail: {
      color: '#94a3b8',
      fontSize: '11px',
      marginBottom: '4px'
    },
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '16px',
      marginTop: '20px'
    },
    comparisonArrow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      fontSize: '24px',
      color: '#22c55e'
    },
    comparisonPanel: {
      display: 'grid',
      gridTemplateColumns: '1fr auto 1fr',
      gap: '20px',
      alignItems: 'center',
      marginTop: '20px',
      padding: '20px',
      backgroundColor: 'rgba(30, 41, 59, 0.5)',
      borderRadius: '12px'
    },
    comparisonSide: {
      textAlign: 'center'
    },
    savingsPanel: {
      backgroundColor: 'rgba(40, 167, 69, 0.1)',
      border: '1px solid rgba(40, 167, 69, 0.3)',
      borderRadius: '12px',
      padding: '20px',
      marginTop: '20px'
    },
    savingsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '20px'
    },
    savingsItem: {
      textAlign: 'center'
    },
    savingsValue: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#22c55e'
    },
    savingsLabel: {
      fontSize: '12px',
      color: '#94a3b8',
      marginTop: '4px'
    },
    heatLossBar: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '12px',
      backgroundColor: 'rgba(15, 23, 42, 0.5)',
      borderRadius: '8px',
      marginBottom: '8px'
    },
    barContainer: {
      flex: 1,
      height: '20px',
      backgroundColor: 'rgba(148, 163, 184, 0.1)',
      borderRadius: '4px',
      overflow: 'hidden'
    },
    bar: (percentage, color) => ({
      height: '100%',
      width: `${percentage}%`,
      backgroundColor: color,
      transition: 'width 0.3s ease'
    }),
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
      fontSize: '12px'
    },
    td: {
      padding: '12px',
      borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
      color: '#e2e8f0',
      fontSize: '13px'
    }
  };

  // Referans ısı kaybı (tek cam = 100%)
  const maxHeatLoss = WINDOW_TYPES.singleGlaze.heatLoss;

  return (
    <CalculatorWrapper
      title="Pencere Tipi Değerlendirme"
      subtitle="Isı kaybı ve tasarruf analizi"
      tabs={tabs}
      onCalculate={handleCalculate}
      onReset={handleReset}
      headerColor="#8b5cf6"
    >
      {({ activeTab }) => (
        <>
          {/* Pencere Seçimi Sekmesi */}
          {activeTab === 'selection' && (
            <>
              <CalculatorSection
                title="Mevcut Pencere Tipi"
                description="Binanızdaki pencere tipini seçin"
              >
                <div style={styles.typeCards}>
                  {Object.entries(WINDOW_TYPES).map(([key, type]) => (
                    <div
                      key={key}
                      style={styles.typeCard(inputs.currentType === key, type.color, false)}
                      onClick={() => handleInputChange('currentType', key)}
                    >
                      <div style={styles.typeName(type.color)}>{type.name}</div>
                      <div style={styles.typeDetail}>
                        U: {type.uValueRange.min}-{type.uValueRange.max} W/m²K
                      </div>
                      <div style={styles.typeDetail}>
                        Isı Kaybı: {type.heatLoss} W
                      </div>
                      <div style={styles.typeDetail}>
                        SHGC: {type.shgc}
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
                  label="Toplam Pencere Alanı"
                  value={inputs.windowArea}
                  onChange={(v) => handleInputChange('windowArea', v)}
                  unit="m²"
                />
              </CalculatorSection>

              {/* Sonuçlar */}
              {results && (
                <>
                  <div style={styles.resultGrid}>
                    <ResultCard
                      title="Pencere Tipi"
                      value={results.currentType.name}
                      color={results.currentType.color}
                      icon="🪟"
                    />
                    <ResultCard
                      title="U-Değeri"
                      value={results.currentUValue.toFixed(1)}
                      unit="W/m²K"
                      color={results.isCompliant ? '#22c55e' : '#ef4444'}
                      icon="📊"
                    />
                    <ResultCard
                      title="Yıllık Isı Kaybı"
                      value={results.currentAnnualLoss.toLocaleString('tr-TR')}
                      unit="kWh"
                      color="#ef4444"
                      icon="🔥"
                    />
                    <ResultCard
                      title="Skor"
                      value={results.score}
                      unit="/ 100"
                      color={results.score >= 75 ? '#22c55e' : results.score >= 50 ? '#ffc107' : '#ef4444'}
                      icon="⭐"
                    />
                  </div>

                  <div style={{ marginTop: '20px' }}>
                    {results.isCompliant ? (
                      <InfoBox type="success" title="İklim Bölgesi Uyumlu">
                        {results.currentType.name} ({results.currentUValue.toFixed(1)} W/m²K)
                        {CLIMATE_ZONES[inputs.climateZone]?.name} için yeterli.
                        (Gereksinim: ≤{results.requirement} W/m²K)
                      </InfoBox>
                    ) : (
                      <InfoBox type="warning" title="İklim Bölgesi Uyumsuz">
                        {results.currentType.name} ({results.currentUValue.toFixed(1)} W/m²K)
                        {CLIMATE_ZONES[inputs.climateZone]?.name} için uygun değil.
                        (Gereksinim: ≤{results.requirement} W/m²K)
                      </InfoBox>
                    )}
                  </div>
                </>
              )}
            </>
          )}

          {/* Yükseltme Analizi Sekmesi */}
          {activeTab === 'upgrade' && (
            <>
              <CalculatorSection
                title="Yükseltme Karşılaştırması"
                description="Mevcut ve hedef pencere tipini seçin"
                columns={2}
              >
                <CalculatorSelect
                  label="Mevcut Tip"
                  value={inputs.currentType}
                  onChange={(v) => handleInputChange('currentType', v)}
                  options={typeOptions}
                />
                <CalculatorSelect
                  label="Hedef Tip"
                  value={inputs.targetType}
                  onChange={(v) => handleInputChange('targetType', v)}
                  options={typeOptions}
                />
              </CalculatorSection>

              <CalculatorSection columns={2}>
                <CalculatorInput
                  label="Pencere Alanı"
                  value={inputs.windowArea}
                  onChange={(v) => handleInputChange('windowArea', v)}
                  unit="m²"
                />
                <CalculatorInput
                  label="Enerji Birim Fiyatı"
                  value={inputs.energyCost}
                  onChange={(v) => handleInputChange('energyCost', v)}
                  unit="TL/kWh"
                />
              </CalculatorSection>

              {/* Karşılaştırma Görünümü */}
              {results && results.comparison && (
                <>
                  <div style={styles.comparisonPanel}>
                    <div style={styles.comparisonSide}>
                      <div style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        backgroundColor: results.currentType.color,
                        margin: '0 auto 12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontWeight: 'bold'
                      }}>
                        {results.currentUValue.toFixed(1)}
                      </div>
                      <div style={{ color: results.currentType.color, fontWeight: '600' }}>
                        {results.currentType.name}
                      </div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '4px' }}>
                        {results.currentAnnualLoss.toLocaleString('tr-TR')} kWh/yıl
                      </div>
                    </div>

                    <div style={styles.comparisonArrow}>→</div>

                    <div style={styles.comparisonSide}>
                      <div style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        backgroundColor: results.comparison.targetType.color,
                        margin: '0 auto 12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontWeight: 'bold'
                      }}>
                        {results.comparison.targetUValue.toFixed(1)}
                      </div>
                      <div style={{ color: results.comparison.targetType.color, fontWeight: '600' }}>
                        {results.comparison.targetType.name}
                      </div>
                      <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '4px' }}>
                        {results.comparison.targetAnnualLoss.toLocaleString('tr-TR')} kWh/yıl
                      </div>
                    </div>
                  </div>

                  {/* Tasarruf Sonuçları */}
                  {results.comparison.energySavings > 0 && (
                    <div style={styles.savingsPanel}>
                      <div style={styles.savingsGrid}>
                        <div style={styles.savingsItem}>
                          <div style={styles.savingsValue}>
                            {results.comparison.energySavings.toLocaleString('tr-TR')}
                          </div>
                          <div style={styles.savingsLabel}>kWh/yıl enerji tasarrufu</div>
                        </div>
                        <div style={styles.savingsItem}>
                          <div style={styles.savingsValue}>
                            ₺{results.comparison.costSavings.toLocaleString('tr-TR')}
                          </div>
                          <div style={styles.savingsLabel}>TL/yıl maliyet tasarrufu</div>
                        </div>
                        <div style={styles.savingsItem}>
                          <div style={styles.savingsValue}>
                            %{results.comparison.percentageSavings}
                          </div>
                          <div style={styles.savingsLabel}>Isı kaybı azaltımı</div>
                        </div>
                        <div style={styles.savingsItem}>
                          <div style={{
                            ...styles.savingsValue,
                            color: parseFloat(results.comparison.paybackYears) < 5 ? '#22c55e' : '#ffc107'
                          }}>
                            {results.comparison.paybackYears}
                          </div>
                          <div style={styles.savingsLabel}>Yıl geri ödeme süresi</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {results.comparison.energySavings <= 0 && (
                    <InfoBox type="info" title="Yükseltme Gerekmez">
                      Seçilen hedef tip, mevcut tipten daha kötü veya eşit performansa sahip.
                    </InfoBox>
                  )}
                </>
              )}

              {results && !results.comparison && (
                <InfoBox type="info" title="Hedef Tip Seçin">
                  Karşılaştırma yapmak için hedef pencere tipini seçin.
                </InfoBox>
              )}
            </>
          )}

          {/* Tüm Tipler Sekmesi */}
          {activeTab === 'comparison' && (
            <>
              <CalculatorSection
                title="Isı Kaybı Karşılaştırması"
                description="20m² pencere alanı, 20°C sıcaklık farkı için"
              >
                {Object.entries(WINDOW_TYPES).map(([key, type]) => {
                  const percentage = (type.heatLoss / maxHeatLoss) * 100;
                  const isSelected = inputs.currentType === key;

                  return (
                    <div
                      key={key}
                      style={{
                        ...styles.heatLossBar,
                        backgroundColor: isSelected ? `${type.color}20` : 'rgba(15, 23, 42, 0.5)',
                        cursor: 'pointer'
                      }}
                      onClick={() => handleInputChange('currentType', key)}
                    >
                      <div style={{ width: '120px', color: type.color, fontWeight: '500', fontSize: '13px' }}>
                        {type.name}
                        {isSelected && ' ✓'}
                      </div>
                      <div style={styles.barContainer}>
                        <div style={styles.bar(percentage, type.color)}></div>
                      </div>
                      <div style={{ width: '80px', textAlign: 'right', color: '#e2e8f0', fontSize: '13px' }}>
                        {type.heatLoss} W
                      </div>
                    </div>
                  );
                })}
              </CalculatorSection>

              <CalculatorSection
                title="Detaylı Karşılaştırma Tablosu"
                style={{ marginTop: '20px' }}
              >
                <table style={styles.comparisonTable}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Tip</th>
                      <th style={styles.th}>U-Değeri</th>
                      <th style={styles.th}>SHGC</th>
                      <th style={styles.th}>Isı Kaybı</th>
                      <th style={styles.th}>Ömür (saat)</th>
                      <th style={styles.th}>Durum</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(WINDOW_TYPES).map(([key, type]) => {
                      const isSelected = inputs.currentType === key;
                      const requirement = CLIMATE_ZONES[inputs.climateZone]?.requirements?.window;
                      const avgU = (type.uValueRange.min + type.uValueRange.max) / 2;
                      const isCompliant = avgU <= requirement;

                      return (
                        <tr
                          key={key}
                          style={{
                            backgroundColor: isSelected ? `${type.color}10` : 'transparent',
                            cursor: 'pointer'
                          }}
                          onClick={() => handleInputChange('currentType', key)}
                        >
                          <td style={styles.td}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                backgroundColor: type.color
                              }}></span>
                              {type.name}
                            </div>
                          </td>
                          <td style={styles.td}>
                            {type.uValueRange.min} - {type.uValueRange.max}
                          </td>
                          <td style={styles.td}>{type.shgc}</td>
                          <td style={styles.td}>{type.heatLoss} W</td>
                          <td style={styles.td}>-</td>
                          <td style={styles.td}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              backgroundColor: `${type.color}20`,
                              color: type.color,
                              fontSize: '11px'
                            }}>
                              {type.status === 'excellent' && 'Mükemmel'}
                              {type.status === 'premium' && 'Premium'}
                              {type.status === 'good' && 'İyi'}
                              {type.status === 'standard' && 'Standart'}
                              {type.status === 'obsolete' && 'Eskimiş'}
                            </span>
                            {!isCompliant && (
                              <span style={{
                                marginLeft: '8px',
                                color: '#ef4444',
                                fontSize: '10px'
                              }}>
                                ⚠ Bölge {inputs.climateZone} için uyumsuz
                              </span>
                            )}
                          </td>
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

export default WindowTypeCalculator;
