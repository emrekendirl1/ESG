/**
 * ESG Skorlama Motoru v2.0
 *
 * Gerçek dünya ESG standartlarına dayalı kapsamlı hesaplama algoritması
 *
 * Referans Standartlar:
 * - GRESB (Global Real Estate Sustainability Benchmark)
 * - MSCI ESG Ratings Methodology
 * - EU Taxonomy for Sustainable Activities
 * - CRREM (Carbon Risk Real Estate Monitor)
 * - TCFD (Task Force on Climate-related Financial Disclosures)
 * - ISO 14001 (Çevre Yönetimi)
 * - ISO 45001 (İş Sağlığı ve Güvenliği)
 *
 * Algoritma Bileşenleri:
 * 1. Bölüm Ağırlıklandırma (GRESB bazlı)
 * 2. Kategori Materyalite Ağırlıkları (Bina tipine göre)
 * 3. Öncelik Çarpanları (Yüksek/Orta/Düşük)
 * 4. Kritik Parametre Ceza Sistemi
 * 5. Sertifika & Üstün Performans Bonusu
 * 6. Veri Kalitesi Güven Ayarlaması
 * 7. Risk-Ayarlı Puanlama
 * 8. Normalize 0-100 Skor Çıktısı
 */

import { esgParameters } from '../constants/esgData';

// ============================================================
// 1. BÖLÜM AĞIRLIKLARI (GRESB 2024 Methodology bazlı)
// ============================================================
// GRESB: E=~35%, S=~20%, G=~15%, Management=~30%
// Biz Management'ı G altına dahil ediyoruz
const SECTION_WEIGHTS = {
  'ÇEVRESEL': 0.40,   // Çevresel (%40) - İklim aciliyeti + EU Taxonomy
  'SOSYAL': 0.30,      // Sosyal (%30) - S pillar + sağlık/güvenlik
  'YÖNETİŞİM': 0.30   // Yönetişim (%30) - G pillar + yönetim kalitesi
};

// ============================================================
// 2. KATEGORİ MATERYALİTE AĞIRLIKLARI
// ============================================================
// Her bina tipi için farklı materyalite ağırlıkları
// Toplam her bölüm içinde 1.0'a normalize edilir
// Kaynak: SASB Materiality Map + GRESB Aspect Weightings

const CATEGORY_WEIGHTS = {
  'ÇEVRESEL': {
    '1. Enerji Performansı': 0.20,
    '2. Yenilenebilir Enerji': 0.10,
    '3. Karbon Emisyonları': 0.15,
    '4. Su Yönetimi': 0.08,
    '5. Atık Yönetimi': 0.06,
    '6. Arazi ve Çevre Kalitesi': 0.08,
    '7. Fiziksel İklim Riskleri': 0.10,
    '8. Geçiş Riskleri': 0.08,
    '9. Yeşil Bina Sertifikaları': 0.06,
    '10. Yapı Malzemeleri': 0.03,
    '11. Ulaşım Erişilebilirliği': 0.04,
    '12. Akıllı Bina Sistemleri': 0.02
  },
  'SOSYAL': {
    '1. Sağlık ve Güvenlik': 0.18,
    '2. Erişilebilirlik': 0.10,
    '3. Kullanıcı Konforu': 0.10,
    '4. Çalışan Hakları ve İş Gücü': 0.12,
    '5. Toplum Etkisi': 0.08,
    '6. Kiracı İlişkileri': 0.12,
    '7. Güvenlik Sistemleri': 0.08,
    '8. Acil Durum Hazırlığı': 0.10,
    '9. Sosyal Altyapı Erişimi': 0.04,
    '10. Sosyal Konut ve Kapsayıcılık': 0.03,
    '11. Sağlık ve Refah Olanakları': 0.03,
    '12. Dijital ve Sosyal Bağlantı': 0.02
  },
  'YÖNETİŞİM': {
    '1. Mülkiyet ve Tapu Durumu': 0.16,
    '2. Kurumsal Yapı ve Sahiplik': 0.10,
    '3. Sözleşme ve Hukuki Yönetim': 0.12,
    '4. Yasal Uyum ve İzinler': 0.14,
    '5. Şeffaflık ve Raporlama': 0.10,
    '6. Risk Yönetimi': 0.10,
    '7. Etik ve Anti-Korupsiyon': 0.08,
    '8. Veri Güvenliği ve Gizlilik': 0.06,
    '9. Tedarikçi ve Paydaş Yönetimi': 0.04,
    '10. İç Kontrol ve Denetim': 0.04,
    '11. Mülk Yönetimi Kalitesi': 0.04,
    '12. Sürdürülebilirlik Yönetişimi': 0.02
  }
};

