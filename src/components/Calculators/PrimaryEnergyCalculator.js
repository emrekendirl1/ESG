import React, { useState, useEffect, useCallback } from 'react';
import CalculatorWrapper, {
  CalculatorSection,
  CalculatorInput,
  ResultCard,
  InfoBox,
  validateCalculatorInputs
} from './CalculatorWrapper';
import { useToast } from '../../hooks/useToast';
import PerformanceBadge, { NZEBBadge, PerformanceCard } from './shared/PerformanceBadge';
import {
  PEF_FACTORS,
  NZEB_THRESHOLDS,
  ENERGY_PERFORMANCE_RANGES,
  calculatePrimaryEnergy,
  getPerformanceLevel
} from '../../constants/calculatorConstants';

/**
 * Birincil Enerji Hesaplayıcı
 * ENV-E03 parametresi için
 *
 * Özellikler:
 * - PEF faktörleri ile hesaplama
 * - nZEB uyumluluk kontrolü
 * - Enerji kaynağı bazlı dönüşüm
 * - Performans sınıflandırma
 */
const PrimaryEnergyCalculator = ({
  building,
  onCalculate,
  initialData = null
}) => {
  const toast = useToast();
  // Enerji kaynağı tüketimleri
  const [inputs, setInputs] = useState({
    electricity: initialData?.electricity || '',
    naturalGas: initialData?.naturalGas || '',
    fuelOil: initialData?.fuelOil || '',
    lpg: initialData?.lpg || '',
    coal: initialData?.coal || '',
    districtHeating: initialData?.districtHeating || '',
    solar: initialData?.solar || '',
    other: initialData?.other || '',
    // Bina bilgileri
    buildingArea: initialData?.buildingArea || building?.area || 1000
  });

  // Hesaplama sonuçları
  const [results, setResults] = useState(null);

  // Hesaplama fonksiyonu
  const calculate = useCallback(() => {
    const area = parseFloat(inputs.buildingArea) || 0;
    if (area <= 0) return null;

    // Her kaynak için enerji hesapla
    const sourceResults = {};
    let totalFinal = 0;
    let totalPrimary = 0;
    let totalRenewable = 0;

    Object.entries(PEF_FACTORS).forEach(([source, factor]) => {
      const rawValue = parseFloat(inputs[source]) || 0;
      if (rawValue > 0) {
        // kWh'ye dönüşüm
        let kwhValue = rawValue;
        if (factor.conversionToKwh) {
          kwhValue = rawValue * factor.conversionToKwh;
        }

        const primaryEnergy = kwhValue * factor.value;

        sourceResults[source] = {
          rawValue,
          unit: factor.unit,
          finalEnergy: kwhValue,
          pef: factor.value,
          primaryEnergy,
          label: factor.label,
          type: factor.type
        };

        totalFinal += kwhValue;
        totalPrimary += primaryEnergy;

        if (factor.type === 'renewable') {
          totalRenewable += kwhValue;
        }
      }
    });

    // Yenilenebilir enerji oranı
    const renewableShare = totalFinal > 0 ? (totalRenewable / totalFinal) * 100 : 0;

    // m² başına değerler
    const finalIntensity = totalFinal / area;
    const primaryIntensity = totalPrimary / area;

    // nZEB uyumluluk
    const isEnergyCompliant = primaryIntensity <= NZEB_THRESHOLDS.primaryEnergy;
    const isRenewableCompliant = renewableShare >= NZEB_THRESHOLDS.renewableShare;
    const isNZEBCompliant = isEnergyCompliant && isRenewableCompliant;

    // Performans seviyesi
    const performanceLevel = getPerformanceLevel(primaryIntensity, 'energy');

    // Skor hesaplama
    let score = 0;
    if (primaryIntensity <= 50) score = 100;
    else if (primaryIntensity <= 100) score = 80;
    else if (primaryIntensity <= 150) score = 60;
    else if (primaryIntensity <= 250) score = 40;
    else if (primaryIntensity <= 400) score = 20;
    else score = 0;

    // nZEB'e ulaşmak için gerekli iyileştirme
    let nzebGap = null;
    if (!isNZEBCompliant) {
      const energyReduction = isEnergyCompliant ? 0 : primaryIntensity - NZEB_THRESHOLDS.primaryEnergy;
      const renewableIncrease = isRenewableCompliant ? 0 : NZEB_THRESHOLDS.renewableShare - renewableShare;
      nzebGap = {
        energyReduction: energyReduction.toFixed(1),
        renewableIncrease: renewableIncrease.toFixed(1)
      };
    }

    return {
      sourceResults,
      totalFinal: Math.round(totalFinal),
      totalPrimary: Math.round(totalPrimary),
      totalRenewable: Math.round(totalRenewable),
      renewableShare: parseFloat(renewableShare.toFixed(1)),
      finalIntensity: parseFloat(finalIntensity.toFixed(1)),
      primaryIntensity: parseFloat(primaryIntensity.toFixed(1)),
      isEnergyCompliant,
      isRenewableCompliant,
      isNZEBCompliant,
      performanceLevel,
      score,
      nzebGap,
      area
    };
  }, [inputs]);

  // Otomatik hesaplama
  useEffect(() => {
    const result = calculate();
    setResults(result);
  }, [calculate]);

  // Input değişikliği
  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  // Hesapla butonu
  const handleCalculate = () => {
    if (!validateCalculatorInputs(inputs, [
      { key: 'buildingArea', label: 'Bina Kullanım Alanı (m²)' }
    ], toast)) return;

    const result = calculate();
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
      electricity: '',
      naturalGas: '',
      fuelOil: '',
      lpg: '',
      coal: '',
      districtHeating: '',
      solar: '',
      other: '',
      buildingArea: building?.area || 1000
    });
    setResults(null);
  };

  const tabs = [
    { id: 'input', label: 'Enerji Girişi', icon: '⚡' },
    { id: 'results', label: 'Sonuçlar', icon: '📊' },
    { id: 'nzeb', label: 'nZEB Analizi', icon: '🏠' }
  ];

  const styles = {
    sourceGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px'
    },
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '16px',
      marginTop: '20px'
    },
    breakdownTable: {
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
    pefBadge: (pef) => ({
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: '4px',
      backgroundColor: pef >= 2 ? 'rgba(220, 53, 69, 0.2)' : pef >= 1 ? 'rgba(255, 193, 7, 0.2)' : 'rgba(40, 167, 69, 0.2)',
      color: pef >= 2 ? '#dc3545' : pef >= 1 ? '#ffc107' : '#28a745',
      fontSize: '12px',
      fontWeight: '600'
    }),
    chartContainer: {
      display: 'flex',
      justifyContent: 'center',
      gap: '40px',
      flexWrap: 'wrap',
      marginTop: '20px'
    },
    barChart: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      marginTop: '20px'
    },
    barRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    barLabel: {
      width: '120px',
      fontSize: '12px',
      color: '#94a3b8'
    },
    barContainer: {
      flex: 1,
      height: '24px',
      backgroundColor: 'rgba(148, 163, 184, 0.1)',
      borderRadius: '4px',
      overflow: 'hidden'
    },
    bar: (percentage, color) => ({
      height: '100%',
      width: `${Math.min(percentage, 100)}%`,
      backgroundColor: color,
      borderRadius: '4px',
      transition: 'width 0.3s ease'
    }),
    barValue: {
      width: '80px',
      fontSize: '12px',
      color: '#e2e8f0',
      textAlign: 'right'
    },
    performanceContainer: {
      display: 'flex',
      justifyContent: 'center',
      marginTop: '20px'
    }
  };

  // Kaynak renkleri
  const sourceColors = {
    electricity: '#3b82f6',
    naturalGas: '#f97316',
    fuelOil: '#8b5cf6',
    lpg: '#06b6d4',
    coal: '#6b7280',
    districtHeating: '#ec4899',
    solar: '#22c55e',
    other: '#94a3b8'
  };

  return (
    <CalculatorWrapper
      title="Birincil Enerji Hesaplayıcı"
      subtitle="BEP-TR Yönetmeliğine göre"
      tabs={tabs}
      onCalculate={handleCalculate}
      onReset={handleReset}
      headerColor="#10b981"
    >
      {({ activeTab }) => (
        <>
          {/* Enerji Girişi Sekmesi */}
          {activeTab === 'input' && (
            <>
              <CalculatorSection
                title="Bina Bilgileri"
              >
                <CalculatorInput
                  label="Bina Kullanım Alanı"
                  value={inputs.buildingArea}
                  onChange={(v) => handleInputChange('buildingArea', v)}
                  unit="m²"
                  min={1}
                  helpText="Toplam kullanım alanı"
                />
              </CalculatorSection>

              <CalculatorSection
                title="Yıllık Enerji Tüketimleri"
                description="Her kaynak için yıllık tüketim miktarını girin"
              >
                <div style={styles.sourceGrid}>
                  {Object.entries(PEF_FACTORS).map(([source, factor]) => (
                    <CalculatorInput
                      key={source}
                      label={`${factor.label} (PEF: ${factor.value})`}
                      value={inputs[source]}
                      onChange={(v) => handleInputChange(source, v)}
                      unit={factor.unit}
                      placeholder="0"
                      helpText={factor.conversionToKwh ? `1 ${factor.unit} = ${factor.conversionToKwh} kWh` : null}
                    />
                  ))}
                </div>
              </CalculatorSection>

              <InfoBox type="info" title="Birincil Enerji Faktörleri (PEF)">
                Birincil enerji, üretim ve iletim kayıplarını içerir. Türkiye için:
                <br />
                • Elektrik: 2.36 (şebeke ortalaması)
                • Doğalgaz: 1.0 (doğrudan yakıt)
                • Güneş Enerjisi: 0 (yenilenebilir)
              </InfoBox>
            </>
          )}

          {/* Sonuçlar Sekmesi */}
          {activeTab === 'results' && results && (
            <>
              <div style={styles.resultGrid}>
                <ResultCard
                  title="Son Enerji"
                  value={results.totalFinal.toLocaleString('tr-TR')}
                  unit="kWh/yıl"
                  color="#3b82f6"
                  icon="⚡"
                />
                <ResultCard
                  title="Birincil Enerji"
                  value={results.totalPrimary.toLocaleString('tr-TR')}
                  unit="kWh/yıl"
                  color="#10b981"
                  icon="🔋"
                />
                <ResultCard
                  title="Birincil Enerji Yoğunluğu"
                  value={results.primaryIntensity}
                  unit="kWh/m²/yıl"
                  color={results.performanceLevel?.color || '#94a3b8'}
                  icon="📊"
                />
                <ResultCard
                  title="Yenilenebilir Oran"
                  value={results.renewableShare}
                  unit="%"
                  color={results.renewableShare >= 30 ? '#22c55e' : '#ffc107'}
                  icon="☀️"
                />
              </div>

              {/* Performans Rozeti */}
              <div style={styles.performanceContainer}>
                <PerformanceBadge
                  value={results.primaryIntensity}
                  type="energy"
                  size="large"
                />
              </div>

              {/* Kaynak Dağılımı Tablosu */}
              {Object.keys(results.sourceResults).length > 0 && (
                <CalculatorSection
                  title="Enerji Kaynağı Dağılımı"
                  style={{ marginTop: '24px' }}
                >
                  <table style={styles.breakdownTable}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Kaynak</th>
                        <th style={styles.th}>Tüketim</th>
                        <th style={styles.th}>Son Enerji</th>
                        <th style={styles.th}>PEF</th>
                        <th style={styles.th}>Birincil Enerji</th>
                        <th style={styles.th}>Pay</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(results.sourceResults).map(([source, data]) => {
                        const percentage = (data.primaryEnergy / results.totalPrimary * 100).toFixed(1);
                        return (
                          <tr key={source}>
                            <td style={styles.td}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{
                                  width: '10px',
                                  height: '10px',
                                  borderRadius: '50%',
                                  backgroundColor: sourceColors[source]
                                }}></span>
                                {data.label}
                              </div>
                            </td>
                            <td style={styles.td}>
                              {data.rawValue.toLocaleString('tr-TR')} {data.unit}
                            </td>
                            <td style={styles.td}>
                              {Math.round(data.finalEnergy).toLocaleString('tr-TR')} kWh
                            </td>
                            <td style={styles.td}>
                              <span style={styles.pefBadge(data.pef)}>×{data.pef}</span>
                            </td>
                            <td style={styles.td}>
                              {Math.round(data.primaryEnergy).toLocaleString('tr-TR')} kWh
                            </td>
                            <td style={styles.td}>{percentage}%</td>
                          </tr>
                        );
                      })}
                      <tr style={{ backgroundColor: 'rgba(148, 163, 184, 0.1)' }}>
                        <td style={{ ...styles.td, fontWeight: 'bold' }}>Toplam</td>
                        <td style={styles.td}>-</td>
                        <td style={{ ...styles.td, fontWeight: 'bold' }}>
                          {results.totalFinal.toLocaleString('tr-TR')} kWh
                        </td>
                        <td style={styles.td}>-</td>
                        <td style={{ ...styles.td, fontWeight: 'bold' }}>
                          {results.totalPrimary.toLocaleString('tr-TR')} kWh
                        </td>
                        <td style={styles.td}>100%</td>
                      </tr>
                    </tbody>
                  </table>
                </CalculatorSection>
              )}

              {/* Görsel Dağılım */}
              <CalculatorSection title="Kaynak Dağılımı (Görsel)" style={{ marginTop: '20px' }}>
                <div style={styles.barChart}>
                  {Object.entries(results.sourceResults).map(([source, data]) => {
                    const percentage = (data.primaryEnergy / results.totalPrimary * 100);
                    return (
                      <div key={source} style={styles.barRow}>
                        <div style={styles.barLabel}>{data.label}</div>
                        <div style={styles.barContainer}>
                          <div style={styles.bar(percentage, sourceColors[source])}></div>
                        </div>
                        <div style={styles.barValue}>{percentage.toFixed(1)}%</div>
                      </div>
                    );
                  })}
                </div>
              </CalculatorSection>
            </>
          )}

          {/* nZEB Analizi Sekmesi */}
          {activeTab === 'nzeb' && results && (
            <>
              <div style={styles.chartContainer}>
                <NZEBBadge
                  primaryEnergy={results.primaryIntensity}
                  renewableShare={results.renewableShare}
                  threshold={NZEB_THRESHOLDS.primaryEnergy}
                  renewableThreshold={NZEB_THRESHOLDS.renewableShare}
                />
              </div>

              <CalculatorSection title="nZEB Gereksinimleri" style={{ marginTop: '24px' }}>
                <InfoBox type="info" title="nZEB Nedir?">
                  Yaklaşık Sıfır Enerjili Bina (nZEB), çok yüksek enerji performansına sahip ve
                  geriye kalan düşük miktardaki enerji ihtiyacının önemli ölçüde yenilenebilir
                  kaynaklardan karşılandığı binalardır.
                </InfoBox>

                <table style={{ ...styles.breakdownTable, marginTop: '16px' }}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Kriter</th>
                      <th style={styles.th}>Gereksinim</th>
                      <th style={styles.th}>Mevcut</th>
                      <th style={styles.th}>Durum</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={styles.td}>Birincil Enerji Yoğunluğu</td>
                      <td style={styles.td}>≤ {NZEB_THRESHOLDS.primaryEnergy} kWh/m²/yıl</td>
                      <td style={styles.td}>{results.primaryIntensity} kWh/m²/yıl</td>
                      <td style={styles.td}>
                        <span style={{
                          color: results.isEnergyCompliant ? '#22c55e' : '#ef4444',
                          fontWeight: 'bold'
                        }}>
                          {results.isEnergyCompliant ? '✓ Uygun' : '✗ Uygun Değil'}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td style={styles.td}>Yenilenebilir Enerji Oranı</td>
                      <td style={styles.td}>≥ %{NZEB_THRESHOLDS.renewableShare}</td>
                      <td style={styles.td}>%{results.renewableShare}</td>
                      <td style={styles.td}>
                        <span style={{
                          color: results.isRenewableCompliant ? '#22c55e' : '#ef4444',
                          fontWeight: 'bold'
                        }}>
                          {results.isRenewableCompliant ? '✓ Uygun' : '✗ Uygun Değil'}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </CalculatorSection>

              {/* İyileştirme Önerileri */}
              {results.nzebGap && (
                <CalculatorSection title="nZEB'e Ulaşmak İçin" style={{ marginTop: '20px' }}>
                  {!results.isEnergyCompliant && (
                    <InfoBox type="warning" title="Enerji Azaltımı Gerekli">
                      Birincil enerji yoğunluğunu <strong>{results.nzebGap.energyReduction} kWh/m²/yıl</strong> azaltmanız gerekmektedir.
                      <br /><br />
                      Öneriler:
                      <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                        <li>Yapı kabuğu iyileştirmesi (yalıtım, pencere)</li>
                        <li>Verimli ısıtma/soğutma sistemleri</li>
                        <li>LED aydınlatma dönüşümü</li>
                        <li>Enerji geri kazanım sistemleri</li>
                      </ul>
                    </InfoBox>
                  )}
                  {!results.isRenewableCompliant && (
                    <InfoBox type="warning" title="Yenilenebilir Enerji Artışı Gerekli" style={{ marginTop: '12px' }}>
                      Yenilenebilir enerji oranını <strong>%{results.nzebGap.renewableIncrease}</strong> artırmanız gerekmektedir.
                      <br /><br />
                      Öneriler:
                      <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                        <li>Çatı üstü güneş paneli (PV) kurulumu</li>
                        <li>Güneş enerjili su ısıtma sistemleri</li>
                        <li>Isı pompası sistemleri</li>
                        <li>Yeşil enerji satın alımı</li>
                      </ul>
                    </InfoBox>
                  )}
                </CalculatorSection>
              )}

              {results.isNZEBCompliant && (
                <InfoBox type="success" title="Tebrikler!" style={{ marginTop: '20px' }}>
                  Bu bina nZEB gereksinimlerini karşılamaktadır! Yüksek enerji performansı ve
                  yenilenebilir enerji kullanımı ile sürdürülebilir bir yapı örneği oluşturmaktadır.
                </InfoBox>
              )}
            </>
          )}

          {/* Sonuç yoksa */}
          {!results && (activeTab === 'results' || activeTab === 'nzeb') && (
            <InfoBox type="info" title="Veri Bekleniyor">
              Sonuçları görmek için "Enerji Girişi" sekmesinden tüketim verilerini girin.
            </InfoBox>
          )}
        </>
      )}
    </CalculatorWrapper>
  );
};

export default PrimaryEnergyCalculator;
