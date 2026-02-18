import React, { useState } from 'react';

/**
 * Calculator Wrapper Komponenti
 * Tüm hesaplayıcılar için ortak tab sistemi ve styling sağlar
 */
const CalculatorWrapper = ({
  title,
  subtitle,
  tabs = [], // [{id, label, icon}]
  children,
  onCalculate,
  onReset,
  showActions = true,
  headerColor = '#3b82f6',
  initialTab = null
}) => {
  const [activeTab, setActiveTab] = useState(initialTab || (tabs[0]?.id || 'input'));
  const [isExpanded, setIsExpanded] = useState(true);

  const styles = {
    wrapper: {
      backgroundColor: 'rgba(30, 41, 59, 0.8)',
      borderRadius: '16px',
      border: '1px solid rgba(148, 163, 184, 0.1)',
      overflow: 'hidden',
      marginTop: '16px'
    },
    header: {
      background: `linear-gradient(135deg, ${headerColor}, ${headerColor}cc)`,
      padding: '16px 20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      cursor: 'pointer'
    },
    headerContent: {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px'
    },
    title: {
      color: '#ffffff',
      fontSize: '16px',
      fontWeight: '600',
      margin: 0
    },
    subtitle: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '12px',
      margin: 0
    },
    expandIcon: {
      color: '#ffffff',
      fontSize: '20px',
      transition: 'transform 0.2s ease',
      transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)'
    },
    content: {
      display: isExpanded ? 'block' : 'none'
    },
    tabsContainer: {
      display: 'flex',
      borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
      backgroundColor: 'rgba(15, 23, 42, 0.5)',
      overflowX: 'auto'
    },
    tab: (isActive) => ({
      padding: '12px 20px',
      fontSize: '13px',
      fontWeight: '500',
      color: isActive ? headerColor : '#94a3b8',
      backgroundColor: 'transparent',
      border: 'none',
      borderBottom: isActive ? `2px solid ${headerColor}` : '2px solid transparent',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      whiteSpace: 'nowrap'
    }),
    tabIcon: {
      fontSize: '14px'
    },
    body: {
      padding: '20px'
    },
    actions: {
      display: 'flex',
      gap: '12px',
      justifyContent: 'flex-end',
      padding: '16px 20px',
      borderTop: '1px solid rgba(148, 163, 184, 0.1)',
      backgroundColor: 'rgba(15, 23, 42, 0.3)'
    },
    button: (variant) => ({
      padding: '10px 20px',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      border: variant === 'primary' ? 'none' : '1px solid rgba(148, 163, 184, 0.3)',
      backgroundColor: variant === 'primary' ? headerColor : 'transparent',
      color: variant === 'primary' ? '#ffffff' : '#94a3b8'
    })
  };

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
  };

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      <div style={styles.header} onClick={() => setIsExpanded(!isExpanded)}>
        <div style={styles.headerContent}>
          <h3 style={styles.title}>{title}</h3>
          {subtitle && <p style={styles.subtitle}>{subtitle}</p>}
        </div>
        <span style={styles.expandIcon}>▼</span>
      </div>

      {/* Content */}
      <div style={styles.content}>
        {/* Tabs */}
        {tabs.length > 0 && (
          <div style={styles.tabsContainer}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                style={styles.tab(activeTab === tab.id)}
                onClick={() => handleTabClick(tab.id)}
              >
                {tab.icon && <span style={styles.tabIcon}>{tab.icon}</span>}
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Body */}
        <div style={styles.body}>
          {typeof children === 'function'
            ? children({ activeTab, setActiveTab })
            : children}
        </div>

        {/* Actions */}
        {showActions && (onCalculate || onReset) && (
          <div style={styles.actions}>
            {onReset && (
              <button style={styles.button('secondary')} onClick={onReset}>
                Sıfırla
              </button>
            )}
            {onCalculate && (
              <button style={styles.button('primary')} onClick={onCalculate}>
                Hesapla
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Hesaplayıcı Bölüm Komponenti
 * Tab içeriği için kullanılır
 */
export const CalculatorSection = ({
  title,
  description,
  children,
  columns = 1,
  gap = '16px'
}) => {
  const styles = {
    section: {
      marginBottom: '24px'
    },
    header: {
      marginBottom: '16px'
    },
    title: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#e2e8f0',
      marginBottom: '4px'
    },
    description: {
      fontSize: '12px',
      color: '#64748b'
    },
    content: {
      display: 'grid',
      gridTemplateColumns: `repeat(${columns}, 1fr)`,
      gap: gap
    }
  };

  return (
    <div style={styles.section}>
      {(title || description) && (
        <div style={styles.header}>
          {title && <h4 style={styles.title}>{title}</h4>}
          {description && <p style={styles.description}>{description}</p>}
        </div>
      )}
      <div style={styles.content}>{children}</div>
    </div>
  );
};

/**
 * Form Input Komponenti
 */
export const CalculatorInput = ({
  label,
  value,
  onChange,
  type = 'number',
  unit = '',
  placeholder = '',
  min,
  max,
  step,
  disabled = false,
  error = null,
  helpText = null
}) => {
  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px'
    },
    label: {
      fontSize: '12px',
      fontWeight: '500',
      color: '#94a3b8'
    },
    inputWrapper: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    input: {
      flex: 1,
      padding: '10px 12px',
      borderRadius: '8px',
      border: error
        ? '1px solid #dc3545'
        : '1px solid rgba(148, 163, 184, 0.2)',
      backgroundColor: 'rgba(15, 23, 42, 0.5)',
      color: '#e2e8f0',
      fontSize: '14px',
      outline: 'none',
      transition: 'border-color 0.2s ease'
    },
    unit: {
      fontSize: '12px',
      color: '#64748b',
      minWidth: '40px'
    },
    error: {
      fontSize: '11px',
      color: '#dc3545'
    },
    helpText: {
      fontSize: '11px',
      color: '#64748b'
    }
  };

  return (
    <div style={styles.container}>
      {label && <label style={styles.label}>{label}</label>}
      <div style={styles.inputWrapper}>
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          style={styles.input}
        />
        {unit && <span style={styles.unit}>{unit}</span>}
      </div>
      {error && <span style={styles.error}>{error}</span>}
      {helpText && !error && <span style={styles.helpText}>{helpText}</span>}
    </div>
  );
};

/**
 * Select Input Komponenti
 */
export const CalculatorSelect = ({
  label,
  value,
  onChange,
  options = [], // [{value, label, description?}]
  placeholder = 'Seçiniz...',
  disabled = false,
  error = null
}) => {
  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px'
    },
    label: {
      fontSize: '12px',
      fontWeight: '500',
      color: '#94a3b8'
    },
    select: {
      padding: '10px 12px',
      borderRadius: '8px',
      border: error
        ? '1px solid #dc3545'
        : '1px solid rgba(148, 163, 184, 0.2)',
      backgroundColor: 'rgba(15, 23, 42, 0.5)',
      color: '#e2e8f0',
      fontSize: '14px',
      outline: 'none',
      cursor: 'pointer'
    },
    error: {
      fontSize: '11px',
      color: '#dc3545'
    }
  };

  return (
    <div style={styles.container}>
      {label && <label style={styles.label}>{label}</label>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        style={styles.select}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span style={styles.error}>{error}</span>}
    </div>
  );
};

