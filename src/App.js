import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import { useBuildings } from './hooks/useBuildings';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ToastProvider, useToast } from './hooks/useToast';
import Dashboard from './components/Dashboard/Dashboard';
import DetailView from './components/DetailView/DetailView';
import FormView from './components/FormView/FormView';
import ReportView from './components/Views/ReportView';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import './App.css';

/**
 * ESG Bina Yönetim Sistemi - Ana Uygulama
 *
 * Modüler ve profesyonel yapı:
 * - React Router ile URL-based routing
 * - Auth sistemi ile kullanıcı yönetimi
 * - Custom hooks ile veri yönetimi
 * - Component bazlı mimari
 */

/**
 * Dashboard sayfası wrapper
 */
function DashboardPage({ buildings, onNewBuilding, onViewBuilding, onEditBuilding, onDeleteBuilding, onImportBuilding, user, onLogout }) {
  return (
    <Dashboard
      buildings={buildings}
      onNewBuilding={onNewBuilding}
      onViewBuilding={onViewBuilding}
      onEditBuilding={onEditBuilding}
      onDeleteBuilding={onDeleteBuilding}
      onImportBuilding={onImportBuilding}
      user={user}
      onLogout={onLogout}
    />
  );
}

/**
 * Bina detay sayfası wrapper
 */
function BuildingDetailPage({ getBuildingById, onBack, onEdit, onViewReport }) {
  const { id } = useParams();
  const building = getBuildingById(Number(id));

  if (!building) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <h2>Bina bulunamadı</h2>
        <button
          onClick={onBack}
          style={{
            padding: '12px 24px',
            borderRadius: '10px',
            border: 'none',
            background: '#10b981',
            color: 'white',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          ← Ana Sayfaya Dön
        </button>
      </div>
    );
  }

  return (
    <DetailView
      building={building}
      onBack={onBack}
      onEdit={onEdit}
      onViewReport={onViewReport}
    />
  );
}

/**
 * ESG Raporu sayfası wrapper
 */
function ReportPage({ getBuildingById, buildings, onBack }) {
  const { id } = useParams();
  const building = getBuildingById(Number(id));

  if (!building) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <h2>Bina bulunamadı</h2>
        <button
          onClick={onBack}
          style={{
            padding: '12px 24px',
            borderRadius: '10px',
            border: 'none',
            background: '#10b981',
            color: 'white',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          ← Ana Sayfaya Dön
        </button>
      </div>
    );
  }

  return (
    <ReportView
      building={building}
      allBuildings={buildings}
    />
  );
}

/**
 * Yeni bina ekleme sayfası wrapper
 */
function NewBuildingPage({ addBuilding, onCancel }) {
  const toast = useToast();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    buildingId: '',
    name: '',
    type: 'Ofis',
    address: '',
    area: '',
    floors: '',
    year: '',
    scores: {},
    documents: {},
    energyData: {},
    airQualityData: {},
    emergencyAccessData: {},
    publicTransportData: {},
    evChargingData: {},
    mobileSignalData: {},
    internetInfraData: {},
    electricityData: {},
    waterData: {},
    emissionsData: {},
    climateRiskData: {},
    zoningData: {},
    greenAreaData: {},
    schoolData: {}
  });
  const [activeTab, setActiveTab] = useState('info');
  const [openCategory, setOpenCategory] = useState(null);

  const handleSave = async () => {
    if (!formData.buildingId || !formData.name || !formData.address || !formData.area) {
      toast.warning('Lütfen zorunlu alanları doldurun (Bina ID, Bina Adı, Adres, Alan)');
      return;
    }

    const buildingData = {
      buildingId: Number(formData.buildingId),
      name: formData.name,
      type: formData.type,
      address: formData.address,
      area: Number(formData.area),
      floors: Number(formData.floors) || 1,
      year: Number(formData.year) || new Date().getFullYear(),
      scores: { ...formData.scores },
      documents: { ...formData.documents },
      energyData: { ...formData.energyData },
      airQualityData: { ...formData.airQualityData },
      emergencyAccessData: { ...formData.emergencyAccessData },
      publicTransportData: { ...formData.publicTransportData },
      evChargingData: formData.evChargingData || {},
      mobileSignalData: formData.mobileSignalData || {},
      internetInfraData: formData.internetInfraData || {},
      electricityData: formData.electricityData || {},
      waterData: formData.waterData || {},
      emissionsData: formData.emissionsData || {},
      climateRiskData: formData.climateRiskData || {},
      zoningData: formData.zoningData || {},
      greenAreaData: formData.greenAreaData || {},
      schoolData: formData.schoolData || {}
    };

    const newId = await addBuilding(buildingData);
    if (newId) {
      navigate(`/bina-duzenle/${newId}`);
    }
  };

  return (
    <FormView
      isNew={true}
      editingBuilding={null}
      formData={formData}
      setFormData={setFormData}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      openCategory={openCategory}
      setOpenCategory={setOpenCategory}
      onCancel={onCancel}
      onSave={handleSave}
    />
  );
}

/**
 * Bina düzenleme sayfası wrapper
 */
