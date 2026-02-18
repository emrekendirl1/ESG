const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5029/api/Esg';

const JSON_FIELDS = [
  'scores', 'electricityData', 'waterData', 'emissionsData',
  'climateRiskData', 'documents', 'energyData', 'airQualityData',
  'emergencyAccessData', 'publicTransportData', 'evChargingData',
  'mobileSignalData', 'internetInfraData', 'zoningData', 'greenAreaData', 'schoolData'
];

/**
 * API verisini uygulama formatına çevirir (JSON string → object)
 */
export const parseBuilding = (apiData) => {
  const building = { ...apiData };
  JSON_FIELDS.forEach(field => {
    if (typeof building[field] === 'string') {
      try {
        building[field] = JSON.parse(building[field]);
      } catch {
        building[field] = {};
      }
    }
  });
  return building;
};

/**
 * Uygulama verisini API formatına çevirir (object → JSON string)
 */
const serializeBuilding = (building) => {
  const data = {
    buildingId: building.buildingId || building.id || 0,
    name: building.name,
    type: building.type,
    address: building.address,
    latitude: parseFloat(building.latitude) || 0,
    longitude: parseFloat(building.longitude) || 0,
    area: building.area || 0,
    floors: building.floors || 1,
    year: building.year || new Date().getFullYear(),
  };

  JSON_FIELDS.forEach(field => {
    const value = building[field];
    data[field] = typeof value === 'string' ? value : JSON.stringify(value || {});
  });

  return data;
};

/**
 * Tüm binaları getirir
 */
export const fetchBuildings = async () => {
  const response = await fetch(`${API_BASE}/GetAll`);
  if (!response.ok) throw new Error(`API hatası: ${response.status}`);
  const data = await response.json();
  return data.map(parseBuilding);
};

/**
 * Yeni bina ekler
 */
export const createBuilding = async (building) => {
  const body = serializeBuilding(building);
  const response = await fetch(`${API_BASE}/Create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.errors?.join(', ') || `API hatası: ${response.status}`);
  }
  return response.json();
};

/**
 * Binayı günceller
 */
export const updateBuildingApi = async (id, building) => {
  const body = serializeBuilding({ ...building, id });
  body.id = id;
  const response = await fetch(`${API_BASE}/Update`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`API hatası: ${response.status}`);
  return response.json();
};

/**
 * Binayı siler
 */
export const deleteBuildingApi = async (id) => {
  const response = await fetch(`${API_BASE}/Remove?esgId=${id}`, {
    method: 'DELETE',

  });
  if (!response.ok) throw new Error(`API hatası: ${response.status}`);
};

/**
 * ESG skor geçmişini getirir
 */
const HISTORY_BASE = process.env.REACT_APP_API_BASE
  ? process.env.REACT_APP_API_BASE.replace('/Esg', '/EsgHistory')
  : 'http://localhost:5029/api/EsgHistory';

export const fetchEsgHistory = async (esgId) => {
  const response = await fetch(`${HISTORY_BASE}/GetByEsgId?esgId=${esgId}`);
  if (!response.ok) throw new Error(`API hatası: ${response.status}`);
  return response.json();
};
