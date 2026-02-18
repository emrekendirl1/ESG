/**
 * Karbon Emisyon Verileri Yönetimi
 * Her bina için son 5 yıla ait aylık karbon emisyon verilerini yönetir
 * Veriler bina objesi içinde building.emissionsData olarak saklanıyor
 */

const currentYear = 2025;
const availableYears = [2025, 2024, 2023, 2022, 2021];
const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
                'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

// Bina tipine göre taban emisyon faktörü (kg CO₂e/m²/ay)
const baseEmissionsPerM2 = {
  'Ofis': 2.8,           // kg CO₂e/m²/ay
  'Alışveriş Merkezi': 4.2,
  'Otel': 3.5,
  'Hastane': 4.8,
  'Eğitim': 2.3,
  'Konut': 1.9,
  'Endüstriyel': 6.5
};

/**
 * Bir bina için karbon emisyon verisi oluştur
 * @param {Object} building - Bina objesi
 * @returns {Object} - 5 yıllık aylık emisyon verisi
 */
export const generateEmissionsDataForBuilding = (building) => {
  const baseRate = baseEmissionsPerM2[building.type] || 2.8;
  const area = building.area || 5000;

  // Rastgele varyasyon faktörü (her bina için tutarlı)
  const seed = String(building.id).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const randomFactor = 0.88 + ((seed % 24) / 100); // 0.88 - 1.12 arası

  const yearlyData = {};

  availableYears.forEach(year => {
    // Yıl bazlı iyileşme faktörü (eski yıllar daha fazla emisyon)
    const yearDiff = currentYear - year;
    const yearFactor = 1 + (yearDiff * 0.08); // Her yıl %8 daha fazla emisyon (iyileştirme)

    const monthlyData = months.map((month, idx) => {
      // Mevsimsel faktör (ısıtma/soğutma nedeniyle)
      let seasonalFactor = 1.0;
      if (idx >= 11 || idx <= 1) { // Aralık, Ocak, Şubat (Kış - ısıtma)
        seasonalFactor = 1.35;
      } else if (idx >= 6 && idx <= 8) { // Temmuz, Ağustos, Eylül (Yaz - klima)
        seasonalFactor = 1.28;
      } else if (idx >= 2 && idx <= 4) { // Mart, Nisan, Mayıs (İlkbahar)
        seasonalFactor = 0.88;
      } else { // Mayıs, Haziran, Ekim, Kasım
        seasonalFactor = 0.92;
      }

      // Hafta sonu etkisi
      const weekendFactor = 0.94;

      // Toplam emisyon hesaplama (ton CO₂e)
      const monthlyEmissions = (
        baseRate * area * seasonalFactor * yearFactor * randomFactor * weekendFactor / 1000
      ).toFixed(2);

      return {
        month,
        monthIndex: idx,
        emissions: parseFloat(monthlyEmissions), // ton CO₂e
        year
      };
    });

    yearlyData[year] = monthlyData;
  });

  return yearlyData;
};

/**
 * Emisyon kaynaklarının dağılımını hesapla
 * @param {number} totalEmissions - Toplam emisyon (ton CO₂e)
 * @returns {Object} - Kaynak dağılımı
 */
export const calculateEmissionBreakdown = (totalEmissions) => {
  return {
    electricity: {
      percentage: 45,
      value: (totalEmissions * 0.45).toFixed(2),
      name: 'Elektrik',
      color: '#10b981'
    },
    naturalGas: {
      percentage: 28,
      value: (totalEmissions * 0.28).toFixed(2),
      name: 'Doğalgaz',
      color: '#3b82f6'
    },
    transportation: {
      percentage: 18,
      value: (totalEmissions * 0.18).toFixed(2),
      name: 'Ulaşım',
      color: '#8b5cf6'
    },
    other: {
      percentage: 9,
      value: (totalEmissions * 0.09).toFixed(2),
      name: 'Diğer',
      color: '#f59e0b'
    }
  };
};

/**
 * Bir bina için emisyon verisi oluştur ve binaya ekle
 * @param {Object} building - Bina objesi
 * @returns {Object} - Güncellenmiş bina objesi
 */
export const ensureEmissionsData = (building) => {
  // Eğer bina zaten emissionsData'ya sahipse, onu kullan
  if (building.emissionsData) {
    return building;
  }

  // Yoksa yeni veri oluştur ve binaya ekle
  return {
    ...building,
    emissionsData: generateEmissionsDataForBuilding(building)
  };
};

/**
 * İstatistik hesapla
 * @param {Object} emissionsData - Binanın emisyon verisi (yearlyData objesi)
 * @param {number} year - Yıl
 * @returns {Object} - İstatistikler
 */
export const calculateEmissionsStats = (emissionsData, year = currentYear) => {
  if (!emissionsData || !emissionsData[year]) {
    return null;
  }

  const yearData = emissionsData[year];
  const totalEmissions = yearData.reduce((sum, m) => sum + m.emissions, 0);
  const avgMonthly = totalEmissions / 12;
  const maxMonth = yearData.reduce((max, m) => m.emissions > max.emissions ? m : max, yearData[0]);
  const minMonth = yearData.reduce((min, m) => m.emissions < min.emissions ? m : min, yearData[0]);

  // Önceki yıl ile karşılaştırma
  let yoyChange = 0;
  let yoyChangePercent = 0;
  const prevYear = year - 1;
  if (emissionsData[prevYear]) {
    const prevYearData = emissionsData[prevYear];
    const prevTotal = prevYearData.reduce((sum, m) => sum + m.emissions, 0);
    yoyChange = totalEmissions - prevTotal;
    yoyChangePercent = ((yoyChange / prevTotal) * 100).toFixed(1);
  }

  // Emisyon kaynaklarının dağılımı
  const breakdown = calculateEmissionBreakdown(totalEmissions);

  return {
    year,
    totalEmissions: totalEmissions.toFixed(2),
    totalEmissionsDisplay: totalEmissions.toFixed(1),
    avgMonthly: avgMonthly.toFixed(2),
    avgMonthlyDisplay: avgMonthly.toFixed(1),
    maxMonth: {
      ...maxMonth,
      emissionsDisplay: maxMonth.emissions.toFixed(2)
    },
    minMonth: {
      ...minMonth,
      emissionsDisplay: minMonth.emissions.toFixed(2)
    },
    yoyChange: yoyChange.toFixed(2),
    yoyChangePercent: parseFloat(yoyChangePercent),
    breakdown
  };
};

/**
 * Belirli bir yıl ve ay için emisyon getir
 * @param {Object} emissionsData - Binanın emisyon verisi (yearlyData objesi)
 * @param {number} year - Yıl
 * @param {number} monthIndex - Ay indexi (0-11)
 * @returns {Object|null} - Aylık emisyon verisi
 */
export const getMonthlyEmissions = (emissionsData, year, monthIndex) => {
  if (!emissionsData || !emissionsData[year]) {
    return null;
  }

  return emissionsData[year][monthIndex];
};