/**
 * Sonuç Kartı Komponenti
 */
export const ResultCard = ({
  title,
  value,
  unit = '',
  icon = null,
  color = '#3b82f6',
  trend = null, // {direction: 'up'|'down', value: number, label: string}
  size = 'medium'
}) => {
  const sizeMap = {
    small: { padding: '12px', valueSize: '20px', titleSize: '11px' },
    medium: { padding: '16px', valueSize: '28px', titleSize: '12px' },
    large: { padding: '20px', valueSize: '36px', titleSize: '14px' }
  };

  const sizeStyles = sizeMap[size] || sizeMap.medium;

  const styles = {
    card: {
      backgroundColor: 'rgba(15, 23, 42, 0.5)',
      borderRadius: '12px',
      padding: sizeStyles.padding,
      borderLeft: `4px solid ${color}`
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '8px'
    },
    icon: {
      fontSize: '16px'
    },
    title: {
      fontSize: sizeStyles.titleSize,
      color: '#94a3b8',
      fontWeight: '500'
    },
    valueRow: {
      display: 'flex',
      alignItems: 'baseline',
      gap: '6px'
    },
    value: {
      fontSize: sizeStyles.valueSize,
      fontWeight: 'bold',
      color: color
    },
    unit: {
      fontSize: '12px',
      color: '#64748b'
    },
    trend: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      marginTop: '8px',
      fontSize: '11px',
      color: trend?.direction === 'up' ? '#dc3545' : '#28a745'
    }
  };

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        {icon && <span style={styles.icon}>{icon}</span>}
        <span style={styles.title}>{title}</span>
      </div>
      <div style={styles.valueRow}>
        <span style={styles.value}>
          {typeof value === 'number' ? value.toLocaleString('tr-TR') : value}
        </span>
        {unit && <span style={styles.unit}>{unit}</span>}
      </div>
      {trend && (
        <div style={styles.trend}>
          <span>{trend.direction === 'up' ? '↑' : '↓'}</span>
          <span>{trend.value}%</span>
          <span style={{ color: '#64748b' }}>{trend.label}</span>
        </div>
      )}
    </div>
  );
};

