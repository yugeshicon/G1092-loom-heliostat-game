/* ============================================================================
   LOOM HELIOSTAT — 2D Geometry & Optical Math Utilities
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  const DEG = Math.PI / 180;
  const RAD = 180 / Math.PI;
  const EPS = 1e-6;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function normAngleDeg(deg) {
    let a = deg % 360;
    if (a < 0) a += 360;
    return a;
  }

  function angleDiffDeg(a, b) {
    let d = ((b - a + 540) % 360) - 180;
    return d < -180 ? d + 360 : d;
  }

  function degToRad(deg) {
    return deg * DEG;
  }

  function radToDeg(rad) {
    return rad * RAD;
  }

  function dirFromDeg(deg) {
    const r = deg * DEG;
    return { x: Math.cos(r), y: Math.sin(r) };
  }

  function dist(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.hypot(dx, dy);
  }

  function dot(ax, ay, bx, by) {
    return ax * bx + ay * by;
  }

  /**
   * Compute ray (ox, oy) + t*(dx, dy), t > minT intersecting segment (ax, ay)-(bx, by).
   * Returns { t, x, y, u } or null.
   */
  function raySegmentIntersect(ox, oy, dx, dy, ax, ay, bx, by, minT) {
    const tMin = minT == null ? 0.5 : minT;
    const sx = bx - ax;
    const sy = by - ay;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < EPS) return null;

    const qx = ax - ox;
    const qy = ay - oy;
    const t = (qx * sy - qy * sx) / denom;
    if (t < tMin) return null;

    const u = (qx * dy - qy * dx) / denom;
    if (u < -0.001 || u > 1.001) return null;

    return { t: t, x: ox + dx * t, y: oy + dy * t, u: u };
  }

  /**
   * Compute ray (ox, oy) + t*(dx, dy), t > minT intersecting circle (cx, cy, r).
   * Returns nearest hit { t, x, y, nx, ny } or null.
   */
  function rayCircleIntersect(ox, oy, dx, dy, cx, cy, r, minT) {
    const tMin = minT == null ? 0.5 : minT;
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;

    const s = Math.sqrt(disc);
    let t = (-b - s) * 0.5;
    if (t < tMin) {
      t = (-b + s) * 0.5;
      if (t < tMin) return null;
    }

    const hx = ox + dx * t;
    const hy = oy + dy * t;
    const invR = 1 / r;
    return { t: t, x: hx, y: hy, nx: (hx - cx) * invR, ny: (hy - cy) * invR };
  }

  /**
   * Check whether a circle (cx, cy, r) intersects or lies within tMax of ray segment.
   * Returns closest point distance along ray if hit.
   */
  function rayHitsCircleWithin(ox, oy, dx, dy, tMax, cx, cy, r) {
    const vx = cx - ox;
    const vy = cy - oy;
    const proj = vx * dx + vy * dy;
    if (proj < 0 || proj > tMax + r) return null;
    const clampedProj = clamp(proj, 0, tMax);
    const px = ox + dx * clampedProj;
    const py = oy + dy * clampedProj;
    const d = Math.hypot(cx - px, cy - py);
    if (d <= r) {
      return { t: clampedProj, dist: d, x: px, y: py };
    }
    return null;
  }

  /**
   * Reflect unit direction (dx, dy) across unit normal (nx, ny).
   * Automatically orients normal to face against the incoming ray.
   */
  function reflect(dx, dy, nx, ny) {
    let k = dx * nx + dy * ny;
    if (k > 0) {
      nx = -nx;
      ny = -ny;
      k = -k;
    }
    const rx = dx - 2 * k * nx;
    const ry = dy - 2 * k * ny;
    const len = Math.hypot(rx, ry) || 1;
    return { x: rx / len, y: ry / len, nx: nx, ny: ny };
  }

  /**
   * Rotate unit vector (x, y) by angleDeg degrees.
   */
  function rotateVecDeg(x, y, angleDeg) {
    const r = angleDeg * DEG;
    const c = Math.cos(r);
    const s = Math.sin(r);
    return { x: x * c - y * s, y: x * s + y * c };
  }

  /**
   * Get mirror/splitter/filter endpoints from center, half-length, and surface angle (deg).
   * Angle 0 = horizontal blade lying along +X axis, normal pointing along -Y/+Y.
   */
  function getBladeEndpoints(x, y, angleDeg, halfLen) {
    const d = dirFromDeg(angleDeg);
    return {
      ax: x - d.x * halfLen,
      ay: y - d.y * halfLen,
      bx: x + d.x * halfLen,
      by: y + d.y * halfLen,
      tx: d.x,
      ty: d.y,
      nx: -d.y,
      ny: d.x
    };
  }

  /**
   * Nearest point on segment (ax,ay)-(bx,by) to point (px,py).
   */
  function closestPointOnSegment(px, py, ax, ay, bx, by) {
    const sx = bx - ax;
    const sy = by - ay;
    const lenSq = sx * sx + sy * sy;
    if (lenSq < EPS) return { x: ax, y: ay, t: 0 };
    const t = clamp(((px - ax) * sx + (py - ay) * sy) / lenSq, 0, 1);
    return { x: ax + sx * t, y: ay + sy * t, t: t };
  }

  LH.Math = {
    EPS,
    clamp,
    lerp,
    normAngleDeg,
    angleDiffDeg,
    degToRad,
    radToDeg,
    dirFromDeg,
    dist,
    dot,
    raySegmentIntersect,
    rayCircleIntersect,
    rayHitsCircleWithin,
    reflect,
    rotateVecDeg,
    getBladeEndpoints,
    closestPointOnSegment
  };
})(window);
