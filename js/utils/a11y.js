/* ============================================================================
   LOOM HELIOSTAT — Phase 05 Utility: Accessible Live Region Announcer
   Provides polite screen-reader feedback for optic selection, angle/position
   changes, solar tracking toggles, spool locks, and simulation state transitions.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  LH.Utils = LH.Utils || {};

  let lastMessage = '';
  let lastTime = 0;

  function announce(message) {
    if (!message) return;
    const now = Date.now();
    if (message === lastMessage && now - lastTime < 350) return;
    lastMessage = message;
    lastTime = now;

    const el = document.getElementById('a11y-live');
    if (!el) return;
    // Reset text briefly so assistive technologies reliably re-announce updates
    el.textContent = '';
    setTimeout(function () {
      el.textContent = message;
    }, 20);
  }

  LH.Utils.A11y = { announce };
})(window);
