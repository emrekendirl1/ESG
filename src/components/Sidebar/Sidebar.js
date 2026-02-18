import React from 'react';

/**
 * Sol menü navigasyon komponenti
 */
const Sidebar = ({ activeView, onViewChange }) => {
  const menuItems = [
    {
      id: 'dashboard',
      label: 'Ana Sayfa',
      icon: '🏠',
      description: 'Genel Bakış'
    },
    {
      id: 'portfolio-summary',
      label: 'Portföy Özeti',
      icon: '📈',
      description: 'Profesyonel Dashboard'
    },
    {
      id: 'benchmark',
      label: 'Benchmark Karşılaştırması',
      icon: '📊',
      description: 'Bina Skorları'
    },
    {
      id: 'radar',
      label: 'Radar Analizi',
      icon: '🎯',
      description: 'ESG Kategorileri'
    },
    {
      id: 'trends',
      label: 'Elektrik Tüketim Analizi',
      icon: '⚡',
      description: 'Aylık Elektrik Trendleri'
    },
    {
      id: 'map',
      label: 'Konum Haritası',
      icon: '🗺️',
      description: 'Binaların Konumları'
    },
    {
      id: 'water-comparison',
      label: 'Su Tüketim Karşılaştırması',
      icon: '💧',
      description: 'Bina Bazlı Su Analizi'
    },
    {
      id: 'emissions-comparison',
      label: 'Karbon Emisyon Karşılaştırması',
      icon: '🌿',
      description: 'Bina Bazlı Emisyon Analizi'
    },
    {
      id: 'distribution',
      label: 'Dağılım Analizi',
      icon: '🔵',
      description: 'Skor Dağılımları'
    },
    {
      id: 'comparison',
      label: 'Detaylı Kıyaslama',
      icon: '📋',
      description: 'Tablo Görünümü'
    },
    {
      id: 'data-completeness',
      label: 'Veri Tamlığı',
      icon: '📋',
      description: 'Parametre Tamamlanma'
    },
    {
      id: 'climate-risk',
      label: 'İklim Riski Analizi',
      icon: '🌍',
      description: 'İklim Değişikliği Riskleri'
    },
    {
      id: 'social-performance',
      label: 'Sosyal Performans',
      icon: '👥',
      description: 'SOC Parametreleri'
    },
    {
      id: 'governance',
      label: 'Yönetişim & Uyum',
      icon: '⚖️',
      description: 'GOV Parametreleri'
    },
    {
      id: 'parameter-templates',
      label: 'Parametre Şablonları',
      icon: '📝',
      description: 'Özelleştirilmiş Formlar'
    }
  ];

  return (
    <div style={{
      width: '280px',
      minHeight: '100vh',
      background: 'rgba(15,23,42,0.95)',
      backdropFilter: 'blur(10px)',
      borderRight: '1px solid rgba(255,255,255,0.1)',
      padding: '24px 0',
      display: 'flex',
      flexDirection: 'column',
      position: 'sticky',
      top: 0,
      height: '100vh',
      overflowY: 'auto'
    }}>
      {/* Logo Section */}
      <div style={{
        padding: '0 20px 24px',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        marginBottom: '24px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #10b981, #8b5cf6, #f59e0b)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '14px',
            color: 'white'
          }}>
            ESG
          </div>
          <div>
            <div style={{
              fontSize: '16px',
              fontWeight: '700',
              color: '#e2e8f0'
            }}>
              ESG Platform
            </div>
            <div style={{
              fontSize: '11px',
              color: '#64748b'
            }}>
              Analiz & Raporlama
            </div>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div style={{
        flex: 1,
        padding: '0 16px'
      }}>
        <div style={{
          fontSize: '11px',
          fontWeight: '600',
          color: '#64748b',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          padding: '0 8px 12px',
          marginBottom: '8px'
        }}>
          Görünümler
        </div>

        {menuItems.map(item => {
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              style={{
                width: '100%',
                padding: '12px 12px',
                marginBottom: '4px',
                borderRadius: '10px',
                border: 'none',
                background: isActive
                  ? 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(139,92,246,0.2))'
                  : 'transparent',
                color: isActive ? '#10b981' : '#94a3b8',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                transition: 'all 0.2s ease',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                  e.currentTarget.style.color = '#e2e8f0';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = '#94a3b8';
                }
              }}
            >
              {/* Active Indicator */}
              {isActive && (
                <div style={{
                  position: 'absolute',
                  left: 0,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '4px',
                  height: '60%',
                  background: 'linear-gradient(180deg, #10b981, #8b5cf6)',
                  borderRadius: '0 4px 4px 0'
                }} />
              )}

              <span style={{
                fontSize: '20px',
                filter: isActive ? 'none' : 'grayscale(0.5)',
                transition: 'filter 0.2s'
              }}>
                {item.icon}
              </span>

              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: isActive ? '600' : '500',
                  marginBottom: '2px'
                }}>
                  {item.label}
                </div>
                <div style={{
                  fontSize: '11px',
                  color: '#64748b'
                }}>
                  {item.description}
                </div>
              </div>

              {isActive && (
                <div style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#10b981'
                }} />
              )}
            </button>
          );
        })}
      </div>

      {/* Footer Info */}
      <div style={{
        padding: '20px',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        marginTop: '20px'
      }}>
        <div style={{
          padding: '12px',
          borderRadius: '10px',
          background: 'rgba(16,185,129,0.1)',
          border: '1px solid rgba(16,185,129,0.2)'
        }}>
          <div style={{
            fontSize: '12px',
            color: '#10b981',
            fontWeight: '600',
            marginBottom: '4px'
          }}>
            💡 İpucu
          </div>
          <div style={{
            fontSize: '11px',
            color: '#94a3b8',
            lineHeight: '1.5'
          }}>
            Farklı görünümler arası geçiş yaparak binalarınızı çoklu açıdan analiz edin
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