/**
 * Info Box Komponenti
 */
export const InfoBox = ({
  type = 'info', // 'info', 'warning', 'success', 'error'
  title,
  children
}) => {
  const typeConfig = {
    info: { color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)', icon: 'ℹ' },
    warning: { color: '#ffc107', bg: 'rgba(255, 193, 7, 0.1)', icon: '⚠' },
    success: { color: '#28a745', bg: 'rgba(40, 167, 69, 0.1)', icon: '✓' },
    error: { color: '#dc3545', bg: 'rgba(220, 53, 69, 0.1)', icon: '✗' }
  };

  const config = typeConfig[type] || typeConfig.info;

  const styles = {
    box: {
      backgroundColor: config.bg,
      border: `1px solid ${config.color}40`,
      borderRadius: '8px',
      padding: '12px 16px'
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: children ? '8px' : 0
    },
    icon: {
      color: config.color,
      fontSize: '14px'
    },
    title: {
      color: config.color,
      fontSize: '13px',
      fontWeight: '600'
    },
    content: {
      fontSize: '12px',
      color: '#94a3b8',
      lineHeight: '1.5'
    }
  };

  return (
    <div style={styles.box}>
      <div style={styles.header}>
        <span style={styles.icon}>{config.icon}</span>
        {title && <span style={styles.title}>{title}</span>}
      </div>
      {children && <div style={styles.content}>{children}</div>}
    </div>
  );
};

/**
 * Hesaplayıcı zorunlu alan doğrulama yardımcısı
 * @param {Object} inputs - Mevcut girdi değerleri
 * @param {Array} requiredFields - [{key: 'fieldName', label: 'Görünen Ad'}]
 * @param {Object} toast - useToast hook'u
 * @returns {boolean} Geçerli ise true
 */
export const validateCalculatorInputs = (inputs, requiredFields, toast) => {
  const missing = requiredFields.filter(f => {
    const val = inputs[f.key];
    return val === '' || val === null || val === undefined;
  });
  if (missing.length > 0) {
    toast.warning(`Zorunlu alanları doldurun: ${missing.map(f => f.label).join(', ')}`);
    return false;
  }
  return true;
};

export default CalculatorWrapper;
