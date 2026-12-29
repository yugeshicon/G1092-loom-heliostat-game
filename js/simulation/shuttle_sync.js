/* ============================================================================
   LOOM HELIOSTAT — Phase 08 Pure Simulation Module: Shuttle-Weft Synchronization
   Drives physical flying shuttle movement along the weaving track, coordinates
   speed & direction with heliostat transmission, detects synchronization windows
   as the shuttle sweeps beneath lit warp spools, and grants a real 2.4x weave
   charge multiplier on synchronized timing. Zero DOM dependencies.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  LH.Simulation = LH.Simulation || {};
  const M = LH.Math;

  const TRACK_X_MIN = LH.BOARD.FRAME_PAD + 96;
  const TRACK_X_MAX = LH.BOARD.WIDTH - LH.BOARD.FRAME_PAD - 96;
  const TRACK_Y = LH.BOARD.HEIGHT - LH.BOARD.FRAME_PAD - 34;
  const SYNC_WINDOW_PX = 42;
  const BASE_SPEED = 0.24; // normalized track lengths / second
  const SYNC_MULTIPLIER = 2.4;

  function createState() {
    return {
      pos: 0.08,            // 0..1 along weaving track
      x: TRACK_X_MIN + (TRACK_X_MAX - TRACK_X_MIN) * 0.08,
      y: TRACK_Y,
      dir: 1,               // +1 East, -1 West
      speed: BASE_SPEED,
      syncState: 'idle',    // 'idle' | 'in-sync' | 'missed-beat' | 'blocked' | 'woven' | 'paused'
      syncHits: 0,
      syncStreak: 0,
      inSyncNodeIds: [],
      beatTriggered: false,
      lastWindowNodeId: null
    };
  }

  /**
   * Advance shuttle position, speed, direction, and synchronization states.
   * Returns { bounced, enteredSyncNodeId } so game/audio can trigger tactile feedback.
   */
  function step(state, dt, scene, trace, relayTelemetry, paused) {
    const events = { bounced: false, enteredSyncNodeId: null };
    if (!state) return events;

    if (paused) {
      state.syncState = 'paused';
      return events;
    }

    const eff = relayTelemetry ? (relayTelemetry.efficiencyPct / 100) : 0;
    const blocked = relayTelemetry && relayTelemetry.status === 'blocked';
    const allWoven = relayTelemetry && relayTelemetry.status === 'locked';

    // Shuttle speed adapts meaningfully to optical transmission & relay link state
    const targetSpeed = allWoven
      ? BASE_SPEED * 1.45
      : (blocked ? BASE_SPEED * 0.55 : BASE_SPEED * (0.85 + eff * 0.75));
    state.speed = M.lerp(state.speed, targetSpeed, Math.min(1, dt * 4));

    // Gentle ease-in/out near shuttle picker boxes (realistic flying shuttle feel)
    const edgeFactor = Math.sin(M.clamp(state.pos, 0.03, 0.97) * Math.PI);
    const moveSpeed = state.speed * (0.45 + 0.72 * edgeFactor);

    state.pos += state.dir * moveSpeed * dt;
    if (state.pos >= 1.0) {
      state.pos = 1.0;
      state.dir = -1;
      state.lastWindowNodeId = null;
      events.bounced = true;
    } else if (state.pos <= 0.0) {
      state.pos = 0.0;
      state.dir = 1;
      state.lastWindowNodeId = null;
      events.bounced = true;
    }

    state.x = M.lerp(TRACK_X_MIN, TRACK_X_MAX, state.pos);
    state.y = TRACK_Y;

    // Evaluate synchronization windows across all collector columns
    const nodes = (scene && scene.nodes) || [];
    const nodeStates = (trace && trace.nodeStates) || {};
    const inSyncIds = [];
    let passedUnlitId = null;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (Math.abs(state.x - n.x) <= SYNC_WINDOW_PX) {
        const ns = nodeStates[n.id];
        if (ns && ns.lit) {
          inSyncIds.push(n.id);
          if (state.lastWindowNodeId !== n.id) {
            state.lastWindowNodeId = n.id;
            state.syncHits++;
            state.syncStreak++;
            events.enteredSyncNodeId = n.id;
          }
        } else {
          passedUnlitId = n.id;
        }
      }
    }

    state.inSyncNodeIds = inSyncIds;
    if (inSyncIds.length === 0 && passedUnlitId && state.lastWindowNodeId !== passedUnlitId) {
      state.lastWindowNodeId = passedUnlitId;
      state.syncStreak = 0;
    }

    if (allWoven) state.syncState = 'woven';
    else if (inSyncIds.length > 0) state.syncState = 'in-sync';
    else if (blocked) state.syncState = 'blocked';
    else if (passedUnlitId) state.syncState = 'missed-beat';
    else state.syncState = 'idle';

    return events;
  }

  /**
   * Real simulation charge-rate multiplier when shuttle is synchronized with a lit node!
   */
  function getWeaveMultiplier(state, nodeId) {
    if (!state || !nodeId) return 1.0;
    return state.inSyncNodeIds.indexOf(nodeId) >= 0 ? SYNC_MULTIPLIER : 1.0;
  }

  LH.Simulation.ShuttleSync = {
    TRACK_X_MIN,
    TRACK_X_MAX,
    TRACK_Y,
    SYNC_WINDOW_PX,
    BASE_SPEED,
    SYNC_MULTIPLIER,
    createState,
    step,
    getWeaveMultiplier
  };
})(window);
