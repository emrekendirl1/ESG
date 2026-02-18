/**
 * Scope2EmissionsCalculator (ENV-C03)
 * Kapsam 2 Emisyon Hesaplayıcı
 *
 * Satın alınan elektrik, ısıtma ve soğutmadan kaynaklanan dolaylı emisyonlar
 * Location-based ve Market-based hesaplama yöntemleri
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

// Varsayılan emisyon faktörleri
const DEFAULT_EMISSION_FACTORS = {
  grid: 0.47,          // Türkiye şebeke (kgCO₂/kWh)
  districtHeating: 0.23,  // Doğalgaz bazlı
  districtCooling: 0.15   // Elektrikli chiller bazlı
};

// Sertifika tipleri
const CERTIFICATE_TYPES = [
  { value: 'irec', label: 'I-REC (Uluslararası)' },
  { value: 'yekg', label: 'YEK-G (Türkiye)' },
  { value: 'go', label: 'GO (Avrupa)' },
  { value: 'rec', label: 'REC (ABD)' },
  { value: 'ppa', label: 'PPA (Güç Alım Anlaşması)' }
];

// Performans kategorileri (kgCO₂e/m²/yıl)
const PERFORMANCE_CATEGORIES = [
  { max: 10, label: 'Mükemmel', score: 5, color: '#1B5E20', scoreValue: 100 },
  { max: 25, label: 'Çok İyi', score: 4, color: '#28A745', scoreValue: 80 },
  { max: 45, label: 'İyi', score: 3, color: '#8BC34A', scoreValue: 60 },
  { max: 70, label: 'Orta', score: 2, color: '#FFC107', scoreValue: 40 },
  { max: 100, label: 'Düşük', score: 1, color: '#FF9800', scoreValue: 20 },
  { max: Infinity, label: 'Çok Düşük', score: 0, color: '#DC3545', scoreValue: 0 }
];

// Bina tipi benchmarkları
const BUILDING_BENCHMARKS = {
  residential: { label: 'Konut', typical: [15, 35], good: 15 },
  office: { label: 'Ofis (Standart)', typical: [30, 60], good: 25 },
  'office-it': { label: 'Ofis (IT Yoğun)', typical: [50, 90], good: 40 },
  retail: { label: 'AVM', typical: [50, 100], good: 45 },
  hotel: { label: 'Otel', typical: [35, 70], good: 30 },
  hospital: { label: 'Hastane', typical: [60, 120], good: 55 },
  school: { label: 'Okul', typical: [15, 35], good: 15 },
  warehouse: { label: 'Depo/Lojistik', typical: [10, 30], good: 12 },
  datacenter: { label: 'Veri Merkezi', typical: [150, 400], good: 120 }
};

const Scope2EmissionsCalculator = ({ building, initialData, onCalculate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('input');
  const [calculationMethod, setCalculationMethod] = useState('location');
  const [formData, setFormData] = useState(initialData || {
    buildingArea: building?.area || '',
    buildingType: building?.type || 'office',
    electricityConsumption: '',
    districtHeating: '',
    districtCooling: '',
    pvProduction: '',
    gridEmissionFactor: DEFAULT_EMISSION_FACTORS.grid,
    heatingEmissionFactor: DEFAULT_EMISSION_FACTORS.districtHeating,
    coolingEmissionFactor: DEFAULT_EMISSION_FACTORS.districtCooling,
    greenElectricity: '',
    certificateType: 'irec'
  });

  // Hesaplamalar
  const calculations = useMemo(() => {
    const buildingArea = parseFloat(formData.buildingArea) || 0;
    const electricityConsumption = parseFloat(formData.electricityConsumption) || 0;
    const districtHeating = parseFloat(formData.districtHeating) || 0;
    const districtCooling = parseFloat(formData.districtCooling) || 0;
    const pvProduction = parseFloat(formData.pvProduction) || 0;
    const greenElectricity = parseFloat(formData.greenElectricity) || 0;
    const gridEmissionFactor = parseFloat(formData.gridEmissionFactor) || DEFAULT_EMISSION_FACTORS.grid;
    const heatingEmissionFactor = parseFloat(formData.heatingEmissionFactor) || DEFAULT_EMISSION_FACTORS.districtHeating;
    const coolingEmissionFactor = parseFloat(formData.coolingEmissionFactor) || DEFAULT_EMISSION_FACTORS.districtCooling;

    if (buildingArea === 0 || electricityConsumption === 0) {
      return null;
    }

    // Location-Based Hesaplama
    const netElectricity = electricityConsumption - pvProduction;
    const electricityEmissionsLocation = netElectricity * gridEmissionFactor;
    const heatingEmissions = districtHeating * heatingEmissionFactor;
    const coolingEmissions = districtCooling * coolingEmissionFactor;
    const locationBasedTotalKg = electricityEmissionsLocation + heatingEmissions + coolingEmissions;
    const locationBasedTon = locationBasedTotalKg / 1000;
    const locationIntensity = locationBasedTotalKg / buildingArea;

    // Market-Based Hesaplama
    const netElectricityMarket = Math.max(0, netElectricity - greenElectricity);
    const electricityEmissionsMarket = netElectricityMarket * gridEmissionFactor;
    const marketBasedTotalKg = electricityEmissionsMarket + heatingEmissions + coolingEmissions;
    const marketBasedTon = marketBasedTotalKg / 1000;
    const marketIntensity = marketBasedTotalKg / buildingArea;

    // Yeşil elektrik payı
    const totalGreenElectricity = pvProduction + greenElectricity;
    const greenShare = (totalGreenElectricity / electricityConsumption) * 100;
    const pvShare = (pvProduction / electricityConsumption) * 100;
    const certShare = (greenElectricity / electricityConsumption) * 100;

    // Tasarruflar
    const pvSavings = (pvProduction * gridEmissionFactor) / 1000;
    const certSavings = (greenElectricity * gridEmissionFactor) / 1000;
    const totalSavings = locationBasedTon - marketBasedTon;

    // Performans kategorisi belirleme (location-based)
    let locationCategory = PERFORMANCE_CATEGORIES[PERFORMANCE_CATEGORIES.length - 1];
    for (const cat of PERFORMANCE_CATEGORIES) {
      if (locationIntensity <= cat.max) {
        locationCategory = cat;
        break;
      }
    }

    // Performans kategorisi belirleme (market-based)
    let marketCategory = PERFORMANCE_CATEGORIES[PERFORMANCE_CATEGORIES.length - 1];
    for (const cat of PERFORMANCE_CATEGORIES) {
      if (marketIntensity <= cat.max) {
        marketCategory = cat;
        break;
      }
    }

    // Benchmark karşılaştırma
    const benchmark = BUILDING_BENCHMARKS[formData.buildingType] || BUILDING_BENCHMARKS.office;

    return {
      // Location-Based
      locationBasedTon,
      locationIntensity,
      locationCategory,
      electricityEmissionsLocation: electricityEmissionsLocation / 1000,

      // Market-Based
      marketBasedTon,
      marketIntensity,
      marketCategory,
      electricityEmissionsMarket: electricityEmissionsMarket / 1000,

      // Ortak
      heatingEmissions: heatingEmissions / 1000,
      coolingEmissions: coolingEmissions / 1000,

      // Yeşil elektrik
      greenShare,
      pvShare,
      certShare,

      // Tasarruflar
      pvSavings,
      certSavings,
      totalSavings,

      // Benchmark
      benchmark
    };
  }, [formData]);

  const handleCalculate = () => {
    if (!validateCalculatorInputs(formData, [
      { key: 'buildingArea', label: 'Bina Alanı (m²)' },
      { key: 'electricityConsumption', label: 'Yıllık Elektrik Tüketimi (kWh)' }
    ], toast)) return;

    if (!calculations) return;

    // Market-based kullanıyorsa market değerlerini, değilse location değerlerini kullan
    const isMarketBased = calculationMethod === 'market' && calculations.greenShare > 0;
    const finalCategory = isMarketBased ? calculations.marketCategory : calculations.locationCategory;

    const result = {
      scoreValue: finalCategory.score,
      score: finalCategory.label,
      data: {
        ...formData,
        calculationMethod,
        locationBasedEmissions: calculations.locationBasedTon,
        marketBasedEmissions: calculations.marketBasedTon,
        emissionIntensity: isMarketBased ? calculations.marketIntensity : calculations.locationIntensity,
        greenShare: calculations.greenShare,
        category: finalCategory.label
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
      title="Kapsam 2 Emisyon Hesaplayıcı"
      subtitle="ENV-C03 - Dolaylı Enerji Emisyonları"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      tabs={['input', 'results', 'benchmark']}
      tabLabels={['Veri Girişi', 'Sonuçlar', 'Benchmark']}
    >
      {activeTab === 'input' && (
        <div>
          <CalculatorSection title="Bina ve Enerji Verileri">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <CalculatorInput
                label="Bina Alanı (m²)"
                type="number"
                value={formData.buildingArea}
                onChange={(e) => handleInputChange('buildingArea', e.target.value)}
                placeholder="örn: 15000"
              />
              <CalculatorInput
                label="Yıllık Elektrik Tüketimi (kWh)"
                type="number"
                value={formData.electricityConsumption}
                onChange={(e) => handleInputChange('electricityConsumption', e.target.value)}
                placeholder="örn: 800000"
                helperText="Şebekeden satın alınan toplam elektrik"
              />
              <CalculatorInput
                label="Bölgesel Isıtma (kWh)"
                type="number"
                value={formData.districtHeating}
                onChange={(e) => handleInputChange('districtHeating', e.target.value)}
                placeholder="0"
                helperText="Merkezi ısıtma sistemi (opsiyonel)"
              />
              <CalculatorInput
                label="Bölgesel Soğutma (kWh)"
                type="number"
                value={formData.districtCooling}
                onChange={(e) => handleInputChange('districtCooling', e.target.value)}
                placeholder="0"
                helperText="Merkezi soğutma sistemi (opsiyonel)"
              />
              <CalculatorInput
                label="PV Öz Tüketim (kWh)"
                type="number"
                value={formData.pvProduction}
                onChange={(e) => handleInputChange('pvProduction', e.target.value)}
                placeholder="örn: 120000"
                helperText="Yerinde tüketilen güneş enerjisi"
              />
            </div>
          </CalculatorSection>

          <CalculatorSection title="Hesaplama Yöntemi">
            <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
              <button
                onClick={() => setCalculationMethod('location')}
                style={{
                  flex: 1,
                  padding: '12px',
                  border: 'none',
                  borderRadius: '8px',
                  background: calculationMethod === 'location' ? '#667eea' : '#334155',
                  color: 'white',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Location-Based
              </button>
              <button
                onClick={() => setCalculationMethod('market')}
                style={{
                  flex: 1,
                  padding: '12px',
                  border: 'none',
                  borderRadius: '8px',
                  background: calculationMethod === 'market' ? '#28A745' : '#334155',
                  color: 'white',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Market-Based
              </button>
            </div>

            {calculationMethod === 'market' && (
              <div style={{
                background: 'rgba(40, 167, 69, 0.1)',
                padding: '16px',
                borderRadius: '8px',
                marginBottom: '16px'
              }}>
                <h4 style={{ color: '#28A745', marginBottom: '12px' }}>Yeşil Elektrik Sertifikaları</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  <CalculatorInput
                    label="Yeşil Elektrik Miktarı (kWh)"
                    type="number"
                    value={formData.greenElectricity}
                    onChange={(e) => handleInputChange('greenElectricity', e.target.value)}
                    placeholder="örn: 300000"
                    helperText="Satın alınan yenilenebilir enerji sertifikaları"
                  />
                  <CalculatorSelect
                    label="Sertifika Tipi"
                    value={formData.certificateType}
                    onChange={(e) => handleInputChange('certificateType', e.target.value)}
                    options={CERTIFICATE_TYPES}
                  />
                </div>
                <InfoBox type="warning" style={{ marginTop: '12px' }}>
                  <strong>Market-Based Yöntem:</strong> Yeşil elektrik sertifikaları ile sertifikalanan kısım sıfır
                  emisyonlu sayılır. Bu, tedarik tercihlerinizi yansıtır.
                </InfoBox>
              </div>
            )}

            {calculationMethod === 'location' && (
              <InfoBox>
                <strong>Location-Based Yöntem:</strong> Elektriğin tüketildiği şebekenin ortalama emisyon faktörünü
                kullanır. Tüm tüketiciler tedarik tercihlerinden bağımsız olarak aynı faktörü kullanır.
              </InfoBox>
            )}
          </CalculatorSection>

          <CalculatorSection title="Emisyon Faktörleri">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <CalculatorInput
                label="Şebeke Emisyon Faktörü (kgCO₂/kWh)"
                type="number"
                value={formData.gridEmissionFactor}
                onChange={(e) => handleInputChange('gridEmissionFactor', e.target.value)}
                placeholder="0.47"
                helperText="Türkiye varsayılan: 0.47"
                step="0.01"
              />
              <CalculatorInput
                label="Isıtma Emisyon Faktörü (kgCO₂/kWh)"
                type="number"
                value={formData.heatingEmissionFactor}
                onChange={(e) => handleInputChange('heatingEmissionFactor', e.target.value)}
                placeholder="0.23"
                helperText="Doğalgaz bazlı: 0.23"
                step="0.01"
              />
              <CalculatorInput
                label="Soğutma Emisyon Faktörü (kgCO₂/kWh)"
                type="number"
                value={formData.coolingEmissionFactor}
                onChange={(e) => handleInputChange('coolingEmissionFactor', e.target.value)}
                placeholder="0.15"
                helperText="Elektrikli chiller: 0.15"
                step="0.01"
              />
            </div>
          </CalculatorSection>

          <button
            onClick={handleCalculate}
            disabled={!formData.buildingArea || !formData.electricityConsumption}
            style={{
              width: '100%',
              padding: '16px',
              background: (formData.buildingArea && formData.electricityConsumption)
                ? 'linear-gradient(135deg, #667eea, #764ba2)' : '#64748b',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: (formData.buildingArea && formData.electricityConsumption) ? 'pointer' : 'not-allowed',
              marginTop: '16px'
            }}
          >
            Kapsam 2 Emisyonlarını Hesapla
          </button>
        </div>
      )}

      {activeTab === 'results' && calculations && (
        <div>
          {/* Özet Kartları */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div style={{
              background: 'linear-gradient(135deg, #667eea, #764ba2)',
              borderRadius: '12px',
              padding: '20px',
              color: 'white',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '8px', textTransform: 'uppercase' }}>
                Location-Based Emisyon
              </div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>
                {calculations.locationBasedTon.toFixed(2)}
              </div>
              <div style={{ fontSize: '14px', opacity: 0.8 }}>tCO₂e/yıl</div>
              <div style={{
                marginTop: '12px',
                padding: '6px 12px',
                borderRadius: '20px',
                backgroundColor: calculations.locationCategory.color,
                display: 'inline-block',
                fontSize: '12px',
                fontWeight: 'bold'
              }}>
                {calculations.locationCategory.label}
              </div>
            </div>

            <div style={{
              background: 'linear-gradient(135deg, #28A745, #20c997)',
              borderRadius: '12px',
              padding: '20px',
              color: 'white',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '8px', textTransform: 'uppercase' }}>
                Market-Based Emisyon
              </div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>
                {calculations.marketBasedTon.toFixed(2)}
              </div>
              <div style={{ fontSize: '14px', opacity: 0.8 }}>tCO₂e/yıl</div>
              <div style={{
                marginTop: '12px',
                padding: '6px 12px',
                borderRadius: '20px',
                backgroundColor: calculations.marketCategory.color,
                display: 'inline-block',
                fontSize: '12px',
                fontWeight: 'bold'
              }}>
                {calculations.marketCategory.label}
              </div>
            </div>

            <ResultCard
              label="Emisyon Yoğunluğu (Location)"
              value={calculations.locationIntensity.toFixed(1)}
              unit="kgCO₂/m²/yıl"
            />

            <div style={{
              background: 'rgba(27, 94, 32, 0.2)',
              borderRadius: '12px',
              padding: '20px',
              textAlign: 'center',
              border: '1px solid #1B5E20'
            }}>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px', textTransform: 'uppercase' }}>
                Yeşil Elektrik Payı
              </div>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#28A745' }}>
                {calculations.greenShare.toFixed(1)}%
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '8px' }}>
                PV: {calculations.pvShare.toFixed(1)}% | Sertifika: {calculations.certShare.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Gauge */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <GaugeChart
              value={Math.min(calculations.locationIntensity, 120)}
              maxValue={120}
              label="Emisyon Yoğunluğu"
              unit="kgCO₂/m²"
              color={calculations.locationCategory.color}
              reverse={true}
            />
          </div>

          {/* Kaynak Dökümü - Karşılaştırmalı */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '24px' }}>
            <CalculatorSection title="Location-Based Kaynaklar">
              <BreakdownItem
                label="⚡ Elektrik"
                value={calculations.electricityEmissionsLocation}
                total={calculations.locationBasedTon}
              />
              {calculations.heatingEmissions > 0 && (
                <BreakdownItem
                  label="🔥 Bölgesel Isıtma"
                  value={calculations.heatingEmissions}
                  total={calculations.locationBasedTon}
                />
              )}
              {calculations.coolingEmissions > 0 && (
                <BreakdownItem
                  label="❄️ Bölgesel Soğutma"
                  value={calculations.coolingEmissions}
                  total={calculations.locationBasedTon}
                />
              )}
              <div style={{
                marginTop: '12px',
                padding: '12px',
                background: 'rgba(102, 126, 234, 0.2)',
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: 'bold',
                color: '#e2e8f0'
              }}>
                <span>Toplam (Location)</span>
                <span>{calculations.locationBasedTon.toFixed(2)} tCO₂e</span>
              </div>
            </CalculatorSection>

            <CalculatorSection title="Market-Based Kaynaklar">
              <BreakdownItem
                label="⚡ Elektrik (net)"
                value={calculations.electricityEmissionsMarket}
                total={calculations.marketBasedTon > 0 ? calculations.marketBasedTon : 0.001}
              />
              {calculations.heatingEmissions > 0 && (
                <BreakdownItem
                  label="🔥 Bölgesel Isıtma"
                  value={calculations.heatingEmissions}
                  total={calculations.marketBasedTon > 0 ? calculations.marketBasedTon : 0.001}
                />
              )}
              {calculations.coolingEmissions > 0 && (
                <BreakdownItem
                  label="❄️ Bölgesel Soğutma"
                  value={calculations.coolingEmissions}
                  total={calculations.marketBasedTon > 0 ? calculations.marketBasedTon : 0.001}
                />
              )}
              <div style={{
                marginTop: '12px',
                padding: '12px',
                background: 'rgba(40, 167, 69, 0.2)',
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: 'bold',
                color: '#e2e8f0'
              }}>
                <span>Toplam (Market)</span>
                <span>{calculations.marketBasedTon.toFixed(2)} tCO₂e</span>
              </div>
            </CalculatorSection>
          </div>

          {/* Tasarruflar */}
          {(calculations.pvSavings > 0 || calculations.certSavings > 0) && (
            <CalculatorSection title="Yeşil Elektrik ile Emisyon Tasarrufu">
              <div style={{
                background: 'rgba(40, 167, 69, 0.1)',
                padding: '16px',
                borderRadius: '8px'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid rgba(40, 167, 69, 0.3)',
                  color: '#e2e8f0'
                }}>
                  <span>🌞 PV Katkısı</span>
                  <span style={{ fontWeight: 'bold', color: '#28A745' }}>
                    {calculations.pvSavings.toFixed(2)} tCO₂e/yıl
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid rgba(40, 167, 69, 0.3)',
                  color: '#e2e8f0'
                }}>
                  <span>📜 Sertifika Katkısı</span>
                  <span style={{ fontWeight: 'bold', color: '#28A745' }}>
                    {calculations.certSavings.toFixed(2)} tCO₂e/yıl
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 0',
                  marginTop: '8px',
                  background: 'rgba(40, 167, 69, 0.2)',
                  borderRadius: '6px',
                  paddingLeft: '12px',
                  paddingRight: '12px',
                  color: '#e2e8f0'
                }}>
                  <span style={{ fontWeight: 'bold' }}>Toplam Tasarruf (Market-Based)</span>
                  <span style={{ fontWeight: 'bold', color: '#28A745', fontSize: '18px' }}>
                    {calculations.totalSavings.toFixed(2)} tCO₂e/yıl
                  </span>
                </div>
              </div>
            </CalculatorSection>
          )}
        </div>
      )}

      {activeTab === 'benchmark' && (
        <div>
          <CalculatorSection title="Bina Tipi Benchmark Karşılaştırması">
            <CalculatorSelect
              label="Bina Tipi Seçin"
              value={formData.buildingType}
              onChange={(e) => handleInputChange('buildingType', e.target.value)}
              options={Object.entries(BUILDING_BENCHMARKS).map(([key, val]) => ({
                value: key,
                label: val.label
              }))}
            />

            {calculations && (
              <div style={{ marginTop: '20px' }}>
                <BenchmarkBar
                  label="Sizin Binanız"
                  value={calculations.locationIntensity}
                  maxValue={Math.max(calculations.benchmark.typical[1], calculations.locationIntensity) * 1.2}
                  color={calculations.locationCategory.color}
                />
                <BenchmarkBar
                  label="İyi Performans"
                  value={calculations.benchmark.good}
                  maxValue={Math.max(calculations.benchmark.typical[1], calculations.locationIntensity) * 1.2}
                  color="#28A745"
                />
                <BenchmarkBar
                  label="Tipik Aralık (Min)"
                  value={calculations.benchmark.typical[0]}
                  maxValue={Math.max(calculations.benchmark.typical[1], calculations.locationIntensity) * 1.2}
                  color="#FFC107"
                />
                <BenchmarkBar
                  label="Tipik Aralık (Max)"
                  value={calculations.benchmark.typical[1]}
                  maxValue={Math.max(calculations.benchmark.typical[1], calculations.locationIntensity) * 1.2}
                  color="#FF9800"
                />
              </div>
            )}
          </CalculatorSection>

          <CalculatorSection title="Performans Seviyeleri">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #334155' }}>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Seviye</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Aralık (kgCO₂/m²/yıl)</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Puan</th>
                </tr>
              </thead>
              <tbody>
                {PERFORMANCE_CATEGORIES.map((cat, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}>
                        <span style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '4px',
                          backgroundColor: cat.color
                        }} />
                        <span style={{ color: '#e2e8f0', fontWeight: 'bold' }}>{cat.label}</span>
                      </span>
                    </td>
                    <td style={{ padding: '12px', color: '#94a3b8' }}>
                      {index === 0 ? `0 - ${cat.max}` :
                       cat.max === Infinity ? `${PERFORMANCE_CATEGORIES[index-1].max}+` :
                       `${PERFORMANCE_CATEGORIES[index-1].max} - ${cat.max}`}
                    </td>
                    <td style={{ padding: '12px', color: '#e2e8f0' }}>{cat.scoreValue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CalculatorSection>

          <InfoBox>
            <strong>Kapsam 2 Hakkında:</strong> Kapsam 2 emisyonları, satın alınan elektrik, buhar, ısıtma ve
            soğutmanın üretiminden kaynaklanan dolaylı sera gazı emisyonlarıdır. GHG Protokolü iki raporlama
            yöntemi sunar: Location-based (şebeke ortalaması) ve Market-based (tedarik sözleşmeleri).
          </InfoBox>
        </div>
      )}
    </CalculatorWrapper>
  );
};

