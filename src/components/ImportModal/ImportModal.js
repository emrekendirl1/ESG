import React, { useState, useRef } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { downloadPdfTemplate, downloadFilledExamplePdf, readFilledPdfForm, convertPdfDataToBuilding } from '../../utils/pdfFormUtils';
import { useToast } from '../../hooks/useToast';

/**
 * CSV/Excel/PDF Import Modal
 * Toplu bina verisi yükleme için modal
 * PDF form desteği ile doldurulabilir formlar
 */
const ImportModal = ({ isOpen, onClose, onImport }) => {
  const toast = useToast();
  const [step, setStep] = useState(1); // 1: Upload, 2: Preview, 3: Result
  const [, setFile] = useState(null);
  const [parsedData, setParsedData] = useState([]);
  const [errors, setErrors] = useState([]);
  const [validData, setValidData] = useState([]);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [pdfDownloading, setPdfDownloading] = useState(false);
  const [examplePdfDownloading, setExamplePdfDownloading] = useState(false);
  const fileInputRef = useRef(null);

  // Gerekli alanlar
  const requiredFields = ['name', 'type', 'area'];
  const optionalFields = ['address', 'floors', 'year', 'latitude', 'longitude'];

  // Bina tipi eşleştirmeleri
  const buildingTypeMap = {
    'ofis': 'Ofis Binası',
    'office': 'Ofis Binası',
    'plaza': 'Plaza',
    'avm': 'AVM',
    'mall': 'AVM',
    'fabrika': 'Fabrika',
    'factory': 'Fabrika',
    'depo': 'Depo',
    'warehouse': 'Depo',
    'konut': 'Konut',
    'residential': 'Konut',
    'hastane': 'Hastane',
    'hospital': 'Hastane',
    'otel': 'Otel',
    'hotel': 'Otel',
    'okul': 'Okul',
    'school': 'Okul',
    'üniversite': 'Üniversite',
    'university': 'Üniversite'
  };

  // CSV şablon verisi (virgül içermeyen adresler)
  const templateData = [
    ['name', 'type', 'address', 'area', 'floors', 'year', 'latitude', 'longitude'],
    ['Örnek Plaza', 'Ofis Binası', 'İstanbul Türkiye', '15000', '12', '2018', '41.0082', '28.9784'],
    ['Örnek AVM', 'AVM', 'Ankara Türkiye', '45000', '4', '2015', '39.9334', '32.8597'],
    ['Örnek Fabrika', 'Fabrika', 'İzmir Türkiye', '25000', '2', '2010', '38.4192', '27.1287']
  ];

  // CSV alanını güvenli hale getir (virgül, tırnak içeriyorsa tırnak içine al)
  const escapeCsvField = (field) => {
    const str = String(field);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  // Şablon indirme
  const downloadTemplate = () => {
    const csvContent = templateData.map(row =>
      row.map(escapeCsvField).join(',')
    ).join('\n');
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'bina_import_sablonu.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  // Dosya seçme
  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      parseFile(selectedFile);
    }
  };

  // PDF şablonu indirme
  const handleDownloadPdfTemplate = async () => {
    setPdfDownloading(true);
    try {
      await downloadPdfTemplate();
    } catch (error) {
      toast.error('PDF şablonu indirilemedi: ' + error.message);
    } finally {
      setPdfDownloading(false);
    }
  };

  // Örnek doldurulmuş PDF indirme
  const handleDownloadExamplePdf = async () => {
    setExamplePdfDownloading(true);
    try {
      await downloadFilledExamplePdf();
    } catch (error) {
      toast.error('Örnek PDF indirilemedi: ' + error.message);
    } finally {
      setExamplePdfDownloading(false);
    }
  };

  // PDF dosyasını parse et
  const parsePdfFile = async (file) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const formData = await readFilledPdfForm(arrayBuffer);

      if (Object.keys(formData).length === 0) {
        setErrors([{ row: 0, message: 'PDF dosyasında doldurulmuş form alanı bulunamadı. Lütfen doldurulabilir PDF şablonunu kullanın.' }]);
        setStep(2);
        return;
      }

      const building = convertPdfDataToBuilding(formData);

      // Doğrulama
      const validationErrors = [];
      if (!building.name || building.name === 'İsimsiz Bina') {
        validationErrors.push('Bina adı gerekli');
      }
      if (!building.area || building.area <= 0) {
        validationErrors.push('Geçerli bir alan (m²) gerekli');
      }

      if (validationErrors.length > 0) {
        setErrors([{ row: 1, errors: validationErrors, data: formData }]);
        setParsedData([formData]);
        setValidData([]);
      } else {
        setParsedData([formData]);
        setValidData([building]);
        setErrors([]);
      }

      setStep(2);
    } catch (error) {
      setErrors([{ row: 0, message: `PDF dosyası okunamadı: ${error.message}` }]);
      setStep(2);
    }
  };

  // Dosya parse etme
  const parseFile = (file) => {
    const fileName = file.name.toLowerCase();
    const isExcel = fileName.endsWith('.xlsx') || fileName.endsWith('.xls');
    const isPdf = fileName.endsWith('.pdf');

    if (isPdf) {
      parsePdfFile(file);
      return;
    }

    if (isExcel) {
      // Excel dosyası parse et
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target.result;
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

          // Sütun isimlerini normalize et (küçük harf, trim, BOM temizle)
          const normalizedData = jsonData.map(row => {
            const normalizedRow = {};
            Object.keys(row).forEach(key => {
              // BOM ve özel karakterleri temizle
              let normalizedKey = key.toLowerCase().trim();
              normalizedKey = normalizedKey.replace(/^\uFEFF/, ''); // UTF-8 BOM
              normalizedKey = normalizedKey.replace(/^[\xEF\xBB\xBF]+/, ''); // UTF-8 BOM bytes
              normalizedKey = normalizedKey.replace(/^ï»¿/, ''); // BOM as text
              normalizedRow[normalizedKey] = row[key];
            });
            return normalizedRow;
          });

          validateData(normalizedData);
          setStep(2);
        } catch (error) {
          setErrors([{ row: 0, message: `Excel dosyası okunamadı: ${error.message}` }]);
          setStep(2);
        }
      };
      reader.onerror = () => {
        setErrors([{ row: 0, message: 'Dosya okuma hatası' }]);
        setStep(2);
      };
      reader.readAsArrayBuffer(file);
    } else {
      // CSV dosyası parse et
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        encoding: 'UTF-8',
        complete: (results) => {
          // Sütun isimlerini normalize et (küçük harf, trim, BOM temizle)
          const normalizedData = results.data.map(row => {
            const normalizedRow = {};
            Object.keys(row).forEach(key => {
              // BOM ve özel karakterleri temizle
              let normalizedKey = key.toLowerCase().trim();
              normalizedKey = normalizedKey.replace(/^\uFEFF/, ''); // UTF-8 BOM
              normalizedKey = normalizedKey.replace(/^[\xEF\xBB\xBF]+/, ''); // UTF-8 BOM bytes
              normalizedKey = normalizedKey.replace(/^ï»¿/, ''); // BOM as text
              normalizedRow[normalizedKey] = row[key];
            });
            return normalizedRow;
          });
          validateData(normalizedData);
          setStep(2);
        },
        error: (error) => {
          setErrors([{ row: 0, message: `CSV dosyası okunamadı: ${error.message}` }]);
          setStep(2);
        }
      });
    }
  };

  // Sütun ismi eşleştirmeleri (Türkçe ve İngilizce alternatifler)
  const columnMappings = {
    name: ['name', 'bina adı', 'bina adi', 'ad', 'isim', 'building name', 'building'],
    type: ['type', 'tip', 'bina tipi', 'tür', 'tur', 'building type', 'kategori'],
    address: ['address', 'adres', 'lokasyon', 'konum', 'location'],
    area: ['area', 'alan', 'm2', 'm²', 'metrekare', 'brüt alan', 'brut alan', 'square meters'],
    floors: ['floors', 'kat', 'kat sayısı', 'kat sayisi', 'floor count', 'stories'],
    year: ['year', 'yıl', 'yil', 'yapım yılı', 'yapim yili', 'inşaat yılı', 'insaat yili', 'construction year'],
    latitude: ['latitude', 'enlem', 'lat'],
    longitude: ['longitude', 'boylam', 'lng', 'lon']
  };

  // Satırdaki değeri bul (farklı sütun isimlerini dene)
  const getValue = (row, fieldName) => {
    const possibleNames = columnMappings[fieldName] || [fieldName];
    for (const name of possibleNames) {
      if (row[name] !== undefined && row[name] !== null && row[name] !== '') {
        return String(row[name]).trim();
      }
    }
    return null;
  };

  // Türkçe sayı formatını parse et (15.000 veya 15.000,50 -> 15000 veya 15000.50)
  const parseNumber = (value) => {
    if (value === null || value === undefined || value === '') return NaN;

    // Sayı ise direkt döndür
    if (typeof value === 'number') return value;

    let str = String(value).trim();

    // Boşlukları temizle
    str = str.replace(/\s/g, '');

    // Türkçe format: 15.000,50 -> 15000.50
    // Önce virgül ve nokta sayısına bak
    const commaCount = (str.match(/,/g) || []).length;
    const dotCount = (str.match(/\./g) || []).length;

    if (commaCount === 1 && dotCount >= 1) {
      // 15.000,50 formatı - Türkçe
      str = str.replace(/\./g, '').replace(',', '.');
    } else if (commaCount >= 1 && dotCount === 0) {
      // 15000,50 formatı - virgül ondalık
      str = str.replace(',', '.');
    } else if (commaCount === 0 && dotCount >= 1) {
      // Birden fazla nokta varsa binlik ayırıcı
      if (dotCount > 1) {
        str = str.replace(/\./g, '');
      }
      // Tek nokta varsa ondalık olabilir, aynen bırak
    }

    return parseFloat(str);
  };

  // Yıl değerini parse et
  const parseYear = (value) => {
    if (value === null || value === undefined || value === '') return NaN;

    // Sayı ise direkt döndür
    if (typeof value === 'number') return Math.round(value);

    let str = String(value).trim();

    // Sadece sayıları al
    str = str.replace(/[^\d]/g, '');

    return parseInt(str);
  };

  // Veri doğrulama
  const validateData = (data) => {
    const validRows = [];
    const errorRows = [];

    data.forEach((row, index) => {
      const rowErrors = [];
      const rowNumber = index + 2; // Header + 0-based index

      // Değerleri al
      const name = getValue(row, 'name');
      const type = getValue(row, 'type');
      const area = getValue(row, 'area');
      const address = getValue(row, 'address');
      const floors = getValue(row, 'floors');
      const year = getValue(row, 'year');
      const latitude = getValue(row, 'latitude');
      const longitude = getValue(row, 'longitude');

      // Gerekli alan kontrolü
      if (!name) {
        rowErrors.push('Bina adı gerekli (name veya "Bina Adı" sütunu)');
      }
      if (!type) {
        rowErrors.push('Bina tipi gerekli (type veya "Tip" sütunu)');
      }

      // Türkçe sayı formatını destekle (15.000 veya 15.000,50)
      const parsedArea = parseNumber(area);
      if (!area || isNaN(parsedArea)) {
        rowErrors.push('Alan (m²) geçerli bir sayı olmalı (area veya "Alan" sütunu)');
      }

      // Opsiyonel alan doğrulama
      const parsedFloors = parseNumber(floors);
      if (floors && isNaN(parsedFloors)) {
        rowErrors.push('Kat sayısı geçerli bir sayı olmalı');
      }

      const parsedYear = parseYear(year);
      if (year && (isNaN(parsedYear) || parsedYear < 1900 || parsedYear > 2030)) {
        rowErrors.push('Yapım yılı geçerli olmalı (1900-2030)');
      }

      const parsedLat = parseNumber(latitude);
      if (latitude && (isNaN(parsedLat) || parsedLat < -90 || parsedLat > 90)) {
        rowErrors.push('Enlem -90 ile 90 arasında olmalı');
      }

      const parsedLng = parseNumber(longitude);
      if (longitude && (isNaN(parsedLng) || parsedLng < -180 || parsedLng > 180)) {
        rowErrors.push('Boylam -180 ile 180 arasında olmalı');
      }

      if (rowErrors.length > 0) {
        errorRows.push({ row: rowNumber, errors: rowErrors, data: row });
      } else {
        // Veriyi normalize et
        const normalizedRow = {
          name: name,
          type: normalizeType(type),
          address: address || '',
          area: parsedArea,
          floors: floors ? Math.round(parsedFloors) : 1,
          year: year ? parsedYear : new Date().getFullYear(),
          latitude: latitude ? parsedLat : 41.0082,
          longitude: longitude ? parsedLng : 28.9784
        };
        validRows.push(normalizedRow);
      }
    });

    setParsedData(data);
    setValidData(validRows);
    setErrors(errorRows);
  };

  // Bina tipini normalize et
  const normalizeType = (type) => {
    const normalized = type.toLowerCase().trim();
    return buildingTypeMap[normalized] || type.trim();
  };

  // Import işlemi
  const handleImport = async () => {
    setImporting(true);

    try {
      let successCount = 0;
      let failCount = 0;

      for (const building of validData) {
        try {
          await onImport(building);
          successCount++;
        } catch (err) {
          failCount++;
        }
      }

      setImportResult({
        success: successCount,
        failed: failCount,
        total: validData.length
      });
      setStep(3);
    } catch (error) {
      setErrors([{ row: 0, message: `Import hatası: ${error.message}` }]);
    } finally {
      setImporting(false);
    }
  };

  // Modal kapatma ve sıfırlama
  const handleClose = () => {
    setStep(1);
    setFile(null);
    setParsedData([]);
    setErrors([]);
    setValidData([]);
    setImportResult(null);
    setPdfDownloading(false);
    setExamplePdfDownloading(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(4px)'
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #1e293b, #0f172a)',
        borderRadius: '20px',
        border: '1px solid rgba(255,255,255,0.1)',
        width: '90%',
        maxWidth: '800px',
        maxHeight: '90vh',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Header */}
        <div style={{
          padding: '24px 32px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', color: '#e2e8f0' }}>
              Veri İçe Aktarma
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#94a3b8' }}>
              PDF, Excel veya CSV dosyası ile bina verisi yükleyin
            </p>
          </div>
          <button
            onClick={handleClose}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              border: 'none',
              background: 'rgba(255,255,255,0.1)',
              color: '#94a3b8',
              cursor: 'pointer',
              fontSize: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            ×
          </button>
        </div>

        {/* Steps Indicator */}
        <div style={{
          padding: '16px 32px',
          background: 'rgba(0,0,0,0.2)',
          display: 'flex',
          gap: '16px'
        }}>
          {['Dosya Yükle', 'Önizleme', 'Sonuç'].map((label, idx) => (
            <div key={idx} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                background: step > idx + 1 ? '#10b981' : step === idx + 1 ? 'linear-gradient(135deg, #10b981, #059669)' : 'rgba(255,255,255,0.1)',
                color: step >= idx + 1 ? 'white' : '#64748b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: '600'
              }}>
                {step > idx + 1 ? '✓' : idx + 1}
              </div>
              <span style={{
                fontSize: '13px',
                color: step === idx + 1 ? '#e2e8f0' : '#64748b',
                fontWeight: step === idx + 1 ? '600' : '400'
              }}>
                {label}
              </span>
              {idx < 2 && (
                <div style={{
                  width: '40px',
                  height: '2px',
                  background: step > idx + 1 ? '#10b981' : 'rgba(255,255,255,0.1)',
                  marginLeft: '8px'
                }} />
              )}
            </div>
          ))}
        </div>

        {/* Content */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          padding: '32px'
        }}>
          {/* Step 1: Upload */}
          {step === 1 && (
            <div>
              {/* Şablon İndirme Seçenekleri */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '16px',
                marginBottom: '24px'
              }}>
                {/* CSV Şablon */}
                <div style={{
                  padding: '20px',
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '12px'
                }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#10b981', marginBottom: '8px' }}>
                    📊 CSV/Excel
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '12px' }}>
                    Toplu veri girişi için
                  </div>
                  <button
                    onClick={downloadTemplate}
                    style={{
                      padding: '10px 16px',
                      borderRadius: '8px',
                      border: 'none',
                      background: '#10b981',
                      color: 'white',
                      fontWeight: '600',
                      cursor: 'pointer',
                      fontSize: '12px',
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    ⬇️ CSV İndir
                  </button>
                </div>

                {/* PDF Şablon */}
                <div style={{
                  padding: '20px',
                  background: 'rgba(139, 92, 246, 0.1)',
                  border: '1px solid rgba(139, 92, 246, 0.3)',
                  borderRadius: '12px'
                }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#8b5cf6', marginBottom: '8px' }}>
                    📝 Boş PDF Form
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '12px' }}>
                    GRI/SASB uyumlu 252 alan
                  </div>
                  <button
                    onClick={handleDownloadPdfTemplate}
                    disabled={pdfDownloading}
                    style={{
                      padding: '10px 16px',
                      borderRadius: '8px',
                      border: 'none',
                      background: pdfDownloading ? '#64748b' : '#8b5cf6',
                      color: 'white',
                      fontWeight: '600',
                      cursor: pdfDownloading ? 'wait' : 'pointer',
                      fontSize: '12px',
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    {pdfDownloading ? '⏳ ...' : '⬇️ Boş PDF'}
                  </button>
                </div>

                {/* Örnek Dolu PDF */}
                <div style={{
                  padding: '20px',
                  background: 'rgba(245, 158, 11, 0.1)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  borderRadius: '12px'
                }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#f59e0b', marginBottom: '8px' }}>
                    📋 Örnek Dolu PDF
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '12px' }}>
                    Nasıl dolduracağınızı görün
                  </div>
                  <button
                    onClick={handleDownloadExamplePdf}
                    disabled={examplePdfDownloading}
                    style={{
                      padding: '10px 16px',
                      borderRadius: '8px',
                      border: 'none',
                      background: examplePdfDownloading ? '#64748b' : '#f59e0b',
                      color: 'white',
                      fontWeight: '600',
                      cursor: examplePdfDownloading ? 'wait' : 'pointer',
                      fontSize: '12px',
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    {examplePdfDownloading ? '⏳ ...' : '⬇️ Örnek PDF'}
                  </button>
                </div>
              </div>

              {/* Dosya Yükleme Alanı */}
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  padding: '48px',
                  border: '2px dashed rgba(255,255,255,0.2)',
                  borderRadius: '16px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  background: 'rgba(255,255,255,0.02)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#10b981';
                  e.currentTarget.style.background = 'rgba(16, 185, 129, 0.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
                  e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.txt,.xlsx,.xls,.pdf"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📄</div>
                <div style={{ fontSize: '16px', fontWeight: '600', color: '#e2e8f0', marginBottom: '8px' }}>
                  Dosyayı sürükleyin veya tıklayın
                </div>
                <div style={{ fontSize: '13px', color: '#64748b' }}>
                  Desteklenen formatlar: PDF (doldurulabilir), Excel (.xlsx, .xls), CSV, TXT
                </div>
              </div>

              {/* Gerekli Alanlar Bilgisi */}
              <div style={{ marginTop: '24px' }}>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#e2e8f0', marginBottom: '12px' }}>
                  Gerekli Sütunlar:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {requiredFields.map(field => (
                    <span key={field} style={{
                      padding: '6px 12px',
                      background: 'rgba(239, 68, 68, 0.15)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      borderRadius: '6px',
                      fontSize: '12px',
                      color: '#fca5a5'
                    }}>
                      {field} *
                    </span>
                  ))}
                  {optionalFields.map(field => (
                    <span key={field} style={{
                      padding: '6px 12px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '6px',
                      fontSize: '12px',
                      color: '#94a3b8'
                    }}>
                      {field}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Preview */}
          {step === 2 && (
            <div>
              {/* Özet */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '16px',
                marginBottom: '24px'
              }}>
                <div style={{
                  padding: '20px',
                  background: 'rgba(255,255,255,0.05)',
                  borderRadius: '12px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '28px', fontWeight: '700', color: '#e2e8f0' }}>
                    {parsedData.length}
                  </div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Toplam Satır</div>
                </div>
                <div style={{
                  padding: '20px',
                  background: 'rgba(16, 185, 129, 0.1)',
                  borderRadius: '12px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '28px', fontWeight: '700', color: '#10b981' }}>
                    {validData.length}
                  </div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Geçerli</div>
                </div>
                <div style={{
                  padding: '20px',
                  background: errors.length > 0 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255,255,255,0.05)',
                  borderRadius: '12px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '28px', fontWeight: '700', color: errors.length > 0 ? '#ef4444' : '#64748b' }}>
                    {errors.length}
                  </div>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>Hatalı</div>
                </div>
              </div>

              {/* Hatalar */}
              {errors.length > 0 && (
                <div style={{
                  padding: '16px',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  borderRadius: '12px',
                  marginBottom: '24px'
                }}>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#fca5a5', marginBottom: '12px' }}>
                    ⚠️ Hatalı Satırlar ({errors.length})
                  </div>
                  <div style={{ maxHeight: '150px', overflow: 'auto' }}>
                    {errors.slice(0, 10).map((err, idx) => (
                      <div key={idx} style={{
                        padding: '8px 12px',
                        background: 'rgba(0,0,0,0.2)',
                        borderRadius: '6px',
                        marginBottom: '6px',
                        fontSize: '12px'
                      }}>
                        <span style={{ color: '#fca5a5', fontWeight: '600' }}>Satır {err.row}:</span>{' '}
                        <span style={{ color: '#94a3b8' }}>{err.message || (err.errors && err.errors.join(', ')) || 'Bilinmeyen hata'}</span>
                      </div>
                    ))}
                    {errors.length > 10 && (
                      <div style={{ fontSize: '12px', color: '#64748b', textAlign: 'center', padding: '8px' }}>
                        ... ve {errors.length - 10} hata daha
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Geçerli Veri Önizleme */}
              {validData.length > 0 && (
                <div style={{
                  background: 'rgba(255,255,255,0.02)',
                  borderRadius: '12px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    padding: '12px 16px',
                    background: 'rgba(0,0,0,0.2)',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#e2e8f0'
                  }}>
                    Geçerli Veriler Önizleme (ilk 5)
                  </div>
                  <div style={{ overflow: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                      <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.05)' }}>
                          <th style={{ padding: '10px 12px', textAlign: 'left', color: '#94a3b8' }}>Bina Adı</th>
                          <th style={{ padding: '10px 12px', textAlign: 'left', color: '#94a3b8' }}>Tip</th>
                          <th style={{ padding: '10px 12px', textAlign: 'left', color: '#94a3b8' }}>Adres</th>
                          <th style={{ padding: '10px 12px', textAlign: 'right', color: '#94a3b8' }}>Alan (m²)</th>
                          <th style={{ padding: '10px 12px', textAlign: 'right', color: '#94a3b8' }}>Kat</th>
                        </tr>
                      </thead>
                      <tbody>
                        {validData.slice(0, 5).map((row, idx) => (
                          <tr key={idx} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                            <td style={{ padding: '10px 12px', color: '#e2e8f0' }}>{row.name}</td>
                            <td style={{ padding: '10px 12px', color: '#94a3b8' }}>{row.type}</td>
                            <td style={{ padding: '10px 12px', color: '#94a3b8' }}>{row.address || '-'}</td>
                            <td style={{ padding: '10px 12px', color: '#94a3b8', textAlign: 'right' }}>{row.area.toLocaleString()}</td>
                            <td style={{ padding: '10px 12px', color: '#94a3b8', textAlign: 'right' }}>{row.floors}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Result */}
          {step === 3 && importResult && (
            <div style={{ textAlign: 'center', padding: '32px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                background: importResult.success > 0 ? 'linear-gradient(135deg, #10b981, #059669)' : 'rgba(239, 68, 68, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px',
                fontSize: '36px'
              }}>
                {importResult.success > 0 ? '✓' : '✗'}
              </div>

              <h3 style={{ fontSize: '24px', margin: '0 0 8px', color: '#e2e8f0' }}>
                İçe Aktarma {importResult.success > 0 ? 'Tamamlandı' : 'Başarısız'}
              </h3>

              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '32px',
                marginTop: '24px'
              }}>
                <div>
                  <div style={{ fontSize: '32px', fontWeight: '700', color: '#10b981' }}>
                    {importResult.success}
                  </div>
                  <div style={{ fontSize: '13px', color: '#94a3b8' }}>Başarılı</div>
                </div>
                {importResult.failed > 0 && (
                  <div>
                    <div style={{ fontSize: '32px', fontWeight: '700', color: '#ef4444' }}>
                      {importResult.failed}
                    </div>
                    <div style={{ fontSize: '13px', color: '#94a3b8' }}>Başarısız</div>
                  </div>
                )}
              </div>

              <p style={{ color: '#94a3b8', marginTop: '24px', fontSize: '14px' }}>
                {importResult.success} bina başarıyla sisteme eklendi.
                {importResult.failed > 0 && ` ${importResult.failed} bina eklenemedi.`}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 32px',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(0,0,0,0.2)'
        }}>
          <button
            onClick={step === 1 ? handleClose : () => setStep(step - 1)}
            style={{
              padding: '12px 24px',
              borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'transparent',
              color: '#94a3b8',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            {step === 1 ? 'İptal' : step === 3 ? 'Kapat' : 'Geri'}
          </button>

          {step === 2 && validData.length > 0 && (
            <button
              onClick={handleImport}
              disabled={importing}
              style={{
                padding: '12px 32px',
                borderRadius: '10px',
                border: 'none',
                background: importing ? '#64748b' : 'linear-gradient(135deg, #10b981, #059669)',
                color: 'white',
                fontWeight: '600',
                cursor: importing ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              {importing ? (
                <>
                  <span style={{
                    width: '16px',
                    height: '16px',
                    border: '2px solid white',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }} />
                  İçe Aktarılıyor...
                </>
              ) : (
                <>
                  📥 {validData.length} Bina İçe Aktar
                </>
              )}
            </button>
          )}

          {step === 3 && (
            <button
              onClick={handleClose}
              style={{
                padding: '12px 32px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: 'white',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              Tamam
            </button>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default ImportModal;
