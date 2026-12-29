/* ============================================================================
   LOOM HELIOSTAT — Core Game Engine, State Machine, Undo/Redo & Sandbox
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  const M = LH.Math;

  class Game {
    constructor(renderer, particles) {
      this.renderer = renderer;
      this.particles = particles;
      this.saveData = LH.Storage.load();
      this.settings = this.saveData.settings;

      // Apply persisted audio & quality settings
      LH.Audio.setVolume(this.settings.volume);
      LH.Audio.setMuted(this.settings.muted);
      LH.Audio.setAmbient(this.settings.ambient);
      this.particles.setQuality(this.settings.quality);

      this.mode = 'title'; // 'title' | 'playing' | 'paused' | 'victory' | 'sandbox'
      this.isSandbox = false;
      this.sandboxTool = 'select';
      this.sandboxSeq = 1;

      this.stageIndex = 0;
      this.currentStage = null;
      this.scene = LH.Levels.cloneStage(LH.Levels.TITLE_DEMO);
      this.trace = LH.Optics.traceScene(this.scene);

      this.nodeProgress = {};
      this.nodeLocked = {};
      this.scene.nodes.forEach((n) => {
        this.nodeProgress[n.id] = 1;
        this.nodeLocked[n.id] = true;
      });
      this.lockedCount = this.scene.nodes.length;

      this.selectedId = null;
      this.hoverId = null;
      this.hintOpticId = null;
      this.usedHint = false;
      this.sunHeld = false;
      this.trackingActive = false;

      this.elapsedTime = 0;
      this.driftPhase = 0;
      this.solarState = LH.Simulation && LH.Simulation.SolarTracking
        ? LH.Simulation.SolarTracking.getDayState(0)
        : null;
      this.illumState = null;
      this.shuttleSync = LH.Simulation && LH.Simulation.ShuttleSync
        ? LH.Simulation.ShuttleSync.createState()
        : null;
      this.telemetry = LH.Simulation && LH.Simulation.Telemetry
        ? LH.Simulation.Telemetry.createSession()
        : null;
      this.empState = LH.Simulation && LH.Simulation.EmpSystem
        ? LH.Simulation.EmpSystem.createState()
        : null;
      this.challengeState = LH.Simulation && LH.Simulation.Challenges
        ? LH.Simulation.Challenges.createState()
        : null;
      this.challengeEval = null;
      this.lastUnlocks = [];
      this.moves = 0;
      this.undoStack = [];
      this.redoStack = [];

      this.pointerBoard = { x: LH.BOARD.WIDTH * 0.5, y: LH.BOARD.HEIGHT * 0.5 };
      this.pointerInBoard = false;

      this.animTime = 0;
      this.shakeAmount = 0;
      this.winDelay = -1;
      this.lastFrame = 0;
      this.ui = null;
    }

    attachUI(ui) {
      this.ui = ui;
      this.ui.setScreen('title');
    }

    saveState() {
      this.saveData.settings = Object.assign({}, this.settings);
      LH.Storage.save(this.saveData);
    }

    resetAllProgress() {
      this.saveData = LH.Storage.clear();
      this.settings = this.saveData.settings;
      LH.Audio.setVolume(this.settings.volume);
      LH.Audio.setMuted(this.settings.muted);
      LH.Audio.setAmbient(this.settings.ambient);
      this.particles.setQuality(this.settings.quality);
      this.stageIndex = 0;
      this.ui.syncSettingsUI();
      this.ui.updateTitleProgress();
    }

    startCampaign() {
      const stages = LH.Levels.STAGES;
      let idx = 0;
      for (let i = 0; i < stages.length; i++) {
        const rec = this.saveData.stages[stages[i].id];
        if (!rec || !rec.completed) {
          idx = i;
          break;
        }
      }
      this.loadStage(idx);
    }

    loadStage(index) {
      const stages = LH.Levels.STAGES;
      this.stageIndex = M.clamp(index, 0, stages.length - 1);
      this.isSandbox = false;
      this.mode = 'playing';
      this.currentStage = stages[this.stageIndex];
      this.scene = LH.Levels.cloneStage(this.currentStage);

      this.nodeProgress = {};
      this.nodeLocked = {};
      this.lockedCount = 0;
      this.scene.nodes.forEach((n) => {
        this.nodeProgress[n.id] = 0;
        this.nodeLocked[n.id] = false;
      });

      this.selectedId = this.scene.optics.find((o) => o.rotatable)?.id || null;
      this.hoverId = null;
      this.hintOpticId = null;
      this.usedHint = false;
      this.sunHeld = false;
      this.trackingActive = false;
      this.shakeAmount = 0;
      this.elapsedTime = 0;
      this.driftPhase = 0;
      this.solarState = LH.Simulation && LH.Simulation.SolarTracking
        ? LH.Simulation.SolarTracking.getDayState(0)
        : null;
      this.illumState = null;
      this.shuttleSync = LH.Simulation && LH.Simulation.ShuttleSync
        ? LH.Simulation.ShuttleSync.createState()
        : null;
      this.telemetry = LH.Simulation && LH.Simulation.Telemetry
        ? LH.Simulation.Telemetry.createSession()
        : null;
      this.empState = LH.Simulation && LH.Simulation.EmpSystem
        ? LH.Simulation.EmpSystem.createState()
        : null;
      this.challengeState = LH.Simulation && LH.Simulation.Challenges
        ? LH.Simulation.Challenges.createState()
        : null;
      this.challengeEval = null;
      this.lastUnlocks = [];
      this.moves = 0;
      this.undoStack = [];
      this.redoStack = [];
      this.winDelay = -1;

      this.recomputeOptics();
      if (LH.Audio.playSunlightActivate) LH.Audio.playSunlightActivate();
      this.empWarnedCycle = false;
      this.ui.closeModal('overlay-victory');
      this.ui.closeModal('overlay-gameover');
      this.ui.closeModal('overlay-pause');
      this.ui.setScreen('playing');
      this.ui.updateHud();
    }

    resetStage() {
      if (this.isSandbox) {
        this.clearSandbox();
        return;
      }
      this.loadStage(this.stageIndex);
      this.ui.toast('Stage reset.');
    }

    nextStage() {
      this.ui.closeModal('overlay-victory');
      if (this.stageIndex + 1 < LH.Levels.STAGES.length) {
        this.loadStage(this.stageIndex + 1);
      } else {
        this.startSandbox();
      }
    }

    returnToTitle() {
      this.mode = 'title';
      this.isSandbox = false;
      this.hintOpticId = null;
      this.selectedId = null;
      this.trackingActive = false;
      this.sunHeld = false;
      this.shakeAmount = 0;
      this.empState = LH.Simulation && LH.Simulation.EmpSystem
        ? LH.Simulation.EmpSystem.createState()
        : null;
      this.challengeEval = null;
      this.scene = LH.Levels.cloneStage(LH.Levels.TITLE_DEMO);
      this.nodeProgress = {};
      this.nodeLocked = {};
      this.scene.nodes.forEach((n) => {
        this.nodeProgress[n.id] = 1;
        this.nodeLocked[n.id] = true;
      });
      this.lockedCount = this.scene.nodes.length;
      this.recomputeOptics();
      this.ui.setScreen('title');
    }

    isBlockingModalOpen() {
      return ['overlay-stages', 'overlay-settings', 'overlay-help'].some((id) => {
        const el = document.getElementById(id);
        return el && !el.classList.contains('hidden');
      });
    }

    togglePause() {
      if (this.mode === 'playing' || this.mode === 'sandbox') {
        this.mode = 'paused';
        this.ui.openModal('overlay-pause');
      } else if (this.mode === 'paused') {
        this.mode = this.isSandbox ? 'sandbox' : 'playing';
        this.ui.closeModal('overlay-pause');
      }
    }

    isEmpEnabled() {
      return this.mode === 'playing' && (!!(this.currentStage && this.currentStage.empEnabled) || this.stageIndex >= 1);
    }

    guardSwitch(switchId) {
      if (this.isEmpEnabled() && LH.Simulation && LH.Simulation.EmpSystem && LH.Simulation.EmpSystem.isLocked(this.empState, switchId)) {
        const lbl = LH.Simulation.EmpSystem.getSwitchLabel(switchId);
        const msg = `${lbl} switch locked by EMP (${this.empState.lockRemaining.toFixed(1)}s) — use an alternate control!`;
        this.ui.toast(msg);
        LH.Audio.playTick(0.45);
        if (LH.Utils && LH.Utils.A11y) LH.Utils.A11y.announce(msg);
        return false;
      }
      if (this.isEmpEnabled() && LH.Simulation && LH.Simulation.EmpSystem) {
        LH.Simulation.EmpSystem.recordSwitchUse(this.empState, switchId);
      }
      return true;
    }

    toggleGuides() {
      if (!this.guardSwitch('guides')) return;
      this.settings.guides = !this.settings.guides;
      this.saveState();
      this.ui.syncSettingsUI();
      const msg = this.settings.guides ? 'Protractor & grid guides ON.' : 'Guides hidden.';
      this.ui.toast(msg);
      if (LH.Utils && LH.Utils.A11y) LH.Utils.A11y.announce(msg);
    }

    toggleSnap() {
      if (!this.guardSwitch('snap')) return;
      this.settings.snap = !this.settings.snap;
      this.saveState();
      this.ui.syncSettingsUI();
      const msg = this.settings.snap ? 'Magnetic alignment snap ON.' : 'Free rotation snap OFF.';
      this.ui.toast(msg);
      if (LH.Utils && LH.Utils.A11y) LH.Utils.A11y.announce(msg);
    }

    toggleTracking() {
      if (!this.guardSwitch('tracking')) return;
      this.trackingActive = !this.trackingActive;
      if (this.trackingActive && LH.Audio.playSunlightActivate) LH.Audio.playSunlightActivate();
      else LH.Audio.playSoftChime(1);
      const msg = this.trackingActive
        ? 'Solar tracking active — sightline enabled & drifting suns stabilize.'
        : 'Solar tracking paused.';
      this.ui.toast(msg);
      if (LH.Utils && LH.Utils.A11y) LH.Utils.A11y.announce(msg);
      this.ui.updateHud();
    }

    getSelectableItems() {
      const list = [];
      (this.scene.suns || []).forEach((s) => {
        if (s.adjustable || this.mode === 'sandbox') list.push(s);
      });
      (this.scene.optics || []).forEach((o) => {
        if (o.type !== 'pillar' && (o.rotatable || this.mode === 'sandbox')) list.push(o);
      });
      return list;
    }

    cycleSelection(dir) {
      const items = this.getSelectableItems();
      if (items.length === 0) return;
      const cur = items.findIndex((it) => it.id === this.selectedId);
      const next = (cur + dir + items.length) % items.length;
      const picked = items[next];
      this.selectedId = picked.id;
      LH.Audio.playTick(1.05);
      if (LH.Utils && LH.Utils.A11y) {
        LH.Utils.A11y.announce(`Selected ${picked.type || 'sun'} ${picked.id}, ${Math.round(M.normAngleDeg(picked.angle || 0))} degrees`);
      }
      this.ui.updateHud();
    }

    selectOpticByIndex(idx) {
      const items = this.getSelectableItems();
      if (idx < 0 || idx >= items.length) return;
      const picked = items[idx];
      this.selectedId = picked.id;
      LH.Audio.playTick(1.05);
      if (LH.Utils && LH.Utils.A11y) {
        LH.Utils.A11y.announce(`Selected ${picked.type || 'sun'} ${picked.id}`);
      }
      this.ui.updateHud();
    }

    nudgeSelectedPosition(dx, dy) {
      if (!this.selectedId) return;
      const op = this.scene.optics.find((o) => o.id === this.selectedId);
      if (!op) return;
      if (op.rail) {
        const snap = this.captureSnapshot();
        const r = op.rail;
        const cp = M.closestPointOnSegment(op.x + dx, op.y + dy, r.x1, r.y1, r.x2, r.y2);
        // Also support horizontal rails when pressing Up/Down
        let nx = cp.x, ny = cp.y;
        if (M.dist(op.x, op.y, nx, ny) < 0.5 && Math.abs(dy) > 0) {
          const cpAlt = M.closestPointOnSegment(op.x - dy, op.y, r.x1, r.y1, r.x2, r.y2);
          nx = cpAlt.x; ny = cpAlt.y;
        }
        if (M.dist(op.x, op.y, nx, ny) > 0.5) {
          op.x = nx;
          op.y = ny;
          if (LH.Audio.playGearCreak) LH.Audio.playGearCreak();
          else LH.Audio.playTick(0.95);
          this.recomputeOptics();
          this.commitMove(snap);
        }
        return;
      }
      if (this.mode === 'sandbox') {
        const snap = this.captureSnapshot();
        const pad = LH.BOARD.FRAME_PAD + 30;
        op.x = M.clamp(op.x + dx, pad, LH.BOARD.WIDTH - pad);
        op.y = M.clamp(op.y + dy, pad, LH.BOARD.HEIGHT - pad);
        LH.Audio.playTick(0.95);
        this.recomputeOptics();
        this.commitMove(snap);
      }
    }

    toggleMute() {
      this.settings.muted = !this.settings.muted;
      LH.Audio.setMuted(this.settings.muted);
      this.saveState();
      this.ui.syncSettingsUI();
    }

    hasDriftingSun() {
      return this.scene && this.scene.suns.some((s) => !!s.drift);
    }

    toggleSunHold() {
      if (!this.guardSwitch('solar-hold')) return;
      this.sunHeld = !this.sunHeld;
      this.ui.updateHud();
      this.ui.toast(this.sunHeld ? 'Solar drift held.' : 'Solar drift resumed.');
    }

    /* ---------------- Undo / Redo Snapshot Stack ---------------- */
    captureSnapshot() {
      return {
        suns: this.scene.suns.map((s) => ({ id: s.id, x: s.x, y: s.y, angle: s.angle })),
        optics: this.scene.optics.map((o) => ({ id: o.id, x: o.x, y: o.y, angle: o.angle })),
        moves: this.moves
      };
    }

    applySnapshot(snap) {
      snap.suns.forEach((ss) => {
        const s = this.scene.suns.find((x) => x.id === ss.id);
        if (s) { s.x = ss.x; s.y = ss.y; s.angle = ss.angle; }
      });
      snap.optics.forEach((oo) => {
        const o = this.scene.optics.find((x) => x.id === oo.id);
        if (o) { o.x = oo.x; o.y = oo.y; o.angle = oo.angle; }
      });
      this.recomputeOptics();
      this.ui.updateHud();
    }

    commitMove(snapshot) {
      this.undoStack.push(snapshot);
      if (this.undoStack.length > 60) this.undoStack.shift();
      this.redoStack = [];
      this.moves++;
      this.ui.updateHud();
    }

    undo() {
      if (this.undoStack.length === 0) return;
      this.redoStack.push(this.captureSnapshot());
      const prev = this.undoStack.pop();
      this.applySnapshot(prev);
      LH.Audio.playTick(0.85);
    }

    redo() {
      if (this.redoStack.length === 0) return;
      this.undoStack.push(this.captureSnapshot());
      const next = this.redoStack.pop();
      this.applySnapshot(next);
      LH.Audio.playTick(1.15);
    }

    nudgeSelected(degDelta) {
      if (!this.selectedId) {
        const first = this.scene.optics.find((o) => o.rotatable);
        if (first) this.selectedId = first.id;
        else return;
      }
      this.nudgeOptic(this.selectedId, degDelta);
    }

    nudgeOptic(id, degDelta) {
      let item = this.scene.optics.find((o) => o.id === id && (o.rotatable || this.mode === 'sandbox'));
      let isSun = false;
      if (!item) {
        item = this.scene.suns.find((s) => s.id === id && s.adjustable);
        isSun = !!item;
      }
      if (!item || item.type === 'pillar') return;
      const snap = this.captureSnapshot();
      if (isSun) {
        const minA = item.minAngle != null ? item.minAngle : -180;
        const maxA = item.maxAngle != null ? item.maxAngle : 180;
        item.angle = M.clamp(item.angle + degDelta, minA, maxA);
      } else {
        item.angle = M.normAngleDeg(item.angle + degDelta);
      }
      LH.Audio.playTick(1.0);
      this.recomputeOptics();
      this.commitMove(snap);
    }

    showHint() {
      if (!this.currentStage || this.mode !== 'playing') return;
      if (!this.guardSwitch('hint')) return;
      // Find first optic or adjustable sun whose current angle/position differs from hint!
      let target = null;
      for (let i = 0; i < this.scene.suns.length; i++) {
        const s = this.scene.suns[i];
        if (s.hintAngle != null && Math.abs(M.angleDiffDeg(s.angle, s.hintAngle)) > 2) {
          target = s;
          break;
        }
      }
      if (!target) {
        for (let i = 0; i < this.scene.optics.length; i++) {
          const o = this.scene.optics[i];
          const mod = o.type === 'prism' ? 360 : 180;
          const badPos = o.hintX != null && M.dist(o.x, o.y, o.hintX, o.hintY) > 10;
          const badAng = o.hintAngle != null && Math.abs(((o.angle - o.hintAngle + mod * 1.5) % mod) - mod * 0.5) > 2.5;
          if (badPos || badAng) {
            target = o;
            break;
          }
        }
      }
      if (target) {
        this.hintOpticId = target.id;
        this.selectedId = target.id;
        this.usedHint = true;
        LH.Audio.playSoftChime(2);
        this.ui.toast('Gold chalk draft shows the target alignment.');
        this.ui.updateHud();
      } else {
        this.ui.toast('Every optic is already aligned — hold steady to weave!');
      }
    }

    recomputeOptics() {
      this.trace = LH.Optics.traceScene(this.scene);
      if (LH.Simulation && LH.Simulation.ShuttleWeft) {
        this.relayTelemetry = LH.Simulation.ShuttleWeft.evaluateTransmission(this.trace, this.scene);
      } else {
        this.relayTelemetry = null;
      }
    }

    /* ---------------- Free-Loom Atelier Sandbox ---------------- */
    startSandbox() {
      this.isSandbox = true;
      this.mode = 'sandbox';
      this.currentStage = null;
      this.hintOpticId = null;
      this.sandboxTool = 'select';
      this.loadSandboxPreset('starburst');
      this.ui.setScreen('sandbox');
      this.ui.updateHud();
    }

    loadSandboxPreset(name) {
      const preset = LH.Levels.SANDBOX_PRESETS[name];
      if (!preset) return;
      this.scene = LH.Levels.cloneStage(Object.assign({ id: 'sandbox', tapestryLines: [] }, preset));
      this.nodeProgress = {};
      this.nodeLocked = {};
      this.scene.nodes.forEach((n) => {
        this.nodeProgress[n.id] = 0;
        this.nodeLocked[n.id] = false;
      });
      this.lockedCount = 0;
      this.selectedId = this.scene.optics[0]?.id || null;
      this.undoStack = [];
      this.redoStack = [];
      this.elapsedTime = 0;
      this.moves = 0;
      this.recomputeOptics();
      this.ui.updateHud();
      this.ui.toast(`Loaded preset: ${name}.`);
    }

    clearSandbox() {
      this.scene = {
        id: 'sandbox',
        tapestryLines: [],
        suns: [{ id: 'sb_sun', x: 180, y: 400, angle: 0, color: 'white', adjustable: true, minAngle: -60, maxAngle: 60 }],
        optics: [],
        nodes: []
      };
      this.nodeProgress = {};
      this.nodeLocked = {};
      this.lockedCount = 0;
      this.selectedId = null;
      this.recomputeOptics();
      this.ui.updateHud();
      this.ui.toast('Atelier cleared.');
    }

    placeSandboxItem(tool, rawX, rawY) {
      const pad = LH.BOARD.FRAME_PAD + 34;
      const x = this.settings.snap ? Math.round(M.clamp(rawX, pad, LH.BOARD.WIDTH - pad) / 20) * 20 : M.clamp(rawX, pad, LH.BOARD.WIDTH - pad);
      const y = this.settings.snap ? Math.round(M.clamp(rawY, pad, LH.BOARD.HEIGHT - pad) / 20) * 20 : M.clamp(rawY, pad, LH.BOARD.HEIGHT - pad);
      const id = `sb_${this.sandboxSeq++}`;

      if (tool === 'node') {
        this.scene.nodes.push({ id, x, y, color: 'white' });
        this.nodeProgress[id] = 0;
        this.nodeLocked[id] = false;
      } else if (tool === 'mirror') {
        this.scene.optics.push({ id, type: 'mirror', x, y, angle: 45, rotatable: true });
      } else if (tool === 'splitter') {
        this.scene.optics.push({ id, type: 'splitter', x, y, angle: 45, rotatable: true });
      } else if (tool === 'prism') {
        this.scene.optics.push({ id, type: 'prism', x, y, angle: 0, splitMode: 'all', spreadDeg: 24, rotatable: true });
      } else if (tool.startsWith('filter-')) {
        const col = tool.replace('filter-', '');
        this.scene.optics.push({ id, type: 'filter', x, y, angle: 90, filterColor: col, rotatable: true });
      } else if (tool === 'pillar') {
        this.scene.optics.push({ id, type: 'pillar', x, y, radius: 34, rotatable: false });
      }
      this.selectedId = id;
      LH.Audio.playTick(1.1);
      this.recomputeOptics();
      this.ui.updateHud();
    }

    removeSandboxItemAt(x, y) {
      const idxOp = this.scene.optics.findIndex((o) => M.dist(x, y, o.x, o.y) <= 44);
      if (idxOp >= 0) {
        this.scene.optics.splice(idxOp, 1);
        LH.Audio.playTick(0.7);
        this.recomputeOptics();
        this.ui.updateHud();
        return;
      }
      const idxN = this.scene.nodes.findIndex((n) => M.dist(x, y, n.x, n.y) <= 30);
      if (idxN >= 0) {
        const rem = this.scene.nodes.splice(idxN, 1)[0];
        delete this.nodeProgress[rem.id];
        delete this.nodeLocked[rem.id];
        LH.Audio.playTick(0.7);
        this.recomputeOptics();
        this.ui.updateHud();
      }
    }

    /* ---------------- Main Fixed-Delta Frame Update ---------------- */
    start() {
      this.lastFrame = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
        this.lastFrame = now;
        this.update(dt);
        this.render();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }

    update(dt) {
      this.animTime += dt;
      if (this.shakeAmount > 0) {
        this.shakeAmount = Math.max(0, this.shakeAmount - dt * 11.5);
      }
      this.particles.update(dt);

      // Gentle living animation behind the title screen
      if (this.mode === 'title') {
        const pr = this.scene.optics[0];
        if (pr) {
          pr.angle = Math.sin(this.animTime * 0.45) * 3.5;
          this.recomputeOptics();
        }
        return;
      }

      if (this.mode === 'paused' || this.mode === 'victory' || this.mode === 'gameover') return;
      // Prevent dusk timer / EMP from ticking while player browses Stage Select, Settings, or Manual
      if (this.isBlockingModalOpen()) return;

      this.elapsedTime += dt;
      // Check fair dusk failure condition in campaign play mode
      const limitSec = (this.currentStage && this.currentStage.timeLimitSec) || 180;
      if (this.mode === 'playing' && this.elapsedTime >= limitSec && this.lockedCount < this.scene.nodes.length) {
        this.triggerGameOver(limitSec);
        return;
      }
      if (LH.Simulation && LH.Simulation.SolarTracking) {
        this.solarState = LH.Simulation.SolarTracking.getDayState(this.elapsedTime);
      }

      // Update slow solar drift on Stage 7 (stabilizes smoothly toward target when Auto-Tracking is ON!)
      let sunMoved = false;
      if (!this.sunHeld) {
        for (let i = 0; i < this.scene.suns.length; i++) {
          const s = this.scene.suns[i];
          if (s.drift) {
            if (this.trackingActive && s.hintAngle != null) {
              const diff = M.angleDiffDeg(s.angle, s.hintAngle);
              if (Math.abs(diff) > 0.08) {
                s.angle += diff * Math.min(1, dt * 3.5);
                sunMoved = true;
              }
            } else {
              const speed = (s.drift.speed || 5) * 0.08;
              this.driftPhase += dt * speed;
              s.angle = LH.Simulation && LH.Simulation.SolarTracking
                ? LH.Simulation.SolarTracking.computeSolarDriftAngle(s, this.driftPhase)
                : ((s.drift.minAngle + s.drift.maxAngle) * 0.5 + Math.sin(this.driftPhase) * (s.drift.maxAngle - s.drift.minAngle) * 0.5);
              sunMoved = true;
            }
          }
        }
      }
      // Step periodic EMP pulse & temporary switch-lock system
      if (LH.Simulation && LH.Simulation.EmpSystem && this.empState) {
        const wasWarn = !!this.empState.warning;
        const ee = LH.Simulation.EmpSystem.step(this.empState, dt, this.isEmpEnabled());
        if (this.empState.warning && !wasWarn && LH.Audio.playEmpWarning) {
          LH.Audio.playEmpWarning();
        }
        if (ee.fired) {
          this.shakeAmount = 3.2;
          if (ee.lockedId) {
            const lbl = LH.Simulation.EmpSystem.getSwitchLabel(ee.lockedId);
            const msg = `EMP Pulse! ${lbl} switch locked for ${LH.Simulation.EmpSystem.LOCK_DURATION_SEC}s.`;
            this.ui.toast(msg);
            if (LH.Utils && LH.Utils.A11y) LH.Utils.A11y.announce(msg);
            if (LH.Audio.playSwitchLock) LH.Audio.playSwitchLock(false);
            else LH.Audio.playTick(0.4);
          } else {
            this.ui.toast('EMP Pulse discharged harmlessly — no switch recently used.');
          }
        } else if (ee.recoveredId) {
          const lbl = LH.Simulation.EmpSystem.getSwitchLabel(ee.recoveredId);
          const msg = `${lbl} switch recovered.`;
          this.ui.toast(msg);
          if (LH.Utils && LH.Utils.A11y) LH.Utils.A11y.announce(msg);
          if (LH.Audio.playSwitchLock) LH.Audio.playSwitchLock(true);
          else LH.Audio.playSoftChime(3);
        }
      }

      // Advance moving weft collectors, shuttle mounts & active tangled warp threads
      if (LH.Simulation && LH.Simulation.ShuttleWeft) {
        if (LH.Simulation.ShuttleWeft.updateMotion(this.scene, dt, !!this.sunHeld)) {
          sunMoved = true;
        }
      }
      if (LH.Simulation && LH.Simulation.TangledThreads) {
        if (LH.Simulation.TangledThreads.updateThreads(this.scene, dt, !!this.sunHeld)) {
          sunMoved = true;
        }
      }
      if (sunMoved) this.recomputeOptics();

      // Auto-dismiss hint chalk outline once the hinted optic is aligned!
      if (this.hintOpticId) {
        let ht = this.scene.optics.find((o) => o.id === this.hintOpticId);
        if (!ht) ht = this.scene.suns.find((s) => s.id === this.hintOpticId);
        if (ht) {
          const mod = ht.type === 'prism' ? 360 : 180;
          const posOk = ht.hintX == null || M.dist(ht.x, ht.y, ht.hintX, ht.hintY) <= 10;
          const angOk = ht.hintAngle == null || Math.abs(((ht.angle - ht.hintAngle + mod * 1.5) % mod) - mod * 0.5) <= 2.2;
          if (posOk && angOk) {
            this.hintOpticId = null;
            LH.Audio.playSoftChime(4);
          }
        }
      }

      // Step physical weaving shuttle synchronization along lower track
      if (LH.Simulation && LH.Simulation.ShuttleSync && this.shuttleSync) {
        const sev = LH.Simulation.ShuttleSync.step(
          this.shuttleSync, dt, this.scene, this.trace, this.relayTelemetry, !!this.sunHeld
        );
        if (sev.bounced) {
          LH.Audio.playShuttleBeat(false);
        } else if (sev.enteredSyncNodeId) {
          const sn = this.scene.nodes.find((x) => x.id === sev.enteredSyncNodeId);
          if (sn) {
            this.particles.emitBurst(sn.x, this.shuttleSync.y, '#ffd57a', 8, 65);
          }
          LH.Audio.playShuttleBeat(true);
        }
      }

      // Charge & lock tapestry weave nodes (2.4x boost when synchronized with sweeping shuttle!)
      let locked = 0;
      const nodes = this.scene.nodes;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const ns = this.trace.nodeStates[n.id];
        let prog = this.nodeProgress[n.id] || 0;
        const wasLocked = !!this.nodeLocked[n.id];

        if (ns && ns.lit) {
          const syncMul = (LH.Simulation && LH.Simulation.ShuttleSync)
            ? LH.Simulation.ShuttleSync.getWeaveMultiplier(this.shuttleSync, n.id)
            : 1.0;
          prog = Math.min(1, prog + dt * LH.WEAVE.CHARGE_RATE * syncMul);
          if (Math.random() < dt * 8) {
            const bit = LH.NAME_TO_BIT[n.color] || 7;
            this.particles.emitSubtleSpark(n.x, n.y, (LH.COLORS[bit] || LH.COLORS[7]).glow);
          }
        } else {
          prog = Math.max(0, prog - dt * LH.WEAVE.DECAY_RATE);
        }

        const nowLocked = prog >= 0.999;
        this.nodeProgress[n.id] = prog;
        this.nodeLocked[n.id] = nowLocked;

        if (nowLocked && !wasLocked) {
          const bit = LH.NAME_TO_BIT[n.color] || 7;
          this.particles.emitBurst(n.x, n.y, (LH.COLORS[bit] || LH.COLORS[7]).beam, 20, 110);
          LH.Audio.playNodeLock(i);
        }
        if (nowLocked) locked++;
      }
      this.lockedCount = locked;
      if (LH.Simulation && LH.Simulation.Challenges && this.challengeState) {
        this.challengeEval = LH.Simulation.Challenges.evaluate(this.challengeState, this.currentStage, {
          linkedCount: this.relayTelemetry ? this.relayTelemetry.linkedCount : 0,
          syncHits: this.shuttleSync ? this.shuttleSync.syncHits : 0,
          lockedCount: this.lockedCount,
          totalNodes: nodes.length,
          empFired: false
        });
      }
      if (LH.Simulation && LH.Simulation.SolarTracking) {
        this.illumState = LH.Simulation.SolarTracking.validateIllumination(this.trace, this.scene, this.nodeProgress);
      }
      if (LH.Simulation && LH.Simulation.Telemetry && this.telemetry) {
        LH.Simulation.Telemetry.stepSession(this.telemetry, dt, this.trace, this.relayTelemetry, this.shuttleSync);
        const liveUnlocks = LH.Simulation.Telemetry.checkUnlocks(this.saveData.achievements, {
          lockedCount: this.lockedCount,
          relayLinked: !!(this.relayTelemetry && this.relayTelemetry.linkedCount > 0),
          syncHit: !!(this.shuttleSync && this.shuttleSync.syncHits > 0),
          trackingAccuracyPct: 0,
          usedHint: this.usedHint,
          won: false
        });
        if (liveUnlocks.length > 0) {
          this.saveState();
          liveUnlocks.forEach((a) => {
            this.lastUnlocks.push(a);
            this.ui.toast(`Achievement Unlocked: ${a.title}`);
            LH.Audio.playSoftChime(6);
            if (LH.Utils && LH.Utils.A11y) LH.Utils.A11y.announce(`Achievement unlocked: ${a.title}`);
          });
        }
      }

      // Subtle ambient sparks where live sunlight bounces off active optics
      if (this.settings.quality !== 'low' && this.trace && this.trace.hits) {
        for (let i = 0; i < this.trace.hits.length; i++) {
          const h = this.trace.hits[i];
          if (h.opticId && h.transmission === 'success' && Math.random() < dt * 2.2) {
            const col = LH.COLORS[h.color] || LH.COLORS[7];
            this.particles.emitSubtleSpark(h.x, h.y, col.core);
          }
        }
      }

      // Campaign victory trigger (with brief resonant celebration beat)
      if (this.mode === 'playing' && nodes.length > 0 && locked === nodes.length) {
        if (this.winDelay < 0) {
          this.winDelay = 0.55;
          this.shakeAmount = 2.2;
          this.particles.emitVictorySilk();
          LH.Audio.playVictory();
        } else {
          this.winDelay -= dt;
          if (this.winDelay <= 0) {
            this.triggerVictory();
          }
        }
      } else {
        this.winDelay = -1;
      }

      if (this.ui && Math.floor(this.animTime * 6) !== Math.floor((this.animTime - dt) * 6)) {
        this.ui.updateHud();
      }
    }

    triggerVictory() {
      this.mode = 'victory';
      const st = this.currentStage;
      let stars = 1;
      if (!this.usedHint || this.moves <= Math.ceil(st.parMoves * 1.6)) stars = 2;
      if (!this.usedHint && this.moves <= st.parMoves) stars = 3;

      let summary = null;
      let newlyUnlocked = this.lastUnlocks.slice();
      if (LH.Simulation && LH.Simulation.Telemetry) {
        summary = LH.Simulation.Telemetry.getSummary(this.telemetry, this.trace, stars, this.usedHint);
        const winUnlocks = LH.Simulation.Telemetry.checkUnlocks(this.saveData.achievements, {
          lockedCount: this.lockedCount,
          relayLinked: !!(this.relayTelemetry && this.relayTelemetry.linkedCount > 0),
          syncHit: !!(this.shuttleSync && this.shuttleSync.syncHits > 0),
          trackingAccuracyPct: summary.trackingAccuracyPct,
          usedHint: this.usedHint,
          won: true
        });
        winUnlocks.forEach((a) => newlyUnlocked.push(a));
      }

      LH.Storage.recordStageWin(this.saveData, this.stageIndex, st.id, stars, this.elapsedTime, this.moves);
      this.ui.updateHud();
      this.ui.showVictory(st, stars, this.elapsedTime, this.moves, this.usedHint, summary, newlyUnlocked);
    }

    triggerGameOver(limitSec) {
      this.mode = 'gameover';
      const st = this.currentStage;
      const summary = (LH.Simulation && LH.Simulation.Telemetry)
        ? LH.Simulation.Telemetry.getSummary(this.telemetry, this.trace, 0, this.usedHint)
        : { totalIllumSec: 0, trackingAccuracyPct: 0, collectorLit: this.lockedCount, collectorTotal: this.scene.nodes.length };
      if (LH.Audio.playFailure) LH.Audio.playFailure();
      if (LH.Utils && LH.Utils.A11y) {
        LH.Utils.A11y.announce(`Dusk fell on ${st.title}. ${this.lockedCount} of ${this.scene.nodes.length} collectors locked.`);
      }
      this.ui.updateHud();
      this.ui.showGameOver(st, limitSec, this.lockedCount, this.scene.nodes.length, summary);
    }

    render() {
      this.renderer.render({
        time: this.animTime,
        mode: this.mode,
        scene: this.scene,
        trace: this.trace,
        settings: this.settings,
        nodeProgress: this.nodeProgress,
        nodeLocked: this.nodeLocked,
        lockedCount: this.lockedCount,
        selectedId: this.selectedId,
        hoverId: this.hoverId,
        hintOpticId: this.hintOpticId,
        trackingActive: this.trackingActive,
        relayTelemetry: this.relayTelemetry,
        solarState: this.solarState,
        illumState: this.illumState,
        shuttleSync: this.shuttleSync,
        empState: this.empState,
        shakeAmount: this.shakeAmount,
        sunHeld: this.sunHeld,
        sandboxTool: this.sandboxTool,
        pointerBoard: this.pointerBoard,
        pointerInBoard: this.pointerInBoard,
        particles: this.particles
      });
    }
  }

  LH.Game = Game;
})(window);
