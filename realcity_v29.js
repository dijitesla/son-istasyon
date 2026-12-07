// Son İstasyon v29.0 — Gerçek Şehir Yaşamı, Adım Adım Belediye Başkanlığı (Başkan Ekrem Çetin -> Seçim) ve 34 Yeni Sistem:
// Round 1 (14): #2 3D Şantiye Vinci, #3 10 Şehre 3D Uçuş, #5 4 Mevsim, #6 Kantar Kaçak Denetimi, #8 Market 4 Reyon,
//   #9 Gece Pazarı Karavanları, #10 Yönetim Kurulu, #11 Marka Sponsorlukları, #12 TV Röportajı & Anket,
//   #13 Şehir Elektrik & Su Şebekesi, #14 3D Gişeli Körfez Köprüsü, #15 3D Go-Kart & Bulvar Yarışı,
//   #17 Kendi Kredi Bankan, #18 Patron & Neon Makam Aracı Tasarımı.
// Round 2 (20): #21 Müteahhitlik (Yap-Sat-Kirala), #22 Sahil Çay Bahçesi & Plaj, #23 3D Teleferik & Mesire,
//   #24 Esnaf Çarşısı, #25 Kuyumcu & Döviz, #26 Sebze-Meyve & Balık Hali, #27 Belediye Otobüsü Ağı,
//   #28 Çöp Kamyonları & Geri Dönüşüm, #29 İtfaiye/Polis/Zabıta, #30 Oto Sanayi & Ekspertiz,
//   #31 Sürücü Kursu, #32 Su/Tüp/Kargo Bayiliği, #33 Gezi Teknesi & Deniz Taksi, #34 3D Düğün Konvoyu & Semt Pazarı,
//   #35 Değerlenen Mahalle Emlak Al-Sat, #36 Bilboard & Yerel TV, #37 Düğün Salonu, #38 Vatandaş Talepleri,
//   #39 Yol Asfaltlama & Kavşak, #40 Sokak Seviyesinde Gezme Kamerası.

