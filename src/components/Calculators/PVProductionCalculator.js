/**
 * PVProductionCalculator (ENV-R03)
 * Yıllık PV Üretim Hesaplayıcı
 *
 * Fotovoltaik sistem performans oranı ve üretim analizi
 * Bölgesel verim karşılaştırması, ekonomik ve karbon analizi
 */

import React, { useState, useMemo } from 'react';
import CalculatorWrapper, {
  CalculatorSection,
  CalculatorInput,
  CalculatorSelect,
  ResultCard,
  InfoBox,
  validateCalculatorInputs
} from './CalculatorWrapper';
import { useToast } from '../../hooks/useToast';
import GaugeChart from './shared/GaugeChart';

// Bölgesel verim verileri (kWh/kWp/yıl)
const REGIONAL_DATA = {
  southeast: { name: 'Güneydoğu Anadolu', yield: 1725, min: 1650, max: 1800 },
  mediterranean: { name: 'Akdeniz', yield: 1625, min: 1550, max: 1700 },
  central: { name: 'İç Anadolu', yield: 1550, min: 1500, max: 1600 },
  aegean: { name: 'Ege', yield: 1525, min: 1450, max: 1600 },
  eastern: { name: 'Doğu Anadolu', yield: 1500, min: 1450, max: 1550 },
  marmara: { name: 'Marmara', yield: 1400, min: 1350, max: 1450 },
  blacksea: { name: 'Karadeniz', yield: 1225, min: 1150, max: 1300 }
};

// Aylık üretim dağılımı (%)
const MONTHLY_DISTRIBUTION = [
  { month: 'Oca', percent: 4.5 },
  { month: 'Şub', percent: 5.5 },
  { month: 'Mar', percent: 7.5 },
  { month: 'Nis', percent: 9.5 },
  { month: 'May', percent: 11 },
  { month: 'Haz', percent: 12 },
  { month: 'Tem', percent: 13 },
  { month: 'Ağu', percent: 12 },
  { month: 'Eyl', percent: 9.5 },
  { month: 'Eki', percent: 7.5 },
  { month: 'Kas', percent: 5.5 },
  { month: 'Ara', percent: 4.5 }
];

// Veri kaynakları
const DATA_SOURCES = [
  { value: 'monitoring', label: 'İzleme Sistemi (Otomatik)' },
  { value: 'inverter', label: 'İnverter Kayıtları' },
  { value: 'meter', label: 'Üretim Sayacı' },
  { value: 'utility', label: 'Fatura Bilgisi' },
  { value: 'manual', label: 'Manuel Beyan' },
  { value: 'estimate', label: 'Tahmin (Hesaplama)' }
];

// Performans kategorileri
const PERFORMANCE_CATEGORIES = [
  { min: 90, label: 'Mükemmel', score: 5, color: '#28A745' },
  { min: 80, label: 'İyi', score: 4, color: '#8BC34A' },
  { min: 70, label: 'Kabul Edilebilir', score: 3, color: '#FFC107' },
  { min: 0, label: 'Düşük - İnceleme Gerekli', score: 2, color: '#DC3545' }
];

