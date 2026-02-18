import React, { useState, useMemo } from 'react';
// Calculator components
import RoofInsulationCalculator from '../Calculators/RoofInsulationCalculator';
import WindowTypeCalculator from '../Calculators/WindowTypeCalculator';
import WindowUValueCalculator from '../Calculators/WindowUValueCalculator';
import LightingSystemCalculator from '../Calculators/LightingSystemCalculator';
import PrimaryEnergyCalculator from '../Calculators/PrimaryEnergyCalculator';

/**
 * Enerji Verimliliği Şablonu
 * ENV-E04 ile ENV-E13 arası parametreler için özelleştirilmiş arayüz
 * Isıtma/Soğutma sistemleri, yalıtım, aydınlatma parametreleri
 *
 * Hesaplayıcı entegrasyonu:
 * - ENV-E03: PrimaryEnergyCalculator
 * - ENV-E10: RoofInsulationCalculator
 * - ENV-E11: WindowTypeCalculator
 * - ENV-E12: WindowUValueCalculator
 * - ENV-E13: LightingSystemCalculator
 */
const EnergyEfficiencyTemplate = ({ building, parameter, onSave, onCalculatorUpdate }) => {
  const [selectedValue, setSelectedValue] = useState(
    building?.scores?.[parameter.code] || ''
  );
  const [systemAge, setSystemAge] = useState('');
  const [lastMaintenance, setLastMaintenance] = useState('');

  // Parametre tiplerine göre sistem verileri
  const systemData = useMemo(() => {
    const systems = {
      'ENV-E03': { // Birincil Enerji Tüketimi
        name: 'Birincil Enerji Tüketimi',
        unit: 'kWh/m²/yıl',
        icon: '⚡',
        color: '#8b5cf6',
        options: [
          { value: '0-75', target: 50, range: [0, 75], description: 'nZEB seviyesi - Çok düşük tüketim' },
          { value: '75-150', target: 112, range: [75, 150], description: 'Çok iyi performans' },
          { value: '150-250', target: 200, range: [150, 250], description: 'İyi performans' },
          { value: '250-400', target: 325, range: [250, 400], description: 'Orta performans' },
          { value: '400+', target: 500, range: [400, 700], description: 'Düşük performans - İyileştirme gerekli' }
        ]
      },
      'ENV-E04': { // Isıtma Sistemi Tipi
        name: 'Isıtma Sistemi',
        unit: 'Tip',
        icon: '🔥',
        color: '#ef4444',
        options: [
          { value: 'Isı Pompası', target: 4.0, range: [3.5, 5.0], unit: 'COP', description: 'Düşük karbon - En verimli' },
          { value: 'VRF/VRV', target: 3.5, range: [3.0, 4.0], unit: 'COP', description: 'Verimli sistem' },
          { value: 'Doğalgaz', target: 92, range: [85, 98], unit: '%', description: 'Orta karbon' },
          { value: 'Kömür/Fuel-oil', target: 80, range: [70, 85], unit: '%', description: 'Yüksek karbon' }
        ]
      },
      'ENV-E05': { // Isıtma Sistemi Verimliliği
        name: 'Isıtma Sistemi Verimliliği',
        unit: 'COP / %',
        icon: '⚡',
        color: '#f59e0b',
        options: [
          { value: 'Yüksek', target: 95, range: [90, 100], description: 'COP > 4.0 veya %95+ verim' },
          { value: 'Orta', target: 85, range: [80, 90], description: 'COP 3.0-4.0 veya %85-95 verim' },
          { value: 'Düşük', target: 75, range: [60, 80], description: 'COP < 3.0 veya <%85 verim' }
        ]
      },
      'ENV-E06': { // Soğutma Sistemi Tipi
        name: 'Soğutma Sistemi',
        unit: 'Tip',
        icon: '❄️',
        color: '#3b82f6',
        options: [
          { value: 'Chiller + Isı Pompası', target: 5.0, range: [4.0, 6.0], unit: 'EER', description: 'Yüksek verimli' },
          { value: 'VRF/VRV', target: 4.0, range: [3.5, 4.5], unit: 'EER', description: 'Verimli sistem' },
          { value: 'Split Klima', target: 3.0, range: [2.5, 3.5], unit: 'EER', description: 'Standart sistem' },
          { value: 'Pencere Tipi', target: 2.5, range: [2.0, 3.0], unit: 'EER', description: 'Düşük verimli' }
        ]
      },
      'ENV-E07': { // Soğutma Sistemi Verimliliği
        name: 'Soğutma Sistemi Verimliliği',
        unit: 'EER',
        icon: '🌡️',
        color: '#06b6d4',
        options: [
          { value: 'Yüksek', target: 4.5, range: [4.0, 6.0], description: 'EER > 4.0' },
          { value: 'Orta', target: 3.5, range: [3.0, 4.0], description: 'EER 3.0-4.0' },
          { value: 'Düşük', target: 2.5, range: [2.0, 3.0], description: 'EER < 3.0' }
        ]
      },
      'ENV-E08': { // Dış Cephe Yalıtım
        name: 'Dış Cephe Yalıtım',
        unit: 'Durum',
        icon: '🧱',
        color: '#8b5cf6',
        options: [
          { value: 'Tam', target: 100, range: [90, 100], description: 'Tüm cephelerde yeterli' },
          { value: 'Kısmi', target: 60, range: [40, 70], description: 'Bazı cephelerde' },
          { value: 'Yok', target: 20, range: [0, 30], description: 'Yalıtım yok' }
        ]
      },
      'ENV-E09': { // Dış Cephe U Değeri
        name: 'Dış Cephe U Değeri',
        unit: 'W/m²K',
        icon: '📊',
        color: '#10b981',
        options: [
          { value: '< 0.3', target: 0.25, range: [0.1, 0.3], description: 'Mükemmel yalıtım' },
          { value: '0.3-0.5', target: 0.4, range: [0.3, 0.5], description: 'İyi yalıtım' },
          { value: '> 0.5', target: 0.7, range: [0.5, 1.0], description: 'Yetersiz yalıtım' }
        ]
      },
      'ENV-E10': { // Çatı Yalıtım
        name: 'Çatı Yalıtım',
        unit: 'Durum',
        icon: '🏠',
        color: '#6366f1',
        options: [
          { value: 'Tam', target: 100, range: [90, 100], description: 'Yeterli kalınlıkta' },
          { value: 'Kısmi', target: 60, range: [40, 70], description: 'Yetersiz kalınlık' },
          { value: 'Yok', target: 20, range: [0, 30], description: 'Yalıtım yok' }
        ]
      },
      'ENV-E11': { // Pencere Tipi
        name: 'Pencere Tipi',
        unit: 'U (W/m²K)',
        icon: '🪟',
        color: '#0ea5e9',
        options: [
          { value: 'Üçlü Low-E', target: 0.8, range: [0.6, 1.0], description: 'En verimli, U < 1.0' },
          { value: 'Çift Low-E', target: 1.2, range: [1.0, 1.4], description: 'Verimli, U: 1.1-1.4' },
          { value: 'Çift Cam', target: 2.4, range: [2.0, 2.8], description: 'Standart, U: 2.0-2.8' },
          { value: 'Tek Cam', target: 5.5, range: [5.0, 6.0], description: 'Verimsiz, U > 5.0' }
        ]
      },
      'ENV-E12': { // Pencere U Değeri
        name: 'Pencere U Değeri',
        unit: 'W/m²K',
        icon: '📐',
        color: '#14b8a6',
        options: [
          { value: '< 1.4', target: 1.2, range: [0.8, 1.4], description: 'Yüksek performans' },
          { value: '1.4-2.5', target: 2.0, range: [1.4, 2.5], description: 'Orta performans' },
          { value: '> 2.5', target: 3.5, range: [2.5, 5.0], description: 'Düşük performans' }
        ]
      },
      'ENV-E13': { // Aydınlatma Sistemi
        name: 'Aydınlatma Sistemi',
        unit: 'Tip',
        icon: '💡',
        color: '#fbbf24',
        options: [
          { value: 'LED + Akıllı Kontrol', target: 100, range: [90, 100], description: 'En verimli sistem' },
          { value: 'LED', target: 80, range: [70, 90], description: 'Verimli sistem' },
          { value: 'Floresan', target: 50, range: [40, 60], description: 'Orta verimli' },
          { value: 'Akkor/Halojen', target: 20, range: [10, 30], description: 'Verimsiz' }
        ]
      }
    };
    return systems[parameter.code] || systems['ENV-E05'];
  }, [parameter.code]);

  // Seçilen değere göre performans hesapla
  const performance = useMemo(() => {
    if (!selectedValue) return null;

    const option = systemData.options.find(o => o.value === selectedValue);
    if (!option) return null;

    const score = parameter.options.find(o => o.value === selectedValue)?.score || 0;
    const maxScore = parameter.maxScore;
    const percentage = Math.round((score / maxScore) * 100);

    let level, color, bgColor;
    if (percentage >= 90) {
      level = 'Mükemmel';
      color = '#059669';
      bgColor = 'rgba(5, 150, 105, 0.1)';
    } else if (percentage >= 70) {
      level = 'İyi';
      color = '#10b981';
      bgColor = 'rgba(16, 185, 129, 0.1)';
    } else if (percentage >= 50) {
      level = 'Orta';
      color = '#f59e0b';
      bgColor = 'rgba(245, 158, 11, 0.1)';
    } else if (percentage >= 30) {
      level = 'Düşük';
      color = '#f97316';
      bgColor = 'rgba(249, 115, 22, 0.1)';
    } else {
      level = 'Kritik';
      color = '#ef4444';
      bgColor = 'rgba(239, 68, 68, 0.1)';
    }

    return { score, maxScore, percentage, level, color, bgColor, option };
  }, [selectedValue, systemData, parameter]);

  // Öneriler oluştur
  const recommendations = useMemo(() => {
    if (!performance) return [];
    const recs = [];

    if (performance.percentage >= 90) {
      recs.push({
        type: 'success',
        icon: '✅',
        title: 'Mükemmel Performans',
        text: 'Sisteminiz hedeflerin üzerinde performans gösteriyor. Düzenli bakım ile bu seviyeyi koruyun.'
      });
    } else if (performance.percentage >= 70) {
      recs.push({
        type: 'info',
        icon: '💡',
        title: 'Optimizasyon Fırsatı',
        text: 'Sistem hedefe yakın. Kontrolleri ve ayarları ince ayar yaparak optimal performansa ulaşabilirsiniz.'
      });
    } else if (performance.percentage >= 50) {
      recs.push({
        type: 'warning',
        icon: '⚠️',
        title: 'İyileştirme Gerekli',
        text: 'Performans hedefin altında. Bakım planlayın ve sistem ayarlarını kontrol edin.'
      });
    } else {
      recs.push({
        type: 'danger',
        icon: '🚨',
        title: 'Acil Aksiyon Gerekli',
        text: 'Performans kritik seviyede düşük. Acil inceleme ve potansiyel sistem yükseltmesi önerilir.'
      });
    }

    if (lastMaintenance && parseInt(lastMaintenance) >= 12) {
      recs.push({
        type: 'warning',
        icon: '🔧',
        title: 'Bakım Gecikmiş',
        text: `Son bakım ${lastMaintenance} ay önce yapılmış. Verimliliği geri kazanmak için servis planlayın.`
      });
    }

    if (systemAge && parseInt(systemAge) >= 15) {
      recs.push({
        type: 'info',
        icon: '🔄',
        title: 'Sistem Yenileme',
        text: 'Sistem 15 yaşın üzerinde. Daha iyi performans ve enerji tasarrufu için yükseltme değerlendirin.'
      });
    }

    return recs;
  }, [performance, lastMaintenance, systemAge]);

  // Gauge SVG'si için hesaplama
  const gaugeAngle = useMemo(() => {
    if (!performance) return 0;
    return (performance.percentage / 100) * 180;
  }, [performance]);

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
      width: '56px',
      height: '56px',
      borderRadius: '12px',
      background: `linear-gradient(135deg, ${systemData.color}40, ${systemData.color}20)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '28px',
      flexShrink: 0
    },
    headerInfo: {
      flex: 1,
      minWidth: 0
    },
    title: {
      fontSize: '20px',
      fontWeight: '700',
      color: '#f1f5f9',
      marginBottom: '4px',
      height: '28px',
      lineHeight: '28px'
    },
    subtitle: {
      fontSize: '14px',
      color: '#94a3b8',
      height: '20px',
      lineHeight: '20px'
    },
    badge: {
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '600',
      background: `${systemData.color}20`,
      color: systemData.color,
      flexShrink: 0
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1.5fr',
      gap: '24px',
      alignItems: 'start'
    },
    card: {
      background: 'rgba(30, 41, 59, 0.5)',
      borderRadius: '12px',
      padding: '20px',
      border: '1px solid rgba(255,255,255,0.05)',
      minHeight: '580px'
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
    gaugeContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '20px 0',
      height: '220px',
      flexShrink: 0
    },
    gaugeSvg: {
      width: '100%',
      maxWidth: '280px',
      height: '140px'
    },
    gaugeValue: {
      textAlign: 'center',
      marginTop: '16px',
      height: '100px'
    },
    currentValue: {
      fontSize: '48px',
      fontWeight: '700',
      color: performance?.color || '#e2e8f0',
      height: '56px',
      lineHeight: '56px'
    },
    valueUnit: {
      fontSize: '20px',
      color: '#94a3b8',
      marginLeft: '4px'
    },
    valueLabel: {
      fontSize: '14px',
      color: '#64748b',
      marginTop: '4px',
      height: '20px'
    },
    performanceBadge: {
      display: 'inline-block',
      padding: '8px 20px',
      borderRadius: '20px',
      fontWeight: '600',
      fontSize: '14px',
      marginTop: '12px',
      background: performance?.bgColor || 'rgba(100,100,100,0.2)',
      color: performance?.color || '#94a3b8',
      height: '36px',
      lineHeight: '20px'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '12px',
      marginTop: '20px',
      height: '80px'
    },
    statCard: {
      background: 'rgba(15, 23, 42, 0.5)',
      padding: '16px',
      borderRadius: '8px',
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
    comparisonSection: {
      marginTop: '24px'
    },
    comparisonTitle: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#e2e8f0',
      marginBottom: '12px'
    },
    comparisonBar: {
      display: 'flex',
      alignItems: 'center',
      marginBottom: '10px'
    },
    comparisonLabel: {
      width: '100px',
      fontSize: '13px',
      color: '#94a3b8'
    },
    comparisonTrack: {
      flex: 1,
      height: '24px',
      background: 'rgba(15, 23, 42, 0.5)',
      borderRadius: '12px',
      overflow: 'hidden'
    },
    comparisonFill: (width, color) => ({
      width: `${width}%`,
      height: '100%',
      background: `linear-gradient(90deg, ${color}, ${color}80)`,
      borderRadius: '12px',
      transition: 'width 0.5s ease'
    }),
    comparisonValue: {
      width: '60px',
      textAlign: 'right',
      fontSize: '13px',
      fontWeight: '600',
      color: '#e2e8f0',
      marginLeft: '12px'
    },
    recommendationsSection: {
      marginTop: '24px'
    },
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
    specsSection: {
      background: 'rgba(15, 23, 42, 0.5)',
      borderRadius: '10px',
      padding: '16px',
      marginTop: '20px'
    },
    specRow: {
      display: 'flex',
      justifyContent: 'space-between',
      padding: '10px 0',
      borderBottom: '1px solid rgba(255,255,255,0.05)'
    },
    specLabel: {
      fontSize: '13px',
      color: '#64748b'
    },
    specValue: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#e2e8f0'
    }
  };

  const handleSave = () => {
    if (onSave && selectedValue) {
      onSave({
        code: parameter.code,
        value: selectedValue,
        score: performance?.score || 0,
        additionalData: {
          systemAge,
          lastMaintenance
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
        <span style={styles.badge}>{systemData.unit}</span>
      </div>

      {/* Main Grid */}
      <div style={styles.grid}>
        {/* Left - Form */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <span>⚙️</span> Sistem Yapılandırması
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>{systemData.name} Seçimi</label>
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
            {performance?.option && (
              <div style={styles.hint}>{performance.option.description}</div>
            )}
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Sistem Yaşı (yıl)</label>
            <input
              type="number"
              style={styles.input}
              value={systemAge}
              onChange={(e) => setSystemAge(e.target.value)}
              placeholder="Opsiyonel"
              min="0"
              max="50"
            />
            <div style={styles.hint}>Yaşlanma faktörü hesabı için</div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Son Bakım (ay önce)</label>
            <input
              type="number"
              style={styles.input}
              value={lastMaintenance}
              onChange={(e) => setLastMaintenance(e.target.value)}
              placeholder="Opsiyonel"
              min="0"
              max="60"
            />
            <div style={styles.hint}>Bakım uyarıları için</div>
          </div>

          {/* Specifications */}
          {performance && (
            <div style={styles.specsSection}>
              <div style={styles.specRow}>
                <span style={styles.specLabel}>Seçilen Değer</span>
                <span style={styles.specValue}>{selectedValue}</span>
              </div>
              <div style={styles.specRow}>
                <span style={styles.specLabel}>Puan</span>
                <span style={styles.specValue}>{performance.score}/{performance.maxScore}</span>
              </div>
              <div style={styles.specRow}>
                <span style={styles.specLabel}>Yüzde</span>
                <span style={styles.specValue}>%{performance.percentage}</span>
              </div>
              <div style={{ ...styles.specRow, borderBottom: 'none' }}>
                <span style={styles.specLabel}>Performans</span>
                <span style={{ ...styles.specValue, color: performance.color }}>{performance.level}</span>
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
            <span>📊</span> Performans Analizi
          </div>

          {/* Gauge */}
          <div style={styles.gaugeContainer}>
            <svg style={styles.gaugeSvg} viewBox="0 0 200 120">
              <defs>
                <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="25%" stopColor="#f97316" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="75%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
              {/* Background arc */}
              <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="16"
                strokeLinecap="round"
              />
              {/* Filled arc */}
              <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                fill="none"
                stroke="url(#gaugeGradient)"
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (251.2 * (performance?.percentage || 0) / 100)}
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
              {/* Pointer */}
              {performance && (
                <circle
                  cx={100 + 80 * Math.cos((gaugeAngle - 180) * Math.PI / 180)}
                  cy={100 + 80 * Math.sin((gaugeAngle - 180) * Math.PI / 180)}
                  r="8"
                  fill={performance.color}
                  style={{ transition: 'all 0.5s ease' }}
                />
              )}
              {/* Labels */}
              <text x="25" y="115" fontSize="10" fill="#64748b">0%</text>
              <text x="170" y="115" fontSize="10" fill="#64748b">100%</text>
            </svg>

            <div style={styles.gaugeValue}>
              <div>
                <span style={styles.currentValue}>
                  {performance ? `%${performance.percentage}` : '--'}
                </span>
              </div>
              <div style={styles.valueLabel}>Verimlilik Skoru</div>
              {performance && (
                <span style={styles.performanceBadge}>{performance.level}</span>
              )}
            </div>
          </div>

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
              <div style={styles.statCard}>
                <div style={{ ...styles.statValue, color: performance.percentage >= 70 ? '#10b981' : '#f59e0b' }}>
                  {performance.percentage >= 70 ? '+' : ''}{performance.percentage - 70}%
                </div>
                <div style={styles.statLabel}>Hedefe Göre</div>
              </div>
            </div>
          )}

          {/* Comparison Bars */}
          {performance && (
            <div style={styles.comparisonSection}>
              <div style={styles.comparisonTitle}>Karşılaştırma</div>

              <div style={styles.comparisonBar}>
                <div style={styles.comparisonLabel}>Mevcut</div>
                <div style={styles.comparisonTrack}>
                  <div style={styles.comparisonFill(performance.percentage, performance.color)} />
                </div>
                <div style={styles.comparisonValue}>%{performance.percentage}</div>
              </div>

              <div style={styles.comparisonBar}>
                <div style={styles.comparisonLabel}>Hedef</div>
                <div style={styles.comparisonTrack}>
                  <div style={styles.comparisonFill(70, '#10b981')} />
                </div>
                <div style={styles.comparisonValue}>%70</div>
              </div>

              <div style={styles.comparisonBar}>
                <div style={styles.comparisonLabel}>Maksimum</div>
                <div style={styles.comparisonTrack}>
                  <div style={styles.comparisonFill(100, '#64748b')} />
                </div>
                <div style={styles.comparisonValue}>%100</div>
              </div>
            </div>
          )}

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <div style={styles.recommendationsSection}>
              <div style={styles.comparisonTitle}>Öneriler</div>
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

      {/* Advanced Calculator Section */}
      {parameter.hasCalculatorInput && (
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
            <span>🧮</span> Detaylı Hesaplayıcı
          </div>

          {parameter.calculatorType === 'primaryEnergy' && (
            <PrimaryEnergyCalculator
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
          )}

          {parameter.calculatorType === 'roofInsulation' && (
            <RoofInsulationCalculator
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
          )}

          {parameter.calculatorType === 'windowType' && (
            <WindowTypeCalculator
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
          )}

          {parameter.calculatorType === 'windowUValue' && (
            <WindowUValueCalculator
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
          )}

          {parameter.calculatorType === 'lightingSystem' && (
            <LightingSystemCalculator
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
          )}
        </div>
      )}
    </div>
  );
};

export default EnergyEfficiencyTemplate;
