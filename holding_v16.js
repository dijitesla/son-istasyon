// Son İstasyon v16.0 — Holding Ligi & Rakip Patronlar, Günlük Görevler, Büyük Otoyol Günleri,
// Kurumsal Banka & Halka Arz (SONH IPO), Özel Plaka, Lüks Yat & Haritada Uçan Patron Helikopteri!

window.HoldingV16 = (function () {
  // 1) 5 RAKİP HOLDİNG & ALT ŞİRKETLERİ (Yarış, Şirketlerini Tek Tek Satın Al veya Holdingi Devral!)
  const RIVAL_DEFS = [
    {
      key: "anadolu",
      name: "Anadolu Petrol A.Ş.",
      boss: "Hakkı Bey",
      emoji: "⛽",
      startVal: 65000,
      growth: 0.035,
      buyout: 95000,
      cycleIncome: 280,
      cycleSec: 9,
      companies: [
        { id: "anadolu_ist", emoji: "⛽", name: "Anadolu Otoban İstasyonu", price: 28000, cycleIncome: 95 },
        { id: "anadolu_lpg", emoji: "🔵", name: "Anadolu LPG Dolum Tesisi", price: 35000, cycleIncome: 125 },
        { id: "anadolu_tank", emoji: "🚛", name: "Anadolu Tanker Dağıtım", price: 42000, cycleIncome: 160 }
      ]
    },
    {
      key: "kuzey",
      name: "Kuzey Otoyol Grup",
      boss: "Selçuk Bey",
      emoji: "🛣️",
      startVal: 185000,
      growth: 0.04,
      buyout: 260000,
      cycleIncome: 620,
      cycleSec: 9.5,
      companies: [
        { id: "kuzey_dinlenme", emoji: "🍽️", name: "Kuzey Dinlenme Tesisleri", price: 75000, cycleIncome: 240 },
        { id: "kuzey_otopark", emoji: "🅿️", name: "Kuzey Katlı Otopark A.Ş.", price: 90000, cycleIncome: 300 },
        { id: "kuzey_kargo", emoji: "📦", name: "Kuzey Ekspres Kargo", price: 115000, cycleIncome: 390 }
      ]
    },
    {
      key: "yildiz",
      name: "Yıldız AVM & Lojistik",
      boss: "Aysel Hanım",
      emoji: "🏬",
      startVal: 420000,
      growth: 0.045,
      buyout: 600000,
      cycleIncome: 1350,
      cycleSec: 10,
      companies: [
        { id: "yildiz_avm", emoji: "🏬", name: "Yıldız Cadde AVM", price: 175000, cycleIncome: 580 },
        { id: "yildiz_depo", emoji: "🏭", name: "Yıldız Soğuk Hava Deposu", price: 210000, cycleIncome: 720 },
        { id: "yildiz_plaza", emoji: "🏢", name: "Yıldız Ticaret Plazası", price: 260000, cycleIncome: 910 }
      ]
    },
    {
      key: "altinvadi",
      name: "Altın Vadi Turizm",
      boss: "Turgut Bey",
      emoji: "🏨",
      startVal: 860000,
      growth: 0.05,
      buyout: 1200000,
      cycleIncome: 2700,
      cycleSec: 10.5,
      companies: [
        { id: "altin_termal", emoji: "♨️", name: "Altın Vadi Termal Otel", price: 340000, cycleIncome: 1150 },
        { id: "altin_marina", emoji: "⛵", name: "Altın Körfez Marina A.Ş.", price: 440000, cycleIncome: 1520 },
        { id: "altin_resort", emoji: "🏖️", name: "Altın Vadi 5★ Tatil Köyü", price: 520000, cycleIncome: 1850 }
      ]
    },
    {
      key: "marmara",
      name: "Marmara Dev Holding",
      boss: "Cemil Soylu",
      emoji: "👑",
      startVal: 1750000,
      growth: 0.055,
      buyout: 2450000,
      cycleIncome: 5800,
      cycleSec: 11,
      companies: [
        { id: "marmara_enerji", emoji: "⚡", name: "Marmara Güneş & Enerji A.Ş.", price: 680000, cycleIncome: 2400 },
        { id: "marmara_oto", emoji: "🚗", name: "Marmara Otomotiv Fabrikası", price: 850000, cycleIncome: 3100 },
        { id: "marmara_bank", emoji: "🏦", name: "Marmara Yatırım & Finans", price: 1100000, cycleIncome: 4200 }
      ]
    }
  ];

  // 2) PATRON RÜTBELERİ
  const RANKS = [
    { minXp: 0, title: "Çırak Pompacı", icon: "⛽" },
    { minXp: 120, title: "İstasyoncu", icon: "🔧" },
    { minXp: 300, title: "Bölge Esnafı", icon: "🏪" },
    { minXp: 600, title: "Tesis Patronu", icon: "🏨" },
    { minXp: 1100, title: "AVM Yatırımcısı", icon: "🏬" },
    { minXp: 1800, title: "Holding Başkanı", icon: "🏢" },
    { minXp: 2800, title: "Otoyol Baronu", icon: "🚁" },
    { minXp: 4200, title: "Efsane İmparator", icon: "👑" }
  ];

  // 3) BÜYÜK OTOYOL GÜNLERİ (DİNAMİK ETKİNLİK & HAVA DURUMU)
  const SPECIAL_DAYS = [
    {
      key: "normal",
      badge: "☀️ Akıcı Gün",
      title: "☀️ Normal Otoyol Trafiği",
      desc: "Standart dengeli trafik ve kazançlar.",
      incomeMult: 1.0,
      trafficMult: 1.0,
      snow: false,
      confetti: false,
      color: "#38bdf8"
    },
    {
      key: "bayram",
      badge: "🎉 Bayram Akını",
      title: "🎉 Bayram Tatili Akını!",
      desc: "Otoyol dolup taşıyor! Trafik %60 daha hızlı, tüm gelirler +%45!",
      incomeMult: 1.45,
      trafficMult: 1.6,
      snow: false,
      confetti: true,
      color: "#f59e0b"
    },
    {
      key: "snow",
      badge: "❄️ Kar Fırtınası",
      title: "❄️ Yoğun Kar Fırtınası!",
      desc: "Yollar buzlu! Oto Çekici, Mini Motel ve Grand Otel gelirleri +%75, genel gelir +%20!",
      incomeMult: 1.2,
      towMotelMult: 1.75,
      trafficMult: 0.9,
      snow: true,
      confetti: false,
      color: "#93c5fd"
    },
    {
      key: "derby",
      badge: "⚽ Derbi & Konser",
      title: "⚽ Derbi & Konser Gecesi!",
      desc: "Taraftar ve konser kalabalığı akıyor! Otopark, AVM, Restoran ve Stadyum +%60!",
      incomeMult: 1.35,
      trafficMult: 1.4,
      snow: false,
      confetti: true,
      color: "#c084fc"
    },
    {
      key: "vip_summit",
      badge: "🌟 VIP Zirvesi",
      title: "🌟 Bölge Turizm & VIP Zirvesi!",
      desc: "Lüks araçlar ve iş insanları yolda! VIP bahşişleri ve tüm gelirler +%50!",
      incomeMult: 1.5,
      trafficMult: 1.3,
      snow: false,
      confetti: false,
      color: "#facc15"
    }
  ];

  // 4) KURUMSAL KREDİ PAKETLERİ (Mevcut 3 Tutar Korundu + 7 Yeni Esnek Tutar Eklendi!)
  const LOAN_OFFERS = [
    { key: "micro", name: "💵 Esnaf Can Suyu Kredisi", amount: 5000, days: 4, dailyPay: 1400, desc: "Anında 5.000 ₺ nakit • 4 gün x 1.400 ₺ taksit." },
    { key: "kobi", name: "💳 KOBİ Büyüme Kredisi", amount: 15000, days: 5, dailyPay: 3450, desc: "Anında 15.000 ₺ nakit • 5 gün x 3.450 ₺ taksit." },
    { key: "commercial", name: "🏪 Ticari Gelişim Kredisi", amount: 30000, days: 5, dailyPay: 6800, desc: "Anında 30.000 ₺ nakit • 5 gün x 6.800 ₺ taksit." },
    { key: "growth", name: "🏦 Tesis Yatırım Kredisi", amount: 55000, days: 6, dailyPay: 10500, desc: "Anında 55.000 ₺ nakit • 6 gün x 10.500 ₺ taksit." },
    { key: "deed", name: "🏬 AVM & Arsa Tapu Kredisi", amount: 110000, days: 7, dailyPay: 18000, desc: "Anında 110.000 ₺ nakit • 7 gün x 18.000 ₺ taksit." },
    { key: "mega", name: "👑 Holding Mega Kredisi", amount: 220000, days: 8, dailyPay: 31500, desc: "Anında 220.000 ₺ nakit • 8 gün x 31.500 ₺ taksit." },
    { key: "project", name: "🏨 Dev Proje & Otel Kredisi", amount: 500000, days: 9, dailyPay: 64000, desc: "Anında 500.000 ₺ nakit • 9 gün x 64.000 ₺ taksit." },
    { key: "industry", name: "⚓ Liman & Sanayi Kredisi", amount: 1000000, days: 10, dailyPay: 116000, desc: "Anında 1.000.000 ₺ nakit • 10 gün x 116.000 ₺ taksit." },
    { key: "global", name: "✈️ Uluslararası Yatırım Kredisi", amount: 2500000, days: 12, dailyPay: 242000, desc: "Anında 2.500.000 ₺ nakit • 12 gün x 242.000 ₺ taksit." },
    { key: "empire_synd", name: "💎 İmparatorluk Sendikasyon Kredisi", amount: 5000000, days: 14, dailyPay: 415000, desc: "Anında 5.000.000 ₺ nakit • 14 gün x 415.000 ₺ taksit." }
  ];

  // 5) VIP PRESTİJ & HELİKOPTER / YAT / GENEL MERKEZ KATALOĞU (ŞAHSİ CÜZDANDAN!)
  const VIP_ASSETS = [
    { key: "yacht", name: "🛥️ Lüks Motor Yat (28m)", price: 45000, dailyRent: 1850, prestige: 180, repBonus: 10, desc: "Günde +1.850 ₺ VIP charter geliri ve +180 Prestij!" },
    { key: "helicopter", name: "🚁 Patron Helikopteri", price: 85000, dailyRent: 0, prestige: 320, repBonus: 15, desc: "Araziler arası geçişte haritada DÖNEN PERVANELİ helikopterin uçar + geçişte VIP bonusu!" },
    { key: "hq", name: "🏛️ Holding Genel Merkezi", price: 140000, dailyRent: 3200, prestige: 500, repBonus: 20, desc: "Tüm şirket gelirlerine kalıcı +%15 verimlilik ve günde +3.200 ₺ temettü!" }
  ];

  const PLATE_COST = 2500;
  const IPO_MIN_HOLDING_VALUE = 100000;

  // Canlı Görsel Efektler (Kar taneleri, Konfeti ve Uçan Helikopter!)
  const snowFlakes = [];
  const confettiBits = [];
  let heliFly = null; // { x, y, tx, ty, rotor, active }
  const rivalTimers = {};

  function generateDailyQuests(dayNum) {
    const pool = [
      { id: "cars", title: "⛽ 6 araca yakıt doldur", target: 6, reward: 550, xp: 45, kind: "company" },
      { id: "market_or_food", title: "🍽️ Market veya Restoranda 4 satış yap", target: 4, reward: 650, xp: 50, kind: "company" },
      { id: "events", title: "🕵️ 1 özel olayı çöz", target: 1, reward: 800, xp: 60, kind: "company" },
      { id: "stock_trade", title: "📈 Telefondan 1 borsa işlemi yap", target: 1, reward: 450, xp: 50, kind: "personal" },
      { id: "social_post", title: "📸 YolGram'da 1 paylaşım yap", target: 1, reward: 400, xp: 45, kind: "personal" },
      { id: "day_rev", title: "💰 Günlük 4.000 ₺ şirket geliri elde et", target: 4000, reward: 1200, xp: 75, kind: "company" }
    ];
    // Her gün deterministik olmayan 3 farklı görev seç
    const shuffled = pool.slice().sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3).map((q) => Object.assign({}, q, { progress: 0, claimed: false, day: dayNum }));
  }

  function createDefaultV16() {
    const rivals = {};
    RIVAL_DEFS.forEach((r) => {
      const companies = {};
      r.companies.forEach((c) => { companies[c.id] = false; });
      rivals[r.key] = { value: r.startVal, acquired: false, companies };
    });
    return {
      xp: 0,
      rivals,
      quests: generateDailyQuests(1),
      specialDayKey: "normal",
      activeLoan: null, // { key, name, remainingDays, dailyPay }
      ipoLaunched: false,
      ipoStockPrice: 150,
      ipoPrevPrice: 150,
      ipoMyShares: 0,
      customPlate: "",
      vipAssets: { yacht: false, helicopter: false, hq: false },
      dailyStockTrades: 0,
      dailySocialPosts: 0,
      dailyEventsSolved: 0,
      surge1000Applied: false
    };
  }

  function mergeV16(saved) {
    const def = createDefaultV16();
    if (!saved) return def;
    const out = Object.assign(def, saved);
    out.rivals = Object.assign({}, def.rivals);
    RIVAL_DEFS.forEach((r) => {
      const defComp = {};
      r.companies.forEach((c) => { defComp[c.id] = false; });
      if (saved.rivals && saved.rivals[r.key]) {
        const sr = saved.rivals[r.key];
        const mergedComp = Object.assign({}, defComp, sr.companies || {});
        if (sr.acquired) {
          r.companies.forEach((c) => { mergedComp[c.id] = true; });
        }
        const allOwned = r.companies.every((c) => !!mergedComp[c.id]);
        out.rivals[r.key] = Object.assign({ value: r.startVal, acquired: allOwned }, sr, {
          acquired: allOwned || !!sr.acquired,
          companies: mergedComp
        });
      }
    });
    out.vipAssets = Object.assign(def.vipAssets, saved.vipAssets || {});
    if (!Array.isArray(out.quests) || out.quests.length === 0) out.quests = def.quests;
    return out;
  }

  function getRivalOwnedCompanyIncome(rDef, st) {
    if (!st) return 0;
    let total = 0;
    rDef.companies.forEach((c) => {
      if (st.acquired || (st.companies && st.companies[c.id])) {
        total += c.cycleIncome;
      }
    });
    return total;
  }

  function getRivalRemainingBuyout(rDef, st) {
    if (!st || st.acquired) return 0;
    let sum = 0;
    let remCount = 0;
    rDef.companies.forEach((c) => {
      if (!st.companies || !st.companies[c.id]) {
        sum += c.price;
        remCount += 1;
      }
    });
    return remCount > 1 ? Math.round(sum * 0.92) : sum; // Toplu alımda %8 indirim!
  }

  function getSpecialDay(v16) {
    return SPECIAL_DAYS.find((d) => d.key === (v16 && v16.specialDayKey)) || SPECIAL_DAYS[0];
  }

  function getRank(xp) {
    let cur = RANKS[0];
    let next = RANKS[1] || null;
    for (let i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i].minXp) {
        cur = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    return { cur, next };
  }

  function calcPlayerHoldingValue(data) {
    const emp = data.empire;
    const v16 = emp.v16;
    let val = Math.round(data.cash || 0);
    // 1. İstasyon tesis değeri
    val += (data.pumpsUnlocked || 1) * 3200 + (data.pumpSpeedLvl || 1) * 900 + (data.marketLvl || 1) * 800;
    if (data.restaurantUnlocked) val += 4500 * (data.restaurantLvl || 1);
    if (data.evUnlocked) val += 3800 * (data.evLvl || 1);
    if (data.motelUnlocked) val += 6500 * (data.motelLvl || 1);
    if (data.scaleUnlocked) val += 6000 * (data.scaleLvl || 1);
    if (data.lpgUnlocked) val += 5000 * (data.lpgLvl || 1);
    if (data.towUnlocked) val += 5500 * (data.towLvl || 1);
    if (data.busBakeryUnlocked) val += 6000 * (data.busBakeryLvl || 1);
    if (data.carWashUnlocked) val += 2500 * (data.carWashLvl || 1);
    if (data.garageUnlocked) val += 4200 * (data.garageLvl || 1);

    // 2. Arazi (Otopark + AVM + Lojistik & Plaza)
    if (emp.land2Owned) val += 10000;
    if (emp.parkingUnlocked) val += 8000 * (emp.parkingCapLvl || 1);
    if (emp.mallUnlocked) {
      val += 15000;
      Object.values(emp.mallShops || {}).forEach((sh) => {
        if (sh.owned) val += 6000 * (sh.lvl || 1);
      });
    }
    if (emp.sideLevels) {
      val += (emp.sideLevels.logistics || 0) * 6500;
      val += (emp.sideLevels.office || 0) * 14000;
    }

    // 3. Arazi
    if (emp.land3 && emp.land3.owned) {
      val += 25000;
      if (emp.land3.themeUnlocked) val += 18000 * (emp.land3.themeLvl || 1);
      if (emp.land3.refineryUnlocked) val += 35000;
      val += (emp.land3.fleetCount || 0) * 9500;
      if (emp.land3.resortUnlocked) val += 22000;
    }

    // 4.–10. Araziler
    if (emp.extraLands) {
      Object.values(emp.extraLands).forEach((pl) => {
        if (pl && pl.owned) val += 45000;
        if (pl && pl.projectKey) val += 60000 * (pl.floorsLvl || 1);
      });
    }

    // v24 Şehir Bölgeleri (Liman, Taksi Filosu, Futbol Kulübü & Malikane)
    if (emp.v24) {
      const v24 = emp.v24;
      if (v24.port && v24.port.unlocked) {
        val += 42000 + (v24.port.craneLvl || 1) * 16000 + (v24.port.roroUnlocked ? 35000 : 0);
      }
      if (v24.taxi && v24.taxi.unlocked) {
        val += 9500 + (v24.taxi.fleetCount || 1) * 7500 + (v24.taxi.dispatchLvl || 1) * 5000;
      }
      if (v24.club && v24.club.founded) {
        const trCount = Object.values(v24.club.transfers || {}).filter(Boolean).length;
        val += 36000 + trCount * 28000;
      }
      if (v24.mansion) {
        if (v24.mansion.infinityPool) val += 18000;
        if (v24.mansion.securityTeam) val += 14000;
        if (v24.mansion.vipGuesthouse) val += 32000;
      }
    }

    // VIP Holding Varlıkları (Yat, Helikopter, Merkez Kule)
    VIP_ASSETS.forEach((a) => {
      if (v16.vipAssets && v16.vipAssets[a.key]) val += a.price || 0;
    });

    // v28 Büyükşehir, Vadeli Kasa, Tramvay, Bayilikler, Eserler ve 10 Çevre Şehir Yatırımları
    if (emp.v28) {
      const v28 = emp.v28;
      val += Math.round(v28.vaultBalance || 0);
      if (v28.tram && v28.tram.unlocked) val += 24000 * (v28.tram.lvl || 1);
      val += ((v28.couriers && v28.couriers.count) || 0) * 5500;
      val += (v28.franchiseCount || 0) * 32000;
      if (v28.sea && v28.sea.cruiseUnlocked) val += 54000;
      if (v28.monuments) {
        Object.values(v28.monuments).forEach((b) => { if (b) val += 85000; });
      }
      if (v28.surroundingCities) {
        Object.values(v28.surroundingCities).forEach((sc) => {
          if (sc && sc.unlocked && Array.isArray(sc.plots)) {
            sc.plots.forEach((p) => {
              if (p.owned) val += 120000;
              if (p.builtKey) val += 90000 * (p.lvl || 1);
            });
          }
        });
      }
    }
    if (emp.v29) {
      const v29 = emp.v29;
      if (v29.jewelry && v29.jewelry.unlocked) {
        val += 19500 + (v29.jewelry.goldGrams || 0) * (v29.jewelry.goldPrice || 2850) + Math.round((v29.jewelry.fxUnits || 0) * (v29.jewelry.fxPrice || 36));
      }
      if (v29.playerBank && v29.playerBank.unlocked) val += 85000;
      if (v29.municipal) {
        if (v29.municipal.cableCarUnlocked) val += 95000;
        if (v29.municipal.bayBridgeUnlocked) val += 185000;
      }
    }

    // Devralınan rakip şirketleri
    RIVAL_DEFS.forEach((r) => {
      const st = v16.rivals[r.key];
      if (!st) return;
      r.companies.forEach((c) => {
        if (st.acquired || (st.companies && st.companies[c.id])) {
          val += c.price;
        }
      });
    });

    // Şahsi servet katkısı
    if (window.EmpireSystem) {
      val += Math.round(window.EmpireSystem.calcTotalPersonalWealth(emp) * 0.5);
    }
    return Math.round(val);
  }

  function calcVipDailyRent(v16) {
    let rent = 0;
    VIP_ASSETS.forEach((a) => {
      if (v16.vipAssets[a.key] && a.dailyRent) rent += a.dailyRent;
    });
    if (v16.ipoLaunched) {
      // Kendi holdinginden günlük temettü!
      rent += Math.round(v16.ipoStockPrice * 3.5);
    }
    return rent;
  }

  function calcVipPrestige(v16) {
    let p = v16.customPlate ? 35 : 0;
    VIP_ASSETS.forEach((a) => {
      if (v16.vipAssets[a.key]) p += a.prestige;
    });
    return p;
  }

  function triggerHelicopterFlight(helpers) {
    heliFly = { x: -40, y: 120 + Math.random() * 160, vx: 210, vy: 55, rotor: 0, active: true };
    if (helpers && helpers.onHeliBonus) helpers.onHeliBonus();
  }

  function recordQuestAction(data, actionType) {
    const v16 = data.empire && data.empire.v16;
    if (!v16) return;
    if (actionType === "stock") v16.dailyStockTrades = (v16.dailyStockTrades || 0) + 1;
    if (actionType === "social") v16.dailySocialPosts = (v16.dailySocialPosts || 0) + 1;
    if (actionType === "event") v16.dailyEventsSolved = (v16.dailyEventsSolved || 0) + 1;
    syncQuestProgress(data);
  }

  function syncQuestProgress(data) {
    const v16 = data.empire && data.empire.v16;
    if (!v16 || !v16.quests) return;
    const d = data.daily || {};
    const extTotal = d.extraLandIncomes
      ? Object.values(d.extraLandIncomes).reduce((s, v) => s + (v || 0), 0)
      : 0;
    const totalRev =
      (d.fuelIncome || 0) +
      (d.lpgIncome || 0) +
      (d.evIncome || 0) +
      (d.towIncome || 0) +
      (d.busBakeryIncome || 0) +
      (d.marketIncome || 0) +
      (d.restaurantIncome || 0) +
      (d.motelIncome || 0) +
      (d.scaleIncome || 0) +
      (d.serviceIncome || 0) +
      (d.parkingIncome || 0) +
      (d.land2Income || 0) +
      (d.land3ThemeIncome || 0) +
      (d.land3RefineryIncome || 0) +
      (d.land3FleetIncome || 0) +
      (d.land3ResortIncome || 0) +
      (d.eventIncome || 0) +
      (d.tenderIncome || 0) +
      (d.emergencyIncome || 0) +
      (d.taxiIncome || 0) +
      (d.portIncome || 0) +
      (d.clubIncome || 0) +
      (d.tramIncome || 0) +
      (d.courierIncome || 0) +
      (d.franchiseIncome || 0) +
      (d.carFlipIncome || 0) +
      (d.multiCityIncome || 0) +
      (d.realCityIncome || 0) +
      (d.municipalIncome || 0) +
      extTotal +
      (d.rivalIncome || 0);

    v16.quests.forEach((q) => {
      if (q.id === "cars") q.progress = d.carsServed || 0;
      else if (q.id === "market_or_food") q.progress = (d.dishesServed || 0) + (d.marketServed || 0);
      else if (q.id === "events") q.progress = v16.dailyEventsSolved || 0;
      else if (q.id === "stock_trade") q.progress = v16.dailyStockTrades || 0;
      else if (q.id === "social_post") q.progress = v16.dailySocialPosts || 0;
      else if (q.id === "day_rev") q.progress = Math.round(totalRev);
    });
  }

  function hasClaimableQuest(data) {
    const v16 = data.empire && data.empire.v16;
    if (!v16 || !v16.quests) return false;
    syncQuestProgress(data);
    return v16.quests.some((q) => !q.claimed && q.progress >= q.target);
  }

  // Her Gün Sonunda Çalışır: Kredi taksiti, Rakiplerin büyümesi, Yeni Otoyol Günü, Yeni Görevler, IPO Hisse Güncellemesi!
  function onDayRollover(data) {
    const v16 = data.empire.v16;
    const summary = { loanPaid: 0, ipoDividend: 0, vipRent: 0, newSpecialDay: null };

    // 1. Kredi Taksiti
    if (v16.activeLoan && v16.activeLoan.remainingDays > 0) {
      const pay = Math.min(Math.floor(data.cash), v16.activeLoan.dailyPay);
      data.cash -= pay;
      summary.loanPaid = pay;
      v16.activeLoan.remainingDays -= 1;
      if (v16.activeLoan.remainingDays <= 0) {
        v16.activeLoan = null;
      }
    }

    // 2. VIP Yat / Genel Merkez & IPO Temettü özeti (calcDailyRent zaten şahsi cüzdana yatırır, çifte ödeme yok!)
    summary.vipRent = calcVipDailyRent(v16);

    // 3. Rakipler büyür (devralınmamış olanlar)
    RIVAL_DEFS.forEach((r) => {
      const st = v16.rivals[r.key];
      if (st && !st.acquired) {
        st.value = Math.round(st.value * (1 + r.growth * (0.7 + Math.random() * 0.6)));
      }
    });

    // 4. Kendi Holding Hissemiz (SONH) gerçek holding değerimize göre değerlenir!
    if (v16.ipoLaunched) {
      v16.ipoPrevPrice = v16.ipoStockPrice;
      const hv = calcPlayerHoldingValue(data);
      const targetPrice = Math.max(80, Math.round(hv / 1200));
      v16.ipoStockPrice = Math.max(60, Math.round(v16.ipoStockPrice * 0.65 + targetPrice * 0.35 + (Math.random() - 0.42) * 18));
    }

    // 5. Yeni Büyük Otoyol Günü Seç (Her 2 günde 1 kesin özel gün şansı yüksek!)
    const specialRoll = Math.random();
    if (specialRoll < 0.32) v16.specialDayKey = "normal";
    else if (specialRoll < 0.5) v16.specialDayKey = "bayram";
    else if (specialRoll < 0.68) v16.specialDayKey = "snow";
    else if (specialRoll < 0.85) v16.specialDayKey = "derby";
    else v16.specialDayKey = "vip_summit";
    summary.newSpecialDay = getSpecialDay(v16);

    // 6. Yeni Günlük Görevler
    v16.dailyStockTrades = 0;
    v16.dailySocialPosts = 0;
    v16.dailyEventsSolved = 0;
    v16.quests = generateDailyQuests(data.dayNumber + 1);

    return summary;
  }

  // Canlı 60 FPS Güncelleme (Devralınan rakiplerin pasif geliri + Kar/Konfeti + Helikopter uçuşu!)
  function updateV16(dt, data) {
    const v16 = data.empire && data.empire.v16;
    if (!v16) return;

    const sd = getSpecialDay(v16);
    const hqMult = v16.vipAssets.hq ? 1.15 : 1.0;

    // Devralınan Rakip Holding Şirketlerinden Sürekli Pasif Gelir
    RIVAL_DEFS.forEach((r) => {
      const st = v16.rivals[r.key];
      const baseInc = getRivalOwnedCompanyIncome(r, st);
      if (baseInc > 0) {
        rivalTimers[r.key] = (rivalTimers[r.key] || 0) + dt;
        if (rivalTimers[r.key] >= r.cycleSec) {
          rivalTimers[r.key] -= r.cycleSec;
          const earn = Math.round(baseInc * sd.incomeMult * hqMult);
          data.cash += earn;
          if (data.daily) data.daily.rivalIncome = (data.daily.rivalIncome || 0) + earn;
        }
      }
    });

    // Kar Fırtınası Animasyonu
    if (sd.snow) {
      if (snowFlakes.length < 48 && Math.random() < dt * 28) {
        snowFlakes.push({ x: Math.random() * 480, y: -6, r: 1.5 + Math.random() * 2.5, vy: 45 + Math.random() * 35, vx: -15 + Math.random() * 12 });
      }
      snowFlakes.forEach((f) => {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
      });
      for (let i = snowFlakes.length - 1; i >= 0; i--) {
        if (snowFlakes[i].y > 630) snowFlakes.splice(i, 1);
      }
    } else if (snowFlakes.length > 0) {
      snowFlakes.length = 0;
    }

    // Bayram / Derbi Konfetisi
    if (sd.confetti) {
      if (confettiBits.length < 22 && Math.random() < dt * 9) {
        confettiBits.push({
          x: Math.random() * 480,
          y: -6,
          vy: 38 + Math.random() * 28,
          col: ["#facc15", "#f472b6", "#38bdf8", "#4ade80", "#fb923c"][Math.floor(Math.random() * 5)],
          rot: Math.random() * 6
        });
      }
      confettiBits.forEach((c) => {
        c.y += c.vy * dt;
        c.rot += 4 * dt;
      });
      for (let i = confettiBits.length - 1; i >= 0; i--) {
        if (confettiBits[i].y > 630) confettiBits.splice(i, 1);
      }
    } else if (confettiBits.length > 0) {
      confettiBits.length = 0;
    }

    // Uçan Patron Helikopteri
    if (heliFly && heliFly.active) {
      heliFly.x += heliFly.vx * dt;
      heliFly.y += heliFly.vy * dt;
      heliFly.rotor += 26 * dt;
      if (heliFly.x > 540 || heliFly.y > 660) heliFly = null;
    }
  }

  // Harita Üstü Atmosfer & Helikopter Çizimi
  function renderV16Overlay(ctx, W, H, data) {
    const v16 = data.empire && data.empire.v16;
    if (!v16) return;
    const sd = getSpecialDay(v16);

    // Kar Taneleri
    if (sd.snow) {
      ctx.save();
      ctx.fillStyle = "rgba(224, 242, 254, 0.78)";
      snowFlakes.forEach((f) => {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // Bayram / Konser Konfetisi
    if (sd.confetti) {
      ctx.save();
      confettiBits.forEach((c) => {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.col;
        ctx.fillRect(-3, -1.5, 6, 3);
        ctx.restore();
      });
      ctx.restore();
    }

    // Dönen Pervaneli Patron Helikopteri!
    if (heliFly && heliFly.active) {
      ctx.save();
      // Zemindeki gölge
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.ellipse(heliFly.x + 16, heliFly.y + 38, 22, 10, 0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(heliFly.x, heliFly.y);
      ctx.rotate(0.25);

      // Kuyruk
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-34, -3, 24, 6);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(-36, -8, 4, 14);

      // Gövde
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Kokpit Camı
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.ellipse(8, 0, 7, 6.5, 0, -Math.PI / 2, Math.PI / 2);
      ctx.fill();

      // Dönen Ana Pervane
      ctx.strokeStyle = "rgba(241, 245, 249, 0.85)";
      ctx.lineWidth = 2.6;
      for (let k = 0; k < 2; k++) {
        const a = heliFly.rotor + k * (Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * -32, Math.sin(a) * -32);
        ctx.lineTo(Math.cos(a) * 32, Math.sin(a) * 32);
        ctx.stroke();
      }
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // =========================================================================
  // 🏆 HOLDİNG LİGİ, GÖREVLER, BANKA/IPO & VIP GARAGE MODALI
  // =========================================================================
  let currentHubTab = "league"; // "league" | "quests" | "bank" | "vip"
  let expandedRivalKey = "anadolu";

  function setHubTab(tab) {
    currentHubTab = tab;
  }

  function renderHubModal(data, helpers) {
    const v16 = data.empire.v16;
    const body = document.getElementById("holdingHubBody");
    const rankBadge = document.getElementById("holdingRankBadge");
    if (!body) return;

    syncQuestProgress(data);
    const rk = getRank(v16.xp);
    if (rankBadge) rankBadge.textContent = `${rk.cur.icon} ${rk.cur.title} (${v16.xp} XP)`;

    document.querySelectorAll(".hub-tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.hub === currentHubTab);
    });

    // 1) HOLDİNG LİGİ & RAKİP PATRONLARIN ŞİRKETLERİNİ SATIN ALMA
    if (currentHubTab === "league") {
      const myVal = calcPlayerHoldingValue(data);
      const customBrand = (data.empire && data.empire.v23 && data.empire.v23.brandName) || "ŞEHİR PATRONU";
      const board = [
        { key: "player", name: `🏆 ${customBrand} HOLDİNG${v16.customPlate ? ` [${v16.customPlate}]` : ""}`, boss: "SEN (Patron)", emoji: "⭐", value: myVal, isPlayer: true }
      ];
      RIVAL_DEFS.forEach((r) => {
        const st = v16.rivals[r.key];
        const ownedCount = r.companies.filter((c) => st.acquired || (st.companies && st.companies[c.id])).length;
        const ownedIncome = getRivalOwnedCompanyIncome(r, st);
        const remBuyout = getRivalRemainingBuyout(r, st);
        board.push({
          key: r.key,
          def: r,
          st,
          name: r.name,
          boss: r.boss,
          emoji: r.emoji,
          value: st.acquired ? 0 : st.value,
          acquired: st.acquired,
          ownedCount,
          totalCount: r.companies.length,
          ownedIncome,
          remBuyout
        });
      });
      board.sort((a, b) => b.value - a.value);
      const myPos = board.findIndex((x) => x.isPlayer) + 1;

      const sd = getSpecialDay(v16);
      const M28 = window.MetropolisV28;
      const R29 = window.RealCityV29;
      const alerts = M28 && M28.getActiveAlerts ? M28.getActiveAlerts() : {};
      const rivalAttackHtml =
        alerts.activeRivalMove && R29 && R29.uiCard
          ? R29.uiCard({
              id: "v16CounterRivalBtn",
              emoji: "🔥",
              title: `${alerts.activeRivalMove.boss}: ${alerts.activeRivalMove.title}`,
              gain: `+${alerts.activeRivalMove.reward.toLocaleString("tr-TR")} ₺ Ciro`,
              desc: alerts.activeRivalMove.desc,
              gold: true,
              btnText: `🔥 Karşı Kampanya Başlat • ${alerts.activeRivalMove.counterCost.toLocaleString("tr-TR")} ₺`
            })
          : "";
      let html = `
        ${rivalAttackHtml}
        <div class="rep-section" style="margin-bottom:8px; border-color:${sd.color};">
          <div style="font-weight:900; color:${sd.color}; font-size:13.5px;">${sd.title}</div>
          <div style="font-size:12px; color:#cbd5e1; margin-top:2px;">${sd.desc}</div>
        </div>
        <div class="rep-section" style="margin-bottom:8px; text-align:center;">
          <div style="font-size:13px; color:#fde047; font-weight:900;">Bölge Holding Sıralaman: #${myPos} / ${board.length}</div>
          <div style="font-size:17px; color:#4ade80; font-weight:900; margin-top:2px;">Holding Değerin: ${myVal.toLocaleString("tr-TR")} ₺</div>
          <div style="font-size:11.5px; color:#93c5fd; margin-top:2px;">Rakiplerin alt şirketlerini tek tek satın alıp kendi holdingine kat!</div>
        </div>
      `;

      board.forEach((row, idx) => {
        if (row.isPlayer) {
          html += `
            <div class="upgrade-card" style="border-color:#facc15; background:#1e293b;">
              <div class="up-info">
                <h3>#${idx + 1} ${row.name}</h3>
                <p>Patron: <strong>${row.boss}</strong> • Değer: <strong style="color:#4ade80;">${row.value.toLocaleString("tr-TR")} ₺</strong></p>
              </div>
              <span class="shift-pill" style="color:#fde047;">SEN</span>
            </div>
          `;
        } else {
          const isOpen = expandedRivalKey === row.key;
          let subHtml = "";
          if (isOpen) {
            const compCards = row.def.companies
              .map((c) => {
                const isBought = row.acquired || (row.st.companies && row.st.companies[c.id]);
                return `
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; background:#090d1a; border:1px solid ${isBought ? "#22c55e" : "#334155"}; border-radius:10px; padding:8px 10px; margin-top:6px;">
                    <div style="flex:1; min-width:0;">
                      <div style="font-size:12.5px; font-weight:900; color:${isBought ? "#86efac" : "#f8fafc"}; overflow-wrap:break-word;">${c.emoji} ${c.name}</div>
                      <div style="font-size:11px; color:#94a3b8;">Pasif Gelir: <strong style="color:#4ade80;">+${c.cycleIncome.toLocaleString("tr-TR")} ₺</strong> / döngü</div>
                    </div>
                    <button class="up-buy-btn rival-comp-btn" data-rkey="${row.key}" data-cid="${c.id}" style="padding:6px 10px; font-size:11.5px; min-height:32px; white-space:nowrap;" ${isBought ? "disabled" : ""}>
                      ${isBought ? "BİZİM ✓" : `Al ${Math.round(c.price / 1000)}B₺`}
                    </button>
                  </div>
                `;
              })
              .join("");

            const bulkBtn = !row.acquired && row.ownedCount < row.totalCount - 1
              ? `<button class="primary-btn rival-buy-all-btn" data-rkey="${row.key}" style="margin-top:8px; padding:8px; font-size:12.5px; background:linear-gradient(180deg,#d97706,#92400e);">👑 Kalan Tüm Şirketleri Toplu Devral (${row.remBuyout.toLocaleString("tr-TR")} ₺ • %8 İnd.)</button>`
              : "";

            subHtml = `<div style="margin-top:8px; padding-top:6px; border-top:1px dashed #334155;">${compCards}${bulkBtn}</div>`;
          }

          html += `
            <div class="upgrade-card" style="border-color:${row.acquired ? "#22c55e" : isOpen ? "#38bdf8" : "#334155"};">
              <div class="up-info">
                <h3>#${idx + 1} ${row.emoji} ${row.name} ${row.acquired ? "👑" : ""}</h3>
                <p>Patron: <strong>${row.boss}</strong> • Kalan Değer: ${row.value.toLocaleString("tr-TR")} ₺<br/>
                <span style="color:${row.ownedCount > 0 ? "#4ade80" : "#cbd5e1"}; font-weight:800;">
                  🏢 Şirketleri: ${row.ownedCount}/${row.totalCount} Bizde ${row.ownedIncome > 0 ? `(+${row.ownedIncome.toLocaleString("tr-TR")}₺ pasif gelir!)` : ""}
                </span></p>
              </div>
              <button class="up-buy-btn rival-toggle-btn" data-rkey="${row.key}">
                ${isOpen ? "Şirketleri Gizle ▲" : row.acquired ? "✓ TAMAMI BİZDE" : `🏢 Alt Şirketleri Gör (${row.totalCount}) ▼`}
              </button>
              ${subHtml}
            </div>
          `;
        }
      });

      body.innerHTML = html;

      const cntRivBtn = document.getElementById("v16CounterRivalBtn");
      if (cntRivBtn && M28 && M28.resolveRivalMove) {
        cntRivBtn.addEventListener("click", () => {
          M28.resolveRivalMove(data, helpers, () => renderHubModal(data, helpers));
        });
      }

      body.querySelectorAll(".rival-toggle-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const rkKey = btn.dataset.rkey;
          expandedRivalKey = expandedRivalKey === rkKey ? null : rkKey;
          helpers.sfx.tap();
          renderHubModal(data, helpers);
        });
      });

      body.querySelectorAll(".rival-comp-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const rDef = RIVAL_DEFS.find((x) => x.key === btn.dataset.rkey);
          if (!rDef) return;
          const cDef = rDef.companies.find((x) => x.id === btn.dataset.cid);
          const st = v16.rivals[rDef.key];
          if (!cDef || !st || st.acquired || (st.companies && st.companies[cDef.id])) return;

          const finishCompanyBuy = () => {
            if (!st.companies) st.companies = {};
            st.companies[cDef.id] = true;
            st.value = Math.max(0, Math.round(st.value - cDef.price * 0.72));
            v16.xp += 65;
            const allNow = rDef.companies.every((x) => !!st.companies[x.id]);
            if (allNow) {
              st.acquired = true;
              st.value = 0;
              v16.xp += 180;
              helpers.showToast(`👑 ${rDef.name} şirketlerinin tamamını satın aldın! (+180 XP Devralma Bonusu!)`);
            } else {
              helpers.showToast(`🏢 ${cDef.name} artık senin holdinginde! (+${cDef.cycleIncome}₺ pasif gelir)`);
            }
            helpers.sfx.perfectHit();
            helpers.saveGame();
            helpers.updateHUD();
            renderHubModal(data, helpers);
          };

          if (helpers.payForBusiness) {
            helpers.payForBusiness(cDef.price, `${cDef.name} Satın Alma`, finishCompanyBuy);
          } else {
            if (data.cash < cDef.price) {
              helpers.sfx.burnFail();
              return helpers.showToast(`${cDef.name} için ${cDef.price.toLocaleString("tr-TR")} ₺ gerekli!`);
            }
            data.cash -= cDef.price;
            finishCompanyBuy();
          }
        });
      });

      body.querySelectorAll(".rival-buy-all-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const rDef = RIVAL_DEFS.find((x) => x.key === btn.dataset.rkey);
          const st = rDef && v16.rivals[rDef.key];
          if (!rDef || !st || st.acquired) return;
          const remCost = getRivalRemainingBuyout(rDef, st);
          const finishBuyout = () => {
            if (!st.companies) st.companies = {};
            rDef.companies.forEach((c) => { st.companies[c.id] = true; });
            st.acquired = true;
            st.value = 0;
            v16.xp += 220;
            helpers.sfx.perfectHit();
            helpers.showToast(`🏆 ${rDef.name} tamamen holdingine katıldı! (+${getRivalOwnedCompanyIncome(rDef, st)}₺ pasif gelir!)`);
            helpers.saveGame();
            helpers.updateHUD();
            renderHubModal(data, helpers);
          };
          if (helpers.payForBusiness) {
            helpers.payForBusiness(remCost, `${rDef.name} Komple Devralma`, finishBuyout);
          } else {
            if (data.cash < remCost) {
              helpers.sfx.burnFail();
              return helpers.showToast(`Devralmak için ${remCost.toLocaleString("tr-TR")} ₺ gerekli!`);
            }
            data.cash -= remCost;
            finishBuyout();
          }
        });
      });
      return;
    }

    // Eski "bank" sekmesi çağrılırsa doğrudan yeni Banka Merkezine yönlendir veya Yönetim sekmesini aç
    if (currentHubTab === "bank") {
      currentHubTab = "board";
      document.querySelectorAll(".hub-tab-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.hub === currentHubTab);
      });
    }

    // 2) 👔 YÖNETİM KURULU, BAŞ MÜDÜRLER & ÜLKE ÇAPI BAYİLİK (FRANCHISE)
    if (currentHubTab === "board") {
      const R29 = window.RealCityV29;
      const M28 = window.MetropolisV28;
      const v29 = R29 ? R29.ensureV29(data) : { board: {} };
      const v28 = M28 ? M28.ensureV28(data) : { directors: {}, franchiseCount: 0 };
      const brand = (data.empire && data.empire.v23 && data.empire.v23.brandName) || "ŞEHİR PATRONU";
      const card =
        R29 && R29.uiCard
          ? R29.uiCard
          : (o) =>
              `<div class="upgrade-card"><div class="up-info"><h3>${o.emoji || ""} ${o.title}</h3><p>${o.gain || ""} ${o.desc || ""}</p></div><button ${o.id ? `id="${o.id}"` : ""} class="up-buy-btn ${o.cls || ""}" ${o.attrs || ""} ${o.disabled || o.done ? "disabled" : ""}>${o.btnText}</button></div>`;

      const boardDefs = (R29 && R29.BOARD_MEMBERS) || [];
      const dirDefs = (M28 && M28.HEAD_DIRECTORS) || [];
      const franCost = Math.round(28000 * Math.pow(1.26, v28.franchiseCount || 0));
      const canFranchise = (data.reputation || 50) >= 55;

      const boardCards = boardDefs
        .map((bm) => {
          const hired = !!(v29.board && v29.board[bm.key]);
          return card({
            emoji: bm.emoji,
            title: bm.name,
            gain: hired ? "Kurulda Görevde ✓" : "Kalıcı Holding Avantajı",
            desc: bm.desc,
            done: hired,
            cls: "v16-board-btn",
            attrs: `data-bkey="${bm.key}"`,
            btnText: hired ? "KURULDA ✓" : `Atama Yap • ${bm.cost.toLocaleString("tr-TR")} ₺`
          });
        })
        .join("");

      const dirCards = dirDefs
        .map((hd) => {
          const st = (v28.directors && v28.directors[hd.key]) || { lvl: 0, xp: 0 };
          const cost = Math.round(hd.baseCost * Math.pow(1.65, st.lvl));
          return card({
            emoji: hd.emoji,
            title: `${hd.name} ${st.lvl > 0 ? `(Sv.${st.lvl}/5)` : ""}`,
            gain: st.lvl > 0 ? `Sv.${st.lvl} Aktif` : "Özel Baş Müdür",
            desc: hd.superpower,
            done: st.lvl >= 5,
            cls: "v16-dir-btn",
            attrs: `data-dkey="${hd.key}"`,
            btnText: st.lvl === 0 ? `Ata • ${cost.toLocaleString("tr-TR")} ₺` : st.lvl >= 5 ? "UZMAN ✓" : `Eğit • ${cost.toLocaleString("tr-TR")} ₺`
          });
        })
        .join("");

      body.innerHTML = `
        <div class="v32-sec-hdr">👔 HOLDİNG YÖNETİM KURULU</div>
        ${boardCards}

        <div class="v32-sec-hdr">⭐ SAHA BAŞ MÜDÜRLERİ &amp; KOORDİNATÖRLER</div>
        ${dirCards}

        <div class="v32-sec-hdr">⛽ ÜLKE ÇAPI İSTASYON BAYİLİĞİ (FRANCHISE)</div>
        ${card({
          id: "v16FranBtn",
          emoji: "⛽",
          title: `"${brand}" Ülke Çapı Bayilik (${v28.franchiseCount || 0}/25 Şube)`,
          gain: "Düzenli İsim Hakkı (Royalty) Geliri",
          desc: "Ülkenin dört bir yanında senin markanla çalışan istasyon şubeleri açar.",
          done: (v28.franchiseCount || 0) >= 25,
          disabled: !canFranchise,
          btnText:
            (v28.franchiseCount || 0) >= 25
              ? "25 ŞUBE TAMAM ✓"
              : !canFranchise
              ? "🔒 İtibar 55 Gerekli"
              : `Yeni Bayilik Ver • ${franCost.toLocaleString("tr-TR")} ₺`
        })}
      `;

      body.querySelectorAll(".v16-board-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const bm = boardDefs.find((x) => x.key === btn.dataset.bkey);
          if (!bm || v29.board[bm.key]) return;
          helpers.payForBusiness(bm.cost, bm.name, () => {
            v29.board[bm.key] = true;
            helpers.sfx.perfectHit();
            helpers.showToast(`👔 ${bm.name} Yönetim Kuruluna katıldı!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderHubModal(data, helpers);
          });
        });
      });

      body.querySelectorAll(".v16-dir-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const hd = dirDefs.find((x) => x.key === btn.dataset.dkey);
          const st = v28.directors && v28.directors[hd.key];
          if (!hd || !st || st.lvl >= 5) return;
          const cost = Math.round(hd.baseCost * Math.pow(1.65, st.lvl));
          helpers.payForBusiness(cost, hd.name, () => {
            st.lvl += 1;
            st.xp = 0;
            helpers.sfx.perfectHit();
            helpers.showToast(`⭐ ${hd.name} Sv.${st.lvl} oldu!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderHubModal(data, helpers);
          });
        });
      });

      const fBtn = document.getElementById("v16FranBtn");
      if (fBtn && (v28.franchiseCount || 0) < 25 && canFranchise) {
        fBtn.addEventListener("click", () => {
          helpers.payForBusiness(franCost, `${brand} Bayiliği`, () => {
            v28.franchiseCount = (v28.franchiseCount || 0) + 1;
            helpers.sfx.cashRegister();
            helpers.showToast(`⛽ ${v28.franchiseCount}. "${brand}" bayiliği imzalandı!`);
            helpers.saveGame();
            helpers.updateHUD();
            renderHubModal(data, helpers);
          });
        });
      }
      return;
    }

    // 3) 🎯 GÜNLÜK GÖREVLER, FIRSAT GÖREVLERİ & 🏆 12 ÖDÜLLÜ KUPA VİTRİNİ
    if (currentHubTab === "quests") {
      const M28 = window.MetropolisV28;
      const R29 = window.RealCityV29;
      const v28 = M28 ? M28.ensureV28(data) : { claimedAchievements: {} };
      const achList = (M28 && M28.ACHIEVEMENTS) || [];
      const alerts = M28 && M28.getActiveAlerts ? M28.getActiveAlerts() : {};
      const card =
        R29 && R29.uiCard
          ? R29.uiCard
          : (o) =>
              `<div class="upgrade-card"><div class="up-info"><h3>${o.emoji || ""} ${o.title}</h3><p>${o.gain || ""} ${o.desc || ""}</p></div><button ${o.id ? `id="${o.id}"` : ""} class="up-buy-btn ${o.cls || ""}" ${o.attrs || ""} ${o.disabled || o.done ? "disabled" : ""}>${o.btnText}</button></div>`;

      const flashHtml = alerts.activeFlashQuest
        ? card({
            id: "v16DoFlashBtn",
            emoji: alerts.activeFlashQuest.emoji,
            title: `⏱️ Süreli Fırsat: ${alerts.activeFlashQuest.title} (${Math.ceil(alerts.activeFlashQuest.timeLeft)}sn)`,
            gain: `+${alerts.activeFlashQuest.reward.toLocaleString("tr-TR")} ₺ Ödül`,
            desc: alerts.activeFlashQuest.desc,
            gold: true,
            btnText: `⚡ Fırsatı Değerlendir • ${alerts.activeFlashQuest.cost.toLocaleString("tr-TR")} ₺`
          })
        : "";

      const nextTxt = rk.next ? `Sonraki Rütbe: ${rk.next.icon} ${rk.next.title} (${rk.next.minXp} XP)` : "👑 Zirvedesin: Efsane İmparator!";
      let html = `
        <div class="rep-section" style="margin-bottom:9px; border-color:#facc15;">
          <h4>${rk.cur.icon} PATRON RÜTBEN: ${rk.cur.title} (${v16.xp} XP)</h4>
          <div style="font-size:12px; color:#cbd5e1;">${nextTxt}</div>
        </div>
        ${flashHtml}
        <div class="v32-sec-hdr">🎯 GÜNLÜK GÖREVLER</div>
      `;

      v16.quests.forEach((q, idx) => {
        const done = q.progress >= q.target;
        const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
        html += `
          <div class="upgrade-card" style="${done && !q.claimed ? "border-color:#22c55e;" : ""}">
            <div class="up-info" style="flex:1;">
              <h3>${q.title}</h3>
              <p>İlerleme: <strong>${Math.min(q.progress, q.target)} / ${q.target}</strong> (%${pct}) • Ödül: <strong style="color:#4ade80;">+${q.reward} ₺ ${q.kind === "personal" ? "(Şahsi)" : "(Şirket)"}</strong> + ${q.xp} XP</p>
            </div>
            <button class="up-buy-btn quest-claim-btn" data-qidx="${idx}" ${q.claimed || !done ? "disabled" : ""}>
              ${q.claimed ? "ALINDI ✓" : done ? "🎁 AL!" : `%${pct}`}
            </button>
          </div>
        `;
      });

      const claimedCnt = Object.keys(v28.claimedAchievements || {}).length;
      html += `<div class="v32-sec-hdr">🏆 HOLDİNG KUPALARI (${claimedCnt}/${achList.length})</div>`;
      html += achList
        .map((a) => {
          const claimed = !!(v28.claimedAchievements && v28.claimedAchievements[a.id]);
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
            cls: "v16-ach-btn",
            attrs: `data-aid="${a.id}"`,
            btnText: claimed ? "ALINDI ✓" : ready ? "🎁 KUPAYI TAHSİL ET" : "🔒 Henüz Tamamlanmadı"
          });
        })
        .join("");

      body.innerHTML = html;

      const fqBtn = document.getElementById("v16DoFlashBtn");
      if (fqBtn && M28 && M28.resolveFlashQuest) {
        fqBtn.addEventListener("click", () => {
          M28.resolveFlashQuest(data, helpers, () => renderHubModal(data, helpers));
        });
      }

      body.querySelectorAll(".quest-claim-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const q = v16.quests[Number(btn.dataset.qidx)];
          if (!q || q.claimed || q.progress < q.target) return;
          q.claimed = true;
          v16.xp += q.xp;
          if (q.kind === "personal") data.empire.personalCash += q.reward;
          else data.cash += q.reward;
          helpers.sfx.perfectHit();
          helpers.showToast(`🎁 Görev tamamlandı! +${q.reward} ₺ ve +${q.xp} XP kazandın!`);
          helpers.saveGame();
          helpers.updateHUD();
          renderHubModal(data, helpers);
        });
      });

      body.querySelectorAll(".v16-ach-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const a = achList.find((x) => x.id === btn.dataset.aid);
          if (!a || v28.claimedAchievements[a.id] || !a.check(data, v28)) return;
          v28.claimedAchievements[a.id] = true;
          data.cash += a.reward;
          v16.xp = (v16.xp || 0) + a.xp;
          helpers.sfx.stadiumGoal();
          helpers.showToast(`🏆 "${a.title}" kupası alındı: +${a.reward.toLocaleString("tr-TR")} ₺!`);
          helpers.saveGame();
          helpers.updateHUD();
          renderHubModal(data, helpers);
        });
      });
      return;
    }

    // 4) 🚁 VIP PRESTİJ & ⚽ ŞEHİR FUTBOL KULÜBÜ: ÖZEL PLAKA, YAT, UÇAN HELİKOPTER & GENEL MERKEZ
    const v24Club = (data.empire && data.empire.v24 && data.empire.v24.club) || { founded: false, wins: 0 };
    let html = `
      <div class="rep-section" style="margin-bottom:9px; border-color:#f472b6;">
        <h4>🔤 ÖZEL PATRON PLAKASI (Şahsi Bakiye: ${Math.round(data.empire.personalCash).toLocaleString("tr-TR")} ₺)</h4>
        <p style="font-size:12px; color:#cbd5e1; margin-bottom:7px;">
          ${v16.customPlate ? `Aktif Özel Plakan: <strong style="color:#fde047;">${v16.customPlate}</strong> (+35 Prestij)` : `Kendi özel plakanı belirle (örn. 52 DİJİ 01) — Ücret: ${PLATE_COST} ₺ Şahsi`}
        </p>
        <div style="display:flex; gap:6px;">
          <input id="customPlateInput" type="text" maxlength="12" placeholder="Örn: 52 DİJİ 01" value="${v16.customPlate || ""}" style="flex:1; background:#090d1a; color:#fff; border:1.5px solid #475569; border-radius:9px; padding:8px; font-weight:900; text-transform:uppercase;" />
          <button id="savePlateBtn" class="up-buy-btn">${v16.customPlate ? "Değiştir" : `${PLATE_COST}₺ Al`}</button>
        </div>
      </div>
    `;

    VIP_ASSETS.forEach((a) => {
      const owned = !!v16.vipAssets[a.key];
      html += `
        <div class="upgrade-card">
          <div class="up-info"><h3>${a.name}</h3><p>${a.desc}</p></div>
          <button class="up-buy-btn vip-buy-btn" data-vkey="${a.key}" ${owned ? "disabled" : ""}>
            ${owned ? "SAHİPSİN ✓" : `${a.price.toLocaleString("tr-TR")} ₺`}
          </button>
        </div>
      `;
    });

    html += `
      <div class="upgrade-card" style="border-color:#4ade80; margin-top:4px;">
        <div class="up-info">
          <h3>⚽ Şehir Futbol Kulübü (${v24Club.founded ? `${v24Club.wins} Galibiyet` : "Henüz Kurulmadı"})</h3>
          <p>Holding sponsorluğunda şehir futbol kulübünü kur, yıldız futbolcular transfer et ve canlı maçlara çık!</p>
        </div>
        <button id="v16OpenClubBtn" class="up-buy-btn btn-ready">⚽ Kulübü Yönet ➔</button>
      </div>
    `;
    body.innerHTML = html;

    const openClubBtn = document.getElementById("v16OpenClubBtn");
    if (openClubBtn && window.CityV24) {
      openClubBtn.addEventListener("click", () => {
        document.getElementById("holdingHubModal").classList.add("hidden");
        window.CityV24.openDistrictModal("club", data, helpers);
      });
    }

    const plateBtn = document.getElementById("savePlateBtn");
    if (plateBtn) {
      plateBtn.addEventListener("click", () => {
        const inp = document.getElementById("customPlateInput");
        const val = (inp ? inp.value : "").trim().toUpperCase();
        if (val.length < 3) return helpers.showToast("Lütfen geçerli bir plaka yaz (en az 3 karakter)!");
        if (!v16.customPlate) {
          if (data.empire.personalCash < PLATE_COST) {
            helpers.sfx.burnFail();
            return helpers.showToast(`Şahsi cüzdanda ${PLATE_COST} ₺ gerekli!`);
          }
          data.empire.personalCash -= PLATE_COST;
          v16.xp += 60;
        }
        v16.customPlate = val;
        helpers.sfx.perfectHit();
        helpers.showToast(`🔤 Özel plakan [${val}] tescillendi!`);
        helpers.saveGame();
        helpers.updateHUD();
        renderHubModal(data, helpers);
      });
    }

    body.querySelectorAll(".vip-buy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = VIP_ASSETS.find((x) => x.key === btn.dataset.vkey);
        if (!a || v16.vipAssets[a.key]) return;
        if (data.empire.personalCash < a.price) {
          helpers.sfx.burnFail();
          return helpers.showToast(`Şahsi cüzdanda ${a.price.toLocaleString("tr-TR")} ₺ gerekli!`);
        }
        data.empire.personalCash -= a.price;
        v16.vipAssets[a.key] = true;
        if (a.repBonus) data.reputation = Math.min(100, data.reputation + a.repBonus);
        v16.xp += 200;
        helpers.sfx.perfectHit();
        if (a.key === "helicopter") {
          triggerHelicopterFlight(helpers);
          helpers.showToast("🚁 Patron Helikopteri alındı! Artık araziler arası helikopterinle uçuyorsun!");
        } else {
          helpers.showToast(`🎉 Hayırlı olsun! ${a.name} artık senin!`);
        }
        helpers.saveGame();
        helpers.updateHUD();
        renderHubModal(data, helpers);
      });
    });
  }

  return {
    RIVAL_DEFS,
    SPECIAL_DAYS,
    VIP_ASSETS,
    LOAN_OFFERS,
    IPO_MIN_HOLDING_VALUE,
    createDefaultV16,
    mergeV16,
    getSpecialDay,
    getRank,
    calcPlayerHoldingValue,
    calcVipDailyRent,
    calcVipPrestige,
    triggerHelicopterFlight,
    recordQuestAction,
    syncQuestProgress,
    hasClaimableQuest,
    onDayRollover,
    updateV16,
    renderV16Overlay,
    setHubTab,
    renderHubModal,
    get3DState() {
      return { heliFly, snowFlakes, confettiBits };
    }
  };
})();
