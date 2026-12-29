/* ============================================================================
   LOOM HELIOSTAT — Phase 07 Pure Simulation Module: Solar Tracking & Illumination
   Drives the simulation day clock (Dawn → Noon → Dusk), solar elevation &
   daylight warmth tint, per-collector illumination validation, and sustained
   illumination telemetry. Zero DOM dependencies.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  LH.Simulation = LH.Simulation || {};
  const M = LH.Math;

  const DAY_LENGTH_SEC = 180; // Full graceful simulation day: 08:00 -> 16:00

  /**
   * Compute current simulation day state from elapsed seconds.
   * Returns { dayPhase (0..1), elevation (0..1), hour, minute, clockLabel, warmthRgba }
   */
  function getDayState(elapsedSec) {
    const raw = (elapsedSec || 0) / DAY_LENGTH_SEC;
    const dayPhase = raw - Math.floor(raw); // wraps gently 0..1
    const elevation = Math.sin(dayPhase * Math.PI); // 0 dawn -> 1 noon -> 0 dusk

    const totalMinutes = Math.round(8 * 60 + dayPhase * 8 * 60); // 08:00 .. 16:00
    const hour = Math.floor(totalMinutes / 60);
    const minute = totalMinutes % 60;
    const clockLabel = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

    // Warm dawn/dusk copper-amber shifting to crisp ivory-gold solar noon
    const r = Math.round(M.lerp(255, 255, elevation));
    const g = Math.round(M.lerp(196, 242, elevation));
    const b = Math.round(M.lerp(132, 198, elevation));
    const alpha = (0.045 + elevation * 0.075).toFixed(3);

    return {
      dayPhase,
      elevation,
      hour,
      minute,
      clockLabel,
      periodLabel: dayPhase < 0.25 ? 'MORNING' : (dayPhase < 0.72 ? 'ZENITH' : 'GOLDEN HOUR'),
      warmthRgba: `rgba(${r}, ${g}, ${b}, ${alpha})`
    };
  }

  /**
   * Validate live collector illumination against required color & charge threshold.
   * Returns { avgIllumPct, validCount, totalCount, collectors: { id -> { pct, status, valid, missingBits } } }
   */
  function validateIllumination(trace, scene, nodeProgress) {
    const nodes = (scene && scene.nodes) || [];
    const nodeStates = (trace && trace.nodeStates) || {};
    const progMap = nodeProgress || {};
    const collectors = {};
    let sumPct = 0;
    let validCount = 0;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const ns = nodeStates[n.id] || { got: 0, req: 7, lit: false, partial: false, overmixed: false };
      const pct = Math.round(M.clamp(progMap[n.id] || 0, 0, 1) * 100);
      sumPct += pct;

      let status = 'unlit';
      if (ns.lit && pct >= 100) status = 'aligned';
      else if (ns.lit) status = 'charging';
      else if (ns.overmixed) status = 'overmixed';
      else if (ns.partial) status = 'partial';

      const valid = !!(ns.lit && pct >= 99);
      if (valid) validCount++;

      const missingBits = ns.req > 0 ? (ns.req & ~ns.got) : 0;
      collectors[n.id] = {
        pct,
        status,
        valid,
        lit: !!ns.lit,
        missingBits
      };
    }

    const totalCount = nodes.length;
    const avgIllumPct = totalCount > 0 ? Math.round(sumPct / totalCount) : 0;

    return {
      avgIllumPct,
      validCount,
      totalCount,
      allValid: totalCount > 0 && validCount === totalCount,
      collectors
    };
  }

  /**
   * Compute subtle solar drift nudge angle for adjustable sun apertures.
   */
  function computeSolarDriftAngle(sun, driftPhase) {
    const mid = (sun.drift.minAngle + sun.drift.maxAngle) * 0.5;
    const amp = (sun.drift.maxAngle - sun.drift.minAngle) * 0.5;
    return mid + Math.sin(driftPhase) * amp;
  }

  LH.Simulation.SolarTracking = {
    DAY_LENGTH_SEC,
    getDayState,
    validateIllumination,
    computeSolarDriftAngle
  };
})(window);
