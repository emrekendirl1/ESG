import { useState, useCallback } from 'react';

/**
 * Okul / Eğitim Kurumu Yakınlık Analizi Hook'u
 *
 * Bina koordinatlarından en yakın okul, üniversite, anaokulu vb. mesafesini hesaplar.
 * Çevredeki eğitim kurumu yoğunluğunu ve çeşitliliğini analiz eder.
 *
 * Veri Kaynakları:
 * 1. Overpass API (OpenStreetMap) - Okul, üniversite, anaokulu, kütüphane
 * 2. Nominatim - Ters coğrafi kodlama (isim çözümleme)
 *
 * ESG Parametresi: SOC-SI02 (Okul Mesafesi)
 */

// Birden fazla Overpass endpoint
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
];

/**
 * Eğitim kurumu türleri
 */
const SCHOOL_TYPES = {
  school:          { name: 'Okul',              icon: '🏫', weight: 3 },
  university:      { name: 'Üniversite',        icon: '🎓', weight: 4 },
  college:         { name: 'Yüksekokul',        icon: '📚', weight: 3 },
  kindergarten:    { name: 'Anaokulu',           icon: '💒', weight: 2 },
  language_school: { name: 'Dil Okulu',          icon: '🗣️', weight: 1 },
  music_school:    { name: 'Müzik Okulu',        icon: '🎵', weight: 1 },
  library:         { name: 'Kütüphane',          icon: '📖', weight: 2 },
  training:        { name: 'Eğitim Merkezi',     icon: '📋', weight: 1 },
  default:         { name: 'Eğitim Kurumu',      icon: '🏫', weight: 2 }
};

/**
 * Mesafeden ESG skoru (MESAFE option set)
 */
export const getSchoolScoreValue = (meters) => {
  if (meters <= 300) return 'Çok Yakın';
  if (meters <= 500) return 'Yakın';
  if (meters <= 800) return 'Orta';
  return 'Uzak';
};

/**
 * Mesafeye göre renk
 */