// ============================================================
// 3. BİNA TİPİNE GÖRE MATERYALİTE MATRİSİ
// ============================================================
// Bina tipine göre kategori ağırlıklarını modifiye eden çarpanlar
// 1.0 = standart, >1.0 = daha önemli, <1.0 = daha az önemli

const BUILDING_TYPE_MODIFIERS = {
  'Ofis': {
    '1. Enerji Performansı': 1.2,
    '3. Karbon Emisyonları': 1.1,
    '3. Kullanıcı Konforu': 1.3,
    '6. Kiracı İlişkileri': 1.2,
    '12. Akıllı Bina Sistemleri': 1.3,
    '11. Mülk Yönetimi Kalitesi': 1.2
  },
  'Konut': {
    '2. Erişilebilirlik': 1.3,
    '3. Kullanıcı Konforu': 1.2,
    '10. Sosyal Konut ve Kapsayıcılık': 1.5,
    '11. Sağlık ve Refah Olanakları': 1.3,
    '9. Sosyal Altyapı Erişimi': 1.3,
    '11. Ulaşım Erişilebilirliği': 1.2
  },
  'AVM': {
    '1. Enerji Performansı': 1.3,
    '5. Atık Yönetimi': 1.4,
    '1. Sağlık ve Güvenlik': 1.2,
    '7. Güvenlik Sistemleri': 1.3,
    '11. Ulaşım Erişilebilirliği': 1.2,
    '6. Kiracı İlişkileri': 1.3
  },
  'Otel': {
    '4. Su Yönetimi': 1.4,
    '5. Atık Yönetimi': 1.3,
    '3. Kullanıcı Konforu': 1.3,
    '1. Sağlık ve Güvenlik': 1.2,
    '9. Yeşil Bina Sertifikaları': 1.2,
    '11. Sağlık ve Refah Olanakları': 1.3
  },
  'Hastane': {
    '1. Sağlık ve Güvenlik': 1.5,
    '8. Acil Durum Hazırlığı': 1.5,
    '2. Erişilebilirlik': 1.4,
    '4. Su Yönetimi': 1.3,
    '5. Atık Yönetimi': 1.4,
    '12. Akıllı Bina Sistemleri': 1.2,
    '8. Veri Güvenliği ve Gizlilik': 1.3
  },
  'Okul': {
    '1. Sağlık ve Güvenlik': 1.4,
    '8. Acil Durum Hazırlığı': 1.3,
    '2. Erişilebilirlik': 1.3,
    '3. Kullanıcı Konforu': 1.2,
    '9. Sosyal Altyapı Erişimi': 1.2,
    '4. Çalışan Hakları ve İş Gücü': 1.2
  },
  'Fabrika': {
    '3. Karbon Emisyonları': 1.5,
    '5. Atık Yönetimi': 1.5,
    '6. Arazi ve Çevre Kalitesi': 1.4,
    '4. Çalışan Hakları ve İş Gücü': 1.4,
    '1. Sağlık ve Güvenlik': 1.3,
    '4. Yasal Uyum ve İzinler': 1.3,
    '8. Geçiş Riskleri': 1.3
  },
  'Depo': {
    '1. Enerji Performansı': 1.1,
    '7. Fiziksel İklim Riskleri': 1.3,
    '7. Güvenlik Sistemleri': 1.2,
    '5. Atık Yönetimi': 1.2,
    '6. Arazi ve Çevre Kalitesi': 1.2
  },
  'Kamu': {
    '2. Erişilebilirlik': 1.4,
    '5. Şeffaflık ve Raporlama': 1.4,
    '7. Etik ve Anti-Korupsiyon': 1.4,
    '4. Yasal Uyum ve İzinler': 1.3,
    '1. Sağlık ve Güvenlik': 1.2,
    '12. Sürdürülebilirlik Yönetişimi': 1.3
  },
  'Karma': {} // Standart ağırlıklar
};

// ============================================================
// 4. ÖNCELİK ÇARPANLARI
// ============================================================
const PRIORITY_MULTIPLIERS = {
  'Yüksek': 1.5,
  'Orta': 1.0,
  'Düşük': 0.7
};

// ============================================================
// 5. KRİTİK PARAMETRELER (Sıfır tolerans / ceza uygulanan)
// ============================================================
// Bu parametreler en düşük skor alırsa toplam skora ceza uygulanır
// Kaynak: Türk mevzuatı zorunlu gereksinimler + uluslararası minimum standartlar

