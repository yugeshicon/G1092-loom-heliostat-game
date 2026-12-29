/* ============================================================================
   LOOM HELIOSTAT — Phase 12 Pure Simulation Module: EMP Pulse & Switch Lock
   Drives fair periodic electro-magnetic discharge pulses that temporarily lock
   the exact most recently used heliostat switch, forcing tactical adaptation
   using alternative controls until automatic recovery completes.
   No DOM dependencies — fully testable headlessly.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  LH.Simulation = LH.Simulation || {};

  const INTERVAL_SEC = 18.0;
  const WARNING_SEC = 4.0;
  const LOCK_DURATION_SEC = 5.0;

  const SWITCH_LABELS = {
    snap: 'SNAP',
    tracking: 'TRACK',
    guides: 'GUIDES',
    'solar-hold': 'HOLD',
    hint: 'HINT'
  };

  function createState() {
    return {
      countdown: INTERVAL_SEC,
      warning: false,
      lastUsedSwitch: null,
      lockedSwitch: null,
      lockRemaining: 0,
      pulseWave: 0 // 0..1 visual ripple animation timer
    };
  }

  function recordSwitchUse(state, switchId) {
    if (!state || !switchId) return;
    if (!SWITCH_LABELS[switchId]) return;
    state.lastUsedSwitch = switchId;
  }

  function isLocked(state, switchId) {
    if (!state || !switchId) return false;
    return state.lockRemaining > 0 && state.lockedSwitch === switchId;
  }

  /**
   * Advance EMP pulse countdown, lock duration, and automatic recovery.
   * Returns { fired, lockedId, recoveredId } events for audio/toast/ARIA feedback.
   */
  function step(state, dt, enabled) {
    const ev = { fired: false, lockedId: null, recoveredId: null };
    if (!state || !enabled || dt <= 0) return ev;

    if (state.pulseWave > 0) {
      state.pulseWave = Math.max(0, state.pulseWave - dt * 1.4);
    }

    if (state.lockRemaining > 0) {
      state.lockRemaining = Math.max(0, state.lockRemaining - dt);
      if (state.lockRemaining === 0) {
        ev.recoveredId = state.lockedSwitch;
        state.lockedSwitch = null;
      }
    }

    state.countdown -= dt;
    state.warning = state.countdown <= WARNING_SEC && state.countdown > 0;

    if (state.countdown <= 0) {
      state.countdown = INTERVAL_SEC;
      state.warning = false;
      state.pulseWave = 1.0;
      ev.fired = true;
      if (state.lastUsedSwitch) {
        state.lockedSwitch = state.lastUsedSwitch;
        state.lockRemaining = LOCK_DURATION_SEC;
        ev.lockedId = state.lockedSwitch;
      }
    }

    return ev;
  }

  function getSwitchLabel(id) {
    return SWITCH_LABELS[id] || String(id || '').toUpperCase();
  }

  LH.Simulation.EmpSystem = {
    INTERVAL_SEC,
    WARNING_SEC,
    LOCK_DURATION_SEC,
    SWITCH_LABELS,
    createState,
    recordSwitchUse,
    isLocked,
    step,
    getSwitchLabel
  };
})(window);
