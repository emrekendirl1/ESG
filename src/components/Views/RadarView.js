import React from 'react';
import RadarChart from '../Charts/RadarChart';
import { calculateScores } from '../../utils/scoreCalculations';

/**
 * Radar Analizi görünümü
 */
const RadarView = ({ buildings }) => {
  // ESG kategori ortalamaları
  const categoryAverages = buildings.reduce((acc, building) => {
    const { percentages } = calculateScores(building);
    acc.ÇEVRESEL += percentages.ÇEVRESEL;
    acc.SOSYAL += percentages.SOSYAL;
    acc.YÖNETİŞİM += percentages.YÖNETİŞİM;
    return acc;
  }, { ÇEVRESEL: 0, SOSYAL: 0, YÖNETİŞİM: 0 });

  Object.keys(categoryAverages).forEach(key => {
    categoryAverages[key] = (categoryAverages[key] / buildings.length).toFixed(1);
  });

  // En yüksek ve en düşük performans gösteren binalar
  const buildingScores = buildings.map(b => ({
    building: b,
    scores: calculateScores(b).percentages
  }));

  const topEnvironmental = [...buildingScores].sort((a, b) => b.scores.ÇEVRESEL - a.scores.ÇEVRESEL).slice(0, 5);
  const topSocial = [...buildingScores].sort((a, b) => b.scores.SOSYAL - a.scores.SOSYAL).slice(0, 5);
  const topGovernance = [...buildingScores].sort((a, b) => b.scores.YÖNETİŞİM - a.scores.YÖNETİŞİM).slice(0, 5);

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
          🎯 Radar Analizi
        </h1>
        <p style={{
          fontSize: '14px',
          color: '#94a3b8',
          margin: 0
        }}>
          ESG kategorilerine göre bina performans karşılaştırması
        </p>
      </div>

      {/* Category Averages */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '16px',
        marginBottom: '32px'
      }}>
        <div style={{
          padding: '24px',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(16,185,129,0.05))',
          border: '1px solid rgba(16,185,129,0.3)'
        }}>
          <div style={{
            fontSize: '40px',
            marginBottom: '12px'
          }}>
            🌿
          </div>
          <div style={{
            fontSize: '12px',
            color: '#64748b',
            marginBottom: '8px',
            fontWeight: '500'
          }}>
            Çevresel Ortalama
          </div>
          <div style={{
            fontSize: '36px',
            fontWeight: '700',
            color: '#10b981'
          }}>
            {categoryAverages.ÇEVRESEL}%
          </div>
        </div>

        <div style={{
          padding: '24px',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, rgba(139,92,246,0.1), rgba(139,92,246,0.05))',
          border: '1px solid rgba(139,92,246,0.3)'
        }}>
          <div style={{
            fontSize: '40px',
            marginBottom: '12px'
          }}>
            👥
          </div>
          <div style={{
            fontSize: '12px',
            color: '#64748b',
            marginBottom: '8px',
            fontWeight: '500'
          }}>
            Sosyal Ortalama
          </div>
          <div style={{
            fontSize: '36px',
            fontWeight: '700',
            color: '#8b5cf6'
          }}>
            {categoryAverages.SOSYAL}%
          </div>
        </div>

        <div style={{
          padding: '24px',
          borderRadius: '16px',
          background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(245,158,11,0.05))',
          border: '1px solid rgba(245,158,11,0.3)'
        }}>
          <div style={{
            fontSize: '40px',
            marginBottom: '12px'
          }}>
            ⚖️
          </div>
          <div style={{
            fontSize: '12px',
            color: '#64748b',
            marginBottom: '8px',
            fontWeight: '500'
          }}>
            Yönetişim Ortalama
          </div>
          <div style={{
            fontSize: '36px',
            fontWeight: '700',
            color: '#f59e0b'
          }}>
            {categoryAverages.YÖNETİŞİM}%
          </div>
        </div>
      </div>

      {/* Radar Chart */}
      <div style={{ marginBottom: '32px' }}>
        <RadarChart buildings={buildings} />
      </div>

      {/* Top Performers by Category */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '20px'
      }}>
        {/* Top Environmental */}
        <div style={{
          padding: '24px',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(255,255,255,0.03)'
        }}>
          <h3 style={{
            margin: '0 0 16px 0',
            fontSize: '16px',
            color: '#10b981',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            🌿 En İyi Çevresel Performans
          </h3>
          {topEnvironmental.map((item, idx) => (
            <div key={idx} style={{
              padding: '10px',
              marginBottom: '8px',
              borderRadius: '8px',
              background: 'rgba(16,185,129,0.05)',
              border: '1px solid rgba(16,185,129,0.2)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{
                fontSize: '13px',
                color: '#e2e8f0',
                fontWeight: '500'
              }}>
                {idx + 1}. {item.building.name}
              </div>
              <div style={{
                fontSize: '14px',
                fontWeight: '700',
                color: '#10b981'
              }}>
                {item.scores.ÇEVRESEL}%
              </div>
            </div>
          ))}
        </div>

        {/* Top Social */}
        <div style={{
          padding: '24px',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(255,255,255,0.03)'
        }}>
          <h3 style={{
            margin: '0 0 16px 0',
            fontSize: '16px',
            color: '#8b5cf6',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            👥 En İyi Sosyal Performans
          </h3>
          {topSocial.map((item, idx) => (
            <div key={idx} style={{
              padding: '10px',
              marginBottom: '8px',
              borderRadius: '8px',
              background: 'rgba(139,92,246,0.05)',
              border: '1px solid rgba(139,92,246,0.2)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{
                fontSize: '13px',
                color: '#e2e8f0',
                fontWeight: '500'
              }}>
                {idx + 1}. {item.building.name}
              </div>
              <div style={{
                fontSize: '14px',
                fontWeight: '700',
                color: '#8b5cf6'
              }}>
                {item.scores.SOSYAL}%
              </div>
            </div>
          ))}
        </div>

        {/* Top Governance */}
        <div style={{
          padding: '24px',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(255,255,255,0.03)'
        }}>
          <h3 style={{
            margin: '0 0 16px 0',
            fontSize: '16px',
            color: '#f59e0b',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            ⚖️ En İyi Yönetişim Performansı
          </h3>
          {topGovernance.map((item, idx) => (
            <div key={idx} style={{
              padding: '10px',
              marginBottom: '8px',
              borderRadius: '8px',
              background: 'rgba(245,158,11,0.05)',
              border: '1px solid rgba(245,158,11,0.2)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{
                fontSize: '13px',
                color: '#e2e8f0',
                fontWeight: '500'
              }}>
                {idx + 1}. {item.building.name}
              </div>
              <div style={{
                fontSize: '14px',
                fontWeight: '700',
                color: '#f59e0b'
              }}>
                {item.scores.YÖNETİŞİM}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RadarView;
