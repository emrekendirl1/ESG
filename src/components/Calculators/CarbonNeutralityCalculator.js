/**
 * CarbonNeutralityCalculator (ENV-C04)
 * Karbon Nötrlük Hedefi Hesaplayıcı
 *
 * Net-sıfır karbon emisyonu taahhüdü ve hedef yılı takibi
 * Hedef: Yok, 2030, 2040, 2050, Ulaşıldı
 */

import React, { useState, useMemo } from 'react';
import CalculatorWrapper, {
  CalculatorSection,
  CalculatorSelect,
  CalculatorInput,
  ResultCard,
  InfoBox,
  validateCalculatorInputs
} from './CalculatorWrapper';
import { useToast } from '../../hooks/useToast';
import GaugeChart from './shared/GaugeChart';

// Hedef seçenekleri ve puanlama
const TARGET_OPTIONS = [
  { value: 'none', label: 'Hedef Belirlenmedi', score: 1, color: '#94a3b8', description: 'Karbon nötrlük hedefi henüz belirlenmemiş' },
  { value: '2050', label: '2050 - Net-sıfır hedefi', score: 2, color: '#764ba2', description: 'Paris Anlaşması minimum hedefi' },
  { value: '2040', label: '2040 - Net-sıfır hedefi', score: 3, color: '#3b82f6', description: 'İleri düzey hedef' },
  { value: '2030', label: '2030 - Net-sıfır hedefi', score: 4, color: '#f59e0b', description: 'Agresif ve lider hedef' },
  { value: 'achieved', label: 'Ulaşıldı - Net-sıfır sağlandı', score: 5, color: '#10b981', description: 'Karbon nötrlük başarıyla sağlandı' }
];

// Geçerli hedef geçişleri
const VALID_TRANSITIONS = {
  'none': ['2030', '2040', '2050'],
  '2050': ['2040', '2030', 'achieved'],
  '2040': ['2030', 'achieved'],
  '2030': ['achieved'],
  'achieved': []
};

// Yıllara göre kalan süre hesaplama
const getYearsRemaining = (targetYear) => {
  const currentYear = new Date().getFullYear();
  const targetYearNum = parseInt(targetYear);
  if (isNaN(targetYearNum)) return null;
  return Math.max(0, targetYearNum - currentYear);
};

