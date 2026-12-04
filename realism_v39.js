// Şehir Patronu v39.0 — Gerçekçilik, Canlı Rekabet, Bakım, Kariyer & Türkçe Sesli Konuşma Motoru:
// 1) ⚔️ Canlı 3D Rakip Benzinlik (Kaya Petrol — 6. Arazi, araçlar girer/çıkar, fiyat savaşı!)
// 2) 🗣️ Yaklaşınca Türkçe Konuşan Karakterler (tr-TR yerleşik ses + 3D konuşma balonu — 0 MB)
// 3) 🛠️ Gerçekçi Ekipman & Pompa Kondisyonu (%100 -> %40 aşınma & 1 dokunuşla Teknik Bakım)
// 4) 🎯 6 Adımlı Kariyer Hedef Zinciri & 🎁 7 Günlük Giriş Ödülü Serisi
// 5) 📞 Gerçekçi Patron Telefon Teklifleri (Ucuz Mazot, İkram Kampanyası, Maliye Ödülü)

window.RealismV39 = (function () {
  const VOICE_STORAGE_KEY = "sehir_patronu_voice_on";
  let voiceEnabled =
    typeof localStorage !== "undefined" ? localStorage.getItem(VOICE_STORAGE_KEY) !== "0" : true;

  // 1) KAYA PETROL (6. ARAZİ: ox = -112, oz = +36 — İSTASYONUN TAM KARŞISI)
  const RIVAL_OX = -112;
  const RIVAL_OZ = 36;
  let rivalDiscountTimer = 0;
  let rivalDiscountAmt = 0;
  let rivalEventCooldown = 78;

  const rivalCars = [
    { slot: 0, phase: "drive_in", t: 0.25, wx: RIVAL_OX - 16, wz: 11, angle: Math.PI / 2, color: "#ef4444", shape: "sedan", waitTime: 0 },
    { slot: 1, phase: "fueling", t: 0.5, wx: RIVAL_OX + 4.2, wz: RIVAL_OZ - 2.6, angle: Math.PI, color: "#38bdf8", shape: "sedan", waitTime: 3.5 }
  ];

  const cityWalkers = [
    { name: "Kemal Kaya", role: "rival", wx: RIVAL_OX, wz: RIVAL_OZ + 4.5, baseWx: RIVAL_OX, baseWz: RIVAL_OZ + 4.5, dir: 1, shirt: "#dc2626", hat: "#0f172a" },
    { name: "Vatandaş", role: "citizen", wx: -112, wz: 3.5, baseWx: -112, baseWz: 3.5, dir: 1, shirt: "#38bdf8", hat: "#334155" },
    { name: "Esnaf", role: "citizen", wx: -86, wz: 14.5, baseWx: -86, baseWz: 14.5, dir: -1, shirt: "#22c55e", hat: "#1e293b" },
    { name: "Müşteri", role: "customer", wx: -115, wz: -28, baseWx: -115, baseWz: -28, dir: 1, shirt: "#f59e0b", hat: "#0f172a" },
    { name: "Yolcu", role: "citizen", wx: -56, wz: 3.5, baseWx: -56, baseWz: 3.5, dir: 1, shirt: "#a855f7", hat: "#1e293b" }
  ];
  const rivalFloats = [];

  // 2) YAKINLIK KONUŞMASI & TEKLİFLER
  let speechCooldown = 2.5;
  let activeSpeech = null;
  let trVoiceCache = null;
  let offerCooldown = 84;
  let activeOffer = null;

  // 3) 7 GÜNLÜK GİRİŞ ÖDÜLLERİ
  const DAILY_REWARDS = [
    { day: 1, title: "Gün 1: Hoş Geldin Destek", cash: 600, fuel: 400, rep: 0, label: "+600 ₺ & +400L" },
    { day: 2, title: "Gün 2: Toptancı İndirimi", cash: 1200, fuel: 600, rep: 2, label: "+1.200 ₺ & +600L" },
    { day: 3, title: "Gün 3: Müşteri Sadakati", cash: 2500, fuel: 0, rep: 4, label: "+2.500 ₺ & +4 İtibar" },
    { day: 4, title: "Gün 4: Tanker Hediyesi", cash: 4000, fuel: 1200, rep: 2, label: "+4.000 ₺ & +1.200L" },
    { day: 5, title: "Gün 5: Şehir Prestiji", cash: 7500, fuel: 0, rep: 6, label: "+7.500 ₺ & +6 İtibar" },
    { day: 6, title: "Gün 6: Yatırım Fonu", cash: 12000, fuel: 1500, rep: 4, label: "+12.000 ₺ & +1.500L" },
    { day: 7, title: "Gün 7: Süper Patron Paketi", cash: 25000, fuel: 2500, rep: 10, label: "+25.000 ₺ & +10 İtibar" }
  ];

  // 4) 6 ADIMLI KARİYER HEDEF ZİNCİRİ
  const CAREER_MILESTONES = [
    {
      id: "m_pump_price",
      emoji: "⛽",
      title: "1. İstasyon Temeli & Fiyat Stratejisi",
      desc: "En az 2 yakıt pompası aç veya kendi yakıt fiyatını ayarla.",
      reward: 1000,
      check: (d) => (d.pumpsUnlocked || 1) >= 2 || !!(d.empire && d.empire.v23 && typeof d.empire.v23.customDieselPrice === "number")
    },
    {
      id: "m_team_grow",
      emoji: "👷",
      title: "2. İlk Ekip & Kurumsal Düzen",
      desc: "İstasyona en az 2 çalışan işe al ve tesisini geliştir.",
      reward: 2500,
      check: (d) => {
        const st = d.staff || {};
        const cnt = Object.keys(st).reduce((a, k) => a + (st[k] > 0 ? 1 : 0), 0);
        return cnt >= 2;
      }
    },
    {
      id: "m_land2_avm",
      emoji: "🏬",
      title: "3. 2. Arazi & Grand AVM Patronu",
      desc: "2. Arazinin tapusunu satın alıp AVM ve Otopark işine gir.",
      reward: 6000,
      check: (d) => !!(d.empire && d.empire.land2Owned)
    },
    {
      id: "m_rival_takeover",
      emoji: "⚔️",
      title: "4. Rakip Kaya Petrol'ü Devral",
      desc: "Karşı caddedeki 6. Araziyi (Kaya Petrol) satın alıp rakibini bitir!",
      reward: 15000,
      check: (d) => !!(d.empire && d.empire.extraLands && d.empire.extraLands.land6 && d.empire.extraLands.land6.owned)
    },
    {
      id: "m_council_law",
      emoji: "⚖️",
      title: "5. Şehir Meclisinde Söz Sahibi",
      desc: "Belediye Meclisi yasası geçir veya Belediye Başkanı seçil.",
      reward: 35000,
      check: (d) => {
        const passed = d.empire && d.empire.v38 && d.empire.v38.passedBills && Object.keys(d.empire.v38.passedBills).length > 0;
        const mayor = d.empire && d.empire.v28 && d.empire.v28.mayor && d.empire.v28.mayor.elected;
        return !!(passed || mayor);
      }
    },
    {
      id: "m_empire_king",
      emoji: "👑",
      title: "6. Karadeniz Holding İmparatoru",
      desc: "En az 5 araziye sahip ol ve şirket kasasını 100.000 ₺ üzerine çıkar.",
      reward: 75000,
      check: (d) => {
        let owned = 1 + (d.empire && d.empire.land2Owned ? 1 : 0) + (d.empire && d.empire.land3 && d.empire.land3.owned ? 1 : 0);
        if (d.empire && d.empire.extraLands) {
          Object.values(d.empire.extraLands).forEach((x) => { if (x && x.owned) owned++; });
        }
        return owned >= 5 && (d.cash || 0) >= 100000;
      }
    }
  ];

  function ensureV39(data) {
    if (!data || !data.empire) return null;
    if (!data.empire.v39) {
      data.empire.v39 = {
        equipHealth: 100,       // %40 - %100 gerçekçi pompa/tesis kondisyonu
        streakDay: 1,           // 1..7 günlük giriş ödülü
        lastDailyClaimDate: "", // YYYY-MM-DD
        claimedMilestones: {}
      };
    }
    const v = data.empire.v39;
    if (typeof v.equipHealth !== "number" || !Number.isFinite(v.equipHealth)) v.equipHealth = 100;
    if (!v.claimedMilestones) v.claimedMilestones = {};
    return v;
  }

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function canClaimDailyReward(data) {
    const v = ensureV39(data);
    if (!v) return false;
    return v.lastDailyClaimDate !== getTodayKey();
  }

  function getClaimableCount(data) {
    const v = ensureV39(data);
    if (!v) return 0;
    let cnt = canClaimDailyReward(data) ? 1 : 0;
    CAREER_MILESTONES.forEach((m) => {
      if (!v.claimedMilestones[m.id] && m.check(data)) cnt++;
    });
    return cnt;
  }

  function getEquipSpeedMult(data) {
    const v = ensureV39(data);
    if (!v) return 1.0;
    if (v.equipHealth >= 70) return 1.0;
    if (v.equipHealth >= 55) return 0.94;
    return 0.86;
  }

  function getMaintenanceCost(data) {
    const v = ensureV39(data);
    const missing = Math.max(0, 100 - Math.round((v && v.equipHealth) || 100));
    if (missing <= 2) return 0;
    return Math.max(40, Math.round(missing * 4.5));
  }

  function performMaintenance(data, helpers) {
    const v = ensureV39(data);
    if (!v) return false;
    const cost = getMaintenanceCost(data);
    if (cost <= 0) {
      helpers.showToast("🛠️ Tesis ekipmanların zaten %100 kusursuz durumda!");
      return false;
    }
    if ((data.cash || 0) < cost) {
      helpers.sfx.burnFail();
      helpers.showToast(`🛠️ Teknik bakım için ${cost.toLocaleString("tr-TR")} ₺ gerekli!`);
      return false;
    }
    data.cash -= cost;
    v.equipHealth = 100;
    data.reputation = Math.min(100, (data.reputation || 50) + 2);
    helpers.sfx.perfectHit();
    helpers.showToast(`🛠️ Teknik bakım tamamlandı! Pompa kondisyonu %100 ve +2 İtibar (-${cost.toLocaleString("tr-TR")} ₺)`);
    helpers.saveGame();
    helpers.updateHUD();
    return true;
  }

  function getRivalDieselPrice(data, wholesaleOverride) {
    const M23 = window.MechanicsV23;
    const cost =
      typeof wholesaleOverride === "number"
        ? wholesaleOverride
        : M23 && M23.getWholesaleFuelCost
        ? M23.getWholesaleFuelCost(data)
        : 40.4;
    const baseRival = cost + 4.8;
    const live = Math.max(cost + 1.0, baseRival - (rivalDiscountTimer > 0 ? rivalDiscountAmt : 0));
    return +live.toFixed(2);
  }

  function isRivalStationActive(data) {
    const st6 = data && data.empire && data.empire.extraLands && data.empire.extraLands.land6;
    return !(st6 && st6.owned);
  }

  // =========================================================================
  // YERLEŞİK TÜRKÇE SESLİ KONUŞMA MOTORU (0 MB, SIFIR KASMA!)
  // =========================================================================
  function pickTurkishVoice() {
    if (typeof window === "undefined" || !window.speechSynthesis) return null;
    if (trVoiceCache) return trVoiceCache;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    trVoiceCache =
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("tr")) ||
      voices.find((v) => v.name && /turk|türk/i.test(v.name)) ||
      null;
    return trVoiceCache;
  }

  function speakTurkish(text, pitch = 1.0) {
    if (!voiceEnabled) return;
    if (typeof window === "undefined" || !window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") return;
    const muteBtn = document.getElementById("muteBtn");
    if (muteBtn && muteBtn.textContent && muteBtn.textContent.includes("Kapalı")) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "tr-TR";
      const v = pickTurkishVoice();
      if (v) u.voice = v;
      u.rate = 1.04;
      u.pitch = pitch;
      u.volume = 0.72;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function setVoiceEnabled(on) {
    voiceEnabled = !!on;
    try { localStorage.setItem(VOICE_STORAGE_KEY, voiceEnabled ? "1" : "0"); } catch (_) {}
    if (!voiceEnabled && typeof window !== "undefined" && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    return voiceEnabled;
  }

  function isVoiceEnabled() {
    return voiceEnabled;
  }

  function pickContextualLine(speakerRole, data) {
    const v39 = ensureV39(data) || { equipHealth: 100 };
    const M23 = window.MechanicsV23;
    const fp = M23 && M23.getFuelPricingInfo ? M23.getFuelPricingInfo(data) : null;
    const isRain = !!(data && data.empire && data.empire.v28 && data.empire.v28.weatherKey === "rain");
    const mayorElected = !!(data && data.empire && data.empire.v28 && data.empire.v28.mayor && data.empire.v28.mayor.elected);

    if (speakerRole === "rival") {
      if (fp && fp.diffVsRival >= 1.0) return "Müşteriler karşı istasyona kaçıyor, fiyat kırmam lazım!";
      if (rivalDiscountTimer > 0) return "Kaya Petrol'de büyük indirim var, herkes buraya geliyor!";
      return "Bu bulvarın en eski istasyonu biziz, işler tıkırında.";
    }
    if (speakerRole === "staff") {
      if (v39.equipHealth < 60) return "Patron, pompaların bakım vakti geldi, biraz yavaşladı!";
      const lines = [
        "Hoş geldin patron, pompalar tıkır tıkır çalışıyor!",
        "Müşteriler hizmetimizden çok memnun patron.",
        "Vardiya düzeni tam, her şey kontrol altında!"
      ];
      return lines[Math.floor(Math.random() * lines.length)];
    }

    const pool = [];
    if (v39.equipHealth < 58) {
      pool.push("Pompa biraz yavaş basıyor sanki, bakım mı lazım?");
    }
    if (fp && fp.diffVsRival >= 0.8) {
      pool.push("Burada mazot çok uygun, karşıdan buraya geldim!");
      pool.push("Abi depoyu fulle, bu fiyata kaçmaz!");
    } else if (fp && fp.diffVsRival <= -1.8) {
      pool.push("Yakıt burada biraz pahalı olmuş, yarım depo koy yeter.");
      pool.push("Karşıdaki Kaya Petrol daha ucuzdu ama burası tertemiz.");
    } else {
      pool.push("Selam abi, depoyu fulleyelim yol uzun.");
      pool.push("İstasyon pırıl pırıl olmuş, elinize sağlık!");
    }
    if (mayorElected) {
      pool.push("Başkanım şehir sayenizde bambaşka oldu, teşekkürler!");
    } else {
      pool.push("Bu şehre iş bilen yeni bir belediye başkanı şart!");
    }
    if (isRain) {
      pool.push("Karadeniz yağmuru bastırdı, sıcak bir çay iyi gider.");
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function triggerSpeechAt(wx, wz, speakerName, role, data) {
    const line = pickContextualLine(role, data);
    activeSpeech = { speaker: speakerName, text: line, wx, wz, life: 4.8 };
    speechCooldown = 8.5;
    speakTurkish(line, role === "rival" ? 0.92 : 1.03);
  }

  function updateProximitySpeech(dt, camState, allChars, data) {
    if (activeSpeech) {
      activeSpeech.life -= dt;
      if (activeSpeech.life <= 0) activeSpeech = null;
    }
    if (speechCooldown > 0) {
      speechCooldown -= dt;
      return;
    }
    if (!camState || (!camState.streetModeOn && camState.camZoom > 0.96)) return;
    if (document.querySelector(".overlay-modal:not(.hidden)")) return;

    let best = null;
    let bestD2 = 26 * 26;
    const lx = camState.lookX;
    const lz = camState.lookZ;

    for (let i = 0; i < cityWalkers.length; i++) {
      const w = cityWalkers[i];
      if (w.role === "rival" && !isRivalStationActive(data)) continue;
      const dx = w.wx - lx;
      const dz = w.wz - lz;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = { wx: w.wx, wz: w.wz, name: w.name, role: w.role };
      }
    }
    if (allChars && allChars.length > 0) {
      for (let i = 0; i < allChars.length; i++) {
        const c = allChars[i];
        if (c.isDog) continue;
        const dx = c.wx - lx;
        const dz = c.wz - lz;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestD2) {
          bestD2 = d2;
          best = { wx: c.wx, wz: c.wz, name: c.name || "Ekip", role: c.role || "staff" };
        }
      }
    }
    if (best) triggerSpeechAt(best.wx, best.wz, best.name, best.role, data);
  }

  // =========================================================================
  // CANLI RAKİP + GERÇEKÇİ EKİPMAN AŞINMASI + TELEFON TEKLİFLERİ
  // =========================================================================
  function updateV39(dt, data, helpers) {
    const v39 = ensureV39(data);
    if (!v39) return;

    // 1) Ekipman aşınması (gerçekçi tempo: ~10 dk'da %100 -> %70; Müdür varsa %72'de otomatik bakım yapar!)
    v39.equipHealth = Math.max(40, v39.equipHealth - dt * 0.048);
    if (data.empire && data.empire.managerHired && v39.equipHealth < 72) {
      const autoCost = getMaintenanceCost(data);
      if ((data.cash || 0) >= autoCost + 500) {
        data.cash -= autoCost;
        v39.equipHealth = 100;
      }
    }

    // 2) Canlı 3B Rakip Benzinlik (Kaya Petrol) araçları ve fiyat savaşı!
    const rivalOpen = isRivalStationActive(data);
    if (rivalDiscountTimer > 0) {
      rivalDiscountTimer = Math.max(0, rivalDiscountTimer - dt);
      if (rivalDiscountTimer === 0) rivalDiscountAmt = 0;
    }

    const M23 = window.MechanicsV23;
    const fp = M23 && M23.getFuelPricingInfo ? M23.getFuelPricingInfo(data) : null;
    const rivalSpeedMult = fp && fp.diffVsRival >= 1.2 ? 0.58 : fp && fp.diffVsRival <= -1.5 ? 1.35 : 1.0;

    if (rivalOpen) {
      rivalEventCooldown -= dt;
      if (rivalEventCooldown <= 0 && rivalDiscountTimer <= 0) {
        rivalEventCooldown = 120 + Math.random() * 60;
        rivalDiscountAmt = +(1.6 + Math.random() * 1.1).toFixed(2);
        rivalDiscountTimer = 55;
        const newP = getRivalDieselPrice(data);
        if (helpers && helpers.showToast) {
          helpers.showToast(`⚔️ FİYAT SAVAŞI: Kaya Petrol indirime gitti (${newP.toFixed(2).replace(".", ",")} ₺/L)!`);
        }
      }

      const pumpXs = [RIVAL_OX - 4.2, RIVAL_OX + 4.2];
      const pumpZ = RIVAL_OZ - 2.6;
      for (let i = 0; i < rivalCars.length; i++) {
        const rc = rivalCars[i];
        const px = pumpXs[rc.slot % 2];
        if (rc.phase === "drive_in") {
          rc.t += dt * 0.24 * rivalSpeedMult;
          const k = Math.min(1, rc.t);
          rc.wx = RIVAL_OX - 18 + (px - (RIVAL_OX - 18)) * k;
          rc.wz = 11 + (pumpZ - 11) * k;
          rc.angle = Math.atan2(pumpZ - 11, px - (RIVAL_OX - 18));
          if (rc.t >= 1) {
            rc.phase = "fueling";
            rc.waitTime = 3.2 + Math.random() * 2.4;
            rc.angle = Math.PI;
          }
        } else if (rc.phase === "fueling") {
          rc.waitTime -= dt * rivalSpeedMult;
          if (rc.waitTime <= 0) {
            rc.phase = "drive_out";
            rc.t = 0;
            rivalFloats.push({ wx: px, wz: pumpZ, text: "⚔️ Kaya +₺", color: "#fca5a5", life: 1.4 });
          }
        } else {
          rc.t += dt * 0.28 * rivalSpeedMult;
          const k = Math.min(1, rc.t);
          rc.wx = px + (RIVAL_OX + 20 - px) * k;
          rc.wz = pumpZ + (11 - pumpZ) * k;
          rc.angle = Math.atan2(11 - pumpZ, RIVAL_OX + 20 - px);
          if (rc.t >= 1) {
            rc.phase = "drive_in";
            rc.t = 0;
            const palette = ["#ef4444", "#38bdf8", "#f8fafc", "#facc15", "#a855f7", "#22c55e"];
            rc.color = palette[Math.floor(Math.random() * palette.length)];
          }
        }
      }
    }

    for (let i = rivalFloats.length - 1; i >= 0; i--) {
      rivalFloats[i].life -= dt;
      if (rivalFloats[i].life <= 0) rivalFloats.splice(i, 1);
    }

    for (let i = 0; i < cityWalkers.length; i++) {
      const w = cityWalkers[i];
      w.wx += w.dir * dt * (w.role === "rival" ? 2.4 : 3.2);
      if (Math.abs(w.wx - w.baseWx) > (w.role === "rival" ? 7 : 15)) w.dir *= -1;
    }

    // 3) Gerçekçi Patron Telefon Teklifleri (Sadece açık modal yokken)
    if (activeOffer) {
      activeOffer.timer -= dt;
      if (activeOffer.timer <= 0) dismissOffer();
    } else {
      offerCooldown -= dt;
      if (offerCooldown <= 0 && !document.querySelector(".overlay-modal:not(.hidden)")) {
        offerCooldown = 125 + Math.random() * 55;
        spawnRealisticOffer(data, helpers);
      }
    }
  }

  function spawnRealisticOffer(data, helpers) {
    const offers = [
      {
        title: "📞 Toptancı Ahmet Arıyor",
        body: "Elimde fazladan 1.000 L mazot kaldı, %30 indirimle hemen deposuna basayım mı? (35 ₺)",
        acceptLabel: "✅ Al (35₺)",
        onAccept() {
          if (data.cash < 35) { helpers.showToast("💵 Kasa yetersiz (35 ₺ gerekli)!"); return; }
          data.cash -= 35;
          data.fuelStock = Math.min((helpers.maxFuelCapacity ? helpers.maxFuelCapacity() : 2500), data.fuelStock + 1000);
          helpers.sfx.perfectHit();
          helpers.showToast("🛢️ Toptancıdan +1.000 L ucuz mazot alındı!");
          helpers.saveGame();
          helpers.updateHUD();
        }
      },
      {
        title: "📞 Bölge Tanıtım Fırsatı",
        body: "Otoyolda ücretsiz çay-kahve ikramı duyurusu yapalım mı? (+4 İtibar • 120 ₺)",
        acceptLabel: "✅ Başlat (120₺)",
        onAccept() {
          if (data.cash < 120) { helpers.showToast("💵 Kasa yetersiz (120 ₺ gerekli)!"); return; }
          data.cash -= 120;
          data.reputation = Math.min(100, (data.reputation || 50) + 4);
          helpers.sfx.perfectHit();
          helpers.showToast("☕ Çay-kahve ikramı başladı! (+4 İtibar)");
          helpers.saveGame();
          helpers.updateHUD();
        }
      },
      {
        title: "📞 Maliye & Belediye Denetimi",
        body: "Fatura ve hijyen kayıtların tertemiz çıktı! Örnek işletme ödülü +300 ₺ ve +3 İtibar kazandın.",
        acceptLabel: "🎁 Ödülü Al",
        onAccept() {
          data.cash += 300;
          data.reputation = Math.min(100, (data.reputation || 50) + 3);
          helpers.sfx.perfectHit();
          helpers.showToast("🏆 Örnek İşletme Ödülü: +300 ₺ & +3 İtibar!");
          helpers.saveGame();
          helpers.updateHUD();
        }
      }
    ];
    activeOffer = Object.assign({ timer: 24 }, offers[Math.floor(Math.random() * offers.length)]);
    const card = document.getElementById("liveOfferCard");
    if (!card) return;
    card.innerHTML = `
      <div class="offer-top">
        <strong>${activeOffer.title}</strong>
        <button id="offerDeclineBtn" class="offer-close">✕</button>
      </div>
      <div class="offer-body">${activeOffer.body}</div>
      <div class="offer-actions">
        <button id="offerAcceptBtn" class="offer-btn-ok">${activeOffer.acceptLabel}</button>
        <button id="offerSkipBtn" class="offer-btn-no">Pas Geç</button>
      </div>
    `;
    card.classList.remove("hidden");
    const okBtn = document.getElementById("offerAcceptBtn");
    const skipBtn = document.getElementById("offerSkipBtn");
    const clsBtn = document.getElementById("offerDeclineBtn");
    if (okBtn) okBtn.addEventListener("click", () => { if (activeOffer) activeOffer.onAccept(); dismissOffer(); });
    if (skipBtn) skipBtn.addEventListener("click", dismissOffer);
    if (clsBtn) clsBtn.addEventListener("click", dismissOffer);
  }

  function dismissOffer() {
    activeOffer = null;
    const card = document.getElementById("liveOfferCard");
    if (card) card.classList.add("hidden");
  }

  function get3DEntities(data) {
    const vehicles = [];
    const chars = [];
    const labels = [];
    const rivalOpen = isRivalStationActive(data);

    if (rivalOpen) {
      for (let i = 0; i < rivalCars.length; i++) {
        const rc = rivalCars[i];
        vehicles.push({ wx: rc.wx, wz: rc.wz, angle: rc.angle, color: rc.color, shape: rc.shape });
      }
      const rPrice = getRivalDieselPrice(data).toFixed(2).replace(".", ",");
      labels.push({
        wx: RIVAL_OX,
        wz: RIVAL_OZ - 2.6,
        h: 6.8,
        text: rivalDiscountTimer > 0 ? `🔥 KAYA PETROL İNDİRİM: ${rPrice}₺` : `⚔️ KAYA PETROL • ${rPrice}₺`,
        bg: rivalDiscountTimer > 0 ? "rgba(185, 28, 28, 0.94)" : "rgba(15, 23, 42, 0.9)",
        brd: rivalDiscountTimer > 0 ? "#fde047" : "#ef4444",
        major: true
      });
    }

    for (let i = 0; i < cityWalkers.length; i++) {
      const w = cityWalkers[i];
      if (w.role === "rival" && !rivalOpen) continue;
      chars.push({ wx: w.wx, wz: w.wz, shirt: w.shirt, hat: w.hat, moving: true, name: w.name, role: w.role });
    }
    return { vehicles, chars, labels, floats: rivalFloats };
  }

  // =========================================================================
  // 🎯 KARİYER HEDEFLERİ & 🎁 7 GÜNLÜK GİRİŞ ÖDÜLÜ MODALI (#careerModal)
  // =========================================================================
  function renderCareerModal(data, helpers) {
    const v39 = ensureV39(data);
    const body = document.getElementById("careerModalBody");
    const badge = document.getElementById("careerModalBadge");
    if (!body || !v39) return;

    const doneCnt = CAREER_MILESTONES.filter((m) => v39.claimedMilestones[m.id]).length;
    if (badge) badge.textContent = `${doneCnt}/${CAREER_MILESTONES.length} Hedef`;

    const canDaily = canClaimDailyReward(data);
    const curStreak = Math.max(1, Math.min(7, v39.streakDay || 1));
    const curDayDef = DAILY_REWARDS[curStreak - 1];

    const dailyGrid = DAILY_REWARDS.map((r) => {
      const isPast = r.day < curStreak || (r.day === curStreak && !canDaily);
      const isCur = r.day === curStreak && canDaily;
      return `
        <div class="daily-day-pill ${isPast ? "claimed" : isCur ? "ready" : ""}">
          <span>G${r.day}</span>
          <strong>${r.day === 7 ? "👑" : isPast ? "✓" : isCur ? "🎁" : "🔒"}</strong>
        </div>
      `;
    }).join("");

    const milestoneCards = CAREER_MILESTONES.map((m) => {
      const claimed = !!v39.claimedMilestones[m.id];
      const ready = !claimed && m.check(data);
      return `
        <div class="upgrade-card ${claimed ? "card-maxed" : ready ? "card-affordable" : ""}">
          <div class="up-info">
            <div class="up-title-row">
              <h3>${m.emoji} ${m.title}</h3>
              <span class="up-lvl-pill ${claimed ? "pill-max" : ready ? "pill-new" : ""}">${claimed ? "TAMAM ✓" : ready ? "HAZIR!" : "DEVAM"}</span>
            </div>
            <p>${m.desc}</p>
            <div class="up-meta-row">
              <span class="up-benefit-chip">🎁 Ödül: +${m.reward.toLocaleString("tr-TR")} ₺</span>
            </div>
          </div>
          <button class="up-buy-btn ${ready ? "btn-ready" : "btn-short"} v39-claim-ms" data-ms="${m.id}" ${ready ? "" : "disabled"}>
            ${claimed ? "✓ ÖDÜL ALINDI" : ready ? `🎁 +${m.reward.toLocaleString("tr-TR")} ₺ ÖDÜLÜ AL` : "⏳ Hedef Bekleniyor"}
          </button>
        </div>
      `;
    }).join("");

    body.innerHTML = `
      <div class="rep-section" style="border-color:#f59e0b; margin-bottom:10px;">
        <h4 style="color:#fde047;">🎁 7 GÜNLÜK GİRİŞ SERİSİ (${curStreak}/7)</h4>
        <div class="daily-streak-row">${dailyGrid}</div>
        <button id="v39ClaimDailyBtn" class="up-buy-btn ${canDaily ? "btn-ready" : "btn-short"}" style="width:100%; margin-top:8px;" ${canDaily ? "" : "disabled"}>
          ${canDaily ? `🎁 ${curDayDef.title} Al (${curDayDef.label})` : "✓ Bugünün Ödülü Alındı — Yarın Tekrar Gel!"}
        </button>
      </div>

      <div class="rep-section" style="border-color:#38bdf8;">
        <h4 style="color:#7dd3fc;">🎯 PATRON KARİYER ZİNCİRİ (ADIM ADIM BÜYÜ!)</h4>
        ${milestoneCards}
      </div>
    `;

    const dBtn = document.getElementById("v39ClaimDailyBtn");
    if (dBtn && canDaily) {
      dBtn.addEventListener("click", () => {
        v39.lastDailyClaimDate = getTodayKey();
        v39.streakDay = curStreak >= 7 ? 1 : curStreak + 1;
        data.cash = (data.cash || 0) + curDayDef.cash;
        if (curDayDef.fuel > 0) {
          const cap = helpers.maxFuelCapacity ? helpers.maxFuelCapacity() : 2500;
          data.fuelStock = Math.min(cap, (data.fuelStock || 0) + curDayDef.fuel);
        }
        if (curDayDef.rep > 0) data.reputation = Math.min(100, (data.reputation || 50) + curDayDef.rep);
        helpers.sfx.perfectHit();
        helpers.showToast(`🎁 ${curDayDef.title} alındı! (${curDayDef.label})`);
        helpers.saveGame();
        helpers.updateHUD();
        renderCareerModal(data, helpers);
      });
    }

    body.querySelectorAll(".v39-claim-ms").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ms = CAREER_MILESTONES.find((x) => x.id === btn.dataset.ms);
        if (!ms || v39.claimedMilestones[ms.id] || !ms.check(data)) return;
        v39.claimedMilestones[ms.id] = true;
        data.cash = (data.cash || 0) + ms.reward;
        data.reputation = Math.min(100, (data.reputation || 50) + 3);
        helpers.sfx.perfectHit();
        helpers.showToast(`🏆 Kariyer Ödülü: +${ms.reward.toLocaleString("tr-TR")} ₺ & +3 İtibar!`);
        helpers.saveGame();
        helpers.updateHUD();
        renderCareerModal(data, helpers);
      });
    });
  }

  return {
    ensureV39,
    getRivalDieselPrice,
    isRivalStationActive,
    getEquipSpeedMult,
    getMaintenanceCost,
    performMaintenance,
    canClaimDailyReward,
    getClaimableCount,
    updateV39,
    updateProximitySpeech,
    triggerSpeechAt,
    getActiveSpeechBubble: () => activeSpeech,
    get3DEntities,
    renderCareerModal,
    setVoiceEnabled,
    isVoiceEnabled
  };
})();
