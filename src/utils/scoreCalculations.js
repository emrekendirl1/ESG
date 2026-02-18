import { esgParameters, buildingTypes } from '../constants/esgData';
import { calculateESGScore, analyzePortfolio as _analyzePortfolio } from './esgScoringEngine';

/**
 * Parametre koduna göre değerden skor hesaplar
 * @param {string} code - Parametre kodu (örn: "ENV-E01")
 * @param {string} value - Seçilen değer
 * @returns {number} - Hesaplanan skor
 */
export const getScoreFromValue = (code, value) => {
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
 * Parametre kodu hakkında bilgi döndürür
 * @param {string} code - Parametre kodu
 * @returns {Object|null} - Parametre bilgisi
 */
export const getParamInfo = (code) => {
  for (const [sectionName, section] of Object.entries(esgParameters)) {
    for (const params of Object.values(section.categories)) {
      const param = params.find(p => p.code === code);
      if (param) {
        return { param, section: sectionName, color: section.color };
      }
    }
  }
  return null;
};

/**
 * Bina için toplam skorları hesaplar
 * @param {Object} building - Bina objesi
 * @returns {Object} - Skor bilgileri (scores, maxScores, percentages)
 */
export const calculateScores = (building) => {
  const scores = { ÇEVRESEL: 0, SOSYAL: 0, YÖNETİŞİM: 0, total: 0 };
  const maxScores = { ÇEVRESEL: 0, SOSYAL: 0, YÖNETİŞİM: 0, total: 0 };

  Object.entries(esgParameters).forEach(([sectionName, section]) => {
    Object.values(section.categories).forEach(params => {
      params.forEach(param => {
        const value = building.scores && building.scores[param.code];
        if (value) {
          const score = getScoreFromValue(param.code, value);
          scores[sectionName] += score;
          scores.total += score;
        }
        maxScores[sectionName] += param.maxScore;
        maxScores.total += param.maxScore;
      });
    });
  });

  return {
    scores,
    maxScores,
    percentages: {
      ÇEVRESEL: maxScores.ÇEVRESEL
        ? Math.round((scores.ÇEVRESEL / maxScores.ÇEVRESEL) * 100)
        : 0,
      SOSYAL: maxScores.SOSYAL
        ? Math.round((scores.SOSYAL / maxScores.SOSYAL) * 100)
        : 0,
      YÖNETİŞİM: maxScores.YÖNETİŞİM
        ? Math.round((scores.YÖNETİŞİM / maxScores.YÖNETİŞİM) * 100)
        : 0,
      total: maxScores.total
        ? Math.round((scores.total / maxScores.total) * 100)
        : 0
    }
  };
};

/**
 * Yüzde değerine göre renk döndürür
 * @param {number} pct - Yüzde değeri
 * @returns {string} - Hex renk kodu
 */
export const getScoreColor = (pct) => {
  if (pct >= 80) return '#10b981';
  if (pct >= 60) return '#22c55e';
  if (pct >= 40) return '#eab308';
  if (pct >= 20) return '#f97316';
  return '#ef4444';
};

/**
 * Bina tipine göre emoji döndürür
 * @param {string} type - Bina tipi
 * @returns {string} - Emoji
 */
export const getBuildingIcon = (type) => {
  const found = buildingTypes.find(t => t.value === type);
  return found ? found.icon : '🏗️';
};

/**
 * Form tamamlanma yüzdesini hesaplar
 * @param {Object} scores - Doldurulmuş skorlar objesi
 * @returns {Object} - {filled, total, percentage}
 */
export const getCompletionStats = (scores) => {
  let total = 0;
  let filled = 0;

  Object.values(esgParameters).forEach(section => {
    Object.values(section.categories).forEach(params => {
      params.forEach(param => {
        total++;
        if (scores[param.code]) filled++;
      });
    });
  });

  return {
    filled,
    total,
    percentage: total ? Math.round((filled / total) * 100) : 0
  };
};

/**
 * Seviye hesaplar (A-E)
 * @param {number} percentage - Yüzde değeri
 * @returns {string} - Seviye (A, B, C, D, E)
 */
export const getScoreLevel = (percentage) => {
  if (percentage >= 80) return 'A';
  if (percentage >= 60) return 'B';
  if (percentage >= 40) return 'C';
  if (percentage >= 20) return 'D';
  return 'E';
};

/**
 * Seviye rengini döndürür
 * @param {string} level - Seviye (A-E)
 * @returns {string} - Hex renk kodu
 */
export const getLevelColor = (level) => {
  const colors = {
    A: '#10b981',
    B: '#22c55e',
    C: '#eab308',
    D: '#f97316',
    E: '#ef4444'
  };
  return colors[level] || '#64748b';
};

// ============================================================
// ESG Scoring Engine v2 Entegrasyonu
// ============================================================

/**
 * Gelişmiş ESG skoru hesaplar (Scoring Engine v2)
 * Ağırlıklı puanlama, materyalite, ceza/bonus sistemi içerir
 * @param {Object} building - Bina objesi
 * @returns {Object} - Kapsamlı ESG skor raporu
 */
export const calculateAdvancedESGScore = (building) => {
  return calculateESGScore(building);
};

/**
 * Portföy düzeyinde ESG analizi
 * @param {Array} buildings - Bina listesi
 * @returns {Object} - Portföy analiz raporu
 */
export const analyzePortfolio = (buildings) => {
  return _analyzePortfolio(buildings);
};
