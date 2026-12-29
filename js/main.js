/* ============================================================================
   LOOM HELIOSTAT — Application Bootstrap
   ============================================================================ */
(function (global) {
  'use strict';

  function boot() {
    const LH = global.LoomHeliostat;
    const canvas = document.getElementById('game-canvas');
    if (!canvas) return;

    const renderer = new LH.Renderer(canvas);
    const particles = new LH.Particles();
    const game = new LH.Game(renderer, particles);
    const ui = new LH.UI(game);
    game.attachUI(ui);
    new LH.Input(canvas, renderer, game);

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (resizeTimer) cancelAnimationFrame(resizeTimer);
      resizeTimer = requestAnimationFrame(() => renderer.resize());
    });

    game.start();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
