import { useState, useCallback } from 'react';

/**
 * İmar Durumu Uyum Kontrolü Hook'u
 *
 * Veri Kaynakları:
 * 1. Overpass API (OpenStreetMap) - Arazi kullanım (landuse) verileri
 * 2. Nominatim - Ters coğrafi kodlama (adres, alan tipi)
 * 3. TKGM CBS - Kadastro parsel bilgileri (varsa)
 *
 * Kontrol Edilen Kriterler:
 * - Bina tipi ile çevredeki arazi kullanımı uyumu
 * - Koruma alanı / sit alanı kontrolü
 * - Yapı yoğunluğu analizi
 * - Belediye sınırları ve idari alan kontrolü
 */

// Bina tipi → uyumlu arazi kullanımları eşleştirmesi
const BUILDING_LANDUSE_COMPATIBILITY = {
  'Ofis': {
    compatible: ['commercial', 'retail', 'office', 'mixed', 'centre'],
    partiallyCompatible: ['residential', 'industrial', 'institutional'],
    incompatible: ['farmland', 'forest', 'meadow', 'nature_reserve', 'military']
  },
  'Konut': {
    compatible: ['residential', 'mixed'],
    partiallyCompatible: ['commercial', 'village_green', 'recreation_ground'],
    incompatible: ['industrial', 'military', 'landfill', 'quarry', 'farmland']
  },
  'AVM': {
    compatible: ['commercial', 'retail', 'mixed', 'centre'],
    partiallyCompatible: ['residential', 'industrial'],
    incompatible: ['farmland', 'forest', 'nature_reserve', 'military', 'cemetery']
  },
  'Otel': {
    compatible: ['commercial', 'retail', 'mixed', 'tourism', 'centre'],
    partiallyCompatible: ['residential', 'recreation_ground'],
    incompatible: ['industrial', 'military', 'landfill', 'farmland']
  },
  'Hastane': {
    compatible: ['institutional', 'commercial', 'mixed', 'residential'],
    partiallyCompatible: ['retail', 'recreation_ground'],
    incompatible: ['industrial', 'military', 'landfill', 'quarry']
  },
  'Okul': {
    compatible: ['institutional', 'residential', 'mixed', 'education'],
    partiallyCompatible: ['commercial', 'recreation_ground'],
    incompatible: ['industrial', 'military', 'landfill', 'quarry']
  },
  'Fabrika': {
    compatible: ['industrial', 'commercial'],
    partiallyCompatible: ['mixed', 'retail', 'construction'],
    incompatible: ['residential', 'nature_reserve', 'forest', 'cemetery']
  },
  'Depo': {
    compatible: ['industrial', 'commercial'],
    partiallyCompatible: ['mixed', 'retail', 'construction'],
    incompatible: ['residential', 'nature_reserve', 'forest']
  },
  'Kamu': {
    compatible: ['institutional', 'commercial', 'mixed', 'residential', 'centre'],
    partiallyCompatible: ['retail', 'recreation_ground'],
    incompatible: ['industrial', 'military', 'landfill']
  },
  'Karma': {
    compatible: ['mixed', 'commercial', 'residential', 'centre'],
    partiallyCompatible: ['retail', 'industrial', 'institutional'],
    incompatible: ['military', 'landfill', 'quarry']
  }
};

// Hassas alan türleri
const SENSITIVE_AREAS = [
  'nature_reserve', 'national_park', 'protected_area', 'water_protection',
  'heritage', 'historic', 'archaeological_site', 'conservation'
];

