import React from 'react';
import BarChart from '../Charts/BarChart';
import { calculateScores } from '../../utils/scoreCalculations';

/**
 * Benchmark Karşılaştırma görünümü
 */
const BenchmarkView = ({ buildings }) => {
  // İstatistikler
  const allScores = buildings.map(b => calculateScores(b).percentages.total);
  const avgScore = allScores.reduce((sum, score) => sum + score, 0) / allScores.length;
  const maxScore = Math.max(...allScores);
  const minScore = Math.min(...allScores);

  // Skor dağılımı (getScoreLevel fonksiyonuyla uyumlu)
  const scoreRanges = [
    { label: 'A (80-100%)', min: 80, max: 100, color: '#10b981' },
    { label: 'B (60-79%)', min: 60, max: 79, color: '#3b82f6' },
    { label: 'C (40-59%)', min: 40, max: 59, color: '#f59e0b' },
    { label: 'D (20-39%)', min: 20, max: 39, color: '#f97316' },
    { label: 'E (0-19%)', min: 0, max: 19, color: '#ef4444' }
  ];

  const distribution = scoreRanges.map(range => ({
    ...range,
    count: allScores.filter(score => score >= range.min && score <= range.max).length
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
          📊 Benchmark Karşılaştırması
        </h1>
        <p style={{
          fontSize: '14px',
          color: '#94a3b8',
          margin: 0
        }}>
          Tüm binaların ESG performans karşılaştırması ve sıralama analizi
        </p>
      </div>

      {/* Stats Overview */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px',
        marginBottom: '32px'
      }}>
        {/* Total Buildings */}
        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(16,185,129,0.1)',
          border: '1px solid rgba(16,185,129,0.3)'
        }}>
          <div style={{
            fontSize: '12px',
            color: '#64748b',
            marginBottom: '8px',
            fontWeight: '500'
          }}>
            Toplam Bina
          </div>
          <div style={{
            fontSize: '32px',
            fontWeight: '700',
            color: '#10b981'
          }}>
            {buildings.length}
          </div>
        </div>

        {/* Average Score */}
        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(59,130,246,0.1)',
          border: '1px solid rgba(59,130,246,0.3)'
        }}>
          <div style={{
            fontSize: '12px',
            color: '#64748b',
            marginBottom: '8px',
            fontWeight: '500'
          }}>
            Ortalama Skor
          </div>
          <div style={{
            fontSize: '32px',
            fontWeight: '700',
            color: '#3b82f6'
          }}>
            {avgScore.toFixed(1)}%
          </div>
        </div>

        {/* Highest Score */}
        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(139,92,246,0.1)',
          border: '1px solid rgba(139,92,246,0.3)'
        }}>
          <div style={{
            fontSize: '12px',
            color: '#64748b',
            marginBottom: '8px',
            fontWeight: '500'
          }}>
            En Yüksek
          </div>
          <div style={{
            fontSize: '32px',
            fontWeight: '700',
            color: '#8b5cf6'
          }}>
            {maxScore}%
          </div>
        </div>

        {/* Lowest Score */}
        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(245,158,11,0.1)',
          border: '1px solid rgba(245,158,11,0.3)'
        }}>
          <div style={{
            fontSize: '12px',
            color: '#64748b',
            marginBottom: '8px',
            fontWeight: '500'
          }}>
            En Düşük
          </div>
          <div style={{
            fontSize: '32px',
            fontWeight: '700',
            color: '#f59e0b'
          }}>
            {minScore}%
          </div>
        </div>
      </div>

      {/* Score Distribution */}
      <div style={{
        padding: '24px',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.03)',
        marginBottom: '32px'
      }}>
        <h3 style={{
          margin: '0 0 20px 0',
          fontSize: '16px',
          color: '#e2e8f0',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          📈 Skor Dağılımı
        </h3>

        <div style={{
          display: 'flex',
          gap: '20px',
          alignItems: 'flex-end',
          height: '220px',
          padding: '0 20px'
        }}>
          {distribution.map((range, idx) => {
            const maxCount = Math.max(...distribution.map(d => d.count));
            const heightPercent = maxCount > 0 ? (range.count / maxCount) * 100 : 0;

            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '12px',
                  height: '100%',
                  justifyContent: 'flex-end'
                }}
              >
                {/* Count Label on top */}
                {range.count > 0 && (
                  <div style={{
                    fontSize: '18px',
                    fontWeight: '700',
                    color: range.color,
                    marginBottom: 'auto'
                  }}>
                    {range.count} bina
                  </div>
                )}

                {/* Bar */}
                <div style={{
                  width: '100%',
                  height: `${Math.max(heightPercent, range.count > 0 ? 15 : 0)}%`,
                  background: `linear-gradient(180deg, ${range.color}, ${range.color}cc)`,
                  borderRadius: '12px 12px 0 0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  fontWeight: '700',
                  color: 'white',
                  transition: 'all 0.4s ease',
                  position: 'relative',
                  boxShadow: `0 -4px 12px ${range.color}40`,
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scaleY(1.05)';
                  e.currentTarget.style.boxShadow = `0 -8px 20px ${range.color}60`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scaleY(1)';
                  e.currentTarget.style.boxShadow = `0 -4px 12px ${range.color}40`;
                }}
                >
                  {/* Percentage inside bar */}
                  {range.count > 0 && heightPercent > 20 && (
                    <span style={{
                      fontSize: '16px',
                      fontWeight: '600',
                      textShadow: '0 2px 4px rgba(0,0,0,0.3)'
                    }}>
                      {((range.count / buildings.length) * 100).toFixed(0)}%
                    </span>
                  )}
                </div>

                {/* Label */}
                <div style={{
                  fontSize: '13px',
                  color: range.color,
                  fontWeight: '600',
                  textAlign: 'center',
                  whiteSpace: 'nowrap'
                }}>
                  {range.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Bar Chart */}
      <BarChart buildings={buildings} />
    </div>
  );
};

export default BenchmarkView;
