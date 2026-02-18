import { useState, useEffect, useCallback } from 'react';
import { fetchBuildings, createBuilding, updateBuildingApi, deleteBuildingApi, parseBuilding } from '../utils/api';
import { generateElectricityDataForBuilding } from '../utils/electricityData';
import { generateWaterDataForBuilding } from '../utils/waterData';
import { generateEmissionsDataForBuilding } from '../utils/emissionsData';
import { useToast } from './useToast';

/**
 * Bina yönetimi için custom hook
 * API ile veri kalıcılığı sağlar
 */
export const useBuildings = () => {
  const toast = useToast();
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadBuildings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchBuildings();
      setBuildings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBuildings();
  }, [loadBuildings]);

  /**
   * Yeni bina ekler
   */
  const addBuilding = async (building) => {
    try {
      const buildingWithData = {
        ...building,
        electricityData: building.electricityData || generateElectricityDataForBuilding(building),
        waterData: building.waterData || generateWaterDataForBuilding(building),
        emissionsData: building.emissionsData || generateEmissionsDataForBuilding(building),
      };
      const result = await createBuilding(buildingWithData);
      const apiBuilding = parseBuilding(result);
      // API skorları + frontend verisi merge
      const newBuilding = { ...apiBuilding, ...buildingWithData };
      // Backend hesaplanan ESG skorlarını koru
      if (apiBuilding.overallScore != null) newBuilding.overallScore = apiBuilding.overallScore;
      if (apiBuilding.overallGrade) newBuilding.overallGrade = apiBuilding.overallGrade;
      if (apiBuilding.environmentScore != null) newBuilding.environmentScore = apiBuilding.environmentScore;
      if (apiBuilding.socialScore != null) newBuilding.socialScore = apiBuilding.socialScore;
      if (apiBuilding.governanceScore != null) newBuilding.governanceScore = apiBuilding.governanceScore;
      if (apiBuilding.dataCompletionPercent != null) newBuilding.dataCompletionPercent = apiBuilding.dataCompletionPercent;
      if (apiBuilding.lastCalculated) newBuilding.lastCalculated = apiBuilding.lastCalculated;
      setBuildings(prev => [...prev, newBuilding]);
      toast.success('Bina başarıyla eklendi');
      return newBuilding.id;
    } catch (err) {
      toast.error('Bina eklenirken hata oluştu: ' + err.message);
      return null;
    }
  };

  /**
   * Binayı günceller
   */
  const updateBuilding = async (id, updates) => {
    try {
      const existing = buildings.find(b => b.id === id);
      if (!existing) return;
      const merged = { ...existing, ...updates };
      const result = await updateBuildingApi(id, merged);
      const apiBuilding = parseBuilding(result);
      // Merge sırası:
      // 1. existing (eski veri, en düşük öncelik)
      // 2. apiBuilding (backend hesaplanan skorlar: overallScore, environmentScore vb.)
      // 3. updates (frontend hook verileri: nearestHospital, nearestStop vb. en yüksek öncelik)
      // Bu sayede backend'in JSON alanları (farklı yapıda) frontend hook verisini ezmez
      const updatedBuilding = { ...existing, ...apiBuilding, ...updates };
      // Backend'in hesapladığı ESG skorlarını koru (updates'da bulunmaz)
      if (apiBuilding.overallScore != null) updatedBuilding.overallScore = apiBuilding.overallScore;
      if (apiBuilding.overallGrade) updatedBuilding.overallGrade = apiBuilding.overallGrade;
      if (apiBuilding.environmentScore != null) updatedBuilding.environmentScore = apiBuilding.environmentScore;
      if (apiBuilding.socialScore != null) updatedBuilding.socialScore = apiBuilding.socialScore;
      if (apiBuilding.governanceScore != null) updatedBuilding.governanceScore = apiBuilding.governanceScore;
      if (apiBuilding.dataCompletionPercent != null) updatedBuilding.dataCompletionPercent = apiBuilding.dataCompletionPercent;
      if (apiBuilding.lastCalculated) updatedBuilding.lastCalculated = apiBuilding.lastCalculated;
      setBuildings(prev => prev.map(b => b.id === id ? updatedBuilding : b));
      toast.success('Bina başarıyla güncellendi');
    } catch (err) {
      toast.error('Bina güncellenirken hata oluştu: ' + err.message);
    }
  };

  /**
   * Binayı siler
   */
  const deleteBuilding = async (id) => {
    try {
      await deleteBuildingApi(id);
      setBuildings(prev => prev.filter(b => b.id !== id));
      toast.success('Bina başarıyla silindi');
    } catch (err) {
      toast.error('Bina silinirken hata oluştu: ' + err.message);
    }
  };

  /**
   * ID'ye göre bina bulur
   */
  const getBuildingById = (id) => {
    return buildings.find(building => building.id === id);
  };

  /**
   * Verileri API'den yeniden yükler
   */
  const refreshData = () => {
    loadBuildings();
  };

  /**
   * Verileri dışa aktarır (JSON)
   */
  const exportData = () => {
    return JSON.stringify(buildings, null, 2);
  };

  return {
    buildings,
    loading,
    error,
    addBuilding,
    updateBuilding,
    deleteBuilding,
    getBuildingById,
    refreshData,
    exportData,
    resetToDefault: refreshData,
    importData: () => false,
  };
};
