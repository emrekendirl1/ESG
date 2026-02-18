import React, { useEffect, useRef, useState, useMemo } from 'react';
import { calculateScores, getScoreColor, getCompletionStats } from '../../utils/scoreCalculations';
import { esgParameters, buildingTypes } from '../../constants/esgData';
import { useAirQuality, AIR_QUALITY_PARAMS } from '../../hooks/useAirQuality';
import { useEmergencyAccess } from '../../hooks/useEmergencyAccess';
import { usePublicTransport } from '../../hooks/usePublicTransport';
import { useEvCharging } from '../../hooks/useEvCharging';
import { useMobileSignal } from '../../hooks/useMobileSignal';
import { useInternetInfra } from '../../hooks/useInternetInfra';
import { useZoningCompliance } from '../../hooks/useZoningCompliance';
import { useGreenArea } from '../../hooks/useGreenArea';
import { useSchoolProximity } from '../../hooks/useSchoolProximity';
import { useToast } from '../../hooks/useToast';
import { getCalculatorComponent } from '../Calculators';
import { calculateElectricityStats } from '../../utils/electricityData';
import { calculateWaterStats } from '../../utils/waterData';
import { calculateEmissionsStats, calculateEmissionBreakdown } from '../../utils/emissionsData';

/**
 * Bina ekleme/düzenleme form komponenti
 * ParameterTemplateView tasarım dilini kullanır:
 * - Kategori grid kartları
 * - İki panelli layout (parametre listesi + detay paneli)
 * - Organize styles objesi
 */
