/* ============================================================================
   LOOM HELIOSTAT — Phase 04: Layered Tapestry Weaving Loft Environment
   Renders far clerestory windows, sunlit shafts, dark walnut overhead beams,
   wooden floor horizon, Victorian textile machinery gears, hanging woven
   banners, moving margin shuttle tracks, solar mirror mounts, and illuminated
   collector stations with subtle pointer-driven parallax depth.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  const BW = LH.BOARD.WIDTH;
  const BH = LH.BOARD.HEIGHT;
  const PAD = LH.BOARD.FRAME_PAD;

  function drawGear(ctx, cx, cy, outerR, teeth, angle, fillCol, strokeCol) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = fillCol;
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const innerR = outerR - 8;
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.28;
      const a2 = a0 + step * 0.5;
      const a3 = a0 + step * 0.78;
      if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner cutout ring & spokes
    ctx.beginPath();
    ctx.arc(0, 0, innerR * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let s = 0; s < 4; s++) {
      const sa = (s * Math.PI) / 2;
      ctx.moveTo(Math.cos(sa) * innerR * 0.22, Math.sin(sa) * innerR * 0.22);
      ctx.lineTo(Math.cos(sa) * innerR * 0.85, Math.sin(sa) * innerR * 0.85);
    }
    ctx.stroke();

    // Copper center hub
    ctx.fillStyle = '#6e3a20';
    ctx.beginPath();
    ctx.arc(0, 0, innerR * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawArchedWindow(ctx, x, y, w, h, t) {
    const r = w * 0.5;
    ctx.save();
    // Daylight glow sky pane
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, 'rgba(255, 242, 198, 0.22)');
    sky.addColorStop(0.55, 'rgba(255, 213, 122, 0.11)');
    sky.addColorStop(1, 'rgba(20, 60, 66, 0.04)');
    ctx.fillStyle = sky;

    ctx.beginPath();
    ctx.arc(x + r, y + r, r, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();

    // Soft drifting cloud shimmer inside window pane
    const drift = Math.sin(t * 0.18 + x * 0.01) * 18;
    ctx.fillStyle = 'rgba(255, 248, 224, 0.07)';
    ctx.beginPath();
    ctx.ellipse(x + r + drift, y + r + 18, w * 0.32, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark walnut leaded window frame & mullions
    ctx.strokeStyle = 'rgba(58, 36, 23, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + r, y + r, r, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.stroke();

    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(209, 169, 78, 0.18)';
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + r, y + h);
    ctx.moveTo(x, y + r + 30);
    ctx.lineTo(x + w, y + r + 30);
    ctx.moveTo(x, y + r + 90);
    ctx.lineTo(x + w, y + r + 90);
    ctx.stroke();
    ctx.restore();
  }

  function drawHangingBanner(ctx, x, topY, w, h, mainColor, accentColor, phase, t) {
    const sway = Math.sin(t * 0.9 + phase) * 5;
    ctx.save();
    // Brass curtain rod mounting bracket
    ctx.strokeStyle = 'rgba(209, 169, 78, 0.42)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 6, topY);
    ctx.lineTo(x + w + 6, topY);
    ctx.stroke();

    // Hanging silk fabric with subtle sway
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.moveTo(x, topY + 2);
    ctx.lineTo(x + w, topY + 2);
    ctx.quadraticCurveTo(x + w + sway * 0.5, topY + h * 0.5, x + w + sway, topY + h);
    ctx.lineTo(x + w * 0.5 + sway, topY + h - 14);
    ctx.lineTo(x + sway, topY + h);
    ctx.quadraticCurveTo(x + sway * 0.5, topY + h * 0.5, x, topY + 2);
    ctx.closePath();
    ctx.fill();

    // Woven gold diamond motif inside banner
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1.4;
    const cx = x + w * 0.5 + sway * 0.45;
    const cy = topY + h * 0.42;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 20);
    ctx.lineTo(cx + 12, cy);
    ctx.lineTo(cx, cy + 20);
    ctx.lineTo(cx - 12, cy);
    ctx.closePath();
    ctx.stroke();

    // Fringed bottom tassels
    ctx.strokeStyle = 'rgba(240, 210, 133, 0.36)';
    ctx.lineWidth = 1;
    for (let fx = 4; fx < w - 2; fx += 7) {
      const bx = x + fx + sway;
      const notch = Math.abs(fx - w * 0.5) / (w * 0.5);
      const by = topY + h - 14 + notch * 14;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + sway * 0.15, by + 10);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Draw outer loft walls, arched windows, overhead walnut beams, and wooden floor
   * behind the loom playfield (visible inside margins and beneath the translucent cloth).
   */
  function drawBackdrop(ctx, state, quality) {
    const t = state.time || 0;
    const ptr = state.pointerBoard || { x: BW * 0.5, y: BH * 0.5 };
    const px = Math.max(-1, Math.min(1, (ptr.x - BW * 0.5) / (BW * 0.5)));
    const py = Math.max(-1, Math.min(1, (ptr.y - BH * 0.5) / (BH * 0.5)));
    const low = quality === 'low';

    // Layer 1: Clerestory Arched Windows (deepest parallax layer)
    ctx.save();
    ctx.beginPath();
    ctx.rect(PAD, PAD, BW - PAD * 2, BH - PAD * 2);
    ctx.clip();

    if (!low) {
      ctx.save();
      ctx.translate(-px * 10, -py * 4);
      drawArchedWindow(ctx, 130, 56, 150, 260, t);
      drawArchedWindow(ctx, 565, 48, 150, 275, t + 1.4);
      drawArchedWindow(ctx, 1000, 56, 150, 260, t + 2.8);
      ctx.restore();
    }

    // Layer 2: Soft angled natural sunlight shafts streaming from windows
    if (!low) {
      ctx.save();
      ctx.translate(-px * 7, 0);
      const shafts = [
        { x: 185, w: 170, skew: 135, a: 0.085 },
        { x: 640, w: 220, skew: 80,  a: 0.075 },
        { x: 1065, w: 165, skew: -120, a: 0.07 }
      ];
      for (let i = 0; i < shafts.length; i++) {
        const sh = shafts[i];
        const pulse = 0.8 + 0.2 * Math.sin(t * 0.45 + i * 2.1);
        const sg = ctx.createLinearGradient(sh.x, PAD, sh.x + sh.skew, BH - PAD);
        sg.addColorStop(0, `rgba(255, 242, 198, ${(sh.a * pulse).toFixed(3)})`);
        sg.addColorStop(0.58, `rgba(255, 213, 122, ${(sh.a * 0.4 * pulse).toFixed(3)})`);
        sg.addColorStop(1, 'rgba(255, 213, 122, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(sh.x - sh.w * 0.45, PAD);
        ctx.lineTo(sh.x + sh.w * 0.45, PAD);
        ctx.lineTo(sh.x + sh.skew + sh.w * 0.85, BH - PAD);
        ctx.lineTo(sh.x + sh.skew - sh.w * 0.35, BH - PAD);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Layer 3: Subtle dark walnut loft wooden floor horizon
    ctx.save();
    ctx.translate(-px * 5, -py * 2);
    const floorY = BH - PAD - 68;
    const fg = ctx.createLinearGradient(0, floorY, 0, BH - PAD);
    fg.addColorStop(0, 'rgba(36, 22, 15, 0)');
    fg.addColorStop(0.35, 'rgba(36, 22, 15, 0.36)');
    fg.addColorStop(1, 'rgba(23, 14, 9, 0.72)');
    ctx.fillStyle = fg;
    ctx.fillRect(PAD - 20, floorY, BW - PAD * 2 + 40, 80);

    // Perspective plank lines on loft floor
    ctx.strokeStyle = 'rgba(184, 107, 67, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i++) {
      const tx = PAD + (i / 10) * (BW - PAD * 2);
      const bx = BW * 0.5 + (tx - BW * 0.5) * 1.28;
      ctx.beginPath();
      ctx.moveTo(tx, floorY + 18);
      ctx.lineTo(bx, BH - PAD);
      ctx.stroke();
    }
    ctx.restore();

    // Layer 4: Rotating background Victorian textile machinery gears
    ctx.save();
    ctx.translate(-px * 12, -py * 6);
    drawGear(ctx, 108, BH - 118, 56, 14, t * 0.16, 'rgba(36, 22, 15, 0.42)', 'rgba(209, 169, 78, 0.24)');
    drawGear(ctx, 174, BH - 88, 34, 10, -t * 0.26, 'rgba(58, 36, 23, 0.4)', 'rgba(184, 107, 67, 0.24)');
    drawGear(ctx, BW - 112, BH - 122, 62, 16, -t * 0.13, 'rgba(36, 22, 15, 0.42)', 'rgba(184, 107, 67, 0.24)');
    drawGear(ctx, BW - 186, BH - 86, 32, 9, t * 0.24, 'rgba(58, 36, 23, 0.4)', 'rgba(209, 169, 78, 0.24)');

    // Tension drive belt linking left gear train subtly upward
    ctx.strokeStyle = 'rgba(209, 169, 78, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(108, BH - 174);
    ctx.lineTo(108, PAD + 48);
    ctx.moveTo(BW - 112, BH - 184);
    ctx.lineTo(BW - 112, PAD + 48);
    ctx.stroke();
    ctx.restore();

    // Layer 5: Hanging colourful woven tapestry banners (left & right loft edges)
    if (!low) {
      ctx.save();
      ctx.translate(-px * 8, -py * 3);
      drawHangingBanner(ctx, 56, PAD + 14, 48, 172, 'rgba(156, 45, 53, 0.34)', 'rgba(240, 210, 133, 0.42)', 0.0, t);
      drawHangingBanner(ctx, 114, PAD + 14, 34, 128, 'rgba(209, 169, 78, 0.22)', 'rgba(245, 235, 214, 0.34)', 1.6, t);
      drawHangingBanner(ctx, BW - 104, PAD + 14, 48, 178, 'rgba(29, 84, 92, 0.38)', 'rgba(214, 140, 97, 0.42)', 2.9, t);
      drawHangingBanner(ctx, BW - 150, PAD + 14, 34, 132, 'rgba(184, 107, 67, 0.26)', 'rgba(255, 242, 198, 0.36)', 4.2, t);
      ctx.restore();
    }

    // Layer 6: Overhead Dark Walnut Timber Rafters & Copper Tie-Bolts
    ctx.save();
    ctx.translate(-px * 4, -py * 2);
    const beamH = 18;
    const beamGrad = ctx.createLinearGradient(0, PAD, 0, PAD + beamH);
    beamGrad.addColorStop(0, 'rgba(23, 14, 9, 0.85)');
    beamGrad.addColorStop(0.7, 'rgba(58, 36, 23, 0.55)');
    beamGrad.addColorStop(1, 'rgba(36, 22, 15, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(PAD - 10, PAD, BW - PAD * 2 + 20, beamH);

    // Subtle vertical rafters framing bays
    ctx.fillStyle = 'rgba(23, 14, 9, 0.28)';
    [320, 960].forEach(function (bx) {
      ctx.fillRect(bx - 10, PAD, 20, 26);
      ctx.fillStyle = 'rgba(184, 107, 67, 0.4)';
      ctx.beginPath();
      ctx.arc(bx, PAD + 12, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(23, 14, 9, 0.28)';
    });
    ctx.restore();

    // Layer 7: Subtle moving margin shuttle tracks along top & bottom loom edges
    drawMarginShuttleTrack(ctx, PAD + 20, t, 1.0, '#9c2d35');
    drawMarginShuttleTrack(ctx, BH - PAD - 20, t * 0.82 + 2.4, -1.0, '#d1a94e');

    ctx.restore();
  }

  function drawMarginShuttleTrack(ctx, y, t, dir, threadColor) {
    const xMin = PAD + 160;
    const xMax = BW - PAD - 160;
    const span = xMax - xMin;
    ctx.save();
    // Delicate track wire
    ctx.strokeStyle = 'rgba(209, 169, 78, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xMin, y);
    ctx.lineTo(xMax, y);
    ctx.stroke();

    // Back-and-forth ambient wooden shuttle
    const u = (Math.sin(t * 0.34 * dir) * 0.5 + 0.5);
    const sx = xMin + span * u;
    ctx.strokeStyle = threadColor;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(dir > 0 ? xMin : xMax, y);
    ctx.lineTo(sx, y);
    ctx.stroke();

    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#b86b43';
    ctx.strokeStyle = '#f0d285';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(sx, y, 16, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Draw engraved brass mounting flanges beneath interactive solar mirrors/optics.
   */
  function drawMirrorMounts(ctx, optics) {
    ctx.save();
    for (let i = 0; i < optics.length; i++) {
      const op = optics[i];
      if (op.type === 'pillar') continue;
      const r = op.type === 'prism' ? 40 : 48;
      // Soft recessed wood/metal mounting plate
      ctx.fillStyle = 'rgba(23, 14, 9, 0.28)';
      ctx.beginPath();
      ctx.arc(op.x, op.y, r * 0.56, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(184, 107, 67, 0.28)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(op.x, op.y, r * 0.56, 0, Math.PI * 2);
      ctx.stroke();

      // 4 brass mounting bolts
      ctx.fillStyle = 'rgba(209, 169, 78, 0.42)';
      for (let b = 0; b < 4; b++) {
        const a = b * (Math.PI * 0.5) + Math.PI * 0.25;
        ctx.beginPath();
        ctx.arc(op.x + Math.cos(a) * r * 0.46, op.y + Math.sin(a) * r * 0.46, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  /**
   * Draw illuminated brass collector station pedestals & conduits beneath warp spools.
   */
  function drawCollectorStations(ctx, nodes, nodeStates, nodeLocked, t) {
    ctx.save();
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const ns = nodeStates[n.id] || {};
      const locked = !!nodeLocked[n.id];
      const active = ns.lit || locked;
      const r = (n.radius || 24) + 14;

      // Subtle copper collector base ring
      ctx.strokeStyle = active
        ? 'rgba(255, 224, 146, 0.48)'
        : 'rgba(184, 107, 67, 0.22)';
      ctx.lineWidth = active ? 2 : 1.3;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, t * (active ? 0.5 : 0.12), t * (active ? 0.5 : 0.12) + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Grounding bracket pins N/S/E/W
      ctx.fillStyle = active ? 'rgba(240, 210, 133, 0.65)' : 'rgba(138, 101, 34, 0.35)';
      for (let k = 0; k < 4; k++) {
        const a = k * (Math.PI * 0.5);
        ctx.beginPath();
        ctx.arc(n.x + Math.cos(a) * (r + 3), n.y + Math.sin(a) * (r + 3), 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  LH.LoftEnvironment = {
    drawBackdrop,
    drawMirrorMounts,
    drawCollectorStations
  };
})(window);
