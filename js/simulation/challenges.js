/* ============================================================================
   LOOM HELIOSTAT — Phase 13 Pure Simulation Module: Progressive Challenges
   Tracks multi-part skill objectives for advanced Level 2+ weaving lofts:
   mirror relay chaining, shuttle synchronization rhythm, active hazard
   navigation, rapid repositioning, and EMP switch-lock resilience.
   No DOM dependencies — fully testable headlessly.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  LH.Simulation = LH.Simulation || {};

  function getStageObjectives(stage) {
    if (!stage || !stage.hasTangledThreads) return [];
    return [
      { id: 'relay-chain',    label: 'Relay Chain (2+ links)', check: function (ctx) { return ctx.maxRelayLinks >= 2; } },
      { id: 'sync-rhythm',    label: 'Shuttle Sync (2+ hits)', check: function (ctx) { return ctx.syncHits >= 2; } },
      { id: 'rapid-weave',    label: 'Full Loft Lock (4/4)',   check: function (ctx) { return ctx.lockedCount >= ctx.totalNodes && ctx.totalNodes > 0; } }
    ];
  }

  function createState() {
    return {
      maxRelayLinks: 0,
      empSurvived: false,
      completedIds: {}
    };
  }

  function evaluate(state, stage, ctx) {
    const list = getStageObjectives(stage);
    if (!state || list.length === 0) {
      return { total: 0, done: 0, items: [] };
    }
    if (ctx.linkedCount > state.maxRelayLinks) {
      state.maxRelayLinks = ctx.linkedCount;
    }
    if (ctx.empFired) {
      state.empSurvived = true;
    }

    const fullCtx = {
      maxRelayLinks: state.maxRelayLinks,
      syncHits: ctx.syncHits || 0,
      lockedCount: ctx.lockedCount || 0,
      totalNodes: ctx.totalNodes || 0,
      empSurvived: state.empSurvived
    };

    let done = 0;
    const items = list.map(function (obj) {
      const ok = !!state.completedIds[obj.id] || obj.check(fullCtx);
      if (ok) {
        state.completedIds[obj.id] = true;
        done++;
      }
      return { id: obj.id, label: obj.label, done: ok };
    });

    return { total: items.length, done: done, items: items };
  }

  LH.Simulation.Challenges = {
    getStageObjectives,
    createState,
    evaluate
  };
})(window);
