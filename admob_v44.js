// Şehir Patronu v44.0 — Google AdMob Entegrasyonu (@capacitor-community/admob)
// Güvenli: Yalnızca Android Capacitor içinde çalışır; tarayıcıda sessizce devre dışı kalır (0 hata).
window.AdMobV44 = (function () {
  const CONFIG = {
    appId: "ca-app-pub-4620185704256647~9707101952",
    rewardedId: "ca-app-pub-4620185704256647/9937881294",
    interstitialId: "ca-app-pub-4620185704256647/8356819275"
  };

  let initialized = false;
  let interstitialReady = false;
  let rewardedReady = false;
  let busy = false;
  let lastInterstitialMs = 0;

  function getPlugin() {
    try {
      const cap = typeof window !== "undefined" ? window.Capacitor : null;
      if (!cap || (typeof cap.isNativePlatform === "function" && !cap.isNativePlatform())) {
        return null;
      }
      if (cap.Plugins && cap.Plugins.AdMob) return cap.Plugins.AdMob;
    } catch (_) {}
    return null;
  }

  function isAvailable() {
    return !!getPlugin();
  }

  async function prepareInterstitial() {
    const plugin = getPlugin();
    if (!plugin || interstitialReady) return;
    try {
      await plugin.prepareInterstitial({ adId: CONFIG.interstitialId, isTesting: false });
      interstitialReady = true;
    } catch (_) {
      interstitialReady = false;
    }
  }

  async function prepareRewarded() {
    const plugin = getPlugin();
    if (!plugin || rewardedReady) return;
    try {
      await plugin.prepareRewardVideoAd({ adId: CONFIG.rewardedId, isTesting: false });
      rewardedReady = true;
    } catch (_) {
      rewardedReady = false;
    }
  }

  async function init() {
    if (initialized) return;
    const plugin = getPlugin();
    if (!plugin) return;
    initialized = true;
    try {
      await plugin.initialize({ initializeForTesting: false });
      prepareRewarded();
      prepareInterstitial();
    } catch (_) {
      initialized = false;
    }
  }

  async function showRewarded(onReward, onFail) {
    const plugin = getPlugin();
    if (!plugin || busy) {
      if (onFail) onFail("Reklam şu an hazır değil.");
      return false;
    }
    busy = true;
    try {
      if (!initialized) await init();
      if (!rewardedReady) {
        await plugin.prepareRewardVideoAd({ adId: CONFIG.rewardedId, isTesting: false });
        rewardedReady = true;
      }
      const res = await plugin.showRewardVideoAd();
      rewardedReady = false;
      busy = false;
      setTimeout(prepareRewarded, 2500);
      if (res && (res.amount > 0 || res.type)) {
        if (onReward) onReward(res);
        return true;
      }
      if (onReward) onReward({ amount: 1, type: "Reward" });
      return true;
    } catch (_) {
      rewardedReady = false;
      busy = false;
      setTimeout(prepareRewarded, 4000);
      if (onFail) onFail("Reklam yüklenemedi, internet bağlantını kontrol edip tekrar dene.");
      return false;
    }
  }

  async function maybeShowInterstitial(dayNumber, skippedBecauseRewarded) {
    const plugin = getPlugin();
    if (!plugin || busy || skippedBecauseRewarded) return false;
    if ((dayNumber || 1) < 3 || (dayNumber || 1) % 3 !== 0) return false;
    const now = Date.now();
    if (now - lastInterstitialMs < 120000) return false; // En az 2 dakika aralık
    busy = true;
    try {
      if (!initialized) await init();
      if (!interstitialReady) {
        await plugin.prepareInterstitial({ adId: CONFIG.interstitialId, isTesting: false });
        interstitialReady = true;
      }
      await plugin.showInterstitial();
      interstitialReady = false;
      lastInterstitialMs = Date.now();
      busy = false;
      setTimeout(prepareInterstitial, 3000);
      return true;
    } catch (_) {
      interstitialReady = false;
      busy = false;
      setTimeout(prepareInterstitial, 5000);
      return false;
    }
  }

  // Uygulama açılışında arka planda hazırla
  if (typeof window !== "undefined") {
    setTimeout(() => { init(); }, 1800);
  }

  return {
    CONFIG,
    init,
    isAvailable,
    showRewarded,
    maybeShowInterstitial
  };
})();
