import React, { useState } from 'react';
import { calculateScores, getScoreColor, getScoreLevel, getLevelColor, getBuildingIcon } from '../../utils/scoreCalculations';

const BarChart = ({ buildings }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [hoveredId, setHoveredId] = useState(null);
  const itemsPerPage = 10;

  const sortedBuildings = [...buildings].sort(
    (a, b) => calculateScores(b).percentages.total - calculateScores(a).percentages.total
  );

  // Pagination hesaplamaları
  const totalPages = Math.ceil(sortedBuildings.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentBuildings = sortedBuildings.slice(startIndex, endIndex);

  return (
    <div style={{
      padding: '24px',
      borderRadius: '16px',
      border: '1px solid rgba(255,255,255,0.1)',
      background: 'rgba(255,255,255,0.03)',
      backdropFilter: 'blur(10px)'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px'
      }}>
        <h3 style={{
          margin: 0,
          fontSize: '16px',
          color: '#e2e8f0',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          📊 Bina ESG Skor Karşılaştırması
        </h3>
        {totalPages > 1 && (
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>
            {startIndex + 1}-{Math.min(endIndex, sortedBuildings.length)} / {sortedBuildings.length}
          </div>
        )}
      </div>

      {/* Legend */}
      <div style={{
        display: 'flex',
        gap: '16px',
        marginBottom: '16px',
        padding: '12px',
        borderRadius: '8px',
        background: 'rgba(255,255,255,0.03)',
        fontSize: '11px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#10b981' }} />
          <span style={{ color: '#94a3b8' }}>Çevresel</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#8b5cf6' }} />
          <span style={{ color: '#94a3b8' }}>Sosyal</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#f59e0b' }} />
          <span style={{ color: '#94a3b8' }}>Yönetişim</span>
        </div>
      </div>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        marginBottom: '16px',
        minHeight: '540px'
      }}>
        {currentBuildings.map((building, idx) => {
          const { percentages } = calculateScores(building);
          const level = getScoreLevel(percentages.total);
          const levelColor = getLevelColor(level);
          const isHovered = hoveredId === building.id;

          return (
            <div
              key={building.id}
              onMouseEnter={() => setHoveredId(building.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px',
                borderRadius: '10px',
                background: isHovered ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.02)',
                border: `1px solid ${isHovered ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.05)'}`,
                transition: 'all 0.2s ease',
                cursor: 'pointer',
                transform: isHovered ? 'translateX(4px)' : 'translateX(0)'
              }}
            >
              {/* Rank */}
              <div style={{
                minWidth: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                fontSize: '13px',
                fontWeight: '700',
                color: 'white'
              }}>
                #{startIndex + idx + 1}
              </div>

              {/* Building Icon */}
              <div style={{ fontSize: '24px' }}>
                {getBuildingIcon(building.type)}
              </div>

              {/* Building Name */}
              <div style={{
                minWidth: '160px',
                maxWidth: '160px'
              }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#e2e8f0',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {building.name}
                </div>
                <div style={{
                  fontSize: '11px',
                  color: '#64748b',
                  marginTop: '2px'
                }}>
                  {building.type} • {building.area?.toLocaleString()} m²
                </div>
              </div>

              {/* Stacked Bar Chart */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {/* Main Bar - Stacked */}
                <div style={{
                  height: '32px',
                  background: 'rgba(255,255,255,0.05)',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  position: 'relative',
                  display: 'flex'
                }}>
                  {/* Çevresel */}
                  <div style={{
                    width: `${(percentages.ÇEVRESEL / 100) * (percentages.total)}%`,
                    background: 'linear-gradient(90deg, #10b981, #059669)',
                    transition: 'width 0.5s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {percentages.ÇEVRESEL > 10 && (
                      <span style={{ fontSize: '11px', fontWeight: '600', color: 'white' }}>
                        {percentages.ÇEVRESEL}%
                      </span>
                    )}
                  </div>
                  {/* Sosyal */}
                  <div style={{
                    width: `${(percentages.SOSYAL / 100) * (percentages.total)}%`,
                    background: 'linear-gradient(90deg, #8b5cf6, #7c3aed)',
                    transition: 'width 0.5s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {percentages.SOSYAL > 10 && (
                      <span style={{ fontSize: '11px', fontWeight: '600', color: 'white' }}>
                        {percentages.SOSYAL}%
                      </span>
                    )}
                  </div>
                  {/* Yönetişim */}
                  <div style={{
                    width: `${(percentages.YÖNETİŞİM / 100) * (percentages.total)}%`,
                    background: 'linear-gradient(90deg, #f59e0b, #d97706)',
                    transition: 'width 0.5s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {percentages.YÖNETİŞİM > 10 && (
                      <span style={{ fontSize: '11px', fontWeight: '600', color: 'white' }}>
                        {percentages.YÖNETİŞİM}%
                      </span>
                    )}
                  </div>
                </div>

                {/* Detail scores when hovered */}
                {isHovered && (
                  <div style={{
                    display: 'flex',
                    gap: '8px',
                    fontSize: '11px',
                    animation: 'fadeIn 0.2s ease'
                  }}>
                    <div style={{ color: '#10b981' }}>
                      🌿 {percentages.ÇEVRESEL}%
                    </div>
                    <div style={{ color: '#8b5cf6' }}>
                      👥 {percentages.SOSYAL}%
                    </div>
                    <div style={{ color: '#f59e0b' }}>
                      ⚖️ {percentages.YÖNETİŞİM}%
                    </div>
                  </div>
                )}
              </div>

              {/* Total Score */}
              <div style={{
                minWidth: '70px',
                textAlign: 'center'
              }}>
                <div style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: getScoreColor(percentages.total)
                }}>
                  {percentages.total}%
                </div>
                <div style={{
                  fontSize: '10px',
                  color: '#64748b',
                  marginTop: '2px'
                }}>
                  TOPLAM
                </div>
              </div>

              {/* Level Badge */}
              <div style={{
                minWidth: '50px',
                padding: '6px 12px',
                borderRadius: '8px',
                background: `${levelColor}25`,
                border: `1px solid ${levelColor}50`,
                textAlign: 'center'
              }}>
                <div style={{
                  fontSize: '16px',
                  fontWeight: '700',
                  color: levelColor
                }}>
                  {level}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '6px',
          marginTop: '16px'
        }}>
          {/* Previous Button */}
          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              background: currentPage === 1 ? 'rgba(255,255,255,0.05)' : 'rgba(16,185,129,0.15)',
              color: currentPage === 1 ? '#64748b' : '#10b981',
              cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
              fontWeight: '600',
              fontSize: '12px'
            }}
          >
            ←
          </button>

          {/* Page Numbers */}
          {[...Array(totalPages)].map((_, index) => {
            const pageNum = index + 1;
            const isActive = pageNum === currentPage;
            return (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '6px',
                  border: 'none',
                  background: isActive
                    ? 'linear-gradient(135deg, #10b981, #059669)'
                    : 'rgba(255,255,255,0.05)',
                  color: isActive ? 'white' : '#94a3b8',
                  cursor: 'pointer',
                  fontWeight: isActive ? '700' : '600',
                  fontSize: '12px'
                }}
              >
                {pageNum}
              </button>
            );
          })}

          {/* Next Button */}
          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              background: currentPage === totalPages ? 'rgba(255,255,255,0.05)' : 'rgba(16,185,129,0.15)',
              color: currentPage === totalPages ? '#64748b' : '#10b981',
              cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
              fontWeight: '600',
              fontSize: '12px'
            }}
          >
            →
          </button>
        </div>
      )}
    </div>
  );
};

export default BarChart;