const CRITICAL_PARAMETERS = {
  // Çevresel - Kritik
  'ENV-P01': { penalty: 0.03, reason: 'Sel riski yüksek - fiziksel risk' },
  'ENV-P09': { penalty: 0.03, reason: 'Deprem riski yüksek - fiziksel risk' },
  'ENV-L05': { penalty: 0.04, reason: 'Asbest varlığı - sağlık riski' },
  'ENV-T05': { penalty: 0.03, reason: 'Stranded asset riski' },

  // Sosyal - Kritik
  'SOC-HS01': { penalty: 0.03, reason: 'İSG belgesi eksik - yasal zorunluluk' },
  'SOC-HS02': { penalty: 0.03, reason: 'Yangın güvenlik raporu eksik' },
  'SOC-HS03': { penalty: 0.02, reason: 'Acil çıkış yetersiz' },
  'SOC-HS04': { penalty: 0.02, reason: 'Yangın algılama sistemi yetersiz' },
  'SOC-HS05': { penalty: 0.02, reason: 'Yangın söndürme sistemi yetersiz' },
  'SOC-AC01': { penalty: 0.02, reason: 'Engelli erişim yetersiz - yasal zorunluluk' },
  'SOC-LB04': { penalty: 0.04, reason: 'Çocuk işçi politikası eksik' },

  // Yönetişim - Kritik
  'GOV-OW01': { penalty: 0.04, reason: 'Tapu durumu sorunlu' },
  'GOV-OW04': { penalty: 0.03, reason: 'İskan belgesi eksik' },
  'GOV-OW05': { penalty: 0.03, reason: 'İmar uyumu sorunu' },
  'GOV-LC01': { penalty: 0.03, reason: 'Yapı ruhsatı eksik' },
  'GOV-LC05': { penalty: 0.02, reason: 'İSG belgeleri eksik' },
  'GOV-LC06': { penalty: 0.02, reason: 'Yangın güvenlik raporu eksik' },
  'GOV-DP01': { penalty: 0.02, reason: 'KVKK uyumu yetersiz - yasal zorunluluk' },
  'GOV-CT03': { penalty: 0.02, reason: 'Çok sayıda aktif dava' },
  'GOV-CS03': { penalty: 0.02, reason: 'Offshore yapı kullanımı yaygın' },
  'GOV-ET02': { penalty: 0.02, reason: 'Anti-rüşvet politikası eksik' }
};

// ============================================================
// 6. SERTİFİKA & ÜSTÜN PERFORMANS BONUSLARI
// ============================================================

const CERTIFICATION_BONUS = {
  // Yeşil bina sertifikaları (kümülatif değil, en yüksek alınır)
  'ENV-S01': { // LEED
    'Platinum': 0.05, 'Gold': 0.03, 'Silver': 0.02, 'Certified': 0.01
  },
  'ENV-S02': { // BREEAM
    'Outstanding': 0.05, 'Excellent': 0.03, 'Very Good': 0.02, 'Good': 0.01
  },
  'ENV-S03': { // ÇEDBİK
    'Platinum': 0.04, 'Gold': 0.02, 'Silver': 0.01
  },
  'ENV-S06': { // WELL
    'Platinum': 0.03, 'Gold': 0.02, 'Silver': 0.01
  }
};

// ESG Raporlama bonusu
const REPORTING_BONUS = {
  'GOV-TR03': { 'Kapsamlı': 0.02, 'Temel': 0.01 },
  'GOV-TR06': { 'Aktif': 0.02, 'Planlama': 0.01 },
  'GOV-SG03': { 'SBTi Onaylı': 0.02, 'Ölçülebilir': 0.01 }
};

// ============================================================
// 7. VERİ KALİTESİ GÜVEN KATSAYıSI
// ============================================================
// Doluluk oranına göre güven düzeltmesi
// Eksik veri = belirsizlik = skor cezası
const getDataQualityFactor = (completionPct) => {
  if (completionPct >= 90) return 1.00;  // Tam güven
  if (completionPct >= 75) return 0.95;  // Yüksek güven
  if (completionPct >= 60) return 0.88;  // Orta güven
  if (completionPct >= 40) return 0.78;  // Düşük güven
  if (completionPct >= 20) return 0.65;  // Çok düşük güven
  return 0.50;                           // Minimal veri
};

// ============================================================
// 8. BİNA YAŞI DÜZELTMESİ
// ============================================================
// Eski binalar için bazı parametrelerde beklenti ayarlaması
const getBuildingAgeAdjustment = (year) => {
  const age = new Date().getFullYear() - (year || 2000);
  if (age <= 5) return 1.0;     // Yeni bina - tam beklenti
  if (age <= 15) return 0.98;   // Modern bina
  if (age <= 30) return 0.95;   // Orta yaşlı
  if (age <= 50) return 0.92;   // Eski bina
  return 0.88;                   // Çok eski bina
};

