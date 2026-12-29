/* ============================================================================
   LOOM HELIOSTAT — Phase 11 Pure Simulation Module: Active Tangled Warp Threads
   Oscillating textile-red tangled warp cord barriers that physically intercept
   and block light beams, forcing players to route heliostat chains cleanly
   around active weaving hazards. Zero DOM dependencies.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  LH.Simulation = LH.Simulation || {};

  function updateThreads(scene, dt, paused) {
    const threads = (scene && scene.tangledThreads) || [];
    if (paused || threads.length === 0) return false;
    for (let i = 0; i < threads.length; i++) {
      const th = threads[i];
      if (th._bx1 == null) {
        th._bx1 = th.x1; th._by1 = th.y1;
        th._bx2 = th.x2; th._by2 = th.y2;
      }
      th._phase = (th._phase || th.phase || 0) + dt * (th.speed || 1.6);
      const sway = Math.sin(th._phase) * (th.swayAmp || 6);
      // Slight gentle oscillation preserving clear guaranteed route corridors
      th.x1 = th._bx1 + (th.swayAxis === 'y' ? 0 : sway * 0.4);
      th.x2 = th._bx2 - (th.swayAxis === 'y' ? 0 : sway * 0.4);
      th.y1 = th._by1 + (th.swayAxis === 'y' ? sway * 0.4 : 0);
      th.y2 = th._by2 - (th.swayAxis === 'y' ? sway * 0.4 : 0);
    }
    return true;
  }

  LH.Simulation.TangledThreads = { updateThreads };
})(window);
