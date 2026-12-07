// Şehir Patronu v38.0 — 5 Farklı Etkileşimli Oynanış Mekaniği Paketi:
// 1) 🚁 3B Helikopter Serbest Uçuşu & 🚤 Denizde Tekne Sürüşü (Karadeniz'de Ağ Atma & 11 İlçede Havadan Tarama)
// 2) 🔨 Canlı Açık Artırma & Pazarlık Masası (3 Rakip Patronla Saniyelik Kapışma, Blöf & Son Saniye Baskını)
// 3) 🕵️ Kantar & Liman X-Ray Kaçakçılık Tarayıcısı (6 Bölmeli Tır X-Ray Arama & Teslim Et / Rüşvet İkilemi)
// 4) ⚖️ Belediye Meclisi Oylaması & Yüksek Kat / İmar İzni (7 Meclis Üyesi İkna & Kalıcı Şehir Yasaları)
// 5) ⚽ 90+4 Canlı Penaltı Şutu & ⚡ Ustabaşı Zamanlama Kombo Barı (Beceriye Dayalı Anlık Heyecan)

window.GameplayV38 = (function () {
  // =========================================================================
  // 1) ⚖️ BELEDİYE MECLİSİ ÜYELERİ & İMAR / YÜKSEK KAT YASALARI
  // =========================================================================
  const COUNCIL_SEATS = [
    { key: "esnaf", emoji: "🏪", name: "Çarşı Esnaf Temsilcisi", bias: 1 },
    { key: "sanayi", emoji: "🏭", name: "Sanayi Odası Sözcüsü", bias: 1 },
    { key: "muhtar", emoji: "🏘️", name: "Mahalle Muhtarlar Birliği", bias: 0 },
    { key: "genclik", emoji: "🎓", name: "Gençlik & Kampüs Meclisi", bias: 0 },
    { key: "sahil", emoji: "⚓", name: "Denizcilik & Kıyı Üyesi", bias: 0 },
    { key: "cevreci", emoji: "🌿", name: "Boztepe Çevre Platformu", bias: -1 },
    { key: "bagimsiz", emoji: "⚖️", name: "Bağımsız Hukukçu Üye", bias: -1 }
  ];

  const IMAR_BILLS = [
    {
      key: "highrise_12f",
      emoji: "🏙️",
      title: "12 Kat Yüksek İmar & Gökdelen İzni",
      gain: "Tüm AVM, Emlak ve 4–16. Arazi Gelirleri Kalıcı +%25!",
      desc: "Merkez bulvar ve ticari parsellerde kat sınırını 4 kattan 12 kata çıkarır; tüm kule ve kira cirolarını büyütür.",
      difficulty: 1
    },
    {
      key: "free_port_zone",
      emoji: "⚓",
      title: "Karadeniz Serbest Liman & Gümrük Yasası",
      gain: "Fındık/Çay/Balık İhracatı ve Liman Geliri Kalıcı +%30!",
      desc: "İhracat gemilerinden gümrük harcını kaldırır; ton başına ihracat kazancını kalıcı %30 artırır.",
      difficulty: 1
    },
    {
      key: "eco_boztepe",
      emoji: "🌿",
      title: "Yeşil Boztepe & Sahil Ekoturizm Planı",
      gain: "Tüm Mahallelerde +%8 Oy & Turizm/Otel Geliri +%20!",
      desc: "Boztepe yamaçlarını ve sahil yürüyüş bandını koruma altına alıp turizm cazibe merkezi ilan eder.",
      difficulty: 0
    },
    {
      key: "osb_night_shift",
      emoji: "⚡",
      title: "OSB Gece Vardiyası & Enerji Teşvik Paketi",
      gain: "Fabrika Üretimi +2 Ton/döngü & Komşu İlçeler +%25!",
      desc: "Organize Sanayi fabrikalarına gece vardiyası ve indirimli sanayi elektriği tahsis eder.",
      difficulty: 2
    }
  ];

  // =========================================================================
  // 2) 🔨 CANLI AÇIK ARTIRMA LOT HAVUZU & RAKİP PATRONLAR
  // =========================================================================
  const AUCTION_LOTS = [
    {
      key: "lot_hazelnut",
      emoji: "🥜",
      title: "İcradan 35 Ton İhracatlık İç Fındık Lotu",
      desc: "Gümrük antreposunda bekleyen 1. kalite Ordu-Fatsa fındık partisi + nakit teminat iadesi!",
      startBid: 16000,
      step: 2500,
      estValue: 38000,
      rewardCash: 26000,
      bonusCommodity: { key: "hazelnut", tons: 35 },
      repGain: 3
    },
    {
      key: "lot_classic_car",
      emoji: "🏎️",
      title: "Gümrükten Koleksiyon İtalyan Klasik Coupé",
      desc: "Müzayede kondisyonunda nadir spor otomobil; anında koleksiyon ve satış kârı kazandırır!",
      startBid: 24000,
      step: 3500,
      estValue: 56000,
      rewardCash: 54000,
      repGain: 5
    },
    {
      key: "lot_gold_vault",
      emoji: "🪙",
      title: "Merkez Tasfiye Kasası (12 Gr Altın + Döviz)",
      desc: "Tasfiye edilen kasa içeriği: Kuyumcu kasana +12 gr Altın, +600 $ Döviz ve nakit ikramiye!",
      startBid: 22000,
      step: 3000,
      estValue: 52000,
      rewardCash: 24000,
      goldGrams: 12,
      fxUnits: 600,
      repGain: 4
    },
    {
      key: "lot_factory_machinery",
      emoji: "⚙️",
      title: "Avrupa Sanayi Robotik Üretim Hattı",
      desc: "Fabrika ve istasyon verimini coşturan kelepir sanayi paketi; yüksek yeniden satış kârı!",
      startBid: 32000,
      step: 4500,
      estValue: 74000,
      rewardCash: 72000,
      repGain: 6
    }
  ];

  const AUCTION_RIVALS = [
    { id: "hakki", name: "Hakkı Bey", firm: "Anadolu Petrol", style: "inatci" },
    { id: "aysel", name: "Aysel Hanım", firm: "Yıldız Holding", style: "hesapli" },
    { id: "cemil", name: "Cemil Soylu", firm: "Marmara Dev", style: "agresif" }
  ];

  // =========================================================================
  // 3) 🕵️ X-RAY KAÇAKÇILIK DENETİMİ SENARYOLARI
  // =========================================================================
  const XRAY_ZONES = [
    { idx: 0, label: "🚛 Çekici Kabini" },
    { idx: 1, label: "⛽ Yakıt Tankı Altı" },
    { idx: 2, label: "📦 Ön Yük Paleti" },
    { idx: 3, label: "🧊 Orta Soğutucu" },
    { idx: 4, label: "🔩 Dorse Taban Sacı" },
    { idx: 5, label: "🚪 Arka Kapak Bölmesi" }
  ];

  const XRAY_CASES = [
    {
      plate: "34 KCK 908",
      driver: " Sefer K.",
      declared: "Boş Plastik Meyve Kasası (Beyan: 7.2 Ton)",
      measured: "Kantar Ölçümü: 13.8 Ton (+6.6 Ton Fazla!)",
      hasContraband: true,
      item: "🚨 Gizli Bölmede Gümrüksüz Elektronik & Altın Külçeleri!",
      bounty: 24500,
      bribe: 42000
    },
    {
      plate: "52 ORD 412",
      driver: " Dursun T.",
      declared: "Çuvallı Kabuklu Fındık (Beyan: 18.4 Ton)",
      measured: "Kantar Ölçümü: 18.5 Ton (Normal Sapma)",
      hasContraband: false,
      item: "✅ Tüm Bölmeler Yasal Fındık Çuvalı (Temiz Geçiş)",
      cleanBonus: 6500
    },
    {
      plate: "06 ANK 774",
      driver: " Vedat M.",
      declared: "İnşaat İzolasyon Köpüğü (Beyan: 9.0 Ton)",
      measured: "Kantar Ölçümü: 16.4 Ton (+7.4 Ton Şüpheli Ağırlık!)",
      hasContraband: true,
      item: "🚨 Çift Katmanlı Sac Altında Kaçak Yedek Parça & Nakit Döviz!",
      bounty: 29000,
      bribe: 49000
    },
    {
      plate: "61 TRB 553",
      driver: " Temel R.",
      declared: "Dondurulmuş Hamsi & Mezgit (Beyan: 14.0 Ton)",
      measured: "Kantar Ölçümü: 19.2 Ton (+5.2 Ton Gizli Yük!)",
      hasContraband: true,
      item: "🚨 Soğutucu Duvarında Kayıt Dışı Lüks Saat & Mücevher Kutuları!",
      bounty: 32000,
      bribe: 54000
    }
  ];

  // =========================================================================
  // CANLI ÇALIŞMA ZAMANI DEĞİŞKENLERİ (60 FPS)
  // =========================================================================
  const pilotState = {
    mode: null, // null | "boat" | "heli"
    wx: 0,
    wy: 0,
    wz: 115,
    angle: 0,
    speed: 0,
    bankRoll: 0,
    rotorPhase: 0,
    actionCooldown: 0
  };

  // Denizde canlı balık sürüleri (🚤 tekneyle üstüne gidip ağ atılır!)
  const fishShoals = [
    { id: 0, wx: -85, wz: 112, tons: 12, active: true, respawn: 0 },
    { id: 1, wx: 15, wz: 126, tons: 15, active: true, respawn: 0 },
    { id: 2, wx: 96, wz: 114, tons: 14, active: true, respawn: 0 },
    { id: 3, wx: -155, wz: 122, tons: 16, active: true, respawn: 0 }
  ];

  let arenaMode = null; // null | "auction" | "xray" | "penalty" | "skillbar"
  let activeAuction = null;
  let activeXray = null;
  let activePenalty = null;
  let activeSkillBar = null;
  let councilSession = null; // { billKey, seats: { esnaf: 1|0|-1, ... }, lobbied: {} }
  let screenTrauma = 0; // gamedev-game-feel sarsıntı hissi (0..1)
  let uiTickAccum = 0;

  function createDefaultV38() {
    return {
      passedBills: {
        highrise_12f: false,
        free_port_zone: false,
        eco_boztepe: false,
        osb_night_shift: false
      },
      auctionsWon: 0,
      smugglersCaught: 0,
      bribesTaken: 0,
      penaltiesScored: 0,
      skillCombosWon: 0,
      fishCaughtAtSeaTons: 0,
      heliScansDone: 0
    };
  }

  function mergeV38(saved) {
    const def = createDefaultV38();
    if (!saved) return def;
    const out = Object.assign({}, def, saved);
    out.passedBills = Object.assign({}, def.passedBills, saved.passedBills || {});
    return out;
  }

  function ensureV38(data) {
    if (!data.empire) data.empire = {};
    if (!data.empire.v38) data.empire.v38 = createDefaultV38();
    return data.empire.v38;
  }

  // İmar yasası çarpanları (Diğer sistemler tarafından okunur!)
  function getHighriseIncomeMult(data) {
    const v38 = ensureV38(data);
    return v38.passedBills.highrise_12f ? 1.25 : 1.0;
  }

  function getFreePortExportMult(data) {
    const v38 = ensureV38(data);
    return v38.passedBills.free_port_zone ? 1.3 : 1.0;
  }

  function getOsbNightShiftBonusTons(data) {
    const v38 = ensureV38(data);
    return v38.passedBills.osb_night_shift ? 2 : 0;
  }

  // =========================================================================
  // 💥 GAME FEEL (SARSINTI & VURGU EFEKTİ — gamedev-game-feel)
  // =========================================================================
  function addTrauma(amount) {
    screenTrauma = Math.max(0, Math.min(1, screenTrauma + amount));
    const box = document.querySelector("#interactiveArenaModal:not(.hidden) .modal-box");
    if (box && amount >= 0.25) {
      box.classList.remove("v38-juice-pop");
      void box.offsetWidth;
      box.classList.add("v38-juice-pop");
    }
  }

  // =========================================================================
  // 1) 🚁 3B HELİKOPTER UÇUŞU & 🚤 KARADENİZ TEKNE SÜRÜŞÜ
  // =========================================================================
  function cyclePilotMode(data, helpers) {
    ensureV38(data);
    if (!pilotState.mode) {
      startPilotMode("heli", data, helpers);
    } else if (pilotState.mode === "heli") {
      startPilotMode("boat", data, helpers);
    } else {
      stopPilotMode(helpers);
    }
    return pilotState.mode;
  }

  function startPilotMode(mode, data, helpers) {
    ensureV38(data);
    // Kara sürüşü, sokak kamerası veya 3B iç mekan açıksa kapat
    if (window.MechanicsV23 && window.MechanicsV23.isDriving && window.MechanicsV23.isDriving()) {
      window.MechanicsV23.stopDriving();
    }
    if (window.Engine3D && window.Engine3D.setStreetViewMode && window.Engine3D.isStreetViewMode && window.Engine3D.isStreetViewMode()) {
      window.Engine3D.setStreetViewMode(false);
      const stBtn = document.getElementById("btnStreetView");
      if (stBtn) stBtn.classList.remove("street-on");
    }
    if (window.LivingCityV37 && window.LivingCityV37.getActiveInterior && window.LivingCityV37.getActiveInterior()) {
      window.LivingCityV37.exitInterior();
    }

    pilotState.mode = mode;
    pilotState.speed = 0;
    pilotState.bankRoll = 0;
    pilotState.actionCooldown = 0;

    if (mode === "boat") {
      pilotState.wx = 0;
      pilotState.wy = 0.2;
      pilotState.wz = 122;
      pilotState.angle = Math.PI / 2;
      if (helpers && helpers.sfx && helpers.sfx.shipHorn) helpers.sfx.shipHorn();
      if (helpers && helpers.showToast) {
        helpers.showToast("🚤 Karadeniz Teknesine geçtin! Parlayan balık sürülerinin üstüne sürüp '🎣 Ağ At'a bas!");
      }
    } else {
      pilotState.wx = 0;
      pilotState.wy = 25;
      pilotState.wz = -36;
      pilotState.angle = 0;
      if (helpers && helpers.sfx && helpers.sfx.perfectHit) helpers.sfx.perfectHit();
      if (helpers && helpers.showToast) {
        helpers.showToast("🚁 3B VIP Helikopter havalandı! 11 ilçenin tamamında serbestçe uçup tarama yap!");
      }
    }
    if (window.Engine3D && window.Engine3D.followWorldPos) {
      window.Engine3D.followWorldPos(pilotState.wx, pilotState.wz);
    }
    syncPilotHudDOM(data);
    return pilotState.mode;
  }

  function stopPilotMode(helpers) {
    const prev = pilotState.mode;
    pilotState.mode = null;
    pilotState.speed = 0;
    if (prev === "boat") {
      pilotState.wx = 0;
      pilotState.wz = 122;
    }
    syncPilotHudDOM(null);
    if (prev && helpers && helpers.showToast) {
      helpers.showToast(prev === "heli" ? "🚁 Helikopter piste güvenli iniş yaptı." : "⚓ Tekne limana demirledi.");
    }
  }

  function triggerPilotAction(data, helpers) {
    if (!pilotState.mode) return false;
    const v38 = ensureV38(data);
    const L37 = window.LivingCityV37;
    const v37 = L37 ? L37.ensureV37(data) : null;

    if (pilotState.mode === "boat") {
      // En yakın aktif balık sürüsünü bul
      let nearShoal = null;
      let bestDist = Infinity;
      fishShoals.forEach((sh) => {
        if (!sh.active) return;
        const d = Math.hypot(sh.wx - pilotState.wx, sh.wz - pilotState.wz);
        if (d < bestDist) {
          bestDist = d;
          nearShoal = sh;
        }
      });

      if (nearShoal && bestDist <= 26) {
        nearShoal.active = false;
        nearShoal.respawn = 28;
        const tons = nearShoal.tons;
        let stored = 0;
        if (L37 && v37) {
          const cap = L37.getWarehouseCapacity(data);
          const used = L37.getTotalStoredTons(data);
          stored = Math.min(tons, Math.max(0, cap - used));
          v37.commodities.fish = (v37.commodities.fish || 0) + stored;
        }
        const cashBonus = tons * 320;
        data.cash += cashBonus;
        v38.fishCaughtAtSeaTons = (v38.fishCaughtAtSeaTons || 0) + tons;
        addTrauma(0.35);
        if (helpers && helpers.sfx && helpers.sfx.shipHorn) helpers.sfx.shipHorn();
        if (helpers && helpers.showToast) {
          helpers.showToast(
            `🎣 Bereketli Ağ! +${tons} Ton Karadeniz Balığı yakalandı (+${stored} Ton Depoya, +${cashBonus.toLocaleString("tr-TR")} ₺)!`
          );
        }
      } else {
        if (helpers && helpers.sfx && helpers.sfx.tap) helpers.sfx.tap();
        if (helpers && helpers.showToast) {
          helpers.showToast("🌊 Denizdeki mavi-altın parlayan balık halkalarının üstüne yaklaş ve tekrar Ağ At!");
        }
      }
      if (helpers && helpers.saveGame) helpers.saveGame();
      if (helpers && helpers.updateHUD) helpers.updateHUD();
      syncPilotHudDOM(data);
      return true;
    }

    if (pilotState.mode === "heli") {
      if (pilotState.actionCooldown > 0) {
        if (helpers && helpers.showToast) {
          helpers.showToast(`📡 Hava radarı şarj oluyor (${Math.ceil(pilotState.actionCooldown)}sn)...`);
        }
        return false;
      }
      pilotState.actionCooldown = 12;
      v38.heliScansDone = (v38.heliScansDone || 0) + 1;
      const bonus = 5200 + v38.heliScansDone * 450;
      data.cash += bonus;
      data.reputation = Math.min(100, (data.reputation || 50) + 2);
      if (window.MechanicsV23 && window.MechanicsV23.honkAndInspect) {
        // Altımızdaki tesislere de moral ve prestij dopingi
        if (data.empire && data.empire.v23) {
          data.empire.v23.morale = Math.min(150, (data.empire.v23.morale || 100) + 6);
        }
      }
      addTrauma(0.3);
      if (helpers && helpers.sfx && helpers.sfx.perfectHit) helpers.sfx.perfectHit();
      if (helpers && helpers.showToast) {
        helpers.showToast(`🚁 Havadan VIP Denetim Tamamlandı: +${bonus.toLocaleString("tr-TR")} ₺ Verim Primi & +%6 Moral!`);
      }
      if (helpers && helpers.saveGame) helpers.saveGame();
      if (helpers && helpers.updateHUD) helpers.updateHUD();
      syncPilotHudDOM(data);
      return true;
    }
    return false;
  }

  function syncPilotHudDOM(data) {
    const btnPilot = document.getElementById("btnPilotCraft");
    if (btnPilot) {
      btnPilot.textContent = pilotState.mode === "boat" ? "🚤" : pilotState.mode === "heli" ? "🚁" : "🚁";
      btnPilot.classList.toggle("pilot-on", !!pilotState.mode);
    }
    const hud = document.getElementById("bossDriveHud");
    if (!hud) return;
    if (!pilotState.mode) {
      // Yalnızca araba sürüşü de kapalıysa gizle
      const carOn = window.MechanicsV23 && window.MechanicsV23.isDriving && window.MechanicsV23.isDriving();
      if (!carOn) {
        hud.classList.add("hidden");
        const actSpan = document.querySelector("#drvInspectBtn span");
        if (actSpan) actSpan.textContent = "📣 Teftiş & Korna";
      }
      return;
    }
    hud.classList.remove("hidden");
    const titleEl = document.getElementById("driveCarTitle");
    const actSpan = document.querySelector("#drvInspectBtn span");
    const subEl = document.getElementById("driveInspectSub");
    if (pilotState.mode === "boat") {
      if (titleEl) titleEl.textContent = "🚤 Karadeniz Teknesi";
      if (actSpan) actSpan.textContent = "🎣 Ağ At & Yakala";
      if (subEl) subEl.textContent = "Balık Halkasına Sür!";
    } else {
      if (titleEl) titleEl.textContent = "🚁 VIP Patron Helikopteri";
      if (actSpan) actSpan.textContent = "📡 Havadan Denetle";
      if (subEl) {
        subEl.textContent =
          pilotState.actionCooldown > 0 ? `Hazırlanıyor (${Math.ceil(pilotState.actionCooldown)}sn)` : "11 İlçede Serbest Uçuş!";
      }
    }
  }

  // =========================================================================
  // 2) 🔨 CANLI AÇIK ARTIRMA & YÜZ YÜZE PAZARLIK MASASI
  // =========================================================================
  function openArenaModal(mode, data, helpers) {
    ensureV38(data);
    arenaMode = mode || "auction";
    if (arenaMode === "auction" && (!activeAuction || activeAuction.finished)) {
      startNewAuction(data);
    } else if (arenaMode === "xray" && (!activeXray || activeXray.resolved)) {
      startNewXrayCase();
    } else if (arenaMode === "penalty" && (!activePenalty || activePenalty.finished)) {
      startNewPenaltyMatch();
    } else if (arenaMode === "skillbar" && (!activeSkillBar || activeSkillBar.finished)) {
      startNewSkillCombo();
    }
    const modal = document.getElementById("interactiveArenaModal");
    if (modal) modal.classList.remove("hidden");
    renderArenaModal(data, helpers);
  }

  function closeArenaModal() {
    arenaMode = null;
    const modal = document.getElementById("interactiveArenaModal");
    if (modal) modal.classList.add("hidden");
  }

  function startNewAuction(data) {
    const lot = AUCTION_LOTS[Math.floor(Math.random() * AUCTION_LOTS.length)];
    activeAuction = {
      lot,
      currentBid: lot.startBid,
      highestBidder: "Mezat Başlangıcı",
      highestIsPlayer: false,
      timeLeft: 9.0,
      rivalTimer: 1.7,
      bluffUsed: false,
      bargainNeedle: 0.5,
      bargainDir: 1,
      bargainApplied: false,
      finished: false,
      rivals: AUCTION_RIVALS.map((r, idx) => ({
        id: r.id,
        name: r.name,
        firm: r.firm,
        maxBudget: Math.round(lot.estValue * (0.72 + idx * 0.11 + Math.random() * 0.14)),
        folded: false
      })),
      log: `🔨 "${lot.title}" açık artırmaya çıktı! Tahmini Değer: ~${lot.estValue.toLocaleString("tr-TR")} ₺`
    };
  }

  function playerBidAuction(kind, data, helpers) {
    if (!activeAuction || activeAuction.finished) return false;
    const a = activeAuction;
    const raise = kind === "bluff" ? a.lot.step * 2 : a.lot.step;
    const nextBid = a.highestBidder === "Mezat Başlangıcı" ? a.lot.startBid : a.currentBid + raise;

    if (data.cash < nextBid) {
      if (helpers && helpers.sfx) helpers.sfx.burnFail();
      if (helpers && helpers.showToast) helpers.showToast(`💵 Bu teklif için kasada ${nextBid.toLocaleString("tr-TR")} ₺ olmalı!`);
      return false;
    }

    a.currentBid = nextBid;
    a.highestBidder = "SEN (Şehir Patronu)";
    a.highestIsPlayer = true;
    a.timeLeft = kind === "snipe" ? 1.6 : 5.2;

    if (kind === "bluff" && !a.bluffUsed) {
      a.bluffUsed = true;
      a.rivals.forEach((rv) => {
        rv.maxBudget = Math.round(rv.maxBudget * 0.82);
        if (rv.maxBudget <= a.currentBid) rv.folded = true;
      });
      a.log = `🎭 MASAYA YUMRUK VURDUN! ${nextBid.toLocaleString("tr-TR")} ₺ — Rakipler çekiniyor!`;
      addTrauma(0.45);
    } else if (kind === "snipe") {
      a.log = `⚡ SON SANİYE BASKINI: ${nextBid.toLocaleString("tr-TR")} ₺! Tokmak inmek üzere!`;
      addTrauma(0.35);
    } else {
      a.log = `🙋 Teklif verdin: ${nextBid.toLocaleString("tr-TR")} ₺!`;
      addTrauma(0.18);
    }

    if (helpers && helpers.sfx) helpers.sfx.tap();
    renderArenaModal(data, helpers);
    return true;
  }

  function finalizeAuction(data, helpers) {
    if (!activeAuction || activeAuction.finished) return;
    const a = activeAuction;
    a.finished = true;
    const v38 = ensureV38(data);

    if (a.highestIsPlayer && data.cash >= a.currentBid) {
      const discount = a.bargainApplied ? Math.round(a.currentBid * 0.15) : 0;
      const finalPaid = Math.max(1000, a.currentBid - discount);
      data.cash -= finalPaid;
      data.cash += a.lot.rewardCash || 0;
      data.reputation = Math.min(100, (data.reputation || 50) + (a.lot.repGain || 3));

      if (a.lot.bonusCommodity && window.LivingCityV37) {
        const L37 = window.LivingCityV37;
        const v37 = L37.ensureV37(data);
        const cap = L37.getWarehouseCapacity(data);
        const used = L37.getTotalStoredTons(data);
        const addT = Math.min(a.lot.bonusCommodity.tons, Math.max(0, cap - used));
        v37.commodities[a.lot.bonusCommodity.key] = (v37.commodities[a.lot.bonusCommodity.key] || 0) + addT;
      }
      if (a.lot.goldGrams && data.empire && data.empire.v29 && data.empire.v29.jewelry) {
        data.empire.v29.jewelry.goldGrams = (data.empire.v29.jewelry.goldGrams || 0) + a.lot.goldGrams;
        data.empire.v29.jewelry.fxUnits = (data.empire.v29.jewelry.fxUnits || 0) + (a.lot.fxUnits || 0);
      }

      v38.auctionsWon = (v38.auctionsWon || 0) + 1;
      a.log = `🏆 SATILDI! "${a.lot.title}" ${finalPaid.toLocaleString("tr-TR")} ₺ bedelle SENİN OLDU!`;
      addTrauma(0.6);
      if (helpers && helpers.sfx && helpers.sfx.stadiumGoal) helpers.sfx.stadiumGoal();
      if (helpers && helpers.showToast) {
        helpers.showToast(`🔨 Mezat Kazanıldı! Net Kazanç & Varlıklar kasana eklendi!`);
      }
      if (helpers && helpers.saveGame) helpers.saveGame();
      if (helpers && helpers.updateHUD) helpers.updateHUD();
    } else {
      a.log = `🔔 Tokmak İndi! Lotu ${a.highestBidder} (${a.currentBid.toLocaleString("tr-TR")} ₺) aldı.`;
      if (helpers && helpers.sfx) helpers.sfx.doorBell();
    }
    if (arenaMode === "auction") renderArenaModal(data, helpers);
  }

  // =========================================================================
  // 3) 🕵️ KANTAR & LİMAN X-RAY KAÇAKÇILIK TARAYICISI
  // =========================================================================
  function startNewXrayCase() {
    const def = XRAY_CASES[Math.floor(Math.random() * XRAY_CASES.length)];
    const hideIdx = def.hasContraband ? Math.floor(Math.random() * XRAY_ZONES.length) : -1;
    activeXray = {
      def,
      contrabandZoneIdx: hideIdx,
      scanned: {},
      scansLeft: 3,
      foundContraband: false,
      resolved: false,
      resultText: ""
    };
  }

  function scanXrayZone(zoneIdx, data, helpers) {
    if (!activeXray || activeXray.resolved) return false;
    if (activeXray.scanned[zoneIdx] || activeXray.scansLeft <= 0) return false;

    activeXray.scanned[zoneIdx] = true;
    activeXray.scansLeft -= 1;

    if (zoneIdx === activeXray.contrabandZoneIdx) {
      activeXray.foundContraband = true;
      addTrauma(0.5);
      if (helpers && helpers.sfx && helpers.sfx.policeSiren) helpers.sfx.policeSiren();
    } else {
      if (helpers && helpers.sfx && helpers.sfx.flashlightClick) helpers.sfx.flashlightClick();
    }
    renderArenaModal(data, helpers);
    return true;
  }

  function resolveXrayDecision(decision, data, helpers) {
    if (!activeXray || activeXray.resolved) return false;
    const xr = activeXray;
    xr.resolved = true;
    const v38 = ensureV38(data);
    const v29 = window.RealCityV29 ? window.RealCityV29.ensureV29(data) : null;

    if (decision === "report" && xr.foundContraband) {
      data.cash += xr.def.bounty;
      data.reputation = Math.min(100, (data.reputation || 50) + 7);
      data.security = Math.min(100, (data.security || 65) + 6);
      if (v29) v29.publicSupport = Math.min(96, (v29.publicSupport || 14) + 4);
      v38.smugglersCaught = (v38.smugglersCaught || 0) + 1;
      xr.resultText = `🚔 Kaçak yük tutanakla teslim edildi! +${xr.def.bounty.toLocaleString("tr-TR")} ₺ Devlet İkramiyesi, +7 İtibar ve +%4 Halk Oyu!`;
      addTrauma(0.45);
      if (helpers && helpers.sfx) helpers.sfx.perfectHit();
      if (window.LivingCityV37) {
        window.LivingCityV37.pushBreakingNews(
          data,
          "GÜMRÜK OPERASYONU",
          `${xr.def.plate} plakalı tırda X-Ray taramasıyla gizli bölme yakalandı; emniyet teşkilatı patronu tebrik etti!`,
          true
        );
      }
    } else if (decision === "bribe" && xr.foundContraband) {
      data.cash += xr.def.bribe;
      data.reputation = Math.max(10, (data.reputation || 50) - 6);
      data.security = Math.max(15, (data.security || 65) - 5);
      v38.bribesTaken = (v38.bribesTaken || 0) + 1;
      xr.resultText = `🤫 Şoförün ${xr.def.bribe.toLocaleString("tr-TR")} ₺ teklifini alıp geçişe göz yumdun (-6 İtibar, -5 Güvenlik).`;
      if (helpers && helpers.sfx) helpers.sfx.cashRegister();
    } else if (decision === "pass") {
      if (!xr.def.hasContraband) {
        const cleanPay = xr.def.cleanBonus || 6500;
        data.cash += cleanPay;
        data.reputation = Math.min(100, (data.reputation || 50) + 2);
        xr.resultText = `✅ Yasal yük doğrulandı ve tır zamanında uğurlandı! (+${cleanPay.toLocaleString("tr-TR")} ₺ Kantar Harcı)`;
        if (helpers && helpers.sfx) helpers.sfx.cashRegister();
      } else {
        data.security = Math.max(20, (data.security || 65) - 3);
        xr.resultText = `⚠️ Gizli bölmeyi (${XRAY_ZONES[xr.contrabandZoneIdx].label}) bulamadan tırı geçirdin! (-3 Güvenlik)`;
        if (helpers && helpers.sfx) helpers.sfx.burnFail();
      }
    }

    if (helpers && helpers.saveGame) helpers.saveGame();
    if (helpers && helpers.updateHUD) helpers.updateHUD();
    renderArenaModal(data, helpers);
    return true;
  }

  // =========================================================================
  // 4) ⚽ 90+4 CANLI PENALTI ANLARI & ⚡ USTABAŞI ZAMANLAMA KOMBOSU
  // =========================================================================
  const GOAL_CORNERS = [
    { idx: 0, label: "↖ Sol Doksan" },
    { idx: 1, label: "↙ Sol Köşe" },
    { idx: 2, label: "⬆️ Panenka Orta" },
    { idx: 3, label: "↗ Sağ Doksan" },
    { idx: 4, label: "↘ Sağ Köşe" }
  ];

  function startNewPenaltyMatch() {
    activePenalty = {
      round: 1,
      maxRounds: 3,
      goals: 0,
      powerNeedle: 0.5,
      powerDir: 1,
      lastLog: "⚽ 90+4 Şampiyonluk Penaltıları! Güç barı yeşil bölgedeyken köşeye şutunu çek!",
      finished: false,
      won: false
    };
  }

  function shootPenaltyCorner(cornerIdx, data, helpers) {
    if (!activePenalty || activePenalty.finished) return false;
    const p = activePenalty;
    const keeperDive = Math.floor(Math.random() * GOAL_CORNERS.length);
    const sweetPower = p.powerNeedle >= 0.32 && p.powerNeedle <= 0.74;

    // Yeşil güç bölgesinde vurulursa kaleci aynı köşeye uçsa bile %65 doksandan ağlara gider!
    const scored = keeperDive !== cornerIdx || (sweetPower && Math.random() < 0.65);
    const cLbl = GOAL_CORNERS[cornerIdx] ? GOAL_CORNERS[cornerIdx].label : "Köşe";
    const kLbl = GOAL_CORNERS[keeperDive] ? GOAL_CORNERS[keeperDive].label : "Köşe";

    if (scored) {
      p.goals += 1;
      p.lastLog = `🥅 GOOOL! (${cLbl}) — Kaleci ${kLbl} yönüne uzandı ama top ağlarda!`;
      addTrauma(0.45);
      if (helpers && helpers.sfx && helpers.sfx.stadiumGoal) helpers.sfx.stadiumGoal();
    } else {
      p.lastLog = `🧤 Kurtarış! Kaleci ${kLbl} köşesini tahmin etti!`;
      addTrauma(0.2);
      if (helpers && helpers.sfx) helpers.sfx.burnFail();
    }

    if (p.round >= p.maxRounds) {
      p.finished = true;
      p.won = p.goals >= 2;
      const v38 = ensureV38(data);
      v38.penaltiesScored = (v38.penaltiesScored || 0) + p.goals;
      if (p.won) {
        const prize = 26000;
        data.cash += prize;
        data.reputation = Math.min(100, (data.reputation || 50) + 5);
        if (data.empire && data.empire.v29) {
          data.empire.v29.publicSupport = Math.min(96, (data.empire.v29.publicSupport || 14) + 4);
        }
        if (data.empire && data.empire.v24 && data.empire.v24.club) {
          data.empire.v24.club.wins = (data.empire.v24.club.wins || 0) + 1;
        }
        p.lastLog += ` 🏆 ŞAMPİYONLUK GELDİ! (+${prize.toLocaleString("tr-TR")} ₺ Prim & +%4 Şehir Oyu!)`;
      } else {
        const cons = 5500;
        data.cash += cons;
        p.lastLog += ` Maç bitti (${p.goals}/3 Gol • +${cons.toLocaleString("tr-TR")} ₺ Gişe Geliri).`;
      }
      if (helpers && helpers.saveGame) helpers.saveGame();
      if (helpers && helpers.updateHUD) helpers.updateHUD();
    } else {
      p.round += 1;
    }
    renderArenaModal(data, helpers);
    return scored;
  }

  function startNewSkillCombo() {
    activeSkillBar = {
      hits: 0,
      targetHits: 3,
      attemptsLeft: 4,
      cursor: 0.15,
      dir: 1,
      speed: 1.25,
      zoneStart: 0.36,
      zoneEnd: 0.64,
      finished: false,
      lastMsg: "⚡ İbre yeşil ustanın bölgesine geldiği an 'USTA DOKUNUŞU!' butonuna bas!"
    };
  }

  function hitSkillComboBar(data, helpers) {
    if (!activeSkillBar || activeSkillBar.finished) return false;
    const sb = activeSkillBar;
    sb.attemptsLeft -= 1;
    const inGreen = sb.cursor >= sb.zoneStart && sb.cursor <= sb.zoneEnd;

    if (inGreen) {
      sb.hits += 1;
      sb.speed = Math.min(2.1, sb.speed + 0.25);
      sb.zoneStart = 0.25 + Math.random() * 0.35;
      sb.zoneEnd = sb.zoneStart + 0.24;
      sb.lastMsg = `🔥 MÜKEMMEL KOMBO (${sb.hits}/${sb.targetHits})!`;
      addTrauma(0.35);
      if (helpers && helpers.sfx) helpers.sfx.perfectHit();
    } else {
      sb.lastMsg = `💨 Iskaladın! Yeşil bölgeyi bekle (${sb.attemptsLeft} hak kaldı).`;
      if (helpers && helpers.sfx) helpers.sfx.burnFail();
    }

    if (sb.hits >= sb.targetHits || sb.attemptsLeft <= 0) {
      sb.finished = true;
      const v38 = ensureV38(data);
      if (sb.hits >= sb.targetHits) {
        const reward = 18500;
        data.cash += reward;
        v38.skillCombosWon = (v38.skillCombosWon || 0) + 1;
        if (data.empire && data.empire.v23) {
          data.empire.v23.morale = Math.min(150, (data.empire.v23.morale || 100) + 12);
        }
        sb.lastMsg = `🏆 3/3 USTABAŞI KOMBOSU! +${reward.toLocaleString("tr-TR")} ₺ 3x Bahşiş & +%12 Ekip Morali!`;
        addTrauma(0.55);
        if (helpers && helpers.sfx) helpers.sfx.stadiumGoal();
      } else {
        const part = sb.hits * 3500;
        if (part > 0) data.cash += part;
        sb.lastMsg = `Servis tamamlandı: ${sb.hits} isabet (+${part.toLocaleString("tr-TR")} ₺ bahşiş).`;
      }
      if (helpers && helpers.saveGame) helpers.saveGame();
      if (helpers && helpers.updateHUD) helpers.updateHUD();
    }
    renderArenaModal(data, helpers);
    return inGreen;
  }

  // =========================================================================
  // ARENA MODAL RENDER (MEZAT • X-RAY • PENALTI • USTABAŞI KOMBO)
  // =========================================================================
  function renderArenaModal(data, helpers) {
    const body = document.getElementById("interactiveArenaBody");
    const titleEl = document.getElementById("interactiveArenaTitle");
    const badgeEl = document.getElementById("interactiveArenaBadge");
    if (!body) return;

    document.querySelectorAll(".arena38-tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.amode === arenaMode);
    });

    if (arenaMode === "auction") {
      if (!activeAuction) startNewAuction(data);
      const a = activeAuction;
      if (titleEl) titleEl.textContent = "🔨 Canlı Açık Artırma & Pazarlık";
      if (badgeEl) badgeEl.textContent = a.finished ? "Tamamlandı" : `⏱️ ${a.timeLeft.toFixed(1)} sn`;

      const nextStepBid = a.highestBidder === "Mezat Başlangıcı" ? a.lot.startBid : a.currentBid + a.lot.step;
      const nextBluffBid = a.currentBid + a.lot.step * 2;
      const needlePct = Math.round(a.bargainNeedle * 100);

      const rivalPills = a.rivals
        .map(
          (rv) => `
          <div style="background:#0f172a; border:1px solid ${rv.folded ? "#475569" : "#f59e0b"}; border-radius:9px; padding:5px 7px; font-size:10.5px;">
            <strong style="color:${rv.folded ? "#64748b" : "#fde047"};">${rv.name}</strong>
            <div style="color:${rv.folded ? "#94a3b8" : "#86efac"};">${rv.folded ? "🏳️ Çekildi" : "🔥 Masada"}</div>
          </div>
        `
        )
        .join("");

      body.innerHTML = `
        <div class="rep-section" style="border-color:#facc15; margin-bottom:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
            <strong style="font-size:14px; color:#fde047;">${a.lot.emoji} ${a.lot.title}</strong>
            <span class="shift-pill" id="v38AucClockPill" style="color:${a.timeLeft < 3 ? "#fca5a5" : "#86efac"};">
              ${a.finished ? "BİTTİ" : `${a.timeLeft.toFixed(1)}sn`}
            </span>
          </div>
          <p style="font-size:11.5px; color:#cbd5e1; margin-bottom:8px;">${a.lot.desc}</p>
          <div class="rep-row"><span>💎 Tahmini Piyasa Değeri:</span><strong style="color:#38bdf8;">~${a.lot.estValue.toLocaleString("tr-TR")} ₺</strong></div>
          <div class="rep-row"><span>🔨 Güncel En Yüksek Teklif:</span><strong style="color:#fde047; font-size:14px;">${a.currentBid.toLocaleString("tr-TR")} ₺ (${a.highestBidder})</strong></div>
          <div style="background:#090d1a; border:1px solid #334155; border-radius:9px; padding:7px; font-size:11.5px; color:#fef08a; margin:7px 0;">
            ${a.log}
          </div>
          <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:5px; margin-bottom:8px;">
            ${rivalPills}
          </div>

          ${
            !a.finished
              ? `
                <div style="margin-bottom:8px; background:#090d1a; border:1px solid #22c55e; border-radius:10px; padding:7px;">
                  <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:800; color:#86efac; margin-bottom:4px;">
                    <span>🤝 Peşin İskonto Pazarlık İbresi</span>
                    <span>${a.bargainApplied ? "✅ -%15 İndirim Kapıldı!" : "Yeşilde Yakala!"}</span>
                  </div>
                  <div style="position:relative; height:12px; background:#1e293b; border-radius:999px; overflow:hidden; margin-bottom:6px;">
                    <div style="position:absolute; left:38%; width:24%; top:0; bottom:0; background:rgba(34,197,94,0.45);"></div>
                    <div id="v38BargainCursor" style="position:absolute; left:${needlePct}%; top:0; bottom:0; width:8px; background:#fde047; border-radius:4px;"></div>
                  </div>
                  <button id="v38BargainLockBtn" class="sal-btn" style="width:100%; font-size:11px;" ${a.bargainApplied ? "disabled" : ""}>
                    ${a.bargainApplied ? "🤝 -%15 Pazarlık İndirimi Hazır ✓" : "🤝 Pazarlık Yap (-%15 İndirim Yakala)"}
                  </button>
                </div>

                <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:6px;">
                  <button id="v38BidNormalBtn" class="v32-btn buy">🙋 Teklif Ver (${nextStepBid.toLocaleString("tr-TR")}₺)</button>
                  <button id="v38BidBluffBtn" class="v32-btn gold" ${a.bluffUsed ? "disabled" : ""}>
                    ${a.bluffUsed ? "🎭 Blöf Kullanıldı" : `🎭 Blöf & Gözdağı (${nextBluffBid.toLocaleString("tr-TR")}₺)`}
                  </button>
                </div>
                <button id="v38BidSnipeBtn" class="v32-btn muni" style="width:100%;" ${a.timeLeft <= 3.2 ? "" : "disabled"}>
                  ⚡ Son Saniye Baskını (Son 3 sn'de Açılır!)
                </button>
              `
              : `<button id="v38NextAuctionBtn" class="v32-btn gold" style="width:100%;">🔨 Yeni Lot Çıkar &amp; Kapışmaya Devam Et ➔</button>`
          }
        </div>
      `;

      const bNormal = document.getElementById("v38BidNormalBtn");
      if (bNormal) bNormal.addEventListener("click", () => playerBidAuction("normal", data, helpers));
      const bBluff = document.getElementById("v38BidBluffBtn");
      if (bBluff) bBluff.addEventListener("click", () => playerBidAuction("bluff", data, helpers));
      const bSnipe = document.getElementById("v38BidSnipeBtn");
      if (bSnipe) bSnipe.addEventListener("click", () => playerBidAuction("snipe", data, helpers));
      const bBarg = document.getElementById("v38BargainLockBtn");
      if (bBarg && !a.bargainApplied) {
        bBarg.addEventListener("click", () => {
          if (a.bargainNeedle >= 0.36 && a.bargainNeedle <= 0.64) {
            a.bargainApplied = true;
            addTrauma(0.25);
            if (helpers && helpers.sfx) helpers.sfx.perfectHit();
            if (helpers && helpers.showToast) helpers.showToast("🤝 Sıkı pazarlık tuttu! Mezatı kazanırsan -%15 az ödeyeceksin!");
          } else {
            if (helpers && helpers.sfx) helpers.sfx.tap();
            if (helpers && helpers.showToast) helpers.showToast("⏳ İbre tam ortadaki yeşil bölgedeyken bas!");
          }
          renderArenaModal(data, helpers);
        });
      }
      const bNext = document.getElementById("v38NextAuctionBtn");
      if (bNext) {
        bNext.addEventListener("click", () => {
          startNewAuction(data);
          renderArenaModal(data, helpers);
        });
      }
      return;
    }

    if (arenaMode === "xray") {
      if (!activeXray) startNewXrayCase();
      const xr = activeXray;
      if (titleEl) titleEl.textContent = "🕵️ Kantar & Liman X-Ray Denetimi";
      if (badgeEl) badgeEl.textContent = xr.resolved ? "Denetlendi" : `📡 ${xr.scansLeft} Tarama Hakkı`;

      const zoneGrid = XRAY_ZONES.map((z) => {
        const isScanned = !!xr.scanned[z.idx];
        const isHit = isScanned && z.idx === xr.contrabandZoneIdx;
        const bg = !isScanned
          ? "linear-gradient(180deg,#0f172a,#020617)"
          : isHit
          ? "rgba(185,28,28,0.72)"
          : "rgba(20,83,45,0.62)";
        const brd = !isScanned ? "#38bdf8" : isHit ? "#facc15" : "#4ade80";
        return `
          <button class="v38-xray-zone-btn" data-zidx="${z.idx}" style="background:${bg}; border:2px solid ${brd}; border-radius:11px; padding:10px 7px; color:#f8fafc; font-size:11.5px; font-weight:900; cursor:pointer;" ${isScanned || xr.resolved || xr.scansLeft <= 0 ? "disabled" : ""}>
            <div>${z.label}</div>
            <div style="font-size:10px; margin-top:3px; color:${isHit ? "#fde047" : isScanned ? "#86efac" : "#7dd3fc"};">
              ${!isScanned ? "📡 X-Ray Tut" : isHit ? "🚨 KAÇAK BÖLME!" : "✅ Temiz"}
            </div>
          </button>
        `;
      }).join("");

      body.innerHTML = `
        <div class="rep-section" style="border-color:#22d3ee; margin-bottom:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
            <strong style="color:#67e8f9; font-size:13.5px;">🚛 Plaka: ${xr.def.plate} • Şoför: ${xr.def.driver}</strong>
            <span class="shift-pill" style="color:#fde047;">Kalan X-Ray: ${xr.scansLeft}/3</span>
          </div>
          <div class="rep-row"><span>📋 İrsaliye Beyanı:</span><strong>${xr.def.declared}</strong></div>
          <div class="rep-row"><span>⚖️ Kantar Tartımı:</span><strong style="color:#fca5a5;">${xr.def.measured}</strong></div>
          <p style="font-size:11px; color:#94a3b8; margin:6px 0;">Şüpheli gördüğün 3 tır bölmesine dokunarak X-Ray ışını gönder:</p>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-bottom:10px;">
            ${zoneGrid}
          </div>

          ${
            xr.resolved
              ? `
                <div style="background:#090d1a; border:1.5px solid #facc15; border-radius:10px; padding:9px; color:#fef08a; font-size:12px; font-weight:800; margin-bottom:8px;">
                  ${xr.resultText}
                </div>
                <button id="v38NextXrayBtn" class="v32-btn gold" style="width:100%;">🚛 Sıradaki Tırı Kantara Al ➔</button>
              `
              : xr.foundContraband
              ? `
                <div style="background:rgba(153,27,27,0.4); border:1.5px solid #facc15; border-radius:10px; padding:8px; color:#fde047; font-size:12px; font-weight:900; margin-bottom:8px;">
                  ${xr.def.item}
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:7px;">
                  <button id="v38XrayReportBtn" class="v32-btn buy">🚔 Emniyete Teslim (+${xr.def.bounty.toLocaleString("tr-TR")}₺ &amp; +Oy)</button>
                  <button id="v38XrayBribeBtn" class="v32-btn gold">🤫 Rüşveti Al (+${xr.def.bribe.toLocaleString("tr-TR")}₺ • Riskli)</button>
                </div>
              `
              : `<button id="v38XrayPassBtn" class="v32-btn muni" style="width:100%;">✅ Temiz Onayı Ver &amp; Tırı Geçir</button>`
          }
        </div>
      `;

      body.querySelectorAll(".v38-xray-zone-btn").forEach((btn) => {
        btn.addEventListener("click", () => scanXrayZone(Number(btn.dataset.zidx), data, helpers));
      });
      const repBtn = document.getElementById("v38XrayReportBtn");
      if (repBtn) repBtn.addEventListener("click", () => resolveXrayDecision("report", data, helpers));
      const brbBtn = document.getElementById("v38XrayBribeBtn");
      if (brbBtn) brbBtn.addEventListener("click", () => resolveXrayDecision("bribe", data, helpers));
      const passBtn = document.getElementById("v38XrayPassBtn");
      if (passBtn) passBtn.addEventListener("click", () => resolveXrayDecision("pass", data, helpers));
      const nxtBtn = document.getElementById("v38NextXrayBtn");
      if (nxtBtn) {
        nxtBtn.addEventListener("click", () => {
          startNewXrayCase();
          renderArenaModal(data, helpers);
        });
      }
      return;
    }

    if (arenaMode === "penalty") {
      if (!activePenalty) startNewPenaltyMatch();
      const p = activePenalty;
      if (titleEl) titleEl.textContent = "⚽ 90+4 Canlı Penaltı Şutu";
      if (badgeEl) badgeEl.textContent = `Atış ${p.round}/${p.maxRounds} • Gol: ${p.goals}`;
      const pPct = Math.round(p.powerNeedle * 100);

      body.innerHTML = `
        <div class="rep-section" style="border-color:#22c55e; margin-bottom:10px;">
          <div style="background:linear-gradient(180deg,#064e3b,#090d1a); border:3px solid #f8fafc; border-bottom-color:#4ade80; border-radius:12px; padding:10px; margin-bottom:8px;">
            <div style="text-align:center; font-size:11.5px; font-weight:900; color:#86efac; margin-bottom:8px;">🥅 KALEYİ HEDEFLE &amp; KÖŞEYE VUR!</div>
            <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px; margin-bottom:6px;">
              <button class="sal-btn v38-pen-corner" data-cidx="0" ${p.finished ? "disabled" : ""}>↖ Sol 90</button>
              <button class="sal-btn v38-pen-corner" data-cidx="2" ${p.finished ? "disabled" : ""}>⬆️ Panenka</button>
              <button class="sal-btn v38-pen-corner" data-cidx="3" ${p.finished ? "disabled" : ""}>↗ Sağ 90</button>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
              <button class="sal-btn v38-pen-corner" data-cidx="1" ${p.finished ? "disabled" : ""}>↙ Sol Alt Köşe</button>
              <button class="sal-btn v38-pen-corner" data-cidx="4" ${p.finished ? "disabled" : ""}>↘ Sağ Alt Köşe</button>
            </div>
          </div>

          <div style="margin-bottom:8px;">
            <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:800; color:#fde047; margin-bottom:4px;">
              <span>⚡ Şut Gücü &amp; Falso İbresi</span>
              <span>Yeşil Bölge = Doksandan Gol!</span>
            </div>
            <div style="position:relative; height:13px; background:#1e293b; border-radius:999px; overflow:hidden;">
              <div style="position:absolute; left:32%; width:42%; top:0; bottom:0; background:rgba(34,197,94,0.5);"></div>
              <div id="v38PenaltyCursor" style="position:absolute; left:${pPct}%; top:0; bottom:0; width:9px; background:#facc15; border-radius:4px;"></div>
            </div>
          </div>

          <div style="background:#090d1a; border:1px solid #334155; border-radius:9px; padding:8px; font-size:12px; color:#f8fafc; font-weight:800;">
            ${p.lastLog}
          </div>
          ${p.finished ? `<button id="v38RestartPenBtn" class="v32-btn gold" style="margin-top:8px; width:100%;">⚽ Yeni Penaltı Serisine Çık ➔</button>` : ""}
        </div>
      `;

      body.querySelectorAll(".v38-pen-corner").forEach((btn) => {
        btn.addEventListener("click", () => shootPenaltyCorner(Number(btn.dataset.cidx), data, helpers));
      });
      const rPen = document.getElementById("v38RestartPenBtn");
      if (rPen) {
        rPen.addEventListener("click", () => {
          startNewPenaltyMatch();
          renderArenaModal(data, helpers);
        });
      }
      return;
    }

    // USTABAŞI ZAMANLAMA KOMBOSU (arenaMode === "skillbar")
    if (!activeSkillBar) startNewSkillCombo();
    const sb = activeSkillBar;
    if (titleEl) titleEl.textContent = "⚡ Ustabaşı Hızlı Servis Kombosu";
    if (badgeEl) badgeEl.textContent = `Kombo ${sb.hits}/${sb.targetHits}`;
    const curPct = Math.round(sb.cursor * 100);
    const zsPct = Math.round(sb.zoneStart * 100);
    const zwPct = Math.round((sb.zoneEnd - sb.zoneStart) * 100);

    body.innerHTML = `
      <div class="rep-section" style="border-color:#f59e0b;">
        <p style="font-size:12px; color:#e2e8f0; margin-bottom:8px;">${sb.lastMsg}</p>
        <div style="position:relative; height:22px; background:#090d1a; border:2px solid #475569; border-radius:999px; overflow:hidden; margin-bottom:10px;">
          <div style="position:absolute; left:${zsPct}%; width:${zwPct}%; top:0; bottom:0; background:linear-gradient(90deg,#16a34a,#4ade80);"></div>
          <div id="v38SkillCursor" style="position:absolute; left:${curPct}%; top:0; bottom:0; width:10px; background:#fde047; box-shadow:0 0 10px #fde047;"></div>
        </div>
        ${
          !sb.finished
            ? `<button id="v38HitSkillBtn" class="v32-btn gold" style="width:100%; padding:12px; font-size:14px;">🔧 USTA DOKUNUŞU YAP! (${sb.attemptsLeft} Hak)</button>`
            : `<button id="v38RestartSkillBtn" class="v32-btn buy" style="width:100%;">⚡ Yeni Ustabaşı Serisi Başlat ➔</button>`
        }
      </div>
    `;
    const hBtn = document.getElementById("v38HitSkillBtn");
    if (hBtn) hBtn.addEventListener("click", () => hitSkillComboBar(data, helpers));
    const rsBtn = document.getElementById("v38RestartSkillBtn");
    if (rsBtn) {
      rsBtn.addEventListener("click", () => {
        startNewSkillCombo();
        renderArenaModal(data, helpers);
      });
    }
  }

  // =========================================================================
  // 5) ⚖️ BELEDİYE MECLİSİ OYLAMASI & İMAR / KAT İZNİ SEKMESİ
  // =========================================================================
  function initCouncilSession(billKey, data) {
    const bill = IMAR_BILLS.find((b) => b.key === billKey) || IMAR_BILLS[0];
    const isMayor = !!(data.empire && data.empire.v28 && data.empire.v28.mayor && data.empire.v28.mayor.elected);
    const seats = {};
    COUNCIL_SEATS.forEach((s, idx) => {
      let stance = s.bias - bill.difficulty + (isMayor && idx % 2 === 0 ? 1 : 0);
      seats[s.key] = stance >= 1 ? 1 : stance <= -1 ? -1 : 0;
    });
    councilSession = { billKey: bill.key, seats, lobbied: {}, lastVoteMsg: "" };
  }

  function renderCouncilTabInto(body, data, helpers, refreshCb) {
    const v38 = ensureV38(data);
    const R29 = window.RealCityV29;
    const isMayor = !!(data.empire && data.empire.v28 && data.empire.v28.mayor && data.empire.v28.mayor.elected);

    const activeBill =
      IMAR_BILLS.find((b) => !v38.passedBills[b.key] && (!councilSession || councilSession.billKey === b.key)) ||
      IMAR_BILLS.find((b) => !v38.passedBills[b.key]) ||
      IMAR_BILLS[0];

    if (!councilSession || councilSession.billKey !== activeBill.key) {
      initCouncilSession(activeBill.key, data);
    }

    let yesCount = 0;
    const seatCards = COUNCIL_SEATS.map((s) => {
      const st = councilSession.seats[s.key];
      if (st > 0) yesCount += 1;
      const badge = st > 0 ? "🟩 EVET" : st === 0 ? "🟨 KARARSIZ" : "🟥 RET";
      const col = st > 0 ? "#4ade80" : st === 0 ? "#fde047" : "#fca5a5";
      return `
        <div style="background:#0f172a; border:1.5px solid ${col}; border-radius:10px; padding:6px 8px; display:flex; justify-content:space-between; align-items:center; font-size:11px;">
          <span>${s.emoji} <strong>${s.name}</strong></span>
          <strong style="color:${col};">${badge}</strong>
        </div>
      `;
    }).join("");

    const billSelector = IMAR_BILLS.map((b) => {
      const passed = !!v38.passedBills[b.key];
      const sel = councilSession.billKey === b.key;
      return `
        <button class="sal-btn v38-select-bill-btn ${sel ? "active" : ""}" data-bkey="${b.key}" style="font-size:11px; padding:6px 8px; text-align:left;">
          ${b.emoji} ${b.title} ${passed ? "✅ (YASALAŞTI)" : ""}
        </button>
      `;
    }).join("");

    const alreadyPassed = !!v38.passedBills[activeBill.key];

    body.innerHTML = `
      <div class="rep-section" style="border-color:#c084fc; margin-bottom:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <strong style="font-size:13.5px; color:#e9d5ff;">⚖️ BELEDİYE MECLİSİ &amp; İMAR KOMİSYONU</strong>
          <span class="shift-pill" style="color:${yesCount >= 4 ? "#4ade80" : "#fde047"};">Evet: ${yesCount}/7</span>
        </div>
        <p style="font-size:11.5px; color:#cbd5e1; margin-bottom:8px;">
          Şehirde <strong>12 kat yüksek imar izni</strong>, <strong>serbest liman</strong> ve <strong>OSB gece vardiyası</strong> çıkarmak için 7 meclis üyesinden en az <strong>4 EVET</strong> oyu almalısın!
        </p>
        <div style="display:grid; gap:5px; margin-bottom:9px;">${billSelector}</div>

        <div style="background:#090d1a; border:1.5px solid #facc15; border-radius:11px; padding:9px; margin-bottom:9px;">
          <div style="font-size:13px; font-weight:900; color:#fde047;">${activeBill.emoji} ${activeBill.title}</div>
          <div style="font-size:11.5px; color:#4ade80; font-weight:800; margin:3px 0;">${activeBill.gain}</div>
          <p style="font-size:11px; color:#94a3b8;">${activeBill.desc}</p>
        </div>

        <div style="display:grid; gap:5px; margin-bottom:9px;">${seatCards}</div>

        ${
          councilSession.lastVoteMsg
            ? `<div style="background:rgba(30,58,138,0.4); border:1px solid #38bdf8; border-radius:9px; padding:7px; font-size:11.5px; color:#bae6fd; margin-bottom:8px;">${councilSession.lastVoteMsg}</div>`
            : ""
        }

        ${
          alreadyPassed
            ? `<div class="v32-alert-strip info"><span>✅ Bu imar yasası Meclis'ten geçti ve tüm şehirde kalıcı olarak yürürlükte!</span></div>`
            : `
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:7px;">
                <button id="v38LobbyReportBtn" class="sal-btn" ${councilSession.lobbied.report ? "disabled" : ""}>
                  📊 Teknik Rapor Sun (${councilSession.lobbied.report ? "Sunuldu ✓" : "Ücretsiz • İtibar"})
                </button>
                <button id="v38LobbyParkBtn" class="sal-btn" style="border-color:#22c55e; color:#86efac;" ${councilSession.lobbied.park ? "disabled" : ""}>
                  🌳 Mahalle Tavizi Ver (${councilSession.lobbied.park ? "Verildi ✓" : "14.000 ₺"})
                </button>
              </div>
              <button id="v38CallCouncilVoteBtn" class="v32-btn ${yesCount >= 4 ? "gold" : "muni"}" style="width:100%;">
                🔔 Meclis Oylamasını Başlat (${yesCount}/7 Evet — Salt Çoğunluk: 4)
              </button>
            `
        }
      </div>
    `;

    body.querySelectorAll(".v38-select-bill-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        initCouncilSession(btn.dataset.bkey, data);
        refreshCb();
      });
    });

    const repBtn = body.querySelector("#v38LobbyReportBtn");
    if (repBtn && !councilSession.lobbied.report) {
      repBtn.addEventListener("click", () => {
        councilSession.lobbied.report = true;
        const flipCount = (data.reputation || 50) >= 70 ? 2 : 1;
        let flipped = 0;
        COUNCIL_SEATS.forEach((s) => {
          if (flipped < flipCount && councilSession.seats[s.key] <= 0) {
            councilSession.seats[s.key] = 1;
            flipped += 1;
          }
        });
        councilSession.lastVoteMsg = `📊 Fizibilite raporu sunuldu: ${flipped} meclis üyesi EVET yönüne ikna oldu!`;
        if (helpers && helpers.sfx) helpers.sfx.tap();
        refreshCb();
      });
    }

    const parkBtn = body.querySelector("#v38LobbyParkBtn");
    if (parkBtn && !councilSession.lobbied.park) {
      parkBtn.addEventListener("click", () => {
        const payFn =
          isMayor && R29 && R29.payFromMunicipalBudget
            ? (c, l, cb) => R29.payFromMunicipalBudget(c, l, data, helpers, cb)
            : helpers.payForBusiness;
        payFn(14000, "Meclis Mahalle Yeşil Alan & Sosyal Tesis Tavizi", () => {
          councilSession.lobbied.park = true;
          let flipped = 0;
          COUNCIL_SEATS.forEach((s) => {
            if (flipped < 2 && councilSession.seats[s.key] < 1) {
              councilSession.seats[s.key] = 1;
              flipped += 1;
            }
          });
          councilSession.lastVoteMsg = `🌳 Mahallelere sosyal tesis sözü verildi: +${flipped} üye EVET dedi!`;
          if (helpers && helpers.sfx) helpers.sfx.perfectHit();
          refreshCb();
        });
      });
    }

    const voteBtn = body.querySelector("#v38CallCouncilVoteBtn");
    if (voteBtn && !alreadyPassed) {
      voteBtn.addEventListener("click", () => {
        if (yesCount >= 4) {
          v38.passedBills[activeBill.key] = true;
          if (activeBill.key === "eco_boztepe" && data.empire && data.empire.v29) {
            data.empire.v29.publicSupport = Math.min(96, (data.empire.v29.publicSupport || 14) + 8);
          }
          councilSession.lastVoteMsg = `🎉 KABUL EDİLDİ (${yesCount}/7 EVET)! "${activeBill.title}" resmen yürürlüğe girdi!`;
          addTrauma(0.5);
          if (helpers && helpers.sfx && helpers.sfx.stadiumGoal) helpers.sfx.stadiumGoal();
          if (window.LivingCityV37) {
            window.LivingCityV37.pushBreakingNews(
              data,
              "MECLİS KARARI!",
              `Belediye Meclisi ${yesCount}/7 oyla "${activeBill.title}" kararını onayladı!`,
              true
            );
          }
          if (helpers && helpers.saveGame) helpers.saveGame();
          if (helpers && helpers.updateHUD) helpers.updateHUD();
        } else {
          councilSession.lastVoteMsg = `❌ Oylama ${yesCount}/7'de kaldı! Önce Rapor veya Mahalle Tavizi ile üyeleri ikna et.`;
          if (helpers && helpers.sfx) helpers.sfx.burnFail();
        }
        refreshCb();
      });
    }
  }

  // =========================================================================
  // ANA 60 FPS DÜNYA & MİNİ-OYUN GÜNCELLEMESİ
  // =========================================================================
  function updateV38(dt, data, helpers) {
    ensureV38(data);
    if (screenTrauma > 0) {
      screenTrauma = Math.max(0, screenTrauma - dt * 1.4);
    }

    // 1) Balık sürülerinin yenilenmesi
    fishShoals.forEach((sh) => {
      if (!sh.active) {
        sh.respawn -= dt;
        if (sh.respawn <= 0) sh.active = true;
      }
    });

    // 2) 🚤 Tekne ve 🚁 Helikopter Fizik Hareketi
    if (pilotState.mode) {
      if (pilotState.actionCooldown > 0) pilotState.actionCooldown = Math.max(0, pilotState.actionCooldown - dt);
      pilotState.rotorPhase += dt * 24;

      const input = window.MechanicsV23 && window.MechanicsV23.getDriveInputState
        ? window.MechanicsV23.getDriveInputState()
        : { up: false, down: false, left: false, right: false };

      const maxSpd = pilotState.mode === "heli" ? 82 : 34;
      if (input.up) pilotState.speed = Math.min(maxSpd, pilotState.speed + (pilotState.mode === "heli" ? 95 : 42) * dt);
      else if (input.down) pilotState.speed = Math.max(-maxSpd * 0.45, pilotState.speed - 55 * dt);
      else pilotState.speed *= Math.pow(0.22, dt);

      const turnRate = pilotState.mode === "heli" ? 2.1 : 1.75;
      if (input.left) {
        pilotState.angle -= turnRate * dt;
        pilotState.bankRoll = Math.min(0.28, pilotState.bankRoll + 1.5 * dt);
      } else if (input.right) {
        pilotState.angle += turnRate * dt;
        pilotState.bankRoll = Math.max(-0.28, pilotState.bankRoll - 1.5 * dt);
      } else {
        pilotState.bankRoll *= Math.pow(0.08, dt);
      }

      pilotState.wx += Math.sin(pilotState.angle) * pilotState.speed * dt;
      pilotState.wz -= Math.cos(pilotState.angle) * pilotState.speed * dt;

      if (pilotState.mode === "boat") {
        // Karadeniz açık su koridorunda kal (kıyıya ve iskeleye çıkmasın!)
        pilotState.wx = Math.max(-230, Math.min(230, pilotState.wx));
        pilotState.wz = Math.max(94, Math.min(156, pilotState.wz));
        if (Math.abs(pilotState.wx) < 48 && pilotState.wz < 116) {
          pilotState.wz = 116;
        }
      } else {
        // Helikopter tüm 11 ilçenin üstünde özgürce uçar!
        pilotState.wx = Math.max(-375, Math.min(375, pilotState.wx));
        pilotState.wz = Math.max(-395, Math.min(148, pilotState.wz));
      }

      if (Math.abs(pilotState.speed) > 0.4 && window.Engine3D && window.Engine3D.followWorldPos) {
        window.Engine3D.followWorldPos(pilotState.wx, pilotState.wz);
      }
    }

    // 3) Arena Modalı Açıksa Canlı İbreler ve Açık Artırma Rakipleri
    if (arenaMode === "auction" && activeAuction && !activeAuction.finished) {
      const a = activeAuction;
      a.timeLeft -= dt;
      a.bargainNeedle += a.bargainDir * dt * 1.15;
      if (a.bargainNeedle >= 0.96) { a.bargainNeedle = 0.96; a.bargainDir = -1; }
      if (a.bargainNeedle <= 0.04) { a.bargainNeedle = 0.04; a.bargainDir = 1; }

      const curEl = document.getElementById("v38BargainCursor");
      if (curEl) curEl.style.left = `${Math.round(a.bargainNeedle * 100)}%`;

      a.rivalTimer -= dt;
      if (a.rivalTimer <= 0 && a.timeLeft > 0.35) {
        a.rivalTimer = 1.4 + Math.random() * 1.3;
        const nextRivalBid = a.currentBid + a.lot.step;
        const activeRivals = a.rivals.filter((rv) => !rv.folded && rv.maxBudget >= nextRivalBid);
        if (activeRivals.length > 0 && (!a.highestIsPlayer || Math.random() < 0.72)) {
          const chosen = activeRivals[Math.floor(Math.random() * activeRivals.length)];
          if (a.highestBidder !== `${chosen.name} (${chosen.firm})`) {
            a.currentBid = nextRivalBid;
            a.highestBidder = `${chosen.name} (${chosen.firm})`;
            a.highestIsPlayer = false;
            a.timeLeft = Math.max(a.timeLeft, 4.6);
            a.log = `🔥 ${chosen.name} el kaldırdı: ${a.currentBid.toLocaleString("tr-TR")} ₺!`;
            if (helpers && helpers.sfx) helpers.sfx.tap();
            renderArenaModal(data, helpers);
          }
        }
      }

      uiTickAccum += dt;
      if (uiTickAccum >= 0.2) {
        uiTickAccum = 0;
        const clk = document.getElementById("v38AucClockPill");
        if (clk) clk.textContent = `${Math.max(0, a.timeLeft).toFixed(1)}sn`;
        const snipeBtn = document.getElementById("v38BidSnipeBtn");
        if (snipeBtn && a.timeLeft <= 3.2 && snipeBtn.disabled) {
          snipeBtn.disabled = false;
        }
      }

      if (a.timeLeft <= 0) {
        finalizeAuction(data, helpers);
      }
    } else if (arenaMode === "penalty" && activePenalty && !activePenalty.finished) {
      activePenalty.powerNeedle += activePenalty.powerDir * dt * 1.35;
      if (activePenalty.powerNeedle >= 0.95) { activePenalty.powerNeedle = 0.95; activePenalty.powerDir = -1; }
      if (activePenalty.powerNeedle <= 0.05) { activePenalty.powerNeedle = 0.05; activePenalty.powerDir = 1; }
      const pCur = document.getElementById("v38PenaltyCursor");
      if (pCur) pCur.style.left = `${Math.round(activePenalty.powerNeedle * 100)}%`;
    } else if (arenaMode === "skillbar" && activeSkillBar && !activeSkillBar.finished) {
      activeSkillBar.cursor += activeSkillBar.dir * activeSkillBar.speed * dt;
      if (activeSkillBar.cursor >= 0.96) { activeSkillBar.cursor = 0.96; activeSkillBar.dir = -1; }
      if (activeSkillBar.cursor <= 0.04) { activeSkillBar.cursor = 0.04; activeSkillBar.dir = 1; }
      const sCur = document.getElementById("v38SkillCursor");
      if (sCur) sCur.style.left = `${Math.round(activeSkillBar.cursor * 100)}%`;
    }
  }

  function get3DRenderState(data) {
    ensureV38(data);
    return {
      pilotState,
      fishShoals,
      screenTrauma
    };
  }

  return {
    COUNCIL_SEATS,
    IMAR_BILLS,
    AUCTION_LOTS,
    XRAY_ZONES,
    createDefaultV38,
    mergeV38,
    ensureV38,
    getHighriseIncomeMult,
    getFreePortExportMult,
    getOsbNightShiftBonusTons,
    cyclePilotMode,
    startPilotMode,
    stopPilotMode,
    isPiloting: () => !!pilotState.mode,
    getPilotMode: () => pilotState.mode,
    triggerPilotAction,
    openArenaModal,
    closeArenaModal,
    startNewAuction,
    playerBidAuction,
    finalizeAuction,
    getActiveAuction: () => activeAuction,
    startNewXrayCase,
    scanXrayZone,
    resolveXrayDecision,
    getActiveXray: () => activeXray,
    startNewPenaltyMatch,
    shootPenaltyCorner,
    getActivePenalty: () => activePenalty,
    startNewSkillCombo,
    hitSkillComboBar,
    getActiveSkillBar: () => activeSkillBar,
    initCouncilSession,
    renderCouncilTabInto,
    renderArenaModal,
    updateV38,
    get3DRenderState
  };
})();
