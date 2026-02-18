import React, { useState, useMemo } from 'react';
import { calculateScores } from '../../utils/scoreCalculations';
import { calculateElectricityStats } from '../../utils/electricityData';

/**
 * Elektrik Tüketim Analizi görünümü - Aylık Elektrik Tüketimi ve ESG Skorları
 */
const TrendView = ({ buildings }) => {
  const [selectedBuilding, setSelectedBuilding] = useState(buildings[0]);
  const [selectedYears, setSelectedYears] = useState([2025, 2024]); // Default son 2 yıl
  const [viewMode, setViewMode] = useState('electricity'); // 'electricity' veya 'esg'

  const currentYear = 2025;
  const availableYears = [2025, 2024, 2023, 2022, 2021];

  // Seçili bina için elektrik verilerini al (building.electricityData)
  const buildingElectricityData = useMemo(() => {
    return selectedBuilding.electricityData || null;
  }, [selectedBuilding]);

  // ESG skorları için geçmiş veri oluştur
  const generateESGHistoricalData = (building) => {
    const currentScores = calculateScores(building).percentages;
    const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
                    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

    return months.map((month, idx) => {
      // Yıl içinde kademeli iyileşme simülasyonu
      const progress = (idx + 1) / months.length;
      return {
        month,
        ÇEVRESEL: Math.round(currentScores.ÇEVRESEL * (0.8 + 0.2 * progress)),
        SOSYAL: Math.round(currentScores.SOSYAL * (0.8 + 0.2 * progress)),
        YÖNETİŞİM: Math.round(currentScores.YÖNETİŞİM * (0.8 + 0.2 * progress)),
        total: Math.round(currentScores.total * (0.8 + 0.2 * progress))
      };
    });
  };

  // Seçili yıllar için veri
  const electricityDataByYear = useMemo(() => {
    if (!buildingElectricityData) return [];

    return selectedYears.map(year => ({
      year,
      data: buildingElectricityData[year] || []
    }));
  }, [buildingElectricityData, selectedYears]);

  const esgHistoricalData = generateESGHistoricalData(selectedBuilding);
  const currentScores = calculateScores(selectedBuilding).percentages;

  // Yıl seçme toggle
  const toggleYear = (year) => {
    if (selectedYears.includes(year)) {
      if (selectedYears.length > 1) {
        setSelectedYears(selectedYears.filter(y => y !== year));
      }
    } else {
      if (selectedYears.length < 3) { // Maksimum 3 yıl seçilebilir
        setSelectedYears([...selectedYears, year].sort((a, b) => b - a));
      }
    }
  };

  // İstatistikler hesapla
  const stats = useMemo(() => {
    if (!buildingElectricityData) {
      return {
        totalConsumption: 0,
        avgMonthly: 0,
        maxMonth: { month: '-', consumption: 0 },
        minMonth: { month: '-', consumption: 0 },
        yoyChange: 0
      };
    }

    return calculateElectricityStats(buildingElectricityData, currentYear);
  }, [buildingElectricityData, currentYear]);

  // Grafik için maksimum değer
  const allConsumptionValues = electricityDataByYear.flatMap(yearData =>
    yearData.data.map(m => m.consumption)
  );
  const maxElectricityValue = allConsumptionValues.length > 0
    ? Math.max(...allConsumptionValues)
    : 100000; // Default değer (100 MWh = 100000 kWh)

  const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
                  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

  const maxESGValue = Math.max(
    ...esgHistoricalData.flatMap(d => [d.ÇEVRESEL, d.SOSYAL, d.YÖNETİŞİM]),
    1 // Minimum 1 to avoid division by zero
  );

  // Yıl renkleri
  const yearColors = {
    2025: '#10b981',
    2024: '#3b82f6',
    2023: '#8b5cf6',
    2022: '#f59e0b',
    2021: '#ef4444'
  };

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
          ⚡ Elektrik Tüketim Analizi
        </h1>
        <p style={{
          fontSize: '14px',
          color: '#94a3b8',
          margin: 0
        }}>
          Elektrik tüketimi ve ESG performans trendleri
        </p>
      </div>

      {/* Building Selector */}
      <div style={{
        padding: '20px',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.03)',
        marginBottom: '24px'
      }}>
        <label style={{
          fontSize: '13px',
          color: '#94a3b8',
          marginBottom: '8px',
          display: 'block',
          fontWeight: '500'
        }}>
          Bina Seçin
        </label>
        <select
          value={selectedBuilding.id}
          onChange={(e) => setSelectedBuilding(buildings.find(b => b.id === Number(e.target.value)))}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'rgba(255,255,255,0.05)',
            color: '#e2e8f0',
            fontSize: '14px',
            cursor: 'pointer'
          }}
        >
          {buildings.map(building => (
            <option key={building.id} value={building.id}>
              {building.name} - {building.type} ({building.area} m²)
            </option>
          ))}
        </select>
      </div>

      {/* View Mode Toggle */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '24px'
      }}>
        <button
          onClick={() => setViewMode('electricity')}
          style={{
            flex: 1,
            padding: '12px 20px',
            borderRadius: '12px',
            border: viewMode === 'electricity' ? '2px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
            background: viewMode === 'electricity' ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.03)',
            color: viewMode === 'electricity' ? '#10b981' : '#94a3b8',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600',
            transition: 'all 0.2s'
          }}
        >
          ⚡ Elektrik Tüketimi
        </button>
        <button
          onClick={() => setViewMode('esg')}
          style={{
            flex: 1,
            padding: '12px 20px',
            borderRadius: '12px',
            border: viewMode === 'esg' ? '2px solid #8b5cf6' : '1px solid rgba(255,255,255,0.1)',
            background: viewMode === 'esg' ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.03)',
            color: viewMode === 'esg' ? '#8b5cf6' : '#94a3b8',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600',
            transition: 'all 0.2s'
          }}
        >
          📊 ESG Skorları
        </button>
      </div>

      {/* Electricity View */}
      {viewMode === 'electricity' && (
        <>
          {/* Stats Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '16px',
            marginBottom: '32px'
          }}>
            <div style={{
              padding: '20px',
              borderRadius: '16px',
              background: 'rgba(16,185,129,0.1)',
              border: '1px solid rgba(16,185,129,0.3)'
            }}>
              <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                Yıllık Toplam
              </div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#10b981', marginBottom: '4px' }}>
                {stats.totalConsumptionMWh || '0'}
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                MWh ({currentYear})
              </div>
            </div>

            <div style={{
              padding: '20px',
              borderRadius: '16px',
              background: 'rgba(59,130,246,0.1)',
              border: '1px solid rgba(59,130,246,0.3)'
            }}>
              <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                Aylık Ortalama
              </div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#3b82f6', marginBottom: '4px' }}>
                {stats.avgMonthlyMWh || '0'}
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                MWh/ay
              </div>
            </div>

            <div style={{
              padding: '20px',
              borderRadius: '16px',
              background: 'rgba(139,92,246,0.1)',
              border: '1px solid rgba(139,92,246,0.3)'
            }}>
              <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                En Yüksek Ay
              </div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#8b5cf6', marginBottom: '4px' }}>
                {stats.maxMonth?.consumptionMWh || '0'}
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                MWh ({stats.maxMonth?.month || '-'})
              </div>
            </div>

            <div style={{
              padding: '20px',
              borderRadius: '16px',
              background: stats.yoyChangePercent > 0 ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
              border: stats.yoyChangePercent > 0 ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(16,185,129,0.3)'
            }}>
              <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                Yıllık Değişim
              </div>
              <div style={{
                fontSize: '28px',
                fontWeight: '700',
                color: stats.yoyChangePercent > 0 ? '#ef4444' : '#10b981',
                marginBottom: '4px'
              }}>
                {stats.yoyChangePercent > 0 ? '+' : ''}{stats.yoyChangePercent || 0}%
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                {currentYear} vs {currentYear - 1}
              </div>
            </div>
          </div>

          {/* Year Selector */}
          <div style={{
            padding: '20px',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.03)',
            marginBottom: '24px'
          }}>
            <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '12px', fontWeight: '500' }}>
              Karşılaştırılacak Yılları Seçin (Maksimum 3)
            </div>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {availableYears.map(year => {
                const isSelected = selectedYears.includes(year);
                const color = yearColors[year];
                return (
                  <button
                    key={year}
                    onClick={() => toggleYear(year)}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '10px',
                      border: isSelected ? `2px solid ${color}` : '1px solid rgba(255,255,255,0.1)',
                      background: isSelected ? `${color}20` : 'rgba(255,255,255,0.03)',
                      color: isSelected ? color : '#94a3b8',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: isSelected ? '600' : '500',
                      transition: 'all 0.2s'
                    }}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Electricity Chart - ECharts Style */}
          <div style={{
            padding: '24px',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.03)'
          }}>
            <h3 style={{
              margin: '0 0 24px 0',
              fontSize: '16px',
              color: '#e2e8f0'
            }}>
              Aylık Elektrik Tüketimi Karşılaştırması
            </h3>

            {/* Legend */}
            <div style={{
              display: 'flex',
              gap: '24px',
              marginBottom: '24px',
              fontSize: '12px',
              flexWrap: 'wrap'
            }}>
              {selectedYears.map(year => (
                <div key={year} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    width: '16px',
                    height: '12px',
                    background: yearColors[year],
                    borderRadius: '2px'
                  }} />
                  <span style={{ color: '#94a3b8', fontWeight: '600' }}>{year}</span>
                </div>
              ))}
            </div>

            {/* ECharts Style Chart Container */}
            <div style={{
              display: 'flex',
              height: '350px'
            }}>
              {/* Y-Axis */}
              <div style={{
                width: '70px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                paddingBottom: '30px',
                borderRight: '1px solid rgba(255,255,255,0.1)'
              }}>
                {[100, 75, 50, 25, 0].map((percent, idx) => {
                  const value = (maxElectricityValue * percent / 100) / 1000;
                  return (
                    <div key={idx} style={{
                      fontSize: '11px',
                      color: '#64748b',
                      textAlign: 'right',
                      paddingRight: '8px',
                      position: 'relative'
                    }}>
                      {value >= 1 ? value.toFixed(0) : value.toFixed(1)}
                      {/* Grid line */}
                      <div style={{
                        position: 'absolute',
                        right: '-1px',
                        top: '50%',
                        width: 'calc(100vw - 400px)',
                        maxWidth: '1000px',
                        height: '1px',
                        background: 'rgba(255,255,255,0.05)',
                        pointerEvents: 'none'
                      }} />
                    </div>
                  );
                })}
              </div>

              {/* Chart Area */}
              <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column'
              }}>
                {/* Bars Container */}
                <div style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-around',
                  padding: '0 16px',
                  gap: '4px',
                  position: 'relative'
                }}>
                  {/* Veri yoksa mesaj göster */}
                  {allConsumptionValues.length === 0 && (
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      textAlign: 'center',
                      color: '#64748b'
                    }}>
                      <div style={{ fontSize: '48px', marginBottom: '12px' }}>📊</div>
                      <div style={{ fontSize: '14px' }}>Bu bina için elektrik verisi bulunamadı</div>
                    </div>
                  )}
                  {months.map((month, monthIdx) => (
                    <div key={monthIdx} style={{
                      flex: 1,
                      height: '100%',
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                      gap: '2px',
                      maxWidth: '80px'
                    }}>
                      {electricityDataByYear.map(({ year, data }) => {
                        const monthData = data[monthIdx];
                        if (!monthData) return null;

                        const heightPercent = (monthData.consumption / maxElectricityValue) * 100;
                        const barWidth = selectedYears.length === 1 ? '60%' :
                                        selectedYears.length === 2 ? '40%' : '28%';

                        return (
                          <div
                            key={year}
                            style={{
                              width: barWidth,
                              height: `${Math.max(heightPercent, 1)}%`,
                              background: yearColors[year],
                              borderRadius: '3px 3px 0 0',
                              transition: 'all 0.3s ease',
                              cursor: 'pointer',
                              minWidth: '8px'
                            }}
                            title={`${month} ${year}: ${(monthData.consumption / 1000).toFixed(1)} MWh`}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.opacity = '0.7';
                              e.currentTarget.style.transform = 'scaleY(1.02)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.opacity = '1';
                              e.currentTarget.style.transform = 'scaleY(1)';
                            }}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>

                {/* X-Axis */}
                <div style={{
                  height: '30px',
                  display: 'flex',
                  justifyContent: 'space-around',
                  alignItems: 'center',
                  borderTop: '1px solid rgba(255,255,255,0.1)',
                  padding: '0 16px'
                }}>
                  {months.map((month, idx) => (
                    <div key={idx} style={{
                      flex: 1,
                      textAlign: 'center',
                      fontSize: '11px',
                      color: '#94a3b8',
                      maxWidth: '80px'
                    }}>
                      {month.substring(0, 3)}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Y-Axis Label */}
            <div style={{
              textAlign: 'center',
              marginTop: '8px',
              fontSize: '11px',
              color: '#64748b'
            }}>
              MWh (Megawatt Saat)
            </div>
          </div>
        </>
      )}

      {/* ESG View */}
      {viewMode === 'esg' && (
        <>
          {/* ESG Trend Summary Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '16px',
            marginBottom: '32px'
          }}>
            {[
              { key: 'total', label: 'Toplam Skor', color: '#3b82f6', icon: '📊' },
              { key: 'ÇEVRESEL', label: 'Çevresel', color: '#10b981', icon: '🌿' },
              { key: 'SOSYAL', label: 'Sosyal', color: '#8b5cf6', icon: '👥' },
              { key: 'YÖNETİŞİM', label: 'Yönetişim', color: '#f59e0b', icon: '⚖️' }
            ].map(({ key, label, color, icon }) => {
              const firstMonth = esgHistoricalData[0][key];
              const lastMonth = esgHistoricalData[esgHistoricalData.length - 1][key];
              const change = lastMonth - firstMonth;
              const changePercent = ((change / firstMonth) * 100).toFixed(1);

              return (
                <div key={key} style={{
                  padding: '20px',
                  borderRadius: '16px',
                  background: `${color}15`,
                  border: `1px solid ${color}40`
                }}>
                  <div style={{ fontSize: '24px', marginBottom: '8px' }}>
                    {icon}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                    {label}
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '8px',
                    marginBottom: '4px'
                  }}>
                    <span style={{ fontSize: '28px', fontWeight: '700', color }}>
                      {currentScores[key]}%
                    </span>
                    <span style={{
                      fontSize: '14px',
                      fontWeight: '600',
                      color: change > 0 ? '#10b981' : change < 0 ? '#ef4444' : '#64748b'
                    }}>
                      {change > 0 ? '↑' : change < 0 ? '↓' : '→'} {Math.abs(change)}
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>
                    Yıllık: {changePercent > 0 ? '+' : ''}{changePercent}%
                  </div>
                </div>
              );
            })}
          </div>

          {/* ESG Trend Chart */}
          <div style={{
            padding: '24px',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.03)'
          }}>
            <h3 style={{
              margin: '0 0 24px 0',
              fontSize: '16px',
              color: '#e2e8f0'
            }}>
              Aylık ESG Performans Grafiği ({currentYear})
            </h3>

            {/* Legend */}
            <div style={{
              display: 'flex',
              gap: '24px',
              marginBottom: '24px',
              fontSize: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '16px', height: '3px', background: '#10b981' }} />
                <span style={{ color: '#94a3b8' }}>Çevresel</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '16px', height: '3px', background: '#8b5cf6' }} />
                <span style={{ color: '#94a3b8' }}>Sosyal</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '16px', height: '3px', background: '#f59e0b' }} />
                <span style={{ color: '#94a3b8' }}>Yönetişim</span>
              </div>
            </div>

            {/* Chart */}
            <div style={{
              height: '300px',
              display: 'flex',
              alignItems: 'flex-end',
              gap: '24px',
              padding: '0 20px'
            }}>
              {esgHistoricalData.map((data, idx) => (
                <div key={idx} style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  {/* Bars */}
                  <div style={{
                    width: '100%',
                    height: '250px',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                    gap: '4px',
                    position: 'relative'
                  }}>
                    {/* Environmental */}
                    <div style={{
                      flex: 1,
                      height: `${(data.ÇEVRESEL / maxESGValue) * 100}%`,
                      minHeight: '20px',
                      background: 'linear-gradient(180deg, #10b981, #059669)',
                      borderRadius: '6px 6px 0 0',
                      transition: 'height 0.5s ease',
                      position: 'relative'
                    }}>
                      {idx === esgHistoricalData.length - 1 && (
                        <div style={{
                          position: 'absolute',
                          top: '-24px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          fontSize: '11px',
                          fontWeight: '600',
                          color: '#10b981',
                          whiteSpace: 'nowrap'
                        }}>
                          {data.ÇEVRESEL}%
                        </div>
                      )}
                    </div>

                    {/* Social */}
                    <div style={{
                      flex: 1,
                      height: `${(data.SOSYAL / maxESGValue) * 100}%`,
                      minHeight: '20px',
                      background: 'linear-gradient(180deg, #8b5cf6, #7c3aed)',
                      borderRadius: '6px 6px 0 0',
                      transition: 'height 0.5s ease',
                      position: 'relative'
                    }}>
                      {idx === esgHistoricalData.length - 1 && (
                        <div style={{
                          position: 'absolute',
                          top: '-24px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          fontSize: '11px',
                          fontWeight: '600',
                          color: '#8b5cf6',
                          whiteSpace: 'nowrap'
                        }}>
                          {data.SOSYAL}%
                        </div>
                      )}
                    </div>

                    {/* Governance */}
                    <div style={{
                      flex: 1,
                      height: `${(data.YÖNETİŞİM / maxESGValue) * 100}%`,
                      minHeight: '20px',
                      background: 'linear-gradient(180deg, #f59e0b, #d97706)',
                      borderRadius: '6px 6px 0 0',
                      transition: 'height 0.5s ease',
                      position: 'relative'
                    }}>
                      {idx === esgHistoricalData.length - 1 && (
                        <div style={{
                          position: 'absolute',
                          top: '-24px',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          fontSize: '11px',
                          fontWeight: '600',
                          color: '#f59e0b',
                          whiteSpace: 'nowrap'
                        }}>
                          {data.YÖNETİŞİM}%
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Month Label */}
                  <div style={{
                    fontSize: '11px',
                    color: '#94a3b8',
                    fontWeight: idx === esgHistoricalData.length - 1 ? '600' : '400'
                  }}>
                    {data.month.substring(0, 3)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Binalar Arası Karşılaştırma - Sadece Elektrik Modunda */}
      {viewMode === 'electricity' && (
        <div style={{
          marginTop: '32px',
          padding: '24px',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(255,255,255,0.03)'
        }}>
          <h3 style={{
            margin: '0 0 24px 0',
            fontSize: '18px',
            fontWeight: '600',
            color: '#e2e8f0',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            🏢 Tüm Binalar - Yıllık Elektrik Tüketimi
            <span style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#64748b',
              marginLeft: 'auto'
            }}>
              Yıl: {selectedYears[0]}
            </span>
          </h3>

          {/* Binalar Tablosu */}
          <div style={{
            overflowX: 'auto'
          }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px'
            }}>
              <thead>
                <tr style={{
                  borderBottom: '1px solid rgba(255,255,255,0.1)',
                  color: '#94a3b8'
                }}>
                  <th style={{
                    padding: '12px 16px',
                    textAlign: 'left',
                    fontWeight: '600',
                    fontSize: '12px'
                  }}>Bina Adı</th>
                  <th style={{
                    padding: '12px 16px',
                    textAlign: 'left',
                    fontWeight: '600',
                    fontSize: '12px'
                  }}>Tip</th>
                  <th style={{
                    padding: '12px 16px',
                    textAlign: 'right',
                    fontWeight: '600',
                    fontSize: '12px'
                  }}>Alan (m²)</th>
                  <th style={{
                    padding: '12px 16px',
                    textAlign: 'right',
                    fontWeight: '600',
                    fontSize: '12px'
                  }}>Yıllık Tüketim</th>
                  <th style={{
                    padding: '12px 16px',
                    textAlign: 'right',
                    fontWeight: '600',
                    fontSize: '12px'
                  }}>Yoğunluk (kWh/m²)</th>
                  <th style={{
                    padding: '12px 16px',
                    textAlign: 'right',
                    fontWeight: '600',
                    fontSize: '12px'
                  }}>Yıllık Değişim</th>
                </tr>
              </thead>
              <tbody>
                {buildings.map(building => {
                  const buildingStats = building.electricityData
                    ? calculateElectricityStats(building.electricityData, selectedYears[0])
                    : null;

                  if (!buildingStats) return null;

                  const intensity = (buildingStats.totalConsumption / building.area).toFixed(1);
                  const changePercent = buildingStats.yoyChangePercent;
                  const isPositive = changePercent > 0;
                  const isNegative = changePercent < 0;

                  return (
                    <tr key={building.id} style={{
                      borderBottom: '1px solid rgba(255,255,255,0.05)',
                      transition: 'background 0.2s',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                    onClick={() => setSelectedBuilding(building)}>
                      <td style={{
                        padding: '16px',
                        color: '#e2e8f0',
                        fontWeight: selectedBuilding.id === building.id ? '600' : '400'
                      }}>
                        {selectedBuilding.id === building.id && '→ '}
                        {building.name}
                      </td>
                      <td style={{
                        padding: '16px',
                        color: '#94a3b8'
                      }}>
                        {building.type}
                      </td>
                      <td style={{
                        padding: '16px',
                        textAlign: 'right',
                        color: '#94a3b8'
                      }}>
                        {building.area.toLocaleString('tr-TR')}
                      </td>
                      <td style={{
                        padding: '16px',
                        textAlign: 'right',
                        color: '#e2e8f0',
                        fontWeight: '600'
                      }}>
                        {buildingStats.totalConsumptionMWh} MWh
                      </td>
                      <td style={{
                        padding: '16px',
                        textAlign: 'right',
                        color: '#94a3b8'
                      }}>
                        {intensity}
                      </td>
                      <td style={{
                        padding: '16px',
                        textAlign: 'right',
                        fontWeight: '600',
                        color: isNegative ? '#10b981' : isPositive ? '#ef4444' : '#64748b'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                          {isPositive && '↑'}
                          {isNegative && '↓'}
                          {!isPositive && !isNegative && '→'}
                          <span>{Math.abs(changePercent)}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Toplam İstatistikler */}
          <div style={{
            marginTop: '24px',
            padding: '20px',
            borderRadius: '12px',
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '16px'
          }}>
            <div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
                Toplam Tüketim
              </div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#10b981' }}>
                {(() => {
                  const total = buildings.reduce((sum, b) => {
                    const stats = b.electricityData ? calculateElectricityStats(b.electricityData, selectedYears[0]) : null;
                    return sum + (stats ? stats.totalConsumption : 0);
                  }, 0);
                  return (total / 1000).toFixed(2);
                })()}  MWh
              </div>
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
                Ortalama Bina Başı
              </div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#10b981' }}>
                {(() => {
                  const total = buildings.reduce((sum, b) => {
                    const stats = b.electricityData ? calculateElectricityStats(b.electricityData, selectedYears[0]) : null;
                    return sum + (stats ? stats.totalConsumption : 0);
                  }, 0);
                  const validBuildings = buildings.filter(b => b.electricityData);
                  return validBuildings.length > 0 ? ((total / validBuildings.length) / 1000).toFixed(2) : '0.00';
                })()}  MWh
              </div>
            </div>
            <div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
                Ortalama Değişim
              </div>
              <div style={{ fontSize: '20px', fontWeight: '700', color: '#10b981' }}>
                {(() => {
                  const changes = buildings.map(b => {
                    const stats = b.electricityData ? calculateElectricityStats(b.electricityData, selectedYears[0]) : null;
                    return stats ? stats.yoyChangePercent : 0;
                  }).filter(c => c !== 0);
                  const avgChange = changes.length > 0 ? (changes.reduce((sum, c) => sum + c, 0) / changes.length).toFixed(1) : '0.0';
                  return avgChange;
                })()}%
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrendView;