export const getSchoolDistanceColor = (meters) => {
  if (meters <= 300) return '#10b981';
  if (meters <= 500) return '#22c55e';
  if (meters <= 800) return '#f59e0b';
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
  return Math.round(distanceMeters / (5000 / 60));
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
 * Nominatim ile sokak/mahalle adı al
 */
async function getStreetName(lat, lon) {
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
 * Eğitim kurumu türünü belirle
 */
function resolveSchoolType(tags) {
  if (tags?.amenity === 'school') return 'school';
  if (tags?.amenity === 'university') return 'university';
  if (tags?.amenity === 'college') return 'college';
  if (tags?.amenity === 'kindergarten') return 'kindergarten';
  if (tags?.amenity === 'language_school') return 'language_school';
  if (tags?.amenity === 'music_school') return 'music_school';
  if (tags?.amenity === 'library') return 'library';
  if (tags?.amenity === 'training') return 'training';
  if (tags?.building === 'school') return 'school';
  if (tags?.building === 'university') return 'university';
  if (tags?.building === 'kindergarten') return 'kindergarten';
  return 'default';
}

/**
 * Okul adını çözümle
 */
function resolveSchoolName(tags, typeKey, streetName) {
  const typeInfo = SCHOOL_TYPES[typeKey] || SCHOOL_TYPES.default;

  if (tags?.name) return tags.name;
  if (tags?.['name:tr']) return tags['name:tr'];
  if (tags?.description) return tags.description;
  if (tags?.operator) return `${tags.operator} ${typeInfo.name}`;
  if (streetName) return `${streetName} ${typeInfo.name}`;
  if (tags?.ref) return `${typeInfo.name} (${tags.ref})`;
  return typeInfo.name;
}

/**
 * Eğitim seviyesini belirle
 */
function resolveEducationLevel(tags) {
  if (tags?.['isced:level'] === '0' || tags?.amenity === 'kindergarten') return 'Okul Öncesi';
  if (tags?.['isced:level'] === '1') return 'İlkokul';
  if (tags?.['isced:level'] === '2') return 'Ortaokul';
  if (tags?.['isced:level'] === '3') return 'Lise';
  if (tags?.amenity === 'university') return 'Üniversite';
  if (tags?.amenity === 'college') return 'Yüksekokul';
  if (tags?.amenity === 'library') return 'Kütüphane';

  // Türkçe isimden tahmin
  const name = (tags?.name || '').toLowerCase();
  if (name.includes('ilkokul') || name.includes('ilköğretim')) return 'İlkokul';
  if (name.includes('ortaokul')) return 'Ortaokul';
  if (name.includes('lise') || name.includes('anadolu')) return 'Lise';
  if (name.includes('üniversite')) return 'Üniversite';
  if (name.includes('anaokulu') || name.includes('kreş')) return 'Okul Öncesi';
  if (name.includes('meslek')) return 'Meslek Lisesi';
  if (name.includes('imam hatip')) return 'İmam Hatip';

  return null;
}

/**
 * Hook: Okul / Eğitim Kurumu Yakınlık Analizi
 */
export const useSchoolProximity = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Yakındaki eğitim kurumlarını bul
   */
  const findNearbySchools = useCallback(async (lat, lng, radiusMeters = 1500) => {
    const query = `
      [out:json][timeout:25];
      (
        // Okullar
        node["amenity"="school"](around:${radiusMeters},${lat},${lng});
        way["amenity"="school"](around:${radiusMeters},${lat},${lng});
        relation["amenity"="school"](around:${radiusMeters},${lat},${lng});
        // Üniversiteler
        node["amenity"="university"](around:${radiusMeters},${lat},${lng});
        way["amenity"="university"](around:${radiusMeters},${lat},${lng});
        relation["amenity"="university"](around:${radiusMeters},${lat},${lng});
        // Yüksekokullar
        node["amenity"="college"](around:${radiusMeters},${lat},${lng});
        way["amenity"="college"](around:${radiusMeters},${lat},${lng});
        // Anaokulları
        node["amenity"="kindergarten"](around:${radiusMeters},${lat},${lng});
        way["amenity"="kindergarten"](around:${radiusMeters},${lat},${lng});
        // Kütüphaneler
        node["amenity"="library"](around:${radiusMeters},${lat},${lng});
        way["amenity"="library"](around:${radiusMeters},${lat},${lng});
        // Dil ve müzik okulları
        node["amenity"="language_school"](around:${radiusMeters},${lat},${lng});
        node["amenity"="music_school"](around:${radiusMeters},${lat},${lng});
        // Building tag'li okullar
        way["building"="school"](around:${radiusMeters},${lat},${lng});
        way["building"="university"](around:${radiusMeters},${lat},${lng});
        way["building"="kindergarten"](around:${radiusMeters},${lat},${lng});
      );
      out center;
    `;

    const data = await queryOverpassWithRetry(query);

    if (!data.elements || data.elements.length === 0) {
      return [];
    }

    const schools = data.elements
      .map(el => {
        const sLat = el.lat || el.center?.lat;
        const sLng = el.lon || el.center?.lon;
        if (!sLat || !sLng) return null;

        const distance = calculateDistanceMeters(lat, lng, sLat, sLng);
        const typeKey = resolveSchoolType(el.tags);
        const typeInfo = SCHOOL_TYPES[typeKey] || SCHOOL_TYPES.default;
        const level = resolveEducationLevel(el.tags);

        return {
          id: el.id,
          type: typeKey,
          typeName: typeInfo.name,
          icon: typeInfo.icon,
          weight: typeInfo.weight,
          lat: sLat,
          lng: sLng,
          distance,
          walkingTime: estimateWalkingTime(distance),
          level,
          tags: el.tags,
          hasRealName: !!el.tags?.name
        };
      })
      .filter(s => s !== null)
      .sort((a, b) => a.distance - b.distance);

    // Duplicate kaldır (aynı kurum birden fazla element, 50m içi)
    const unique = [];
    for (const school of schools) {
      const isDuplicate = unique.some(existing =>
        calculateDistanceMeters(existing.lat, existing.lng, school.lat, school.lng) < 50 &&
        existing.type === school.type
      );
      if (!isDuplicate) unique.push(school);
    }

    return unique;
  }, []);

  /**
   * Ana hesaplama fonksiyonu
   */
  const calculateSchoolProximity = useCallback(async (latitude, longitude) => {
    setLoading(true);
    setError(null);

    try {
      if (!latitude || !longitude) {
        throw new Error('Koordinat gerekli');
      }

      // 1.5km yarıçap (okullar biraz daha geniş alana yayılabilir)
      let schools = await findNearbySchools(latitude, longitude, 1500);

      // Bulamazsa 3km'ye genişlet
      if (schools.length === 0) {
        schools = await findNearbySchools(latitude, longitude, 3000);
      }

      if (schools.length === 0) {
        setLoading(false);
        setError('Yakında eğitim kurumu bulunamadı');
        return getFallbackData({ lat: latitude, lng: longitude });
      }

      // En yakın 5 isimsiz kurum için Nominatim ile ad çözümle
      const nameless = schools.filter(s => !s.hasRealName).slice(0, 5);
      for (const school of nameless) {
        const streetName = await getStreetName(school.lat, school.lng);
        school.name = resolveSchoolName(school.tags, school.type, streetName);
        await new Promise(resolve => setTimeout(resolve, 300));
      }

      // İsimli olanları çözümle
      for (const school of schools) {
        if (!school.name) {
          school.name = resolveSchoolName(school.tags, school.type, null);
        }
      }

      const nearest = schools[0];

      // Tür dağılımı
      const typeDistribution = {};
      for (const school of schools) {
        if (!typeDistribution[school.type]) {
          typeDistribution[school.type] = {
            count: 0,
            nearest: school.distance,
            typeName: school.typeName,
            icon: school.icon
          };
        }
        typeDistribution[school.type].count++;
      }

      // Seviye dağılımı
      const levelDistribution = {};
      for (const school of schools) {
        if (school.level) {
          if (!levelDistribution[school.level]) {
            levelDistribution[school.level] = 0;
          }
          levelDistribution[school.level]++;
        }
      }

      // Çeşitlilik
      const diversity = Object.keys(typeDistribution).length;

      // Reasoning
      const reasoning = [];
      reasoning.push(`${schools.length} eğitim kurumu bulundu (${diversity} farklı tür)`);
      reasoning.push(`En yakın: ${nearest.name || nearest.typeName} - ${nearest.distance}m (${nearest.walkingTime} dk yürüme)`);

      if (schools.some(s => s.type === 'university')) {
        reasoning.push('Bölgede üniversite/yüksekokul mevcut');
      }
      if (schools.some(s => s.type === 'kindergarten')) {
        reasoning.push('Anaokulu erişimi var');
      }
      if (schools.filter(s => s.type === 'school').length >= 3) {
        reasoning.push('Bölgede yüksek okul yoğunluğu');
      }
      if (schools.some(s => s.type === 'library')) {
        reasoning.push('Kütüphane erişimi mevcut');
      }
      if (Object.keys(levelDistribution).length >= 3) {
        reasoning.push('Farklı eğitim seviyelerinde kurumlar mevcut');
      }
      if (nearest.distance > 800) {
        reasoning.push('En yakın eğitim kurumu 800m üzerinde - yürüme mesafesi dışında');
      }

      const result = {
        coordinates: { lat: latitude, lng: longitude },
        nearestSchool: {
          name: nearest.name,
          type: nearest.type,
          typeName: nearest.typeName,
          icon: nearest.icon,
          distance: nearest.distance,
          walkingTime: nearest.walkingTime,
          level: nearest.level,
          lat: nearest.lat,
          lng: nearest.lng,
          hasRealName: nearest.hasRealName
        },
        allSchools: schools.slice(0, 15),
        totalFound: schools.length,
        typeDistribution,
        levelDistribution,
        diversity,
        scoreValue: getSchoolScoreValue(nearest.distance),
        distanceColor: getSchoolDistanceColor(nearest.distance),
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
  }, [findNearbySchools]);

  return {
    loading,
    error,
    calculateSchoolProximity,
    getSchoolScoreValue,
    getSchoolDistanceColor
  };
};

/**
 * Fallback veri
 */
function getFallbackData(coords) {
  return {
    coordinates: coords,
    nearestSchool: {
      name: 'Okul bilgisi alınamadı',
      type: 'default',
      typeName: 'Bilinmiyor',
      icon: '🏫',
      distance: null,
      walkingTime: null,
      level: null,
      lat: null,
      lng: null,
      hasRealName: false
    },
    allSchools: [],
    totalFound: 0,
    typeDistribution: {},
    levelDistribution: {},
    diversity: 0,
    scoreValue: 'Orta',
    distanceColor: '#f59e0b',
    reasoning: ['API erişim hatası - lütfen tekrar deneyin'],
    source: 'Veri alınamadı',
    fetchedAt: new Date().toISOString(),
    isDemo: true,
    noData: true
  };
}

export default useSchoolProximity;
