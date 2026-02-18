/**
 * RenewableRatioCalculator (ENV-R06)
 * Yenilenebilir Enerji Oranı Hesaplayıcı
 *
 * Toplam enerji tüketimi içindeki yenilenebilir enerji oranını hesaplar
 * nZEB (Nearly Zero Energy Building) uyumluluk kontrolü yapar
 */

import React, { useState, useMemo } from 'react';
import CalculatorWrapper, {
  CalculatorSection,
  CalculatorInput,
  ResultCard,
  InfoBox,
  validateCalculatorInputs
} from './CalculatorWrapper';
import { useToast } from '../../hooks/useToast';
import GaugeChart from './shared/GaugeChart';

// Oran kategorileri ve puanlama
const RATIO_CATEGORIES = [
  { min: 0, max: 10, label: 'Düşük', score: 1, color: '#DC3545', description: 'Minimum yenilenebilir enerji kullanımı - iyileştirme gerekli' },
  { min: 10, max: 25, label: 'Orta', score: 2, color: '#FF9800', description: 'Başlangıç seviyesi - gelişme potansiyeli mevcut' },
  { min: 25, max: 50, label: 'İyi', score: 3, color: '#FFC107', description: 'Önemli yenilenebilir katkı - iyi performans' },
  { min: 50, max: 75, label: 'Çok İyi', score: 4, color: '#8BC34A', description: 'Yüksek yenilenebilir oranı - nZEB seviyesine yakın' },
  { min: 75, max: 100, label: 'Mükemmel', score: 5, color: '#28A745', description: 'Neredeyse sıfır enerji veya net pozitif bina' }
];

// nZEB eşikleri
const NZEB_THRESHOLDS = {
  approaching: 25,
  meets: 50,
  excellent: 75
};

// Bina tipi benchmarkları
const BUILDING_BENCHMARKS = {
  residential: { typical: '0-5%', target2030: '30%+', label: 'Konut' },
  office: { typical: '20-50%', target2030: '50%+', label: 'Ofis' },
  retail: { typical: '0-10%', target2030: '25%+', label: 'AVM/Mağaza' },
  hotel: { typical: '10-30%', target2030: '40%+', label: 'Otel' },
  public: { typical: '5-20%', target2030: '50%+', label: 'Kamu Binası' },
  industrial: { typical: '5-15%', target2030: '35%+', label: 'Endüstriyel' }
};

