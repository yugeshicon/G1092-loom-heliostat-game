/* ============================================================================
   LOOM HELIOSTAT — Procedural Offscreen Textures (Linen Weave & Brushed Brass)
   Generated once on startup / resize for consistent 60 FPS rendering.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;

  let linenPatternCanvas = null;
  let paperGrainCanvas = null;

  function buildLinenCanvas() {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#101824';
    ctx.fillRect(0, 0, size, size);

    // Subtle warp (vertical) and weft (horizontal) textile threads
    for (let x = 0; x < size; x += 4) {
      const bright = (x % 8 === 0) ? 0.055 : 0.028;
      ctx.fillStyle = `rgba(175, 198, 232, ${bright})`;
      ctx.fillRect(x, 0, 1, size);
      ctx.fillStyle = 'rgba(4, 8, 14, 0.25)';
      ctx.fillRect(x + 1, 0, 1, size);
    }

    for (let y = 0; y < size; y += 4) {
      const bright = (y % 8 === 0) ? 0.05 : 0.022;
      ctx.fillStyle = `rgba(218, 194, 146, ${bright})`;
      ctx.fillRect(0, y, size, 1);
    }

    // Cross-stitch intersection gleam to evoke a real woven Jacquard cloth
    for (let y = 0; y < size; y += 8) {
      for (let x = 0; x < size; x += 8) {
        const offset = ((y / 8) % 2) * 4;
        ctx.fillStyle = 'rgba(242, 216, 150, 0.055)';
        ctx.fillRect((x + offset) % size, y, 2, 1);
      }
    }

    linenPatternCanvas = c;
    return c;
  }

  function buildGrainCanvas() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(size, size);
    const d = img.data;
    // Deterministic PRNG for clean consistent texture
    let seed = 1092;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }
    for (let i = 0; i < d.length; i += 4) {
      const v = rand() > 0.5 ? 255 : 0;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = Math.floor(rand() * 9);
    }
    ctx.putImageData(img, 0, 0);
    paperGrainCanvas = c;
    return c;
  }

  function getLinenPattern(ctx) {
    if (!linenPatternCanvas) buildLinenCanvas();
    return ctx.createPattern(linenPatternCanvas, 'repeat');
  }

  function getGrainPattern(ctx) {
    if (!paperGrainCanvas) buildGrainCanvas();
    return ctx.createPattern(paperGrainCanvas, 'repeat');
  }

  LH.Textures = { getLinenPattern, getGrainPattern };
})(window);
