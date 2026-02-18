import React, { useState } from 'react';
import { calculateScores, getScoreColor, getScoreLevel, getLevelColor, getBuildingIcon } from '../../utils/scoreCalculations';

const ComparisonTable = ({ buildings }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const sortedBuildings = [...buildings].sort(
    (a, b) => calculateScores(b).percentages.total - calculateScores(a).percentages.total
  );

  // Pagination hesaplamaları
  const totalPages = Math.ceil(sortedBuildings.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentBuildings = sortedBuildings.slice(startIndex, endIndex);

  const highest = sortedBuildings[0];
  const lowest = sortedBuildings[sortedBuildings.length - 1];
  const diff = buildings.length >= 2
    ? Math.abs(
        calculateScores(highest).percentages.total - calculateScores(lowest).percentages.total
      )
    : 0;

  return (
    <div style={{
      padding: '24px',
      borderRadius: '16px',
      border: '1px solid rgba(255,255,255,0.1)',
      background: 'rgba(255,255,255,0.03)'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px'
      }}>
        <h3 style={{
          margin: 0,
          fontSize: '16px',
          color: '#e2e8f0',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          📈 Detaylı Kıyaslama Tablosu
        </h3>
        {totalPages > 1 && (
          <div style={{ fontSize: '12px', color: '#94a3b8' }}>
            {startIndex + 1}-{Math.min(endIndex, sortedBuildings.length)} / {sortedBuildings.length}
          </div>
        )}
      </div>
      <div style={{ overflowX: 'auto', minHeight: '480px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <th style={{ padding: '10px 8px', textAlign: 'left', color: '#94a3b8', fontWeight: '500' }}>Bina</th>
              <th style={{ padding: '10px 8px', textAlign: 'center', color: '#10b981', fontWeight: '500' }}>🌿 Çev.</th>
              <th style={{ padding: '10px 8px', textAlign: 'center', color: '#8b5cf6', fontWeight: '500' }}>👥 Sos.</th>
              <th style={{ padding: '10px 8px', textAlign: 'center', color: '#f59e0b', fontWeight: '500' }}>⚖️ Yön.</th>
              <th style={{ padding: '10px 8px', textAlign: 'center', color: '#e2e8f0', fontWeight: '500' }}>Toplam</th>
              <th style={{ padding: '10px 8px', textAlign: 'center', color: '#94a3b8', fontWeight: '500' }}>Seviye</th>
            </tr>
          </thead>
          <tbody>
            {currentBuildings.map(building => {
              const { percentages } = calculateScores(building);
              const level = getScoreLevel(percentages.total);
              const levelColor = getLevelColor(level);

              return (
                <tr key={building.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '12px 8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '18px' }}>{getBuildingIcon(building.type)}</span>
                    <span style={{ color: '#e2e8f0' }}>{building.name}</span>
                  </td>
                  <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      background: '#10b98120',
                      color: '#10b981',
                      fontWeight: '600'
                    }}>
                      {percentages.ÇEVRESEL}%
                    </span>
                  </td>
                  <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      background: '#8b5cf620',
                      color: '#8b5cf6',
                      fontWeight: '600'
                    }}>
                      {percentages.SOSYAL}%
                    </span>
                  </td>
                  <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                    <span style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      background: '#f59e0b20',
                      color: '#f59e0b',
                      fontWeight: '600'
                    }}>
                      {percentages.YÖNETİŞİM}%
                    </span>
                  </td>
                  <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                    <span style={{
                      fontSize: '15px',
                      fontWeight: 'bold',
                      color: getScoreColor(percentages.total)
                    }}>
                      {percentages.total}%
                    </span>
                  </td>
                  <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '6px',
                      background: `${levelColor}25`,
                      color: levelColor,
                      fontWeight: 'bold',
                      fontSize: '14px'
                    }}>
                      {level}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '6px',
          marginTop: '16px',
          marginBottom: '16px'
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

      {/* Performance Summary */}
      <div style={{
        padding: '12px',
        borderRadius: '8px',
        background: 'rgba(255,255,255,0.05)',
        display: 'flex',
        justifyContent: 'space-around'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: '#64748b' }}>En Yüksek</div>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#10b981' }}>
            {highest?.name || '-'}
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: '#64748b' }}>En Düşük</div>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#f97316' }}>
            {lowest?.name || '-'}
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: '#64748b' }}>Fark</div>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#94a3b8' }}>
            {buildings.length >= 2 ? `${diff}%` : '-'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComparisonTable;
