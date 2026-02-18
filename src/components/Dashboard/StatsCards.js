import React from 'react';
import { calculateScores } from '../../utils/scoreCalculations';

/**
 * Modern KPI Kartı Bileşeni
 */
const KPICard = ({ title, value, unit, change, changeType, icon, color, subtext }) => (
  <div style={{
    padding: '24px',
    borderRadius: '20px',
    border: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(255,255,255,0.05)',
    transition: 'all 0.3s ease',
    cursor: 'default'
  }}
  onMouseEnter={(e) => {
    e.currentTarget.style.transform = 'translateY(-4px)';
    e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.3)';
  }}
  onMouseLeave={(e) => {
    e.currentTarget.style.transform = 'translateY(0)';
    e.currentTarget.style.boxShadow = 'none';
  }}
  >
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: '16px'
    }}>
      <div style={{
        padding: '12px',
        borderRadius: '14px',
        background: `${color}20`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <span style={{ fontSize: '28px' }}>{icon}</span>
      </div>
      {change && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          padding: '6px 12px',
          borderRadius: '12px',
          fontSize: '13px',
          fontWeight: '600',
          background: changeType === 'positive' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
          color: changeType === 'positive' ? '#10b981' : '#ef4444'
        }}>
          <span>{changeType === 'positive' ? '↓' : '↑'}</span>
          <span>{change}</span>
        </div>
      )}
    </div>
    <div style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '8px', fontWeight: '500' }}>
      {title}
    </div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
      <span style={{ fontSize: '38px', fontWeight: '700', color: '#e2e8f0' }}>
        {value}
      </span>
      <span style={{ fontSize: '14px', color: '#64748b' }}>
        {unit}
      </span>
    </div>
    {subtext && (
      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '8px' }}>
        {subtext}
      </div>
    )}
  </div>
);

/**
 * Dashboard istatistik kartları - Modern Tasarım
 */
const StatsCards = ({ buildings }) => {
  // Toplam ESG skorunu hesapla
  const avgTotalScore = buildings.length
    ? Math.round(
        buildings.reduce((t, b) => t + calculateScores(b).percentages.total, 0) / buildings.length
      )
    : 0;

  // Toplam elektrik tüketimini hesapla (2025 yılı için)
  const totalElectricity = buildings.reduce((sum, building) => {
    if (building.electricityData && building.electricityData[2025]) {
      const yearTotal = building.electricityData[2025].reduce((s, m) => s + m.consumption, 0);
      return sum + yearTotal;
    }
    return sum;
  }, 0);

  // Toplam su tüketimini hesapla (2025 yılı için)
  const totalWater = buildings.reduce((sum, building) => {
    if (building.waterData && building.waterData[2025]) {
      const yearTotal = building.waterData[2025].reduce((s, m) => s + m.consumption, 0);
      return sum + yearTotal;
    }
    return sum;
  }, 0);

  // Toplam karbon emisyonunu hesapla (2025 yılı için)
  const totalEmissions = buildings.reduce((sum, building) => {
    if (building.emissionsData && building.emissionsData[2025]) {
      const yearTotal = building.emissionsData[2025].reduce((s, m) => s + m.emissions, 0);
      return sum + yearTotal;
    }
    return sum;
  }, 0);

  // Toplam alan
  const totalArea = buildings.reduce((t, b) => t + (b.area || 0), 0);

  return (
    <div style={{
      padding: '24px',
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '20px'
    }}>
      <KPICard
        title="Toplam Karbon Emisyonu"
        value={totalEmissions.toFixed(0)}
        unit="tCO₂e"
        change="12.5%"
        changeType="positive"
        icon="🌿"
        color="#10b981"
        subtext="Geçen yıla göre azalma"
      />
      <KPICard
        title="Enerji Tüketimi"
        value={(totalElectricity / 1000000).toFixed(2)}
        unit="GWh"
        change="9.3%"
        changeType="positive"
        icon="⚡"
        color="#f59e0b"
        subtext={`kWh/m² = ${totalArea > 0 ? (totalElectricity / totalArea).toFixed(1) : '0'}`}
      />
      <KPICard
        title="Su Kullanımı"
        value={(totalWater / 1000).toFixed(1)}
        unit="bin m³"
        change="10.2%"
        changeType="positive"
        icon="💧"
        color="#3b82f6"
        subtext={`L/m² = ${totalArea > 0 ? ((totalWater * 1000) / totalArea).toFixed(0) : '0'}`}
      />
      <KPICard
        title="Ortalama ESG Skoru"
        value={avgTotalScore}
        unit="%"
        change="8%"
        changeType="positive"
        icon="📊"
        color="#8b5cf6"
        subtext={`${buildings.length} bina • ${totalArea.toLocaleString()} m²`}
      />
    </div>
  );
};

export default StatsCards;
