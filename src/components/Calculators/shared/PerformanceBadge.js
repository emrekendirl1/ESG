import React from 'react';
import { getPerformanceLevel } from '../../../constants/calculatorConstants';

/**
 * Performans Rozeti Komponenti
 * Enerji performansı veya U-değeri sınıflandırması gösterir
 */
const PerformanceBadge = ({
  value,
  type = 'energy', // 'energy' veya 'uValue'
  size = 'medium', // 'small', 'medium', 'large'
  showValue = true,
  showLabel = true,
  customLabel = null,
  style = {}
}) => {
  const performance = getPerformanceLevel(value, type);

  const sizeMap = {
    small: {
      badge: { width: '40px', height: '40px', fontSize: '16px' },
      label: { fontSize: '10px' },
      value: { fontSize: '10px' }
    },
    medium: {
      badge: { width: '60px', height: '60px', fontSize: '24px' },
      label: { fontSize: '12px' },
      value: { fontSize: '12px' }
    },
    large: {
      badge: { width: '80px', height: '80px', fontSize: '32px' },
      label: { fontSize: '14px' },
      value: { fontSize: '14px' }
    }
  };

  const sizeStyles = sizeMap[size] || sizeMap.medium;

  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '8px',
      ...style
    },
    badge: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: '12px',
      backgroundColor: performance.color,
      color: '#ffffff',
      fontWeight: 'bold',
      boxShadow: `0 4px 12px ${performance.color}40`,
      ...sizeStyles.badge
    },
    label: {
      color: performance.color,
      fontWeight: '600',
      textAlign: 'center',
      ...sizeStyles.label
    },
    value: {
      color: '#94a3b8',
      textAlign: 'center',
      ...sizeStyles.value
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.badge}>
        {performance.badge}
      </div>
      {showLabel && (
        <div style={styles.label}>
          {customLabel || performance.label}
        </div>
      )}
      {showValue && value !== undefined && (
        <div style={styles.value}>
          {typeof value === 'number' ? value.toFixed(1) : value}
          {type === 'energy' ? ' kWh/m²' : ' W/m²K'}
        </div>
      )}
    </div>
  );
};

/**
 * Karşılaştırmalı Performans Rozeti
 * Mevcut ve hedef değerleri yan yana gösterir
 */
export const ComparativeBadge = ({
  currentValue,
  targetValue,
  type = 'energy',
  size = 'medium'
}) => {
  const currentPerformance = getPerformanceLevel(currentValue, type);
  const targetPerformance = getPerformanceLevel(targetValue, type);
  const improvement = currentValue - targetValue;
  const improvementPercent = ((improvement / currentValue) * 100).toFixed(0);

  const styles = {
    container: {
      display: 'flex',
      alignItems: 'center',
      gap: '20px',
      padding: '15px',
      borderRadius: '12px',
      backgroundColor: 'rgba(30, 41, 59, 0.5)'
    },
    badgeWrapper: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '4px'
    },
    label: {
      fontSize: '10px',
      color: '#94a3b8',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    arrow: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '4px'
    },
    arrowIcon: {
      fontSize: '24px',
      color: improvement > 0 ? '#28a745' : '#94a3b8'
    },
    improvementText: {
      fontSize: '12px',
      color: improvement > 0 ? '#28a745' : '#94a3b8',
      fontWeight: '600'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.badgeWrapper}>
        <span style={styles.label}>Mevcut</span>
        <PerformanceBadge value={currentValue} type={type} size={size} showLabel={false} />
      </div>

      {targetValue !== undefined && (
        <>
          <div style={styles.arrow}>
            <span style={styles.arrowIcon}>→</span>
            {improvement > 0 && (
              <span style={styles.improvementText}>
                %{improvementPercent} ↓
              </span>
            )}
          </div>

          <div style={styles.badgeWrapper}>
            <span style={styles.label}>Hedef</span>
            <PerformanceBadge value={targetValue} type={type} size={size} showLabel={false} />
          </div>
        </>
      )}
    </div>
  );
};

/**
 * Çoklu Performans Kartı
 * Birden fazla metriği tek kartta gösterir
 */