const CarbonNeutralityCalculator = ({ building, initialData, onCalculate }) => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('input');
  const [formData, setFormData] = useState(initialData || {
    currentTarget: building?.carbonNeutralityTarget || 'none',
    baselineYear: '',
    baselineEmissions: '',
    currentEmissions: '',
    offsetCredits: '',
    renewableShare: '',
    commitmentDetails: ''
  });

  // Hesaplamalar
  const calculations = useMemo(() => {
    const targetOption = TARGET_OPTIONS.find(opt => opt.value === formData.currentTarget) || TARGET_OPTIONS[0];
    const baselineEmissions = parseFloat(formData.baselineEmissions) || 0;
    const currentEmissions = parseFloat(formData.currentEmissions) || 0;
    const offsetCredits = parseFloat(formData.offsetCredits) || 0;
    const renewableShare = parseFloat(formData.renewableShare) || 0;

    // Emisyon azaltma yüzdesi
    const emissionReduction = baselineEmissions > 0
      ? ((baselineEmissions - currentEmissions) / baselineEmissions) * 100
      : 0;

    // Net emisyon (offset sonrası)
    const netEmissions = Math.max(0, currentEmissions - offsetCredits);

    // Karbon nötrlük mesafesi
    const neutralityDistance = netEmissions;

    // Yıllık ortalama azaltma gereksinimi
    let yearsRemaining = null;
    let requiredAnnualReduction = 0;
    if (formData.currentTarget !== 'none' && formData.currentTarget !== 'achieved') {
      yearsRemaining = getYearsRemaining(formData.currentTarget);
      if (yearsRemaining > 0 && netEmissions > 0) {
        requiredAnnualReduction = netEmissions / yearsRemaining;
      }
    }

    // İlerleme yüzdesi (hedef: net-sıfır)
    const progress = baselineEmissions > 0
      ? Math.min(100, ((baselineEmissions - netEmissions) / baselineEmissions) * 100)
      : (formData.currentTarget === 'achieved' ? 100 : 0);

    // Hedef durumu
    let statusLabel = '';
    let statusColor = '#94a3b8';
    if (formData.currentTarget === 'achieved') {
      statusLabel = '✓ Net-Sıfır Başarıldı';
      statusColor = '#10b981';
    } else if (formData.currentTarget === 'none') {
      statusLabel = '⚠ Hedef Belirlenmedi';
      statusColor = '#94a3b8';
    } else {
      statusLabel = `🎯 Hedef: ${formData.currentTarget}`;
      statusColor = targetOption.color;
    }

    // Öneriler
    const recommendations = getRecommendations(formData.currentTarget, emissionReduction, renewableShare, netEmissions);

    return {
      targetOption,
      emissionReduction,
      netEmissions,
      neutralityDistance,
      yearsRemaining,
      requiredAnnualReduction,
      progress,
      statusLabel,
      statusColor,
      recommendations
    };
  }, [formData]);

  const handleCalculate = () => {
    if (!validateCalculatorInputs(formData, [
      { key: 'currentTarget', label: 'Karbon Nötrlük Hedefi' }
    ], toast)) return;

    if (!calculations) return;

    const result = {
      scoreValue: calculations.targetOption.score,
      score: calculations.targetOption.label,
      data: {
        ...formData,
        progress: calculations.progress,
        netEmissions: calculations.netEmissions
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
      title="Karbon Nötrlük Hedefi"
      subtitle="ENV-C04 - Net-Sıfır Taahhüdü Takibi"
      activeTab={activeTab}
      onTabChange={setActiveTab}
      tabs={['input', 'results', 'reference']}
      tabLabels={['Hedef Belirleme', 'Sonuçlar', 'Referans']}
    >
      {activeTab === 'input' && (
        <div>
          <InfoBox>
            <strong>ENV-C04:</strong> Bu alan, binalar veya kuruluşlar için net-sıfır karbon emisyonu
            taahhüdünü ve hedef yılını takip eder. Paris Anlaşması kapsamında 2050 hedefi minimum beklentidir.
          </InfoBox>

          <CalculatorSection title="Karbon Nötrlük Hedefi">
            <CalculatorSelect
              label="Mevcut Hedef *"
              value={formData.currentTarget}
              onChange={(e) => handleInputChange('currentTarget', e.target.value)}
              options={TARGET_OPTIONS.map(opt => ({
                value: opt.value,
                label: opt.label
              }))}
            />

            {formData.currentTarget && formData.currentTarget !== 'none' && (
              <div style={{
                marginTop: '16px',
                padding: '16px',
                borderRadius: '8px',
                backgroundColor: `${calculations.targetOption.color}20`,
                borderLeft: `4px solid ${calculations.targetOption.color}`
              }}>
                <div style={{ color: calculations.targetOption.color, fontWeight: 'bold', marginBottom: '4px' }}>
                  {calculations.targetOption.label}
                </div>
                <div style={{ color: '#94a3b8', fontSize: '14px' }}>
                  {calculations.targetOption.description}
                </div>
                {calculations.yearsRemaining !== null && (
                  <div style={{ color: '#e2e8f0', marginTop: '8px', fontWeight: 'bold' }}>
                    Kalan Süre: {calculations.yearsRemaining} yıl
                  </div>
                )}
              </div>
            )}
          </CalculatorSection>

          <CalculatorSection title="Emisyon Verileri (Opsiyonel)">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <CalculatorInput
                label="Referans Yılı Emisyonu (tCO₂e/yıl)"
                type="number"
                value={formData.baselineEmissions}
                onChange={(e) => handleInputChange('baselineEmissions', e.target.value)}
                placeholder="örn: 500"
                helperText="Hedef belirleme yılındaki toplam emisyon"
              />
              <CalculatorInput
                label="Mevcut Emisyon (tCO₂e/yıl)"
                type="number"
                value={formData.currentEmissions}
                onChange={(e) => handleInputChange('currentEmissions', e.target.value)}
                placeholder="örn: 350"
                helperText="Güncel toplam emisyon"
              />
              <CalculatorInput
                label="Karbon Offset (tCO₂e/yıl)"
                type="number"
                value={formData.offsetCredits}
                onChange={(e) => handleInputChange('offsetCredits', e.target.value)}
                placeholder="örn: 50"
                helperText="Satın alınan karbon kredileri"
              />
              <CalculatorInput
                label="Yenilenebilir Enerji Payı (%)"
                type="number"
                value={formData.renewableShare}
                onChange={(e) => handleInputChange('renewableShare', e.target.value)}
                placeholder="örn: 45"
                helperText="Toplam enerji içindeki yenilenebilir oranı"
              />
            </div>
          </CalculatorSection>

          <CalculatorSection title="Taahhüt Detayları">
            <textarea
              value={formData.commitmentDetails}
              onChange={(e) => handleInputChange('commitmentDetails', e.target.value)}
              placeholder="Karbon nötrlük stratejisi, Science Based Targets üyeliği, sertifikalar vb."
              style={{
                width: '100%',
                minHeight: '100px',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #334155',
                background: 'rgba(15, 23, 42, 0.5)',
                color: '#e2e8f0',
                fontSize: '14px',
                resize: 'vertical'
              }}
            />
          </CalculatorSection>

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
            Hedefi Kaydet ve Değerlendir
          </button>
        </div>
      )}

      {activeTab === 'results' && calculations && (
        <div>
          {/* Durum Kartı */}
          <div style={{
            textAlign: 'center',
            padding: '32px',
            background: `linear-gradient(135deg, ${calculations.statusColor}20, ${calculations.statusColor}10)`,
            borderRadius: '16px',
            marginBottom: '24px',
            border: `2px solid ${calculations.statusColor}`
          }}>
            <div style={{
              fontSize: '48px',
              marginBottom: '16px'
            }}>
              {formData.currentTarget === 'achieved' ? '🏆' :
               formData.currentTarget === 'none' ? '⚠️' : '🎯'}
            </div>
            <div style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: calculations.statusColor,
              marginBottom: '8px'
            }}>
              {calculations.statusLabel}
            </div>
            <div style={{
              fontSize: '16px',
              color: '#94a3b8'
            }}>
              Puan: {calculations.targetOption.score}/5
            </div>
          </div>

          {/* İlerleme Gauge */}
          {formData.baselineEmissions && (
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <GaugeChart
                value={calculations.progress}
                maxValue={100}
                label="Net-Sıfır İlerlemesi"
                unit="%"
                color={calculations.statusColor}
              />
            </div>
          )}

          {/* Özet Kartları */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            {formData.baselineEmissions && (
              <>
                <ResultCard
                  label="Emisyon Azaltma"
                  value={calculations.emissionReduction.toFixed(1)}
                  unit="%"
                  highlight={calculations.emissionReduction > 50}
                />
                <ResultCard
                  label="Net Emisyon"
                  value={calculations.netEmissions.toFixed(1)}
                  unit="tCO₂e/yıl"
                />
              </>
            )}
            {calculations.yearsRemaining !== null && (
              <ResultCard
                label="Kalan Süre"
                value={calculations.yearsRemaining}
                unit="yıl"
              />
            )}
            {calculations.requiredAnnualReduction > 0 && (
              <ResultCard
                label="Gerekli Yıllık Azaltma"
                value={calculations.requiredAnnualReduction.toFixed(1)}
                unit="tCO₂e/yıl"
                highlight={true}
              />
            )}
          </div>

          {/* Öneriler */}
          <CalculatorSection title="Öneriler">
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {calculations.recommendations.map((rec, index) => (
                <li key={index} style={{
                  padding: '12px 16px',
                  marginBottom: '8px',
                  background: 'rgba(102, 126, 234, 0.1)',
                  borderRadius: '8px',
                  borderLeft: '4px solid #667eea',
                  color: '#e2e8f0'
                }}>
                  {rec}
                </li>
              ))}
            </ul>
          </CalculatorSection>
        </div>
      )}

      {activeTab === 'reference' && (
        <div>
          <CalculatorSection title="Hedef Kategorileri ve Puanlama">
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #334155' }}>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Hedef</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Puan</th>
                  <th style={{ padding: '12px', textAlign: 'left', color: '#94a3b8' }}>Açıklama</th>
                </tr>
              </thead>
              <tbody>
                {TARGET_OPTIONS.slice().reverse().map((opt, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '6px 16px',
                        borderRadius: '20px',
                        backgroundColor: opt.color,
                        color: 'white',
                        fontSize: '12px',
                        fontWeight: 'bold'
                      }}>
                        {opt.label.split(' - ')[0]}
                      </span>
                    </td>
                    <td style={{ padding: '12px', color: '#e2e8f0', fontWeight: 'bold' }}>{opt.score}</td>
                    <td style={{ padding: '12px', color: '#94a3b8' }}>{opt.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CalculatorSection>

          <CalculatorSection title="Geçerli Hedef Geçişleri">
            <div style={{ color: '#94a3b8' }}>
              <p style={{ marginBottom: '16px' }}>
                Karbon nötrlük hedefleri sadece daha agresif hedeflere veya "Ulaşıldı" durumuna
                güncellenebilir. Geriye dönük hedef değişikliği yapılamaz.
              </p>

              {Object.entries(VALID_TRANSITIONS).map(([from, to]) => {
                const fromOption = TARGET_OPTIONS.find(opt => opt.value === from);
                return (
                  <div key={from} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px',
                    background: 'rgba(15, 23, 42, 0.5)',
                    borderRadius: '8px',
                    marginBottom: '8px'
                  }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '12px',
                      backgroundColor: fromOption?.color || '#94a3b8',
                      color: 'white',
                      fontSize: '12px',
                      fontWeight: 'bold'
                    }}>
                      {fromOption?.label.split(' - ')[0] || from}
                    </span>
                    <span style={{ color: '#667eea' }}>→</span>
                    <span style={{ color: '#e2e8f0' }}>
                      {to.length > 0 ? to.map(t => {
                        const toOpt = TARGET_OPTIONS.find(opt => opt.value === t);
                        return toOpt?.label.split(' - ')[0] || t;
                      }).join(', ') : 'Son durum (geçiş yok)'}
                    </span>
                  </div>
                );
              })}
            </div>
          </CalculatorSection>

          <CalculatorSection title="Science Based Targets (SBTi)">
            <InfoBox>
              <strong>Science Based Targets girişimi (SBTi)</strong>, şirketlerin Paris Anlaşması
              hedefleriyle uyumlu emisyon azaltma hedefleri belirlemesine yardımcı olur.
              <br /><br />
              <strong>Sektörel Hedefler:</strong>
              <ul style={{ marginTop: '8px', marginLeft: '16px' }}>
                <li>Binalar: 2030'a kadar %49 azaltma (1.5°C senaryosu)</li>
                <li>Enerji: 2030'a kadar %49 azaltma</li>
                <li>Net-sıfır: En geç 2050'ye kadar</li>
              </ul>
            </InfoBox>
          </CalculatorSection>

          <CalculatorSection title="Net-Sıfır Stratejileri">
            <div style={{ color: '#94a3b8', lineHeight: '1.8' }}>
              <p><strong style={{ color: '#e2e8f0' }}>1. Enerji Verimliliği:</strong> Tüketimi en aza indir</p>
              <p><strong style={{ color: '#e2e8f0' }}>2. Yenilenebilir Enerji:</strong> %100 yenilenebilir geçiş</p>
              <p><strong style={{ color: '#e2e8f0' }}>3. Elektrifikasyon:</strong> Fosil yakıtları elektrikle değiştir</p>
              <p><strong style={{ color: '#e2e8f0' }}>4. Tedarik Zinciri:</strong> Kapsam 3 emisyonları azalt</p>
              <p><strong style={{ color: '#e2e8f0' }}>5. Karbon Yakalama:</strong> Artık emisyonlar için offset</p>
            </div>
          </CalculatorSection>
        </div>
      )}
    </CalculatorWrapper>
  );
};

