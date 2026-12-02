// Son İstasyon v28.0 — Büyükşehir Planlaması, 1+10 Kilitli Şehir Haritası ve 17 Yeni İmparatorluk Sistemi:
// 1) 🚄 3D Hızlı Tren / Tramvay Hattı  2) 🏭 Tesisler Arası Üretim Zinciri  3) 🏛️ Belediye Seçimi & Şehir Kararları
// 4) 🌧️ Gerçekçi Hava Durumu & Islak Asfalt  5) 🏆 12 Kupa Vitrini & Cihazlar Arası Kayıt Taşıma (Mac/Windows/Mobil)
// 6) 🛵 3D Motokurye Filosu  7) 🛡️ Zırhlı Kasa Aracı (%4 Faiz) & Gece Soygunu Kovalamacası  8) 🔥 Rakip Hamleleri & Şehir Gazetesi
// 9) 🏗️ Kat Kat Karma Gökdelen (lands_4_10.js)  10) 🎪 Bulvar Rallisi & Dev Konser  11) ⭐ Özel Yetenekli Baş Müdürler
// 12) 🛳️ Dev 3D Kruvaziyer Gemisi & Balıkçı Tekneleri  13) 🚗 Araç Al-Tamir Et-Sat Oto Pazarı  14) ⛽ Ülke Çapında Bayilik (Franchise)
// 15) 🏫 Şehre Eser Bırakma (Okul, Park, Köprü, Vakıf)  16) ⏱️ Süreli Fırsat & Kriz Görevleri  17) 🌍 1 Ana Şehir + 10 Çevre Şehir!