function EditBuildingPage({ getBuildingById, updateBuilding, onCancel, onSave }) {
  const toast = useToast();
  const { id } = useParams();
  const building = getBuildingById(Number(id));

  const [formData, setFormData] = useState({
    name: building?.name || '',
    type: building?.type || 'Ofis',
    address: building?.address || '',
    latitude: building?.latitude || '',
    longitude: building?.longitude || '',
    area: building?.area || '',
    floors: building?.floors || '',
    year: building?.year || '',
    scores: { ...(building?.scores || {}) },
    documents: { ...(building?.documents || {}) },
    energyData: { ...(building?.energyData || {}) },
    airQualityData: { ...(building?.airQualityData || {}) },
    emergencyAccessData: { ...(building?.emergencyAccessData || {}) },
    publicTransportData: { ...(building?.publicTransportData || {}) },
    evChargingData: building?.evChargingData || {},
    mobileSignalData: building?.mobileSignalData || {},
    internetInfraData: building?.internetInfraData || {},
    electricityData: building?.electricityData || {},
    waterData: building?.waterData || {},
    emissionsData: building?.emissionsData || {},
    climateRiskData: building?.climateRiskData || {},
    zoningData: building?.zoningData || {},
    greenAreaData: building?.greenAreaData || {},
    schoolData: building?.schoolData || {}
  });
  const [activeTab, setActiveTab] = useState('info');
  const [openCategory, setOpenCategory] = useState(null);

  if (!building) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <h2>Bina bulunamadı</h2>
        <button
          onClick={onCancel}
          style={{
            padding: '12px 24px',
            borderRadius: '10px',
            border: 'none',
            background: '#10b981',
            color: 'white',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          ← Ana Sayfaya Dön
        </button>
      </div>
    );
  }

  const handleSave = async () => {
    if (!formData.name || !formData.address || !formData.area) {
      toast.warning('Lütfen zorunlu alanları doldurun (Bina Adı, Adres, Alan)');
      return;
    }

    const buildingData = {
      name: formData.name,
      type: formData.type,
      address: formData.address,
      latitude: formData.latitude || null,
      longitude: formData.longitude || null,
      area: Number(formData.area),
      floors: Number(formData.floors) || 1,
      year: Number(formData.year) || new Date().getFullYear(),
      scores: { ...formData.scores },
      documents: { ...formData.documents },
      energyData: { ...formData.energyData },
      airQualityData: { ...formData.airQualityData },
      emergencyAccessData: { ...formData.emergencyAccessData },
      publicTransportData: { ...formData.publicTransportData },
      evChargingData: formData.evChargingData || {},
      mobileSignalData: formData.mobileSignalData || {},
      internetInfraData: formData.internetInfraData || {},
      electricityData: formData.electricityData || {},
      waterData: formData.waterData || {},
      emissionsData: formData.emissionsData || {},
      climateRiskData: formData.climateRiskData || {},
      zoningData: formData.zoningData || {},
      greenAreaData: formData.greenAreaData || {},
      schoolData: formData.schoolData || {}
    };

    await updateBuilding(building.id, buildingData);
    onSave(building.id);
  };

  return (
    <FormView
      isNew={false}
      editingBuilding={building}
      formData={formData}
      setFormData={setFormData}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      openCategory={openCategory}
      setOpenCategory={setOpenCategory}
      onCancel={() => onCancel(building.id)}
      onSave={handleSave}
    />
  );
}

/**
 * Auth sayfaları wrapper
 */
function AuthPages() {
  const [isLogin, setIsLogin] = useState(true);

  if (isLogin) {
    return <Login onSwitchToRegister={() => setIsLogin(false)} />;
  }

  return <Register onSwitchToLogin={() => setIsLogin(true)} />;
}

/**
 * Router içinde çalışan ana component
 */
function AppRoutes() {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading, logout } = useAuth();
  const {
    buildings,
    loading: buildingsLoading,
    addBuilding,
    updateBuilding,
    deleteBuilding,
    getBuildingById
  } = useBuildings();

  // Loading state
  if (authLoading || buildingsLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏢</div>
          <p style={{ color: '#94a3b8' }}>Yükleniyor...</p>
        </div>
      </div>
    );
  }

  // Auth kontrolü
  if (!isAuthenticated) {
    return <AuthPages />;
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          <DashboardPage
            buildings={buildings}
            onNewBuilding={() => navigate('/yeni-bina')}
            onViewBuilding={(building) => navigate(`/bina/${building.id}`)}
            onEditBuilding={(building) => navigate(`/bina-duzenle/${building.id}`)}
            onDeleteBuilding={deleteBuilding}
            onImportBuilding={addBuilding}
            user={user}
            onLogout={logout}
          />
        }
      />
      <Route
        path="/bina/:id"
        element={
          <BuildingDetailPage
            getBuildingById={getBuildingById}
            onBack={() => navigate('/')}
            onEdit={(building) => navigate(`/bina-duzenle/${building.id}`)}
            onViewReport={(building) => navigate(`/bina/${building.id}/rapor`)}
          />
        }
      />
      <Route
        path="/bina/:id/rapor"
        element={
          <ReportPage
            getBuildingById={getBuildingById}
            buildings={buildings}
            onBack={() => navigate(-1)}
          />
        }
      />
      <Route
        path="/yeni-bina"
        element={
          <NewBuildingPage
            addBuilding={addBuilding}
            onCancel={() => navigate('/')}
          />
        }
      />
      <Route
        path="/bina-duzenle/:id"
        element={
          <EditBuildingPage
            getBuildingById={getBuildingById}
            updateBuilding={updateBuilding}
            onCancel={(id) => navigate(`/bina/${id}`)}
            onSave={(id) => navigate(`/bina/${id}`)}
          />
        }
      />
    </Routes>
  );
}

/**
 * Ana App komponenti - Router ve Auth yapılandırması
 */
function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <AppRoutes />
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
