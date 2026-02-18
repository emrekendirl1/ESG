import { useState, useCallback } from 'react';

/**
 * Hava Kalitesi API Hook'u
 *
 * WAQI (World Air Quality Index) API kullanarak hava kalitesi verisi çeker
 * API: https://aqicn.org/api/
 *
 * Demo token ile ücretsiz kullanım (sınırlı ama çalışır)
 */

// WAQI Token - Üretim için kendi token'ınızı alın: https://aqicn.org/data-platform/token/
const WAQI_TOKEN = process.env.REACT_APP_WAQI_TOKEN || 'demo';

/**
 * AQI (Air Quality Index) değerinden ESG skoru belirler (ENV-AQ01 parametresi için)
 * @param {number} aqi - Hava kalitesi indeksi
 * @returns {string} - ESG skor değeri
 */
export const getAirQualityScoreValue = (aqi) => {
  // AQI değerlendirmesi (Dış Hava Kalitesi - ENV-AQ01):
  // 0-50: İyi - Temiz hava, sağlık riski yok (4 puan)
  // 51-100: Orta - Kabul edilebilir kalite (3 puan)
  // 101-150: Hassas - Hassas gruplar için riskli (2 puan)
  // 150+: Kötü - Genel sağlık riski (1 puan)

  if (aqi <= 50) return 'İyi';
  if (aqi <= 100) return 'Orta';
  if (aqi <= 150) return 'Hassas';
  return 'Kötü';
};

/**
 * AQI değerine göre renk döndürür
 * @param {number} aqi
 * @returns {string} - Hex renk kodu
 */
export const getAQIColor = (aqi) => {
  if (aqi <= 50) return '#10b981'; // Yeşil - İyi
  if (aqi <= 100) return '#eab308'; // Sarı - Orta
  if (aqi <= 150) return '#f97316'; // Turuncu - Hassas
  if (aqi <= 200) return '#ef4444'; // Kırmızı - Sağlıksız
  if (aqi <= 300) return '#9333ea'; // Mor - Çok sağlıksız
  return '#7f1d1d'; // Bordo - Tehlikeli
};

/**
 * AQI seviye açıklaması
 * @param {number} aqi
 * @returns {string}
 */
export const getAQILevel = (aqi) => {
  if (aqi <= 50) return 'İyi';
  if (aqi <= 100) return 'Orta';
  if (aqi <= 150) return 'Hassas Gruplar İçin Sağlıksız';
  if (aqi <= 200) return 'Sağlıksız';
  if (aqi <= 300) return 'Çok Sağlıksız';
  return 'Tehlikeli';
};

/**
 * Hava kalitesi hook'u
 */
