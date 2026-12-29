/* ============================================================================
   LOOM HELIOSTAT — Unified Pointer, Wheel & Keyboard Input Controller
   Handles mirror gimbal rotation, rail carriage sliding, sun dial aiming,
   sandbox placement/removal, and keyboard shortcuts with Undo/Redo support.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  const M = LH.Math;

  class InputController {
    constructor(canvas, renderer, game) {
      this.canvas = canvas;
      this.renderer = renderer;
      this.game = game;

      this.drag = null; // { kind: 'rotate'|'rail'|'move'|'sun', id, startAngle, startPointerAngle, startX, startY, snapshot }
      this.bindEvents();
    }

    bindEvents() {
      const c = this.canvas;
      c.addEventListener('pointerdown', (e) => this.onPointerDown(e));
      window.addEventListener('pointermove', (e) => this.onPointerMove(e));
      window.addEventListener('pointerup', (e) => this.onPointerUp(e));
      window.addEventListener('pointercancel', (e) => this.onPointerUp(e));
      c.addEventListener('pointerleave', () => {
        this.game.pointerInBoard = false;
      });
      c.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
      window.addEventListener('keydown', (e) => this.onKeyDown(e));
    }

    isBoardInteractive() {
      return this.game.mode === 'playing' || this.game.mode === 'sandbox';
    }

    findTargetAt(bx, by, isTouch) {
      const pad = isTouch ? 14 : 0;
      const scene = this.game.scene;
      // 1. Adjustable Sun dial knob / sun body
      for (let i = 0; i < scene.suns.length; i++) {
        const s = scene.suns[i];
        if (s.adjustable) {
          const d = M.dirFromDeg(s.angle);
          const kx = s.x + d.x * 54;
          const ky = s.y + d.y * 54;
          if (M.dist(bx, by, kx, ky) <= 24 + pad) {
            return { kind: 'sun', item: s };
          }
        }
        if (M.dist(bx, by, s.x, s.y) <= 28 + pad && (s.adjustable || this.game.mode === 'sandbox')) {
          return { kind: s.adjustable ? 'sun' : 'move-sun', item: s };
        }
      }

      // 2. Optics (search top-to-bottom visually)
      for (let i = scene.optics.length - 1; i >= 0; i--) {
        const op = scene.optics[i];
        const dist = M.dist(bx, by, op.x, op.y);
        if (op.type === 'pillar') {
          if (this.game.mode === 'sandbox' && dist <= (op.radius || 34) + 6 + pad) {
            return { kind: 'move', item: op };
          }
          continue;
        }
        if (!op.rotatable && this.game.mode !== 'sandbox') continue;

        const maxR = (op.type === 'prism' ? 46 : 56) + pad;
        if (dist <= maxR) {
          if (op.rail && dist <= 22 + Math.round(pad * 0.5)) {
            return { kind: 'rail', item: op };
          }
          if (this.game.mode === 'sandbox' && this.game.sandboxTool === 'select' && dist <= 20 + Math.round(pad * 0.5)) {
            return { kind: 'move', item: op };
          }
          return { kind: 'rotate', item: op };
        }
      }

      // 3. Nodes (movable/removable in sandbox mode)
      if (this.game.mode === 'sandbox') {
        for (let i = scene.nodes.length - 1; i >= 0; i--) {
          const n = scene.nodes[i];
          if (M.dist(bx, by, n.x, n.y) <= (n.radius || 24) + 8 + pad) {
            return { kind: 'move-node', item: n };
          }
        }
      }

      return null;
    }

    onPointerDown(e) {
      LH.Audio.unlock();
      if (!this.isBoardInteractive()) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      const pt = this.renderer.screenToBoard(e.clientX, e.clientY);
      this.game.pointerBoard = pt;
      this.game.pointerInBoard = true;

      // Sandbox placement / removal tools
      if (this.game.mode === 'sandbox' && this.game.sandboxTool !== 'select') {
        if (this.game.sandboxTool === 'delete') {
          this.game.removeSandboxItemAt(pt.x, pt.y);
        } else {
          this.game.placeSandboxItem(this.game.sandboxTool, pt.x, pt.y);
        }
        return;
      }

      const hit = this.findTargetAt(pt.x, pt.y, e.pointerType === 'touch');
      if (!hit) {
        this.game.selectedId = null;
        this.game.updateHud();
        return;
      }

      this.game.selectedId = hit.item.id;
      if (LH.Utils && LH.Utils.A11y) {
        LH.Utils.A11y.announce(`Selected ${hit.item.type || 'sun'} ${hit.item.id}`);
      }
      const snapshot = this.game.captureSnapshot();
      const startPointerAngle = M.radToDeg(Math.atan2(pt.y - hit.item.y, pt.x - hit.item.x));

      this.drag = {
        kind: hit.kind,
        id: hit.item.id,
        item: hit.item,
        startAngle: hit.item.angle || 0,
        startPointerAngle: startPointerAngle,
        startX: hit.item.x,
        startY: hit.item.y,
        offsetX: hit.item.x - pt.x,
        offsetY: hit.item.y - pt.y,
        snapshot: snapshot,
        changed: false,
        lastSnapTick: null
      };

      if (hit.kind === 'sun' && hit.item.drift) {
        this.game.sunHeld = true;
      }
      this.canvas.style.cursor = hit.kind === 'rail' || hit.kind.startsWith('move') ? 'grabbing' : 'ew-resize';
      try { this.canvas.setPointerCapture(e.pointerId); } catch (_err) {}
      this.game.updateHud();
    }

    onPointerMove(e) {
      const pt = this.renderer.screenToBoard(e.clientX, e.clientY);
      this.game.pointerBoard = pt;
      this.game.pointerInBoard = pt.x >= LH.BOARD.FRAME_PAD && pt.x <= LH.BOARD.WIDTH - LH.BOARD.FRAME_PAD &&
        pt.y >= LH.BOARD.FRAME_PAD && pt.y <= LH.BOARD.HEIGHT - LH.BOARD.FRAME_PAD;

      if (!this.isBoardInteractive()) return;

      if (!this.drag) {
        const hit = this.findTargetAt(pt.x, pt.y);
        this.game.hoverId = hit ? hit.item.id : null;
        if (this.game.mode === 'sandbox' && this.game.sandboxTool !== 'select') {
          this.canvas.style.cursor = this.game.sandboxTool === 'delete' ? 'crosshair' : 'copy';
        } else if (hit) {
          this.canvas.style.cursor = (hit.kind === 'rail' || hit.kind.startsWith('move')) ? 'grab' : 'pointer';
        } else {
          this.canvas.style.cursor = 'default';
        }
        return;
      }

      const d = this.drag;
      const item = d.item;
      const snapOn = this.game.settings.snap && !e.shiftKey;

      if (d.kind === 'sun') {
        const rawA = M.radToDeg(Math.atan2(pt.y - item.y, pt.x - item.x));
        const minA = item.minAngle != null ? item.minAngle : rawA - 180;
        const maxA = item.maxAngle != null ? item.maxAngle : rawA + 180;
        let nextA = M.clamp(rawA, minA, maxA);
        if (snapOn && item.hintAngle != null && Math.abs(M.angleDiffDeg(nextA, item.hintAngle)) <= 2.6) {
          nextA = item.hintAngle;
        }
        if (Math.abs(nextA - item.angle) > 0.08) {
          item.angle = nextA;
          d.changed = true;
          this.maybeTick(Math.round(nextA / 4));
          this.game.recomputeOptics();
        }
      } else if (d.kind === 'rotate') {
        const currPointer = M.radToDeg(Math.atan2(pt.y - item.y, pt.x - item.x));
        let delta = M.angleDiffDeg(d.startPointerAngle, currPointer);
        let nextA = d.startAngle + delta;

        if (snapOn) {
          // Gentle magnetic detent to exact hint angle (mod 180 for symmetric blades!)
          const mod = item.type === 'prism' ? 360 : 180;
          if (item.hintAngle != null) {
            const diffHint = ((nextA - item.hintAngle + mod * 1.5) % mod) - mod * 0.5;
            if (Math.abs(diffHint) <= 2.8) {
              nextA = nextA - diffHint;
            }
          }
          // Subtle soft step on fine ticks for clean pro geometry
          const nearStep = Math.round(nextA / 2.5) * 2.5;
          if (Math.abs(nextA - nearStep) <= 0.7) {
            nextA = nearStep;
          }
        }

        nextA = M.normAngleDeg(nextA);
        if (Math.abs(M.angleDiffDeg(item.angle, nextA)) > 0.05) {
          item.angle = nextA;
          d.changed = true;
          this.maybeTick(Math.round(nextA / 5));
          this.game.recomputeOptics();
        }
      } else if (d.kind === 'rail') {
        const r = item.rail;
        const cp = M.closestPointOnSegment(pt.x, pt.y, r.x1, r.y1, r.x2, r.y2);
        let nx = cp.x, ny = cp.y;
        if (snapOn && item.hintX != null && item.hintY != null && M.dist(nx, ny, item.hintX, item.hintY) <= 14) {
          nx = item.hintX;
          ny = item.hintY;
        }
        if (M.dist(item.x, item.y, nx, ny) > 0.5) {
          item.x = nx;
          item.y = ny;
          d.changed = true;
          this.maybeTick(Math.round((nx + ny) / 24));
          this.game.recomputeOptics();
        }
      } else if (d.kind === 'move' || d.kind === 'move-node' || d.kind === 'move-sun') {
        const pad = LH.BOARD.FRAME_PAD + 30;
        let nx = M.clamp(pt.x + d.offsetX, pad, LH.BOARD.WIDTH - pad);
        let ny = M.clamp(pt.y + d.offsetY, pad, LH.BOARD.HEIGHT - pad);
        if (snapOn) {
          nx = Math.round(nx / 20) * 20;
          ny = Math.round(ny / 20) * 20;
        }
        if (M.dist(item.x, item.y, nx, ny) > 0.5) {
          item.x = nx;
          item.y = ny;
          d.changed = true;
          this.game.recomputeOptics();
        }
      }
      this.game.updateHud();
    }

    maybeTick(bucket) {
      if (!this.drag) return;
      if (this.drag.lastSnapTick !== bucket) {
        this.drag.lastSnapTick = bucket;
        LH.Audio.playTick(1 + (Math.abs(bucket) % 5) * 0.04);
      }
    }

    onPointerUp() {
      if (!this.drag) return;
      const d = this.drag;
      this.drag = null;
      this.canvas.style.cursor = 'default';
      if (d.changed) {
        this.game.commitMove(d.snapshot);
      }
      this.game.updateHud();
    }

    onWheel(e) {
      if (!this.isBoardInteractive()) return;
      e.preventDefault();
      LH.Audio.unlock();
      const targetId = this.game.selectedId || this.game.hoverId;
      if (!targetId) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      const step = e.shiftKey ? 0.5 : 2.5;
      this.game.nudgeOptic(targetId, dir * step);
    }

    onKeyDown(e) {
      // Ignore typing inside form inputs
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;

      const key = e.key.toLowerCase();

      if (key === 'escape') {
        if (this.game.ui.closeTopModal()) return;
        if (this.game.mode === 'playing' || this.game.mode === 'sandbox') {
          this.game.togglePause();
        } else if (this.game.mode === 'paused') {
          this.game.togglePause();
        }
        return;
      }

      if (key === 'm') {
        this.game.toggleMute();
        return;
      }

      if (this.game.mode === 'paused') {
        if (key === 'p') this.game.togglePause();
        return;
      }

      // Quick keyboard confirm on Victory / Game Over screens
      if (this.game.mode === 'gameover' && (key === 'enter' || key === 'r')) {
        e.preventDefault();
        this.game.loadStage(this.game.stageIndex);
        return;
      }
      if (this.game.mode === 'victory' && key === 'enter') {
        e.preventDefault();
        this.game.nextStage();
        return;
      }

      if (!this.isBoardInteractive()) return;

      if ((e.ctrlKey || e.metaKey) && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) this.game.redo();
        else this.game.undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && key === 'y') {
        e.preventDefault();
        this.game.redo();
        return;
      }

      if (key === 'p') { this.game.togglePause(); return; }
      if (key === 'r' && this.game.mode === 'playing') { this.game.resetStage(); return; }
      if (key === 'g') { this.game.toggleGuides(); return; }
      if (key === 't') { this.game.toggleTracking(); return; }
      if (key === 'f') { this.game.toggleSnap(); return; }
      if (key === 'h' && this.game.mode === 'playing') { this.game.showHint(); return; }
      if (key === 'l') { this.game.ui.openStages(); return; }
      if (key === 'tab') {
        e.preventDefault();
        this.game.cycleSelection(e.shiftKey ? -1 : 1);
        return;
      }
      if (/^[1-9]$/.test(key)) {
        this.game.selectOpticByIndex(Number(key) - 1);
        return;
      }
      if (key === ' ' && this.game.hasDriftingSun()) {
        e.preventDefault();
        this.game.toggleSunHold();
        return;
      }

      const step = e.shiftKey ? 0.5 : 2.5;
      const moveStep = e.shiftKey ? 4 : 20;
      if (key === 'q' || key === 'arrowleft') {
        e.preventDefault();
        this.game.nudgeSelected(-step);
      } else if (key === 'e' || key === 'arrowright') {
        e.preventDefault();
        this.game.nudgeSelected(step);
      } else if (key === 'w' || key === 'arrowup') {
        e.preventDefault();
        this.game.nudgeSelectedPosition(0, -moveStep);
      } else if (key === 's' || key === 'arrowdown') {
        e.preventDefault();
        this.game.nudgeSelectedPosition(0, moveStep);
      } else if (key === 'a' && this.game.mode === 'sandbox') {
        e.preventDefault();
        this.game.nudgeSelectedPosition(-moveStep, 0);
      } else if (key === 'd' && this.game.mode === 'sandbox') {
        e.preventDefault();
        this.game.nudgeSelectedPosition(moveStep, 0);
      }
    }
  }

  LH.Input = InputController;
})(window);