export const useZoningCompliance = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Overpass API ile çevredeki arazi kullanımını sorgula
   */
  const getLandUseData = useCallback(async (lat, lng, radius = 500) => {
    const query = `
      [out:json][timeout:25];
      (
        way["landuse"](around:${radius},${lat},${lng});
        relation["landuse"](around:${radius},${lat},${lng});
        way["leisure"](around:${radius},${lat},${lng});
        node["boundary"="protected_area"](around:${radius * 2},${lat},${lng});
        way["boundary"="protected_area"](around:${radius * 2},${lat},${lng});
        relation["boundary"="protected_area"](around:${radius * 2},${lat},${lng});
        way["historic"](around:${radius},${lat},${lng});
        node["historic"](around:${radius},${lat},${lng});
        way["natural"="water"](around:${radius},${lat},${lng});
        way["natural"="wetland"](around:${radius},${lat},${lng});
      );
      out tags center;
    `;

    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: `data=${encodeURIComponent(query)}`
    });

    if (!response.ok) throw new Error(`Overpass API hatası: ${response.status}`);
    const data = await response.json();
    return data.elements || [];
  }, []);

  /**
   * Overpass API ile yapı yoğunluğunu sorgula
   */
  const getBuildingDensity = useCallback(async (lat, lng) => {
    const query = `
      [out:json][timeout:15];
      way["building"](around:300,${lat},${lng});
      out count;
    `;

    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: `data=${encodeURIComponent(query)}`
    });

    if (!response.ok) return 0;
    const data = await response.json();
    return data.elements?.[0]?.tags?.total || 0;
  }, []);

  /**
   * Nominatim ile alan bilgisini al
   */
  const getAreaInfo = useCallback(async (lat, lng) => {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1&extratags=1&zoom=18`,
      { headers: { 'Accept-Language': 'tr', 'User-Agent': 'ESG-Building-App/1.0' } }
    );

    if (!response.ok) throw new Error(`Nominatim hatası: ${response.status}`);
    return response.json();
  }, []);

  /**
   * TKGM CBS'den parsel bilgisi almayı dene
   */
  const getParcelInfo = useCallback(async (lat, lng) => {
    try {
      // TKGM'nin halka açık WMS/WFS servisi
      const bbox = `${lng - 0.001},${lat - 0.001},${lng + 0.001},${lat + 0.001}`;
      const url = `https://cbs2.tkgm.gov.tr/cbs/getParselInfoByLngLat?lng=${lng}&lat=${lat}`;

      const response = await fetch(url, {
        headers: { 'Accept': 'application/json' },
        signal: AbortSignal.timeout(5000) // 5sn timeout
      });

      if (!response.ok) return null;
      const data = await response.json();
      return data;
    } catch {
      // TKGM servisi erişilemezse null dön
      return null;
    }
  }, []);

  /**
   * Ana hesaplama fonksiyonu
   */
  const calculateZoningCompliance = useCallback(async (latitude, longitude, buildingType = 'Karma') => {
    setLoading(true);
    setError(null);

    try {
      // Paralel API çağrıları
      const [landUseElements, areaInfo, buildingCount, parcelInfo] = await Promise.all([
        getLandUseData(latitude, longitude).catch(() => []),
        getAreaInfo(latitude, longitude).catch(() => null),
        getBuildingDensity(latitude, longitude).catch(() => 0),
        getParcelInfo(latitude, longitude).catch(() => null)
      ]);

      // Arazi kullanım türlerini çıkar
      const landUseTypes = [];
      const sensitiveAreas = [];
      const historicFeatures = [];
      const waterFeatures = [];

      landUseElements.forEach(el => {
        const tags = el.tags || {};
        if (tags.landuse) landUseTypes.push(tags.landuse);
        if (tags.leisure) landUseTypes.push(tags.leisure);
        if (tags.boundary === 'protected_area') sensitiveAreas.push(tags.name || 'Koruma Alanı');
        if (tags.historic) historicFeatures.push(`${tags.historic}: ${tags.name || 'İsimsiz'}`);
        if (tags.natural === 'water' || tags.natural === 'wetland') waterFeatures.push(tags.name || tags.natural);
      });

      const uniqueLandUse = [...new Set(landUseTypes)];

      // Uyumluluk analizi
      const compatibility = BUILDING_LANDUSE_COMPATIBILITY[buildingType] || BUILDING_LANDUSE_COMPATIBILITY['Karma'];
      let compatibleCount = 0;
      let partialCount = 0;
      let incompatibleCount = 0;
      const compatDetails = [];

      uniqueLandUse.forEach(lu => {
        if (compatibility.compatible.some(c => lu.includes(c))) {
          compatibleCount++;
          compatDetails.push({ landuse: lu, status: 'compatible', label: 'Uyumlu' });
        } else if (compatibility.partiallyCompatible.some(c => lu.includes(c))) {
          partialCount++;
          compatDetails.push({ landuse: lu, status: 'partial', label: 'Kısmen Uyumlu' });
        } else if (compatibility.incompatible.some(c => lu.includes(c))) {
          incompatibleCount++;
          compatDetails.push({ landuse: lu, status: 'incompatible', label: 'Uyumsuz' });
        } else {
          compatDetails.push({ landuse: lu, status: 'neutral', label: 'Nötr' });
        }
      });

      // Hassas alan kontrolü
      const isNearSensitiveArea = sensitiveAreas.length > 0;
      const isNearHistoricArea = historicFeatures.length > 0;
      const isNearWater = waterFeatures.length > 0;

      // Nominatim'den alan bilgileri
      const address = areaInfo?.address || {};
      const municipality = address.city || address.town || address.county || '';
      const district = address.suburb || address.neighbourhood || address.quarter || '';
      const province = address.province || address.state || '';

      // TKGM parsel bilgisi
      const hasParcelInfo = !!parcelInfo;
      let parselData = null;
      if (parcelInfo) {
        parselData = {
          il: parcelInfo.il || province,
          ilce: parcelInfo.ilce || municipality,
          mahalle: parcelInfo.mahalle || district,
          ada: parcelInfo.ada || null,
          parsel: parcelInfo.parsel || null,
          nitelik: parcelInfo.nitelik || null,
          alan: parcelInfo.alan || null,
          mevkii: parcelInfo.mevkii || null
        };
      }

      // Skor hesaplama (0-100)
      let score = 50; // Başlangıç nötr skor
      const reasoning = [];

      // 1. Arazi kullanım uyumu (+/- 20 puan)
      if (uniqueLandUse.length > 0) {
        const totalChecked = compatibleCount + partialCount + incompatibleCount;
        if (totalChecked > 0) {
          const compatRatio = compatibleCount / totalChecked;
          const incompatRatio = incompatibleCount / totalChecked;

          if (compatRatio >= 0.6) {
            score += 20;
            reasoning.push('Arazi kullanımı bina tipi ile büyük ölçüde uyumlu');
          } else if (compatRatio >= 0.3) {
            score += 10;
            reasoning.push('Arazi kullanımı bina tipi ile kısmen uyumlu');
          } else if (incompatRatio >= 0.5) {
            score -= 15;
            reasoning.push('Arazi kullanımı bina tipi ile uyumsuz görünüyor');
          }
        }
      } else {
        // OSM'de landuse verisi yoksa nötr
        reasoning.push('Arazi kullanım verisi bulunamadı (OSM\'de kayıtlı değil)');
      }

      // 2. Hassas alan yakınlığı (-15 puan)
      if (isNearSensitiveArea) {
        score -= 15;
        reasoning.push(`Koruma alanı yakınında: ${sensitiveAreas.slice(0, 2).join(', ')}`);
      }

      // 3. Tarihi alan yakınlığı (-10 puan)
      if (isNearHistoricArea) {
        score -= 10;
        reasoning.push(`Tarihi yapı/alan yakınında: ${historicFeatures.slice(0, 2).join(', ')}`);
      }

      // 4. Su kaynağı yakınlığı (bilgilendirme, hafif risk)
      if (isNearWater) {
        score -= 5;
        reasoning.push(`Su kaynağı yakınında: ${waterFeatures.slice(0, 2).join(', ')}`);
      }

      // 5. Yapı yoğunluğu (şehirleşme göstergesi)
      const density = parseInt(buildingCount) || 0;
      if (density > 100) {
        score += 10;
        reasoning.push(`Yüksek yapılaşma bölgesi (${density} bina / 300m)`);
      } else if (density > 30) {
        score += 5;
        reasoning.push(`Orta yapılaşma bölgesi (${density} bina / 300m)`);
      } else if (density < 5) {
        // Çok düşük yoğunluk - kentsel alan dışı olabilir
        if (buildingType !== 'Fabrika' && buildingType !== 'Depo') {
          score -= 5;
          reasoning.push(`Düşük yapılaşma bölgesi (${density} bina / 300m)`);
        }
      }

      // 6. Belediye sınırları (+5 puan il merkezi)
      if (municipality) {
        score += 5;
        reasoning.push(`Belediye sınırları içinde: ${municipality}`);
      }

      // 7. TKGM parsel bilgisi varsa bonus
      if (hasParcelInfo && parselData?.ada) {
        score += 5;
        reasoning.push(`Kadastro parsel bilgisi mevcut: Ada ${parselData.ada}, Parsel ${parselData.parsel}`);
        if (parselData.nitelik) {
          reasoning.push(`Parsel niteliği: ${parselData.nitelik}`);
        }
      }

      // Skoru 0-100 aralığına sınırla
      score = Math.max(0, Math.min(100, score));

      // ESG skor değeri hesapla (UYGUNLUK seçenekleri)
      let scoreValue;
      if (score >= 75) {
        scoreValue = 'Tam Uygun';
      } else if (score >= 55) {
        scoreValue = 'Büyük Ölçüde';
      } else if (score >= 35) {
        scoreValue = 'Kısmen';
      } else {
        scoreValue = 'Uygun Değil';
      }

      const result = {
        score,
        scoreValue,
        buildingType,
        timestamp: new Date().toISOString(),
        source: 'OpenStreetMap + Nominatim + TKGM',

        // Arazi kullanım analizi
        landUse: {
          types: uniqueLandUse,
          compatibility: compatDetails,
          compatibleCount,
          partialCount,
          incompatibleCount
        },

        // Alan bilgileri
        areaInfo: {
          municipality,
          district,
          province,
          fullAddress: areaInfo?.display_name || ''
        },

        // Hassas alanlar
        sensitiveAreas: {
          protectedAreas: sensitiveAreas,
          historicFeatures,
          waterFeatures,
          isNearSensitiveArea,
          isNearHistoricArea,
          isNearWater
        },

        // Yapı yoğunluğu
        buildingDensity: density,

        // TKGM Parsel bilgisi
        parcelInfo: parselData,
        hasParcelInfo,

        // Analiz sonucu
        reasoning,
        confidence: uniqueLandUse.length > 0 ? 'Yüksek' : density > 10 ? 'Orta' : 'Düşük'
      };

      setLoading(false);
      return result;

    } catch (err) {
      setError(err.message);
      setLoading(false);

      // Hata durumunda demo veri
      return {
        score: 50,
        scoreValue: 'Kısmen',
        buildingType,
        timestamp: new Date().toISOString(),
        source: 'Demo (API erişim hatası)',
        landUse: { types: [], compatibility: [], compatibleCount: 0, partialCount: 0, incompatibleCount: 0 },
        areaInfo: { municipality: '', district: '', province: '', fullAddress: '' },
        sensitiveAreas: { protectedAreas: [], historicFeatures: [], waterFeatures: [], isNearSensitiveArea: false, isNearHistoricArea: false, isNearWater: false },
        buildingDensity: 0,
        parcelInfo: null,
        hasParcelInfo: false,
        reasoning: ['API erişim hatası nedeniyle varsayılan değer kullanıldı'],
        confidence: 'Düşük'
      };
    }
  }, [getLandUseData, getAreaInfo, getBuildingDensity, getParcelInfo]);

  /**
   * Skor değerine göre renk
   */
  const getZoningScoreColor = useCallback((scoreValue) => {
    switch (scoreValue) {
      case 'Tam Uygun': return '#10b981';
      case 'Büyük Ölçüde': return '#22c55e';
      case 'Kısmen': return '#f59e0b';
      case 'Uygun Değil': return '#ef4444';
      default: return '#64748b';
    }
  }, []);

  return {
    loading,
    error,
    calculateZoningCompliance,
    getZoningScoreColor
  };
};

export default useZoningCompliance;
