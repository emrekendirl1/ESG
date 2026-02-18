import { useState, useEffect, useRef, useMemo } from 'react';
import { calculateScores } from '../../utils/scoreCalculations';

// Skor rengini belirle (component dışında - referans değişmez)
const getScoreColor = (scorePercent) => {
  if (scorePercent >= 80) return '#10b981';
  if (scorePercent >= 60) return '#22c55e';
  if (scorePercent >= 40) return '#eab308';
  if (scorePercent >= 20) return '#f97316';
  return '#ef4444';
};

/**
 * Harita Görünümü - OpenStreetMap ile gerçek harita
 */
const MapView = ({ buildings }) => {
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [error, setError] = useState(null);
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  // Koordinatı olan binaları filtrele
  const mappableBuildings = useMemo(() =>
    buildings.filter(b => b.latitude && b.longitude),
    [buildings]
  );

  // Harita sınırlarını hesapla
  const bounds = useMemo(() =>
    mappableBuildings.reduce((acc, building) => ({
      minLat: Math.min(acc.minLat, building.latitude),
      maxLat: Math.max(acc.maxLat, building.latitude),
      minLon: Math.min(acc.minLon, building.longitude),
      maxLon: Math.max(acc.maxLon, building.longitude)
    }), {
      minLat: 90,
      maxLat: -90,
      minLon: 180,
      maxLon: -180
    }),
    [mappableBuildings]
  );

  // Leaflet.js yükle ve haritayı başlat
  useEffect(() => {
    let isSubscribed = true;

    const loadLeaflet = async () => {
      try {
        // Leaflet zaten yüklü mü kontrol et
        if (window.L && window.L.map) {
          initMap();
          return;
        }

        // CSS yükle
        if (!document.querySelector('link[href*="leaflet.css"]')) {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
          link.crossOrigin = '';
          document.head.appendChild(link);
        }

        // JS yükle
        if (!window.L) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
            script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
            script.crossOrigin = '';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
          });
        }

        if (isSubscribed) {
          initMap();
        }
      } catch (err) {
        if (isSubscribed) {
          setError('Harita yüklenemedi. Lütfen sayfayı yenileyin.');
        }
      }
    };

    const initMap = () => {
      if (!mapRef.current || mapInstanceRef.current) return;

      try {
        // Harita merkezini hesapla
        const centerLat = (bounds.minLat + bounds.maxLat) / 2;
        const centerLon = (bounds.minLon + bounds.maxLon) / 2;

        // Haritayı oluştur
        const map = window.L.map(mapRef.current, {
          center: [centerLat, centerLon],
          zoom: 6,
          zoomControl: true
        });

        // OpenStreetMap tile layer ekle
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
          minZoom: 3
        }).addTo(map);

        // Bina markerları ekle
        const markers = [];
        mappableBuildings.forEach(building => {

          const scores = calculateScores(building);
          const scorePercent = scores.percentages.total;
          const color = getScoreColor(scorePercent);

          // Custom marker oluştur
          const icon = window.L.divIcon({
            className: 'custom-marker',
            html: `
              <div style="position: relative;">
                <div style="
                  position: absolute;
                  bottom: 0;
                  left: 50%;
                  transform: translateX(-50%);
                  width: 0;
                  height: 0;
                  border-left: 12px solid transparent;
                  border-right: 12px solid transparent;
                  border-top: 20px solid ${color};
                  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
                "></div>
                <div style="
                  position: absolute;
                  bottom: 16px;
                  left: 50%;
                  transform: translateX(-50%);
                  width: 24px;
                  height: 24px;
                  background: ${color};
                  border: 3px solid white;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                  font-size: 14px;
                  font-weight: bold;
                  color: white;
                ">🏢</div>
              </div>
            `,
            iconSize: [40, 40],
            iconAnchor: [20, 40],
            popupAnchor: [0, -40]
          });

          const marker = window.L.marker([building.latitude, building.longitude], { icon })
            .addTo(map)
            .bindPopup(`
              <div style="font-family: system-ui; min-width: 220px; padding: 4px;">
                <h3 style="margin: 0 0 8px 0; font-size: 15px; font-weight: 600; color: #1e293b;">
                  ${building.name}
                </h3>
                <div style="font-size: 12px; color: #64748b; margin-bottom: 8px;">
                  ${building.type} • ${(building.area || 0).toLocaleString('tr-TR')} m²
                </div>
                <div style="font-size: 11px; color: #64748b; margin-bottom: 12px;">
                  📍 ${building.address}
                </div>
                <div style="
                  padding: 10px;
                  background: ${color}15;
                  border-radius: 8px;
                  border: 1px solid ${color}40;
                ">
                  <div style="font-size: 11px; color: #64748b; margin-bottom: 6px; font-weight: 600;">
                    ESG Skoru
                  </div>
                  <div style="font-size: 24px; font-weight: 700; color: ${color}; margin-bottom: 8px;">
                    ${scorePercent}%
                  </div>
                  <div style="display: flex; gap: 8px; font-size: 10px; color: #64748b;">
                    <div>🌿 ${scores.percentages.ÇEVRESEL}%</div>
                    <div>👥 ${scores.percentages.SOSYAL}%</div>
                    <div>⚖️ ${scores.percentages.YÖNETİŞİM}%</div>
                  </div>
                </div>
              </div>
            `, {
              maxWidth: 280,
              className: 'custom-popup'
            });

          marker.on('click', () => {
            setSelectedBuilding(building);
          });

          markers.push(marker);
        });

        // Tüm markerları gösterecek şekilde zoom ayarla
        if (markers.length > 0) {
          const group = window.L.featureGroup(markers);
          map.fitBounds(group.getBounds().pad(0.1));
        }

        mapInstanceRef.current = map;
        setMapLoaded(true);
      } catch (err) {
        setError('Harita başlatılamadı.');
      }
    };

    loadLeaflet();

    return () => {
      isSubscribed = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [mappableBuildings, bounds]);

  return (
    <div style={{
      padding: '24px',
      minHeight: '100vh'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: '700',
          color: '#e2e8f0',
          margin: '0 0 8px 0',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          🗺️ Bina Konum Haritası
        </h1>
        <p style={{
          fontSize: '14px',
          color: '#94a3b8',
          margin: 0
        }}>
          OpenStreetMap ile gerçek harita üzerinde binalar
        </p>
      </div>

      {/* İstatistikler */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.2)'
        }}>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
            Toplam Bina
          </div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#10b981' }}>
            {buildings.length}
          </div>
        </div>
        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(59, 130, 246, 0.1)',
          border: '1px solid rgba(59, 130, 246, 0.2)'
        }}>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
            Ortalama ESG Skoru
          </div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#3b82f6' }}>
            {(() => {
              if (buildings.length === 0) return 0;
              const avg = buildings.reduce((sum, b) => {
                const scores = calculateScores(b);
                return sum + scores.percentages.total;
              }, 0) / buildings.length;
              return Math.round(avg);
            })()}%
          </div>
        </div>
        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(139, 92, 246, 0.1)',
          border: '1px solid rgba(139, 92, 246, 0.2)'
        }}>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
            En İyi Performans
          </div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#8b5cf6' }}>
            {(() => {
              if (buildings.length === 0) return 0;
              const best = buildings.reduce((best, b) => {
                const scores = calculateScores(b);
                const bestScores = calculateScores(best);
                return scores.percentages.total > bestScores.percentages.total ? b : best;
              }, buildings[0]);
              return calculateScores(best).percentages.total;
            })()}%
          </div>
        </div>
        <div style={{
          padding: '20px',
          borderRadius: '16px',
          background: 'rgba(245, 158, 11, 0.1)',
          border: '1px solid rgba(245, 158, 11, 0.2)'
        }}>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
            Toplam Alan
          </div>
          <div style={{ fontSize: '28px', fontWeight: '700', color: '#f59e0b' }}>
            {(buildings.reduce((sum, b) => sum + (b.area || 0), 0) / 1000).toFixed(0)}k m²
          </div>
        </div>
      </div>

      {/* OpenStreetMap Harita */}
      <div style={{
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.1)',
        overflow: 'hidden',
        height: '600px',
        position: 'relative',
        background: '#1e293b'
      }}>
        {/* Leaflet Harita Container */}
        <div
          ref={mapRef}
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '16px'
          }}
        />

        {/* Yükleniyor Mesajı */}
        {!mapLoaded && !error && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: '#94a3b8',
            fontSize: '14px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px'
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '4px solid rgba(16, 185, 129, 0.2)',
              borderTop: '4px solid #10b981',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }} />
            Harita yükleniyor...
          </div>
        )}

        {/* Hata Mesajı */}
        {error && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: '#ef4444',
            fontSize: '14px',
            textAlign: 'center',
            padding: '20px',
            background: 'rgba(239, 68, 68, 0.1)',
            borderRadius: '12px',
            border: '1px solid rgba(239, 68, 68, 0.3)'
          }}>
            {error}
          </div>
        )}
      </div>

      {/* Animasyonlar */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          .leaflet-container {
            font-family: system-ui, -apple-system, sans-serif;
          }

          .custom-popup .leaflet-popup-content-wrapper {
            border-radius: 12px;
            box-shadow: 0 8px 32px rgba(0,0,0,0.3);
          }

          .custom-marker {
            background: transparent !important;
            border: none !important;
          }
        `}
      </style>

      {/* Seçili Bina Detayı */}
      {selectedBuilding && (
        <div style={{
          marginTop: '24px',
          padding: '24px',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(255,255,255,0.03)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'start',
            marginBottom: '16px'
          }}>
            <div>
              <h3 style={{
                margin: '0 0 8px 0',
                fontSize: '20px',
                fontWeight: '600',
                color: '#e2e8f0'
              }}>
                {selectedBuilding.name}
              </h3>
              <p style={{
                margin: 0,
                fontSize: '14px',
                color: '#94a3b8'
              }}>
                {selectedBuilding.type} • {(selectedBuilding.area || 0).toLocaleString('tr-TR')} m²
              </p>
            </div>
            <button
              onClick={() => setSelectedBuilding(null)}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                background: 'rgba(255,255,255,0.1)',
                color: '#94a3b8',
                cursor: 'pointer',
                fontSize: '13px'
              }}
            >
              Kapat ✕
            </button>
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '16px'
          }}>
            {(() => {
              const scores = calculateScores(selectedBuilding);
              return (
                <>
                  <div style={{
                    padding: '16px',
                    borderRadius: '12px',
                    background: 'rgba(16, 185, 129, 0.1)',
                    border: '1px solid rgba(16, 185, 129, 0.2)'
                  }}>
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
                      🌿 Çevresel
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: '700', color: '#10b981' }}>
                      {scores.percentages.ÇEVRESEL}%
                    </div>
                  </div>
                  <div style={{
                    padding: '16px',
                    borderRadius: '12px',
                    background: 'rgba(139, 92, 246, 0.1)',
                    border: '1px solid rgba(139, 92, 246, 0.2)'
                  }}>
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
                      👥 Sosyal
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: '700', color: '#8b5cf6' }}>
                      {scores.percentages.SOSYAL}%
                    </div>
                  </div>
                  <div style={{
                    padding: '16px',
                    borderRadius: '12px',
                    background: 'rgba(245, 158, 11, 0.1)',
                    border: '1px solid rgba(245, 158, 11, 0.2)'
                  }}>
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>
                      ⚖️ Yönetişim
                    </div>
                    <div style={{ fontSize: '24px', fontWeight: '700', color: '#f59e0b' }}>
                      {scores.percentages.YÖNETİŞİM}%
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

export default MapView;
