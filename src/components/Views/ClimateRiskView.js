import React, { useState, useMemo } from 'react';
import { ensureClimateRiskData, riskCategories, getRiskColor, getRiskBubbles } from '../../utils/climateRiskData';
import { buildingTypes } from '../../constants/esgData';

/**
 * İklim Riski Analiz Görünümü
 * Binaların iklim risk maruziyetlerini analiz eder
 */
const ClimateRiskView = ({ buildings }) => {
  const [selectedBuildingType, setSelectedBuildingType] = useState('all');
  const [selectedRiskCategory, setSelectedRiskCategory] = useState('all');
  const [riskScoreRange, setRiskScoreRange] = useState([0, 100]);

  // Tüm binalara iklim riski verisi ekle
  const buildingsWithRisk = useMemo(() => {
    return buildings.map(b => ensureClimateRiskData(b));
  }, [buildings]);

  // Filtrelenmiş binalar
  const filteredBuildings = useMemo(() => {
    return buildingsWithRisk.filter(building => {
      if (!building.climateRiskData?.risks) return false;

      // Tip filtresi
      if (selectedBuildingType !== 'all' && building.type !== selectedBuildingType) {
        return false;
      }

      // Risk kategorisi ve puan filtresi
      if (selectedRiskCategory !== 'all') {
        const score = building.climateRiskData.risks[selectedRiskCategory] || 0;
        if (score < riskScoreRange[0] || score > riskScoreRange[1]) {
          return false;
        }
      } else {
        // Genel risk skoru filtresi
        const overall = building.climateRiskData.overall || 0;
        if (overall < riskScoreRange[0] || overall > riskScoreRange[1]) {
          return false;
        }
      }

      return true;
    });
  }, [buildingsWithRisk, selectedBuildingType, selectedRiskCategory, riskScoreRange]);

  // Genel risk dağılımı hesapla (tüm binalar için ortalama)
  const overallRiskDistribution = useMemo(() => {
    const distribution = {};
    Object.keys(riskCategories).forEach(key => {
      const avgScore = filteredBuildings.reduce((sum, b) =>
        sum + (b.climateRiskData?.risks?.[key] || 0), 0
      ) / (filteredBuildings.length || 1);
      distribution[key] = Math.round(avgScore);
    });
    return distribution;
  }, [filteredBuildings]);

  // Minimum ve maksimum risk maruziyeti olan binalar
  const { minRiskBuildings, maxRiskBuildings } = useMemo(() => {
    const sorted = [...filteredBuildings].sort((a, b) =>
      (a.climateRiskData?.overall || 0) - (b.climateRiskData?.overall || 0)
    );
    return {
      minRiskBuildings: sorted.slice(0, 5),
      maxRiskBuildings: sorted.slice(-5).reverse()
    };
  }, [filteredBuildings]);

  // Donut chart çizimi
  const renderRiskChart = () => {
    const total = Object.values(overallRiskDistribution).reduce((sum, val) => sum + val, 0);
    if (total === 0) {
      return (
        <svg viewBox="0 0 200 200" style={{ width: '100%', maxWidth: '320px', height: 'auto' }}>
          <circle cx="100" cy="100" r="85" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="30" />
          <circle cx="100" cy="100" r="45" fill="#1e293b" />
          <text x="100" y="105" textAnchor="middle" fill="#94a3b8" fontSize="12">Veri yok</text>
        </svg>
      );
    }

    let currentAngle = 0;
    // Ortalama risk skoru
    const avgScore = Math.round(total / Object.keys(overallRiskDistribution).length);

    return (
      <svg viewBox="0 0 200 200" style={{ width: '100%', maxWidth: '320px', height: 'auto' }}>
        {/* Arka plan çemberleri */}
        <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
        <circle cx="100" cy="100" r="70" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
        <circle cx="100" cy="100" r="50" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />

        {/* Risk kategorileri için dilimler - total'e göre normalize */}
        {Object.entries(riskCategories).map(([key, category]) => {
          const score = overallRiskDistribution[key];
          const angle = (score / total) * 360;

          if (angle < 0.5) {
            currentAngle += angle;
            return null;
          }

          const startAngle = currentAngle;
          const endAngle = currentAngle + angle;

          // Polar to cartesian conversion
          const startRad = (startAngle - 90) * Math.PI / 180;
          const endRad = (endAngle - 90) * Math.PI / 180;

          const innerRadius = 55;
          const outerRadius = 85;

          const x1 = 100 + innerRadius * Math.cos(startRad);
          const y1 = 100 + innerRadius * Math.sin(startRad);
          const x2 = 100 + outerRadius * Math.cos(startRad);
          const y2 = 100 + outerRadius * Math.sin(startRad);
          const x3 = 100 + outerRadius * Math.cos(endRad);
          const y3 = 100 + outerRadius * Math.sin(endRad);
          const x4 = 100 + innerRadius * Math.cos(endRad);
          const y4 = 100 + innerRadius * Math.sin(endRad);

          const largeArc = angle > 180 ? 1 : 0;

          const pathData = [
            `M ${x1} ${y1}`,
            `L ${x2} ${y2}`,
            `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x3} ${y3}`,
            `L ${x4} ${y4}`,
            `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x1} ${y1}`,
            'Z'
          ].join(' ');

          currentAngle = endAngle;

          return (
            <path
              key={key}
              d={pathData}
              fill={category.color}
              opacity="0.8"
              stroke="rgba(15,23,42,0.5)"
              strokeWidth="1"
            />
          );
        })}

        {/* Merkez alan */}
        <circle cx="100" cy="100" r="45" fill="#1e293b" />
        <text x="100" y="96" textAnchor="middle" fill="white" fontSize="20" fontWeight="700">{avgScore}</text>
        <text x="100" y="112" textAnchor="middle" fill="#94a3b8" fontSize="10">Ort. Risk</text>
      </svg>
    );
  };

  // Risk bubble gösterimi
  const renderRiskBubbles = (score) => {
    const filled = getRiskBubbles(score);
    const color = getRiskColor(score);

    return (
      <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
        {[1, 2, 3, 4].map(i => (
          <div
            key={i}
            style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: i <= filled ? color : '#e2e8f0',
              border: `1px solid ${i <= filled ? color : '#cbd5e1'}`
            }}
          />
        ))}
      </div>
    );
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      color: 'white',
      padding: '24px'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', margin: '0 0 8px 0', fontWeight: '700' }}>
          🌍 İklim Riski Analizi
        </h1>
        <p style={{ color: '#94a3b8', margin: 0 }}>
          Binaların iklim değişikliği kaynaklı risk maruziyetlerini inceleyin
        </p>
      </div>

      {/* Filtreler */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '16px',
        marginBottom: '32px',
        padding: '24px',
        background: 'rgba(255,255,255,0.05)',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.1)'
      }}>
        {/* Ana Tip */}
        <div>
          <label style={{ display: 'block', fontSize: '14px', color: '#94a3b8', marginBottom: '8px' }}>
            Ana Tip
          </label>
          <select
            value={selectedBuildingType}
            onChange={(e) => setSelectedBuildingType(e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.1)',
              color: 'white',
              fontSize: '14px'
            }}
          >
            <option value="all" style={{ background: '#1e293b' }}>Tüm Mülk Türleri</option>
            {buildingTypes.map(type => (
              <option key={type.value} value={type.value} style={{ background: '#1e293b' }}>
                {type.icon} {type.value}
              </option>
            ))}
          </select>
        </div>

        {/* Risk Kategorisi */}
        <div>
          <label style={{ display: 'block', fontSize: '14px', color: '#94a3b8', marginBottom: '8px' }}>
            Risk Kategorisi
          </label>
          <select
            value={selectedRiskCategory}
            onChange={(e) => setSelectedRiskCategory(e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.1)',
              color: 'white',
              fontSize: '14px'
            }}
          >
            <option value="all" style={{ background: '#1e293b' }}>Tüm Risk Kategorileri</option>
            {Object.entries(riskCategories).map(([key, cat]) => (
              <option key={key} value={key} style={{ background: '#1e293b' }}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Risk Puanı */}
        <div>
          <label style={{ display: 'block', fontSize: '14px', color: '#94a3b8', marginBottom: '8px' }}>
            Risk Puanı: {riskScoreRange[0]} - {riskScoreRange[1]}
          </label>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <input
              type="range"
              min="0"
              max="100"
              value={riskScoreRange[0]}
              onChange={(e) => setRiskScoreRange([Number(e.target.value), riskScoreRange[1]])}
              style={{ flex: 1 }}
            />
            <input
              type="range"
              min="0"
              max="100"
              value={riskScoreRange[1]}
              onChange={(e) => setRiskScoreRange([riskScoreRange[0], Number(e.target.value)])}
              style={{ flex: 1 }}
            />
          </div>
        </div>
      </div>

      {/* Ana İçerik */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>

        {/* Sol: Chart ve Legend */}
        <div style={{
          padding: '24px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>
            Genel Fiziksel Risk Maruziyeti
          </h2>

          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
            {renderRiskChart()}
          </div>

          {/* Legend */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {Object.entries(riskCategories).map(([key, category]) => (
              <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '40px',
                  height: '28px',
                  borderRadius: '6px',
                  background: category.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'white'
                }}>
                  {overallRiskDistribution[key]}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '13px', color: '#e2e8f0' }}>{category.name}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sağ: Min/Max Tablolar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Minimum Risk */}
          <div style={{
            padding: '24px',
            background: 'rgba(255,255,255,0.05)',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', margin: 0 }}>Minimum Risk Maruziyeti</h3>
              <span style={{ fontSize: '14px', color: '#94a3b8' }}>Skor</span>
            </div>
            {minRiskBuildings.map((building, idx) => (
              <div key={building.id} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px',
                marginBottom: '8px',
                background: 'rgba(255,255,255,0.03)',
                borderRadius: '8px',
                borderLeft: `3px solid ${getRiskColor(building.climateRiskData?.overall || 0)}`
              }}>
                <span style={{ fontSize: '14px' }}>{building.name}</span>
                <span style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  color: getRiskColor(building.climateRiskData?.overall || 0)
                }}>
                  {building.climateRiskData?.overall || 0}
                </span>
              </div>
            ))}
          </div>

          {/* Maximum Risk */}
          <div style={{
            padding: '24px',
            background: 'rgba(255,255,255,0.05)',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '16px', margin: 0 }}>Maksimum Risk Maruziyeti</h3>
              <span style={{ fontSize: '14px', color: '#94a3b8' }}>Skor</span>
            </div>
            {maxRiskBuildings.map((building, idx) => (
              <div key={building.id} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px',
                marginBottom: '8px',
                background: 'rgba(255,255,255,0.03)',
                borderRadius: '8px',
                borderLeft: `3px solid ${getRiskColor(building.climateRiskData?.overall || 0)}`
              }}>
                <span style={{ fontSize: '14px' }}>{building.name}</span>
                <span style={{
                  fontSize: '18px',
                  fontWeight: '700',
                  color: getRiskColor(building.climateRiskData?.overall || 0)
                }}>
                  {building.climateRiskData?.overall || 0}
                </span>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* Site Listesi Tablosu */}
      <div style={{
        padding: '24px',
        background: 'rgba(255,255,255,0.05)',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.1)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '20px', margin: 0 }}>
            {filteredBuildings.length} Site
          </h2>
          <div style={{ fontSize: '14px', color: '#94a3b8' }}>
            Ortalama Risk: <strong style={{ color: getRiskColor(
              filteredBuildings.reduce((sum, b) => sum + (b.climateRiskData?.overall || 0), 0) / (filteredBuildings.length || 1)
            ) }}>
              {Math.round(filteredBuildings.reduce((sum, b) => sum + (b.climateRiskData?.overall || 0), 0) / (filteredBuildings.length || 1))}
            </strong>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '13px'
          }}>
            <thead>
              <tr style={{ borderBottom: '2px solid rgba(255,255,255,0.1)' }}>
                <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8', fontWeight: '600' }}>Site</th>
                <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8', fontWeight: '600' }}>Adres</th>
                <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8', fontWeight: '600' }}>Tip</th>
                <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontWeight: '600' }}>Ortalama<br/>Risk</th>
                {Object.entries(riskCategories).slice(0, 6).map(([key, cat]) => (
                  <th key={key} style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontWeight: '600', minWidth: '80px' }}>
                    {cat.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredBuildings.map((building, idx) => (
                <tr key={building.id} style={{
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                  background: idx % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent'
                }}>
                  <td style={{ padding: '12px', fontWeight: '600' }}>{building.name}</td>
                  <td style={{ padding: '12px', color: '#94a3b8' }}>{building.address}</td>
                  <td style={{ padding: '12px', color: '#94a3b8' }}>{building.type}</td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                      <span style={{
                        fontSize: '16px',
                        fontWeight: '700',
                        color: getRiskColor(building.climateRiskData?.overall || 0)
                      }}>
                        {building.climateRiskData?.overall || 0}
                      </span>
                      {renderRiskBubbles(building.climateRiskData?.overall || 0)}
                    </div>
                  </td>
                  {Object.keys(riskCategories).slice(0, 6).map(key => {
                    const score = building.climateRiskData?.risks?.[key] || 0;
                    return (
                      <td key={key} style={{ padding: '12px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                          <span style={{
                            fontSize: '14px',
                            fontWeight: '600',
                            color: getRiskColor(score)
                          }}>
                            {score}
                          </span>
                          {renderRiskBubbles(score)}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ClimateRiskView;
