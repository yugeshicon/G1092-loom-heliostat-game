/* ============================================================================
   LOOM HELIOSTAT — DPR-Aware Canvas2D Atelier Renderer
   Original sunlit brass & woven indigo aesthetic with braided spectral beams,
   diegetic protractor rings, colorblind glyphs, and living tapestry patterns.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  const M = LH.Math;
  const BW = LH.BOARD.WIDTH;
  const BH = LH.BOARD.HEIGHT;
  const PAD = LH.BOARD.FRAME_PAD;

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.dpr = 1;
      this.scale = 1;
      this.offsetX = 0;
      this.offsetY = 0;
      this.viewW = BW;
      this.viewH = BH;
      this.time = 0;
      this._outerGrad = null;
      this._vignetteGrad = null;
      this._activeOpticIds = new Set();
      this.resize();
    }

    resize() {
      const parent = this.canvas.parentElement;
      const w = Math.max(320, parent ? parent.clientWidth : global.innerWidth);
      const h = Math.max(240, parent ? parent.clientHeight : global.innerHeight);
      this.dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.viewW = w;
      this.viewH = h;
      this.canvas.width = Math.round(w * this.dpr);
      this.canvas.height = Math.round(h * this.dpr);
      this.canvas.style.width = w + 'px';
      this.canvas.style.height = h + 'px';

      // Fit logical 1280x800 cleanly with breathing room for HUD bars
      const sx = w / BW;
      const sy = h / BH;
      this.scale = Math.min(sx, sy);
      this.offsetX = (w - BW * this.scale) * 0.5;
      this.offsetY = (h - BH * this.scale) * 0.5;

      // Cache reusable static CanvasGradients on resize to eliminate per-frame allocations
      const ctx = this.ctx;
      const og = ctx.createRadialGradient(w * 0.5, h * 0.12, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      og.addColorStop(0, '#3a2417');
      og.addColorStop(0.45, '#143c42');
      og.addColorStop(1, '#170e09');
      this._outerGrad = og;

      const vg = ctx.createRadialGradient(BW * 0.5, BH * 0.5, BW * 0.28, BW * 0.5, BH * 0.5, BW * 0.65);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(4,7,13,0.34)');
      this._vignetteGrad = vg;
    }

    screenToBoard(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return {
        x: (sx - this.offsetX) / this.scale,
        y: (sy - this.offsetY) / this.scale
      };
    }

    drawGlyph(ctx, glyph, x, y, r, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (glyph === 'triangle') {
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.9, r * 0.72);
        ctx.lineTo(-r * 0.9, r * 0.72);
        ctx.closePath();
        ctx.fill();
      } else if (glyph === 'circle') {
        ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
        ctx.fill();
      } else if (glyph === 'diamond') {
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.85, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.85, 0);
        ctx.closePath();
        ctx.fill();
      } else if (glyph === 'star') {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          const rad = i % 2 === 0 ? r * 1.05 : r * 0.42;
          if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
      } else if (glyph === 'hex') {
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          if (i === 0) ctx.moveTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9);
          else ctx.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9);
        }
        ctx.closePath();
        ctx.fill();
      } else if (glyph === 'plus') {
        const w = r * 0.34;
        ctx.fillRect(-w, -r, w * 2, r * 2);
        ctx.fillRect(-r, -w, r * 2, w * 2);
      } else {
        // Solis sun dot
        ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82);
          ctx.lineTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    render(state) {
      const ctx = this.ctx;
      const t = state.time || 0;
      this.time = t;
      const quality = state.settings.quality || 'high';
      const showGuides = !!state.settings.guides;
      const showGlyphs = !!state.settings.glyphs;

      // Clear outer viewport using cached gradient (zero per-frame allocation)
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.fillStyle = this._outerGrad || '#170e09';
      ctx.fillRect(0, 0, this.viewW, this.viewH);

      // Transform into logical 1280x800 loom space (+ subtle mechanical vibration when triggered)
      ctx.translate(this.offsetX, this.offsetY);
      ctx.scale(this.scale, this.scale);
      if (state.shakeAmount && state.shakeAmount > 0.05 && quality !== 'low') {
        const sx = Math.sin(t * 74) * state.shakeAmount;
        const sy = Math.cos(t * 62) * state.shakeAmount * 0.7;
        ctx.translate(sx, sy);
      }

      this.drawLoomBackground(ctx, state, quality);
      if (LH.LoftEnvironment) {
        LH.LoftEnvironment.drawBackdrop(ctx, state, quality);
      }
      if (showGuides) this.drawJacquardGrid(ctx);
      this.drawTapestryBlueprint(ctx, state, t);
      this.drawBrassFrame(ctx);

      const optics = state.scene.optics || [];
      const suns = state.scene.suns || [];
      const nodes = state.scene.nodes || [];
      const trace = state.trace;

      // Solar mirror mounts & illuminated collector pedestals beneath interactive pieces
      if (LH.LoftEnvironment) {
        LH.LoftEnvironment.drawMirrorMounts(ctx, optics);
        LH.LoftEnvironment.drawCollectorStations(ctx, nodes, trace.nodeStates, state.nodeLocked, t);
      }

      // Rails drawn beneath carriages
      for (let i = 0; i < optics.length; i++) {
        if (optics[i].rail) this.drawRail(ctx, optics[i].rail);
      }

      // Active Tangled Warp Thread hazards
      if (state.scene.tangledThreads && state.scene.tangledThreads.length > 0) {
        this.drawTangledThreads(ctx, state.scene.tangledThreads, t);
      }

      // Hint chalk draft (if active)
      if (state.hintOpticId) {
        this.drawHintDraft(ctx, state, t);
      }

      // Solar Tracking sightline & normal vector guide when active
      if (state.trackingActive && state.selectedId) {
        this.drawTrackingSightline(ctx, state, t);
      }

      // Live spectral beams!
      this.drawBeams(ctx, trace.segments, t, quality);

      // Tapestry warp spool nodes + diegetic collector illumination bar meters
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const ns = trace.nodeStates[node.id] || { got: 0, req: 7, lit: false, partial: false, overmixed: false };
        const prog = state.nodeProgress[node.id] || 0;
        const locked = !!state.nodeLocked[node.id];
        this.drawNode(ctx, node, ns, prog, locked, t, showGlyphs, quality);
        if (state.mode !== 'title') {
          this.drawCollectorMeter(ctx, node, ns, prog, locked);
        }
      }

      // Optical hit flares + successful/blocked/missed transmission feedback
      if (quality !== 'low') {
        this.drawHitFlares(ctx, trace.hits, t);
      }
      if (state.relayTelemetry && state.relayTelemetry.relayLinks.length > 0) {
        this.drawRelayBadges(ctx, state.relayTelemetry.relayLinks, t);
      }

      // Reuse Set across frames to avoid GC churn
      const activeOpticIds = this._activeOpticIds;
      activeOpticIds.clear();
      for (let i = 0; i < trace.hits.length; i++) {
        if (trace.hits[i].opticId) activeOpticIds.add(trace.hits[i].opticId);
      }

      // Interactive optics
      for (let i = 0; i < optics.length; i++) {
        const op = optics[i];
        const isSel = state.selectedId === op.id;
        const isHov = state.hoverId === op.id;
        const isLit = activeOpticIds.has(op.id);
        if (op.type === 'mirror') this.drawMirror(ctx, op, isSel, isHov, showGuides, isLit);
        else if (op.type === 'splitter') this.drawSplitter(ctx, op, isSel, isHov, showGuides, isLit);
        else if (op.type === 'prism') this.drawPrism(ctx, op, isSel, isHov, trace.activePrismIds.has(op.id), t, showGuides);
        else if (op.type === 'filter') this.drawFilter(ctx, op, isSel, isHov, showGuides);
        else if (op.type === 'pillar') this.drawPillar(ctx, op);
      }

      // Interactive Shuttle-Weft Synchronization Track (real weave-boost timing)
      if (state.mode !== 'title' && state.shuttleSync && LH.Simulation && LH.Simulation.ShuttleSync) {
        this.drawSyncShuttleTrack(ctx, state.shuttleSync, t);
      }

      // Sun emitters & meridian dial
      for (let i = 0; i < suns.length; i++) {
        const s = suns[i];
        const isSel = state.selectedId === s.id;
        const isHov = state.hoverId === s.id;
        this.drawSun(ctx, s, isSel, isHov, t, state.sunHeld);
      }

      // Living dust motes & sparks (lit up dynamically by beams!)
      if (state.particles) {
        state.particles.render(ctx, trace.segments);
      }

      // Placement ghost preview in Free-Loom Atelier mode
      if (state.mode === 'sandbox' && state.sandboxTool && state.sandboxTool !== 'select' && state.sandboxTool !== 'delete' && state.pointerInBoard) {
        this.drawSandboxGhost(ctx, state.sandboxTool, state.pointerBoard.x, state.pointerBoard.y);
      }

      // Subtle dual-ring atmospheric EMP shockwave ripple on discharge
      if (state.empState && state.empState.pulseWave > 0.01) {
        const w = 1 - state.empState.pulseWave;
        ctx.save();
        ctx.fillStyle = `rgba(156, 45, 53, ${(state.empState.pulseWave * 0.1).toFixed(3)})`;
        ctx.fillRect(PAD, PAD, BW - PAD * 2, BH - PAD * 2);
        ctx.strokeStyle = `rgba(194, 65, 75, ${(state.empState.pulseWave * 0.7).toFixed(3)})`;
        ctx.lineWidth = 4 + w * 10;
        ctx.beginPath();
        ctx.arc(BW * 0.5, BH * 0.5, 40 + w * 760, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(240, 210, 133, ${(state.empState.pulseWave * 0.48).toFixed(3)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(BW * 0.5, BH * 0.5, 16 + w * 680, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Subtle daylight warmth tint reflecting simulation day cycle (Dawn -> Noon -> Golden Hour)
      if (state.solarState && state.solarState.warmthRgba && quality !== 'low') {
        ctx.fillStyle = state.solarState.warmthRgba;
        ctx.fillRect(PAD, PAD, BW - PAD * 2, BH - PAD * 2);
      }

      // Subtle paper/linen vignette polish (cached gradient)
      if (quality === 'high' && this._vignetteGrad) {
        ctx.fillStyle = this._vignetteGrad;
        ctx.fillRect(PAD, PAD, BW - PAD * 2, BH - PAD * 2);
      }
    }

    drawLoomBackground(ctx, state, quality) {
      const innerX = PAD, innerY = PAD, innerW = BW - PAD * 2, innerH = BH - PAD * 2;
      const pattern = LH.Textures.getLinenPattern(ctx);
      ctx.fillStyle = pattern || '#101824';
      ctx.fillRect(innerX, innerY, innerW, innerH);

      // Warm atmospheric sunlight wash emanating from active sun(s)
      const suns = state.scene.suns || [];
      if (quality !== 'low' && suns.length > 0) {
        for (let i = 0; i < suns.length; i++) {
          const s = suns[i];
          const col = LH.COLORS[typeof s.color === 'number' ? s.color : (LH.NAME_TO_BIT[s.color] || 7)];
          const g = ctx.createRadialGradient(s.x, s.y, 10, s.x, s.y, 540);
          g.addColorStop(0, `rgba(${col.rgb[0]}, ${col.rgb[1]}, ${col.rgb[2]}, 0.16)`);
          g.addColorStop(0.45, `rgba(${col.rgb[0]}, ${col.rgb[1]}, ${col.rgb[2]}, 0.045)`);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.fillRect(innerX, innerY, innerW, innerH);
        }
      }
    }

    drawJacquardGrid(ctx) {
      const step = LH.BOARD.GRID_STEP;
      ctx.save();
      ctx.strokeStyle = 'rgba(201, 162, 82, 0.075)';
      ctx.lineWidth = 1;
      for (let x = PAD + step; x < BW - PAD; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, PAD);
        ctx.lineTo(x, BH - PAD);
        ctx.stroke();
      }
      for (let y = PAD + step; y < BH - PAD; y += step) {
        ctx.beginPath();
        ctx.moveTo(PAD, y);
        ctx.lineTo(BW - PAD, y);
        ctx.stroke();
      }

      // Subtle brass crosshairs at grid intersections
      ctx.strokeStyle = 'rgba(231, 204, 133, 0.14)';
      for (let x = PAD + step; x < BW - PAD; x += step) {
        for (let y = PAD + step; y < BH - PAD; y += step) {
          ctx.beginPath();
          ctx.moveTo(x - 4, y);
          ctx.lineTo(x + 4, y);
          ctx.moveTo(x, y - 4);
          ctx.lineTo(x, y + 4);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    drawTapestryBlueprint(ctx, state, t) {
      const lines = state.scene.tapestryLines || [];
      if (lines.length === 0) return;

      const total = Math.max(1, state.trace.totalNodes || 1);
      const ratio = state.lockedCount / total;

      ctx.save();
      // Base chalk blueprint pattern
      ctx.setLineDash([7, 7]);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(218, 184, 108, 0.16)';
      for (let i = 0; i < lines.length; i++) {
        const l = lines[i];
        ctx.beginPath();
        ctx.moveTo(l[0], l[1]);
        ctx.lineTo(l[2], l[3]);
        ctx.stroke();
      }

      // Woven golden silk overlay lighting up proportionally to locked tapestry nodes!
      if (ratio > 0) {
        ctx.setLineDash([]);
        const pulse = 0.72 + 0.28 * Math.sin(t * 2.6);
        ctx.strokeStyle = `rgba(242, 212, 134, ${(0.18 + ratio * 0.42 * pulse).toFixed(3)})`;
        ctx.lineWidth = 1.8 + ratio * 1.4;
        const litLines = Math.ceil(lines.length * ratio);
        for (let i = 0; i < litLines; i++) {
          const l = lines[i];
          ctx.beginPath();
          ctx.moveTo(l[0], l[1]);
          ctx.lineTo(l[2], l[3]);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    drawBrassFrame(ctx) {
      ctx.save();
      // Outer Dark Walnut wooden loom frame border
      const walnutPat = LH.Textures.getWalnutPattern ? LH.Textures.getWalnutPattern(ctx) : null;
      ctx.strokeStyle = walnutPat || '#24160f';
      ctx.lineWidth = 30;
      ctx.strokeRect(PAD - 15, PAD - 15, BW - (PAD - 15) * 2, BH - (PAD - 15) * 2);

      // Subtle Victorian damask woven selvedge border strip along top & bottom edges
      const selvedgePat = LH.Textures.getSelvedgePattern ? LH.Textures.getSelvedgePattern(ctx) : null;
      if (selvedgePat) {
        ctx.fillStyle = selvedgePat;
        ctx.fillRect(PAD, PAD - 16, BW - PAD * 2, 12);
        ctx.fillRect(PAD, BH - PAD + 4, BW - PAD * 2, 12);
      }

      // Beveled recessed cloth shadow
      ctx.strokeStyle = 'rgba(10, 6, 4, 0.78)';
      ctx.lineWidth = 8;
      ctx.strokeRect(PAD - 4, PAD - 4, BW - (PAD - 4) * 2, BH - (PAD - 4) * 2);

      // Antique gold & copper brushed brass inner molding
      const frameGrad = ctx.createLinearGradient(0, 0, BW, BH);
      frameGrad.addColorStop(0, '#d1a94e');
      frameGrad.addColorStop(0.28, '#f0d285');
      frameGrad.addColorStop(0.55, '#b86b43');
      frameGrad.addColorStop(0.82, '#d1a94e');
      frameGrad.addColorStop(1, '#6e3a20');
      ctx.strokeStyle = frameGrad;
      ctx.lineWidth = 6;
      ctx.strokeRect(PAD - 3, PAD - 3, BW - (PAD - 3) * 2, BH - (PAD - 3) * 2);

      // Fine warm cream inner filigree rule
      ctx.strokeStyle = 'rgba(245, 235, 214, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(PAD + 3, PAD + 3, BW - (PAD + 3) * 2, BH - (PAD + 3) * 2);

      // Engraved ruler ticks along top and bottom rails
      ctx.strokeStyle = 'rgba(240, 210, 133, 0.32)';
      for (let x = PAD + 40; x < BW - PAD; x += 40) {
        const major = x % 80 === 0;
        const len = major ? 7 : 3.5;
        ctx.beginPath();
        ctx.moveTo(x, PAD);
        ctx.lineTo(x, PAD + len);
        ctx.moveTo(x, BH - PAD);
        ctx.lineTo(x, BH - PAD - len);
        ctx.stroke();
      }
      for (let y = PAD + 40; y < BH - PAD; y += 40) {
        const major = y % 80 === 0;
        const len = major ? 7 : 3.5;
        ctx.beginPath();
        ctx.moveTo(PAD, y);
        ctx.lineTo(PAD + len, y);
        ctx.moveTo(BW - PAD, y);
        ctx.lineTo(BW - PAD - len, y);
        ctx.stroke();
      }

      // Riveted copper & antique gold corner plates
      const corners = [
        [PAD, PAD], [BW - PAD, PAD], [BW - PAD, BH - PAD], [PAD, BH - PAD]
      ];
      for (let i = 0; i < corners.length; i++) {
        const cx = corners[i][0];
        const cy = corners[i][1];
        ctx.fillStyle = '#d1a94e';
        ctx.beginPath();
        ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff2c6';
        ctx.beginPath();
        ctx.arc(cx - 2, cy - 2, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#6e3a20';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.restore();
    }

    drawRail(ctx, rail) {
      ctx.save();
      // Outer recessed brass slot
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(5, 8, 14, 0.85)';
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(rail.x1, rail.y1);
      ctx.lineTo(rail.x2, rail.y2);
      ctx.stroke();

      // Burnished brass groove edges
      ctx.strokeStyle = '#a88134';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(rail.x1, rail.y1);
      ctx.lineTo(rail.x2, rail.y2);
      ctx.stroke();

      // Dark inner channel
      ctx.strokeStyle = '#182130';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(rail.x1, rail.y1);
      ctx.lineTo(rail.x2, rail.y2);
      ctx.stroke();

      // Tick marks along rail
      const d = M.dist(rail.x1, rail.y1, rail.x2, rail.y2);
      const steps = Math.max(2, Math.floor(d / 32));
      const nx = -(rail.y2 - rail.y1) / (d || 1);
      const ny = (rail.x2 - rail.x1) / (d || 1);
      ctx.strokeStyle = 'rgba(242, 216, 150, 0.45)';
      ctx.lineWidth = 1;
      for (let i = 1; i < steps; i++) {
        const u = i / steps;
        const px = M.lerp(rail.x1, rail.x2, u);
        const py = M.lerp(rail.y1, rail.y2, u);
        ctx.beginPath();
        ctx.moveTo(px + nx * 6, py + ny * 6);
        ctx.lineTo(px + nx * 10, py + ny * 10);
        ctx.stroke();
      }

      // End caps
      [[rail.x1, rail.y1], [rail.x2, rail.y2]].forEach(function (pt) {
        ctx.fillStyle = '#e5be66';
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#4e3512';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
      ctx.restore();
    }

    drawBeams(ctx, segments, t, quality) {
      if (!segments || segments.length === 0) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';

      // Pass 1: Wide soft bloom
      if (quality !== 'low') {
        for (let i = 0; i < segments.length; i++) {
          const s = segments[i];
          const col = LH.COLORS[s.color] || LH.COLORS[7];
          const a = (quality === 'high' ? 0.16 : 0.11) * s.intensity;
          ctx.strokeStyle = `rgba(${col.rgb[0]}, ${col.rgb[1]}, ${col.rgb[2]}, ${a.toFixed(3)})`;
          ctx.lineWidth = 24;
          ctx.beginPath();
          ctx.moveTo(s.x1, s.y1);
          ctx.lineTo(s.x2, s.y2);
          ctx.stroke();
        }
      }

      // Pass 2: Focused chromatic thread aura
      for (let i = 0; i < segments.length; i++) {
        const s = segments[i];
        const col = LH.COLORS[s.color] || LH.COLORS[7];
        ctx.strokeStyle = `rgba(${col.rgb[0]}, ${col.rgb[1]}, ${col.rgb[2]}, ${(0.42 * s.intensity).toFixed(3)})`;
        ctx.lineWidth = 8.5;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      }

      // Pass 3: Luminous spun-silk white core
      for (let i = 0; i < segments.length; i++) {
        const s = segments[i];
        const col = LH.COLORS[s.color] || LH.COLORS[7];
        ctx.strokeStyle = col.core;
        ctx.globalAlpha = 0.92 * s.intensity;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      }

      // Pass 4: Traveling braided shuttle pulses along each ray!
      ctx.globalAlpha = 1;
      for (let i = 0; i < segments.length; i++) {
        const s = segments[i];
        if (s.length < 36) continue;
        const col = LH.COLORS[s.color] || LH.COLORS[7];
        const speed = 220;
        const spacing = 135;
        const offset = (t * speed + i * 37) % spacing;
        for (let d = offset; d < s.length; d += spacing) {
          const px = s.x1 + s.dx * d;
          const py = s.y1 + s.dy * d;
          const tail = Math.min(28, d);
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.85 * s.intensity).toFixed(3)})`;
          ctx.lineWidth = 3.8;
          ctx.beginPath();
          ctx.moveTo(px - s.dx * tail, py - s.dy * tail);
          ctx.lineTo(px, py);
          ctx.stroke();

          ctx.fillStyle = col.core;
          ctx.beginPath();
          ctx.arc(px, py, 3.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    drawHitFlares(ctx, hits, t) {
      ctx.save();
      const pulse = 0.86 + 0.14 * Math.sin(t * 7);
      for (let i = 0; i < hits.length; i++) {
        const h = hits[i];
        const col = LH.COLORS[h.color] || LH.COLORS[7];
        const r = h.kind === 'wall' ? 12 : 16;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(h.x, h.y, 1, h.x, h.y, r * pulse);
        g.addColorStop(0, col.core);
        g.addColorStop(0.4, `rgba(${col.rgb[0]}, ${col.rgb[1]}, ${col.rgb[2]}, 0.55)`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(h.x, h.y, r * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Explicit visual transmission feedback: blocked (red X ring) vs missed (dashed reticle)
        if (h.transmission === 'blocked') {
          ctx.strokeStyle = 'rgba(194, 65, 75, 0.92)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(h.x, h.y, 9 * pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(h.x - 4, h.y - 4);
          ctx.lineTo(h.x + 4, h.y + 4);
          ctx.moveTo(h.x + 4, h.y - 4);
          ctx.lineTo(h.x - 4, h.y + 4);
          ctx.stroke();
        } else if (h.transmission === 'missed') {
          ctx.strokeStyle = 'rgba(245, 235, 214, 0.34)';
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(h.x, h.y, 8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      ctx.restore();
    }

    drawRelayBadges(ctx, links, t) {
      ctx.save();
      const pulse = 0.78 + 0.22 * Math.sin(t * 4);
      for (let i = 0; i < links.length; i++) {
        const lk = links[i];
        const mx = (lk.x1 + lk.x2) * 0.5;
        const my = (lk.y1 + lk.y2) * 0.5;
        const label = lk.incidenceDeg != null
          ? `${lk.from.toUpperCase()}→${lk.to.toUpperCase()} · ${Math.round(lk.incidenceDeg)}°`
          : `${lk.from.toUpperCase()}→${lk.to.toUpperCase()}`;

        ctx.globalAlpha = pulse;
        ctx.fillStyle = 'rgba(13, 40, 45, 0.88)';
        ctx.strokeStyle = 'rgba(240, 210, 133, 0.72)';
        ctx.lineWidth = 1.1;
        const tw = Math.max(66, label.length * 6.2 + 12);
        ctx.beginPath();
        ctx.roundRect(mx - tw * 0.5, my - 10, tw, 18, 9);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fff2c6';
        ctx.font = '700 9.5px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, mx, my - 0.5);
      }
      ctx.restore();
    }

    drawOpticGimbal(ctx, x, y, radius, angleDeg, isSel, isHov, showGuides) {
      if (isSel || isHov) {
        ctx.save();
        ctx.strokeStyle = isSel ? 'rgba(255, 232, 160, 0.85)' : 'rgba(242, 216, 150, 0.42)';
        ctx.lineWidth = isSel ? 2.0 : 1.4;
        ctx.beginPath();
        ctx.arc(x, y, radius + 12, 0, Math.PI * 2);
        ctx.stroke();

        // Protractor ticks around selected optic
        if (isSel && showGuides) {
          ctx.strokeStyle = 'rgba(242, 216, 150, 0.35)';
          ctx.lineWidth = 1;
          for (let a = 0; a < 360; a += 15) {
            const rad = M.degToRad(a);
            const major = a % 45 === 0;
            const r1 = radius + 12;
            const r2 = radius + (major ? 20 : 16);
            ctx.beginPath();
            ctx.moveTo(x + Math.cos(rad) * r1, y + Math.sin(rad) * r1);
            ctx.lineTo(x + Math.cos(rad) * r2, y + Math.sin(rad) * r2);
            ctx.stroke();
          }
          // Subtle live angle badge
          ctx.fillStyle = 'rgba(11, 17, 26, 0.88)';
          ctx.strokeStyle = 'rgba(226, 189, 102, 0.55)';
          ctx.lineWidth = 1;
          const badgeY = y + radius + 34;
          ctx.beginPath();
          ctx.roundRect(x - 26, badgeY - 10, 52, 20, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffe59c';
          ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(Math.round(M.normAngleDeg(angleDeg)) + '°', x, badgeY + 0.5);
        }
        ctx.restore();
      }
    }

    drawMirror(ctx, op, isSel, isHov, showGuides, isLit) {
      const hl = op.halfLen || LH.OPTIC_RADIUS.mirror;
      this.drawOpticGimbal(ctx, op.x, op.y, hl, op.angle, isSel, isHov, showGuides);

      ctx.save();
      ctx.translate(op.x, op.y);
      ctx.rotate(M.degToRad(op.angle));

      // Radiant specular sheen glow when mirror is actively catching sunlight
      if (isLit) {
        ctx.fillStyle = 'rgba(255, 242, 198, 0.28)';
        ctx.beginPath();
        ctx.ellipse(0, 0, hl + 6, 13, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pedestal shadow ring
      ctx.fillStyle = 'rgba(4, 7, 13, 0.45)';
      ctx.beginPath();
      ctx.arc(0, 4, 16, 0, Math.PI * 2);
      ctx.fill();

      // Brass mirror backing housing
      ctx.fillStyle = '#4f3715';
      ctx.strokeStyle = '#d4af5a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-hl - 2, -6, (hl + 2) * 2, 12, 5);
      ctx.fill();
      ctx.stroke();

      // Specular silvered mirror face stripe (double-sided heliostat glass)
      const glass = ctx.createLinearGradient(-hl, -3, hl, 3);
      glass.addColorStop(0, '#c8e4f5');
      glass.addColorStop(0.5, '#ffffff');
      glass.addColorStop(1, '#b8d7eb');
      ctx.fillStyle = glass;
      ctx.fillRect(-hl + 2, -2.5, (hl - 2) * 2, 5);

      // End rotation grip caps
      [-hl, hl].forEach(function (ex) {
        ctx.fillStyle = isSel ? '#ffe6a3' : '#cfa64e';
        ctx.beginPath();
        ctx.arc(ex, 0, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#452e0d';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });

      // Center brass pivot boss
      ctx.fillStyle = op.rail ? '#f2cf78' : '#b88f3a';
      ctx.beginPath();
      ctx.arc(0, 0, op.rail ? 9 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3f290a';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (op.rail) {
        ctx.fillStyle = '#3f290a';
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    drawSplitter(ctx, op, isSel, isHov, showGuides, isLit) {
      const hl = op.halfLen || LH.OPTIC_RADIUS.splitter;
      this.drawOpticGimbal(ctx, op.x, op.y, hl, op.angle, isSel, isHov, showGuides);

      ctx.save();
      ctx.translate(op.x, op.y);
      ctx.rotate(M.degToRad(op.angle));

      if (isLit) {
        ctx.fillStyle = 'rgba(92, 229, 255, 0.24)';
        ctx.beginPath();
        ctx.ellipse(0, 0, hl + 6, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Translucent cyan-silver dichroic crystal blade
      ctx.fillStyle = 'rgba(110, 224, 255, 0.32)';
      ctx.strokeStyle = '#80eaff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-hl, -6.5, hl * 2, 13, 6);
      ctx.fill();
      ctx.stroke();

      // Diagonal dashed half-silvered hatching so players immediately recognize it splits!
      ctx.strokeStyle = 'rgba(255, 245, 200, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(-hl + 5, 0);
      ctx.lineTo(hl - 5, 0);
      ctx.stroke();
      ctx.setLineDash([]);

      // Brass end clamps
      [-hl, hl].forEach(function (ex) {
        ctx.fillStyle = '#d9b159';
        ctx.beginPath();
        ctx.arc(ex, 0, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3a2810';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });

      // Center jewel
      ctx.fillStyle = '#b4f5ff';
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#256c85';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    drawPrism(ctx, op, isSel, isHov, isActive, t, showGuides) {
      const r = op.radius || 28;
      this.drawOpticGimbal(ctx, op.x, op.y, r + 8, op.angle, isSel, isHov, showGuides);

      ctx.save();
      ctx.translate(op.x, op.y);
      ctx.rotate(M.degToRad(op.angle));

      // Active spectral halo
      if (isActive) {
        const pulse = 0.85 + 0.15 * Math.sin(t * 5);
        const g = ctx.createRadialGradient(0, 0, 6, 0, 0, r * 1.9 * pulse);
        g.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
        g.addColorStop(0.5, 'rgba(87, 226, 255, 0.16)');
        g.addColorStop(1, 'rgba(255, 184, 77, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.9 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rotating outer brass ring
      ctx.strokeStyle = isSel ? '#ffe6a3' : '#b88f3a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, r + 4, 0, Math.PI * 2);
      ctx.stroke();

      // Crystal equilateral prism oriented along +X exit axis
      const grad = ctx.createLinearGradient(-r, -r, r, r);
      grad.addColorStop(0, 'rgba(255, 204, 128, 0.55)');
      grad.addColorStop(0.5, 'rgba(240, 250, 255, 0.72)');
      grad.addColorStop(1, 'rgba(87, 226, 255, 0.55)');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#e8f7ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, -r * 0.85);
      ctx.lineTo(r * 1.02, 0);
      ctx.lineTo(-r * 0.92, r * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Color-coded exit indicator pips matching prism's exact split fan!
      const emissions = LH.Optics.getPrismEmissions({ angle: 0, splitMode: op.splitMode, spreadDeg: op.spreadDeg }, 7);
      for (let i = 0; i < emissions.length; i++) {
        const em = emissions[i];
        const d = M.dirFromDeg(em.angle);
        const col = LH.COLORS[em.color];
        ctx.fillStyle = col.beam;
        ctx.beginPath();
        ctx.arc(d.x * (r + 4), d.y * (r + 4), 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0e1622';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.restore();
    }

    drawFilter(ctx, op, isSel, isHov, showGuides) {
      const hl = op.halfLen || LH.OPTIC_RADIUS.filter;
      const bit = typeof op.filterColor === 'number' ? op.filterColor : (LH.NAME_TO_BIT[op.filterColor] || 1);
      const col = LH.COLORS[bit] || LH.COLORS[1];
      this.drawOpticGimbal(ctx, op.x, op.y, hl, op.angle, isSel, isHov, showGuides);

      ctx.save();
      ctx.translate(op.x, op.y);
      ctx.rotate(M.degToRad(op.angle));

      // Stained-glass tinted blade
      ctx.fillStyle = `rgba(${col.rgb[0]}, ${col.rgb[1]}, ${col.rgb[2]}, 0.55)`;
      ctx.strokeStyle = col.core;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-hl, -7, hl * 2, 14, 7);
      ctx.fill();
      ctx.stroke();

      // Brass clasps at tips
      [-hl, hl].forEach(function (ex) {
        ctx.fillStyle = '#d4aa4f';
        ctx.beginPath();
        ctx.arc(ex, 0, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3f290a';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      });
      ctx.restore();
    }

    drawPillar(ctx, op) {
      const r = op.radius || LH.OPTIC_RADIUS.pillar;
      ctx.save();
      // Drop shadow
      ctx.fillStyle = 'rgba(3, 5, 10, 0.55)';
      ctx.beginPath();
      ctx.arc(op.x, op.y + 5, r + 2, 0, Math.PI * 2);
      ctx.fill();

      // Obsidian stone body
      const g = ctx.createRadialGradient(op.x - r * 0.25, op.y - r * 0.25, 4, op.x, op.y, r);
      g.addColorStop(0, '#364152');
      g.addColorStop(0.65, '#19202c');
      g.addColorStop(1, '#0d1118');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(op.x, op.y, r, 0, Math.PI * 2);
      ctx.fill();

      // Bronze bezel ring
      ctx.strokeStyle = '#8b682e';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Carved inner cross-lozenge emblem
      ctx.strokeStyle = 'rgba(201, 162, 82, 0.34)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(op.x, op.y, r * 0.58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(op.x - r * 0.32, op.y);
      ctx.lineTo(op.x + r * 0.32, op.y);
      ctx.moveTo(op.x, op.y - r * 0.32);
      ctx.lineTo(op.x, op.y + r * 0.32);
      ctx.stroke();
      ctx.restore();
    }

    drawSun(ctx, sun, isSel, isHov, t, sunHeld) {
      const colBit = typeof sun.color === 'number' ? sun.color : (LH.NAME_TO_BIT[sun.color] || 7);
      const col = LH.COLORS[colBit] || LH.COLORS[7];
      const d = M.dirFromDeg(sun.angle);

      ctx.save();
      // If adjustable, draw brass meridian aiming arc!
      if (sun.adjustable) {
        const minA = M.degToRad(sun.minAngle != null ? sun.minAngle : sun.angle - 35);
        const maxA = M.degToRad(sun.maxAngle != null ? sun.maxAngle : sun.angle + 35);
        const arcR = 54;
        ctx.strokeStyle = sunHeld ? 'rgba(92, 229, 255, 0.65)' : 'rgba(242, 216, 150, 0.45)';
        ctx.lineWidth = 3;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(sun.x, sun.y, arcR, minA, maxA);
        ctx.stroke();
        ctx.setLineDash([]);

        // Draggable dial knob
        const kx = sun.x + d.x * arcR;
        const ky = sun.y + d.y * arcR;
        ctx.fillStyle = isHov || isSel ? '#ffeaa6' : '#d4aa4f';
        ctx.beginPath();
        ctx.arc(kx, ky, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3b260b';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Radiant corona
      const pulse = 0.9 + 0.1 * Math.sin(t * 4.2);
      const g = ctx.createRadialGradient(sun.x, sun.y, 4, sun.x, sun.y, 44 * pulse);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.32, col.glow);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sun.x, sun.y, 44 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Ornate brass solar housing ring
      ctx.fillStyle = '#1d2738';
      ctx.strokeStyle = isSel || isHov ? '#fff0bd' : '#d4aa4f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sun.x, sun.y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Aperture nozzle pointing along emission angle
      ctx.save();
      ctx.translate(sun.x, sun.y);
      ctx.rotate(M.degToRad(sun.angle));
      ctx.fillStyle = '#e5be66';
      ctx.beginPath();
      ctx.moveTo(14, -7);
      ctx.lineTo(28, -4.5);
      ctx.lineTo(28, 4.5);
      ctx.lineTo(14, 7);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#4a3210';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      // Inner luminous sun core
      ctx.fillStyle = col.core;
      ctx.beginPath();
      ctx.arc(sun.x, sun.y, 12.5, 0, Math.PI * 2);
      ctx.fill();

      // Sun drift indicator dot
      if (sun.drift) {
        ctx.fillStyle = sunHeld ? '#5ce5ff' : '#ffd875';
        ctx.font = '700 9px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(sunHeld ? 'HELD' : 'DRIFT', sun.x, sun.y - 30);
      }
      ctx.restore();
    }

    drawNode(ctx, node, ns, progress, locked, t, showGlyphs, quality) {
      const r = node.radius || LH.OPTIC_RADIUS.node;
      const reqBit = node.color === 'any' || node.color === 0
        ? 0
        : (typeof node.color === 'number' ? node.color : (LH.NAME_TO_BIT[node.color] || 7));
      const col = LH.COLORS[reqBit] || LH.COLORS[7];

      ctx.save();
      // Glow halo when lit or locked
      if ((ns.lit || locked) && quality !== 'low') {
        const pulse = 0.88 + 0.12 * Math.sin(t * 6);
        const g = ctx.createRadialGradient(node.x, node.y, r * 0.2, node.x, node.y, r * 2.4 * pulse);
        g.addColorStop(0, `rgba(${col.rgb[0]}, ${col.rgb[1]}, ${col.rgb[2]}, ${locked ? 0.58 : 0.4})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r * 2.4 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dark woven spool socket
      ctx.fillStyle = locked
        ? `rgba(${col.rgb[0]}, ${col.rgb[1]}, ${col.rgb[2]}, 0.34)`
        : 'rgba(9, 14, 22, 0.88)';
      ctx.beginPath();
      ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
      ctx.fill();

      // Target color outer brass ring
      ctx.strokeStyle = locked ? col.core : (ns.overmixed ? '#ff5f5f' : col.beam);
      ctx.lineWidth = locked ? 3.2 : 2.4;
      ctx.stroke();

      // Progress weave radial arc
      if (progress > 0.01 && !locked) {
        ctx.strokeStyle = col.core;
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(node.x, node.y, r + 5, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * progress);
        ctx.stroke();
      }

      // Locked mandala petals ring!
      if (locked) {
        ctx.save();
        ctx.translate(node.x, node.y);
        ctx.rotate(t * 0.55);
        ctx.strokeStyle = `rgba(${col.rgb[0]}, ${col.rgb[1]}, ${col.rgb[2]}, 0.85)`;
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * (r + 5), Math.sin(a) * (r + 5), 2.5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Partial mix feedback: show colored arcs for missing needed threads!
      if (ns.partial && !locked) {
        ctx.strokeStyle = col.glow;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(node.x, node.y, r + 7, t * 2, t * 2 + Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Colorblind-safe geometric glyph in spool center
      if (showGlyphs) {
        this.drawGlyph(ctx, col.glyph, node.x, node.y, r * 0.44, locked ? col.core : col.beam);
      } else {
        ctx.fillStyle = locked ? col.core : col.beam;
        ctx.beginPath();
        ctx.arc(node.x, node.y, locked ? 7 : 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Tiny label underneath composite color nodes so color mixing feels crystal clear
      if (reqBit === 3 || reqBit === 5 || reqBit === 6) {
        ctx.fillStyle = 'rgba(246, 239, 222, 0.82)';
        ctx.font = '700 9px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        const formula = reqBit === 3 ? 'AMBER + CYAN' : (reqBit === 5 ? 'AMBER + ROSE' : 'CYAN + ROSE');
        ctx.fillText(formula, node.x, node.y + r + 15);
      }
      ctx.restore();
    }

    drawCollectorMeter(ctx, node, ns, progress, locked) {
      const r = node.radius || LH.OPTIC_RADIUS.node;
      const reqBit = node.color === 'any' || node.color === 0
        ? 0
        : (typeof node.color === 'number' ? node.color : (LH.NAME_TO_BIT[node.color] || 7));
      const isComposite = (reqBit === 3 || reqBit === 5 || reqBit === 6);
      const barW = 46;
      const barH = 6;
      const bx = node.x - barW * 0.5;
      const by = node.y + r + (isComposite ? 22 : 11);
      const pct = Math.round(M.clamp(progress, 0, 1) * 100);

      ctx.save();
      // Dark walnut meter casing with antique gold rim
      ctx.fillStyle = 'rgba(23, 14, 9, 0.88)';
      ctx.strokeStyle = locked ? '#7bf0c1' : (ns.overmixed ? '#c2414b' : 'rgba(209, 169, 78, 0.58)');
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, barW, barH, 3);
      ctx.fill();
      ctx.stroke();

      // Live illumination fill
      if (progress > 0.01) {
        const fillCol = locked ? '#4ce8a8' : (ns.overmixed ? '#c2414b' : (ns.lit ? '#ffd57a' : '#b86b43'));
        ctx.fillStyle = fillCol;
        ctx.beginPath();
        ctx.roundRect(bx + 1, by + 1, Math.max(2, (barW - 2) * M.clamp(progress, 0, 1)), barH - 2, 2);
        ctx.fill();
      }

      // Crisp % caption when charging, locked, or partial
      if (pct > 0 || ns.partial || ns.overmixed) {
        ctx.fillStyle = locked ? '#e6fff3' : (ns.overmixed ? '#fde4e6' : '#f5ebd6');
        ctx.font = '700 8.5px "Segoe UI", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ns.overmixed ? 'ERR' : `${pct}%`, node.x, by + barH + 9);
      }
      ctx.restore();
    }

    drawSyncShuttleTrack(ctx, sy, t) {
      const S = LH.Simulation.ShuttleSync;
      const inSync = sy.syncState === 'in-sync';
      ctx.save();

      // Delicate vertical golden synchronization plumb-line showing active sweep column
      const lineGrad = ctx.createLinearGradient(0, PAD + 30, 0, sy.y);
      lineGrad.addColorStop(0, 'rgba(255, 213, 122, 0)');
      lineGrad.addColorStop(0.5, inSync ? 'rgba(255, 232, 160, 0.34)' : 'rgba(209, 169, 78, 0.12)');
      lineGrad.addColorStop(1, inSync ? 'rgba(255, 242, 198, 0.58)' : 'rgba(209, 169, 78, 0.24)');
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = inSync ? 2.2 : 1.2;
      ctx.setLineDash(inSync ? [] : [5, 7]);
      ctx.beginPath();
      ctx.moveTo(sy.x, PAD + 30);
      ctx.lineTo(sy.x, sy.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Recessed walnut & brass weaving shuttle raceway
      ctx.strokeStyle = 'rgba(23, 14, 9, 0.72)';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(S.TRACK_X_MIN, sy.y);
      ctx.lineTo(S.TRACK_X_MAX, sy.y);
      ctx.stroke();

      ctx.strokeStyle = inSync ? '#f0d285' : 'rgba(209, 169, 78, 0.48)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(S.TRACK_X_MIN, sy.y);
      ctx.lineTo(S.TRACK_X_MAX, sy.y);
      ctx.stroke();

      // Leather picker end boxes
      [S.TRACK_X_MIN, S.TRACK_X_MAX].forEach(function (ex) {
        ctx.fillStyle = '#3a2417';
        ctx.strokeStyle = '#d1a94e';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(ex - 7, sy.y - 9, 14, 18, 4);
        ctx.fill();
        ctx.stroke();
      });

      // Sync window glow halo when aligned with a lit collector!
      if (inSync) {
        const pulse = 0.85 + 0.15 * Math.sin(t * 14);
        ctx.fillStyle = 'rgba(255, 224, 146, 0.28)';
        ctx.beginPath();
        ctx.arc(sy.x, sy.y, 34 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      // Flying wooden shuttle carriage
      ctx.fillStyle = inSync ? '#f0d285' : '#b86b43';
      ctx.strokeStyle = inSync ? '#fffef5' : '#f0d285';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(sy.x, sy.y, 24, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Silk weft bobbin highlight core
      ctx.fillStyle = '#fff2c6';
      ctx.beginPath();
      ctx.ellipse(sy.x, sy.y, 9, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny direction chevron + SYNC badge
      ctx.fillStyle = '#fff2c6';
      ctx.font = '700 8.5px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(inSync ? 'SYNC ×2.4' : (sy.dir > 0 ? '→' : '←'), sy.x, sy.y - 12);
      ctx.restore();
    }

    drawTangledThreads(ctx, threads, t) {
      ctx.save();
      for (let i = 0; i < threads.length; i++) {
        const th = threads[i];
        const dx = th.x2 - th.x1;
        const dy = th.y2 - th.y1;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        // Soft warning aura
        ctx.strokeStyle = 'rgba(194, 65, 75, 0.28)';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(th.x1, th.y1);
        ctx.lineTo(th.x2, th.y2);
        ctx.stroke();

        // Braided tangled textile-red warp cords
        for (let strand = -1; strand <= 1; strand++) {
          ctx.strokeStyle = strand === 0 ? '#ff8b94' : '#9c2d35';
          ctx.lineWidth = strand === 0 ? 2.2 : 2.6;
          ctx.beginPath();
          const steps = 16;
          for (let s = 0; s <= steps; s++) {
            const u = s / steps;
            const wave = Math.sin(u * Math.PI * 5 + t * 5 + strand * 2.1 + i) * 5.2;
            const px = th.x1 + dx * u + nx * wave;
            const py = th.y1 + dy * u + ny * wave;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }

        // Brass anchor clamps at both ends
        [[th.x1, th.y1], [th.x2, th.y2]].forEach(function (pt) {
          ctx.fillStyle = '#3a2417';
          ctx.strokeStyle = '#d1a94e';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(pt[0], pt[1], 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      }
      ctx.restore();
    }

    drawHintDraft(ctx, state, t) {
      const targetId = state.hintOpticId;
      let target = state.scene.optics.find(function (o) { return o.id === targetId; });
      if (!target) {
        target = state.scene.suns.find(function (s) { return s.id === targetId; });
      }
      if (!target) return;

      const hx = target.hintX != null ? target.hintX : target.x;
      const hy = target.hintY != null ? target.hintY : target.y;
      const ha = target.hintAngle != null ? target.hintAngle : target.angle;
      const pulse = 0.55 + 0.45 * Math.sin(t * 5.2);

      ctx.save();
      ctx.strokeStyle = `rgba(255, 226, 128, ${pulse.toFixed(3)})`;
      ctx.lineWidth = 2.6;
      ctx.setLineDash([7, 5]);

      if (target.type === 'prism') {
        ctx.translate(hx, hy);
        ctx.rotate(M.degToRad(ha));
        const r = target.radius || 28;
        ctx.beginPath();
        ctx.moveTo(-r * 0.92, -r * 0.85);
        ctx.lineTo(r * 1.02, 0);
        ctx.lineTo(-r * 0.92, r * 0.85);
        ctx.closePath();
        ctx.stroke();
      } else if (target.adjustable) {
        const d = M.dirFromDeg(ha);
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + d.x * 160, hy + d.y * 160);
        ctx.stroke();
      } else {
        const hl = target.halfLen || LH.OPTIC_RADIUS.mirror;
        const b = M.getBladeEndpoints(hx, hy, ha, hl + 10);
        ctx.beginPath();
        ctx.moveTo(b.ax, b.ay);
        ctx.lineTo(b.bx, b.by);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(hx, hy, 14, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    drawTrackingSightline(ctx, state, t) {
      let target = (state.scene.optics || []).find((o) => o.id === state.selectedId);
      const isSun = !target;
      if (!target) {
        target = (state.scene.suns || []).find((s) => s.id === state.selectedId);
      }
      if (!target) return;

      const a = target.angle || 0;
      const pulse = 0.45 + 0.35 * Math.sin(t * 4.5);
      ctx.save();
      ctx.strokeStyle = `rgba(92, 229, 255, ${pulse.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 6]);

      if (isSun || target.type === 'prism') {
        const d = M.dirFromDeg(a);
        ctx.beginPath();
        ctx.moveTo(target.x, target.y);
        ctx.lineTo(target.x + d.x * 260, target.y + d.y * 260);
        ctx.stroke();
      } else {
        // Draw perpendicular optical normal axis for precise mirror/splitter aiming
        const n = M.dirFromDeg(a + 90);
        ctx.beginPath();
        ctx.moveTo(target.x - n.x * 110, target.y - n.y * 110);
        ctx.lineTo(target.x + n.x * 110, target.y + n.y * 110);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    drawSandboxGhost(ctx, tool, x, y) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = '#ffe599';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(x, y, tool === 'node' ? 24 : 32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  LH.Renderer = Renderer;
})(window);
