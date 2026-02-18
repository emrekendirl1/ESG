import React, { useState, useMemo } from 'react';
import { calculateEmissionsStats } from '../../utils/emissionsData';

/**
 * Karbon Emisyon Karşılaştırması Sayfası
 */
const EmissionsComparisonView = ({ buildings }) => {
  const [selectedYear, setSelectedYear] = useState(2025);
  const [sortBy, setSortBy] = useState('total'); // 'total', 'change', 'intensity'

  const availableYears = [2025, 2024, 2023, 2022, 2021];
  const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
                  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

  // Her bina için istatistikleri hesapla
  const buildingStats = useMemo(() => {
    return buildings.map(building => {
      const stats = building.emissionsData ? calculateEmissionsStats(building.emissionsData, selectedYear) : null;
      return {
        id: building.id,
        name: building.name,
        type: building.type,
        area: building.area,
        stats,
        emissionsData: building.emissionsData
      };
    }).filter(b => b.stats !== null);
  }, [buildings, selectedYear]);

  // Sıralanmış binalar
  const sortedBuildings = useMemo(() => {
    const sorted = [...buildingStats];
    sorted.sort((a, b) => {
      if (sortBy === 'total') {
        return parseFloat(b.stats.totalEmissions) - parseFloat(a.stats.totalEmissions);
      } else if (sortBy === 'change') {
        return a.stats.yoyChangePercent - b.stats.yoyChangePercent;
      } else if (sortBy === 'intensity') {
        const aIntensity = parseFloat(a.stats.totalEmissions) / a.area;
        const bIntensity = parseFloat(b.stats.totalEmissions) / b.area;
        return bIntensity - aIntensity;
      }
      return 0;
    });
    return sorted;
  }, [buildingStats, sortBy]);

  // Toplam istatistikler
  const totalStats = useMemo(() => {
    const total = sortedBuildings.reduce((sum, b) => sum + parseFloat(b.stats.totalEmissions), 0);
    const prevYearTotal = sortedBuildings.reduce((sum, b) => {
      if (b.emissionsData && b.emissionsData[selectedYear - 1]) {
        const yearData = b.emissionsData[selectedYear - 1];
        return sum + yearData.reduce((s, m) => s + m.emissions, 0);
      }
      return sum;
    }, 0);
    const change = prevYearTotal > 0 ? ((total - prevYearTotal) / prevYearTotal * 100).toFixed(1) : 0;

    return {
      total,
      avg: sortedBuildings.length > 0 ? total / sortedBuildings.length : 0,
      change: parseFloat(change)
    };
  }, [sortedBuildings, selectedYear]);

  // Aylık toplam veriler (tüm binalar için)
  const monthlyTotals = useMemo(() => {
    return months.map((month, idx) => {
      const total = sortedBuildings.reduce((sum, building) => {
        if (building.emissionsData && building.emissionsData[selectedYear]) {
          return sum + building.emissionsData[selectedYear][idx].emissions;
        }
        return sum;
      }, 0);
      return { month, total };
    });
  }, [sortedBuildings, selectedYear, months]);

  const maxMonthlyTotal = Math.max(...monthlyTotals.map(m => m.total), 1);

  // Emisyon kaynak dağılımı (ilk binanın breakdown'unu örnek olarak kullan)
  const emissionBreakdown = buildingStats.length > 0 && buildingStats[0].stats.breakdown
    ? Object.values(buildingStats[0].stats.breakdown)
    : [];

  return (
    <>
      <style>
        {`
          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>
      <div style={{ padding: '24px', minHeight: '100vh' }}>
        {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: '700',
          color: '#e2e8f0',
          margin: '0 0 8px 0',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          🌿 Karbon Emisyon Karşılaştırması
        </h1>
        <p style={{ fontSize: '14px', color: '#94a3b8', margin: 0 }}>
          Binaların karbon ayak izi performansını karşılaştırın
        </p>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex',
        gap: '16px',
        marginBottom: '24px',
        padding: '20px',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.03)'
      }}>
        <div style={{ flex: 1 }}>
          <label style={{
            fontSize: '13px',
            color: '#94a3b8',
            marginBottom: '8px',
            display: 'block',
            fontWeight: '500'
          }}>
            Yıl Seçin
          </label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.05)',
              color: '#e2e8f0',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            {availableYears.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>

        <div style={{ flex: 1 }}>
          <label style={{
            fontSize: '13px',
            color: '#94a3b8',
            marginBottom: '8px',
            display: 'block',
            fontWeight: '500'
          }}>
            Sıralama
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.05)',
              color: '#e2e8f0',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            <option value="total">Toplam Emisyon</option>
            <option value="intensity">m² Başına Emisyon</option>
            <option value="change">Yıllık Değişim</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(16,185,129,0.1)',
          border: '1px solid rgba(16,185,129,0.3)'
        }}>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
            Toplam Karbon Emisyonu
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#10b981', marginBottom: '4px' }}>
            {totalStats.total.toFixed(0)}
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>
            tCO₂e ({selectedYear})
          </div>
        </div>

        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(139,92,246,0.1)',
          border: '1px solid rgba(139,92,246,0.3)'
        }}>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
            Ortalama Emisyon
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#8b5cf6', marginBottom: '4px' }}>
            {totalStats.avg.toFixed(0)}
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>
            tCO₂e/bina
          </div>
        </div>

        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: totalStats.change > 0 ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
          border: totalStats.change > 0 ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(16,185,129,0.3)'
        }}>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
            Yıllık Değişim
          </div>
          <div style={{
            fontSize: '32px',
            fontWeight: '700',
            color: totalStats.change > 0 ? '#ef4444' : '#10b981',
            marginBottom: '4px'
          }}>
            {totalStats.change > 0 ? '+' : ''}{totalStats.change}%
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>
            {selectedYear} vs {selectedYear - 1}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Monthly Chart */}
        <div style={{
          padding: '24px',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(255,255,255,0.03)'
        }}>
          <h3 style={{
            margin: '0 0 24px 0',
            fontSize: '16px',
            color: '#e2e8f0'
          }}>
            Aylık Toplam Karbon Emisyonu ({selectedYear})
          </h3>
          <div style={{
            height: '320px',
            display: 'flex',
            alignItems: 'flex-end',
            gap: '10px',
            padding: '0 10px'
          }}>
            {monthlyTotals.map((data, idx) => {
              const barHeight = Math.max((data.total / maxMonthlyTotal) * 280, 8);
              return (
                <div key={idx} style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '10px',
                  position: 'relative'
                }}>
                  <div
                    style={{
                      width: '100%',
                      height: `${barHeight}px`,
                      background: 'linear-gradient(180deg, #10b981, #059669)',
                      borderRadius: '8px 8px 0 0',
                      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: 'pointer',
                      position: 'relative',
                      boxShadow: '0 4px 6px rgba(16, 185, 129, 0.2)',
                      animation: `slideUp 0.6s ease-out ${idx * 0.05}s both`
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
                      e.currentTarget.style.boxShadow = '0 8px 16px rgba(16, 185, 129, 0.4)';
                      e.currentTarget.style.filter = 'brightness(1.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0) scale(1)';
                      e.currentTarget.style.boxShadow = '0 4px 6px rgba(16, 185, 129, 0.2)';
                      e.currentTarget.style.filter = 'brightness(1)';
                    }}
                    title={`${data.month}: ${data.total.toFixed(2)} tCO₂e`}
                  >
                    {barHeight > 50 && (
                      <div style={{
                        position: 'absolute',
                        top: '8px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        fontSize: '11px',
                        fontWeight: '600',
                        color: 'white',
                        textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                        whiteSpace: 'nowrap'
                      }}>
                        {data.total.toFixed(0)}
                      </div>
                    )}
                  </div>
                  <div style={{
                    fontSize: '11px',
                    color: '#94a3b8',
                    fontWeight: '500',
                    transform: 'rotate(-45deg)',
                    transformOrigin: 'center',
                    whiteSpace: 'nowrap',
                    marginTop: '8px'
                  }}>
                    {data.month.substring(0, 3)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Emission Breakdown */}
        <div style={{
          padding: '24px',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(255,255,255,0.03)'
        }}>
          <h3 style={{
            margin: '0 0 20px 0',
            fontSize: '16px',
            color: '#e2e8f0'
          }}>
            Emisyon Kaynakları
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {emissionBreakdown.map((source, idx) => (
              <div key={idx} style={{
                padding: '16px',
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.05)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '13px', color: '#94a3b8' }}>{source.name}</span>
                  <span style={{ fontSize: '14px', color: source.color, fontWeight: '700' }}>
                    {source.percentage}%
                  </span>
                </div>
                <div style={{
                  height: '8px',
                  background: 'rgba(255,255,255,0.05)',
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%',
                    width: `${source.percentage}%`,
                    background: source.color,
                    borderRadius: '4px',
                    transition: 'width 0.5s ease'
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Buildings Table */}
      <div style={{
        padding: '24px',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.03)'
      }}>
        <h3 style={{
          margin: '0 0 20px 0',
          fontSize: '16px',
          color: '#e2e8f0'
        }}>
          Bina Bazlı Karşılaştırma
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px' }}>
            <thead>
              <tr>
                <th style={{
                  textAlign: 'left',
                  padding: '12px 16px',
                  fontSize: '12px',
                  color: '#94a3b8',
                  fontWeight: '600',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Bina
                </th>
                <th style={{
                  textAlign: 'left',
                  padding: '12px 16px',
                  fontSize: '12px',
                  color: '#94a3b8',
                  fontWeight: '600',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Tip
                </th>
                <th style={{
                  textAlign: 'right',
                  padding: '12px 16px',
                  fontSize: '12px',
                  color: '#94a3b8',
                  fontWeight: '600',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Toplam (tCO₂e)
                </th>
                <th style={{
                  textAlign: 'right',
                  padding: '12px 16px',
                  fontSize: '12px',
                  color: '#94a3b8',
                  fontWeight: '600',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  kg CO₂e/m²
                </th>
                <th style={{
                  textAlign: 'right',
                  padding: '12px 16px',
                  fontSize: '12px',
                  color: '#94a3b8',
                  fontWeight: '600',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Değişim
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedBuildings.map((building, idx) => {
                const intensity = (parseFloat(building.stats.totalEmissions) * 1000) / building.area;
                return (
                  <tr key={building.id} style={{
                    background: 'rgba(255,255,255,0.03)',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                  }}
                  >
                    <td style={{
                      padding: '16px',
                      borderRadius: '12px 0 0 12px',
                      fontSize: '14px',
                      color: '#e2e8f0',
                      fontWeight: '600'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '8px',
                          background: 'linear-gradient(135deg, #10b981, #059669)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '12px',
                          fontWeight: '700'
                        }}>
                          {idx + 1}
                        </div>
                        {building.name}
                      </div>
                    </td>
                    <td style={{
                      padding: '16px',
                      fontSize: '13px',
                      color: '#94a3b8'
                    }}>
                      {building.type}
                    </td>
                    <td style={{
                      padding: '16px',
                      fontSize: '14px',
                      color: '#e2e8f0',
                      fontWeight: '600',
                      textAlign: 'right'
                    }}>
                      {building.stats.totalEmissions}
                    </td>
                    <td style={{
                      padding: '16px',
                      fontSize: '14px',
                      color: '#94a3b8',
                      textAlign: 'right'
                    }}>
                      {intensity.toFixed(2)}
                    </td>
                    <td style={{
                      padding: '16px',
                      borderRadius: '0 12px 12px 0',
                      fontSize: '14px',
                      fontWeight: '600',
                      textAlign: 'right',
                      color: building.stats.yoyChangePercent > 0 ? '#ef4444' : '#10b981'
                    }}>
                      {building.stats.yoyChangePercent > 0 ? '+' : ''}{building.stats.yoyChangePercent}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
    </>
  );
};

export default EmissionsComparisonView;
