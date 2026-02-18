import React, { useState, useMemo } from 'react';

/**
 * Su Yönetimi Şablonu
 * ENV-W01 ile ENV-W06 arası parametreler için özelleştirilmiş arayüz
 * Su tüketimi, tasarruf, geri dönüşüm sistemleri
 */
const WaterManagementTemplate = ({ building, parameter, onSave }) => {
  const [selectedValue, setSelectedValue] = useState(
    building?.scores?.[parameter.code] || ''
  );
  const [consumptionValue, setConsumptionValue] = useState('');
  const [buildingArea, setBuildingArea] = useState(building?.area || '');
  const [occupantCount, setOccupantCount] = useState('');

  // Parametre tiplerine göre sistem verileri
  const systemData = useMemo(() => {
    const systems = {
      'ENV-W01': { // Yıllık Su Tüketimi
        name: 'Yıllık Su Tüketimi',
        icon: '💧',
        color: '#3b82f6',
        unit: 'L/m²/yıl',
        hasConsumptionInput: true,
        benchmarks: {
          excellent: 300,
          good: 600,
          average: 1000,
          poor: 2000
        },
        tips: [
          'Düşük akışlı musluklar kullanın',
          'Sızıntıları düzenli kontrol edin',
          'Yağmur suyu toplama sistemi kurun'
        ]
      },
      'ENV-W02': { // Birim Alan Su Tüketimi
        name: 'Birim Alan Su Tüketimi',
        icon: '📐',
        color: '#0ea5e9',
        unit: 'm³/m²/yıl',
        hasConsumptionInput: true,
        benchmarks: {
          excellent: 0.5,
          good: 1.0,
          average: 2.0,
          poor: 3.0
        },
        tips: [
          'm² başına 0.5 m³ altı hedefleyin',
          'Sensörlü armatürler kullanın',
          'Gri su geri dönüşümü değerlendirin'
        ]
      },
      'ENV-W03': { // Su Tasarruflu Armatür
        name: 'Su Tasarruflu Armatürler',
        icon: '🚿',
        color: '#06b6d4',
        fixtureTypes: [
          { name: 'Düşük Akışlı Musluk', savings: '%30-50', icon: '🚰' },
          { name: 'Çift Basmalı Klozet', savings: '%50-70', icon: '🚽' },
          { name: 'Sensörlü Armatür', savings: '%40-60', icon: '📡' },
          { name: 'Aeratörlü Duş', savings: '%25-40', icon: '🚿' }
        ],
        tips: [
          'WaterSense etiketli ürünler tercih edin',
          'Eski armatürleri değiştirin',
          'Düzenli bakım yapın'
        ]
      },
      'ENV-W04': { // Yağmur Suyu Toplama
        name: 'Yağmur Suyu Toplama Sistemi',
        icon: '🌧️',
        color: '#8b5cf6',
        systemComponents: [
          { name: 'Çatı Toplama', status: 'Temel', icon: '🏠' },
          { name: 'Filtrasyon', status: 'İyi', icon: '🔧' },
          { name: 'Depolama Tankı', status: 'İyi', icon: '🛢️' },
          { name: 'Pompa Sistemi', status: 'Kapsamlı', icon: '⚙️' }
        ],
        tips: [
          'Bahçe sulama için kullanın',
          'WC rezervuarlarına yönlendirin',
          'Minimum 5m³ depolama kapasitesi'
        ]
      },
      'ENV-W05': { // Gri Su Geri Dönüşüm
        name: 'Gri Su Geri Dönüşüm Sistemi',
        icon: '♻️',
        color: '#22c55e',
        recycleProcess: [
          { step: 1, name: 'Toplama', desc: 'Lavabo, duş, çamaşır suyu' },
          { step: 2, name: 'Filtrasyon', desc: 'Mekanik filtreleme' },
          { step: 3, name: 'Arıtma', desc: 'Biyolojik/kimyasal arıtma' },
          { step: 4, name: 'Depolama', desc: 'Temiz su tankı' },
          { step: 5, name: 'Yeniden Kullanım', desc: 'WC, sulama vb.' }
        ],
        tips: [
          'Yıllık %30-50 su tasarrufu',
          'Düzenli su kalitesi testi',
          'Sağlık kodlarına uygunluk'
        ]
      },
      'ENV-W06': { // Akıllı Sulama
        name: 'Akıllı Sulama Sistemi',
        icon: '🌱',
        color: '#84cc16',
        features: [
          { name: 'Nem Sensörü', icon: '📡', desc: 'Toprak nem ölçümü' },
          { name: 'Hava Durumu Entegrasyonu', icon: '🌤️', desc: 'Yağmur tahmini' },
          { name: 'Zamanlayıcı', icon: '⏰', desc: 'Otomatik programlama' },
          { name: 'Bölge Kontrolü', icon: '🗺️', desc: 'Alan bazlı sulama' }
        ],
        tips: [
          'Sabah erken saatlerde sulama',
          'Damlama sistemi tercih edin',
          '%40-60 su tasarrufu potansiyeli'
        ]
      }
    };
    return systems[parameter.code] || systems['ENV-W01'];
  }, [parameter.code]);

  // Performans hesapla
  const performance = useMemo(() => {
    if (!selectedValue) return null;

    const option = parameter.options.find(o => o.value === selectedValue);
    if (!option) return null;

    const score = option.score;
    const maxScore = parameter.maxScore;
    const percentage = Math.round((score / maxScore) * 100);

    let level, color, bgColor;
    if (percentage >= 80) {
      level = 'Mükemmel';
      color = '#10b981';
      bgColor = 'rgba(16, 185, 129, 0.1)';
    } else if (percentage >= 60) {
      level = 'İyi';
      color = '#3b82f6';
      bgColor = 'rgba(59, 130, 246, 0.1)';
    } else if (percentage >= 40) {
      level = 'Orta';
      color = '#f59e0b';
      bgColor = 'rgba(245, 158, 11, 0.1)';
    } else {
      level = 'Düşük';
      color = '#ef4444';
      bgColor = 'rgba(239, 68, 68, 0.1)';
    }

    return { score, maxScore, percentage, level, color, bgColor, option };
  }, [selectedValue, parameter]);

  // Su tüketim hesaplaması
  const consumptionCalc = useMemo(() => {
    if (!consumptionValue || !buildingArea) return null;
    const consumption = parseFloat(consumptionValue);
    const area = parseFloat(buildingArea);

    const perArea = consumption / area;
    const monthlyAvg = consumption / 12;
    const dailyAvg = consumption / 365;

    // Benchmark karşılaştırma
    let status, color, savings;
    if (systemData.benchmarks) {
      if (perArea <= systemData.benchmarks.excellent) {
        status = 'Mükemmel';
        color = '#10b981';
        savings = 0;
      } else if (perArea <= systemData.benchmarks.good) {
        status = 'İyi';
        color = '#3b82f6';
        savings = Math.round((perArea - systemData.benchmarks.excellent) * area);
      } else if (perArea <= systemData.benchmarks.average) {
        status = 'Orta';
        color = '#f59e0b';
        savings = Math.round((perArea - systemData.benchmarks.good) * area);
      } else {
        status = 'İyileştirme Gerekli';
        color = '#ef4444';
        savings = Math.round((perArea - systemData.benchmarks.average) * area);
      }
    }

    return {
      total: consumption,
      perArea: perArea.toFixed(2),
      monthlyAvg: Math.round(monthlyAvg),
      dailyAvg: Math.round(dailyAvg),
      status,
      color,
      potentialSavings: savings || 0
    };
  }, [consumptionValue, buildingArea, systemData.benchmarks]);

  // Öneriler
  const recommendations = useMemo(() => {
    if (!performance) return [];
    const recs = [];

    if (performance.percentage < 50) {
      recs.push({
        type: 'warning',
        icon: '⚠️',
        title: 'Su Verimliliği İyileştirmesi',
        text: 'Su tüketimi sektör ortalamasının üzerinde. Sızıntı kontrolü ve verimli armatür kullanımı ile tasarruf sağlayın.'
      });
    }

    if (consumptionCalc && consumptionCalc.potentialSavings > 0) {
      recs.push({
        type: 'info',
        icon: '💰',
        title: 'Tasarruf Potansiyeli',
        text: `Yıllık ~${consumptionCalc.potentialSavings.toLocaleString()} litre su tasarrufu potansiyeli mevcut.`
      });
    }

    if (parameter.code === 'ENV-W03' && selectedValue !== 'Tam') {
      recs.push({
        type: 'info',
        icon: '🚿',
        title: 'Armatür Yükseltmesi',
        text: 'Tüm armatürleri su tasarruflu modellere değiştirerek %30-50 tasarruf sağlayabilirsiniz.'
      });
    }

    if (parameter.code === 'ENV-W04' && selectedValue === 'Yok') {
      recs.push({
        type: 'info',
        icon: '🌧️',
        title: 'Yağmur Suyu Hasadı',
        text: 'Yağmur suyu toplama sistemi kurarak bahçe sulama ve WC için şebeke suyu kullanımını azaltın.'
      });
    }

    if (performance.percentage >= 80) {
      recs.push({
        type: 'success',
        icon: '✅',
        title: 'Örnek Su Yönetimi',
        text: 'Su verimliliğiniz sektör ortalamasının üzerinde. Bu başarıyı sürdürülebilirlik raporlarınızda vurgulayın.'
      });
    }

    return recs;
  }, [performance, consumptionCalc, parameter.code, selectedValue]);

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
      flexShrink: 0,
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
    // Water Drop Visualization
    waterDropContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '30px 0'
    },
    waterDrop: {
      width: '160px',
      height: '200px',
      position: 'relative'
    },
    // Fixture Types Grid
    fixtureGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '10px',
      marginTop: '16px'
    },
    fixtureCard: {
      background: 'rgba(15, 23, 42, 0.5)',
      padding: '14px',
      borderRadius: '10px',
      textAlign: 'center'
    },
    fixtureIcon: {
      fontSize: '28px',
      marginBottom: '8px'
    },
    fixtureName: {
      fontSize: '12px',
      color: '#e2e8f0',
      fontWeight: '500',
      marginBottom: '4px'
    },
    fixtureSavings: {
      fontSize: '11px',
      color: systemData.color,
      fontWeight: '600'
    },
    // Process Flow (for grey water)
    processFlow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: '20px',
      flexWrap: 'wrap',
      gap: '8px'
    },
    processStep: (isLast) => ({
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      flex: isLast ? 'none' : 1
    }),
    processCircle: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: `${systemData.color}30`,
      border: `2px solid ${systemData.color}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '14px',
      fontWeight: '700',
      color: systemData.color
    },
    processLabel: {
      fontSize: '10px',
      color: '#94a3b8',
      marginTop: '6px',
      textAlign: 'center',
      maxWidth: '60px'
    },
    processArrow: {
      color: '#64748b',
      fontSize: '16px'
    },
    // Consumption Stats
    consumptionCard: {
      background: `linear-gradient(135deg, ${systemData.color}20, ${systemData.color}05)`,
      border: `1px solid ${systemData.color}30`,
      borderRadius: '12px',
      padding: '20px',
      marginTop: '20px'
    },
    consumptionGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '12px'
    },
    consumptionStat: {
      background: 'rgba(15, 23, 42, 0.5)',
      padding: '14px',
      borderRadius: '8px'
    },
    consumptionLabel: {
      fontSize: '11px',
      color: '#64748b',
      marginBottom: '4px'
    },
    consumptionValue: {
      fontSize: '20px',
      fontWeight: '700',
      color: systemData.color
    },
    consumptionUnit: {
      fontSize: '12px',
      color: '#94a3b8',
      marginLeft: '4px'
    },
    // Tips Section
    tipsSection: {
      marginTop: '20px',
      background: 'rgba(15, 23, 42, 0.5)',
      borderRadius: '10px',
      padding: '16px'
    },
    tipItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '8px 0',
      borderBottom: '1px solid rgba(255,255,255,0.05)'
    },
    tipIcon: {
      color: systemData.color,
      fontSize: '16px'
    },
    tipText: {
      fontSize: '13px',
      color: '#94a3b8'
    },
    // Performance Badge
    performanceBadge: {
      display: 'inline-block',
      padding: '8px 20px',
      borderRadius: '20px',
      fontWeight: '600',
      fontSize: '14px',
      marginTop: '16px'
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
    }
  };

  const handleSave = () => {
    if (onSave && selectedValue) {
      onSave({
        code: parameter.code,
        value: selectedValue,
        score: performance?.score || 0,
        additionalData: {
          consumptionValue,
          buildingArea,
          occupantCount
        }
      });
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.icon}>{systemData.icon}</div>
        <div style={styles.headerInfo}>
          <div style={styles.title}>{parameter.name}</div>
          <div style={styles.subtitle}>{parameter.code} - {parameter.description}</div>
        </div>
        <span style={styles.badge}>Su Yönetimi</span>
      </div>

      {/* Main Grid */}
      <div style={styles.mainGrid}>
        {/* Left - Form */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <span>💧</span> Su Bilgileri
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

          {systemData.hasConsumptionInput && (
            <>
              <div style={styles.formGroup}>
                <label style={styles.label}>Yıllık Su Tüketimi (Litre)</label>
                <input
                  type="number"
                  style={styles.input}
                  value={consumptionValue}
                  onChange={(e) => setConsumptionValue(e.target.value)}
                  placeholder="Örn: 500000"
                  min="0"
                />
                <div style={styles.hint}>Yıllık toplam su tüketimi</div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Bina Alanı (m²)</label>
                <input
                  type="number"
                  style={styles.input}
                  value={buildingArea}
                  onChange={(e) => setBuildingArea(e.target.value)}
                  placeholder="Örn: 5000"
                  min="0"
                />
              </div>
            </>
          )}

          {/* Fixture Types */}
          {systemData.fixtureTypes && (
            <div style={styles.fixtureGrid}>
              {systemData.fixtureTypes.map((fixture, idx) => (
                <div key={idx} style={styles.fixtureCard}>
                  <div style={styles.fixtureIcon}>{fixture.icon}</div>
                  <div style={styles.fixtureName}>{fixture.name}</div>
                  <div style={styles.fixtureSavings}>Tasarruf: {fixture.savings}</div>
                </div>
              ))}
            </div>
          )}

          {/* System Components */}
          {systemData.systemComponents && (
            <div style={styles.fixtureGrid}>
              {systemData.systemComponents.map((comp, idx) => (
                <div key={idx} style={styles.fixtureCard}>
                  <div style={styles.fixtureIcon}>{comp.icon}</div>
                  <div style={styles.fixtureName}>{comp.name}</div>
                  <div style={styles.fixtureSavings}>{comp.status}</div>
                </div>
              ))}
            </div>
          )}

          {/* Smart Features */}
          {systemData.features && (
            <div style={styles.fixtureGrid}>
              {systemData.features.map((feature, idx) => (
                <div key={idx} style={styles.fixtureCard}>
                  <div style={styles.fixtureIcon}>{feature.icon}</div>
                  <div style={styles.fixtureName}>{feature.name}</div>
                  <div style={{ ...styles.fixtureSavings, color: '#94a3b8' }}>{feature.desc}</div>
                </div>
              ))}
            </div>
          )}

          {/* Tips */}
          {systemData.tips && (
            <div style={styles.tipsSection}>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0', marginBottom: '10px' }}>
                💡 İpuçları
              </div>
              {systemData.tips.map((tip, idx) => (
                <div key={idx} style={{ ...styles.tipItem, borderBottom: idx === systemData.tips.length - 1 ? 'none' : undefined }}>
                  <span style={styles.tipIcon}>•</span>
                  <span style={styles.tipText}>{tip}</span>
                </div>
              ))}
            </div>
          )}

          <button style={styles.saveButton} onClick={handleSave} disabled={!selectedValue}>
            💾 Kaydet
          </button>
        </div>

        {/* Right - Visualization */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <span>📊</span> Su Analizi
          </div>

          {/* Water Drop SVG */}
          <div style={styles.waterDropContainer}>
            <svg width="160" height="200" viewBox="0 0 160 200">
              {/* Water drop shape */}
              <defs>
                <linearGradient id="waterGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={systemData.color} stopOpacity="0.3" />
                  <stop offset="100%" stopColor={systemData.color} stopOpacity="0.8" />
                </linearGradient>
                <clipPath id="dropClip">
                  <path d="M80 10 C80 10 20 90 20 130 C20 170 50 190 80 190 C110 190 140 170 140 130 C140 90 80 10 80 10" />
                </clipPath>
              </defs>

              {/* Drop outline */}
              <path
                d="M80 10 C80 10 20 90 20 130 C20 170 50 190 80 190 C110 190 140 170 140 130 C140 90 80 10 80 10"
                fill="none"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="2"
              />

              {/* Fill based on performance */}
              <rect
                x="0"
                y={200 - (performance?.percentage || 0) * 2}
                width="160"
                height={(performance?.percentage || 0) * 2}
                fill="url(#waterGradient)"
                clipPath="url(#dropClip)"
                style={{ transition: 'y 0.5s ease, height 0.5s ease' }}
              />

              {/* Percentage text */}
              <text
                x="80"
                y="130"
                textAnchor="middle"
                fontSize="32"
                fontWeight="700"
                fill={performance?.color || '#94a3b8'}
              >
                {performance ? `${performance.percentage}%` : '--'}
              </text>
              <text
                x="80"
                y="155"
                textAnchor="middle"
                fontSize="12"
                fill="#94a3b8"
              >
                {performance?.level || 'Değer Giriniz'}
              </text>
            </svg>
          </div>

          {/* Process Flow (for grey water) */}
          {systemData.recycleProcess && (
            <div style={styles.processFlow}>
              {systemData.recycleProcess.map((step, idx) => (
                <React.Fragment key={step.step}>
                  <div style={styles.processStep(idx === systemData.recycleProcess.length - 1)}>
                    <div style={styles.processCircle}>{step.step}</div>
                    <div style={styles.processLabel}>{step.name}</div>
                  </div>
                  {idx < systemData.recycleProcess.length - 1 && (
                    <span style={styles.processArrow}>→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Consumption Stats */}
          {consumptionCalc && (
            <div style={styles.consumptionCard}>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#f1f5f9', marginBottom: '12px' }}>
                📈 Tüketim Analizi
              </div>
              <div style={styles.consumptionGrid}>
                <div style={styles.consumptionStat}>
                  <div style={styles.consumptionLabel}>Birim Alan Tüketimi</div>
                  <div style={styles.consumptionValue}>
                    {consumptionCalc.perArea}
                    <span style={styles.consumptionUnit}>{systemData.unit}</span>
                  </div>
                </div>
                <div style={styles.consumptionStat}>
                  <div style={styles.consumptionLabel}>Aylık Ortalama</div>
                  <div style={styles.consumptionValue}>
                    {consumptionCalc.monthlyAvg.toLocaleString()}
                    <span style={styles.consumptionUnit}>L</span>
                  </div>
                </div>
                <div style={styles.consumptionStat}>
                  <div style={styles.consumptionLabel}>Günlük Ortalama</div>
                  <div style={styles.consumptionValue}>
                    {consumptionCalc.dailyAvg.toLocaleString()}
                    <span style={styles.consumptionUnit}>L</span>
                  </div>
                </div>
                <div style={styles.consumptionStat}>
                  <div style={styles.consumptionLabel}>Durum</div>
                  <div style={{ ...styles.consumptionValue, color: consumptionCalc.color }}>
                    {consumptionCalc.status}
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
    </div>
  );
};

export default WaterManagementTemplate;
