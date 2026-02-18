import { useState, useCallback } from 'react';

/**
 * İnternet Altyapısı Hook'u
 *
 * Bina koordinatlarından internet altyapı kalitesini tahmin eder
 * Nominatim (reverse geocoding) + Overpass API (bina yoğunluğu) kullanır
 *
 * Ücretsiz ve API key gerektirmez
 */

/**
 * İnternet altyapısından ESG skoru belirler (SOC-DG01 parametresi için)
 * @param {string} quality - Altyapı türü ('Fiber', 'Kablolu', 'Sınırlı')
 * @returns {number} - Skor değeri
 */
export const getInternetInfraScore = (quality) => {
  if (quality === 'Fiber') return 3;
  if (quality === 'Kablolu') return 2;
  return 1;
};

/**
 * İnternet altyapısına göre renk döndürür
 * @param {string} quality
 * @returns {string} - Hex renk kodu
 */
export const getInternetInfraColor = (quality) => {
  if (quality === 'Fiber') return '#10b981';
  if (quality === 'Kablolu') return '#eab308';
  return '#ef4444';
};

/**
 * İnternet altyapısı hook'u
 */
export const useInternetInfra = () => {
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
        province: address.province || null,
        postcode: address.postcode || null,
        placeRank: data.place_rank || 0,
        displayName: data.display_name || '',
        areaType: address.city ? 'city' : address.town ? 'town' : address.village ? 'village' : 'rural'
      };
    } catch (err) {
      return null;
    }
  }, []);

  /**
   * Overpass API ile bina yoğunluğunu hesapla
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
      return -1;
    }
  }, []);

  /**
   * İnternet altyapısını hesapla
   * @param {number} latitude - Enlem
   * @param {number} longitude - Boylam
   */
  const calculateInternetInfra = useCallback(async (latitude, longitude) => {
    setLoading(true);
    setError(null);

    try {
      if (!latitude || !longitude) {
        throw new Error('Koordinat gerekli (enlem ve boylam)');
      }

      const [areaType, buildingCount] = await Promise.all([
        getAreaType(latitude, longitude),
        getBuildingDensity(latitude, longitude)
      ]);

      let infraType;
      let confidence = 'Orta';
      let reasoning = [];
      let estimatedSpeed = '';

      // Türkiye'de fiber altyapı dağılımı:
      // Büyükşehir merkezleri: Fiber (FTTH) yaygın - Türk Telekom, Superonline, TurkNet
      // İlçe merkezleri: VDSL/Fiber karışık
      // Köy/kırsal: DSL veya sınırlı

      if (areaType) {
        if (areaType.areaType === 'city') {
          infraType = 'Fiber';
          estimatedSpeed = '100-1000 Mbps';
          reasoning.push(`Büyükşehir: ${areaType.city} - Fiber altyapı yaygın`);
          confidence = 'Yüksek';
        } else if (areaType.areaType === 'town') {
          infraType = 'Kablolu';
          estimatedSpeed = '24-100 Mbps';
          reasoning.push(`İlçe merkezi: ${areaType.town} - VDSL/Fiber karışık bölge`);
        } else if (areaType.areaType === 'village') {
          infraType = 'Sınırlı';
          estimatedSpeed = '8-24 Mbps';
          reasoning.push(`Köy/kasaba: ${areaType.village} - DSL veya sınırlı altyapı`);
        } else {
          infraType = 'Sınırlı';
          estimatedSpeed = '0-8 Mbps';
          reasoning.push('Kırsal alan - İnternet erişimi sınırlı olabilir');
        }
      }

      // Bina yoğunluğu ile doğrula/düzelt
      if (buildingCount >= 0) {
        if (buildingCount > 300) {
          // Çok yoğun bölge - kesinlikle fiber var
          if (infraType !== 'Fiber') {
            infraType = 'Fiber';
            estimatedSpeed = '100-1000 Mbps';
            reasoning.push(`Yoğun yerleşim (${buildingCount} bina/500m) - Fiber altyapı mevcut`);
          } else {
            reasoning.push(`Yoğun yerleşim: ${buildingCount} bina (500m yarıçap)`);
          }
          confidence = 'Yüksek';
        } else if (buildingCount > 100) {
          if (infraType === 'Sınırlı') {
            infraType = 'Kablolu';
            estimatedSpeed = '24-100 Mbps';
          }
          reasoning.push(`Orta yoğunlukta yerleşim: ${buildingCount} bina (500m yarıçap)`);
        } else if (buildingCount > 20) {
          reasoning.push(`Düşük yoğunlukta yerleşim: ${buildingCount} bina (500m yarıçap)`);
        } else {
          if (infraType === 'Fiber') {
            infraType = 'Kablolu';
            estimatedSpeed = '24-100 Mbps';
          }
          reasoning.push(`Seyrek yerleşim: ${buildingCount} bina (500m yarıçap)`);
        }
      }

      if (!infraType) infraType = 'Kablolu';

      // Operatör bilgisi (Türkiye geneli)
      const operators = infraType === 'Fiber'
        ? ['Türk Telekom (FTTH)', 'Turkcell Superonline', 'TurkNet']
        : infraType === 'Kablolu'
          ? ['Türk Telekom (VDSL)', 'Turkcell Superonline']
          : ['Türk Telekom (DSL)'];

      const result = {
        coordinates: { lat: latitude, lng: longitude },
        infraType,
        scoreValue: infraType,
        score: getInternetInfraScore(infraType),
        infraColor: getInternetInfraColor(infraType),
        estimatedSpeed,
        confidence,
        reasoning,
        operators,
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
          level: buildingCount > 300 ? 'Yüksek' : buildingCount > 100 ? 'Orta' : buildingCount > 20 ? 'Düşük' : 'Çok Düşük'
        } : null,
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
  }, [getAreaType, getBuildingDensity]);

  return {
    loading,
    error,
    calculateInternetInfra,
    getInternetInfraScore,
    getInternetInfraColor
  };
};

export default useInternetInfra;
