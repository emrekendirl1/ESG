import { useState, useCallback } from 'react';

/**
 * Mobil Sinyal Kalitesi Hook'u
 *
 * Bina koordinatlarından mobil sinyal kalitesini tahmin eder
 * Nominatim (reverse geocoding) + Overpass API (bina yoğunluğu) kullanır
 *
 * Ücretsiz ve API key gerektirmez
 */

/**
 * Sinyal kalitesinden ESG skoru belirler (SOC-DG02 parametresi için)
 * @param {string} quality - Sinyal kalitesi ('Mükemmel', 'İyi', 'Zayıf')
 * @returns {number} - Skor değeri
 */
export const getMobileSignalScore = (quality) => {
  if (quality === 'Mükemmel') return 3;
  if (quality === 'İyi') return 2;
  return 1;
};

/**
 * Sinyal kalitesine göre renk döndürür
 * @param {string} quality
 * @returns {string} - Hex renk kodu
 */
export const getMobileSignalColor = (quality) => {
  if (quality === 'Mükemmel') return '#10b981';
  if (quality === 'İyi') return '#eab308';
  return '#ef4444';
};

/**
 * Mobil sinyal kalitesi hook'u
 */
export const useMobileSignal = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Nominatim ile konumun bölge türünü belirle
   */
  const getAreaType = useCallback(async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=16&addressdetails=1`,
        { headers: { 'User-Agent': 'ESG-App/1.0' } }
      );

      if (!response.ok) throw new Error('Nominatim hatası');

      const data = await response.json();
      const address = data.address || {};

      return {
        city: address.city || null,
        town: address.town || null,
        village: address.village || null,
        suburb: address.suburb || null,
        quarter: address.quarter || null,
        province: address.province || null,
        placeRank: data.place_rank || 0,
        displayName: data.display_name || '',
        areaType: address.city ? 'city' : address.town ? 'town' : address.village ? 'village' : 'rural'
      };
    } catch (err) {
      return null;
    }
  }, []);

  /**
   * Overpass API ile bina yoğunluğunu hesapla (sinyal proxy'si)
   */
  const getBuildingDensity = useCallback(async (lat, lng) => {
    try {
      const query = `[out:json][timeout:15];way["building"](around:500,${lat},${lng});out count;`;

      const response = await fetch(
        'https://overpass-api.de/api/interpreter',
        {
          method: 'POST',
          body: `data=${encodeURIComponent(query)}`,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        }
      );

      if (!response.ok) throw new Error('Overpass hatası');

      const data = await response.json();
      const countEl = data.elements?.[0];
      return parseInt(countEl?.tags?.total || '0', 10);
    } catch (err) {
      return -1; // hata durumu
    }
  }, []);

  /**
   * Baz istasyonu sorgusu (varsa ek veri)
   */
  const getCellTowers = useCallback(async (lat, lng) => {
    try {
      const query = `
        [out:json][timeout:15];
        (
          node["man_made"="mast"]["tower:type"="communication"](around:3000,${lat},${lng});
          node["communication:mobile_phone"](around:3000,${lat},${lng});
        );
        out body;
      `;

      const response = await fetch(
        'https://overpass-api.de/api/interpreter',
        {
          method: 'POST',
          body: `data=${encodeURIComponent(query)}`,
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        }
      );

      if (!response.ok) return [];

      const data = await response.json();
      return (data.elements || []).filter(el =>
        el.tags?.['tower:type'] === 'communication' ||
        el.tags?.['communication:mobile_phone']
      ).map(el => ({
        id: el.id,
        lat: el.lat,
        lng: el.lon,
        operator: el.tags?.operator || 'Bilinmiyor',
        type: el.tags?.['communication:mobile_phone'] || 'unknown'
      }));
    } catch {
      return [];
    }
  }, []);

  /**
   * Mobil sinyal kalitesini hesapla
   * @param {number} latitude - Enlem
   * @param {number} longitude - Boylam
   */
  const calculateMobileSignal = useCallback(async (latitude, longitude) => {
    setLoading(true);
    setError(null);

    try {
      if (!latitude || !longitude) {
        throw new Error('Koordinat gerekli (enlem ve boylam)');
      }

      // Paralel sorgular
      const [areaType, buildingCount, cellTowers] = await Promise.all([
        getAreaType(latitude, longitude),
        getBuildingDensity(latitude, longitude),
        getCellTowers(latitude, longitude)
      ]);

      // Sinyal kalitesi hesapla
      let signalQuality;
      let confidence = 'Orta';
      let reasoning = [];

      // 1. Baz istasyonu verisi varsa öncelikle onu kullan
      if (cellTowers.length >= 3) {
        signalQuality = 'Mükemmel';
        confidence = 'Yüksek';
        reasoning.push(`${cellTowers.length} baz istasyonu tespit edildi (3km yarıçap)`);
      } else if (cellTowers.length >= 1) {
        signalQuality = 'İyi';
        confidence = 'Orta';
        reasoning.push(`${cellTowers.length} baz istasyonu tespit edildi (3km yarıçap)`);
      }

      // 2. Bölge türüne göre değerlendir
      if (areaType) {
        if (areaType.areaType === 'city') {
          signalQuality = signalQuality || 'Mükemmel';
          reasoning.push(`Büyükşehir: ${areaType.city}`);
        } else if (areaType.areaType === 'town') {
          signalQuality = signalQuality || 'İyi';
          reasoning.push(`İlçe merkezi: ${areaType.town}`);
        } else if (areaType.areaType === 'village') {
          signalQuality = signalQuality || 'Zayıf';
          reasoning.push(`Köy/kasaba: ${areaType.village}`);
        } else {
          signalQuality = signalQuality || 'Zayıf';
          reasoning.push('Kırsal alan');
        }
      }

      // 3. Bina yoğunluğu ile doğrula/düzelt
      if (buildingCount >= 0) {
        if (buildingCount > 500) {
          if (signalQuality === 'Zayıf') signalQuality = 'İyi';
          reasoning.push(`Yüksek yapı yoğunluğu: ${buildingCount} bina (500m yarıçap)`);
          confidence = 'Yüksek';
        } else if (buildingCount > 100) {
          reasoning.push(`Orta yapı yoğunluğu: ${buildingCount} bina (500m yarıçap)`);
        } else if (buildingCount > 20) {
          reasoning.push(`Düşük yapı yoğunluğu: ${buildingCount} bina (500m yarıçap)`);
        } else {
          if (signalQuality === 'Mükemmel') signalQuality = 'İyi';
          reasoning.push(`Çok düşük yapı yoğunluğu: ${buildingCount} bina (500m yarıçap)`);
        }
      }

      // Varsayılan
      if (!signalQuality) signalQuality = 'İyi';

      // Operatör bilgisi
      const operators = [...new Set(cellTowers.map(t => t.operator).filter(o => o !== 'Bilinmiyor'))];

      const result = {
        coordinates: { lat: latitude, lng: longitude },
        signalQuality,
        scoreValue: signalQuality,
        score: getMobileSignalScore(signalQuality),
        signalColor: getMobileSignalColor(signalQuality),
        confidence,
        reasoning,
        areaInfo: areaType ? {
          type: areaType.areaType,
          city: areaType.city,
          town: areaType.town,
          province: areaType.province,
          displayName: areaType.displayName
        } : null,
        buildingDensity: buildingCount >= 0 ? {
          count: buildingCount,
          radius: 500,
          level: buildingCount > 500 ? 'Yüksek' : buildingCount > 100 ? 'Orta' : buildingCount > 20 ? 'Düşük' : 'Çok Düşük'
        } : null,
        cellTowers: {
          count: cellTowers.length,
          operators,
          details: cellTowers.slice(0, 5)
        },
        source: 'OpenStreetMap (Nominatim + Overpass API)',
        fetchedAt: new Date().toISOString()
      };

      setLoading(false);
      return result;

    } catch (err) {
      setError(err.message);
      setLoading(false);
      return null;
    }
  }, [getAreaType, getBuildingDensity, getCellTowers]);

  return {
    loading,
    error,
    calculateMobileSignal,
    getMobileSignalScore,
    getMobileSignalColor
  };
};

export default useMobileSignal;