// ============================================================
// ANA HESAPLAMA FONKSİYONU
// ============================================================

/**
 * Parametre koduna göre skor değerini bulur
 */
const getScoreFromValue = (code, value) => {
  for (const section of Object.values(esgParameters)) {
    for (const params of Object.values(section.categories)) {
      const param = params.find(p => p.code === code);
      if (param) {
        const opt = param.options.find(o => o.value === value);
        return opt ? opt.score : 0;
      }
    }
  }
  return 0;
};

/**
 * Parametre bilgisini bulur
 */
const findParam = (code) => {
  for (const [sectionName, section] of Object.entries(esgParameters)) {
    for (const [catName, params] of Object.entries(section.categories)) {
      const param = params.find(p => p.code === code);
      if (param) return { param, section: sectionName, category: catName };
    }
  }
  return null;
};

/**
 * Kapsamlı ESG Skorlama
 *
 * @param {Object} building - Bina objesi
 * @returns {Object} Detaylı skor raporu
 */
export const calculateESGScore = (building) => {
  const scores = building.scores || {};
  const buildingType = building.type || 'Karma';
  const buildingYear = building.year || 2000;
  const typeModifiers = BUILDING_TYPE_MODIFIERS[buildingType] || {};

  // --- Sonuç yapısı ---
  const result = {
    // Genel
    overallScore: 0,
    overallGrade: '',
    overallColor: '',

    // Bölüm skorları
    sections: {},

    // Kategori detayları
    categories: {},

    // Parametre detayları
    parameters: {},

    // Bonuslar ve cezalar
    bonuses: [],
    penalties: [],
    totalBonus: 0,
    totalPenalty: 0,

    // Veri kalitesi
    dataQuality: {
      totalParams: 0,
      filledParams: 0,
      completionPct: 0,
      qualityFactor: 1.0,
      confidenceLevel: ''
    },

    // Benchmark
    benchmark: {
      grade: '',
      percentile: 0,
      level: ''
    },

    // İyileştirme önerileri
    improvements: [],

    // Meta
    methodology: 'ESG Scoring Engine v2.0',
    calculatedAt: new Date().toISOString(),
    buildingType,
    buildingYear
  };

  // ============================================================
  // ADIM 1: Tüm parametreleri tara ve puanla
  // ============================================================
  let totalParams = 0;
  let filledParams = 0;

  Object.entries(esgParameters).forEach(([sectionName, section]) => {
    result.sections[sectionName] = {
      rawScore: 0,
      maxRawScore: 0,
      weightedScore: 0,
      weight: SECTION_WEIGHTS[sectionName],
      percentage: 0,
      grade: '',
      color: section.color,
      icon: section.icon,
      filledCount: 0,
      totalCount: 0
    };

    Object.entries(section.categories).forEach(([catName, params]) => {
      const catKey = `${sectionName}::${catName}`;
      const baseWeight = CATEGORY_WEIGHTS[sectionName]?.[catName] || 0.05;
      const typeModifier = typeModifiers[catName] || 1.0;
      const effectiveWeight = baseWeight * typeModifier;

      result.categories[catKey] = {
        name: catName,
        section: sectionName,
        baseWeight,
        typeModifier,
        effectiveWeight,
        rawScore: 0,
        maxRawScore: 0,
        weightedScore: 0,
        percentage: 0,
        grade: '',
        filledCount: 0,
        totalCount: params.length,
        params: []
      };

      params.forEach(param => {
        totalParams++;
        const value = scores[param.code];
        const isFilled = !!value;
        if (isFilled) filledParams++;

        const rawScore = isFilled ? getScoreFromValue(param.code, value) : 0;
        const maxScore = param.maxScore;
        const priorityMultiplier = PRIORITY_MULTIPLIERS[param.priority] || 1.0;
        const weightedMax = maxScore * priorityMultiplier;
        const weightedScore = rawScore * priorityMultiplier;
        const normalizedScore = maxScore > 0 ? (rawScore / maxScore) * 100 : 0;

        const paramResult = {
          code: param.code,
          name: param.name,
          priority: param.priority,
          value: value || null,
          rawScore,
          maxScore,
          priorityMultiplier,
          weightedScore,
          weightedMax,
          normalizedScore,
          isFilled,
          isCritical: !!CRITICAL_PARAMETERS[param.code]
        };

        result.parameters[param.code] = paramResult;
        result.categories[catKey].params.push(paramResult);

        // Kategori toplamları
        result.categories[catKey].rawScore += weightedScore;
        result.categories[catKey].maxRawScore += weightedMax;
        if (isFilled) result.categories[catKey].filledCount++;

        // Bölüm toplamları
        result.sections[sectionName].rawScore += weightedScore;
        result.sections[sectionName].maxRawScore += weightedMax;
        if (isFilled) result.sections[sectionName].filledCount++;
        result.sections[sectionName].totalCount++;
      });

      // Kategori yüzde
      const cat = result.categories[catKey];
      cat.percentage = cat.maxRawScore > 0
        ? Math.round((cat.rawScore / cat.maxRawScore) * 100)
        : 0;
      cat.grade = getGrade(cat.percentage);
    });

    // Bölüm yüzde
    const sec = result.sections[sectionName];
    sec.percentage = sec.maxRawScore > 0
      ? Math.round((sec.rawScore / sec.maxRawScore) * 100)
      : 0;
    sec.grade = getGrade(sec.percentage);
    sec.color = section.color;
  });

  // ============================================================
  // ADIM 2: Veri kalitesi hesapla
  // ============================================================
  result.dataQuality.totalParams = totalParams;
  result.dataQuality.filledParams = filledParams;
  result.dataQuality.completionPct = totalParams > 0
    ? Math.round((filledParams / totalParams) * 100) : 0;
  result.dataQuality.qualityFactor = getDataQualityFactor(result.dataQuality.completionPct);
  result.dataQuality.confidenceLevel = getConfidenceLevel(result.dataQuality.completionPct);

  // ============================================================
  // ADIM 3: Ağırlıklı bölüm skorlarını hesapla
  // ============================================================
  // Kategori ağırlıklarını bina tipine göre normalize et
  Object.entries(result.sections).forEach(([sectionName, sec]) => {
    let totalCatWeight = 0;

    // Efektif ağırlık toplamını hesapla
    Object.entries(result.categories).forEach(([catKey, cat]) => {
      if (cat.section === sectionName) {
        totalCatWeight += cat.effectiveWeight;
      }
    });

    // Kategori katkılarını hesapla
    let sectionWeightedPct = 0;
    Object.entries(result.categories).forEach(([catKey, cat]) => {
      if (cat.section === sectionName) {
        const normalizedCatWeight = totalCatWeight > 0
          ? cat.effectiveWeight / totalCatWeight : 0;
        cat.weightedScore = cat.percentage * normalizedCatWeight;
        sectionWeightedPct += cat.weightedScore;
      }
    });

    sec.weightedScore = Math.round(sectionWeightedPct);
    sec.percentage = sec.weightedScore; // Ağırlıklı yüzde
  });

  // ============================================================
  // ADIM 4: Genel skoru hesapla (bölüm ağırlıklı)
  // ============================================================
  let rawOverall = 0;
  Object.entries(result.sections).forEach(([sectionName, sec]) => {
    rawOverall += sec.weightedScore * SECTION_WEIGHTS[sectionName];
  });

  // ============================================================
  // ADIM 5: Bonusları hesapla
  // ============================================================
  let totalBonus = 0;

  // Sertifika bonusları (en yüksek sertifika alınır, kümülatif değil)
  let bestCertBonus = 0;
  let bestCertName = '';
  Object.entries(CERTIFICATION_BONUS).forEach(([code, bonusMap]) => {
    const value = scores[code];
    if (value && bonusMap[value]) {
      if (bonusMap[value] > bestCertBonus) {
        bestCertBonus = bonusMap[value];
        bestCertName = `${code} (${value})`;
      }
    }
  });
  if (bestCertBonus > 0) {
    totalBonus += bestCertBonus;
    result.bonuses.push({
      type: 'Yeşil Bina Sertifikası',
      source: bestCertName,
      bonus: bestCertBonus,
      description: `${bestCertName} sertifikası bonusu`
    });
  }

  // Raporlama bonusları
  Object.entries(REPORTING_BONUS).forEach(([code, bonusMap]) => {
    const value = scores[code];
    if (value && bonusMap[value]) {
      totalBonus += bonusMap[value];
      result.bonuses.push({
        type: 'ESG Raporlama',
        source: `${code} (${value})`,
        bonus: bonusMap[value],
        description: `${value} ESG raporlama bonusu`
      });
    }
  });

  // Yenilenebilir enerji oranı yüksekse bonus
  const renewableValue = scores['ENV-R06'];
  if (renewableValue === '%70-100') {
    totalBonus += 0.02;
    result.bonuses.push({
      type: 'Yenilenebilir Enerji',
      source: 'ENV-R06',
      bonus: 0.02,
      description: 'Yenilenebilir enerji oranı %70+ bonusu'
    });
  }

  // Net sıfır taahhüdü bonusu
  const netZero = scores['GOV-SG05'];
  if (netZero === '2030') {
    totalBonus += 0.01;
    result.bonuses.push({
      type: 'Net Sıfır Taahhüdü',
      source: 'GOV-SG05',
      bonus: 0.01,
      description: '2030 net sıfır karbon taahhüdü bonusu'
    });
  }

  result.totalBonus = totalBonus;

  // ============================================================
  // ADIM 6: Cezaları hesapla
  // ============================================================
  let totalPenalty = 0;

  Object.entries(CRITICAL_PARAMETERS).forEach(([code, critInfo]) => {
    const value = scores[code];
    const paramInfo = findParam(code);
    if (!paramInfo) return;

    const { param } = paramInfo;
    if (value) {
      const score = getScoreFromValue(code, value);
      // En düşük skor ise ceza uygula
      const minScore = Math.min(...param.options.map(o => o.score));
      if (score === minScore) {
        totalPenalty += critInfo.penalty;
        result.penalties.push({
          code,
          name: param.name,
          penalty: critInfo.penalty,
          reason: critInfo.reason,
          value
        });
      }
    } else {
      // Kritik parametre boşsa yarım ceza
      totalPenalty += critInfo.penalty * 0.5;
      result.penalties.push({
        code,
        name: param.name,
        penalty: critInfo.penalty * 0.5,
        reason: `${critInfo.reason} (veri eksik)`,
        value: 'BOŞ'
      });
    }
  });

  result.totalPenalty = totalPenalty;

  // ============================================================
  // ADIM 7: Final skoru hesapla
  // ============================================================
  const ageAdjustment = getBuildingAgeAdjustment(buildingYear);

  // Raw skor + bonus - penalty
  let finalScore = rawOverall + (totalBonus * 100) - (totalPenalty * 100);

  // Veri kalitesi düzeltmesi
  finalScore = finalScore * result.dataQuality.qualityFactor;

  // Yaş düzeltmesi (sadece çevresel teknik parametrelere etki eder, minimal)
  finalScore = finalScore * (0.5 + 0.5 * ageAdjustment);

  // 0-100 aralığına sınırla
  finalScore = Math.max(0, Math.min(100, Math.round(finalScore)));

  result.overallScore = finalScore;
  result.overallGrade = getGrade(finalScore);
  result.overallColor = getGradeColor(finalScore);

  // ============================================================
  // ADIM 8: Benchmark belirle
  // ============================================================
  result.benchmark = calculateBenchmark(finalScore, result.dataQuality.completionPct);

  // ============================================================
  // ADIM 9: İyileştirme önerileri oluştur
  // ============================================================
  result.improvements = generateImprovements(result, buildingType);

  // ============================================================
  // ADIM 10: Skor detayları
  // ============================================================
  result.scoreBreakdown = {
    rawWeightedScore: Math.round(rawOverall * 10) / 10,
    bonusPoints: Math.round(totalBonus * 100 * 10) / 10,
    penaltyPoints: Math.round(totalPenalty * 100 * 10) / 10,
    dataQualityFactor: result.dataQuality.qualityFactor,
    ageAdjustment,
    finalScore
  };

  return result;
};

