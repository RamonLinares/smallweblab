// Procedural Web Audio ASMR & Tactile Sound Engine for PoreZen
// Zero external audio files required — crisp, low-latency synthesized foley & spa harmonics.

export class AsmrAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.noiseBuffer = null;

    // Continuous nodes for sustained tension / ribbon coiling / hydro-vac
    this.tensionOsc = null;
    this.tensionGain = null;
    this.vacGain = null;
    this.vacFilter = null;
    this.vacNoise = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.createNoiseBuffer();
  }

  createNoiseBuffer() {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    // Pink-ish warm filtered noise for soothing spa mist & soft cotton swipes
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }
    this.noiseBuffer = buffer;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.enabled) {
      this.stopTension();
      this.stopVacuum();
    } else {
      this.init();
    }
  }

  // Subtle sustained pressure / ribbon extrusion hum
  updateTension(progress, isRibbon = false) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    if (!this.tensionOsc) {
      this.tensionOsc = this.ctx.createOscillator();
      this.tensionGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;

      this.tensionOsc.type = isRibbon ? 'triangle' : 'sine';
      this.tensionOsc.frequency.setValueAtTime(110, now);
      this.tensionGain.gain.setValueAtTime(0.0001, now);

      this.tensionOsc.connect(filter);
      filter.connect(this.tensionGain);
      this.tensionGain.connect(this.ctx.destination);
      this.tensionOsc.start(now);
    }

    const baseFreq = isRibbon ? 155 : 105;
    const span = isRibbon ? 290 : 160;
    const targetFreq = baseFreq + Math.min(1.2, progress) * span;
    const targetGain = Math.min(0.065, 0.012 + progress * 0.05);

    this.tensionOsc.frequency.setTargetAtTime(targetFreq, now, 0.04);
    this.tensionGain.gain.setTargetAtTime(targetGain, now, 0.04);
  }

  stopTension() {
    if (!this.tensionOsc || !this.ctx) return;
    const now = this.ctx.currentTime;
    try {
      this.tensionGain.gain.setTargetAtTime(0.0001, now, 0.03);
      const osc = this.tensionOsc;
      setTimeout(() => {
        try { osc.stop(); osc.disconnect(); } catch {}
      }, 90);
    } catch {}
    this.tensionOsc = null;
    this.tensionGain = null;
  }

  // The signature ultra-satisfying ASMR POP!
  playPop(kind = 'whitehead', combo = 0) {
    this.stopTension();
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const pitchBoost = Math.min(1.45, 1 + combo * 0.035);

    // Primary resonant bubble-pop oscillator
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    if (kind === 'whitehead' || kind === 'angry') {
      // Crisp, juicy snap-pop (upward chirp into sudden drop)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280 * pitchBoost, now);
      osc.frequency.exponentialRampToValueAtTime(760 * pitchBoost, now + 0.028);
      osc.frequency.exponentialRampToValueAtTime(135, now + 0.095);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.009);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    } else if (kind === 'blackhead' || kind === 'milium') {
      // Deep, clean cork-plop *thwip!*
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(195 * pitchBoost, now);
      osc.frequency.exponentialRampToValueAtTime(520 * pitchBoost, now + 0.036);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.11);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    } else if (kind === 'ribbon') {
      // Resonant root-release *BLOOP-POP!* + zen sparkle
      osc.type = 'sine';
      osc.frequency.setValueAtTime(170, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.16);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.32, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      this.playZenSparkle(587.33); // D5 gentle chime
    } else {
      // Micro-filament rapid *plip!*
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420 * pitchBoost, now);
      osc.frequency.exponentialRampToValueAtTime(980 * pitchBoost, now + 0.022);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    }

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);

    // Subtle crisp transient snap click for realism
    if (this.noiseBuffer && kind !== 'filament') {
      const snap = this.ctx.createBufferSource();
      snap.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1850;
      bp.Q.value = 2.4;
      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(0.14, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
      snap.connect(bp);
      bp.connect(sGain);
      sGain.connect(this.ctx.destination);
      snap.start(now, Math.random() * 0.5, 0.035);
    }
  }

  // Delicate sterile micro-lancet pierce sound (*tink-snip*)
  playLancet() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1680, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // Soft warning thud when squeezing a sealed pore without lancing
  playSealedBump() {
    this.stopTension();
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(82, now + 0.11);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  // Hydro-vacuum gentle water-suction hum
  startVacuum() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx || !this.noiseBuffer || this.vacNoise) return;

    const now = this.ctx.currentTime;
    this.vacNoise = this.ctx.createBufferSource();
    this.vacNoise.buffer = this.noiseBuffer;
    this.vacNoise.loop = true;

    this.vacFilter = this.ctx.createBiquadFilter();
    this.vacFilter.type = 'bandpass';
    this.vacFilter.frequency.setValueAtTime(520, now);
    this.vacFilter.Q.value = 3.2;

    this.vacGain = this.ctx.createGain();
    this.vacGain.gain.setValueAtTime(0.001, now);
    this.vacGain.gain.setTargetAtTime(0.11, now, 0.06);

    this.vacNoise.connect(this.vacFilter);
    this.vacFilter.connect(this.vacGain);
    this.vacGain.connect(this.ctx.destination);
    this.vacNoise.start(now);
  }

  stopVacuum() {
    if (!this.vacNoise || !this.ctx) return;
    const now = this.ctx.currentTime;
    try {
      this.vacGain.gain.setTargetAtTime(0.0001, now, 0.04);
      const node = this.vacNoise;
      setTimeout(() => {
        try { node.stop(); node.disconnect(); } catch {}
      }, 100);
    } catch {}
    this.vacNoise = null;
    this.vacGain = null;
    this.vacFilter = null;
  }

  // Soft cotton wipe / sweep sound
  playWipe() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx || !this.noiseBuffer) return;

    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.09);
    filter.Q.value = 1.1;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now, Math.random() * 0.6, 0.14);
  }

  // Cooling Aloe Mist spritz (*pssshhhh* + harmonic shimmer)
  playMist() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx || !this.noiseBuffer) return;

    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2200, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now, 0, 0.46);

    this.playZenSparkle(523.25);
    setTimeout(() => this.playZenSparkle(659.25), 75);
  }

  // Cute hydrocolloid star patch placement sound
  playPatchStick() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    this.playZenSparkle(659.25); // E5
    setTimeout(() => this.playZenSparkle(880), 55); // A5
  }

  // Warm pentatonic spa chime
  playZenSparkle(freq = 523.25) {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.58);
  }

  // Completion chord when a client achieves glass skin
  playVictoryChord() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // Cmaj7
    notes.forEach((n, idx) => {
      setTimeout(() => this.playZenSparkle(n), idx * 95);
    });
  }
}
