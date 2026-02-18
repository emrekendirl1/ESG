import React, { useState, useMemo } from 'react';
import { getCalculatorComponent } from '../Calculators';

/**
 * Karbon Emisyon Şablonu
 * ENV-C01 ile ENV-C05 arası parametreler için özelleştirilmiş arayüz
 * CO2 emisyonları, Kapsam 1/2, karbon nötrlük hedefleri
 */
const EmissionsTemplate = ({ building, parameter, onSave }) => {
  const [selectedValue, setSelectedValue] = useState(
    building?.scores?.[parameter.code] || ''
  );
  const [emissionValue, setEmissionValue] = useState('');
  const [targetYear, setTargetYear] = useState('');
  const [offsetPercentage, setOffsetPercentage] = useState('');
  const [showCalculator, setShowCalculator] = useState(false);

  // ENV-C01 için CO2 hesaplayıcı
  const CO2Calculator = parameter.code === 'ENV-C01' ? getCalculatorComponent('co2Emissions') : null;

  // Parametre tiplerine göre sistem verileri
  const systemData = useMemo(() => {
    const systems = {
      'ENV-C01': { // Yıllık CO₂ Emisyonu
        name: 'Yıllık CO₂ Emisyonu',
        icon: '🌫️',
        color: '#64748b',
        unit: 'kgCO₂/m²/yıl',
        hasEmissionInput: true,
        benchmarks: {
          excellent: 20,
          good: 40,
          average: 60,
          poor: 100
        },
        scopeInfo: 'Toplam karbon yoğunluğu (Kapsam 1 + 2)'
      },
      'ENV-C02': { // Kapsam 1 Emisyonları
        name: 'Kapsam 1 (Doğrudan) Emisyonlar',
        icon: '🔥',
        color: '#ef4444',
        unit: 'kgCO₂/m²/yıl',
        hasEmissionInput: true,
        benchmarks: {
          excellent: 5,
          good: 15,
          average: 30,
          poor: 50
        },
        scopeInfo: 'Yakıt tüketiminden kaynaklanan doğrudan emisyonlar'
      },
      'ENV-C03': { // Kapsam 2 Emisyonları
        name: 'Kapsam 2 (Dolaylı) Emisyonlar',
        icon: '⚡',
        color: '#f59e0b',
        unit: 'kgCO₂/m²/yıl',
        hasEmissionInput: true,
        benchmarks: {
          excellent: 10,
          good: 25,
          average: 50,
          poor: 75
        },
        scopeInfo: 'Satın alınan elektrikten kaynaklanan dolaylı emisyonlar'
      },
      'ENV-C04': { // Karbon Nötrlük Hedefi
        name: 'Karbon Nötrlük Hedefi',
        icon: '🎯',
        color: '#10b981',
        hasTargetInput: true,
        milestones: [
          { year: 2025, label: 'Kısa Vade', color: '#ef4444' },
          { year: 2030, label: 'Orta Vade', color: '#f59e0b' },
          { year: 2040, label: 'Uzun Vade', color: '#10b981' },
          { year: 2050, label: 'Paris Anlaşması', color: '#3b82f6' }
        ],
        scopeInfo: 'Net sıfır karbon hedef tarihi'
      },
      'ENV-C05': { // Karbon Dengeleme Programı
        name: 'Karbon Dengeleme Programı',
        icon: '🌱',
        color: '#22c55e',
        hasOffsetInput: true,
        offsetTypes: [
          { name: 'Ağaçlandırma', icon: '🌳', impact: 'Yüksek' },
          { name: 'Yenilenebilir Enerji', icon: '☀️', impact: 'Orta' },
          { name: 'Metan Yakalama', icon: '🏭', impact: 'Orta' },
          { name: 'Karbon Yakalama', icon: '🔬', impact: 'Düşük' }
        ],
        scopeInfo: 'Karbon kredi satın alımı ile dengeleme'
      }
    };
    return systems[parameter.code] || systems['ENV-C01'];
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
      level = 'Düşük Emisyon';
      color = '#10b981';
      bgColor = 'rgba(16, 185, 129, 0.1)';
    } else if (percentage >= 60) {
      level = 'Orta-Düşük';
      color = '#84cc16';
      bgColor = 'rgba(132, 204, 22, 0.1)';
    } else if (percentage >= 40) {
      level = 'Orta';
      color = '#f59e0b';
      bgColor = 'rgba(245, 158, 11, 0.1)';
    } else if (percentage >= 20) {
      level = 'Yüksek';
      color = '#f97316';
      bgColor = 'rgba(249, 115, 22, 0.1)';
    } else {
      level = 'Çok Yüksek';
      color = '#ef4444';
      bgColor = 'rgba(239, 68, 68, 0.1)';
    }

    return { score, maxScore, percentage, level, color, bgColor, option };
  }, [selectedValue, parameter]);

  // Emisyon karşılaştırma
  const emissionComparison = useMemo(() => {
    if (!emissionValue || !systemData.benchmarks) return null;
    const value = parseFloat(emissionValue);
    const benchmarks = systemData.benchmarks;

    let status, color, message;
    if (value <= benchmarks.excellent) {
      status = 'Mükemmel';
      color = '#10b981';
      message = 'Sektör lideri performans';
    } else if (value <= benchmarks.good) {
      status = 'İyi';
      color = '#84cc16';
      message = 'Sektör ortalamasının üzerinde';
    } else if (value <= benchmarks.average) {
      status = 'Orta';
      color = '#f59e0b';
      message = 'Sektör ortalaması civarı';
    } else {
      status = 'İyileştirme Gerekli';
      color = '#ef4444';
      message = 'Sektör ortalamasının altında';
    }

    return {
      value,
      status,
      color,
      message,
      percentileFromBest: Math.min(100, Math.round((value / benchmarks.poor) * 100))
    };
  }, [emissionValue, systemData.benchmarks]);

  // Öneriler
  const recommendations = useMemo(() => {
    if (!performance) return [];
    const recs = [];

    // Genel performans önerileri
    if (performance.percentage < 50) {
      recs.push({
        type: 'warning',
        icon: '⚠️',
        title: 'Emisyon Azaltma Planı',
        text: 'Karbon ayak izinizi azaltmak için kapsamlı bir plan geliştirin. Enerji verimliliği ve yenilenebilir enerji yatırımları öncelikli olmalı.'
      });
    }

    // Kapsam 1 önerileri
    if (parameter.code === 'ENV-C02') {
      recs.push({
        type: 'info',
        icon: '🔥',
        title: 'Yakıt Dönüşümü',
        text: 'Doğalgaz veya elektrikli sistemlere geçiş yaparak doğrudan emisyonlarınızı azaltabilirsiniz.'
      });
    }

    // Kapsam 2 önerileri
    if (parameter.code === 'ENV-C03') {
      recs.push({
        type: 'info',
        icon: '☀️',
        title: 'Yeşil Elektrik',
        text: 'Yenilenebilir enerji kaynakları veya yeşil enerji sertifikaları (I-REC) satın alarak Kapsam 2 emisyonlarınızı sıfırlayabilirsiniz.'
      });
    }

    // Karbon nötrlük önerileri
    if (parameter.code === 'ENV-C04' && selectedValue === 'Hedef Yok') {
      recs.push({
        type: 'warning',
        icon: '🎯',
        title: 'Hedef Belirleme',
        text: 'SBTi (Science Based Targets initiative) metodolojisine uygun bir karbon nötrlük hedefi belirleyin.'
      });
    }

    // Genel başarı
    if (performance.percentage >= 80) {
      recs.push({
        type: 'success',
        icon: '✅',
        title: 'Düşük Karbon Performansı',
        text: 'Karbon performansınız sektör ortalamasının üzerinde. Bu başarıyı paydaşlarınızla paylaşın.'
      });
    }

    return recs;
  }, [performance, parameter.code, selectedValue]);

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
      background: 'rgba(100, 116, 139, 0.2)',
      color: '#94a3b8'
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
    scopeInfo: {
      background: 'rgba(59, 130, 246, 0.1)',
      border: '1px solid rgba(59, 130, 246, 0.2)',
      borderRadius: '8px',
      padding: '12px',
      marginBottom: '16px',
      fontSize: '13px',
      color: '#93c5fd'
    },
    // Emissions Gauge
    emissionGauge: {
      position: 'relative',
      padding: '30px 0'
    },
    gaugeBar: {
      height: '20px',
      background: 'linear-gradient(90deg, #10b981, #84cc16, #f59e0b, #ef4444)',
      borderRadius: '10px',
      position: 'relative'
    },
    gaugeMarker: (position) => ({
      position: 'absolute',
      left: `${position}%`,
      top: '-8px',
      transform: 'translateX(-50%)',
      width: '4px',
      height: '36px',
      background: '#ffffff',
      borderRadius: '2px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
    }),
    gaugeLabels: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: '8px',
      fontSize: '11px',
      color: '#64748b'
    },
    emissionValue: {
      textAlign: 'center',
      marginTop: '20px'
    },
    emissionNumber: {
      fontSize: '48px',
      fontWeight: '700'
    },
    emissionUnit: {
      fontSize: '16px',
      color: '#94a3b8',
      marginLeft: '8px'
    },
    emissionStatus: {
      fontSize: '14px',
      marginTop: '8px'
    },
    // Stats Grid
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '12px',
      marginTop: '20px'
    },
    statCard: {
      background: 'rgba(15, 23, 42, 0.5)',
      padding: '16px',
      borderRadius: '10px',
      textAlign: 'center'
    },
    statValue: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#f1f5f9'
    },
    statLabel: {
      fontSize: '11px',
      color: '#64748b',
      textTransform: 'uppercase',
      marginTop: '4px'
    },
    // Scope Breakdown
    scopeBreakdown: {
      background: 'rgba(15, 23, 42, 0.5)',
      borderRadius: '10px',
      padding: '16px',
      marginTop: '20px'
    },
    scopeBar: {
      display: 'flex',
      alignItems: 'center',
      marginBottom: '12px'
    },
    scopeLabel: {
      width: '100px',
      fontSize: '13px',
      color: '#94a3b8'
    },
    scopeTrack: {
      flex: 1,
      height: '24px',
      background: 'rgba(255,255,255,0.05)',
      borderRadius: '12px',
      overflow: 'hidden'
    },
    scopeFill: (width, color) => ({
      width: `${width}%`,
      height: '100%',
      background: color,
      borderRadius: '12px',
      transition: 'width 0.5s ease'
    }),
    scopeValue: {
      width: '80px',
      textAlign: 'right',
      fontSize: '13px',
      fontWeight: '600',
      color: '#e2e8f0',
      marginLeft: '12px'
    },
    // Milestones (for carbon neutrality)
    milestonesContainer: {
      marginTop: '20px'
    },
    milestoneLine: {
      height: '4px',
      background: 'rgba(255,255,255,0.1)',
      borderRadius: '2px',
      position: 'relative',
      margin: '30px 0'
    },
    milestonePoint: (position, color, isActive) => ({
      position: 'absolute',
      left: `${position}%`,
      top: '50%',
      transform: 'translate(-50%, -50%)',
      width: isActive ? '20px' : '12px',
      height: isActive ? '20px' : '12px',
      background: isActive ? color : 'rgba(255,255,255,0.2)',
      borderRadius: '50%',
      border: isActive ? `3px solid ${color}40` : 'none',
      cursor: 'pointer',
      transition: 'all 0.2s'
    }),
    milestoneLabel: {
      position: 'absolute',
      left: '50%',
      transform: 'translateX(-50%)',
      fontSize: '11px',
      color: '#94a3b8',
      whiteSpace: 'nowrap'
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
    offsetTypes: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '10px',
      marginTop: '16px'
    },
    offsetType: {
      background: 'rgba(15, 23, 42, 0.5)',
      padding: '12px',
      borderRadius: '8px',
      textAlign: 'center'
    },
    offsetIcon: {
      fontSize: '24px',
      marginBottom: '6px'
    },
    offsetName: {
      fontSize: '12px',
      color: '#e2e8f0',
      fontWeight: '500'
    },
    offsetImpact: {
      fontSize: '10px',
      color: '#64748b',
      marginTop: '4px'
    }
  };

  const handleSave = () => {
    if (onSave && selectedValue) {
      onSave({
        code: parameter.code,
        value: selectedValue,
        score: performance?.score || 0,
        additionalData: {
          emissionValue,
          targetYear,
          offsetPercentage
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
        <span style={styles.badge}>Karbon Emisyonu</span>
      </div>

      {/* CO2 Calculator for ENV-C01 */}
      {CO2Calculator && (
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }}>
            <button
              onClick={() => setShowCalculator(!showCalculator)}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                background: showCalculator ? 'rgba(16, 185, 129, 0.2)' : 'transparent',
                color: '#10b981',
                fontSize: '13px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              {showCalculator ? '📊 Hesaplayıcıyı Gizle' : '🧮 CO₂ Hesaplayıcı Aç'}
            </button>
          </div>
          {showCalculator && (
            <CO2Calculator
              building={building}
              initialData={building?.calculatorData?.['ENV-C01']}
              onCalculate={(result) => {
                if (onSave) {
                  onSave({
                    code: parameter.code,
                    value: result.scoreValue,
                    score: result.score,
                    additionalData: result.data
                  });
                }
                // Auto-select the value based on calculation
                setSelectedValue(result.scoreValue);
                if (result.data?.totalIntensity) {
                  setEmissionValue(result.data.totalIntensity.toFixed(1));
                }
              }}
            />
          )}
        </div>
      )}

      {/* Main Grid */}
      <div style={styles.mainGrid}>
        {/* Left - Form */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <span>📝</span> Emisyon Bilgileri
          </div>

          {/* Scope Info */}
          <div style={styles.scopeInfo}>
            ℹ️ {systemData.scopeInfo}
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

          {systemData.hasEmissionInput && (
            <div style={styles.formGroup}>
              <label style={styles.label}>Emisyon Değeri ({systemData.unit})</label>
              <input
                type="number"
                style={styles.input}
                value={emissionValue}
                onChange={(e) => setEmissionValue(e.target.value)}
                placeholder="Örn: 45"
                min="0"
                step="0.1"
              />
              <div style={styles.hint}>Hesaplanan veya ölçülen emisyon değeri</div>
            </div>
          )}

          {systemData.hasTargetInput && (
            <div style={styles.formGroup}>
              <label style={styles.label}>Hedef Yılı</label>
              <input
                type="number"
                style={styles.input}
                value={targetYear}
                onChange={(e) => setTargetYear(e.target.value)}
                placeholder="Örn: 2030"
                min="2024"
                max="2100"
              />
              <div style={styles.hint}>Karbon nötrlük hedef yılı</div>
            </div>
          )}

          {systemData.hasOffsetInput && (
            <div style={styles.formGroup}>
              <label style={styles.label}>Dengeleme Oranı (%)</label>
              <input
                type="number"
                style={styles.input}
                value={offsetPercentage}
                onChange={(e) => setOffsetPercentage(e.target.value)}
                placeholder="Örn: 50"
                min="0"
                max="100"
              />
              <div style={styles.hint}>Toplam emisyonun dengelenen yüzdesi</div>
            </div>
          )}

          {/* Offset Types */}
          {systemData.offsetTypes && (
            <div style={styles.offsetTypes}>
              {systemData.offsetTypes.map((type, idx) => (
                <div key={idx} style={styles.offsetType}>
                  <div style={styles.offsetIcon}>{type.icon}</div>
                  <div style={styles.offsetName}>{type.name}</div>
                  <div style={styles.offsetImpact}>Etki: {type.impact}</div>
                </div>
              ))}
            </div>
          )}

          {/* Stats */}
          {performance && (
            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <div style={{ ...styles.statValue, color: performance.color }}>
                  {performance.score}
                </div>
                <div style={styles.statLabel}>Puan</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statValue}>{performance.maxScore}</div>
                <div style={styles.statLabel}>Max Puan</div>
              </div>
            </div>
          )}

          <button style={styles.saveButton} onClick={handleSave} disabled={!selectedValue}>
            💾 Kaydet
          </button>
        </div>

        {/* Right - Visualization */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <span>📊</span> Emisyon Analizi
          </div>

          {/* Emission Gauge */}
          {systemData.benchmarks && (
            <div style={styles.emissionGauge}>
              <div style={styles.gaugeBar}>
                {emissionComparison && (
                  <div style={styles.gaugeMarker(emissionComparison.percentileFromBest)} />
                )}
              </div>
              <div style={styles.gaugeLabels}>
                <span>Düşük (0)</span>
                <span>Mükemmel ({systemData.benchmarks.excellent})</span>
                <span>İyi ({systemData.benchmarks.good})</span>
                <span>Orta ({systemData.benchmarks.average})</span>
                <span>Yüksek ({systemData.benchmarks.poor}+)</span>
              </div>
            </div>
          )}

          {/* Emission Value Display */}
          {emissionComparison && (
            <div style={styles.emissionValue}>
              <div>
                <span style={{ ...styles.emissionNumber, color: emissionComparison.color }}>
                  {emissionComparison.value}
                </span>
                <span style={styles.emissionUnit}>{systemData.unit}</span>
              </div>
              <div style={{ ...styles.emissionStatus, color: emissionComparison.color }}>
                {emissionComparison.status} - {emissionComparison.message}
              </div>
            </div>
          )}

          {/* Milestones for Carbon Neutrality */}
          {systemData.milestones && (
            <div style={styles.milestonesContainer}>
              <div style={{ ...styles.cardTitle, marginBottom: '20px' }}>
                <span>🎯</span> Karbon Nötrlük Yol Haritası
              </div>
              <div style={styles.milestoneLine}>
                {systemData.milestones.map((milestone, idx) => {
                  const position = ((idx + 1) / systemData.milestones.length) * 100 - 12.5;
                  const isActive = targetYear && parseInt(targetYear) <= milestone.year;
                  return (
                    <div key={milestone.year}>
                      <div style={styles.milestonePoint(position, milestone.color, isActive)} />
                      <div style={{
                        position: 'absolute',
                        left: `${position}%`,
                        top: '20px',
                        transform: 'translateX(-50%)',
                        textAlign: 'center'
                      }}>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: isActive ? milestone.color : '#64748b' }}>
                          {milestone.year}
                        </div>
                        <div style={{ fontSize: '10px', color: '#64748b' }}>{milestone.label}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Scope Breakdown */}
          {performance && (
            <div style={styles.scopeBreakdown}>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#e2e8f0', marginBottom: '12px' }}>
                Performans Özeti
              </div>

              <div style={styles.scopeBar}>
                <div style={styles.scopeLabel}>Mevcut</div>
                <div style={styles.scopeTrack}>
                  <div style={styles.scopeFill(performance.percentage, performance.color)} />
                </div>
                <div style={styles.scopeValue}>%{performance.percentage}</div>
              </div>

              <div style={styles.scopeBar}>
                <div style={styles.scopeLabel}>Hedef</div>
                <div style={styles.scopeTrack}>
                  <div style={styles.scopeFill(80, '#10b981')} />
                </div>
                <div style={styles.scopeValue}>%80</div>
              </div>

              <div style={styles.scopeBar}>
                <div style={styles.scopeLabel}>Sektör Ort.</div>
                <div style={styles.scopeTrack}>
                  <div style={styles.scopeFill(50, '#64748b')} />
                </div>
                <div style={styles.scopeValue}>%50</div>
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

export default EmissionsTemplate;
