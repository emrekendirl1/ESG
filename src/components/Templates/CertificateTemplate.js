import React, { useState, useMemo } from 'react';

/**
 * Yeşil Bina Sertifikası Şablonu
 * ENV-S01 ile ENV-S06 arası parametreler için özelleştirilmiş arayüz
 * LEED, BREEAM, ÇEDBİK, EDGE, WELL sertifikaları
 */
const CertificateTemplate = ({ building, parameter, onSave }) => {
  const [selectedValue, setSelectedValue] = useState(
    building?.scores?.[parameter.code] || ''
  );
  const [certificationDate, setCertificationDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [projectId, setProjectId] = useState('');

  // Sertifika tiplerine göre veriler
  const certData = useMemo(() => {
    const certs = {
      'ENV-S01': { // LEED
        name: 'LEED Sertifikası',
        fullName: 'Leadership in Energy and Environmental Design',
        icon: '🏆',
        color: '#10b981',
        organization: 'U.S. Green Building Council',
        levels: [
          { name: 'Platinum', points: '80+', color: '#7c3aed', icon: '💎' },
          { name: 'Gold', points: '60-79', color: '#f59e0b', icon: '🥇' },
          { name: 'Silver', points: '50-59', color: '#9ca3af', icon: '🥈' },
          { name: 'Certified', points: '40-49', color: '#84cc16', icon: '✓' }
        ],
        categories: [
          { name: 'Location & Transportation', weight: '16 pts' },
          { name: 'Sustainable Sites', weight: '10 pts' },
          { name: 'Water Efficiency', weight: '11 pts' },
          { name: 'Energy & Atmosphere', weight: '33 pts' },
          { name: 'Materials & Resources', weight: '13 pts' },
          { name: 'Indoor Environmental Quality', weight: '16 pts' }
        ],
        benefits: [
          '%20-30 enerji tasarrufu',
          '%30-50 su tasarrufu',
          'Mülk değeri artışı',
          'Kiracı memnuniyeti'
        ]
      },
      'ENV-S02': { // BREEAM
        name: 'BREEAM Sertifikası',
        fullName: 'Building Research Establishment Environmental Assessment Method',
        icon: '🌍',
        color: '#22c55e',
        organization: 'BRE Global (UK)',
        levels: [
          { name: 'Outstanding', points: '>85%', color: '#7c3aed', icon: '⭐' },
          { name: 'Excellent', points: '70-84%', color: '#3b82f6', icon: '💫' },
          { name: 'Very Good', points: '55-69%', color: '#10b981', icon: '✨' },
          { name: 'Good', points: '45-54%', color: '#84cc16', icon: '👍' }
        ],
        categories: [
          { name: 'Management', weight: '12%' },
          { name: 'Health & Wellbeing', weight: '15%' },
          { name: 'Energy', weight: '19%' },
          { name: 'Transport', weight: '8%' },
          { name: 'Water', weight: '6%' },
          { name: 'Materials', weight: '12.5%' }
        ],
        benefits: [
          'Uluslararası tanınırlık',
          'Çevresel etki azaltma',
          'İşletme maliyeti düşürme',
          'Sağlıklı iç ortam'
        ]
      },
      'ENV-S03': { // ÇEDBİK
        name: 'ÇEDBİK Yeşil Bina Sertifikası',
        fullName: 'Çevre Dostu Yeşil Binalar Derneği',
        icon: '🇹🇷',
        color: '#ef4444',
        organization: 'ÇEDBİK (Türkiye)',
        levels: [
          { name: 'Platinum', points: 'En Yüksek', color: '#7c3aed', icon: '💎' },
          { name: 'Gold', points: 'Yüksek', color: '#f59e0b', icon: '🥇' },
          { name: 'Silver', points: 'Orta', color: '#9ca3af', icon: '🥈' }
        ],
        categories: [
          { name: 'Bütünleşik Yeşil Proje Yönetimi', weight: 'IGM' },
          { name: 'Arazi Kullanımı', weight: 'LU' },
          { name: 'Su Kullanımı', weight: 'WU' },
          { name: 'Enerji Kullanımı', weight: 'EU' },
          { name: 'Sağlık ve Konfor', weight: 'HC' },
          { name: 'Malzeme ve Kaynak Kullanımı', weight: 'MR' }
        ],
        benefits: [
          'Yerel mevzuata uyum',
          'Türkçe dokümantasyon',
          'Yerel uzman desteği',
          'Maliyet etkin çözüm'
        ]
      },
      'ENV-S04': { // EDGE
        name: 'EDGE Sertifikası',
        fullName: 'Excellence in Design for Greater Efficiencies',
        icon: '📐',
        color: '#3b82f6',
        organization: 'IFC (World Bank Group)',
        levels: [
          { name: 'EDGE Zero Carbon', points: 'Sıfır Karbon', color: '#10b981', icon: '🌿' },
          { name: 'EDGE Advanced', points: '40%+ tasarruf', color: '#3b82f6', icon: '⬆️' },
          { name: 'EDGE', points: '20%+ tasarruf', color: '#84cc16', icon: '✓' }
        ],
        categories: [
          { name: 'Energy Efficiency', weight: 'Min %20' },
          { name: 'Water Efficiency', weight: 'Min %20' },
          { name: 'Embodied Energy', weight: 'Min %20' }
        ],
        benefits: [
          'Gelişen pazarlara özel',
          'Hızlı sertifikasyon',
          'Ücretsiz yazılım',
          'Finansman avantajı'
        ]
      },
      'ENV-S05': { // Geçerlilik
        name: 'Sertifika Geçerlilik Durumu',
        fullName: 'Mevcut Sertifikaların Geçerlilik Kontrolü',
        icon: '📅',
        color: '#f59e0b',
        organization: 'Tüm Sertifikalar',
        statusInfo: [
          { status: 'Güncel', color: '#10b981', desc: 'Geçerli ve aktif' },
          { status: 'Süresi Dolmak Üzere', color: '#f59e0b', desc: '90 gün içinde yenilenecek' },
          { status: 'Süresi Dolmuş', color: '#ef4444', desc: 'Acil yenileme gerekli' }
        ],
        benefits: [
          'Yasal uyumluluk',
          'Marka değeri koruma',
          'Kiracı güveni',
          'Finansman şartları'
        ]
      },
      'ENV-S06': { // WELL
        name: 'WELL Sertifikası',
        fullName: 'WELL Building Standard',
        icon: '❤️',
        color: '#ec4899',
        organization: 'International WELL Building Institute',
        levels: [
          { name: 'Platinum', points: '80+ puan', color: '#7c3aed', icon: '💎' },
          { name: 'Gold', points: '60-79 puan', color: '#f59e0b', icon: '🥇' },
          { name: 'Silver', points: '50-59 puan', color: '#9ca3af', icon: '🥈' }
        ],
        categories: [
          { name: 'Air', weight: 'Hava Kalitesi' },
          { name: 'Water', weight: 'Su Kalitesi' },
          { name: 'Light', weight: 'Aydınlatma' },
          { name: 'Movement', weight: 'Hareket' },
          { name: 'Thermal Comfort', weight: 'Termal Konfor' },
          { name: 'Sound', weight: 'Akustik' }
        ],
        benefits: [
          'Çalışan sağlığı',
          'Verimlilik artışı',
          'Hastalık oranı düşüşü',
          'Yetenek çekme'
        ]
      }
    };
    return certs[parameter.code] || certs['ENV-S01'];
  }, [parameter.code]);

  // Performans hesapla
  const performance = useMemo(() => {
    if (!selectedValue) return null;

    const option = parameter.options.find(o => o.value === selectedValue);
    if (!option) return null;

    const score = option.score;
    const maxScore = parameter.maxScore;
    const percentage = Math.round((score / maxScore) * 100);

    // Sertifika seviyesine göre renk
    const level = certData.levels?.find(l => l.name === selectedValue);
    const color = level?.color || (percentage >= 80 ? '#10b981' : percentage >= 50 ? '#f59e0b' : '#ef4444');
    const bgColor = `${color}20`;

    return { score, maxScore, percentage, level: level?.name || selectedValue, color, bgColor, option };
  }, [selectedValue, parameter, certData]);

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
      background: `linear-gradient(135deg, ${certData.color}40, ${certData.color}20)`,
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
    organization: {
      fontSize: '12px',
      color: certData.color,
      marginTop: '4px'
    },
    badge: {
      padding: '6px 14px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '600',
      background: `${certData.color}20`,
      color: certData.color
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
    // Certificate Levels
    levelsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '10px',
      marginTop: '16px'
    },
    levelCard: (isActive, color) => ({
      background: isActive ? `${color}20` : 'rgba(15, 23, 42, 0.5)',
      border: isActive ? `2px solid ${color}` : '1px solid rgba(255,255,255,0.1)',
      padding: '14px',
      borderRadius: '10px',
      textAlign: 'center',
      cursor: 'pointer',
      transition: 'all 0.2s'
    }),
    levelIcon: {
      fontSize: '28px',
      marginBottom: '8px'
    },
    levelName: {
      fontSize: '14px',
      fontWeight: '600',
      marginBottom: '4px'
    },
    levelPoints: {
      fontSize: '11px',
      color: '#64748b'
    },
    // Categories
    categoriesSection: {
      marginTop: '20px'
    },
    categoryItem: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '10px 0',
      borderBottom: '1px solid rgba(255,255,255,0.05)'
    },
    categoryName: {
      fontSize: '13px',
      color: '#e2e8f0'
    },
    categoryWeight: {
      fontSize: '12px',
      color: certData.color,
      fontWeight: '600'
    },
    // Benefits
    benefitsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '8px',
      marginTop: '16px'
    },
    benefitItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '10px',
      background: 'rgba(15, 23, 42, 0.5)',
      borderRadius: '8px',
      fontSize: '12px',
      color: '#94a3b8'
    },
    benefitIcon: {
      color: certData.color
    },
    // Medal Display
    medalContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '30px 0'
    },
    medal: {
      width: '140px',
      height: '140px',
      borderRadius: '50%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
    },
    medalIcon: {
      fontSize: '48px'
    },
    medalLabel: {
      fontSize: '14px',
      fontWeight: '700',
      marginTop: '8px'
    },
    medalPoints: {
      fontSize: '11px',
      opacity: 0.8
    },
    // Score Display
    scoreSection: {
      marginTop: '20px',
      textAlign: 'center'
    },
    scoreValue: {
      fontSize: '48px',
      fontWeight: '700'
    },
    scoreMax: {
      fontSize: '20px',
      color: '#64748b'
    },
    scoreLabel: {
      fontSize: '14px',
      color: '#94a3b8',
      marginTop: '8px'
    },
    // Status Info
    statusGrid: {
      display: 'grid',
      gap: '10px',
      marginTop: '16px'
    },
    statusItem: (color) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '12px',
      background: `${color}10`,
      border: `1px solid ${color}30`,
      borderRadius: '8px'
    }),
    statusDot: (color) => ({
      width: '12px',
      height: '12px',
      borderRadius: '50%',
      background: color
    }),
    statusText: {
      flex: 1
    },
    statusTitle: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#f1f5f9'
    },
    statusDesc: {
      fontSize: '11px',
      color: '#94a3b8'
    },
    // Performance Bar
    performanceBar: {
      marginTop: '20px'
    },
    barLabel: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: '12px',
      color: '#94a3b8',
      marginBottom: '8px'
    },
    barTrack: {
      height: '12px',
      background: 'rgba(255,255,255,0.1)',
      borderRadius: '6px',
      overflow: 'hidden'
    },
    barFill: (width, color) => ({
      width: `${width}%`,
      height: '100%',
      background: `linear-gradient(90deg, ${color}, ${color}80)`,
      borderRadius: '6px',
      transition: 'width 0.5s ease'
    }),
    saveButton: {
      width: '100%',
      padding: '14px',
      borderRadius: '10px',
      border: 'none',
      background: `linear-gradient(135deg, ${certData.color}, ${certData.color}80)`,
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
          certificationDate,
          expiryDate,
          projectId
        }
      });
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.icon}>{certData.icon}</div>
        <div style={styles.headerInfo}>
          <div style={styles.title}>{certData.name}</div>
          <div style={styles.subtitle}>{certData.fullName}</div>
          <div style={styles.organization}>📍 {certData.organization}</div>
        </div>
        <span style={styles.badge}>{parameter.code}</span>
      </div>

      {/* Main Grid */}
      <div style={styles.mainGrid}>
        {/* Left - Form */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <span>📋</span> Sertifika Bilgileri
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Sertifika Seviyesi</label>
            <select
              style={styles.select}
              value={selectedValue}
              onChange={(e) => setSelectedValue(e.target.value)}
            >
              <option value="">Seçiniz...</option>
              {parameter.options.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.value} {opt.detail ? `- ${opt.detail}` : ''}
                </option>
              ))}
            </select>
          </div>

          {parameter.requiresDocument && (
            <>
              <div style={styles.formGroup}>
                <label style={styles.label}>Sertifika Tarihi</label>
                <input
                  type="date"
                  style={styles.input}
                  value={certificationDate}
                  onChange={(e) => setCertificationDate(e.target.value)}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Geçerlilik Bitiş Tarihi</label>
                <input
                  type="date"
                  style={styles.input}
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Proje / Sertifika ID</label>
                <input
                  type="text"
                  style={styles.input}
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  placeholder="Örn: LEED-2024-12345"
                />
              </div>
            </>
          )}

          {/* Certificate Levels */}
          {certData.levels && (
            <div style={styles.levelsGrid}>
              {certData.levels.map((level) => (
                <div
                  key={level.name}
                  style={styles.levelCard(selectedValue === level.name, level.color)}
                  onClick={() => setSelectedValue(level.name)}
                >
                  <div style={styles.levelIcon}>{level.icon}</div>
                  <div style={{ ...styles.levelName, color: level.color }}>{level.name}</div>
                  <div style={styles.levelPoints}>{level.points}</div>
                </div>
              ))}
            </div>
          )}

          {/* Status Info */}
          {certData.statusInfo && (
            <div style={styles.statusGrid}>
              {certData.statusInfo.map((status) => (
                <div key={status.status} style={styles.statusItem(status.color)}>
                  <div style={styles.statusDot(status.color)} />
                  <div style={styles.statusText}>
                    <div style={styles.statusTitle}>{status.status}</div>
                    <div style={styles.statusDesc}>{status.desc}</div>
                  </div>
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
            <span>🏅</span> Sertifika Durumu
          </div>

          {/* Medal Display */}
          {performance && performance.level && selectedValue !== 'Yok' && (
            <div style={styles.medalContainer}>
              <div style={{
                ...styles.medal,
                background: `linear-gradient(135deg, ${performance.color}40, ${performance.color}20)`,
                border: `4px solid ${performance.color}`
              }}>
                <div style={styles.medalIcon}>
                  {certData.levels?.find(l => l.name === selectedValue)?.icon || '🏆'}
                </div>
                <div style={{ ...styles.medalLabel, color: performance.color }}>
                  {performance.level}
                </div>
                <div style={styles.medalPoints}>
                  {certData.levels?.find(l => l.name === selectedValue)?.points || ''}
                </div>
              </div>
            </div>
          )}

          {/* Score Display */}
          {performance && (
            <div style={styles.scoreSection}>
              <div>
                <span style={{ ...styles.scoreValue, color: performance.color }}>
                  {performance.score}
                </span>
                <span style={styles.scoreMax}>/{performance.maxScore}</span>
              </div>
              <div style={styles.scoreLabel}>ESG Puanı</div>

              <div style={styles.performanceBar}>
                <div style={styles.barLabel}>
                  <span>0</span>
                  <span>%{performance.percentage}</span>
                  <span>100</span>
                </div>
                <div style={styles.barTrack}>
                  <div style={styles.barFill(performance.percentage, performance.color)} />
                </div>
              </div>
            </div>
          )}

          {/* Categories */}
          {certData.categories && (
            <div style={styles.categoriesSection}>
              <div style={{ ...styles.cardTitle, fontSize: '14px', marginBottom: '12px' }}>
                📊 Değerlendirme Kategorileri
              </div>
              {certData.categories.map((cat, idx) => (
                <div key={idx} style={{
                  ...styles.categoryItem,
                  borderBottom: idx === certData.categories.length - 1 ? 'none' : undefined
                }}>
                  <span style={styles.categoryName}>{cat.name}</span>
                  <span style={styles.categoryWeight}>{cat.weight}</span>
                </div>
              ))}
            </div>
          )}

          {/* Benefits */}
          {certData.benefits && (
            <div style={{ marginTop: '20px' }}>
              <div style={{ ...styles.cardTitle, fontSize: '14px', marginBottom: '12px' }}>
                ✨ Faydalar
              </div>
              <div style={styles.benefitsGrid}>
                {certData.benefits.map((benefit, idx) => (
                  <div key={idx} style={styles.benefitItem}>
                    <span style={styles.benefitIcon}>✓</span>
                    {benefit}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CertificateTemplate;
