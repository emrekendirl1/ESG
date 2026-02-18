import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { calculateScores, getScoreColor, getCompletionStats, getBuildingIcon, getScoreLevel, calculateAdvancedESGScore } from '../../utils/scoreCalculations';
import { esgParameters } from '../../constants/esgData';
import { calculateElectricityStats } from '../../utils/electricityData';
import { calculateWaterStats } from '../../utils/waterData';
import { calculateEmissionsStats, calculateEmissionBreakdown } from '../../utils/emissionsData';
import { fetchEsgHistory } from '../../utils/api';

/**
 * Mini Radar Chart - 3 eksenli SVG radar (Çevresel, Sosyal, Yönetişim)
 */
const MiniRadarChart = ({ percentages, size = 160 }) => {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 20;

  const angles = [-90, 30, 150].map(a => (a * Math.PI) / 180);
  const labels = [
    { name: 'Çevresel', color: '#10b981', key: 'ÇEVRESEL' },
    { name: 'Sosyal', color: '#8b5cf6', key: 'SOSYAL' },
    { name: 'Yönetişim', color: '#f59e0b', key: 'YÖNETİŞİM' }
  ];

  const getPoint = (angle, radius) => ({
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle)
  });

  const gridLevels = [0.25, 0.5, 0.75, 1.0];
  const dataPoints = labels.map((l, i) => {
    const pct = (percentages[l.key] || 0) / 100;
    return getPoint(angles[i], r * pct);
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {gridLevels.map((level, i) => (
        <polygon key={i}
          points={angles.map(a => { const p = getPoint(a, r * level); return `${p.x},${p.y}`; }).join(' ')}
          fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1"
        />
      ))}
      {angles.map((a, i) => {
        const end = getPoint(a, r);
        return <line key={i} x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />;
      })}
      <polygon
        points={dataPoints.map(p => `${p.x},${p.y}`).join(' ')}
        fill="rgba(99, 102, 241, 0.2)" stroke="#6366f1" strokeWidth="2"
      />
      {dataPoints.map((p, i) => (
        <React.Fragment key={i}>
          <circle cx={p.x} cy={p.y} r="4" fill={labels[i].color} />
          <text x={getPoint(angles[i], r + 14).x} y={getPoint(angles[i], r + 14).y}
            fill={labels[i].color} fontSize="10" fontWeight="600" textAnchor="middle" dominantBaseline="middle">
            {percentages[labels[i].key] || 0}%
          </text>
        </React.Fragment>
      ))}
    </svg>
  );
};

/**
 * Skor Donut Chart - Parametrenin skor yüzdesini gösteren dairesel grafik
 */
