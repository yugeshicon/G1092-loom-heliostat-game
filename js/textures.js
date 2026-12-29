/* ============================================================================
   LOOM HELIOSTAT — Procedural Offscreen Textures (Victorian Weaving Loft)
   Deep Teal Jacquard Linen, Dark Walnut Wood Grain, Damask Selvedge Border,
   and Warm Parchment Micro-Grain. Generated once and cached for steady 60 FPS.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;

  let linenPatternCanvas = null;
  let walnutPatternCanvas = null;
  let selvedgePatternCanvas = null;
  let paperGrainCanvas = null;

  function makeRand(seedInit) {
    let seed = seedInit || 1092;
    return function () {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }

  /**
   * Deep teal woven Jacquard tapestry cloth with warm cream warp/weft,
   * antique gold herringbone flecks, and subtle textile-red selvedge threads.
   */
  function buildLinenCanvas() {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#0f2d32';
    ctx.fillRect(0, 0, size, size);

    // Subtle deep teal warp (vertical) strands
    for (let x = 0; x < size; x += 4) {
      const bright = (x % 8 === 0) ? 0.08 : 0.036;
      ctx.fillStyle = `rgba(98, 170, 172, ${bright})`;
      ctx.fillRect(x, 0, 1, size);
      ctx.fillStyle = 'rgba(7, 20, 23, 0.34)';
      ctx.fillRect(x + 1, 0, 1, size);
    }

    // Warm cream weft (horizontal) strands
    for (let y = 0; y < size; y += 4) {
      const bright = (y % 8 === 0) ? 0.062 : 0.025;
      ctx.fillStyle = `rgba(245, 235, 214, ${bright})`;
      ctx.fillRect(0, y, size, 1);
    }

    // Antique gold diagonal Jacquard twill gleam
    for (let y = 0; y < size; y += 8) {
      for (let x = 0; x < size; x += 8) {
        const offset = ((y / 8) % 2) * 4;
        ctx.fillStyle = 'rgba(209, 169, 78, 0.075)';
        ctx.fillRect((x + offset) % size, y, 2, 1);
      }
    }

    // Very faint textile-red brocade micro-dot every 32px
    ctx.fillStyle = 'rgba(156, 45, 53, 0.14)';
    ctx.fillRect(15, 15, 2, 2);
    ctx.fillRect(47, 47, 2, 2);

    linenPatternCanvas = c;
    return c;
  }

  /**
   * Dark walnut loom timber grain with warm copper fiber glints.
   */
  function buildWalnutCanvas() {
    const w = 128;
    const h = 64;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    const rand = makeRand(1889);

    ctx.fillStyle = '#24160f';
    ctx.fillRect(0, 0, w, h);

    // Longitudinal grain streaks
    for (let y = 0; y < h; y += 2) {
      const wave = Math.sin(y * 0.24) * 0.5 + 0.5;
      const alpha = 0.04 + wave * 0.08 + rand() * 0.04;
      ctx.fillStyle = rand() > 0.35
        ? `rgba(184, 107, 67, ${alpha.toFixed(3)})`
        : `rgba(15, 9, 6, ${(alpha * 1.8).toFixed(3)})`;
      ctx.fillRect(0, y, w, 1 + (rand() > 0.7 ? 1 : 0));
    }

    // Subtle darker heartwood ring arc
    ctx.strokeStyle = 'rgba(16, 9, 6, 0.38)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(64, 34, 42, 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    walnutPatternCanvas = c;
    return c;
  }

  /**
   * Colourful Victorian woven selvedge border trim (textile red, gold, copper, teal).
   */
  function buildSelvedgeCanvas() {
    const w = 32;
    const h = 16;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#1c0f0a';
    ctx.fillRect(0, 0, w, h);

    // Top & bottom antique gold warp selvedge threads
    ctx.fillStyle = '#d1a94e';
    ctx.fillRect(0, 1, w, 1);
    ctx.fillRect(0, h - 2, w, 1);

    // Repeating diamond tapestry motif
    ctx.fillStyle = '#9c2d35';
    ctx.beginPath();
    ctx.moveTo(8, 3);
    ctx.lineTo(14, 8);
    ctx.lineTo(8, 13);
    ctx.lineTo(2, 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1d545c';
    ctx.beginPath();
    ctx.moveTo(24, 3);
    ctx.lineTo(30, 8);
    ctx.lineTo(24, 13);
    ctx.lineTo(18, 8);
    ctx.closePath();
    ctx.fill();

    // Copper center seed stitches
    ctx.fillStyle = '#f0d285';
    ctx.fillRect(7, 7, 2, 2);
    ctx.fillRect(23, 7, 2, 2);

    selvedgePatternCanvas = c;
    return c;
  }

  /**
   * Warm cream parchment micro-grain for atmospheric loft patina.
   */
  function buildGrainCanvas() {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(size, size);
    const d = img.data;
    const rand = makeRand(1092);
    for (let i = 0; i < d.length; i += 4) {
      const warm = rand() > 0.5;
      d[i] = warm ? 245 : 24;
      d[i + 1] = warm ? 235 : 15;
      d[i + 2] = warm ? 214 : 10;
      d[i + 3] = Math.floor(rand() * 10);
    }
    ctx.putImageData(img, 0, 0);
    paperGrainCanvas = c;
    return c;
  }

  function getLinenPattern(ctx) {
    if (!linenPatternCanvas) buildLinenCanvas();
    return ctx.createPattern(linenPatternCanvas, 'repeat');
  }

  function getWalnutPattern(ctx) {
    if (!walnutPatternCanvas) buildWalnutCanvas();
    return ctx.createPattern(walnutPatternCanvas, 'repeat');
  }

  function getSelvedgePattern(ctx) {
    if (!selvedgePatternCanvas) buildSelvedgeCanvas();
    return ctx.createPattern(selvedgePatternCanvas, 'repeat');
  }

  function getGrainPattern(ctx) {
    if (!paperGrainCanvas) buildGrainCanvas();
    return ctx.createPattern(paperGrainCanvas, 'repeat');
  }

  LH.Textures = {
    getLinenPattern,
    getWalnutPattern,
    getSelvedgePattern,
    getGrainPattern
  };
})(window);
