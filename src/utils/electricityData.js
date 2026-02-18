/**
 * Elektrik Tüketim Verileri Yönetimi
 * Her bina için son 5 yıla ait aylık elektrik tüketim verilerini yönetir
 * Veriler artık bina objesi içinde building.electricityData olarak saklanıyor
 */

const currentYear = 2025;
const availableYears = [2025, 2024, 2023, 2022, 2021];
const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
                'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

// Bina tipine göre taban tüketim (kWh/m²/ay)
const baseConsumptionPerM2 = {
  'Ofis': 12,
  'Alışveriş Merkezi': 18,
  'Otel': 15,
  'Hastane': 20,
  'Eğitim': 10,
  'Konut': 8,
  'Endüstriyel': 25
};

/**
 * Bir bina için elektrik tüketim verisi oluştur
 * @param {Object} building - Bina objesi
 * @returns {Object} - 5 yıllık aylık elektrik tüketim verisi
 */
export const generateElectricityDataForBuilding = (building) => {
  const baseRate = baseConsumptionPerM2[building.type] || 12;
  const area = building.area || 5000;

  // Rastgele varyasyon faktörü (her bina için tutarlı)
  const seed = String(building.id).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const randomFactor = 0.9 + ((seed % 20) / 100); // 0.9 - 1.1 arası

  const yearlyData = {};

  availableYears.forEach(year => {
    // Yıl bazlı iyileşme faktörü (eski yıllar daha fazla tüketim)
    const yearDiff = currentYear - year;
    const yearFactor = 1 + (yearDiff * 0.05); // Her yıl %5 daha fazla tüketim

    const monthlyData = months.map((month, idx) => {
      // Mevsimsel faktör
      let seasonalFactor = 1.0;
      if (idx >= 11 || idx <= 1) { // Aralık, Ocak, Şubat (Kış)
        seasonalFactor = 1.3;
      } else if (idx >= 5 && idx <= 7) { // Haziran, Temmuz, Ağustos (Yaz)
        seasonalFactor = 1.25;
      } else if (idx >= 2 && idx <= 4) { // Mart, Nisan, Mayıs (İlkbahar)
        seasonalFactor = 0.9;
      } else { // Eylül, Ekim, Kasım (Sonbahar)
        seasonalFactor = 0.95;
      }

      // Hafta sonu etkisi
      const weekendFactor = 0.95;

      // Toplam tüketim hesaplama (kWh)
      const monthlyConsumption = Math.round(
        baseRate * area * seasonalFactor * yearFactor * randomFactor * weekendFactor
      );

      return {
        month,
        monthIndex: idx,
        consumption: monthlyConsumption,
        year
      };
    });

    yearlyData[year] = monthlyData;
  });

  return yearlyData; // Sadece yıllık verileri döndür, bina bilgileri zaten building objesi içinde
};

/**
 * Bir bina için elektrik verisi oluştur ve binaya ekle
 * @param {Object} building - Bina objesi
 * @returns {Object} - Güncellenmiş bina objesi
 */
export const ensureElectricityData = (building) => {
  // Eğer bina zaten electricityData'ya sahipse, onu kullan
  if (building.electricityData) {
    return building;
  }

  // Yoksa yeni veri oluştur ve binaya ekle
  return {
    ...building,
    electricityData: generateElectricityDataForBuilding(building)
  };
};

/**
 * İstatistik hesapla
 * @param {Object} electricityData - Binanın elektrik verisi (yearlyData objesi)
 * @param {number} year - Yıl
 * @returns {Object} - İstatistikler
 */
export const calculateElectricityStats = (electricityData, year = currentYear) => {
  if (!electricityData || !electricityData[year]) {
    return null;
  }

  const yearData = electricityData[year];
  const totalConsumption = yearData.reduce((sum, m) => sum + m.consumption, 0);
  const avgMonthly = Math.round(totalConsumption / 12);
  const maxMonth = yearData.reduce((max, m) => m.consumption > max.consumption ? m : max, yearData[0]);
  const minMonth = yearData.reduce((min, m) => m.consumption < min.consumption ? m : min, yearData[0]);

  // Önceki yıl ile karşılaştırma
  let yoyChange = 0;
  let yoyChangePercent = 0;
  const prevYear = year - 1;
  if (electricityData[prevYear]) {
    const prevYearData = electricityData[prevYear];
    const prevTotal = prevYearData.reduce((sum, m) => sum + m.consumption, 0);
    yoyChange = totalConsumption - prevTotal;
    yoyChangePercent = ((yoyChange / prevTotal) * 100).toFixed(1);
  }

  return {
    year,
    totalConsumption,
    totalConsumptionMWh: (totalConsumption / 1000).toFixed(2),
    avgMonthly,
    avgMonthlyMWh: (avgMonthly / 1000).toFixed(2),
    maxMonth: {
      ...maxMonth,
      consumptionMWh: (maxMonth.consumption / 1000).toFixed(2)
    },
    minMonth: {
      ...minMonth,
      consumptionMWh: (minMonth.consumption / 1000).toFixed(2)
    },
    yoyChange,
    yoyChangePercent: parseFloat(yoyChangePercent)
  };
};

/**
 * Belirli bir yıl ve ay için tüketim getir
 * @param {Object} electricityData - Binanın elektrik verisi (yearlyData objesi)
 * @param {number} year - Yıl
 * @param {number} monthIndex - Ay indexi (0-11)
 * @returns {Object|null} - Aylık tüketim verisi
 */
export const getMonthlyConsumption = (electricityData, year, monthIndex) => {
  if (!electricityData || !electricityData[year]) {
    return null;
  }

  return electricityData[year][monthIndex];
};
