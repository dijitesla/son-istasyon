// Son İstasyon v10.0 — Yumuşak, Rahatsız Etmeyen Modern Ses Motoru (Yağmur Sesi Kaldırıldı!)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicOn = false; // Varsayılan sakin sessiz başlangıç; oyuncu isterse 🎵 ile yumuşak ambiyans açar
    this.musicTimer = null;
    this.chordStep = 0;
    this.radioChannel = "off"; // "off" | "karadeniz" | "pop" | "news"
    this.radioTimer = null;
    this.radioStep = 0;
    this.lastPumpTick = 0;
    this.lastCashSound = 0;
    this._hasGesture = false;
    if (typeof window !== "undefined" && window.addEventListener) {
      const unlock = () => { this._hasGesture = true; };
      window.addEventListener("pointerdown", unlock, { once: true, passive: true });
      window.addEventListener("keydown", unlock, { once: true, passive: true });
    }
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  toggleMusic() {
    this.musicOn = !this.musicOn;
    if (this.musicOn) {
      this.startChillMusic();
    } else if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    return this.musicOn;
  }

  vibrate(ms = 15) {
    try {
      if (!this._hasGesture || typeof navigator === "undefined" || !navigator.vibrate || this.muted) return;
      if (navigator.userActivation && !navigator.userActivation.isActive) return;
      navigator.vibrate(ms);
    } catch (_) {}
  }

  // Eski çağrılarla uyumlu ama yağmur/cızırtı sesi TAMAMEN KALDIRILDI!
  startRainAmbience() {
    this.init();
    if (this.musicOn) this.startChillMusic();
  }

  startChillMusic() {
    this.init();
    if (!this.ctx || this.musicTimer || !this.musicOn) return;

    // 8 akorlu çok yumuşak, fısıltı düzeyinde sıcak elektrik piyano ambiyansı
    const chords = [
      [196.0, 246.94, 293.66, 369.99],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 185.0, 220.0, 261.63],
      [130.81, 164.81, 196.0, 246.94],
      [174.61, 220.0, 261.63, 329.63],
      [146.83, 174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66, 349.23],
      [164.81, 207.65, 246.94, 293.66]
    ];

    const playChord = () => {
      if (this.muted || !this.musicOn || !this.ctx) return;
      const notes = chords[this.chordStep % chords.length];
      this.chordStep += 1;
      const now = this.ctx.currentTime;

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(480, now);

        gain.gain.setValueAtTime(0.0001, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.009, now + idx * 0.08 + 0.5);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + 3.4);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + 3.5);
      });
    };

    playChord();
    this.musicTimer = setInterval(playChord, 3800);
  }

  // Yumuşak filtreli, kliksiz sıcak ses üretici (ASLA cızırtılı kare/testere dalgası yok!)
  softTone(freq, duration = 0.14, vol = 0.04, delay = 0, endFreq = null) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1400, now);

    // Yumuşak 10ms açılış + pürüzsüz sönüm (kulak yormaz!)
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  tap() {
    this.softTone(420, 0.055, 0.028, 0, 340);
  }

  doorBell() {
    // Hoş, yumuşak iki notalı karşılama çanı
    this.softTone(523.25, 0.18, 0.036, 0);
    this.softTone(659.25, 0.24, 0.032, 0.11);
  }

  pumpTick(pitch = 320) {
    // Sadece 240ms arayla çok hafif yumuşak dolum tıklaması
    const now = Date.now();
    if (now - this.lastPumpTick < 240) return;
    this.lastPumpTick = now;
    const clamped = Math.min(480, Math.max(240, pitch * 0.75));
    this.softTone(clamped, 0.045, 0.016, 0, clamped * 1.08);
  }

  cashRegister() {
    // Çok sık üst üste çalmasını önle (280ms koruma) + yumuşak kalimba/marimba tınısı
    const now = Date.now();
    if (now - this.lastCashSound < 280) return;
    this.lastCashSound = now;
    this.softTone(587.33, 0.11, 0.035, 0);
    this.softTone(880.0, 0.18, 0.032, 0.075);
  }

  perfectHit() {
    this.vibrate(15);
    this.softTone(523.25, 0.12, 0.038, 0);
    this.softTone(659.25, 0.14, 0.038, 0.08);
    this.softTone(783.99, 0.24, 0.036, 0.16);
  }

  coffeeBrew() {
    this.softTone(310, 0.15, 0.028, 0, 420);
    this.softTone(460, 0.18, 0.026, 0.12, 540);
  }

  flashlightClick() {
    this.softTone(620, 0.045, 0.024, 0, 480);
  }

  dogBark() {
    this.softTone(290, 0.08, 0.036, 0, 210);
    this.softTone(320, 0.09, 0.034, 0.14, 220);
  }

  dogGrowl() {
    this.softTone(135, 0.22, 0.032, 0, 110);
  }

  burnFail() {
    // Rahatsız edici cızırtı yerine yumuşak tok ahşap uyarı sesi
    this.vibrate(25);
    this.softTone(220, 0.14, 0.042, 0, 165);
    this.softTone(165, 0.18, 0.038, 0.11, 130);
  }

  policeSiren() {
    // Kulağı tırmalamayan kısa ve yumuşak uzaktan siren geçişi
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    this.softTone(490, 0.26, 0.032, 0, 620);
    this.softTone(620, 0.28, 0.028, 0.26, 490);
  }

  carHorn() {
    // Tok ve keyifli çift tonlu patron otomobil kornası ("Bip-Bip!")
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    this.vibrate(18);
    this.softTone(370, 0.13, 0.042, 0);
    this.softTone(466.16, 0.13, 0.038, 0);
    this.softTone(370, 0.22, 0.045, 0.16);
    this.softTone(466.16, 0.22, 0.04, 0.16);
  }

  shipHorn() {
    // Limana yanaşan ihracat gemisi için derin ve tok gemi düdüğü
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    this.vibrate(25);
    this.softTone(110, 0.55, 0.048, 0, 106);
    this.softTone(164.81, 0.55, 0.036, 0.02, 160);
  }

  stadiumGoal() {
    // Gol sevinci / stadyum zafer akoru
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    this.vibrate(30);
    this.softTone(523.25, 0.16, 0.042, 0);
    this.softTone(659.25, 0.16, 0.042, 0.1);
    this.softTone(783.99, 0.18, 0.042, 0.2);
    this.softTone(1046.5, 0.36, 0.045, 0.3);
  }

  newsChime() {
    // Karadeniz Ana Haber Son Dakika bülten sinyali
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    this.softTone(523.25, 0.11, 0.032, 0);
    this.softTone(659.25, 0.11, 0.032, 0.09);
    this.softTone(880.0, 0.22, 0.034, 0.18);
  }

  playCityAmbience(kind = "city") {
    // Çok hafif yaşayan şehir & Karadeniz sahil esintisi (kulak yormaz)
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    if (kind === "sea") {
      this.softTone(640, 0.2, 0.011, 0, 520);
      this.softTone(196, 0.45, 0.009, 0.06, 184);
    } else {
      this.softTone(329.63, 0.28, 0.009, 0, 293.66);
    }
  }

  setRadioChannel(chKey) {
    this.radioChannel = chKey || "off";
    if (this.radioTimer) {
      clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
    this.radioStep = 0;
    if (this.radioChannel === "off") return this.radioChannel;

    // Radyo açıldığında arka plan ambiyans müziği çakışmasın
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
      this.musicOn = false;
    }

    this.init();
    if (!this.ctx) return this.radioChannel;

    if (this.radioChannel === "karadeniz") {
      // Karadeniz FM: Yumuşak sahil & yayla ezgisi motifi
      const melody = [293.66, 329.63, 349.23, 392.0, 440.0, 392.0, 349.23, 329.63];
      const tick = () => {
        if (this.muted || this.radioChannel !== "karadeniz" || !this.ctx) return;
        const base = melody[this.radioStep % melody.length];
        const next = melody[(this.radioStep + 1) % melody.length];
        this.radioStep += 1;
        this.softTone(base, 0.26, 0.018, 0);
        this.softTone(next, 0.24, 0.016, 0.22);
        this.softTone(146.83, 0.45, 0.01, 0);
      };
      tick();
      this.radioTimer = setInterval(tick, 950);
    } else if (this.radioChannel === "pop") {
      // Otoyol Pop & Chill FM: Sıcak akor yürüyüşü
      const popChords = [
        [261.63, 329.63, 392.0],
        [220.0, 261.63, 329.63],
        [174.61, 220.0, 261.63],
        [196.0, 246.94, 293.66]
      ];
      const tick = () => {
        if (this.muted || this.radioChannel !== "pop" || !this.ctx) return;
        const ch = popChords[this.radioStep % popChords.length];
        this.radioStep += 1;
        ch.forEach((f, idx) => this.softTone(f, 0.75, 0.013, idx * 0.07));
      };
      tick();
      this.radioTimer = setInterval(tick, 1800);
    } else if (this.radioChannel === "news") {
      // Ekonomi & Haber FM: Zarif haber stüdyosu motifi
      const newsNotes = [440.0, 523.25, 659.25, 523.25];
      const tick = () => {
        if (this.muted || this.radioChannel !== "news" || !this.ctx) return;
        newsNotes.forEach((f, idx) => this.softTone(f, 0.16, 0.014, idx * 0.14));
      };
      tick();
      this.radioTimer = setInterval(tick, 4200);
    }
    return this.radioChannel;
  }
}

window.sfx = new SoundEngine();
