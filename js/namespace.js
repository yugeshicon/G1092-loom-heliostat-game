/* ============================================================================
   LOOM HELIOSTAT — Global Namespace, Logical Board Constants & Spectral Palette
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat = global.LoomHeliostat || {};

  // Logical coordinate system (aspect 16:10, scaled & letterboxed cleanly to any screen)
  LH.BOARD = {
    WIDTH: 1280,
    HEIGHT: 800,
    FRAME_PAD: 44,
    GRID_STEP: 80,
    SUN_ARC_CX: 640,
    SUN_ARC_CY: 440,
    SUN_ARC_RADIUS: 378
  };

  // Canonical color IDs (bitmasks for clean optical additive mixing!)
  // R/Amber = 1, G/Cyan-ish? Wait: use exact RYB/optical additive triad:
  //   AMBER = 1  (warm gold)
  //   CYAN  = 2  (sky aqua)
  //   ROSE  = 4  (magenta coral)
  // Mixes:
  //   1 | 2 = 3 -> EMERALD (Jade weave)
  //   1 | 4 = 5 -> SUNSET  (Crimson orange)
  //   2 | 4 = 6 -> VIOLET  (Amethyst)
  //   1 | 2 | 4 = 7 -> WHITE (Pure Solis daylight)
  LH.COLOR_BITS = {
    AMBER: 1,
    CYAN: 2,
    ROSE: 4,
    EMERALD: 3,
    SUNSET: 5,
    VIOLET: 6,
    WHITE: 7
  };

  LH.COLORS = {
    1: { id: 'amber',   name: 'Amber',   core: '#fff2cc', glow: '#ffb33a', beam: '#ffbe55', rgb: [255, 190, 85],  glyph: 'triangle' },
    2: { id: 'cyan',    name: 'Cyan',    core: '#e8fcff', glow: '#29d9ff', beam: '#5ce5ff', rgb: [92, 229, 255],  glyph: 'circle'   },
    4: { id: 'rose',    name: 'Rose',    core: '#ffeaf2', glow: '#ff4f8c', beam: '#ff75a4', rgb: [255, 117, 164], glyph: 'diamond'  },
    3: { id: 'emerald', name: 'Emerald', core: '#e6fff4', glow: '#26e89d', beam: '#52f2b5', rgb: [82, 242, 181],  glyph: 'star'     },
    5: { id: 'sunset',  name: 'Sunset',  core: '#ffece0', glow: '#ff6433', beam: '#ff8252', rgb: [255, 130, 82],  glyph: 'hex'      },
    6: { id: 'violet',  name: 'Violet',  core: '#f4e8ff', glow: '#a96bff', beam: '#bd8aff', rgb: [189, 138, 255], glyph: 'plus'     },
    7: { id: 'white',   name: 'Solis',   core: '#ffffff', glow: '#ffe7a3', beam: '#fff3cf', rgb: [255, 243, 207], glyph: 'sun'      }
  };

  LH.NAME_TO_BIT = {
    amber: 1,
    cyan: 2,
    rose: 4,
    emerald: 3,
    sunset: 5,
    violet: 6,
    white: 7
  };

  LH.OPTIC_RADIUS = {
    mirror: 42,
    splitter: 42,
    prism: 36,
    filter: 34,
    node: 24,
    pillar: 34,
    sun: 22
  };

  LH.WEAVE = {
    CHARGE_RATE: 1.55,      // seconds -> ~0.65s to weave-lock a lit node
    DECAY_RATE: 0.42,       // gentle unwind when unlit
    LOCK_HOLD: 1.0,         // node reaches 1.0 -> woven stitch locked!
    MAX_BOUNCES: 18,
    MAX_RAYS: 72,
    RAY_MAX_DIST: 2000
  };
})(window);
