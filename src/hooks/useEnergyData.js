import { useState, useCallback } from 'react';

/**
 * Enerji verisi yönetimi için custom hook
 *
 * Şu anda manuel veri girişi destekliyor.
 * İleride API entegrasyonu için hazır yapı.
 *
 * API Entegrasyonu için:
 * 1. fetchEnergyData fonksiyonundaki mock kısmını gerçek API çağrısıyla değiştirin
 * 2. API_BASE_URL'i kendi sunucunuza göre ayarlayın
 * 3. Gerekirse authentication header ekleyin
 */

// API ayarları - ileride gerçek API için değiştirin
const API_CONFIG = {
  baseUrl: null, // Örn: 'https://api.enerji-sistemi.com'
  apiKey: null,  // Varsa API anahtarı
  enabled: false // true yapıldığında API kullanılır
};

/**
 * kWh/m²/yıl hesaplar
 * @param {number} totalKwh - Yıllık toplam kWh
 * @param {number} area - Bina alanı (m²)
 * @returns {number} - kWh/m²/yıl
 */
export const calculateEnergyPerSquareMeter = (totalKwh, area) => {
  if (!totalKwh || !area || area === 0) return 0;
  return Math.round(totalKwh / area);
};

/**
 * Enerji tüketim değerinden ESG skorunu belirler
 * @param {number} kwhPerSqm - kWh/m²/yıl değeri
 * @returns {string} - ESG skor değeri
 */
export const getEnergyScoreValue = (kwhPerSqm) => {
  if (kwhPerSqm <= 50) return '0-50';
  if (kwhPerSqm <= 100) return '50-100';
  if (kwhPerSqm <= 150) return '100-150';
  if (kwhPerSqm <= 250) return '150-250';
  if (kwhPerSqm <= 400) return '250-400';
  return '400+';
};

/**
 * Aylık enerji verilerinden yıllık toplam hesaplar
 * @param {Object} monthlyData - { ocak: 1000, subat: 950, ... }
 * @returns {number} - Yıllık toplam kWh
 */
export const calculateYearlyTotal = (monthlyData) => {
  if (!monthlyData) return 0;
  return Object.values(monthlyData).reduce((sum, val) => sum + (Number(val) || 0), 0);
};

/**
 * Enerji verisi hook'u
 */
export const useEnergyData = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * API'den enerji verisi çeker (şimdilik mock)
   * @param {string} buildingId - Bina ID veya sayaç numarası
   * @param {number} year - Yıl
   * @returns {Promise<Object>} - Enerji verileri
   */
  const fetchEnergyData = useCallback(async (buildingId, year = new Date().getFullYear()) => {
    setLoading(true);
    setError(null);

    try {
      // API aktif mi kontrol et
      if (API_CONFIG.enabled && API_CONFIG.baseUrl) {
        // GERÇEK API ÇAĞRISI - ileride aktif edin
        const response = await fetch(
          `${API_CONFIG.baseUrl}/buildings/${buildingId}/energy?year=${year}`,
          {
            headers: {
              'Content-Type': 'application/json',
              ...(API_CONFIG.apiKey && { 'Authorization': `Bearer ${API_CONFIG.apiKey}` })
            }
          }
        );

        if (!response.ok) {
          throw new Error('Enerji verisi alınamadı');
        }

        const data = await response.json();
        setLoading(false);
        return data;
      }

      // MOCK VERİ - API yokken kullanılır
      // Gerçek API geldiğinde bu kısım kaldırılabilir
      await new Promise(resolve => setTimeout(resolve, 500)); // Simüle gecikme

      const mockData = {
        buildingId,
        year,
        monthlyConsumption: {
          ocak: Math.floor(Math.random() * 5000) + 3000,
          subat: Math.floor(Math.random() * 4500) + 2800,
          mart: Math.floor(Math.random() * 4000) + 2500,
          nisan: Math.floor(Math.random() * 3500) + 2000,
          mayis: Math.floor(Math.random() * 3000) + 1800,
          haziran: Math.floor(Math.random() * 4000) + 2500,
          temmuz: Math.floor(Math.random() * 5000) + 3500,
          agustos: Math.floor(Math.random() * 5500) + 3800,
          eylul: Math.floor(Math.random() * 4000) + 2800,
          ekim: Math.floor(Math.random() * 3500) + 2200,
          kasim: Math.floor(Math.random() * 4000) + 2500,
          aralik: Math.floor(Math.random() * 5000) + 3200
        },
        unit: 'kWh',
        source: 'mock', // 'api' olacak gerçek API'de
        lastUpdated: new Date().toISOString()
      };

      setLoading(false);
      return mockData;

    } catch (err) {
      setError(err.message);
      setLoading(false);
      return null;
    }
  }, []);

  /**
   * Enerji verisini doğrular ve analiz eder
   * @param {Object} energyData - Enerji verisi
   * @param {number} buildingArea - Bina alanı
   * @returns {Object} - Analiz sonuçları
   */
  const analyzeEnergyData = useCallback((energyData, buildingArea) => {
    if (!energyData || !energyData.monthlyConsumption) {
      return null;
    }

    const yearlyTotal = calculateYearlyTotal(energyData.monthlyConsumption);
    const perSquareMeter = calculateEnergyPerSquareMeter(yearlyTotal, buildingArea);
    const scoreValue = getEnergyScoreValue(perSquareMeter);

    // Aylık ortalama ve değişkenlik
    const monthlyValues = Object.values(energyData.monthlyConsumption);
    const monthlyAverage = yearlyTotal / 12;
    const maxMonth = Math.max(...monthlyValues);
    const minMonth = Math.min(...monthlyValues);

    // En yüksek ve en düşük ayları bul
    const months = Object.keys(energyData.monthlyConsumption);
    const maxMonthName = months[monthlyValues.indexOf(maxMonth)];
    const minMonthName = months[monthlyValues.indexOf(minMonth)];

    return {
      yearlyTotal,
      perSquareMeter,
      scoreValue,
      monthlyAverage: Math.round(monthlyAverage),
      maxConsumption: { month: maxMonthName, value: maxMonth },
      minConsumption: { month: minMonthName, value: minMonth },
      variability: Math.round(((maxMonth - minMonth) / monthlyAverage) * 100) // % olarak değişkenlik
    };
  }, []);

  return {
    loading,
    error,
    fetchEnergyData,
    analyzeEnergyData,
    calculateEnergyPerSquareMeter,
    getEnergyScoreValue,
    calculateYearlyTotal
  };
};

/**
 * Türkçe ay isimleri
 */
export const MONTHS_TR = {
  ocak: 'Ocak',
  subat: 'Şubat',
  mart: 'Mart',
  nisan: 'Nisan',
  mayis: 'Mayıs',
  haziran: 'Haziran',
  temmuz: 'Temmuz',
  agustos: 'Ağustos',
  eylul: 'Eylül',
  ekim: 'Ekim',
  kasim: 'Kasım',
  aralik: 'Aralık'
};