const RenewableRatioCalculator = ({ building, initialData, onCalculate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('input');
  const [formData, setFormData] = useState(initialData || {
    totalConsumption: building?.energyData?.totalConsumption || '',
    pvGeneration: '',
    solarThermal: '',
    heatPumpContribution: '',
    greenElectricity: '',
    buildingType: building?.type || 'office'
  });

  // Hesaplamalar
  const calculations = useMemo(() => {
    const totalConsumption = parseFloat(formData.totalConsumption) || 0;
    const pvGeneration = parseFloat(formData.pvGeneration) || 0;
    const solarThermal = parseFloat(formData.solarThermal) || 0;
    const heatPumpContribution = parseFloat(formData.heatPumpContribution) || 0;
    const greenElectricity = parseFloat(formData.greenElectricity) || 0;

    if (totalConsumption === 0) {
      return null;
    }

    // Toplam yenilenebilir
    const totalRenewable = pvGeneration + solarThermal + heatPumpContribution + greenElectricity;
    const nonRenewable = Math.max(0, totalConsumption - totalRenewable);

    // Oran hesaplama
    const ratio = (totalRenewable / totalConsumption) * 100;
    const cappedRatio = Math.min(ratio, 100);

    // Kategori belirleme
    let category = RATIO_CATEGORIES[0];
    for (const cat of RATIO_CATEGORIES) {
      if (ratio >= cat.min && ratio < cat.max) {
        category = cat;
        break;
      }
      if (ratio >= 75) {
        category = RATIO_CATEGORIES[4];
      }
    }

    // Bileşen yüzdeleri
    const pvPercent = (pvGeneration / totalConsumption) * 100;
    const solarPercent = (solarThermal / totalConsumption) * 100;
    const hpPercent = (heatPumpContribution / totalConsumption) * 100;
    const greenPercent = (greenElectricity / totalConsumption) * 100;

    // nZEB durumu
    let nzebStatus = 'not-met';
    let nzebLabel = 'nZEB Kriterlerini Karşılamıyor';
    let nzebColor = '#DC3545';
    let nzebDistance = '';

    if (ratio < NZEB_THRESHOLDS.approaching) {
      nzebStatus = 'not-met';
      nzebLabel = '❌ nZEB kriterlerini karşılamıyor';
      nzebColor = '#DC3545';
      nzebDistance = 'nZEB standardına ulaşmak için önemli iyileştirmeler gerekli (tipik olarak >%50 yenilenebilir)';
    } else if (ratio < NZEB_THRESHOLDS.meets) {
      nzebStatus = 'approaching';
      nzebLabel = '⚠️ nZEB\'e Yaklaşıyor';
      nzebColor = '#FF9800';
      nzebDistance = `Minimum nZEB eşiğine ${(50 - ratio).toFixed(1)}% uzaklıktasınız. Ek yenilenebilir kapasite önerilir.`;
    } else if (ratio < NZEB_THRESHOLDS.excellent) {
      nzebStatus = 'meets';
      nzebLabel = '✓ nZEB Kriterlerini Karşılıyor';
      nzebColor = '#8BC34A';
      nzebDistance = 'Binanız önemli yenilenebilir enerji katkısı ile nZEB gereksinimlerini karşılıyor.';
    } else {
      nzebStatus = 'excellent';
      nzebLabel = ratio >= 100 ? '★ Net Sıfır / Net Pozitif Bina' : '★ nZEB / ZEB Seviyesi';
      nzebColor = '#28A745';
      nzebDistance = ratio >= 100 ? 'Net-sıfır veya net-pozitif enerji binası!' : 'Neredeyse sıfır enerji binası statüsü.';
    }

    // Öneriler
    const recommendations = getRecommendations(ratio, pvGeneration, solarThermal, heatPumpContribution);

    return {
      totalConsumption,
      totalRenewable,
      nonRenewable,
      ratio,
      cappedRatio,
      category,
      components: {
        pv: { value: pvGeneration, percent: pvPercent },
        solar: { value: solarThermal, percent: solarPercent },
        heatPump: { value: heatPumpContribution, percent: hpPercent },
        green: { value: greenElectricity, percent: greenPercent }
      },
      nzeb: {
        status: nzebStatus,
        label: nzebLabel,
        color: nzebColor,
        distance: nzebDistance
      },
      recommendations
    };
  }, [formData]);

  const handleCalculate = () => {
    if (!validateCalculatorInputs(formData, [
      { key: 'totalConsumption', label: 'Toplam Enerji Tüketimi (kWh/yıl)' }
    ], toast)) return;

    if (!calculations) return;

    const result = {
      scoreValue: calculations.category.score,
      score: calculations.category.label,
      data: {
        ...formData,
        ratio: calculations.ratio,
        totalRenewable: calculations.totalRenewable,
        category: calculations.category.label,
        nzebStatus: calculations.nzeb.status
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
      title="Yenilenebilir Enerji Oranı Hesaplayıcı"
      subtitle="ENV-R06 - nZEB Uyumluluk Kontrolü"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      tabs={['input', 'results', 'reference']}
      tabLabels={['Veri Girişi', 'Sonuçlar', 'Referans']}
    >
      {activeTab === 'input' && (
        <div>
          <CalculatorSection title="Bina Enerji Verileri">
            <CalculatorInput
              label="Toplam Enerji Tüketimi (kWh/yıl)"
              type="number"
              value={formData.totalConsumption}
              onChange={(e) => handleInputChange('totalConsumption', e.target.value)}
              placeholder="örn: 500000"
              helperText="Binanın yıllık toplam enerji tüketimi"
            />
          </CalculatorSection>

          <CalculatorSection title="Yenilenebilir Enerji Kaynakları">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <CalculatorInput
                label="PV Üretimi (kWh/yıl)"
                type="number"
                value={formData.pvGeneration}
                onChange={(e) => handleInputChange('pvGeneration', e.target.value)}
                placeholder="örn: 80000"
                helperText="Güneş panellerinden üretilen elektrik"
              />
              <CalculatorInput
                label="Güneş Termal (kWh/yıl)"
                type="number"
                value={formData.solarThermal}
                onChange={(e) => handleInputChange('solarThermal', e.target.value)}
                placeholder="örn: 25000"
                helperText="Güneş kolektörlerinden sıcak su enerjisi"
              />
              <CalculatorInput
                label="Isı Pompası Katkısı (kWh/yıl)"
                type="number"
                value={formData.heatPumpContribution}
                onChange={(e) => handleInputChange('heatPumpContribution', e.target.value)}
                placeholder="örn: 60000"
                helperText="Çevreden alınan 'bedava' enerji"
              />
              <CalculatorInput
                label="Yeşil Elektrik Satın Alma (kWh/yıl)"
                type="number"
                value={formData.greenElectricity}
                onChange={(e) => handleInputChange('greenElectricity', e.target.value)}
                placeholder="örn: 50000"
                helperText="Sertifikalı yenilenebilir elektrik (I-REC, GO)"
              />
            </div>
          </CalculatorSection>

          <button
            onClick={handleCalculate}
            disabled={!formData.totalConsumption}
            style={{
              width: '100%',
              padding: '16px',
              background: formData.totalConsumption ? 'linear-gradient(135deg, #28A745, #20c997)' : '#64748b',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: formData.totalConsumption ? 'pointer' : 'not-allowed',
              marginTop: '16px'
            }}
          >
            Yenilenebilir Enerji Oranını Hesapla
          </button>
        </div>
      )}

      {activeTab === 'results' && calculations && (
        <div>
          {/* Ana Gauge */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <GaugeChart
              value={calculations.cappedRatio}
              maxValue={100}
              label="Yenilenebilir Oranı"
              unit="%"
              color={calculations.category.color}
            />
            <div style={{
              display: 'inline-block',
              padding: '12px 24px',
              borderRadius: '25px',
              backgroundColor: calculations.category.color,
              color: 'white',
              fontWeight: 'bold',
              fontSize: '16px',
              marginTop: '16px'
            }}>
              {calculations.category.label} (Puan: {calculations.category.score})
            </div>
            <p style={{ color: '#94a3b8', marginTop: '12px' }}>
              {calculations.category.description}
            </p>
          </div>

          {/* Enerji Özeti */}
          <CalculatorSection title="Enerji Dağılımı">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
              <ResultCard
                label="Toplam Tüketim"
                value={calculations.totalConsumption.toLocaleString('tr-TR')}
                unit="kWh/yıl"
              />
              <ResultCard
                label="Toplam Yenilenebilir"
                value={calculations.totalRenewable.toLocaleString('tr-TR')}
                unit="kWh/yıl"
                highlight={true}
              />
              <ResultCard
                label="Yenilenebilir Dışı"
                value={calculations.nonRenewable.toLocaleString('tr-TR')}
                unit="kWh/yıl"
              />
            </div>
          </CalculatorSection>

          {/* Kaynak Katkıları */}
          <CalculatorSection title="Yenilenebilir Kaynakların Katkısı">
            <ComponentBar label="PV Üretimi" percent={calculations.components.pv.percent} color="#FFC107" />
            <ComponentBar label="Güneş Termal" percent={calculations.components.solar.percent} color="#FF9800" />
            <ComponentBar label="Isı Pompası" percent={calculations.components.heatPump.percent} color="#00BCD4" />
            <ComponentBar label="Yeşil Elektrik" percent={calculations.components.green.percent} color="#28A745" />
          </CalculatorSection>

          {/* nZEB Durumu */}
          <CalculatorSection title="nZEB (Neredeyse Sıfır Enerji Binası) Durumu">
            <div style={{
              textAlign: 'center',
              padding: '24px',
              background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.6), rgba(30, 41, 59, 0.6))',
              borderRadius: '12px',
              border: `2px solid ${calculations.nzeb.color}`
            }}>
              <div style={{
                fontSize: '20px',
                fontWeight: 'bold',
                color: calculations.nzeb.color,
                marginBottom: '12px'
              }}>
                {calculations.nzeb.label}
              </div>
              <p style={{ color: '#94a3b8' }}>
                {calculations.nzeb.distance}
              </p>
            </div>
            <InfoBox style={{ marginTop: '16px' }}>
              <strong>nZEB Gereksinimleri:</strong> EU EPBD direktifine göre, nZEB binaları çok yüksek enerji
              performansına ve önemli bir yenilenebilir enerji payına sahip olmalıdır (tipik olarak %50-75+).
              2021'den itibaren tüm yeni binalar nZEB olmalıdır.
            </InfoBox>
          </CalculatorSection>

          {/* Öneriler */}
          <CalculatorSection title="İyileştirme Önerileri">
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {calculations.recommendations.map((rec, index) => (
                <li key={index} style={{
                  padding: '12px 16px',
                  marginBottom: '8px',
                  background: 'rgba(40, 167, 69, 0.1)',
                  borderRadius: '8px',
                  borderLeft: '4px solid #28A745',
                  color: '#e2e8f0'
                }}>
                  ✓ {rec}
                </li>
              ))}
            </ul>
          </CalculatorSection>
        </div>
      )}

      {activeTab === 'reference' && (
        <div>
          <CalculatorSection title="Performans Kategorileri">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #334155' }}>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Aralık</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Kategori</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Puan</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Açıklama</th>
                </tr>
              </thead>
              <tbody>
                {RATIO_CATEGORIES.map((cat, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '12px', color: '#e2e8f0' }}>
                      {cat.min}-{cat.max === 100 ? '100+' : cat.max}%
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        borderRadius: '12px',
                        backgroundColor: cat.color,
                        color: 'white',
                        fontSize: '12px',
                        fontWeight: 'bold'
                      }}>
                        {cat.label}
                      </span>
                    </td>
                    <td style={{ padding: '12px', color: '#e2e8f0' }}>{cat.score}</td>
                    <td style={{ padding: '12px', color: '#94a3b8' }}>{cat.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CalculatorSection>

          <CalculatorSection title="Bina Tipi Benchmarkları">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #334155' }}>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Bina Tipi</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Tipik Aralık</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>2030 Hedefi</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(BUILDING_BENCHMARKS).map(([key, benchmark]) => (
                  <tr key={key} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '12px', color: '#e2e8f0' }}>{benchmark.label}</td>
                    <td style={{ padding: '12px', color: '#94a3b8' }}>{benchmark.typical}</td>
                    <td style={{ padding: '12px', color: '#28A745', fontWeight: 'bold' }}>{benchmark.target2030}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CalculatorSection>

          <CalculatorSection title="Hesaplama Yöntemi">
            <div style={{
              background: 'rgba(15, 23, 42, 0.5)',
              padding: '20px',
              borderRadius: '8px',
              marginBottom: '16px'
            }}>
              <strong style={{ color: '#28A745' }}>
                Yenilenebilir Enerji Oranı (%) = (Toplam Yenilenebilir Enerji / Toplam Enerji Tüketimi) × 100
              </strong>
            </div>
            <h4 style={{ color: '#e2e8f0', marginBottom: '12px' }}>Yenilenebilir Enerji Bileşenleri:</h4>
            <ul style={{ color: '#94a3b8', lineHeight: '1.8' }}>
              <li><strong>PV Üretimi:</strong> Fotovoltaik panellerden üretilen toplam elektrik</li>
              <li><strong>Güneş Termal:</strong> Güneş kolektörlerinden üretilen sıcak su enerjisi</li>
              <li><strong>Isı Pompası Katkısı:</strong> Çevreden alınan "bedava" enerji (ortam ısısı)</li>
              <li><strong>Yeşil Elektrik:</strong> Sertifikalı yenilenebilir elektrik satın alımı (I-REC, GO)</li>
              <li><strong>Diğer:</strong> Biyokütle, biyogaz, mikro-rüzgar (varsa)</li>
            </ul>
          </CalculatorSection>

          <CalculatorSection title="İlgili Standartlar">
            <div style={{ color: '#94a3b8', lineHeight: '1.8' }}>
              <p><strong style={{ color: '#e2e8f0' }}>EU EPBD</strong> - Bina Enerji Performansı Direktifi</p>
              <p><strong style={{ color: '#e2e8f0' }}>EN 15603</strong> - Binaların Enerji Performansı - Enerji Kullanımı</p>
              <p><strong style={{ color: '#e2e8f0' }}>LEED v4.1</strong> - Yenilenebilir Enerji Kredileri</p>
              <p><strong style={{ color: '#e2e8f0' }}>BREEAM</strong> - Ene 04 Düşük Karbon Tasarımı</p>
              <p><strong style={{ color: '#e2e8f0' }}>ISO 52000</strong> - Bina Enerji Performansı Serisi</p>
              <p style={{ marginTop: '15px' }}><strong style={{ color: '#e2e8f0' }}>Türkiye:</strong> BEP-TR Yönetmeliği - Bina Enerji Performansı</p>
            </div>
          </CalculatorSection>
        </div>
      )}
    </CalculatorWrapper>
  );
};

