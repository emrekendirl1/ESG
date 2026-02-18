import { useState, useCallback } from 'react';

/**
 * Toplu Taşıma Erişim Hook'u
 *
 * Bina adresinden en yakın toplu taşıma duraklarına erişim mesafesini hesaplar
 * Birden fazla Overpass API endpoint + Nominatim ile durak adı çözümleme
 *
 * Ücretsiz ve API key gerektirmez
 */

// Birden fazla Overpass endpoint - biri hata verirse diğerini dene
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
];

/**
 * Mesafeden ESG skoru belirler (ENV-U01 parametresi için)
 * @param {number} meters - Metre cinsinden mesafe
 * @returns {string} - ESG skor değeri
 */
export const getPublicTransportScoreValue = (meters) => {
  if (meters <= 300) return 'Çok Yakın';
  if (meters <= 500) return 'Yakın';
  if (meters <= 800) return 'Orta';
  return 'Uzak';
};

/**
 * Mesafeye göre renk döndürür
 */
export const getTransportDistanceColor = (meters) => {
  if (meters <= 300) return '#10b981';
  if (meters <= 500) return '#eab308';
  if (meters <= 800) return '#f97316';
  return '#ef4444';
};

/**
 * Haversine formülü ile iki koordinat arası mesafe (metre)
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
 * Mesafeden tahmini yürüme süresi (dakika)
 */
function estimateWalkingTime(distanceMeters) {
  const avgSpeedMps = 5000 / 60; // 5 km/saat
  return Math.round(distanceMeters / avgSpeedMps);
}

/**
 * Toplu taşıma türü için Türkçe isim ve ikon
 */
const TRANSPORT_TYPES = {
  bus_stop: { name: 'Otobüs Durağı', icon: '🚌' },
  bus_station: { name: 'Otobüs Terminali', icon: '🚌' },
  tram_stop: { name: 'Tramvay Durağı', icon: '🚊' },
  subway_entrance: { name: 'Metro Girişi', icon: '🚇' },
  station: { name: 'İstasyon', icon: '🚉' },
  ferry_terminal: { name: 'Feribot İskelesi', icon: '⛴️' },
  taxi: { name: 'Taksi Durağı', icon: '🚕' },
  default: { name: 'Toplu Taşıma', icon: '🚏' }
};

/**
 * Overpass API'ye retry ile sorgu gönder
 * Birden fazla endpoint deneyerek güvenilirliği artır
 */
async function queryOverpassWithRetry(query, maxRetries = OVERPASS_ENDPOINTS.length) {
  let lastError = null;

  for (let i = 0; i < maxRetries; i++) {
    const endpoint = OVERPASS_ENDPOINTS[i % OVERPASS_ENDPOINTS.length];
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

      const response = await fetch(endpoint, {
        method: 'POST',
        body: `data=${encodeURIComponent(query)}`,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (err) {
      lastError = err;
    }
  }

  throw new Error(`Tüm Overpass endpointleri başarısız: ${lastError?.message}`);
}

/**
 * Nominatim ile durak koordinatından sokak/mahalle adı al
 */
async function getStopStreetName(lat, lon) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
      {
        headers: { 'User-Agent': 'ESGBuildingApp/1.0' },
        signal: controller.signal
      }
    );

    clearTimeout(timeoutId);

    if (!response.ok) return null;
    const data = await response.json();

    const addr = data.address;
    // Sokak > mahalle > semt sırasıyla isim döndür
    return addr?.road || addr?.neighbourhood || addr?.suburb || addr?.quarter || null;
  } catch {
    return null;
  }
}

/**
 * Durak adını çözümle - OSM name tag'i yoksa sokak adı kullan
 */
function resolveStopName(el, typeInfo, streetName) {
  // 1. OSM name tag'i varsa kullan
  if (el.tags?.name) return el.tags.name;

  // 2. OSM description veya local_ref varsa kullan
  if (el.tags?.description) return el.tags.description;
  if (el.tags?.local_ref) return `${typeInfo.name} ${el.tags.local_ref}`;

  // 3. Sokak adı varsa "Sokak Adı Durağı" şeklinde döndür
  if (streetName) return `${streetName} ${typeInfo.name}`;

  // 4. Ref (hat numarası) varsa kullan
  if (el.tags?.ref) return `${typeInfo.name} (Hat ${el.tags.ref})`;
  if (el.tags?.route_ref) return `${typeInfo.name} (Hat ${el.tags.route_ref})`;

  // 5. Fallback - tür adı + OSM ID
  return `${typeInfo.name} #${el.id}`;
}

/**
 * Toplu taşıma erişim hook'u
 */