window.MetropolisV28 = (function () {
  // =========================================================================
  // 🌍 v33.0 — TEK BÜYÜK 3B İL HARİTASINDA 10 KOMŞU İLÇE & İLÇEYE ÖZEL 3B YAPILAR!
  // =========================================================================
  const SURROUNDING_CITIES = [
    {
      id: "city1", num: 2, emoji: "🌲", name: "Yayla & Doğa İlçesi", wx: 318, wz: -376, padCol: "#1f5f38",
      specialty: "Yayla Turizmi, Alabalık & Mandıra (+%12 İl Geliri)",
      basePlotCost: 95000, cycleBase: 460,
      rivals: ["Hakkı Bey", "Selçuk Bey"],
      uniqueBuilds: [
        { key: "yayla_bungalov", emoji: "🛖", name: "Yayla Ahşap Bungalov Köyü", col: "#92400e", acc: "#4ade80", style: "resort" },
        { key: "alabalik_tesis", emoji: "🐟", name: "Şelale Alabalık & Doğa Restoranı", col: "#0369a1", acc: "#38bdf8", style: "low" },
        { key: "cam_mandira", emoji: "🍯", name: "Çam Balı & Yayla Mandırası", col: "#b45309", acc: "#fde047", style: "silo" }
      ]
    },
    {
      id: "city2", num: 3, emoji: "⚓", name: "Tersane & Liman İlçesi", wx: -332, wz: 22, padCol: "#334155",
      specialty: "Gemi İnşa, Soğuk Balık & Marina (+%14 İl Geliri)",
      basePlotCost: 145000, cycleBase: 680,
      rivals: ["Selçuk Bey", "Aysel Hanım"],
      uniqueBuilds: [
        { key: "yat_tersane", emoji: "🛥️", name: "Yat & Tekne Tersanesi", col: "#0f172a", acc: "#38bdf8", style: "hangar" },
        { key: "balik_soguk", emoji: "🧊", name: "Deniz Ürünleri Şoklama Fabrikası", col: "#0284c7", acc: "#bae6fd", style: "factory" },
        { key: "marina_otel", emoji: "⚓", name: "Kordon Marina Oteli", col: "#1e3a8a", acc: "#facc15", style: "tower" }
      ]
    },
    {
      id: "city3", num: 4, emoji: "🏭", name: "Ağır Sanayi İlçesi", wx: 328, wz: -242, padCol: "#3f3f46",
      specialty: "Çelik Döküm, Yan Sanayi & Antrepo (+%16 İl Geliri)",
      basePlotCost: 220000, cycleBase: 980,
      rivals: ["Hakkı Bey", "Turgut Bey"],
      uniqueBuilds: [
        { key: "celik_dokum", emoji: "🔩", name: "Çelik & Döküm Fabrikası", col: "#475569", acc: "#f97316", style: "factory" },
        { key: "oto_yansanayi", emoji: "⚙️", name: "Otomotiv Motor & Yan Sanayi", col: "#1e293b", acc: "#ef4444", style: "hangar" },
        { key: "gumruk_antrepo", emoji: "🚛", name: "Gümrük & Lojistik Antreposu", col: "#334155", acc: "#eab308", style: "low" }
      ]
    },
    {
      id: "city4", num: 5, emoji: "🌾", name: "Tarım & Fındık İlçesi", wx: -328, wz: -242, padCol: "#365314",
      specialty: "Fındık Entegre, Çay & Silolar (+%18 İl Geliri)",
      basePlotCost: 330000, cycleBase: 1380,
      rivals: ["Aysel Hanım", "Selçuk Bey"],
      uniqueBuilds: [
        { key: "findik_entegre", emoji: "🥜", name: "Fındık Kırma & Çikolata Üssü", col: "#78350f", acc: "#84cc16", style: "factory" },
        { key: "meyve_cay", emoji: "🧃", name: "Meyve Suyu & Çay Fabrikası", col: "#14532d", acc: "#4ade80", style: "hangar" },
        { key: "tarim_silo", emoji: "🌾", name: "Dev Tahıl & Tarım Siloları", col: "#713f12", acc: "#fde047", style: "silo" }
      ]
    },
    {
      id: "city5", num: 6, emoji: "🏔️", name: "Termal & Dağ İlçesi", wx: 0, wz: -378, padCol: "#475569",
      specialty: "Kaplıca Oteller, Kaynak Suyu & Kayak (+%20 İl Geliri)",
      basePlotCost: 490000, cycleBase: 1920,
      rivals: ["Turgut Bey", "Aysel Hanım"],
      uniqueBuilds: [
        { key: "kaplica_otel", emoji: "♨️", name: "5★ Kaplıca Termal Otel", col: "#7c2d12", acc: "#fb923c", style: "tower" },
        { key: "kaynak_su", emoji: "💧", name: "Doğal Kaynak Suyu Fabrikası", col: "#0c4a6e", acc: "#7dd3fc", style: "factory" },
        { key: "dag_kayak", emoji: "🎿", name: "Kış & Dağ Teleferik Tesisi", col: "#1e293b", acc: "#f8fafc", style: "resort" }
      ]
    },
    {
      id: "city6", num: 7, emoji: "🎓", name: "Kampüs & Bilim İlçesi", wx: -318, wz: -376, padCol: "#1e293b",
      specialty: "Üniversite, Teknokent & E-Spor (+%22 İl Geliri)",
      basePlotCost: 720000, cycleBase: 2650,
      rivals: ["Turgut Bey", "Cemil Soylu"],
      uniqueBuilds: [
        { key: "yazilim_kule", emoji: "💻", name: "Teknokent Yazılım Kulesi", col: "#0f172a", acc: "#22d3ee", style: "tower" },
        { key: "ozel_kampus", emoji: "🎓", name: "Özel Üniversite Kampüsü", col: "#1e3a8a", acc: "#93c5fd", style: "dome" },
        { key: "espor_arena", emoji: "🎮", name: "E-Spor & Bilim Arenası", col: "#3b0764", acc: "#c084fc", style: "dome" }
      ]
    },
    {
      id: "city7", num: 8, emoji: "🏖️", name: "Turizm & Plaj İlçesi", wx: 332, wz: 22, padCol: "#28804a",
      specialty: "5★ Tatil Köyleri, Aquapark & Villalar (+%25 İl Geliri)",
      basePlotCost: 1050000, cycleBase: 3550,
      rivals: ["Aysel Hanım", "Cemil Soylu"],
      uniqueBuilds: [
        { key: "sahil_tatilkoyu", emoji: "🌴", name: "5★ Sahil Tatil Köyü", col: "#065f46", acc: "#34d399", style: "resort" },
        { key: "dev_aquapark", emoji: "🌊", name: "Dev Su Parkı & Havuzlar", col: "#0284c7", acc: "#fde047", style: "low" },
        { key: "yazlik_villa", emoji: "🏡", name: "Deniz Cepheli Yazlık Villalar", col: "#78350f", acc: "#fef08a", style: "resort" }
      ]
    },
    {
      id: "city8", num: 9, emoji: "⚡", name: "Enerji & Rafineri İlçesi", wx: -336, wz: -112, padCol: "#334155",
      specialty: "Rüzgar, Güneş & Dolum Terminali (+%28 İl Geliri)",
      basePlotCost: 1550000, cycleBase: 4750,
      rivals: ["Hakkı Bey", "Cemil Soylu"],
      uniqueBuilds: [
        { key: "ruzgar_tarlasi", emoji: "🌬️", name: "Dev Rüzgar Türbini Tarlası", col: "#0f172a", acc: "#4ade80", style: "wind" },
        { key: "gunes_santrali", emoji: "☀️", name: "Güneş Enerji Santrali", col: "#1e3a8a", acc: "#facc15", style: "low" },
        { key: "dolum_terminali", emoji: "🛢️", name: "Akaryakıt & LPG Dolum Üssü", col: "#7f1d1d", acc: "#fb923c", style: "silo" }
      ]
    },
    {
      id: "city9", num: 10, emoji: "🏦", name: "Ticaret & Fuar İlçesi", wx: 336, wz: -112, padCol: "#1e293b",
      specialty: "Finans Kulesi, Fuar & Toptancılar (+%32 İl Geliri)",
      basePlotCost: 2300000, cycleBase: 6450,
      rivals: ["Turgut Bey", "Cemil Soylu"],
      uniqueBuilds: [
        { key: "finans_merkezi", emoji: "🏦", name: "Bölge Finans & Banka Kulesi", col: "#0f172a", acc: "#facc15", style: "twin" },
        { key: "fuar_kongre", emoji: "🏛️", name: "Uluslararası Fuar & Kongre Sarayı", col: "#1e1b4b", acc: "#c084fc", style: "dome" },
        { key: "toptanci_sitesi", emoji: "📦", name: "Bölge Toptancılar Çarşısı", col: "#334155", acc: "#38bdf8", style: "hangar" }
      ]
    },
    {
      id: "city10", num: 11, emoji: "🏙️", name: "Yenişehir & Gökdelenler İlçesi", wx: 0, wz: -238, padCol: "#172033",
      specialty: "Prestij İkiz Kuleler, Hızlı Tren & Bölge Hastanesi (+%40 İl Çarpanı!)",
      basePlotCost: 3500000, cycleBase: 9100,
      rivals: ["Cemil Soylu", "Turgut Bey"],
      uniqueBuilds: [
        { key: "ikiz_gokdelen", emoji: "🏙️", name: "Prestij İkiz Gökdelenler", col: "#090d1a", acc: "#fde047", style: "twin" },
        { key: "hizli_tren_gari", emoji: "🚄", name: "Büyükşehir Hızlı Tren Garı", col: "#0c4a6e", acc: "#38bdf8", style: "hangar" },
        { key: "sehir_hastanesi", emoji: "🏥", name: "Dev Bölge Şehir Hastanesi", col: "#f8fafc", acc: "#ef4444", style: "tower" }
      ]
    }
  ];

  // Her Komşu İlçede 4×2 = 8 Harita Üstü 3B Arsa (dx, dz ilçe merkezine göre konum!)
  const SUBCITY_PLOTS = [
    { idx: 0, dx: -45, dz: -18, dist: "⛽ Batı Giriş", name: "1. Otoyol Giriş Arsası", isRival: false },
    { idx: 1, dx: -15, dz: -18, dist: "⛽ Kuzey Cadde", name: "2. Rakip Ticari Üs", isRival: true },
    { idx: 2, dx:  15, dz: -18, dist: "🏬 İlçe Meydanı", name: "3. Meydan Köşe Arsası", isRival: false },
    { idx: 3, dx:  45, dz: -18, dist: "🏬 Doğu Bulvar", name: "4. Rakip İş Merkezi", isRival: true },
    { idx: 4, dx: -45, dz:  18, dist: "🏭 Güney Aks", name: "5. Üretim & Yatırım Arsası", isRival: false },
    { idx: 5, dx: -15, dz:  18, dist: "🏭 Orta Kavşak", name: "6. Rakip Sanayi Tesisi", isRival: true },
    { idx: 6, dx:  15, dz:  18, dist: "🌊 Kordon Cephe", name: "7. Prestij Cephe Arsası", isRival: false },
    { idx: 7, dx:  45, dz:  18, dist: "🌊 Zirve Köşe", name: "8. Rakip Holding Kalesi", isRival: true }
  ];

  const SUBCITY_BUILD_CHOICES = [
    { key: "istasyon_avm", emoji: "⛽", name: "İlçe İstasyon & Çarşı", col: "#1e293b", acc: "#f59e0b", style: "low" },
    { key: "grand_otel", emoji: "🏨", name: "5★ İlçe Oteli", col: "#1e3a8a", acc: "#38bdf8", style: "tower" },
    { key: "fabrika_liman", emoji: "🏭", name: "Üretim Tesisi", col: "#334155", acc: "#4ade80", style: "factory" },
    { key: "karma_kule", emoji: "🏙️", name: "İş & Rezidans Kulesi", col: "#0f172a", acc: "#c084fc", style: "twin" }
  ];

  function getDistrictBuildChoices(cityDef) {
    const uniq = (cityDef && cityDef.uniqueBuilds) || [];
    return [...uniq, SUBCITY_BUILD_CHOICES[0]];
  }

  function findDistrictBuildDef(cityDef, builtKey) {
    if (!builtKey) return null;
    if (cityDef && cityDef.uniqueBuilds) {
      const u = cityDef.uniqueBuilds.find((x) => x.key === builtKey);
      if (u) return u;
    }
    for (let i = 0; i < SURROUNDING_CITIES.length; i++) {
      const u = (SURROUNDING_CITIES[i].uniqueBuilds || []).find((x) => x.key === builtKey);
      if (u) return u;
    }
    return SUBCITY_BUILD_CHOICES.find((x) => x.key === builtKey) || SUBCITY_BUILD_CHOICES[0];
  }

  // 👑 BÜYÜKŞEHİR BELEDİYE BAŞKANI MEGA PROJELERİ (Belediye Hazinesinden Yapılır!)
  const METRO_MEGA_PROJECTS = [
    { key: "metroLine", emoji: "🚇", title: "11 İlçe Büyükşehir Metro Hattı", name: "11 İlçe Büyükşehir Metro Hattı", cost: 240000, gain: "Tüm 11 İlçe Geliri +%25 • +920₺/döngü", desc: "Tüm ilçeleri yeraltı hızlı metrosuyla birbirine bağlar!" },
    { key: "coastalHighway", emoji: "🛣️", title: "6 Şeritli Sahil & Yayla Otoyolu", name: "6 Şeritli Sahil & Yayla Otoyolu", cost: 190000, gain: "Tüm İlçe ve Otogar Geliri +%20", desc: "Sahil ilçeleriyle yayla ilçelerini ekspres otoyolla birleştirir!" },
    { key: "megaDam", emoji: "🚰", title: "Büyükşehir Barajı & Enerji İdaresi", name: "Büyükşehir Barajı & Enerji İdaresi", cost: 220000, gain: "+1.650 ₺/döngü Büyükşehir Geliri", desc: "11 ilçeye su ve temiz enerji sağlar, Büyükşehir Hazinesini doldurur!" }
  ];

  // 🏛️ BELEDİYE KARARNAMELERİ (#3)
  const MAYOR_DECREES = [
    { key: "festival", title: "🎉 Kültür & Turizm Festivali", desc: "Otel, AVM, Restoran ve Lunapark gelirleri +%35 artar!", bonusText: "+%35 Turizm & AVM" },
    { key: "taxcut", title: "💼 Esnaf & Holding Vergi İndirimi", desc: "Günlük fatura gideri -%45 düşer, tüm net kazançlar +%18 artar!", bonusText: "+%18 Tüm Kazançlar" },
    { key: "freetransit", title: "🚄 Ücretsiz Raylı & Toplu Ulaşım", desc: "Market, Restoran, Kurye ve İstasyon müşteri akışı +%40 hızlanır!", bonusText: "+%40 Market/Kurye" },
    { key: "urban_aid", title: "🏗️ Kentsel Dönüşüm & İmar Teşviki", desc: "Yeni yapı kurma ve kat çıkma maliyetlerinde %18 belediye indirimi!", bonusText: "-%18 İnşaat Maliyeti" }
  ];

  // 🌧️ HAVA DURUMLARI (#4)
  const WEATHER_MODES = {
    sunny: {
      key: "sunny",
      badge: "☀️ Güneşli Sıcak",
      desc: "Aquapark, Tatil Köyü, Oto Yıkama ve soğuk içecek satışları +%40 coşar!",
      wetRoad: false
    },
    rain: {
      key: "rain",
      badge: "🌧️ Sağanak Yağmur",
      desc: "3D asfalt ıslanıp parlar! Oto Çekici, Mini Motel ve Paket Servis gelirleri +%50 artar!",
      wetRoad: true
    },
    breeze: {
      key: "breeze",
      badge: "🌤️ Açık Bahar Havası",
      desc: "Dengeli otoyol akışı, Rüzgar Santrali ve Liman seferleri +%25 verimli!",
      wetRoad: false
    }
  };

  // 🏫 ŞEHRE ESER BIRAKMA (#15)
  const CIVIC_MONUMENTS = [
    { key: "school", emoji: "🏫", name: "Anadolu Lisesi & Kütüphane", cost: 48000, rep: 8, loveBonus: 0.05, wx: -150, wz: 76, desc: "Kendi markanın adını taşıyan modern okul (+8 İtibar ve kalıcı +%5 Şehir Geliri)." },
    { key: "park", emoji: "🌳", name: "Sahil Millet Bahçesi & Anıt", cost: 72000, rep: 10, loveBonus: 0.06, wx: 150, wz: 76, desc: "Palmiyeli sahil yürüyüş parkı ve fıskiye (+10 İtibar ve kalıcı +%6 Şehir Geliri)." },
    { key: "bridge", emoji: "🌉", name: "Altın Bulvar Yaya Üst Geçidi", cost: 96000, rep: 12, sec: 8, loveBonus: 0.07, wx: -56, wz: -1.5, desc: "İki bulvarı bağlayan ışıklı 3D yaya köprüsü (+12 İtibar, +8 Güvenlik, +%7 Gelir)." },
    { key: "foundation", emoji: "🏛️", name: "Bilim, Sanat & Sağlık Vakfı", cost: 165000, rep: 15, sec: 10, loveBonus: 0.10, wx: 56, wz: -73.5, desc: "Şehrin en prestijli kültür eseri (+15 İtibar, +10 Güvenlik ve kalıcı +%10 Gelir)!" }
  ];

  // ⭐ BAŞ MÜDÜRLER & ÖZEL YETENEKLERİ (#11)
  const HEAD_DIRECTORS = [
    { key: "stationChief", emoji: "⛽", name: "Baş Müdür Kemal (İstasyon)", superpower: "VIP Mıknatısı: Yakıt, Market ve Restoran gelirine seviye başı +%8 ekler!", baseCost: 8500 },
    { key: "mallChief", emoji: "🏬", name: "Direktör Leyla (AVM & Kurye)", superpower: "Perakende Dehası: AVM kiraları, Otopark ve Motokurye gelirine seviye başı +%9 ekler!", baseCost: 12000 },
    { key: "portChief", emoji: "⚓", name: "Amiral Demir (Liman & Kruvaziyer)", superpower: "Açık Deniz Hakimi: İhracat, Kruvaziyer ve Balıkçı gelirine seviye başı +%10 ekler!", baseCost: 16500 },
    { key: "cityChief", emoji: "🏙️", name: "Genel Koordinatör Selim (16 Arazi)", superpower: "Kule Mimarı: Tüm 4.–16. arazi ve çevre şehir gelirlerine seviye başı +%8 ekler!", baseCost: 22000 }
  ];

  // 🏆 12 ÖDÜLLÜ KUPA VİTRİNİ (#5)
  const ACHIEVEMENTS = [
    { id: "first_pump", icon: "⛽", title: "İlk Kıvılcım", desc: "İstasyonda en az 3 pompa aç.", reward: 1500, xp: 50, check: (d) => (d.pumpsUnlocked || 1) >= 3 },
    { id: "mall_baron", icon: "🏬", title: "AVM Patronu", desc: "2. Araziyi alıp Grand AVM'yi aç.", reward: 4500, xp: 80, check: (d) => !!(d.empire && d.empire.mallUnlocked) },
    { id: "first_rival_plot", icon: "⚔️", title: "Rakip Avcısı", desc: "Şehirde bir rakibin elindeki araziyi satın alıp devral.", reward: 12000, xp: 120, check: (d, v28) => (v28.rivalPlotsConquered || 0) >= 1 },
    { id: "tram_builder", icon: "🚄", title: "Demir Ağlar", desc: "Şehir bulvarına 3D Hızlı Tramvay hattını kur.", reward: 8000, xp: 90, check: (d, v28) => !!v28.tram.unlocked },
    { id: "mayor_elected", icon: "🏛️", title: "Şehrin Başkanı", desc: "Belediye seçimini kazanıp Belediye Başkanı ol.", reward: 15000, xp: 140, check: (d, v28) => !!v28.mayor.elected },
    { id: "car_flipper", icon: "🚗", title: "Oto Galeri Kurdu", desc: "2. El Oto Pazarında en az 1 araç yenileyip kârla sat.", reward: 6000, xp: 85, check: (d, v28) => (v28.carsFlipped || 0) >= 1 },
    { id: "franchise_5", icon: "🪧", title: "Ulusal Marka", desc: "Ülke çapında en az 5 istasyon bayiliği (Franchise) ver.", reward: 18000, xp: 150, check: (d, v28) => (v28.franchiseCount || 0) >= 5 },
    { id: "cruise_host", icon: "🛳️", title: "Turizm Limanı", desc: "Dev 3D Kruvaziyer yolcu gemisini limanına yanaştır.", reward: 20000, xp: 160, check: (d, v28) => !!v28.sea.cruiseUnlocked },
    { id: "monument_1", icon: "🏫", title: "Hayırsever Patron", desc: "Şehre adını taşıyan en az 1 kalıcı eser bırak.", reward: 16000, xp: 130, check: (d, v28) => Object.values(v28.monuments || {}).some(Boolean) },
    { id: "millionaire", icon: "💎", title: "İlk Milyoner", desc: "Kasa + Şahsi Cüzdan + Vadeli Kasada toplam 1.000.000 ₺ biriktir.", reward: 50000, xp: 250, check: (d, v28) => ((d.cash || 0) + ((d.empire && d.empire.personalCash) || 0) + (v28.vaultBalance || 0)) >= 1000000 },
    { id: "city_100", icon: "🏙️", title: "16 Arazi Şehir Hakimi", desc: "Merkez Şehirdeki tüm 16 araziyi tamamlayıp 1. Çevre Şehri aç!", reward: 120000, xp: 400, check: (d) => !!(window.ExtraLandsSystem && window.ExtraLandsSystem.getMainCityCompletion(d).completed) },
    { id: "country_emp", icon: "🌍", title: "11 Şehir Ülke İmparatoru", desc: "Etraftaki 10 çevre şehrin en az 3'ünü fethet!", reward: 250000, xp: 600, check: (d, v28) => getCompletedSurroundingCount(d, v28) >= 3 }
  ];

  // 🚗 2. EL OTO PAZARI HAVUZU (#13)
  const USED_CAR_POOL = [
    { name: "🚗 Yorgun Şehir Sedanı", buyMin: 4200, buyMax: 6400, repairCost: 1200, sellMult: 1.62 },
    { name: "🚙 Çamurlu Arazi SUV", buyMin: 9500, buyMax: 14000, repairCost: 2400, sellMult: 1.68 },
    { name: "🏎️ Hasarlı Klasik Coupé", buyMin: 18500, buyMax: 26000, repairCost: 4200, sellMult: 1.75 },
    { name: "🚘 Koleksiyon Lüks Makam", buyMin: 36000, buyMax: 48000, repairCost: 7500, sellMult: 1.82 },
    { name: "⚡ İkinci El Süper EV", buyMin: 55000, buyMax: 74000, repairCost: 11000, sellMult: 1.86 }
  ];

  // ⏱️ SÜRELİ FIRSAT & KRİZ GÖREVLERİ HAVUZU (#16)
  const FLASH_QUEST_POOL = [
    { key: "cheap_fuel", emoji: "🛢️", title: "Rafineri Fazlası Ucuz Yakıt!", desc: "2.200 ₺ ödeyip ana yakıt deponu anında %100 doldur ve +4.800 ₺ stok teşviki al!", cost: 2200, reward: 4800, fillTank: true },
    { key: "vip_convoy", emoji: "🚘", title: "Diplomatik VIP Konvoy Molası!", desc: "Hazırlık için 3.500 ₺ harca; anında +8.200 ₺ konvoy ödemesi + VIP müşteri akını kazan!", cost: 3500, reward: 8200, vipRush: 35 },
    { key: "storm_rescue", emoji: "🚜", title: "Otoyol Fırtına Kurtarma Operasyonu!", desc: "Ekipman için 4.000 ₺ ayır; 5 mahsur aracı kurtarıp +9.600 ₺ ödül ve +5 İtibar al!", cost: 4000, reward: 9600, rep: 5 },
    { key: "export_rush", emoji: "📦", title: "Acil Konteyner Siparişi!", desc: "Tedarik için 6.500 ₺ bağla; ekspres sevkiyatla anında +14.500 ₺ net nakit tahsil et!", cost: 6500, reward: 14500 }
  ];

  // 🔥 RAKİP KARŞI HAMLELERİ (#8)
  const RIVAL_ATTACKS = [
    { boss: "Hakkı Bey (Anadolu Petrol)", title: "Pompa İndirim Savaşı Başlattı!", desc: "Müşterileri çekmeye çalışıyor (-%10 trafik). Karşı kampanyayla müşterileri kendi istasyonuna çek!", counterCost: 2800, reward: 5600 },
    { boss: "Aysel Hanım (Yıldız Holding)", title: "Dev Bilboard Reklam Baskını!", desc: "AVM müşterilerine göz dikti! Sosyal medya & bilboard karşı hamlesiyle +VIP akını yakala!", counterCost: 4500, reward: 9200 },
    { boss: "Cemil Soylu (Marmara Dev)", title: "Kurumsal Filo Çelmesi!", desc: "Tır ve otobüsleri kendi tesisine yönlendiriyor! Özel filo indirimiyle hepsini kazan!", counterCost: 7500, reward: 15500 }
  ];

  // Canlı 60 FPS Durum Değişkenleri
  let currentMetroTab = "mayor"; // "mayor" | "transit" | "market" | "rivals" | "trophies"
  let selectedWorldCityId = "city1";

  // 3D Canlı Nesneler
  const liveTram = { wx: -195, wz: -1.5, dir: 1, stopTimer: 0 };
  const liveCouriers = [];
  const liveRallyCars = [];
  let armoredVan = null; // { wx, wz, phase, timer }
  let cruiseShip = null; // { wx, wz, phase, timer, payout }
  let activeHeist = null; // { timeLeft, potentialLoss, bounty }
  let activeRivalMove = null; // { boss, title, desc, counterCost, reward, timeLeft }
  let activeFlashQuest = null; // { emoji, title, desc, cost, reward, timeLeft, ... }
  const metroFloats = [];

  // Zamanlayıcılar
  let courierIncomeTimer = 0;
  let franchiseTimer = 0;
  let multiCityTimer = 0;
  let weatherTimer = 58;
  let heistTimer = 74;
  let rivalMoveTimer = 62;
  let flashQuestTimer = 42;
  let directorXpTimer = 0;
  let rallyTimer = 0;
  let concertTimer = 0;

  function rollUsedCarOffer(idx) {
    const def = USED_CAR_POOL[(idx + Math.floor(Math.random() * USED_CAR_POOL.length)) % USED_CAR_POOL.length];
    const buyPrice = Math.round(def.buyMin + Math.random() * (def.buyMax - def.buyMin));
    return {
      id: Date.now() + idx * 17 + Math.floor(Math.random() * 999),
      name: def.name,
      buyPrice,
      repairCost: def.repairCost,
      sellMult: def.sellMult,
      owned: false,
      repaired: false
    };
  }

  function createDefaultSurroundingCities() {
    const out = {};
    SURROUNDING_CITIES.forEach((c) => {
      out[c.id] = {
        unlocked: false,
        managerHired: false,
        hallProtocol: false,
        plots: SUBCITY_PLOTS.map((p) => ({
          owned: false,
          builtKey: null,
          lvl: 1,
          rivalOwner: p.isRival ? c.rivals[p.idx % c.rivals.length] : null
        }))
      };
    });
    return out;
  }

  function createDefaultV28() {
    return {
      activeCityBanner: "1. Sahil & Otoyol İlçesi",
      rivalPlotsConquered: 0,
      lastAutoBirdseyeStep: 0,
      tram: { unlocked: false, lvl: 1 },
      couriers: { count: 0, lvl: 1 },
      franchiseCount: 0,
      mayor: {
        elected: false,
        metroMayorElected: false,
        activeDecree: "festival",
        metroProjects: { metroLine: false, coastalHighway: false, megaDam: false }
      },
      weatherKey: "sunny",
      monuments: { school: false, park: false, bridge: false, foundation: false },
      vaultBalance: 0,
      heistsStopped: 0,
      sea: { cruiseUnlocked: false, fishingBoats: 0 },
      carLot: [rollUsedCarOffer(0), rollUsedCarOffer(1), rollUsedCarOffer(2)],
      carsFlipped: 0,
      directors: {
        stationChief: { lvl: 0, xp: 0 },
        mallChief: { lvl: 0, xp: 0 },
        portChief: { lvl: 0, xp: 0 },
        cityChief: { lvl: 0, xp: 0 }
      },
      claimedAchievements: {},
      headlines: [
        "📰 İL POSTASI: 1. İlçede yeni kurulan istasyon sürücülerin gözdesi oldu!"
      ],
      surroundingCities: createDefaultSurroundingCities()
    };
  }

  function mergeV28(saved) {
    const def = createDefaultV28();
    if (!saved) return def;
    const out = Object.assign({}, def, saved);
    out.tram = Object.assign({}, def.tram, saved.tram || {});
    out.couriers = Object.assign({}, def.couriers, saved.couriers || {});
    out.mayor = Object.assign({}, def.mayor, saved.mayor || {});
    out.mayor.metroProjects = Object.assign(
      {},
      def.mayor.metroProjects,
      (saved.mayor && saved.mayor.metroProjects) || {}
    );
    out.monuments = Object.assign({}, def.monuments, saved.monuments || {});
    out.sea = Object.assign({}, def.sea, saved.sea || {});
    out.claimedAchievements = Object.assign({}, saved.claimedAchievements || {});
    if (!Array.isArray(out.carLot) || out.carLot.length === 0) out.carLot = def.carLot;
    if (!Array.isArray(out.headlines) || out.headlines.length === 0) out.headlines = def.headlines;

    out.directors = Object.assign({}, def.directors);
    HEAD_DIRECTORS.forEach((hd) => {
      if (saved.directors && saved.directors[hd.key]) {
        out.directors[hd.key] = Object.assign({ lvl: 0, xp: 0 }, saved.directors[hd.key]);
      }
    });

    const defCities = createDefaultSurroundingCities();
    out.surroundingCities = {};
    SURROUNDING_CITIES.forEach((c) => {
      const sc = saved.surroundingCities && saved.surroundingCities[c.id];
      if (!sc) {
        out.surroundingCities[c.id] = defCities[c.id];
      } else {
        out.surroundingCities[c.id] = {
          unlocked: !!sc.unlocked,
          managerHired: !!sc.managerHired,
          hallProtocol: !!sc.hallProtocol,
          plots: SUBCITY_PLOTS.map((p, idx) => {
            const sp = sc.plots && sc.plots[idx];
            return Object.assign({}, defCities[c.id].plots[idx], sp || {});
          })
        };
      }
    });
    return out;
  }

  function ensureV28(data) {
    if (!data.empire) return createDefaultV28();
    if (!data.empire.v28) data.empire.v28 = createDefaultV28();
    return data.empire.v28;
  }

  function addHeadline(v28, text) {
    if (!Array.isArray(v28.headlines)) v28.headlines = [];
    if (v28.headlines[0] === text) return;
    v28.headlines.unshift(text);
    if (v28.headlines.length > 8) v28.headlines.pop();
  }

  // =========================================================================
  // 🏭 #2 — TESİSLER ARASI ÜRETİM ZİNCİRİ & SİNERJİ HESABI
  // =========================================================================
  function hasProjectBuilt(data, projKey) {
    const ext = data.empire && data.empire.extraLands;
    if (!ext) return false;
    return Object.values(ext).some((st) => st && st.owned && st.projectKey === projKey);
  }

  function calcSupplyChainSynergies(data) {
    const hasFarm = hasProjectBuilt(data, "agrifarm");
    const hasAuto = hasProjectBuilt(data, "autofactory");
    const hasRefinery = !!(data.empire && data.empire.land3 && data.empire.land3.refineryUnlocked);
    const hasTech = hasProjectBuilt(data, "techpark");
    const hasStudio = hasProjectBuilt(data, "filmstudio");
    const hasPower = hasProjectBuilt(data, "powerplant");
    return {
      hasFarm,      // Market & Restoran +%35
      hasAuto,      // Taksi, Çekici & Oto Pazarı +%35
      hasRefinery,  // Bedava Tanker + Bayilik & İhracat +%30
      hasTech,      // Motokurye +%30 & Borsa %0 komisyon
      hasStudio,    // AVM Kira & Bayilik +%30
      hasPower      // Fatura -%50 & EV Şarj / Tramvay +%35
    };
  }

  // =========================================================================
  // 🌍 v33.0 — KUŞBAKIŞI İL HARİTASINDAN SERBEST İLÇE SEÇİMİ & BÜYÜKŞEHİR BAŞKANLIĞI
  // =========================================================================
  function getSubCityCompletion(cityState) {
    if (!cityState || !Array.isArray(cityState.plots)) return { built: 0, total: 8, pct: 0, completed: false };
    const built = cityState.plots.filter((p) => p.owned && p.builtKey).length;
    return {
      built,
      total: cityState.plots.length,
      pct: Math.round((built / cityState.plots.length) * 100),
      completed: built >= cityState.plots.length
    };
  }

  function getCompletedSurroundingCount(data, v28Ref) {
    const v28 = v28Ref || ensureV28(data);
    return SURROUNDING_CITIES.filter((c) => getSubCityCompletion(v28.surroundingCities[c.id]).completed).length;
  }

  function getUnlockedSurroundingCount(data) {
    const v28 = ensureV28(data);
    return SURROUNDING_CITIES.filter((c) => v28.surroundingCities[c.id] && v28.surroundingCities[c.id].unlocked).length;
  }

  // Oyuncunun şu an haritadan yeni bir kilitli ilçe seçme hakkı var mı?
  function getAvailableDistrictUnlockTokens(data) {
    const v28 = ensureV28(data);
    const mainDone = !!(window.ExtraLandsSystem && window.ExtraLandsSystem.getMainCityCompletion(data).completed);
    const completedDistricts = (mainDone ? 1 : 0) + getCompletedSurroundingCount(data, v28);
    const unlockedOther = SURROUNDING_CITIES.filter((c) => v28.surroundingCities[c.id] && v28.surroundingCities[c.id].unlocked).length;
    const lockedRemaining = SURROUNDING_CITIES.length - unlockedOther;
    return Math.max(0, Math.min(lockedRemaining, completedDistricts - unlockedOther));
  }

  function syncCityUnlocks(data, helpers) {
    const v28 = ensureV28(data);
    const mainDone = !!(window.ExtraLandsSystem && window.ExtraLandsSystem.getMainCityCompletion(data).completed);
    const completedDistricts = (mainDone ? 1 : 0) + getCompletedSurroundingCount(data, v28);
    const tokens = getAvailableDistrictUnlockTokens(data);
    if (tokens > 0 && (v28.lastAutoBirdseyeStep || 0) < completedDistricts) {
      v28.lastAutoBirdseyeStep = completedDistricts;
      ["upgradesModal", "cityModal", "land3Modal", "landsDirectoryModal", "metropolisModal", "realCityModal", "quickMenuModal"].forEach((mid) => {
        const mEl = document.getElementById(mid);
        if (mEl) mEl.classList.add("hidden");
      });
      if (window.Engine3D && window.Engine3D.enterProvinceBirdseyeMode) {
        window.Engine3D.enterProvinceBirdseyeMode();
      }
      if (helpers && helpers.sfx && helpers.sfx.stadiumGoal) helpers.sfx.stadiumGoal();
      if (helpers && helpers.showToast) {
        helpers.showToast("🎉 İLÇE %100 TAMAMLANDI! Harita kuşbakışı açıldı — istediğin kilitli ilçenin üstüne dokunup kilidini aç!");
      }
    }
    return tokens;
  }

  // 👑 İL GENELİ OY ORANI VE BÜYÜKŞEHİR BELEDİYE BAŞKANLIĞI SEÇİM ŞARTLARI
  function getMetroMayorStatus(data) {
    const v28 = ensureV28(data);
    const R29 = window.RealCityV29;
    const v29 = R29 ? R29.ensureV29(data) : null;
    const districtMayor = !!(v28.mayor && v28.mayor.elected);
    const metroElected = !!(v28.mayor && v28.mayor.metroMayorElected);
    const unlockedOther = getUnlockedSurroundingCount(data);
    let builtSubPlots = 0;
    let protocolCount = 0;
    SURROUNDING_CITIES.forEach((c) => {
      const st = v28.surroundingCities[c.id];
      if (st && st.unlocked) {
        builtSubPlots += st.plots.filter((p) => p.owned && p.builtKey).length;
        if (st.hallProtocol) protocolCount += 1;
      }
    });
    const localSup = v29 ? (v29.publicSupport || 14) : 20;
    const rawProvSup = Math.round(
      localSup * 0.42 +
        (districtMayor ? 14 : 0) +
        unlockedOther * 6 +
        builtSubPlots * 1.4 +
        protocolCount * 3
    );
    const provSupport = metroElected ? Math.max(64, Math.min(96, rawProvSup)) : Math.max(8, Math.min(95, rawProvSup));
    const rivalSup = Math.max(4, Math.min(88, 100 - provSupport - 6));
    const repOk = (data.reputation || 50) >= 88;
    const distOk = unlockedOther >= 3;
    const supOk = provSupport >= 51;
    return {
      districtMayor,
      metroElected,
      incumbentMetroMayor: "Büyükşehir Başkanı Kemal Soylu",
      provSupport,
      rivalSup,
      unlockedOther,
      builtSubPlots,
      distOk,
      repOk,
      supOk,
      canRunMetro: !metroElected && districtMayor && distOk && repOk && supOk,
      campaignCost: 250000
    };
  }

  function calcMultiCityCycleIncome(data) {
    const v28 = ensureV28(data);
    let sum = 0;
    SURROUNDING_CITIES.forEach((c) => {
      const st = v28.surroundingCities[c.id];
      if (!st || !st.unlocked) return;
      st.plots.forEach((p) => {
        if (p.owned && p.builtKey) {
          sum += Math.round(
            c.cycleBase *
              (1 + (p.lvl - 1) * 0.35) *
              (st.managerHired ? 1.25 : 1.0) *
              (st.hallProtocol ? 1.2 : 1.0)
          );
        }
      });
    });
    const chiefLvl = (v28.directors.cityChief && v28.directors.cityChief.lvl) || 0;
    const mp = (v28.mayor && v28.mayor.metroProjects) || {};
    const metroBonus = (mp.metroLine ? 1.25 : 1.0) * (mp.coastalHighway ? 1.2 : 1.0);
    return Math.round(sum * (1 + chiefLvl * 0.08) * metroBonus);
  }

  // =========================================================================
  // GENEL ÇARPANLAR (İSTASYON, ARAZİLER, AVM, İNŞAAT İNDİRİMİ, FATURA İNDİRİMİ)
  // =========================================================================
  function getMonumentLoveMult(v28) {
    let m = 1.0;
    CIVIC_MONUMENTS.forEach((cm) => {
      if (v28.monuments && v28.monuments[cm.key]) m += cm.loveBonus;
    });
    return m;
  }

  function getGlobalEmpireMult(data) {
    const v28 = ensureV28(data);
    let m = getMonumentLoveMult(v28);
    if (v28.mayor.elected && v28.mayor.activeDecree === "taxcut") m *= 1.18;
    if (v28.mayor.metroProjects && v28.mayor.metroProjects.metroLine) m *= 1.25;
    if (v28.mayor.metroProjects && v28.mayor.metroProjects.coastalHighway) m *= 1.2;
    if (activeRivalMove) m *= 0.92;
    if (rallyTimer > 0) m *= 1.35;
    if (concertTimer > 0) m *= 1.35;
    const compCities = getCompletedSurroundingCount(data, v28);
    m *= 1 + compCities * 0.08;
    if (window.RealCityV29 && window.RealCityV29.getCityDevelopmentMult) {
      m *= window.RealCityV29.getCityDevelopmentMult(data);
    }
    return m;
  }

  function getStationFacilityMult(data, kind) {
    const v28 = ensureV28(data);
    const syn = calcSupplyChainSynergies(data);
    let m = getGlobalEmpireMult(data);
    const stChief = (v28.directors.stationChief && v28.directors.stationChief.lvl) || 0;
    m *= 1 + stChief * 0.08;

    if ((kind === "market" || kind === "restaurant") && syn.hasFarm) m *= 1.35;
    if (kind === "restaurant" && (v28.sea.fishingBoats || 0) > 0) m *= 1 + v28.sea.fishingBoats * 0.06;
    if (kind === "tow" && syn.hasAuto) m *= 1.35;
    if (kind === "ev" && syn.hasPower) m *= 1.35;

    if (v28.weatherKey === "rain" && (kind === "tow" || kind === "motel")) m *= 1.5;
    if (v28.weatherKey === "sunny" && (kind === "wash" || kind === "market")) m *= 1.4;
    if (v28.mayor.elected && v28.mayor.activeDecree === "freetransit" && (kind === "market" || kind === "restaurant")) m *= 1.4;
    return m;
  }

  function getExtraLandMult(data, projKey) {
    const v28 = ensureV28(data);
    let m = getGlobalEmpireMult(data);
    const cChief = (v28.directors.cityChief && v28.directors.cityChief.lvl) || 0;
    m *= 1 + cChief * 0.08;
    if (v28.mayor.elected && v28.mayor.activeDecree === "festival" && (projKey === "hotel" || projKey === "aquapark" || projKey === "stadium" || projKey === "convention")) {
      m *= 1.35;
    }
    if (v28.weatherKey === "sunny" && projKey === "aquapark") m *= 1.4;
    if (v28.weatherKey === "breeze" && projKey === "powerplant") m *= 1.25;
    if (cruiseShip && cruiseShip.phase === "docked" && (projKey === "hotel" || projKey === "aquapark" || projKey === "mixedtower")) {
      m *= 1.35;
    }
    return m;
  }

  function getBuildDiscountMult(data) {
    const v28 = ensureV28(data);
    const mayorDisc = v28.mayor && v28.mayor.elected && v28.mayor.activeDecree === "urban_aid" ? 0.82 : 1.0;
    const archDisc = window.RealCityV29 ? window.RealCityV29.getArchitectCostMult(data) : 1.0;
    return mayorDisc * archDisc;
  }

  function getUtilityDiscountMult(data) {
    const v28 = ensureV28(data);
    const mayorDisc = v28.mayor && v28.mayor.elected && v28.mayor.activeDecree === "taxcut" ? 0.55 : 1.0;
    const cfoDisc = window.RealCityV29 ? window.RealCityV29.getCfoUtilityMult(data) : 1.0;
    return mayorDisc * cfoDisc;
  }

  function onRivalPlotConquered(data, landDef) {
    const v28 = ensureV28(data);
    v28.rivalPlotsConquered = (v28.rivalPlotsConquered || 0) + 1;
    const brand = (data.empire && data.empire.v23 && data.empire.v23.brandName) || "ŞEHİR PATRONU";
    addHeadline(v28, `📰 FLAŞ: ${brand} Holding, ${landDef.rivalBoss}'in ${landDef.num}. Arazisini satın alarak rakibini geriletti!`);
    syncCityUnlocks(data);
  }

  // =========================================================================
  // ANA 60 FPS DÜNYA GÜNCELLEMESİ (TRAMVAY, KURYE, KRUVAZİYER, RALLİ, KRİZLER)
  // =========================================================================
  function syncCourierPool(targetCount) {
    while (liveCouriers.length < targetCount) {
      const idx = liveCouriers.length;
      const laneZ = idx % 2 === 0 ? -61.5 : 10.5;
      const dir = idx % 2 === 0 ? 1 : -1;
      liveCouriers.push({
        wx: -180 + idx * 34,
        wz: laneZ + (dir > 0 ? 1.5 : -1.5),
        dir,
        speed: 26 + (idx % 3) * 4
      });
    }
    if (liveCouriers.length > targetCount) liveCouriers.length = targetCount;
  }

  function startCruiseArrival(data, helpers, isAuto = false) {
    const v28 = ensureV28(data);
    if (!v28.sea.cruiseUnlocked || cruiseShip) return;
    const pChief = (v28.directors.portChief && v28.directors.portChief.lvl) || 0;
    const payout = Math.round(9200 * (1 + pChief * 0.1) * getGlobalEmpireMult(data));
    cruiseShip = { wx: -210, wz: 138, phase: "arriving", timer: 6.5, payout };
    if (!isAuto && helpers && helpers.showToast) {
      helpers.showToast("🛳️ Dev Kruvaziyer Yolcu Gemisi limana yaklaşıyor!");
    }
  }

  function triggerBoulevardRally(data, helpers) {
    if (rallyTimer > 0) return;
    rallyTimer = 36;
    liveRallyCars.length = 0;
    const cols = ["#ef4444", "#facc15", "#38bdf8", "#22c55e", "#ec4899", "#f97316"];
    for (let i = 0; i < 6; i++) {
      liveRallyCars.push({ wx: -200 - i * 11, wz: 10.6, speed: 46 + (i % 2) * 3, color: cols[i] });
    }
    const v28 = ensureV28(data);
    addHeadline(v28, "📰 BÜYÜK HEYECAN: Şehir Bulvarında Süper Spor Rallisi başladı, istasyon ve tesisler dolup taşıyor!");
    if (helpers && helpers.sfx && helpers.sfx.carHorn) helpers.sfx.carHorn();
    if (helpers && helpers.showToast) helpers.showToast("🏎️ BULVAR RALLİSİ BAŞLADI! 36 sn boyunca tüm gelirler +%35!");
  }

  function triggerMegaConcert(data, helpers) {
    if (concertTimer > 0) return;
    concertTimer = 40;
    const v28 = ensureV28(data);
    addHeadline(v28, "📰 DEV KONSER: Stadyum ve bulvar ışıl ışıl! Binlerce müziksever şehre akın etti!");
    if (helpers && helpers.sfx && helpers.sfx.stadiumGoal) helpers.sfx.stadiumGoal();
    if (helpers && helpers.showToast) helpers.showToast("🎤 STADYUM DEV KONSERİ BAŞLADI! 40 sn boyunca tüm gelirler +%35!");
  }

  function sendArmoredDeposit(amount, data, helpers) {
    const v28 = ensureV28(data);
    const amt = Math.min(Math.floor(data.cash || 0), Math.max(0, Math.floor(amount)));
    if (amt <= 0) return;
    data.cash -= amt;
    v28.vaultBalance = (v28.vaultBalance || 0) + amt;
    armoredVan = { wx: -112, wz: -61.2, phase: "going", timer: 5.5 };
    if (helpers) {
      if (helpers.sfx) helpers.sfx.cashRegister();
      if (helpers.showToast) helpers.showToast(`🛡️ Zırhlı Kasa Aracı ${amt.toLocaleString("tr-TR")} ₺ nakdi Merkez Kasasına taşıyor (+%4/gün faiz)!`);
      if (helpers.saveGame) helpers.saveGame();
      if (helpers.updateHUD) helpers.updateHUD();
    }
  }

  function updateV28(dt, data, helpers) {
    const v28 = ensureV28(data);
    syncCityUnlocks(data, helpers);
    const syn = calcSupplyChainSynergies(data);

    // 1) 🚄 3D Hızlı Tren / Tramvay Hareketi & İstasyon Yolcu/Bilet Geliri
    if (v28.tram.unlocked) {
      if (liveTram.stopTimer > 0) {
        liveTram.stopTimer -= dt;
      } else {
        const prevX = liveTram.wx;
        const spd = 28 + (v28.tram.lvl - 1) * 4;
        liveTram.wx += liveTram.dir * spd * dt;
        if ((prevX < 0 && liveTram.wx >= 0) || (prevX > 0 && liveTram.wx <= 0)) {
          liveTram.wx = 0;
          liveTram.stopTimer = 2.4;
          const fare = Math.round((165 + v28.tram.lvl * 95) * (syn.hasPower ? 1.35 : 1.0) * getGlobalEmpireMult(data));
          if (window.RealCityV29 && window.RealCityV29.addMunicipalRevenue) {
            window.RealCityV29.addMunicipalRevenue(data, fare, "transit");
          } else {
            data.cash += fare;
          }
          if (data.daily) data.daily.tramIncome = (data.daily.tramIncome || 0) + fare;
          metroFloats.push({ wx: 0, wz: -1.5, text: `🚄 TRAMVAY YOLCU & BELEDİYE BİLET +${fare}₺`, color: "#38bdf8", life: 1.8 });
          if (helpers && helpers.onTramDropPassengers) helpers.onTramDropPassengers();
        }
        if (liveTram.wx > 205) { liveTram.wx = 205; liveTram.dir = -1; }
        if (liveTram.wx < -205) { liveTram.wx = -205; liveTram.dir = 1; }
      }
    }

    // 2) 🛵 3D Motokurye Filosu Hareketi & Paket Servis Geliri
    const cCount = v28.couriers.count || 0;
    syncCourierPool(cCount);
    for (let i = 0; i < liveCouriers.length; i++) {
      const mc = liveCouriers[i];
      mc.wx += mc.dir * mc.speed * dt;
      if (mc.wx > 195) mc.wx = -195;
      if (mc.wx < -195) mc.wx = 195;
    }
    if (cCount > 0) {
      courierIncomeTimer += dt;
      if (courierIncomeTimer >= 6.0) {
        courierIncomeTimer -= 6.0;
        const mChief = (v28.directors.mallChief && v28.directors.mallChief.lvl) || 0;
        const rainBoost = v28.weatherKey === "rain" ? 1.5 : 1.0;
        const techBoost = syn.hasTech ? 1.3 : 1.0;
        const earn = Math.round(cCount * (48 + v28.couriers.lvl * 22) * (1 + mChief * 0.09) * rainBoost * techBoost);
        data.cash += earn;
        if (data.daily) data.daily.courierIncome = (data.daily.courierIncome || 0) + earn;
      }
    }

    // 3) ⛽ Ülke Çapında Bayilik (Franchise) & 🛥️ Balıkçı Teknesi Geliri
    if ((v28.franchiseCount || 0) > 0 || (v28.sea.fishingBoats || 0) > 0) {
      franchiseTimer += dt;
      if (franchiseTimer >= 8.5) {
        franchiseTimer -= 8.5;
        if (v28.franchiseCount > 0) {
          const refB = syn.hasRefinery ? 1.3 : 1.0;
          const stuB = syn.hasStudio ? 1.3 : 1.0;
          const fInc = Math.round(v28.franchiseCount * 145 * refB * stuB);
          data.cash += fInc;
          if (data.daily) data.daily.franchiseIncome = (data.daily.franchiseIncome || 0) + fInc;
        }
        if ((v28.sea.fishingBoats || 0) > 0) {
          const pChief = (v28.directors.portChief && v28.directors.portChief.lvl) || 0;
          const fishInc = Math.round(v28.sea.fishingBoats * 95 * (1 + pChief * 0.1));
          data.cash += fishInc;
          if (data.daily) data.daily.portIncome = (data.daily.portIncome || 0) + fishInc;
        }
      }
    }

    // 4) 🌍 Fethedilen Çevre Şehirlerin (Şehir 1..10) Düzenli Holding Geliri
    multiCityTimer += dt;
    if (multiCityTimer >= 9.0) {
      multiCityTimer -= 9.0;
      const mcInc = calcMultiCityCycleIncome(data);
      if (mcInc > 0) {
        data.cash += mcInc;
        if (data.daily) data.daily.multiCityIncome = (data.daily.multiCityIncome || 0) + mcInc;
      }
    }

    // 5) 🛳️ Dev 3D Kruvaziyer Yolcu Gemisi Hareketi
    if (v28.sea.cruiseUnlocked && !cruiseShip && Math.random() < dt * 0.06) {
      startCruiseArrival(data, helpers, true);
    }
    if (cruiseShip) {
      if (cruiseShip.phase === "arriving") {
        cruiseShip.wx += 28 * dt;
        if (cruiseShip.wx >= 38) {
          cruiseShip.wx = 38;
          cruiseShip.phase = "docked";
          cruiseShip.timer = 9.0;
        }
      } else if (cruiseShip.phase === "docked") {
        cruiseShip.timer -= dt;
        if (cruiseShip.timer <= 0) {
          data.cash += cruiseShip.payout;
          if (data.daily) data.daily.portIncome = (data.daily.portIncome || 0) + cruiseShip.payout;
          metroFloats.push({ wx: 38, wz: 132, text: `🛳️ KRUVAZİYER TURİST AKINI +${cruiseShip.payout.toLocaleString("tr-TR")}₺!`, color: "#fde047", life: 2.3 });
          cruiseShip.phase = "departing";
        }
      } else {
        cruiseShip.wx += 30 * dt;
        if (cruiseShip.wx > 225) cruiseShip = null;
      }
    }

    // 6) 🛡️ Zırhlı Para Aracı Hareketi
    if (armoredVan) {
      armoredVan.wx += 38 * dt;
      armoredVan.timer -= dt;
      if (armoredVan.timer <= 0 || armoredVan.wx > 195) armoredVan = null;
    }

    // 7) 🎪 Ralli & Konser Sayaçları
    if (rallyTimer > 0) {
      rallyTimer = Math.max(0, rallyTimer - dt);
      liveRallyCars.forEach((rc) => {
        rc.wx += rc.speed * dt;
        if (rc.wx > 205) rc.wx = -205;
      });
      if (rallyTimer <= 0) liveRallyCars.length = 0;
    }
    if (concertTimer > 0) concertTimer = Math.max(0, concertTimer - dt);

    // 8) 🌧️ Dinamik Hava Durumu Döngüsü
    weatherTimer -= dt;
    if (weatherTimer <= 0) {
      weatherTimer = 58 + Math.random() * 25;
      const keys = ["sunny", "rain", "breeze"];
      v28.weatherKey = keys[Math.floor(Math.random() * keys.length)];
    }

    // 9) ⭐ Baş Müdürlerin Çalıştıkça Otomatik XP Kazanması
    directorXpTimer += dt;
    if (directorXpTimer >= 12.0) {
      directorXpTimer -= 12.0;
      HEAD_DIRECTORS.forEach((hd) => {
        const st = v28.directors[hd.key];
        if (st && st.lvl > 0 && st.lvl < 5) {
          st.xp += 18;
          if (st.xp >= st.lvl * 120) {
            st.xp = 0;
            st.lvl += 1;
            if (helpers && helpers.showToast) {
              helpers.showToast(`⭐ ${hd.name} tecrübe kazanıp Sv.${st.lvl} oldu!`);
            }
          }
        }
      });
    }

    // 10) 🛡️ Gece Soygunu / Kasa Girişimi & Otomatik Güvenlik Yakalaması
    if (!activeHeist) {
      heistTimer -= dt;
      if (heistTimer <= 0 && (data.cash || 0) > 4000) {
        heistTimer = 85 + Math.random() * 35;
        const sec = data.security || 65;
        if (sec >= 85 || data.dumanHired) {
          const bounty = 850 + Math.round((data.dayNumber || 1) * 45);
          data.cash += bounty;
          v28.heistsStopped = (v28.heistsStopped || 0) + 1;
          if (data.daily) data.daily.eventIncome = (data.daily.eventIncome || 0) + bounty;
          if (helpers && helpers.showToast) {
            helpers.showToast(`🚓 Güvenlik ekibin gece hırsızını suçüstü yakaladı! (+${bounty} ₺ ödül)`);
          }
        } else {
          activeHeist = { timeLeft: 28, potentialLoss: Math.min(2500, Math.round(data.cash * 0.06)), bounty: 1200 };
          if (helpers && helpers.showToast) {
            helpers.showToast("🚨 HIRSIZ ALARMI! 🌐 Büyükşehir -> Oto Pazar & Kasa sekmesinden hemen yakala!");
          }
        }
      }
    } else {
      activeHeist.timeLeft -= dt;
      if (activeHeist.timeLeft <= 0) {
        data.cash = Math.max(0, data.cash - activeHeist.potentialLoss);
        if (data.daily) data.daily.eventLoss = (data.daily.eventLoss || 0) + activeHeist.potentialLoss;
        activeHeist = null;
      }
    }

    // 11) 🔥 Rakip Karşı Hamlesi & ⏱️ Süreli Fırsat Görevi
    if (!activeRivalMove) {
      rivalMoveTimer -= dt;
      if (rivalMoveTimer <= 0 && (data.dayNumber || 1) >= 2) {
        rivalMoveTimer = 75 + Math.random() * 30;
        const def = RIVAL_ATTACKS[Math.floor(Math.random() * RIVAL_ATTACKS.length)];
        activeRivalMove = Object.assign({}, def, { timeLeft: 45 });
        addHeadline(v28, `📰 REKABET: ${def.boss} — ${def.title}`);
      }
    } else {
      activeRivalMove.timeLeft -= dt;
      if (activeRivalMove.timeLeft <= 0) activeRivalMove = null;
    }

    if (!activeFlashQuest) {
      flashQuestTimer -= dt;
      if (flashQuestTimer <= 0) {
        flashQuestTimer = 52 + Math.random() * 25;
        const fq = FLASH_QUEST_POOL[Math.floor(Math.random() * FLASH_QUEST_POOL.length)];
        activeFlashQuest = Object.assign({}, fq, { timeLeft: 65 });
      }
    } else {
      activeFlashQuest.timeLeft -= dt;
      if (activeFlashQuest.timeLeft <= 0) activeFlashQuest = null;
    }

    // Uçuşan 3D Kazanç Yazıları
    for (let i = metroFloats.length - 1; i >= 0; i--) {
      metroFloats[i].life -= dt;
      if (metroFloats[i].life <= 0) metroFloats.splice(i, 1);
    }

    syncMetroFabBadge(data, v28);
  }

  function onDayRollover(data) {
    const v28 = ensureV28(data);
    let vaultInterest = 0;
    if ((v28.vaultBalance || 0) > 0) {
      vaultInterest = Math.round(v28.vaultBalance * 0.04); // +%4 günlük bileşik faiz!
      v28.vaultBalance += vaultInterest;
    }
    // Oto pazarında satılmamış fırsatları tazele
    v28.carLot = v28.carLot.map((c, idx) => (c.owned ? c : rollUsedCarOffer(idx)));
    return { vaultInterest };
  }

  function hasClaimableAchievement(data, v28) {
    return ACHIEVEMENTS.some((a) => !v28.claimedAchievements[a.id] && a.check(data, v28));
  }

  function syncMetroFabBadge(data, v28Ref) {
    const btn = document.getElementById("metropolisBtn");
    if (!btn) return;
    const v28 = v28Ref || ensureV28(data);
    const alertOn = !!(activeHeist || activeRivalMove || activeFlashQuest || hasClaimableAchievement(data, v28));
    btn.classList.toggle("reward-ready", alertOn);
  }

  // =========================================================================
  // 🗺️ 3B HARİTA ÜZERİNDEN DOĞRUDAN İLÇE KİLİT AÇMA & TEKİL ARSA YÖNETİMİ (MENÜ LİSTESİ YOK!)
  // =========================================================================
  const DISTRICT_MAYORS = {
    city1: "Başkan Tahir Yılmaz",
    city2: "Başkan Derya Kaptan",
    city3: "Başkan Kudret Demir",
    city4: "Başkan Fikret Karaca",
    city5: "Başkan Leyla Çınar",
    city6: "Başkan Sinan Erdem",
    city7: "Başkan Meltem Aksoy",
    city8: "Başkan Hakan Çelik",
    city9: "Başkan Vedat Kılıç",
    city10: "Başkan Selim Soylu"
  };

  function getSingleSubPlotCycleIncome(cDef, pSt, st, data) {
    if (!pSt || !pSt.owned || !pSt.builtKey) return 0;
    const v28 = ensureV28(data);
    const chiefLvl = (v28.directors.cityChief && v28.directors.cityChief.lvl) || 0;
    const mp = (v28.mayor && v28.mayor.metroProjects) || {};
    const metroBonus = (mp.metroLine ? 1.25 : 1.0) * (mp.coastalHighway ? 1.2 : 1.0);
    return Math.round(
      cDef.cycleBase *
        (1 + (pSt.lvl - 1) * 0.35) *
        (st.managerHired ? 1.25 : 1.0) *
        (st.hallProtocol ? 1.2 : 1.0) *
        (1 + chiefLvl * 0.08) *
        metroBonus
    );
  }

  function handleDistrictMapTap(cityId, plotIdx, data, helpers) {
    const v28 = ensureV28(data);
    const cDef = SURROUNDING_CITIES.find((c) => c.id === cityId);
    if (!cDef) return { action: "none" };
    const st = v28.surroundingCities[cityId];
    if (!st) return { action: "none" };

    // 1) İLÇE KİLİTLİ İSE: Kilit açma hakkı (token) yoksa hiçbir işlem yapılmaz! Hak varsa haritadan seçilen bu ilçe açılır!
    if (!st.unlocked) {
      const tokens = getAvailableDistrictUnlockTokens(data);
      if (tokens <= 0) {
        if (helpers && helpers.sfx && helpers.sfx.burnFail) helpers.sfx.burnFail();
        if (helpers && helpers.showToast) {
          const mainComp = window.ExtraLandsSystem
            ? window.ExtraLandsSystem.getMainCityCompletion(data)
            : { built: 1, total: 16, completed: false };
          if (!mainComp.completed) {
            helpers.showToast(`🔒 ${cDef.emoji} ${cDef.name} kilitli! Önce 1. İlçedeki tüm 16 araziye yapı kur (${mainComp.built}/16).`);
          } else {
            helpers.showToast(`🔒 ${cDef.emoji} ${cDef.name} kilitli! Yeni ilçe seçmek için açık ilçendeki 8 arsayı %100 tamamla.`);
          }
        }
        return { action: "locked", cityId };
      }

      // Kuşbakışı haritada dokunulan ilçenin kilidini aç ve diğer kilitli ilçeleri tekrar kilitli tut!
      st.unlocked = true;
      v28.activeCityBanner = cDef.name;
      addHeadline(v28, `📰 YENİ İLÇE AÇILDI: ${cDef.emoji} ${cDef.name} kapılarını açtı! Önceki ilçelerde üretim kesintisiz sürüyor.`);
      if (window.Engine3D && window.Engine3D.focusDistrict) {
        window.Engine3D.focusDistrict(cDef.wx, cDef.wz);
      }
      if (helpers && helpers.sfx && helpers.sfx.stadiumGoal) helpers.sfx.stadiumGoal();
      if (helpers && helpers.showToast) {
        helpers.showToast(`🔓 ${cDef.emoji} ${cDef.name} AÇILDI! Şimdi haritadaki 8 arsaya dokunarak ilçeye özel yapıları kur!`);
      }
      if (helpers && helpers.saveGame) helpers.saveGame();
      if (helpers && helpers.updateHUD) helpers.updateHUD();
      return { action: "unlocked", cityId };
    }

    // 2) İLÇE AÇIK İSE: Kuşbakışı moddaysak kamerayı o ilçeye indir; yakındaysak doğrudan dokunulan arsayı aç!
    v28.activeCityBanner = cDef.name;
    if (window.Engine3D && window.Engine3D.isBirdseyeMode && window.Engine3D.isBirdseyeMode()) {
      window.Engine3D.focusDistrict(cDef.wx, cDef.wz);
      if (helpers && helpers.sfx && helpers.sfx.tap) helpers.sfx.tap();
      if (helpers && helpers.showToast) {
        helpers.showToast(`📍 ${cDef.emoji} ${cDef.name} ilçesine inildi! İşlem yapmak istediğin arsaya dokun.`);
      }
      if (helpers && helpers.updateHUD) helpers.updateHUD();
      return { action: "focused", cityId };
    }

    if (plotIdx === -2) {
      if (window.Engine3D && window.Engine3D.focusWorldPoint) {
        window.Engine3D.focusWorldPoint(cDef.wx, cDef.wz - 44);
      }
      openDistrictMunicipalityModal(cityId, data, helpers);
      return { action: "opened_hall", cityId };
    }

    const targetPlotIdx = typeof plotIdx === "number" && plotIdx >= 0 && plotIdx < SUBCITY_PLOTS.length ? plotIdx : 0;
    const pDef = SUBCITY_PLOTS[targetPlotIdx];
    if (window.Engine3D && window.Engine3D.focusWorldPoint && pDef) {
      window.Engine3D.focusWorldPoint(cDef.wx + pDef.dx, cDef.wz + pDef.dz);
    }
    openSingleDistrictPlotModal(cityId, targetPlotIdx, data, helpers);
    return { action: "opened_plot", cityId, plotIdx: targetPlotIdx };
  }

  function openDistrictMunicipalityModal(cityId, data, helpers) {
    const v28 = ensureV28(data);
    const cDef = SURROUNDING_CITIES.find((c) => c.id === cityId);
    if (!cDef) return;
    const st = v28.surroundingCities[cityId];
    if (!st || !st.unlocked) return;

    const modal = document.getElementById("land3Modal");
    const titleEl = document.getElementById("land3ModalTitle");
    const badgeEl = document.getElementById("land3ModalBadge");
    const body = document.getElementById("land3ModalBody");
    if (!modal || !body) return;

    modal.classList.remove("hidden");
    const comp = getSubCityCompletion(st);
    const mayorName = DISTRICT_MAYORS[cityId] || "Başkan Ahmet Kaya";
    const metroElected = !!(v28.mayor && v28.mayor.metroMayorElected);
    const mgrCost = Math.round(cDef.basePlotCost * 1.4);
    const protoCost = Math.round(cDef.basePlotCost * 1.15);

    if (titleEl) titleEl.textContent = `🏛️ ${cDef.name} Belediyesi`;
    if (badgeEl) badgeEl.textContent = st.hallProtocol ? "✅ PROTOKOL AKTİF" : `🏗️ ${comp.built}/8 Yapı`;

    const R29 = window.RealCityV29;
    const card =
      R29 && R29.uiCard
        ? R29.uiCard
        : (o) =>
            `<div class="upgrade-card"><div class="up-info"><h3>${o.emoji || ""} ${o.title}</h3><p>${o.gain || ""} ${o.desc || ""}</p></div><button ${o.id ? `id="${o.id}"` : ""} class="up-buy-btn ${o.cls || ""}" ${o.attrs || ""} ${o.disabled || o.done ? "disabled" : ""}>${o.btnText}</button></div>`;

    body.innerHTML = `
      <div class="rep-section" style="border-color:${st.hallProtocol ? "#22c55e" : "#38bdf8"}; margin-bottom:9px;">
        <div class="rep-row"><span>🏛️ <strong>İlçe Belediye Başkanı:</strong></span><strong style="color:#fde047;">${mayorName}</strong></div>
        <div class="rep-row"><span>👑 <strong>Üst Kademe Bağlantısı:</strong></span><strong style="color:${metroElected ? "#4ade80" : "#bae6fd"};">${metroElected ? "Büyükşehir Başkanlığın Emrinde ✓" : "Büyükşehir Belediyesine Bağlı"}</strong></div>
        <div class="rep-row"><span>🏗️ <strong>İlçe İmar İlerlemesi:</strong></span><strong>${comp.built}/8 Arsa Tamamlandı</strong></div>
      </div>

      ${card({
        id: "btnSignDistrictHallProtocol",
        emoji: "🤝",
        title: "İlçe Belediyesi Altyapı & İmar Protokolü",
        gain: "Bu İlçedeki Tüm 8 Arsaya Kalıcı +%20 Gelir • +%3 İl Oy Desteği",
        desc: `${mayorName} ile ortak yol, su ve sanayi altyapı protokolü imzalayarak ilçedeki tüm yatırımlarını hızlandırır.`,
        done: !!st.hallProtocol,
        gold: !st.hallProtocol,
        btnText: st.hallProtocol ? "✅ PROTOKOL İMZALANDI (+%20 AKTİF)" : `🤝 Protokol İmzala • ${protoCost.toLocaleString("tr-TR")} ₺`
      })}

      ${card({
        id: "btnDistHallHireMgr",
        emoji: "👔",
        title: `${cDef.name} Yatırım Koordinatörü`,
        gain: "Tüm İlçe Gelirine Kalıcı +%25 Çarpan",
        desc: "Bu ilçedeki tesislerini sen başka ilçedeyken de tam kapasite yönetir.",
        done: !!st.managerHired,
        btnText: st.managerHired ? "👔 KOORDİNATÖR GÖREVDE ✓" : `👔 Koordinatör Ata • ${mgrCost.toLocaleString("tr-TR")} ₺`
      })}

      <button id="btnDistHallOpenPlot0" class="sal-btn" style="width:100%; margin-top:6px; font-size:12px; border-color:#38bdf8; color:#bae6fd;">
        🏗️ İlçedeki Arsalara Geç (1. Arsa) ➔
      </button>
    `;

    const protoBtn = document.getElementById("btnSignDistrictHallProtocol");
    if (protoBtn && !st.hallProtocol) {
      protoBtn.addEventListener("click", () => {
        helpers.payForBusiness(protoCost, `${cDef.name} Belediyesi Protokolü`, () => {
          st.hallProtocol = true;
          data.reputation = Math.min(100, (data.reputation || 50) + 4);
          addHeadline(v28, `📰 BELEDİYE İŞBİRLİĞİ: ${cDef.name} Belediyesi (${mayorName}) ile dev altyapı protokolü imzalandı!`);
          if (helpers.sfx) helpers.sfx.perfectHit();
          if (helpers.showToast) helpers.showToast(`🏛️ ${cDef.name} Belediyesi protokolü aktif! (+%20 ilçe geliri & +%3 il oyu)`);
          if (helpers.saveGame) helpers.saveGame();
          if (helpers.updateHUD) helpers.updateHUD();
          openDistrictMunicipalityModal(cityId, data, helpers);
        });
      });
    }

    const mgrBtn = document.getElementById("btnDistHallHireMgr");
    if (mgrBtn && !st.managerHired) {
      mgrBtn.addEventListener("click", () => {
        helpers.payForBusiness(mgrCost, `${cDef.name} İlçe Koordinatörü`, () => {
          st.managerHired = true;
          if (helpers.sfx) helpers.sfx.perfectHit();
          if (helpers.showToast) helpers.showToast(`👔 ${cDef.name} Koordinatörü göreve başladı (+%25 gelir)!`);
          if (helpers.saveGame) helpers.saveGame();
          if (helpers.updateHUD) helpers.updateHUD();
          openDistrictMunicipalityModal(cityId, data, helpers);
        });
      });
    }

    const plot0Btn = document.getElementById("btnDistHallOpenPlot0");
    if (plot0Btn) {
      plot0Btn.addEventListener("click", () => {
        if (helpers.sfx) helpers.sfx.tap();
        openSingleDistrictPlotModal(cityId, 0, data, helpers);
      });
    }
  }

  function openSingleDistrictPlotModal(cityId, plotIdx, data, helpers) {
    const v28 = ensureV28(data);
    const cDef = SURROUNDING_CITIES.find((c) => c.id === cityId);
    if (!cDef) return;
    const st = v28.surroundingCities[cityId];
    if (!st || !st.unlocked) return;
    const pIdx = Math.max(0, Math.min(SUBCITY_PLOTS.length - 1, Number(plotIdx) || 0));
    const pDef = SUBCITY_PLOTS[pIdx];
    const pSt = st.plots[pIdx];

    const modal = document.getElementById("land3Modal");
    const titleEl = document.getElementById("land3ModalTitle");
    const badgeEl = document.getElementById("land3ModalBadge");
    const body = document.getElementById("land3ModalBody");
    if (!modal || !body) return;

    modal.classList.remove("hidden");
    const comp = getSubCityCompletion(st);
    const choices = getDistrictBuildChoices(cDef);
    const bDef = pSt.builtKey ? findDistrictBuildDef(cDef, pSt.builtKey) : null;
    const plotCost = Math.round(cDef.basePlotCost * (1 + pIdx * 0.22));
    const buildCost = Math.round(plotCost * 0.5 * getBuildDiscountMult(data));
    const upCost = Math.round(plotCost * 0.65 * (pSt.lvl || 1) * getBuildDiscountMult(data));
    const mgrCost = Math.round(cDef.basePlotCost * 1.4);
    const curInc = getSingleSubPlotCycleIncome(cDef, pSt, st, data);

    if (titleEl) {
      titleEl.textContent = `${cDef.emoji} ${cDef.name} • Arsa ${pIdx + 1}/8`;
    }
    if (badgeEl) {
      badgeEl.textContent = comp.completed ? "✅ İLÇE %100" : `🏗️ ${comp.built}/8 Yapı`;
    }

    const R29 = window.RealCityV29;
    const card =
      R29 && R29.uiCard
        ? R29.uiCard
        : (o) =>
            `<div class="upgrade-card"><div class="up-info"><h3>${o.emoji || ""} ${o.title}</h3><p>${o.gain || ""} ${o.desc || ""}</p></div><button ${o.id ? `id="${o.id}"` : ""} class="up-buy-btn ${o.cls || ""}" ${o.attrs || ""} ${o.disabled || o.done ? "disabled" : ""}>${o.btnText}</button></div>`;

    let actionHtml = "";
    if (!pSt.owned) {
      actionHtml = `
        <div class="v32-sec-hdr">${pSt.rivalOwner ? `⚔️ RAKİP ARSA DEVRALMA (${pSt.rivalOwner})` : "🔑 BU HARİTA ARSASINI SATIN AL"}</div>
        ${card({
          id: "btnBuySingleDistrictPlot",
          emoji: pSt.rivalOwner ? "⚔️" : "📍",
          title: `${pDef.name} (${pDef.dist})`,
          gain: pSt.rivalOwner ? "+4 İtibar • Rakip Tasfiyesi" : "İlçeye Özel 3B Yapı Alanı",
          desc: pSt.rivalOwner
            ? `Bu arsa şu an rakip ${pSt.rivalOwner}'in elinde. Tapusunu devralarak kendi ilçeye özel tesisini kur!`
            : `${cDef.name} ilçesindeki bu 3B arsayı satın alıp ilçeye özgü tesislerden birini inşa et.`,
          gold: true,
          btnText: pSt.rivalOwner
            ? `⚔️ ${pSt.rivalOwner}'den Devral • ${plotCost.toLocaleString("tr-TR")} ₺`
            : `🔑 Arsayı Satın Al • ${plotCost.toLocaleString("tr-TR")} ₺`
        })}
      `;
    } else if (!pSt.builtKey) {
      actionHtml = `
        <div class="v32-sec-hdr">🏗️ İLÇEYE ÖZEL 3B TESİS SEÇ (${pDef.name})</div>
        ${choices
          .map((ch, idx) =>
            card({
              emoji: ch.emoji,
              title: ch.name,
              gain: idx < 3 ? "✨ İLÇEYE ÖZEL TESİS" : "⛽ İLÇE ŞUBESİ",
              sub: `+${Math.round(cDef.cycleBase * (st.managerHired ? 1.25 : 1.0)).toLocaleString("tr-TR")} ₺/döngü`,
              desc: `${cDef.name} coğrafyasına uygun 3 boyutlu üretim ve hizmet kompleksi.`,
              gold: idx < 3,
              cls: "single-dist-build-btn",
              attrs: `data-bkey="${ch.key}"`,
              btnText: `🏗️ İnşa Et • ${buildCost.toLocaleString("tr-TR")} ₺`
            })
          )
          .join("")}
      `;
    } else {
      actionHtml = `
        <div class="v32-sec-hdr">🏢 KURULU TESİS YÖNETİMİ (${pDef.name})</div>
        ${card({
          id: "btnUpSingleDistrictPlot",
          emoji: bDef.emoji,
          title: `${bDef.name} (Sv.${pSt.lvl}/5)`,
          gain: `+${curInc.toLocaleString("tr-TR")} ₺ / döngü`,
          sub: pSt.lvl >= 5 ? "Maksimum Kapasite" : "Sv.+1 ile +%35 Gelir",
          desc: "Tesis kat ve üretim kapasitesini büyüterek 3B binayı yükseltir ve diğer ilçedeyken de otomatik kazandırır.",
          done: pSt.lvl >= 5,
          gold: pSt.lvl < 5,
          btnText: pSt.lvl >= 5 ? "★ MAKSİMUM SEVİYE (Sv.5)" : `⬆️ Tesisi Büyüt Sv.${pSt.lvl + 1} • ${upCost.toLocaleString("tr-TR")} ₺`
        })}
        <button id="btnResetSingleDistrictPlot" class="sal-btn" style="width:100%; margin-top:6px; font-size:11.5px; color:#fca5a5; border-color:#ef4444;">
          🔄 Bu Arsadaki Yapıyı Değiştir (Farklı Tesis Seç)
        </button>
      `;
    }

    body.innerHTML = `
      <div class="mall-summary-bar" style="margin-bottom:8px;">
        <div class="mall-stat-pill">
          <span class="lbl">📍 İLÇE</span>
          <span class="val" style="color:#fde047;">${cDef.emoji} ${cDef.num}. İlçe</span>
        </div>
        <div class="mall-stat-pill">
          <span class="lbl">🏗️ İLERLEME</span>
          <span class="val">${comp.built}/8 Yapı</span>
        </div>
        <div class="mall-stat-pill">
          <span class="lbl">💰 ARSA GELİRİ</span>
          <span class="val" style="color:#4ade80;">+${curInc.toLocaleString("tr-TR")} ₺</span>
        </div>
      </div>

      <div style="font-size:11.5px; color:#bae6fd; background:rgba(15,23,42,0.85); border:1px solid #334155; border-radius:10px; padding:7px 10px; margin-bottom:9px; display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
        <span>🏛️ <strong>İlçe Belediyesi:</strong> ${st.hallProtocol ? "Protokol Aktif (+%20) ✓" : "Protokol İmzalanmadı"}</span>
        <div style="display:flex; gap:5px;">
          <button id="btnJumpSubDistHall" class="sal-btn" style="white-space:nowrap; font-size:11px; padding:5px 8px; border-color:#38bdf8; color:#fde047;">
            🏛️ Belediye ➔
          </button>
          <button id="btnSingleDistHireMgr" class="sal-btn" style="white-space:nowrap; font-size:11px; padding:5px 8px;" ${st.managerHired ? "disabled" : ""}>
            ${st.managerHired ? "👔 Müdür ✓" : `👔 Ata • ${mgrCost.toLocaleString("tr-TR")} ₺`}
          </button>
        </div>
      </div>

      ${actionHtml}
    `;

    const hallJumpBtn = document.getElementById("btnJumpSubDistHall");
    if (hallJumpBtn) {
      hallJumpBtn.addEventListener("click", () => {
        if (helpers.sfx) helpers.sfx.tap();
        openDistrictMunicipalityModal(cityId, data, helpers);
      });
    }

    const mgrBtn = document.getElementById("btnSingleDistHireMgr");
    if (mgrBtn && !st.managerHired) {
      mgrBtn.addEventListener("click", () => {
        helpers.payForBusiness(mgrCost, `${cDef.name} İlçe Koordinatörü`, () => {
          st.managerHired = true;
          if (helpers.sfx) helpers.sfx.perfectHit();
          if (helpers.showToast) helpers.showToast(`👔 ${cDef.name} İlçe Koordinatörü göreve başladı (+%25 gelir)!`);
          if (helpers.saveGame) helpers.saveGame();
          if (helpers.updateHUD) helpers.updateHUD();
          openSingleDistrictPlotModal(cityId, pIdx, data, helpers);
        });
      });
    }

    const buyBtn = document.getElementById("btnBuySingleDistrictPlot");
    if (buyBtn && !pSt.owned) {
      buyBtn.addEventListener("click", () => {
        helpers.payForBusiness(plotCost, `${cDef.name} - ${pDef.name}`, () => {
          pSt.owned = true;
          if (pSt.rivalOwner) {
            v28.rivalPlotsConquered = (v28.rivalPlotsConquered || 0) + 1;
            data.reputation = Math.min(100, (data.reputation || 50) + 4);
          }
          if (helpers.sfx) helpers.sfx.perfectHit();
          if (helpers.showToast) {
            helpers.showToast(
              pSt.rivalOwner
                ? `⚔️ Rakip ${pSt.rivalOwner}'den arsa devralındı! Şimdi ilçeye özel 3B yapıyı seç!`
                : "🔑 Arsa tapusu alındı! Şimdi kurulacak 3B tesisi seç!"
            );
          }
          if (helpers.saveGame) helpers.saveGame();
          if (helpers.updateHUD) helpers.updateHUD();
          openSingleDistrictPlotModal(cityId, pIdx, data, helpers);
        });
      });
    }

    body.querySelectorAll(".single-dist-build-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bKey = btn.dataset.bkey;
        const ch = findDistrictBuildDef(cDef, bKey);
        helpers.payForBusiness(buildCost, `${cDef.name} - ${ch.name}`, () => {
          pSt.builtKey = bKey;
          pSt.lvl = 1;
          const nowComp = getSubCityCompletion(st);
          if (helpers.sfx) helpers.sfx.perfectHit();
          if (nowComp.completed) {
            modal.classList.add("hidden");
            addHeadline(v28, `📰 İLÇE TAMAMLANDI: ${cDef.emoji} ${cDef.name} 8/8 tamamlandı! Kuşbakışı haritadan yeni ilçe seç!`);
            syncCityUnlocks(data, helpers);
          } else {
            if (helpers.showToast) helpers.showToast(`${ch.emoji} ${ch.name} 3B haritada yükseldi! (${nowComp.built}/8)`);
            openSingleDistrictPlotModal(cityId, pIdx, data, helpers);
          }
          if (helpers.saveGame) helpers.saveGame();
          if (helpers.updateHUD) helpers.updateHUD();
        });
      });
    });

    const upBtn = document.getElementById("btnUpSingleDistrictPlot");
    if (upBtn && pSt.owned && pSt.builtKey && pSt.lvl < 5) {
      upBtn.addEventListener("click", () => {
        helpers.payForBusiness(upCost, `${cDef.name} - ${bDef.name} Sv.${pSt.lvl + 1}`, () => {
          pSt.lvl += 1;
          if (helpers.sfx) helpers.sfx.perfectHit();
          if (helpers.showToast) helpers.showToast(`⬆️ ${bDef.name} Sv.${pSt.lvl} seviyesine büyütüldü!`);
          if (helpers.saveGame) helpers.saveGame();
          if (helpers.updateHUD) helpers.updateHUD();
          openSingleDistrictPlotModal(cityId, pIdx, data, helpers);
        });
      });
    }

    const rstBtn = document.getElementById("btnResetSingleDistrictPlot");
    if (rstBtn && pSt.owned && pSt.builtKey) {
      rstBtn.addEventListener("click", () => {
        pSt.builtKey = null;
        pSt.lvl = 1;
        if (helpers.sfx) helpers.sfx.tap();
        if (helpers.saveGame) helpers.saveGame();
        if (helpers.updateHUD) helpers.updateHUD();
        openSingleDistrictPlotModal(cityId, pIdx, data, helpers);
      });
    }
  }

  // Menü sekmesinden satın alma tamamen kaldırıldı: Bu panel yalnız 3B harita kamerasına geçiş rehberidir!
  function renderWorldCitiesTab(container, data, helpers) {
    if (!container) return;
    const v28 = ensureV28(data);
    const tokens = getAvailableDistrictUnlockTokens(data);
    const unlockedCount = getUnlockedSurroundingCount(data);
    const completedCount = getCompletedSurroundingCount(data, v28);
    const mainComp = window.ExtraLandsSystem
      ? window.ExtraLandsSystem.getMainCityCompletion(data)
      : { built: 1, total: 16, completed: false };

    const jumpChips = SURROUNDING_CITIES.filter((c) => v28.surroundingCities[c.id] && v28.surroundingCities[c.id].unlocked)
      .map((c) => {
        const cComp = getSubCityCompletion(v28.surroundingCities[c.id]);
        return `
          <button class="sal-btn jump-3d-dist-btn" data-cid="${c.id}" style="font-size:11.5px; padding:7px 10px;">
            ${c.emoji} ${c.name} (${cComp.built}/8) ➔
          </button>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="rep-section" style="border-color:#facc15; text-align:center; padding:14px;">
        <h4 style="color:#fde047; margin-bottom:6px;">🗺️ 3B BÜYÜKŞEHİR İL HARİTASI (11 İLÇE)</h4>
        <p style="font-size:12px; color:#e2e8f0; margin-bottom:10px;">
          Tüm ilçeler ve arsalar doğrudan <strong>3 boyutlu harita üzerinde</strong> yer alır. Menüden satın alma yoktur; haritada ilçeye ve arsaya dokunarak işlem yapılır!
        </p>
        <div class="mall-summary-bar" style="margin-bottom:10px;">
          <div class="mall-stat-pill"><span class="lbl">⛽ 1. İLÇE</span><span class="val">${mainComp.built}/16</span></div>
          <div class="mall-stat-pill"><span class="lbl">🔓 AÇIK İLÇE</span><span class="val" style="color:#38bdf8;">${1 + unlockedCount}/11</span></div>
          <div class="mall-stat-pill"><span class="lbl">💰 İLÇELER GELİR</span><span class="val" style="color:#4ade80;">+${calcMultiCityCycleIncome(data).toLocaleString("tr-TR")} ₺</span></div>
        </div>
        ${
          tokens > 0
            ? `<div style="background:rgba(234,179,8,0.2); border:1.5px solid #facc15; border-radius:10px; padding:8px; color:#fef08a; font-size:12px; font-weight:900; margin-bottom:10px;">
                🎉 YENİ İLÇE KİLİT HAKKIN HAZIR! Kuşbakışı haritayı açıp istediğin kilitli ilçenin üstüne dokun!
              </div>`
            : `<div style="font-size:11px; color:#94a3b8; margin-bottom:10px;">
                Tamamlanan Komşu İlçe: ${completedCount}/10 • Bir ilçedeki tüm yapıları %100 bitirince harita otomatik kuşbakışı açılır!
              </div>`
        }
        <button id="btnOpen3DBirdseyeNow" class="v32-btn gold" style="padding:12px; font-size:13.5px; margin-bottom:8px;">
          🦅 3B KUŞBAKIŞI İL HARİTASINA GEÇ
        </button>
        <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center;">
          <button id="btnJumpMainDistrict3D" class="sal-btn" style="font-size:11.5px; padding:7px 10px; border-color:#facc15; color:#fde047;">
            ⛽ 1. Sahil &amp; Otoyol İlçesi ➔
          </button>
          ${jumpChips}
        </div>
      </div>
    `;

    const closeAllModals = () => {
      ["landsDirectoryModal", "metropolisModal"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.add("hidden");
      });
    };

    const birdBtn = container.querySelector("#btnOpen3DBirdseyeNow");
    if (birdBtn) {
      birdBtn.addEventListener("click", () => {
        closeAllModals();
        if (window.Engine3D && window.Engine3D.enterProvinceBirdseyeMode) {
          window.Engine3D.enterProvinceBirdseyeMode();
        }
        if (helpers && helpers.sfx) helpers.sfx.tap();
      });
    }

    const mainBtn = container.querySelector("#btnJumpMainDistrict3D");
    if (mainBtn) {
      mainBtn.addEventListener("click", () => {
        closeAllModals();
        v28.activeCityBanner = "1. Sahil & Otoyol İlçesi";
        if (window.Engine3D && window.Engine3D.focusDistrict) {
          window.Engine3D.focusDistrict(0, 0);
        }
        if (helpers && helpers.updateHUD) helpers.updateHUD();
      });
    }

    container.querySelectorAll(".jump-3d-dist-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cDef = SURROUNDING_CITIES.find((c) => c.id === btn.dataset.cid);
        if (!cDef) return;
        closeAllModals();
        v28.activeCityBanner = cDef.name;
        if (window.Engine3D && window.Engine3D.focusDistrict) {
          window.Engine3D.focusDistrict(cDef.wx, cDef.wz);
        }
        if (helpers && helpers.updateHUD) helpers.updateHUD();
      });
    });
  }

  // =========================================================================
  // 🌐 BÜYÜKŞEHİR & İMPARATORLUK MERKEZİ MODALI (5 SEKME — TÜM 17 YENİLİK!)
  // =========================================================================
  function openCityHallModal(hallKind, data, helpers) {
    currentMetroTab = hallKind === "metro_hall" ? "metro_hall" : "mayor";
    const modalEl = document.getElementById("metropolisModal");
    if (modalEl) {
      modalEl.classList.remove("hidden");
      const box = modalEl.querySelector(".modal-box");
      if (box) box.scrollTop = 0;
    }
    renderMetropolisModal(data, helpers);
  }

  function setMetroTab(tab) {
    if (tab) currentMetroTab = tab;
  }

  function refreshCarLot(data) {
    const v28 = ensureV28(data);
    v28.carLot = v28.carLot.map((c, idx) => (c.owned ? c : rollUsedCarOffer(idx)));
  }

  function replaceSoldCar(data, idx) {
    const v28 = ensureV28(data);
    if (v28.carLot && v28.carLot[idx]) {
      v28.carLot[idx] = rollUsedCarOffer(idx);
    }
  }

  function renderMetropolisModal(data, helpers) {
    const v28 = ensureV28(data);
    const body = document.getElementById("metropolisBody");
    const badge = document.getElementById("metropolisBadge");
    if (!body) return;

    const wMode = WEATHER_MODES[v28.weatherKey] || WEATHER_MODES.sunny;
    if (badge) badge.textContent = wMode.badge;

    // Eski sekme adları için otomatik yönlendirme
    if (currentMetroTab === "transit" || currentMetroTab === "market") currentMetroTab = "logistics";
    if (currentMetroTab === "rivals") currentMetroTab = "trophies";

    const modalEl = document.getElementById("metropolisModal");
    if (modalEl) {
      modalEl.querySelectorAll(".metro28-tab-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.mtab === currentMetroTab);
      });
    }

    const brand = (data.empire && data.empire.v23 && data.empire.v23.brandName) || "ŞEHİR PATRONU";
    const syn = calcSupplyChainSynergies(data);
    const R29 = window.RealCityV29;
    const card = R29 && R29.uiCard
      ? R29.uiCard
      : (o) => `<div class="upgrade-card"><div class="up-info"><h3>${o.emoji || ""} ${o.title}</h3><p>${o.gain || ""} ${o.desc || ""}</p></div><button ${o.id ? `id="${o.id}"` : ""} class="up-buy-btn ${o.cls || ""}" ${o.attrs || ""} ${o.disabled || o.done ? "disabled" : ""}>${o.btnText}</button></div>`;

    // =====================================================================
    // SEKME 2: 🚌 KAMU HİZMETLERİ (Tamamı Belediye Bütçesinden!)
    // =====================================================================
    if (currentMetroTab === "services") {
      if (R29 && R29.renderCivicServicesInto) {
        R29.renderCivicServicesInto(body, data, helpers, () => renderMetropolisModal(data, helpers));
      }
      return;
    }

    // =====================================================================
    // SEKME 1B: 👑 BÜYÜKŞEHİR BELEDİYE BAŞKANLIĞI SARAYI (MERKEZ İLÇEDE HALİHAZIRDA KURULU ÜST MAKAM!)
    // =====================================================================
    if (currentMetroTab === "metro_hall") {
      const v29 = R29 ? R29.ensureV29(data) : null;
      const m = v29 ? v29.municipal : { budget: 72000, taxPolicy: "balanced" };
      const mf = R29 ? R29.calcMunicipalBudgetFlow(data) : { pop: 45000, netCycle: 450, dailyGrantEst: 5000 };
      const metroSt = getMetroMayorStatus(data);

      const distRecogHtml = SURROUNDING_CITIES.map((c) => {
        const st = v28.surroundingCities[c.id];
        const comp = getSubCityCompletion(st);
        const stColor = comp.completed ? "#4ade80" : st.unlocked ? "#38bdf8" : "#64748b";
        const stLbl = comp.completed ? "✅ %100 Destek" : st.unlocked ? `🏗️ Açık (${comp.built}/8)` : "🔒 Henüz Girilmedi";
        return `<div class="rep-row" style="font-size:11.5px;"><span>${c.emoji} ${c.num}. ${c.name}</span><strong style="color:${stColor};">${stLbl}</strong></div>`;
      }).join("");

      const megaCardsHtml = METRO_MEGA_PROJECTS.map((mp) => {
        const done = !!(v28.mayor.metroProjects && v28.mayor.metroProjects[mp.key]);
        return card({
          emoji: mp.emoji,
          title: mp.title,
          gain: mp.gain,
          desc: mp.desc,
          done,
          muni: metroSt.metroElected,
          disabled: !metroSt.metroElected,
          cls: "m28-metro-mega-btn",
          attrs: `data-mpkey="${mp.key}"`,
          btnText: done
            ? "11 İLÇEDE AKTİF ✓"
            : !metroSt.metroElected
            ? `🔒 Büyükşehir Başkanı Olunca Açılır (${mp.cost.toLocaleString("tr-TR")} ₺)`
            : `🏛️ Büyükşehir Bütçesi • ${mp.cost.toLocaleString("tr-TR")} ₺`
        });
      }).join("");

      body.innerHTML = `
        <div class="rep-section" style="border-color:#facc15; background:linear-gradient(180deg, rgba(120,53,15,0.38), rgba(15,23,42,0.95)); margin-bottom:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:5px;">
            <strong style="font-size:13.5px; color:#fde047;">👑 BÜYÜKŞEHİR BELEDİYE SARAYI (MERKEZ İLÇE)</strong>
            <span class="shift-pill" style="color:${metroSt.metroElected ? "#4ade80" : "#fef08a"};">
              ${metroSt.metroElected ? "SENİN MAKAMIN ✓" : `İl Oyu: %${metroSt.provSupport}`}
            </span>
          </div>
          <p style="font-size:11.5px; color:#e2e8f0; margin-bottom:7px;">
            ${
              metroSt.metroElected
                ? `Tebrikler Başkan! Merkez İlçedeki <strong>Büyükşehir Belediye Sarayı</strong> artık senin makamın. 11 ilçenin tamamından vergi payı alıyor ve Büyükşehir Mega Projelerini yönetiyorsun!`
                : `Merkez İlçedeki bu dev <strong>Büyükşehir Belediye Sarayı</strong> halihazırda kuruludur ve şu an koltukta <strong>${metroSt.incumbentMetroMayor}</strong> oturuyor. Önce <strong>Merkez İlçe Belediye Başkanı</strong> ol, ardından komşu ilçelerde tanınırlığını artırıp bu makamı devral!`
            }
          </p>
          ${
            !metroSt.metroElected
              ? `
                <div style="width:100%; height:9px; background:#1e293b; border-radius:999px; overflow:hidden; display:flex; margin-bottom:7px; border:1px solid #facc15;">
                  <div style="width:${metroSt.provSupport}%; background:linear-gradient(90deg,#f59e0b,#fde047);"></div>
                  <div style="width:${metroSt.rivalSup}%; background:#ef4444;"></div>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px; font-size:11px; font-weight:800; margin-bottom:8px;">
                  <span style="color:${metroSt.districtMayor ? "#4ade80" : "#fca5a5"};">${metroSt.districtMayor ? "✅" : "⏳"} Merkez İlçe Başkanı Ol</span>
                  <span style="color:${metroSt.distOk ? "#4ade80" : "#fca5a5"};">${metroSt.distOk ? "✅" : "⏳"} Açık Komşu İlçe ≥ 3 (${metroSt.unlockedOther}/3)</span>
                  <span style="color:${metroSt.repOk ? "#4ade80" : "#fca5a5"};">${metroSt.repOk ? "✅" : "⏳"} İtibar ≥ 88 (${Math.round(data.reputation || 50)})</span>
                  <span style="color:${metroSt.supOk ? "#4ade80" : "#fca5a5"};">${metroSt.supOk ? "✅" : "⏳"} İl Geneli Oy ≥ %51 (%${metroSt.provSupport})</span>
                </div>
                <button id="m28RunMetroMayorBtn" class="v32-btn ${metroSt.canRunMetro ? "gold" : "locked"}" ${metroSt.canRunMetro ? "" : "disabled"}>
                  ${
                    metroSt.canRunMetro
                      ? `👑 Büyükşehir Seçimine Gir & +350.000 ₺ Hazine Devral (${metroSt.campaignCost.toLocaleString("tr-TR")} ₺)`
                      : !metroSt.districtMayor
                      ? "🔒 Önce Merkez İlçe Belediye Başkanı Olmalısın"
                      : "🔒 Komşu İlçeleri Açıp İl Geneli Oyunu %51'e Çıkar"
                  }
                </button>
              `
              : `
                <div class="mall-summary-bar">
                  <div class="mall-stat-pill"><span class="lbl">🏛️ BÜYÜKŞEHİR HAZİNE</span><span class="val" style="color:#fde047;">${Math.round(m.budget || 0).toLocaleString("tr-TR")} ₺</span></div>
                  <div class="mall-stat-pill"><span class="lbl">👥 İL NÜFUSU</span><span class="val">${mf.pop.toLocaleString("tr-TR")}</span></div>
                  <div class="mall-stat-pill"><span class="lbl">📊 DÖNGÜ VERGİ</span><span class="val" style="color:#4ade80;">+${mf.netCycle.toLocaleString("tr-TR")} ₺</span></div>
                </div>
              `
          }
        </div>

        <div class="v32-sec-hdr">🚇 11 İLÇE BÜYÜKŞEHİR MEGA PROJELERİ</div>
        ${megaCardsHtml}

        <div class="rep-section" style="border-color:#38bdf8; margin-top:8px;">
          <div style="font-size:12px; font-weight:900; color:#bae6fd; margin-bottom:5px;">🗺️ 11 İLÇE BÜYÜKŞEHİR TANINIRLIK TABLOSU</div>
          <div class="rep-row" style="font-size:11.5px;"><span>⛽ 1. Merkez İlçe (Başlangıç)</span><strong style="color:#4ade80;">${metroSt.districtMayor ? "🏛️ İlçe Başkanı Sensin ✓" : "Merkez Üssün"}</strong></div>
          ${distRecogHtml}
        </div>
      `;

      const runMetroM = document.getElementById("m28RunMetroMayorBtn");
      if (runMetroM && metroSt.canRunMetro) {
        runMetroM.addEventListener("click", () => {
          helpers.payForBusiness(metroSt.campaignCost, "Büyükşehir Belediye Başkanlığı Seçim Kampanyası", () => {
            v28.mayor.metroMayorElected = true;
            if (v29 && v29.municipal) {
              v29.municipal.budget = Math.round((v29.municipal.budget || 125000) + 350000);
            }
            data.reputation = 100;
            addHeadline(v28, `📰 TARİHİ ZAFER: ${brand} Patronu 11 İlçenin 👑 BÜYÜKŞEHİR BELEDİYE BAŞKANI seçildi!`);
            helpers.sfx.stadiumGoal();
            helpers.showToast("👑 BÜYÜKŞEHİR BELEDİYE BAŞKANI OLDUN! Saray ve +350.000 ₺ Büyükşehir Hazinesi devralındı!");
            helpers.saveGame();
            helpers.updateHUD();
            renderMetropolisModal(data, helpers);
          });
        });
      }

      body.querySelectorAll(".m28-metro-mega-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const mp = METRO_MEGA_PROJECTS.find((x) => x.key === btn.dataset.mpkey);
          if (!mp || !v28.mayor.metroMayorElected || !R29) return;
          if (!v28.mayor.metroProjects) v28.mayor.metroProjects = { metroLine: false, coastalHighway: false, megaDam: false };
          if (v28.mayor.metroProjects[mp.key]) return;
          R29.payFromMunicipalBudget(mp.cost, mp.title, data, helpers, () => {
            v28.mayor.metroProjects[mp.key] = true;
            addHeadline(v28, `📰 BÜYÜKŞEHİR YATIRIMI: "${mp.title}" 11 ilçede hizmete girdi!`);
            helpers.sfx.stadiumGoal();
            helpers.showToast(`${mp.emoji} ${mp.title} Büyükşehir Bütçesinden tamamlandı!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderMetropolisModal(data, helpers);
          });
        });
      });
      return;
    }

    // =====================================================================
    // SEKME 1: 🏛️ MERKEZ İLÇE BELEDİYE BİNASI (HALİHAZIRDA KURULU İLÇE MAKAMI!)
    // =====================================================================
    if (currentMetroTab === "mayor") {
      const v29 = R29 ? R29.ensureV29(data) : null;
      const m = v29 ? v29.municipal : { budget: 72000, taxPolicy: "balanced" };
      const mf = R29 ? R29.calcMunicipalBudgetFlow(data) : { pop: 45000, netCycle: 450, propTax: 250, bizTax: 180, transitAndUtil: 120, maintOut: 100, dailyGrantEst: 5000, pol: { desc: "" } };
      const mStatus = R29
        ? R29.getMayorElectionStatus(data)
        : {
            elected: !!v28.mayor.elected,
            incumbentName: "Başkan Ekrem Çetin",
            support: 55,
            rivalSupport: 37,
            dayOk: true,
            repOk: (data.reputation || 50) >= 75,
            monOk: true,
            supOk: true,
            canRun: (data.reputation || 50) >= 75,
            campaignCost: 75000
          };

      const metroSt = getMetroMayorStatus(data);

      const metroCampaignHtml = !mStatus.elected
        ? ""
        : !metroSt.metroElected
        ? `
          <div class="rep-section" style="border-color:#facc15; background:linear-gradient(180deg, rgba(120,53,15,0.34), rgba(15,23,42,0.92)); margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
              <strong style="font-size:13px; color:#fde047;">👑 2. AŞAMA: BÜYÜKŞEHİR BELEDİYE BAŞKANLIĞI</strong>
              <span class="shift-pill" style="color:#fef08a;">İl Oyu: %${metroSt.provSupport}</span>
            </div>
            <p style="font-size:11px; color:#e2e8f0; margin-bottom:6px;">
              1. İlçe Belediye Başkanısın! Komşu ilçelerin kilidini açıp tesis kurdukça tüm ilde tanınırlığın artar ve <strong>${metroSt.incumbentMetroMayor}</strong> karşısında 11 ilçenin tamamını yöneten <strong>Büyükşehir Belediye Başkanı</strong> olabilirsin!
            </p>
            <div style="width:100%; height:9px; background:#1e293b; border-radius:999px; overflow:hidden; display:flex; margin-bottom:7px; border:1px solid #facc15;">
              <div style="width:${metroSt.provSupport}%; background:linear-gradient(90deg,#f59e0b,#fde047);"></div>
              <div style="width:${metroSt.rivalSup}%; background:#ef4444;"></div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px; font-size:11px; font-weight:800; margin-bottom:8px;">
              <span style="color:#4ade80;">✅ 1. İlçe Belediye Başkanı</span>
              <span style="color:${metroSt.distOk ? "#4ade80" : "#fca5a5"};">${metroSt.distOk ? "✅" : "⏳"} Açık Komşu İlçe ≥ 3 (${metroSt.unlockedOther}/3)</span>
              <span style="color:${metroSt.repOk ? "#4ade80" : "#fca5a5"};">${metroSt.repOk ? "✅" : "⏳"} İtibar ≥ 88 (${Math.round(data.reputation || 50)})</span>
              <span style="color:${metroSt.supOk ? "#4ade80" : "#fca5a5"};">${metroSt.supOk ? "✅" : "⏳"} İl Geneli Oy ≥ %51 (%${metroSt.provSupport})</span>
            </div>
            <button id="m28RunMetroMayorBtn" class="v32-btn ${metroSt.canRunMetro ? "gold" : "locked"}" ${metroSt.canRunMetro ? "" : "disabled"}>
              ${metroSt.canRunMetro ? `👑 Büyükşehir Seçimine Gir & +350.000 ₺ Hazine Devral (${metroSt.campaignCost.toLocaleString("tr-TR")} ₺)` : "🔒 Önce Komşu İlçelerde Tanınırlığını Artır"}
            </button>
          </div>
        `
        : `
          <div class="v32-sec-hdr">👑 11 İLÇE BÜYÜKŞEHİR MEGA PROJELERİ (BELEDİYE HAZİNESİNDEN)</div>
          ${METRO_MEGA_PROJECTS.map((mp) => {
            const done = !!(v28.mayor.metroProjects && v28.mayor.metroProjects[mp.key]);
            return card({
              emoji: mp.emoji,
              title: mp.title,
              gain: mp.gain,
              desc: mp.desc,
              done,
              muni: true,
              cls: "m28-metro-mega-btn",
              attrs: `data-mpkey="${mp.key}"`,
              btnText: done ? "11 İLÇEDE AKTİF ✓" : `🏛️ Büyükşehir Bütçesi • ${mp.cost.toLocaleString("tr-TR")} ₺`
            });
          }).join("")}
        `;

      const mayorTopHtml = !mStatus.elected
        ? `
          <div class="rep-section" style="border-color:#facc15; margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
              <strong style="font-size:13px; color:#fde047;">🏛️ MERKEZ İLÇE BELEDİYESİ (${mStatus.incumbentName})</strong>
              <span class="shift-pill" style="color:#86efac;">İlçe Oyu: %${mStatus.support}</span>
            </div>
            <p style="font-size:11px; color:#cbd5e1; margin-bottom:6px;">
              Merkez İlçedeki <strong>İlçe Belediye Binası</strong> halihazırda kuruludur; şu an makamda <strong>${mStatus.incumbentName}</strong> oturuyor. Halk oyunu %51'e çıkarıp makamı devral!
            </p>
            <div style="width:100%; height:9px; background:#1e293b; border-radius:999px; overflow:hidden; display:flex; margin-bottom:7px; border:1px solid #475569;">
              <div style="width:${mStatus.support}%; background:linear-gradient(90deg,#22c55e,#4ade80);"></div>
              <div style="width:${mStatus.rivalSupport}%; background:#ef4444;"></div>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px; font-size:11px; font-weight:800; margin-bottom:8px;">
              <span style="color:${mStatus.dayOk ? "#4ade80" : "#fca5a5"};">${mStatus.dayOk ? "✅" : "⏳"} Gün 8+ / 4 Arazi</span>
              <span style="color:${mStatus.repOk ? "#4ade80" : "#fca5a5"};">${mStatus.repOk ? "✅" : "⏳"} İtibar ≥ 75 (${Math.round(data.reputation || 50)})</span>
              <span style="color:${mStatus.monOk ? "#4ade80" : "#fca5a5"};">${mStatus.monOk ? "✅" : "⏳"} 1 Şehir Eseri</span>
              <span style="color:${mStatus.supOk ? "#4ade80" : "#fca5a5"};">${mStatus.supOk ? "✅" : "⏳"} İlçe Oyu ≥ %51</span>
            </div>
            <button id="m28RunMayorBtn" class="v32-btn ${mStatus.canRun ? "gold" : "locked"}" ${mStatus.canRun ? "" : "disabled"}>
              ${mStatus.canRun ? `🗳️ Merkez İlçe Seçimine Gir & ${Math.round(m.budget || 72000).toLocaleString("tr-TR")} ₺ Hazineyi Devral (${mStatus.campaignCost.toLocaleString("tr-TR")} ₺)` : "🔒 Önce 4 Adaylık Şartını Tamamla"}
            </button>
            <button id="m28SwitchToMetroHallBtn" class="sal-btn" style="width:100%; margin-top:6px; font-size:11px; border-color:#facc15; color:#fde047;">
              👑 Büyükşehir Belediye Sarayı Makamına Göz At ➔
            </button>
          </div>
        `
        : `
          <div class="rep-section" style="border-color:${metroSt.metroElected ? "#facc15" : "#22c55e"}; background:${metroSt.metroElected ? "rgba(113,63,18,0.28)" : "rgba(20,83,45,0.28)"}; margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <strong style="color:${metroSt.metroElected ? "#fde047" : "#4ade80"}; font-size:13.5px;">
                ${metroSt.metroElected ? "👑 BÜYÜKŞEHİR HAZİNESİ (11 İLÇE)" : "🏛️ 1. İLÇE BELEDİYE BÜTÇESİ"}
              </strong>
              <span class="shift-pill" style="color:#fde047; font-size:13px;">🏛️ ${Math.round(m.budget || 0).toLocaleString("tr-TR")} ₺</span>
            </div>
            <div class="mall-summary-bar" style="margin-bottom:7px;">
              <div class="mall-stat-pill"><span class="lbl">👥 NÜFUS</span><span class="val" style="color:#fff;">${mf.pop.toLocaleString("tr-TR")}</span></div>
              <div class="mall-stat-pill"><span class="lbl">📊 DÖNGÜ GELİR</span><span class="val" style="color:#4ade80;">+${mf.netCycle.toLocaleString("tr-TR")} ₺</span></div>
              <div class="mall-stat-pill"><span class="lbl">🏛️ GÜNLÜK ÖDENEK</span><span class="val" style="color:#38bdf8;">+${mf.dailyGrantEst.toLocaleString("tr-TR")} ₺</span></div>
            </div>
            <div style="font-size:11.5px; font-weight:900; color:#fde68a; margin-bottom:4px;">⚖️ Vergi Oranı:</div>
            <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:5px; margin-bottom:6px;">
              ${(R29 ? R29.TAX_POLICIES : []).map((tp) => `
                <button class="sal-btn m28-tax-btn ${m.taxPolicy === tp.key ? "active" : ""}" data-tkey="${tp.key}" style="font-size:11px; padding:6px 4px;">${tp.short}</button>
              `).join("")}
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
              <button id="m28DonateMuniBtn" class="sal-btn" style="font-size:11px; padding:6px; border-color:#facc15; color:#fde047;">🤝 Kasadan +25B₺ Bağış</button>
              <button id="m28GoServicesBtn" class="sal-btn" style="font-size:11px; padding:6px; border-color:#38bdf8; color:#bae6fd;">🚌 Kamu İşlerini Aç ➔</button>
            </div>
          </div>

          ${metroCampaignHtml}

          <div class="v32-sec-hdr">📜 BAŞKANLIK KARARNAMELERİ</div>
          ${MAYOR_DECREES.map((d) => card({
            emoji: "📜",
            title: d.title.replace(/^[^\s]+\s/, ""),
            gain: d.bonusText,
            desc: d.desc,
            done: v28.mayor.activeDecree === d.key,
            muni: true,
            cls: "m28-decree-btn",
            attrs: `data-dkey="${d.key}"`,
            btnText: v28.mayor.activeDecree === d.key ? "YÜRÜRLÜKTE ✓" : "Kararnameyi İmzala"
          })).join("")}
        `;

      const reqHtml = v29 && Array.isArray(v29.citizenRequests)
        ? v29.citizenRequests.map((rq, idx) => card({
            emoji: "🗣️",
            title: rq.who,
            gain: `+%${rq.support} Halk Oyu`,
            sub: `+${rq.reward} ₺ Katkı`,
            desc: rq.text,
            done: rq.done,
            muni: mStatus.elected,
            cls: "m28-req-btn",
            attrs: `data-ridx="${idx}"`,
            btnText: rq.done ? "ÇÖZÜLDÜ ✓" : `${mStatus.elected ? "🏛️ Belediyeden" : "💵 Cebinden"} Çöz • ${rq.cost.toLocaleString("tr-TR")} ₺`
          })).join("")
        : "";

      const plazaOn = R29 && R29.isPlazaEventActive && R29.isPlazaEventActive();
      const monCards = CIVIC_MONUMENTS.map((cm) => {
        const built = !!v28.monuments[cm.key];
        return card({
          emoji: cm.emoji,
          title: `"${brand}" ${cm.name}`,
          gain: `+${cm.rep} İtibar • +%${Math.round(cm.loveBonus * 100)} Şehir Geliri`,
          sub: "+%9 Halk Oyu",
          done: built,
          cls: "m28-mon-btn",
          attrs: `data-mkey="${cm.key}"`,
          btnText: built ? "3D ŞEHİRDE KURULU ✓" : `Eser İnşa Et • ${cm.cost.toLocaleString("tr-TR")} ₺`
        });
      }).join("");

      body.innerHTML = `
        ${mayorTopHtml}

        <div class="v32-sec-hdr">🎪 ŞEHİR MEYDANI DEV EKRAN &amp; ETKİNLİKLER</div>
        ${card({
          id: "m28PlazaMatchBtn",
          emoji: "🎪",
          title: "Meydan Dev Ekran Maç Yayını & Halk Şenliği",
          gain: "60 sn Çarşı & Market +%50 • +%5 Oy",
          desc: "Meydana 3B dev LED ekran kurup takımının maçını tüm şehre izlet!",
          muni: mStatus.elected,
          gold: !mStatus.elected && !plazaOn,
          disabled: plazaOn,
          btnText: plazaOn ? "📺 MEYDANDA CANLI YAYINDA!" : `${mStatus.elected ? "🏛️ Belediyeden" : "💵 Sponsorlu"} Başlat • 5.500 ₺`
        })}
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-bottom:10px;">
          <button id="m28StartRallyBtn" class="v32-btn ${rallyTimer > 0 ? "locked" : mStatus.elected ? "muni" : "buy"}" ${rallyTimer > 0 ? "disabled" : ""}>
            ${rallyTimer > 0 ? `🏎️ Ralli (${Math.ceil(rallyTimer)}sn)` : `🏎️ Ralli • 4.500₺`}
          </button>
          <button id="m28StartConcertBtn" class="v32-btn ${concertTimer > 0 ? "locked" : mStatus.elected ? "muni" : "buy"}" ${concertTimer > 0 ? "disabled" : ""}>
            ${concertTimer > 0 ? `🎤 Konser (${Math.ceil(concertTimer)}sn)` : `🎤 Konser • 6.000₺`}
          </button>
        </div>

        <div class="v32-sec-hdr">🗣️ VATANDAŞ TALEPLERİ (OY KAZANDIRIR)</div>
        ${reqHtml}

        <div class="v32-sec-hdr">🏫 KALICI 3B ŞEHİR ESERLERİ</div>
        ${monCards}
      `;

      const swMetro = document.getElementById("m28SwitchToMetroHallBtn");
      if (swMetro) {
        swMetro.addEventListener("click", () => {
          currentMetroTab = "metro_hall";
          renderMetropolisModal(data, helpers);
        });
      }

      const runM = document.getElementById("m28RunMayorBtn");
      if (runM && mStatus.canRun) {
        runM.addEventListener("click", () => {
          helpers.payForBusiness(mStatus.campaignCost, "1. İlçe Belediye Başkanlığı Seçim Kampanyası", () => {
            v28.mayor.elected = true;
            if (v29 && v29.municipal) {
              v29.municipal.budget = Math.max(125000, Math.round((v29.municipal.budget || 72000) + 55000));
            }
            data.reputation = 100;
            addHeadline(v28, `📰 SEÇİM ZAFERİ: ${brand} Patronu 1. İlçe Belediye Başkanı seçildi!`);
            helpers.sfx.stadiumGoal();
            helpers.showToast("🏛️ 1. İLÇE BELEDİYE BAŞKANI SEÇİLDİN! Artık komşu ilçelerde tanınıp Büyükşehir'e yürüyebilirsin!");
            helpers.saveGame();
            helpers.updateHUD();
            renderMetropolisModal(data, helpers);
          });
        });
      }

      const runMetroM = document.getElementById("m28RunMetroMayorBtn");
      if (runMetroM && metroSt.canRunMetro) {
        runMetroM.addEventListener("click", () => {
          helpers.payForBusiness(metroSt.campaignCost, "Büyükşehir Belediye Başkanlığı Seçim Kampanyası", () => {
            v28.mayor.metroMayorElected = true;
            if (v29 && v29.municipal) {
              v29.municipal.budget = Math.round((v29.municipal.budget || 125000) + 350000);
            }
            data.reputation = 100;
            addHeadline(v28, `📰 TARİHİ ZAFER: ${brand} Patronu 11 İlçenin 👑 BÜYÜKŞEHİR BELEDİYE BAŞKANI seçildi!`);
            helpers.sfx.stadiumGoal();
            helpers.showToast("👑 BÜYÜKŞEHİR BELEDİYE BAŞKANI OLDUN! +350.000 ₺ Büyükşehir Hazinesi ve 11 İlçe Mega Projeleri açıldı!");
            helpers.saveGame();
            helpers.updateHUD();
            renderMetropolisModal(data, helpers);
          });
        });
      }

      body.querySelectorAll(".m28-metro-mega-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const mp = METRO_MEGA_PROJECTS.find((x) => x.key === btn.dataset.mpkey);
          if (!mp || !v28.mayor.metroMayorElected || !R29) return;
          if (!v28.mayor.metroProjects) v28.mayor.metroProjects = { metroLine: false, coastalHighway: false, megaDam: false };
          if (v28.mayor.metroProjects[mp.key]) return;
          R29.payFromMunicipalBudget(mp.cost, mp.title, data, helpers, () => {
            v28.mayor.metroProjects[mp.key] = true;
            addHeadline(v28, `📰 BÜYÜKŞEHİR YATIRIMI: "${mp.title}" 11 ilçede hizmete girdi!`);
            helpers.sfx.stadiumGoal();
            helpers.showToast(`${mp.emoji} ${mp.title} Büyükşehir Bütçesinden tamamlandı!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderMetropolisModal(data, helpers);
          });
        });
      });

      body.querySelectorAll(".m28-tax-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (v29 && v29.municipal) v29.municipal.taxPolicy = btn.dataset.tkey;
          helpers.sfx.tap();
          helpers.saveGame();
          helpers.updateHUD();
          renderMetropolisModal(data, helpers);
        });
      });

      const donB = document.getElementById("m28DonateMuniBtn");
      if (donB && v29) {
        donB.addEventListener("click", () => {
          helpers.payForBusiness(25000, "Belediye Hazinesine Bağış", () => {
            v29.municipal.budget = Math.round((v29.municipal.budget || 0) + 25000);
            v29.publicSupport = Math.min(98, (v29.publicSupport || 55) + 3);
            helpers.sfx.perfectHit();
            helpers.showToast("🤝 Belediyeye +25.000 ₺ bağışlandı!");
            helpers.saveGame();
            helpers.updateHUD();
            renderMetropolisModal(data, helpers);
          });
        });
      }

      const goSrv = document.getElementById("m28GoServicesBtn");
      if (goSrv) {
        goSrv.addEventListener("click", () => {
          currentMetroTab = "services";
          renderMetropolisModal(data, helpers);
        });
      }

      body.querySelectorAll(".m28-decree-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          v28.mayor.activeDecree = btn.dataset.dkey;
          helpers.sfx.perfectHit();
          helpers.showToast("📜 Kararname yürürlüğe girdi!");
          helpers.saveGame();
          helpers.updateHUD();
          renderMetropolisModal(data, helpers);
        });
      });

      const plBtn = document.getElementById("m28PlazaMatchBtn");
      if (plBtn && R29 && !plazaOn) {
        plBtn.addEventListener("click", () => {
          const isMayorNow = !!(v28.mayor && v28.mayor.elected);
          const payFn = isMayorNow
            ? (c, l, cb) => R29.payFromMunicipalBudget(c, l, data, helpers, cb)
            : helpers.payForBusiness;
          payFn(5500, "Meydan Dev Ekran Maç Yayını & Şenlik", () => {
            R29.triggerPlazaEvent(data, helpers);
            renderMetropolisModal(data, helpers);
          });
        });
      }

      const ralB = document.getElementById("m28StartRallyBtn");
      if (ralB && rallyTimer <= 0) {
        ralB.addEventListener("click", () => {
          const isMayorNow = !!(v28.mayor && v28.mayor.elected);
          const payFn = isMayorNow && R29
            ? (c, l, cb) => R29.payFromMunicipalBudget(c, l, data, helpers, cb)
            : helpers.payForBusiness;
          payFn(4500, "3D Bulvar Rallisi", () => {
            triggerBoulevardRally(data, helpers);
            renderMetropolisModal(data, helpers);
          });
        });
      }
      const conB = document.getElementById("m28StartConcertBtn");
      if (conB && concertTimer <= 0) {
        conB.addEventListener("click", () => {
          const isMayorNow = !!(v28.mayor && v28.mayor.elected);
          const payFn = isMayorNow && R29
            ? (c, l, cb) => R29.payFromMunicipalBudget(c, l, data, helpers, cb)
            : helpers.payForBusiness;
          payFn(6000, "Stadyum Dev Konseri", () => {
            triggerMegaConcert(data, helpers);
            renderMetropolisModal(data, helpers);
          });
        });
      }

      body.querySelectorAll(".m28-req-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!v29) return;
          const rq = v29.citizenRequests[Number(btn.dataset.ridx)];
          if (!rq || rq.done) return;
          if (mStatus.elected) {
            R29.payFromMunicipalBudget(rq.cost, rq.who, data, helpers, () => {
              rq.done = true;
              R29.addMunicipalRevenue(data, rq.reward, "tax");
              data.reputation = Math.min(100, (data.reputation || 50) + rq.rep);
              v29.publicSupport = Math.min(98, (v29.publicSupport || 55) + rq.support);
              v29.citizenRequestsSolved = (v29.citizenRequestsSolved || 0) + 1;
              helpers.sfx.perfectHit();
              helpers.showToast(`🏛️ Vatandaş talebi çözüldü! Oy: %${v29.publicSupport}`);
              renderMetropolisModal(data, helpers);
            });
          } else {
            helpers.payForBusiness(rq.cost, rq.who, () => {
              rq.done = true;
              data.cash += rq.reward;
              data.reputation = Math.min(100, (data.reputation || 50) + rq.rep);
              v29.publicSupport = Math.min(96, (v29.publicSupport || 14) + rq.support);
              v29.citizenRequestsSolved = (v29.citizenRequestsSolved || 0) + 1;
              helpers.sfx.perfectHit();
              helpers.showToast(`🗣️ Mahalle talebi çözüldü! Halk Oyun: %${v29.publicSupport}`);
              helpers.saveGame();
              helpers.updateHUD();
              renderMetropolisModal(data, helpers);
            });
          }
        });
      });

      body.querySelectorAll(".m28-mon-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cm = CIVIC_MONUMENTS.find((x) => x.key === btn.dataset.mkey);
          if (!cm || v28.monuments[cm.key]) return;
          helpers.payForBusiness(cm.cost, `${brand} ${cm.name}`, () => {
            v28.monuments[cm.key] = true;
            data.reputation = Math.min(100, (data.reputation || 50) + cm.rep);
            if (cm.sec) data.security = Math.min(100, (data.security || 65) + cm.sec);
            if (v29) v29.publicSupport = Math.min(96, (v29.publicSupport || 14) + 9);
            addHeadline(v28, `📰 HAYIRSEVER PATRON: "${brand} ${cm.name}" açıldı!`);
            helpers.sfx.perfectHit();
            helpers.showToast(`🏫 "${brand} ${cm.name}" kuruldu! (+%9 Halk Oyu)`);
            helpers.saveGame();
            helpers.updateHUD();
            renderMetropolisModal(data, helpers);
          });
        });
      });
      return;
    }

    // =====================================================================
    // SEKME 3: 🛵 KURYE FİLOSU, BAYİLİK, ZIRHLI KASA & DEV KRUVAZİYER
    // =====================================================================
    if (currentMetroTab === "logistics") {
      const nextCourierCost = Math.round(3800 * Math.pow(1.38, v28.couriers.count));
      const franCost = Math.round(28000 * Math.pow(1.26, v28.franchiseCount || 0));
      const canFranchise = (data.reputation || 50) >= 55;

      const heistHtml = activeHeist
        ? `
          <div class="v32-alert-strip danger">
            <strong>🚨 GECE HIRSIZI (${Math.ceil(activeHeist.timeLeft)}sn)</strong>
            <button id="m28CatchThiefBtn" class="up-buy-btn" style="background:#16a34a; color:#fff;">🚓 Yakala (+${activeHeist.bounty}₺)</button>
          </div>
        `
        : "";

      body.innerHTML = `
        ${heistHtml}
        <div class="v32-sec-hdr">🛡️ MERKEZ KASA (+%4/GÜN FAİZ)</div>
        <div class="rep-section" style="border-color:#facc15; margin-bottom:10px;">
          <div class="rep-row"><span>🔐 Vadeli Kasa:</span><strong style="color:#4ade80; font-size:15px;">${Math.round(v28.vaultBalance || 0).toLocaleString("tr-TR")} ₺</strong></div>
          <div class="rep-row"><span>💰 Yarınki Faiz:</span><span class="val-pos">+${Math.round((v28.vaultBalance || 0) * 0.04).toLocaleString("tr-TR")} ₺</span></div>
          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px; margin-top:7px;">
            <button id="m28VaultDep10" class="sal-btn">🛡️ 10B₺ Yatır</button>
            <button id="m28VaultDepHalf" class="sal-btn">🛡️ Yarısını Yatır</button>
            <button id="m28VaultWithdraw" class="sal-btn" style="border-color:#22c55e; color:#86efac;">💵 Hepsini Çek</button>
          </div>
        </div>

        <div class="v32-sec-hdr">🛵 KURYE, BAYİLİK &amp; 🛳️ KRUVAZİYER</div>
        ${card({
          id: "m28CourierBtn",
          emoji: "🛵",
          title: `3D Motokurye Filosu (${v28.couriers.count}/10 Kurye)`,
          gain: "Yağmurda +%50 Paket Kârı",
          desc: "Market, Restoran ve AVM siparişlerini evlere taşır.",
          done: v28.couriers.count >= 10,
          btnText: v28.couriers.count >= 10 ? "10 KURYE TAMAM ✓" : `Kurye Ekle • ${nextCourierCost.toLocaleString("tr-TR")} ₺`
        })}
        ${card({
          id: "m28FranBtn",
          emoji: "⛽",
          title: `"${brand}" Ülke Çapı Bayilik (${v28.franchiseCount}/25 Şube)`,
          gain: "Düzenli İsim Hakkı Geliri",
          done: v28.franchiseCount >= 25,
          disabled: !canFranchise,
          btnText: v28.franchiseCount >= 25 ? "25 ŞUBE ✓" : !canFranchise ? "🔒 İtibar 55 Gerekli" : `Bayilik Ver • ${franCost.toLocaleString("tr-TR")} ₺`
        })}
        ${card({
          id: "m28CruiseBtn",
          emoji: "🛳️",
          title: "Dev 3D Kruvaziyer Turist Gemisi",
          gain: "Yüksek Turist & Döviz Geliri",
          desc: "Güney limanına 4 katlı dev yolcu gemisi yanaşır.",
          gold: v28.sea.cruiseUnlocked && !cruiseShip,
          disabled: v28.sea.cruiseUnlocked && !!cruiseShip,
          btnText: !v28.sea.cruiseUnlocked ? "İskeleyi Aç • 54.000 ₺" : cruiseShip ? "🛳️ Gemi Limanda" : "🛳️ Kruvaziyer Çağır"
        })}

        <div class="rep-section" style="border-color:#a855f7; margin-top:6px;">
          <div style="font-size:12px; font-weight:900; color:#e9d5ff; margin-bottom:5px;">🏭 AKTİF SİNERJİ ZİNCİRLERİ</div>
          <div class="rep-row"><span>🌾 Çiftlik ➔ Market/Restoran +%35</span><strong style="color:${syn.hasFarm ? "#4ade80" : "#64748b"};">${syn.hasFarm ? "AKTİF ✅" : "Kapalı"}</strong></div>
          <div class="rep-row"><span>🚗 Oto Fabrika ➔ Taksi/Galeri +%35</span><strong style="color:${syn.hasAuto ? "#4ade80" : "#64748b"};">${syn.hasAuto ? "AKTİF ✅" : "Kapalı"}</strong></div>
          <div class="rep-row"><span>🏭 Rafineri ➔ Bedava Tanker</span><strong style="color:${syn.hasRefinery ? "#4ade80" : "#64748b"};">${syn.hasRefinery ? "AKTİF ✅" : "Kapalı"}</strong></div>
          <div class="rep-row"><span>⚡ Enerji Santrali ➔ Fatura -%50</span><strong style="color:${syn.hasPower ? "#4ade80" : "#64748b"};">${syn.hasPower ? "AKTİF ✅" : "Kapalı"}</strong></div>
        </div>
      `;

      const catchBtn = document.getElementById("m28CatchThiefBtn");
      if (catchBtn && activeHeist) {
        catchBtn.addEventListener("click", () => {
          data.cash += activeHeist.bounty;
          v28.heistsStopped = (v28.heistsStopped || 0) + 1;
          activeHeist = null;
          helpers.sfx.policeSiren();
          helpers.showToast("🚓 Hırsız yakalandı!");
          helpers.saveGame();
          helpers.updateHUD();
          renderMetropolisModal(data, helpers);
        });
      }
      document.getElementById("m28VaultDep10").addEventListener("click", () => {
        if ((data.cash || 0) < 10000) return helpers.showToast("Kasada en az 10.000 ₺ olmalı!");
        sendArmoredDeposit(10000, data, helpers);
        renderMetropolisModal(data, helpers);
      });
      document.getElementById("m28VaultDepHalf").addEventListener("click", () => {
        const half = Math.floor((data.cash || 0) * 0.5);
        if (half < 500) return helpers.showToast("Yeterli nakit yok!");
        sendArmoredDeposit(half, data, helpers);
        renderMetropolisModal(data, helpers);
      });
      document.getElementById("m28VaultWithdraw").addEventListener("click", () => {
        if ((v28.vaultBalance || 0) <= 0) return;
        const amt = v28.vaultBalance;
        v28.vaultBalance = 0;
        data.cash += amt;
        helpers.sfx.cashRegister();
        helpers.showToast(`💵 ${amt.toLocaleString("tr-TR")} ₺ kasaya çekildi!`);
        helpers.saveGame();
        helpers.updateHUD();
        renderMetropolisModal(data, helpers);
      });

      const cBtn = document.getElementById("m28CourierBtn");
      if (cBtn && v28.couriers.count < 10) {
        cBtn.addEventListener("click", () => {
          helpers.payForBusiness(nextCourierCost, "Yeni 3D Motokurye", () => {
            v28.couriers.count += 1;
            helpers.sfx.carHorn();
            helpers.saveGame();
            helpers.updateHUD();
            renderMetropolisModal(data, helpers);
          });
        });
      }
      const fBtn = document.getElementById("m28FranBtn");
      if (fBtn && v28.franchiseCount < 25 && canFranchise) {
        fBtn.addEventListener("click", () => {
          helpers.payForBusiness(franCost, `${brand} Bayiliği`, () => {
            v28.franchiseCount += 1;
            helpers.sfx.cashRegister();
            helpers.saveGame();
            helpers.updateHUD();
            renderMetropolisModal(data, helpers);
          });
        });
      }
      const crBtn = document.getElementById("m28CruiseBtn");
      if (crBtn) {
        crBtn.addEventListener("click", () => {
          if (!v28.sea.cruiseUnlocked) {
            helpers.payForBusiness(54000, "Dev Kruvaziyer İskelesi", () => {
              v28.sea.cruiseUnlocked = true;
              startCruiseArrival(data, helpers, false);
              helpers.sfx.shipHorn();
              helpers.saveGame();
              helpers.updateHUD();
              renderMetropolisModal(data, helpers);
            });
          } else if (!cruiseShip) {
            startCruiseArrival(data, helpers, false);
            helpers.sfx.shipHorn();
            renderMetropolisModal(data, helpers);
          }
        });
      }
      return;
    }

    // =====================================================================
    // SEKME 4: 🏆 1+10 ŞEHİR HARİTASI, BAŞ MÜDÜRLER, KAYIT & KUPALAR
    // =====================================================================
    const flashHtml = activeFlashQuest
      ? card({
          id: "m28DoFlashBtn",
          emoji: activeFlashQuest.emoji,
          title: `⏱️ Fırsat: ${activeFlashQuest.title} (${Math.ceil(activeFlashQuest.timeLeft)}sn)`,
          gain: `+${activeFlashQuest.reward.toLocaleString("tr-TR")} ₺ Ödül`,
          desc: activeFlashQuest.desc,
          gold: true,
          btnText: `⚡ Değerlendir • ${activeFlashQuest.cost.toLocaleString("tr-TR")} ₺`
        })
      : "";

    const rivalAttackHtml = activeRivalMove
      ? card({
          id: "m28CounterRivalBtn",
          emoji: "🔥",
          title: `${activeRivalMove.boss}: ${activeRivalMove.title}`,
          gain: `+${activeRivalMove.reward.toLocaleString("tr-TR")} ₺ Ciro`,
          desc: activeRivalMove.desc,
          gold: true,
          btnText: `🔥 Karşı Kampanya • ${activeRivalMove.counterCost.toLocaleString("tr-TR")} ₺`
        })
      : "";

    const dirCards = HEAD_DIRECTORS.map((hd) => {
      const st = v28.directors[hd.key] || { lvl: 0, xp: 0 };
      const cost = Math.round(hd.baseCost * Math.pow(1.65, st.lvl));
      return card({
        emoji: hd.emoji,
        title: `${hd.name} ${st.lvl > 0 ? `(Sv.${st.lvl}/5)` : ""}`,
        gain: st.lvl > 0 ? `Sv.${st.lvl} Aktif` : "Baş Müdür",
        desc: hd.superpower,
        done: st.lvl >= 5,
        cls: "m28-dir-btn",
        attrs: `data-dkey="${hd.key}"`,
        btnText: st.lvl === 0 ? `Ata • ${cost.toLocaleString("tr-TR")} ₺` : st.lvl >= 5 ? "UZMAN ✓" : `Eğit • ${cost.toLocaleString("tr-TR")} ₺`
      });
    }).join("");

    const achCards = ACHIEVEMENTS.map((a) => {
      const claimed = !!v28.claimedAchievements[a.id];
      const ready = a.check(data, v28);
      return card({
        emoji: a.icon,
        title: a.title,
        gain: `+${a.reward.toLocaleString("tr-TR")} ₺`,
        sub: `+${a.xp} XP`,
        desc: a.desc,
        done: claimed,
        gold: ready && !claimed,
        disabled: !ready && !claimed,
        cls: "m28-ach-btn",
        attrs: `data-aid="${a.id}"`,
        btnText: claimed ? "ALINDI ✓" : ready ? "🎁 ÖDÜLÜ TAHSİL ET" : "🔒 Henüz Tamamlanmadı"
      });
    }).join("");

    body.innerHTML = `
      ${flashHtml}
      ${rivalAttackHtml}

      <button id="m28JumpWorldMapBtn" class="v32-btn gold" style="margin-bottom:10px; padding:11px; font-size:13.5px;">
        🦅 3B KUŞBAKIŞI İL HARİTASINI AÇ (11 İLÇE) ➔
      </button>

      <div class="v32-sec-hdr">⭐ ÖZEL BAŞ MÜDÜRLER</div>
      ${dirCards}

      <div class="v32-sec-hdr">💾 CİHAZLAR ARASI KAYIT TAŞIMA</div>
      <div class="rep-section" style="border-color:#22c55e; margin-bottom:10px;">
        <p style="font-size:11px; color:#cbd5e1; margin-bottom:6px;">
          Kodu kopyala (<strong>Mac: Cmd+C / Windows: Ctrl+C</strong>) veya diğer cihazdan yapıştır:
        </p>
        <textarea id="m28SaveCodeArea" rows="2" placeholder="Kayıt kodu burada görünür veya buraya yapıştır..."
          style="width:100%; background:#090d1a; color:#fde68a; border:1.5px solid #334155; border-radius:9px; padding:7px; font-size:11px; margin-bottom:6px;"></textarea>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
          <button id="m28ExportSaveBtn" class="sal-btn">📋 Kodu Üret</button>
          <button id="m28ImportSaveBtn" class="sal-btn" style="border-color:#22c55e; color:#86efac;">📥 Kodu Yükle</button>
        </div>
      </div>

      <div class="v32-sec-hdr">🏆 KUPALAR (${Object.keys(v28.claimedAchievements).length}/${ACHIEVEMENTS.length})</div>
      ${achCards}
    `;

    const fqBtn = document.getElementById("m28DoFlashBtn");
    if (fqBtn && activeFlashQuest) {
      fqBtn.addEventListener("click", () => {
        const fq = activeFlashQuest;
        helpers.payForBusiness(fq.cost, fq.title, () => {
          data.cash += fq.reward;
          if (data.daily) data.daily.eventIncome = (data.daily.eventIncome || 0) + (fq.reward - fq.cost);
          if (fq.fillTank && helpers.fillMainTankFull) helpers.fillMainTankFull();
          if (fq.vipRush && helpers.triggerVipRush) helpers.triggerVipRush(fq.vipRush);
          if (fq.rep) data.reputation = Math.min(100, (data.reputation || 50) + fq.rep);
          activeFlashQuest = null;
          helpers.sfx.perfectHit();
          helpers.showToast(`⚡ Fırsat alındı: +${fq.reward.toLocaleString("tr-TR")} ₺!`);
          helpers.saveGame();
          helpers.updateHUD();
          renderMetropolisModal(data, helpers);
        });
      });
    }
    const cntBtn = document.getElementById("m28CounterRivalBtn");
    if (cntBtn && activeRivalMove) {
      cntBtn.addEventListener("click", () => {
        const rm = activeRivalMove;
        helpers.payForBusiness(rm.counterCost, "Rakibe Karşı Kampanya", () => {
          data.cash += rm.reward;
          if (data.daily) data.daily.eventIncome = (data.daily.eventIncome || 0) + (rm.reward - rm.counterCost);
          activeRivalMove = null;
          helpers.sfx.perfectHit();
          helpers.showToast(`🔥 Karşı hamle kazandırdı: +${rm.reward.toLocaleString("tr-TR")} ₺!`);
          helpers.saveGame();
          helpers.updateHUD();
          renderMetropolisModal(data, helpers);
        });
      });
    }

    body.querySelectorAll(".m28-dir-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hd = HEAD_DIRECTORS.find((x) => x.key === btn.dataset.dkey);
        const st = v28.directors[hd.key];
        if (!hd || !st || st.lvl >= 5) return;
        const cost = Math.round(hd.baseCost * Math.pow(1.65, st.lvl));
        helpers.payForBusiness(cost, hd.name, () => {
          st.lvl += 1;
          st.xp = 0;
          helpers.sfx.perfectHit();
          helpers.saveGame();
          helpers.updateHUD();
          renderMetropolisModal(data, helpers);
        });
      });
    });

    document.getElementById("m28JumpWorldMapBtn").addEventListener("click", () => {
      document.getElementById("metropolisModal").classList.add("hidden");
      if (window.Engine3D && window.Engine3D.enterProvinceBirdseyeMode) {
        window.Engine3D.enterProvinceBirdseyeMode();
      } else if (helpers.openWorldCitiesMap) {
        helpers.openWorldCitiesMap();
      }
    });

    document.getElementById("m28ExportSaveBtn").addEventListener("click", () => {
      try {
        if (helpers.saveGame) helpers.saveGame(true);
        const json = JSON.stringify(data);
        const encoded = btoa(unescape(encodeURIComponent(json)));
        const area = document.getElementById("m28SaveCodeArea");
        if (area) {
          area.value = encoded;
          if (area.select) area.select();
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(encoded).catch(() => {});
        }
        helpers.sfx.perfectHit();
        helpers.showToast("📋 Kayıt kodun kutuya hazırlandı!");
      } catch (_) {}
    });

    document.getElementById("m28ImportSaveBtn").addEventListener("click", () => {
      const area = document.getElementById("m28SaveCodeArea");
      const raw = ((area && area.value) || "").trim();
      if (!raw) return helpers.showToast("Önce kayıt kodunu yapıştır!");
      try {
        const parsed = JSON.parse(decodeURIComponent(escape(atob(raw))));
        if (!parsed || typeof parsed.cash !== "number") throw new Error("Invalid");
        if (helpers.applyImportedSave) helpers.applyImportedSave(parsed);
        helpers.sfx.perfectHit();
        helpers.showToast("✅ Kayıt başarıyla yüklendi!");
        renderMetropolisModal(data, helpers);
      } catch (_) {
        helpers.sfx.burnFail();
        helpers.showToast("⚠️ Geçersiz kayıt kodu!");
      }
    });

    body.querySelectorAll(".m28-ach-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = ACHIEVEMENTS.find((x) => x.id === btn.dataset.aid);
        if (!a || v28.claimedAchievements[a.id] || !a.check(data, v28)) return;
        v28.claimedAchievements[a.id] = true;
        data.cash += a.reward;
        if (data.empire && data.empire.v16) data.empire.v16.xp = (data.empire.v16.xp || 0) + a.xp;
        helpers.sfx.stadiumGoal();
        helpers.showToast(`🏆 "${a.title}" kupası alındı: +${a.reward.toLocaleString("tr-TR")} ₺!`);
        helpers.saveGame();
        helpers.updateHUD();
        renderMetropolisModal(data, helpers);
      });
    });
  }

  function get3DRenderState(data) {
    const v28 = ensureV28(data);
    return {
      v28,
      unlockTokens: getAvailableDistrictUnlockTokens(data),
      tram: v28.tram.unlocked ? liveTram : null,
      couriers: liveCouriers,
      rallyCars: liveRallyCars,
      armoredVan,
      cruiseShip,
      fishingBoatsCount: v28.sea.fishingBoats || 0,
      monuments: v28.monuments || {},
      monumentDefs: CIVIC_MONUMENTS,
      isRain: v28.weatherKey === "rain",
      concertActive: concertTimer > 0,
      floats: metroFloats
    };
  }

  return {
    SURROUNDING_CITIES,
    SUBCITY_PLOTS,
    METRO_MEGA_PROJECTS,
    CIVIC_MONUMENTS,
    createDefaultV28,
    mergeV28,
    ensureV28,
    calcSupplyChainSynergies,
    syncCityUnlocks,
    getAvailableDistrictUnlockTokens,
    getMetroMayorStatus,
    getDistrictBuildChoices,
    findDistrictBuildDef,
    getSubCityCompletion,
    getUnlockedSurroundingCount,
    getCompletedSurroundingCount,
    calcMultiCityCycleIncome,
    getGlobalEmpireMult,
    getStationFacilityMult,
    getExtraLandMult,
    getBuildDiscountMult,
    getUtilityDiscountMult,
    onRivalPlotConquered,
    handleDistrictMapTap,
    openSingleDistrictPlotModal,
    refreshCarLot,
    replaceSoldCar,
    updateV28,
    onDayRollover,
    setMetroTab,
    openCityHallModal,
    renderMetropolisModal,
    renderWorldCitiesTab,
    get3DRenderState
  };
})();
