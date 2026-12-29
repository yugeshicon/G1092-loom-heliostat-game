/* ============================================================================
   LOOM HELIOSTAT — Phase 06 Pure Simulation Module: Shuttle-Weft Heliostat
   Coordinates two interacting heliostat nodes, movable sun-mirror mounts,
   moving weft collector kinematics, realistic incidence/reflection math, and
   live light transmission telemetry (success / partial / blocked / missed).
   No DOM dependencies — fully testable headlessly.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  LH.Simulation = LH.Simulation || {};
  const M = LH.Math;

  /**
   * Compute realistic incidence angle (degrees from surface normal, 0..90).
   */
  function computeIncidenceDeg(dx, dy, nx, ny) {
    let d = -(dx * nx + dy * ny);
    if (d < 0) d = -d;
    const clamped = M.clamp(d, 0, 1);
    return M.radToDeg(Math.acos(clamped));
  }

  /**
   * Compute angular alignment error (degrees) between ray direction (dx, dy)
   * and vector from (ox, oy) to target collector (tx, ty).
   */
  function computeAlignmentErrorDeg(ox, oy, dx, dy, tx, ty) {
    const rayDeg = M.radToDeg(Math.atan2(dy, dx));
    const targetDeg = M.radToDeg(Math.atan2(ty - oy, tx - ox));
    return Math.abs(M.angleDiffDeg(rayDeg, targetDeg));
  }

  /**
   * Advance moving weft collectors & automated shuttle mirror tracks smoothly.
   * Respects motionPaused (linked to Hold Sun / Pause switches).
   */
  function updateMotion(scene, dt, motionPaused) {
    if (!scene || motionPaused) return false;
    let moved = false;

    const nodes = scene.nodes || [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!n.collectorMotion) continue;
      const cm = n.collectorMotion;
      if (n._baseX == null) { n._baseX = n.x; n._baseY = n.y; }
      n._motionPhase = (n._motionPhase || cm.phase || 0) + dt * (cm.speed || 1.0);
      const offset = Math.sin(n._motionPhase) * (cm.amp || 14);
      if (cm.axis === 'x') {
        n.x = n._baseX + offset;
      } else {
        n.y = n._baseY + offset;
      }
      moved = true;
    }

    const optics = scene.optics || [];
    for (let i = 0; i < optics.length; i++) {
      const op = optics[i];
      if (!op.shuttleTrack) continue;
      const st = op.shuttleTrack;
      op._shuttlePhase = (op._shuttlePhase || st.phase || 0) + dt * (st.speed || 0.7);
      const u = Math.sin(op._shuttlePhase) * 0.5 + 0.5;
      op.x = M.lerp(st.x1, st.x2, u);
      op.y = M.lerp(st.y1, st.y2, u);
      moved = true;
    }

    return moved;
  }

  /**
   * Evaluate inter-heliostat relay coupling and overall optical transmission.
   * Returns { relayLinks, linkedCount, blockedCount, missedCount, efficiencyPct, status }
   */
  function evaluateTransmission(trace, scene) {
    const segs = (trace && trace.segments) || [];
    const totalNodes = (trace && trace.totalNodes) || 0;
    const litCount = (trace && trace.litCount) || 0;
    const relayLinks = [];
    let blockedCount = 0;
    let missedCount = 0;

    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      if (s.transmission === 'blocked') blockedCount++;
      else if (s.transmission === 'missed') missedCount++;

      // Two-heliostat relay detection: ray originated from one optic and struck another optic!
      if (s.fromOpticId && s.hitOpticId && s.fromOpticId !== s.hitOpticId && s.transmission === 'success') {
        relayLinks.push({
          from: s.fromOpticId,
          to: s.hitOpticId,
          x1: s.x1, y1: s.y1,
          x2: s.x2, y2: s.y2,
          color: s.color,
          incidenceDeg: s.incidenceDeg != null ? s.incidenceDeg : null
        });
      }
    }

    // Count interactive optics currently receiving daylight
    const hitIds = new Set();
    const hits = (trace && trace.hits) || [];
    for (let i = 0; i < hits.length; i++) {
      if (hits[i].opticId) hitIds.add(hits[i].opticId);
    }
    const interactiveOptics = ((scene && scene.optics) || []).filter(function (o) {
      return o.type !== 'pillar';
    });

    const efficiencyPct = totalNodes > 0 ? Math.round((litCount / totalNodes) * 100) : 0;
    let status = 'open';
    if (totalNodes > 0 && litCount === totalNodes) status = 'locked';
    else if (litCount > 0 || relayLinks.length > 0) status = 'linked';
    else if (blockedCount > 0) status = 'blocked';

    return {
      relayLinks,
      linkedCount: relayLinks.length,
      hitOpticCount: hitIds.size,
      interactiveCount: interactiveOptics.length,
      blockedCount,
      missedCount,
      efficiencyPct,
      status
    };
  }

  LH.Simulation.ShuttleWeft = {
    computeIncidenceDeg,
    computeAlignmentErrorDeg,
    updateMotion,
    evaluateTransmission
  };
})(window);
