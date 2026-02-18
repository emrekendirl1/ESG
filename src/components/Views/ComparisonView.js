import React from 'react';
import ComparisonTable from '../Charts/ComparisonTable';

/**
 * Detaylı Kıyaslama görünümü
 */
const ComparisonView = ({ buildings }) => {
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
          📋 Detaylı Kıyaslama Tablosu
        </h1>
        <p style={{
          fontSize: '14px',
          color: '#94a3b8',
          margin: 0
        }}>
          Tüm binaların ESG kategorilerine göre detaylı performans karşılaştırması
        </p>
      </div>

      {/* Comparison Table */}
      <ComparisonTable buildings={buildings} />
    </div>
  );
};

export default ComparisonView;
