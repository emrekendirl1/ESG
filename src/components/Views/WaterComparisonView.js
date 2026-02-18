import React, { useState, useMemo } from 'react';
import { calculateWaterStats } from '../../utils/waterData';

/**
 * Su Tüketim Karşılaştırması Sayfası
 */
const WaterComparisonView = ({ buildings }) => {
  const [selectedYear, setSelectedYear] = useState(2025);
  const [sortBy, setSortBy] = useState('total'); // 'total', 'change', 'intensity'

  const availableYears = [2025, 2024, 2023, 2022, 2021];
  const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
                  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

  // Her bina için istatistikleri hesapla
  const buildingStats = useMemo(() => {
    return buildings.map(building => {
      const stats = building.waterData ? calculateWaterStats(building.waterData, selectedYear) : null;
      return {
        id: building.id,
        name: building.name,
        type: building.type,
        area: building.area,
        stats,
        waterData: building.waterData
      };
    }).filter(b => b.stats !== null);
  }, [buildings, selectedYear]);

  // Sıralanmış binalar
  const sortedBuildings = useMemo(() => {
    const sorted = [...buildingStats];
    sorted.sort((a, b) => {
      if (sortBy === 'total') {
        return b.stats.totalConsumption - a.stats.totalConsumption;
      } else if (sortBy === 'change') {
        return a.stats.yoyChangePercent - b.stats.yoyChangePercent;
      } else if (sortBy === 'intensity') {
        const aIntensity = a.stats.totalConsumption / a.area;
        const bIntensity = b.stats.totalConsumption / b.area;
        return bIntensity - aIntensity;
      }
      return 0;
    });
    return sorted;
  }, [buildingStats, sortBy]);

  // Toplam istatistikler
  const totalStats = useMemo(() => {
    const total = sortedBuildings.reduce((sum, b) => sum + b.stats.totalConsumption, 0);
    const prevYearTotal = sortedBuildings.reduce((sum, b) => {
      if (b.waterData && b.waterData[selectedYear - 1]) {
        const yearData = b.waterData[selectedYear - 1];
        return sum + yearData.reduce((s, m) => s + m.consumption, 0);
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
        if (building.waterData && building.waterData[selectedYear]) {
          return sum + building.waterData[selectedYear][idx].consumption;
        }
        return sum;
      }, 0);
      return { month, total };
    });
  }, [sortedBuildings, selectedYear, months]);

  const maxMonthlyTotal = Math.max(...monthlyTotals.map(m => m.total), 1);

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
          💧 Su Tüketim Karşılaştırması
        </h1>
        <p style={{ fontSize: '14px', color: '#94a3b8', margin: 0 }}>
          Binaların su tüketim performansını karşılaştırın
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
            <option value="total">Toplam Tüketim</option>
            <option value="intensity">m² Başına Tüketim</option>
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
          background: 'rgba(59,130,246,0.1)',
          border: '1px solid rgba(59,130,246,0.3)'
        }}>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
            Toplam Su Tüketimi
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#3b82f6', marginBottom: '4px' }}>
            {(totalStats.total / 1000).toFixed(1)}
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>
            bin m³ ({selectedYear})
          </div>
        </div>

        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(139,92,246,0.1)',
          border: '1px solid rgba(139,92,246,0.3)'
        }}>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
            Ortalama Tüketim
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#8b5cf6', marginBottom: '4px' }}>
            {(totalStats.avg / 1000).toFixed(1)}
          </div>
          <div style={{ fontSize: '11px', color: '#94a3b8' }}>
            bin m³/bina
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

      {/* Monthly Line Chart */}
      <div style={{
        padding: '24px',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.03)',
        marginBottom: '24px'
      }}>
        <h3 style={{
          margin: '0 0 24px 0',
          fontSize: '16px',
          color: '#e2e8f0'
        }}>
          Aylık Toplam Su Tüketimi ({selectedYear})
        </h3>

        {/* Line Chart */}
        {(() => {
          const chartHeight = 380;
          const paddingLeft = 55;
          const paddingRight = 30;
          const paddingTop = 25;
          const paddingBottom = 45;
          const graphHeight = chartHeight - paddingTop - paddingBottom;

          // Y ekseni değerleri
          const yAxisSteps = 5;
          const yAxisValues = [];
          for (let i = 0; i <= yAxisSteps; i++) {
            yAxisValues.push(Math.round((maxMonthlyTotal / yAxisSteps) * i));
          }

          // ViewBox genişliği (responsive için)
          const viewBoxWidth = 1200;
          const graphWidth = viewBoxWidth - paddingLeft - paddingRight;

          // Veri noktaları hesapla
          const points = monthlyTotals.map((data, idx) => {
            const x = paddingLeft + (idx / (monthlyTotals.length - 1)) * graphWidth;
            const y = paddingTop + graphHeight - (data.total / maxMonthlyTotal) * graphHeight;
            return { x, y, ...data };
          });

          // SVG path oluştur
          const linePath = points.map((p, i) =>
            `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`
          ).join(' ');

          // Gradient alanı için path
          const areaPath = `${linePath} L ${points[points.length - 1].x} ${paddingTop + graphHeight} L ${points[0].x} ${paddingTop + graphHeight} Z`;

          return (
            <div style={{ width: '100%' }}>
              <svg
                width="100%"
                height={chartHeight}
                viewBox={`0 0 ${viewBoxWidth} ${chartHeight}`}
                preserveAspectRatio="xMidYMid meet"
                style={{ display: 'block' }}
              >
                <defs>
                  <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.05" />
                  </linearGradient>
                </defs>

                {/* Grid çizgileri - yatay */}
                {yAxisValues.map((val, idx) => {
                  const y = paddingTop + graphHeight - (val / maxMonthlyTotal) * graphHeight;
                  return (
                    <line
                      key={`grid-${idx}`}
                      x1={paddingLeft}
                      y1={y}
                      x2={viewBoxWidth - paddingRight}
                      y2={y}
                      stroke="rgba(255,255,255,0.1)"
                      strokeDasharray="4,4"
                    />
                  );
                })}

                {/* Y ekseni değerleri */}
                {yAxisValues.map((val, idx) => {
                  const y = paddingTop + graphHeight - (val / maxMonthlyTotal) * graphHeight;
                  return (
                    <text
                      key={`y-label-${idx}`}
                      x={paddingLeft - 10}
                      y={y + 4}
                      textAnchor="end"
                      fill="#94a3b8"
                      fontSize="11"
                    >
                      {val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
                    </text>
                  );
                })}

                {/* Y ekseni etiketi */}
                <text
                  x={15}
                  y={chartHeight / 2}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="11"
                  transform={`rotate(-90, 15, ${chartHeight / 2})`}
                >
                  m³
                </text>

                {/* X ekseni çizgisi */}
                <line
                  x1={paddingLeft}
                  y1={paddingTop + graphHeight}
                  x2={viewBoxWidth - paddingRight}
                  y2={paddingTop + graphHeight}
                  stroke="rgba(255,255,255,0.2)"
                />

                {/* X ekseni etiketleri (aylar) */}
                {points.map((point, idx) => (
                  <text
                    key={`x-label-${idx}`}
                    x={point.x}
                    y={paddingTop + graphHeight + 25}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="11"
                  >
                    {point.month.substring(0, 3)}
                  </text>
                ))}

                {/* Gradient alan */}
                <path
                  d={areaPath}
                  fill="url(#lineGradient)"
                />

                {/* Ana çizgi */}
                <path
                  d={linePath}
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    filter: 'drop-shadow(0 2px 4px rgba(59, 130, 246, 0.4))'
                  }}
                />

                {/* Veri noktaları */}
                {points.map((point, idx) => (
                  <g key={`point-${idx}`}>
                    {/* Glow efekti */}
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="8"
                      fill="#3b82f6"
                      opacity="0.2"
                    />
                    {/* Ana nokta */}
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="5"
                      fill="#1e293b"
                      stroke="#3b82f6"
                      strokeWidth="2.5"
                      style={{ cursor: 'pointer' }}
                    />
                    {/* Hover alanı ve tooltip */}
                    <g style={{ cursor: 'pointer' }}>
                      <circle
                        cx={point.x}
                        cy={point.y}
                        r="20"
                        fill="transparent"
                      />
                      <title>{`${point.month}: ${point.total.toLocaleString()} m³`}</title>
                    </g>
                  </g>
                ))}
              </svg>
            </div>
          );
        })()}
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
                  Toplam (m³)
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
                  L/m²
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
                const intensity = (building.stats.totalConsumption * 1000) / building.area;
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
                          background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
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
                      {building.stats.totalConsumption.toLocaleString()}
                    </td>
                    <td style={{
                      padding: '16px',
                      fontSize: '14px',
                      color: '#94a3b8',
                      textAlign: 'right'
                    }}>
                      {intensity.toFixed(0)}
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

export default WaterComparisonView;
