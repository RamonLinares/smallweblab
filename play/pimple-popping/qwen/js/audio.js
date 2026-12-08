/* ============ Pimple Zen — synthesized audio engine ============ */
/* No audio files: every sound is generated with the WebAudio API.   */

const ZenAudio = (() => {
  let ctx = null;
  let master = null;
  let muted = false;
  let ambienceNodes = null;
  let squeezeNodes = null;
  let noiseBuf = null;

  try {
    muted = localStorage.getItem('pimplezen.muted') === '1';
  } catch (e) { /* private mode etc. */ }

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.6;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 6;
      master.connect(comp);
      comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function getNoise() {
    if (!noiseBuf) {
      const len = Math.floor(ctx.sampleRate * 1.5);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        // pink-ish noise: cheap low-pass of white noise
        last = (last + 0.04 * white) / 1.04;
        d[i] = last * 3.2;
      }
    }
    return noiseBuf;
  }

  function env(gainNode, t0, peak, decay) {
    gainNode.gain.setValueAtTime(0.0001, t0);
    gainNode.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t0 + 0.006);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
  }

  /* --- The pop: noise burst + sub thump + wet squelch --- */
  function pop(size = 1, angry = false) {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const vol = angry ? 0.5 : 0.42;

    // burst of filtered noise
    const src = ctx.createBufferSource();
    src.buffer = getNoise();
    src.playbackRate.value = 0.9 + Math.random() * 0.3;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(angry ? 1400 : 950 * size, t);
    bp.frequency.exponentialRampToValueAtTime(angry ? 250 : 180, t + 0.1);
    const g = ctx.createGain();
    env(g, t, vol * size, angry ? 0.16 : 0.1);
    src.connect(bp).connect(g).connect(master);
    src.start(t, Math.random());
    src.stop(t + 0.25);

    // body thump
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const f0 = (angry ? 220 : 300) * (0.85 + Math.random() * 0.3) / size;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(angry ? 45 : 70, t + 0.12);
    const og = ctx.createGain();
    env(og, t, 0.4 * size, 0.14);
    osc.connect(og).connect(master);
    osc.start(t);
    osc.stop(t + 0.2);

    // wet squelch tail
    const sq = ctx.createBufferSource();
    sq.buffer = getNoise();
    sq.playbackRate.value = 0.5;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(700, t + 0.02);
    lp.frequency.exponentialRampToValueAtTime(160, t + 0.22);
    const sg = ctx.createGain();
    env(sg, t + 0.02, 0.12 * size, 0.24);
    sq.connect(lp).connect(sg).connect(master);
    sq.start(t + 0.02, Math.random());
    sq.stop(t + 0.3);
  }

  /* --- Combo ding: soft pentatonic pluck that climbs with combo --- */
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];
  function ding(comboStep = 0) {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const f = SCALE[Math.min(comboStep, SCALE.length - 1)];
    [[f, 0.14, 0.7], [f * 2, 0.05, 0.45]].forEach(([freq, vol, dur]) => {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
  }

  /* --- Continuous squeezing strain while holding --- */
  function squeezeStart() {
    if (!ensure() || squeezeNodes) return;
    const src = ctx.createBufferSource();
    src.buffer = getNoise();
    src.loop = true;
    src.playbackRate.value = 0.7;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 220;
    bp.Q.value = 7;
    const g = ctx.createGain();
    g.gain.value = 0.0001;
    g.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.12);
    src.connect(bp).connect(g).connect(master);
    src.start();
    squeezeNodes = { src, bp, g };
  }

  function squeezeSet(pressure, inflamed) {
    if (!squeezeNodes || !ctx) return;
    const t = ctx.currentTime;
    squeezeNodes.bp.frequency.setTargetAtTime(220 + pressure * 1500 + (inflamed ? 400 : 0), t, 0.05);
    squeezeNodes.g.gain.setTargetAtTime(0.03 + pressure * 0.07, t, 0.06);
  }

  function squeezeStop() {
    if (!squeezeNodes || !ctx) return;
    const { src, g } = squeezeNodes;
    const t = ctx.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(0.0001, t + 0.08);
    try { src.stop(t + 0.1); } catch (e) {}
    squeezeNodes = null;
  }

  /* --- Little negative feedback blips --- */
  function whiff() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(320, t);
    o.frequency.exponentialRampToValueAtTime(180, t + 0.15);
    const g = ctx.createGain();
    env(g, t, 0.08, 0.16);
    o.connect(g).connect(master);
    o.start(t); o.stop(t + 0.2);
  }

  function angry() {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'square';
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(55, t + 0.3);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 500;
    const g = ctx.createGain();
    env(g, t, 0.16, 0.32);
    o.connect(lp).connect(g).connect(master);
    o.start(t); o.stop(t + 0.35);
  }

  function ui(up = true) {
    if (!ensure()) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(up ? 660 : 440, t);
    o.frequency.exponentialRampToValueAtTime(up ? 880 : 330, t + 0.07);
    const g = ctx.createGain();
    env(g, t, 0.07, 0.09);
    o.connect(g).connect(master);
    o.start(t); o.stop(t + 0.12);
  }

  /* --- Ambient zen pad + soft air --- */
  function ambience(on) {
    if (!ensure()) return;
    if (on && !ambienceNodes) {
      const t = ctx.currentTime;
      const bus = ctx.createGain();
      bus.gain.setValueAtTime(0.0001, t);
      bus.gain.linearRampToValueAtTime(1, t + 3);
      bus.connect(master);

      const oscs = [];
      // warm open chord: F2, C3, F3, A3, E4
      [87.31, 130.81, 174.61, 220.0, 329.63].forEach((f, i) => {
        const o = ctx.createOscillator();
        o.type = i % 2 ? 'triangle' : 'sine';
        o.frequency.value = f;
        o.detune.value = (Math.random() - 0.5) * 8;
        const g = ctx.createGain();
        g.gain.value = 0.016 / (1 + i * 0.35);
        // slow shimmer LFO per voice
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.05 + Math.random() * 0.06;
        const lfoG = ctx.createGain();
        lfoG.gain.value = g.gain.value * 0.5;
        lfo.connect(lfoG).connect(g.gain);
        lfo.start();
        o.connect(g).connect(bus);
        o.start();
        oscs.push(o, lfo);
      });

      // airy noise bed (distant rain / spa steam)
      const nsrc = ctx.createBufferSource();
      nsrc.buffer = getNoise();
      nsrc.loop = true;
      nsrc.playbackRate.value = 0.6;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 320;
      const ng = ctx.createGain();
      ng.gain.value = 0.05;
      nsrc.connect(lp).connect(ng).connect(bus);
      nsrc.start();

      ambienceNodes = { bus, oscs, nsrc };
    } else if (!on && ambienceNodes) {
      const { bus } = ambienceNodes;
      const t = ctx.currentTime;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setValueAtTime(bus.gain.value, t);
      bus.gain.linearRampToValueAtTime(0.0001, t + 1.2);
      const nodes = ambienceNodes;
      setTimeout(() => {
        nodes.oscs.forEach(o => { try { o.stop(); } catch (e) {} });
        try { nodes.nsrc.stop(); } catch (e) {}
      }, 1400);
      ambienceNodes = null;
    }
  }

  function setMuted(m) {
    muted = m;
    try { localStorage.setItem('pimplezen.muted', m ? '1' : '0'); } catch (e) {}
    if (master && ctx) {
      master.gain.setTargetAtTime(m ? 0 : 0.6, ctx.currentTime, 0.03);
    }
  }

  function suspend() { if (ctx && ctx.state === 'running') ctx.suspend(); }
  function resume() { if (ctx && ctx.state === 'suspended') ctx.resume(); }

  return {
    ensure, pop, ding, whiff, angry, ui,
    squeezeStart, squeezeSet, squeezeStop,
    ambience, setMuted,
    isMuted: () => muted,
    suspend, resume,
  };
})();
