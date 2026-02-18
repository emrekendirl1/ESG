import React, { useState, useMemo } from 'react';
import { CalculatorSection, CalculatorInput, CalculatorSelect, InfoBox, validateCalculatorInputs } from './CalculatorWrapper';
import { useToast } from '../../hooks/useToast';
import GaugeChart from './shared/GaugeChart';

/**
 * ENV-R02: PV Kurulu Gücü Hesaplayıcı
 * PV sistemi kurulu kapasitesi (kWp) değerlendirme ve performans hesaplama
 */

// Bölgesel güneş verimi (kWh/kWp/yıl)
const REGIONAL_YIELD = {
  guneydogu: { name: 'Güneydoğu Anadolu', yield: 1700, range: '1,650-1,800' },
  akdeniz: { name: 'Akdeniz', yield: 1600, range: '1,550-1,700' },
  icAnadolu: { name: 'İç Anadolu', yield: 1550, range: '1,500-1,600' },
  ege: { name: 'Ege', yield: 1500, range: '1,450-1,600' },
  marmara: { name: 'Marmara', yield: 1400, range: '1,350-1,450' },
  doguAnadolu: { name: 'Doğu Anadolu', yield: 1500, range: '1,450-1,550' },
  karadeniz: { name: 'Karadeniz', yield: 1200, range: '1,150-1,300' }
};

// Kapasite kategorileri
const CAPACITY_CATEGORIES = [
  { max: 10, name: 'Küçük Konut', score: 1, application: 'Villa, Müstakil Ev' },
  { max: 50, name: 'Apartman/Küçük Ofis', score: 2, application: 'Çok Aileli, Küçük Ticari' },
  { max: 250, name: 'Orta Ölçekli Bina', score: 3, application: 'Ticari Ölçek' },
  { max: 1000, name: 'Büyük Bina/Fabrika', score: 4, application: 'Endüstriyel Ölçek' },
  { max: Infinity, name: 'Mega Çatı/Kampüs', score: 5, application: 'Büyük Ölçek' }
];

// Birim maliyet ($/ kWp)
const getUnitCost = (capacity) => {
  if (capacity <= 10) return 1000;
  if (capacity <= 50) return 825;
  if (capacity <= 250) return 725;
  if (capacity <= 1000) return 625;
  return 525;
};

