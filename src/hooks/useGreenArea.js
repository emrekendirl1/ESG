import { useState, useCallback } from 'react';

/**
 * Yeşil Alan / Park Yakınlık Analizi Hook'u
 *
 * Bina koordinatlarından en yakın park, yeşil alan, orman, bahçe vb. mesafesini hesaplar.
 * Çevredeki yeşil alan yoğunluğunu ve çeşitliliğini analiz eder.
 *
 * Veri Kaynakları:
 * 1. Overpass API (OpenStreetMap) - Park, bahçe, yeşil alan, orman, oyun alanı
 * 2. Nominatim - Ters coğrafi kodlama (alan adı çözümleme)
 *
 * ESG Parametresi: SOC-SI04 (Park/Yeşil Alan Mesafesi)
 */

// Birden fazla Overpass endpoint
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
];

/**
 * Yeşil alan türleri - Türkçe isim, ikon ve ağırlık
 * Ağırlık: büyük parklar > küçük bahçeler
 */
const GREEN_AREA_TYPES = {
  park:              { name: 'Park',              icon: '🌳', weight: 3 },
  garden:            { name: 'Bahçe',             icon: '🌿', weight: 2 },
  nature_reserve:    { name: 'Doğa Koruma Alanı', icon: '🏞️', weight: 4 },
  forest:            { name: 'Orman',             icon: '🌲', weight: 4 },
  playground:        { name: 'Çocuk Oyun Alanı',  icon: '🎠', weight: 2 },
  grass:             { name: 'Çim Alan',           icon: '🟩', weight: 1 },
  meadow:            { name: 'Çayır',             icon: '🌾', weight: 2 },
  village_green:     { name: 'Köy Meydanı',       icon: '🏡', weight: 2 },
  dog_park:          { name: 'Köpek Parkı',       icon: '🐕', weight: 1 },
  botanical_garden:  { name: 'Botanik Bahçe',     icon: '🌺', weight: 3 },
};

/**
 * Mesafeden ESG skoru (MESAFE option set)
 */
export const getGreenAreaScoreValue = (meters) => {
  if (meters <= 300) return 'Çok Yakın';   // 0-300m / 0-5 dk
  if (meters <= 500) return 'Yakın';        // 300-500m / 5-7 dk
  if (meters <= 800) return 'Orta';         // 500-800m / 8-10 dk
  return 'Uzak';                            // 800m+
};

/**
 * Mesafeye göre renk
 */
export const getGreenAreaDistanceColor = (meters) => {
  if (meters <= 300) return '#10b981';
  if (meters <= 500) return '#22c55e';
  if (meters <= 800) return '#f59e0b';
  return '#ef4444';
};

/**
 * Yeşil alan yoğunluğuna göre renk
 */
export const getGreenDensityColor = (density) => {
  if (density >= 10) return '#059669';
  if (density >= 5) return '#10b981';
  if (density >= 2) return '#f59e0b';
  return '#ef4444';
};

/**
 * Haversine formülü - metre
 */
function calculateDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Yürüme süresi tahmini (dakika)
 */
function estimateWalkingTime(distanceMeters) {
  return Math.round(distanceMeters / (5000 / 60)); // 5 km/saat
}

/**
 * Overpass API'ye retry ile sorgu
 */
