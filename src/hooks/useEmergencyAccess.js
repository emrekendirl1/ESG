import { useState, useCallback } from 'react';

/**
 * Acil Servis Erişim Hook'u
 *
 * Bina adresinden en yakın hastaneye erişim süresini hesaplar
 * Overpass API (OpenStreetMap) + Haversine formülü kullanır
 *
 * Ücretsiz ve API key gerektirmez
 */

/**
 * Erişim süresinden ESG skoru belirler (SOC-EM01 parametresi için)
 * @param {number} minutes - Dakika cinsinden erişim süresi
 * @returns {string} - ESG skor değeri
 */
export const getEmergencyAccessScoreValue = (minutes) => {
  // Erişim süresi değerlendirmesi:
  // 0-5 dk: Çok Yakın (4 puan)
  // 5-10 dk: Yakın (3 puan)
  // 10-15 dk: Orta (2 puan)
  // 15+ dk: Uzak (1 puan)

  if (minutes <= 5) return 'Çok Yakın';
  if (minutes <= 10) return 'Yakın';
  if (minutes <= 15) return 'Orta';
  return 'Uzak';
};

/**
 * Erişim süresine göre renk döndürür
 * @param {number} minutes
 * @returns {string} - Hex renk kodu
 */
export const getAccessTimeColor = (minutes) => {
  if (minutes <= 5) return '#10b981'; // Yeşil
  if (minutes <= 10) return '#eab308'; // Sarı
  if (minutes <= 15) return '#f97316'; // Turuncu
  return '#ef4444'; // Kırmızı
};

/**
 * Haversine formülü ile iki koordinat arası mesafe (km)
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Dünya yarıçapı (km)
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

/**
 * Mesafeden tahmini süre hesapla (şehir içi trafik varsayımı)
 * Ortalama 30 km/saat şehir içi hız
 */
function estimateDrivingTime(distanceKm) {
  const avgSpeedKmh = 30; // Şehir içi ortalama hız
  const timeHours = distanceKm / avgSpeedKmh;
  return Math.round(timeHours * 60); // Dakika olarak döndür
}

/**
 * Acil servis erişim hook'u
 */
export const useEmergencyAccess = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Overpass API ile yakındaki hastaneleri bul
   */
  const findNearbyHospitals = useCallback(async (lat, lng, radiusMeters = 10000) => {
    try {
      // Overpass API sorgusu - hastane ve acil servis
      const query = `
        [out:json][timeout:25];
        (
          node["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
          way["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
          node["emergency"="yes"](around:${radiusMeters},${lat},${lng});
          node["healthcare"="hospital"](around:${radiusMeters},${lat},${lng});
        );
        out center;
      `;

      const response = await fetch(
        'https://overpass-api.de/api/interpreter',
        {
          method: 'POST',
          body: `data=${encodeURIComponent(query)}`,
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      if (!response.ok) throw new Error('Hastane arama hatası');

      const data = await response.json();

      // Hastaneleri mesafeye göre sırala
      const hospitals = data.elements
        .map(el => {
          const hospitalLat = el.lat || el.center?.lat;
          const hospitalLng = el.lon || el.center?.lon;

          if (!hospitalLat || !hospitalLng) return null;

          const distance = calculateDistance(lat, lng, hospitalLat, hospitalLng);

          return {
            id: el.id,
            name: el.tags?.name || 'İsimsiz Hastane',
            type: el.tags?.amenity || el.tags?.healthcare || 'hospital',
            lat: hospitalLat,
            lng: hospitalLng,
            distance: Math.round(distance * 100) / 100, // km
            estimatedTime: estimateDrivingTime(distance) // dakika
          };
        })
        .filter(h => h !== null)
        .sort((a, b) => a.distance - b.distance);

      return hospitals;
    } catch (err) {
      return [];
    }
  }, []);

  /**
   * En yakın hastane erişim süresini hesapla
   * @param {number} latitude - Enlem
   * @param {number} longitude - Boylam
   */
  const calculateEmergencyAccess = useCallback(async (latitude, longitude) => {
    setLoading(true);
    setError(null);

    try {
      if (!latitude || !longitude) {
        throw new Error('Koordinat gerekli (enlem ve boylam)');
      }

      const coords = {
        lat: latitude,
        lng: longitude
      };

      // Yakındaki hastaneleri bul (10km yarıçap)
      let hospitals = await findNearbyHospitals(coords.lat, coords.lng, 10000);

      // Hastane bulunamazsa yarıçapı genişlet
      if (hospitals.length === 0) {
        hospitals = await findNearbyHospitals(coords.lat, coords.lng, 25000);
      }

      if (hospitals.length === 0) {
        // Demo veri döndür
        setLoading(false);
        return getDemoEmergencyData(coords);
      }

      // En yakın hastane
      const nearest = hospitals[0];

      const result = {
        coordinates: coords,
        nearestHospital: {
          name: nearest.name,
          distance: nearest.distance,
          estimatedTime: nearest.estimatedTime,
          lat: nearest.lat,
          lng: nearest.lng
        },
        allHospitals: hospitals.slice(0, 5), // En yakın 5 hastane
        scoreValue: getEmergencyAccessScoreValue(nearest.estimatedTime),
        accessTimeColor: getAccessTimeColor(nearest.estimatedTime),
        source: 'OpenStreetMap (Overpass API)',
        fetchedAt: new Date().toISOString()
      };

      setLoading(false);
      return result;

    } catch (err) {
      setError(err.message);
      setLoading(false);
      return null;
    }
  }, [findNearbyHospitals]);

  return {
    loading,
    error,
    calculateEmergencyAccess,
    getEmergencyAccessScoreValue,
    getAccessTimeColor
  };
};

/**
 * Demo veri (hastane bulunamazsa)
 */
function getDemoEmergencyData(coords) {
  // Koordinata göre deterministik değer
  const seed = Math.abs(Math.floor((coords.lat * 100 + coords.lng * 10) % 20));
  const estimatedTime = 5 + seed; // 5-25 dakika arası

  return {
    coordinates: coords,
    nearestHospital: {
      name: 'Tahmini En Yakın Hastane',
      distance: Math.round((estimatedTime / 2) * 10) / 10,
      estimatedTime: estimatedTime,
      lat: coords.lat + 0.01,
      lng: coords.lng + 0.01
    },
    allHospitals: [],
    scoreValue: getEmergencyAccessScoreValue(estimatedTime),
    accessTimeColor: getAccessTimeColor(estimatedTime),
    source: 'Tahmini (Hastane verisi bulunamadı)',
    fetchedAt: new Date().toISOString(),
    isDemo: true
  };
}

export default useEmergencyAccess;
