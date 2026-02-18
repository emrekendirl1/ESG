/**
 * İklim Riski Verileri Yönetimi
 * Her bina için çeşitli iklim risk kategorilerinde maruziyet skorları
 */

/**
 * Risk kategorileri ve açıklamaları
 */
export const riskCategories = {
  'flood-pluvial': {
    name: 'Pluvial Sel',
    description: 'Yoğun yağışlardan kaynaklanan sel riski',
    color: '#3b82f6',
    icon: '💧'
  },
  'flood-river': {
    name: 'Nehir Sel',
    description: 'Nehir taşması kaynaklı sel riski',
    color: '#0ea5e9',
    icon: '🌊'
  },
  'flood-coastal': {
    name: 'Kıyı Sel',
    description: 'Kıyı bölgelerinde deniz seviyesi yükselmesi riski',
    color: '#06b6d4',
    icon: '🏖️'
  },
  'water-stress': {
    name: 'Su Stresi',
    description: 'Su kaynaklarının yetersizliği riski',
    color: '#f59e0b',
    icon: '💦'
  },
  'drought': {
    name: 'Kuraklık',
    description: 'Uzun süreli kuraklık riski',
    color: '#d97706',
    icon: '🏜️'
  },
  'heat-extreme': {
    name: 'Aşırı Sıcaklık',
    description: 'Ekstrem sıcak hava dalgaları riski',
    color: '#ef4444',
    icon: '🌡️'
  },
  'cold-extreme': {
    name: 'Aşırı Soğuk',
    description: 'Ekstrem soğuk hava dalgaları riski',
    color: '#8b5cf6',
    icon: '❄️'
  },
  'wildfire': {
    name: 'Orman Yangını',
    description: 'Orman yangını riski',
    color: '#dc2626',
    icon: '🔥'
  },
  'cyclone': {
    name: 'İklim Siklon',
    description: 'Tropikal fırtına ve siklon riski',
    color: '#6366f1',
    icon: '🌪️'
  },
  'composite': {
    name: 'Kompozit',
    description: 'Birleşik iklim riski skoru',
    color: '#10b981',
    icon: '📊'
  }
};

/**
 * Bina konumuna ve tipine göre iklim riski verisi oluştur
 * @param {Object} building - Bina objesi
 * @returns {Object} - İklim riski verileri
 */
export const generateClimateRiskDataForBuilding = (building) => {
  // Bina ID'sine göre seed oluştur (tutarlı random değerler için)
  const seed = String(building.id).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  // Bina tipine göre temel risk faktörleri
  const typeRiskFactors = {
    'Ofis': { base: 35, variance: 25 },
    'Alışveriş Merkezi': { base: 45, variance: 30 },
    'Otel': { base: 40, variance: 28 },
    'Hastane': { base: 55, variance: 20 }, // Hastaneler daha kritik
    'Eğitim': { base: 30, variance: 25 },
    'Konut': { base: 38, variance: 30 },
    'Endüstriyel': { base: 50, variance: 35 }
  };

  const factor = typeRiskFactors[building.type] || typeRiskFactors['Ofis'];

  // Her risk kategorisi için skor hesapla
  const risks = {};
  Object.keys(riskCategories).forEach((key, idx) => {
    const randomOffset = ((seed + idx * 17) % 60) - 30; // -30 ile +30 arası
    let score = factor.base + (randomOffset * factor.variance / 100);

    // 0-100 aralığında tut
    score = Math.max(0, Math.min(100, Math.round(score)));

    risks[key] = score;
  });

  // Genel risk skoru (tüm risklerin ortalaması)
  const overall = Math.round(
    Object.values(risks).reduce((sum, val) => sum + val, 0) / Object.keys(risks).length
  );

  return {
    overall,
    risks,
    lastUpdated: new Date().toISOString()
  };
};

/**
 * Risk skoruna göre renk döndür
 * @param {number} score - Risk skoru (0-100)
 * @returns {string} - Renk kodu
 */
export const getRiskColor = (score) => {
  if (score >= 80) return '#dc2626'; // Yüksek risk - kırmızı
  if (score >= 60) return '#f59e0b'; // Orta-yüksek risk - turuncu
  if (score >= 40) return '#eab308'; // Orta risk - sarı
  if (score >= 20) return '#10b981'; // Düşük-orta risk - yeşil
  return '#059669'; // Düşük risk - koyu yeşil
};

/**
 * Risk skoruna göre seviye etiketi döndür
 * @param {number} score - Risk skoru (0-100)
 * @returns {string} - Risk seviyesi
 */
export const getRiskLevel = (score) => {
  if (score >= 80) return 'Çok Yüksek';
  if (score >= 60) return 'Yüksek';
  if (score >= 40) return 'Orta';
  if (score >= 20) return 'Düşük';
  return 'Çok Düşük';
};

/**
 * Risk skoruna göre bubble gösterimi (1-4 dolu daire)
 * @param {number} score - Risk skoru (0-100)
 * @returns {number} - Dolu daire sayısı (1-4)
 */
export const getRiskBubbles = (score) => {
  if (score >= 75) return 4;
  if (score >= 50) return 3;
  if (score >= 25) return 2;
  return 1;
};

/**
 * Bir bina için iklim riski verisi oluştur ve binaya ekle
 * @param {Object} building - Bina objesi
 * @returns {Object} - Güncellenmiş bina objesi
 */
export const ensureClimateRiskData = (building) => {
  // climateRiskData var mı ve risks objesi geçerli mi kontrol et
  if (building.climateRiskData && building.climateRiskData.risks && typeof building.climateRiskData.overall === 'number') {
    return building;
  }

  // Yoksa veya eksikse yeni veri oluştur ve binaya ekle
  return {
    ...building,
    climateRiskData: generateClimateRiskDataForBuilding(building)
  };
};
