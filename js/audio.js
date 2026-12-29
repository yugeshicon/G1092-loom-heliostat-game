/* ============================================================================
   LOOM HELIOSTAT — Procedural Web Audio Synthesizer
   Warm wooden loom clacks, pentatonic harp plucks, crystal prism chimes,
   brass ratchet ticks, and a gentle sunlit atelier drone.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;

  let ctx = null;
  let masterGain = null;
  let ambientGain = null;
  let ambientNodes = null;
  let musicTimer = null;
  let musicStep = 0;
  let volume = 0.7;
  let muted = false;
  let ambientEnabled = true;
  let lastTickTime = 0;

  // Warm D-major / pentatonic sunlit scale (Hz)
  const SCALE = [293.66, 329.63, 369.99, 440.00, 493.88, 587.33, 659.25, 739.99, 880.00];

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : volume;
      masterGain.connect(ctx.destination);
      if (ambientEnabled && !muted) startAmbient();
      return ctx;
    } catch (_e) {
      return null;
    }
  }

  function updateMasterGain() {
    if (!masterGain || !ctx) return;
    const target = muted ? 0 : volume;
    masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.04);
    if (ambientGain) {
      ambientGain.gain.setTargetAtTime(ambientEnabled && !muted ? 0.045 : 0, ctx.currentTime, 0.2);
    }
    if (ambientEnabled && !muted && ctx) startLoftMusic();
    else stopLoftMusic();
  }

  function startLoftMusic() {
    if (musicTimer) return;
    // Gentle serene D-major pentatonic weaving loft harp pattern
    const pattern = [0, 2, 3, 5, 3, 2, 4, 1];
    musicTimer = setInterval(function () {
      if (!ctx || muted || !ambientEnabled || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const freq = SCALE[pattern[musicStep % pattern.length]] * 0.5;
      musicStep++;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0005, now);
      g.gain.linearRampToValueAtTime(0.032, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0006, now + 1.9);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 2.0);
    }, 2400);
  }

  function stopLoftMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function setVolume(v) {
    volume = LH.Math.clamp(v, 0, 1);
    updateMasterGain();
  }

  function setMuted(m) {
    muted = !!m;
    updateMasterGain();
  }

  function setAmbient(on) {
    ambientEnabled = !!on;
    if (ambientEnabled && ctx && !ambientNodes) startAmbient();
    updateMasterGain();
  }

  function startAmbient() {
    if (!ctx || ambientNodes) return;
    ambientGain = ctx.createGain();
    ambientGain.gain.value = ambientEnabled && !muted ? 0.045 : 0;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.7;

    // Gentle sunlit fifth drone (D3 + A3)
    const o1 = ctx.createOscillator();
    o1.type = 'sine';
    o1.frequency.value = 146.83;
    const o2 = ctx.createOscillator();
    o2.type = 'triangle';
    o2.frequency.value = 220.0;
    const g2 = ctx.createGain();
    g2.gain.value = 0.3;

    o1.connect(filter);
    o2.connect(g2);
    g2.connect(filter);
    filter.connect(ambientGain);
    ambientGain.connect(masterGain);

    o1.start();
    o2.start();
    ambientNodes = { o1, o2, filter };
    startLoftMusic();
  }

  /**
   * Subtle tactile brass gimbal ratchet tick while rotating or sliding.
   */
  function playTick(pitchMul) {
    const c = ensureContext();
    if (!c || muted) return;
    const now = c.currentTime;
    if (now - lastTickTime < 0.045) return;
    lastTickTime = now;

    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(720 * (pitchMul || 1), now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.025);
    g.gain.setValueAtTime(0.06, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.028);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  /**
   * Resonant plucked silk warp-string chime when a tapestry node begins charging or locks in.
   */
  function playNodeLock(index) {
    const c = ensureContext();
    if (!c || muted) return;
    const now = c.currentTime;
    const freq = SCALE[(index || 0) % SCALE.length];

    // Harp pluck body
    const osc = c.createOscillator();
    const harm = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    harm.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    harm.frequency.setValueAtTime(freq * 2, now);

    const hg = c.createGain();
    hg.gain.value = 0.22;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);

    osc.connect(g);
    harm.connect(hg);
    hg.connect(g);
    g.connect(masterGain);
    osc.start(now);
    harm.start(now);
    osc.stop(now + 0.78);
    harm.stop(now + 0.78);

    // Subtle wooden loom shuttle "thwack"
    const clack = c.createOscillator();
    const cg = c.createGain();
    clack.type = 'square';
    clack.frequency.setValueAtTime(190, now);
    clack.frequency.exponentialRampToValueAtTime(75, now + 0.035);
    cg.gain.setValueAtTime(0.045, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    clack.connect(cg);
    cg.connect(masterGain);
    clack.start(now);
    clack.stop(now + 0.045);
  }

  /**
   * Gentle shimmer when a beam hits a node or magnetic detent aligns.
   */
  function playSoftChime(index) {
    const c = ensureContext();
    if (!c || muted) return;
    const now = c.currentTime;
    const freq = SCALE[((index || 0) + 3) % SCALE.length];
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.05, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.35);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  /**
   * Radiant victory tapestry chord arpeggio.
   */
  function playVictory() {
    const c = ensureContext();
    if (!c || muted) return;
    const now = c.currentTime;
    const chord = [293.66, 369.99, 440.00, 587.33, 739.99, 880.00];
    chord.forEach(function (freq, i) {
      const t = now + i * 0.095;
      const osc = c.createOscillator();
      const harm = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      harm.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      harm.frequency.setValueAtTime(freq * 2, t);
      const hg = c.createGain();
      hg.gain.value = 0.14;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 1.35);
      osc.connect(g);
      harm.connect(hg);
      hg.connect(g);
      g.connect(masterGain);
      osc.start(t);
      harm.start(t);
      osc.stop(t + 1.4);
      harm.stop(t + 1.4);
    });
  }

  /**
   * Wooden weaving shuttle beat — crisp harmonic fifth when synchronized with a lit spool,
   * soft muted wood picker clack on turnaround or unlit pass.
   */
  function playShuttleBeat(inSync) {
    const c = ensureContext();
    if (!c || muted) return;
    const now = c.currentTime;

    const clack = c.createOscillator();
    const cg = c.createGain();
    clack.type = 'triangle';
    clack.frequency.setValueAtTime(inSync ? 260 : 140, now);
    clack.frequency.exponentialRampToValueAtTime(inSync ? 115 : 68, now + 0.045);
    cg.gain.setValueAtTime(inSync ? 0.08 : 0.032, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    clack.connect(cg);
    cg.connect(masterGain);
    clack.start(now);
    clack.stop(now + 0.055);

    if (inSync) {
      const chime = c.createOscillator();
      const hg = c.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(587.33, now);
      hg.gain.setValueAtTime(0.001, now);
      hg.gain.linearRampToValueAtTime(0.065, now + 0.01);
      hg.gain.exponentialRampToValueAtTime(0.0008, now + 0.28);
      chime.connect(hg);
      hg.connect(masterGain);
      chime.start(now);
      chime.stop(now + 0.3);
    }
  }

  /**
   * Brass mechanical gear tooth creak/click for rail slides & mount shifts.
   */
  function playGearCreak() {
    const c = ensureContext();
    if (!c || muted) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sawtooth';
    const filt = c.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = 380;
    filt.Q.value = 3.2;
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(118, now + 0.065);
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(filt);
    filt.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  /**
   * Warm major shimmer when sunlight enters a stage or tracking activates.
   */
  function playSunlightActivate() {
    const c = ensureContext();
    if (!c || muted) return;
    const now = c.currentTime;
    [293.66, 369.99, 440.0].forEach(function (freq, i) {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.05);
      g.gain.setValueAtTime(0.001, now + i * 0.05);
      g.gain.linearRampToValueAtTime(0.05, now + i * 0.05 + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.05 + 0.85);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.9);
    });
  }

  /**
   * Electro-magnetic coil warning tone before an EMP pulse fires.
   */
  function playEmpWarning() {
    const c = ensureContext();
    if (!c || muted) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.linearRampToValueAtTime(310, now + 0.16);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.07, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  /**
   * Heavy bronze relay latch sound when EMP locks a switch, or crisp release on recovery.
   */
  function playSwitchLock(recovered) {
    const c = ensureContext();
    if (!c || muted) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = recovered ? 'sine' : 'square';
    osc.frequency.setValueAtTime(recovered ? 440 : 185, now);
    osc.frequency.exponentialRampToValueAtTime(recovered ? 659.25 : 68, now + (recovered ? 0.14 : 0.11));
    g.gain.setValueAtTime(recovered ? 0.07 : 0.06, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /**
   * Gentle descending sunset chime when daylight expires before tapestry completion.
   */
  function playFailure() {
    const c = ensureContext();
    if (!c || muted) return;
    const now = c.currentTime;
    [329.63, 293.66, 220.0].forEach(function (freq, i) {
      const t = now + i * 0.16;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.75);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.8);
    });
  }

  /**
   * UI button press feedback.
   */
  function playUiClick() {
    const c = ensureContext();
    if (!c || muted) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.04);
    g.gain.setValueAtTime(0.05, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  LH.Audio = {
    unlock: ensureContext,
    setVolume,
    setMuted,
    setAmbient,
    startLoftMusic,
    stopLoftMusic,
    playTick,
    playGearCreak,
    playSunlightActivate,
    playEmpWarning,
    playSwitchLock,
    playNodeLock,
    playSoftChime,
    playShuttleBeat,
    playVictory,
    playFailure,
    playUiClick
  };
})(window);
