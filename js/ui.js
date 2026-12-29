/* ============================================================================
   LOOM HELIOSTAT — UI Controller & Live Stage Preview Builder
   Wires every button, modal, toggle, slider, sandbox chip, and toast notification.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;

  function $(id) { return document.getElementById(id); }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  class UIController {
    constructor(game) {
      this.game = game;
      this.bindControls();
      this.syncSettingsUI();
      this.updateTitleProgress();
    }

    bindControls() {
      const click = (id, fn) => {
        const el = $(id);
        if (!el) return;
        el.addEventListener('click', () => {
          LH.Audio.unlock();
          LH.Audio.playUiClick();
          fn();
        });
      };

      // Title screen
      click('btn-play', () => this.game.startCampaign());
      click('btn-title-stages', () => this.openStages());
      click('btn-title-sandbox', () => this.game.startSandbox());
      click('btn-title-help', () => this.openModal('overlay-help'));

      // Top HUD
      click('btn-menu', () => this.game.returnToTitle());
      click('btn-stages', () => this.openStages());
      click('btn-settings', () => this.openModal('overlay-settings'));
      click('btn-pause', () => this.game.togglePause());

      // Bottom Dock
      click('btn-undo', () => this.game.undo());
      click('btn-redo', () => this.game.redo());
      click('btn-reset', () => this.game.resetStage());
      click('btn-rot-ccw', () => this.game.nudgeSelected(-5));
      click('btn-rot-cw', () => this.game.nudgeSelected(5));
      click('btn-snap', () => this.game.toggleSnap());
      click('btn-tracking', () => this.game.toggleTracking());
      click('btn-guides', () => this.game.toggleGuides());
      click('btn-solar-hold', () => this.game.toggleSunHold());
      click('btn-hint', () => this.game.showHint());
      click('btn-mute', () => this.game.toggleMute());

      // Pause modal
      click('btn-resume', () => this.game.togglePause());
      click('btn-pause-restart', () => {
        this.closeModal('overlay-pause');
        this.game.resetStage();
        this.game.mode = this.game.isSandbox ? 'sandbox' : 'playing';
      });
      click('btn-pause-stages', () => { this.closeModal('overlay-pause'); this.openStages(); });
      click('btn-pause-settings', () => { this.openModal('overlay-settings'); });
      click('btn-pause-menu', () => { this.closeModal('overlay-pause'); this.game.returnToTitle(); });

      // Victory modal
      click('btn-next-stage', () => this.game.nextStage());
      click('btn-replay-stage', () => {
        this.closeModal('overlay-victory');
        this.game.loadStage(this.game.stageIndex);
      });
      click('btn-victory-stages', () => { this.closeModal('overlay-victory'); this.openStages(); });

      // Game Over / Dusk failure modal
      click('btn-fail-retry', () => {
        this.closeModal('overlay-gameover');
        this.game.loadStage(this.game.stageIndex);
      });
      click('btn-fail-stages', () => { this.closeModal('overlay-gameover'); this.openStages(); });
      click('btn-fail-menu', () => { this.closeModal('overlay-gameover'); this.game.returnToTitle(); });

      // Close buttons
      click('btn-close-stages', () => this.closeModal('overlay-stages'));
      click('btn-close-settings', () => this.closeModal('overlay-settings'));
      click('btn-close-help', () => this.closeModal('overlay-help'));

      // Close modals when clicking dimmed backdrop
      ['overlay-stages', 'overlay-settings', 'overlay-help'].forEach((id) => {
        const el = $(id);
        if (!el) return;
        el.addEventListener('click', (e) => {
          if (e.target === el) this.closeModal(id);
        });
      });

      // Settings controls
      const vol = $('setting-volume');
      if (vol) {
        vol.addEventListener('input', () => {
          const v = Number(vol.value) / 100;
          this.game.settings.volume = v;
          $('setting-volume-val').textContent = Math.round(v * 100) + '%';
          LH.Audio.setVolume(v);
          this.game.saveState();
        });
      }
      const amb = $('setting-ambient');
      if (amb) {
        amb.addEventListener('change', () => {
          this.game.settings.ambient = amb.checked;
          LH.Audio.setAmbient(amb.checked);
          this.game.saveState();
        });
      }
      const snap = $('setting-snap');
      if (snap) {
        snap.addEventListener('change', () => {
          this.game.settings.snap = snap.checked;
          this.game.saveState();
        });
      }
      const glyphs = $('setting-glyphs');
      if (glyphs) {
        glyphs.addEventListener('change', () => {
          this.game.settings.glyphs = glyphs.checked;
          this.game.saveState();
        });
      }
      const hc = $('setting-high-contrast');
      if (hc) {
        hc.addEventListener('change', () => {
          this.game.settings.highContrast = hc.checked;
          document.body.classList.toggle('high-contrast', hc.checked);
          this.game.saveState();
        });
      }
      const qual = $('setting-quality');
      if (qual) {
        qual.addEventListener('change', () => {
          this.game.settings.quality = qual.value;
          this.game.particles.setQuality(qual.value);
          this.game.saveState();
        });
      }
      click('btn-clear-progress', () => {
        this.game.resetAllProgress();
        this.toast('Campaign progress reset.');
      });

      // Sandbox toolbar
      const chips = document.querySelectorAll('#sandbox-toolbar .tool-chip[data-tool]');
      chips.forEach((chip) => {
        chip.addEventListener('click', () => {
          LH.Audio.unlock();
          LH.Audio.playUiClick();
          chips.forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          this.game.sandboxTool = chip.dataset.tool;
        });
      });

      const presetSel = $('sandbox-preset');
      if (presetSel) {
        presetSel.addEventListener('change', () => {
          if (!presetSel.value) return;
          this.game.loadSandboxPreset(presetSel.value);
          presetSel.value = '';
        });
      }
      click('btn-sandbox-clear', () => this.game.clearSandbox());
    }

    syncSettingsUI() {
      const s = this.game.settings;
      if ($('setting-volume')) {
        $('setting-volume').value = Math.round(s.volume * 100);
        $('setting-volume-val').textContent = Math.round(s.volume * 100) + '%';
      }
      if ($('setting-ambient')) $('setting-ambient').checked = !!s.ambient;
      if ($('setting-snap')) $('setting-snap').checked = !!s.snap;
      if ($('setting-glyphs')) $('setting-glyphs').checked = !!s.glyphs;
      if ($('setting-high-contrast')) {
        $('setting-high-contrast').checked = !!s.highContrast;
        document.body.classList.toggle('high-contrast', !!s.highContrast);
      }
      if ($('setting-quality')) $('setting-quality').value = s.quality || 'high';

      // Sync mute & guides toggle visuals
      const muteBtn = $('btn-mute');
      if (muteBtn) {
        muteBtn.setAttribute('aria-pressed', String(!!s.muted));
        $('icon-sound-on').classList.toggle('hidden', !!s.muted);
        $('icon-sound-off').classList.toggle('hidden', !s.muted);
      }
      const guideBtn = $('btn-guides');
      if (guideBtn) {
        guideBtn.classList.toggle('active-toggle', !!s.guides);
        guideBtn.setAttribute('aria-pressed', String(!!s.guides));
      }
      const snapBtn = $('btn-snap');
      if (snapBtn) {
        snapBtn.classList.toggle('active-toggle', !!s.snap);
        snapBtn.setAttribute('aria-pressed', String(!!s.snap));
      }
    }

    setScreen(mode) {
      const vp = $('loom-viewport');
      if (vp) {
        vp.classList.remove('scene-flash');
        void vp.offsetWidth;
        vp.classList.add('scene-flash');
      }
      $('overlay-title').classList.toggle('hidden', mode !== 'title');
      const inPlay = mode === 'playing' || mode === 'sandbox' || mode === 'paused' || mode === 'victory' || mode === 'gameover';
      $('hud-top').classList.toggle('hidden', !inPlay);
      $('hud-bottom').classList.toggle('hidden', !inPlay);
      $('hud-hint-banner').classList.toggle('hidden', mode !== 'playing' && mode !== 'sandbox');
      $('sandbox-toolbar').classList.toggle('hidden', mode !== 'sandbox');
      if (mode === 'sandbox') {
        document.querySelectorAll('#sandbox-toolbar .tool-chip[data-tool]').forEach((c) => {
          c.classList.toggle('active', c.dataset.tool === (this.game.sandboxTool || 'select'));
        });
      }
      $('btn-hint').classList.toggle('hidden', mode === 'sandbox');
      $('btn-reset').classList.toggle('hidden', mode === 'sandbox');
      if (mode === 'title') {
        this.closeModal('overlay-pause');
        this.closeModal('overlay-victory');
        this.closeModal('overlay-gameover');
        this.updateTitleProgress();
      }
    }

    openModal(id) {
      const el = $(id);
      if (el) el.classList.remove('hidden');
    }

    closeModal(id) {
      const el = $(id);
      if (el) el.classList.add('hidden');
    }

    closeTopModal() {
      const order = ['overlay-help', 'overlay-settings', 'overlay-stages'];
      for (let i = 0; i < order.length; i++) {
        const el = $(order[i]);
        if (el && !el.classList.contains('hidden')) {
          el.classList.add('hidden');
          return true;
        }
      }
      return false;
    }

    updateTitleProgress() {
      const stages = LH.Levels.STAGES;
      let stars = 0;
      let completed = 0;
      for (let i = 0; i < stages.length; i++) {
        const rec = this.game.saveData.stages[stages[i].id];
        if (rec) {
          stars += rec.stars || 0;
          if (rec.completed) completed++;
        }
      }
      const el = $('title-progress-summary');
      if (el) el.textContent = `${stars} / ${stages.length * 3} Shuttles Woven · ${completed} / ${stages.length} Tapestries`;
      const playLbl = $('btn-play-label');
      if (playLbl) {
        playLbl.textContent = completed > 0 && completed < stages.length ? 'Continue Weaving' : (completed === stages.length ? 'Replay Campaign' : 'Enter the Loom');
      }
    }

    drawMiniPreview(canvas, stage) {
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      const sx = w / LH.BOARD.WIDTH;
      const sy = h / LH.BOARD.HEIGHT;
      ctx.clearRect(0, 0, w, h);

      // Tapestry lines
      ctx.strokeStyle = 'rgba(226, 189, 102, 0.45)';
      ctx.lineWidth = 1.2;
      (stage.tapestryLines || []).forEach((l) => {
        ctx.beginPath();
        ctx.moveTo(l[0] * sx, l[1] * sy);
        ctx.lineTo(l[2] * sx, l[3] * sy);
        ctx.stroke();
      });

      // Nodes
      (stage.nodes || []).forEach((n) => {
        const bit = LH.NAME_TO_BIT[n.color] || 7;
        ctx.fillStyle = (LH.COLORS[bit] || LH.COLORS[7]).beam;
        ctx.beginPath();
        ctx.arc(n.x * sx, n.y * sy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Suns
      (stage.suns || []).forEach((s) => {
        ctx.fillStyle = '#fff3c4';
        ctx.beginPath();
        ctx.arc(s.x * sx, s.y * sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    openStages() {
      const grid = $('stage-grid');
      grid.innerHTML = '';
      const stages = LH.Levels.STAGES;
      const unlocked = Math.max(0, this.game.saveData.unlockedStage || 0);

      stages.forEach((st, idx) => {
        const rec = this.game.saveData.stages[st.id];
        const isLocked = idx > unlocked && !(rec && rec.completed);
        const card = document.createElement('button');
        card.className = 'stage-card' + (isLocked ? ' locked' : '') + (idx === this.game.stageIndex && !this.game.isSandbox && this.game.mode !== 'title' ? ' current' : '');
        card.disabled = isLocked;

        const starsCount = rec ? (rec.stars || 0) : 0;
        let starsHtml = '';
        for (let i = 0; i < 3; i++) {
          starsHtml += `<span class="${i < starsCount ? 'star-lit' : 'star-dim'}">✦</span>`;
        }

        const meta = isLocked
          ? 'LOCKED'
          : (rec && rec.completed ? `Best ${formatTime(rec.bestTime)} · ${rec.bestMoves}m` : `Par ${st.parMoves}m`);

        card.innerHTML = `
          <span class="stage-card-num">${st.chapter} · ${String(idx + 1).padStart(2, '0')}</span>
          <canvas class="stage-card-preview" width="136" height="90"></canvas>
          <span class="stage-card-name">${st.title}</span>
          <div class="stage-card-stars">${starsHtml}</div>
          <span class="stage-card-meta">${meta}</span>
        `;

        this.drawMiniPreview(card.querySelector('canvas'), st);

        if (!isLocked) {
          card.addEventListener('click', () => {
            LH.Audio.unlock();
            LH.Audio.playUiClick();
            this.closeModal('overlay-stages');
            this.game.loadStage(idx);
          });
        }
        grid.appendChild(card);
      });

      this.openModal('overlay-stages');
    }

    updateHud() {
      const g = this.game;
      const isSb = g.mode === 'sandbox';
      $('hud-chapter').textContent = isSb ? 'FREE ATELIER' : (g.currentStage ? g.currentStage.chapter.toUpperCase() : 'CHAPTER I');
      $('hud-title').textContent = isSb ? 'Open Loom' : (g.currentStage ? g.currentStage.title : 'Loom Heliostat');

      const total = Math.max(0, g.trace ? g.trace.totalNodes : 0);
      const lit = g.lockedCount || 0;
      const pct = total > 0 ? Math.round((lit / total) * 100) : 0;
      $('hud-progress-fill').style.width = pct + '%';
      $('hud-progress-text').textContent = `${lit} / ${total}`;

      // Live Shuttle-Weft inter-heliostat transmission pill
      const rp = $('hud-relay-pill');
      if (rp) {
        const tel = g.relayTelemetry;
        const st = tel ? tel.status : 'open';
        rp.className = `relay-pill relay-${st}`;
        if (st === 'locked') rp.textContent = 'WOVEN';
        else if (st === 'linked') rp.textContent = tel.linkedCount > 0 ? `LINK ×${tel.linkedCount}` : `${pct}% LIT`;
        else if (st === 'blocked') rp.textContent = 'BLOCKED';
        else rp.textContent = 'OPEN';
      }

      // Live Weaving Shuttle Synchronization pill
      const sp = $('hud-sync-pill');
      if (sp) {
        const sy = g.shuttleSync;
        const inSync = sy && sy.syncState === 'in-sync';
        sp.classList.toggle('sync-active', !!inSync);
        if (!sy) sp.textContent = 'SYNC 0';
        else if (sy.syncState === 'in-sync') sp.textContent = `SYNC! ×${sy.syncHits}`;
        else if (sy.syncState === 'paused') sp.textContent = 'HELD';
        else if (sy.syncState === 'woven') sp.textContent = `WOVEN ×${sy.syncHits}`;
        else sp.textContent = `${sy.dir > 0 ? '→' : '←'} ${sy.syncHits}`;
      }

      // Live EMP pulse warning & disabled switch visual feedback
      const empPill = $('hud-emp-pill');
      const empOn = g.isEmpEnabled && g.isEmpEnabled();
      if (empPill) {
        empPill.classList.toggle('hidden', !empOn);
        if (empOn && g.empState && LH.Simulation && LH.Simulation.EmpSystem) {
          const es = g.empState;
          empPill.classList.toggle('emp-warning', !!es.warning && es.lockRemaining <= 0);
          empPill.classList.toggle('emp-locked', es.lockRemaining > 0);
          if (es.lockRemaining > 0) {
            const lbl = LH.Simulation.EmpSystem.getSwitchLabel(es.lockedSwitch);
            empPill.textContent = `LOCK: ${lbl} ${Math.ceil(es.lockRemaining)}s`;
          } else if (es.warning) {
            empPill.textContent = `⚠ EMP ${Math.ceil(es.countdown)}s`;
          } else {
            empPill.textContent = `EMP ${Math.ceil(es.countdown)}s`;
          }
        }
      }
      const switchMap = {
        snap: 'btn-snap',
        tracking: 'btn-tracking',
        guides: 'btn-guides',
        'solar-hold': 'btn-solar-hold',
        hint: 'btn-hint'
      };
      Object.keys(switchMap).forEach((sid) => {
        const btn = $(switchMap[sid]);
        if (!btn) return;
        const locked = empOn && g.empState && LH.Simulation && LH.Simulation.EmpSystem &&
          LH.Simulation.EmpSystem.isLocked(g.empState, sid);
        btn.classList.toggle('emp-btn-locked', !!locked);
        btn.setAttribute('aria-disabled', String(!!locked));
        if (locked) {
          btn.dataset.baseTitle = btn.dataset.baseTitle || btn.title;
          btn.title = `LOCKED by EMP (${Math.ceil(g.empState.lockRemaining)}s remaining) — use an alternate control`;
        } else if (btn.dataset.baseTitle) {
          btn.title = btn.dataset.baseTitle;
        }
      });

      // Progressive Level 2 challenge objective pill
      const chPill = $('hud-challenge-pill');
      if (chPill) {
        const ce = g.challengeEval;
        const show = !!(ce && ce.total > 0 && g.mode === 'playing');
        chPill.classList.toggle('hidden', !show);
        if (show) {
          chPill.textContent = `OBJ ${ce.done}/${ce.total}`;
          chPill.classList.toggle('all-done', ce.done === ce.total);
          chPill.title = ce.items.map((it) => `${it.done ? '✓' : '○'} ${it.label}`).join(' · ');
        }
      }

      const timerEl = $('hud-timer');
      timerEl.textContent = formatTime(g.elapsedTime);
      const limitSec = (g.currentStage && g.currentStage.timeLimitSec) || 180;
      timerEl.classList.toggle('timer-warning', g.mode === 'playing' && (limitSec - g.elapsedTime) <= 15 && (limitSec - g.elapsedTime) >= 0);
      $('hud-moves').textContent = String(g.moves || 0);

      // Simulation day clock & average collector illumination %
      const clockEl = $('hud-solar-clock');
      const periodEl = $('hud-solar-period');
      if (clockEl && g.solarState) {
        const avg = g.illumState ? g.illumState.avgIllumPct : pct;
        clockEl.textContent = `${g.solarState.clockLabel} · ${avg}%`;
      }
      if (periodEl && g.solarState) {
        periodEl.textContent = g.solarState.periodLabel;
      }

      $('btn-undo').disabled = g.undoStack.length === 0;
      $('btn-redo').disabled = g.redoStack.length === 0;

      // Angle & optic label readout
      let sel = g.scene.optics.find((o) => o.id === g.selectedId);
      if (!sel) sel = g.scene.suns.find((s) => s.id === g.selectedId);
      $('selected-angle-readout').textContent = sel && typeof sel.angle === 'number'
        ? `${sel.id.toUpperCase()} · ${Math.round(LH.Math.normAngleDeg(sel.angle))}°`
        : '—°';

      // Solar Tracking switch state
      const trackBtn = $('btn-tracking');
      if (trackBtn) {
        trackBtn.classList.toggle('active-toggle', !!g.trackingActive);
        trackBtn.setAttribute('aria-pressed', String(!!g.trackingActive));
        const lbl = $('tracking-label');
        if (lbl) lbl.textContent = g.trackingActive ? 'Tracking' : 'Track';
      }

      // Solar Hold button appears only on drifting-sun stages
      const hasDrift = g.hasDriftingSun();
      const holdBtn = $('btn-solar-hold');
      holdBtn.classList.toggle('hidden', !hasDrift);
      if (hasDrift) {
        holdBtn.classList.toggle('active-toggle', !!g.sunHeld);
        holdBtn.setAttribute('aria-pressed', String(!!g.sunHeld));
        $('solar-hold-label').textContent = g.sunHeld ? 'Resume Sun' : 'Hold Sun';
      }

      // Refresh Phase 14 collapsible HUD telemetry drawer
      if (LH.UIComponents && LH.UIComponents.HudTelemetry) {
        LH.UIComponents.HudTelemetry.update(g);
      }

      // Objective ribbon text (progressively teaches Level 1 mechanics step-by-step!)
      const objEl = $('hud-objective-text');
      if (objEl) {
        if (isSb) {
          objEl.textContent = 'Select a tool below to place, rotate, or remove mirrors, splitters, prisms, filters, nodes, and pillars.';
        } else if (g.currentStage && Array.isArray(g.currentStage.tutorialSteps) && g.currentStage.tutorialSteps.length >= 3) {
          const linked = g.relayTelemetry && g.relayTelemetry.linkedCount > 0;
          const litAny = g.trace && g.trace.litCount > 0;
          if (!linked) objEl.textContent = g.currentStage.tutorialSteps[0];
          else if (!litAny) objEl.textContent = g.currentStage.tutorialSteps[1];
          else objEl.textContent = g.currentStage.tutorialSteps[2];
        } else if (g.currentStage) {
          objEl.textContent = g.currentStage.objective;
        }
      }
    }

    showVictory(stage, stars, timeSec, moves, usedHint, summary, unlockedAchievements) {
      $('victory-heading').textContent = stage.title;
      $('victory-time').textContent = formatTime(timeSec);
      $('victory-moves').textContent = String(moves);
      $('victory-par').textContent = String(stage.parMoves);

      if (summary) {
        $('victory-illum-time').textContent = `${summary.totalIllumSec.toFixed(1)}s`;
        $('victory-accuracy').textContent = `${summary.trackingAccuracyPct}%`;
        $('victory-collectors').textContent = `${summary.collectorLit}/${summary.collectorTotal} · ${summary.collectorPerfPct}%`;
        $('victory-grade').textContent = summary.overallGrade;
      }

      const achBox = $('victory-achievements');
      if (achBox) {
        const list = unlockedAchievements || [];
        if (list.length > 0) {
          achBox.innerHTML = list.map((a) => `<span class="ach-badge" title="${a.desc}">✦ ${a.title}</span>`).join('');
          achBox.classList.remove('hidden');
        } else {
          achBox.innerHTML = '';
          achBox.classList.add('hidden');
        }
      }

      let sHtml = '';
      for (let i = 0; i < 3; i++) {
        sHtml += `<span class="${i < stars ? 'star-lit' : 'star-dim'}">✦</span>`;
      }
      $('victory-stars').innerHTML = sHtml;

      const note = stars === 3
        ? 'Flawless alignment — woven cleanly under par without hints!'
        : (usedHint ? 'Tapestry locked! Replay without hints to earn the third shuttle.' : 'Every warp thread locked in radiant harmony.');
      const syncHits = this.game.shuttleSync ? this.game.shuttleSync.syncHits : 0;
      const clock = this.game.solarState ? this.game.solarState.clockLabel : '12:00';
      $('victory-note').textContent = `${note} (Daily Illum 100% · ${clock} · ${syncHits} Syncs)`;

      const isLast = this.game.stageIndex >= LH.Levels.STAGES.length - 1;
      $('btn-next-stage').textContent = isLast ? 'Open Free Atelier' : 'Next Tapestry';
      this.openModal('overlay-victory');
    }

    showGameOver(stage, limitSec, lockedCount, totalNodes, summary) {
      $('gameover-heading').textContent = `${stage.title} — Dusk Fell`;
      $('fail-collectors').textContent = `${lockedCount} / ${totalNodes}`;
      $('fail-time-limit').textContent = formatTime(limitSec);
      $('fail-illum-time').textContent = `${(summary ? summary.totalIllumSec : 0).toFixed(1)}s`;
      $('fail-accuracy').textContent = `${summary ? summary.trackingAccuracyPct : 0}%`;
      $('gameover-note').textContent = lockedCount === 0
        ? 'No collectors locked before dusk. Drag brass mirrors toward each spool or tap H for a chalk alignment hint.'
        : `${lockedCount} of ${totalNodes} collectors locked before daylight faded. Press Retry for an instant fresh run!`;
      this.openModal('overlay-gameover');
    }

    toast(msg) {
      const box = $('toast-container');
      if (!box) return;
      const el = document.createElement('div');
      el.className = 'toast';
      el.textContent = msg;
      box.appendChild(el);
      setTimeout(() => {
        el.style.transition = 'opacity 250ms ease';
        el.style.opacity = '0';
        setTimeout(() => el.remove(), 260);
      }, 2400);
    }
  }

  LH.UI = UIController;
})(window);
