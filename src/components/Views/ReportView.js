import React, { useState } from 'react';
import { calculateScores, getScoreColor, getScoreLevel, getLevelColor, getBuildingIcon } from '../../utils/scoreCalculations';
import { calculateElectricityStats } from '../../utils/electricityData';
import { calculateWaterStats } from '../../utils/waterData';
import { calculateEmissionsStats } from '../../utils/emissionsData';
import { getRiskColor, getRiskLevel } from '../../utils/climateRiskData';
import { esgParameters } from '../../constants/esgData';

/**
 * Profesyonel ESG Raporu Görünümü
 * Bina için detaylı, yazdırılabilir ESG performans raporu
 */
const ReportView = ({ building, allBuildings }) => {
  const [showAllParams, setShowAllParams] = useState(false);

  if (!building) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
        <p>Rapor oluşturmak için bir bina seçin</p>
      </div>
    );
  }

  const { scores, maxScores, percentages } = calculateScores(building);
  const totalLevel = getScoreLevel(percentages.total);

  // Tüketim istatistikleri
  const electricityStats = building.electricityData
    ? calculateElectricityStats(building.electricityData, 2025)
    : null;

  const waterStats = building.waterData
    ? calculateWaterStats(building.waterData, 2025)
    : null;

  const emissionsStats = building.emissionsData
    ? calculateEmissionsStats(building.emissionsData, 2025)
    : null;

  // İklim riski verileri
  const climateRisk = building.climateRiskData || null;

  // Portföy ortalaması hesaplama
  const portfolioAvg = allBuildings.reduce((acc, b) => {
    const { percentages: pct } = calculateScores(b);
    return acc + pct.total;
  }, 0) / allBuildings.length;

  // Kategori ortalamaları
  const categoryAverages = {
    ÇEVRESEL: allBuildings.reduce((acc, b) => acc + calculateScores(b).percentages.ÇEVRESEL, 0) / allBuildings.length,
    SOSYAL: allBuildings.reduce((acc, b) => acc + calculateScores(b).percentages.SOSYAL, 0) / allBuildings.length,
    YÖNETİŞİM: allBuildings.reduce((acc, b) => acc + calculateScores(b).percentages.YÖNETİŞİM, 0) / allBuildings.length
  };

  // Düşük skorlu parametreler (gelişim alanları)
  const improvementAreas = [];
  Object.entries(esgParameters).forEach(([sectionName, section]) => {
    Object.values(section.categories).forEach(params => {
      params.forEach(param => {
        const value = building.scores && building.scores[param.code];
        if (value) {
          const options = param.options || [];
          const selectedOption = options.find(o => o.value === value);
          const score = selectedOption ? selectedOption.score : 0;
          const percentage = (score / param.maxScore) * 100;

          if (percentage < 60) {
            improvementAreas.push({
              section: sectionName,
              code: param.code,
              name: param.name,
              currentScore: score,
              maxScore: param.maxScore,
              percentage,
              priority: param.priority || 'normal'
            });
          }
        }
      });
    });
  });

  // En iyi performans alanları
  const strengths = [];
  Object.entries(esgParameters).forEach(([sectionName, section]) => {
    Object.values(section.categories).forEach(params => {
      params.forEach(param => {
        const value = building.scores && building.scores[param.code];
        if (value) {
          const options = param.options || [];
          const selectedOption = options.find(o => o.value === value);
          const score = selectedOption ? selectedOption.score : 0;
          const percentage = (score / param.maxScore) * 100;

          if (percentage >= 80) {
            strengths.push({
              section: sectionName,
              code: param.code,
              name: param.name,
              currentScore: score,
              maxScore: param.maxScore,
              percentage
            });
          }
        }
      });
    });
  });

  // Sektör benchmark değerleri (örnek)
  const industryBenchmarks = {
    office: { esg: 65, electricity: 150, water: 0.8, emissions: 45 },
    retail: { esg: 58, electricity: 200, water: 1.2, emissions: 55 },
    industrial: { esg: 52, electricity: 180, water: 1.5, emissions: 70 },
    residential: { esg: 60, electricity: 120, water: 0.6, emissions: 35 },
    mixed: { esg: 62, electricity: 160, water: 0.9, emissions: 48 }
  };

  const buildingTypeKey = building.type?.toLowerCase().includes('ofis') ? 'office' :
                          building.type?.toLowerCase().includes('avm') ? 'retail' :
                          building.type?.toLowerCase().includes('fabrika') ? 'industrial' :
                          building.type?.toLowerCase().includes('konut') ? 'residential' : 'mixed';

  const benchmark = industryBenchmarks[buildingTypeKey];

  // ===== DEĞERLENDİRME METİNLERİ OLUŞTURUCU =====

  // Genel değerlendirme metni
  const getOverallAssessment = () => {
    const level = totalLevel;
    const score = percentages.total;
    const diff = score - portfolioAvg;

    if (level === 'A') {
      return `${building.name}, ESG performansında sektörün önde gelen yapıları arasında yer almaktadır. %${score} genel skoru ile "Mükemmel" kategorisinde değerlendirilmektedir. Bu başarı, binanın çevresel sürdürülebilirlik, sosyal sorumluluk ve kurumsal yönetişim alanlarında kapsamlı ve tutarlı bir yaklaşım benimsediğini göstermektedir. Portföy ortalamasının ${diff.toFixed(1)} puan üzerinde performans sergileyen bina, sürdürülebilirlik hedeflerine ulaşmada örnek teşkil etmektedir.`;
    } else if (level === 'B') {
      return `${building.name}, %${score} ESG skoru ile "İyi" performans kategorisinde değerlendirilmektedir. Bina, sürdürülebilirlik kriterlerinin önemli bir bölümünü karşılamakta ve sektör standartlarının üzerinde bir performans sergilemektedir. ${diff > 0 ? `Portföy ortalamasının ${diff.toFixed(1)} puan üzerinde olması, binanın rekabetçi konumunu güçlendirmektedir.` : 'Bazı alanlarda iyileştirmeler yapılması durumunda A seviyesine yükselme potansiyeli bulunmaktadır.'}`;
    } else if (level === 'C') {
      return `${building.name}, %${score} ESG skoru ile "Orta" performans kategorisinde yer almaktadır. Bina, temel sürdürülebilirlik gereksinimlerini karşılamakta ancak bazı alanlarda gelişim potansiyeli taşımaktadır. ${improvementAreas.length} adet parametrede iyileştirme fırsatı tespit edilmiş olup, bu alanlara odaklanılması halinde performansın önemli ölçüde artırılması mümkündür.`;
    } else {
      return `${building.name}, %${score} ESG skoru ile "Geliştirilmeli" kategorisinde değerlendirilmektedir. Bina, sürdürülebilirlik kriterlerinin önemli bir bölümünde iyileştirmeye ihtiyaç duymaktadır. Acil eylem gerektiren ${improvementAreas.filter(a => a.priority === 'high').length} yüksek öncelikli alan tespit edilmiştir. Kapsamlı bir iyileştirme programı ile performansın artırılması önerilmektedir.`;
    }
  };

  // Kategori bazlı değerlendirme
  const getCategoryAssessment = (category) => {
    const score = percentages[category];
    const level = getScoreLevel(score);

    const assessments = {
      'ÇEVRESEL': {
        'A': `Çevresel performansta mükemmel sonuçlar elde edilmiştir. Enerji verimliliği, su yönetimi, atık azaltma ve karbon emisyonu konularında sektör lideri konumundadır. Yenilenebilir enerji kullanımı, yeşil bina sertifikasyonları ve çevresel izleme sistemleri etkin şekilde uygulanmaktadır.`,
        'B': `Çevresel performans iyi düzeydedir. Enerji ve su tüketiminde verimlilik sağlanmış, atık yönetimi sistemleri kurulmuştur. Karbon ayak izi azaltma hedeflerine yönelik çalışmalar devam etmektedir. Yenilenebilir enerji entegrasyonunun artırılması önerilmektedir.`,
        'C': `Çevresel performans orta düzeyde olup gelişim alanları mevcuttur. Enerji verimliliği iyileştirmeleri, su tasarrufu önlemleri ve atık geri dönüşüm oranının artırılması öncelikli hedefler olmalıdır. LED aydınlatma, akıllı bina sistemleri ve izolasyon iyileştirmeleri değerlendirilmelidir.`,
        'D': `Çevresel performans acil iyileştirme gerektirmektedir. Enerji tüketimi sektör ortalamasının üzerinde, su yönetimi yetersiz ve atık ayrıştırma sistemleri eksiktir. Kapsamlı bir çevresel dönüşüm programı başlatılması önerilmektedir.`,
        'E': `Çevresel performans kritik düzeyde düşüktür. Acil müdahale gerektiren enerji kayıpları, su israfı ve çevresel uyumsuzluklar tespit edilmiştir. Öncelikli olarak yasal gerekliliklerin karşılanması ve temel çevresel altyapının oluşturulması gerekmektedir.`
      },
      'SOSYAL': {
        'A': `Sosyal performansta örnek uygulamalar sergilenmektedir. Çalışan sağlığı ve güvenliği, erişilebilirlik, toplum katkısı ve paydaş ilişkileri konularında kapsamlı politikalar uygulanmaktadır. İç mekan kalitesi, ergonomi ve refah programları sektör standartlarının üzerindedir.`,
        'B': `Sosyal performans iyi düzeydedir. İş sağlığı ve güvenliği sistemleri etkin çalışmakta, çalışan memnuniyeti yüksek seviyelerdedir. Erişilebilirlik standartları büyük ölçüde karşılanmış olup, toplumsal katkı programları sürdürülmektedir.`,
        'C': `Sosyal performans orta düzeyde olup bazı alanlarda iyileştirme gereklidir. İSG uygulamalarının güçlendirilmesi, erişilebilirlik eksikliklerinin giderilmesi ve çalışan gelişim programlarının artırılması önerilmektedir.`,
        'D': `Sosyal performans yetersiz düzeydedir. İş sağlığı ve güvenliği riskleri, erişilebilirlik eksiklikleri ve çalışan memnuniyetsizliği tespit edilmiştir. Acil iyileştirme planı hazırlanmalıdır.`,
        'E': `Sosyal performans kritik düzeyde düşüktür. Yasal gerekliliklerin karşılanmasında eksiklikler bulunmaktadır. İSG mevzuatına uyum sağlanması ve temel sosyal altyapının oluşturulması acil önceliktir.`
      },
      'YÖNETİŞİM': {
        'A': `Kurumsal yönetişim mükemmel düzeydedir. Şeffaflık, hesap verebilirlik, etik kurallar ve risk yönetimi konularında kapsamlı sistemler mevcuttur. ESG raporlaması düzenli yapılmakta, paydaş katılımı sağlanmakta ve sürdürülebilirlik hedefleri üst yönetim tarafından sahiplenilmektedir.`,
        'B': `Kurumsal yönetişim iyi düzeydedir. Yönetim sistemleri kurulmuş, sürdürülebilirlik politikaları belirlenmiştir. Raporlama ve izleme mekanizmaları çalışmaktadır. Paydaş katılımının artırılması ve hedeflerin daha somut hale getirilmesi önerilmektedir.`,
        'C': `Kurumsal yönetişim orta düzeyde olup sistematik yaklaşım geliştirilmelidir. ESG politikalarının yazılı hale getirilmesi, sorumlulukların netleştirilmesi ve düzenli raporlama mekanizmalarının kurulması önerilmektedir.`,
        'D': `Kurumsal yönetişim yetersiz düzeydedir. ESG yönetimi için yapısal eksiklikler bulunmaktadır. Yönetim taahhüdü, politika çerçevesi ve izleme sistemleri oluşturulmalıdır.`,
        'E': `Kurumsal yönetişim kritik düzeyde eksiktir. Sürdürülebilirlik yönetimi için temel altyapı bulunmamaktadır. Acilen ESG yönetim sistemi kurulmalı ve üst yönetim taahhüdü alınmalıdır.`
      }
    };

    return assessments[category][level] || '';
  };

  // İklim riski değerlendirmesi
  const getClimateRiskAssessment = () => {
    if (!climateRisk) return '';

    const overall = climateRisk.overall;
    const risks = climateRisk.risks || {};
    const highRisks = Object.entries(risks).filter(([_, v]) => v >= 60);
    const moderateRisks = Object.entries(risks).filter(([_, v]) => v >= 40 && v < 60);

    const riskLabels = {
      'flood-pluvial': 'yağmur seli',
      'flood-river': 'nehir taşkını',
      'flood-coastal': 'kıyı taşkını',
      'water-stress': 'su stresi',
      'drought': 'kuraklık',
      'heat-extreme': 'aşırı sıcak',
      'cold-extreme': 'aşırı soğuk',
      'wildfire': 'orman yangını',
      'cyclone': 'fırtına',
      'composite': 'bileşik risk'
    };

    let assessment = `Bina, ${overall}/100 genel iklim riski skoru ile ${getRiskLevel(overall)} kategorisinde değerlendirilmektedir. `;

    if (highRisks.length > 0) {
      assessment += `Yüksek risk tespit edilen kategoriler: ${highRisks.map(([k]) => riskLabels[k]).join(', ')}. Bu risklere karşı acil adaptasyon önlemleri alınması gerekmektedir. `;
    }

    if (moderateRisks.length > 0) {
      assessment += `Orta düzeyde risk içeren kategoriler: ${moderateRisks.map(([k]) => riskLabels[k]).join(', ')}. Bu alanlarda izleme ve hazırlık çalışmaları sürdürülmelidir. `;
    }

    if (overall < 30) {
      assessment += `Genel olarak iklim riskleri düşük seviyede olup, mevcut koruma önlemleri yeterli görünmektedir.`;
    } else if (overall < 50) {
      assessment += `İklim değişikliği senaryoları dikkate alınarak orta vadeli adaptasyon planları hazırlanması önerilmektedir.`;
    } else {
      assessment += `Yüksek iklim riski maruziyeti nedeniyle kapsamlı bir iklim adaptasyon stratejisi geliştirilmeli ve acil önlemler hayata geçirilmelidir.`;
    }

    return assessment;
  };

  // Kaynak tüketimi değerlendirmesi
  const getResourceAssessment = () => {
    let assessment = '';

    if (electricityStats) {
      const intensity = electricityStats.totalConsumption / building.area;
      const yoy = electricityStats.yoyChangePercent;

      if (intensity <= benchmark.electricity * 0.8) {
        assessment += `Enerji tüketimi, sektör ortalamasının %20'nin üzerinde verimlilik göstermektedir. `;
      } else if (intensity <= benchmark.electricity) {
        assessment += `Enerji tüketimi sektör ortalaması düzeyindedir. `;
      } else {
        assessment += `Enerji tüketimi sektör ortalamasının üzerinde olup iyileştirme potansiyeli taşımaktadır. `;
      }

      if (yoy < 0) {
        assessment += `Geçen yıla göre %${Math.abs(yoy)} azalma kaydedilmesi olumlu bir gelişmedir. `;
      } else if (yoy > 5) {
        assessment += `Geçen yıla göre %${yoy} artış görülmüş olup nedenleri araştırılmalıdır. `;
      }
    }

    if (waterStats) {
      const intensity = waterStats.totalConsumption / building.area;

      if (intensity <= benchmark.water * 0.8) {
        assessment += `Su kullanımı verimli düzeyde olup su tasarrufu önlemleri etkili çalışmaktadır. `;
      } else if (intensity > benchmark.water) {
        assessment += `Su tüketimi sektör ortalamasının üzerinde olup gri su sistemleri ve yağmur suyu toplama değerlendirilmelidir. `;
      }
    }

    if (emissionsStats) {
      const totalEmissions = parseFloat(emissionsStats.totalEmissions);
      const intensity = (totalEmissions * 1000) / building.area;

      if (intensity <= benchmark.emissions * 0.8) {
        assessment += `Karbon emisyonları düşük seviyede olup dekarbonizasyon hedeflerine uyum sağlanmaktadır.`;
      } else if (intensity > benchmark.emissions) {
        assessment += `Karbon emisyonları yüksek düzeyde olup emisyon azaltım stratejisi geliştirilmelidir.`;
      } else {
        assessment += `Karbon emisyonları kabul edilebilir düzeyde olmakla birlikte, net sıfır hedeflerine yönelik çalışmalar planlanmalıdır.`;
      }
    }

    return assessment;
  };

  // Benchmark karşılaştırma değerlendirmesi
  const getBenchmarkAssessment = () => {
    const esgAbove = percentages.total >= benchmark.esg;
    const energyEfficient = electricityStats ? (electricityStats.totalConsumption / building.area) <= benchmark.electricity : null;
    const waterEfficient = waterStats ? (waterStats.totalConsumption / building.area) <= benchmark.water : null;
    const emissionsLow = emissionsStats ? ((parseFloat(emissionsStats.totalEmissions) * 1000) / building.area) <= benchmark.emissions : null;

    let positiveCount = [esgAbove, energyEfficient, waterEfficient, emissionsLow].filter(x => x === true).length;
    let totalMetrics = [esgAbove, energyEfficient, waterEfficient, emissionsLow].filter(x => x !== null).length;

    let assessment = `${building.type} sektöründeki benzer binalarla yapılan karşılaştırmalı analiz sonucunda, ${building.name} toplam ${totalMetrics} performans metriğinden ${positiveCount} tanesinde sektör ortalamasının üzerinde veya eşit performans sergilemektedir. `;

    if (positiveCount === totalMetrics) {
      assessment += `Bu sonuç, binanın tüm değerlendirme kriterlerinde sektör lideri konumunda olduğunu göstermektedir. Mevcut performansın sürdürülmesi ve sürekli iyileştirme kültürünün devam ettirilmesi önerilmektedir. Bina, sektördeki diğer yapılar için örnek teşkil etmekte olup, elde edilen başarıların paylaşılması ve yaygınlaştırılması değerlendirilmelidir.`;
    } else if (positiveCount >= totalMetrics * 0.75) {
      assessment += `Bina, genel olarak sektör standartlarının üzerinde performans göstermekte olup, bazı alanlarda yapılacak hedefli iyileştirmelerle mükemmellik seviyesine ulaşması mümkündür. Özellikle sektör ortalamasının altında kalan metriklere odaklanılması, rekabetçi avantajın güçlendirilmesi açısından önemlidir.`;
    } else if (positiveCount >= totalMetrics * 0.5) {
      assessment += `Bina, sektör ortalamalarıyla karışık bir performans profili sergilemektedir. Güçlü yönlerin korunması, zayıf kalan alanların ise sistematik iyileştirme programları ile geliştirilmesi gerekmektedir. Öncelikli olarak en düşük performans gösteren metriklere odaklanılması, toplam puanın artırılması açısından etkili olacaktır.`;
    } else {
      assessment += `Bina, değerlendirilen metriklerin çoğunda sektör ortalamasının altında kalmaktadır. Bu durum, kapsamlı bir dönüşüm programı gerekliliğini ortaya koymaktadır. Acil eylem gerektiren alanların belirlenmesi, kaynak tahsisinin optimize edilmesi ve performans izleme mekanizmalarının güçlendirilmesi öncelikli hedefler olmalıdır.`;
    }

    return assessment;
  };

  // Güçlü yönler değerlendirmesi
  const getStrengthsAssessment = () => {
    if (strengths.length === 0) {
      return `Değerlendirme kapsamında yüksek performans (%80 ve üzeri) gösteren parametre bulunmamaktadır. Bu durum, tüm alanlarda sistematik iyileştirme gereksinimini ortaya koymaktadır.`;
    }

    const envStrengths = strengths.filter(s => s.section === 'ÇEVRESEL').length;
    const socStrengths = strengths.filter(s => s.section === 'SOSYAL').length;
    const govStrengths = strengths.filter(s => s.section === 'YÖNETİŞİM').length;

    let assessment = `${building.name}, toplam ${strengths.length} parametrede yüksek performans (%80 ve üzeri skor) sergilemektedir. Bu güçlü yönler kategorilere göre dağılım göstermektedir: Çevresel (${envStrengths} parametre), Sosyal (${socStrengths} parametre) ve Yönetişim (${govStrengths} parametre). `;

    if (envStrengths > socStrengths && envStrengths > govStrengths) {
      assessment += `Binanın en güçlü performans alanı çevresel sürdürülebilirlik kriterleridir. Bu avantaj, yeşil bina sertifikasyonları ve çevresel ödüller için değerlendirilmelidir. `;
    } else if (socStrengths > envStrengths && socStrengths > govStrengths) {
      assessment += `Sosyal sorumluluk kriterleri binanın en güçlü alanıdır. Çalışan memnuniyeti ve toplumsal katkı konularındaki bu başarı, kurumsal itibar açısından değerli bir varlıktır. `;
    } else if (govStrengths > envStrengths && govStrengths > socStrengths) {
      assessment += `Kurumsal yönetişim alanı binanın en güçlü performans gösterdiği kategoridir. Bu yapısal güç, diğer alanlardaki iyileştirmelerin başarıyla uygulanmasını kolaylaştıracaktır. `;
    }

    assessment += `Mevcut güçlü yönlerin korunması ve sürekli gelişim için düzenli izleme ve değerlendirme yapılması önerilmektedir. Ayrıca bu alanlardaki başarılı uygulamaların dokümante edilmesi ve kurumsal bilgi birikimi olarak saklanması, sürdürülebilirlik yolculuğunda önemli bir referans kaynağı oluşturacaktır.`;

    return assessment;
  };

  // İyileştirme alanları değerlendirmesi
  const getImprovementAssessment = () => {
    if (improvementAreas.length === 0) {
      return `Değerlendirme kapsamında kritik iyileştirme gerektiren (%60 altı skor) parametre bulunmamaktadır. Bu olumlu sonuç, binanın ESG kriterlerinde genel olarak yeterli performans sergilediğini göstermektedir.`;
    }

    const highPriority = improvementAreas.filter(a => a.priority === 'high').length;
    const envAreas = improvementAreas.filter(a => a.section === 'ÇEVRESEL').length;
    const socAreas = improvementAreas.filter(a => a.section === 'SOSYAL').length;
    const govAreas = improvementAreas.filter(a => a.section === 'YÖNETİŞİM').length;

    let assessment = `Değerlendirme sonucunda, ${improvementAreas.length} parametrede iyileştirme fırsatı (<%60 skor) tespit edilmiştir. Bunların ${highPriority} tanesi yüksek öncelikli olarak sınıflandırılmıştır. Kategori bazında dağılım: Çevresel (${envAreas}), Sosyal (${socAreas}) ve Yönetişim (${govAreas}) parametredir. `;

    if (highPriority > 0) {
      assessment += `Yüksek öncelikli iyileştirme alanları, yasal uyumluluk veya operasyonel risk açısından kritik parametreleri içermekte olup, bu alanlara öncelikli olarak odaklanılması gerekmektedir. `;
    }

    if (envAreas > socAreas && envAreas > govAreas) {
      assessment += `Çevresel performans, en fazla iyileştirme gerektiren alan olarak öne çıkmaktadır. Enerji verimliliği, atık yönetimi ve emisyon azaltımı konularında kapsamlı bir eylem planı hazırlanması önerilmektedir. `;
    } else if (socAreas > envAreas && socAreas > govAreas) {
      assessment += `Sosyal kriterler, en fazla iyileştirme gerektiren kategoridir. İş sağlığı güvenliği, erişilebilirlik ve çalışan refahı konularında acil iyileştirme programları başlatılmalıdır. `;
    } else if (govAreas > envAreas && govAreas > socAreas) {
      assessment += `Yönetişim alanı, en fazla iyileştirme gerektiren kategoridir. ESG politikalarının oluşturulması, raporlama mekanizmalarının kurulması ve paydaş iletişiminin güçlendirilmesi öncelikli hedefler olmalıdır. `;
    }

    assessment += `İyileştirme çalışmalarının etkinliğinin artırılması için, öncelikle düşük maliyetli ve yüksek etkili aksiyonlara odaklanılması, ardından orta ve uzun vadeli yatırımların planlanması önerilmektedir. Her iyileştirme aksiyonu için sorumlu kişi/birim ataması yapılmalı ve ilerleme düzenli olarak izlenmelidir.`;

    return assessment;
  };

  // Metodoloji açıklaması - GRI, SASB, TCFD Uyumlu
  const getMethodologyText = () => {
    return `Bu ESG değerlendirmesi, uluslararası sürdürülebilirlik raporlama standartlarına uygun olarak hazırlanmıştır:

• GRI Standards 2021 (Global Reporting Initiative): Çevresel göstergeler (GRI 302 Enerji, GRI 303 Su, GRI 305 Emisyonlar, GRI 306 Atık), sosyal göstergeler (GRI 403 İş Sağlığı Güvenliği, GRI 405 Çeşitlilik) ve yönetişim göstergeleri temel alınmıştır.

• SASB Real Estate Sector Standard (IF-RE): Gayrimenkul sektörüne özgü metrikler kullanılmıştır - IF-RE-130a (Enerji Yönetimi), IF-RE-140a (Su Yönetimi), IF-RE-450a (İklim Değişikliği Adaptasyonu).

• TCFD Recommendations (Task Force on Climate-related Financial Disclosures): İklim riski değerlendirmesi TCFD'nin dört temel sütununa (Yönetişim, Strateji, Risk Yönetimi, Metrikler ve Hedefler) uygun olarak yapılandırılmıştır.

Değerlendirme; Çevresel, Sosyal ve Yönetişim olmak üzere üç ana kategori altında toplam 252 parametreyi kapsamaktadır. Her parametre, binanın karakteristiklerine ve sektörel beklentilere göre ağırlıklandırılmış olup, A'dan E'ye uzanan beş kademeli bir puanlama sistemi kullanılmaktadır. Veriler; saha gözlemleri, belge incelemeleri, tüketim verileri analizi ve paydaş görüşmeleri yoluyla toplanmıştır. Benchmark karşılaştırmaları, SASB sektör metrikleri ve GRESB ortalamaları baz alınarak yapılmıştır.`;
  };

  // Standart referans kodları
  const standardReferences = {
    energy: { gri: 'GRI 302-1, 302-3', sasb: 'IF-RE-130a.1, IF-RE-130a.2' },
    water: { gri: 'GRI 303-3', sasb: 'IF-RE-140a.1, IF-RE-140a.2' },
    emissions: { gri: 'GRI 305-1, 305-2, 305-3, 305-4', sasb: 'IF-RE-130a.1' },
    climate: { tcfd: 'Strategy, Risk Management', sasb: 'IF-RE-450a.1' },
    health: { gri: 'GRI 403-1, 403-9' },
    governance: { gri: 'GRI 2-9, 2-12, 2-13' }
  };

  // Bina profili açıklaması
  const getBuildingProfileText = () => {
    const buildingAge = new Date().getFullYear() - (building.year || 2020);
    const areaPerFloor = building.floors > 0 ? Math.round(building.area / building.floors) : building.area;

    let profileText = `${building.name}, ${building.address || 'belirtilen lokasyonda'} konumlu, ${building.type} kategorisinde sınıflandırılmış bir yapıdır. `;

    profileText += `Bina, toplam ${building.area?.toLocaleString()} m² brüt inşaat alanı ve ${building.floors} kattan oluşmaktadır. Kat başına ortalama alan yaklaşık ${areaPerFloor.toLocaleString()} m²'dir. `;

    if (buildingAge <= 5) {
      profileText += `${building.year || 2020} yılında inşa edilen yapı, ${buildingAge} yıllık görece yeni bir bina olarak değerlendirilmektedir. Yeni binalar genellikle güncel yapı yönetmeliklerine ve enerji verimliliği standartlarına daha uygun özelliklere sahiptir. `;
    } else if (buildingAge <= 15) {
      profileText += `${building.year || 2020} yılında inşa edilmiş olan yapı, ${buildingAge} yıllık kullanım süresine sahiptir. Bu dönemdeki binalar için periyodik bakım ve modernizasyon çalışmalarının düzenli olarak yapılması, ESG performansının sürdürülmesi açısından önem taşımaktadır. `;
    } else {
      profileText += `${building.year || 2020} yılında inşa edilen yapı, ${buildingAge} yıllık geçmişe sahiptir. Bu yaştaki binalar için kapsamlı renovasyon ve enerji verimliliği iyileştirmeleri, sürdürülebilirlik hedeflerine ulaşmada kritik öneme sahiptir. Yapısal değerlendirme ve sistem güncellemelerinin periyodik olarak gerçekleştirilmesi önerilmektedir. `;
    }

    if (building.latitude && building.longitude) {
      profileText += `Bina koordinatları: ${building.latitude}°N, ${building.longitude}°E. Konum bazlı iklim riski analizi bu koordinatlar kullanılarak gerçekleştirilmiştir.`;
    }

    return profileText;
  };

  // Sonuç ve öneriler - Genişletilmiş versiyon
  const getConclusion = () => {
    const level = totalLevel;
    const score = percentages.total;
    const diff = score - portfolioAvg;

    // Detaylı öneriler kategorize edilmiş
    let shortTermRecommendations = []; // 0-6 ay
    let mediumTermRecommendations = []; // 6-18 ay
    let longTermRecommendations = []; // 18+ ay

    // Çevresel öneriler
    if (percentages.ÇEVRESEL < 50) {
      shortTermRecommendations.push({
        area: 'Çevresel',
        action: 'Enerji tüketim izleme sistemi kurulumu ve temel verimlilik önlemlerinin alınması',
        impact: 'Yüksek',
        effort: 'Orta'
      });
      mediumTermRecommendations.push({
        area: 'Çevresel',
        action: 'LED aydınlatma dönüşümü ve HVAC sistem optimizasyonu',
        impact: 'Yüksek',
        effort: 'Orta'
      });
      longTermRecommendations.push({
        area: 'Çevresel',
        action: 'Yenilenebilir enerji yatırımları (güneş paneli, rüzgar türbini)',
        impact: 'Çok Yüksek',
        effort: 'Yüksek'
      });
    } else if (percentages.ÇEVRESEL < 70) {
      shortTermRecommendations.push({
        area: 'Çevresel',
        action: 'Atık ayrıştırma ve geri dönüşüm programının genişletilmesi',
        impact: 'Orta',
        effort: 'Düşük'
      });
      mediumTermRecommendations.push({
        area: 'Çevresel',
        action: 'Akıllı bina yönetim sistemi (BMS) entegrasyonu',
        impact: 'Yüksek',
        effort: 'Orta'
      });
    }

    // Sosyal öneriler
    if (percentages.SOSYAL < 50) {
      shortTermRecommendations.push({
        area: 'Sosyal',
        action: 'İş sağlığı ve güvenliği risk değerlendirmesinin güncellenmesi',
        impact: 'Çok Yüksek',
        effort: 'Düşük'
      });
      mediumTermRecommendations.push({
        area: 'Sosyal',
        action: 'Erişilebilirlik denetimi ve uygunsuzlukların giderilmesi',
        impact: 'Yüksek',
        effort: 'Orta'
      });
    } else if (percentages.SOSYAL < 70) {
      shortTermRecommendations.push({
        area: 'Sosyal',
        action: 'Çalışan memnuniyeti anketi ve geri bildirim mekanizması kurulumu',
        impact: 'Orta',
        effort: 'Düşük'
      });
      mediumTermRecommendations.push({
        area: 'Sosyal',
        action: 'İç mekan hava kalitesi izleme ve iyileştirme programı',
        impact: 'Yüksek',
        effort: 'Orta'
      });
    }

    // Yönetişim önerileri
    if (percentages.YÖNETİŞİM < 50) {
      shortTermRecommendations.push({
        area: 'Yönetişim',
        action: 'ESG politika belgelerinin hazırlanması ve yayınlanması',
        impact: 'Yüksek',
        effort: 'Düşük'
      });
      mediumTermRecommendations.push({
        area: 'Yönetişim',
        action: 'ESG izleme ve raporlama sisteminin kurulması',
        impact: 'Yüksek',
        effort: 'Orta'
      });
      longTermRecommendations.push({
        area: 'Yönetişim',
        action: 'Üçüncü taraf ESG denetimi ve sertifikasyon süreçleri',
        impact: 'Çok Yüksek',
        effort: 'Yüksek'
      });
    } else if (percentages.YÖNETİŞİM < 70) {
      shortTermRecommendations.push({
        area: 'Yönetişim',
        action: 'Paydaş iletişim planının güncellenmesi',
        impact: 'Orta',
        effort: 'Düşük'
      });
    }

    // İklim riski önerileri
    if (climateRisk && climateRisk.overall > 60) {
      shortTermRecommendations.push({
        area: 'İklim Riski',
        action: 'Acil durum müdahale planlarının gözden geçirilmesi',
        impact: 'Çok Yüksek',
        effort: 'Düşük'
      });
      mediumTermRecommendations.push({
        area: 'İklim Riski',
        action: 'Fiziksel iklim riski azaltma yatırımları (sel bariyerleri, soğutma sistemleri)',
        impact: 'Çok Yüksek',
        effort: 'Yüksek'
      });
    } else if (climateRisk && climateRisk.overall > 40) {
      mediumTermRecommendations.push({
        area: 'İklim Riski',
        action: 'İklim senaryosu analizi ve adaptasyon planlaması',
        impact: 'Yüksek',
        effort: 'Orta'
      });
    }

    // Kaynak tüketimi önerileri
    if (electricityStats && (electricityStats.totalConsumption / building.area) > benchmark.electricity * 1.2) {
      shortTermRecommendations.push({
        area: 'Enerji',
        action: 'Detaylı enerji etüdü yapılması ve kayıp-kaçak analizi',
        impact: 'Yüksek',
        effort: 'Düşük'
      });
    }

    if (waterStats && (waterStats.totalConsumption / building.area) > benchmark.water * 1.2) {
      mediumTermRecommendations.push({
        area: 'Su',
        action: 'Su tasarruflu armatür dönüşümü ve gri su sistemi değerlendirmesi',
        impact: 'Orta',
        effort: 'Orta'
      });
    }

    // Genel sonuç metni - seviyeye göre detaylı
    let conclusionIntro = '';
    let conclusionBody = '';
    let conclusionOutlook = '';

    if (level === 'A') {
      conclusionIntro = `Gerçekleştirilen kapsamlı ESG değerlendirmesi sonucunda, ${building.name} sektöründe lider konumda yer alan binalar arasında değerlendirilmektedir. %${score} genel ESG skoru ile elde edilen "Mükemmel" performans seviyesi, binanın çevresel sürdürülebilirlik, sosyal sorumluluk ve kurumsal yönetişim alanlarında bütüncül ve tutarlı bir yaklaşım benimsediğini ortaya koymaktadır.`;

      conclusionBody = `Değerlendirme sürecinde incelenen 252 ESG parametresinin büyük çoğunluğunda yüksek uyumluluk tespit edilmiştir. Bina, enerji verimliliği, su yönetimi, atık azaltma, iş sağlığı güvenliği, erişilebilirlik ve kurumsal yönetişim konularında sektör standartlarını karşılamakta ve birçok alanda bu standartları aşmaktadır. Portföy ortalaması olan %${portfolioAvg.toFixed(1)}'ün ${diff.toFixed(1)} puan üzerinde performans sergilenmesi, binanın sürdürülebilirlik liderliği konumunu teyit etmektedir.`;

      conclusionOutlook = `Mevcut yüksek performansın sürdürülmesi ve sürekli iyileştirme kültürünün devam ettirilmesi önerilmektedir. Gelecek dönemlerde net sıfır karbon hedeflerine yönelik ileri düzey stratejilerin belirlenmesi ve yenilikçi sürdürülebilirlik uygulamalarının pilot olarak test edilmesi değerlendirilebilir. Binanın ESG liderliği, portföy genelinde en iyi uygulamaların yaygınlaştırılması için örnek teşkil etmektedir.`;
    } else if (level === 'B') {
      conclusionIntro = `${building.name} için gerçekleştirilen ESG değerlendirmesi, binanın %${score} genel skor ile "İyi" performans kategorisinde yer aldığını ortaya koymaktadır. Bu sonuç, sürdürülebilirlik kriterlerinin önemli bir bölümünün karşılandığını ve sektör standartlarının genel olarak sağlandığını göstermektedir.`;

      conclusionBody = `Yapılan analizde, ${strengths.length} parametrede yüksek performans tespit edilirken, ${improvementAreas.length} parametrede iyileştirme fırsatı belirlenmiştir. ${diff > 0 ? `Portföy ortalamasının ${diff.toFixed(1)} puan üzerinde performans gösterilmesi binanın rekabetçi konumunu güçlendirmektedir.` : `Portföy ortalamasına yakın performans sergilenmekte olup, belirli alanlarda yapılacak iyileştirmelerle ortalamanın üzerine çıkılması mümkündür.`} Çevresel kategoride %${percentages.ÇEVRESEL}, sosyal kategoride %${percentages.SOSYAL} ve yönetişim kategorisinde %${percentages.YÖNETİŞİM} skor elde edilmiştir.`;

      conclusionOutlook = `Mevcut güçlü yönlerin korunarak, tespit edilen iyileştirme alanlarına odaklanılması halinde binanın A seviyesine yükselmesi mümkün görünmektedir. Öncelikli olarak aşağıda detaylandırılan kısa vadeli aksiyonların hayata geçirilmesi, ardından orta ve uzun vadeli stratejik yatırımların planlanması önerilmektedir.`;
    } else if (level === 'C') {
      conclusionIntro = `${building.name} ESG değerlendirmesi, binanın %${score} genel skor ile "Orta" performans kategorisinde yer aldığını göstermektedir. Bu sonuç, temel sürdürülebilirlik gereksinimlerinin karşılanmakla birlikte, önemli gelişim alanlarının bulunduğuna işaret etmektedir.`;

      conclusionBody = `Değerlendirme kapsamında, ${improvementAreas.length} parametrede iyileştirme gereksinimi tespit edilmiştir. En fazla gelişim potansiyeli taşıyan kategori %${Math.min(percentages.ÇEVRESEL, percentages.SOSYAL, percentages.YÖNETİŞİM)} skor ile ${percentages.ÇEVRESEL <= percentages.SOSYAL && percentages.ÇEVRESEL <= percentages.YÖNETİŞİM ? 'Çevresel' : percentages.SOSYAL <= percentages.YÖNETİŞİM ? 'Sosyal' : 'Yönetişim'} kategorisidir. Portföy ortalaması olan %${portfolioAvg.toFixed(1)} ile karşılaştırıldığında, ${diff < 0 ? `${Math.abs(diff).toFixed(1)} puanlık fark dikkat çekmektedir.` : 'ortalama düzeyde performans sergilenmektedir.'}`;

      conclusionOutlook = `Sistematik bir iyileştirme programı ile binanın ESG performansının önemli ölçüde artırılması mümkündür. Bu raporda sunulan öncelikli aksiyon önerileri, maliyet-etkinlik ve uygulama kolaylığı açısından değerlendirilerek bir yol haritası oluşturulmalıdır. Kısa vadede hızlı kazanımlar sağlayacak düşük maliyetli iyileştirmelere, orta vadede ise yapısal değişiklikler gerektiren yatırımlara odaklanılması önerilmektedir.`;
    } else {
      conclusionIntro = `${building.name} için gerçekleştirilen ESG değerlendirmesi, binanın %${score} genel skor ile "Geliştirilmeli" kategorisinde yer aldığını ortaya koymaktadır. Bu sonuç, sürdürülebilirlik kriterlerinin önemli bir bölümünde acil iyileştirme gereksinimi bulunduğunu göstermektedir.`;

      conclusionBody = `Yapılan kapsamlı analizde, ${improvementAreas.length} parametrede iyileştirme gereksinimi tespit edilmiş olup, bunların ${improvementAreas.filter(a => a.priority === 'high').length} tanesi yüksek öncelikli olarak sınıflandırılmıştır. Tüm ESG kategorilerinde (Çevresel: %${percentages.ÇEVRESEL}, Sosyal: %${percentages.SOSYAL}, Yönetişim: %${percentages.YÖNETİŞİM}) sektör ortalamasının altında performans sergilenmektedir. Portföy ortalaması olan %${portfolioAvg.toFixed(1)}'in ${Math.abs(diff).toFixed(1)} puan altında kalan bu performans, acil müdahale gerektirmektedir.`;

      conclusionOutlook = `Binanın ESG performansının kabul edilebilir seviyelere çıkarılması için kapsamlı bir dönüşüm programı başlatılması gerekmektedir. Öncelikli olarak yasal uyumluluk ve risk azaltma odaklı aksiyonlar hayata geçirilmeli, ardından sistematik iyileştirme çalışmalarına geçilmelidir. Bu raporda sunulan aksiyon planının ivedilikle değerlendirilmesi ve kaynak tahsisi yapılması önerilmektedir.`;
    }

    const conclusion = `${conclusionIntro}\n\n${conclusionBody}\n\n${conclusionOutlook}`;

    return {
      conclusion,
      shortTermRecommendations,
      mediumTermRecommendations,
      longTermRecommendations
    };
  };

  const { conclusion, shortTermRecommendations, mediumTermRecommendations, longTermRecommendations } = getConclusion();

  const printReport = () => {
    window.print();
  };

  // Rapor numarası oluştur
  const reportNumber = `ESG-${building.id}-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
  const reportDate = new Date().toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  // Radar Chart için SVG oluştur
  const RadarChart = ({ data }) => {
    const size = 200;
    const center = size / 2;
    const radius = 70;
    const categories = ['ÇEVRESEL', 'SOSYAL', 'YÖNETİŞİM'];
    const angleStep = (2 * Math.PI) / categories.length;

    const getPoint = (value, index) => {
      const angle = angleStep * index - Math.PI / 2;
      const r = (value / 100) * radius;
      return {
        x: center + r * Math.cos(angle),
        y: center + r * Math.sin(angle)
      };
    };

    const points = categories.map((cat, i) => getPoint(data[cat], i));
    const avgPoints = categories.map((cat, i) => getPoint(categoryAverages[cat], i));
    const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';
    const avgPathData = avgPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

    return (
      <svg width={size} height={size} style={{ display: 'block', margin: '0 auto' }}>
        {/* Grid circles */}
        {[20, 40, 60, 80, 100].map(level => (
          <circle
            key={level}
            cx={center}
            cy={center}
            r={(level / 100) * radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1"
          />
        ))}

        {/* Axis lines */}
        {categories.map((_, i) => {
          const angle = angleStep * i - Math.PI / 2;
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={center + radius * Math.cos(angle)}
              y2={center + radius * Math.sin(angle)}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          );
        })}

        {/* Portfolio average polygon */}
        <path
          d={avgPathData}
          fill="rgba(148, 163, 184, 0.2)"
          stroke="#94a3b8"
          strokeWidth="2"
          strokeDasharray="4,4"
        />

        {/* Building polygon */}
        <path
          d={pathData}
          fill="rgba(16, 185, 129, 0.3)"
          stroke="#10b981"
          strokeWidth="2"
        />

        {/* Data points */}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="5" fill="#10b981" stroke="white" strokeWidth="2" />
        ))}

        {/* Labels */}
        {categories.map((cat, i) => {
          const angle = angleStep * i - Math.PI / 2;
          const labelRadius = radius + 25;
          return (
            <text
              key={cat}
              x={center + labelRadius * Math.cos(angle)}
              y={center + labelRadius * Math.sin(angle)}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="11"
              fontWeight="600"
              fill="#475569"
            >
              {cat.charAt(0)}
            </text>
          );
        })}
      </svg>
    );
  };

  // Progress Ring Component
  const ProgressRing = ({ value, size = 80, strokeWidth = 8, color = '#10b981' }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (value / 100) * circumference;

    return (
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
    );
  };

  // Mini Trend Chart
  const MiniTrendChart = ({ data, color = '#10b981' }) => {
    if (!data || data.length === 0) return null;

    const width = 120;
    const height = 40;
    const padding = 4;
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;

    const points = data.map((val, idx) => {
      const x = padding + (idx / (data.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((val - min) / range) * (height - 2 * padding);
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg width={width} height={height}>
        <polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  };

  // Yıllık tüketim trendleri
  const getYearlyTrend = (dataObj) => {
    if (!dataObj) return [];
    return [2021, 2022, 2023, 2024, 2025].map(year => {
      if (dataObj[year]) {
        return dataObj[year].reduce((sum, m) => sum + (m.consumption || m.emission || 0), 0);
      }
      return 0;
    }).filter(v => v > 0);
  };

  const electricityTrend = getYearlyTrend(building.electricityData);
  const waterTrend = getYearlyTrend(building.waterData);

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      background: 'white',
      minHeight: '100vh'
    }}>
      {/* Print ve Kapat Butonları */}
      <div className="no-print" style={{
        position: 'sticky',
        top: 0,
        background: '#1e293b',
        padding: '16px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 100,
        borderBottom: '1px solid rgba(255,255,255,0.1)'
      }}>
        <div style={{ color: '#e2e8f0', fontSize: '18px', fontWeight: '600' }}>
          ESG Performans Raporu
        </div>
        <button
          onClick={printReport}
          style={{
            padding: '10px 24px',
            background: 'linear-gradient(135deg, #10b981, #059669)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          Yazdır / PDF Kaydet
        </button>
      </div>

      {/* ===== KAPAK SAYFASI ===== */}
      <div className="page-break" style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '64px',
        background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
        color: 'white'
      }}>
        {/* Üst: Logo ve Şirket */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #10b981, #8b5cf6, #f59e0b)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '24px',
            fontWeight: '700'
          }}>
            ESG
          </div>
          <div style={{ textAlign: 'right', fontSize: '14px', color: '#94a3b8' }}>
            <div style={{ fontWeight: '600', color: '#e2e8f0', marginBottom: '4px' }}>ESG Platform</div>
            <div>Sürdürülebilirlik Değerlendirme Sistemi</div>
          </div>
        </div>

        {/* Orta: Ana Başlık */}
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: '14px',
            letterSpacing: '4px',
            color: '#10b981',
            marginBottom: '24px',
            fontWeight: '600'
          }}>
            ESG PERFORMANS RAPORU
          </div>
          <h1 style={{
            fontSize: '48px',
            margin: '0 0 24px 0',
            fontWeight: '700',
            lineHeight: '1.2'
          }}>
            {building.name}
          </h1>
          <div style={{
            fontSize: '18px',
            color: '#94a3b8',
            marginBottom: '48px'
          }}>
            {getBuildingIcon(building.type)} {building.type} | {building.area?.toLocaleString()} m² | {building.address || building.location}
          </div>

          {/* Genel Skor Göstergesi */}
          <div style={{
            display: 'inline-flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '32px 48px',
            background: 'rgba(255,255,255,0.05)',
            borderRadius: '24px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '8px' }}>
              GENEL ESG SKORU
            </div>
            <div style={{
              fontSize: '72px',
              fontWeight: '700',
              color: getScoreColor(percentages.total),
              lineHeight: '1'
            }}>
              {percentages.total}%
            </div>
            <div style={{
              marginTop: '16px',
              padding: '8px 24px',
              background: getLevelColor(totalLevel),
              borderRadius: '20px',
              fontSize: '16px',
              fontWeight: '700'
            }}>
              SEVİYE {totalLevel}
            </div>
          </div>

          {/* Standart Rozetleri */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '16px',
            marginTop: '32px'
          }}>
            <div style={{
              padding: '8px 20px',
              background: 'rgba(16, 185, 129, 0.2)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '600',
              color: '#10b981'
            }}>
              GRI Standards
            </div>
            <div style={{
              padding: '8px 20px',
              background: 'rgba(245, 158, 11, 0.2)',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '600',
              color: '#f59e0b'
            }}>
              SASB IF-RE
            </div>
            <div style={{
              padding: '8px 20px',
              background: 'rgba(139, 92, 246, 0.2)',
              border: '1px solid rgba(139, 92, 246, 0.4)',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '600',
              color: '#8b5cf6'
            }}>
              TCFD Aligned
            </div>
          </div>
        </div>

        {/* Alt: Rapor Bilgileri */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '24px',
          padding: '24px',
          background: 'rgba(255,255,255,0.03)',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div>
            <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Rapor No</div>
            <div style={{ fontSize: '14px', fontWeight: '600' }}>{reportNumber}</div>
          </div>
          <div>
            <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Rapor Tarihi</div>
            <div style={{ fontSize: '14px', fontWeight: '600' }}>{reportDate}</div>
          </div>
          <div>
            <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Değerlendirme Dönemi</div>
            <div style={{ fontSize: '14px', fontWeight: '600' }}>2025 Yılı</div>
          </div>
        </div>

        {/* Gizlilik Notu */}
        <div style={{
          textAlign: 'center',
          fontSize: '11px',
          color: '#64748b',
          marginTop: '24px',
          padding: '16px',
          borderTop: '1px solid rgba(255,255,255,0.1)'
        }}>
          Bu rapor gizli bilgiler içermektedir. İzinsiz kopyalanması veya dağıtılması yasaktır.
        </div>
      </div>

      {/* ===== İÇİNDEKİLER ===== */}
      <div className="page-break" style={{ padding: '64px', color: '#1e293b' }}>
        <h2 style={{
          fontSize: '28px',
          marginBottom: '48px',
          color: '#0f172a',
          borderBottom: '3px solid #10b981',
          paddingBottom: '16px'
        }}>
          İçindekiler
        </h2>

        <div style={{ fontSize: '15px', lineHeight: '2.5' }}>
          {[
            { num: '1', title: 'Yönetici Özeti', page: '3' },
            { num: '2', title: 'ESG Skor Analizi', page: '4' },
            { num: '3', title: 'Çevresel Performans', page: '5' },
            { num: '4', title: 'Sosyal Performans', page: '6' },
            { num: '5', title: 'Yönetişim Performans', page: '7' },
            { num: '6', title: 'İklim Riski Değerlendirmesi', page: '8' },
            { num: '7', title: 'Kaynak Tüketimi ve Trendler', page: '9' },
            { num: '8', title: 'Benchmark Karşılaştırması', page: '10' },
            { num: '9', title: 'Güçlü Yönler', page: '11' },
            { num: '10', title: 'İyileştirme Alanları ve Aksiyon Planı', page: '12' },
            { num: '11', title: 'Detaylı Parametre Listesi', page: '13' },
            { num: '12', title: 'Sonuç ve Öneriler', page: '14' },
            { num: '13', title: 'GRI/SASB/TCFD Standart İndeksi', page: '15' }
          ].map(item => (
            <div key={item.num} style={{
              display: 'flex',
              alignItems: 'center',
              borderBottom: '1px dashed #e2e8f0',
              padding: '8px 0'
            }}>
              <span style={{ width: '40px', fontWeight: '700', color: '#10b981' }}>{item.num}.</span>
              <span style={{ flex: 1 }}>{item.title}</span>
              <span style={{ color: '#94a3b8' }}>{item.page}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ===== 1. YÖNETİCİ ÖZETİ ===== */}
      <div className="page-break" style={{ padding: '48px', color: '#1e293b' }}>
        <h2 style={{
          fontSize: '24px',
          marginBottom: '32px',
          color: '#0f172a',
          borderLeft: '4px solid #10b981',
          paddingLeft: '16px'
        }}>
          1. Yönetici Özeti
        </h2>

        {/* KPI Kartları */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
          marginBottom: '32px'
        }}>
          {/* ESG Skor */}
          <div style={{
            padding: '20px',
            background: 'linear-gradient(135deg, #10b98115, #10b98105)',
            border: '1px solid #10b98140',
            borderRadius: '12px'
          }}>
            <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>ESG Skoru</div>
            <div style={{ fontSize: '9px', color: '#94a3b8', marginBottom: '8px' }}>GRI 2-1 | SASB IF-RE-000</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '32px', fontWeight: '700', color: '#10b981' }}>
                  {percentages.total}%
                </div>
                <div style={{
                  fontSize: '12px',
                  color: percentages.total > portfolioAvg ? '#10b981' : '#f59e0b',
                  fontWeight: '600'
                }}>
                  {percentages.total > portfolioAvg ? '↑' : '↓'}
                  {Math.abs(percentages.total - portfolioAvg).toFixed(1)}% portföye göre
                </div>
              </div>
              <div style={{ position: 'relative' }}>
                <ProgressRing value={percentages.total} color="#10b981" />
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  fontSize: '16px',
                  fontWeight: '700',
                  color: '#10b981'
                }}>
                  {totalLevel}
                </div>
              </div>
            </div>
          </div>

          {/* Elektrik */}
          {electricityStats && (
            <div style={{
              padding: '20px',
              background: 'linear-gradient(135deg, #f59e0b15, #f59e0b05)',
              border: '1px solid #f59e0b40',
              borderRadius: '12px'
            }}>
              <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Enerji Tüketimi</div>
              <div style={{ fontSize: '9px', color: '#94a3b8', marginBottom: '8px' }}>GRI 302-1 | SASB IF-RE-130a.1</div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#f59e0b' }}>
                {electricityStats.totalConsumptionMWh}
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>MWh/yıl</div>
              {electricityTrend.length > 1 && (
                <div style={{ marginTop: '8px' }}>
                  <MiniTrendChart data={electricityTrend} color="#f59e0b" />
                </div>
              )}
            </div>
          )}

          {/* Su */}
          {waterStats && (
            <div style={{
              padding: '20px',
              background: 'linear-gradient(135deg, #3b82f615, #3b82f605)',
              border: '1px solid #3b82f640',
              borderRadius: '12px'
            }}>
              <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Su Kullanımı</div>
              <div style={{ fontSize: '9px', color: '#94a3b8', marginBottom: '8px' }}>GRI 303-3 | SASB IF-RE-140a.1</div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#3b82f6' }}>
                {(waterStats.totalConsumption / 1000).toFixed(1)}k
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>m³/yıl</div>
              {waterTrend.length > 1 && (
                <div style={{ marginTop: '8px' }}>
                  <MiniTrendChart data={waterTrend} color="#3b82f6" />
                </div>
              )}
            </div>
          )}

          {/* Emisyon */}
          {emissionsStats && (
            <div style={{
              padding: '20px',
              background: 'linear-gradient(135deg, #8b5cf615, #8b5cf605)',
              border: '1px solid #8b5cf640',
              borderRadius: '12px'
            }}>
              <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Karbon Emisyonu</div>
              <div style={{ fontSize: '9px', color: '#94a3b8', marginBottom: '8px' }}>GRI 305-1,2 | TCFD Metrics</div>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#8b5cf6' }}>
                {parseFloat(emissionsStats.totalEmissions).toFixed(0)}
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>ton CO₂e/yıl</div>
              <div style={{
                marginTop: '8px',
                fontSize: '12px',
                color: emissionsStats.yoyChangePercent < 0 ? '#10b981' : '#ef4444',
                fontWeight: '600'
              }}>
                {emissionsStats.yoyChangePercent > 0 ? '↑' : '↓'}
                {Math.abs(emissionsStats.yoyChangePercent)}% yıllık
              </div>
            </div>
          )}
        </div>

        {/* ESG Radar ve Özet */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 2fr',
          gap: '24px'
        }}>
          {/* Radar Chart */}
          <div style={{
            padding: '24px',
            background: '#f8fafc',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '14px', fontWeight: '600', color: '#475569', marginBottom: '16px' }}>
              ESG Kategori Dağılımı
            </div>
            <RadarChart data={percentages} />
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '16px',
              marginTop: '16px',
              fontSize: '11px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ width: '12px', height: '3px', background: '#10b981', borderRadius: '2px' }} />
                <span style={{ color: '#64748b' }}>Bina</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <div style={{ width: '12px', height: '3px', background: '#94a3b8', borderRadius: '2px', borderStyle: 'dashed' }} />
                <span style={{ color: '#64748b' }}>Portföy Ort.</span>
              </div>
            </div>
          </div>

          {/* Özet Metin */}
          <div style={{
            padding: '24px',
            background: '#f8fafc',
            borderRadius: '12px',
            border: '1px solid #e2e8f0'
          }}>
            <h3 style={{ fontSize: '16px', margin: '0 0 16px 0', color: '#0f172a' }}>
              Değerlendirme Özeti
            </h3>
            <div style={{ lineHeight: '1.8', fontSize: '14px', color: '#475569' }}>
              <p style={{ margin: '0 0 12px 0' }}>
                <strong>{building.name}</strong>, gerçekleştirilen ESG değerlendirmesinde toplam
                <strong style={{ color: getScoreColor(percentages.total) }}> {percentages.total}%</strong> skor elde ederek
                <strong style={{ color: getLevelColor(totalLevel) }}> Seviye {totalLevel}</strong> performans göstermiştir.
              </p>
              <p style={{ margin: '0 0 12px 0' }}>
                Portföy ortalaması olan <strong>{portfolioAvg.toFixed(1)}%</strong> ile karşılaştırıldığında,
                bu bina {percentages.total > portfolioAvg
                  ? <span style={{ color: '#10b981', fontWeight: '600' }}>ortalamanın {(percentages.total - portfolioAvg).toFixed(1)} puan üzerinde</span>
                  : <span style={{ color: '#f59e0b', fontWeight: '600' }}>gelişim potansiyeline sahip</span>
                } bir konumdadır.
              </p>
              <p style={{ margin: '0' }}>
                Değerlendirme kapsamında <strong>252 ESG parametresi</strong> incelenmiş olup,
                <strong style={{ color: '#10b981' }}> {strengths.length} parametrede</strong> yüksek performans,
                <strong style={{ color: '#f59e0b' }}> {improvementAreas.length} parametrede</strong> ise iyileştirme fırsatı tespit edilmiştir.
              </p>
            </div>
          </div>
        </div>

        {/* Bina Profili */}
        <div style={{
          marginTop: '24px',
          padding: '24px',
          background: '#f1f5f9',
          borderRadius: '12px',
          border: '1px solid #cbd5e1'
        }}>
          <h3 style={{ fontSize: '16px', margin: '0 0 16px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>🏢</span> Bina Profili ve Genel Bilgiler
          </h3>
          <p style={{
            margin: 0,
            lineHeight: '1.9',
            fontSize: '14px',
            color: '#475569',
            textAlign: 'justify'
          }}>
            {getBuildingProfileText()}
          </p>
        </div>

        {/* Detaylı Genel Değerlendirme */}
        <div style={{
          marginTop: '24px',
          padding: '24px',
          background: 'linear-gradient(135deg, #0f172a05, #1e293b08)',
          borderRadius: '12px',
          border: '1px solid #e2e8f0'
        }}>
          <h3 style={{ fontSize: '16px', margin: '0 0 16px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>📋</span> Genel Değerlendirme
          </h3>
          <p style={{
            margin: 0,
            lineHeight: '1.9',
            fontSize: '14px',
            color: '#475569',
            textAlign: 'justify'
          }}>
            {getOverallAssessment()}
          </p>
        </div>

        {/* Kaynak Tüketimi Değerlendirmesi */}
        {(electricityStats || waterStats || emissionsStats) && (
          <div style={{
            marginTop: '24px',
            padding: '24px',
            background: '#f0fdf4',
            borderRadius: '12px',
            border: '1px solid #86efac'
          }}>
            <h3 style={{ fontSize: '16px', margin: '0 0 16px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '20px' }}>📊</span> Kaynak Tüketimi Değerlendirmesi
            </h3>
            <p style={{
              margin: 0,
              lineHeight: '1.9',
              fontSize: '14px',
              color: '#475569',
              textAlign: 'justify'
            }}>
              {getResourceAssessment()}
            </p>
          </div>
        )}

        {/* Değerlendirme Metodolojisi */}
        <div style={{
          marginTop: '24px',
          padding: '24px',
          background: '#f8fafc',
          borderRadius: '12px',
          border: '1px solid #e2e8f0'
        }}>
          <h3 style={{ fontSize: '16px', margin: '0 0 16px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>📐</span> Değerlendirme Metodolojisi
          </h3>
          <p style={{
            margin: 0,
            lineHeight: '1.9',
            fontSize: '14px',
            color: '#475569',
            textAlign: 'justify'
          }}>
            {getMethodologyText()}
          </p>
        </div>
      </div>

      {/* ===== 2. ESG SKOR ANALİZİ ===== */}
      <div className="page-break" style={{ padding: '48px', color: '#1e293b' }}>
        <h2 style={{
          fontSize: '24px',
          marginBottom: '32px',
          color: '#0f172a',
          borderLeft: '4px solid #10b981',
          paddingLeft: '16px'
        }}>
          2. ESG Skor Analizi
        </h2>

        {Object.entries(esgParameters).map(([sectionName, section]) => (
          <div key={sectionName} style={{
            marginBottom: '24px',
            padding: '24px',
            background: '#f8fafc',
            borderRadius: '12px',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: `${section.color}20`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px'
                }}>
                  {section.icon}
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', margin: 0, color: '#0f172a' }}>
                    {sectionName}
                  </h3>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    {scores[sectionName]} / {maxScores[sectionName]} puan
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{
                  fontSize: '36px',
                  fontWeight: '700',
                  color: getScoreColor(percentages[sectionName])
                }}>
                  {percentages[sectionName]}%
                </div>
                <div style={{
                  fontSize: '12px',
                  color: percentages[sectionName] > categoryAverages[sectionName] ? '#10b981' : '#f59e0b',
                  fontWeight: '600'
                }}>
                  Portföy Ort: {categoryAverages[sectionName].toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div style={{
              height: '12px',
              background: '#e2e8f0',
              borderRadius: '6px',
              overflow: 'hidden',
              position: 'relative'
            }}>
              <div style={{
                width: `${percentages[sectionName]}%`,
                height: '100%',
                background: getScoreColor(percentages[sectionName]),
                borderRadius: '6px'
              }} />
              {/* Portföy ortalaması işareti */}
              <div style={{
                position: 'absolute',
                left: `${categoryAverages[sectionName]}%`,
                top: 0,
                bottom: 0,
                width: '2px',
                background: '#475569'
              }} />
            </div>

            {/* Alt Kategoriler */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              marginTop: '16px',
              fontSize: '12px'
            }}>
              <div>
                <span style={{ color: '#64748b' }}>Seviye: </span>
                <span style={{ fontWeight: '600', color: getLevelColor(getScoreLevel(percentages[sectionName])) }}>
                  {getScoreLevel(percentages[sectionName])}
                </span>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Sıralama: </span>
                <span style={{ fontWeight: '600' }}>
                  {allBuildings.filter(b => calculateScores(b).percentages[sectionName] < percentages[sectionName]).length + 1}
                  /{allBuildings.length}
                </span>
              </div>
              <div>
                <span style={{ color: '#64748b' }}>Benchmark: </span>
                <span style={{
                  fontWeight: '600',
                  color: percentages[sectionName] >= benchmark.esg ? '#10b981' : '#f59e0b'
                }}>
                  {percentages[sectionName] >= benchmark.esg ? 'Üzerinde' : 'Altında'}
                </span>
              </div>
            </div>

            {/* Kategori Değerlendirmesi */}
            <div style={{
              marginTop: '16px',
              padding: '16px',
              background: 'white',
              borderRadius: '8px',
              border: '1px solid #e2e8f0'
            }}>
              <p style={{
                margin: 0,
                lineHeight: '1.8',
                fontSize: '13px',
                color: '#475569',
                textAlign: 'justify'
              }}>
                {getCategoryAssessment(sectionName)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* ===== 6. İKLİM RİSKİ DEĞERLENDİRMESİ ===== */}
      <div className="page-break" style={{ padding: '48px', color: '#1e293b' }}>
        <h2 style={{
          fontSize: '24px',
          marginBottom: '32px',
          color: '#0f172a',
          borderLeft: '4px solid #10b981',
          paddingLeft: '16px'
        }}>
          6. İklim Riski Değerlendirmesi
        </h2>

        {climateRisk ? (
          <>
            {/* Genel Risk Skoru */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 2fr',
              gap: '24px',
              marginBottom: '32px'
            }}>
              <div style={{
                padding: '32px',
                background: `linear-gradient(135deg, ${getRiskColor(climateRisk.overall)}15, ${getRiskColor(climateRisk.overall)}05)`,
                border: `2px solid ${getRiskColor(climateRisk.overall)}`,
                borderRadius: '16px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '12px' }}>
                  GENEL İKLİM RİSKİ
                </div>
                <div style={{
                  fontSize: '64px',
                  fontWeight: '700',
                  color: getRiskColor(climateRisk.overall),
                  lineHeight: '1'
                }}>
                  {climateRisk.overall}
                </div>
                <div style={{
                  marginTop: '12px',
                  padding: '8px 20px',
                  background: getRiskColor(climateRisk.overall),
                  color: 'white',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  display: 'inline-block'
                }}>
                  {getRiskLevel(climateRisk.overall)}
                </div>
              </div>

              <div style={{
                padding: '24px',
                background: '#f8fafc',
                borderRadius: '12px',
                border: '1px solid #e2e8f0'
              }}>
                <h3 style={{ fontSize: '16px', margin: '0 0 16px 0' }}>Risk Kategorileri</h3>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '12px'
                }}>
                  {Object.entries(climateRisk.risks || {}).map(([key, value]) => {
                    const labels = {
                      'flood-pluvial': 'Yağmur Seli',
                      'flood-river': 'Nehir Taşkını',
                      'flood-coastal': 'Kıyı Taşkını',
                      'water-stress': 'Su Stresi',
                      'drought': 'Kuraklık',
                      'heat-extreme': 'Aşırı Sıcak',
                      'cold-extreme': 'Aşırı Soğuk',
                      'wildfire': 'Orman Yangını',
                      'cyclone': 'Fırtına',
                      'composite': 'Bileşik Risk'
                    };

                    return (
                      <div key={key} style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 12px',
                        background: 'white',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0'
                      }}>
                        <span style={{ fontSize: '12px', color: '#475569' }}>
                          {labels[key] || key}
                        </span>
                        <span style={{
                          fontSize: '14px',
                          fontWeight: '700',
                          color: getRiskColor(value),
                          padding: '2px 8px',
                          background: `${getRiskColor(value)}15`,
                          borderRadius: '4px'
                        }}>
                          {value}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* İklim Riski Değerlendirme Metni */}
            <div style={{
              padding: '24px',
              background: 'linear-gradient(135deg, #fef3c715, #fef3c705)',
              borderRadius: '12px',
              border: '1px solid #fcd34d'
            }}>
              <h3 style={{ fontSize: '16px', margin: '0 0 16px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '20px' }}>🌍</span> İklim Riski Değerlendirmesi
              </h3>
              <p style={{
                margin: 0,
                lineHeight: '1.9',
                fontSize: '14px',
                color: '#475569',
                textAlign: 'justify'
              }}>
                {getClimateRiskAssessment()}
              </p>
            </div>
          </>
        ) : (
          <div style={{
            padding: '48px',
            textAlign: 'center',
            background: '#f8fafc',
            borderRadius: '12px',
            color: '#64748b'
          }}>
            İklim riski verisi bulunmamaktadır.
          </div>
        )}
      </div>

      {/* ===== 8. BENCHMARK KARŞILAŞTIRMASI ===== */}
      <div className="page-break" style={{ padding: '48px', color: '#1e293b' }}>
        <h2 style={{
          fontSize: '24px',
          marginBottom: '32px',
          color: '#0f172a',
          borderLeft: '4px solid #10b981',
          paddingLeft: '16px'
        }}>
          8. Benchmark Karşılaştırması
        </h2>

        <div style={{
          padding: '24px',
          background: '#f8fafc',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          marginBottom: '24px'
        }}>
          <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '16px' }}>
            Sektör: <strong style={{ color: '#0f172a' }}>{building.type}</strong>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                <th style={{ textAlign: 'left', padding: '12px 0' }}>Metrik</th>
                <th style={{ textAlign: 'center', padding: '12px 0' }}>Bu Bina</th>
                <th style={{ textAlign: 'center', padding: '12px 0' }}>Sektör Ort.</th>
                <th style={{ textAlign: 'center', padding: '12px 0' }}>Durum</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px 0' }}>ESG Skoru</td>
                <td style={{ textAlign: 'center', fontWeight: '600' }}>{percentages.total}%</td>
                <td style={{ textAlign: 'center', color: '#64748b' }}>{benchmark.esg}%</td>
                <td style={{ textAlign: 'center' }}>
                  <span style={{
                    padding: '4px 12px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: '600',
                    background: percentages.total >= benchmark.esg ? '#dcfce7' : '#fef3c7',
                    color: percentages.total >= benchmark.esg ? '#16a34a' : '#d97706'
                  }}>
                    {percentages.total >= benchmark.esg ? 'Üzerinde' : 'Altında'}
                  </span>
                </td>
              </tr>
              {electricityStats && (
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 0' }}>Enerji Yoğunluğu (kWh/m²)</td>
                  <td style={{ textAlign: 'center', fontWeight: '600' }}>
                    {(electricityStats.totalConsumption / building.area).toFixed(1)}
                  </td>
                  <td style={{ textAlign: 'center', color: '#64748b' }}>{benchmark.electricity}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      background: (electricityStats.totalConsumption / building.area) <= benchmark.electricity ? '#dcfce7' : '#fef3c7',
                      color: (electricityStats.totalConsumption / building.area) <= benchmark.electricity ? '#16a34a' : '#d97706'
                    }}>
                      {(electricityStats.totalConsumption / building.area) <= benchmark.electricity ? 'İyi' : 'Yüksek'}
                    </span>
                  </td>
                </tr>
              )}
              {waterStats && (
                <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 0' }}>Su Yoğunluğu (m³/m²)</td>
                  <td style={{ textAlign: 'center', fontWeight: '600' }}>
                    {(waterStats.totalConsumption / building.area).toFixed(2)}
                  </td>
                  <td style={{ textAlign: 'center', color: '#64748b' }}>{benchmark.water}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      background: (waterStats.totalConsumption / building.area) <= benchmark.water ? '#dcfce7' : '#fef3c7',
                      color: (waterStats.totalConsumption / building.area) <= benchmark.water ? '#16a34a' : '#d97706'
                    }}>
                      {(waterStats.totalConsumption / building.area) <= benchmark.water ? 'İyi' : 'Yüksek'}
                    </span>
                  </td>
                </tr>
              )}
              {emissionsStats && (
                <tr>
                  <td style={{ padding: '12px 0' }}>Karbon Yoğunluğu (kg CO₂/m²)</td>
                  <td style={{ textAlign: 'center', fontWeight: '600' }}>
                    {((parseFloat(emissionsStats.totalEmissions) * 1000) / building.area).toFixed(1)}
                  </td>
                  <td style={{ textAlign: 'center', color: '#64748b' }}>{benchmark.emissions}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '600',
                      background: ((parseFloat(emissionsStats.totalEmissions) * 1000) / building.area) <= benchmark.emissions ? '#dcfce7' : '#fef3c7',
                      color: ((parseFloat(emissionsStats.totalEmissions) * 1000) / building.area) <= benchmark.emissions ? '#16a34a' : '#d97706'
                    }}>
                      {((parseFloat(emissionsStats.totalEmissions) * 1000) / building.area) <= benchmark.emissions ? 'İyi' : 'Yüksek'}
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Benchmark Değerlendirme Metni */}
        <div style={{
          padding: '24px',
          background: 'linear-gradient(135deg, #0f172a05, #1e293b08)',
          borderRadius: '12px',
          border: '1px solid #e2e8f0'
        }}>
          <h3 style={{ fontSize: '16px', margin: '0 0 16px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>📈</span> Karşılaştırmalı Analiz Değerlendirmesi
          </h3>
          <p style={{
            margin: 0,
            lineHeight: '1.9',
            fontSize: '14px',
            color: '#475569',
            textAlign: 'justify'
          }}>
            {getBenchmarkAssessment()}
          </p>
        </div>
      </div>

      {/* ===== 9. GÜÇLÜ YÖNLER ===== */}
      <div className="page-break" style={{ padding: '48px', color: '#1e293b' }}>
        <h2 style={{
          fontSize: '24px',
          marginBottom: '32px',
          color: '#0f172a',
          borderLeft: '4px solid #10b981',
          paddingLeft: '16px'
        }}>
          9. Güçlü Yönler
        </h2>

        {/* Güçlü Yönler Değerlendirme Metni */}
        <div style={{
          padding: '24px',
          background: '#f0fdf4',
          borderRadius: '12px',
          border: '1px solid #86efac',
          marginBottom: '24px'
        }}>
          <h3 style={{ fontSize: '16px', margin: '0 0 16px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>💪</span> Güçlü Yönler Analizi
          </h3>
          <p style={{
            margin: 0,
            lineHeight: '1.9',
            fontSize: '14px',
            color: '#475569',
            textAlign: 'justify'
          }}>
            {getStrengthsAssessment()}
          </p>
        </div>

        {strengths.length > 0 ? (
          <div style={{ display: 'grid', gap: '12px' }}>
            {strengths.slice(0, 12).map((item, idx) => (
              <div key={idx} style={{
                padding: '16px 20px',
                background: '#f0fdf4',
                border: '1px solid #86efac',
                borderRadius: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: '#10b981',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    fontWeight: '700'
                  }}>
                    {idx + 1}
                  </div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                      {item.section} • {item.code}
                    </div>
                  </div>
                </div>
                <div style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: '#10b981'
                }}>
                  {item.percentage.toFixed(0)}%
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            padding: '48px',
            background: '#f8fafc',
            borderRadius: '12px',
            textAlign: 'center',
            color: '#64748b'
          }}>
            Henüz yüksek performans gösteren parametre bulunmamaktadır.
          </div>
        )}
      </div>

      {/* ===== 10. İYİLEŞTİRME ALANLARI VE AKSİYON PLANI ===== */}
      <div className="page-break" style={{ padding: '48px', color: '#1e293b' }}>
        <h2 style={{
          fontSize: '24px',
          marginBottom: '32px',
          color: '#0f172a',
          borderLeft: '4px solid #f59e0b',
          paddingLeft: '16px'
        }}>
          10. İyileştirme Alanları ve Aksiyon Planı
        </h2>

        {/* İyileştirme Alanları Değerlendirme Metni */}
        <div style={{
          padding: '24px',
          background: '#fffbeb',
          borderRadius: '12px',
          border: '1px solid #fcd34d',
          marginBottom: '24px'
        }}>
          <h3 style={{ fontSize: '16px', margin: '0 0 16px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>⚠️</span> İyileştirme Alanları Analizi
          </h3>
          <p style={{
            margin: 0,
            lineHeight: '1.9',
            fontSize: '14px',
            color: '#475569',
            textAlign: 'justify'
          }}>
            {getImprovementAssessment()}
          </p>
        </div>

        {improvementAreas.length > 0 ? (
          <div style={{ display: 'grid', gap: '16px' }}>
            {improvementAreas.slice(0, 10).map((item, idx) => (
              <div key={idx} style={{
                padding: '20px',
                background: '#fffbeb',
                border: '1px solid #fcd34d',
                borderRadius: '12px'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <div style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      background: item.priority === 'high' ? '#ef4444' : '#f59e0b',
                      color: 'white',
                      fontSize: '11px',
                      fontWeight: '600'
                    }}>
                      {item.priority === 'high' ? 'Yüksek' : 'Orta'}
                    </div>
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: '600', color: '#0f172a' }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                        {item.section} • {item.code}
                      </div>
                    </div>
                  </div>
                  <div style={{
                    fontSize: '20px',
                    fontWeight: '700',
                    color: '#f59e0b'
                  }}>
                    {item.percentage.toFixed(0)}%
                  </div>
                </div>

                <div style={{
                  padding: '12px 16px',
                  background: 'rgba(255,255,255,0.7)',
                  borderRadius: '8px',
                  fontSize: '13px',
                  color: '#57534e'
                }}>
                  <strong style={{ color: '#0f172a' }}>Önerilen Aksiyon:</strong> Bu parametrede performansı artırmak için
                  ilgili standartlara uyum sağlanmalı, gerekli belgelendirmeler tamamlanmalı ve düzenli izleme sistemleri kurulmalıdır.
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            padding: '48px',
            background: '#f0fdf4',
            borderRadius: '12px',
            textAlign: 'center',
            color: '#10b981',
            border: '1px solid #86efac'
          }}>
            Tüm parametrelerde yeterli performans gösterilmektedir.
          </div>
        )}
      </div>

      {/* ===== 11. DETAYLI PARAMETRE LİSTESİ ===== */}
      <div className="page-break" style={{ padding: '48px', color: '#1e293b' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px'
        }}>
          <h2 style={{
            fontSize: '24px',
            margin: 0,
            color: '#0f172a',
            borderLeft: '4px solid #10b981',
            paddingLeft: '16px'
          }}>
            11. Detaylı Parametre Listesi
          </h2>
          <button
            onClick={() => setShowAllParams(!showAllParams)}
            className="no-print"
            style={{
              padding: '10px 20px',
              background: '#e2e8f0',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: '600',
              color: '#475569'
            }}
          >
            {showAllParams ? 'Gizle' : 'Tümünü Göster'}
          </button>
        </div>

        {showAllParams && (
          <div style={{
            overflowX: 'auto',
            border: '1px solid #e2e8f0',
            borderRadius: '12px'
          }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '13px'
            }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  <th style={{ padding: '14px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', fontWeight: '600' }}>Kategori</th>
                  <th style={{ padding: '14px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', fontWeight: '600' }}>Kod</th>
                  <th style={{ padding: '14px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', fontWeight: '600' }}>Parametre</th>
                  <th style={{ padding: '14px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', fontWeight: '600' }}>Skor</th>
                  <th style={{ padding: '14px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', fontWeight: '600' }}>Maks</th>
                  <th style={{ padding: '14px', textAlign: 'center', borderBottom: '2px solid #e2e8f0', fontWeight: '600' }}>%</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(esgParameters).map(([sectionName, section]) =>
                  Object.values(section.categories).map(params =>
                    params.map((param, idx) => {
                      const value = building.scores && building.scores[param.code];
                      const options = param.options || [];
                      const selectedOption = options.find(o => o.value === value);
                      const score = selectedOption ? selectedOption.score : 0;
                      const percentage = (score / param.maxScore) * 100;

                      return (
                        <tr key={param.code} style={{
                          borderBottom: '1px solid #f1f5f9',
                          background: idx % 2 === 0 ? 'white' : '#fafafa'
                        }}>
                          <td style={{ padding: '12px 14px', color: section.color, fontWeight: '600' }}>
                            {sectionName.charAt(0)}
                          </td>
                          <td style={{ padding: '12px 14px', color: '#64748b', fontFamily: 'monospace', fontSize: '12px' }}>
                            {param.code}
                          </td>
                          <td style={{ padding: '12px 14px', color: '#0f172a' }}>
                            {param.name}
                          </td>
                          <td style={{ padding: '12px 14px', textAlign: 'center', fontWeight: '600' }}>
                            {score}
                          </td>
                          <td style={{ padding: '12px 14px', textAlign: 'center', color: '#64748b' }}>
                            {param.maxScore}
                          </td>
                          <td style={{
                            padding: '12px 14px',
                            textAlign: 'center',
                            fontWeight: '700',
                            color: getScoreColor(percentage)
                          }}>
                            {percentage.toFixed(0)}%
                          </td>
                        </tr>
                      );
                    })
                  )
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ===== 12. SONUÇ VE ÖNERİLER ===== */}
      <div className="page-break" style={{ padding: '48px', color: '#1e293b' }}>
        <h2 style={{
          fontSize: '24px',
          marginBottom: '32px',
          color: '#0f172a',
          borderLeft: '4px solid #10b981',
          paddingLeft: '16px'
        }}>
          12. Sonuç ve Öneriler
        </h2>

        {/* Sonuç Değerlendirmesi */}
        <div style={{
          padding: '32px',
          background: 'linear-gradient(135deg, #0f172a08, #1e293b05)',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          marginBottom: '24px'
        }}>
          <h3 style={{ fontSize: '18px', margin: '0 0 20px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px' }}>📝</span> Genel Sonuç
          </h3>
          <p style={{
            margin: 0,
            lineHeight: '2',
            fontSize: '15px',
            color: '#475569',
            textAlign: 'justify'
          }}>
            {conclusion}
          </p>
        </div>

        {/* Kısa Vadeli Öneriler (0-6 Ay) */}
        {shortTermRecommendations.length > 0 && (
          <div style={{
            padding: '32px',
            background: 'linear-gradient(135deg, #dcfce7, #f0fdf4)',
            borderRadius: '16px',
            border: '1px solid #86efac',
            marginBottom: '24px'
          }}>
            <h3 style={{ fontSize: '18px', margin: '0 0 8px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '24px' }}>⚡</span> Kısa Vadeli Aksiyonlar
              <span style={{
                fontSize: '12px',
                fontWeight: '500',
                color: '#059669',
                background: '#d1fae5',
                padding: '4px 12px',
                borderRadius: '20px',
                marginLeft: 'auto'
              }}>
                0-6 Ay
              </span>
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 20px 0' }}>
              Hızlı kazanım sağlayacak, düşük-orta eforla uygulanabilir iyileştirmeler
            </p>
            <div style={{ display: 'grid', gap: '12px' }}>
              {shortTermRecommendations.map((rec, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px',
                  padding: '16px',
                  background: 'white',
                  borderRadius: '10px',
                  border: '1px solid #86efac'
                }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    fontWeight: '700',
                    flexShrink: 0
                  }}>
                    {idx + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: '600',
                        color: rec.area === 'Çevresel' ? '#059669' : rec.area === 'Sosyal' ? '#7c3aed' : rec.area === 'Yönetişim' ? '#d97706' : '#dc2626',
                        background: rec.area === 'Çevresel' ? '#d1fae5' : rec.area === 'Sosyal' ? '#ede9fe' : rec.area === 'Yönetişim' ? '#fef3c7' : '#fee2e2',
                        padding: '2px 8px',
                        borderRadius: '4px'
                      }}>
                        {rec.area}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#0f172a', fontWeight: '500', lineHeight: '1.5' }}>
                      {rec.action}
                    </p>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#64748b' }}>
                      <span>
                        <strong style={{ color: '#0f172a' }}>Etki:</strong>{' '}
                        <span style={{
                          color: rec.impact === 'Çok Yüksek' ? '#059669' : rec.impact === 'Yüksek' ? '#10b981' : '#f59e0b',
                          fontWeight: '600'
                        }}>{rec.impact}</span>
                      </span>
                      <span>
                        <strong style={{ color: '#0f172a' }}>Efor:</strong>{' '}
                        <span style={{
                          color: rec.effort === 'Düşük' ? '#10b981' : rec.effort === 'Orta' ? '#f59e0b' : '#ef4444',
                          fontWeight: '600'
                        }}>{rec.effort}</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Orta Vadeli Öneriler (6-18 Ay) */}
        {mediumTermRecommendations.length > 0 && (
          <div style={{
            padding: '32px',
            background: 'linear-gradient(135deg, #e0f2fe, #f0f9ff)',
            borderRadius: '16px',
            border: '1px solid #7dd3fc',
            marginBottom: '24px'
          }}>
            <h3 style={{ fontSize: '18px', margin: '0 0 8px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '24px' }}>📊</span> Orta Vadeli Aksiyonlar
              <span style={{
                fontSize: '12px',
                fontWeight: '500',
                color: '#0369a1',
                background: '#bae6fd',
                padding: '4px 12px',
                borderRadius: '20px',
                marginLeft: 'auto'
              }}>
                6-18 Ay
              </span>
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 20px 0' }}>
              Yapısal iyileştirmeler ve sistem entegrasyonları gerektiren projeler
            </p>
            <div style={{ display: 'grid', gap: '12px' }}>
              {mediumTermRecommendations.map((rec, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px',
                  padding: '16px',
                  background: 'white',
                  borderRadius: '10px',
                  border: '1px solid #7dd3fc'
                }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #3b82f6, #0ea5e9)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    fontWeight: '700',
                    flexShrink: 0
                  }}>
                    {idx + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: '600',
                        color: rec.area === 'Çevresel' ? '#059669' : rec.area === 'Sosyal' ? '#7c3aed' : rec.area === 'Yönetişim' ? '#d97706' : rec.area === 'İklim Riski' ? '#dc2626' : '#0369a1',
                        background: rec.area === 'Çevresel' ? '#d1fae5' : rec.area === 'Sosyal' ? '#ede9fe' : rec.area === 'Yönetişim' ? '#fef3c7' : rec.area === 'İklim Riski' ? '#fee2e2' : '#e0f2fe',
                        padding: '2px 8px',
                        borderRadius: '4px'
                      }}>
                        {rec.area}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#0f172a', fontWeight: '500', lineHeight: '1.5' }}>
                      {rec.action}
                    </p>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#64748b' }}>
                      <span>
                        <strong style={{ color: '#0f172a' }}>Etki:</strong>{' '}
                        <span style={{
                          color: rec.impact === 'Çok Yüksek' ? '#059669' : rec.impact === 'Yüksek' ? '#10b981' : '#f59e0b',
                          fontWeight: '600'
                        }}>{rec.impact}</span>
                      </span>
                      <span>
                        <strong style={{ color: '#0f172a' }}>Efor:</strong>{' '}
                        <span style={{
                          color: rec.effort === 'Düşük' ? '#10b981' : rec.effort === 'Orta' ? '#f59e0b' : '#ef4444',
                          fontWeight: '600'
                        }}>{rec.effort}</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Uzun Vadeli Öneriler (18+ Ay) */}
        {longTermRecommendations.length > 0 && (
          <div style={{
            padding: '32px',
            background: 'linear-gradient(135deg, #f3e8ff, #faf5ff)',
            borderRadius: '16px',
            border: '1px solid #d8b4fe',
            marginBottom: '24px'
          }}>
            <h3 style={{ fontSize: '18px', margin: '0 0 8px 0', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '24px' }}>🚀</span> Uzun Vadeli Stratejik Yatırımlar
              <span style={{
                fontSize: '12px',
                fontWeight: '500',
                color: '#7c3aed',
                background: '#e9d5ff',
                padding: '4px 12px',
                borderRadius: '20px',
                marginLeft: 'auto'
              }}>
                18+ Ay
              </span>
            </h3>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 20px 0' }}>
              Dönüşümsel projeler ve uzun vadeli sürdürülebilirlik hedeflerine yönelik yatırımlar
            </p>
            <div style={{ display: 'grid', gap: '12px' }}>
              {longTermRecommendations.map((rec, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px',
                  padding: '16px',
                  background: 'white',
                  borderRadius: '10px',
                  border: '1px solid #d8b4fe'
                }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    fontWeight: '700',
                    flexShrink: 0
                  }}>
                    {idx + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: '600',
                        color: rec.area === 'Çevresel' ? '#059669' : rec.area === 'Sosyal' ? '#7c3aed' : rec.area === 'Yönetişim' ? '#d97706' : '#dc2626',
                        background: rec.area === 'Çevresel' ? '#d1fae5' : rec.area === 'Sosyal' ? '#ede9fe' : rec.area === 'Yönetişim' ? '#fef3c7' : '#fee2e2',
                        padding: '2px 8px',
                        borderRadius: '4px'
                      }}>
                        {rec.area}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#0f172a', fontWeight: '500', lineHeight: '1.5' }}>
                      {rec.action}
                    </p>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: '#64748b' }}>
                      <span>
                        <strong style={{ color: '#0f172a' }}>Etki:</strong>{' '}
                        <span style={{
                          color: rec.impact === 'Çok Yüksek' ? '#059669' : rec.impact === 'Yüksek' ? '#10b981' : '#f59e0b',
                          fontWeight: '600'
                        }}>{rec.impact}</span>
                      </span>
                      <span>
                        <strong style={{ color: '#0f172a' }}>Efor:</strong>{' '}
                        <span style={{
                          color: rec.effort === 'Düşük' ? '#10b981' : rec.effort === 'Orta' ? '#f59e0b' : '#ef4444',
                          fontWeight: '600'
                        }}>{rec.effort}</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Öneri Özet Tablosu */}
        <div style={{
          padding: '24px',
          background: '#f8fafc',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          marginBottom: '24px'
        }}>
          <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a', margin: '0 0 16px 0' }}>
            📋 Aksiyon Planı Özeti
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            <div style={{ textAlign: 'center', padding: '16px', background: '#d1fae5', borderRadius: '10px' }}>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#059669' }}>{shortTermRecommendations.length}</div>
              <div style={{ fontSize: '12px', color: '#065f46', fontWeight: '500' }}>Kısa Vadeli Aksiyon</div>
              <div style={{ fontSize: '11px', color: '#064e3b', marginTop: '4px' }}>0-6 Ay</div>
            </div>
            <div style={{ textAlign: 'center', padding: '16px', background: '#bae6fd', borderRadius: '10px' }}>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#0369a1' }}>{mediumTermRecommendations.length}</div>
              <div style={{ fontSize: '12px', color: '#075985', fontWeight: '500' }}>Orta Vadeli Aksiyon</div>
              <div style={{ fontSize: '11px', color: '#0c4a6e', marginTop: '4px' }}>6-18 Ay</div>
            </div>
            <div style={{ textAlign: 'center', padding: '16px', background: '#e9d5ff', borderRadius: '10px' }}>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#7c3aed' }}>{longTermRecommendations.length}</div>
              <div style={{ fontSize: '12px', color: '#6b21a8', fontWeight: '500' }}>Uzun Vadeli Aksiyon</div>
              <div style={{ fontSize: '11px', color: '#581c87', marginTop: '4px' }}>18+ Ay</div>
            </div>
          </div>
        </div>

        {/* Kapanış Notu */}
        <div style={{
          marginTop: '32px',
          padding: '24px',
          background: '#f8fafc',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
          textAlign: 'center'
        }}>
          <p style={{
            margin: 0,
            fontSize: '14px',
            color: '#64748b',
            lineHeight: '1.8'
          }}>
            Bu rapor, {building.name} için kapsamlı bir ESG değerlendirmesi sunmaktadır.
            Önerilen iyileştirme alanlarına odaklanılması halinde, binanın ESG performansının
            önemli ölçüde artırılması ve sürdürülebilirlik hedeflerine ulaşılması mümkündür.
            Detaylı aksiyon planları ve uygulama desteği için ESG Platform ekibiyle iletişime geçebilirsiniz.
          </p>
        </div>
      </div>

      {/* ===== 13. STANDART İNDEKSİ ===== */}
      <div className="page-break" style={{ padding: '48px', color: '#1e293b' }}>
        <h2 style={{
          fontSize: '24px',
          marginBottom: '32px',
          color: '#0f172a',
          borderLeft: '4px solid #10b981',
          paddingLeft: '16px'
        }}>
          13. GRI / SASB / TCFD Standart İndeksi
        </h2>

        <p style={{ marginBottom: '24px', color: '#475569', fontSize: '13px' }}>
          Bu rapor aşağıdaki uluslararası sürdürülebilirlik raporlama standartlarına uygun olarak hazırlanmıştır.
        </p>

        {/* GRI İndeksi */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{
            fontSize: '16px',
            marginBottom: '16px',
            color: '#166534',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{
              padding: '4px 12px',
              background: '#dcfce7',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: '600'
            }}>GRI</span>
            Global Reporting Initiative Standards 2021
          </h3>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '12px'
          }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>GRI Kodu</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>Gösterge</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>Rapor Bölümü</th>
              </tr>
            </thead>
            <tbody>
              {[
                { code: 'GRI 2-1', desc: 'Organizasyonel detaylar', section: 'Kapak, Bölüm 1' },
                { code: 'GRI 2-3', desc: 'Raporlama dönemi, sıklığı ve iletişim', section: 'Kapak' },
                { code: 'GRI 3-1', desc: 'Önemli konuların belirleme süreci', section: 'Metodoloji' },
                { code: 'GRI 302-1', desc: 'Kuruluş içi enerji tüketimi', section: 'Bölüm 3, 7' },
                { code: 'GRI 302-3', desc: 'Enerji yoğunluğu', section: 'Bölüm 7, 8' },
                { code: 'GRI 303-3', desc: 'Su çekimi', section: 'Bölüm 3, 7' },
                { code: 'GRI 305-1', desc: 'Doğrudan GHG emisyonları (Scope 1)', section: 'Bölüm 3' },
                { code: 'GRI 305-2', desc: 'Dolaylı GHG emisyonları (Scope 2)', section: 'Bölüm 3' },
                { code: 'GRI 305-4', desc: 'GHG emisyon yoğunluğu', section: 'Bölüm 7, 8' },
                { code: 'GRI 403-1', desc: 'İş sağlığı ve güvenliği yönetim sistemi', section: 'Bölüm 4' }
              ].map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '10px 12px', fontWeight: '600', color: '#166534' }}>{item.code}</td>
                  <td style={{ padding: '10px 12px', color: '#475569' }}>{item.desc}</td>
                  <td style={{ padding: '10px 12px', color: '#64748b' }}>{item.section}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* SASB İndeksi */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={{
            fontSize: '16px',
            marginBottom: '16px',
            color: '#92400e',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{
              padding: '4px 12px',
              background: '#fef3c7',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: '600'
            }}>SASB</span>
            Real Estate Sector Standard (IF-RE)
          </h3>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '12px'
          }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>SASB Kodu</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>Metrik</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>Rapor Bölümü</th>
              </tr>
            </thead>
            <tbody>
              {[
                { code: 'IF-RE-130a.1', desc: 'Enerji tüketimi verisi', section: 'Bölüm 3, 7' },
                { code: 'IF-RE-130a.2', desc: 'Like-for-like enerji değişimi', section: 'Bölüm 7' },
                { code: 'IF-RE-130a.3', desc: 'Yeşil bina sertifikalı alan', section: 'Bölüm 8' },
                { code: 'IF-RE-140a.1', desc: 'Su çekimi verisi', section: 'Bölüm 3, 7' },
                { code: 'IF-RE-140a.2', desc: 'Like-for-like su değişimi', section: 'Bölüm 7' },
                { code: 'IF-RE-140a.4', desc: 'Su stresi bölgelerindeki varlıklar', section: 'Bölüm 6' },
                { code: 'IF-RE-450a.1', desc: 'Sel riski altındaki varlıklar', section: 'Bölüm 6' }
              ].map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '10px 12px', fontWeight: '600', color: '#92400e' }}>{item.code}</td>
                  <td style={{ padding: '10px 12px', color: '#475569' }}>{item.desc}</td>
                  <td style={{ padding: '10px 12px', color: '#64748b' }}>{item.section}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* TCFD İndeksi */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{
            fontSize: '16px',
            marginBottom: '16px',
            color: '#6d28d9',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{
              padding: '4px 12px',
              background: '#ede9fe',
              borderRadius: '4px',
              fontSize: '12px',
              fontWeight: '600'
            }}>TCFD</span>
            Task Force on Climate-related Financial Disclosures
          </h3>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '12px'
          }}>
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>TCFD Sütunu</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>Öneri</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>Rapor Bölümü</th>
              </tr>
            </thead>
            <tbody>
              {[
                { pillar: 'Governance', desc: 'Yönetim kurulu ve üst yönetim gözetimi', section: 'Bölüm 5' },
                { pillar: 'Strategy', desc: 'İklim riskleri ve fırsatları', section: 'Bölüm 6, 10' },
                { pillar: 'Risk Management', desc: 'Risk belirleme ve değerlendirme süreçleri', section: 'Bölüm 6' },
                { pillar: 'Metrics & Targets', desc: 'İklim metrikleri ve hedefler', section: 'Bölüm 3, 6, 7' }
              ].map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '10px 12px', fontWeight: '600', color: '#6d28d9' }}>{item.pillar}</td>
                  <td style={{ padding: '10px 12px', color: '#475569' }}>{item.desc}</td>
                  <td style={{ padding: '10px 12px', color: '#64748b' }}>{item.section}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Disclaimer */}
        <div style={{
          marginTop: '32px',
          padding: '16px',
          background: '#f8fafc',
          borderRadius: '8px',
          fontSize: '11px',
          color: '#64748b',
          borderLeft: '3px solid #94a3b8'
        }}>
          <strong>Not:</strong> Bu rapor, belirtilen standartlara referans vermekte olup, tam standart uyumluluğu için bağımsız güvence denetimi önerilmektedir.
          Scope 3 emisyonları tahmine dayalıdır. Standartların en güncel versiyonları için ilgili kuruluşların resmi web sitelerini ziyaret ediniz.
        </div>
      </div>

      {/* ===== FOOTER ===== */}
      <div style={{
        padding: '48px',
        borderTop: '2px solid #e2e8f0',
        textAlign: 'center',
        color: '#94a3b8',
        fontSize: '12px'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '16px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #10b981, #8b5cf6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '12px',
            fontWeight: '700'
          }}>
            ESG
          </div>
          <span style={{ fontWeight: '600', color: '#475569' }}>ESG Platform</span>
        </div>
        <p style={{ margin: '0 0 8px 0' }}>
          Bu rapor ESG Platform tarafından otomatik olarak oluşturulmuştur.
        </p>
        <p style={{ margin: '0 0 8px 0' }}>
          Rapor kapsamında 252 ESG parametresi değerlendirilmiştir.
        </p>
        <p style={{ margin: '16px 0 0 0', fontSize: '11px', color: '#cbd5e1' }}>
          Rapor No: {reportNumber} | Oluşturulma Tarihi: {reportDate}
        </p>
      </div>

      {/* Print Stilleri */}
      <style>{`
        @media print {
          .no-print {
            display: none !important;
          }
          .page-break {
            page-break-after: always;
          }
          @page {
            margin: 1.5cm;
            size: A4;
          }
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>
    </div>
  );
};

export default ReportView;
