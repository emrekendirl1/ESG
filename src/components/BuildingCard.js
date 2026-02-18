import React, { useMemo } from 'react';
import { calculateScores, getScoreColor, getBuildingIcon, calculateAdvancedESGScore } from '../utils/scoreCalculations';
import { esgParameters } from '../constants/esgData';

/**
 * Bina kartı komponenti - Dashboard'da gösterilir
 */
const BuildingCard = ({ building, index, onView, onEdit, onDelete }) => {
  const { percentages } = calculateScores(building);
  const frontendScore = useMemo(() => calculateAdvancedESGScore(building), [building]);

  // Backend ESG skorları varsa kullan
  const advScore = useMemo(() => {
    if (building.overallScore != null) {
      return {
        ...frontendScore,
        overallScore: Math.round(building.overallScore * 10) / 10,
        overallGrade: building.overallGrade || frontendScore.overallGrade,
        overallColor: getScoreColor(building.overallScore),
      };
    }
    return frontendScore;
  }, [building, frontendScore]);

  return (
    <div
      style={{
        padding: '20px',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.03)',
        transition: 'all 0.2s',
        position: 'relative'
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* Sıra Numarası Badge */}
      <div
        style={{
          position: 'absolute',
          top: '-10px',
          left: '-10px',
          width: '28px',
          height: '28px',
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.1)',
          border: '1px solid rgba(255,255,255,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '12px',
          fontWeight: 'bold'
        }}
      >
        {index + 1}
      </div>

      {/* Üst Kısım: Bina Bilgileri ve İşlemler */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
        {/* Bina Bilgileri */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            cursor: 'pointer',
            flex: 1
          }}
          onClick={onView}
        >
          <span style={{ fontSize: '36px' }}>{getBuildingIcon(building.type)}</span>
          <div>
            <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '600' }}>
              {building.name}
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#94a3b8' }}>
              {building.type} • {building.area?.toLocaleString()} m² • {building.year}
            </p>
          </div>
        </div>

        {/* Sağ Taraf: Skor ve İşlem Butonları */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
          <div
            style={{
              padding: '6px 12px',
              borderRadius: '12px',
              background: `${advScore.overallColor}25`,
              color: advScore.overallColor,
              border: `1px solid ${advScore.overallColor}40`,
              display: 'flex', alignItems: 'center', gap: '8px'
            }}
          >
            <span style={{ fontSize: '18px', fontWeight: 'bold' }}>{advScore.overallScore}</span>
            <span style={{ fontSize: '12px', fontWeight: '600', opacity: 0.8 }}>{advScore.overallGrade}</span>
          </div>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button
              onClick={onEdit}
              style={{
                padding: '6px 10px',
                borderRadius: '8px',
                border: 'none',
                background: 'rgba(255,255,255,0.1)',
                cursor: 'pointer',
                fontSize: '13px'
              }}
              title="Düzenle"
            >
              ✏️
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm('Bu binayı silmek istediğinize emin misiniz?')) {
                  onDelete();
                }
              }}
              style={{
                padding: '6px 10px',
                borderRadius: '8px',
                border: 'none',
                background: 'rgba(239,68,68,0.2)',
                cursor: 'pointer',
                fontSize: '13px'
              }}
              title="Sil"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>

      {/* Alt Kısım: ESG Kategori Skorları */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '12px',
          cursor: 'pointer'
        }}
        onClick={onView}
      >
        {Object.entries(esgParameters).map(([name, section]) => {
          const secData = advScore.sections[name];
          return (
            <div
              key={name}
              style={{
                textAlign: 'center',
                padding: '12px',
                borderRadius: '10px',
                background: `${section.color}10`
              }}
            >
              <div style={{ fontSize: '20px', marginBottom: '4px' }}>{section.icon}</div>
              <div style={{ fontSize: '18px', fontWeight: '700', color: section.color }}>
                {secData?.percentage || 0}%
              </div>
              <div style={{ fontSize: '10px', color: section.color, fontWeight: '600', marginTop: '2px' }}>
                {secData?.grade || '-'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BuildingCard;
