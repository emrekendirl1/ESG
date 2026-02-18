import React, { useState, useEffect, useCallback } from 'react';
import CalculatorWrapper, {
  CalculatorSection,
  CalculatorInput,
  CalculatorSelect,
  ResultCard,
  InfoBox,
  validateCalculatorInputs
} from './CalculatorWrapper';
import { useToast } from '../../hooks/useToast';
import { LIGHTING_TYPES } from '../../constants/calculatorConstants';

/**
 * Aydınlatma Sistemi Hesaplayıcı
 * ENV-E13 parametresi için
 *
 * Özellikler:
 * - Aydınlatma tipi seçimi
 * - Verimlilik karşılaştırma (lm/W)
 * - LPD hesaplayıcı (W/m²)
 * - LED dönüşüm ROI hesaplayıcı
 * - Karma sistem yüzde dağılımı
 */
const LightingSystemCalculator = ({
  building,
  onCalculate,
  initialData = null
}) => {
  const toast = useToast();
  const [inputs, setInputs] = useState({
    lightingType: initialData?.lightingType || '',
    // Karma sistem için
    ledPercentage: initialData?.ledPercentage || 0,
    fluorescentPercentage: initialData?.fluorescentPercentage || 0,
    incandescentPercentage: initialData?.incandescentPercentage || 0,
    // Bina bilgileri
    buildingArea: initialData?.buildingArea || building?.area || 1000,
    totalWattage: initialData?.totalWattage || '',
    operatingHours: initialData?.operatingHours || 2500,
    energyCost: initialData?.energyCost || 2.5
  });

  const [results, setResults] = useState(null);

  const calculate = useCallback(() => {
    const {
      lightingType,
      ledPercentage,
      fluorescentPercentage,
      incandescentPercentage,
      buildingArea,
      totalWattage,
      operatingHours,
      energyCost
    } = inputs;

    const area = parseFloat(buildingArea) || 1000;
    const wattage = parseFloat(totalWattage) || 0;
    const hours = parseFloat(operatingHours) || 2500;
    const cost = parseFloat(energyCost) || 2.5;

    let typeData = null;
    let weightedEfficiency = 0;
    let breakdown = null;

    // Tek tip seçimi
    if (lightingType && lightingType !== 'mixed') {
      typeData = LIGHTING_TYPES[lightingType];
      weightedEfficiency = (typeData.efficiency.min + typeData.efficiency.max) / 2;
    }
    // Karma sistem
    else if (lightingType === 'mixed') {
      const led = parseFloat(ledPercentage) || 0;
      const flu = parseFloat(fluorescentPercentage) || 0;
      const inc = parseFloat(incandescentPercentage) || 0;
      const total = led + flu + inc;

      if (total > 0) {
        // Ağırlıklı verimlilik
        const ledEff = (LIGHTING_TYPES.led.efficiency.min + LIGHTING_TYPES.led.efficiency.max) / 2;
        const fluEff = (LIGHTING_TYPES.fluorescent.efficiency.min + LIGHTING_TYPES.fluorescent.efficiency.max) / 2;
        const incEff = (LIGHTING_TYPES.incandescent.efficiency.min + LIGHTING_TYPES.incandescent.efficiency.max) / 2;

        weightedEfficiency = (led * ledEff + flu * fluEff + inc * incEff) / total;

        breakdown = {
          led: { percentage: led, efficiency: ledEff, name: 'LED' },
          fluorescent: { percentage: flu, efficiency: fluEff, name: 'Floresan' },
          incandescent: { percentage: inc, efficiency: incEff, name: 'Akkor' }
        };

        typeData = {
          ...LIGHTING_TYPES.mixed,
          score: Math.round((led * 100 + flu * 60) / total)
        };
      }
    }

    if (!typeData) return null;

    // LPD (Lighting Power Density) hesaplama
    const lpd = wattage > 0 ? wattage / area : 0;

    // Yıllık enerji tüketimi
    const annualConsumption = wattage > 0 ? (wattage * hours) / 1000 : 0; // kWh
    const annualCost = annualConsumption * cost;

    // LPD sınıflandırma
    let lpdRating = 'Bilinmiyor';
    let lpdColor = '#94a3b8';
    if (lpd > 0) {
      if (lpd <= 8) { lpdRating = 'Mükemmel'; lpdColor = '#22c55e'; }
      else if (lpd <= 12) { lpdRating = 'İyi'; lpdColor = '#84cc16'; }
      else if (lpd <= 16) { lpdRating = 'Orta'; lpdColor = '#ffc107'; }
      else if (lpd <= 20) { lpdRating = 'Düşük'; lpdColor = '#ff9800'; }
      else { lpdRating = 'Çok Düşük'; lpdColor = '#ef4444'; }
    }

    // LED dönüşüm potansiyeli
    let ledConversion = null;
    if (wattage > 0 && lightingType !== 'led') {
      const currentEfficiency = weightedEfficiency;
      const ledEfficiency = (LIGHTING_TYPES.led.efficiency.min + LIGHTING_TYPES.led.efficiency.max) / 2;

      // Aynı lümen çıktısı için gereken LED watt
      const totalLumens = wattage * currentEfficiency;
      const ledWattage = totalLumens / ledEfficiency;
      const wattageSavings = wattage - ledWattage;
      const energySavings = (wattageSavings * hours) / 1000; // kWh
      const costSavings = energySavings * cost;

      // Yatırım maliyeti tahmini (W başına)
      const conversionCostPerWatt = 15; // TL/W
      const investmentCost = ledWattage * conversionCostPerWatt;
      const paybackYears = costSavings > 0 ? investmentCost / costSavings : 0;

      // CO2 tasarrufu
      const co2Savings = energySavings * 0.47; // kg CO2/kWh

      ledConversion = {
        currentWattage: wattage,
        ledWattage: Math.round(ledWattage),
        wattageSavings: Math.round(wattageSavings),
        energySavings: Math.round(energySavings),
        costSavings: Math.round(costSavings),
        investmentCost: Math.round(investmentCost),
        paybackYears: paybackYears.toFixed(1),
        co2Savings: Math.round(co2Savings),
        efficiencyImprovement: Math.round((ledEfficiency / currentEfficiency - 1) * 100)
      };
    }

    return {
      typeData,
      weightedEfficiency: Math.round(weightedEfficiency),
      lpd: lpd.toFixed(1),
      lpdRating,
      lpdColor,
      annualConsumption: Math.round(annualConsumption),
      annualCost: Math.round(annualCost),
      ledConversion,
      breakdown,
      score: typeData.score
    };
  }, [inputs]);

  useEffect(() => {
    const result = calculate();
    setResults(result);
  }, [calculate]);

  const handleInputChange = (field, value) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  const handleCalculate = () => {
    const requiredFields = [
      { key: 'lightingType', label: 'Aydınlatma Tipi' }
    ];
    if (!validateCalculatorInputs(inputs, requiredFields, toast)) return;

    const result = calculate();
    if (result && onCalculate) {
      onCalculate({
        scoreValue: result.score,
        data: { ...inputs, ...result }
      });
    }
  };

  const handleReset = () => {
    setInputs({
      lightingType: '',
      ledPercentage: 0,
      fluorescentPercentage: 0,
      incandescentPercentage: 0,
      buildingArea: building?.area || 1000,
      totalWattage: '',
      operatingHours: 2500,
      energyCost: 2.5
    });
    setResults(null);
  };

  const tabs = [
    { id: 'type', label: 'Sistem Tipi', icon: '💡' },
    { id: 'lpd', label: 'LPD Hesaplama', icon: '📐' },
    { id: 'conversion', label: 'LED Dönüşüm', icon: '🔄' }
  ];

  const typeOptions = [
    { value: 'led', label: 'LED' },
    { value: 'fluorescent', label: 'Floresan' },
    { value: 'incandescent', label: 'Akkor/Halojen' },
    { value: 'mixed', label: 'Karma Sistem' }
  ];

  const styles = {
    typeCards: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px'
    },
    typeCard: (isSelected, color) => ({
      padding: '20px',
      borderRadius: '12px',
      backgroundColor: isSelected ? `${color}20` : 'rgba(30, 41, 59, 0.5)',
      border: `2px solid ${isSelected ? color : 'transparent'}`,
      cursor: 'pointer',
      textAlign: 'center',
      transition: 'all 0.2s ease'
    }),
    typeIcon: {
      fontSize: '32px',
      marginBottom: '8px'
    },
    typeName: (color) => ({
      color: color,
      fontWeight: '600',
      fontSize: '14px',
      marginBottom: '8px'
    }),
    typeDetail: {
      color: '#94a3b8',
      fontSize: '11px',
      marginBottom: '4px'
    },
    resultGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '16px',
      marginTop: '20px'
    },
    mixedSection: {
      marginTop: '20px',
      padding: '20px',
      backgroundColor: 'rgba(30, 41, 59, 0.5)',
      borderRadius: '12px'
    },
    sliderContainer: {
      marginBottom: '16px'
    },
    sliderLabel: {
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: '8px',
      fontSize: '12px',
      color: '#94a3b8'
    },
    slider: {
      width: '100%',
      height: '8px',
      borderRadius: '4px',
      appearance: 'none',
      backgroundColor: 'rgba(148, 163, 184, 0.2)',
      cursor: 'pointer'
    },
    conversionPanel: {
      backgroundColor: 'rgba(34, 197, 94, 0.1)',
      border: '1px solid rgba(34, 197, 94, 0.3)',
      borderRadius: '12px',
      padding: '20px',
      marginTop: '20px'
    },
    conversionTitle: {
      color: '#22c55e',
      fontSize: '16px',
      fontWeight: '600',
      marginBottom: '16px'
    },
    conversionGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '16px'
    },
    conversionItem: {
      textAlign: 'center',
      padding: '12px',
      backgroundColor: 'rgba(15, 23, 42, 0.5)',
      borderRadius: '8px'
    },
    conversionValue: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#22c55e'
    },
    conversionLabel: {
      fontSize: '11px',
      color: '#94a3b8',
      marginTop: '4px'
    },
    efficiencyBar: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '12px',
      backgroundColor: 'rgba(15, 23, 42, 0.5)',
      borderRadius: '8px',
      marginBottom: '8px'
    },
    barContainer: {
      flex: 1,
      height: '16px',
      backgroundColor: 'rgba(148, 163, 184, 0.1)',
      borderRadius: '4px',
      overflow: 'hidden'
    },
    bar: (percentage, color) => ({
      height: '100%',
      width: `${percentage}%`,
      backgroundColor: color,
      transition: 'width 0.3s ease'
    }),
    comparisonTable: {
      width: '100%',
      borderCollapse: 'collapse',
      marginTop: '16px'
    },
    th: {
      padding: '12px',
      textAlign: 'left',
      borderBottom: '1px solid rgba(148, 163, 184, 0.2)',
      color: '#94a3b8',
      fontSize: '12px'
    },
    td: {
      padding: '12px',
      borderBottom: '1px solid rgba(148, 163, 184, 0.1)',
      color: '#e2e8f0',
      fontSize: '13px'
    }
  };

  const typeIcons = {
    led: '💡',
    fluorescent: '🔦',
    incandescent: '🔥',
    mixed: '🎨'
  };

  // Referans verimlilik (LED max = 100%)
  const maxEfficiency = LIGHTING_TYPES.led.efficiency.max;

  return (
    <CalculatorWrapper
      title="Aydınlatma Sistemi Değerlendirme"
      subtitle="Enerji verimliliği ve LED dönüşüm analizi"
      tabs={tabs}
      onCalculate={handleCalculate}
      onReset={handleReset}
      headerColor="#eab308"
    >
      {({ activeTab }) => (
        <>
          {/* Sistem Tipi Sekmesi */}
          {activeTab === 'type' && (
            <>
              <CalculatorSection
                title="Aydınlatma Sistemi Tipi"
                description="Binanızdaki baskın aydınlatma tipini seçin"
              >
                <div style={styles.typeCards}>
                  {Object.entries(LIGHTING_TYPES).map(([key, type]) => (
                    <div
                      key={key}
                      style={styles.typeCard(inputs.lightingType === key, type.color)}
                      onClick={() => handleInputChange('lightingType', key)}
                    >
                      <div style={styles.typeIcon}>{typeIcons[key]}</div>
                      <div style={styles.typeName(type.color)}>{type.name}</div>
                      <div style={styles.typeDetail}>
                        Verimlilik: {type.efficiency.min}-{type.efficiency.max} lm/W
                      </div>
                      <div style={styles.typeDetail}>
                        Ömür: {type.lifespan.min.toLocaleString()}-{type.lifespan.max.toLocaleString()} saat
                      </div>
                    </div>
                  ))}
                </div>
              </CalculatorSection>

              {/* Karma Sistem Detayı */}
              {inputs.lightingType === 'mixed' && (
                <div style={styles.mixedSection}>
                  <h4 style={{ color: '#e2e8f0', marginBottom: '16px' }}>Karma Sistem Dağılımı</h4>

                  <div style={styles.sliderContainer}>
                    <div style={styles.sliderLabel}>
                      <span>💡 LED</span>
                      <span>{inputs.ledPercentage}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={inputs.ledPercentage}
                      onChange={(e) => handleInputChange('ledPercentage', parseInt(e.target.value))}
                      style={styles.slider}
                    />
                  </div>

                  <div style={styles.sliderContainer}>
                    <div style={styles.sliderLabel}>
                      <span>🔦 Floresan</span>
                      <span>{inputs.fluorescentPercentage}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={inputs.fluorescentPercentage}
                      onChange={(e) => handleInputChange('fluorescentPercentage', parseInt(e.target.value))}
                      style={styles.slider}
                    />
                  </div>

                  <div style={styles.sliderContainer}>
                    <div style={styles.sliderLabel}>
                      <span>🔥 Akkor/Halojen</span>
                      <span>{inputs.incandescentPercentage}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={inputs.incandescentPercentage}
                      onChange={(e) => handleInputChange('incandescentPercentage', parseInt(e.target.value))}
                      style={styles.slider}
                    />
                  </div>

                  {(inputs.ledPercentage + inputs.fluorescentPercentage + inputs.incandescentPercentage) !== 100 && (
                    <InfoBox type="warning">
                      Toplam: {inputs.ledPercentage + inputs.fluorescentPercentage + inputs.incandescentPercentage}%
                      (100% olmalı)
                    </InfoBox>
                  )}
                </div>
              )}

              {/* Sonuçlar */}
              {results && (
                <>
                  <div style={styles.resultGrid}>
                    <ResultCard
                      title="Sistem Tipi"
                      value={results.typeData.name}
                      color={results.typeData.color}
                      icon="💡"
                    />
                    <ResultCard
                      title="Verimlilik"
                      value={results.weightedEfficiency}
                      unit="lm/W"
                      color={results.weightedEfficiency >= 80 ? '#22c55e' : results.weightedEfficiency >= 50 ? '#ffc107' : '#ef4444'}
                      icon="⚡"
                    />
                    <ResultCard
                      title="Durum"
                      value={
                        results.typeData.status === 'optimal' ? 'Optimal' :
                        results.typeData.status === 'transition' ? 'Geçiş' :
                        results.typeData.status === 'obsolete' ? 'Eskimiş' :
                        'Değerlendirme'
                      }
                      color={results.typeData.color}
                      icon="📊"
                    />
                    <ResultCard
                      title="Skor"
                      value={results.score}
                      unit="/ 100"
                      color={results.score >= 75 ? '#22c55e' : results.score >= 50 ? '#ffc107' : '#ef4444'}
                      icon="⭐"
                    />
                  </div>

                  {/* Verimlilik Karşılaştırması */}
                  <CalculatorSection title="Verimlilik Karşılaştırması" style={{ marginTop: '20px' }}>
                    {Object.entries(LIGHTING_TYPES).map(([key, type]) => {
                      const avgEff = (type.efficiency.min + type.efficiency.max) / 2;
                      const percentage = (avgEff / maxEfficiency) * 100;
                      const isSelected = inputs.lightingType === key;

                      return (
                        <div key={key} style={styles.efficiencyBar}>
                          <div style={{ width: '100px', color: type.color, fontWeight: '500', fontSize: '13px' }}>
                            {type.name}
                            {isSelected && ' ✓'}
                          </div>
                          <div style={styles.barContainer}>
                            <div style={styles.bar(percentage, type.color)}></div>
                          </div>
                          <div style={{ width: '80px', textAlign: 'right', color: '#e2e8f0', fontSize: '13px' }}>
                            {type.efficiency.min}-{type.efficiency.max} lm/W
                          </div>
                        </div>
                      );
                    })}
                  </CalculatorSection>
                </>
              )}
            </>
          )}

          {/* LPD Hesaplama Sekmesi */}
          {activeTab === 'lpd' && (
            <>
              <InfoBox type="info" title="LPD (Lighting Power Density)">
                LPD = Toplam Aydınlatma Gücü (W) / Kullanım Alanı (m²)
                <br />
                <small>Ofisler için önerilen: 8-12 W/m²</small>
              </InfoBox>

              <CalculatorSection columns={2} style={{ marginTop: '20px' }}>
                <CalculatorInput
                  label="Bina Kullanım Alanı"
                  value={inputs.buildingArea}
                  onChange={(v) => handleInputChange('buildingArea', v)}
                  unit="m²"
                />
                <CalculatorInput
                  label="Toplam Aydınlatma Gücü"
                  value={inputs.totalWattage}
                  onChange={(v) => handleInputChange('totalWattage', v)}
                  unit="W"
                  placeholder="Ör: 5000"
                />
              </CalculatorSection>

              <CalculatorSection columns={2}>
                <CalculatorInput
                  label="Yıllık Çalışma Saati"
                  value={inputs.operatingHours}
                  onChange={(v) => handleInputChange('operatingHours', v)}
                  unit="saat"
                  helpText="Ofis: ~2500, Mağaza: ~4000"
                />
                <CalculatorInput
                  label="Elektrik Birim Fiyatı"
                  value={inputs.energyCost}
                  onChange={(v) => handleInputChange('energyCost', v)}
                  unit="TL/kWh"
                />
              </CalculatorSection>

              {results && inputs.totalWattage && (
                <div style={styles.resultGrid}>
                  <ResultCard
                    title="LPD"
                    value={results.lpd}
                    unit="W/m²"
                    color={results.lpdColor}
                    icon="📊"
                  />
                  <ResultCard
                    title="LPD Değerlendirme"
                    value={results.lpdRating}
                    color={results.lpdColor}
                    icon="⭐"
                  />
                  <ResultCard
                    title="Yıllık Tüketim"
                    value={results.annualConsumption.toLocaleString('tr-TR')}
                    unit="kWh"
                    color="#3b82f6"
                    icon="⚡"
                  />
                  <ResultCard
                    title="Yıllık Maliyet"
                    value={`₺${results.annualCost.toLocaleString('tr-TR')}`}
                    color="#f97316"
                    icon="💰"
                  />
                </div>
              )}

              {/* LPD Referans Tablosu */}
              <CalculatorSection title="LPD Referans Değerleri" style={{ marginTop: '20px' }}>
                <table style={styles.comparisonTable}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Kullanım Tipi</th>
                      <th style={styles.th}>Önerilen LPD</th>
                      <th style={styles.th}>Notlar</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td style={styles.td}>Ofis (Genel)</td><td style={styles.td}>8-12 W/m²</td><td style={styles.td}>LED ile 6-8 W/m² mümkün</td></tr>
                    <tr><td style={styles.td}>Mağaza</td><td style={styles.td}>12-20 W/m²</td><td style={styles.td}>Ürün aydınlatması dahil</td></tr>
                    <tr><td style={styles.td}>Depo</td><td style={styles.td}>4-8 W/m²</td><td style={styles.td}>Sensörlü sistemler</td></tr>
                    <tr><td style={styles.td}>Hastane</td><td style={styles.td}>10-15 W/m²</td><td style={styles.td}>7/24 çalışma</td></tr>
                    <tr><td style={styles.td}>Konut</td><td style={styles.td}>5-10 W/m²</td><td style={styles.td}>Değişken kullanım</td></tr>
                  </tbody>
                </table>
              </CalculatorSection>
            </>
          )}

          {/* LED Dönüşüm Sekmesi */}
          {activeTab === 'conversion' && (
            <>
              <CalculatorSection
                title="LED Dönüşüm Analizi"
                description="Mevcut sistemi girin, LED'e geçiş tasarrufunu hesaplayın"
              >
                <CalculatorSelect
                  label="Mevcut Aydınlatma Tipi"
                  value={inputs.lightingType}
                  onChange={(v) => handleInputChange('lightingType', v)}
                  options={typeOptions.filter(t => t.value !== 'led')}
                />
              </CalculatorSection>

              <CalculatorSection columns={2}>
                <CalculatorInput
                  label="Mevcut Toplam Güç"
                  value={inputs.totalWattage}
                  onChange={(v) => handleInputChange('totalWattage', v)}
                  unit="W"
                  placeholder="Ör: 10000"
                />
                <CalculatorInput
                  label="Yıllık Çalışma Saati"
                  value={inputs.operatingHours}
                  onChange={(v) => handleInputChange('operatingHours', v)}
                  unit="saat"
                />
              </CalculatorSection>

              <CalculatorInput
                label="Elektrik Birim Fiyatı"
                value={inputs.energyCost}
                onChange={(v) => handleInputChange('energyCost', v)}
                unit="TL/kWh"
              />

              {results?.ledConversion ? (
                <div style={styles.conversionPanel}>
                  <div style={styles.conversionTitle}>
                    🔄 LED Dönüşüm Sonuçları
                  </div>
                  <div style={styles.conversionGrid}>
                    <div style={styles.conversionItem}>
                      <div style={styles.conversionValue}>
                        {results.ledConversion.wattageSavings.toLocaleString('tr-TR')} W
                      </div>
                      <div style={styles.conversionLabel}>Güç Tasarrufu</div>
                    </div>
                    <div style={styles.conversionItem}>
                      <div style={styles.conversionValue}>
                        {results.ledConversion.energySavings.toLocaleString('tr-TR')} kWh
                      </div>
                      <div style={styles.conversionLabel}>Yıllık Enerji Tasarrufu</div>
                    </div>
                    <div style={styles.conversionItem}>
                      <div style={styles.conversionValue}>
                        ₺{results.ledConversion.costSavings.toLocaleString('tr-TR')}
                      </div>
                      <div style={styles.conversionLabel}>Yıllık Maliyet Tasarrufu</div>
                    </div>
                    <div style={styles.conversionItem}>
                      <div style={styles.conversionValue}>
                        {results.ledConversion.co2Savings.toLocaleString('tr-TR')} kg
                      </div>
                      <div style={styles.conversionLabel}>Yıllık CO₂ Azaltımı</div>
                    </div>
                    <div style={styles.conversionItem}>
                      <div style={{
                        ...styles.conversionValue,
                        color: parseFloat(results.ledConversion.paybackYears) < 3 ? '#22c55e' : '#ffc107'
                      }}>
                        {results.ledConversion.paybackYears} yıl
                      </div>
                      <div style={styles.conversionLabel}>Geri Ödeme Süresi</div>
                    </div>
                    <div style={styles.conversionItem}>
                      <div style={styles.conversionValue}>
                        ₺{results.ledConversion.investmentCost.toLocaleString('tr-TR')}
                      </div>
                      <div style={styles.conversionLabel}>Tahmini Yatırım</div>
                    </div>
                  </div>

                  <InfoBox type="success" title="Verimlilik Artışı" style={{ marginTop: '16px' }}>
                    LED'e geçişle <strong>%{results.ledConversion.efficiencyImprovement}</strong> verimlilik artışı sağlanacak.
                    <br />
                    Mevcut: {results.ledConversion.currentWattage}W → LED: {results.ledConversion.ledWattage}W
                  </InfoBox>
                </div>
              ) : inputs.lightingType === 'led' ? (
                <InfoBox type="success" title="Zaten LED Sistemi">
                  Mevcut sisteminiz LED. Optimal verimlilik seviyesindesiniz!
                </InfoBox>
              ) : inputs.totalWattage ? (
                <InfoBox type="info">
                  Hesaplama için aydınlatma tipini seçin.
                </InfoBox>
              ) : (
                <InfoBox type="info">
                  LED dönüşüm analizini görmek için mevcut sistem bilgilerini girin.
                </InfoBox>
              )}
            </>
          )}
        </>
      )}
    </CalculatorWrapper>
  );
};

export default LightingSystemCalculator;