const FormView = ({
  isNew,
  editingBuilding,
  formData,
  setFormData,
  activeTab,
  setActiveTab,
  openCategory,
  setOpenCategory,
  onCancel,
  onSave
}) => {
  const toast = useToast();
  const [selectedParamCode, setSelectedParamCode] = useState(null);
  const [saving, setSaving] = useState(false);

  const completionStats = getCompletionStats(formData.scores);
  const liveScores = calculateScores({ scores: formData.scores });

  // Hooks
  const { loading: airLoading, fetchAirQualityByAddress, getAQIColor, getAQILevel } = useAirQuality();
  const { loading: emergencyLoading, calculateEmergencyAccess, getAccessTimeColor } = useEmergencyAccess();
  const { loading: transportLoading, calculatePublicTransportAccess, getTransportDistanceColor } = usePublicTransport();
  const { loading: evLoading, calculateEvCharging, getEvChargingColor } = useEvCharging();
  const { loading: mobileLoading, calculateMobileSignal, getMobileSignalColor } = useMobileSignal();
  const { loading: internetLoading, calculateInternetInfra, getInternetInfraColor } = useInternetInfra();
  const { loading: zoningLoading, calculateZoningCompliance, getZoningScoreColor } = useZoningCompliance();
  const { loading: greenAreaLoading, calculateGreenAreaAccess, getGreenAreaDistanceColor } = useGreenArea();
  const { loading: schoolLoading, calculateSchoolProximity, getSchoolDistanceColor } = useSchoolProximity();

  // Tüketim verileri (düzenleme modunda mevcut bina verisinden)
  const currentYear = new Date().getFullYear();
  const elecStats = useMemo(() => formData.electricityData ? calculateElectricityStats(formData.electricityData, currentYear) : null, [formData.electricityData, currentYear]);
  const waterStats = useMemo(() => formData.waterData ? calculateWaterStats(formData.waterData, currentYear) : null, [formData.waterData, currentYear]);
  const emissionStats = useMemo(() => formData.emissionsData ? calculateEmissionsStats(formData.emissionsData, currentYear) : null, [formData.emissionsData, currentYear]);
  const emissionBreakdown = useMemo(() => emissionStats ? calculateEmissionBreakdown(parseFloat(emissionStats.totalEmissions)) : null, [emissionStats]);

  const hasCalculated = useRef(false);

  // Düzenleme modunda koordinatlar varsa otomatik hesapla
  useEffect(() => {
    if (!isNew && formData.latitude && formData.longitude && !hasCalculated.current) {
      hasCalculated.current = true;
      const runEmergencyCalc = async () => {
        const data = await calculateEmergencyAccess(formData.latitude, formData.longitude);
        if (data) {
          setFormData(prev => ({
            ...prev,
            emergencyAccessData: data,
            scores: { ...prev.scores, 'SOC-EM06': data.scoreValue }
          }));
        }
      };
      const runTransportCalc = async () => {
        const data = await calculatePublicTransportAccess(formData.latitude, formData.longitude);
        if (data) {
          setFormData(prev => ({
            ...prev,
            publicTransportData: data,
            scores: { ...prev.scores, 'ENV-U01': data.scoreValue }
          }));
        }
      };
      const runEvChargingCalc = async () => {
        const data = await calculateEvCharging(formData.latitude, formData.longitude);
        if (data) {
          setFormData(prev => ({
            ...prev,
            evChargingData: data,
            scores: { ...prev.scores, 'ENV-U04': data.scoreValue }
          }));
        }
      };
      const runMobileSignalCalc = async () => {
        const data = await calculateMobileSignal(formData.latitude, formData.longitude);
        if (data) {
          setFormData(prev => ({
            ...prev,
            mobileSignalData: data,
            scores: { ...prev.scores, 'SOC-DG02': data.scoreValue }
          }));
        }
      };
      const runInternetInfraCalc = async () => {
        const data = await calculateInternetInfra(formData.latitude, formData.longitude);
        if (data) {
          setFormData(prev => ({
            ...prev,
            internetInfraData: data,
            scores: { ...prev.scores, 'SOC-DG01': data.scoreValue }
          }));
        }
      };
      const runZoningCalc = async () => {
        const data = await calculateZoningCompliance(formData.latitude, formData.longitude, formData.type);
        if (data) {
          setFormData(prev => ({
            ...prev,
            zoningData: data,
            scores: { ...prev.scores, 'GOV-OW05': data.scoreValue }
          }));
        }
      };
      const runGreenAreaCalc = async () => {
        const data = await calculateGreenAreaAccess(formData.latitude, formData.longitude);
        if (data) {
          setFormData(prev => ({
            ...prev,
            greenAreaData: data,
            scores: { ...prev.scores, 'SOC-SI04': data.scoreValue }
          }));
        }
      };
      const runSchoolCalc = async () => {
        const data = await calculateSchoolProximity(formData.latitude, formData.longitude);
        if (data) {
          setFormData(prev => ({
            ...prev,
            schoolData: data,
            scores: { ...prev.scores, 'SOC-SI02': data.scoreValue }
          }));
        }
      };
      runEmergencyCalc();
      runTransportCalc();
      runEvChargingCalc();
      runMobileSignalCalc();
      runInternetInfraCalc();
      runZoningCalc();
      runGreenAreaCalc();
      runSchoolCalc();
    }
  }, [isNew, formData.latitude, formData.longitude, formData.type, calculateEmergencyAccess, calculatePublicTransportAccess, calculateEvCharging, calculateMobileSignal, calculateInternetInfra, calculateZoningCompliance, calculateGreenAreaAccess, calculateSchoolProximity, setFormData]);

  // Kategori değişince seçili parametreyi sıfırla
  useEffect(() => {
    setSelectedParamCode(null);
  }, [openCategory]);

  // ESG sekmesine geçince ilk kategoriyi otomatik seç
  useEffect(() => {
    if (activeTab !== 'info' && esgParameters[activeTab]) {
      const categories = Object.keys(esgParameters[activeTab].categories);
      if (categories.length > 0) {
        setOpenCategory(categories[0]);
      }
    }
    setSelectedParamCode(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // --- Handlers ---
  const handleFetchAirQuality = async () => {
    if (!formData.address) {
      toast.warning('Lütfen önce bina adresini girin');
      return;
    }
    const data = await fetchAirQualityByAddress(formData.address);
    if (data) {
      setFormData({
        ...formData,
        airQualityData: data,
        scores: { ...formData.scores, 'ENV-AQ01': data.scoreValue }
      });
    }
  };

  const handleCalculateEmergencyAccess = async () => {
    if (!formData.latitude || !formData.longitude) {
      toast.warning('Lütfen koordinat (enlem ve boylam) giriniz');
      return;
    }
    const data = await calculateEmergencyAccess(formData.latitude, formData.longitude);
    if (data) {
      setFormData({
        ...formData,
        emergencyAccessData: data,
        scores: { ...formData.scores, 'SOC-EM06': data.scoreValue }
      });
    }
  };

  const handleCalculatePublicTransport = async () => {
    if (!formData.latitude || !formData.longitude) {
      toast.warning('Lütfen koordinat (enlem ve boylam) giriniz');
      return;
    }
    const data = await calculatePublicTransportAccess(formData.latitude, formData.longitude);
    if (data) {
      setFormData({
        ...formData,
        publicTransportData: data,
        scores: { ...formData.scores, 'ENV-U01': data.scoreValue }
      });
    }
  };

  const handleCalculateEvCharging = async () => {
    if (!formData.latitude || !formData.longitude) {
      toast.warning('Lütfen koordinat (enlem ve boylam) giriniz');
      return;
    }
    const data = await calculateEvCharging(formData.latitude, formData.longitude);
    if (data) {
      setFormData({
        ...formData,
        evChargingData: data,
        scores: { ...formData.scores, 'ENV-U04': data.scoreValue }
      });
    }
  };

  const handleCalculateMobileSignal = async () => {
    if (!formData.latitude || !formData.longitude) {
      toast.warning('Lütfen koordinat (enlem ve boylam) giriniz');
      return;
    }
    const data = await calculateMobileSignal(formData.latitude, formData.longitude);
    if (data) {
      setFormData({
        ...formData,
        mobileSignalData: data,
        scores: { ...formData.scores, 'SOC-DG02': data.scoreValue }
      });
    }
  };

  const handleCalculateInternetInfra = async () => {
    if (!formData.latitude || !formData.longitude) {
      toast.warning('Lütfen koordinat (enlem ve boylam) giriniz');
      return;
    }
    const data = await calculateInternetInfra(formData.latitude, formData.longitude);
    if (data) {
      setFormData({
        ...formData,
        internetInfraData: data,
        scores: { ...formData.scores, 'SOC-DG01': data.scoreValue }
      });
    }
  };

  const handleCalculateZoning = async () => {
    if (!formData.latitude || !formData.longitude) {
      toast.warning('Lütfen koordinat (enlem ve boylam) giriniz');
      return;
    }
    const data = await calculateZoningCompliance(formData.latitude, formData.longitude, formData.type);
    if (data) {
      setFormData({
        ...formData,
        zoningData: data,
        scores: { ...formData.scores, 'GOV-OW05': data.scoreValue }
      });
    }
  };

  const handleCalculateGreenArea = async () => {
    if (!formData.latitude || !formData.longitude) {
      toast.warning('Lütfen koordinat (enlem ve boylam) giriniz');
      return;
    }
    const data = await calculateGreenAreaAccess(formData.latitude, formData.longitude);
    if (data) {
      setFormData({
        ...formData,
        greenAreaData: data,
        scores: { ...formData.scores, 'SOC-SI04': data.scoreValue }
      });
    }
  };

  const handleCalculateSchool = async () => {
    if (!formData.latitude || !formData.longitude) {
      toast.warning('Lütfen koordinat (enlem ve boylam) giriniz');
      return;
    }
    const data = await calculateSchoolProximity(formData.latitude, formData.longitude);
    if (data) {
      setFormData({
        ...formData,
        schoolData: data,
        scores: { ...formData.scores, 'SOC-SI02': data.scoreValue }
      });
    }
  };

  // --- Computed values ---
  const currentParams = (activeTab !== 'info' && openCategory)
    ? (esgParameters[activeTab]?.categories[openCategory] || [])
    : [];

  const selectedParam = selectedParamCode
    ? currentParams.find(p => p.code === selectedParamCode)
    : null;

  const sectionColor = activeTab !== 'info'
    ? (esgParameters[activeTab]?.color || '#8b5cf6')
    : '#10b981';

  // --- Styles ---
  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      color: 'white',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    header: {
      borderBottom: '1px solid rgba(255,255,255,0.1)',
      padding: '16px 24px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      background: 'rgba(15,23,42,0.8)',
      backdropFilter: 'blur(10px)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    },
    cancelBtn: {
      padding: '10px 16px',
      borderRadius: '10px',
      border: 'none',
      background: 'rgba(255,255,255,0.1)',
      color: 'white',
      cursor: 'pointer',
      fontWeight: '500'
    },
    saveBtn: {
      padding: '14px 28px',
      borderRadius: '12px',
      border: 'none',
      background: 'linear-gradient(135deg, #10b981, #059669)',
      color: 'white',
      fontWeight: '600',
      cursor: 'pointer',
      fontSize: '15px'
    },
    // Tab Toggle - ParameterTemplateView viewToggle pattern
    tabToggle: {
      display: 'flex',
      background: 'rgba(30, 41, 59, 0.8)',
      borderRadius: '12px',
      padding: '4px',
      margin: '16px 24px',
      border: '1px solid rgba(255,255,255,0.1)'
    },
    tabBtn: (isActive, color) => ({
      flex: 1,
      padding: '12px 16px',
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
      background: isActive ? `linear-gradient(135deg, ${color}, ${color}cc)` : 'transparent',
      color: isActive ? '#ffffff' : '#94a3b8'
    }),
    content: {
      padding: '0 24px 24px'
    },
    // Form card - building info
    formCard: {
      background: 'rgba(30, 41, 59, 0.5)',
      borderRadius: '16px',
      border: '1px solid rgba(255,255,255,0.05)',
      padding: '28px'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '20px'
    },
    inputGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px'
    },
    inputLabel: {
      fontSize: '12px',
      fontWeight: '600',
      color: '#94a3b8',
      textTransform: 'uppercase'
    },
    input: {
      padding: '12px 16px',
      borderRadius: '10px',
      border: '1px solid rgba(255,255,255,0.1)',
      background: 'rgba(30, 41, 59, 0.8)',
      color: '#e2e8f0',
      fontSize: '14px',
      boxSizing: 'border-box',
      width: '100%'
    },
    typeGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: '10px'
    },
    typeCard: (isActive) => ({
      padding: '16px',
      borderRadius: '12px',
      border: isActive ? '2px solid #10b981' : '1px solid rgba(255,255,255,0.1)',
      background: isActive ? 'rgba(16,185,129,0.15)' : 'rgba(30, 41, 59, 0.5)',
      color: 'white',
      cursor: 'pointer',
      textAlign: 'center',
      transition: 'all 0.2s'
    }),
    // Category Grid - ParameterTemplateView pattern
    categoryGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
      gap: '12px',
      marginBottom: '24px'
    },
    categoryCard: (isActive, color) => ({
      padding: '16px',
      borderRadius: '12px',
      border: isActive ? `2px solid ${color}` : '1px solid rgba(255,255,255,0.1)',
      background: isActive ? `${color}15` : 'rgba(30, 41, 59, 0.5)',
      cursor: 'pointer',
      transition: 'border-color 0.2s, background 0.2s',
      textAlign: 'center'
    }),
    // Main Grid - two panel layout
    mainGrid: {
      display: 'flex',
      gap: '24px',
      alignItems: 'flex-start'
    },
    // Parameter List - left panel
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
    parameterItems: {
      height: 'calc(600px - 56px)',
      overflowY: 'auto'
    },
    parameterItem: (isActive, color) => ({
      padding: '14px 16px',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      cursor: 'pointer',
      background: isActive ? `${color}15` : 'transparent',
      borderLeft: isActive ? `3px solid ${color}` : '3px solid transparent',
      transition: 'background 0.15s, border-left-color 0.15s',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }),
    // Detail Panel - right panel
    detailContainer: {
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
    detailCard: {
      background: 'rgba(30, 41, 59, 0.5)',
      borderRadius: '12px',
      border: '1px solid rgba(255,255,255,0.05)',
      overflow: 'hidden',
      maxHeight: '600px',
      overflowY: 'auto'
    },
    detailHeader: (color) => ({
      padding: '20px',
      borderBottom: '1px solid rgba(255,255,255,0.1)',
      background: `${color}10`
    }),
    detailBody: {
      padding: '20px'
    },
    optionsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
      gap: '10px'
    },
    optionCard: (isSelected, color) => ({
      padding: '14px 16px',
      borderRadius: '10px',
      textAlign: 'left',
      cursor: 'pointer',
      transition: 'all 0.2s',
      border: isSelected ? `2px solid ${color}` : '1px solid rgba(255,255,255,0.1)',
      background: isSelected ? `${color}20` : 'rgba(255,255,255,0.03)',
      color: 'white',
      transform: isSelected ? 'scale(1.02)' : 'scale(1)'
    }),
    // Special section base
    specialSection: (bgColor, borderColor) => ({
      marginTop: '16px',
      padding: '16px',
      borderRadius: '12px',
      background: `rgba(${bgColor}, 0.1)`,
      border: `1px solid rgba(${borderColor}, 0.3)`
    }),
    specialBtn: (bgGradient, isEnabled) => ({
      padding: '8px 14px',
      borderRadius: '8px',
      border: 'none',
      background: isEnabled ? bgGradient : 'rgba(255,255,255,0.1)',
      color: 'white',
      fontSize: '12px',
      fontWeight: '600',
      cursor: isEnabled ? 'pointer' : 'not-allowed',
      opacity: isEnabled ? 1 : 0.5,
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    }),
    autoScoreBadge: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '10px 12px',
      borderRadius: '8px',
      background: 'rgba(16, 185, 129, 0.15)',
      border: '1px solid rgba(16, 185, 129, 0.3)'
    }
  };

  // --- Render: Hava Kalitesi ---
  const renderAirQualitySection = () => (
    <div style={styles.specialSection('59, 130, 246', '59, 130, 246')}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>🌬️</span>
          <span style={{ fontWeight: '600', fontSize: '14px', color: '#60a5fa' }}>Hava Kalitesi Verisi (OpenAQ API)</span>
        </div>
        <button
          onClick={handleFetchAirQuality}
          disabled={airLoading || !formData.address}
          style={styles.specialBtn('linear-gradient(135deg, #3b82f6, #2563eb)', !!formData.address)}
        >
          {airLoading ? '⏳ Yükleniyor...' : '📡 Hava Kalitesini Çek'}
        </button>
      </div>

      {!formData.address && (
        <p style={{ margin: '0 0 12px', fontSize: '11px', color: '#f59e0b' }}>
          ⚠️ Veri çekmek için önce "Bina Bilgileri" sekmesinden adres giriniz
        </p>
      )}

      {formData.airQualityData && (
        <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
            <div style={{
              width: '70px', height: '70px', borderRadius: '12px',
              background: getAQIColor(formData.airQualityData.aqi),
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white'
            }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{formData.airQualityData.aqi}</div>
              <div style={{ fontSize: '10px' }}>AQI</div>
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: getAQIColor(formData.airQualityData.aqi) }}>
                {getAQILevel(formData.airQualityData.aqi)}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                📍 {formData.airQualityData.station?.name || 'Bilinmiyor'}
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>
                {formData.airQualityData.station?.city}, {formData.airQualityData.station?.distance}km uzaklıkta
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '12px' }}>
            {Object.entries(formData.airQualityData.measurements || {}).slice(0, 4).map(([key, val]) => (
              <div key={key} style={{ padding: '8px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase' }}>{AIR_QUALITY_PARAMS[key]?.name || key}</div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#e2e8f0' }}>{val.value?.toFixed(1)}</div>
                <div style={{ fontSize: '9px', color: '#64748b' }}>{val.unit}</div>
              </div>
            ))}
          </div>

          <div style={styles.autoScoreBadge}>
            <span style={{ fontSize: '12px', color: '#6ee7b7' }}>
              ✅ Otomatik skor: <strong>{formData.airQualityData.scoreValue}</strong>
            </span>
            <span style={{ fontSize: '10px', color: '#64748b' }}>
              {formData.airQualityData.isDemo ? '(Demo veri)' : `Kaynak: ${formData.airQualityData.source}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );

  // --- Render: Acil Servis Erişim ---
  const renderEmergencySection = () => (
    <div style={styles.specialSection('239, 68, 68', '239, 68, 68')}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>🏥</span>
          <span style={{ fontWeight: '600', fontSize: '14px', color: '#f87171' }}>Acil Servis Erişim Süresi</span>
        </div>
        <button
          onClick={handleCalculateEmergencyAccess}
          disabled={emergencyLoading || !formData.latitude || !formData.longitude}
          style={styles.specialBtn('linear-gradient(135deg, #ef4444, #dc2626)', !!(formData.latitude && formData.longitude))}
        >
          {emergencyLoading ? '⏳ Hesaplanıyor...' : '📍 Mesafe Hesapla'}
        </button>
      </div>

      {(!formData.latitude || !formData.longitude) && (
        <p style={{ margin: '0 0 12px', fontSize: '11px', color: '#f59e0b' }}>
          ⚠️ Koordinatlar henüz yüklenmedi. Binayı kaydedip düzenleme sayfasından tekrar deneyin
        </p>
      )}

      {formData.emergencyAccessData?.nearestHospital && (
        <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
            <div style={{
              width: '70px', height: '70px', borderRadius: '12px',
              background: getAccessTimeColor(formData.emergencyAccessData.nearestHospital?.estimatedTime),
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white'
            }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{formData.emergencyAccessData.nearestHospital?.estimatedTime}</div>
              <div style={{ fontSize: '10px' }}>dakika</div>
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: getAccessTimeColor(formData.emergencyAccessData.nearestHospital?.estimatedTime) }}>
                {formData.emergencyAccessData.scoreValue}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                🏥 {formData.emergencyAccessData.nearestHospital?.name || 'Bilinmiyor'}
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>
                {formData.emergencyAccessData.nearestHospital?.distance} km uzaklıkta
              </div>
            </div>
          </div>

          {formData.emergencyAccessData.allHospitals?.length > 1 && (
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '6px' }}>Diğer Yakın Hastaneler:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {formData.emergencyAccessData.allHospitals.slice(1, 4).map((h, i) => (
                  <span key={i} style={{ padding: '4px 8px', borderRadius: '6px', background: 'rgba(255,255,255,0.1)', fontSize: '10px', color: '#94a3b8' }}>
                    {h.name} ({h.estimatedTime} dk)
                  </span>
                ))}
              </div>
            </div>
          )}

          {formData.emergencyAccessData.coordinates && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
              <div style={{ fontSize: '11px', color: '#93c5fd', marginBottom: '4px' }}>📍 Bulunan Konum:</div>
              <div style={{ fontSize: '10px', color: '#94a3b8', marginBottom: '6px' }}>
                {formData.emergencyAccessData.coordinates.displayName || 'Konum bilgisi'}
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '10px', color: '#64748b' }}>
                  {formData.emergencyAccessData.coordinates.lat?.toFixed(5)}, {formData.emergencyAccessData.coordinates.lng?.toFixed(5)}
                </span>
                <a
                  href={`https://www.google.com/maps?q=${formData.emergencyAccessData.coordinates.lat},${formData.emergencyAccessData.coordinates.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: '10px', color: '#60a5fa', textDecoration: 'none' }}
                >
                  🗺️ Haritada Gör
                </a>
              </div>
              {formData.emergencyAccessData.coordinates.searchedWith &&
               formData.emergencyAccessData.coordinates.searchedWith !== formData.emergencyAccessData.coordinates.originalAddress && (
                <div style={{ fontSize: '9px', color: '#f59e0b', marginTop: '6px' }}>
                  ⚠️ Tam adres bulunamadı, "{formData.emergencyAccessData.coordinates.searchedWith}" ile arandı
                </div>
              )}
            </div>
          )}

          <div style={styles.autoScoreBadge}>
            <span style={{ fontSize: '12px', color: '#6ee7b7' }}>
              ✅ Otomatik skor: <strong>{formData.emergencyAccessData.scoreValue}</strong>
            </span>
            <span style={{ fontSize: '10px', color: '#64748b' }}>
              {formData.emergencyAccessData.isDemo ? '(Tahmini veri)' : `Kaynak: ${formData.emergencyAccessData.source}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );

  // --- Render: Toplu Taşıma ---
  const renderTransportSection = () => (
    <div style={styles.specialSection('59, 130, 246', '59, 130, 246')}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>🚌</span>
          <span style={{ fontWeight: '600', fontSize: '14px', color: '#60a5fa' }}>Toplu Taşıma Erişimi</span>
        </div>
        <button
          onClick={handleCalculatePublicTransport}
          disabled={transportLoading || !formData.latitude || !formData.longitude}
          style={styles.specialBtn('linear-gradient(135deg, #3b82f6, #2563eb)', !!(formData.latitude && formData.longitude))}
        >
          {transportLoading ? '⏳ Aranıyor...' : '🚏 Durak Bul'}
        </button>
      </div>

      {(!formData.latitude || !formData.longitude) && (
        <p style={{ margin: '0 0 12px', fontSize: '11px', color: '#f59e0b' }}>
          ⚠️ Koordinatlar henüz yüklenmedi. Binayı kaydedip düzenleme sayfasından tekrar deneyin
        </p>
      )}

      {formData.publicTransportData?.nearestStop && (
        <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
            <div style={{
              width: '70px', height: '70px', borderRadius: '12px',
              background: getTransportDistanceColor(formData.publicTransportData.nearestStop?.distance),
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white'
            }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{formData.publicTransportData.nearestStop?.distance}</div>
              <div style={{ fontSize: '10px' }}>metre</div>
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: getTransportDistanceColor(formData.publicTransportData.nearestStop?.distance) }}>
                {formData.publicTransportData.scoreValue}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                {formData.publicTransportData.nearestStop?.icon} {formData.publicTransportData.nearestStop?.name || 'Bilinmiyor'}
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>
                ~{formData.publicTransportData.nearestStop?.walkingTime} dk yürüme
              </div>
            </div>
          </div>

          {formData.publicTransportData.allStops?.length > 1 && (
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '6px' }}>Diğer Yakın Duraklar:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {formData.publicTransportData.allStops.slice(1, 5).map((s, i) => (
                  <span key={i} style={{ padding: '4px 8px', borderRadius: '6px', background: 'rgba(255,255,255,0.1)', fontSize: '10px', color: '#94a3b8' }}>
                    {s.icon} {s.name} ({s.distance}m)
                  </span>
                ))}
              </div>
            </div>
          )}

          {formData.publicTransportData.coordinates && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
              <div style={{ fontSize: '11px', color: '#93c5fd', marginBottom: '4px' }}>📍 Bulunan Konum:</div>
              <div style={{ fontSize: '10px', color: '#94a3b8', marginBottom: '6px' }}>
                {formData.publicTransportData.coordinates.displayName || 'Konum bilgisi'}
              </div>
              <a
                href={`https://www.google.com/maps?q=${formData.publicTransportData.coordinates.lat},${formData.publicTransportData.coordinates.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: '10px', color: '#60a5fa', textDecoration: 'none' }}
              >
                🗺️ Haritada Gör
              </a>
            </div>
          )}

          <div style={styles.autoScoreBadge}>
            <span style={{ fontSize: '12px', color: '#6ee7b7' }}>
              ✅ Otomatik skor: <strong>{formData.publicTransportData.scoreValue}</strong>
            </span>
            <span style={{ fontSize: '10px', color: '#64748b' }}>
              {formData.publicTransportData.isDemo ? '(Tahmini veri)' : `Kaynak: ${formData.publicTransportData.source}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );

  // --- Render: İnternet Altyapısı ---
  const renderInternetInfraSection = () => (
    <div style={styles.specialSection('14, 165, 233', '14, 165, 233')}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>🌐</span>
          <span style={{ fontWeight: '600', fontSize: '14px', color: '#7dd3fc' }}>İnternet Altyapısı</span>
        </div>
        <button
          onClick={handleCalculateInternetInfra}
          disabled={internetLoading || !formData.latitude || !formData.longitude}
          style={styles.specialBtn('linear-gradient(135deg, #0ea5e9, #0284c7)', !!(formData.latitude && formData.longitude))}
        >
          {internetLoading ? '⏳ Analiz ediliyor...' : '🌐 Altyapı Analizi'}
        </button>
      </div>

      {(!formData.latitude || !formData.longitude) && (
        <p style={{ margin: '0 0 12px', fontSize: '11px', color: '#f59e0b' }}>
          ⚠️ Koordinatlar henüz yüklenmedi. Binayı kaydedip düzenleme sayfasından tekrar deneyin
        </p>
      )}

      {formData.internetInfraData && (
        <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
            <div style={{
              width: '70px', height: '70px', borderRadius: '12px',
              background: getInternetInfraColor(formData.internetInfraData.infraType),
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white'
            }}>
              <div style={{ fontSize: '20px' }}>🌐</div>
              <div style={{ fontSize: '10px', fontWeight: '600' }}>{formData.internetInfraData.score}/3</div>
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: getInternetInfraColor(formData.internetInfraData.infraType) }}>
                {formData.internetInfraData.infraType}
              </div>
              {formData.internetInfraData.estimatedSpeed && (
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                  Tahmini Hız: {formData.internetInfraData.estimatedSpeed}
                </div>
              )}
              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                Güven: {formData.internetInfraData.confidence}
              </div>
              {formData.internetInfraData.areaInfo && (
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                  📍 {formData.internetInfraData.areaInfo.city || formData.internetInfraData.areaInfo.town || formData.internetInfraData.areaInfo.province}
                </div>
              )}
            </div>
          </div>

          {/* Analiz Detayları */}
          {formData.internetInfraData.reasoning?.length > 0 && (
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '6px' }}>Analiz Detayları:</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {formData.internetInfraData.reasoning.map((r, i) => (
                  <div key={i} style={{ padding: '6px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', fontSize: '11px', color: '#94a3b8' }}>
                    ▸ {r}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mevcut Operatörler */}
          {formData.internetInfraData.operators?.length > 0 && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(14, 165, 233, 0.1)', border: '1px solid rgba(14, 165, 233, 0.2)' }}>
              <div style={{ fontSize: '11px', color: '#7dd3fc', marginBottom: '6px' }}>📡 Bölgede Hizmet Veren Operatörler:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {formData.internetInfraData.operators.map((op, i) => (
                  <span key={i} style={{ padding: '3px 8px', borderRadius: '6px', background: 'rgba(255,255,255,0.1)', fontSize: '10px', color: '#94a3b8' }}>
                    {op}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Yapı Yoğunluğu */}
          {formData.internetInfraData.buildingDensity && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(14, 165, 233, 0.05)', border: '1px solid rgba(14, 165, 233, 0.1)' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                🏘️ Yapı Yoğunluğu: <strong style={{ color: '#7dd3fc' }}>{formData.internetInfraData.buildingDensity.level}</strong>
                <span style={{ color: '#64748b' }}> ({formData.internetInfraData.buildingDensity.count} bina / {formData.internetInfraData.buildingDensity.radius}m)</span>
              </div>
            </div>
          )}

          <div style={styles.autoScoreBadge}>
            <span style={{ fontSize: '12px', color: '#7dd3fc' }}>
              ✅ Otomatik skor: <strong>{formData.internetInfraData.infraType}</strong> ({formData.internetInfraData.score}/3 puan)
            </span>
            <span style={{ fontSize: '10px', color: '#64748b' }}>
              Kaynak: {formData.internetInfraData.source}
            </span>
          </div>
        </div>
      )}
    </div>
  );

  // --- Render: Yeşil Alan / Park Yakınlığı ---
  const renderGreenAreaSection = () => (
    <div style={styles.specialSection('34, 197, 94', '34, 197, 94')}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>🌳</span>
          <span style={{ fontWeight: '600', fontSize: '14px', color: '#86efac' }}>Park / Yeşil Alan Yakınlığı</span>
        </div>
        <button
          onClick={handleCalculateGreenArea}
          disabled={greenAreaLoading || !formData.latitude || !formData.longitude}
          style={styles.specialBtn('linear-gradient(135deg, #22c55e, #16a34a)', !!(formData.latitude && formData.longitude))}
        >
          {greenAreaLoading ? '⏳ Analiz ediliyor...' : '🌳 Yeşil Alan Analizi'}
        </button>
      </div>

      {(!formData.latitude || !formData.longitude) && (
        <p style={{ margin: '0 0 12px', fontSize: '11px', color: '#f59e0b' }}>
          ⚠️ Koordinatlar henüz yüklenmedi. Binayı kaydedip düzenleme sayfasından tekrar deneyin
        </p>
      )}

      {formData.greenAreaData && !formData.greenAreaData.noData && (
        <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
            <div style={{
              width: '70px', height: '70px', borderRadius: '12px',
              background: getGreenAreaDistanceColor(formData.greenAreaData.nearestGreenArea?.distance || 999),
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white'
            }}>
              <div style={{ fontSize: '20px' }}>{formData.greenAreaData.nearestGreenArea?.icon || '🌳'}</div>
              <div style={{ fontSize: '10px', fontWeight: '600' }}>{formData.greenAreaData.nearestGreenArea?.distance || '?'}m</div>
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: getGreenAreaDistanceColor(formData.greenAreaData.nearestGreenArea?.distance || 999) }}>
                {formData.greenAreaData.scoreValue}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                {formData.greenAreaData.nearestGreenArea?.name || 'Park'}
              </div>
              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                {formData.greenAreaData.nearestGreenArea?.walkingTime} dk yürüme
              </div>
            </div>
          </div>

          {/* Tür Dağılımı */}
          {formData.greenAreaData.typeDistribution && Object.keys(formData.greenAreaData.typeDistribution).length > 0 && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
              <div style={{ fontSize: '11px', color: '#86efac', marginBottom: '6px' }}>🗺️ Çevredeki Yeşil Alanlar ({formData.greenAreaData.totalFound} adet):</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {Object.entries(formData.greenAreaData.typeDistribution).map(([key, info]) => (
                  <span key={key} style={{
                    padding: '3px 8px', borderRadius: '6px', fontSize: '10px',
                    background: 'rgba(34, 197, 94, 0.15)', color: '#86efac'
                  }}>
                    {info.icon} {info.typeName} ({info.count}) - {info.nearest}m
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* En Yakın 5 Alan */}
          {formData.greenAreaData.allGreenAreas?.length > 1 && (
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '6px' }}>En Yakın Yeşil Alanlar:</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {formData.greenAreaData.allGreenAreas.slice(0, 5).map((area, i) => (
                  <div key={i} style={{
                    padding: '6px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)',
                    fontSize: '11px', color: '#94a3b8', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <span>{area.icon} {area.name}</span>
                    <span style={{ color: getGreenAreaDistanceColor(area.distance), fontWeight: '600' }}>{area.distance}m</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Analiz Detayları */}
          {formData.greenAreaData.reasoning?.length > 0 && (
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '6px' }}>Analiz Detayları:</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {formData.greenAreaData.reasoning.map((r, i) => (
                  <div key={i} style={{ padding: '6px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', fontSize: '11px', color: '#94a3b8' }}>
                    ▸ {r}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={styles.autoScoreBadge}>
            <span style={{ fontSize: '12px', color: '#86efac' }}>
              ✅ Otomatik skor: <strong>{formData.greenAreaData.scoreValue}</strong> ({formData.greenAreaData.nearestGreenArea?.distance || '?'}m)
            </span>
            <span style={{ fontSize: '10px', color: '#64748b' }}>
              Kaynak: {formData.greenAreaData.source}
            </span>
          </div>
        </div>
      )}

      {formData.greenAreaData?.noData && (
        <div style={{ padding: '12px', background: 'rgba(239,68,68,0.1)', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.2)' }}>
          <div style={{ fontSize: '12px', color: '#fca5a5' }}>⚠️ {formData.greenAreaData.source}</div>
        </div>
      )}
    </div>
  );

  // --- Render: Okul / Eğitim Kurumu Yakınlığı ---
  const renderSchoolSection = () => (
    <div style={styles.specialSection('59, 130, 246', '59, 130, 246')}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>🏫</span>
          <span style={{ fontWeight: '600', fontSize: '14px', color: '#93c5fd' }}>Okul / Eğitim Kurumu Yakınlığı</span>
        </div>
        <button
          onClick={handleCalculateSchool}
          disabled={schoolLoading || !formData.latitude || !formData.longitude}
          style={styles.specialBtn('linear-gradient(135deg, #3b82f6, #2563eb)', !!(formData.latitude && formData.longitude))}
        >
          {schoolLoading ? '⏳ Analiz ediliyor...' : '🏫 Okul Analizi'}
        </button>
      </div>

      {(!formData.latitude || !formData.longitude) && (
        <p style={{ margin: '0 0 12px', fontSize: '11px', color: '#f59e0b' }}>
          ⚠️ Koordinatlar henüz yüklenmedi. Binayı kaydedip düzenleme sayfasından tekrar deneyin
        </p>
      )}

      {formData.schoolData && !formData.schoolData.noData && (
        <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
            <div style={{
              width: '70px', height: '70px', borderRadius: '12px',
              background: getSchoolDistanceColor(formData.schoolData.nearestSchool?.distance || 999),
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white'
            }}>
              <div style={{ fontSize: '20px' }}>{formData.schoolData.nearestSchool?.icon || '🏫'}</div>
              <div style={{ fontSize: '10px', fontWeight: '600' }}>{formData.schoolData.nearestSchool?.distance || '?'}m</div>
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: getSchoolDistanceColor(formData.schoolData.nearestSchool?.distance || 999) }}>
                {formData.schoolData.scoreValue}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                {formData.schoolData.nearestSchool?.name || 'Okul'}
              </div>
              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                {formData.schoolData.nearestSchool?.typeName} • {formData.schoolData.nearestSchool?.walkingTime} dk yürüme
              </div>
            </div>
          </div>

          {/* Tür Dağılımı */}
          {formData.schoolData.typeDistribution && Object.keys(formData.schoolData.typeDistribution).length > 0 && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
              <div style={{ fontSize: '11px', color: '#93c5fd', marginBottom: '6px' }}>🗺️ Çevredeki Eğitim Kurumları ({formData.schoolData.totalFound} adet):</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {Object.entries(formData.schoolData.typeDistribution).map(([key, info]) => (
                  <span key={key} style={{
                    padding: '3px 8px', borderRadius: '6px', fontSize: '10px',
                    background: 'rgba(59, 130, 246, 0.15)', color: '#93c5fd'
                  }}>
                    {info.icon} {info.name} ({info.count})
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Seviye Dağılımı */}
          {formData.schoolData.levelDistribution && Object.keys(formData.schoolData.levelDistribution).length > 0 && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
              <div style={{ fontSize: '11px', color: '#93c5fd', marginBottom: '6px' }}>🎓 Eğitim Seviyeleri:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {Object.entries(formData.schoolData.levelDistribution).map(([level, count]) => (
                  <span key={level} style={{
                    padding: '3px 8px', borderRadius: '6px', fontSize: '10px',
                    background: 'rgba(59, 130, 246, 0.15)', color: '#93c5fd'
                  }}>
                    {level} ({count})
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* En Yakın 5 Okul */}
          {formData.schoolData.allSchools?.length > 1 && (
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '6px' }}>En Yakın Eğitim Kurumları:</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {formData.schoolData.allSchools.slice(0, 5).map((school, i) => (
                  <div key={i} style={{
                    padding: '6px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)',
                    fontSize: '11px', color: '#94a3b8', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <span>{school.icon} {school.name} {school.level ? `(${school.level})` : ''}</span>
                    <span style={{ color: getSchoolDistanceColor(school.distance), fontWeight: '600' }}>{school.distance}m</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Analiz Detayları */}
          {formData.schoolData.reasoning?.length > 0 && (
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '6px' }}>Analiz Detayları:</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {formData.schoolData.reasoning.map((r, i) => (
                  <div key={i} style={{ padding: '6px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', fontSize: '11px', color: '#94a3b8' }}>
                    ▸ {r}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={styles.autoScoreBadge}>
            <span style={{ fontSize: '12px', color: '#93c5fd' }}>
              ✅ Otomatik skor: <strong>{formData.schoolData.scoreValue}</strong> ({formData.schoolData.nearestSchool?.distance || '?'}m)
            </span>
            <span style={{ fontSize: '10px', color: '#64748b' }}>
              Kaynak: {formData.schoolData.source}
            </span>
          </div>
        </div>
      )}

      {formData.schoolData?.noData && (
        <div style={{ padding: '12px', background: 'rgba(239,68,68,0.1)', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.2)' }}>
          <div style={{ fontSize: '12px', color: '#fca5a5' }}>⚠️ {formData.schoolData.source}</div>
        </div>
      )}
    </div>
  );

  // --- Render: İmar Durumu Uyumu ---
  const renderZoningSection = () => (
    <div style={styles.specialSection('168, 85, 247', '168, 85, 247')}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>🏗️</span>
          <span style={{ fontWeight: '600', fontSize: '14px', color: '#c4b5fd' }}>İmar Durumu Uyumu</span>
        </div>
        <button
          onClick={handleCalculateZoning}
          disabled={zoningLoading || !formData.latitude || !formData.longitude}
          style={styles.specialBtn('linear-gradient(135deg, #a855f7, #7c3aed)', !!(formData.latitude && formData.longitude))}
        >
          {zoningLoading ? '⏳ Analiz ediliyor...' : '🏗️ İmar Kontrolü'}
        </button>
      </div>

      {(!formData.latitude || !formData.longitude) && (
        <p style={{ margin: '0 0 12px', fontSize: '11px', color: '#f59e0b' }}>
          ⚠️ Koordinatlar henüz yüklenmedi. Binayı kaydedip düzenleme sayfasından tekrar deneyin
        </p>
      )}

      {formData.zoningData && (
        <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
            <div style={{
              width: '70px', height: '70px', borderRadius: '12px',
              background: getZoningScoreColor(formData.zoningData.scoreValue),
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white'
            }}>
              <div style={{ fontSize: '20px' }}>🏗️</div>
              <div style={{ fontSize: '10px', fontWeight: '600' }}>{formData.zoningData.score}/100</div>
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: getZoningScoreColor(formData.zoningData.scoreValue) }}>
                {formData.zoningData.scoreValue}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                Bina Tipi: {formData.zoningData.buildingType}
              </div>
              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                Güven: {formData.zoningData.confidence}
              </div>
              {formData.zoningData.areaInfo?.municipality && (
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                  📍 {formData.zoningData.areaInfo.municipality}{formData.zoningData.areaInfo.district ? `, ${formData.zoningData.areaInfo.district}` : ''}{formData.zoningData.areaInfo.province ? ` / ${formData.zoningData.areaInfo.province}` : ''}
                </div>
              )}
            </div>
          </div>

          {/* Arazi Kullanım Analizi */}
          {formData.zoningData.landUse?.types?.length > 0 && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.2)' }}>
              <div style={{ fontSize: '11px', color: '#c4b5fd', marginBottom: '6px' }}>🗺️ Çevredeki Arazi Kullanımları:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {formData.zoningData.landUse.types.map((type, i) => (
                  <span key={i} style={{
                    padding: '3px 8px', borderRadius: '6px', fontSize: '10px',
                    background: formData.zoningData.landUse.compatibility?.find(c => c.type === type)?.status === 'compatible'
                      ? 'rgba(16,185,129,0.2)' : formData.zoningData.landUse.compatibility?.find(c => c.type === type)?.status === 'partial'
                        ? 'rgba(245,158,11,0.2)' : 'rgba(239,68,68,0.2)',
                    color: formData.zoningData.landUse.compatibility?.find(c => c.type === type)?.status === 'compatible'
                      ? '#6ee7b7' : formData.zoningData.landUse.compatibility?.find(c => c.type === type)?.status === 'partial'
                        ? '#fcd34d' : '#fca5a5'
                  }}>
                    {type}
                  </span>
                ))}
              </div>
              <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '6px' }}>
                Uyumlu: {formData.zoningData.landUse.compatibleCount} | Kısmen: {formData.zoningData.landUse.partialCount} | Uyumsuz: {formData.zoningData.landUse.incompatibleCount}
              </div>
            </div>
          )}

          {/* Hassas Alanlar */}
          {formData.zoningData.sensitiveAreas && (formData.zoningData.sensitiveAreas.isNearSensitiveArea || formData.zoningData.sensitiveAreas.isNearHistoricArea || formData.zoningData.sensitiveAreas.isNearWater) && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <div style={{ fontSize: '11px', color: '#fca5a5', marginBottom: '6px' }}>⚠️ Hassas Alan Uyarıları:</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {formData.zoningData.sensitiveAreas.isNearSensitiveArea && (
                  <div style={{ fontSize: '10px', color: '#f87171' }}>• Koruma / Sit alanı yakınında</div>
                )}
                {formData.zoningData.sensitiveAreas.isNearHistoricArea && (
                  <div style={{ fontSize: '10px', color: '#f87171' }}>• Tarihi yapı yakınında</div>
                )}
                {formData.zoningData.sensitiveAreas.isNearWater && (
                  <div style={{ fontSize: '10px', color: '#f87171' }}>• Su kaynağı yakınında</div>
                )}
              </div>
            </div>
          )}

          {/* Analiz Detayları */}
          {formData.zoningData.reasoning?.length > 0 && (
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '6px' }}>Analiz Detayları:</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {formData.zoningData.reasoning.map((r, i) => (
                  <div key={i} style={{ padding: '6px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', fontSize: '11px', color: '#94a3b8' }}>
                    ▸ {r}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Yapı Yoğunluğu */}
          {formData.zoningData.buildingDensity > 0 && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(168, 85, 247, 0.05)', border: '1px solid rgba(168, 85, 247, 0.1)' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                🏘️ Çevredeki Yapı Yoğunluğu: <strong style={{ color: '#c4b5fd' }}>{formData.zoningData.buildingDensity} bina</strong>
                <span style={{ color: '#64748b' }}> (500m yarıçap)</span>
              </div>
            </div>
          )}

          {/* TKGM Parsel */}
          {formData.zoningData.hasParcelInfo && formData.zoningData.parcelInfo && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(168, 85, 247, 0.05)', border: '1px solid rgba(168, 85, 247, 0.1)' }}>
              <div style={{ fontSize: '11px', color: '#c4b5fd', marginBottom: '4px' }}>📋 TKGM Parsel Bilgisi</div>
              <div style={{ fontSize: '10px', color: '#94a3b8' }}>Kadastro verisi mevcut</div>
            </div>
          )}

          <div style={styles.autoScoreBadge}>
            <span style={{ fontSize: '12px', color: '#c4b5fd' }}>
              ✅ Otomatik skor: <strong>{formData.zoningData.scoreValue}</strong> ({formData.zoningData.score}/100 puan)
            </span>
            <span style={{ fontSize: '10px', color: '#64748b' }}>
              Kaynak: {formData.zoningData.source}
            </span>
          </div>
        </div>
      )}
    </div>
  );

  // --- Render: Mobil Sinyal Kalitesi ---
  const renderMobileSignalSection = () => (
    <div style={styles.specialSection('99, 102, 241', '99, 102, 241')}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>📶</span>
          <span style={{ fontWeight: '600', fontSize: '14px', color: '#a5b4fc' }}>Mobil Sinyal Kalitesi</span>
        </div>
        <button
          onClick={handleCalculateMobileSignal}
          disabled={mobileLoading || !formData.latitude || !formData.longitude}
          style={styles.specialBtn('linear-gradient(135deg, #6366f1, #4f46e5)', !!(formData.latitude && formData.longitude))}
        >
          {mobileLoading ? '⏳ Analiz ediliyor...' : '📶 Sinyal Analizi'}
        </button>
      </div>

      {(!formData.latitude || !formData.longitude) && (
        <p style={{ margin: '0 0 12px', fontSize: '11px', color: '#f59e0b' }}>
          ⚠️ Koordinatlar henüz yüklenmedi. Binayı kaydedip düzenleme sayfasından tekrar deneyin
        </p>
      )}

      {formData.mobileSignalData && (
        <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
            <div style={{
              width: '70px', height: '70px', borderRadius: '12px',
              background: getMobileSignalColor(formData.mobileSignalData.signalQuality),
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white'
            }}>
              <div style={{ fontSize: '20px' }}>📶</div>
              <div style={{ fontSize: '10px', fontWeight: '600' }}>{formData.mobileSignalData.score}/3</div>
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: getMobileSignalColor(formData.mobileSignalData.signalQuality) }}>
                {formData.mobileSignalData.signalQuality}
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                Güven: {formData.mobileSignalData.confidence}
              </div>
              {formData.mobileSignalData.areaInfo && (
                <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                  📍 {formData.mobileSignalData.areaInfo.city || formData.mobileSignalData.areaInfo.town || formData.mobileSignalData.areaInfo.province}
                  {formData.mobileSignalData.areaInfo.type === 'city' ? ' (Büyükşehir)' :
                   formData.mobileSignalData.areaInfo.type === 'town' ? ' (İlçe)' :
                   formData.mobileSignalData.areaInfo.type === 'village' ? ' (Köy)' : ' (Kırsal)'}
                </div>
              )}
            </div>
          </div>

          {/* Analiz Detayları */}
          {formData.mobileSignalData.reasoning?.length > 0 && (
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '6px' }}>Analiz Detayları:</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {formData.mobileSignalData.reasoning.map((r, i) => (
                  <div key={i} style={{ padding: '6px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', fontSize: '11px', color: '#94a3b8' }}>
                    ▸ {r}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Baz İstasyonu Bilgisi */}
          {formData.mobileSignalData.cellTowers?.count > 0 && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)' }}>
              <div style={{ fontSize: '11px', color: '#a5b4fc', marginBottom: '6px' }}>
                📡 {formData.mobileSignalData.cellTowers.count} baz istasyonu tespit edildi
              </div>
              {formData.mobileSignalData.cellTowers.operators?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {formData.mobileSignalData.cellTowers.operators.map((op, i) => (
                    <span key={i} style={{ padding: '3px 8px', borderRadius: '6px', background: 'rgba(255,255,255,0.1)', fontSize: '10px', color: '#94a3b8' }}>
                      {op}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Yapı Yoğunluğu */}
          {formData.mobileSignalData.buildingDensity && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(99, 102, 241, 0.05)', border: '1px solid rgba(99, 102, 241, 0.1)' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                🏘️ Yapı Yoğunluğu: <strong style={{ color: '#a5b4fc' }}>{formData.mobileSignalData.buildingDensity.level}</strong>
                <span style={{ color: '#64748b' }}> ({formData.mobileSignalData.buildingDensity.count} bina / {formData.mobileSignalData.buildingDensity.radius}m)</span>
              </div>
            </div>
          )}

          <div style={styles.autoScoreBadge}>
            <span style={{ fontSize: '12px', color: '#a5b4fc' }}>
              ✅ Otomatik skor: <strong>{formData.mobileSignalData.signalQuality}</strong> ({formData.mobileSignalData.score}/3 puan)
            </span>
            <span style={{ fontSize: '10px', color: '#64748b' }}>
              Kaynak: {formData.mobileSignalData.source}
            </span>
          </div>
        </div>
      )}
    </div>
  );

  // --- Render: EV Şarj İstasyonu ---
  const renderEvChargingSection = () => (
    <div style={styles.specialSection('16, 185, 129', '16, 185, 129')}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '18px' }}>⚡</span>
          <span style={{ fontWeight: '600', fontSize: '14px', color: '#6ee7b7' }}>EV Şarj İstasyonları</span>
        </div>
        <button
          onClick={handleCalculateEvCharging}
          disabled={evLoading || !formData.latitude || !formData.longitude}
          style={styles.specialBtn('linear-gradient(135deg, #10b981, #059669)', !!(formData.latitude && formData.longitude))}
        >
          {evLoading ? '⏳ Aranıyor...' : '⚡ Şarj Noktası Bul'}
        </button>
      </div>

      {(!formData.latitude || !formData.longitude) && (
        <p style={{ margin: '0 0 12px', fontSize: '11px', color: '#f59e0b' }}>
          ⚠️ Koordinatlar henüz yüklenmedi. Binayı kaydedip düzenleme sayfasından tekrar deneyin
        </p>
      )}

      {formData.evChargingData?.nearestStation && (
        <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '10px', padding: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
            <div style={{
              width: '70px', height: '70px', borderRadius: '12px',
              background: getEvChargingColor(formData.evChargingData.operationalCount),
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'white'
            }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{formData.evChargingData.operationalCount}</div>
              <div style={{ fontSize: '10px' }}>istasyon</div>
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: getEvChargingColor(formData.evChargingData.operationalCount) }}>
                {formData.evChargingData.scoreValue}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                ⚡ {formData.evChargingData.nearestStation.name}
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>
                {formData.evChargingData.nearestStation.operator} • {formData.evChargingData.nearestStation.distanceKm} km
              </div>
              {formData.evChargingData.nearestStation.maxPowerKW > 0 && (
                <div style={{ fontSize: '11px', color: '#64748b' }}>
                  Max: {formData.evChargingData.nearestStation.maxPowerKW} kW • {formData.evChargingData.nearestStation.totalPoints} şarj noktası
                </div>
              )}
            </div>
          </div>

          {formData.evChargingData.allStations?.length > 1 && (
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '6px' }}>Diğer Yakın İstasyonlar:</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {formData.evChargingData.allStations.slice(1, 5).map((s, i) => (
                  <div key={i} style={{ padding: '6px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', fontSize: '11px', color: '#94a3b8', display: 'flex', justifyContent: 'space-between' }}>
                    <span>⚡ {s.name}</span>
                    <span style={{ color: '#64748b' }}>{s.distanceKm} km • {s.operator}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {formData.evChargingData.nearestStation?.connections?.length > 0 && (
            <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <div style={{ fontSize: '11px', color: '#6ee7b7', marginBottom: '6px' }}>🔌 Bağlantı Tipleri (En Yakın):</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {formData.evChargingData.nearestStation.connections.map((c, i) => (
                  <span key={i} style={{ padding: '3px 8px', borderRadius: '6px', background: 'rgba(255,255,255,0.1)', fontSize: '10px', color: '#94a3b8' }}>
                    {c.type} {c.powerKW ? `• ${c.powerKW} kW` : ''} x{c.quantity}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div style={styles.autoScoreBadge}>
            <span style={{ fontSize: '12px', color: '#6ee7b7' }}>
              ✅ Otomatik skor: <strong>{formData.evChargingData.scoreValue}</strong>
              {formData.evChargingData.totalChargingPoints > 0 && ` (${formData.evChargingData.totalChargingPoints} toplam şarj noktası)`}
            </span>
            <span style={{ fontSize: '10px', color: '#64748b' }}>
              Kaynak: {formData.evChargingData.source}
            </span>
          </div>
        </div>
      )}
    </div>
  );

  // --- Render: Calculator ---
  const renderCalculatorSection = (param) => {
    const CalculatorComponent = getCalculatorComponent(param.calculatorType);
    if (!CalculatorComponent) return null;
    return (
      <div style={{ marginTop: '16px' }}>
        <CalculatorComponent
          building={formData}
          initialData={formData.calculatorData?.[param.code]}
          onCalculate={(result) => {
            const calcScore = result.scoreValue;

            // 1. Direkt eşleşme kontrol et (string dönen hesaplayıcılar için, örn: EKB → "C")
            const directMatch = param.options.find(opt => opt.value === calcScore);

            let selectedValue;
            if (directMatch) {
              selectedValue = directMatch.value;
            } else {
              // 2. Sayısal skor ise normalize et ve en yakın seçeneği bul (örn: WindowType → 100)
              const numScore = Number(calcScore) || 0;
              const maxOptionScore = Math.max(...param.options.map(o => o.score));
              const normalizedScore = (numScore / 100) * maxOptionScore;

              let bestOption = param.options[0];
              let minDiff = Infinity;
              for (const opt of param.options) {
                const diff = Math.abs(opt.score - normalizedScore);
                if (diff < minDiff) {
                  minDiff = diff;
                  bestOption = opt;
                }
              }
              selectedValue = bestOption.value;
            }

            // Functional updater ile stale closure sorununu önle
            setFormData(prev => ({
              ...prev,
              scores: { ...prev.scores, [param.code]: selectedValue },
              calculatorData: {
                ...prev.calculatorData,
                [param.code]: result.data
              }
            }));
          }}
        />
      </div>
    );
  };

  // --- Render: Belge Yükleme ---
  const renderDocumentSection = (param) => (
    <div style={styles.specialSection('139, 92, 246', '139, 92, 246')}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <span style={{ fontSize: '18px' }}>📄</span>
        <span style={{ fontWeight: '600', fontSize: '14px', color: '#a78bfa' }}>{param.documentLabel || 'Belge Yükle'}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', color: '#94a3b8' }}>Belge Seri No</label>
          <input
            type="text"
            value={formData.documents?.[param.code]?.serialNumber || ''}
            onChange={e => setFormData({
              ...formData,
              documents: {
                ...formData.documents,
                [param.code]: {
                  ...formData.documents?.[param.code],
                  serialNumber: e.target.value
                }
              }
            })}
            placeholder="Örn: EKB-2024-123456"
            style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.05)', color: 'white', fontSize: '13px', boxSizing: 'border-box' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', color: '#94a3b8' }}>Belge Dosyası</label>
          <div style={{ position: 'relative' }}>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={e => {
                const file = e.target.files[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setFormData({
                      ...formData,
                      documents: {
                        ...formData.documents,
                        [param.code]: {
                          ...formData.documents?.[param.code],
                          fileName: file.name,
                          fileData: reader.result,
                          uploadDate: new Date().toISOString()
                        }
                      }
                    });
                  };
                  reader.readAsDataURL(file);
                }
              }}
              style={{ display: 'none' }}
              id={`file-${param.code}`}
            />
            <label
              htmlFor={`file-${param.code}`}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px',
                borderRadius: '8px', border: '1px dashed rgba(139, 92, 246, 0.5)',
                background: 'rgba(139, 92, 246, 0.1)', color: '#a78bfa', fontSize: '13px',
                cursor: 'pointer', transition: 'all 0.2s'
              }}
            >
              {formData.documents?.[param.code]?.fileName ? (
                <>
                  <span>✅</span>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {formData.documents[param.code].fileName}
                  </span>
                </>
              ) : (
                <>
                  <span>📎</span>
                  <span>Dosya Seç (PDF, JPG)</span>
                </>
              )}
            </label>
          </div>
        </div>
      </div>

      {formData.documents?.[param.code]?.fileName && (
        <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
          <span style={{ fontSize: '12px', color: '#6ee7b7' }}>
            ✅ Belge yüklendi: {formData.documents[param.code].fileName}
          </span>
          <button
            onClick={() => setFormData({
              ...formData,
              documents: {
                ...formData.documents,
                [param.code]: {
                  ...formData.documents?.[param.code],
                  fileName: null,
                  fileData: null
                }
              }
            })}
            style={{ padding: '4px 8px', borderRadius: '4px', border: 'none', background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', fontSize: '11px', cursor: 'pointer' }}
          >
            Kaldır
          </button>
        </div>
      )}
    </div>
  );

  // --- Render: Enerji/Su/Emisyon Veri Bölümü ---
  const renderEnergyDataSection = () => {
    if (!elecStats && !waterStats && !emissionStats) {
      return (
        <div style={{ marginTop: '16px', padding: '20px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.1)', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', marginBottom: '8px' }}>📊</div>
          <div style={{ fontSize: '13px', color: '#94a3b8' }}>Tüketim verileri bina kaydedildikten sonra otomatik olarak oluşturulacaktır.</div>
        </div>
      );
    }
    const months = ['O', 'Ş', 'M', 'N', 'M', 'H', 'T', 'A', 'E', 'E', 'K', 'A'];
    const renderMiniChart = (data, color, valueKey) => {
      if (!data || data.length === 0) return null;
      const maxVal = Math.max(...data.map(d => d[valueKey] || 0), 1);
      const barW = Math.floor(200 / data.length) - 2;
      return (
        <svg width="220" height="60" viewBox="0 0 220 60">
          {data.map((d, i) => {
            const val = d[valueKey] || 0;
            const barH = Math.max((val / maxVal) * 48, 1);
            const x = i * (barW + 2) + 4;
            return (
              <g key={i}>
                <rect x={x} y={48 - barH} width={barW} height={barH} rx="2" fill={`${color}90`} />
                <text x={x + barW / 2} y={58} fontSize="7" fill="#64748b" textAnchor="middle">{months[i]}</text>
              </g>
            );
          })}
        </svg>
      );
    };

    return (
      <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Enerji */}
        {elecStats && (
          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '18px' }}>⚡</span>
                <span style={{ fontSize: '13px', fontWeight: '600', color: '#10b981' }}>Enerji Tüketimi</span>
              </div>
              <span style={{ fontSize: '18px', fontWeight: '700', color: '#10b981' }}>{elecStats.totalConsumptionMWh} MWh/yıl</span>
            </div>
            {renderMiniChart(formData.electricityData?.[currentYear], '#10b981', 'consumption')}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginTop: '8px' }}>
              <div style={{ padding: '6px', borderRadius: '6px', background: 'rgba(16,185,129,0.08)', textAlign: 'center' }}>
                <div style={{ fontSize: '9px', color: '#64748b' }}>Aylık Ort.</div>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#10b981' }}>{elecStats.avgMonthlyMWh} MWh</div>
              </div>
              <div style={{ padding: '6px', borderRadius: '6px', background: 'rgba(16,185,129,0.08)', textAlign: 'center' }}>
                <div style={{ fontSize: '9px', color: '#64748b' }}>Pik Ay</div>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#fbbf24' }}>{elecStats.maxMonth?.month}</div>
              </div>
              <div style={{ padding: '6px', borderRadius: '6px', background: 'rgba(16,185,129,0.08)', textAlign: 'center' }}>
                <div style={{ fontSize: '9px', color: '#64748b' }}>YoY</div>
                <div style={{ fontSize: '12px', fontWeight: '600', color: elecStats.yoyChangePercent > 0 ? '#ef4444' : '#10b981' }}>
                  {elecStats.yoyChangePercent > 0 ? '+' : ''}{elecStats.yoyChangePercent?.toFixed(1)}%
                </div>
              </div>
            </div>
            {formData.area > 0 && (
              <div style={{ marginTop: '8px', fontSize: '11px', color: '#94a3b8', display: 'flex', justifyContent: 'space-between' }}>
                <span>Birim alan: {(elecStats.totalConsumption / formData.area).toFixed(1)} kWh/m²/yıl</span>
                <span style={{ fontSize: '10px', color: '#10b981' }}>Otomatik hesaplanan veri ({currentYear})</span>
              </div>
            )}
          </div>
        )}

        {/* Su */}
        {waterStats && (
          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '18px' }}>💧</span>
                <span style={{ fontSize: '13px', fontWeight: '600', color: '#3b82f6' }}>Su Kullanımı</span>
              </div>
              <span style={{ fontSize: '18px', fontWeight: '700', color: '#3b82f6' }}>{waterStats.totalConsumption?.toLocaleString('tr-TR')} m³/yıl</span>
            </div>
            {renderMiniChart(formData.waterData?.[currentYear], '#3b82f6', 'consumption')}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginTop: '8px' }}>
              <div style={{ padding: '6px', borderRadius: '6px', background: 'rgba(59,130,246,0.08)', textAlign: 'center' }}>
                <div style={{ fontSize: '9px', color: '#64748b' }}>Aylık Ort.</div>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#3b82f6' }}>{waterStats.avgMonthly} m³</div>
              </div>
              <div style={{ padding: '6px', borderRadius: '6px', background: 'rgba(59,130,246,0.08)', textAlign: 'center' }}>
                <div style={{ fontSize: '9px', color: '#64748b' }}>Pik Ay</div>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#fbbf24' }}>{waterStats.maxMonth?.month}</div>
              </div>
              <div style={{ padding: '6px', borderRadius: '6px', background: 'rgba(59,130,246,0.08)', textAlign: 'center' }}>
                <div style={{ fontSize: '9px', color: '#64748b' }}>YoY</div>
                <div style={{ fontSize: '12px', fontWeight: '600', color: waterStats.yoyChangePercent > 0 ? '#ef4444' : '#10b981' }}>
                  {waterStats.yoyChangePercent > 0 ? '+' : ''}{waterStats.yoyChangePercent?.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Emisyon */}
        {emissionStats && (
          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '18px' }}>🏭</span>
                <span style={{ fontSize: '13px', fontWeight: '600', color: '#8b5cf6' }}>Karbon Emisyonu</span>
              </div>
              <span style={{ fontSize: '18px', fontWeight: '700', color: '#8b5cf6' }}>{emissionStats.totalEmissionsDisplay} ton/yıl</span>
            </div>
            {renderMiniChart(formData.emissionsData?.[currentYear], '#8b5cf6', 'emissions')}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginTop: '8px' }}>
              <div style={{ padding: '6px', borderRadius: '6px', background: 'rgba(139,92,246,0.08)', textAlign: 'center' }}>
                <div style={{ fontSize: '9px', color: '#64748b' }}>Aylık Ort.</div>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#8b5cf6' }}>{emissionStats.avgMonthlyDisplay} ton</div>
              </div>
              <div style={{ padding: '6px', borderRadius: '6px', background: 'rgba(139,92,246,0.08)', textAlign: 'center' }}>
                <div style={{ fontSize: '9px', color: '#64748b' }}>Pik Ay</div>
                <div style={{ fontSize: '12px', fontWeight: '600', color: '#fbbf24' }}>{emissionStats.maxMonth?.month}</div>
              </div>
              <div style={{ padding: '6px', borderRadius: '6px', background: 'rgba(139,92,246,0.08)', textAlign: 'center' }}>
                <div style={{ fontSize: '9px', color: '#64748b' }}>YoY</div>
                <div style={{ fontSize: '12px', fontWeight: '600', color: emissionStats.yoyChangePercent > 0 ? '#ef4444' : '#10b981' }}>
                  {emissionStats.yoyChangePercent > 0 ? '+' : ''}{emissionStats.yoyChangePercent?.toFixed(1)}%
                </div>
              </div>
            </div>
            {emissionBreakdown && (
              <div style={{ marginTop: '8px' }}>
                <div style={{ display: 'flex', gap: '3px', marginBottom: '6px' }}>
                  {Object.values(emissionBreakdown).map((src, i) => (
                    <div key={i} style={{ height: '4px', borderRadius: '2px', background: src.color, flex: src.percentage }} />
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {Object.values(emissionBreakdown).map((src, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '9px' }}>
                      <div style={{ width: '6px', height: '6px', borderRadius: '2px', background: src.color }} />
                      <span style={{ color: '#94a3b8' }}>{src.name} {src.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // --- Render: Parametre Detay Paneli ---
  const renderParamDetail = (param) => {
    if (!param) return null;
    const selectedVal = formData.scores[param.code];
    const isReadOnly = ['SOC-EM06', 'ENV-U01', 'ENV-U04', 'SOC-DG02', 'SOC-DG01', 'GOV-OW05', 'SOC-SI04', 'SOC-SI02'].includes(param.code) ||
      param.hasCalculatorInput ||
      param.hasAirQualityInput ||
      param.hasEmergencyInput ||
      param.hasPublicTransportInput ||
      param.hasEvChargingInput ||
      param.hasMobileSignalInput ||
      param.hasInternetInfraInput ||
      param.hasZoningInput ||
      param.hasGreenAreaInput ||
      param.hasSchoolInput;

    return (
      <div style={styles.detailCard}>
        {/* Header */}
        <div style={styles.detailHeader(sectionColor)}>
          <span style={{
            display: 'inline-block', padding: '4px 10px', borderRadius: '6px', fontSize: '12px',
            fontFamily: 'monospace', background: `${sectionColor}25`, color: sectionColor,
            fontWeight: '600', marginBottom: '8px'
          }}>{param.code}</span>
          <div style={{ fontSize: '16px', fontWeight: '600', color: '#f1f5f9', marginBottom: '6px' }}>{param.name}</div>
          <p style={{ margin: 0, fontSize: '13px', color: '#64748b', lineHeight: '1.5' }}>{param.description}</p>
          {param.priority && (
            <span style={{
              display: 'inline-block', padding: '2px 8px', borderRadius: '4px', fontSize: '10px', marginTop: '8px',
              background: param.priority === 'Yüksek' ? 'rgba(239,68,68,0.2)' : param.priority === 'Orta' ? 'rgba(245,158,11,0.2)' : 'rgba(100,116,139,0.2)',
              color: param.priority === 'Yüksek' ? '#fca5a5' : param.priority === 'Orta' ? '#fcd34d' : '#94a3b8'
            }}>{param.priority} Öncelik</span>
          )}
        </div>

        {/* Body */}
        <div style={styles.detailBody}>
          {/* Options */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '12px' }}>
              Seçenekler
            </div>
            <div style={styles.optionsGrid}>
              {param.options.map(opt => (
                isReadOnly ? (
                  <div key={opt.value}
                    style={{
                      ...styles.optionCard(selectedVal === opt.value, sectionColor),
                      cursor: 'default',
                      opacity: selectedVal === opt.value ? 1 : 0.6
                    }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontWeight: '600', fontSize: '14px' }}>{opt.value}</span>
                      <span style={{
                        fontSize: '12px', padding: '3px 8px', borderRadius: '6px',
                        background: selectedVal === opt.value ? sectionColor : 'rgba(255,255,255,0.1)',
                        color: selectedVal === opt.value ? 'white' : '#94a3b8', fontWeight: '600'
                      }}>{opt.score}p</span>
                    </div>
                    <div style={{ fontSize: '12px', color: selectedVal === opt.value ? '#e2e8f0' : '#64748b', lineHeight: '1.4' }}>{opt.detail}</div>
                  </div>
                ) : (
                  <button key={opt.value}
                    onClick={() => setFormData({ ...formData, scores: { ...formData.scores, [param.code]: opt.value } })}
                    style={styles.optionCard(selectedVal === opt.value, sectionColor)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span style={{ fontWeight: '600', fontSize: '14px' }}>{opt.value}</span>
                      <span style={{
                        fontSize: '12px', padding: '3px 8px', borderRadius: '6px',
                        background: selectedVal === opt.value ? sectionColor : 'rgba(255,255,255,0.1)',
                        color: selectedVal === opt.value ? 'white' : '#94a3b8', fontWeight: '600'
                      }}>{opt.score}p</span>
                    </div>
                    <div style={{ fontSize: '12px', color: selectedVal === opt.value ? '#e2e8f0' : '#64748b', lineHeight: '1.4' }}>{opt.detail}</div>
                  </button>
                )
              ))}
            </div>
          </div>

          {/* Special Sections */}
          {(param.hasEnergyInput || param.hasWaterInput || param.hasEmissionsInput) && renderEnergyDataSection()}
          {param.hasAirQualityInput && renderAirQualitySection()}
          {param.hasEmergencyInput && renderEmergencySection()}
          {param.hasPublicTransportInput && renderTransportSection()}
          {param.hasEvChargingInput && renderEvChargingSection()}
          {param.hasMobileSignalInput && renderMobileSignalSection()}
          {param.hasInternetInfraInput && renderInternetInfraSection()}
          {param.hasGreenAreaInput && renderGreenAreaSection()}
          {param.hasSchoolInput && renderSchoolSection()}
          {param.hasZoningInput && renderZoningSection()}
          {param.hasCalculatorInput && param.calculatorType && renderCalculatorSection(param)}
          {param.requiresDocument && renderDocumentSection(param)}
        </div>
      </div>
    );
  };

  // --- Main Render ---
  return (
    <div style={styles.container}>
      {/* Sticky Header */}
      <div style={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={onCancel} style={styles.cancelBtn}>← İptal</button>
          <div>
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: '700' }}>
              {isNew ? 'Yeni Bina Ekle' : 'Bina Düzenle'}
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#94a3b8' }}>
              {isNew ? 'Önce bina bilgilerini kaydedin, ardından parametreleri ekleyebilirsiniz' : 'ESG parametrelerini seçerek puanlama yapın'}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {!isNew && (
            <>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Tamamlanan</div>
                <div style={{ fontSize: '16px', fontWeight: '600' }}>
                  {completionStats.filled} / {completionStats.total}
                  <span style={{ color: '#64748b' }}> (%{completionStats.percentage})</span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Canlı Skor</div>
                <div style={{ fontSize: '28px', fontWeight: 'bold', color: getScoreColor(liveScores.percentages.total) }}>
                  {liveScores.percentages.total}%
                </div>
              </div>
            </>
          )}
          <button
            disabled={saving}
            onClick={async () => {
              if (saving) return;
              setSaving(true);
              try {
                await onSave();
              } finally {
                setSaving(false);
              }
            }}
            style={{ ...styles.saveBtn, opacity: saving ? 0.6 : 1, cursor: saving ? 'not-allowed' : 'pointer' }}
          >
            {saving ? '⏳ Kaydediliyor...' : '💾 Kaydet'}
          </button>
        </div>
      </div>

      {/* Progress Bar - sadece düzenleme modunda */}
      {!isNew && (
        <div style={{ padding: '0 24px' }}>
          <div style={{ height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.1)', marginTop: '16px' }}>
            <div style={{ height: '100%', borderRadius: '2px', width: `${completionStats.percentage}%`, background: 'linear-gradient(90deg, #10b981, #8b5cf6, #f59e0b)', transition: 'width 0.3s' }} />
          </div>
        </div>
      )}

      {/* Tab Toggle - ParameterTemplateView viewToggle pattern */}
      <div style={styles.tabToggle}>
        <button
          style={styles.tabBtn(activeTab === 'info', '#10b981')}
          onClick={() => setActiveTab('info')}
        >
          🏢 Bina Bilgileri
        </button>
        {!isNew && Object.entries(esgParameters).map(([name, section]) => {
          const params = Object.values(section.categories).flat();
          const filled = params.filter(p => formData.scores[p.code]).length;
          return (
            <button
              key={name}
              style={styles.tabBtn(activeTab === name, section.color)}
              onClick={() => setActiveTab(name)}
            >
              {section.icon} {name}
              <span style={{
                fontSize: '11px', padding: '2px 6px', borderRadius: '8px',
                background: filled === params.length ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.15)',
                color: filled === params.length ? '#10b981' : '#94a3b8'
              }}>
                {filled}/{params.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div style={styles.content}>
        {activeTab === 'info' ? (
          /* Building Info Form */
          <div style={styles.formCard}>
            <div style={{ fontSize: '16px', fontWeight: '600', color: '#f1f5f9', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              🏢 Temel Bina Bilgileri
            </div>
            <div style={styles.formGrid}>
              {isNew && (
                <div style={styles.inputGroup}>
                  <label style={styles.inputLabel}>Bina ID *</label>
                  <input
                    type="number"
                    value={formData.buildingId || ''}
                    onChange={e => setFormData({ ...formData, buildingId: Number(e.target.value) })}
                    placeholder="Örn: 12"
                    style={styles.input}
                  />
                </div>
              )}
              <div style={{ ...styles.inputGroup, gridColumn: isNew ? 'span 1' : 'span 2' }}>
                <label style={styles.inputLabel}>Bina Adı *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Örn: Bayraklı Tower"
                  style={styles.input}
                />
              </div>
              <div style={{ ...styles.inputGroup, gridColumn: 'span 2' }}>
                <label style={styles.inputLabel}>Bina Tipi *</label>
                <div style={styles.typeGrid}>
                  {buildingTypes.map(type => (
                    <button
                      key={type.value}
                      onClick={() => setFormData({ ...formData, type: type.value })}
                      style={styles.typeCard(formData.type === type.value)}
                    >
                      <div style={{ fontSize: '28px', marginBottom: '6px' }}>{type.icon}</div>
                      <div style={{ fontSize: '13px', fontWeight: formData.type === type.value ? '600' : '400' }}>{type.value}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ ...styles.inputGroup, gridColumn: 'span 2' }}>
                <label style={styles.inputLabel}>Adres *</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Tam adres giriniz"
                  style={styles.input}
                />
              </div>
              {/* Lat/Lon DB'den buildingId üzerinden otomatik gelir */}
              {formData.latitude && formData.longitude && (
                <div style={{ ...styles.inputGroup, gridColumn: 'span 2' }}>
                  <label style={styles.inputLabel}>📍 Koordinatlar (DB'den otomatik)</label>
                  <div style={{
                    padding: '10px 14px',
                    background: 'rgba(16, 185, 129, 0.1)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    borderRadius: '8px',
                    color: '#6ee7b7',
                    fontSize: '14px'
                  }}>
                    Enlem: {formData.latitude} | Boylam: {formData.longitude}
                  </div>
                </div>
              )}
              <div style={styles.inputGroup}>
                <label style={styles.inputLabel}>Toplam Alan (m²) *</label>
                <input
                  type="number"
                  value={formData.area}
                  onChange={e => setFormData({ ...formData, area: e.target.value })}
                  placeholder="25000"
                  style={styles.input}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.inputLabel}>Kat Sayısı</label>
                <input
                  type="number"
                  value={formData.floors}
                  onChange={e => setFormData({ ...formData, floors: e.target.value })}
                  placeholder="18"
                  style={styles.input}
                />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.inputLabel}>Yapım Yılı</label>
                <input
                  type="number"
                  value={formData.year}
                  onChange={e => setFormData({ ...formData, year: e.target.value })}
                  placeholder="2019"
                  style={styles.input}
                />
              </div>
            </div>
          </div>
        ) : (
          /* ESG Parameters - ParameterTemplateView layout */
          <>
            {/* Category Grid */}
            <div style={styles.categoryGrid}>
              {Object.entries(esgParameters[activeTab].categories).map(([catName, params]) => {
                const filled = params.filter(p => formData.scores[p.code]).length;
                const isActive = openCategory === catName;
                const pct = Math.round((filled / params.length) * 100);
                return (
                  <div
                    key={catName}
                    style={styles.categoryCard(isActive, sectionColor)}
                    onClick={() => setOpenCategory(catName)}
                  >
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0', marginBottom: '4px' }}>{catName}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>{params.length} parametre</div>
                    <div style={{ width: '100%', height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.1)', marginTop: '8px' }}>
                      <div style={{ height: '100%', borderRadius: '2px', width: `${pct}%`, background: sectionColor, transition: 'width 0.3s' }} />
                    </div>
                    <div style={{ fontSize: '10px', color: filled === params.length ? '#10b981' : '#94a3b8', marginTop: '4px' }}>
                      {filled}/{params.length}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Main Grid: Parameter List + Detail Panel */}
            <div style={styles.mainGrid}>
              {/* Parameter List - left panel */}
              <div style={styles.parameterList}>
                <div style={styles.parameterListHeader}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#e2e8f0' }}>
                    {openCategory || 'Parametreler'}
                  </div>
                </div>
                <div style={styles.parameterItems}>
                  {currentParams.map(param => {
                    const isFilled = !!formData.scores[param.code];
                    const isActive = selectedParamCode === param.code;
                    return (
                      <div
                        key={param.code}
                        style={styles.parameterItem(isActive, sectionColor)}
                        onClick={() => setSelectedParamCode(param.code)}
                      >
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '11px', fontWeight: '600', color: sectionColor, marginBottom: '4px' }}>{param.code}</div>
                          <div style={{ fontSize: '13px', color: '#e2e8f0', fontWeight: '500' }}>{param.name}</div>
                          {param.priority && (
                            <span style={{
                              display: 'inline-block', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', marginTop: '6px',
                              background: param.priority === 'Yüksek' ? 'rgba(239,68,68,0.2)' : param.priority === 'Orta' ? 'rgba(245,158,11,0.2)' : 'rgba(100,116,139,0.2)',
                              color: param.priority === 'Yüksek' ? '#fca5a5' : param.priority === 'Orta' ? '#fcd34d' : '#94a3b8'
                            }}>{param.priority}</span>
                          )}
                        </div>
                        <div style={{
                          width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0, marginLeft: '12px',
                          background: isFilled ? '#10b981' : 'rgba(255,255,255,0.15)',
                          border: isFilled ? 'none' : '1px solid rgba(255,255,255,0.2)'
                        }} />
                      </div>
                    );
                  })}
                  {currentParams.length === 0 && (
                    <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                      Bu kategoride parametre bulunamadı
                    </div>
                  )}
                </div>
              </div>

              {/* Detail Panel - right panel */}
              <div style={styles.detailContainer}>
                {selectedParam ? renderParamDetail(selectedParam) : (
                  <div style={styles.emptyState}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>👈</div>
                    <div style={{ fontSize: '18px', fontWeight: '600', color: '#e2e8f0', marginBottom: '8px' }}>Parametre Seçin</div>
                    <div style={{ fontSize: '14px', color: '#64748b' }}>
                      Soldaki listeden bir parametre seçerek<br />
                      değerlendirme yapın
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FormView;
