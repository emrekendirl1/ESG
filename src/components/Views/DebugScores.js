import React from 'react';
import { calculateScores, getScoreLevel } from '../../utils/scoreCalculations';

/**
 * Debug: Tüm binaların skorlarını ve seviyelerini göster
 */
const DebugScores = ({ buildings }) => {
  const buildingScores = buildings.map(b => {
    const scores = calculateScores(b).percentages;
    const level = getScoreLevel(scores.total);
    return {
      name: b.name,
      total: scores.total,
      level,
      environmental: scores.ÇEVRESEL,
      social: scores.SOSYAL,
      governance: scores.YÖNETİŞİM
    };
  }).sort((a, b) => b.total - a.total);

  // Seviye bazında sayım
  const levelCount = buildingScores.reduce((acc, b) => {
    acc[b.level] = (acc[b.level] || 0) + 1;
    return acc;
  }, {});

  return (
    <div style={{ padding: '24px', color: 'white' }}>
      <h2>Tüm Binaların Skorları ve Seviyeleri</h2>

      <div style={{ marginBottom: '20px' }}>
        <h3>Seviye Dağılımı:</h3>
        {Object.entries(levelCount).map(([level, count]) => (
          <div key={level} style={{ padding: '8px', background: 'rgba(255,255,255,0.1)', marginBottom: '4px' }}>
            {level}: {count} bina
          </div>
        ))}
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid rgba(255,255,255,0.2)' }}>
            <th style={{ padding: '10px', textAlign: 'left' }}>Bina</th>
            <th style={{ padding: '10px', textAlign: 'center' }}>Toplam</th>
            <th style={{ padding: '10px', textAlign: 'center' }}>Seviye</th>
            <th style={{ padding: '10px', textAlign: 'center' }}>Çevresel</th>
            <th style={{ padding: '10px', textAlign: 'center' }}>Sosyal</th>
            <th style={{ padding: '10px', textAlign: 'center' }}>Yönetişim</th>
          </tr>
        </thead>
        <tbody>
          {buildingScores.map((b, idx) => (
            <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <td style={{ padding: '8px' }}>{b.name}</td>
              <td style={{ padding: '8px', textAlign: 'center', fontWeight: 'bold' }}>{b.total}%</td>
              <td style={{ padding: '8px', textAlign: 'center', fontWeight: 'bold', color: '#10b981' }}>{b.level}</td>
              <td style={{ padding: '8px', textAlign: 'center' }}>{b.environmental}%</td>
              <td style={{ padding: '8px', textAlign: 'center' }}>{b.social}%</td>
              <td style={{ padding: '8px', textAlign: 'center' }}>{b.governance}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DebugScores;
