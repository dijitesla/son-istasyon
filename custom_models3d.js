// Şehir Patronu v34.0 — 82 Özel 3B Model Köprüsü (50 Araç + 32 Bina -> Oyun Motoru Tam Entegrasyonu)
window.CustomModels3D = (function () {
  const vehicleFactories = {};
  const buildingFactories = {};

  function registerVehicle(shapeKey, factoryFn) {
    if (!shapeKey || typeof factoryFn !== "function") return;
    vehicleFactories[shapeKey] = factoryFn;
  }

  function registerBuilding(buildingKey, factoryFn) {
    if (!buildingKey || typeof factoryFn !== "function") return;
    buildingFactories[buildingKey] = factoryFn;
  }

  function getAsset(assetId) {
    return (window.SEHIR_PATRONU_ASSETS && window.SEHIR_PATRONU_ASSETS[assetId]) || null;
  }

  function hasVehicle(shapeKey) {
    return typeof vehicleFactories[shapeKey] === "function" || !!(getAsset(shapeKey) && shapeKey.indexOf("arac_") === 0);
  }

  function hasBuilding(buildingKey) {
    return typeof buildingFactories[buildingKey] === "function" || !!(getAsset(buildingKey) && buildingKey.indexOf("bina_") === 0);
  }

  function buildVehicle(THREE, shapeKey, color) {
    try {
      const fn = vehicleFactories[shapeKey];
      if (fn) {
        const grp = fn(THREE, color);
        if (grp && grp.isObject3D) return grp;
      }
      const direct = getAsset(shapeKey);
      if (direct) {
        const grp = direct.createAsset3D(THREE, color);
        if (grp && grp.isObject3D) return grp;
      }
    } catch (err) {
      console.warn("[CustomModels3D] Araç modeli hatası:", shapeKey, err);
    }
    return null;
  }

  function buildBuilding(THREE, buildingKey, opts) {
    try {
      const fn = buildingFactories[buildingKey];
      if (fn) {
        const grp = fn(THREE, opts || {});
        if (grp && grp.isObject3D) return grp;
      }
      const direct = getAsset(buildingKey);
      if (direct) {
        const grp = direct.createAsset3D(THREE, opts || {});
        if (grp && grp.isObject3D) return grp;
      }
    } catch (err) {
      console.warn("[CustomModels3D] Bina modeli hatası:", buildingKey, err);
    }
    return null;
  }

  function bindVeh(shapeKey, assetId, forceDefaultColor) {
    registerVehicle(shapeKey, function (THREE, color) {
      const a = getAsset(assetId);
      if (!a) return null;
      const g = a.createAsset3D(THREE, forceDefaultColor ? undefined : color);
      if (g) {
        g.userData = g.userData || {};
        g.userData.shape = shapeKey;
        g.userData.assetId = assetId;
        g.userData.color = color || "";
      }
      return g;
    });
  }

  function bindBldg(buildingKey, assetId, defaultOpts) {
    registerBuilding(buildingKey, function (THREE, opts) {
      const a = getAsset(assetId);
      if (!a) return null;
      const merged = Object.assign({}, defaultOpts || {}, opts || {});
      const g = a.createAsset3D(THREE, merged);
      if (g) {
        g.userData = g.userData || {};
        g.userData.buildingKey = buildingKey;
        g.userData.assetId = assetId;
      }
      return g;
    });
  }

  // =========================================================================
  // 🚗 50 ARAÇ MODELİNİN TAMAMININ OYUN MOTORUNA EŞLEŞTİRİLMESİ (arac_01 .. arac_50)
  // =========================================================================
  bindVeh("sedan",           "arac_01", false); // #01 Şehir Sedan Otomobil
  bindVeh("taxi",            "arac_02", true);  // #02 Sarı Taksi (ŞEHİR TAKSİ)
  bindVeh("police_car",      "arac_03", true);  // #03 Polis Aracı (POLİS • 112)
  bindVeh("ambulance",       "arac_04", true);  // #04 112 Acil Ambulans
  bindVeh("fire",            "arac_05", true);  // #05 110 İtfaiye Aracı
  bindVeh("bus",             "arac_06", true);  // #06 Belediye Otobüsü (MERKEZ • SAHİL • AVM)
  bindVeh("city_bus",        "arac_06", true);
  bindVeh("tanker",          "arac_07", true);  // #07 Akaryakıt Tankeri (ŞEHİR PETROL)
  bindVeh("garbage",         "arac_08", true);  // #08 Belediye Çöp Kamyonu
  bindVeh("official_sedan",  "arac_09", true);  // #09 Lüks Siyah Makam Arabası (Bayraklı)
  bindVeh("hatch",           "arac_10", false); // #10 Kompakt Hatchback
  bindVeh("suv",             "arac_11", false); // #11 Aile SUV
  bindVeh("sport",           "arac_12", false); // #12 Spor Coupe
  bindVeh("coupe",           "arac_12", false);
  bindVeh("cabrio",          "arac_13", false); // #13 Üstü Açık Cabrio
  bindVeh("ev",              "arac_14", false); // #14 Elektrikli Şehir Otomobili
  bindVeh("retro",           "arac_15", false); // #15 Klasik Retro Otomobil
  bindVeh("zabita",          "arac_16", true);  // #16 Belediye Zabıta Aracı
  bindVeh("sweeper",         "arac_17", true);  // #17 Yol Süpürme Aracı (Dönen Fırçalı)
  bindVeh("fen_isleri",      "arac_18", true);  // #18 Fen İşleri Bakım Kamyoneti
  bindVeh("cenaze",          "arac_19", true);  // #19 Belediye Cenaze Hizmeti Aracı
  bindVeh("boom_truck",      "arac_20", true);  // #20 Sepetli Aydınlatma Kamyonu
  bindVeh("water_tanker",    "arac_21", true);  // #21 Parklar ve Bahçeler Sulama Tankeri
  bindVeh("snowplow",        "arac_22", true);  // #22 Kar Küreme & Tuzlama Kamyonu
  bindVeh("van",             "arac_23", true);  // #23 Şehir Kargo Minibüsü
  bindVeh("delivery_van",    "arac_23", true);
  bindVeh("flatbed",         "arac_24", true);  // #24 Açık Kasa Nakliye Kamyoneti
  bindVeh("tow",             "arac_25", true);  // #25 Oto Çekici
  bindVeh("fridge_truck",    "arac_26", true);  // #26 Soğutuculu Gıda Aracı
  bindVeh("mixer",           "arac_27", true);  // #27 Beton Mikseri (Dönen Kazan)
  bindVeh("truck",           "arac_28", true);  // #28 Uzun Yol Lojistik Tırı
  bindVeh("container_truck", "arac_29", true);  // #29 Konteyner Taşıyıcı Tır
  bindVeh("dolmus",          "arac_30", true);  // #30 Şehir İçi Dolmuş
  bindVeh("school_bus",      "arac_31", true);  // #31 Okul Servisi
  bindVeh("coach",           "arac_32", true);  // #32 Şehirlerarası Otobüs (ORDU • İSTANBUL)
  bindVeh("vip_van",         "arac_33", true);  // #33 VIP Transfer Minibüsü
  bindVeh("tour_bus",        "arac_34", true);  // #34 Üstü Açık Çift Katlı Turist Otobüsü
  bindVeh("airport_bus",     "arac_35", true);  // #35 Havalimanı Ring Otobüsü
  bindVeh("staff_bus",       "arac_36", true);  // #36 Personel Servis Midibüsü
  bindVeh("armored",         "arac_37", true);  // #37 Şehir Bankası Zırhlı Araç
  bindVeh("dump_truck",      "arac_38", true);  // #38 Damperli Hafriyat Kamyonu
  bindVeh("moto",            "arac_39", true);  // #39 Hızlı Kurye Motosikleti
  bindVeh("pickup_4x4",      "arac_40", false); // #40 4x4 Arazi Pikabı
  bindVeh("foodtruck",       "arac_41", true);  // #41 Sokak Lezzetleri Food Truck
  bindVeh("tv_van",          "arac_42", true);  // #42 Şehir TV 360 Canlı Yayın Aracı
  bindVeh("camper",          "arac_43", true);  // #43 Doğa Kamp Karavanı
  bindVeh("limo",            "arac_44", true);  // #44 Lüks Uzun Limuzin
  bindVeh("supercar",        "arac_45", false); // #45 Süper Spor Araba
  bindVeh("lux_suv",         "arac_46", false); // #46 Lüks Arazi Jipi
  bindVeh("classic_cabrio",  "arac_47", false); // #47 Üstü Açık Klasik
  bindVeh("ev_suv",          "arac_48", false); // #48 Fütüristik Elektrikli SUV
  bindVeh("mayor_suv",       "arac_49", true);  // #49 Başkanlık Makam SUV (52 BSK 49)
  bindVeh("boss_gold",       "arac_50", true);  // #50 Altın Kaplama Patron Özel (52 PATRON)

  // =========================================================================
  // 🏢 32 BİNA MODELİNİN TAMAMININ OYUN MOTORUNA EŞLEŞTİRİLMESİ (bina_01 .. bina_32)
  // =========================================================================
  bindBldg("district_hall",    "bina_33", { scale: 1.32, noBasePad: true, signText: "T.C. MERKEZ İLÇE BELEDİYESİ" });
  bindBldg("ilce_belediye",    "bina_33", { scale: 1.18, noBasePad: true, signText: "T.C. İLÇE BELEDİYESİ" });
  bindBldg("metro_hall",       "bina_01", { scale: 1.62, noBasePad: true, signText: "T.C. BÜYÜKŞEHİR BELEDİYE SARAYI" });
  bindBldg("fuel_station_sub", "bina_02", { scale: 1.15 });
  bindBldg("car_wash_bldg",    "bina_03", { scale: 1.15 });
  bindBldg("mall",             "bina_04", { scale: 1.65, noBasePad: true });
  bindBldg("hospital",         "bina_05", { scale: 1.55, noBasePad: true });
  bindBldg("jewelry",          "bina_06", { scale: 1.12 });
  bindBldg("banktower",        "bina_07", { scale: 1.6,  noBasePad: true });
  bindBldg("hotel",            "bina_08", { scale: 1.55, noBasePad: true });
  bindBldg("police_hq",        "bina_09", { scale: 1.25 });
  bindBldg("fire_station",     "bina_10", { scale: 1.25 });
  bindBldg("school",           "bina_11", { scale: 1.18 });
  bindBldg("university",       "bina_11", { scale: 1.58, noBasePad: true, signText: "ŞEHİR PATRONU ÜNİVERSİTESİ" });
  bindBldg("mosque",           "bina_12", { scale: 1.32 });
  bindBldg("otogar",           "bina_13", { scale: 1.45 });
  bindBldg("plaza",            "bina_14", { scale: 1.15, noBasePad: true });
  bindBldg("mixedtower",       "bina_14", { scale: 1.5,  noBasePad: true });
  bindBldg("supermarket",      "bina_15", { scale: 0.84, noBasePad: true, noTrees: true, noLamp: true });
  bindBldg("cafe_restaurant",  "bina_16", { scale: 0.96, noBasePad: true, noTrees: true, noLamp: true });
  bindBldg("bakery",           "bina_17", { scale: 1.08 });
  bindBldg("pharmacy",         "bina_18", { scale: 1.12, noBasePad: true });
  bindBldg("autofactory",      "bina_19", { scale: 1.65, noBasePad: true });
  bindBldg("auto_repair",      "bina_20", { scale: 1.15 });
  bindBldg("apartment",        "bina_21", { scale: 1.18 });
  bindBldg("villa",            "bina_22", { scale: 1.45, noBasePad: true });
  bindBldg("park",             "bina_23", { scale: 1.2 });
  bindBldg("convention",       "bina_24", { scale: 1.6,  noBasePad: true });
  bindBldg("stadium",          "bina_25", { scale: 1.75, noBasePad: true });
  bindBldg("factory",          "bina_26", { scale: 1.55, noBasePad: true });
  bindBldg("logistics_hub",    "bina_26", { scale: 0.92, noBasePad: true, noTrees: true, noLamp: true });
  bindBldg("ev_station",       "bina_27", { scale: 1.15 });
  bindBldg("powerplant",       "bina_28", { scale: 1.65, noBasePad: true });
  bindBldg("lunapark",         "bina_29", { scale: 1.38, noBasePad: true });
  bindBldg("fish_restaurant",  "bina_30", { scale: 1.25 });
  bindBldg("bazaar",           "bina_31", { scale: 1.18 });
  bindBldg("aquapark",         "bina_32", { scale: 1.65, noBasePad: true });

  return {
    registerVehicle,
    registerBuilding,
    hasVehicle,
    hasBuilding,
    buildVehicle,
    buildBuilding
  };
})();
