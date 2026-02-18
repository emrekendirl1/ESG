import { useState, useCallback } from 'react';

/**
 * EV Şarj İstasyonu Hook'u
 *
 * Bina koordinatlarından yakındaki elektrikli araç şarj istasyonlarını bulur
 * Open Charge Map API kullanır
 */

const API_KEY = process.env.REACT_APP_OPEN_CHARGE_MAP_API_KEY || '';
const API_BASE = process.env.REACT_APP_OPEN_CHARGE_MAP_BASE || 'https://api.openchargemap.io/v3/poi/';

/**
 * Şarj istasyonu sayısından ESG skoru belirler (ENV-U04 parametresi için)
 * @param {number} count - Yakındaki şarj istasyonu sayısı
 * @returns {string} - ESG skor değeri
 */
export const getEvChargingScoreValue = (count) => {
  if (count > 5) return '%5+';
  if (count >= 1) return '%1-5';
  return 'Yok';
};

/**
 * Şarj istasyonu sayısına göre renk döndürür
 * @param {number} count
 * @returns {string} - Hex renk kodu
 */
export const getEvChargingColor = (count) => {
  if (count > 5) return '#10b981';
  if (count >= 3) return '#eab308';
  if (count >= 1) return '#f97316';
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
 * Bağlantı tipi ID'den Türkçe isim
 */
const CONNECTION_TYPES = {
  25: 'Type 2 (Mennekes)',
  33: 'CCS (DC)',
  2: 'CHAdeMO',
  1: 'Type 1 (J1772)',
  27: 'Tesla Supercharger',
  30: 'Type 2 (Tethered)',
  0: 'Bilinmiyor'
};

/**
 * EV şarj istasyonu hook'u
 */
export const useEvCharging = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Open Charge Map API ile yakındaki şarj istasyonlarını bul
   */
  const findNearbyChargingStations = useCallback(async (lat, lng, distanceKm = 2) => {
    try {
      const url = `${API_BASE}?output=json&latitude=${lat}&longitude=${lng}&distance=${distanceKm}&distanceunit=KM&maxresults=20&countrycode=TR&key=${API_KEY}`;

      const response = await fetch(url);

      if (!response.ok) throw new Error('EV şarj istasyonu arama hatası');

      const data = await response.json();

      const stations = data.map(station => {
        const addr = station.AddressInfo || {};
        const connections = (station.Connections || []).map(conn => ({
          type: conn.ConnectionType?.Title || CONNECTION_TYPES[conn.ConnectionTypeID] || 'Bilinmiyor',
          powerKW: conn.PowerKW || null,
          quantity: conn.Quantity || 1,
          currentType: conn.CurrentType?.Title || null
        }));

        const totalPoints = connections.reduce((sum, c) => sum + c.quantity, 0) || station.NumberOfPoints || 1;
        const maxPower = Math.max(...connections.map(c => c.powerKW || 0), 0);
        const distance = calculateDistanceMeters(lat, lng, addr.Latitude, addr.Longitude);

        return {
          id: station.ID,
          name: addr.Title || 'İsimsiz İstasyon',
          address: [addr.AddressLine1, addr.Town].filter(Boolean).join(', '),
          lat: addr.Latitude,
          lng: addr.Longitude,
          distance, // metre
          distanceKm: Math.round(distance / 10) / 100, // km (2 ondalık)
          operator: station.OperatorInfo?.Title || 'Bilinmiyor',
          connections,
          totalPoints,
          maxPowerKW: maxPower,
          isOperational: station.StatusType?.IsOperational !== false,
          statusTitle: station.StatusType?.Title || 'Bilinmiyor'
        };
      })
        .sort((a, b) => a.distance - b.distance);

      return stations;
    } catch (err) {
      return [];
    }
  }, []);

  /**
   * Yakındaki EV şarj istasyonlarını hesapla
   * @param {number} latitude - Enlem
   * @param {number} longitude - Boylam
   */
  const calculateEvCharging = useCallback(async (latitude, longitude) => {
    setLoading(true);
    setError(null);

    try {
      if (!latitude || !longitude) {
        throw new Error('Koordinat gerekli (enlem ve boylam)');
      }

      const coords = { lat: latitude, lng: longitude };

      // 2km yarıçapta ara
      let stations = await findNearbyChargingStations(coords.lat, coords.lng, 2);

      // Bulunamazsa 5km'ye genişlet
      if (stations.length === 0) {
        stations = await findNearbyChargingStations(coords.lat, coords.lng, 5);
      }

      const operationalStations = stations.filter(s => s.isOperational);
      const totalPoints = operationalStations.reduce((sum, s) => sum + s.totalPoints, 0);
      const nearest = stations[0] || null;

      const result = {
        coordinates: coords,
        nearestStation: nearest ? {
          name: nearest.name,
          operator: nearest.operator,
          distance: nearest.distance,
          distanceKm: nearest.distanceKm,
          maxPowerKW: nearest.maxPowerKW,
          totalPoints: nearest.totalPoints,
          connections: nearest.connections,
          lat: nearest.lat,
          lng: nearest.lng
        } : null,
        allStations: stations.slice(0, 10),
        totalStations: stations.length,
        operationalCount: operationalStations.length,
        totalChargingPoints: totalPoints,
        scoreValue: getEvChargingScoreValue(operationalStations.length),
        chargingColor: getEvChargingColor(operationalStations.length),
        source: 'Open Charge Map API',
        fetchedAt: new Date().toISOString()
      };

      setLoading(false);
      return result;

    } catch (err) {
      setError(err.message);
      setLoading(false);
      return null;
    }
  }, [findNearbyChargingStations]);

  return {
    loading,
    error,
    calculateEvCharging,
    getEvChargingScoreValue,
    getEvChargingColor
  };
};

export default useEvCharging;
