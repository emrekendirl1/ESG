import React, { useState, useMemo } from 'react';
// Calculator component
import PVSystemCalculator from '../Calculators/PVSystemCalculator';

/**
 * Yenilenebilir Enerji Şablonu
 * ENV-R01 ile ENV-R06 arası parametreler için özelleştirilmiş arayüz
 * Güneş paneli, ısı pompası, yenilenebilir enerji oranı
 *
 * Hesaplayıcı entegrasyonu:
 * - ENV-R01: PVSystemCalculator (Güneş paneli fizibilite ve ekonomik analiz)
 */
const RenewableEnergyTemplate = ({ building, parameter, onSave, onCalculatorUpdate }) => {
  const [selectedValue, setSelectedValue] = useState(
    building?.scores?.[parameter.code] || ''
  );
  const [installedCapacity, setInstalledCapacity] = useState('');
  const [annualProduction, setAnnualProduction] = useState('');
  const [installationYear, setInstallationYear] = useState('');

  // Parametre tiplerine göre sistem verileri
  const systemData = useMemo(() => {
    const systems = {
      'ENV-R01': { // Güneş Paneli Varlığı
        name: 'Güneş Paneli (PV) Sistemi',
        icon: '☀️',
        color: '#f59e0b',
        hasCapacityInput: true,
        targets: {
          capacity: 50, // kWp hedef
          production: 75000 // kWh/yıl hedef
        },
        benefits: [
          { icon: '💰', label: 'Enerji Tasarrufu', value: '~₺50,000/yıl' },
          { icon: '🌱', label: 'CO₂ Azaltma', value: '~45 ton/yıl' },
          { icon: '⚡', label: 'Öz Tüketim', value: '%30-40' }
        ]
      },
      'ENV-R02': { // PV Kurulu Güç
        name: 'PV Kurulu Güç Kapasitesi',
        icon: '⚡',
        color: '#eab308',
        hasCapacityInput: true,
        unit: 'kWp',
        targets: {
          capacity: 100
        },
        benefits: [
          { icon: '📊', label: 'Yıllık Üretim', value: '~1,500 kWh/kWp' },
          { icon: '💵', label: 'Geri Ödeme', value: '4-6 yıl' },
          { icon: '🏭', label: 'Karbon Kredisi', value: 'Uygun' }
        ]
      },
      'ENV-R03': { // Yıllık PV Üretimi
        name: 'Yıllık PV Üretimi',
        icon: '🔋',
        color: '#84cc16',
        hasProductionInput: true,
        unit: '%',
        targets: {
          production: 50 // Tüketimin %50'si
        },
        benefits: [
          { icon: '🎯', label: 'Hedef', value: 'Tüketimin >%50' },
          { icon: '💡', label: 'Şebeke Bağımsızlığı', value: 'Yüksek' },
          { icon: '📈', label: 'Değer Artışı', value: '+%5-10' }
        ]
      },
      'ENV-R04': { // Güneş Enerjili Sıcak Su
        name: 'Güneş Enerjili Sıcak Su Sistemi',
        icon: '🌡️',
        color: '#f97316',
        hasCapacityInput: false,
        benefits: [
          { icon: '♨️', label: 'Sıcak Su Tasarrufu', value: '%60-80' },
          { icon: '💰', label: 'Maliyet Düşüşü', value: '~₺15,000/yıl' },
          { icon: '🔧', label: 'Bakım', value: 'Düşük' }
        ]
      },
      'ENV-R05': { // Isı Pompası Kullanımı
        name: 'Isı Pompası Sistemi',
        icon: '🔄',
        color: '#06b6d4',
        hasCapacityInput: true,
        unit: 'kW',
        targets: {
          capacity: 50
        },
        benefits: [
          { icon: '⚡', label: 'COP Değeri', value: '3.5-5.0' },
          { icon: '🌱', label: 'Emisyon Azaltma', value: '%50-70' },
          { icon: '❄️', label: 'Isıtma + Soğutma', value: 'Var' }
        ]
      },
      'ENV-R06': { // Yenilenebilir Enerji Oranı
        name: 'Yenilenebilir Enerji Oranı',
        icon: '🌿',
        color: '#10b981',
        hasProductionInput: true,
        unit: '%',
        targets: {
          production: 70
        },
        benefits: [
          { icon: '🎯', label: 'Hedef', value: '%70-100' },
          { icon: '📜', label: 'Yeşil Sertifika', value: 'I-REC/GO' },
          { icon: '🏆', label: 'ESG Rating', value: 'AAA' }
        ]
      }
    };
    return systems[parameter.code] || systems['ENV-R01'];
  }, [parameter.code]);

  // Performans hesapla
  const performance = useMemo(() => {
    if (!selectedValue) return null;

    const option = parameter.options.find(o => o.value === selectedValue);
    if (!option) return null;

    const score = option.score;
    const maxScore = parameter.maxScore;
    const percentage = Math.round((score / maxScore) * 100);

    let level, color, bgColor, ringColor;
    if (percentage >= 80) {
      level = 'Mükemmel';
      color = '#059669';
      bgColor = 'rgba(5, 150, 105, 0.1)';
      ringColor = '#10b981';
    } else if (percentage >= 60) {
      level = 'İyi';
      color = '#84cc16';
      bgColor = 'rgba(132, 204, 22, 0.1)';
      ringColor = '#84cc16';
    } else if (percentage >= 40) {
      level = 'Orta';
      color = '#f59e0b';
      bgColor = 'rgba(245, 158, 11, 0.1)';
      ringColor = '#f59e0b';
    } else {
      level = 'Düşük';
      color = '#ef4444';
      bgColor = 'rgba(239, 68, 68, 0.1)';
      ringColor = '#ef4444';
    }

    return { score, maxScore, percentage, level, color, bgColor, ringColor, option };
  }, [selectedValue, parameter]);

  // Enerji üretim hesaplaması
  const energyCalculation = useMemo(() => {
    if (!installedCapacity) return null;
    const capacity = parseFloat(installedCapacity);
    const annualKWh = capacity * 1500; // Türkiye ortalaması
    const monthlySavings = (annualKWh * 2.5) / 12; // ₺/kWh ortalama
    const co2Reduction = (annualKWh * 0.5) / 1000; // ton CO2

    return {
      annualKWh: Math.round(annualKWh),
      monthlySavings: Math.round(monthlySavings),
      annualSavings: Math.round(monthlySavings * 12),
      co2Reduction: co2Reduction.toFixed(1)
    };
  }, [installedCapacity]);

  // Öneriler
  const recommendations = useMemo(() => {
    if (!performance) return [];
    const recs = [];

    if (selectedValue === 'Yok' || selectedValue === '%0') {
      recs.push({
        type: 'info',
        icon: '💡',
        title: 'Yatırım Fırsatı',
        text: 'Yenilenebilir enerji yatırımı yaparak enerji maliyetlerinizi düşürebilir ve karbon ayak izinizi azaltabilirsiniz.'
      });
    }

    if (performance.percentage < 50) {
      recs.push({
        type: 'warning',
        icon: '📈',
        title: 'Kapasite Artırma',
        text: 'Mevcut kapasiteyi artırarak daha yüksek verimlilik elde edebilirsiniz.'
      });
    }

    if (performance.percentage >= 80) {
      recs.push({
        type: 'success',
        icon: '✅',
        title: 'Örnek Performans',
        text: 'Yenilenebilir enerji kullanımınız sektör ortalamasının üzerinde. Bu başarıyı ESG raporlarınızda öne çıkarın.'
      });
    }

    if (parameter.code === 'ENV-R01' && selectedValue === 'Var - Aktif') {
      recs.push({
        type: 'info',
        icon: '🔋',
        title: 'Enerji Depolama',
        text: 'Batarya sistemi ekleyerek güneş enerjisini gece saatlerinde de kullanabilirsiniz.'
      });
    }

    if (parameter.code === 'ENV-R06' && performance.percentage < 70) {
      recs.push({
        type: 'info',
        icon: '📜',
        title: 'Yeşil Enerji Sertifikası',
        text: 'I-REC veya GO sertifikaları satın alarak yenilenebilir enerji oranınızı artırabilirsiniz.'
      });
    }

    return recs;
  }, [performance, selectedValue, parameter.code]);

  const styles = {
    container: {
      background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
      borderRadius: '16px',
      padding: '24px',
      color: '#e2e8f0',
      minHeight: '700px'
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      marginBottom: '24px',
      paddingBottom: '16px',
      borderBottom: '1px solid rgba(255,255,255,0.1)',
      height: '80px',
      flexShrink: 0
    },
    icon: {
      width: '60px',
      height: '60px',
      borderRadius: '16px',
      background: `linear-gradient(135deg, ${systemData.color}40, ${systemData.color}20)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '32px'
    },
    headerInfo: {
      flex: 1
    },
    title: {
      fontSize: '22px',
      fontWeight: '700',
      color: '#f1f5f9',
      marginBottom: '4px'
    },
    subtitle: {
      fontSize: '14px',
      color: '#94a3b8'
    },
    badge: {
      padding: '6px 14px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '600',
      background: `${systemData.color}20`,
      color: systemData.color
    },
    mainGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '24px'
    },
    card: {
      background: 'rgba(30, 41, 59, 0.5)',
      borderRadius: '12px',
      padding: '20px',
      border: '1px solid rgba(255,255,255,0.05)'
    },
    cardTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#e2e8f0',
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    formGroup: {
      marginBottom: '16px'
    },
    label: {
      display: 'block',
      fontSize: '13px',
      fontWeight: '500',
      color: '#94a3b8',
      marginBottom: '8px'
    },
    select: {
      width: '100%',
      padding: '12px',
      borderRadius: '8px',
      border: '1px solid rgba(255,255,255,0.1)',
      background: 'rgba(15, 23, 42, 0.8)',
      color: '#e2e8f0',
      fontSize: '14px',
      cursor: 'pointer'
    },
    input: {
      width: '100%',
      padding: '12px',
      borderRadius: '8px',
      border: '1px solid rgba(255,255,255,0.1)',
      background: 'rgba(15, 23, 42, 0.8)',
      color: '#e2e8f0',
      fontSize: '14px'
    },
    hint: {
      fontSize: '12px',
      color: '#64748b',
      marginTop: '6px'
    },
    // Donut Chart
    donutContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '24px'
    },
    donutSvg: {
      width: '200px',
      height: '200px'
    },
    donutCenter: {
      textAlign: 'center'
    },
    donutValue: {
      fontSize: '42px',
      fontWeight: '700'
    },
    donutLabel: {
      fontSize: '13px',
      color: '#64748b',
      marginTop: '4px'
    },
    performanceBadge: {
      display: 'inline-block',
      padding: '8px 20px',
      borderRadius: '20px',
      fontWeight: '600',
      fontSize: '14px',
      marginTop: '16px'
    },
    // Benefits Grid
    benefitsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '12px',
      marginTop: '20px'
    },
    benefitCard: {
      background: 'rgba(15, 23, 42, 0.5)',
      padding: '16px',
      borderRadius: '10px',
      textAlign: 'center'
    },
    benefitIcon: {
      fontSize: '24px',
      marginBottom: '8px'
    },
    benefitLabel: {
      fontSize: '11px',
      color: '#64748b',
      marginBottom: '4px'
    },
    benefitValue: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#f1f5f9'
    },
    // Solar Production Card
    solarCard: {
      background: `linear-gradient(135deg, ${systemData.color}20, ${systemData.color}05)`,
      border: `1px solid ${systemData.color}30`,
      borderRadius: '12px',
      padding: '20px',
      marginTop: '20px'
    },
    solarTitle: {
      fontSize: '15px',
      fontWeight: '600',
      color: '#f1f5f9',
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    solarGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '12px'
    },
    solarStat: {
      background: 'rgba(15, 23, 42, 0.5)',
      padding: '14px',
      borderRadius: '8px'
    },
    solarStatLabel: {
      fontSize: '11px',
      color: '#64748b',
      marginBottom: '4px'
    },
    solarStatValue: {
      fontSize: '18px',
      fontWeight: '700',
      color: systemData.color
    },
    solarStatUnit: {
      fontSize: '12px',
      color: '#94a3b8',
      marginLeft: '4px'
    },
    // Recommendations
    recommendationItem: (type) => ({
      background: type === 'danger' ? 'rgba(239, 68, 68, 0.1)' :
                  type === 'warning' ? 'rgba(245, 158, 11, 0.1)' :
                  type === 'success' ? 'rgba(16, 185, 129, 0.1)' :
                  'rgba(59, 130, 246, 0.1)',
      border: `1px solid ${
        type === 'danger' ? 'rgba(239, 68, 68, 0.2)' :
        type === 'warning' ? 'rgba(245, 158, 11, 0.2)' :
        type === 'success' ? 'rgba(16, 185, 129, 0.2)' :
        'rgba(59, 130, 246, 0.2)'
      }`,
      borderRadius: '10px',
      padding: '14px',
      marginBottom: '10px'
    }),
    recTitle: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#f1f5f9',
      marginBottom: '4px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    recText: {
      fontSize: '13px',
      color: '#94a3b8',
      lineHeight: '1.5'
    },
    saveButton: {
      width: '100%',
      padding: '14px',
      borderRadius: '10px',
      border: 'none',
      background: `linear-gradient(135deg, ${systemData.color}, ${systemData.color}80)`,
      color: 'white',
      fontSize: '15px',
      fontWeight: '600',
      cursor: 'pointer',
      marginTop: '20px',
      transition: 'all 0.2s ease'
    },
    fullWidth: {
      gridColumn: '1 / -1'
    }
  };

  const handleSave = () => {
    if (onSave && selectedValue) {
      onSave({
        code: parameter.code,
        value: selectedValue,
        score: performance?.score || 0,
        additionalData: {
          installedCapacity,
          annualProduction,
          installationYear
        }
      });
    }
  };

  // Donut chart için SVG path hesaplama
  const donutPath = useMemo(() => {
    if (!performance) return '';
    const percentage = performance.percentage;
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (circumference * percentage / 100);
    return { strokeDasharray, strokeDashoffset, circumference };
  }, [performance]);

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.icon}>{systemData.icon}</div>
        <div style={styles.headerInfo}>
          <div style={styles.title}>{parameter.name}</div>
          <div style={styles.subtitle}>{parameter.code} - {parameter.description}</div>
        </div>
        <span style={styles.badge}>Yenilenebilir Enerji</span>
      </div>

      {/* Main Grid */}
      <div style={styles.mainGrid}>
        {/* Left - Form */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <span>⚙️</span> Sistem Bilgileri
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>{systemData.name}</label>
            <select
              style={styles.select}
              value={selectedValue}
              onChange={(e) => setSelectedValue(e.target.value)}
            >
              <option value="">Seçiniz...</option>
              {parameter.options.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.value} - {opt.detail}
                </option>
              ))}
            </select>
          </div>

          {systemData.hasCapacityInput && (
            <div style={styles.formGroup}>
              <label style={styles.label}>Kurulu Kapasite ({systemData.unit || 'kWp'})</label>
              <input
                type="number"
                style={styles.input}
                value={installedCapacity}
                onChange={(e) => setInstalledCapacity(e.target.value)}
                placeholder="Örn: 50"
                min="0"
              />
              <div style={styles.hint}>Sistemin toplam kurulu kapasitesi</div>
            </div>
          )}

          {systemData.hasProductionInput && (
            <div style={styles.formGroup}>
              <label style={styles.label}>Yıllık Üretim / Oran</label>
              <input
                type="number"
                style={styles.input}
                value={annualProduction}
                onChange={(e) => setAnnualProduction(e.target.value)}
                placeholder="Örn: 75000 kWh veya %30"
                min="0"
              />
              <div style={styles.hint}>Yıllık üretim miktarı veya toplam tüketimdeki oran</div>
            </div>
          )}

          <div style={styles.formGroup}>
            <label style={styles.label}>Kurulum Yılı</label>
            <input
              type="number"
              style={styles.input}
              value={installationYear}
              onChange={(e) => setInstallationYear(e.target.value)}
              placeholder="Örn: 2022"
              min="2000"
              max="2030"
            />
            <div style={styles.hint}>Sistemin devreye alındığı yıl</div>
          </div>

          {/* Benefits */}
          <div style={styles.benefitsGrid}>
            {systemData.benefits.map((benefit, idx) => (
              <div key={idx} style={styles.benefitCard}>
                <div style={styles.benefitIcon}>{benefit.icon}</div>
                <div style={styles.benefitLabel}>{benefit.label}</div>
                <div style={styles.benefitValue}>{benefit.value}</div>
              </div>
            ))}
          </div>

          <button style={styles.saveButton} onClick={handleSave} disabled={!selectedValue}>
            💾 Kaydet
          </button>
        </div>

        {/* Right - Visualization */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <span>📊</span> Performans Analizi
          </div>

          {/* Donut Chart */}
          <div style={styles.donutContainer}>
            <svg style={styles.donutSvg} viewBox="0 0 200 200">
              {/* Background circle */}
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="16"
              />
              {/* Progress circle */}
              {performance && (
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke={performance.ringColor}
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeDasharray={donutPath.strokeDasharray}
                  strokeDashoffset={donutPath.strokeDashoffset}
                  transform="rotate(-90 100 100)"
                  style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                />
              )}
              {/* Center text */}
              <text
                x="100"
                y="95"
                textAnchor="middle"
                fontSize="36"
                fontWeight="700"
                fill={performance?.color || '#94a3b8'}
              >
                {performance ? `${performance.percentage}%` : '--'}
              </text>
              <text
                x="100"
                y="120"
                textAnchor="middle"
                fontSize="12"
                fill="#64748b"
              >
                {performance?.level || 'Değer Giriniz'}
              </text>
            </svg>

            {performance && (
              <span style={{
                ...styles.performanceBadge,
                background: performance.bgColor,
                color: performance.color
              }}>
                {performance.score}/{performance.maxScore} Puan
              </span>
            )}
          </div>

          {/* Solar Production Calculation */}
          {energyCalculation && (
            <div style={styles.solarCard}>
              <div style={styles.solarTitle}>
                <span>☀️</span> Tahmini Üretim Hesabı
              </div>
              <div style={styles.solarGrid}>
                <div style={styles.solarStat}>
                  <div style={styles.solarStatLabel}>Yıllık Üretim</div>
                  <div style={styles.solarStatValue}>
                    {energyCalculation.annualKWh.toLocaleString()}
                    <span style={styles.solarStatUnit}>kWh</span>
                  </div>
                </div>
                <div style={styles.solarStat}>
                  <div style={styles.solarStatLabel}>Yıllık Tasarruf</div>
                  <div style={styles.solarStatValue}>
                    ₺{energyCalculation.annualSavings.toLocaleString()}
                  </div>
                </div>
                <div style={styles.solarStat}>
                  <div style={styles.solarStatLabel}>Aylık Tasarruf</div>
                  <div style={styles.solarStatValue}>
                    ₺{energyCalculation.monthlySavings.toLocaleString()}
                  </div>
                </div>
                <div style={styles.solarStat}>
                  <div style={styles.solarStatLabel}>CO₂ Azaltma</div>
                  <div style={styles.solarStatValue}>
                    {energyCalculation.co2Reduction}
                    <span style={styles.solarStatUnit}>ton/yıl</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <div style={{ marginTop: '20px' }}>
              <div style={{ ...styles.cardTitle, marginBottom: '12px' }}>
                <span>💡</span> Öneriler
              </div>
              {recommendations.map((rec, idx) => (
                <div key={idx} style={styles.recommendationItem(rec.type)}>
                  <div style={styles.recTitle}>
                    <span>{rec.icon}</span> {rec.title}
                  </div>
                  <div style={styles.recText}>{rec.text}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Advanced Calculator Section for ENV-R01 */}
      {parameter.hasCalculatorInput && parameter.calculatorType === 'pvSystem' && (
        <div style={{ marginTop: '24px' }}>
          <div style={{
            fontSize: '16px',
            fontWeight: '600',
            color: '#e2e8f0',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span>🧮</span> PV Sistem Fizibilite Hesaplayıcı
          </div>

          <PVSystemCalculator
            building={building}
            initialData={building?.calculatorData?.[parameter.code]}
            onCalculate={(result) => {
              if (onCalculatorUpdate) {
                onCalculatorUpdate(parameter.code, result);
              }
              if (onSave) {
                onSave({
                  code: parameter.code,
                  value: result.scoreValue,
                  score: result.scoreValue,
                  calculatorData: result.data
                });
              }
            }}
          />
        </div>
      )}
    </div>
  );
};

export default RenewableEnergyTemplate;