async function queryOverpassWithRetry(query) {
  let lastError = null;

  for (let i = 0; i < OVERPASS_ENDPOINTS.length; i++) {
    const endpoint = OVERPASS_ENDPOINTS[i];
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const response = await fetch(endpoint, {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      return await response.json();
    } catch (err) {
      lastError = err;
    }
  }

  throw new Error(`Tüm Overpass endpointleri başarısız: ${lastError?.message}`);
}

/**
 * Nominatim ile yeşil alan adı çözümleme
 */
async function getAreaName(lat, lon) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=17&addressdetails=1`,
      {
        headers: { 'User-Agent': 'ESGBuildingApp/1.0' },
        signal: controller.signal
      }
    );

    clearTimeout(timeoutId);
    if (!response.ok) return null;

    const data = await response.json();
    const addr = data.address;
    return addr?.road || addr?.neighbourhood || addr?.suburb || null;
  } catch {
    return null;
  }
}

/**
 * Yeşil alan türünü belirle
 */
function resolveGreenType(tags) {
  if (tags?.leisure === 'park') return 'park';
  if (tags?.leisure === 'garden' || tags?.leisure === 'botanical') return tags?.garden_type === 'botanical' ? 'botanical_garden' : 'garden';
  if (tags?.leisure === 'nature_reserve') return 'nature_reserve';
  if (tags?.leisure === 'playground') return 'playground';
  if (tags?.leisure === 'dog_park') return 'dog_park';
  if (tags?.landuse === 'forest') return 'forest';
  if (tags?.landuse === 'grass') return 'grass';
  if (tags?.landuse === 'meadow') return 'meadow';
  if (tags?.landuse === 'village_green') return 'village_green';
  if (tags?.natural === 'wood') return 'forest';
  if (tags?.natural === 'grassland') return 'meadow';
  return 'park'; // fallback
}

/**
 * Yeşil alan adını çözümle
 */
function resolveGreenName(tags, typeKey, streetName) {
  const typeInfo = GREEN_AREA_TYPES[typeKey] || GREEN_AREA_TYPES.park;

  if (tags?.name) return tags.name;
  if (tags?.description) return tags.description;
  if (streetName) return `${streetName} ${typeInfo.name}`;
  return typeInfo.name;
}

/**
 * Hook: Yeşil Alan Yakınlık Analizi
 */
export const useGreenArea = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Yakındaki yeşil alanları bul
   */
  const findNearbyGreenAreas = useCallback(async (lat, lng, radiusMeters = 1000) => {
    const query = `
      [out:json][timeout:25];
      (
        // Parklar ve bahçeler
        node["leisure"="park"](around:${radiusMeters},${lat},${lng});
        way["leisure"="park"](around:${radiusMeters},${lat},${lng});
        relation["leisure"="park"](around:${radiusMeters},${lat},${lng});
        node["leisure"="garden"](around:${radiusMeters},${lat},${lng});
        way["leisure"="garden"](around:${radiusMeters},${lat},${lng});
        // Doğa alanları
        way["leisure"="nature_reserve"](around:${radiusMeters},${lat},${lng});
        relation["leisure"="nature_reserve"](around:${radiusMeters},${lat},${lng});
        way["landuse"="forest"](around:${radiusMeters},${lat},${lng});
        way["natural"="wood"](around:${radiusMeters},${lat},${lng});
        // Oyun alanları
        node["leisure"="playground"](around:${radiusMeters},${lat},${lng});
        way["leisure"="playground"](around:${radiusMeters},${lat},${lng});
        // Çim ve çayır
        way["landuse"="grass"](around:${radiusMeters},${lat},${lng});
        way["landuse"="meadow"](around:${radiusMeters},${lat},${lng});
        way["landuse"="village_green"](around:${radiusMeters},${lat},${lng});
        // Köpek parkı
        node["leisure"="dog_park"](around:${radiusMeters},${lat},${lng});
        way["leisure"="dog_park"](around:${radiusMeters},${lat},${lng});
      );
      out center;
    `;

    const data = await queryOverpassWithRetry(query);

    if (!data.elements || data.elements.length === 0) {
      return [];
    }

    const areas = data.elements
      .map(el => {
        const areaLat = el.lat || el.center?.lat;
        const areaLng = el.lon || el.center?.lon;
        if (!areaLat || !areaLng) return null;

        const distance = calculateDistanceMeters(lat, lng, areaLat, areaLng);
        const typeKey = resolveGreenType(el.tags);
        const typeInfo = GREEN_AREA_TYPES[typeKey] || GREEN_AREA_TYPES.park;

        return {
          id: el.id,
          type: typeKey,
          typeName: typeInfo.name,
          icon: typeInfo.icon,
          weight: typeInfo.weight,
          lat: areaLat,
          lng: areaLng,
          distance,
          walkingTime: estimateWalkingTime(distance),
          tags: el.tags,
          hasRealName: !!el.tags?.name
        };
      })
      .filter(a => a !== null)
      .sort((a, b) => a.distance - b.distance);

    // Duplicate kaldır (aynı alan birden fazla element olabilir, 50m içindekiler)
    const unique = [];
    for (const area of areas) {
      const isDuplicate = unique.some(existing =>
        calculateDistanceMeters(existing.lat, existing.lng, area.lat, area.lng) < 50 &&
        existing.type === area.type
      );
      if (!isDuplicate) unique.push(area);
    }

    return unique;
  }, []);

  /**
   * Ana hesaplama fonksiyonu
   */
  const calculateGreenAreaAccess = useCallback(async (latitude, longitude) => {
    setLoading(true);
    setError(null);

    try {
      if (!latitude || !longitude) {
        throw new Error('Koordinat gerekli');
      }

      // 1km yarıçap
      let areas = await findNearbyGreenAreas(latitude, longitude, 1000);

      // Bulamazsa 2km'ye genişlet
      if (areas.length === 0) {
        areas = await findNearbyGreenAreas(latitude, longitude, 2000);
      }

      if (areas.length === 0) {
        setLoading(false);
        setError('Yakında yeşil alan bulunamadı');
        return getFallbackData({ lat: latitude, lng: longitude });
      }

      // En yakın 5 isimsiz alan için Nominatim ile ad çözümle
      const nameless = areas.filter(a => !a.hasRealName).slice(0, 5);
      for (const area of nameless) {
        const streetName = await getAreaName(area.lat, area.lng);
        area.name = resolveGreenName(area.tags, area.type, streetName);
        await new Promise(resolve => setTimeout(resolve, 300)); // rate limit
      }

      // İsimli alanları çözümle
      for (const area of areas) {
        if (!area.name) {
          area.name = resolveGreenName(area.tags, area.type, null);
        }
      }

      const nearest = areas[0];

      // Tür dağılımı
      const typeDistribution = {};
      for (const area of areas) {
        if (!typeDistribution[area.type]) {
          typeDistribution[area.type] = { count: 0, nearest: area.distance, typeName: area.typeName, icon: area.icon };
        }
        typeDistribution[area.type].count++;
      }

      // Yeşil alan çeşitliliği (kaç farklı tür)
      const diversity = Object.keys(typeDistribution).length;

      // Ağırlıklı yeşil alan skoru (yakınlık + çeşitlilik + yoğunluk)
      const proximityScore = nearest.distance <= 200 ? 40 : nearest.distance <= 400 ? 30 : nearest.distance <= 600 ? 20 : 10;
      const densityScore = Math.min(30, areas.length * 3);
      const diversityScore = Math.min(30, diversity * 6);
      const greenScore = Math.min(100, proximityScore + densityScore + diversityScore);

      // Reasoning (analiz detayları)
      const reasoning = [];
      reasoning.push(`${areas.length} yeşil alan bulundu (${diversity} farklı tür)`);
      reasoning.push(`En yakın: ${nearest.name || nearest.typeName} - ${nearest.distance}m (${nearest.walkingTime} dk yürüme)`);

      if (areas.some(a => a.type === 'nature_reserve' || a.type === 'forest')) {
        reasoning.push('Bölgede doğa koruma alanı/orman mevcut');
      }
      if (areas.some(a => a.type === 'playground')) {
        reasoning.push('Çocuk oyun alanı erişimi var');
      }
      if (areas.filter(a => a.type === 'park').length >= 3) {
        reasoning.push('Bölgede yüksek park yoğunluğu');
      }
      if (nearest.distance > 800) {
        reasoning.push('En yakın yeşil alan 800m üzerinde - yürüme mesafesi dışında');
      }

      const result = {
        coordinates: { lat: latitude, lng: longitude },
        nearestGreenArea: {
          name: nearest.name,
          type: nearest.type,
          typeName: nearest.typeName,
          icon: nearest.icon,
          distance: nearest.distance,
          walkingTime: nearest.walkingTime,
          lat: nearest.lat,
          lng: nearest.lng,
          hasRealName: nearest.hasRealName
        },
        allGreenAreas: areas.slice(0, 15),
        totalFound: areas.length,
        typeDistribution,
        diversity,
        greenScore,
        scoreValue: getGreenAreaScoreValue(nearest.distance),
        distanceColor: getGreenAreaDistanceColor(nearest.distance),
        reasoning,
        source: 'OpenStreetMap (Overpass API)',
        fetchedAt: new Date().toISOString(),
        isDemo: false
      };

      setLoading(false);
      return result;

    } catch (err) {
      setError(err.message);
      setLoading(false);
      return getFallbackData({ lat: latitude, lng: longitude });
    }
  }, [findNearbyGreenAreas]);

  return {
    loading,
    error,
    calculateGreenAreaAccess,
    getGreenAreaScoreValue,
    getGreenAreaDistanceColor,
    getGreenDensityColor
  };
};

/**
 * Fallback veri
 */
function getFallbackData(coords) {
  return {
    coordinates: coords,
    nearestGreenArea: {
      name: 'Yeşil alan bilgisi alınamadı',
      type: 'park',
      typeName: 'Bilinmiyor',
      icon: '🌳',
      distance: null,
      walkingTime: null,
      lat: null,
      lng: null,
      hasRealName: false
    },
    allGreenAreas: [],
    totalFound: 0,
    typeDistribution: {},
    diversity: 0,
    greenScore: 0,
    scoreValue: 'Orta',
    distanceColor: '#f59e0b',
    reasoning: ['API erişim hatası - lütfen tekrar deneyin'],
    source: 'Veri alınamadı',
    fetchedAt: new Date().toISOString(),
    isDemo: true,
    noData: true
  };
}

export default useGreenArea;
