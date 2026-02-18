import React from 'react';

/**
 * SVG Gauge Chart Komponenti
 * U-değeri ve performans göstergesi için kullanılır
 */
const GaugeChart = ({
  value,
  min = 0,
  max = 6,
  thresholds = [
    { value: 1.0, color: '#1B5E20', label: 'Mükemmel' },
    { value: 1.4, color: '#28a745', label: 'Çok İyi' },
    { value: 2.0, color: '#8bc34a', label: 'İyi' },
    { value: 2.8, color: '#ffc107', label: 'Orta' },
    { value: 4.0, color: '#ff9800', label: 'Düşük' },
    { value: 6.0, color: '#dc3545', label: 'Çok Düşük' }
  ],
  unit = 'W/m²K',
  size = 200,
  strokeWidth = 20,
  showValue = true,
  showLabel = true,
  climateRequirement = null,
  title = ''
}) => {
  // Gauge hesaplamaları
  const radius = (size - strokeWidth) / 2;
  const centerX = size / 2;
  const centerY = size / 2;

  // Arc için başlangıç ve bitiş açıları (aşağıdan başlayıp yarım daire)
  const startAngle = 180;
  const endAngle = 0;
  const totalAngle = startAngle - endAngle;

  // Değeri açıya dönüştür
  const clampedValue = Math.min(Math.max(value, min), max);
  const valueRatio = (clampedValue - min) / (max - min);
  const valueAngle = startAngle - (valueRatio * totalAngle);

  // Mevcut değer için renk bul
  const getCurrentColor = () => {
    for (const threshold of thresholds) {
      if (value <= threshold.value) {
        return threshold.color;
      }
    }
    return thresholds[thresholds.length - 1].color;
  };

  // Mevcut değer için label bul
  const getCurrentLabel = () => {
    for (const threshold of thresholds) {
      if (value <= threshold.value) {
        return threshold.label;
      }
    }
    return thresholds[thresholds.length - 1].label;
  };

  // Arc path oluştur
  const createArc = (startAng, endAng, r) => {
    const startRad = (startAng * Math.PI) / 180;
    const endRad = (endAng * Math.PI) / 180;

    const x1 = centerX + r * Math.cos(startRad);
    const y1 = centerY - r * Math.sin(startRad);
    const x2 = centerX + r * Math.cos(endRad);
    const y2 = centerY - r * Math.sin(endRad);

    const largeArcFlag = Math.abs(endAng - startAng) > 180 ? 1 : 0;
    const sweepFlag = endAng > startAng ? 0 : 1;

    return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArcFlag} ${sweepFlag} ${x2} ${y2}`;
  };

  // İğne pozisyonu hesapla
  const needleLength = radius - 10;
  const needleAngleRad = (valueAngle * Math.PI) / 180;
  const needleX = centerX + needleLength * Math.cos(needleAngleRad);
  const needleY = centerY - needleLength * Math.sin(needleAngleRad);

  // İklim bölgesi gereksinim çizgisi pozisyonu
  let requirementAngle = null;
  let requirementX = null;
  let requirementY = null;
  if (climateRequirement !== null) {
    const reqRatio = (climateRequirement - min) / (max - min);
    requirementAngle = startAngle - (reqRatio * totalAngle);
    const reqRad = (requirementAngle * Math.PI) / 180;
    requirementX = centerX + (radius + 5) * Math.cos(reqRad);
    requirementY = centerY - (radius + 5) * Math.sin(reqRad);
  }

  const currentColor = getCurrentColor();
  const currentLabel = getCurrentLabel();
  const isCompliant = climateRequirement ? value <= climateRequirement : null;

  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '10px'
    },
    title: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#e2e8f0',
      marginBottom: '10px'
    },
    svg: {
      overflow: 'visible'
    },
    valueText: {
      fontSize: '28px',
      fontWeight: 'bold',
      fill: currentColor
    },
    unitText: {
      fontSize: '12px',
      fill: '#94a3b8'
    },
    labelText: {
      fontSize: '14px',
      fontWeight: '600',
      fill: currentColor
    },
    complianceBadge: {
      marginTop: '10px',
      padding: '6px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '600',
      backgroundColor: isCompliant ? 'rgba(40, 167, 69, 0.2)' : 'rgba(220, 53, 69, 0.2)',
      color: isCompliant ? '#28a745' : '#dc3545',
      border: `1px solid ${isCompliant ? '#28a745' : '#dc3545'}`
    },
    legend: {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: '8px',
      marginTop: '15px'
    },
    legendItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      fontSize: '10px',
      color: '#94a3b8'
    },
    legendDot: {
      width: '8px',
      height: '8px',
      borderRadius: '50%'
    }
  };

  return (
    <div style={styles.container}>
      {title && <div style={styles.title}>{title}</div>}

      <svg width={size} height={size / 2 + 40} style={styles.svg}>
        {/* Arka plan arc segmentleri */}
        {thresholds.map((threshold, index) => {
          const prevValue = index === 0 ? min : thresholds[index - 1].value;
          const startRatio = (prevValue - min) / (max - min);
          const endRatio = (threshold.value - min) / (max - min);
          const segStartAngle = startAngle - (startRatio * totalAngle);
          const segEndAngle = startAngle - (endRatio * totalAngle);

          return (
            <path
              key={index}
              d={createArc(segStartAngle, segEndAngle, radius)}
              fill="none"
              stroke={threshold.color}
              strokeWidth={strokeWidth}
              opacity={0.3}
            />
          );
        })}

        {/* Değer arc'ı */}
        <path
          d={createArc(startAngle, valueAngle, radius)}
          fill="none"
          stroke={currentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* İklim bölgesi gereksinim işareti */}
        {climateRequirement !== null && (
          <>
            <line
              x1={centerX + (radius - strokeWidth/2 - 5) * Math.cos((requirementAngle * Math.PI) / 180)}
              y1={centerY - (radius - strokeWidth/2 - 5) * Math.sin((requirementAngle * Math.PI) / 180)}
              x2={centerX + (radius + strokeWidth/2 + 5) * Math.cos((requirementAngle * Math.PI) / 180)}
              y2={centerY - (radius + strokeWidth/2 + 5) * Math.sin((requirementAngle * Math.PI) / 180)}
              stroke="#ffffff"
              strokeWidth={3}
            />
            <text
              x={requirementX}
              y={requirementY - 10}
              textAnchor="middle"
              fontSize="10"
              fill="#ffffff"
            >
              Limit: {climateRequirement}
            </text>
          </>
        )}

        {/* İğne */}
        <line
          x1={centerX}
          y1={centerY}
          x2={needleX}
          y2={needleY}
          stroke={currentColor}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <circle cx={centerX} cy={centerY} r={8} fill={currentColor} />
        <circle cx={centerX} cy={centerY} r={4} fill="#1e293b" />

        {/* Değer gösterimi */}
        {showValue && (
          <>
            <text
              x={centerX}
              y={centerY + 30}
              textAnchor="middle"
              style={styles.valueText}
            >
              {typeof value === 'number' ? value.toFixed(2) : value}
            </text>
            <text
              x={centerX}
              y={centerY + 45}
              textAnchor="middle"
              style={styles.unitText}
            >
              {unit}
            </text>
          </>
        )}

        {/* Etiket */}
        {showLabel && (
          <text
            x={centerX}
            y={centerY + 65}
            textAnchor="middle"
            style={styles.labelText}
          >
            {currentLabel}
          </text>
        )}

        {/* Min/Max değerleri */}
        <text x={strokeWidth} y={centerY + 15} fontSize="10" fill="#64748b">
          {min}
        </text>
        <text x={size - strokeWidth} y={centerY + 15} fontSize="10" fill="#64748b" textAnchor="end">
          {max}
        </text>
      </svg>

      {/* İklim bölgesi uyumluluk */}
      {climateRequirement !== null && (
        <div style={styles.complianceBadge}>
          {isCompliant ? '✓ İklim Bölgesi Gereksinimini Karşılıyor' : '✗ İklim Bölgesi Gereksinimini Karşılamıyor'}
        </div>
      )}

      {/* Efsane */}
      <div style={styles.legend}>
        {thresholds.map((threshold, index) => (
          <div key={index} style={styles.legendItem}>
            <div style={{ ...styles.legendDot, backgroundColor: threshold.color }}></div>
            <span>≤{threshold.value}: {threshold.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GaugeChart;
