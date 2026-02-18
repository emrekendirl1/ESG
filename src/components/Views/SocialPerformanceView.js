import React, { useState, useMemo } from 'react';
import { esgParameters } from '../../constants/esgData';
import { calculateScores } from '../../utils/scoreCalculations';

/**
 * Sosyal Performans Yönetimi Görünümü
 * SOC parametrelerinin detaylı analizi ve takibi
 */
const SocialPerformanceView = ({ buildings }) => {
  const [selectedBuilding, setSelectedBuilding] = useState(buildings[0]?.id || null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeCategory, setActiveCategory] = useState(null);

  // SOC kategorileri
  const socCategories = useMemo(() => {
    const sosyal = esgParameters['SOSYAL'];
    if (!sosyal || !sosyal.categories) return [];

    return Object.entries(sosyal.categories).map(([name, params]) => ({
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
    if (name.includes('Sağlık')) return '🏥';
    if (name.includes('Erişilebilirlik')) return '♿';
    if (name.includes('Konfor')) return '🌡️';
    if (name.includes('Çalışan') || name.includes('İş Gücü')) return '👷';
    if (name.includes('Toplum')) return '🏘️';
    if (name.includes('Kiracı')) return '🤝';
    if (name.includes('Güvenlik')) return '🔐';
    if (name.includes('Acil')) return '🚨';
    if (name.includes('Altyapı')) return '🏗️';
    if (name.includes('Konut')) return '🏡';
    if (name.includes('Refah') || name.includes('Sağlık')) return '💪';
    if (name.includes('Dijital')) return '📱';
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

    const param = socCategories.flatMap(c => c.params).find(p => p.code === code);
    const option = param?.options?.find(o => o.value === value);
    return {
      status: 'complete',
      value,
      score: option?.score || 0,
      maxScore: param?.maxScore || 0
    };
  };

  // Örnek hava kalitesi verileri
  const airQualityData = {
    co2: { value: 687, unit: 'ppm', status: 'good', percent: 45 },
    pm25: { value: 12, unit: 'µg/m³', status: 'good', percent: 25 },
    humidity: { value: 48, unit: '%', status: 'good', percent: 48 },
    voc: { value: 180, unit: 'ppb', status: 'moderate', percent: 55 }
  };

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      color: '#e2e8f0',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    header: {
      background: 'linear-gradient(90deg, rgba(139, 92, 246, 0.15), rgba(139, 92, 246, 0.05))',
      borderBottom: '1px solid rgba(139, 92, 246, 0.3)',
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
      background: 'linear-gradient(135deg, #8b5cf6, #a855f7)',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1.5rem',
      boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)'
    },
    logoText: {
      fontSize: '1.25rem',
      fontWeight: 700,
      background: 'linear-gradient(135deg, #8b5cf6, #a855f7)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent'
    },
    moduleBadge: {
      background: 'rgba(139, 92, 246, 0.2)',
      border: '1px solid rgba(139, 92, 246, 0.4)',
      padding: '0.35rem 0.75rem',
      borderRadius: '20px',
      fontSize: '0.75rem',
      color: '#a78bfa',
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
      border: '1px solid rgba(139, 92, 246, 0.3)',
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
    pageTitle: {
      marginBottom: '1.5rem'
    },
    tabs: {
      display: 'flex',
      gap: '0.5rem',
      marginBottom: '1.5rem',
      borderBottom: '1px solid rgba(139, 92, 246, 0.2)',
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
      background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(168, 85, 247, 0.15))',
      color: '#a78bfa',
      border: '1px solid rgba(139, 92, 246, 0.3)',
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
      border: '1px solid rgba(139, 92, 246, 0.2)',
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
    panel: {
      background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9), rgba(15, 23, 42, 0.9))',
      border: '1px solid rgba(139, 92, 246, 0.2)',
      borderRadius: '12px',
      marginBottom: '1.5rem',
      overflow: 'hidden'
    },
    panelHeader: {
      padding: '1rem 1.25rem',
      borderBottom: '1px solid rgba(139, 92, 246, 0.15)',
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
    categoryGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '1rem'
    },
    categoryCard: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(139, 92, 246, 0.15)',
      borderRadius: '10px',
      padding: '1.25rem',
      cursor: 'pointer',
      transition: 'all 0.3s'
    },
    categoryCardActive: {
      borderColor: '#8b5cf6',
      background: 'rgba(139, 92, 246, 0.1)'
    },
    categoryIcon: {
      width: '48px',
      height: '48px',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1.5rem',
      marginBottom: '1rem'
    },
    categoryName: {
      fontWeight: 600,
      marginBottom: '0.25rem',
      fontSize: '0.9rem'
    },
    categoryCount: {
      fontSize: '0.75rem',
      color: '#64748b',
      marginBottom: '0.75rem'
    },
    progressBar: {
      height: '6px',
      background: 'rgba(139, 92, 246, 0.2)',
      borderRadius: '3px',
      overflow: 'hidden'
    },
    progressFill: {
      height: '100%',
      borderRadius: '3px',
      transition: 'width 0.3s'
    },
    quickStats: {
      display: 'grid',
      gridTemplateColumns: 'repeat(6, 1fr)',
      gap: '0.75rem',
      marginBottom: '1.5rem'
    },
    quickStat: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(139, 92, 246, 0.15)',
      borderRadius: '8px',
      padding: '0.75rem',
      textAlign: 'center'
    },
    quickStatIcon: {
      fontSize: '1.25rem',
      marginBottom: '0.25rem'
    },
    quickStatValue: {
      fontSize: '1.1rem',
      fontWeight: 700
    },
    quickStatLabel: {
      fontSize: '0.65rem',
      color: '#64748b'
    },
    safetyDashboard: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '1rem'
    },
    safetyCard: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(139, 92, 246, 0.15)',
      borderRadius: '10px',
      padding: '1.25rem',
      textAlign: 'center'
    },
    safetyIcon: {
      width: '56px',
      height: '56px',
      margin: '0 auto 0.75rem',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1.5rem'
    },
    safetyTitle: {
      fontWeight: 600,
      fontSize: '0.85rem',
      marginBottom: '0.25rem'
    },
    safetyStatus: {
      fontSize: '0.75rem',
      padding: '0.2rem 0.6rem',
      borderRadius: '12px',
      display: 'inline-block'
    },
    airQualityPanel: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '1rem'
    },
    aqMetric: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(139, 92, 246, 0.15)',
      borderRadius: '10px',
      padding: '1rem'
    },
    aqHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '0.75rem'
    },
    aqName: {
      fontSize: '0.8rem',
      color: '#94a3b8'
    },
    aqUnit: {
      fontSize: '0.7rem',
      color: '#64748b'
    },
    aqValue: {
      fontSize: '1.75rem',
      fontWeight: 700,
      marginBottom: '0.5rem'
    },
    aqBar: {
      height: '6px',
      background: 'rgba(139, 92, 246, 0.2)',
      borderRadius: '3px',
      overflow: 'hidden'
    },
    paramList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.75rem'
    },
    paramItem: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(139, 92, 246, 0.15)',
      borderRadius: '8px',
      padding: '1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      transition: 'all 0.2s'
    },
    paramCode: {
      fontFamily: 'Consolas, monospace',
      fontSize: '0.75rem',
      background: 'rgba(139, 92, 246, 0.2)',
      padding: '0.25rem 0.5rem',
      borderRadius: '4px',
      color: '#a78bfa',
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
      color: '#8b5cf6'
    },
    gaugeLabel: {
      fontSize: '0.75rem',
      color: '#64748b'
    },
    dashboardGrid: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr',
      gap: '1.5rem'
    },
    comfortGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(5, 1fr)',
      gap: '1rem'
    },
    comfortItem: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(139, 92, 246, 0.15)',
      borderRadius: '10px',
      padding: '1.25rem',
      textAlign: 'center'
    },
    comfortIcon: {
      fontSize: '2rem',
      marginBottom: '0.5rem'
    },
    comfortLabel: {
      fontSize: '0.75rem',
      color: '#94a3b8',
      marginBottom: '0.25rem'
    },
    comfortValue: {
      fontSize: '1.25rem',
      fontWeight: 700
    },
    tenantMetrics: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '1rem'
    },
    tenantMetric: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(139, 92, 246, 0.15)',
      borderRadius: '10px',
      padding: '1.25rem'
    },
    accessItem: {
      background: 'rgba(15, 23, 42, 0.6)',
      border: '1px solid rgba(139, 92, 246, 0.15)',
      borderRadius: '10px',
      padding: '1rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      marginBottom: '0.5rem'
    },
    accessCheck: {
      width: '32px',
      height: '32px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '1rem'
    }
  };

  // Sosyal skor yüzdesi
  const socialScore = scores?.percentages?.['SOSYAL'] || 0;
  const socialScoreValue = Math.round(socialScore);

  // Tamamlanan parametre sayısı
  const totalSocParams = socCategories.reduce((sum, c) => sum + c.count, 0);
  const completedParams = socCategories.reduce((sum, cat) => {
    return sum + cat.params.filter(p => building?.scores?.[p.code]).length;
  }, 0);

  const getCategoryColor = (index) => {
    const colors = [
      'linear-gradient(135deg, #ef4444, #f87171)',
      'linear-gradient(135deg, #3b82f6, #60a5fa)',
      'linear-gradient(135deg, #10b981, #34d399)',
      'linear-gradient(135deg, #f59e0b, #fbbf24)',
      'linear-gradient(135deg, #8b5cf6, #a855f7)',
      'linear-gradient(135deg, #ec4899, #f472b6)',
      'linear-gradient(135deg, #6366f1, #818cf8)',
      'linear-gradient(135deg, #f97316, #fb923c)',
      'linear-gradient(135deg, #14b8a6, #2dd4bf)',
      'linear-gradient(135deg, #a855f7, #c084fc)',
      'linear-gradient(135deg, #22c55e, #4ade80)',
      'linear-gradient(135deg, #0ea5e9, #38bdf8)'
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
            <div style={styles.logoIcon}>👥</div>
            <span style={styles.logoText}>Sosyal Performans</span>
          </div>
          <span style={styles.moduleBadge}>SOC Modülü</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={styles.complianceBadges}>
            <span style={{ ...styles.badge, background: '#059669' }}>GRI 403</span>
            <span style={{ ...styles.badge, background: '#0891b2' }}>SASB</span>
            <span style={{ ...styles.badge, background: '#7c3aed' }}>ISO 45001</span>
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
        <div style={styles.pageTitle}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.25rem' }}>
            Sosyal Performans Yönetimi
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>
            12 kategori, {totalSocParams} parametre - İş sağlığı, güvenlik ve sosyal etki değerlendirmesi
          </p>
        </div>

        {/* Tabs */}
        <div style={styles.tabs}>
          {[
            { id: 'dashboard', icon: '📊', label: 'Dashboard' },
            { id: 'health', icon: '🏥', label: 'Sağlık & Güvenlik' },
            { id: 'comfort', icon: '🌡️', label: 'Konfor & Erişim' },
            { id: 'stakeholder', icon: '🤝', label: 'Paydaş İlişkileri' },
            { id: 'params', icon: '📋', label: 'Tüm Parametreler' }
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
            <div style={styles.statLabel}>Genel Sosyal Skor</div>
            <div style={{ ...styles.statValue, color: '#10b981' }}>{socialScoreValue}%</div>
            <div style={{ ...styles.statChange, color: '#10b981' }}>↑ +5% geçen aya göre</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statCardBar, background: 'linear-gradient(90deg, #3b82f6, #60a5fa)' }} />
            <div style={styles.statLabel}>Tamamlanan Parametre</div>
            <div style={{ ...styles.statValue, color: '#3b82f6' }}>{completedParams}/{totalSocParams}</div>
            <div style={{ ...styles.statChange, color: '#10b981' }}>↑ +8 bu ay</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statCardBar, background: 'linear-gradient(90deg, #f59e0b, #fbbf24)' }} />
            <div style={styles.statLabel}>Kiracı Memnuniyeti</div>
            <div style={{ ...styles.statValue, color: '#f59e0b' }}>85%</div>
            <div style={{ ...styles.statChange, color: '#10b981' }}>↑ +3%</div>
          </div>
          <div style={styles.statCard}>
            <div style={{ ...styles.statCardBar, background: 'linear-gradient(90deg, #8b5cf6, #a855f7)' }} />
            <div style={styles.statLabel}>İş Kazası (YTD)</div>
            <div style={{ ...styles.statValue, color: '#e2e8f0' }}>0</div>
            <div style={{ ...styles.statChange, color: '#10b981' }}>✓ Sıfır kaza hedefi</div>
          </div>
        </div>

        {/* Quick Stats */}
        <div style={styles.quickStats}>
          {[
            { icon: '🔥', value: '✓', label: 'Yangın Güvenlik', color: '#10b981' },
            { icon: '💨', value: 'İyi', label: 'Hava Kalitesi', color: '#10b981' },
            { icon: '♿', value: '100%', label: 'Erişilebilirlik', color: '#10b981' },
            { icon: '🌡️', value: '22°C', label: 'İç Sıcaklık', color: '#3b82f6' },
            { icon: '🔊', value: '38 dB', label: 'Gürültü', color: '#10b981' },
            { icon: '☀️', value: '65%', label: 'Doğal Işık', color: '#f59e0b' }
          ].map((stat, i) => (
            <div key={i} style={styles.quickStat}>
              <div style={styles.quickStatIcon}>{stat.icon}</div>
              <div style={{ ...styles.quickStatValue, color: stat.color }}>{stat.value}</div>
              <div style={styles.quickStatLabel}>{stat.label}</div>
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
                    {socCategories.slice(0, 6).map((cat, index) => {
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

              {/* Health & Safety Panel */}
              <div style={styles.panel}>
                <div style={styles.panelHeader}>
                  <h3 style={styles.panelTitle}>
                    <span>🏥</span> Sağlık ve Güvenlik Durumu
                  </h3>
                </div>
                <div style={styles.panelBody}>
                  <div style={styles.safetyDashboard}>
                    {[
                      { icon: '🔥', title: 'Yangın Güvenliği', status: 'ok', label: '✓ Uygun', bg: 'rgba(239, 68, 68, 0.2)' },
                      { icon: '💨', title: 'İç Hava Kalitesi', status: 'ok', label: '✓ Sürekli İzleme', bg: 'rgba(59, 130, 246, 0.2)' },
                      { icon: '💧', title: 'Su Kalitesi', status: 'ok', label: '✓ Test Geçerli', bg: 'rgba(6, 182, 212, 0.2)' },
                      { icon: '⚡', title: 'Elektrik Tesisatı', status: 'ok', label: '✓ Kontrol Güncel', bg: 'rgba(245, 158, 11, 0.2)' }
                    ].map((item, i) => (
                      <div key={i} style={styles.safetyCard}>
                        <div style={{ ...styles.safetyIcon, background: item.bg }}>{item.icon}</div>
                        <div style={styles.safetyTitle}>{item.title}</div>
                        <span style={{
                          ...styles.safetyStatus,
                          background: 'rgba(16, 185, 129, 0.2)',
                          color: '#34d399'
                        }}>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Air Quality Panel */}
              <div style={styles.panel}>
                <div style={styles.panelHeader}>
                  <h3 style={styles.panelTitle}>
                    <span>💨</span> İç Ortam Hava Kalitesi İzleme
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Son güncelleme: 2 dk önce</span>
                </div>
                <div style={styles.panelBody}>
                  <div style={styles.airQualityPanel}>
                    {[
                      { name: 'CO₂ Seviyesi', ...airQualityData.co2 },
                      { name: 'PM2.5', ...airQualityData.pm25 },
                      { name: 'Nem', ...airQualityData.humidity },
                      { name: 'VOC', ...airQualityData.voc }
                    ].map((metric, i) => (
                      <div key={i} style={styles.aqMetric}>
                        <div style={styles.aqHeader}>
                          <span style={styles.aqName}>{metric.name}</span>
                          <span style={styles.aqUnit}>{metric.unit}</span>
                        </div>
                        <div style={{
                          ...styles.aqValue,
                          color: metric.status === 'good' ? '#10b981' : '#f59e0b'
                        }}>{metric.value}</div>
                        <div style={styles.aqBar}>
                          <div style={{
                            width: `${metric.percent}%`,
                            height: '100%',
                            borderRadius: '3px',
                            background: metric.status === 'good' ? '#10b981' : '#f59e0b'
                          }} />
                        </div>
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
                    <span>🎯</span> Sosyal Performans Skoru
                  </h3>
                </div>
                <div style={styles.panelBody}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1.5rem' }}>
                    <div style={{
                      ...styles.gaugeCircle,
                      background: `conic-gradient(#8b5cf6 0% ${socialScoreValue}%, rgba(139, 92, 246, 0.2) ${socialScoreValue}% 100%)`
                    }}>
                      <div style={styles.gaugeInner}>
                        <div style={styles.gaugeValue}>{socialScoreValue}</div>
                        <div style={styles.gaugeLabel}>/ 100</div>
                      </div>
                    </div>
                    <div style={{
                      marginTop: '1rem',
                      padding: '0.5rem 1.5rem',
                      background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(168, 85, 247, 0.15))',
                      border: '1px solid rgba(139, 92, 246, 0.3)',
                      borderRadius: '20px',
                      fontWeight: 600,
                      color: '#a78bfa'
                    }}>
                      Seviye: {socialScoreValue >= 80 ? 'A' : socialScoreValue >= 60 ? 'B' : socialScoreValue >= 40 ? 'C' : 'D'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Accessibility Checklist */}
              <div style={styles.panel}>
                <div style={styles.panelHeader}>
                  <h3 style={styles.panelTitle}>
                    <span>♿</span> Erişilebilirlik Durumu
                  </h3>
                </div>
                <div style={styles.panelBody}>
                  {[
                    'Engelli Rampası',
                    'Engelli Asansörü',
                    'Engelli WC',
                    'Görme Engelli Yönlendirme',
                    'Engelli Otopark'
                  ].map((item, i) => (
                    <div key={i} style={styles.accessItem}>
                      <div style={{
                        ...styles.accessCheck,
                        background: 'rgba(16, 185, 129, 0.2)',
                        color: '#34d399'
                      }}>✓</div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Upcoming Inspections */}
              <div style={styles.panel}>
                <div style={styles.panelHeader}>
                  <h3 style={styles.panelTitle}>
                    <span>📅</span> Yaklaşan Kontroller
                  </h3>
                </div>
                <div style={styles.panelBody}>
                  {[
                    { title: 'Yangın Tatbikatı', code: 'SOC-EM03', days: 3, color: '#f87171', bg: 'rgba(239, 68, 68, 0.1)' },
                    { title: 'Su Kalitesi Testi', code: 'SOC-HS08', days: 12, color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.1)' },
                    { title: 'İSG Eğitimi', code: 'SOC-EM02', days: 28, color: '#60a5fa', bg: 'rgba(59, 130, 246, 0.1)' }
                  ].map((item, i) => (
                    <div key={i} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.5rem',
                      background: item.bg,
                      borderRadius: '6px',
                      marginBottom: '0.75rem'
                    }}>
                      <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>{item.title}</div>
                        <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{item.code}</div>
                      </div>
                      <span style={{ color: item.color, fontSize: '0.75rem' }}>{item.days} gün</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Comfort Indicators */}
        {activeTab === 'comfort' && (
          <>
            <div style={styles.panel}>
              <div style={styles.panelHeader}>
                <h3 style={styles.panelTitle}>
                  <span>🌡️</span> Kullanıcı Konforu Göstergeleri
                </h3>
              </div>
              <div style={styles.panelBody}>
                <div style={styles.comfortGrid}>
                  {[
                    { icon: '☀️', label: 'Doğal Aydınlatma', value: '%65', color: '#f59e0b' },
                    { icon: '💡', label: 'Aydınlık Seviyesi', value: '520 lux', color: '#10b981' },
                    { icon: '🌡️', label: 'Termal Konfor', value: 'Akıllı', color: '#10b981' },
                    { icon: '🔊', label: 'Akustik', value: '38 dB', color: '#10b981' },
                    { icon: '👤', label: 'Alan (m²/kişi)', value: '12.5', color: '#3b82f6' }
                  ].map((item, i) => (
                    <div key={i} style={styles.comfortItem}>
                      <div style={styles.comfortIcon}>{item.icon}</div>
                      <div style={styles.comfortLabel}>{item.label}</div>
                      <div style={{ ...styles.comfortValue, color: item.color }}>{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Tenant Relations */}
            <div style={styles.panel}>
              <div style={styles.panelHeader}>
                <h3 style={styles.panelTitle}>
                  <span>🤝</span> Kiracı İlişkileri Metrikleri
                </h3>
              </div>
              <div style={styles.panelBody}>
                <div style={styles.tenantMetrics}>
                  {[
                    { title: 'Memnuniyet Skoru', value: '85%', trend: '↑ +3%', color: '#10b981', percent: 85 },
                    { title: 'Devir Oranı', value: '8%', trend: '↓ -2%', color: '#10b981', percent: 8 },
                    { title: 'Şikayet Çözüm', value: '<24 saat', trend: '↓', color: '#10b981', percent: 95 }
                  ].map((item, i) => (
                    <div key={i} style={styles.tenantMetric}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                        <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{item.title}</span>
                        <span style={{ fontSize: '0.75rem', color: '#10b981' }}>{item.trend}</span>
                      </div>
                      <div style={{ fontSize: '2rem', fontWeight: 700, color: item.color, marginBottom: '0.5rem' }}>
                        {item.value}
                      </div>
                      <div style={{
                        height: '8px',
                        background: 'rgba(139, 92, 246, 0.2)',
                        borderRadius: '4px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${item.percent}%`,
                          height: '100%',
                          borderRadius: '4px',
                          background: 'linear-gradient(90deg, #8b5cf6, #a855f7)'
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* All Parameters Tab */}
        {activeTab === 'params' && (
          <div style={styles.panel}>
            <div style={styles.panelHeader}>
              <h3 style={styles.panelTitle}>
                <span>📋</span> Sosyal Parametreler
              </h3>
            </div>
            <div style={styles.panelBody}>
              {socCategories.map((cat, catIndex) => (
                <div key={cat.name} style={{ marginBottom: '2rem' }}>
                  <h4 style={{
                    fontSize: '1rem',
                    fontWeight: 600,
                    color: '#a78bfa',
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

export default SocialPerformanceView;