const PVCapacityCalculator = ({ building, initialData, onCalculate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('input');
  const [formData, setFormData] = useState({
    hasPV: initialData?.hasPV ?? true,
    capacity: initialData?.capacity || '',
    region: initialData?.region || 'marmara',
    electricityPrice: initialData?.electricityPrice || 3.0,
    selfConsumptionRate: initialData?.selfConsumptionRate || 70
  });

  // Hesaplamalar
  const calculations = useMemo(() => {
    if (!formData.hasPV || !formData.capacity || formData.capacity <= 0) {
      return null;
    }

    const capacity = parseFloat(formData.capacity);
    const region = REGIONAL_YIELD[formData.region];
    const electricityPrice = parseFloat(formData.electricityPrice);
    const selfConsumptionRate = parseFloat(formData.selfConsumptionRate) / 100;

    // Yıllık üretim
    const annualProduction = capacity * region.yield;

    // CO2 tasarrufu (Türkiye grid faktörü: 0.47 kgCO2/kWh)
    const carbonReduction = (annualProduction * 0.47) / 1000; // ton/yıl

    // Ekonomik tasarruf
    const annualSavings = annualProduction * selfConsumptionRate * electricityPrice;

    // Yatırım maliyeti
    const unitCost = getUnitCost(capacity);
    const totalInvestment = capacity * unitCost * 35; // USD to TRY

    // Geri dönüş süresi
    const paybackPeriod = annualSavings > 0 ? totalInvestment / annualSavings : 0;

    // Kategori belirleme
    const category = CAPACITY_CATEGORIES.find(c => capacity <= c.max) || CAPACITY_CATEGORIES[CAPACITY_CATEGORIES.length - 1];

    // Skor (1-5)
    const score = category.score;

    return {
      capacity,
      annualProduction,
      carbonReduction,
      annualSavings,
      totalInvestment,
      paybackPeriod,
      category,
      score,
      region
    };
  }, [formData]);

  // Skor değeri belirleme
  const getScoreValue = () => {
    if (!formData.hasPV) return 'Yok';
    if (!calculations) return '';

    const cap = parseFloat(formData.capacity);
    if (cap <= 10) return '0-10 kWp';
    if (cap <= 50) return '10-50 kWp';
    if (cap <= 100) return '50-100 kWp';
    if (cap <= 250) return '100-250 kWp';
    return '250+ kWp';
  };

  const handleCalculate = () => {
    const requiredFields = [
      { key: 'capacity', label: 'Kurulu Güç (kWp)' }
    ];
    if (!validateCalculatorInputs(formData, requiredFields, toast)) return;

    if (onCalculate && calculations) {
      onCalculate({
        scoreValue: getScoreValue(),
        score: calculations.score,
        data: {
          ...formData,
          ...calculations
        }
      });
    }
    setActiveTab('results');
  };

  const styles = {
    container: {
      background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
      borderRadius: '16px',
      padding: '24px',
      color: '#e2e8f0'
    },
    tabs: {
      display: 'flex',
      gap: '8px',
      marginBottom: '24px',
      borderBottom: '1px solid rgba(255,255,255,0.1)',
      paddingBottom: '16px'
    },
    tab: (active) => ({
      padding: '10px 20px',
      borderRadius: '8px',
      border: 'none',
      background: active ? 'rgba(102, 126, 234, 0.3)' : 'transparent',
      color: active ? '#a5b4fc' : '#94a3b8',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      transition: 'all 0.2s'
    }),
    card: {
      background: 'rgba(30, 41, 59, 0.5)',
      borderRadius: '12px',
      padding: '20px',
      marginBottom: '16px',
      border: '1px solid rgba(255,255,255,0.05)'
    },
    toggleGroup: {
      display: 'flex',
      gap: '12px',
      marginBottom: '20px'
    },
    toggleBtn: (active) => ({
      flex: 1,
      padding: '12px',
      borderRadius: '8px',
      border: `2px solid ${active ? '#667eea' : 'rgba(255,255,255,0.1)'}`,
      background: active ? 'rgba(102, 126, 234, 0.2)' : 'transparent',
      color: active ? '#a5b4fc' : '#94a3b8',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      transition: 'all 0.2s'
    }),
    resultCard: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '12px',
      padding: '20px',
      marginBottom: '16px',
      color: 'white'
    },
    metricsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '12px',
      marginTop: '16px'
    },
    metricBox: {
      background: 'rgba(15, 23, 42, 0.5)',
      padding: '16px',
      borderRadius: '10px',
      textAlign: 'center'
    },
    metricValue: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#f1f5f9'
    },
    metricLabel: {
      fontSize: '11px',
      color: '#64748b',
      textTransform: 'uppercase',
      marginTop: '4px'
    },
    categoryTable: {
      width: '100%',
      borderCollapse: 'collapse',
      marginTop: '16px'
    },
    th: {
      background: 'rgba(102, 126, 234, 0.2)',
      padding: '12px',
      textAlign: 'left',
      fontSize: '12px',
      color: '#94a3b8',
      fontWeight: '600'
    },
    td: {
      padding: '12px',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      fontSize: '13px',
      color: '#e2e8f0'
    },
    calculateBtn: {
      width: '100%',
      padding: '14px',
      borderRadius: '10px',
      border: 'none',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      fontSize: '15px',
      fontWeight: '600',
      cursor: 'pointer',
      marginTop: '16px'
    }
  };

  return (
    <div style={styles.container}>
      {/* Tabs */}
      <div style={styles.tabs}>
        <button style={styles.tab(activeTab === 'input')} onClick={() => setActiveTab('input')}>
          📊 Veri Girişi
        </button>
        <button style={styles.tab(activeTab === 'results')} onClick={() => setActiveTab('results')}>
          📈 Sonuçlar
        </button>
        <button style={styles.tab(activeTab === 'reference')} onClick={() => setActiveTab('reference')}>
          📋 Referans
        </button>
      </div>

      {/* Input Tab */}
      {activeTab === 'input' && (
        <div>
          <div style={styles.card}>
            <CalculatorSection title="PV Sistemi Durumu">
              <div style={styles.toggleGroup}>
                <button
                  style={styles.toggleBtn(formData.hasPV)}
                  onClick={() => setFormData({ ...formData, hasPV: true })}
                >
                  ✅ Var
                </button>
                <button
                  style={styles.toggleBtn(!formData.hasPV)}
                  onClick={() => setFormData({ ...formData, hasPV: false })}
                >
                  ❌ Yok
                </button>
              </div>
            </CalculatorSection>

            {formData.hasPV && (
              <>
                <CalculatorInput
                  label="Kurulu Güç (kWp)"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  type="number"
                  min="0.1"
                  step="0.1"
                  placeholder="Örn: 100"
                  hint="PV sisteminin toplam kurulu gücü"
                />

                <CalculatorSelect
                  label="Bölge"
                  value={formData.region}
                  onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                  options={Object.entries(REGIONAL_YIELD).map(([key, val]) => ({
                    value: key,
                    label: `${val.name} (${val.yield} kWh/kWp)`
                  }))}
                  hint="Üretim tahmini için bölge seçin"
                />

                <CalculatorInput
                  label="Elektrik Fiyatı (₺/kWh)"
                  value={formData.electricityPrice}
                  onChange={(e) => setFormData({ ...formData, electricityPrice: e.target.value })}
                  type="number"
                  min="0"
                  step="0.1"
                  hint="Tasarruf hesabı için güncel elektrik fiyatı"
                />

                <CalculatorInput
                  label="Öz Tüketim Oranı (%)"
                  value={formData.selfConsumptionRate}
                  onChange={(e) => setFormData({ ...formData, selfConsumptionRate: e.target.value })}
                  type="number"
                  min="0"
                  max="100"
                  hint="Üretimin yerinde tüketilen yüzdesi"
                />
              </>
            )}

            <button style={styles.calculateBtn} onClick={handleCalculate}>
              🔄 Hesapla
            </button>
          </div>

          <InfoBox type="info">
            <strong>kWp (Kilowatt-peak):</strong> Güneş panellerinin standart test koşullarında (1,000 W/m² ışınım, 25°C hücre sıcaklığı) maksimum elektrik çıkış gücünü temsil eder.
          </InfoBox>
        </div>
      )}

      {/* Results Tab */}
      {activeTab === 'results' && calculations && (
        <div>
          <div style={styles.resultCard}>
            <div style={{ fontSize: '14px', opacity: 0.9 }}>Kurulu Güç</div>
            <div style={{ fontSize: '48px', fontWeight: '700' }}>
              {calculations.capacity.toFixed(1)}
              <span style={{ fontSize: '20px', opacity: 0.8, marginLeft: '8px' }}>kWp</span>
            </div>
            <div style={{
              display: 'inline-block',
              padding: '8px 16px',
              borderRadius: '20px',
              background: 'rgba(255,255,255,0.2)',
              marginTop: '12px',
              fontSize: '14px',
              fontWeight: '600'
            }}>
              {calculations.category.name}
            </div>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <GaugeChart
              value={calculations.score}
              min={0}
              max={5}
              label="Performans Skoru"
              color="#667eea"
            />
          </div>

          <div style={styles.metricsGrid}>
            <div style={styles.metricBox}>
              <div style={styles.metricValue}>
                {calculations.annualProduction.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}
              </div>
              <div style={styles.metricLabel}>kWh/yıl Üretim</div>
            </div>
            <div style={styles.metricBox}>
              <div style={styles.metricValue}>
                {calculations.annualSavings.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}
              </div>
              <div style={styles.metricLabel}>₺/yıl Tasarruf</div>
            </div>
            <div style={styles.metricBox}>
              <div style={styles.metricValue}>
                {calculations.carbonReduction.toFixed(1)}
              </div>
              <div style={styles.metricLabel}>ton CO₂/yıl Azaltım</div>
            </div>
            <div style={styles.metricBox}>
              <div style={styles.metricValue}>
                {calculations.paybackPeriod.toFixed(1)}
              </div>
              <div style={styles.metricLabel}>Yıl Geri Dönüş</div>
            </div>
          </div>

          <InfoBox type="success" style={{ marginTop: '16px' }}>
            <strong>Bölge:</strong> {calculations.region.name} ({calculations.region.yield} kWh/kWp/yıl)
          </InfoBox>
        </div>
      )}

      {activeTab === 'results' && !calculations && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📊</div>
          <p>Performans metriklerini görmek için kapasite verisi girin</p>
        </div>
      )}

      {/* Reference Tab */}
      {activeTab === 'reference' && (
        <div style={styles.card}>
          <h3 style={{ color: '#e2e8f0', marginBottom: '16px' }}>Kapasite Kategorileri</h3>
          <table style={styles.categoryTable}>
            <thead>
              <tr>
                <th style={styles.th}>Kapasite Aralığı</th>
                <th style={styles.th}>Kategori</th>
                <th style={styles.th}>Uygulama</th>
                <th style={styles.th}>Skor</th>
              </tr>
            </thead>
            <tbody>
              {CAPACITY_CATEGORIES.map((cat, idx) => (
                <tr key={idx}>
                  <td style={styles.td}>
                    {idx === 0 ? '0' : CAPACITY_CATEGORIES[idx - 1].max} - {cat.max === Infinity ? '+' : cat.max} kWp
                  </td>
                  <td style={styles.td}>{cat.name}</td>
                  <td style={styles.td}>{cat.application}</td>
                  <td style={styles.td}>{cat.score}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3 style={{ color: '#e2e8f0', marginTop: '24px', marginBottom: '16px' }}>Bölgesel Güneş Verimi</h3>
          <table style={styles.categoryTable}>
            <thead>
              <tr>
                <th style={styles.th}>Bölge</th>
                <th style={styles.th}>Ortalama Verim</th>
                <th style={styles.th}>Aralık</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(REGIONAL_YIELD).map(([key, val]) => (
                <tr key={key}>
                  <td style={styles.td}>{val.name}</td>
                  <td style={styles.td}>{val.yield} kWh/kWp/yıl</td>
                  <td style={styles.td}>{val.range} kWh/kWp</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PVCapacityCalculator;
