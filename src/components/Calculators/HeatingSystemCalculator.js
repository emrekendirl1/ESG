/**
 * HeatingSystemCalculator (ENV-E04)
 * Isıtma Sistemi Tipi Hesaplayıcı
 *
 * Isıtma sistemi karşılaştırma, karbon etkisi ve dekarbonizasyon yol haritası
 * HTML prototipinden (ENV-E04_prototype.html) esinlenilmiştir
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

// Isıtma sistemi veritabanı
const HEATING_SYSTEMS = {
  'heat-pump': {
    name: 'Isı Pompası',
    carbonImpact: 'Düşük',
    carbonClass: 'low',
    score: 5,
    scope: 'Kapsam 2',
    scopeClass: 'scope-2',
    emissionFactor: 0.14, // kgCO₂/kWh (şebeke ile)
    efficiencyRange: [3.0, 5.5],
    efficiencyUnit: 'COP',
    color: '#22c55e',
    icon: '♻️',
    description: 'Elektrik ile çalışır, yüksek verimlilik (COP 3-5). Isıtma ve soğutma tek sistemde. Özellikle yenilenebilir enerji ile düşük karbon etkisi.',
    advantages: [
      'En yüksek enerji verimliliği (birim enerji başına 3-5 kat ısı)',
      'En düşük karbon ayak izi',
      'Isıtma ve soğutma tek sistemde',
      'Dekarbonizasyon için tercih edilen teknoloji',
      'Şebeke dekarbonizasyonundan faydalanır'
    ],
    disadvantages: [
      'Yüksek ilk yatırım maliyeti',
      'Profesyonel kurulum gerektirir',
      'Performans dış sıcaklığa bağlı',
      'Bina yalıtım iyileştirmesi gerekebilir'
    ],
    subcategories: [
      { id: 'ashp', name: 'Hava Kaynaklı (ASHP)', copRange: [2.5, 4.0] },
      { id: 'gshp', name: 'Toprak Kaynaklı (GSHP)', copRange: [3.5, 5.0] },
      { id: 'wshp', name: 'Su Kaynaklı (WSHP)', copRange: [4.0, 5.5] }
    ],
    decarbonization: 'Tercih edilen teknoloji. Yenilenebilir enerji entegrasyonu ve akıllı şebeke kontrolü ile optimize edin.',
    priority: 'low',
    priorityText: 'Bakım ve optimizasyon'
  },
  'vrf-vrv': {
    name: 'VRF/VRV Sistemi',
    carbonImpact: 'Düşük-Orta',
    carbonClass: 'low-medium',
    score: 4,
    scope: 'Kapsam 2',
    scopeClass: 'scope-2',
    emissionFactor: 0.18,
    efficiencyRange: [3.0, 4.5],
    efficiencyUnit: 'COP',
    color: '#84cc16',
    icon: '🌀',
    description: 'Değişken soğutucu akış sistemleri. Bölgesel kontrol ve yüksek verimlilik. Ticari binalar için ideal.',
    advantages: [
      'Bölgesel sıcaklık kontrolü',
      'Eş zamanlı ısıtma-soğutma',
      'Yüksek kısmi yük verimliliği',
      'Düşük işletme maliyeti'
    ],
    disadvantages: [
      'Yüksek ilk yatırım',
      'Soğutucu gaz kaçak riski',
      'Uzman bakım gerektirir'
    ],
    subcategories: [
      { id: 'vrf-heat-recovery', name: 'Isı Geri Kazanımlı VRF', copRange: [3.5, 4.5] },
      { id: 'vrf-heat-pump', name: 'Isı Pompalı VRF', copRange: [3.0, 4.0] }
    ],
    decarbonization: 'Soğutucu gazları düşük GWP alternatiflerine geçirin.',
    priority: 'medium',
    priorityText: 'Optimizasyon ve soğutucu gaz yönetimi'
  },
  'natural-gas': {
    name: 'Doğalgaz Kombisi',
    carbonImpact: 'Orta',
    carbonClass: 'medium',
    score: 3,
    scope: 'Kapsam 1',
    scopeClass: 'scope-1',
    emissionFactor: 0.202, // kgCO₂/kWh
    efficiencyRange: [85, 98],
    efficiencyUnit: '%',
    color: '#f59e0b',
    icon: '🔥',
    description: 'Bireysel daire bazlı ısıtma sistemi. Yaygın kullanım ve orta verimlilik. Doğrudan yanma emisyonları (Kapsam 1).',
    advantages: [
      'Bireysel kontrol',
      'Düşük ilk yatırım',
      'Yaygın servis ağı',
      'Hızlı ısınma',
      'Su ısıtma dahil'
    ],
    disadvantages: [
      'Doğrudan karbon emisyonu (Kapsam 1)',
      'Fosil yakıt bağımlılığı',
      'Gaz fiyat dalgalanmaları',
      'Dekarbonizasyon için değişim gerekli'
    ],
    subcategories: [
      { id: 'condensing', name: 'Yoğuşmalı Kombi', efficiencyRange: [92, 98] },
      { id: 'conventional', name: 'Konvansiyonel Kombi', efficiencyRange: [85, 92] }
    ],
    decarbonization: '2030\'a kadar ısı pompasına geçiş planlaması yapın. Ara dönemde biyogaz karışımı değerlendirin.',
    priority: 'high',
    priorityText: 'Sistem değişikliği planlaması'
  },
  'central-heating': {
    name: 'Merkezi Isıtma (Kazan)',
    carbonImpact: 'Orta-Yüksek',
    carbonClass: 'medium-high',
    score: 2,
    scope: 'Kapsam 1',
    scopeClass: 'scope-1',
    emissionFactor: 0.25,
    efficiencyRange: [75, 90],
    efficiencyUnit: '%',
    color: '#f97316',
    icon: '🏭',
    description: 'Bina geneli merkezi kazan sistemi. Doğalgaz veya fuel oil yakıtlı. Toplu ısıtma avantajı.',
    advantages: [
      'Toplu yakıt alımı avantajı',
      'Tek bakım noktası',
      'Büyük kapasiteler mümkün'
    ],
    disadvantages: [
      'Bireysel kontrol zorluğu',
      'Eski sistemlerde düşük verimlilik',
      'Yüksek Kapsam 1 emisyonları'
    ],
    subcategories: [
      { id: 'gas-boiler', name: 'Doğalgaz Kazan', efficiencyRange: [85, 95] },
      { id: 'oil-boiler', name: 'Fuel Oil Kazan', efficiencyRange: [80, 90] }
    ],
    decarbonization: 'Merkezi ısı pompası sistemine geçiş veya bölgesel ısıtma ağına bağlantı değerlendirin.',
    priority: 'high',
    priorityText: 'Sistem modernizasyonu'
  },
  'coal-fuel': {
    name: 'Kömür/Fuel Oil',
    carbonImpact: 'Çok Yüksek',
    carbonClass: 'high',
    score: 1,
    scope: 'Kapsam 1',
    scopeClass: 'scope-1',
    emissionFactor: 0.35,
    efficiencyRange: [65, 80],
    efficiencyUnit: '%',
    color: '#ef4444',
    icon: '🏚️',
    description: 'Yüksek karbonlu fosil yakıtlar. En yüksek emisyon faktörü. Acil değişim önceliği.',
    advantages: [
      'Düşük yakıt maliyeti (bazı bölgelerde)'
    ],
    disadvantages: [
      'En yüksek karbon emisyonu',
      'Hava kirliliği',
      'Düşük verimlilik',
      'Depolama ve taşıma zorluğu',
      'Sağlık riskleri'
    ],
    subcategories: [
      { id: 'coal', name: 'Kömür', efficiencyRange: [65, 75] },
      { id: 'fuel-oil', name: 'Fuel Oil', efficiencyRange: [75, 85] }
    ],
    decarbonization: 'ACİL: 2025\'e kadar sistem değişikliği yapın. Öncelikli dekarbonizasyon hedefi.',
    priority: 'critical',
    priorityText: 'ACİL değişim gerekli'
  }
};

// Karbon sınıfı renkleri
const CARBON_COLORS = {
  low: '#22c55e',
  'low-medium': '#84cc16',
  medium: '#f59e0b',
  'medium-high': '#f97316',
  high: '#ef4444'
};

const HeatingSystemCalculator = ({ building, onCalculate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('input');
  const [inputs, setInputs] = useState({
    systemType: building?.scores?.['ENV-E04'] || '',
    subType: '',
    systemAge: '',
    annualHeatingDemand: '',
    buildingArea: building?.area || '',
    currentEfficiency: ''
  });

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  // Sistem seçimi için options
  const systemOptions = Object.entries(HEATING_SYSTEMS).map(([key, sys]) => ({
    value: key,
    label: sys.name
  }));

  // Seçili sistem verileri
  const selectedSystem = useMemo(() => {
    const key = Object.keys(HEATING_SYSTEMS).find(k =>
      HEATING_SYSTEMS[k].name === inputs.systemType || k === inputs.systemType
    );
    return key ? { key, ...HEATING_SYSTEMS[key] } : null;
  }, [inputs.systemType]);

  // Hesaplama sonuçları
  const results = useMemo(() => {
    if (!selectedSystem) return null;

    const area = parseFloat(inputs.buildingArea) || 1;
    const heatingDemand = parseFloat(inputs.annualHeatingDemand) || (area * 80); // varsayılan 80 kWh/m²
    const age = parseFloat(inputs.systemAge) || 0;

    // Yaş bazlı verimlilik düşüşü
    let ageFactor = 1;
    if (age > 20) ageFactor = 0.80;
    else if (age > 15) ageFactor = 0.85;
    else if (age > 10) ageFactor = 0.90;
    else if (age > 5) ageFactor = 0.95;

    // Mevcut verimlilik veya hesaplanan
    const baseEfficiency = parseFloat(inputs.currentEfficiency) ||
      (selectedSystem.efficiencyRange[0] + selectedSystem.efficiencyRange[1]) / 2;
    const adjustedEfficiency = baseEfficiency * ageFactor;

    // Enerji tüketimi hesabı
    let energyConsumption;
    if (selectedSystem.efficiencyUnit === 'COP') {
      energyConsumption = heatingDemand / adjustedEfficiency;
    } else {
      energyConsumption = heatingDemand / (adjustedEfficiency / 100);
    }

    // CO₂ emisyonu
    const co2Emissions = energyConsumption * selectedSystem.emissionFactor;
    const co2PerArea = co2Emissions / area;

    // Isı pompasına geçiş analizi
    const heatPump = HEATING_SYSTEMS['heat-pump'];
    const hpCOP = 3.5; // Ortalama COP
    const hpEnergyConsumption = heatingDemand / hpCOP;
    const hpCO2 = hpEnergyConsumption * heatPump.emissionFactor;
    const co2Savings = co2Emissions - hpCO2;
    const co2SavingsPercent = (co2Savings / co2Emissions) * 100;

    // Maliyet karşılaştırma (yıllık)
    const electricityCost = 2.5; // TL/kWh
    const gasCost = 0.8; // TL/kWh eşdeğeri
    const currentCost = selectedSystem.scope === 'Kapsam 1' ?
      energyConsumption * gasCost : energyConsumption * electricityCost;
    const hpCost = hpEnergyConsumption * electricityCost;
    const costSavings = currentCost - hpCost;

    return {
      selectedSystem,
      adjustedEfficiency: Math.round(adjustedEfficiency * 10) / 10,
      ageFactor,
      energyConsumption: Math.round(energyConsumption),
      co2Emissions: Math.round(co2Emissions),
      co2PerArea: Math.round(co2PerArea * 10) / 10,
      heatPumpComparison: {
        energyConsumption: Math.round(hpEnergyConsumption),
        co2Emissions: Math.round(hpCO2),
        co2Savings: Math.round(co2Savings),
        co2SavingsPercent: Math.round(co2SavingsPercent),
        costSavings: Math.round(costSavings)
      }
    };
  }, [selectedSystem, inputs]);

  const handleCalculate = () => {
    const requiredFields = [
      { key: 'systemType', label: 'Isıtma Sistemi Tipi' },
      { key: 'buildingArea', label: 'Bina Alanı' }
    ];
    if (!validateCalculatorInputs(inputs, requiredFields, toast)) return;

    if (onCalculate && selectedSystem) {
      onCalculate({
        scoreValue: selectedSystem.name,
        score: selectedSystem.score,
        data: {
          systemType: selectedSystem.key,
          efficiency: results?.adjustedEfficiency,
          co2Emissions: results?.co2Emissions,
          scope: selectedSystem.scope
        }
      });
    }
    setActiveTab('results');
  };

  const tabs = [
    { id: 'input', label: 'Sistem Seçimi', icon: '🔧' },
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
      backgroundColor: '#ef4444',
      color: 'white'
    },
    inactiveTab: {
      backgroundColor: 'rgba(239, 68, 68, 0.1)',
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
    systemHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '12px'
    },
    badge: {
      padding: '4px 12px',
      borderRadius: '12px',
      fontSize: '11px',
      fontWeight: '600'
    },
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '16px',
      marginTop: '16px'
    },
    comparisonTable: {
      width: '100%',
      borderCollapse: 'collapse',
      fontSize: '14px',
      marginTop: '16px'
    }
  };

  return (
    <CalculatorWrapper
      title="Isıtma Sistemi Hesaplayıcı"
      subtitle="ENV-E04 | Sistem Karşılaştırma ve Dekarbonizasyon Analizi"
      tabs={tabs}
      headerColor="#ef4444"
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
          <CalculatorSection title="Isıtma Sistemi Seçimi" icon="🔥">
            {Object.entries(HEATING_SYSTEMS).map(([key, system]) => (
              <div
                key={key}
                onClick={() => handleInputChange('systemType', key)}
                style={{
                  ...styles.systemCard,
                  borderColor: inputs.systemType === key ? system.color : 'rgba(148, 163, 184, 0.2)',
                  backgroundColor: inputs.systemType === key ? `${system.color}10` : 'rgba(30, 41, 59, 0.6)'
                }}
              >
                <div style={styles.systemHeader}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '24px' }}>{system.icon}</span>
                    <div>
                      <div style={{ fontWeight: '600', color: '#e2e8f0', fontSize: '16px' }}>{system.name}</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>{system.scope}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <span style={{
                      ...styles.badge,
                      backgroundColor: `${CARBON_COLORS[system.carbonClass]}20`,
                      color: CARBON_COLORS[system.carbonClass]
                    }}>
                      Karbon: {system.carbonImpact}
                    </span>
                    <span style={{
                      ...styles.badge,
                      backgroundColor: 'rgba(59, 130, 246, 0.2)',
                      color: '#3b82f6'
                    }}>
                      Puan: {system.score}
                    </span>
                  </div>
                </div>
                <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '12px' }}>
                  {system.description}
                </div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>
                  Verimlilik: {system.efficiencyRange[0]}-{system.efficiencyRange[1]} {system.efficiencyUnit}
                </div>
              </div>
            ))}
          </CalculatorSection>

          {selectedSystem && (
            <CalculatorSection title="Sistem Detayları" icon="📋">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                <CalculatorInput
                  label="Bina Alanı"
                  value={inputs.buildingArea}
                  onChange={(v) => handleInputChange('buildingArea', v)}
                  type="number"
                  unit="m²"
                  placeholder="Örn: 5000"
                />
                <CalculatorInput
                  label="Yıllık Isıtma İhtiyacı"
                  value={inputs.annualHeatingDemand}
                  onChange={(v) => handleInputChange('annualHeatingDemand', v)}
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
                  placeholder="Örn: 10"
                />
                <CalculatorInput
                  label={`Mevcut Verimlilik (${selectedSystem.efficiencyUnit})`}
                  value={inputs.currentEfficiency}
                  onChange={(v) => handleInputChange('currentEfficiency', v)}
                  type="number"
                  unit={selectedSystem.efficiencyUnit}
                  placeholder={`${selectedSystem.efficiencyRange[0]}-${selectedSystem.efficiencyRange[1]}`}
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
                background: selectedSystem ? 'linear-gradient(135deg, #ef4444, #f97316)' : '#64748b',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: selectedSystem ? 'pointer' : 'not-allowed',
                boxShadow: selectedSystem ? '0 4px 12px rgba(239, 68, 68, 0.3)' : 'none'
              }}
            >
              Sistem Analizi Yap
            </button>
          </div>
        </div>
      )}

      {/* Analiz Tab */}
      {activeTab === 'results' && results && (
        <div>
          <CalculatorSection title="Sistem Performansı" icon="📊">
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '32px',
              padding: '24px',
              flexWrap: 'wrap'
            }}>
              {/* Sistem Göstergesi */}
              <div style={{
                textAlign: 'center',
                padding: '24px',
                borderRadius: '16px',
                backgroundColor: `${selectedSystem.color}15`,
                border: `2px solid ${selectedSystem.color}`
              }}>
                <div style={{ fontSize: '36px', marginBottom: '8px' }}>{selectedSystem.icon}</div>
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#e2e8f0' }}>
                  {selectedSystem.name}
                </div>
                <div style={{
                  marginTop: '8px',
                  padding: '4px 16px',
                  borderRadius: '12px',
                  backgroundColor: CARBON_COLORS[selectedSystem.carbonClass],
                  color: 'white',
                  fontSize: '12px',
                  fontWeight: '600'
                }}>
                  Karbon: {selectedSystem.carbonImpact}
                </div>
              </div>

              {/* Verimlilik */}
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '14px', color: '#94a3b8' }}>Ayarlı Verimlilik</div>
                <div style={{ fontSize: '42px', fontWeight: '700', color: '#e2e8f0' }}>
                  {results.adjustedEfficiency}
                </div>
                <div style={{ fontSize: '14px', color: '#64748b' }}>{selectedSystem.efficiencyUnit}</div>
                {results.ageFactor < 1 && (
                  <div style={{ fontSize: '11px', color: '#f59e0b', marginTop: '4px' }}>
                    Yaş düşüşü: {Math.round((1 - results.ageFactor) * 100)}%
                  </div>
                )}
              </div>
            </div>
          </CalculatorSection>

          {/* Özet Kartlar */}
          <CalculatorSection title="Emisyon ve Tüketim" icon="💨">
            <div style={styles.resultGrid}>
              <ResultCard
                title="Yıllık Enerji"
                value={`${results.energyConsumption.toLocaleString('tr-TR')}`}
                subtitle="kWh/yıl"
                color="#3b82f6"
              />
              <ResultCard
                title="CO₂ Emisyonu"
                value={`${results.co2Emissions.toLocaleString('tr-TR')}`}
                subtitle={`kgCO₂/yıl (${results.co2PerArea} kg/m²)`}
                color="#ef4444"
              />
              <ResultCard
                title="Emisyon Kapsamı"
                value={selectedSystem.scope}
                subtitle={selectedSystem.scopeClass === 'scope-1' ? 'Doğrudan' : 'Dolaylı'}
                color={selectedSystem.scopeClass === 'scope-1' ? '#f97316' : '#3b82f6'}
              />
              <ResultCard
                title="ESG Puanı"
                value={`${selectedSystem.score}/5`}
                subtitle={selectedSystem.score >= 4 ? 'İyi' : selectedSystem.score >= 3 ? 'Orta' : 'Düşük'}
                color={selectedSystem.color}
              />
            </div>
          </CalculatorSection>

          {/* Dekarbonizasyon Yol Haritası */}
          <CalculatorSection title="Dekarbonizasyon Yol Haritası" icon="🎯">
            <div style={{
              padding: '16px',
              borderRadius: '12px',
              backgroundColor: selectedSystem.priority === 'critical' ? 'rgba(239, 68, 68, 0.15)' :
                selectedSystem.priority === 'high' ? 'rgba(249, 115, 22, 0.15)' :
                  selectedSystem.priority === 'medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(34, 197, 94, 0.15)',
              border: `1px solid ${selectedSystem.priority === 'critical' ? '#ef4444' :
                selectedSystem.priority === 'high' ? '#f97316' :
                  selectedSystem.priority === 'medium' ? '#f59e0b' : '#22c55e'}`
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '12px'
              }}>
                <span style={{
                  padding: '4px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '600',
                  backgroundColor: selectedSystem.priority === 'critical' ? '#ef4444' :
                    selectedSystem.priority === 'high' ? '#f97316' :
                      selectedSystem.priority === 'medium' ? '#f59e0b' : '#22c55e',
                  color: 'white'
                }}>
                  {selectedSystem.priorityText}
                </span>
              </div>
              <p style={{ color: '#e2e8f0', fontSize: '14px', lineHeight: '1.6' }}>
                {selectedSystem.decarbonization}
              </p>
            </div>

            {/* Isı Pompası Karşılaştırma */}
            {selectedSystem.key !== 'heat-pump' && (
              <InfoBox type="success" title="Isı Pompasına Geçiş Senaryosu">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginTop: '12px' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>CO₂ Azaltma</div>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#22c55e' }}>
                      %{results.heatPumpComparison.co2SavingsPercent}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>Yıllık CO₂ Tasarrufu</div>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#22c55e' }}>
                      {results.heatPumpComparison.co2Savings.toLocaleString('tr-TR')} kg
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>Maliyet Tasarrufu</div>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: '#f59e0b' }}>
                      ₺{results.heatPumpComparison.costSavings.toLocaleString('tr-TR')}/yıl
                    </div>
                  </div>
                </div>
              </InfoBox>
            )}
          </CalculatorSection>
        </div>
      )}

      {/* Karşılaştırma Tab */}
      {activeTab === 'comparison' && (
        <div>
          <CalculatorSection title="Tüm Sistemlerin Karşılaştırması" icon="⚖️">
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.comparisonTable}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Sistem</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Karbon</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Kapsam</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Verimlilik</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Emisyon</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Puan</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(HEATING_SYSTEMS).map(([key, system]) => (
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
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '8px',
                          fontSize: '11px',
                          fontWeight: '600',
                          backgroundColor: `${CARBON_COLORS[system.carbonClass]}20`,
                          color: CARBON_COLORS[system.carbonClass]
                        }}>
                          {system.carbonImpact}
                        </span>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#e2e8f0', fontSize: '13px' }}>
                        {system.scope}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#e2e8f0', fontSize: '13px' }}>
                        {system.efficiencyRange[0]}-{system.efficiencyRange[1]} {system.efficiencyUnit}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#e2e8f0', fontSize: '13px' }}>
                        {system.emissionFactor} kgCO₂/kWh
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
                          fontWeight: '700',
                          fontSize: '14px'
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

          <InfoBox type="info" title="Dekarbonizasyon Öncelikleri">
            <ul style={{ margin: '8px 0 0 16px', color: '#94a3b8', fontSize: '13px' }}>
              <li><strong style={{ color: '#ef4444' }}>Kritik:</strong> Kömür/Fuel Oil sistemleri 2025'e kadar değiştirilmeli</li>
              <li><strong style={{ color: '#f97316' }}>Yüksek:</strong> Doğalgaz sistemleri 2030'a kadar planlanmalı</li>
              <li><strong style={{ color: '#f59e0b' }}>Orta:</strong> VRF sistemlerinde soğutucu gaz optimizasyonu</li>
              <li><strong style={{ color: '#22c55e' }}>Düşük:</strong> Isı pompası sistemlerinde bakım ve optimizasyon</li>
            </ul>
          </InfoBox>
        </div>
      )}
    </CalculatorWrapper>
  );
};

export default HeatingSystemCalculator;
