import React, { useState, useMemo } from 'react';

/**
 * Sağlık & Güvenlik Şablonu
 * SOC (Sosyal) kategorisindeki sağlık, güvenlik ve acil durum parametreleri
 */
const SafetyTemplate = ({ building, parameter, onSave }) => {
  const [selectedValue, setSelectedValue] = useState(
    building?.scores?.[parameter.code] || ''
  );
  const [inspectionDate, setInspectionDate] = useState('');
  const [certificationStatus, setCertificationStatus] = useState('');
  const [notes, setNotes] = useState('');

  // Güvenlik kategorilerine göre veriler
  const safetyData = useMemo(() => {
    const categories = {
      // Yangın Güvenliği
      'fire': {
        name: 'Yangın Güvenliği',
        icon: '🔥',
        color: '#ef4444',
        standards: ['NFPA', 'TS EN', 'İSG'],
        checklist: [
          { item: 'Yangın Algılama Sistemi', required: true },
          { item: 'Sprinkler Sistemi', required: true },
          { item: 'Yangın Söndürücüler', required: true },
          { item: 'Acil Çıkış İşaretleri', required: true },
          { item: 'Tahliye Planı', required: true },
          { item: 'Yangın Eğitimi', required: false }
        ],
        frequency: 'Yıllık'
      },
      // Acil Durum
      'emergency': {
        name: 'Acil Durum Hazırlığı',
        icon: '🚨',
        color: '#f97316',
        standards: ['OSHA', 'İSG', 'AFAD'],
        checklist: [
          { item: 'Acil Durum Planı', required: true },
          { item: 'Tahliye Tatbikatları', required: true },
          { item: 'İlk Yardım Ekipmanı', required: true },
          { item: 'Acil Aydınlatma', required: true },
          { item: 'İletişim Sistemi', required: false },
          { item: 'Toplanma Alanı', required: true }
        ],
        frequency: '6 Aylık'
      },
      // İş Sağlığı ve Güvenliği
      'occupational': {
        name: 'İş Sağlığı ve Güvenliği',
        icon: '⛑️',
        color: '#eab308',
        standards: ['ISO 45001', 'OHSAS 18001', 'İSG'],
        checklist: [
          { item: 'Risk Değerlendirmesi', required: true },
          { item: 'İSG Kurulu', required: true },
          { item: 'İSG Eğitimleri', required: true },
          { item: 'Kişisel Koruyucu Donanım', required: true },
          { item: 'İş Kazası Takibi', required: true },
          { item: 'Sağlık Gözetimi', required: false }
        ],
        frequency: 'Yıllık'
      },
      // Güvenlik Sistemleri
      'security': {
        name: 'Fiziksel Güvenlik',
        icon: '🔒',
        color: '#6366f1',
        standards: ['ISO 27001', 'CPTED'],
        checklist: [
          { item: 'Giriş Kontrol Sistemi', required: true },
          { item: 'CCTV Kamera Sistemi', required: true },
          { item: 'Güvenlik Personeli', required: false },
          { item: 'Alarm Sistemi', required: true },
          { item: 'Aydınlatma', required: true },
          { item: 'Panik Butonu', required: false }
        ],
        frequency: 'Aylık'
      },
      // Hava Kalitesi
      'airQuality': {
        name: 'İç Hava Kalitesi',
        icon: '🌬️',
        color: '#06b6d4',
        standards: ['ASHRAE 62.1', 'WELL', 'EN 13779'],
        checklist: [
          { item: 'CO2 İzleme', required: true },
          { item: 'PM2.5 İzleme', required: false },
          { item: 'VOC İzleme', required: false },
          { item: 'Havalandırma Sistemi', required: true },
          { item: 'Filtre Bakımı', required: true },
          { item: 'Nem Kontrolü', required: false }
        ],
        frequency: 'Sürekli'
      },
      // Asansör Güvenliği
      'elevator': {
        name: 'Asansör Güvenliği',
        icon: '🛗',
        color: '#8b5cf6',
        standards: ['TS EN 81', 'ASME A17.1'],
        checklist: [
          { item: 'Yıllık Muayene', required: true },
          { item: 'Acil İletişim', required: true },
          { item: 'Aşırı Yük Koruması', required: true },
          { item: 'Kapı Sensörleri', required: true },
          { item: 'Yedek Güç', required: false },
          { item: 'Bakım Sözleşmesi', required: true }
        ],
        frequency: 'Yıllık'
      },
      // default
      'default': {
        name: 'Sağlık & Güvenlik',
        icon: '🛡️',
        color: '#10b981',
        standards: ['ISO 45001', 'İSG'],
        checklist: [
          { item: 'Genel Değerlendirme', required: true },
          { item: 'Dokümantasyon', required: true },
          { item: 'Eğitim', required: true },
          { item: 'Denetim', required: true }
        ],
        frequency: 'Yıllık'
      }
    };

    // Parametre koduna göre kategori belirleme
    const code = parameter.code;
    if (code.includes('YANGIN') || code.includes('FIRE') || code.includes('SOC-HS')) {
      return categories.fire;
    } else if (code.includes('ACIL') || code.includes('EMERGENCY')) {
      return categories.emergency;
    } else if (code.includes('ISG') || code.includes('OHS')) {
      return categories.occupational;
    } else if (code.includes('GUVENLIK') || code.includes('SECURITY')) {
      return categories.security;
    } else if (code.includes('HAVA') || code.includes('AIR')) {
      return categories.airQuality;
    } else if (code.includes('ASANSOR') || code.includes('ELEVATOR')) {
      return categories.elevator;
    }
    return categories.default;
  }, [parameter.code]);

  // Performans hesapla
  const performance = useMemo(() => {
    if (!selectedValue) return null;

    const option = parameter.options.find(o => o.value === selectedValue);
    if (!option) return null;

    const score = option.score;
    const maxScore = parameter.maxScore;
    const percentage = Math.round((score / maxScore) * 100);

    let level, color, bgColor, status;
    if (percentage >= 75) {
      level = 'Uyumlu';
      color = '#10b981';
      bgColor = 'rgba(16, 185, 129, 0.1)';
      status = 'compliant';
    } else if (percentage >= 50) {
      level = 'Kısmen Uyumlu';
      color = '#f59e0b';
      bgColor = 'rgba(245, 158, 11, 0.1)';
      status = 'partial';
    } else {
      level = 'Uyumsuz';
      color = '#ef4444';
      bgColor = 'rgba(239, 68, 68, 0.1)';
      status = 'non-compliant';
    }

    return { score, maxScore, percentage, level, color, bgColor, status, option };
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
      background: `linear-gradient(135deg, ${safetyData.color}40, ${safetyData.color}20)`,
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
    standards: {
      display: 'flex',
      gap: '8px',
      marginTop: '8px'
    },
    standardBadge: {
      padding: '4px 8px',
      borderRadius: '6px',
      fontSize: '10px',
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
    textarea: {
      width: '100%',
      padding: '12px',
      borderRadius: '8px',
      border: '1px solid rgba(255,255,255,0.1)',
      background: 'rgba(15, 23, 42, 0.8)',
      color: '#e2e8f0',
      fontSize: '14px',
      minHeight: '80px',
      resize: 'vertical'
    },
    // Checklist
    checklist: {
      marginTop: '16px'
    },
    checklistItem: (isRequired) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '10px',
      background: 'rgba(15, 23, 42, 0.5)',
      borderRadius: '8px',
      marginBottom: '8px',
      borderLeft: `3px solid ${isRequired ? safetyData.color : '#64748b'}`
    }),
    checklistIcon: {
      fontSize: '18px'
    },
    checklistText: {
      flex: 1,
      fontSize: '13px',
      color: '#e2e8f0'
    },
    checklistRequired: {
      fontSize: '10px',
      padding: '2px 6px',
      borderRadius: '4px',
      background: 'rgba(239, 68, 68, 0.2)',
      color: '#fca5a5'
    },
    // Compliance Shield
    complianceShield: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '30px 0'
    },
    shield: (color) => ({
      width: '120px',
      height: '140px',
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    }),
    shieldIcon: {
      fontSize: '80px'
    },
    shieldLabel: {
      fontSize: '16px',
      fontWeight: '700',
      marginTop: '12px'
    },
    shieldScore: {
      fontSize: '32px',
      fontWeight: '700',
      marginTop: '8px'
    },
    // Frequency Badge
    frequencyBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '8px 16px',
      borderRadius: '20px',
      background: `${safetyData.color}20`,
      border: `1px solid ${safetyData.color}40`,
      fontSize: '12px',
      color: safetyData.color,
      marginTop: '16px'
    },
    // Progress Bar
    progressSection: {
      marginTop: '24px'
    },
    progressBar: {
      height: '12px',
      background: 'rgba(255,255,255,0.1)',
      borderRadius: '6px',
      overflow: 'hidden'
    },
    progressFill: (width, color) => ({
      width: `${width}%`,
      height: '100%',
      background: `linear-gradient(90deg, ${color}, ${color}80)`,
      borderRadius: '6px',
      transition: 'width 0.5s ease'
    }),
    progressLabels: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: '8px',
      fontSize: '11px',
      color: '#64748b'
    },
    // Stats
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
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
      fontWeight: '700'
    },
    statLabel: {
      fontSize: '11px',
      color: '#64748b',
      marginTop: '4px'
    },
    saveButton: {
      width: '100%',
      padding: '14px',
      borderRadius: '10px',
      border: 'none',
      background: `linear-gradient(135deg, ${safetyData.color}, ${safetyData.color}80)`,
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
          inspectionDate,
          certificationStatus,
          notes
        }
      });
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.icon}>{safetyData.icon}</div>
        <div style={styles.headerInfo}>
          <div style={styles.title}>{parameter.name}</div>
          <div style={styles.subtitle}>{parameter.description}</div>
          <div style={styles.standards}>
            {safetyData.standards.map((std, idx) => (
              <span key={idx} style={styles.standardBadge}>{std}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div style={styles.mainGrid}>
        {/* Left - Form */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <span>📋</span> Değerlendirme
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Uyumluluk Durumu</label>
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
            <label style={styles.label}>Son Denetim Tarihi</label>
            <input
              type="date"
              style={styles.input}
              value={inspectionDate}
              onChange={(e) => setInspectionDate(e.target.value)}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Sertifika/Belge Durumu</label>
            <select
              style={styles.select}
              value={certificationStatus}
              onChange={(e) => setCertificationStatus(e.target.value)}
            >
              <option value="">Seçiniz...</option>
              <option value="valid">Güncel ve Geçerli</option>
              <option value="expiring">Süresi Dolmak Üzere</option>
              <option value="expired">Süresi Dolmuş</option>
              <option value="none">Belge Yok</option>
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Notlar</label>
            <textarea
              style={styles.textarea}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ek notlar..."
            />
          </div>

          <button style={styles.saveButton} onClick={handleSave} disabled={!selectedValue}>
            💾 Kaydet
          </button>
        </div>

        {/* Right - Visualization */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <span>🛡️</span> Uyumluluk Durumu
          </div>

          {/* Compliance Shield */}
          <div style={styles.complianceShield}>
            <div style={styles.shield(performance?.color || '#64748b')}>
              <div style={styles.shieldIcon}>
                {performance?.status === 'compliant' ? '✅' :
                 performance?.status === 'partial' ? '⚠️' : '❌'}
              </div>
            </div>
            <div style={{ ...styles.shieldLabel, color: performance?.color || '#94a3b8' }}>
              {performance?.level || 'Değerlendirme Bekleniyor'}
            </div>
            {performance && (
              <div style={{ ...styles.shieldScore, color: performance.color }}>
                %{performance.percentage}
              </div>
            )}
            <div style={styles.frequencyBadge}>
              <span>🔄</span> Denetim Sıklığı: {safetyData.frequency}
            </div>
          </div>

          {/* Progress Bar */}
          {performance && (
            <div style={styles.progressSection}>
              <div style={styles.progressBar}>
                <div style={styles.progressFill(performance.percentage, performance.color)} />
              </div>
              <div style={styles.progressLabels}>
                <span>Uyumsuz</span>
                <span>Kısmen Uyumlu</span>
                <span>Tam Uyumlu</span>
              </div>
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
              <div style={styles.statCard}>
                <div style={{ ...styles.statValue, color: performance.color }}>
                  {performance.percentage}%
                </div>
                <div style={styles.statLabel}>Oran</div>
              </div>
            </div>
          )}

          {/* Checklist */}
          <div style={styles.checklist}>
            <div style={{ ...styles.cardTitle, fontSize: '14px', marginBottom: '12px' }}>
              ✓ Kontrol Listesi
            </div>
            {safetyData.checklist.map((item, idx) => (
              <div key={idx} style={styles.checklistItem(item.required)}>
                <span style={styles.checklistIcon}>
                  {item.required ? '🔴' : '🟡'}
                </span>
                <span style={styles.checklistText}>{item.item}</span>
                {item.required && (
                  <span style={styles.checklistRequired}>Zorunlu</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SafetyTemplate;
