import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { esgParameters } from '../constants/esgData';

/**
 * ESG Bina Veri Giris Formu - Tum 252 Parametre
 * Doldurulabilir PDF Olusturma ve Okuma
 */

// Temel bina bilgileri
const BASIC_FIELDS = [
  { name: 'buildingId', label: 'Bina ID', required: true },
  { name: 'buildingName', label: 'Bina Adi', required: true },
  { name: 'buildingType', label: 'Bina Tipi', required: true },
  { name: 'address', label: 'Adres', required: true },
  { name: 'city', label: 'Sehir' },
  { name: 'area', label: 'Alan (m2)', required: true },
  { name: 'floors', label: 'Kat Sayisi' },
  { name: 'year', label: 'Yapim Yili' },
  { name: 'latitude', label: 'Enlem' },
  { name: 'longitude', label: 'Boylam' },
  { name: 'ownerName', label: 'Bina Sahibi/Yonetici' },
  { name: 'contactEmail', label: 'Iletisim E-posta' },
  { name: 'contactPhone', label: 'Iletisim Telefon' }
];

// Turkce karakterleri ASCII'ye cevir
const turkishToAscii = (str) => {
  if (!str) return str;
  return str
    .replace(/ğ/g, 'g').replace(/Ğ/g, 'G')
    .replace(/ü/g, 'u').replace(/Ü/g, 'U')
    .replace(/ş/g, 's').replace(/Ş/g, 'S')
    .replace(/ı/g, 'i').replace(/İ/g, 'I')
    .replace(/ö/g, 'o').replace(/Ö/g, 'O')
    .replace(/ç/g, 'c').replace(/Ç/g, 'C')
    .replace(/²/g, '2').replace(/³/g, '3')
    .replace(/₂/g, '2').replace(/₃/g, '3')
    .replace(/€/g, 'EUR').replace(/°/g, ' derece');
};

/**
 * Tum ESG parametrelerini iceren doldurulabilir PDF sablonu olusturur
 * Profesyonel tasarim ile modern gorunum
 * @returns {Promise<Uint8Array>} PDF dosyasi byte array olarak
 */