export const usePublicTransport = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Overpass API ile yakındaki toplu taşıma duraklarını bul
   */
  const findNearbyTransportStops = useCallback(async (lat, lng, radiusMeters = 1000) => {
    try {
      const query = `
        [out:json][timeout:25];
        (
          node["highway"="bus_stop"](around:${radiusMeters},${lat},${lng});
          node["public_transport"="stop_position"](around:${radiusMeters},${lat},${lng});
          node["public_transport"="platform"](around:${radiusMeters},${lat},${lng});
          node["railway"="tram_stop"](around:${radiusMeters},${lat},${lng});
          node["railway"="station"](around:${radiusMeters},${lat},${lng});
          node["railway"="subway_entrance"](around:${radiusMeters},${lat},${lng});
          node["amenity"="bus_station"](around:${radiusMeters},${lat},${lng});
          node["amenity"="ferry_terminal"](around:${radiusMeters},${lat},${lng});
        );
        out body;
      `;

      const data = await queryOverpassWithRetry(query);

      if (!data.elements || data.elements.length === 0) {
        return [];
      }

      // İlk 5 durağın sokak adını çözmek için Nominatim kullan
      // (rate limit aşmamak için hepsini değil sadece en yakınları)
      const rawStops = data.elements
        .filter(el => el.lat && el.lon)
        .map(el => ({
          el,
          distance: calculateDistanceMeters(lat, lng, el.lat, el.lon)
        }))
        .sort((a, b) => a.distance - b.distance);

      // En yakın 5 isimsiz durak için sokak adı çözümle
      const streetNames = new Map();
      const namelessStops = rawStops.filter(s => !s.el.tags?.name).slice(0, 5);

      // Nominatim'e sırayla istek at (rate limit: 1/saniye)
      for (const stop of namelessStops) {
        const streetName = await getStopStreetName(stop.el.lat, stop.el.lon);
        if (streetName) {
          streetNames.set(stop.el.id, streetName);
        }
        // Nominatim rate limit - kısa bekleme
        await new Promise(resolve => setTimeout(resolve, 300));
      }

      // Durakları oluştur
      const stops = rawStops.map(({ el, distance }) => {
        let type = 'default';
        if (el.tags?.highway === 'bus_stop') type = 'bus_stop';
        else if (el.tags?.amenity === 'bus_station') type = 'bus_station';
        else if (el.tags?.railway === 'tram_stop') type = 'tram_stop';
        else if (el.tags?.railway === 'subway_entrance') type = 'subway_entrance';
        else if (el.tags?.railway === 'station') type = 'station';
        else if (el.tags?.amenity === 'ferry_terminal') type = 'ferry_terminal';

        const typeInfo = TRANSPORT_TYPES[type] || TRANSPORT_TYPES.default;
        const streetName = streetNames.get(el.id);

        return {
          id: el.id,
          name: resolveStopName(el, typeInfo, streetName),
          type,
          typeName: typeInfo.name,
          icon: typeInfo.icon,
          lat: el.lat,
          lng: el.lon,
          distance,
          walkingTime: estimateWalkingTime(distance),
          routes: el.tags?.route_ref || el.tags?.ref || null,
          streetName: streetName || el.tags?.['addr:street'] || null,
          hasRealName: !!el.tags?.name
        };
      });

      // Duplicate kaldır - mesafe bazlı (aynı durak birden fazla node olabilir, 30m içindekiler)
      const uniqueStops = [];
      for (const stop of stops) {
        const isDuplicate = uniqueStops.some(existing =>
          calculateDistanceMeters(existing.lat, existing.lng, stop.lat, stop.lng) < 30
        );
        if (!isDuplicate) {
          uniqueStops.push(stop);
        }
      }

      return uniqueStops;
    } catch (err) {
      return [];
    }
  }, []);

  /**
   * En yakın toplu taşıma erişimini hesapla
   */
  const calculatePublicTransportAccess = useCallback(async (latitude, longitude) => {
    setLoading(true);
    setError(null);

    try {
      if (!latitude || !longitude) {
        throw new Error('Koordinat gerekli (enlem ve boylam)');
      }

      const coords = { lat: latitude, lng: longitude };

      // 1km yarıçap ile dene
      let stops = await findNearbyTransportStops(coords.lat, coords.lng, 1000);

      // Bulamazsa 2km'ye genişlet
      if (stops.length === 0) {
        stops = await findNearbyTransportStops(coords.lat, coords.lng, 2000);
      }

      if (stops.length === 0) {
        // Tüm Overpass endpointleri başarısız veya gerçekten durak yok
        // Nominatim ile bölge bilgisi alıp daha anlamlı fallback ver
        setLoading(false);
        setError('Yakında toplu taşıma durağı bulunamadı');
        return getFallbackData(coords);
      }

      const nearest = stops[0];

      // Türe göre grupla
      const byType = {};
      for (const stop of stops) {
        if (!byType[stop.type]) {
          byType[stop.type] = stop;
        }
      }

      // Tür çeşitliliği (metro + otobüs + tramvay = daha iyi erişim)
      const transportDiversity = Object.keys(byType).length;

      const result = {
        coordinates: coords,
        nearestStop: {
          name: nearest.name,
          type: nearest.type,
          typeName: nearest.typeName,
          icon: nearest.icon,
          distance: nearest.distance,
          walkingTime: nearest.walkingTime,
          routes: nearest.routes,
          lat: nearest.lat,
          lng: nearest.lng,
          streetName: nearest.streetName,
          hasRealName: nearest.hasRealName
        },
        nearestByType: byType,
        allStops: stops.slice(0, 10),
        totalStopsFound: stops.length,
        transportDiversity,
        scoreValue: getPublicTransportScoreValue(nearest.distance),
        distanceColor: getTransportDistanceColor(nearest.distance),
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
  }, [findNearbyTransportStops]);

  return {
    loading,
    error,
    calculatePublicTransportAccess,
    getPublicTransportScoreValue,
    getTransportDistanceColor
  };
};

/**
 * Fallback veri - API'ler çalışmadığında
 * "Veri alınamadı" olarak işaretle, sahte mesafe üretme
 */
function getFallbackData(coords) {
  return {
    coordinates: coords,
    nearestStop: {
      name: 'Durak bilgisi alınamadı',
      type: 'default',
      typeName: 'Bilinmiyor',
      icon: '🚏',
      distance: null,
      walkingTime: null,
      lat: null,
      lng: null,
      hasRealName: false
    },
    nearestByType: {},
    allStops: [],
    totalStopsFound: 0,
    transportDiversity: 0,
    scoreValue: 'Orta', // Veri yoksa ortada bırak, cezalandırma
    distanceColor: '#f97316',
    source: 'Veri alınamadı - Lütfen tekrar deneyin',
    fetchedAt: new Date().toISOString(),
    isDemo: true,
    noData: true
  };
}

export default usePublicTransport;