export const useAirQuality = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Adresten koordinat çeker (Geocoding)
   * Nominatim (OpenStreetMap) API kullanır
   * @param {string} address - Adres
   * @returns {Promise<{lat: number, lng: number}>}
   */
  const getCoordinatesFromAddress = useCallback(async (address) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
        {
          headers: {
            'User-Agent': 'ESG-Building-Management-System'
          }
        }
      );

      if (!response.ok) {
        throw new Error('Geocoding hatası');
      }

      const data = await response.json();

      if (data && data.length > 0) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          displayName: data[0].display_name
        };
      }

      throw new Error('Adres bulunamadı');
    } catch (err) {
      return null;
    }
  }, []);

  /**
   * Koordinatlardan hava kalitesi verisi çeker (WAQI API)
   * @param {number} lat - Enlem
   * @param {number} lng - Boylam
   * @returns {Promise<Object>}
   */
  const fetchAirQuality = useCallback(async (lat, lng) => {
    setLoading(true);
    setError(null);

    try {
      // WAQI API - CORS destekli
      const response = await fetch(
        `https://api.waqi.info/feed/geo:${lat};${lng}/?token=${WAQI_TOKEN}`
      );

      if (!response.ok) {
        throw new Error('Hava kalitesi verisi alınamadı');
      }

      const data = await response.json();

      if (data.status === 'ok' && data.data) {
        const stationData = data.data;
        const aqi = stationData.aqi;

        // Ölçüm değerlerini çıkar
        const measurements = {};
        const iaqi = stationData.iaqi || {};

        if (iaqi.pm25) measurements.pm25 = { value: iaqi.pm25.v, unit: 'µg/m³' };
        if (iaqi.pm10) measurements.pm10 = { value: iaqi.pm10.v, unit: 'µg/m³' };
        if (iaqi.o3) measurements.o3 = { value: iaqi.o3.v, unit: 'µg/m³' };
        if (iaqi.no2) measurements.no2 = { value: iaqi.no2.v, unit: 'µg/m³' };
        if (iaqi.so2) measurements.so2 = { value: iaqi.so2.v, unit: 'µg/m³' };
        if (iaqi.co) measurements.co = { value: iaqi.co.v, unit: 'mg/m³' };

        const result = {
          station: {
            name: stationData.city?.name || 'Bilinmeyen İstasyon',
            city: stationData.city?.name?.split(',')[0] || '',
            country: 'TR',
            url: stationData.city?.url || null
          },
          measurements,
          aqi: typeof aqi === 'number' ? aqi : parseInt(aqi) || 0,
          aqiLevel: getAQILevel(aqi),
          aqiColor: getAQIColor(aqi),
          scoreValue: getAirQualityScoreValue(aqi),
          dominantPollutant: stationData.dominentpol || null,
          source: 'WAQI (World Air Quality Index)',
          fetchedAt: new Date().toISOString(),
          attribution: stationData.attributions || []
        };

        setLoading(false);
        return result;
      }

      // Veri bulunamadı - demo veri döndür
      setLoading(false);
      return getDemoAirQuality(lat, lng);

    } catch (err) {
      setError(err.message);
      setLoading(false);

      // Hata durumunda demo veri döndür
      return getDemoAirQuality(lat, lng);
    }
  }, []);

  /**
   * Şehir adıyla hava kalitesi verisi çeker (WAQI API)
   * @param {string} city - Şehir adı
   * @returns {Promise<Object>}
   */
  const fetchAirQualityByCity = useCallback(async (city) => {
    setLoading(true);
    setError(null);

    try {
      // WAQI API - Şehir araması
      const response = await fetch(
        `https://api.waqi.info/feed/${encodeURIComponent(city)}/?token=${WAQI_TOKEN}`
      );

      if (!response.ok) {
        throw new Error('Hava kalitesi verisi alınamadı');
      }

      const data = await response.json();

      if (data.status === 'ok' && data.data) {
        const stationData = data.data;
        const aqi = stationData.aqi;

        const measurements = {};
        const iaqi = stationData.iaqi || {};

        if (iaqi.pm25) measurements.pm25 = { value: iaqi.pm25.v, unit: 'µg/m³' };
        if (iaqi.pm10) measurements.pm10 = { value: iaqi.pm10.v, unit: 'µg/m³' };
        if (iaqi.o3) measurements.o3 = { value: iaqi.o3.v, unit: 'µg/m³' };
        if (iaqi.no2) measurements.no2 = { value: iaqi.no2.v, unit: 'µg/m³' };
        if (iaqi.so2) measurements.so2 = { value: iaqi.so2.v, unit: 'µg/m³' };
        if (iaqi.co) measurements.co = { value: iaqi.co.v, unit: 'mg/m³' };

        const result = {
          station: {
            name: stationData.city?.name || city,
            city: stationData.city?.name?.split(',')[0] || city,
            country: 'TR',
            url: stationData.city?.url || null
          },
          measurements,
          aqi: typeof aqi === 'number' ? aqi : parseInt(aqi) || 0,
          aqiLevel: getAQILevel(aqi),
          aqiColor: getAQIColor(aqi),
          scoreValue: getAirQualityScoreValue(aqi),
          dominantPollutant: stationData.dominentpol || null,
          source: 'WAQI (World Air Quality Index)',
          fetchedAt: new Date().toISOString()
        };

        setLoading(false);
        return result;
      }

      throw new Error('Şehir için veri bulunamadı');

    } catch (err) {
      setError(err.message);
      setLoading(false);
      return null;
    }
  }, []);

  /**
   * Adresten hava kalitesi verisi çeker
   * Önce koordinata çevirir, sonra WAQI API'den veri alır
   * @param {string} address - Adres
   * @returns {Promise<Object>}
   */
  const fetchAirQualityByAddress = useCallback(async (address) => {
    setLoading(true);
    setError(null);

    try {
      // Önce adresi koordinata çevir
      const coords = await getCoordinatesFromAddress(address);

      if (!coords) {
        // Koordinat bulunamazsa, adresten şehir adı çıkarmayı dene
        const cityMatch = address.match(/([İiIı]zmir|[Aa]nkara|[İiIı]stanbul|[Bb]ursa|[Aa]ntalya|[Aa]dana|[Kk]onya|[Gg]aziantep|[Şş]anlıurfa|[Kk]ocaeli|[Mm]ersin|[Dd]iyarbakır|[Hh]atay|[Mm]anisa|[Kk]ayseri|[Ss]amsun|[Bb]alıkesir|[Kk]ahramanmaraş|[Vv]an|[Aa]ydın|[Dd]enizli|[Ss]akarya|[Tt]ekirdağ|[Mm]uğla|[Ee]skişehir|[Mm]ardin|[Ee]rzurum|[Oo]rdu|[Tt]rabzon|[Aa]fyon)/i);

        if (cityMatch) {
          const cityResult = await fetchAirQualityByCity(cityMatch[1]);
          if (cityResult) {
            return cityResult;
          }
        }

        throw new Error('Adres koordinata çevrilemedi');
      }

      // Sonra hava kalitesi verisi çek
      const airQuality = await fetchAirQuality(coords.lat, coords.lng);

      return {
        ...airQuality,
        coordinates: coords
      };

    } catch (err) {
      setError(err.message);
      setLoading(false);
      return null;
    }
  }, [getCoordinatesFromAddress, fetchAirQuality, fetchAirQualityByCity]);

  return {
    loading,
    error,
    fetchAirQuality,
    fetchAirQualityByAddress,
    fetchAirQualityByCity,
    getCoordinatesFromAddress,
    getAirQualityScoreValue,
    getAQIColor,
    getAQILevel
  };
};