window.RealCityV29 = (function () {
  const INCUMBENT_MAYOR_NAME = "Başkan Ekrem Çetin";

  // ⚖️ BELEDİYE VERGİ POLİTİKALARI (Başkan Olunca Belediye Bütçesini Yönetir!)
  const TAX_POLICIES = [
    {
      key: "low",
      label: "🟢 %4 Düşük Vergi (Halk & Esnaf Dostu)",
      short: "%4 Düşük",
      taxMult: 0.62,
      privateBizMult: 1.15,
      dailySupportDelta: 3,
      desc: "Belediye kasası yavaş birikir ama halk çok memnundur (+%3 oy/gün) ve şehirdeki özel şirketlerinin cirosu +%15 artar!"
    },
    {
      key: "balanced",
      label: "🟡 %8 Dengeli Vergi (Standart Tarife)",
      short: "%8 Dengeli",
      taxMult: 1.0,
      privateBizMult: 1.05,
      dailySupportDelta: 1,
      desc: "Hem Belediye Bütçesi düzenli vergi toplar hem de esnaf ve vatandaş memnundur (+%5 şehir ticareti)."
    },
    {
      key: "high",
      label: "🔴 %14 Kalkınma Vergisi (Hızlı Yatırım)",
      short: "%14 Yüksek",
      taxMult: 1.8,
      privateBizMult: 0.94,
      dailySupportDelta: -2,
      desc: "Belediye Kasasına neredeyse 2 kat vergi akar (Köprü ve Teleferik bütçesi hızla birikir), özel ticaret hafif yavaşlar (-%6)."
    }
  ];

  // 🌸☀️🍂❄️ 4 MEVSİM DÖNGÜSÜ (#5)
  const SEASONS = [
    { key: "spring", badge: "🌸 İlkbahar", grassTint: "#2f7a44", treeTint: "#4ade80", blossom: "#f9a8d4", desc: "Çiçek açan ağaçlar! Çarşı, Teleferik ve Mesire gelirleri +%25 artar." },
    { key: "summer", badge: "☀️ Yaz", grassTint: "#2d6a3e", treeTint: "#22c55e", blossom: null, desc: "Cıvıl cıvıl sahil! Plaj, Sahil Çay Bahçesi, Gezi Teknesi ve Soğuk İçecek +%40 coşar!" },
    { key: "autumn", badge: "🍂 Sonbahar", grassTint: "#5c6432", treeTint: "#d97706", blossom: "#ea580c", desc: "Altın yapraklar! Sebze-Meyve Hali, Sanayi, Okul ve Üniversite gelirleri +%30 artar." },
    { key: "winter", badge: "❄️ Kış", grassTint: "#cbd5e1", treeTint: "#e2e8f0", blossom: "#f8fafc", desc: "Beyaz kış örtüsü! Elektrik/Tüp dağıtımı, Motel, Sıcak Kahve ve Çekici +%40 kazandırır!" }
  ];

  // 🛒 MARKET 4 REYON YÖNETİMİ (#8)
  const MARKET_AISLES = [
    { key: "coffee", emoji: "☕", name: "Sıcak Kahve & Çay Köşesi", baseCost: 420, bonusPerLvl: 0.09, desc: "Taze demleme çay ve çekirdek kahve (Kışın ekstra +%20)." },
    { key: "cold", emoji: "🥤", name: "Soğuk İçecek & Dondurma Dolabı", baseCost: 560, bonusPerLvl: 0.10, desc: "Buz gibi meşrubat ve dondurma dolapları (Yazın ekstra +%25)." },
    { key: "bakery", emoji: "🥐", name: "Sıcak Poğaça & Sandviç Reyonu", baseCost: 720, bonusPerLvl: 0.11, desc: "Sabah yolcuları için sıcak unlu mamuller ve sandviç." },
    { key: "autogear", emoji: "🛞", name: "Oto Bakım, Yağ & Aksesuar Rafı", baseCost: 950, bonusPerLvl: 0.12, desc: "Cam suyu, motor yağı, telefon tutucu ve oto kokusu." }
  ];

  // 🏪 GERÇEK ESNAF ÇARŞISI DÜKKANLARI (#24)
  const BAZAAR_SHOPS = [
    { key: "barber", emoji: "💈", name: "Mahalle Berberi & Kuaför", cost: 4800, cyclePay: 95, supportGain: 2 },
    { key: "pharmacy", emoji: "💊", name: "Nöbetçi Şehir Eczanesi", cost: 8200, cyclePay: 155, supportGain: 4 },
    { key: "bakery_trad", emoji: "🥖", name: "Odun Ateşli Mahalle Fırını", cost: 9600, cyclePay: 180, supportGain: 3 },
    { key: "butcher", emoji: "🥩", name: "Şarküteri & Kasap Dükkanı", cost: 12500, cyclePay: 235, supportGain: 3 },
    { key: "tailor", emoji: "🧵", name: "Terzi & Kuru Temizleme", cost: 6900, cyclePay: 125, supportGain: 2 }
  ];

  // 🏭 v32.0 — ORGANİZE SANAYİ (OSB) & ÜRETİM ZİNCİRİ FABRİKALARI (Tarladan/Halden Kendi Market ve AVM'ne 2x Kâr!)
  const OSB_FACTORIES = [
    { key: "hazelnut", emoji: "🥜", name: "Fındık & Çikolata İşleme Fabrikası", cost: 29000, cyclePay: 340, boostText: "Market & Restoran +%25" },
    { key: "flour", emoji: "🌾", name: "Un & Gıda Entegre Fabrikası", cost: 36000, cyclePay: 420, boostText: "Çarşı & Fırın +%25" },
    { key: "textile", emoji: "👕", name: "Tekstil & Mağaza Üretim Üssü", cost: 48000, cyclePay: 560, boostText: "AVM & Bayilik +%30" }
  ];

  // 🏗️ MÜTEAHHİTLİK KONUT PROJELERİ — YAP / SAT / KİRALA (#21)
  const HOUSING_PROJECTS = [
    { key: "apt8", emoji: "🏡", name: "8 Daireli Bahçeli Apartman", landCost: 18000, buildCost: 22000, sellTotal: 58000, cycleRent: 340 },
    { key: "site24", emoji: "🏢", name: "24 Daireli Güvenlikli Konut Sitesi", landCost: 48000, buildCost: 62000, sellTotal: 162000, cycleRent: 960 },
    { key: "res48", emoji: "🏙️", name: "48 Daireli Deniz Manzaralı Rezidans", landCost: 125000, buildCost: 165000, sellTotal: 435000, cycleRent: 2650 }
  ];

  // 📈 DEĞERLENEN MAHALLEDE EMLAK AL-SAT PARSELLERİ (#35)
  const NEIGHBORHOOD_PARCELS = [
    { key: "np_station", name: "Merkez Kavşak Köşe Parseli", basePrice: 16000 },
    { key: "np_coast", name: "Sahil Yolu Cepheli Arsa", basePrice: 34000 },
    { key: "np_north", name: "Kuzey Teleferik Eteği Bahçe", basePrice: 52000 },
    { key: "np_bridge", name: "Körfez Çıkışı Ticari Parsel", basePrice: 88000 }
  ];

  // 🗣️ VATANDAŞ VE MAHALLE TALEPLERİ (#38 — Başkanlık İçin Halk Desteği Kazandırır!)
  const CITIZEN_REQUEST_POOL = [
    { id: "req_pothole", who: "Mahalle Muhtarı İhsan Bey", text: "Yan caddedeki çukurlar araçları yoruyor, esnaf olarak el atar mısın?", cost: 1800, support: 6, rep: 3, reward: 900 },
    { id: "req_students", who: "Öğrenci Velileri Derneği", text: "Okul servisi bekleyen çocuklar için kapalı durak ve sıcak çorba desteği lazım.", cost: 2400, support: 7, rep: 4, reward: 1200 },
    { id: "req_tea", who: "Sahil Emekliler Kıraathanesi", text: "Sahil yürüyüş yoluna banklar ve uygun fiyatlı çay bahçesi istiyoruz!", cost: 3200, support: 8, rep: 5, reward: 1600 },
    { id: "req_trees", who: "Şehir Gönüllüleri", text: "Bulvar kenarına 50 yeni çınar ve ıhlamur fidanı dikelim!", cost: 2900, support: 7, rep: 5, reward: 1400 },
    { id: "req_lights", who: "Çarşı Esnaf Odası", text: "Akşamları çarşı sokaklarının aydınlatmasını güçlendirelim, alışveriş canlansın!", cost: 3800, support: 8, rep: 4, reward: 2200 },
    { id: "req_clinic", who: "Kuzey Mahalle Sakinleri", text: "Yaşlılarımız için gezici sağlık taraması aracına sponsor olur musun?", cost: 4500, support: 9, rep: 6, reward: 2600 }
  ];

  // 👔 HOLDİNG YÖNETİM KURULU ÜYELERİ (#10)
  const BOARD_MEMBERS = [
    { key: "cfo", emoji: "💼", name: "Finans Direktörü (CFO) Selda Hanım", cost: 26000, desc: "Fatura ve kredi maliyetlerini -%20 düşürür, banka faiz gelirini +%20 artırır!" },
    { key: "architect", emoji: "📐", name: "Baş Mimar Sinan Bey", cost: 32000, desc: "Tüm inşaat ve müteahhitlik maliyetlerini -%15 düşürür, 3D vinç süresini yarıya indirir!" },
    { key: "cmo", emoji: "📣", name: "Pazarlama Dehası (CMO) Bora Bey", cost: 36000, desc: "Çarşı, AVM, Sahil, Sponsorluk ve Reklam gelirlerini kalıcı +%22 artırır!" },
    { key: "counsel", emoji: "⚖️", name: "Baş Hukuk Müşaviri Av. Murat", cost: 29000, desc: "Kantar/Zabıta ödüllerini +%35 artırır, rakip ve kriz kayıplarını önler!" }
  ];

  // 🤝 MARKA SPONSORLUK ANLAŞMALARI (#11)
  const SPONSOR_DEALS = [
    { key: "sp_coffee", emoji: "☕", brand: "KahveDünyası Express", upfront: 12000, cyclePay: 180, days: 5, minRep: 45, desc: "İstasyon ve AVM'ye kahve stantları kurar; anında 12.000 ₺ peşin öder!" },
    { key: "sp_tire", emoji: "🛞", brand: "Anadolu Lastik & Akü", upfront: 28000, cyclePay: 360, days: 6, minRep: 60, desc: "Sanayi ve tamirhaneye resmi tabela sponsoru; anında 28.000 ₺ peşin!" },
    { key: "sp_cola", emoji: "🥤", brand: "BuzKola Yaz Festivali", upfront: 52000, cyclePay: 640, days: 7, minRep: 72, desc: "Sahil plajı, stadyum ve market dolapları ana sponsoru; 52.000 ₺ peşin!" },
    { key: "sp_tech", emoji: "📱", brand: "TurkFiber 5G Akıllı Şehir", upfront: 95000, cyclePay: 1150, days: 8, minRep: 82, desc: "Tüm şehir durakları ve kule ekranları sponsoru; 95.000 ₺ peşin!" }
  ];

  // 🏦 KENDİ KREDİ BANKAN — ESNAFA VE ŞİRKETLERE KREDİ PAKETLERİ (#17)
  const LENDING_PACKS = [
    { key: "lend_esnaf", emoji: "🏪", name: "Çarşı Esnafına Kredi Ver", principal: 15000, dailyReturn: 4200, days: 5, totalBack: 21000, desc: "15.000 ₺ kredi ver -> 5 günde toplam 21.000 ₺ (+%40 net faiz kârı) tahsil et!" },
    { key: "lend_builder", emoji: "🏗️", name: "Konut Müteahhidine Kredi Ver", principal: 50000, dailyReturn: 14500, days: 5, totalBack: 72500, desc: "50.000 ₺ kredi ver -> 5 günde toplam 72.500 ₺ (+22.500 ₺ faiz kârı) tahsil et!" },
    { key: "lend_export", emoji: "🚢", name: "İhracatçı Sanayiciye Kredi Ver", principal: 140000, dailyReturn: 36000, days: 6, totalBack: 216000, desc: "140.000 ₺ kredi ver -> 6 günde toplam 216.000 ₺ (+76.000 ₺ faiz kârı) tahsil et!" }
  ];

  // 🎤 TV RÖPORTAJI SORULARI (#12)
  const TV_INTERVIEWS = [
    {
      q: "Muhabir: 'Şehirde yatırımlarınız hızla büyüyor; kazancınızı öncelikle nereye yönlendireceksiniz?'",
      opts: [
        { label: "🗣️ 'Halkımızın refahına, ucuz ulaşıma ve mahallelerimize!'", support: 8, rep: 5, cash: 0, stockBoost: 0.03 },
        { label: "📈 'Yeni fabrikalara, ihracata ve teknoloji kulelerine!'", support: 2, rep: 3, cash: 4500, stockBoost: 0.12 },
        { label: "🏪 'Çarşı esnafımıza ve çalışan kardeşlerimizin primlerine!'", support: 5, rep: 5, cash: 2500, morale: 18 }
      ]
    },
    {
      q: "Muhabir: 'Mevcut Belediye Başkanı Ekrem Çetin'in şehir yönetimini nasıl buluyorsunuz?'",
      opts: [
        { label: "🏛️ 'Şehrimiz çok daha hızlı asfalt, otobüs ve teleferik hak ediyor!'", support: 9, rep: 4, cash: 0, stockBoost: 0.04 },
        { label: "🤝 'Polemik değil, istihdam ve üretim üretmeye odaklanıyoruz.'", support: 5, rep: 6, cash: 3500, stockBoost: 0.08 },
        { label: "🌳 'Önce sahili, parkları ve temizliği el birliğiyle çözeceğiz!'", support: 8, rep: 5, cash: 1500, stockBoost: 0.05 }
      ]
    }
  ];

  // 🎨 PATRON KARAKTERİ & 3D MAKAM ARACI TASARIMI (#18)
  const BOSS_AVATARS = [
    { key: "classic", label: "👔 Klasik Holding Patronu" },
    { key: "sport", label: "🕶️ Modern Girişimci" },
    { key: "mayor", label: "🏛️ Babacan Halk İnsanı" },
    { key: "vision", label: "👑 Altın Vizyoner" }
  ];
  const CAR_PAINT_COLORS = [
    { key: "#dc2626", label: "🔴 İtalyan Kırmızı" },
    { key: "#0f172a", label: "⚫ Makam Siyahı" },
    { key: "#f8fafc", label: "⚪ İnci Beyazı" },
    { key: "#facc15", label: "🟡 Yarış Sarısı" },
    { key: "#0284c7", label: "🔵 Metalik Mavi" },
    { key: "#16a34a", label: "🟢 Zümrüt Yeşili" }
  ];
  const CAR_RIM_STYLES = [
    { key: "chrome", label: "✨ Parlak Krom", col: "#e2e8f0" },
    { key: "gold", label: "👑 24K Altın Jant", col: "#facc15" },
    { key: "black", label: "🖤 Mat Karbon", col: "#1e293b" }
  ];
  const CAR_NEON_COLORS = [
    { key: "none", label: "Kapalı", col: null },
    { key: "cyan", label: "💎 Buz Mavisi", col: "#22d3ee" },
    { key: "green", label: "💚 Zümrüt", col: "#4ade80" },
    { key: "purple", label: "💜 Mor Neon", col: "#c084fc" },
    { key: "red", label: "🔥 Ateş Kırmızı", col: "#f43f5e" },
    { key: "gold", label: "🌟 Altın Neon", col: "#fde047" }
  ];

  // Canlı Durum Değişkenleri (60 FPS)
  let currentRcTab = "bazaar"; // "bazaar" | "builder" | "coast" | "auto" | "corp" | "civic"
  let streetViewActive = false;

  // 3D Canlı Şehir Varlıkları
  const activeConstructionSites = {}; // landId -> { timeLeft, total, label }
  const liveCityBuses = [];
  const liveGarbageTrucks = [];
  const liveDeliveryVans = [];
  const liveTourBoats = [];
  const liveWeddingCars = [];
  const liveRaceCars = [];
  const liveIntercityCoaches = [];
  const liveOsbTrucks = [];
  const liveHealthAmbulances = [];
  let liveAirplane = null; // { wx, wy, wz, phase, timer, cityName, payout }
  let liveAsphaltRoller = null; // { wx, wz, timer }
  let cableCarPhase = 0; // 0..1 gidiş-dönüş 3D teleferik kabinleri!
  let bridgeTollTimer = 0;

  // Etkileşimli Olaylar
  let activeScaleSuspect = null; // { plate, tons, issue, bounty, timeLeft }
  let activeInterview = null; // { q, opts, timeLeft }
  let activeRace = null; // { progress, playerPos, boostUsed, timer, prize }
  const rcFloats = [];

  // Zamanlayıcılar
  let seasonTimer = 85;
  let goldTickTimer = 7;
  let cityCycleTimer = 0;
  let scaleSuspectTimer = 34;
  let interviewTimer = 68;
  let weddingTimer = 52;
  let nightMarketTimer = 0;
  let plazaEventTimer = 0;
  let radarFineTimer = 0;
  let fishAuctionCooldown = 0;
  let flightTimer = 18;
  let incumbentNewsTimer = 48;

  function rollCitizenRequests() {
    const shuf = CITIZEN_REQUEST_POOL.slice().sort(() => Math.random() - 0.5);
    return shuf.slice(0, 3).map((r) => Object.assign({}, r, { done: false }));
  }

  function createDefaultV29() {
    return {
      seasonIdx: 0, // 0: İlkbahar, 1: Yaz, 2: Sonbahar, 3: Kış
      publicSupport: 14, // %14 başlangıç oy desteği (Ekrem Çetin %58; %51+ olunca seçim kazanılabilir!)
      citizenRequestsSolved: 0,
      citizenRequests: rollCitizenRequests(),
      marketAisles: { coffee: 0, cold: 0, bakery: 0, autogear: 0 },
      scaleCaughtCount: 0,
      bazaarShops: { barber: false, pharmacy: false, bakery_trad: false, butcher: false, tailor: false },
      jewelry: { unlocked: false, goldGrams: 0, goldPrice: 2850, fxUnits: 0, fxPrice: 36 },
      wholesaleHal: { unlocked: false, lvl: 1 },
      deliveryAgency: { vans: 0, lvl: 1 },
      autoIndustry: { unlocked: false, lvl: 1, ekspertiz: false },
      drivingSchool: { unlocked: false, lvl: 1 },
      weddingHall: { unlocked: false, lvl: 1, eventsHosted: 0 },
      beachClub: { unlocked: false, lvl: 1 },
      seaTour: { boats: 0 },
      flights: { routeLvl: 0, vipJet: false, flightsDone: 0 },
      // v32.0 YENİ ÖZEL ŞEHİR SİSTEMLERİ: Otogar, OSB Üretim, Balıkçı Mezatı, Öğrenci Yurtları, Kat Karşılığı Dönüşüm
      otogar: { unlocked: false, coaches: 0, peronLvl: 1 },
      osbChain: { hazelnut: false, flour: false, textile: false },
      fishMarket: { unlocked: false, mezatLvl: 1, auctionsDone: 0 },
      studentLife: { dormBlocks: 0, cafeStreetLvl: 0 },
      katKarsiligiDone: 0,
      housing: {
        apt8: { built: false, mode: null, soldCount: 0 }, // mode: "building" | "ready" | "rented"
        site24: { built: false, mode: null, soldCount: 0 },
        res48: { built: false, mode: null, soldCount: 0 }
      },
      parcels: {
        np_station: { owned: false, boughtAtMult: 1.0 },
        np_coast: { owned: false, boughtAtMult: 1.0 },
        np_north: { owned: false, boughtAtMult: 1.0 },
        np_bridge: { owned: false, boughtAtMult: 1.0 }
      },
      // 🏛️ BELEDİYE HAZİNESİ, VERGİ SİSTEMİ & KAMU HİZMETLERİ (Şirket Kasasından Tamamen Ayrı Kamu Bütçesi!)
      municipal: {
        budget: 72000, // Mevcut belediye hazinesi (seçimi kazanınca devralınır, vergilerle büyür!)
        taxPolicy: "balanced", // "low" | "balanced" | "high"
        dailyTaxIn: 0,
        dailyTransitIn: 0,
        dailyStateGrant: 0,
        dailyMaintOut: 0,
        busCount: 0,
        garbageTrucks: 0,
        recyclingPlant: false,
        fireStation: false,
        policeHQ: false,
        zabitaHQ: false,
        roadAsphaltLvl: 0, // 0..5
        powerWaterLvl: 0, // 0..5
        urbanRenewalLvl: 0, // v32.0 #5 Belediye Kentsel Dönüşüm & Afet Güçlendirme (0..5)
        trafficRadarLvl: 0, // v32.0 #6 3B Trafik Denetimi & Radar Noktası (0..5)
        impoundLot: false, // v32.0 #6 Yediemin Çekici Otoparkı
        healthNetLvl: 0, // v32.0 #7 112 Acil Servis & Nöbetçi Sağlık Ağı (0..5)
        cableCarUnlocked: false, // #23 3D Teleferik!
        bayBridgeUnlocked: false // #14 3D Körfez Asma Köprüsü!
      },
      // 👔 KURUMSAL HOLDİNG, BANKA, MEDYA, YARIŞ & TASARIM
      board: { cfo: false, architect: false, cmo: false, counsel: false },
      activeSponsors: [], // { key, brand, cyclePay, daysLeft }
      playerBank: { unlocked: false, activeLoansOut: [] }, // { key, name, dailyReturn, daysLeft }
      media: { billboards: 0, localTv: false },
      racesWon: 0,
      bossStyle: {
        avatar: "classic",
        carColor: "#dc2626",
        rims: "gold",
        neon: "cyan"
      }
    };
  }

  function mergeV29(saved) {
    const def = createDefaultV29();
    if (!saved) return def;
    const out = Object.assign({}, def, saved);
    out.marketAisles = Object.assign({}, def.marketAisles, saved.marketAisles || {});
    out.bazaarShops = Object.assign({}, def.bazaarShops, saved.bazaarShops || {});
    out.jewelry = Object.assign({}, def.jewelry, saved.jewelry || {});
    out.wholesaleHal = Object.assign({}, def.wholesaleHal, saved.wholesaleHal || {});
    out.deliveryAgency = Object.assign({}, def.deliveryAgency, saved.deliveryAgency || {});
    out.autoIndustry = Object.assign({}, def.autoIndustry, saved.autoIndustry || {});
    out.drivingSchool = Object.assign({}, def.drivingSchool, saved.drivingSchool || {});
    out.weddingHall = Object.assign({}, def.weddingHall, saved.weddingHall || {});
    out.beachClub = Object.assign({}, def.beachClub, saved.beachClub || {});
    out.seaTour = Object.assign({}, def.seaTour, saved.seaTour || {});
    out.flights = Object.assign({}, def.flights, saved.flights || {});
    out.otogar = Object.assign({}, def.otogar, saved.otogar || {});
    out.osbChain = Object.assign({}, def.osbChain, saved.osbChain || {});
    out.fishMarket = Object.assign({}, def.fishMarket, saved.fishMarket || {});
    out.studentLife = Object.assign({}, def.studentLife, saved.studentLife || {});
    out.municipal = Object.assign({}, def.municipal, saved.municipal || {});
    out.board = Object.assign({}, def.board, saved.board || {});
    out.playerBank = Object.assign({}, def.playerBank, saved.playerBank || {});
    if (!Array.isArray(out.playerBank.activeLoansOut)) out.playerBank.activeLoansOut = [];
    if (!Array.isArray(out.activeSponsors)) out.activeSponsors = [];
    if (!Array.isArray(out.citizenRequests) || out.citizenRequests.length === 0) {
      out.citizenRequests = def.citizenRequests;
    }
    out.media = Object.assign({}, def.media, saved.media || {});
    out.bossStyle = Object.assign({}, def.bossStyle, saved.bossStyle || {});

    out.housing = Object.assign({}, def.housing);
    HOUSING_PROJECTS.forEach((hp) => {
      if (saved.housing && saved.housing[hp.key]) {
        out.housing[hp.key] = Object.assign({}, def.housing[hp.key], saved.housing[hp.key]);
      }
    });
    out.parcels = Object.assign({}, def.parcels);
    NEIGHBORHOOD_PARCELS.forEach((np) => {
      if (saved.parcels && saved.parcels[np.key]) {
        out.parcels[np.key] = Object.assign({}, def.parcels[np.key], saved.parcels[np.key]);
      }
    });
    return out;
  }

  function ensureV29(data) {
    if (!data.empire) return createDefaultV29();
    if (!data.empire.v29) data.empire.v29 = createDefaultV29();
    return data.empire.v29;
  }

  // =========================================================================
  // ADIM ADIM İLERLEME (AŞAMA 1 -> 4) VE BAŞKANLIK ŞARTLARI
  // =========================================================================
  function getOwnedLandCount(data) {
    const emp = data.empire || {};
    let c = 1; // 1. İstasyon
    if (emp.land2Owned) c += 1;
    if (emp.land3 && emp.land3.owned) c += 1;
    if (emp.extraLands) {
      Object.values(emp.extraLands).forEach((st) => {
        if (st && st.owned) c += 1;
      });
    }
    return c;
  }

  function getPlayerStage(data) {
    const metroMayorElected = !!(data.empire && data.empire.v28 && data.empire.v28.mayor && data.empire.v28.mayor.metroMayorElected);
    if (metroMayorElected) return { num: 5, badge: "👑 Aşama 5: Büyükşehir Belediye Başkanı" };
    const mayorElected = !!(data.empire && data.empire.v28 && data.empire.v28.mayor && data.empire.v28.mayor.elected);
    if (mayorElected) return { num: 4, badge: "🏛️ Aşama 4: 1. İlçe Belediye Başkanı" };
    const lands = getOwnedLandCount(data);
    const rep = data.reputation || 50;
    const day = data.dayNumber || 1;
    if (lands >= 3 || day >= 5 || rep >= 68) return { num: 3, badge: "🏢 Aşama 3: İlçe Holdingi" };
    if (lands >= 2 || day >= 3 || rep >= 55 || (data.pumpsUnlocked || 1) >= 3) return { num: 2, badge: "🏗️ Aşama 2: Tüccar & Müteahhit" };
    return { num: 1, badge: "⛽ Aşama 1: İstasyon & Esnaf" };
  }

  function getMayorElectionStatus(data) {
    const v29 = ensureV29(data);
    const v28 = data.empire && data.empire.v28;
    const elected = !!(v28 && v28.mayor && v28.mayor.elected);
    const lands = getOwnedLandCount(data);
    const sched = window.LivingCityV37 ? window.LivingCityV37.getElectionSchedule(data) : null;
    const dayOk = sched ? sched.canTriggerBallotNow : ((data.dayNumber || 1) >= 8 || lands >= 4);
    const repOk = (data.reputation || 50) >= 75;
    const monOk = !!(v28 && v28.monuments && Object.values(v28.monuments).some(Boolean));
    const sup = Math.min(96, Math.max(5, Math.round(v29.publicSupport || 14)));
    const rivalSup = Math.max(4, Math.min(86, 100 - sup - 8));
    const supOk = sup >= 51;
    return {
      elected,
      incumbentName: INCUMBENT_MAYOR_NAME,
      support: sup,
      rivalSupport: rivalSup,
      dayOk,
      repOk,
      monOk,
      supOk,
      lands,
      nextElectionDay: sched ? sched.nextElectionDay : 60,
      daysLeft: sched ? sched.daysLeft : 0,
      electionPeriod: sched ? sched.periodDays : 60,
      canRun: !elected && dayOk && repOk && monOk && supOk,
      campaignCost: 75000
    };
  }

  // =========================================================================
  // ÇARPANLAR & SİNERJİLER (MARKET REYONU, MEVSİM, MAHALLE DEĞERİ, YÖNETİM KURULU)
  // =========================================================================
  function getCurrentSeason(data) {
    const v29 = ensureV29(data);
    return SEASONS[(v29.seasonIdx || 0) % SEASONS.length];
  }

  function getMarketAisleMult(data) {
    const v29 = ensureV29(data);
    const season = getCurrentSeason(data);
    let m = 1.0;
    MARKET_AISLES.forEach((a) => {
      const lvl = (v29.marketAisles && v29.marketAisles[a.key]) || 0;
      if (lvl > 0) {
        let add = lvl * a.bonusPerLvl;
        if (a.key === "coffee" && season.key === "winter") add *= 1.25;
        if (a.key === "cold" && season.key === "summer") add *= 1.25;
        m += add;
      }
    });
    if (v29.wholesaleHal && v29.wholesaleHal.unlocked) m *= 1.25;
    if (v29.osbChain && v29.osbChain.hazelnut) m *= 1.25;
    if (v29.osbChain && v29.osbChain.flour) m *= 1.18;
    if (v29.studentLife && v29.studentLife.cafeStreetLvl > 0) m *= 1.0 + v29.studentLife.cafeStreetLvl * 0.06;
    if (plazaEventTimer > 0) m *= 1.5;
    return m;
  }

  function getSeasonFacilityMult(data, kind) {
    const v29 = ensureV29(data);
    const s = getCurrentSeason(data).key;
    let mult = 1.0;
    if (s === "summer" && (kind === "wash" || kind === "market")) mult *= 1.22;
    if (s === "winter" && (kind === "motel" || kind === "tow")) mult *= 1.3;
    if (s === "autumn" && (kind === "scale" || kind === "restaurant")) mult *= 1.2;
    if (s === "spring" && kind === "restaurant") mult *= 1.15;
    if (kind === "restaurant") {
      if (v29.fishMarket && v29.fishMarket.unlocked) mult *= 1.3;
      if (v29.osbChain && v29.osbChain.hazelnut) mult *= 1.2;
    }
    return mult;
  }

  function getOsbMallMult(data) {
    const v29 = ensureV29(data);
    return v29.osbChain && v29.osbChain.textile ? 1.3 : 1.0;
  }

  function getArchitectCostMult(data) {
    const v29 = ensureV29(data);
    return v29.board && v29.board.architect ? 0.85 : 1.0;
  }

  function getCfoUtilityMult(data) {
    const v29 = ensureV29(data);
    return v29.board && v29.board.cfo ? 0.8 : 1.0;
  }

  function getCmoCommercialMult(data) {
    const v29 = ensureV29(data);
    return v29.board && v29.board.cmo ? 1.22 : 1.0;
  }

  function getEkspertizCarMult(data) {
    const v29 = ensureV29(data);
    return v29.autoIndustry && v29.autoIndustry.ekspertiz ? 1.25 : 1.0;
  }

  function getRoadSpeedMult(data) {
    const v29 = ensureV29(data);
    return 1.0 + ((v29.municipal && v29.municipal.roadAsphaltLvl) || 0) * 0.05;
  }

  // =========================================================================
  // 🏛️ GERÇEK BELEDİYE BÜTÇESİ, VERGİ DAİRESİ & ŞEHİR NÜFUSU SİSTEMİ
  // =========================================================================
  function getTaxPolicyDef(v29) {
    const k = (v29 && v29.municipal && v29.municipal.taxPolicy) || "balanced";
    return TAX_POLICIES.find((p) => p.key === k) || TAX_POLICIES[1];
  }

  function calcCityPopulation(data) {
    const v29 = ensureV29(data);
    const emp = data.empire || {};
    const v28 = emp.v28 || {};
    const m = v29.municipal || {};
    let pop = 38000 + getOwnedLandCount(data) * 4200;
    if (emp.mallUnlocked) pop += 9500;
    pop += Object.values(v29.bazaarShops || {}).filter(Boolean).length * 2400;
    HOUSING_PROJECTS.forEach((hp) => {
      const st = v29.housing[hp.key];
      if (st && (st.built || st.soldCount > 0)) pop += 5500 + (st.soldCount || 0) * 2800;
    });
    pop += (m.busCount || 0) * 3200;
    pop += (m.roadAsphaltLvl || 0) * 4500;
    pop += (m.powerWaterLvl || 0) * 5200;
    pop += (m.urbanRenewalLvl || 0) * 4800;
    pop += (m.healthNetLvl || 0) * 6200;
    pop += ((v29.studentLife && v29.studentLife.dormBlocks) || 0) * 4500;
    if (v29.otogar && v29.otogar.unlocked) pop += 7500 + (v29.otogar.coaches || 0) * 1800;
    if (v28.tram && v28.tram.unlocked) pop += 14000 + (v28.tram.lvl || 1) * 3500;
    if (m.cableCarUnlocked) pop += 12000;
    if (m.bayBridgeUnlocked) pop += 26000;
    if (v28.mayor && v28.mayor.metroMayorElected && v28.surroundingCities) {
      Object.values(v28.surroundingCities).forEach((sc) => {
        if (sc && sc.unlocked) {
          pop += 18500;
          if (Array.isArray(sc.plots)) {
            pop += sc.plots.filter((p) => p && p.owned && p.builtKey).length * 2600;
          }
        }
      });
    }
    return Math.round(pop);
  }

  // Belediye altyapısı geliştikçe ve vergi politikasına göre oyuncunun ÖZEL şirketlerinin kazanç çarpanı!
  function getCityDevelopmentMult(data) {
    const v29 = ensureV29(data);
    const mStatus = getMayorElectionStatus(data);
    const popBonus = Math.min(0.65, Math.max(0, (calcCityPopulation(data) - 42000) / 300000));
    const taxMult = mStatus.elected ? getTaxPolicyDef(v29).privateBizMult : 1.0;
    const osbMult = getOsbMallMult(data) > 1 ? 1.08 : 1.0;
    return Number(((1.0 + popBonus) * taxMult * osbMult).toFixed(3));
  }

  function calcMunicipalBudgetFlow(data) {
    const v29 = ensureV29(data);
    const emp = data.empire || {};
    const m = v29.municipal;
    const season = getCurrentSeason(data).key;
    const pol = getTaxPolicyDef(v29);
    const pop = calcCityPopulation(data);

    const v28 = emp.v28 || {};
    const isMetroMayor = !!(v28.mayor && v28.mayor.metroMayorElected);
    const unlockedOtherCount =
      window.MetropolisV28 && window.MetropolisV28.getUnlockedSurroundingCount
        ? window.MetropolisV28.getUnlockedSurroundingCount(data)
        : 0;
    const metroScale = isMetroMayor ? 1.0 + unlockedOtherCount * 0.35 : 1.0;

    // 1) Emlak & Çevre Temizlik Vergisi (Nüfus + Araziler + Konutlar + Kentsel Dönüşüm + Büyükşehir İlçeleri)
    const propTax = Math.round(
      (280 + (pop / 1000) * 14 + getOwnedLandCount(data) * 85 + (m.urbanRenewalLvl || 0) * 120) *
        pol.taxMult *
        metroScale
    );

    // 2) Esnaf Ruhsat, İlan, Otogar Peron & OSB Harçları
    const rentedMallCount = emp.mallShops ? Object.values(emp.mallShops).filter((s) => s && s.rented).length : 0;
    const bazaarCount = Object.values(v29.bazaarShops || {}).filter(Boolean).length;
    const osbCount = Object.values(v29.osbChain || {}).filter(Boolean).length;
    const bizTax = Math.round(
      (160 +
        rentedMallCount * 55 +
        bazaarCount * 48 +
        osbCount * 95 +
        (v29.otogar && v29.otogar.unlocked ? 130 : 0) +
        (v29.autoIndustry.unlocked ? 140 : 0) +
        (v29.media.billboards || 0) * 40) *
        pol.taxMult *
        metroScale
    );

    // 3) Belediye Kamu İşletme & Ceza Gelirleri (Otobüs, Köprü, Teleferik, Elektrik/Su, Radar & Yediemin + Büyükşehir Mega Projeleri!)
    let transitAndUtil = 0;
    if (m.busCount > 0) transitAndUtil += m.busCount * 145;
    if (m.garbageTrucks > 0 && m.recyclingPlant) transitAndUtil += m.garbageTrucks * 165;
    if (m.powerWaterLvl > 0) {
      transitAndUtil += Math.round(m.powerWaterLvl * 320 * (season === "winter" ? 1.35 : 1.0));
    }
    if ((m.trafficRadarLvl || 0) > 0) {
      transitAndUtil += m.trafficRadarLvl * 260;
    }
    if (m.impoundLot) {
      transitAndUtil += 240;
    }
    if (m.cableCarUnlocked) {
      transitAndUtil += Math.round(680 * (season === "spring" || season === "summer" ? 1.3 : 1.0));
    }
    if (m.bayBridgeUnlocked) {
      transitAndUtil += 1180;
    }
    if (isMetroMayor && v28.mayor && v28.mayor.metroProjects) {
      if (v28.mayor.metroProjects.metroLine) transitAndUtil += 920;
      if (v28.mayor.metroProjects.megaDam) transitAndUtil += 1650;
    }

    // 4) Belediye Hizmet & Personel Bakım Gideri
    const maintOut =
      (m.busCount || 0) * 32 +
      (m.garbageTrucks || 0) * 28 +
      (m.fireStation ? 55 : 0) +
      (m.policeHQ ? 65 : 0) +
      (m.zabitaHQ ? 40 : 0) +
      (m.healthNetLvl || 0) * 45 +
      (m.roadAsphaltLvl || 0) * 35;

    const taxTotal = propTax + bizTax;
    const netCycle = Math.max(120, taxTotal + transitAndUtil - maintOut);
    const dailyGrantEst = Math.round((2500 + (pop / 1000) * 75) * metroScale);

    return {
      pop,
      pol,
      propTax,
      bizTax,
      taxTotal,
      transitAndUtil,
      maintOut,
      netCycle,
      dailyGrantEst
    };
  }

  function addMunicipalRevenue(data, amount, kind = "transit") {
    const v29 = ensureV29(data);
    const amt = Math.round(amount || 0);
    if (amt <= 0) return;
    v29.municipal.budget = Math.max(0, Math.round((v29.municipal.budget || 0) + amt));
    if (kind === "tax") v29.municipal.dailyTaxIn = (v29.municipal.dailyTaxIn || 0) + amt;
    else v29.municipal.dailyTransitIn = (v29.municipal.dailyTransitIn || 0) + amt;
  }

  function payFromMunicipalBudget(cost, title, data, helpers, onPaid) {
    const v29 = ensureV29(data);
    const mStatus = getMayorElectionStatus(data);
    if (!mStatus.elected) {
      if (helpers && helpers.sfx && helpers.sfx.burnFail) helpers.sfx.burnFail();
      if (helpers && helpers.showToast) {
        helpers.showToast(`🔒 "${title}" belediye yetkisindedir! Önce seçimi kazanıp Belediye Başkanı olmalısın.`);
      }
      return false;
    }
    const curBudget = Math.floor(v29.municipal.budget || 0);
    if (curBudget < cost) {
      if (helpers && helpers.sfx && helpers.sfx.burnFail) helpers.sfx.burnFail();
      if (helpers && helpers.showToast) {
        helpers.showToast(
          `🏛️ Belediye Bütçesi yetersiz! (Kasa: ${curBudget.toLocaleString("tr-TR")} ₺ / Gereken: ${cost.toLocaleString("tr-TR")} ₺) — Vergi ve gişe gelirlerinin birikmesini bekle!`
        );
      }
      return false;
    }
    v29.municipal.budget = curBudget - cost;
    if (helpers && helpers.saveGame) helpers.saveGame();
    if (helpers && helpers.updateHUD) helpers.updateHUD();
    if (onPaid) onPaid();
    return true;
  }

  function calcNeighborhoodMultiplier(data) {
    const v29 = ensureV29(data);
    const emp = data.empire || {};
    const v28 = emp.v28 || {};
    let mult = 1.0;
    if (emp.mallUnlocked) mult += 0.18;
    if (v28.tram && v28.tram.unlocked) mult += 0.22;
    if (v28.monuments) {
      Object.values(v28.monuments).forEach((b) => { if (b) mult += 0.09; });
    }
    if (v29.beachClub && v29.beachClub.unlocked) mult += 0.16;
    if (Object.values(v29.bazaarShops || {}).some(Boolean)) mult += 0.14;
    if (v29.municipal.roadAsphaltLvl > 0) mult += v29.municipal.roadAsphaltLvl * 0.07;
    if ((v29.municipal.urbanRenewalLvl || 0) > 0) mult += v29.municipal.urbanRenewalLvl * 0.12;
    if (v29.studentLife && v29.studentLife.dormBlocks > 0) mult += v29.studentLife.dormBlocks * 0.06;
    if (v29.municipal.cableCarUnlocked) mult += 0.25;
    if (v29.municipal.bayBridgeUnlocked) mult += 0.35;
    return Number(mult.toFixed(2));
  }

  // =========================================================================
  // 🏗️ #2 — CANLI 3D İNŞAAT ŞANTİYESİ & SARI KULE VİNÇ
  // =========================================================================
  function startConstructionSite(landId, label, data) {
    if (!landId) return;
    const v29 = data ? ensureV29(data) : null;
    const fast = v29 && v29.board && v29.board.architect;
    const dur = fast ? 6.5 : 12.0;
    activeConstructionSites[landId] = {
      timeLeft: dur,
      total: dur,
      label: label || "Yeni İnşaat"
    };
  }

  function speedUpAllSites(helpers) {
    let any = false;
    Object.keys(activeConstructionSites).forEach((lid) => {
      activeConstructionSites[lid].timeLeft = Math.max(0.2, activeConstructionSites[lid].timeLeft - 5.0);
      any = true;
    });
    if (any && helpers) {
      if (helpers.sfx) helpers.sfx.perfectHit();
      if (helpers.showToast) helpers.showToast("🏗️ Ustabaşı vinçleri hızlandırdı! İnşaat hızla tamamlanıyor!");
    }
  }

  // =========================================================================
  // 🚶 #40 — SOKAK SEVİYESİNDE GEZME MODU
  // =========================================================================
  function toggleStreetView(helpers) {
    if (window.Engine3D && window.Engine3D.isStreetViewMode) {
      streetViewActive = !!window.Engine3D.isStreetViewMode();
    }
    streetViewActive = !streetViewActive;
    if (streetViewActive) {
      if (window.GameplayV38 && window.GameplayV38.isPiloting && window.GameplayV38.isPiloting()) {
        window.GameplayV38.stopPilotMode();
      }
      if (window.MechanicsV23 && window.MechanicsV23.isDriving && window.MechanicsV23.isDriving()) {
        window.MechanicsV23.stopDriving();
      }
    }
    const btn = document.getElementById("btnStreetView");
    if (btn) btn.classList.toggle("street-on", streetViewActive);
    if (window.Engine3D && window.Engine3D.setStreetViewMode) {
      window.Engine3D.setStreetViewMode(streetViewActive);
    }
    if (helpers) {
      if (helpers.sfx) helpers.sfx.tap();
      if (helpers.showToast) {
        helpers.showToast(
          streetViewActive
            ? "🚶 Sokak Seviyesi Görünüm Açıldı! Parmağınla sürükleyip caddelerde ve dükkanların önünde gez!"
            : "🎥 Kuşbakışı 3D Şehir Kamerasına dönüldü."
        );
      }
    }
    return streetViewActive;
  }

  // =========================================================================
  // ANA 60 FPS DÜNYA DÖNGÜSÜ (TÜM 34 YENİ SİSTEMİN CANLI HAREKETİ & GELİRİ)
  // =========================================================================
  function syncPool(arr, count, initFn) {
    while (arr.length < count) arr.push(initFn(arr.length));
    if (arr.length > count) arr.length = count;
  }

  function hasAirportBuilt(data) {
    const ext = data.empire && data.empire.extraLands;
    if (!ext) return false;
    return Object.values(ext).some((st) => st && st.owned && st.projectKey === "airport");
  }

  function calcCityCycleEarnings(data) {
    const v29 = ensureV29(data);
    const season = getCurrentSeason(data).key;
    const cmo = getCmoCommercialMult(data);
    let biz = 0;
    let muni = 0;

    // Esnaf Çarşısı (#24)
    BAZAAR_SHOPS.forEach((sh) => {
      if (v29.bazaarShops[sh.key]) biz += sh.cyclePay;
    });
    if (season === "spring") biz *= 1.25;
    if (v29.wholesaleHal.unlocked) biz *= 1.2;

    // Kuyumcu vitrin kârı (#25)
    if (v29.jewelry.unlocked) biz += 210;

    // Sebze-Meyve & Balık Hali (#26)
    if (v29.wholesaleHal.unlocked) {
      biz += Math.round(280 * (1 + (v29.wholesaleHal.lvl - 1) * 0.35) * (season === "autumn" ? 1.3 : 1.0));
    }

    // Su, Tüp & Kargo Dağıtım (#32)
    if (v29.deliveryAgency.vans > 0) {
      biz += Math.round(v29.deliveryAgency.vans * 95 * (1 + (v29.deliveryAgency.lvl - 1) * 0.25) * (season === "winter" ? 1.4 : 1.0));
    }

    // Oto Sanayi & Ekspertiz (#30)
    if (v29.autoIndustry.unlocked) {
      biz += Math.round(320 * (1 + (v29.autoIndustry.lvl - 1) * 0.35) * (v29.autoIndustry.ekspertiz ? 1.3 : 1.0));
    }

    // Sürücü Kursu (#31) ve Düğün Salonu (#37)
    if (v29.drivingSchool.unlocked) biz += Math.round(230 * (1 + (v29.drivingSchool.lvl - 1) * 0.3));
    if (v29.weddingHall.unlocked) biz += Math.round(390 * (1 + (v29.weddingHall.lvl - 1) * 0.35) * (season === "summer" ? 1.3 : 1.0));

    // Sahil Çay Bahçesi & Plaj (#22) + Gezi Teknesi (#33)
    if (v29.beachClub.unlocked) {
      biz += Math.round(310 * (1 + (v29.beachClub.lvl - 1) * 0.35) * (season === "summer" ? 1.45 : 1.0));
    }
    if (v29.seaTour.boats > 0) {
      biz += Math.round(v29.seaTour.boats * 165 * (season === "summer" ? 1.4 : 1.0));
    }

    // Kiraya Verilen Müteahhitlik Konut Siteleri (#21)
    HOUSING_PROJECTS.forEach((hp) => {
      const st = v29.housing[hp.key];
      if (st && st.built && st.mode === "rented") biz += hp.cycleRent;
    });

    // Sponsorluklar (#11) + Reklam Bilboard & Yerel TV (#36)
    v29.activeSponsors.forEach((sp) => { biz += sp.cyclePay || 0; });
    if (v29.media.billboards > 0) biz += v29.media.billboards * 115;
    if (v29.media.localTv) biz += 540;
    if (nightMarketTimer > 0) biz += 380;

    // v32.0 YENİ ÖZEL GELİRLER: 🚌 Otogar & Otobüs Firman, 🏭 OSB Üretim, ⚓ Balıkçı Barınağı, 🎓 Öğrenci Yurdu & Kafe
    if (v29.otogar && v29.otogar.unlocked) {
      const unlockedCities = window.MetropolisV28 ? window.MetropolisV28.getUnlockedSurroundingCount(data) : 0;
      const cityRouteMult = 1 + unlockedCities * 0.25;
      biz += Math.round((260 + (v29.otogar.coaches || 0) * 195 + (v29.otogar.peronLvl || 1) * 110) * cityRouteMult);
    }
    if (v29.osbChain) {
      const hasRawSupply = !!(v29.wholesaleHal && v29.wholesaleHal.unlocked);
      const rawMult = hasRawSupply ? 1.55 : 1.0; // Hal ile entegre olunca ~2x kâr!
      OSB_FACTORIES.forEach((f) => {
        if (v29.osbChain[f.key]) biz += Math.round(f.cyclePay * rawMult);
      });
    }
    if (v29.fishMarket && v29.fishMarket.unlocked) {
      const fishBoats = (data.empire && data.empire.v28 && data.empire.v28.sea && data.empire.v28.sea.fishingBoats) || 0;
      const seaSeasonMult = season === "autumn" || season === "winter" ? 1.38 : 1.0;
      biz += Math.round((240 + (v29.fishMarket.mezatLvl || 1) * 135 + fishBoats * 85) * seaSeasonMult);
    }
    if (v29.studentLife) {
      biz += (v29.studentLife.dormBlocks || 0) * 290 + (v29.studentLife.cafeStreetLvl || 0) * 165;
    }
    if (plazaEventTimer > 0) {
      biz = Math.round(biz * 1.32) + 420;
    }

    biz = Math.round(biz * cmo * getCityDevelopmentMult(data));
    const muniFlow = calcMunicipalBudgetFlow(data);

    return { biz, muniFlow };
  }

  function triggerPlazaEvent(data, helpers) {
    const v29 = ensureV29(data);
    plazaEventTimer = 60;
    v29.publicSupport = Math.min(98, (v29.publicSupport || 14) + 5);
    data.reputation = Math.min(100, (data.reputation || 50) + 4);
    if (helpers && helpers.sfx && helpers.sfx.stadiumGoal) helpers.sfx.stadiumGoal();
    if (helpers && helpers.showToast) {
      helpers.showToast("🎪 Şehir Meydanı Dev Ekran Maç Yayını & Şenlik başladı! Çarşı ve Market ciroları +%50 coştu!");
    }
    if (helpers && helpers.saveGame) helpers.saveGame();
    if (helpers && helpers.updateHUD) helpers.updateHUD();
  }

  function updateV29(dt, data, helpers) {
    const v29 = ensureV29(data);
    const mayorElected = !!(data.empire && data.empire.v28 && data.empire.v28.mayor && data.empire.v28.mayor.elected);
    const roadMult = getRoadSpeedMult(data);

    // 1) 🏗️ 3D İnşaat Şantiyesi Sayaçları
    Object.keys(activeConstructionSites).forEach((lid) => {
      const s = activeConstructionSites[lid];
      s.timeLeft -= dt;
      if (s.timeLeft <= 0) {
        delete activeConstructionSites[lid];
      }
    });

    // 2) 🌸☀️🍂❄️ 4 Mevsim Geçişi
    seasonTimer -= dt;
    if (seasonTimer <= 0) {
      seasonTimer = 85;
      v29.seasonIdx = ((v29.seasonIdx || 0) + 1) % SEASONS.length;
      const ns = SEASONS[v29.seasonIdx];
      if (helpers && helpers.showToast) {
        helpers.showToast(`${ns.badge} mevsimi başladı! ${ns.desc}`);
      }
      if (helpers && helpers.updateHUD) helpers.updateHUD();
    }

    // 3) 💍 Kuyumcu & Döviz Canlı Kur Dalgalanması (#25)
    goldTickTimer -= dt;
    if (goldTickTimer <= 0) {
      goldTickTimer = 7.0;
      const gDelta = Math.round((Math.random() - 0.46) * 95);
      v29.jewelry.goldPrice = Math.max(2100, Math.min(4800, (v29.jewelry.goldPrice || 2850) + gDelta));
      const fDelta = (Math.random() - 0.46) * 1.4;
      v29.jewelry.fxPrice = Number(Math.max(28, Math.min(62, (v29.jewelry.fxPrice || 36) + fDelta)).toFixed(2));
    }

    // 4) 🚌 Belediye Otobüsleri, 🗑️ Çöp Kamyonları, 🚚 Su/Tüp/Kargo Kamyonetleri, 🛥️ Gezi Tekneleri (TrafficDirector Takip Mesafeli + Yön Kontrollü Wrap!)
    const TD = window.TrafficDirector;
    syncPool(liveCityBuses, v29.municipal.busCount || 0, (i) => {
      const wz = i % 2 === 0 ? -61.15 : 7.15;
      const dir = i % 2 === 0 ? 1 : -1;
      const prefX = -210 + i * 74;
      return {
        wx: TD ? TD.claimFreePos("rc_bus_" + i, prefX, wz, "x", dir, 9.2, -242, 242) : prefX,
        wz,
        dir,
        speed: 20
      };
    });
    liveCityBuses.forEach((b, i) => {
      const spd = TD ? TD.safeSpeed("rc_bus_" + i, b.wx, b.wz, b.dir, 0, 9.2, b.speed * roadMult) : b.speed * roadMult;
      b.wx += b.dir * spd * dt;
      if (b.dir > 0 && b.wx > 250) b.wx = TD ? TD.safeWrapCoord("rc_bus_" + i, -250, b.wz, "x", 1, 9.2) : -250;
      else if (b.dir < 0 && b.wx < -250) b.wx = TD ? TD.safeWrapCoord("rc_bus_" + i, 250, b.wz, "x", -1, 9.2) : 250;
    });

    syncPool(liveGarbageTrucks, v29.municipal.garbageTrucks || 0, (i) => {
      const wz = i % 2 === 0 ? -64.85 : 10.85;
      const dir = i % 2 === 0 ? -1 : 1;
      const prefX = 190 - i * 86;
      return {
        wx: TD ? TD.claimFreePos("rc_garb_" + i, prefX, wz, "x", dir, 7.8, -242, 242) : prefX,
        wz,
        dir,
        speed: 17
      };
    });
    liveGarbageTrucks.forEach((gt, i) => {
      const spd = TD ? TD.safeSpeed("rc_garb_" + i, gt.wx, gt.wz, gt.dir, 0, 7.8, gt.speed * roadMult) : gt.speed * roadMult;
      gt.wx += gt.dir * spd * dt;
      if (gt.dir > 0 && gt.wx > 250) gt.wx = TD ? TD.safeWrapCoord("rc_garb_" + i, -250, gt.wz, "x", 1, 7.8) : -250;
      else if (gt.dir < 0 && gt.wx < -250) gt.wx = TD ? TD.safeWrapCoord("rc_garb_" + i, 250, gt.wz, "x", -1, 7.8) : 250;
    });

    syncPool(liveDeliveryVans, v29.deliveryAgency.vans || 0, (i) => {
      const wz = i % 2 === 0 ? 10.85 : 72.15;
      const dir = i % 2 === 0 ? 1 : -1;
      const prefX = -175 + i * 78;
      return {
        wx: TD ? TD.claimFreePos("rc_van_" + i, prefX, wz, "x", dir, 6.2, -242, 242) : prefX,
        wz,
        dir,
        speed: 22
      };
    });
    liveDeliveryVans.forEach((dv, i) => {
      const spd = TD ? TD.safeSpeed("rc_van_" + i, dv.wx, dv.wz, dv.dir, 0, 6.2, dv.speed * roadMult) : dv.speed * roadMult;
      dv.wx += dv.dir * spd * dt;
      if (dv.dir > 0 && dv.wx > 250) dv.wx = TD ? TD.safeWrapCoord("rc_van_" + i, -250, dv.wz, "x", 1, 6.2) : -250;
      else if (dv.dir < 0 && dv.wx < -250) dv.wx = TD ? TD.safeWrapCoord("rc_van_" + i, 250, dv.wz, "x", -1, 6.2) : 250;
    });

    syncPool(liveTourBoats, v29.seaTour.boats || 0, (i) => ({
      wx: -95 + i * 55,
      wz: 123 + (i % 2) * 8,
      dir: i % 2 === 0 ? 1 : -1,
      speed: 14
    }));
    liveTourBoats.forEach((tb) => {
      tb.wx += tb.dir * tb.speed * dt;
      if (tb.wx > 155) tb.dir = -1;
      if (tb.wx < -155) tb.dir = 1;
    });

    // v32.0: 🚌 Şehirlerarası Otogar Otobüsleri, 🏭 OSB Tırları, 🏥 112 Ambulansları, 🚓 Radar & 🎪 Dev Ekran
    const coachCount = v29.otogar && v29.otogar.unlocked ? Math.max(1, v29.otogar.coaches || 0) : 0;
    syncPool(liveIntercityCoaches, coachCount, (i) => {
      const wz = i % 2 === 0 ? -61.15 : 7.15;
      const dir = i % 2 === 0 ? 1 : -1;
      const prefX = -220 + i * 82;
      return {
        wx: TD ? TD.claimFreePos("rc_coach_" + i, prefX, wz, "x", dir, 9.6, -242, 242) : prefX,
        wz,
        dir,
        speed: 22
      };
    });
    liveIntercityCoaches.forEach((ic, i) => {
      const spd = TD ? TD.safeSpeed("rc_coach_" + i, ic.wx, ic.wz, ic.dir, 0, 9.6, ic.speed * roadMult) : ic.speed * roadMult;
      ic.wx += ic.dir * spd * dt;
      if (ic.dir > 0 && ic.wx > 250) ic.wx = TD ? TD.safeWrapCoord("rc_coach_" + i, -250, ic.wz, "x", 1, 9.6) : -250;
      else if (ic.dir < 0 && ic.wx < -250) ic.wx = TD ? TD.safeWrapCoord("rc_coach_" + i, 250, ic.wz, "x", -1, 9.6) : 250;
    });

    const osbBuiltCount = v29.osbChain ? Object.values(v29.osbChain).filter(Boolean).length : 0;
    syncPool(liveOsbTrucks, osbBuiltCount, (i) => {
      const wz = i % 2 === 0 ? 10.85 : -64.85;
      const dir = i % 2 === 0 ? 1 : -1;
      const prefX = -165 + i * 96;
      return {
        wx: TD ? TD.claimFreePos("rc_osb_" + i, prefX, wz, "x", dir, 9.4, -242, 242) : prefX,
        wz,
        dir,
        speed: 19
      };
    });
    liveOsbTrucks.forEach((ot, i) => {
      const spd = TD ? TD.safeSpeed("rc_osb_" + i, ot.wx, ot.wz, ot.dir, 0, 9.4, ot.speed * roadMult) : ot.speed * roadMult;
      ot.wx += ot.dir * spd * dt;
      if (ot.dir > 0 && ot.wx > 250) ot.wx = TD ? TD.safeWrapCoord("rc_osb_" + i, -250, ot.wz, "x", 1, 9.4) : -250;
      else if (ot.dir < 0 && ot.wx < -250) ot.wx = TD ? TD.safeWrapCoord("rc_osb_" + i, 250, ot.wz, "x", -1, 9.4) : 250;
    });

    const ambCount = Math.min(3, v29.municipal.healthNetLvl || 0);
    syncPool(liveHealthAmbulances, ambCount, (i) => {
      const wz = i % 2 === 0 ? -61.15 : 7.15;
      const dir = i % 2 === 0 ? 1 : -1;
      const prefX = -160 + i * 110;
      return {
        wx: TD ? TD.claimFreePos("rc_amb_" + i, prefX, wz, "x", dir, 6.4, -242, 242) : prefX,
        wz,
        dir,
        speed: 23
      };
    });
    liveHealthAmbulances.forEach((am, i) => {
      const spd = TD ? TD.safeSpeed("rc_amb_" + i, am.wx, am.wz, am.dir, 0, 6.4, am.speed * roadMult) : am.speed * roadMult;
      am.wx += am.dir * spd * dt;
      if (am.dir > 0 && am.wx > 250) am.wx = TD ? TD.safeWrapCoord("rc_amb_" + i, -250, am.wz, "x", 1, 6.4) : -250;
      else if (am.dir < 0 && am.wx < -250) am.wx = TD ? TD.safeWrapCoord("rc_amb_" + i, 250, am.wz, "x", -1, 6.4) : 250;
    });

    if (plazaEventTimer > 0) plazaEventTimer = Math.max(0, plazaEventTimer - dt);
    if (fishAuctionCooldown > 0) fishAuctionCooldown = Math.max(0, fishAuctionCooldown - dt);

    if ((v29.municipal.trafficRadarLvl || 0) > 0 && mayorElected) {
      radarFineTimer += dt;
      if (radarFineTimer >= 9.0) {
        radarFineTimer = 0;
        const fineAmt = (v29.municipal.trafficRadarLvl || 1) * 210 + (v29.municipal.impoundLot ? 190 : 0);
        addMunicipalRevenue(data, fineAmt, "transit");
        rcFloats.push({ wx: 28, wz: -66, text: `🚓 RADAR & TRAFİK CEZASI +${fineAmt}₺`, color: "#38bdf8", life: 1.8 });
      }
    }

    // 5) 🌲 3D Teleferik Kabin Hareketi & 🌉 3D Körfez Köprüsü Gişe Akışı + 🛣️ Asfalt Silindiri
    if (v29.municipal.cableCarUnlocked) {
      cableCarPhase = (cableCarPhase + dt * 0.085) % 1;
    }
    if (v29.municipal.bayBridgeUnlocked) {
      bridgeTollTimer += dt;
      if (bridgeTollTimer >= 6.5) {
        bridgeTollTimer = 0;
        rcFloats.push({ wx: -112, wz: 118, text: "🌉 KÖRFEZ KÖPRÜSÜ GİŞE +320₺", color: "#38bdf8", life: 1.7 });
      }
    }
    if (liveAsphaltRoller) {
      const rSpd = TD ? TD.safeSpeed("rc_roller", liveAsphaltRoller.wx, liveAsphaltRoller.wz, 1, 0, 6.2, 18) : 18;
      liveAsphaltRoller.wx += rSpd * dt;
      liveAsphaltRoller.timer -= dt;
      if (liveAsphaltRoller.timer <= 0 || liveAsphaltRoller.wx > 250) liveAsphaltRoller = null;
    }

    // 6) ✈️ Şehirlerarası 3D Uçuş Hattı & Özel Jet İniş-Kalkışı (#3)
    if ((v29.flights.routeLvl > 0 || v29.flights.vipJet) && hasAirportBuilt(data)) {
      if (!liveAirplane) {
        flightTimer -= dt;
        if (flightTimer <= 0) {
          flightTimer = Math.max(12, 26 - v29.flights.routeLvl * 3);
          const unlockedCities = window.MetropolisV28 ? window.MetropolisV28.getUnlockedSurroundingCount(data) : 0;
          const pay = Math.round((950 + v29.flights.routeLvl * 480 + unlockedCities * 320) * (v29.flights.vipJet ? 1.45 : 1.0));
          liveAirplane = { wx: -220, wy: 36, wz: 36, phase: "landing", timer: 4.0, payout: pay };
        }
      } else {
        if (liveAirplane.phase === "landing") {
          liveAirplane.wx += 48 * dt;
          liveAirplane.wy = Math.max(2.2, liveAirplane.wy - 7.5 * dt);
          if (liveAirplane.wx >= 96) {
            liveAirplane.wx = 96;
            liveAirplane.wy = 2.2;
            liveAirplane.phase = "boarding";
            liveAirplane.timer = 3.2;
          }
        } else if (liveAirplane.phase === "boarding") {
          liveAirplane.timer -= dt;
          if (liveAirplane.timer <= 0) {
            data.cash += liveAirplane.payout;
            v29.flights.flightsDone = (v29.flights.flightsDone || 0) + 1;
            if (data.daily) data.daily.realCityIncome = (data.daily.realCityIncome || 0) + liveAirplane.payout;
            rcFloats.push({ wx: 96, wz: 36, text: `✈️ ŞEHİRLERARASI UÇUŞ +${liveAirplane.payout.toLocaleString("tr-TR")}₺`, color: "#fde047", life: 2.0 });
            liveAirplane.phase = "takeoff";
          }
        } else {
          liveAirplane.wx += 54 * dt;
          liveAirplane.wy += 9.5 * dt;
          if (liveAirplane.wx > 235) liveAirplane = null;
        }
      }
    }

    // 7) 🎉 Yaşayan Sokak Olayları: 3D Gelin Arabası Düğün Konvoyu (#34) & 🎪 Gece Pazarı (#9)
    if (nightMarketTimer > 0) nightMarketTimer = Math.max(0, nightMarketTimer - dt);
    if (liveWeddingCars.length === 0) {
      weddingTimer -= dt;
      if (weddingTimer <= 0 && (data.dayNumber || 1) >= 2) {
        weddingTimer = 64 + Math.random() * 25;
        for (let i = 0; i < 4; i++) {
          liveWeddingCars.push({
            wx: -252 - i * 13,
            wz: -61.15,
            speed: 24,
            color: i === 0 ? "#ffffff" : ["#f43f5e", "#38bdf8", "#facc15"][i - 1],
            tipped: false
          });
        }
        if (helpers && helpers.sfx && helpers.sfx.carHorn) helpers.sfx.carHorn();
      }
    } else {
      liveWeddingCars.forEach((wc, idx) => {
        const wSpd = TD ? TD.safeSpeed("rc_wed_" + idx, wc.wx, wc.wz, 1, 0, idx === 0 ? 7.2 : 5.4, wc.speed) : wc.speed;
        wc.wx += wSpd * dt;
        if (idx === 0 && !wc.tipped && wc.wx >= 0) {
          wc.tipped = true;
          const tip = v29.weddingHall.unlocked ? 1450 : 380;
          data.cash += tip;
          if (data.daily) data.daily.realCityIncome = (data.daily.realCityIncome || 0) + tip;
          rcFloats.push({ wx: 0, wz: -61, text: `👰 DÜĞÜN KONVOYU BAHŞİŞİ +${tip}₺!`, color: "#f472b6", life: 2.1 });
        }
      });
      if (liveWeddingCars[liveWeddingCars.length - 1].wx > 256) {
        liveWeddingCars.length = 0;
      }
    }

    // 8) 🏎️ Canlı 3D Go-Kart & Bulvar Yarışı (#15)
    if (activeRace) {
      activeRace.timer -= dt;
      activeRace.progress = Math.min(100, activeRace.progress + 18 * dt);
      liveRaceCars.forEach((rc, i) => {
        const rcSpd = TD ? TD.safeSpeed("rc_race_" + i, rc.wx, rc.wz, 1, 0, 5.2, rc.speed) : rc.speed;
        rc.wx += rcSpd * dt;
        if (rc.wx > 252) rc.wx = TD ? TD.safeWrapCoord("rc_race_" + i, -252, rc.wz, "x", 1, 5.2) : -252;
      });
      if (activeRace.progress >= 100 || activeRace.timer <= 0) {
        const won = activeRace.playerPos === 1;
        const prize = won ? activeRace.prize : Math.round(activeRace.prize * 0.35);
        data.cash += prize;
        if (won) v29.racesWon = (v29.racesWon || 0) + 1;
        if (data.daily) data.daily.realCityIncome = (data.daily.realCityIncome || 0) + prize;
        if (helpers && helpers.sfx) helpers.sfx.stadiumGoal();
        if (helpers && helpers.showToast) {
          helpers.showToast(won ? `🏆 YARIŞI 1. BİTİRDİN! Kupa ve +${prize.toLocaleString("tr-TR")} ₺ kazandın!` : `🏁 Yarış bitti (${activeRace.playerPos}. sıra)! Teselli ödülü +${prize.toLocaleString("tr-TR")} ₺!`);
        }
        activeRace = null;
        liveRaceCars.length = 0;
        if (helpers && helpers.updateHUD) helpers.updateHUD();
      }
    }

    // 9) 🚓 Otoyol & Kantar Kaçak / Aşırı Yük Denetimi (#6)
    if (!activeScaleSuspect && data.scaleUnlocked) {
      scaleSuspectTimer -= dt;
      if (scaleSuspectTimer <= 0) {
        scaleSuspectTimer = 46 + Math.random() * 20;
        const counselMult = v29.board.counsel ? 1.35 : 1.0;
        const bounty = Math.round((1850 + (data.scaleLvl || 1) * 420) * counselMult);
        if (v29.municipal.zabitaHQ || v29.municipal.policeHQ) {
          addMunicipalRevenue(data, bounty, "transit");
          v29.scaleCaughtCount = (v29.scaleCaughtCount || 0) + 1;
          rcFloats.push({ wx: 22, wz: -38, text: `🏛️ BELEDİYE ZABITA CEZASI +${bounty}₺`, color: "#38bdf8", life: 1.9 });
        } else {
          activeScaleSuspect = {
            plate: `34 KCK ${100 + Math.floor(Math.random() * 890)}`,
            tons: (44 + Math.random() * 9).toFixed(1),
            bounty,
            timeLeft: 38
          };
        }
      }
    } else if (activeScaleSuspect) {
      activeScaleSuspect.timeLeft -= dt;
      if (activeScaleSuspect.timeLeft <= 0) activeScaleSuspect = null;
    }

    // 10) 🎤 TV Röportajı & 🏛️ Mevcut Başkan Ekrem Çetin Haberleri
    if (!activeInterview) {
      interviewTimer -= dt;
      if (interviewTimer <= 0 && (data.dayNumber || 1) >= 2) {
        interviewTimer = 80 + Math.random() * 30;
        const item = TV_INTERVIEWS[Math.floor(Math.random() * TV_INTERVIEWS.length)];
        activeInterview = Object.assign({}, item, { timeLeft: 65 });
      }
    } else {
      activeInterview.timeLeft -= dt;
      if (activeInterview.timeLeft <= 0) activeInterview = null;
    }

    if (!mayorElected) {
      incumbentNewsTimer -= dt;
      if (incumbentNewsTimer <= 0) {
        incumbentNewsTimer = 70 + Math.random() * 30;
        if (window.MetropolisV28 && data.empire && data.empire.v28) {
          const msgs = [
            `📰 BELEDİYE: ${INCUMBENT_MAYOR_NAME}, yeni otobüs ve teleferik projesini yine bütçe bahanesiyle erteledi!`,
            `📰 ŞEHİR GÜNDEMİ: Vatandaşlar mahalle taleplerini çözen hayırsever iş insanına büyük destek veriyor!`
          ];
          const m = msgs[Math.floor(Math.random() * msgs.length)];
          if (Array.isArray(data.empire.v28.headlines) && data.empire.v28.headlines[0] !== m) {
            data.empire.v28.headlines.unshift(m);
            if (data.empire.v28.headlines.length > 8) data.empire.v28.headlines.pop();
          }
        }
      }
    }

    // 11) 🚒 Kamu Güvenlik Binaları Etkisi (#29)
    if (v29.municipal.fireStation || v29.municipal.policeHQ) {
      data.security = Math.min(100, Math.max(data.security || 65, 92));
    }

    // 12) Düzenli Döngü Geliri (8.0 sn): Özel İşletmeler -> Şirket Kasasına | Vergi & Kamu Geliri -> 🏛️ Belediye Bütçesine!
    cityCycleTimer += dt;
    if (cityCycleTimer >= 8.0) {
      cityCycleTimer -= 8.0;
      const earn = calcCityCycleEarnings(data);
      if (earn.biz > 0) {
        data.cash += earn.biz;
        if (data.daily) data.daily.realCityIncome = (data.daily.realCityIncome || 0) + earn.biz;
      }
      const mf = earn.muniFlow;
      if (mayorElected) {
        v29.municipal.budget = Math.max(0, Math.round((v29.municipal.budget || 0) + mf.netCycle));
        v29.municipal.dailyTaxIn = (v29.municipal.dailyTaxIn || 0) + mf.taxTotal;
        v29.municipal.dailyTransitIn = (v29.municipal.dailyTransitIn || 0) + mf.transitAndUtil;
        v29.municipal.dailyMaintOut = (v29.municipal.dailyMaintOut || 0) + mf.maintOut;
      } else {
        // Başkan Ekrem Çetin döneminde de belediye kasasında bir miktar kamu vergisi birikir
        v29.municipal.budget = Math.min(180000, Math.round((v29.municipal.budget || 72000) + mf.taxTotal * 0.35));
      }
    }

    // Uçuşan 3D Yazılar
    for (let i = rcFloats.length - 1; i >= 0; i--) {
      rcFloats[i].life -= dt;
      if (rcFloats[i].life <= 0) rcFloats.splice(i, 1);
    }

    // Sağ Menü Uyarı Parlaması
    const fab = document.getElementById("realCityBizBtn");
    if (fab) {
      const hasAction = !!(activeScaleSuspect || activeInterview || v29.citizenRequests.some((r) => !r.done && data.cash >= r.cost));
      fab.classList.toggle("reward-ready", hasAction);
    }
  }

  function onDayRollover(data) {
    const v29 = ensureV29(data);
    let bankInterestCollected = 0;

    // 🏦 Kendi Kredi Bankamızdan Günlük Taksit & Faiz Tahsilatı (#17)
    const cfoMult = v29.board && v29.board.cfo ? 1.2 : 1.0;
    for (let i = v29.playerBank.activeLoansOut.length - 1; i >= 0; i--) {
      const ln = v29.playerBank.activeLoansOut[i];
      const pay = Math.round(ln.dailyReturn * cfoMult);
      data.cash += pay;
      bankInterestCollected += pay;
      ln.daysLeft -= 1;
      if (ln.daysLeft <= 0) v29.playerBank.activeLoansOut.splice(i, 1);
    }

    // 🤝 Marka Sponsorluk Gün Sayacı (#11)
    for (let i = v29.activeSponsors.length - 1; i >= 0; i--) {
      v29.activeSponsors[i].daysLeft -= 1;
      if (v29.activeSponsors[i].daysLeft <= 0) v29.activeSponsors.splice(i, 1);
    }

    // Yeni Günde Vatandaş Taleplerini Tazele & Belediye Devlet Ödeneğini Yatır (#38)
    v29.citizenRequests = rollCitizenRequests();
    const mayorElected = !!(data.empire && data.empire.v28 && data.empire.v28.mayor && data.empire.v28.mayor.elected);
    const mf = calcMunicipalBudgetFlow(data);
    let muniStateGrant = 0;
    if (mayorElected) {
      muniStateGrant = mf.dailyGrantEst;
      v29.municipal.budget = Math.round((v29.municipal.budget || 0) + muniStateGrant);
      v29.publicSupport = Math.max(25, Math.min(98, (v29.publicSupport || 55) + mf.pol.dailySupportDelta));
    }
    const muniSummary = {
      budget: Math.round(v29.municipal.budget || 0),
      taxIn: Math.round(v29.municipal.dailyTaxIn || 0),
      transitIn: Math.round(v29.municipal.dailyTransitIn || 0),
      stateGrant: muniStateGrant,
      maintOut: Math.round(v29.municipal.dailyMaintOut || 0)
    };
    v29.municipal.dailyTaxIn = 0;
    v29.municipal.dailyTransitIn = 0;
    v29.municipal.dailyStateGrant = muniStateGrant;
    v29.municipal.dailyMaintOut = 0;
    return { bankInterestCollected, muniSummary };
  }

  // =========================================================================
  // v32.0 SADE GÖRSEL KART BİLEŞENİ (İkon Kutusu + Başlık + Net Kazanç + Tek Buton!)
  // =========================================================================
  function uiCard(opts) {
    const done = !!opts.done;
    const disabled = !!opts.disabled || done;
    const tone = done ? "done" : opts.muni ? "muni" : opts.gold ? "gold" : disabled ? "locked" : "buy";
    const dataAttrs = opts.attrs || "";
    const idAttr = opts.id ? `id="${opts.id}"` : "";
    return `
      <div class="v32-card ${done ? "is-done" : !disabled ? "is-ready" : "is-locked"}">
        <div class="v32-card-row">
          <div class="v32-tile-head">
            <div class="v32-ico">${opts.emoji || "🏢"}</div>
            <div class="v32-badges">
              ${opts.gain ? `<span class="v32-pill gain">${opts.gain}</span>` : ""}
              ${opts.sub ? `<span class="v32-pill sub">${opts.sub}</span>` : ""}
            </div>
          </div>
          <div class="v32-main">
            <div class="v32-title">${opts.title}</div>
            ${opts.desc ? `<div class="v32-desc">${opts.desc}</div>` : ""}
          </div>
        </div>
        <button ${idAttr} class="v32-btn ${tone} ${opts.cls || ""}" ${dataAttrs} ${disabled ? "disabled" : ""}>
          ${opts.btnText}
        </button>
      </div>
    `;
  }

  function setRcTab(tab) {
    if (tab) currentRcTab = tab;
  }

  function renderRealCityModal(data, helpers) {
    const v29 = ensureV29(data);
    const body = document.getElementById("realCityBody");
    const sBadge = document.getElementById("realCitySeasonBadge");
    if (!body) return;

    const season = getCurrentSeason(data);
    if (sBadge) sBadge.textContent = season.badge;

    const modalEl = document.getElementById("realCityModal");
    if (modalEl) {
      modalEl.querySelectorAll(".rc29-tab-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.rctab === currentRcTab);
      });
    }

    const stage = getPlayerStage(data);
    const archMult = getArchitectCostMult(data);
    const brand = (data.empire && data.empire.v23 && data.empire.v23.brandName) || "PATRON";
    const activeSiteCount = Object.keys(activeConstructionSites).length;

    const siteBannerHtml = activeSiteCount > 0
      ? `
        <div class="v32-alert-strip gold">
          <span>🏗️ <strong>${activeSiteCount} Şantiyede</strong> 3D Kule Vinç Çalışıyor</span>
          <button id="rc29SpeedCraneBtn" class="up-buy-btn" style="padding:5px 10px; font-size:11.5px;">⚡ Hızlandır</button>
        </div>
      `
      : "";

    function bindSiteSpeedBtn() {
      const sb = document.getElementById("rc29SpeedCraneBtn");
      if (sb) {
        sb.addEventListener("click", () => {
          speedUpAllSites(helpers);
          renderRealCityModal(data, helpers);
        });
      }
    }

    // =====================================================================
    // SEKME 1: 🏪 ÇARŞI, MARKET REYONLARI, OSB FABRİKALARI, HAL & KUYUMCU
    // =====================================================================
    if (currentRcTab === "bazaar") {
      const suspectHtml = activeScaleSuspect
        ? `
          <div class="v32-alert-strip danger">
            <div>
              <strong>🚓 KANTAR KAÇAK YÜK!</strong>
              <div style="font-size:11px;">${activeScaleSuspect.plate} • ${activeScaleSuspect.tons} Ton (${Math.ceil(activeScaleSuspect.timeLeft)}sn)</div>
            </div>
            <button id="rc29CatchScaleBtn" class="up-buy-btn" style="background:#16a34a; color:#fff;">Ceza (+${activeScaleSuspect.bounty}₺)</button>
          </div>
        `
        : "";

      const aisleCards = MARKET_AISLES.map((a) => {
        const lvl = v29.marketAisles[a.key] || 0;
        const cost = Math.round(a.baseCost * Math.pow(1.55, lvl));
        return uiCard({
          emoji: a.emoji,
          title: `${a.name} (Sv.${lvl}/5)`,
          gain: `+${Math.round(a.bonusPerLvl * 100)}% Market Ciro`,
          desc: a.desc,
          done: lvl >= 5,
          cls: "rc29-aisle-btn",
          attrs: `data-akey="${a.key}"`,
          btnText: lvl >= 5 ? "TAMAMLANDI ✓" : `Geliştir • ${cost.toLocaleString("tr-TR")} ₺`
        });
      }).join("");

      const bazaarCards = BAZAAR_SHOPS.map((sh) => {
        const owned = !!v29.bazaarShops[sh.key];
        return uiCard({
          emoji: sh.emoji,
          title: sh.name,
          gain: `+${sh.cyclePay} ₺/döngü`,
          sub: `+%${sh.supportGain} Halk Oyu`,
          done: owned,
          cls: "rc29-bazaar-btn",
          attrs: `data-skey="${sh.key}"`,
          btnText: owned ? "DÜKKAN AÇIK ✓" : `Dükkanı Aç • ${sh.cost.toLocaleString("tr-TR")} ₺`
        });
      }).join("");

      const hasHal = !!(v29.wholesaleHal && v29.wholesaleHal.unlocked);
      const osbCards = OSB_FACTORIES.map((of) => {
        const owned = !!(v29.osbChain && v29.osbChain[of.key]);
        const effPay = Math.round(of.cyclePay * (hasHal ? 1.55 : 1.0));
        return uiCard({
          emoji: of.emoji,
          title: of.name,
          gain: `+${effPay} ₺/döngü`,
          sub: of.boostText,
          desc: hasHal ? "✅ Hal tedariki aktif: Hammadde ucuz, 2x fabrika kârı!" : "Hal açılınca üretim kârı ekstra +%55 katlanır.",
          done: owned,
          cls: "rc29-osb-btn",
          attrs: `data-okey="${of.key}"`,
          btnText: owned ? "ÜRETİMDE ✓" : `Fabrikayı Kur • ${of.cost.toLocaleString("tr-TR")} ₺`
        });
      }).join("");

      const vanCost = Math.round(5200 * Math.pow(1.38, v29.deliveryAgency.vans || 0));
      const halCost = !v29.wholesaleHal.unlocked ? 22000 : Math.round(16000 * Math.pow(1.6, v29.wholesaleHal.lvl));
      const M28 = window.MetropolisV28;
      const v28 = M28 ? M28.ensureV28(data) : { couriers: { count: 0, lvl: 1 } };
      const nextCourierCost = Math.round(3800 * Math.pow(1.38, v28.couriers.count || 0));
      const syn = M28 ? M28.calcSupplyChainSynergies(data) : { hasFarm: false, hasAuto: false, hasRefinery: false, hasPower: false };

      const stage2Html = stage.num < 2
        ? `<div class="step-lock-card"><h4>🔒 OSB, Hal &amp; Kuyumcu (Aşama 2)</h4><p>Açmak için istasyonda 3 pompa aç veya 3. güne ulaş.</p></div>`
        : `
          <div class="v32-sec-hdr">🏭 ORGANİZE SANAYİ &amp; TOPTANCI HALİ</div>
          ${uiCard({
            id: "rc29HalBtn",
            emoji: "🚜",
            title: `Sebze-Meyve & Balık Hali ${v29.wholesaleHal.unlocked ? `(Sv.${v29.wholesaleHal.lvl}/5)` : ""}`,
            gain: "Market, Çarşı & OSB +%25-%55",
            desc: "Kendi dükkanlarına ve fabrikalarına aracısız ucuz ürün sağlar.",
            done: v29.wholesaleHal.unlocked && v29.wholesaleHal.lvl >= 5,
            btnText: !v29.wholesaleHal.unlocked ? "Hali Kur • 22.000 ₺" : v29.wholesaleHal.lvl >= 5 ? "MAKSİMUM ✓" : `Büyüt • ${halCost.toLocaleString("tr-TR")} ₺`
          })}
          ${osbCards}
          <div class="rep-section" style="border-color:#a855f7; margin:6px 0 10px;">
            <div style="font-size:12px; font-weight:900; color:#e9d5ff; margin-bottom:5px;">🏭 TESİSLER ARASI ÜRETİM SİNERJİLERİ</div>
            <div class="rep-row"><span>🌾 Çiftlik ➔ Market/Restoran +%35</span><strong style="color:${syn.hasFarm ? "#4ade80" : "#64748b"};">${syn.hasFarm ? "AKTİF ✅" : "Kapalı"}</strong></div>
            <div class="rep-row"><span>🚗 Oto Fabrika ➔ Taksi/Galeri +%35</span><strong style="color:${syn.hasAuto ? "#4ade80" : "#64748b"};">${syn.hasAuto ? "AKTİF ✅" : "Kapalı"}</strong></div>
            <div class="rep-row"><span>🏭 Rafineri ➔ Bedava Tanker</span><strong style="color:${syn.hasRefinery ? "#4ade80" : "#64748b"};">${syn.hasRefinery ? "AKTİF ✅" : "Kapalı"}</strong></div>
            <div class="rep-row"><span>⚡ Enerji Santrali ➔ Fatura -%50</span><strong style="color:${syn.hasPower ? "#4ade80" : "#64748b"};">${syn.hasPower ? "AKTİF ✅" : "Kapalı"}</strong></div>
          </div>

          <div class="v32-sec-hdr">💍 ÇARŞI KUYUMCU DÜKKANI</div>
          ${!v29.jewelry.unlocked
            ? uiCard({
                id: "rc29UnlockJewelryBtn",
                emoji: "💍",
                title: "Çarşı Kuyumcu & Saat Mağazası",
                gain: "+210 ₺/döngü Esnaf Geliri",
                desc: "Çarşıda yüksek cirolu mücevher mağazası açar. (Canlı altın ve döviz al-sat gişesi 🏦 Banka menüsündedir.)",
                gold: true,
                btnText: "Kuyumcuyu Aç • 19.500 ₺"
              })
            : uiCard({
                id: "rc29GoBankMarketsBtn",
                emoji: "💍",
                title: "Çarşı Kuyumcu Mağazası (Aktif • +210 ₺/döngü)",
                gain: `Altın: ${v29.jewelry.goldGrams} Gr • Döviz: ${v29.jewelry.fxUnits} $`,
                desc: "Altın, döviz ve borsa işlemlerinin tamamı 🏦 Banka & Finans Merkezinde yer alır.",
                gold: true,
                btnText: "🏦 Banka Altın & Döviz Gişesini Aç ➔"
              })}
        `;

      body.innerHTML = `
        ${siteBannerHtml}
        ${suspectHtml}
        <div class="v32-sec-hdr">🛒 MARKET REYONLARI (Çarpan: ${getMarketAisleMult(data).toFixed(2)}x)</div>
        ${aisleCards}
        <div class="v32-sec-hdr">🏪 MAHALLE ESNAF ÇARŞISI, KURYE &amp; DAĞITIM</div>
        ${bazaarCards}
        ${uiCard({
          id: "rc29CourierBtn",
          emoji: "🛵",
          title: `3D Motokurye Paket Filosu (${v28.couriers.count}/10 Kurye)`,
          gain: "Yağmurda +%50 Paket Kârı",
          desc: "Market, Restoran, Çarşı ve AVM siparişlerini mahallelere hızla taşır.",
          done: v28.couriers.count >= 10,
          btnText: v28.couriers.count >= 10 ? "10 KURYE TAMAM ✓" : `Kurye Ekle • ${nextCourierCost.toLocaleString("tr-TR")} ₺`
        })}
        ${uiCard({
          id: "rc29BuyVanBtn",
          emoji: "🚚",
          title: `Su, Tüp & Kargo Bayiliği (${v29.deliveryAgency.vans}/8 Araç)`,
          gain: "+95 ₺/araç (Kışın +%40)",
          desc: "3D mavi kamyonetler mahallelere su, tüp ve paket taşır.",
          done: v29.deliveryAgency.vans >= 8,
          btnText: v29.deliveryAgency.vans >= 8 ? "8 ARAÇ TAMAM ✓" : `Kamyonet Ekle • ${vanCost.toLocaleString("tr-TR")} ₺`
        })}
        ${stage2Html}
      `;

      bindSiteSpeedBtn();
      const csBtn = document.getElementById("rc29CatchScaleBtn");
      if (csBtn && activeScaleSuspect) {
        csBtn.addEventListener("click", () => {
          const b = activeScaleSuspect.bounty;
          data.cash += b;
          data.security = Math.min(100, (data.security || 65) + 4);
          v29.scaleCaughtCount = (v29.scaleCaughtCount || 0) + 1;
          if (data.daily) data.daily.realCityIncome = (data.daily.realCityIncome || 0) + b;
          activeScaleSuspect = null;
          helpers.sfx.policeSiren();
          helpers.showToast(`🚓 Kaçak yüklü tıra tutanak tutuldu! +${b.toLocaleString("tr-TR")} ₺`);
          helpers.saveGame();
          helpers.updateHUD();
          renderRealCityModal(data, helpers);
        });
      }
      body.querySelectorAll(".rc29-aisle-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const a = MARKET_AISLES.find((x) => x.key === btn.dataset.akey);
          const lvl = v29.marketAisles[a.key] || 0;
          if (!a || lvl >= 5) return;
          const cost = Math.round(a.baseCost * Math.pow(1.55, lvl));
          helpers.payForBusiness(cost, a.name, () => {
            v29.marketAisles[a.key] = lvl + 1;
            helpers.sfx.perfectHit();
            helpers.showToast(`${a.emoji} ${a.name} Sv.${lvl + 1} oldu!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      });
      body.querySelectorAll(".rc29-bazaar-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sh = BAZAAR_SHOPS.find((x) => x.key === btn.dataset.skey);
          if (!sh || v29.bazaarShops[sh.key]) return;
          helpers.payForBusiness(sh.cost, sh.name, () => {
            v29.bazaarShops[sh.key] = true;
            v29.publicSupport = Math.min(96, (v29.publicSupport || 14) + sh.supportGain);
            helpers.sfx.perfectHit();
            helpers.showToast(`${sh.emoji} ${sh.name} açıldı! (+%${sh.supportGain} Halk Oyu)`);
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      });
      body.querySelectorAll(".rc29-osb-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const of = OSB_FACTORIES.find((x) => x.key === btn.dataset.okey);
          if (!of || v29.osbChain[of.key]) return;
          helpers.payForBusiness(of.cost, of.name, () => {
            v29.osbChain[of.key] = true;
            startConstructionSite("land5", of.name, data);
            helpers.sfx.perfectHit();
            helpers.showToast(`🏭 ${of.name} üretime başladı! (${of.boostText})`);
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      });
      const crBtnBazaar = document.getElementById("rc29CourierBtn");
      if (crBtnBazaar && v28.couriers.count < 10) {
        crBtnBazaar.addEventListener("click", () => {
          helpers.payForBusiness(nextCourierCost, "Yeni 3D Motokurye", () => {
            v28.couriers.count += 1;
            helpers.sfx.carHorn();
            helpers.showToast(`🛵 ${v28.couriers.count}. Motokurye sefere başladı!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }
      const vBtn = document.getElementById("rc29BuyVanBtn");
      if (vBtn && v29.deliveryAgency.vans < 8) {
        vBtn.addEventListener("click", () => {
          helpers.payForBusiness(vanCost, "Su/Tüp/Kargo Kamyoneti", () => {
            v29.deliveryAgency.vans += 1;
            helpers.sfx.carHorn();
            helpers.showToast(`🚚 ${v29.deliveryAgency.vans}. Kamyonet sefere çıktı!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }
      const ujBtn = document.getElementById("rc29UnlockJewelryBtn");
      if (ujBtn) {
        ujBtn.addEventListener("click", () => {
          helpers.payForBusiness(19500, "Çarşı Kuyumcu Mağazası", () => {
            v29.jewelry.unlocked = true;
            helpers.sfx.cashRegister();
            helpers.showToast("💍 Çarşı Kuyumcu Mağazası açıldı!");
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }
      const goBankMkt = document.getElementById("rc29GoBankMarketsBtn");
      if (goBankMkt && window.BankV36) {
        goBankMkt.addEventListener("click", () => {
          document.getElementById("realCityModal").classList.add("hidden");
          window.BankV36.openBankModal("markets", data, helpers);
        });
      }
      const hBtn = document.getElementById("rc29HalBtn");
      if (hBtn) {
        hBtn.addEventListener("click", () => {
          helpers.payForBusiness(halCost, "Sebze-Meyve & Balık Hali", () => {
            if (!v29.wholesaleHal.unlocked) v29.wholesaleHal.unlocked = true;
            else v29.wholesaleHal.lvl += 1;
            helpers.sfx.perfectHit();
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }
      return;
    }

    // =====================================================================
    // SEKME 2: 🏗️ EMLAK, YAP-SAT, KAT KARŞILIĞI DÖNÜŞÜM & ÖĞRENCİ YURTLARI
    // =====================================================================
    if (currentRcTab === "builder") {
      if (stage.num < 2) {
        body.innerHTML = `<div class="step-lock-card"><h4>🔒 Emlak &amp; Müteahhitlik (Aşama 2)</h4><p>Önce 1. İstasyonda 3 pompa aç veya 2. Araziyi al.</p></div>`;
        return;
      }

      const nMult = calcNeighborhoodMultiplier(data);
      const housingHtml = HOUSING_PROJECTS.map((hp) => {
        const st = v29.housing[hp.key];
        const totalCost = Math.round((hp.landCost + hp.buildCost) * archMult);
        const sellVal = Math.round(hp.sellTotal * Math.min(1.6, nMult));
        let btns = "";
        if (!st.built) {
          btns = `<button class="shop-action-btn buy-deed rc29-house-act" data-hkey="${hp.key}" data-act="build">🏗️ İnşa Et • ${totalCost.toLocaleString("tr-TR")} ₺</button>`;
        } else if (st.mode === "ready") {
          btns = `
            <button class="shop-action-btn rent-fixed rc29-house-act" data-hkey="${hp.key}" data-act="sell">💵 Peşin Sat (+${sellVal.toLocaleString("tr-TR")} ₺)</button>
            <button class="shop-action-btn rent-share rc29-house-act" data-hkey="${hp.key}" data-act="rent">🔑 Kirala (+${hp.cycleRent} ₺/döngü)</button>
          `;
        } else if (st.mode === "rented") {
          btns = `<button class="shop-action-btn up-rent rc29-house-act" data-hkey="${hp.key}" data-act="sell">💵 Binayı Sat (+${sellVal.toLocaleString("tr-TR")} ₺)</button>`;
        }
        return `
          <div class="mall-shop-card ${st.mode === "rented" ? "rented" : st.built ? "owned" : ""}">
            <div class="shop-top-row">
              <div class="shop-title">${hp.emoji} ${hp.name}</div>
              <span class="shop-status-tag ${st.mode === "rented" ? "tag-rented" : st.built ? "tag-vacant" : "tag-sale"}">
                ${st.mode === "rented" ? "KİRADA" : st.built ? "HAZIR" : `Satış: ${st.soldCount || 0}`}
              </span>
            </div>
            <div class="shop-btn-row">${btns}</div>
          </div>
        `;
      }).join("");

      const kkCost = Math.round(36000 * archMult);
      const kkProfit = Math.round(58000 * Math.min(1.65, nMult));
      const dormCost = Math.round(28000 * Math.pow(1.48, v29.studentLife.dormBlocks || 0));
      const cafeCost = Math.round(14000 * Math.pow(1.45, v29.studentLife.cafeStreetLvl || 0));

      const parcelHtml = NEIGHBORHOOD_PARCELS.map((np) => {
        const st = v29.parcels[np.key];
        const curPrice = Math.round(np.basePrice * nMult);
        return uiCard({
          emoji: "📈",
          title: np.name,
          gain: `Değer: ${curPrice.toLocaleString("tr-TR")} ₺ (${nMult}x)`,
          sub: st.owned ? `Alış: ${st.boughtAtMult}x` : "Yatırımla Değerlenir",
          cls: "rc29-parcel-btn",
          attrs: `data-pkey="${np.key}"`,
          gold: st.owned,
          btnText: st.owned ? `💰 Kârla Sat (+${curPrice.toLocaleString("tr-TR")} ₺)` : `Tapuyu Al • ${curPrice.toLocaleString("tr-TR")} ₺`
        });
      }).join("");

      body.innerHTML = `
        ${siteBannerHtml}
        <div class="v32-sec-hdr">🏗️ YAP-SAT-KİRALA &amp; KAT KARŞILIĞI DÖNÜŞÜM</div>
        ${housingHtml}
        ${uiCard({
          id: "rc29KatKarsiligiBtn",
          emoji: "🏢",
          title: `Kat Karşılığı Kentsel Dönüşüm (Yenilenen: ${v29.katKarsiligiDone || 0})`,
          gain: `Peşin Pay: +${kkProfit.toLocaleString("tr-TR")} ₺`,
          sub: "+%3 Halk Oyu",
          desc: "Arsa parası vermeden eski apartmanı yenile, daire payını sat!",
          gold: true,
          btnText: `Eski Binayı Yenile • ${kkCost.toLocaleString("tr-TR")} ₺`
        })}

        <div class="v32-sec-hdr">🎓 ÜNİVERSİTE ÖĞRENCİ YURTLARI &amp; KAFE SOKAĞI</div>
        ${uiCard({
          id: "rc29DormBtn",
          emoji: "🛏️",
          title: `Özel Öğrenci Yurdu Bloğu (${v29.studentLife.dormBlocks}/4 Blok)`,
          gain: "+290 ₺/blok + 4.500 Öğrenci",
          desc: "Şehre binlerce öğrenci çeker, kira ve nüfus geliri büyür.",
          done: v29.studentLife.dormBlocks >= 4,
          btnText: v29.studentLife.dormBlocks >= 4 ? "4 YURT TAMAM ✓" : `Yurt Bloğu Dik • ${dormCost.toLocaleString("tr-TR")} ₺`
        })}
        ${uiCard({
          id: "rc29CafeStreetBtn",
          emoji: "☕",
          title: `Öğrenci Kafe & Kitapçı Sokağı (Sv.${v29.studentLife.cafeStreetLvl}/5)`,
          gain: "+165 ₺/sv + Market +%6",
          desc: "Akşam ekonomisini ve gençlik sokağını canlandırır.",
          done: v29.studentLife.cafeStreetLvl >= 5,
          btnText: v29.studentLife.cafeStreetLvl >= 5 ? "MAKSİMUM ✓" : `Sokağı Büyüt • ${cafeCost.toLocaleString("tr-TR")} ₺`
        })}

        <div class="v32-sec-hdr">📈 DEĞERLENEN MAHALLE ARSALARI (${nMult}x)</div>
        ${parcelHtml}
      `;

      bindSiteSpeedBtn();
      body.querySelectorAll(".rc29-house-act").forEach((btn) => {
        btn.addEventListener("click", () => {
          const hp = HOUSING_PROJECTS.find((x) => x.key === btn.dataset.hkey);
          const st = v29.housing[hp.key];
          const act = btn.dataset.act;
          const totalCost = Math.round((hp.landCost + hp.buildCost) * archMult);
          const sellVal = Math.round(hp.sellTotal * Math.min(1.6, nMult));
          if (act === "build") {
            helpers.payForBusiness(totalCost, `${hp.name} İnşaatı`, () => {
              st.built = true;
              st.mode = "ready";
              startConstructionSite("station", hp.name, data);
              helpers.sfx.perfectHit();
              helpers.showToast(`🏗️ ${hp.name} hazır! İster sat ister kirala.`);
              helpers.saveGame();
              helpers.updateHUD();
              renderRealCityModal(data, helpers);
            });
          } else if (act === "rent") {
            st.mode = "rented";
            helpers.sfx.cashRegister();
            helpers.showToast(`🔑 ${hp.name} kiraya verildi!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          } else if (act === "sell") {
            data.cash += sellVal;
            if (data.daily) data.daily.realCityIncome = (data.daily.realCityIncome || 0) + Math.max(0, sellVal - totalCost);
            st.built = false;
            st.mode = null;
            st.soldCount = (st.soldCount || 0) + 1;
            helpers.sfx.cashRegister();
            helpers.showToast(`💵 Daireler satıldı: +${sellVal.toLocaleString("tr-TR")} ₺!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          }
        });
      });

      const kkBtn = document.getElementById("rc29KatKarsiligiBtn");
      if (kkBtn) {
        kkBtn.addEventListener("click", () => {
          helpers.payForBusiness(kkCost, "Kat Karşılığı Kentsel Dönüşüm", () => {
            data.cash += kkProfit;
            v29.katKarsiligiDone = (v29.katKarsiligiDone || 0) + 1;
            v29.publicSupport = Math.min(96, (v29.publicSupport || 14) + 3);
            if (data.daily) data.daily.realCityIncome = (data.daily.realCityIncome || 0) + (kkProfit - kkCost);
            startConstructionSite("land7", "Kentsel Dönüşüm", data);
            helpers.sfx.cashRegister();
            helpers.showToast(`🏢 Eski bina yenilendi! Daire payın satıldı: +${kkProfit.toLocaleString("tr-TR")} ₺`);
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }

      const dBtn = document.getElementById("rc29DormBtn");
      if (dBtn && v29.studentLife.dormBlocks < 4) {
        dBtn.addEventListener("click", () => {
          helpers.payForBusiness(dormCost, "Özel Öğrenci Yurdu Bloğu", () => {
            v29.studentLife.dormBlocks += 1;
            startConstructionSite("land5", "Öğrenci Yurdu", data);
            helpers.sfx.perfectHit();
            helpers.showToast(`🛏️ ${v29.studentLife.dormBlocks}. Öğrenci Yurdu açıldı! (+4.500 Öğrenci)`);
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }

      const csBtn = document.getElementById("rc29CafeStreetBtn");
      if (csBtn && v29.studentLife.cafeStreetLvl < 5) {
        csBtn.addEventListener("click", () => {
          helpers.payForBusiness(cafeCost, "Öğrenci Kafe Sokağı", () => {
            v29.studentLife.cafeStreetLvl += 1;
            helpers.sfx.perfectHit();
            helpers.showToast(`☕ Öğrenci Kafe Sokağı Sv.${v29.studentLife.cafeStreetLvl} oldu!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }

      body.querySelectorAll(".rc29-parcel-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const np = NEIGHBORHOOD_PARCELS.find((x) => x.key === btn.dataset.pkey);
          const st = v29.parcels[np.key];
          const curPrice = Math.round(np.basePrice * nMult);
          if (!st.owned) {
            helpers.payForBusiness(curPrice, np.name, () => {
              st.owned = true;
              st.boughtAtMult = nMult;
              helpers.sfx.perfectHit();
              helpers.showToast(`🔑 ${np.name} alındı!`);
              helpers.saveGame();
              helpers.updateHUD();
              renderRealCityModal(data, helpers);
            });
          } else {
            st.owned = false;
            data.cash += curPrice;
            helpers.sfx.cashRegister();
            helpers.showToast(`📈 Parsel satıldı: +${curPrice.toLocaleString("tr-TR")} ₺!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          }
        });
      });
      return;
    }

    // =====================================================================
    // SEKME 3: 🚌 OTOGAR, TAKSİ, ⚓ İHRACAT LİMANI, KRUVAZİYER, BALIK MEZATI, SAHİL & ✈️ UÇUŞ
    // =====================================================================
    if (currentRcTab === "coast") {
      const M28 = window.MetropolisV28;
      const unlockedCities = M28 ? M28.getUnlockedSurroundingCount(data) : 0;
      const coachCost = Math.round(16500 * Math.pow(1.38, v29.otogar.coaches || 0));
      const peronCost = Math.round(14000 * Math.pow(1.5, v29.otogar.peronLvl || 1));

      const v28Obj = M28 ? M28.ensureV28(data) : { sea: { cruiseUnlocked: false, fishingBoats: 0 } };
      const v28Sea = v28Obj.sea || { cruiseUnlocked: false, fishingBoats: 0 };
      const cruiseOnMap = !!(M28 && M28.isCruiseActive && M28.isCruiseActive());
      const v24Taxi = (data.empire && data.empire.v24 && data.empire.v24.taxi) || { unlocked: false, fleetCount: 0 };
      const v24Port = (data.empire && data.empire.v24 && data.empire.v24.port) || { unlocked: false, shipmentsDone: 0 };
      const fishBoatCost = Math.round(6500 * Math.pow(1.45, v28Sea.fishingBoats || 0));
      const mezatUpCost = Math.round(12500 * Math.pow(1.5, v29.fishMarket.mezatLvl || 1));
      const mezatReward = Math.round((3200 + (v28Sea.fishingBoats || 0) * 850 + (v29.fishMarket.mezatLvl || 1) * 750) * (season.key === "autumn" || season.key === "winter" ? 1.4 : 1.0));

      const beachCost = !v29.beachClub.unlocked ? 24000 : Math.round(17000 * Math.pow(1.6, v29.beachClub.lvl));
      const boatCost = Math.round(11500 * Math.pow(1.42, v29.seaTour.boats || 0));
      const airportReady = hasAirportBuilt(data);
      const flightCost = Math.round(38000 * Math.pow(1.6, v29.flights.routeLvl || 0));

      body.innerHTML = `
        <div class="v32-sec-hdr">🚌 ŞEHİR OTOGARI, TAKSİ DURAĞI &amp; OTOBÜS FİLOSU</div>
        ${!v29.otogar.unlocked
          ? uiCard({
              id: "rc29UnlockOtogarBtn",
              emoji: "🚌",
              title: `Şehirlerarası Otogar & "${brand} Turizm"`,
              gain: "+565 ₺/döngü + Peron Kiraları",
              sub: `Açık Komşu Şehir: ${unlockedCities}/10`,
              desc: "Batı girişine 3D Otogar kurar, komşu şehirlere otobüs kaldırır.",
              gold: true,
              btnText: "Otogarı Kur • 34.000 ₺"
            })
          : `
            ${uiCard({
              id: "rc29BuyCoachBtn",
              emoji: "🚌",
              title: `"${brand} Turizm" 3D Otobüs Filosu (${v29.otogar.coaches}/8)`,
              gain: `+${Math.round(195 * (1 + unlockedCities * 0.25))} ₺/otobüs`,
              sub: `Hat Çarpanı: ${(1 + unlockedCities * 0.25).toFixed(2)}x`,
              desc: "Yeni 3D şehirlerarası yolcu otobüsü sefere çıkar.",
              done: v29.otogar.coaches >= 8,
              btnText: v29.otogar.coaches >= 8 ? "8 OTOBÜS TAMAM ✓" : `Otobüs Al • ${coachCost.toLocaleString("tr-TR")} ₺`
            })}
            ${uiCard({
              id: "rc29PeronUpBtn",
              emoji: "🎫",
              title: `Otogar Peron & Bilet Gişeleri (Sv.${v29.otogar.peronLvl}/5)`,
              gain: "+110 ₺/seviye",
              desc: "Diğer otobüs firmalarından peron ayakbastı kirası toplar.",
              done: v29.otogar.peronLvl >= 5,
              btnText: v29.otogar.peronLvl >= 5 ? "MAKSİMUM ✓" : `Peron Büyüt • ${peronCost.toLocaleString("tr-TR")} ₺`
            })}
          `}
        ${uiCard({
          id: "rc29OpenTaxiHubBtn",
          emoji: "🚕",
          title: `Şehir Taksi Durağı & Filosu (${v24Taxi.unlocked ? `${v24Taxi.fleetCount}/10 Taksi` : "Kurulmadı"})`,
          gain: v24Taxi.unlocked ? "3D Sarı Taksi Hattı Aktif" : "Şehir İçi Taksi Geliri",
          desc: "Taksi durağını ve telsiz ağını yönetmek için taksi panelini açar.",
          btnText: "🚕 Taksi Durağını Yönet ➔"
        })}

        <div class="v32-sec-hdr">⚓ İHRACAT LİMANI, KRUVAZİYER &amp; BALIKÇI MEZATI</div>
        ${uiCard({
          id: "rc29OpenExportPortBtn",
          emoji: "🚢",
          title: `Uluslararası İhracat Limanı (${v24Port.unlocked ? `${v24Port.shipmentsDone || 0} Sefer` : "Kurulmadı"})`,
          gain: v24Port.unlocked ? "Konteyner & Ro-Ro Seferleri" : "Deniz Aşırı İhracat",
          desc: "Güney limanında konteyner yükleme ve gemi ihracatını yönetir.",
          btnText: "⚓ İhracat Limanını Yönet ➔"
        })}
        ${uiCard({
          id: "rc29CruiseBtn",
          emoji: "🛳️",
          title: "Dev 3D Kruvaziyer Turist Gemisi",
          gain: "Yüksek Turist & Döviz Geliri",
          desc: "Güney limanına 4 katlı dev yolcu gemisi yanaşır, çarşı ve sahili canlandırır.",
          gold: v28Sea.cruiseUnlocked && !cruiseOnMap,
          disabled: v28Sea.cruiseUnlocked && cruiseOnMap,
          btnText: !v28Sea.cruiseUnlocked ? "İskeleyi Aç • 54.000 ₺" : cruiseOnMap ? "🛳️ Gemi Limanda" : "🛳️ Kruvaziyer Çağır"
        })}
        ${!v29.fishMarket.unlocked
          ? uiCard({
              id: "rc29UnlockFishHarborBtn",
              emoji: "⚓",
              title: "Sahil Balıkçı Barınağı & Mezathane",
              gain: "Restoran +%30 + Canlı Mezat",
              desc: "Karadeniz balıkçı tekneleri için barınak ve mezat salonu açar.",
              btnText: "Barınağı Aç • 21.000 ₺"
            })
          : `
            ${uiCard({
              id: "rc29RunMezatBtn",
              emoji: "🐟",
              title: `Canlı Sabah Balık Mezatı (Yapılan: ${v29.fishMarket.auctionsDone || 0})`,
              gain: `Anında +${mezatReward.toLocaleString("tr-TR")} ₺`,
              sub: season.key === "autumn" || season.key === "winter" ? "🔥 Palamut/Hamsi +%40" : "Taze Av",
              desc: "Kasalardaki taze balıkları esnafa ve restoranlara açık artırmayla sat!",
              gold: fishAuctionCooldown <= 0,
              disabled: fishAuctionCooldown > 0,
              btnText: fishAuctionCooldown > 0 ? `Tekneler Avda (${Math.ceil(fishAuctionCooldown)}sn)` : `🔔 Mezatı Başlat (+${mezatReward.toLocaleString("tr-TR")} ₺)`
            })}
            ${uiCard({
              id: "rc29MezatUpBtn",
              emoji: "🧊",
              title: `Soğuk Hava Deposu & Balık-Ekmek İskelesi (Sv.${v29.fishMarket.mezatLvl}/5)`,
              gain: "+135 ₺/döngü",
              done: v29.fishMarket.mezatLvl >= 5,
              btnText: v29.fishMarket.mezatLvl >= 5 ? "MAKSİMUM ✓" : `Geliştir • ${mezatUpCost.toLocaleString("tr-TR")} ₺`
            })}
          `}
        ${uiCard({
          id: "rc29FishBoatBtn",
          emoji: "🛥️",
          title: `Karadeniz Balıkçı Tekneleri (${v28Sea.fishingBoats || 0}/6 Tekne)`,
          gain: "Mezat +850₺ & Restoran +%6",
          desc: "3D balıkçı tekneleri güney denizinde avlanır.",
          done: (v28Sea.fishingBoats || 0) >= 6,
          btnText: (v28Sea.fishingBoats || 0) >= 6 ? "6 TEKNE DENİZDE ✓" : `Tekne Al • ${fishBoatCost.toLocaleString("tr-TR")} ₺`
        })}

        <div class="v32-sec-hdr">🏖️ SAHİL PLAJI, GEZİ TEKNESİ &amp; ✈️ UÇUŞ</div>
        ${uiCard({
          id: "rc29BeachBtn",
          emoji: "🏖️",
          title: `Sahil Çay Bahçesi & Plaj ${v29.beachClub.unlocked ? `(Sv.${v29.beachClub.lvl}/5)` : ""}`,
          gain: "Yazın +%45 Ciro • +%4 Oy",
          desc: "3D şemsiyeli plaj ve sahil çay bahçesi.",
          done: v29.beachClub.unlocked && v29.beachClub.lvl >= 5,
          btnText: !v29.beachClub.unlocked ? "Plajı Aç • 24.000 ₺" : v29.beachClub.lvl >= 5 ? "MAKSİMUM ✓" : `Büyüt • ${beachCost.toLocaleString("tr-TR")} ₺`
        })}
        ${uiCard({
          id: "rc29TourBoatBtn",
          emoji: "🛥️",
          title: `Koy Gezi Teknesi (${v29.seaTour.boats}/6 Tekne)`,
          gain: "+165 ₺/tekne",
          desc: "Sahil boyunca turist gezi turları düzenler.",
          done: v29.seaTour.boats >= 6,
          btnText: v29.seaTour.boats >= 6 ? "6 TEKNE ✓" : `Gezi Teknesi Al • ${boatCost.toLocaleString("tr-TR")} ₺`
        })}
        ${!airportReady
          ? `<div class="step-lock-card"><h4>🔒 3D Uçuş Ağı (Özel Havalimanı Gerekli)</h4><p>4.–16. arazilerden birine <strong>✈️ Özel Havalimanı</strong> kurunca açılır.</p></div>`
          : `
            ${uiCard({
              id: "rc29FlightRouteBtn",
              emoji: "✈️",
              title: `10 Şehre 3D Yolcu Uçuşu (Sv.${v29.flights.routeLvl}/5)`,
              gain: `Uçuş: ${v29.flights.flightsDone || 0} Sefer`,
              done: v29.flights.routeLvl >= 5,
              btnText: v29.flights.routeLvl === 0 ? "Hattı Aç • 38.000 ₺" : v29.flights.routeLvl >= 5 ? "TAM HAT ✓" : `Sefer Artır • ${flightCost.toLocaleString("tr-TR")} ₺`
            })}
            ${uiCard({
              id: "rc29VipJetBtn",
              emoji: "🛩️",
              title: "Patron VIP Özel Jet",
              gain: "Uçuş Geliri +%45",
              done: v29.flights.vipJet,
              btnText: v29.flights.vipJet ? "HANGARDA ✓" : "VIP Jet Al • 85.000 ₺"
            })}
          `}
      `;

      const uoBtn = document.getElementById("rc29UnlockOtogarBtn");
      if (uoBtn) {
        uoBtn.addEventListener("click", () => {
          helpers.payForBusiness(34000, "Şehirlerarası Otogar", () => {
            v29.otogar.unlocked = true;
            v29.otogar.coaches = Math.max(1, v29.otogar.coaches || 0);
            v29.publicSupport = Math.min(96, (v29.publicSupport || 14) + 4);
            helpers.sfx.carHorn();
            helpers.showToast(`🚌 Şehir Otogarı ve ilk "${brand} Turizm" otobüsü sefere başladı!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }
      const bcBtn = document.getElementById("rc29BuyCoachBtn");
      if (bcBtn && v29.otogar.coaches < 8) {
        bcBtn.addEventListener("click", () => {
          helpers.payForBusiness(coachCost, `${brand} Turizm Yeni Otobüs`, () => {
            v29.otogar.coaches += 1;
            helpers.sfx.carHorn();
            helpers.showToast(`🚌 ${v29.otogar.coaches}. Şehirlerarası Otobüs yola çıktı!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }
      const puBtn = document.getElementById("rc29PeronUpBtn");
      if (puBtn && v29.otogar.peronLvl < 5) {
        puBtn.addEventListener("click", () => {
          helpers.payForBusiness(peronCost, "Otogar Peron Kapasitesi", () => {
            v29.otogar.peronLvl += 1;
            helpers.sfx.perfectHit();
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }

      const ufhBtn = document.getElementById("rc29UnlockFishHarborBtn");
      if (ufhBtn) {
        ufhBtn.addEventListener("click", () => {
          helpers.payForBusiness(21000, "Sahil Balıkçı Barınağı & Mezathane", () => {
            v29.fishMarket.unlocked = true;
            helpers.sfx.shipHorn();
            helpers.showToast("⚓ Balıkçı Barınağı ve Mezathane açıldı!");
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }
      const rmBtn = document.getElementById("rc29RunMezatBtn");
      if (rmBtn && fishAuctionCooldown <= 0) {
        rmBtn.addEventListener("click", () => {
          fishAuctionCooldown = 35;
          data.cash += mezatReward;
          v29.fishMarket.auctionsDone = (v29.fishMarket.auctionsDone || 0) + 1;
          if (data.daily) data.daily.realCityIncome = (data.daily.realCityIncome || 0) + mezatReward;
          rcFloats.push({ wx: -64, wz: 84, text: `🐟 BALIK MEZATI +${mezatReward.toLocaleString("tr-TR")}₺`, color: "#38bdf8", life: 2.0 });
          helpers.sfx.cashRegister();
          helpers.showToast(`🐟 Sabah mezatında kasalar kapışıldı: +${mezatReward.toLocaleString("tr-TR")} ₺!`);
          helpers.saveGame();
          helpers.updateHUD();
          renderRealCityModal(data, helpers);
        });
      }
      const mUpBtn = document.getElementById("rc29MezatUpBtn");
      if (mUpBtn && v29.fishMarket.mezatLvl < 5) {
        mUpBtn.addEventListener("click", () => {
          helpers.payForBusiness(mezatUpCost, "Soğuk Hava Deposu & Balık İskelesi", () => {
            v29.fishMarket.mezatLvl += 1;
            helpers.sfx.perfectHit();
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }
      const fbBtn = document.getElementById("rc29FishBoatBtn");
      if (fbBtn && (v28Sea.fishingBoats || 0) < 6) {
        fbBtn.addEventListener("click", () => {
          helpers.payForBusiness(fishBoatCost, "Karadeniz Balıkçı Teknesi", () => {
            if (data.empire && data.empire.v28 && data.empire.v28.sea) {
              data.empire.v28.sea.fishingBoats = (data.empire.v28.sea.fishingBoats || 0) + 1;
            }
            helpers.sfx.shipHorn();
            helpers.showToast("🛥️ Yeni Balıkçı Teknesi denize açıldı!");
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }

      document.getElementById("rc29BeachBtn").addEventListener("click", () => {
        helpers.payForBusiness(beachCost, "Sahil Çay Bahçesi & Plaj", () => {
          if (!v29.beachClub.unlocked) {
            v29.beachClub.unlocked = true;
            v29.publicSupport = Math.min(96, (v29.publicSupport || 14) + 4);
            helpers.showToast("🏖️ Sahil Plajı açıldı! (+%4 Halk Oyu)");
          } else {
            v29.beachClub.lvl += 1;
          }
          helpers.sfx.perfectHit();
          helpers.saveGame();
          helpers.updateHUD();
          renderRealCityModal(data, helpers);
        });
      });
      const txHubBtn = document.getElementById("rc29OpenTaxiHubBtn");
      if (txHubBtn && window.CityV24) {
        txHubBtn.addEventListener("click", () => {
          document.getElementById("realCityModal").classList.add("hidden");
          window.CityV24.openDistrictModal("taxi", data, helpers);
        });
      }
      const exPortBtn = document.getElementById("rc29OpenExportPortBtn");
      if (exPortBtn && window.CityV24) {
        exPortBtn.addEventListener("click", () => {
          document.getElementById("realCityModal").classList.add("hidden");
          window.CityV24.openDistrictModal("port", data, helpers);
        });
      }
      const crBtnCoast = document.getElementById("rc29CruiseBtn");
      if (crBtnCoast && M28) {
        crBtnCoast.addEventListener("click", () => {
          if (!v28Sea.cruiseUnlocked) {
            helpers.payForBusiness(54000, "Dev Kruvaziyer İskelesi", () => {
              v28Sea.cruiseUnlocked = true;
              if (M28.startCruiseArrival) M28.startCruiseArrival(data, helpers, false);
              helpers.sfx.shipHorn();
              helpers.saveGame();
              helpers.updateHUD();
              renderRealCityModal(data, helpers);
            });
          } else if (!cruiseOnMap && M28.startCruiseArrival) {
            M28.startCruiseArrival(data, helpers, false);
            helpers.sfx.shipHorn();
            renderRealCityModal(data, helpers);
          }
        });
      }
      const tbBtn = document.getElementById("rc29TourBoatBtn");
      if (tbBtn && v29.seaTour.boats < 6) {
        tbBtn.addEventListener("click", () => {
          helpers.payForBusiness(boatCost, "Koy Gezi Teknesi", () => {
            v29.seaTour.boats += 1;
            helpers.sfx.shipHorn();
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }
      const frBtn = document.getElementById("rc29FlightRouteBtn");
      if (frBtn && airportReady && v29.flights.routeLvl < 5) {
        frBtn.addEventListener("click", () => {
          helpers.payForBusiness(flightCost, "Şehirlerarası 3D Uçuş Hattı", () => {
            v29.flights.routeLvl += 1;
            flightTimer = 1.5;
            helpers.sfx.perfectHit();
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }
      const vjBtn = document.getElementById("rc29VipJetBtn");
      if (vjBtn && airportReady && !v29.flights.vipJet) {
        vjBtn.addEventListener("click", () => {
          helpers.payForBusiness(85000, "VIP Özel Jet", () => {
            v29.flights.vipJet = true;
            helpers.sfx.perfectHit();
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }
      return;
    }

    // =====================================================================
    // SEKME 4: 🚗 OTO SANAYİ, EKSPERTİZ, 2. EL OTO PAZARI, YARIŞ & NEON ARABA (TEK MERKEZ!)
    // =====================================================================
    if (currentRcTab === "auto") {
      const sanayiCost = !v29.autoIndustry.unlocked ? 26000 : Math.round(19000 * Math.pow(1.6, v29.autoIndustry.lvl));
      const drvCost = !v29.drivingSchool.unlocked ? 18500 : Math.round(13500 * Math.pow(1.55, v29.drivingSchool.lvl));

      const v28 = data.empire && data.empire.v28;
      const hasWashAndGarage = !!(data.carWashUnlocked && data.garageUnlocked);
      const autoBonus = getEkspertizCarMult(data) * (window.MetropolisV28 && window.MetropolisV28.calcSupplyChainSynergies(data).hasAuto ? 1.35 : 1.0);
      const carLotHtml = v28 && Array.isArray(v28.carLot)
        ? v28.carLot.map((car, idx) => {
            const effRepair = hasWashAndGarage ? Math.round(car.repairCost * 0.5) : car.repairCost;
            const sellVal = Math.round((car.buyPrice + car.repairCost) * car.sellMult * (hasWashAndGarage ? 1.15 : 1.0) * autoBonus);
            return uiCard({
              emoji: "🚗",
              title: car.name,
              gain: `Satış Değeri: ${sellVal.toLocaleString("tr-TR")} ₺`,
              sub: car.repaired ? "Satışa Hazır ✨" : car.owned ? "Tamir Bekliyor 🔧" : "2. El Fırsat",
              cls: "rc29-usedcar-act",
              attrs: `data-cidx="${idx}" data-act="${!car.owned ? "buy" : !car.repaired ? "repair" : "sell"}"`,
              gold: car.repaired,
              btnText: !car.owned
                ? `Satın Al • ${car.buyPrice.toLocaleString("tr-TR")} ₺`
                : !car.repaired
                ? `🔧 Tamir Et & Parlat • ${effRepair.toLocaleString("tr-TR")} ₺`
                : `💰 Kârla Sat (+${sellVal.toLocaleString("tr-TR")} ₺)`
            });
          }).join("")
        : "";

      body.innerHTML = `
        <div class="v32-sec-hdr">🏁 3D BULVAR YARIŞI &amp; MAKAM ARACI MODİFİYE</div>
        <div class="rep-section" style="border-color:#ef4444; margin-bottom:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <strong style="font-size:13.5px; color:#fff;">🏎️ Bulvar Yarışı (${v29.racesWon || 0} Kupa)</strong>
            ${activeRace ? `<span class="shift-pill" style="color:#fde047;">${activeRace.playerPos}. Sıra</span>` : ""}
          </div>
          ${activeRace
            ? `<button id="rc29RaceBoostBtn" class="v32-btn gold" ${activeRace.boostUsed ? "disabled" : ""}>${activeRace.boostUsed ? "⚡ NİTRO BASILDI — FİNİŞE GİDİYOR!" : "⚡ NİTRO BAS & 1. SIRAYA GEÇ!"}</button>`
            : `<button id="rc29StartRaceBtn" class="v32-btn buy">🏁 Yarışa Gir • 2.500 ₺ (Ödül: 9.500 ₺)</button>`}
        </div>

        <div class="rep-section" style="border-color:#a855f7; margin-bottom:10px;">
          <div style="font-size:12px; font-weight:900; color:#e9d5ff; margin-bottom:5px;">🎨 3D Makam Aracı Rengi &amp; Alt Neon LED</div>
          <div style="display:flex; flex-wrap:wrap; gap:5px; margin-bottom:6px;">
            ${CAR_PAINT_COLORS.map((cp) => `<button class="sal-btn rc29-cp-btn ${v29.bossStyle.carColor === cp.key ? "active" : ""}" data-cp="${cp.key}" style="font-size:11px; padding:4px 8px;">${cp.label}</button>`).join("")}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:5px;">
            ${CAR_NEON_COLORS.map((nc) => `<button class="sal-btn rc29-neon-btn ${v29.bossStyle.neon === nc.key ? "active" : ""}" data-nc="${nc.key}" style="font-size:11px; padding:4px 8px;">${nc.label}</button>`).join("")}
          </div>
          <button id="v37RcEnterShowroomBtn" class="v32-btn gold" style="margin-top:8px; width:100%;">
            🚪 3B Koleksiyon Oto Galerime Gir &amp; 360° İncele ➔
          </button>
        </div>

        <div class="v32-sec-hdr" style="display:flex; justify-content:space-between; align-items:center;">
          <span>🚗 2. EL OTO PAZARI (AL - TAMİR ET - SAT)</span>
          <button id="rc29RefreshUsedCars" class="sal-btn" style="font-size:10.5px; padding:2px 8px;">🔄 Yenile</button>
        </div>
        ${carLotHtml}

        <div class="v32-sec-hdr">🔧 OTO SANAYİ, EKSPERTİZ &amp; SÜRÜCÜ KURSU</div>
        ${uiCard({
          id: "rc29SanayiBtn",
          emoji: "🔧",
          title: `Oto Sanayi Sitesi ${v29.autoIndustry.unlocked ? `(Sv.${v29.autoIndustry.lvl}/5)` : ""}`,
          gain: "+320 ₺/döngü",
          desc: "Motor, kaporta ve elektrik ustalarının sanayi dükkanları.",
          done: v29.autoIndustry.unlocked && v29.autoIndustry.lvl >= 5,
          btnText: !v29.autoIndustry.unlocked ? "Sanayiyi Kur • 26.000 ₺" : v29.autoIndustry.lvl >= 5 ? "MAKSİMUM ✓" : `Büyüt • ${sanayiCost.toLocaleString("tr-TR")} ₺`
        })}
        ${uiCard({
          id: "rc29EkspertizBtn",
          emoji: "🔍",
          title: "Kurumsal Oto Ekspertiz Merkezi",
          gain: "2. El Araç Satışı +%25 Değerli",
          done: v29.autoIndustry.ekspertiz,
          disabled: !v29.autoIndustry.unlocked,
          btnText: v29.autoIndustry.ekspertiz ? "AKTİF ✓" : !v29.autoIndustry.unlocked ? "🔒 Önce Sanayi Kur" : "Ekspertiz Aç • 16.000 ₺"
        })}
        ${uiCard({
          id: "rc29DrvSchoolBtn",
          emoji: "🎓",
          title: `Sürücü Kursu & Eğitim Pisti ${v29.drivingSchool.unlocked ? `(Sv.${v29.drivingSchool.lvl}/5)` : ""}`,
          gain: "+230 ₺/döngü",
          done: v29.drivingSchool.unlocked && v29.drivingSchool.lvl >= 5,
          btnText: !v29.drivingSchool.unlocked ? "Kursu Aç • 18.500 ₺" : v29.drivingSchool.lvl >= 5 ? "MAKSİMUM ✓" : `Büyüt • ${drvCost.toLocaleString("tr-TR")} ₺`
        })}
      `;

      const srBtn = document.getElementById("rc29StartRaceBtn");
      if (srBtn && !activeRace) {
        srBtn.addEventListener("click", () => {
          helpers.payForBusiness(2500, "3D Bulvar Yarışı Girişi", () => {
            activeRace = { progress: 5, playerPos: 2, boostUsed: false, timer: 12, prize: 9500 };
            liveRaceCars.length = 0;
            const cols = [v29.bossStyle.carColor || "#dc2626", "#facc15", "#38bdf8", "#22c55e"];
            for (let i = 0; i < 4; i++) {
              liveRaceCars.push({ wx: -180 - i * 9, wz: 10.6 + (i % 2) * 2.2, speed: 48 + i * 2, color: cols[i] });
            }
            helpers.sfx.carHorn();
            renderRealCityModal(data, helpers);
          });
        });
      }
      const rbBtn = document.getElementById("rc29RaceBoostBtn");
      if (rbBtn && activeRace && !activeRace.boostUsed) {
        rbBtn.addEventListener("click", () => {
          activeRace.boostUsed = true;
          activeRace.playerPos = 1;
          activeRace.progress = Math.min(95, activeRace.progress + 35);
          helpers.sfx.perfectHit();
          renderRealCityModal(data, helpers);
        });
      }
      body.querySelectorAll(".rc29-cp-btn").forEach((b) => {
        b.addEventListener("click", () => {
          v29.bossStyle.carColor = b.dataset.cp;
          helpers.sfx.tap();
          helpers.saveGame();
          renderRealCityModal(data, helpers);
        });
      });
      body.querySelectorAll(".rc29-neon-btn").forEach((b) => {
        b.addEventListener("click", () => {
          v29.bossStyle.neon = b.dataset.nc;
          helpers.sfx.tap();
          helpers.saveGame();
          renderRealCityModal(data, helpers);
        });
      });
      const show3dBtn = document.getElementById("v37RcEnterShowroomBtn");
      if (show3dBtn && window.LivingCityV37) {
        show3dBtn.addEventListener("click", () => {
          const rm = document.getElementById("realCityModal");
          if (rm) rm.classList.add("hidden");
          window.LivingCityV37.enterInterior("car_showroom", data, helpers);
        });
      }
      const refBtn = document.getElementById("rc29RefreshUsedCars");
      if (refBtn && v28 && window.MetropolisV28 && window.MetropolisV28.refreshCarLot) {
        refBtn.addEventListener("click", () => {
          window.MetropolisV28.refreshCarLot(data);
          helpers.sfx.tap();
          renderRealCityModal(data, helpers);
        });
      }
      body.querySelectorAll(".rc29-usedcar-act").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!v28 || !v28.carLot) return;
          const idx = Number(btn.dataset.cidx);
          const act = btn.dataset.act;
          const car = v28.carLot[idx];
          if (!car) return;
          const effRepair = hasWashAndGarage ? Math.round(car.repairCost * 0.5) : car.repairCost;
          const sellVal = Math.round((car.buyPrice + car.repairCost) * car.sellMult * (hasWashAndGarage ? 1.15 : 1.0) * autoBonus);
          if (act === "buy") {
            helpers.payForBusiness(car.buyPrice, `${car.name} Alımı`, () => {
              car.owned = true;
              helpers.sfx.tap();
              helpers.saveGame();
              helpers.updateHUD();
              renderRealCityModal(data, helpers);
            });
          } else if (act === "repair") {
            helpers.payForBusiness(effRepair, `${car.name} Tamir`, () => {
              car.repaired = true;
              helpers.sfx.perfectHit();
              helpers.saveGame();
              helpers.updateHUD();
              renderRealCityModal(data, helpers);
            });
          } else if (act === "sell") {
            data.cash += sellVal;
            if (data.daily) data.daily.carFlipIncome = (data.daily.carFlipIncome || 0) + (sellVal - car.buyPrice - effRepair);
            v28.carsFlipped = (v28.carsFlipped || 0) + 1;
            if (window.MetropolisV28 && window.MetropolisV28.replaceSoldCar) {
              window.MetropolisV28.replaceSoldCar(data, idx);
            } else {
              car.owned = false;
              car.repaired = false;
            }
            helpers.sfx.cashRegister();
            helpers.showToast(`🚗 Araç satıldı: +${sellVal.toLocaleString("tr-TR")} ₺!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          }
        });
      });

      document.getElementById("rc29SanayiBtn").addEventListener("click", () => {
        helpers.payForBusiness(sanayiCost, "Oto Sanayi Sitesi", () => {
          if (!v29.autoIndustry.unlocked) v29.autoIndustry.unlocked = true;
          else v29.autoIndustry.lvl += 1;
          helpers.sfx.perfectHit();
          helpers.saveGame();
          helpers.updateHUD();
          renderRealCityModal(data, helpers);
        });
      });
      const ekBtn = document.getElementById("rc29EkspertizBtn");
      if (ekBtn && v29.autoIndustry.unlocked && !v29.autoIndustry.ekspertiz) {
        ekBtn.addEventListener("click", () => {
          helpers.payForBusiness(16000, "Kurumsal Oto Ekspertiz", () => {
            v29.autoIndustry.ekspertiz = true;
            helpers.sfx.perfectHit();
            helpers.showToast("🔍 Oto Ekspertiz açıldı! Araç satışların +%25 değerlendi!");
            helpers.saveGame();
            helpers.updateHUD();
            renderRealCityModal(data, helpers);
          });
        });
      }
      document.getElementById("rc29DrvSchoolBtn").addEventListener("click", () => {
        helpers.payForBusiness(drvCost, "Sürücü Kursu", () => {
          if (!v29.drivingSchool.unlocked) v29.drivingSchool.unlocked = true;
          else v29.drivingSchool.lvl += 1;
          helpers.sfx.perfectHit();
          helpers.saveGame();
          helpers.updateHUD();
          renderRealCityModal(data, helpers);
        });
      });
      return;
    }

    // SEKME: 🥜 KARADENİZ ÜRÜN & İHRACAT BORSASI (Fındık, Çay, Balık — v37.0!)
    if (currentRcTab === "commodities" && window.LivingCityV37) {
      window.LivingCityV37.renderCommoditiesTabInto(body, data, helpers, () => renderRealCityModal(data, helpers));
      return;
    }

    // Eski kısayol uyumluluğu: "civic" çağrılırsa ortak belediye panelini çiz
    if (currentRcTab === "civic") {
      renderCivicServicesInto(body, data, helpers, () => renderRealCityModal(data, helpers));
      return;
    }

    // =====================================================================
    // SEKME 5: 📺 MEDYA, REKLAM BİLBOARDLARI, SPONSORLUK, DÜĞÜN SALONU & GECE PAZARI
    // (Banka işlemleri 🏦 Banka Merkezine, Yönetim Kurulu 🏆 Holding Merkezine taşındı!)
    // =====================================================================
    const tvHtml = activeInterview
      ? `
        <div class="rep-section" style="border-color:#f43f5e; background:rgba(136,19,55,0.28); margin-bottom:10px;">
          <div style="font-size:12px; font-weight:900; color:#fda4af;">🎤 CANLI TV RÖPORTAJI</div>
          <p style="font-size:12.5px; color:#fff; font-weight:800; margin:5px 0 8px;">${activeInterview.q}</p>
          <div style="display:grid; gap:6px;">
            ${activeInterview.opts.map((o, idx) => `
              <button class="sal-btn rc29-tv-opt" data-oidx="${idx}" style="text-align:left; padding:8px 10px; font-size:11.5px;">${o.label}</button>
            `).join("")}
          </div>
        </div>
      `
      : "";

    const sponsorHtml = SPONSOR_DEALS.map((sp) => {
      const active = v29.activeSponsors.find((x) => x.key === sp.key);
      const repOk = (data.reputation || 50) >= sp.minRep;
      return uiCard({
        emoji: sp.emoji,
        title: sp.brand,
        gain: `Peşin +${sp.upfront.toLocaleString("tr-TR")} ₺`,
        sub: `+${sp.cyclePay} ₺/döngü (${sp.days}g)`,
        done: !!active,
        disabled: !repOk,
        gold: repOk && !active,
        cls: "rc29-spon-btn",
        attrs: `data-spkey="${sp.key}"`,
        btnText: active ? `Aktif (${active.daysLeft} Gün)` : !repOk ? `🔒 İtibar ${sp.minRep} Gerekli` : `Anlaşma İmzala (+${sp.upfront.toLocaleString("tr-TR")} ₺)`
      });
    }).join("");

    const bbCost = Math.round(7500 * Math.pow(1.4, v29.media.billboards || 0));
    const wedCost = !v29.weddingHall.unlocked ? 32000 : Math.round(22000 * Math.pow(1.6, v29.weddingHall.lvl));

    body.innerHTML = `
      ${tvHtml}
      <div class="v32-sec-hdr">🤝 MARKA SPONSORLUKLARI (PEŞİN NAKİT!)</div>
      ${sponsorHtml}

      <div class="v32-sec-hdr">📺 MEDYA, BİLBOARD, DÜĞÜN SALONU &amp; ORGANİZASYON</div>
      ${uiCard({
        id: "rc29BillboardBtn",
        emoji: "🪧",
        title: `Işıklı 3D Cadde Bilboardları (${v29.media.billboards}/8 Pano)`,
        gain: "+115 ₺/pano kira",
        done: v29.media.billboards >= 8,
        btnText: v29.media.billboards >= 8 ? "8 PANO TAMAM ✓" : `Pano Dik • ${bbCost.toLocaleString("tr-TR")} ₺`
      })}
      ${uiCard({
        id: "rc29LocalTvBtn",
        emoji: "📺",
        title: "Kendi Yerel TV & Haber Kanalın",
        gain: "+540 ₺/döngü • +%6 Halk Oyu",
        done: v29.media.localTv,
        btnText: v29.media.localTv ? "YAYINDA ✓" : "TV Kanalı Kur • 58.000 ₺"
      })}
      ${uiCard({
        id: "rc29WedHallBtn",
        emoji: "👰",
        title: `Düğün, Nişan & Balo Salonu ${v29.weddingHall.unlocked ? `(Sv.${v29.weddingHall.lvl}/5)` : ""}`,
        gain: "+390 ₺/döngü • 4x Konvoy Bahşişi",
        done: v29.weddingHall.unlocked && v29.weddingHall.lvl >= 5,
        btnText: !v29.weddingHall.unlocked ? "Salonu Aç • 32.000 ₺" : v29.weddingHall.lvl >= 5 ? "MAKSİMUM ✓" : `Büyüt • ${wedCost.toLocaleString("tr-TR")} ₺`
      })}
      ${uiCard({
        id: "rc29NightMarketBtn",
        emoji: "🎪",
        title: "Hafta Sonu Gece Pazarı Karavanları",
        gain: "60 sn Canlı Ciro + %2 Oy",
        desc: "Şehir meydanında ışıklı sokak lezzetleri ve alışveriş karavanları açar.",
        disabled: nightMarketTimer > 0,
        btnText: nightMarketTimer > 0 ? `Meydanda Açık (${Math.ceil(nightMarketTimer)}sn)` : "Pazarı Kur • 3.200 ₺"
      })}
      ${
        data.empire && data.empire.v37 && Array.isArray(data.empire.v37.newsHistory)
          ? `
            <div class="v32-sec-hdr">📺 KARADENİZ ANA HABER BÜLTEN ARŞİVİ</div>
            <div class="rep-section" style="border-color:#ef4444;">
              ${data.empire.v37.newsHistory
                .slice(0, 5)
                .map(
                  (nh) =>
                    `<div style="font-size:11.5px; color:#e2e8f0; padding:4px 0; border-bottom:1px solid rgba(51,65,85,0.5);">
                      <strong style="color:#fda4af;">[Gün ${nh.day} • ${nh.tag}]</strong> ${nh.text}
                    </div>`
                )
                .join("")}
            </div>
          `
          : ""
      }
    `;

    body.querySelectorAll(".rc29-tv-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!activeInterview) return;
        const o = activeInterview.opts[Number(btn.dataset.oidx)];
        v29.publicSupport = Math.min(96, (v29.publicSupport || 14) + (o.support || 0));
        data.reputation = Math.min(100, (data.reputation || 50) + (o.rep || 0));
        if (o.cash) data.cash += o.cash;
        if (o.morale && data.empire && data.empire.v23) {
          data.empire.v23.morale = Math.min(150, (data.empire.v23.morale || 100) + o.morale);
        }
        activeInterview = null;
        helpers.sfx.perfectHit();
        helpers.showToast(`🎤 Canlı yayın beğenildi! Halk Oyun: %${v29.publicSupport}`);
        helpers.saveGame();
        helpers.updateHUD();
        renderRealCityModal(data, helpers);
      });
    });

    const nmBtnCorp = document.getElementById("rc29NightMarketBtn");
    if (nmBtnCorp && nightMarketTimer <= 0) {
      nmBtnCorp.addEventListener("click", () => {
        helpers.payForBusiness(3200, "Gece Pazarı Karavanları", () => {
          nightMarketTimer = 60;
          v29.publicSupport = Math.min(96, (v29.publicSupport || 14) + 2);
          helpers.sfx.perfectHit();
          helpers.showToast("🎪 Gece Pazarı meydanda kuruldu!");
          helpers.saveGame();
          helpers.updateHUD();
          renderRealCityModal(data, helpers);
        });
      });
    }

    body.querySelectorAll(".rc29-spon-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sp = SPONSOR_DEALS.find((x) => x.key === btn.dataset.spkey);
        if (!sp) return;
        data.cash += sp.upfront;
        if (data.daily) data.daily.realCityIncome = (data.daily.realCityIncome || 0) + sp.upfront;
        v29.activeSponsors.push({ key: sp.key, brand: sp.brand, cyclePay: sp.cyclePay, daysLeft: sp.days });
        helpers.sfx.cashRegister();
        helpers.showToast(`🤝 ${sp.brand} sponsorluğu imzalandı: +${sp.upfront.toLocaleString("tr-TR")} ₺!`);
        helpers.saveGame();
        helpers.updateHUD();
        renderRealCityModal(data, helpers);
      });
    });

    const bbBtn = document.getElementById("rc29BillboardBtn");
    if (bbBtn && v29.media.billboards < 8) {
      bbBtn.addEventListener("click", () => {
        helpers.payForBusiness(bbCost, "3D Cadde Reklam Panosu", () => {
          v29.media.billboards += 1;
          helpers.sfx.perfectHit();
          helpers.saveGame();
          helpers.updateHUD();
          renderRealCityModal(data, helpers);
        });
      });
    }
    const tvBtn = document.getElementById("rc29LocalTvBtn");
    if (tvBtn && !v29.media.localTv) {
      tvBtn.addEventListener("click", () => {
        helpers.payForBusiness(58000, "Yerel TV Kanalı", () => {
          v29.media.localTv = true;
          v29.publicSupport = Math.min(96, (v29.publicSupport || 14) + 6);
          helpers.sfx.perfectHit();
          helpers.showToast("📺 Yerel TV Kanalın yayında! (+%6 Halk Oyu)");
          helpers.saveGame();
          helpers.updateHUD();
          renderRealCityModal(data, helpers);
        });
      });
    }
    const whBtn = document.getElementById("rc29WedHallBtn");
    if (whBtn && !(v29.weddingHall.unlocked && v29.weddingHall.lvl >= 5)) {
      whBtn.addEventListener("click", () => {
        helpers.payForBusiness(wedCost, "Düğün & Balo Salonu", () => {
          if (!v29.weddingHall.unlocked) v29.weddingHall.unlocked = true;
          else v29.weddingHall.lvl += 1;
          helpers.sfx.perfectHit();
          helpers.saveGame();
          helpers.updateHUD();
          renderRealCityModal(data, helpers);
        });
      });
    }
  }

  // =========================================================================
  // 🏛️ BİRLEŞTİRİLMİŞ BELEDİYE KAMU HİZMETLERİ PANELİ (🏛️ Belediye Ekranı İçinde Çalışır!)
  // =========================================================================
  function renderCivicServicesInto(body, data, helpers, refreshFn) {
    if (!body) return;
    const v29 = ensureV29(data);
    const m = v29.municipal;
    const mStatus = getMayorElectionStatus(data);
    const mf = calcMunicipalBudgetFlow(data);
    const v28 = data.empire && data.empire.v28;
    const refresh = refreshFn || (() => renderCivicServicesInto(body, data, helpers, refreshFn));

    const busCost = Math.round(14000 * Math.pow(1.38, m.busCount));
    const tramCost = v28 && v28.tram && !v28.tram.unlocked ? 28000 : Math.round(22000 * Math.pow(1.6, (v28 && v28.tram && v28.tram.lvl) || 1));
    const radarCost = Math.round(22000 * Math.pow(1.55, m.trafficRadarLvl || 0));
    const healthCost = Math.round(26000 * Math.pow(1.58, m.healthNetLvl || 0));
    const urbanCost = Math.round(32000 * Math.pow(1.62, m.urbanRenewalLvl || 0));
    const garCost = Math.round(11000 * Math.pow(1.4, m.garbageTrucks));
    const roadCost = Math.round(28000 * Math.pow(1.65, m.roadAsphaltLvl));
    const gridCost = Math.round(34000 * Math.pow(1.65, m.powerWaterLvl));

    const headerBanner = mStatus.elected
      ? `
        <div class="rep-section" style="border-color:#22c55e; background:rgba(20,83,45,0.28); margin-bottom:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <strong style="color:#4ade80; font-size:13.5px;">🏛️ BELEDİYE HAZİNESİ</strong>
            <span class="shift-pill" style="color:#fde047; font-size:13px;">🏛️ ${Math.round(m.budget || 0).toLocaleString("tr-TR")} ₺</span>
          </div>
          <div style="font-size:11.5px; color:#cbd5e1;">
            Döngü Net Vergi &amp; Hizmet Geliri: <strong style="color:#4ade80;">+${mf.netCycle.toLocaleString("tr-TR")} ₺</strong> • Şirket kasana dokunulmaz!
          </div>
        </div>
      `
      : `
        <div class="v32-alert-strip gold">
          <span>🔒 Şu an <strong>${mStatus.incumbentName}</strong> görevde. Başkan seçilince tüm bu yatırımlar <strong>Belediye Hazinesinden (${Math.round(m.budget || 72000).toLocaleString("tr-TR")} ₺)</strong> yapılır!</span>
        </div>
      `;

    body.innerHTML = `
      ${headerBanner}
      <div class="v32-sec-hdr">🚄 TOPLU ULAŞIM &amp; TRAFİK DENETİMİ</div>
      ${uiCard({
        id: "rc29MuniBusBtn",
        emoji: "🚌",
        title: `Belediye Otobüsü Ağı (${m.busCount}/8 Otobüs)`,
        gain: "+145 ₺/otobüs + 3.200 Nüfus",
        muni: mStatus.elected,
        done: m.busCount >= 8,
        disabled: !mStatus.elected,
        btnText: !mStatus.elected ? "🔒 Başkan Olunca Açılır" : m.busCount >= 8 ? "8 OTOBÜS TAMAM ✓" : `🏛️ Otobüs Al • ${busCost.toLocaleString("tr-TR")} ₺`
      })}
      ${v28 ? uiCard({
        id: "rc29MuniTramBtn",
        emoji: "🚄",
        title: `3D Hızlı Şehir Tramvayı ${v28.tram.unlocked ? `(Sv.${v28.tram.lvl}/5)` : ""}`,
        gain: "+14.000 Nüfus & +%40 Akış",
        muni: mStatus.elected,
        done: v28.tram.unlocked && v28.tram.lvl >= 5,
        disabled: !mStatus.elected,
        btnText: !mStatus.elected ? "🔒 Başkan Olunca Açılır" : !v28.tram.unlocked ? "🏛️ Tramvay Kur • 28.000 ₺" : v28.tram.lvl >= 5 ? "5 HAT TAMAM ✓" : `🏛️ Hattı Büyüt • ${tramCost.toLocaleString("tr-TR")} ₺`
      }) : ""}
      ${uiCard({
        id: "rc29RadarBtn",
        emoji: "🚓",
        title: `3B Trafik Radarı & Denetim Noktası (Sv.${m.trafficRadarLvl || 0}/5)`,
        gain: "+260 ₺/sv Belediye Ceza Geliri",
        desc: "Bulvarda hız ve kural ihlallerinden Belediye Kasasına gelir toplar.",
        muni: mStatus.elected,
        done: (m.trafficRadarLvl || 0) >= 5,
        disabled: !mStatus.elected,
        btnText: !mStatus.elected ? "🔒 Başkan Olunca Açılır" : (m.trafficRadarLvl || 0) >= 5 ? "TAM DENETİM ✓" : `🏛️ Radar Kur • ${radarCost.toLocaleString("tr-TR")} ₺`
      })}
      ${uiCard({
        id: "rc29ImpoundBtn",
        emoji: "🚧",
        title: "Belediye Yediemin & Çekici Otoparkı",
        gain: "+240 ₺/döngü Ceza Otopark Geliri",
        muni: mStatus.elected,
        done: !!m.impoundLot,
        disabled: !mStatus.elected,
        btnText: !mStatus.elected ? "🔒 Başkan Olunca Açılır" : m.impoundLot ? "AKTİF ✓" : "🏛️ Otoparkı Kur • 29.000 ₺"
      })}

      <div class="v32-sec-hdr">🏥 HALK SAĞLIĞI, KENTSEL DÖNÜŞÜM &amp; ALTYAPI</div>
      ${uiCard({
        id: "rc29HealthNetBtn",
        emoji: "🏥",
        title: `112 Acil Servis & Nöbetçi Sağlık Ağı (Sv.${m.healthNetLvl || 0}/5)`,
        gain: "+6.200 Nüfus/sv + 3D Ambulans",
        desc: "Mevsim geçişlerinde halk sağlığını ve memnuniyetini korur.",
        muni: mStatus.elected,
        done: (m.healthNetLvl || 0) >= 5,
        disabled: !mStatus.elected,
        btnText: !mStatus.elected ? "🔒 Başkan Olunca Açılır" : (m.healthNetLvl || 0) >= 5 ? "TAM SAĞLIK ✓" : `🏛️ 112 Ağı Kur • ${healthCost.toLocaleString("tr-TR")} ₺`
      })}
      ${uiCard({
        id: "rc29UrbanRenewalBtn",
        emoji: "🏗️",
        title: `Belediye Kentsel Dönüşüm Hamlesi (Sv.${m.urbanRenewalLvl || 0}/5)`,
        gain: "+0.12x Emlak Değeri & Vergi Artışı",
        desc: "Eski mahalleleri depreme dayanıklı yeniler, emlak vergisini büyütür.",
        muni: mStatus.elected,
        done: (m.urbanRenewalLvl || 0) >= 5,
        disabled: !mStatus.elected,
        btnText: !mStatus.elected ? "🔒 Başkan Olunca Açılır" : (m.urbanRenewalLvl || 0) >= 5 ? "DÖNÜŞÜM TAMAM ✓" : `🏛️ Dönüşüm Başlat • ${urbanCost.toLocaleString("tr-TR")} ₺`
      })}
      ${uiCard({
        id: "rc29MuniRoadBtn",
        emoji: "🛣️",
        title: `Yol Asfaltlama & Kavşak (Sv.${m.roadAsphaltLvl}/5)`,
        gain: `Araç Hızı +%${(m.roadAsphaltLvl + 1) * 5} & Emlak Değeri`,
        muni: mStatus.elected,
        done: m.roadAsphaltLvl >= 5,
        disabled: !mStatus.elected,
        btnText: !mStatus.elected ? "🔒 Başkan Olunca Açılır" : m.roadAsphaltLvl >= 5 ? "OTOBAN ✓" : `🏛️ Asfalt Dök • ${roadCost.toLocaleString("tr-TR")} ₺`
      })}
      ${uiCard({
        id: "rc29MuniGridBtn",
        emoji: "⚡",
        title: `Elektrik & Su Şebekesi İdaresi (Sv.${m.powerWaterLvl}/5)`,
        gain: "+320 ₺/sv Abonelik Geliri",
        muni: mStatus.elected,
        done: m.powerWaterLvl >= 5,
        disabled: !mStatus.elected,
        btnText: !mStatus.elected ? "🔒 Başkan Olunca Açılır" : m.powerWaterLvl >= 5 ? "TAM ŞEBEKE ✓" : `🏛️ Şebeke Büyüt • ${gridCost.toLocaleString("tr-TR")} ₺`
      })}
      ${uiCard({
        id: "rc29MuniGarbageBtn",
        emoji: "🗑️",
        title: `Çöp Filosu (${m.garbageTrucks}/6) & Geri Dönüşüm`,
        gain: m.recyclingPlant ? "+165 ₺/araç Gelir" : "Temiz Şehir",
        muni: mStatus.elected,
        done: m.garbageTrucks >= 6 && m.recyclingPlant,
        disabled: !mStatus.elected,
        btnText: !mStatus.elected ? "🔒 Başkan Olunca Açılır" : m.garbageTrucks < 6 ? `🏛️ Kamyon Al • ${garCost.toLocaleString("tr-TR")} ₺` : !m.recyclingPlant ? "🏛️ Geri Dönüşüm • 35.000 ₺" : "TAMAMLANDI ✓"
      })}
      ${uiCard({
        id: "rc29MuniSafetyBtn",
        emoji: "🚒",
        title: "İtfaiye, Polis & Zabıta Merkezleri",
        gain: "100 Güvenlik & Otomatik Kantar Cezası",
        muni: mStatus.elected,
        done: m.fireStation && m.policeHQ && m.zabitaHQ,
        disabled: !mStatus.elected,
        btnText: !mStatus.elected ? "🔒 Başkan Olunca Açılır" : !m.fireStation ? "🏛️ İtfaiye • 32.000 ₺" : !m.policeHQ ? "🏛️ Emniyet • 38.000 ₺" : !m.zabitaHQ ? "🏛️ Zabıta • 25.000 ₺" : "TAMAMI AKTİF ✓"
      })}

      <div class="v32-sec-hdr">🌉 MEGA BELEDİYE PROJELERİ</div>
      ${uiCard({
        id: "rc29CableCarBtn",
        emoji: "🌲",
        title: "Kuzey Tepesi 3D Teleferik Hattı",
        gain: "+680 ₺/döngü + 12.000 Nüfus",
        muni: mStatus.elected,
        done: m.cableCarUnlocked,
        disabled: !mStatus.elected,
        btnText: !mStatus.elected ? "🔒 Başkan Olunca Açılır" : m.cableCarUnlocked ? "3D AKTİF ✓" : "🏛️ Teleferik Kur • 95.000 ₺"
      })}
      ${uiCard({
        id: "rc29BayBridgeBtn",
        emoji: "🌉",
        title: "Ücretli 3D Körfez Asma Köprüsü",
        gain: "+1.180 ₺/döngü + 26.000 Nüfus",
        muni: mStatus.elected,
        done: m.bayBridgeUnlocked,
        disabled: !mStatus.elected,
        btnText: !mStatus.elected ? "🔒 Başkan Olunca Açılır" : m.bayBridgeUnlocked ? "3D KÖPRÜ AKTİF ✓" : "🏛️ Köprüyü İnşa Et • 185.000 ₺"
      })}
    `;

    if (!mStatus.elected) return;

    const bBtn = document.getElementById("rc29MuniBusBtn");
    if (bBtn && m.busCount < 8) {
      bBtn.addEventListener("click", () => {
        payFromMunicipalBudget(busCost, "Yeni 3D Belediye Otobüsü", data, helpers, () => {
          m.busCount += 1;
          helpers.sfx.carHorn();
          helpers.showToast(`🚌 ${m.busCount}. Belediye Otobüsü sefere çıktı!`);
          refresh();
        });
      });
    }
    const trBtn = document.getElementById("rc29MuniTramBtn");
    if (trBtn && v28 && !(v28.tram.unlocked && v28.tram.lvl >= 5)) {
      trBtn.addEventListener("click", () => {
        payFromMunicipalBudget(tramCost, "3D Hızlı Tramvay Hattı", data, helpers, () => {
          if (!v28.tram.unlocked) {
            v28.tram.unlocked = true;
            v28.tram.lvl = 1;
            helpers.showToast("🚄 3D Hızlı Tramvay Belediye Bütçesiyle açıldı!");
          } else {
            v28.tram.lvl += 1;
            helpers.showToast(`🚄 Tramvay Sv.${v28.tram.lvl} oldu!`);
          }
          helpers.sfx.perfectHit();
          refresh();
        });
      });
    }
    const radBtn = document.getElementById("rc29RadarBtn");
    if (radBtn && (m.trafficRadarLvl || 0) < 5) {
      radBtn.addEventListener("click", () => {
        payFromMunicipalBudget(radarCost, "3B Trafik Radarı & Denetim", data, helpers, () => {
          m.trafficRadarLvl = (m.trafficRadarLvl || 0) + 1;
          helpers.sfx.policeSiren();
          helpers.showToast(`🚓 3B Trafik Radarı Sv.${m.trafficRadarLvl} kuruldu! Cezalar Belediye Kasasına akıyor.`);
          refresh();
        });
      });
    }
    const impBtn = document.getElementById("rc29ImpoundBtn");
    if (impBtn && !m.impoundLot) {
      impBtn.addEventListener("click", () => {
        payFromMunicipalBudget(29000, "Yediemin & Çekici Otoparkı", data, helpers, () => {
          m.impoundLot = true;
          helpers.sfx.perfectHit();
          helpers.showToast("🚧 Belediye Yediemin Otoparkı hizmete girdi!");
          refresh();
        });
      });
    }
    const hnBtn = document.getElementById("rc29HealthNetBtn");
    if (hnBtn && (m.healthNetLvl || 0) < 5) {
      hnBtn.addEventListener("click", () => {
        payFromMunicipalBudget(healthCost, "112 Acil & Nöbetçi Sağlık Ağı", data, helpers, () => {
          m.healthNetLvl = (m.healthNetLvl || 0) + 1;
          v29.publicSupport = Math.min(98, (v29.publicSupport || 55) + 3);
          helpers.sfx.perfectHit();
          helpers.showToast(`🏥 112 Acil & Sağlık Ağı Sv.${m.healthNetLvl} oldu! 3D Ambulanslar devriyede.`);
          refresh();
        });
      });
    }
    const urBtn = document.getElementById("rc29UrbanRenewalBtn");
    if (urBtn && (m.urbanRenewalLvl || 0) < 5) {
      urBtn.addEventListener("click", () => {
        payFromMunicipalBudget(urbanCost, "Belediye Kentsel Dönüşüm Hamlesi", data, helpers, () => {
          m.urbanRenewalLvl = (m.urbanRenewalLvl || 0) + 1;
          v29.publicSupport = Math.min(98, (v29.publicSupport || 55) + 4);
          startConstructionSite("land6", "Kentsel Dönüşüm", data);
          helpers.sfx.perfectHit();
          helpers.showToast(`🏗️ Kentsel Dönüşüm Sv.${m.urbanRenewalLvl} tamamlandı! Mahalle değeri arttı.`);
          refresh();
        });
      });
    }
    const rdBtn = document.getElementById("rc29MuniRoadBtn");
    if (rdBtn && m.roadAsphaltLvl < 5) {
      rdBtn.addEventListener("click", () => {
        payFromMunicipalBudget(roadCost, "Yol Asfaltlama", data, helpers, () => {
          m.roadAsphaltLvl += 1;
          liveAsphaltRoller = { wx: -180, wz: 10.5, timer: 12 };
          helpers.sfx.perfectHit();
          helpers.showToast("🛣️ 3D Asfalt Silindiri caddeleri yeniliyor!");
          refresh();
        });
      });
    }
    const grBtn = document.getElementById("rc29MuniGridBtn");
    if (grBtn && m.powerWaterLvl < 5) {
      grBtn.addEventListener("click", () => {
        payFromMunicipalBudget(gridCost, "Elektrik & Su Şebekesi", data, helpers, () => {
          m.powerWaterLvl += 1;
          helpers.sfx.perfectHit();
          helpers.showToast(`⚡ Elektrik & Su Şebekesi Sv.${m.powerWaterLvl} oldu!`);
          refresh();
        });
      });
    }
    const gBtn = document.getElementById("rc29MuniGarbageBtn");
    if (gBtn) {
      gBtn.addEventListener("click", () => {
        if (m.garbageTrucks < 6) {
          payFromMunicipalBudget(garCost, "Belediye Çöp Kamyonu", data, helpers, () => {
            m.garbageTrucks += 1;
            helpers.sfx.perfectHit();
            refresh();
          });
        } else if (!m.recyclingPlant) {
          payFromMunicipalBudget(35000, "Geri Dönüşüm Tesisi", data, helpers, () => {
            m.recyclingPlant = true;
            helpers.sfx.perfectHit();
            refresh();
          });
        }
      });
    }
    const sfBtn = document.getElementById("rc29MuniSafetyBtn");
    if (sfBtn) {
      sfBtn.addEventListener("click", () => {
        const cost = !m.fireStation ? 32000 : !m.policeHQ ? 38000 : 25000;
        const lbl = !m.fireStation ? "İtfaiye Merkezi" : !m.policeHQ ? "Emniyet Müdürlüğü" : "Zabıta Müdürlüğü";
        payFromMunicipalBudget(cost, lbl, data, helpers, () => {
          if (!m.fireStation) m.fireStation = true;
          else if (!m.policeHQ) m.policeHQ = true;
          else m.zabitaHQ = true;
          data.security = 100;
          helpers.sfx.policeSiren();
          helpers.showToast(`🏛️ ${lbl} açıldı!`);
          refresh();
        });
      });
    }
    const ccBtn = document.getElementById("rc29CableCarBtn");
    if (ccBtn && !m.cableCarUnlocked) {
      ccBtn.addEventListener("click", () => {
        payFromMunicipalBudget(95000, "3D Teleferik Hattı", data, helpers, () => {
          m.cableCarUnlocked = true;
          helpers.sfx.stadiumGoal();
          helpers.showToast("🌲 3D Teleferik Hattı açıldı!");
          refresh();
        });
      });
    }
    const bbBtn = document.getElementById("rc29BayBridgeBtn");
    if (bbBtn && !m.bayBridgeUnlocked) {
      bbBtn.addEventListener("click", () => {
        payFromMunicipalBudget(185000, "3D Körfez Asma Köprüsü", data, helpers, () => {
          m.bayBridgeUnlocked = true;
          helpers.sfx.stadiumGoal();
          helpers.showToast("🌉 Dev 3D Körfez Köprüsü açıldı!");
          refresh();
        });
      });
    }
  }

  function getBossNeonHex(v29) {
    if (!v29 || !v29.bossStyle) return null;
    const found = CAR_NEON_COLORS.find((x) => x.key === v29.bossStyle.neon);
    return found ? found.col : null;
  }

  function get3DRenderState(data) {
    const v29 = ensureV29(data);
    return {
      v29,
      season: getCurrentSeason(data),
      streetViewActive,
      constructionSites: activeConstructionSites,
      cityBuses: liveCityBuses,
      garbageTrucks: liveGarbageTrucks,
      deliveryVans: liveDeliveryVans,
      tourBoats: liveTourBoats,
      weddingCars: liveWeddingCars,
      raceCars: liveRaceCars,
      intercityCoaches: liveIntercityCoaches,
      osbTrucks: liveOsbTrucks,
      healthAmbulances: liveHealthAmbulances,
      otogarUnlocked: !!(v29.otogar && v29.otogar.unlocked),
      fishHarborUnlocked: !!(v29.fishMarket && v29.fishMarket.unlocked),
      studentStreetUnlocked: !!(v29.studentLife && (v29.studentLife.dormBlocks > 0 || v29.studentLife.cafeStreetLvl > 0)),
      trafficRadarLvl: (v29.municipal && v29.municipal.trafficRadarLvl) || 0,
      healthNetLvl: (v29.municipal && v29.municipal.healthNetLvl) || 0,
      plazaEventActive: plazaEventTimer > 0,
      isPlazaActive: () => plazaEventTimer > 0,
      airplane: liveAirplane,
      asphaltRoller: liveAsphaltRoller,
      beachUnlocked: !!(v29.beachClub && v29.beachClub.unlocked),
      nightMarketActive: nightMarketTimer > 0,
      cableCarUnlocked: !!(v29.municipal && v29.municipal.cableCarUnlocked),
      cableCarPhase,
      bayBridgeUnlocked: !!(v29.municipal && v29.municipal.bayBridgeUnlocked),
      billboardsCount: (v29.media && v29.media.billboards) || 0,
      bossCarColor: v29.bossStyle && v29.bossStyle.carColor,
      bossNeonColor: getBossNeonHex(v29),
      floats: rcFloats
    };
  }

  return {
    INCUMBENT_MAYOR_NAME,
    TAX_POLICIES,
    SEASONS,
    BOARD_MEMBERS,
    LENDING_PACKS,
    uiCard,
    createDefaultV29,
    mergeV29,
    ensureV29,
    getPlayerStage,
    getMayorElectionStatus,
    getCurrentSeason,
    getMarketAisleMult,
    getSeasonFacilityMult,
    getOsbMallMult,
    getArchitectCostMult,
    getCfoUtilityMult,
    getCmoCommercialMult,
    getEkspertizCarMult,
    getRoadSpeedMult,
    calcCityPopulation,
    getCityDevelopmentMult,
    calcMunicipalBudgetFlow,
    addMunicipalRevenue,
    payFromMunicipalBudget,
    calcNeighborhoodMultiplier,
    startConstructionSite,
    speedUpAllSites,
    triggerPlazaEvent,
    isPlazaEventActive: () => plazaEventTimer > 0,
    toggleStreetView,
    isStreetView: () => streetViewActive,
    updateV29,
    onDayRollover,
    setRcTab,
    renderRealCityModal,
    renderCivicServicesInto,
    get3DRenderState
  };
})();