// ============================================================
// YARDIMCI FONKSİYONLAR
// ============================================================

/**
 * Not (A+ ~ F) hesapla
 * GRESB 5-star rating + MSCI AAA-CCC modeli birleşimi
 */
function getGrade(score) {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B+';
  if (score >= 60) return 'B';
  if (score >= 50) return 'C+';
  if (score >= 40) return 'C';
  if (score >= 30) return 'D';
  if (score >= 20) return 'E';
  return 'F';
}

/**
 * Not rengini belirle
 */
function getGradeColor(score) {
  if (score >= 80) return '#10b981'; // Yeşil
  if (score >= 60) return '#22c55e'; // Açık yeşil
  if (score >= 40) return '#eab308'; // Sarı
  if (score >= 20) return '#f97316'; // Turuncu
  return '#ef4444'; // Kırmızı
}

/**
 * Güven seviyesi metni
 */
function getConfidenceLevel(completionPct) {
  if (completionPct >= 90) return 'Çok Yüksek';
  if (completionPct >= 75) return 'Yüksek';
  if (completionPct >= 60) return 'Orta';
  if (completionPct >= 40) return 'Düşük';
  if (completionPct >= 20) return 'Çok Düşük';
  return 'Yetersiz Veri';
}

/**
 * Benchmark hesapla (GRESB star rating benzeri)
 */
