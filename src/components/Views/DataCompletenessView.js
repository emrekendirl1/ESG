import React, { useState } from 'react';
import { calculateScores } from '../../utils/scoreCalculations';
import { esgParameters } from '../../constants/esgData';

/**
 * Veri Tamlığı Analizi görünümü
 */
const DataCompletenessView = ({ buildings }) => {
  const [selectedMetric, setSelectedMetric] = useState('ALL');
  const [minCompleteness, setMinCompleteness] = useState(0);
  const [maxCompleteness, setMaxCompleteness] = useState(100);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('completeness-desc');
  const [activeTab, setActiveTab] = useState('completeness');

  // Metrik seçenekleri
  const metricOptions = [
    { value: 'ALL', label: 'Tüm ESG Parametreleri' },
    { value: 'ÇEVRESEL', label: 'Çevresel Parametreler' },
    { value: 'SOSYAL', label: 'Sosyal Parametreler' },
    { value: 'YÖNETİŞİM', label: 'Yönetişim Parametreleri' }
  ];

  // Tüm parametrelerin sayısını hesapla
  const getTotalParamCount = (section) => {
    if (section === 'ALL') {
      return Object.values(esgParameters).reduce((total, sectionData) => {
        return total + Object.values(sectionData.categories).flat().length;
      }, 0);
    }
    return Object.values(esgParameters[section].categories).flat().length;
  };

  // Binanın doldurulmuş parametre sayısını hesapla
  const getFilledParamCount = (building, section) => {
    if (!building.scores) return 0;

    if (section === 'ALL') {
      return Object.keys(building.scores).length;
    }

    // Belirli bir section için
    const sectionParams = Object.values(esgParameters[section].categories).flat();
    return sectionParams.filter(param => building.scores[param.code] !== undefined).length;
  };

  // Tamamlanma yüzdesini hesapla
  const calculateCompleteness = (building, section) => {
    const totalParams = getTotalParamCount(section);
    const filledParams = getFilledParamCount(building, section);
    return totalParams > 0 ? Math.round((filledParams / totalParams) * 100) : 0;
  };

  // Tüm binaların ortalama tamamlanma oranı
  const avgCompleteness = buildings.length > 0
    ? Math.round(buildings.reduce((sum, b) => sum + calculateCompleteness(b, selectedMetric), 0) / buildings.length)
    : 0;

  // Kategori bazında ortalama tamamlanma
  const categoryCompleteness = {
    'ÇEVRESEL': buildings.length > 0
      ? Math.round(buildings.reduce((sum, b) => sum + calculateCompleteness(b, 'ÇEVRESEL'), 0) / buildings.length)
      : 0,
    'SOSYAL': buildings.length > 0
      ? Math.round(buildings.reduce((sum, b) => sum + calculateCompleteness(b, 'SOSYAL'), 0) / buildings.length)
      : 0,
    'YÖNETİŞİM': buildings.length > 0
      ? Math.round(buildings.reduce((sum, b) => sum + calculateCompleteness(b, 'YÖNETİŞİM'), 0) / buildings.length)
      : 0
  };

  // Filtrelenmiş binalar
  const filteredBuildings = buildings
    .map(b => ({
      ...b,
      completeness: calculateCompleteness(b, selectedMetric)
    }))
    .filter(b => {
      const matchesCompleteness = b.completeness >= minCompleteness && b.completeness <= maxCompleteness;
      const matchesSearch = b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           b.location.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCompleteness && matchesSearch;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'completeness-desc': return b.completeness - a.completeness;
        case 'completeness-asc': return a.completeness - b.completeness;
        case 'name': return a.name.localeCompare(b.name);
        case 'score': return calculateScores(b).percentages.total - calculateScores(a).percentages.total;
        default: return 0;
      }
    });

  // Donut chart component
  const DonutMetric = ({ label, percentage, color, subtitle }) => {
    const radius = 70;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    return (
      <div style={{
        padding: '24px',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.03)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '16px'
      }}>
        <div style={{ position: 'relative', width: '160px', height: '160px' }}>
          <svg width="160" height="160" style={{ transform: 'rotate(-90deg)' }}>
            {/* Background circle */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="20"
            />
            {/* Progress circle */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth="20"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.5s ease' }}
            />
          </svg>
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center'
          }}>
            <div style={{
              fontSize: '36px',
              fontWeight: '700',
              color: color
            }}>
              {percentage}%
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#e2e8f0', marginBottom: '4px' }}>
            {label}
          </div>
          {subtitle && (
            <div style={{ fontSize: '12px', color: '#94a3b8' }}>
              {subtitle}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex'
    }}>
      {/* Left Filter Sidebar */}
      <div style={{
        width: '300px',
        padding: '24px',
        borderRight: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(0,0,0,0.2)'
      }}>
        <h3 style={{
          margin: '0 0 24px 0',
          fontSize: '16px',
          color: '#e2e8f0',
          fontWeight: '600'
        }}>
          📊 Filtreler
        </h3>

        {/* Metric Selector */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block',
            fontSize: '13px',
            color: '#94a3b8',
            marginBottom: '8px',
            fontWeight: '500'
          }}>
            Performans Metriği
          </label>
          <select
            value={selectedMetric}
            onChange={(e) => setSelectedMetric(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.05)',
              color: '#e2e8f0',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            {metricOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Completeness Range */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block',
            fontSize: '13px',
            color: '#94a3b8',
            marginBottom: '8px',
            fontWeight: '500'
          }}>
            Tamamlanma Oranı: {minCompleteness}% - {maxCompleteness}%
          </label>
          <div style={{ padding: '0 4px' }}>
            <input
              type="range"
              min="0"
              max="100"
              value={minCompleteness}
              onChange={(e) => setMinCompleteness(Math.min(Number(e.target.value), maxCompleteness))}
              style={{ width: '100%', marginBottom: '8px' }}
            />
            <input
              type="range"
              min="0"
              max="100"
              value={maxCompleteness}
              onChange={(e) => setMaxCompleteness(Math.max(Number(e.target.value), minCompleteness))}
              style={{ width: '100%' }}
            />
          </div>
        </div>

        {/* Stats Summary */}
        <div style={{
          padding: '16px',
          borderRadius: '12px',
          background: 'rgba(16,185,129,0.1)',
          border: '1px solid rgba(16,185,129,0.3)'
        }}>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
            Ortalama Tamamlanma
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#10b981' }}>
            {avgCompleteness}%
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
            {buildings.length} bina
          </div>
        </div>

        {/* Category Breakdown */}
        <div style={{ marginTop: '20px' }}>
          <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '12px', fontWeight: '500' }}>
            Kategori Bazında Analiz
          </div>
          {Object.entries(categoryCompleteness).map(([category, pct]) => {
            const color = esgParameters[category].color;
            return (
              <div key={category} style={{ marginBottom: '12px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '6px',
                  fontSize: '12px'
                }}>
                  <span style={{ color: '#e2e8f0' }}>{category}</span>
                  <span style={{ color: color, fontWeight: '600' }}>{pct}%</span>
                </div>
                <div style={{
                  height: '6px',
                  background: 'rgba(255,255,255,0.05)',
                  borderRadius: '3px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%',
                    width: `${pct}%`,
                    background: color,
                    transition: 'width 0.5s ease'
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, padding: '24px' }}>
        {/* Header */}
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{
            fontSize: '28px',
            fontWeight: '700',
            color: '#e2e8f0',
            margin: '0 0 8px 0',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            📋 Veri Tamlığı Analizi
          </h1>
          <p style={{
            fontSize: '14px',
            color: '#94a3b8',
            margin: 0
          }}>
            ESG parametre tamamlanma durumu ve veri kalitesi analizi
          </p>
        </div>

        {/* Tab Navigation */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '24px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          paddingBottom: '0'
        }}>
          {['completeness', 'categories', 'issues'].map(tab => {
            const isActive = activeTab === tab;
            const labels = {
              completeness: 'Veri Tamlığı',
              categories: 'Kategori Analizi',
              issues: 'Eksik Veriler'
            };
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '12px 20px',
                  border: 'none',
                  background: 'transparent',
                  color: isActive ? '#10b981' : '#94a3b8',
                  borderBottom: isActive ? '2px solid #10b981' : '2px solid transparent',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: isActive ? '600' : '500',
                  transition: 'all 0.2s'
                }}
              >
                {labels[tab]}
              </button>
            );
          })}
        </div>

        {/* Completeness Metrics */}
        {activeTab === 'completeness' && (
          <>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '20px',
              marginBottom: '32px'
            }}>
              <DonutMetric
                label="Çevresel Parametreler"
                percentage={categoryCompleteness.ÇEVRESEL}
                color="#10b981"
                subtitle={`${Object.values(esgParameters.ÇEVRESEL.categories).flat().length} parametre`}
              />
              <DonutMetric
                label="Sosyal Parametreler"
                percentage={categoryCompleteness.SOSYAL}
                color="#8b5cf6"
                subtitle={`${Object.values(esgParameters.SOSYAL.categories).flat().length} parametre`}
              />
              <DonutMetric
                label="Yönetişim Parametreleri"
                percentage={categoryCompleteness.YÖNETİŞİM}
                color="#f59e0b"
                subtitle={`${Object.values(esgParameters.YÖNETİŞİM.categories).flat().length} parametre`}
              />
            </div>
          </>
        )}

        {/* Category Analysis */}
        {activeTab === 'categories' && (
          <div style={{
            padding: '24px',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.03)',
            marginBottom: '32px'
          }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '16px', color: '#e2e8f0' }}>
              Kategori Bazında Detaylı Analiz
            </h3>
            {Object.entries(esgParameters).map(([section, data]) => {
              const avgPct = categoryCompleteness[section];
              const totalParams = Object.values(data.categories).flat().length;
              const avgFilled = Math.round((avgPct / 100) * totalParams);

              return (
                <div key={section} style={{
                  padding: '16px',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  marginBottom: '16px'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '20px' }}>{data.icon}</span>
                      <span style={{ fontSize: '16px', fontWeight: '600', color: '#e2e8f0' }}>
                        {section}
                      </span>
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: '700', color: data.color }}>
                      {avgPct}%
                    </div>
                  </div>
                  <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>
                    Ortalama {avgFilled} / {totalParams} parametre doldurulmuş
                  </div>
                  <div style={{
                    height: '10px',
                    background: 'rgba(255,255,255,0.05)',
                    borderRadius: '5px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${avgPct}%`,
                      background: `linear-gradient(90deg, ${data.color}, ${data.color}cc)`,
                      transition: 'width 0.5s ease'
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Issues Tab */}
        {activeTab === 'issues' && (
          <div style={{
            padding: '24px',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.03)',
            marginBottom: '32px'
          }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: '#e2e8f0' }}>
              ⚠️ Eksik Veri Uyarıları
            </h3>
            <div style={{ fontSize: '14px', color: '#94a3b8' }}>
              {filteredBuildings.filter(b => b.completeness < 80).length} bina %80'in altında veri tamlığına sahip
            </div>
            <div style={{ marginTop: '16px' }}>
              {filteredBuildings
                .filter(b => b.completeness < 80)
                .slice(0, 5)
                .map(b => (
                  <div key={b.id} style={{
                    padding: '12px',
                    background: 'rgba(239,68,68,0.1)',
                    border: '1px solid rgba(239,68,68,0.3)',
                    borderRadius: '8px',
                    marginBottom: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontSize: '14px', color: '#e2e8f0', fontWeight: '600' }}>
                        {b.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                        {b.location}
                      </div>
                    </div>
                    <div style={{ fontSize: '16px', fontWeight: '700', color: '#ef4444' }}>
                      {b.completeness}%
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Building List */}
        <div style={{
          padding: '24px',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(255,255,255,0.03)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h3 style={{ margin: 0, fontSize: '16px', color: '#e2e8f0' }}>
              🏢 Bina Listesi ({filteredBuildings.length} bina)
            </h3>
          </div>

          {/* Search and Sort */}
          <div style={{
            display: 'flex',
            gap: '12px',
            marginBottom: '16px'
          }}>
            <input
              type="text"
              placeholder="Bina ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                flex: 1,
                padding: '10px 16px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.05)',
                color: '#e2e8f0',
                fontSize: '14px'
              }}
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: '10px 16px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.05)',
                color: '#e2e8f0',
                fontSize: '14px',
                cursor: 'pointer'
              }}
            >
              <option value="completeness-desc">Tamamlanma (Yüksek-Düşük)</option>
              <option value="completeness-asc">Tamamlanma (Düşük-Yüksek)</option>
              <option value="name">İsim (A-Z)</option>
              <option value="score">ESG Skoru</option>
            </select>
          </div>

          {/* Building Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '12px'
          }}>
            {filteredBuildings.slice(0, 12).map(building => {
              const scores = calculateScores(building);
              const completenessColor = building.completeness >= 80 ? '#10b981'
                : building.completeness >= 60 ? '#f59e0b'
                : '#ef4444';

              return (
                <div key={building.id} style={{
                  padding: '16px',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  transition: 'all 0.2s',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                  e.currentTarget.style.borderColor = 'rgba(16,185,129,0.4)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '12px'
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#e2e8f0',
                        marginBottom: '4px'
                      }}>
                        {building.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                        📍 {building.location}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                        {building.type} • {building.area} m²
                      </div>
                    </div>
                    <div style={{
                      padding: '6px 12px',
                      borderRadius: '8px',
                      background: `${completenessColor}15`,
                      border: `1px solid ${completenessColor}40`,
                      fontSize: '13px',
                      fontWeight: '700',
                      color: completenessColor
                    }}>
                      {building.completeness}%
                    </div>
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '11px',
                    color: '#94a3b8'
                  }}>
                    <span>ESG Skoru: <span style={{ color: '#10b981', fontWeight: '600' }}>
                      {scores.percentages.total}%
                    </span></span>
                    <span>{getFilledParamCount(building, selectedMetric)}/{getTotalParamCount(selectedMetric)} parametre</span>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredBuildings.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '40px',
              color: '#94a3b8'
            }}>
              Filtrelere uygun bina bulunamadı
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataCompletenessView;