const ScoreDonutChart = ({ score, maxScore, color, size = 100 }) => {
  const pct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 10;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (pct / 100) * circumference;
  const level = getScoreLevel(pct);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="8"
        strokeDasharray={circumference} strokeDashoffset={offset}
        strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`}
        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
      />
      <text x={cx} y={cy - 6} textAnchor="middle" dominantBaseline="middle"
        fill="white" fontSize="22" fontWeight="700">{pct}%</text>
      <text x={cx} y={cy + 14} textAnchor="middle" dominantBaseline="middle"
        fill={color} fontSize="14" fontWeight="600">{level}</text>
    </svg>
  );
};

/**
 * Kategori karşılaştırma bar chart - Aynı kategorideki parametrelerin skorlarını gösterir
 */
const CategoryBarChart = ({ params, building, currentCode, sectionColor }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {params.map(p => {
        const val = building.scores?.[p.code];
        const opt = val ? p.options.find(o => o.value === val) : null;
        const pScore = opt ? opt.score : 0;
        const pPct = Math.round((pScore / p.maxScore) * 100);
        const isCurrent = p.code === currentCode;

        return (
          <div key={p.code} style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '4px 8px', borderRadius: '6px',
            background: isCurrent ? `${sectionColor}15` : 'transparent',
            border: isCurrent ? `1px solid ${sectionColor}40` : '1px solid transparent'
          }}>
            <span style={{
              fontSize: '9px', fontFamily: 'monospace', color: isCurrent ? sectionColor : '#64748b',
              minWidth: '62px', fontWeight: isCurrent ? '700' : '400'
            }}>{p.code}</span>
            <div style={{ flex: 1, height: '6px', borderRadius: '3px', background: 'rgba(255,255,255,0.06)' }}>
              <div style={{
                height: '100%', borderRadius: '3px',
                width: `${pPct}%`,
                background: isCurrent
                  ? `linear-gradient(90deg, ${sectionColor}, ${getScoreColor(pPct)})`
                  : `${getScoreColor(pPct)}80`,
                transition: 'width 0.4s'
              }} />
            </div>
            <span style={{
              fontSize: '10px', minWidth: '28px', textAlign: 'right',
              color: isCurrent ? 'white' : '#94a3b8', fontWeight: isCurrent ? '600' : '400'
            }}>{pScore}/{p.maxScore}</span>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Mini SVG Bar Chart - Aylık tüketim verilerini gösteren bar chart
 */
const MiniMonthlyChart = ({ data, color, unit, height = 100 }) => {
  if (!data || data.length === 0) return null;
  const valueKey = data[0].consumption !== undefined ? 'consumption' : 'emissions';
  const maxVal = Math.max(...data.map(d => d[valueKey] || 0), 1);
  const barW = Math.floor(240 / data.length) - 2;
  const months = ['O', 'Ş', 'M', 'N', 'M', 'H', 'T', 'A', 'E', 'E', 'K', 'A'];

  return (
    <svg width="260" height={height + 20} viewBox={`0 0 260 ${height + 20}`}>
      {data.map((d, i) => {
        const val = d[valueKey] || 0;
        const barH = Math.max((val / maxVal) * height, 2);
        const x = i * (barW + 2) + 8;
        return (
          <g key={i}>
            <rect x={x} y={height - barH} width={barW} height={barH} rx="2" fill={`${color}90`} />
            <text x={x + barW / 2} y={height + 14} fontSize="8" fill="#64748b" textAnchor="middle">{months[i]}</text>
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Bina detay görünümü komponenti - FormView yapısında read-only
 */
const DetailView = ({ building, onBack, onEdit, onViewReport }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [openCategory, setOpenCategory] = useState(null);
  const [selectedParamCode, setSelectedParamCode] = useState(null);
  const [esgHistory, setEsgHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // ESG skor geçmişini yükle
  const loadHistory = useCallback(async () => {
    if (!building?.id) return;
    setHistoryLoading(true);
    try {
      const data = await fetchEsgHistory(building.id);
      setEsgHistory(Array.isArray(data) ? data.sort((a, b) => new Date(a.calculationDate) - new Date(b.calculationDate)) : []);
    } catch (err) {
      setEsgHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }, [building?.id]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const { scores, maxScores, percentages } = calculateScores(building);
  const completionStats = getCompletionStats(building.scores || {});
  const frontendScore = useMemo(() => calculateAdvancedESGScore(building), [building]);

  // Backend ESG skorları varsa kullan, yoksa frontend hesaplamasına düş
  const advancedScore = useMemo(() => {
    if (building.overallScore != null) {
      return {
        ...frontendScore,
        overallScore: Math.round(building.overallScore * 10) / 10,
        overallGrade: building.overallGrade || frontendScore.overallGrade,
        overallColor: getScoreColor(building.overallScore),
        sectionScores: {
          ...frontendScore.sectionScores,
          ...(building.environmentScore != null && {
            environment: { ...frontendScore.sectionScores?.environment, finalScore: Math.round(building.environmentScore * 10) / 10 }
          }),
          ...(building.socialScore != null && {
            social: { ...frontendScore.sectionScores?.social, finalScore: Math.round(building.socialScore * 10) / 10 }
          }),
          ...(building.governanceScore != null && {
            governance: { ...frontendScore.sectionScores?.governance, finalScore: Math.round(building.governanceScore * 10) / 10 }
          }),
        },
        dataQuality: {
          ...frontendScore.dataQuality,
          ...(building.dataCompletionPercent != null && {
            completionPct: Math.round(building.dataCompletionPercent * 10) / 10
          }),
        },
        source: 'backend',
        lastCalculated: building.lastCalculated,
      };
    }
    return { ...frontendScore, source: 'frontend' };
  }, [building, frontendScore]);

  // Tüketim verileri hesapla
  const currentYear = new Date().getFullYear();
  const elecStats = useMemo(() => building.electricityData ? calculateElectricityStats(building.electricityData, currentYear) : null, [building.electricityData, currentYear]);
  const waterStats = useMemo(() => building.waterData ? calculateWaterStats(building.waterData, currentYear) : null, [building.waterData, currentYear]);
  const emissionStats = useMemo(() => building.emissionsData ? calculateEmissionsStats(building.emissionsData, currentYear) : null, [building.emissionsData, currentYear]);
  const emissionBreakdown = useMemo(() => emissionStats ? calculateEmissionBreakdown(parseFloat(emissionStats.totalEmissions)) : null, [emissionStats]);

  const sectionColor = activeTab !== 'overview'
    ? (esgParameters[activeTab]?.color || '#8b5cf6')
    : '#6366f1';

  const currentParams = (activeTab !== 'overview' && openCategory)
    ? (esgParameters[activeTab]?.categories[openCategory] || [])
    : [];

  const selectedParam = selectedParamCode
    ? currentParams.find(p => p.code === selectedParamCode)
    : null;

  const handleCategoryClick = (catName) => {
    setOpenCategory(catName);
    setSelectedParamCode(null);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setOpenCategory(null);
    setSelectedParamCode(null);
  };

  // --- Styles ---
  const styles = {
    container: { minHeight: '100vh', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)', color: 'white', fontFamily: 'system-ui, -apple-system, sans-serif' },
    header: { borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(15,23,42,0.8)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 100 },
    tabToggle: { display: 'flex', background: 'rgba(30, 41, 59, 0.8)', borderRadius: '12px', padding: '4px', margin: '16px 24px', border: '1px solid rgba(255,255,255,0.1)' },
    tabBtn: (isActive, color) => ({
      flex: 1, padding: '12px 16px', borderRadius: '8px', border: 'none',
      background: isActive ? `${color}20` : 'transparent', color: isActive ? color : '#94a3b8',
      cursor: 'pointer', fontWeight: isActive ? '600' : '400', fontSize: '13px',
      transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
      borderBottom: isActive ? `2px solid ${color}` : '2px solid transparent'
    }),
    content: { padding: '0 24px 24px' },
    categoryGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px', marginBottom: '16px' },
    categoryCard: (isActive, color) => ({
      padding: '14px', borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s',
      border: isActive ? `1px solid ${color}60` : '1px solid rgba(255,255,255,0.08)',
      background: isActive ? `${color}15` : 'rgba(255,255,255,0.03)'
    }),
    mainGrid: { display: 'grid', gridTemplateColumns: '320px 1fr', gap: '16px', alignItems: 'start' },
    parameterList: { borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', overflow: 'hidden' },
    parameterListHeader: { padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)' },
    parameterItems: { maxHeight: '600px', overflowY: 'auto' },
    parameterItem: (isActive, color) => ({
      padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer',
      background: isActive ? `${color}15` : 'transparent', borderLeft: isActive ? `3px solid ${color}` : '3px solid transparent',
      display: 'flex', alignItems: 'center', transition: 'all 0.15s'
    }),
    detailCard: { borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', overflow: 'hidden' },
    detailHeader: (color) => ({ padding: '20px', background: `linear-gradient(135deg, ${color}15, transparent)`, borderBottom: '1px solid rgba(255,255,255,0.08)' }),
    detailBody: { padding: '20px' },
    optionsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '10px' },
    optionCard: (isSelected, color) => ({
      padding: '14px', borderRadius: '10px', color: 'white', cursor: 'default', transition: 'all 0.2s',
      border: isSelected ? `2px solid ${color}` : '1px solid rgba(255,255,255,0.1)',
      background: isSelected ? `${color}20` : 'rgba(255,255,255,0.03)',
      opacity: isSelected ? 1 : 0.5
    }),
    dataCard: (bgColor) => ({ padding: '16px', borderRadius: '12px', background: `rgba(${bgColor}, 0.08)`, border: `1px solid rgba(${bgColor}, 0.2)` }),
    emptyState: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', color: '#64748b', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.1)' }
  };

  // --- Render: API Veri Badge ---
  const renderDataBadge = (icon, title, bgColor, textColor, detail, scoreVal, source) => (
    <div style={{ marginTop: '16px', padding: '14px', borderRadius: '10px', background: `rgba(${bgColor}, 0.08)`, border: `1px solid rgba(${bgColor}, 0.2)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <span style={{ fontSize: '16px' }}>{icon}</span>
        <span style={{ fontWeight: '600', fontSize: '13px', color: textColor }}>{title}</span>
        <span style={{ marginLeft: 'auto', padding: '2px 8px', borderRadius: '6px', background: `rgba(${bgColor}, 0.2)`, fontSize: '11px', color: textColor, fontWeight: '600' }}>{scoreVal}</span>
      </div>
      <div style={{ fontSize: '12px', color: '#e2e8f0', lineHeight: '1.5' }}>{detail}</div>
      {source && <div style={{ fontSize: '10px', color: '#64748b', marginTop: '6px' }}>Kaynak: {source}</div>}
    </div>
  );

  // --- Render: Genel Bakış ---
  const renderOverview = () => (
    <div>
      {/* Gelişmiş ESG Skor Raporu */}
      <div style={{ marginBottom: '24px', padding: '24px', borderRadius: '16px', background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(16,185,129,0.05), rgba(245,158,11,0.05))', border: '1px solid rgba(99,102,241,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#f1f5f9' }}>ESG Skor Raporu</h3>
            <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#94a3b8' }}>
              GRESB + MSCI + EU Taxonomy uyumlu ağırlıklı puanlama
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '10px', color: '#64748b' }}>{advancedScore.methodology}</span>
            <span style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '600',
              background: advancedScore.dataQuality.completionPct >= 75 ? 'rgba(16,185,129,0.15)' : advancedScore.dataQuality.completionPct >= 40 ? 'rgba(245,158,11,0.15)' : 'rgba(239,68,68,0.15)',
              color: advancedScore.dataQuality.completionPct >= 75 ? '#10b981' : advancedScore.dataQuality.completionPct >= 40 ? '#f59e0b' : '#ef4444'
            }}>Güven: {advancedScore.dataQuality.confidenceLevel}</span>
          </div>
        </div>

        {/* Skor + Benchmark Kartları */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginBottom: '20px' }}>
          {/* Genel Skor */}
          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(15,23,42,0.6)', border: `1px solid ${advancedScore.overallColor}40`, textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px' }}>Genel Skor</div>
            <div style={{ fontSize: '36px', fontWeight: '800', color: advancedScore.overallColor }}>{advancedScore.overallScore}</div>
            <div style={{ fontSize: '16px', fontWeight: '700', color: advancedScore.overallColor, marginTop: '2px' }}>{advancedScore.overallGrade}</div>
          </div>

          {/* GRESB Yıldız */}
          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(99,102,241,0.2)', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px' }}>GRESB</div>
            <div style={{ fontSize: '24px', letterSpacing: '2px', marginBottom: '4px' }}>
              {[1,2,3,4,5].map(i => (
                <span key={i} style={{ color: i <= advancedScore.benchmark.stars ? '#fbbf24' : '#334155' }}>★</span>
              ))}
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>{advancedScore.benchmark.stars}/5 Yıldız</div>
          </div>

          {/* MSCI Rating */}
          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(99,102,241,0.2)', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px' }}>MSCI ESG</div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: advancedScore.overallColor }}>{advancedScore.benchmark.msciRating}</div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>Tahmini Rating</div>
          </div>

          {/* EU Taxonomy */}
          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(99,102,241,0.2)', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px' }}>EU Taxonomy</div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: advancedScore.overallColor, marginTop: '8px' }}>{advancedScore.benchmark.taxonomyAlignment}</div>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>Uyum Durumu</div>
          </div>

          {/* Percentile */}
          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(99,102,241,0.2)', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px' }}>Percentile</div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: advancedScore.overallColor }}>{advancedScore.benchmark.percentile}.</div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>Sektör Sıralaması</div>
          </div>

          {/* Veri Kalitesi */}
          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(99,102,241,0.2)', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '6px' }}>Veri Kalitesi</div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: advancedScore.dataQuality.completionPct >= 75 ? '#10b981' : advancedScore.dataQuality.completionPct >= 40 ? '#f59e0b' : '#ef4444' }}>
              {advancedScore.dataQuality.completionPct}%
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>{advancedScore.dataQuality.filledParams}/{advancedScore.dataQuality.totalParams}</div>
          </div>
        </div>

        {/* Skor Kırılımı */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
          {/* Skor Detayı */}
          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(15,23,42,0.4)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#e2e8f0', marginBottom: '12px' }}>Skor Kırılımı</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8' }}>
                <span>Ağırlıklı Ham Skor</span>
                <span style={{ color: '#e2e8f0', fontWeight: '600' }}>{advancedScore.scoreBreakdown.rawWeightedScore}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: advancedScore.scoreBreakdown.bonusPoints > 0 ? '#10b981' : '#94a3b8' }}>
                <span>Bonus Puanlar</span>
                <span style={{ fontWeight: '600' }}>+{advancedScore.scoreBreakdown.bonusPoints}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: advancedScore.scoreBreakdown.penaltyPoints > 0 ? '#ef4444' : '#94a3b8' }}>
                <span>Ceza Puanlar</span>
                <span style={{ fontWeight: '600' }}>-{advancedScore.scoreBreakdown.penaltyPoints}</span>
              </div>
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', color: '#94a3b8' }}>
                <span>Veri Kalitesi Katsayısı</span>
                <span style={{ color: '#e2e8f0', fontWeight: '600' }}>x{advancedScore.scoreBreakdown.dataQualityFactor}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#94a3b8' }}>
                <span>Yaş Düzeltmesi</span>
                <span style={{ color: '#e2e8f0', fontWeight: '600' }}>x{advancedScore.scoreBreakdown.ageAdjustment.toFixed(2)}</span>
              </div>
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '8px', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: '700', color: '#f1f5f9' }}>Final Skor</span>
                <span style={{ fontWeight: '700', color: advancedScore.overallColor, fontSize: '16px' }}>{advancedScore.overallScore}/100</span>
              </div>
            </div>
          </div>

          {/* Bonus & Ceza */}
          <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(15,23,42,0.4)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#e2e8f0', marginBottom: '12px' }}>Bonuslar & Cezalar</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11px', maxHeight: '180px', overflowY: 'auto' }}>
              {advancedScore.bonuses.length > 0 && advancedScore.bonuses.map((b, i) => (
                <div key={`b${i}`} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', borderRadius: '6px', background: 'rgba(16,185,129,0.08)' }}>
                  <span style={{ color: '#10b981', fontWeight: '700', minWidth: '40px' }}>+{(b.bonus * 100).toFixed(1)}</span>
                  <span style={{ color: '#94a3b8', flex: 1 }}>{b.description}</span>
                </div>
              ))}
              {advancedScore.penalties.length > 0 && advancedScore.penalties.map((p, i) => (
                <div key={`p${i}`} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 8px', borderRadius: '6px', background: 'rgba(239,68,68,0.08)' }}>
                  <span style={{ color: '#ef4444', fontWeight: '700', minWidth: '40px' }}>-{(p.penalty * 100).toFixed(1)}</span>
                  <span style={{ color: '#94a3b8', flex: 1 }}>{p.name}: {p.reason}</span>
                </div>
              ))}
              {advancedScore.bonuses.length === 0 && advancedScore.penalties.length === 0 && (
                <div style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>Bonus veya ceza uygulanmadı</div>
              )}
            </div>
          </div>
        </div>

        {/* İyileştirme Önerileri */}
        {advancedScore.improvements.length > 0 && (
          <div>
            <div style={{ fontSize: '12px', fontWeight: '600', color: '#e2e8f0', marginBottom: '10px' }}>Öncelikli İyileştirmeler</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '8px' }}>
              {advancedScore.improvements.slice(0, 6).map((imp, i) => (
                <div key={i} style={{ display: 'flex', gap: '10px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(15,23,42,0.4)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '6px', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px',
                    background: imp.priority === 'Kritik' ? 'rgba(239,68,68,0.15)' : imp.priority === 'Yüksek' ? 'rgba(245,158,11,0.15)' : 'rgba(99,102,241,0.15)',
                    color: imp.priority === 'Kritik' ? '#ef4444' : imp.priority === 'Yüksek' ? '#f59e0b' : '#6366f1'
                  }}>{i + 1}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <span style={{
                        padding: '1px 6px', borderRadius: '3px', fontSize: '9px', fontWeight: '600',
                        background: imp.priority === 'Kritik' ? 'rgba(239,68,68,0.2)' : imp.priority === 'Yüksek' ? 'rgba(245,158,11,0.2)' : 'rgba(99,102,241,0.2)',
                        color: imp.priority === 'Kritik' ? '#fca5a5' : imp.priority === 'Yüksek' ? '#fcd34d' : '#a5b4fc'
                      }}>{imp.priority}</span>
                      {imp.code && <span style={{ fontSize: '10px', color: '#64748b', fontFamily: 'monospace' }}>{imp.code}</span>}
                    </div>
                    <div style={{ fontSize: '11px', color: '#cbd5e1', lineHeight: '1.4' }}>{imp.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ESG Section Bars */}
      <div style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#e2e8f0', marginBottom: '16px' }}>Bölüm Performansı (Ağırlıklı)</h3>
        <div style={{ display: 'grid', gap: '12px' }}>
          {Object.entries(esgParameters).map(([name, section]) => {
            const advSec = advancedScore.sections[name];
            const pct = advSec?.percentage || 0;
            const weight = Math.round((advSec?.weight || 0) * 100);
            return (
              <div key={name} style={{ padding: '16px 20px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '20px' }}>{section.icon}</span>
                    <span style={{ fontWeight: '600', fontSize: '14px', color: '#e2e8f0' }}>{name}</span>
                    <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '4px', background: `${section.color}15`, color: section.color }}>{advSec?.grade || '-'}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>Ağırlık: {weight}%</span>
                    <span style={{ fontSize: '13px', color: '#94a3b8' }}>{advSec?.filledCount || 0}/{advSec?.totalCount || 0} parametre</span>
                    <span style={{ fontSize: '18px', fontWeight: 'bold', color: section.color }}>{pct}%</span>
                  </div>
                </div>
                <div style={{ height: '8px', borderRadius: '4px', background: 'rgba(255,255,255,0.08)' }}>
                  <div style={{ height: '100%', borderRadius: '4px', width: `${pct}%`, background: `linear-gradient(90deg, ${section.color}80, ${section.color})`, transition: 'width 0.5s' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tüketim Verileri */}
      {(elecStats || waterStats || emissionStats) && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#e2e8f0', marginBottom: '16px' }}>Tüketim & Emisyon Verileri ({currentYear})</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>

            {/* Enerji Tüketimi */}
            {elecStats && (
              <div style={{ padding: '20px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(16,185,129,0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>⚡</div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#e2e8f0' }}>Enerji Tüketimi</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Elektrik Kullanımı</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '22px', fontWeight: '700', color: '#10b981' }}>{elecStats.totalConsumptionMWh}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>MWh/yıl</div>
                  </div>
                </div>
                <MiniMonthlyChart data={building.electricityData?.[currentYear]} color="#10b981" unit="kWh" height={70} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginTop: '12px' }}>
                  <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(16,185,129,0.08)', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>Aylık Ort.</div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#10b981' }}>{elecStats.avgMonthlyMWh} MWh</div>
                  </div>
                  <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(16,185,129,0.08)', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>En Yüksek</div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#fbbf24' }}>{elecStats.maxMonth?.month}</div>
                  </div>
                  <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(16,185,129,0.08)', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>YoY Değişim</div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: elecStats.yoyChangePercent > 0 ? '#ef4444' : '#10b981' }}>
                      {elecStats.yoyChangePercent > 0 ? '+' : ''}{elecStats.yoyChangePercent?.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Su Kullanımı */}
            {waterStats && (
              <div style={{ padding: '20px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(59,130,246,0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>💧</div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#e2e8f0' }}>Su Kullanımı</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Su Tüketimi</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '22px', fontWeight: '700', color: '#3b82f6' }}>{waterStats.totalConsumption?.toLocaleString('tr-TR')}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>m³/yıl</div>
                  </div>
                </div>
                <MiniMonthlyChart data={building.waterData?.[currentYear]} color="#3b82f6" unit="m³" height={70} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginTop: '12px' }}>
                  <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(59,130,246,0.08)', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>Aylık Ort.</div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#3b82f6' }}>{waterStats.avgMonthly} m³</div>
                  </div>
                  <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(59,130,246,0.08)', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>En Yüksek</div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#fbbf24' }}>{waterStats.maxMonth?.month}</div>
                  </div>
                  <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(59,130,246,0.08)', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>YoY Değişim</div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: waterStats.yoyChangePercent > 0 ? '#ef4444' : '#10b981' }}>
                      {waterStats.yoyChangePercent > 0 ? '+' : ''}{waterStats.yoyChangePercent?.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Karbon Emisyonu */}
            {emissionStats && (
              <div style={{ padding: '20px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(139,92,246,0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(139,92,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>🏭</div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '600', color: '#e2e8f0' }}>Karbon Emisyonu</div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>Toplam CO₂e</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '22px', fontWeight: '700', color: '#8b5cf6' }}>{emissionStats.totalEmissionsDisplay}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>ton CO₂e/yıl</div>
                  </div>
                </div>
                <MiniMonthlyChart data={building.emissionsData?.[currentYear]} color="#8b5cf6" unit="ton" height={70} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginTop: '12px' }}>
                  <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(139,92,246,0.08)', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>Aylık Ort.</div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#8b5cf6' }}>{emissionStats.avgMonthlyDisplay} ton</div>
                  </div>
                  <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(139,92,246,0.08)', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>En Yüksek</div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#fbbf24' }}>{emissionStats.maxMonth?.month}</div>
                  </div>
                  <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(139,92,246,0.08)', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#64748b' }}>YoY Değişim</div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: emissionStats.yoyChangePercent > 0 ? '#ef4444' : '#10b981' }}>
                      {emissionStats.yoyChangePercent > 0 ? '+' : ''}{emissionStats.yoyChangePercent?.toFixed(1)}%
                    </div>
                  </div>
                </div>
                {/* Emisyon Kaynakları Dağılımı */}
                {emissionBreakdown && (
                  <div style={{ marginTop: '12px', padding: '12px', borderRadius: '8px', background: 'rgba(139,92,246,0.05)' }}>
                    <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '8px', fontWeight: '600' }}>Emisyon Kaynakları</div>
                    <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
                      {Object.values(emissionBreakdown).map((src, i) => (
                        <div key={i} style={{ height: '6px', borderRadius: '3px', background: src.color, flex: src.percentage }} />
                      ))}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                      {Object.values(emissionBreakdown).map((src, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10px' }}>
                          <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: src.color }} />
                          <span style={{ color: '#94a3b8' }}>{src.name}</span>
                          <span style={{ color: '#e2e8f0', fontWeight: '600', marginLeft: 'auto' }}>{src.percentage}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Konum Bazlı Veriler */}
      {(building.emergencyAccessData || building.publicTransportData || building.evChargingData ||
        building.mobileSignalData || building.internetInfraData || building.climateRiskData ||
        building.greenAreaData || building.schoolData || building.zoningData) && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#e2e8f0', marginBottom: '16px' }}>Konum Bazlı Veriler</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>

            {building.emergencyAccessData?.nearestHospital && (
              <div style={styles.dataCard('239, 68, 68')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '24px' }}>🏥</span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#fca5a5' }}>Acil Servis Erişimi</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>{building.emergencyAccessData.scoreValue}</div>
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#e2e8f0' }}>{building.emergencyAccessData.nearestHospital.name}</div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                  {building.emergencyAccessData.nearestHospital.distance} km • ~{building.emergencyAccessData.nearestHospital.estimatedTime} dk
                </div>
              </div>
            )}

            {building.publicTransportData?.nearestStop && (
              <div style={styles.dataCard('59, 130, 246')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '24px' }}>{building.publicTransportData.nearestStop.icon || '🚏'}</span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#93c5fd' }}>Toplu Taşıma</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>{building.publicTransportData.scoreValue}</div>
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#e2e8f0' }}>{building.publicTransportData.nearestStop.name}</div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                  {building.publicTransportData.nearestStop.distance}m • ~{building.publicTransportData.nearestStop.walkingTime} dk yürüme
                </div>
              </div>
            )}

            {building.evChargingData?.nearestStation && (
              <div style={styles.dataCard('16, 185, 129')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '24px' }}>⚡</span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#6ee7b7' }}>EV Şarj İstasyonu</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>{building.evChargingData.scoreValue} • {building.evChargingData.operationalCount} istasyon</div>
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#e2e8f0' }}>{building.evChargingData.nearestStation.name}</div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                  {building.evChargingData.nearestStation.operator} • {building.evChargingData.nearestStation.distanceKm} km
                </div>
              </div>
            )}

            {building.mobileSignalData?.signalQuality && (
              <div style={styles.dataCard('99, 102, 241')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '24px' }}>📶</span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#a5b4fc' }}>Mobil Sinyal</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>{building.mobileSignalData.signalQuality} ({building.mobileSignalData.score}/3)</div>
                  </div>
                </div>
                {building.mobileSignalData.areaInfo && (
                  <div style={{ fontSize: '12px', color: '#e2e8f0' }}>{building.mobileSignalData.areaInfo.city || building.mobileSignalData.areaInfo.town || building.mobileSignalData.areaInfo.province}</div>
                )}
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>Güven: {building.mobileSignalData.confidence}</div>
              </div>
            )}

            {building.internetInfraData?.infraType && (
              <div style={styles.dataCard('14, 165, 233')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '24px' }}>🌐</span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#7dd3fc' }}>İnternet Altyapısı</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>{building.internetInfraData.infraType} ({building.internetInfraData.score}/3)</div>
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#e2e8f0' }}>Tahmini Hız: {building.internetInfraData.estimatedSpeed}</div>
                {building.internetInfraData.operators?.length > 0 && (
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>{building.internetInfraData.operators.join(', ')}</div>
                )}
              </div>
            )}

            {building.climateRiskData?.overall != null && (
              <div style={styles.dataCard('245, 158, 11')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '24px' }}>🌡️</span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#fcd34d' }}>İklim Riski</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>Genel Skor: {building.climateRiskData.overall}/100</div>
                  </div>
                </div>
                {building.climateRiskData.risks && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '4px' }}>
                    {Object.entries(building.climateRiskData.risks).slice(0, 4).map(([key, val]) => (
                      <span key={key} style={{ padding: '2px 6px', borderRadius: '4px', background: 'rgba(245,158,11,0.15)', fontSize: '10px', color: '#fcd34d' }}>
                        {key}: {val}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {building.greenAreaData?.nearestGreenArea && !building.greenAreaData.noData && (
              <div style={styles.dataCard('34, 197, 94')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '24px' }}>{building.greenAreaData.nearestGreenArea.icon || '🌳'}</span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#86efac' }}>Yeşil Alan / Park</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>{building.greenAreaData.scoreValue} • {building.greenAreaData.totalFound || 0} alan</div>
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#e2e8f0' }}>{building.greenAreaData.nearestGreenArea.name}</div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                  {building.greenAreaData.nearestGreenArea.distance}m • ~{building.greenAreaData.nearestGreenArea.walkingTime} dk yürüme
                </div>
              </div>
            )}

            {building.schoolData?.nearestSchool && !building.schoolData.noData && (
              <div style={styles.dataCard('59, 130, 246')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '24px' }}>{building.schoolData.nearestSchool.icon || '🏫'}</span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#93c5fd' }}>Okul / Eğitim Kurumu</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>{building.schoolData.scoreValue} • {building.schoolData.totalFound || 0} kurum</div>
                  </div>
                </div>
                <div style={{ fontSize: '12px', color: '#e2e8f0' }}>{building.schoolData.nearestSchool.name}</div>
                <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                  {building.schoolData.nearestSchool.typeName} • {building.schoolData.nearestSchool.distance}m • ~{building.schoolData.nearestSchool.walkingTime} dk yürüme
                </div>
              </div>
            )}

            {building.zoningData?.scoreValue && !building.zoningData.noData && (
              <div style={styles.dataCard('168, 85, 247')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '24px' }}>🏗️</span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#c4b5fd' }}>İmar Durumu</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>{building.zoningData.scoreValue}</div>
                  </div>
                </div>
                {building.zoningData.landUse?.types?.length > 0 && (
                  <div style={{ fontSize: '12px', color: '#e2e8f0' }}>Arazi: {building.zoningData.landUse.types.join(', ')}</div>
                )}
                {building.zoningData.sensitiveAreas?.isNearSensitiveArea && (
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '4px' }}>
                    Hassas Alan: {building.zoningData.sensitiveAreas.protectedAreas?.length || 0} koruma alanı
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ESG Skor Geçmişi */}
      {esgHistory.length >= 1 && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#e2e8f0', marginBottom: '16px' }}>ESG Skor Geçmişi ({esgHistory.length} kayıt)</h3>

          {/* Mini Trend Grafik (SVG) - en az 2 veri noktası gerekli */}
          {esgHistory.length >= 2 && (
          <div style={{ padding: '20px', borderRadius: '12px', background: 'rgba(15,23,42,0.4)', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '12px' }}>
            {(() => {
              const w = 700, h = 200, pad = { top: 20, right: 20, bottom: 40, left: 50 };
              const chartW = w - pad.left - pad.right;
              const chartH = h - pad.top - pad.bottom;

              const allScores = esgHistory.flatMap(d => [d.overallScore, d.environmentScore, d.socialScore, d.governanceScore].filter(v => v != null));
              const minScore = Math.max(0, Math.floor(Math.min(...allScores) / 10) * 10 - 5);
              const maxScore = Math.min(100, Math.ceil(Math.max(...allScores) / 10) * 10 + 5);
              const range = maxScore - minScore || 1;

              const xScale = (i) => pad.left + (esgHistory.length > 1 ? (i / (esgHistory.length - 1)) * chartW : chartW / 2);
              const yScale = (v) => pad.top + chartH - ((v - minScore) / range) * chartH;

              const lines = [
                { key: 'overallScore', color: '#8b5cf6', label: 'Genel' },
                { key: 'environmentScore', color: '#10b981', label: 'Çevresel' },
                { key: 'socialScore', color: '#3b82f6', label: 'Sosyal' },
                { key: 'governanceScore', color: '#f59e0b', label: 'Yönetişim' },
              ];

              // Y eksen çizgileri
              const yTicks = [];
              for (let v = minScore; v <= maxScore; v += 10) yTicks.push(v);

              return (
                <div>
                  {/* Legend */}
                  <div style={{ display: 'flex', gap: '16px', marginBottom: '12px', flexWrap: 'wrap' }}>
                    {lines.map(l => (
                      <div key={l.key} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '12px', height: '3px', borderRadius: '2px', background: l.color }} />
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>{l.label}</span>
                      </div>
                    ))}
                  </div>

                  <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 'auto' }}>
                    {/* Grid çizgileri */}
                    {yTicks.map(v => (
                      <g key={v}>
                        <line x1={pad.left} y1={yScale(v)} x2={w - pad.right} y2={yScale(v)}
                          stroke="rgba(255,255,255,0.06)" strokeDasharray="4,4" />
                        <text x={pad.left - 8} y={yScale(v) + 4} fill="#64748b" fontSize="10" textAnchor="end">{v}</text>
                      </g>
                    ))}

                    {/* Çizgiler */}
                    {lines.map(line => {
                      const points = esgHistory.map((d, i) => `${xScale(i)},${yScale(d[line.key] || 0)}`).join(' ');
                      return (
                        <g key={line.key}>
                          <polyline points={points} fill="none" stroke={line.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                          {/* Noktalar */}
                          {esgHistory.map((d, i) => (
                            <circle key={i} cx={xScale(i)} cy={yScale(d[line.key] || 0)} r="3" fill={line.color} />
                          ))}
                        </g>
                      );
                    })}

                    {/* X ekseni tarihler */}
                    {esgHistory.map((d, i) => {
                      const date = new Date(d.calculationDate);
                      const label = `${date.getDate().toString().padStart(2, '0')}.${(date.getMonth() + 1).toString().padStart(2, '0')}`;
                      return (
                        <text key={i} x={xScale(i)} y={h - 8} fill="#64748b" fontSize="10" textAnchor="middle">{label}</text>
                      );
                    })}
                  </svg>
                </div>
              );
            })()}
          </div>
          )}

          {/* Geçmiş Tablosu */}
          <div style={{ borderRadius: '12px', background: 'rgba(15,23,42,0.4)', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#94a3b8', fontWeight: '600' }}>Tarih</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', color: '#94a3b8', fontWeight: '600' }}>Genel</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', color: '#94a3b8', fontWeight: '600' }}>Derece</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', color: '#10b981', fontWeight: '600' }}>Çevresel</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', color: '#3b82f6', fontWeight: '600' }}>Sosyal</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', color: '#f59e0b', fontWeight: '600' }}>Yönetişim</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', color: '#94a3b8', fontWeight: '600' }}>Veri %</th>
                  <th style={{ padding: '10px 14px', textAlign: 'left', color: '#94a3b8', fontWeight: '600' }}>Sebep</th>
                </tr>
              </thead>
              <tbody>
                {[...esgHistory].reverse().map((record, i) => {
                  const date = new Date(record.calculationDate);
                  const dateStr = `${date.getDate().toString().padStart(2, '0')}.${(date.getMonth() + 1).toString().padStart(2, '0')}.${date.getFullYear()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
                  const prev = [...esgHistory].reverse()[i + 1];
                  const diff = prev ? (record.overallScore - prev.overallScore) : null;

                  const reasonMap = {
                    'AutoUpdate': 'Otomatik Güncelleme',
                    'InitialRecord': 'İlk Kayıt',
                    'ManualUpdate': 'Manuel Güncelleme',
                  };

                  return (
                    <tr key={record.id} style={{
                      borderBottom: '1px solid rgba(255,255,255,0.04)',
                      background: i === 0 ? 'rgba(99,102,241,0.05)' : 'transparent'
                    }}>
                      <td style={{ padding: '10px 14px', color: '#e2e8f0' }}>{dateStr}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', fontWeight: '700', color: getScoreColor(record.overallScore) }}>
                        {record.overallScore?.toFixed(1)}
                        {diff != null && (
                          <span style={{ fontSize: '10px', marginLeft: '4px', color: diff > 0 ? '#10b981' : diff < 0 ? '#ef4444' : '#64748b' }}>
                            {diff > 0 ? '+' : ''}{diff.toFixed(1)}
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', fontWeight: '600', color: getScoreColor(record.overallScore) }}>{record.overallGrade}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', color: '#10b981' }}>{record.environmentScore?.toFixed(1)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', color: '#3b82f6' }}>{record.socialScore?.toFixed(1)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', color: '#f59e0b' }}>{record.governanceScore?.toFixed(1)}</td>
                      <td style={{ padding: '10px 14px', textAlign: 'center', color: '#94a3b8' }}>{record.dataCompletionPercent?.toFixed(1)}%</td>
                      <td style={{ padding: '10px 14px', color: '#64748b' }}>
                        <span style={{
                          padding: '2px 8px', borderRadius: '4px', fontSize: '10px',
                          background: record.changeReason === 'InitialRecord' ? 'rgba(99,102,241,0.15)' : 'rgba(16,185,129,0.15)',
                          color: record.changeReason === 'InitialRecord' ? '#a5b4fc' : '#6ee7b7'
                        }}>
                          {reasonMap[record.changeReason] || record.changeReason}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {historyLoading && (
            <div style={{ textAlign: 'center', padding: '12px', color: '#94a3b8', fontSize: '12px' }}>Geçmiş yükleniyor...</div>
          )}
        </div>
      )}
    </div>
  );

  // --- Render: Parametre Detay (Read-Only) ---
  const renderParamDetail = (param) => {
    if (!param) return null;
    const selectedVal = building.scores?.[param.code];
    const opt = param.options.find(o => o.value === selectedVal);
    const paramScore = opt ? opt.score : 0;
    const pct = Math.round((paramScore / param.maxScore) * 100);
    const scoreColor = getScoreColor(pct);
    const level = getScoreLevel(pct);

    // Kategori istatistikleri
    const catScores = currentParams.map(p => {
      const v = building.scores?.[p.code];
      const o = v ? p.options.find(x => x.value === v) : null;
      return o ? o.score : 0;
    });
    const catMaxScores = currentParams.map(p => p.maxScore);
    const catTotalScore = catScores.reduce((a, b) => a + b, 0);
    const catTotalMax = catMaxScores.reduce((a, b) => a + b, 0);
    const catAvgPct = catTotalMax > 0 ? Math.round((catTotalScore / catTotalMax) * 100) : 0;
    const filledCount = currentParams.filter(p => building.scores?.[p.code]).length;
    const diffFromAvg = pct - catAvgPct;

    // Performans seviyesi
    const perfLabel = pct >= 80 ? 'Mükemmel' : pct >= 60 ? 'İyi' : pct >= 40 ? 'Orta' : pct >= 20 ? 'Düşük' : selectedVal ? 'Çok Düşük' : 'Değerlendirilmedi';
    const perfEmoji = pct >= 80 ? '🏆' : pct >= 60 ? '✅' : pct >= 40 ? '📊' : pct >= 20 ? '⚠️' : selectedVal ? '❌' : '⏳';

    // İyileştirme önerisi
    const bestOption = [...param.options].sort((a, b) => b.score - a.score)[0];
    const canImprove = selectedVal && paramScore < param.maxScore;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Üst Bölüm: Skor Gauge + Bilgiler */}
        <div style={styles.detailCard}>
          <div style={styles.detailHeader(sectionColor)}>
            <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
              {/* Sol: Donut Chart */}
              <div style={{ flexShrink: 0 }}>
                <ScoreDonutChart score={paramScore} maxScore={param.maxScore} color={selectedVal ? scoreColor : '#475569'} size={110} />
              </div>
              {/* Sağ: Bilgiler */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                  <span style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontFamily: 'monospace', background: `${sectionColor}25`, color: sectionColor, fontWeight: '600' }}>{param.code}</span>
                  {param.priority && (
                    <span style={{
                      padding: '3px 8px', borderRadius: '4px', fontSize: '10px',
                      background: param.priority === 'Yüksek' ? 'rgba(239,68,68,0.2)' : param.priority === 'Orta' ? 'rgba(245,158,11,0.2)' : 'rgba(100,116,139,0.2)',
                      color: param.priority === 'Yüksek' ? '#fca5a5' : param.priority === 'Orta' ? '#fcd34d' : '#94a3b8'
                    }}>{param.priority} Öncelik</span>
                  )}
                  <span style={{ padding: '3px 8px', borderRadius: '4px', fontSize: '10px', background: `${scoreColor}20`, color: scoreColor, fontWeight: '600' }}>
                    {perfEmoji} {perfLabel}
                  </span>
                </div>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#f1f5f9', marginBottom: '6px' }}>{param.name}</div>
                <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8', lineHeight: '1.5' }}>{param.description}</p>
              </div>
            </div>
          </div>

          {/* İstatistik Kartları */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1px', background: 'rgba(255,255,255,0.05)' }}>
            {[
              { label: 'Puan', value: `${paramScore}/${param.maxScore}`, color: scoreColor },
              { label: 'Seviye', value: level, color: scoreColor },
              { label: 'Kat. Ort.', value: `${catAvgPct}%`, color: '#94a3b8' },
              { label: 'Fark', value: `${diffFromAvg >= 0 ? '+' : ''}${diffFromAvg}%`, color: diffFromAvg > 0 ? '#10b981' : diffFromAvg < 0 ? '#ef4444' : '#94a3b8' }
            ].map((stat, i) => (
              <div key={i} style={{ padding: '12px', textAlign: 'center', background: 'rgba(15,23,42,0.5)' }}>
                <div style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{stat.label}</div>
                <div style={{ fontSize: '16px', fontWeight: '700', color: stat.color }}>{stat.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Seçenekler */}
        <div style={styles.detailCard}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Seçenekler</div>
          </div>
          <div style={{ padding: '16px 20px' }}>
            <div style={styles.optionsGrid}>
              {param.options.map(o => (
                <div key={o.value} style={styles.optionCard(selectedVal === o.value, sectionColor)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontWeight: '600', fontSize: '14px' }}>{o.value}</span>
                    <span style={{
                      fontSize: '12px', padding: '3px 8px', borderRadius: '6px',
                      background: selectedVal === o.value ? sectionColor : 'rgba(255,255,255,0.1)',
                      color: selectedVal === o.value ? 'white' : '#94a3b8', fontWeight: '600'
                    }}>{o.score}p</span>
                  </div>
                  <div style={{ fontSize: '12px', color: selectedVal === o.value ? '#e2e8f0' : '#64748b', lineHeight: '1.4' }}>{o.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Kategori Karşılaştırma */}
        <div style={styles.detailCard}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Kategori Karşılaştırma</div>
            <span style={{ fontSize: '11px', color: '#64748b' }}>{filledCount}/{currentParams.length} doldurulmuş</span>
          </div>
          <div style={{ padding: '12px 16px' }}>
            <CategoryBarChart params={currentParams} building={building} currentCode={param.code} sectionColor={sectionColor} />
          </div>
        </div>

        {/* Analiz & İçgörü */}
        <div style={styles.detailCard}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Analiz & Değerlendirme</div>
          </div>
          <div style={{ padding: '16px 20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Mevcut Durum */}
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `${scoreColor}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', flexShrink: 0 }}>
                  {perfEmoji}
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0', marginBottom: '4px' }}>Mevcut Durum</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.5' }}>
                    {selectedVal
                      ? `Bu parametre "${selectedVal}" olarak değerlendirilmiş. ${paramScore}/${param.maxScore} puan ile ${perfLabel.toLowerCase()} seviyesinde.`
                      : 'Bu parametre henüz değerlendirilmemiş. Düzenle butonuna tıklayarak değerlendirme yapabilirsiniz.'
                    }
                  </div>
                </div>
              </div>

              {/* Ortalamaya Göre */}
              {selectedVal && (
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: diffFromAvg >= 0 ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', flexShrink: 0 }}>
                    {diffFromAvg >= 0 ? '📈' : '📉'}
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0', marginBottom: '4px' }}>Kategori Ortalaması</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.5' }}>
                      {diffFromAvg > 0
                        ? `Kategori ortalamasının ${diffFromAvg} puan üstünde. Bu kategoride ortalamanın üzerinde performans gösteriyor.`
                        : diffFromAvg < 0
                          ? `Kategori ortalamasının ${Math.abs(diffFromAvg)} puan altında. İyileştirme potansiyeli mevcut.`
                          : `Kategori ortalamasıyla aynı seviyede (${catAvgPct}%).`
                      }
                    </div>
                  </div>
                </div>
              )}

              {/* İyileştirme Önerisi */}
              {canImprove && bestOption && (
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', flexShrink: 0 }}>
                    💡
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0', marginBottom: '4px' }}>İyileştirme Önerisi</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', lineHeight: '1.5' }}>
                      En yüksek skor için "{bestOption.value}" ({bestOption.score}p) seviyesine ulaşılması gerekiyor.
                      Mevcut durumdan <strong style={{ color: '#a5b4fc' }}>{bestOption.score - paramScore} puan</strong> iyileştirme potansiyeli var.
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tüketim Verileri */}
        {(param.hasEnergyInput || param.hasWaterInput || param.hasEmissionsInput) && (elecStats || waterStats || emissionStats) && (
          <div style={styles.detailCard}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Tüketim Verileri ({currentYear})</div>
            </div>
            <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(param.hasEnergyInput) && elecStats && (
                <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '16px' }}>⚡</span>
                      <span style={{ fontSize: '13px', fontWeight: '600', color: '#10b981' }}>Enerji Tüketimi</span>
                    </div>
                    <span style={{ fontSize: '16px', fontWeight: '700', color: '#10b981' }}>{elecStats.totalConsumptionMWh} MWh</span>
                  </div>
                  <MiniMonthlyChart data={building.electricityData?.[currentYear]} color="#10b981" unit="kWh" height={60} />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginTop: '8px' }}>
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '9px', color: '#64748b' }}>Aylık Ort.</div><div style={{ fontSize: '11px', fontWeight: '600', color: '#10b981' }}>{elecStats.avgMonthlyMWh} MWh</div></div>
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '9px', color: '#64748b' }}>Pik</div><div style={{ fontSize: '11px', fontWeight: '600', color: '#fbbf24' }}>{elecStats.maxMonth?.month}</div></div>
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '9px', color: '#64748b' }}>YoY</div><div style={{ fontSize: '11px', fontWeight: '600', color: elecStats.yoyChangePercent > 0 ? '#ef4444' : '#10b981' }}>{elecStats.yoyChangePercent > 0 ? '+' : ''}{elecStats.yoyChangePercent?.toFixed(1)}%</div></div>
                  </div>
                </div>
              )}
              {(param.hasWaterInput) && waterStats && (
                <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.15)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '16px' }}>💧</span>
                      <span style={{ fontSize: '13px', fontWeight: '600', color: '#3b82f6' }}>Su Kullanımı</span>
                    </div>
                    <span style={{ fontSize: '16px', fontWeight: '700', color: '#3b82f6' }}>{waterStats.totalConsumption?.toLocaleString('tr-TR')} m³</span>
                  </div>
                  <MiniMonthlyChart data={building.waterData?.[currentYear]} color="#3b82f6" unit="m³" height={60} />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginTop: '8px' }}>
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '9px', color: '#64748b' }}>Aylık Ort.</div><div style={{ fontSize: '11px', fontWeight: '600', color: '#3b82f6' }}>{waterStats.avgMonthly} m³</div></div>
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '9px', color: '#64748b' }}>Pik</div><div style={{ fontSize: '11px', fontWeight: '600', color: '#fbbf24' }}>{waterStats.maxMonth?.month}</div></div>
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '9px', color: '#64748b' }}>YoY</div><div style={{ fontSize: '11px', fontWeight: '600', color: waterStats.yoyChangePercent > 0 ? '#ef4444' : '#10b981' }}>{waterStats.yoyChangePercent > 0 ? '+' : ''}{waterStats.yoyChangePercent?.toFixed(1)}%</div></div>
                  </div>
                </div>
              )}
              {(param.hasEmissionsInput) && emissionStats && (
                <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.15)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '16px' }}>🏭</span>
                      <span style={{ fontSize: '13px', fontWeight: '600', color: '#8b5cf6' }}>Karbon Emisyonu</span>
                    </div>
                    <span style={{ fontSize: '16px', fontWeight: '700', color: '#8b5cf6' }}>{emissionStats.totalEmissionsDisplay} ton</span>
                  </div>
                  <MiniMonthlyChart data={building.emissionsData?.[currentYear]} color="#8b5cf6" unit="ton" height={60} />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginTop: '8px' }}>
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '9px', color: '#64748b' }}>Aylık Ort.</div><div style={{ fontSize: '11px', fontWeight: '600', color: '#8b5cf6' }}>{emissionStats.avgMonthlyDisplay} ton</div></div>
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '9px', color: '#64748b' }}>Pik</div><div style={{ fontSize: '11px', fontWeight: '600', color: '#fbbf24' }}>{emissionStats.maxMonth?.month}</div></div>
                    <div style={{ textAlign: 'center' }}><div style={{ fontSize: '9px', color: '#64748b' }}>YoY</div><div style={{ fontSize: '11px', fontWeight: '600', color: emissionStats.yoyChangePercent > 0 ? '#ef4444' : '#10b981' }}>{emissionStats.yoyChangePercent > 0 ? '+' : ''}{emissionStats.yoyChangePercent?.toFixed(1)}%</div></div>
                  </div>
                  {emissionBreakdown && (
                    <div style={{ marginTop: '8px' }}>
                      <div style={{ display: 'flex', gap: '3px', marginBottom: '4px' }}>
                        {Object.values(emissionBreakdown).map((src, i) => (
                          <div key={i} style={{ height: '4px', borderRadius: '2px', background: src.color, flex: src.percentage }} />
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {Object.values(emissionBreakdown).map((src, i) => (
                          <span key={i} style={{ fontSize: '9px', color: '#94a3b8' }}><span style={{ display: 'inline-block', width: '6px', height: '6px', borderRadius: '2px', background: src.color, marginRight: '3px' }} />{src.name} {src.percentage}%</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Özel Bölümler (API Verileri) */}
        {(param.hasEmergencyInput || param.hasPublicTransportInput || param.hasEvChargingInput || param.hasMobileSignalInput || param.hasInternetInfraInput) && (
          <div style={styles.detailCard}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Konum Verileri</div>
            </div>
            <div style={{ padding: '12px 16px' }}>
              {param.hasEmergencyInput && building.emergencyAccessData?.nearestHospital && renderDataBadge(
                '🏥', 'Acil Servis', '239, 68, 68', '#fca5a5',
                `${building.emergencyAccessData.nearestHospital.name} • ${building.emergencyAccessData.nearestHospital.distance} km • ~${building.emergencyAccessData.nearestHospital.estimatedTime} dk`,
                building.emergencyAccessData.scoreValue, building.emergencyAccessData.source
              )}
              {param.hasPublicTransportInput && building.publicTransportData?.nearestStop && renderDataBadge(
                '🚏', 'Toplu Taşıma', '59, 130, 246', '#93c5fd',
                `${building.publicTransportData.nearestStop.name} • ${building.publicTransportData.nearestStop.distance}m • ~${building.publicTransportData.nearestStop.walkingTime} dk`,
                building.publicTransportData.scoreValue, building.publicTransportData.source
              )}
              {param.hasEvChargingInput && building.evChargingData?.nearestStation && renderDataBadge(
                '⚡', 'EV Şarj', '16, 185, 129', '#6ee7b7',
                `${building.evChargingData.nearestStation.name} • ${building.evChargingData.nearestStation.operator} • ${building.evChargingData.nearestStation.distanceKm} km`,
                building.evChargingData.scoreValue, building.evChargingData.source
              )}
              {param.hasMobileSignalInput && building.mobileSignalData && renderDataBadge(
                '📶', 'Mobil Sinyal', '99, 102, 241', '#a5b4fc',
                building.mobileSignalData.reasoning?.join(' | ') || building.mobileSignalData.signalQuality,
                building.mobileSignalData.signalQuality, building.mobileSignalData.source
              )}
              {param.hasInternetInfraInput && building.internetInfraData && renderDataBadge(
                '🌐', 'İnternet', '14, 165, 233', '#7dd3fc',
                `${building.internetInfraData.estimatedSpeed} • ${building.internetInfraData.operators?.join(', ') || ''}`,
                building.internetInfraData.infraType, building.internetInfraData.source
              )}
            </div>
          </div>
        )}

        {/* Belge */}
        {param.requiresDocument && building.documents?.[param.code] && (
          <div style={styles.detailCard}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Belge Bilgileri</div>
            </div>
            <div style={{ padding: '16px 20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12px' }}>
                {building.documents[param.code].serialNumber && (
                  <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)' }}>
                    <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Seri No</div>
                    <div style={{ color: '#e2e8f0', fontWeight: '500' }}>{building.documents[param.code].serialNumber}</div>
                  </div>
                )}
                {building.documents[param.code].fileName && (
                  <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)' }}>
                    <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '4px' }}>Dosya</div>
                    <a href={building.documents[param.code].fileData} download={building.documents[param.code].fileName} style={{ color: '#a78bfa', textDecoration: 'underline', fontWeight: '500' }}>
                      {building.documents[param.code].fileName}
                    </a>
                  </div>
                )}
              </div>
              {building.documents[param.code].uploadDate && (
                <div style={{ marginTop: '8px', fontSize: '11px', color: '#64748b' }}>Yükleme: {new Date(building.documents[param.code].uploadDate).toLocaleDateString('tr-TR')}</div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  // --- Render: ESG Sekmesi ---
  const renderEsgTab = () => (
    <>
      <div style={styles.categoryGrid}>
        {Object.entries(esgParameters[activeTab].categories).map(([catName, params]) => {
          const filled = params.filter(p => building.scores?.[p.code]).length;
          const isActive = openCategory === catName;
          const pct = Math.round((filled / params.length) * 100);
          return (
            <div key={catName} style={styles.categoryCard(isActive, sectionColor)} onClick={() => handleCategoryClick(catName)}>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0', marginBottom: '4px' }}>{catName}</div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>{params.length} parametre</div>
              <div style={{ width: '100%', height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.1)', marginTop: '8px' }}>
                <div style={{ height: '100%', borderRadius: '2px', width: `${pct}%`, background: sectionColor, transition: 'width 0.3s' }} />
              </div>
              <div style={{ fontSize: '10px', color: filled === params.length ? '#10b981' : '#94a3b8', marginTop: '4px' }}>{filled}/{params.length}</div>
            </div>
          );
        })}
      </div>

      {openCategory ? (
        <div style={styles.mainGrid}>
          <div style={styles.parameterList}>
            <div style={styles.parameterListHeader}>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#e2e8f0' }}>{openCategory}</div>
            </div>
            <div style={styles.parameterItems}>
              {currentParams.map(param => {
                const isFilled = !!building.scores?.[param.code];
                const isActive = selectedParamCode === param.code;
                return (
                  <div key={param.code} style={styles.parameterItem(isActive, sectionColor)} onClick={() => setSelectedParamCode(param.code)}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '11px', fontWeight: '600', color: sectionColor, marginBottom: '4px' }}>{param.code}</div>
                      <div style={{ fontSize: '13px', color: '#e2e8f0', fontWeight: '500' }}>{param.name}</div>
                      {param.priority && (
                        <span style={{
                          display: 'inline-block', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', marginTop: '6px',
                          background: param.priority === 'Yüksek' ? 'rgba(239,68,68,0.2)' : param.priority === 'Orta' ? 'rgba(245,158,11,0.2)' : 'rgba(100,116,139,0.2)',
                          color: param.priority === 'Yüksek' ? '#fca5a5' : param.priority === 'Orta' ? '#fcd34d' : '#94a3b8'
                        }}>{param.priority}</span>
                      )}
                    </div>
                    <div style={{
                      width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0, marginLeft: '12px',
                      background: isFilled ? '#10b981' : 'rgba(255,255,255,0.15)',
                      border: isFilled ? 'none' : '1px solid rgba(255,255,255,0.2)'
                    }} />
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            {selectedParam ? renderParamDetail(selectedParam) : (
              <div style={styles.emptyState}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>👈</div>
                <div style={{ fontSize: '18px', fontWeight: '600', color: '#e2e8f0', marginBottom: '8px' }}>Parametre Seçin</div>
                <div style={{ fontSize: '14px', color: '#64748b' }}>Soldaki listeden bir parametre seçerek<br />detaylarını görüntüleyin</div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={styles.emptyState}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>☝️</div>
          <div style={{ fontSize: '18px', fontWeight: '600', color: '#e2e8f0', marginBottom: '8px' }}>Kategori Seçin</div>
          <div style={{ fontSize: '14px', color: '#64748b' }}>Yukarıdaki kategorilerden birini seçerek<br />parametreleri görüntüleyin</div>
        </div>
      )}
    </>
  );

  // --- Main ---
  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={onBack} style={{ padding: '10px 16px', borderRadius: '10px', border: 'none', background: 'rgba(255,255,255,0.1)', color: 'white', cursor: 'pointer', fontWeight: '500' }}>← Geri</button>
          <span style={{ fontSize: '36px' }}>{getBuildingIcon(building.type)}</span>
          <div>
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: '700' }}>{building.name}</h1>
            <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#94a3b8' }}>{building.address}</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => onViewReport(building)} style={{ padding: '12px 20px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
            📄 Rapor
          </button>
          <button onClick={() => onEdit(building)} style={{ padding: '12px 20px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: 'white', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
            ✏️ Düzenle
          </button>
          <div style={{ padding: '10px 20px', borderRadius: '12px', background: `${advancedScore.overallColor}25`, border: `1px solid ${advancedScore.overallColor}40`, display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '22px', fontWeight: 'bold', color: advancedScore.overallColor }}>{advancedScore.overallScore}</div>
              <div style={{ fontSize: '9px', color: '#94a3b8' }}>ESG Skor</div>
            </div>
            <div style={{ width: '1px', height: '36px', background: 'rgba(255,255,255,0.15)' }} />
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: advancedScore.overallColor }}>{advancedScore.overallGrade}</div>
              <div style={{ fontSize: '9px', color: '#94a3b8' }}>{advancedScore.benchmark.msciRating}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Özet Dashboard */}
      <div style={{ padding: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 180px 1fr', gap: '16px' }}>
        <div style={{ padding: '20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)' }}>
          <h4 style={{ margin: '0 0 12px', color: '#94a3b8', fontSize: '13px' }}>Bina Bilgileri</h4>
          <div style={{ fontSize: '13px', lineHeight: '2' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>Tip:</span><span style={{ fontWeight: '500' }}>{building.type}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>Alan:</span><span style={{ fontWeight: '500' }}>{(building.area || 0).toLocaleString('tr-TR')} m²</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>Kat:</span><span style={{ fontWeight: '500' }}>{building.floors}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b' }}>Yıl:</span><span style={{ fontWeight: '500' }}>{building.year}</span></div>
          </div>
        </div>

        {Object.entries(esgParameters).map(([name, section]) => {
          const advSec = advancedScore.sections[name];
          const pct = advSec?.percentage || 0;
          return (
            <div key={name} style={{ padding: '20px', borderRadius: '16px', border: `1px solid ${section.color}30`, background: `linear-gradient(135deg, ${section.color}10, transparent)`, textAlign: 'center' }}>
              <div style={{ fontSize: '28px', marginBottom: '6px' }}>{section.icon}</div>
              <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '8px' }}>{name}</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: section.color }}>{pct}%</div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '4px' }}>
                <span style={{ fontSize: '11px', padding: '2px 6px', borderRadius: '4px', background: `${section.color}20`, color: section.color, fontWeight: '600' }}>{advSec?.grade || '-'}</span>
                <span style={{ fontSize: '11px', color: '#64748b' }}>Ağırlık: {Math.round((advSec?.weight || 0) * 100)}%</span>
              </div>
              <div style={{ height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.1)', marginTop: '10px' }}>
                <div style={{ height: '100%', borderRadius: '2px', width: `${pct}%`, background: section.color, transition: 'width 0.3s' }} />
              </div>
            </div>
          );
        })}

        <div style={{ padding: '20px', borderRadius: '16px', border: '1px solid rgba(99, 102, 241, 0.3)', background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), transparent)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <MiniRadarChart percentages={{
            'ÇEVRESEL': advancedScore.sections['ÇEVRESEL']?.percentage || 0,
            'SOSYAL': advancedScore.sections['SOSYAL']?.percentage || 0,
            'YÖNETİŞİM': advancedScore.sections['YÖNETİŞİM']?.percentage || 0
          }} size={130} />
          <div style={{ marginTop: '8px', fontSize: '11px', color: '#94a3b8', textAlign: 'center' }}>
            Tamamlanma: <strong style={{ color: '#a5b4fc' }}>{completionStats.percentage}%</strong>
            <div style={{ fontSize: '10px', color: '#64748b' }}>{completionStats.filled}/{completionStats.total}</div>
          </div>
        </div>
      </div>

      {/* Tab Toggle */}
      <div style={styles.tabToggle}>
        <button style={styles.tabBtn(activeTab === 'overview', '#6366f1')} onClick={() => handleTabChange('overview')}>
          📊 Genel Bakış
        </button>
        {Object.entries(esgParameters).map(([name, section]) => {
          const params = Object.values(section.categories).flat();
          const filled = params.filter(p => building.scores?.[p.code]).length;
          return (
            <button key={name} style={styles.tabBtn(activeTab === name, section.color)} onClick={() => handleTabChange(name)}>
              {section.icon} {name}
              <span style={{
                fontSize: '11px', padding: '2px 6px', borderRadius: '8px',
                background: filled === params.length ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.15)',
                color: filled === params.length ? '#10b981' : '#94a3b8'
              }}>{filled}/{params.length}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div style={styles.content}>
        {activeTab === 'overview' ? renderOverview() : renderEsgTab()}
      </div>
    </div>
  );
};

export default DetailView;
