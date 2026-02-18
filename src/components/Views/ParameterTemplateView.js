import React, { useState, useMemo } from 'react';
import { esgParameters } from '../../constants/esgData';
import { getTemplateForParameter, templateList, calculatorCategories, getCalculatorComponent } from '../Templates';
import { useToast } from '../../hooks/useToast';

/**
 * Parametre Şablon Görünümü
 * Kategori bazlı özelleştirilmiş şablonları kullanarak parametre girişi
 */
const ParameterTemplateView = ({ buildings }) => {
  const toast = useToast();
  const [selectedBuilding, setSelectedBuilding] = useState(buildings[0]?.id || '');
  const [viewType, setViewType] = useState('calculators'); // 'templates' veya 'calculators'
  const [selectedCategory, setSelectedCategory] = useState('energy-calculators');
  const [selectedParameter, setSelectedParameter] = useState(null);
  const [selectedCalculator, setSelectedCalculator] = useState(null);

  const building = useMemo(() => {
    return buildings.find(b => b.id === selectedBuilding);
  }, [selectedBuilding, buildings]);

  // Seçilen kategoriye göre parametreleri filtrele
  const categoryParameters = useMemo(() => {
    const category = templateList.find(t => t.id === selectedCategory);
    if (!category) return [];

    const params = [];
    const sections = ['ÇEVRESEL', 'SOSYAL', 'YÖNETİŞİM'];

    sections.forEach(section => {
      const sectionData = esgParameters[section];
      if (!sectionData) return;

      Object.entries(sectionData.categories || {}).forEach(([catName, catParams]) => {
        catParams.forEach(param => {
          // Şablon kodlarına göre filtrele
          const matches = category.codes.some(code => {
            if (code.includes('*')) {
              const prefix = code.replace('*', '');
              return param.code.startsWith(prefix);
            }
            return param.code === code;
          });

          if (matches) {
            params.push({
              ...param,
              section,
              categoryName: catName
            });
          }
        });
      });
    });

    return params;
  }, [selectedCategory]);

  // Seçilen parametre için şablonu al
  const TemplateComponent = useMemo(() => {
    if (!selectedParameter) return null;
    const template = getTemplateForParameter(selectedParameter.code);
    return template;
  }, [selectedParameter]);

  // Seçilen kategorideki hesaplayıcıları al
  const categoryCalculators = useMemo(() => {
    if (viewType !== 'calculators') return [];
    const category = calculatorCategories.find(c => c.id === selectedCategory);
    return category?.calculators || [];
  }, [viewType, selectedCategory]);

  // Seçilen hesaplayıcı komponenti
  const CalculatorComponent = useMemo(() => {
    if (!selectedCalculator) return null;
    return getCalculatorComponent(selectedCalculator.type);
  }, [selectedCalculator]);

  const handleSave = (data) => {
    // Burada gerçek kaydetme işlemi yapılabilir
    toast.success(`${data.code} parametresi kaydedildi - Puan: ${data.score}`);
  };

  const styles = {
    container: {
      padding: '24px'
    },
    header: {
      marginBottom: '24px'
    },
    title: {
      fontSize: '28px',
      fontWeight: '700',
      color: '#f1f5f9',
      marginBottom: '8px'
    },
    subtitle: {
      fontSize: '14px',
      color: '#94a3b8'
    },
    controls: {
      display: 'flex',
      gap: '16px',
      marginBottom: '24px',
      flexWrap: 'wrap'
    },
    selectGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px'
    },
    selectLabel: {
      fontSize: '12px',
      fontWeight: '600',
      color: '#94a3b8',
      textTransform: 'uppercase'
    },
    select: {
      padding: '12px 16px',
      borderRadius: '10px',
      border: '1px solid rgba(255,255,255,0.1)',
      background: 'rgba(30, 41, 59, 0.8)',
      color: '#e2e8f0',
      fontSize: '14px',
      minWidth: '200px',
      cursor: 'pointer'
    },
    mainGrid: {
      display: 'flex',
      gap: '24px',
      alignItems: 'flex-start'
    },
    // Category Grid - 8 kart için 2 satır
    categoryGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '12px',
      marginBottom: '24px'
    },
    categoryCard: (isActive) => ({
      padding: '16px',
      borderRadius: '12px',
      border: isActive ? '2px solid #8b5cf6' : '1px solid rgba(255,255,255,0.1)',
      background: isActive ? 'rgba(139, 92, 246, 0.1)' : 'rgba(30, 41, 59, 0.5)',
      cursor: 'pointer',
      transition: 'border-color 0.2s, background 0.2s',
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center'
    }),
    categoryIcon: {
      fontSize: '28px',
      marginBottom: '8px'
    },
    categoryName: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#e2e8f0',
      marginBottom: '4px'
    },
    categoryCount: {
      fontSize: '11px',
      color: '#64748b'
    },
    // Parameter List - sabit genişlik ve yükseklik
    parameterList: {
      background: 'rgba(30, 41, 59, 0.5)',
      borderRadius: '12px',
      border: '1px solid rgba(255,255,255,0.05)',
      overflow: 'hidden',
      width: '320px',
      minWidth: '320px',
      maxWidth: '320px',
      height: '600px',
      flexShrink: 0
    },
    parameterListHeader: {
      padding: '16px',
      borderBottom: '1px solid rgba(255,255,255,0.1)',
      background: 'rgba(15, 23, 42, 0.5)'
    },
    parameterListTitle: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#e2e8f0'
    },
    parameterItems: {
      height: 'calc(600px - 56px)',
      overflowY: 'auto'
    },
    parameterItem: (isActive) => ({
      padding: '14px 16px',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      cursor: 'pointer',
      background: isActive ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
      borderLeft: isActive ? '3px solid #8b5cf6' : '3px solid transparent',
      transition: 'background 0.15s, border-left-color 0.15s'
    }),
    parameterCode: {
      fontSize: '11px',
      fontWeight: '600',
      color: '#8b5cf6',
      marginBottom: '4px'
    },
    parameterName: {
      fontSize: '13px',
      color: '#e2e8f0',
      fontWeight: '500'
    },
    parameterPriority: (priority) => ({
      display: 'inline-block',
      padding: '2px 6px',
      borderRadius: '4px',
      fontSize: '10px',
      marginTop: '6px',
      background: priority === 'Yüksek' ? 'rgba(239, 68, 68, 0.2)' :
                  priority === 'Orta' ? 'rgba(245, 158, 11, 0.2)' :
                  'rgba(100, 116, 139, 0.2)',
      color: priority === 'Yüksek' ? '#fca5a5' :
             priority === 'Orta' ? '#fcd34d' : '#94a3b8'
    }),
    // Template Container - esnek genişlik
    templateContainer: {
      flex: 1,
      minWidth: 0
    },
    emptyState: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '60px 20px',
      background: 'rgba(30, 41, 59, 0.5)',
      borderRadius: '12px',
      border: '1px solid rgba(255,255,255,0.05)',
      textAlign: 'center',
      height: '600px',
      boxSizing: 'border-box'
    },
    emptyIcon: {
      fontSize: '48px',
      marginBottom: '16px'
    },
    emptyTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#e2e8f0',
      marginBottom: '8px'
    },
    emptyText: {
      fontSize: '14px',
      color: '#64748b'
    },
    // View Type Toggle
    viewToggle: {
      display: 'flex',
      background: 'rgba(30, 41, 59, 0.8)',
      borderRadius: '12px',
      padding: '4px',
      marginBottom: '24px',
      border: '1px solid rgba(255,255,255,0.1)'
    },
    viewToggleBtn: (isActive) => ({
      flex: 1,
      padding: '12px 24px',
      borderRadius: '8px',
      border: 'none',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      transition: 'all 0.2s',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      background: isActive ? 'linear-gradient(135deg, #8b5cf6, #6366f1)' : 'transparent',
      color: isActive ? '#ffffff' : '#94a3b8'
    }),
    calculatorCard: (isActive, color) => ({
      padding: '16px',
      borderRadius: '12px',
      border: isActive ? `2px solid ${color}` : '1px solid rgba(255,255,255,0.1)',
      background: isActive ? `${color}15` : 'rgba(30, 41, 59, 0.5)',
      cursor: 'pointer',
      transition: 'border-color 0.2s, background 0.2s',
      textAlign: 'center',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center'
    }),
    calculatorItem: (isActive, color) => ({
      padding: '14px 16px',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      cursor: 'pointer',
      background: isActive ? `${color}15` : 'transparent',
      borderLeft: isActive ? `3px solid ${color}` : '3px solid transparent',
      transition: 'background 0.15s, border-left-color 0.15s'
    }),
    calculatorType: (color) => ({
      fontSize: '11px',
      fontWeight: '600',
      color: color,
      marginBottom: '4px'
    }),
    calculatorBadge: (color) => ({
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: '4px',
      fontSize: '10px',
      marginTop: '6px',
      background: `${color}20`,
      color: color
    })
  };

  // Kategori ikonları
  const categoryIcons = {
    'energy-efficiency': '⚡',
    'renewable-energy': '☀️',
    'emissions': '🌫️',
    'water-management': '💧',
    'certificates': '🏆',
    'climate-risk': '🌍',
    'safety': '🛡️',
    'governance': '⚖️'
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>📋 Parametre Şablonları & Hesaplayıcılar</h1>
        <p style={styles.subtitle}>
          Kategori bazlı özelleştirilmiş arayüzler ve detaylı hesaplayıcılar ile ESG parametrelerini kolayca doldurun
        </p>
      </div>

      {/* Building Selector */}
      <div style={styles.controls}>
        <div style={styles.selectGroup}>
          <label style={styles.selectLabel}>Bina Seçimi</label>
          <select
            style={styles.select}
            value={selectedBuilding}
            onChange={(e) => setSelectedBuilding(e.target.value)}
          >
            {buildings.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* View Type Toggle */}
      <div style={styles.viewToggle}>
        <button
          style={styles.viewToggleBtn(viewType === 'calculators')}
          onClick={() => {
            setViewType('calculators');
            setSelectedCategory('energy-calculators');
            setSelectedParameter(null);
            setSelectedCalculator(null);
          }}
        >
          🧮 Hesaplayıcılar
        </button>
        <button
          style={styles.viewToggleBtn(viewType === 'templates')}
          onClick={() => {
            setViewType('templates');
            setSelectedCategory('energy-efficiency');
            setSelectedParameter(null);
            setSelectedCalculator(null);
          }}
        >
          📝 Şablonlar
        </button>
      </div>

      {/* Category Grid */}
      <div style={styles.categoryGrid}>
        {viewType === 'calculators' ? (
          // Hesaplayıcı Kategorileri
          calculatorCategories.map(category => (
            <div
              key={category.id}
              style={styles.calculatorCard(selectedCategory === category.id, category.color)}
              onClick={() => {
                setSelectedCategory(category.id);
                setSelectedCalculator(null);
              }}
            >
              <div style={styles.categoryIcon}>{category.icon}</div>
              <div style={styles.categoryName}>{category.name}</div>
              <div style={styles.categoryCount}>{category.calculators.length} hesaplayıcı</div>
            </div>
          ))
        ) : (
          // Şablon Kategorileri
          templateList.map(category => (
            <div
              key={category.id}
              style={styles.categoryCard(selectedCategory === category.id)}
              onClick={() => {
                setSelectedCategory(category.id);
                setSelectedParameter(null);
              }}
            >
              <div style={styles.categoryIcon}>{categoryIcons[category.id]}</div>
              <div style={styles.categoryName}>{category.name}</div>
              <div style={styles.categoryCount}>{category.codes.length} parametre</div>
            </div>
          ))
        )}
      </div>

      {/* Main Grid */}
      <div style={styles.mainGrid}>
        {/* List Panel */}
        <div style={styles.parameterList}>
          <div style={styles.parameterListHeader}>
            <div style={styles.parameterListTitle}>
              {viewType === 'calculators'
                ? (calculatorCategories.find(c => c.id === selectedCategory)?.name || 'Hesaplayıcılar')
                : (templateList.find(t => t.id === selectedCategory)?.name || 'Parametreler')
              }
            </div>
          </div>
          <div style={styles.parameterItems}>
            {viewType === 'calculators' ? (
              // Hesaplayıcı Listesi
              <>
                {categoryCalculators.map(calc => {
                  const categoryColor = calculatorCategories.find(c => c.id === selectedCategory)?.color || '#8b5cf6';
                  return (
                    <div
                      key={calc.code}
                      style={styles.calculatorItem(selectedCalculator?.code === calc.code, categoryColor)}
                      onClick={() => setSelectedCalculator(calc)}
                    >
                      <div style={styles.calculatorType(categoryColor)}>{calc.code}</div>
                      <div style={styles.parameterName}>{calc.name}</div>
                      <span style={styles.calculatorBadge(categoryColor)}>
                        Hesaplayıcı
                      </span>
                    </div>
                  );
                })}
                {categoryCalculators.length === 0 && (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                    Bu kategoride hesaplayıcı bulunamadı
                  </div>
                )}
              </>
            ) : (
              // Parametre Listesi
              <>
                {categoryParameters.map(param => (
                  <div
                    key={param.code}
                    style={styles.parameterItem(selectedParameter?.code === param.code)}
                    onClick={() => setSelectedParameter(param)}
                  >
                    <div style={styles.parameterCode}>{param.code}</div>
                    <div style={styles.parameterName}>{param.name}</div>
                    {param.priority && (
                      <span style={styles.parameterPriority(param.priority)}>
                        {param.priority}
                      </span>
                    )}
                  </div>
                ))}
                {categoryParameters.length === 0 && (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                    Bu kategoride parametre bulunamadı
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Content Container */}
        <div style={styles.templateContainer}>
          {viewType === 'calculators' ? (
            // Hesaplayıcı Görünümü
            selectedCalculator && CalculatorComponent ? (
              <CalculatorComponent
                building={building}
                onCalculate={(result) => {
                  toast.success(`${selectedCalculator.name} hesaplandı`);
                }}
              />
            ) : (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>🧮</div>
                <div style={styles.emptyTitle}>Hesaplayıcı Seçin</div>
                <div style={styles.emptyText}>
                  Soldaki listeden bir hesaplayıcı seçerek<br />
                  detaylı analiz ve hesaplama yapın
                </div>
              </div>
            )
          ) : (
            // Şablon Görünümü
            selectedParameter && TemplateComponent ? (
              <TemplateComponent
                building={building}
                parameter={selectedParameter}
                onSave={handleSave}
              />
            ) : (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>👈</div>
                <div style={styles.emptyTitle}>Parametre Seçin</div>
                <div style={styles.emptyText}>
                  Soldaki listeden bir parametre seçerek<br />
                  özelleştirilmiş şablonu görüntüleyin
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default ParameterTemplateView;
