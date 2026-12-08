// Son İstasyon v12.0 — 2. Arazi (Outlet & Plaza), İstasyon Müdürü, Şahsi Maaş, Şehir Yaşamı & Akıllı Telefon OS

(function () {
  const sfx = window.sfx;
  const MR = window.MapRenderer;
  const SE = window.ScenarioEngine;
  const EMP = window.EmpireSystem;
  const L3 = window.Land3System;
  const XL = window.ExtraLandsSystem;
  const H16 = window.HoldingV16;
  const M23 = window.MechanicsV23;
  const C24 = window.CityV24;
  const M28 = window.MetropolisV28;
  const R29 = window.RealCityV29;
  const C43 = window.CityLifeV43;
  const L37 = window.LivingCityV37;
  const G38 = window.GameplayV38;
  const R39 = window.RealismV39;
  const B36 = window.BankV36;
  const E3D = window.Engine3D;

  const SAVE_KEY = "son_istasyon_v12_pro";
  const LEGACY_KEYS = ["son_istasyon_v11_pro", "son_istasyon_v9_pro", "son_istasyon_v8_pro", "son_istasyon_v7_pro"];

  const RESTAURANT_MENU = [
    { name: "Mercimek Çorbası", short: "Çorba", emoji: "🥣", basePrice: 34 },
    { name: "Kaşarlı Tost", short: "Tost", emoji: "🥪", basePrice: 30 },
    { name: "Tavuk Döner Dürüm", short: "Döner", emoji: "🌯", basePrice: 48 },
    { name: "Izgara Köfte", short: "Köfte", emoji: "🍖", basePrice: 74 },
    { name: "Kuru Fasulye & Pilav", short: "Kuru Pilav", emoji: "🥘", basePrice: 58 },
    { name: "Karışık Pide", short: "Pide", emoji: "🍕", basePrice: 66 },
    { name: "Adana Kebap", short: "Adana", emoji: "🥩", basePrice: 94 },
    { name: "Kayseri Mantısı", short: "Mantı", emoji: "🥟", basePrice: 70 },
    { name: "Tavuk Şiş Tabak", short: "Tavuk Şiş", emoji: "🍗", basePrice: 80 },
    { name: "Fırın Sütlaç & Çay", short: "Sütlaç", emoji: "🍮", basePrice: 40 }
  ];

  function createEmptyDailyStats() {
    return {
      fuelIncome: 0,
      lpgIncome: 0,
      evIncome: 0,
      towIncome: 0,
      washIncome: 0,
      garageIncome: 0,
      serviceIncome: 0,
      marketIncome: 0,
      restaurantIncome: 0,
      motelIncome: 0,
      scaleIncome: 0,
      busBakeryIncome: 0,
      samovarIncome: 0,
      samovarServed: 0,
      neighborhoodIncome: 0,
      parkingIncome: 0,
      parkingCount: 0,
      mallIncome: 0,
      mallShopIncomes: {},
      logisticsIncome: 0,
      officeIncome: 0,
      land2Income: 0,
      land3ThemeIncome: 0,
      land3RefineryIncome: 0,
      land3FleetIncome: 0,
      land3FleetTrips: 0,
      land3ResortIncome: 0,
      extraLandIncomes: {},
      rivalIncome: 0,
      tenderIncome: 0,
      emergencyIncome: 0,
      taxiIncome: 0,
      portIncome: 0,
      clubIncome: 0,
      tramIncome: 0,
      courierIncome: 0,
      franchiseIncome: 0,
      carFlipIncome: 0,
      multiCityIncome: 0,
      realCityIncome: 0,
      municipalIncome: 0,
      bankLoanIncome: 0,
      vaultInterest: 0,
      eventIncome: 0,
      tankerCost: 0,
      eventLoss: 0,
      carsServed: 0,
      lpgServed: 0,
      evServed: 0,
      towRescues: 0,
      washServed: 0,
      garageServed: 0,
      dishesServed: 0,
      marketServed: 0,
      motelGuests: 0,
      trucksWeighed: 0,
      busesServed: 0
    };
  }

  let data = {
    cash: 180,
    fuelStock: 1200,
    tankLevel: 1,
    autoTanker: false,
    pumpsUnlocked: 1, // 1..9
    pumpSpeedLvl: 1, // 1..10
    lpgUnlocked: false,
    lpgLvl: 1, // 1..6
    towUnlocked: false,
    towLvl: 1, // 1..6
    busBakeryUnlocked: false,
    busBakeryLvl: 1, // 1..6
    marketLvl: 1, // 1..8
    restaurantUnlocked: false,
    restaurantLvl: 1, // 1..6
    evUnlocked: false,
    evLvl: 1, // 1..6
    motelUnlocked: false,
    motelLvl: 1, // 1..6
    scaleUnlocked: false,
    scaleLvl: 1, // 1..6
    carWashUnlocked: false,
    carWashLvl: 1, // 1..6
    garageUnlocked: false,
    garageLvl: 1, // 1..6
    solarInstalled: false,
    camerasInstalled: false,
    billboardInstalled: false,
    dumanHired: false,
    staff: {
      ali: 0, // Pompacı 1
      murat: 0, // Pompacı 2
      hasan: 0, // Pompacı 3
      zeynep: 0, // Market Kasiyeri
      mehmet: 0, // Restoran Aşçısı
      kerem: 0, // ⚡ EV Şarj Teknisyeni
      selin: 0, // 🏨 Motel Resepsiyonisti
      osman: 0, // ⚖️ Kantar Görevlisi
      kadir: 0, // Oto Yıkamacı
      cemil: 0 // Tamir Ustası
    },
    reputation: 50,
    security: 65,
    dayNumber: 1,
    totalServed: 0,
    eventsResolved: 0,
    tankerDiscount: false,
    daily: createEmptyDailyStats(),
    empire: EMP.createDefaultEmpire()
  };

  try {
    let raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      for (const lk of LEGACY_KEYS) {
        raw = localStorage.getItem(lk);
        if (raw) break;
      }
    }
    if (raw) {
      const p = JSON.parse(raw);
      Object.assign(data, p);
      data.staff = Object.assign(
        { ali: 0, murat: 0, hasan: 0, zeynep: 0, mehmet: 0, kerem: 0, selin: 0, osman: 0, kadir: 0, cemil: 0 },
        p.staff || {}
      );
      data.daily = Object.assign(createEmptyDailyStats(), p.daily || {});
      data.empire = EMP.mergeEmpire(p.empire);
      data.reputation = Math.max(0, Math.min(100, Number.isFinite(data.reputation) ? data.reputation : 50));
      data.security = Math.max(0, Math.min(100, Number.isFinite(data.security) ? data.security : 65));
      data.dayNumber = Math.max(1, Number.isFinite(data.dayNumber) ? data.dayNumber : 1);
    }
  } catch (_) {}

  let saveTimer = null;
  let saveDirty = false;
  function flushSaveNow() {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (!saveDirty) return;
    saveDirty = false;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  function saveGame(immediate = false) {
    saveDirty = true;
    if (immediate) {
      flushSaveNow();
      return;
    }
    if (!saveTimer) {
      saveTimer = setTimeout(flushSaveNow, 1200);
    }
  }

  window.addEventListener("pagehide", flushSaveNow);
  window.addEventListener("beforeunload", flushSaveNow);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushSaveNow();
  });

  if (M23) M23.applyBrandThemeToDOM(data);

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function getV16IncomeMult(isTowOrMotel = false) {
    const v16 = data.empire && data.empire.v16;
    if (!H16 || !v16) return 1.0;
    const sd = H16.getSpecialDay(v16);
    const hqMult = v16.vipAssets && v16.vipAssets.hq ? 1.15 : 1.0;
    const extra = isTowOrMotel && sd.towMotelMult ? sd.towMotelMult : 1.0;
    return (sd.incomeMult || 1.0) * extra * hqMult;
  }

  function maxFuelCapacity() {
    return 1200 + (data.tankLevel - 1) * 900;
  }

  function maxMotelRooms() {
    return Math.min(4, 2 + Math.floor((data.motelLvl - 1) / 2));
  }

  function stationLevel() {
    return (
      data.pumpsUnlocked +
      (data.lpgUnlocked ? 2 : 0) +
      (data.towUnlocked ? 2 : 0) +
      (data.busBakeryUnlocked ? 2 : 0) +
      (data.evUnlocked ? 2 : 0) +
      (data.restaurantUnlocked ? 2 : 0) +
      (data.motelUnlocked ? 2 : 0) +
      (data.scaleUnlocked ? 2 : 0) +
      (data.carWashUnlocked ? 1 : 0) +
      (data.garageUnlocked ? 1 : 0) +
      (data.solarInstalled ? 1 : 0) +
      (data.camerasInstalled ? 1 : 0) +
      (data.billboardInstalled ? 1 : 0) +
      Math.floor((data.pumpSpeedLvl + data.marketLvl + data.tankLevel) / 3)
    );
  }

  function calcDailyStaffWages() {
    let total = 0;
    const breakdown = [];
    const wageMap = [
      { key: "ali", label: "Pompacı Ali", base: 24, perLvl: 10 },
      { key: "murat", label: "Pompacı Murat", base: 28, perLvl: 11 },
      { key: "hasan", label: "Pompacı Hasan", base: 34, perLvl: 12 },
      { key: "zeynep", label: "Kasiyer Zeynep", base: 26, perLvl: 10 },
      { key: "kerem", label: "EV Teknisyeni Kerem", base: 30, perLvl: 11 },
      { key: "mehmet", label: "Aşçı Mehmet", base: 35, perLvl: 13 },
      { key: "selin", label: "Resepsiyonist Selin", base: 36, perLvl: 13 },
      { key: "osman", label: "Kantar Görevlisi Osman", base: 36, perLvl: 13 },
      { key: "kadir", label: "Yıkamacı Kadir", base: 28, perLvl: 11 },
      { key: "cemil", label: "Tamir Ustası Cemil", base: 38, perLvl: 14 }
    ];
    wageMap.forEach((w) => {
      const lvl = data.staff[w.key] || 0;
      if (lvl > 0) {
        const amt = w.base + (lvl - 1) * w.perLvl;
        total += amt;
        breakdown.push({ label: `${w.label} (Sv.${lvl})`, amount: amt });
      }
    });
    if (data.dumanHired) {
      total += 15;
      breakdown.push({ label: "Bekçi Duman (Mama)", amount: 15 });
    }
    if (data.empire && data.empire.managerHired) {
      total += 55;
      breakdown.push({ label: "👔 İstasyon Müdürü Kemal", amount: 55 });
    }
    if (C43 && C43.calcDailyWagesV43) {
      const w43 = C43.calcDailyWagesV43(data);
      total += w43.total;
      w43.list.forEach((it) => breakdown.push(it));
    }
    if (data.empire && data.empire.land2Staff) {
      const s2 = data.empire.land2Staff;
      if (s2.gateOfficer) { total += 32; breakdown.push({ label: "👮 Otopark Gişe Görevlisi", amount: 32 }); }
      if (s2.dockWorker) { total += 36; breakdown.push({ label: "📦 AVM Mal Kabul Sorumlusu", amount: 36 }); }
      if (s2.facilityTech) { total += 40; breakdown.push({ label: "🧹 AVM Temizlik & Teknik Ekip", amount: 40 }); }
      if (s2.land2Manager) { total += 65; breakdown.push({ label: "👔 2. Arazi & AVM Müdürü", amount: 65 }); }
    }
    if (XL && data.empire && data.empire.extraLands) {
      const extW = XL.calcDailyExtraWages(data.empire.extraLands);
      total += extW.total;
      extW.breakdown.forEach((b) => breakdown.push(b));
    }
    if (data.empire && data.empire.v24) {
      const v24 = data.empire.v24;
      if (v24.port && v24.port.portManager) {
        total += 75;
        breakdown.push({ label: "👨‍✈️ Liman Müdürü Kaptan Demir", amount: 75 });
      }
      if (v24.club && v24.club.founded && v24.club.transfers) {
        const trWages = [
          { key: "keeper", label: "🧤 Milli Kaleci", amount: 40 },
          { key: "midfielder", label: "🧠 Brezilyalı 10 Numara", amount: 55 },
          { key: "striker", label: "⚡ Dünya Yıldızı Golcü", amount: 80 },
          { key: "coach", label: "👔 Efsane Teknik Direktör", amount: 65 }
        ];
        trWages.forEach((tw) => {
          if (v24.club.transfers[tw.key]) {
            total += tw.amount;
            breakdown.push({ label: tw.label, amount: tw.amount });
          }
        });
      }
    }
    return { total, breakdown };
  }

  function calcDailyUtilityCost() {
    let base = 20 + data.pumpsUnlocked * 8;
    if (data.lpgUnlocked) base += 14;
    if (data.towUnlocked) base += 16;
    if (data.busBakeryUnlocked) base += 18;
    if (data.evUnlocked) base += 20;
    if (data.restaurantUnlocked) base += 26;
    if (data.motelUnlocked) base += 28;
    if (data.scaleUnlocked) base += 18;
    if (data.carWashUnlocked) base += 18;
    if (data.garageUnlocked) base += 22;
    if (data.billboardInstalled) base += 10;
    if (data.solarInstalled) base = Math.round(base * 0.55);
    if (data.empire && data.empire.extraLands) {
      const hasPlant = Object.values(data.empire.extraLands).some((st) => st && st.owned && st.projectKey === "powerplant");
      if (hasPlant) base = Math.round(base * 0.5);
    }
    if (M28) base = Math.round(base * M28.getUtilityDiscountMult(data));
    return base;
  }

  const el = {
    startScreen: document.getElementById("startScreen"),
    startGameBtn: document.getElementById("startGameBtn"),
    toastBanner: document.getElementById("toastBanner"),
    cashText: document.getElementById("cashText"),
    fuelStockText: document.getElementById("fuelStockText"),
    repText: document.getElementById("repText"),
    secText: document.getElementById("secText"),
    stationLvlSub: document.getElementById("stationLvlSub"),
    commandV23Btn: document.getElementById("commandV23Btn"),
    commandV23Modal: document.getElementById("commandV23Modal"),
    closeCommandV23Btn: document.getElementById("closeCommandV23Btn"),
    cityDistrictBtn: document.getElementById("cityDistrictBtn"),
    cityDistrictModal: document.getElementById("cityDistrictModal"),
    closeCityDistrictBtn: document.getElementById("closeCityDistrictBtn"),
    metropolisBtn: document.getElementById("metropolisBtn"),
    metropolisModal: document.getElementById("metropolisModal"),
    closeMetropolisBtn: document.getElementById("closeMetropolisBtn"),
    btnStreetView: document.getElementById("btnStreetView"),
    realCityBizBtn: document.getElementById("realCityBizBtn"),
    realCityModal: document.getElementById("realCityModal"),
    closeRealCityBtn: document.getElementById("closeRealCityBtn"),
    openAllMenusBtn: document.getElementById("openAllMenusBtn"),
    quickMenuModal: document.getElementById("quickMenuModal"),
    closeQuickMenuBtn: document.getElementById("closeQuickMenuBtn"),
    quickOpenWorldBtn: document.getElementById("quickOpenWorldBtn"),
    quickMenuStepBadge: document.getElementById("quickMenuStepBadge"),
    btnDriveBossCar: document.getElementById("btnDriveBossCar"),
    cityEmergencyBar: document.getElementById("cityEmergencyBar"),
    holdingHubBtn: document.getElementById("holdingHubBtn"),
    holdingHubModal: document.getElementById("holdingHubModal"),
    closeHoldingHubBtn: document.getElementById("closeHoldingHubBtn"),
    bankCenterBtn: document.getElementById("bankCenterBtn"),
    bankCenterModal: document.getElementById("bankCenterModal"),
    closeBankCenterBtn: document.getElementById("closeBankCenterBtn"),
    payChoiceModal: document.getElementById("payChoiceModal"),
    payChoiceTitle: document.getElementById("payChoiceTitle"),
    payChoiceAmount: document.getElementById("payChoiceAmount"),
    payFromCompanyBtn: document.getElementById("payFromCompanyBtn"),
    payCompanyBal: document.getElementById("payCompanyBal"),
    payFromPersonalBtn: document.getElementById("payFromPersonalBtn"),
    payPersonalBal: document.getElementById("payPersonalBal"),
    paySplitBtn: document.getElementById("paySplitBtn"),
    paySplitSub: document.getElementById("paySplitSub"),
    payCancelBtn: document.getElementById("payCancelBtn"),
    reportBtn: document.getElementById("reportBtn"),
    musicBtn: document.getElementById("musicBtn"),
    muteBtn: document.getElementById("muteBtn"),
    cashPillBtn: document.getElementById("cashPillBtn"),
    personalPillBtn: document.getElementById("personalPillBtn"),
    settingsToggleBtn: document.getElementById("settingsToggleBtn"),
    quickSettingsPopover: document.getElementById("quickSettingsPopover"),
    backToSplashBtn: document.getElementById("backToSplashBtn"),
    btnPrevLand: document.getElementById("btnPrevLand"),
    btnNextLand: document.getElementById("btnNextLand"),
    landRibbonTrack: document.getElementById("landRibbonTrack"),
    liveHintText: document.getElementById("liveHintText"),
    shiftBadgeText: document.getElementById("shiftBadgeText"),
    activeEffectBar: document.getElementById("activeEffectBar"),
    canvas: document.getElementById("stationCanvas"),
    threeCanvas: document.getElementById("threeCanvas"),
    hudOverlayCanvas: document.getElementById("hudOverlayCanvas"),
    btnCamAngle: document.getElementById("btnCamAngle"),

    btnCallTanker: document.getElementById("btnCallTanker"),
    tankerCostSub: document.getElementById("tankerCostSub"),
    btnOpenUpgrades: document.getElementById("btnOpenUpgrades"),
    btnOpenStaff: document.getElementById("btnOpenStaff"),
    staffCountSub: document.getElementById("staffCountSub"),
    dockLandBadge: document.getElementById("dockLandBadge"),
    dockLandHint: document.getElementById("dockLandHint"),
    dock1Emoji: document.getElementById("dock1Emoji"),
    dock1Title: document.getElementById("dock1Title"),
    dock2Emoji: document.getElementById("dock2Emoji"),
    dock2Title: document.getElementById("dock2Title"),
    dock3Emoji: document.getElementById("dock3Emoji"),
    dock3Title: document.getElementById("dock3Title"),
    qpMarketStrip: document.getElementById("qpMarketStrip"),

    upgradesModal: document.getElementById("upgradesModal"),
    upCashText: document.getElementById("upCashText"),
    upgradesList: document.getElementById("upgradesList"),
    closeUpgradesBtn: document.getElementById("closeUpgradesBtn"),

    staffModal: document.getElementById("staffModal"),
    staffCashText: document.getElementById("staffCashText"),
    staffList: document.getElementById("staffList"),
    closeStaffBtn: document.getElementById("closeStaffBtn"),

    storyModal: document.getElementById("storyModal"),
    storyCategoryTag: document.getElementById("storyCategoryTag"),
    storyAvatarBox: document.getElementById("storyAvatarBox"),
    storyName: document.getElementById("storyName"),
    storyRole: document.getElementById("storyRole"),
    storyPlate: document.getElementById("storyPlate"),
    storySpeech: document.getElementById("storySpeech"),
    dumanStoryAlert: document.getElementById("dumanStoryAlert"),
    inspectGrid: document.getElementById("inspectGrid"),
    inspectResultBox: document.getElementById("inspectResultBox"),
    storyQuestionsBox: document.getElementById("storyQuestionsBox"),
    storyActionsGrid: document.getElementById("storyActionsGrid"),

    storyResultModal: document.getElementById("storyResultModal"),
    resTitle: document.getElementById("resTitle"),
    resImpactRow: document.getElementById("resImpactRow"),
    resBody: document.getElementById("resBody"),
    closeResBtn: document.getElementById("closeResBtn"),

    dayReportModal: document.getElementById("dayReportModal"),
    repModalTitle: document.getElementById("repModalTitle"),
    repModalBadge: document.getElementById("repModalBadge"),
    dayReportContent: document.getElementById("dayReportContent"),
    closeDayReportBtn: document.getElementById("closeDayReportBtn"),

    tabStationBtn: document.getElementById("tabStationBtn"),
    tabLand2Btn: document.getElementById("tabLand2Btn"),
    tabLand3Btn: document.getElementById("tabLand3Btn"),
    openLandsDirBtn: document.getElementById("openLandsDirBtn"),
    landsDirectoryModal: document.getElementById("landsDirectoryModal"),
    closeLandsDirBtn: document.getElementById("closeLandsDirBtn"),
    openCityBtn: document.getElementById("openCityBtn"),
    personalCashTop: document.getElementById("personalCashTop"),
    popPillBtn: document.getElementById("popPillBtn"),
    popText: document.getElementById("popText"),
    popHappyText: document.getElementById("popHappyText"),
    openPhoneBtn: document.getElementById("openPhoneBtn"),
    managerAlertBar: document.getElementById("managerAlertBar"),

    cityModal: document.getElementById("cityModal"),
    closeCityBtn: document.getElementById("closeCityBtn"),
    phoneModal: document.getElementById("phoneModal"),
    closePhoneBtn: document.getElementById("closePhoneBtn")
  };

  let activeLand = "station"; // "station" | "land2" | "land3" | "land4".."land10"
  let managerAlertTargetCar = null;
  let kemalEmergencyCooldown = 210; // Müdür Kemal çok acil bir kriz olmadıkça en az ~4 dk boyunca patronu aramaz!
  let kemalOutageFixTimer = 0;
  let lastHeliBonusAt = 0;
  let pendingNextSpecialDayTitle = null;

  let toastTimer = null;
  let dismissedEffectKey = "";
  let dismissedHintText = "";
  let lastKnownHintText = "";
  function showToast(msg) {
    el.toastBanner.textContent = `${msg}  ✕`;
    el.toastBanner.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toastBanner.classList.add("hidden"), 2800);
  }
  if (el.toastBanner) {
    el.toastBanner.addEventListener("click", () => {
      clearTimeout(toastTimer);
      el.toastBanner.classList.add("hidden");
    });
  }
  if (el.activeEffectBar) {
    el.activeEffectBar.addEventListener("click", () => {
      dismissedEffectKey = el.activeEffectBar.dataset.effKey || "dismissed";
      el.activeEffectBar.classList.add("hidden");
    });
  }
  if (el.liveHintText && el.liveHintText.parentElement) {
    el.liveHintText.parentElement.addEventListener("click", () => {
      dismissedHintText = el.liveHintText.textContent || "dismissed";
      el.liveHintText.parentElement.classList.add("hidden");
    });
  }

  // =========================================================================
  // 3D HARİTA YERLEŞİM PLANI (9 POMPA + 4 ARAÇ GİRİŞLİ TESİS + 3 YAYA MEYDANI)
  // =========================================================================
  const WORLD_W = 480;
  const WORLD_H = 620;
  const HIGHWAY_UP_Y = 21.5; // wz = -64.85 (Kuzey Bulvarı tam batı şeridi)
  const HIGHWAY_IN_Y = 58.5; // wz = -61.15 (Kuzey Bulvarı tam doğu şeridi)
  const STATION_SPAWN_X = -320; // wx = -168 (ekran dışı batıdan doğal giriş — asla göz önünde ışınlanmaz!)
  const STATION_EXIT_X = 900;   // wx = -46  (dönel kavşağı geçip ekran dışı doğudan temiz çıkış!)
  const ENTRY_X = 98;
  const EXIT_X = 412;
  const APRON_MID_Y = 215;
  const APRON_LOW_Y = 338;

  // 9 Pompa Adası: Üst Sıra (P1..P5 VIP) + Orta Sıra (P6..P9 VIP)
  const PUMPS = [
    { idx: 0, x: 144, y: 142, carX: 144, carY: 175, laneY: APRON_MID_Y, unlockCost: 0, label: "POMPA 1", short: "P-1", shortLabel: "P-1", isVip: false },
    { idx: 1, x: 200, y: 142, carX: 200, carY: 175, laneY: APRON_MID_Y, unlockCost: 360, label: "POMPA 2", short: "P-2", shortLabel: "P-2", isVip: false },
    { idx: 2, x: 256, y: 142, carX: 256, carY: 175, laneY: APRON_MID_Y, unlockCost: 980, label: "POMPA 3", short: "P-3", shortLabel: "P-3", isVip: false },
    { idx: 3, x: 312, y: 142, carX: 312, carY: 175, laneY: APRON_MID_Y, unlockCost: 2200, label: "POMPA 4", short: "P-4", shortLabel: "P-4", isVip: false },
    { idx: 4, x: 368, y: 142, carX: 368, carY: 175, laneY: APRON_MID_Y, unlockCost: 3600, label: "POMPA 5 VIP", short: "VIP-1", shortLabel: "P-5 VIP", isVip: true },
    { idx: 5, x: 158, y: 262, carX: 158, carY: 296, laneY: APRON_LOW_Y, unlockCost: 5200, label: "POMPA 6", short: "P-6", shortLabel: "P-6", isVip: false },
    { idx: 6, x: 224, y: 262, carX: 224, carY: 296, laneY: APRON_LOW_Y, unlockCost: 7200, label: "POMPA 7", short: "P-7", shortLabel: "P-7", isVip: false },
    { idx: 7, x: 290, y: 262, carX: 290, carY: 296, laneY: APRON_LOW_Y, unlockCost: 9800, label: "POMPA 8", short: "P-8", shortLabel: "P-8", isVip: false },
    { idx: 8, x: 356, y: 262, carX: 356, carY: 296, laneY: APRON_LOW_Y, unlockCost: 13500, label: "POMPA 9 VIP", short: "VIP-2", shortLabel: "P-9 VIP", isVip: true }
  ];

  const TANK_POS = { x: 64, y: 168, w: 36, h: 82 };
  const LPG_POS = { x: 96, y: 262, carX: 96, carY: 296, tankX: 54, tankY: 274, laneY: APRON_LOW_Y, unlockCost: 1350 };
  const BUS_BAY_POS = { x: 138, y: 78, w: 236, h: 24, busX: 222, busY: 90, unlockCost: 1850 };

  // Band 3 — 5 Araç Girişli Tesis (EV Şarj • Yıkama • Tamirhane • 7/24 Oto Çekici • Tır Kantarı)
  const EV_POS = { x: 48, y: 362, w: 73, h: 98, carX: 84, carY: 420, unlockCost: 1100 };
  const WASH_POS = { x: 126, y: 362, w: 73, h: 98, carX: 162, carY: 420, unlockCost: 850 };
  const GARAGE_POS = { x: 204, y: 362, w: 73, h: 98, carX: 240, carY: 420, unlockCost: 1950 };
  const TOW_POS = { x: 282, y: 362, w: 73, h: 98, carX: 318, carY: 420, unlockCost: 2600 };
  const SCALE_POS = { x: 360, y: 362, w: 72, h: 98, carX: 396, carY: 420, unlockCost: 2900 };

  // Band 4 — 3 Yaya Tesis Meydanı (Market + Restoran + Mini Motel)
  const MARKET_POS = { x: 48, y: 474, w: 122, h: 110, doorX: 109, doorY: 474 };
  const RESTAURANT_POS = { x: 176, y: 474, w: 126, h: 110, doorX: 239, doorY: 474, unlockCost: 1450 };
  const MOTEL_POS = { x: 308, y: 474, w: 124, h: 110, doorX: 370, doorY: 474, unlockCost: 2400 };

  const CUSTOMER_SHIRTS = ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#06b6d4", "#f97316", "#e2e8f0"];
  const CUSTOMER_HAIRS = ["#18181b", "#451a03", "#78350f", "#27272a", "#92400e"];

  // Canlı Değişkenler
  let running = false;
  let reportPaused = false;
  let pointerHeldPump = -1;
  let highwayBgCars = [];
  let cars = [];
  let shoppers = [];
  let marketQueue = 0;
  let marketProgress = 0;
  let restaurantQueue = [];
  let restaurantProgress = 0;
  let motelQueue = []; // { shopperRef }
  let motelOccupants = []; // { timer, shopperRef }
  let motelProgress = 0;

  let evCar = null;
  let washCar = null;
  let garageCar = null;
  let scaleCar = null;
  let lpgCar = null;
  let pointerHeldLpg = false;
  let stalledCar = null;
  let activeTowTruck = null;
  let activeBus = null;
  let tanker = null;
  let policeCruiser = null;
  let floatingTexts = [];
  let exhaustPuffs = [];
  let activeStoryCar = null;

  let servedSinceSpecial = 0;
  let nextSpecialTarget = SE.nextSpecialInterval(data);
  let pendingSpecialReady = false;
  let spawnCooldown = 0.85;
  let lpgSpawnCooldown = 3.5;
  let towMissionCooldown = 9.0;
  let busCooldown = 10.0;
  let evSpawnCooldown = 3.0;
  let scaleSpawnCooldown = 4.0;

  let shiftClock = 0.14; // 09:20 Sabah güneşli başlangıç (gerçekçi 24 saat döngüsü!)
  let vipRushTimer = 0;
  let policePatrolTimer = 0;
  let slowTrafficTimer = 0;
  let powerOutage = false;
  let crisisCheckTimer = 38;

  const workers = {
    ali: { x: 126, y: 342, color: "#f97316", hat: "#dc2626", name: "Ali", targetPump: -1, moving: false },
    murat: { x: 170, y: 342, color: "#38bdf8", hat: "#0284c7", name: "Murat", targetPump: -1, moving: false },
    hasan: { x: 214, y: 342, color: "#14b8a6", hat: "#0f766e", name: "Hasan", targetPump: -1, moving: false },
    zeynep: { x: 105, y: 520, color: "#ec4899", hat: "#be185d", name: "Zeynep", moving: false },
    mehmet: { x: 235, y: 520, color: "#f97316", hat: "#ffffff", name: "Mehmet", moving: false },
    selin: { x: 365, y: 520, color: "#f472b6", hat: "#831843", name: "Selin", moving: false },
    kerem: { x: 60, y: 418, color: "#06b6d4", hat: "#0e7490", name: "Kerem", moving: false },
    kadir: { x: 138, y: 418, color: "#22c55e", hat: "#15803d", name: "Kadir", moving: false },
    cemil: { x: 216, y: 418, color: "#a855f7", hat: "#6b21a8", name: "Cemil", moving: false },
    osman: { x: 372, y: 418, color: "#eab308", hat: "#854d0e", name: "Osman", moving: false },
    duman: { x: 130, y: 102, dir: 1 }
  };

  function addFloatingText(x, y, text, color = "#4ade80") {
    floatingTexts.push({ x, y, text, color, life: 1.55 });
    if (C43 && C43.emitVfx && typeof text === "string" && text.includes("+") && text.includes("₺")) {
      C43.emitVfx("coins", -112 + (x - 240) * 0.1, 1.85, -36 + (y - 310) * 0.1, 7);
    }
  }

  function getShiftPhase() {
    const hourFloat = (6 + shiftClock * 24) % 24;
    const hh = Math.floor(hourFloat);
    const mm = Math.floor((hourFloat - hh) * 12) * 5;
    const clockStr = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;

    let night = 0;
    if (hourFloat >= 7.5 && hourFloat <= 17.5) {
      night = 0;
    } else if (hourFloat > 17.5 && hourFloat < 20.5) {
      const t = (hourFloat - 17.5) / 3.0;
      night = 0.5 - 0.5 * Math.cos(t * Math.PI);
    } else if (hourFloat >= 20.5 || hourFloat <= 4.8) {
      night = 1;
    } else {
      const t = (hourFloat - 4.8) / 2.7;
      night = 0.5 + 0.5 * Math.cos(t * Math.PI);
    }

    const sunArc = Math.max(0, Math.min(1, (hourFloat - 6) / 14));
    const isRush = (hourFloat >= 8 && hourFloat <= 10.5) || (hourFloat >= 17.5 && hourFloat <= 20.5);
    let name = "Gündüz";
    let icon = "☀️";
    let tint = "rgba(186, 230, 253, 0.05)";
    if (hourFloat >= 5 && hourFloat < 8) {
      name = "Sabah";
      icon = "🌅";
      tint = "rgba(251, 146, 60, 0.07)";
    } else if (hourFloat >= 17.5 && hourFloat < 20.5) {
      name = "Akşam";
      icon = "🌆";
      tint = "rgba(234, 88, 12, 0.09)";
    } else if (night > 0.72) {
      name = "Gece";
      icon = "🌙";
      tint = "rgba(6, 12, 28, 0.12)";
    }

    return {
      name,
      icon,
      night,
      hourFloat,
      clockStr,
      sunArc,
      isRush,
      tint,
      speedMult: isRush ? 1.25 : night > 0.72 ? 0.96 : 1.12
    };
  }

  function getRealisticFuelMarket() {
    const day = data.dayNumber || 1;
    const wave = Math.sin(day * 1.37) * 0.55 + Math.cos(day * 0.63) * 0.45;
    const literPrice = +(44.6 + wave * 2.8).toFixed(2);
    const wholesaleMult = +(1 + wave * 0.1).toFixed(3);
    const trend = wave > 0.25 ? "📈 Yükselişte" : wave < -0.25 ? "📉 Fırsat Günü" : "⚖️ Dengeli";
    return { literPrice, wholesaleMult, trend };
  }

  function pickRestaurantDish() {
    const base = RESTAURANT_MENU[Math.floor(Math.random() * RESTAURANT_MENU.length)];
    const mult = 1 + (data.restaurantLvl - 1) * 0.2;
    const vipMult = vipRushTimer > 0 ? 1.25 : 1;
    return { name: base.name, short: base.short, emoji: base.emoji, price: Math.round(base.basePrice * mult * vipMult) };
  }

  function hasFreeRefinery() {
    return !!(data.empire && data.empire.land3 && data.empire.land3.refineryUnlocked);
  }

  function tankerRefillCost() {
    const missing = maxFuelCapacity() - data.fuelStock;
    if (missing < 80) return 0;
    if (hasFreeRefinery()) return 0; // 3. Arazi Rafinerisi tanker ikmalini %100 BEDAVA yapar!
    const mkt = getRealisticFuelMarket();
    let cost = Math.max(45, Math.round(missing * 0.065 * mkt.wholesaleMult));
    if (data.tankerDiscount) cost = Math.max(25, Math.round(cost * 0.6));
    return cost;
  }

  const LAND_ORDER = [
    "mansion",
    "district_hall",
    "metro_hall",
    "station",
    "land2",
    "land3",
    "land4",
    "land5",
    "land6",
    "land7",
    "land8",
    "land9",
    "land10",
    "land11",
    "land12",
    "land13",
    "land14",
    "land15",
    "land16",
    "port"
  ];

  function formatCompactMoney(val) {
    const n = Math.round(val || 0);
    if (n >= 1000000000) return `${(n / 1000000000).toFixed(2).replace(".", ",")}Mr`;
    if (n >= 1000000) return `${(n / 1000000).toFixed(2).replace(".", ",")}M`;
    if (n >= 100000) return `${Math.round(n / 1000)}B`;
    return n.toLocaleString("tr-TR");
  }

  let onboardingDismissed = false;
  let onboardingDoneCelebrated = false;
  const obCard = document.getElementById("onboardingGuide");
  const obBadge = document.getElementById("obStepBadge");
  const obText = document.getElementById("obStepText");
  const obDismissBtn = document.getElementById("obDismissBtn");
  if (obDismissBtn) {
    obDismissBtn.addEventListener("click", () => {
      onboardingDismissed = true;
      if (obCard) obCard.classList.add("hidden");
    });
  }
  function updateOnboardingGuide() {
    if (!obCard || !obBadge || !obText) return;
    if (onboardingDismissed || data.dayNumber > 3 || (data.totalServed >= 8 && data.staff.ali > 0)) {
      obCard.classList.add("hidden");
      return;
    }
    const step1Done = data.totalServed >= 1;
    const step2Done = data.pumpsUnlocked >= 2 || data.marketLvl >= 2 || data.pumpSpeedLvl >= 2;
    const step3Done = data.staff.ali > 0;
    if (step1Done && step2Done && step3Done) {
      obCard.classList.add("hidden");
      if (!onboardingDoneCelebrated) {
        onboardingDoneCelebrated = true;
        showToast("🎉 Harikasın Patron! Şimdi haritayı sürükleyip 16 arazilik şehri ve çevre kentleri büyüt!");
      }
      return;
    }
    obCard.classList.remove("hidden");
    if (!step1Done) {
      obBadge.textContent = "ADIM 1/3";
      obText.textContent = "⛽ Pompadaki araca dokun ve ilk yakıt satışını yap!";
    } else if (!step2Done) {
      obBadge.textContent = "ADIM 2/3";
      obText.textContent = "🏗️ Alttan 'İstasyon'a dokunup 2. Pompa veya Market geliştir!";
    } else {
      obBadge.textContent = "ADIM 3/3";
      obText.textContent = "👷 'Ekip & Müdür'den Pompacı Ali'yi işe al, otomatik kazanç başlasın!";
    }
  }

  let lastHudMs = 0;
  function updateHUD(force = true) {
    const nowMs = performance.now();
    if (!force && nowMs - lastHudMs < 180) return;
    lastHudMs = nowMs;

    if (el.liveHintText && el.liveHintText.parentElement) {
      const curHint = el.liveHintText.textContent || "";
      if (curHint !== lastKnownHintText) {
        lastKnownHintText = curHint;
        if (curHint !== dismissedHintText) {
          el.liveHintText.parentElement.classList.remove("hidden");
        }
      }
    }

    el.cashText.textContent = formatCompactMoney(data.cash);
    if (C43 && el.popText && el.popHappyText) {
      const pSt = C43.calcPopulationStats(data);
      const v43 = C43.ensureV43(data);
      el.popText.textContent = C43.formatPopCompact(pSt.pop);
      el.popHappyText.textContent = `%${pSt.happiness}`;
      el.popHappyText.style.color = pSt.happiness >= 65 ? "#6ee7b7" : pSt.happiness >= 42 ? "#fcd34d" : "#fca5a5";
      if (el.popPillBtn) {
        el.popPillBtn.classList.toggle("pop-alert", !!(v43.rentReadyCluster || v43.faultCluster));
      }
    }
    el.fuelStockText.textContent = `${Math.round(data.fuelStock)}`;
    el.repText.textContent = `${Math.round(data.reputation)}`;
    el.secText.textContent = `${Math.round(data.security)}`;
    el.stationLvlSub.textContent = `Sv.${stationLevel()}`;

    if (el.repText.parentElement) el.repText.parentElement.classList.toggle("low", data.reputation < 30);
    if (el.secText.parentElement) el.secText.parentElement.classList.toggle("low", data.security < 35);

    const ph = getShiftPhase();
    el.shiftBadgeText.textContent = `${ph.icon} G${data.dayNumber} • ${ph.clockStr}`;
    if (el.qpMarketStrip) {
      const fp = M23 && M23.getFuelPricingInfo ? M23.getFuelPricingInfo(data) : null;
      const rushTag = ph.isRush ? "🔥 Yoğun Saat" : "⚖️ Canlı";
      if (fp) {
        el.qpMarketStrip.innerHTML = `⛽ Satış: <strong>${fp.myDiesel.toFixed(2).replace(".", ",")}₺</strong> • Maliyet: ${fp.wholesaleCost.toFixed(2).replace(".", ",")}₺ • ${rushTag}`;
      } else {
        const mkt = getRealisticFuelMarket();
        el.qpMarketStrip.innerHTML = `⛽ Motorin: <strong>${mkt.literPrice.toFixed(2).replace(".", ",")} ₺/L</strong> • ${rushTag}`;
      }
    }
    if (el.openAllMenusBtn && R39 && R39.getClaimableCount) {
      el.openAllMenusBtn.classList.toggle("reward-ready", R39.getClaimableCount(data) > 0);
    }

    const activeMsgs = [];
    let isDanger = false;
    if (H16 && data.empire && data.empire.v16) {
      const sd = H16.getSpecialDay(data.empire.v16);
      if (sd && sd.key !== "normal") {
        const bonusPct = Math.round(((sd.incomeMult || 1) - 1) * 100);
        activeMsgs.push(`${sd.badge} +%${bonusPct}`);
      }
    }
    if (powerOutage) {
      activeMsgs.push("⚡ ELEKTRİK KESİK!");
      isDanger = true;
    }
    if (vipRushTimer > 0) activeMsgs.push(`🌟 VIP ${Math.ceil(vipRushTimer)}sn`);
    if (policePatrolTimer > 0) activeMsgs.push(`🚔 Polis ${Math.ceil(policePatrolTimer)}sn`);
    if (data.tankerDiscount) activeMsgs.push("⛽ Tanker -%40");
    if (slowTrafficTimer > 0) {
      activeMsgs.push(`📉 Yavaş ${Math.ceil(slowTrafficTimer)}sn`);
      isDanger = true;
    }
    if (M23 && data.empire) {
      const fPol = M23.getFuelPolicy(data);
      if (fPol.key !== "normal") activeMsgs.push(fPol.badge);
      const mVal = M23.ensureV23(data).morale || 100;
      if (mVal >= 115) activeMsgs.push("🔥 Ekip 1.5x");
      else if (mVal < 50) activeMsgs.push("😴 Ekip Yorgun");
      if (M23.isLandInspected(activeLand)) activeMsgs.push("📣 Teftiş 2x");
    }
    if (M28 && data.empire && data.empire.v28) {
      if (data.empire.v28.weatherKey === "rain") activeMsgs.push("🌧️ Yağmur");
    }

    const effKey = activeMsgs.map((m) => m.replace(/\d+sn/g, "")).join("|");
    if (activeMsgs.length > 0) {
      el.activeEffectBar.dataset.effKey = effKey;
      if (effKey !== dismissedEffectKey) {
        el.activeEffectBar.textContent = `${activeMsgs.join(" • ")} ✕`;
        el.activeEffectBar.classList.remove("hidden");
        el.activeEffectBar.classList.toggle("danger", isDanger);
      } else {
        el.activeEffectBar.classList.add("hidden");
      }
    } else {
      dismissedEffectKey = "";
      el.activeEffectBar.classList.add("hidden");
    }

    updateContextualBottomDock();
    updateOnboardingGuide();

    el.personalCashTop.textContent = formatCompactMoney(data.empire.personalCash || 0);

    // 10 Arazi Kaydırmalı Şerit Güncellemesi (v41.0 — Sahip olunanlar + sıradaki 2 kilitli arsa görünür; tümü 🗺️'de!)
    if (el.landRibbonTrack) {
      let lockedExtraShown = 0;
      el.landRibbonTrack.querySelectorAll(".land-chip").forEach((chip) => {
        const lid = chip.dataset.land;
        const isActive = activeLand === lid;
        chip.classList.toggle("active", isActive);
        chip.classList.remove("chip-far-locked");
        if (lid === "mansion") {
          const hasHome = !!(data.empire.properties && (data.empire.properties.villa || data.empire.properties.residence || data.empire.properties.city2p1 || data.empire.properties.studio));
          chip.classList.toggle("owned", hasHome);
          chip.classList.toggle("locked", !hasHome);
          chip.textContent = "🏡 Tepe";
        } else if (lid === "district_hall") {
          const isDMayor = !!(data.empire.v28 && data.empire.v28.mayor && data.empire.v28.mayor.elected);
          chip.classList.add("owned");
          chip.classList.remove("locked");
          chip.textContent = isDMayor ? "🏛️ Makamım" : "🏛️ İlçe Bld.";
        } else if (lid === "metro_hall") {
          const isMMayor = !!(data.empire.v28 && data.empire.v28.mayor && data.empire.v28.mayor.metroMayorElected);
          chip.classList.add("owned");
          chip.classList.remove("locked");
          chip.textContent = isMMayor ? "👑 Sarayım" : "👑 Büyükşehir";
        } else if (lid === "port") {
          const owned = !!(data.empire.v24 && data.empire.v24.port && data.empire.v24.port.unlocked);
          chip.classList.toggle("owned", owned);
          chip.classList.toggle("locked", !owned);
          chip.textContent = owned ? "⚓ Liman" : "🔒 Liman";
        } else if (lid === "station") {
          chip.classList.add("owned");
          chip.classList.remove("locked");
          chip.textContent = "⛽ 1";
        } else if (lid === "land2") {
          const owned = !!data.empire.land2Owned;
          chip.classList.toggle("owned", owned);
          chip.classList.toggle("locked", !owned);
          chip.textContent = owned ? "🏬 2" : "🔒 2";
        } else if (lid === "land3") {
          const owned = !!(data.empire.land3 && data.empire.land3.owned);
          chip.classList.toggle("owned", owned);
          chip.classList.toggle("locked", !owned);
          chip.textContent = owned ? "🎡 3" : "🔒 3";
        } else if (XL && data.empire.extraLands && data.empire.extraLands[lid]) {
          const st = data.empire.extraLands[lid];
          const num = lid.replace("land", "");
          const lDef = XL.getLandDef(lid);
          const isRival = !st.owned && lDef && lDef.rivalBoss;
          const pDef = st.projectKey ? XL.getProjectDef(st.projectKey) : null;
          chip.classList.toggle("owned", !!st.owned);
          chip.classList.toggle("locked", !st.owned);
          chip.textContent = !st.owned ? `${isRival ? "⚔️" : "🔒"} ${num}` : pDef ? `${pDef.emoji} ${num}` : `🏗️ ${num}`;
          if (!st.owned && !isActive) {
            lockedExtraShown++;
            if (lockedExtraShown > 2) chip.classList.add("chip-far-locked");
          }
        }
      });

      // v33.0: Açılan Komşu İlçeleri Üst Şeride Tek Dokunuşlu Kamera Geçiş Çipi Olarak Ekle!
      if (M28 && Array.isArray(M28.SURROUNDING_CITIES)) {
        const v28r = M28.ensureV28(data);
        M28.SURROUNDING_CITIES.forEach((cDef) => {
          const st = v28r.surroundingCities && v28r.surroundingCities[cDef.id];
          let dChip = el.landRibbonTrack.querySelector(`.district-jump-chip[data-distid="${cDef.id}"]`);
          if (st && st.unlocked) {
            if (!dChip) {
              dChip = document.createElement("button");
              dChip.className = "land-chip district-jump-chip owned";
              dChip.dataset.distid = cDef.id;
              dChip.addEventListener("click", () => {
                sfx.tap();
                v28r.activeCityBanner = cDef.name;
                if (is3DActive && E3D.focusDistrict) E3D.focusDistrict(cDef.wx, cDef.wz);
                showToast(`📍 ${cDef.emoji} ${cDef.name} ilçesine geçildi!`);
                updateHUD(true);
              });
              el.landRibbonTrack.appendChild(dChip);
            }
            const compD = M28.getSubCityCompletion(st);
            dChip.textContent = `${cDef.emoji} ${cDef.name.split(" ")[0]} (${compD.built}/8)`;
          } else if (dChip) {
            dChip.remove();
          }
        });
      }
    }

    syncBirdseyeProvinceBanner();

    el.openPhoneBtn.classList.toggle("locked", !data.empire.electronics.phone);
    const phIco = el.openPhoneBtn.querySelector(".fab-ico");
    const phLbl = el.openPhoneBtn.querySelector(".fab-lbl");
    if (phIco) phIco.textContent = data.empire.electronics.phone ? "📱" : "🔒";
    if (phLbl) phLbl.textContent = data.empire.electronics.phone ? "Telefon" : "Kilitli";

    if (el.holdingHubBtn && H16) {
      const mAlerts = M28 && M28.getActiveAlerts ? M28.getActiveAlerts() : {};
      const achReady = M28 && M28.hasClaimableAchievement ? M28.hasClaimableAchievement(data) : false;
      el.holdingHubBtn.classList.toggle(
        "reward-ready",
        !!(H16.hasClaimableQuest(data) || achReady || mAlerts.activeRivalMove || mAlerts.activeFlashQuest)
      );
    }
    if (el.bankCenterBtn && B36 && B36.hasBankAlert) {
      el.bankCenterBtn.classList.toggle("reward-ready", B36.hasBankAlert(data));
    }
    if (el.quickMenuStepBadge && R29) {
      el.quickMenuStepBadge.textContent = R29.getPlayerStage(data).badge;
    }
  }

  // =========================================================================
  // AKICI YÖNLÜ HAREKET VE DÖNÜŞ MOTORU
  // =========================================================================
  function rotateTowards(current, target, turnRate, dt) {
    let diff = target - current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const step = turnRate * dt;
    if (Math.abs(diff) <= step) return target;
    return current + Math.sign(diff) * step;
  }

  function moveTowards(obj, tx, ty, speed, dt) {
    const dx = tx - obj.x;
    const dy = ty - obj.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= speed * dt) {
      obj.x = tx;
      obj.y = ty;
      return true;
    }
    obj.x += (dx / dist) * speed * dt;
    obj.y += (dy / dist) * speed * dt;
    return false;
  }

  let nextStationVehUid = 1;
  function isStationEntryClear(spawnX = STATION_SPAWN_X) {
    const all = cars.slice();
    if (tanker) all.push(tanker);
    if (activeBus) all.push(activeBus);
    if (policeCruiser) all.push(policeCruiser);
    for (let i = 0; i < all.length; i++) {
      if (Math.abs(all[i].x - spawnX) < 78 && Math.abs(all[i].y - HIGHWAY_IN_Y) < 30) return false;
    }
    if (window.TrafficDirector) {
      const wx = -112 + (spawnX - 240) * 0.1;
      if (!window.TrafficDirector.isZoneClear(wx, -61.15, 13)) return false;
    }
    return true;
  }

  function followWaypoints(vehicle, dt, turnRate = 12) {
    if (!vehicle.waypoints || vehicle.waypoints.length === 0) return true;
    const wp = vehicle.waypoints[0];
    const dx = wp.x - vehicle.x;
    const dy = wp.y - vehicle.y;
    const dist = Math.hypot(dx, dy);
    let spd = wp.speed || 120;

    if (dist > 0.8) {
      const moveAngle = Math.atan2(dx, -dy);
      let diff = moveAngle - vehicle.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const effTurn = Math.abs(diff) > 1.15 ? Math.max(turnRate, 20) : turnRate;
      vehicle.angle = rotateTowards(vehicle.angle, moveAngle, effTurn, dt);

      // v42.2 — İstasyon içi TÜM araçlar arası (otomobil, tanker, otobüs, çekici, polis) güvenli mesafe!
      const ux = dx / dist;
      const uy = dy / dist;
      const others = cars.slice();
      if (tanker) others.push(tanker);
      if (activeBus) others.push(activeBus);
      if (activeTowTruck) others.push(activeTowTruck);
      if (policeCruiser) others.push(policeCruiser);
      for (let i = 0; i < others.length; i++) {
        const other = others[i];
        if (other === vehicle) continue;
        const ox = other.x - vehicle.x;
        const oy = other.y - vehicle.y;
        const fwd = ox * ux + oy * uy;
        if (fwd <= 3 || fwd > 92) continue;
        const lat = Math.abs(-ox * uy + oy * ux);
        if (lat < 26) {
          if (fwd < 68) return false;
          spd *= (fwd - 68) / 24;
        }
      }
      // Bulvar yaklaşımı ve şeridindeyken (y < 115) TrafficDirector ile şehir trafiğine tam uyum (Sıfır İç İçe Geçme!)
      if (vehicle.y < 115 && window.TrafficDirector) {
        if (!vehicle._tdUid) vehicle._tdUid = "st_v_" + (nextStationVehUid++);
        const wx = -112 + (vehicle.x - 240) * 0.1;
        const wz = -36 + (vehicle.y - 310) * 0.1;
        const vLen = (vehicle === tanker || vehicle === activeBus || vehicle.isScale) ? 9.2 : 5.4;
        const tdSpd = window.TrafficDirector.safeSpeed(vehicle._tdUid, wx, wz, ux, uy, vLen, spd * 0.1) * 10;
        if (tdSpd < spd) spd = tdSpd;
        if (spd < 1) return false;
      }
      if (Math.abs(diff) > 1.35) {
        vehicle.x += ux * spd * 0.28 * dt;
        vehicle.y += uy * spd * 0.28 * dt;
        return false;
      }
    }

    if (dist <= spd * dt) {
      vehicle.x = wp.x;
      vehicle.y = wp.y;
      if (wp.finalAngle !== undefined) vehicle.angle = wp.finalAngle;
      vehicle.waypoints.shift();
      return vehicle.waypoints.length === 0;
    }

    vehicle.x += (dx / dist) * spd * dt;
    vehicle.y += (dy / dist) * spd * dt;
    return false;
  }

  function setCarExitPath(car, fromBay = false) {
    car.state = "leaving";
    if (fromBay && !car.isLpg) {
      // Açık geçişli servis tünellerinden (Kantar, Yıkama, EV, Tamir) %100 ileri yönde çıkış!
      const southDriveY = 455;
      const eastExitX = 444;
      car.waypoints = [
        { x: car.x, y: southDriveY, speed: 98 },
        { x: eastExitX, y: southDriveY, speed: 118 },
        { x: eastExitX, y: HIGHWAY_IN_Y, speed: 132 },
        { x: STATION_EXIT_X, y: HIGHWAY_IN_Y, speed: 165 }
      ];
      return;
    }
    const p = car.pumpIdx >= 0 ? PUMPS[car.pumpIdx] : null;
    const laneY = car.isLpg ? APRON_LOW_Y : p ? p.laneY : APRON_LOW_Y;
    const pullOutX = Math.min(EXIT_X, car.x + 28);
    car.waypoints = [
      { x: pullOutX, y: laneY, speed: 108 },
      ...(pullOutX < EXIT_X - 2 ? [{ x: EXIT_X, y: laneY, speed: 128 }] : []),
      { x: EXIT_X, y: HIGHWAY_IN_Y, speed: 134 },
      { x: STATION_EXIT_X, y: HIGHWAY_IN_Y, speed: 165 }
    ];
  }

  // =========================================================================
  // ARAÇ, EV ARACI, KANTAR TIRI VE RASTGELE ÖZEL OLAY ÜRETİMİ
  // =========================================================================
  const CAR_COLORS = ["#ef4444", "#2563eb", "#f59e0b", "#10b981", "#e2e8f0", "#8b5cf6", "#ec4899", "#0ea5e9"];
  const EV_COLORS = ["#38bdf8", "#e2e8f0", "#06b6d4", "#818cf8", "#34d399"];

  function trySpawnEvCar() {
    if (!data.evUnlocked || evCar || !isStationEntryClear()) return;
    const car = {
      x: STATION_SPAWN_X,
      y: HIGHWAY_IN_Y,
      angle: Math.PI / 2,
      pumpIdx: -1,
      color: EV_COLORS[Math.floor(Math.random() * EV_COLORS.length)],
      shape: Math.random() < 0.48 ? "ev_suv" : "ev",
      state: "going_ev",
      waypoints: [
        { x: ENTRY_X, y: HIGHWAY_IN_Y, speed: 162 },
        { x: ENTRY_X, y: APRON_LOW_Y, speed: 122 },
        { x: EV_POS.carX, y: APRON_LOW_Y, speed: 110 },
        { x: EV_POS.carX, y: EV_POS.carY, speed: 92, finalAngle: Math.PI }
      ],
      serviceProg: 0,
      serviceManual: false,
      isEv: true,
      isStory: false
    };
    evCar = car;
    cars.push(car);
  }

  function trySpawnScaleTruck() {
    if (!data.scaleUnlocked || scaleCar || !isStationEntryClear()) return;
    const tons = (22 + Math.random() * 20).toFixed(1);
    const truck = {
      x: STATION_SPAWN_X,
      y: HIGHWAY_IN_Y,
      angle: Math.PI / 2,
      pumpIdx: -1,
      color: CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)],
      shape: ["truck", "container_truck", "dump_truck", "mixer"][Math.floor(Math.random() * 4)],
      state: "going_scale",
      waypoints: [
        { x: ENTRY_X, y: HIGHWAY_IN_Y, speed: 148 },
        { x: ENTRY_X, y: APRON_LOW_Y, speed: 105 },
        { x: SCALE_POS.carX, y: APRON_LOW_Y, speed: 105 },
        { x: SCALE_POS.carX, y: SCALE_POS.carY, speed: 85, finalAngle: Math.PI }
      ],
      serviceProg: 0,
      serviceManual: false,
      weightTons: tons,
      isScale: true,
      isStory: false
    };
    scaleCar = truck;
    cars.push(truck);
  }

  function trySpawnStationCar() {
    if (!isStationEntryClear()) return;
    const openPumps = [];
    for (let i = 0; i < data.pumpsUnlocked; i++) {
      const busy = cars.some((c) => c.pumpIdx === i && c.state !== "leaving");
      if (!busy) openPumps.push(i);
    }
    if (openPumps.length === 0) return;

    const chosenPump = openPumps[Math.floor(Math.random() * openPumps.length)];
    const p = PUMPS[chosenPump];

    const anyStoryOnMap = cars.some((c) => c.isStory && c.state !== "leaving");
    if (pendingSpecialReady && !anyStoryOnMap) {
      const ev = SE.generateEvent(data);
      pendingSpecialReady = false;
      servedSinceSpecial = 0;
      nextSpecialTarget = SE.nextSpecialInterval(data);

      cars.push({
        x: STATION_SPAWN_X,
        y: HIGHWAY_IN_Y,
        angle: Math.PI / 2,
        pumpIdx: chosenPump,
        color: ev.carColor,
        shape: ev.carShape || "sedan",
        state: "entering",
        waypoints: [
          { x: ENTRY_X, y: HIGHWAY_IN_Y, speed: 162 },
          { x: ENTRY_X, y: p.laneY, speed: 122 },
          { x: Math.max(ENTRY_X + 8, p.carX - 28), y: p.laneY, speed: 118 },
          { x: p.carX - 12, y: p.carY, speed: 102 },
          { x: p.carX, y: p.carY, speed: 95, finalAngle: Math.PI / 2 }
        ],
        fuelNeeded: 22,
        fuelFilled: 0,
        manualLatched: false,
        payAmount: 100,
        isStory: true,
        storyEvent: ev
      });
      return;
    }

    const isBig = chosenPump >= 2 ? Math.random() < 0.34 : Math.random() < 0.16;
    const isVip = p.isVip || (data.reputation >= 72 && Math.random() < 0.3) || (data.billboardInstalled && Math.random() < 0.25) || vipRushTimer > 0;
    const fuelReq = isBig ? 30 : 18;
    let basePay = Math.round((p.isVip ? 64 : isVip ? 48 : isBig ? 40 : 26) + (data.pumpSpeedLvl - 1) * 7);
    if (vipRushTimer > 0) basePay = Math.round(basePay * 1.4);

    const shapes = isBig
      ? ["truck", "fridge_truck", "flatbed", "camper", "school_bus"]
      : isVip
      ? ["sport", "cabrio", "supercar", "lux_suv", "classic_cabrio", "limo", "vip_van"]
      : ["sedan", "hatch", "suv", "taxi", "retro", "pickup_4x4", "dolmus", "van"];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];

    const shopBoost = M23 ? M23.getFuelPolicy(data).shopBonus : 0;
    cars.push({
      x: STATION_SPAWN_X,
      y: HIGHWAY_IN_Y,
      angle: Math.PI / 2,
      pumpIdx: chosenPump,
      color: shape === "taxi" ? "#facc15" : CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)],
      shape,
      state: "entering",
      waypoints: [
        { x: ENTRY_X, y: HIGHWAY_IN_Y, speed: 165 },
        { x: ENTRY_X, y: p.laneY, speed: 126 },
        { x: Math.max(ENTRY_X + 8, p.carX - 28), y: p.laneY, speed: 120 },
        { x: p.carX - 12, y: p.carY, speed: 104 },
        { x: p.carX, y: p.carY, speed: 96, finalAngle: Math.PI / 2 }
      ],
      fuelNeeded: fuelReq,
      fuelFilled: 0,
      manualLatched: false,
      payAmount: basePay,
      wantsMotel: data.motelUnlocked && Math.random() < 0.32 + shopBoost * 0.5,
      wantsRestaurant: data.restaurantUnlocked && Math.random() < 0.44 + shopBoost,
      wantsMarket: Math.random() < 0.45 + shopBoost,
      wantsWash: data.carWashUnlocked && !washCar && Math.random() < 0.42 + shopBoost * 0.5,
      wantsGarage: data.garageUnlocked && !garageCar && Math.random() < 0.38,
      isStory: false,
      storyEvent: null
    });
  }

  function sendDriverToPedestrianPlaza(car, forced = false) {
    const shirt = CUSTOMER_SHIRTS[Math.floor(Math.random() * CUSTOMER_SHIRTS.length)];
    const hair = CUSTOMER_HAIRS[Math.floor(Math.random() * CUSTOMER_HAIRS.length)];

    if ((car.wantsMotel || (forced && data.motelUnlocked && Math.random() < 0.35)) && motelQueue.length + motelOccupants.length < maxMotelRooms() + 2) {
      car.state = "shopping_wait";
      shoppers.push({ x: car.x - 8, y: car.y + 8, carRef: car, dest: "motel", phase: "to_dest", shirt, hair, animPhase: Math.random() * 6 });
      return true;
    }
    if ((car.wantsRestaurant || (forced && data.restaurantUnlocked && Math.random() < 0.5)) && restaurantQueue.length < 4) {
      car.state = "shopping_wait";
      shoppers.push({ x: car.x - 8, y: car.y + 8, carRef: car, dest: "restaurant", phase: "to_dest", shirt, hair, animPhase: Math.random() * 6 });
      return true;
    }
    if ((car.wantsMarket || (forced && Math.random() < 0.6)) && marketQueue < 3) {
      car.state = "shopping_wait";
      shoppers.push({ x: car.x - 8, y: car.y + 8, carRef: car, dest: "market", phase: "to_dest", shirt, hair, animPhase: Math.random() * 6 });
      return true;
    }
    return false;
  }

  // =========================================================================
  // TANKER İKMAL SİSTEMİ
  // =========================================================================
  function callFuelTanker(isAuto = false) {
    if (tanker) {
      if (!isAuto) showToast("🚛 Yakıt tankeri zaten istasyonda!");
      return;
    }
    const missing = maxFuelCapacity() - data.fuelStock;
    if (missing < 80) {
      if (!isAuto) showToast("🛢️ Ana yakıt depon zaten dolu!");
      return;
    }
    const cost = tankerRefillCost();

    if (data.cash < cost) {
      if (data.fuelStock < 35 && data.cash < 45) {
        showToast("🚛 Acil veresiye yakıt ikmali gönderildi!");
      } else {
        if (!isAuto) {
          sfx.burnFail();
          showToast(`Tanker için ${cost} ₺ gerekli!`);
        }
        return;
      }
    } else {
      data.cash -= cost;
      data.daily.tankerCost += cost;
      data.tankerDiscount = false;
    }

    sfx.doorBell();
    tanker = {
      x: STATION_SPAWN_X,
      y: HIGHWAY_IN_Y,
      angle: Math.PI / 2,
      state: "entering",
      progress: 0,
      waypoints: [
        { x: ENTRY_X, y: HIGHWAY_IN_Y, speed: 148 },
        { x: ENTRY_X, y: TANK_POS.y, speed: 98, finalAngle: Math.PI }
      ]
    };
    if (!isAuto) showToast("🚛 Yakıt Tankeri yola çıktı!");
    updateHUD();
  }

  // =========================================================================
  // v31.0 — ARAZİYE GÖRE AKILLI DEĞİŞEN 3'LÜ ALT MENÜ (BAĞLAMSAL KONTROL!)
  // =========================================================================
  function getDockConfigForActiveLand() {
    if (activeLand === "station") {
      const missingFuel = maxFuelCapacity() - data.fuelStock;
      const tCost = tankerRefillCost();
      const fuelSub =
        missingFuel < 80
          ? "Depo Dolu ✓"
          : hasFreeRefinery()
          ? "0₺ Rafineri!"
          : `Doldur (${formatCompactMoney(tCost)}₺)`;
      const staffKeys = ["ali", "murat", "hasan", "zeynep", "mehmet", "kerem", "selin", "osman", "kadir", "cemil"];
      const hasDursun = !!(data.empire && data.empire.v43 && data.empire.v43.dursunHired);
      const totalStaffSlots = C43 ? 13 : 12;
      const hiredCount =
        staffKeys.reduce((acc, k) => acc + (data.staff[k] > 0 ? 1 : 0), 0) +
        (data.dumanHired ? 1 : 0) +
        (C43 && hasDursun ? 1 : 0) +
        (data.empire.managerHired ? 1 : 0);
      return {
        badge: "⛽ 1. ARAZİ • İSTASYON",
        hint: "Yakıt, tesis ve ekip yönetimi",
        accent: "station",
        slot1: { emoji: "🚛", title: "Tanker", sub: fuelSub, warn: data.fuelStock < maxFuelCapacity() * 0.18 },
        slot2: { emoji: "🏗️", title: "İstasyon", sub: `Sv.${stationLevel()}` },
        slot3: { emoji: "👷", title: "Ekip & Müdür", sub: `${hiredCount}/${totalStaffSlots} Ekip` }
      };
    }

    if (activeLand === "land2") {
      if (!data.empire.land2Owned) {
        return {
          badge: "🏬 2. ARAZİ • SATILIK ARSA",
          hint: "Otopark & Grand AVM kurabilirsin",
          accent: "land2",
          slot1: { emoji: "🔑", title: "Tapuyu Al", sub: `${formatCompactMoney(EMP.LAND2_COST)} ₺` },
          slot2: { emoji: "🌍", title: "16 Arazi", sub: "Harita & Fiyat" },
          slot3: { emoji: "⛽", title: "1. İstasyon", sub: "İstasyona Dön" }
        };
      }
      const rentedCnt = EMP.MALL_SHOPS.filter((s) => data.empire.mallShops[s.key] && data.empire.mallShops[s.key].rented).length;
      return {
        badge: "🏬 2. ARAZİ • OTOPARK & AVM",
        hint: "2. arazi tesislerini doğrudan yönet",
        accent: "land2",
        slot1: { emoji: "🅿️", title: "Otopark", sub: data.empire.parkingUnlocked ? `Sv.${data.empire.parkingCapLvl || 1} Kapasite` : "İnşa Et" },
        slot2: { emoji: "🏬", title: "AVM & Kule", sub: data.empire.mallUnlocked ? `${rentedCnt}/${EMP.MALL_SHOPS.length} Dükkan` : "İnşa Et" },
        slot3: { emoji: "📊", title: "Kira & Bilanço", sub: "Günlük Gelir" }
      };
    }

    if (activeLand === "land3" && L3) {
      const l3 = data.empire.land3;
      if (!l3 || !l3.owned) {
        return {
          badge: "🎡 3. ARAZİ • SATILIK ARSA",
          hint: "Lunapark, Tır Filosu & Tatil Köyü",
          accent: "land3",
          slot1: { emoji: "🔑", title: "Tapuyu Al", sub: `${formatCompactMoney(L3.LAND3_COST)} ₺` },
          slot2: { emoji: "🌍", title: "16 Arazi", sub: "Harita & Fiyat" },
          slot3: { emoji: "⛽", title: "1. İstasyon", sub: "İstasyona Dön" }
        };
      }
      return {
        badge: "🎡 3. ARAZİ • LUNAPARK & FİLO",
        hint: "Go-Kart, Rafineri ve Tatil Köyü",
        accent: "land3",
        slot1: { emoji: "🏎️", title: "Lunapark", sub: l3.themeUnlocked ? `Go-Kart Sv.${l3.themeLvl || 1}` : "İnşa Et" },
        slot2: { emoji: "🚛", title: "Tır & Rafineri", sub: `${l3.fleetCount || 0}/10 Tır` },
        slot3: { emoji: "🏖️", title: "Tatil Köyü", sub: l3.resortUnlocked ? "Bungalovlar" : "İnşa Et" }
      };
    }

    if (activeLand === "district_hall") {
      const isDMayor = !!(data.empire.v28 && data.empire.v28.mayor && data.empire.v28.mayor.elected);
      return {
        badge: isDMayor ? "🏛️ MERKEZ İLÇE BELEDİYESİ • MAKAMIN" : "🏛️ MERKEZ İLÇE BELEDİYESİ (KURULU)",
        hint: isDMayor ? "İlçe bütçesi, vergi ve kamu hizmetleri" : "Görevde: Başkan Ekrem Çetin • Seçimle devral!",
        accent: "mansion",
        slot1: { emoji: "🏛️", title: "İlçe Makamı", sub: isDMayor ? "Bütçe & Vergi" : "Seçim Durumu" },
        slot2: { emoji: "🚌", title: "Kamu İşleri", sub: "Hizmet Filosu" },
        slot3: { emoji: "👑", title: "Büyükşehir", sub: "Üst Saraya Git" }
      };
    }

    if (activeLand === "metro_hall") {
      const isMMayor = !!(data.empire.v28 && data.empire.v28.mayor && data.empire.v28.mayor.metroMayorElected);
      return {
        badge: isMMayor ? "👑 BÜYÜKŞEHİR SARAYI • MAKAMIN" : "👑 BÜYÜKŞEHİR BELEDİYESİ (KURULU)",
        hint: isMMayor ? "11 ilçe hazinesi ve mega projeler" : "Görevde: Bşk. Kemal Soylu • 11 ilçe üst makamı!",
        accent: "mansion",
        slot1: { emoji: "👑", title: "Büyükşehir", sub: isMMayor ? "11 İlçe Hazine" : "İl Oy Durumu" },
        slot2: { emoji: "🚇", title: "Mega Proje", sub: "Metro & Baraj" },
        slot3: { emoji: "🦅", title: "11 İlçe Harita", sub: "Kuşbakışı Gör" }
      };
    }

    if (activeLand === "mansion") {
      const carCnt = Object.keys(data.empire.cars || {}).filter((k) => data.empire.cars[k]).length;
      return {
        badge: "🏡 MALİKANE TEPESİ",
        hint: "Patron yaşamı, malikane ve garaj",
        accent: "mansion",
        slot1: { emoji: "🏡", title: "Malikane", sub: "Havuz & Davet" },
        slot2: { emoji: "🏎️", title: "Garajım", sub: `${carCnt} Araç` },
        slot3: { emoji: "💼", title: "Şahsi Yaşam", sub: "Maaş & Emlak" }
      };
    }

    if (activeLand === "port") {
      const portUnlocked = !!(data.empire.v24 && data.empire.v24.port && data.empire.v24.port.unlocked);
      return {
        badge: "⚓ DENİZ LİMANI & BÖLGE",
        hint: "İhracat gemileri, taksi ve kulüp",
        accent: "port",
        slot1: { emoji: "⚓", title: "Liman", sub: portUnlocked ? "Gemi & İhracat" : "Kilidi Aç" },
        slot2: { emoji: "🚕", title: "Taksi Filosu", sub: "Şehir Hattı" },
        slot3: { emoji: "⚽", title: "Futbol Kulübü", sub: "Maç & Stadyum" }
      };
    }

    if (activeLand.startsWith("land") && XL) {
      const lDef = XL.getLandDef(activeLand);
      const st = data.empire.extraLands && data.empire.extraLands[activeLand];
      const num = lDef ? lDef.num : activeLand.replace("land", "");
      if (!st || !st.owned) {
        return {
          badge: `🏞️ ${num}. ARAZİ • ${lDef && lDef.rivalBoss ? "RAKİP ARSA" : "SATILIK"}`,
          hint: lDef ? lDef.name : "Yeni yatırım arsası",
          accent: "extra",
          slot1: { emoji: "🔑", title: "Arsayı Al", sub: lDef ? `${formatCompactMoney(lDef.cost)} ₺` : "Satın Al" },
          slot2: { emoji: "🌍", title: "16 Arazi", sub: "Bölge Haritası" },
          slot3: { emoji: "⛽", title: "1. İstasyon", sub: "İstasyona Dön" }
        };
      }
      const pDef = st.projectKey ? XL.getProjectDef(st.projectKey) : null;
      if (!pDef) {
        return {
          badge: `🏗️ ${num}. ARAZİ • PROJE BEKLİYOR`,
          hint: "15 farklı 3D işletmeden birini kur",
          accent: "extra",
          slot1: { emoji: "🏗️", title: "Proje Seç", sub: "15 Yapı Tipi" },
          slot2: { emoji: "🌍", title: "16 Arazi", sub: "Diğer Arsalar" },
          slot3: { emoji: "📊", title: "Bilanço", sub: "Gelir Dökümü" }
        };
      }
      const hasAuto = !!(st.staff && (st.staff.manager || (st.staff.clerk && st.staff.cleaner)));
      const curLvl = st.floorsLvl || st.level || 1;
      const ownedCount =
        1 +
        (data.empire.land2Owned ? 1 : 0) +
        (data.empire.land3 && data.empire.land3.owned ? 1 : 0) +
        Object.keys(data.empire.extraLands || {}).filter((k) => data.empire.extraLands[k] && data.empire.extraLands[k].owned).length;
      return {
        badge: `${pDef.emoji} ${num}. ARAZİ • ${pDef.name.toLocaleUpperCase("tr-TR")}`,
        hint: curLvl >= 5 ? "Maks. 5 Kat • Tam Kapasite" : `Seviye ${curLvl} işletme yönetimi`,
        accent: "extra",
        slot1: { emoji: pDef.emoji, title: "Tesisi Yönet", sub: curLvl >= 5 ? "Sv.5 Maks ✓" : `Sv.${curLvl} Yükselt` },
        slot2: { emoji: "👷", title: "Arsa Ekibi", sub: hasAuto ? "Otopilot ✓" : "Eleman Al" },
        slot3: { emoji: "🌍", title: "Tüm Arsalar", sub: `${ownedCount}/16 Harita` }
      };
    }

    return {
      badge: "⛽ 1. ARAZİ • İSTASYON",
      hint: "Yakıt, tesis ve ekip yönetimi",
      accent: "station",
      slot1: { emoji: "🚛", title: "Tanker", sub: "Depo" },
      slot2: { emoji: "🏗️", title: "İstasyon", sub: `Sv.${stationLevel()}` },
      slot3: { emoji: "👷", title: "Ekip & Müdür", sub: "Ekip" }
    };
  }

  function updateContextualBottomDock() {
    const cfg = getDockConfigForActiveLand();
    if (el.dockLandBadge) el.dockLandBadge.textContent = cfg.badge;
    if (el.dockLandHint) el.dockLandHint.textContent = cfg.hint;
    const footerEl = el.btnCallTanker && el.btnCallTanker.closest(".bottom-dock");
    if (footerEl) footerEl.dataset.landAccent = cfg.accent || "station";

    if (el.dock1Emoji) el.dock1Emoji.textContent = cfg.slot1.emoji;
    if (el.dock1Title) el.dock1Title.textContent = cfg.slot1.title;
    if (el.tankerCostSub) el.tankerCostSub.textContent = cfg.slot1.sub;
    el.btnCallTanker.classList.toggle("fuel-low", !!cfg.slot1.warn);

    if (el.dock2Emoji) el.dock2Emoji.textContent = cfg.slot2.emoji;
    if (el.dock2Title) el.dock2Title.textContent = cfg.slot2.title;
    if (el.stationLvlSub) el.stationLvlSub.textContent = cfg.slot2.sub;

    if (el.dock3Emoji) el.dock3Emoji.textContent = cfg.slot3.emoji;
    if (el.dock3Title) el.dock3Title.textContent = cfg.slot3.title;
    if (el.staffCountSub) el.staffCountSub.textContent = cfg.slot3.sub;
  }

  function syncBirdseyeProvinceBanner() {
    const banner = document.getElementById("birdseyeProvinceBanner");
    const bTitle = document.getElementById("birdseyeBannerTitle");
    const bSub = document.getElementById("birdseyeBannerSub");
    const radarBox = document.getElementById("miniRadarBox");
    const isBird = !!(is3DActive && E3D && E3D.isBirdseyeMode && E3D.isBirdseyeMode());
    if (radarBox) radarBox.classList.toggle("hidden", isBird);
    if (!banner) return;
    banner.classList.toggle("hidden", !isBird);
    if (!isBird) return;
    const tokens = M28 && M28.getAvailableDistrictUnlockTokens ? M28.getAvailableDistrictUnlockTokens(data) : 0;
    banner.classList.toggle("unlock-ready", tokens > 0);
    if (bTitle && bSub) {
      if (tokens > 0) {
        bTitle.textContent = "🎉 YENİ İLÇE KİLİT HAKKIN AÇILDI!";
        bSub.textContent = "Haritada 🔓 işaretli kilitli ilçelerden dilediğinin üstüne dokun ve aç!";
      } else {
        bTitle.textContent = "🦅 11 İLÇE KUŞBAKIŞI İL HARİTASI";
        bSub.textContent = "Açık ilçeye dokunup in • Tamamlanan ilçeler arkada kazanmaya devam eder!";
      }
    }
  }

  function toggleProvinceBirdseye() {
    sfx.tap();
    ["landsDirectoryModal", "quickMenuModal", "metropolisModal", "realCityModal", "bankCenterModal", "holdingHubModal", "land3Modal"].forEach((id) => {
      const m = document.getElementById(id);
      if (m) m.classList.add("hidden");
    });
    if (is3DActive && E3D && E3D.isBirdseyeMode && E3D.enterProvinceBirdseyeMode) {
      if (E3D.isBirdseyeMode()) {
        E3D.focusDistrict(0, 0);
        showToast("📍 1. Sahil & Otoyol İlçesine dönüldü!");
      } else {
        E3D.enterProvinceBirdseyeMode();
        const tokens = M28 && M28.getAvailableDistrictUnlockTokens ? M28.getAvailableDistrictUnlockTokens(data) : 0;
        showToast(
          tokens > 0
            ? "🎉 Haritada istediğin 🔓 kilitli ilçenin üstüne dokunup kilidini aç!"
            : "🦅 11 İlçe Kuşbakışı İl Haritası! Açık ilçelere dokunup inebilirsin."
        );
      }
      syncBirdseyeProvinceBanner();
      return;
    }
    if (XL) XL.renderLandsDirectory(data, activeLand, (selected) => switchLand(selected), empireHelpers);
    el.landsDirectoryModal.classList.remove("hidden");
  }

  window.addEventListener("provinceBirdseyeChanged", () => syncBirdseyeProvinceBanner());
  const birdExitBtn = document.getElementById("birdseyeExitBtn");
  if (birdExitBtn) {
    birdExitBtn.addEventListener("click", () => {
      sfx.tap();
      if (is3DActive && E3D && E3D.focusDistrict) E3D.focusDistrict(0, 0);
      syncBirdseyeProvinceBanner();
    });
  }

  function openLandsDirQuick() {
    toggleProvinceBirdseye();
  }

  function handleContextualDockClick(slotNum) {
    if (activeLand === "station") {
      if (slotNum === 1) callFuelTanker(false);
      else if (slotNum === 2) openUpgradesModal();
      else openStaffModal();
      return;
    }

    if (activeLand === "land2") {
      if (!data.empire.land2Owned) {
        if (slotNum === 1) EMP.handleLand2Click({ x: 300, y: 260 }, data, empireHelpers);
        else if (slotNum === 2) openLandsDirQuick();
        else switchLand("station");
      } else {
        sfx.tap();
        const st2 = EMP.get3DState ? EMP.get3DState() : null;
        if (slotNum === 1) {
          if (!data.empire.parkingUnlocked) EMP.handleLand2Click({ x: 200, y: 180 }, data, empireHelpers);
          else EMP.openLand2Modal("parking", data, empireHelpers);
        } else if (slotNum === 2) {
          if (!data.empire.mallUnlocked && st2 && st2.MALL_BOX) EMP.handleLand2Click({ x: st2.MALL_BOX.x + 12, y: st2.MALL_BOX.y + 12 }, data, empireHelpers);
          else EMP.openLand2Modal("mall", data, empireHelpers);
        } else {
          openDayReport(false);
        }
      }
      return;
    }

    if (activeLand === "land3" && L3) {
      const l3 = data.empire.land3;
      if (!l3 || !l3.owned) {
        if (slotNum === 1) L3.handleLand3Click({ x: 300, y: 260 }, data, empireHelpers);
        else if (slotNum === 2) openLandsDirQuick();
        else switchLand("station");
      } else {
        sfx.tap();
        const st3 = L3.get3DState ? L3.get3DState() : null;
        if (slotNum === 1) {
          if (!l3.themeUnlocked && st3 && st3.THEME_BOX) L3.handleLand3Click({ x: st3.THEME_BOX.x + 10, y: st3.THEME_BOX.y + 10 }, data, empireHelpers);
          else L3.openLand3Modal("theme", data, empireHelpers);
        } else if (slotNum === 2) {
          L3.openLand3Modal("fleet", data, empireHelpers);
        } else {
          if (!l3.resortUnlocked && st3 && st3.RESORT_BOX) L3.handleLand3Click({ x: st3.RESORT_BOX.x + 10, y: st3.RESORT_BOX.y + 10 }, data, empireHelpers);
          else L3.openLand3Modal("resort", data, empireHelpers);
        }
      }
      return;
    }

    if (activeLand === "district_hall") {
      sfx.tap();
      if (M28 && M28.openCityHallModal) {
        if (slotNum === 1) M28.openCityHallModal("district_hall", data, m28Helpers);
        else if (slotNum === 2) {
          M28.setMetroTab("services");
          M28.renderMetropolisModal(data, m28Helpers);
          el.metropolisModal.classList.remove("hidden");
        } else {
          switchLand("metro_hall");
        }
      }
      return;
    }

    if (activeLand === "metro_hall") {
      sfx.tap();
      if (slotNum === 3) {
        toggleProvinceBirdseye();
      } else if (M28 && M28.openCityHallModal) {
        M28.openCityHallModal("metro_hall", data, m28Helpers);
      }
      return;
    }

    if (activeLand === "mansion") {
      sfx.tap();
      if (slotNum === 1 && C24) {
        C24.openDistrictModal("mansion", data, v24Helpers);
      } else if (slotNum === 2) {
        EMP.setCityTab("cars");
        EMP.renderCityModal(data, empireHelpers);
        el.cityModal.classList.remove("hidden");
      } else {
        EMP.setCityTab("salary");
        EMP.renderCityModal(data, empireHelpers);
        el.cityModal.classList.remove("hidden");
      }
      return;
    }

    if (activeLand === "port") {
      sfx.tap();
      if (C24) {
        if (slotNum === 1) C24.openDistrictModal("port", data, v24Helpers);
        else if (slotNum === 2) C24.openDistrictModal("taxi", data, v24Helpers);
        else C24.openDistrictModal("club", data, v24Helpers);
      }
      return;
    }

    if (activeLand.startsWith("land") && XL) {
      const st = data.empire.extraLands && data.empire.extraLands[activeLand];
      if (!st || !st.owned) {
        if (slotNum === 1) XL.openExtraLandModal(activeLand, data, empireHelpers);
        else if (slotNum === 2) openLandsDirQuick();
        else switchLand("station");
      } else if (!st.projectKey) {
        if (slotNum === 1) XL.openExtraLandModal(activeLand, data, empireHelpers);
        else if (slotNum === 2) openLandsDirQuick();
        else openDayReport(false);
      } else {
        if (slotNum === 1 || slotNum === 2) XL.openExtraLandModal(activeLand, data, empireHelpers);
        else openLandsDirQuick();
      }
      return;
    }

    if (slotNum === 1) callFuelTanker(false);
    else if (slotNum === 2) openUpgradesModal();
    else openStaffModal();
  }

  el.btnCallTanker.addEventListener("click", () => handleContextualDockClick(1));

  // =========================================================================
  // GÜN SONU & CANLI KÂR / ZARAR RAPORU
  // =========================================================================
  function openDayReport(isDayEnd = false) {
    reportPaused = true;
    const d = data.daily;
    const wages = calcDailyStaffWages();
    const utility = calcDailyUtilityCost();

    const washRev = d.washIncome || 0;
    const garageRev = d.garageIncome || 0;
    const lpgRev = d.lpgIncome || 0;
    const towRev = d.towIncome || 0;
    const busRev = d.busBakeryIncome || 0;
    const samovarRev = d.samovarIncome || 0;

    // 1. Arazi (İstasyon) Alt Toplamı
    const stationSubTotal =
      d.fuelIncome +
      lpgRev +
      d.evIncome +
      towRev +
      washRev +
      garageRev +
      d.marketIncome +
      d.restaurantIncome +
      d.motelIncome +
      d.scaleIncome +
      busRev +
      samovarRev +
      d.eventIncome;

    // 2. Arazi (Otopark + Otoyol AVM + Lojistik & Plaza) Alt Toplamı
    const parkingRev = d.parkingIncome || 0;
    const mallRev = d.mallIncome || 0;
    const logisticsRev = d.logisticsIncome || 0;
    const officeRev = d.officeIncome || 0;
    const towersFallback = Math.max(0, (d.land2Income || 0) - mallRev - logisticsRev - officeRev);
    const land2SubTotal = parkingRev + mallRev + logisticsRev + officeRev + towersFallback;

    // 3. Arazi (Go-Kart & Lunapark + Rafineri + Tır Filosu + Tatil Köyü) Alt Toplamı
    const l3ThemeRev = d.land3ThemeIncome || 0;
    const l3RefRev = d.land3RefineryIncome || 0;
    const l3FleetRev = d.land3FleetIncome || 0;
    const l3ResortRev = d.land3ResortIncome || 0;
    const land3SubTotal = l3ThemeRev + l3RefRev + l3FleetRev + l3ResortRev;

    // 4..10 Araziler Alt Toplamı & Satırları
    const extMap = d.extraLandIncomes || {};
    let extraSubTotal = 0;
    let extraLinesHtml = "";
    if (XL && data.empire.extraLands) {
      XL.EXTRA_LANDS.forEach((l) => {
        const st = data.empire.extraLands[l.id];
        const earned = extMap[l.id] || 0;
        extraSubTotal += earned;
        if ((st && st.owned) || earned > 0) {
          const pDef = st && st.projectKey ? XL.getProjectDef(st.projectKey) : null;
          const lbl = pDef ? `${pDef.emoji} ${l.num}. Arazi (${pDef.name})` : `🏞️ ${l.num}. Arazi (Boş Tapu)`;
          extraLinesHtml += `<div class="rep-row"><span>${lbl}</span><span class="val-pos">+${Math.round(earned).toLocaleString("tr-TR")} ₺</span></div>`;
        }
      });
    }
    if (!extraLinesHtml) {
      extraLinesHtml = `<div class="rep-row"><span style="color:#94a3b8;">Henüz 4.–16. arazi satın alınmadı</span><span>0 ₺</span></div>`;
    }

    const rivalRev = d.rivalIncome || 0;
    const tenderRev = d.tenderIncome || 0;
    const emergRev = d.emergencyIncome || 0;
    const taxiRev = d.taxiIncome || 0;
    const portRev = d.portIncome || 0;
    const clubRev = d.clubIncome || 0;
    const tramRev = d.tramIncome || 0;
    const courierRev = d.courierIncome || 0;
    const franRev = d.franchiseIncome || 0;
    const flipRev = d.carFlipIncome || 0;
    const multiCityRev = d.multiCityIncome || 0;
    const realCityRev = d.realCityIncome || 0;
    const neighborhoodRev = d.neighborhoodIncome || 0;
    let bankLendRev = d.bankLoanIncome || 0;
    let metroExtraRev = courierRev + franRev + flipRev + multiCityRev + realCityRev + neighborhoodRev + bankLendRev;
    let muniRepSummary = null;
    let totalRev =
      stationSubTotal +
      land2SubTotal +
      land3SubTotal +
      extraSubTotal +
      rivalRev +
      tenderRev +
      emergRev +
      taxiRev +
      portRev +
      clubRev +
      metroExtraRev;
    let loanPayAmt = 0;
    if (!isDayEnd && data.empire.v16 && data.empire.v16.activeLoan) {
      loanPayAmt = data.empire.v16.activeLoan.dailyPay || 0;
    }
    const dailyRent = EMP.calcDailyRent(data.empire);
    const sal = EMP.calcSalaryBreakdown(data.empire);
    let paidSalary = 0;

    if (isDayEnd) {
      const endDeduction = wages.total + utility;
      data.cash = Math.max(0, data.cash - endDeduction);

      // Tüm Arazilerden Belirlenen Şahsi Maaşlar Şirket Kasasından Şahsi Cüzdanına Yatar!
      paidSalary = Math.min(Math.floor(data.cash), sal.total);
      data.cash -= paidSalary;
      data.empire.personalCash += paidSalary + dailyRent;

      if (H16 && data.empire.v16) {
        const v16Sum = H16.onDayRollover(data);
        loanPayAmt = v16Sum.loanPaid || 0;
        pendingNextSpecialDayTitle = v16Sum.newSpecialDay ? v16Sum.newSpecialDay.title : null;
      }
      if (M23) M23.onDayRollover(data);
      if (M28) {
        const s28 = M28.onDayRollover(data);
        d.vaultInterest = s28.vaultInterest || 0;
      }
      if (R29) {
        const s29 = R29.onDayRollover(data);
        bankLendRev = s29.bankInterestCollected || 0;
        d.bankLoanIncome = bankLendRev;
        metroExtraRev += bankLendRev;
        totalRev += bankLendRev;
        muniRepSummary = s29.muniSummary || null;
      }
      if (L37) {
        L37.onDayRollover(data, m28Helpers);
      }

      el.repModalTitle.textContent = `📊 Gün ${data.dayNumber} Ayrıntılı Kazanç Raporu`;
      el.repModalBadge.textContent = "Vardiya Kapandı";
      const nextDayNum = data.dayNumber + 1;
      const last1 = nextDayNum % 10;
      const last2 = nextDayNum % 100;
      let trSuf = "E";
      if (last1 === 6) trSuf = "YA";
      else if (last1 === 9) trSuf = "A";
      else if (last1 === 2 || last1 === 7) trSuf = "YE";
      else if (last1 === 0) {
        if (last2 === 10 || last2 === 30 || last2 === 40 || last2 === 60 || last2 === 90) trSuf = "A";
        else if (last2 === 20 || last2 === 50) trSuf = "YE";
        else trSuf = "E";
      }
      el.closeDayReportBtn.textContent = `GÜN ${nextDayNum}'${trSuf} BAŞLA ➔`;
    } else {
      paidSalary = sal.total;
      el.repModalTitle.textContent = `📊 Gün ${data.dayNumber} Ayrıntılı Canlı Bilanço`;
      el.repModalBadge.textContent = "Anlık Döküm";
      el.closeDayReportBtn.textContent = "HARİTAYA DÖN ➔";
    }
    const preTaxCost = d.tankerCost + wages.total + utility + d.eventLoss + loanPayAmt;
    const preTaxNet = totalRev - preTaxCost;
    const corpTax = preTaxNet > 800 ? Math.round((preTaxNet - 800) * 0.08) : 0;
    if (isDayEnd && corpTax > 0) {
      data.cash = Math.max(0, data.cash - corpTax);
    }
    const totalCost = preTaxCost + corpTax;
    const net = totalRev - totalCost;

    const fmtTR = (val) => Math.round(Number(val) || 0).toLocaleString("tr-TR");
    // AVM Dükkanlarının Tek Tek Kira Dökümü
    const shopIncomes = d.mallShopIncomes || {};
    const mallShopLines = EMP.MALL_SHOPS
      .filter((sh) => (data.empire.mallShops[sh.key] && data.empire.mallShops[sh.key].rented) || shopIncomes[sh.key])
      .map((sh) => `<div class="rep-row" style="font-size:12.5px; color:#cbd5e1; padding-left:10px;"><span>↳ ${sh.emoji} ${sh.name}</span><span class="val-pos">+${fmtTR(shopIncomes[sh.key] || 0)} ₺</span></div>`)
      .join("");

    const wageLines =
      wages.breakdown.length > 0
        ? wages.breakdown
            .map((b) => `<div class="rep-row"><span>• ${b.label}</span><span class="val-neg">-${fmtTR(b.amount)} ₺</span></div>`)
            .join("")
        : `<div class="rep-row"><span>• Çalışan maaşı yok (Tek çalışıyorsun)</span><span>0 ₺</span></div>`;

    el.dayReportContent.innerHTML = `
      <!-- 1. ARAZİ DÖKÜMÜ -->
      <div class="rep-section">
        <h4>⛽ 1. ARAZİ — İSTASYON GELİRLERİ (+${fmtTR(stationSubTotal)} ₺)</h4>
        <div class="rep-row"><span>⛽ Benzin &amp; Mazot (${d.carsServed} araç)</span><span class="val-pos">+${fmtTR(d.fuelIncome)} ₺</span></div>
        <div class="rep-row"><span>🔵 LPG / Otogaz (${d.lpgServed || 0} araç)</span><span class="val-pos">+${fmtTR(lpgRev)} ₺</span></div>
        <div class="rep-row"><span>⚡ EV Hızlı Şarj (${d.evServed} araç)</span><span class="val-pos">+${fmtTR(d.evIncome)} ₺</span></div>
        <div class="rep-row"><span>🚜 7/24 Oto Çekici (${d.towRescues || 0} kurtarma)</span><span class="val-pos">+${fmtTR(towRev)} ₺</span></div>
        <div class="rep-row"><span>🚿 Oto Yıkama (${d.washServed || 0} araç)</span><span class="val-pos">+${fmtTR(washRev)} ₺</span></div>
        <div class="rep-row"><span>🔧 Tamirhane (${d.garageServed || 0} onarım)</span><span class="val-pos">+${fmtTR(garageRev)} ₺</span></div>
        <div class="rep-row"><span>🏪 7/24 Market (${d.marketServed} satış)</span><span class="val-pos">+${fmtTR(d.marketIncome)} ₺</span></div>
        <div class="rep-row"><span>🍽️ Yol Restoranı (${d.dishesServed} porsiyon)</span><span class="val-pos">+${fmtTR(d.restaurantIncome)} ₺</span></div>
        <div class="rep-row"><span>🏨 Mini Motel (${d.motelGuests} oda)</span><span class="val-pos">+${fmtTR(d.motelIncome)} ₺</span></div>
        <div class="rep-row"><span>🚛 Tır Kantarı (${d.trucksWeighed} tır)</span><span class="val-pos">+${fmtTR(d.scaleIncome)} ₺</span></div>
        <div class="rep-row"><span>🚌 Otobüs Peronu &amp; 🥖 Fırın (${d.busesServed || 0} otobüs)</span><span class="val-pos">+${fmtTR(busRev)} ₺</span></div>
        ${samovarRev > 0 ? `<div class="rep-row"><span>🫖 Hava-Su &amp; Karadeniz Semaveri (${d.samovarServed || 0} ikram)</span><span class="val-pos">+${fmtTR(samovarRev)} ₺</span></div>` : ""}
        <div class="rep-row"><span>🕵️ Özel Olay Ödülleri</span><span class="val-pos">+${fmtTR(d.eventIncome)} ₺</span></div>
      </div>

      <!-- 2. ARAZİ DÖKÜMÜ -->
      <div class="rep-section" style="border-color:#38bdf8;">
        <h4>🛍️ 2. ARAZİ — OTOPARK &amp; AVM GELİRLERİ (+${fmtTR(land2SubTotal)} ₺)</h4>
        <div class="rep-row"><span>🅿️ Ücretli Otopark Gişesi (${d.parkingCount || 0} araç)</span><span class="val-pos">+${fmtTR(parkingRev)} ₺</span></div>
        <div class="rep-row"><span>🏬 Otoyol AVM Toplam Kira</span><span class="val-pos">+${fmtTR(mallRev)} ₺</span></div>
        ${mallShopLines}
        <div class="rep-row"><span>📦 E-Ticaret Lojistik Deposu</span><span class="val-pos">+${fmtTR(logisticsRev + towersFallback)} ₺</span></div>
        <div class="rep-row"><span>🏢 İş Merkezi &amp; Plaza Kulesi</span><span class="val-pos">+${fmtTR(officeRev)} ₺</span></div>
      </div>

      <!-- 3. ARAZİ DÖKÜMÜ -->
      <div class="rep-section" style="border-color:#a855f7;">
        <h4>🎡 3. ARAZİ — PARK, FİLO &amp; TATİL KÖYÜ (+${fmtTR(land3SubTotal)} ₺)</h4>
        <div class="rep-row"><span>🏎️ Go-Kart &amp; 🎡 Lunapark Biletleri</span><span class="val-pos">+${fmtTR(l3ThemeRev)} ₺</span></div>
        <div class="rep-row"><span>🛢️ Yakıt Rafinerisi (${hasFreeRefinery() ? "Tanker 0₺!" : "Kapalı"})</span><span class="val-pos">+${fmtTR(l3RefRev)} ₺</span></div>
        <div class="rep-row"><span>🚛 Kendi Tır Filomuz (${d.land3FleetTrips || 0} sefer)</span><span class="val-pos">+${fmtTR(l3FleetRev)} ₺</span></div>
        <div class="rep-row"><span>🏖️ Bungalov &amp; Termal Köy Kiraları</span><span class="val-pos">+${fmtTR(l3ResortRev)} ₺</span></div>
      </div>

      <!-- 4..16 ARAZİLER & ÖZEL HOLDİNG GELİRLERİ DÖKÜMÜ -->
      <div class="rep-section" style="border-color:#facc15;">
        <h4>🗺️ 4.–16. ARAZİLER &amp; ŞEHİR TİCARETİ (+${fmtTR(extraSubTotal + metroExtraRev)} ₺)</h4>
        ${extraLinesHtml}
        ${courierRev > 0 ? `<div class="rep-row" style="border-top:1px solid #334155; padding-top:4px; margin-top:4px;"><span>🛵 3D Motokurye &amp; Paket Servis Ağı</span><span class="val-pos">+${fmtTR(courierRev)} ₺</span></div>` : ""}
        ${franRev > 0 ? `<div class="rep-row"><span>⛽ Ülke Çapında Bayilik (Franchise)</span><span class="val-pos">+${fmtTR(franRev)} ₺</span></div>` : ""}
        ${flipRev > 0 ? `<div class="rep-row"><span>🚗 2. El Oto Pazarı Al-Sat Kârı</span><span class="val-pos">+${fmtTR(flipRev)} ₺</span></div>` : ""}
        ${multiCityRev > 0 ? `<div class="rep-row"><span>🌍 Çevre Şehirler (1+10 Harita)</span><span class="val-pos">+${fmtTR(multiCityRev)} ₺</span></div>` : ""}
        ${realCityRev > 0 ? `<div class="rep-row"><span>🏪 Çarşı, Müteahhitlik, Sahil &amp; Uçuş</span><span class="val-pos">+${fmtTR(realCityRev)} ₺</span></div>` : ""}
        ${neighborhoodRev > 0 ? `<div class="rep-row"><span>🏘️ Mahalle Kiraları, Ring &amp; Arıza İkramiyesi</span><span class="val-pos">+${fmtTR(neighborhoodRev)} ₺</span></div>` : ""}
        ${bankLendRev > 0 ? `<div class="rep-row"><span>🏦 Kendi Kredi Bankan Tahsilatı</span><span class="val-pos">+${fmtTR(bankLendRev)} ₺</span></div>` : ""}
        ${d.vaultInterest > 0 ? `<div class="rep-row"><span>🔐 Merkez Bankası Vadeli Kasa Faizi (+%4)</span><span class="val-pos">+${fmtTR(d.vaultInterest)} ₺</span></div>` : ""}
        ${rivalRev > 0 ? `<div class="rep-row" style="border-top:1px solid #334155; padding-top:4px; margin-top:4px;"><span>🏆 Devralınan Rakip Holdingler</span><span class="val-pos">+${fmtTR(rivalRev)} ₺</span></div>` : ""}
        ${tenderRev > 0 ? `<div class="rep-row"><span>🔨 Kazanılan İhale Sözleşmeleri</span><span class="val-pos">+${fmtTR(tenderRev)} ₺</span></div>` : ""}
        ${emergRev > 0 ? `<div class="rep-row"><span>🚑 Şehir Acil Müdahale Ödülleri</span><span class="val-pos">+${fmtTR(emergRev)} ₺</span></div>` : ""}
        ${taxiRev > 0 ? `<div class="rep-row"><span>🚕 Şehir İçi Taksi &amp; Dolmuş Hattı</span><span class="val-pos">+${fmtTR(taxiRev)} ₺</span></div>` : ""}
        ${portRev > 0 ? `<div class="rep-row"><span>⚓ Uluslararası Liman &amp; Kruvaziyer</span><span class="val-pos">+${fmtTR(portRev)} ₺</span></div>` : ""}
        ${clubRev > 0 ? `<div class="rep-row"><span>⚽ Futbol Kulübü Maç &amp; Yayın Geliri</span><span class="val-pos">+${fmtTR(clubRev)} ₺</span></div>` : ""}
      </div>

      ${data.empire.v28 && data.empire.v28.mayor && data.empire.v28.mayor.elected && data.empire.v29 ? `
      <!-- BELEDİYE KAMU BÜTÇESİ (ŞİRKET KASASINDAN AYRI!) -->
      <div class="rep-section" style="border-color:#c084fc;">
        <h4>🏛️ BELEDİYE BÜTÇESİ &amp; VERGİ HAZİNESİ (Ayrı Kamu Kasası)</h4>
        <div class="rep-row"><span>🏛️ Güncel Belediye Hazinesi</span><strong style="color:#fde047;">${fmtTR(data.empire.v29.municipal.budget || 0)} ₺</strong></div>
        <div class="rep-row"><span>🏠 Toplanan Emlak &amp; Esnaf Vergileri</span><span class="val-pos">+${fmtTR(muniRepSummary ? muniRepSummary.taxIn : data.empire.v29.municipal.dailyTaxIn || 0)} ₺</span></div>
        <div class="rep-row"><span>🎫 Tramvay, Otobüs, Köprü &amp; Su Geliri</span><span class="val-pos">+${fmtTR((muniRepSummary ? muniRepSummary.transitIn : data.empire.v29.municipal.dailyTransitIn || 0) + tramRev)} ₺</span></div>
        ${muniRepSummary && muniRepSummary.stateGrant > 0 ? `<div class="rep-row"><span>🏛️ İller Bankası Nüfus Ödeneği</span><span class="val-pos">+${fmtTR(muniRepSummary.stateGrant)} ₺</span></div>` : ""}
      </div>
      ` : ""}

      <!-- GİDERLER -->
      <div class="rep-section">
        <h4>📉 ŞİRKET GİDERLERİ (-${fmtTR(totalCost)} ₺)</h4>
        <div class="rep-row"><span>🚛 Tanker Yakıt Alımı${hasFreeRefinery() ? " (Rafineri Bedava!)" : ""}</span><span class="val-neg">-${fmtTR(d.tankerCost)} ₺</span></div>
        <div class="rep-row"><span>⚡ Elektrik &amp; Tesis Gideri${data.solarInstalled ? " (Güneş %45 İnd.)" : ""}</span><span class="val-neg">-${fmtTR(utility)} ₺</span></div>
        ${corpTax > 0 ? `<div class="rep-row"><span>🏛️ Kurumsal KDV &amp; Maliye Stopajı (%8)</span><span class="val-neg">-${fmtTR(corpTax)} ₺</span></div>` : ""}
        ${loanPayAmt > 0 ? `<div class="rep-row"><span>🏦 Kurumsal Banka Kredi Taksiti</span><span class="val-neg">-${fmtTR(loanPayAmt)} ₺</span></div>` : ""}
        <div class="rep-row"><span>❌ Olay / Ceza Kayıpları</span><span class="val-neg">-${fmtTR(d.eventLoss)} ₺</span></div>
        <div class="rep-row" style="margin-top:4px; border-top:1px solid #334155; padding-top:5px;">
          <span><strong>👷 Eleman &amp; Müdür Maaşları (${isDayEnd ? "Ödendi" : "Gün Sonu"})</strong></span>
          <span class="val-neg">-${fmtTR(wages.total)} ₺</span>
        </div>
        ${wageLines}
      </div>

      <!-- ŞAHSİ CÜZDAN -->
      <div class="rep-section" style="border-color:#22c55e;">
        <h4>💳 PATRON ŞAHSİ CÜZDAN (${isDayEnd ? "Yatırıldı!" : "Gün Sonu Yatar"})</h4>
        <div class="rep-row"><span>⛽ 1. İstasyon Maaşın</span><span class="val-pos">+${fmtTR(sal.stationSal)} ₺</span></div>
        <div class="rep-row"><span>🅿️ Ücretli Otopark Maaşın</span><span class="val-pos">+${fmtTR(sal.parkingSal)} ₺</span></div>
        <div class="rep-row"><span>🏬 2. Arazi &amp; AVM Maaşın</span><span class="val-pos">+${fmtTR(sal.land2Sal)} ₺</span></div>
        <div class="rep-row"><span>🎡 3. Arazi Maaşın</span><span class="val-pos">+${fmtTR(sal.land3Sal || 0)} ₺</span></div>
        <div class="rep-row"><span>🗺️ 4.–16. Araziler Maaşın</span><span class="val-pos">+${fmtTR(sal.extraSal || 0)} ₺</span></div>
        <div class="rep-row"><span>🏠 Emlak, VIP Yat &amp; SONH Temettü</span><span class="val-pos">+${fmtTR(dailyRent)} ₺</span></div>
        <div class="rep-row" style="border-top:1px solid #334155; padding-top:4px; margin-top:3px;">
          <span><strong>💼 Toplam Yatırılan Maaş</strong></span>
          <span class="val-pos">+${fmtTR(paidSalary)} ₺</span>
        </div>
        <div class="rep-row"><span><strong>💳 Güncel Şahsi Cüzdanın</strong></span><span class="val-pos">${fmtTR(data.empire.personalCash)} ₺</span></div>
      </div>

      <div class="rep-net-box ${net < 0 ? "loss" : ""}">
        ${net >= 0 ? `📈 ŞİRKET NET KÂR: +${fmtTR(net)} ₺` : `📉 ŞİRKET NET ZARAR: ${fmtTR(net)} ₺`}
        <div style="font-size:12px; font-weight:700; color:#e2e8f0; margin-top:4px;">
          Şirket Kasası: ${fmtTR(data.cash)} ₺ • ⭐ İtibar: ${fmtTR(data.reputation)} • 🛡️ Güvenlik: ${fmtTR(data.security)}
        </div>
      </div>
      ${
        isDayEnd && window.AdMobV44 && window.AdMobV44.isAvailable()
          ? `<button id="dayReportRewardAdBtn" class="v32-btn gold" style="width:100%; margin-top:10px; padding:12px; font-size:13px; font-weight:900;">🎬 REKLAM İZLE → +%25 GÜNLÜK BONUS (+${fmtTR(Math.max(500, Math.round(totalRev * 0.25)))} ₺)</button>`
          : ""
      }
    `;

    el.dayReportModal.dataset.isDayEnd = isDayEnd ? "1" : "0";
    el.dayReportModal.dataset.rewardedClaimed = "0";
    const rewardAdBtn = document.getElementById("dayReportRewardAdBtn");
    if (rewardAdBtn && window.AdMobV44) {
      const adBonusAmt = Math.max(500, Math.round(totalRev * 0.25));
      rewardAdBtn.addEventListener("click", () => {
        if (rewardAdBtn.disabled) return;
        rewardAdBtn.disabled = true;
        rewardAdBtn.textContent = "⏳ Reklam hazırlanıyor...";
        window.AdMobV44.showRewarded(
          () => {
            data.cash += adBonusAmt;
            el.dayReportModal.dataset.rewardedClaimed = "1";
            rewardAdBtn.textContent = `✅ +${fmtTR(adBonusAmt)} ₺ Reklam Bonusu Kasaya Eklendi!`;
            if (sfx && sfx.cash) sfx.cash();
            showToast(`🎬 Ödüllü Reklam Bonusu: +${fmtTR(adBonusAmt)} ₺ şirket kasasına eklendi!`);
            saveGame();
            updateHUD();
          },
          (errMsg) => {
            rewardAdBtn.disabled = false;
            rewardAdBtn.textContent = `🎬 REKLAM İZLE → +%25 GÜNLÜK BONUS (+${fmtTR(adBonusAmt)} ₺)`;
            showToast(`⚠️ ${errMsg}`);
          }
        );
      });
    }
    el.dayReportModal.classList.remove("hidden");
    updateHUD();
  }

  el.reportBtn.addEventListener("click", () => {
    sfx.tap();
    openDayReport(false);
  });

  el.closeDayReportBtn.addEventListener("click", () => {
    sfx.tap();
    const wasDayEnd = el.dayReportModal.dataset.isDayEnd === "1";
    const rewardedClaimed = el.dayReportModal.dataset.rewardedClaimed === "1";
    const finishedDay = data.dayNumber;
    el.dayReportModal.classList.add("hidden");
    if (wasDayEnd) {
      data.dayNumber += 1;
      data.daily = createEmptyDailyStats();
      saveGame();
      if (pendingNextSpecialDayTitle) {
        showToast(`🌅 Gün ${data.dayNumber} — ${pendingNextSpecialDayTitle}`);
        pendingNextSpecialDayTitle = null;
      } else {
        showToast(`🌅 Gün ${data.dayNumber} başladı! Bol kazançlı vardiyalar!`);
      }
      if (window.AdMobV44 && window.AdMobV44.maybeShowInterstitial) {
        window.AdMobV44.maybeShowInterstitial(finishedDay, rewardedClaimed);
      }
    }
    reportPaused = false;
    updateHUD();
  });

  // =========================================================================
  // DÜNYA GÜNCELLEMESİ (60 FPS)
  // =========================================================================
  function updateWorld(dt) {
    if (reportPaused) return;

    shiftClock += dt / 120;
    if (shiftClock >= 1) {
      shiftClock = 0;
      sfx.perfectHit();
      openDayReport(true);
      return;
    }

    if (vipRushTimer > 0) vipRushTimer = Math.max(0, vipRushTimer - dt);
    if (policePatrolTimer > 0) policePatrolTimer = Math.max(0, policePatrolTimer - dt);
    if (slowTrafficTimer > 0) slowTrafficTimer = Math.max(0, slowTrafficTimer - dt);

    if (!powerOutage && !data.solarInstalled && policePatrolTimer <= 0 && data.security < 35) {
      crisisCheckTimer -= dt;
      if (crisisCheckTimer <= 0) {
        crisisCheckTimer = 42 + Math.random() * 25;
        const riskChance = data.camerasInstalled ? 0.2 : 0.45;
        if (Math.random() < riskChance) {
          powerOutage = true;
          sfx.burnFail();
          showToast("⚡ Düşük güvenlik yüzünden şalter indirildi! Marketten sigortayı aç!");
        }
      }
    }

    if (data.autoTanker && !tanker && data.fuelStock < maxFuelCapacity() * 0.16 && data.cash >= tankerRefillCost()) {
      callFuelTanker(true);
    }

    // 2. Arazi & Borsa Canlı Güncellemesi + v16 Holding + v23 + v24 Şehir Bölgeleri + v28 Büyükşehir
    if (H16) H16.updateV16(dt, data);
    if (M23) M23.updateV23(dt, data, v23Helpers);
    if (C24) C24.updateV24(dt, data, v24Helpers);
    if (M28) M28.updateV28(dt, data, m28Helpers);
    if (R29) R29.updateV29(dt, data, m28Helpers);
    if (C43) {
      C43.updateV43(dt, data, {
        sfx,
        saveGame,
        updateHUD,
        showToast,
        payForBusiness,
        openPopulationHub: () => {
          if (M28 && el.metropolisModal) {
            M28.setMetroTab("population");
            M28.renderMetropolisModal(data, m28Helpers);
            el.metropolisModal.classList.remove("hidden");
          }
        },
        openStationUpgrades: () => openUpgradesModal(false),
        onRingPassengersArrived: (cnt) => {
          marketQueue = Math.min(5, marketQueue + Math.max(1, cnt));
          if (data.restaurantUnlocked && restaurantQueue.length < 5) {
            restaurantQueue.push(pickRestaurantDish());
            if (cnt >= 3 && restaurantQueue.length < 5) restaurantQueue.push(pickRestaurantDish());
          }
        }
      });
    }
    if (L37) L37.updateV37(dt, data, v23Helpers);
    if (G38) G38.updateV38(dt, data, m28Helpers);
    if (R39) {
      R39.updateV39(dt, data, {
        sfx,
        saveGame,
        updateHUD,
        showToast,
        maxFuelCapacity
      });
    }
    EMP.updateEmpire(dt, data, {
      onStockTick() {
        if (!el.phoneModal.classList.contains("hidden")) {
          EMP.renderPhoneModal(data, empireHelpers);
        }
      },
      onStockSurge() {
        saveGame();
        updateHUD();
        showToast("🚀 BORSA PATLADI! Tüm hisseler anlık +%1000 yükseldi! 📱 Telefon -> Borsa'ya bak!");
      },
      onLand2Earn() {
        saveGame();
      }
    });

    // 👔 SAKİN VE TEMKİNLİ İSTASYON MÜDÜRÜ KEMAL BEY OTOPİLOT SİSTEMİ
    // Çok acil bir kriz olmadıkça patronu ASLA rahatsız etmez, istasyonu sessizce yönetir!
    if (kemalEmergencyCooldown > 0) kemalEmergencyCooldown = Math.max(0, kemalEmergencyCooldown - dt);

    if (data.empire.managerHired) {
      // 1. Depo %22'nin altına inerse sessizce tanker çağırır!
      if (!tanker && data.fuelStock < maxFuelCapacity() * 0.22 && data.cash >= tankerRefillCost()) {
        callFuelTanker(true);
        EMP.addManagerLog(data.empire, "👔 Kemal Bey: Depo %22 altına inince yakıt tankerini sessizce çağırdım.");
      }

      // 2. Elektrik kesilirse patronu aramak yerine şalteri 2 saniyede kendi kaldırır!
      if (powerOutage) {
        kemalOutageFixTimer += dt;
        if (kemalOutageFixTimer >= 2.0) {
          powerOutage = false;
          kemalOutageFixTimer = 0;
          EMP.addManagerLog(data.empire, "👔 Kemal Bey: İstasyonda sigorta attı, sizi rahatsız etmeden hemen açtım.");
        }
      } else {
        kemalOutageFixTimer = 0;
      }

      // 3. 2. veya 3. arazideyken tüm istasyon tesislerini kesintisiz çalıştırır!
      if (activeLand !== "station") {
        cars.forEach((c) => {
          if (!c.isStory && c.pumpIdx >= 0 && (c.state === "waiting_fuel" || c.state === "fueling") && data.fuelStock > 1) {
            c.manualLatched = true;
          }
          if ((c.state === "charging" || c.state === "weighing" || c.state === "washing" || c.state === "repairing" || c.state === "lpg_filling") && !c.serviceManual) {
            c.serviceManual = true;
          }
        });
        if (marketQueue > 0 && data.staff.zeynep === 0 && !powerOutage) completeOneMarketSale();
        if (restaurantQueue.length > 0 && data.staff.mehmet === 0 && !powerOutage) completeOneRestaurantOrder();
        if (motelQueue.length > 0 && data.staff.selin === 0 && motelOccupants.length < maxMotelRooms() && !powerOutage) checkInOneMotelGuest();
      }

      // 4. Özel Müşteriler: %95'ini sessizce kendisi çözer; sadece ÇOK ACİL nadir krizlerde (4-5 dakikada en fazla 1 kez) arar!
      const waitingStory = cars.find((c) => c.isStory && c.state === "story_wait");
      const RARE_EMERGENCY_FAMILIES = ["followup_police", "sabotage_tech"];

      if (waitingStory) {
        waitingStory.managerWait = (waitingStory.managerWait || 0) + dt;
        if (waitingStory.isRareEmergency === undefined) {
          const isSevereType = RARE_EMERGENCY_FAMILIES.includes(waitingStory.storyEvent.family);
          waitingStory.isRareEmergency = kemalEmergencyCooldown <= 0 && isSevereType;
          if (waitingStory.isRareEmergency) {
            kemalEmergencyCooldown = 260; // Bir daha en az 4.5 dakika boyunca patronu aramaz!
          }
        }

        if (waitingStory.isRareEmergency && !waitingStory.managerDismissed && waitingStory.managerWait < 45) {
          managerAlertTargetCar = waitingStory;
          el.managerAlertBar.textContent = `🚨 MÜDÜR KEMAL: İstasyonda acil kriz var! Dokun Kapat / Çöz ✕`;
          el.managerAlertBar.classList.remove("hidden");
          if (!waitingStory.managerNotified) {
            waitingStory.managerNotified = true;
            EMP.addManagerLog(data.empire, `🚨 ÇOK ACİL: ${waitingStory.storyEvent.name} için acil müdahalen gerekiyor patron!`);
          }
        } else if (waitingStory.managerWait >= (activeLand !== "station" ? 2.0 : 4.8)) {
          // Sakin ve güvenli çözüm: Hata yapmaz, istasyonu aksatmaz!
          const safeGain = 95;
          data.cash += safeGain;
          data.daily.eventIncome += safeGain;
          data.reputation = clamp(data.reputation + 4, 0, 100);
          data.security = clamp(data.security + 4, 0, 100);
          EMP.addManagerLog(
            data.empire,
            `👔 Kemal Bey: ${waitingStory.storyEvent.name} (${waitingStory.storyEvent.plate}) konusunu sessizce hallettim (+${safeGain}₺).`
          );
          if (activeLand === "station") {
            addFloatingText(waitingStory.x, waitingStory.y - 24, `👔 Kemal Halletti +${safeGain}₺`, "#fde047");
          }
          el.managerAlertBar.classList.add("hidden");
          setCarExitPath(waitingStory, false);
          saveGame();
        }
      } else {
        managerAlertTargetCar = null;
        el.managerAlertBar.classList.add("hidden");
      }
    } else {
      el.managerAlertBar.classList.add("hidden");
    }

    const phase = getShiftPhase();

    // Otoyol üst şerit
    const tooCloseOnHighway = highwayBgCars.some((hc) => hc.x > WORLD_W - 85);
    if (!tooCloseOnHighway && Math.random() < dt * 0.85 && highwayBgCars.length < 5) {
      highwayBgCars.push({
        x: WORLD_W + 45,
        y: HIGHWAY_UP_Y,
        angle: -Math.PI / 2,
        speed: 105 + Math.random() * 25,
        color: CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)]
      });
    }
    highwayBgCars.forEach((hc) => (hc.x -= hc.speed * dt));
    highwayBgCars = highwayBgCars.filter((hc) => hc.x > -65);

    // Pompa Araç Doğurma
    spawnCooldown -= dt;
    if (spawnCooldown <= 0) {
      trySpawnStationCar();
      let baseInterval = Math.max(0.75, 2.9 - data.pumpsUnlocked * 0.26);
      baseInterval /= phase.speedMult;
      if (H16 && data.empire && data.empire.v16) {
        const sd = H16.getSpecialDay(data.empire.v16);
        if (sd && sd.trafficMult) baseInterval /= sd.trafficMult;
      }
      if (M23) {
        baseInterval /= M23.getFuelPolicy(data).trafficMult;
      }
      if (data.empire && data.empire.v28 && data.empire.v28.mayor && data.empire.v28.mayor.elected && data.empire.v28.mayor.activeDecree === "freetransit") {
        baseInterval *= 0.78;
      }
      if (data.billboardInstalled) baseInterval *= 0.82;
      if (data.reputation >= 70 || vipRushTimer > 0) baseInterval *= 0.82;
      if (data.reputation < 30 || slowTrafficTimer > 0) baseInterval *= 1.38;
      if (C43) {
        const popMult = C43.calcPopulationStats(data).popTrafficMult || 1.0;
        baseInterval /= popMult;
      }
      spawnCooldown = Math.max(0.45, baseInterval);
    }

    // 🔵 LPG / Otogaz Araç Doğurma
    if (data.lpgUnlocked && !lpgCar) {
      lpgSpawnCooldown -= dt;
      if (lpgSpawnCooldown <= 0 && isStationEntryClear()) {
        lpgSpawnCooldown = 5.0 + Math.random() * 3.5;
        const isTaxi = Math.random() < 0.6;
        lpgCar = {
          x: STATION_SPAWN_X,
          y: HIGHWAY_IN_Y,
          angle: Math.PI / 2,
          pumpIdx: -1,
          color: isTaxi ? "#facc15" : CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)],
          shape: isTaxi ? "taxi" : "sedan",
          state: "going_lpg",
          waypoints: [
            { x: ENTRY_X, y: HIGHWAY_IN_Y, speed: 160 },
            { x: 82, y: 268, speed: 118 },
            { x: 84, y: LPG_POS.carY, speed: 102 },
            { x: LPG_POS.carX, y: LPG_POS.carY, speed: 92, finalAngle: Math.PI / 2 }
          ],
          serviceProg: 0,
          serviceManual: false,
          isLpg: true,
          isStory: false
        };
        cars.push(lpgCar);
      }
    }

    // 🚜 7/24 Sarı Oto Çekici / Kurtarıcı Görevi
    if (data.towUnlocked) {
      if (!stalledCar && !activeTowTruck) {
        towMissionCooldown -= dt;
        if (towMissionCooldown <= 0) {
          towMissionCooldown = 14 + Math.random() * 8;
          stalledCar = {
            x: 235 + Math.random() * 95,
            y: HIGHWAY_UP_Y,
            color: CAR_COLORS[Math.floor(Math.random() * CAR_COLORS.length)],
            shape: "sedan"
          };
          activeTowTruck = {
            x: TOW_POS.carX,
            y: TOW_POS.carY - 12,
            angle: 0,
            phase: "to_wreck",
            towedColor: null,
            timer: 0.85,
            waypoints: [
              { x: TOW_POS.carX, y: APRON_LOW_Y, speed: 92 },
              { x: EXIT_X, y: APRON_LOW_Y, speed: 118 },
              { x: EXIT_X, y: HIGHWAY_UP_Y, speed: 122 },
              { x: stalledCar.x + 28, y: HIGHWAY_UP_Y, speed: 128, finalAngle: -Math.PI / 2 }
            ]
          };
        }
      } else if (activeTowTruck) {
        if (activeTowTruck.phase === "to_wreck") {
          if (followWaypoints(activeTowTruck, dt, 10)) activeTowTruck.phase = "loading";
        } else if (activeTowTruck.phase === "loading") {
          activeTowTruck.timer -= dt;
          if (activeTowTruck.timer <= 0) {
            activeTowTruck.towedColor = stalledCar ? stalledCar.color : "#ef4444";
            stalledCar = null;
            activeTowTruck.phase = "returning";
            activeTowTruck.waypoints = [
              { x: ENTRY_X, y: HIGHWAY_UP_Y, speed: 125 },
              { x: ENTRY_X, y: APRON_LOW_Y, speed: 112 },
              { x: TOW_POS.carX, y: APRON_LOW_Y, speed: 112 },
              { x: TOW_POS.carX, y: TOW_POS.carY - 12, speed: 88, finalAngle: 0 }
            ];
          }
        } else if (activeTowTruck.phase === "returning") {
          if (followWaypoints(activeTowTruck, dt, 10)) {
            const towPay = Math.round(
              (125 + (data.towLvl - 1) * 34) *
                (vipRushTimer > 0 ? 1.25 : 1) *
                getV16IncomeMult(true) *
                (M28 ? M28.getStationFacilityMult(data, "tow") : 1)
            );
            data.cash += towPay;
            data.daily.towIncome = (data.daily.towIncome || 0) + towPay;
            data.daily.towRescues = (data.daily.towRescues || 0) + 1;
            sfx.cashRegister();
            addFloatingText(TOW_POS.carX, TOW_POS.y - 8, `🚜 Çekici +${towPay} ₺`, "#fde047");

            if (data.garageUnlocked && !garageCar) {
              const rescued = {
                x: GARAGE_POS.carX,
                y: GARAGE_POS.carY,
                angle: Math.PI,
                pumpIdx: -1,
                color: activeTowTruck.towedColor,
                shape: "sedan",
                state: "repairing",
                serviceProg: 0,
                serviceManual: data.staff.cemil === 0 && data.empire.managerHired,
                isStory: false
              };
              garageCar = rescued;
              cars.push(rescued);
            }
            activeTowTruck = null;
            saveGame();
          }
        }
      }
    }

    // 🚌 Şehirlerarası Otobüs Peronu & 🥖 Sıcak Taş Fırın Döngüsü
    if (data.busBakeryUnlocked) {
      if (!activeBus) {
        busCooldown -= dt;
        if (busCooldown <= 0 && isStationEntryClear()) {
          busCooldown = 16 + Math.random() * 8;
          activeBus = {
            x: STATION_SPAWN_X,
            y: HIGHWAY_IN_Y,
            angle: Math.PI / 2,
            color: ["#0284c7", "#dc2626", "#059669", "#7c3aed"][Math.floor(Math.random() * 4)],
            phase: "entering",
            stayTimer: 4.8,
            waypoints: [
              { x: ENTRY_X, y: HIGHWAY_IN_Y, speed: 148 },
              { x: ENTRY_X, y: BUS_BAY_POS.busY, speed: 95 },
              { x: BUS_BAY_POS.busX, y: BUS_BAY_POS.busY, speed: 92, finalAngle: Math.PI / 2 }
            ]
          };
        }
      } else {
        if (activeBus.phase === "entering") {
          if (followWaypoints(activeBus, dt, 8.5)) {
            activeBus.phase = "boarding";
            const bakeryPay = Math.round(
              (95 + (data.busBakeryLvl - 1) * 30) *
                (vipRushTimer > 0 ? 1.25 : 1) *
                getV16IncomeMult() *
                (M28 ? M28.getStationFacilityMult(data, "bus") : 1)
            );
            data.cash += bakeryPay;
            data.daily.busBakeryIncome = (data.daily.busBakeryIncome || 0) + bakeryPay;
            data.daily.busesServed = (data.daily.busesServed || 0) + 1;
            sfx.cashRegister();
            addFloatingText(BUS_BAY_POS.x + BUS_BAY_POS.w - 32, BUS_BAY_POS.y - 6, `🚌🥖 +${bakeryPay} ₺`, "#fb923c");
            marketQueue = Math.min(5, marketQueue + 2);
            if (data.restaurantUnlocked && restaurantQueue.length < 5) restaurantQueue.push(pickRestaurantDish());
            saveGame();
          }
        } else if (activeBus.phase === "boarding") {
          activeBus.stayTimer -= dt;
          if (activeBus.stayTimer <= 0) {
            activeBus.phase = "leaving";
            activeBus.waypoints = [
              { x: EXIT_X, y: BUS_BAY_POS.busY, speed: 96 },
              { x: EXIT_X, y: HIGHWAY_IN_Y, speed: 105 },
              { x: STATION_EXIT_X, y: HIGHWAY_IN_Y, speed: 155 }
            ];
          }
        } else if (activeBus.phase === "leaving") {
          if (followWaypoints(activeBus, dt, 8.5)) activeBus = null;
        }
      }
    }

    // EV Araç Doğurma (Yakıttan bağımsız!)
    if (data.evUnlocked && !evCar) {
      evSpawnCooldown -= dt;
      if (evSpawnCooldown <= 0) {
        trySpawnEvCar();
        evSpawnCooldown = 4.5 + Math.random() * 3.5;
      }
    }

    // Tır Kantarı Tır Doğurma
    if (data.scaleUnlocked && !scaleCar) {
      scaleSpawnCooldown -= dt;
      if (scaleSpawnCooldown <= 0) {
        trySpawnScaleTruck();
        scaleSpawnCooldown = 5.5 + Math.random() * 4.0;
      }
    }

    // Tanker
    if (tanker) {
      if (tanker.state === "entering") {
        if (followWaypoints(tanker, dt, 7.5)) {
          tanker.state = "filling";
          sfx.coffeeBrew();
        }
      } else if (tanker.state === "filling") {
        tanker.progress += dt * 0.65;
        data.fuelStock = Math.min(maxFuelCapacity(), data.fuelStock + maxFuelCapacity() * 0.7 * dt);
        if (data.fuelStock >= maxFuelCapacity() || tanker.progress >= 1.7) {
          data.fuelStock = maxFuelCapacity();
          tanker.state = "leaving";
          tanker.waypoints = [
            { x: ENTRY_X, y: APRON_LOW_Y, speed: 95 },
            { x: EXIT_X, y: APRON_LOW_Y, speed: 112 },
            { x: EXIT_X, y: HIGHWAY_IN_Y, speed: 118 },
            { x: STATION_EXIT_X, y: HIGHWAY_IN_Y, speed: 158 }
          ];
          sfx.perfectHit();
          addFloatingText(64, 160, `🛢️ +${maxFuelCapacity()}L DOLDU!`, "#38bdf8");
          saveGame();
        }
      } else if (tanker.state === "leaving") {
        if (followWaypoints(tanker, dt, 7.5)) tanker = null;
      }
    }

    // Polis Aracı
    if (policeCruiser) {
      if (policeCruiser.state === "entering") {
        if (followWaypoints(policeCruiser, dt, 11)) {
          policeCruiser.state = "arresting";
          policeCruiser.timer = 1.1;
        }
      } else if (policeCruiser.state === "arresting") {
        policeCruiser.timer -= dt;
        if (policeCruiser.timer <= 0) {
          if (policeCruiser.suspectCar) setCarExitPath(policeCruiser.suspectCar, false);
          policeCruiser.state = "leaving";
          const exitLane = policeCruiser.exitLaneY || APRON_LOW_Y;
          policeCruiser.waypoints = [
            { x: EXIT_X, y: exitLane, speed: 150 },
            { x: EXIT_X, y: HIGHWAY_IN_Y, speed: 160 },
            { x: STATION_EXIT_X, y: HIGHWAY_IN_Y, speed: 185 }
          ];
        }
      } else if (policeCruiser.state === "leaving") {
        if (followWaypoints(policeCruiser, dt, 11)) policeCruiser = null;
      }
    }

    // Köpek Duman
    if (data.dumanHired) {
      const storyCar = cars.find((c) => c.isStory && c.state === "story_wait");
      if (storyCar) {
        moveTowards(workers.duman, storyCar.x - 22, storyCar.y + 8, 86, dt);
      } else {
        workers.duman.x += workers.duman.dir * 28 * dt;
        if (workers.duman.x > 220) workers.duman.dir = -1;
        if (workers.duman.x < 120) workers.duman.dir = 1;
        workers.duman.y = 102;
      }
    }

    // 3 Pompacı İşçi (Moral + Patron Teftiş Hızı Dahil!)
    const stSpeedMult = M23 ? M23.getLandSpeedMult(data, "station") : 1.0;
    const fuelPolMult = M23 ? M23.getFuelPolicy(data).fuelPayMult : 1.0;
    const powerFactor = (powerOutage ? 0.45 : 1.0) * stSpeedMult;
    const pumperKeys = ["ali", "murat", "hasan"];
    pumperKeys.forEach((wKey, idx) => {
      const lvl = data.staff[wKey];
      if (!lvl) return;
      const w = workers[wKey];
      const otherTargets = pumperKeys.filter((k) => k !== wKey).map((k) => workers[k].targetPump);

      const targetCar = cars.find(
        (c) =>
          !c.isStory &&
          c.pumpIdx >= 0 &&
          (c.state === "waiting_fuel" || c.state === "fueling") &&
          !otherTargets.includes(c.pumpIdx)
      );

      if (targetCar) {
        w.targetPump = targetCar.pumpIdx;
        const p = PUMPS[targetCar.pumpIdx];
        const arrived = moveTowards(w, p.x - 19, p.carY, 74 + lvl * 17, dt);
        w.moving = !arrived;
        if (arrived && data.fuelStock > 0.5) {
          targetCar.state = "fueling";
          const rate = (5.4 + lvl * 2.5 + data.pumpSpeedLvl * 1.25) * powerFactor * dt;
          const used = Math.min(data.fuelStock, rate);
          targetCar.fuelFilled += used;
          data.fuelStock -= used;
        }
      } else {
        w.targetPump = -1;
        const idleArrived = moveTowards(w, 126 + idx * 44, 342, 62, dt);
        w.moving = !idleArrived;
      }
    });

    // Tüm Araçların Döngüsü
    cars.forEach((car) => {
      if (car.state === "entering") {
        if (Math.random() < 0.18) {
          const backX = car.x - Math.sin(car.angle) * 18;
          const backY = car.y + Math.cos(car.angle) * 18;
          exhaustPuffs.push({ x: backX, y: backY, r: 2.4, life: 0.4 });
        }
        if (followWaypoints(car, dt, 10.5)) {
          if (car.isStory) {
            car.state = "story_wait";
            if (!(activeLand === "land2" && data.empire.managerHired)) {
              sfx.doorBell();
              el.liveHintText.textContent = "❗ Özel olay aracı geldi! Kırmızı ünlemli araca dokun!";
              if (data.dumanHired && car.storyEvent.dumanHint && car.storyEvent.dumanHint.includes("hırl")) {
                sfx.dogGrowl();
              }
            }
          } else {
            car.state = "waiting_fuel";
          }
        }
      } else if (car.state === "waiting_fuel" || car.state === "fueling") {
        const playerPressing = pointerHeldPump === car.pumpIdx || car.manualLatched;
        if (playerPressing) {
          if (data.fuelStock <= 0.5) {
            car.manualLatched = false;
            el.liveHintText.textContent = "🛢️ Yakıt bitti! Sol alttan Tanker Çağır!";
          } else {
            car.state = "fueling";
            const boost = pointerHeldPump === car.pumpIdx ? 1.9 : 1.0;
            const rate = (7.8 + data.pumpSpeedLvl * 2.3) * boost * powerFactor * dt;
            const used = Math.min(data.fuelStock, rate);
            car.fuelFilled += used;
            data.fuelStock -= used;
            if (Math.random() < 0.2) sfx.pumpTick(300 + (car.fuelFilled / car.fuelNeeded) * 230);
          }
        }

        if (car.fuelFilled >= car.fuelNeeded) {
          car.fuelFilled = car.fuelNeeded;
          car.manualLatched = false;
          const popCustMult = C43 ? C43.calcPopulationStats(data).customerMult || 1 : 1;
          const fuelPay = Math.round(car.payAmount * fuelPolMult * popCustMult * getV16IncomeMult() * (M28 ? M28.getStationFacilityMult(data, "fuel") : 1));
          data.cash += fuelPay;
          data.totalServed += 1;
          data.daily.fuelIncome += fuelPay;
          data.daily.carsServed += 1;

          if (!pendingSpecialReady) {
            servedSinceSpecial += 1;
            if (servedSinceSpecial >= nextSpecialTarget) pendingSpecialReady = true;
          }

          sfx.cashRegister();
          addFloatingText(car.x, car.y - 24, `+${fuelPay} ₺`, "#4ade80");
          saveGame();

          if (sendDriverToPedestrianPlaza(car, false)) {
            // Yaya meydanına (Motel / Restoran / Market) yürüdü!
          } else if (car.wantsWash && data.carWashUnlocked && !washCar) {
            car.state = "going_wash";
            washCar = car;
            const p = PUMPS[car.pumpIdx];
            const pullX = Math.min(EXIT_X, car.x + 28);
            car.waypoints = [
              { x: pullX, y: p.laneY, speed: 108 },
              ...(p.laneY !== APRON_LOW_Y
                ? [
                    { x: EXIT_X, y: p.laneY, speed: 115 },
                    { x: EXIT_X, y: APRON_LOW_Y, speed: 115 },
                    { x: WASH_POS.carX, y: APRON_LOW_Y, speed: 115 }
                  ]
                : pullX <= WASH_POS.carX
                ? [{ x: WASH_POS.carX, y: APRON_LOW_Y, speed: 115 }]
                : [
                    { x: EXIT_X, y: APRON_LOW_Y, speed: 115 },
                    { x: EXIT_X, y: APRON_MID_Y, speed: 115 },
                    { x: ENTRY_X, y: APRON_MID_Y, speed: 115 },
                    { x: ENTRY_X, y: APRON_LOW_Y, speed: 115 },
                    { x: WASH_POS.carX, y: APRON_LOW_Y, speed: 115 }
                  ]),
              { x: WASH_POS.carX, y: WASH_POS.carY, speed: 95, finalAngle: Math.PI }
            ];
          } else if (car.wantsGarage && data.garageUnlocked && !garageCar) {
            car.state = "going_garage";
            garageCar = car;
            const p = PUMPS[car.pumpIdx];
            const pullX = Math.min(EXIT_X, car.x + 28);
            car.waypoints = [
              { x: pullX, y: p.laneY, speed: 108 },
              ...(p.laneY !== APRON_LOW_Y
                ? [
                    { x: EXIT_X, y: p.laneY, speed: 115 },
                    { x: EXIT_X, y: APRON_LOW_Y, speed: 115 },
                    { x: GARAGE_POS.carX, y: APRON_LOW_Y, speed: 115 }
                  ]
                : pullX <= GARAGE_POS.carX
                ? [{ x: GARAGE_POS.carX, y: APRON_LOW_Y, speed: 115 }]
                : [
                    { x: EXIT_X, y: APRON_LOW_Y, speed: 115 },
                    { x: EXIT_X, y: APRON_MID_Y, speed: 115 },
                    { x: ENTRY_X, y: APRON_MID_Y, speed: 115 },
                    { x: ENTRY_X, y: APRON_LOW_Y, speed: 115 },
                    { x: GARAGE_POS.carX, y: APRON_LOW_Y, speed: 115 }
                  ]),
              { x: GARAGE_POS.carX, y: GARAGE_POS.carY, speed: 95, finalAngle: Math.PI }
            ];
          } else {
            setCarExitPath(car, false);
          }
        }
      } else if (car.state === "going_ev") {
        if (followWaypoints(car, dt, 10)) {
          car.state = "charging";
          car.serviceProg = 0;
          car.serviceManual = false;
        }
      } else if (car.state === "charging") {
        const autoSpd = data.staff.kerem > 0 ? 22 + data.staff.kerem * 9 : 0;
        const manSpd = car.serviceManual ? 38 : 0;
        if (autoSpd + manSpd > 0 && !powerOutage) {
          car.serviceProg += (autoSpd + manSpd) * stSpeedMult * dt;
          if (car.serviceProg >= 100) {
            const solarBonus = data.solarInstalled ? 1.25 : 1.0;
            const evPay = Math.round(
              (68 + (data.evLvl - 1) * 22) *
                solarBonus *
                fuelPolMult *
                (vipRushTimer > 0 ? 1.25 : 1) *
                getV16IncomeMult() *
                (M28 ? M28.getStationFacilityMult(data, "ev") : 1)
            );
            data.cash += evPay;
            data.daily.evIncome += evPay;
            data.daily.evServed += 1;
            sfx.cashRegister();
            addFloatingText(car.x, car.y - 24, `⚡ +${evPay} ₺`, "#22d3ee");
            evCar = null;
            saveGame();
            // EV sürücüsü ekstra alışveriş/yemek/motel için inebilir!
            if (!sendDriverToPedestrianPlaza(car, true)) {
              setCarExitPath(car, true);
            }
          }
        }
      } else if (car.state === "going_scale") {
        if (followWaypoints(car, dt, 9)) {
          car.state = "weighing";
          car.serviceProg = 0;
          car.serviceManual = false;
        }
      } else if (car.state === "weighing") {
        const autoSpd = data.staff.osman > 0 ? 22 + data.staff.osman * 9 : 0;
        const manSpd = car.serviceManual ? 40 : 0;
        if (autoSpd + manSpd > 0) {
          car.serviceProg += (autoSpd + manSpd) * powerFactor * dt;
          if (car.serviceProg >= 100) {
            const scalePay = Math.round(
              (135 + (data.scaleLvl - 1) * 35) *
                (vipRushTimer > 0 ? 1.25 : 1) *
                getV16IncomeMult() *
                (M28 ? M28.getStationFacilityMult(data, "scale") : 1)
            );
            data.cash += scalePay;
            data.daily.scaleIncome += scalePay;
            data.daily.trucksWeighed += 1;
            sfx.cashRegister();
            addFloatingText(car.x, car.y - 24, `⚖️ ${car.weightTons}T +${scalePay}₺`, "#facc15");
            scaleCar = null;
            setCarExitPath(car, true);
            saveGame();
          }
        }
      } else if (car.state === "going_wash") {
        if (followWaypoints(car, dt, 10)) {
          car.state = "washing";
          car.serviceProg = 0;
          car.serviceManual = false;
        }
      } else if (car.state === "washing") {
        const autoSpd = data.staff.kadir > 0 ? 22 + data.staff.kadir * 9 : 0;
        const manSpd = car.serviceManual ? 38 : 0;
        if (autoSpd + manSpd > 0) {
          car.serviceProg += (autoSpd + manSpd) * powerFactor * dt;
          if (car.serviceProg >= 100) {
            const washPay = Math.round(
              (36 + (data.carWashLvl - 1) * 14) *
                (vipRushTimer > 0 ? 1.3 : 1) *
                getV16IncomeMult() *
                (M28 ? M28.getStationFacilityMult(data, "wash") : 1)
            );
            data.cash += washPay;
            data.daily.washIncome = (data.daily.washIncome || 0) + washPay;
            data.daily.washServed = (data.daily.washServed || 0) + 1;
            data.daily.serviceIncome += washPay;
            sfx.cashRegister();
            addFloatingText(car.x, car.y - 25, `🚿 +${washPay} ₺`, "#38bdf8");
            washCar = null;
            setCarExitPath(car, true);
            saveGame();
          }
        }
      } else if (car.state === "going_lpg") {
        if (followWaypoints(car, dt, 10)) {
          car.state = "lpg_filling";
          car.serviceProg = 0;
          car.serviceManual = false;
        }
      } else if (car.state === "lpg_filling") {
        const hasPumper = data.staff.ali > 0 || data.staff.murat > 0 || data.staff.hasan > 0;
        const autoSpd = hasPumper ? 28 + Math.max(data.staff.ali, data.staff.murat, data.staff.hasan) * 8 : 0;
        const manSpd = pointerHeldLpg || car.serviceManual ? 42 : 0;
        if (autoSpd + manSpd > 0 && !powerOutage) {
          car.serviceProg += (autoSpd + manSpd) * stSpeedMult * dt;
          if (car.serviceProg >= 100) {
            const lpgPay = Math.round(
              (44 + (data.lpgLvl - 1) * 14) *
                fuelPolMult *
                (vipRushTimer > 0 ? 1.25 : 1) *
                getV16IncomeMult() *
                (M28 ? M28.getStationFacilityMult(data, "lpg") : 1)
            );
            data.cash += lpgPay;
            data.daily.lpgIncome = (data.daily.lpgIncome || 0) + lpgPay;
            data.daily.lpgServed = (data.daily.lpgServed || 0) + 1;
            sfx.cashRegister();
            addFloatingText(car.x, car.y - 25, `🔵 LPG +${lpgPay} ₺`, "#38bdf8");
            lpgCar = null;
            setCarExitPath(car, true);
            saveGame();
          }
        }
      } else if (car.state === "going_garage") {
        if (followWaypoints(car, dt, 10)) {
          car.state = "repairing";
          car.serviceProg = 0;
          car.serviceManual = false;
        }
      } else if (car.state === "repairing") {
        const autoSpd = data.staff.cemil > 0 ? 20 + data.staff.cemil * 9 : 0;
        const manSpd = car.serviceManual ? 36 : 0;
        if (autoSpd + manSpd > 0) {
          car.serviceProg += (autoSpd + manSpd) * powerFactor * dt;
          if (car.serviceProg >= 100) {
            const repPay = Math.round(
              (58 + (data.garageLvl - 1) * 20) *
                (vipRushTimer > 0 ? 1.3 : 1) *
                getV16IncomeMult() *
                (M28 ? M28.getStationFacilityMult(data, "garage") : 1)
            );
            data.cash += repPay;
            data.daily.garageIncome = (data.daily.garageIncome || 0) + repPay;
            data.daily.garageServed = (data.daily.garageServed || 0) + 1;
            data.daily.serviceIncome += repPay;
            sfx.cashRegister();
            addFloatingText(car.x, car.y - 25, `🔧 +${repPay} ₺`, "#c084fc");
            garageCar = null;
            setCarExitPath(car, true);
            saveGame();
          }
        }
      } else if (car.state === "leaving") {
        if (Math.random() < 0.14 && !car.isEv) {
          const backX = car.x - Math.sin(car.angle) * 18;
          const backY = car.y + Math.cos(car.angle) * 18;
          exhaustPuffs.push({ x: backX, y: backY, r: 2.3, life: 0.36 });
        }
        if (followWaypoints(car, dt, 10.5)) car.remove = true;
      }
    });
    cars = cars.filter((c) => !c.remove);

    // Yürüyen Müşteri Karakterleri (Market, Restoran ve Mini Motel!)
    shoppers.forEach((sh) => {
      if (sh.phase === "to_dest") {
        const target =
          sh.dest === "motel" ? MOTEL_POS : sh.dest === "restaurant" ? RESTAURANT_POS : MARKET_POS;
        if (moveTowards(sh, target.doorX, target.doorY + 26, 86, dt)) {
          sh.phase = "inside";
          if (sh.dest === "motel") {
            motelQueue.push({ shopperRef: sh });
          } else if (sh.dest === "restaurant") {
            const dish = pickRestaurantDish();
            restaurantQueue.push(Object.assign(dish, { shopperRef: sh }));
          } else {
            marketQueue += 1;
          }
        }
      } else if (sh.phase === "back_to_car") {
        if (moveTowards(sh, sh.carRef.x, sh.carRef.y, 90, dt)) {
          sh.done = true;
          setCarExitPath(sh.carRef, !!sh.carRef.isEv);
        }
      }
    });
    shoppers = shoppers.filter((s) => !s.done);

    // Mini Motel Odalarında Dinlenen Misafirler
    motelOccupants.forEach((occ) => {
      occ.timer -= dt;
      if (occ.timer <= 0) {
        occ.done = true;
        if (occ.shopperRef) occ.shopperRef.phase = "back_to_car";
      }
    });
    motelOccupants = motelOccupants.filter((o) => !o.done);

    // Otomatik Çalışanlar (Zeynep, Mehmet, Selin — Moral & Teftiş Çarpanlı!)
    if (marketQueue > 0 && data.staff.zeynep > 0 && !powerOutage) {
      marketProgress += (28 + data.staff.zeynep * 11) * stSpeedMult * dt;
      workers.zeynep.x = 105 + Math.sin(Date.now() * 0.006) * 14;
      workers.zeynep.moving = true;
      if (marketProgress >= 100) completeOneMarketSale();
    } else {
      workers.zeynep.moving = false;
    }

    if (restaurantQueue.length > 0 && data.staff.mehmet > 0 && !powerOutage) {
      restaurantProgress += (24 + data.staff.mehmet * 10) * stSpeedMult * dt;
      workers.mehmet.x = 235 + Math.sin(Date.now() * 0.007) * 14;
      workers.mehmet.moving = true;
      if (restaurantProgress >= 100) completeOneRestaurantOrder();
    } else {
      workers.mehmet.moving = false;
    }

    if (motelQueue.length > 0 && motelOccupants.length < maxMotelRooms() && data.staff.selin > 0 && !powerOutage) {
      motelProgress += (26 + data.staff.selin * 10) * stSpeedMult * dt;
      workers.selin.x = 365 + Math.sin(Date.now() * 0.006) * 14;
      workers.selin.moving = true;
      if (motelProgress >= 100) checkInOneMotelGuest();
    } else {
      workers.selin.moving = false;
    }

    exhaustPuffs.forEach((ep) => {
      ep.r += 9 * dt;
      ep.life -= dt;
    });
    exhaustPuffs = exhaustPuffs.filter((ep) => ep.life > 0);

    floatingTexts.forEach((ft) => {
      ft.y -= 26 * dt;
      ft.life -= dt;
    });
    floatingTexts = floatingTexts.filter((ft) => ft.life > 0);

    updateHUD(false);
  }

  function completeOneMarketSale() {
    if (marketQueue <= 0) return;
    marketQueue -= 1;
    marketProgress = 0;
    const sale = Math.round(
      (18 + (data.marketLvl - 1) * 9) *
        (vipRushTimer > 0 ? 1.3 : 1) *
        getV16IncomeMult() *
        (M28 ? M28.getStationFacilityMult(data, "market") : 1) *
        (R29 ? R29.getMarketAisleMult(data) * R29.getSeasonFacilityMult(data, "market") : 1)
    );
    data.cash += sale;
    data.daily.marketIncome += sale;
    data.daily.marketServed += 1;
    sfx.cashRegister();
    addFloatingText(MARKET_POS.doorX, MARKET_POS.y - 6, `☕ +${sale} ₺`, "#fde68a");
    const waitingShopper = shoppers.find((s) => s.dest === "market" && s.phase === "inside");
    if (waitingShopper) waitingShopper.phase = "back_to_car";
    saveGame();
  }

  function completeOneRestaurantOrder() {
    if (restaurantQueue.length === 0) return;
    const order = restaurantQueue.shift();
    restaurantProgress = 0;
    const dishPay = Math.round(order.price * getV16IncomeMult() * (M28 ? M28.getStationFacilityMult(data, "restaurant") : 1));
    data.cash += dishPay;
    data.daily.restaurantIncome += dishPay;
    data.daily.dishesServed += 1;
    sfx.cashRegister();
    addFloatingText(RESTAURANT_POS.doorX, RESTAURANT_POS.y - 6, `${order.emoji} ${order.short} +${dishPay}₺`, "#fb923c");
    if (order.shopperRef) order.shopperRef.phase = "back_to_car";
    saveGame();
  }

  function checkInOneMotelGuest() {
    if (motelQueue.length === 0) return;
    if (motelOccupants.length >= maxMotelRooms()) {
      showToast("🏨 Tüm motel odaları dolu, birazdan boşalacak!");
      return;
    }
    const guest = motelQueue.shift();
    motelProgress = 0;
    const rent = Math.round(
      (115 + (data.motelLvl - 1) * 32) *
        (vipRushTimer > 0 ? 1.25 : 1) *
        getV16IncomeMult(true) *
        (M28 ? M28.getStationFacilityMult(data, "motel") : 1)
    );
    data.cash += rent;
    data.daily.motelIncome += rent;
    data.daily.motelGuests += 1;
    sfx.cashRegister();
    addFloatingText(MOTEL_POS.doorX, MOTEL_POS.y - 6, `🏨 Oda +${rent} ₺`, "#f472b6");
    motelOccupants.push({ timer: 7.5, shopperRef: guest.shopperRef });
    saveGame();
  }

  // =========================================================================
  // YENİ NESİL GERÇEK İZOMETRİK 3D WEBGL (THREE.JS) + 2D YEDEK ÇİZİM MOTORU
  // =========================================================================
  const ctx = el.canvas.getContext("2d");
  const is3DActive = !!(E3D && el.threeCanvas && E3D.init(el.threeCanvas, el.hudOverlayCanvas));
  if (!is3DActive && el.canvas) {
    el.canvas.style.display = "block";
    if (el.threeCanvas) el.threeCanvas.style.display = "none";
    if (el.hudOverlayCanvas) el.hudOverlayCanvas.style.display = "none";
  }
  window.addEventListener("resize", () => {
    if (is3DActive) E3D.handleResize();
  });

  function renderMap() {
    const phase = getShiftPhase();

    if (is3DActive) {
      E3D.renderFrame(activeLand, phase, data, {
        PUMPS,
        LPG_POS,
        TANK_POS,
        BUS_BAY_POS,
        EV_POS,
        WASH_POS,
        GARAGE_POS,
        TOW_POS,
        SCALE_POS,
        MARKET_POS,
        RESTAURANT_POS,
        MOTEL_POS,
        cars,
        highwayBgCars,
        tanker,
        activeTowTruck,
        activeBus,
        policeCruiser,
        workers,
        shoppers,
        marketQueue,
        marketProgress,
        restaurantQueue,
        restaurantProgress,
        motelQueue,
        motelOccupants,
        motelProgress,
        maxMotel: maxMotelRooms(),
        pointerHeldLpg,
        floatingTexts,
        powerOutage,
        maxFuel: maxFuelCapacity()
      });
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    const cw = el.canvas.clientWidth || 440;
    const ch = el.canvas.clientHeight || 580;
    if (el.canvas.width !== Math.round(cw * dpr) || el.canvas.height !== Math.round(ch * dpr)) {
      el.canvas.width = Math.round(cw * dpr);
      el.canvas.height = Math.round(ch * dpr);
    }

    ctx.save();
    ctx.scale((cw * dpr) / WORLD_W, (ch * dpr) / WORLD_H);

    // Eğer oyuncu 2. veya 3. Arazi sekmesindeyse ilgili araziyi çiz!
    if (activeLand === "land2") {
      EMP.renderLand2(ctx, WORLD_W, WORLD_H, phase, data, MR);
      if (H16) H16.renderV16Overlay(ctx, WORLD_W, WORLD_H, data);
      ctx.restore();
      return;
    }
    if (activeLand === "land3" && L3) {
      L3.renderLand3(ctx, WORLD_W, WORLD_H, phase, data, MR);
      if (H16) H16.renderV16Overlay(ctx, WORLD_W, WORLD_H, data);
      ctx.restore();
      return;
    }
    if (activeLand.startsWith("land") && activeLand !== "land2" && activeLand !== "land3" && XL) {
      XL.renderExtraLand(ctx, WORLD_W, WORLD_H, phase, data, MR, activeLand);
      if (H16) H16.renderV16Overlay(ctx, WORLD_W, WORLD_H, data);
      ctx.restore();
      return;
    }

    // 1. 3D Stilize Zemin Haritası
    MR.drawGround(ctx, WORLD_W, WORLD_H, phase.night);

    // Sürüş Koridoru Kılavuzları
    ctx.save();
    ctx.strokeStyle = "rgba(226, 232, 240, 0.13)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(ENTRY_X, 94);
    ctx.lineTo(ENTRY_X, APRON_LOW_Y);
    ctx.lineTo(EXIT_X, APRON_LOW_Y);
    ctx.lineTo(EXIT_X, 94);
    ctx.moveTo(ENTRY_X, APRON_MID_Y);
    ctx.lineTo(EXIT_X, APRON_MID_Y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Giriş / Çıkış Yön Etiketleri
    MR.rr(ctx, ENTRY_X - 24, 78, 48, 14, 4, "rgba(15, 23, 42, 0.72)", "rgba(253, 224, 71, 0.65)", 1);
    MR.rr(ctx, EXIT_X - 24, 78, 48, 14, 4, "rgba(15, 23, 42, 0.72)", "rgba(253, 224, 71, 0.65)", 1);
    ctx.fillStyle = "#fef08a";
    ctx.font = "900 8px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("⬇ GİRİŞ", ENTRY_X, 88);
    ctx.fillText("⬆ ÇIKIŞ", EXIT_X, 88);

    if (data.billboardInstalled) MR.drawHighwayBillboard(ctx, 255, 68, powerOutage);
    MR.drawBusBakeryStation(ctx, BUS_BAY_POS, data.busBakeryUnlocked, data.busBakeryLvl);
    MR.drawStreetLamp(ctx, 128, 93, phase.night, powerOutage);
    MR.drawStreetLamp(ctx, 382, 93, phase.night, powerOutage);

    highwayBgCars.forEach((hc) =>
      MR.drawDetailedVehicle(ctx, hc.x, hc.y, hc.color, "sedan", hc.angle, { nightIntensity: phase.night })
    );

    if (stalledCar) {
      MR.drawDetailedVehicle(ctx, stalledCar.x, stalledCar.y, stalledCar.color, stalledCar.shape, -Math.PI / 2, {
        nightIntensity: phase.night,
        hazardLights: true
      });
    }

    // Ana Depo & Tanker
    MR.drawFuelDepot(ctx, TANK_POS, data.fuelStock, maxFuelCapacity());
    if (tanker) {
      MR.drawDetailedVehicle(ctx, tanker.x, tanker.y, "#ea580c", "tanker", tanker.angle, { nightIntensity: phase.night });
      if (tanker.state === "filling") {
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(tanker.x - 11, tanker.y);
        ctx.lineTo(TANK_POS.x + 15, TANK_POS.y);
        ctx.stroke();
      }
    }

    // 9 Pompa Adası + 🔵 LPG / Otogaz Adası
    MR.drawLpgIsland(ctx, LPG_POS, data.lpgUnlocked, data.lpgLvl, powerOutage);
    PUMPS.forEach((p, idx) => MR.drawPumpIsland(ctx, p, idx < data.pumpsUnlocked, data.pumpSpeedLvl, powerOutage));

    // Band 3 — 5 Araç Girişli Tesis: ⚡ EV Şarj, 🚿 Oto Yıkama, 🔧 Tamirhane, 🚜 Oto Çekici, 🚛 Tır Kantarı
    MR.drawEvChargerBay(ctx, EV_POS, data.evUnlocked, data.evLvl, powerOutage);
    MR.drawServiceBay(ctx, WASH_POS, data.carWashUnlocked, data.carWashLvl, "wash");
    MR.drawServiceBay(ctx, GARAGE_POS, data.garageUnlocked, data.garageLvl, "garage");
    MR.drawTowTruckBay(ctx, TOW_POS, data.towUnlocked, data.towLvl, !!activeTowTruck);
    const scaleWeightTxt = scaleCar && scaleCar.state === "weighing" ? `${scaleCar.weightTons} TON` : "";
    MR.drawTruckScaleBay(ctx, SCALE_POS, data.scaleUnlocked, data.scaleLvl, scaleWeightTxt);

    // Band 4 — 3 Yaya Meydanı Binası: 🏪 Market, 🍽️ Restoran, 🏨 Mini Motel
    MR.drawMarketBuilding(ctx, MARKET_POS, data.marketLvl, marketQueue, data.staff.zeynep > 0, powerOutage, {
      solarInstalled: data.solarInstalled,
      camerasInstalled: data.camerasInstalled
    });
    MR.drawRestaurantBuilding(ctx, RESTAURANT_POS, data.restaurantUnlocked, data.restaurantLvl, restaurantQueue, data.staff.mehmet > 0, powerOutage);
    MR.drawMotelBuilding(ctx, MOTEL_POS, data.motelUnlocked, data.motelLvl, motelOccupants.length, maxMotelRooms(), motelQueue.length, data.staff.selin > 0, powerOutage);

    // Egzoz Dumanları
    exhaustPuffs.forEach((ep) => {
      ctx.fillStyle = `rgba(203, 213, 225, ${ep.life * 0.5})`;
      ctx.beginPath();
      ctx.arc(ep.x, ep.y, ep.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Tüm Araçlar & Etkileşim Balonları
    cars.forEach((car) => {
      MR.drawDetailedVehicle(ctx, car.x, car.y, car.color, car.shape, car.angle, { nightIntensity: phase.night });

      if (car.state === "fueling") {
        const p = PUMPS[car.pumpIdx];
        ctx.strokeStyle = "#22c55e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.quadraticCurveTo(p.x + 14, p.y + 14, car.x + 8, car.y - 4);
        ctx.stroke();
      }

      if (car.state === "charging") {
        // Mavi elektrik şarj kablosu & enerji halkası
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(EV_POS.x + 22, EV_POS.y + 48);
        ctx.quadraticCurveTo(car.x - 16, car.y - 8, car.x - 8, car.y);
        ctx.stroke();

        if (data.staff.kerem === 0 && !car.serviceManual) {
          MR.rr(ctx, car.x - 35, car.y - 38, 70, 22, 6, "#0891b2", "#ecfeff", 1.8);
          ctx.fillStyle = "#fff";
          ctx.font = "900 9.5px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("⚡ ŞARJ ET!", car.x, car.y - 23.5);
        } else {
          MR.rr(ctx, car.x - 26, car.y - 34, 52, 9, 4, "#090d1a", "#22d3ee", 1.3);
          ctx.fillStyle = "#22d3ee";
          ctx.fillRect(car.x - 24, car.y - 32, 48 * (car.serviceProg / 100), 5);
        }
      }

      if (car.state === "weighing") {
        if (data.staff.osman === 0 && !car.serviceManual) {
          MR.rr(ctx, car.x - 36, car.y - 40, 72, 22, 6, "#ca8a04", "#fef9c3", 1.8);
          ctx.fillStyle = "#fff";
          ctx.font = "900 9.5px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("⚖️ TART!", car.x, car.y - 25.5);
        } else {
          MR.rr(ctx, car.x - 26, car.y - 36, 52, 9, 4, "#090d1a", "#facc15", 1.3);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(car.x - 24, car.y - 34, 48 * (car.serviceProg / 100), 5);
        }
      }

      if (car.state === "washing") {
        const spin = Date.now() * 0.012;
        ctx.fillStyle = "rgba(56, 189, 248, 0.8)";
        ctx.beginPath();
        ctx.arc(car.x - 13, car.y + Math.sin(spin) * 9, 7, 0, Math.PI * 2);
        ctx.arc(car.x + 13, car.y - Math.sin(spin) * 9, 7, 0, Math.PI * 2);
        ctx.fill();

        if (data.staff.kadir === 0 && !car.serviceManual) {
          MR.rr(ctx, car.x - 34, car.y - 38, 68, 22, 6, "#0284c7", "#fff", 1.8);
          ctx.fillStyle = "#fff";
          ctx.font = "900 9.5px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("🚿 YIKA!", car.x, car.y - 23.5);
        } else {
          MR.rr(ctx, car.x - 26, car.y - 34, 52, 9, 4, "#090d1a", "#38bdf8", 1.3);
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(car.x - 24, car.y - 32, 48 * (car.serviceProg / 100), 5);
        }
      }

      if (car.state === "repairing") {
        if (data.staff.cemil === 0 && !car.serviceManual) {
          MR.rr(ctx, car.x - 35, car.y - 38, 70, 22, 6, "#7e22ce", "#fff", 1.8);
          ctx.fillStyle = "#fff";
          ctx.font = "900 9.5px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("🔧 ONAR!", car.x, car.y - 23.5);
        } else {
          MR.rr(ctx, car.x - 26, car.y - 34, 52, 9, 4, "#090d1a", "#c084fc", 1.3);
          ctx.fillStyle = "#c084fc";
          ctx.fillRect(car.x - 24, car.y - 32, 48 * (car.serviceProg / 100), 5);
        }
      }

      if (car.state === "story_wait") {
        const bounce = Math.sin(Date.now() * 0.008) * 3.5;
        MR.rr(ctx, car.x - 42, car.y - 46 + bounce, 84, 25, 8, "#dc2626", "#fef08a", 2.2);
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 10px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("❗ İNCELE!", car.x, car.y - 30 + bounce);
      }

      if (car.state === "lpg_filling") {
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(LPG_POS.x, LPG_POS.y);
        ctx.quadraticCurveTo(LPG_POS.x + 12, LPG_POS.y + 14, car.x + 7, car.y - 4);
        ctx.stroke();

        const hasPumper = data.staff.ali > 0 || data.staff.murat > 0 || data.staff.hasan > 0;
        if (!hasPumper && !car.serviceManual) {
          MR.rr(ctx, car.x - 35, car.y - 38, 70, 22, 6, "#0284c7", "#fef08a", 1.8);
          ctx.fillStyle = "#fff";
          ctx.font = "900 9.5px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("🔵 LPG VER!", car.x, car.y - 23.5);
        } else {
          MR.rr(ctx, car.x - 25, car.y - 34, 50, 9, 4, "#090d1a", "#38bdf8", 1.2);
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(car.x - 23, car.y - 32, 46 * (car.serviceProg / 100), 5);
        }
      }

      if (!car.isStory && car.pumpIdx >= 0 && (car.state === "waiting_fuel" || car.state === "fueling")) {
        const pct = Math.min(1, car.fuelFilled / car.fuelNeeded);
        if (pct < 0.02 && data.staff.ali === 0 && data.staff.murat === 0 && data.staff.hasan === 0) {
          MR.rr(ctx, car.x - 32, car.y - 40, 64, 21, 6, "#16a34a", "#fef08a", 1.8);
          ctx.fillStyle = "#fff";
          ctx.font = "900 9px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("⛽ DOLDUR", car.x, car.y - 26.5);
        } else {
          MR.rr(ctx, car.x - 25, car.y - 34, 50, 9.5, 4, "#090d1a", "#fff", 1.2);
          ctx.fillStyle = "#22c55e";
          ctx.fillRect(car.x - 23, car.y - 32, 46 * pct, 5.5);
        }
      }
    });

    if (activeTowTruck) {
      MR.drawDetailedVehicle(ctx, activeTowTruck.x, activeTowTruck.y, "#f59e0b", "tow", activeTowTruck.angle, {
        nightIntensity: phase.night,
        headlightsAlways: true,
        towedCarColor: activeTowTruck.towedColor
      });
    }

    if (activeBus) {
      MR.drawDetailedVehicle(ctx, activeBus.x, activeBus.y, activeBus.color, "bus", activeBus.angle, {
        nightIntensity: phase.night
      });
    }

    if (policeCruiser) {
      MR.drawDetailedVehicle(ctx, policeCruiser.x, policeCruiser.y, "#1e3a8a", "sedan", policeCruiser.angle, {
        isPolice: true,
        headlightsAlways: true,
        nightIntensity: 1
      });
    }

    // Yürüyen Müşteri Karakterleri
    shoppers.forEach((sh) => {
      if (sh.phase !== "inside") {
        const icon = sh.phase === "to_dest" ? (sh.dest === "motel" ? "🛏️" : sh.dest === "restaurant" ? "🍽️" : "☕") : "";
        MR.drawCustomerCharacter(ctx, sh.x, sh.y, sh.shirt, sh.hair, icon, sh.animPhase);
      }
    });

    // Çalışanlar
    if (data.staff.ali > 0) MR.drawAnimatedWorker(ctx, workers.ali.x, workers.ali.y, workers.ali.color, workers.ali.hat, "Ali", workers.ali.moving);
    if (data.staff.murat > 0) MR.drawAnimatedWorker(ctx, workers.murat.x, workers.murat.y, workers.murat.color, workers.murat.hat, "Murat", workers.murat.moving);
    if (data.staff.hasan > 0) MR.drawAnimatedWorker(ctx, workers.hasan.x, workers.hasan.y, workers.hasan.color, workers.hasan.hat, "Hasan", workers.hasan.moving);
    if (data.staff.zeynep > 0) MR.drawAnimatedWorker(ctx, workers.zeynep.x, workers.zeynep.y, workers.zeynep.color, workers.zeynep.hat, "Zeynep", workers.zeynep.moving);
    if (data.staff.mehmet > 0 && data.restaurantUnlocked) MR.drawAnimatedWorker(ctx, workers.mehmet.x, workers.mehmet.y, workers.mehmet.color, workers.mehmet.hat, "Mehmet", workers.mehmet.moving);
    if (data.staff.selin > 0 && data.motelUnlocked) MR.drawAnimatedWorker(ctx, workers.selin.x, workers.selin.y, workers.selin.color, workers.selin.hat, "Selin", workers.selin.moving);
    if (data.staff.kerem > 0 && data.evUnlocked) MR.drawAnimatedWorker(ctx, workers.kerem.x, workers.kerem.y, workers.kerem.color, workers.kerem.hat, "Kerem", false);
    if (data.staff.kadir > 0 && data.carWashUnlocked) MR.drawAnimatedWorker(ctx, workers.kadir.x, workers.kadir.y, workers.kadir.color, workers.kadir.hat, "Kadir", false);
    if (data.staff.cemil > 0 && data.garageUnlocked) MR.drawAnimatedWorker(ctx, workers.cemil.x, workers.cemil.y, workers.cemil.color, workers.cemil.hat, "Cemil", false);
    if (data.staff.osman > 0 && data.scaleUnlocked) MR.drawAnimatedWorker(ctx, workers.osman.x, workers.osman.y, workers.osman.color, workers.osman.hat, "Osman", false);

    if (data.dumanHired) {
      ctx.save();
      ctx.translate(workers.duman.x, workers.duman.y);
      MR.rr(ctx, -10, -5.5, 20, 12, 5.5, "#d97706", "#050811", 1.8);
      ctx.fillStyle = "#050811";
      ctx.beginPath();
      ctx.arc(workers.duman.dir > 0 ? 7 : -7, -3.5, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "900 9px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fde68a";
      ctx.fillText("🐕 Duman", 0, -9);
      ctx.restore();
    }

    // Vardiya Filtresi & Elektrik Kesintisi
    ctx.fillStyle = phase.tint;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    if (powerOutage) {
      ctx.fillStyle = "rgba(4, 6, 15, 0.45)";
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    // Uçan Yazılar
    floatingTexts.forEach((ft) => {
      ctx.globalAlpha = Math.min(1, ft.life);
      ctx.font = "900 13px sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#050811";
      ctx.lineWidth = 3.5;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.globalAlpha = 1;
    });

    if (H16) H16.renderV16Overlay(ctx, WORLD_W, WORLD_H, data);

    ctx.restore();
  }

  // =========================================================================
  // HARİTAYA DOKUNMA KONTROLLERİ
  // =========================================================================
  function getLogicalCoords(e) {
    const rect = el.canvas.getBoundingClientRect();
    const cx = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const cy = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
    return { x: (cx / rect.width) * WORLD_W, y: (cy / rect.height) * WORLD_H };
  }

  function inBox(pt, box) {
    return pt.x >= box.x && pt.x <= box.x + box.w && pt.y >= box.y && pt.y <= box.y + box.h;
  }

  el.canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (reportPaused) return;
    handleLogicalMapTap(getLogicalCoords(e));
  });

  // v27.0 GERÇEK ÇOKLU DOKUNMATİK (MULTI-TOUCH) 3D KAMERA KONTROLLERİ:
  // - Tek Parmak / Sol Tık Sürükle: 1:1 Zemine Kilitli Kaydırma (Sıfır Gecikme!)
  // - İki Parmak Kıstır / Aç (Pinch): Kesintisiz Yakınlaştırma & Uzaklaştırma
  // - İki Parmak Çevir (Twist): Serbest 360° İstediğin Açıdan Döndürme
  // - İki Parmak Dikey Kaydır (veya Mac/Windows Sağ Tık / Shift+Sürükle): Dikey Bakış Açısı (Eğim) & 360° Döndürme!
  if (el.threeCanvas && is3DActive) {
    const activePointers = new Map();
    let tapStart = null;
    let prevTwoFinger = null;

    const getTwoFingerMetrics = () => {
      const pts = Array.from(activePointers.values());
      const p1 = pts[0];
      const p2 = pts[1];
      return {
        midX: (p1.x + p2.x) * 0.5,
        midY: (p1.y + p2.y) * 0.5,
        dist: Math.hypot(p2.x - p1.x, p2.y - p1.y),
        ang: Math.atan2(p2.y - p1.y, p2.x - p1.x)
      };
    };

    const syncNearLand = () => {
      if (E3D.getFocusedLand) {
        const nearLand = E3D.getFocusedLand();
        if (nearLand && nearLand !== activeLand) syncActiveLandFromCamera(nearLand);
      }
    };

    el.threeCanvas.addEventListener("contextmenu", (e) => e.preventDefault());

    el.threeCanvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (reportPaused) return;
      try {
        el.threeCanvas.setPointerCapture(e.pointerId);
      } catch (_) {}
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 1) {
        tapStart = {
          x: e.clientX,
          y: e.clientY,
          moved: 0,
          multiTouchUsed: false,
          button: e.button || 0
        };
        prevTwoFinger = null;
      } else if (activePointers.size >= 2) {
        if (tapStart) tapStart.multiTouchUsed = true;
        pointerHeldPump = -1;
        pointerHeldLpg = false;
        prevTwoFinger = getTwoFingerMetrics();
      }
    });

    el.threeCanvas.addEventListener("pointermove", (e) => {
      if (!activePointers.has(e.pointerId)) return;
      const prevPt = activePointers.get(e.pointerId);
      const curPt = { x: e.clientX, y: e.clientY };
      activePointers.set(e.pointerId, curPt);

      if (activePointers.size >= 2) {
        if (tapStart) tapStart.multiTouchUsed = true;
        const curTwo = getTwoFingerMetrics();
        if (prevTwoFinger) {
          // 1) İki Parmak Yakınlaştırma / Uzaklaştırma (Pinch-to-Zoom)
          if (curTwo.dist > 14 && prevTwoFinger.dist > 14 && E3D.zoomByFactor) {
            E3D.zoomByFactor(prevTwoFinger.dist / curTwo.dist);
          }
          // 2) İki Parmak Serbest 360° Döndürme (Twist-to-Rotate)
          let dAng = curTwo.ang - prevTwoFinger.ang;
          while (dAng > Math.PI) dAng -= Math.PI * 2;
          while (dAng < -Math.PI) dAng += Math.PI * 2;
          if (Math.abs(dAng) > 0.002 && curTwo.dist > 22 && E3D.rotateBy) {
            E3D.rotateBy(dAng);
          }
          // 3) İki Parmak Dikey Bakış Açısı (Eğim) veya Orta Nokta Kaydırma
          const dMidX = curTwo.midX - prevTwoFinger.midX;
          const dMidY = curTwo.midY - prevTwoFinger.midY;
          if (
            Math.abs(dAng) < 0.022 &&
            Math.abs(curTwo.dist - prevTwoFinger.dist) < 4.5 &&
            Math.abs(dMidY) > Math.abs(dMidX) * 1.4 &&
            E3D.tiltBy
          ) {
            E3D.tiltBy(dMidY * 0.0055);
          } else if (E3D.panByScreen) {
            E3D.panByScreen(prevTwoFinger.midX, prevTwoFinger.midY, curTwo.midX, curTwo.midY);
          }
          syncNearLand();
        }
        prevTwoFinger = curTwo;
        return;
      }

      // Tek Parmak veya Fare Sürüklemesi
      const dx = curPt.x - prevPt.x;
      const dy = curPt.y - prevPt.y;
      if (tapStart) tapStart.moved += Math.hypot(dx, dy);

      const isOrbitDrag =
        (E3D.getActiveInteriorRoom && E3D.getActiveInteriorRoom()) ||
        (tapStart && (tapStart.button === 2 || tapStart.button === 1)) ||
        e.buttons === 2 ||
        e.buttons === 4 ||
        e.shiftKey ||
        e.altKey;

      if (isOrbitDrag) {
        // Bilgisayarda Sağ Tık / Orta Tuş / Shift+Sürükle / Alt+Sürükle ile Serbest 360° Döndürme & Eğim!
        if (E3D.rotateBy) E3D.rotateBy(dx * 0.0075);
        if (E3D.tiltBy) E3D.tiltBy(dy * 0.0055);
      } else if (!tapStart || (!tapStart.multiTouchUsed && tapStart.moved > 5)) {
        if (E3D.panByScreen) {
          E3D.panByScreen(prevPt.x, prevPt.y, curPt.x, curPt.y);
        } else {
          E3D.panBy(dx, dy);
        }
        syncNearLand();
      }
    });

    const finish3DPointer = (e) => {
      const isCleanTap =
        e.type === "pointerup" &&
        tapStart &&
        !tapStart.multiTouchUsed &&
        tapStart.button === 0 &&
        tapStart.moved <= 10 &&
        activePointers.size === 1 &&
        !reportPaused;

      activePointers.delete(e.pointerId);
      prevTwoFinger = activePointers.size >= 2 ? getTwoFingerMetrics() : null;

      if (isCleanTap) {
        if (E3D.screenToWorldHit) {
          const hit = E3D.screenToWorldHit(e.clientX, e.clientY, data);
          if (hit.v43Action && C43) {
            C43.handleMapActionTap(hit.v43Action, data, {
              sfx,
              saveGame,
              updateHUD,
              showToast,
              payForBusiness,
              openPopulationHub: () => {
                if (M28 && el.metropolisModal) {
                  M28.setMetroTab("population");
                  M28.renderMetropolisModal(data, m28Helpers);
                  el.metropolisModal.classList.remove("hidden");
                }
              },
              openStationUpgrades: () => openUpgradesModal(false),
              onRingPassengersArrived: (cnt) => {
                marketQueue = Math.min(5, marketQueue + Math.max(1, cnt));
                if (data.restaurantUnlocked && restaurantQueue.length < 5) {
                  restaurantQueue.push(pickRestaurantDish());
                }
              }
            });
          } else if (hit.liveEvent && L37) {
            L37.handleMapEventTap(data, m28Helpers);
          } else if (hit.interior) {
            // 3B iç mekanda dokunma: odada kal
          } else if (hit.districtId) {
            if (hit.districtId === "main") {
              if (E3D.focusDistrict) E3D.focusDistrict(0, 0);
              sfx.tap();
              showToast("📍 1. Sahil & Otoyol İlçesine inildi!");
              syncBirdseyeProvinceBanner();
            } else if (M28 && M28.handleDistrictMapTap) {
              M28.handleDistrictMapTap(hit.districtId, hit.plotIdx, data, m28Helpers);
              syncBirdseyeProvinceBanner();
            }
          } else {
            if (hit.landId && hit.landId !== activeLand) syncActiveLandFromCamera(hit.landId);
            handleLogicalMapTap(hit, hit.landId || activeLand);
          }
        } else {
          const pt = E3D.screenToLogical(e.clientX, e.clientY);
          handleLogicalMapTap(pt, activeLand);
        }
      }

      if (activePointers.size === 0) {
        tapStart = null;
        pointerHeldPump = -1;
        pointerHeldLpg = false;
      }
    };

    el.threeCanvas.addEventListener("pointerup", finish3DPointer);
    el.threeCanvas.addEventListener("pointercancel", finish3DPointer);

    // Mac Trackpad İki Parmak Kıstırma (ctrlKey) + Fare Tekerleği + Shift+Tekerlek Döndürme!
    el.threeCanvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        if (e.ctrlKey && E3D.zoomByFactor) {
          E3D.zoomByFactor(Math.exp(e.deltaY * 0.011));
        } else if ((e.shiftKey || e.altKey) && E3D.rotateBy) {
          const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
          E3D.rotateBy(d * 0.0045);
        } else if (E3D.zoomByFactor) {
          E3D.zoomByFactor(e.deltaY > 0 ? 1.085 : 0.92);
        } else {
          E3D.zoomBy(e.deltaY > 0 ? 0.1 : -0.1);
        }
      },
      { passive: false }
    );
  }

  if (el.btnCamAngle) {
    el.btnCamAngle.addEventListener("click", () => {
      sfx.tap();
      if (is3DActive) {
        const modeName = E3D.cycleAngle();
        showToast(`🎥 Kamera Açısı: ${modeName}`);
      }
    });
  }

  function handleLogicalMapTap(pt, targetLand = activeLand) {
    if (targetLand === "district_hall" && M28 && M28.openCityHallModal) {
      sfx.tap();
      M28.openCityHallModal("district_hall", data, m28Helpers);
      return;
    }
    if (targetLand === "metro_hall" && M28 && M28.openCityHallModal) {
      sfx.tap();
      M28.openCityHallModal("metro_hall", data, m28Helpers);
      return;
    }
    if (targetLand === "mansion" && C24) {
      C24.openDistrictModal("mansion", data, v24Helpers);
      return;
    }
    if (targetLand === "port" && C24) {
      C24.openDistrictModal("port", data, v24Helpers);
      return;
    }

    if (targetLand === "land2") {
      EMP.handleLand2Click(pt, data, empireHelpers);
      return;
    }
    if (targetLand === "land3" && L3) {
      L3.handleLand3Click(pt, data, empireHelpers);
      return;
    }
    if (targetLand.startsWith("land") && targetLand !== "land2" && targetLand !== "land3" && XL) {
      XL.handleExtraLandClick(pt, data, empireHelpers, targetLand);
      return;
    }

    // 0. 🚌 Otobüs Peronu & 🥖 Taş Fırın
    if (inBox(pt, BUS_BAY_POS)) {
      if (!data.busBakeryUnlocked) {
        payForBusiness(BUS_BAY_POS.unlockCost, "Otobüs Peronu & Taş Fırın", () => {
          data.busBakeryUnlocked = true;
          sfx.perfectHit();
          addFloatingText(BUS_BAY_POS.busX, BUS_BAY_POS.y + 20, "🚌 OTOBÜS & FIRIN AÇILDI!", "#fb923c");
          showToast("🚌 Şehirlerarası Otobüs Peronu & Sıcak Taş Fırın açıldı!");
          saveGame();
          updateHUD();
        });
      } else {
        openUpgradesModal();
      }
      return;
    }

    // 0b. 🔵 LPG / Otogaz Adası
    if (Math.abs(pt.x - LPG_POS.x) < 32 && pt.y > LPG_POS.y - 38 && pt.y < LPG_POS.carY + 28) {
      if (!data.lpgUnlocked) {
        payForBusiness(LPG_POS.unlockCost, "LPG / Otogaz Adası", () => {
          data.lpgUnlocked = true;
          sfx.perfectHit();
          addFloatingText(LPG_POS.x, LPG_POS.y, "🔵 LPG OTOGAZ KURULDU!", "#38bdf8");
          showToast("🔵 LPG / Otogaz Pompası ve Basınçlı Tank kuruldu!");
          saveGame();
          updateHUD();
        });
        return;
      }
      if (lpgCar && lpgCar.state === "lpg_filling") {
        pointerHeldLpg = true;
        lpgCar.serviceManual = true;
        sfx.tap();
      } else {
        openUpgradesModal();
      }
      return;
    }

    // 0c. 🚜 7/24 Oto Çekici Kurtarıcı
    if (inBox(pt, TOW_POS)) {
      if (!data.towUnlocked) {
        payForBusiness(TOW_POS.unlockCost, "7/24 Oto Çekici Kurtarıcı", () => {
          data.towUnlocked = true;
          towMissionCooldown = 2.0;
          sfx.perfectHit();
          addFloatingText(TOW_POS.carX, TOW_POS.y + 30, "🚜 KURTARICI ÇEKİCİ HAZIR!", "#fde047");
          showToast("🚜 7/24 Sarı Oto Çekici göreve başladı!");
          saveGame();
          updateHUD();
        });
      } else {
        openUpgradesModal();
      }
      return;
    }

    // 1. Ana Depo
    if (Math.abs(pt.x - TANK_POS.x) < 24 && Math.abs(pt.y - TANK_POS.y) < 48) {
      callFuelTanker(false);
      return;
    }

    // 2. 9 Pompa Adası
    for (let i = 0; i < PUMPS.length; i++) {
      const p = PUMPS[i];
      if (Math.abs(pt.x - p.x) < 27 && pt.y > p.y - 38 && pt.y < p.carY + 30) {
        if (i >= data.pumpsUnlocked) {
          if (i > data.pumpsUnlocked) return showToast(`Önce ${PUMPS[data.pumpsUnlocked].label}'i açmalısın!`);
          payForBusiness(p.unlockCost, p.label, () => {
            data.pumpsUnlocked += 1;
            sfx.perfectHit();
            addFloatingText(p.x, p.y, `🎉 ${p.label} KURULDU!`, "#fde68a");
            saveGame();
            updateHUD();
          });
          return;
        }
        const carAtPump = cars.find((c) => c.pumpIdx === i && c.state !== "leaving" && c.state !== "entering");
        if (carAtPump) {
          if (carAtPump.state === "story_wait") return openStoryEncounter(carAtPump);
          if (data.fuelStock <= 1) {
            sfx.burnFail();
            return showToast("🛢️ Ana depo boş! Sol alttan Tanker Çağır!");
          }
          pointerHeldPump = i;
          carAtPump.manualLatched = true;
          sfx.tap();
        }
        return;
      }
    }

    // 3. ⚡ EV Hızlı Şarj
    if (inBox(pt, EV_POS)) {
      if (!data.evUnlocked) {
        payForBusiness(EV_POS.unlockCost, "EV Hızlı Şarj İstasyonu", () => {
          data.evUnlocked = true;
          sfx.perfectHit();
          addFloatingText(EV_POS.carX, EV_POS.y + 30, "⚡ EV ŞARJ KURULDU!", "#22d3ee");
          showToast("⚡ Elektrikli Araç Hızlı Şarj istasyonu açıldı!");
          saveGame();
          updateHUD();
        });
        return;
      }
      if (evCar && evCar.state === "charging") {
        if (powerOutage) return showToast("⚡ Elektrik kesik! Önce Marketten sigortayı aç!");
        evCar.serviceManual = true;
        sfx.tap();
      } else {
        openUpgradesModal();
      }
      return;
    }

    // 4. 🚿 Oto Yıkama
    if (inBox(pt, WASH_POS)) {
      if (!data.carWashUnlocked) {
        payForBusiness(WASH_POS.unlockCost, "Köpüklü Oto Yıkama", () => {
          data.carWashUnlocked = true;
          sfx.perfectHit();
          addFloatingText(WASH_POS.carX, WASH_POS.y + 30, "🚿 OTO YIKAMA KURULDU!", "#38bdf8");
          saveGame();
          updateHUD();
        });
        return;
      }
      if (washCar && washCar.state === "washing") {
        washCar.serviceManual = true;
        sfx.tap();
      } else {
        openUpgradesModal();
      }
      return;
    }

    // 5. 🔧 Tamirhane
    if (inBox(pt, GARAGE_POS)) {
      if (!data.garageUnlocked) {
        payForBusiness(GARAGE_POS.unlockCost, "Oto Tamirhane Garajı", () => {
          data.garageUnlocked = true;
          sfx.perfectHit();
          addFloatingText(GARAGE_POS.carX, GARAGE_POS.y + 30, "🔧 TAMİRHANE KURULDU!", "#c084fc");
          saveGame();
          updateHUD();
        });
        return;
      }
      if (garageCar && garageCar.state === "repairing") {
        garageCar.serviceManual = true;
        sfx.tap();
      } else {
        openUpgradesModal();
      }
      return;
    }

    // 6. 🚛 Tır Kantarı
    if (inBox(pt, SCALE_POS)) {
      if (!data.scaleUnlocked) {
        payForBusiness(SCALE_POS.unlockCost, "Tır Kantarı & Dinlenme Parkı", () => {
          data.scaleUnlocked = true;
          sfx.perfectHit();
          addFloatingText(SCALE_POS.carX, SCALE_POS.y + 30, "🚛 TIR KANTARI AÇILDI!", "#facc15");
          showToast("🚛 Tır Kantar & Dinlenme Parkı açıldı!");
          saveGame();
          updateHUD();
        });
        return;
      }
      if (scaleCar && scaleCar.state === "weighing") {
        scaleCar.serviceManual = true;
        sfx.tap();
      } else {
        openUpgradesModal();
      }
      return;
    }

    // 7. 🏪 7/24 Market (+ Sigorta)
    if (inBox(pt, MARKET_POS)) {
      if (powerOutage) {
        powerOutage = false;
        sfx.perfectHit();
        addFloatingText(MARKET_POS.doorX, MARKET_POS.y, "⚡ ELEKTRİK GELDİ!", "#fde047");
        showToast("⚡ Sigorta açıldı! Tüm sistemler tam güç çalışıyor.");
        updateHUD();
        return;
      }
      if (marketQueue > 0) completeOneMarketSale();
      else openUpgradesModal();
      return;
    }

    // 8. 🍽️ Yol Restoranı
    if (inBox(pt, RESTAURANT_POS)) {
      if (!data.restaurantUnlocked) {
        payForBusiness(RESTAURANT_POS.unlockCost, "Yol Restoranı", () => {
          data.restaurantUnlocked = true;
          sfx.perfectHit();
          addFloatingText(RESTAURANT_POS.doorX, RESTAURANT_POS.y + 25, "🍽️ RESTORAN AÇILDI!", "#fb923c");
          showToast("🍽️ 10 Çeşit Yemekli Yol Restoranı açıldı!");
          saveGame();
          updateHUD();
        });
        return;
      }
      if (restaurantQueue.length > 0) completeOneRestaurantOrder();
      else openUpgradesModal();
      return;
    }

    // 9. 🏨 Mini Motel
    if (inBox(pt, MOTEL_POS)) {
      if (!data.motelUnlocked) {
        payForBusiness(MOTEL_POS.unlockCost, "Yol Üstü Mini Motel", () => {
          data.motelUnlocked = true;
          sfx.perfectHit();
          addFloatingText(MOTEL_POS.doorX, MOTEL_POS.y + 25, "🏨 MİNİ MOTEL AÇILDI!", "#f472b6");
          showToast("🏨 Yol Üstü Mini Motel açıldı!");
          saveGame();
          updateHUD();
        });
        return;
      }
      if (motelQueue.length > 0) checkInOneMotelGuest();
      else openUpgradesModal();
    }
  }

  window.addEventListener("pointerup", () => {
    pointerHeldPump = -1;
    pointerHeldLpg = false;
  });
  window.addEventListener("pointercancel", () => {
    pointerHeldPump = -1;
    pointerHeldLpg = false;
  });

  // =========================================================================
  // v30.0 — YENİ NESİL KATEGORİLİ TESİS GELİŞTİRME & EKİP MAĞAZALARI
  // =========================================================================
  let activeUpgradeCat = "recommended";
  let activeStaffCat = "all";

  function openUpgradesModal(keepCat = false) {
    if (!keepCat) sfx.tap();
    const totalBudget = Math.floor((data.cash || 0) + ((data.empire && data.empire.personalCash) || 0));
    el.upCashText.textContent = formatCompactMoney(data.cash);
    el.upgradesList.innerHTML = "";

    const nextPump = data.pumpsUnlocked < PUMPS.length ? PUMPS[data.pumpsUnlocked] : null;

    const items = [
      {
        cat: "fuel", icon: "⛽",
        title: "Yakıt Pompası Adaları",
        lvl: data.pumpsUnlocked, max: PUMPS.length, unlocked: true,
        benefit: nextPump ? (nextPump.isVip ? "🌟 VIP Pompa" : "+1 Pompa") : "9/9 Aktif",
        desc: nextPump ? `Sıradaki: ${nextPump.label}${nextPump.isVip ? " (VIP yüksek bahşiş!)" : ""}. Aynı anda daha çok araç dolar.` : "9 pompanın tamamı (2 VIP dahil) aktif!",
        done: data.pumpsUnlocked >= PUMPS.length,
        cost: nextPump ? nextPump.unlockCost : 0,
        buy: () => (data.pumpsUnlocked += 1)
      },
      {
        cat: "fuel", icon: "⚡",
        title: "Pompa Hızı & Kalitesi",
        lvl: data.pumpSpeedLvl, max: 10, unlocked: true,
        benefit: "+7 ₺ / araç",
        desc: "Dolum hızını ve araç başı net yakıt kârını kalıcı artırır.",
        done: data.pumpSpeedLvl >= 10,
        cost: Math.round(240 * Math.pow(1.52, data.pumpSpeedLvl - 1)),
        buy: () => (data.pumpSpeedLvl += 1)
      },
      {
        cat: "fuel", icon: "🛢️",
        title: "Yeraltı Yakıt Tankı",
        lvl: data.tankLevel, max: 8, unlocked: true,
        benefit: "+900L + Bedava Dolum",
        desc: `Depo kapasitesini büyütür (Şu an: ${maxFuelCapacity().toLocaleString("tr-TR")}L) ve anında bedava fuller!`,
        done: data.tankLevel >= 8,
        cost: Math.round(320 * Math.pow(1.55, data.tankLevel - 1)),
        buy: () => { data.tankLevel += 1; data.fuelStock = maxFuelCapacity(); }
      },
      {
        cat: "fuel", icon: "🔵",
        title: "LPG / Otogaz Adası",
        lvl: data.lpgUnlocked ? data.lpgLvl : 0, max: 6, unlocked: data.lpgUnlocked,
        benefit: data.lpgUnlocked ? "+14 ₺ / araç" : "Yeni Gelir Hattı",
        desc: data.lpgUnlocked ? "Otogaz satış kârını araç başı +14 ₺ yükseltir." : "Taksilere ve LPG'li araçlara yüksek kârlı otogaz satışı başlatır!",
        done: data.lpgUnlocked && data.lpgLvl >= 6,
        cost: data.lpgUnlocked ? Math.round(520 * Math.pow(1.55, data.lpgLvl - 1)) : LPG_POS.unlockCost,
        buy: () => { if (!data.lpgUnlocked) data.lpgUnlocked = true; else data.lpgLvl += 1; }
      },
      {
        cat: "fuel", icon: "🚛",
        title: "Otomatik Tanker Anlaşması",
        lvl: data.autoTanker ? 1 : 0, max: 1, unlocked: data.autoTanker,
        benefit: "Otomatik İkmal",
        desc: "Ana yakıt deposu %15'e indiğinde tanker sen dokunmadan otomatik gelir!",
        done: data.autoTanker,
        cost: 2400,
        buy: () => (data.autoTanker = true)
      },
      {
        cat: "shop", icon: "🏪",
        title: "7/24 Market Rafları",
        lvl: data.marketLvl, max: 8, unlocked: true,
        benefit: "+9 ₺ / müşteri",
        desc: "Büfe ve market satış gelirini müşteri başı kalıcı artırır.",
        done: data.marketLvl >= 8,
        cost: Math.round(260 * Math.pow(1.5, data.marketLvl - 1)),
        buy: () => (data.marketLvl += 1)
      },
      {
        cat: "shop", icon: "🍽️",
        title: "10 Çeşit Yol Restoranı",
        lvl: data.restaurantUnlocked ? data.restaurantLvl : 0, max: 6, unlocked: data.restaurantUnlocked,
        benefit: data.restaurantUnlocked ? "+%20 Menü Fiyatı" : "10 Çeşit Yemek",
        desc: data.restaurantUnlocked ? "Izgara, kebap, pide ve çorba fiyatlarını +%20 artırır." : "Sürücülerin 10 farklı sıcak yemek yiyip ödediği restoranı açar!",
        done: data.restaurantUnlocked && data.restaurantLvl >= 6,
        cost: data.restaurantUnlocked ? Math.round(680 * Math.pow(1.55, data.restaurantLvl - 1)) : RESTAURANT_POS.unlockCost,
        buy: () => { if (!data.restaurantUnlocked) data.restaurantUnlocked = true; else data.restaurantLvl += 1; }
      },
      {
        cat: "shop", icon: "🚌",
        title: "Otobüs Peronu & Taş Fırın",
        lvl: data.busBakeryUnlocked ? data.busBakeryLvl : 0, max: 6, unlocked: data.busBakeryUnlocked,
        benefit: data.busBakeryUnlocked ? "+30 ₺ / mola" : "Otobüs Akını",
        desc: data.busBakeryUnlocked ? "Otobüs mola ve sıcak fırın gelirini +30 ₺ artırır." : "Şehirlerarası otobüsler mola verir; fırın, market ve restoran dolar!",
        done: data.busBakeryUnlocked && data.busBakeryLvl >= 6,
        cost: data.busBakeryUnlocked ? Math.round(680 * Math.pow(1.55, data.busBakeryLvl - 1)) : BUS_BAY_POS.unlockCost,
        buy: () => { if (!data.busBakeryUnlocked) { data.busBakeryUnlocked = true; busCooldown = 2.5; } else data.busBakeryLvl += 1; }
      },
      {
        cat: "shop", icon: "🏨",
        title: "Yol Üstü Mini Motel",
        lvl: data.motelUnlocked ? data.motelLvl : 0, max: 6, unlocked: data.motelUnlocked,
        benefit: data.motelUnlocked ? `+32 ₺ (${maxMotelRooms()} Oda)` : "Yüksek Oda Kirası",
        desc: data.motelUnlocked ? "Oda kirasını +32 ₺ ve konaklama kapasitesini yükseltir." : "Uzun yol misafirlerinin oda tutup yüksek kira ödediği moteli kurar!",
        done: data.motelUnlocked && data.motelLvl >= 6,
        cost: data.motelUnlocked ? Math.round(920 * Math.pow(1.55, data.motelLvl - 1)) : MOTEL_POS.unlockCost,
        buy: () => { if (!data.motelUnlocked) data.motelUnlocked = true; else data.motelLvl += 1; }
      },
      {
        cat: "service", icon: "🚿",
        title: "Köpüklü Oto Yıkama",
        lvl: data.carWashUnlocked ? data.carWashLvl : 0, max: 6, unlocked: data.carWashUnlocked,
        benefit: data.carWashUnlocked ? "+14 ₺ / araç" : "Hızlı Yan Gelir",
        desc: data.carWashUnlocked ? "Otomatik fırçalı yıkama ücretini +14 ₺ yükseltir." : "Araçlara köpüklü yıkama hizmeti veren tünel kurar!",
        done: data.carWashUnlocked && data.carWashLvl >= 6,
        cost: data.carWashUnlocked ? Math.round(380 * Math.pow(1.55, data.carWashLvl - 1)) : WASH_POS.unlockCost,
        buy: () => { if (!data.carWashUnlocked) data.carWashUnlocked = true; else data.carWashLvl += 1; }
      },
      {
        cat: "service", icon: "⚡",
        title: "EV Süper Şarj İstasyonu",
        lvl: data.evUnlocked ? data.evLvl : 0, max: 6, unlocked: data.evUnlocked,
        benefit: data.evUnlocked ? "+22 ₺ / şarj" : "Yakıtsız Net Kâr",
        desc: data.evUnlocked ? "EV şarj kârını +22 ₺ artırır (Güneş paneliyle +%25 ekstra!)." : "Depodan yakıt harcamadan elektrikli lüks araçları şarj eder!",
        done: data.evUnlocked && data.evLvl >= 6,
        cost: data.evUnlocked ? Math.round(580 * Math.pow(1.55, data.evLvl - 1)) : EV_POS.unlockCost,
        buy: () => { if (!data.evUnlocked) data.evUnlocked = true; else data.evLvl += 1; }
      },
      {
        cat: "service", icon: "🔧",
        title: "Lastik & Motor Tamirhanesi",
        lvl: data.garageUnlocked ? data.garageLvl : 0, max: 6, unlocked: data.garageUnlocked,
        benefit: data.garageUnlocked ? "+20 ₺ / onarım" : "Yüksek Servis Geliri",
        desc: data.garageUnlocked ? "Tamirhane onarım gelirini +20 ₺ yükseltir." : "Arızalı araçları onaran yüksek kârlı servis garajı açar!",
        done: data.garageUnlocked && data.garageLvl >= 6,
        cost: data.garageUnlocked ? Math.round(620 * Math.pow(1.55, data.garageLvl - 1)) : GARAGE_POS.unlockCost,
        buy: () => { if (!data.garageUnlocked) data.garageUnlocked = true; else data.garageLvl += 1; }
      },
      {
        cat: "service", icon: "🚜",
        title: "7/24 Oto Çekici Kurtarıcı",
        lvl: data.towUnlocked ? data.towLvl : 0, max: 6, unlocked: data.towUnlocked,
        benefit: data.towUnlocked ? "+34 ₺ / kurtarma" : "Çifte Kazanç",
        desc: data.towUnlocked ? "Çekici kurtarma ücretini +34 ₺ artırır." : "Otoyolda kalan araçları sırtlayıp Tamirhanene getirir!",
        done: data.towUnlocked && data.towLvl >= 6,
        cost: data.towUnlocked ? Math.round(820 * Math.pow(1.55, data.towLvl - 1)) : TOW_POS.unlockCost,
        buy: () => { if (!data.towUnlocked) { data.towUnlocked = true; towMissionCooldown = 2.0; } else data.towLvl += 1; }
      },
      {
        cat: "service", icon: "⚖️",
        title: "Tır Kantarı & Dinlenme",
        lvl: data.scaleUnlocked ? data.scaleLvl : 0, max: 6, unlocked: data.scaleUnlocked,
        benefit: data.scaleUnlocked ? "+35 ₺ / tır" : "Ağır Vasıta Geliri",
        desc: data.scaleUnlocked ? "Tır tartım ve park ücretini +35 ₺ yükseltir." : "Uzun yol tırlarına kantar tartım ve park hizmeti verir!",
        done: data.scaleUnlocked && data.scaleLvl >= 6,
        cost: data.scaleUnlocked ? Math.round(1050 * Math.pow(1.55, data.scaleLvl - 1)) : SCALE_POS.unlockCost,
        buy: () => { if (!data.scaleUnlocked) data.scaleUnlocked = true; else data.scaleLvl += 1; }
      },
      {
        cat: "infra", icon: "📹",
        title: "HD Güvenlik Kamera Ağı",
        lvl: data.camerasInstalled ? 1 : 0, max: 1, unlocked: data.camerasInstalled,
        benefit: "Kalıcı +15 Güvenlik",
        desc: "İstasyon güvenliğini kalıcı artırır, gece sabotaj riskini azaltır.",
        done: data.camerasInstalled,
        cost: 1250,
        buy: () => { data.camerasInstalled = true; data.security = clamp(data.security + 15, 0, 100); }
      },
      {
        cat: "infra", icon: "☀️",
        title: "Güneş Paneli & Jeneratör",
        lvl: data.solarInstalled ? 1 : 0, max: 1, unlocked: data.solarInstalled,
        benefit: "-%45 Fatura • +%25 EV",
        desc: "Elektrik giderini %45 düşürür, kesintileri tamamen önler!",
        done: data.solarInstalled,
        cost: 1650,
        buy: () => { data.solarInstalled = true; powerOutage = false; }
      },
      {
        cat: "infra", icon: "🪧",
        title: "Otoyol Dev LED Tabela",
        lvl: data.billboardInstalled ? 1 : 0, max: 1, unlocked: data.billboardInstalled,
        benefit: "+%20 Trafik & VIP",
        desc: "Otoyoldan gelen araç hızını artırır ve daha çok lüks VIP çeker!",
        done: data.billboardInstalled,
        cost: 2100,
        buy: () => (data.billboardInstalled = true)
      },
      ...(C43
        ? (() => {
            const v43 = C43.ensureV43(data);
            return [
              {
                cat: "shop",
                icon: "🫖",
                title: "Hava-Su & Semaver Adası",
                lvl: v43.samovarUnlocked ? v43.samovarLvl : 0,
                max: 5,
                unlocked: v43.samovarUnlocked,
                benefit: v43.samovarUnlocked ? `+${115 + v43.samovarLvl * 52}₺ & +%24 Akın` : "Yeni 3B İkram Adası",
                desc: "İstasyon girişine 3B Hava-Su kulesi ve Karadeniz Semaveri kurar; ikramla rakip Kaya Petrol'den araç çeker!",
                done: v43.samovarUnlocked && v43.samovarLvl >= 5,
                cost: !v43.samovarUnlocked ? 2400 : Math.round(2200 * Math.pow(1.5, v43.samovarLvl)),
                buy: () => {
                  if (!v43.samovarUnlocked) {
                    v43.samovarUnlocked = true;
                    v43.samovarLvl = 1;
                  } else {
                    v43.samovarLvl += 1;
                  }
                }
              }
            ];
          })()
        : [])
    ];

    const unlockedCnt = items.filter((i) => i.unlocked).length;
    const readyCnt = items.filter((i) => !i.done && totalBudget >= i.cost).length;

    const fpNow = M23 && M23.getFuelPricingInfo ? M23.getFuelPricingInfo(data) : null;
    const fuelQuickBar = fpNow
      ? `
        <button id="upQuickFuelPriceBtn" class="up-quick-chip" type="button">
          <span class="uqc-lbl">⛽ Pompa Fiyatı</span>
          <strong>${fpNow.myDiesel.toFixed(2).replace(".", ",")} ₺/L</strong>
          <small>Ayarla ➔</small>
        </button>
      `
      : "";

    const v39Now = R39 && R39.ensureV39 ? R39.ensureV39(data) : null;
    const eqHealth = v39Now ? Math.round(v39Now.equipHealth) : 100;
    const maintCost = R39 ? R39.getMaintenanceCost(data) : 0;
    const eqCol = eqHealth >= 70 ? "#6ee7b7" : eqHealth >= 55 ? "#e7cfa0" : "#e06c75";
    const maintQuickBar = v39Now
      ? `
        <button id="upQuickMaintBtn" class="up-quick-chip" type="button" ${maintCost <= 0 ? "disabled" : ""}>
          <span class="uqc-lbl">🛠️ Kondisyon</span>
          <strong style="color:${eqCol};">%${eqHealth}</strong>
          <small>${maintCost > 0 ? `Bakım (${maintCost}₺)` : "Sorunsuz ✓"}</small>
        </button>
      `
      : "";

    const quickPairHtml = fuelQuickBar || maintQuickBar ? `<div class="up-quick-pair">${fuelQuickBar}${maintQuickBar}</div>` : "";

    const kpiHtml = `
      <div class="shop-kpi-strip">
        <div class="shop-kpi-pill">
          <span>🏗️ SEVİYE</span>
          <strong>Sv.${stationLevel()}</strong>
        </div>
        <div class="shop-kpi-pill">
          <span>✅ AÇIK TESİS</span>
          <strong style="color:#6ee7b7;">${unlockedCnt}/${items.length}</strong>
        </div>
        <div class="shop-kpi-pill">
          <span>🛒 ALINABİLİR</span>
          <strong style="color:${readyCnt > 0 ? "#6ee7b7" : "#94a3b8"};">${readyCnt} Hazır</strong>
        </div>
      </div>
      ${quickPairHtml}
      <div class="pill-tabs-scroll" id="upCatTabs">
        <button class="pill-tab ${activeUpgradeCat === "recommended" ? "active" : ""}" data-ucat="recommended">⭐ Önerilen${readyCnt > 0 ? ` (${readyCnt})` : ""}</button>
        <button class="pill-tab ${activeUpgradeCat === "fuel" ? "active" : ""}" data-ucat="fuel">⛽ Yakıt</button>
        <button class="pill-tab ${activeUpgradeCat === "shop" ? "active" : ""}" data-ucat="shop">🏪 Tesis</button>
        <button class="pill-tab ${activeUpgradeCat === "service" ? "active" : ""}" data-ucat="service">🔧 Servis</button>
        <button class="pill-tab ${activeUpgradeCat === "infra" ? "active" : ""}" data-ucat="infra">⚡ Altyapı</button>
      </div>
    `;
    const headWrap = document.createElement("div");
    headWrap.innerHTML = kpiHtml;
    el.upgradesList.appendChild(headWrap);

    const quickFuelBtn = headWrap.querySelector("#upQuickFuelPriceBtn");
    if (quickFuelBtn && M23) {
      quickFuelBtn.addEventListener("click", () => {
        sfx.tap();
        el.upgradesModal.classList.add("hidden");
        M23.setCommandTab("brand");
        M23.renderCommandModal(data, v23Helpers);
        el.commandV23Modal.classList.remove("hidden");
      });
    }
    const quickMaintBtn = headWrap.querySelector("#upQuickMaintBtn");
    if (quickMaintBtn && R39) {
      quickMaintBtn.addEventListener("click", () => {
        if (R39.performMaintenance(data, { sfx, saveGame, updateHUD, showToast })) {
          openUpgradesModal(true);
        }
      });
    }

    headWrap.querySelectorAll("#upCatTabs .pill-tab").forEach((tb) => {
      tb.addEventListener("click", () => {
        sfx.tap();
        activeUpgradeCat = tb.dataset.ucat;
        openUpgradesModal(true);
      });
    });

    let visibleItems = activeUpgradeCat === "recommended"
      ? items.slice().sort((a, b) => {
          if (a.done !== b.done) return a.done ? 1 : -1;
          const aOk = totalBudget >= a.cost ? 0 : 1;
          const bOk = totalBudget >= b.cost ? 0 : 1;
          if (aOk !== bOk) return aOk - bOk;
          return a.cost - b.cost;
        })
      : items.filter((i) => i.cat === activeUpgradeCat);

    visibleItems.forEach((it) => {
      const canAfford = !it.done && totalBudget >= it.cost;
      const missing = Math.max(0, it.cost - totalBudget);
      const pct = Math.round((it.lvl / Math.max(1, it.max)) * 100);
      const pillCls = it.done ? "pill-max" : !it.unlocked ? "pill-new" : "";
      const pillTxt = it.done ? "MAKS ✓" : !it.unlocked ? "YENİ TESİS" : `Sv.${it.lvl}/${it.max}`;

      const card = document.createElement("div");
      card.className = `upgrade-card ${it.done ? "card-maxed" : canAfford ? "card-affordable" : ""}`;
      card.innerHTML = `
        <div class="up-card-top">
          <div class="up-tile-head">
            <div class="up-icon-tile">${it.icon}</div>
            <span class="up-lvl-pill ${pillCls}">${pillTxt}</span>
          </div>
          <div class="up-info">
            <h3>${it.title}</h3>
            <p>${it.desc}</p>
            <div class="up-meta-row">
              <span class="up-benefit-chip">✨ ${it.benefit}</span>
            </div>
            <div class="up-prog-track"><div class="up-prog-fill" style="width:${pct}%;"></div></div>
          </div>
        </div>
      `;
      const btn = document.createElement("button");
      btn.className = `up-buy-btn ${it.done ? "" : canAfford ? "btn-ready" : "btn-short"}`;
      if (it.done) {
        btn.disabled = true;
        btn.textContent = "✓ MAKSİMUM";
      } else {
        const actionVerb = it.unlocked ? "Yükselt" : "Kur";
        btn.textContent = canAfford
          ? `${actionVerb} • ${it.cost.toLocaleString("tr-TR")} ₺`
          : `🔒 ${it.cost.toLocaleString("tr-TR")} ₺`;
        btn.addEventListener("click", () => {
          payForBusiness(it.cost, it.title, () => {
            it.buy();
            sfx.perfectHit();
            saveGame();
            updateHUD();
            openUpgradesModal(true);
          });
        });
      }
      card.appendChild(btn);
      el.upgradesList.appendChild(card);
    });

    el.upgradesModal.classList.remove("hidden");
  }

  function openStaffModal(keepCat = false) {
    if (!keepCat) sfx.tap();
    const totalBudget = Math.floor((data.cash || 0) + ((data.empire && data.empire.personalCash) || 0));
    el.staffCashText.textContent = formatCompactMoney(data.cash);
    el.staffList.innerHTML = "";

    const staffDefs = [
      { key: "ali", cat: "field", icon: "⛽", wage: 24 + Math.max(0, data.staff.ali - 1) * 10, lvl: data.staff.ali, max: 6, title: "Pompacı Ali", desc: "Pompalara koşup araçlara otomatik yakıt doldurur.", done: data.staff.ali >= 6, cost: data.staff.ali === 0 ? 320 : Math.round(300 * Math.pow(1.55, data.staff.ali)) },
      { key: "duman", cat: "field", icon: "🐕", wage: 15, lvl: data.dumanHired ? 1 : 0, max: 1, title: "Bekçi Köpeği Duman", desc: "Özel olaylarda koku/stres ipuçları verir, Güvenlik +10!", done: data.dumanHired, cost: 220 },
      { key: "zeynep", cat: "facility", icon: "🏪", wage: 26 + Math.max(0, data.staff.zeynep - 1) * 10, lvl: data.staff.zeynep, max: 6, title: "Kasiyer Zeynep", desc: "7/24 Market satışlarını otomatik yapar.", done: data.staff.zeynep >= 6, cost: data.staff.zeynep === 0 ? 420 : Math.round(350 * Math.pow(1.55, data.staff.zeynep)) },
      { key: "kerem", cat: "facility", icon: "⚡", wage: 30 + Math.max(0, data.staff.kerem - 1) * 11, lvl: data.staff.kerem, max: 6, title: "EV Teknisyeni Kerem", desc: "Elektrikli araçları otomatik hızlı şarj eder.", done: data.staff.kerem >= 6, cost: data.staff.kerem === 0 ? 920 : Math.round(480 * Math.pow(1.55, data.staff.kerem)) },
      { key: "kadir", cat: "facility", icon: "🚿", wage: 28 + Math.max(0, data.staff.kadir - 1) * 11, lvl: data.staff.kadir, max: 6, title: "Yıkamacı Kadir", desc: "Oto yıkamaya giren araçları otomatik yıkar.", done: data.staff.kadir >= 6, cost: data.staff.kadir === 0 ? 980 : Math.round(500 * Math.pow(1.55, data.staff.kadir)) },
      { key: "mehmet", cat: "facility", icon: "👨‍🍳", wage: 35 + Math.max(0, data.staff.mehmet - 1) * 13, lvl: data.staff.mehmet, max: 6, title: "Aşçı Mehmet", desc: "Yol Restoranı'ndaki 10 çeşit yemeği otomatik servis eder.", done: data.staff.mehmet >= 6, cost: data.staff.mehmet === 0 ? 1100 : Math.round(520 * Math.pow(1.55, data.staff.mehmet)) },
      { key: "murat", cat: "field", icon: "⛽", wage: 28 + Math.max(0, data.staff.murat - 1) * 11, lvl: data.staff.murat, max: 6, title: "2. Pompacı Murat", desc: "Çoklu pompalarda Ali ile birlikte hızlı dolum yapar.", done: data.staff.murat >= 6, cost: data.staff.murat === 0 ? 1150 : Math.round(580 * Math.pow(1.55, data.staff.murat)) },
      { key: "selin", cat: "facility", icon: "🏨", wage: 36 + Math.max(0, data.staff.selin - 1) * 13, lvl: data.staff.selin, max: 6, title: "Resepsiyonist Selin", desc: "Mini Motel misafirlerine otomatik oda verir.", done: data.staff.selin >= 6, cost: data.staff.selin === 0 ? 1750 : Math.round(720 * Math.pow(1.55, data.staff.selin)) },
      { key: "cemil", cat: "facility", icon: "🔧", wage: 38 + Math.max(0, data.staff.cemil - 1) * 14, lvl: data.staff.cemil, max: 6, title: "Tamir Ustası Cemil", desc: "Tamirhane garajındaki araçları otomatik onarır.", done: data.staff.cemil >= 6, cost: data.staff.cemil === 0 ? 2100 : Math.round(850 * Math.pow(1.55, data.staff.cemil)) },
      { key: "osman", cat: "facility", icon: "⚖️", wage: 36 + Math.max(0, data.staff.osman - 1) * 13, lvl: data.staff.osman, max: 6, title: "Kantarcı Osman", desc: "Tır Kantarı'ndaki tırları otomatik tartar ve ücret alır.", done: data.staff.osman >= 6, cost: data.staff.osman === 0 ? 2250 : Math.round(880 * Math.pow(1.55, data.staff.osman)) },
      { key: "hasan", cat: "field", icon: "⛽", wage: 34 + Math.max(0, data.staff.hasan - 1) * 12, lvl: data.staff.hasan, max: 6, title: "3. Pompacı Hasan", desc: "9 pompalı dev istasyonda 3. pompacı olarak hız katar.", done: data.staff.hasan >= 6, cost: data.staff.hasan === 0 ? 3200 : Math.round(1050 * Math.pow(1.55, data.staff.hasan)) },
      ...(C43
        ? (() => {
            const v43 = C43.ensureV43(data);
            return [
              {
                key: "dursun",
                cat: "field",
                icon: "🫖",
                wage: 26,
                lvl: v43.dursunHired ? 1 : 0,
                max: 1,
                title: "Meydancı Dursun Usta",
                desc: "3B Semaver çayı ve ücretsiz hava servisini kesintisiz otomatik yapar, bahşiş ve araç akını sağlar.",
                done: v43.dursunHired,
                cost: 3600
              }
            ];
          })()
        : []),
      { key: "manager", cat: "mgmt", icon: "👔", wage: 55, lvl: data.empire.managerHired ? 1 : 0, max: 1, vip: true, title: "İstasyon Müdürü Kemal Bey", desc: "İstasyonu tam otopilotta yönetir, rutin olayları çözer ve sadece kritik krizlerde seni arar!", done: data.empire.managerHired, cost: 4500 }
    ];

    const hiredCnt = staffDefs.filter((s) => s.lvl > 0).length;
    const dailyWages = calcDailyStaffWages().total;
    const readyCnt = staffDefs.filter((s) => !s.done && totalBudget >= s.cost).length;

    const headWrap = document.createElement("div");
    headWrap.innerHTML = `
      <div class="shop-kpi-strip">
        <div class="shop-kpi-pill">
          <span>👷 AKTİF EKİP</span>
          <strong style="color:#4ade80;">${hiredCnt}/${staffDefs.length}</strong>
        </div>
        <div class="shop-kpi-pill">
          <span>💸 GÜNLÜK MAAŞ</span>
          <strong style="color:#f87171;">-${formatCompactMoney(dailyWages)}₺</strong>
        </div>
        <div class="shop-kpi-pill">
          <span>👔 MÜDÜR</span>
          <strong style="color:${data.empire.managerHired ? "#4ade80" : "#fde68a"};">${data.empire.managerHired ? "Görevde ✓" : "Yok"}</strong>
        </div>
      </div>
      <div class="pill-tabs-scroll" id="staffCatTabs">
        <button class="pill-tab ${activeStaffCat === "all" ? "active" : ""}" data-scat="all">🌟 Tümü${readyCnt > 0 ? ` (${readyCnt})` : ""}</button>
        <button class="pill-tab ${activeStaffCat === "field" ? "active" : ""}" data-scat="field">⛽ Saha</button>
        <button class="pill-tab ${activeStaffCat === "facility" ? "active" : ""}" data-scat="facility">🏪 Tesis</button>
        <button class="pill-tab ${activeStaffCat === "mgmt" ? "active" : ""}" data-scat="mgmt">👔 Yönetim</button>
      </div>
    `;
    el.staffList.appendChild(headWrap);

    headWrap.querySelectorAll("#staffCatTabs .pill-tab").forEach((tb) => {
      tb.addEventListener("click", () => {
        sfx.tap();
        activeStaffCat = tb.dataset.scat;
        openStaffModal(true);
      });
    });

    let visibleStaff = activeStaffCat === "all"
      ? staffDefs.slice().sort((a, b) => {
          if (a.done !== b.done) return a.done ? 1 : -1;
          const aOk = totalBudget >= a.cost ? 0 : 1;
          const bOk = totalBudget >= b.cost ? 0 : 1;
          if (aOk !== bOk) return aOk - bOk;
          return a.cost - b.cost;
        })
      : staffDefs.filter((s) => s.cat === activeStaffCat);

    visibleStaff.forEach((st) => {
      const canAfford = !st.done && totalBudget >= st.cost;
      const missing = Math.max(0, st.cost - totalBudget);
      const pct = Math.round((st.lvl / Math.max(1, st.max)) * 100);
      const pillCls = st.done ? "pill-max" : st.lvl === 0 ? "pill-new" : "";
      const pillTxt = st.done ? "TAMAM ✓" : st.lvl === 0 ? "BOŞ KADRO" : `Sv.${st.lvl}/${st.max}`;

      const card = document.createElement("div");
      card.className = `upgrade-card ${st.vip ? "card-vip" : st.done ? "card-maxed" : canAfford ? "card-affordable" : ""}`;
      card.innerHTML = `
        <div class="up-card-top">
          <div class="up-tile-head">
            <div class="up-icon-tile">${st.icon}</div>
            <span class="up-lvl-pill ${pillCls}">${pillTxt}</span>
          </div>
          <div class="up-info">
            <h3>${st.title}</h3>
            <p>${st.desc}</p>
            <div class="up-meta-row">
              <span class="up-wage-chip">💰 ${st.wage}₺/g</span>
              ${st.lvl > 0 && st.max > 1 ? `<span class="up-benefit-chip">⚡ x${(1 + st.lvl * 0.2).toFixed(1)}</span>` : ""}
            </div>
            <div class="up-prog-track"><div class="up-prog-fill" style="width:${pct}%;"></div></div>
          </div>
        </div>
      `;
      const btn = document.createElement("button");
      btn.className = `up-buy-btn ${st.done ? "" : canAfford ? "btn-ready" : "btn-short"}`;
      if (st.done) {
        btn.disabled = true;
        btn.textContent = st.key === "duman" || st.key === "manager" ? "✓ GÖREVDE" : "✓ MAKSİMUM";
      } else {
        const verb = st.lvl === 0 ? (st.key === "duman" ? "Sahiplen" : st.key === "manager" ? "Ata" : "İşe Al") : "Eğit";
        btn.textContent = canAfford
          ? `${verb} • ${st.cost.toLocaleString("tr-TR")} ₺`
          : `🔒 ${st.cost.toLocaleString("tr-TR")} ₺`;
        btn.addEventListener("click", () => {
          payForBusiness(st.cost, st.title, () => {
            if (st.key === "duman") {
              data.dumanHired = true;
              data.security = clamp(data.security + 10, 0, 100);
              sfx.dogBark();
            } else if (st.key === "dursun" && C43) {
              const v43 = C43.ensureV43(data);
              v43.dursunHired = true;
              v43.samovarUnlocked = true;
              sfx.perfectHit();
              showToast("🫖 Meydancı Dursun Usta göreve başladı! Çay ve hava servisi artık otomatik.");
            } else if (st.key === "manager") {
              data.empire.managerHired = true;
              EMP.addManagerLog(data.empire, "👔 Kemal Bey: Merhaba patron! İstasyon emin ellerde, sen yeni arazilere rahatça odaklanabilirsin.");
              sfx.perfectHit();
              showToast("👔 Müdür Kemal atandı! İstasyon artık tam otopilotta!");
            } else {
              data.staff[st.key] += 1;
              sfx.perfectHit();
            }
            saveGame();
            updateHUD();
            openStaffModal(true);
          });
        });
      }
      card.appendChild(btn);
      el.staffList.appendChild(card);
    });

    el.staffModal.classList.remove("hidden");
  }

  // =========================================================================
  // 💳 KASADAN MI, ŞAHSİ CÜZDANDAN MI? (EVRENSEL YATIRIM ÖDEME SEÇİCİSİ)
  // =========================================================================
  let pendingPayment = null;

  function payForBusiness(cost, itemLabel, onPaid) {
    const compCash = Math.floor(data.cash || 0);
    const persCash = Math.floor((data.empire && data.empire.personalCash) || 0);

    if (compCash + persCash < cost) {
      sfx.burnFail();
      showToast(`Yetersiz bakiye! ${cost.toLocaleString("tr-TR")} ₺ gerekli (Kasa + Cüzdan: ${(compCash + persCash).toLocaleString("tr-TR")} ₺)`);
      return;
    }

    // Şahsi cüzdan henüz boşsa (0 ₺) gereksiz ikinci pencere açmadan doğrudan şirket kasasından öde!
    if (persCash <= 0 && compCash >= cost) {
      data.cash -= cost;
      onPaid("company");
      return;
    }

    pendingPayment = { cost, itemLabel, onPaid };
    el.payChoiceTitle.textContent = `"${itemLabel}" için ödeme kaynağını seç:`;
    el.payChoiceAmount.textContent = `${cost.toLocaleString("tr-TR")} ₺`;
    el.payCompanyBal.textContent = `Mevcut: ${compCash.toLocaleString("tr-TR")} ₺${compCash < cost ? " (Tek başına yetersiz)" : ""}`;
    el.payPersonalBal.textContent = `Mevcut: ${persCash.toLocaleString("tr-TR")} ₺${persCash < cost ? " (Tek başına yetersiz)" : ""}`;
    el.payFromCompanyBtn.disabled = compCash < cost;
    el.payFromPersonalBtn.disabled = persCash < cost;

    const canSplit = compCash > 0 && persCash > 0 && compCash + persCash >= cost;
    if (canSplit) {
      const fromComp = Math.min(compCash, cost);
      const fromPers = cost - fromComp;
      if (fromPers > 0) {
        el.paySplitSub.textContent = `Kasadan ${fromComp.toLocaleString("tr-TR")} ₺ + Cüzdandan ${fromPers.toLocaleString("tr-TR")} ₺`;
        el.paySplitBtn.classList.remove("hidden");
      } else {
        el.paySplitBtn.classList.add("hidden");
      }
    } else {
      el.paySplitBtn.classList.add("hidden");
    }

    sfx.tap();
    el.payChoiceModal.classList.remove("hidden");
  }

  function completePendingPayment(mode) {
    if (!pendingPayment) return;
    const { cost, onPaid } = pendingPayment;
    if (mode === "company") {
      if (data.cash < cost) return;
      data.cash -= cost;
    } else if (mode === "personal") {
      if ((data.empire.personalCash || 0) < cost) return;
      data.empire.personalCash -= cost;
    } else if (mode === "split") {
      const fromComp = Math.min(Math.floor(data.cash || 0), cost);
      const fromPers = cost - fromComp;
      if ((data.empire.personalCash || 0) < fromPers) return;
      data.cash -= fromComp;
      data.empire.personalCash -= fromPers;
    }
    const cb = onPaid;
    pendingPayment = null;
    el.payChoiceModal.classList.add("hidden");
    cb(mode);
  }

  if (el.payFromCompanyBtn) el.payFromCompanyBtn.addEventListener("click", () => completePendingPayment("company"));
  if (el.payFromPersonalBtn) el.payFromPersonalBtn.addEventListener("click", () => completePendingPayment("personal"));
  if (el.paySplitBtn) el.paySplitBtn.addEventListener("click", () => completePendingPayment("split"));
  if (el.payCancelBtn) {
    el.payCancelBtn.addEventListener("click", () => {
      sfx.tap();
      pendingPayment = null;
      el.payChoiceModal.classList.add("hidden");
    });
  }

  // =========================================================================
  // BÖLGE SEKMELERİ, ŞEHİR & AKILLI TELEFON BAĞLANTILARI
  // =========================================================================
  const empireHelpers = {
    sfx,
    showToast,
    saveGame,
    updateHUD,
    payForBusiness,
    fillMainTankFull() {
      data.fuelStock = maxFuelCapacity();
    },
    openPersonalSalary() {
      EMP.setCityTab("salary");
      EMP.renderCityModal(data, empireHelpers);
      el.cityModal.classList.remove("hidden");
    },
    openDailyReport() {
      openDayReport(false);
    },
    triggerVipRush(sec) {
      vipRushTimer = Math.max(vipRushTimer, sec || 30);
    }
  };

  const v23Helpers = {
    sfx,
    showToast,
    saveGame,
    updateHUD,
    payForBusiness,
    getActiveLand: () => activeLand,
    onBossNearLand(nearLand) {
      syncActiveLandFromCamera(nearLand);
    }
  };

  const v24Helpers = {
    sfx,
    showToast,
    saveGame,
    updateHUD,
    payForBusiness,
    triggerVipRush(sec) {
      vipRushTimer = Math.max(vipRushTimer, sec || 30);
    },
    focusZone(zoneId) {
      switchLand(zoneId);
    }
  };

  const m28Helpers = {
    sfx,
    showToast,
    saveGame,
    updateHUD,
    payForBusiness,
    triggerVipRush(sec) {
      vipRushTimer = Math.max(vipRushTimer, sec || 30);
    },
    fillMainTankFull() {
      data.fuelStock = maxFuelCapacity();
    },
    onTramDropPassengers() {
      marketQueue = Math.min(6, marketQueue + 1);
      if (data.restaurantUnlocked && restaurantQueue.length < 5 && Math.random() < 0.5) {
        restaurantQueue.push(pickRestaurantDish());
      }
    },
    openWorldCitiesMap() {
      toggleProvinceBirdseye();
    },
    openCivicServices() {
      if (M28 && el.metropolisModal) {
        M28.setMetroTab("services");
        M28.renderMetropolisModal(data, m28Helpers);
        el.metropolisModal.classList.remove("hidden");
      } else if (R29 && el.realCityModal) {
        R29.setRcTab("civic");
        R29.renderRealCityModal(data, m28Helpers);
        el.realCityModal.classList.remove("hidden");
      }
    },
    applyImportedSave(parsed) {
      const mergedStaff = Object.assign(
        { ali: 0, murat: 0, hasan: 0, zeynep: 0, mehmet: 0, kerem: 0, selin: 0, osman: 0, kadir: 0, cemil: 0 },
        parsed.staff || {}
      );
      const mergedDaily = Object.assign(createEmptyDailyStats(), parsed.daily || {});
      const mergedEmpire = EMP.mergeEmpire(parsed.empire);
      Object.assign(data, parsed);
      data.staff = mergedStaff;
      data.daily = mergedDaily;
      data.empire = mergedEmpire;
      data.reputation = clamp(Number.isFinite(data.reputation) ? data.reputation : 50, 0, 100);
      data.security = clamp(Number.isFinite(data.security) ? data.security : 65, 0, 100);
      data.dayNumber = Math.max(1, Number.isFinite(data.dayNumber) ? data.dayNumber : 1);
      if (M23) M23.applyBrandThemeToDOM(data);
      saveGame(true);
      updateHUD(true);
    }
  };

  function switchLand(land) {
    if (M23 && M23.isDriving()) M23.stopDriving();
    if (G38 && G38.isPiloting && G38.isPiloting()) G38.stopPilotMode();
    if (E3D && E3D.isStreetViewMode && E3D.isStreetViewMode() && E3D.setStreetViewMode) {
      E3D.setStreetViewMode(false);
      if (el.btnStreetView) el.btnStreetView.classList.remove("street-on");
    }
    const prevLand = activeLand;
    activeLand = land;
    sfx.tap();
    if (H16 && prevLand !== land && data.empire && data.empire.v16 && data.empire.v16.vipAssets && data.empire.v16.vipAssets.helicopter) {
      H16.triggerHelicopterFlight({
        onHeliBonus() {
          const now = Date.now();
          if (now - lastHeliBonusAt > 20000) {
            lastHeliBonusAt = now;
            data.cash += 250;
            showToast("🚁 Patron Helikopteriyle VIP Denetim! (+250 ₺)");
          }
        }
      });
    }
    if (land === "district_hall") {
      el.liveHintText.textContent = "🏛️ Merkez İlçe Belediye Binası (Kurulu): Dokunup İlçe Başkanlığı makamını aç!";
    } else if (land === "metro_hall") {
      el.liveHintText.textContent = "👑 Büyükşehir Belediye Sarayı (Kurulu): Dokunup 11 İlçe Büyükşehir makamını aç!";
    } else if (land === "mansion") {
      el.liveHintText.textContent = "🏡 Kuzey Malikane Tepesi: Dokunup Havuz, VIP Davet ve Garajını yönet!";
    } else if (land === "port") {
      el.liveHintText.textContent = "⚓ Güney Deniz Limanı: Dokunup 3D İhracat Gemisi yükle & Marina'yı gör!";
    } else if (land === "land2") {
      el.liveHintText.textContent = data.empire.land2Owned
        ? "🅿️ Otopark (20->150) & 🏬 AVM Dükkanları: Dokun kur ve kiraya ver!"
        : "🏗️ 2. Arazi tapusunu alıp Otopark ve AVM kur!";
    } else if (land === "land3") {
      const l3Owned = !!(data.empire.land3 && data.empire.land3.owned);
      el.liveHintText.textContent = l3Owned
        ? "🏎️ Go-Kart • 🏭 Rafineri & 10 Tır Filosu • 🏖️ Tatil Köyü!"
        : "🎡 3. Arazi tapusunu alıp Go-Kart, Tır Filosu ve Tatil Köyü kur!";
    } else if (land.startsWith("land") && XL) {
      const lDef = XL.getLandDef(land);
      const st = data.empire.extraLands && data.empire.extraLands[land];
      const isAuto = !!(st && st.staff && (st.staff.manager || (st.staff.clerk && st.staff.cleaner)));
      el.liveHintText.textContent = !st || !st.owned
        ? lDef && lDef.rivalBoss
          ? `⚔️ ${lDef.name}: Rakip ${lDef.rivalBoss}'den satın al ve kendi yapını kur!`
          : `🏞️ ${lDef.name}: Tapuyu alıp 15 farklı 3D yapıdan birini seç!`
        : !st.projectKey
        ? `🏗️ ${lDef.num}. Arazi: 15 yapıdan birini (Karma Gökdelen, Otel, Havalimanı vb.) seç!`
        : isAuto
        ? `🟢 ${lDef.num}. Arazi Tam Otopilot! Müşteri kaydı ve temizlik otomatik dönüyor!`
        : `👆 Önce müşteri/temizlikle sen ilgilen, büyüdükçe eleman al!`;
    } else {
      el.liveHintText.textContent = "👆 Pompadaki araca dokun / basılı tut!";
    }
    updateHUD();
    if (el.landRibbonTrack) {
      const activeChip = el.landRibbonTrack.querySelector(`.land-chip[data-land="${land}"]`);
      if (activeChip && activeChip.scrollIntoView) {
        activeChip.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    }
    if (el.quickSettingsPopover) el.quickSettingsPopover.classList.add("hidden");
    if (is3DActive && E3D.focusLand) E3D.focusLand(land, false);
  }

  // Tek haritada parmakla başka araziye kaydırınca üst şeridi sessizce senkronize et (kamerayı geri çekmeden!)
  function syncActiveLandFromCamera(land) {
    if (!land || land === activeLand) return;
    activeLand = land;
    if (land === "district_hall") {
      el.liveHintText.textContent = "🏛️ Merkez İlçe Belediyesi — dokunup makamı incele!";
    } else if (land === "metro_hall") {
      el.liveHintText.textContent = "👑 Büyükşehir Belediye Sarayı — dokunup 11 ilçe üst makamını gör!";
    } else if (land === "mansion") {
      el.liveHintText.textContent = "🏡 Patron Malikanesi Tepesi — dokunup yönet!";
    } else if (land === "port") {
      el.liveHintText.textContent = "⚓ Uluslararası İhracat Limanı — dokunup gemi gönder!";
    } else if (land === "land2") {
      el.liveHintText.textContent = data.empire.land2Owned
        ? "🅿️ 2. Arazi: Otopark & Grand AVM — dokunup yönet!"
        : "🏗️ 2. Arazi Satılık — dokunup tapusunu al!";
    } else if (land === "land3") {
      const l3Owned = !!(data.empire.land3 && data.empire.land3.owned);
      el.liveHintText.textContent = l3Owned
        ? "🎡 3. Arazi: Lunapark, Rafineri & Tatil Köyü!"
        : "🎡 3. Arazi Satılık — dokunup tapusunu al!";
    } else if (land.startsWith("land") && XL) {
      const lDef = XL.getLandDef(land);
      const st = data.empire.extraLands && data.empire.extraLands[land];
      el.liveHintText.textContent = !st || !st.owned
        ? lDef && lDef.rivalBoss
          ? `⚔️ ${lDef.name}: Rakip ${lDef.rivalBoss}'den satın al!`
          : `🏞️ ${lDef.name}: Satılık Arsa — dokunup al!`
        : `🏙️ ${lDef.num}. Arazi — dokunup yönet veya kaydırarak gez!`;
    } else {
      el.liveHintText.textContent = "👆 Pompadaki araca dokun veya sürükleyip tüm 16 araziyi gez!";
    }
    updateHUD();
    if (el.landRibbonTrack) {
      const activeChip = el.landRibbonTrack.querySelector(`.land-chip[data-land="${land}"]`);
      if (activeChip && activeChip.scrollIntoView) {
        activeChip.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    }
  }

  // Tek dokunuşlu 10 Arazi Şeridi & ◀ / ▶ Okları
  if (el.landRibbonTrack) {
    el.landRibbonTrack.querySelectorAll(".land-chip").forEach((chip) => {
      chip.addEventListener("click", () => switchLand(chip.dataset.land));
    });
  }
  if (el.btnPrevLand) {
    el.btnPrevLand.addEventListener("click", () => {
      const idx = LAND_ORDER.indexOf(activeLand);
      const prevIdx = (idx - 1 + LAND_ORDER.length) % LAND_ORDER.length;
      switchLand(LAND_ORDER[prevIdx]);
    });
  }
  if (el.btnNextLand) {
    el.btnNextLand.addEventListener("click", () => {
      const idx = LAND_ORDER.indexOf(activeLand);
      const nextIdx = (idx + 1) % LAND_ORDER.length;
      switchLand(LAND_ORDER[nextIdx]);
    });
  }

  // Üst Para Rozetleri & Hızlı Ayarlar Paneli
  if (el.cashPillBtn) {
    el.cashPillBtn.addEventListener("click", () => {
      sfx.tap();
      if (el.quickSettingsPopover) el.quickSettingsPopover.classList.add("hidden");
      openDayReport(false);
    });
  }
  if (el.personalPillBtn) {
    el.personalPillBtn.addEventListener("click", () => {
      sfx.tap();
      if (el.quickSettingsPopover) el.quickSettingsPopover.classList.add("hidden");
      EMP.renderCityModal(data, empireHelpers);
      el.cityModal.classList.remove("hidden");
    });
  }
  if (el.settingsToggleBtn && el.quickSettingsPopover) {
    el.settingsToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      sfx.tap();
      el.quickSettingsPopover.classList.toggle("hidden");
    });
    document.addEventListener("pointerdown", (e) => {
      if (
        !el.quickSettingsPopover.classList.contains("hidden") &&
        !el.quickSettingsPopover.contains(e.target) &&
        e.target !== el.settingsToggleBtn
      ) {
        el.quickSettingsPopover.classList.add("hidden");
      }
    });
  }
  if (el.backToSplashBtn) {
    el.backToSplashBtn.addEventListener("click", () => {
      sfx.tap();
      if (el.quickSettingsPopover) el.quickSettingsPopover.classList.add("hidden");
      el.startGameBtn.textContent = "▶ KALDIĞIN YERDEN DEVAM ET";
      ensureSplashResetButton();
      el.startScreen.classList.remove("hidden");
    });
  }

  // v39.0/v41.0 — ⚡ Mobil Akıcılık Modu & 🎯 Kariyer/Günlük Ödüller
  const perfModeBtn = document.getElementById("perfModeBtn");
  if (perfModeBtn && E3D && E3D.getPerformanceMode) {
    const syncPerfLbl = () => {
      perfModeBtn.textContent = E3D.getPerformanceMode() === "smooth" ? "⚡ Grafik: Akıcı" : "✨ Grafik: Yüksek";
    };
    syncPerfLbl();
    perfModeBtn.addEventListener("click", () => {
      sfx.tap();
      const next = E3D.getPerformanceMode() === "smooth" ? "high" : "smooth";
      E3D.setPerformanceMode(next);
      syncPerfLbl();
      showToast(next === "smooth" ? "⚡ Akıcı Mobil Mod aktif (daha az ısınma & kasma)!" : "✨ Yüksek Grafik Modu aktif!");
    });
  }
  const quickOpenCareerBtn = document.getElementById("quickOpenCareerBtn");
  const careerModal = document.getElementById("careerModal");
  const closeCareerModalBtn = document.getElementById("closeCareerModalBtn");
  if (quickOpenCareerBtn && careerModal && R39) {
    quickOpenCareerBtn.addEventListener("click", () => {
      sfx.tap();
      if (el.quickMenuModal) el.quickMenuModal.classList.add("hidden");
      R39.renderCareerModal(data, { sfx, saveGame, updateHUD, showToast, maxFuelCapacity });
      careerModal.classList.remove("hidden");
    });
  }
  if (closeCareerModalBtn && careerModal) {
    closeCareerModalBtn.addEventListener("click", () => {
      sfx.tap();
      careerModal.classList.add("hidden");
    });
  }

  // v41.0 — Kritik olmayan pencerelerde dış alana dokununca (mobil + masaüstü) zahmetsizce kapat
  const LOCKED_MODAL_IDS = new Set(["storyModal", "storyResultModal", "payChoiceModal", "dayReportModal"]);
  document.querySelectorAll(".overlay-modal").forEach((modalEl) => {
    if (LOCKED_MODAL_IDS.has(modalEl.id)) return;
    modalEl.addEventListener("click", (ev) => {
      if (ev.target === modalEl) {
        sfx.tap();
        modalEl.classList.add("hidden");
      }
    });
  });
  document.body.addEventListener("click", (ev) => {
    if (ev.target !== document.body) return;
    document.querySelectorAll(".overlay-modal:not(.hidden)").forEach((m) => {
      if (!LOCKED_MODAL_IDS.has(m.id)) m.classList.add("hidden");
    });
  });

  if (el.openLandsDirBtn) {
    el.openLandsDirBtn.addEventListener("click", () => {
      toggleProvinceBirdseye();
    });
  }
  if (el.closeLandsDirBtn) {
    el.closeLandsDirBtn.addEventListener("click", () => el.landsDirectoryModal.classList.add("hidden"));
  }

  // v28.0 — 🌐 Büyükşehir & İmparatorluk Merkezi (Tramvay, Motokurye, Belediye, 1+10 Şehir, Oto Pazarı, Kupa Vitrini)
  if (el.popPillBtn && M28 && el.metropolisModal) {
    el.popPillBtn.addEventListener("click", () => {
      sfx.tap();
      M28.setMetroTab("population");
      M28.renderMetropolisModal(data, m28Helpers);
      el.metropolisModal.classList.remove("hidden");
      const box = el.metropolisModal.querySelector(".modal-box");
      if (box) box.scrollTop = 0;
    });
  }
  if (el.metropolisBtn && M28) {
    el.metropolisBtn.addEventListener("click", () => {
      sfx.tap();
      M28.renderMetropolisModal(data, m28Helpers);
      el.metropolisModal.classList.remove("hidden");
      const box = el.metropolisModal.querySelector(".modal-box");
      if (box) box.scrollTop = 0;
    });
  }
  if (el.closeMetropolisBtn) {
    el.closeMetropolisBtn.addEventListener("click", () => el.metropolisModal.classList.add("hidden"));
  }
  if (el.metropolisModal) {
    el.metropolisModal.querySelectorAll(".metro28-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!M28) return;
        sfx.tap();
        M28.setMetroTab(btn.dataset.mtab);
        M28.renderMetropolisModal(data, m28Helpers);
      });
    });
  }

  // v29.0 — 🏪 Yaşayan Şehir & Ticaret + 🧭 Tüm Menüler Rehber Çekmecesi + 🚶 Sokak Kamerası
  if (el.btnStreetView && R29) {
    el.btnStreetView.addEventListener("click", () => {
      R29.toggleStreetView(m28Helpers);
    });
  }
  if (el.realCityBizBtn && R29) {
    el.realCityBizBtn.addEventListener("click", () => {
      sfx.tap();
      R29.renderRealCityModal(data, m28Helpers);
      el.realCityModal.classList.remove("hidden");
      const box = el.realCityModal.querySelector(".modal-box");
      if (box) box.scrollTop = 0;
    });
  }
  if (el.closeRealCityBtn) {
    el.closeRealCityBtn.addEventListener("click", () => el.realCityModal.classList.add("hidden"));
  }
  if (el.realCityModal) {
    el.realCityModal.querySelectorAll(".rc29-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!R29) return;
        sfx.tap();
        R29.setRcTab(btn.dataset.rctab);
        R29.renderRealCityModal(data, m28Helpers);
      });
    });
  }

  if (el.openAllMenusBtn && el.quickMenuModal) {
    el.openAllMenusBtn.addEventListener("click", () => {
      sfx.tap();
      updateHUD(true);
      el.quickMenuModal.classList.remove("hidden");
    });
  }
  if (el.closeQuickMenuBtn && el.quickMenuModal) {
    el.closeQuickMenuBtn.addEventListener("click", () => el.quickMenuModal.classList.add("hidden"));
  }
  const qBizBtn = document.getElementById("quickOpenBizBtn");
  if (qBizBtn && R29 && el.realCityModal) {
    qBizBtn.addEventListener("click", () => {
      sfx.tap();
      if (el.quickMenuModal) el.quickMenuModal.classList.add("hidden");
      R29.renderRealCityModal(data, m28Helpers);
      el.realCityModal.classList.remove("hidden");
    });
  }
  const qMuniBtn = document.getElementById("quickOpenMuniBtn");
  if (qMuniBtn && M28 && el.metropolisModal) {
    qMuniBtn.addEventListener("click", () => {
      sfx.tap();
      if (el.quickMenuModal) el.quickMenuModal.classList.add("hidden");
      M28.renderMetropolisModal(data, m28Helpers);
      el.metropolisModal.classList.remove("hidden");
    });
  }
  const qBankBtn = document.getElementById("quickOpenBankBtn");
  if (qBankBtn && B36 && el.bankCenterModal) {
    qBankBtn.addEventListener("click", () => {
      sfx.tap();
      if (el.quickMenuModal) el.quickMenuModal.classList.add("hidden");
      B36.openBankModal(null, data, empireHelpers);
    });
  }
  const qHoldBtn = document.getElementById("quickOpenHoldingBtn");
  if (qHoldBtn && H16 && el.holdingHubModal) {
    qHoldBtn.addEventListener("click", () => {
      sfx.tap();
      if (el.quickMenuModal) el.quickMenuModal.classList.add("hidden");
      H16.renderHubModal(data, empireHelpers);
      el.holdingHubModal.classList.remove("hidden");
    });
  }
  const qmExpBtn = document.getElementById("qmExportSaveBtn");
  if (qmExpBtn) {
    qmExpBtn.addEventListener("click", () => {
      try {
        saveGame(true);
        const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(data))));
        const area = document.getElementById("qmSaveCodeArea");
        if (area) {
          area.value = encoded;
          if (area.select) area.select();
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(encoded).catch(() => {});
        }
        sfx.perfectHit();
        showToast("📋 Kayıt kodun kutuya hazırlandı!");
      } catch (_) {}
    });
  }
  const qmImpBtn = document.getElementById("qmImportSaveBtn");
  if (qmImpBtn) {
    qmImpBtn.addEventListener("click", () => {
      const area = document.getElementById("qmSaveCodeArea");
      const raw = ((area && area.value) || "").trim();
      if (!raw) return showToast("Önce kayıt kodunu kutuya yapıştır!");
      try {
        const parsed = JSON.parse(decodeURIComponent(escape(atob(raw))));
        if (!parsed || typeof parsed.cash !== "number") throw new Error("Invalid");
        m28Helpers.applyImportedSave(parsed);
        sfx.perfectHit();
        showToast("✅ Kayıt başarıyla yüklendi!");
      } catch (_) {
        sfx.burnFail();
        showToast("⚠️ Geçersiz kayıt kodu!");
      }
    });
  }
  if (el.quickOpenWorldBtn) {
    el.quickOpenWorldBtn.addEventListener("click", () => {
      toggleProvinceBirdseye();
    });
  }
  if (el.quickMenuModal) {
    ["openPhoneBtn", "openCityBtn", "commandV23Btn", "cityDistrictBtn", "reportBtn"].forEach((bid) => {
      const b = document.getElementById(bid);
      if (b) {
        b.addEventListener("click", () => {
          el.quickMenuModal.classList.add("hidden");
        });
      }
    });
  }

  // v36.0 — 🏦 Birleşik Banka & Finans Merkezi (Kredi, Vadeli Kasa, Kendi Bankan, Döviz/Altın, Borsa/IPO, Maaş & Hazine)
  if (el.bankCenterBtn && B36) {
    el.bankCenterBtn.addEventListener("click", () => {
      sfx.tap();
      B36.openBankModal(null, data, empireHelpers);
    });
  }
  if (el.closeBankCenterBtn && el.bankCenterModal) {
    el.closeBankCenterBtn.addEventListener("click", () => el.bankCenterModal.classList.add("hidden"));
  }
  if (el.bankCenterModal) {
    el.bankCenterModal.querySelectorAll(".bank36-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!B36) return;
        sfx.tap();
        B36.setBankTab(btn.dataset.btab);
        B36.renderBankModal(data, empireHelpers);
      });
    });
  }

  if (el.holdingHubBtn && H16) {
    el.holdingHubBtn.addEventListener("click", () => {
      sfx.tap();
      H16.renderHubModal(data, empireHelpers);
      el.holdingHubModal.classList.remove("hidden");
      const box = el.holdingHubModal.querySelector(".modal-box");
      if (box) box.scrollTop = 0;
    });
  }
  if (el.closeHoldingHubBtn) {
    el.closeHoldingHubBtn.addEventListener("click", () => el.holdingHubModal.classList.add("hidden"));
  }
  document.querySelectorAll(".hub-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!H16) return;
      sfx.tap();
      H16.setHubTab(btn.dataset.hub);
      H16.renderHubModal(data, empireHelpers);
    });
  });

  // v23.0 — ⚡ Komuta Merkezi (Fiyat, Marka, İhaleler, Moral) + 🏎️ 3D Sürüş + 🚑 Acil Müdahale
  if (el.commandV23Btn && M23) {
    el.commandV23Btn.addEventListener("click", () => {
      sfx.tap();
      M23.renderCommandModal(data, v23Helpers);
      el.commandV23Modal.classList.remove("hidden");
      const box = el.commandV23Modal.querySelector(".modal-box");
      if (box) box.scrollTop = 0;
    });
  }
  if (el.closeCommandV23Btn) {
    el.closeCommandV23Btn.addEventListener("click", () => el.commandV23Modal.classList.add("hidden"));
  }
  document.querySelectorAll(".cmd23-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!M23) return;
      sfx.tap();
      M23.setCommandTab(btn.dataset.cmdtab);
      M23.renderCommandModal(data, v23Helpers);
    });
  });
  if (el.btnDriveBossCar && M23) {
    el.btnDriveBossCar.addEventListener("click", () => {
      M23.toggleDriving(data, activeLand, v23Helpers);
    });
  }
  if (el.cityEmergencyBar && M23) {
    el.cityEmergencyBar.addEventListener("click", () => {
      M23.dispatchEmergency(data, v23Helpers, false);
      if (M23.dismissEmergencyBanner) M23.dismissEmergencyBanner();
      el.cityEmergencyBar.classList.add("hidden");
    });
  }
  const radioCycleBtn = document.getElementById("btnRadioCycle");
  if (radioCycleBtn && L37) {
    radioCycleBtn.addEventListener("click", () => {
      L37.cycleRadioStation(data, m28Helpers);
    });
    L37.syncRadioButtonDOM((data.empire && data.empire.v37 && data.empire.v37.radioChannel) || "off");
  }
  const newsTickerEl = document.getElementById("cityNewsTickerBar");
  if (newsTickerEl && L37) {
    newsTickerEl.addEventListener("click", () => {
      L37.dismissBreakingNews();
    });
  }
  const liveMapEvBar = document.getElementById("liveMapEventBar");
  if (liveMapEvBar && L37) {
    liveMapEvBar.addEventListener("click", () => {
      L37.handleMapEventTap(data, m28Helpers);
    });
  }
  [
    ["drvUpBtn", "up"],
    ["drvDownBtn", "down"],
    ["drvLeftBtn", "left"],
    ["drvRightBtn", "right"]
  ].forEach(([id, dir]) => {
    const b = document.getElementById(id);
    if (!b || !M23) return;
    const onDown = (ev) => {
      ev.preventDefault();
      M23.setTouchDir(dir, true);
    };
    const onUp = () => M23.setTouchDir(dir, false);
    b.addEventListener("pointerdown", onDown);
    b.addEventListener("pointerup", onUp);
    b.addEventListener("pointerleave", onUp);
    b.addEventListener("pointercancel", onUp);
  });
  const drvInspectBtn = document.getElementById("drvInspectBtn");
  if (drvInspectBtn && M23) {
    drvInspectBtn.addEventListener("click", () => {
      if (G38 && G38.isPiloting()) {
        G38.triggerPilotAction(data, m28Helpers);
      } else {
        M23.honkAndInspect(data, v23Helpers);
      }
    });
  }
  const drvExitBtn = document.getElementById("drvExitBtn");
  if (drvExitBtn && M23) {
    drvExitBtn.addEventListener("click", () => {
      if (G38 && G38.isPiloting()) {
        G38.stopPilotMode(m28Helpers);
      } else {
        M23.stopDriving(v23Helpers);
      }
    });
  }

  // v38.0 — 🚁 3B Helikopter / 🚤 Tekne Kontrolü & 🎮 Etkileşimli Mini-Oyun Arenası
  const pilotCraftBtn = document.getElementById("btnPilotCraft");
  if (pilotCraftBtn && G38) {
    pilotCraftBtn.addEventListener("click", () => {
      if (M23 && M23.bindDrivingKeyboard) M23.bindDrivingKeyboard();
      G38.cyclePilotMode(data, m28Helpers);
    });
  }
  const quickArenaBtn = document.getElementById("quickOpenArenaBtn");
  if (quickArenaBtn && G38) {
    quickArenaBtn.addEventListener("click", () => {
      if (el.quickMenuModal) el.quickMenuModal.classList.add("hidden");
      sfx.tap();
      G38.openArenaModal("auction", data, m28Helpers);
    });
  }
  const closeArenaBtn = document.getElementById("closeInteractiveArenaBtn");
  if (closeArenaBtn && G38) {
    closeArenaBtn.addEventListener("click", () => {
      sfx.tap();
      G38.closeArenaModal();
    });
  }
  document.querySelectorAll(".arena38-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!G38) return;
      sfx.tap();
      G38.openArenaModal(btn.dataset.amode, data, m28Helpers);
    });
  });

  // v24.0 — ⚓ Malikane, Futbol Kulübü, Taksi Hattı, Liman & Köşe Mini Radar!
  if (el.cityDistrictBtn && C24) {
    el.cityDistrictBtn.addEventListener("click", () => {
      sfx.tap();
      C24.openDistrictModal(null, data, v24Helpers);
      const box = el.cityDistrictModal.querySelector(".modal-box");
      if (box) box.scrollTop = 0;
    });
  }
  if (el.closeCityDistrictBtn) {
    el.closeCityDistrictBtn.addEventListener("click", () => el.cityDistrictModal.classList.add("hidden"));
  }
  document.querySelectorAll(".dist24-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!C24) return;
      sfx.tap();
      C24.setDistrictTab(btn.dataset.disttab);
      C24.renderDistrictModal(data, v24Helpers);
    });
  });
  if (C24 && C24.bindMiniRadar) {
    C24.bindMiniRadar((zoneId) => {
      if (zoneId === "taxi_hq") {
        sfx.tap();
        C24.openDistrictModal("taxi", data, v24Helpers);
      } else {
        switchLand(zoneId);
      }
    });
  }

  if (el.managerAlertBar) {
    el.managerAlertBar.addEventListener("click", () => {
      if (managerAlertTargetCar) managerAlertTargetCar.managerDismissed = true;
      el.managerAlertBar.classList.add("hidden");
      if (activeLand === "station" && managerAlertTargetCar && managerAlertTargetCar.state === "story_wait") {
        openStoryEncounter(managerAlertTargetCar);
      } else if (managerAlertTargetCar && managerAlertTargetCar.state === "story_wait") {
        managerAlertTargetCar.managerWait = 99;
      }
    });
  }

  el.openCityBtn.addEventListener("click", () => {
    sfx.tap();
    EMP.renderCityModal(data, empireHelpers);
    el.cityModal.classList.remove("hidden");
  });
  el.closeCityBtn.addEventListener("click", () => el.cityModal.classList.add("hidden"));

  el.cityModal.querySelectorAll(".city-tab-btn[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!btn.dataset.tab) return;
      sfx.tap();
      EMP.setCityTab(btn.dataset.tab);
      EMP.renderCityModal(data, empireHelpers);
    });
  });

  el.openPhoneBtn.addEventListener("click", () => {
    sfx.tap();
    if (!data.empire.electronics.phone) {
      showToast("📱 Önce Şehir -> Elektronik'ten Akıllı Telefon (650₺) satın al!");
      EMP.setCityTab("electronics");
      EMP.renderCityModal(data, empireHelpers);
      el.cityModal.classList.remove("hidden");
      return;
    }
    EMP.renderPhoneModal(data, empireHelpers);
    el.phoneModal.classList.remove("hidden");
  });
  el.closePhoneBtn.addEventListener("click", () => el.phoneModal.classList.add("hidden"));

  document.querySelectorAll(".phone-nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx.tap();
      EMP.setPhoneApp(btn.dataset.app);
      EMP.renderPhoneModal(data, empireHelpers);
    });
  });

  el.btnOpenUpgrades.addEventListener("click", () => handleContextualDockClick(2));
  el.closeUpgradesBtn.addEventListener("click", () => el.upgradesModal.classList.add("hidden"));
  el.btnOpenStaff.addEventListener("click", () => handleContextualDockClick(3));
  el.closeStaffBtn.addEventListener("click", () => el.staffModal.classList.add("hidden"));

  // =========================================================================
  // ÇOK MODLU ÖZEL OLAY & DİNAMİK KARAR EKRANI
  // =========================================================================
  function openStoryEncounter(carObj) {
    activeStoryCar = carObj;
    const ev = carObj.storyEvent;
    sfx.tap();

    el.storyCategoryTag.textContent = ev.categoryTag || "🔍 ÖZEL OLAY";
    el.storyAvatarBox.innerHTML = window.renderPortraitSVG(ev.look, "neutral");
    el.storyName.textContent = ev.name;
    el.storyRole.textContent = ev.role;
    el.storyPlate.textContent = `TR • ${ev.plate}`;
    el.storySpeech.textContent = `"${ev.speech}"`;

    if (data.dumanHired && ev.dumanHint) {
      el.dumanStoryAlert.style.display = "block";
      el.dumanStoryAlert.textContent = ev.dumanHint;
      el.dumanStoryAlert.style.borderColor = "#f59e0b";
      el.dumanStoryAlert.style.color = "#fde68a";
    } else {
      el.dumanStoryAlert.style.display = "none";
    }

    el.inspectResultBox.style.display = "none";
    el.inspectGrid.innerHTML = "";
    (ev.inspections || []).forEach((ins) => {
      const btn = document.createElement("button");
      btn.className = "inspect-btn";
      btn.textContent = ins.label;
      btn.addEventListener("click", () => showClueText(btn, ins.text));
      el.inspectGrid.appendChild(btn);
    });

    el.storyQuestionsBox.innerHTML = "";
    (ev.questions || []).forEach((qObj) => {
      const qb = document.createElement("button");
      qb.className = "story-q-btn";
      qb.textContent = `💬 ${qObj.q}`;
      qb.addEventListener("click", () => {
        sfx.tap();
        el.storySpeech.textContent = `"${qObj.a}"`;
        el.storyAvatarBox.innerHTML = window.renderPortraitSVG(ev.look, qObj.mood || "neutral");
      });
      el.storyQuestionsBox.appendChild(qb);
    });

    el.storyActionsGrid.innerHTML = "";
    (ev.actions || []).forEach((act) => {
      const ab = document.createElement("button");
      ab.className = `big-dec-btn big-${act.style || "serve"}`;
      ab.textContent = act.label;
      ab.addEventListener("click", () => resolveStoryChoice(act.id));
      el.storyActionsGrid.appendChild(ab);
    });

    el.storyModal.classList.remove("hidden");
  }

  function showClueText(btn, text) {
    sfx.flashlightClick();
    btn.classList.add("checked");
    el.inspectResultBox.textContent = text;
    el.inspectResultBox.style.display = "block";
  }

  function applyStationEffect(eff) {
    if (!eff) return;
    if (eff.type === "vip_rush") vipRushTimer = Math.max(vipRushTimer, eff.duration || 45);
    if (eff.type === "police_patrol") policePatrolTimer = Math.max(policePatrolTimer, eff.duration || 55);
    if (eff.type === "slow_traffic") slowTrafficTimer = Math.max(slowTrafficTimer, eff.duration || 30);
    if (eff.type === "tanker_discount") data.tankerDiscount = true;
    if (eff.type === "power_outage" && !data.solarInstalled) powerOutage = true;
  }

  function resolveStoryChoice(choice) {
    if (!activeStoryCar) return;
    const ev = activeStoryCar.storyEvent;
    const res = ev.resolve(choice);

    el.storyModal.classList.add("hidden");

    const p = PUMPS[activeStoryCar.pumpIdx];
    const laneY = p ? p.laneY : APRON_LOW_Y;

    if (choice === "police") {
      sfx.policeSiren();
      policeCruiser = {
        x: STATION_SPAWN_X,
        y: HIGHWAY_IN_Y,
        angle: Math.PI / 2,
        suspectCar: activeStoryCar,
        exitLaneY: laneY,
        state: "entering",
        timer: 1.1,
        waypoints: [
          { x: ENTRY_X, y: HIGHWAY_IN_Y, speed: 195 },
          { x: ENTRY_X, y: laneY, speed: 165 },
          { x: activeStoryCar.x, y: laneY - 8, speed: 155, finalAngle: 0 }
        ]
      };
    } else {
      setCarExitPath(activeStoryCar, false);
    }

    data.eventsResolved += 1;
    if (H16) H16.recordQuestAction(data, "event");
    const delta = res.cashDelta || 0;
    data.cash = Math.max(0, data.cash + delta);
    if (delta > 0) data.daily.eventIncome += delta;
    if (delta < 0) data.daily.eventLoss += Math.abs(delta);

    if (res.fuelDelta) {
      data.fuelStock = clamp(data.fuelStock + res.fuelDelta, 0, maxFuelCapacity());
    }

    data.reputation = clamp(data.reputation + (res.repDelta || 0), 0, 100);
    data.security = clamp(data.security + (res.secDelta || 0), 0, 100);
    applyStationEffect(res.effect);

    if (res.status === "good") {
      if (choice !== "police") sfx.perfectHit();
      el.resTitle.style.color = "#4ade80";
      if (delta > 0) addFloatingText(activeStoryCar.x, activeStoryCar.y - 25, `🌟 +${delta} ₺`, "#fde68a");
    } else if (res.status === "mixed") {
      sfx.cashRegister();
      el.resTitle.style.color = "#facc15";
    } else {
      sfx.burnFail();
      el.resTitle.style.color = "#f87171";
    }

    el.resTitle.textContent = res.title;
    el.resBody.textContent = res.message;

    el.resImpactRow.innerHTML = "";
    const addBadge = (txt, cls) => {
      const sp = document.createElement("span");
      sp.className = `impact-badge ${cls}`;
      sp.textContent = txt;
      el.resImpactRow.appendChild(sp);
    };
    if (delta) addBadge(`💵 ${delta > 0 ? "+" : ""}${delta} ₺`, delta > 0 ? "pos" : "neg");
    if (res.fuelDelta) addBadge(`🛢️ ${res.fuelDelta > 0 ? "+" : ""}${res.fuelDelta}L Yakıt`, res.fuelDelta > 0 ? "pos" : "info");
    if (res.repDelta) addBadge(`⭐ İtibar ${res.repDelta > 0 ? "+" : ""}${res.repDelta}`, res.repDelta > 0 ? "pos" : "neg");
    if (res.secDelta) addBadge(`🛡️ Güvenlik ${res.secDelta > 0 ? "+" : ""}${res.secDelta}`, res.secDelta > 0 ? "pos" : "neg");
    if (res.effect && res.effect.label) addBadge(res.effect.label, res.effect.type === "power_outage" || res.effect.type === "slow_traffic" ? "neg" : "info");

    el.liveHintText.textContent = "👆 İstasyonu yönet — bir sonraki sürpriz olay rastgele gelecek!";
    activeStoryCar = null;
    saveGame();
    updateHUD();
    el.storyResultModal.classList.remove("hidden");
  }

  el.closeResBtn.addEventListener("click", () => {
    sfx.tap();
    el.storyResultModal.classList.add("hidden");
  });

  el.musicBtn.addEventListener("click", () => {
    const on = sfx.toggleMusic();
    el.musicBtn.textContent = on ? "🎵 Müzik" : "🔕 Müzik";
  });
  el.muteBtn.addEventListener("click", () => {
    const m = sfx.toggleMute();
    el.muteBtn.textContent = m ? "🔇 Sessiz" : "🔊 Sesler";
  });

  let lastTime = performance.now();
  function gameLoop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (running) {
      updateWorld(dt);
      renderMap();
    }
    requestAnimationFrame(gameLoop);
  }
  requestAnimationFrame(gameLoop);

  function applyFullStationPreset() {
    const emp = EMP.createDefaultEmpire();
    emp.managerHired = true;
    emp.land2Owned = false;
    emp.personalCash = 1600;
    emp.dailySalary = 400;
    emp.managerLogs = [
      "👔 Kemal Bey: Merhaba patron! 1. İstasyon tam kapasite çalışıyor, Yan Arazi tapusunu almaya hazırız!"
    ];

    Object.assign(data, {
      cash: 9500,
      fuelStock: 7500,
      tankLevel: 8,
      autoTanker: true,
      pumpsUnlocked: 9,
      pumpSpeedLvl: 10,
      marketLvl: 8,
      restaurantUnlocked: true,
      restaurantLvl: 6,
      evUnlocked: true,
      evLvl: 6,
      motelUnlocked: true,
      motelLvl: 6,
      scaleUnlocked: true,
      scaleLvl: 6,
      carWashUnlocked: true,
      carWashLvl: 6,
      garageUnlocked: true,
      garageLvl: 6,
      solarInstalled: true,
      camerasInstalled: true,
      billboardInstalled: true,
      dumanHired: true,
      staff: {
        ali: 6,
        murat: 6,
        hasan: 6,
        zeynep: 6,
        mehmet: 6,
        kerem: 6,
        selin: 6,
        osman: 6,
        kadir: 6,
        cemil: 6
      },
      reputation: 88,
      security: 95,
      dayNumber: 12,
      totalServed: 210,
      eventsResolved: 18,
      daily: createEmptyDailyStats(),
      empire: emp
    });
    saveGame(true);
  }

  function launchIntoMap(welcomeMsg) {
    el.startScreen.classList.add("hidden");
    running = true;
    if (is3DActive) E3D.handleResize();
    trySpawnStationCar();
    updateHUD();
    if (welcomeMsg) showToast(welcomeMsg);
  }

  window.addEventListener("pointerdown", () => sfx.startRainAmbience(), { once: true });

  el.startGameBtn.addEventListener("click", () => {
    sfx.startRainAmbience();
    sfx.tap();
    launchIntoMap();
  });

  const loadPresetBtn = document.getElementById("loadPresetBtn");
  if (loadPresetBtn) {
    loadPresetBtn.addEventListener("click", () => {
      sfx.startRainAmbience();
      sfx.tap();
      applyV15Checkpoint();
      launchIntoMap("🏆 16 Arazi Merkez Şehir Tamamlandı & 1. Çevre Şehir Açıldı! Büyükşehir İmparatorluğun hazır!");
    });
  }

  function applyV15Checkpoint() {
    applyFullStationPreset();
    // 1. ARAZİ — İSTASYON %100 MAKSİMUM!
    data.lpgUnlocked = true;
    data.lpgLvl = 6;
    data.towUnlocked = true;
    data.towLvl = 6;
    data.busBakeryUnlocked = true;
    data.busBakeryLvl = 6;
    data.reputation = 100;
    data.security = 100;
    data.cash = 850000;
    data.dayNumber = 45;
    data.totalServed = 680;
    data.eventsResolved = 42;

    const emp = data.empire;
    // 2. ARAZİ — OTOPARK, 8 DÜKKANLI AVM, LOJİSTİK & PLAZA %100 MAKSİMUM!
    emp.land2Owned = true;
    emp.parkingUnlocked = true;
    emp.parkingCapLvl = 6; // 150 Araç!
    emp.parkingFeeLvl = 6;
    emp.parkingValet = true;
    emp.parkingSalary = 1500;
    emp.mallUnlocked = true;
    EMP.MALL_SHOPS.forEach((sh) => {
      emp.mallShops[sh.key] = { owned: true, rented: true, lvl: 5, contract: "share" };
    });
    emp.sideLevels = { logistics: 6, office: 6 };
    emp.land2Staff = { gateOfficer: true, dockWorker: true, facilityTech: true, land2Manager: true };
    emp.land2Salary = 5000;

    // 3. ARAZİ — GO-KART, RAFİNERİ, 10 TIR FİLOSU & 6 BUNGALOVLU TATİL KÖYÜ %100 MAKSİMUM!
    if (emp.land3) {
      emp.land3.owned = true;
      emp.land3.themeUnlocked = true;
      emp.land3.themeLvl = 6;
      emp.land3.refineryUnlocked = true;
      emp.land3.fleetCount = 10;
      emp.land3.fleetLvl = 5;
      emp.land3.resortUnlocked = true;
      emp.land3.spaUnlocked = true;
      ["b1", "b2", "b3", "b4", "b5", "b6"].forEach((bk) => {
        emp.land3.bungalows[bk] = { owned: true, rented: true, lvl: 4 };
      });
      emp.land3.land3Salary = 8000;
    }

    // 4.–16. ARAZİLER — 13 MEGA PROJE (RAKİPLERDEN DEVRALINAN BÖLGELER DAHİL!) %100 MAKSİMUM!
    if (emp.extraLands) {
      const projAssign = {
        land4: "hotel",
        land5: "hospital",
        land6: "autofactory",
        land7: "stadium",
        land8: "techpark",
        land9: "banktower",
        land10: "airport",
        land11: "agrifarm",
        land12: "powerplant",
        land13: "filmstudio",
        land14: "aquapark",
        land15: "university",
        land16: "mixedtower"
      };
      Object.keys(projAssign).forEach((lid) => {
        emp.extraLands[lid] = {
          owned: true,
          projectKey: projAssign[lid],
          floorsLvl: 5,
          vipUpgrade: true,
          heliUpgrade: true,
          staff: { clerk: true, cleaner: true, specialist: true, manager: true },
          salary: 15000,
          mixedConfig: {
            ground: "gallery",
            mid: "clinic",
            top: "finance",
            roof: "skypool"
          }
        };
      });
    }

    // ŞEHİR & ŞAHSİ SERVET — TÜM ELEKTRONİK, EMLAK VE GALERİ TAM + BÜYÜK ŞAHSİ CÜZDAN!
    emp.dailySalary = 2000;
    emp.personalCash = 420000;
    emp.electronics = { phone: true, headphones: true, watch: true, laptop: true, tv: true };
    emp.properties = { studio: true, city2p1: true, residence: true, villa: true };
    emp.cars = { hatchback: true, sedan_lux: true, ev_suv: true, supercar: true };
    emp.managerLogs = [
      "👔 Kemal Bey: Merkez Şehirdeki tüm 16 arazi tam kapasite çalışıyor patron! 1. Çevre Şehir (Yeşil Sahil Kenti) kilidi açıldı!"
    ];

    if (emp.v16) {
      emp.v16.specialDayKey = "bayram";
      emp.v16.xp = 1800;
    }
    if (M23) {
      emp.v23 = M23.createDefaultV23();
      emp.v23.loungeUnlocked = true;
      emp.v23.morale = 135;
      emp.v23.activeContracts = [
        { id: 1, emoji: "✈️", name: "Havalimanı VIP Transfer & Yakıt İhalesi", cycleIncome: 2650, daysLeft: 4 }
      ];
      M23.applyBrandThemeToDOM(data);
    }
    if (C24) {
      emp.v24 = {
        mansion: { infinityPool: true, securityTeam: true, vipGuesthouse: true },
        club: { founded: true, transfers: { keeper: true, midfielder: true, striker: true, coach: true }, wins: 12, draws: 2, losses: 1 },
        taxi: { unlocked: true, fleetCount: 8, dispatchLvl: 5 },
        port: { unlocked: true, craneLvl: 5, roroUnlocked: true, portManager: true, shipmentsDone: 18 }
      };
    }
    if (M28) {
      emp.v28 = M28.createDefaultV28();
      emp.v28.rivalPlotsConquered = 8;
      emp.v28.tram = { unlocked: true, lvl: 5 };
      emp.v28.couriers = { count: 8, lvl: 3 };
      emp.v28.franchiseCount = 10;
      emp.v28.mayor = { elected: true, activeDecree: "festival" };
      emp.v28.monuments = { school: true, park: true, bridge: true, foundation: true };
      emp.v28.vaultBalance = 250000;
      emp.v28.sea = { cruiseUnlocked: true, fishingBoats: 4 };
      emp.v28.directors = {
        stationChief: { lvl: 4, xp: 40 },
        mallChief: { lvl: 4, xp: 30 },
        portChief: { lvl: 4, xp: 20 },
        cityChief: { lvl: 4, xp: 50 }
      };
      M28.syncCityUnlocks(data);
    }
    if (R29) {
      emp.v29 = R29.createDefaultV29();
      emp.v29.publicSupport = 84;
      emp.v29.marketAisles = { coffee: 4, cold: 4, bakery: 4, autogear: 4 };
      emp.v29.bazaarShops = { barber: true, pharmacy: true, bakery_trad: true, butcher: true, tailor: true };
      emp.v29.jewelry = { unlocked: true, goldGrams: 40, goldPrice: 2920, fxUnits: 1500, fxPrice: 36.5 };
      emp.v29.wholesaleHal = { unlocked: true, lvl: 4 };
      emp.v29.deliveryAgency = { vans: 5, lvl: 3 };
      emp.v29.autoIndustry = { unlocked: true, lvl: 4, ekspertiz: true };
      emp.v29.drivingSchool = { unlocked: true, lvl: 3 };
      emp.v29.weddingHall = { unlocked: true, lvl: 4, eventsHosted: 8 };
      emp.v29.beachClub = { unlocked: true, lvl: 4 };
      emp.v29.seaTour = { boats: 3 };
      emp.v29.flights = { routeLvl: 4, vipJet: true, flightsDone: 12 };
      emp.v29.municipal = {
        budget: 420000,
        taxPolicy: "balanced",
        dailyTaxIn: 0,
        dailyTransitIn: 0,
        dailyStateGrant: 0,
        dailyMaintOut: 0,
        busCount: 6,
        garbageTrucks: 4,
        recyclingPlant: true,
        fireStation: true,
        policeHQ: true,
        zabitaHQ: true,
        roadAsphaltLvl: 4,
        powerWaterLvl: 4,
        cableCarUnlocked: true,
        bayBridgeUnlocked: true
      };
      emp.v29.board = { cfo: true, architect: true, cmo: true, counsel: true };
      emp.v29.playerBank = { unlocked: true, activeLoansOut: [] };
      emp.v29.media = { billboards: 5, localTv: true };
    }
    if (emp.v16) {
      emp.v16.vipAssets = { yacht: true, helicopter: true, hq: true };
    }
    if (L37) {
      emp.v37 = L37.createDefaultV37();
      emp.v37.warehouseLvl = 2;
      emp.v37.commodities = { hazelnut: 42, tea: 28, fish: 24 };
      emp.v37.commodityTrends.hazelnut = "boom";
      emp.v37.commodityPrices.hazelnut = 4680;
      emp.v37.termsWon = 1;
      L37.syncNeighborhoodVotes(data);
    }
    if (C43) {
      emp.v43 = C43.createDefaultV43();
      emp.v43.homes = { starterCottage: 4, twinFamily: 4, mahalleApt: 3, kidsPark: 2, kordonApt: 3 };
      emp.v43.ringUnlocked = true;
      emp.v43.ringLvl = 4;
      emp.v43.ringChiefHired = true;
      emp.v43.siteManagerHired = true;
      emp.v43.samovarUnlocked = true;
      emp.v43.samovarLvl = 4;
      emp.v43.dursunHired = true;
    }
    saveGame(true);
  }

  let splashResetBound = false;
  function ensureSplashResetButton() {
    const resetSplashBtn = document.getElementById("resetSaveSplashBtn");
    if (!resetSplashBtn) return;
    resetSplashBtn.classList.remove("hidden");
    if (splashResetBound) return;
    splashResetBound = true;
    let armed = false;
    let armTimer = null;
    resetSplashBtn.addEventListener("click", () => {
      sfx.tap();
      if (!armed) {
        armed = true;
        resetSplashBtn.textContent = "⚠️ Emin misin? Tekrar dokun (Gün 1'e döner)";
        if (armTimer) clearTimeout(armTimer);
        armTimer = setTimeout(() => {
          armed = false;
          resetSplashBtn.textContent = "🔄 Sıfırdan Yeni Oyun Başlat";
        }, 4500);
        return;
      }
      try {
        localStorage.removeItem(SAVE_KEY);
        LEGACY_KEYS.forEach((lk) => localStorage.removeItem(lk));
        localStorage.removeItem("sehir_patronu_perf_mode");
      } catch (_) {}
      window.location.reload();
    });
  }

  // URL parametresi (?kayit=son-durum veya ?kayit=yan-arazi) varsa doğrudan aç; normal açılışta yeni v17.0 Sinematik Kapağı göster!
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("kayit") === "son-durum") {
      applyV15Checkpoint();
      try {
        window.history.replaceState({}, "", window.location.pathname);
      } catch (_) {}
      launchIntoMap("🏆 16 Arazi Merkez Şehir Tamamlandı & 1. Çevre Şehir Açıldı! Büyükşehir İmparatorluğun hazır!");
    } else if (params.get("kayit") === "yan-arazi") {
      applyFullStationPreset();
      try {
        window.history.replaceState({}, "", window.location.pathname);
      } catch (_) {}
      launchIntoMap("✅ Son ilerlemen açıldı! Üstten '🏬 2'ye dokunup arsayı alabilirsin!");
    } else if (data.totalServed > 0 || data.pumpsUnlocked > 1 || data.dayNumber > 1 || (data.empire && data.empire.land2Owned)) {
      el.startGameBtn.textContent = "▶ KALDIĞIN YERDEN DEVAM ET";
      ensureSplashResetButton();
    }
  } catch (_) {}
})();