export async function createFillablePdfTemplate() {
  const pdfDoc = await PDFDocument.create();
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Sayfa boyutu A4
  const pageWidth = 595;
  const pageHeight = 842;

  // Profesyonel renk paleti
  const colors = {
    primary: rgb(0.059, 0.09, 0.165),      // Koyu lacivert
    secondary: rgb(0.118, 0.165, 0.235),   // Acik lacivert
    accent: rgb(0.063, 0.725, 0.506),      // Yesil
    white: rgb(1, 1, 1),
    lightBg: rgb(0.98, 0.98, 0.99),
    fieldBg: rgb(0.96, 0.97, 0.98),
    border: rgb(0.85, 0.87, 0.9),
    text: rgb(0.2, 0.25, 0.3),
    textLight: rgb(0.45, 0.5, 0.55),
    textMuted: rgb(0.6, 0.65, 0.7),
    required: rgb(0.9, 0.3, 0.3),
    // ESG Section renkleri
    environmental: rgb(0.063, 0.725, 0.506),  // Yesil
    social: rgb(0.545, 0.361, 0.965),         // Mor
    governance: rgb(0.961, 0.620, 0.043),     // Turuncu
    data: rgb(0.235, 0.506, 0.961)            // Mavi
  };

  // Section renkleri mapping
  const sectionColors = {
    'CEVRESEL': colors.environmental,
    'SOSYAL': colors.social,
    'YONETISIM': colors.governance
  };

  // Form olustur
  const form = pdfDoc.getForm();

  // Sayfa referansi
  let currentPage = null;
  let y = 0;
  let currentSectionColor = colors.primary;

  // Parametreleri say
  let totalParams = 0;
  for (const section of Object.values(esgParameters)) {
    for (const params of Object.values(section.categories || {})) {
      totalParams += params.length;
    }
  }

  // Yeni sayfa olustur - profesyonel header ile
  const addNewPage = (showHeader = true) => {
    currentPage = pdfDoc.addPage([pageWidth, pageHeight]);

    // Sol kenar accent cizgisi
    currentPage.drawRectangle({
      x: 0, y: 0, width: 6, height: pageHeight,
      color: currentSectionColor
    });

    if (showHeader) {
      // Ust banner
      currentPage.drawRectangle({
        x: 0, y: pageHeight - 45, width: pageWidth, height: 45,
        color: colors.primary
      });

      // Header text
      currentPage.drawText('ESG Bina Degerlendirme Formu', {
        x: 25, y: pageHeight - 30,
        size: 12, font: helveticaBold, color: colors.white
      });

      // Sag ust kose - tarih
      const today = new Date().toLocaleDateString('tr-TR');
      currentPage.drawText(today, {
        x: pageWidth - 80, y: pageHeight - 30,
        size: 9, font: helveticaFont, color: rgb(0.7, 0.75, 0.8)
      });

      y = pageHeight - 70;
    } else {
      y = pageHeight - 50;
    }

    return currentPage;
  };

  // Alan kontrolu - gerekirse yeni sayfa
  const ensureSpace = (neededSpace) => {
    if (y < neededSpace + 60) {
      addNewPage();
    }
  };

  // Profesyonel bolum basligi
  const drawSectionHeader = (text, color, icon = '', paramCount = 0) => {
    ensureSpace(55);
    currentSectionColor = color;

    // Sol kenar guncelle
    currentPage.drawRectangle({
      x: 0, y: 0, width: 6, height: pageHeight,
      color: color
    });

    // Ana baslik kutusu
    currentPage.drawRectangle({
      x: 20, y: y - 8, width: pageWidth - 40, height: 40,
      color: color
    });

    // Baslik metni
    currentPage.drawText(turkishToAscii(icon + ' ' + text), {
      x: 35, y: y + 8,
      size: 14, font: helveticaBold, color: colors.white
    });

    // Parametre sayisi badge
    if (paramCount > 0) {
      const badgeText = `${paramCount} Parametre`;
      currentPage.drawRectangle({
        x: pageWidth - 120, y: y + 2, width: 80, height: 20,
        color: rgb(1, 1, 1, 0.2)
      });
      currentPage.drawText(badgeText, {
        x: pageWidth - 110, y: y + 8,
        size: 9, font: helveticaBold, color: colors.white
      });
    }

    y -= 55;
  };

  // Profesyonel kategori basligi
  const drawCategoryHeader = (text, index = 0) => {
    ensureSpace(38);

    // Kategori arka plan
    currentPage.drawRectangle({
      x: 20, y: y - 3, width: pageWidth - 40, height: 26,
      color: colors.secondary
    });

    // Numara badge
    currentPage.drawRectangle({
      x: 25, y: y, width: 20, height: 20,
      color: currentSectionColor
    });
    currentPage.drawText(String(index + 1), {
      x: 32, y: y + 5,
      size: 10, font: helveticaBold, color: colors.white
    });

    // Kategori metni
    currentPage.drawText(turkishToAscii(text), {
      x: 55, y: y + 5,
      size: 11, font: helveticaBold, color: colors.white
    });

    y -= 38;
  };

  // Profesyonel form alani
  const drawFormField = (fieldName, label, options = null, required = false, priority = '') => {
    ensureSpace(32);

    const labelWidth = 240;
    const fieldWidth = 290;
    const fieldHeight = 22;
    const startX = 25;

    // Arka plan satiri
    currentPage.drawRectangle({
      x: 20, y: y - 3, width: pageWidth - 40, height: 28,
      color: colors.lightBg
    });

    // Sol kenar indicator (oncelik)
    if (priority === 'Yuksek') {
      currentPage.drawRectangle({
        x: 20, y: y - 3, width: 3, height: 28,
        color: colors.required
      });
    }

    // Label
    const labelText = turkishToAscii(label);
    currentPage.drawText(labelText.substring(0, 45), {
      x: startX + 8, y: y + 4,
      size: 9, font: helveticaFont, color: colors.text
    });

    // Zorunlu isareti
    if (required) {
      currentPage.drawText('*', {
        x: startX + 5 + (labelText.length * 4.5), y: y + 4,
        size: 10, font: helveticaBold, color: colors.required
      });
    }

    // Form alani arka plani - modern gorunum
    currentPage.drawRectangle({
      x: startX + labelWidth, y: y, width: fieldWidth, height: fieldHeight,
      color: colors.white,
      borderColor: colors.border,
      borderWidth: 1
    });

    try {
      if (options && options.length > 0) {
        // Dropdown olustur
        const dropdown = form.createDropdown(fieldName);
        const optionValues = options.map(opt => turkishToAscii(String(opt.value || opt)));
        dropdown.addOptions(optionValues);
        dropdown.addToPage(currentPage, {
          x: startX + labelWidth + 3,
          y: y + 2,
          width: fieldWidth - 6,
          height: fieldHeight - 4,
          backgroundColor: colors.white,
          borderWidth: 0
        });
        // Dropdown ikonu
        currentPage.drawText('v', {
          x: startX + labelWidth + fieldWidth - 15, y: y + 6,
          size: 8, font: helveticaFont, color: colors.textMuted
        });
      } else {
        // Text field olustur
        const textField = form.createTextField(fieldName);
        textField.addToPage(currentPage, {
          x: startX + labelWidth + 3,
          y: y + 2,
          width: fieldWidth - 6,
          height: fieldHeight - 4,
          backgroundColor: colors.white,
          borderWidth: 0
        });
      }
    } catch (e) {
      // Form field creation failed silently
    }

    y -= 30;
  };

  // ========== KAPAK SAYFASI ==========
  currentPage = pdfDoc.addPage([pageWidth, pageHeight]);

  // Tam sayfa gradient efekti
  currentPage.drawRectangle({
    x: 0, y: 0, width: pageWidth, height: pageHeight,
    color: colors.primary
  });

  // Ust dekoratif alan
  currentPage.drawRectangle({
    x: 0, y: pageHeight - 320, width: pageWidth, height: 320,
    color: colors.secondary
  });

  // Sol ust kosede logo alani
  currentPage.drawRectangle({
    x: 40, y: pageHeight - 90, width: 70, height: 50,
    color: colors.accent
  });
  currentPage.drawText('ESG', {
    x: 52, y: pageHeight - 72,
    size: 22, font: helveticaBold, color: colors.white
  });

  // Ana baslik
  currentPage.drawText('BINA DEGERLENDIRME FORMU', {
    x: 40, y: pageHeight - 150,
    size: 28, font: helveticaBold, color: colors.white
  });

  // Alt baslik
  currentPage.drawText('Cevresel, Sosyal ve Yonetisim Performans Olcumu', {
    x: 40, y: pageHeight - 180,
    size: 14, font: helveticaFont, color: rgb(0.75, 0.8, 0.85)
  });

  // Standartlar badge'leri
  const standards = [
    { name: 'GRI Standards', color: colors.environmental },
    { name: 'SASB Real Estate', color: colors.social },
    { name: 'TCFD Aligned', color: colors.governance }
  ];
  let badgeX = 40;
  standards.forEach(std => {
    currentPage.drawRectangle({
      x: badgeX, y: pageHeight - 230, width: 110, height: 28,
      color: std.color
    });
    currentPage.drawText(std.name, {
      x: badgeX + 10, y: pageHeight - 220,
      size: 9, font: helveticaBold, color: colors.white
    });
    badgeX += 120;
  });

  // Bilgi kartlari
  const infoCards = [
    { title: 'Toplam Parametre', value: String(totalParams), icon: '#' },
    { title: 'Bolum Sayisi', value: '3', icon: '=' },
    { title: 'GRI Uyumlu', value: 'Evet', icon: '+' }
  ];

  let cardX = 40;
  const cardY = pageHeight - 420;
  infoCards.forEach(card => {
    // Kart arka plani
    currentPage.drawRectangle({
      x: cardX, y: cardY, width: 160, height: 80,
      color: colors.white
    });
    // Ikon alani
    currentPage.drawRectangle({
      x: cardX, y: cardY + 50, width: 160, height: 30,
      color: colors.accent
    });
    currentPage.drawText(card.icon, {
      x: cardX + 10, y: cardY + 60,
      size: 14, font: helveticaBold, color: colors.white
    });
    currentPage.drawText(card.title, {
      x: cardX + 30, y: cardY + 60,
      size: 10, font: helveticaBold, color: colors.white
    });
    // Deger
    currentPage.drawText(card.value, {
      x: cardX + 15, y: cardY + 20,
      size: 24, font: helveticaBold, color: colors.primary
    });
    cardX += 175;
  });

  // Aciklama alani
  const descY = cardY - 60;
  currentPage.drawText('KULLANIM KILAVUZU', {
    x: 40, y: descY,
    size: 12, font: helveticaBold, color: colors.white
  });

  const instructions = [
    '1. Temel bina bilgilerini eksiksiz doldurunuz',
    '2. Her bolum icin ilgili parametreleri seciniz',
    '3. * isareti zorunlu alanlari belirtir',
    '4. Tamamlanan formu kaydedin ve sisteme yukleyin'
  ];

  let instY = descY - 25;
  instructions.forEach(inst => {
    currentPage.drawText(turkishToAscii(inst), {
      x: 40, y: instY,
      size: 10, font: helveticaFont, color: rgb(0.7, 0.75, 0.8)
    });
    instY -= 18;
  });

  // Alt bilgi
  currentPage.drawText('ESG Bina Yonetim Sistemi | Surdurulebilirlik Degerlendirme Platformu', {
    x: 40, y: 40,
    size: 9, font: helveticaFont, color: rgb(0.5, 0.55, 0.6)
  });

  const today = new Date().toLocaleDateString('tr-TR');
  currentPage.drawText(`Olusturma Tarihi: ${today}`, {
    x: pageWidth - 150, y: 40,
    size: 9, font: helveticaFont, color: rgb(0.5, 0.55, 0.6)
  });

  // ========== TEMEL BINA BILGILERI ==========
  addNewPage();
  currentSectionColor = colors.primary;
  drawSectionHeader('TEMEL BINA BILGILERI', colors.primary, '', 12);

  // Aciklama
  currentPage.drawText('Binanin temel tanimlayici bilgilerini giriniz. Zorunlu alanlar * ile isaretlenmistir.', {
    x: 30, y: y + 5,
    size: 9, font: helveticaFont, color: colors.textLight
  });
  y -= 25;

  for (const field of BASIC_FIELDS) {
    if (field.name === 'buildingType') {
      drawFormField(field.name, field.label, [
        { value: 'Ofis' },
        { value: 'AVM' },
        { value: 'Konut' },
        { value: 'Hastane' },
        { value: 'Okul' },
        { value: 'Otel' },
        { value: 'Endustriyel' },
        { value: 'Karma Kullanim' }
      ], field.required, field.required ? 'Yuksek' : '');
    } else {
      drawFormField(field.name, field.label, null, field.required, field.required ? 'Yuksek' : '');
    }
  }

  // ========== ESG PARAMETRELERI ==========
  const sectionMapping = {
    'ÇEVRESEL': 'CEVRESEL',
    'SOSYAL': 'SOSYAL',
    'YÖNETİŞİM': 'YONETISIM'
  };

  const sectionIcons = {
    'CEVRESEL': '[E]',
    'SOSYAL': '[S]',
    'YONETISIM': '[G]'
  };

  for (const [sectionName, sectionData] of Object.entries(esgParameters)) {
    const sectionKey = sectionMapping[sectionName] || sectionName;
    const sectionColor = sectionColors[sectionKey] || colors.primary;
    const sectionIcon = sectionIcons[sectionKey] || '';

    // Bolum parametre sayisi
    let sectionParamCount = 0;
    for (const params of Object.values(sectionData.categories || {})) {
      sectionParamCount += params.length;
    }

    // Yeni bolum baslat
    addNewPage();
    currentSectionColor = sectionColor;
    drawSectionHeader(
      turkishToAscii(sectionName) + ' PARAMETRELERI',
      sectionColor,
      sectionIcon,
      sectionParamCount
    );

    // Kategoriler
    let catIndex = 0;
    for (const [categoryName, parameters] of Object.entries(sectionData.categories || {})) {
      drawCategoryHeader(categoryName, catIndex);
      catIndex++;

      // Parametreler
      for (const param of parameters) {
        const fieldName = param.code;
        const label = `${param.code}: ${param.name}`;

        let options = null;
        if (param.options && param.options.length > 0) {
          options = param.options;
        }

        drawFormField(fieldName, label, options, param.priority === 'Yuksek', param.priority || '');
      }
    }
  }

  // ========== EK VERILER SAYFASI ==========
  addNewPage();
  currentSectionColor = colors.data;
  drawSectionHeader('EK TUKETIM VERILERI', colors.data, '[+]', 11);

  // Aciklama
  currentPage.drawText('GRI ve SASB standartlarina uygun ek performans verileri', {
    x: 30, y: y + 5,
    size: 9, font: helveticaFont, color: colors.textLight
  });
  y -= 25;

  // Enerji verileri
  drawCategoryHeader('Enerji Verileri (GRI 302)', 0);
  drawFormField('electricityYearly', 'Yillik Elektrik Tuketimi (kWh)');
  drawFormField('gasYearly', 'Yillik Dogalgaz Tuketimi (m3)');
  drawFormField('renewablePercent', 'Yenilenebilir Enerji Orani (%)');

  // Su verileri
  drawCategoryHeader('Su Verileri (GRI 303)', 1);
  drawFormField('waterYearly', 'Yillik Su Tuketimi (m3)');
  drawFormField('recycledWaterPercent', 'Geri Donusturulen Su Orani (%)');

  // Emisyon verileri
  drawCategoryHeader('Emisyon Verileri (GRI 305)', 2);
  drawFormField('scope1Emissions', 'Scope 1 Emisyon (tCO2e)');
  drawFormField('scope2Emissions', 'Scope 2 Emisyon (tCO2e)');
  drawFormField('scope3Emissions', 'Scope 3 Emisyon (tCO2e)');

  // Atik verileri
  drawCategoryHeader('Atik Verileri (GRI 306)', 3);
  drawFormField('totalWaste', 'Toplam Atik (ton/yil)');
  drawFormField('recycledWastePercent', 'Geri Donusum Orani (%)');

  // Sertifikalar
  drawCategoryHeader('Sertifikalar ve Belgeler', 4);
  drawFormField('certifications', 'Mevcut Sertifikalar (LEED, BREEAM vb.)');

  // ========== PROFESYONEL FOOTER ==========
  const pages = pdfDoc.getPages();
  pages.forEach((page, index) => {
    // Kapak sayfasi haric
    if (index === 0) return;

    // Alt cizgi
    page.drawRectangle({
      x: 20, y: 50, width: pageWidth - 40, height: 1,
      color: colors.border
    });

    // Sol: zorunlu alan aciklamasi
    page.drawText('* Zorunlu alanlar   |   Kirmizi kenar: Yuksek oncelik', {
      x: 25, y: 35,
      size: 7, font: helveticaFont, color: colors.textMuted
    });

    // Orta: sistem adi
    page.drawText('ESG Bina Yonetim Sistemi', {
      x: pageWidth / 2 - 50, y: 35,
      size: 7, font: helveticaBold, color: colors.textMuted
    });

    // Sag: sayfa numarasi
    page.drawText(`Sayfa ${index}/${pages.length - 1}`, {
      x: pageWidth - 70, y: 35,
      size: 8, font: helveticaFont, color: colors.textLight
    });
  });

  // PDF'i serialize et
  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

/**
 * Doldurulmus PDF'den form verilerini okur
 */
export async function readFilledPdfForm(pdfData) {
  try {
    const pdfDoc = await PDFDocument.load(pdfData);
    const form = pdfDoc.getForm();
    const fields = form.getFields();

    const formData = {};

    for (const field of fields) {
      const fieldName = field.getName();
      let value = null;

      try {
        const fieldType = field.constructor.name;
        if (fieldType === 'PDFTextField') {
          value = field.getText();
        } else if (fieldType === 'PDFDropdown') {
          const selected = field.getSelected();
          value = selected && selected.length > 0 ? selected[0] : null;
        }
      } catch (e) {
        // Field read failed silently
      }

      if (value !== null && value !== undefined && value !== '') {
        formData[fieldName] = value;
      }
    }

    return formData;
  } catch (error) {
    throw new Error('PDF dosyasi okunamadi. Lutfen gecerli bir doldurulmus form yukleyin.');
  }
}

/**
 * ASCII degerini Turkce karsiligiyla eslestirir
 * PDF'den gelen ASCII degerleri (ornegin "Isi Pompasi")
 * esgParameters'daki Turkce degerlerle ("Isı Pompası") eslestirir
 */
function mapAsciiToTurkish(paramCode, asciiValue) {
  if (!asciiValue) return asciiValue;

  // esgParameters'dan parametreyi bul
  for (const [, sectionData] of Object.entries(esgParameters)) {
    for (const [, params] of Object.entries(sectionData.categories || {})) {
      for (const param of params) {
        if (param.code === paramCode && param.options) {
          // ASCII degerini Turkce karsiligi ile esle
          for (const opt of param.options) {
            if (turkishToAscii(String(opt.value)) === asciiValue) {
              return opt.value; // Turkce degeri dondur
            }
          }
        }
      }
    }
  }
  // Eslesme bulunamazsa orijinal degeri dondur
  return asciiValue;
}

/**
 * PDF form verilerini bina objesine donusturur
 */
export function convertPdfDataToBuilding(formData) {
  const parseNumber = (val) => {
    if (!val) return null;
    const num = parseFloat(String(val).replace(',', '.').replace(/\s/g, ''));
    return isNaN(num) ? null : num;
  };

  // Bina tipi icin ASCII -> Turkce eslestirme
  const buildingTypeAsciiMap = {
    'Ofis': 'Ofis',
    'AVM': 'AVM',
    'Konut': 'Konut',
    'Hastane': 'Hastane',
    'Okul': 'Okul',
    'Otel': 'Otel',
    'Endustriyel': 'Fabrika',
    'Karma Kullanim': 'Karma'
  };

  // Temel bina bilgileri
  const buildingType = buildingTypeAsciiMap[formData.buildingType] || formData.buildingType || 'Ofis';
  const building = {
    id: Date.now().toString(),
    buildingId: parseNumber(formData.buildingId) || 0,
    name: formData.buildingName || 'Isimsiz Bina',
    type: buildingType,
    address: formData.address || '',
    city: formData.city || '',
    latitude: parseNumber(formData.latitude) || 41.0082,
    longitude: parseNumber(formData.longitude) || 28.9784,
    area: parseNumber(formData.area) || 1000,
    floors: parseNumber(formData.floors) || 1,
    year: parseNumber(formData.year) || new Date().getFullYear(),
    scores: {},
    documents: {}
  };

  // ESG parametrelerini isle - ASCII degerleri Turkce'ye cevir
  for (const [key, value] of Object.entries(formData)) {
    // ENV-, SOC-, GOV- ile baslayan kodlar ESG parametreleri
    if (key.match(/^(ENV|SOC|GOV)-/)) {
      // ASCII degeri Turkce karsiligiyla esle
      building.scores[key] = mapAsciiToTurkish(key, value);
    }
  }

  // Enerji verileri
  if (formData.electricityYearly || formData.gasYearly) {
    building.energyData = {
      electricityYearly: parseNumber(formData.electricityYearly) || 0,
      gasYearly: parseNumber(formData.gasYearly) || 0,
      renewablePercent: parseNumber(formData.renewablePercent) || 0
    };
  }

  // Su verileri
  if (formData.waterYearly) {
    building.waterData = {
      yearlyConsumption: parseNumber(formData.waterYearly) || 0,
      recycledPercent: parseNumber(formData.recycledWaterPercent) || 0
    };
  }

  // Emisyon verileri
  if (formData.scope1Emissions || formData.scope2Emissions || formData.scope3Emissions) {
    building.emissionsData = {
      scope1: parseNumber(formData.scope1Emissions) || 0,
      scope2: parseNumber(formData.scope2Emissions) || 0,
      scope3: parseNumber(formData.scope3Emissions) || 0,
      total: (parseNumber(formData.scope1Emissions) || 0) +
             (parseNumber(formData.scope2Emissions) || 0) +
             (parseNumber(formData.scope3Emissions) || 0)
    };
  }

  // Atik verileri
  if (formData.totalWaste) {
    building.wasteData = {
      totalYearly: parseNumber(formData.totalWaste) || 0,
      recycledPercent: parseNumber(formData.recycledWastePercent) || 0
    };
  }

  // Sertifikalar
  if (formData.certifications) {
    building.certifications = formData.certifications;
  }

  // Iletisim bilgileri
  if (formData.ownerName || formData.contactEmail || formData.contactPhone) {
    building.contact = {
      owner: formData.ownerName || '',
      email: formData.contactEmail || '',
      phone: formData.contactPhone || ''
    };
  }

  return building;
}

/**
 * PDF sablonunu indirir
 */
export async function downloadPdfTemplate() {
  try {
    const pdfBytes = await createFillablePdfTemplate();

    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'ESG_Kapsamli_Degerlendirme_Formu.pdf';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 100);

    return true;
  } catch (error) {
    throw new Error('PDF sablonu olusturulamadi: ' + error.message);
  }
}

