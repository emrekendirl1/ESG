/**
 * EKBCalculator (ENV-E01)
 * Enerji Kimlik Belgesi (EKB) Hesaplayıcı
 *
 * Binanın enerji performans sınıfını değerlendirme
 * EU Taxonomy uyumluluk kontrolü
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

// EKB Sınıfları ve enerji tüketim aralıkları (kWh/m²/yıl)
const EKB_CLASSES = [
  { class: 'A', min: 0, max: 50, color: '#1B5E20', score: 7, label: 'Çok Verimli', euTaxonomy: true },
  { class: 'B', min: 51, max: 75, color: '#4CAF50', score: 6, label: 'Verimli', euTaxonomy: true },
  { class: 'C', min: 76, max: 100, color: '#8BC34A', score: 5, label: 'Orta-İyi', euTaxonomy: false },
  { class: 'D', min: 101, max: 150, color: '#FFEB3B', score: 4, label: 'Orta', euTaxonomy: false },
  { class: 'E', min: 151, max: 200, color: '#FF9800', score: 3, label: 'Düşük', euTaxonomy: false },
  { class: 'F', min: 201, max: 300, color: '#F44336', score: 2, label: 'Çok Düşük', euTaxonomy: false },
  { class: 'G', min: 301, max: 999, color: '#B71C1C', score: 1, label: 'En Düşük', euTaxonomy: false }
];

// Bina tiplerine göre referans değerler
const BUILDING_TYPE_BENCHMARKS = {
  office: { name: 'Ofis', average: 120, best: 45, typical: 150 },
  residential: { name: 'Konut', average: 100, best: 35, typical: 130 },
  retail: { name: 'AVM/Perakende', average: 180, best: 80, typical: 220 },
  hotel: { name: 'Otel', average: 200, best: 90, typical: 250 },
  hospital: { name: 'Hastane', average: 250, best: 120, typical: 300 },
  school: { name: 'Okul', average: 90, best: 40, typical: 120 },
  industrial: { name: 'Endüstriyel', average: 150, best: 70, typical: 200 }
};

// İklim bölgesi düzeltme faktörleri
const CLIMATE_ZONE_FACTORS = {
  1: { name: '1. Bölge (Güneydoğu)', factor: 0.85, description: 'En sıcak bölge' },
  2: { name: '2. Bölge (Ege/Akdeniz)', factor: 0.92, description: 'Sıcak bölge' },
  3: { name: '3. Bölge (Marmara/İç Anadolu)', factor: 1.0, description: 'Orta bölge (referans)' },
  4: { name: '4. Bölge (Doğu Anadolu)', factor: 1.15, description: 'Soğuk bölge' }
};

const EKBCalculator = ({ building, onCalculate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('input');
  const [inputs, setInputs] = useState({
    annualConsumption: building?.energyData?.totalConsumption || '',
    buildingArea: building?.area || '',
    buildingType: building?.type || 'office',
    climateZone: building?.climateZone || '3',
    ekbClass: building?.scores?.['ENV-E01'] || '',
    ekbIssueDate: '',
    ekbExpiryDate: '',
    hasDocument: false
  });

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  // Hesaplama sonuçları
  const results = useMemo(() => {
    const consumption = parseFloat(inputs.annualConsumption) || 0;
    const area = parseFloat(inputs.buildingArea) || 1;
    const climateFactor = CLIMATE_ZONE_FACTORS[inputs.climateZone]?.factor || 1;
    const benchmark = BUILDING_TYPE_BENCHMARKS[inputs.buildingType] || BUILDING_TYPE_BENCHMARKS.office;

    // Birim alan başına tüketim
    const consumptionPerArea = consumption / area;

    // İklim düzeltmeli tüketim
    const adjustedConsumption = consumptionPerArea / climateFactor;

    // EKB sınıfı belirleme
    let ekbClass = EKB_CLASSES.find(c => adjustedConsumption >= c.min && adjustedConsumption <= c.max);
    if (!ekbClass) {
      ekbClass = adjustedConsumption <= 50 ? EKB_CLASSES[0] : EKB_CLASSES[EKB_CLASSES.length - 1];
    }

    // Performans yüzdesi (A sınıfı = 100%, G sınıfı = 0%)
    const performancePercent = Math.max(0, Math.min(100, ((300 - adjustedConsumption) / 300) * 100));

    // Benchmark karşılaştırma
    const vsAverage = ((benchmark.average - adjustedConsumption) / benchmark.average) * 100;
    const vsBest = ((benchmark.best - adjustedConsumption) / benchmark.best) * 100;

    // EU Taxonomy uyumluluk
    const euTaxonomyCompliant = ekbClass.euTaxonomy;
    const euTaxonomyGap = euTaxonomyCompliant ? 0 : adjustedConsumption - 75;

    // Potansiyel tasarruf (mevcut sınıftan bir üst sınıfa geçiş)
    const currentIndex = EKB_CLASSES.findIndex(c => c.class === ekbClass.class);
    const targetClass = currentIndex > 0 ? EKB_CLASSES[currentIndex - 1] : null;
    const savingsPotential = targetClass ? {
      targetClass: targetClass.class,
      requiredReduction: adjustedConsumption - targetClass.max,
      percentReduction: ((adjustedConsumption - targetClass.max) / adjustedConsumption) * 100,
      estimatedSavings: (adjustedConsumption - targetClass.max) * area * 0.8 // 0.8 TL/kWh varsayımı
    } : null;

    return {
      consumptionPerArea: Math.round(consumptionPerArea * 10) / 10,
      adjustedConsumption: Math.round(adjustedConsumption * 10) / 10,
      ekbClass,
      performancePercent: Math.round(performancePercent),
      vsAverage: Math.round(vsAverage),
      vsBest: Math.round(vsBest),
      benchmark,
      euTaxonomyCompliant,
      euTaxonomyGap: Math.round(euTaxonomyGap),
      savingsPotential
    };
  }, [inputs]);

  const handleCalculate = () => {
    const requiredFields = [
      { key: 'annualConsumption', label: 'Yıllık Toplam Enerji Tüketimi' },
      { key: 'buildingArea', label: 'Bina Kullanım Alanı' }
    ];
    if (!validateCalculatorInputs(inputs, requiredFields, toast)) return;

    if (onCalculate) {
      onCalculate({
        scoreValue: results.ekbClass.class,
        score: results.ekbClass.score,
        data: {
          consumptionPerArea: results.consumptionPerArea,
          adjustedConsumption: results.adjustedConsumption,
          ekbClass: results.ekbClass.class,
          euTaxonomyCompliant: results.euTaxonomyCompliant
        }
      });
    }
    setActiveTab('results');
  };

  const tabs = [
    { id: 'input', label: 'Veri Girişi', icon: '📝' },
    { id: 'results', label: 'EKB Sonuçları', icon: '📊' },
    { id: 'reference', label: 'Referans', icon: '📚' }
  ];

  // Stil tanımları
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
    ekbScale: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      marginTop: '16px'
    },
    ekbBar: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    ekbLabel: {
      width: '30px',
      fontWeight: '700',
      fontSize: '16px',
      textAlign: 'center'
    },
    ekbRange: {
      flex: 1,
      height: '28px',
      borderRadius: '4px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontSize: '12px',
      fontWeight: '500',
      position: 'relative'
    },
    indicator: {
      position: 'absolute',
      right: '-30px',
      width: '24px',
      height: '24px',
      background: '#1e293b',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: '2px solid white',
      boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
    },
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      marginTop: '16px'
    },
    complianceBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      padding: '8px 16px',
      borderRadius: '20px',
      fontSize: '14px',
      fontWeight: '600'
    }
  };

  return (
    <CalculatorWrapper
      title="Enerji Kimlik Belgesi (EKB) Hesaplayıcı"
      subtitle="ENV-E01 | Bina Enerji Performans Sınıflandırması"
      tabs={tabs}
      headerColor="#1B5E20"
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

      {/* Veri Girişi Tab */}
      {activeTab === 'input' && (
        <div>
          <CalculatorSection title="Bina Bilgileri" icon="🏢">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <CalculatorInput
                label="Yıllık Toplam Enerji Tüketimi"
                value={inputs.annualConsumption}
                onChange={(v) => handleInputChange('annualConsumption', v)}
                type="number"
                unit="kWh/yıl"
                placeholder="Örn: 500000"
              />
              <CalculatorInput
                label="Bina Kullanım Alanı"
                value={inputs.buildingArea}
                onChange={(v) => handleInputChange('buildingArea', v)}
                type="number"
                unit="m²"
                placeholder="Örn: 5000"
              />
              <CalculatorSelect
                label="Bina Tipi"
                value={inputs.buildingType}
                onChange={(v) => handleInputChange('buildingType', v)}
                options={Object.entries(BUILDING_TYPE_BENCHMARKS).map(([key, val]) => ({
                  value: key,
                  label: val.name
                }))}
              />
              <CalculatorSelect
                label="İklim Bölgesi"
                value={inputs.climateZone}
                onChange={(v) => handleInputChange('climateZone', v)}
                options={Object.entries(CLIMATE_ZONE_FACTORS).map(([key, val]) => ({
                  value: key,
                  label: val.name
                }))}
              />
            </div>
          </CalculatorSection>

          <CalculatorSection title="Mevcut EKB Bilgileri (Opsiyonel)" icon="📄">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <CalculatorSelect
                label="Mevcut EKB Sınıfı"
                value={inputs.ekbClass}
                onChange={(v) => handleInputChange('ekbClass', v)}
                options={[
                  { value: '', label: 'Seçiniz (Hesaplat)' },
                  ...EKB_CLASSES.map(c => ({ value: c.class, label: `${c.class} - ${c.label}` }))
                ]}
              />
              <CalculatorInput
                label="EKB Düzenlenme Tarihi"
                value={inputs.ekbIssueDate}
                onChange={(v) => handleInputChange('ekbIssueDate', v)}
                type="date"
              />
              <CalculatorInput
                label="EKB Geçerlilik Tarihi"
                value={inputs.ekbExpiryDate}
                onChange={(v) => handleInputChange('ekbExpiryDate', v)}
                type="date"
              />
            </div>
          </CalculatorSection>

          <InfoBox type="info" title="Hesaplama Hakkında">
            EKB sınıfı, binanın birim alan başına yıllık enerji tüketimine göre belirlenir.
            İklim bölgesi faktörü, farklı iklim koşullarındaki binaların adil karşılaştırılmasını sağlar.
            EU Taxonomy uyumu için A veya B sınıfı gerekmektedir.
          </InfoBox>

          <div style={{ marginTop: '20px', textAlign: 'center' }}>
            <button
              onClick={handleCalculate}
              style={{
                padding: '14px 40px',
                background: 'linear-gradient(135deg, #1B5E20, #4CAF50)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(27, 94, 32, 0.3)'
              }}
            >
              EKB Sınıfını Hesapla
            </button>
          </div>
        </div>
      )}

      {/* Sonuçlar Tab */}
      {activeTab === 'results' && (
        <div>
          {/* EKB Sınıf Göstergesi */}
          <CalculatorSection title="EKB Sınıflandırması" icon="🏷️">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '40px', flexWrap: 'wrap' }}>
              {/* Büyük Sınıf Göstergesi */}
              <div style={{
                width: '120px',
                height: '120px',
                borderRadius: '16px',
                background: results.ekbClass.color,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
              }}>
                <div style={{ fontSize: '48px', fontWeight: '800', color: 'white' }}>
                  {results.ekbClass.class}
                </div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.9)', fontWeight: '500' }}>
                  {results.ekbClass.label}
                </div>
              </div>

              {/* Tüketim Bilgileri */}
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '14px', color: '#94a3b8' }}>Birim Alan Tüketimi</div>
                <div style={{ fontSize: '36px', fontWeight: '700', color: '#e2e8f0' }}>
                  {results.consumptionPerArea}
                </div>
                <div style={{ fontSize: '14px', color: '#64748b' }}>kWh/m²/yıl</div>

                {inputs.climateZone !== '3' && (
                  <div style={{ marginTop: '8px', fontSize: '12px', color: '#94a3b8' }}>
                    İklim düzeltmeli: {results.adjustedConsumption} kWh/m²/yıl
                  </div>
                )}
              </div>
            </div>

            {/* EKB Skalası */}
            <div style={styles.ekbScale}>
              {EKB_CLASSES.map((ekb) => (
                <div key={ekb.class} style={styles.ekbBar}>
                  <div style={{ ...styles.ekbLabel, color: ekb.color }}>{ekb.class}</div>
                  <div style={{
                    ...styles.ekbRange,
                    backgroundColor: ekb.color,
                    opacity: results.ekbClass.class === ekb.class ? 1 : 0.4
                  }}>
                    {ekb.min}-{ekb.max === 999 ? '∞' : ekb.max} kWh/m²
                    {results.ekbClass.class === ekb.class && (
                      <div style={styles.indicator}>✓</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CalculatorSection>

          {/* EU Taxonomy Uyumu */}
          <CalculatorSection title="EU Taxonomy Uyumu" icon="🇪🇺">
            <div style={{ textAlign: 'center', padding: '16px' }}>
              <div style={{
                ...styles.complianceBadge,
                backgroundColor: results.euTaxonomyCompliant ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                color: results.euTaxonomyCompliant ? '#22c55e' : '#ef4444',
                border: `1px solid ${results.euTaxonomyCompliant ? '#22c55e' : '#ef4444'}`
              }}>
                {results.euTaxonomyCompliant ? '✓ Uyumlu' : '✗ Uyumsuz'}
              </div>

              {!results.euTaxonomyCompliant && (
                <div style={{ marginTop: '16px', color: '#94a3b8', fontSize: '14px' }}>
                  EU Taxonomy uyumu için <strong style={{ color: '#f59e0b' }}>{results.euTaxonomyGap} kWh/m²</strong> azaltma gerekli
                  <br />
                  (B sınıfı veya üstü gerekli: ≤75 kWh/m²/yıl)
                </div>
              )}
            </div>
          </CalculatorSection>

          {/* Benchmark Karşılaştırma */}
          <CalculatorSection title="Benchmark Karşılaştırma" icon="📊">
            <div style={styles.resultGrid}>
              <ResultCard
                title="Sektör Ortalaması"
                value={`${results.vsAverage > 0 ? '+' : ''}${results.vsAverage}%`}
                subtitle={`${results.benchmark.name}: ${results.benchmark.average} kWh/m²`}
                color={results.vsAverage >= 0 ? '#22c55e' : '#ef4444'}
              />
              <ResultCard
                title="En İyi Performans"
                value={`${results.vsBest > 0 ? '+' : ''}${results.vsBest}%`}
                subtitle={`En iyi: ${results.benchmark.best} kWh/m²`}
                color={results.vsBest >= 0 ? '#22c55e' : '#3b82f6'}
              />
              <ResultCard
                title="Performans Skoru"
                value={`${results.performancePercent}%`}
                subtitle="Enerji verimliliği"
                color="#8b5cf6"
              />
            </div>
          </CalculatorSection>

          {/* İyileştirme Potansiyeli */}
          {results.savingsPotential && (
            <CalculatorSection title="İyileştirme Potansiyeli" icon="📈">
              <InfoBox type="success" title={`${results.ekbClass.class} → ${results.savingsPotential.targetClass} Sınıfına Geçiş`}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginTop: '12px' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>Gerekli Azaltma</div>
                    <div style={{ fontSize: '18px', fontWeight: '700', color: '#22c55e' }}>
                      {Math.round(results.savingsPotential.requiredReduction)} kWh/m²
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>Yüzde Azaltma</div>
                    <div style={{ fontSize: '18px', fontWeight: '700', color: '#3b82f6' }}>
                      %{Math.round(results.savingsPotential.percentReduction)}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>Tahmini Tasarruf</div>
                    <div style={{ fontSize: '18px', fontWeight: '700', color: '#f59e0b' }}>
                      ₺{Math.round(results.savingsPotential.estimatedSavings).toLocaleString('tr-TR')}/yıl
                    </div>
                  </div>
                </div>
              </InfoBox>
            </CalculatorSection>
          )}
        </div>
      )}

      {/* Referans Tab */}
      {activeTab === 'reference' && (
        <div>
          <CalculatorSection title="EKB Sınıf Tanımları" icon="📖">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Sınıf</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Aralık</th>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Tanım</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>EU Taxonomy</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Puan</th>
                  </tr>
                </thead>
                <tbody>
                  {EKB_CLASSES.map(ekb => (
                    <tr key={ekb.class} style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.1)' }}>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          display: 'inline-block',
                          width: '32px',
                          height: '32px',
                          borderRadius: '6px',
                          backgroundColor: ekb.color,
                          color: 'white',
                          fontWeight: '700',
                          textAlign: 'center',
                          lineHeight: '32px'
                        }}>
                          {ekb.class}
                        </span>
                      </td>
                      <td style={{ padding: '12px', color: '#e2e8f0' }}>
                        {ekb.min}-{ekb.max === 999 ? '∞' : ekb.max} kWh/m²/yıl
                      </td>
                      <td style={{ padding: '12px', color: '#94a3b8' }}>{ekb.label}</td>
                      <td style={{ padding: '12px', textAlign: 'center' }}>
                        {ekb.euTaxonomy ? (
                          <span style={{ color: '#22c55e' }}>✓</span>
                        ) : (
                          <span style={{ color: '#ef4444' }}>✗</span>
                        )}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#e2e8f0', fontWeight: '600' }}>
                        {ekb.score}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CalculatorSection>

          <CalculatorSection title="Bina Tipi Karşılaştırmaları" icon="🏢">
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.2)' }}>
                    <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Bina Tipi</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>En İyi</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Ortalama</th>
                    <th style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>Tipik</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(BUILDING_TYPE_BENCHMARKS).map(([key, val]) => (
                    <tr key={key} style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.1)' }}>
                      <td style={{ padding: '12px', color: '#e2e8f0', fontWeight: '500' }}>{val.name}</td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#22c55e' }}>{val.best}</td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#f59e0b' }}>{val.average}</td>
                      <td style={{ padding: '12px', textAlign: 'center', color: '#94a3b8' }}>{val.typical}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: '12px', fontSize: '12px', color: '#64748b', textAlign: 'right' }}>
              * Değerler kWh/m²/yıl cinsinden
            </div>
          </CalculatorSection>

          <InfoBox type="info" title="Mevzuat ve Standartlar">
            <ul style={{ margin: '8px 0 0 16px', color: '#94a3b8', fontSize: '13px' }}>
              <li>Binalarda Enerji Performansı Yönetmeliği (BEP-TR)</li>
              <li>TS 825 Binalarda Isı Yalıtım Kuralları</li>
              <li>EU Taxonomy Delegated Acts - Climate Change Mitigation</li>
              <li>EPBD (Energy Performance of Buildings Directive)</li>
            </ul>
          </InfoBox>
        </div>
      )}
    </CalculatorWrapper>
  );
};

export default EKBCalculator;
