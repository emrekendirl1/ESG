import React from 'react';
import BarChart from '../Charts/BarChart';
import RadarChart from '../Charts/RadarChart';
import DonutChart from '../Charts/DonutChart';
import ComparisonTable from '../Charts/ComparisonTable';

/**
 * Grafik ve karşılaştırma bölümü
 */
const ChartsSection = ({ buildings }) => {
  return (
    <div style={{ padding: '0 24px 24px' }}>
      {/* Radar ve Donut yan yana */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        <RadarChart buildings={buildings} />
        <DonutChart buildings={buildings} />
      </div>

      {/* Bar Chart ve Comparison Table yan yana */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <BarChart buildings={buildings} />
        <ComparisonTable buildings={buildings} />
      </div>
    </div>
  );
};

export default ChartsSection;
