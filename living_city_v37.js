// Şehir Patronu v37.0 — Yaşayan 3B Şehir Paket Sistemi:
// 1) 🗳️ 60 Günlük Belediye Seçim Dönemi, 3B Seçim Otobüsü & Mahalle/İlçe Renkli Oy Haritası
// 2) 🚨 Harita Üstü Canlı 3B Şehir Olayları (Kaza, Yangın, Fırtına Teknesi, Fındık & Yayla Şenliği)
// 3) 🥜 Karadeniz Ürün & İhracat Borsası (Fındık, Çay, Balık — Üret, Depola, Zirve Kurla Gemiyle İhraç Et!)
// 4) 🚪 3B İç Mekan Görünümü (Belediye Makam Odası, Kuzey Malikanesi Salonu, 3B Oto Galeri)
// 5) 📻 4 Kanallı Şehir/Araç Radyosu & 📺 Karadeniz Ana Haber Son Dakika Bülteni

window.LivingCityV37 = (function () {
  const ELECTION_PERIOD_DAYS = 60; // Kullanıcının seçimi: Her 60 günde bir seçim!

  // 1) MERKEZ İLÇENİN 6 MAHALLESİ (Renkli Oy Haritası & Seçim Otobüsü Rotaları)
  const NEIGHBORHOODS = [
    { key: "istasyon", emoji: "⛽", name: "İstasyon & Otoyol Mah.", wx: -20, wz: 22, baseShift: 6 },
    { key: "carsi", emoji: "🏪", name: "Merkez Çarşı & Meydan", wx: 36, wz: 12, baseShift: 2 },
    { key: "sahil", emoji: "⚓", name: "Sahil & Liman Kordonu", wx: 18, wz: 72, baseShift: 0 },
    { key: "boztepe", emoji: "🏔️", name: "Boztepe & Yamaç Evleri", wx: 0, wz: -96, baseShift: -4 },
    { key: "osb", emoji: "🏭", name: "Organize Sanayi Yakası", wx: 112, wz: -34, baseShift: -2 },
    { key: "kampus", emoji: "🎓", name: "Üniversite & Kampüs Mah.", wx: -112, wz: -34, baseShift: -5 }
  ];

  // 2) HARİTA ÜSTÜ CANLI 3B ŞEHİR OLAYLARI HAVUZU
  const MAP_EVENT_DEFS = [
    {
      kind: "crash",
      emoji: "💥",
      title: "Bulvar Kavşağında Zincirleme Kaza!",
      shortLabel: "🚨 KAZA! Dokun & Kurtar",
      actionBtn: "🚜 Çekici & 112 Sevk Et (Ücretsiz)",
      cost: 0,
      reward: 6800,
      supportGain: 3,
      repGain: 4,
      secGain: 2,
      wx: -56,
      wz: 10.5,
      news: "Bulvar kavşağındaki zincirleme kaza patronun acil çekici ve 112 ekipleriyle dakikalar içinde açıldı!"
    },
    {
      kind: "fire",
      emoji: "🔥",
      title: "Yamaç Mahallesinde Çatı Yangını!",
      shortLabel: "🔥 YANGIN! İtfaiye Gönder",
      actionBtn: "🚒 İtfaiye Ekibi Yönlendir (Ücretsiz)",
      cost: 0,
      reward: 8400,
      supportGain: 4,
      repGain: 5,
      secGain: 4,
      wx: 84,
      wz: -46,
      news: "Yamaç mahallesinde çıkan yangın büyümeden söndürüldü; mahalle halkı büyük teşekkür iletti!"
    },
    {
      kind: "storm",
      emoji: "⛈️",
      title: "Fırtınada Sürüklenen Balıkçı Teknesi!",
      shortLabel: "⛈️ DENİZDE ACİL! Kurtar",
      actionBtn: "⚓ Römorkör Gönder & Kurtar",
      cost: 0,
      reward: 9600,
      bonusCommodity: { key: "fish", tons: 10 },
      supportGain: 4,
      repGain: 5,
      secGain: 2,
      wx: -42,
      wz: 112,
      news: "Karadeniz açıklarında fırtınaya yakalanan balıkçı teknesi sağ salim limana çekildi!"
    },
    {
      kind: "festival",
      emoji: "🥜",
      title: "Geleneksel Fındık & Yayla Hasat Şenliği!",
      shortLabel: "🎪 HASAT ŞENLİĞİ! Katıl",
      actionBtn: "🎉 Şenliğe Sponsor Ol • 2.500 ₺",
      cost: 2500,
      reward: 11500,
      bonusCommodity: { key: "hazelnut", tons: 14 },
      supportGain: 5,
      repGain: 4,
      secGain: 0,
      wx: 56,
      wz: 24,
      news: "Meydanda düzenlenen Fındık ve Yayla Hasat Şenliği binlerce vatandaşı bir araya getirdi!"
    }
  ];

  // 3) KARADENİZ ÜRÜN & İHRACAT BORSASI TANIMLARI
  const COMMODITIES = [
    {
      key: "hazelnut",
      emoji: "🥜",
      name: "Ordu-Fatsa İç Fındığı",
      unit: "Ton",
      basePrice: 3400,
      minPrice: 2300,
      maxPrice: 5400,
      buyDiscount: 0.88,
      desc: "Çiftlik, Fındık Fabrikası ve Tarım İlçesinden otomatik üretilir; dünya kuru yükselince gemiyle ihraç edilir."
    },
    {
      key: "tea",
      emoji: "🍵",
      name: "Karadeniz Kuru Çayı",
      unit: "Ton",
      basePrice: 2100,
      minPrice: 1450,
      maxPrice: 3400,
      buyDiscount: 0.88,
      desc: "Tarım Çiftliği, Gıda Üssü ve Çay Fabrikasından depoya akar; ihracatta düzenli döviz kazandırır."
    },
    {
      key: "fish",
      emoji: "🐟",
      name: "Şoklanmış Karadeniz Balığı",
      unit: "Ton",
      basePrice: 2750,
      minPrice: 1850,
      maxPrice: 4500,
      buyDiscount: 0.88,
      desc: "Balıkçı Tekneleri, Mezathane ve Tersane İlçesinden soğuk hava deposuna otomatik girer."
    }
  ];

  const WAREHOUSE_LEVELS = [
    { lvl: 1, cap: 60, cost: 0, title: "Başlangıç Gümrük Deposu (60 Ton)" },
    { lvl: 2, cap: 150, cost: 24000, title: "Çelik Silo & Soğuk Hava (150 Ton)" },
    { lvl: 3, cap: 320, cost: 58000, title: "Bölgesel İhracat Antreposu (320 Ton)" },
    { lvl: 4, cap: 600, cost: 125000, title: "Uluslararası Serbest Bölge Üssü (600 Ton)" }
  ];

  // 4) 3B İÇ MEKAN ÖZELLEŞTİRME SEÇENEKLERİ
  const INTERIOR_THEMES = {
    mayorDesk: [
      { key: "walnut", label: "🪵 Klasik Ceviz Makam", deskCol: "#5c2d16", trimCol: "#d97706", cost: 0 },
      { key: "marble", label: "🤍 Beyaz Mermer & Altın", deskCol: "#f1f5f9", trimCol: "#facc15", cost: 12000 },
      { key: "imperial", label: "👑 Cumhurbaşkanlığı Bordo", deskCol: "#450a0a", trimCol: "#fde047", cost: 28000 }
    ],
    mayorCarpet: [
      { key: "crimson", label: "🟥 Saray Bordosu Halı", col: "#881337" },
      { key: "turquoise", label: "🟦 Karadeniz Turkuazı", col: "#0f766e" },
      { key: "emerald", label: "🟩 Zümrüt Yeşili", col: "#14532d" }
    ],
    mansionStyle: [
      { key: "modern", label: "✨ Modern Deniz Villa", wallCol: "#e2e8f0", sofaCol: "#1e3a8a" },
      { key: "warm", label: "🔥 Şömineli Dağ Köşkü", wallCol: "#fef3c7", sofaCol: "#7c2d12" },
      { key: "royal", label: "👑 Altın Penthouse", wallCol: "#1e293b", sofaCol: "#b45309" }
    ]
  };

  // Canlı Çalışma Zamanı Değişkenleri (60 FPS)
  let activeMapEvent = null; // { id, kind, emoji, title, shortLabel, actionBtn, cost, reward, wx, wz, timeLeft, resolvingTimer, ... }
  let campaignBus = null; // { wx, wz, dir, targetKey, timer }
  let activeInterior = null; // null | "mayor_office" | "mansion_lounge" | "car_showroom"
  let breakingNews = null; // { title, body, badge, timer }
  let mapEventCooldown = 26;
  let prodTickTimer = 0;
  let priceTickTimer = 14;
  let ambienceTickTimer = 8;

  function createDefaultV37() {
    const nbVotes = {};
    NEIGHBORHOODS.forEach((n) => {
      nbVotes[n.key] = Math.max(8, Math.min(92, 18 + n.baseShift));
    });
    const stocks = {};
    const prices = {};
    const trends = {};
    COMMODITIES.forEach((c) => {
      stocks[c.key] = c.key === "hazelnut" ? 6 : c.key === "tea" ? 4 : 3;
      prices[c.key] = c.basePrice;
      trends[c.key] = "normal"; // "low" | "normal" | "boom"
    });
    return {
      electionPeriod: ELECTION_PERIOD_DAYS,
      lastElectionDay: 0,
      termsWon: 0,
      campaignRalliesDone: 0,
      nbBoosts: { istasyon: 0, carsi: 0, sahil: 0, boztepe: 0, osb: 0, kampus: 0 },
      nbVotes,
      eventsResolved: 0,
      warehouseLvl: 1,
      commodities: stocks,
      commodityPrices: prices,
      commodityTrends: trends,
      totalExportsValue: 0,
      shipmentsExported: 0,
      interior: {
        mayorDesk: "walnut",
        mayorCarpet: "crimson",
        unlockedDesks: { walnut: true },
        mansionStyle: "modern"
      },
      radioChannel: "off", // "off" | "karadeniz" | "pop" | "news"
      newsHistory: [
        { day: 1, tag: "ŞEHİR GÜNDEMİ", text: "Karadeniz sahil kentimizde yeni ticaret ve 60 günlük yerel seçim dönemi başladı!" }
      ]
    };
  }

  function mergeV37(saved) {
    const def = createDefaultV37();
    if (!saved) return def;
    const out = Object.assign({}, def, saved);
    out.electionPeriod = ELECTION_PERIOD_DAYS;
    out.nbBoosts = Object.assign({}, def.nbBoosts, saved.nbBoosts || {});
    out.nbVotes = Object.assign({}, def.nbVotes, saved.nbVotes || {});
    out.commodities = Object.assign({}, def.commodities, saved.commodities || {});
    out.commodityPrices = Object.assign({}, def.commodityPrices, saved.commodityPrices || {});
    out.commodityTrends = Object.assign({}, def.commodityTrends, saved.commodityTrends || {});
    out.interior = Object.assign({}, def.interior, saved.interior || {});
    out.interior.unlockedDesks = Object.assign({ walnut: true }, (saved.interior && saved.interior.unlockedDesks) || {});
    if (!Array.isArray(out.newsHistory) || out.newsHistory.length === 0) {
      out.newsHistory = def.newsHistory;
    }
    return out;
  }

  function ensureV37(data) {
    if (!data.empire) data.empire = {};
    if (!data.empire.v37) data.empire.v37 = createDefaultV37();
    return data.empire.v37;
  }

  // =========================================================================
  // 📺 ŞEHİR ANA HABER SON DAKİKA SİSTEMİ
  // =========================================================================
  function pushBreakingNews(data, tag, text, showBanner = true) {
    const v37 = ensureV37(data);
    const entry = { day: data.dayNumber || 1, tag: tag || "SON DAKİKA", text };
    v37.newsHistory.unshift(entry);
    if (v37.newsHistory.length > 12) v37.newsHistory.pop();

    if (showBanner) {
      breakingNews = { tag: entry.tag, text: entry.text, timer: 6.5 };
      syncNewsBannerDOM();
      if (window.sfx && window.sfx.newsChime) window.sfx.newsChime();
    }
  }

  function dismissBreakingNews() {
    breakingNews = null;
    syncNewsBannerDOM();
  }

  function syncNewsBannerDOM() {
    const el = document.getElementById("cityNewsTickerBar");
    if (!el) return;
    if (!breakingNews) {
      el.classList.add("hidden");
      return;
    }
    el.classList.remove("hidden");
    el.innerHTML = `
      <span class="news37-badge">📺 ${breakingNews.tag}</span>
      <span class="news37-txt">${breakingNews.text}</span>
      <span class="news37-close">✕</span>
    `;
  }

  // =========================================================================
  // 🗳️ 60 GÜNLÜK BELEDİYE SEÇİM TAKVİMİ & MAHALLE OY HARİTASI HESABI
  // =========================================================================
  function getElectionSchedule(data) {
    const v37 = ensureV37(data);
    const day = Math.max(1, data.dayNumber || 1);
    const rem = day % ELECTION_PERIOD_DAYS;
    const daysLeft = rem === 0 ? 0 : ELECTION_PERIOD_DAYS - rem;
    const nextElectionDay = rem === 0 ? day : day + daysLeft;
    const isCampaignWindow = daysLeft <= 6 || rem === 0;
    const mainCityDone = !!(window.ExtraLandsSystem && window.ExtraLandsSystem.getMainCityCompletion(data).completed);

    return {
      periodDays: ELECTION_PERIOD_DAYS,
      currentDay: day,
      nextElectionDay,
      daysLeft,
      isElectionDay: rem === 0,
      isCampaignWindow,
      canTriggerBallotNow: rem === 0 || daysLeft <= 6 || day >= ELECTION_PERIOD_DAYS || mainCityDone,
      termsWon: v37.termsWon || 0
    };
  }

  function syncNeighborhoodVotes(data) {
    const v37 = ensureV37(data);
    const R29 = window.RealCityV29;
    const v29 = R29 ? R29.ensureV29(data) : { publicSupport: 14 };
    const baseSup = Math.max(5, Math.min(96, Math.round(v29.publicSupport || 14)));

    let sum = 0;
    NEIGHBORHOODS.forEach((n) => {
      const boost = (v37.nbBoosts && v37.nbBoosts[n.key]) || 0;
      let localBonus = n.baseShift + boost;
      if (n.key === "istasyon" && (data.pumpsUnlocked || 1) >= 4) localBonus += 5;
      if (n.key === "carsi" && v29.bazaarShops && Object.values(v29.bazaarShops).some(Boolean)) localBonus += 4;
      if (n.key === "sahil" && v29.beachClub && v29.beachClub.unlocked) localBonus += 5;
      if (n.key === "boztepe" && v29.municipal && v29.municipal.cableCarUnlocked) localBonus += 7;
      if (n.key === "osb" && v29.osbChain && Object.values(v29.osbChain).some(Boolean)) localBonus += 6;
      if (n.key === "kampus" && v29.studentLife && v29.studentLife.dormBlocks > 0) localBonus += 6;

      const v = Math.max(6, Math.min(97, Math.round(baseSup + localBonus)));
      v37.nbVotes[n.key] = v;
      sum += v;
    });
    return Math.round(sum / NEIGHBORHOODS.length);
  }

  function sendCampaignBusToNeighborhood(nbKey, data, helpers, onDone) {
    const v37 = ensureV37(data);
    const R29 = window.RealCityV29;
    const v29 = R29 ? R29.ensureV29(data) : null;
    const nb = NEIGHBORHOODS.find((x) => x.key === nbKey) || NEIGHBORHOODS[0];
    const cost = 4800;

    helpers.payForBusiness(cost, `${nb.name} Seçim Otobüsü & Miting`, () => {
      v37.nbBoosts[nb.key] = Math.min(24, (v37.nbBoosts[nb.key] || 0) + 7);
      v37.campaignRalliesDone = (v37.campaignRalliesDone || 0) + 1;
      if (v29) {
        v29.publicSupport = Math.min(96, (v29.publicSupport || 14) + 3);
      }
      campaignBus = { wx: -185, wz: -61.2, dir: 1, targetKey: nb.key, timer: 24 };
      syncNeighborhoodVotes(data);
      if (helpers.sfx && helpers.sfx.carHorn) helpers.sfx.carHorn();
      if (helpers.showToast) {
        helpers.showToast(`🚌 Seçim Otobüsü ${nb.name} sokaklarında! Mahalle oyu: %${v37.nbVotes[nb.key]}`);
      }
      pushBreakingNews(
        data,
        "SEÇİM MİTİNGİ",
        `Seçim otobüsü ${nb.name} turunda coşkuyla karşılandı; mahalle desteği %${v37.nbVotes[nb.key]}'e yükseldi!`,
        false
      );
      if (helpers.saveGame) helpers.saveGame();
      if (helpers.updateHUD) helpers.updateHUD();
      if (onDone) onDone();
    });
  }

  // Her 60. gün sonunda sandık otomatik kurulur!
  function onDayRollover(data, helpers) {
    const v37 = ensureV37(data);
    const nextDay = (data.dayNumber || 1) + 1;
    const M28 = window.MetropolisV28;
    const R29 = window.RealCityV29;
    if (!M28 || !R29) return;

    const v28 = M28.ensureV28(data);
    const v29 = R29.ensureV29(data);
    syncNeighborhoodVotes(data);

    // Seçime 5 gün kala kampanya otobüsü otomatik sokağa çıkar ve haber geçer
    const remNext = nextDay % ELECTION_PERIOD_DAYS;
    if (remNext === ELECTION_PERIOD_DAYS - 5) {
      campaignBus = { wx: -190, wz: -61.2, dir: 1, targetKey: "carsi", timer: 45 };
      pushBreakingNews(
        data,
        "SEÇİME 5 GÜN KALDI",
        `${nextDay + 5}. Gün yapılacak 60 günlük yerel seçimler için seçim otobüsleri sahaya indi!`,
        true
      );
    }

    // Tam 60, 120, 180... gün tamamlandığında sandık açılır!
    const finishedDay = data.dayNumber || 1;
    if (finishedDay >= ELECTION_PERIOD_DAYS && finishedDay % ELECTION_PERIOD_DAYS === 0 && v37.lastElectionDay !== finishedDay) {
      v37.lastElectionDay = finishedDay;
      const avgVote = syncNeighborhoodVotes(data);
      const metroSt = M28.getMetroMayorStatus(data);

      if (avgVote >= 51) {
        v37.termsWon = (v37.termsWon || 0) + 1;
        if (!v28.mayor.elected) {
          v28.mayor.elected = true;
          v29.municipal.budget = Math.round((v29.municipal.budget || 72000) + 95000);
          pushBreakingNews(
            data,
            "SEÇİM ZAFERİ!",
            `${finishedDay}. Gün sandığından %${avgVote} oyla zaferle çıktın ve Merkez İlçe Belediye Başkanı seçildin!`,
            true
          );
        } else if (!v28.mayor.metroMayorElected && metroSt.unlockedOther >= 3 && metroSt.provSupport >= 51) {
          v28.mayor.metroMayorElected = true;
          v29.municipal.budget = Math.round((v29.municipal.budget || 125000) + 350000);
          pushBreakingNews(
            data,
            "BÜYÜKŞEHİR ZAFERİ!",
            `11 ilçede %${metroSt.provSupport} oy oranıyla Büyükşehir Belediye Başkanlığı koltuğunu kazandın!`,
            true
          );
        } else {
          const grant = v28.mayor.metroMayorElected ? 260000 : 125000;
          v29.municipal.budget = Math.round((v29.municipal.budget || 100000) + grant);
          pushBreakingNews(
            data,
            `${v37.termsWon}. DÖNEM GÜVENOYU`,
            `60 günlük seçim sandığından %${avgVote} oyla yeniden başkan seçildin! (+${grant.toLocaleString("tr-TR")} ₺ Hazine Ödeneği)`,
            true
          );
        }
        if (helpers && helpers.sfx && helpers.sfx.stadiumGoal) helpers.sfx.stadiumGoal();
      } else if (v28.mayor.elected && avgVote < 45) {
        v28.mayor.elected = false;
        v28.mayor.metroMayorElected = false;
        pushBreakingNews(
          data,
          "SANDIK SÜRPRİZİ",
          `Halk desteği %${avgVote}'da kalınca belediye başkanlığı bir sonraki 60 günlük seçime kadar rakibe geçti!`,
          true
        );
      } else {
        pushBreakingNews(
          data,
          "SEÇİM SONUCU",
          `${finishedDay}. Gün seçimi tamamlandı (Oyun: %${avgVote}). Yeni sandık ${finishedDay + ELECTION_PERIOD_DAYS}. günde kurulacak!`,
          true
        );
      }
    }
  }

  function renderElectionAtlasSection(data, helpers, refreshCb) {
    const v37 = ensureV37(data);
    const sched = getElectionSchedule(data);
    const avgVote = syncNeighborhoodVotes(data);
    const M28 = window.MetropolisV28;
    const v28 = M28 ? M28.ensureV28(data) : { surroundingCities: {} };

    const nbTiles = NEIGHBORHOODS.map((n) => {
      const pct = v37.nbVotes[n.key] || 20;
      const lead = pct >= 51;
      const close = pct >= 42 && pct < 51;
      const bg = lead
        ? "rgba(20, 83, 45, 0.58)"
        : close
        ? "rgba(120, 53, 15, 0.52)"
        : "rgba(127, 29, 29, 0.48)";
      const brd = lead ? "#22c55e" : close ? "#f59e0b" : "#ef4444";
      return `
        <div style="background:${bg}; border:1.5px solid ${brd}; border-radius:11px; padding:7px 8px; display:flex; flex-direction:column; gap:4px;">
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; font-weight:900;">
            <span style="color:#f8fafc;">${n.emoji} ${n.name}</span>
            <strong style="color:${lead ? "#86efac" : close ? "#fde047" : "#fca5a5"};">%${pct}</strong>
          </div>
          <div style="width:100%; height:6px; background:#090d1a; border-radius:999px; overflow:hidden;">
            <div style="width:${pct}%; height:100%; background:${brd};"></div>
          </div>
          <button class="sal-btn v37-rally-nb-btn" data-nb="${n.key}" style="font-size:10px; padding:4px 6px; width:100%;">
            🚌 Seçim Otobüsü Gönder (4.800₺)
          </button>
        </div>
      `;
    }).join("");

    const distChips = M28
      ? M28.SURROUNDING_CITIES.map((c) => {
          const st = v28.surroundingCities[c.id];
          const comp = M28.getSubCityCompletion(st);
          const dPct = !st.unlocked ? 18 : Math.min(95, 42 + comp.built * 5 + (st.hallProtocol ? 12 : 0));
          const col = !st.unlocked ? "#64748b" : dPct >= 51 ? "#22c55e" : "#f59e0b";
          return `<span style="font-size:10px; font-weight:800; padding:3px 7px; border-radius:999px; background:#0f172a; border:1px solid ${col}; color:${!st.unlocked ? "#94a3b8" : "#f8fafc"};">${c.emoji} ${c.name.split(" ")[0]}: ${!st.unlocked ? "🔒" : `%${dPct}`}</span>`;
        }).join("")
      : "";

    return `
      <div class="rep-section" style="border-color:#38bdf8; margin-bottom:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
          <strong style="font-size:12.5px; color:#bae6fd;">🗳️ 60 GÜNLÜK SEÇİM TAKVİMİ &amp; OY HARİTASI</strong>
          <span class="shift-pill" style="color:#fde047;">
            ${sched.daysLeft === 0 ? "🗳️ BUGÜN SANDIK GÜNÜ!" : `⏳ Sandığa ${sched.daysLeft} Gün (Gün ${sched.nextElectionDay})`}
          </span>
        </div>
        <p style="font-size:11px; color:#cbd5e1; margin-bottom:8px;">
          Yerel seçimler <strong>her ${ELECTION_PERIOD_DAYS} günde bir</strong> (Gün 60, 120, 180...) yapılır. Yeşil mahallelerde öndesin; düşük mahallelere <strong>3B Seçim Otobüsü</strong> yollayarak oylarını artır! (Kazanılan Dönem: <strong>${sched.termsWon}</strong> • Ortalama: <strong>%${avgVote}</strong>)
        </p>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:8px;">
          ${nbTiles}
        </div>
        <div style="font-size:10.5px; font-weight:900; color:#93c5fd; margin-bottom:4px;">🌍 10 Komşu İlçe Sandık Eğilimi:</div>
        <div style="display:flex; flex-wrap:wrap; gap:4px;">${distChips}</div>
        <button id="v37EnterMayorOffice3DBtn" class="v32-btn muni" style="margin-top:9px;">
          🚪 3B Belediye Başkanlık Makam Odasına Gir &amp; Tasarla ➔
        </button>
      </div>
    `;
  }

  function bindElectionAtlasEvents(container, data, helpers, refreshCb) {
    if (!container) return;
    container.querySelectorAll(".v37-rally-nb-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        sendCampaignBusToNeighborhood(btn.dataset.nb, data, helpers, refreshCb);
      });
    });
    const enterBtn = container.querySelector("#v37EnterMayorOffice3DBtn");
    if (enterBtn) {
      enterBtn.addEventListener("click", () => {
        ["metropolisModal", "quickMenuModal"].forEach((id) => {
          const m = document.getElementById(id);
          if (m) m.classList.add("hidden");
        });
        enterInterior("mayor_office", data, helpers);
      });
    }
  }

  // =========================================================================
  // 🚨 HARİTA ÜSTÜ CANLI 3B ŞEHİR OLAYLARI SİSTEMİ
  // =========================================================================
  function spawnRandomMapEvent(data) {
    const def = MAP_EVENT_DEFS[Math.floor(Math.random() * MAP_EVENT_DEFS.length)];
    activeMapEvent = Object.assign({}, def, {
      id: `ev_${Date.now()}`,
      timeLeft: 55,
      resolvingTimer: 0
    });
    syncMapEventHudBar();
  }

  function getActiveMapEvent() {
    return activeMapEvent;
  }

  function handleMapEventTap(data, helpers) {
    if (!activeMapEvent) return false;
    if (activeMapEvent.resolvingTimer > 0) return true;
    const ev = activeMapEvent;

    const executeResolve = () => {
      ev.resolvingTimer = 2.2;
      const v37 = ensureV37(data);
      const R29 = window.RealCityV29;
      const v29 = R29 ? R29.ensureV29(data) : null;

      data.cash += ev.reward;
      if (data.daily) data.daily.emergencyIncome = (data.daily.emergencyIncome || 0) + (ev.reward - (ev.cost || 0));
      data.reputation = Math.min(100, (data.reputation || 50) + (ev.repGain || 0));
      data.security = Math.min(100, (data.security || 65) + (ev.secGain || 0));
      if (v29) {
        v29.publicSupport = Math.min(96, (v29.publicSupport || 14) + (ev.supportGain || 0));
      }
      if (ev.bonusCommodity) {
        const cap = getWarehouseCapacity(data);
        const curTotal = getTotalStoredTons(data);
        const addTons = Math.min(ev.bonusCommodity.tons, Math.max(0, cap - curTotal));
        if (addTons > 0) {
          v37.commodities[ev.bonusCommodity.key] = (v37.commodities[ev.bonusCommodity.key] || 0) + addTons;
        }
      }
      v37.eventsResolved = (v37.eventsResolved || 0) + 1;
      syncNeighborhoodVotes(data);

      if (window.Engine3D && window.Engine3D.focusWorldPoint) {
        window.Engine3D.focusWorldPoint(ev.wx, ev.wz);
      }
      if (helpers && helpers.sfx) {
        if (ev.kind === "festival") helpers.sfx.stadiumGoal();
        else if (ev.kind === "storm") helpers.sfx.shipHorn();
        else helpers.sfx.policeSiren();
      }
      if (helpers && helpers.showToast) {
        const extraTxt = ev.bonusCommodity
          ? ` + ${ev.bonusCommodity.tons} Ton Ürün Depoya Eklendi!`
          : "";
        helpers.showToast(`${ev.emoji} Müdahale Başarılı: +${ev.reward.toLocaleString("tr-TR")} ₺ & +%${ev.supportGain} Halk Oyu!${extraTxt}`);
      }
      pushBreakingNews(data, "CANLI MÜDAHALE", ev.news, true);
      syncMapEventHudBar();
      if (helpers && helpers.saveGame) helpers.saveGame();
      if (helpers && helpers.updateHUD) helpers.updateHUD();
    };

    if (ev.cost > 0 && helpers && helpers.payForBusiness) {
      helpers.payForBusiness(ev.cost, ev.title, executeResolve);
    } else {
      executeResolve();
    }
    return true;
  }

  function syncMapEventHudBar() {
    const bar = document.getElementById("liveMapEventBar");
    if (!bar) return;
    if (!activeMapEvent) {
      bar.classList.add("hidden");
      return;
    }
    bar.classList.remove("hidden");
    if (activeMapEvent.resolvingTimer > 0) {
      bar.innerHTML = `<span>✅ Ekipler Olay Yerinde Müdahale Ediyor...</span>`;
    } else {
      bar.innerHTML = `
        <span>${activeMapEvent.emoji} <strong>${activeMapEvent.title}</strong> (${Math.ceil(activeMapEvent.timeLeft)}sn)</span>
        <span class="ev37-cta">Oraya Git &amp; Çöz ➔</span>
      `;
    }
  }

  // =========================================================================
  // 🥜 KARADENİZ ÜRÜN & İHRACAT BORSASI (FINDIK • ÇAY • BALIK)
  // =========================================================================
  function getWarehouseCapacity(data) {
    const v37 = ensureV37(data);
    const found = WAREHOUSE_LEVELS.find((w) => w.lvl === (v37.warehouseLvl || 1)) || WAREHOUSE_LEVELS[0];
    return found.cap;
  }

  function getTotalStoredTons(data) {
    const v37 = ensureV37(data);
    return COMMODITIES.reduce((s, c) => s + Math.max(0, Math.round(v37.commodities[c.key] || 0)), 0);
  }

  function calcProductionRates(data) {
    const R29 = window.RealCityV29;
    const M28 = window.MetropolisV28;
    const v29 = R29 ? R29.ensureV29(data) : {};
    const v28 = M28 ? M28.ensureV28(data) : {};
    const ext = (data.empire && data.empire.extraLands) || {};
    const hasAgri = Object.values(ext).some((st) => st && st.owned && st.projectKey === "agrifarm");

    const osbNightBonus = window.GameplayV38 ? window.GameplayV38.getOsbNightShiftBonusTons(data) : 0;
    let hazelnutRate = 1 + osbNightBonus; // Temel yerel bahçe alımı + OSB Gece Vardiyası
    if (hasAgri) hazelnutRate += 2;
    if (v29.osbChain && v29.osbChain.hazelnut) hazelnutRate += 3;
    if (v28.surroundingCities && v28.surroundingCities.city4 && v28.surroundingCities.city4.unlocked) hazelnutRate += 4;

    let teaRate = 1 + osbNightBonus;
    if (hasAgri) teaRate += 2;
    if (v29.osbChain && v29.osbChain.flour) teaRate += 2;
    if (v28.surroundingCities && v28.surroundingCities.city1 && v28.surroundingCities.city1.unlocked) teaRate += 2;

    let fishRate = 0;
    const boats = (v28.sea && v28.sea.fishingBoats) || 0;
    if (boats > 0) fishRate += Math.ceil(boats * 0.8);
    if (v29.fishMarket && v29.fishMarket.unlocked) fishRate += 2;
    if (v28.surroundingCities && v28.surroundingCities.city2 && v28.surroundingCities.city2.unlocked) fishRate += 3;

    return { hazelnut: hazelnutRate, tea: teaRate, fish: Math.max(1, fishRate) };
  }

  function tickCommodityPrices(data) {
    const v37 = ensureV37(data);
    COMMODITIES.forEach((c) => {
      const roll = Math.random();
      if (roll < 0.24) {
        v37.commodityTrends[c.key] = "boom";
        v37.commodityPrices[c.key] = Math.round(c.basePrice * (1.32 + Math.random() * 0.22));
      } else if (roll < 0.52) {
        v37.commodityTrends[c.key] = "low";
        v37.commodityPrices[c.key] = Math.round(c.basePrice * (0.72 + Math.random() * 0.14));
      } else {
        v37.commodityTrends[c.key] = "normal";
        v37.commodityPrices[c.key] = Math.round(c.basePrice * (0.94 + Math.random() * 0.16));
      }
      v37.commodityPrices[c.key] = Math.max(c.minPrice, Math.min(c.maxPrice, v37.commodityPrices[c.key]));
    });
  }

  function renderCommoditiesTabInto(body, data, helpers, refreshCb) {
    const v37 = ensureV37(data);
    const R29 = window.RealCityV29;
    const card =
      R29 && R29.uiCard
        ? R29.uiCard
        : (o) => `<div class="upgrade-card"><div class="up-info"><h3>${o.emoji || ""} ${o.title}</h3><p>${o.gain || ""}</p></div><button ${o.id ? `id="${o.id}"` : ""} class="up-buy-btn">${o.btnText}</button></div>`;

    const cap = getWarehouseCapacity(data);
    const used = getTotalStoredTons(data);
    const rates = calcProductionRates(data);
    const portReady = !!(data.empire && data.empire.v24 && data.empire.v24.port && data.empire.v24.port.unlocked);
    const freePortMult = window.GameplayV38 ? window.GameplayV38.getFreePortExportMult(data) : 1.0;
    const portMult = (portReady ? 1.25 : 1.0) * freePortMult;
    const nextWh = WAREHOUSE_LEVELS.find((w) => w.lvl === (v37.warehouseLvl || 1) + 1);

    const commCards = COMMODITIES.map((c) => {
      const tons = Math.round(v37.commodities[c.key] || 0);
      const unitExportPrice = Math.round((v37.commodityPrices[c.key] || c.basePrice) * portMult);
      const buy10Cost = Math.round((v37.commodityPrices[c.key] || c.basePrice) * c.buyDiscount * 10);
      const exportVal = tons * unitExportPrice;
      const trend = v37.commodityTrends[c.key] || "normal";
      const trendBadge =
        trend === "boom"
          ? "🔥 DÜNYA KURU ZİRVEDE (+%40!)"
          : trend === "low"
          ? "📉 Ucuz Toplama Fırsatı"
          : "⚖️ Dengeli Dünya Kuru";
      const trendCol = trend === "boom" ? "#fde047" : trend === "low" ? "#38bdf8" : "#cbd5e1";

      return `
        <div class="rep-section" style="border-color:${trend === "boom" ? "#facc15" : "#334155"}; margin-bottom:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
            <strong style="font-size:14px; color:#fff;">${c.emoji} ${c.name}</strong>
            <span style="font-size:10.5px; font-weight:900; color:${trendCol};">${trendBadge}</span>
          </div>
          <div class="rep-row"><span>📦 Depodaki Stok:</span><strong style="color:#4ade80;">${tons} ${c.unit} (Üretim: +${rates[c.key]} Ton/döngü)</strong></div>
          <div class="rep-row"><span>🌍 İhracat Birim Fiyatı${portReady ? " (+%25 Liman)" : ""}:</span><strong style="color:#fde047;">${unitExportPrice.toLocaleString("tr-TR")} ₺ / Ton</strong></div>
          <p style="font-size:11px; color:#94a3b8; margin:4px 0 8px;">${c.desc}</p>
          <div style="display:grid; grid-template-columns:1fr 1.2fr; gap:6px;">
            <button class="sal-btn v37-comm-buy-btn" data-ckey="${c.key}" ${used + 10 > cap ? "disabled" : ""}>
              📥 +10 Ton Al (${buy10Cost.toLocaleString("tr-TR")}₺)
            </button>
            <button class="v32-btn ${trend === "boom" && tons > 0 ? "gold" : tons > 0 ? "buy" : "locked"} v37-comm-exp-btn" data-ckey="${c.key}" style="padding:7px 8px; font-size:11.5px;" ${tons <= 0 ? "disabled" : ""}>
              ${tons <= 0 ? "Depoda Stok Yok" : `🚢 İhraç Et (+${exportVal.toLocaleString("tr-TR")} ₺)`}
            </button>
          </div>
        </div>
      `;
    }).join("");

    body.innerHTML = `
      <div class="mall-summary-bar" style="margin-bottom:10px;">
        <div class="mall-stat-pill"><span class="lbl">📦 DEPO DOLULUK</span><span class="val" style="color:${used >= cap ? "#f87171" : "#38bdf8"};">${used} / ${cap} Ton</span></div>
        <div class="mall-stat-pill"><span class="lbl">⚓ LİMAN BONUSU</span><span class="val" style="color:${portReady ? "#4ade80" : "#94a3b8"};">${portReady ? "+%25 Aktif ✓" : "Yok"}</span></div>
        <div class="mall-stat-pill"><span class="lbl">🚢 TOPLAM İHRACAT</span><span class="val" style="color:#fde047;">${v37.shipmentsExported || 0} Gemi</span></div>
      </div>

      ${
        window.GameplayV38
          ? `
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:10px;">
              <button id="v38CommOpenAuctionBtn" class="v32-btn gold" style="font-size:11.5px; padding:8px;">🔨 Canlı Gümrük Mezatı</button>
              <button id="v38CommOpenXrayBtn" class="v32-btn muni" style="font-size:11.5px; padding:8px;">🕵️ Liman X-Ray Arama</button>
            </div>
          `
          : ""
      }

      ${nextWh
        ? card({
            id: "v37UpWarehouseBtn",
            emoji: "🏗️",
            title: nextWh.title,
            gain: `Kapasite: ${cap} ➔ ${nextWh.cap} Ton`,
            desc: "Daha fazla fındık, çay ve balığı ucuzken depolayıp dünya kuru zirveye çıktığında tek seferde ihraç et!",
            gold: used >= cap * 0.75,
            btnText: `Depoyu Büyüt • ${nextWh.cost.toLocaleString("tr-TR")} ₺`
          })
        : `<div class="v32-alert-strip info"><span>✅ Uluslararası 600 Tonluk Serbest Bölge Antreposu Tam Kapasite Aktif!</span></div>`}

      <div class="v32-sec-hdr">🥜 KARADENİZ ÜRÜN DEPOSU &amp; DÜNYA İHRACAT KURLARI</div>
      ${commCards}
    `;

    const upWhBtn = body.querySelector("#v37UpWarehouseBtn");
    const openAucBtn = body.querySelector("#v38CommOpenAuctionBtn");
    if (openAucBtn && window.GameplayV38) {
      openAucBtn.addEventListener("click", () => {
        const rm = document.getElementById("realCityModal");
        if (rm) rm.classList.add("hidden");
        window.GameplayV38.openArenaModal("auction", data, helpers);
      });
    }
    const openXrBtn = body.querySelector("#v38CommOpenXrayBtn");
    if (openXrBtn && window.GameplayV38) {
      openXrBtn.addEventListener("click", () => {
        const rm = document.getElementById("realCityModal");
        if (rm) rm.classList.add("hidden");
        window.GameplayV38.openArenaModal("xray", data, helpers);
      });
    }
    if (upWhBtn && nextWh) {
      upWhBtn.addEventListener("click", () => {
        helpers.payForBusiness(nextWh.cost, nextWh.title, () => {
          v37.warehouseLvl = nextWh.lvl;
          helpers.sfx.perfectHit();
          helpers.showToast(`🏗️ Depo kapasitesi ${nextWh.cap} Tona yükseltildi!`);
          helpers.saveGame();
          helpers.updateHUD();
          refreshCb();
        });
      });
    }

    body.querySelectorAll(".v37-comm-buy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = COMMODITIES.find((x) => x.key === btn.dataset.ckey);
        if (!c) return;
        if (getTotalStoredTons(data) + 10 > getWarehouseCapacity(data)) {
          return helpers.showToast("📦 Depo dolu! Önce ihracat yap veya depoyu büyüt.");
        }
        const cost = Math.round((v37.commodityPrices[c.key] || c.basePrice) * c.buyDiscount * 10);
        helpers.payForBusiness(cost, `10 Ton ${c.name} Alımı`, () => {
          v37.commodities[c.key] = (v37.commodities[c.key] || 0) + 10;
          helpers.sfx.cashRegister();
          helpers.showToast(`📥 Depoya +10 Ton ${c.name} eklendi!`);
          helpers.saveGame();
          helpers.updateHUD();
          refreshCb();
        });
      });
    });

    body.querySelectorAll(".v37-comm-exp-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = COMMODITIES.find((x) => x.key === btn.dataset.ckey);
        if (!c) return;
        const tons = Math.round(v37.commodities[c.key] || 0);
        if (tons <= 0) return;
        const unitExportPrice = Math.round((v37.commodityPrices[c.key] || c.basePrice) * portMult);
        const totalEarn = tons * unitExportPrice;
        const usdBonus = Math.round(tons * 12);

        v37.commodities[c.key] = 0;
        data.cash += totalEarn;
        if (data.empire && data.empire.v29 && data.empire.v29.jewelry) {
          data.empire.v29.jewelry.fxUnits = (data.empire.v29.jewelry.fxUnits || 0) + usdBonus;
        }
        if (data.daily) data.daily.portIncome = (data.daily.portIncome || 0) + totalEarn;
        v37.totalExportsValue = (v37.totalExportsValue || 0) + totalEarn;
        v37.shipmentsExported = (v37.shipmentsExported || 0) + 1;

        if (helpers.sfx && helpers.sfx.shipHorn) helpers.sfx.shipHorn();
        helpers.showToast(`🚢 ${tons} Ton ${c.name} ihraç edildi: +${totalEarn.toLocaleString("tr-TR")} ₺ + ${usdBonus} $ Döviz!`);
        if (tons >= 25) {
          pushBreakingNews(
            data,
            "İHRACAT REKORU!",
            `Limandan yüklenen ${tons} ton ${c.name} gemisi şehre +${totalEarn.toLocaleString("tr-TR")} ₺ ve +${usdBonus} $ döviz kazandırdı!`,
            true
          );
        }
        helpers.saveGame();
        helpers.updateHUD();
        refreshCb();
      });
    });
  }

  // =========================================================================
  // 🚪 3B İÇ MEKAN MODU (MAKAM ODASI • MALİKANE SALONU • OTO GALERİ)
  // =========================================================================
  function enterInterior(roomKey, data, helpers) {
    activeInterior = roomKey;
    ensureV37(data);
    if (window.Engine3D && window.Engine3D.setInteriorRoom) {
      window.Engine3D.setInteriorRoom(roomKey, data);
    }
    renderInteriorHud(data, helpers);
    if (helpers && helpers.sfx && helpers.sfx.doorBell) helpers.sfx.doorBell();
  }

  function exitInterior(helpers) {
    activeInterior = null;
    if (window.Engine3D && window.Engine3D.setInteriorRoom) {
      window.Engine3D.setInteriorRoom(null, null);
    }
    const hud = document.getElementById("interiorRoomHud");
    if (hud) hud.classList.add("hidden");
    if (helpers && helpers.sfx && helpers.sfx.tap) helpers.sfx.tap();
  }

  function getActiveInterior() {
    return activeInterior;
  }

  function renderInteriorHud(data, helpers) {
    const hud = document.getElementById("interiorRoomHud");
    if (!hud) return;
    if (!activeInterior) {
      hud.classList.add("hidden");
      return;
    }
    const v37 = ensureV37(data);
    hud.classList.remove("hidden");

    let title = "🏛️ 3B Başkanlık Makam Odası";
    let controlsHtml = "";

    if (activeInterior === "mayor_office") {
      title = "🏛️ 3B Belediye Başkanlık Makam Odası";
      const deskBtns = INTERIOR_THEMES.mayorDesk
        .map((d) => {
          const unlocked = !!v37.interior.unlockedDesks[d.key];
          const active = v37.interior.mayorDesk === d.key;
          return `<button class="sal-btn v37-int-desk-btn ${active ? "active" : ""}" data-dkey="${d.key}" style="font-size:11px; padding:5px 8px;">${d.label}${!unlocked && d.cost > 0 ? ` (${(d.cost / 1000).toFixed(0)}B₺)` : ""}</button>`;
        })
        .join("");
      const carpetBtns = INTERIOR_THEMES.mayorCarpet
        .map(
          (c) =>
            `<button class="sal-btn v37-int-carpet-btn ${v37.interior.mayorCarpet === c.key ? "active" : ""}" data-ckey="${c.key}" style="font-size:11px; padding:5px 8px;">${c.label}</button>`
        )
        .join("");
      controlsHtml = `
        <div style="display:flex; flex-wrap:wrap; gap:5px; margin-bottom:5px;">${deskBtns}</div>
        <div style="display:flex; flex-wrap:wrap; gap:5px;">${carpetBtns}</div>
      `;
    } else if (activeInterior === "mansion_lounge") {
      title = "🏡 3B Kuzey Malikanesi Panoramik Salonu";
      controlsHtml = `
        <div style="display:flex; flex-wrap:wrap; gap:5px;">
          ${INTERIOR_THEMES.mansionStyle
            .map(
              (m) =>
                `<button class="sal-btn v37-int-mans-btn ${v37.interior.mansionStyle === m.key ? "active" : ""}" data-mkey="${m.key}" style="font-size:11px; padding:5px 8px;">${m.label}</button>`
            )
            .join("")}
        </div>
      `;
    } else if (activeInterior === "car_showroom") {
      const ownedCars = Object.keys((data.empire && data.empire.cars) || {}).filter((k) => data.empire.cars[k]).length;
      title = `🏎️ 3B Koleksiyon Oto Galerin (${ownedCars}/4 Özel Araç)`;
      controlsHtml = `<div style="font-size:11.5px; color:#fde68a;">Parmağınla veya fareyle sürükleyerek koleksiyon araçlarının etrafında 360° gezebilirsin!</div>`;
    }

    hud.innerHTML = `
      <div class="int37-top">
        <strong>${title}</strong>
        <button id="v37ExitInteriorBtn" class="sal-btn" style="border-color:#ef4444; color:#fecaca; padding:5px 10px; font-size:11.5px;">🚪 Dışarı Çık (Harita)</button>
      </div>
      <div class="int37-controls">${controlsHtml}</div>
    `;

    const exitBtn = document.getElementById("v37ExitInteriorBtn");
    if (exitBtn) exitBtn.addEventListener("click", () => exitInterior(helpers));

    hud.querySelectorAll(".v37-int-desk-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = INTERIOR_THEMES.mayorDesk.find((x) => x.key === btn.dataset.dkey);
        if (!d) return;
        const applyDesk = () => {
          v37.interior.unlockedDesks[d.key] = true;
          v37.interior.mayorDesk = d.key;
          if (window.Engine3D && window.Engine3D.setInteriorRoom) window.Engine3D.setInteriorRoom("mayor_office", data);
          if (helpers && helpers.sfx) helpers.sfx.perfectHit();
          if (helpers && helpers.saveGame) helpers.saveGame();
          renderInteriorHud(data, helpers);
        };
        if (!v37.interior.unlockedDesks[d.key] && d.cost > 0 && helpers && helpers.payForBusiness) {
          helpers.payForBusiness(d.cost, d.label, applyDesk);
        } else {
          applyDesk();
        }
      });
    });

    hud.querySelectorAll(".v37-int-carpet-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        v37.interior.mayorCarpet = btn.dataset.ckey;
        if (window.Engine3D && window.Engine3D.setInteriorRoom) window.Engine3D.setInteriorRoom("mayor_office", data);
        if (helpers && helpers.sfx) helpers.sfx.tap();
        if (helpers && helpers.saveGame) helpers.saveGame();
        renderInteriorHud(data, helpers);
      });
    });

    hud.querySelectorAll(".v37-int-mans-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        v37.interior.mansionStyle = btn.dataset.mkey;
        if (window.Engine3D && window.Engine3D.setInteriorRoom) window.Engine3D.setInteriorRoom("mansion_lounge", data);
        if (helpers && helpers.sfx) helpers.sfx.tap();
        if (helpers && helpers.saveGame) helpers.saveGame();
        renderInteriorHud(data, helpers);
      });
    });
  }

  // =========================================================================
  // 📻 4 KANALLI ŞEHİR & ARAÇ RADYOSU KONTROLÜ
  // =========================================================================
  const RADIO_STATIONS = [
    { key: "off", icon: "🔕", label: "Radyo Kapalı" },
    { key: "karadeniz", icon: "🌲", label: "Karadeniz FM (Kemençe & Sahil)" },
    { key: "pop", icon: "🎸", label: "Otoyol Pop & Chill FM" },
    { key: "news", icon: "📰", label: " Ekonomi & Haber FM" }
  ];

  function cycleRadioStation(data, helpers) {
    const v37 = ensureV37(data);
    const curIdx = RADIO_STATIONS.findIndex((r) => r.key === v37.radioChannel);
    const next = RADIO_STATIONS[(curIdx + 1) % RADIO_STATIONS.length];
    v37.radioChannel = next.key;
    if (window.sfx && window.sfx.setRadioChannel) {
      window.sfx.setRadioChannel(next.key);
    }
    syncRadioButtonDOM(v37.radioChannel);
    if (helpers && helpers.showToast) {
      helpers.showToast(`${next.icon} ${next.label}`);
    }
    if (next.key === "news") {
      const topNews = v37.newsHistory[0];
      if (topNews) pushBreakingNews(data, "HABER FM ÖZETİ", topNews.text, true);
    }
    if (helpers && helpers.saveGame) helpers.saveGame();
    return next;
  }

  function syncRadioButtonDOM(chKey) {
    const btn = document.getElementById("btnRadioCycle");
    if (!btn) return;
    const st = RADIO_STATIONS.find((r) => r.key === chKey) || RADIO_STATIONS[0];
    btn.textContent = chKey === "off" ? "📻" : st.icon;
    btn.classList.toggle("radio-on", chKey !== "off");
  }

  // =========================================================================
  // ANA 60 FPS DÜNYA DÖNGÜSÜ (OLAYLAR, ÜRETİM, FİYATLAR, OTOBÜS, ORTAM SESİ)
  // =========================================================================
  function updateV37(dt, data, helpers) {
    const v37 = ensureV37(data);

    if (breakingNews) {
      breakingNews.timer -= dt;
      if (breakingNews.timer <= 0) dismissBreakingNews();
    }

    // 1) Seçim Otobüsü Hareketi (TrafficDirector Takip Mesafeli + Şehir Dışında Temiz Dönüş!)
    if (campaignBus) {
      campaignBus.timer -= dt;
      const TD = window.TrafficDirector;
      const cSpd = TD ? TD.safeSpeed("v37_cbus", campaignBus.wx, campaignBus.wz, campaignBus.dir, 0, 9.6, 22) : 22;
      campaignBus.wx += campaignBus.dir * cSpd * dt;
      if (campaignBus.dir > 0 && campaignBus.wx > 252) {
        campaignBus.dir = -1;
        campaignBus.wz = 7.15;
        campaignBus.wx = TD ? TD.safeWrapCoord("v37_cbus", 252, 7.15, "x", -1, 9.6) : 252;
      } else if (campaignBus.dir < 0 && campaignBus.wx < -252) {
        campaignBus.dir = 1;
        campaignBus.wz = -61.15;
        campaignBus.wx = TD ? TD.safeWrapCoord("v37_cbus", -252, -61.15, "x", 1, 9.6) : -252;
      }
      if (campaignBus.timer <= 0) campaignBus = null;
    }

    // 2) Harita Üstü Canlı Şehir Olayları (1. Gün ilk eğitim adımlarında oyuncuyu bölmesin!)
    const inDay1Tutorial = (data.dayNumber || 1) <= 1 && (data.totalServed || 0) < 5;
    if (!activeMapEvent) {
      if (!inDay1Tutorial) {
        mapEventCooldown -= dt;
        if (mapEventCooldown <= 0 && !activeInterior) {
          mapEventCooldown = 48 + Math.random() * 28;
          spawnRandomMapEvent(data);
        }
      }
    } else if (activeMapEvent.resolvingTimer > 0) {
      activeMapEvent.resolvingTimer -= dt;
      if (activeMapEvent.resolvingTimer <= 0) {
        activeMapEvent = null;
        syncMapEventHudBar();
      }
    } else {
      activeMapEvent.timeLeft -= dt;
      if (Math.ceil(activeMapEvent.timeLeft) !== Math.ceil(activeMapEvent.timeLeft + dt)) {
        syncMapEventHudBar();
      }
      if (activeMapEvent.timeLeft <= 0) {
        activeMapEvent = null;
        syncMapEventHudBar();
      }
    }

    // 3) Karadeniz Ürünlerinin Otomatik Üretimi & Depolanması
    prodTickTimer += dt;
    if (prodTickTimer >= 11.0) {
      prodTickTimer -= 11.0;
      const cap = getWarehouseCapacity(data);
      let curUsed = getTotalStoredTons(data);
      if (curUsed < cap) {
        const rates = calcProductionRates(data);
        COMMODITIES.forEach((c) => {
          const r = rates[c.key] || 0;
          if (r > 0 && curUsed < cap) {
            const add = Math.min(r, cap - curUsed);
            v37.commodities[c.key] = (v37.commodities[c.key] || 0) + add;
            curUsed += add;
          }
        });
      }
    }

    // 4) Dünya İhracat Fiyat Hareketleri
    priceTickTimer -= dt;
    if (priceTickTimer <= 0) {
      priceTickTimer = 18 + Math.random() * 8;
      tickCommodityPrices(data);
    }

    // 5) Yaşayan Şehir Hafif Ortam Sesi (Sahil dalga/martı, merkez şehir ambiyansı)
    ambienceTickTimer -= dt;
    if (ambienceTickTimer <= 0) {
      ambienceTickTimer = 9 + Math.random() * 5;
      if (window.sfx && window.sfx.playCityAmbience && !activeInterior) {
        const zone = helpers && helpers.getActiveLand ? helpers.getActiveLand() : "station";
        window.sfx.playCityAmbience(zone === "port" ? "sea" : "city");
      }
    }
  }

  function get3DRenderState(data) {
    const v37 = ensureV37(data);
    return {
      v37,
      activeMapEvent,
      campaignBus,
      activeInterior,
      interiorThemes: INTERIOR_THEMES
    };
  }

  return {
    ELECTION_PERIOD_DAYS,
    NEIGHBORHOODS,
    COMMODITIES,
    WAREHOUSE_LEVELS,
    INTERIOR_THEMES,
    RADIO_STATIONS,
    createDefaultV37,
    mergeV37,
    ensureV37,
    pushBreakingNews,
    dismissBreakingNews,
    getElectionSchedule,
    syncNeighborhoodVotes,
    sendCampaignBusToNeighborhood,
    renderElectionAtlasSection,
    bindElectionAtlasEvents,
    spawnRandomMapEvent,
    getActiveMapEvent,
    handleMapEventTap,
    getWarehouseCapacity,
    getTotalStoredTons,
    calcProductionRates,
    tickCommodityPrices,
    renderCommoditiesTabInto,
    enterInterior,
    exitInterior,
    getActiveInterior,
    renderInteriorHud,
    cycleRadioStation,
    syncRadioButtonDOM,
    onDayRollover,
    updateV37,
    get3DRenderState
  };
})();
