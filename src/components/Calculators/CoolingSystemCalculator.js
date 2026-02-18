/**
 * CoolingSystemCalculator (ENV-E06)
 * Soğutma Sistemi Tipi Hesaplayıcı
 *
 * Soğutma sistemi karşılaştırma, EER/SEER analizi ve verimlilik değerlendirmesi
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

// Soğutma sistemi veritabanı
const COOLING_SYSTEMS = {
  'chiller-hp': {
    name: 'Chiller + Isı Pompası',
    score: 5,
    eerRange: [4.0, 6.0],
    seerRange: [5.0, 7.0],
    color: '#22c55e',
    icon: '🏢',
    description: 'Büyük ticari binalar için yüksek verimli merkezi sistem. Su soğutmalı veya hava soğutmalı chiller.',
    advantages: [
      'Yüksek kapasite ve verimlilik',
      'Merkezi kontrol ve izleme',
      'Uzun ömür',
      'Enerji geri kazanım imkanı'
    ],
    disadvantages: [
      'Yüksek ilk yatırım',
      'Büyük mekanik daire gereksinimi',
      'Profesyonel bakım zorunluluğu'
    ],
    refrigerants: ['R-134a', 'R-410A', 'R-1234ze (düşük GWP)'],
    applications: 'Ofis binaları, AVM, Hastane, Otel'
  },
  'vrf-vrv': {
    name: 'VRF/VRV Sistemi',
    score: 4,
    eerRange: [3.5, 4.5],
    seerRange: [4.5, 6.0],
    color: '#84cc16',
    icon: '🌀',
    description: 'Değişken soğutucu akış sistemleri. Bölgesel kontrol ve ısı geri kazanım özelliği.',
    advantages: [
      'Bölgesel sıcaklık kontrolü',
      'Eşzamanlı ısıtma-soğutma',
      'Yüksek kısmi yük verimliliği',
      'Esnek tasarım'
    ],
    disadvantages: [
      'Soğutucu gaz miktarı fazla',
      'GWP etkisi',
      'Uzman bakım gerektirir'
    ],
    refrigerants: ['R-410A', 'R-32 (düşük GWP)'],
    applications: 'Ofis, Otel, Konut kompleksleri'
  },
  'split': {
    name: 'Split Klima',
    score: 3,
    eerRange: [2.5, 3.5],
    seerRange: [3.5, 5.0],
    color: '#f59e0b',
    icon: '❄️',
    description: 'Bireysel ünite bazlı soğutma. Yaygın kullanım, orta verimlilik.',
    advantages: [
      'Düşük ilk maliyet',
      'Kolay kurulum',
      'Bireysel kontrol',
      'Yaygın servis ağı'
    ],
    disadvantages: [
      'Sınırlı kapasite',
      'Bina estetiği etkisi',
      'Merkezi izleme zorluğu'
    ],
    refrigerants: ['R-410A', 'R-32'],
    applications: 'Konut, Küçük ofis, Perakende'
  },
  'window': {
    name: 'Pencere Tipi Klima',
    score: 2,
    eerRange: [2.0, 3.0],
    seerRange: [2.5, 3.5],
    color: '#f97316',
    icon: '🪟',
    description: 'Düşük verimli eski teknoloji. Değişim önerilir.',
    advantages: [
      'En düşük ilk maliyet',
      'Basit kurulum'
    ],
    disadvantages: [
      'Düşük verimlilik',
      'Yüksek gürültü',
      'Estetik sorunlar',
      'Sınırlı kapasite'
    ],
    refrigerants: ['R-22 (eski)', 'R-410A'],
    applications: 'Eski binalar, Geçici çözümler'
  },
  'none': {
    name: 'Soğutma Yok',
    score: 1,
    eerRange: [0, 0],
    seerRange: [0, 0],
    color: '#6b7280',
    icon: '🚫',
    description: 'Mekanik soğutma sistemi bulunmuyor.',
    advantages: ['Enerji tüketimi yok'],
    disadvantages: ['Konfor sorunu', 'Üretkenlik kaybı'],
    refrigerants: [],
    applications: 'Depolar, bazı endüstriyel tesisler'
  }
};

// EER/SEER sınıflandırması
const EFFICIENCY_CLASSES = [
  { min: 5.0, label: 'A+++', color: '#15803d' },
  { min: 4.5, label: 'A++', color: '#22c55e' },
  { min: 4.0, label: 'A+', color: '#84cc16' },
  { min: 3.5, label: 'A', color: '#a3e635' },
  { min: 3.0, label: 'B', color: '#eab308' },
  { min: 2.5, label: 'C', color: '#f59e0b' },
  { min: 2.0, label: 'D', color: '#f97316' },
  { min: 0, label: 'E+', color: '#ef4444' }
];

const CoolingSystemCalculator = ({ building, onCalculate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('input');
  const [inputs, setInputs] = useState({
    systemType: building?.scores?.['ENV-E06'] || '',
    eerValue: '',
    coolingCapacity: '',
    buildingArea: building?.area || '',
    coolingDemand: '',
    systemAge: ''
  });

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  // Seçili sistem
  const selectedSystem = useMemo(() => {
    const key = Object.keys(COOLING_SYSTEMS).find(k =>
      COOLING_SYSTEMS[k].name === inputs.systemType || k === inputs.systemType
    );
    return key ? { key, ...COOLING_SYSTEMS[key] } : null;
  }, [inputs.systemType]);

  // Hesaplama sonuçları
  const results = useMemo(() => {
    if (!selectedSystem) return null;

    const area = parseFloat(inputs.buildingArea) || 1;
    const age = parseFloat(inputs.systemAge) || 0;

    // Yaş bazlı verimlilik düşüşü
    let ageFactor = 1;
    if (age > 15) ageFactor = 0.75;
    else if (age > 10) ageFactor = 0.85;
    else if (age > 5) ageFactor = 0.92;

    // EER değeri
    const baseEER = parseFloat(inputs.eerValue) ||
      (selectedSystem.eerRange[0] + selectedSystem.eerRange[1]) / 2;
    const adjustedEER = baseEER * ageFactor;

    // Verimlilik sınıfı
    const efficiencyClass = EFFICIENCY_CLASSES.find(c => adjustedEER >= c.min) || EFFICIENCY_CLASSES[EFFICIENCY_CLASSES.length - 1];

    // Soğutma ihtiyacı (varsayılan 50 kWh/m²/yıl)
    const coolingDemand = parseFloat(inputs.coolingDemand) || (area * 50);

    // Elektrik tüketimi
    const electricityConsumption = coolingDemand / adjustedEER;

    // CO₂ emisyonu (elektrik bazlı)
    const co2Factor = 0.47; // kgCO₂/kWh (Türkiye şebeke)
    const co2Emissions = electricityConsumption * co2Factor;
    const co2PerArea = co2Emissions / area;

    // Yükseltme senaryosu (en verimli sisteme)
    const bestSystem = COOLING_SYSTEMS['chiller-hp'];
    const bestEER = 5.0;
    const upgradedConsumption = coolingDemand / bestEER;
    const savingsKwh = electricityConsumption - upgradedConsumption;
    const savingsPercent = (savingsKwh / electricityConsumption) * 100;
    const savingsCO2 = savingsKwh * co2Factor;
    const savingsCost = savingsKwh * 2.5; // TL/kWh

    return {
      selectedSystem,
      adjustedEER: Math.round(adjustedEER * 100) / 100,
      ageFactor,
      efficiencyClass,
      coolingDemand: Math.round(coolingDemand),
      electricityConsumption: Math.round(electricityConsumption),
      co2Emissions: Math.round(co2Emissions),
      co2PerArea: Math.round(co2PerArea * 10) / 10,
      upgrade: {
        savingsKwh: Math.round(savingsKwh),
        savingsPercent: Math.round(savingsPercent),
        savingsCO2: Math.round(savingsCO2),
        savingsCost: Math.round(savingsCost)
      }
    };
  }, [selectedSystem, inputs]);

  const handleCalculate = () => {
    const requiredFields = [
      { key: 'systemType', label: 'Soğutma Sistemi Tipi' },
      { key: 'buildingArea', label: 'Bina Alanı' }
    ];
    if (!validateCalculatorInputs(inputs, requiredFields, toast)) return;

    if (onCalculate && selectedSystem) {
      onCalculate({
        scoreValue: selectedSystem.name,
        score: selectedSystem.score,
        data: {
          systemType: selectedSystem.key,
          eer: results?.adjustedEER,
          efficiencyClass: results?.efficiencyClass?.label,
          co2Emissions: results?.co2Emissions
        }
      });
    }
    setActiveTab('results');
  };

  const tabs = [
    { id: 'input', label: 'Sistem Seçimi', icon: '❄️' },
    { id: 'results', label: 'Analiz', icon: '📊' },
    { id: 'comparison', label: 'Karşılaştırma', icon: '⚖️' }
  ];

  const styles = {
    tabContainer: {
      display: 'flex',
      gap: '8px',
      marginBottom: '20px',
      borderBottom: '1px solid rgba(148, 163, 184, 0.2)',
      paddingBottom: '12px'
    },
    tab: {
      padding: '10px 20px',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'all 0.2s',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    activeTab: {
      backgroundColor: '#3b82f6',
      color: 'white'
    },
    inactiveTab: {
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      color: '#94a3b8'
    },
    systemCard: {
      padding: '20px',
      borderRadius: '12px',
      border: '2px solid',
      cursor: 'pointer',
      transition: 'all 0.2s',
      marginBottom: '12px'
    },
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '16px',
      marginTop: '16px'
    }
  };

  return (
    <CalculatorWrapper
      title="Soğutma Sistemi Hesaplayıcı"
      subtitle="ENV-E06 | EER/SEER Analizi ve Verimlilik Değerlendirmesi"
      tabs={tabs}
      headerColor="#3b82f6"
    >
      {/* Tab Navigation */}
      <div style={styles.tabContainer}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              ...styles.tab,
              ...(activeTab === tab.id ? styles.activeTab : styles.inactiveTab)
            }}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Sistem Seçimi Tab */}
      {activeTab === 'input' && (
        <div>
          <CalculatorSection title="Soğutma Sistemi Seçimi" icon="❄️">
            {Object.entries(COOLING_SYSTEMS).map(([key, system]) => (
              <div
                key={key}
                onClick={() => handleInputChange('systemType', key)}
                style={{
                  ...styles.systemCard,
                  borderColor: inputs.systemType === key ? system.color : 'rgba(148, 163, 184, 0.2)',
                  backgroundColor: inputs.systemType === key ? `${system.color}10` : 'rgba(30, 41, 59, 0.6)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '24px' }}>{system.icon}</span>
                    <div>
                      <div style={{ fontWeight: '600', color: '#e2e8f0', fontSize: '16px' }}>{system.name}</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                        EER: {system.eerRange[0]}-{system.eerRange[1]}
                      </div>
                    </div>
                  </div>
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: '12px',
                    backgroundColor: system.color,
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: '700'
                  }}>
                    Puan: {system.score}
                  </span>
                </div>
                <div style={{ fontSize: '13px', color: '#94a3b8' }}>
                  {system.description}
                </div>
              </div>
            ))}
          </CalculatorSection>

          {selectedSystem && selectedSystem.key !== 'none' && (
            <CalculatorSection title="Sistem Detayları" icon="📋">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                <CalculatorInput
                  label="Bina Alanı"
                  value={inputs.buildingArea}
                  onChange={(v) => handleInputChange('buildingArea', v)}
                  type="number"
                  unit="m²"
                />
                <CalculatorInput
                  label="EER Değeri"
                  value={inputs.eerValue}
                  onChange={(v) => handleInputChange('eerValue', v)}
                  type="number"
                  placeholder={`${selectedSystem.eerRange[0]}-${selectedSystem.eerRange[1]}`}
                />
                <CalculatorInput
                  label="Yıllık Soğutma İhtiyacı"
                  value={inputs.coolingDemand}
                  onChange={(v) => handleInputChange('coolingDemand', v)}
                  type="number"
                  unit="kWh/yıl"
                  placeholder="Boş bırakılırsa hesaplanır"
                />
                <CalculatorInput
                  label="Sistem Yaşı"
                  value={inputs.systemAge}
                  onChange={(v) => handleInputChange('systemAge', v)}
                  type="number"
                  unit="yıl"
                />
              </div>
            </CalculatorSection>
          )}

          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <button
              onClick={handleCalculate}
              disabled={!selectedSystem}
              style={{
                padding: '14px 40px',
                background: selectedSystem ? 'linear-gradient(135deg, #3b82f6, #06b6d4)' : '#64748b',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: selectedSystem ? 'pointer' : 'not-allowed'
              }}
            >
              Verimlilik Analizi Yap
            </button>
          </div>
        </div>
      )}

      {/* Sonuçlar Tab */}
      {activeTab === 'results' && results && (
        <div>
          <CalculatorSection title="Verimlilik Performansı" icon="🎯">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '40px', flexWrap: 'wrap' }}>
              {/* Verimlilik Sınıfı */}
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '16px',
                backgroundColor: results.efficiencyClass.color,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
              }}>
                <div style={{ fontSize: '28px', fontWeight: '800', color: 'white' }}>
                  {results.efficiencyClass.label}
                </div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.9)' }}>
                  Verimlilik
                </div>
              </div>

              {/* EER Değeri */}
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '14px', color: '#94a3b8' }}>EER Değeri</div>
                <div style={{ fontSize: '42px', fontWeight: '700', color: '#e2e8f0' }}>
                  {results.adjustedEER}
                </div>
                {results.ageFactor < 1 && (
                  <div style={{ fontSize: '11px', color: '#f59e0b' }}>
                    Yaş düşüşü: {Math.round((1 - results.ageFactor) * 100)}%
                  </div>
                )}
              </div>
            </div>
          </CalculatorSection>

          {/* Sonuç Kartları */}
          <CalculatorSection title="Enerji ve Emisyon" icon="⚡">
            <div style={styles.resultGrid}>
              <ResultCard
                title="Elektrik Tüketimi"
                value={`${results.electricityConsumption.toLocaleString('tr-TR')}`}
                subtitle="kWh/yıl (soğutma)"
                color="#3b82f6"
              />
              <ResultCard
                title="CO₂ Emisyonu"
                value={`${results.co2Emissions.toLocaleString('tr-TR')}`}
                subtitle={`kgCO₂/yıl (${results.co2PerArea} kg/m²)`}
                color="#ef4444"
              />
              <ResultCard
                title="Soğutma İhtiyacı"
                value={`${results.coolingDemand.toLocaleString('tr-TR')}`}
                subtitle="kWh/yıl"
                color="#06b6d4"
              />
              <ResultCard
                title="ESG Puanı"
                value={`${selectedSystem.score}/5`}
                subtitle={selectedSystem.name}
                color={selectedSystem.color}
              />
            </div>
          </CalculatorSection>

          {/* İyileştirme Potansiyeli */}
          {selectedSystem.score < 5 && (
            <CalculatorSection title="Yükseltme Senaryosu" icon="📈">
              <InfoBox type="success" title="Chiller + Isı Pompası Sistemine Geçiş">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginTop: '12px' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>Enerji Tasarrufu</div>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#22c55e' }}>
                      %{results.upgrade.savingsPercent}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>Yıllık Tasarruf</div>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#3b82f6' }}>
                      {results.upgrade.savingsKwh.toLocaleString('tr-TR')} kWh
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>CO₂ Azaltma</div>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#22c55e' }}>
                      {results.upgrade.savingsCO2.toLocaleString('tr-TR')} kg
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>Maliyet Tasarrufu</div>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#f59e0b' }}>
                      ₺{results.upgrade.savingsCost.toLocaleString('tr-TR')}/yıl
                    </div>
                  </div>
                </div>
              </InfoBox>
            </CalculatorSection>
          )}
        </div>
      )}

      {/* Karşılaştırma Tab */}
      {activeTab === 'comparison' && (
        <div>
          <CalculatorSection title="Sistem Karşılaştırması" icon="⚖️">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Sistem</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>EER</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>SEER</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Uygulama</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Puan</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(COOLING_SYSTEMS).map(([key, system]) => (
                    <tr
                      key={key}
                      style={{
                        borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
                        backgroundColor: selectedSystem?.key === key ? `${system.color}10` : 'transparent'
                      }}
                    >
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span>{system.icon}</span>
                          <span style={{ color: '#e2e8f0', fontWeight: '500' }}>{system.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#e2e8f0' }}>
                        {system.eerRange[0]}-{system.eerRange[1]}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#e2e8f0' }}>
                        {system.seerRange[0]}-{system.seerRange[1]}
                      </td>
                      <td style={{ padding: '12px', color: '#94a3b8', fontSize: '12px' }}>
                        {system.applications}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <span style={{
                          display: 'inline-block',
                          width: '28px',
                          height: '28px',
                          lineHeight: '28px',
                          borderRadius: '50%',
                          backgroundColor: system.color,
                          color: 'white',
                          fontWeight: '700'
                        }}>
                          {system.score}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CalculatorSection>

          <CalculatorSection title="EER Verimlilik Sınıfları" icon="📊">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
              {EFFICIENCY_CLASSES.map(ec => (
                <div key={ec.label} style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  backgroundColor: `${ec.color}20`,
                  border: `1px solid ${ec.color}`,
                  textAlign: 'center'
                }}>
                  <div style={{ fontWeight: '700', color: ec.color }}>{ec.label}</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>≥{ec.min} EER</div>
                </div>
              ))}
            </div>
          </CalculatorSection>

          <InfoBox type="info" title="Soğutucu Gaz Bilgisi">
            <ul style={{ margin: '8px 0 0 16px', color: '#94a3b8', fontSize: '13px' }}>
              <li><strong>R-410A:</strong> GWP 2088 - Yaygın kullanım, yüksek çevresel etki</li>
              <li><strong>R-32:</strong> GWP 675 - Düşük GWP alternatifi, yaygınlaşıyor</li>
              <li><strong>R-1234ze:</strong> GWP 7 - En düşük GWP, yeni nesil</li>
            </ul>
          </InfoBox>
        </div>
      )}
    </CalculatorWrapper>
  );
};

export default CoolingSystemCalculator;
