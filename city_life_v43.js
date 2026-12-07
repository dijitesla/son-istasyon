// ============================================================================
// ŞEHİR PATRONU v43.0 — YAŞAYAN HALK & KONUT EKONOMİSİ, KİRA/ARIZA BALONLARI,
// MAHALLE RİNG SERVİSİ VE 3B HAVA-SU & KARADENİZ SEMAVER İKRAM ADASI
// ============================================================================
(function () {
  "use strict";

  const NEIGHBORHOOD_HOME_PACKS = [
    {
      key: "starterCottage",
      emoji: "🏡",
      title: "Bahçeli Müstakil Ev",
      baseCost: 3800,
      costGrowth: 1.34,
      max: 8,
      popAdd: 450,
      rentCycle: 75,
      happyAdd: 2,
      desc: "Bahçelievler sokağına çamaşır ipli, çiçekli müstakil aile evi kurar."
    },
    {
      key: "twinFamily",
      emoji: "🏘️",
      title: "Çift Katlı İkiz Konut",
      baseCost: 7400,
      costGrowth: 1.38,
      max: 8,
      popAdd: 980,
      rentCycle: 155,
      happyAdd: 3,
      desc: "Çamlık ve Bahçelievler hattına balkonlu 2 katlı aile konutu ekler."
    },
    {
      key: "mahalleApt",
      emoji: "🏢",
      title: "4 Katlı Mahalle Apartmanı",
      baseCost: 15500,
      costGrowth: 1.44,
      max: 6,
      popAdd: 2450,
      rentCycle: 360,
      happyAdd: 3,
      desc: "Yoğun aile nüfusu sağlar; istasyon ve AVM müşteri akışını büyütür."
    },
    {
      key: "kidsPark",
      emoji: "🌳",
      title: "Çocuk Parkı & Çay Çardağı",
      baseCost: 6200,
      costGrowth: 1.45,
      max: 4,
      popAdd: 350,
      rentCycle: 45,
      happyAdd: 6,
      supportAdd: 2,
      desc: "Salıncaklı mahalle parkı halk mutluluğunu +%6 ve başkanlık oyunu artırır."
    },
    {
      key: "kordonApt",
      emoji: "🌊",
      title: "Sahil & Irmak Rezidansı",
      baseCost: 28000,
      costGrowth: 1.48,
      max: 6,
      popAdd: 3900,
      rentCycle: 640,
      happyAdd: 4,
      desc: "Deniz ve ırmak kıyısına yüksek kira getirili modern yaşam bloğu diker."
    }
  ];

  // Harita üstü 3B etkileşim koordinatları
  const HOME_CLUSTERS = {
    west: { id: "west", name: "Bahçelievler Mahallesi", wx: -141, wz: -112 },
    east: { id: "east", name: "Çamlık Konut Sokağı", wx: 141, wz: -112 }
  };
  const RING_STOP_WEST = { wx: -136, wz: -96.5 };
  const RING_STOP_EAST = { wx: 136, wz: -96.5 };
  // 1. İstasyon içi Hava-Su & Semaver Adası (Sağ ön saha x=420, y=228 -> Tank ve LPG'den tamamen ayrı!)
  const SAMOVAR_LOCAL = { x: 420, y: 228, w: 34, h: 36 };
  const SAMOVAR_WORLD = { wx: -112 + (420 - 240) * 0.1, wz: -36 + (228 - 310) * 0.1 };

  // Canlı 60 FPS durum değişkenleri (Sıfır bellek sızıntısı)
  let rentTimer = 14;
  let faultTimer = 34;
  let passiveRentAcc = 0;
  let ringShuttle = {
    wx: -136,
    wz: -61.15,
    dir: 1,
    speed: 22,
    waitingCount: 4,
    readyTimer: 8,
    expressTimer: 0
  };
  let samovarCooldown = 4;
  let samovarBuffTimer = 0;
  const v43Floats = [];
  const vfxEvents = []; // { kind: 'coins'|'sparks', wx, wy, wz, count }

  function createDefaultV43() {
    return {
      homes: {
        starterCottage: 0,
        twinFamily: 0,
        mahalleApt: 0,
        kidsPark: 0,
        kordonApt: 0
      },
      siteManagerHired: false, // 🔑 Site Müdürü Hüseyin
      ringUnlocked: false,
      ringLvl: 1,
      ringChiefHired: false, // 👨‍✈️ Ulaşım Şefi Engin
      samovarUnlocked: false,
      samovarLvl: 1,
      dursunHired: false, // 🫖 Meydancı Dursun Usta
      rentReadyCluster: null, // 'west' | 'east' | null
      rentPot: 0,
      faultCluster: null, // 'west' | 'east' | null
      faultTimeLeft: 0,
      happyBoost: 0,
      totalRentCollected: 0,
      totalRingTrips: 0,
      totalTeaServed: 0
    };
  }

  function ensureV43(data) {
    if (!data || !data.empire) return createDefaultV43();
    const def = createDefaultV43();
    if (!data.empire.v43) {
      data.empire.v43 = def;
      return data.empire.v43;
    }
    const cur = data.empire.v43;
    cur.homes = Object.assign({}, def.homes, cur.homes || {});
    // Eski v29.neighborhoodHomes kaydı varsa kayıpsız aktar
    if (data.empire.v29 && data.empire.v29.neighborhoodHomes) {
      const oldH = data.empire.v29.neighborhoodHomes;
      Object.keys(def.homes).forEach((k) => {
        if ((oldH[k] || 0) > (cur.homes[k] || 0)) cur.homes[k] = oldH[k];
      });
    }
    if (typeof cur.ringLvl !== "number" || cur.ringLvl < 1) cur.ringLvl = 1;
    if (typeof cur.samovarLvl !== "number" || cur.samovarLvl < 1) cur.samovarLvl = 1;
    if (typeof cur.happyBoost !== "number") cur.happyBoost = 0;
    return cur;
  }

  function getHomePackCost(pack, ownedCount, data) {
    const archMult = window.RealCityV29 && window.RealCityV29.getArchitectCostMult
      ? window.RealCityV29.getArchitectCostMult(data || { empire: {} })
      : 1.0;
    return Math.round(pack.baseCost * Math.pow(pack.costGrowth, ownedCount || 0) * archMult);
  }

  function getTotalPlayerHomes(v43) {
    const h = (v43 && v43.homes) || {};
    return (h.starterCottage || 0) + (h.twinFamily || 0) + (h.mahalleApt || 0) + (h.kidsPark || 0) + (h.kordonApt || 0);
  }

  function calcPopulationStats(data) {
    const v43 = ensureV43(data);
    const R29 = window.RealCityV29;
    const basePop = R29 && R29.calcCityPopulation ? R29.calcCityPopulation(data) : 38500;

    let addedPop = 2900; // Bahçelievler & Çamlık başlangıç yerleşik mahalle sakinleri
    let mahalleRent = 90;
    let happy = 66 + Math.min(10, Math.round(((data && data.reputation) || 50) - 50) * 0.25);

    NEIGHBORHOOD_HOME_PACKS.forEach((pk) => {
      const cnt = v43.homes[pk.key] || 0;
      if (cnt > 0) {
        addedPop += cnt * pk.popAdd;
        mahalleRent += cnt * pk.rentCycle;
        happy += cnt * pk.happyAdd;
      }
    });

    if (v43.ringUnlocked) {
      addedPop += 1200 + v43.ringLvl * 650;
      happy += 3 + v43.ringLvl;
    }
    if (v43.samovarUnlocked) happy += 2 + Math.floor(v43.samovarLvl / 2);
    if (samovarBuffTimer > 0) happy += 3;
    if (v43.siteManagerHired) happy += 3;
    if (v43.faultCluster) happy -= 5;
    happy += Math.round(v43.happyBoost || 0);

    const v29 = data && data.empire && data.empire.v29;
    if (v29 && v29.municipal) {
      const m = v29.municipal;
      if (m.garbageTrucks > 0) happy += Math.min(6, m.garbageTrucks * 1.5);
      if (m.healthNetLvl > 0) happy += Math.min(6, m.healthNetLvl * 1.5);
      if (m.taxPolicy === "low") happy += 5;
      else if (m.taxPolicy === "high") happy -= 5;
    }

    const happiness = Math.max(25, Math.min(100, Math.round(happy)));
    const pop = Math.round(basePop + addedPop);
    const housingCap = Math.round(pop * 1.08 + 4500);
    const occupancyPct = Math.min(100, Math.max(58, Math.round((pop / Math.max(1, housingCap)) * 100)));

    const popTrafficMult = Number(
      Math.max(
        0.92,
        1 + Math.min(0.45, Math.max(0, pop - 38000) / 190000) + (happiness - 60) * 0.0035 + (samovarBuffTimer > 0 ? 0.24 : 0)
      ).toFixed(3)
    );
    const customerMult = Number(
      Math.max(0.95, 1 + Math.min(0.35, Math.max(0, pop - 38000) / 240000) + Math.max(0, happiness - 65) * 0.003).toFixed(3)
    );
    const mallPopBonus = Math.round((pop / 1000) * 4.2 * (happiness / 70));
    const muniTaxBonus = Math.round((pop / 1000) * 16 * (happiness / 75));
    const muniDailyGrant = Math.round((pop / 1000) * 85);
    const visiblePedestrians = Math.min(34, 14 + Math.floor((pop - 38000) / 4500) + getTotalPlayerHomes(v43));

    return {
      pop,
      happiness,
      housingCap,
      occupancyPct,
      mahalleRentCycle: Math.round(mahalleRent * (v43.siteManagerHired ? 1.25 : 1.0)),
      popTrafficMult,
      customerMult,
      mallPopBonus,
      muniTaxBonus,
      muniDailyGrant,
      visiblePedestrians,
      samovarBuffActive: samovarBuffTimer > 0,
      samovarBuffSec: Math.ceil(samovarBuffTimer)
    };
  }

  function formatPopCompact(pop) {
    if (pop >= 1000000) return (pop / 1000000).toFixed(2).replace(".", ",") + "M";
    if (pop >= 1000) return (pop / 1000).toFixed(1).replace(".", ",") + "B";
    return String(pop);
  }

  function pushFloat(wx, wz, text, color) {
    if (v43Floats.length < 24) {
      v43Floats.push({ wx, wz, text, color: color || "#4ade80", life: 1.65 });
    }
  }

  function emitVfx(kind, wx, wy, wz, count) {
    if (vfxEvents.length < 16) {
      vfxEvents.push({ kind, wx, wy: wy || 1.2, wz, count: count || 8 });
    }
  }

  function drainVfxEvents() {
    if (vfxEvents.length === 0) return [];
    return vfxEvents.splice(0, vfxEvents.length);
  }

  // =========================================================================
  // HARİTA ÜSTÜ 3B DOKUNMA AKSİYONLARI (KİRA, ARIZA, RİNG DURAĞI, SEMAVER)
  // =========================================================================
  function collectNeighborhoodRent(data, helpers, isAuto) {
    const v43 = ensureV43(data);
    if (!v43.rentReadyCluster && !isAuto) return false;
    const stats = calcPopulationStats(data);
    const cl = HOME_CLUSTERS[v43.rentReadyCluster || "west"] || HOME_CLUSTERS.west;
    const payout = Math.max(260, Math.round((v43.rentPot || 220 + stats.mahalleRentCycle * 1.6) * stats.customerMult));
    data.cash = (data.cash || 0) + payout;
    if (data.daily) data.daily.neighborhoodIncome = (data.daily.neighborhoodIncome || 0) + payout;
    v43.totalRentCollected = (v43.totalRentCollected || 0) + payout;
    v43.rentReadyCluster = null;
    v43.rentPot = 0;
    rentTimer = 26 + Math.random() * 8;

    pushFloat(cl.wx, cl.wz, `🏠 Kira +${payout.toLocaleString("tr-TR")} ₺`, "#fde047");
    emitVfx("coins", cl.wx, 2.4, cl.wz, 10);
    if (!isAuto && helpers) {
      if (helpers.sfx && helpers.sfx.cashRegister) helpers.sfx.cashRegister();
      if (helpers.showToast) helpers.showToast(`🏠 ${cl.name} kira sandığı toplandı: +${payout.toLocaleString("tr-TR")} ₺!`);
      if (helpers.updateHUD) helpers.updateHUD();
      if (helpers.saveGame) helpers.saveGame();
    }
    return true;
  }

  function repairNeighborhoodFault(data, helpers, isAuto) {
    const v43 = ensureV43(data);
    if (!v43.faultCluster) return false;
    const stats = calcPopulationStats(data);
    const cl = HOME_CLUSTERS[v43.faultCluster] || HOME_CLUSTERS.east;
    const tip = Math.round(220 + stats.pop / 240);
    data.cash = (data.cash || 0) + tip;
    if (data.daily) data.daily.neighborhoodIncome = (data.daily.neighborhoodIncome || 0) + tip;
    v43.happyBoost = Math.min(12, (v43.happyBoost || 0) + 3);
    if (data.empire && data.empire.v29) {
      data.empire.v29.publicSupport = Math.min(98, (data.empire.v29.publicSupport || 14) + 1.5);
    }
    v43.faultCluster = null;
    v43.faultTimeLeft = 0;
    faultTimer = 44 + Math.random() * 12;

    pushFloat(cl.wx, cl.wz, `🔧 Onarıldı +${tip.toLocaleString("tr-TR")} ₺ • 😊+3`, "#38bdf8");
    emitVfx("sparks", cl.wx, 2.2, cl.wz, 10);
    if (!isAuto && helpers) {
      if (helpers.sfx && helpers.sfx.perfectHit) helpers.sfx.perfectHit();
      if (helpers.showToast) helpers.showToast(`🔧 ${cl.name} arızası giderildi! Halk çok memnun (+${tip} ₺ bahşiş & +%1,5 Oy)`);
      if (helpers.updateHUD) helpers.updateHUD();
      if (helpers.saveGame) helpers.saveGame();
    }
    return true;
  }

  function dispatchRingShuttle(data, helpers, isAuto) {
    const v43 = ensureV43(data);
    if (!v43.ringUnlocked) {
      if (!isAuto && helpers && helpers.openPopulationHub) {
        helpers.openPopulationHub();
      }
      return false;
    }
    if (ringShuttle.waitingCount < 2 && !isAuto) {
      if (helpers && helpers.showToast) helpers.showToast("🚐 Durakta yolcular toplanıyor, birkaç saniye sonra hazır!");
      return false;
    }
    const stats = calcPopulationStats(data);
    const chiefMult = v43.ringChiefHired ? 1.25 : 1.0;
    const spend = Math.round((175 + v43.ringLvl * 65 + (stats.pop / 1000) * 5.2) * (stats.happiness / 70) * chiefMult);
    data.cash = (data.cash || 0) + spend;
    if (data.daily) data.daily.neighborhoodIncome = (data.daily.neighborhoodIncome || 0) + spend;
    if (window.RealCityV29 && window.RealCityV29.addMunicipalRevenue) {
      window.RealCityV29.addMunicipalRevenue(data, 95, "transit");
    }
    v43.totalRingTrips = (v43.totalRingTrips || 0) + 1;
    ringShuttle.waitingCount = 1;
    ringShuttle.expressTimer = 9.0;
    ringShuttle.readyTimer = Math.max(10, 22 - v43.ringLvl * 2);

    if (helpers && helpers.onRingPassengersArrived) {
      helpers.onRingPassengersArrived(2 + Math.min(3, Math.floor(v43.ringLvl / 2)));
    }
    pushFloat(-112, -36, `🚐 Ring Müşterisi +${spend.toLocaleString("tr-TR")} ₺`, "#22d3ee");
    emitVfx("coins", -112, 2.2, -30, 9);
    if (!isAuto && helpers) {
      if (helpers.sfx && helpers.sfx.cashRegister) helpers.sfx.cashRegister();
      if (helpers.showToast) {
        helpers.showToast(`🚐 Mahalle Ring Servisi İstasyon ve AVM'ye müşteri indirdi! (+${spend.toLocaleString("tr-TR")} ₺)`);
      }
      if (helpers.updateHUD) helpers.updateHUD();
      if (helpers.saveGame) helpers.saveGame();
    }
    return true;
  }

  function serveSamovarAndAir(data, helpers, isAuto) {
    const v43 = ensureV43(data);
    if (!v43.samovarUnlocked) {
      if (!isAuto && helpers && helpers.openStationUpgrades) {
        helpers.openStationUpgrades();
      }
      return false;
    }
    if (samovarCooldown > 0.2 && !isAuto) {
      if (helpers && helpers.showToast) {
        helpers.showToast(`🫖 Semaver çayı demleniyor (${Math.ceil(samovarCooldown)} sn)!`);
      }
      return false;
    }
    const stats = calcPopulationStats(data);
    const tip = Math.round((115 + v43.samovarLvl * 52) * stats.customerMult);
    data.cash = (data.cash || 0) + tip;
    data.reputation = Math.min(100, (data.reputation || 50) + (isAuto ? 0.4 : 1.2));
    if (data.daily) {
      data.daily.samovarIncome = (data.daily.samovarIncome || 0) + tip;
      data.daily.samovarServed = (data.daily.samovarServed || 0) + 1;
    }
    v43.totalTeaServed = (v43.totalTeaServed || 0) + 1;
    v43.happyBoost = Math.min(12, (v43.happyBoost || 0) + 1);
    samovarBuffTimer = 28;
    samovarCooldown = Math.max(11, 22 - v43.samovarLvl * 1.8);

    pushFloat(SAMOVAR_WORLD.wx, SAMOVAR_WORLD.wz, `🫖 Semaver & Hava +${tip} ₺ • 🚗 Akın!`, "#fb923c");
    emitVfx("coins", SAMOVAR_WORLD.wx, 2.0, SAMOVAR_WORLD.wz, 8);
    if (!isAuto && helpers) {
      if (helpers.sfx && helpers.sfx.perfectHit) helpers.sfx.perfectHit();
      if (helpers.showToast) {
        helpers.showToast(`🫖 Sıcak Karadeniz çayı ve ücretsiz hava ikram edildi! (+${tip} ₺ bahşiş & 28sn Müşteri Akını)`);
      }
      if (helpers.updateHUD) helpers.updateHUD();
      if (helpers.saveGame) helpers.saveGame();
    }
    return true;
  }

  function handleMapActionTap(action, data, helpers) {
    if (action === "home_rent") return collectNeighborhoodRent(data, helpers, false);
    if (action === "home_fault") return repairNeighborhoodFault(data, helpers, false);
    if (action === "ring_stop") return dispatchRingShuttle(data, helpers, false);
    if (action === "samovar_island") return serveSamovarAndAir(data, helpers, false);
    return false;
  }

  // =========================================================================
  // ANA 60 FPS DÖNGÜSÜ (SIFIR BELLEK TAHSİSİ + TRAFFİCDİRECTOR ENTEGRELİ)
  // =========================================================================
  function updateV43(dt, data, helpers) {
    if (!data || !data.empire) return;
    const v43 = ensureV43(data);
    const stats = calcPopulationStats(data);

    if (samovarBuffTimer > 0) samovarBuffTimer = Math.max(0, samovarBuffTimer - dt);
    if (samovarCooldown > 0) samovarCooldown = Math.max(0, samovarCooldown - dt);
    if (v43.happyBoost > 0) v43.happyBoost = Math.max(0, v43.happyBoost - dt * 0.025);

    // 1) Düzenli Mahalle Kira Geliri & Harita Üstü Kira Sandığı
    passiveRentAcc += dt;
    if (passiveRentAcc >= 8.0) {
      passiveRentAcc -= 8.0;
      const passiveCut = Math.round(stats.mahalleRentCycle * 0.55);
      if (passiveCut > 0) {
        data.cash = (data.cash || 0) + passiveCut;
        if (data.daily) data.daily.neighborhoodIncome = (data.daily.neighborhoodIncome || 0) + passiveCut;
      }
      // Belediye nüfus vergisi katkısı
      if (window.RealCityV29 && window.RealCityV29.addMunicipalRevenue && stats.muniTaxBonus > 0) {
        window.RealCityV29.addMunicipalRevenue(data, Math.round(stats.muniTaxBonus * 0.35), "tax");
      }
    }

    if (!v43.rentReadyCluster) {
      rentTimer -= dt;
      if (rentTimer <= 0) {
        v43.rentReadyCluster = Math.random() < 0.5 ? "west" : "east";
        v43.rentPot = Math.round(240 + stats.mahalleRentCycle * 1.65);
        if (v43.siteManagerHired) {
          collectNeighborhoodRent(data, helpers, true);
        } else {
          rentTimer = 28;
        }
      }
    } else if (v43.siteManagerHired) {
      collectNeighborhoodRent(data, helpers, true);
    }

    // 2) Komşu Tesisat / Kalorifer Arızası Balonu
    if (!v43.faultCluster) {
      faultTimer -= dt;
      if (faultTimer <= 0 && getTotalPlayerHomes(v43) > 0) {
        v43.faultCluster = Math.random() < 0.5 ? "east" : "west";
        v43.faultTimeLeft = 35;
        if (v43.siteManagerHired) {
          repairNeighborhoodFault(data, helpers, true);
        }
      }
    } else {
      if (v43.siteManagerHired) {
        repairNeighborhoodFault(data, helpers, true);
      } else {
        v43.faultTimeLeft -= dt;
        if (v43.faultTimeLeft <= 0) {
          v43.faultCluster = null;
          faultTimer = 46;
        }
      }
    }

    // 3) Mahalle–İstasyon–AVM Müşteri Ring Minibüsü (TrafficDirector Uyumlu!)
    if (v43.ringUnlocked) {
      if (ringShuttle.expressTimer > 0) ringShuttle.expressTimer = Math.max(0, ringShuttle.expressTimer - dt);
      ringShuttle.readyTimer -= dt;
      if (ringShuttle.readyTimer <= 0) {
        ringShuttle.readyTimer = Math.max(5.5, 11 - v43.ringLvl);
        ringShuttle.waitingCount = Math.min(8, ringShuttle.waitingCount + 2);
        if (ringShuttle.waitingCount >= 5 && v43.ringChiefHired) {
          dispatchRingShuttle(data, helpers, true);
        }
      }

      const targetSpd = (ringShuttle.expressTimer > 0 ? 30 : 21) * (1 + (v43.ringLvl - 1) * 0.08);
      ringShuttle.wz = ringShuttle.dir > 0 ? -61.15 : -64.85;
      let effSpd = targetSpd;
      if (window.TrafficDirector && window.TrafficDirector.safeSpeed) {
        effSpd = window.TrafficDirector.safeSpeed(
          "v43_ring_bus",
          ringShuttle.wx,
          ringShuttle.wz,
          ringShuttle.dir,
          0,
          6.0,
          targetSpd
        );
      }
      ringShuttle.wx += ringShuttle.dir * effSpd * dt;
      if (ringShuttle.wx > 168) {
        ringShuttle.wx = 168;
        ringShuttle.dir = -1;
      } else if (ringShuttle.wx < -168) {
        ringShuttle.wx = -168;
        ringShuttle.dir = 1;
      }
    }

    // 4) Meydancı Dursun Usta Otomatik Semaver & Hava İkramı
    if (v43.samovarUnlocked && (v43.dursunHired || (data.empire && data.empire.managerHired)) && samovarCooldown <= 0) {
      serveSamovarAndAir(data, helpers, true);
    }

    for (let i = v43Floats.length - 1; i >= 0; i--) {
      v43Floats[i].life -= dt;
      if (v43Floats[i].life <= 0) v43Floats.splice(i, 1);
    }
  }

  function calcDailyWagesV43(data) {
    const v43 = ensureV43(data);
    let total = 0;
    const list = [];
    if (v43.dursunHired) {
      total += 26;
      list.push({ label: "🫖 Meydancı Dursun Usta (Semaver & Hava)", amount: 26 });
    }
    if (v43.ringChiefHired) {
      total += 36;
      list.push({ label: "👨‍✈️ Ulaşım Şefi Engin (Mahalle Ring)", amount: 36 });
    }
    if (v43.siteManagerHired) {
      total += 42;
      list.push({ label: "🔑 Site Müdürü Hüseyin (Mahalle Konutları)", amount: 42 });
    }
    return { total, list };
  }

  // =========================================================================
  // 2 SÜTUNLU KARE KART ARAYÜZÜ (👥 HALK, KONUTLAR & RİNG HATTI SEKME İÇERİĞİ)
  // =========================================================================
  function renderPopulationTabInto(body, data, helpers, refreshFn) {
    if (!body) return;
    const v43 = ensureV43(data);
    const stats = calcPopulationStats(data);
    const R29 = window.RealCityV29;
    const cardFn = R29 && R29.uiCard
      ? R29.uiCard
      : (o) => `<div class="upgrade-card"><div class="up-info"><h3>${o.emoji} ${o.title}</h3><p>${o.desc || ""}</p></div><button id="${o.id}" class="up-buy-btn" ${o.disabled || o.done ? "disabled" : ""}>${o.btnText}</button></div>`;
    const refresh = refreshFn || (() => renderPopulationTabInto(body, data, helpers, refreshFn));

    const ringCost = !v43.ringUnlocked ? 4800 : Math.round(4800 * Math.pow(1.55, v43.ringLvl));
    const happyCol = stats.happiness >= 68 ? "#6ee7b7" : stats.happiness >= 45 ? "#fcd34d" : "#fca5a5";
    const boostPct = Math.round((stats.popTrafficMult - 1) * 100);

    let html = `
      <div class="rep-section" style="grid-column: 1 / -1; border-color: rgba(110, 231, 183, 0.28); background: rgba(15, 25, 40, 0.88); margin-bottom: 4px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
          <strong style="color:#f1f5f9; font-size:13px;">👥 YAŞAYAN ŞEHİR NÜFUSU &amp; MAHALLE EKONOMİSİ</strong>
          <span class="up-lvl-pill" style="color:${happyCol}; border-color:${happyCol};">😊 Mutluluk %${stats.happiness}</span>
        </div>
        <div style="display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:5px; text-align:center; font-size:10.5px;">
          <div style="background:rgba(9,14,26,0.72); padding:5px 4px; border-radius:8px; border:1px solid rgba(148,163,184,0.14); min-width:0;">
            <div style="color:#94a3b8; font-size:8.8px; line-height:1.15;">TOPLAM NÜFUS</div>
            <strong style="color:#f8fafc; font-size:12px; display:block; overflow-wrap:anywhere;">${stats.pop.toLocaleString("tr-TR")}</strong>
          </div>
          <div style="background:rgba(9,14,26,0.72); padding:5px 4px; border-radius:8px; border:1px solid rgba(148,163,184,0.14); min-width:0;">
            <div style="color:#94a3b8; font-size:8.8px; line-height:1.15;">MAHALLE KİRASI</div>
            <strong style="color:#6ee7b7; font-size:12px; display:block; overflow-wrap:anywhere;">+${stats.mahalleRentCycle.toLocaleString("tr-TR")} ₺</strong>
          </div>
          <div style="background:rgba(9,14,26,0.72); padding:5px 4px; border-radius:8px; border:1px solid rgba(148,163,184,0.14); min-width:0;">
            <div style="color:#94a3b8; font-size:8.8px; line-height:1.15;">MÜŞTERİ ETKİSİ</div>
            <strong style="color:#93c5fd; font-size:12px; display:block; overflow-wrap:anywhere;">${boostPct >= 0 ? `+${boostPct}%` : `${boostPct}%`} Akış</strong>
          </div>
        </div>
      </div>
      <div class="v32-sec-hdr" style="grid-column: 1 / -1;">🏘️ 3B MAHALLE KONUTLARI &amp; YAŞAM ALANLARI (Haritada Görünür!)</div>
    `;

    NEIGHBORHOOD_HOME_PACKS.forEach((pk) => {
      const cnt = v43.homes[pk.key] || 0;
      const done = cnt >= pk.max;
      const cost = getHomePackCost(pk, cnt, data);
      html += cardFn({
        id: `v43HomeBtn_${pk.key}`,
        emoji: pk.emoji,
        title: `${pk.title} (${cnt}/${pk.max})`,
        gain: `+${pk.popAdd} Kişi • +${pk.rentCycle}₺`,
        desc: pk.desc,
        done,
        btnText: done ? "DOLDU ✓" : `İnşa Et • ${cost.toLocaleString("tr-TR")} ₺`
      });
    });

    html += `
      <div class="v32-sec-hdr" style="grid-column: 1 / -1;">🚐 MAHALLE RİNG SERVİSİ &amp; OTOMATİK SİTE YÖNETİMİ</div>
      ${cardFn({
        id: "v43RingShuttleBtn",
        emoji: "🚐",
        title: v43.ringUnlocked ? `Müşteri Ring Hattı (Sv.${v43.ringLvl}/5)` : "Mahalle–İstasyon–AVM Ring Hattı",
        gain: v43.ringUnlocked ? `Durakta ${ringShuttle.waitingCount} Yolcu` : "+Müşteri Akını",
        desc: "Bahçelievler ve Çamlık duraklarından İstasyon Marketi ile Grand AVM'ye ücretsiz müşteri taşır.",
        done: v43.ringUnlocked && v43.ringLvl >= 5,
        btnText: !v43.ringUnlocked
          ? `Hattı Kur • ${ringCost.toLocaleString("tr-TR")} ₺`
          : v43.ringLvl >= 5
          ? "TAM FİLO ✓"
          : `Seferi Artır • ${ringCost.toLocaleString("tr-TR")} ₺`
      })}
      ${cardFn({
        id: "v43RingDispatchNowBtn",
        emoji: "🚏",
        title: "Duraktan Hemen Ring Kaldır",
        gain: `${ringShuttle.waitingCount}/8 Yolcu Hazır`,
        desc: "Durakta bekleyen mahalle sakinlerini anında İstasyon ve AVM dükkanlarına indirir.",
        disabled: !v43.ringUnlocked || ringShuttle.waitingCount < 2,
        btnText: !v43.ringUnlocked ? "🔒 Önce Ring Kur" : ringShuttle.waitingCount < 2 ? "Yolcu Bekleniyor..." : "🚐 Seferi Başlat (Ücretsiz)"
      })}
      ${cardFn({
        id: "v43HireSiteMgrBtn",
        emoji: "🔑",
        title: "Site Müdürü Hüseyin",
        gain: "1.25x Kira & Oto Onarım",
        desc: "Mahalledeki kira sandıklarını %25 fazlasıyla otomatik toplar, tesisat arızalarını anında çözer (42₺/gün).",
        done: v43.siteManagerHired,
        btnText: v43.siteManagerHired ? "GÖREVDE ✓" : "İşe Al • 16.500 ₺"
      })}
      ${cardFn({
        id: "v43HireRingChiefBtn",
        emoji: "👨‍✈️",
        title: "Ulaşım Şefi Engin",
        gain: "+%25 Ring Harcaması",
        desc: "Ring durakları doldukça minibüsü otomatik kaldırır ve yolcu alışverişini %25 artırır (36₺/gün).",
        done: v43.ringChiefHired,
        disabled: !v43.ringUnlocked && !v43.ringChiefHired,
        btnText: v43.ringChiefHired ? "GÖREVDE ✓" : !v43.ringUnlocked ? "🔒 Önce Ring Kur" : "İşe Al • 13.500 ₺"
      })}
    `;

    body.innerHTML = html;

    const payBiz = (cost, label, cb) => {
      if (helpers && helpers.payForBusiness) {
        helpers.payForBusiness(cost, label, cb);
      } else if ((data.cash || 0) >= cost) {
        data.cash -= cost;
        cb();
      } else if (helpers && helpers.showToast) {
        helpers.showToast(`Yetersiz bakiye: ${cost.toLocaleString("tr-TR")} ₺ gerekli!`);
      }
    };

    NEIGHBORHOOD_HOME_PACKS.forEach((pk) => {
      const btn = document.getElementById(`v43HomeBtn_${pk.key}`);
      const cnt = v43.homes[pk.key] || 0;
      if (!btn || cnt >= pk.max) return;
      const cost = getHomePackCost(pk, cnt, data);
      btn.addEventListener("click", () => {
        payBiz(cost, pk.title, () => {
          v43.homes[pk.key] = cnt + 1;
          const targetCluster = cnt % 2 === 0 ? HOME_CLUSTERS.west : HOME_CLUSTERS.east;
          emitVfx("coins", targetCluster.wx, 3.0, targetCluster.wz, 10);
          if (helpers && helpers.sfx && helpers.sfx.perfectHit) helpers.sfx.perfectHit();
          if (helpers && helpers.showToast) {
            helpers.showToast(`${pk.emoji} Yeni ${pk.title} kuruldu! Şehir nüfusu +${pk.popAdd} arttı.`);
          }
          if (helpers && helpers.updateHUD) helpers.updateHUD();
          if (helpers && helpers.saveGame) helpers.saveGame();
          refresh();
        });
      });
    });

    const rBtn = document.getElementById("v43RingShuttleBtn");
    if (rBtn && (!v43.ringUnlocked || v43.ringLvl < 5)) {
      rBtn.addEventListener("click", () => {
        payBiz(ringCost, "Mahalle Ring Servisi", () => {
          if (!v43.ringUnlocked) {
            v43.ringUnlocked = true;
            v43.ringLvl = 1;
            ringShuttle.waitingCount = 5;
          } else {
            v43.ringLvl += 1;
          }
          if (helpers && helpers.sfx && helpers.sfx.perfectHit) helpers.sfx.perfectHit();
          if (helpers && helpers.showToast) helpers.showToast(`🚐 Mahalle Ring Hattı Sv.${v43.ringLvl} aktif!`);
          if (helpers && helpers.updateHUD) helpers.updateHUD();
          if (helpers && helpers.saveGame) helpers.saveGame();
          refresh();
        });
      });
    }

    const rdNow = document.getElementById("v43RingDispatchNowBtn");
    if (rdNow && v43.ringUnlocked) {
      rdNow.addEventListener("click", () => {
        if (dispatchRingShuttle(data, helpers, false)) refresh();
      });
    }

    const smBtn = document.getElementById("v43HireSiteMgrBtn");
    if (smBtn && !v43.siteManagerHired) {
      smBtn.addEventListener("click", () => {
        payBiz(16500, "Site Müdürü Hüseyin", () => {
          v43.siteManagerHired = true;
          if (helpers && helpers.sfx && helpers.sfx.perfectHit) helpers.sfx.perfectHit();
          if (helpers && helpers.showToast) helpers.showToast("🔑 Site Müdürü Hüseyin göreve başladı! Kiralar 1.25x otomatik toplanacak.");
          if (helpers && helpers.updateHUD) helpers.updateHUD();
          if (helpers && helpers.saveGame) helpers.saveGame();
          refresh();
        });
      });
    }

    const rcBtn = document.getElementById("v43HireRingChiefBtn");
    if (rcBtn && v43.ringUnlocked && !v43.ringChiefHired) {
      rcBtn.addEventListener("click", () => {
        payBiz(13500, "Ulaşım Şefi Engin", () => {
          v43.ringChiefHired = true;
          if (helpers && helpers.sfx && helpers.sfx.perfectHit) helpers.sfx.perfectHit();
          if (helpers && helpers.showToast) helpers.showToast("👨‍✈️ Ulaşım Şefi Engin göreve başladı! Ring seferleri tam otomatik.");
          if (helpers && helpers.updateHUD) helpers.updateHUD();
          if (helpers && helpers.saveGame) helpers.saveGame();
          refresh();
        });
      });
    }
  }

  function getHitActionAtWorld(wx, wz, data) {
    const v43 = ensureV43(data);
    // 1. Semaver & Hava-Su Adası (1. İstasyon sağ ön saha — yalnız doğrudan üzerine dokunulunca!)
    const samDist = Math.hypot(wx - SAMOVAR_WORLD.wx, wz - SAMOVAR_WORLD.wz);
    if ((v43.samovarUnlocked && samDist <= 2.9) || (!v43.samovarUnlocked && samDist <= 2.0)) {
      return "samovar_island";
    }
    // 2. Mahalle Kira veya Arıza Balonu
    if (v43.faultCluster) {
      const fc = HOME_CLUSTERS[v43.faultCluster];
      if (fc && Math.hypot(wx - fc.wx, wz - fc.wz) <= 14.5) return "home_fault";
    }
    if (v43.rentReadyCluster) {
      const rc = HOME_CLUSTERS[v43.rentReadyCluster];
      if (rc && Math.hypot(wx - rc.wx, wz - rc.wz) <= 14.5) return "home_rent";
    }
    // 3. Mahalle Ring Durağı (yalnızca Ring hattı açıldıysa)
    if (
      v43.ringUnlocked &&
      (Math.hypot(wx - RING_STOP_WEST.wx, wz - RING_STOP_WEST.wz) <= 5.5 ||
        Math.hypot(wx - RING_STOP_EAST.wx, wz - RING_STOP_EAST.wz) <= 5.5)
    ) {
      return "ring_stop";
    }
    return null;
  }

  function get3DRenderState(data) {
    const v43 = ensureV43(data);
    const popStats = calcPopulationStats(data);
    return {
      v43,
      popStats,
      homes: v43.homes,
      homesSig: `${v43.homes.starterCottage || 0}_${v43.homes.twinFamily || 0}_${v43.homes.mahalleApt || 0}_${v43.homes.kidsPark || 0}_${v43.homes.kordonApt || 0}_${v43.ringUnlocked ? 1 : 0}`,
      rentCluster: v43.rentReadyCluster ? HOME_CLUSTERS[v43.rentReadyCluster] : null,
      rentPot: v43.rentPot || 0,
      faultCluster: v43.faultCluster ? HOME_CLUSTERS[v43.faultCluster] : null,
      ringUnlocked: !!v43.ringUnlocked,
      ringShuttle,
      samovarUnlocked: !!v43.samovarUnlocked,
      samovarLvl: v43.samovarLvl || 1,
      samovarReady: !!v43.samovarUnlocked && samovarCooldown <= 0.2,
      samovarBuffActive: samovarBuffTimer > 0,
      samovarWorld: SAMOVAR_WORLD,
      samovarLocal: SAMOVAR_LOCAL,
      siteManagerHired: !!v43.siteManagerHired,
      dursunHired: !!v43.dursunHired,
      floats: v43Floats
    };
  }

  window.CityLifeV43 = {
    NEIGHBORHOOD_HOME_PACKS,
    HOME_CLUSTERS,
    RING_STOP_WEST,
    RING_STOP_EAST,
    SAMOVAR_LOCAL,
    SAMOVAR_WORLD,
    createDefaultV43,
    ensureV43,
    getHomePackCost,
    calcPopulationStats,
    formatPopCompact,
    emitVfx,
    drainVfxEvents,
    collectNeighborhoodRent,
    repairNeighborhoodFault,
    dispatchRingShuttle,
    serveSamovarAndAir,
    handleMapActionTap,
    getHitActionAtWorld,
    updateV43,
    calcDailyWagesV43,
    renderPopulationTabInto,
    get3DRenderState
  };
})();