/**
 * Demo hava kalitesi verisi (API çalışmazsa)
 * Koordinatlara göre tutarlı değer üretir (aynı konum = aynı sonuç)
 */
function getDemoAirQuality(lat, lng) {
  // Koordinatlardan deterministik bir seed oluştur (aynı konum = aynı AQI)
  const seed = Math.abs(Math.floor((lat * 1000 + lng * 100) % 100));
  const demoAQI = 40 + (seed % 60); // 40-100 arası, koordinata göre sabit

  return {
    station: {
      name: 'Tahmini Veri',
      city: 'Bölgesel Ortalama',
      country: 'TR'
    },
    measurements: {
      pm25: { value: Math.round(demoAQI * 0.4 * 10) / 10, unit: 'µg/m³' },
      pm10: { value: Math.round(demoAQI * 0.8 * 10) / 10, unit: 'µg/m³' },
      no2: { value: Math.round(20 + (seed % 30)), unit: 'µg/m³' },
      o3: { value: Math.round(30 + (seed % 40)), unit: 'µg/m³' }
    },
    aqi: demoAQI,
    aqiLevel: getAQILevel(demoAQI),
    aqiColor: getAQIColor(demoAQI),
    scoreValue: getAirQualityScoreValue(demoAQI),
    source: 'Tahmini (API verisi bulunamadı)',
    fetchedAt: new Date().toISOString(),
    isDemo: true
  };
}

/**
 * Hava kalitesi parametreleri açıklamaları
 */
export const AIR_QUALITY_PARAMS = {
  pm25: { name: 'PM2.5', description: 'İnce partikül madde (2.5 mikron altı)', unit: 'µg/m³' },
  pm10: { name: 'PM10', description: 'Partikül madde (10 mikron altı)', unit: 'µg/m³' },
  o3: { name: 'Ozon (O₃)', description: 'Yer seviyesi ozon', unit: 'µg/m³' },
  no2: { name: 'Azot Dioksit (NO₂)', description: 'Trafikten kaynaklanan kirletici', unit: 'µg/m³' },
  so2: { name: 'Kükürt Dioksit (SO₂)', description: 'Endüstriyel kirletici', unit: 'µg/m³' },
  co: { name: 'Karbon Monoksit (CO)', description: 'Yanma kaynaklı kirletici', unit: 'mg/m³' }
};