export const PerformanceCard = ({
  title,
  metrics = [], // [{label, value, type, unit}]
  headerColor = '#3b82f6'
}) => {
  const styles = {
    card: {
      backgroundColor: 'rgba(30, 41, 59, 0.8)',
      borderRadius: '12px',
      overflow: 'hidden',
      border: '1px solid rgba(148, 163, 184, 0.1)'
    },
    header: {
      backgroundColor: headerColor,
      padding: '12px 16px',
      color: '#ffffff',
      fontWeight: '600',
      fontSize: '14px'
    },
    body: {
      padding: '16px'
    },
    metricsGrid: {
      display: 'grid',
      gridTemplateColumns: `repeat(${Math.min(metrics.length, 3)}, 1fr)`,
      gap: '16px'
    },
    metric: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '8px'
    },
    metricLabel: {
      fontSize: '11px',
      color: '#94a3b8',
      textAlign: 'center'
    },
    metricValue: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#e2e8f0'
    },
    metricUnit: {
      fontSize: '10px',
      color: '#64748b'
    }
  };

  return (
    <div style={styles.card}>
      <div style={styles.header}>{title}</div>
      <div style={styles.body}>
        <div style={styles.metricsGrid}>
          {metrics.map((metric, index) => {
            const performance = metric.type ? getPerformanceLevel(metric.value, metric.type) : null;
            return (
              <div key={index} style={styles.metric}>
                <div style={styles.metricLabel}>{metric.label}</div>
                <div style={{
                  ...styles.metricValue,
                  color: performance?.color || '#e2e8f0'
                }}>
                  {typeof metric.value === 'number' ? metric.value.toLocaleString('tr-TR') : metric.value}
                </div>
                {metric.unit && (
                  <div style={styles.metricUnit}>{metric.unit}</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * nZEB Uyumluluk Rozeti
 */
export const NZEBBadge = ({
  primaryEnergy,
  renewableShare,
  threshold = 75,
  renewableThreshold = 30
}) => {
  const isEnergyCompliant = primaryEnergy <= threshold;
  const isRenewableCompliant = renewableShare >= renewableThreshold;
  const isFullyCompliant = isEnergyCompliant && isRenewableCompliant;

  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '12px',
      padding: '20px',
      borderRadius: '16px',
      backgroundColor: isFullyCompliant
        ? 'rgba(40, 167, 69, 0.1)'
        : 'rgba(255, 193, 7, 0.1)',
      border: `2px solid ${isFullyCompliant ? '#28a745' : '#ffc107'}`
    },
    title: {
      fontSize: '14px',
      fontWeight: '600',
      color: isFullyCompliant ? '#28a745' : '#ffc107'
    },
    badge: {
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isFullyCompliant ? '#28a745' : '#ffc107',
      color: '#ffffff',
      fontSize: '12px',
      fontWeight: 'bold',
      textAlign: 'center',
      lineHeight: '1.2'
    },
    criteria: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      width: '100%'
    },
    criterion: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '8px 12px',
      borderRadius: '8px',
      backgroundColor: 'rgba(30, 41, 59, 0.5)',
      fontSize: '12px'
    },
    criterionLabel: {
      color: '#94a3b8'
    },
    criterionValue: (isCompliant) => ({
      fontWeight: '600',
      color: isCompliant ? '#28a745' : '#dc3545'
    }),
    statusIcon: {
      marginLeft: '8px'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.title}>nZEB Uyumluluk</div>
      <div style={styles.badge}>
        {isFullyCompliant ? 'nZEB\nUYGUN' : 'nZEB\nGEREKLİ'}
      </div>
      <div style={styles.criteria}>
        <div style={styles.criterion}>
          <span style={styles.criterionLabel}>Birincil Enerji</span>
          <span style={styles.criterionValue(isEnergyCompliant)}>
            {primaryEnergy.toFixed(1)} / {threshold} kWh/m²
            <span style={styles.statusIcon}>{isEnergyCompliant ? '✓' : '✗'}</span>
          </span>
        </div>
        <div style={styles.criterion}>
          <span style={styles.criterionLabel}>Yenilenebilir Oran</span>
          <span style={styles.criterionValue(isRenewableCompliant)}>
            %{renewableShare.toFixed(0)} / %{renewableThreshold}
            <span style={styles.statusIcon}>{isRenewableCompliant ? '✓' : '✗'}</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default PerformanceBadge;