// Öneriler fonksiyonu
function getRecommendations(target, emissionReduction, renewableShare, netEmissions) {
  const recs = [];

  if (target === 'none') {
    recs.push('Karbon nötrlük hedefi belirleyin - 2050 Paris Anlaşması minimum gereksinimidir');
    recs.push('Science Based Targets (SBTi) girişimine katılmayı değerlendirin');
    recs.push('Karbon ayak izi envanteri çıkararak başlayın (Kapsam 1, 2, 3)');
    recs.push('Sektörel en iyi uygulamaları ve benchmark değerlerini inceleyin');
  } else if (target === 'achieved') {
    recs.push('Karbon nötrlük statüsünü korumak için düzenli doğrulama yapın');
    recs.push('Offset kullanımını minimize edip gerçek azaltımları artırın');
    recs.push('Tedarik zinciri (Kapsam 3) emisyonlarını da hedefleyin');
    recs.push('Net-pozitif (karbon negatif) hedefe geçmeyi değerlendirin');
  } else {
    if (emissionReduction < 30) {
      recs.push('Emisyon azaltma hızını artırın - mevcut hız hedef için yetersiz olabilir');
    }
    if (renewableShare < 50) {
      recs.push('%100 yenilenebilir enerji hedefine doğru yatırım yapın');
    }
    if (netEmissions > 100) {
      recs.push('Enerji verimliliği projelerine öncelik verin');
      recs.push('Isı pompası ve elektrifikasyon yatırımlarını değerlendirin');
    }
    recs.push(`${target} hedefine ulaşmak için yıllık azaltma planı oluşturun`);
    recs.push('Karbon offset stratejisi geliştirin (artık emisyonlar için)');
  }

  return recs;
}

export default CarbonNeutralityCalculator;
