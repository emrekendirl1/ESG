// ESG Parametreleri - 252 Parametre Tam Liste
// Excel dosyasından import edildi

// Yardımcı: Standart seçenekler
const UYGUNLUK = [
  { value: "Tam Uygun", detail: "Tüm gereksinimler karşılanıyor", score: 4 },
  { value: "Büyük Ölçüde", detail: "Çoğu gereksinim karşılanıyor", score: 3 },
  { value: "Kısmen", detail: "Bazı gereksinimler karşılanıyor", score: 2 },
  { value: "Uygun Değil", detail: "Gereksinimler karşılanmıyor", score: 1 }
];

const VAR_YOK = [
  { value: "Var", detail: "Mevcut ve aktif", score: 2 },
  { value: "Yok", detail: "Mevcut değil", score: 1 }
];

const KAPSAMLI = [
  { value: "Kapsamlı", detail: "Tam kapsamlı uygulama", score: 4 },
  { value: "İyi", detail: "İyi düzeyde uygulama", score: 3 },
  { value: "Temel", detail: "Temel düzeyde", score: 2 },
  { value: "Yok", detail: "Uygulama yok", score: 1 }
];

const BELGE_DURUMU = [
  { value: "Güncel", detail: "Belge güncel ve geçerli", score: 3 },
  { value: "Süresi Dolmak Üzere", detail: "Yenilenmesi gerekiyor", score: 2 },
  { value: "Yok/Süresi Dolmuş", detail: "Belge yok veya geçersiz", score: 1 }
];

const RISK_SEVIYESI = [
  { value: "Düşük", detail: "Düşük risk seviyesi", score: 4 },
  { value: "Orta-Düşük", detail: "Kabul edilebilir risk", score: 3 },
  { value: "Orta-Yüksek", detail: "İzlenmesi gereken risk", score: 2 },
  { value: "Yüksek", detail: "Yüksek risk, aksiyon gerekli", score: 1 }
];

const MESAFE = [
  { value: "Çok Yakın", detail: "0-300m / 0-5 dk", score: 4 },
  { value: "Yakın", detail: "300-500m / 5-10 dk", score: 3 },
  { value: "Orta", detail: "500-1000m / 10-15 dk", score: 2 },
  { value: "Uzak", detail: "1000m+ / 15+ dk", score: 1 }
];

export const esgParameters = {
  "ÇEVRESEL": {
    icon: "🌿",
    color: "#10b981",
    categories: {
      "1. Enerji Performansı": [
        {
          code: "ENV-E01", name: "Enerji Kimlik Belgesi (EKB) Sınıfı", description: "Binanın resmi enerji verimliliği sınıflandırması", maxScore: 7, requiresDocument: true, documentLabel: "EKB Sertifikası", priority: "Yüksek", hasCalculatorInput: true, calculatorType: 'ekb', options: [
            { value: "A", detail: "Çok verimli, 0-50 kWh/m²/yıl", score: 7 },
            { value: "B", detail: "Verimli, 51-75 kWh/m²/yıl", score: 6 },
            { value: "C", detail: "Orta-iyi, 76-100 kWh/m²/yıl", score: 5 },
            { value: "D", detail: "Orta, 101-150 kWh/m²/yıl", score: 4 },
            { value: "E", detail: "Düşük, 151-200 kWh/m²/yıl", score: 3 },
            { value: "F", detail: "Çok düşük, 201-250 kWh/m²/yıl", score: 2 },
            { value: "G", detail: "En düşük, 250+ kWh/m²/yıl", score: 1 }
          ]
        },
        {
          code: "ENV-E02", name: "Yıllık Toplam Enerji Tüketimi", description: "Birim alan başına enerji tüketimi (kWh/m²/yıl)", maxScore: 6, hasEnergyInput: true, hasCalculatorInput: true, calculatorType: 'energyConsumption', priority: "Yüksek", options: [
            { value: "0-50", detail: "Mükemmel", score: 6 },
            { value: "50-100", detail: "Çok iyi", score: 5 },
            { value: "100-150", detail: "İyi", score: 4 },
            { value: "150-250", detail: "Orta", score: 3 },
            { value: "250-400", detail: "Düşük", score: 2 },
            { value: "400+", detail: "Çok düşük", score: 1 }
          ]
        },
        {
          code: "ENV-E03", name: "Birincil Enerji Tüketimi", description: "Kaynakta üretim için harcanan toplam enerji", maxScore: 5, priority: "Orta", hasCalculatorInput: true, calculatorType: 'primaryEnergy', options: [
            { value: "0-75", detail: "nZEB seviyesi", score: 5 },
            { value: "75-150", detail: "Çok iyi", score: 4 },
            { value: "150-250", detail: "İyi", score: 3 },
            { value: "250-400", detail: "Orta", score: 2 },
            { value: "400+", detail: "Düşük", score: 1 }
          ]
        },
        {
          code: "ENV-E04", name: "Isıtma Sistemi Tipi", description: "Ana ısıtma kaynağı ve sistemi", maxScore: 4, priority: "Yüksek", hasCalculatorInput: true, calculatorType: 'heatingSystem', options: [
            { value: "Isı Pompası", detail: "Düşük karbon", score: 4 },
            { value: "VRF/VRV", detail: "Verimli sistem", score: 3 },
            { value: "Doğalgaz", detail: "Orta karbon", score: 2 },
            { value: "Kömür/Fuel-oil", detail: "Yüksek karbon", score: 1 }
          ]
        },
        {
          code: "ENV-E05", name: "Isıtma Sistemi Verimliliği", description: "Isıtma sisteminin enerji verimliliği", maxScore: 3, priority: "Orta", options: [
            { value: "Yüksek", detail: "COP > 4.0 veya %95+ verim", score: 3 },
            { value: "Orta", detail: "COP 3.0-4.0 veya %85-95 verim", score: 2 },
            { value: "Düşük", detail: "COP < 3.0 veya <%85 verim", score: 1 }
          ]
        },
        {
          code: "ENV-E06", name: "Soğutma Sistemi Tipi", description: "Ana soğutma kaynağı ve sistemi", maxScore: 4, priority: "Yüksek", hasCalculatorInput: true, calculatorType: 'coolingSystem', options: [
            { value: "Chiller + Isı Pompası", detail: "Yüksek verimli", score: 4 },
            { value: "VRF/VRV", detail: "Verimli sistem", score: 3 },
            { value: "Split Klima", detail: "Standart sistem", score: 2 },
            { value: "Pencere Tipi", detail: "Düşük verimli", score: 1 }
          ]
        },
        {
          code: "ENV-E07", name: "Soğutma Sistemi Verimliliği", description: "Soğutma sisteminin enerji verimliliği", maxScore: 3, priority: "Orta", options: [
            { value: "Yüksek", detail: "EER > 4.0", score: 3 },
            { value: "Orta", detail: "EER 3.0-4.0", score: 2 },
            { value: "Düşük", detail: "EER < 3.0", score: 1 }
          ]
        },
        {
          code: "ENV-E08", name: "Dış Cephe Yalıtım Durumu", description: "Dış duvarların ısı yalıtım seviyesi", maxScore: 3, priority: "Yüksek", hasCalculatorInput: true, calculatorType: 'facadeInsulation', options: [
            { value: "Tam", detail: "Tüm cephelerde yeterli", score: 3 },
            { value: "Kısmi", detail: "Bazı cephelerde", score: 2 },
            { value: "Yok", detail: "Yalıtım yok", score: 1 }
          ]
        },
        {
          code: "ENV-E09", name: "Dış Cephe U Değeri", description: "Duvar ısı iletim katsayısı (W/m²K)", maxScore: 3, priority: "Orta", hasCalculatorInput: true, calculatorType: 'floorInsulation', options: [
            { value: "< 0.3", detail: "Mükemmel yalıtım", score: 3 },
            { value: "0.3-0.5", detail: "İyi yalıtım", score: 2 },
            { value: "> 0.5", detail: "Yetersiz yalıtım", score: 1 }
          ]
        },
        {
          code: "ENV-E10", name: "Çatı Yalıtım Durumu", description: "Çatının ısı yalıtım seviyesi", maxScore: 3, priority: "Orta", hasCalculatorInput: true, calculatorType: 'roofInsulation', options: [
            { value: "Tam", detail: "Yeterli kalınlıkta", score: 3 },
            { value: "Kısmi", detail: "Yetersiz kalınlık", score: 2 },
            { value: "Yok", detail: "Yalıtım yok", score: 1 }
          ]
        },
        {
          code: "ENV-E11", name: "Pencere Tipi", description: "Cam ve çerçeve özellikleri", maxScore: 4, priority: "Orta", hasCalculatorInput: true, calculatorType: 'windowType', options: [
            { value: "Üçlü Low-E", detail: "En verimli, U < 1.0", score: 4 },
            { value: "Çift Low-E", detail: "Verimli, U: 1.1-1.4", score: 3 },
            { value: "Çift Cam", detail: "Standart, U: 2.0-2.8", score: 2 },
            { value: "Tek Cam", detail: "Verimsiz, U > 5.0", score: 1 }
          ]
        },
        {
          code: "ENV-E12", name: "Pencere U Değeri", description: "Pencere ısı iletim katsayısı (W/m²K)", maxScore: 3, priority: "Düşük", hasCalculatorInput: true, calculatorType: 'windowUValue', options: [
            { value: "< 1.4", detail: "Yüksek performans", score: 3 },
            { value: "1.4-2.5", detail: "Orta performans", score: 2 },
            { value: "> 2.5", detail: "Düşük performans", score: 1 }
          ]
        },
        {
          code: "ENV-E13", name: "Aydınlatma Sistemi", description: "Aydınlatma teknolojisi ve kontrolü", maxScore: 4, priority: "Orta", hasCalculatorInput: true, calculatorType: 'lightingSystem', options: [
            { value: "LED + Akıllı Kontrol", detail: "En verimli sistem", score: 4 },
            { value: "LED", detail: "Verimli sistem", score: 3 },
            { value: "Floresan", detail: "Orta verimli", score: 2 },
            { value: "Akkor/Halojen", detail: "Verimsiz", score: 1 }
          ]
        }
      ],
      "2. Yenilenebilir Enerji": [
        {
          code: "ENV-R01", name: "Güneş Paneli (PV) Varlığı", description: "Fotovoltaik panel kurulumu", maxScore: 3, priority: "Yüksek", hasCalculatorInput: true, calculatorType: 'pvSystem', options: [
            { value: "Var - Aktif", detail: "Kurulu ve çalışıyor", score: 3 },
            { value: "Planlama", detail: "Kurulum planlanıyor", score: 2 },
            { value: "Yok", detail: "PV sistemi yok", score: 1 }
          ]
        },
        {
          code: "ENV-R02", name: "PV Kurulu Güç", description: "Toplam kurulu güneş paneli kapasitesi (kWp)", maxScore: 4, priority: "Orta", hasCalculatorInput: true, calculatorType: 'pvCapacity', options: [
            { value: "> 100 kWp", detail: "Büyük sistem", score: 4 },
            { value: "50-100 kWp", detail: "Orta sistem", score: 3 },
            { value: "10-50 kWp", detail: "Küçük sistem", score: 2 },
            { value: "< 10 kWp", detail: "Mikro sistem", score: 1 }
          ]
        },
        {
          code: "ENV-R03", name: "Yıllık PV Üretimi", description: "Yıllık güneş enerjisi üretimi (kWh)", maxScore: 4, priority: "Orta", hasCalculatorInput: true, calculatorType: 'pvProduction', options: [
            { value: "Tüketimin >%50", detail: "Yüksek katkı", score: 4 },
            { value: "Tüketimin %25-50", detail: "Orta katkı", score: 3 },
            { value: "Tüketimin %10-25", detail: "Düşük katkı", score: 2 },
            { value: "Tüketimin <%10", detail: "Minimal katkı", score: 1 }
          ]
        },
        { code: "ENV-R04", name: "Güneş Enerjili Sıcak Su Sistemi", description: "Güneş kolektörlü su ısıtma", maxScore: 2, priority: "Düşük", hasCalculatorInput: true, calculatorType: 'solarThermal', options: VAR_YOK },
        {
          code: "ENV-R05", name: "Isı Pompası Kullanımı", description: "Jeotermal veya hava kaynaklı ısı pompası", maxScore: 3, priority: "Orta", hasCalculatorInput: true, calculatorType: 'heatPump', options: [
            { value: "Jeotermal", detail: "En verimli sistem", score: 3 },
            { value: "Hava Kaynaklı", detail: "Verimli sistem", score: 2 },
            { value: "Yok", detail: "Isı pompası yok", score: 1 }
          ]
        },
        {
          code: "ENV-R06", name: "Yenilenebilir Enerji Oranı", description: "Toplam tüketimdeki yenilenebilir pay", maxScore: 5, priority: "Yüksek", hasCalculatorInput: true, calculatorType: 'renewableRatio', options: [
            { value: "%70-100", detail: "Mükemmel", score: 5 },
            { value: "%30-70", detail: "İyi", score: 4 },
            { value: "%10-30", detail: "Orta", score: 3 },
            { value: "%1-10", detail: "Düşük", score: 2 },
            { value: "%0", detail: "Yenilenebilir yok", score: 1 }
          ]
        }
      ],
      "3. Karbon Emisyonları": [
        {
          code: "ENV-C01", name: "Yıllık CO₂ Emisyonu", description: "Birim alan başına karbon yoğunluğu (kgCO₂/m²/yıl)", maxScore: 5, priority: "Yüksek", hasEmissionsInput: true, hasCalculatorInput: true, calculatorType: 'co2Emissions', options: [
            { value: "0-20", detail: "Düşük karbon", score: 5 },
            { value: "20-40", detail: "Orta-düşük", score: 4 },
            { value: "40-60", detail: "Orta", score: 3 },
            { value: "60-100", detail: "Yüksek", score: 2 },
            { value: "100+", detail: "Çok yüksek", score: 1 }
          ]
        },
        {
          code: "ENV-C02", name: "Kapsam 1 Emisyonları", description: "Doğrudan emisyonlar (yakıt tüketimi)", maxScore: 4, priority: "Yüksek", hasCalculatorInput: true, calculatorType: 'scope1Emissions', options: [
            { value: "Çok Düşük", detail: "< 5 kgCO₂/m²/yıl", score: 4 },
            { value: "Düşük", detail: "5-15 kgCO₂/m²/yıl", score: 3 },
            { value: "Orta", detail: "15-30 kgCO₂/m²/yıl", score: 2 },
            { value: "Yüksek", detail: "> 30 kgCO₂/m²/yıl", score: 1 }
          ]
        },
        {
          code: "ENV-C03", name: "Kapsam 2 Emisyonları", description: "Dolaylı emisyonlar (elektrik)", maxScore: 4, priority: "Yüksek", hasCalculatorInput: true, calculatorType: 'scope2Emissions', options: [
            { value: "Çok Düşük", detail: "< 10 kgCO₂/m²/yıl", score: 4 },
            { value: "Düşük", detail: "10-25 kgCO₂/m²/yıl", score: 3 },
            { value: "Orta", detail: "25-50 kgCO₂/m²/yıl", score: 2 },
            { value: "Yüksek", detail: "> 50 kgCO₂/m²/yıl", score: 1 }
          ]
        },
        {
          code: "ENV-C04", name: "Karbon Nötrlük Hedefi", description: "Net sıfır karbon hedef tarihi", maxScore: 3, priority: "Orta", hasCalculatorInput: true, calculatorType: 'carbonNeutrality', options: [
            { value: "2030 Öncesi", detail: "Agresif hedef", score: 3 },
            { value: "2030-2040", detail: "Orta vadeli hedef", score: 2 },
            { value: "Hedef Yok", detail: "Belirlenmemiş", score: 1 }
          ]
        },
        {
          code: "ENV-C05", name: "Karbon Dengeleme Programı", description: "Karbon kredi satın alımı", maxScore: 3, priority: "Düşük", options: [
            { value: "Tam", detail: "Tüm emisyonlar dengeleniyor", score: 3 },
            { value: "Kısmi", detail: "Kısmen dengeleniyor", score: 2 },
            { value: "Yok", detail: "Dengeleme yok", score: 1 }
          ]
        }
      ],
      "4. Su Yönetimi": [
        {
          code: "ENV-W01", name: "Yıllık Su Tüketimi", description: "Birim alan başına su tüketimi (L/m²/yıl)", maxScore: 5, priority: "Yüksek", hasWaterInput: true, options: [
            { value: "0-300", detail: "Mükemmel", score: 5 },
            { value: "300-600", detail: "İyi", score: 4 },
            { value: "600-1000", detail: "Orta", score: 3 },
            { value: "1000-2000", detail: "Düşük", score: 2 },
            { value: "2000+", detail: "Çok düşük", score: 1 }
          ]
        },
        {
          code: "ENV-W02", name: "Birim Alan Su Tüketimi", description: "m² başına yıllık su kullanımı", maxScore: 4, priority: "Yüksek", options: [
            { value: "< 0.5 m³/m²", detail: "Çok verimli", score: 4 },
            { value: "0.5-1.0 m³/m²", detail: "Verimli", score: 3 },
            { value: "1.0-2.0 m³/m²", detail: "Orta", score: 2 },
            { value: "> 2.0 m³/m²", detail: "Verimsiz", score: 1 }
          ]
        },
        {
          code: "ENV-W03", name: "Su Tasarruflu Armatür", description: "Düşük akışlı armatür kullanımı", maxScore: 3, priority: "Orta", options: [
            { value: "Tam", detail: "Tüm binada mevcut", score: 3 },
            { value: "Kısmi", detail: "Bazı alanlarda", score: 2 },
            { value: "Yok", detail: "Standart armatürler", score: 1 }
          ]
        },
        {
          code: "ENV-W04", name: "Yağmur Suyu Toplama Sistemi", description: "Yağmur suyu hasadı", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Çoklu kullanım alanı", score: 3 },
            { value: "Temel", detail: "Sadece bahçe sulama", score: 2 },
            { value: "Yok", detail: "Sistem yok", score: 1 }
          ]
        },
        {
          code: "ENV-W05", name: "Gri Su Geri Dönüşüm Sistemi", description: "Kullanılmış suyun arıtılıp yeniden kullanımı", maxScore: 3, priority: "Düşük", options: [
            { value: "Var", detail: "Sistem mevcut", score: 3 },
            { value: "Planlama", detail: "Planlanıyor", score: 2 },
            { value: "Yok", detail: "Sistem yok", score: 1 }
          ]
        },
        { code: "ENV-W06", name: "Akıllı Sulama Sistemi", description: "Otomatik/sensörlü sulama", maxScore: 2, priority: "Düşük", options: VAR_YOK }
      ],
      "5. Atık Yönetimi": [
        {
          code: "ENV-A01", name: "Atık Ayrıştırma Altyapısı", description: "Geri dönüşüm için atık ayrıştırma", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "4+ kategori ayrıştırma", score: 3 },
            { value: "Temel", detail: "2-3 kategori", score: 2 },
            { value: "Yok", detail: "Ayrıştırma yok", score: 1 }
          ]
        },
        {
          code: "ENV-A02", name: "Geri Dönüşüm Oranı", description: "Toplam atığın geri dönüşüm yüzdesi", maxScore: 4, priority: "Yüksek", options: [
            { value: "%70+", detail: "Mükemmel", score: 4 },
            { value: "%50-70", detail: "İyi", score: 3 },
            { value: "%30-50", detail: "Orta", score: 2 },
            { value: "<%30", detail: "Düşük", score: 1 }
          ]
        },
        { code: "ENV-A03", name: "Organik Atık Kompostlama", description: "Organik atıkların kompostlanması", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        {
          code: "ENV-A04", name: "Tehlikeli Atık Yönetimi", description: "Tehlikeli atıkların uygun bertarafı", maxScore: 3, priority: "Yüksek", options: [
            { value: "Tam Uygun", detail: "TABS kaydı ve lisanslı bertaraf", score: 3 },
            { value: "Kısmen", detail: "Bazı eksiklikler var", score: 2 },
            { value: "Uygun Değil", detail: "Düzensiz yönetim", score: 1 }
          ]
        }
      ],
      "6. Arazi ve Çevre Kalitesi": [
        { code: "ENV-L01", name: "Faz 1 Çevresel Değerlendirme", description: "Çevresel durum tespiti raporu", maxScore: 3, requiresDocument: true, documentLabel: "Faz 1 ESA Raporu", priority: "Yüksek", options: BELGE_DURUMU },
        { code: "ENV-L02", name: "Faz 2 Çevresel Değerlendirme", description: "Detaylı kirlilik araştırması", maxScore: 3, requiresDocument: true, documentLabel: "Faz 2 ESA Raporu", priority: "Yüksek", options: BELGE_DURUMU },
        { code: "ENV-L03", name: "Toprak Kirliliği Durumu", description: "Toprak kontaminasyonu seviyesi", maxScore: 4, priority: "Yüksek", options: RISK_SEVIYESI },
        { code: "ENV-L04", name: "Yeraltı Suyu Kirliliği", description: "Yeraltı suyu kontaminasyonu", maxScore: 4, priority: "Yüksek", options: RISK_SEVIYESI },
        {
          code: "ENV-L05", name: "Asbest Varlığı", description: "Binada asbest içeren malzeme", maxScore: 3, priority: "Yüksek", options: [
            { value: "Yok", detail: "Asbest bulunmuyor", score: 3 },
            { value: "Var-Kontrol Altında", detail: "Var ama yönetiliyor", score: 2 },
            { value: "Var-Riskli", detail: "Acil müdahale gerekli", score: 1 }
          ]
        },
        {
          code: "ENV-L06", name: "Eski Sanayi Kullanımı", description: "Arazinin geçmiş endüstriyel kullanımı", maxScore: 3, priority: "Orta", options: [
            { value: "Yok", detail: "Sanayi geçmişi yok", score: 3 },
            { value: "Var-Temizlenmiş", detail: "Remedyasyon yapılmış", score: 2 },
            { value: "Var-Risk", detail: "Potansiyel kirlilik riski", score: 1 }
          ]
        },
        {
          code: "ENV-L07", name: "Yeraltı Depolama Tankı", description: "UST varlığı ve durumu", maxScore: 3, priority: "Orta", options: [
            { value: "Yok", detail: "UST bulunmuyor", score: 3 },
            { value: "Var-Uygun", detail: "Var ve uygun durumda", score: 2 },
            { value: "Var-Risk", detail: "Sızıntı riski var", score: 1 }
          ]
        },
        {
          code: "ENV-L08", name: "Yeşil Alan Oranı", description: "Parsel içi yeşil alan yüzdesi", maxScore: 4, priority: "Orta", options: [
            { value: ">%30", detail: "Yüksek yeşil oran", score: 4 },
            { value: "%15-30", detail: "Orta yeşil oran", score: 3 },
            { value: "%5-15", detail: "Düşük yeşil oran", score: 2 },
            { value: "<%5", detail: "Minimum yeşil alan", score: 1 }
          ]
        },
        {
          code: "ENV-L09", name: "Biyoçeşitlilik Değeri", description: "Ekolojik değer ve habitat", maxScore: 3, priority: "Düşük", options: [
            { value: "Yüksek", detail: "Önemli habitat alanı", score: 3 },
            { value: "Orta", detail: "Orta düzey ekolojik değer", score: 2 },
            { value: "Düşük", detail: "Minimal biyoçeşitlilik", score: 1 }
          ]
        }
      ],
      "7. Fiziksel İklim Riskleri": [
        { code: "ENV-P01", name: "Sel/Taşkın Riski", description: "Taşkın bölgesinde olma durumu", maxScore: 4, priority: "Yüksek", hasCalculatorInput: true, calculatorType: 'floodRisk', options: RISK_SEVIYESI },
        {
          code: "ENV-P02", name: "Sel Sigortası Durumu", description: "Sel sigortası kapsamı", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Tam teminatlı", score: 3 },
            { value: "Kısmi", detail: "Sınırlı teminat", score: 2 },
            { value: "Yok", detail: "Sigorta yok", score: 1 }
          ]
        },
        { code: "ENV-P03", name: "Yangın Riski", description: "Orman/arazi yangını riski", maxScore: 4, priority: "Orta", options: RISK_SEVIYESI },
        { code: "ENV-P04", name: "Aşırı Sıcaklık Riski", description: "Isı dalgası ve aşırı sıcaklık etkisi", maxScore: 4, priority: "Orta", options: RISK_SEVIYESI },
        { code: "ENV-P05", name: "Fırtına/Hortum Riski", description: "Şiddetli hava olayları riski", maxScore: 4, priority: "Düşük", options: RISK_SEVIYESI },
        { code: "ENV-P06", name: "Deniz Seviyesi Yükselme Riski", description: "Kıyı bölgelerinde su basması riski", maxScore: 4, priority: "Orta", options: RISK_SEVIYESI },
        { code: "ENV-P07", name: "Kuraklık Riski", description: "Su kıtlığı ve kuraklık etkisi", maxScore: 4, priority: "Orta", options: RISK_SEVIYESI },
        { code: "ENV-P08", name: "Heyelan/Toprak Kayması Riski", description: "Zemin stabilitesi riski", maxScore: 4, priority: "Yüksek", options: RISK_SEVIYESI },
        {
          code: "ENV-P09", name: "Deprem Riski", description: "Sismik tehlike bölgesi", maxScore: 4, priority: "Yüksek", options: [
            { value: "Düşük Riskli Bölge", detail: "5. derece deprem bölgesi", score: 4 },
            { value: "Orta Riskli Bölge", detail: "3-4. derece bölge", score: 3 },
            { value: "Yüksek Riskli Bölge", detail: "2. derece bölge", score: 2 },
            { value: "Çok Yüksek Riskli", detail: "1. derece bölge", score: 1 }
          ]
        }
      ],
      "8. Geçiş Riskleri": [
        { code: "ENV-T01", name: "Karbon Fiyatlandırma Maruziyeti", description: "Karbon vergisi/ETS etkisi", maxScore: 4, priority: "Yüksek", options: RISK_SEVIYESI },
        {
          code: "ENV-T02", name: "nZEB Uyum Durumu", description: "Yakın sıfır enerji bina uyumu", maxScore: 4, priority: "Yüksek", options: [
            { value: "Uyumlu", detail: "nZEB gereksinimlerini karşılıyor", score: 4 },
            { value: "Yakın", detail: "Küçük iyileştirmelerle uyumlu olabilir", score: 3 },
            { value: "Orta", detail: "Önemli yatırım gerekli", score: 2 },
            { value: "Uzak", detail: "Büyük dönüşüm gerekli", score: 1 }
          ]
        },
        {
          code: "ENV-T03", name: "Enerji Verimliliği Retrofit Maliyeti", description: "Enerji iyileştirme yatırım ihtiyacı", maxScore: 4, priority: "Orta", options: [
            { value: "Düşük", detail: "< 50 €/m²", score: 4 },
            { value: "Orta", detail: "50-150 €/m²", score: 3 },
            { value: "Yüksek", detail: "150-300 €/m²", score: 2 },
            { value: "Çok Yüksek", detail: "> 300 €/m²", score: 1 }
          ]
        },
        {
          code: "ENV-T04", name: "Fosil Yakıt Bağımlılığı", description: "Fosil yakıt kaynaklı enerji oranı", maxScore: 4, priority: "Orta", options: [
            { value: "<%20", detail: "Düşük bağımlılık", score: 4 },
            { value: "%20-50", detail: "Orta bağımlılık", score: 3 },
            { value: "%50-80", detail: "Yüksek bağımlılık", score: 2 },
            { value: ">%80", detail: "Çok yüksek bağımlılık", score: 1 }
          ]
        },
        { code: "ENV-T05", name: "Stranded Asset Riski", description: "Varlık değer kaybı riski", maxScore: 4, priority: "Yüksek", options: RISK_SEVIYESI },
        { code: "ENV-T06", name: "Düzenleyici Uyum Riski", description: "Gelecek mevzuat uyum riski", maxScore: 4, priority: "Orta", options: RISK_SEVIYESI }
      ],
      "9. Yeşil Bina Sertifikaları": [
        {
          code: "ENV-S01", name: "LEED Sertifikası", description: "Uluslararası yeşil bina sertifikası", maxScore: 5, requiresDocument: true, documentLabel: "LEED Sertifikası", priority: "Yüksek", options: [
            { value: "Platinum", detail: "80+ puan", score: 5 },
            { value: "Gold", detail: "60-79 puan", score: 4 },
            { value: "Silver", detail: "50-59 puan", score: 3 },
            { value: "Certified", detail: "40-49 puan", score: 2 },
            { value: "Yok", detail: "Sertifika yok", score: 1 }
          ]
        },
        {
          code: "ENV-S02", name: "BREEAM Sertifikası", description: "İngiliz yeşil bina standardı", maxScore: 5, requiresDocument: true, documentLabel: "BREEAM Sertifikası", priority: "Yüksek", options: [
            { value: "Outstanding", detail: ">85%", score: 5 },
            { value: "Excellent", detail: "70-84%", score: 4 },
            { value: "Very Good", detail: "55-69%", score: 3 },
            { value: "Good", detail: "45-54%", score: 2 },
            { value: "Yok", detail: "Sertifika yok", score: 1 }
          ]
        },
        {
          code: "ENV-S03", name: "ÇEDBİK Yeşil Bina Sertifikası", description: "Türk yeşil bina sertifikası", maxScore: 4, requiresDocument: true, documentLabel: "ÇEDBİK Sertifikası", priority: "Orta", options: [
            { value: "Platinum", detail: "En yüksek seviye", score: 4 },
            { value: "Gold", detail: "Yüksek seviye", score: 3 },
            { value: "Silver", detail: "Orta seviye", score: 2 },
            { value: "Yok", detail: "Sertifika yok", score: 1 }
          ]
        },
        {
          code: "ENV-S04", name: "EDGE Sertifikası", description: "IFC yeşil bina sertifikası", maxScore: 3, requiresDocument: true, documentLabel: "EDGE Sertifikası", priority: "Orta", options: [
            { value: "EDGE Advanced", detail: "Sıfır karbon", score: 3 },
            { value: "EDGE", detail: "%20+ tasarruf", score: 2 },
            { value: "Yok", detail: "Sertifika yok", score: 1 }
          ]
        },
        { code: "ENV-S05", name: "Sertifika Geçerlilik Tarihi", description: "Mevcut sertifikanın geçerlilik durumu", maxScore: 3, priority: "Orta", options: BELGE_DURUMU },
        {
          code: "ENV-S06", name: "WELL Sertifikası", description: "Sağlık odaklı bina sertifikası", maxScore: 4, requiresDocument: true, documentLabel: "WELL Sertifikası", priority: "Orta", options: [
            { value: "Platinum", detail: "En yüksek seviye", score: 4 },
            { value: "Gold", detail: "Yüksek seviye", score: 3 },
            { value: "Silver", detail: "Orta seviye", score: 2 },
            { value: "Yok", detail: "Sertifika yok", score: 1 }
          ]
        }
      ],
      "10. Yapı Malzemeleri": [
        {
          code: "ENV-M01", name: "Geri Dönüştürülmüş Malzeme Oranı", description: "Yapıda kullanılan geri dönüşümlü malzeme", maxScore: 3, priority: "Düşük", options: [
            { value: ">%20", detail: "Yüksek oran", score: 3 },
            { value: "%10-20", detail: "Orta oran", score: 2 },
            { value: "<%10", detail: "Düşük oran", score: 1 }
          ]
        },
        {
          code: "ENV-M02", name: "Düşük VOC Malzeme Kullanımı", description: "Düşük emisyonlu boya/kaplama", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Tüm binada düşük VOC", score: 3 },
            { value: "Kısmi", detail: "Bazı alanlarda", score: 2 },
            { value: "Yok", detail: "Standart malzemeler", score: 1 }
          ]
        },
        {
          code: "ENV-M03", name: "Yerel Kaynaklı Malzeme Oranı", description: "500km içinden temin edilen malzeme", maxScore: 3, priority: "Düşük", options: [
            { value: ">%50", detail: "Yüksek yerel oran", score: 3 },
            { value: "%20-50", detail: "Orta yerel oran", score: 2 },
            { value: "<%20", detail: "Düşük yerel oran", score: 1 }
          ]
        },
        { code: "ENV-M04", name: "FSC Sertifikalı Ahşap", description: "Sürdürülebilir ormancılık sertifikalı", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        { code: "ENV-M05", name: "Yaşam Döngüsü Değerlendirmesi (LCA)", description: "Malzeme yaşam döngüsü analizi", maxScore: 2, requiresDocument: true, documentLabel: "LCA Raporu", priority: "Düşük", options: VAR_YOK }
      ],
      "11. Ulaşım Erişilebilirliği": [
        { code: "ENV-U01", name: "Toplu Taşıma Erişimi", description: "En yakın toplu taşıma durağına mesafe", maxScore: 4, hasPublicTransportInput: true, priority: "Yüksek", options: MESAFE },
        {
          code: "ENV-U02", name: "Toplu Taşıma Skoru", description: "Çevredeki toplu taşıma kalitesi", maxScore: 4, priority: "Orta", options: [
            { value: "Mükemmel", detail: "Çoklu hat ve mod", score: 4 },
            { value: "İyi", detail: "Düzenli servisler", score: 3 },
            { value: "Orta", detail: "Sınırlı seçenek", score: 2 },
            { value: "Zayıf", detail: "Minimal erişim", score: 1 }
          ]
        },
        {
          code: "ENV-U03", name: "Bisiklet Park Alanı", description: "Güvenli bisiklet park kapasitesi", maxScore: 3, priority: "Düşük", options: [
            { value: "Kapsamlı", detail: "Kapalı + duş + tamir", score: 3 },
            { value: "Temel", detail: "Güvenli park alanı", score: 2 },
            { value: "Yok", detail: "Bisiklet parkı yok", score: 1 }
          ]
        },
        {
          code: "ENV-U04", name: "EV Şarj İstasyonu Sayısı", description: "Elektrikli araç şarj noktaları", maxScore: 4, hasEvChargingInput: true, priority: "Yüksek", options: [
            { value: ">%10", detail: "Park yerinin >%10'u", score: 4 },
            { value: "%5-10", detail: "Park yerinin %5-10'u", score: 3 },
            { value: "%1-5", detail: "1-5 şarj noktası", score: 2 },
            { value: "Yok", detail: "Şarj istasyonu yok", score: 1 }
          ]
        },
        {
          code: "ENV-U05", name: "EV Şarj Altyapı Hazırlığı", description: "Gelecek şarj noktaları için altyapı", maxScore: 3, priority: "Orta", options: [
            { value: "Hazır", detail: "Tüm parkta altyapı var", score: 3 },
            { value: "Kısmi", detail: "Bazı alanlarda altyapı", score: 2 },
            { value: "Yok", detail: "Altyapı hazırlığı yok", score: 1 }
          ]
        },
        {
          code: "ENV-U06", name: "Yürünebilirlik Skoru", description: "Çevredeki yaya erişilebilirliği", maxScore: 4, priority: "Orta", options: [
            { value: "90-100", detail: "Walker's Paradise", score: 4 },
            { value: "70-89", detail: "Very Walkable", score: 3 },
            { value: "50-69", detail: "Somewhat Walkable", score: 2 },
            { value: "<50", detail: "Car-Dependent", score: 1 }
          ]
        }
      ],
      "12. Akıllı Bina Sistemleri": [
        {
          code: "ENV-B01", name: "Bina Otomasyon Sistemi (BMS)", description: "Merkezi bina yönetim sistemi", maxScore: 4, priority: "Yüksek", options: [
            { value: "Gelişmiş", detail: "AI destekli tam entegrasyon", score: 4 },
            { value: "Standart", detail: "Temel BMS mevcut", score: 3 },
            { value: "Kısmi", detail: "Bazı sistemler kontrollü", score: 2 },
            { value: "Yok", detail: "BMS yok", score: 1 }
          ]
        },
        {
          code: "ENV-B02", name: "Enerji İzleme Sistemi", description: "Gerçek zamanlı enerji takibi", maxScore: 4, priority: "Yüksek", options: [
            { value: "Gelişmiş", detail: "Alt sayaç + analitik", score: 4 },
            { value: "Standart", detail: "Ana sayaç izleme", score: 3 },
            { value: "Temel", detail: "Manuel takip", score: 2 },
            { value: "Yok", detail: "İzleme yok", score: 1 }
          ]
        },
        {
          code: "ENV-B03", name: "Akıllı Sayaç Altyapısı", description: "Dijital sayaç ve uzaktan okuma", maxScore: 3, priority: "Orta", options: [
            { value: "Tam", detail: "Tüm sayaçlar akıllı", score: 3 },
            { value: "Kısmi", detail: "Ana sayaçlar akıllı", score: 2 },
            { value: "Yok", detail: "Konvansiyonel sayaçlar", score: 1 }
          ]
        },
        {
          code: "ENV-B04", name: "IoT Sensör Entegrasyonu", description: "Bağlı sensör ağı", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Çoklu sensör tipi", score: 3 },
            { value: "Temel", detail: "Sıcaklık/nem sensörleri", score: 2 },
            { value: "Yok", detail: "IoT sensör yok", score: 1 }
          ]
        },
        {
          code: "ENV-B05", name: "Talep Yönetimi Kapasitesi", description: "Pik yük yönetimi ve esneklik", maxScore: 3, priority: "Düşük", options: [
            { value: "Var", detail: "Aktif talep yönetimi", score: 3 },
            { value: "Potansiyel", detail: "Altyapı mevcut", score: 2 },
            { value: "Yok", detail: "Talep yönetimi yok", score: 1 }
          ]
        }
      ]
    }
  },
  "SOSYAL": {
    icon: "👥",
    color: "#8b5cf6",
    categories: {
      "1. Sağlık ve Güvenlik": [
        { code: "SOC-HS01", name: "İş Sağlığı ve Güvenliği Belgesi", description: "İSG uygunluk belgeleri", maxScore: 3, requiresDocument: true, documentLabel: "İSG Belgeleri", priority: "Yüksek", options: BELGE_DURUMU },
        { code: "SOC-HS02", name: "Yangın Güvenlik Raporu", description: "Yangın güvenlik değerlendirmesi", maxScore: 3, requiresDocument: true, documentLabel: "Yangın Güvenlik Raporu", priority: "Yüksek", options: BELGE_DURUMU },
        { code: "SOC-HS03", name: "Acil Çıkış Yeterliliği", description: "Acil çıkış sayısı ve erişilebilirliği", maxScore: 4, priority: "Yüksek", options: UYGUNLUK },
        { code: "SOC-HS04", name: "Yangın Algılama Sistemi", description: "Duman/ısı dedektörleri", maxScore: 4, priority: "Yüksek", options: KAPSAMLI },
        { code: "SOC-HS05", name: "Yangın Söndürme Sistemi", description: "Sprinkler ve söndürme ekipmanları", maxScore: 4, priority: "Yüksek", options: KAPSAMLI },
        {
          code: "SOC-HS06", name: "İç Hava Kalitesi Ölçümü", description: "İç ortam hava kalitesi izleme", maxScore: 4, priority: "Orta", options: [
            { value: "Sürekli İzleme", detail: "IoT sensörlerle anlık takip", score: 4 },
            { value: "Periyodik", detail: "Düzenli ölçüm", score: 3 },
            { value: "Tek Seferlik", detail: "Yıllık ölçüm", score: 2 },
            { value: "Yok", detail: "Ölçüm yapılmıyor", score: 1 }
          ]
        },
        {
          code: "SOC-HS07", name: "CO2 Seviyesi", description: "İç ortam CO2 konsantrasyonu", maxScore: 4, priority: "Orta", options: [
            { value: "<800 ppm", detail: "Mükemmel hava kalitesi", score: 4 },
            { value: "800-1000 ppm", detail: "İyi hava kalitesi", score: 3 },
            { value: "1000-1500 ppm", detail: "Kabul edilebilir", score: 2 },
            { value: ">1500 ppm", detail: "Yetersiz havalandırma", score: 1 }
          ]
        },
        { code: "SOC-HS08", name: "Su Kalitesi Testi", description: "İçme suyu kalite kontrolü", maxScore: 3, requiresDocument: true, documentLabel: "Laboratuvar Raporu", priority: "Orta", options: BELGE_DURUMU },
        { code: "SOC-HS09", name: "Radon Ölçümü", description: "Radon gazı seviyesi testi", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        { code: "SOC-HS10", name: "Elektrik Tesisatı Uygunluğu", description: "Elektrik periyodik kontrol", maxScore: 3, requiresDocument: true, documentLabel: "Periyodik Kontrol Raporu", priority: "Yüksek", options: BELGE_DURUMU }
      ],
      "2. Erişilebilirlik": [
        { code: "SOC-AC01", name: "Engelli Erişim Uygunluğu", description: "Genel erişilebilirlik değerlendirmesi", maxScore: 4, priority: "Yüksek", options: UYGUNLUK },
        { code: "SOC-AC02", name: "Rampa Varlığı", description: "Engelli rampası", maxScore: 2, priority: "Yüksek", options: VAR_YOK },
        { code: "SOC-AC03", name: "Engelli Asansörü", description: "Tekerlekli sandalye uyumlu asansör", maxScore: 2, priority: "Yüksek", options: VAR_YOK },
        { code: "SOC-AC04", name: "Engelli WC", description: "Engelli tuvaleti", maxScore: 2, priority: "Yüksek", options: VAR_YOK },
        { code: "SOC-AC05", name: "Görme Engelli Yönlendirmesi", description: "Kabartmalı zemin ve braille", maxScore: 2, priority: "Orta", options: VAR_YOK },
        { code: "SOC-AC06", name: "Engelli Otopark", description: "Engelli park yeri", maxScore: 2, priority: "Orta", options: VAR_YOK },
        { code: "SOC-AC07", name: "Evrensel Tasarım Uyumu", description: "Herkes için tasarım ilkeleri", maxScore: 4, priority: "Düşük", options: UYGUNLUK },
        { code: "SOC-AC08", name: "İşitme Engelli Alarm Sistemi", description: "Görsel alarm sistemi", maxScore: 2, priority: "Düşük", options: VAR_YOK }
      ],
      "3. Kullanıcı Konforu": [
        {
          code: "SOC-CF01", name: "Doğal Aydınlatma Oranı", description: "Gün ışığından yararlanan alan", maxScore: 4, priority: "Orta", options: [
            { value: ">%75", detail: "Mükemmel gün ışığı", score: 4 },
            { value: "%50-75", detail: "İyi gün ışığı", score: 3 },
            { value: "%25-50", detail: "Orta gün ışığı", score: 2 },
            { value: "<%25", detail: "Yetersiz gün ışığı", score: 1 }
          ]
        },
        {
          code: "SOC-CF02", name: "Aydınlatma Seviyesi", description: "Çalışma alanı aydınlık düzeyi", maxScore: 3, priority: "Orta", options: [
            { value: "Optimum", detail: "500-750 lux", score: 3 },
            { value: "Yeterli", detail: "300-500 lux", score: 2 },
            { value: "Yetersiz", detail: "<300 lux", score: 1 }
          ]
        },
        {
          code: "SOC-CF03", name: "Termal Konfor", description: "Sıcaklık ve nem kontrolü", maxScore: 4, priority: "Orta", options: [
            { value: "Akıllı", detail: "Bireysel kontrol + AI", score: 4 },
            { value: "Zonlu", detail: "Bölgesel kontrol", score: 3 },
            { value: "Merkezi", detail: "Merkezi sistem", score: 2 },
            { value: "Yok", detail: "Kontrol yok", score: 1 }
          ]
        },
        { code: "SOC-CF04", name: "Bireysel İklim Kontrolü", description: "Kişisel sıcaklık ayarı imkanı", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        {
          code: "SOC-CF05", name: "Akustik Performans", description: "Ses yalıtımı ve akustik konfor", maxScore: 3, priority: "Düşük", options: [
            { value: "İyi", detail: "<35 dB arka plan", score: 3 },
            { value: "Orta", detail: "35-45 dB", score: 2 },
            { value: "Zayıf", detail: ">45 dB", score: 1 }
          ]
        },
        {
          code: "SOC-CF06", name: "İç Ortam Gürültü Seviyesi", description: "Ortam gürültü ölçümü", maxScore: 3, priority: "Düşük", options: [
            { value: "<40 dB", detail: "Sessiz ortam", score: 3 },
            { value: "40-55 dB", detail: "Normal ortam", score: 2 },
            { value: ">55 dB", detail: "Gürültülü ortam", score: 1 }
          ]
        },
        {
          code: "SOC-CF07", name: "Havalandırma Oranı", description: "Kişi başı taze hava miktarı", maxScore: 3, priority: "Orta", options: [
            { value: ">10 L/s/kişi", detail: "Yüksek havalandırma", score: 3 },
            { value: "7-10 L/s/kişi", detail: "Standart", score: 2 },
            { value: "<7 L/s/kişi", detail: "Yetersiz", score: 1 }
          ]
        },
        { code: "SOC-CF08", name: "Dış Manzara Erişimi", description: "Çalışma alanlarından dış görüş", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        { code: "SOC-CF09", name: "Yeşil Alan/Bitki Varlığı (İç)", description: "İç mekan bitkilendirme", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        {
          code: "SOC-CF10", name: "Alan Standardı (m²/kişi)", description: "Kişi başı alan", maxScore: 4, priority: "Orta", options: [
            { value: ">15 m²", detail: "Geniş alan", score: 4 },
            { value: "10-15 m²", detail: "Yeterli alan", score: 3 },
            { value: "7-10 m²", detail: "Minimum alan", score: 2 },
            { value: "<7 m²", detail: "Yetersiz alan", score: 1 }
          ]
        }
      ],
      "4. Çalışan Hakları ve İş Gücü": [
        { code: "SOC-LB01", name: "Tedarikçi İş Gücü Standardı", description: "Tedarikçi çalışan hakları uyumu", maxScore: 4, priority: "Yüksek", options: UYGUNLUK },
        {
          code: "SOC-LB02", name: "İnşaat İşçileri Hakları Uyumu", description: "İnşaat sürecinde işçi hakları", maxScore: 3, priority: "Orta", options: [
            { value: "Tam Uyum", detail: "Tüm standartlara uygun", score: 3 },
            { value: "Kısmi", detail: "Bazı eksiklikler var", score: 2 },
            { value: "Uyumsuz", detail: "Ciddi eksiklikler", score: 1 }
          ]
        },
        {
          code: "SOC-LB03", name: "İş Kazası Oranı", description: "Yıllık iş kazası istatistikleri", maxScore: 4, priority: "Orta", options: [
            { value: "Sıfır", detail: "Kaza yaşanmadı", score: 4 },
            { value: "Düşük", detail: "<1 kaza/100 çalışan", score: 3 },
            { value: "Orta", detail: "1-3 kaza/100 çalışan", score: 2 },
            { value: "Yüksek", detail: ">3 kaza/100 çalışan", score: 1 }
          ]
        },
        {
          code: "SOC-LB04", name: "Çocuk İşçi Politikası", description: "Çocuk işçi çalıştırılmama politikası", maxScore: 3, priority: "Yüksek", options: [
            { value: "Var", detail: "Politika mevcut ve uygulanıyor", score: 3 },
            { value: "Kısmi", detail: "Politika var ama izleme zayıf", score: 2 },
            { value: "Yok", detail: "Politika yok", score: 1 }
          ]
        },
        {
          code: "SOC-LB05", name: "Zorla Çalıştırma Politikası", description: "Zorla çalıştırma önleme politikası", maxScore: 3, priority: "Orta", options: [
            { value: "Var", detail: "Politika mevcut", score: 3 },
            { value: "Kısmi", detail: "Politika geliştirilmekte", score: 2 },
            { value: "Yok", detail: "Politika yok", score: 1 }
          ]
        },
        {
          code: "SOC-LB06", name: "SGK Uyumu", description: "Sosyal güvenlik uyumu", maxScore: 3, priority: "Orta", options: [
            { value: "Tam Uyum", detail: "Tüm çalışanlar kayıtlı", score: 3 },
            { value: "Kısmi", detail: "Bazı eksiklikler", score: 2 },
            { value: "Uyumsuz", detail: "Ciddi eksiklikler", score: 1 }
          ]
        },
        { code: "SOC-LB07", name: "Ayrımcılık Önleme Politikası", description: "Eşitlik ve çeşitlilik politikası", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        {
          code: "SOC-LB08", name: "Yerel İstihdam Oranı", description: "Yerel iş gücü kullanımı", maxScore: 3, priority: "Orta", options: [
            { value: ">%80", detail: "Yüksek yerel istihdam", score: 3 },
            { value: "%50-80", detail: "Orta yerel istihdam", score: 2 },
            { value: "<%50", detail: "Düşük yerel istihdam", score: 1 }
          ]
        }
      ],
      "5. Toplum Etkisi": [
        {
          code: "SOC-CM01", name: "Toplum Danışması", description: "Yerel halk ile iletişim", maxScore: 3, priority: "Orta", options: [
            { value: "Düzenli", detail: "Sürekli iletişim", score: 3 },
            { value: "Arada", detail: "Periyodik iletişim", score: 2 },
            { value: "Yok", detail: "İletişim yok", score: 1 }
          ]
        },
        {
          code: "SOC-CM02", name: "Sosyal Katkı Programları", description: "Topluma katkı faaliyetleri", maxScore: 3, priority: "Orta", options: [
            { value: "Aktif", detail: "Düzenli programlar", score: 3 },
            { value: "Arada", detail: "Zaman zaman", score: 2 },
            { value: "Yok", detail: "Program yok", score: 1 }
          ]
        },
        {
          code: "SOC-CM03", name: "Kültürel Miras Etkisi", description: "Tarihi/kültürel alan etkisi", maxScore: 3, priority: "Düşük", options: [
            { value: "Olumlu", detail: "Koruma/restorasyon", score: 3 },
            { value: "Nötr", detail: "Etki yok", score: 2 },
            { value: "Olumsuz", detail: "Zarar riski", score: 1 }
          ]
        },
        {
          code: "SOC-CM04", name: "Çevresel Uyum", description: "Çevre ile mimari uyum", maxScore: 3, priority: "Düşük", options: [
            { value: "İyi", detail: "Çevre ile uyumlu", score: 3 },
            { value: "Orta", detail: "Kısmen uyumlu", score: 2 },
            { value: "Zayıf", detail: "Uyumsuz", score: 1 }
          ]
        },
        {
          code: "SOC-CM05", name: "Komşu Etkisi (Gürültü)", description: "Çevreye gürültü etkisi", maxScore: 3, priority: "Düşük", options: [
            { value: "Minimal", detail: "Gürültü etkisi yok", score: 3 },
            { value: "Kontrollü", detail: "Yönetilebilir düzeyde", score: 2 },
            { value: "Yüksek", detail: "Ciddi gürültü sorunu", score: 1 }
          ]
        },
        {
          code: "SOC-CM06", name: "Trafik Etkisi", description: "Çevreye trafik yükü", maxScore: 3, priority: "Düşük", options: [
            { value: "Minimal", detail: "Düşük trafik etkisi", score: 3 },
            { value: "Orta", detail: "Yönetilebilir trafik", score: 2 },
            { value: "Yüksek", detail: "Ciddi trafik sorunu", score: 1 }
          ]
        },
        {
          code: "SOC-CM07", name: "Yerel Tedarik Oranı", description: "Yerel tedarikçi kullanımı", maxScore: 3, priority: "Düşük", options: [
            { value: ">%50", detail: "Yüksek yerel tedarik", score: 3 },
            { value: "%25-50", detail: "Orta yerel tedarik", score: 2 },
            { value: "<%25", detail: "Düşük yerel tedarik", score: 1 }
          ]
        }
      ],
      "6. Kiracı İlişkileri": [
        {
          code: "SOC-TN01", name: "Kiracı Memnuniyet Anketi", description: "Düzenli memnuniyet ölçümü", maxScore: 4, priority: "Yüksek", options: [
            { value: ">%85", detail: "Çok yüksek memnuniyet", score: 4 },
            { value: "%70-85", detail: "Yüksek memnuniyet", score: 3 },
            { value: "%50-70", detail: "Orta memnuniyet", score: 2 },
            { value: "<%50", detail: "Düşük memnuniyet", score: 1 }
          ]
        },
        {
          code: "SOC-TN02", name: "Kiracı Devir Oranı", description: "Yıllık kiracı değişim oranı", maxScore: 4, priority: "Yüksek", options: [
            { value: "<%10", detail: "Çok düşük devir", score: 4 },
            { value: "%10-20", detail: "Düşük devir", score: 3 },
            { value: "%20-30", detail: "Orta devir", score: 2 },
            { value: ">%30", detail: "Yüksek devir", score: 1 }
          ]
        },
        {
          code: "SOC-TN03", name: "Kiracı İletişim Kanalları", description: "Kiracı ile iletişim yolları", maxScore: 3, priority: "Orta", options: [
            { value: "Çoklu Kanal", detail: "Portal + App + Telefon", score: 3 },
            { value: "Temel", detail: "E-posta + Telefon", score: 2 },
            { value: "Sınırlı", detail: "Sadece telefon", score: 1 }
          ]
        },
        {
          code: "SOC-TN04", name: "Yeşil Kira Sözleşmesi", description: "Sürdürülebilirlik hükümlü kira", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Detaylı ESG hükümleri", score: 3 },
            { value: "Temel", detail: "Bazı ESG hükümleri", score: 2 },
            { value: "Yok", detail: "Standart sözleşme", score: 1 }
          ]
        },
        { code: "SOC-TN05", name: "Kiracı Sürdürülebilirlik Eğitimi", description: "Kiracılara ESG eğitimi", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        {
          code: "SOC-TN06", name: "Kiracı Veri Paylaşımı", description: "Enerji/su verisi paylaşımı", maxScore: 3, priority: "Orta", options: [
            { value: "Tam", detail: "Gerçek zamanlı paylaşım", score: 3 },
            { value: "Periyodik", detail: "Aylık raporlama", score: 2 },
            { value: "Yok", detail: "Paylaşım yok", score: 1 }
          ]
        },
        {
          code: "SOC-TN07", name: "Şikayet Çözüm Süresi", description: "Ortalama şikayet çözüm zamanı", maxScore: 4, priority: "Orta", options: [
            { value: "<24 saat", detail: "Çok hızlı çözüm", score: 4 },
            { value: "1-3 gün", detail: "Hızlı çözüm", score: 3 },
            { value: "3-7 gün", detail: "Normal süre", score: 2 },
            { value: ">7 gün", detail: "Yavaş çözüm", score: 1 }
          ]
        }
      ],
      "7. Güvenlik Sistemleri": [
        {
          code: "SOC-SC01", name: "CCTV/Kamera Sistemi", description: "Güvenlik kamera altyapısı", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Tüm alanlarda + kayıt", score: 3 },
            { value: "Temel", detail: "Ana alanlarda", score: 2 },
            { value: "Yok", detail: "Kamera yok", score: 1 }
          ]
        },
        {
          code: "SOC-SC02", name: "Giriş Kontrol Sistemi", description: "Erişim kontrol altyapısı", maxScore: 3, priority: "Orta", options: [
            { value: "Gelişmiş", detail: "Biyometrik + kart", score: 3 },
            { value: "Standart", detail: "Kart sistemi", score: 2 },
            { value: "Temel", detail: "Anahtar/manuel", score: 1 }
          ]
        },
        {
          code: "SOC-SC03", name: "Güvenlik Personeli", description: "Güvenlik görevlisi varlığı", maxScore: 3, priority: "Orta", options: [
            { value: "7/24", detail: "Sürekli güvenlik", score: 3 },
            { value: "Mesai Saatleri", detail: "Gündüz güvenlik", score: 2 },
            { value: "Yok", detail: "Güvenlik personeli yok", score: 1 }
          ]
        },
        { code: "SOC-SC04", name: "Alarm Sistemi", description: "Hırsızlık/panik alarm", maxScore: 2, priority: "Orta", options: VAR_YOK },
        {
          code: "SOC-SC05", name: "Otopark Güvenliği", description: "Otopark güvenlik önlemleri", maxScore: 3, priority: "Düşük", options: [
            { value: "Kapsamlı", detail: "Kamera + aydınlatma + bariyer", score: 3 },
            { value: "Temel", detail: "Aydınlatma + bariyer", score: 2 },
            { value: "Minimal", detail: "Sadece bariyer", score: 1 }
          ]
        },
        {
          code: "SOC-SC06", name: "BMS Siber Güvenlik", description: "Bina sistemleri siber güvenlik", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Güvenlik denetimi yapılmış", score: 3 },
            { value: "Temel", detail: "Standart önlemler", score: 2 },
            { value: "Zayıf", detail: "Güvenlik açığı riski", score: 1 }
          ]
        }
      ],
      "8. Acil Durum Hazırlığı": [
        { code: "SOC-EM01", name: "Acil Durum Planı", description: "Kapsamlı acil durum prosedürleri", maxScore: 3, requiresDocument: true, documentLabel: "Acil Durum Planı", priority: "Yüksek", options: BELGE_DURUMU },
        {
          code: "SOC-EM02", name: "Acil Durum Eğitimi", description: "Personel acil durum eğitimi", maxScore: 3, priority: "Yüksek", options: [
            { value: "Düzenli", detail: "Yıllık eğitim", score: 3 },
            { value: "Arada", detail: "2-3 yılda bir", score: 2 },
            { value: "Yok", detail: "Eğitim verilmiyor", score: 1 }
          ]
        },
        {
          code: "SOC-EM03", name: "Tahliye Tatbikatı", description: "Acil tahliye tatbikatları", maxScore: 3, priority: "Yüksek", options: [
            { value: "6 Ayda Bir", detail: "Düzenli tatbikat", score: 3 },
            { value: "Yıllık", detail: "Yılda bir tatbikat", score: 2 },
            { value: "Yok", detail: "Tatbikat yapılmıyor", score: 1 }
          ]
        },
        { code: "SOC-EM04", name: "İlk Yardım İstasyonu", description: "İlk yardım malzemeleri", maxScore: 2, priority: "Orta", options: VAR_YOK },
        { code: "SOC-EM05", name: "Eğitimli İlk Yardımcı", description: "Sertifikalı ilk yardımcı personel", maxScore: 2, priority: "Orta", options: VAR_YOK },
        { code: "SOC-EM06", name: "Acil Servis Erişim Süresi", description: "En yakın hastaneye ulaşım", maxScore: 4, hasEmergencyInput: true, priority: "Orta", options: MESAFE },
        {
          code: "SOC-EM07", name: "Yedek Güç Kapasitesi", description: "Jeneratör/UPS kapasitesi", maxScore: 3, priority: "Orta", options: [
            { value: "Tam Yedek", detail: "Tüm bina için yedek güç", score: 3 },
            { value: "Kısmi", detail: "Kritik sistemler için", score: 2 },
            { value: "Yok", detail: "Yedek güç yok", score: 1 }
          ]
        }
      ],
      "9. Sosyal Altyapı Erişimi": [
        { code: "SOC-SI01", name: "Sağlık Tesisi Mesafesi", description: "En yakın hastane/sağlık ocağı", maxScore: 4, priority: "Orta", options: MESAFE },
        { code: "SOC-SI02", name: "Okul Mesafesi", description: "En yakın eğitim kurumu", maxScore: 4, hasSchoolInput: true, priority: "Orta", options: MESAFE },
        { code: "SOC-SI03", name: "Alışveriş İmkanı Mesafesi", description: "En yakın market/AVM", maxScore: 4, priority: "Düşük", options: MESAFE },
        { code: "SOC-SI04", name: "Park/Yeşil Alan Mesafesi", description: "En yakın park alanı", maxScore: 4, hasGreenAreaInput: true, priority: "Düşük", options: MESAFE },
        { code: "SOC-SI05", name: "Finansal Hizmet Erişimi", description: "En yakın banka/ATM", maxScore: 4, priority: "Düşük", options: MESAFE },
        { code: "SOC-SI06", name: "Kamu Hizmetleri Mesafesi", description: "Devlet daireleri erişimi", maxScore: 4, priority: "Düşük", options: MESAFE },
        { code: "SOC-SI07", name: "İbadet Yeri Mesafesi", description: "En yakın cami/kilise", maxScore: 4, priority: "Düşük", options: MESAFE }
      ],
      "10. Sosyal Konut ve Kapsayıcılık": [
        {
          code: "SOC-AH01", name: "Uygun Fiyatlı Konut Oranı", description: "Ekonomik konut birimi oranı", maxScore: 4, priority: "Orta", options: [
            { value: ">%20", detail: "Yüksek sosyal konut", score: 4 },
            { value: "%10-20", detail: "Orta sosyal konut", score: 3 },
            { value: "%5-10", detail: "Düşük sosyal konut", score: 2 },
            { value: "<%5", detail: "Minimal sosyal konut", score: 1 }
          ]
        },
        {
          code: "SOC-AH02", name: "Sosyal Çeşitlilik", description: "Farklı gelir grupları karışımı", maxScore: 3, priority: "Düşük", options: [
            { value: "Yüksek", detail: "Çeşitli profiller", score: 3 },
            { value: "Orta", detail: "Kısmen çeşitli", score: 2 },
            { value: "Düşük", detail: "Homojen yapı", score: 1 }
          ]
        },
        { code: "SOC-AH03", name: "Yaşlı Dostu Özellikler", description: "Yaşlı uyumlu tasarım", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        { code: "SOC-AH04", name: "Çocuk Oyun Alanı", description: "Çocuk oyun parkı", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        {
          code: "SOC-AH05", name: "Topluluk Alanları", description: "Ortak kullanım mekanları", maxScore: 3, priority: "Düşük", options: [
            { value: "Kapsamlı", detail: "Çoklu ortak alan", score: 3 },
            { value: "Temel", detail: "Lobi/bekleme", score: 2 },
            { value: "Yok", detail: "Ortak alan yok", score: 1 }
          ]
        },
        { code: "SOC-AH06", name: "Kira Güvencesi Politikası", description: "Kiracı koruma politikaları", maxScore: 2, priority: "Düşük", options: VAR_YOK }
      ],
      "11. Sağlık ve Refah Olanakları": [
        { code: "SOC-WB01", name: "Fitness/Spor Alanı", description: "Spor salonu imkanı", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        { code: "SOC-WB02", name: "Duş/Soyunma Odası", description: "Bisikletçiler için imkan", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        { code: "SOC-WB03", name: "Sağlıklı Yemek Seçenekleri", description: "Sağlıklı yemek imkanları", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        { code: "SOC-WB04", name: "Dinlenme/Meditasyon Alanı", description: "Sessiz dinlenme alanı", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        { code: "SOC-WB05", name: "Teras/Balkon Erişimi", description: "Dış mekan erişimi", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        { code: "SOC-WB06", name: "Ergonomik Mobilya", description: "Ergonomik çalışma ekipmanı", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        { code: "SOC-WB07", name: "Emzirme/Anne Odası", description: "Anne-bebek odası", maxScore: 2, priority: "Düşük", options: VAR_YOK }
      ],
      "12. Dijital ve Sosyal Bağlantı": [
        {
          code: "SOC-DG01", name: "İnternet Altyapısı", description: "Fiber/yüksek hızlı internet", maxScore: 3, hasInternetInfraInput: true, priority: "Düşük", options: [
            { value: "Fiber", detail: "Gigabit internet", score: 3 },
            { value: "Kablolu", detail: "DSL/Kablo", score: 2 },
            { value: "Sınırlı", detail: "Düşük hız", score: 1 }
          ]
        },
        {
          code: "SOC-DG02", name: "Mobil Sinyal Kalitesi", description: "Cep telefonu kapsama", maxScore: 3, hasMobileSignalInput: true, priority: "Düşük", options: [
            { value: "Mükemmel", detail: "Tüm operatörler güçlü", score: 3 },
            { value: "İyi", detail: "Çoğu alanda iyi sinyal", score: 2 },
            { value: "Zayıf", detail: "Sinyal sorunları var", score: 1 }
          ]
        },
        {
          code: "SOC-DG03", name: "Wi-Fi Kapsama Alanı", description: "Kablosuz internet kapsama", maxScore: 3, priority: "Düşük", options: [
            { value: "Tam Kapsama", detail: "Tüm binada Wi-Fi", score: 3 },
            { value: "Kısmi", detail: "Ortak alanlarda", score: 2 },
            { value: "Yok", detail: "Wi-Fi yok", score: 1 }
          ]
        },
        { code: "SOC-DG04", name: "Şarj İstasyonu (Cihaz)", description: "Telefon/laptop şarj noktaları", maxScore: 2, priority: "Düşük", options: VAR_YOK }
      ]
    }
  },
  "YÖNETİŞİM": {
    icon: "⚖️",
    color: "#f59e0b",
    categories: {
      "1. Mülkiyet ve Tapu Durumu": [
        { code: "GOV-OW01", name: "Tapu Durumu", description: "Tapu kaydı ve mülkiyet", maxScore: 3, requiresDocument: true, documentLabel: "Tapu Senedi", priority: "Yüksek", options: BELGE_DURUMU },
        {
          code: "GOV-OW02", name: "Takyidat Durumu", description: "Tapu üzerindeki şerhler", maxScore: 3, priority: "Yüksek", options: [
            { value: "Temiz", detail: "Takyidat yok", score: 3 },
            { value: "Sınırlı", detail: "İpotek/şerh var", score: 2 },
            { value: "Riskli", detail: "Çoklu kısıtlama", score: 1 }
          ]
        },
        {
          code: "GOV-OW03", name: "Mülkiyet Uyuşmazlığı", description: "Hukuki ihtilaf durumu", maxScore: 3, priority: "Yüksek", options: [
            { value: "Yok", detail: "Uyuşmazlık yok", score: 3 },
            { value: "Çözümlendi", detail: "Geçmişte çözüldü", score: 2 },
            { value: "Aktif", detail: "Devam eden dava", score: 1 }
          ]
        },
        { code: "GOV-OW04", name: "İskan Belgesi", description: "Yapı kullanma izni", maxScore: 3, requiresDocument: true, documentLabel: "İskan Belgesi", priority: "Yüksek", options: BELGE_DURUMU },
        { code: "GOV-OW05", name: "İmar Durumu Uyumu", description: "İmar planına uygunluk", maxScore: 4, priority: "Yüksek", hasZoningInput: true, options: UYGUNLUK },
        { code: "GOV-OW06", name: "Kira Sözleşmesi Durumu", description: "Kira sözleşmeleri geçerliliği", maxScore: 3, priority: "Yüksek", options: BELGE_DURUMU },
        {
          code: "GOV-OW07", name: "Vergi Borcu Durumu", description: "Emlak vergisi ödeme durumu", maxScore: 3, priority: "Yüksek", options: [
            { value: "Güncel", detail: "Borç yok", score: 3 },
            { value: "Gecikmiş", detail: "Ödeme planında", score: 2 },
            { value: "Sorunlu", detail: "Önemli gecikme", score: 1 }
          ]
        },
        {
          code: "GOV-OW08", name: "Aidat Borcu", description: "Site/bina aidat durumu", maxScore: 3, priority: "Orta", options: [
            { value: "Güncel", detail: "Borç yok", score: 3 },
            { value: "Gecikmiş", detail: "Ödeme planında", score: 2 },
            { value: "Sorunlu", detail: "Ciddi gecikme", score: 1 }
          ]
        }
      ],
      "2. Kurumsal Yapı ve Sahiplik": [
        { code: "GOV-CS01", name: "Gerçek Lehtar Şeffaflığı", description: "UBO (Ultimate Beneficial Owner) beyanı", maxScore: 4, priority: "Yüksek", options: UYGUNLUK },
        {
          code: "GOV-CS02", name: "Sahiplik Yapısı Karmaşıklığı", description: "Şirket yapısı basitliği", maxScore: 3, priority: "Orta", options: [
            { value: "Basit", detail: "Tek katmanlı sahiplik", score: 3 },
            { value: "Orta", detail: "2-3 katmanlı yapı", score: 2 },
            { value: "Karmaşık", detail: "4+ katmanlı yapı", score: 1 }
          ]
        },
        {
          code: "GOV-CS03", name: "Offshore Yapı Kullanımı", description: "Vergi cenneti şirket kullanımı", maxScore: 3, priority: "Yüksek", options: [
            { value: "Yok", detail: "Offshore yapı yok", score: 3 },
            { value: "Sınırlı", detail: "Bazı offshore kullanım", score: 2 },
            { value: "Yaygın", detail: "Çoklu offshore yapı", score: 1 }
          ]
        },
        {
          code: "GOV-CS04", name: "Yönetim Kurulu Yapısı", description: "Profesyonel yönetim", maxScore: 3, priority: "Orta", options: [
            { value: "Profesyonel", detail: "Bağımsız üyeler var", score: 3 },
            { value: "Karma", detail: "Kısmen bağımsız", score: 2 },
            { value: "Aile", detail: "Tamamen aile üyeleri", score: 1 }
          ]
        },
        { code: "GOV-CS05", name: "Şirket Tescil Durumu", description: "Ticaret sicil kaydı", maxScore: 3, priority: "Yüksek", options: BELGE_DURUMU },
        { code: "GOV-CS06", name: "Yetki Belgesi Durumu", description: "İmza sirküleri güncelliği", maxScore: 3, priority: "Yüksek", options: BELGE_DURUMU },
        {
          code: "GOV-CS07", name: "Ortaklar Arası Uyuşmazlık", description: "Ortak anlaşmazlıkları", maxScore: 3, priority: "Orta", options: [
            { value: "Yok", detail: "Uyuşmazlık yok", score: 3 },
            { value: "Çözümlendi", detail: "Geçmişte çözüldü", score: 2 },
            { value: "Aktif", detail: "Devam eden sorun", score: 1 }
          ]
        }
      ],
      "3. Sözleşme ve Hukuki Yönetim": [
        {
          code: "GOV-CT01", name: "Sözleşme Yönetim Sistemi", description: "Dijital sözleşme takibi", maxScore: 3, priority: "Orta", options: [
            { value: "Dijital", detail: "Tam dijital sistem", score: 3 },
            { value: "Karma", detail: "Kısmen dijital", score: 2 },
            { value: "Manuel", detail: "Fiziki arşiv", score: 1 }
          ]
        },
        { code: "GOV-CT02", name: "Hukuki Danışmanlık", description: "Sürekli hukuki destek", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        {
          code: "GOV-CT03", name: "Aktif Dava Sayısı", description: "Devam eden davalar", maxScore: 4, priority: "Yüksek", options: [
            { value: "Yok", detail: "Aktif dava yok", score: 4 },
            { value: "1-2", detail: "Sınırlı dava", score: 3 },
            { value: "3-5", detail: "Orta düzey", score: 2 },
            { value: ">5", detail: "Çok sayıda dava", score: 1 }
          ]
        },
        { code: "GOV-CT04", name: "Potansiyel Dava Riski Tutarı", description: "Dava kaynaklı mali risk", maxScore: 4, priority: "Yüksek", options: RISK_SEVIYESI },
        {
          code: "GOV-CT05", name: "Kira Sözleşmesi Kalitesi", description: "Kira sözleşme standartları", maxScore: 3, priority: "Orta", options: [
            { value: "Yüksek", detail: "Standart + ESG hükümleri", score: 3 },
            { value: "Orta", detail: "Standart sözleşme", score: 2 },
            { value: "Düşük", detail: "Eksik hükümler", score: 1 }
          ]
        },
        {
          code: "GOV-CT06", name: "Kira Artış Mekanizması", description: "Kira güncelleme yöntemi", maxScore: 3, priority: "Orta", options: [
            { value: "TÜFE+", detail: "Piyasa koşullarına uygun", score: 3 },
            { value: "Sabit", detail: "Sabit artış oranı", score: 2 },
            { value: "Belirsiz", detail: "Belirlenmemiş", score: 1 }
          ]
        },
        {
          code: "GOV-CT07", name: "Tedarikçi Sözleşme Uyumu", description: "Tedarikçi sözleşme yönetimi", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Tüm tedarikçiler sözleşmeli", score: 3 },
            { value: "Kısmi", detail: "Çoğu tedarikçi sözleşmeli", score: 2 },
            { value: "Zayıf", detail: "Eksik sözleşmeler", score: 1 }
          ]
        },
        { code: "GOV-CT08", name: "Sigorta Poliçe Durumu", description: "Bina sigortaları", maxScore: 3, requiresDocument: true, documentLabel: "Sigorta Poliçeleri", priority: "Yüksek", options: BELGE_DURUMU }
      ],
      "4. Yasal Uyum ve İzinler": [
        { code: "GOV-LC01", name: "Yapı Ruhsatı", description: "İnşaat ruhsatı", maxScore: 3, requiresDocument: true, documentLabel: "Yapı Ruhsatı", priority: "Yüksek", options: BELGE_DURUMU },
        { code: "GOV-LC02", name: "İşyeri Açma Ruhsatı", description: "Faaliyet izni", maxScore: 3, requiresDocument: true, documentLabel: "İşyeri Ruhsatı", priority: "Yüksek", options: BELGE_DURUMU },
        { code: "GOV-LC03", name: "Faaliyet İzinleri", description: "Sektörel izinler", maxScore: 3, priority: "Orta", options: BELGE_DURUMU },
        { code: "GOV-LC04", name: "Çevre İzni/Lisansı", description: "ÇED ve çevre izinleri", maxScore: 3, priority: "Orta", options: BELGE_DURUMU },
        { code: "GOV-LC05", name: "İSG Belgeleri Uyumu", description: "İş sağlığı güvenliği belgeleri", maxScore: 3, priority: "Yüksek", options: BELGE_DURUMU },
        { code: "GOV-LC06", name: "Yangın Güvenlik Raporu Uyumu", description: "Yangın güvenlik belgesi", maxScore: 3, priority: "Yüksek", options: BELGE_DURUMU },
        { code: "GOV-LC07", name: "Asansör Periyodik Kontrol", description: "Asansör bakım belgesi", maxScore: 3, requiresDocument: true, documentLabel: "Periyodik Kontrol Raporu", priority: "Yüksek", options: BELGE_DURUMU },
        { code: "GOV-LC08", name: "Elektrik İç Tesisat Uygunluğu", description: "Elektrik periyodik kontrol", maxScore: 3, requiresDocument: true, documentLabel: "Periyodik Kontrol Raporu", priority: "Yüksek", options: BELGE_DURUMU },
        { code: "GOV-LC09", name: "Basınçlı Kap Periyodik Kontrol", description: "Kazan/kompresör kontrolü", maxScore: 3, priority: "Orta", options: BELGE_DURUMU }
      ],
      "5. Şeffaflık ve Raporlama": [
        {
          code: "GOV-TR01", name: "Mali Tablo Erişilebilirliği", description: "Finansal raporlara erişim", maxScore: 3, priority: "Orta", options: [
            { value: "Şeffaf", detail: "Kamuya açık", score: 3 },
            { value: "Talebe Göre", detail: "İstek üzerine paylaşım", score: 2 },
            { value: "Gizli", detail: "Paylaşılmıyor", score: 1 }
          ]
        },
        { code: "GOV-TR02", name: "Bağımsız Denetim", description: "Bağımsız denetim raporu", maxScore: 3, priority: "Orta", options: BELGE_DURUMU },
        {
          code: "GOV-TR03", name: "ESG Raporlama", description: "Sürdürülebilirlik raporu", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "GRI/SASB standardında", score: 3 },
            { value: "Temel", detail: "Basit ESG raporu", score: 2 },
            { value: "Yok", detail: "ESG raporu yok", score: 1 }
          ]
        },
        {
          code: "GOV-TR04", name: "Enerji Tüketim Verisi Paylaşımı", description: "Enerji verisi şeffaflığı", maxScore: 3, priority: "Orta", options: [
            { value: "Otomatik", detail: "Gerçek zamanlı paylaşım", score: 3 },
            { value: "Periyodik", detail: "Aylık raporlama", score: 2 },
            { value: "Yok", detail: "Paylaşım yok", score: 1 }
          ]
        },
        {
          code: "GOV-TR05", name: "Kiracı Bilgilendirme Düzeyi", description: "Kiracılara bilgi akışı", maxScore: 3, priority: "Düşük", options: [
            { value: "Kapsamlı", detail: "Düzenli bilgilendirme", score: 3 },
            { value: "Temel", detail: "Gerektiğinde", score: 2 },
            { value: "Yok", detail: "Bilgilendirme yok", score: 1 }
          ]
        },
        {
          code: "GOV-TR06", name: "ESG Platformu Katılımı", description: "GRESB vb. platform katılımı", maxScore: 3, priority: "Orta", options: [
            { value: "Aktif", detail: "GRESB katılımcısı", score: 3 },
            { value: "Planlama", detail: "Katılım planlanıyor", score: 2 },
            { value: "Yok", detail: "Katılım yok", score: 1 }
          ]
        },
        { code: "GOV-TR07", name: "Değerleme Raporu Güncelliği", description: "Bina değerleme raporu", maxScore: 3, requiresDocument: true, documentLabel: "Değerleme Raporu", priority: "Yüksek", options: BELGE_DURUMU }
      ],
      "6. Risk Yönetimi": [
        {
          code: "GOV-RM01", name: "Risk Yönetim Politikası", description: "Kurumsal risk politikası", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Detaylı politika mevcut", score: 3 },
            { value: "Temel", detail: "Basit politika", score: 2 },
            { value: "Yok", detail: "Politika yok", score: 1 }
          ]
        },
        { code: "GOV-RM02", name: "Operasyonel Risk Değerlendirmesi", description: "Operasyonel risk analizi", maxScore: 3, priority: "Orta", options: BELGE_DURUMU },
        {
          code: "GOV-RM03", name: "İklim Riski Değerlendirmesi", description: "TCFD uyumlu risk analizi", maxScore: 4, priority: "Yüksek", options: [
            { value: "TCFD Uyumlu", detail: "Kapsamlı iklim analizi", score: 4 },
            { value: "Temel", detail: "Basit risk analizi", score: 3 },
            { value: "Kısmi", detail: "Sınırlı değerlendirme", score: 2 },
            { value: "Yok", detail: "Değerlendirme yok", score: 1 }
          ]
        },
        {
          code: "GOV-RM04", name: "Sigorta Kapsamı Yeterliliği", description: "Sigorta teminat yeterliliği", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Tüm riskler teminatlı", score: 3 },
            { value: "Yeterli", detail: "Ana riskler teminatlı", score: 2 },
            { value: "Yetersiz", detail: "Eksik teminatlar", score: 1 }
          ]
        },
        { code: "GOV-RM05", name: "İş Sürekliliği Planı", description: "BCP planı", maxScore: 3, priority: "Orta", options: BELGE_DURUMU },
        { code: "GOV-RM06", name: "Felaket Kurtarma Planı", description: "DR planı", maxScore: 3, priority: "Orta", options: BELGE_DURUMU },
        { code: "GOV-RM07", name: "Hukuki Risk Haritası", description: "Hukuki risk değerlendirmesi", maxScore: 4, priority: "Yüksek", options: RISK_SEVIYESI },
        { code: "GOV-RM08", name: "Uyum Risk Değerlendirmesi", description: "Mevzuat uyum riski", maxScore: 4, priority: "Orta", options: RISK_SEVIYESI }
      ],
      "7. Etik ve Anti-Korupsiyon": [
        {
          code: "GOV-ET01", name: "Etik Kurallar Politikası", description: "Kurumsal etik kuralları", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Detaylı etik politika", score: 3 },
            { value: "Temel", detail: "Basit kurallar", score: 2 },
            { value: "Yok", detail: "Etik politika yok", score: 1 }
          ]
        },
        {
          code: "GOV-ET02", name: "Anti-Rüşvet Politikası", description: "Rüşvet önleme politikası", maxScore: 3, priority: "Yüksek", options: [
            { value: "Kapsamlı", detail: "FCPA/UK Bribery uyumlu", score: 3 },
            { value: "Temel", detail: "Basit politika", score: 2 },
            { value: "Yok", detail: "Politika yok", score: 1 }
          ]
        },
        {
          code: "GOV-ET03", name: "Whistleblowing Mekanizması", description: "İhbar/bildirim sistemi", maxScore: 3, priority: "Orta", options: [
            { value: "Anonim", detail: "Anonim ihbar hattı", score: 3 },
            { value: "Formal", detail: "Resmi kanal", score: 2 },
            { value: "Yok", detail: "Mekanizma yok", score: 1 }
          ]
        },
        { code: "GOV-ET04", name: "Çıkar Çatışması Politikası", description: "Çıkar çatışması yönetimi", maxScore: 2, priority: "Orta", options: VAR_YOK },
        {
          code: "GOV-ET05", name: "İlişkili Taraf İşlem Politikası", description: "Related party işlem kuralları", maxScore: 3, priority: "Yüksek", options: [
            { value: "Kapsamlı", detail: "Detaylı politika", score: 3 },
            { value: "Temel", detail: "Basit kurallar", score: 2 },
            { value: "Yok", detail: "Politika yok", score: 1 }
          ]
        },
        { code: "GOV-ET06", name: "Hediye ve Ağırlama Politikası", description: "Hediye kabul kuralları", maxScore: 2, priority: "Yüksek", options: VAR_YOK },
        {
          code: "GOV-ET07", name: "Etik ve Uyum Eğitimi", description: "Personel uyum eğitimi", maxScore: 3, priority: "Orta", options: [
            { value: "Düzenli", detail: "Yıllık eğitim", score: 3 },
            { value: "Arada", detail: "Zaman zaman", score: 2 },
            { value: "Yok", detail: "Eğitim yok", score: 1 }
          ]
        }
      ],
      "8. Veri Güvenliği ve Gizlilik": [
        { code: "GOV-DP01", name: "KVKK Uyumu", description: "Kişisel veri koruma uyumu", maxScore: 4, priority: "Yüksek", options: UYGUNLUK },
        { code: "GOV-DP02", name: "VERBİS Kaydı", description: "Veri sorumlusu kaydı", maxScore: 3, priority: "Yüksek", options: BELGE_DURUMU },
        {
          code: "GOV-DP03", name: "Siber Güvenlik Önlemleri", description: "BT güvenlik altyapısı", maxScore: 4, priority: "Orta", options: [
            { value: "Gelişmiş", detail: "Çok katmanlı güvenlik", score: 4 },
            { value: "Standart", detail: "Temel güvenlik önlemleri", score: 3 },
            { value: "Zayıf", detail: "Eksik önlemler", score: 2 },
            { value: "Yok", detail: "Güvenlik yok", score: 1 }
          ]
        },
        {
          code: "GOV-DP04", name: "Veri İhlali Geçmişi", description: "Geçmiş veri ihlalleri", maxScore: 3, priority: "Orta", options: [
            { value: "Yok", detail: "İhlal yaşanmadı", score: 3 },
            { value: "Çözümlendi", detail: "Geçmişte çözüldü", score: 2 },
            { value: "Aktif", detail: "Güncel sorun", score: 1 }
          ]
        },
        {
          code: "GOV-DP05", name: "Veri Yedekleme Sistemi", description: "Yedekleme altyapısı", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Otomatik + off-site", score: 3 },
            { value: "Temel", detail: "Periyodik yedekleme", score: 2 },
            { value: "Yok", detail: "Yedekleme yok", score: 1 }
          ]
        },
        { code: "GOV-DP06", name: "Bilgi Güvenliği Sertifikası", description: "ISO 27001 vb. sertifika", maxScore: 3, priority: "Orta", options: BELGE_DURUMU }
      ],
      "9. Tedarikçi ve Paydaş Yönetimi": [
        {
          code: "GOV-SP01", name: "Tedarikçi Değerlendirme Sistemi", description: "Tedarikçi performans takibi", maxScore: 3, priority: "Düşük", options: [
            { value: "Kapsamlı", detail: "Puan kartı sistemi", score: 3 },
            { value: "Temel", detail: "Basit değerlendirme", score: 2 },
            { value: "Yok", detail: "Sistem yok", score: 1 }
          ]
        },
        {
          code: "GOV-SP02", name: "Tedarikçi ESG Taraması", description: "Tedarikçi ESG değerlendirmesi", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Detaylı ESG tarama", score: 3 },
            { value: "Temel", detail: "Basit kontrol", score: 2 },
            { value: "Yok", detail: "Tarama yok", score: 1 }
          ]
        },
        { code: "GOV-SP03", name: "Tedarikçi Bağımlılık Riski", description: "Tek tedarikçi riski", maxScore: 4, priority: "Düşük", options: RISK_SEVIYESI },
        {
          code: "GOV-SP04", name: "Paydaş Katılım Mekanizması", description: "Paydaş iletişim kanalları", maxScore: 3, priority: "Düşük", options: [
            { value: "Aktif", detail: "Düzenli paydaş toplantıları", score: 3 },
            { value: "Arada", detail: "Zaman zaman iletişim", score: 2 },
            { value: "Yok", detail: "Mekanizma yok", score: 1 }
          ]
        },
        {
          code: "GOV-SP05", name: "Yerel Toplum İlişkileri", description: "Yerel halkla ilişkiler", maxScore: 3, priority: "Düşük", options: [
            { value: "Güçlü", detail: "Aktif toplum katılımı", score: 3 },
            { value: "Orta", detail: "Zaman zaman iletişim", score: 2 },
            { value: "Zayıf", detail: "İletişim yok", score: 1 }
          ]
        },
        {
          code: "GOV-SP06", name: "Şikayet Mekanizması", description: "Şikayet yönetim sistemi", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Dijital şikayet portali", score: 3 },
            { value: "Temel", detail: "E-posta/telefon", score: 2 },
            { value: "Yok", detail: "Sistem yok", score: 1 }
          ]
        }
      ],
      "10. İç Kontrol ve Denetim": [
        {
          code: "GOV-IC01", name: "İç Denetim Fonksiyonu", description: "İç denetim birimi", maxScore: 3, priority: "Orta", options: [
            { value: "Bağımsız", detail: "Bağımsız iç denetim", score: 3 },
            { value: "Karma", detail: "Kısmen bağımsız", score: 2 },
            { value: "Yok", detail: "İç denetim yok", score: 1 }
          ]
        },
        {
          code: "GOV-IC02", name: "İç Kontrol Sistemi", description: "İç kontrol prosedürleri", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Detaylı kontrol sistemi", score: 3 },
            { value: "Temel", detail: "Basit kontroller", score: 2 },
            { value: "Yok", detail: "Sistem yok", score: 1 }
          ]
        },
        {
          code: "GOV-IC03", name: "Yetki ve Sorumluluk Ayrımı", description: "Görev ayrılığı ilkesi", maxScore: 3, priority: "Orta", options: [
            { value: "Tam", detail: "Net yetki ayrımı", score: 3 },
            { value: "Kısmi", detail: "Bazı çakışmalar", score: 2 },
            { value: "Yok", detail: "Ayrım yok", score: 1 }
          ]
        },
        {
          code: "GOV-IC04", name: "Harcama Onay Mekanizması", description: "Harcama yetki limitleri", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Çok aşamalı onay", score: 3 },
            { value: "Temel", detail: "Tek aşama onay", score: 2 },
            { value: "Yok", detail: "Onay mekanizması yok", score: 1 }
          ]
        },
        {
          code: "GOV-IC05", name: "Denetim Bulgusu Takibi", description: "Denetim aksiyonları takibi", maxScore: 3, priority: "Orta", options: [
            { value: "Aktif", detail: "Sistemli takip", score: 3 },
            { value: "Kısmi", detail: "Arada takip", score: 2 },
            { value: "Yok", detail: "Takip yok", score: 1 }
          ]
        },
        { code: "GOV-IC06", name: "Uyum Birimi/Görevlisi", description: "Compliance fonksiyonu", maxScore: 2, priority: "Düşük", options: VAR_YOK }
      ],
      "11. Mülk Yönetimi Kalitesi": [
        {
          code: "GOV-PM01", name: "Profesyonel Mülk Yönetimi", description: "Profesyonel PM şirketi", maxScore: 3, priority: "Orta", options: [
            { value: "Profesyonel", detail: "Deneyimli PM şirketi", score: 3 },
            { value: "Karma", detail: "Kısmen profesyonel", score: 2 },
            { value: "Amatör", detail: "Profesyonel yönetim yok", score: 1 }
          ]
        },
        {
          code: "GOV-PM02", name: "Bakım Yönetim Sistemi", description: "CMMS/bakım takip sistemi", maxScore: 3, priority: "Orta", options: [
            { value: "Dijital", detail: "CMMS yazılımı", score: 3 },
            { value: "Temel", detail: "Excel/manuel takip", score: 2 },
            { value: "Yok", detail: "Sistem yok", score: 1 }
          ]
        },
        {
          code: "GOV-PM03", name: "Bütçe Yönetim Kalitesi", description: "Bütçe planlama ve takip", maxScore: 3, priority: "Orta", options: [
            { value: "İyi", detail: "Detaylı bütçe ve takip", score: 3 },
            { value: "Orta", detail: "Temel bütçeleme", score: 2 },
            { value: "Zayıf", detail: "Bütçe yönetimi zayıf", score: 1 }
          ]
        },
        {
          code: "GOV-PM04", name: "Kira Tahsilat Oranı", description: "Kira ödeme performansı", maxScore: 4, priority: "Yüksek", options: [
            { value: ">%98", detail: "Mükemmel tahsilat", score: 4 },
            { value: "%95-98", detail: "İyi tahsilat", score: 3 },
            { value: "%90-95", detail: "Orta tahsilat", score: 2 },
            { value: "<%90", detail: "Düşük tahsilat", score: 1 }
          ]
        },
        {
          code: "GOV-PM05", name: "Kiracı Kredi Değerliliği", description: "Kiracı finansal güvenilirliği", maxScore: 4, priority: "Yüksek", options: [
            { value: "Yüksek", detail: "AA-AAA kredi notu", score: 4 },
            { value: "İyi", detail: "A-BBB kredi notu", score: 3 },
            { value: "Orta", detail: "BB-B kredi notu", score: 2 },
            { value: "Düşük", detail: "CCC ve altı", score: 1 }
          ]
        },
        {
          code: "GOV-PM06", name: "Doluluk Oranı", description: "Bina doluluk yüzdesi", maxScore: 4, priority: "Yüksek", options: [
            { value: ">%95", detail: "Tam doluluk", score: 4 },
            { value: "%85-95", detail: "Yüksek doluluk", score: 3 },
            { value: "%70-85", detail: "Orta doluluk", score: 2 },
            { value: "<%70", detail: "Düşük doluluk", score: 1 }
          ]
        },
        {
          code: "GOV-PM07", name: "WALE (Ağırlıklı Ortalama Kira Vadesi)", description: "Kira sözleşme süreleri", maxScore: 4, priority: "Yüksek", options: [
            { value: ">7 yıl", detail: "Uzun vadeli sözleşmeler", score: 4 },
            { value: "5-7 yıl", detail: "Orta vadeli", score: 3 },
            { value: "3-5 yıl", detail: "Kısa-orta vadeli", score: 2 },
            { value: "<3 yıl", detail: "Kısa vadeli", score: 1 }
          ]
        }
      ],
      "12. Sürdürülebilirlik Yönetişimi": [
        {
          code: "GOV-SG01", name: "ESG Politikası", description: "Kurumsal ESG politikası", maxScore: 3, priority: "Orta", options: [
            { value: "Kapsamlı", detail: "Detaylı ESG politikası", score: 3 },
            { value: "Temel", detail: "Basit politika", score: 2 },
            { value: "Yok", detail: "ESG politikası yok", score: 1 }
          ]
        },
        {
          code: "GOV-SG02", name: "ESG Yönetim Sorumluluğu", description: "ESG sorumlusu ataması", maxScore: 3, priority: "Orta", options: [
            { value: "C-Suite", detail: "CSO/ESG Direktörü", score: 3 },
            { value: "Yönetici", detail: "ESG Yöneticisi", score: 2 },
            { value: "Yok", detail: "Atanmamış", score: 1 }
          ]
        },
        {
          code: "GOV-SG03", name: "ESG Hedefleri", description: "Ölçülebilir ESG hedefleri", maxScore: 3, priority: "Orta", options: [
            { value: "SBTi Onaylı", detail: "Bilim temelli hedefler", score: 3 },
            { value: "Ölçülebilir", detail: "Kendi hedefleri", score: 2 },
            { value: "Yok", detail: "Hedef belirlenmemiş", score: 1 }
          ]
        },
        { code: "GOV-SG04", name: "ESG-Performans Bağlantısı", description: "ESG-ücret ilişkisi", maxScore: 2, priority: "Düşük", options: VAR_YOK },
        {
          code: "GOV-SG05", name: "Net Sıfır Taahhüdü", description: "Net zero karbon taahhüdü", maxScore: 3, priority: "Orta", options: [
            { value: "2030", detail: "2030'a kadar net sıfır", score: 3 },
            { value: "2050", detail: "2050'ye kadar net sıfır", score: 2 },
            { value: "Yok", detail: "Taahhüt yok", score: 1 }
          ]
        },
        {
          code: "GOV-SG06", name: "Yeşil/Sürdürülebilir Finansman", description: "Yeşil kredi kullanımı", maxScore: 3, priority: "Orta", options: [
            { value: "Aktif", detail: "Yeşil tahvil/kredi", score: 3 },
            { value: "Planlama", detail: "Değerlendiriliyor", score: 2 },
            { value: "Yok", detail: "Geleneksel finansman", score: 1 }
          ]
        }
      ]
    }
  }
};

// Bina tipleri
export const buildingTypes = [
  { value: 'Ofis', icon: '🏢' },
  { value: 'Konut', icon: '🏠' },
  { value: 'AVM', icon: '🛒' },
  { value: 'Otel', icon: '🏨' },
  { value: 'Hastane', icon: '🏥' },
  { value: 'Okul', icon: '🏫' },
  { value: 'Fabrika', icon: '🏭' },
  { value: 'Depo', icon: '📦' },
  { value: 'Kamu', icon: '🏛️' },
  { value: 'Karma', icon: '🏗️' }
];

// Demo binalar - Rastgele ESG skorlarıyla
export const demoBuildings = [
  {
    "id": 1,
    "name": "Bayraklı Tower",
    "type": "Ofis",
    "address": "Bayraklı, İzmir",
    "latitude": 38.4622,
    "longitude": 27.163,
    "area": 25000,
    "floors": 18,
    "year": 2019,
    "scores": {
      "ENV-E02": "50-100",
      "ENV-E03": "75-150",
      "ENV-E04": "VRF/VRV",
      "ENV-E05": "Yüksek",
      "ENV-E06": "VRF/VRV",
      "ENV-E07": "Yüksek",
      "ENV-E08": "Tam",
      "ENV-E09": "< 0.3",
      "ENV-E10": "Tam",
      "ENV-E11": "Çift Low-E",
      "ENV-E12": "< 1.4",
      "ENV-E13": "LED + Akıllı Kontrol",
      "ENV-R01": "Var - Aktif",
      "ENV-R02": "50-100 kWp",
      "ENV-R03": "Tüketimin %25-50",
      "ENV-R04": "Var",
      "ENV-R05": "Hava Kaynaklı",
      "ENV-R06": "%30-70",
      "ENV-C01": "20-40",
      "ENV-C02": "Düşük",
      "ENV-C03": "Düşük",
      "ENV-C04": "2030 Öncesi",
      "ENV-C05": "Kısmi",
      "ENV-W01": "300-600",
      "ENV-W02": "0.5-1.0 m³/m²",
      "ENV-W03": "Tam",
      "ENV-W04": "Temel",
      "ENV-W05": "Planlama",
      "ENV-A01": "Kapsamlı",
      "ENV-A02": "%50-70",
      "ENV-A03": "Var",
      "ENV-A04": "Tam Uygun",
      "ENV-L01": "Güncel",
      "ENV-L02": "Güncel",
      "ENV-L03": "Düşük",
      "ENV-L04": "Düşük",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "%30+",
      "ENV-L09": "Yüksek",
      "ENV-P01": "Düşük",
      "ENV-P02": "Tam Kapsam",
      "ENV-P03": "Düşük",
      "ENV-P04": "Orta-Düşük",
      "ENV-P05": "Düşük",
      "ENV-P08": "Orta-Düşük",
      "ENV-P09": "Düşük Riskli Bölge",
      "ENV-T01": "Düşük",
      "ENV-T02": "Uyumlu",
      "ENV-T03": "Yüksek",
      "ENV-S01": "Gold",
      "ENV-S02": "Excellent",
      "ENV-S05": "Güncel",
      "ENV-M01": "<%10",
      "ENV-M02": "Kapsamlı",
      "ENV-M03": ">%50",
      "ENV-U01": "Çok Yakın",
      "ENV-U02": "Yüksek",
      "ENV-U03": "Kapsamlı",
      "ENV-U05": "Hazır",
      "ENV-B01": "Akıllı",
      "ENV-B02": "Var",
      "ENV-B03": "Var",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Güncel",
      "SOC-HS03": "Tam Uygun",
      "SOC-HS04": "Kapsamlı",
      "SOC-HS05": "Kapsamlı",
      "SOC-HS06": "Var",
      "SOC-HS07": "<800 ppm",
      "SOC-HS08": "Güncel",
      "SOC-HS09": "Var",
      "SOC-AC01": "Tam Uygun",
      "SOC-AC02": "Var",
      "SOC-AC03": "Var",
      "SOC-AC04": "Var",
      "SOC-AC05": "Var",
      "SOC-AC06": "Çok Yakın",
      "SOC-AC07": "Tam Uygun",
      "SOC-CF01": ">%50",
      "SOC-CF02": "Yeterli",
      "SOC-CF03": "Bireysel",
      "SOC-CF04": "Var",
      "SOC-CF05": "Çok İyi",
      "SOC-CF06": "<45 dB",
      "SOC-CF07": ">10 L/s/kişi",
      "SOC-CF08": "Var",
      "SOC-CF09": "Var",
      "SOC-CF10": ">15 m²",
      "SOC-LB01": "Kapsamlı",
      "SOC-LB02": "Güncel",
      "SOC-LB03": "Yüksek",
      "SOC-LB04": "Kapsamlı",
      "SOC-LB05": "Kapsamlı",
      "SOC-LB06": "Uyumlu",
      "SOC-CM01": "Var",
      "SOC-CM02": "Var",
      "SOC-CM03": "Var",
      "SOC-CM04": "Kapsamlı",
      "SOC-CM05": "Açık",
      "SOC-CM06": "Yüksek",
      "SOC-CM07": ">%50",
      "SOC-TN01": ">%85",
      "SOC-TN02": "Var",
      "SOC-TN03": "Çoklu Kanal",
      "SOC-TN04": "Kapsamlı",
      "SOC-TN05": "Var",
      "SOC-TN06": "Kapsamlı",
      "SOC-SC01": "Kapsamlı",
      "SOC-SC02": "Kapsamlı",
      "SOC-SC03": "7/24",
      "SOC-SC04": "Var",
      "SOC-SC05": "Kapsamlı",
      "SOC-SC06": "Kapsamlı",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "Yıllık",
      "SOC-EM03": "Yıllık",
      "SOC-EM04": "Var",
      "SOC-EM05": "Var",
      "SOC-EM06": "Yakın",
      "SOC-EM07": "Tam",
      "SOC-SI01": "Var",
      "SOC-SI02": "Yüksek",
      "SOC-SI03": "Çok Yakın",
      "SOC-SI04": "Yakın",
      "SOC-SI05": "Yakın",
      "SOC-SI06": "Çok Yakın",
      "SOC-SI07": "Yakın",
      "SOC-AH01": ">%10",
      "SOC-AH02": "Yüksek",
      "SOC-AH03": "Var",
      "SOC-AH04": "Kapsamlı",
      "SOC-WB01": "Var",
      "SOC-WB02": "Var",
      "SOC-WB03": "Var",
      "SOC-WB04": "Var",
      "SOC-WB05": "Var",
      "SOC-DG01": "Fiber",
      "SOC-DG02": "Kapsamlı",
      "SOC-DG03": "Tam",
      "SOC-DG04": "Var",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Aktif",
      "GOV-OW04": "Güncel",
      "GOV-OW05": "Tam Uygun",
      "GOV-OW06": "Güncel",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "Temiz",
      "GOV-CS01": "Tam Uygun",
      "GOV-CS02": "Güncel",
      "GOV-CS03": "Güncel",
      "GOV-CS04": "Profesyonel",
      "GOV-CS05": "Güncel",
      "GOV-CS06": "Güncel",
      "GOV-CT01": "Tam Dijital",
      "GOV-CT02": "Var",
      "GOV-CT03": "1-2",
      "GOV-CT04": "Düşük",
      "GOV-CT05": "Yüksek",
      "GOV-CT06": "Sabit",
      "GOV-CT07": "Tam",
      "GOV-CT08": "Güncel",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Güncel",
      "GOV-LC03": "Güncel",
      "GOV-LC04": "Güncel",
      "GOV-LC05": "Güncel",
      "GOV-LC06": "Güncel",
      "GOV-TR01": "Şeffaf",
      "GOV-TR02": "Güncel",
      "GOV-TR03": "Var",
      "GOV-TR04": "Anlık",
      "GOV-TR05": "Kapsamlı",
      "GOV-RM01": "Kapsamlı",
      "GOV-RM02": "Güncel",
      "GOV-RM03": "TCFD Uyumlu",
      "GOV-RM04": "Yeterli",
      "GOV-RM05": "Güncel",
      "GOV-RM06": "Güncel",
      "GOV-RM07": "Düşük",
      "GOV-ET01": "Kapsamlı",
      "GOV-ET02": "Kapsamlı",
      "GOV-ET03": "Anonim",
      "GOV-ET04": "Kapsamlı",
      "GOV-DP01": "Tam Uygun",
      "GOV-DP02": "Tam",
      "GOV-DP03": "Gelişmiş",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Var",
      "GOV-DP06": "Güncel",
      "GOV-SP01": "Kapsamlı",
      "GOV-SP02": "Kapsamlı",
      "GOV-SP03": "Düşük",
      "GOV-SP04": "Yıllık",
      "GOV-SP05": "Kapsamlı",
      "GOV-IC01": "Bağımsız",
      "GOV-IC02": "Kapsamlı",
      "GOV-IC03": "Var",
      "GOV-IC04": "Var",
      "GOV-IC05": "Var",
      "GOV-IC06": "Var",
      "GOV-PM01": "Kapsamlı",
      "GOV-PM02": "Dijital",
      "GOV-PM03": "Çeyreklik",
      "GOV-PM04": ">%95",
      "GOV-PM05": "Yüksek",
      "GOV-PM06": ">%85",
      "GOV-SG01": "Net Sıfır",
      "GOV-SG02": "Yönetim Kurulu",
      "GOV-SG03": "Ölçülebilir",
      "GOV-SG04": "Var",
      "GOV-SG05": "2030",
      "GOV-SG06": "Uygulama",
      "ENV-W06": "Yok",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Yüksek",
      "ENV-P07": "Orta",
      "ENV-T04": "Düşük",
      "ENV-T05": "Orta-Düşük",
      "ENV-T06": "Düşük",
      "ENV-S03": "Gümüş",
      "ENV-S04": "Certified",
      "ENV-S06": "Silver",
      "ENV-M04": "%25-50",
      "ENV-M05": "Var",
      "ENV-U04": "5-10",
      "ENV-U06": "Orta",
      "ENV-B04": "60-80",
      "ENV-B05": "%30-50",
      "SOC-HS10": "Yok",
      "SOC-AC08": "2-3",
      "SOC-LB07": "%50-75",
      "SOC-LB08": "7-8",
      "SOC-TN07": "Kapsamlı",
      "SOC-AH05": "Düşük",
      "SOC-AH06": "Var",
      "SOC-WB06": "İyi",
      "SOC-WB07": "7-8",
      "GOV-CS07": "Manuel",
      "GOV-LC07": "Yok",
      "GOV-LC08": "Büyük Ölçüde",
      "GOV-LC09": "Düşük",
      "GOV-TR06": "Düşük",
      "GOV-TR07": "Tam Uygun",
      "GOV-RM08": "Yılda 1",
      "GOV-ET05": "Düşük",
      "GOV-ET06": "İyi",
      "GOV-ET07": "Nadiren",
      "GOV-SP06": "KVKK Uyumlu",
      "GOV-PM07": "Güncel"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 6080863
        },
        {
          "month": "Şubat",
          "consumption": 5912303
        },
        {
          "month": "Mart",
          "consumption": 5889640
        },
        {
          "month": "Nisan",
          "consumption": 4932026
        },
        {
          "month": "Mayıs",
          "consumption": 5845611
        },
        {
          "month": "Haziran",
          "consumption": 5733483
        },
        {
          "month": "Temmuz",
          "consumption": 7045490
        },
        {
          "month": "Ağustos",
          "consumption": 7254945
        },
        {
          "month": "Eylül",
          "consumption": 6449191
        },
        {
          "month": "Ekim",
          "consumption": 5919413
        },
        {
          "month": "Kasım",
          "consumption": 5528441
        },
        {
          "month": "Aralık",
          "consumption": 5537253
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 6061032
        },
        {
          "month": "Şubat",
          "consumption": 5385433
        },
        {
          "month": "Mart",
          "consumption": 5542383
        },
        {
          "month": "Nisan",
          "consumption": 4799833
        },
        {
          "month": "Mayıs",
          "consumption": 5149025
        },
        {
          "month": "Haziran",
          "consumption": 5847301
        },
        {
          "month": "Temmuz",
          "consumption": 6941960
        },
        {
          "month": "Ağustos",
          "consumption": 5963696
        },
        {
          "month": "Eylül",
          "consumption": 5772692
        },
        {
          "month": "Ekim",
          "consumption": 5330672
        },
        {
          "month": "Kasım",
          "consumption": 5474868
        },
        {
          "month": "Aralık",
          "consumption": 5747074
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 5356328
        },
        {
          "month": "Şubat",
          "consumption": 5694369
        },
        {
          "month": "Mart",
          "consumption": 5430188
        },
        {
          "month": "Nisan",
          "consumption": 5068453
        },
        {
          "month": "Mayıs",
          "consumption": 4465969
        },
        {
          "month": "Haziran",
          "consumption": 5325742
        },
        {
          "month": "Temmuz",
          "consumption": 6473479
        },
        {
          "month": "Ağustos",
          "consumption": 5891375
        },
        {
          "month": "Eylül",
          "consumption": 5709497
        },
        {
          "month": "Ekim",
          "consumption": 4727541
        },
        {
          "month": "Kasım",
          "consumption": 4981734
        },
        {
          "month": "Aralık",
          "consumption": 5330700
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 4755964
        },
        {
          "month": "Şubat",
          "consumption": 5429660
        },
        {
          "month": "Mart",
          "consumption": 5006491
        },
        {
          "month": "Nisan",
          "consumption": 4636941
        },
        {
          "month": "Mayıs",
          "consumption": 4286478
        },
        {
          "month": "Haziran",
          "consumption": 5877875
        },
        {
          "month": "Temmuz",
          "consumption": 5656216
        },
        {
          "month": "Ağustos",
          "consumption": 5901974
        },
        {
          "month": "Eylül",
          "consumption": 5601922
        },
        {
          "month": "Ekim",
          "consumption": 4359718
        },
        {
          "month": "Kasım",
          "consumption": 4981450
        },
        {
          "month": "Aralık",
          "consumption": 5563661
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 4783024
        },
        {
          "month": "Şubat",
          "consumption": 5098431
        },
        {
          "month": "Mart",
          "consumption": 4398988
        },
        {
          "month": "Nisan",
          "consumption": 4425468
        },
        {
          "month": "Mayıs",
          "consumption": 4323842
        },
        {
          "month": "Haziran",
          "consumption": 4867841
        },
        {
          "month": "Temmuz",
          "consumption": 5737512
        },
        {
          "month": "Ağustos",
          "consumption": 5257040
        },
        {
          "month": "Eylül",
          "consumption": 4718843
        },
        {
          "month": "Ekim",
          "consumption": 4915510
        },
        {
          "month": "Kasım",
          "consumption": 4700544
        },
        {
          "month": "Aralık",
          "consumption": 5090586
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 1470561
        },
        {
          "month": "Şubat",
          "consumption": 1369847
        },
        {
          "month": "Mart",
          "consumption": 1531557
        },
        {
          "month": "Nisan",
          "consumption": 1779453
        },
        {
          "month": "Mayıs",
          "consumption": 1758577
        },
        {
          "month": "Haziran",
          "consumption": 1991478
        },
        {
          "month": "Temmuz",
          "consumption": 2294837
        },
        {
          "month": "Ağustos",
          "consumption": 2039355
        },
        {
          "month": "Eylül",
          "consumption": 2091228
        },
        {
          "month": "Ekim",
          "consumption": 1485362
        },
        {
          "month": "Kasım",
          "consumption": 1503348
        },
        {
          "month": "Aralık",
          "consumption": 1603127
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 1230014
        },
        {
          "month": "Şubat",
          "consumption": 1468502
        },
        {
          "month": "Mart",
          "consumption": 1297103
        },
        {
          "month": "Nisan",
          "consumption": 1838952
        },
        {
          "month": "Mayıs",
          "consumption": 2025394
        },
        {
          "month": "Haziran",
          "consumption": 1865065
        },
        {
          "month": "Temmuz",
          "consumption": 1887942
        },
        {
          "month": "Ağustos",
          "consumption": 1788177
        },
        {
          "month": "Eylül",
          "consumption": 1528429
        },
        {
          "month": "Ekim",
          "consumption": 1683368
        },
        {
          "month": "Kasım",
          "consumption": 1395297
        },
        {
          "month": "Aralık",
          "consumption": 1428821
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 1407255
        },
        {
          "month": "Şubat",
          "consumption": 1077754
        },
        {
          "month": "Mart",
          "consumption": 1328969
        },
        {
          "month": "Nisan",
          "consumption": 1547868
        },
        {
          "month": "Mayıs",
          "consumption": 1677025
        },
        {
          "month": "Haziran",
          "consumption": 1991228
        },
        {
          "month": "Temmuz",
          "consumption": 2051207
        },
        {
          "month": "Ağustos",
          "consumption": 1816573
        },
        {
          "month": "Eylül",
          "consumption": 1446668
        },
        {
          "month": "Ekim",
          "consumption": 1313165
        },
        {
          "month": "Kasım",
          "consumption": 1427170
        },
        {
          "month": "Aralık",
          "consumption": 1402187
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 1022624
        },
        {
          "month": "Şubat",
          "consumption": 1287698
        },
        {
          "month": "Mart",
          "consumption": 1346190
        },
        {
          "month": "Nisan",
          "consumption": 1501661
        },
        {
          "month": "Mayıs",
          "consumption": 1466237
        },
        {
          "month": "Haziran",
          "consumption": 1930312
        },
        {
          "month": "Temmuz",
          "consumption": 1861156
        },
        {
          "month": "Ağustos",
          "consumption": 1884138
        },
        {
          "month": "Eylül",
          "consumption": 1608891
        },
        {
          "month": "Ekim",
          "consumption": 1582217
        },
        {
          "month": "Kasım",
          "consumption": 1264376
        },
        {
          "month": "Aralık",
          "consumption": 1325130
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 969770
        },
        {
          "month": "Şubat",
          "consumption": 1279567
        },
        {
          "month": "Mart",
          "consumption": 1258421
        },
        {
          "month": "Nisan",
          "consumption": 1472896
        },
        {
          "month": "Mayıs",
          "consumption": 1331361
        },
        {
          "month": "Haziran",
          "consumption": 1567051
        },
        {
          "month": "Temmuz",
          "consumption": 1765882
        },
        {
          "month": "Ağustos",
          "consumption": 1506334
        },
        {
          "month": "Eylül",
          "consumption": 1435851
        },
        {
          "month": "Ekim",
          "consumption": 1405415
        },
        {
          "month": "Kasım",
          "consumption": 1103365
        },
        {
          "month": "Aralık",
          "consumption": 1115923
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 9471.66
        },
        {
          "month": "Şubat",
          "emissions": 8987.79
        },
        {
          "month": "Mart",
          "emissions": 7582.43
        },
        {
          "month": "Nisan",
          "emissions": 6802.16
        },
        {
          "month": "Mayıs",
          "emissions": 6686.08
        },
        {
          "month": "Haziran",
          "emissions": 7182.74
        },
        {
          "month": "Temmuz",
          "emissions": 8575.38
        },
        {
          "month": "Ağustos",
          "emissions": 9096.11
        },
        {
          "month": "Eylül",
          "emissions": 7426.34
        },
        {
          "month": "Ekim",
          "emissions": 6988.97
        },
        {
          "month": "Kasım",
          "emissions": 8765.01
        },
        {
          "month": "Aralık",
          "emissions": 9327.89
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 9150.02
        },
        {
          "month": "Şubat",
          "emissions": 8457.23
        },
        {
          "month": "Mart",
          "emissions": 7665.01
        },
        {
          "month": "Nisan",
          "emissions": 7158.77
        },
        {
          "month": "Mayıs",
          "emissions": 6414.22
        },
        {
          "month": "Haziran",
          "emissions": 6752.68
        },
        {
          "month": "Temmuz",
          "emissions": 7922.78
        },
        {
          "month": "Ağustos",
          "emissions": 8600.97
        },
        {
          "month": "Eylül",
          "emissions": 7073.19
        },
        {
          "month": "Ekim",
          "emissions": 6950.15
        },
        {
          "month": "Kasım",
          "emissions": 7704.07
        },
        {
          "month": "Aralık",
          "emissions": 7782.19
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 7518.87
        },
        {
          "month": "Şubat",
          "emissions": 7259.06
        },
        {
          "month": "Mart",
          "emissions": 6808.68
        },
        {
          "month": "Nisan",
          "emissions": 6651.97
        },
        {
          "month": "Mayıs",
          "emissions": 5208.71
        },
        {
          "month": "Haziran",
          "emissions": 6825.63
        },
        {
          "month": "Temmuz",
          "emissions": 7249.07
        },
        {
          "month": "Ağustos",
          "emissions": 8120.66
        },
        {
          "month": "Eylül",
          "emissions": 5801.93
        },
        {
          "month": "Ekim",
          "emissions": 6306.16
        },
        {
          "month": "Kasım",
          "emissions": 6577.76
        },
        {
          "month": "Aralık",
          "emissions": 7960.43
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 7261.08
        },
        {
          "month": "Şubat",
          "emissions": 7379.62
        },
        {
          "month": "Mart",
          "emissions": 6002.33
        },
        {
          "month": "Nisan",
          "emissions": 6178.66
        },
        {
          "month": "Mayıs",
          "emissions": 5110.44
        },
        {
          "month": "Haziran",
          "emissions": 5914.63
        },
        {
          "month": "Temmuz",
          "emissions": 6778.15
        },
        {
          "month": "Ağustos",
          "emissions": 6372.05
        },
        {
          "month": "Eylül",
          "emissions": 6183.79
        },
        {
          "month": "Ekim",
          "emissions": 6012.66
        },
        {
          "month": "Kasım",
          "emissions": 6100.33
        },
        {
          "month": "Aralık",
          "emissions": 7742.37
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 6528.29
        },
        {
          "month": "Şubat",
          "emissions": 6954.25
        },
        {
          "month": "Mart",
          "emissions": 5364.86
        },
        {
          "month": "Nisan",
          "emissions": 5414.64
        },
        {
          "month": "Mayıs",
          "emissions": 5113.19
        },
        {
          "month": "Haziran",
          "emissions": 6207.33
        },
        {
          "month": "Temmuz",
          "emissions": 6112.71
        },
        {
          "month": "Ağustos",
          "emissions": 6002.48
        },
        {
          "month": "Eylül",
          "emissions": 6021.61
        },
        {
          "month": "Ekim",
          "emissions": 5727.68
        },
        {
          "month": "Kasım",
          "emissions": 6075.52
        },
        {
          "month": "Aralık",
          "emissions": 6547.24
        }
      ]
    }
  },
  {
    "id": 2,
    "name": "Şehitler Kültür Merkezi",
    "type": "Kamu",
    "address": "Yarbay şemsettin mahallesi 3925 sokak no:5 Tarsus/Mersin",
    "latitude": 36.9372243,
    "longitude": 34.926723,
    "area": 3500,
    "floors": 2,
    "year": 2020,
    "scores": {
      "ENV-E01": "D",
      "ENV-E02": "150-250",
      "ENV-E03": "150-250",
      "ENV-E04": "Doğalgaz",
      "ENV-E05": "Orta",
      "ENV-E06": "Split Klima",
      "ENV-E07": "Orta",
      "ENV-E08": "Kısmi",
      "ENV-E09": "0.3-0.5",
      "ENV-E10": "Kısmi",
      "ENV-E11": "Çift Cam",
      "ENV-E12": "1.4-2.5",
      "ENV-E13": "LED",
      "ENV-R01": "Planlama",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "%1-10",
      "ENV-C01": "40-60",
      "ENV-C02": "Orta",
      "ENV-C03": "Orta",
      "ENV-C04": "2030-2040",
      "ENV-W01": "600-1000",
      "ENV-W02": "1.0-2.0 m³/m²",
      "ENV-W03": "Kısmi",
      "ENV-A01": "Temel",
      "ENV-A02": "%30-50",
      "ENV-A04": "Büyük Ölçüde",
      "ENV-L01": "Güncel",
      "ENV-L03": "Orta-Düşük",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "%15-30",
      "ENV-P01": "Orta-Düşük",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Düşük",
      "ENV-P04": "Orta-Yüksek",
      "ENV-P08": "Orta-Düşük",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Düşük",
      "ENV-T02": "Kısmen Uyumlu",
      "ENV-T03": "Orta",
      "ENV-M01": "%10-30",
      "ENV-M02": "Temel",
      "ENV-U01": "Orta",
      "ENV-U02": "Orta",
      "ENV-U03": "Temel",
      "ENV-U05": "Kısmi",
      "ENV-B01": "Standart",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Süresi Dolmak Üzere",
      "SOC-HS03": "Büyük Ölçüde",
      "SOC-HS04": "İyi",
      "SOC-HS05": "Temel",
      "SOC-HS07": "800-1000 ppm",
      "SOC-HS08": "Süresi Dolmak Üzere",
      "SOC-HS09": "Var",
      "SOC-AC01": "Büyük Ölçüde",
      "SOC-AC02": "Var",
      "SOC-AC03": "Var",
      "SOC-AC05": "Yok",
      "SOC-AC06": "Yakın",
      "SOC-AC07": "Büyük Ölçüde",
      "SOC-CF01": "%25-50",
      "SOC-CF02": "Yeterli",
      "SOC-CF03": "Zonlu",
      "SOC-CF05": "Orta",
      "SOC-CF06": "45-55 dB",
      "SOC-CF07": "7-10 L/s/kişi",
      "SOC-CF09": "Var",
      "SOC-CF10": "10-15 m²",
      "SOC-LB01": "Temel",
      "SOC-LB02": "Süresi Dolmak Üzere",
      "SOC-LB03": "Orta",
      "SOC-LB04": "Temel",
      "SOC-LB05": "Kısmi",
      "SOC-LB06": "Kısmen Uyumlu",
      "SOC-CM01": "Yok",
      "SOC-CM02": "Yok",
      "SOC-CM04": "Temel",
      "SOC-CM05": "Kontrollü",
      "SOC-CM06": "Orta",
      "SOC-CM07": "%25-50",
      "SOC-TN01": "%70-85",
      "SOC-TN03": "Temel",
      "SOC-TN04": "Temel",
      "SOC-SC01": "Temel",
      "SOC-SC02": "Temel",
      "SOC-SC03": "Mesai Saatleri",
      "SOC-SC04": "Var",
      "SOC-SC05": "Temel",
      "SOC-SC06": "Temel",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "Arada",
      "SOC-EM03": "Arada",
      "SOC-EM04": "Var",
      "SOC-EM05": "Var",
      "SOC-EM06": "Orta",
      "SOC-EM07": "Kısmi",
      "SOC-SI01": "Yok",
      "SOC-SI02": "Orta",
      "SOC-SI03": "Yakın",
      "SOC-SI04": "Orta",
      "SOC-SI05": "Orta",
      "SOC-SI06": "Yakın",
      "SOC-SI07": "Orta",
      "SOC-AH01": "%5-10",
      "SOC-AH02": "Orta",
      "SOC-AH04": "Temel",
      "SOC-WB01": "Var",
      "SOC-WB04": "Var",
      "SOC-WB05": "Var",
      "SOC-DG01": "Kablolu",
      "SOC-DG02": "Temel",
      "SOC-DG03": "Kısmi",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Sınırlı",
      "GOV-OW03": "Aktif",
      "GOV-OW04": "Süresi Dolmak Üzere",
      "GOV-OW05": "Kısmen",
      "GOV-OW06": "Süresi Dolmak Üzere",
      "GOV-OW07": "İpotek/Haciz Var",
      "GOV-CS01": "Büyük Ölçüde",
      "GOV-CS02": "Güncel",
      "GOV-CS03": "Güncel",
      "GOV-CS04": "Kamu",
      "GOV-CS05": "Güncel",
      "GOV-CS06": "Süresi Dolmak Üzere",
      "GOV-CT01": "Karma",
      "GOV-CT03": "3-5",
      "GOV-CT04": "Orta-Düşük",
      "GOV-CT05": "Orta",
      "GOV-CT06": "TÜFE+",
      "GOV-CT07": "Kısmi",
      "GOV-CT08": "Süresi Dolmak Üzere",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Güncel",
      "GOV-LC03": "Güncel",
      "GOV-LC04": "Güncel",
      "GOV-LC05": "Süresi Dolmak Üzere",
      "GOV-LC06": "Güncel",
      "GOV-TR01": "Şeffaf",
      "GOV-TR02": "Süresi Dolmak Üzere",
      "GOV-TR04": "Periyodik",
      "GOV-TR05": "Temel",
      "GOV-RM01": "Temel",
      "GOV-RM02": "Süresi Dolmak Üzere",
      "GOV-RM04": "Orta",
      "GOV-RM05": "Süresi Dolmak Üzere",
      "GOV-RM07": "Orta-Düşük",
      "GOV-ET01": "Temel",
      "GOV-ET03": "Anonim",
      "GOV-DP01": "Büyük Ölçüde",
      "GOV-DP02": "Kısmi",
      "GOV-DP03": "Temel",
      "GOV-DP06": "Süresi Dolmak Üzere",
      "GOV-SP01": "Temel",
      "GOV-SP02": "Temel",
      "GOV-SP03": "Orta-Düşük",
      "GOV-SP04": "Arada",
      "GOV-SP05": "Temel",
      "GOV-IC01": "İç",
      "GOV-IC02": "Temel",
      "GOV-IC06": "Var",
      "GOV-PM01": "Temel",
      "GOV-PM02": "Karma",
      "GOV-PM03": "Yıllık",
      "GOV-PM04": "%90-95",
      "GOV-PM05": "Orta",
      "GOV-PM06": "%70-85",
      "GOV-SG01": "Karbon Azaltma",
      "GOV-SG02": "Yönetici",
      "GOV-SG03": "Ölçülebilir",
      "GOV-SG05": "2040",
      "GOV-SG06": "Planlama",
      "ENV-W06": "Kısmen",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Yüksek",
      "ENV-P07": "Orta",
      "ENV-T04": "Yüksek",
      "ENV-T05": "Orta-Yüksek",
      "ENV-T06": "Orta",
      "ENV-S03": "Yok",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "Yok",
      "ENV-M05": "Yok",
      "ENV-U04": "2-5",
      "ENV-U06": "Yakın",
      "ENV-B04": "20-40",
      "ENV-B05": "<%20",
      "SOC-HS10": "Kısmen",
      "SOC-AC08": "3-5",
      "SOC-LB07": "<%25",
      "SOC-LB08": "5-6",
      "SOC-TN07": "Temel",
      "SOC-AH05": "Orta",
      "SOC-AH06": "Var",
      "SOC-WB06": "Temel",
      "SOC-WB07": "5-6",
      "GOV-CS07": "Yok",
      "GOV-LC07": "Bilinmiyor",
      "GOV-LC08": "Uygun Değil",
      "GOV-LC09": "Orta",
      "GOV-TR06": "Orta",
      "GOV-TR07": "Kısmen",
      "GOV-RM08": "Nadiren",
      "GOV-ET05": "Orta",
      "GOV-ET06": "Temel",
      "GOV-ET07": "Sık",
      "GOV-SP06": "Yok",
      "GOV-PM07": "Süresi Dolmak Üzere",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-C05": "Yok",
      "ENV-A03": "Yok",
      "ENV-L02": "Yok/Gerekli Değil",
      "ENV-L04": "Düşük",
      "ENV-L09": "Orta",
      "ENV-P05": "Orta-Düşük",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Yok/Geçersiz",
      "ENV-M03": "%25-50",
      "ENV-B02": "Yok",
      "ENV-B03": "Yok",
      "SOC-HS06": "Var",
      "SOC-AC04": "Var",
      "SOC-CF04": "Yok",
      "SOC-CF08": "Yok",
      "SOC-CM03": "İyi",
      "SOC-TN02": "Temel",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Temel",
      "SOC-AH03": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-DG04": "Temel",
      "GOV-CT02": "Yok",
      "GOV-TR03": "Kısmen",
      "GOV-RM03": "Temel",
      "GOV-RM06": "1-2 saat",
      "GOV-ET02": "<%25",
      "GOV-ET04": "Temel",
      "GOV-DP04": "Temel",
      "GOV-DP05": "24-48 saat",
      "GOV-IC03": "1-4 saat",
      "GOV-IC04": "Yıllık",
      "GOV-IC05": "2 Yılda 1",
      "GOV-OW08": "3-5",
      "ENV-W04": "Yok",
      "ENV-W05": "Yok",
      "GOV-SG04": "Temel"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 878401
        },
        {
          "month": "Şubat",
          "consumption": 860734
        },
        {
          "month": "Mart",
          "consumption": 702600
        },
        {
          "month": "Nisan",
          "consumption": 769958
        },
        {
          "month": "Mayıs",
          "consumption": 769310
        },
        {
          "month": "Haziran",
          "consumption": 856976
        },
        {
          "month": "Temmuz",
          "consumption": 873715
        },
        {
          "month": "Ağustos",
          "consumption": 938431
        },
        {
          "month": "Eylül",
          "consumption": 909251
        },
        {
          "month": "Ekim",
          "consumption": 706193
        },
        {
          "month": "Kasım",
          "consumption": 850344
        },
        {
          "month": "Aralık",
          "consumption": 839533
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 753853
        },
        {
          "month": "Şubat",
          "consumption": 694231
        },
        {
          "month": "Mart",
          "consumption": 678220
        },
        {
          "month": "Nisan",
          "consumption": 638422
        },
        {
          "month": "Mayıs",
          "consumption": 681706
        },
        {
          "month": "Haziran",
          "consumption": 895518
        },
        {
          "month": "Temmuz",
          "consumption": 984895
        },
        {
          "month": "Ağustos",
          "consumption": 987290
        },
        {
          "month": "Eylül",
          "consumption": 735046
        },
        {
          "month": "Ekim",
          "consumption": 745832
        },
        {
          "month": "Kasım",
          "consumption": 741203
        },
        {
          "month": "Aralık",
          "consumption": 858062
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 791792
        },
        {
          "month": "Şubat",
          "consumption": 674656
        },
        {
          "month": "Mart",
          "consumption": 717504
        },
        {
          "month": "Nisan",
          "consumption": 649419
        },
        {
          "month": "Mayıs",
          "consumption": 713340
        },
        {
          "month": "Haziran",
          "consumption": 860220
        },
        {
          "month": "Temmuz",
          "consumption": 900824
        },
        {
          "month": "Ağustos",
          "consumption": 822180
        },
        {
          "month": "Eylül",
          "consumption": 813330
        },
        {
          "month": "Ekim",
          "consumption": 650051
        },
        {
          "month": "Kasım",
          "consumption": 782108
        },
        {
          "month": "Aralık",
          "consumption": 797674
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 717059
        },
        {
          "month": "Şubat",
          "consumption": 647430
        },
        {
          "month": "Mart",
          "consumption": 660274
        },
        {
          "month": "Nisan",
          "consumption": 642327
        },
        {
          "month": "Mayıs",
          "consumption": 691229
        },
        {
          "month": "Haziran",
          "consumption": 769324
        },
        {
          "month": "Temmuz",
          "consumption": 795526
        },
        {
          "month": "Ağustos",
          "consumption": 877226
        },
        {
          "month": "Eylül",
          "consumption": 706967
        },
        {
          "month": "Ekim",
          "consumption": 626500
        },
        {
          "month": "Kasım",
          "consumption": 700540
        },
        {
          "month": "Aralık",
          "consumption": 670166
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 639732
        },
        {
          "month": "Şubat",
          "consumption": 679115
        },
        {
          "month": "Mart",
          "consumption": 581035
        },
        {
          "month": "Nisan",
          "consumption": 615620
        },
        {
          "month": "Mayıs",
          "consumption": 671608
        },
        {
          "month": "Haziran",
          "consumption": 752594
        },
        {
          "month": "Temmuz",
          "consumption": 827217
        },
        {
          "month": "Ağustos",
          "consumption": 721545
        },
        {
          "month": "Eylül",
          "consumption": 672879
        },
        {
          "month": "Ekim",
          "consumption": 587580
        },
        {
          "month": "Kasım",
          "consumption": 690242
        },
        {
          "month": "Aralık",
          "consumption": 713546
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 204490
        },
        {
          "month": "Şubat",
          "consumption": 223709
        },
        {
          "month": "Mart",
          "consumption": 233548
        },
        {
          "month": "Nisan",
          "consumption": 239975
        },
        {
          "month": "Mayıs",
          "consumption": 284825
        },
        {
          "month": "Haziran",
          "consumption": 252844
        },
        {
          "month": "Temmuz",
          "consumption": 330152
        },
        {
          "month": "Ağustos",
          "consumption": 271820
        },
        {
          "month": "Eylül",
          "consumption": 248386
        },
        {
          "month": "Ekim",
          "consumption": 240914
        },
        {
          "month": "Kasım",
          "consumption": 205701
        },
        {
          "month": "Aralık",
          "consumption": 181921
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 210668
        },
        {
          "month": "Şubat",
          "consumption": 191265
        },
        {
          "month": "Mart",
          "consumption": 218342
        },
        {
          "month": "Nisan",
          "consumption": 217436
        },
        {
          "month": "Mayıs",
          "consumption": 249901
        },
        {
          "month": "Haziran",
          "consumption": 246948
        },
        {
          "month": "Temmuz",
          "consumption": 301064
        },
        {
          "month": "Ağustos",
          "consumption": 325471
        },
        {
          "month": "Eylül",
          "consumption": 271209
        },
        {
          "month": "Ekim",
          "consumption": 227311
        },
        {
          "month": "Kasım",
          "consumption": 217938
        },
        {
          "month": "Aralık",
          "consumption": 201180
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 181962
        },
        {
          "month": "Şubat",
          "consumption": 157891
        },
        {
          "month": "Mart",
          "consumption": 204025
        },
        {
          "month": "Nisan",
          "consumption": 191740
        },
        {
          "month": "Mayıs",
          "consumption": 235805
        },
        {
          "month": "Haziran",
          "consumption": 253093
        },
        {
          "month": "Temmuz",
          "consumption": 294410
        },
        {
          "month": "Ağustos",
          "consumption": 240730
        },
        {
          "month": "Eylül",
          "consumption": 242909
        },
        {
          "month": "Ekim",
          "consumption": 234794
        },
        {
          "month": "Kasım",
          "consumption": 189311
        },
        {
          "month": "Aralık",
          "consumption": 175133
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 159797
        },
        {
          "month": "Şubat",
          "consumption": 190090
        },
        {
          "month": "Mart",
          "consumption": 166930
        },
        {
          "month": "Nisan",
          "consumption": 230285
        },
        {
          "month": "Mayıs",
          "consumption": 208134
        },
        {
          "month": "Haziran",
          "consumption": 262601
        },
        {
          "month": "Temmuz",
          "consumption": 239839
        },
        {
          "month": "Ağustos",
          "consumption": 270929
        },
        {
          "month": "Eylül",
          "consumption": 190430
        },
        {
          "month": "Ekim",
          "consumption": 210385
        },
        {
          "month": "Kasım",
          "consumption": 190208
        },
        {
          "month": "Aralık",
          "consumption": 150274
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 171288
        },
        {
          "month": "Şubat",
          "consumption": 158358
        },
        {
          "month": "Mart",
          "consumption": 158584
        },
        {
          "month": "Nisan",
          "consumption": 165979
        },
        {
          "month": "Mayıs",
          "consumption": 225928
        },
        {
          "month": "Haziran",
          "consumption": 243774
        },
        {
          "month": "Temmuz",
          "consumption": 234280
        },
        {
          "month": "Ağustos",
          "consumption": 214621
        },
        {
          "month": "Eylül",
          "consumption": 196918
        },
        {
          "month": "Ekim",
          "consumption": 215950
        },
        {
          "month": "Kasım",
          "consumption": 179740
        },
        {
          "month": "Aralık",
          "consumption": 158765
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 1467.4
        },
        {
          "month": "Şubat",
          "emissions": 1308.14
        },
        {
          "month": "Mart",
          "emissions": 1158.59
        },
        {
          "month": "Nisan",
          "emissions": 956.94
        },
        {
          "month": "Mayıs",
          "emissions": 1009.14
        },
        {
          "month": "Haziran",
          "emissions": 1170.43
        },
        {
          "month": "Temmuz",
          "emissions": 1316.66
        },
        {
          "month": "Ağustos",
          "emissions": 1278.95
        },
        {
          "month": "Eylül",
          "emissions": 1140.1
        },
        {
          "month": "Ekim",
          "emissions": 1021.46
        },
        {
          "month": "Kasım",
          "emissions": 1169.11
        },
        {
          "month": "Aralık",
          "emissions": 1371.11
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 1308.78
        },
        {
          "month": "Şubat",
          "emissions": 1219.61
        },
        {
          "month": "Mart",
          "emissions": 1040.41
        },
        {
          "month": "Nisan",
          "emissions": 1010.76
        },
        {
          "month": "Mayıs",
          "emissions": 918.09
        },
        {
          "month": "Haziran",
          "emissions": 1147.64
        },
        {
          "month": "Temmuz",
          "emissions": 1143.41
        },
        {
          "month": "Ağustos",
          "emissions": 1110.62
        },
        {
          "month": "Eylül",
          "emissions": 1065.77
        },
        {
          "month": "Ekim",
          "emissions": 979.4
        },
        {
          "month": "Kasım",
          "emissions": 1074.21
        },
        {
          "month": "Aralık",
          "emissions": 1269.72
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 1333.08
        },
        {
          "month": "Şubat",
          "emissions": 1261.82
        },
        {
          "month": "Mart",
          "emissions": 992.01
        },
        {
          "month": "Nisan",
          "emissions": 962.37
        },
        {
          "month": "Mayıs",
          "emissions": 943.37
        },
        {
          "month": "Haziran",
          "emissions": 961.09
        },
        {
          "month": "Temmuz",
          "emissions": 1100.3
        },
        {
          "month": "Ağustos",
          "emissions": 1206.47
        },
        {
          "month": "Eylül",
          "emissions": 976.38
        },
        {
          "month": "Ekim",
          "emissions": 833.71
        },
        {
          "month": "Kasım",
          "emissions": 1105.17
        },
        {
          "month": "Aralık",
          "emissions": 1112.96
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 1165.48
        },
        {
          "month": "Şubat",
          "emissions": 1002.45
        },
        {
          "month": "Mart",
          "emissions": 1006.97
        },
        {
          "month": "Nisan",
          "emissions": 839.75
        },
        {
          "month": "Mayıs",
          "emissions": 746.51
        },
        {
          "month": "Haziran",
          "emissions": 931.54
        },
        {
          "month": "Temmuz",
          "emissions": 1013.46
        },
        {
          "month": "Ağustos",
          "emissions": 985.88
        },
        {
          "month": "Eylül",
          "emissions": 868.75
        },
        {
          "month": "Ekim",
          "emissions": 925.45
        },
        {
          "month": "Kasım",
          "emissions": 1051.6
        },
        {
          "month": "Aralık",
          "emissions": 1018.63
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 1009.2
        },
        {
          "month": "Şubat",
          "emissions": 976.07
        },
        {
          "month": "Mart",
          "emissions": 901.91
        },
        {
          "month": "Nisan",
          "emissions": 815.64
        },
        {
          "month": "Mayıs",
          "emissions": 729.22
        },
        {
          "month": "Haziran",
          "emissions": 880.02
        },
        {
          "month": "Temmuz",
          "emissions": 872.1
        },
        {
          "month": "Ağustos",
          "emissions": 1021.44
        },
        {
          "month": "Eylül",
          "emissions": 793.01
        },
        {
          "month": "Ekim",
          "emissions": 728.66
        },
        {
          "month": "Kasım",
          "emissions": 988.46
        },
        {
          "month": "Aralık",
          "emissions": 908.86
        }
      ]
    }
  },
  {
    "id": 3,
    "name": "İstanbul Finans Plaza",
    "type": "Ofis",
    "address": "Maslak, İstanbul",
    "latitude": 41.1086,
    "longitude": 29.012,
    "area": 35000,
    "floors": 28,
    "year": 2021,
    "scores": {
      "ENV-E01": "A",
      "ENV-E02": "0-50",
      "ENV-E03": "0-75",
      "ENV-E04": "Isı Pompası",
      "ENV-E05": "Yüksek",
      "ENV-E06": "Chiller + Isı Pompası",
      "ENV-E07": "Yüksek",
      "ENV-E08": "Tam",
      "ENV-E09": "< 0.3",
      "ENV-E10": "Tam",
      "ENV-E11": "Çift Low-E",
      "ENV-E12": "< 1.4",
      "ENV-E13": "LED + Akıllı Kontrol",
      "ENV-R01": "Var - Aktif",
      "ENV-R02": "100-250 kWp",
      "ENV-R03": "Tüketimin %25-50",
      "ENV-R04": "Var",
      "ENV-R05": "Hava Kaynaklı",
      "ENV-R06": "%50-100",
      "ENV-C01": "10-20",
      "ENV-C02": "Düşük",
      "ENV-C03": "Düşük",
      "ENV-C04": "2030 Öncesi",
      "ENV-C05": "Tam",
      "ENV-W01": "300-600",
      "ENV-W02": "0.5-1.0 m³/m²",
      "ENV-W03": "Tam",
      "ENV-W04": "İleri",
      "ENV-W05": "Uygulama",
      "ENV-A01": "Kapsamlı",
      "ENV-A02": "%70+",
      "ENV-A03": "Var",
      "ENV-A04": "Tam Uygun",
      "ENV-L01": "Güncel",
      "ENV-L02": "Güncel",
      "ENV-L03": "Düşük",
      "ENV-L04": "Düşük",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "%30+",
      "ENV-L09": "Yüksek",
      "ENV-P01": "Düşük",
      "ENV-P02": "Tam Kapsam",
      "ENV-P03": "Düşük",
      "ENV-P04": "Orta-Düşük",
      "ENV-P05": "Düşük",
      "ENV-P08": "Düşük",
      "ENV-P09": "Düşük Riskli Bölge",
      "ENV-T01": "Düşük",
      "ENV-T02": "Uyumlu",
      "ENV-T03": "Yüksek",
      "ENV-S01": "Platinum",
      "ENV-S02": "Excellent",
      "ENV-S05": "Güncel",
      "ENV-M01": "<%10",
      "ENV-M02": "Kapsamlı",
      "ENV-M03": ">%50",
      "ENV-U01": "Çok Yakın",
      "ENV-U02": "Yüksek",
      "ENV-U03": "Kapsamlı",
      "ENV-U05": "Hazır",
      "ENV-B01": "Akıllı",
      "ENV-B02": "Var",
      "ENV-B03": "Var",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Güncel",
      "SOC-HS03": "Tam Uygun",
      "SOC-HS04": "Kapsamlı",
      "SOC-HS05": "Kapsamlı",
      "SOC-HS06": "Var",
      "SOC-HS07": "<800 ppm",
      "SOC-HS08": "Güncel",
      "SOC-HS09": "Var",
      "SOC-AC01": "Tam Uygun",
      "SOC-AC02": "Var",
      "SOC-AC03": "Var",
      "SOC-AC04": "Var",
      "SOC-AC05": "Var",
      "SOC-AC06": "Çok Yakın",
      "SOC-AC07": "Tam Uygun",
      "SOC-CF01": ">%50",
      "SOC-CF02": "Yeterli",
      "SOC-CF03": "Bireysel",
      "SOC-CF04": "Var",
      "SOC-CF05": "Çok İyi",
      "SOC-CF06": "<45 dB",
      "SOC-CF07": ">10 L/s/kişi",
      "SOC-CF08": "Var",
      "SOC-CF09": "Var",
      "SOC-CF10": ">15 m²",
      "SOC-LB01": "Kapsamlı",
      "SOC-LB02": "Güncel",
      "SOC-LB03": "Yüksek",
      "SOC-LB04": "Kapsamlı",
      "SOC-LB05": "Kapsamlı",
      "SOC-LB06": "Uyumlu",
      "SOC-CM01": "Var",
      "SOC-CM02": "Var",
      "SOC-CM03": "Var",
      "SOC-CM04": "Kapsamlı",
      "SOC-CM05": "Açık",
      "SOC-CM06": "Yüksek",
      "SOC-CM07": ">%50",
      "SOC-TN01": ">%85",
      "SOC-TN02": "Var",
      "SOC-TN03": "Çoklu Kanal",
      "SOC-TN04": "Kapsamlı",
      "SOC-TN05": "Var",
      "SOC-TN06": "Kapsamlı",
      "SOC-SC01": "Kapsamlı",
      "SOC-SC02": "Kapsamlı",
      "SOC-SC03": "7/24",
      "SOC-SC04": "Var",
      "SOC-SC05": "Kapsamlı",
      "SOC-SC06": "Kapsamlı",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "Yıllık",
      "SOC-EM03": "Yıllık",
      "SOC-EM04": "Var",
      "SOC-EM05": "Var",
      "SOC-EM06": "Çok Yakın",
      "SOC-EM07": "Tam",
      "SOC-SI01": "Var",
      "SOC-SI02": "Yüksek",
      "SOC-SI03": "Çok Yakın",
      "SOC-SI04": "Çok Yakın",
      "SOC-SI05": "Çok Yakın",
      "SOC-SI06": "Çok Yakın",
      "SOC-SI07": "Çok Yakın",
      "SOC-AH01": ">%10",
      "SOC-AH02": "Yüksek",
      "SOC-AH03": "Var",
      "SOC-AH04": "Kapsamlı",
      "SOC-WB01": "Var",
      "SOC-WB02": "Var",
      "SOC-WB03": "Var",
      "SOC-WB04": "Var",
      "SOC-WB05": "Var",
      "SOC-DG01": "Fiber",
      "SOC-DG02": "Kapsamlı",
      "SOC-DG03": "Tam",
      "SOC-DG04": "Var",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Aktif",
      "GOV-OW04": "Güncel",
      "GOV-OW05": "Tam Uygun",
      "GOV-OW06": "Güncel",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "Temiz",
      "GOV-CS01": "Tam Uygun",
      "GOV-CS02": "Güncel",
      "GOV-CS03": "Güncel",
      "GOV-CS04": "Profesyonel",
      "GOV-CS05": "Güncel",
      "GOV-CS06": "Güncel",
      "GOV-CT01": "Tam Dijital",
      "GOV-CT02": "Var",
      "GOV-CT03": "1-2",
      "GOV-CT04": "Düşük",
      "GOV-CT05": "Yüksek",
      "GOV-CT06": "Sabit",
      "GOV-CT07": "Tam",
      "GOV-CT08": "Güncel",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Güncel",
      "GOV-LC03": "Güncel",
      "GOV-LC04": "Güncel",
      "GOV-LC05": "Güncel",
      "GOV-LC06": "Güncel",
      "GOV-TR01": "Şeffaf",
      "GOV-TR02": "Güncel",
      "GOV-TR03": "Var",
      "GOV-TR04": "Anlık",
      "GOV-TR05": "Kapsamlı",
      "GOV-RM01": "Kapsamlı",
      "GOV-RM02": "Güncel",
      "GOV-RM03": "TCFD Uyumlu",
      "GOV-RM04": "Yeterli",
      "GOV-RM05": "Güncel",
      "GOV-RM06": "Güncel",
      "GOV-RM07": "Düşük",
      "GOV-ET01": "Kapsamlı",
      "GOV-ET02": "Kapsamlı",
      "GOV-ET03": "Anonim",
      "GOV-ET04": "Kapsamlı",
      "GOV-DP01": "Tam Uygun",
      "GOV-DP02": "Tam",
      "GOV-DP03": "Gelişmiş",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Var",
      "GOV-DP06": "Güncel",
      "GOV-SP01": "Kapsamlı",
      "GOV-SP02": "Kapsamlı",
      "GOV-SP03": "Düşük",
      "GOV-SP04": "Yıllık",
      "GOV-SP05": "Kapsamlı",
      "GOV-IC01": "Bağımsız",
      "GOV-IC02": "Kapsamlı",
      "GOV-IC03": "Var",
      "GOV-IC04": "Var",
      "GOV-IC05": "Var",
      "GOV-IC06": "Var",
      "GOV-PM01": "Kapsamlı",
      "GOV-PM02": "Dijital",
      "GOV-PM03": "Çeyreklik",
      "GOV-PM04": ">%95",
      "GOV-PM05": "Yüksek",
      "GOV-PM06": ">%85",
      "GOV-SG01": "Net Sıfır",
      "GOV-SG02": "Yönetim Kurulu",
      "GOV-SG03": "Ölçülebilir",
      "GOV-SG04": "Var",
      "GOV-SG05": "2030",
      "GOV-SG06": "Uygulama",
      "ENV-W06": "Yok",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Düşük",
      "ENV-P07": "Orta",
      "ENV-T04": "Düşük",
      "ENV-T05": "Düşük",
      "ENV-T06": "Düşük",
      "ENV-S03": "Altın",
      "ENV-S04": "Advanced",
      "ENV-S06": "Gold",
      "ENV-M04": ">%50",
      "ENV-M05": "Var",
      "ENV-U04": "5-10",
      "ENV-U06": "Orta",
      "ENV-B04": "80-100",
      "ENV-B05": ">%50",
      "SOC-HS10": "Yok",
      "SOC-AC08": "2-3",
      "SOC-LB07": ">%75",
      "SOC-LB08": "8-10",
      "SOC-TN07": "Kapsamlı",
      "SOC-AH05": "Düşük",
      "SOC-AH06": "Var",
      "SOC-WB06": "Kapsamlı",
      "SOC-WB07": "8-10",
      "GOV-CS07": "Otomatik",
      "GOV-LC07": "Yok",
      "GOV-LC08": "Tam Uygun",
      "GOV-LC09": "Düşük",
      "GOV-TR06": "Düşük",
      "GOV-TR07": "Tam Uygun",
      "GOV-RM08": "Yılda 2+",
      "GOV-ET05": "Düşük",
      "GOV-ET06": "Kapsamlı",
      "GOV-ET07": "Yok",
      "GOV-SP06": "ISO 27701",
      "GOV-PM07": "Güncel"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 9054810
        },
        {
          "month": "Şubat",
          "consumption": 7349862
        },
        {
          "month": "Mart",
          "consumption": 7318501
        },
        {
          "month": "Nisan",
          "consumption": 7057924
        },
        {
          "month": "Mayıs",
          "consumption": 7202345
        },
        {
          "month": "Haziran",
          "consumption": 9112638
        },
        {
          "month": "Temmuz",
          "consumption": 9500608
        },
        {
          "month": "Ağustos",
          "consumption": 8611700
        },
        {
          "month": "Eylül",
          "consumption": 7492944
        },
        {
          "month": "Ekim",
          "consumption": 7348687
        },
        {
          "month": "Kasım",
          "consumption": 7679466
        },
        {
          "month": "Aralık",
          "consumption": 9038514
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 8185524
        },
        {
          "month": "Şubat",
          "consumption": 7866466
        },
        {
          "month": "Mart",
          "consumption": 7254063
        },
        {
          "month": "Nisan",
          "consumption": 7425233
        },
        {
          "month": "Mayıs",
          "consumption": 7874477
        },
        {
          "month": "Haziran",
          "consumption": 8057792
        },
        {
          "month": "Temmuz",
          "consumption": 8167912
        },
        {
          "month": "Ağustos",
          "consumption": 9585383
        },
        {
          "month": "Eylül",
          "consumption": 8213055
        },
        {
          "month": "Ekim",
          "consumption": 7453706
        },
        {
          "month": "Kasım",
          "consumption": 7159247
        },
        {
          "month": "Aralık",
          "consumption": 7521432
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 8336985
        },
        {
          "month": "Şubat",
          "consumption": 6976304
        },
        {
          "month": "Mart",
          "consumption": 6747819
        },
        {
          "month": "Nisan",
          "consumption": 7209246
        },
        {
          "month": "Mayıs",
          "consumption": 6628446
        },
        {
          "month": "Haziran",
          "consumption": 8154464
        },
        {
          "month": "Temmuz",
          "consumption": 8953604
        },
        {
          "month": "Ağustos",
          "consumption": 8195669
        },
        {
          "month": "Eylül",
          "consumption": 8273300
        },
        {
          "month": "Ekim",
          "consumption": 6382463
        },
        {
          "month": "Kasım",
          "consumption": 7212437
        },
        {
          "month": "Aralık",
          "consumption": 6965896
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 7682824
        },
        {
          "month": "Şubat",
          "consumption": 6736227
        },
        {
          "month": "Mart",
          "consumption": 6196389
        },
        {
          "month": "Nisan",
          "consumption": 6354829
        },
        {
          "month": "Mayıs",
          "consumption": 6500503
        },
        {
          "month": "Haziran",
          "consumption": 7157456
        },
        {
          "month": "Temmuz",
          "consumption": 7991821
        },
        {
          "month": "Ağustos",
          "consumption": 7628008
        },
        {
          "month": "Eylül",
          "consumption": 7751948
        },
        {
          "month": "Ekim",
          "consumption": 6426404
        },
        {
          "month": "Kasım",
          "consumption": 7036773
        },
        {
          "month": "Aralık",
          "consumption": 7069490
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 7484409
        },
        {
          "month": "Şubat",
          "consumption": 6444501
        },
        {
          "month": "Mart",
          "consumption": 6722111
        },
        {
          "month": "Nisan",
          "consumption": 6116742
        },
        {
          "month": "Mayıs",
          "consumption": 6118779
        },
        {
          "month": "Haziran",
          "consumption": 6787893
        },
        {
          "month": "Temmuz",
          "consumption": 8511832
        },
        {
          "month": "Ağustos",
          "consumption": 8646043
        },
        {
          "month": "Eylül",
          "consumption": 6851208
        },
        {
          "month": "Ekim",
          "consumption": 6129879
        },
        {
          "month": "Kasım",
          "consumption": 7224080
        },
        {
          "month": "Aralık",
          "consumption": 7144105
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 2031014
        },
        {
          "month": "Şubat",
          "consumption": 1970486
        },
        {
          "month": "Mart",
          "consumption": 1875784
        },
        {
          "month": "Nisan",
          "consumption": 2308264
        },
        {
          "month": "Mayıs",
          "consumption": 2453284
        },
        {
          "month": "Haziran",
          "consumption": 3115112
        },
        {
          "month": "Temmuz",
          "consumption": 3390269
        },
        {
          "month": "Ağustos",
          "consumption": 3492708
        },
        {
          "month": "Eylül",
          "consumption": 2821208
        },
        {
          "month": "Ekim",
          "consumption": 2738766
        },
        {
          "month": "Kasım",
          "consumption": 2009338
        },
        {
          "month": "Aralık",
          "consumption": 1979951
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 1933791
        },
        {
          "month": "Şubat",
          "consumption": 1769406
        },
        {
          "month": "Mart",
          "consumption": 1931398
        },
        {
          "month": "Nisan",
          "consumption": 2455645
        },
        {
          "month": "Mayıs",
          "consumption": 2162470
        },
        {
          "month": "Haziran",
          "consumption": 2327862
        },
        {
          "month": "Temmuz",
          "consumption": 2510862
        },
        {
          "month": "Ağustos",
          "consumption": 3138662
        },
        {
          "month": "Eylül",
          "consumption": 2540979
        },
        {
          "month": "Ekim",
          "consumption": 2189498
        },
        {
          "month": "Kasım",
          "consumption": 1785838
        },
        {
          "month": "Aralık",
          "consumption": 2023250
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 1669081
        },
        {
          "month": "Şubat",
          "consumption": 1648972
        },
        {
          "month": "Mart",
          "consumption": 2219943
        },
        {
          "month": "Nisan",
          "consumption": 2314582
        },
        {
          "month": "Mayıs",
          "consumption": 2368263
        },
        {
          "month": "Haziran",
          "consumption": 2274140
        },
        {
          "month": "Temmuz",
          "consumption": 3016502
        },
        {
          "month": "Ağustos",
          "consumption": 3094606
        },
        {
          "month": "Eylül",
          "consumption": 2127249
        },
        {
          "month": "Ekim",
          "consumption": 2210652
        },
        {
          "month": "Kasım",
          "consumption": 1788188
        },
        {
          "month": "Aralık",
          "consumption": 1539602
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 1764265
        },
        {
          "month": "Şubat",
          "consumption": 1498165
        },
        {
          "month": "Mart",
          "consumption": 2010439
        },
        {
          "month": "Nisan",
          "consumption": 1891217
        },
        {
          "month": "Mayıs",
          "consumption": 2109949
        },
        {
          "month": "Haziran",
          "consumption": 2549575
        },
        {
          "month": "Temmuz",
          "consumption": 2970268
        },
        {
          "month": "Ağustos",
          "consumption": 2780778
        },
        {
          "month": "Eylül",
          "consumption": 2223951
        },
        {
          "month": "Ekim",
          "consumption": 1992600
        },
        {
          "month": "Kasım",
          "consumption": 2034028
        },
        {
          "month": "Aralık",
          "consumption": 1651155
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 1595586
        },
        {
          "month": "Şubat",
          "consumption": 1375766
        },
        {
          "month": "Mart",
          "consumption": 1934891
        },
        {
          "month": "Nisan",
          "consumption": 1835032
        },
        {
          "month": "Mayıs",
          "consumption": 2024656
        },
        {
          "month": "Haziran",
          "consumption": 1999100
        },
        {
          "month": "Temmuz",
          "consumption": 2213359
        },
        {
          "month": "Ağustos",
          "consumption": 2183547
        },
        {
          "month": "Eylül",
          "consumption": 1928172
        },
        {
          "month": "Ekim",
          "consumption": 1773909
        },
        {
          "month": "Kasım",
          "consumption": 1525080
        },
        {
          "month": "Aralık",
          "consumption": 1613006
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 14131.14
        },
        {
          "month": "Şubat",
          "emissions": 11835.62
        },
        {
          "month": "Mart",
          "emissions": 11011.6
        },
        {
          "month": "Nisan",
          "emissions": 10280.2
        },
        {
          "month": "Mayıs",
          "emissions": 9476.79
        },
        {
          "month": "Haziran",
          "emissions": 11792.23
        },
        {
          "month": "Temmuz",
          "emissions": 12572.18
        },
        {
          "month": "Ağustos",
          "emissions": 11139.11
        },
        {
          "month": "Eylül",
          "emissions": 10884.98
        },
        {
          "month": "Ekim",
          "emissions": 9282.72
        },
        {
          "month": "Kasım",
          "emissions": 11816.11
        },
        {
          "month": "Aralık",
          "emissions": 12534.97
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 11620.49
        },
        {
          "month": "Şubat",
          "emissions": 10925.87
        },
        {
          "month": "Mart",
          "emissions": 10715.39
        },
        {
          "month": "Nisan",
          "emissions": 8845.29
        },
        {
          "month": "Mayıs",
          "emissions": 8157.83
        },
        {
          "month": "Haziran",
          "emissions": 9943.56
        },
        {
          "month": "Temmuz",
          "emissions": 10251.75
        },
        {
          "month": "Ağustos",
          "emissions": 10918.15
        },
        {
          "month": "Eylül",
          "emissions": 9991.83
        },
        {
          "month": "Ekim",
          "emissions": 8551.97
        },
        {
          "month": "Kasım",
          "emissions": 11392.78
        },
        {
          "month": "Aralık",
          "emissions": 12806.39
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 12084.09
        },
        {
          "month": "Şubat",
          "emissions": 11212.46
        },
        {
          "month": "Mart",
          "emissions": 8985.44
        },
        {
          "month": "Nisan",
          "emissions": 8651.41
        },
        {
          "month": "Mayıs",
          "emissions": 8706.94
        },
        {
          "month": "Haziran",
          "emissions": 10279.19
        },
        {
          "month": "Temmuz",
          "emissions": 10390.24
        },
        {
          "month": "Ağustos",
          "emissions": 11151.83
        },
        {
          "month": "Eylül",
          "emissions": 8303.11
        },
        {
          "month": "Ekim",
          "emissions": 8439.15
        },
        {
          "month": "Kasım",
          "emissions": 9431.6
        },
        {
          "month": "Aralık",
          "emissions": 11809.54
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 11590.08
        },
        {
          "month": "Şubat",
          "emissions": 10409.51
        },
        {
          "month": "Mart",
          "emissions": 8629.57
        },
        {
          "month": "Nisan",
          "emissions": 8612.83
        },
        {
          "month": "Mayıs",
          "emissions": 6780.27
        },
        {
          "month": "Haziran",
          "emissions": 9108.27
        },
        {
          "month": "Temmuz",
          "emissions": 9428.55
        },
        {
          "month": "Ağustos",
          "emissions": 9482.31
        },
        {
          "month": "Eylül",
          "emissions": 7559.29
        },
        {
          "month": "Ekim",
          "emissions": 7269.8
        },
        {
          "month": "Kasım",
          "emissions": 9237.22
        },
        {
          "month": "Aralık",
          "emissions": 10203.68
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 9698.86
        },
        {
          "month": "Şubat",
          "emissions": 8484.01
        },
        {
          "month": "Mart",
          "emissions": 7691.45
        },
        {
          "month": "Nisan",
          "emissions": 7644.85
        },
        {
          "month": "Mayıs",
          "emissions": 6453.56
        },
        {
          "month": "Haziran",
          "emissions": 7736.76
        },
        {
          "month": "Temmuz",
          "emissions": 9518.14
        },
        {
          "month": "Ağustos",
          "emissions": 8866.68
        },
        {
          "month": "Eylül",
          "emissions": 7924.2
        },
        {
          "month": "Ekim",
          "emissions": 7052.91
        },
        {
          "month": "Kasım",
          "emissions": 8230.47
        },
        {
          "month": "Aralık",
          "emissions": 9677.52
        }
      ]
    }
  },
  {
    "id": 4,
    "name": "Ankara Kızılay İş Merkezi",
    "type": "Ofis",
    "address": "Kızılay, Ankara",
    "latitude": 39.9208,
    "longitude": 32.8541,
    "area": 18000,
    "floors": 15,
    "year": 2015,
    "scores": {
      "ENV-E01": "B",
      "ENV-E02": "50-100",
      "ENV-E03": "75-150",
      "ENV-E04": "VRF/VRV",
      "ENV-E05": "Yüksek",
      "ENV-E06": "VRF/VRV",
      "ENV-E07": "Orta",
      "ENV-E08": "Tam",
      "ENV-E09": "0.3-0.5",
      "ENV-E10": "Kısmi",
      "ENV-E11": "Çift Cam",
      "ENV-E12": "1.4-2.5",
      "ENV-E13": "LED",
      "ENV-R01": "Planlama",
      "ENV-R02": "Yok",
      "ENV-R03": "Tüketimin <%5",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "%1-10",
      "ENV-C01": "40-60",
      "ENV-C02": "Orta",
      "ENV-C03": "Orta",
      "ENV-C04": "2030-2040",
      "ENV-C05": "Kısmi",
      "ENV-W01": "600-1000",
      "ENV-W02": "1.0-2.0 m³/m²",
      "ENV-W03": "Kısmi",
      "ENV-W04": "Temel",
      "ENV-W05": "Planlama",
      "ENV-A01": "Temel",
      "ENV-A02": "%50-70",
      "ENV-A03": "Yok",
      "ENV-A04": "Büyük Ölçüde",
      "ENV-L01": "Güncel",
      "ENV-L02": "Süresi Dolmak Üzere",
      "ENV-L03": "Orta-Düşük",
      "ENV-L04": "Orta-Düşük",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "%15-30",
      "ENV-L09": "Orta",
      "ENV-P01": "Orta-Düşük",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Düşük",
      "ENV-P04": "Orta-Düşük",
      "ENV-P05": "Orta-Düşük",
      "ENV-P08": "Orta-Düşük",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Düşük",
      "ENV-T02": "Kısmen Uyumlu",
      "ENV-T03": "Orta",
      "ENV-S01": "Certified",
      "ENV-S02": "Good",
      "ENV-S05": "Güncel",
      "ENV-M01": "%10-30",
      "ENV-M02": "Temel",
      "ENV-M03": "%30-50",
      "ENV-U01": "Yakın",
      "ENV-U02": "Orta",
      "ENV-U03": "Temel",
      "ENV-U05": "Kısmi",
      "ENV-B01": "Standart",
      "ENV-B02": "Var",
      "ENV-B03": "Yok",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Güncel",
      "SOC-HS03": "Büyük Ölçüde",
      "SOC-HS04": "İyi",
      "SOC-HS05": "Temel",
      "SOC-HS06": "Var",
      "SOC-HS07": "800-1000 ppm",
      "SOC-HS08": "Güncel",
      "SOC-HS09": "Var",
      "SOC-AC01": "Büyük Ölçüde",
      "SOC-AC02": "Var",
      "SOC-AC03": "Var",
      "SOC-AC04": "Var",
      "SOC-AC05": "Var",
      "SOC-AC06": "Yakın",
      "SOC-AC07": "Büyük Ölçüde",
      "SOC-CF01": "%30-50",
      "SOC-CF02": "Yeterli",
      "SOC-CF03": "Bireysel",
      "SOC-CF04": "Var",
      "SOC-CF05": "İyi",
      "SOC-CF06": "45-55 dB",
      "SOC-CF07": "8-10 L/s/kişi",
      "SOC-CF08": "Var",
      "SOC-CF09": "Yok",
      "SOC-CF10": "12-15 m²",
      "SOC-LB01": "İyi",
      "SOC-LB02": "Güncel",
      "SOC-LB03": "Orta",
      "SOC-LB04": "İyi",
      "SOC-LB05": "İyi",
      "SOC-LB06": "Uyumlu",
      "SOC-CM01": "Var",
      "SOC-CM02": "Var",
      "SOC-CM03": "Yok",
      "SOC-CM04": "İyi",
      "SOC-CM05": "Kısmi",
      "SOC-CM06": "Orta",
      "SOC-CM07": "%30-50",
      "SOC-TN01": "%70-85",
      "SOC-TN02": "Var",
      "SOC-TN03": "Çoklu Kanal",
      "SOC-TN04": "İyi",
      "SOC-TN05": "Var",
      "SOC-TN06": "İyi",
      "SOC-SC01": "İyi",
      "SOC-SC02": "İyi",
      "SOC-SC03": "İş Saati",
      "SOC-SC04": "Var",
      "SOC-SC05": "İyi",
      "SOC-SC06": "İyi",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "Yıllık",
      "SOC-EM03": "Yıllık",
      "SOC-EM04": "Var",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Yakın",
      "SOC-EM07": "Tam",
      "SOC-SI01": "Var",
      "SOC-SI02": "Orta",
      "SOC-SI03": "Yakın",
      "SOC-SI04": "Yakın",
      "SOC-SI05": "Yakın",
      "SOC-SI06": "Yakın",
      "SOC-SI07": "Yakın",
      "SOC-AH01": "%5-10",
      "SOC-AH02": "Orta",
      "SOC-AH03": "Var",
      "SOC-AH04": "İyi",
      "SOC-WB01": "Var",
      "SOC-WB02": "Var",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Var",
      "SOC-WB05": "Yok",
      "SOC-DG01": "Fiber",
      "SOC-DG02": "İyi",
      "SOC-DG03": "Tam",
      "SOC-DG04": "Var",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Aktif",
      "GOV-OW04": "Güncel",
      "GOV-OW05": "Büyük Ölçüde",
      "GOV-OW06": "Güncel",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "Temiz",
      "GOV-CS01": "Büyük Ölçüde",
      "GOV-CS02": "Güncel",
      "GOV-CS03": "Güncel",
      "GOV-CS04": "Profesyonel",
      "GOV-CS05": "Güncel",
      "GOV-CS06": "Süresi Dolmak Üzere",
      "GOV-CT01": "Karma",
      "GOV-CT02": "Var",
      "GOV-CT03": "3-5",
      "GOV-CT04": "Orta-Düşük",
      "GOV-CT05": "Orta",
      "GOV-CT06": "Sabit",
      "GOV-CT07": "Büyük Ölçüde",
      "GOV-CT08": "Güncel",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Güncel",
      "GOV-LC03": "Güncel",
      "GOV-LC04": "Güncel",
      "GOV-LC05": "Güncel",
      "GOV-LC06": "Süresi Dolmak Üzere",
      "GOV-TR01": "İyi",
      "GOV-TR02": "Güncel",
      "GOV-TR03": "Var",
      "GOV-TR04": "Günlük",
      "GOV-TR05": "İyi",
      "GOV-RM01": "İyi",
      "GOV-RM02": "Güncel",
      "GOV-RM03": "Kısmi",
      "GOV-RM04": "Yeterli",
      "GOV-RM05": "Güncel",
      "GOV-RM06": "Süresi Dolmak Üzere",
      "GOV-RM07": "Orta-Düşük",
      "GOV-ET01": "İyi",
      "GOV-ET02": "İyi",
      "GOV-ET03": "Anonim",
      "GOV-ET04": "İyi",
      "GOV-DP01": "Büyük Ölçüde",
      "GOV-DP02": "Büyük Ölçüde",
      "GOV-DP03": "Standart",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Var",
      "GOV-DP06": "Güncel",
      "GOV-SP01": "İyi",
      "GOV-SP02": "İyi",
      "GOV-SP03": "Orta-Düşük",
      "GOV-SP04": "Yıllık",
      "GOV-SP05": "İyi",
      "GOV-IC01": "Bağımsız",
      "GOV-IC02": "İyi",
      "GOV-IC03": "Var",
      "GOV-IC04": "Var",
      "GOV-IC05": "Var",
      "GOV-IC06": "Yok",
      "GOV-PM01": "İyi",
      "GOV-PM02": "Dijital",
      "GOV-PM03": "Aylık",
      "GOV-PM04": "%85-95",
      "GOV-PM05": "Orta",
      "GOV-PM06": "%70-85",
      "GOV-SG01": "%50 Azaltma",
      "GOV-SG02": "Üst Yönetim",
      "GOV-SG03": "Ölçülebilir",
      "GOV-SG04": "Var",
      "GOV-SG05": "2040",
      "GOV-SG06": "Uygulama",
      "ENV-W06": "Yok",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Düşük",
      "ENV-P07": "Orta",
      "ENV-T04": "Düşük",
      "ENV-T05": "Orta-Düşük",
      "ENV-T06": "Düşük",
      "ENV-S03": "Gümüş",
      "ENV-S04": "Certified",
      "ENV-S06": "Silver",
      "ENV-M04": "%25-50",
      "ENV-M05": "Var",
      "ENV-U04": "5-10",
      "ENV-U06": "Orta",
      "ENV-B04": "60-80",
      "ENV-B05": "%30-50",
      "SOC-HS10": "Yok",
      "SOC-AC08": "2-3",
      "SOC-LB07": "%50-75",
      "SOC-LB08": "7-8",
      "SOC-TN07": "Kapsamlı",
      "SOC-AH05": "Düşük",
      "SOC-AH06": "Var",
      "SOC-WB06": "İyi",
      "SOC-WB07": "7-8",
      "GOV-CS07": "Manuel",
      "GOV-LC07": "Yok",
      "GOV-LC08": "Büyük Ölçüde",
      "GOV-LC09": "Düşük",
      "GOV-TR06": "Düşük",
      "GOV-TR07": "Tam Uygun",
      "GOV-RM08": "Yılda 1",
      "GOV-ET05": "Düşük",
      "GOV-ET06": "İyi",
      "GOV-ET07": "Nadiren",
      "GOV-SP06": "KVKK Uyumlu",
      "GOV-PM07": "Güncel"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 3940668
        },
        {
          "month": "Şubat",
          "consumption": 3949704
        },
        {
          "month": "Mart",
          "consumption": 3914231
        },
        {
          "month": "Nisan",
          "consumption": 4038515
        },
        {
          "month": "Mayıs",
          "consumption": 4229275
        },
        {
          "month": "Haziran",
          "consumption": 4071456
        },
        {
          "month": "Temmuz",
          "consumption": 5278664
        },
        {
          "month": "Ağustos",
          "consumption": 5003531
        },
        {
          "month": "Eylül",
          "consumption": 3886243
        },
        {
          "month": "Ekim",
          "consumption": 3926799
        },
        {
          "month": "Kasım",
          "consumption": 4342161
        },
        {
          "month": "Aralık",
          "consumption": 4123797
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 3722716
        },
        {
          "month": "Şubat",
          "consumption": 3738431
        },
        {
          "month": "Mart",
          "consumption": 3973334
        },
        {
          "month": "Nisan",
          "consumption": 3646127
        },
        {
          "month": "Mayıs",
          "consumption": 3848348
        },
        {
          "month": "Haziran",
          "consumption": 4539473
        },
        {
          "month": "Temmuz",
          "consumption": 4267605
        },
        {
          "month": "Ağustos",
          "consumption": 4781758
        },
        {
          "month": "Eylül",
          "consumption": 3847756
        },
        {
          "month": "Ekim",
          "consumption": 3830960
        },
        {
          "month": "Kasım",
          "consumption": 3551895
        },
        {
          "month": "Aralık",
          "consumption": 4143161
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 3719031
        },
        {
          "month": "Şubat",
          "consumption": 3705968
        },
        {
          "month": "Mart",
          "consumption": 3250592
        },
        {
          "month": "Nisan",
          "consumption": 3398195
        },
        {
          "month": "Mayıs",
          "consumption": 3862024
        },
        {
          "month": "Haziran",
          "consumption": 3963460
        },
        {
          "month": "Temmuz",
          "consumption": 4576613
        },
        {
          "month": "Ağustos",
          "consumption": 4201478
        },
        {
          "month": "Eylül",
          "consumption": 3542761
        },
        {
          "month": "Ekim",
          "consumption": 3221699
        },
        {
          "month": "Kasım",
          "consumption": 3396236
        },
        {
          "month": "Aralık",
          "consumption": 3846679
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 3466163
        },
        {
          "month": "Şubat",
          "consumption": 3599050
        },
        {
          "month": "Mart",
          "consumption": 3658135
        },
        {
          "month": "Nisan",
          "consumption": 3232998
        },
        {
          "month": "Mayıs",
          "consumption": 3131342
        },
        {
          "month": "Haziran",
          "consumption": 4187891
        },
        {
          "month": "Temmuz",
          "consumption": 4128881
        },
        {
          "month": "Ağustos",
          "consumption": 4185002
        },
        {
          "month": "Eylül",
          "consumption": 3589162
        },
        {
          "month": "Ekim",
          "consumption": 3388013
        },
        {
          "month": "Kasım",
          "consumption": 3635046
        },
        {
          "month": "Aralık",
          "consumption": 3824908
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 3695398
        },
        {
          "month": "Şubat",
          "consumption": 3136037
        },
        {
          "month": "Mart",
          "consumption": 3277993
        },
        {
          "month": "Nisan",
          "consumption": 3125461
        },
        {
          "month": "Mayıs",
          "consumption": 3487618
        },
        {
          "month": "Haziran",
          "consumption": 3856552
        },
        {
          "month": "Temmuz",
          "consumption": 3690766
        },
        {
          "month": "Ağustos",
          "consumption": 4372270
        },
        {
          "month": "Eylül",
          "consumption": 3586434
        },
        {
          "month": "Ekim",
          "consumption": 3283180
        },
        {
          "month": "Kasım",
          "consumption": 3200266
        },
        {
          "month": "Aralık",
          "consumption": 3678556
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 1037380
        },
        {
          "month": "Şubat",
          "consumption": 876284
        },
        {
          "month": "Mart",
          "consumption": 1063073
        },
        {
          "month": "Nisan",
          "consumption": 1140058
        },
        {
          "month": "Mayıs",
          "consumption": 1460326
        },
        {
          "month": "Haziran",
          "consumption": 1468534
        },
        {
          "month": "Temmuz",
          "consumption": 1789209
        },
        {
          "month": "Ağustos",
          "consumption": 1725847
        },
        {
          "month": "Eylül",
          "consumption": 1222638
        },
        {
          "month": "Ekim",
          "consumption": 1209752
        },
        {
          "month": "Kasım",
          "consumption": 1008855
        },
        {
          "month": "Aralık",
          "consumption": 1100925
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 905606
        },
        {
          "month": "Şubat",
          "consumption": 836310
        },
        {
          "month": "Mart",
          "consumption": 1182278
        },
        {
          "month": "Nisan",
          "consumption": 1057102
        },
        {
          "month": "Mayıs",
          "consumption": 1321369
        },
        {
          "month": "Haziran",
          "consumption": 1538536
        },
        {
          "month": "Temmuz",
          "consumption": 1480312
        },
        {
          "month": "Ağustos",
          "consumption": 1554490
        },
        {
          "month": "Eylül",
          "consumption": 1218789
        },
        {
          "month": "Ekim",
          "consumption": 1083029
        },
        {
          "month": "Kasım",
          "consumption": 1034639
        },
        {
          "month": "Aralık",
          "consumption": 1046417
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 780965
        },
        {
          "month": "Şubat",
          "consumption": 884072
        },
        {
          "month": "Mart",
          "consumption": 931699
        },
        {
          "month": "Nisan",
          "consumption": 1061982
        },
        {
          "month": "Mayıs",
          "consumption": 1223217
        },
        {
          "month": "Haziran",
          "consumption": 1430615
        },
        {
          "month": "Temmuz",
          "consumption": 1588581
        },
        {
          "month": "Ağustos",
          "consumption": 1521621
        },
        {
          "month": "Eylül",
          "consumption": 1301660
        },
        {
          "month": "Ekim",
          "consumption": 1066301
        },
        {
          "month": "Kasım",
          "consumption": 865678
        },
        {
          "month": "Aralık",
          "consumption": 955066
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 735280
        },
        {
          "month": "Şubat",
          "consumption": 820946
        },
        {
          "month": "Mart",
          "consumption": 923182
        },
        {
          "month": "Nisan",
          "consumption": 1075751
        },
        {
          "month": "Mayıs",
          "consumption": 1099830
        },
        {
          "month": "Haziran",
          "consumption": 1271903
        },
        {
          "month": "Temmuz",
          "consumption": 1420994
        },
        {
          "month": "Ağustos",
          "consumption": 1466882
        },
        {
          "month": "Eylül",
          "consumption": 1308139
        },
        {
          "month": "Ekim",
          "consumption": 967550
        },
        {
          "month": "Kasım",
          "consumption": 827732
        },
        {
          "month": "Aralık",
          "consumption": 925491
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 760263
        },
        {
          "month": "Şubat",
          "consumption": 843661
        },
        {
          "month": "Mart",
          "consumption": 904599
        },
        {
          "month": "Nisan",
          "consumption": 1033853
        },
        {
          "month": "Mayıs",
          "consumption": 920588
        },
        {
          "month": "Haziran",
          "consumption": 1153525
        },
        {
          "month": "Temmuz",
          "consumption": 1071731
        },
        {
          "month": "Ağustos",
          "consumption": 1142170
        },
        {
          "month": "Eylül",
          "consumption": 970540
        },
        {
          "month": "Ekim",
          "consumption": 1010995
        },
        {
          "month": "Kasım",
          "consumption": 914279
        },
        {
          "month": "Aralık",
          "consumption": 842587
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 6160.81
        },
        {
          "month": "Şubat",
          "emissions": 5894.73
        },
        {
          "month": "Mart",
          "emissions": 5764.99
        },
        {
          "month": "Nisan",
          "emissions": 4982.7
        },
        {
          "month": "Mayıs",
          "emissions": 4903.68
        },
        {
          "month": "Haziran",
          "emissions": 5402.28
        },
        {
          "month": "Temmuz",
          "emissions": 6611.4
        },
        {
          "month": "Ağustos",
          "emissions": 6538.11
        },
        {
          "month": "Eylül",
          "emissions": 5723.5
        },
        {
          "month": "Ekim",
          "emissions": 4644.92
        },
        {
          "month": "Kasım",
          "emissions": 5377.76
        },
        {
          "month": "Aralık",
          "emissions": 6311.8
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 5670.37
        },
        {
          "month": "Şubat",
          "emissions": 6581.76
        },
        {
          "month": "Mart",
          "emissions": 4985.96
        },
        {
          "month": "Nisan",
          "emissions": 4246.36
        },
        {
          "month": "Mayıs",
          "emissions": 4869.43
        },
        {
          "month": "Haziran",
          "emissions": 4718.98
        },
        {
          "month": "Temmuz",
          "emissions": 6202.05
        },
        {
          "month": "Ağustos",
          "emissions": 5899.1
        },
        {
          "month": "Eylül",
          "emissions": 5161.63
        },
        {
          "month": "Ekim",
          "emissions": 5032.62
        },
        {
          "month": "Kasım",
          "emissions": 5468.41
        },
        {
          "month": "Aralık",
          "emissions": 5879.79
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 6030.58
        },
        {
          "month": "Şubat",
          "emissions": 5476.07
        },
        {
          "month": "Mart",
          "emissions": 4480.5
        },
        {
          "month": "Nisan",
          "emissions": 4279.24
        },
        {
          "month": "Mayıs",
          "emissions": 4427.53
        },
        {
          "month": "Haziran",
          "emissions": 4985.24
        },
        {
          "month": "Temmuz",
          "emissions": 5405.66
        },
        {
          "month": "Ağustos",
          "emissions": 5679.4
        },
        {
          "month": "Eylül",
          "emissions": 4779.4
        },
        {
          "month": "Ekim",
          "emissions": 4678.46
        },
        {
          "month": "Kasım",
          "emissions": 5419.37
        },
        {
          "month": "Aralık",
          "emissions": 5684.18
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 5238.29
        },
        {
          "month": "Şubat",
          "emissions": 4851.89
        },
        {
          "month": "Mart",
          "emissions": 4949.86
        },
        {
          "month": "Nisan",
          "emissions": 4011.63
        },
        {
          "month": "Mayıs",
          "emissions": 4161.86
        },
        {
          "month": "Haziran",
          "emissions": 4897.11
        },
        {
          "month": "Temmuz",
          "emissions": 4833.32
        },
        {
          "month": "Ağustos",
          "emissions": 5020.99
        },
        {
          "month": "Eylül",
          "emissions": 4467.13
        },
        {
          "month": "Ekim",
          "emissions": 3851.81
        },
        {
          "month": "Kasım",
          "emissions": 4453.46
        },
        {
          "month": "Aralık",
          "emissions": 5605.79
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 5131.79
        },
        {
          "month": "Şubat",
          "emissions": 5007.28
        },
        {
          "month": "Mart",
          "emissions": 4422.05
        },
        {
          "month": "Nisan",
          "emissions": 3948.19
        },
        {
          "month": "Mayıs",
          "emissions": 3851.71
        },
        {
          "month": "Haziran",
          "emissions": 4573.72
        },
        {
          "month": "Temmuz",
          "emissions": 4679.99
        },
        {
          "month": "Ağustos",
          "emissions": 4217.12
        },
        {
          "month": "Eylül",
          "emissions": 4344.17
        },
        {
          "month": "Ekim",
          "emissions": 3756.85
        },
        {
          "month": "Kasım",
          "emissions": 4603.03
        },
        {
          "month": "Aralık",
          "emissions": 4625.51
        }
      ]
    }
  },
  {
    "id": 5,
    "name": "İzmir Forum AVM",
    "type": "AVM",
    "address": "Bornova, İzmir",
    "latitude": 38.4637,
    "longitude": 27.2164,
    "area": 55000,
    "floors": 4,
    "year": 2010,
    "scores": {
      "ENV-E01": "C",
      "ENV-E02": "100-150",
      "ENV-E03": "150-250",
      "ENV-E04": "Doğalgaz",
      "ENV-E05": "Orta",
      "ENV-E06": "Split Klima",
      "ENV-E07": "Orta",
      "ENV-E08": "Kısmi",
      "ENV-E09": "0.5-0.8",
      "ENV-E10": "Kısmi",
      "ENV-E11": "Çift Cam",
      "ENV-E12": "1.4-2.5",
      "ENV-E13": "LED",
      "ENV-R01": "Yok",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "<%1",
      "ENV-C01": "60-100",
      "ENV-C02": "Orta",
      "ENV-C03": "Orta",
      "ENV-C04": "2040-2050",
      "ENV-C05": "Yok",
      "ENV-W01": "1000-1500",
      "ENV-W02": "1.0-2.0 m³/m²",
      "ENV-W03": "Kısmi",
      "ENV-W04": "Temel",
      "ENV-W05": "Yok",
      "ENV-A01": "Temel",
      "ENV-A02": "%30-50",
      "ENV-A03": "Yok",
      "ENV-A04": "Kısmen",
      "ENV-L01": "Güncel",
      "ENV-L02": "Süresi Dolmak Üzere",
      "ENV-L03": "Orta-Düşük",
      "ENV-L04": "Orta-Yüksek",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "%15-30",
      "ENV-L09": "Orta",
      "ENV-P01": "Orta-Düşük",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Düşük",
      "ENV-P04": "Orta-Düşük",
      "ENV-P05": "Orta-Düşük",
      "ENV-P08": "Orta-Düşük",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Düşük",
      "ENV-T02": "Kısmen Uyumlu",
      "ENV-T03": "Orta",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Süresi Dolmak Üzere",
      "ENV-M01": "%30-50",
      "ENV-M02": "Temel",
      "ENV-M03": "%10-30",
      "ENV-U01": "Yakın",
      "ENV-U02": "Orta",
      "ENV-U03": "Temel",
      "ENV-U05": "Kısmi",
      "ENV-B01": "Standart",
      "ENV-B02": "Yok",
      "ENV-B03": "Yok",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Süresi Dolmak Üzere",
      "SOC-HS03": "Büyük Ölçüde",
      "SOC-HS04": "Temel",
      "SOC-HS05": "Temel",
      "SOC-HS06": "Var",
      "SOC-HS07": "800-1000 ppm",
      "SOC-HS08": "Süresi Dolmak Üzere",
      "SOC-HS09": "Var",
      "SOC-AC01": "Büyük Ölçüde",
      "SOC-AC02": "Var",
      "SOC-AC03": "Var",
      "SOC-AC04": "Var",
      "SOC-AC05": "Var",
      "SOC-AC06": "Yakın",
      "SOC-AC07": "Büyük Ölçüde",
      "SOC-CF01": "%30-50",
      "SOC-CF02": "Yeterli",
      "SOC-CF03": "Merkezi",
      "SOC-CF04": "Var",
      "SOC-CF05": "Orta",
      "SOC-CF06": "55-65 dB",
      "SOC-CF07": "6-8 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "Temel",
      "SOC-LB02": "Süresi Dolmak Üzere",
      "SOC-LB03": "Orta",
      "SOC-LB04": "Temel",
      "SOC-LB05": "Temel",
      "SOC-LB06": "Kısmen Uyumlu",
      "SOC-CM01": "Var",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Temel",
      "SOC-CM05": "Kısmi",
      "SOC-CM06": "Orta",
      "SOC-CM07": "%30-50",
      "SOC-TN01": "%70-85",
      "SOC-TN02": "Var",
      "SOC-TN03": "Tek Kanal",
      "SOC-TN04": "Temel",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Temel",
      "SOC-SC01": "İyi",
      "SOC-SC02": "Kapsamlı",
      "SOC-SC03": "7/24",
      "SOC-SC04": "Var",
      "SOC-SC05": "Kapsamlı",
      "SOC-SC06": "İyi",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "Yıllık",
      "SOC-EM03": "2+ Yıl",
      "SOC-EM04": "Var",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Orta",
      "SOC-EM07": "Kısmi",
      "SOC-SI01": "Var",
      "SOC-SI02": "Yüksek",
      "SOC-SI03": "Çok Yakın",
      "SOC-SI04": "Çok Yakın",
      "SOC-SI05": "Çok Yakın",
      "SOC-SI06": "Çok Yakın",
      "SOC-SI07": "Yakın",
      "SOC-AH01": "<%5",
      "SOC-AH02": "Düşük",
      "SOC-AH03": "Yok",
      "SOC-AH04": "Temel",
      "SOC-WB01": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "Fiber",
      "SOC-DG02": "İyi",
      "SOC-DG03": "Tam",
      "SOC-DG04": "Var",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Pasif",
      "GOV-OW04": "Süresi Dolmak Üzere",
      "GOV-OW05": "Kısmen",
      "GOV-OW06": "Süresi Dolmak Üzere",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "İhlal",
      "GOV-CS01": "Kısmen",
      "GOV-CS02": "Güncel",
      "GOV-CS03": "Süresi Dolmak Üzere",
      "GOV-CS04": "Şirket İçi",
      "GOV-CS05": "Süresi Dolmak Üzere",
      "GOV-CS06": "Süresi Dolmak Üzere",
      "GOV-CT01": "Karma",
      "GOV-CT02": "Yok",
      "GOV-CT03": "5-10",
      "GOV-CT04": "Orta-Düşük",
      "GOV-CT05": "Orta",
      "GOV-CT06": "Değişken",
      "GOV-CT07": "Kısmi",
      "GOV-CT08": "Süresi Dolmak Üzere",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Güncel",
      "GOV-LC03": "Güncel",
      "GOV-LC04": "Süresi Dolmak Üzere",
      "GOV-LC05": "Süresi Dolmak Üzere",
      "GOV-LC06": "Süresi Dolmak Üzere",
      "GOV-TR01": "Temel",
      "GOV-TR02": "Süresi Dolmak Üzere",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Aylık",
      "GOV-TR05": "Temel",
      "GOV-RM01": "Temel",
      "GOV-RM02": "Süresi Dolmak Üzere",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Kısmi",
      "GOV-RM05": "Süresi Dolmak Üzere",
      "GOV-RM06": "Süresi Dolmak Üzere",
      "GOV-RM07": "Orta-Düşük",
      "GOV-ET01": "Temel",
      "GOV-ET02": "Temel",
      "GOV-ET03": "Var",
      "GOV-ET04": "Temel",
      "GOV-DP01": "Kısmen",
      "GOV-DP02": "Kısmi",
      "GOV-DP03": "Temel",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Yok",
      "GOV-DP06": "Süresi Dolmak Üzere",
      "GOV-SP01": "Temel",
      "GOV-SP02": "Temel",
      "GOV-SP03": "Orta-Düşük",
      "GOV-SP04": "2+ Yıl",
      "GOV-SP05": "Temel",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Temel",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Temel",
      "GOV-PM02": "Karma",
      "GOV-PM03": "Yıllık",
      "GOV-PM04": "%70-85",
      "GOV-PM05": "Orta",
      "GOV-PM06": "%60-70",
      "GOV-SG01": "Hedef Yok",
      "GOV-SG02": "Yok",
      "GOV-SG03": "Belirsiz",
      "GOV-SG04": "Yok",
      "GOV-SG05": "Yok",
      "GOV-SG06": "Yok",
      "ENV-W06": "Var",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Yüksek",
      "ENV-P07": "Orta",
      "ENV-T04": "Orta",
      "ENV-T05": "Orta",
      "ENV-T06": "Orta-Düşük",
      "ENV-S03": "Bronz",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "<%25",
      "ENV-M05": "Kısmi",
      "ENV-U04": "10+",
      "ENV-U06": "Çok Yakın",
      "ENV-B04": "40-60",
      "ENV-B05": "%20-30",
      "SOC-HS10": "Yok",
      "SOC-AC08": ">5",
      "SOC-LB07": "%25-50",
      "SOC-LB08": "6-7",
      "SOC-TN07": "Temel",
      "SOC-AH05": "Orta-Düşük",
      "SOC-AH06": "Kısmen",
      "SOC-WB06": "Temel",
      "SOC-WB07": "6-7",
      "GOV-CS07": "Temel",
      "GOV-LC07": "Bilinmiyor",
      "GOV-LC08": "Kısmen",
      "GOV-LC09": "Orta-Düşük",
      "GOV-TR06": "Orta-Düşük",
      "GOV-TR07": "Büyük Ölçüde",
      "GOV-RM08": "2 Yılda 1",
      "GOV-ET05": "Orta-Düşük",
      "GOV-ET06": "Temel",
      "GOV-ET07": "Bazen",
      "GOV-SP06": "Temel",
      "GOV-PM07": "Güncel"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 12466474
        },
        {
          "month": "Şubat",
          "consumption": 12587299
        },
        {
          "month": "Mart",
          "consumption": 12419797
        },
        {
          "month": "Nisan",
          "consumption": 11331589
        },
        {
          "month": "Mayıs",
          "consumption": 12151597
        },
        {
          "month": "Haziran",
          "consumption": 13293659
        },
        {
          "month": "Temmuz",
          "consumption": 14358974
        },
        {
          "month": "Ağustos",
          "consumption": 14074463
        },
        {
          "month": "Eylül",
          "consumption": 11974633
        },
        {
          "month": "Ekim",
          "consumption": 12449166
        },
        {
          "month": "Kasım",
          "consumption": 11972894
        },
        {
          "month": "Aralık",
          "consumption": 13611202
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 12391663
        },
        {
          "month": "Şubat",
          "consumption": 12875228
        },
        {
          "month": "Mart",
          "consumption": 10605242
        },
        {
          "month": "Nisan",
          "consumption": 10613663
        },
        {
          "month": "Mayıs",
          "consumption": 11143501
        },
        {
          "month": "Haziran",
          "consumption": 12460427
        },
        {
          "month": "Temmuz",
          "consumption": 13244518
        },
        {
          "month": "Ağustos",
          "consumption": 14159107
        },
        {
          "month": "Eylül",
          "consumption": 13112536
        },
        {
          "month": "Ekim",
          "consumption": 11698455
        },
        {
          "month": "Kasım",
          "consumption": 12846631
        },
        {
          "month": "Aralık",
          "consumption": 13499923
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 12022233
        },
        {
          "month": "Şubat",
          "consumption": 11684816
        },
        {
          "month": "Mart",
          "consumption": 11439016
        },
        {
          "month": "Nisan",
          "consumption": 9437932
        },
        {
          "month": "Mayıs",
          "consumption": 11007127
        },
        {
          "month": "Haziran",
          "consumption": 11406985
        },
        {
          "month": "Temmuz",
          "consumption": 13898244
        },
        {
          "month": "Ağustos",
          "consumption": 12796792
        },
        {
          "month": "Eylül",
          "consumption": 11045106
        },
        {
          "month": "Ekim",
          "consumption": 11836579
        },
        {
          "month": "Kasım",
          "consumption": 11707845
        },
        {
          "month": "Aralık",
          "consumption": 12561075
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 11395998
        },
        {
          "month": "Şubat",
          "consumption": 11408696
        },
        {
          "month": "Mart",
          "consumption": 10539085
        },
        {
          "month": "Nisan",
          "consumption": 9771052
        },
        {
          "month": "Mayıs",
          "consumption": 10999902
        },
        {
          "month": "Haziran",
          "consumption": 11954386
        },
        {
          "month": "Temmuz",
          "consumption": 12673475
        },
        {
          "month": "Ağustos",
          "consumption": 13588145
        },
        {
          "month": "Eylül",
          "consumption": 12039036
        },
        {
          "month": "Ekim",
          "consumption": 10605891
        },
        {
          "month": "Kasım",
          "consumption": 11156382
        },
        {
          "month": "Aralık",
          "consumption": 12265241
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 10821776
        },
        {
          "month": "Şubat",
          "consumption": 11116597
        },
        {
          "month": "Mart",
          "consumption": 9468861
        },
        {
          "month": "Nisan",
          "consumption": 9488017
        },
        {
          "month": "Mayıs",
          "consumption": 9717994
        },
        {
          "month": "Haziran",
          "consumption": 10624129
        },
        {
          "month": "Temmuz",
          "consumption": 11653945
        },
        {
          "month": "Ağustos",
          "consumption": 13132789
        },
        {
          "month": "Eylül",
          "consumption": 11150915
        },
        {
          "month": "Ekim",
          "consumption": 10431212
        },
        {
          "month": "Kasım",
          "consumption": 10284056
        },
        {
          "month": "Aralık",
          "consumption": 11253614
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 3147953
        },
        {
          "month": "Şubat",
          "consumption": 3179292
        },
        {
          "month": "Mart",
          "consumption": 3548897
        },
        {
          "month": "Nisan",
          "consumption": 3339750
        },
        {
          "month": "Mayıs",
          "consumption": 3841452
        },
        {
          "month": "Haziran",
          "consumption": 4079201
        },
        {
          "month": "Temmuz",
          "consumption": 4174290
        },
        {
          "month": "Ağustos",
          "consumption": 5058302
        },
        {
          "month": "Eylül",
          "consumption": 4265952
        },
        {
          "month": "Ekim",
          "consumption": 4214454
        },
        {
          "month": "Kasım",
          "consumption": 3007697
        },
        {
          "month": "Aralık",
          "consumption": 2695825
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 2495447
        },
        {
          "month": "Şubat",
          "consumption": 3206436
        },
        {
          "month": "Mart",
          "consumption": 3216480
        },
        {
          "month": "Nisan",
          "consumption": 3672049
        },
        {
          "month": "Mayıs",
          "consumption": 3508666
        },
        {
          "month": "Haziran",
          "consumption": 4478544
        },
        {
          "month": "Temmuz",
          "consumption": 5100709
        },
        {
          "month": "Ağustos",
          "consumption": 4567476
        },
        {
          "month": "Eylül",
          "consumption": 3455190
        },
        {
          "month": "Ekim",
          "consumption": 3177871
        },
        {
          "month": "Kasım",
          "consumption": 3516479
        },
        {
          "month": "Aralık",
          "consumption": 3215378
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 2981322
        },
        {
          "month": "Şubat",
          "consumption": 2811423
        },
        {
          "month": "Mart",
          "consumption": 3129232
        },
        {
          "month": "Nisan",
          "consumption": 3869092
        },
        {
          "month": "Mayıs",
          "consumption": 3753659
        },
        {
          "month": "Haziran",
          "consumption": 3967796
        },
        {
          "month": "Temmuz",
          "consumption": 3674180
        },
        {
          "month": "Ağustos",
          "consumption": 4435844
        },
        {
          "month": "Eylül",
          "consumption": 3502969
        },
        {
          "month": "Ekim",
          "consumption": 3042400
        },
        {
          "month": "Kasım",
          "consumption": 3404244
        },
        {
          "month": "Aralık",
          "consumption": 2585538
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 2508009
        },
        {
          "month": "Şubat",
          "consumption": 2662635
        },
        {
          "month": "Mart",
          "consumption": 2482405
        },
        {
          "month": "Nisan",
          "consumption": 3602121
        },
        {
          "month": "Mayıs",
          "consumption": 3405548
        },
        {
          "month": "Haziran",
          "consumption": 3766263
        },
        {
          "month": "Temmuz",
          "consumption": 4016286
        },
        {
          "month": "Ağustos",
          "consumption": 4594482
        },
        {
          "month": "Eylül",
          "consumption": 3450001
        },
        {
          "month": "Ekim",
          "consumption": 2781579
        },
        {
          "month": "Kasım",
          "consumption": 2736534
        },
        {
          "month": "Aralık",
          "consumption": 2274058
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 2138705
        },
        {
          "month": "Şubat",
          "consumption": 2251290
        },
        {
          "month": "Mart",
          "consumption": 2487562
        },
        {
          "month": "Nisan",
          "consumption": 3434371
        },
        {
          "month": "Mayıs",
          "consumption": 3434212
        },
        {
          "month": "Haziran",
          "consumption": 3907875
        },
        {
          "month": "Temmuz",
          "consumption": 4226332
        },
        {
          "month": "Ağustos",
          "consumption": 3548640
        },
        {
          "month": "Eylül",
          "consumption": 2901096
        },
        {
          "month": "Ekim",
          "consumption": 3390730
        },
        {
          "month": "Kasım",
          "consumption": 2365705
        },
        {
          "month": "Aralık",
          "consumption": 2614418
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 20902.39
        },
        {
          "month": "Şubat",
          "emissions": 22843.63
        },
        {
          "month": "Mart",
          "emissions": 19207.01
        },
        {
          "month": "Nisan",
          "emissions": 15316.35
        },
        {
          "month": "Mayıs",
          "emissions": 16151.6
        },
        {
          "month": "Haziran",
          "emissions": 19147.81
        },
        {
          "month": "Temmuz",
          "emissions": 18128.51
        },
        {
          "month": "Ağustos",
          "emissions": 20061.43
        },
        {
          "month": "Eylül",
          "emissions": 15700.06
        },
        {
          "month": "Ekim",
          "emissions": 14784.12
        },
        {
          "month": "Kasım",
          "emissions": 19128.58
        },
        {
          "month": "Aralık",
          "emissions": 20222.43
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 21654.33
        },
        {
          "month": "Şubat",
          "emissions": 20777.78
        },
        {
          "month": "Mart",
          "emissions": 18014.93
        },
        {
          "month": "Nisan",
          "emissions": 15979.94
        },
        {
          "month": "Mayıs",
          "emissions": 15249.52
        },
        {
          "month": "Haziran",
          "emissions": 17566.39
        },
        {
          "month": "Temmuz",
          "emissions": 19597.07
        },
        {
          "month": "Ağustos",
          "emissions": 20242.48
        },
        {
          "month": "Eylül",
          "emissions": 16973.42
        },
        {
          "month": "Ekim",
          "emissions": 15483.95
        },
        {
          "month": "Kasım",
          "emissions": 16623.37
        },
        {
          "month": "Aralık",
          "emissions": 20858.34
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 19140.3
        },
        {
          "month": "Şubat",
          "emissions": 16977.12
        },
        {
          "month": "Mart",
          "emissions": 17398.06
        },
        {
          "month": "Nisan",
          "emissions": 13452.68
        },
        {
          "month": "Mayıs",
          "emissions": 14330.11
        },
        {
          "month": "Haziran",
          "emissions": 15334.62
        },
        {
          "month": "Temmuz",
          "emissions": 17900.43
        },
        {
          "month": "Ağustos",
          "emissions": 18410.51
        },
        {
          "month": "Eylül",
          "emissions": 14283.46
        },
        {
          "month": "Ekim",
          "emissions": 13553
        },
        {
          "month": "Kasım",
          "emissions": 16254.76
        },
        {
          "month": "Aralık",
          "emissions": 17334.44
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 18348.41
        },
        {
          "month": "Şubat",
          "emissions": 17657.62
        },
        {
          "month": "Mart",
          "emissions": 14910.41
        },
        {
          "month": "Nisan",
          "emissions": 14438.42
        },
        {
          "month": "Mayıs",
          "emissions": 13309.99
        },
        {
          "month": "Haziran",
          "emissions": 13759.06
        },
        {
          "month": "Temmuz",
          "emissions": 15772.14
        },
        {
          "month": "Ağustos",
          "emissions": 16910.41
        },
        {
          "month": "Eylül",
          "emissions": 13700.17
        },
        {
          "month": "Ekim",
          "emissions": 12980.23
        },
        {
          "month": "Kasım",
          "emissions": 16725.57
        },
        {
          "month": "Aralık",
          "emissions": 16109.45
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 17271.3
        },
        {
          "month": "Şubat",
          "emissions": 15338.96
        },
        {
          "month": "Mart",
          "emissions": 13254.02
        },
        {
          "month": "Nisan",
          "emissions": 12979.79
        },
        {
          "month": "Mayıs",
          "emissions": 12016.34
        },
        {
          "month": "Haziran",
          "emissions": 14170.77
        },
        {
          "month": "Temmuz",
          "emissions": 14617.37
        },
        {
          "month": "Ağustos",
          "emissions": 15708.5
        },
        {
          "month": "Eylül",
          "emissions": 12489.73
        },
        {
          "month": "Ekim",
          "emissions": 12723.64
        },
        {
          "month": "Kasım",
          "emissions": 13393.99
        },
        {
          "month": "Aralık",
          "emissions": 17154.78
        }
      ]
    }
  },
  {
    "id": 6,
    "name": "Bursa Tekstil Fabrikası",
    "type": "Fabrika",
    "address": "Nilüfer, Bursa",
    "latitude": 40.2026,
    "longitude": 28.9638,
    "area": 12000,
    "floors": 2,
    "year": 2005,
    "scores": {
      "ENV-E01": "D",
      "ENV-E02": "150-250",
      "ENV-E03": "250-400",
      "ENV-E04": "Doğalgaz",
      "ENV-E05": "Düşük",
      "ENV-E06": "Split Klima",
      "ENV-E07": "Düşük",
      "ENV-E08": "Kısmi",
      "ENV-E09": "0.8-1.2",
      "ENV-E10": "Yok",
      "ENV-E11": "Tek Cam",
      "ENV-E12": "2.5-4.0",
      "ENV-E13": "Standart",
      "ENV-R01": "Yok",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "<%1",
      "ENV-C01": "100-150",
      "ENV-C02": "Yüksek",
      "ENV-C03": "Yüksek",
      "ENV-C04": "Hedef Yok",
      "ENV-C05": "Yok",
      "ENV-W01": "1500-2500",
      "ENV-W02": "2.0-5.0 m³/m²",
      "ENV-W03": "Yok",
      "ENV-W04": "Yok",
      "ENV-W05": "Yok",
      "ENV-A01": "Yok",
      "ENV-A02": "<%30",
      "ENV-A03": "Yok",
      "ENV-A04": "Kısmen",
      "ENV-L01": "Süresi Dolmak Üzere",
      "ENV-L02": "Yok/Süresi Dolmuş",
      "ENV-L03": "Orta-Yüksek",
      "ENV-L04": "Yüksek",
      "ENV-L05": "Var",
      "ENV-L06": "Var",
      "ENV-L08": "<%15",
      "ENV-L09": "Düşük",
      "ENV-P01": "Orta-Yüksek",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Yüksek",
      "ENV-P04": "Yüksek",
      "ENV-P05": "Orta-Yüksek",
      "ENV-P08": "Orta-Yüksek",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Yüksek",
      "ENV-T02": "Uyumsuz",
      "ENV-T03": "Düşük",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Yok/Süresi Dolmuş",
      "ENV-M01": ">%50",
      "ENV-M02": "Yok",
      "ENV-M03": "<%10",
      "ENV-U01": "Orta",
      "ENV-U02": "Düşük",
      "ENV-U03": "Yok",
      "ENV-U05": "Yok",
      "ENV-B01": "Manuel",
      "ENV-B02": "Yok",
      "ENV-B03": "Yok",
      "SOC-HS01": "Süresi Dolmak Üzere",
      "SOC-HS02": "Süresi Dolmak Üzere",
      "SOC-HS03": "Kısmen",
      "SOC-HS04": "Temel",
      "SOC-HS05": "Temel",
      "SOC-HS06": "Var",
      "SOC-HS07": ">1200 ppm",
      "SOC-HS08": "Yok/Süresi Dolmuş",
      "SOC-HS09": "Yok",
      "SOC-AC01": "Kısmen",
      "SOC-AC02": "Var",
      "SOC-AC03": "Yok",
      "SOC-AC04": "Yok",
      "SOC-AC05": "Yok",
      "SOC-AC06": "Orta",
      "SOC-AC07": "Kısmen",
      "SOC-CF01": "<%30",
      "SOC-CF02": "Yetersiz",
      "SOC-CF03": "Yok",
      "SOC-CF04": "Yok",
      "SOC-CF05": "Zayıf",
      "SOC-CF06": ">65 dB",
      "SOC-CF07": "<6 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "Temel",
      "SOC-LB02": "Süresi Dolmak Üzere",
      "SOC-LB03": "Düşük",
      "SOC-LB04": "Temel",
      "SOC-LB05": "Yok",
      "SOC-LB06": "Kısmen Uyumlu",
      "SOC-CM01": "Yok",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Yok",
      "SOC-CM05": "Kapalı",
      "SOC-CM06": "Düşük",
      "SOC-CM07": "<%30",
      "SOC-TN01": "%50-70",
      "SOC-TN02": "Yok",
      "SOC-TN03": "Yok",
      "SOC-TN04": "Yok",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Yok",
      "SOC-SC01": "Temel",
      "SOC-SC02": "Temel",
      "SOC-SC03": "İş Saati",
      "SOC-SC04": "Yok",
      "SOC-SC05": "Temel",
      "SOC-SC06": "Temel",
      "SOC-EM01": "Süresi Dolmak Üzere",
      "SOC-EM02": "2+ Yıl",
      "SOC-EM03": "Hiç",
      "SOC-EM04": "Yok",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Uzak",
      "SOC-EM07": "Yok",
      "SOC-SI01": "Yok",
      "SOC-SI02": "Düşük",
      "SOC-SI03": "Orta",
      "SOC-SI04": "Orta",
      "SOC-SI05": "Uzak",
      "SOC-SI06": "Orta",
      "SOC-SI07": "Orta",
      "SOC-AH01": "<%5",
      "SOC-AH02": "Düşük",
      "SOC-AH03": "Yok",
      "SOC-AH04": "Yok",
      "SOC-WB01": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "ADSL",
      "SOC-DG02": "Temel",
      "SOC-DG03": "Kısmi",
      "SOC-DG04": "Yok",
      "GOV-OW01": "Süresi Dolmak Üzere",
      "GOV-OW02": "Kısmi",
      "GOV-OW03": "Pasif",
      "GOV-OW04": "Süresi Dolmak Üzere",
      "GOV-OW05": "Kısmen",
      "GOV-OW06": "Yok/Süresi Dolmuş",
      "GOV-OW07": "İhlal",
      "GOV-OW08": "İhlal",
      "GOV-CS01": "Kısmen",
      "GOV-CS02": "Süresi Dolmak Üzere",
      "GOV-CS03": "Yok/Süresi Dolmuş",
      "GOV-CS04": "Yok",
      "GOV-CS05": "Yok/Süresi Dolmuş",
      "GOV-CS06": "Yok/Süresi Dolmuş",
      "GOV-CT01": "Kağıt",
      "GOV-CT02": "Yok",
      "GOV-CT03": "10+",
      "GOV-CT04": "Orta-Yüksek",
      "GOV-CT05": "Düşük",
      "GOV-CT06": "Değişken",
      "GOV-CT07": "Kısmi",
      "GOV-CT08": "Yok/Süresi Dolmuş",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Süresi Dolmak Üzere",
      "GOV-LC03": "Süresi Dolmak Üzere",
      "GOV-LC04": "Yok/Süresi Dolmuş",
      "GOV-LC05": "Yok/Süresi Dolmuş",
      "GOV-LC06": "Yok/Süresi Dolmuş",
      "GOV-TR01": "Yok",
      "GOV-TR02": "Yok/Süresi Dolmuş",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Yıllık",
      "GOV-TR05": "Yok",
      "GOV-RM01": "Yok",
      "GOV-RM02": "Yok/Süresi Dolmuş",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Yetersiz",
      "GOV-RM05": "Yok/Süresi Dolmuş",
      "GOV-RM06": "Yok/Süresi Dolmuş",
      "GOV-RM07": "Orta-Yüksek",
      "GOV-ET01": "Yok",
      "GOV-ET02": "Yok",
      "GOV-ET03": "Yok",
      "GOV-ET04": "Yok",
      "GOV-DP01": "Uygun Değil",
      "GOV-DP02": "Yok",
      "GOV-DP03": "Yok",
      "GOV-DP04": "Var",
      "GOV-DP05": "Yok",
      "GOV-DP06": "Yok/Süresi Dolmuş",
      "GOV-SP01": "Yok",
      "GOV-SP02": "Yok",
      "GOV-SP03": "Orta-Yüksek",
      "GOV-SP04": "Hiç",
      "GOV-SP05": "Yok",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Yok",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Yok",
      "GOV-PM02": "Kağıt",
      "GOV-PM03": "Hiç",
      "GOV-PM04": "<%70",
      "GOV-PM05": "Düşük",
      "GOV-PM06": "<%60",
      "GOV-SG01": "Hedef Yok",
      "GOV-SG02": "Yok",
      "GOV-SG03": "Belirsiz",
      "GOV-SG04": "Yok",
      "GOV-SG05": "Yok",
      "GOV-SG06": "Yok",
      "ENV-W06": "Yok",
      "ENV-L07": "Var - Eski",
      "ENV-P06": "Orta-Düşük",
      "ENV-P07": "Orta",
      "ENV-T04": "Yüksek",
      "ENV-T05": "Orta-Yüksek",
      "ENV-T06": "Orta",
      "ENV-S03": "Yok",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "Yok",
      "ENV-M05": "Yok",
      "ENV-U04": "1-2",
      "ENV-U06": "Çok Yakın",
      "ENV-B04": "20-40",
      "ENV-B05": "<%20",
      "SOC-HS10": "Var",
      "SOC-AC08": "1-2",
      "SOC-LB07": "<%25",
      "SOC-LB08": "5-6",
      "SOC-TN07": "Temel",
      "SOC-AH05": "Orta",
      "SOC-AH06": "Yok",
      "SOC-WB06": "Temel",
      "SOC-WB07": "5-6",
      "GOV-CS07": "Yok",
      "GOV-LC07": "Bilinmiyor",
      "GOV-LC08": "Uygun Değil",
      "GOV-LC09": "Orta",
      "GOV-TR06": "Orta",
      "GOV-TR07": "Kısmen",
      "GOV-RM08": "Nadiren",
      "GOV-ET05": "Orta",
      "GOV-ET06": "Temel",
      "GOV-ET07": "Sık",
      "GOV-SP06": "Yok",
      "GOV-PM07": "Süresi Dolmak Üzere"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 2812804
        },
        {
          "month": "Şubat",
          "consumption": 2859503
        },
        {
          "month": "Mart",
          "consumption": 2810061
        },
        {
          "month": "Nisan",
          "consumption": 2252350
        },
        {
          "month": "Mayıs",
          "consumption": 2482999
        },
        {
          "month": "Haziran",
          "consumption": 3086565
        },
        {
          "month": "Temmuz",
          "consumption": 3394625
        },
        {
          "month": "Ağustos",
          "consumption": 3453897
        },
        {
          "month": "Eylül",
          "consumption": 2634466
        },
        {
          "month": "Ekim",
          "consumption": 2814498
        },
        {
          "month": "Kasım",
          "consumption": 2874082
        },
        {
          "month": "Aralık",
          "consumption": 2619996
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 2925461
        },
        {
          "month": "Şubat",
          "consumption": 2604354
        },
        {
          "month": "Mart",
          "consumption": 2475653
        },
        {
          "month": "Nisan",
          "consumption": 2200665
        },
        {
          "month": "Mayıs",
          "consumption": 2297054
        },
        {
          "month": "Haziran",
          "consumption": 2982282
        },
        {
          "month": "Temmuz",
          "consumption": 2934356
        },
        {
          "month": "Ağustos",
          "consumption": 2990681
        },
        {
          "month": "Eylül",
          "consumption": 2610183
        },
        {
          "month": "Ekim",
          "consumption": 2550807
        },
        {
          "month": "Kasım",
          "consumption": 2716232
        },
        {
          "month": "Aralık",
          "consumption": 2582288
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 2766711
        },
        {
          "month": "Şubat",
          "consumption": 2628184
        },
        {
          "month": "Mart",
          "consumption": 2349309
        },
        {
          "month": "Nisan",
          "consumption": 2304347
        },
        {
          "month": "Mayıs",
          "consumption": 2228427
        },
        {
          "month": "Haziran",
          "consumption": 2881767
        },
        {
          "month": "Temmuz",
          "consumption": 3013613
        },
        {
          "month": "Ağustos",
          "consumption": 2783069
        },
        {
          "month": "Eylül",
          "consumption": 2457842
        },
        {
          "month": "Ekim",
          "consumption": 2542053
        },
        {
          "month": "Kasım",
          "consumption": 2345761
        },
        {
          "month": "Aralık",
          "consumption": 2394024
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 2662024
        },
        {
          "month": "Şubat",
          "consumption": 2578973
        },
        {
          "month": "Mart",
          "consumption": 2160117
        },
        {
          "month": "Nisan",
          "consumption": 2108399
        },
        {
          "month": "Mayıs",
          "consumption": 2258796
        },
        {
          "month": "Haziran",
          "consumption": 2424532
        },
        {
          "month": "Temmuz",
          "consumption": 2777656
        },
        {
          "month": "Ağustos",
          "consumption": 2572371
        },
        {
          "month": "Eylül",
          "consumption": 2361663
        },
        {
          "month": "Ekim",
          "consumption": 2369350
        },
        {
          "month": "Kasım",
          "consumption": 2444876
        },
        {
          "month": "Aralık",
          "consumption": 2303206
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 2258631
        },
        {
          "month": "Şubat",
          "consumption": 2306588
        },
        {
          "month": "Mart",
          "consumption": 1946538
        },
        {
          "month": "Nisan",
          "consumption": 2056585
        },
        {
          "month": "Mayıs",
          "consumption": 2347501
        },
        {
          "month": "Haziran",
          "consumption": 2561749
        },
        {
          "month": "Temmuz",
          "consumption": 2624847
        },
        {
          "month": "Ağustos",
          "consumption": 2815825
        },
        {
          "month": "Eylül",
          "consumption": 2474898
        },
        {
          "month": "Ekim",
          "consumption": 2363015
        },
        {
          "month": "Kasım",
          "consumption": 2354077
        },
        {
          "month": "Aralık",
          "consumption": 2458297
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 682065
        },
        {
          "month": "Şubat",
          "consumption": 602258
        },
        {
          "month": "Mart",
          "consumption": 839894
        },
        {
          "month": "Nisan",
          "consumption": 697307
        },
        {
          "month": "Mayıs",
          "consumption": 970560
        },
        {
          "month": "Haziran",
          "consumption": 1091152
        },
        {
          "month": "Temmuz",
          "consumption": 941182
        },
        {
          "month": "Ağustos",
          "consumption": 1056694
        },
        {
          "month": "Eylül",
          "consumption": 778574
        },
        {
          "month": "Ekim",
          "consumption": 787013
        },
        {
          "month": "Kasım",
          "consumption": 639879
        },
        {
          "month": "Aralık",
          "consumption": 643290
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 676345
        },
        {
          "month": "Şubat",
          "consumption": 650472
        },
        {
          "month": "Mart",
          "consumption": 615370
        },
        {
          "month": "Nisan",
          "consumption": 663974
        },
        {
          "month": "Mayıs",
          "consumption": 905022
        },
        {
          "month": "Haziran",
          "consumption": 928583
        },
        {
          "month": "Temmuz",
          "consumption": 941529
        },
        {
          "month": "Ağustos",
          "consumption": 956754
        },
        {
          "month": "Eylül",
          "consumption": 950073
        },
        {
          "month": "Ekim",
          "consumption": 664688
        },
        {
          "month": "Kasım",
          "consumption": 632304
        },
        {
          "month": "Aralık",
          "consumption": 705463
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 598857
        },
        {
          "month": "Şubat",
          "consumption": 637421
        },
        {
          "month": "Mart",
          "consumption": 744351
        },
        {
          "month": "Nisan",
          "consumption": 758583
        },
        {
          "month": "Mayıs",
          "consumption": 822482
        },
        {
          "month": "Haziran",
          "consumption": 777659
        },
        {
          "month": "Temmuz",
          "consumption": 826464
        },
        {
          "month": "Ağustos",
          "consumption": 921227
        },
        {
          "month": "Eylül",
          "consumption": 902715
        },
        {
          "month": "Ekim",
          "consumption": 838486
        },
        {
          "month": "Kasım",
          "consumption": 706770
        },
        {
          "month": "Aralık",
          "consumption": 672964
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 604218
        },
        {
          "month": "Şubat",
          "consumption": 614579
        },
        {
          "month": "Mart",
          "consumption": 658577
        },
        {
          "month": "Nisan",
          "consumption": 644787
        },
        {
          "month": "Mayıs",
          "consumption": 752837
        },
        {
          "month": "Haziran",
          "consumption": 795525
        },
        {
          "month": "Temmuz",
          "consumption": 805232
        },
        {
          "month": "Ağustos",
          "consumption": 759824
        },
        {
          "month": "Eylül",
          "consumption": 862322
        },
        {
          "month": "Ekim",
          "consumption": 778626
        },
        {
          "month": "Kasım",
          "consumption": 642303
        },
        {
          "month": "Aralık",
          "consumption": 547042
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 588411
        },
        {
          "month": "Şubat",
          "consumption": 581940
        },
        {
          "month": "Mart",
          "consumption": 662415
        },
        {
          "month": "Nisan",
          "consumption": 611399
        },
        {
          "month": "Mayıs",
          "consumption": 668840
        },
        {
          "month": "Haziran",
          "consumption": 702238
        },
        {
          "month": "Temmuz",
          "consumption": 877730
        },
        {
          "month": "Ağustos",
          "consumption": 787051
        },
        {
          "month": "Eylül",
          "consumption": 618906
        },
        {
          "month": "Ekim",
          "consumption": 607595
        },
        {
          "month": "Kasım",
          "consumption": 602788
        },
        {
          "month": "Aralık",
          "consumption": 579112
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 4720.47
        },
        {
          "month": "Şubat",
          "emissions": 4846.81
        },
        {
          "month": "Mart",
          "emissions": 4263.39
        },
        {
          "month": "Nisan",
          "emissions": 3837.22
        },
        {
          "month": "Mayıs",
          "emissions": 3545.34
        },
        {
          "month": "Haziran",
          "emissions": 3704.64
        },
        {
          "month": "Temmuz",
          "emissions": 4059.39
        },
        {
          "month": "Ağustos",
          "emissions": 4084
        },
        {
          "month": "Eylül",
          "emissions": 3515.12
        },
        {
          "month": "Ekim",
          "emissions": 3846.25
        },
        {
          "month": "Kasım",
          "emissions": 4505.76
        },
        {
          "month": "Aralık",
          "emissions": 4315.91
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 4506.1
        },
        {
          "month": "Şubat",
          "emissions": 4365.41
        },
        {
          "month": "Mart",
          "emissions": 3555.66
        },
        {
          "month": "Nisan",
          "emissions": 3270.35
        },
        {
          "month": "Mayıs",
          "emissions": 3176.18
        },
        {
          "month": "Haziran",
          "emissions": 3550.63
        },
        {
          "month": "Temmuz",
          "emissions": 4121.41
        },
        {
          "month": "Ağustos",
          "emissions": 3801.04
        },
        {
          "month": "Eylül",
          "emissions": 3719.7
        },
        {
          "month": "Ekim",
          "emissions": 3161.9
        },
        {
          "month": "Kasım",
          "emissions": 4129.02
        },
        {
          "month": "Aralık",
          "emissions": 4046.37
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 4044.57
        },
        {
          "month": "Şubat",
          "emissions": 4297.12
        },
        {
          "month": "Mart",
          "emissions": 3695.52
        },
        {
          "month": "Nisan",
          "emissions": 3440.06
        },
        {
          "month": "Mayıs",
          "emissions": 3090.62
        },
        {
          "month": "Haziran",
          "emissions": 3826.59
        },
        {
          "month": "Temmuz",
          "emissions": 3949.91
        },
        {
          "month": "Ağustos",
          "emissions": 3976.96
        },
        {
          "month": "Eylül",
          "emissions": 3480.13
        },
        {
          "month": "Ekim",
          "emissions": 3198.68
        },
        {
          "month": "Kasım",
          "emissions": 3952.8
        },
        {
          "month": "Aralık",
          "emissions": 4304.39
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 4264.95
        },
        {
          "month": "Şubat",
          "emissions": 3494.31
        },
        {
          "month": "Mart",
          "emissions": 2970.75
        },
        {
          "month": "Nisan",
          "emissions": 2851.75
        },
        {
          "month": "Mayıs",
          "emissions": 2835.24
        },
        {
          "month": "Haziran",
          "emissions": 3154.02
        },
        {
          "month": "Temmuz",
          "emissions": 3430.02
        },
        {
          "month": "Ağustos",
          "emissions": 3792.67
        },
        {
          "month": "Eylül",
          "emissions": 2787.45
        },
        {
          "month": "Ekim",
          "emissions": 2912.81
        },
        {
          "month": "Kasım",
          "emissions": 3436.99
        },
        {
          "month": "Aralık",
          "emissions": 3770.64
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 3871
        },
        {
          "month": "Şubat",
          "emissions": 3116.73
        },
        {
          "month": "Mart",
          "emissions": 3224.97
        },
        {
          "month": "Nisan",
          "emissions": 2843.78
        },
        {
          "month": "Mayıs",
          "emissions": 2492.27
        },
        {
          "month": "Haziran",
          "emissions": 2916.67
        },
        {
          "month": "Temmuz",
          "emissions": 3035.63
        },
        {
          "month": "Ağustos",
          "emissions": 3182.39
        },
        {
          "month": "Eylül",
          "emissions": 2917.08
        },
        {
          "month": "Ekim",
          "emissions": 2868.67
        },
        {
          "month": "Kasım",
          "emissions": 3186.77
        },
        {
          "month": "Aralık",
          "emissions": 3491.79
        }
      ]
    }
  },
  {
    "id": 7,
    "name": "Antalya Lara Resort",
    "type": "Otel",
    "address": "Lara, Antalya",
    "latitude": 36.8449,
    "longitude": 30.7547,
    "area": 28000,
    "floors": 8,
    "year": 2016,
    "scores": {
      "ENV-E01": "B",
      "ENV-E02": "100-150",
      "ENV-E03": "150-250",
      "ENV-E04": "VRF/VRV",
      "ENV-E05": "Orta",
      "ENV-E06": "VRF/VRV",
      "ENV-E07": "Yüksek",
      "ENV-E08": "Tam",
      "ENV-E09": "0.3-0.5",
      "ENV-E10": "Kısmi",
      "ENV-E11": "Çift Cam",
      "ENV-E12": "1.4-2.5",
      "ENV-E13": "LED",
      "ENV-R01": "Var - Aktif",
      "ENV-R02": "10-50 kWp",
      "ENV-R03": "Tüketimin %5-10",
      "ENV-R04": "Var",
      "ENV-R05": "Güneş Kollektör",
      "ENV-R06": "%30-70",
      "ENV-C01": "40-60",
      "ENV-C02": "Orta",
      "ENV-C03": "Orta",
      "ENV-C04": "2030-2040",
      "ENV-C05": "Kısmi",
      "ENV-W01": "1000-1500",
      "ENV-W02": "1.0-2.0 m³/m²",
      "ENV-W03": "Tam",
      "ENV-W04": "Temel",
      "ENV-W05": "Kısmi",
      "ENV-A01": "Temel",
      "ENV-A02": "%50-70",
      "ENV-A03": "Yok",
      "ENV-A04": "Büyük Ölçüde",
      "ENV-L01": "Güncel",
      "ENV-L02": "Güncel",
      "ENV-L03": "Düşük",
      "ENV-L04": "Orta-Düşük",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "%15-30",
      "ENV-L09": "Orta",
      "ENV-P01": "Düşük",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Düşük",
      "ENV-P04": "Orta-Düşük",
      "ENV-P05": "Düşük",
      "ENV-P08": "Orta-Düşük",
      "ENV-P09": "Düşük Riskli Bölge",
      "ENV-T01": "Orta-Düşük",
      "ENV-T02": "Kısmen Uyumlu",
      "ENV-T03": "Yüksek",
      "ENV-S01": "Certified",
      "ENV-S02": "Good",
      "ENV-S05": "Güncel",
      "ENV-M01": "%10-30",
      "ENV-M02": "Temel",
      "ENV-M03": "%30-50",
      "ENV-U01": "Yakın",
      "ENV-U02": "Orta",
      "ENV-U03": "İyi",
      "ENV-U05": "Kısmi",
      "ENV-B01": "Standart",
      "ENV-B02": "Var",
      "ENV-B03": "Yok",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Güncel",
      "SOC-HS03": "Tam Uygun",
      "SOC-HS04": "Kapsamlı",
      "SOC-HS05": "İyi",
      "SOC-HS06": "Var",
      "SOC-HS07": "<800 ppm",
      "SOC-HS08": "Güncel",
      "SOC-HS09": "Var",
      "SOC-AC01": "Tam Uygun",
      "SOC-AC02": "Var",
      "SOC-AC03": "Var",
      "SOC-AC04": "Var",
      "SOC-AC05": "Var",
      "SOC-AC06": "Çok Yakın",
      "SOC-AC07": "Tam Uygun",
      "SOC-CF01": ">%50",
      "SOC-CF02": "Yeterli",
      "SOC-CF03": "Bireysel",
      "SOC-CF04": "Var",
      "SOC-CF05": "Çok İyi",
      "SOC-CF06": "<45 dB",
      "SOC-CF07": ">10 L/s/kişi",
      "SOC-CF08": "Var",
      "SOC-CF09": "Var",
      "SOC-CF10": ">15 m²",
      "SOC-LB01": "İyi",
      "SOC-LB02": "Güncel",
      "SOC-LB03": "Yüksek",
      "SOC-LB04": "İyi",
      "SOC-LB05": "İyi",
      "SOC-LB06": "Uyumlu",
      "SOC-CM01": "Var",
      "SOC-CM02": "Var",
      "SOC-CM03": "Var",
      "SOC-CM04": "İyi",
      "SOC-CM05": "Açık",
      "SOC-CM06": "Yüksek",
      "SOC-CM07": ">%50",
      "SOC-TN01": "%70-85",
      "SOC-TN02": "Var",
      "SOC-TN03": "Çoklu Kanal",
      "SOC-TN04": "İyi",
      "SOC-TN05": "Var",
      "SOC-TN06": "İyi",
      "SOC-SC01": "Kapsamlı",
      "SOC-SC02": "Kapsamlı",
      "SOC-SC03": "7/24",
      "SOC-SC04": "Var",
      "SOC-SC05": "Kapsamlı",
      "SOC-SC06": "Kapsamlı",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "Yıllık",
      "SOC-EM03": "Yıllık",
      "SOC-EM04": "Var",
      "SOC-EM05": "Var",
      "SOC-EM06": "Çok Yakın",
      "SOC-EM07": "Tam",
      "SOC-SI01": "Var",
      "SOC-SI02": "Yüksek",
      "SOC-SI03": "Çok Yakın",
      "SOC-SI04": "Yakın",
      "SOC-SI05": "Yakın",
      "SOC-SI06": "Çok Yakın",
      "SOC-SI07": "Yakın",
      "SOC-AH01": "%5-10",
      "SOC-AH02": "Orta",
      "SOC-AH03": "Var",
      "SOC-AH04": "İyi",
      "SOC-WB01": "Var",
      "SOC-WB02": "Var",
      "SOC-WB03": "Var",
      "SOC-WB04": "Var",
      "SOC-WB05": "Var",
      "SOC-DG01": "Fiber",
      "SOC-DG02": "Kapsamlı",
      "SOC-DG03": "Tam",
      "SOC-DG04": "Var",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Aktif",
      "GOV-OW04": "Güncel",
      "GOV-OW05": "Büyük Ölçüde",
      "GOV-OW06": "Güncel",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "Temiz",
      "GOV-CS01": "Büyük Ölçüde",
      "GOV-CS02": "Güncel",
      "GOV-CS03": "Güncel",
      "GOV-CS04": "Profesyonel",
      "GOV-CS05": "Güncel",
      "GOV-CS06": "Güncel",
      "GOV-CT01": "Karma",
      "GOV-CT02": "Var",
      "GOV-CT03": "3-5",
      "GOV-CT04": "Orta-Düşük",
      "GOV-CT05": "Orta",
      "GOV-CT06": "Sabit",
      "GOV-CT07": "Büyük Ölçüde",
      "GOV-CT08": "Güncel",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Güncel",
      "GOV-LC03": "Güncel",
      "GOV-LC04": "Güncel",
      "GOV-LC05": "Güncel",
      "GOV-LC06": "Güncel",
      "GOV-TR01": "İyi",
      "GOV-TR02": "Güncel",
      "GOV-TR03": "Var",
      "GOV-TR04": "Haftalık",
      "GOV-TR05": "İyi",
      "GOV-RM01": "İyi",
      "GOV-RM02": "Güncel",
      "GOV-RM03": "Kısmi",
      "GOV-RM04": "Yeterli",
      "GOV-RM05": "Güncel",
      "GOV-RM06": "Güncel",
      "GOV-RM07": "Orta-Düşük",
      "GOV-ET01": "İyi",
      "GOV-ET02": "İyi",
      "GOV-ET03": "Anonim",
      "GOV-ET04": "İyi",
      "GOV-DP01": "Büyük Ölçüde",
      "GOV-DP02": "Büyük Ölçüde",
      "GOV-DP03": "Standart",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Var",
      "GOV-DP06": "Güncel",
      "GOV-SP01": "İyi",
      "GOV-SP02": "İyi",
      "GOV-SP03": "Orta-Düşük",
      "GOV-SP04": "Yıllık",
      "GOV-SP05": "İyi",
      "GOV-IC01": "Bağımsız",
      "GOV-IC02": "İyi",
      "GOV-IC03": "Var",
      "GOV-IC04": "Var",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "İyi",
      "GOV-PM02": "Dijital",
      "GOV-PM03": "Çeyreklik",
      "GOV-PM04": "%85-95",
      "GOV-PM05": "Orta",
      "GOV-PM06": "%70-85",
      "GOV-SG01": "%30 Azaltma",
      "GOV-SG02": "Üst Yönetim",
      "GOV-SG03": "Ölçülebilir",
      "GOV-SG04": "Var",
      "GOV-SG05": "2040",
      "GOV-SG06": "Planlama",
      "ENV-W06": "Var",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Yüksek",
      "ENV-P07": "Orta",
      "ENV-T04": "Düşük",
      "ENV-T05": "Orta-Düşük",
      "ENV-T06": "Düşük",
      "ENV-S03": "Gümüş",
      "ENV-S04": "Certified",
      "ENV-S06": "Silver",
      "ENV-M04": "%25-50",
      "ENV-M05": "Var",
      "ENV-U04": "2-5",
      "ENV-U06": "Yakın",
      "ENV-B04": "60-80",
      "ENV-B05": "%30-50",
      "SOC-HS10": "Yok",
      "SOC-AC08": "2-3",
      "SOC-LB07": "%50-75",
      "SOC-LB08": "7-8",
      "SOC-TN07": "Kapsamlı",
      "SOC-AH05": "Düşük",
      "SOC-AH06": "Var",
      "SOC-WB06": "İyi",
      "SOC-WB07": "7-8",
      "GOV-CS07": "Manuel",
      "GOV-LC07": "Yok",
      "GOV-LC08": "Büyük Ölçüde",
      "GOV-LC09": "Düşük",
      "GOV-TR06": "Düşük",
      "GOV-TR07": "Tam Uygun",
      "GOV-RM08": "Yılda 1",
      "GOV-ET05": "Düşük",
      "GOV-ET06": "İyi",
      "GOV-ET07": "Nadiren",
      "GOV-SP06": "KVKK Uyumlu",
      "GOV-PM07": "Güncel"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 9416457
        },
        {
          "month": "Şubat",
          "consumption": 9633708
        },
        {
          "month": "Mart",
          "consumption": 7751681
        },
        {
          "month": "Nisan",
          "consumption": 8182332
        },
        {
          "month": "Mayıs",
          "consumption": 9181472
        },
        {
          "month": "Haziran",
          "consumption": 10605959
        },
        {
          "month": "Temmuz",
          "consumption": 9749389
        },
        {
          "month": "Ağustos",
          "consumption": 10334726
        },
        {
          "month": "Eylül",
          "consumption": 8608331
        },
        {
          "month": "Ekim",
          "consumption": 7759673
        },
        {
          "month": "Kasım",
          "consumption": 8398625
        },
        {
          "month": "Aralık",
          "consumption": 9205371
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 8428537
        },
        {
          "month": "Şubat",
          "consumption": 7776374
        },
        {
          "month": "Mart",
          "consumption": 8547241
        },
        {
          "month": "Nisan",
          "consumption": 8288462
        },
        {
          "month": "Mayıs",
          "consumption": 8619068
        },
        {
          "month": "Haziran",
          "consumption": 8667704
        },
        {
          "month": "Temmuz",
          "consumption": 9654163
        },
        {
          "month": "Ağustos",
          "consumption": 9372555
        },
        {
          "month": "Eylül",
          "consumption": 9417363
        },
        {
          "month": "Ekim",
          "consumption": 8261374
        },
        {
          "month": "Kasım",
          "consumption": 8521734
        },
        {
          "month": "Aralık",
          "consumption": 8962654
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 7737821
        },
        {
          "month": "Şubat",
          "consumption": 8772533
        },
        {
          "month": "Mart",
          "consumption": 7138809
        },
        {
          "month": "Nisan",
          "consumption": 6799298
        },
        {
          "month": "Mayıs",
          "consumption": 8200693
        },
        {
          "month": "Haziran",
          "consumption": 8841574
        },
        {
          "month": "Temmuz",
          "consumption": 9705633
        },
        {
          "month": "Ağustos",
          "consumption": 8990174
        },
        {
          "month": "Eylül",
          "consumption": 8120786
        },
        {
          "month": "Ekim",
          "consumption": 8106971
        },
        {
          "month": "Kasım",
          "consumption": 8542730
        },
        {
          "month": "Aralık",
          "consumption": 8329252
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 7579081
        },
        {
          "month": "Şubat",
          "consumption": 7105313
        },
        {
          "month": "Mart",
          "consumption": 8018880
        },
        {
          "month": "Nisan",
          "consumption": 6756727
        },
        {
          "month": "Mayıs",
          "consumption": 6862635
        },
        {
          "month": "Haziran",
          "consumption": 8952464
        },
        {
          "month": "Temmuz",
          "consumption": 9042286
        },
        {
          "month": "Ağustos",
          "consumption": 8902495
        },
        {
          "month": "Eylül",
          "consumption": 8411624
        },
        {
          "month": "Ekim",
          "consumption": 7857780
        },
        {
          "month": "Kasım",
          "consumption": 7958065
        },
        {
          "month": "Aralık",
          "consumption": 7872797
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 6987512
        },
        {
          "month": "Şubat",
          "consumption": 7089884
        },
        {
          "month": "Mart",
          "consumption": 7321296
        },
        {
          "month": "Nisan",
          "consumption": 6621017
        },
        {
          "month": "Mayıs",
          "consumption": 6943975
        },
        {
          "month": "Haziran",
          "consumption": 7481917
        },
        {
          "month": "Temmuz",
          "consumption": 8772735
        },
        {
          "month": "Ağustos",
          "consumption": 8964907
        },
        {
          "month": "Eylül",
          "consumption": 8156517
        },
        {
          "month": "Ekim",
          "consumption": 6540233
        },
        {
          "month": "Kasım",
          "consumption": 7986353
        },
        {
          "month": "Aralık",
          "consumption": 7976306
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 2844680
        },
        {
          "month": "Şubat",
          "consumption": 2989276
        },
        {
          "month": "Mart",
          "consumption": 2865591
        },
        {
          "month": "Nisan",
          "consumption": 3828134
        },
        {
          "month": "Mayıs",
          "consumption": 3507605
        },
        {
          "month": "Haziran",
          "consumption": 4208974
        },
        {
          "month": "Temmuz",
          "consumption": 4080763
        },
        {
          "month": "Ağustos",
          "consumption": 4240988
        },
        {
          "month": "Eylül",
          "consumption": 3755787
        },
        {
          "month": "Ekim",
          "consumption": 3780121
        },
        {
          "month": "Kasım",
          "consumption": 3556281
        },
        {
          "month": "Aralık",
          "consumption": 2933277
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 2591687
        },
        {
          "month": "Şubat",
          "consumption": 2525706
        },
        {
          "month": "Mart",
          "consumption": 3113718
        },
        {
          "month": "Nisan",
          "consumption": 3193735
        },
        {
          "month": "Mayıs",
          "consumption": 3316472
        },
        {
          "month": "Haziran",
          "consumption": 3696125
        },
        {
          "month": "Temmuz",
          "consumption": 4483654
        },
        {
          "month": "Ağustos",
          "consumption": 3851265
        },
        {
          "month": "Eylül",
          "consumption": 3743908
        },
        {
          "month": "Ekim",
          "consumption": 3652581
        },
        {
          "month": "Kasım",
          "consumption": 2981061
        },
        {
          "month": "Aralık",
          "consumption": 2979431
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 2298425
        },
        {
          "month": "Şubat",
          "consumption": 2778052
        },
        {
          "month": "Mart",
          "consumption": 2538310
        },
        {
          "month": "Nisan",
          "consumption": 2826600
        },
        {
          "month": "Mayıs",
          "consumption": 3469133
        },
        {
          "month": "Haziran",
          "consumption": 3997126
        },
        {
          "month": "Temmuz",
          "consumption": 3575415
        },
        {
          "month": "Ağustos",
          "consumption": 3673459
        },
        {
          "month": "Eylül",
          "consumption": 3356750
        },
        {
          "month": "Ekim",
          "consumption": 3323943
        },
        {
          "month": "Kasım",
          "consumption": 2817340
        },
        {
          "month": "Aralık",
          "consumption": 2521558
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 2055956
        },
        {
          "month": "Şubat",
          "consumption": 2722525
        },
        {
          "month": "Mart",
          "consumption": 2455899
        },
        {
          "month": "Nisan",
          "consumption": 2996858
        },
        {
          "month": "Mayıs",
          "consumption": 3203114
        },
        {
          "month": "Haziran",
          "consumption": 3231146
        },
        {
          "month": "Temmuz",
          "consumption": 4205475
        },
        {
          "month": "Ağustos",
          "consumption": 3294209
        },
        {
          "month": "Eylül",
          "consumption": 3120421
        },
        {
          "month": "Ekim",
          "consumption": 3110027
        },
        {
          "month": "Kasım",
          "consumption": 2887680
        },
        {
          "month": "Aralık",
          "consumption": 2511289
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 2302419
        },
        {
          "month": "Şubat",
          "consumption": 2144896
        },
        {
          "month": "Mart",
          "consumption": 2528779
        },
        {
          "month": "Nisan",
          "consumption": 2820221
        },
        {
          "month": "Mayıs",
          "consumption": 3378469
        },
        {
          "month": "Haziran",
          "consumption": 3300564
        },
        {
          "month": "Temmuz",
          "consumption": 3500077
        },
        {
          "month": "Ağustos",
          "consumption": 3359382
        },
        {
          "month": "Eylül",
          "consumption": 3447552
        },
        {
          "month": "Ekim",
          "consumption": 2828254
        },
        {
          "month": "Kasım",
          "consumption": 2895577
        },
        {
          "month": "Aralık",
          "consumption": 2468786
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 13285.57
        },
        {
          "month": "Şubat",
          "emissions": 12820.44
        },
        {
          "month": "Mart",
          "emissions": 11804
        },
        {
          "month": "Nisan",
          "emissions": 9854.16
        },
        {
          "month": "Mayıs",
          "emissions": 9709.35
        },
        {
          "month": "Haziran",
          "emissions": 10953.05
        },
        {
          "month": "Temmuz",
          "emissions": 11333.89
        },
        {
          "month": "Ağustos",
          "emissions": 12691.44
        },
        {
          "month": "Eylül",
          "emissions": 9812.99
        },
        {
          "month": "Ekim",
          "emissions": 10219.43
        },
        {
          "month": "Kasım",
          "emissions": 10906.32
        },
        {
          "month": "Aralık",
          "emissions": 11486.83
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 11671.83
        },
        {
          "month": "Şubat",
          "emissions": 11426.48
        },
        {
          "month": "Mart",
          "emissions": 10684.16
        },
        {
          "month": "Nisan",
          "emissions": 8314.13
        },
        {
          "month": "Mayıs",
          "emissions": 8235.22
        },
        {
          "month": "Haziran",
          "emissions": 10923.18
        },
        {
          "month": "Temmuz",
          "emissions": 10799.33
        },
        {
          "month": "Ağustos",
          "emissions": 10899.6
        },
        {
          "month": "Eylül",
          "emissions": 10170.54
        },
        {
          "month": "Ekim",
          "emissions": 9841.08
        },
        {
          "month": "Kasım",
          "emissions": 10480.36
        },
        {
          "month": "Aralık",
          "emissions": 11970.79
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 10652.26
        },
        {
          "month": "Şubat",
          "emissions": 11133.16
        },
        {
          "month": "Mart",
          "emissions": 9786.68
        },
        {
          "month": "Nisan",
          "emissions": 9033.94
        },
        {
          "month": "Mayıs",
          "emissions": 8315.49
        },
        {
          "month": "Haziran",
          "emissions": 9831.15
        },
        {
          "month": "Temmuz",
          "emissions": 10873.3
        },
        {
          "month": "Ağustos",
          "emissions": 10717.63
        },
        {
          "month": "Eylül",
          "emissions": 8663.91
        },
        {
          "month": "Ekim",
          "emissions": 9365.38
        },
        {
          "month": "Kasım",
          "emissions": 9877.08
        },
        {
          "month": "Aralık",
          "emissions": 10960.54
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 10205.61
        },
        {
          "month": "Şubat",
          "emissions": 10565.6
        },
        {
          "month": "Mart",
          "emissions": 9082.19
        },
        {
          "month": "Nisan",
          "emissions": 8538.26
        },
        {
          "month": "Mayıs",
          "emissions": 7530.98
        },
        {
          "month": "Haziran",
          "emissions": 8999.83
        },
        {
          "month": "Temmuz",
          "emissions": 9306.83
        },
        {
          "month": "Ağustos",
          "emissions": 10605.21
        },
        {
          "month": "Eylül",
          "emissions": 8714.86
        },
        {
          "month": "Ekim",
          "emissions": 8149.14
        },
        {
          "month": "Kasım",
          "emissions": 8778.53
        },
        {
          "month": "Aralık",
          "emissions": 10960.99
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 8857.35
        },
        {
          "month": "Şubat",
          "emissions": 9736.81
        },
        {
          "month": "Mart",
          "emissions": 8052.73
        },
        {
          "month": "Nisan",
          "emissions": 7773.57
        },
        {
          "month": "Mayıs",
          "emissions": 6432.07
        },
        {
          "month": "Haziran",
          "emissions": 7463.07
        },
        {
          "month": "Temmuz",
          "emissions": 9642.18
        },
        {
          "month": "Ağustos",
          "emissions": 9793.11
        },
        {
          "month": "Eylül",
          "emissions": 8463.75
        },
        {
          "month": "Ekim",
          "emissions": 8061.23
        },
        {
          "month": "Kasım",
          "emissions": 9394.97
        },
        {
          "month": "Aralık",
          "emissions": 8821.95
        }
      ]
    }
  },
  {
    "id": 8,
    "name": "Adana Optimum AVM",
    "type": "AVM",
    "address": "Seyhan, Adana",
    "latitude": 37.0017,
    "longitude": 35.3289,
    "area": 42000,
    "floors": 3,
    "year": 2012,
    "scores": {
      "ENV-E01": "C",
      "ENV-E02": "100-150",
      "ENV-E03": "150-250",
      "ENV-E04": "Doğalgaz",
      "ENV-E05": "Orta",
      "ENV-E06": "Split Klima",
      "ENV-E07": "Orta",
      "ENV-E08": "Kısmi",
      "ENV-E09": "0.5-0.8",
      "ENV-E10": "Kısmi",
      "ENV-E11": "Çift Cam",
      "ENV-E12": "1.4-2.5",
      "ENV-E13": "LED",
      "ENV-R01": "Planlama",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "<%1",
      "ENV-C01": "60-100",
      "ENV-C02": "Orta",
      "ENV-C03": "Orta",
      "ENV-C04": "2040-2050",
      "ENV-C05": "Yok",
      "ENV-W01": "1000-1500",
      "ENV-W02": "1.0-2.0 m³/m²",
      "ENV-W03": "Kısmi",
      "ENV-W04": "Temel",
      "ENV-W05": "Yok",
      "ENV-A01": "Temel",
      "ENV-A02": "%30-50",
      "ENV-A03": "Yok",
      "ENV-A04": "Büyük Ölçüde",
      "ENV-L01": "Güncel",
      "ENV-L02": "Güncel",
      "ENV-L03": "Orta-Düşük",
      "ENV-L04": "Orta-Yüksek",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "%15-30",
      "ENV-L09": "Orta",
      "ENV-P01": "Orta-Düşük",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Düşük",
      "ENV-P04": "Orta-Düşük",
      "ENV-P05": "Orta-Düşük",
      "ENV-P08": "Orta-Düşük",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Düşük",
      "ENV-T02": "Kısmen Uyumlu",
      "ENV-T03": "Orta",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Süresi Dolmak Üzere",
      "ENV-M01": "%30-50",
      "ENV-M02": "Temel",
      "ENV-M03": "%10-30",
      "ENV-U01": "Yakın",
      "ENV-U02": "Orta",
      "ENV-U03": "Temel",
      "ENV-U05": "Kısmi",
      "ENV-B01": "Standart",
      "ENV-B02": "Var",
      "ENV-B03": "Yok",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Güncel",
      "SOC-HS03": "Büyük Ölçüde",
      "SOC-HS04": "Temel",
      "SOC-HS05": "Temel",
      "SOC-HS06": "Var",
      "SOC-HS07": "800-1000 ppm",
      "SOC-HS08": "Süresi Dolmak Üzere",
      "SOC-HS09": "Var",
      "SOC-AC01": "Büyük Ölçüde",
      "SOC-AC02": "Var",
      "SOC-AC03": "Var",
      "SOC-AC04": "Var",
      "SOC-AC05": "Var",
      "SOC-AC06": "Yakın",
      "SOC-AC07": "Tam Uygun",
      "SOC-CF01": "%30-50",
      "SOC-CF02": "Yeterli",
      "SOC-CF03": "Merkezi",
      "SOC-CF04": "Var",
      "SOC-CF05": "İyi",
      "SOC-CF06": "55-65 dB",
      "SOC-CF07": "6-8 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "Temel",
      "SOC-LB02": "Güncel",
      "SOC-LB03": "Orta",
      "SOC-LB04": "Temel",
      "SOC-LB05": "Temel",
      "SOC-LB06": "Uyumlu",
      "SOC-CM01": "Var",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Temel",
      "SOC-CM05": "Kısmi",
      "SOC-CM06": "Orta",
      "SOC-CM07": "%30-50",
      "SOC-TN01": "%70-85",
      "SOC-TN02": "Var",
      "SOC-TN03": "İki Kanal",
      "SOC-TN04": "Temel",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Temel",
      "SOC-SC01": "İyi",
      "SOC-SC02": "Kapsamlı",
      "SOC-SC03": "7/24",
      "SOC-SC04": "Var",
      "SOC-SC05": "İyi",
      "SOC-SC06": "İyi",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "Yıllık",
      "SOC-EM03": "2+ Yıl",
      "SOC-EM04": "Var",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Orta",
      "SOC-EM07": "Kısmi",
      "SOC-SI01": "Var",
      "SOC-SI02": "Yüksek",
      "SOC-SI03": "Çok Yakın",
      "SOC-SI04": "Yakın",
      "SOC-SI05": "Yakın",
      "SOC-SI06": "Çok Yakın",
      "SOC-SI07": "Yakın",
      "SOC-AH01": "<%5",
      "SOC-AH02": "Düşük",
      "SOC-AH03": "Yok",
      "SOC-AH04": "Temel",
      "SOC-WB01": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "Fiber",
      "SOC-DG02": "İyi",
      "SOC-DG03": "Tam",
      "SOC-DG04": "Var",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Aktif",
      "GOV-OW04": "Güncel",
      "GOV-OW05": "Büyük Ölçüde",
      "GOV-OW06": "Güncel",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "Temiz",
      "GOV-CS01": "Büyük Ölçüde",
      "GOV-CS02": "Güncel",
      "GOV-CS03": "Güncel",
      "GOV-CS04": "Şirket İçi",
      "GOV-CS05": "Güncel",
      "GOV-CS06": "Süresi Dolmak Üzere",
      "GOV-CT01": "Karma",
      "GOV-CT02": "Var",
      "GOV-CT03": "5-10",
      "GOV-CT04": "Orta-Düşük",
      "GOV-CT05": "Orta",
      "GOV-CT06": "Sabit",
      "GOV-CT07": "Büyük Ölçüde",
      "GOV-CT08": "Güncel",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Güncel",
      "GOV-LC03": "Güncel",
      "GOV-LC04": "Güncel",
      "GOV-LC05": "Süresi Dolmak Üzere",
      "GOV-LC06": "Süresi Dolmak Üzere",
      "GOV-TR01": "İyi",
      "GOV-TR02": "Güncel",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Aylık",
      "GOV-TR05": "Temel",
      "GOV-RM01": "Temel",
      "GOV-RM02": "Güncel",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Kısmi",
      "GOV-RM05": "Güncel",
      "GOV-RM06": "Süresi Dolmak Üzere",
      "GOV-RM07": "Orta-Düşük",
      "GOV-ET01": "Temel",
      "GOV-ET02": "Temel",
      "GOV-ET03": "Var",
      "GOV-ET04": "Temel",
      "GOV-DP01": "Kısmen",
      "GOV-DP02": "Büyük Ölçüde",
      "GOV-DP03": "Temel",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Var",
      "GOV-DP06": "Güncel",
      "GOV-SP01": "Temel",
      "GOV-SP02": "Temel",
      "GOV-SP03": "Orta-Düşük",
      "GOV-SP04": "2+ Yıl",
      "GOV-SP05": "Temel",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Temel",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Temel",
      "GOV-PM02": "Karma",
      "GOV-PM03": "Yıllık",
      "GOV-PM04": "%70-85",
      "GOV-PM05": "Orta",
      "GOV-PM06": "%60-70",
      "GOV-SG01": "Hedef Yok",
      "GOV-SG02": "Yok",
      "GOV-SG03": "Belirsiz",
      "GOV-SG04": "Yok",
      "GOV-SG05": "Yok",
      "GOV-SG06": "Yok",
      "ENV-W06": "Var",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Düşük",
      "ENV-P07": "Orta",
      "ENV-T04": "Orta",
      "ENV-T05": "Orta",
      "ENV-T06": "Orta-Düşük",
      "ENV-S03": "Bronz",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "<%25",
      "ENV-M05": "Kısmi",
      "ENV-U04": "10+",
      "ENV-U06": "Çok Yakın",
      "ENV-B04": "40-60",
      "ENV-B05": "%20-30",
      "SOC-HS10": "Yok",
      "SOC-AC08": ">5",
      "SOC-LB07": "%25-50",
      "SOC-LB08": "6-7",
      "SOC-TN07": "Temel",
      "SOC-AH05": "Orta-Düşük",
      "SOC-AH06": "Kısmen",
      "SOC-WB06": "Temel",
      "SOC-WB07": "6-7",
      "GOV-CS07": "Temel",
      "GOV-LC07": "Bilinmiyor",
      "GOV-LC08": "Kısmen",
      "GOV-LC09": "Orta-Düşük",
      "GOV-TR06": "Orta-Düşük",
      "GOV-TR07": "Büyük Ölçüde",
      "GOV-RM08": "2 Yılda 1",
      "GOV-ET05": "Orta-Düşük",
      "GOV-ET06": "Temel",
      "GOV-ET07": "Bazen",
      "GOV-SP06": "Temel",
      "GOV-PM07": "Güncel"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 10494735
        },
        {
          "month": "Şubat",
          "consumption": 8895427
        },
        {
          "month": "Mart",
          "consumption": 8722819
        },
        {
          "month": "Nisan",
          "consumption": 8066931
        },
        {
          "month": "Mayıs",
          "consumption": 9327083
        },
        {
          "month": "Haziran",
          "consumption": 10019334
        },
        {
          "month": "Temmuz",
          "consumption": 11445493
        },
        {
          "month": "Ağustos",
          "consumption": 10234370
        },
        {
          "month": "Eylül",
          "consumption": 9373364
        },
        {
          "month": "Ekim",
          "consumption": 8724553
        },
        {
          "month": "Kasım",
          "consumption": 9986863
        },
        {
          "month": "Aralık",
          "consumption": 10713616
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 9879207
        },
        {
          "month": "Şubat",
          "consumption": 9507470
        },
        {
          "month": "Mart",
          "consumption": 8058457
        },
        {
          "month": "Nisan",
          "consumption": 8548889
        },
        {
          "month": "Mayıs",
          "consumption": 8838699
        },
        {
          "month": "Haziran",
          "consumption": 10283872
        },
        {
          "month": "Temmuz",
          "consumption": 10582747
        },
        {
          "month": "Ağustos",
          "consumption": 11950834
        },
        {
          "month": "Eylül",
          "consumption": 9293183
        },
        {
          "month": "Ekim",
          "consumption": 8916743
        },
        {
          "month": "Kasım",
          "consumption": 8900131
        },
        {
          "month": "Aralık",
          "consumption": 10321324
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 8859722
        },
        {
          "month": "Şubat",
          "consumption": 8003669
        },
        {
          "month": "Mart",
          "consumption": 8860447
        },
        {
          "month": "Nisan",
          "consumption": 8201308
        },
        {
          "month": "Mayıs",
          "consumption": 8250802
        },
        {
          "month": "Haziran",
          "consumption": 9011615
        },
        {
          "month": "Temmuz",
          "consumption": 10416523
        },
        {
          "month": "Ağustos",
          "consumption": 9678034
        },
        {
          "month": "Eylül",
          "consumption": 8938451
        },
        {
          "month": "Ekim",
          "consumption": 8613872
        },
        {
          "month": "Kasım",
          "consumption": 8495774
        },
        {
          "month": "Aralık",
          "consumption": 9612101
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 8800092
        },
        {
          "month": "Şubat",
          "consumption": 7988050
        },
        {
          "month": "Mart",
          "consumption": 8172771
        },
        {
          "month": "Nisan",
          "consumption": 7215133
        },
        {
          "month": "Mayıs",
          "consumption": 8505106
        },
        {
          "month": "Haziran",
          "consumption": 9025719
        },
        {
          "month": "Temmuz",
          "consumption": 9809539
        },
        {
          "month": "Ağustos",
          "consumption": 10226090
        },
        {
          "month": "Eylül",
          "consumption": 8156929
        },
        {
          "month": "Ekim",
          "consumption": 8680082
        },
        {
          "month": "Kasım",
          "consumption": 8632356
        },
        {
          "month": "Aralık",
          "consumption": 8944019
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 8851018
        },
        {
          "month": "Şubat",
          "consumption": 7241093
        },
        {
          "month": "Mart",
          "consumption": 7489116
        },
        {
          "month": "Nisan",
          "consumption": 7103351
        },
        {
          "month": "Mayıs",
          "consumption": 8294733
        },
        {
          "month": "Haziran",
          "consumption": 8933620
        },
        {
          "month": "Temmuz",
          "consumption": 9762143
        },
        {
          "month": "Ağustos",
          "consumption": 9508811
        },
        {
          "month": "Eylül",
          "consumption": 8955936
        },
        {
          "month": "Ekim",
          "consumption": 7368350
        },
        {
          "month": "Kasım",
          "consumption": 7423653
        },
        {
          "month": "Aralık",
          "consumption": 8624782
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 2353904
        },
        {
          "month": "Şubat",
          "consumption": 2171143
        },
        {
          "month": "Mart",
          "consumption": 2617555
        },
        {
          "month": "Nisan",
          "consumption": 3080330
        },
        {
          "month": "Mayıs",
          "consumption": 3386490
        },
        {
          "month": "Haziran",
          "consumption": 3195924
        },
        {
          "month": "Temmuz",
          "consumption": 3507134
        },
        {
          "month": "Ağustos",
          "consumption": 3369883
        },
        {
          "month": "Eylül",
          "consumption": 3534636
        },
        {
          "month": "Ekim",
          "consumption": 2686336
        },
        {
          "month": "Kasım",
          "consumption": 2906358
        },
        {
          "month": "Aralık",
          "consumption": 2637282
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 1952271
        },
        {
          "month": "Şubat",
          "consumption": 1932857
        },
        {
          "month": "Mart",
          "consumption": 2292337
        },
        {
          "month": "Nisan",
          "consumption": 2998983
        },
        {
          "month": "Mayıs",
          "consumption": 3251957
        },
        {
          "month": "Haziran",
          "consumption": 2910167
        },
        {
          "month": "Temmuz",
          "consumption": 3136645
        },
        {
          "month": "Ağustos",
          "consumption": 3070136
        },
        {
          "month": "Eylül",
          "consumption": 2914590
        },
        {
          "month": "Ekim",
          "consumption": 2943488
        },
        {
          "month": "Kasım",
          "consumption": 2755371
        },
        {
          "month": "Aralık",
          "consumption": 2496599
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 2369749
        },
        {
          "month": "Şubat",
          "consumption": 2399113
        },
        {
          "month": "Mart",
          "consumption": 2330890
        },
        {
          "month": "Nisan",
          "consumption": 2832121
        },
        {
          "month": "Mayıs",
          "consumption": 2903202
        },
        {
          "month": "Haziran",
          "consumption": 3022791
        },
        {
          "month": "Temmuz",
          "consumption": 3066400
        },
        {
          "month": "Ağustos",
          "consumption": 2898138
        },
        {
          "month": "Eylül",
          "consumption": 2435080
        },
        {
          "month": "Ekim",
          "consumption": 2605205
        },
        {
          "month": "Kasım",
          "consumption": 2221873
        },
        {
          "month": "Aralık",
          "consumption": 1847223
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 1912852
        },
        {
          "month": "Şubat",
          "consumption": 1785494
        },
        {
          "month": "Mart",
          "consumption": 2455946
        },
        {
          "month": "Nisan",
          "consumption": 2738007
        },
        {
          "month": "Mayıs",
          "consumption": 2703592
        },
        {
          "month": "Haziran",
          "consumption": 2600905
        },
        {
          "month": "Temmuz",
          "consumption": 3255893
        },
        {
          "month": "Ağustos",
          "consumption": 2830965
        },
        {
          "month": "Eylül",
          "consumption": 2983934
        },
        {
          "month": "Ekim",
          "consumption": 2458187
        },
        {
          "month": "Kasım",
          "consumption": 1896942
        },
        {
          "month": "Aralık",
          "consumption": 2270835
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 1777928
        },
        {
          "month": "Şubat",
          "consumption": 2105037
        },
        {
          "month": "Mart",
          "consumption": 1896177
        },
        {
          "month": "Nisan",
          "consumption": 2560470
        },
        {
          "month": "Mayıs",
          "consumption": 2533842
        },
        {
          "month": "Haziran",
          "consumption": 3043108
        },
        {
          "month": "Temmuz",
          "consumption": 2761406
        },
        {
          "month": "Ağustos",
          "consumption": 2844292
        },
        {
          "month": "Eylül",
          "consumption": 2823748
        },
        {
          "month": "Ekim",
          "consumption": 2587175
        },
        {
          "month": "Kasım",
          "consumption": 2086202
        },
        {
          "month": "Aralık",
          "consumption": 2087751
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 17641.25
        },
        {
          "month": "Şubat",
          "emissions": 16003.03
        },
        {
          "month": "Mart",
          "emissions": 12659.27
        },
        {
          "month": "Nisan",
          "emissions": 11909
        },
        {
          "month": "Mayıs",
          "emissions": 12558.2
        },
        {
          "month": "Haziran",
          "emissions": 15198.75
        },
        {
          "month": "Temmuz",
          "emissions": 14936.43
        },
        {
          "month": "Ağustos",
          "emissions": 15291.92
        },
        {
          "month": "Eylül",
          "emissions": 12930.48
        },
        {
          "month": "Ekim",
          "emissions": 12816.65
        },
        {
          "month": "Kasım",
          "emissions": 15185.27
        },
        {
          "month": "Aralık",
          "emissions": 14431.88
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 14241.94
        },
        {
          "month": "Şubat",
          "emissions": 14103.45
        },
        {
          "month": "Mart",
          "emissions": 12424.73
        },
        {
          "month": "Nisan",
          "emissions": 12276.57
        },
        {
          "month": "Mayıs",
          "emissions": 10059.66
        },
        {
          "month": "Haziran",
          "emissions": 13056.97
        },
        {
          "month": "Temmuz",
          "emissions": 13344.75
        },
        {
          "month": "Ağustos",
          "emissions": 14723.9
        },
        {
          "month": "Eylül",
          "emissions": 13133.85
        },
        {
          "month": "Ekim",
          "emissions": 11895.38
        },
        {
          "month": "Kasım",
          "emissions": 12497.93
        },
        {
          "month": "Aralık",
          "emissions": 13625.12
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 13235.53
        },
        {
          "month": "Şubat",
          "emissions": 13588.23
        },
        {
          "month": "Mart",
          "emissions": 12231.42
        },
        {
          "month": "Nisan",
          "emissions": 11189.91
        },
        {
          "month": "Mayıs",
          "emissions": 10565.52
        },
        {
          "month": "Haziran",
          "emissions": 11887.04
        },
        {
          "month": "Temmuz",
          "emissions": 14135.23
        },
        {
          "month": "Ağustos",
          "emissions": 13640.25
        },
        {
          "month": "Eylül",
          "emissions": 12412.38
        },
        {
          "month": "Ekim",
          "emissions": 10694.62
        },
        {
          "month": "Kasım",
          "emissions": 11563.39
        },
        {
          "month": "Aralık",
          "emissions": 13118.89
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 14037.3
        },
        {
          "month": "Şubat",
          "emissions": 12330.41
        },
        {
          "month": "Mart",
          "emissions": 10688.59
        },
        {
          "month": "Nisan",
          "emissions": 9933.19
        },
        {
          "month": "Mayıs",
          "emissions": 9442.04
        },
        {
          "month": "Haziran",
          "emissions": 12103.35
        },
        {
          "month": "Temmuz",
          "emissions": 11926.8
        },
        {
          "month": "Ağustos",
          "emissions": 11501.4
        },
        {
          "month": "Eylül",
          "emissions": 10498.95
        },
        {
          "month": "Ekim",
          "emissions": 10760.11
        },
        {
          "month": "Kasım",
          "emissions": 12925.29
        },
        {
          "month": "Aralık",
          "emissions": 12379.97
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 11747.54
        },
        {
          "month": "Şubat",
          "emissions": 11713.94
        },
        {
          "month": "Mart",
          "emissions": 11519.63
        },
        {
          "month": "Nisan",
          "emissions": 10035.97
        },
        {
          "month": "Mayıs",
          "emissions": 9601.64
        },
        {
          "month": "Haziran",
          "emissions": 11082.41
        },
        {
          "month": "Temmuz",
          "emissions": 11859.46
        },
        {
          "month": "Ağustos",
          "emissions": 11733.92
        },
        {
          "month": "Eylül",
          "emissions": 9559.15
        },
        {
          "month": "Ekim",
          "emissions": 8798.54
        },
        {
          "month": "Kasım",
          "emissions": 10799.79
        },
        {
          "month": "Aralık",
          "emissions": 12878.75
        }
      ]
    }
  },
  {
    "id": 9,
    "name": "Gaziantep Sanayi Sitesi",
    "type": "Fabrika",
    "address": "Şehitkamil, Gaziantep",
    "latitude": 37.0662,
    "longitude": 37.3833,
    "area": 15000,
    "floors": 1,
    "year": 1998,
    "scores": {
      "ENV-E01": "E",
      "ENV-E02": "250-400",
      "ENV-E03": "400+",
      "ENV-E04": "Doğalgaz",
      "ENV-E05": "Düşük",
      "ENV-E06": "Pencere Tipi",
      "ENV-E07": "Düşük",
      "ENV-E08": "Yok",
      "ENV-E09": "1.2+",
      "ENV-E10": "Yok",
      "ENV-E11": "Tek Cam",
      "ENV-E12": "4.0+",
      "ENV-E13": "Standart",
      "ENV-R01": "Yok",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "<%1",
      "ENV-C01": "150+",
      "ENV-C02": "Yüksek",
      "ENV-C03": "Yüksek",
      "ENV-C04": "Hedef Yok",
      "ENV-C05": "Yok",
      "ENV-W01": "2500+",
      "ENV-W02": ">5.0 m³/m²",
      "ENV-W03": "Yok",
      "ENV-W04": "Yok",
      "ENV-W05": "Yok",
      "ENV-A01": "Yok",
      "ENV-A02": "<%30",
      "ENV-A03": "Yok",
      "ENV-A04": "Uygun Değil",
      "ENV-L01": "Yok/Süresi Dolmuş",
      "ENV-L02": "Yok/Süresi Dolmuş",
      "ENV-L03": "Yüksek",
      "ENV-L04": "Yüksek",
      "ENV-L05": "Var",
      "ENV-L06": "Var",
      "ENV-L08": "<%15",
      "ENV-L09": "Düşük",
      "ENV-P01": "Yüksek",
      "ENV-P02": "Yok",
      "ENV-P03": "Yüksek",
      "ENV-P04": "Yüksek",
      "ENV-P05": "Yüksek",
      "ENV-P08": "Yüksek",
      "ENV-P09": "Yüksek Riskli Bölge",
      "ENV-T01": "Yüksek",
      "ENV-T02": "Uyumsuz",
      "ENV-T03": "Düşük",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Yok/Süresi Dolmuş",
      "ENV-M01": ">%50",
      "ENV-M02": "Yok",
      "ENV-M03": "<%10",
      "ENV-U01": "Uzak",
      "ENV-U02": "Düşük",
      "ENV-U03": "Yok",
      "ENV-U05": "Yok",
      "ENV-B01": "Manuel",
      "ENV-B02": "Yok",
      "ENV-B03": "Yok",
      "SOC-HS01": "Yok/Süresi Dolmuş",
      "SOC-HS02": "Yok/Süresi Dolmuş",
      "SOC-HS03": "Uygun Değil",
      "SOC-HS04": "Yok",
      "SOC-HS05": "Yok",
      "SOC-HS06": "Yok",
      "SOC-HS07": ">1200 ppm",
      "SOC-HS08": "Yok/Süresi Dolmuş",
      "SOC-HS09": "Yok",
      "SOC-AC01": "Uygun Değil",
      "SOC-AC02": "Yok",
      "SOC-AC03": "Yok",
      "SOC-AC04": "Yok",
      "SOC-AC05": "Yok",
      "SOC-AC06": "Uzak",
      "SOC-AC07": "Uygun Değil",
      "SOC-CF01": "<%30",
      "SOC-CF02": "Yetersiz",
      "SOC-CF03": "Yok",
      "SOC-CF04": "Yok",
      "SOC-CF05": "Zayıf",
      "SOC-CF06": ">65 dB",
      "SOC-CF07": "<6 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "Yok",
      "SOC-LB02": "Yok/Süresi Dolmuş",
      "SOC-LB03": "Düşük",
      "SOC-LB04": "Yok",
      "SOC-LB05": "Yok",
      "SOC-LB06": "Uyumsuz",
      "SOC-CM01": "Yok",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Yok",
      "SOC-CM05": "Kapalı",
      "SOC-CM06": "Düşük",
      "SOC-CM07": "<%30",
      "SOC-TN01": "<%50",
      "SOC-TN02": "Yok",
      "SOC-TN03": "Yok",
      "SOC-TN04": "Yok",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Yok",
      "SOC-SC01": "Temel",
      "SOC-SC02": "Temel",
      "SOC-SC03": "İş Saati",
      "SOC-SC04": "Yok",
      "SOC-SC05": "Temel",
      "SOC-SC06": "Yok",
      "SOC-EM01": "Yok/Süresi Dolmuş",
      "SOC-EM02": "Hiç",
      "SOC-EM03": "Hiç",
      "SOC-EM04": "Yok",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Uzak",
      "SOC-EM07": "Yok",
      "SOC-SI01": "Yok",
      "SOC-SI02": "Düşük",
      "SOC-SI03": "Orta",
      "SOC-SI04": "Uzak",
      "SOC-SI05": "Uzak",
      "SOC-SI06": "Orta",
      "SOC-SI07": "Orta",
      "SOC-AH01": "<%5",
      "SOC-AH02": "Düşük",
      "SOC-AH03": "Yok",
      "SOC-AH04": "Yok",
      "SOC-WB01": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "ADSL",
      "SOC-DG02": "Yok",
      "SOC-DG03": "Kısmi",
      "SOC-DG04": "Yok",
      "GOV-OW01": "Yok/Süresi Dolmuş",
      "GOV-OW02": "Yok",
      "GOV-OW03": "Pasif",
      "GOV-OW04": "Yok/Süresi Dolmuş",
      "GOV-OW05": "Uygun Değil",
      "GOV-OW06": "Yok/Süresi Dolmuş",
      "GOV-OW07": "İhlal",
      "GOV-OW08": "İhlal",
      "GOV-CS01": "Uygun Değil",
      "GOV-CS02": "Yok/Süresi Dolmuş",
      "GOV-CS03": "Yok/Süresi Dolmuş",
      "GOV-CS04": "Yok",
      "GOV-CS05": "Yok/Süresi Dolmuş",
      "GOV-CS06": "Yok/Süresi Dolmuş",
      "GOV-CT01": "Kağıt",
      "GOV-CT02": "Yok",
      "GOV-CT03": "10+",
      "GOV-CT04": "Yüksek",
      "GOV-CT05": "Düşük",
      "GOV-CT06": "Değişken",
      "GOV-CT07": "Yok",
      "GOV-CT08": "Yok/Süresi Dolmuş",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Yok/Süresi Dolmuş",
      "GOV-LC03": "Yok/Süresi Dolmuş",
      "GOV-LC04": "Yok/Süresi Dolmuş",
      "GOV-LC05": "Yok/Süresi Dolmuş",
      "GOV-LC06": "Yok/Süresi Dolmuş",
      "GOV-TR01": "Yok",
      "GOV-TR02": "Yok/Süresi Dolmuş",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Hiç",
      "GOV-TR05": "Yok",
      "GOV-RM01": "Yok",
      "GOV-RM02": "Yok/Süresi Dolmuş",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Yetersiz",
      "GOV-RM05": "Yok/Süresi Dolmuş",
      "GOV-RM06": "Yok/Süresi Dolmuş",
      "GOV-RM07": "Yüksek",
      "GOV-ET01": "Yok",
      "GOV-ET02": "Yok",
      "GOV-ET03": "Yok",
      "GOV-ET04": "Yok",
      "GOV-DP01": "Uygun Değil",
      "GOV-DP02": "Yok",
      "GOV-DP03": "Yok",
      "GOV-DP04": "Var",
      "GOV-DP05": "Yok",
      "GOV-DP06": "Yok/Süresi Dolmuş",
      "GOV-SP01": "Yok",
      "GOV-SP02": "Yok",
      "GOV-SP03": "Yüksek",
      "GOV-SP04": "Hiç",
      "GOV-SP05": "Yok",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Yok",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Yok",
      "GOV-PM02": "Kağıt",
      "GOV-PM03": "Hiç",
      "GOV-PM04": "<%70",
      "GOV-PM05": "Düşük",
      "GOV-PM06": "<%60",
      "GOV-SG01": "Hedef Yok",
      "GOV-SG02": "Yok",
      "GOV-SG03": "Belirsiz",
      "GOV-SG04": "Yok",
      "GOV-SG05": "Yok",
      "GOV-SG06": "Yok",
      "ENV-W06": "Yok",
      "ENV-L07": "Var - Eski",
      "ENV-P06": "Orta-Düşük",
      "ENV-P07": "Orta-Yüksek",
      "ENV-T04": "Yüksek",
      "ENV-T05": "Yüksek",
      "ENV-T06": "Orta-Yüksek",
      "ENV-S03": "Yok",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "Yok",
      "ENV-M05": "Yok",
      "ENV-U04": "1-2",
      "ENV-U06": "Çok Yakın",
      "ENV-B04": "0-20",
      "ENV-B05": "Yok",
      "SOC-HS10": "Var",
      "SOC-AC08": "1-2",
      "SOC-LB07": "Yok",
      "SOC-LB08": "3-5",
      "SOC-TN07": "Yok",
      "SOC-AH05": "Orta-Yüksek",
      "SOC-AH06": "Yok",
      "SOC-WB06": "Yok",
      "SOC-WB07": "3-5",
      "GOV-CS07": "Yok",
      "GOV-LC07": "Var",
      "GOV-LC08": "Uygun Değil",
      "GOV-LC09": "Orta-Yüksek",
      "GOV-TR06": "Orta-Yüksek",
      "GOV-TR07": "Uygun Değil",
      "GOV-RM08": "Yok",
      "GOV-ET05": "Orta-Yüksek",
      "GOV-ET06": "Yok",
      "GOV-ET07": "Çok Sık",
      "GOV-SP06": "Yok",
      "GOV-PM07": "Yok/Süresi Dolmuş"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 3864177
        },
        {
          "month": "Şubat",
          "consumption": 3318418
        },
        {
          "month": "Mart",
          "consumption": 3240651
        },
        {
          "month": "Nisan",
          "consumption": 3221651
        },
        {
          "month": "Mayıs",
          "consumption": 3120778
        },
        {
          "month": "Haziran",
          "consumption": 3810997
        },
        {
          "month": "Temmuz",
          "consumption": 4414874
        },
        {
          "month": "Ağustos",
          "consumption": 4134013
        },
        {
          "month": "Eylül",
          "consumption": 3374904
        },
        {
          "month": "Ekim",
          "consumption": 3238807
        },
        {
          "month": "Kasım",
          "consumption": 3213604
        },
        {
          "month": "Aralık",
          "consumption": 3389140
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 3122470
        },
        {
          "month": "Şubat",
          "consumption": 3139542
        },
        {
          "month": "Mart",
          "consumption": 3080248
        },
        {
          "month": "Nisan",
          "consumption": 2909371
        },
        {
          "month": "Mayıs",
          "consumption": 2988859
        },
        {
          "month": "Haziran",
          "consumption": 3288216
        },
        {
          "month": "Temmuz",
          "consumption": 3835356
        },
        {
          "month": "Ağustos",
          "consumption": 4144932
        },
        {
          "month": "Eylül",
          "consumption": 3688677
        },
        {
          "month": "Ekim",
          "consumption": 3182572
        },
        {
          "month": "Kasım",
          "consumption": 3070282
        },
        {
          "month": "Aralık",
          "consumption": 3232250
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 3343785
        },
        {
          "month": "Şubat",
          "consumption": 2956915
        },
        {
          "month": "Mart",
          "consumption": 2981350
        },
        {
          "month": "Nisan",
          "consumption": 2671191
        },
        {
          "month": "Mayıs",
          "consumption": 2730306
        },
        {
          "month": "Haziran",
          "consumption": 3709647
        },
        {
          "month": "Temmuz",
          "consumption": 3696773
        },
        {
          "month": "Ağustos",
          "consumption": 3445243
        },
        {
          "month": "Eylül",
          "consumption": 3252305
        },
        {
          "month": "Ekim",
          "consumption": 3025791
        },
        {
          "month": "Kasım",
          "consumption": 3397057
        },
        {
          "month": "Aralık",
          "consumption": 2999675
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 3362420
        },
        {
          "month": "Şubat",
          "consumption": 2965129
        },
        {
          "month": "Mart",
          "consumption": 2744697
        },
        {
          "month": "Nisan",
          "consumption": 2547500
        },
        {
          "month": "Mayıs",
          "consumption": 2861060
        },
        {
          "month": "Haziran",
          "consumption": 2993849
        },
        {
          "month": "Temmuz",
          "consumption": 3519075
        },
        {
          "month": "Ağustos",
          "consumption": 3870531
        },
        {
          "month": "Eylül",
          "consumption": 3205594
        },
        {
          "month": "Ekim",
          "consumption": 2602201
        },
        {
          "month": "Kasım",
          "consumption": 3096429
        },
        {
          "month": "Aralık",
          "consumption": 3351935
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 3032973
        },
        {
          "month": "Şubat",
          "consumption": 3004540
        },
        {
          "month": "Mart",
          "consumption": 2525440
        },
        {
          "month": "Nisan",
          "consumption": 2520001
        },
        {
          "month": "Mayıs",
          "consumption": 2706419
        },
        {
          "month": "Haziran",
          "consumption": 2874275
        },
        {
          "month": "Temmuz",
          "consumption": 3589190
        },
        {
          "month": "Ağustos",
          "consumption": 3334115
        },
        {
          "month": "Eylül",
          "consumption": 3251012
        },
        {
          "month": "Ekim",
          "consumption": 2740446
        },
        {
          "month": "Kasım",
          "consumption": 2789159
        },
        {
          "month": "Aralık",
          "consumption": 3083983
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 834729
        },
        {
          "month": "Şubat",
          "consumption": 912251
        },
        {
          "month": "Mart",
          "consumption": 1016828
        },
        {
          "month": "Nisan",
          "consumption": 1060910
        },
        {
          "month": "Mayıs",
          "consumption": 1040191
        },
        {
          "month": "Haziran",
          "consumption": 1030132
        },
        {
          "month": "Temmuz",
          "consumption": 1290583
        },
        {
          "month": "Ağustos",
          "consumption": 1144861
        },
        {
          "month": "Eylül",
          "consumption": 1072146
        },
        {
          "month": "Ekim",
          "consumption": 1100676
        },
        {
          "month": "Kasım",
          "consumption": 1017553
        },
        {
          "month": "Aralık",
          "consumption": 759673
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 862094
        },
        {
          "month": "Şubat",
          "consumption": 867864
        },
        {
          "month": "Mart",
          "consumption": 976182
        },
        {
          "month": "Nisan",
          "consumption": 899565
        },
        {
          "month": "Mayıs",
          "consumption": 1017181
        },
        {
          "month": "Haziran",
          "consumption": 978654
        },
        {
          "month": "Temmuz",
          "consumption": 1277740
        },
        {
          "month": "Ağustos",
          "consumption": 1418444
        },
        {
          "month": "Eylül",
          "consumption": 967592
        },
        {
          "month": "Ekim",
          "consumption": 1015413
        },
        {
          "month": "Kasım",
          "consumption": 815401
        },
        {
          "month": "Aralık",
          "consumption": 896550
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 781822
        },
        {
          "month": "Şubat",
          "consumption": 660051
        },
        {
          "month": "Mart",
          "consumption": 909472
        },
        {
          "month": "Nisan",
          "consumption": 904493
        },
        {
          "month": "Mayıs",
          "consumption": 1041235
        },
        {
          "month": "Haziran",
          "consumption": 969516
        },
        {
          "month": "Temmuz",
          "consumption": 1126174
        },
        {
          "month": "Ağustos",
          "consumption": 1329607
        },
        {
          "month": "Eylül",
          "consumption": 1042710
        },
        {
          "month": "Ekim",
          "consumption": 871592
        },
        {
          "month": "Kasım",
          "consumption": 748558
        },
        {
          "month": "Aralık",
          "consumption": 795781
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 754431
        },
        {
          "month": "Şubat",
          "consumption": 679728
        },
        {
          "month": "Mart",
          "consumption": 784825
        },
        {
          "month": "Nisan",
          "consumption": 801447
        },
        {
          "month": "Mayıs",
          "consumption": 977830
        },
        {
          "month": "Haziran",
          "consumption": 896138
        },
        {
          "month": "Temmuz",
          "consumption": 1074008
        },
        {
          "month": "Ağustos",
          "consumption": 1041698
        },
        {
          "month": "Eylül",
          "consumption": 916484
        },
        {
          "month": "Ekim",
          "consumption": 830244
        },
        {
          "month": "Kasım",
          "consumption": 734030
        },
        {
          "month": "Aralık",
          "consumption": 659967
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 584704
        },
        {
          "month": "Şubat",
          "consumption": 662736
        },
        {
          "month": "Mart",
          "consumption": 826800
        },
        {
          "month": "Nisan",
          "consumption": 742056
        },
        {
          "month": "Mayıs",
          "consumption": 804390
        },
        {
          "month": "Haziran",
          "consumption": 898838
        },
        {
          "month": "Temmuz",
          "consumption": 930743
        },
        {
          "month": "Ağustos",
          "consumption": 1031821
        },
        {
          "month": "Eylül",
          "consumption": 990906
        },
        {
          "month": "Ekim",
          "consumption": 758740
        },
        {
          "month": "Kasım",
          "consumption": 853366
        },
        {
          "month": "Aralık",
          "consumption": 756493
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 6500.38
        },
        {
          "month": "Şubat",
          "emissions": 5543.8
        },
        {
          "month": "Mart",
          "emissions": 4612.13
        },
        {
          "month": "Nisan",
          "emissions": 4872.56
        },
        {
          "month": "Mayıs",
          "emissions": 4511.77
        },
        {
          "month": "Haziran",
          "emissions": 4836.79
        },
        {
          "month": "Temmuz",
          "emissions": 5464.54
        },
        {
          "month": "Ağustos",
          "emissions": 5095.1
        },
        {
          "month": "Eylül",
          "emissions": 4730.09
        },
        {
          "month": "Ekim",
          "emissions": 4462.16
        },
        {
          "month": "Kasım",
          "emissions": 4799.12
        },
        {
          "month": "Aralık",
          "emissions": 6172.42
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 5929.3
        },
        {
          "month": "Şubat",
          "emissions": 4827.04
        },
        {
          "month": "Mart",
          "emissions": 4898.82
        },
        {
          "month": "Nisan",
          "emissions": 4114.26
        },
        {
          "month": "Mayıs",
          "emissions": 4194.5
        },
        {
          "month": "Haziran",
          "emissions": 4310.66
        },
        {
          "month": "Temmuz",
          "emissions": 5596.09
        },
        {
          "month": "Ağustos",
          "emissions": 5512.16
        },
        {
          "month": "Eylül",
          "emissions": 4711.17
        },
        {
          "month": "Ekim",
          "emissions": 3977.84
        },
        {
          "month": "Kasım",
          "emissions": 5091.18
        },
        {
          "month": "Aralık",
          "emissions": 5304.94
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 5606.61
        },
        {
          "month": "Şubat",
          "emissions": 4593.71
        },
        {
          "month": "Mart",
          "emissions": 4242.85
        },
        {
          "month": "Nisan",
          "emissions": 3844.56
        },
        {
          "month": "Mayıs",
          "emissions": 3728.46
        },
        {
          "month": "Haziran",
          "emissions": 3976.44
        },
        {
          "month": "Temmuz",
          "emissions": 5103.75
        },
        {
          "month": "Ağustos",
          "emissions": 4821.68
        },
        {
          "month": "Eylül",
          "emissions": 4061.16
        },
        {
          "month": "Ekim",
          "emissions": 4121.59
        },
        {
          "month": "Kasım",
          "emissions": 4637.67
        },
        {
          "month": "Aralık",
          "emissions": 5338.23
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 5340.39
        },
        {
          "month": "Şubat",
          "emissions": 4887.39
        },
        {
          "month": "Mart",
          "emissions": 4274.31
        },
        {
          "month": "Nisan",
          "emissions": 3903.51
        },
        {
          "month": "Mayıs",
          "emissions": 3286.21
        },
        {
          "month": "Haziran",
          "emissions": 3702.68
        },
        {
          "month": "Temmuz",
          "emissions": 4245.6
        },
        {
          "month": "Ağustos",
          "emissions": 4236.54
        },
        {
          "month": "Eylül",
          "emissions": 3497.53
        },
        {
          "month": "Ekim",
          "emissions": 3943.84
        },
        {
          "month": "Kasım",
          "emissions": 4350.9
        },
        {
          "month": "Aralık",
          "emissions": 4741.23
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 4323.95
        },
        {
          "month": "Şubat",
          "emissions": 3896.12
        },
        {
          "month": "Mart",
          "emissions": 3780.63
        },
        {
          "month": "Nisan",
          "emissions": 3599.05
        },
        {
          "month": "Mayıs",
          "emissions": 3267.32
        },
        {
          "month": "Haziran",
          "emissions": 3739.08
        },
        {
          "month": "Temmuz",
          "emissions": 4043.51
        },
        {
          "month": "Ağustos",
          "emissions": 3884.54
        },
        {
          "month": "Eylül",
          "emissions": 3654.05
        },
        {
          "month": "Ekim",
          "emissions": 3258.09
        },
        {
          "month": "Kasım",
          "emissions": 4187.62
        },
        {
          "month": "Aralık",
          "emissions": 4285.71
        }
      ]
    }
  },
  {
    "id": 10,
    "name": "Konya Mevlana Kültür Merkezi",
    "type": "Kamu",
    "address": "Karatay, Konya",
    "latitude": 37.8713,
    "longitude": 32.4846,
    "area": 8500,
    "floors": 3,
    "year": 2008,
    "scores": {
      "ENV-E01": "D",
      "ENV-E02": "150-250",
      "ENV-E03": "150-250",
      "ENV-E04": "Doğalgaz",
      "ENV-E05": "Orta",
      "ENV-E06": "Split Klima",
      "ENV-E07": "Orta",
      "ENV-E08": "Kısmi",
      "ENV-E09": "0.3-0.5",
      "ENV-E10": "Kısmi",
      "ENV-E11": "Çift Cam",
      "ENV-E12": "1.4-2.5",
      "ENV-E13": "LED",
      "ENV-R01": "Planlama",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "%1-10",
      "ENV-C01": "40-60",
      "ENV-C02": "Orta",
      "ENV-C03": "Orta",
      "ENV-C04": "2030-2040",
      "ENV-C05": "Yok",
      "ENV-W01": "600-1000",
      "ENV-W02": "1.0-2.0 m³/m²",
      "ENV-W03": "Kısmi",
      "ENV-W04": "Yok",
      "ENV-W05": "Yok",
      "ENV-A01": "Temel",
      "ENV-A02": "%30-50",
      "ENV-A03": "Yok",
      "ENV-A04": "Büyük Ölçüde",
      "ENV-L01": "Güncel",
      "ENV-L02": "Güncel",
      "ENV-L03": "Orta-Düşük",
      "ENV-L04": "Orta-Düşük",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "%15-30",
      "ENV-L09": "Orta",
      "ENV-P01": "Orta-Düşük",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Düşük",
      "ENV-P04": "Orta-Yüksek",
      "ENV-P05": "Orta-Düşük",
      "ENV-P08": "Orta-Düşük",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Düşük",
      "ENV-T02": "Kısmen Uyumlu",
      "ENV-T03": "Orta",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Süresi Dolmak Üzere",
      "ENV-M01": "%10-30",
      "ENV-M02": "Temel",
      "ENV-M03": "%10-30",
      "ENV-U01": "Orta",
      "ENV-U02": "Orta",
      "ENV-U03": "Temel",
      "ENV-U05": "Kısmi",
      "ENV-B01": "Standart",
      "ENV-B02": "Yok",
      "ENV-B03": "Yok",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Süresi Dolmak Üzere",
      "SOC-HS03": "Büyük Ölçüde",
      "SOC-HS04": "İyi",
      "SOC-HS05": "Temel",
      "SOC-HS06": "Var",
      "SOC-HS07": "800-1000 ppm",
      "SOC-HS08": "Süresi Dolmak Üzere",
      "SOC-HS09": "Var",
      "SOC-AC01": "Büyük Ölçüde",
      "SOC-AC02": "Var",
      "SOC-AC03": "Var",
      "SOC-AC04": "Var",
      "SOC-AC05": "Yok",
      "SOC-AC06": "Yakın",
      "SOC-AC07": "Tam Uygun",
      "SOC-CF01": "%30-50",
      "SOC-CF02": "Yeterli",
      "SOC-CF03": "Merkezi",
      "SOC-CF04": "Yok",
      "SOC-CF05": "Orta",
      "SOC-CF06": "55-65 dB",
      "SOC-CF07": "6-8 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "Temel",
      "SOC-LB02": "Güncel",
      "SOC-LB03": "Orta",
      "SOC-LB04": "Temel",
      "SOC-LB05": "Temel",
      "SOC-LB06": "Uyumlu",
      "SOC-CM01": "Var",
      "SOC-CM02": "Var",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Temel",
      "SOC-CM05": "Açık",
      "SOC-CM06": "Orta",
      "SOC-CM07": "%30-50",
      "SOC-TN01": "%70-85",
      "SOC-TN02": "Var",
      "SOC-TN03": "İki Kanal",
      "SOC-TN04": "Temel",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Temel",
      "SOC-SC01": "Temel",
      "SOC-SC02": "İyi",
      "SOC-SC03": "İş Saati",
      "SOC-SC04": "Var",
      "SOC-SC05": "Temel",
      "SOC-SC06": "Temel",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "Yıllık",
      "SOC-EM03": "2+ Yıl",
      "SOC-EM04": "Var",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Orta",
      "SOC-EM07": "Kısmi",
      "SOC-SI01": "Var",
      "SOC-SI02": "Orta",
      "SOC-SI03": "Yakın",
      "SOC-SI04": "Yakın",
      "SOC-SI05": "Orta",
      "SOC-SI06": "Yakın",
      "SOC-SI07": "Yakın",
      "SOC-AH01": "%5-10",
      "SOC-AH02": "Orta",
      "SOC-AH03": "Var",
      "SOC-AH04": "Temel",
      "SOC-WB01": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "Fiber",
      "SOC-DG02": "Temel",
      "SOC-DG03": "Tam",
      "SOC-DG04": "Var",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Aktif",
      "GOV-OW04": "Güncel",
      "GOV-OW05": "Tam Uygun",
      "GOV-OW06": "Güncel",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "Temiz",
      "GOV-CS01": "Kısmen",
      "GOV-CS02": "Güncel",
      "GOV-CS03": "Güncel",
      "GOV-CS04": "Yok",
      "GOV-CS05": "Süresi Dolmak Üzere",
      "GOV-CS06": "Süresi Dolmak Üzere",
      "GOV-CT01": "Karma",
      "GOV-CT02": "Yok",
      "GOV-CT03": "5-10",
      "GOV-CT04": "Orta-Düşük",
      "GOV-CT05": "Orta",
      "GOV-CT06": "Sabit",
      "GOV-CT07": "Kısmi",
      "GOV-CT08": "Güncel",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Güncel",
      "GOV-LC03": "Güncel",
      "GOV-LC04": "Güncel",
      "GOV-LC05": "Süresi Dolmak Üzere",
      "GOV-LC06": "Süresi Dolmak Üzere",
      "GOV-TR01": "Temel",
      "GOV-TR02": "Güncel",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Yıllık",
      "GOV-TR05": "Temel",
      "GOV-RM01": "Temel",
      "GOV-RM02": "Güncel",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Kısmi",
      "GOV-RM05": "Süresi Dolmak Üzere",
      "GOV-RM06": "Süresi Dolmak Üzere",
      "GOV-RM07": "Orta-Düşük",
      "GOV-ET01": "Temel",
      "GOV-ET02": "Temel",
      "GOV-ET03": "Var",
      "GOV-ET04": "Temel",
      "GOV-DP01": "Kısmen",
      "GOV-DP02": "Kısmi",
      "GOV-DP03": "Temel",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Var",
      "GOV-DP06": "Güncel",
      "GOV-SP01": "Temel",
      "GOV-SP02": "Temel",
      "GOV-SP03": "Orta-Düşük",
      "GOV-SP04": "2+ Yıl",
      "GOV-SP05": "Temel",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Temel",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Temel",
      "GOV-PM02": "Karma",
      "GOV-PM03": "Yıllık",
      "GOV-PM04": "%70-85",
      "GOV-PM05": "Orta",
      "GOV-PM06": "%60-70",
      "GOV-SG01": "Hedef Yok",
      "GOV-SG02": "Yok",
      "GOV-SG03": "Belirsiz",
      "GOV-SG04": "Yok",
      "GOV-SG05": "Yok",
      "GOV-SG06": "Yok",
      "ENV-W06": "Kısmen",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Düşük",
      "ENV-P07": "Orta",
      "ENV-T04": "Yüksek",
      "ENV-T05": "Orta-Yüksek",
      "ENV-T06": "Orta",
      "ENV-S03": "Yok",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "Yok",
      "ENV-M05": "Yok",
      "ENV-U04": "2-5",
      "ENV-U06": "Yakın",
      "ENV-B04": "20-40",
      "ENV-B05": "<%20",
      "SOC-HS10": "Kısmen",
      "SOC-AC08": "3-5",
      "SOC-LB07": "<%25",
      "SOC-LB08": "5-6",
      "SOC-TN07": "Temel",
      "SOC-AH05": "Orta",
      "SOC-AH06": "Var",
      "SOC-WB06": "Temel",
      "SOC-WB07": "5-6",
      "GOV-CS07": "Yok",
      "GOV-LC07": "Bilinmiyor",
      "GOV-LC08": "Uygun Değil",
      "GOV-LC09": "Orta",
      "GOV-TR06": "Orta",
      "GOV-TR07": "Kısmen",
      "GOV-RM08": "Nadiren",
      "GOV-ET05": "Orta",
      "GOV-ET06": "Temel",
      "GOV-ET07": "Sık",
      "GOV-SP06": "Yok",
      "GOV-PM07": "Süresi Dolmak Üzere"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 1851546
        },
        {
          "month": "Şubat",
          "consumption": 1960608
        },
        {
          "month": "Mart",
          "consumption": 1907405
        },
        {
          "month": "Nisan",
          "consumption": 1669772
        },
        {
          "month": "Mayıs",
          "consumption": 2016457
        },
        {
          "month": "Haziran",
          "consumption": 2291407
        },
        {
          "month": "Temmuz",
          "consumption": 2228174
        },
        {
          "month": "Ağustos",
          "consumption": 2154973
        },
        {
          "month": "Eylül",
          "consumption": 1927900
        },
        {
          "month": "Ekim",
          "consumption": 1904964
        },
        {
          "month": "Kasım",
          "consumption": 2006494
        },
        {
          "month": "Aralık",
          "consumption": 2076714
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 1926526
        },
        {
          "month": "Şubat",
          "consumption": 2003511
        },
        {
          "month": "Mart",
          "consumption": 1860069
        },
        {
          "month": "Nisan",
          "consumption": 1567155
        },
        {
          "month": "Mayıs",
          "consumption": 1598589
        },
        {
          "month": "Haziran",
          "consumption": 2050070
        },
        {
          "month": "Temmuz",
          "consumption": 2204991
        },
        {
          "month": "Ağustos",
          "consumption": 2278968
        },
        {
          "month": "Eylül",
          "consumption": 1912647
        },
        {
          "month": "Ekim",
          "consumption": 1802336
        },
        {
          "month": "Kasım",
          "consumption": 1678436
        },
        {
          "month": "Aralık",
          "consumption": 1961468
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 1996584
        },
        {
          "month": "Şubat",
          "consumption": 1731380
        },
        {
          "month": "Mart",
          "consumption": 1585678
        },
        {
          "month": "Nisan",
          "consumption": 1687331
        },
        {
          "month": "Mayıs",
          "consumption": 1761141
        },
        {
          "month": "Haziran",
          "consumption": 1993397
        },
        {
          "month": "Temmuz",
          "consumption": 2081570
        },
        {
          "month": "Ağustos",
          "consumption": 1945959
        },
        {
          "month": "Eylül",
          "consumption": 1876973
        },
        {
          "month": "Ekim",
          "consumption": 1685947
        },
        {
          "month": "Kasım",
          "consumption": 1777185
        },
        {
          "month": "Aralık",
          "consumption": 1824586
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 1676342
        },
        {
          "month": "Şubat",
          "consumption": 1743851
        },
        {
          "month": "Mart",
          "consumption": 1456644
        },
        {
          "month": "Nisan",
          "consumption": 1426961
        },
        {
          "month": "Mayıs",
          "consumption": 1521263
        },
        {
          "month": "Haziran",
          "consumption": 1935890
        },
        {
          "month": "Temmuz",
          "consumption": 2003021
        },
        {
          "month": "Ağustos",
          "consumption": 1915411
        },
        {
          "month": "Eylül",
          "consumption": 1628769
        },
        {
          "month": "Ekim",
          "consumption": 1513777
        },
        {
          "month": "Kasım",
          "consumption": 1762262
        },
        {
          "month": "Aralık",
          "consumption": 1635330
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 1646092
        },
        {
          "month": "Şubat",
          "consumption": 1618386
        },
        {
          "month": "Mart",
          "consumption": 1652511
        },
        {
          "month": "Nisan",
          "consumption": 1418418
        },
        {
          "month": "Mayıs",
          "consumption": 1388579
        },
        {
          "month": "Haziran",
          "consumption": 1801417
        },
        {
          "month": "Temmuz",
          "consumption": 2092077
        },
        {
          "month": "Ağustos",
          "consumption": 1854262
        },
        {
          "month": "Eylül",
          "consumption": 1535369
        },
        {
          "month": "Ekim",
          "consumption": 1614625
        },
        {
          "month": "Kasım",
          "consumption": 1658641
        },
        {
          "month": "Aralık",
          "consumption": 1749689
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 469641
        },
        {
          "month": "Şubat",
          "consumption": 452197
        },
        {
          "month": "Mart",
          "consumption": 464562
        },
        {
          "month": "Nisan",
          "consumption": 578965
        },
        {
          "month": "Mayıs",
          "consumption": 683242
        },
        {
          "month": "Haziran",
          "consumption": 726219
        },
        {
          "month": "Temmuz",
          "consumption": 752884
        },
        {
          "month": "Ağustos",
          "consumption": 836849
        },
        {
          "month": "Eylül",
          "consumption": 689476
        },
        {
          "month": "Ekim",
          "consumption": 529859
        },
        {
          "month": "Kasım",
          "consumption": 565035
        },
        {
          "month": "Aralık",
          "consumption": 469518
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 446533
        },
        {
          "month": "Şubat",
          "consumption": 457001
        },
        {
          "month": "Mart",
          "consumption": 491964
        },
        {
          "month": "Nisan",
          "consumption": 578065
        },
        {
          "month": "Mayıs",
          "consumption": 675211
        },
        {
          "month": "Haziran",
          "consumption": 715763
        },
        {
          "month": "Temmuz",
          "consumption": 602678
        },
        {
          "month": "Ağustos",
          "consumption": 775603
        },
        {
          "month": "Eylül",
          "consumption": 687287
        },
        {
          "month": "Ekim",
          "consumption": 555096
        },
        {
          "month": "Kasım",
          "consumption": 516937
        },
        {
          "month": "Aralık",
          "consumption": 510826
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 406473
        },
        {
          "month": "Şubat",
          "consumption": 391043
        },
        {
          "month": "Mart",
          "consumption": 416207
        },
        {
          "month": "Nisan",
          "consumption": 451925
        },
        {
          "month": "Mayıs",
          "consumption": 592514
        },
        {
          "month": "Haziran",
          "consumption": 672669
        },
        {
          "month": "Temmuz",
          "consumption": 655750
        },
        {
          "month": "Ağustos",
          "consumption": 720440
        },
        {
          "month": "Eylül",
          "consumption": 517564
        },
        {
          "month": "Ekim",
          "consumption": 460561
        },
        {
          "month": "Kasım",
          "consumption": 541501
        },
        {
          "month": "Aralık",
          "consumption": 399522
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 346262
        },
        {
          "month": "Şubat",
          "consumption": 409008
        },
        {
          "month": "Mart",
          "consumption": 392432
        },
        {
          "month": "Nisan",
          "consumption": 502851
        },
        {
          "month": "Mayıs",
          "consumption": 561051
        },
        {
          "month": "Haziran",
          "consumption": 664945
        },
        {
          "month": "Temmuz",
          "consumption": 558279
        },
        {
          "month": "Ağustos",
          "consumption": 607658
        },
        {
          "month": "Eylül",
          "consumption": 596971
        },
        {
          "month": "Ekim",
          "consumption": 443453
        },
        {
          "month": "Kasım",
          "consumption": 447996
        },
        {
          "month": "Aralık",
          "consumption": 410024
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 417596
        },
        {
          "month": "Şubat",
          "consumption": 439831
        },
        {
          "month": "Mart",
          "consumption": 425789
        },
        {
          "month": "Nisan",
          "consumption": 463056
        },
        {
          "month": "Mayıs",
          "consumption": 551841
        },
        {
          "month": "Haziran",
          "consumption": 568566
        },
        {
          "month": "Temmuz",
          "consumption": 674486
        },
        {
          "month": "Ağustos",
          "consumption": 593767
        },
        {
          "month": "Eylül",
          "consumption": 551554
        },
        {
          "month": "Ekim",
          "consumption": 476560
        },
        {
          "month": "Kasım",
          "consumption": 417440
        },
        {
          "month": "Aralık",
          "consumption": 434837
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 3123.64
        },
        {
          "month": "Şubat",
          "emissions": 3044.26
        },
        {
          "month": "Mart",
          "emissions": 2665.09
        },
        {
          "month": "Nisan",
          "emissions": 2607.18
        },
        {
          "month": "Mayıs",
          "emissions": 2571.8
        },
        {
          "month": "Haziran",
          "emissions": 2966.76
        },
        {
          "month": "Temmuz",
          "emissions": 3170.29
        },
        {
          "month": "Ağustos",
          "emissions": 3296.75
        },
        {
          "month": "Eylül",
          "emissions": 2743.89
        },
        {
          "month": "Ekim",
          "emissions": 2463.26
        },
        {
          "month": "Kasım",
          "emissions": 2954.84
        },
        {
          "month": "Aralık",
          "emissions": 3429.52
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 3205.18
        },
        {
          "month": "Şubat",
          "emissions": 3222.43
        },
        {
          "month": "Mart",
          "emissions": 2510.47
        },
        {
          "month": "Nisan",
          "emissions": 2178.29
        },
        {
          "month": "Mayıs",
          "emissions": 2269.93
        },
        {
          "month": "Haziran",
          "emissions": 2769.93
        },
        {
          "month": "Temmuz",
          "emissions": 3061.81
        },
        {
          "month": "Ağustos",
          "emissions": 2687.57
        },
        {
          "month": "Eylül",
          "emissions": 2681.29
        },
        {
          "month": "Ekim",
          "emissions": 2575.12
        },
        {
          "month": "Kasım",
          "emissions": 2687.31
        },
        {
          "month": "Aralık",
          "emissions": 3254.8
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 3083.93
        },
        {
          "month": "Şubat",
          "emissions": 3023.16
        },
        {
          "month": "Mart",
          "emissions": 2333.15
        },
        {
          "month": "Nisan",
          "emissions": 2092.54
        },
        {
          "month": "Mayıs",
          "emissions": 2087.33
        },
        {
          "month": "Haziran",
          "emissions": 2593.92
        },
        {
          "month": "Temmuz",
          "emissions": 2923.55
        },
        {
          "month": "Ağustos",
          "emissions": 2704.04
        },
        {
          "month": "Eylül",
          "emissions": 2558.97
        },
        {
          "month": "Ekim",
          "emissions": 2063.04
        },
        {
          "month": "Kasım",
          "emissions": 2398.17
        },
        {
          "month": "Aralık",
          "emissions": 2828.03
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 2660.76
        },
        {
          "month": "Şubat",
          "emissions": 2515.75
        },
        {
          "month": "Mart",
          "emissions": 2222.05
        },
        {
          "month": "Nisan",
          "emissions": 2000.59
        },
        {
          "month": "Mayıs",
          "emissions": 1813.48
        },
        {
          "month": "Haziran",
          "emissions": 2205.88
        },
        {
          "month": "Temmuz",
          "emissions": 2397.92
        },
        {
          "month": "Ağustos",
          "emissions": 2473.75
        },
        {
          "month": "Eylül",
          "emissions": 2275.13
        },
        {
          "month": "Ekim",
          "emissions": 1878.95
        },
        {
          "month": "Kasım",
          "emissions": 2315.18
        },
        {
          "month": "Aralık",
          "emissions": 2867.92
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 2523
        },
        {
          "month": "Şubat",
          "emissions": 2533.67
        },
        {
          "month": "Mart",
          "emissions": 1953.36
        },
        {
          "month": "Nisan",
          "emissions": 2047.84
        },
        {
          "month": "Mayıs",
          "emissions": 1759.77
        },
        {
          "month": "Haziran",
          "emissions": 1994.76
        },
        {
          "month": "Temmuz",
          "emissions": 2182.52
        },
        {
          "month": "Ağustos",
          "emissions": 2495.25
        },
        {
          "month": "Eylül",
          "emissions": 2206.66
        },
        {
          "month": "Ekim",
          "emissions": 1911.84
        },
        {
          "month": "Kasım",
          "emissions": 2114.05
        },
        {
          "month": "Aralık",
          "emissions": 2250.73
        }
      ]
    }
  },
  {
    "id": 11,
    "name": "Mersin Liman Lojistik Merkezi",
    "type": "Lojistik",
    "address": "Toroslar, Mersin",
    "latitude": 36.8121,
    "longitude": 34.6415,
    "area": 25000,
    "floors": 2,
    "year": 2014,
    "scores": {
      "ENV-E01": "C",
      "ENV-E02": "100-150",
      "ENV-E03": "150-250",
      "ENV-E04": "Doğalgaz",
      "ENV-E05": "Orta",
      "ENV-E06": "Split Klima",
      "ENV-E07": "Orta",
      "ENV-E08": "Kısmi",
      "ENV-E09": "0.5-0.8",
      "ENV-E10": "Kısmi",
      "ENV-E11": "Çift Cam",
      "ENV-E12": "1.4-2.5",
      "ENV-E13": "LED",
      "ENV-R01": "Planlama",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "<%1",
      "ENV-C01": "60-100",
      "ENV-C02": "Orta",
      "ENV-C03": "Orta",
      "ENV-C04": "2030-2040",
      "ENV-C05": "Kısmi",
      "ENV-W01": "1000-1500",
      "ENV-W02": "1.0-2.0 m³/m²",
      "ENV-W03": "Kısmi",
      "ENV-W04": "Temel",
      "ENV-W05": "Yok",
      "ENV-A01": "Temel",
      "ENV-A02": "%30-50",
      "ENV-A03": "Yok",
      "ENV-A04": "Büyük Ölçüde",
      "ENV-L01": "Güncel",
      "ENV-L02": "Güncel",
      "ENV-L03": "Orta-Düşük",
      "ENV-L04": "Orta-Düşük",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "%15-30",
      "ENV-L09": "Orta",
      "ENV-P01": "Orta-Düşük",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Düşük",
      "ENV-P04": "Orta-Düşük",
      "ENV-P05": "Orta-Düşük",
      "ENV-P08": "Orta-Düşük",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Düşük",
      "ENV-T02": "Kısmen Uyumlu",
      "ENV-T03": "Orta",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Süresi Dolmak Üzere",
      "ENV-M01": "%30-50",
      "ENV-M02": "Temel",
      "ENV-M03": "%10-30",
      "ENV-U01": "Orta",
      "ENV-U02": "Orta",
      "ENV-U03": "Temel",
      "ENV-U05": "Kısmi",
      "ENV-B01": "Standart",
      "ENV-B02": "Var",
      "ENV-B03": "Yok",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Güncel",
      "SOC-HS03": "Büyük Ölçüde",
      "SOC-HS04": "Temel",
      "SOC-HS05": "Temel",
      "SOC-HS06": "Var",
      "SOC-HS07": "800-1000 ppm",
      "SOC-HS08": "Güncel",
      "SOC-HS09": "Var",
      "SOC-AC01": "Kısmen",
      "SOC-AC02": "Var",
      "SOC-AC03": "Yok",
      "SOC-AC04": "Yok",
      "SOC-AC05": "Yok",
      "SOC-AC06": "Orta",
      "SOC-AC07": "Kısmen",
      "SOC-CF01": "<%30",
      "SOC-CF02": "Yetersiz",
      "SOC-CF03": "Merkezi",
      "SOC-CF04": "Yok",
      "SOC-CF05": "Zayıf",
      "SOC-CF06": "55-65 dB",
      "SOC-CF07": "6-8 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "Temel",
      "SOC-LB02": "Güncel",
      "SOC-LB03": "Orta",
      "SOC-LB04": "Temel",
      "SOC-LB05": "Temel",
      "SOC-LB06": "Uyumlu",
      "SOC-CM01": "Yok",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Yok",
      "SOC-CM05": "Kapalı",
      "SOC-CM06": "Düşük",
      "SOC-CM07": "<%30",
      "SOC-TN01": "%50-70",
      "SOC-TN02": "Yok",
      "SOC-TN03": "Tek Kanal",
      "SOC-TN04": "Temel",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Temel",
      "SOC-SC01": "İyi",
      "SOC-SC02": "İyi",
      "SOC-SC03": "7/24",
      "SOC-SC04": "Var",
      "SOC-SC05": "İyi",
      "SOC-SC06": "İyi",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "Yıllık",
      "SOC-EM03": "2+ Yıl",
      "SOC-EM04": "Var",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Yakın",
      "SOC-EM07": "Kısmi",
      "SOC-SI01": "Yok",
      "SOC-SI02": "Düşük",
      "SOC-SI03": "Orta",
      "SOC-SI04": "Orta",
      "SOC-SI05": "Uzak",
      "SOC-SI06": "Orta",
      "SOC-SI07": "Uzak",
      "SOC-AH01": "<%5",
      "SOC-AH02": "Düşük",
      "SOC-AH03": "Yok",
      "SOC-AH04": "Yok",
      "SOC-WB01": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "Fiber",
      "SOC-DG02": "Temel",
      "SOC-DG03": "Tam",
      "SOC-DG04": "Var",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Aktif",
      "GOV-OW04": "Güncel",
      "GOV-OW05": "Büyük Ölçüde",
      "GOV-OW06": "Güncel",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "Temiz",
      "GOV-CS01": "Büyük Ölçüde",
      "GOV-CS02": "Güncel",
      "GOV-CS03": "Güncel",
      "GOV-CS04": "Şirket İçi",
      "GOV-CS05": "Güncel",
      "GOV-CS06": "Süresi Dolmak Üzere",
      "GOV-CT01": "Karma",
      "GOV-CT02": "Var",
      "GOV-CT03": "3-5",
      "GOV-CT04": "Orta-Düşük",
      "GOV-CT05": "Orta",
      "GOV-CT06": "Sabit",
      "GOV-CT07": "Büyük Ölçüde",
      "GOV-CT08": "Güncel",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Güncel",
      "GOV-LC03": "Güncel",
      "GOV-LC04": "Güncel",
      "GOV-LC05": "Süresi Dolmak Üzere",
      "GOV-LC06": "Süresi Dolmak Üzere",
      "GOV-TR01": "İyi",
      "GOV-TR02": "Güncel",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Aylık",
      "GOV-TR05": "Temel",
      "GOV-RM01": "Temel",
      "GOV-RM02": "Güncel",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Kısmi",
      "GOV-RM05": "Güncel",
      "GOV-RM06": "Süresi Dolmak Üzere",
      "GOV-RM07": "Orta-Düşük",
      "GOV-ET01": "Temel",
      "GOV-ET02": "Temel",
      "GOV-ET03": "Var",
      "GOV-ET04": "Temel",
      "GOV-DP01": "Kısmen",
      "GOV-DP02": "Büyük Ölçüde",
      "GOV-DP03": "Temel",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Var",
      "GOV-DP06": "Güncel",
      "GOV-SP01": "Temel",
      "GOV-SP02": "Temel",
      "GOV-SP03": "Orta-Düşük",
      "GOV-SP04": "Yıllık",
      "GOV-SP05": "Temel",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Temel",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Temel",
      "GOV-PM02": "Karma",
      "GOV-PM03": "Aylık",
      "GOV-PM04": "%70-85",
      "GOV-PM05": "Orta",
      "GOV-PM06": "%60-70",
      "GOV-SG01": "%30 Azaltma",
      "GOV-SG02": "Üst Yönetim",
      "GOV-SG03": "Ölçülebilir",
      "GOV-SG04": "Yok",
      "GOV-SG05": "2040",
      "GOV-SG06": "Planlama",
      "ENV-W06": "Yok",
      "ENV-L07": "Var - Güncel",
      "ENV-P06": "Orta-Yüksek",
      "ENV-P07": "Orta",
      "ENV-T04": "Orta",
      "ENV-T05": "Orta",
      "ENV-T06": "Orta-Düşük",
      "ENV-S03": "Bronz",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "<%25",
      "ENV-M05": "Kısmi",
      "ENV-U04": "1-2",
      "ENV-U06": "Çok Yakın",
      "ENV-B04": "40-60",
      "ENV-B05": "%20-30",
      "SOC-HS10": "Var",
      "SOC-AC08": "1-2",
      "SOC-LB07": "%25-50",
      "SOC-LB08": "6-7",
      "SOC-TN07": "Temel",
      "SOC-AH05": "Orta-Düşük",
      "SOC-AH06": "Yok",
      "SOC-WB06": "Temel",
      "SOC-WB07": "6-7",
      "GOV-CS07": "Temel",
      "GOV-LC07": "Bilinmiyor",
      "GOV-LC08": "Kısmen",
      "GOV-LC09": "Orta-Düşük",
      "GOV-TR06": "Orta-Düşük",
      "GOV-TR07": "Büyük Ölçüde",
      "GOV-RM08": "2 Yılda 1",
      "GOV-ET05": "Orta-Düşük",
      "GOV-ET06": "Temel",
      "GOV-ET07": "Bazen",
      "GOV-SP06": "Temel",
      "GOV-PM07": "Güncel"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 5639153
        },
        {
          "month": "Şubat",
          "consumption": 6002294
        },
        {
          "month": "Mart",
          "consumption": 5818946
        },
        {
          "month": "Nisan",
          "consumption": 5478767
        },
        {
          "month": "Mayıs",
          "consumption": 5580217
        },
        {
          "month": "Haziran",
          "consumption": 5885206
        },
        {
          "month": "Temmuz",
          "consumption": 7098781
        },
        {
          "month": "Ağustos",
          "consumption": 7136290
        },
        {
          "month": "Eylül",
          "consumption": 5715752
        },
        {
          "month": "Ekim",
          "consumption": 5807661
        },
        {
          "month": "Kasım",
          "consumption": 5312899
        },
        {
          "month": "Aralık",
          "consumption": 5379395
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 6128387
        },
        {
          "month": "Şubat",
          "consumption": 5466041
        },
        {
          "month": "Mart",
          "consumption": 4772837
        },
        {
          "month": "Nisan",
          "consumption": 5352856
        },
        {
          "month": "Mayıs",
          "consumption": 5457033
        },
        {
          "month": "Haziran",
          "consumption": 5388624
        },
        {
          "month": "Temmuz",
          "consumption": 6578273
        },
        {
          "month": "Ağustos",
          "consumption": 6497476
        },
        {
          "month": "Eylül",
          "consumption": 6241570
        },
        {
          "month": "Ekim",
          "consumption": 5297691
        },
        {
          "month": "Kasım",
          "consumption": 5842767
        },
        {
          "month": "Aralık",
          "consumption": 6150961
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 5082637
        },
        {
          "month": "Şubat",
          "consumption": 5256397
        },
        {
          "month": "Mart",
          "consumption": 5348599
        },
        {
          "month": "Nisan",
          "consumption": 4532993
        },
        {
          "month": "Mayıs",
          "consumption": 4819145
        },
        {
          "month": "Haziran",
          "consumption": 5543120
        },
        {
          "month": "Temmuz",
          "consumption": 6083240
        },
        {
          "month": "Ağustos",
          "consumption": 5704746
        },
        {
          "month": "Eylül",
          "consumption": 5620510
        },
        {
          "month": "Ekim",
          "consumption": 4874347
        },
        {
          "month": "Kasım",
          "consumption": 4792268
        },
        {
          "month": "Aralık",
          "consumption": 5733398
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 5296301
        },
        {
          "month": "Şubat",
          "consumption": 5316062
        },
        {
          "month": "Mart",
          "consumption": 4938996
        },
        {
          "month": "Nisan",
          "consumption": 4148057
        },
        {
          "month": "Mayıs",
          "consumption": 5125171
        },
        {
          "month": "Haziran",
          "consumption": 5311092
        },
        {
          "month": "Temmuz",
          "consumption": 5917353
        },
        {
          "month": "Ağustos",
          "consumption": 5997488
        },
        {
          "month": "Eylül",
          "consumption": 5277840
        },
        {
          "month": "Ekim",
          "consumption": 4567572
        },
        {
          "month": "Kasım",
          "consumption": 5205532
        },
        {
          "month": "Aralık",
          "consumption": 5072532
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 4627937
        },
        {
          "month": "Şubat",
          "consumption": 4512351
        },
        {
          "month": "Mart",
          "consumption": 4611587
        },
        {
          "month": "Nisan",
          "consumption": 4143635
        },
        {
          "month": "Mayıs",
          "consumption": 4557412
        },
        {
          "month": "Haziran",
          "consumption": 4771112
        },
        {
          "month": "Temmuz",
          "consumption": 5199351
        },
        {
          "month": "Ağustos",
          "consumption": 5350564
        },
        {
          "month": "Eylül",
          "consumption": 4603231
        },
        {
          "month": "Ekim",
          "consumption": 4930386
        },
        {
          "month": "Kasım",
          "consumption": 5108111
        },
        {
          "month": "Aralık",
          "consumption": 5152318
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 1371378
        },
        {
          "month": "Şubat",
          "consumption": 1558062
        },
        {
          "month": "Mart",
          "consumption": 1503002
        },
        {
          "month": "Nisan",
          "consumption": 1637491
        },
        {
          "month": "Mayıs",
          "consumption": 1727421
        },
        {
          "month": "Haziran",
          "consumption": 1950489
        },
        {
          "month": "Temmuz",
          "consumption": 2277755
        },
        {
          "month": "Ağustos",
          "consumption": 2363538
        },
        {
          "month": "Eylül",
          "consumption": 1710831
        },
        {
          "month": "Ekim",
          "consumption": 1793859
        },
        {
          "month": "Kasım",
          "consumption": 1627815
        },
        {
          "month": "Aralık",
          "consumption": 1495746
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 1189839
        },
        {
          "month": "Şubat",
          "consumption": 1241800
        },
        {
          "month": "Mart",
          "consumption": 1266936
        },
        {
          "month": "Nisan",
          "consumption": 1414355
        },
        {
          "month": "Mayıs",
          "consumption": 1745529
        },
        {
          "month": "Haziran",
          "consumption": 2004033
        },
        {
          "month": "Temmuz",
          "consumption": 2035097
        },
        {
          "month": "Ağustos",
          "consumption": 2198298
        },
        {
          "month": "Eylül",
          "consumption": 1899209
        },
        {
          "month": "Ekim",
          "consumption": 1572915
        },
        {
          "month": "Kasım",
          "consumption": 1681804
        },
        {
          "month": "Aralık",
          "consumption": 1510607
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 1087983
        },
        {
          "month": "Şubat",
          "consumption": 1200168
        },
        {
          "month": "Mart",
          "consumption": 1352491
        },
        {
          "month": "Nisan",
          "consumption": 1612894
        },
        {
          "month": "Mayıs",
          "consumption": 1749984
        },
        {
          "month": "Haziran",
          "consumption": 1795017
        },
        {
          "month": "Temmuz",
          "consumption": 1980395
        },
        {
          "month": "Ağustos",
          "consumption": 2021872
        },
        {
          "month": "Eylül",
          "consumption": 1810645
        },
        {
          "month": "Ekim",
          "consumption": 1718526
        },
        {
          "month": "Kasım",
          "consumption": 1517703
        },
        {
          "month": "Aralık",
          "consumption": 1401830
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 1137200
        },
        {
          "month": "Şubat",
          "consumption": 1273050
        },
        {
          "month": "Mart",
          "consumption": 1397880
        },
        {
          "month": "Nisan",
          "consumption": 1622204
        },
        {
          "month": "Mayıs",
          "consumption": 1670586
        },
        {
          "month": "Haziran",
          "consumption": 1901127
        },
        {
          "month": "Temmuz",
          "consumption": 2050478
        },
        {
          "month": "Ağustos",
          "consumption": 1838295
        },
        {
          "month": "Eylül",
          "consumption": 1507120
        },
        {
          "month": "Ekim",
          "consumption": 1662059
        },
        {
          "month": "Kasım",
          "consumption": 1411885
        },
        {
          "month": "Aralık",
          "consumption": 1311962
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 1144442
        },
        {
          "month": "Şubat",
          "consumption": 1145183
        },
        {
          "month": "Mart",
          "consumption": 1126644
        },
        {
          "month": "Nisan",
          "consumption": 1487101
        },
        {
          "month": "Mayıs",
          "consumption": 1455473
        },
        {
          "month": "Haziran",
          "consumption": 1846441
        },
        {
          "month": "Temmuz",
          "consumption": 1891328
        },
        {
          "month": "Ağustos",
          "consumption": 1773044
        },
        {
          "month": "Eylül",
          "consumption": 1592925
        },
        {
          "month": "Ekim",
          "consumption": 1538729
        },
        {
          "month": "Kasım",
          "consumption": 1408254
        },
        {
          "month": "Aralık",
          "consumption": 959545
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 9520.4
        },
        {
          "month": "Şubat",
          "emissions": 8667.75
        },
        {
          "month": "Mart",
          "emissions": 7990.1
        },
        {
          "month": "Nisan",
          "emissions": 7215.4
        },
        {
          "month": "Mayıs",
          "emissions": 7608.6
        },
        {
          "month": "Haziran",
          "emissions": 7740.2
        },
        {
          "month": "Temmuz",
          "emissions": 9541.23
        },
        {
          "month": "Ağustos",
          "emissions": 9085.84
        },
        {
          "month": "Eylül",
          "emissions": 8257.03
        },
        {
          "month": "Ekim",
          "emissions": 7052.86
        },
        {
          "month": "Kasım",
          "emissions": 9382.9
        },
        {
          "month": "Aralık",
          "emissions": 9886.29
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 8971.81
        },
        {
          "month": "Şubat",
          "emissions": 9127.88
        },
        {
          "month": "Mart",
          "emissions": 8152.75
        },
        {
          "month": "Nisan",
          "emissions": 7351.36
        },
        {
          "month": "Mayıs",
          "emissions": 6361.69
        },
        {
          "month": "Haziran",
          "emissions": 7559.29
        },
        {
          "month": "Temmuz",
          "emissions": 8683.85
        },
        {
          "month": "Ağustos",
          "emissions": 8327.33
        },
        {
          "month": "Eylül",
          "emissions": 7920.34
        },
        {
          "month": "Ekim",
          "emissions": 7123.01
        },
        {
          "month": "Kasım",
          "emissions": 8949.91
        },
        {
          "month": "Aralık",
          "emissions": 8521.82
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 8796.45
        },
        {
          "month": "Şubat",
          "emissions": 8459.59
        },
        {
          "month": "Mart",
          "emissions": 6653.01
        },
        {
          "month": "Nisan",
          "emissions": 5901.47
        },
        {
          "month": "Mayıs",
          "emissions": 6064.32
        },
        {
          "month": "Haziran",
          "emissions": 7180.95
        },
        {
          "month": "Temmuz",
          "emissions": 8691.1
        },
        {
          "month": "Ağustos",
          "emissions": 7869.98
        },
        {
          "month": "Eylül",
          "emissions": 6906.67
        },
        {
          "month": "Ekim",
          "emissions": 6571.24
        },
        {
          "month": "Kasım",
          "emissions": 7899.91
        },
        {
          "month": "Aralık",
          "emissions": 7738.43
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 8370.88
        },
        {
          "month": "Şubat",
          "emissions": 8205.37
        },
        {
          "month": "Mart",
          "emissions": 7297.05
        },
        {
          "month": "Nisan",
          "emissions": 6477.31
        },
        {
          "month": "Mayıs",
          "emissions": 5190.53
        },
        {
          "month": "Haziran",
          "emissions": 6804.63
        },
        {
          "month": "Temmuz",
          "emissions": 7029.42
        },
        {
          "month": "Ağustos",
          "emissions": 7490.59
        },
        {
          "month": "Eylül",
          "emissions": 6271.4
        },
        {
          "month": "Ekim",
          "emissions": 5694.56
        },
        {
          "month": "Kasım",
          "emissions": 7784.72
        },
        {
          "month": "Aralık",
          "emissions": 7415.59
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 7634.58
        },
        {
          "month": "Şubat",
          "emissions": 6972.91
        },
        {
          "month": "Mart",
          "emissions": 6439.29
        },
        {
          "month": "Nisan",
          "emissions": 6047.67
        },
        {
          "month": "Mayıs",
          "emissions": 4906.06
        },
        {
          "month": "Haziran",
          "emissions": 6752.08
        },
        {
          "month": "Temmuz",
          "emissions": 7474.15
        },
        {
          "month": "Ağustos",
          "emissions": 6828.72
        },
        {
          "month": "Eylül",
          "emissions": 5702.79
        },
        {
          "month": "Ekim",
          "emissions": 5815.98
        },
        {
          "month": "Kasım",
          "emissions": 6768.72
        },
        {
          "month": "Aralık",
          "emissions": 7534.22
        }
      ]
    }
  },
  {
    "id": 12,
    "name": "Kayseri Organize Sanayi",
    "type": "Fabrika",
    "address": "Kocasinan, Kayseri",
    "latitude": 38.7205,
    "longitude": 35.4826,
    "area": 20000,
    "floors": 2,
    "year": 2007,
    "scores": {
      "ENV-E01": "D",
      "ENV-E02": "150-250",
      "ENV-E03": "250-400",
      "ENV-E04": "Doğalgaz",
      "ENV-E05": "Düşük",
      "ENV-E06": "Split Klima",
      "ENV-E07": "Düşük",
      "ENV-E08": "Kısmi",
      "ENV-E09": "0.8-1.2",
      "ENV-E10": "Yok",
      "ENV-E11": "Tek Cam",
      "ENV-E12": "2.5-4.0",
      "ENV-E13": "Standart",
      "ENV-R01": "Yok",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "<%1",
      "ENV-C01": "100-150",
      "ENV-C02": "Yüksek",
      "ENV-C03": "Yüksek",
      "ENV-C04": "Hedef Yok",
      "ENV-C05": "Yok",
      "ENV-W01": "1500-2500",
      "ENV-W02": "2.0-5.0 m³/m²",
      "ENV-W03": "Yok",
      "ENV-W04": "Yok",
      "ENV-W05": "Yok",
      "ENV-A01": "Yok",
      "ENV-A02": "<%30",
      "ENV-A03": "Yok",
      "ENV-A04": "Kısmen",
      "ENV-L01": "Süresi Dolmak Üzere",
      "ENV-L02": "Yok/Süresi Dolmuş",
      "ENV-L03": "Orta-Yüksek",
      "ENV-L04": "Yüksek",
      "ENV-L05": "Var",
      "ENV-L06": "Var",
      "ENV-L08": "<%15",
      "ENV-L09": "Düşük",
      "ENV-P01": "Orta-Yüksek",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Yüksek",
      "ENV-P04": "Yüksek",
      "ENV-P05": "Orta-Yüksek",
      "ENV-P08": "Orta-Yüksek",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Yüksek",
      "ENV-T02": "Uyumsuz",
      "ENV-T03": "Düşük",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Yok/Süresi Dolmuş",
      "ENV-M01": ">%50",
      "ENV-M02": "Yok",
      "ENV-M03": "<%10",
      "ENV-U01": "Orta",
      "ENV-U02": "Düşük",
      "ENV-U03": "Yok",
      "ENV-U05": "Yok",
      "ENV-B01": "Manuel",
      "ENV-B02": "Yok",
      "ENV-B03": "Yok",
      "SOC-HS01": "Süresi Dolmak Üzere",
      "SOC-HS02": "Süresi Dolmak Üzere",
      "SOC-HS03": "Kısmen",
      "SOC-HS04": "Temel",
      "SOC-HS05": "Temel",
      "SOC-HS06": "Var",
      "SOC-HS07": "1000-1200 ppm",
      "SOC-HS08": "Yok/Süresi Dolmuş",
      "SOC-HS09": "Yok",
      "SOC-AC01": "Kısmen",
      "SOC-AC02": "Var",
      "SOC-AC03": "Yok",
      "SOC-AC04": "Yok",
      "SOC-AC05": "Yok",
      "SOC-AC06": "Orta",
      "SOC-AC07": "Kısmen",
      "SOC-CF01": "<%30",
      "SOC-CF02": "Yetersiz",
      "SOC-CF03": "Yok",
      "SOC-CF04": "Yok",
      "SOC-CF05": "Zayıf",
      "SOC-CF06": ">65 dB",
      "SOC-CF07": "<6 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "Temel",
      "SOC-LB02": "Süresi Dolmak Üzere",
      "SOC-LB03": "Düşük",
      "SOC-LB04": "Temel",
      "SOC-LB05": "Yok",
      "SOC-LB06": "Kısmen Uyumlu",
      "SOC-CM01": "Yok",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Yok",
      "SOC-CM05": "Kapalı",
      "SOC-CM06": "Düşük",
      "SOC-CM07": "<%30",
      "SOC-TN01": "%50-70",
      "SOC-TN02": "Yok",
      "SOC-TN03": "Yok",
      "SOC-TN04": "Yok",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Yok",
      "SOC-SC01": "Temel",
      "SOC-SC02": "Temel",
      "SOC-SC03": "İş Saati",
      "SOC-SC04": "Yok",
      "SOC-SC05": "Temel",
      "SOC-SC06": "Temel",
      "SOC-EM01": "Süresi Dolmak Üzere",
      "SOC-EM02": "2+ Yıl",
      "SOC-EM03": "Hiç",
      "SOC-EM04": "Yok",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Uzak",
      "SOC-EM07": "Yok",
      "SOC-SI01": "Yok",
      "SOC-SI02": "Düşük",
      "SOC-SI03": "Orta",
      "SOC-SI04": "Orta",
      "SOC-SI05": "Uzak",
      "SOC-SI06": "Orta",
      "SOC-SI07": "Orta",
      "SOC-AH01": "<%5",
      "SOC-AH02": "Düşük",
      "SOC-AH03": "Yok",
      "SOC-AH04": "Yok",
      "SOC-WB01": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "ADSL",
      "SOC-DG02": "Temel",
      "SOC-DG03": "Kısmi",
      "SOC-DG04": "Yok",
      "GOV-OW01": "Süresi Dolmak Üzere",
      "GOV-OW02": "Kısmi",
      "GOV-OW03": "Pasif",
      "GOV-OW04": "Süresi Dolmak Üzere",
      "GOV-OW05": "Kısmen",
      "GOV-OW06": "Yok/Süresi Dolmuş",
      "GOV-OW07": "İhlal",
      "GOV-OW08": "İhlal",
      "GOV-CS01": "Kısmen",
      "GOV-CS02": "Süresi Dolmak Üzere",
      "GOV-CS03": "Yok/Süresi Dolmuş",
      "GOV-CS04": "Yok",
      "GOV-CS05": "Yok/Süresi Dolmuş",
      "GOV-CS06": "Yok/Süresi Dolmuş",
      "GOV-CT01": "Kağıt",
      "GOV-CT02": "Yok",
      "GOV-CT03": "10+",
      "GOV-CT04": "Orta-Yüksek",
      "GOV-CT05": "Düşük",
      "GOV-CT06": "Değişken",
      "GOV-CT07": "Kısmi",
      "GOV-CT08": "Yok/Süresi Dolmuş",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Süresi Dolmak Üzere",
      "GOV-LC03": "Süresi Dolmak Üzere",
      "GOV-LC04": "Yok/Süresi Dolmuş",
      "GOV-LC05": "Yok/Süresi Dolmuş",
      "GOV-LC06": "Yok/Süresi Dolmuş",
      "GOV-TR01": "Yok",
      "GOV-TR02": "Yok/Süresi Dolmuş",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Yıllık",
      "GOV-TR05": "Yok",
      "GOV-RM01": "Yok",
      "GOV-RM02": "Yok/Süresi Dolmuş",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Yetersiz",
      "GOV-RM05": "Yok/Süresi Dolmuş",
      "GOV-RM06": "Yok/Süresi Dolmuş",
      "GOV-RM07": "Orta-Yüksek",
      "GOV-ET01": "Yok",
      "GOV-ET02": "Yok",
      "GOV-ET03": "Yok",
      "GOV-ET04": "Yok",
      "GOV-DP01": "Uygun Değil",
      "GOV-DP02": "Yok",
      "GOV-DP03": "Yok",
      "GOV-DP04": "Var",
      "GOV-DP05": "Yok",
      "GOV-DP06": "Yok/Süresi Dolmuş",
      "GOV-SP01": "Yok",
      "GOV-SP02": "Yok",
      "GOV-SP03": "Orta-Yüksek",
      "GOV-SP04": "Hiç",
      "GOV-SP05": "Yok",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Yok",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Yok",
      "GOV-PM02": "Kağıt",
      "GOV-PM03": "Hiç",
      "GOV-PM04": "<%70",
      "GOV-PM05": "Düşük",
      "GOV-PM06": "<%60",
      "GOV-SG01": "Hedef Yok",
      "GOV-SG02": "Yok",
      "GOV-SG03": "Belirsiz",
      "GOV-SG04": "Yok",
      "GOV-SG05": "Yok",
      "GOV-SG06": "Yok",
      "ENV-W06": "Yok",
      "ENV-L07": "Var - Eski",
      "ENV-P06": "Orta-Düşük",
      "ENV-P07": "Orta",
      "ENV-T04": "Yüksek",
      "ENV-T05": "Orta-Yüksek",
      "ENV-T06": "Orta",
      "ENV-S03": "Yok",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "Yok",
      "ENV-M05": "Yok",
      "ENV-U04": "1-2",
      "ENV-U06": "Çok Yakın",
      "ENV-B04": "20-40",
      "ENV-B05": "<%20",
      "SOC-HS10": "Var",
      "SOC-AC08": "1-2",
      "SOC-LB07": "<%25",
      "SOC-LB08": "5-6",
      "SOC-TN07": "Temel",
      "SOC-AH05": "Orta",
      "SOC-AH06": "Yok",
      "SOC-WB06": "Temel",
      "SOC-WB07": "5-6",
      "GOV-CS07": "Yok",
      "GOV-LC07": "Bilinmiyor",
      "GOV-LC08": "Uygun Değil",
      "GOV-LC09": "Orta",
      "GOV-TR06": "Orta",
      "GOV-TR07": "Kısmen",
      "GOV-RM08": "Nadiren",
      "GOV-ET05": "Orta",
      "GOV-ET06": "Temel",
      "GOV-ET07": "Sık",
      "GOV-SP06": "Yok",
      "GOV-PM07": "Süresi Dolmak Üzere"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 4666065
        },
        {
          "month": "Şubat",
          "consumption": 4083275
        },
        {
          "month": "Mart",
          "consumption": 3958301
        },
        {
          "month": "Nisan",
          "consumption": 4016353
        },
        {
          "month": "Mayıs",
          "consumption": 4183742
        },
        {
          "month": "Haziran",
          "consumption": 5018383
        },
        {
          "month": "Temmuz",
          "consumption": 5035288
        },
        {
          "month": "Ağustos",
          "consumption": 5267540
        },
        {
          "month": "Eylül",
          "consumption": 4608966
        },
        {
          "month": "Ekim",
          "consumption": 3945988
        },
        {
          "month": "Kasım",
          "consumption": 4686676
        },
        {
          "month": "Aralık",
          "consumption": 4671047
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 4361618
        },
        {
          "month": "Şubat",
          "consumption": 4031521
        },
        {
          "month": "Mart",
          "consumption": 4087906
        },
        {
          "month": "Nisan",
          "consumption": 4090547
        },
        {
          "month": "Mayıs",
          "consumption": 4141867
        },
        {
          "month": "Haziran",
          "consumption": 4750305
        },
        {
          "month": "Temmuz",
          "consumption": 5337023
        },
        {
          "month": "Ağustos",
          "consumption": 5033683
        },
        {
          "month": "Eylül",
          "consumption": 4575366
        },
        {
          "month": "Ekim",
          "consumption": 4235514
        },
        {
          "month": "Kasım",
          "consumption": 4529765
        },
        {
          "month": "Aralık",
          "consumption": 4315520
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 4305574
        },
        {
          "month": "Şubat",
          "consumption": 4336400
        },
        {
          "month": "Mart",
          "consumption": 4034752
        },
        {
          "month": "Nisan",
          "consumption": 4034998
        },
        {
          "month": "Mayıs",
          "consumption": 3566770
        },
        {
          "month": "Haziran",
          "consumption": 4178646
        },
        {
          "month": "Temmuz",
          "consumption": 4835372
        },
        {
          "month": "Ağustos",
          "consumption": 4548867
        },
        {
          "month": "Eylül",
          "consumption": 4576409
        },
        {
          "month": "Ekim",
          "consumption": 3832022
        },
        {
          "month": "Kasım",
          "consumption": 4317618
        },
        {
          "month": "Aralık",
          "consumption": 4009094
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 4529747
        },
        {
          "month": "Şubat",
          "consumption": 3608722
        },
        {
          "month": "Mart",
          "consumption": 3718997
        },
        {
          "month": "Nisan",
          "consumption": 3279335
        },
        {
          "month": "Mayıs",
          "consumption": 3864833
        },
        {
          "month": "Haziran",
          "consumption": 3942711
        },
        {
          "month": "Temmuz",
          "consumption": 4754773
        },
        {
          "month": "Ağustos",
          "consumption": 5089131
        },
        {
          "month": "Eylül",
          "consumption": 3780546
        },
        {
          "month": "Ekim",
          "consumption": 3746286
        },
        {
          "month": "Kasım",
          "consumption": 4182352
        },
        {
          "month": "Aralık",
          "consumption": 4268216
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 4323543
        },
        {
          "month": "Şubat",
          "consumption": 3411794
        },
        {
          "month": "Mart",
          "consumption": 3490277
        },
        {
          "month": "Nisan",
          "consumption": 3292362
        },
        {
          "month": "Mayıs",
          "consumption": 3304615
        },
        {
          "month": "Haziran",
          "consumption": 4223151
        },
        {
          "month": "Temmuz",
          "consumption": 4296428
        },
        {
          "month": "Ağustos",
          "consumption": 4197933
        },
        {
          "month": "Eylül",
          "consumption": 3752535
        },
        {
          "month": "Ekim",
          "consumption": 3369499
        },
        {
          "month": "Kasım",
          "consumption": 3514294
        },
        {
          "month": "Aralık",
          "consumption": 4126793
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 1089168
        },
        {
          "month": "Şubat",
          "consumption": 1094106
        },
        {
          "month": "Mart",
          "consumption": 1311717
        },
        {
          "month": "Nisan",
          "consumption": 1257716
        },
        {
          "month": "Mayıs",
          "consumption": 1602644
        },
        {
          "month": "Haziran",
          "consumption": 1412032
        },
        {
          "month": "Temmuz",
          "consumption": 1872918
        },
        {
          "month": "Ağustos",
          "consumption": 1812605
        },
        {
          "month": "Eylül",
          "consumption": 1561433
        },
        {
          "month": "Ekim",
          "consumption": 1214247
        },
        {
          "month": "Kasım",
          "consumption": 1275010
        },
        {
          "month": "Aralık",
          "consumption": 953647
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 1171677
        },
        {
          "month": "Şubat",
          "consumption": 911584
        },
        {
          "month": "Mart",
          "consumption": 1223536
        },
        {
          "month": "Nisan",
          "consumption": 1292217
        },
        {
          "month": "Mayıs",
          "consumption": 1204114
        },
        {
          "month": "Haziran",
          "consumption": 1522304
        },
        {
          "month": "Temmuz",
          "consumption": 1838090
        },
        {
          "month": "Ağustos",
          "consumption": 1692328
        },
        {
          "month": "Eylül",
          "consumption": 1421590
        },
        {
          "month": "Ekim",
          "consumption": 1210556
        },
        {
          "month": "Kasım",
          "consumption": 1120564
        },
        {
          "month": "Aralık",
          "consumption": 1215028
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 1086764
        },
        {
          "month": "Şubat",
          "consumption": 1000167
        },
        {
          "month": "Mart",
          "consumption": 1184675
        },
        {
          "month": "Nisan",
          "consumption": 1147677
        },
        {
          "month": "Mayıs",
          "consumption": 1405824
        },
        {
          "month": "Haziran",
          "consumption": 1289277
        },
        {
          "month": "Temmuz",
          "consumption": 1625691
        },
        {
          "month": "Ağustos",
          "consumption": 1539842
        },
        {
          "month": "Eylül",
          "consumption": 1276034
        },
        {
          "month": "Ekim",
          "consumption": 1296370
        },
        {
          "month": "Kasım",
          "consumption": 1154205
        },
        {
          "month": "Aralık",
          "consumption": 1000475
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 1004786
        },
        {
          "month": "Şubat",
          "consumption": 1074508
        },
        {
          "month": "Mart",
          "consumption": 995239
        },
        {
          "month": "Nisan",
          "consumption": 1062547
        },
        {
          "month": "Mayıs",
          "consumption": 1352816
        },
        {
          "month": "Haziran",
          "consumption": 1477227
        },
        {
          "month": "Temmuz",
          "consumption": 1521969
        },
        {
          "month": "Ağustos",
          "consumption": 1511489
        },
        {
          "month": "Eylül",
          "consumption": 1388354
        },
        {
          "month": "Ekim",
          "consumption": 1266075
        },
        {
          "month": "Kasım",
          "consumption": 1204909
        },
        {
          "month": "Aralık",
          "consumption": 848176
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 848527
        },
        {
          "month": "Şubat",
          "consumption": 797396
        },
        {
          "month": "Mart",
          "consumption": 1100773
        },
        {
          "month": "Nisan",
          "consumption": 959817
        },
        {
          "month": "Mayıs",
          "consumption": 1030307
        },
        {
          "month": "Haziran",
          "consumption": 1226504
        },
        {
          "month": "Temmuz",
          "consumption": 1439098
        },
        {
          "month": "Ağustos",
          "consumption": 1439772
        },
        {
          "month": "Eylül",
          "consumption": 1250906
        },
        {
          "month": "Ekim",
          "consumption": 1010648
        },
        {
          "month": "Kasım",
          "consumption": 970994
        },
        {
          "month": "Aralık",
          "consumption": 782126
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 7882.9
        },
        {
          "month": "Şubat",
          "emissions": 8223.44
        },
        {
          "month": "Mart",
          "emissions": 6513.37
        },
        {
          "month": "Nisan",
          "emissions": 5410.11
        },
        {
          "month": "Mayıs",
          "emissions": 6122.48
        },
        {
          "month": "Haziran",
          "emissions": 6723.71
        },
        {
          "month": "Temmuz",
          "emissions": 7806.45
        },
        {
          "month": "Ağustos",
          "emissions": 6780.27
        },
        {
          "month": "Eylül",
          "emissions": 6755.05
        },
        {
          "month": "Ekim",
          "emissions": 5488.66
        },
        {
          "month": "Kasım",
          "emissions": 6674.06
        },
        {
          "month": "Aralık",
          "emissions": 7748.6
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 6813.31
        },
        {
          "month": "Şubat",
          "emissions": 7022.43
        },
        {
          "month": "Mart",
          "emissions": 5897.42
        },
        {
          "month": "Nisan",
          "emissions": 5520.79
        },
        {
          "month": "Mayıs",
          "emissions": 4837.7
        },
        {
          "month": "Haziran",
          "emissions": 6817.37
        },
        {
          "month": "Temmuz",
          "emissions": 6689.89
        },
        {
          "month": "Ağustos",
          "emissions": 7000.02
        },
        {
          "month": "Eylül",
          "emissions": 6363.63
        },
        {
          "month": "Ekim",
          "emissions": 5337.73
        },
        {
          "month": "Kasım",
          "emissions": 6694.77
        },
        {
          "month": "Aralık",
          "emissions": 7402.56
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 6818
        },
        {
          "month": "Şubat",
          "emissions": 6422.03
        },
        {
          "month": "Mart",
          "emissions": 6315.05
        },
        {
          "month": "Nisan",
          "emissions": 5562.73
        },
        {
          "month": "Mayıs",
          "emissions": 4791.54
        },
        {
          "month": "Haziran",
          "emissions": 5386.18
        },
        {
          "month": "Temmuz",
          "emissions": 5750.82
        },
        {
          "month": "Ağustos",
          "emissions": 6229.53
        },
        {
          "month": "Eylül",
          "emissions": 5029.56
        },
        {
          "month": "Ekim",
          "emissions": 5659.76
        },
        {
          "month": "Kasım",
          "emissions": 5779.12
        },
        {
          "month": "Aralık",
          "emissions": 7061.29
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 5836.8
        },
        {
          "month": "Şubat",
          "emissions": 5967.19
        },
        {
          "month": "Mart",
          "emissions": 5366.92
        },
        {
          "month": "Nisan",
          "emissions": 4684.43
        },
        {
          "month": "Mayıs",
          "emissions": 4955.83
        },
        {
          "month": "Haziran",
          "emissions": 5697.11
        },
        {
          "month": "Temmuz",
          "emissions": 5604.91
        },
        {
          "month": "Ağustos",
          "emissions": 6164.34
        },
        {
          "month": "Eylül",
          "emissions": 4681
        },
        {
          "month": "Ekim",
          "emissions": 4690.24
        },
        {
          "month": "Kasım",
          "emissions": 5874.07
        },
        {
          "month": "Aralık",
          "emissions": 6358.88
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 6278.86
        },
        {
          "month": "Şubat",
          "emissions": 5195.08
        },
        {
          "month": "Mart",
          "emissions": 4706.73
        },
        {
          "month": "Nisan",
          "emissions": 4857.84
        },
        {
          "month": "Mayıs",
          "emissions": 4559.06
        },
        {
          "month": "Haziran",
          "emissions": 5109.77
        },
        {
          "month": "Temmuz",
          "emissions": 5723.3
        },
        {
          "month": "Ağustos",
          "emissions": 5054.78
        },
        {
          "month": "Eylül",
          "emissions": 4882.32
        },
        {
          "month": "Ekim",
          "emissions": 4807.12
        },
        {
          "month": "Kasım",
          "emissions": 4805.71
        },
        {
          "month": "Aralık",
          "emissions": 5608.92
        }
      ]
    }
  },
  {
    "id": 13,
    "name": "Eskişehir Tech Plaza",
    "type": "Ofis",
    "address": "Tepebaşı, Eskişehir",
    "latitude": 39.7767,
    "longitude": 30.5206,
    "area": 16000,
    "floors": 12,
    "year": 2018,
    "scores": {
      "ENV-E01": "B",
      "ENV-E02": "50-100",
      "ENV-E03": "75-150",
      "ENV-E04": "VRF/VRV",
      "ENV-E05": "Yüksek",
      "ENV-E06": "VRF/VRV",
      "ENV-E07": "Yüksek",
      "ENV-E08": "Tam",
      "ENV-E09": "0.3-0.5",
      "ENV-E10": "Kısmi",
      "ENV-E11": "Çift Cam",
      "ENV-E12": "1.4-2.5",
      "ENV-E13": "LED",
      "ENV-R01": "Var - Aktif",
      "ENV-R02": "10-50 kWp",
      "ENV-R03": "Tüketimin %5-10",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "%10-30",
      "ENV-C01": "40-60",
      "ENV-C02": "Orta",
      "ENV-C03": "Orta",
      "ENV-C04": "2030-2040",
      "ENV-C05": "Kısmi",
      "ENV-W01": "600-1000",
      "ENV-W02": "1.0-2.0 m³/m²",
      "ENV-W03": "Kısmi",
      "ENV-W04": "Temel",
      "ENV-W05": "Planlama",
      "ENV-A01": "Temel",
      "ENV-A02": "%50-70",
      "ENV-A03": "Yok",
      "ENV-A04": "Büyük Ölçüde",
      "ENV-L01": "Güncel",
      "ENV-L02": "Güncel",
      "ENV-L03": "Orta-Düşük",
      "ENV-L04": "Orta-Düşük",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "%15-30",
      "ENV-L09": "Orta",
      "ENV-P01": "Orta-Düşük",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Düşük",
      "ENV-P04": "Orta-Düşük",
      "ENV-P05": "Orta-Düşük",
      "ENV-P08": "Orta-Düşük",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Düşük",
      "ENV-T02": "Kısmen Uyumlu",
      "ENV-T03": "Orta",
      "ENV-S01": "Certified",
      "ENV-S02": "Good",
      "ENV-S05": "Güncel",
      "ENV-M01": "%10-30",
      "ENV-M02": "Temel",
      "ENV-M03": "%30-50",
      "ENV-U01": "Yakın",
      "ENV-U02": "Orta",
      "ENV-U03": "Temel",
      "ENV-U05": "Kısmi",
      "ENV-B01": "Standart",
      "ENV-B02": "Var",
      "ENV-B03": "Var",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Güncel",
      "SOC-HS03": "Büyük Ölçüde",
      "SOC-HS04": "İyi",
      "SOC-HS05": "İyi",
      "SOC-HS06": "Var",
      "SOC-HS07": "800-1000 ppm",
      "SOC-HS08": "Güncel",
      "SOC-HS09": "Var",
      "SOC-AC01": "Büyük Ölçüde",
      "SOC-AC02": "Var",
      "SOC-AC03": "Var",
      "SOC-AC04": "Var",
      "SOC-AC05": "Var",
      "SOC-AC06": "Yakın",
      "SOC-AC07": "Büyük Ölçüde",
      "SOC-CF01": "%30-50",
      "SOC-CF02": "Yeterli",
      "SOC-CF03": "Bireysel",
      "SOC-CF04": "Var",
      "SOC-CF05": "İyi",
      "SOC-CF06": "45-55 dB",
      "SOC-CF07": "8-10 L/s/kişi",
      "SOC-CF08": "Var",
      "SOC-CF09": "Var",
      "SOC-CF10": "12-15 m²",
      "SOC-LB01": "İyi",
      "SOC-LB02": "Güncel",
      "SOC-LB03": "Orta",
      "SOC-LB04": "İyi",
      "SOC-LB05": "İyi",
      "SOC-LB06": "Uyumlu",
      "SOC-CM01": "Var",
      "SOC-CM02": "Var",
      "SOC-CM03": "Yok",
      "SOC-CM04": "İyi",
      "SOC-CM05": "Kısmi",
      "SOC-CM06": "Orta",
      "SOC-CM07": "%30-50",
      "SOC-TN01": "%70-85",
      "SOC-TN02": "Var",
      "SOC-TN03": "Çoklu Kanal",
      "SOC-TN04": "İyi",
      "SOC-TN05": "Var",
      "SOC-TN06": "İyi",
      "SOC-SC01": "İyi",
      "SOC-SC02": "İyi",
      "SOC-SC03": "İş Saati",
      "SOC-SC04": "Var",
      "SOC-SC05": "İyi",
      "SOC-SC06": "İyi",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "Yıllık",
      "SOC-EM03": "Yıllık",
      "SOC-EM04": "Var",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Yakın",
      "SOC-EM07": "Tam",
      "SOC-SI01": "Var",
      "SOC-SI02": "Orta",
      "SOC-SI03": "Yakın",
      "SOC-SI04": "Yakın",
      "SOC-SI05": "Yakın",
      "SOC-SI06": "Yakın",
      "SOC-SI07": "Yakın",
      "SOC-AH01": "%5-10",
      "SOC-AH02": "Orta",
      "SOC-AH03": "Var",
      "SOC-AH04": "İyi",
      "SOC-WB01": "Var",
      "SOC-WB02": "Var",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Var",
      "SOC-WB05": "Yok",
      "SOC-DG01": "Fiber",
      "SOC-DG02": "İyi",
      "SOC-DG03": "Tam",
      "SOC-DG04": "Var",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Aktif",
      "GOV-OW04": "Güncel",
      "GOV-OW05": "Büyük Ölçüde",
      "GOV-OW06": "Güncel",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "Temiz",
      "GOV-CS01": "Büyük Ölçüde",
      "GOV-CS02": "Güncel",
      "GOV-CS03": "Güncel",
      "GOV-CS04": "Profesyonel",
      "GOV-CS05": "Güncel",
      "GOV-CS06": "Güncel",
      "GOV-CT01": "Karma",
      "GOV-CT02": "Var",
      "GOV-CT03": "3-5",
      "GOV-CT04": "Orta-Düşük",
      "GOV-CT05": "Orta",
      "GOV-CT06": "Sabit",
      "GOV-CT07": "Büyük Ölçüde",
      "GOV-CT08": "Güncel",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Güncel",
      "GOV-LC03": "Güncel",
      "GOV-LC04": "Güncel",
      "GOV-LC05": "Güncel",
      "GOV-LC06": "Güncel",
      "GOV-TR01": "İyi",
      "GOV-TR02": "Güncel",
      "GOV-TR03": "Var",
      "GOV-TR04": "Günlük",
      "GOV-TR05": "İyi",
      "GOV-RM01": "İyi",
      "GOV-RM02": "Güncel",
      "GOV-RM03": "Kısmi",
      "GOV-RM04": "Yeterli",
      "GOV-RM05": "Güncel",
      "GOV-RM06": "Güncel",
      "GOV-RM07": "Orta-Düşük",
      "GOV-ET01": "İyi",
      "GOV-ET02": "İyi",
      "GOV-ET03": "Anonim",
      "GOV-ET04": "İyi",
      "GOV-DP01": "Büyük Ölçüde",
      "GOV-DP02": "Büyük Ölçüde",
      "GOV-DP03": "Standart",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Var",
      "GOV-DP06": "Güncel",
      "GOV-SP01": "İyi",
      "GOV-SP02": "İyi",
      "GOV-SP03": "Orta-Düşük",
      "GOV-SP04": "Yıllık",
      "GOV-SP05": "İyi",
      "GOV-IC01": "Bağımsız",
      "GOV-IC02": "İyi",
      "GOV-IC03": "Var",
      "GOV-IC04": "Var",
      "GOV-IC05": "Var",
      "GOV-IC06": "Yok",
      "GOV-PM01": "İyi",
      "GOV-PM02": "Dijital",
      "GOV-PM03": "Aylık",
      "GOV-PM04": "%85-95",
      "GOV-PM05": "Orta",
      "GOV-PM06": "%70-85",
      "GOV-SG01": "%50 Azaltma",
      "GOV-SG02": "Üst Yönetim",
      "GOV-SG03": "Ölçülebilir",
      "GOV-SG04": "Var",
      "GOV-SG05": "2040",
      "GOV-SG06": "Uygulama",
      "ENV-W06": "Yok",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Düşük",
      "ENV-P07": "Orta",
      "ENV-T04": "Düşük",
      "ENV-T05": "Orta-Düşük",
      "ENV-T06": "Düşük",
      "ENV-S03": "Gümüş",
      "ENV-S04": "Certified",
      "ENV-S06": "Silver",
      "ENV-M04": "%25-50",
      "ENV-M05": "Var",
      "ENV-U04": "5-10",
      "ENV-U06": "Orta",
      "ENV-B04": "60-80",
      "ENV-B05": "%30-50",
      "SOC-HS10": "Yok",
      "SOC-AC08": "2-3",
      "SOC-LB07": "%50-75",
      "SOC-LB08": "7-8",
      "SOC-TN07": "Kapsamlı",
      "SOC-AH05": "Düşük",
      "SOC-AH06": "Var",
      "SOC-WB06": "İyi",
      "SOC-WB07": "7-8",
      "GOV-CS07": "Manuel",
      "GOV-LC07": "Yok",
      "GOV-LC08": "Büyük Ölçüde",
      "GOV-LC09": "Düşük",
      "GOV-TR06": "Düşük",
      "GOV-TR07": "Tam Uygun",
      "GOV-RM08": "Yılda 1",
      "GOV-ET05": "Düşük",
      "GOV-ET06": "İyi",
      "GOV-ET07": "Nadiren",
      "GOV-SP06": "KVKK Uyumlu",
      "GOV-PM07": "Güncel"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 3856647
        },
        {
          "month": "Şubat",
          "consumption": 3417531
        },
        {
          "month": "Mart",
          "consumption": 3300357
        },
        {
          "month": "Nisan",
          "consumption": 3576394
        },
        {
          "month": "Mayıs",
          "consumption": 3122649
        },
        {
          "month": "Haziran",
          "consumption": 4262880
        },
        {
          "month": "Temmuz",
          "consumption": 4377241
        },
        {
          "month": "Ağustos",
          "consumption": 4724838
        },
        {
          "month": "Eylül",
          "consumption": 3716265
        },
        {
          "month": "Ekim",
          "consumption": 3287879
        },
        {
          "month": "Kasım",
          "consumption": 3372666
        },
        {
          "month": "Aralık",
          "consumption": 4030863
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 3785061
        },
        {
          "month": "Şubat",
          "consumption": 3647688
        },
        {
          "month": "Mart",
          "consumption": 3486034
        },
        {
          "month": "Nisan",
          "consumption": 3119047
        },
        {
          "month": "Mayıs",
          "consumption": 3134486
        },
        {
          "month": "Haziran",
          "consumption": 4151769
        },
        {
          "month": "Temmuz",
          "consumption": 4329143
        },
        {
          "month": "Ağustos",
          "consumption": 3895508
        },
        {
          "month": "Eylül",
          "consumption": 3325981
        },
        {
          "month": "Ekim",
          "consumption": 3386301
        },
        {
          "month": "Kasım",
          "consumption": 3508254
        },
        {
          "month": "Aralık",
          "consumption": 3696857
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 3636031
        },
        {
          "month": "Şubat",
          "consumption": 3574146
        },
        {
          "month": "Mart",
          "consumption": 3032500
        },
        {
          "month": "Nisan",
          "consumption": 2952961
        },
        {
          "month": "Mayıs",
          "consumption": 3256179
        },
        {
          "month": "Haziran",
          "consumption": 3866877
        },
        {
          "month": "Temmuz",
          "consumption": 3843323
        },
        {
          "month": "Ağustos",
          "consumption": 3627149
        },
        {
          "month": "Eylül",
          "consumption": 3725128
        },
        {
          "month": "Ekim",
          "consumption": 3011653
        },
        {
          "month": "Kasım",
          "consumption": 3175856
        },
        {
          "month": "Aralık",
          "consumption": 3442136
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 3192684
        },
        {
          "month": "Şubat",
          "consumption": 3006715
        },
        {
          "month": "Mart",
          "consumption": 2789438
        },
        {
          "month": "Nisan",
          "consumption": 2592179
        },
        {
          "month": "Mayıs",
          "consumption": 2903622
        },
        {
          "month": "Haziran",
          "consumption": 3604759
        },
        {
          "month": "Temmuz",
          "consumption": 3820531
        },
        {
          "month": "Ağustos",
          "consumption": 3548218
        },
        {
          "month": "Eylül",
          "consumption": 3336335
        },
        {
          "month": "Ekim",
          "consumption": 3070811
        },
        {
          "month": "Kasım",
          "consumption": 3360223
        },
        {
          "month": "Aralık",
          "consumption": 3582724
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 3322189
        },
        {
          "month": "Şubat",
          "consumption": 3175766
        },
        {
          "month": "Mart",
          "consumption": 2633028
        },
        {
          "month": "Nisan",
          "consumption": 2615852
        },
        {
          "month": "Mayıs",
          "consumption": 2946640
        },
        {
          "month": "Haziran",
          "consumption": 3041130
        },
        {
          "month": "Temmuz",
          "consumption": 3546700
        },
        {
          "month": "Ağustos",
          "consumption": 3292332
        },
        {
          "month": "Eylül",
          "consumption": 3057989
        },
        {
          "month": "Ekim",
          "consumption": 2811751
        },
        {
          "month": "Kasım",
          "consumption": 2958480
        },
        {
          "month": "Aralık",
          "consumption": 3305386
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 864987
        },
        {
          "month": "Şubat",
          "consumption": 1021251
        },
        {
          "month": "Mart",
          "consumption": 1136826
        },
        {
          "month": "Nisan",
          "consumption": 964352
        },
        {
          "month": "Mayıs",
          "consumption": 1101562
        },
        {
          "month": "Haziran",
          "consumption": 1397819
        },
        {
          "month": "Temmuz",
          "consumption": 1538905
        },
        {
          "month": "Ağustos",
          "consumption": 1387504
        },
        {
          "month": "Eylül",
          "consumption": 1046241
        },
        {
          "month": "Ekim",
          "consumption": 1122085
        },
        {
          "month": "Kasım",
          "consumption": 998214
        },
        {
          "month": "Aralık",
          "consumption": 836397
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 858306
        },
        {
          "month": "Şubat",
          "consumption": 918662
        },
        {
          "month": "Mart",
          "consumption": 863618
        },
        {
          "month": "Nisan",
          "consumption": 1162359
        },
        {
          "month": "Mayıs",
          "consumption": 1149284
        },
        {
          "month": "Haziran",
          "consumption": 1153105
        },
        {
          "month": "Temmuz",
          "consumption": 1242002
        },
        {
          "month": "Ağustos",
          "consumption": 1300814
        },
        {
          "month": "Eylül",
          "consumption": 1059050
        },
        {
          "month": "Ekim",
          "consumption": 930224
        },
        {
          "month": "Kasım",
          "consumption": 999747
        },
        {
          "month": "Aralık",
          "consumption": 722377
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 800594
        },
        {
          "month": "Şubat",
          "consumption": 832160
        },
        {
          "month": "Mart",
          "consumption": 1029885
        },
        {
          "month": "Nisan",
          "consumption": 1099711
        },
        {
          "month": "Mayıs",
          "consumption": 1129328
        },
        {
          "month": "Haziran",
          "consumption": 1263472
        },
        {
          "month": "Temmuz",
          "consumption": 1333653
        },
        {
          "month": "Ağustos",
          "consumption": 1169748
        },
        {
          "month": "Eylül",
          "consumption": 1205402
        },
        {
          "month": "Ekim",
          "consumption": 974335
        },
        {
          "month": "Kasım",
          "consumption": 875398
        },
        {
          "month": "Aralık",
          "consumption": 703590
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 650890
        },
        {
          "month": "Şubat",
          "consumption": 675501
        },
        {
          "month": "Mart",
          "consumption": 952140
        },
        {
          "month": "Nisan",
          "consumption": 941704
        },
        {
          "month": "Mayıs",
          "consumption": 1095331
        },
        {
          "month": "Haziran",
          "consumption": 1146842
        },
        {
          "month": "Temmuz",
          "consumption": 1122844
        },
        {
          "month": "Ağustos",
          "consumption": 1241873
        },
        {
          "month": "Eylül",
          "consumption": 951530
        },
        {
          "month": "Ekim",
          "consumption": 962002
        },
        {
          "month": "Kasım",
          "consumption": 769848
        },
        {
          "month": "Aralık",
          "consumption": 746386
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 625201
        },
        {
          "month": "Şubat",
          "consumption": 758916
        },
        {
          "month": "Mart",
          "consumption": 800185
        },
        {
          "month": "Nisan",
          "consumption": 847963
        },
        {
          "month": "Mayıs",
          "consumption": 1004989
        },
        {
          "month": "Haziran",
          "consumption": 1092684
        },
        {
          "month": "Temmuz",
          "consumption": 1092107
        },
        {
          "month": "Ağustos",
          "consumption": 1168887
        },
        {
          "month": "Eylül",
          "consumption": 981977
        },
        {
          "month": "Ekim",
          "consumption": 896251
        },
        {
          "month": "Kasım",
          "consumption": 892308
        },
        {
          "month": "Aralık",
          "consumption": 637293
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 6084.94
        },
        {
          "month": "Şubat",
          "emissions": 5969.36
        },
        {
          "month": "Mart",
          "emissions": 4953.88
        },
        {
          "month": "Nisan",
          "emissions": 4656.14
        },
        {
          "month": "Mayıs",
          "emissions": 4598.03
        },
        {
          "month": "Haziran",
          "emissions": 5417.26
        },
        {
          "month": "Temmuz",
          "emissions": 5958.34
        },
        {
          "month": "Ağustos",
          "emissions": 5782.09
        },
        {
          "month": "Eylül",
          "emissions": 4219.01
        },
        {
          "month": "Ekim",
          "emissions": 4870.53
        },
        {
          "month": "Kasım",
          "emissions": 5396.76
        },
        {
          "month": "Aralık",
          "emissions": 5665.84
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 5926.42
        },
        {
          "month": "Şubat",
          "emissions": 5034.44
        },
        {
          "month": "Mart",
          "emissions": 4862.77
        },
        {
          "month": "Nisan",
          "emissions": 3853.16
        },
        {
          "month": "Mayıs",
          "emissions": 4211.23
        },
        {
          "month": "Haziran",
          "emissions": 4739.33
        },
        {
          "month": "Temmuz",
          "emissions": 4803.09
        },
        {
          "month": "Ağustos",
          "emissions": 5479.18
        },
        {
          "month": "Eylül",
          "emissions": 4771.93
        },
        {
          "month": "Ekim",
          "emissions": 4549.47
        },
        {
          "month": "Kasım",
          "emissions": 4651.45
        },
        {
          "month": "Aralık",
          "emissions": 4899.37
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 4927.13
        },
        {
          "month": "Şubat",
          "emissions": 4537.04
        },
        {
          "month": "Mart",
          "emissions": 4590.27
        },
        {
          "month": "Nisan",
          "emissions": 4002.34
        },
        {
          "month": "Mayıs",
          "emissions": 3532.94
        },
        {
          "month": "Haziran",
          "emissions": 4620.08
        },
        {
          "month": "Temmuz",
          "emissions": 4349.15
        },
        {
          "month": "Ağustos",
          "emissions": 4601.76
        },
        {
          "month": "Eylül",
          "emissions": 4208.05
        },
        {
          "month": "Ekim",
          "emissions": 3747.17
        },
        {
          "month": "Kasım",
          "emissions": 4820.71
        },
        {
          "month": "Aralık",
          "emissions": 4926.39
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 4683.76
        },
        {
          "month": "Şubat",
          "emissions": 4937.02
        },
        {
          "month": "Mart",
          "emissions": 3655.83
        },
        {
          "month": "Nisan",
          "emissions": 3852.07
        },
        {
          "month": "Mayıs",
          "emissions": 3614.79
        },
        {
          "month": "Haziran",
          "emissions": 3636.65
        },
        {
          "month": "Temmuz",
          "emissions": 4171.09
        },
        {
          "month": "Ağustos",
          "emissions": 4731.04
        },
        {
          "month": "Eylül",
          "emissions": 4010.25
        },
        {
          "month": "Ekim",
          "emissions": 3602.54
        },
        {
          "month": "Kasım",
          "emissions": 4121.87
        },
        {
          "month": "Aralık",
          "emissions": 5066.36
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 4816.04
        },
        {
          "month": "Şubat",
          "emissions": 4451.51
        },
        {
          "month": "Mart",
          "emissions": 3928.98
        },
        {
          "month": "Nisan",
          "emissions": 3641.9
        },
        {
          "month": "Mayıs",
          "emissions": 3242.97
        },
        {
          "month": "Haziran",
          "emissions": 3597.35
        },
        {
          "month": "Temmuz",
          "emissions": 4082.24
        },
        {
          "month": "Ağustos",
          "emissions": 4290.78
        },
        {
          "month": "Eylül",
          "emissions": 3884.46
        },
        {
          "month": "Ekim",
          "emissions": 3032.55
        },
        {
          "month": "Kasım",
          "emissions": 3917.35
        },
        {
          "month": "Aralık",
          "emissions": 3875.55
        }
      ]
    }
  },
  {
    "id": 14,
    "name": "Trabzon Atapark AVM",
    "type": "AVM",
    "address": "Ortahisar, Trabzon",
    "latitude": 41.0015,
    "longitude": 39.7178,
    "area": 32000,
    "floors": 4,
    "year": 2013,
    "scores": {
      "ENV-E01": "C",
      "ENV-E02": "100-150",
      "ENV-E03": "150-250",
      "ENV-E04": "Doğalgaz",
      "ENV-E05": "Orta",
      "ENV-E06": "Split Klima",
      "ENV-E07": "Orta",
      "ENV-E08": "Kısmi",
      "ENV-E09": "0.5-0.8",
      "ENV-E10": "Kısmi",
      "ENV-E11": "Çift Cam",
      "ENV-E12": "1.4-2.5",
      "ENV-E13": "LED",
      "ENV-R01": "Yok",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "<%1",
      "ENV-C01": "60-100",
      "ENV-C02": "Orta",
      "ENV-C03": "Orta",
      "ENV-C04": "2040-2050",
      "ENV-C05": "Yok",
      "ENV-W01": "1000-1500",
      "ENV-W02": "1.0-2.0 m³/m²",
      "ENV-W03": "Kısmi",
      "ENV-W04": "Temel",
      "ENV-W05": "Yok",
      "ENV-A01": "Temel",
      "ENV-A02": "%30-50",
      "ENV-A03": "Yok",
      "ENV-A04": "Kısmen",
      "ENV-L01": "Güncel",
      "ENV-L02": "Süresi Dolmak Üzere",
      "ENV-L03": "Orta-Düşük",
      "ENV-L04": "Orta-Yüksek",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "%15-30",
      "ENV-L09": "Orta",
      "ENV-P01": "Orta-Düşük",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Düşük",
      "ENV-P04": "Orta-Düşük",
      "ENV-P05": "Orta-Düşük",
      "ENV-P08": "Orta-Düşük",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Düşük",
      "ENV-T02": "Kısmen Uyumlu",
      "ENV-T03": "Orta",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Süresi Dolmak Üzere",
      "ENV-M01": "%30-50",
      "ENV-M02": "Temel",
      "ENV-M03": "%10-30",
      "ENV-U01": "Yakın",
      "ENV-U02": "Orta",
      "ENV-U03": "Temel",
      "ENV-U05": "Kısmi",
      "ENV-B01": "Standart",
      "ENV-B02": "Yok",
      "ENV-B03": "Yok",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Süresi Dolmak Üzere",
      "SOC-HS03": "Büyük Ölçüde",
      "SOC-HS04": "Temel",
      "SOC-HS05": "Temel",
      "SOC-HS06": "Var",
      "SOC-HS07": "800-1000 ppm",
      "SOC-HS08": "Süresi Dolmak Üzere",
      "SOC-HS09": "Var",
      "SOC-AC01": "Büyük Ölçüde",
      "SOC-AC02": "Var",
      "SOC-AC03": "Var",
      "SOC-AC04": "Var",
      "SOC-AC05": "Var",
      "SOC-AC06": "Yakın",
      "SOC-AC07": "Tam Uygun",
      "SOC-CF01": "%30-50",
      "SOC-CF02": "Yeterli",
      "SOC-CF03": "Merkezi",
      "SOC-CF04": "Var",
      "SOC-CF05": "İyi",
      "SOC-CF06": "55-65 dB",
      "SOC-CF07": "6-8 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "Temel",
      "SOC-LB02": "Güncel",
      "SOC-LB03": "Orta",
      "SOC-LB04": "Temel",
      "SOC-LB05": "Temel",
      "SOC-LB06": "Uyumlu",
      "SOC-CM01": "Var",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Temel",
      "SOC-CM05": "Kısmi",
      "SOC-CM06": "Orta",
      "SOC-CM07": "%30-50",
      "SOC-TN01": "%70-85",
      "SOC-TN02": "Var",
      "SOC-TN03": "İki Kanal",
      "SOC-TN04": "Temel",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Temel",
      "SOC-SC01": "İyi",
      "SOC-SC02": "Kapsamlı",
      "SOC-SC03": "7/24",
      "SOC-SC04": "Var",
      "SOC-SC05": "İyi",
      "SOC-SC06": "İyi",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "Yıllık",
      "SOC-EM03": "2+ Yıl",
      "SOC-EM04": "Var",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Orta",
      "SOC-EM07": "Kısmi",
      "SOC-SI01": "Var",
      "SOC-SI02": "Yüksek",
      "SOC-SI03": "Çok Yakın",
      "SOC-SI04": "Yakın",
      "SOC-SI05": "Yakın",
      "SOC-SI06": "Çok Yakın",
      "SOC-SI07": "Yakın",
      "SOC-AH01": "<%5",
      "SOC-AH02": "Düşük",
      "SOC-AH03": "Yok",
      "SOC-AH04": "Temel",
      "SOC-WB01": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "Fiber",
      "SOC-DG02": "İyi",
      "SOC-DG03": "Tam",
      "SOC-DG04": "Var",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Aktif",
      "GOV-OW04": "Güncel",
      "GOV-OW05": "Büyük Ölçüde",
      "GOV-OW06": "Güncel",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "Temiz",
      "GOV-CS01": "Büyük Ölçüde",
      "GOV-CS02": "Güncel",
      "GOV-CS03": "Güncel",
      "GOV-CS04": "Şirket İçi",
      "GOV-CS05": "Güncel",
      "GOV-CS06": "Süresi Dolmak Üzere",
      "GOV-CT01": "Karma",
      "GOV-CT02": "Var",
      "GOV-CT03": "5-10",
      "GOV-CT04": "Orta-Düşük",
      "GOV-CT05": "Orta",
      "GOV-CT06": "Sabit",
      "GOV-CT07": "Büyük Ölçüde",
      "GOV-CT08": "Güncel",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Güncel",
      "GOV-LC03": "Güncel",
      "GOV-LC04": "Güncel",
      "GOV-LC05": "Süresi Dolmak Üzere",
      "GOV-LC06": "Süresi Dolmak Üzere",
      "GOV-TR01": "İyi",
      "GOV-TR02": "Güncel",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Aylık",
      "GOV-TR05": "Temel",
      "GOV-RM01": "Temel",
      "GOV-RM02": "Güncel",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Kısmi",
      "GOV-RM05": "Güncel",
      "GOV-RM06": "Süresi Dolmak Üzere",
      "GOV-RM07": "Orta-Düşük",
      "GOV-ET01": "Temel",
      "GOV-ET02": "Temel",
      "GOV-ET03": "Var",
      "GOV-ET04": "Temel",
      "GOV-DP01": "Kısmen",
      "GOV-DP02": "Büyük Ölçüde",
      "GOV-DP03": "Temel",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Var",
      "GOV-DP06": "Güncel",
      "GOV-SP01": "Temel",
      "GOV-SP02": "Temel",
      "GOV-SP03": "Orta-Düşük",
      "GOV-SP04": "2+ Yıl",
      "GOV-SP05": "Temel",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Temel",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Temel",
      "GOV-PM02": "Karma",
      "GOV-PM03": "Yıllık",
      "GOV-PM04": "%70-85",
      "GOV-PM05": "Orta",
      "GOV-PM06": "%60-70",
      "GOV-SG01": "Hedef Yok",
      "GOV-SG02": "Yok",
      "GOV-SG03": "Belirsiz",
      "GOV-SG04": "Yok",
      "GOV-SG05": "Yok",
      "GOV-SG06": "Yok",
      "ENV-W06": "Var",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Yüksek",
      "ENV-P07": "Orta",
      "ENV-T04": "Orta",
      "ENV-T05": "Orta",
      "ENV-T06": "Orta-Düşük",
      "ENV-S03": "Bronz",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "<%25",
      "ENV-M05": "Kısmi",
      "ENV-U04": "10+",
      "ENV-U06": "Çok Yakın",
      "ENV-B04": "40-60",
      "ENV-B05": "%20-30",
      "SOC-HS10": "Yok",
      "SOC-AC08": ">5",
      "SOC-LB07": "%25-50",
      "SOC-LB08": "6-7",
      "SOC-TN07": "Temel",
      "SOC-AH05": "Orta-Düşük",
      "SOC-AH06": "Kısmen",
      "SOC-WB06": "Temel",
      "SOC-WB07": "6-7",
      "GOV-CS07": "Temel",
      "GOV-LC07": "Bilinmiyor",
      "GOV-LC08": "Kısmen",
      "GOV-LC09": "Orta-Düşük",
      "GOV-TR06": "Orta-Düşük",
      "GOV-TR07": "Büyük Ölçüde",
      "GOV-RM08": "2 Yılda 1",
      "GOV-ET05": "Orta-Düşük",
      "GOV-ET06": "Temel",
      "GOV-ET07": "Bazen",
      "GOV-SP06": "Temel",
      "GOV-PM07": "Güncel"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 7960882
        },
        {
          "month": "Şubat",
          "consumption": 7136885
        },
        {
          "month": "Mart",
          "consumption": 6868145
        },
        {
          "month": "Nisan",
          "consumption": 6566130
        },
        {
          "month": "Mayıs",
          "consumption": 7179007
        },
        {
          "month": "Haziran",
          "consumption": 7432349
        },
        {
          "month": "Temmuz",
          "consumption": 9452503
        },
        {
          "month": "Ağustos",
          "consumption": 8743288
        },
        {
          "month": "Eylül",
          "consumption": 7490713
        },
        {
          "month": "Ekim",
          "consumption": 6837933
        },
        {
          "month": "Kasım",
          "consumption": 7443502
        },
        {
          "month": "Aralık",
          "consumption": 7129136
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 6704376
        },
        {
          "month": "Şubat",
          "consumption": 6749278
        },
        {
          "month": "Mart",
          "consumption": 6078685
        },
        {
          "month": "Nisan",
          "consumption": 5931313
        },
        {
          "month": "Mayıs",
          "consumption": 7235757
        },
        {
          "month": "Haziran",
          "consumption": 7483067
        },
        {
          "month": "Temmuz",
          "consumption": 8777333
        },
        {
          "month": "Ağustos",
          "consumption": 7528140
        },
        {
          "month": "Eylül",
          "consumption": 7440619
        },
        {
          "month": "Ekim",
          "consumption": 6768380
        },
        {
          "month": "Kasım",
          "consumption": 6785391
        },
        {
          "month": "Aralık",
          "consumption": 7882595
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 7655206
        },
        {
          "month": "Şubat",
          "consumption": 6027783
        },
        {
          "month": "Mart",
          "consumption": 6941596
        },
        {
          "month": "Nisan",
          "consumption": 6559686
        },
        {
          "month": "Mayıs",
          "consumption": 6050684
        },
        {
          "month": "Haziran",
          "consumption": 7324395
        },
        {
          "month": "Temmuz",
          "consumption": 7636695
        },
        {
          "month": "Ağustos",
          "consumption": 7230410
        },
        {
          "month": "Eylül",
          "consumption": 7578258
        },
        {
          "month": "Ekim",
          "consumption": 5915377
        },
        {
          "month": "Kasım",
          "consumption": 7125797
        },
        {
          "month": "Aralık",
          "consumption": 7353993
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 6853698
        },
        {
          "month": "Şubat",
          "consumption": 6252906
        },
        {
          "month": "Mart",
          "consumption": 6416957
        },
        {
          "month": "Nisan",
          "consumption": 6270901
        },
        {
          "month": "Mayıs",
          "consumption": 6640358
        },
        {
          "month": "Haziran",
          "consumption": 6719658
        },
        {
          "month": "Temmuz",
          "consumption": 7674488
        },
        {
          "month": "Ağustos",
          "consumption": 7562261
        },
        {
          "month": "Eylül",
          "consumption": 7296468
        },
        {
          "month": "Ekim",
          "consumption": 6289188
        },
        {
          "month": "Kasım",
          "consumption": 6749128
        },
        {
          "month": "Aralık",
          "consumption": 6171192
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 6371087
        },
        {
          "month": "Şubat",
          "consumption": 6034594
        },
        {
          "month": "Mart",
          "consumption": 6099669
        },
        {
          "month": "Nisan",
          "consumption": 5195630
        },
        {
          "month": "Mayıs",
          "consumption": 5347178
        },
        {
          "month": "Haziran",
          "consumption": 6732279
        },
        {
          "month": "Temmuz",
          "consumption": 7312516
        },
        {
          "month": "Ağustos",
          "consumption": 7892635
        },
        {
          "month": "Eylül",
          "consumption": 6227900
        },
        {
          "month": "Ekim",
          "consumption": 5855806
        },
        {
          "month": "Kasım",
          "consumption": 6211048
        },
        {
          "month": "Aralık",
          "consumption": 6618673
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 1717278
        },
        {
          "month": "Şubat",
          "consumption": 1798753
        },
        {
          "month": "Mart",
          "consumption": 1853357
        },
        {
          "month": "Nisan",
          "consumption": 2499780
        },
        {
          "month": "Mayıs",
          "consumption": 2556255
        },
        {
          "month": "Haziran",
          "consumption": 2558263
        },
        {
          "month": "Temmuz",
          "consumption": 3158951
        },
        {
          "month": "Ağustos",
          "consumption": 2649846
        },
        {
          "month": "Eylül",
          "consumption": 2400911
        },
        {
          "month": "Ekim",
          "consumption": 1890826
        },
        {
          "month": "Kasım",
          "consumption": 1952839
        },
        {
          "month": "Aralık",
          "consumption": 1819753
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 1558542
        },
        {
          "month": "Şubat",
          "consumption": 1706354
        },
        {
          "month": "Mart",
          "consumption": 2063215
        },
        {
          "month": "Nisan",
          "consumption": 1958850
        },
        {
          "month": "Mayıs",
          "consumption": 1990874
        },
        {
          "month": "Haziran",
          "consumption": 2176734
        },
        {
          "month": "Temmuz",
          "consumption": 2820024
        },
        {
          "month": "Ağustos",
          "consumption": 2495532
        },
        {
          "month": "Eylül",
          "consumption": 1961655
        },
        {
          "month": "Ekim",
          "consumption": 1784006
        },
        {
          "month": "Kasım",
          "consumption": 1639688
        },
        {
          "month": "Aralık",
          "consumption": 1455222
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 1463553
        },
        {
          "month": "Şubat",
          "consumption": 1728373
        },
        {
          "month": "Mart",
          "consumption": 1686461
        },
        {
          "month": "Nisan",
          "consumption": 1971202
        },
        {
          "month": "Mayıs",
          "consumption": 2267996
        },
        {
          "month": "Haziran",
          "consumption": 2292165
        },
        {
          "month": "Temmuz",
          "consumption": 2733505
        },
        {
          "month": "Ağustos",
          "consumption": 2215247
        },
        {
          "month": "Eylül",
          "consumption": 2134833
        },
        {
          "month": "Ekim",
          "consumption": 1823148
        },
        {
          "month": "Kasım",
          "consumption": 1654865
        },
        {
          "month": "Aralık",
          "consumption": 1697437
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 1453822
        },
        {
          "month": "Şubat",
          "consumption": 1440711
        },
        {
          "month": "Mart",
          "consumption": 1707376
        },
        {
          "month": "Nisan",
          "consumption": 2066742
        },
        {
          "month": "Mayıs",
          "consumption": 2216819
        },
        {
          "month": "Haziran",
          "consumption": 2223804
        },
        {
          "month": "Temmuz",
          "consumption": 2056224
        },
        {
          "month": "Ağustos",
          "consumption": 2549110
        },
        {
          "month": "Eylül",
          "consumption": 2195313
        },
        {
          "month": "Ekim",
          "consumption": 1822287
        },
        {
          "month": "Kasım",
          "consumption": 1660336
        },
        {
          "month": "Aralık",
          "consumption": 1628463
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 1575160
        },
        {
          "month": "Şubat",
          "consumption": 1327831
        },
        {
          "month": "Mart",
          "consumption": 1439502
        },
        {
          "month": "Nisan",
          "consumption": 1856144
        },
        {
          "month": "Mayıs",
          "consumption": 1795464
        },
        {
          "month": "Haziran",
          "consumption": 1784330
        },
        {
          "month": "Temmuz",
          "consumption": 2065871
        },
        {
          "month": "Ağustos",
          "consumption": 2371913
        },
        {
          "month": "Eylül",
          "consumption": 1926460
        },
        {
          "month": "Ekim",
          "consumption": 1967966
        },
        {
          "month": "Kasım",
          "consumption": 1535642
        },
        {
          "month": "Aralık",
          "consumption": 1297769
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 13465.67
        },
        {
          "month": "Şubat",
          "emissions": 12425.47
        },
        {
          "month": "Mart",
          "emissions": 10809.5
        },
        {
          "month": "Nisan",
          "emissions": 9397.9
        },
        {
          "month": "Mayıs",
          "emissions": 8114.67
        },
        {
          "month": "Haziran",
          "emissions": 10346.91
        },
        {
          "month": "Temmuz",
          "emissions": 10722.21
        },
        {
          "month": "Ağustos",
          "emissions": 11608.76
        },
        {
          "month": "Eylül",
          "emissions": 9279.82
        },
        {
          "month": "Ekim",
          "emissions": 10191.06
        },
        {
          "month": "Kasım",
          "emissions": 10232.89
        },
        {
          "month": "Aralık",
          "emissions": 11884.39
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 12116.84
        },
        {
          "month": "Şubat",
          "emissions": 10340.29
        },
        {
          "month": "Mart",
          "emissions": 9420.57
        },
        {
          "month": "Nisan",
          "emissions": 9465.9
        },
        {
          "month": "Mayıs",
          "emissions": 8621.42
        },
        {
          "month": "Haziran",
          "emissions": 9403.61
        },
        {
          "month": "Temmuz",
          "emissions": 9880.83
        },
        {
          "month": "Ağustos",
          "emissions": 10099.75
        },
        {
          "month": "Eylül",
          "emissions": 10269.33
        },
        {
          "month": "Ekim",
          "emissions": 9171.77
        },
        {
          "month": "Kasım",
          "emissions": 11306.33
        },
        {
          "month": "Aralık",
          "emissions": 11434.82
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 10207.49
        },
        {
          "month": "Şubat",
          "emissions": 11303.62
        },
        {
          "month": "Mart",
          "emissions": 9568.52
        },
        {
          "month": "Nisan",
          "emissions": 8252.52
        },
        {
          "month": "Mayıs",
          "emissions": 7474.73
        },
        {
          "month": "Haziran",
          "emissions": 9326.44
        },
        {
          "month": "Temmuz",
          "emissions": 9437.91
        },
        {
          "month": "Ağustos",
          "emissions": 9754.58
        },
        {
          "month": "Eylül",
          "emissions": 8224.01
        },
        {
          "month": "Ekim",
          "emissions": 8674.08
        },
        {
          "month": "Kasım",
          "emissions": 9464.78
        },
        {
          "month": "Aralık",
          "emissions": 9815.03
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 10734.37
        },
        {
          "month": "Şubat",
          "emissions": 9623.96
        },
        {
          "month": "Mart",
          "emissions": 8808.76
        },
        {
          "month": "Nisan",
          "emissions": 7458.57
        },
        {
          "month": "Mayıs",
          "emissions": 7562.62
        },
        {
          "month": "Haziran",
          "emissions": 8198.26
        },
        {
          "month": "Temmuz",
          "emissions": 8908.23
        },
        {
          "month": "Ağustos",
          "emissions": 10412.93
        },
        {
          "month": "Eylül",
          "emissions": 8055.59
        },
        {
          "month": "Ekim",
          "emissions": 7935.08
        },
        {
          "month": "Kasım",
          "emissions": 8266.65
        },
        {
          "month": "Aralık",
          "emissions": 9551.54
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 8674.01
        },
        {
          "month": "Şubat",
          "emissions": 8925.75
        },
        {
          "month": "Mart",
          "emissions": 7707.72
        },
        {
          "month": "Nisan",
          "emissions": 7835.59
        },
        {
          "month": "Mayıs",
          "emissions": 6603.96
        },
        {
          "month": "Haziran",
          "emissions": 7241.59
        },
        {
          "month": "Temmuz",
          "emissions": 8338.04
        },
        {
          "month": "Ağustos",
          "emissions": 8541.41
        },
        {
          "month": "Eylül",
          "emissions": 7315.98
        },
        {
          "month": "Ekim",
          "emissions": 6745.26
        },
        {
          "month": "Kasım",
          "emissions": 9099.51
        },
        {
          "month": "Aralık",
          "emissions": 9475.23
        }
      ]
    }
  },
  {
    "id": 15,
    "name": "Diyarbakır Kayapınar Belediyesi",
    "type": "Kamu",
    "address": "Kayapınar, Diyarbakır",
    "latitude": 37.9441,
    "longitude": 40.1919,
    "area": 6500,
    "floors": 4,
    "year": 2002,
    "scores": {
      "ENV-E01": "E",
      "ENV-E02": "250-400",
      "ENV-E03": "400+",
      "ENV-E04": "Kömür/Fuel-oil",
      "ENV-E05": "Düşük",
      "ENV-E06": "Pencere Tipi",
      "ENV-E07": "Düşük",
      "ENV-E08": "Yok",
      "ENV-E09": "1.2+",
      "ENV-E10": "Yok",
      "ENV-E11": "Tek Cam",
      "ENV-E12": "4.0+",
      "ENV-E13": "Standart",
      "ENV-R01": "Yok",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "<%1",
      "ENV-C01": "150+",
      "ENV-C02": "Yüksek",
      "ENV-C03": "Yüksek",
      "ENV-C04": "Hedef Yok",
      "ENV-C05": "Yok",
      "ENV-W01": "2500+",
      "ENV-W02": ">5.0 m³/m²",
      "ENV-W03": "Yok",
      "ENV-W04": "Yok",
      "ENV-W05": "Yok",
      "ENV-A01": "Yok",
      "ENV-A02": "<%30",
      "ENV-A03": "Yok",
      "ENV-A04": "Uygun Değil",
      "ENV-L01": "Yok/Süresi Dolmuş",
      "ENV-L02": "Yok/Süresi Dolmuş",
      "ENV-L03": "Yüksek",
      "ENV-L04": "Yüksek",
      "ENV-L05": "Var",
      "ENV-L06": "Var",
      "ENV-L08": "<%15",
      "ENV-L09": "Düşük",
      "ENV-P01": "Yüksek",
      "ENV-P02": "Yok",
      "ENV-P03": "Yüksek",
      "ENV-P04": "Yüksek",
      "ENV-P05": "Yüksek",
      "ENV-P08": "Yüksek",
      "ENV-P09": "Yüksek Riskli Bölge",
      "ENV-T01": "Yüksek",
      "ENV-T02": "Uyumsuz",
      "ENV-T03": "Düşük",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Yok/Süresi Dolmuş",
      "ENV-M01": ">%50",
      "ENV-M02": "Yok",
      "ENV-M03": "<%10",
      "ENV-U01": "Uzak",
      "ENV-U02": "Düşük",
      "ENV-U03": "Yok",
      "ENV-U05": "Yok",
      "ENV-B01": "Manuel",
      "ENV-B02": "Yok",
      "ENV-B03": "Yok",
      "SOC-HS01": "Yok/Süresi Dolmuş",
      "SOC-HS02": "Yok/Süresi Dolmuş",
      "SOC-HS03": "Uygun Değil",
      "SOC-HS04": "Yok",
      "SOC-HS05": "Yok",
      "SOC-HS06": "Yok",
      "SOC-HS07": ">1200 ppm",
      "SOC-HS08": "Yok/Süresi Dolmuş",
      "SOC-HS09": "Yok",
      "SOC-AC01": "Uygun Değil",
      "SOC-AC02": "Yok",
      "SOC-AC03": "Yok",
      "SOC-AC04": "Yok",
      "SOC-AC05": "Yok",
      "SOC-AC06": "Orta",
      "SOC-AC07": "Uygun Değil",
      "SOC-CF01": "<%30",
      "SOC-CF02": "Yetersiz",
      "SOC-CF03": "Yok",
      "SOC-CF04": "Yok",
      "SOC-CF05": "Zayıf",
      "SOC-CF06": ">65 dB",
      "SOC-CF07": "<6 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "Yok",
      "SOC-LB02": "Yok/Süresi Dolmuş",
      "SOC-LB03": "Düşük",
      "SOC-LB04": "Yok",
      "SOC-LB05": "Yok",
      "SOC-LB06": "Uyumsuz",
      "SOC-CM01": "Var",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Yok",
      "SOC-CM05": "Açık",
      "SOC-CM06": "Düşük",
      "SOC-CM07": "<%30",
      "SOC-TN01": "<%50",
      "SOC-TN02": "Yok",
      "SOC-TN03": "Yok",
      "SOC-TN04": "Yok",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Yok",
      "SOC-SC01": "Temel",
      "SOC-SC02": "Temel",
      "SOC-SC03": "İş Saati",
      "SOC-SC04": "Var",
      "SOC-SC05": "Temel",
      "SOC-SC06": "Yok",
      "SOC-EM01": "Yok/Süresi Dolmuş",
      "SOC-EM02": "Hiç",
      "SOC-EM03": "Hiç",
      "SOC-EM04": "Yok",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Orta",
      "SOC-EM07": "Yok",
      "SOC-SI01": "Var",
      "SOC-SI02": "Düşük",
      "SOC-SI03": "Orta",
      "SOC-SI04": "Orta",
      "SOC-SI05": "Orta",
      "SOC-SI06": "Orta",
      "SOC-SI07": "Orta",
      "SOC-AH01": "<%5",
      "SOC-AH02": "Düşük",
      "SOC-AH03": "Yok",
      "SOC-AH04": "Yok",
      "SOC-WB01": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "ADSL",
      "SOC-DG02": "Yok",
      "SOC-DG03": "Kısmi",
      "SOC-DG04": "Yok",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Pasif",
      "GOV-OW04": "Yok/Süresi Dolmuş",
      "GOV-OW05": "Kısmen",
      "GOV-OW06": "Yok/Süresi Dolmuş",
      "GOV-OW07": "İhlal",
      "GOV-OW08": "İhlal",
      "GOV-CS01": "Uygun Değil",
      "GOV-CS02": "Yok/Süresi Dolmuş",
      "GOV-CS03": "Yok/Süresi Dolmuş",
      "GOV-CS04": "Yok",
      "GOV-CS05": "Yok/Süresi Dolmuş",
      "GOV-CS06": "Yok/Süresi Dolmuş",
      "GOV-CT01": "Kağıt",
      "GOV-CT02": "Yok",
      "GOV-CT03": "10+",
      "GOV-CT04": "Yüksek",
      "GOV-CT05": "Düşük",
      "GOV-CT06": "Değişken",
      "GOV-CT07": "Yok",
      "GOV-CT08": "Yok/Süresi Dolmuş",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Yok/Süresi Dolmuş",
      "GOV-LC03": "Yok/Süresi Dolmuş",
      "GOV-LC04": "Yok/Süresi Dolmuş",
      "GOV-LC05": "Yok/Süresi Dolmuş",
      "GOV-LC06": "Yok/Süresi Dolmuş",
      "GOV-TR01": "Temel",
      "GOV-TR02": "Yok/Süresi Dolmuş",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Yıllık",
      "GOV-TR05": "Yok",
      "GOV-RM01": "Yok",
      "GOV-RM02": "Yok/Süresi Dolmuş",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Yetersiz",
      "GOV-RM05": "Yok/Süresi Dolmuş",
      "GOV-RM06": "Yok/Süresi Dolmuş",
      "GOV-RM07": "Yüksek",
      "GOV-ET01": "Yok",
      "GOV-ET02": "Yok",
      "GOV-ET03": "Yok",
      "GOV-ET04": "Yok",
      "GOV-DP01": "Uygun Değil",
      "GOV-DP02": "Yok",
      "GOV-DP03": "Yok",
      "GOV-DP04": "Var",
      "GOV-DP05": "Yok",
      "GOV-DP06": "Yok/Süresi Dolmuş",
      "GOV-SP01": "Yok",
      "GOV-SP02": "Yok",
      "GOV-SP03": "Yüksek",
      "GOV-SP04": "Hiç",
      "GOV-SP05": "Yok",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Yok",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Yok",
      "GOV-PM02": "Kağıt",
      "GOV-PM03": "Hiç",
      "GOV-PM04": "<%70",
      "GOV-PM05": "Düşük",
      "GOV-PM06": "<%60",
      "GOV-SG01": "Hedef Yok",
      "GOV-SG02": "Yok",
      "GOV-SG03": "Belirsiz",
      "GOV-SG04": "Yok",
      "GOV-SG05": "Yok",
      "GOV-SG06": "Yok",
      "ENV-W06": "Kısmen",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Düşük",
      "ENV-P07": "Orta-Yüksek",
      "ENV-T04": "Yüksek",
      "ENV-T05": "Yüksek",
      "ENV-T06": "Orta-Yüksek",
      "ENV-S03": "Yok",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "Yok",
      "ENV-M05": "Yok",
      "ENV-U04": "2-5",
      "ENV-U06": "Yakın",
      "ENV-B04": "0-20",
      "ENV-B05": "Yok",
      "SOC-HS10": "Kısmen",
      "SOC-AC08": "3-5",
      "SOC-LB07": "Yok",
      "SOC-LB08": "3-5",
      "SOC-TN07": "Yok",
      "SOC-AH05": "Orta-Yüksek",
      "SOC-AH06": "Var",
      "SOC-WB06": "Yok",
      "SOC-WB07": "3-5",
      "GOV-CS07": "Yok",
      "GOV-LC07": "Var",
      "GOV-LC08": "Uygun Değil",
      "GOV-LC09": "Orta-Yüksek",
      "GOV-TR06": "Orta-Yüksek",
      "GOV-TR07": "Uygun Değil",
      "GOV-RM08": "Yok",
      "GOV-ET05": "Orta-Yüksek",
      "GOV-ET06": "Yok",
      "GOV-ET07": "Çok Sık",
      "GOV-SP06": "Yok",
      "GOV-PM07": "Yok/Süresi Dolmuş"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 1667346
        },
        {
          "month": "Şubat",
          "consumption": 1510988
        },
        {
          "month": "Mart",
          "consumption": 1449414
        },
        {
          "month": "Nisan",
          "consumption": 1214580
        },
        {
          "month": "Mayıs",
          "consumption": 1367096
        },
        {
          "month": "Haziran",
          "consumption": 1610517
        },
        {
          "month": "Temmuz",
          "consumption": 1710825
        },
        {
          "month": "Ağustos",
          "consumption": 1632495
        },
        {
          "month": "Eylül",
          "consumption": 1533370
        },
        {
          "month": "Ekim",
          "consumption": 1442210
        },
        {
          "month": "Kasım",
          "consumption": 1358937
        },
        {
          "month": "Aralık",
          "consumption": 1567553
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 1481982
        },
        {
          "month": "Şubat",
          "consumption": 1542576
        },
        {
          "month": "Mart",
          "consumption": 1322365
        },
        {
          "month": "Nisan",
          "consumption": 1398128
        },
        {
          "month": "Mayıs",
          "consumption": 1397041
        },
        {
          "month": "Haziran",
          "consumption": 1662805
        },
        {
          "month": "Temmuz",
          "consumption": 1807077
        },
        {
          "month": "Ağustos",
          "consumption": 1812132
        },
        {
          "month": "Eylül",
          "consumption": 1375562
        },
        {
          "month": "Ekim",
          "consumption": 1373970
        },
        {
          "month": "Kasım",
          "consumption": 1331337
        },
        {
          "month": "Aralık",
          "consumption": 1404446
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 1349650
        },
        {
          "month": "Şubat",
          "consumption": 1267060
        },
        {
          "month": "Mart",
          "consumption": 1330670
        },
        {
          "month": "Nisan",
          "consumption": 1220702
        },
        {
          "month": "Mayıs",
          "consumption": 1392668
        },
        {
          "month": "Haziran",
          "consumption": 1404617
        },
        {
          "month": "Temmuz",
          "consumption": 1541057
        },
        {
          "month": "Ağustos",
          "consumption": 1463825
        },
        {
          "month": "Eylül",
          "consumption": 1282194
        },
        {
          "month": "Ekim",
          "consumption": 1179638
        },
        {
          "month": "Kasım",
          "consumption": 1334393
        },
        {
          "month": "Aralık",
          "consumption": 1306052
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 1217017
        },
        {
          "month": "Şubat",
          "consumption": 1318765
        },
        {
          "month": "Mart",
          "consumption": 1227980
        },
        {
          "month": "Nisan",
          "consumption": 1261066
        },
        {
          "month": "Mayıs",
          "consumption": 1272349
        },
        {
          "month": "Haziran",
          "consumption": 1547983
        },
        {
          "month": "Temmuz",
          "consumption": 1565670
        },
        {
          "month": "Ağustos",
          "consumption": 1630705
        },
        {
          "month": "Eylül",
          "consumption": 1338534
        },
        {
          "month": "Ekim",
          "consumption": 1307466
        },
        {
          "month": "Kasım",
          "consumption": 1376743
        },
        {
          "month": "Aralık",
          "consumption": 1321835
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 1238615
        },
        {
          "month": "Şubat",
          "consumption": 1161399
        },
        {
          "month": "Mart",
          "consumption": 1174323
        },
        {
          "month": "Nisan",
          "consumption": 1048035
        },
        {
          "month": "Mayıs",
          "consumption": 1209218
        },
        {
          "month": "Haziran",
          "consumption": 1230429
        },
        {
          "month": "Temmuz",
          "consumption": 1529863
        },
        {
          "month": "Ağustos",
          "consumption": 1576373
        },
        {
          "month": "Eylül",
          "consumption": 1287776
        },
        {
          "month": "Ekim",
          "consumption": 1236647
        },
        {
          "month": "Kasım",
          "consumption": 1321356
        },
        {
          "month": "Aralık",
          "consumption": 1346023
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 346243
        },
        {
          "month": "Şubat",
          "consumption": 315860
        },
        {
          "month": "Mart",
          "consumption": 411991
        },
        {
          "month": "Nisan",
          "consumption": 490778
        },
        {
          "month": "Mayıs",
          "consumption": 445889
        },
        {
          "month": "Haziran",
          "consumption": 471430
        },
        {
          "month": "Temmuz",
          "consumption": 488884
        },
        {
          "month": "Ağustos",
          "consumption": 512827
        },
        {
          "month": "Eylül",
          "consumption": 550335
        },
        {
          "month": "Ekim",
          "consumption": 445291
        },
        {
          "month": "Kasım",
          "consumption": 387817
        },
        {
          "month": "Aralık",
          "consumption": 399488
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 388016
        },
        {
          "month": "Şubat",
          "consumption": 320000
        },
        {
          "month": "Mart",
          "consumption": 372286
        },
        {
          "month": "Nisan",
          "consumption": 450129
        },
        {
          "month": "Mayıs",
          "consumption": 479956
        },
        {
          "month": "Haziran",
          "consumption": 565414
        },
        {
          "month": "Temmuz",
          "consumption": 480001
        },
        {
          "month": "Ağustos",
          "consumption": 485354
        },
        {
          "month": "Eylül",
          "consumption": 504743
        },
        {
          "month": "Ekim",
          "consumption": 473404
        },
        {
          "month": "Kasım",
          "consumption": 375026
        },
        {
          "month": "Aralık",
          "consumption": 297718
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 367607
        },
        {
          "month": "Şubat",
          "consumption": 364087
        },
        {
          "month": "Mart",
          "consumption": 375934
        },
        {
          "month": "Nisan",
          "consumption": 354043
        },
        {
          "month": "Mayıs",
          "consumption": 462584
        },
        {
          "month": "Haziran",
          "consumption": 417907
        },
        {
          "month": "Temmuz",
          "consumption": 568690
        },
        {
          "month": "Ağustos",
          "consumption": 577614
        },
        {
          "month": "Eylül",
          "consumption": 377581
        },
        {
          "month": "Ekim",
          "consumption": 344830
        },
        {
          "month": "Kasım",
          "consumption": 316658
        },
        {
          "month": "Aralık",
          "consumption": 305471
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 326191
        },
        {
          "month": "Şubat",
          "consumption": 310866
        },
        {
          "month": "Mart",
          "consumption": 306815
        },
        {
          "month": "Nisan",
          "consumption": 343362
        },
        {
          "month": "Mayıs",
          "consumption": 455605
        },
        {
          "month": "Haziran",
          "consumption": 437516
        },
        {
          "month": "Temmuz",
          "consumption": 523876
        },
        {
          "month": "Ağustos",
          "consumption": 531065
        },
        {
          "month": "Eylül",
          "consumption": 381267
        },
        {
          "month": "Ekim",
          "consumption": 349491
        },
        {
          "month": "Kasım",
          "consumption": 361761
        },
        {
          "month": "Aralık",
          "consumption": 265329
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 298171
        },
        {
          "month": "Şubat",
          "consumption": 318872
        },
        {
          "month": "Mart",
          "consumption": 357223
        },
        {
          "month": "Nisan",
          "consumption": 409574
        },
        {
          "month": "Mayıs",
          "consumption": 438131
        },
        {
          "month": "Haziran",
          "consumption": 407731
        },
        {
          "month": "Temmuz",
          "consumption": 395592
        },
        {
          "month": "Ağustos",
          "consumption": 488729
        },
        {
          "month": "Eylül",
          "consumption": 383696
        },
        {
          "month": "Ekim",
          "consumption": 328134
        },
        {
          "month": "Kasım",
          "consumption": 358854
        },
        {
          "month": "Aralık",
          "consumption": 268319
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 2821.85
        },
        {
          "month": "Şubat",
          "emissions": 2449.58
        },
        {
          "month": "Mart",
          "emissions": 2235.1
        },
        {
          "month": "Nisan",
          "emissions": 1791.23
        },
        {
          "month": "Mayıs",
          "emissions": 1659.86
        },
        {
          "month": "Haziran",
          "emissions": 2274.47
        },
        {
          "month": "Temmuz",
          "emissions": 2234.32
        },
        {
          "month": "Ağustos",
          "emissions": 2199.3
        },
        {
          "month": "Eylül",
          "emissions": 1933.52
        },
        {
          "month": "Ekim",
          "emissions": 2020.13
        },
        {
          "month": "Kasım",
          "emissions": 2258.52
        },
        {
          "month": "Aralık",
          "emissions": 2361.88
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 2342.89
        },
        {
          "month": "Şubat",
          "emissions": 2472.86
        },
        {
          "month": "Mart",
          "emissions": 2113.5
        },
        {
          "month": "Nisan",
          "emissions": 1805.66
        },
        {
          "month": "Mayıs",
          "emissions": 1669.44
        },
        {
          "month": "Haziran",
          "emissions": 2160.34
        },
        {
          "month": "Temmuz",
          "emissions": 2366.76
        },
        {
          "month": "Ağustos",
          "emissions": 2161.41
        },
        {
          "month": "Eylül",
          "emissions": 2094.85
        },
        {
          "month": "Ekim",
          "emissions": 1745.79
        },
        {
          "month": "Kasım",
          "emissions": 2145.42
        },
        {
          "month": "Aralık",
          "emissions": 2512.86
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 2454.57
        },
        {
          "month": "Şubat",
          "emissions": 2183.71
        },
        {
          "month": "Mart",
          "emissions": 1889.21
        },
        {
          "month": "Nisan",
          "emissions": 1610.5
        },
        {
          "month": "Mayıs",
          "emissions": 1498.83
        },
        {
          "month": "Haziran",
          "emissions": 1777.9
        },
        {
          "month": "Temmuz",
          "emissions": 1941.11
        },
        {
          "month": "Ağustos",
          "emissions": 1959.8
        },
        {
          "month": "Eylül",
          "emissions": 1867.53
        },
        {
          "month": "Ekim",
          "emissions": 1553.52
        },
        {
          "month": "Kasım",
          "emissions": 2142.62
        },
        {
          "month": "Aralık",
          "emissions": 2276.61
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 1900.95
        },
        {
          "month": "Şubat",
          "emissions": 2164.46
        },
        {
          "month": "Mart",
          "emissions": 1636.3
        },
        {
          "month": "Nisan",
          "emissions": 1669.26
        },
        {
          "month": "Mayıs",
          "emissions": 1498.91
        },
        {
          "month": "Haziran",
          "emissions": 1747.63
        },
        {
          "month": "Temmuz",
          "emissions": 1803.43
        },
        {
          "month": "Ağustos",
          "emissions": 1784.89
        },
        {
          "month": "Eylül",
          "emissions": 1527.05
        },
        {
          "month": "Ekim",
          "emissions": 1655.56
        },
        {
          "month": "Kasım",
          "emissions": 1932.76
        },
        {
          "month": "Aralık",
          "emissions": 2078.74
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 1817.55
        },
        {
          "month": "Şubat",
          "emissions": 1688.49
        },
        {
          "month": "Mart",
          "emissions": 1746.1
        },
        {
          "month": "Nisan",
          "emissions": 1598.01
        },
        {
          "month": "Mayıs",
          "emissions": 1271.3
        },
        {
          "month": "Haziran",
          "emissions": 1701.08
        },
        {
          "month": "Temmuz",
          "emissions": 1610.46
        },
        {
          "month": "Ağustos",
          "emissions": 1959.81
        },
        {
          "month": "Eylül",
          "emissions": 1590.09
        },
        {
          "month": "Ekim",
          "emissions": 1420.29
        },
        {
          "month": "Kasım",
          "emissions": 1650.33
        },
        {
          "month": "Aralık",
          "emissions": 1788.66
        }
      ]
    }
  },
  {
    "id": 16,
    "name": "Samsun Piazza AVM",
    "type": "AVM",
    "address": "Atakum, Samsun",
    "latitude": 41.3351,
    "longitude": 36.2368,
    "area": 38000,
    "floors": 3,
    "year": 2011,
    "scores": {
      "ENV-E01": "C",
      "ENV-E02": "100-150",
      "ENV-E03": "150-250",
      "ENV-E04": "Doğalgaz",
      "ENV-E05": "Orta",
      "ENV-E06": "Split Klima",
      "ENV-E07": "Orta",
      "ENV-E08": "Kısmi",
      "ENV-E09": "0.5-0.8",
      "ENV-E10": "Kısmi",
      "ENV-E11": "Çift Cam",
      "ENV-E12": "1.4-2.5",
      "ENV-E13": "LED",
      "ENV-R01": "Yok",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "<%1",
      "ENV-C01": "60-100",
      "ENV-C02": "Orta",
      "ENV-C03": "Orta",
      "ENV-C04": "2040-2050",
      "ENV-C05": "Yok",
      "ENV-W01": "1000-1500",
      "ENV-W02": "1.0-2.0 m³/m²",
      "ENV-W03": "Kısmi",
      "ENV-W04": "Temel",
      "ENV-W05": "Yok",
      "ENV-A01": "Temel",
      "ENV-A02": "%30-50",
      "ENV-A03": "Yok",
      "ENV-A04": "Kısmen",
      "ENV-L01": "Güncel",
      "ENV-L02": "Süresi Dolmak Üzere",
      "ENV-L03": "Orta-Düşük",
      "ENV-L04": "Orta-Yüksek",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "%15-30",
      "ENV-L09": "Orta",
      "ENV-P01": "Orta-Düşük",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Düşük",
      "ENV-P04": "Orta-Düşük",
      "ENV-P05": "Orta-Düşük",
      "ENV-P08": "Orta-Düşük",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Düşük",
      "ENV-T02": "Kısmen Uyumlu",
      "ENV-T03": "Orta",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Süresi Dolmak Üzere",
      "ENV-M01": "%30-50",
      "ENV-M02": "Temel",
      "ENV-M03": "%10-30",
      "ENV-U01": "Yakın",
      "ENV-U02": "Orta",
      "ENV-U03": "Temel",
      "ENV-U05": "Kısmi",
      "ENV-B01": "Standart",
      "ENV-B02": "Yok",
      "ENV-B03": "Yok",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Süresi Dolmak Üzere",
      "SOC-HS03": "Büyük Ölçüde",
      "SOC-HS04": "Temel",
      "SOC-HS05": "Temel",
      "SOC-HS06": "Var",
      "SOC-HS07": "800-1000 ppm",
      "SOC-HS08": "Süresi Dolmak Üzere",
      "SOC-HS09": "Var",
      "SOC-AC01": "Büyük Ölçüde",
      "SOC-AC02": "Var",
      "SOC-AC03": "Var",
      "SOC-AC04": "Var",
      "SOC-AC05": "Var",
      "SOC-AC06": "Yakın",
      "SOC-AC07": "Tam Uygun",
      "SOC-CF01": "%30-50",
      "SOC-CF02": "Yeterli",
      "SOC-CF03": "Merkezi",
      "SOC-CF04": "Var",
      "SOC-CF05": "Orta",
      "SOC-CF06": "55-65 dB",
      "SOC-CF07": "6-8 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "Temel",
      "SOC-LB02": "Süresi Dolmak Üzere",
      "SOC-LB03": "Orta",
      "SOC-LB04": "Temel",
      "SOC-LB05": "Temel",
      "SOC-LB06": "Kısmen Uyumlu",
      "SOC-CM01": "Var",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Temel",
      "SOC-CM05": "Kısmi",
      "SOC-CM06": "Orta",
      "SOC-CM07": "%30-50",
      "SOC-TN01": "%70-85",
      "SOC-TN02": "Var",
      "SOC-TN03": "Tek Kanal",
      "SOC-TN04": "Temel",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Temel",
      "SOC-SC01": "İyi",
      "SOC-SC02": "Kapsamlı",
      "SOC-SC03": "7/24",
      "SOC-SC04": "Var",
      "SOC-SC05": "Kapsamlı",
      "SOC-SC06": "İyi",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "Yıllık",
      "SOC-EM03": "2+ Yıl",
      "SOC-EM04": "Var",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Orta",
      "SOC-EM07": "Kısmi",
      "SOC-SI01": "Var",
      "SOC-SI02": "Yüksek",
      "SOC-SI03": "Çok Yakın",
      "SOC-SI04": "Çok Yakın",
      "SOC-SI05": "Çok Yakın",
      "SOC-SI06": "Çok Yakın",
      "SOC-SI07": "Yakın",
      "SOC-AH01": "<%5",
      "SOC-AH02": "Düşük",
      "SOC-AH03": "Yok",
      "SOC-AH04": "Temel",
      "SOC-WB01": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "Fiber",
      "SOC-DG02": "İyi",
      "SOC-DG03": "Tam",
      "SOC-DG04": "Var",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Pasif",
      "GOV-OW04": "Süresi Dolmak Üzere",
      "GOV-OW05": "Kısmen",
      "GOV-OW06": "Süresi Dolmak Üzere",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "İhlal",
      "GOV-CS01": "Kısmen",
      "GOV-CS02": "Güncel",
      "GOV-CS03": "Süresi Dolmak Üzere",
      "GOV-CS04": "Şirket İçi",
      "GOV-CS05": "Süresi Dolmak Üzere",
      "GOV-CS06": "Süresi Dolmak Üzere",
      "GOV-CT01": "Karma",
      "GOV-CT02": "Yok",
      "GOV-CT03": "5-10",
      "GOV-CT04": "Orta-Düşük",
      "GOV-CT05": "Orta",
      "GOV-CT06": "Değişken",
      "GOV-CT07": "Kısmi",
      "GOV-CT08": "Süresi Dolmak Üzere",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Güncel",
      "GOV-LC03": "Güncel",
      "GOV-LC04": "Süresi Dolmak Üzere",
      "GOV-LC05": "Süresi Dolmak Üzere",
      "GOV-LC06": "Süresi Dolmak Üzere",
      "GOV-TR01": "Temel",
      "GOV-TR02": "Süresi Dolmak Üzere",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Aylık",
      "GOV-TR05": "Temel",
      "GOV-RM01": "Temel",
      "GOV-RM02": "Süresi Dolmak Üzere",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Kısmi",
      "GOV-RM05": "Süresi Dolmak Üzere",
      "GOV-RM06": "Süresi Dolmak Üzere",
      "GOV-RM07": "Orta-Düşük",
      "GOV-ET01": "Temel",
      "GOV-ET02": "Temel",
      "GOV-ET03": "Var",
      "GOV-ET04": "Temel",
      "GOV-DP01": "Kısmen",
      "GOV-DP02": "Kısmi",
      "GOV-DP03": "Temel",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Yok",
      "GOV-DP06": "Süresi Dolmak Üzere",
      "GOV-SP01": "Temel",
      "GOV-SP02": "Temel",
      "GOV-SP03": "Orta-Düşük",
      "GOV-SP04": "2+ Yıl",
      "GOV-SP05": "Temel",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Temel",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Temel",
      "GOV-PM02": "Karma",
      "GOV-PM03": "Yıllık",
      "GOV-PM04": "%70-85",
      "GOV-PM05": "Orta",
      "GOV-PM06": "%60-70",
      "GOV-SG01": "Hedef Yok",
      "GOV-SG02": "Yok",
      "GOV-SG03": "Belirsiz",
      "GOV-SG04": "Yok",
      "GOV-SG05": "Yok",
      "GOV-SG06": "Yok",
      "ENV-W06": "Var",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Düşük",
      "ENV-P07": "Orta",
      "ENV-T04": "Orta",
      "ENV-T05": "Orta",
      "ENV-T06": "Orta-Düşük",
      "ENV-S03": "Bronz",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "<%25",
      "ENV-M05": "Kısmi",
      "ENV-U04": "10+",
      "ENV-U06": "Çok Yakın",
      "ENV-B04": "40-60",
      "ENV-B05": "%20-30",
      "SOC-HS10": "Yok",
      "SOC-AC08": ">5",
      "SOC-LB07": "%25-50",
      "SOC-LB08": "6-7",
      "SOC-TN07": "Temel",
      "SOC-AH05": "Orta-Düşük",
      "SOC-AH06": "Kısmen",
      "SOC-WB06": "Temel",
      "SOC-WB07": "6-7",
      "GOV-CS07": "Temel",
      "GOV-LC07": "Bilinmiyor",
      "GOV-LC08": "Kısmen",
      "GOV-LC09": "Orta-Düşük",
      "GOV-TR06": "Orta-Düşük",
      "GOV-TR07": "Büyük Ölçüde",
      "GOV-RM08": "2 Yılda 1",
      "GOV-ET05": "Orta-Düşük",
      "GOV-ET06": "Temel",
      "GOV-ET07": "Bazen",
      "GOV-SP06": "Temel",
      "GOV-PM07": "Güncel"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 8235812
        },
        {
          "month": "Şubat",
          "consumption": 9191880
        },
        {
          "month": "Mart",
          "consumption": 8791071
        },
        {
          "month": "Nisan",
          "consumption": 7963489
        },
        {
          "month": "Mayıs",
          "consumption": 7459431
        },
        {
          "month": "Haziran",
          "consumption": 10004743
        },
        {
          "month": "Temmuz",
          "consumption": 10830647
        },
        {
          "month": "Ağustos",
          "consumption": 10756983
        },
        {
          "month": "Eylül",
          "consumption": 9033409
        },
        {
          "month": "Ekim",
          "consumption": 8742713
        },
        {
          "month": "Kasım",
          "consumption": 8773634
        },
        {
          "month": "Aralık",
          "consumption": 9862468
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 9366339
        },
        {
          "month": "Şubat",
          "consumption": 8369644
        },
        {
          "month": "Mart",
          "consumption": 8243057
        },
        {
          "month": "Nisan",
          "consumption": 7809369
        },
        {
          "month": "Mayıs",
          "consumption": 7742176
        },
        {
          "month": "Haziran",
          "consumption": 8746705
        },
        {
          "month": "Temmuz",
          "consumption": 10705822
        },
        {
          "month": "Ağustos",
          "consumption": 10281836
        },
        {
          "month": "Eylül",
          "consumption": 8978274
        },
        {
          "month": "Ekim",
          "consumption": 8027425
        },
        {
          "month": "Kasım",
          "consumption": 7508748
        },
        {
          "month": "Aralık",
          "consumption": 8791155
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 8345243
        },
        {
          "month": "Şubat",
          "consumption": 7656865
        },
        {
          "month": "Mart",
          "consumption": 7315462
        },
        {
          "month": "Nisan",
          "consumption": 6483200
        },
        {
          "month": "Mayıs",
          "consumption": 7593513
        },
        {
          "month": "Haziran",
          "consumption": 9456010
        },
        {
          "month": "Temmuz",
          "consumption": 8949942
        },
        {
          "month": "Ağustos",
          "consumption": 8529376
        },
        {
          "month": "Eylül",
          "consumption": 7647906
        },
        {
          "month": "Ekim",
          "consumption": 8272980
        },
        {
          "month": "Kasım",
          "consumption": 7140254
        },
        {
          "month": "Aralık",
          "consumption": 8193175
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 7671013
        },
        {
          "month": "Şubat",
          "consumption": 7994081
        },
        {
          "month": "Mart",
          "consumption": 6737778
        },
        {
          "month": "Nisan",
          "consumption": 7298075
        },
        {
          "month": "Mayıs",
          "consumption": 6991267
        },
        {
          "month": "Haziran",
          "consumption": 8468035
        },
        {
          "month": "Temmuz",
          "consumption": 9192840
        },
        {
          "month": "Ağustos",
          "consumption": 8291021
        },
        {
          "month": "Eylül",
          "consumption": 8566035
        },
        {
          "month": "Ekim",
          "consumption": 7818879
        },
        {
          "month": "Kasım",
          "consumption": 8082710
        },
        {
          "month": "Aralık",
          "consumption": 8127011
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 6916599
        },
        {
          "month": "Şubat",
          "consumption": 7849752
        },
        {
          "month": "Mart",
          "consumption": 6487187
        },
        {
          "month": "Nisan",
          "consumption": 6084133
        },
        {
          "month": "Mayıs",
          "consumption": 6420778
        },
        {
          "month": "Haziran",
          "consumption": 7965176
        },
        {
          "month": "Temmuz",
          "consumption": 9204012
        },
        {
          "month": "Ağustos",
          "consumption": 9058935
        },
        {
          "month": "Eylül",
          "consumption": 7661445
        },
        {
          "month": "Ekim",
          "consumption": 7505492
        },
        {
          "month": "Kasım",
          "consumption": 6637680
        },
        {
          "month": "Aralık",
          "consumption": 7878441
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 2009116
        },
        {
          "month": "Şubat",
          "consumption": 2193237
        },
        {
          "month": "Mart",
          "consumption": 2616261
        },
        {
          "month": "Nisan",
          "consumption": 2769837
        },
        {
          "month": "Mayıs",
          "consumption": 3026082
        },
        {
          "month": "Haziran",
          "consumption": 3393012
        },
        {
          "month": "Temmuz",
          "consumption": 2954446
        },
        {
          "month": "Ağustos",
          "consumption": 2849436
        },
        {
          "month": "Eylül",
          "consumption": 2735442
        },
        {
          "month": "Ekim",
          "consumption": 2961122
        },
        {
          "month": "Kasım",
          "consumption": 2215475
        },
        {
          "month": "Aralık",
          "consumption": 1873865
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 2080691
        },
        {
          "month": "Şubat",
          "consumption": 1715242
        },
        {
          "month": "Mart",
          "consumption": 2575417
        },
        {
          "month": "Nisan",
          "consumption": 2197057
        },
        {
          "month": "Mayıs",
          "consumption": 2440507
        },
        {
          "month": "Haziran",
          "consumption": 3151746
        },
        {
          "month": "Temmuz",
          "consumption": 3205185
        },
        {
          "month": "Ağustos",
          "consumption": 2711465
        },
        {
          "month": "Eylül",
          "consumption": 2765031
        },
        {
          "month": "Ekim",
          "consumption": 2676817
        },
        {
          "month": "Kasım",
          "consumption": 2437787
        },
        {
          "month": "Aralık",
          "consumption": 1752939
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 1985647
        },
        {
          "month": "Şubat",
          "consumption": 1630009
        },
        {
          "month": "Mart",
          "consumption": 2392864
        },
        {
          "month": "Nisan",
          "consumption": 2501018
        },
        {
          "month": "Mayıs",
          "consumption": 2715424
        },
        {
          "month": "Haziran",
          "consumption": 2994266
        },
        {
          "month": "Temmuz",
          "consumption": 3403263
        },
        {
          "month": "Ağustos",
          "consumption": 3229273
        },
        {
          "month": "Eylül",
          "consumption": 2645764
        },
        {
          "month": "Ekim",
          "consumption": 2569114
        },
        {
          "month": "Kasım",
          "consumption": 2375714
        },
        {
          "month": "Aralık",
          "consumption": 2130510
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 1543732
        },
        {
          "month": "Şubat",
          "consumption": 1923903
        },
        {
          "month": "Mart",
          "consumption": 2164063
        },
        {
          "month": "Nisan",
          "consumption": 2225053
        },
        {
          "month": "Mayıs",
          "consumption": 2694595
        },
        {
          "month": "Haziran",
          "consumption": 2474803
        },
        {
          "month": "Temmuz",
          "consumption": 2837673
        },
        {
          "month": "Ağustos",
          "consumption": 3182308
        },
        {
          "month": "Eylül",
          "consumption": 2575996
        },
        {
          "month": "Ekim",
          "consumption": 1922390
        },
        {
          "month": "Kasım",
          "consumption": 2258172
        },
        {
          "month": "Aralık",
          "consumption": 1712284
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 1615803
        },
        {
          "month": "Şubat",
          "consumption": 1638546
        },
        {
          "month": "Mart",
          "consumption": 1897348
        },
        {
          "month": "Nisan",
          "consumption": 1957690
        },
        {
          "month": "Mayıs",
          "consumption": 2306644
        },
        {
          "month": "Haziran",
          "consumption": 2648427
        },
        {
          "month": "Temmuz",
          "consumption": 2970158
        },
        {
          "month": "Ağustos",
          "consumption": 2897726
        },
        {
          "month": "Eylül",
          "consumption": 2198622
        },
        {
          "month": "Ekim",
          "consumption": 2126687
        },
        {
          "month": "Kasım",
          "consumption": 1802261
        },
        {
          "month": "Aralık",
          "consumption": 1596162
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 13993.87
        },
        {
          "month": "Şubat",
          "emissions": 13885.95
        },
        {
          "month": "Mart",
          "emissions": 13297.17
        },
        {
          "month": "Nisan",
          "emissions": 12040.81
        },
        {
          "month": "Mayıs",
          "emissions": 9771.44
        },
        {
          "month": "Haziran",
          "emissions": 11798.85
        },
        {
          "month": "Temmuz",
          "emissions": 13391.79
        },
        {
          "month": "Ağustos",
          "emissions": 14688.28
        },
        {
          "month": "Eylül",
          "emissions": 11587.57
        },
        {
          "month": "Ekim",
          "emissions": 11518.1
        },
        {
          "month": "Kasım",
          "emissions": 14255.79
        },
        {
          "month": "Aralık",
          "emissions": 13503.08
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 13005
        },
        {
          "month": "Şubat",
          "emissions": 13924.96
        },
        {
          "month": "Mart",
          "emissions": 11168.75
        },
        {
          "month": "Nisan",
          "emissions": 9871.61
        },
        {
          "month": "Mayıs",
          "emissions": 9281.64
        },
        {
          "month": "Haziran",
          "emissions": 11736.57
        },
        {
          "month": "Temmuz",
          "emissions": 13347.77
        },
        {
          "month": "Ağustos",
          "emissions": 13278.47
        },
        {
          "month": "Eylül",
          "emissions": 12298.78
        },
        {
          "month": "Ekim",
          "emissions": 11641.27
        },
        {
          "month": "Kasım",
          "emissions": 11658.68
        },
        {
          "month": "Aralık",
          "emissions": 13092.83
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 13933.39
        },
        {
          "month": "Şubat",
          "emissions": 12109.62
        },
        {
          "month": "Mart",
          "emissions": 10726.65
        },
        {
          "month": "Nisan",
          "emissions": 9030.56
        },
        {
          "month": "Mayıs",
          "emissions": 8648.56
        },
        {
          "month": "Haziran",
          "emissions": 11916.56
        },
        {
          "month": "Temmuz",
          "emissions": 11488.49
        },
        {
          "month": "Ağustos",
          "emissions": 11331.02
        },
        {
          "month": "Eylül",
          "emissions": 9975.87
        },
        {
          "month": "Ekim",
          "emissions": 9847.4
        },
        {
          "month": "Kasım",
          "emissions": 11498.53
        },
        {
          "month": "Aralık",
          "emissions": 12428.85
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 11941.81
        },
        {
          "month": "Şubat",
          "emissions": 11519.24
        },
        {
          "month": "Mart",
          "emissions": 10723.66
        },
        {
          "month": "Nisan",
          "emissions": 8813.68
        },
        {
          "month": "Mayıs",
          "emissions": 8545.16
        },
        {
          "month": "Haziran",
          "emissions": 10698.36
        },
        {
          "month": "Temmuz",
          "emissions": 10507.73
        },
        {
          "month": "Ağustos",
          "emissions": 10761.27
        },
        {
          "month": "Eylül",
          "emissions": 10238.13
        },
        {
          "month": "Ekim",
          "emissions": 9934.36
        },
        {
          "month": "Kasım",
          "emissions": 10627.16
        },
        {
          "month": "Aralık",
          "emissions": 12962.83
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 10950.94
        },
        {
          "month": "Şubat",
          "emissions": 11328
        },
        {
          "month": "Mart",
          "emissions": 9363.05
        },
        {
          "month": "Nisan",
          "emissions": 9379.63
        },
        {
          "month": "Mayıs",
          "emissions": 8637.21
        },
        {
          "month": "Haziran",
          "emissions": 9390.2
        },
        {
          "month": "Temmuz",
          "emissions": 11018.57
        },
        {
          "month": "Ağustos",
          "emissions": 10681.76
        },
        {
          "month": "Eylül",
          "emissions": 9904.05
        },
        {
          "month": "Ekim",
          "emissions": 8596.47
        },
        {
          "month": "Kasım",
          "emissions": 10485.47
        },
        {
          "month": "Aralık",
          "emissions": 11846.71
        }
      ]
    }
  },
  {
    "id": 17,
    "name": "Denizli Tekstil Üretim",
    "type": "Fabrika",
    "address": "Merkezefendi, Denizli",
    "latitude": 37.7742,
    "longitude": 29.0875,
    "area": 14000,
    "floors": 2,
    "year": 2006,
    "scores": {
      "ENV-E01": "D",
      "ENV-E02": "150-250",
      "ENV-E03": "250-400",
      "ENV-E04": "Doğalgaz",
      "ENV-E05": "Düşük",
      "ENV-E06": "Split Klima",
      "ENV-E07": "Düşük",
      "ENV-E08": "Kısmi",
      "ENV-E09": "0.8-1.2",
      "ENV-E10": "Yok",
      "ENV-E11": "Tek Cam",
      "ENV-E12": "2.5-4.0",
      "ENV-E13": "Standart",
      "ENV-R01": "Yok",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "<%1",
      "ENV-C01": "100-150",
      "ENV-C02": "Yüksek",
      "ENV-C03": "Yüksek",
      "ENV-C04": "Hedef Yok",
      "ENV-C05": "Yok",
      "ENV-W01": "1500-2500",
      "ENV-W02": "2.0-5.0 m³/m²",
      "ENV-W03": "Yok",
      "ENV-W04": "Yok",
      "ENV-W05": "Yok",
      "ENV-A01": "Yok",
      "ENV-A02": "<%30",
      "ENV-A03": "Yok",
      "ENV-A04": "Kısmen",
      "ENV-L01": "Süresi Dolmak Üzere",
      "ENV-L02": "Yok/Süresi Dolmuş",
      "ENV-L03": "Orta-Yüksek",
      "ENV-L04": "Yüksek",
      "ENV-L05": "Var",
      "ENV-L06": "Var",
      "ENV-L08": "<%15",
      "ENV-L09": "Düşük",
      "ENV-P01": "Orta-Yüksek",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Yüksek",
      "ENV-P04": "Yüksek",
      "ENV-P05": "Orta-Yüksek",
      "ENV-P08": "Orta-Yüksek",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Yüksek",
      "ENV-T02": "Uyumsuz",
      "ENV-T03": "Düşük",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Yok/Süresi Dolmuş",
      "ENV-M01": ">%50",
      "ENV-M02": "Yok",
      "ENV-M03": "<%10",
      "ENV-U01": "Orta",
      "ENV-U02": "Düşük",
      "ENV-U03": "Yok",
      "ENV-U05": "Yok",
      "ENV-B01": "Manuel",
      "ENV-B02": "Yok",
      "ENV-B03": "Yok",
      "SOC-HS01": "Süresi Dolmak Üzere",
      "SOC-HS02": "Süresi Dolmak Üzere",
      "SOC-HS03": "Kısmen",
      "SOC-HS04": "Temel",
      "SOC-HS05": "Temel",
      "SOC-HS06": "Var",
      "SOC-HS07": "1000-1200 ppm",
      "SOC-HS08": "Yok/Süresi Dolmuş",
      "SOC-HS09": "Yok",
      "SOC-AC01": "Kısmen",
      "SOC-AC02": "Var",
      "SOC-AC03": "Yok",
      "SOC-AC04": "Yok",
      "SOC-AC05": "Yok",
      "SOC-AC06": "Orta",
      "SOC-AC07": "Kısmen",
      "SOC-CF01": "<%30",
      "SOC-CF02": "Yetersiz",
      "SOC-CF03": "Yok",
      "SOC-CF04": "Yok",
      "SOC-CF05": "Zayıf",
      "SOC-CF06": ">65 dB",
      "SOC-CF07": "<6 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "Temel",
      "SOC-LB02": "Süresi Dolmak Üzere",
      "SOC-LB03": "Düşük",
      "SOC-LB04": "Temel",
      "SOC-LB05": "Yok",
      "SOC-LB06": "Kısmen Uyumlu",
      "SOC-CM01": "Yok",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Yok",
      "SOC-CM05": "Kapalı",
      "SOC-CM06": "Düşük",
      "SOC-CM07": "<%30",
      "SOC-TN01": "%50-70",
      "SOC-TN02": "Yok",
      "SOC-TN03": "Yok",
      "SOC-TN04": "Yok",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Yok",
      "SOC-SC01": "Temel",
      "SOC-SC02": "Temel",
      "SOC-SC03": "İş Saati",
      "SOC-SC04": "Yok",
      "SOC-SC05": "Temel",
      "SOC-SC06": "Temel",
      "SOC-EM01": "Süresi Dolmak Üzere",
      "SOC-EM02": "2+ Yıl",
      "SOC-EM03": "Hiç",
      "SOC-EM04": "Yok",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Uzak",
      "SOC-EM07": "Yok",
      "SOC-SI01": "Yok",
      "SOC-SI02": "Düşük",
      "SOC-SI03": "Orta",
      "SOC-SI04": "Orta",
      "SOC-SI05": "Uzak",
      "SOC-SI06": "Orta",
      "SOC-SI07": "Orta",
      "SOC-AH01": "<%5",
      "SOC-AH02": "Düşük",
      "SOC-AH03": "Yok",
      "SOC-AH04": "Yok",
      "SOC-WB01": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "ADSL",
      "SOC-DG02": "Temel",
      "SOC-DG03": "Kısmi",
      "SOC-DG04": "Yok",
      "GOV-OW01": "Süresi Dolmak Üzere",
      "GOV-OW02": "Kısmi",
      "GOV-OW03": "Pasif",
      "GOV-OW04": "Süresi Dolmak Üzere",
      "GOV-OW05": "Kısmen",
      "GOV-OW06": "Yok/Süresi Dolmuş",
      "GOV-OW07": "İhlal",
      "GOV-OW08": "İhlal",
      "GOV-CS01": "Kısmen",
      "GOV-CS02": "Süresi Dolmak Üzere",
      "GOV-CS03": "Yok/Süresi Dolmuş",
      "GOV-CS04": "Yok",
      "GOV-CS05": "Yok/Süresi Dolmuş",
      "GOV-CS06": "Yok/Süresi Dolmuş",
      "GOV-CT01": "Kağıt",
      "GOV-CT02": "Yok",
      "GOV-CT03": "10+",
      "GOV-CT04": "Orta-Yüksek",
      "GOV-CT05": "Düşük",
      "GOV-CT06": "Değişken",
      "GOV-CT07": "Kısmi",
      "GOV-CT08": "Yok/Süresi Dolmuş",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Süresi Dolmak Üzere",
      "GOV-LC03": "Süresi Dolmak Üzere",
      "GOV-LC04": "Yok/Süresi Dolmuş",
      "GOV-LC05": "Yok/Süresi Dolmuş",
      "GOV-LC06": "Yok/Süresi Dolmuş",
      "GOV-TR01": "Yok",
      "GOV-TR02": "Yok/Süresi Dolmuş",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Yıllık",
      "GOV-TR05": "Yok",
      "GOV-RM01": "Yok",
      "GOV-RM02": "Yok/Süresi Dolmuş",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Yetersiz",
      "GOV-RM05": "Yok/Süresi Dolmuş",
      "GOV-RM06": "Yok/Süresi Dolmuş",
      "GOV-RM07": "Orta-Yüksek",
      "GOV-ET01": "Yok",
      "GOV-ET02": "Yok",
      "GOV-ET03": "Yok",
      "GOV-ET04": "Yok",
      "GOV-DP01": "Uygun Değil",
      "GOV-DP02": "Yok",
      "GOV-DP03": "Yok",
      "GOV-DP04": "Var",
      "GOV-DP05": "Yok",
      "GOV-DP06": "Yok/Süresi Dolmuş",
      "GOV-SP01": "Yok",
      "GOV-SP02": "Yok",
      "GOV-SP03": "Orta-Yüksek",
      "GOV-SP04": "Hiç",
      "GOV-SP05": "Yok",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Yok",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Yok",
      "GOV-PM02": "Kağıt",
      "GOV-PM03": "Hiç",
      "GOV-PM04": "<%70",
      "GOV-PM05": "Düşük",
      "GOV-PM06": "<%60",
      "GOV-SG01": "Hedef Yok",
      "GOV-SG02": "Yok",
      "GOV-SG03": "Belirsiz",
      "GOV-SG04": "Yok",
      "GOV-SG05": "Yok",
      "GOV-SG06": "Yok",
      "ENV-W06": "Yok",
      "ENV-L07": "Var - Eski",
      "ENV-P06": "Orta-Düşük",
      "ENV-P07": "Orta",
      "ENV-T04": "Yüksek",
      "ENV-T05": "Orta-Yüksek",
      "ENV-T06": "Orta",
      "ENV-S03": "Yok",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "Yok",
      "ENV-M05": "Yok",
      "ENV-U04": "1-2",
      "ENV-U06": "Çok Yakın",
      "ENV-B04": "20-40",
      "ENV-B05": "<%20",
      "SOC-HS10": "Var",
      "SOC-AC08": "1-2",
      "SOC-LB07": "<%25",
      "SOC-LB08": "5-6",
      "SOC-TN07": "Temel",
      "SOC-AH05": "Orta",
      "SOC-AH06": "Yok",
      "SOC-WB06": "Temel",
      "SOC-WB07": "5-6",
      "GOV-CS07": "Yok",
      "GOV-LC07": "Bilinmiyor",
      "GOV-LC08": "Uygun Değil",
      "GOV-LC09": "Orta",
      "GOV-TR06": "Orta",
      "GOV-TR07": "Kısmen",
      "GOV-RM08": "Nadiren",
      "GOV-ET05": "Orta",
      "GOV-ET06": "Temel",
      "GOV-ET07": "Sık",
      "GOV-SP06": "Yok",
      "GOV-PM07": "Süresi Dolmak Üzere"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 3142567
        },
        {
          "month": "Şubat",
          "consumption": 2883490
        },
        {
          "month": "Mart",
          "consumption": 2751017
        },
        {
          "month": "Nisan",
          "consumption": 2677254
        },
        {
          "month": "Mayıs",
          "consumption": 3156709
        },
        {
          "month": "Haziran",
          "consumption": 3207590
        },
        {
          "month": "Temmuz",
          "consumption": 3539623
        },
        {
          "month": "Ağustos",
          "consumption": 3654054
        },
        {
          "month": "Eylül",
          "consumption": 3353553
        },
        {
          "month": "Ekim",
          "consumption": 2730901
        },
        {
          "month": "Kasım",
          "consumption": 2902801
        },
        {
          "month": "Aralık",
          "consumption": 3225533
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 3071992
        },
        {
          "month": "Şubat",
          "consumption": 2844635
        },
        {
          "month": "Mart",
          "consumption": 2646061
        },
        {
          "month": "Nisan",
          "consumption": 2742919
        },
        {
          "month": "Mayıs",
          "consumption": 2695749
        },
        {
          "month": "Haziran",
          "consumption": 3530054
        },
        {
          "month": "Temmuz",
          "consumption": 3271834
        },
        {
          "month": "Ağustos",
          "consumption": 3673036
        },
        {
          "month": "Eylül",
          "consumption": 3015262
        },
        {
          "month": "Ekim",
          "consumption": 2955625
        },
        {
          "month": "Kasım",
          "consumption": 3273847
        },
        {
          "month": "Aralık",
          "consumption": 3452732
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 3242189
        },
        {
          "month": "Şubat",
          "consumption": 2912848
        },
        {
          "month": "Mart",
          "consumption": 2524281
        },
        {
          "month": "Nisan",
          "consumption": 2674569
        },
        {
          "month": "Mayıs",
          "consumption": 2595628
        },
        {
          "month": "Haziran",
          "consumption": 3304698
        },
        {
          "month": "Temmuz",
          "consumption": 3275494
        },
        {
          "month": "Ağustos",
          "consumption": 3131951
        },
        {
          "month": "Eylül",
          "consumption": 2873650
        },
        {
          "month": "Ekim",
          "consumption": 3000721
        },
        {
          "month": "Kasım",
          "consumption": 2969282
        },
        {
          "month": "Aralık",
          "consumption": 3224041
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 3031057
        },
        {
          "month": "Şubat",
          "consumption": 3049958
        },
        {
          "month": "Mart",
          "consumption": 2849000
        },
        {
          "month": "Nisan",
          "consumption": 2661387
        },
        {
          "month": "Mayıs",
          "consumption": 2411017
        },
        {
          "month": "Haziran",
          "consumption": 2905489
        },
        {
          "month": "Temmuz",
          "consumption": 3401459
        },
        {
          "month": "Ağustos",
          "consumption": 3258385
        },
        {
          "month": "Eylül",
          "consumption": 2846699
        },
        {
          "month": "Ekim",
          "consumption": 2415999
        },
        {
          "month": "Kasım",
          "consumption": 2990389
        },
        {
          "month": "Aralık",
          "consumption": 3141295
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 2983056
        },
        {
          "month": "Şubat",
          "consumption": 2753353
        },
        {
          "month": "Mart",
          "consumption": 2754722
        },
        {
          "month": "Nisan",
          "consumption": 2225740
        },
        {
          "month": "Mayıs",
          "consumption": 2630630
        },
        {
          "month": "Haziran",
          "consumption": 2639322
        },
        {
          "month": "Temmuz",
          "consumption": 2856815
        },
        {
          "month": "Ağustos",
          "consumption": 3279740
        },
        {
          "month": "Eylül",
          "consumption": 2871603
        },
        {
          "month": "Ekim",
          "consumption": 2362814
        },
        {
          "month": "Kasım",
          "consumption": 2574125
        },
        {
          "month": "Aralık",
          "consumption": 2906041
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 734647
        },
        {
          "month": "Şubat",
          "consumption": 701395
        },
        {
          "month": "Mart",
          "consumption": 780007
        },
        {
          "month": "Nisan",
          "consumption": 983872
        },
        {
          "month": "Mayıs",
          "consumption": 956888
        },
        {
          "month": "Haziran",
          "consumption": 1146206
        },
        {
          "month": "Temmuz",
          "consumption": 1123979
        },
        {
          "month": "Ağustos",
          "consumption": 1359594
        },
        {
          "month": "Eylül",
          "consumption": 1142732
        },
        {
          "month": "Ekim",
          "consumption": 936352
        },
        {
          "month": "Kasım",
          "consumption": 797158
        },
        {
          "month": "Aralık",
          "consumption": 754666
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 697415
        },
        {
          "month": "Şubat",
          "consumption": 797652
        },
        {
          "month": "Mart",
          "consumption": 848028
        },
        {
          "month": "Nisan",
          "consumption": 921955
        },
        {
          "month": "Mayıs",
          "consumption": 1061878
        },
        {
          "month": "Haziran",
          "consumption": 1104524
        },
        {
          "month": "Temmuz",
          "consumption": 1327866
        },
        {
          "month": "Ağustos",
          "consumption": 1299464
        },
        {
          "month": "Eylül",
          "consumption": 950251
        },
        {
          "month": "Ekim",
          "consumption": 952752
        },
        {
          "month": "Kasım",
          "consumption": 740716
        },
        {
          "month": "Aralık",
          "consumption": 650400
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 671339
        },
        {
          "month": "Şubat",
          "consumption": 628553
        },
        {
          "month": "Mart",
          "consumption": 718259
        },
        {
          "month": "Nisan",
          "consumption": 821581
        },
        {
          "month": "Mayıs",
          "consumption": 1004505
        },
        {
          "month": "Haziran",
          "consumption": 1000435
        },
        {
          "month": "Temmuz",
          "consumption": 953516
        },
        {
          "month": "Ağustos",
          "consumption": 1135373
        },
        {
          "month": "Eylül",
          "consumption": 854018
        },
        {
          "month": "Ekim",
          "consumption": 891600
        },
        {
          "month": "Kasım",
          "consumption": 833293
        },
        {
          "month": "Aralık",
          "consumption": 700233
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 635262
        },
        {
          "month": "Şubat",
          "consumption": 748054
        },
        {
          "month": "Mart",
          "consumption": 711141
        },
        {
          "month": "Nisan",
          "consumption": 899965
        },
        {
          "month": "Mayıs",
          "consumption": 1004189
        },
        {
          "month": "Haziran",
          "consumption": 881197
        },
        {
          "month": "Temmuz",
          "consumption": 962568
        },
        {
          "month": "Ağustos",
          "consumption": 889386
        },
        {
          "month": "Eylül",
          "consumption": 809792
        },
        {
          "month": "Ekim",
          "consumption": 908608
        },
        {
          "month": "Kasım",
          "consumption": 662139
        },
        {
          "month": "Aralık",
          "consumption": 690206
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 548377
        },
        {
          "month": "Şubat",
          "consumption": 709549
        },
        {
          "month": "Mart",
          "consumption": 628644
        },
        {
          "month": "Nisan",
          "consumption": 791350
        },
        {
          "month": "Mayıs",
          "consumption": 755966
        },
        {
          "month": "Haziran",
          "consumption": 800282
        },
        {
          "month": "Temmuz",
          "consumption": 1042494
        },
        {
          "month": "Ağustos",
          "consumption": 1082519
        },
        {
          "month": "Eylül",
          "consumption": 793615
        },
        {
          "month": "Ekim",
          "consumption": 860282
        },
        {
          "month": "Kasım",
          "consumption": 765065
        },
        {
          "month": "Aralık",
          "consumption": 598203
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 5342.24
        },
        {
          "month": "Şubat",
          "emissions": 4955.74
        },
        {
          "month": "Mart",
          "emissions": 4983.86
        },
        {
          "month": "Nisan",
          "emissions": 4182.54
        },
        {
          "month": "Mayıs",
          "emissions": 3624.92
        },
        {
          "month": "Haziran",
          "emissions": 4719.03
        },
        {
          "month": "Temmuz",
          "emissions": 5055.24
        },
        {
          "month": "Ağustos",
          "emissions": 5069.59
        },
        {
          "month": "Eylül",
          "emissions": 4373.7
        },
        {
          "month": "Ekim",
          "emissions": 4135.97
        },
        {
          "month": "Kasım",
          "emissions": 4669.55
        },
        {
          "month": "Aralık",
          "emissions": 4862.52
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 5578.02
        },
        {
          "month": "Şubat",
          "emissions": 4934.34
        },
        {
          "month": "Mart",
          "emissions": 4545.46
        },
        {
          "month": "Nisan",
          "emissions": 4165.9
        },
        {
          "month": "Mayıs",
          "emissions": 3981.19
        },
        {
          "month": "Haziran",
          "emissions": 3994.96
        },
        {
          "month": "Temmuz",
          "emissions": 4737.57
        },
        {
          "month": "Ağustos",
          "emissions": 5128.78
        },
        {
          "month": "Eylül",
          "emissions": 3725.68
        },
        {
          "month": "Ekim",
          "emissions": 4036.41
        },
        {
          "month": "Kasım",
          "emissions": 4881.09
        },
        {
          "month": "Aralık",
          "emissions": 5233.24
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 4979.94
        },
        {
          "month": "Şubat",
          "emissions": 4219.49
        },
        {
          "month": "Mart",
          "emissions": 3834.77
        },
        {
          "month": "Nisan",
          "emissions": 3916.13
        },
        {
          "month": "Mayıs",
          "emissions": 3144.37
        },
        {
          "month": "Haziran",
          "emissions": 4139.31
        },
        {
          "month": "Temmuz",
          "emissions": 4284.36
        },
        {
          "month": "Ağustos",
          "emissions": 4128.07
        },
        {
          "month": "Eylül",
          "emissions": 4099.68
        },
        {
          "month": "Ekim",
          "emissions": 3909.93
        },
        {
          "month": "Kasım",
          "emissions": 3857.73
        },
        {
          "month": "Aralık",
          "emissions": 4254.64
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 4704.88
        },
        {
          "month": "Şubat",
          "emissions": 4695.35
        },
        {
          "month": "Mart",
          "emissions": 3621.32
        },
        {
          "month": "Nisan",
          "emissions": 3579.35
        },
        {
          "month": "Mayıs",
          "emissions": 3068
        },
        {
          "month": "Haziran",
          "emissions": 4118.88
        },
        {
          "month": "Temmuz",
          "emissions": 3858.23
        },
        {
          "month": "Ağustos",
          "emissions": 4084.99
        },
        {
          "month": "Eylül",
          "emissions": 3536.65
        },
        {
          "month": "Ekim",
          "emissions": 3073.84
        },
        {
          "month": "Kasım",
          "emissions": 3667.67
        },
        {
          "month": "Aralık",
          "emissions": 4204.87
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 4154.4
        },
        {
          "month": "Şubat",
          "emissions": 3905.2
        },
        {
          "month": "Mart",
          "emissions": 3838.25
        },
        {
          "month": "Nisan",
          "emissions": 2839.45
        },
        {
          "month": "Mayıs",
          "emissions": 3031.08
        },
        {
          "month": "Haziran",
          "emissions": 3255.22
        },
        {
          "month": "Temmuz",
          "emissions": 3880.26
        },
        {
          "month": "Ağustos",
          "emissions": 3649.64
        },
        {
          "month": "Eylül",
          "emissions": 3207.92
        },
        {
          "month": "Ekim",
          "emissions": 3275.15
        },
        {
          "month": "Kasım",
          "emissions": 3436.59
        },
        {
          "month": "Aralık",
          "emissions": 4071.66
        }
      ]
    }
  },
  {
    "id": 18,
    "name": "Malatya Plaza İş Merkezi",
    "type": "Ofis",
    "address": "Battalgazi, Malatya",
    "latitude": 38.3554,
    "longitude": 38.3095,
    "area": 12000,
    "floors": 10,
    "year": 2012,
    "scores": {
      "ENV-E01": "C",
      "ENV-E02": "100-150",
      "ENV-E03": "150-250",
      "ENV-E04": "Doğalgaz",
      "ENV-E05": "Orta",
      "ENV-E06": "Split Klima",
      "ENV-E07": "Orta",
      "ENV-E08": "Kısmi",
      "ENV-E09": "0.5-0.8",
      "ENV-E10": "Kısmi",
      "ENV-E11": "Çift Cam",
      "ENV-E12": "1.4-2.5",
      "ENV-E13": "LED",
      "ENV-R01": "Yok",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "<%1",
      "ENV-C01": "60-100",
      "ENV-C02": "Orta",
      "ENV-C03": "Orta",
      "ENV-C04": "2040-2050",
      "ENV-C05": "Yok",
      "ENV-W01": "1000-1500",
      "ENV-W02": "1.0-2.0 m³/m²",
      "ENV-W03": "Kısmi",
      "ENV-W04": "Temel",
      "ENV-W05": "Yok",
      "ENV-A01": "Temel",
      "ENV-A02": "%30-50",
      "ENV-A03": "Yok",
      "ENV-A04": "Kısmen",
      "ENV-L01": "Güncel",
      "ENV-L02": "Süresi Dolmak Üzere",
      "ENV-L03": "Orta-Düşük",
      "ENV-L04": "Orta-Düşük",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "%15-30",
      "ENV-L09": "Orta",
      "ENV-P01": "Orta-Düşük",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Düşük",
      "ENV-P04": "Orta-Düşük",
      "ENV-P05": "Orta-Düşük",
      "ENV-P08": "Orta-Düşük",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Düşük",
      "ENV-T02": "Kısmen Uyumlu",
      "ENV-T03": "Orta",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Süresi Dolmak Üzere",
      "ENV-M01": "%30-50",
      "ENV-M02": "Temel",
      "ENV-M03": "%10-30",
      "ENV-U01": "Orta",
      "ENV-U02": "Orta",
      "ENV-U03": "Temel",
      "ENV-U05": "Yok",
      "ENV-B01": "Standart",
      "ENV-B02": "Yok",
      "ENV-B03": "Yok",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Süresi Dolmak Üzere",
      "SOC-HS03": "Kısmen",
      "SOC-HS04": "Temel",
      "SOC-HS05": "Temel",
      "SOC-HS06": "Var",
      "SOC-HS07": "1000-1200 ppm",
      "SOC-HS08": "Süresi Dolmak Üzere",
      "SOC-HS09": "Var",
      "SOC-AC01": "Kısmen",
      "SOC-AC02": "Var",
      "SOC-AC03": "Var",
      "SOC-AC04": "Yok",
      "SOC-AC05": "Yok",
      "SOC-AC06": "Orta",
      "SOC-AC07": "Kısmen",
      "SOC-CF01": "%30-50",
      "SOC-CF02": "Yeterli",
      "SOC-CF03": "Merkezi",
      "SOC-CF04": "Yok",
      "SOC-CF05": "Orta",
      "SOC-CF06": "55-65 dB",
      "SOC-CF07": "6-8 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "Temel",
      "SOC-LB02": "Süresi Dolmak Üzere",
      "SOC-LB03": "Orta",
      "SOC-LB04": "Temel",
      "SOC-LB05": "Temel",
      "SOC-LB06": "Kısmen Uyumlu",
      "SOC-CM01": "Yok",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Temel",
      "SOC-CM05": "Kısmi",
      "SOC-CM06": "Orta",
      "SOC-CM07": "<%30",
      "SOC-TN01": "%50-70",
      "SOC-TN02": "Yok",
      "SOC-TN03": "Tek Kanal",
      "SOC-TN04": "Temel",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Temel",
      "SOC-SC01": "Temel",
      "SOC-SC02": "Temel",
      "SOC-SC03": "İş Saati",
      "SOC-SC04": "Var",
      "SOC-SC05": "Temel",
      "SOC-SC06": "Temel",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "2+ Yıl",
      "SOC-EM03": "2+ Yıl",
      "SOC-EM04": "Yok",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Orta",
      "SOC-EM07": "Kısmi",
      "SOC-SI01": "Var",
      "SOC-SI02": "Orta",
      "SOC-SI03": "Orta",
      "SOC-SI04": "Orta",
      "SOC-SI05": "Orta",
      "SOC-SI06": "Orta",
      "SOC-SI07": "Orta",
      "SOC-AH01": "<%5",
      "SOC-AH02": "Düşük",
      "SOC-AH03": "Yok",
      "SOC-AH04": "Temel",
      "SOC-WB01": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "Fiber",
      "SOC-DG02": "Temel",
      "SOC-DG03": "Tam",
      "SOC-DG04": "Var",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Pasif",
      "GOV-OW04": "Süresi Dolmak Üzere",
      "GOV-OW05": "Kısmen",
      "GOV-OW06": "Süresi Dolmak Üzere",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "Temiz",
      "GOV-CS01": "Kısmen",
      "GOV-CS02": "Güncel",
      "GOV-CS03": "Süresi Dolmak Üzere",
      "GOV-CS04": "Şirket İçi",
      "GOV-CS05": "Süresi Dolmak Üzere",
      "GOV-CS06": "Süresi Dolmak Üzere",
      "GOV-CT01": "Karma",
      "GOV-CT02": "Yok",
      "GOV-CT03": "5-10",
      "GOV-CT04": "Orta-Düşük",
      "GOV-CT05": "Orta",
      "GOV-CT06": "Değişken",
      "GOV-CT07": "Kısmi",
      "GOV-CT08": "Süresi Dolmak Üzere",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Süresi Dolmak Üzere",
      "GOV-LC03": "Süresi Dolmak Üzere",
      "GOV-LC04": "Süresi Dolmak Üzere",
      "GOV-LC05": "Süresi Dolmak Üzere",
      "GOV-LC06": "Yok/Süresi Dolmuş",
      "GOV-TR01": "Temel",
      "GOV-TR02": "Süresi Dolmak Üzere",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Yıllık",
      "GOV-TR05": "Temel",
      "GOV-RM01": "Temel",
      "GOV-RM02": "Süresi Dolmak Üzere",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Kısmi",
      "GOV-RM05": "Süresi Dolmak Üzere",
      "GOV-RM06": "Süresi Dolmak Üzere",
      "GOV-RM07": "Orta-Düşük",
      "GOV-ET01": "Temel",
      "GOV-ET02": "Temel",
      "GOV-ET03": "Var",
      "GOV-ET04": "Temel",
      "GOV-DP01": "Kısmen",
      "GOV-DP02": "Kısmi",
      "GOV-DP03": "Temel",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Yok",
      "GOV-DP06": "Süresi Dolmak Üzere",
      "GOV-SP01": "Temel",
      "GOV-SP02": "Temel",
      "GOV-SP03": "Orta-Düşük",
      "GOV-SP04": "2+ Yıl",
      "GOV-SP05": "Temel",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Temel",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Temel",
      "GOV-PM02": "Karma",
      "GOV-PM03": "Yıllık",
      "GOV-PM04": "%70-85",
      "GOV-PM05": "Orta",
      "GOV-PM06": "<%60",
      "GOV-SG01": "Hedef Yok",
      "GOV-SG02": "Yok",
      "GOV-SG03": "Belirsiz",
      "GOV-SG04": "Yok",
      "GOV-SG05": "Yok",
      "GOV-SG06": "Yok",
      "ENV-W06": "Yok",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Düşük",
      "ENV-P07": "Orta-Yüksek",
      "ENV-T04": "Orta",
      "ENV-T05": "Orta",
      "ENV-T06": "Orta-Düşük",
      "ENV-S03": "Bronz",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "<%25",
      "ENV-M05": "Kısmi",
      "ENV-U04": "5-10",
      "ENV-U06": "Orta",
      "ENV-B04": "40-60",
      "ENV-B05": "%20-30",
      "SOC-HS10": "Yok",
      "SOC-AC08": "2-3",
      "SOC-LB07": "%25-50",
      "SOC-LB08": "6-7",
      "SOC-TN07": "Temel",
      "SOC-AH05": "Orta-Düşük",
      "SOC-AH06": "Var",
      "SOC-WB06": "Temel",
      "SOC-WB07": "6-7",
      "GOV-CS07": "Temel",
      "GOV-LC07": "Bilinmiyor",
      "GOV-LC08": "Kısmen",
      "GOV-LC09": "Orta-Düşük",
      "GOV-TR06": "Orta-Düşük",
      "GOV-TR07": "Büyük Ölçüde",
      "GOV-RM08": "2 Yılda 1",
      "GOV-ET05": "Orta-Düşük",
      "GOV-ET06": "Temel",
      "GOV-ET07": "Bazen",
      "GOV-SP06": "Temel",
      "GOV-PM07": "Güncel"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 2786474
        },
        {
          "month": "Şubat",
          "consumption": 2584746
        },
        {
          "month": "Mart",
          "consumption": 2458301
        },
        {
          "month": "Nisan",
          "consumption": 2567273
        },
        {
          "month": "Mayıs",
          "consumption": 2537492
        },
        {
          "month": "Haziran",
          "consumption": 2935494
        },
        {
          "month": "Temmuz",
          "consumption": 3295720
        },
        {
          "month": "Ağustos",
          "consumption": 3515151
        },
        {
          "month": "Eylül",
          "consumption": 2896293
        },
        {
          "month": "Ekim",
          "consumption": 2439088
        },
        {
          "month": "Kasım",
          "consumption": 2749929
        },
        {
          "month": "Aralık",
          "consumption": 2985261
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 2854961
        },
        {
          "month": "Şubat",
          "consumption": 2755112
        },
        {
          "month": "Mart",
          "consumption": 2429834
        },
        {
          "month": "Nisan",
          "consumption": 2236031
        },
        {
          "month": "Mayıs",
          "consumption": 2673186
        },
        {
          "month": "Haziran",
          "consumption": 2718084
        },
        {
          "month": "Temmuz",
          "consumption": 2849072
        },
        {
          "month": "Ağustos",
          "consumption": 3049738
        },
        {
          "month": "Eylül",
          "consumption": 2880257
        },
        {
          "month": "Ekim",
          "consumption": 2531810
        },
        {
          "month": "Kasım",
          "consumption": 2719486
        },
        {
          "month": "Aralık",
          "consumption": 2596335
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 2399978
        },
        {
          "month": "Şubat",
          "consumption": 2575496
        },
        {
          "month": "Mart",
          "consumption": 2492393
        },
        {
          "month": "Nisan",
          "consumption": 2086210
        },
        {
          "month": "Mayıs",
          "consumption": 2526896
        },
        {
          "month": "Haziran",
          "consumption": 2679089
        },
        {
          "month": "Temmuz",
          "consumption": 2788834
        },
        {
          "month": "Ağustos",
          "consumption": 2675571
        },
        {
          "month": "Eylül",
          "consumption": 2511129
        },
        {
          "month": "Ekim",
          "consumption": 2531573
        },
        {
          "month": "Kasım",
          "consumption": 2336420
        },
        {
          "month": "Aralık",
          "consumption": 2416889
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 2274713
        },
        {
          "month": "Şubat",
          "consumption": 2227773
        },
        {
          "month": "Mart",
          "consumption": 2302680
        },
        {
          "month": "Nisan",
          "consumption": 2257722
        },
        {
          "month": "Mayıs",
          "consumption": 2379003
        },
        {
          "month": "Haziran",
          "consumption": 2828361
        },
        {
          "month": "Temmuz",
          "consumption": 2928071
        },
        {
          "month": "Ağustos",
          "consumption": 2967586
        },
        {
          "month": "Eylül",
          "consumption": 2673952
        },
        {
          "month": "Ekim",
          "consumption": 2126194
        },
        {
          "month": "Kasım",
          "consumption": 2573947
        },
        {
          "month": "Aralık",
          "consumption": 2319692
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 2454421
        },
        {
          "month": "Şubat",
          "consumption": 2241165
        },
        {
          "month": "Mart",
          "consumption": 2241795
        },
        {
          "month": "Nisan",
          "consumption": 1894249
        },
        {
          "month": "Mayıs",
          "consumption": 2050037
        },
        {
          "month": "Haziran",
          "consumption": 2506033
        },
        {
          "month": "Temmuz",
          "consumption": 2530867
        },
        {
          "month": "Ağustos",
          "consumption": 2761695
        },
        {
          "month": "Eylül",
          "consumption": 2503345
        },
        {
          "month": "Ekim",
          "consumption": 2112383
        },
        {
          "month": "Kasım",
          "consumption": 2316676
        },
        {
          "month": "Aralık",
          "consumption": 2493855
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 624936
        },
        {
          "month": "Şubat",
          "consumption": 710670
        },
        {
          "month": "Mart",
          "consumption": 734166
        },
        {
          "month": "Nisan",
          "consumption": 811953
        },
        {
          "month": "Mayıs",
          "consumption": 952614
        },
        {
          "month": "Haziran",
          "consumption": 893447
        },
        {
          "month": "Temmuz",
          "consumption": 993839
        },
        {
          "month": "Ağustos",
          "consumption": 1118431
        },
        {
          "month": "Eylül",
          "consumption": 827306
        },
        {
          "month": "Ekim",
          "consumption": 915603
        },
        {
          "month": "Kasım",
          "consumption": 666933
        },
        {
          "month": "Aralık",
          "consumption": 701966
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 729668
        },
        {
          "month": "Şubat",
          "consumption": 634588
        },
        {
          "month": "Mart",
          "consumption": 640474
        },
        {
          "month": "Nisan",
          "consumption": 886686
        },
        {
          "month": "Mayıs",
          "consumption": 794796
        },
        {
          "month": "Haziran",
          "consumption": 898181
        },
        {
          "month": "Temmuz",
          "consumption": 966819
        },
        {
          "month": "Ağustos",
          "consumption": 1074040
        },
        {
          "month": "Eylül",
          "consumption": 755834
        },
        {
          "month": "Ekim",
          "consumption": 787979
        },
        {
          "month": "Kasım",
          "consumption": 712372
        },
        {
          "month": "Aralık",
          "consumption": 561411
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 523820
        },
        {
          "month": "Şubat",
          "consumption": 562779
        },
        {
          "month": "Mart",
          "consumption": 677259
        },
        {
          "month": "Nisan",
          "consumption": 840390
        },
        {
          "month": "Mayıs",
          "consumption": 864506
        },
        {
          "month": "Haziran",
          "consumption": 769473
        },
        {
          "month": "Temmuz",
          "consumption": 842125
        },
        {
          "month": "Ağustos",
          "consumption": 926583
        },
        {
          "month": "Eylül",
          "consumption": 870446
        },
        {
          "month": "Ekim",
          "consumption": 717158
        },
        {
          "month": "Kasım",
          "consumption": 678277
        },
        {
          "month": "Aralık",
          "consumption": 527606
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 601526
        },
        {
          "month": "Şubat",
          "consumption": 503110
        },
        {
          "month": "Mart",
          "consumption": 726510
        },
        {
          "month": "Nisan",
          "consumption": 630269
        },
        {
          "month": "Mayıs",
          "consumption": 870542
        },
        {
          "month": "Haziran",
          "consumption": 729107
        },
        {
          "month": "Temmuz",
          "consumption": 1021130
        },
        {
          "month": "Ağustos",
          "consumption": 786842
        },
        {
          "month": "Eylül",
          "consumption": 803702
        },
        {
          "month": "Ekim",
          "consumption": 740663
        },
        {
          "month": "Kasım",
          "consumption": 612788
        },
        {
          "month": "Aralık",
          "consumption": 642489
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 591822
        },
        {
          "month": "Şubat",
          "consumption": 536935
        },
        {
          "month": "Mart",
          "consumption": 658512
        },
        {
          "month": "Nisan",
          "consumption": 738381
        },
        {
          "month": "Mayıs",
          "consumption": 783529
        },
        {
          "month": "Haziran",
          "consumption": 769567
        },
        {
          "month": "Temmuz",
          "consumption": 849187
        },
        {
          "month": "Ağustos",
          "consumption": 940675
        },
        {
          "month": "Eylül",
          "consumption": 666181
        },
        {
          "month": "Ekim",
          "consumption": 605183
        },
        {
          "month": "Kasım",
          "consumption": 562404
        },
        {
          "month": "Aralık",
          "consumption": 521439
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 4423.07
        },
        {
          "month": "Şubat",
          "emissions": 3836.49
        },
        {
          "month": "Mart",
          "emissions": 4055.01
        },
        {
          "month": "Nisan",
          "emissions": 3143.2
        },
        {
          "month": "Mayıs",
          "emissions": 2919.87
        },
        {
          "month": "Haziran",
          "emissions": 3333.7
        },
        {
          "month": "Temmuz",
          "emissions": 4141.34
        },
        {
          "month": "Ağustos",
          "emissions": 3782.17
        },
        {
          "month": "Eylül",
          "emissions": 3582.63
        },
        {
          "month": "Ekim",
          "emissions": 3222.75
        },
        {
          "month": "Kasım",
          "emissions": 4045.74
        },
        {
          "month": "Aralık",
          "emissions": 4650.25
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 4258.49
        },
        {
          "month": "Şubat",
          "emissions": 3790.74
        },
        {
          "month": "Mart",
          "emissions": 3286.49
        },
        {
          "month": "Nisan",
          "emissions": 3130.95
        },
        {
          "month": "Mayıs",
          "emissions": 3044.03
        },
        {
          "month": "Haziran",
          "emissions": 3627.14
        },
        {
          "month": "Temmuz",
          "emissions": 3646.03
        },
        {
          "month": "Ağustos",
          "emissions": 3528.55
        },
        {
          "month": "Eylül",
          "emissions": 2995.86
        },
        {
          "month": "Ekim",
          "emissions": 3027.14
        },
        {
          "month": "Kasım",
          "emissions": 3644.39
        },
        {
          "month": "Aralık",
          "emissions": 3715.69
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 3861.23
        },
        {
          "month": "Şubat",
          "emissions": 3929.08
        },
        {
          "month": "Mart",
          "emissions": 2974.1
        },
        {
          "month": "Nisan",
          "emissions": 3019.53
        },
        {
          "month": "Mayıs",
          "emissions": 3034.1
        },
        {
          "month": "Haziran",
          "emissions": 3110.64
        },
        {
          "month": "Temmuz",
          "emissions": 3468.89
        },
        {
          "month": "Ağustos",
          "emissions": 3265.24
        },
        {
          "month": "Eylül",
          "emissions": 3002.11
        },
        {
          "month": "Ekim",
          "emissions": 2768.86
        },
        {
          "month": "Kasım",
          "emissions": 3465.41
        },
        {
          "month": "Aralık",
          "emissions": 3891.22
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 3282.36
        },
        {
          "month": "Şubat",
          "emissions": 3421.9
        },
        {
          "month": "Mart",
          "emissions": 3238.25
        },
        {
          "month": "Nisan",
          "emissions": 2584.93
        },
        {
          "month": "Mayıs",
          "emissions": 2390.23
        },
        {
          "month": "Haziran",
          "emissions": 2832.21
        },
        {
          "month": "Temmuz",
          "emissions": 3076.15
        },
        {
          "month": "Ağustos",
          "emissions": 3364.24
        },
        {
          "month": "Eylül",
          "emissions": 2641.09
        },
        {
          "month": "Ekim",
          "emissions": 2534.45
        },
        {
          "month": "Kasım",
          "emissions": 3371.1
        },
        {
          "month": "Aralık",
          "emissions": 3602.69
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 3419.39
        },
        {
          "month": "Şubat",
          "emissions": 2909.54
        },
        {
          "month": "Mart",
          "emissions": 2821.57
        },
        {
          "month": "Nisan",
          "emissions": 2282.59
        },
        {
          "month": "Mayıs",
          "emissions": 2304.02
        },
        {
          "month": "Haziran",
          "emissions": 3000.72
        },
        {
          "month": "Temmuz",
          "emissions": 2960.84
        },
        {
          "month": "Ağustos",
          "emissions": 3307.12
        },
        {
          "month": "Eylül",
          "emissions": 2745.58
        },
        {
          "month": "Ekim",
          "emissions": 2706.55
        },
        {
          "month": "Kasım",
          "emissions": 2996.08
        },
        {
          "month": "Aralık",
          "emissions": 3022.99
        }
      ]
    }
  },
  {
    "id": 19,
    "name": "Erzurum Vali Konağı",
    "type": "Kamu",
    "address": "Yakutiye, Erzurum",
    "latitude": 39.9043,
    "longitude": 41.2678,
    "area": 5000,
    "floors": 2,
    "year": 1985,
    "scores": {
      "ENV-E01": "E",
      "ENV-E02": "400+",
      "ENV-E03": "400+",
      "ENV-E04": "Kömür/Fuel-oil",
      "ENV-E05": "Düşük",
      "ENV-E06": "Pencere Tipi",
      "ENV-E07": "Düşük",
      "ENV-E08": "Yok",
      "ENV-E09": "1.2+",
      "ENV-E10": "Yok",
      "ENV-E11": "Tek Cam",
      "ENV-E12": "4.0+",
      "ENV-E13": "Standart",
      "ENV-R01": "Yok",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "<%1",
      "ENV-C01": "150+",
      "ENV-C02": "Yüksek",
      "ENV-C03": "Yüksek",
      "ENV-C04": "Hedef Yok",
      "ENV-C05": "Yok",
      "ENV-W01": "2500+",
      "ENV-W02": ">5.0 m³/m²",
      "ENV-W03": "Yok",
      "ENV-W04": "Yok",
      "ENV-W05": "Yok",
      "ENV-A01": "Yok",
      "ENV-A02": "<%30",
      "ENV-A03": "Var",
      "ENV-A04": "Uygun Değil",
      "ENV-L01": "Yok/Süresi Dolmuş",
      "ENV-L02": "Yok/Süresi Dolmuş",
      "ENV-L03": "Yüksek",
      "ENV-L04": "Yüksek",
      "ENV-L05": "Var",
      "ENV-L06": "Yok",
      "ENV-L08": "<%15",
      "ENV-L09": "Düşük",
      "ENV-P01": "Yüksek",
      "ENV-P02": "Yok",
      "ENV-P03": "Yüksek",
      "ENV-P04": "Yüksek",
      "ENV-P05": "Yüksek",
      "ENV-P08": "Yüksek",
      "ENV-P09": "Yüksek Riskli Bölge",
      "ENV-T01": "Yüksek",
      "ENV-T02": "Uyumsuz",
      "ENV-T03": "Düşük",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Yok/Süresi Dolmuş",
      "ENV-M01": ">%50",
      "ENV-M02": "Yok",
      "ENV-M03": "<%10",
      "ENV-U01": "Orta",
      "ENV-U02": "Düşük",
      "ENV-U03": "Yok",
      "ENV-U05": "Yok",
      "ENV-B01": "Manuel",
      "ENV-B02": "Yok",
      "ENV-B03": "Yok",
      "SOC-HS01": "Yok/Süresi Dolmuş",
      "SOC-HS02": "Yok/Süresi Dolmuş",
      "SOC-HS03": "Uygun Değil",
      "SOC-HS04": "Yok",
      "SOC-HS05": "Yok",
      "SOC-HS06": "Yok",
      "SOC-HS07": ">1200 ppm",
      "SOC-HS08": "Yok/Süresi Dolmuş",
      "SOC-HS09": "Yok",
      "SOC-AC01": "Uygun Değil",
      "SOC-AC02": "Yok",
      "SOC-AC03": "Yok",
      "SOC-AC04": "Yok",
      "SOC-AC05": "Yok",
      "SOC-AC06": "Yakın",
      "SOC-AC07": "Uygun Değil",
      "SOC-CF01": "<%30",
      "SOC-CF02": "Yetersiz",
      "SOC-CF03": "Yok",
      "SOC-CF04": "Yok",
      "SOC-CF05": "Zayıf",
      "SOC-CF06": ">65 dB",
      "SOC-CF07": "<6 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "Yok",
      "SOC-LB02": "Yok/Süresi Dolmuş",
      "SOC-LB03": "Düşük",
      "SOC-LB04": "Yok",
      "SOC-LB05": "Yok",
      "SOC-LB06": "Uyumsuz",
      "SOC-CM01": "Var",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Yok",
      "SOC-CM05": "Kısmi",
      "SOC-CM06": "Düşük",
      "SOC-CM07": "<%30",
      "SOC-TN01": "<%50",
      "SOC-TN02": "Yok",
      "SOC-TN03": "Yok",
      "SOC-TN04": "Yok",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Yok",
      "SOC-SC01": "Temel",
      "SOC-SC02": "İyi",
      "SOC-SC03": "İş Saati",
      "SOC-SC04": "Var",
      "SOC-SC05": "Temel",
      "SOC-SC06": "Temel",
      "SOC-EM01": "Yok/Süresi Dolmuş",
      "SOC-EM02": "Hiç",
      "SOC-EM03": "Hiç",
      "SOC-EM04": "Yok",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Yakın",
      "SOC-EM07": "Yok",
      "SOC-SI01": "Var",
      "SOC-SI02": "Orta",
      "SOC-SI03": "Yakın",
      "SOC-SI04": "Yakın",
      "SOC-SI05": "Orta",
      "SOC-SI06": "Yakın",
      "SOC-SI07": "Yakın",
      "SOC-AH01": ">%10",
      "SOC-AH02": "Yüksek",
      "SOC-AH03": "Var",
      "SOC-AH04": "Temel",
      "SOC-WB01": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "ADSL",
      "SOC-DG02": "Yok",
      "SOC-DG03": "Kısmi",
      "SOC-DG04": "Yok",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Aktif",
      "GOV-OW04": "Yok/Süresi Dolmuş",
      "GOV-OW05": "Uygun Değil",
      "GOV-OW06": "Yok/Süresi Dolmuş",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "Temiz",
      "GOV-CS01": "Uygun Değil",
      "GOV-CS02": "Yok/Süresi Dolmuş",
      "GOV-CS03": "Yok/Süresi Dolmuş",
      "GOV-CS04": "Yok",
      "GOV-CS05": "Yok/Süresi Dolmuş",
      "GOV-CS06": "Yok/Süresi Dolmuş",
      "GOV-CT01": "Kağıt",
      "GOV-CT02": "Yok",
      "GOV-CT03": "10+",
      "GOV-CT04": "Yüksek",
      "GOV-CT05": "Düşük",
      "GOV-CT06": "Değişken",
      "GOV-CT07": "Yok",
      "GOV-CT08": "Yok/Süresi Dolmuş",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Yok/Süresi Dolmuş",
      "GOV-LC03": "Yok/Süresi Dolmuş",
      "GOV-LC04": "Yok/Süresi Dolmuş",
      "GOV-LC05": "Yok/Süresi Dolmuş",
      "GOV-LC06": "Yok/Süresi Dolmuş",
      "GOV-TR01": "İyi",
      "GOV-TR02": "Yok/Süresi Dolmuş",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Yıllık",
      "GOV-TR05": "Temel",
      "GOV-RM01": "Yok",
      "GOV-RM02": "Yok/Süresi Dolmuş",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Yetersiz",
      "GOV-RM05": "Yok/Süresi Dolmuş",
      "GOV-RM06": "Yok/Süresi Dolmuş",
      "GOV-RM07": "Yüksek",
      "GOV-ET01": "Temel",
      "GOV-ET02": "Temel",
      "GOV-ET03": "Yok",
      "GOV-ET04": "Temel",
      "GOV-DP01": "Uygun Değil",
      "GOV-DP02": "Yok",
      "GOV-DP03": "Yok",
      "GOV-DP04": "Var",
      "GOV-DP05": "Yok",
      "GOV-DP06": "Yok/Süresi Dolmuş",
      "GOV-SP01": "Yok",
      "GOV-SP02": "Yok",
      "GOV-SP03": "Yüksek",
      "GOV-SP04": "Hiç",
      "GOV-SP05": "Yok",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Yok",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Yok",
      "GOV-PM02": "Kağıt",
      "GOV-PM03": "Hiç",
      "GOV-PM04": "<%70",
      "GOV-PM05": "Düşük",
      "GOV-PM06": "<%60",
      "GOV-SG01": "Hedef Yok",
      "GOV-SG02": "Yok",
      "GOV-SG03": "Belirsiz",
      "GOV-SG04": "Yok",
      "GOV-SG05": "Yok",
      "GOV-SG06": "Yok",
      "ENV-W06": "Kısmen",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Düşük",
      "ENV-P07": "Orta",
      "ENV-T04": "Yüksek",
      "ENV-T05": "Yüksek",
      "ENV-T06": "Orta-Yüksek",
      "ENV-S03": "Yok",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "Yok",
      "ENV-M05": "Yok",
      "ENV-U04": "2-5",
      "ENV-U06": "Yakın",
      "ENV-B04": "0-20",
      "ENV-B05": "Yok",
      "SOC-HS10": "Kısmen",
      "SOC-AC08": "3-5",
      "SOC-LB07": "Yok",
      "SOC-LB08": "3-5",
      "SOC-TN07": "Yok",
      "SOC-AH05": "Orta-Yüksek",
      "SOC-AH06": "Var",
      "SOC-WB06": "Yok",
      "SOC-WB07": "3-5",
      "GOV-CS07": "Yok",
      "GOV-LC07": "Var",
      "GOV-LC08": "Uygun Değil",
      "GOV-LC09": "Orta-Yüksek",
      "GOV-TR06": "Orta-Yüksek",
      "GOV-TR07": "Uygun Değil",
      "GOV-RM08": "Yok",
      "GOV-ET05": "Orta-Yüksek",
      "GOV-ET06": "Yok",
      "GOV-ET07": "Çok Sık",
      "GOV-SP06": "Yok",
      "GOV-PM07": "Yok/Süresi Dolmuş"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 1199717
        },
        {
          "month": "Şubat",
          "consumption": 1124137
        },
        {
          "month": "Mart",
          "consumption": 1066078
        },
        {
          "month": "Nisan",
          "consumption": 978032
        },
        {
          "month": "Mayıs",
          "consumption": 987180
        },
        {
          "month": "Haziran",
          "consumption": 1300677
        },
        {
          "month": "Temmuz",
          "consumption": 1482283
        },
        {
          "month": "Ağustos",
          "consumption": 1354273
        },
        {
          "month": "Eylül",
          "consumption": 1215880
        },
        {
          "month": "Ekim",
          "consumption": 1057252
        },
        {
          "month": "Kasım",
          "consumption": 1028093
        },
        {
          "month": "Aralık",
          "consumption": 1098142
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 1054294
        },
        {
          "month": "Şubat",
          "consumption": 1062635
        },
        {
          "month": "Mart",
          "consumption": 1079840
        },
        {
          "month": "Nisan",
          "consumption": 1080395
        },
        {
          "month": "Mayıs",
          "consumption": 1057888
        },
        {
          "month": "Haziran",
          "consumption": 1242387
        },
        {
          "month": "Temmuz",
          "consumption": 1205715
        },
        {
          "month": "Ağustos",
          "consumption": 1229650
        },
        {
          "month": "Eylül",
          "consumption": 1095634
        },
        {
          "month": "Ekim",
          "consumption": 1054261
        },
        {
          "month": "Kasım",
          "consumption": 1097007
        },
        {
          "month": "Aralık",
          "consumption": 1158194
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 1059857
        },
        {
          "month": "Şubat",
          "consumption": 1105944
        },
        {
          "month": "Mart",
          "consumption": 977465
        },
        {
          "month": "Nisan",
          "consumption": 971405
        },
        {
          "month": "Mayıs",
          "consumption": 980737
        },
        {
          "month": "Haziran",
          "consumption": 1052325
        },
        {
          "month": "Temmuz",
          "consumption": 1154210
        },
        {
          "month": "Ağustos",
          "consumption": 1358589
        },
        {
          "month": "Eylül",
          "consumption": 1066304
        },
        {
          "month": "Ekim",
          "consumption": 1037958
        },
        {
          "month": "Kasım",
          "consumption": 1094459
        },
        {
          "month": "Aralık",
          "consumption": 1080431
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 1020974
        },
        {
          "month": "Şubat",
          "consumption": 965657
        },
        {
          "month": "Mart",
          "consumption": 901400
        },
        {
          "month": "Nisan",
          "consumption": 930940
        },
        {
          "month": "Mayıs",
          "consumption": 932425
        },
        {
          "month": "Haziran",
          "consumption": 1101943
        },
        {
          "month": "Temmuz",
          "consumption": 1225252
        },
        {
          "month": "Ağustos",
          "consumption": 1073030
        },
        {
          "month": "Eylül",
          "consumption": 1003715
        },
        {
          "month": "Ekim",
          "consumption": 908971
        },
        {
          "month": "Kasım",
          "consumption": 1076959
        },
        {
          "month": "Aralık",
          "consumption": 1019086
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 979974
        },
        {
          "month": "Şubat",
          "consumption": 884297
        },
        {
          "month": "Mart",
          "consumption": 884333
        },
        {
          "month": "Nisan",
          "consumption": 783634
        },
        {
          "month": "Mayıs",
          "consumption": 948853
        },
        {
          "month": "Haziran",
          "consumption": 938746
        },
        {
          "month": "Temmuz",
          "consumption": 1088764
        },
        {
          "month": "Ağustos",
          "consumption": 1130077
        },
        {
          "month": "Eylül",
          "consumption": 1060548
        },
        {
          "month": "Ekim",
          "consumption": 916457
        },
        {
          "month": "Kasım",
          "consumption": 1011233
        },
        {
          "month": "Aralık",
          "consumption": 1040341
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 258406
        },
        {
          "month": "Şubat",
          "consumption": 258027
        },
        {
          "month": "Mart",
          "consumption": 333232
        },
        {
          "month": "Nisan",
          "consumption": 325245
        },
        {
          "month": "Mayıs",
          "consumption": 340499
        },
        {
          "month": "Haziran",
          "consumption": 456080
        },
        {
          "month": "Temmuz",
          "consumption": 426778
        },
        {
          "month": "Ağustos",
          "consumption": 446457
        },
        {
          "month": "Eylül",
          "consumption": 392903
        },
        {
          "month": "Ekim",
          "consumption": 326291
        },
        {
          "month": "Kasım",
          "consumption": 271078
        },
        {
          "month": "Aralık",
          "consumption": 315448
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 279330
        },
        {
          "month": "Şubat",
          "consumption": 243948
        },
        {
          "month": "Mart",
          "consumption": 319361
        },
        {
          "month": "Nisan",
          "consumption": 312286
        },
        {
          "month": "Mayıs",
          "consumption": 389288
        },
        {
          "month": "Haziran",
          "consumption": 354012
        },
        {
          "month": "Temmuz",
          "consumption": 455344
        },
        {
          "month": "Ağustos",
          "consumption": 430939
        },
        {
          "month": "Eylül",
          "consumption": 396687
        },
        {
          "month": "Ekim",
          "consumption": 316381
        },
        {
          "month": "Kasım",
          "consumption": 329102
        },
        {
          "month": "Aralık",
          "consumption": 235557
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 272353
        },
        {
          "month": "Şubat",
          "consumption": 244500
        },
        {
          "month": "Mart",
          "consumption": 307862
        },
        {
          "month": "Nisan",
          "consumption": 314503
        },
        {
          "month": "Mayıs",
          "consumption": 361670
        },
        {
          "month": "Haziran",
          "consumption": 393130
        },
        {
          "month": "Temmuz",
          "consumption": 361229
        },
        {
          "month": "Ağustos",
          "consumption": 366662
        },
        {
          "month": "Eylül",
          "consumption": 319565
        },
        {
          "month": "Ekim",
          "consumption": 279203
        },
        {
          "month": "Kasım",
          "consumption": 267626
        },
        {
          "month": "Aralık",
          "consumption": 265189
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 202842
        },
        {
          "month": "Şubat",
          "consumption": 223646
        },
        {
          "month": "Mart",
          "consumption": 271946
        },
        {
          "month": "Nisan",
          "consumption": 291258
        },
        {
          "month": "Mayıs",
          "consumption": 271413
        },
        {
          "month": "Haziran",
          "consumption": 292876
        },
        {
          "month": "Temmuz",
          "consumption": 395867
        },
        {
          "month": "Ağustos",
          "consumption": 338064
        },
        {
          "month": "Eylül",
          "consumption": 285141
        },
        {
          "month": "Ekim",
          "consumption": 292716
        },
        {
          "month": "Kasım",
          "consumption": 274178
        },
        {
          "month": "Aralık",
          "consumption": 217355
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 229836
        },
        {
          "month": "Şubat",
          "consumption": 194035
        },
        {
          "month": "Mart",
          "consumption": 249244
        },
        {
          "month": "Nisan",
          "consumption": 250193
        },
        {
          "month": "Mayıs",
          "consumption": 292952
        },
        {
          "month": "Haziran",
          "consumption": 355491
        },
        {
          "month": "Temmuz",
          "consumption": 335337
        },
        {
          "month": "Ağustos",
          "consumption": 397282
        },
        {
          "month": "Eylül",
          "consumption": 271717
        },
        {
          "month": "Ekim",
          "consumption": 279576
        },
        {
          "month": "Kasım",
          "consumption": 270433
        },
        {
          "month": "Aralık",
          "consumption": 220889
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 2041.23
        },
        {
          "month": "Şubat",
          "emissions": 2035.03
        },
        {
          "month": "Mart",
          "emissions": 1510.59
        },
        {
          "month": "Nisan",
          "emissions": 1609.66
        },
        {
          "month": "Mayıs",
          "emissions": 1312.41
        },
        {
          "month": "Haziran",
          "emissions": 1621.15
        },
        {
          "month": "Temmuz",
          "emissions": 1892.18
        },
        {
          "month": "Ağustos",
          "emissions": 1929.37
        },
        {
          "month": "Eylül",
          "emissions": 1636.75
        },
        {
          "month": "Ekim",
          "emissions": 1400.32
        },
        {
          "month": "Kasım",
          "emissions": 1598.07
        },
        {
          "month": "Aralık",
          "emissions": 2035.9
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 1810.08
        },
        {
          "month": "Şubat",
          "emissions": 1622.33
        },
        {
          "month": "Mart",
          "emissions": 1620.99
        },
        {
          "month": "Nisan",
          "emissions": 1307.67
        },
        {
          "month": "Mayıs",
          "emissions": 1296.03
        },
        {
          "month": "Haziran",
          "emissions": 1501.74
        },
        {
          "month": "Temmuz",
          "emissions": 1563.4
        },
        {
          "month": "Ağustos",
          "emissions": 1659.79
        },
        {
          "month": "Eylül",
          "emissions": 1344.27
        },
        {
          "month": "Ekim",
          "emissions": 1261.23
        },
        {
          "month": "Kasım",
          "emissions": 1510.67
        },
        {
          "month": "Aralık",
          "emissions": 1805.07
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 1668.97
        },
        {
          "month": "Şubat",
          "emissions": 1667.64
        },
        {
          "month": "Mart",
          "emissions": 1575.88
        },
        {
          "month": "Nisan",
          "emissions": 1297.39
        },
        {
          "month": "Mayıs",
          "emissions": 1339.53
        },
        {
          "month": "Haziran",
          "emissions": 1589.03
        },
        {
          "month": "Temmuz",
          "emissions": 1567.1
        },
        {
          "month": "Ağustos",
          "emissions": 1441.08
        },
        {
          "month": "Eylül",
          "emissions": 1491.78
        },
        {
          "month": "Ekim",
          "emissions": 1336.79
        },
        {
          "month": "Kasım",
          "emissions": 1411.85
        },
        {
          "month": "Aralık",
          "emissions": 1621.29
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 1574.36
        },
        {
          "month": "Şubat",
          "emissions": 1688.86
        },
        {
          "month": "Mart",
          "emissions": 1327.97
        },
        {
          "month": "Nisan",
          "emissions": 1272.63
        },
        {
          "month": "Mayıs",
          "emissions": 1038.42
        },
        {
          "month": "Haziran",
          "emissions": 1327.73
        },
        {
          "month": "Temmuz",
          "emissions": 1368.62
        },
        {
          "month": "Ağustos",
          "emissions": 1544.86
        },
        {
          "month": "Eylül",
          "emissions": 1351.53
        },
        {
          "month": "Ekim",
          "emissions": 1165.1
        },
        {
          "month": "Kasım",
          "emissions": 1416.53
        },
        {
          "month": "Aralık",
          "emissions": 1404.45
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 1569.31
        },
        {
          "month": "Şubat",
          "emissions": 1490.59
        },
        {
          "month": "Mart",
          "emissions": 1148.45
        },
        {
          "month": "Nisan",
          "emissions": 1023.94
        },
        {
          "month": "Mayıs",
          "emissions": 974.63
        },
        {
          "month": "Haziran",
          "emissions": 1266.63
        },
        {
          "month": "Temmuz",
          "emissions": 1257.8
        },
        {
          "month": "Ağustos",
          "emissions": 1374.34
        },
        {
          "month": "Eylül",
          "emissions": 1305.73
        },
        {
          "month": "Ekim",
          "emissions": 1021.87
        },
        {
          "month": "Kasım",
          "emissions": 1185.22
        },
        {
          "month": "Aralık",
          "emissions": 1532.44
        }
      ]
    }
  },
  {
    "id": 20,
    "name": "Tekirdağ Lojistik Depo",
    "type": "Lojistik",
    "address": "Süleymanpaşa, Tekirdağ",
    "latitude": 40.9833,
    "longitude": 27.5167,
    "area": 30000,
    "floors": 1,
    "year": 2009,
    "scores": {
      "ENV-E01": "D",
      "ENV-E02": "150-250",
      "ENV-E03": "250-400",
      "ENV-E04": "Doğalgaz",
      "ENV-E05": "Düşük",
      "ENV-E06": "Split Klima",
      "ENV-E07": "Düşük",
      "ENV-E08": "Kısmi",
      "ENV-E09": "0.8-1.2",
      "ENV-E10": "Yok",
      "ENV-E11": "Tek Cam",
      "ENV-E12": "2.5-4.0",
      "ENV-E13": "Standart",
      "ENV-R01": "Yok",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "<%1",
      "ENV-C01": "100-150",
      "ENV-C02": "Yüksek",
      "ENV-C03": "Yüksek",
      "ENV-C04": "Hedef Yok",
      "ENV-C05": "Yok",
      "ENV-W01": "1500-2500",
      "ENV-W02": "2.0-5.0 m³/m²",
      "ENV-W03": "Yok",
      "ENV-W04": "Yok",
      "ENV-W05": "Yok",
      "ENV-A01": "Yok",
      "ENV-A02": "<%30",
      "ENV-A03": "Yok",
      "ENV-A04": "Kısmen",
      "ENV-L01": "Süresi Dolmak Üzere",
      "ENV-L02": "Süresi Dolmak Üzere",
      "ENV-L03": "Orta-Yüksek",
      "ENV-L04": "Yüksek",
      "ENV-L05": "Yok",
      "ENV-L06": "Var",
      "ENV-L08": "<%15",
      "ENV-L09": "Düşük",
      "ENV-P01": "Orta-Yüksek",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Yüksek",
      "ENV-P04": "Yüksek",
      "ENV-P05": "Orta-Yüksek",
      "ENV-P08": "Orta-Yüksek",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Yüksek",
      "ENV-T02": "Uyumsuz",
      "ENV-T03": "Düşük",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Yok/Süresi Dolmuş",
      "ENV-M01": ">%50",
      "ENV-M02": "Yok",
      "ENV-M03": "<%10",
      "ENV-U01": "Uzak",
      "ENV-U02": "Düşük",
      "ENV-U03": "Yok",
      "ENV-U05": "Yok",
      "ENV-B01": "Manuel",
      "ENV-B02": "Yok",
      "ENV-B03": "Yok",
      "SOC-HS01": "Süresi Dolmak Üzere",
      "SOC-HS02": "Süresi Dolmak Üzere",
      "SOC-HS03": "Kısmen",
      "SOC-HS04": "Temel",
      "SOC-HS05": "Temel",
      "SOC-HS06": "Var",
      "SOC-HS07": "1000-1200 ppm",
      "SOC-HS08": "Süresi Dolmak Üzere",
      "SOC-HS09": "Yok",
      "SOC-AC01": "Kısmen",
      "SOC-AC02": "Var",
      "SOC-AC03": "Yok",
      "SOC-AC04": "Yok",
      "SOC-AC05": "Yok",
      "SOC-AC06": "Orta",
      "SOC-AC07": "Kısmen",
      "SOC-CF01": "<%30",
      "SOC-CF02": "Yetersiz",
      "SOC-CF03": "Merkezi",
      "SOC-CF04": "Yok",
      "SOC-CF05": "Zayıf",
      "SOC-CF06": "55-65 dB",
      "SOC-CF07": "6-8 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "Temel",
      "SOC-LB02": "Süresi Dolmak Üzere",
      "SOC-LB03": "Düşük",
      "SOC-LB04": "Temel",
      "SOC-LB05": "Temel",
      "SOC-LB06": "Kısmen Uyumlu",
      "SOC-CM01": "Yok",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Yok",
      "SOC-CM05": "Kapalı",
      "SOC-CM06": "Düşük",
      "SOC-CM07": "<%30",
      "SOC-TN01": "%50-70",
      "SOC-TN02": "Yok",
      "SOC-TN03": "Tek Kanal",
      "SOC-TN04": "Temel",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Temel",
      "SOC-SC01": "İyi",
      "SOC-SC02": "İyi",
      "SOC-SC03": "7/24",
      "SOC-SC04": "Var",
      "SOC-SC05": "İyi",
      "SOC-SC06": "İyi",
      "SOC-EM01": "Süresi Dolmak Üzere",
      "SOC-EM02": "2+ Yıl",
      "SOC-EM03": "Hiç",
      "SOC-EM04": "Yok",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Orta",
      "SOC-EM07": "Yok",
      "SOC-SI01": "Yok",
      "SOC-SI02": "Düşük",
      "SOC-SI03": "Orta",
      "SOC-SI04": "Orta",
      "SOC-SI05": "Uzak",
      "SOC-SI06": "Orta",
      "SOC-SI07": "Uzak",
      "SOC-AH01": "<%5",
      "SOC-AH02": "Düşük",
      "SOC-AH03": "Yok",
      "SOC-AH04": "Yok",
      "SOC-WB01": "Yok",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "Fiber",
      "SOC-DG02": "Temel",
      "SOC-DG03": "Kısmi",
      "SOC-DG04": "Yok",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Pasif",
      "GOV-OW04": "Süresi Dolmak Üzere",
      "GOV-OW05": "Kısmen",
      "GOV-OW06": "Süresi Dolmak Üzere",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "İhlal",
      "GOV-CS01": "Kısmen",
      "GOV-CS02": "Süresi Dolmak Üzere",
      "GOV-CS03": "Süresi Dolmak Üzere",
      "GOV-CS04": "Yok",
      "GOV-CS05": "Süresi Dolmak Üzere",
      "GOV-CS06": "Yok/Süresi Dolmuş",
      "GOV-CT01": "Karma",
      "GOV-CT02": "Yok",
      "GOV-CT03": "5-10",
      "GOV-CT04": "Orta-Yüksek",
      "GOV-CT05": "Düşük",
      "GOV-CT06": "Değişken",
      "GOV-CT07": "Kısmi",
      "GOV-CT08": "Süresi Dolmak Üzere",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Süresi Dolmak Üzere",
      "GOV-LC03": "Süresi Dolmak Üzere",
      "GOV-LC04": "Yok/Süresi Dolmuş",
      "GOV-LC05": "Yok/Süresi Dolmuş",
      "GOV-LC06": "Yok/Süresi Dolmuş",
      "GOV-TR01": "Temel",
      "GOV-TR02": "Süresi Dolmak Üzere",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Yıllık",
      "GOV-TR05": "Yok",
      "GOV-RM01": "Yok",
      "GOV-RM02": "Süresi Dolmak Üzere",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Yetersiz",
      "GOV-RM05": "Süresi Dolmak Üzere",
      "GOV-RM06": "Yok/Süresi Dolmuş",
      "GOV-RM07": "Orta-Yüksek",
      "GOV-ET01": "Yok",
      "GOV-ET02": "Yok",
      "GOV-ET03": "Yok",
      "GOV-ET04": "Yok",
      "GOV-DP01": "Uygun Değil",
      "GOV-DP02": "Kısmi",
      "GOV-DP03": "Temel",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Yok",
      "GOV-DP06": "Yok/Süresi Dolmuş",
      "GOV-SP01": "Yok",
      "GOV-SP02": "Yok",
      "GOV-SP03": "Orta-Yüksek",
      "GOV-SP04": "Hiç",
      "GOV-SP05": "Yok",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Yok",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Yok",
      "GOV-PM02": "Kağıt",
      "GOV-PM03": "Hiç",
      "GOV-PM04": "<%70",
      "GOV-PM05": "Düşük",
      "GOV-PM06": "<%60",
      "GOV-SG01": "Hedef Yok",
      "GOV-SG02": "Yok",
      "GOV-SG03": "Belirsiz",
      "GOV-SG04": "Yok",
      "GOV-SG05": "Yok",
      "GOV-SG06": "Yok",
      "ENV-W06": "Yok",
      "ENV-L07": "Var - Güncel",
      "ENV-P06": "Orta-Yüksek",
      "ENV-P07": "Orta",
      "ENV-T04": "Yüksek",
      "ENV-T05": "Orta-Yüksek",
      "ENV-T06": "Orta",
      "ENV-S03": "Yok",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "Yok",
      "ENV-M05": "Yok",
      "ENV-U04": "1-2",
      "ENV-U06": "Çok Yakın",
      "ENV-B04": "20-40",
      "ENV-B05": "<%20",
      "SOC-HS10": "Var",
      "SOC-AC08": "1-2",
      "SOC-LB07": "<%25",
      "SOC-LB08": "5-6",
      "SOC-TN07": "Temel",
      "SOC-AH05": "Orta",
      "SOC-AH06": "Yok",
      "SOC-WB06": "Temel",
      "SOC-WB07": "5-6",
      "GOV-CS07": "Yok",
      "GOV-LC07": "Bilinmiyor",
      "GOV-LC08": "Uygun Değil",
      "GOV-LC09": "Orta",
      "GOV-TR06": "Orta",
      "GOV-TR07": "Kısmen",
      "GOV-RM08": "Nadiren",
      "GOV-ET05": "Orta",
      "GOV-ET06": "Temel",
      "GOV-ET07": "Sık",
      "GOV-SP06": "Yok",
      "GOV-PM07": "Süresi Dolmak Üzere"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 7430415
        },
        {
          "month": "Şubat",
          "consumption": 7027783
        },
        {
          "month": "Mart",
          "consumption": 6647187
        },
        {
          "month": "Nisan",
          "consumption": 6549400
        },
        {
          "month": "Mayıs",
          "consumption": 6798435
        },
        {
          "month": "Haziran",
          "consumption": 6778988
        },
        {
          "month": "Temmuz",
          "consumption": 7928090
        },
        {
          "month": "Ağustos",
          "consumption": 7463401
        },
        {
          "month": "Eylül",
          "consumption": 7349827
        },
        {
          "month": "Ekim",
          "consumption": 6589301
        },
        {
          "month": "Kasım",
          "consumption": 6823092
        },
        {
          "month": "Aralık",
          "consumption": 7140147
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 6880329
        },
        {
          "month": "Şubat",
          "consumption": 7167945
        },
        {
          "month": "Mart",
          "consumption": 5641494
        },
        {
          "month": "Nisan",
          "consumption": 6194762
        },
        {
          "month": "Mayıs",
          "consumption": 6011688
        },
        {
          "month": "Haziran",
          "consumption": 6685128
        },
        {
          "month": "Temmuz",
          "consumption": 7345895
        },
        {
          "month": "Ağustos",
          "consumption": 7131453
        },
        {
          "month": "Eylül",
          "consumption": 7313172
        },
        {
          "month": "Ekim",
          "consumption": 6321609
        },
        {
          "month": "Kasım",
          "consumption": 6365371
        },
        {
          "month": "Aralık",
          "consumption": 7407492
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 6718338
        },
        {
          "month": "Şubat",
          "consumption": 6832587
        },
        {
          "month": "Mart",
          "consumption": 5498602
        },
        {
          "month": "Nisan",
          "consumption": 5312735
        },
        {
          "month": "Mayıs",
          "consumption": 5451603
        },
        {
          "month": "Haziran",
          "consumption": 7296373
        },
        {
          "month": "Temmuz",
          "consumption": 6878428
        },
        {
          "month": "Ağustos",
          "consumption": 8129136
        },
        {
          "month": "Eylül",
          "consumption": 6517826
        },
        {
          "month": "Ekim",
          "consumption": 6126567
        },
        {
          "month": "Kasım",
          "consumption": 6045059
        },
        {
          "month": "Aralık",
          "consumption": 6922951
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 6564904
        },
        {
          "month": "Şubat",
          "consumption": 6018449
        },
        {
          "month": "Mart",
          "consumption": 6194101
        },
        {
          "month": "Nisan",
          "consumption": 5526974
        },
        {
          "month": "Mayıs",
          "consumption": 5241595
        },
        {
          "month": "Haziran",
          "consumption": 6152416
        },
        {
          "month": "Temmuz",
          "consumption": 7382850
        },
        {
          "month": "Ağustos",
          "consumption": 6874889
        },
        {
          "month": "Eylül",
          "consumption": 6607100
        },
        {
          "month": "Ekim",
          "consumption": 5592169
        },
        {
          "month": "Kasım",
          "consumption": 6488646
        },
        {
          "month": "Aralık",
          "consumption": 6429800
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 5623631
        },
        {
          "month": "Şubat",
          "consumption": 6142654
        },
        {
          "month": "Mart",
          "consumption": 5007510
        },
        {
          "month": "Nisan",
          "consumption": 4667984
        },
        {
          "month": "Mayıs",
          "consumption": 5181149
        },
        {
          "month": "Haziran",
          "consumption": 6241867
        },
        {
          "month": "Temmuz",
          "consumption": 6738008
        },
        {
          "month": "Ağustos",
          "consumption": 6656682
        },
        {
          "month": "Eylül",
          "consumption": 6468216
        },
        {
          "month": "Ekim",
          "consumption": 5716529
        },
        {
          "month": "Kasım",
          "consumption": 5209106
        },
        {
          "month": "Aralık",
          "consumption": 6249453
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 1538537
        },
        {
          "month": "Şubat",
          "consumption": 1821846
        },
        {
          "month": "Mart",
          "consumption": 1605363
        },
        {
          "month": "Nisan",
          "consumption": 1873052
        },
        {
          "month": "Mayıs",
          "consumption": 2374057
        },
        {
          "month": "Haziran",
          "consumption": 2513940
        },
        {
          "month": "Temmuz",
          "consumption": 2636738
        },
        {
          "month": "Ağustos",
          "consumption": 2561403
        },
        {
          "month": "Eylül",
          "consumption": 1976969
        },
        {
          "month": "Ekim",
          "consumption": 2240286
        },
        {
          "month": "Kasım",
          "consumption": 1585604
        },
        {
          "month": "Aralık",
          "consumption": 1528264
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 1527787
        },
        {
          "month": "Şubat",
          "consumption": 1818801
        },
        {
          "month": "Mart",
          "consumption": 1700144
        },
        {
          "month": "Nisan",
          "consumption": 2114812
        },
        {
          "month": "Mayıs",
          "consumption": 2047261
        },
        {
          "month": "Haziran",
          "consumption": 2002685
        },
        {
          "month": "Temmuz",
          "consumption": 2303684
        },
        {
          "month": "Ağustos",
          "consumption": 2486169
        },
        {
          "month": "Eylül",
          "consumption": 2233453
        },
        {
          "month": "Ekim",
          "consumption": 1826619
        },
        {
          "month": "Kasım",
          "consumption": 1637292
        },
        {
          "month": "Aralık",
          "consumption": 1423156
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 1505085
        },
        {
          "month": "Şubat",
          "consumption": 1527048
        },
        {
          "month": "Mart",
          "consumption": 1497193
        },
        {
          "month": "Nisan",
          "consumption": 1673061
        },
        {
          "month": "Mayıs",
          "consumption": 2178776
        },
        {
          "month": "Haziran",
          "consumption": 2138673
        },
        {
          "month": "Temmuz",
          "consumption": 2229437
        },
        {
          "month": "Ağustos",
          "consumption": 2083489
        },
        {
          "month": "Eylül",
          "consumption": 2263470
        },
        {
          "month": "Ekim",
          "consumption": 2111941
        },
        {
          "month": "Kasım",
          "consumption": 1515819
        },
        {
          "month": "Aralık",
          "consumption": 1409650
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 1359593
        },
        {
          "month": "Şubat",
          "consumption": 1425980
        },
        {
          "month": "Mart",
          "consumption": 1447082
        },
        {
          "month": "Nisan",
          "consumption": 1919422
        },
        {
          "month": "Mayıs",
          "consumption": 1652999
        },
        {
          "month": "Haziran",
          "consumption": 2311843
        },
        {
          "month": "Temmuz",
          "consumption": 2197583
        },
        {
          "month": "Ağustos",
          "consumption": 2089663
        },
        {
          "month": "Eylül",
          "consumption": 1984831
        },
        {
          "month": "Ekim",
          "consumption": 1660940
        },
        {
          "month": "Kasım",
          "consumption": 1758172
        },
        {
          "month": "Aralık",
          "consumption": 1431343
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 1278476
        },
        {
          "month": "Şubat",
          "consumption": 1391084
        },
        {
          "month": "Mart",
          "consumption": 1344654
        },
        {
          "month": "Nisan",
          "consumption": 1651363
        },
        {
          "month": "Mayıs",
          "consumption": 1556608
        },
        {
          "month": "Haziran",
          "consumption": 1756971
        },
        {
          "month": "Temmuz",
          "consumption": 1901076
        },
        {
          "month": "Ağustos",
          "consumption": 1785699
        },
        {
          "month": "Eylül",
          "consumption": 1595150
        },
        {
          "month": "Ekim",
          "consumption": 1841954
        },
        {
          "month": "Kasım",
          "consumption": 1389185
        },
        {
          "month": "Aralık",
          "consumption": 1347067
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 12647.24
        },
        {
          "month": "Şubat",
          "emissions": 11867.02
        },
        {
          "month": "Mart",
          "emissions": 9245.48
        },
        {
          "month": "Nisan",
          "emissions": 9114.65
        },
        {
          "month": "Mayıs",
          "emissions": 7927.87
        },
        {
          "month": "Haziran",
          "emissions": 10524.2
        },
        {
          "month": "Temmuz",
          "emissions": 11613.26
        },
        {
          "month": "Ağustos",
          "emissions": 10843.61
        },
        {
          "month": "Eylül",
          "emissions": 10044.6
        },
        {
          "month": "Ekim",
          "emissions": 8171.48
        },
        {
          "month": "Kasım",
          "emissions": 10419.04
        },
        {
          "month": "Aralık",
          "emissions": 11974.75
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 10314.25
        },
        {
          "month": "Şubat",
          "emissions": 11453.14
        },
        {
          "month": "Mart",
          "emissions": 8788.75
        },
        {
          "month": "Nisan",
          "emissions": 8979.58
        },
        {
          "month": "Mayıs",
          "emissions": 7398.68
        },
        {
          "month": "Haziran",
          "emissions": 10165.37
        },
        {
          "month": "Temmuz",
          "emissions": 11040.59
        },
        {
          "month": "Ağustos",
          "emissions": 10465.96
        },
        {
          "month": "Eylül",
          "emissions": 8106.68
        },
        {
          "month": "Ekim",
          "emissions": 8700.36
        },
        {
          "month": "Kasım",
          "emissions": 10319.28
        },
        {
          "month": "Aralık",
          "emissions": 11708.05
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 9685.1
        },
        {
          "month": "Şubat",
          "emissions": 9487.4
        },
        {
          "month": "Mart",
          "emissions": 9204.25
        },
        {
          "month": "Nisan",
          "emissions": 7480.68
        },
        {
          "month": "Mayıs",
          "emissions": 7947.32
        },
        {
          "month": "Haziran",
          "emissions": 8996.34
        },
        {
          "month": "Temmuz",
          "emissions": 9513.49
        },
        {
          "month": "Ağustos",
          "emissions": 10460.8
        },
        {
          "month": "Eylül",
          "emissions": 8207.04
        },
        {
          "month": "Ekim",
          "emissions": 7058.89
        },
        {
          "month": "Kasım",
          "emissions": 9486.9
        },
        {
          "month": "Aralık",
          "emissions": 9032.56
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 10100.3
        },
        {
          "month": "Şubat",
          "emissions": 9237.48
        },
        {
          "month": "Mart",
          "emissions": 8881.72
        },
        {
          "month": "Nisan",
          "emissions": 6889.68
        },
        {
          "month": "Mayıs",
          "emissions": 7435.6
        },
        {
          "month": "Haziran",
          "emissions": 8346.48
        },
        {
          "month": "Temmuz",
          "emissions": 8183.79
        },
        {
          "month": "Ağustos",
          "emissions": 9526.97
        },
        {
          "month": "Eylül",
          "emissions": 7604.98
        },
        {
          "month": "Ekim",
          "emissions": 7192.48
        },
        {
          "month": "Kasım",
          "emissions": 7968.61
        },
        {
          "month": "Aralık",
          "emissions": 9066.3
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 9672.67
        },
        {
          "month": "Şubat",
          "emissions": 8368.68
        },
        {
          "month": "Mart",
          "emissions": 7723.67
        },
        {
          "month": "Nisan",
          "emissions": 6173.19
        },
        {
          "month": "Mayıs",
          "emissions": 6799.11
        },
        {
          "month": "Haziran",
          "emissions": 7161.97
        },
        {
          "month": "Temmuz",
          "emissions": 8812.78
        },
        {
          "month": "Ağustos",
          "emissions": 7633.76
        },
        {
          "month": "Eylül",
          "emissions": 6889.49
        },
        {
          "month": "Ekim",
          "emissions": 6362.69
        },
        {
          "month": "Kasım",
          "emissions": 7772.44
        },
        {
          "month": "Aralık",
          "emissions": 8566.94
        }
      ]
    }
  },
  {
    "id": 21,
    "name": "Balıkesir Termal Otel",
    "type": "Otel",
    "address": "Gönen, Balıkesir",
    "latitude": 40.1022,
    "longitude": 27.6438,
    "area": 8500,
    "floors": 4,
    "year": 2004,
    "scores": {
      "ENV-E01": "D",
      "ENV-E02": "150-250",
      "ENV-E03": "250-400",
      "ENV-E04": "Doğalgaz",
      "ENV-E05": "Orta",
      "ENV-E06": "Split Klima",
      "ENV-E07": "Orta",
      "ENV-E08": "Kısmi",
      "ENV-E09": "0.5-0.8",
      "ENV-E10": "Kısmi",
      "ENV-E11": "Tek Cam",
      "ENV-E12": "2.5-4.0",
      "ENV-E13": "Standart",
      "ENV-R01": "Yok",
      "ENV-R02": "Yok",
      "ENV-R03": "Yok",
      "ENV-R04": "Var",
      "ENV-R05": "Güneş Kollektör",
      "ENV-R06": "%10-30",
      "ENV-C01": "60-100",
      "ENV-C02": "Orta",
      "ENV-C03": "Orta",
      "ENV-C04": "2040-2050",
      "ENV-C05": "Yok",
      "ENV-W01": "1500-2500",
      "ENV-W02": "2.0-5.0 m³/m²",
      "ENV-W03": "Kısmi",
      "ENV-W04": "Temel",
      "ENV-W05": "Yok",
      "ENV-A01": "Temel",
      "ENV-A02": "%30-50",
      "ENV-A03": "Yok",
      "ENV-A04": "Kısmen",
      "ENV-L01": "Süresi Dolmak Üzere",
      "ENV-L02": "Süresi Dolmak Üzere",
      "ENV-L03": "Orta-Düşük",
      "ENV-L04": "Orta-Düşük",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "<%15",
      "ENV-L09": "Orta",
      "ENV-P01": "Orta-Düşük",
      "ENV-P02": "Kısmi Kapsam",
      "ENV-P03": "Orta-Düşük",
      "ENV-P04": "Orta-Düşük",
      "ENV-P05": "Orta-Düşük",
      "ENV-P08": "Orta-Düşük",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Düşük",
      "ENV-T02": "Kısmen Uyumlu",
      "ENV-T03": "Orta",
      "ENV-S01": "Yok",
      "ENV-S02": "Yok",
      "ENV-S05": "Yok/Süresi Dolmuş",
      "ENV-M01": "%30-50",
      "ENV-M02": "Temel",
      "ENV-M03": "%10-30",
      "ENV-U01": "Orta",
      "ENV-U02": "Orta",
      "ENV-U03": "Temel",
      "ENV-U05": "Yok",
      "ENV-B01": "Standart",
      "ENV-B02": "Yok",
      "ENV-B03": "Yok",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Süresi Dolmak Üzere",
      "SOC-HS03": "Büyük Ölçüde",
      "SOC-HS04": "Temel",
      "SOC-HS05": "Temel",
      "SOC-HS06": "Var",
      "SOC-HS07": "800-1000 ppm",
      "SOC-HS08": "Süresi Dolmak Üzere",
      "SOC-HS09": "Var",
      "SOC-AC01": "Büyük Ölçüde",
      "SOC-AC02": "Var",
      "SOC-AC03": "Var",
      "SOC-AC04": "Yok",
      "SOC-AC05": "Yok",
      "SOC-AC06": "Orta",
      "SOC-AC07": "Kısmen",
      "SOC-CF01": "%30-50",
      "SOC-CF02": "Yeterli",
      "SOC-CF03": "Bireysel",
      "SOC-CF04": "Var",
      "SOC-CF05": "Orta",
      "SOC-CF06": "45-55 dB",
      "SOC-CF07": "8-10 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "12-15 m²",
      "SOC-LB01": "Temel",
      "SOC-LB02": "Süresi Dolmak Üzere",
      "SOC-LB03": "Orta",
      "SOC-LB04": "Temel",
      "SOC-LB05": "Temel",
      "SOC-LB06": "Kısmen Uyumlu",
      "SOC-CM01": "Var",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Temel",
      "SOC-CM05": "Kısmi",
      "SOC-CM06": "Orta",
      "SOC-CM07": "<%30",
      "SOC-TN01": "%70-85",
      "SOC-TN02": "Var",
      "SOC-TN03": "İki Kanal",
      "SOC-TN04": "Temel",
      "SOC-TN05": "Yok",
      "SOC-TN06": "Temel",
      "SOC-SC01": "İyi",
      "SOC-SC02": "İyi",
      "SOC-SC03": "7/24",
      "SOC-SC04": "Var",
      "SOC-SC05": "İyi",
      "SOC-SC06": "İyi",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "Yıllık",
      "SOC-EM03": "2+ Yıl",
      "SOC-EM04": "Var",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Orta",
      "SOC-EM07": "Kısmi",
      "SOC-SI01": "Var",
      "SOC-SI02": "Orta",
      "SOC-SI03": "Orta",
      "SOC-SI04": "Orta",
      "SOC-SI05": "Orta",
      "SOC-SI06": "Orta",
      "SOC-SI07": "Orta",
      "SOC-AH01": "<%5",
      "SOC-AH02": "Düşük",
      "SOC-AH03": "Var",
      "SOC-AH04": "Temel",
      "SOC-WB01": "Var",
      "SOC-WB02": "Var",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Var",
      "SOC-WB05": "Yok",
      "SOC-DG01": "ADSL",
      "SOC-DG02": "Temel",
      "SOC-DG03": "Tam",
      "SOC-DG04": "Yok",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Pasif",
      "GOV-OW04": "Süresi Dolmak Üzere",
      "GOV-OW05": "Kısmen",
      "GOV-OW06": "Süresi Dolmak Üzere",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "Temiz",
      "GOV-CS01": "Kısmen",
      "GOV-CS02": "Süresi Dolmak Üzere",
      "GOV-CS03": "Süresi Dolmak Üzere",
      "GOV-CS04": "Şirket İçi",
      "GOV-CS05": "Süresi Dolmak Üzere",
      "GOV-CS06": "Yok/Süresi Dolmuş",
      "GOV-CT01": "Karma",
      "GOV-CT02": "Yok",
      "GOV-CT03": "5-10",
      "GOV-CT04": "Orta-Düşük",
      "GOV-CT05": "Orta",
      "GOV-CT06": "Değişken",
      "GOV-CT07": "Kısmi",
      "GOV-CT08": "Süresi Dolmak Üzere",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Güncel",
      "GOV-LC03": "Süresi Dolmak Üzere",
      "GOV-LC04": "Süresi Dolmak Üzere",
      "GOV-LC05": "Süresi Dolmak Üzere",
      "GOV-LC06": "Yok/Süresi Dolmuş",
      "GOV-TR01": "Temel",
      "GOV-TR02": "Süresi Dolmak Üzere",
      "GOV-TR03": "Yok",
      "GOV-TR04": "Yıllık",
      "GOV-TR05": "Temel",
      "GOV-RM01": "Temel",
      "GOV-RM02": "Süresi Dolmak Üzere",
      "GOV-RM03": "Yok",
      "GOV-RM04": "Kısmi",
      "GOV-RM05": "Süresi Dolmak Üzere",
      "GOV-RM06": "Süresi Dolmak Üzere",
      "GOV-RM07": "Orta-Düşük",
      "GOV-ET01": "Temel",
      "GOV-ET02": "Temel",
      "GOV-ET03": "Var",
      "GOV-ET04": "Temel",
      "GOV-DP01": "Kısmen",
      "GOV-DP02": "Kısmi",
      "GOV-DP03": "Temel",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Yok",
      "GOV-DP06": "Süresi Dolmak Üzere",
      "GOV-SP01": "Temel",
      "GOV-SP02": "Temel",
      "GOV-SP03": "Orta-Düşük",
      "GOV-SP04": "2+ Yıl",
      "GOV-SP05": "Temel",
      "GOV-IC01": "Dahili",
      "GOV-IC02": "Temel",
      "GOV-IC03": "Yok",
      "GOV-IC04": "Yok",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "Temel",
      "GOV-PM02": "Karma",
      "GOV-PM03": "Yıllık",
      "GOV-PM04": "%70-85",
      "GOV-PM05": "Orta",
      "GOV-PM06": "<%60",
      "GOV-SG01": "Hedef Yok",
      "GOV-SG02": "Yok",
      "GOV-SG03": "Belirsiz",
      "GOV-SG04": "Yok",
      "GOV-SG05": "Yok",
      "GOV-SG06": "Yok",
      "ENV-W06": "Var",
      "ENV-L07": "Yok",
      "ENV-P06": "Orta-Yüksek",
      "ENV-P07": "Orta",
      "ENV-T04": "Yüksek",
      "ENV-T05": "Orta-Yüksek",
      "ENV-T06": "Orta",
      "ENV-S03": "Yok",
      "ENV-S04": "Yok",
      "ENV-S06": "Yok",
      "ENV-M04": "Yok",
      "ENV-M05": "Yok",
      "ENV-U04": "2-5",
      "ENV-U06": "Yakın",
      "ENV-B04": "20-40",
      "ENV-B05": "<%20",
      "SOC-HS10": "Yok",
      "SOC-AC08": "2-3",
      "SOC-LB07": "<%25",
      "SOC-LB08": "5-6",
      "SOC-TN07": "Temel",
      "SOC-AH05": "Orta",
      "SOC-AH06": "Var",
      "SOC-WB06": "Temel",
      "SOC-WB07": "5-6",
      "GOV-CS07": "Yok",
      "GOV-LC07": "Bilinmiyor",
      "GOV-LC08": "Uygun Değil",
      "GOV-LC09": "Orta",
      "GOV-TR06": "Orta",
      "GOV-TR07": "Kısmen",
      "GOV-RM08": "Nadiren",
      "GOV-ET05": "Orta",
      "GOV-ET06": "Temel",
      "GOV-ET07": "Sık",
      "GOV-SP06": "Yok",
      "GOV-PM07": "Süresi Dolmak Üzere"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 3015347
        },
        {
          "month": "Şubat",
          "consumption": 2876912
        },
        {
          "month": "Mart",
          "consumption": 2714453
        },
        {
          "month": "Nisan",
          "consumption": 2360879
        },
        {
          "month": "Mayıs",
          "consumption": 2509778
        },
        {
          "month": "Haziran",
          "consumption": 2850772
        },
        {
          "month": "Temmuz",
          "consumption": 3377367
        },
        {
          "month": "Ağustos",
          "consumption": 3313883
        },
        {
          "month": "Eylül",
          "consumption": 2913759
        },
        {
          "month": "Ekim",
          "consumption": 2689735
        },
        {
          "month": "Kasım",
          "consumption": 2942585
        },
        {
          "month": "Aralık",
          "consumption": 3026726
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 2925767
        },
        {
          "month": "Şubat",
          "consumption": 2619251
        },
        {
          "month": "Mart",
          "consumption": 2379193
        },
        {
          "month": "Nisan",
          "consumption": 2324575
        },
        {
          "month": "Mayıs",
          "consumption": 2233630
        },
        {
          "month": "Haziran",
          "consumption": 2890093
        },
        {
          "month": "Temmuz",
          "consumption": 2934665
        },
        {
          "month": "Ağustos",
          "consumption": 3320315
        },
        {
          "month": "Eylül",
          "consumption": 2631198
        },
        {
          "month": "Ekim",
          "consumption": 2486113
        },
        {
          "month": "Kasım",
          "consumption": 2419627
        },
        {
          "month": "Aralık",
          "consumption": 2557720
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 2785141
        },
        {
          "month": "Şubat",
          "consumption": 2275367
        },
        {
          "month": "Mart",
          "consumption": 2487199
        },
        {
          "month": "Nisan",
          "consumption": 2331849
        },
        {
          "month": "Mayıs",
          "consumption": 2442484
        },
        {
          "month": "Haziran",
          "consumption": 2720235
        },
        {
          "month": "Temmuz",
          "consumption": 2688361
        },
        {
          "month": "Ağustos",
          "consumption": 3190153
        },
        {
          "month": "Eylül",
          "consumption": 2612108
        },
        {
          "month": "Ekim",
          "consumption": 2371100
        },
        {
          "month": "Kasım",
          "consumption": 2664421
        },
        {
          "month": "Aralık",
          "consumption": 2383351
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 2265315
        },
        {
          "month": "Şubat",
          "consumption": 2456719
        },
        {
          "month": "Mart",
          "consumption": 2300431
        },
        {
          "month": "Nisan",
          "consumption": 2151880
        },
        {
          "month": "Mayıs",
          "consumption": 2370020
        },
        {
          "month": "Haziran",
          "consumption": 2753556
        },
        {
          "month": "Temmuz",
          "consumption": 2917620
        },
        {
          "month": "Ağustos",
          "consumption": 2877250
        },
        {
          "month": "Eylül",
          "consumption": 2339275
        },
        {
          "month": "Ekim",
          "consumption": 2255062
        },
        {
          "month": "Kasım",
          "consumption": 2563984
        },
        {
          "month": "Aralık",
          "consumption": 2654316
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 2112180
        },
        {
          "month": "Şubat",
          "consumption": 2300322
        },
        {
          "month": "Mart",
          "consumption": 2278087
        },
        {
          "month": "Nisan",
          "consumption": 1823629
        },
        {
          "month": "Mayıs",
          "consumption": 2262408
        },
        {
          "month": "Haziran",
          "consumption": 2207347
        },
        {
          "month": "Temmuz",
          "consumption": 2732368
        },
        {
          "month": "Ağustos",
          "consumption": 2570819
        },
        {
          "month": "Eylül",
          "consumption": 2119153
        },
        {
          "month": "Ekim",
          "consumption": 2335262
        },
        {
          "month": "Kasım",
          "consumption": 2158376
        },
        {
          "month": "Aralık",
          "consumption": 2462191
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 778584
        },
        {
          "month": "Şubat",
          "consumption": 812599
        },
        {
          "month": "Mart",
          "consumption": 902362
        },
        {
          "month": "Nisan",
          "consumption": 915265
        },
        {
          "month": "Mayıs",
          "consumption": 1038114
        },
        {
          "month": "Haziran",
          "consumption": 1168614
        },
        {
          "month": "Temmuz",
          "consumption": 1383532
        },
        {
          "month": "Ağustos",
          "consumption": 1246473
        },
        {
          "month": "Eylül",
          "consumption": 1155722
        },
        {
          "month": "Ekim",
          "consumption": 973603
        },
        {
          "month": "Kasım",
          "consumption": 1072397
        },
        {
          "month": "Aralık",
          "consumption": 849680
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 703594
        },
        {
          "month": "Şubat",
          "consumption": 864969
        },
        {
          "month": "Mart",
          "consumption": 1027713
        },
        {
          "month": "Nisan",
          "consumption": 903624
        },
        {
          "month": "Mayıs",
          "consumption": 1221959
        },
        {
          "month": "Haziran",
          "consumption": 1311517
        },
        {
          "month": "Temmuz",
          "consumption": 1335538
        },
        {
          "month": "Ağustos",
          "consumption": 1217219
        },
        {
          "month": "Eylül",
          "consumption": 1064261
        },
        {
          "month": "Ekim",
          "consumption": 895027
        },
        {
          "month": "Kasım",
          "consumption": 933796
        },
        {
          "month": "Aralık",
          "consumption": 730815
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 701787
        },
        {
          "month": "Şubat",
          "consumption": 809420
        },
        {
          "month": "Mart",
          "consumption": 842120
        },
        {
          "month": "Nisan",
          "consumption": 1026887
        },
        {
          "month": "Mayıs",
          "consumption": 1115641
        },
        {
          "month": "Haziran",
          "consumption": 978470
        },
        {
          "month": "Temmuz",
          "consumption": 1168665
        },
        {
          "month": "Ağustos",
          "consumption": 1363029
        },
        {
          "month": "Eylül",
          "consumption": 1022421
        },
        {
          "month": "Ekim",
          "consumption": 1017075
        },
        {
          "month": "Kasım",
          "consumption": 984241
        },
        {
          "month": "Aralık",
          "consumption": 857701
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 766087
        },
        {
          "month": "Şubat",
          "consumption": 770142
        },
        {
          "month": "Mart",
          "consumption": 887137
        },
        {
          "month": "Nisan",
          "consumption": 798964
        },
        {
          "month": "Mayıs",
          "consumption": 855536
        },
        {
          "month": "Haziran",
          "consumption": 1145629
        },
        {
          "month": "Temmuz",
          "consumption": 1030180
        },
        {
          "month": "Ağustos",
          "consumption": 1096980
        },
        {
          "month": "Eylül",
          "consumption": 860073
        },
        {
          "month": "Ekim",
          "consumption": 798446
        },
        {
          "month": "Kasım",
          "consumption": 711079
        },
        {
          "month": "Aralık",
          "consumption": 794862
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 600748
        },
        {
          "month": "Şubat",
          "consumption": 618609
        },
        {
          "month": "Mart",
          "consumption": 838359
        },
        {
          "month": "Nisan",
          "consumption": 918799
        },
        {
          "month": "Mayıs",
          "consumption": 966706
        },
        {
          "month": "Haziran",
          "consumption": 1002659
        },
        {
          "month": "Temmuz",
          "consumption": 912966
        },
        {
          "month": "Ağustos",
          "consumption": 927029
        },
        {
          "month": "Eylül",
          "consumption": 795599
        },
        {
          "month": "Ekim",
          "consumption": 770840
        },
        {
          "month": "Kasım",
          "consumption": 818943
        },
        {
          "month": "Aralık",
          "consumption": 698089
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 4312.79
        },
        {
          "month": "Şubat",
          "emissions": 3809.28
        },
        {
          "month": "Mart",
          "emissions": 3116.28
        },
        {
          "month": "Nisan",
          "emissions": 2833.3
        },
        {
          "month": "Mayıs",
          "emissions": 2638.25
        },
        {
          "month": "Haziran",
          "emissions": 3087.89
        },
        {
          "month": "Temmuz",
          "emissions": 3924.84
        },
        {
          "month": "Ağustos",
          "emissions": 3342.25
        },
        {
          "month": "Eylül",
          "emissions": 3394.39
        },
        {
          "month": "Ekim",
          "emissions": 3214.01
        },
        {
          "month": "Kasım",
          "emissions": 3718.64
        },
        {
          "month": "Aralık",
          "emissions": 3878.77
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 3966.68
        },
        {
          "month": "Şubat",
          "emissions": 3647.13
        },
        {
          "month": "Mart",
          "emissions": 3210.22
        },
        {
          "month": "Nisan",
          "emissions": 2789.6
        },
        {
          "month": "Mayıs",
          "emissions": 2843.5
        },
        {
          "month": "Haziran",
          "emissions": 3127.15
        },
        {
          "month": "Temmuz",
          "emissions": 3522.01
        },
        {
          "month": "Ağustos",
          "emissions": 3627.25
        },
        {
          "month": "Eylül",
          "emissions": 2693.27
        },
        {
          "month": "Ekim",
          "emissions": 2697.11
        },
        {
          "month": "Kasım",
          "emissions": 3180.46
        },
        {
          "month": "Aralık",
          "emissions": 3453.22
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 3783
        },
        {
          "month": "Şubat",
          "emissions": 3626.18
        },
        {
          "month": "Mart",
          "emissions": 2959.53
        },
        {
          "month": "Nisan",
          "emissions": 2372.4
        },
        {
          "month": "Mayıs",
          "emissions": 2597.32
        },
        {
          "month": "Haziran",
          "emissions": 2796
        },
        {
          "month": "Temmuz",
          "emissions": 3181.4
        },
        {
          "month": "Ağustos",
          "emissions": 3424.92
        },
        {
          "month": "Eylül",
          "emissions": 2467.06
        },
        {
          "month": "Ekim",
          "emissions": 2533.06
        },
        {
          "month": "Kasım",
          "emissions": 2867.79
        },
        {
          "month": "Aralık",
          "emissions": 3417.41
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 2912.34
        },
        {
          "month": "Şubat",
          "emissions": 3373.26
        },
        {
          "month": "Mart",
          "emissions": 2702.5
        },
        {
          "month": "Nisan",
          "emissions": 2512.74
        },
        {
          "month": "Mayıs",
          "emissions": 2401.06
        },
        {
          "month": "Haziran",
          "emissions": 2884.62
        },
        {
          "month": "Temmuz",
          "emissions": 2695.96
        },
        {
          "month": "Ağustos",
          "emissions": 3234.41
        },
        {
          "month": "Eylül",
          "emissions": 2347.2
        },
        {
          "month": "Ekim",
          "emissions": 2444.25
        },
        {
          "month": "Kasım",
          "emissions": 3020.96
        },
        {
          "month": "Aralık",
          "emissions": 3208.35
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 2687.24
        },
        {
          "month": "Şubat",
          "emissions": 2576.29
        },
        {
          "month": "Mart",
          "emissions": 2332.6
        },
        {
          "month": "Nisan",
          "emissions": 2050.35
        },
        {
          "month": "Mayıs",
          "emissions": 2140.49
        },
        {
          "month": "Haziran",
          "emissions": 2718.53
        },
        {
          "month": "Temmuz",
          "emissions": 2786.17
        },
        {
          "month": "Ağustos",
          "emissions": 2866.4
        },
        {
          "month": "Eylül",
          "emissions": 2436.07
        },
        {
          "month": "Ekim",
          "emissions": 2179.75
        },
        {
          "month": "Kasım",
          "emissions": 2787.76
        },
        {
          "month": "Aralık",
          "emissions": 2624.37
        }
      ]
    }
  },
  {
    "id": 22,
    "name": "Sakarya Otomotiv Fabrikası",
    "type": "Fabrika",
    "address": "Arifiye, Sakarya",
    "latitude": 40.7069,
    "longitude": 30.3695,
    "area": 45000,
    "floors": 3,
    "year": 2019,
    "scores": {
      "ENV-E01": "B",
      "ENV-E02": "50-100",
      "ENV-E03": "75-150",
      "ENV-E04": "VRF/VRV",
      "ENV-E05": "Yüksek",
      "ENV-E06": "VRF/VRV",
      "ENV-E07": "Yüksek",
      "ENV-E08": "Tam",
      "ENV-E09": "0.3-0.5",
      "ENV-E10": "Kısmi",
      "ENV-E11": "Çift Cam",
      "ENV-E12": "1.4-2.5",
      "ENV-E13": "LED",
      "ENV-R01": "Var - Aktif",
      "ENV-R02": "100-250 kWp",
      "ENV-R03": "Tüketimin %10-25",
      "ENV-R04": "Yok",
      "ENV-R05": "Yok",
      "ENV-R06": "%30-70",
      "ENV-C01": "40-60",
      "ENV-C02": "Orta",
      "ENV-C03": "Orta",
      "ENV-C04": "2030-2040",
      "ENV-C05": "Kısmi",
      "ENV-W01": "1000-1500",
      "ENV-W02": "1.0-2.0 m³/m²",
      "ENV-W03": "Tam",
      "ENV-W04": "Temel",
      "ENV-W05": "Kısmi",
      "ENV-A01": "Temel",
      "ENV-A02": "%50-70",
      "ENV-A03": "Yok",
      "ENV-A04": "Büyük Ölçüde",
      "ENV-L01": "Güncel",
      "ENV-L02": "Güncel",
      "ENV-L03": "Orta-Düşük",
      "ENV-L04": "Orta-Düşük",
      "ENV-L05": "Yok",
      "ENV-L06": "Yok",
      "ENV-L08": "%15-30",
      "ENV-L09": "Orta",
      "ENV-P01": "Orta-Düşük",
      "ENV-P02": "Tam Kapsam",
      "ENV-P03": "Orta-Düşük",
      "ENV-P04": "Orta-Düşük",
      "ENV-P05": "Orta-Düşük",
      "ENV-P08": "Orta-Düşük",
      "ENV-P09": "Orta Riskli Bölge",
      "ENV-T01": "Orta-Düşük",
      "ENV-T02": "Kısmen Uyumlu",
      "ENV-T03": "Orta",
      "ENV-S01": "Certified",
      "ENV-S02": "Good",
      "ENV-S05": "Güncel",
      "ENV-M01": "%10-30",
      "ENV-M02": "İyi",
      "ENV-M03": "%30-50",
      "ENV-U01": "Orta",
      "ENV-U02": "Orta",
      "ENV-U03": "Temel",
      "ENV-U05": "Kısmi",
      "ENV-B01": "Standart",
      "ENV-B02": "Var",
      "ENV-B03": "Yok",
      "SOC-HS01": "Güncel",
      "SOC-HS02": "Güncel",
      "SOC-HS03": "Tam Uygun",
      "SOC-HS04": "İyi",
      "SOC-HS05": "İyi",
      "SOC-HS06": "Var",
      "SOC-HS07": "800-1000 ppm",
      "SOC-HS08": "Güncel",
      "SOC-HS09": "Var",
      "SOC-AC01": "Büyük Ölçüde",
      "SOC-AC02": "Var",
      "SOC-AC03": "Var",
      "SOC-AC04": "Yok",
      "SOC-AC05": "Yok",
      "SOC-AC06": "Orta",
      "SOC-AC07": "Büyük Ölçüde",
      "SOC-CF01": "<%30",
      "SOC-CF02": "Yeterli",
      "SOC-CF03": "Merkezi",
      "SOC-CF04": "Yok",
      "SOC-CF05": "İyi",
      "SOC-CF06": "55-65 dB",
      "SOC-CF07": "8-10 L/s/kişi",
      "SOC-CF08": "Yok",
      "SOC-CF09": "Yok",
      "SOC-CF10": "<12 m²",
      "SOC-LB01": "İyi",
      "SOC-LB02": "Güncel",
      "SOC-LB03": "Orta",
      "SOC-LB04": "İyi",
      "SOC-LB05": "İyi",
      "SOC-LB06": "Uyumlu",
      "SOC-CM01": "Yok",
      "SOC-CM02": "Yok",
      "SOC-CM03": "Yok",
      "SOC-CM04": "Temel",
      "SOC-CM05": "Kısmi",
      "SOC-CM06": "Orta",
      "SOC-CM07": "<%30",
      "SOC-TN01": "%70-85",
      "SOC-TN02": "Var",
      "SOC-TN03": "İki Kanal",
      "SOC-TN04": "İyi",
      "SOC-TN05": "Yok",
      "SOC-TN06": "İyi",
      "SOC-SC01": "İyi",
      "SOC-SC02": "İyi",
      "SOC-SC03": "7/24",
      "SOC-SC04": "Var",
      "SOC-SC05": "İyi",
      "SOC-SC06": "İyi",
      "SOC-EM01": "Güncel",
      "SOC-EM02": "Yıllık",
      "SOC-EM03": "Yıllık",
      "SOC-EM04": "Var",
      "SOC-EM05": "Yok",
      "SOC-EM06": "Orta",
      "SOC-EM07": "Tam",
      "SOC-SI01": "Yok",
      "SOC-SI02": "Düşük",
      "SOC-SI03": "Orta",
      "SOC-SI04": "Orta",
      "SOC-SI05": "Orta",
      "SOC-SI06": "Orta",
      "SOC-SI07": "Orta",
      "SOC-AH01": "<%5",
      "SOC-AH02": "Düşük",
      "SOC-AH03": "Yok",
      "SOC-AH04": "Temel",
      "SOC-WB01": "Var",
      "SOC-WB02": "Yok",
      "SOC-WB03": "Yok",
      "SOC-WB04": "Yok",
      "SOC-WB05": "Yok",
      "SOC-DG01": "Fiber",
      "SOC-DG02": "İyi",
      "SOC-DG03": "Tam",
      "SOC-DG04": "Var",
      "GOV-OW01": "Güncel",
      "GOV-OW02": "Tam",
      "GOV-OW03": "Aktif",
      "GOV-OW04": "Güncel",
      "GOV-OW05": "Tam Uygun",
      "GOV-OW06": "Güncel",
      "GOV-OW07": "Temiz",
      "GOV-OW08": "Temiz",
      "GOV-CS01": "Tam Uygun",
      "GOV-CS02": "Güncel",
      "GOV-CS03": "Güncel",
      "GOV-CS04": "Profesyonel",
      "GOV-CS05": "Güncel",
      "GOV-CS06": "Güncel",
      "GOV-CT01": "Tam Dijital",
      "GOV-CT02": "Var",
      "GOV-CT03": "1-2",
      "GOV-CT04": "Düşük",
      "GOV-CT05": "Yüksek",
      "GOV-CT06": "Sabit",
      "GOV-CT07": "Tam",
      "GOV-CT08": "Güncel",
      "GOV-LC01": "Güncel",
      "GOV-LC02": "Güncel",
      "GOV-LC03": "Güncel",
      "GOV-LC04": "Güncel",
      "GOV-LC05": "Güncel",
      "GOV-LC06": "Güncel",
      "GOV-TR01": "İyi",
      "GOV-TR02": "Güncel",
      "GOV-TR03": "Var",
      "GOV-TR04": "Günlük",
      "GOV-TR05": "İyi",
      "GOV-RM01": "İyi",
      "GOV-RM02": "Güncel",
      "GOV-RM03": "Kısmi",
      "GOV-RM04": "Yeterli",
      "GOV-RM05": "Güncel",
      "GOV-RM06": "Güncel",
      "GOV-RM07": "Orta-Düşük",
      "GOV-ET01": "İyi",
      "GOV-ET02": "İyi",
      "GOV-ET03": "Anonim",
      "GOV-ET04": "İyi",
      "GOV-DP01": "Tam Uygun",
      "GOV-DP02": "Tam",
      "GOV-DP03": "Standart",
      "GOV-DP04": "Yok",
      "GOV-DP05": "Var",
      "GOV-DP06": "Güncel",
      "GOV-SP01": "İyi",
      "GOV-SP02": "İyi",
      "GOV-SP03": "Orta-Düşük",
      "GOV-SP04": "Yıllık",
      "GOV-SP05": "İyi",
      "GOV-IC01": "Bağımsız",
      "GOV-IC02": "İyi",
      "GOV-IC03": "Var",
      "GOV-IC04": "Var",
      "GOV-IC05": "Yok",
      "GOV-IC06": "Yok",
      "GOV-PM01": "İyi",
      "GOV-PM02": "Dijital",
      "GOV-PM03": "Çeyreklik",
      "GOV-PM04": "%85-95",
      "GOV-PM05": "Yüksek",
      "GOV-PM06": "%70-85",
      "GOV-SG01": "%50 Azaltma",
      "GOV-SG02": "Üst Yönetim",
      "GOV-SG03": "Ölçülebilir",
      "GOV-SG04": "Var",
      "GOV-SG05": "2040",
      "GOV-SG06": "Uygulama",
      "ENV-W06": "Yok",
      "ENV-L07": "Var - Eski",
      "ENV-P06": "Orta-Düşük",
      "ENV-P07": "Orta",
      "ENV-T04": "Düşük",
      "ENV-T05": "Orta-Düşük",
      "ENV-T06": "Düşük",
      "ENV-S03": "Gümüş",
      "ENV-S04": "Certified",
      "ENV-S06": "Silver",
      "ENV-M04": "%25-50",
      "ENV-M05": "Var",
      "ENV-U04": "1-2",
      "ENV-U06": "Çok Yakın",
      "ENV-B04": "60-80",
      "ENV-B05": "%30-50",
      "SOC-HS10": "Var",
      "SOC-AC08": "1-2",
      "SOC-LB07": "%50-75",
      "SOC-LB08": "7-8",
      "SOC-TN07": "Kapsamlı",
      "SOC-AH05": "Düşük",
      "SOC-AH06": "Yok",
      "SOC-WB06": "İyi",
      "SOC-WB07": "7-8",
      "GOV-CS07": "Manuel",
      "GOV-LC07": "Yok",
      "GOV-LC08": "Büyük Ölçüde",
      "GOV-LC09": "Düşük",
      "GOV-TR06": "Düşük",
      "GOV-TR07": "Tam Uygun",
      "GOV-RM08": "Yılda 1",
      "GOV-ET05": "Düşük",
      "GOV-ET06": "İyi",
      "GOV-ET07": "Nadiren",
      "GOV-SP06": "KVKK Uyumlu",
      "GOV-PM07": "Güncel"
    },
    "electricityData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 9703567
        },
        {
          "month": "Şubat",
          "consumption": 9349352
        },
        {
          "month": "Mart",
          "consumption": 8778930
        },
        {
          "month": "Nisan",
          "consumption": 10020927
        },
        {
          "month": "Mayıs",
          "consumption": 8935711
        },
        {
          "month": "Haziran",
          "consumption": 11564463
        },
        {
          "month": "Temmuz",
          "consumption": 11425320
        },
        {
          "month": "Ağustos",
          "consumption": 11638385
        },
        {
          "month": "Eylül",
          "consumption": 11188383
        },
        {
          "month": "Ekim",
          "consumption": 10621320
        },
        {
          "month": "Kasım",
          "consumption": 10157043
        },
        {
          "month": "Aralık",
          "consumption": 10225712
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 9934881
        },
        {
          "month": "Şubat",
          "consumption": 9216017
        },
        {
          "month": "Mart",
          "consumption": 9675605
        },
        {
          "month": "Nisan",
          "consumption": 8429322
        },
        {
          "month": "Mayıs",
          "consumption": 9873614
        },
        {
          "month": "Haziran",
          "consumption": 9862569
        },
        {
          "month": "Temmuz",
          "consumption": 11353664
        },
        {
          "month": "Ağustos",
          "consumption": 12286590
        },
        {
          "month": "Eylül",
          "consumption": 11138554
        },
        {
          "month": "Ekim",
          "consumption": 9470541
        },
        {
          "month": "Kasım",
          "consumption": 8898039
        },
        {
          "month": "Aralık",
          "consumption": 10436917
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 9194899
        },
        {
          "month": "Şubat",
          "consumption": 8968550
        },
        {
          "month": "Mart",
          "consumption": 8931331
        },
        {
          "month": "Nisan",
          "consumption": 8114916
        },
        {
          "month": "Mayıs",
          "consumption": 8660947
        },
        {
          "month": "Haziran",
          "consumption": 9793236
        },
        {
          "month": "Temmuz",
          "consumption": 10177156
        },
        {
          "month": "Ağustos",
          "consumption": 12126518
        },
        {
          "month": "Eylül",
          "consumption": 10136744
        },
        {
          "month": "Ekim",
          "consumption": 8886300
        },
        {
          "month": "Kasım",
          "consumption": 9373601
        },
        {
          "month": "Aralık",
          "consumption": 9745318
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 9293437
        },
        {
          "month": "Şubat",
          "consumption": 9701199
        },
        {
          "month": "Mart",
          "consumption": 8246253
        },
        {
          "month": "Nisan",
          "consumption": 8114462
        },
        {
          "month": "Mayıs",
          "consumption": 8504522
        },
        {
          "month": "Haziran",
          "consumption": 9807042
        },
        {
          "month": "Temmuz",
          "consumption": 11168285
        },
        {
          "month": "Ağustos",
          "consumption": 11622469
        },
        {
          "month": "Eylül",
          "consumption": 9793980
        },
        {
          "month": "Ekim",
          "consumption": 8803281
        },
        {
          "month": "Kasım",
          "consumption": 9813638
        },
        {
          "month": "Aralık",
          "consumption": 8719453
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 9448816
        },
        {
          "month": "Şubat",
          "consumption": 8322592
        },
        {
          "month": "Mart",
          "consumption": 8235801
        },
        {
          "month": "Nisan",
          "consumption": 8439516
        },
        {
          "month": "Mayıs",
          "consumption": 7855808
        },
        {
          "month": "Haziran",
          "consumption": 9327978
        },
        {
          "month": "Temmuz",
          "consumption": 10723274
        },
        {
          "month": "Ağustos",
          "consumption": 9613692
        },
        {
          "month": "Eylül",
          "consumption": 8235103
        },
        {
          "month": "Ekim",
          "consumption": 7608148
        },
        {
          "month": "Kasım",
          "consumption": 8640784
        },
        {
          "month": "Aralık",
          "consumption": 9396404
        }
      ]
    },
    "waterData": {
      "2021": [
        {
          "month": "Ocak",
          "consumption": 2272100
        },
        {
          "month": "Şubat",
          "consumption": 2800526
        },
        {
          "month": "Mart",
          "consumption": 2899965
        },
        {
          "month": "Nisan",
          "consumption": 3495032
        },
        {
          "month": "Mayıs",
          "consumption": 3549870
        },
        {
          "month": "Haziran",
          "consumption": 3103293
        },
        {
          "month": "Temmuz",
          "consumption": 4183317
        },
        {
          "month": "Ağustos",
          "consumption": 3490090
        },
        {
          "month": "Eylül",
          "consumption": 3832911
        },
        {
          "month": "Ekim",
          "consumption": 3287348
        },
        {
          "month": "Kasım",
          "consumption": 3092814
        },
        {
          "month": "Aralık",
          "consumption": 2705719
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "consumption": 2563957
        },
        {
          "month": "Şubat",
          "consumption": 2359849
        },
        {
          "month": "Mart",
          "consumption": 2698656
        },
        {
          "month": "Nisan",
          "consumption": 3019364
        },
        {
          "month": "Mayıs",
          "consumption": 3161301
        },
        {
          "month": "Haziran",
          "consumption": 3675326
        },
        {
          "month": "Temmuz",
          "consumption": 3285482
        },
        {
          "month": "Ağustos",
          "consumption": 3430856
        },
        {
          "month": "Eylül",
          "consumption": 2910181
        },
        {
          "month": "Ekim",
          "consumption": 2524936
        },
        {
          "month": "Kasım",
          "consumption": 3036980
        },
        {
          "month": "Aralık",
          "consumption": 2164177
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "consumption": 2550929
        },
        {
          "month": "Şubat",
          "consumption": 2470720
        },
        {
          "month": "Mart",
          "consumption": 2707858
        },
        {
          "month": "Nisan",
          "consumption": 2699320
        },
        {
          "month": "Mayıs",
          "consumption": 3294430
        },
        {
          "month": "Haziran",
          "consumption": 3530494
        },
        {
          "month": "Temmuz",
          "consumption": 3530343
        },
        {
          "month": "Ağustos",
          "consumption": 3834182
        },
        {
          "month": "Eylül",
          "consumption": 2619037
        },
        {
          "month": "Ekim",
          "consumption": 2814882
        },
        {
          "month": "Kasım",
          "consumption": 2759921
        },
        {
          "month": "Aralık",
          "consumption": 2250427
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "consumption": 2467007
        },
        {
          "month": "Şubat",
          "consumption": 2391276
        },
        {
          "month": "Mart",
          "consumption": 2332331
        },
        {
          "month": "Nisan",
          "consumption": 2607708
        },
        {
          "month": "Mayıs",
          "consumption": 2553064
        },
        {
          "month": "Haziran",
          "consumption": 3271228
        },
        {
          "month": "Temmuz",
          "consumption": 3765210
        },
        {
          "month": "Ağustos",
          "consumption": 3318331
        },
        {
          "month": "Eylül",
          "consumption": 2940609
        },
        {
          "month": "Ekim",
          "consumption": 2992383
        },
        {
          "month": "Kasım",
          "consumption": 2261061
        },
        {
          "month": "Aralık",
          "consumption": 1884694
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "consumption": 2223596
        },
        {
          "month": "Şubat",
          "consumption": 2159748
        },
        {
          "month": "Mart",
          "consumption": 2239541
        },
        {
          "month": "Nisan",
          "consumption": 2185158
        },
        {
          "month": "Mayıs",
          "consumption": 2541593
        },
        {
          "month": "Haziran",
          "consumption": 3262536
        },
        {
          "month": "Temmuz",
          "consumption": 3463774
        },
        {
          "month": "Ağustos",
          "consumption": 2774564
        },
        {
          "month": "Eylül",
          "consumption": 3097271
        },
        {
          "month": "Ekim",
          "consumption": 2513924
        },
        {
          "month": "Kasım",
          "consumption": 2058537
        },
        {
          "month": "Aralık",
          "consumption": 2085805
        }
      ]
    },
    "emissionsData": {
      "2021": [
        {
          "month": "Ocak",
          "emissions": 16606.45
        },
        {
          "month": "Şubat",
          "emissions": 16771.11
        },
        {
          "month": "Mart",
          "emissions": 14414.01
        },
        {
          "month": "Nisan",
          "emissions": 12042.02
        },
        {
          "month": "Mayıs",
          "emissions": 12051.98
        },
        {
          "month": "Haziran",
          "emissions": 15208.29
        },
        {
          "month": "Temmuz",
          "emissions": 14933.49
        },
        {
          "month": "Ağustos",
          "emissions": 17334.62
        },
        {
          "month": "Eylül",
          "emissions": 12917.79
        },
        {
          "month": "Ekim",
          "emissions": 14238.91
        },
        {
          "month": "Kasım",
          "emissions": 15001.92
        },
        {
          "month": "Aralık",
          "emissions": 17240.19
        }
      ],
      "2022": [
        {
          "month": "Ocak",
          "emissions": 17180.74
        },
        {
          "month": "Şubat",
          "emissions": 15920.27
        },
        {
          "month": "Mart",
          "emissions": 13161.61
        },
        {
          "month": "Nisan",
          "emissions": 11848.01
        },
        {
          "month": "Mayıs",
          "emissions": 12337.07
        },
        {
          "month": "Haziran",
          "emissions": 13132.79
        },
        {
          "month": "Temmuz",
          "emissions": 15403.54
        },
        {
          "month": "Ağustos",
          "emissions": 14151.67
        },
        {
          "month": "Eylül",
          "emissions": 12283.11
        },
        {
          "month": "Ekim",
          "emissions": 11427.45
        },
        {
          "month": "Kasım",
          "emissions": 13385.72
        },
        {
          "month": "Aralık",
          "emissions": 16986.53
        }
      ],
      "2023": [
        {
          "month": "Ocak",
          "emissions": 16673.43
        },
        {
          "month": "Şubat",
          "emissions": 15677.23
        },
        {
          "month": "Mart",
          "emissions": 13053.25
        },
        {
          "month": "Nisan",
          "emissions": 12658.99
        },
        {
          "month": "Mayıs",
          "emissions": 11651.36
        },
        {
          "month": "Haziran",
          "emissions": 11880.91
        },
        {
          "month": "Temmuz",
          "emissions": 14602.96
        },
        {
          "month": "Ağustos",
          "emissions": 15392.13
        },
        {
          "month": "Eylül",
          "emissions": 12559.07
        },
        {
          "month": "Ekim",
          "emissions": 12400.8
        },
        {
          "month": "Kasım",
          "emissions": 14537.18
        },
        {
          "month": "Aralık",
          "emissions": 14464.82
        }
      ],
      "2024": [
        {
          "month": "Ocak",
          "emissions": 14196.86
        },
        {
          "month": "Şubat",
          "emissions": 13963.73
        },
        {
          "month": "Mart",
          "emissions": 11204.33
        },
        {
          "month": "Nisan",
          "emissions": 10283.16
        },
        {
          "month": "Mayıs",
          "emissions": 10637.73
        },
        {
          "month": "Haziran",
          "emissions": 11230.04
        },
        {
          "month": "Temmuz",
          "emissions": 12191.85
        },
        {
          "month": "Ağustos",
          "emissions": 12390.87
        },
        {
          "month": "Eylül",
          "emissions": 12203.39
        },
        {
          "month": "Ekim",
          "emissions": 11394.39
        },
        {
          "month": "Kasım",
          "emissions": 12912.73
        },
        {
          "month": "Aralık",
          "emissions": 12723.82
        }
      ],
      "2025": [
        {
          "month": "Ocak",
          "emissions": 12579.4
        },
        {
          "month": "Şubat",
          "emissions": 13415.92
        },
        {
          "month": "Mart",
          "emissions": 11834.34
        },
        {
          "month": "Nisan",
          "emissions": 9348.44
        },
        {
          "month": "Mayıs",
          "emissions": 9227.62
        },
        {
          "month": "Haziran",
          "emissions": 11679.45
        },
        {
          "month": "Temmuz",
          "emissions": 12067.11
        },
        {
          "month": "Ağustos",
          "emissions": 12088.74
        },
        {
          "month": "Eylül",
          "emissions": 9637.13
        },
        {
          "month": "Ekim",
          "emissions": 10238.55
        },
        {
          "month": "Kasım",
          "emissions": 11279.48
        },
        {
          "month": "Aralık",
          "emissions": 13554.87
        }
      ]
    }
  }
];
