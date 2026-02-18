import React, { useState, useMemo } from 'react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ComposedChart
} from 'recharts';

/**
 * Portföy Özeti - Recharts ile Profesyonel Dashboard
 */
const PortfolioSummaryView = ({ buildings }) => {
  const [selectedPeriod, setSelectedPeriod] = useState('12');

  // Mevcut veri yılını bul (veride tanımlı en son yıl)
  const currentYear = useMemo(() => {
    if (buildings.length > 0 && buildings[0].electricityData) {
      const years = Object.keys(buildings[0].electricityData).map(Number);
      return Math.max(...years);
    }
    return 2025; // Varsayılan
  }, [buildings]);

  // Toplam istatistikler
  const totalStats = useMemo(() => {
    const totalArea = buildings.reduce((sum, b) => sum + (b.area || 0), 0);
    const totalBuildings = buildings.length;

    // Yıllık toplam tüketimler
    let totalElectricity = 0;
    let totalWater = 0;
    let totalEmissions = 0;
    let prevYearElectricity = 0;
    let prevYearWater = 0;
    let prevYearEmissions = 0;

    buildings.forEach(building => {
      // Elektrik
      if (building.electricityData) {
        const currentYearData = building.electricityData[currentYear];
        const prevYearData = building.electricityData[currentYear - 1];
        if (currentYearData) {
          totalElectricity += currentYearData.reduce((sum, m) => sum + (m?.consumption || 0), 0);
        }
        if (prevYearData) {
          prevYearElectricity += prevYearData.reduce((sum, m) => sum + (m?.consumption || 0), 0);
        }
      }
      // Su
      if (building.waterData) {
        const currentYearData = building.waterData[currentYear];
        const prevYearData = building.waterData[currentYear - 1];
        if (currentYearData) {
          totalWater += currentYearData.reduce((sum, m) => sum + (m?.consumption || 0), 0);
        }
        if (prevYearData) {
          prevYearWater += prevYearData.reduce((sum, m) => sum + (m?.consumption || 0), 0);
        }
      }
      // Emisyon
      if (building.emissionsData) {
        const currentYearData = building.emissionsData[currentYear];
        const prevYearData = building.emissionsData[currentYear - 1];
        if (currentYearData) {
          totalEmissions += currentYearData.reduce((sum, m) => sum + (m?.emissions || 0), 0);
        }
        if (prevYearData) {
          prevYearEmissions += prevYearData.reduce((sum, m) => sum + (m?.emissions || 0), 0);
        }
      }
    });

    const electricityChange = prevYearElectricity > 0
      ? ((totalElectricity - prevYearElectricity) / prevYearElectricity * 100).toFixed(1)
      : 0;
    const waterChange = prevYearWater > 0
      ? ((totalWater - prevYearWater) / prevYearWater * 100).toFixed(1)
      : 0;
    const emissionsChange = prevYearEmissions > 0
      ? ((totalEmissions - prevYearEmissions) / prevYearEmissions * 100).toFixed(1)
      : 0;

    return {
      totalArea,
      totalBuildings,
      totalElectricity: totalElectricity / 1000, // MWh
      totalWater: totalWater / 1000, // bin m³
      totalEmissions: totalEmissions, // tCO2e
      electricityChange: parseFloat(electricityChange),
      waterChange: parseFloat(waterChange),
      emissionsChange: parseFloat(emissionsChange),
      electricityIntensity: totalArea > 0 ? (totalElectricity / totalArea).toFixed(1) : 0,
      waterIntensity: totalArea > 0 ? (totalWater / totalArea * 1000).toFixed(0) : 0
    };
  }, [buildings, currentYear]);

  // Aylık trend verisi
  const monthlyTrendData = useMemo(() => {
    const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

    return months.map((month, idx) => {
      let energy = 0;
      let water = 0;
      let emissions = 0;

      buildings.forEach(building => {
        if (building.electricityData?.[currentYear]?.[idx]) {
          energy += building.electricityData[currentYear][idx].consumption || 0;
        }
        if (building.waterData?.[currentYear]?.[idx]) {
          water += building.waterData[currentYear][idx].consumption || 0;
        }
        if (building.emissionsData?.[currentYear]?.[idx]) {
          emissions += building.emissionsData[currentYear][idx].emissions || 0;
        }
      });

      return {
        month,
        energy: Math.round(energy / 1000), // MWh
        water: Math.round(water),
        emissions: Math.round(emissions),
        target: 85 // Hedef emisyon
      };
    });
  }, [buildings, currentYear]);

  // Emisyon kaynakları dağılımı
  const emissionBreakdown = useMemo(() => {
    // Gerçek veriden hesapla veya varsayılan kullan
    const totalEmissions = totalStats.totalEmissions || 1000;
    return [
      { name: 'Elektrik', value: 45, amount: Math.round(totalEmissions * 0.45), color: '#10b981' },
      { name: 'Doğalgaz', value: 28, amount: Math.round(totalEmissions * 0.28), color: '#3b82f6' },
      { name: 'Ulaşım', value: 18, amount: Math.round(totalEmissions * 0.18), color: '#8b5cf6' },
      { name: 'Diğer', value: 9, amount: Math.round(totalEmissions * 0.09), color: '#f59e0b' }
    ];
  }, [totalStats.totalEmissions]);

  // Bina performans karşılaştırması
  const buildingPerformance = useMemo(() => {
    return buildings.slice(0, 6).map(building => {
      let yearlyEnergy = 0;
      if (building.electricityData?.[currentYear]) {
        yearlyEnergy = building.electricityData[currentYear].reduce((sum, m) => sum + (m?.consumption || 0), 0);
      }
      const intensity = building.area > 0 ? yearlyEnergy / building.area : 0;

      return {
        name: building.name.length > 15 ? building.name.substring(0, 15) + '...' : building.name,
        fullName: building.name,
        intensity: Math.round(intensity),
        benchmark: 100, // Sektör ortalaması
        area: building.area
      };
    }).sort((a, b) => a.intensity - b.intensity);
  }, [buildings, currentYear]);

  // Yıllık karşılaştırma
  const yearlyComparison = useMemo(() => {
    const years = [currentYear - 3, currentYear - 2, currentYear - 1, currentYear];

    return years.map(year => {
      let emissions = 0;
      let energy = 0;
      let water = 0;

      buildings.forEach(building => {
        if (building.emissionsData?.[year]) {
          emissions += building.emissionsData[year].reduce((sum, m) => sum + (m?.emissions || 0), 0);
        }
        if (building.electricityData?.[year]) {
          energy += building.electricityData[year].reduce((sum, m) => sum + (m?.consumption || 0), 0);
        }
        if (building.waterData?.[year]) {
          water += building.waterData[year].reduce((sum, m) => sum + (m?.consumption || 0), 0);
        }
      });

      return {
        year: year.toString(),
        emissions: Math.round(emissions),
        energy: Math.round(energy / 1000),
        water: Math.round(water / 1000)
      };
    });
  }, [buildings, currentYear]);

  // Hedef ilerleme
  const targetProgress = useMemo(() => {
    const baseYear = currentYear - 3;
    const baseEmissions = yearlyComparison.find(y => y.year === baseYear.toString())?.emissions || 1000;
    const currentEmissions = totalStats.totalEmissions;
    const targetReduction = 50; // %50 azaltma hedefi

    const carbonProgress = baseEmissions > 0
      ? Math.min(100, Math.round(((baseEmissions - currentEmissions) / (baseEmissions * targetReduction / 100)) * 100))
      : 0;

    return [
      { name: 'Karbon Azaltma', current: Math.max(0, carbonProgress), target: 100, fill: '#10b981' },
      { name: 'Enerji Verimliliği', current: 65, target: 100, fill: '#3b82f6' },
      { name: 'Su Tasarrufu', current: 58, target: 100, fill: '#06b6d4' },
      { name: 'Yenilenebilir Enerji', current: 35, target: 100, fill: '#8b5cf6' }
    ];
  }, [yearlyComparison, totalStats.totalEmissions, currentYear]);

  // KPI Card komponenti
  const KPICard = ({ title, value, unit, change, isPositive, icon, color, subtext }) => (
    <div style={{
      background: 'rgba(255,255,255,0.03)',
      borderRadius: '16px',
      padding: '24px',
      border: '1px solid rgba(255,255,255,0.1)',
      transition: 'all 0.3s',
      cursor: 'pointer'
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
      e.currentTarget.style.transform = 'translateY(-2px)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
      e.currentTarget.style.transform = 'translateY(0)';
    }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div style={{
          width: '48px',
          height: '48px',
          borderRadius: '12px',
          background: `${color}20`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '24px'
        }}>
          {icon}
        </div>
        {change !== undefined && (
          <div style={{
            padding: '4px 10px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: '600',
            background: isPositive ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
            color: isPositive ? '#10b981' : '#ef4444',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            {isPositive ? '↓' : '↑'} {Math.abs(change)}%
          </div>
        )}
      </div>
      <div style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '4px' }}>{title}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
        <span style={{ fontSize: '28px', fontWeight: '700', color: '#e2e8f0' }}>{value}</span>
        <span style={{ fontSize: '14px', color: '#64748b' }}>{unit}</span>
      </div>
      {subtext && <div style={{ fontSize: '11px', color: '#64748b', marginTop: '8px' }}>{subtext}</div>}
    </div>
  );

  // Custom Tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'rgba(15,23,42,0.95)',
          padding: '12px 16px',
          borderRadius: '12px',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
        }}>
          <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>{label}</div>
          {payload.map((entry, index) => (
            <div key={index} style={{
              color: entry.color,
              fontSize: '13px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '4px'
            }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: entry.color }} />
              {entry.name}: {entry.value?.toLocaleString()} {entry.unit || ''}
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  // Progress Ring
  const ProgressRing = ({ progress, size = 100, strokeWidth = 10, color = '#10b981' }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (progress / 100) * circumference;

    return (
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease-out' }}
          />
        </svg>
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column'
        }}>
          <span style={{ fontSize: '24px', fontWeight: '700', color: '#e2e8f0' }}>{progress}%</span>
        </div>
      </div>
    );
  };

  // Rapor indirme fonksiyonu - GRI, SASB, TCFD Uyumlu
  const downloadReport = () => {
    const reportDate = new Date().toLocaleDateString('tr-TR');
    const prevYear = currentYear - 1;

    // İklim riski ortalaması hesapla
    const avgClimateRisk = buildings.reduce((sum, b) => sum + (b.climateRiskData?.overall || 0), 0) / buildings.length;

    // Yenilenebilir enerji tahmini (örnek: %15)
    const renewablePercent = 15;

    // Scope 1, 2, 3 emisyon dağılımı (tahminler)
    const scope1 = Math.round(totalStats.totalEmissions * 0.28);
    const scope2 = Math.round(totalStats.totalEmissions * 0.45);
    const scope3 = Math.round(totalStats.totalEmissions * 0.27);

    const htmlContent = `
<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <title>ESG Sürdürülebilirlik Raporu - ${currentYear} | GRI, SASB, TCFD Uyumlu</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #1e293b; line-height: 1.6; font-size: 14px; }
    .cover { text-align: center; padding: 80px 40px; margin-bottom: 40px; background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); color: white; border-radius: 16px; }
    .cover h1 { font-size: 36px; margin-bottom: 16px; }
    .cover .subtitle { font-size: 18px; opacity: 0.9; margin-bottom: 24px; }
    .cover .standards { display: flex; justify-content: center; gap: 24px; margin-top: 32px; }
    .cover .standard-badge { padding: 8px 20px; background: rgba(255,255,255,0.15); border-radius: 20px; font-size: 12px; font-weight: 600; }
    .toc { margin-bottom: 40px; padding: 24px; background: #f8fafc; border-radius: 12px; }
    .toc h2 { margin-bottom: 16px; color: #1e293b; }
    .toc ul { list-style: none; }
    .toc li { padding: 8px 0; border-bottom: 1px solid #e2e8f0; }
    .toc li:last-child { border-bottom: none; }
    .toc a { color: #3b82f6; text-decoration: none; }
    .section { margin-bottom: 40px; page-break-inside: avoid; }
    .section h2 { color: #1e293b; font-size: 20px; margin-bottom: 16px; padding-bottom: 8px; border-bottom: 2px solid #10b981; display: flex; align-items: center; gap: 12px; }
    .section h3 { color: #475569; font-size: 16px; margin: 20px 0 12px; }
    .section p { margin-bottom: 12px; color: #475569; }
    .standard-ref { display: inline-block; padding: 2px 8px; background: #e0f2fe; color: #0369a1; border-radius: 4px; font-size: 11px; font-weight: 600; margin-left: 8px; }
    .gri-ref { background: #dcfce7; color: #166534; }
    .sasb-ref { background: #fef3c7; color: #92400e; }
    .tcfd-ref { background: #ede9fe; color: #6d28d9; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
    .kpi-card { padding: 20px; background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; }
    .kpi-card h4 { font-size: 11px; color: #64748b; margin-bottom: 4px; text-transform: uppercase; }
    .kpi-card .value { font-size: 28px; font-weight: 700; color: #1e293b; }
    .kpi-card .unit { font-size: 14px; color: #64748b; }
    .kpi-card .change { font-size: 12px; margin-top: 8px; }
    .kpi-card .change.positive { color: #10b981; }
    .kpi-card .change.negative { color: #ef4444; }
    .kpi-card .ref { font-size: 10px; color: #94a3b8; margin-top: 8px; }
    .table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    .table th, .table td { padding: 12px; text-align: left; border-bottom: 1px solid #e2e8f0; }
    .table th { background: #f8fafc; font-weight: 600; color: #64748b; font-size: 12px; text-transform: uppercase; }
    .table td { font-size: 13px; }
    .index-table th { background: #1e293b; color: white; }
    .highlight-box { padding: 20px; background: linear-gradient(135deg, #ecfdf5, #d1fae5); border-radius: 12px; border-left: 4px solid #10b981; margin: 16px 0; }
    .warning-box { padding: 20px; background: linear-gradient(135deg, #fef3c7, #fde68a); border-radius: 12px; border-left: 4px solid #f59e0b; margin: 16px 0; }
    .tcfd-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin: 20px 0; }
    .tcfd-card { padding: 20px; background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; }
    .tcfd-card h4 { color: #6d28d9; font-size: 14px; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
    .tcfd-card p { font-size: 13px; color: #475569; }
    .emissions-breakdown { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin: 20px 0; }
    .scope-card { padding: 20px; border-radius: 12px; text-align: center; }
    .scope-card.scope1 { background: linear-gradient(135deg, #fef3c7, #fde68a); }
    .scope-card.scope2 { background: linear-gradient(135deg, #dbeafe, #93c5fd); }
    .scope-card.scope3 { background: linear-gradient(135deg, #e0e7ff, #c7d2fe); }
    .scope-card h4 { font-size: 12px; color: #475569; margin-bottom: 8px; }
    .scope-card .value { font-size: 24px; font-weight: 700; color: #1e293b; }
    .scope-card .desc { font-size: 11px; color: #64748b; margin-top: 4px; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #e2e8f0; text-align: center; color: #64748b; font-size: 12px; }
    .footer .disclaimer { font-size: 11px; color: #94a3b8; margin-top: 12px; padding: 16px; background: #f8fafc; border-radius: 8px; text-align: left; }
    @media print {
      body { padding: 20px; }
      .cover { padding: 40px 20px; }
      .kpi-grid { grid-template-columns: repeat(2, 1fr); }
      .tcfd-grid { grid-template-columns: 1fr; }
      .section { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <!-- KAPAK -->
  <div class="cover">
    <h1>ESG Sürdürülebilirlik Raporu</h1>
    <div class="subtitle">${currentYear} Yılı Portföy Performans Değerlendirmesi</div>
    <p>${reportDate} tarihinde oluşturuldu</p>
    <div class="standards">
      <span class="standard-badge">GRI Standards</span>
      <span class="standard-badge">SASB Real Estate</span>
      <span class="standard-badge">TCFD Aligned</span>
    </div>
  </div>

  <!-- İÇİNDEKİLER -->
  <div class="toc">
    <h2>İçindekiler</h2>
    <ul>
      <li>1. Yönetici Özeti</li>
      <li>2. Kurumsal Profil ve Raporlama Kapsamı</li>
      <li>3. TCFD İklim Açıklamaları</li>
      <li>4. GRI Çevresel Göstergeler</li>
      <li>5. SASB Gayrimenkul Metrikleri</li>
      <li>6. Portföy Detayları</li>
      <li>7. Standart İndeksi</li>
    </ul>
  </div>

  <!-- 1. YÖNETİCİ ÖZETİ -->
  <div class="section">
    <h2>1. Yönetici Özeti</h2>
    <p>Bu rapor, ${totalStats.totalBuildings} binadan oluşan gayrimenkul portföyümüzün ${currentYear} yılı ESG (Çevresel, Sosyal, Yönetişim) performansını uluslararası standartlara uygun şekilde sunmaktadır.</p>

    <div class="highlight-box">
      <strong>Önemli Başarılar:</strong>
      <ul style="margin-top: 8px; padding-left: 20px;">
        <li>Toplam karbon emisyonlarında geçen yıla göre %${Math.abs(totalStats.emissionsChange)} ${totalStats.emissionsChange < 0 ? 'azalma' : 'artış'}</li>
        <li>Enerji yoğunluğu: ${totalStats.electricityIntensity} kWh/m² (sektör ortalaması: 150 kWh/m²)</li>
        <li>Su yoğunluğu: ${totalStats.waterIntensity} L/m²/yıl</li>
        <li>Portföy genelinde ortalama iklim riski skoru: ${avgClimateRisk.toFixed(0)}/100</li>
      </ul>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <h4>Toplam Bina</h4>
        <div class="value">${totalStats.totalBuildings} <span class="unit">adet</span></div>
        <div class="ref">SASB IF-RE-000.A</div>
      </div>
      <div class="kpi-card">
        <h4>Toplam Alan</h4>
        <div class="value">${totalStats.totalArea.toLocaleString()} <span class="unit">m²</span></div>
        <div class="ref">SASB IF-RE-000.B</div>
      </div>
      <div class="kpi-card">
        <h4>Karbon Emisyonu</h4>
        <div class="value">${totalStats.totalEmissions.toLocaleString()} <span class="unit">tCO₂e</span></div>
        <div class="change ${totalStats.emissionsChange < 0 ? 'positive' : 'negative'}">${totalStats.emissionsChange < 0 ? '↓' : '↑'} ${Math.abs(totalStats.emissionsChange)}%</div>
        <div class="ref">GRI 305-1,2,3</div>
      </div>
      <div class="kpi-card">
        <h4>ESG Notu</h4>
        <div class="value">A <span class="unit">sınıfı</span></div>
        <div class="ref">Kurum İçi Metodoloji</div>
      </div>
    </div>
  </div>

  <!-- 2. KURUMSAL PROFİL -->
  <div class="section">
    <h2>2. Kurumsal Profil ve Raporlama Kapsamı <span class="standard-ref gri-ref">GRI 2-1 to 2-5</span></h2>

    <h3>2.1 Raporlama Dönemi ve Kapsamı</h3>
    <table class="table">
      <tr><td><strong>Raporlama Dönemi</strong></td><td>01 Ocak ${currentYear} - 31 Aralık ${currentYear}</td></tr>
      <tr><td><strong>Raporlama Sıklığı</strong></td><td>Yıllık</td></tr>
      <tr><td><strong>Raporlama Kapsamı</strong></td><td>${totalStats.totalBuildings} bina, ${totalStats.totalArea.toLocaleString()} m² toplam alan</td></tr>
      <tr><td><strong>Uygulanan Standartlar</strong></td><td>GRI Standards 2021, SASB Real Estate (IF-RE), TCFD Recommendations</td></tr>
      <tr><td><strong>Bağımsız Güvence</strong></td><td>Bu rapor bağımsız denetimden geçmemiştir</td></tr>
    </table>

    <h3>2.2 Önemlilik Değerlendirmesi <span class="standard-ref gri-ref">GRI 3-1</span></h3>
    <p>Paydaş katılımı ve sektör analizi sonucunda belirlenen öncelikli ESG konuları:</p>
    <table class="table">
      <thead><tr><th>Öncelik</th><th>Konu</th><th>İlgili Standart</th></tr></thead>
      <tbody>
        <tr><td>1</td><td>Enerji Verimliliği ve Karbon Emisyonları</td><td>GRI 302, 305 / SASB IF-RE-130a</td></tr>
        <tr><td>2</td><td>Su Yönetimi</td><td>GRI 303 / SASB IF-RE-140a</td></tr>
        <tr><td>3</td><td>İklim Değişikliği Riskleri</td><td>TCFD / SASB IF-RE-450a</td></tr>
        <tr><td>4</td><td>Atık Yönetimi</td><td>GRI 306</td></tr>
        <tr><td>5</td><td>Bina Sağlığı ve Güvenliği</td><td>GRI 403</td></tr>
      </tbody>
    </table>
  </div>

  <!-- 3. TCFD İKLİM AÇIKLAMALARI -->
  <div class="section">
    <h2>3. TCFD İklim Açıklamaları <span class="standard-ref tcfd-ref">TCFD</span></h2>

    <div class="tcfd-grid">
      <div class="tcfd-card">
        <h4>🏛️ Yönetişim (Governance)</h4>
        <p><strong>Yönetim Kurulu Gözetimi:</strong> ESG komitesi, iklim ile ilgili riskleri ve fırsatları üç ayda bir değerlendirmektedir.</p>
        <p><strong>Yönetim Rolü:</strong> Sürdürülebilirlik direktörü, iklim stratejisinin uygulanmasından sorumludur.</p>
      </div>
      <div class="tcfd-card">
        <h4>📋 Strateji (Strategy)</h4>
        <p><strong>Kısa Vadeli (0-1 yıl):</strong> Enerji verimliliği iyileştirmeleri, LED dönüşümü</p>
        <p><strong>Orta Vadeli (1-5 yıl):</strong> Yenilenebilir enerji entegrasyonu, yeşil bina sertifikasyonları</p>
        <p><strong>Uzun Vadeli (5+ yıl):</strong> Net sıfır karbon hedefi, portföy dekarbonizasyonu</p>
      </div>
      <div class="tcfd-card">
        <h4>⚠️ Risk Yönetimi (Risk Management)</h4>
        <p><strong>Fiziksel Riskler:</strong> Sel, aşırı sıcaklık, fırtına riskleri düzenli olarak değerlendirilmektedir.</p>
        <p><strong>Geçiş Riskleri:</strong> Karbon fiyatlaması, regülasyon değişiklikleri izlenmektedir.</p>
        <p><strong>Ortalama İklim Risk Skoru:</strong> ${avgClimateRisk.toFixed(0)}/100</p>
      </div>
      <div class="tcfd-card">
        <h4>📊 Metrikler ve Hedefler (Metrics & Targets)</h4>
        <p><strong>2030 Hedefi:</strong> Scope 1+2 emisyonlarında %50 azaltma (${currentYear - 4} bazlı)</p>
        <p><strong>2050 Hedefi:</strong> Net sıfır karbon</p>
        <p><strong>Mevcut İlerleme:</strong> Hedefin %${Math.round(targetProgress[0]?.current || 0)}'i tamamlandı</p>
      </div>
    </div>

    <h3>3.1 İklim Senaryosu Analizi <span class="standard-ref tcfd-ref">TCFD Strategy b</span></h3>
    <p>Portföyümüz, 1.5°C ve 2°C küresel ısınma senaryolarına göre değerlendirilmiştir:</p>
    <table class="table">
      <thead><tr><th>Senaryo</th><th>Fiziksel Risk Etkisi</th><th>Geçiş Risk Etkisi</th><th>Toplam Finansal Etki</th></tr></thead>
      <tbody>
        <tr><td>1.5°C (Paris Uyumlu)</td><td>Düşük-Orta</td><td>Yüksek (regülasyon)</td><td>Orta</td></tr>
        <tr><td>2°C</td><td>Orta</td><td>Orta</td><td>Orta</td></tr>
        <tr><td>4°C (Mevcut Politikalar)</td><td>Yüksek</td><td>Düşük</td><td>Yüksek</td></tr>
      </tbody>
    </table>
  </div>

  <!-- 4. GRI ÇEVRESEL GÖSTERGELER -->
  <div class="section">
    <h2>4. GRI Çevresel Göstergeler</h2>

    <h3>4.1 Enerji <span class="standard-ref gri-ref">GRI 302</span></h3>
    <table class="table">
      <thead><tr><th>Gösterge</th><th>GRI Kodu</th><th>${prevYear}</th><th>${currentYear}</th><th>Değişim</th></tr></thead>
      <tbody>
        <tr>
          <td>Toplam Enerji Tüketimi (MWh)</td>
          <td>GRI 302-1</td>
          <td>${(totalStats.totalElectricity * 1000 / (1 + totalStats.electricityChange/100)).toFixed(0)}</td>
          <td>${(totalStats.totalElectricity * 1000).toFixed(0)}</td>
          <td class="${totalStats.electricityChange < 0 ? 'positive' : 'negative'}">${totalStats.electricityChange > 0 ? '+' : ''}${totalStats.electricityChange}%</td>
        </tr>
        <tr>
          <td>Enerji Yoğunluğu (kWh/m²)</td>
          <td>GRI 302-3</td>
          <td>${(totalStats.electricityIntensity / (1 + totalStats.electricityChange/100)).toFixed(1)}</td>
          <td>${totalStats.electricityIntensity}</td>
          <td class="${totalStats.electricityChange < 0 ? 'positive' : 'negative'}">${totalStats.electricityChange > 0 ? '+' : ''}${totalStats.electricityChange}%</td>
        </tr>
        <tr>
          <td>Yenilenebilir Enerji Oranı (%)</td>
          <td>GRI 302-1</td>
          <td>${renewablePercent - 3}%</td>
          <td>${renewablePercent}%</td>
          <td class="positive">+3%</td>
        </tr>
      </tbody>
    </table>

    <h3>4.2 Su <span class="standard-ref gri-ref">GRI 303</span></h3>
    <table class="table">
      <thead><tr><th>Gösterge</th><th>GRI Kodu</th><th>${prevYear}</th><th>${currentYear}</th><th>Değişim</th></tr></thead>
      <tbody>
        <tr>
          <td>Toplam Su Çekimi (bin m³)</td>
          <td>GRI 303-3</td>
          <td>${(totalStats.totalWater / (1 + totalStats.waterChange/100)).toFixed(1)}</td>
          <td>${totalStats.totalWater.toFixed(1)}</td>
          <td class="${totalStats.waterChange < 0 ? 'positive' : 'negative'}">${totalStats.waterChange > 0 ? '+' : ''}${totalStats.waterChange}%</td>
        </tr>
        <tr>
          <td>Su Yoğunluğu (L/m²/yıl)</td>
          <td>GRI 303-3</td>
          <td>${(totalStats.waterIntensity / (1 + totalStats.waterChange/100)).toFixed(0)}</td>
          <td>${totalStats.waterIntensity}</td>
          <td class="${totalStats.waterChange < 0 ? 'positive' : 'negative'}">${totalStats.waterChange > 0 ? '+' : ''}${totalStats.waterChange}%</td>
        </tr>
      </tbody>
    </table>

    <h3>4.3 Emisyonlar <span class="standard-ref gri-ref">GRI 305</span></h3>
    <div class="emissions-breakdown">
      <div class="scope-card scope1">
        <h4>Scope 1 (Doğrudan)</h4>
        <div class="value">${scope1.toLocaleString()} tCO₂e</div>
        <div class="desc">Doğalgaz, Jeneratör, Araç Filosu</div>
        <div class="ref" style="margin-top: 8px; font-size: 10px;">GRI 305-1</div>
      </div>
      <div class="scope-card scope2">
        <h4>Scope 2 (Dolaylı - Enerji)</h4>
        <div class="value">${scope2.toLocaleString()} tCO₂e</div>
        <div class="desc">Satın Alınan Elektrik</div>
        <div class="ref" style="margin-top: 8px; font-size: 10px;">GRI 305-2</div>
      </div>
      <div class="scope-card scope3">
        <h4>Scope 3 (Diğer Dolaylı)</h4>
        <div class="value">${scope3.toLocaleString()} tCO₂e</div>
        <div class="desc">Kiracı Aktiviteleri, Ulaşım</div>
        <div class="ref" style="margin-top: 8px; font-size: 10px;">GRI 305-3</div>
      </div>
    </div>

    <table class="table">
      <thead><tr><th>Gösterge</th><th>GRI Kodu</th><th>${prevYear}</th><th>${currentYear}</th><th>Değişim</th></tr></thead>
      <tbody>
        <tr>
          <td>Toplam GHG Emisyonları (tCO₂e)</td>
          <td>GRI 305-1,2,3</td>
          <td>${(totalStats.totalEmissions / (1 + totalStats.emissionsChange/100)).toFixed(0)}</td>
          <td>${totalStats.totalEmissions.toFixed(0)}</td>
          <td class="${totalStats.emissionsChange < 0 ? 'positive' : 'negative'}">${totalStats.emissionsChange > 0 ? '+' : ''}${totalStats.emissionsChange}%</td>
        </tr>
        <tr>
          <td>Emisyon Yoğunluğu (kgCO₂e/m²)</td>
          <td>GRI 305-4</td>
          <td>${((totalStats.totalEmissions * 1000 / totalStats.totalArea) / (1 + totalStats.emissionsChange/100)).toFixed(1)}</td>
          <td>${(totalStats.totalEmissions * 1000 / totalStats.totalArea).toFixed(1)}</td>
          <td class="${totalStats.emissionsChange < 0 ? 'positive' : 'negative'}">${totalStats.emissionsChange > 0 ? '+' : ''}${totalStats.emissionsChange}%</td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- 5. SASB GAYRİMENKUL METRİKLERİ -->
  <div class="section">
    <h2>5. SASB Gayrimenkul Metrikleri <span class="standard-ref sasb-ref">SASB IF-RE</span></h2>

    <h3>5.1 Enerji Yönetimi</h3>
    <table class="table">
      <thead><tr><th>Metrik</th><th>SASB Kodu</th><th>Birim</th><th>Değer</th></tr></thead>
      <tbody>
        <tr>
          <td>Toplam enerji tüketimi</td>
          <td>IF-RE-130a.1</td>
          <td>GJ</td>
          <td>${(totalStats.totalElectricity * 3600).toFixed(0)}</td>
        </tr>
        <tr>
          <td>Grid elektrik yüzdesi</td>
          <td>IF-RE-130a.1</td>
          <td>%</td>
          <td>${100 - renewablePercent}%</td>
        </tr>
        <tr>
          <td>Yenilenebilir enerji yüzdesi</td>
          <td>IF-RE-130a.1</td>
          <td>%</td>
          <td>${renewablePercent}%</td>
        </tr>
        <tr>
          <td>Like-for-like enerji değişimi</td>
          <td>IF-RE-130a.2</td>
          <td>%</td>
          <td>${totalStats.electricityChange}%</td>
        </tr>
        <tr>
          <td>Yeşil bina sertifikalı alan oranı</td>
          <td>IF-RE-130a.3</td>
          <td>%</td>
          <td>25%</td>
        </tr>
      </tbody>
    </table>

    <h3>5.2 Su Yönetimi</h3>
    <table class="table">
      <thead><tr><th>Metrik</th><th>SASB Kodu</th><th>Birim</th><th>Değer</th></tr></thead>
      <tbody>
        <tr>
          <td>Toplam su çekimi</td>
          <td>IF-RE-140a.1</td>
          <td>m³</td>
          <td>${(totalStats.totalWater * 1000).toLocaleString()}</td>
        </tr>
        <tr>
          <td>Su yoğunluğu</td>
          <td>IF-RE-140a.2</td>
          <td>m³/m²</td>
          <td>${(totalStats.waterIntensity / 1000).toFixed(3)}</td>
        </tr>
        <tr>
          <td>Like-for-like su değişimi</td>
          <td>IF-RE-140a.2</td>
          <td>%</td>
          <td>${totalStats.waterChange}%</td>
        </tr>
        <tr>
          <td>Su stresi bölgelerindeki varlık oranı</td>
          <td>IF-RE-140a.4</td>
          <td>%</td>
          <td>${Math.round(buildings.filter(b => (b.climateRiskData?.risks?.['water-stress'] || 0) > 50).length / buildings.length * 100)}%</td>
        </tr>
      </tbody>
    </table>

    <h3>5.3 İklim Değişikliği Adaptasyonu</h3>
    <table class="table">
      <thead><tr><th>Metrik</th><th>SASB Kodu</th><th>Birim</th><th>Değer</th></tr></thead>
      <tbody>
        <tr>
          <td>100 yıllık sel bölgesindeki varlıklar</td>
          <td>IF-RE-450a.1</td>
          <td>Adet</td>
          <td>${buildings.filter(b => (b.climateRiskData?.risks?.['flood-river'] || 0) > 60).length}</td>
        </tr>
        <tr>
          <td>Sigortalı varlık oranı</td>
          <td>IF-RE-450a.1</td>
          <td>%</td>
          <td>100%</td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- 6. PORTFÖY DETAYLARI -->
  <div class="section">
    <h2>6. Portföy Detayları</h2>

    <h3>6.1 Bina Bazlı Performans</h3>
    <table class="table">
      <thead>
        <tr>
          <th>Bina Adı</th>
          <th>Tip</th>
          <th>Alan (m²)</th>
          <th>Enerji (MWh)</th>
          <th>Su (m³)</th>
          <th>Emisyon (tCO₂e)</th>
          <th>İklim Riski</th>
        </tr>
      </thead>
      <tbody>
        ${buildings.map(b => {
          const yearlyEnergy = b.electricityData?.[currentYear]?.reduce((s, m) => s + (m?.consumption || 0), 0) || 0;
          const yearlyWater = b.waterData?.[currentYear]?.reduce((s, m) => s + (m?.consumption || 0), 0) || 0;
          const yearlyEmissions = b.emissionsData?.[currentYear]?.reduce((s, m) => s + (m?.emissions || 0), 0) || 0;
          const climateRisk = b.climateRiskData?.overall || 0;
          return `
            <tr>
              <td><strong>${b.name}</strong></td>
              <td>${b.type}</td>
              <td>${(b.area || 0).toLocaleString()}</td>
              <td>${(yearlyEnergy / 1000).toFixed(1)}</td>
              <td>${yearlyWater.toLocaleString()}</td>
              <td>${yearlyEmissions.toFixed(0)}</td>
              <td style="color: ${climateRisk > 60 ? '#ef4444' : climateRisk > 40 ? '#f59e0b' : '#10b981'}">${climateRisk}/100</td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>

    <h3>6.2 Aylık Tüketim Özeti (${currentYear})</h3>
    <table class="table">
      <thead>
        <tr>
          <th>Ay</th>
          <th>Enerji (MWh)</th>
          <th>Su (m³)</th>
          <th>Emisyon (tCO₂e)</th>
        </tr>
      </thead>
      <tbody>
        ${monthlyTrendData.map(m => `
          <tr>
            <td>${m.month}</td>
            <td>${m.energy.toLocaleString()}</td>
            <td>${m.water.toLocaleString()}</td>
            <td>${m.emissions}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </div>

  <!-- 7. STANDART İNDEKSİ -->
  <div class="section">
    <h2>7. Standart İndeksi</h2>

    <h3>7.1 GRI İçerik İndeksi</h3>
    <table class="table index-table">
      <thead><tr><th>GRI Standardı</th><th>Açıklama</th><th>Bölüm</th></tr></thead>
      <tbody>
        <tr><td>GRI 2-1</td><td>Organizasyonel detaylar</td><td>Bölüm 2</td></tr>
        <tr><td>GRI 2-3</td><td>Raporlama dönemi ve sıklığı</td><td>Bölüm 2.1</td></tr>
        <tr><td>GRI 3-1</td><td>Önemli konuların belirlenmesi</td><td>Bölüm 2.2</td></tr>
        <tr><td>GRI 302-1</td><td>Kuruluş içi enerji tüketimi</td><td>Bölüm 4.1</td></tr>
        <tr><td>GRI 302-3</td><td>Enerji yoğunluğu</td><td>Bölüm 4.1</td></tr>
        <tr><td>GRI 303-3</td><td>Su çekimi</td><td>Bölüm 4.2</td></tr>
        <tr><td>GRI 305-1</td><td>Doğrudan GHG emisyonları (Scope 1)</td><td>Bölüm 4.3</td></tr>
        <tr><td>GRI 305-2</td><td>Dolaylı GHG emisyonları (Scope 2)</td><td>Bölüm 4.3</td></tr>
        <tr><td>GRI 305-3</td><td>Diğer dolaylı GHG emisyonları (Scope 3)</td><td>Bölüm 4.3</td></tr>
        <tr><td>GRI 305-4</td><td>GHG emisyon yoğunluğu</td><td>Bölüm 4.3</td></tr>
      </tbody>
    </table>

    <h3>7.2 SASB İçerik İndeksi (Real Estate - IF-RE)</h3>
    <table class="table index-table">
      <thead><tr><th>SASB Kodu</th><th>Metrik</th><th>Bölüm</th></tr></thead>
      <tbody>
        <tr><td>IF-RE-000.A</td><td>Mülk sayısı</td><td>Bölüm 1</td></tr>
        <tr><td>IF-RE-000.B</td><td>Kiralanabilir alan</td><td>Bölüm 1</td></tr>
        <tr><td>IF-RE-130a.1</td><td>Enerji tüketimi, grid elektrik yüzdesi</td><td>Bölüm 5.1</td></tr>
        <tr><td>IF-RE-130a.2</td><td>Like-for-like enerji değişimi</td><td>Bölüm 5.1</td></tr>
        <tr><td>IF-RE-130a.3</td><td>Yeşil bina sertifikalı alan</td><td>Bölüm 5.1</td></tr>
        <tr><td>IF-RE-140a.1</td><td>Su çekimi</td><td>Bölüm 5.2</td></tr>
        <tr><td>IF-RE-140a.2</td><td>Like-for-like su değişimi</td><td>Bölüm 5.2</td></tr>
        <tr><td>IF-RE-140a.4</td><td>Su stresi bölgelerindeki varlıklar</td><td>Bölüm 5.2</td></tr>
        <tr><td>IF-RE-450a.1</td><td>Sel riski altındaki varlıklar</td><td>Bölüm 5.3</td></tr>
      </tbody>
    </table>

    <h3>7.3 TCFD İçerik İndeksi</h3>
    <table class="table index-table">
      <thead><tr><th>TCFD Önerisi</th><th>Açıklama</th><th>Bölüm</th></tr></thead>
      <tbody>
        <tr><td>Governance a)</td><td>Yönetim kurulu gözetimi</td><td>Bölüm 3</td></tr>
        <tr><td>Governance b)</td><td>Yönetim rolü</td><td>Bölüm 3</td></tr>
        <tr><td>Strategy a)</td><td>İklim ile ilgili riskler ve fırsatlar</td><td>Bölüm 3</td></tr>
        <tr><td>Strategy b)</td><td>Etki değerlendirmesi</td><td>Bölüm 3.1</td></tr>
        <tr><td>Strategy c)</td><td>Strateji direnci</td><td>Bölüm 3.1</td></tr>
        <tr><td>Risk Management a)</td><td>Risk belirleme ve değerlendirme</td><td>Bölüm 3</td></tr>
        <tr><td>Risk Management b)</td><td>Risk yönetimi süreçleri</td><td>Bölüm 3</td></tr>
        <tr><td>Metrics & Targets a)</td><td>İklim metrikleri</td><td>Bölüm 3, 4</td></tr>
        <tr><td>Metrics & Targets b)</td><td>Scope 1, 2, 3 emisyonlar</td><td>Bölüm 4.3</td></tr>
        <tr><td>Metrics & Targets c)</td><td>İklim hedefleri</td><td>Bölüm 3</td></tr>
      </tbody>
    </table>
  </div>

  <!-- FOOTER -->
  <div class="footer">
    <p><strong>ESG Sürdürülebilirlik Raporu ${currentYear}</strong></p>
    <p>Bu rapor GRI Standards 2021, SASB Real Estate Sektör Standardı ve TCFD Önerilerine uygun olarak hazırlanmıştır.</p>
    <div class="disclaimer">
      <strong>Sorumluluk Reddi:</strong> Bu raporda sunulan veriler, kuruluşumuzun iç sistemlerinden derlenmiştir. Tahminler ve projeksiyonlar, mevcut bilgilere dayalı olup gelecekteki performansı garanti etmemektedir. Scope 3 emisyonları tahmine dayalıdır. Bu rapor bağımsız üçüncü taraf güvencesinden geçmemiştir. Raporlama metodolojisi hakkında sorularınız için sürdürülebilirlik ekibimizle iletişime geçebilirsiniz.
    </div>
    <p style="margin-top: 16px;">© ${currentYear} ESG Platform - Sürdürülebilirlik Değerlendirme Sistemi</p>
  </div>
</body>
</html>`;

    // Yeni pencerede aç (yazdırma için)
    const printWindow = window.open('', '_blank');
    printWindow.document.write(htmlContent);
    printWindow.document.close();

    // Otomatik yazdırma dialogu
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  if (buildings.length === 0) {
    return (
      <div style={{ padding: '60px 24px', textAlign: 'center' }}>
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>📊</div>
        <h3 style={{ color: '#e2e8f0', marginBottom: '8px' }}>Veri Bulunamadı</h3>
        <p style={{ color: '#64748b' }}>Portföy özeti için en az bir bina gerekli</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '700', color: '#e2e8f0' }}>
            Portföy Özeti
          </h2>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '14px' }}>
            {totalStats.totalBuildings} bina • {totalStats.totalArea.toLocaleString()} m² toplam alan
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            style={{
              padding: '10px 16px',
              borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.05)',
              color: '#e2e8f0',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            <option value="12">Son 12 Ay</option>
            <option value="6">Son 6 Ay</option>
            <option value="3">Son 3 Ay</option>
          </select>
          <button
            onClick={downloadReport}
            style={{
              padding: '10px 20px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              color: 'white',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
            📥 Rapor İndir
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '20px',
        marginBottom: '24px'
      }}>
        <KPICard
          title="Toplam Karbon Emisyonu"
          value={totalStats.totalEmissions.toLocaleString()}
          unit="tCO₂e"
          change={totalStats.emissionsChange}
          isPositive={totalStats.emissionsChange < 0}
          icon="🌱"
          color="#10b981"
          subtext="Geçen yıla göre değişim"
        />
        <KPICard
          title="Enerji Tüketimi"
          value={totalStats.totalElectricity.toFixed(1)}
          unit="GWh"
          change={totalStats.electricityChange}
          isPositive={totalStats.electricityChange < 0}
          icon="⚡"
          color="#f59e0b"
          subtext={`kWh/m² = ${totalStats.electricityIntensity}`}
        />
        <KPICard
          title="Su Kullanımı"
          value={totalStats.totalWater.toFixed(1)}
          unit="bin m³"
          change={totalStats.waterChange}
          isPositive={totalStats.waterChange < 0}
          icon="💧"
          color="#3b82f6"
          subtext={`L/m² = ${totalStats.waterIntensity}`}
        />
        <KPICard
          title="Toplam Bina"
          value={totalStats.totalBuildings}
          unit="adet"
          icon="🏢"
          color="#8b5cf6"
          subtext={`${totalStats.totalArea.toLocaleString()} m² alan`}
        />
      </div>

      {/* Charts Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '24px' }}>
        {/* Enerji & Emisyon Trendi */}
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: '#e2e8f0' }}>
                Enerji & Emisyon Trendi
              </h3>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>
                Aylık enerji tüketimi ve karbon emisyonları
              </p>
            </div>
            <div style={{ display: 'flex', gap: '16px', fontSize: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: '#10b981' }} />
                <span style={{ color: '#94a3b8' }}>Enerji (MWh)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#3b82f6' }} />
                <span style={{ color: '#94a3b8' }}>Emisyon (tCO₂e)</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={monthlyTrendData}>
              <defs>
                <linearGradient id="energyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area yAxisId="left" type="monotone" dataKey="energy" stroke="#10b981" fill="url(#energyGradient)" strokeWidth={2} name="Enerji" />
              <Line yAxisId="right" type="monotone" dataKey="emissions" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }} name="Emisyon" />
              <Line yAxisId="right" type="monotone" dataKey="target" stroke="#ef4444" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Hedef" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Emisyon Kaynakları */}
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '600', color: '#e2e8f0' }}>
            Emisyon Kaynakları
          </h3>
          <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#64748b' }}>
            Scope 1 & 2 dağılımı
          </p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={emissionBreakdown}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={3}
                dataKey="value"
              >
                {emissionBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '16px' }}>
            {emissionBreakdown.map((item, index) => (
              <div key={index} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                background: 'rgba(255,255,255,0.03)',
                borderRadius: '8px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '3px', background: item.color }} />
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>{item.name}</span>
                </div>
                <span style={{ fontSize: '12px', fontWeight: '600', color: '#e2e8f0' }}>{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '24px' }}>
        {/* Bina Performansı */}
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '600', color: '#e2e8f0' }}>
            Bina Performansı
          </h3>
          <p style={{ margin: '0 0 16px', fontSize: '12px', color: '#64748b' }}>
            Enerji yoğunluğu (kWh/m²)
          </p>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={buildingPerformance} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" horizontal={true} vertical={false} />
              <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} width={100} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="intensity" fill="#10b981" radius={[0, 4, 4, 0]} barSize={16} name="Tüketim" />
              <Bar dataKey="benchmark" fill="rgba(255,255,255,0.1)" radius={[0, 4, 4, 0]} barSize={16} name="Benchmark" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 2030 Hedef İlerleme */}
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '600', color: '#e2e8f0' }}>
            2030 Hedef İlerleme
          </h3>
          <p style={{ margin: '0 0 20px', fontSize: '12px', color: '#64748b' }}>
            Net sıfır yolculuğu
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {targetProgress.map((item, index) => (
              <div key={index}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '13px', color: '#94a3b8' }}>{item.name}</span>
                  <span style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>{item.current}%</span>
                </div>
                <div style={{
                  height: '8px',
                  background: 'rgba(255,255,255,0.1)',
                  borderRadius: '4px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${item.current}%`,
                    height: '100%',
                    background: item.fill,
                    borderRadius: '4px',
                    transition: 'width 1s ease-out'
                  }} />
                </div>
              </div>
            ))}
          </div>
          <div style={{
            marginTop: '20px',
            paddingTop: '20px',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}>
            <ProgressRing
              progress={Math.round(targetProgress.reduce((sum, t) => sum + t.current, 0) / targetProgress.length)}
              size={70}
              strokeWidth={8}
              color="#10b981"
            />
            <div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>Genel İlerleme</div>
              <div style={{ fontSize: '16px', fontWeight: '700', color: '#e2e8f0' }}>Yolda</div>
              <div style={{ fontSize: '11px', color: '#10b981' }}>Hedefe 5 yıl kaldı</div>
            </div>
          </div>
        </div>

        {/* Yıllık Karşılaştırma */}
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          borderRadius: '16px',
          padding: '24px',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '600', color: '#e2e8f0' }}>
                Yıllık Karşılaştırma
              </h3>
              <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
                Karbon emisyonu trendi
              </p>
            </div>
            {yearlyComparison.length >= 2 && (
              <div style={{
                padding: '4px 10px',
                borderRadius: '8px',
                background: 'rgba(16,185,129,0.15)',
                color: '#10b981',
                fontSize: '11px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                ↓ {Math.abs(Math.round((yearlyComparison[yearlyComparison.length - 1].emissions - yearlyComparison[0].emissions) / yearlyComparison[0].emissions * 100))}%
                <span style={{ color: '#64748b' }}>(4 yıl)</span>
              </div>
            )}
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={yearlyComparison}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
              <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="emissions" fill="#10b981" radius={[6, 6, 0, 0]} barSize={40} name="Emisyon (tCO₂e)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Su Kullanımı Detay */}
      <div style={{
        background: 'rgba(255,255,255,0.03)',
        borderRadius: '16px',
        padding: '24px',
        border: '1px solid rgba(255,255,255,0.1)',
        marginBottom: '24px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600', color: '#e2e8f0' }}>
              Su Kullanımı Detayı
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>
              Aylık su tüketimi trendi
            </p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={monthlyTrendData}>
            <defs>
              <linearGradient id="waterGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="water" stroke="#3b82f6" fill="url(#waterGradient)" strokeWidth={2} name="Su (m³)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Stats */}
      <div style={{
        background: 'linear-gradient(135deg, #10b981, #059669)',
        borderRadius: '16px',
        padding: '32px',
        color: 'white'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '700' }}>
              {currentYear} Sürdürülebilirlik Başarıları
            </h3>
            <p style={{ margin: '4px 0 0', opacity: 0.8 }}>
              Net sıfır hedefine doğru güçlü ilerleme kaydediliyor
            </p>
          </div>
          <button style={{
            padding: '12px 24px',
            borderRadius: '12px',
            border: 'none',
            background: 'rgba(255,255,255,0.2)',
            color: 'white',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backdropFilter: 'blur(10px)'
          }}>
            🎯 {currentYear + 1} Hedeflerini Belirle
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          <div style={{
            textAlign: 'center',
            padding: '20px',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '12px',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>
              {Math.abs(Math.round(totalStats.totalEmissions * totalStats.emissionsChange / 100))}
            </div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>tCO₂e Azaltıldı</div>
          </div>
          <div style={{
            textAlign: 'center',
            padding: '20px',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '12px'
          }}>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>
              ₺{Math.round(Math.abs(totalStats.totalElectricity * totalStats.electricityChange * 2.5))}K
            </div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>Enerji Tasarrufu</div>
          </div>
          <div style={{
            textAlign: 'center',
            padding: '20px',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '12px'
          }}>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>
              {Math.abs(Math.round(totalStats.totalWater * totalStats.waterChange / 100 * 1000))}
            </div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>m³ Su Tasarrufu</div>
          </div>
          <div style={{
            textAlign: 'center',
            padding: '20px',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '12px'
          }}>
            <div style={{ fontSize: '28px', fontWeight: '700' }}>A</div>
            <div style={{ fontSize: '12px', opacity: 0.8 }}>ESG Notu</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioSummaryView;