const PVProductionCalculator = ({ building, initialData, onCalculate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('input');
  const [subTab, setSubTab] = useState('monthly');
  const [formData, setFormData] = useState(initialData || {
    installedCapacity: '',
    actualProduction: '',
    region: building?.region || 'marmara',
    dataSource: 'monitoring',
    selfConsumption: 70
  });

  // Hesaplamalar
  const calculations = useMemo(() => {
    const capacity = parseFloat(formData.installedCapacity) || 0;
    const actualProduction = parseFloat(formData.actualProduction) || 0;
    const selfConsumptionRate = parseFloat(formData.selfConsumption) || 70;

    if (capacity === 0 || actualProduction === 0) {
      return null;
    }

    const regionData = REGIONAL_DATA[formData.region];
    const expectedProduction = capacity * regionData.yield;
    const specificYield = actualProduction / capacity;
    const performanceRatio = (actualProduction / expectedProduction) * 100;

    // Performans kategorisi
    let category = PERFORMANCE_CATEGORIES[PERFORMANCE_CATEGORIES.length - 1];
    for (const cat of PERFORMANCE_CATEGORIES) {
      if (performanceRatio >= cat.min) {
        category = cat;
        break;
      }
    }

    // Doğrulama
    const minProduction = capacity * 800;
    const maxProduction = capacity * 2000;
    const isValid = actualProduction >= minProduction && actualProduction <= maxProduction;
    const validationMessage = !isValid
      ? `Girilen değer olağandışı görünüyor. Beklenen aralık: ${minProduction.toLocaleString('tr-TR')} - ${maxProduction.toLocaleString('tr-TR')} kWh/yıl`
      : null;

    // Aylık üretim
    const monthlyProduction = MONTHLY_DISTRIBUTION.map(m => ({
      ...m,
      production: (actualProduction * m.percent / 100)
    }));

    // Ekonomik analiz
    const electricityPrice = 3.0; // TL/kWh
    const feedInPrice = 1.0; // TL/kWh
    const selfConsumptionAmount = actualProduction * (selfConsumptionRate / 100);
    const gridExportAmount = actualProduction * (1 - selfConsumptionRate / 100);
    const selfConsumptionValue = selfConsumptionAmount * electricityPrice;
    const gridExportValue = gridExportAmount * feedInPrice;
    const totalValue = selfConsumptionValue + gridExportValue;

    // Karbon analizi
    const emissionFactor = 0.47; // kgCO₂/kWh
    const co2Saved = (actualProduction * emissionFactor) / 1000; // ton
    const treesEquivalent = co2Saved * 50;

    // Bölgesel karşılaştırma
    const regionalComparison = Object.entries(REGIONAL_DATA).map(([key, data]) => ({
      id: key,
      name: data.name,
      production: capacity * data.yield,
      specificYield: data.yield,
      isSelected: key === formData.region
    }));

    return {
      actualProduction,
      expectedProduction,
      specificYield,
      performanceRatio,
      category,
      regionData,
      isValid,
      validationMessage,
      monthlyProduction,
      dailyAverage: actualProduction / 365,
      // Ekonomik
      selfConsumptionAmount,
      gridExportAmount,
      selfConsumptionValue,
      gridExportValue,
      totalValue,
      // Karbon
      co2Saved,
      treesEquivalent,
      monthlyCO2: co2Saved / 12,
      dailyCO2: (co2Saved * 1000) / 365,
      // Bölgesel
      regionalComparison
    };
  }, [formData]);

  const handleCalculate = () => {
    const requiredFields = [
      { key: 'installedCapacity', label: 'Kurulu Kapasite (kWp)' },
      { key: 'actualProduction', label: 'Yıllık Gerçek Üretim (kWh)' }
    ];
    if (!validateCalculatorInputs(formData, requiredFields, toast)) return;
    if (!calculations) return;

    const result = {
      scoreValue: calculations.category.score,
      score: calculations.category.label,
      data: {
        ...formData,
        performanceRatio: calculations.performanceRatio,
        specificYield: calculations.specificYield,
        co2Saved: calculations.co2Saved,
        category: calculations.category.label
      }
    };

    onCalculate?.(result);
    setActiveTab('results');
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <CalculatorWrapper
      title="Yıllık PV Üretim Hesaplayıcı"
      subtitle="ENV-R03 - Performans Oranı Analizi"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      tabs={['input', 'results', 'analysis']}
      tabLabels={['Veri Girişi', 'Sonuçlar', 'Detaylı Analiz']}
    >
      {activeTab === 'input' && (
        <div>
          <CalculatorSection title="Sistem Bilgileri">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <CalculatorInput
                label="Kurulu Kapasite (kWp) *"
                type="number"
                value={formData.installedCapacity}
                onChange={(e) => handleInputChange('installedCapacity', e.target.value)}
                placeholder="örn: 100"
                helperText="Panel nominal gücü toplamı"
              />
              <CalculatorSelect
                label="Bölge"
                value={formData.region}
                onChange={(e) => handleInputChange('region', e.target.value)}
                options={Object.entries(REGIONAL_DATA).map(([key, data]) => ({
                  value: key,
                  label: `${data.name} (${data.min}-${data.max} kWh/kWp)`
                }))}
              />
              <CalculatorSelect
                label="Veri Kaynağı"
                value={formData.dataSource}
                onChange={(e) => handleInputChange('dataSource', e.target.value)}
                options={DATA_SOURCES}
              />
              <CalculatorInput
                label="Yıllık Gerçek Üretim (kWh/yıl) *"
                type="number"
                value={formData.actualProduction}
                onChange={(e) => handleInputChange('actualProduction', e.target.value)}
                placeholder="örn: 140000"
                helperText="Ölçülen veya hesaplanan toplam üretim"
              />
              <CalculatorInput
                label="Öz Tüketim Oranı (%)"
                type="number"
                value={formData.selfConsumption}
                onChange={(e) => handleInputChange('selfConsumption', e.target.value)}
                placeholder="70"
                helperText="Yerinde tüketilen elektrik oranı"
              />
            </div>
          </CalculatorSection>

          <button
            onClick={handleCalculate}
            disabled={!formData.installedCapacity || !formData.actualProduction}
            style={{
              width: '100%',
              padding: '16px',
              background: (formData.installedCapacity && formData.actualProduction)
                ? 'linear-gradient(135deg, #FFA726, #FF6F00)' : '#64748b',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: (formData.installedCapacity && formData.actualProduction) ? 'pointer' : 'not-allowed',
              marginTop: '16px'
            }}
          >
            Performansı Hesapla
          </button>
        </div>
      )}

      {activeTab === 'results' && calculations && (
        <div>
          {/* Uyarı */}
          {calculations.validationMessage && (
            <InfoBox type="warning" style={{ marginBottom: '16px' }}>
              <strong>⚠️ Uyarı:</strong> {calculations.validationMessage}
            </InfoBox>
          )}

          {/* Gauge */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <GaugeChart
              value={Math.min(calculations.performanceRatio, 100)}
              maxValue={100}
              label="Performans Oranı"
              unit="%"
              color={calculations.category.color}
            />
            <div style={{
              display: 'inline-block',
              padding: '10px 20px',
              borderRadius: '20px',
              backgroundColor: calculations.category.color,
              color: 'white',
              fontWeight: 'bold',
              marginTop: '16px'
            }}>
              {calculations.category.label}
            </div>
          </div>

          {/* Özet Kartları */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <ResultCard
              label="Yıllık Üretim"
              value={calculations.actualProduction.toLocaleString('tr-TR')}
              unit="kWh/yıl"
              highlight={true}
            />
            <ResultCard
              label="Performans Oranı"
              value={calculations.performanceRatio.toFixed(1)}
              unit="%"
            />
            <ResultCard
              label="Spesifik Verim"
              value={calculations.specificYield.toFixed(0)}
              unit="kWh/kWp/yıl"
            />
            <ResultCard
              label="Beklenen Üretim"
              value={calculations.expectedProduction.toLocaleString('tr-TR')}
              unit="kWh/yıl"
            />
            <ResultCard
              label="Günlük Ortalama"
              value={calculations.dailyAverage.toFixed(0)}
              unit="kWh"
            />
            <ResultCard
              label="Puan"
              value={calculations.category.score}
              unit="/5"
            />
          </div>

          {/* Hızlı özet */}
          <CalculatorSection title="Ekonomik ve Çevresel Etki">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div style={{
                padding: '16px',
                background: 'rgba(255, 167, 38, 0.1)',
                borderRadius: '8px',
                borderLeft: '4px solid #FFA726'
              }}>
                <div style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase' }}>Yıllık Ekonomik Değer</div>
                <div style={{ color: '#FFA726', fontSize: '24px', fontWeight: 'bold' }}>
                  {calculations.totalValue.toLocaleString('tr-TR')} TL
                </div>
              </div>
              <div style={{
                padding: '16px',
                background: 'rgba(40, 167, 69, 0.1)',
                borderRadius: '8px',
                borderLeft: '4px solid #28A745'
              }}>
                <div style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase' }}>CO₂ Tasarrufu</div>
                <div style={{ color: '#28A745', fontSize: '24px', fontWeight: 'bold' }}>
                  {calculations.co2Saved.toFixed(2)} ton/yıl
                </div>
              </div>
            </div>
          </CalculatorSection>
        </div>
      )}

      {activeTab === 'analysis' && calculations && (
        <div>
          {/* Alt sekmeler */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '2px solid #334155' }}>
            {[
              { id: 'monthly', label: 'Aylık Dağılım' },
              { id: 'regional', label: 'Bölgesel Karşılaştırma' },
              { id: 'economic', label: 'Ekonomik Değer' },
              { id: 'carbon', label: 'Karbon Tasarrufu' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id)}
                style={{
                  padding: '12px 20px',
                  background: 'none',
                  border: 'none',
                  borderBottom: `3px solid ${subTab === tab.id ? '#FFA726' : 'transparent'}`,
                  color: subTab === tab.id ? '#FFA726' : '#94a3b8',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Aylık Dağılım */}
          {subTab === 'monthly' && (
            <CalculatorSection title="Aylık Üretim Dağılımı">
              <div style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '8px',
                height: '200px',
                padding: '20px 0'
              }}>
                {calculations.monthlyProduction.map((m, i) => (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#94a3b8', marginBottom: '4px' }}>
                      {m.production.toFixed(0)}
                    </div>
                    <div style={{
                      width: '100%',
                      height: `${m.percent * 12}px`,
                      background: 'linear-gradient(to top, #FF6F00, #FFA726)',
                      borderRadius: '4px 4px 0 0'
                    }} />
                    <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '4px' }}>{m.month}</div>
                  </div>
                ))}
              </div>
            </CalculatorSection>
          )}

          {/* Bölgesel Karşılaştırma */}
          {subTab === 'regional' && (
            <CalculatorSection title="Bölgesel Üretim Karşılaştırması">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                {calculations.regionalComparison.map(region => (
                  <div key={region.id} style={{
                    padding: '16px',
                    background: region.isSelected ? 'rgba(255, 167, 38, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '8px',
                    border: `2px solid ${region.isSelected ? '#FFA726' : '#334155'}`
                  }}>
                    <div style={{ fontWeight: 'bold', color: '#e2e8f0', marginBottom: '8px' }}>
                      {region.name} {region.isSelected && '✓'}
                    </div>
                    <div style={{ color: '#FFA726', fontSize: '18px', fontWeight: 'bold' }}>
                      {region.production.toLocaleString('tr-TR')} kWh/yıl
                    </div>
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '4px' }}>
                      Spesifik Verim: {region.specificYield} kWh/kWp
                    </div>
                  </div>
                ))}
              </div>
            </CalculatorSection>
          )}

          {/* Ekonomik Değer */}
          {subTab === 'economic' && (
            <CalculatorSection title="Ekonomik Değer Analizi">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
                <ResultCard label="Öz Tüketim" value={calculations.selfConsumptionAmount.toLocaleString('tr-TR')} unit="kWh" />
                <ResultCard label="Şebekeye Satış" value={calculations.gridExportAmount.toLocaleString('tr-TR')} unit="kWh" />
                <ResultCard label="Öz Tüketim Değeri" value={calculations.selfConsumptionValue.toLocaleString('tr-TR')} unit="TL/yıl" />
                <ResultCard label="Satış Geliri" value={calculations.gridExportValue.toLocaleString('tr-TR')} unit="TL/yıl" />
              </div>
              <div style={{
                marginTop: '16px',
                padding: '20px',
                background: 'rgba(255, 167, 38, 0.15)',
                borderRadius: '8px',
                border: '2px solid #FFA726',
                textAlign: 'center'
              }}>
                <div style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Toplam Yıllık Değer
                </div>
                <div style={{ color: '#FFA726', fontSize: '36px', fontWeight: 'bold' }}>
                  {calculations.totalValue.toLocaleString('tr-TR')} TL
                </div>
                <div style={{ color: '#94a3b8', fontSize: '14px', marginTop: '8px' }}>
                  Aylık Ortalama: {(calculations.totalValue / 12).toLocaleString('tr-TR')} TL
                </div>
              </div>
            </CalculatorSection>
          )}

          {/* Karbon Tasarrufu */}
          {subTab === 'carbon' && (
            <CalculatorSection title="Karbon Ayak İzi Azaltımı">
              <div style={{
                padding: '24px',
                background: 'rgba(40, 167, 69, 0.15)',
                borderRadius: '12px',
                border: '2px solid #28A745',
                textAlign: 'center',
                marginBottom: '16px'
              }}>
                <div style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Önlenen CO₂ Emisyonu
                </div>
                <div style={{ color: '#28A745', fontSize: '42px', fontWeight: 'bold' }}>
                  {calculations.co2Saved.toFixed(2)} ton/yıl
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
                <ResultCard label="Ağaç Eşdeğeri" value={calculations.treesEquivalent.toFixed(0)} unit="ağaç" />
                <ResultCard label="Aylık CO₂ Azaltma" value={calculations.monthlyCO2.toFixed(2)} unit="ton" />
                <ResultCard label="Günlük CO₂ Azaltma" value={calculations.dailyCO2.toFixed(1)} unit="kg" />
              </div>

              <InfoBox style={{ marginTop: '16px' }}>
                <strong>🌍 Çevresel Etki:</strong> Bu PV sistemi yıllık {calculations.co2Saved.toFixed(2)} ton CO₂'nin
                atmosfere salınmasını önlemektedir. Bu, {calculations.treesEquivalent.toFixed(0)} ağaç dikmek veya
                {(calculations.co2Saved / 4.6).toFixed(1)} aracı bir yıl trafikten çekmekle eşdeğerdir.
              </InfoBox>
            </CalculatorSection>
          )}
        </div>
      )}
    </CalculatorWrapper>
  );
};

export default PVProductionCalculator;
