import React, { useState } from 'react';
import BuildingCard from '../BuildingCard';
import ChartsSection from './ChartsSection';
import StatsCards from './StatsCards';
import Sidebar from '../Sidebar/Sidebar';
import BenchmarkView from '../Views/BenchmarkView';
import RadarView from '../Views/RadarView';
import TrendView from '../Views/TrendView';
import DistributionView from '../Views/DistributionView';
import ComparisonView from '../Views/ComparisonView';
import DataCompletenessView from '../Views/DataCompletenessView';
import WaterComparisonView from '../Views/WaterComparisonView';
import EmissionsComparisonView from '../Views/EmissionsComparisonView';
import MapView from '../Views/MapView';
import ClimateRiskView from '../Views/ClimateRiskView';
import PortfolioSummaryView from '../Views/PortfolioSummaryView';
import SocialPerformanceView from '../Views/SocialPerformanceView';
import GovernanceView from '../Views/GovernanceView';
import ParameterTemplateView from '../Views/ParameterTemplateView';
import ImportModal from '../ImportModal/ImportModal';

/**
 * Ana Dashboard Component
 */
const Dashboard = ({ buildings, onNewBuilding, onViewBuilding, onEditBuilding, onDeleteBuilding, onImportBuilding, user, onLogout }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeView, setActiveView] = useState('dashboard');
  const [showImportModal, setShowImportModal] = useState(false);
  const itemsPerPage = 9;

  // Pagination hesaplamaları
  const totalPages = Math.ceil(buildings.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentBuildings = buildings.slice(startIndex, endIndex);

  // Sayfa değiştiğinde üste scroll
  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Render different content based on active view
  const renderContent = () => {
    switch (activeView) {
      case 'portfolio-summary':
        return <PortfolioSummaryView buildings={buildings} />;
      case 'benchmark':
        return <BenchmarkView buildings={buildings} />;
      case 'radar':
        return <RadarView buildings={buildings} />;
      case 'trends':
        return <TrendView buildings={buildings} />;
      case 'map':
        return <MapView buildings={buildings} />;
      case 'water-comparison':
        return <WaterComparisonView buildings={buildings} />;
      case 'emissions-comparison':
        return <EmissionsComparisonView buildings={buildings} />;
      case 'distribution':
        return <DistributionView buildings={buildings} />;
      case 'comparison':
        return <ComparisonView buildings={buildings} />;
      case 'data-completeness':
        return <DataCompletenessView buildings={buildings} />;
      case 'climate-risk':
        return <ClimateRiskView buildings={buildings} />;
      case 'social-performance':
        return <SocialPerformanceView buildings={buildings} />;
      case 'governance':
        return <GovernanceView buildings={buildings} />;
      case 'parameter-templates':
        return <ParameterTemplateView buildings={buildings} />;
      default:
        // Default dashboard view
        return (
          <>
        {/* Stats Cards */}
        <StatsCards buildings={buildings} />

        {/* Charts Section */}
        {buildings.length > 0 && <ChartsSection buildings={buildings} />}

        {/* Buildings Grid */}
        <div style={{ padding: '0 24px 24px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px'
          }}>
            <h2 style={{ fontSize: '18px', margin: 0, color: '#e2e8f0' }}>
              📊 Bina Listesi
            </h2>
            <div style={{ fontSize: '14px', color: '#94a3b8' }}>
              {startIndex + 1}-{Math.min(endIndex, buildings.length)} / {buildings.length} bina
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
            gap: '16px',
            marginBottom: '32px'
          }}>
            {currentBuildings.map((building, idx) => (
              <BuildingCard
                key={building.id}
                building={building}
                index={startIndex + idx}
                onView={() => onViewBuilding(building)}
                onEdit={() => onEditBuilding(building)}
                onDelete={() => onDeleteBuilding(building.id)}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px',
              marginTop: '32px'
            }}>
              {/* Previous Button */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                style={{
                  padding: '10px 16px',
                  borderRadius: '10px',
                  border: 'none',
                  background: currentPage === 1 ? 'rgba(255,255,255,0.05)' : 'rgba(16,185,129,0.15)',
                  color: currentPage === 1 ? '#64748b' : '#10b981',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
              >
                ← Önceki
              </button>

              {/* Page Numbers */}
              <div style={{ display: 'flex', gap: '6px' }}>
                {[...Array(totalPages)].map((_, index) => {
                  const pageNum = index + 1;
                  const isActive = pageNum === currentPage;

                  // Sadece ilk 2, son 2 ve aktif sayfa civarını göster
                  if (
                    pageNum === 1 ||
                    pageNum === totalPages ||
                    (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                  ) {
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '10px',
                          border: 'none',
                          background: isActive
                            ? 'linear-gradient(135deg, #10b981, #059669)'
                            : 'rgba(255,255,255,0.05)',
                          color: isActive ? 'white' : '#94a3b8',
                          cursor: 'pointer',
                          fontWeight: isActive ? '700' : '600',
                          fontSize: '14px',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          if (!isActive) {
                            e.target.style.background = 'rgba(16,185,129,0.15)';
                            e.target.style.color = '#10b981';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isActive) {
                            e.target.style.background = 'rgba(255,255,255,0.05)';
                            e.target.style.color = '#94a3b8';
                          }
                        }}
                      >
                        {pageNum}
                      </button>
                    );
                  } else if (
                    pageNum === currentPage - 2 ||
                    pageNum === currentPage + 2
                  ) {
                    return (
                      <span key={pageNum} style={{
                        padding: '0 8px',
                        color: '#64748b',
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        ...
                      </span>
                    );
                  }
                  return null;
                })}
              </div>

              {/* Next Button */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                style={{
                  padding: '10px 16px',
                  borderRadius: '10px',
                  border: 'none',
                  background: currentPage === totalPages ? 'rgba(255,255,255,0.05)' : 'rgba(16,185,129,0.15)',
                  color: currentPage === totalPages ? '#64748b' : '#10b981',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  fontWeight: '600',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
              >
                Sonraki →
              </button>
            </div>
          )}
        </div>

        {/* Empty State */}
        {buildings.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 24px' }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>🏗️</div>
            <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>
              Henüz bina eklenmedi
            </h3>
            <p style={{ color: '#94a3b8', marginBottom: '24px' }}>
              İlk binanızı ekleyerek ESG takibine başlayın
            </p>
            <button
              onClick={onNewBuilding}
              style={{
                padding: '14px 28px',
                borderRadius: '12px',
                border: 'none',
                background: 'linear-gradient(135deg, #10b981, #8b5cf6)',
                color: 'white',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '15px'
              }}
            >
              + İlk Binayı Ekle
            </button>
          </div>
        )}
      </>
        );
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
      color: 'white',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      display: 'flex'
    }}>
      {/* Sidebar */}
      <Sidebar activeView={activeView} onViewChange={setActiveView} />

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <div style={{
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(15,23,42,0.8)',
          backdropFilter: 'blur(10px)',
          position: 'sticky',
          top: 0,
          zIndex: 100
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #10b981, #8b5cf6, #f59e0b)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              fontSize: '14px'
            }}>
              ESG
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '20px', fontWeight: '700' }}>
                ESG Bina Yönetim Sistemi
              </h1>
              <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8' }}>
                Sürdürülebilirlik Değerlendirme Platformu • {buildings.length} Bina
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Import Button */}
            <button
              onClick={() => setShowImportModal(true)}
              style={{
                padding: '12px 20px',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.05)',
                color: '#e2e8f0',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                e.currentTarget.style.borderColor = '#10b981';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
              }}
            >
              <span style={{ fontSize: '16px' }}>📥</span> İçe Aktar
            </button>

            <button
              onClick={onNewBuilding}
              style={{
                padding: '12px 24px',
                borderRadius: '12px',
                border: 'none',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: 'white',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <span style={{ fontSize: '18px' }}>+</span> Yeni Bina Ekle
            </button>

            {/* User Menu */}
            {user && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px 16px',
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)'
              }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '600',
                  fontSize: '14px'
                }}>
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600' }}>{user.name}</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>{user.company || user.email}</div>
                </div>
                <button
                  onClick={onLogout}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'rgba(239, 68, 68, 0.15)',
                    color: '#fca5a5',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: '500',
                    marginLeft: '8px'
                  }}
                >
                  Çıkış
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Content Area */}
        {renderContent()}
      </div>

      {/* Import Modal */}
      <ImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={onImportBuilding}
      />
    </div>
  );
};

export default Dashboard;