function calculateBenchmark(score, completionPct) {
  // GRESB yıldız sistemi: 1-5 yıldız
  let stars = 1;
  if (score >= 80) stars = 5;
  else if (score >= 60) stars = 4;
  else if (score >= 40) stars = 3;
  else if (score >= 20) stars = 2;

  // Tahmini percentile (GRESB global benchmark bazlı)
  let percentile = 0;
  if (score >= 85) percentile = 95;
  else if (score >= 75) percentile = 80;
  else if (score >= 65) percentile = 65;
  else if (score >= 55) percentile = 50;
  else if (score >= 45) percentile = 35;
  else if (score >= 35) percentile = 20;
  else if (score >= 25) percentile = 10;
  else percentile = 5;

  // MSCI benzeri rating
  let msciRating = '';
  if (score >= 85) msciRating = 'AAA';
  else if (score >= 75) msciRating = 'AA';
  else if (score >= 65) msciRating = 'A';
  else if (score >= 55) msciRating = 'BBB';
  else if (score >= 45) msciRating = 'BB';
  else if (score >= 35) msciRating = 'B';
  else if (score >= 25) msciRating = 'CCC';
  else msciRating = 'CC';

  // EU Taxonomy uyum tahmini
  let taxonomyAlignment = 'Uyumsuz';
  if (score >= 75) taxonomyAlignment = 'Büyük Ölçüde Uyumlu';
  else if (score >= 60) taxonomyAlignment = 'Kısmen Uyumlu';
  else if (score >= 45) taxonomyAlignment = 'Geçiş Sürecinde';

  // Seviye açıklaması
  let level = '';
  if (score >= 80) level = 'Lider';
  else if (score >= 60) level = 'İyi Performans';
  else if (score >= 40) level = 'Orta Performans';
  else if (score >= 20) level = 'Gelişme Gerekli';
  else level = 'Kritik';

  return {
    stars,
    percentile,
    msciRating,
    taxonomyAlignment,
    level,
    grade: getGrade(score)
  };
}

