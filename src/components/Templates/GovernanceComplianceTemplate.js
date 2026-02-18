import React, { useState, useMemo } from 'react';

/**
 * Yönetişim & Uyumluluk Şablonu
 * GOV (Governance) kategorisindeki yönetişim, uyumluluk ve belge parametreleri
 */
const GovernanceComplianceTemplate = ({ building, parameter, onSave }) => {
  const [selectedValue, setSelectedValue] = useState(
    building?.scores?.[parameter.code] || ''
  );
  const [documentDate, setDocumentDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [responsiblePerson, setResponsiblePerson] = useState('');
  const [reviewDate, setReviewDate] = useState('');

  // Yönetişim kategorilerine göre veriler
  const govData = useMemo(() => {
    const categories = {
      // Mülkiyet & Yasal
      'ownership': {
        name: 'Mülkiyet & Yasal Durum',
        icon: '📜',
        color: '#f59e0b',
        documents: [
          { name: 'Tapu', required: true, validity: 'Süresiz' },
          { name: 'İskan Belgesi', required: true, validity: 'Süresiz' },
          { name: 'İmar Durumu', required: true, validity: '2 yıl' },
          { name: 'Yapı Ruhsatı', required: true, validity: 'Süresiz' }
        ],
        riskLevel: 'Yüksek',
        regulations: ['Tapu Kanunu', 'İmar Kanunu', 'Kat Mülkiyeti']
      },
      // Sigorta
      'insurance': {
        name: 'Sigorta Yönetimi',
        icon: '🛡️',
        color: '#3b82f6',
        documents: [
          { name: 'DASK Poliçesi', required: true, validity: '1 yıl' },
          { name: 'Yangın Sigortası', required: true, validity: '1 yıl' },
          { name: 'Sorumluluk Sigortası', required: false, validity: '1 yıl' },
          { name: 'Makine Kırılması', required: false, validity: '1 yıl' }
        ],
        riskLevel: 'Orta',
        regulations: ['Sigorta Kanunu', 'DASK Yönetmeliği']
      },
      // Çevre Uyumu
      'environmental': {
        name: 'Çevre Uyumu',
        icon: '🌿',
        color: '#10b981',
        documents: [
          { name: 'ÇED Raporu', required: false, validity: 'Proje bazlı' },
          { name: 'Atık Yönetim Planı', required: true, validity: '1 yıl' },
          { name: 'Emisyon İzin Belgesi', required: false, validity: '5 yıl' },
          { name: 'Çevre İzni', required: false, validity: '5 yıl' }
        ],
        riskLevel: 'Orta',
        regulations: ['Çevre Kanunu', 'Atık Yönetmeliği', 'ÇED Yönetmeliği']
      },
      // İş Sağlığı
      'ohs': {
        name: 'İş Sağlığı & Güvenliği',
        icon: '⛑️',
        color: '#ef4444',
        documents: [
          { name: 'Risk Değerlendirmesi', required: true, validity: '2 yıl' },
          { name: 'Acil Durum Planı', required: true, validity: '1 yıl' },
          { name: 'İSG Organizasyonu', required: true, validity: 'Sürekli' },
          { name: 'Eğitim Kayıtları', required: true, validity: '1 yıl' }
        ],
        riskLevel: 'Yüksek',
        regulations: ['6331 Sayılı Kanun', 'İSG Yönetmelikleri']
      },
      // Enerji
      'energy': {
        name: 'Enerji Yönetimi',
        icon: '⚡',
        color: '#eab308',
        documents: [
          { name: 'Enerji Kimlik Belgesi', required: true, validity: '10 yıl' },
          { name: 'Elektrik Projesi', required: true, validity: 'Süresiz' },
          { name: 'Jeneratör Ruhsatı', required: false, validity: '1 yıl' },
          { name: 'Enerji Denetim Raporu', required: false, validity: '4 yıl' }
        ],
        riskLevel: 'Orta',
        regulations: ['Enerji Verimliliği Kanunu', 'Bina Yönetmeliği']
      },
      // Yangın
      'fire': {
        name: 'Yangın Güvenliği',
        icon: '🔥',
        color: '#dc2626',
        documents: [
          { name: 'Yangın Tesisat Projesi', required: true, validity: 'Süresiz' },
          { name: 'İtfaiye Raporu', required: true, validity: '1 yıl' },
          { name: 'Yangın Söndürme Bakımı', required: true, validity: '6 ay' },
          { name: 'Tahliye Planı', required: true, validity: '1 yıl' }
        ],
        riskLevel: 'Yüksek',
        regulations: ['Yangın Yönetmeliği', 'TSE Standartları']
      },
      // default
      'default': {
        name: 'Yönetişim & Uyum',
        icon: '⚖️',
        color: '#8b5cf6',
        documents: [
          { name: 'Genel Doküman', required: true, validity: '1 yıl' }
        ],
        riskLevel: 'Orta',
        regulations: ['İlgili Mevzuat']
      }
    };

    // Parametre koduna göre kategori belirleme
    const code = parameter.code.toLowerCase();
    if (code.includes('mulkiyet') || code.includes('tapu') || code.includes('iskan') || code.includes('owner')) {
      return categories.ownership;
    } else if (code.includes('sigorta') || code.includes('insurance') || code.includes('dask')) {
      return categories.insurance;
    } else if (code.includes('cevre') || code.includes('env') || code.includes('atik')) {
      return categories.environmental;
    } else if (code.includes('isg') || code.includes('ohs') || code.includes('saglik')) {
      return categories.ohs;
    } else if (code.includes('enerji') || code.includes('energy') || code.includes('ekb')) {
      return categories.energy;
    } else if (code.includes('yangin') || code.includes('fire')) {
      return categories.fire;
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
    if (percentage >= 80) {
      level = 'Tam Uyumlu';
      color = '#10b981';
      bgColor = 'rgba(16, 185, 129, 0.1)';
      status = 'compliant';
    } else if (percentage >= 60) {
      level = 'Büyük Ölçüde Uyumlu';
      color = '#84cc16';
      bgColor = 'rgba(132, 204, 22, 0.1)';
      status = 'mostly';
    } else if (percentage >= 40) {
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

  // Sonraki gözden geçirme tarihi hesapla
  const nextReviewInfo = useMemo(() => {
    if (!expiryDate) return null;
    const expiry = new Date(expiryDate);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

    let status, color;
    if (daysUntilExpiry < 0) {
      status = 'Süresi Dolmuş';
      color = '#ef4444';
    } else if (daysUntilExpiry <= 30) {
      status = 'Acil Yenileme';
      color = '#f97316';
    } else if (daysUntilExpiry <= 90) {
      status = 'Yakında Dolacak';
      color = '#f59e0b';
    } else {
      status = 'Geçerli';
      color = '#10b981';
    }

    return { daysUntilExpiry, status, color };
  }, [expiryDate]);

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
      background: `linear-gradient(135deg, ${govData.color}40, ${govData.color}20)`,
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
    riskBadge: (level) => ({
      padding: '4px 10px',
      borderRadius: '12px',
      fontSize: '11px',
      fontWeight: '600',
      background: level === 'Yüksek' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)',
      color: level === 'Yüksek' ? '#fca5a5' : '#fcd34d'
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
    // Documents List
    documentsList: {
      marginTop: '16px'
    },
    documentItem: (required) => ({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px',
      background: 'rgba(15, 23, 42, 0.5)',
      borderRadius: '8px',
      marginBottom: '8px',
      borderLeft: `3px solid ${required ? govData.color : '#64748b'}`
    }),
    documentInfo: {
      flex: 1
    },
    documentName: {
      fontSize: '13px',
      color: '#e2e8f0',
      fontWeight: '500'
    },
    documentValidity: {
      fontSize: '11px',
      color: '#64748b',
      marginTop: '2px'
    },
    documentRequired: {
      fontSize: '10px',
      padding: '3px 8px',
      borderRadius: '6px',
      background: 'rgba(239, 68, 68, 0.2)',
      color: '#fca5a5'
    },
    // Compliance Meter
    complianceMeter: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '30px 0'
    },
    meterCircle: (color) => ({
      width: '160px',
      height: '160px',
      borderRadius: '50%',
      border: `8px solid ${color}40`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative'
    }),
    meterValue: {
      fontSize: '48px',
      fontWeight: '700'
    },
    meterLabel: {
      fontSize: '14px',
      marginTop: '4px'
    },
    // Expiry Alert
    expiryAlert: (color) => ({
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '14px',
      background: `${color}15`,
      border: `1px solid ${color}30`,
      borderRadius: '10px',
      marginTop: '20px'
    }),
    expiryIcon: {
      fontSize: '24px'
    },
    expiryInfo: {
      flex: 1
    },
    expiryTitle: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#f1f5f9'
    },
    expiryDays: {
      fontSize: '12px',
      color: '#94a3b8'
    },
    // Regulations
    regulationsSection: {
      marginTop: '20px',
      padding: '16px',
      background: 'rgba(15, 23, 42, 0.5)',
      borderRadius: '10px'
    },
    regulationItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '8px 0',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      fontSize: '13px',
      color: '#94a3b8'
    },
    regulationIcon: {
      color: govData.color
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
      background: `linear-gradient(135deg, ${govData.color}, ${govData.color}80)`,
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
          documentDate,
          expiryDate,
          responsiblePerson,
          reviewDate
        }
      });
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.icon}>{govData.icon}</div>
        <div style={styles.headerInfo}>
          <div style={styles.title}>{parameter.name}</div>
          <div style={styles.subtitle}>{parameter.description}</div>
          <div style={{ marginTop: '8px' }}>
            <span style={styles.riskBadge(govData.riskLevel)}>
              Risk: {govData.riskLevel}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div style={styles.mainGrid}>
        {/* Left - Form */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <span>📋</span> Belge Bilgileri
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
            <label style={styles.label}>Belge/Onay Tarihi</label>
            <input
              type="date"
              style={styles.input}
              value={documentDate}
              onChange={(e) => setDocumentDate(e.target.value)}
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
            <label style={styles.label}>Sorumlu Kişi</label>
            <input
              type="text"
              style={styles.input}
              value={responsiblePerson}
              onChange={(e) => setResponsiblePerson(e.target.value)}
              placeholder="Ad Soyad"
            />
          </div>

          {/* Documents List */}
          <div style={styles.documentsList}>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0', marginBottom: '12px' }}>
              📄 İlgili Belgeler
            </div>
            {govData.documents.map((doc, idx) => (
              <div key={idx} style={styles.documentItem(doc.required)}>
                <div style={styles.documentInfo}>
                  <div style={styles.documentName}>{doc.name}</div>
                  <div style={styles.documentValidity}>Geçerlilik: {doc.validity}</div>
                </div>
                {doc.required && (
                  <span style={styles.documentRequired}>Zorunlu</span>
                )}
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
            <span>⚖️</span> Uyumluluk Durumu
          </div>

          {/* Compliance Meter */}
          <div style={styles.complianceMeter}>
            <div style={styles.meterCircle(performance?.color || '#64748b')}>
              <div style={{ ...styles.meterValue, color: performance?.color || '#94a3b8' }}>
                {performance ? `${performance.percentage}%` : '--'}
              </div>
              <div style={{ ...styles.meterLabel, color: performance?.color || '#94a3b8' }}>
                {performance?.level || 'Değerlendirme Bekleniyor'}
              </div>
            </div>
          </div>

          {/* Expiry Alert */}
          {nextReviewInfo && (
            <div style={styles.expiryAlert(nextReviewInfo.color)}>
              <div style={styles.expiryIcon}>
                {nextReviewInfo.daysUntilExpiry < 0 ? '🚨' :
                 nextReviewInfo.daysUntilExpiry <= 30 ? '⚠️' : '📅'}
              </div>
              <div style={styles.expiryInfo}>
                <div style={{ ...styles.expiryTitle, color: nextReviewInfo.color }}>
                  {nextReviewInfo.status}
                </div>
                <div style={styles.expiryDays}>
                  {nextReviewInfo.daysUntilExpiry < 0
                    ? `${Math.abs(nextReviewInfo.daysUntilExpiry)} gün önce süresi doldu`
                    : `${nextReviewInfo.daysUntilExpiry} gün kaldı`}
                </div>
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

          {/* Regulations */}
          <div style={styles.regulationsSection}>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0', marginBottom: '12px' }}>
              📚 İlgili Mevzuat
            </div>
            {govData.regulations.map((reg, idx) => (
              <div key={idx} style={{
                ...styles.regulationItem,
                borderBottom: idx === govData.regulations.length - 1 ? 'none' : undefined
              }}>
                <span style={styles.regulationIcon}>•</span>
                {reg}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GovernanceComplianceTemplate;