/**
 * Ornek doldurulmus PDF olusturur ve indirir
 * Profesyonel tasarim ile gercek form alanlari - ice aktarilabilir
 */
export async function downloadFilledExamplePdf() {
  try {
    const pdfDoc = await PDFDocument.create();
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Sayfa boyutu A4
    const pageWidth = 595;
    const pageHeight = 842;

    // Profesyonel renk paleti (ana template ile ayni)
    const colors = {
      primary: rgb(0.059, 0.09, 0.165),
      secondary: rgb(0.118, 0.165, 0.235),
      accent: rgb(0.063, 0.725, 0.506),
      white: rgb(1, 1, 1),
      lightBg: rgb(0.98, 0.98, 0.99),
      fieldBg: rgb(0.96, 0.97, 0.98),
      filledBg: rgb(0.92, 0.97, 0.94),
      border: rgb(0.85, 0.87, 0.9),
      text: rgb(0.2, 0.25, 0.3),
      textLight: rgb(0.45, 0.5, 0.55),
      textMuted: rgb(0.6, 0.65, 0.7),
      required: rgb(0.9, 0.3, 0.3),
      environmental: rgb(0.063, 0.725, 0.506),
      social: rgb(0.545, 0.361, 0.965),
      governance: rgb(0.961, 0.620, 0.043),
      data: rgb(0.235, 0.506, 0.961),
      exampleBadge: rgb(0.2, 0.7, 0.4)
    };

    // Section renkleri
    const sectionColors = {
      'CEVRESEL': colors.environmental,
      'SOSYAL': colors.social,
      'YONETISIM': colors.governance
    };

    // Section ikonlari
    const sectionIcons = {
      'CEVRESEL': '[E]',
      'SOSYAL': '[S]',
      'YONETISIM': '[G]'
    };

    // Form olustur
    const form = pdfDoc.getForm();

    // Ornek veri seti
    const exampleData = {
      buildingId: '99',
      buildingName: 'Ornek Plaza Is Merkezi',
      buildingType: 'Ofis',
      address: 'Levent Mah. Buyukdere Cad. No:123',
      city: 'Istanbul',
      area: '25000',
      floors: '15',
      year: '2018',
      latitude: '41.0825',
      longitude: '29.0173',
      ownerName: 'ABC Gayrimenkul A.S.',
      contactEmail: 'info@ornekplaza.com',
      contactPhone: '+90 212 555 0123',
      electricityYearly: '3750000',
      gasYearly: '125000',
      renewablePercent: '45',
      waterYearly: '18500',
      recycledWaterPercent: '35',
      scope1Emissions: '280',
      scope2Emissions: '1850',
      scope3Emissions: '520',
      totalWaste: '145',
      recycledWastePercent: '72',
      certifications: 'LEED Gold, BREEAM Very Good, ISO 14001'
    };

    // Parametreleri say
    let totalParams = 0;
    for (const section of Object.values(esgParameters)) {
      for (const params of Object.values(section.categories || {})) {
        totalParams += params.length;
      }
    }

    // Sayfa referansi
    let currentPage = null;
    let y = 0;
    let currentSectionColor = colors.primary;

    // Yeni sayfa olustur - profesyonel header ile
    const addNewPage = (showHeader = true) => {
      currentPage = pdfDoc.addPage([pageWidth, pageHeight]);

      // Sol kenar accent cizgisi
      currentPage.drawRectangle({
        x: 0, y: 0, width: 6, height: pageHeight,
        color: currentSectionColor
      });

      if (showHeader) {
        // Ust banner
        currentPage.drawRectangle({
          x: 0, y: pageHeight - 45, width: pageWidth, height: 45,
          color: colors.primary
        });

        // Header text
        currentPage.drawText('ESG Bina Degerlendirme Formu', {
          x: 25, y: pageHeight - 30,
          size: 12, font: helveticaBold, color: colors.white
        });

        // Ornek form etiketi
        currentPage.drawRectangle({
          x: pageWidth - 150, y: pageHeight - 38, width: 130, height: 24,
          color: colors.exampleBadge
        });
        currentPage.drawText('ORNEK FORM', {
          x: pageWidth - 130, y: pageHeight - 30,
          size: 10, font: helveticaBold, color: colors.white
        });

        y = pageHeight - 70;
      } else {
        y = pageHeight - 50;
      }

      return currentPage;
    };

    // Alan kontrolu
    const ensureSpace = (neededSpace) => {
      if (y < neededSpace + 60) {
        addNewPage();
      }
    };

    // Profesyonel bolum basligi
    const drawSectionHeader = (text, color, icon = '', paramCount = 0) => {
      ensureSpace(55);
      currentSectionColor = color;

      // Sol kenar guncelle
      currentPage.drawRectangle({
        x: 0, y: 0, width: 6, height: pageHeight,
        color: color
      });

      // Ana baslik kutusu
      currentPage.drawRectangle({
        x: 20, y: y - 8, width: pageWidth - 40, height: 40,
        color: color
      });

      // Baslik metni
      currentPage.drawText(turkishToAscii(icon + ' ' + text), {
        x: 35, y: y + 8,
        size: 14, font: helveticaBold, color: colors.white
      });

      // Parametre sayisi badge
      if (paramCount > 0) {
        const badgeText = `${paramCount} Parametre`;
        currentPage.drawRectangle({
          x: pageWidth - 120, y: y + 2, width: 80, height: 20,
          color: rgb(1, 1, 1, 0.2)
        });
        currentPage.drawText(badgeText, {
          x: pageWidth - 110, y: y + 8,
          size: 9, font: helveticaBold, color: colors.white
        });
      }

      y -= 55;
    };

    // Profesyonel kategori basligi
    const drawCategoryHeader = (text, index = 0) => {
      ensureSpace(38);

      // Kategori arka plan
      currentPage.drawRectangle({
        x: 20, y: y - 3, width: pageWidth - 40, height: 26,
        color: colors.secondary
      });

      // Numara badge
      currentPage.drawRectangle({
        x: 25, y: y, width: 20, height: 20,
        color: currentSectionColor
      });
      currentPage.drawText(String(index + 1), {
        x: 32, y: y + 5,
        size: 10, font: helveticaBold, color: colors.white
      });

      // Kategori metni
      currentPage.drawText(turkishToAscii(text), {
        x: 55, y: y + 5,
        size: 11, font: helveticaBold, color: colors.white
      });

      y -= 38;
    };

    // Profesyonel doldurulmus form alani
    const drawFilledField = (fieldName, label, value, options = null, priority = '') => {
      ensureSpace(32);

      const labelWidth = 240;
      const fieldWidth = 290;
      const fieldHeight = 22;
      const startX = 25;

      // Arka plan satiri
      currentPage.drawRectangle({
        x: 20, y: y - 3, width: pageWidth - 40, height: 28,
        color: colors.lightBg
      });

      // Sol kenar indicator (oncelik veya doldurulmus)
      currentPage.drawRectangle({
        x: 20, y: y - 3, width: 3, height: 28,
        color: value ? colors.accent : (priority === 'Yuksek' ? colors.required : colors.border)
      });

      // Label
      const labelText = turkishToAscii(label);
      currentPage.drawText(labelText.substring(0, 45), {
        x: startX + 8, y: y + 4,
        size: 9, font: helveticaFont, color: colors.text
      });

      // Form alani arka plani - doldurulmus gorunum
      currentPage.drawRectangle({
        x: startX + labelWidth, y: y, width: fieldWidth, height: fieldHeight,
        color: value ? colors.filledBg : colors.white,
        borderColor: value ? colors.accent : colors.border,
        borderWidth: 1
      });

      try {
        if (options && options.length > 0) {
          const dropdown = form.createDropdown(fieldName);
          const optionValues = options.map(opt => turkishToAscii(String(opt.value || opt)));
          dropdown.addOptions(optionValues);
          if (value) {
            const asciiValue = turkishToAscii(String(value));
            if (optionValues.includes(asciiValue)) {
              dropdown.select(asciiValue);
            }
          }
          dropdown.addToPage(currentPage, {
            x: startX + labelWidth + 3,
            y: y + 2,
            width: fieldWidth - 6,
            height: fieldHeight - 4,
            backgroundColor: value ? colors.filledBg : colors.white,
            borderWidth: 0
          });
          // Dropdown ikonu
          currentPage.drawText('v', {
            x: startX + labelWidth + fieldWidth - 15, y: y + 6,
            size: 8, font: helveticaFont, color: colors.textMuted
          });
        } else {
          const textField = form.createTextField(fieldName);
          if (value) {
            textField.setText(turkishToAscii(String(value)));
          }
          textField.addToPage(currentPage, {
            x: startX + labelWidth + 3,
            y: y + 2,
            width: fieldWidth - 6,
            height: fieldHeight - 4,
            backgroundColor: value ? colors.filledBg : colors.white,
            borderWidth: 0
          });
        }
      } catch (e) {
        // Form field creation failed silently
      }

      y -= 30;
    };

    // ========== KAPAK SAYFASI ==========
    currentPage = pdfDoc.addPage([pageWidth, pageHeight]);

    // Tam sayfa gradient efekti
    currentPage.drawRectangle({
      x: 0, y: 0, width: pageWidth, height: pageHeight,
      color: colors.primary
    });

    // Ust dekoratif alan
    currentPage.drawRectangle({
      x: 0, y: pageHeight - 320, width: pageWidth, height: 320,
      color: colors.secondary
    });

    // Sol ust kosede logo alani
    currentPage.drawRectangle({
      x: 40, y: pageHeight - 90, width: 70, height: 50,
      color: colors.accent
    });
    currentPage.drawText('ESG', {
      x: 52, y: pageHeight - 72,
      size: 22, font: helveticaBold, color: colors.white
    });

    // Ana baslik
    currentPage.drawText('BINA DEGERLENDIRME FORMU', {
      x: 40, y: pageHeight - 150,
      size: 28, font: helveticaBold, color: colors.white
    });

    // Alt baslik - ORNEK etiketli
    currentPage.drawRectangle({
      x: 40, y: pageHeight - 200, width: 180, height: 32,
      color: colors.exampleBadge
    });
    currentPage.drawText('ORNEK DOLDURULMUS FORM', {
      x: 50, y: pageHeight - 190,
      size: 12, font: helveticaBold, color: colors.white
    });

    // Aciklama
    currentPage.drawText('Bu form, nasil doldurulacagini gostermek icin ornek verilerle hazirlanmistir.', {
      x: 40, y: pageHeight - 235,
      size: 11, font: helveticaFont, color: rgb(0.75, 0.8, 0.85)
    });

    // Standartlar badge'leri
    const standards = [
      { name: 'GRI Standards', color: colors.environmental },
      { name: 'SASB Real Estate', color: colors.social },
      { name: 'TCFD Aligned', color: colors.governance }
    ];
    let badgeX = 40;
    standards.forEach(std => {
      currentPage.drawRectangle({
        x: badgeX, y: pageHeight - 280, width: 110, height: 28,
        color: std.color
      });
      currentPage.drawText(std.name, {
        x: badgeX + 10, y: pageHeight - 270,
        size: 9, font: helveticaBold, color: colors.white
      });
      badgeX += 120;
    });

    // Ornek bina bilgi karti
    const cardY = pageHeight - 420;
    currentPage.drawRectangle({
      x: 40, y: cardY, width: pageWidth - 80, height: 100,
      color: colors.white
    });
    currentPage.drawRectangle({
      x: 40, y: cardY + 70, width: pageWidth - 80, height: 30,
      color: colors.accent
    });
    currentPage.drawText('ORNEK BINA BILGILERI', {
      x: 55, y: cardY + 80,
      size: 11, font: helveticaBold, color: colors.white
    });

    const exampleInfo = [
      `Bina: ${exampleData.buildingName}`,
      `Tip: ${exampleData.buildingType} | Alan: ${exampleData.area} m2 | Kat: ${exampleData.floors}`,
      `Adres: ${exampleData.address}, ${exampleData.city}`
    ];
    let infoY = cardY + 50;
    exampleInfo.forEach(info => {
      currentPage.drawText(turkishToAscii(info), {
        x: 55, y: infoY,
        size: 10, font: helveticaFont, color: colors.text
      });
      infoY -= 18;
    });

    // Bilgi kartlari
    const infoCards = [
      { title: 'Parametre Sayisi', value: String(totalParams), icon: '#' },
      { title: 'Doldurulma Orani', value: '%85+', icon: '+' },
      { title: 'Ice Aktarilabilir', value: 'Evet', icon: '>' }
    ];

    let infoCardX = 40;
    const infoCardY = cardY - 100;
    infoCards.forEach(card => {
      currentPage.drawRectangle({
        x: infoCardX, y: infoCardY, width: 160, height: 80,
        color: colors.white
      });
      currentPage.drawRectangle({
        x: infoCardX, y: infoCardY + 50, width: 160, height: 30,
        color: colors.secondary
      });
      currentPage.drawText(card.icon + ' ' + card.title, {
        x: infoCardX + 10, y: infoCardY + 60,
        size: 9, font: helveticaBold, color: colors.white
      });
      currentPage.drawText(card.value, {
        x: infoCardX + 15, y: infoCardY + 20,
        size: 22, font: helveticaBold, color: colors.primary
      });
      infoCardX += 175;
    });

    // Alt bilgi
    currentPage.drawText('ESG Bina Yonetim Sistemi | Ornek Doldurulmus Form', {
      x: 40, y: 40,
      size: 9, font: helveticaFont, color: rgb(0.5, 0.55, 0.6)
    });

    const today = new Date().toLocaleDateString('tr-TR');
    currentPage.drawText(`Olusturma Tarihi: ${today}`, {
      x: pageWidth - 150, y: 40,
      size: 9, font: helveticaFont, color: rgb(0.5, 0.55, 0.6)
    });

    // ========== TEMEL BINA BILGILERI ==========
    addNewPage();
    currentSectionColor = colors.primary;
    drawSectionHeader('TEMEL BINA BILGILERI', colors.primary, '', 12);

    currentPage.drawText('Ornek bina tanimlayici bilgileri asagida gosterilmistir.', {
      x: 30, y: y + 5,
      size: 9, font: helveticaFont, color: colors.textLight
    });
    y -= 25;

    const buildingTypeOptions = [
      { value: 'Ofis' }, { value: 'AVM' }, { value: 'Konut' }, { value: 'Hastane' },
      { value: 'Okul' }, { value: 'Otel' }, { value: 'Endustriyel' }, { value: 'Karma Kullanim' }
    ];

    for (const field of BASIC_FIELDS) {
      if (field.name === 'buildingType') {
        drawFilledField(field.name, field.label, exampleData[field.name], buildingTypeOptions, field.required ? 'Yuksek' : '');
      } else {
        drawFilledField(field.name, field.label, exampleData[field.name], null, field.required ? 'Yuksek' : '');
      }
    }

    // ========== ESG PARAMETRELERI ==========
    const sectionMapping = {
      'ÇEVRESEL': 'CEVRESEL',
      'SOSYAL': 'SOSYAL',
      'YÖNETİŞİM': 'YONETISIM'
    };

    for (const [sectionName, sectionData] of Object.entries(esgParameters)) {
      const sectionKey = sectionMapping[sectionName] || sectionName;
      const sectionColor = sectionColors[sectionKey] || colors.primary;
      const sectionIcon = sectionIcons[sectionKey] || '';

      // Bolum parametre sayisi
      let sectionParamCount = 0;
      for (const params of Object.values(sectionData.categories || {})) {
        sectionParamCount += params.length;
      }

      addNewPage();
      currentSectionColor = sectionColor;
      drawSectionHeader(
        turkishToAscii(sectionName) + ' PARAMETRELERI',
        sectionColor,
        sectionIcon,
        sectionParamCount
      );

      // Kategoriler
      let catIndex = 0;
      for (const [categoryName, parameters] of Object.entries(sectionData.categories || {})) {
        drawCategoryHeader(categoryName, catIndex);
        catIndex++;

        for (const param of parameters) {
          const label = `${param.code}: ${param.name}`;
          const value = exampleData[param.code] || (param.options && param.options[0] ? param.options[0].value : '');
          const options = (param.options && param.options.length > 0) ? param.options : null;
          drawFilledField(param.code, label, value, options, param.priority || '');
        }
      }
    }

    // ========== EK VERILER ==========
    addNewPage();
    currentSectionColor = colors.data;
    drawSectionHeader('EK TUKETIM VERILERI', colors.data, '[+]', 11);

    currentPage.drawText('GRI ve SASB standartlarina uygun ornek performans verileri', {
      x: 30, y: y + 5,
      size: 9, font: helveticaFont, color: colors.textLight
    });
    y -= 25;

    drawCategoryHeader('Enerji Verileri (GRI 302)', 0);
    drawFilledField('electricityYearly', 'Yillik Elektrik Tuketimi (kWh)', exampleData.electricityYearly);
    drawFilledField('gasYearly', 'Yillik Dogalgaz Tuketimi (m3)', exampleData.gasYearly);
    drawFilledField('renewablePercent', 'Yenilenebilir Enerji Orani (%)', exampleData.renewablePercent);

    drawCategoryHeader('Su Verileri (GRI 303)', 1);
    drawFilledField('waterYearly', 'Yillik Su Tuketimi (m3)', exampleData.waterYearly);
    drawFilledField('recycledWaterPercent', 'Geri Donusturulen Su Orani (%)', exampleData.recycledWaterPercent);

    drawCategoryHeader('Emisyon Verileri (GRI 305)', 2);
    drawFilledField('scope1Emissions', 'Scope 1 Emisyon (tCO2e)', exampleData.scope1Emissions);
    drawFilledField('scope2Emissions', 'Scope 2 Emisyon (tCO2e)', exampleData.scope2Emissions);
    drawFilledField('scope3Emissions', 'Scope 3 Emisyon (tCO2e)', exampleData.scope3Emissions);

    drawCategoryHeader('Atik Verileri (GRI 306)', 3);
    drawFilledField('totalWaste', 'Toplam Atik (ton/yil)', exampleData.totalWaste);
    drawFilledField('recycledWastePercent', 'Geri Donusum Orani (%)', exampleData.recycledWastePercent);

    drawCategoryHeader('Sertifikalar ve Belgeler', 4);
    drawFilledField('certifications', 'Mevcut Sertifikalar (LEED, BREEAM vb.)', exampleData.certifications);

    // ========== PROFESYONEL FOOTER ==========
    const pages = pdfDoc.getPages();
    pages.forEach((page, index) => {
      if (index === 0) return; // Kapak sayfasi haric

      // Alt cizgi
      page.drawRectangle({
        x: 20, y: 50, width: pageWidth - 40, height: 1,
        color: colors.border
      });

      // Sol: ornek form uyarisi
      page.drawText('ORNEK FORM - Gercek verileriniz icin bos formu kullaniniz', {
        x: 25, y: 35,
        size: 7, font: helveticaBold, color: colors.exampleBadge
      });

      // Orta: sistem adi
      page.drawText('ESG Bina Yonetim Sistemi', {
        x: pageWidth / 2 - 50, y: 35,
        size: 7, font: helveticaBold, color: colors.textMuted
      });

      // Sag: sayfa numarasi
      page.drawText(`Sayfa ${index}/${pages.length - 1}`, {
        x: pageWidth - 70, y: 35,
        size: 8, font: helveticaFont, color: colors.textLight
      });
    });

    const pdfBytes = await pdfDoc.save();

    // Indir
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ESG_Ornek_Doldurulmus_Form.pdf';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 100);

    return true;
  } catch (error) {
    throw new Error('Ornek PDF olusturulamadi: ' + error.message);
  }
}

// Form alanlari listesi (geriye uyumluluk icin)
export const FORM_FIELDS = BASIC_FIELDS;
