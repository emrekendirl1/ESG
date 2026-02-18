/**
 * Su Tüketim Verileri Yönetimi
 * Her bina için son 5 yıla ait aylık su tüketim verilerini yönetir
 * Veriler bina objesi içinde building.waterData olarak saklanıyor
 */

const currentYear = 2025;
const availableYears = [2025, 2024, 2023, 2022, 2021];
const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
                'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

// Bina tipine göre taban su tüketimi (L/m²/ay)
const baseWaterConsumptionPerM2 = {
  'Ofis': 50,      // L/m²/ay
  'Alışveriş Merkezi': 75,
  'Otel': 90,
  'Hastane': 120,
  'Eğitim': 40,
  'Konut': 65,
  'Endüstriyel': 85
};

/**
 * Bir bina için su tüketim verisi oluştur
 * @param {Object} building - Bina objesi
 * @returns {Object} - 5 yıllık aylık su tüketim verisi
 */
export const generateWaterDataForBuilding = (building) => {
  const baseRate = baseWaterConsumptionPerM2[building.type] || 50;
  const area = building.area || 5000;

  // Rastgele varyasyon faktörü (her bina için tutarlı)
  const seed = String(building.id).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const randomFactor = 0.85 + ((seed % 30) / 100); // 0.85 - 1.15 arası

  const yearlyData = {};

  availableYears.forEach(year => {
    // Yıl bazlı iyileşme faktörü (eski yıllar daha fazla tüketim)
    const yearDiff = currentYear - year;
    const yearFactor = 1 + (yearDiff * 0.06); // Her yıl %6 daha fazla tüketim

    const monthlyData = months.map((month, idx) => {
      // Mevsimsel faktör (yaz ayları daha fazla su tüketimi)
      let seasonalFactor = 1.0;
      if (idx >= 5 && idx <= 8) { // Haziran, Temmuz, Ağustos, Eylül (Yaz)
        seasonalFactor = 1.4;
      } else if (idx >= 11 || idx <= 1) { // Aralık, Ocak, Şubat (Kış)
        seasonalFactor = 0.85;
      } else if (idx >= 2 && idx <= 4) { // Mart, Nisan, Mayıs (İlkbahar)
        seasonalFactor = 1.1;
      } else { // Ekim, Kasım (Sonbahar)
        seasonalFactor = 0.95;
      }

      // Hafta sonu etkisi
      const weekendFactor = 0.92;

      // Toplam tüketim hesaplama (m³)
      const monthlyConsumption = Math.round(
        (baseRate * area * seasonalFactor * yearFactor * randomFactor * weekendFactor) / 1000
      );

      return {
        month,
        monthIndex: idx,
        consumption: monthlyConsumption, // m³
        year
      };
    });

    yearlyData[year] = monthlyData;
  });

  return yearlyData;
};

/**
 * Bir bina için su verisi oluştur ve binaya ekle
 * @param {Object} building - Bina objesi
 * @returns {Object} - Güncellenmiş bina objesi
 */
export const ensureWaterData = (building) => {
  // Eğer bina zaten waterData'ya sahipse, onu kullan
  if (building.waterData) {
    return building;
  }

  // Yoksa yeni veri oluştur ve binaya ekle
  return {
    ...building,
    waterData: generateWaterDataForBuilding(building)
  };
};

/**
 * İstatistik hesapla
 * @param {Object} waterData - Binanın su verisi (yearlyData objesi)
 * @param {number} year - Yıl
 * @returns {Object} - İstatistikler
 */
export const calculateWaterStats = (waterData, year = currentYear) => {
  if (!waterData || !waterData[year]) {
    return null;
  }

  const yearData = waterData[year];
  const totalConsumption = yearData.reduce((sum, m) => sum + m.consumption, 0);
  const avgMonthly = Math.round(totalConsumption / 12);
  const maxMonth = yearData.reduce((max, m) => m.consumption > max.consumption ? m : max, yearData[0]);
  const minMonth = yearData.reduce((min, m) => m.consumption < min.consumption ? m : min, yearData[0]);

  // Önceki yıl ile karşılaştırma
  let yoyChange = 0;
  let yoyChangePercent = 0;
  const prevYear = year - 1;
  if (waterData[prevYear]) {
    const prevYearData = waterData[prevYear];
    const prevTotal = prevYearData.reduce((sum, m) => sum + m.consumption, 0);
    yoyChange = totalConsumption - prevTotal;
    yoyChangePercent = ((yoyChange / prevTotal) * 100).toFixed(1);
  }

  return {
    year,
    totalConsumption,
    totalConsumptionDisplay: (totalConsumption / 1000).toFixed(1), // bin m³
    avgMonthly,
    avgMonthlyDisplay: avgMonthly.toFixed(0),
    maxMonth: {
      ...maxMonth,
      consumptionDisplay: maxMonth.consumption.toFixed(0)
    },
    minMonth: {
      ...minMonth,
      consumptionDisplay: minMonth.consumption.toFixed(0)
    },
    yoyChange,
    yoyChangePercent: parseFloat(yoyChangePercent)
  };
};

/**
 * Belirli bir yıl ve ay için tüketim getir
 * @param {Object} waterData - Binanın su verisi (yearlyData objesi)
 * @param {number} year - Yıl
 * @param {number} monthIndex - Ay indexi (0-11)
 * @returns {Object|null} - Aylık tüketim verisi
 */
export const getMonthlyWaterConsumption = (waterData, year, monthIndex) => {
  if (!waterData || !waterData[year]) {
    return null;
  }

  return waterData[year][monthIndex];
};
