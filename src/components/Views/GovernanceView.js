import React, { useState, useMemo } from 'react';
import { esgParameters } from '../../constants/esgData';
import { calculateScores } from '../../utils/scoreCalculations';

/**
 * Yönetişim ve Uyum Yönetimi Görünümü
 * GOV parametrelerinin detaylı analizi ve takibi
 */
const GovernanceView = ({ buildings }) => {
  const [selectedBuilding, setSelectedBuilding] = useState(buildings[0]?.id || null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeCategory, setActiveCategory] = useState(null);

  // GOV kategorileri
  const govCategories = useMemo(() => {
    const yonetisim = esgParameters['YÖNETİŞİM'];
    if (!yonetisim || !yonetisim.categories) return [];

    return Object.entries(yonetisim.categories).map(([name, params]) => ({
      name,
      params,
      count: params.length,
      icon: getCategoryIcon(name)
    }));
  }, []);

  // Seçili bina
  const building = useMemo(() => {
    return buildings.find(b => b.id === selectedBuilding) || buildings[0];
  }, [buildings, selectedBuilding]);

  // Skor hesaplamaları
  const scores = useMemo(() => {
    if (!building) return null;
    return calculateScores(building);
  }, [building]);

  // Kategori ikonları
  function getCategoryIcon(name) {
    if (name.includes('Mülkiyet') || name.includes('Tapu')) return '🏛️';
    if (name.includes('Kurumsal')) return '🏢';
    if (name.includes('Sözleşme')) return '📜';
    if (name.includes('Yasal')) return '⚖️';
    if (name.includes('Şeffaflık')) return '📊';
    if (name.includes('Risk')) return '🎯';
    if (name.includes('Etik')) return '🤝';
    if (name.includes('Veri')) return '🔐';
    if (name.includes('Tedarikçi')) return '🔗';
    if (name.includes('Denetim')) return '🔍';
    if (name.includes('Mülk Yönetimi')) return '🏗️';
    if (name.includes('Sürdürülebilirlik')) return '🌱';
    return '📋';
  }

  // Kategori tamamlanma oranı
  const getCategoryCompletion = (params) => {
    if (!building?.scores) return 0;
    const filled = params.filter(p => building.scores[p.code]).length;
    return Math.round((filled / params.length) * 100);
  };

  // Parametre durumu
  const getParamStatus = (code) => {
    if (!building?.scores) return { status: 'pending', value: null, score: 0 };
    const value = building.scores[code];
    if (!value) return { status: 'pending', value: null, score: 0 };

    const param = govCategories.flatMap(c => c.params).find(p => p.code === code);
    const option = param?.options?.find(o => o.value === value);
    return {
      status: 'complete',
      value,
      score: option?.score || 0,
      maxScore: param?.maxScore || 0
    };
  };

  // Örnek belge verileri
  const documentStatus = [
    { name: 'Yapı Ruhsatı', code: 'GOV-LC01', status: 'ok', date: 'Süresiz' },
    { name: 'İşyeri Ruhsatı', code: 'GOV-LC02', status: 'ok', date: '31.12.2026' },
    { name: 'Elektrik Periyodik', code: 'GOV-LC08', status: 'warning', date: '15 gün' },
    { name: 'Asansör Kontrol', code: 'GOV-LC07', status: 'warning', date: '15 gün' },
    { name: 'Sigorta Poliçesi', code: 'GOV-CT08', status: 'ok', date: 'Güncel' }
  ];

  // Örnek risk verileri
  const riskData = [
    { name: 'Hukuki Risk', level: 'low', icon: '⚖️' },
    { name: 'İklim Riski', level: 'low', icon: '🌍' },
    { name: 'Uyum Riski', level: 'medium', icon: '📋' },
    { name: 'Operasyonel Risk', level: 'low', icon: '💼' }
  ];

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      color: '#e2e8f0',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    header: {
      background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.15), rgba(245, 158, 11, 0.05))',
      borderBottom: '1px solid rgba(245, 158, 11, 0.3)',
      padding: '1rem 2rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    headerLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem'
    },
    logo: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem'
    },
    logoIcon: {
      width: '42px',
      height: '42px',
      background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1.5rem',
      boxShadow: '0 4px 15px rgba(245, 158, 11, 0.4)'
    },
    logoText: {
      fontSize: '1.25rem',
      fontWeight: 700,
      background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent'
    },
    moduleBadge: {
      background: 'rgba(245, 158, 11, 0.2)',
      border: '1px solid rgba(245, 158, 11, 0.4)',
      padding: '0.35rem 0.75rem',
      borderRadius: '20px',
      fontSize: '0.75rem',
      color: '#fbbf24',
      fontWeight: 500
    },
    complianceBadges: {
      display: 'flex',
      gap: '0.5rem'
    },
    badge: {
      padding: '0.35rem 0.65rem',
      borderRadius: '6px',
      fontSize: '0.7rem',
      fontWeight: 600,
      color: 'white'
    },
    buildingSelector: {
      background: 'rgba(30, 41, 59, 0.8)',
      border: '1px solid rgba(245, 158, 11, 0.3)',
      borderRadius: '8px',
      padding: '0.5rem 1rem',
      color: '#e2e8f0',
      fontSize: '0.875rem',
      cursor: 'pointer',
      outline: 'none'
    },
    mainContent: {
      padding: '1.5rem 2rem'
    },
    alertBanner: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      padding: '1rem 1.25rem',
      borderRadius: '10px',
      marginBottom: '1.5rem',
      background: 'rgba(245, 158, 11, 0.15)',
      border: '1px solid rgba(245, 158, 11, 0.3)'
    },
    alertIcon: {
      fontSize: '1.5rem'
    },
    alertContent: {
      flex: 1
    },
    alertTitle: {
      fontWeight: 600,
      fontSize: '0.9rem',
      marginBottom: '0.15rem'
    },
    alertDesc: {
      fontSize: '0.8rem',
      color: '#94a3b8'
    },
    alertAction: {
      padding: '0.4rem 0.8rem',
      background: 'rgba(245, 158, 11, 0.3)',
      border: 'none',
      borderRadius: '6px',
      color: '#fbbf24',
      fontSize: '0.8rem',
      cursor: 'pointer'
    },
    tabs: {
      display: 'flex',
      gap: '0.5rem',
      marginBottom: '1.5rem',
      borderBottom: '1px solid rgba(245, 158, 11, 0.2)',
      paddingBottom: '0.5rem'
    },
    tab: {
      padding: '0.65rem 1.25rem',
      borderRadius: '8px 8px 0 0',
      cursor: 'pointer',
      fontSize: '0.875rem',
      fontWeight: 500,
      color: '#94a3b8',
      transition: 'all 0.2s',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      border: 'none',
      background: 'transparent'
    },
    tabActive: {
      background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(251, 191, 36, 0.15))',
      color: '#fbbf24',
      border: '1px solid rgba(245, 158, 11, 0.3)',
      borderBottom: '1px solid transparent'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '1rem',
      marginBottom: '1.5rem'
    },
    statCard: {
      background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9), rgba(15, 23, 42, 0.9))',
      border: '1px solid rgba(245, 158, 11, 0.2)',
      borderRadius: '12px',
      padding: '1.25rem',
      position: 'relative',
      overflow: 'hidden'
    },
    statCardBar: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: '3px'
    },
    statLabel: {
      fontSize: '0.75rem',
      color: '#64748b',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      marginBottom: '0.5rem'
    },
    statValue: {
      fontSize: '1.75rem',
      fontWeight: 700
    },
    statChange: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
      fontSize: '0.75rem',
      marginTop: '0.5rem'
    },
    kpiGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(5, 1fr)',
      gap: '1rem',
      marginBottom: '1.5rem'
    },
    kpiCard: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(245, 158, 11, 0.15)',
      borderRadius: '10px',
      padding: '1rem',
      textAlign: 'center'
    },
    kpiIcon: {
      fontSize: '1.5rem',
      marginBottom: '0.5rem'
    },
    kpiValue: {
      fontSize: '1.25rem',
      fontWeight: 700
    },
    kpiLabel: {
      fontSize: '0.7rem',
      color: '#64748b',
      marginTop: '0.25rem'
    },
    panel: {
      background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9), rgba(15, 23, 42, 0.9))',
      border: '1px solid rgba(245, 158, 11, 0.2)',
      borderRadius: '12px',
      marginBottom: '1.5rem',
      overflow: 'hidden'
    },
    panelHeader: {
      padding: '1rem 1.25rem',
      borderBottom: '1px solid rgba(245, 158, 11, 0.15)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    panelTitle: {
      fontSize: '1rem',
      fontWeight: 600,
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      margin: 0
    },
    panelBody: {
      padding: '1.25rem'
    },
    dashboardGrid: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr',
      gap: '1.5rem'
    },
    categoryGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '1rem'
    },
    categoryCard: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(245, 158, 11, 0.15)',
      borderRadius: '10px',
      padding: '1.25rem',
      cursor: 'pointer',
      transition: 'all 0.3s'
    },
    categoryCardActive: {
      borderColor: '#f59e0b',
      background: 'rgba(245, 158, 11, 0.1)'
    },
    categoryIcon: {
      width: '40px',
      height: '40px',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1.25rem',
      marginBottom: '0.75rem'
    },
    categoryName: {
      fontWeight: 600,
      fontSize: '0.85rem',
      marginBottom: '0.25rem'
    },
    categoryCount: {
      fontSize: '0.7rem',
      color: '#64748b',
      marginBottom: '0.5rem'
    },
    progressBar: {
      height: '4px',
      background: 'rgba(245, 158, 11, 0.2)',
      borderRadius: '2px',
      overflow: 'hidden'
    },
    progressFill: {
      height: '100%',
      borderRadius: '2px'
    },
    riskMatrix: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '1rem'
    },
    riskItem: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(245, 158, 11, 0.15)',
      borderRadius: '10px',
      padding: '1.25rem',
      textAlign: 'center',
      transition: 'all 0.3s'
    },
    riskIcon: {
      width: '48px',
      height: '48px',
      margin: '0 auto 0.75rem',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1.5rem'
    },
    riskName: {
      fontWeight: 500,
      fontSize: '0.85rem',
      marginBottom: '0.5rem'
    },
    riskLevel: {
      fontSize: '0.75rem',
      padding: '0.2rem 0.6rem',
      borderRadius: '12px',
      display: 'inline-block'
    },
    propertyStatus: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '1rem'
    },
    propertyItem: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(245, 158, 11, 0.15)',
      borderRadius: '10px',
      padding: '1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '1rem'
    },
    propertyIcon: {
      width: '44px',
      height: '44px',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1.25rem'
    },
    propertyInfo: {
      flex: 1
    },
    propertyName: {
      fontWeight: 500,
      fontSize: '0.9rem'
    },
    propertyDetail: {
      fontSize: '0.75rem',
      color: '#64748b'
    },
    propertyBadge: {
      padding: '0.25rem 0.6rem',
      borderRadius: '10px',
      fontSize: '0.7rem',
      fontWeight: 500
    },
    docList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem'
    },
    docItem: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(245, 158, 11, 0.15)',
      borderRadius: '8px',
      padding: '0.75rem 1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      transition: 'all 0.2s'
    },
    docIcon: {
      width: '36px',
      height: '36px',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1rem',
      background: 'rgba(245, 158, 11, 0.2)'
    },
    docInfo: {
      flex: 1
    },
    docName: {
      fontSize: '0.85rem',
      fontWeight: 500
    },
    docMeta: {
      fontSize: '0.7rem',
      color: '#64748b'
    },
    docStatus: {
      padding: '0.2rem 0.5rem',
      borderRadius: '10px',
      fontSize: '0.7rem'
    },
    timeline: {
      position: 'relative',
      paddingLeft: '2rem'
    },
    timelineItem: {
      position: 'relative',
      paddingBottom: '1.5rem',
      paddingLeft: '1rem',
      borderLeft: '2px solid rgba(245, 158, 11, 0.3)'
    },
    timelineDot: {
      position: 'absolute',
      left: '-7px',
      top: '0.25rem',
      width: '12px',
      height: '12px',
      borderRadius: '50%'
    },
    timelineDate: {
      fontSize: '0.7rem',
      color: '#64748b',
      marginBottom: '0.25rem'
    },
    timelineTitle: {
      fontWeight: 500,
      fontSize: '0.9rem',
      marginBottom: '0.25rem'
    },
    timelineDesc: {
      fontSize: '0.75rem',
      color: '#94a3b8'
    },
    gaugeCircle: {
      width: '160px',
      height: '160px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      margin: '0 auto'
    },
    gaugeInner: {
      width: '130px',
      height: '130px',
      borderRadius: '50%',
      background: 'linear-gradient(135deg, #1e293b, #0f172a)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    },
    gaugeValue: {
      fontSize: '2.5rem',
      fontWeight: 700,
      color: '#f59e0b'
    },
    gaugeLabel: {
      fontSize: '0.75rem',
      color: '#64748b'
    },
    complianceGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '1rem'
    },
    complianceCard: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(245, 158, 11, 0.15)',
      borderRadius: '10px',
      padding: '1.25rem'
    },
    complianceHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '0.75rem'
    },
    complianceTitle: {
      fontWeight: 600,
      fontSize: '0.9rem'
    },
    complianceStatus: {
      fontSize: '0.7rem',
      padding: '0.2rem 0.5rem',
      borderRadius: '10px'
    },
    complianceDetail: {
      fontSize: '0.75rem',
      color: '#64748b',
      marginBottom: '0.5rem'
    },
    complianceDate: {
      fontSize: '0.8rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem'
    },
    paramTable: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    paramList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem'
    },
    paramItem: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(245, 158, 11, 0.15)',
      borderRadius: '8px',
      padding: '1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '1rem'
    },
    paramCode: {
      fontFamily: 'Consolas, monospace',
      fontSize: '0.75rem',
      background: 'rgba(245, 158, 11, 0.2)',
      padding: '0.25rem 0.5rem',
      borderRadius: '4px',
      color: '#fbbf24',
      minWidth: '80px',
      textAlign: 'center'
    },
    paramInfo: {
      flex: 1
    },
    paramName: {
      fontWeight: 500,
      fontSize: '0.9rem',
      marginBottom: '0.15rem'
    },
    paramDesc: {
      fontSize: '0.75rem',
      color: '#64748b'
    },
    paramPriority: {
      padding: '0.2rem 0.6rem',
      borderRadius: '12px',
      fontSize: '0.7rem',
      fontWeight: 500
    },
    paramScore: {
      fontWeight: 600,
      fontSize: '0.9rem',
      minWidth: '50px',
      textAlign: 'right'
    },
    ownershipTree: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem',
      padding: '1rem'
    },
    ownershipNode: {
      background: 'rgba(15, 23, 42, 0.8)',
      border: '1px solid rgba(245, 158, 11, 0.2)',
      borderRadius: '8px',
      padding: '0.75rem 1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem'
    },
    ownershipIcon: {
      width: '32px',
      height: '32px',
      borderRadius: '6px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(245, 158, 11, 0.2)'
    },
    ownershipName: {
      fontWeight: 500,
      fontSize: '0.9rem',
      flex: 1
    },
    ownershipPct: {
      fontWeight: 600,
      color: '#f59e0b'
    }
  };

  // Yönetişim skor yüzdesi
  const govScore = scores?.percentages?.['YÖNETİŞİM'] || 0;
  const govScoreValue = Math.round(govScore);

  // Tamamlanan parametre sayısı
  const totalGovParams = govCategories.reduce((sum, c) => sum + c.count, 0);
  const completedParams = govCategories.reduce((sum, cat) => {
    return sum + cat.params.filter(p => building?.scores?.[p.code]).length;
  }, 0);

  const getCategoryColor = (index) => {
    const colors = [
      'linear-gradient(135deg, #3b82f6, #60a5fa)',
      'linear-gradient(135deg, #8b5cf6, #a855f7)',
      'linear-gradient(135deg, #14b8a6, #2dd4bf)',
      'linear-gradient(135deg, #f59e0b, #fbbf24)',
      'linear-gradient(135deg, #ec4899, #f472b6)',
      'linear-gradient(135deg, #ef4444, #f87171)',
      'linear-gradient(135deg, #6366f1, #818cf8)',
      'linear-gradient(135deg, #0ea5e9, #38bdf8)',
      'linear-gradient(135deg, #22c55e, #4ade80)',
      'linear-gradient(135deg, #a855f7, #c084fc)',
      'linear-gradient(135deg, #f97316, #fb923c)',
      'linear-gradient(135deg, #10b981, #34d399)'
    ];
    return colors[index % colors.length];
  };

  const getProgressColor = (percent) => {
    if (percent >= 80) return 'linear-gradient(90deg, #10b981, #34d399)';
    if (percent >= 50) return 'linear-gradient(90deg, #f59e0b, #fbbf24)';
    return 'linear-gradient(90deg, #ef4444, #f87171)';
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.logo}>
            <div style={styles.logoIcon}>⚖️</div>
            <span style={styles.logoText}>Yönetişim & Uyum</span>
          </div>
          <span style={styles.moduleBadge}>GOV Modülü</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={styles.complianceBadges}>
            <span style={{ ...styles.badge, background: '#059669' }}>GRESB</span>
            <span style={{ ...styles.badge, background: '#0891b2' }}>TCFD</span>
            <span style={{ ...styles.badge, background: '#7c3aed' }}>ISO 37001</span>
          </div>
          <select
            style={styles.buildingSelector}
            value={selectedBuilding || ''}
            onChange={(e) => setSelectedBuilding(Number(e.target.value))}
          >
            {buildings.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
      </header>

      {/* Main Content */}
      <main style={styles.mainContent}>
        {/* Alert Banner */}
        <div style={styles.alertBanner}>
          <span style={styles.alertIcon}>⚠️</span>
          <div style={styles.alertContent}>
            <div style={styles.alertTitle}>Asansör Periyodik Kontrolü Yaklaşıyor</div>
            <div style={styles.alertDesc}>GOV-LC07: Asansör periyodik kontrol belgesi 15 gün içinde yenilenmelidir.</div>
          </div>
          <button style={styles.alertAction}>Görüntüle</button>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.25rem' }}>
            Yönetişim ve Uyum Yönetimi
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>
            12 kategori, {totalGovParams} parametre - Kurumsal yönetişim, risk yönetimi ve uyum takibi
          </p>
        </div>

        {/* Tabs */}
        <div style={styles.tabs}>
          {[
            { id: 'dashboard', icon: '📊', label: 'Dashboard' },
            { id: 'compliance', icon: '📋', label: 'Uyum Durumu' },
            { id: 'risk', icon: '🎯', label: 'Risk Haritası' },
            { id: 'docs', icon: '📄', label: 'Belgeler' },
            { id: 'params', icon: '📝', label: 'Tüm Parametreler' }
          ].map(tab => (
            <button
              key={tab.id}
              style={{
                ...styles.tab,
                ...(activeTab === tab.id ? styles.tabActive : {})
              }}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.icon}</span> {tab.label}
            </button>
          ))}
        </div>

        {/* Stats Grid */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={{ ...styles.statCardBar, background: 'linear-gradient(90deg, #10b981, #34d399)' }} />
            <div style={styles.statLabel}>Yönetişim Skoru</div>
            <div style={{ ...styles.statValue, color: '#10b981' }}>{govScoreValue}%</div>
            <div style={{ ...styles.statChange, color: '#10b981' }}>↑ +4% geçen çeyreğe göre</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statCardBar, background: 'linear-gradient(90deg, #3b82f6, #60a5fa)' }} />
            <div style={styles.statLabel}>Tamamlanan Parametre</div>
            <div style={{ ...styles.statValue, color: '#3b82f6' }}>{completedParams}/{totalGovParams}</div>
            <div style={{ ...styles.statChange, color: '#10b981' }}>↑ Tüm izinler güncel</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statCardBar, background: 'linear-gradient(90deg, #f59e0b, #fbbf24)' }} />
            <div style={styles.statLabel}>Aktif Dava</div>
            <div style={{ ...styles.statValue, color: '#e2e8f0' }}>0</div>
            <div style={{ ...styles.statChange, color: '#10b981' }}>✓ Risk yok</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statCardBar, background: 'linear-gradient(90deg, #ef4444, #f87171)' }} />
            <div style={styles.statLabel}>Yenilenecek Belge</div>
            <div style={{ ...styles.statValue, color: '#ef4444' }}>3</div>
            <div style={{ ...styles.statChange, color: '#ef4444' }}>30 gün içinde</div>
          </div>
        </div>

        {/* KPI Grid */}
        <div style={styles.kpiGrid}>
          {[
            { icon: '📜', value: '✓', label: 'Tapu Durumu', color: '#10b981' },
            { icon: '🏛️', value: '✓', label: 'İskan Belgesi', color: '#10b981' },
            { icon: '🔥', value: '✓', label: 'Yangın Raporu', color: '#10b981' },
            { icon: '⚡', value: '15 gün', label: 'Elektrik Kontrol', color: '#f59e0b' },
            { icon: '🔐', value: '✓', label: 'KVKK Uyumu', color: '#10b981' }
          ].map((kpi, i) => (
            <div key={i} style={styles.kpiCard}>
              <div style={styles.kpiIcon}>{kpi.icon}</div>
              <div style={{ ...styles.kpiValue, color: kpi.color }}>{kpi.value}</div>
              <div style={styles.kpiLabel}>{kpi.label}</div>
            </div>
          ))}
        </div>

        {activeTab === 'dashboard' && (
          <div style={styles.dashboardGrid}>
            {/* Left Column */}
            <div>
              {/* Category Overview */}
              <div style={styles.panel}>
                <div style={styles.panelHeader}>
                  <h3 style={styles.panelTitle}>
                    <span>📂</span> Kategori Performansı
                  </h3>
                </div>
                <div style={styles.panelBody}>
                  <div style={styles.categoryGrid}>
                    {govCategories.slice(0, 8).map((cat, index) => {
                      const completion = getCategoryCompletion(cat.params);
                      return (
                        <div
                          key={cat.name}
                          style={{
                            ...styles.categoryCard,
                            ...(activeCategory === cat.name ? styles.categoryCardActive : {})
                          }}
                          onClick={() => setActiveCategory(activeCategory === cat.name ? null : cat.name)}
                        >
                          <div style={{ ...styles.categoryIcon, background: getCategoryColor(index) }}>
                            {cat.icon}
                          </div>
                          <div style={styles.categoryName}>{cat.name.replace(/^\d+\.\s*/, '')}</div>
                          <div style={styles.categoryCount}>{cat.count} parametre</div>
                          <div style={styles.progressBar}>
                            <div style={{
                              ...styles.progressFill,
                              width: `${completion}%`,
                              background: getProgressColor(completion)
                            }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Property Status */}
              <div style={styles.panel}>
                <div style={styles.panelHeader}>
                  <h3 style={styles.panelTitle}>
                    <span>🏛️</span> Mülkiyet ve Tapu Durumu
                  </h3>
                </div>
                <div style={styles.panelBody}>
                  <div style={styles.propertyStatus}>
                    {[
                      { icon: '📜', name: 'Tapu Durumu', detail: 'Son kontrol: 15.01.2025', status: 'ok', label: 'Güncel', bg: 'rgba(16, 185, 129, 0.2)' },
                      { icon: '🏢', name: 'İskan Belgesi', detail: 'Tarih: 12.06.2018', status: 'ok', label: 'Mevcut', bg: 'rgba(16, 185, 129, 0.2)' },
                      { icon: '📋', name: 'Takyidat Durumu', detail: 'İpotek: Yok', status: 'ok', label: 'Temiz', bg: 'rgba(16, 185, 129, 0.2)' },
                      { icon: '💰', name: 'Vergi Durumu', detail: '2025 ödemesi tamamlandı', status: 'ok', label: 'Güncel', bg: 'rgba(16, 185, 129, 0.2)' }
                    ].map((item, i) => (
                      <div key={i} style={styles.propertyItem}>
                        <div style={{ ...styles.propertyIcon, background: item.bg }}>{item.icon}</div>
                        <div style={styles.propertyInfo}>
                          <div style={styles.propertyName}>{item.name}</div>
                          <div style={styles.propertyDetail}>{item.detail}</div>
                        </div>
                        <span style={{
                          ...styles.propertyBadge,
                          background: 'rgba(16, 185, 129, 0.2)',
                          color: '#34d399'
                        }}>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Risk Matrix */}
              <div style={styles.panel}>
                <div style={styles.panelHeader}>
                  <h3 style={styles.panelTitle}>
                    <span>🎯</span> Risk Değerlendirme Matrisi
                  </h3>
                </div>
                <div style={styles.panelBody}>
                  <div style={styles.riskMatrix}>
                    {riskData.map((risk, i) => (
                      <div key={i} style={styles.riskItem}>
                        <div style={{
                          ...styles.riskIcon,
                          background: risk.level === 'low' ? 'rgba(16, 185, 129, 0.2)' :
                                     risk.level === 'medium' ? 'rgba(245, 158, 11, 0.2)' :
                                     'rgba(239, 68, 68, 0.2)'
                        }}>{risk.icon}</div>
                        <div style={styles.riskName}>{risk.name}</div>
                        <span style={{
                          ...styles.riskLevel,
                          background: risk.level === 'low' ? 'rgba(16, 185, 129, 0.2)' :
                                     risk.level === 'medium' ? 'rgba(245, 158, 11, 0.2)' :
                                     'rgba(239, 68, 68, 0.2)',
                          color: risk.level === 'low' ? '#34d399' :
                                risk.level === 'medium' ? '#fbbf24' : '#f87171'
                        }}>
                          {risk.level === 'low' ? 'Düşük' : risk.level === 'medium' ? 'Orta' : 'Yüksek'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div>
              {/* Score Gauge */}
              <div style={styles.panel}>
                <div style={styles.panelHeader}>
                  <h3 style={styles.panelTitle}>
                    <span>🎯</span> Yönetişim Skoru
                  </h3>
                </div>
                <div style={styles.panelBody}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.5rem' }}>
                    <div style={{
                      ...styles.gaugeCircle,
                      background: `conic-gradient(#f59e0b 0% ${govScoreValue}%, rgba(245, 158, 11, 0.2) ${govScoreValue}% 100%)`
                    }}>
                      <div style={styles.gaugeInner}>
                        <div style={styles.gaugeValue}>{govScoreValue}</div>
                        <div style={styles.gaugeLabel}>/ 100</div>
                      </div>
                    </div>
                    <div style={{
                      marginTop: '1rem',
                      padding: '0.5rem 1.5rem',
                      background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.2), rgba(251, 191, 36, 0.15))',
                      border: '1px solid rgba(245, 158, 11, 0.3)',
                      borderRadius: '20px',
                      fontWeight: 600,
                      color: '#fbbf24'
                    }}>
                      Seviye: {govScoreValue >= 80 ? 'A' : govScoreValue >= 60 ? 'B+' : govScoreValue >= 40 ? 'B' : 'C'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Document Status */}
              <div style={styles.panel}>
                <div style={styles.panelHeader}>
                  <h3 style={styles.panelTitle}>
                    <span>📄</span> Belge Durumu
                  </h3>
                </div>
                <div style={styles.panelBody}>
                  <div style={styles.docList}>
                    {documentStatus.map((doc, i) => (
                      <div key={i} style={styles.docItem}>
                        <div style={styles.docIcon}>📜</div>
                        <div style={styles.docInfo}>
                          <div style={styles.docName}>{doc.name}</div>
                          <div style={styles.docMeta}>{doc.code}</div>
                        </div>
                        <span style={{
                          ...styles.docStatus,
                          background: doc.status === 'ok' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                          color: doc.status === 'ok' ? '#34d399' : '#fbbf24'
                        }}>
                          {doc.status === 'ok' ? 'Güncel' : doc.date}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Upcoming Tasks */}
              <div style={styles.panel}>
                <div style={styles.panelHeader}>
                  <h3 style={styles.panelTitle}>
                    <span>📅</span> Yaklaşan Görevler
                  </h3>
                </div>
                <div style={styles.panelBody}>
                  <div style={styles.timeline}>
                    {[
                      { date: '20 Şubat 2026', title: 'Asansör Periyodik Kontrol', desc: 'Yıllık bakım kontrolü', status: 'alert' },
                      { date: '22 Şubat 2026', title: 'Elektrik Tesisat Kontrolü', desc: '5 yıllık periyodik kontrol', status: 'alert' },
                      { date: '15 Mart 2026', title: 'Bağımsız Denetim', desc: 'Yıllık mali denetim', status: 'pending' },
                      { date: '1 Nisan 2026', title: 'GRESB Başvurusu', desc: '2026 değerlendirmesi', status: 'pending' }
                    ].map((item, i) => (
                      <div key={i} style={styles.timelineItem}>
                        <div style={{
                          ...styles.timelineDot,
                          background: item.status === 'alert' ? '#ef4444' :
                                     item.status === 'complete' ? '#10b981' : '#64748b'
                        }} />
                        <div style={styles.timelineDate}>{item.date}</div>
                        <div style={styles.timelineTitle}>{item.title}</div>
                        <div style={styles.timelineDesc}>{item.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Compliance Tab */}
        {activeTab === 'compliance' && (
          <div style={styles.panel}>
            <div style={styles.panelHeader}>
              <h3 style={styles.panelTitle}>
                <span>✅</span> Uyum Takip Paneli
              </h3>
            </div>
            <div style={styles.panelBody}>
              <div style={styles.complianceGrid}>
                {[
                  { title: 'Yapı Ruhsatı', status: 'valid', detail: 'Ruhsat No: 2018/4521', date: '📅 Süresiz' },
                  { title: 'İşyeri Açma Ruhsatı', status: 'valid', detail: 'No: 2019/1234', date: '📅 31.12.2026' },
                  { title: 'Çevre İzni', status: 'valid', detail: 'ÇED Muafiyet', date: '📅 Süresiz' },
                  { title: 'Yangın Güvenlik', status: 'valid', detail: 'İtfaiye Onaylı', date: '📅 15.08.2026' },
                  { title: 'Asansör Periyodik', status: 'expiring', detail: 'Yıllık kontrol', date: '⚠️ 20.02.2026' },
                  { title: 'Elektrik Periyodik', status: 'expiring', detail: '5 yıllık kontrol', date: '⚠️ 22.02.2026' }
                ].map((item, i) => (
                  <div key={i} style={styles.complianceCard}>
                    <div style={styles.complianceHeader}>
                      <span style={styles.complianceTitle}>{item.title}</span>
                      <span style={{
                        ...styles.complianceStatus,
                        background: item.status === 'valid' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                        color: item.status === 'valid' ? '#34d399' : '#fbbf24'
                      }}>
                        {item.status === 'valid' ? 'Geçerli' : 'Yakında'}
                      </span>
                    </div>
                    <div style={styles.complianceDetail}>{item.detail}</div>
                    <div style={styles.complianceDate}>{item.date}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Ownership Structure */}
        {activeTab === 'dashboard' && (
          <div style={styles.panel}>
            <div style={styles.panelHeader}>
              <h3 style={styles.panelTitle}>
                <span>🏢</span> Sahiplik Yapısı
              </h3>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>UBO Şeffaflığı: ✓ Tam</span>
            </div>
            <div style={styles.panelBody}>
              <div style={styles.ownershipTree}>
                <div style={styles.ownershipNode}>
                  <div style={styles.ownershipIcon}>🏢</div>
                  <span style={styles.ownershipName}>ABC Gayrimenkul Yatırım A.Ş.</span>
                  <span style={styles.ownershipPct}>100%</span>
                </div>
                <div style={{ ...styles.ownershipNode, marginLeft: '2rem' }}>
                  <div style={styles.ownershipIcon}>🏛️</div>
                  <span style={styles.ownershipName}>XYZ Holding A.Ş.</span>
                  <span style={styles.ownershipPct}>60%</span>
                </div>
                <div style={{ ...styles.ownershipNode, marginLeft: '2rem' }}>
                  <div style={styles.ownershipIcon}>👤</div>
                  <span style={styles.ownershipName}>Kurumsal Yatırımcılar</span>
                  <span style={styles.ownershipPct}>40%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* All Parameters Tab */}
        {activeTab === 'params' && (
          <div style={styles.panel}>
            <div style={styles.panelHeader}>
              <h3 style={styles.panelTitle}>
                <span>📋</span> Yönetişim Parametreleri
              </h3>
            </div>
            <div style={styles.panelBody}>
              {govCategories.map((cat, catIndex) => (
                <div key={cat.name} style={{ marginBottom: '2rem' }}>
                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: '#fbbf24',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <span style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '6px',
                      background: getCategoryColor(catIndex),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.9rem'
                    }}>{cat.icon}</span>
                    {cat.name}
                  </h4>
                  <div style={styles.paramList}>
                    {cat.params.map(param => {
                      const status = getParamStatus(param.code);
                      return (
                        <div key={param.code} style={styles.paramItem}>
                          <span style={styles.paramCode}>{param.code}</span>
                          <div style={styles.paramInfo}>
                            <div style={styles.paramName}>{param.name}</div>
                            <div style={styles.paramDesc}>{param.description}</div>
                          </div>
                          <span style={{
                            ...styles.paramPriority,
                            background: param.priority === 'Yüksek' ? 'rgba(239, 68, 68, 0.2)' :
                                       param.priority === 'Orta' ? 'rgba(245, 158, 11, 0.2)' :
                                       'rgba(34, 197, 94, 0.2)',
                            color: param.priority === 'Yüksek' ? '#f87171' :
                                   param.priority === 'Orta' ? '#fbbf24' : '#4ade80'
                          }}>{param.priority}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{
                              width: '10px',
                              height: '10px',
                              borderRadius: '50%',
                              background: status.status === 'complete' ? '#10b981' : '#64748b'
                            }} />
                            <span style={{
                              fontSize: '0.75rem',
                              color: status.status === 'complete' ? '#10b981' : '#64748b'
                            }}>
                              {status.value || 'Bekliyor'}
                            </span>
                          </div>
                          <span style={{
                            ...styles.paramScore,
                            color: status.status === 'complete' ? '#10b981' : '#64748b'
                          }}>
                            {status.status === 'complete' ? `${status.score}/${status.maxScore}` : `-/${param.maxScore}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default GovernanceView;
