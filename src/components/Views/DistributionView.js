import React from 'react';
import DonutChart from '../Charts/DonutChart';
import { calculateScores } from '../../utils/scoreCalculations';

/**
 * Dağılım Analizi görünümü
 */
const DistributionView = ({ buildings }) => {
  // Skor dağılımı hesaplama
  const allScores = buildings.map(b => calculateScores(b).percentages.total);
  const avgScore = allScores.reduce((sum, score) => sum + score, 0) / allScores.length;
  const maxScore = Math.max(...allScores);
  const minScore = Math.min(...allScores);
  const median = [...allScores].sort((a, b) => a - b)[Math.floor(allScores.length / 2)];

  // Bina tipi bazında dağılım
  const typeDistribution = buildings.reduce((acc, building) => {
    const type = building.type;
    if (!acc[type]) {
      acc[type] = { count: 0, totalScore: 0, buildings: [] };
    }
    acc[type].count++;
    acc[type].totalScore += calculateScores(building).percentages.total;
    acc[type].buildings.push(building);
    return acc;
  }, {});

  const typeStats = Object.keys(typeDistribution).map(type => ({
    type,
    count: typeDistribution[type].count,
    avgScore: (typeDistribution[type].totalScore / typeDistribution[type].count).toFixed(1),
    percentage: ((typeDistribution[type].count / buildings.length) * 100).toFixed(1)
  })).sort((a, b) => b.count - a.count);

  // Skor aralık dağılımı (getScoreLevel fonksiyonuyla uyumlu)
  const scoreRanges = [
    { label: 'A Seviyesi (80-100%)', min: 80, max: 100, color: '#10b981', icon: '🌟', level: 'A' },
    { label: 'B Seviyesi (60-79%)', min: 60, max: 79, color: '#3b82f6', icon: '⭐', level: 'B' },
    { label: 'C Seviyesi (40-59%)', min: 40, max: 59, color: '#f59e0b', icon: '👍', level: 'C' },
    { label: 'D Seviyesi (20-39%)', min: 20, max: 39, color: '#f97316', icon: '⚠️', level: 'D' },
    { label: 'E Seviyesi (0-19%)', min: 0, max: 19, color: '#ef4444', icon: '📉', level: 'E' }
  ];

  const distribution = scoreRanges.map(range => ({
    ...range,
    count: allScores.filter(score => score >= range.min && score <= range.max).length,
    percentage: ((allScores.filter(score => score >= range.min && score <= range.max).length / buildings.length) * 100).toFixed(1)
  }));

  return (
    <div style={{
      padding: '24px',
      minHeight: '100vh'
    }}>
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
          🔵 Dağılım Analizi
        </h1>
        <p style={{
          fontSize: '14px',
          color: '#94a3b8',
          margin: 0
        }}>
          ESG skorlarının istatistiksel dağılımı ve bina tipi bazında analiz
        </p>
      </div>

      {/* Statistical Summary */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px',
        marginBottom: '32px'
      }}>
        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(16,185,129,0.1)',
          border: '1px solid rgba(16,185,129,0.3)'
        }}>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px', fontWeight: '500' }}>
            Ortalama Skor
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#10b981' }}>
            {avgScore.toFixed(1)}%
          </div>
        </div>

        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(59,130,246,0.1)',
          border: '1px solid rgba(59,130,246,0.3)'
        }}>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px', fontWeight: '500' }}>
            Medyan
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#3b82f6' }}>
            {median}%
          </div>
        </div>

        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(139,92,246,0.1)',
          border: '1px solid rgba(139,92,246,0.3)'
        }}>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px', fontWeight: '500' }}>
            Maksimum
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#8b5cf6' }}>
            {maxScore}%
          </div>
        </div>

        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(245,158,11,0.1)',
          border: '1px solid rgba(245,158,11,0.3)'
        }}>
          <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px', fontWeight: '500' }}>
            Minimum
          </div>
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#f59e0b' }}>
            {minScore}%
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '32px' }}>
        {/* Donut Chart */}
        <DonutChart buildings={buildings} />

        {/* Score Range Distribution */}
        <div style={{
          padding: '24px',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(255,255,255,0.03)'
        }}>
          <h3 style={{
            margin: '0 0 20px 0',
            fontSize: '16px',
            color: '#e2e8f0',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            📊 Performans Seviyesi Dağılımı
          </h3>
          {distribution.map((range, idx) => (
            <div key={idx} style={{
              marginBottom: '16px'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '8px'
              }}>
                <div style={{
                  fontSize: '13px',
                  color: '#e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <span>{range.icon}</span>
                  <span>{range.label}</span>
                </div>
                <div style={{
                  fontSize: '13px',
                  fontWeight: '600',
                  color: range.color
                }}>
                  {range.count} bina ({range.percentage}%)
                </div>
              </div>
              <div style={{
                height: '8px',
                background: 'rgba(255,255,255,0.05)',
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <div style={{
                  height: '100%',
                  width: `${range.percentage}%`,
                  background: range.color,
                  transition: 'width 0.5s ease'
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Building Type Distribution */}
      <div style={{
        padding: '24px',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.03)'
      }}>
        <h3 style={{
          margin: '0 0 20px 0',
          fontSize: '16px',
          color: '#e2e8f0',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          🏢 Bina Tipi Bazında Analiz
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '16px'
        }}>
          {typeStats.map((stat, idx) => (
            <div key={idx} style={{
              padding: '16px',
              borderRadius: '12px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <div style={{
                fontSize: '14px',
                fontWeight: '600',
                color: '#e2e8f0',
                marginBottom: '8px'
              }}>
                {stat.type}
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Adet</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#10b981' }}>
                    {stat.count}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Oran</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#8b5cf6' }}>
                    {stat.percentage}%
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Ort. Skor</div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#f59e0b' }}>
                    {stat.avgScore}%
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DistributionView;
