import React from 'react';
import { calculateScores } from '../../utils/scoreCalculations';

const RadarChart = ({ buildings }) => {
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
        🎯 Kategori Bazlı Performans
      </h3>
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        height: '200px'
      }}>
        {/* Radar Background */}
        <svg width="200" height="200" viewBox="0 0 200 200" style={{ position: 'absolute' }}>
          {[100, 75, 50, 25].map((r, i) => (
            <polygon
              key={i}
              points={`100,${100-r} ${100+r*0.866},${100+r*0.5} ${100-r*0.866},${100+r*0.5}`}
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1"
            />
          ))}
          <line x1="100" y1="0" x2="100" y2="100" stroke="rgba(255,255,255,0.1)" />
          <line x1="100" y1="100" x2="186.6" y2="150" stroke="rgba(255,255,255,0.1)" />
          <line x1="100" y1="100" x2="13.4" y2="150" stroke="rgba(255,255,255,0.1)" />
        </svg>
        {/* Radar Data */}
        {buildings.slice(0, 3).map((building, bIdx) => {
          const { percentages } = calculateScores(building);
          const colors = ['#10b981', '#8b5cf6', '#f59e0b'];
          const values = [percentages.ÇEVRESEL, percentages.SOSYAL, percentages.YÖNETİŞİM];
          const points = values.map((v, i) => {
            const angle = (i * 120 - 90) * Math.PI / 180;
            const r = v * 0.9;
            return `${100 + r * Math.cos(angle)},${100 + r * Math.sin(angle)}`;
          }).join(' ');
          return (
            <svg key={building.id} width="200" height="200" viewBox="0 0 200 200" style={{ position: 'absolute' }}>
              <polygon points={points} fill={`${colors[bIdx]}30`} stroke={colors[bIdx]} strokeWidth="2" />
              {values.map((v, i) => {
                const angle = (i * 120 - 90) * Math.PI / 180;
                const r = v * 0.9;
                return <circle key={i} cx={100 + r * Math.cos(angle)} cy={100 + r * Math.sin(angle)} r="4" fill={colors[bIdx]} />;
              })}
            </svg>
          );
        })}
        {/* Labels */}
        <div style={{ position: 'absolute', top: '-5px', left: '50%', transform: 'translateX(-50%)', fontSize: '11px', color: '#10b981' }}>
          🌿 Çevresel
        </div>
        <div style={{ position: 'absolute', bottom: '5px', right: '10px', fontSize: '11px', color: '#8b5cf6' }}>
          👥 Sosyal
        </div>
        <div style={{ position: 'absolute', bottom: '5px', left: '10px', fontSize: '11px', color: '#f59e0b' }}>
          ⚖️ Yönetişim
        </div>
      </div>
      {/* Legend */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '16px' }}>
        {buildings.slice(0, 3).map((building, idx) => {
          const colors = ['#10b981', '#8b5cf6', '#f59e0b'];
          return (
            <div key={building.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: colors[idx] }} />
              <span style={{ color: '#94a3b8' }}>{building.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RadarChart;