/**
 * İyileştirme önerileri oluştur
 */
function generateImprovements(result, buildingType) {
  const improvements = [];

  // 1. En düşük performanslı kategorileri bul
  const catEntries = Object.entries(result.categories)
    .filter(([, cat]) => cat.filledCount > 0)
    .sort((a, b) => a[1].percentage - b[1].percentage);

  // En kötü 3 kategori
  catEntries.slice(0, 3).forEach(([catKey, cat]) => {
    if (cat.percentage < 60) {
      improvements.push({
        type: 'category',
        priority: 'Yüksek',
        category: cat.name,
        section: cat.section,
        currentScore: cat.percentage,
        potentialGain: Math.min(20, 80 - cat.percentage),
        description: `"${cat.name}" kategorisinde performans düşük (${cat.percentage}%). Bu kategorideki parametrelerin iyileştirilmesi toplam skoru önemli ölçüde artırabilir.`
      });
    }
  });

  // 2. Yüksek öncelikli ama düşük puanlı parametreler
  Object.entries(result.parameters)
    .filter(([, p]) => p.isFilled && p.priority === 'Yüksek' && p.normalizedScore < 50)
    .sort((a, b) => a[1].normalizedScore - b[1].normalizedScore)
    .slice(0, 5)
    .forEach(([code, param]) => {
      improvements.push({
        type: 'parameter',
        priority: 'Yüksek',
        code,
        name: param.name,
        currentScore: param.rawScore,
        maxScore: param.maxScore,
        normalizedScore: Math.round(param.normalizedScore),
        potentialGain: param.maxScore - param.rawScore,
        description: `"${param.name}" parametresi yüksek öncelikli ancak düşük skor almış (${param.rawScore}/${param.maxScore}).`
      });
    });

  // 3. Eksik kritik parametreler
  Object.entries(CRITICAL_PARAMETERS)
    .filter(([code]) => !result.parameters[code]?.isFilled)
    .slice(0, 5)
    .forEach(([code, critInfo]) => {
      const paramInfo = findParam(code);
      if (paramInfo) {
        improvements.push({
          type: 'missing_critical',
          priority: 'Kritik',
          code,
          name: paramInfo.param.name,
          penalty: critInfo.penalty,
          description: `"${paramInfo.param.name}" kritik parametresi eksik. Doldurulması cezayı kaldırabilir.`
        });
      }
    });

  // 4. Sertifika önerisi
  const hasAnyCert = ['ENV-S01', 'ENV-S02', 'ENV-S03', 'ENV-S04', 'ENV-S06']
    .some(code => {
      const val = result.parameters[code]?.value;
      return val && val !== 'Yok';
    });
  if (!hasAnyCert && result.overallScore >= 40) {
    improvements.push({
      type: 'certification',
      priority: 'Orta',
      description: 'Yeşil bina sertifikası alınması (LEED, BREEAM, ÇEDBİK) genel skoru %3-5 artırabilir ve piyasa değerini yükseltir.'
    });
  }

  // 5. Veri tamamlama önerisi
  if (result.dataQuality.completionPct < 75) {
    improvements.push({
      type: 'data_completion',
      priority: 'Yüksek',
      currentCompletion: result.dataQuality.completionPct,
      description: `Veri doluluk oranı %${result.dataQuality.completionPct}. %75 üzerine çıkması güven katsayısını ve dolayısıyla genel skoru artırır.`
    });
  }

  // Öncelik sırasına göre sırala
  const priorityOrder = { 'Kritik': 0, 'Yüksek': 1, 'Orta': 2, 'Düşük': 3 };
  improvements.sort((a, b) => (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3));

  return improvements.slice(0, 10); // En fazla 10 öneri
}