// Yardımcı komponentler
const BreakdownItem = ({ label, value, total }) => {
  const percent = total > 0 ? (value / total) * 100 : 0;
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      padding: '12px',
      background: 'rgba(255, 255, 255, 0.05)',
      borderRadius: '8px',
      marginBottom: '8px',
      color: '#e2e8f0'
    }}>
      <span>{label}</span>
      <span style={{ fontWeight: 'bold' }}>
        {value.toFixed(2)} tCO₂e ({percent.toFixed(1)}%)
      </span>
    </div>
  );
};

const BenchmarkBar = ({ label, value, maxValue, color }) => {
  const percent = (value / maxValue) * 100;
  return (
    <div style={{ marginBottom: '16px' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '4px',
        color: '#e2e8f0',
        fontSize: '14px'
      }}>
        <span>{label}</span>
        <span>{value.toFixed(1)} kgCO₂/m²</span>
      </div>
      <div style={{
        background: '#1e293b',
        height: '24px',
        borderRadius: '12px',
        overflow: 'hidden'
      }}>
        <div style={{
          width: `${percent}%`,
          height: '100%',
          background: color,
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingRight: '8px',
          color: 'white',
          fontSize: '12px',
          fontWeight: 'bold'
        }}>
          {value.toFixed(1)}
        </div>
      </div>
    </div>
  );
};

export default Scope2EmissionsCalculator;
