// Şehir Patronu v36.0 — 🏦 Birleşik Banka & Finans Merkezi
// Tüm bankacılık, ticari kredi, vadeli kasa (+%4/gün faiz), kendi kredi bankan,
// canlı altın/döviz, borsa & halka arz (SONH) ve kasa↔cüzdan para aktarımları tek çatı altında!

window.BankV36 = (function () {
  let currentBankTab = "loans"; // "loans" | "mybank" | "markets" | "treasury"

  function setBankTab(tab) {
    if (tab) currentBankTab = tab;
  }

  function openBankModal(tab, data, helpers) {
    if (tab) currentBankTab = tab;
    const modal = document.getElementById("bankCenterModal");
    if (!modal) return;
    renderBankModal(data, helpers);
    modal.classList.remove("hidden");
    const box = modal.querySelector(".modal-box");
    if (box) box.scrollTop = 0;
  }

  function hasBankAlert(data) {
    const M28 = window.MetropolisV28;
    if (M28 && M28.getActiveAlerts) {
      const al = M28.getActiveAlerts();
      if (al && al.activeHeist) return true;
    }
    const H16 = window.HoldingV16;
    const v16 = data && data.empire && data.empire.v16;
    if (H16 && v16 && !v16.ipoLaunched) {
      const val = H16.calcPlayerHoldingValue(data);
      const minIpo = H16.IPO_MIN_HOLDING_VALUE || 100000;
      if (val >= minIpo) return true;
    }
    return false;
  }

  function renderBankModal(data, helpers) {
    const body = document.getElementById("bankCenterBody");
    const cashSpan = document.getElementById("bankCompanyCash");
    if (!body || !data || !data.empire) return;

    const emp = data.empire;
    const H16 = window.HoldingV16;
    const M28 = window.MetropolisV28;
    const R29 = window.RealCityV29;
    const EMP = window.EmpireSystem;

    const v16 = emp.v16 || (H16 ? H16.createDefaultV16() : {});
    const v28 = M28 ? M28.ensureV28(data) : emp.v28 || { vaultBalance: 0 };
    const v29 = R29 ? R29.ensureV29(data) : emp.v29 || { playerBank: { unlocked: false, activeLoansOut: [] }, jewelry: { goldGrams: 0, goldPrice: 2850, fxUnits: 0, fxPrice: 36 } };

    if (cashSpan) cashSpan.textContent = Math.round(data.cash || 0).toLocaleString("tr-TR");

    const modalEl = document.getElementById("bankCenterModal");
    if (modalEl) {
      modalEl.querySelectorAll(".bank36-tab-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.btab === currentBankTab);
      });
    }

    const uiCard =
      R29 && R29.uiCard
        ? R29.uiCard
        : (o) => `
          <div class="upgrade-card">
            <div class="up-info">
              <h3>${o.emoji || ""} ${o.title}</h3>
              <p>${o.gain || ""} ${o.desc || ""}</p>
            </div>
            <button ${o.id ? `id="${o.id}"` : ""} class="up-buy-btn ${o.cls || ""}" ${o.attrs || ""} ${o.disabled || o.done ? "disabled" : ""}>${o.btnText}</button>
          </div>
        `;

    const alerts = M28 && M28.getActiveAlerts ? M28.getActiveAlerts() : {};
    const heistBanner = alerts.activeHeist
      ? `
        <div class="v32-alert-strip danger" style="margin-bottom:10px;">
          <strong>🚨 GECE KASA HIRSIZI (${Math.ceil(alerts.activeHeist.timeLeft)}sn)</strong>
          <button id="bankCatchThiefBtn" class="up-buy-btn" style="background:#16a34a; color:#fff; padding:6px 10px;">🚓 Yakala (+${alerts.activeHeist.bounty}₺)</button>
        </div>
      `
      : "";

    const bindHeistBtn = () => {
      const catchBtn = document.getElementById("bankCatchThiefBtn");
      if (catchBtn && M28 && M28.resolveHeist) {
        catchBtn.addEventListener("click", () => {
          M28.resolveHeist(data, helpers);
          renderBankModal(data, helpers);
        });
      }
    };

    // =====================================================================
    // SEKME 1: 💳 TİCARİ KREDİ & 🛡️ VADELİ MERKEZ KASA (+%4/GÜN FAİZ)
    // =====================================================================
    if (currentBankTab === "loans") {
      const vaultBal = Math.round(v28.vaultBalance || 0);
      const hasCfo = !!(v29.board && v29.board.cfo);
      const estInterest = Math.round(vaultBal * 0.04);
      const loanOffers = (H16 && H16.LOAN_OFFERS) || [];

      let loanHtml = "";
      if (v16.activeLoan) {
        const payoff = v16.activeLoan.remainingDays * v16.activeLoan.dailyPay;
        loanHtml = `
          <div class="rep-section" style="border-color:#f59e0b;">
            <div class="rep-row"><span>💳 Aktif Ticari Kredin:</span><strong style="color:#fde047;">${v16.activeLoan.name}</strong></div>
            <div class="rep-row"><span>📅 Kalan Taksit:</span><span class="val-neg">${v16.activeLoan.remainingDays} gün × ${v16.activeLoan.dailyPay.toLocaleString("tr-TR")} ₺</span></div>
            <div class="rep-row"><span>💰 Toplam Kapama Tutarı:</span><strong>${payoff.toLocaleString("tr-TR")} ₺</strong></div>
            <button id="btnBankPayoffLoan" class="v32-btn gold" style="margin-top:8px;">✅ Krediyi Erken Kapat (${payoff.toLocaleString("tr-TR")} ₺)</button>
          </div>
        `;
      } else {
        loanHtml = `
          <p style="font-size:12px; color:#cbd5e1; margin-bottom:8px;">
            İhtiyacına uygun krediyi seç; anında <strong>💵 Şirket Kasasına</strong> yatsın, her gün sonu otomatik taksitle ödensin:
          </p>
          ${loanOffers
            .map((ln) => {
              const fmtAmt =
                ln.amount >= 1000000
                  ? `${(ln.amount / 1000000).toLocaleString("tr-TR")}M ₺`
                  : `${(ln.amount / 1000).toLocaleString("tr-TR")}B ₺`;
              return uiCard({
                emoji: "💳",
                title: ln.name,
                gain: `Anında +${ln.amount.toLocaleString("tr-TR")} ₺ Nakit`,
                sub: `${ln.days} Gün × ${ln.dailyPay.toLocaleString("tr-TR")} ₺`,
                desc: ln.desc,
                cls: "bank-loan-take-btn",
                attrs: `data-lkey="${ln.key}"`,
                btnText: `Kredi Çek (+${fmtAmt})`
              });
            })
            .join("")}
        `;
      }

      body.innerHTML = `
        ${heistBanner}
        <div class="mall-summary-bar" style="margin-bottom:10px;">
          <div class="mall-stat-pill"><span class="lbl">💵 ŞİRKET KASASI</span><span class="val" style="color:#4ade80;">${Math.round(data.cash || 0).toLocaleString("tr-TR")} ₺</span></div>
          <div class="mall-stat-pill"><span class="lbl">🛡️ VADELİ KASA</span><span class="val" style="color:#fde047;">${vaultBal.toLocaleString("tr-TR")} ₺</span></div>
          <div class="mall-stat-pill"><span class="lbl">💳 ŞAHSİ CÜZDAN</span><span class="val" style="color:#38bdf8;">${Math.round(emp.personalCash || 0).toLocaleString("tr-TR")} ₺</span></div>
        </div>

        <div class="v32-sec-hdr">🛡️ VADELİ MERKEZ KASA (+%4 / GÜN FAİZ)</div>
        <div class="rep-section" style="border-color:#22c55e; margin-bottom:12px;">
          <div class="rep-row"><span>🔐 Vadeli Mevduat Bakiyesi:</span><strong style="color:#4ade80; font-size:15px;">${vaultBal.toLocaleString("tr-TR")} ₺</strong></div>
          <div class="rep-row"><span>📈 Gün Sonu Faiz Getirisi (+%4):</span><span class="val-pos">+${estInterest.toLocaleString("tr-TR")} ₺ / gün</span></div>
          <p style="font-size:11.5px; color:#cbd5e1; margin:4px 0 8px;">
            Zırhlı banka aracıyla yatırılan nakit soygunlardan %100 korunur ve her gün sonu <strong>+%4 bileşik faiz</strong> kazandırır.${hasCfo ? " (💼 CFO Selda Hanım finans avantajı aktif!)" : ""}
          </p>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px;">
            <button id="bankVaultDep10" class="sal-btn">🛡️ 10.000 ₺ Yatır</button>
            <button id="bankVaultDepHalf" class="sal-btn">🛡️ Yarısını Yatır</button>
            <button id="bankVaultDepAll" class="sal-btn" style="border-color:#38bdf8; color:#bae6fd;">🛡️ Tüm Kasayı Yatır</button>
            <button id="bankVaultWithdraw" class="sal-btn" style="border-color:#22c55e; color:#86efac;" ${vaultBal <= 0 ? "disabled" : ""}>💵 Vadeli Parayı Çek</button>
          </div>
        </div>

        <div class="v32-sec-hdr">💳 KURUMSAL TİCARİ KREDİLER</div>
        ${loanHtml}
      `;

      bindHeistBtn();

      const dep10 = document.getElementById("bankVaultDep10");
      if (dep10) {
        dep10.addEventListener("click", () => {
          if ((data.cash || 0) < 10000) return helpers.showToast("Şirket kasasında en az 10.000 ₺ olmalı!");
          if (M28 && M28.sendArmoredDeposit) M28.sendArmoredDeposit(10000, data, helpers);
          renderBankModal(data, helpers);
        });
      }
      const depHalf = document.getElementById("bankVaultDepHalf");
      if (depHalf) {
        depHalf.addEventListener("click", () => {
          const half = Math.floor((data.cash || 0) * 0.5);
          if (half < 500) return helpers.showToast("Yatırmak için kasada en az 1.000 ₺ olmalı!");
          if (M28 && M28.sendArmoredDeposit) M28.sendArmoredDeposit(half, data, helpers);
          renderBankModal(data, helpers);
        });
      }
      const depAll = document.getElementById("bankVaultDepAll");
      if (depAll) {
        depAll.addEventListener("click", () => {
          const allAmt = Math.floor(data.cash || 0);
          if (allAmt < 500) return helpers.showToast("Yatırmak için kasada yeterli nakit yok!");
          if (M28 && M28.sendArmoredDeposit) M28.sendArmoredDeposit(allAmt, data, helpers);
          renderBankModal(data, helpers);
        });
      }
      const wdBtn = document.getElementById("bankVaultWithdraw");
      if (wdBtn) {
        wdBtn.addEventListener("click", () => {
          if ((v28.vaultBalance || 0) <= 0) return;
          const amt = v28.vaultBalance;
          v28.vaultBalance = 0;
          data.cash += amt;
          helpers.sfx.cashRegister();
          helpers.showToast(`💵 ${amt.toLocaleString("tr-TR")} ₺ vadeli kasadan şirket kasasına çekildi!`);
          helpers.saveGame();
          helpers.updateHUD();
          renderBankModal(data, helpers);
        });
      }

      const payBtn = document.getElementById("btnBankPayoffLoan");
      if (payBtn && v16.activeLoan) {
        payBtn.addEventListener("click", () => {
          const payoff = v16.activeLoan.remainingDays * v16.activeLoan.dailyPay;
          helpers.payForBusiness(payoff, "Ticari Kredi Erken Kapama", () => {
            v16.activeLoan = null;
            helpers.sfx.perfectHit();
            helpers.showToast("✅ Ticari kredi borcunun tamamı kapatıldı!");
            helpers.saveGame();
            helpers.updateHUD();
            renderBankModal(data, helpers);
          });
        });
      }

      body.querySelectorAll(".bank-loan-take-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ln = loanOffers.find((x) => x.key === btn.dataset.lkey);
          if (!ln || v16.activeLoan) return;
          data.cash += ln.amount;
          v16.activeLoan = { key: ln.key, name: ln.name, remainingDays: ln.days, dailyPay: ln.dailyPay };
          helpers.sfx.cashRegister();
          helpers.showToast(`🏦 +${ln.amount.toLocaleString("tr-TR")} ₺ kredi şirket kasasına yatırıldı!`);
          helpers.saveGame();
          helpers.updateHUD();
          renderBankModal(data, helpers);
        });
      });
      return;
    }

    // =====================================================================
    // SEKME 2: 🏦 KENDİ YATIRIM & KREDİ BANKAN (ESNAFA FAİZLİ KREDİ VER!)
    // =====================================================================
    if (currentBankTab === "mybank") {
      const stage = R29 ? R29.getPlayerStage(data) : { num: 1 };
      const hasBankTower = !!(
        emp.extraLands &&
        Object.values(emp.extraLands).some((st) => st && st.owned && st.projectKey === "banktower")
      );
      const canUnlockBank = hasBankTower || stage.num >= 3;
      const lendingPacks = (R29 && R29.LENDING_PACKS) || [];
      const activeOut = (v29.playerBank && v29.playerBank.activeLoansOut) || [];
      const dailyReturnSum = activeOut.reduce((s, x) => s + (x.dailyReturn || 0), 0);

      let contentHtml = "";
      if (!v29.playerBank.unlocked) {
        contentHtml = `
          ${uiCard({
            id: "bankUnlockMyBankBtn",
            emoji: "🏦",
            title: "Kendi Yatırım & Kredi Bankanı Kur",
            gain: "Esnafa & Sanayiciye Faizle Kredi Ver (+%40–%54 Kâr)",
            desc: hasBankTower
              ? "✅ Finans & Banka Kulen hazır! Kendi bankanı hemen açabilirsin."
              : "Şehir esnafına, müteahhitlere ve sanayiciye kredi kullandırıp her gün yüksek faiz tahsil et.",
            gold: canUnlockBank,
            disabled: !canUnlockBank,
            btnText: canUnlockBank ? "🏦 Banka Lisansını Aç • 85.000 ₺" : "🔒 Aşama 3 veya Finans Kulesi Gerekli"
          })}
        `;
      } else {
        const activeListHtml =
          activeOut.length > 0
            ? `
              <div class="rep-section" style="border-color:#22c55e; margin-bottom:10px;">
                <div style="font-size:12px; font-weight:900; color:#86efac; margin-bottom:5px;">📋 TAHSİLATA DEVAM EDEN KREDİLER (+${dailyReturnSum.toLocaleString("tr-TR")} ₺/gün)</div>
                ${activeOut
                  .map(
                    (lo) => `
                  <div class="rep-row" style="font-size:12px;">
                    <span>${lo.name}</span>
                    <strong style="color:#4ade80;">+${lo.dailyReturn.toLocaleString("tr-TR")} ₺/gün (${lo.daysLeft}g kaldı)</strong>
                  </div>
                `
                  )
                  .join("")}
              </div>
            `
            : "";

        contentHtml = `
          <div class="v32-alert-strip info">
            <span>🏦 Verilen Aktif Krediler: <strong>${activeOut.length} / 4 Paket</strong></span>
            <span style="font-size:11px;">Her gün sonu faiziyle kasaya yatar</span>
          </div>
          ${activeListHtml}
          <div class="v32-sec-hdr">💼 MÜŞTERİLERE KREDİ KULLANDIR</div>
          ${lendingPacks
            .map((lp) =>
              uiCard({
                emoji: lp.emoji,
                title: lp.name,
                gain: `${lp.days} Günde Toplam +${lp.totalBack.toLocaleString("tr-TR")} ₺`,
                sub: `Günlük Tahsilat: +${lp.dailyReturn.toLocaleString("tr-TR")} ₺`,
                desc: lp.desc,
                disabled: activeOut.length >= 4,
                cls: "bank-lend-pack-btn",
                attrs: `data-lkey="${lp.key}"`,
                btnText: activeOut.length >= 4 ? "4 KREDİ LİMİTİ DOLU" : `Kredi Ver • ${lp.principal.toLocaleString("tr-TR")} ₺`
              })
            )
            .join("")}
        `;
      }

      body.innerHTML = `${heistBanner}${contentHtml}`;
      bindHeistBtn();

      const ubBtn = document.getElementById("bankUnlockMyBankBtn");
      if (ubBtn && canUnlockBank && !v29.playerBank.unlocked) {
        ubBtn.addEventListener("click", () => {
          helpers.payForBusiness(85000, "Kendi Yatırım & Kredi Bankan", () => {
            v29.playerBank.unlocked = true;
            helpers.sfx.perfectHit();
            helpers.showToast("🏦 Kendi Yatırım & Kredi Bankan resmen hizmete açıldı!");
            helpers.saveGame();
            helpers.updateHUD();
            renderBankModal(data, helpers);
          });
        });
      }

      body.querySelectorAll(".bank-lend-pack-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const lp = lendingPacks.find((x) => x.key === btn.dataset.lkey);
          if (!lp || v29.playerBank.activeLoansOut.length >= 4) return;
          helpers.payForBusiness(lp.principal, lp.name, () => {
            v29.playerBank.activeLoansOut.push({
              key: lp.key,
              name: lp.name,
              dailyReturn: lp.dailyReturn,
              daysLeft: lp.days
            });
            helpers.sfx.cashRegister();
            helpers.showToast(`🏦 Kredi kullandırıldı! Günde +${lp.dailyReturn.toLocaleString("tr-TR")} ₺ tahsil edilecek.`);
            helpers.saveGame();
            helpers.updateHUD();
            renderBankModal(data, helpers);
          });
        });
      });
      return;
    }

    // =====================================================================
    // SEKME 3: 🪙 CANLI ALTIN & DÖVİZ GİŞESİ + 🔔 HALKA ARZ (IPO) & 📈 BORSA
    // =====================================================================
    if (currentBankTab === "markets") {
      const jw = v29.jewelry;
      const goldVal = Math.round((jw.goldGrams || 0) * (jw.goldPrice || 2850));
      const fxVal = Math.round((jw.fxUnits || 0) * (jw.fxPrice || 36));
      const myVal = H16 ? H16.calcPlayerHoldingValue(data) : Math.round(data.cash || 0);
      const minIpo = (H16 && H16.IPO_MIN_HOLDING_VALUE) || 100000;
      const ipoBonus = Math.round(myVal * 0.2);

      const stocksList = (EMP && EMP.INITIAL_STOCKS) || [];
      const portfolioVal = EMP && EMP.calcPortfolioValue ? EMP.calcPortfolioValue(emp) : 0;
      const hasTechPark = !!(
        emp.extraLands &&
        Object.values(emp.extraLands).some((s) => s && s.owned && s.projectKey === "techpark")
      );
      const zeroFee = !!(emp.electronics && emp.electronics.laptop) || hasTechPark;

      const ipoHtml = v16.ipoLaunched
        ? `
          <div class="rep-section" style="border-color:#facc15; background:linear-gradient(180deg, rgba(245,158,11,0.16), rgba(15,23,42,0.95)); margin-bottom:10px;">
            <div class="rep-row"><span>🔔 Holding Hissen (<strong>SONH</strong>):</span><strong style="color:#fde047; font-size:15px;">${v16.ipoStockPrice} ₺</strong></div>
            <div class="rep-row"><span>💰 Günlük Patron Temettüsü:</span><span class="val-pos">+${Math.round(v16.ipoStockPrice * 3.5).toLocaleString("tr-TR")} ₺ / gün (Şahsi)</span></div>
            <p style="font-size:11.5px; color:#cbd5e1; margin-top:4px;">Yeni arazi ve tesis kurdukça SONH hissen yükselir ve günlük temettün büyür!</p>
          </div>
        `
        : `
          <div class="rep-section" style="border-color:#38bdf8; margin-bottom:10px;">
            <h4>🔔 HOLDİNGİNİ HALKA ARZ ET (BORSA KODU: SONH)</h4>
            <p style="font-size:12px; color:#cbd5e1; margin-bottom:8px;">
              Holding değerin <strong>${minIpo.toLocaleString("tr-TR")} ₺</strong>'yi geçtiğinde şirketini borsaya açıp anında <strong>+${ipoBonus.toLocaleString("tr-TR")} ₺</strong> yatırım fonu ve her gün şahsi temettü kazan!
            </p>
            <button id="btnBankLaunchIpo" class="v32-btn ${myVal >= minIpo ? "gold" : "locked"}" ${myVal >= minIpo ? "" : "disabled"}>
              ${myVal >= minIpo ? `🔔 ŞİRKETİ HALKA ARZ ET (+${ipoBonus.toLocaleString("tr-TR")} ₺ FON!)` : `🔒 Holding Değeri: ${myVal.toLocaleString("tr-TR")} / ${minIpo.toLocaleString("tr-TR")} ₺`}
            </button>
          </div>
        `;

      const stockCardsHtml = stocksList
        .map((s) => {
          const st = emp.stocks && emp.stocks[s.sym];
          if (!st) return "";
          const diff = st.price - st.prev;
          const pct = st.prev > 0 ? ((diff / st.prev) * 100).toFixed(1) : "0.0";
          const up = diff >= 0;
          const pnl = st.shares > 0 ? Math.round((st.price - st.avgCost) * st.shares) : 0;
          return `
            <div class="stock-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div>
                  <div style="font-weight:900; font-size:13.5px; color:#fff;">${s.sym} <span style="font-size:11px; color:#94a3b8; font-weight:700;">${s.name}</span></div>
                  <div style="font-size:11.5px; color:#cbd5e1;">Portföy: <strong>${st.shares} lot</strong> ${st.shares > 0 ? `(${pnl >= 0 ? "+" : ""}${pnl}₺)` : ""}</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-weight:900; font-size:15px; color:#fde047;">${st.price} ₺</div>
                  <div style="font-size:11px; font-weight:900; color:${up ? "#4ade80" : "#f87171"};">${up ? "▲" : "▼"} %${Math.abs(Number(pct))}</div>
                </div>
              </div>
              <div class="stock-actions">
                <button class="stk-btn buy bank-stk-btn" data-sym="${s.sym}" data-act="buy1">+1 Al</button>
                <button class="stk-btn buy bank-stk-btn" data-sym="${s.sym}" data-act="buy5">+5 Al</button>
                <button class="stk-btn sell bank-stk-btn" data-sym="${s.sym}" data-act="sell1">-1 Sat</button>
                <button class="stk-btn sell bank-stk-btn" data-sym="${s.sym}" data-act="sellall">Tümü Sat</button>
              </div>
            </div>
          `;
        })
        .join("");

      body.innerHTML = `
        ${heistBanner}
        <div class="v32-sec-hdr">🪙 CANLI ALTIN &amp; 💵 DÖVİZ GİŞESİ (ŞİRKET HESABI)</div>
        <div class="rep-section" style="border-color:#facc15; margin-bottom:10px;">
          <div class="rep-row">
            <span>🪙 Gram Altın: <strong>${jw.goldPrice.toLocaleString("tr-TR")} ₺</strong></span>
            <span>Altın Kasan: <strong style="color:#fde047;">${jw.goldGrams} Gr (${goldVal.toLocaleString("tr-TR")} ₺)</strong></span>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:5px; margin:6px 0 8px;">
            <button id="bankBuyGold10" class="sal-btn" style="font-size:11px; padding:6px 4px;">🪙 +10 Gr (${(jw.goldPrice * 10).toLocaleString("tr-TR")}₺)</button>
            <button id="bankBuyGold50" class="sal-btn" style="font-size:11px; padding:6px 4px;">🪙 +50 Gr (${(jw.goldPrice * 50).toLocaleString("tr-TR")}₺)</button>
            <button id="bankSellGoldAll" class="sal-btn" style="font-size:11px; padding:6px 4px; border-color:#22c55e; color:#86efac;" ${jw.goldGrams <= 0 ? "disabled" : ""}>💰 Bozdur</button>
          </div>
          <div class="rep-row" style="border-top:1px solid #334155; padding-top:6px;">
            <span>💵 Dolar Kuru: <strong>${jw.fxPrice} ₺</strong></span>
            <span>Döviz Hesabı: <strong style="color:#38bdf8;">${jw.fxUnits.toLocaleString("tr-TR")} $ (${fxVal.toLocaleString("tr-TR")} ₺)</strong></span>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:5px; margin-top:6px;">
            <button id="bankBuyFx500" class="sal-btn" style="font-size:11px; padding:6px 4px;">💵 +500 $ (${Math.round(jw.fxPrice * 500).toLocaleString("tr-TR")}₺)</button>
            <button id="bankBuyFx2500" class="sal-btn" style="font-size:11px; padding:6px 4px;">💵 +2.500 $ (${Math.round(jw.fxPrice * 2500).toLocaleString("tr-TR")}₺)</button>
            <button id="bankSellFxAll" class="sal-btn" style="font-size:11px; padding:6px 4px; border-color:#22c55e; color:#86efac;" ${jw.fxUnits <= 0 ? "disabled" : ""}>💰 Bozdur</button>
          </div>
        </div>

        <div class="v32-sec-hdr">🔔 HALKA ARZ (IPO) &amp; 📈 BORSA YATIRIM MASASI</div>
        ${ipoHtml}

        <div class="phone-news-bar">${emp.stockNews || "📰 Piyasalarda işlem hacmi yüksek seyrediyor."}</div>
        <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:800; color:#cbd5e1; margin-bottom:7px;">
          <span>💳 Şahsi Bakiye: <strong style="color:#4ade80;">${Math.round(emp.personalCash || 0).toLocaleString("tr-TR")} ₺</strong></span>
          <span>📈 Hisse Portföyü: <strong style="color:#38bdf8;">${portfolioVal.toLocaleString("tr-TR")} ₺</strong></span>
        </div>
        ${stockCardsHtml}
        ${zeroFee ? `<div style="font-size:11px; color:#4ade80; text-align:center; margin-top:4px;">✅ VIP Yatırım Hesabı Aktif: %0 Borsa Komisyonu!</div>` : ""}
      `;

      bindHeistBtn();

      const buyGold = (grams) => {
        const cost = jw.goldPrice * grams;
        helpers.payForBusiness(cost, `${grams} Gram Altın Alımı`, () => {
          jw.goldGrams += grams;
          helpers.sfx.cashRegister();
          helpers.showToast(`🪙 Banka kasasına +${grams} Gram Altın eklendi!`);
          helpers.saveGame();
          helpers.updateHUD();
          renderBankModal(data, helpers);
        });
      };
      document.getElementById("bankBuyGold10").addEventListener("click", () => buyGold(10));
      document.getElementById("bankBuyGold50").addEventListener("click", () => buyGold(50));
      document.getElementById("bankSellGoldAll").addEventListener("click", () => {
        if (jw.goldGrams <= 0) return helpers.showToast("Bozdurulacak altın yok!");
        const val = Math.round(jw.goldGrams * jw.goldPrice);
        jw.goldGrams = 0;
        data.cash += val;
        helpers.sfx.cashRegister();
        helpers.showToast(`🪙 Altınlar güncel kurdan bozduruldu: +${val.toLocaleString("tr-TR")} ₺!`);
        helpers.saveGame();
        helpers.updateHUD();
        renderBankModal(data, helpers);
      });

      const buyFx = (usd) => {
        const cost = Math.round(jw.fxPrice * usd);
        helpers.payForBusiness(cost, `${usd} $ Döviz Alımı`, () => {
          jw.fxUnits += usd;
          helpers.sfx.cashRegister();
          helpers.showToast(`💵 Döviz hesabına +${usd.toLocaleString("tr-TR")} $ eklendi!`);
          helpers.saveGame();
          helpers.updateHUD();
          renderBankModal(data, helpers);
        });
      };
      document.getElementById("bankBuyFx500").addEventListener("click", () => buyFx(500));
      document.getElementById("bankBuyFx2500").addEventListener("click", () => buyFx(2500));
      document.getElementById("bankSellFxAll").addEventListener("click", () => {
        if (jw.fxUnits <= 0) return helpers.showToast("Bozdurulacak döviz yok!");
        const val = Math.round(jw.fxUnits * jw.fxPrice);
        jw.fxUnits = 0;
        data.cash += val;
        helpers.sfx.cashRegister();
        helpers.showToast(`💵 Döviz güncel kurdan bozduruldu: +${val.toLocaleString("tr-TR")} ₺!`);
        helpers.saveGame();
        helpers.updateHUD();
        renderBankModal(data, helpers);
      });

      const ipoBtn = document.getElementById("btnBankLaunchIpo");
      if (ipoBtn) {
        ipoBtn.addEventListener("click", () => {
          const curVal = H16 ? H16.calcPlayerHoldingValue(data) : 0;
          if (v16.ipoLaunched || curVal < minIpo) return;
          const bonusNow = Math.round(curVal * 0.2);
          v16.ipoLaunched = true;
          v16.ipoStockPrice = Math.max(120, Math.round(curVal / 1200));
          v16.ipoPrevPrice = v16.ipoStockPrice;
          data.cash += bonusNow;
          v16.xp = (v16.xp || 0) + 250;
          helpers.sfx.perfectHit();
          helpers.showToast(`🔔 SONH Halka Arz Edildi! Şirket kasasına +${bonusNow.toLocaleString("tr-TR")} ₺ fon girdi!`);
          helpers.saveGame();
          helpers.updateHUD();
          renderBankModal(data, helpers);
        });
      }

      body.querySelectorAll(".bank-stk-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sym = btn.dataset.sym;
          const act = btn.dataset.act;
          const st = emp.stocks && emp.stocks[sym];
          if (!st) return;
          const feeRate = zeroFee ? 0 : 0.02;

          if (act === "buy1" || act === "buy5") {
            const qty = act === "buy5" ? 5 : 1;
            const totalCost = Math.round(st.price * qty * (1 + feeRate));
            if ((emp.personalCash || 0) < totalCost) {
              helpers.sfx.burnFail();
              return helpers.showToast(`Hisse alımı için şahsi cüzdanda ${totalCost.toLocaleString("tr-TR")} ₺ gerekli! (Maaş & Hazine sekmesinden aktarabilirsin)`);
            }
            const oldVal = st.shares * st.avgCost;
            emp.personalCash -= totalCost;
            st.shares += qty;
            st.avgCost = (oldVal + st.price * qty) / st.shares;
            helpers.sfx.cashRegister();
          } else {
            if (st.shares <= 0) return helpers.showToast("Satacak hissen yok!");
            const qty = act === "sellall" ? st.shares : 1;
            const gain = Math.round(st.price * qty * (1 - feeRate));
            st.shares -= qty;
            if (st.shares === 0) st.avgCost = 0;
            emp.personalCash += gain;
            helpers.sfx.cashRegister();
          }
          if (H16 && H16.recordQuestAction) H16.recordQuestAction(data, "stock");
          helpers.saveGame();
          helpers.updateHUD();
          renderBankModal(data, helpers);
        });
      });
      return;
    }

    // =====================================================================
    // SEKME 4: 💼 ŞİRKET KASASI ↔ ŞAHSİ CÜZDAN AKTARIMI, MAAŞ & BİLANÇO
    // =====================================================================
    const sal = EMP && EMP.calcSalaryBreakdown ? EMP.calcSalaryBreakdown(emp) : { stationSal: emp.dailySalary || 0, parkingSal: 0, land2Sal: 0, land3Sal: 0, extraSal: 0, total: emp.dailySalary || 0 };
    const dailyRent = EMP && EMP.calcDailyRent ? EMP.calcDailyRent(emp) : 0;
    const stationPresets = [0, 200, 500, 1000, 1500, 2000];

    body.innerHTML = `
      ${heistBanner}
      <div class="mall-summary-bar" style="margin-bottom:10px;">
        <div class="mall-stat-pill"><span class="lbl">💵 ŞİRKET KASASI</span><span class="val" style="color:#4ade80;">${Math.round(data.cash || 0).toLocaleString("tr-TR")} ₺</span></div>
        <div class="mall-stat-pill"><span class="lbl">💳 ŞAHSİ CÜZDAN</span><span class="val" style="color:#38bdf8;">${Math.round(emp.personalCash || 0).toLocaleString("tr-TR")} ₺</span></div>
        <div class="mall-stat-pill"><span class="lbl">💼 GÜNLÜK MAAŞ</span><span class="val" style="color:#fde047;">+${sal.total.toLocaleString("tr-TR")} ₺</span></div>
      </div>

      <div class="v32-sec-hdr">🔀 HESAPLAR ARASI ANINDA PARA AKTARIMI</div>
      <div class="rep-section" style="border-color:#38bdf8; margin-bottom:10px;">
        <div style="font-size:12px; font-weight:900; color:#bae6fd; margin-bottom:5px;">💵 Şirket Kasasından ➔ 💳 Şahsi Cüzdana Kâr Payı Çek:</div>
        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:6px; margin-bottom:9px;">
          <button class="sal-btn bank-xfer-btn" data-dir="toPersonal" data-amt="1000">+1.000 ₺</button>
          <button class="sal-btn bank-xfer-btn" data-dir="toPersonal" data-amt="10000">+10.000 ₺</button>
          <button class="sal-btn bank-xfer-btn" data-dir="toPersonal" data-amt="50000">+50.000 ₺</button>
        </div>
        <div style="font-size:12px; font-weight:900; color:#86efac; margin-bottom:5px; border-top:1px solid #334155; padding-top:7px;">💳 Şahsi Cüzdandan ➔ 💵 Şirket Kasasına Sermaye Koy:</div>
        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:6px;">
          <button class="sal-btn bank-xfer-btn" data-dir="toCompany" data-amt="1000">+1.000 ₺</button>
          <button class="sal-btn bank-xfer-btn" data-dir="toCompany" data-amt="10000">+10.000 ₺</button>
          <button class="sal-btn bank-xfer-btn" data-dir="toCompany" data-amt="all" style="border-color:#22c55e; color:#86efac;">Tümünü Koy</button>
        </div>
      </div>

      <div class="v32-sec-hdr">💼 GÜNLÜK PATRON MAAŞI &amp; HAZİNE ÖZETİ</div>
      <div class="rep-section" style="border-color:#22c55e; margin-bottom:10px;">
        <div class="rep-row"><span>⛽ 1. İstasyon Maaşım:</span><span class="val-pos">+${sal.stationSal.toLocaleString("tr-TR")} ₺/gün</span></div>
        <div class="rep-row"><span>🅿️ Otopark &amp; 2. Arazi Maaşım:</span><span class="val-pos">+${(sal.parkingSal + sal.land2Sal).toLocaleString("tr-TR")} ₺/gün</span></div>
        <div class="rep-row"><span>🎡 3.–16. Araziler Holding Maaşım:</span><span class="val-pos">+${(sal.land3Sal + (sal.extraSal || 0)).toLocaleString("tr-TR")} ₺/gün</span></div>
        <div class="rep-row"><span>🏠 Kişisel Emlak &amp; VIP Kiralarım:</span><span class="val-pos">+${dailyRent.toLocaleString("tr-TR")} ₺/gün</span></div>
        <div style="font-size:11.5px; font-weight:800; color:#fde68a; margin:8px 0 5px;">⛽ İstasyon Günlük Maaş Hızlı Ayar:</div>
        <div style="display:flex; flex-wrap:wrap; gap:5px;">
          ${stationPresets
            .map(
              (amt) =>
                `<button class="sal-btn bank-sal-preset ${emp.dailySalary === amt ? "active" : ""}" data-amt="${amt}">${amt.toLocaleString("tr-TR")} ₺</button>`
            )
            .join("")}
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <button id="bankOpenSalaryModalBtn" class="v32-btn muni">🏡 Tüm Maaş &amp; Yaşam</button>
        <button id="bankOpenReportModalBtn" class="v32-btn gold">📊 Günlük Bilanço</button>
      </div>
    `;

    bindHeistBtn();

    body.querySelectorAll(".bank-xfer-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dir = btn.dataset.dir;
        const rawAmt = btn.dataset.amt;
        if (dir === "toPersonal") {
          const amt = Number(rawAmt);
          if ((data.cash || 0) < amt) {
            helpers.sfx.burnFail();
            return helpers.showToast(`Şirket kasasında ${amt.toLocaleString("tr-TR")} ₺ yok!`);
          }
          data.cash -= amt;
          emp.personalCash = (emp.personalCash || 0) + amt;
          helpers.sfx.cashRegister();
          helpers.showToast(`💳 Şahsi cüzdanına +${amt.toLocaleString("tr-TR")} ₺ aktarıldı!`);
        } else {
          const amt = rawAmt === "all" ? Math.floor(emp.personalCash || 0) : Number(rawAmt);
          if (amt <= 0 || (emp.personalCash || 0) < amt) {
            helpers.sfx.burnFail();
            return helpers.showToast("Şahsi cüzdanda aktarılacak yeterli bakiye yok!");
          }
          emp.personalCash -= amt;
          data.cash += amt;
          helpers.sfx.cashRegister();
          helpers.showToast(`💵 Şirket kasasına +${amt.toLocaleString("tr-TR")} ₺ sermaye aktarıldı!`);
        }
        helpers.saveGame();
        helpers.updateHUD();
        renderBankModal(data, helpers);
      });
    });

    body.querySelectorAll(".bank-sal-preset").forEach((btn) => {
      btn.addEventListener("click", () => {
        emp.dailySalary = Number(btn.dataset.amt);
        helpers.sfx.tap();
        helpers.saveGame();
        helpers.updateHUD();
        renderBankModal(data, helpers);
      });
    });

    const salModBtn = document.getElementById("bankOpenSalaryModalBtn");
    if (salModBtn) {
      salModBtn.addEventListener("click", () => {
        document.getElementById("bankCenterModal").classList.add("hidden");
        if (helpers.openPersonalSalary) helpers.openPersonalSalary();
      });
    }
    const repModBtn = document.getElementById("bankOpenReportModalBtn");
    if (repModBtn) {
      repModBtn.addEventListener("click", () => {
        document.getElementById("bankCenterModal").classList.add("hidden");
        if (helpers.openDailyReport) helpers.openDailyReport();
      });
    }
  }

  return {
    setBankTab,
    openBankModal,
    renderBankModal,
    hasBankAlert
  };
})();
