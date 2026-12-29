/* ============================================================================
   LOOM HELIOSTAT — Phase 10 Pure Simulation Module: Telemetry & Achievements
   Tracks live illumination time, solar tracking accuracy %, collector
   performance, overall grade, and unlocks persistent weaving achievements.
   No DOM dependencies — fully testable headlessly.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  LH.Simulation = LH.Simulation || {};

  const ACHIEVEMENTS = [
    { id: 'first-stitch',     title: 'First Stitch',     desc: 'Lock your first warp collector spool.' },
    { id: 'relay-apprentice', title: 'Relay Apprentice', desc: 'Link sunlight between two heliostat mirrors.' },
    { id: 'harmonic-beat',    title: 'Harmonic Beat',    desc: 'Catch a synchronized shuttle sweep (SYNC ×2.4).' },
    { id: 'solar-steward',    title: 'Solar Steward',    desc: 'Complete a tapestry with ≥ 50% tracking accuracy.' },
    { id: 'purist-weaver',    title: 'Purist Weaver',    desc: 'Complete a tapestry without using a hint.' }
  ];

  function createSession() {
    return {
      totalIllumSec: 0,
      sampleSec: 0,
      alignedSec: 0,
      peakCollectorsLit: 0,
      relayEverLinked: false,
      syncEverHit: false
    };
  }

  function stepSession(session, dt, trace, relayTelemetry, shuttleSync) {
    if (!session || dt <= 0) return;
    session.sampleSec += dt;

    const litCount = (trace && trace.litCount) || 0;
    const total = (trace && trace.totalNodes) || 0;
    if (litCount > 0) {
      session.totalIllumSec += dt;
      session.alignedSec += dt * (total > 0 ? litCount / total : 1);
    }
    if (litCount > session.peakCollectorsLit) {
      session.peakCollectorsLit = litCount;
    }
    if (relayTelemetry && relayTelemetry.linkedCount > 0) {
      session.relayEverLinked = true;
    }
    if (shuttleSync && shuttleSync.syncHits > 0) {
      session.syncEverHit = true;
    }
  }

  function getSummary(session, trace, stars, usedHint) {
    const s = session || createSession();
    const total = (trace && trace.totalNodes) || 0;
    const lit = (trace && trace.litCount) || 0;
    const trackingAccuracyPct = s.sampleSec > 0
      ? Math.min(100, Math.round((s.alignedSec / s.sampleSec) * 100))
      : 0;
    const collectorPerfPct = total > 0 ? Math.round((lit / total) * 100) : 0;

    let overallGrade = 'APPRENTICE';
    if (stars >= 3 && !usedHint) overallGrade = 'MASTER';
    else if (stars >= 2) overallGrade = 'ARTISAN';

    return {
      totalIllumSec: s.totalIllumSec,
      trackingAccuracyPct,
      collectorLit: lit,
      collectorTotal: total,
      collectorPerfPct,
      overallGrade
    };
  }

  function checkUnlocks(existingMap, ctx) {
    const unlocked = existingMap || {};
    const newly = [];

    function unlock(id) {
      if (unlocked[id]) return;
      const meta = ACHIEVEMENTS.find(function (a) { return a.id === id; });
      if (!meta) return;
      unlocked[id] = true;
      newly.push(meta);
    }

    if (ctx.lockedCount >= 1) unlock('first-stitch');
    if (ctx.relayLinked) unlock('relay-apprentice');
    if (ctx.syncHit) unlock('harmonic-beat');
    if (ctx.won && ctx.trackingAccuracyPct >= 50) unlock('solar-steward');
    if (ctx.won && !ctx.usedHint) unlock('purist-weaver');

    return newly;
  }

  LH.Simulation.Telemetry = {
    ACHIEVEMENTS,
    createSession,
    stepSession,
    getSummary,
    checkUnlocks
  };
})(window);
