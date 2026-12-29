/* ============================================================================
   LOOM HELIOSTAT — Phase 14 UI Component: Collapsible HUD Telemetry Drawer
   Displays sunlight direction, all mirror angles, active heliostat node count,
   collector illumination %, shuttle position gauge, EMP countdown, switch-lock
   status, and live gameplay objectives without obstructing the loom board.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  LH.UIComponents = LH.UIComponents || {};

  function $(id) { return document.getElementById(id); }

  function compassDir(deg) {
    const a = LH.Math.normAngleDeg(deg);
    if (a < 22.5 || a >= 337.5) return 'E';
    if (a < 67.5) return 'SE';
    if (a < 112.5) return 'S';
    if (a < 157.5) return 'SW';
    if (a < 202.5) return 'W';
    if (a < 247.5) return 'NW';
    if (a < 292.5) return 'N';
    return 'NE';
  }

  let open = false;
  let bound = false;

  function setOpen(next) {
    open = !!next;
    const drawer = $('hud-telemetry-drawer');
    const btn = $('btn-telemetry');
    if (drawer) drawer.classList.toggle('drawer-open', open);
    if (btn) {
      btn.classList.toggle('active-toggle', open);
      btn.setAttribute('aria-expanded', String(open));
    }
  }

  function init() {
    if (bound) return;
    bound = true;
    const btn = $('btn-telemetry');
    if (btn) {
      btn.addEventListener('click', function () {
        if (LH.Audio) { LH.Audio.unlock(); LH.Audio.playUiClick(); }
        setOpen(!open);
      });
    }
    const closeBtn = $('btn-close-telemetry');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        if (LH.Audio) { LH.Audio.unlock(); LH.Audio.playUiClick(); }
        setOpen(false);
      });
    }
    window.addEventListener('keydown', function (e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      if (e.key.toLowerCase() === 'i') {
        const topHud = $('hud-top');
        if (topHud && !topHud.classList.contains('hidden')) {
          setOpen(!open);
        }
      }
    });
  }

  function update(game) {
    const drawer = $('hud-telemetry-drawer');
    if (!drawer || !game) return;
    const inPlay = game.mode === 'playing' || game.mode === 'sandbox' || game.mode === 'paused';
    if (!inPlay) {
      drawer.classList.remove('drawer-open');
      return;
    }

    // Sunlight direction
    const sunEl = $('tel-sun-angle');
    const primarySun = (game.scene && game.scene.suns && game.scene.suns[0]) || null;
    if (sunEl && primarySun) {
      const deg = Math.round(LH.Math.normAngleDeg(primarySun.angle || 0));
      sunEl.textContent = `${deg}° ${compassDir(deg)}`;
    }

    // Active heliostat nodes & mirror angles list
    const tel = game.relayTelemetry;
    const activeEl = $('tel-active-nodes');
    if (activeEl) {
      activeEl.textContent = tel ? `${tel.hitOpticCount} / ${tel.interactiveCount}` : '0 / 0';
    }
    const mirrorsEl = $('tel-mirror-list');
    if (mirrorsEl) {
      const ops = (game.scene && game.scene.optics || []).filter(function (o) { return o.type !== 'pillar'; });
      mirrorsEl.innerHTML = ops.map(function (o) {
        const sel = o.id === game.selectedId ? ' tel-chip-sel' : '';
        return `<span class="tel-chip${sel}">${o.id.toUpperCase()} ${Math.round(LH.Math.normAngleDeg(o.angle || 0))}°</span>`;
      }).join('') || '<span class="tel-muted">None</span>';
    }

    // Collector illumination %
    const illumEl = $('tel-collectors-list');
    if (illumEl) {
      const nodes = (game.scene && game.scene.nodes) || [];
      illumEl.innerHTML = nodes.map(function (n) {
        const pct = Math.round(LH.Math.clamp(game.nodeProgress[n.id] || 0, 0, 1) * 100);
        const bit = LH.NAME_TO_BIT[n.color] || 7;
        const col = (LH.COLORS[bit] || LH.COLORS[7]).beam;
        return `<div class="tel-bar-row"><span class="tel-dot" style="background:${col}"></span><span class="tel-id">${n.id.toUpperCase()}</span><div class="tel-mini-track"><div class="tel-mini-fill" style="width:${pct}%;background:${col}"></div></div><span class="tel-pct">${pct}%</span></div>`;
      }).join('') || '<span class="tel-muted">No collectors</span>';
    }

    // Shuttle position
    const posEl = $('tel-shuttle-pos');
    const barEl = $('tel-shuttle-dot');
    const sy = game.shuttleSync;
    if (posEl && sy) {
      const pct = Math.round(sy.pos * 100);
      posEl.textContent = `${pct}% ${sy.dir > 0 ? '→' : '←'}`;
      if (barEl) barEl.style.left = `${pct}%`;
    }

    // EMP & switch-lock status
    const empEl = $('tel-emp-status');
    if (empEl) {
      const empOn = game.isEmpEnabled && game.isEmpEnabled();
      if (!empOn || !game.empState) {
        empEl.textContent = 'INACTIVE';
        empEl.className = 'tel-val';
      } else if (game.empState.lockRemaining > 0) {
        const lbl = LH.Simulation.EmpSystem.getSwitchLabel(game.empState.lockedSwitch);
        empEl.textContent = `LOCK ${lbl} (${Math.ceil(game.empState.lockRemaining)}s)`;
        empEl.className = 'tel-val tel-warn';
      } else {
        empEl.textContent = `PULSE ${Math.ceil(game.empState.countdown)}s`;
        empEl.className = game.empState.warning ? 'tel-val tel-warn' : 'tel-val';
      }
    }

    // Gameplay objectives
    const objEl = $('tel-objectives-list');
    if (objEl) {
      const ce = game.challengeEval;
      if (ce && ce.items && ce.items.length > 0) {
        objEl.innerHTML = ce.items.map(function (it) {
          return `<div class="tel-obj${it.done ? ' done' : ''}">${it.done ? '✓' : '○'} ${it.label}</div>`;
        }).join('');
      } else if (game.currentStage) {
        objEl.innerHTML = `<div class="tel-obj">○ Lock all ${game.trace ? game.trace.totalNodes : 0} collectors</div>`;
      } else {
        objEl.innerHTML = '<div class="tel-obj">Open Atelier — Experiment freely</div>';
      }
    }
  }

  LH.UIComponents.HudTelemetry = { init, update, setOpen, compassDir };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