// Yardımcı komponent - Bileşen Çubuğu
const ComponentBar = ({ label, percent, color }) => (
  <div style={{ marginBottom: '16px' }}>
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: '4px',
      color: '#e2e8f0',
      fontWeight: '600'
    }}>
      <span>{label}</span>
      <span>{percent.toFixed(1)}%</span>
    </div>
    <div style={{
      background: '#1e293b',
      height: '24px',
      borderRadius: '12px',
      overflow: 'hidden'
    }}>
      <div style={{
        width: `${Math.min(percent, 100)}%`,
        height: '100%',
        background: `linear-gradient(90deg, ${color}, ${color}aa)`,
        transition: 'width 0.5s ease',
        borderRadius: '12px'
      }} />
    </div>
  </div>
);

// Öneriler fonksiyonu
function getRecommendations(ratio, pv, solar, hp) {
  const recs = [];

  if (ratio < 10) {
    recs.push('Öncelikli Aksiyon: Çatı güneş paneli kurulumu için PV fizibilite çalışması yapın');
    recs.push('Sıcak su üretimi için güneş termal sistem değerlendirin');
    recs.push('Fosil yakıtlı ısıtmadan ısı pompasına geçiş analizi yapın');
    recs.push('Hızlı kazanım olarak yeşil elektrik satın alma sözleşmesi düşünün');
    recs.push('Enerji tüketimini azaltmak için bina kabuğunu iyileştirin');
  } else if (ratio < 25) {
    recs.push('Mevcut PV kapasitesini çatı kapsamını maksimize edecek şekilde genişletin');
    recs.push('Isıtma/soğutma için ısı pompası sistemleri ekleyin veya genişletin');
    recs.push('Toplam tüketimi azaltmak için enerji verimliliği önlemleri uygulayın');
    recs.push('Öz tüketimi artırmak için batarya depolama değerlendirin');
    recs.push('Hedef: 3-5 yıl içinde %50 yenilenebilir oranına ulaşın');
  } else if (ratio < 50) {
    recs.push('Tam çatı potansiyeline kadar PV kapasitesini maksimize edin');
    recs.push('Yenilenebilir kullanımını optimize etmek için batarya depolama sistemi ekleyin');
    recs.push('Kalan fosil yakıtlı sistemleri ısı pompalarına dönüştürün');
    recs.push('Cephe için Bina Entegre PV (BIPV) düşünün');
    recs.push('Hedef: nZEB/ZEB statüsü için %75+ ulaşın');
  } else if (ratio < 75) {
    recs.push('Kalan fosil yakıt kullanımını ortadan kaldırın');
    recs.push('%100 yeşil elektrik sözleşmesi imzalayın');
    recs.push('Enerji depolama ve akıllı enerji yönetimini optimize edin');
    recs.push('Talep yanıt programlarını değerlendirin');
    recs.push('Hedef: Net-sıfır enerjiye (%100+) ulaşın');
  } else {
    recs.push('Düzenli izleme ile mükemmel performansı sürdürün');
    recs.push('Endüstri benchmark\'ı olarak en iyi uygulamaları paylaşın');
    recs.push('Net-pozitif enerji hedefini (%100+) değerlendirin');
    recs.push('İleri teknolojileri keşfedin (V2G, hidrojen depolama)');
    recs.push('En yüksek yeşil bina sertifikalarını hedefleyin (LEED Platinum, BREEAM Outstanding)');
  }

  return recs;
}

export default RenewableRatioCalculator;
