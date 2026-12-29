/* ============================================================================
   LOOM HELIOSTAT — Pure 2D Optical Raytracer
   Handles specular mirrors, dichroic splitters, spectral prisms, color filters,
   obsidian pillar occlusion, additive weave-node color mixing, and cycle guards.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  const M = LH.Math;
  const W = LH.BOARD.WIDTH;
  const H = LH.BOARD.HEIGHT;
  const PAD = LH.BOARD.FRAME_PAD;

  /**
   * Intersect ray with the inner brass frame boundary.
   */
  function intersectBoardBounds(ox, oy, dx, dy) {
    const minX = PAD;
    const minY = PAD;
    const maxX = W - PAD;
    const maxY = H - PAD;
    let bestT = LH.WEAVE.RAY_MAX_DIST;
    let edge = null;

    if (dx > 1e-6) {
      const t = (maxX - ox) / dx;
      if (t > 0.5 && t < bestT) { bestT = t; edge = 'right'; }
    } else if (dx < -1e-6) {
      const t = (minX - ox) / dx;
      if (t > 0.5 && t < bestT) { bestT = t; edge = 'left'; }
    }
    if (dy > 1e-6) {
      const t = (maxY - oy) / dy;
      if (t > 0.5 && t < bestT) { bestT = t; edge = 'bottom'; }
    } else if (dy < -1e-6) {
      const t = (minY - oy) / dy;
      if (t > 0.5 && t < bestT) { bestT = t; edge = 'top'; }
    }

    return { t: bestT, x: ox + dx * bestT, y: oy + dy * bestT, edge: edge };
  }

  /**
   * Compute prism emitted component rays based on incoming color and prism orientation.
   * Each prism rotates its spectral fan directly with prism.angle for tactile aiming.
   */
  function getPrismEmissions(optic, inColor) {
    const mode = optic.splitMode || 'ac'; // 'ac' (Amber+Cyan), 'ar', 'cr', 'all'
    const spread = optic.spreadDeg != null ? optic.spreadDeg : 22;
    const baseAngle = optic.angle || 0;
    const out = [];

    const hasA = (inColor & 1) !== 0;
    const hasC = (inColor & 2) !== 0;
    const hasR = (inColor & 4) !== 0;

    if (mode === 'all') {
      if (hasA) out.push({ angle: baseAngle - spread, color: 1 });
      if (hasR) out.push({ angle: baseAngle, color: 4 });
      if (hasC) out.push({ angle: baseAngle + spread, color: 2 });
    } else if (mode === 'ar') {
      if (hasA) out.push({ angle: baseAngle - spread, color: 1 });
      if (hasR) out.push({ angle: baseAngle + spread, color: 4 });
      if (!hasA && !hasR && hasC) out.push({ angle: baseAngle, color: 2 });
    } else if (mode === 'cr') {
      if (hasC) out.push({ angle: baseAngle - spread, color: 2 });
      if (hasR) out.push({ angle: baseAngle + spread, color: 4 });
      if (!hasC && !hasR && hasA) out.push({ angle: baseAngle, color: 1 });
    } else {
      // default 'ac': splits White (or Amber+Cyan) cleanly into Amber and Cyan
      if (hasA) out.push({ angle: baseAngle - spread, color: 1 });
      if (hasC) out.push({ angle: baseAngle + spread, color: 2 });
      if (!hasA && !hasC && hasR) out.push({ angle: baseAngle, color: 4 });
    }
    return out;
  }

  /**
   * Trace the entire optical scene.
   * scene: { suns: [...], optics: [...], nodes: [...] }
   * Returns { segments, hits, nodeStates, activePrismIds, litCount, totalNodes }
   */
  function traceScene(scene) {
    const segments = [];
    const hits = [];
    const activePrismIds = new Set();
    const queue = [];
    const seen = new Set();

    const optics = scene.optics || [];
    const nodes = scene.nodes || [];
    const nodeBits = new Map();
    const nodeRays = new Map();
    for (let i = 0; i < nodes.length; i++) {
      nodeBits.set(nodes[i].id, 0);
      nodeRays.set(nodes[i].id, []);
    }

    // Seed rays from all Sun emitters
    const suns = scene.suns || [];
    for (let i = 0; i < suns.length; i++) {
      const sun = suns[i];
      const d = M.dirFromDeg(sun.angle);
      const col = typeof sun.color === 'number' ? sun.color : (LH.NAME_TO_BIT[sun.color] || 7);
      queue.push({
        ox: sun.x,
        oy: sun.y,
        dx: d.x,
        dy: d.y,
        color: col,
        intensity: 1.0,
        depth: 0,
        ignoreId: null,
        fromSun: sun.id
      });
    }

    let rayCount = 0;

    while (queue.length > 0 && rayCount < LH.WEAVE.MAX_RAYS) {
      const ray = queue.shift();
      rayCount++;

      // Cycle / duplicate guard using quantized ray state
      const key = `${Math.round(ray.ox / 4)},${Math.round(ray.oy / 4)},${Math.round(Math.atan2(ray.dy, ray.dx) * 30)},${ray.color}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const bound = intersectBoardBounds(ray.ox, ray.oy, ray.dx, ray.dy);
      let best = { t: bound.t, x: bound.x, y: bound.y, kind: 'wall', optic: null, nx: 0, ny: 0 };

      // Check all solid / interactive optics
      for (let i = 0; i < optics.length; i++) {
        const op = optics[i];
        if (op.id === ray.ignoreId) continue;

        if (op.type === 'mirror' || op.type === 'splitter' || op.type === 'filter') {
          const halfLen = op.halfLen || (op.type === 'filter' ? LH.OPTIC_RADIUS.filter : LH.OPTIC_RADIUS.mirror);
          const b = M.getBladeEndpoints(op.x, op.y, op.angle, halfLen);
          const hit = M.raySegmentIntersect(ray.ox, ray.oy, ray.dx, ray.dy, b.ax, b.ay, b.bx, b.by, 1.5);
          if (hit && hit.t < best.t) {
            best = { t: hit.t, x: hit.x, y: hit.y, kind: op.type, optic: op, nx: b.nx, ny: b.ny };
          }
        } else if (op.type === 'prism') {
          const r = op.radius || 26;
          const hit = M.rayCircleIntersect(ray.ox, ray.oy, ray.dx, ray.dy, op.x, op.y, r, 1.5);
          if (hit && hit.t < best.t) {
            best = { t: hit.t, x: hit.x, y: hit.y, kind: 'prism', optic: op, nx: hit.nx, ny: hit.ny };
          }
        } else if (op.type === 'pillar') {
          const r = op.radius || LH.OPTIC_RADIUS.pillar;
          const hit = M.rayCircleIntersect(ray.ox, ray.oy, ray.dx, ray.dy, op.x, op.y, r, 1.5);
          if (hit && hit.t < best.t) {
            best = { t: hit.t, x: hit.x, y: hit.y, kind: 'pillar', optic: op, nx: hit.nx, ny: hit.ny };
          }
        }
      }

      // Check active tangled warp thread barriers (block light cleanly as textile hazard!)
      const tangled = scene.tangledThreads || [];
      for (let i = 0; i < tangled.length; i++) {
        const th = tangled[i];
        const hit = M.raySegmentIntersect(ray.ox, ray.oy, ray.dx, ray.dy, th.x1, th.y1, th.x2, th.y2, 1.5);
        if (hit && hit.t < best.t) {
          const sx = th.x2 - th.x1;
          const sy = th.y2 - th.y1;
          const sl = Math.hypot(sx, sy) || 1;
          best = { t: hit.t, x: hit.x, y: hit.y, kind: 'tangle', optic: th, nx: -sy / sl, ny: sx / sl };
        }
      }

      // Check which tapestry weave nodes this segment threads through (beams pass right through nodes!)
      let hitAnyNode = false;
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const r = (node.radius || LH.OPTIC_RADIUS.node) + 2;
        const nh = M.rayHitsCircleWithin(ray.ox, ray.oy, ray.dx, ray.dy, best.t, node.x, node.y, r);
        if (nh) {
          hitAnyNode = true;
          nodeBits.set(node.id, nodeBits.get(node.id) | ray.color);
          nodeRays.get(node.id).push(ray.color);
        }
      }

      // Compute realistic incidence angle relative to surface normal (0..90 deg)
      let incidenceDeg = null;
      if (best.kind !== 'wall') {
        const nd = Math.min(1, Math.max(0, Math.abs(ray.dx * best.nx + ray.dy * best.ny)));
        incidenceDeg = M.radToDeg(Math.acos(nd));
      }

      // Classify light transmission outcome for clear visual feedback
      let transmission = 'missed';
      if (best.kind === 'pillar' || best.kind === 'tangle') transmission = 'blocked';
      else if (best.kind !== 'wall' || hitAnyNode) transmission = 'success';

      // Emit enriched beam segment
      segments.push({
        x1: ray.ox,
        y1: ray.oy,
        x2: best.x,
        y2: best.y,
        dx: ray.dx,
        dy: ray.dy,
        length: best.t,
        color: ray.color,
        intensity: ray.intensity,
        depth: ray.depth,
        fromSun: ray.fromSun || null,
        fromOpticId: ray.ignoreId || null,
        hitKind: best.kind,
        hitOpticId: best.optic ? best.optic.id : null,
        hitNode: hitAnyNode,
        incidenceDeg: incidenceDeg,
        transmission: transmission
      });

      if (best.kind === 'wall') {
        hits.push({ x: best.x, y: best.y, color: ray.color, kind: 'wall', transmission: transmission });
        continue;
      }

      hits.push({
        x: best.x,
        y: best.y,
        color: ray.color,
        kind: best.kind,
        opticId: best.optic.id,
        incidenceDeg: incidenceDeg,
        transmission: transmission
      });

      if (ray.depth >= LH.WEAVE.MAX_BOUNCES) continue;

      if (best.kind === 'pillar' || best.kind === 'tangle') {
        continue; // Absorbed cleanly
      }

      if (best.kind === 'mirror') {
        const ref = M.reflect(ray.dx, ray.dy, best.nx, best.ny);
        queue.push({
          ox: best.x + ref.x * 1.5,
          oy: best.y + ref.y * 1.5,
          dx: ref.x,
          dy: ref.y,
          color: ray.color,
          intensity: Math.max(0.55, ray.intensity * 0.96),
          depth: ray.depth + 1,
          ignoreId: best.optic.id
        });
      } else if (best.kind === 'splitter') {
        const ref = M.reflect(ray.dx, ray.dy, best.nx, best.ny);
        const childIntensity = Math.max(0.52, ray.intensity * 0.85);
        // Reflected ray
        queue.push({
          ox: best.x + ref.x * 1.5,
          oy: best.y + ref.y * 1.5,
          dx: ref.x,
          dy: ref.y,
          color: ray.color,
          intensity: childIntensity,
          depth: ray.depth + 1,
          ignoreId: best.optic.id
        });
        // Transmitted straight-through ray
        queue.push({
          ox: best.x + ray.dx * 2.0,
          oy: best.y + ray.dy * 2.0,
          dx: ray.dx,
          dy: ray.dy,
          color: ray.color,
          intensity: childIntensity,
          depth: ray.depth + 1,
          ignoreId: best.optic.id
        });
      } else if (best.kind === 'filter') {
        const filterCol = typeof best.optic.filterColor === 'number'
          ? best.optic.filterColor
          : (LH.NAME_TO_BIT[best.optic.filterColor] || 1);
        const outColor = ray.color & filterCol;
        if (outColor > 0) {
          queue.push({
            ox: best.x + ray.dx * 2.0,
            oy: best.y + ray.dy * 2.0,
            dx: ray.dx,
            dy: ray.dy,
            color: outColor,
            intensity: Math.max(0.6, ray.intensity * 0.95),
            depth: ray.depth + 1,
            ignoreId: best.optic.id
          });
        }
      } else if (best.kind === 'prism') {
        activePrismIds.add(best.optic.id);
        const emissions = getPrismEmissions(best.optic, ray.color);
        const exitDist = (best.optic.radius || 26) + 2;
        for (let k = 0; k < emissions.length; k++) {
          const em = emissions[k];
          const ed = M.dirFromDeg(em.angle);
          queue.push({
            ox: best.optic.x + ed.x * exitDist,
            oy: best.optic.y + ed.y * exitDist,
            dx: ed.x,
            dy: ed.y,
            color: em.color,
            intensity: Math.max(0.7, ray.intensity * 0.95),
            depth: ray.depth + 1,
            ignoreId: best.optic.id
          });
        }
      }
    }

    // Evaluate each tapestry node's lit / partial status
    const nodeStates = {};
    let litCount = 0;
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const req = node.color === 'any' || node.color === 0
        ? 0
        : (typeof node.color === 'number' ? node.color : (LH.NAME_TO_BIT[node.color] || 7));
      const got = nodeBits.get(node.id) || 0;
      let lit = false;
      let partial = false;
      let overmixed = false;

      if (req === 0) {
        lit = got > 0;
      } else if (got === req) {
        lit = true;
      } else if (got > 0) {
        if ((got & ~req) === 0 && (got & req) > 0) {
          partial = true; // right components, missing at least one more thread!
        } else {
          overmixed = true; // wrong or extra color mixed in
        }
      }

      if (lit) litCount++;
      nodeStates[node.id] = { got, req, lit, partial, overmixed };
    }

    return {
      segments,
      hits,
      nodeStates,
      activePrismIds,
      litCount,
      totalNodes: nodes.length
    };
  }

  LH.Optics = {
    traceScene,
    getPrismEmissions,
    intersectBoardBounds
  };
})(window);
