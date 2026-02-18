import React from 'react';
import { calculateScores } from '../../utils/scoreCalculations';

const DonutChart = ({ buildings }) => {
  const avgEnv = buildings.length
    ? Math.round(buildings.reduce((t, b) => t + calculateScores(b).percentages.ÇEVRESEL, 0) / buildings.length)
    : 0;
  const avgSoc = buildings.length
    ? Math.round(buildings.reduce((t, b) => t + calculateScores(b).percentages.SOSYAL, 0) / buildings.length)
    : 0;
  const avgGov = buildings.length
    ? Math.round(buildings.reduce((t, b) => t + calculateScores(b).percentages.YÖNETİŞİM, 0) / buildings.length)
    : 0;
  const avgTotal = buildings.length
    ? Math.round(buildings.reduce((t, b) => t + calculateScores(b).percentages.total, 0) / buildings.length)
    : 0;

  const total = avgEnv + avgSoc + avgGov;
  const segments = [
    { value: avgEnv, color: '#10b981', label: 'Çevresel', icon: '🌿' },
    { value: avgSoc, color: '#8b5cf6', label: 'Sosyal', icon: '👥' },
    { value: avgGov, color: '#f59e0b', label: 'Yönetişim', icon: '⚖️' }
  ];

  return (
    <div style={{
      padding: '24px',
      borderRadius: '16px',
      border: '1px solid rgba(255,255,255,0.1)',
      background: 'rgba(255,255,255,0.03)'
    }}>
      <h3 style={{
        margin: '0 0 20px',
        fontSize: '16px',
        color: '#e2e8f0',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        🍩 Ortalama ESG Dağılımı
      </h3>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '40px' }}>
        <div style={{ position: 'relative', width: '160px', height: '160px' }}>
          <svg width="160" height="160" viewBox="0 0 160 160">
            {(() => {
              let currentAngle = -90;
              return segments.map((seg, i) => {
                const angle = (seg.value / total) * 360;
                const startAngle = currentAngle;
                const endAngle = currentAngle + angle;
                currentAngle = endAngle;
                const startRad = (startAngle * Math.PI) / 180;
                const endRad = (endAngle * Math.PI) / 180;
                const x1 = 80 + 60 * Math.cos(startRad);
                const y1 = 80 + 60 * Math.sin(startRad);
                const x2 = 80 + 60 * Math.cos(endRad);
                const y2 = 80 + 60 * Math.sin(endRad);
                const largeArc = angle > 180 ? 1 : 0;
                return (
                  <path
                    key={i}
                    d={`M 80 80 L ${x1} ${y1} A 60 60 0 ${largeArc} 1 ${x2} ${y2} Z`}
                    fill={seg.color}
                    opacity="0.8"
                  />
                );
              });
            })()}
            <circle cx="80" cy="80" r="35" fill="#1e293b" />
          </svg>
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'white' }}>
              {avgTotal}%
            </div>
            <div style={{ fontSize: '10px', color: '#94a3b8' }}>Ortalama</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {segments.map(item => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '14px', height: '14px', borderRadius: '4px', background: item.color }} />
              <span style={{ fontSize: '13px', color: '#94a3b8', width: '80px' }}>
                {item.icon} {item.label}
              </span>
              <span style={{ fontSize: '14px', fontWeight: '600', color: item.color }}>
                {item.value}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DonutChart;
