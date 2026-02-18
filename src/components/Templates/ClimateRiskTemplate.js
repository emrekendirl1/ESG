import React, { useState, useMemo } from 'react';

/**
 * İklim Riski Şablonu
 * ENV-P01 ile ENV-P09 arası parametreler için özelleştirilmiş arayüz
 * Sel, yangın, deprem, kuraklık riskleri
 */
const ClimateRiskTemplate = ({ building, parameter, onSave }) => {
  const [selectedValue, setSelectedValue] = useState(
    building?.scores?.[parameter.code] || ''
  );
  const [riskScore, setRiskScore] = useState('');
  const [lastAssessmentDate, setLastAssessmentDate] = useState('');
  const [mitigationMeasures, setMitigationMeasures] = useState([]);

  // Risk tiplerine göre veriler
  const riskData = useMemo(() => {
    const risks = {
      'ENV-P01': { // Sel/Taşkın Riski
        name: 'Sel / Taşkın Riski',
        icon: '🌊',
        color: '#3b82f6',
        riskType: 'Akut Fiziksel Risk',
        description: 'Taşkın bölgesinde olma durumu ve etkilenme riski',
        indicators: [
          { name: 'Tarihsel Sel Olayları', unit: 'adet/10 yıl' },
          { name: 'Taşkın Bölgesi', unit: 'Evet/Hayır' },
          { name: 'Kot Farkı', unit: 'metre' },
          { name: 'Drenaj Kapasitesi', unit: 'm³/saat' }
        ],
        mitigations: [
          { name: 'Sel Bariyeri', cost: 'Orta', effectiveness: 'Yüksek' },
          { name: 'Pompaj Sistemi', cost: 'Yüksek', effectiveness: 'Yüksek' },
          { name: 'Yükseltilmiş Zemin', cost: 'Çok Yüksek', effectiveness: 'Çok Yüksek' },
          { name: 'Sigorta', cost: 'Düşük', effectiveness: 'Orta' }
        ],
        tcfdCategory: 'Akut'
      },
      'ENV-P02': { // Sel Sigortası
        name: 'Sel Sigortası Durumu',
        icon: '🛡️',
        color: '#06b6d4',
        riskType: 'Risk Transferi',
        description: 'Sel sigortası kapsamı ve teminat durumu',
        indicators: [
          { name: 'Teminat Tutarı', unit: 'TL' },
          { name: 'Muafiyet Oranı', unit: '%' },
          { name: 'Kapsam', unit: 'Tip' },
          { name: 'Prim', unit: 'TL/yıl' }
        ],
        mitigations: [
          { name: 'Kapsamlı Poliçe', cost: 'Orta', effectiveness: 'Yüksek' },
          { name: 'Düşük Muafiyet', cost: 'Yüksek', effectiveness: 'Orta' }
        ],
        tcfdCategory: 'Transfer'
      },
      'ENV-P03': { // Yangın Riski
        name: 'Yangın Riski',
        icon: '🔥',
        color: '#ef4444',
        riskType: 'Akut Fiziksel Risk',
        description: 'Orman/arazi yangını riski ve etkilenme durumu',
        indicators: [
          { name: 'Orman Yakınlığı', unit: 'metre' },
          { name: 'Yangın Bölgesi', unit: 'Sınıf' },
          { name: 'Kuru Dönem Süresi', unit: 'gün/yıl' },
          { name: 'Rüzgar Hızı', unit: 'km/saat' }
        ],
        mitigations: [
          { name: 'Yangın Koruma Şeridi', cost: 'Düşük', effectiveness: 'Orta' },
          { name: 'Sprinkler Sistemi', cost: 'Yüksek', effectiveness: 'Yüksek' },
          { name: 'Yangın Geçirmez Malzeme', cost: 'Orta', effectiveness: 'Yüksek' },
          { name: 'Erken Uyarı Sistemi', cost: 'Düşük', effectiveness: 'Orta' }
        ],
        tcfdCategory: 'Akut'
      },
      'ENV-P04': { // Aşırı Sıcaklık
        name: 'Aşırı Sıcaklık Riski',
        icon: '🌡️',
        color: '#f97316',
        riskType: 'Kronik Fiziksel Risk',
        description: 'Isı dalgası ve aşırı sıcaklık etkisi',
        indicators: [
          { name: 'Yıllık Sıcak Gün', unit: 'gün (>35°C)' },
          { name: 'Kentsel Isı Adası', unit: '°C fark' },
          { name: 'Soğutma İhtiyacı', unit: 'kWh/m²' },
          { name: 'Gölgeleme Oranı', unit: '%' }
        ],
        mitigations: [
          { name: 'Yeşil Çatı', cost: 'Orta', effectiveness: 'Orta' },
          { name: 'Yansıtıcı Kaplama', cost: 'Düşük', effectiveness: 'Orta' },
          { name: 'Ağaçlandırma', cost: 'Düşük', effectiveness: 'Orta' },
          { name: 'Verimli Soğutma', cost: 'Yüksek', effectiveness: 'Yüksek' }
        ],
        tcfdCategory: 'Kronik'
      },
      'ENV-P05': { // Fırtına/Hortum
        name: 'Fırtına / Hortum Riski',
        icon: '🌪️',
        color: '#6366f1',
        riskType: 'Akut Fiziksel Risk',
        description: 'Şiddetli hava olayları riski',
        indicators: [
          { name: 'Yıllık Fırtına Sayısı', unit: 'adet' },
          { name: 'Max Rüzgar Hızı', unit: 'km/saat' },
          { name: 'Dolu Riski', unit: 'Sınıf' },
          { name: 'Yapısal Dayanım', unit: 'Sınıf' }
        ],
        mitigations: [
          { name: 'Yapısal Güçlendirme', cost: 'Yüksek', effectiveness: 'Yüksek' },
          { name: 'Darbe Dayanımlı Cam', cost: 'Orta', effectiveness: 'Orta' },
          { name: 'Çatı Sabitleme', cost: 'Orta', effectiveness: 'Yüksek' }
        ],
        tcfdCategory: 'Akut'
      },
      'ENV-P06': { // Deniz Seviyesi
        name: 'Deniz Seviyesi Yükselme Riski',
        icon: '🌊',
        color: '#0891b2',
        riskType: 'Kronik Fiziksel Risk',
        description: 'Kıyı bölgelerinde su basması riski',
        indicators: [
          { name: 'Denize Mesafe', unit: 'km' },
          { name: 'Deniz Seviyesi Kotu', unit: 'metre' },
          { name: 'Yükselme Projeksiyonu', unit: 'cm/10 yıl' },
          { name: 'Kıyı Erozyonu', unit: 'metre/yıl' }
        ],
        mitigations: [
          { name: 'Kıyı Koruma', cost: 'Çok Yüksek', effectiveness: 'Yüksek' },
          { name: 'Yapı Yükseltme', cost: 'Çok Yüksek', effectiveness: 'Çok Yüksek' },
          { name: 'Tahliye Planı', cost: 'Düşük', effectiveness: 'Orta' }
        ],
        tcfdCategory: 'Kronik'
      },
      'ENV-P07': { // Kuraklık
        name: 'Kuraklık Riski',
        icon: '🏜️',
        color: '#ca8a04',
        riskType: 'Kronik Fiziksel Risk',
        description: 'Su kıtlığı ve kuraklık etkisi',
        indicators: [
          { name: 'Yıllık Yağış', unit: 'mm' },
          { name: 'Su Stresi İndeksi', unit: '0-5' },
          { name: 'Yeraltı Suyu Seviyesi', unit: 'metre' },
          { name: 'Şebeke Su Güvenilirliği', unit: '%' }
        ],
        mitigations: [
          { name: 'Su Depolama', cost: 'Orta', effectiveness: 'Yüksek' },
          { name: 'Yağmur Suyu Hasadı', cost: 'Orta', effectiveness: 'Orta' },
          { name: 'Gri Su Geri Dönüşümü', cost: 'Yüksek', effectiveness: 'Yüksek' },
          { name: 'Verimli Armatürler', cost: 'Düşük', effectiveness: 'Orta' }
        ],
        tcfdCategory: 'Kronik'
      },
      'ENV-P08': { // Heyelan
        name: 'Heyelan / Toprak Kayması Riski',
        icon: '⛰️',
        color: '#78716c',
        riskType: 'Akut Fiziksel Risk',
        description: 'Zemin stabilitesi riski',
        indicators: [
          { name: 'Eğim Açısı', unit: 'derece' },
          { name: 'Zemin Tipi', unit: 'Sınıf' },
          { name: 'Drenaj Durumu', unit: 'İyi/Kötü' },
          { name: 'Bitki Örtüsü', unit: '%' }
        ],
        mitigations: [
          { name: 'Drenaj Sistemi', cost: 'Orta', effectiveness: 'Yüksek' },
          { name: 'İstinat Duvarı', cost: 'Yüksek', effectiveness: 'Yüksek' },
          { name: 'Zemin İyileştirme', cost: 'Çok Yüksek', effectiveness: 'Çok Yüksek' },
          { name: 'Ağaçlandırma', cost: 'Düşük', effectiveness: 'Orta' }
        ],
        tcfdCategory: 'Akut'
      },
      'ENV-P09': { // Deprem
        name: 'Deprem Riski',
        icon: '🏚️',
        color: '#dc2626',
        riskType: 'Akut Fiziksel Risk',
        description: 'Sismik tehlike bölgesi',
        indicators: [
          { name: 'Deprem Bölgesi', unit: '1-5' },
          { name: 'Zemin Sınıfı', unit: 'ZA-ZE' },
          { name: 'Yapı Yaşı', unit: 'yıl' },
          { name: 'Yapı Sistemi', unit: 'Tip' }
        ],
        mitigations: [
          { name: 'Güçlendirme', cost: 'Çok Yüksek', effectiveness: 'Yüksek' },
          { name: 'Deprem Sigortası', cost: 'Orta', effectiveness: 'Orta' },
          { name: 'Acil Durum Planı', cost: 'Düşük', effectiveness: 'Orta' },
          { name: 'Yapısal Değerlendirme', cost: 'Düşük', effectiveness: 'Bilgi' }
        ],
        tcfdCategory: 'Akut'
      }
    };
    return risks[parameter.code] || risks['ENV-P01'];
  }, [parameter.code]);

  // Risk seviyesi hesapla
  const performance = useMemo(() => {
    if (!selectedValue) return null;

    const option = parameter.options.find(o => o.value === selectedValue);
    if (!option) return null;

    const score = option.score;
    const maxScore = parameter.maxScore;
    const percentage = Math.round((score / maxScore) * 100);

    // Risk seviyesi - düşük puan = yüksek risk
    let level, color, bgColor, riskLevel;
    if (percentage >= 80) {
      level = 'Düşük Risk';
      color = '#10b981';
      bgColor = 'rgba(16, 185, 129, 0.1)';
      riskLevel = 1;
    } else if (percentage >= 60) {
      level = 'Orta-Düşük Risk';
      color = '#84cc16';
      bgColor = 'rgba(132, 204, 22, 0.1)';
      riskLevel = 2;
    } else if (percentage >= 40) {
      level = 'Orta-Yüksek Risk';
      color = '#f59e0b';
      bgColor = 'rgba(245, 158, 11, 0.1)';
      riskLevel = 3;
    } else {
      level = 'Yüksek Risk';
      color = '#ef4444';
      bgColor = 'rgba(239, 68, 68, 0.1)';
      riskLevel = 4;
    }

    return { score, maxScore, percentage, level, color, bgColor, riskLevel, option };
  }, [selectedValue, parameter]);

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
      height: '90px',
      flexShrink: 0
    },
    icon: {
      width: '64px',
      height: '64px',
      flexShrink: 0,
      borderRadius: '16px',
      background: `linear-gradient(135deg, ${riskData.color}40, ${riskData.color}20)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '36px'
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
      fontSize: '13px',
      color: '#94a3b8'
    },
    riskType: {
      fontSize: '12px',
      color: riskData.color,
      marginTop: '4px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    badge: (type) => ({
      padding: '4px 10px',
      borderRadius: '12px',
      fontSize: '11px',
      fontWeight: '600',
      background: type === 'Akut' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)',
      color: type === 'Akut' ? '#fca5a5' : '#fcd34d'
    }),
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
    // Risk Gauge
    riskGauge: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '30px 0'
    },
    gaugeContainer: {
      position: 'relative',
      width: '200px',
      height: '120px'
    },
    // Indicators Grid
    indicatorsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '10px',
      marginTop: '16px'
    },
    indicatorCard: {
      background: 'rgba(15, 23, 42, 0.5)',
      padding: '12px',
      borderRadius: '8px',
      borderLeft: `3px solid ${riskData.color}`
    },
    indicatorName: {
      fontSize: '12px',
      color: '#94a3b8',
      marginBottom: '4px'
    },
    indicatorUnit: {
      fontSize: '11px',
      color: riskData.color
    },
    // Mitigations
    mitigationsSection: {
      marginTop: '20px'
    },
    mitigationCard: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px',
      background: 'rgba(15, 23, 42, 0.5)',
      borderRadius: '8px',
      marginBottom: '8px'
    },
    mitigationName: {
      fontSize: '13px',
      color: '#e2e8f0',
      fontWeight: '500'
    },
    mitigationMeta: {
      display: 'flex',
      gap: '12px'
    },
    mitigationTag: (type) => ({
      padding: '4px 8px',
      borderRadius: '6px',
      fontSize: '10px',
      fontWeight: '600',
      background: type === 'Yüksek' || type === 'Çok Yüksek'
        ? 'rgba(16, 185, 129, 0.2)'
        : type === 'Orta'
          ? 'rgba(245, 158, 11, 0.2)'
          : 'rgba(100, 116, 139, 0.2)',
      color: type === 'Yüksek' || type === 'Çok Yüksek'
        ? '#34d399'
        : type === 'Orta'
          ? '#fbbf24'
          : '#94a3b8'
    }),
    // Risk Level Display
    riskLevelDisplay: {
      textAlign: 'center',
      marginTop: '20px'
    },
    riskLevelValue: {
      fontSize: '64px',
      fontWeight: '700'
    },
    riskLevelLabel: {
      fontSize: '16px',
      marginTop: '8px'
    },
    // TCFD Badge
    tcfdBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '8px 16px',
      borderRadius: '20px',
      background: 'rgba(59, 130, 246, 0.1)',
      border: '1px solid rgba(59, 130, 246, 0.3)',
      fontSize: '12px',
      color: '#93c5fd',
      marginTop: '16px'
    },
    // Risk Scale
    riskScale: {
      display: 'flex',
      gap: '4px',
      marginTop: '20px'
    },
    riskScaleItem: (level, isActive) => ({
      flex: 1,
      height: '8px',
      borderRadius: '4px',
      background: isActive
        ? level === 1 ? '#10b981'
        : level === 2 ? '#84cc16'
        : level === 3 ? '#f59e0b'
        : '#ef4444'
        : 'rgba(255,255,255,0.1)',
      transition: 'all 0.3s'
    }),
    riskScaleLabels: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: '8px',
      fontSize: '10px',
      color: '#64748b'
    },
    saveButton: {
      width: '100%',
      padding: '14px',
      borderRadius: '10px',
      border: 'none',
      background: `linear-gradient(135deg, ${riskData.color}, ${riskData.color}80)`,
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
          riskScore,
          lastAssessmentDate,
          mitigationMeasures
        }
      });
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.icon}>{riskData.icon}</div>
        <div style={styles.headerInfo}>
          <div style={styles.title}>{riskData.name}</div>
          <div style={styles.subtitle}>{riskData.description}</div>
          <div style={styles.riskType}>
            <span style={styles.badge(riskData.tcfdCategory)}>{riskData.tcfdCategory}</span>
            {riskData.riskType}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div style={styles.mainGrid}>
        {/* Left - Form */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <span>⚠️</span> Risk Değerlendirmesi
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Risk Seviyesi</label>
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

          <div style={styles.formGroup}>
            <label style={styles.label}>Risk Skoru (0-100)</label>
            <input
              type="number"
              style={styles.input}
              value={riskScore}
              onChange={(e) => setRiskScore(e.target.value)}
              placeholder="Örn: 65"
              min="0"
              max="100"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Son Değerlendirme Tarihi</label>
            <input
              type="date"
              style={styles.input}
              value={lastAssessmentDate}
              onChange={(e) => setLastAssessmentDate(e.target.value)}
            />
          </div>

          {/* Risk Indicators */}
          <div style={styles.indicatorsGrid}>
            {riskData.indicators.map((indicator, idx) => (
              <div key={idx} style={styles.indicatorCard}>
                <div style={styles.indicatorName}>{indicator.name}</div>
                <div style={styles.indicatorUnit}>{indicator.unit}</div>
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
            <span>📊</span> Risk Analizi
          </div>

          {/* Risk Level Display */}
          {performance && (
            <div style={styles.riskLevelDisplay}>
              <div style={{ ...styles.riskLevelValue, color: performance.color }}>
                {performance.riskLevel}
              </div>
              <div style={{ ...styles.riskLevelLabel, color: performance.color }}>
                {performance.level}
              </div>

              {/* Risk Scale */}
              <div style={styles.riskScale}>
                {[1, 2, 3, 4].map(level => (
                  <div
                    key={level}
                    style={styles.riskScaleItem(level, level <= performance.riskLevel)}
                  />
                ))}
              </div>
              <div style={styles.riskScaleLabels}>
                <span>Düşük</span>
                <span>Orta-Düşük</span>
                <span>Orta-Yüksek</span>
                <span>Yüksek</span>
              </div>

              {/* TCFD Badge */}
              <div style={styles.tcfdBadge}>
                <span>📋</span> TCFD: {riskData.riskType}
              </div>
            </div>
          )}

          {/* Score Display */}
          {performance && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '30px',
              marginTop: '24px'
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: '700', color: performance.color }}>
                  {performance.score}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>PUAN</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#94a3b8' }}>
                  {performance.maxScore}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>MAX</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '32px', fontWeight: '700', color: performance.color }}>
                  %{performance.percentage}
                </div>
                <div style={{ fontSize: '11px', color: '#64748b' }}>ORAN</div>
              </div>
            </div>
          )}

          {/* Mitigations */}
          <div style={styles.mitigationsSection}>
            <div style={{ ...styles.cardTitle, fontSize: '14px', marginBottom: '12px' }}>
              🛡️ Risk Azaltma Önlemleri
            </div>
            {riskData.mitigations.map((mitigation, idx) => (
              <div key={idx} style={styles.mitigationCard}>
                <div style={styles.mitigationName}>{mitigation.name}</div>
                <div style={styles.mitigationMeta}>
                  <span style={styles.mitigationTag(mitigation.cost)}>
                    Maliyet: {mitigation.cost}
                  </span>
                  <span style={styles.mitigationTag(mitigation.effectiveness)}>
                    Etki: {mitigation.effectiveness}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClimateRiskTemplate;
