/**
 * SolarThermalCalculator (ENV-R04)
 * Güneş Termal Sıcak Su Sistemi Hesaplayıcı
 *
 * Güneş kolektörleri ile sıcak su üretimi değerlendirmesi
 * Enerji üretimi, CO₂ tasarrufu ve maliyet analizi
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

// Bölgesel güneş ışınımı (kWh/m²/yıl)
const REGIONAL_IRRADIATION = {
  southeast: { name: 'Güneydoğu Anadolu', value: 1825, range: '1,750-1,900' },
  mediterranean: { name: 'Akdeniz', value: 1725, range: '1,650-1,800' },
  aegean: { name: 'Ege', value: 1625, range: '1,550-1,700' },
  central: { name: 'İç Anadolu', value: 1625, range: '1,550-1,700' },
  marmara: { name: 'Marmara', value: 1450, range: '1,400-1,500' },
  blacksea: { name: 'Karadeniz', value: 1300, range: '1,200-1,400' }
};

// Kolektör tipleri
const COLLECTOR_TYPES = [
  { value: 'flat', label: 'Düz Levha Kolektör', efficiency: 0.60, description: '%50-70 verimlilik, 30-80°C için uygun' },
  { value: 'evacuated', label: 'Vakum Tüplü Kolektör', efficiency: 0.70, description: '%60-80 verimlilik, soğuk havada etkili' }
];

// Sistem tipleri
const SYSTEM_TYPES = [
  { value: 'thermosiphon', label: 'Termosifon (Doğal Sirkülasyon)', description: 'Pompa gerektirmez, basit ve güvenilir' },
  { value: 'forced', label: 'Zorlamalı Sirkülasyon (Pompalı)', description: 'Yüksek verimlilik, depo içeride olabilir' },
  { value: 'drainback', label: 'Drain-Back Sistemi', description: 'Don korumalı, karmaşık kurulum' }
];

// Alternatif sıcak su kaynakları
const ALTERNATIVE_SOURCES = [
  { value: 'naturalgas', label: 'Doğalgaz Kombi' },
  { value: 'electric', label: 'Elektrikli Termosifon' },
  { value: 'heatpump', label: 'Isı Pompası' },
  { value: 'central', label: 'Merkezi Sistem' },
  { value: 'lpg', label: 'LPG' }
];

const SolarThermalCalculator = ({ building, initialData, onCalculate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('input');
  const [hasSystem, setHasSystem] = useState(initialData?.hasSystem ?? null);
  const [formData, setFormData] = useState(initialData || {
    systemType: '',
    collectorType: '',
    collectorArea: '',
    tankCapacity: '',
    region: building?.region || 'marmara',
    installYear: '',
    systemStatus: 'active',
    alternativeSource: ''
  });

  // Hesaplamalar
  const calculations = useMemo(() => {
    if (hasSystem !== true) {
      return {
        score: hasSystem === false ? 0 : null,
        annualEnergy: 0,
        co2Savings: 0,
        costSavings: 0,
        treeEquivalent: 0
      };
    }

    const collectorArea = parseFloat(formData.collectorArea) || 0;
    const regionData = REGIONAL_IRRADIATION[formData.region];
    const collector = COLLECTOR_TYPES.find(c => c.value === formData.collectorType);

    if (!collectorArea || !regionData || !collector) {
      return {
        score: 5,
        annualEnergy: 0,
        co2Savings: 0,
        costSavings: 0,
        treeEquivalent: 0
      };
    }

    const irradiation = regionData.value;
    const efficiency = collector.efficiency;
    const lossFactor = 0.87; // Sistem kayıp faktörü

    // Yıllık enerji üretimi (kWh)
    const annualEnergy = collectorArea * irradiation * efficiency * lossFactor;

    // CO₂ tasarrufu (doğalgaz yerine: 0.20 kgCO₂/kWh)
    const co2Savings = annualEnergy * 0.20;

    // Ağaç eşdeğeri (22 kgCO₂/ağaç/yıl)
    const treeEquivalent = co2Savings / 22;

    // Maliyet tasarrufu (doğalgaz 8 TL/m³, 1 m³ = 10.6 kWh)
    const gasEquivalent = annualEnergy / 10.6;
    const costSavings = gasEquivalent * 8;

    return {
      score: 5,
      annualEnergy,
      co2Savings,
      costSavings,
      treeEquivalent,
      irradiation,
      efficiency: efficiency * 100,
      regionName: regionData.name
    };
  }, [hasSystem, formData]);

  const handleCalculate = () => {
    if (hasSystem === null) {
      toast.warning('Lütfen sistem durumunu seçin (Evet/Hayır)');
      return;
    }
    if (hasSystem === true) {
      if (!validateCalculatorInputs(formData, [
        { key: 'collectorArea', label: 'Kolektör Alanı' },
        { key: 'collectorType', label: 'Kolektör Tipi' }
      ], toast)) return;
    }

    const result = {
      scoreValue: hasSystem ? 5 : 0,
      score: hasSystem ? 'Var' : 'Yok',
      data: {
        hasSystem,
        ...formData,
        annualEnergy: calculations.annualEnergy,
        co2Savings: calculations.co2Savings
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
      title="Güneş Termal Sıcak Su Sistemi"
      subtitle="ENV-R04 - Güneş Enerjili Su Isıtma"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      tabs={['input', 'results', 'reference']}
      tabLabels={['Veri Girişi', 'Sonuçlar', 'Referans']}
    >
      {activeTab === 'input' && (
        <div>
          <CalculatorSection title="Sistem Durumu">
            <p style={{ color: '#94a3b8', marginBottom: '16px' }}>
              Binada güneş termal sıcak su sistemi var mı?
            </p>
            <div style={{ display: 'flex', gap: '16px' }}>
              <button
                onClick={() => setHasSystem(true)}
                style={{
                  flex: 1,
                  padding: '16px',
                  borderRadius: '8px',
                  border: `2px solid ${hasSystem === true ? '#28A745' : '#334155'}`,
                  background: hasSystem === true ? 'rgba(40, 167, 69, 0.1)' : 'transparent',
                  color: hasSystem === true ? '#28A745' : '#e2e8f0',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                ✓ Evet
              </button>
              <button
                onClick={() => setHasSystem(false)}
                style={{
                  flex: 1,
                  padding: '16px',
                  borderRadius: '8px',
                  border: `2px solid ${hasSystem === false ? '#DC3545' : '#334155'}`,
                  background: hasSystem === false ? 'rgba(220, 53, 69, 0.1)' : 'transparent',
                  color: hasSystem === false ? '#DC3545' : '#e2e8f0',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                ✗ Hayır
              </button>
            </div>
          </CalculatorSection>

          {hasSystem === true && (
            <CalculatorSection title="Sistem Detayları">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                <CalculatorSelect
                  label="Sistem Tipi"
                  value={formData.systemType}
                  onChange={(e) => handleInputChange('systemType', e.target.value)}
                  options={SYSTEM_TYPES.map(s => ({ value: s.value, label: s.label }))}
                />
                <CalculatorSelect
                  label="Kolektör Tipi"
                  value={formData.collectorType}
                  onChange={(e) => handleInputChange('collectorType', e.target.value)}
                  options={COLLECTOR_TYPES.map(c => ({ value: c.value, label: c.label }))}
                />
                <CalculatorInput
                  label="Kolektör Alanı (m²)"
                  type="number"
                  value={formData.collectorArea}
                  onChange={(e) => handleInputChange('collectorArea', e.target.value)}
                  placeholder="örn: 10"
                  helperText="Toplam kolektör yüzey alanı"
                />
                <CalculatorInput
                  label="Depo Kapasitesi (litre)"
                  type="number"
                  value={formData.tankCapacity}
                  onChange={(e) => handleInputChange('tankCapacity', e.target.value)}
                  placeholder="örn: 300"
                />
                <CalculatorSelect
                  label="Bölge"
                  value={formData.region}
                  onChange={(e) => handleInputChange('region', e.target.value)}
                  options={Object.entries(REGIONAL_IRRADIATION).map(([key, data]) => ({
                    value: key,
                    label: `${data.name} (${data.range} kWh/m²/yıl)`
                  }))}
                />
                <CalculatorInput
                  label="Kurulum Yılı"
                  type="number"
                  value={formData.installYear}
                  onChange={(e) => handleInputChange('installYear', e.target.value)}
                  placeholder="örn: 2020"
                />
              </div>
            </CalculatorSection>
          )}

          {hasSystem === false && (
            <CalculatorSection title="Mevcut Sıcak Su Kaynağı">
              <CalculatorSelect
                label="Alternatif Kaynak"
                value={formData.alternativeSource}
                onChange={(e) => handleInputChange('alternativeSource', e.target.value)}
                options={ALTERNATIVE_SOURCES}
              />
              <InfoBox type="warning" style={{ marginTop: '16px' }}>
                <strong>⚠️ Fırsat:</strong> Ücretsiz güneş enerjisinden yararlanılmıyor.
                Güneş termal fizibilite çalışması yapılması önerilir.
              </InfoBox>
            </CalculatorSection>
          )}

          {hasSystem !== null && (
            <button
              onClick={handleCalculate}
              style={{
                width: '100%',
                padding: '16px',
                background: 'linear-gradient(135deg, #667eea, #764ba2)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                marginTop: '16px'
              }}
            >
              Değerlendir
            </button>
          )}
        </div>
      )}

      {activeTab === 'results' && (
        <div>
          {/* Puan Gösterimi */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{
              padding: '32px',
              background: hasSystem
                ? 'linear-gradient(135deg, #28a745, #20c997)'
                : 'linear-gradient(135deg, #6c757d, #495057)',
              borderRadius: '16px',
              color: 'white'
            }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Mevcut Puan</div>
              <div style={{ fontSize: '64px', fontWeight: '700' }}>{hasSystem ? 5 : 0}</div>
              <div style={{
                display: 'inline-block',
                padding: '8px 20px',
                borderRadius: '20px',
                backgroundColor: 'rgba(255,255,255,0.2)',
                marginTop: '12px',
                fontWeight: '600'
              }}>
                {hasSystem ? 'Sistem Mevcut' : 'Sistem Yok'}
              </div>
            </div>
          </div>

          {hasSystem && calculations.annualEnergy > 0 && (
            <>
              {/* Sonuç Kartları */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                <ResultCard
                  label="Yıllık Enerji Üretimi"
                  value={Math.round(calculations.annualEnergy).toLocaleString('tr-TR')}
                  unit="kWh/yıl"
                  highlight={true}
                />
                <ResultCard
                  label="CO₂ Tasarrufu"
                  value={Math.round(calculations.co2Savings).toLocaleString('tr-TR')}
                  unit="kg/yıl"
                />
                <ResultCard
                  label="Maliyet Tasarrufu"
                  value={Math.round(calculations.costSavings).toLocaleString('tr-TR')}
                  unit="TL/yıl"
                />
                <ResultCard
                  label="Ağaç Eşdeğeri"
                  value={Math.round(calculations.treeEquivalent)}
                  unit="ağaç"
                />
              </div>

              {/* Detay Bilgiler */}
              <CalculatorSection title="Sistem Performansı">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  <div style={{ padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Bölge</div>
                    <div style={{ color: '#e2e8f0', fontSize: '18px', fontWeight: 'bold' }}>{calculations.regionName}</div>
                  </div>
                  <div style={{ padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Güneş Işınımı</div>
                    <div style={{ color: '#e2e8f0', fontSize: '18px', fontWeight: 'bold' }}>{calculations.irradiation} kWh/m²/yıl</div>
                  </div>
                  <div style={{ padding: '16px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                    <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Kolektör Verimi</div>
                    <div style={{ color: '#e2e8f0', fontSize: '18px', fontWeight: 'bold' }}>{calculations.efficiency}%</div>
                  </div>
                </div>
              </CalculatorSection>
            </>
          )}

          {/* Öneriler */}
          <CalculatorSection title="Öneriler">
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {hasSystem ? (
                <>
                  <RecommendationItem text="Optimum performans için yıllık bakım muayeneleri yapın" />
                  <RecommendationItem text="Verimlilik için kolektör yüzeylerini düzenli temizleyin" />
                  <RecommendationItem text="Sistem basıncını ve sıvı seviyelerini üç aylık kontrol edin" />
                  <RecommendationItem text="Verimlilik düşüşlerini tespit etmek için performans verilerini izleyin" />
                  <RecommendationItem text="Ağaç veya yeni yapılardan gölgeleme olmadığından emin olun" />
                </>
              ) : (
                <>
                  <RecommendationItem text="Detaylı güneş termal fizibilite çalışması yapın" />
                  <RecommendationItem text="Çatı durumunu, yönelimini ve mevcut alanı değerlendirin" />
                  <RecommendationItem text="Mevcut sıcak su tüketimini ve enerji maliyetlerini hesaplayın" />
                  <RecommendationItem text="Sistem maliyetlerini potansiyel tasarruflarla karşılaştırın (3-8 yıl geri ödeme)" />
                  <RecommendationItem text="Mevcut teşvikleri ve devlet programlarını araştırın" />
                </>
              )}
            </ul>
          </CalculatorSection>
        </div>
      )}

      {activeTab === 'reference' && (
        <div>
          <CalculatorSection title="PV vs Güneş Termal Karşılaştırması">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #334155' }}>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Özellik</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Fotovoltaik (PV)</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Güneş Termal</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Üretilen Enerji', 'Elektrik', 'Isı (sıcak su)'],
                  ['Verimlilik', '%15-22', '%60-80'],
                  ['m² Başına Üretim', '150-200 kWh/m²/yıl', '400-700 kWh/m²/yıl'],
                  ['Uygulama', 'Tüm elektrik ihtiyaçları', 'Sadece sıcak su/ısıtma'],
                  ['Kurulum Maliyeti', 'Yüksek', 'Orta'],
                  ['Kullanım Ömrü', '25-30 yıl', '15-25 yıl']
                ].map(([feature, pv, thermal], index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '12px', color: '#e2e8f0', fontWeight: 'bold' }}>{feature}</td>
                    <td style={{ padding: '12px', color: '#94a3b8' }}>{pv}</td>
                    <td style={{ padding: '12px', color: '#94a3b8' }}>{thermal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CalculatorSection>

          <CalculatorSection title="Bölgesel Güneş Potansiyeli">
            <div style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: '8px',
              height: '200px',
              padding: '20px 0'
            }}>
              {Object.entries(REGIONAL_IRRADIATION)
                .sort((a, b) => b[1].value - a[1].value)
                .map(([key, data]) => (
                  <div key={key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ fontSize: '12px', color: '#e2e8f0', fontWeight: 'bold', marginBottom: '4px' }}>
                      {data.value}
                    </div>
                    <div style={{
                      width: '100%',
                      height: `${(data.value / 1900) * 150}px`,
                      background: 'linear-gradient(to top, #667eea, #764ba2)',
                      borderRadius: '4px 4px 0 0'
                    }} />
                    <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '8px', textAlign: 'center' }}>
                      {data.name.split(' ')[0]}
                    </div>
                  </div>
                ))}
            </div>
            <p style={{ textAlign: 'center', color: '#64748b', fontSize: '12px', marginTop: '8px' }}>
              Yıllık Güneş Işınımı (kWh/m²/yıl)
            </p>
          </CalculatorSection>

          <CalculatorSection title="Sistem Tipleri">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              {SYSTEM_TYPES.map((system, index) => (
                <div key={index} style={{
                  padding: '16px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '8px',
                  border: '1px solid #334155'
                }}>
                  <h4 style={{ color: '#e2e8f0', marginBottom: '8px' }}>{system.label}</h4>
                  <p style={{ color: '#94a3b8', fontSize: '13px' }}>{system.description}</p>
                </div>
              ))}
              {COLLECTOR_TYPES.map((collector, index) => (
                <div key={index} style={{
                  padding: '16px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '8px',
                  border: '1px solid #334155'
                }}>
                  <h4 style={{ color: '#e2e8f0', marginBottom: '8px' }}>{collector.label}</h4>
                  <p style={{ color: '#94a3b8', fontSize: '13px' }}>{collector.description}</p>
                </div>
              ))}
            </div>
          </CalculatorSection>
        </div>
      )}
    </CalculatorWrapper>
  );
};

// Öneri item komponenti
const RecommendationItem = ({ text }) => (
  <li style={{
    padding: '12px 16px',
    marginBottom: '8px',
    background: 'rgba(40, 167, 69, 0.1)',
    borderRadius: '8px',
    borderLeft: '4px solid #28A745',
    color: '#e2e8f0'
  }}>
    ✓ {text}
  </li>
);

export default SolarThermalCalculator;
