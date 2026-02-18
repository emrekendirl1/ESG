/**
 * ESG Parametre Demo Verisi Üretici
 * Tüm 252 parametre için rastgele ama gerçekçi değerler üretir
 */

import { esgParameters } from '../constants/esgData';

/**
 * Belirli bir parametre için rastgele değer seç
 */
const getRandomOption = (options, buildingType, paramCode) => {
  if (!options || options.length === 0) return null;

  // Bina tipine göre ağırlıklı seçim yap
  // Yeni binalar daha iyi skorlar alır
  const weights = {
    'Ofis': { good: 0.6, medium: 0.3, poor: 0.1 },
    'Konut': { good: 0.4, medium: 0.4, poor: 0.2 },
    'AVM': { good: 0.5, medium: 0.35, poor: 0.15 },
    'Otel': { good: 0.55, medium: 0.3, poor: 0.15 },
    'Hastane': { good: 0.7, medium: 0.25, poor: 0.05 },
    'Okul': { good: 0.45, medium: 0.4, poor: 0.15 },
    'Fabrika': { good: 0.35, medium: 0.4, poor: 0.25 },
    'Depo': { good: 0.3, medium: 0.4, poor: 0.3 }
  };

  const weight = weights[buildingType] || { good: 0.4, medium: 0.4, poor: 0.2 };
  const rand = Math.random();

  // Options'ı skora göre sırala (en yüksek skorlu en başta)
  const sortedOptions = [...options].sort((a, b) => (b.score || 0) - (a.score || 0));

  if (sortedOptions.length === 1) {
    return sortedOptions[0].value;
  }

  if (sortedOptions.length === 2) {
    return rand < weight.good + weight.medium ? sortedOptions[0].value : sortedOptions[1].value;
  }

  // 3+ seçenek için
  const goodCount = Math.ceil(sortedOptions.length * 0.33);
  const mediumCount = Math.ceil(sortedOptions.length * 0.34);

  if (rand < weight.good) {
    // En iyi seçeneklerden biri
    const idx = Math.floor(Math.random() * goodCount);
    return sortedOptions[idx].value;
  } else if (rand < weight.good + weight.medium) {
    // Orta seçeneklerden biri
    const idx = goodCount + Math.floor(Math.random() * mediumCount);
    return sortedOptions[Math.min(idx, sortedOptions.length - 1)].value;
  } else {
    // Düşük seçeneklerden biri
    const idx = sortedOptions.length - 1 - Math.floor(Math.random() * (sortedOptions.length - goodCount - mediumCount + 1));
    return sortedOptions[Math.max(0, idx)].value;
  }
};

/**
 * Bina için tüm ESG parametrelerinin demo değerlerini üret
 */
export const generateBuildingParameterData = (building) => {
  const scores = {};
  const buildingType = building.type || 'Ofis';

  // Tüm sectionları döngüle
  Object.entries(esgParameters).forEach(([sectionName, sectionData]) => {
    if (!sectionData.categories) return;

    // Her kategoriyi döngüle
    Object.entries(sectionData.categories).forEach(([categoryName, params]) => {
      if (!Array.isArray(params)) return;

      // Her parametreyi döngüle
      params.forEach(param => {
        if (param.options && param.options.length > 0) {
          const value = getRandomOption(param.options, buildingType, param.code);
          if (value) {
            scores[param.code] = value;
          }
        }
      });
    });
  });

  return scores;
};

/**
 * Mevcut binaların eksik parametre verilerini tamamla
 */
export const ensureParameterData = (building) => {
  if (!building) return building;

  const existingScores = building.scores || {};
  const generatedScores = generateBuildingParameterData(building);

  // Sadece eksik olanları ekle, mevcut değerleri koru
  const mergedScores = { ...generatedScores, ...existingScores };

  return {
    ...building,
    scores: mergedScores
  };
};

/**
 * Tüm binalar için parametre verilerini güncelle
 */
export const ensureAllBuildingsHaveParameterData = (buildings) => {
  return buildings.map(building => ensureParameterData(building));
};

/**
 * Belirli bir parametre için skor hesapla
 */
export const getParameterScore = (paramCode, value) => {
  // Tüm sectionları ara
  for (const [sectionName, sectionData] of Object.entries(esgParameters)) {
    if (!sectionData.categories) continue;

    for (const [categoryName, params] of Object.entries(sectionData.categories)) {
      if (!Array.isArray(params)) continue;

      const param = params.find(p => p.code === paramCode);
      if (param && param.options) {
        const option = param.options.find(o => o.value === value);
        if (option) {
          return {
            score: option.score || 0,
            maxScore: param.maxScore || 0,
            percentage: param.maxScore ? Math.round((option.score / param.maxScore) * 100) : 0
          };
        }
      }
    }
  }

  return { score: 0, maxScore: 0, percentage: 0 };
};

export default {
  generateBuildingParameterData,
  ensureParameterData,
  ensureAllBuildingsHaveParameterData,
  getParameterScore
};