// ============================================================
// EXPORT: Yardımcı fonksiyonlar
// ============================================================

/**
 * İki bina arasında karşılaştırma yapar
 */
export const compareBuildings = (building1, building2) => {
  const score1 = calculateESGScore(building1);
  const score2 = calculateESGScore(building2);

  return {
    building1: { name: building1.name, score: score1 },
    building2: { name: building2.name, score: score2 },
    difference: score1.overallScore - score2.overallScore,
    sectionComparison: {
      'ÇEVRESEL': {
        b1: score1.sections['ÇEVRESEL'].percentage,
        b2: score2.sections['ÇEVRESEL'].percentage
      },
      'SOSYAL': {
        b1: score1.sections['SOSYAL'].percentage,
        b2: score2.sections['SOSYAL'].percentage
      },
      'YÖNETİŞİM': {
        b1: score1.sections['YÖNETİŞİM'].percentage,
        b2: score2.sections['YÖNETİŞİM'].percentage
      }
    }
  };
};

/**
 * Portföy düzeyinde ESG analizi
 */
export const analyzePortfolio = (buildings) => {
  if (!buildings || buildings.length === 0) return null;

  const scores = buildings.map(b => ({
    building: b,
    esg: calculateESGScore(b)
  }));

  const overallScores = scores.map(s => s.esg.overallScore);
  const avg = Math.round(overallScores.reduce((a, b) => a + b, 0) / overallScores.length);
  const min = Math.min(...overallScores);
  const max = Math.max(...overallScores);

  // Bölüm ortalamaları
  const sectionAvgs = {};
  ['ÇEVRESEL', 'SOSYAL', 'YÖNETİŞİM'].forEach(section => {
    const pcts = scores.map(s => s.esg.sections[section].percentage);
    sectionAvgs[section] = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
  });

  // Risk dağılımı
  const gradeDistribution = {};
  scores.forEach(s => {
    const grade = s.esg.overallGrade;
    gradeDistribution[grade] = (gradeDistribution[grade] || 0) + 1;
  });

  return {
    buildingCount: buildings.length,
    averageScore: avg,
    averageGrade: getGrade(avg),
    minScore: min,
    maxScore: max,
    sectionAverages: sectionAvgs,
    gradeDistribution,
    benchmark: calculateBenchmark(avg, 100),
    buildings: scores.map(s => ({
      id: s.building.id,
      name: s.building.name,
      type: s.building.type,
      score: s.esg.overallScore,
      grade: s.esg.overallGrade,
      dataCompletion: s.esg.dataQuality.completionPct
    })).sort((a, b) => b.score - a.score)
  };
};

/**
 * ESG not rengini döndürür
 */
export const getESGScoreColor = (score) => getGradeColor(score);

/**
 * ESG notunu döndürür
 */
export const getESGGrade = (score) => getGrade(score);

/**
 * GRESB yıldız hesapla
 */
export const getGRESBStars = (score) => {
  if (score >= 80) return 5;
  if (score >= 60) return 4;
  if (score >= 40) return 3;
  if (score >= 20) return 2;
  return 1;
};

/**
 * Bölüm ağırlıklarını döndürür (UI gösterimi için)
 */
export const getSectionWeights = () => ({ ...SECTION_WEIGHTS });

/**
 * Kategori ağırlıklarını döndürür (UI gösterimi için)
 */
export const getCategoryWeights = (sectionName) => {
  return { ...(CATEGORY_WEIGHTS[sectionName] || {}) };
};

/**
 * Öncelik çarpanlarını döndürür (UI gösterimi için)
 */
export const getPriorityMultipliers = () => ({ ...PRIORITY_MULTIPLIERS });

export default calculateESGScore;
