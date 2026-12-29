/* ============================================================================
   LOOM HELIOSTAT — Global Namespace, Logical Board Constants, Theme Palette
   Victorian Tapestry Weaving Loft & Solar-Mechanical Engineering Direction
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

  // Canonical Phase 02 Victorian Weaving Loft colour palette (shared across CSS & Canvas)
  LH.PALETTE = {
    cream: '#f5ebd6',
    creamMuted: '#d5c5a5',
    walnut: '#24160f',
    walnutDeep: '#170e09',
    walnutLight: '#3a2417',
    gold: '#d1a94e',
    goldBright: '#f0d285',
    goldDark: '#8a6522',
    copper: '#b86b43',
    copperBright: '#d68c61',
    copperDark: '#6e3a20',
    teal: '#143c42',
    tealDeep: '#0d282d',
    tealLight: '#1d545c',
    textileRed: '#9c2d35',
    textileRedBright: '#c2414b',
    sunlight: '#fff2c6',
    sunlightWarm: '#ffd57a'
  };

  // Canonical color IDs (3-bit optical additive mixing masks):
  //   AMBER = 1  (warm solar gold)
  //   CYAN  = 2  (cerulean aqua silk)
  //   ROSE  = 4  (dyed madder-rose thread)
  // Mixes:
  //   1 | 2 = 3 -> EMERALD (verdigris jade weave)
  //   1 | 4 = 5 -> SUNSET  (copper-orange weave)
  //   2 | 4 = 6 -> VIOLET  (royal plum-amethyst)
  //   1 | 2 | 4 = 7 -> WHITE (natural Solis daylight)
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
    1: { id: 'amber',   name: 'Amber',   core: '#fff4d1', glow: '#f5b03e', beam: '#ffbe55', rgb: [255, 190, 85],  glyph: 'triangle' },
    2: { id: 'cyan',    name: 'Cyan',    core: '#e8fcff', glow: '#2ad6ee', beam: '#5ce5ff', rgb: [92, 229, 255],  glyph: 'circle'   },
    4: { id: 'rose',    name: 'Rose',    core: '#ffebf0', glow: '#e84c6f', beam: '#ff6b8a', rgb: [255, 107, 138], glyph: 'diamond'  },
    3: { id: 'emerald', name: 'Emerald', core: '#e6fff3', glow: '#25d48d', beam: '#4ce8a8', rgb: [76, 232, 168],  glyph: 'star'     },
    5: { id: 'sunset',  name: 'Sunset',  core: '#ffede4', glow: '#ec6632', beam: '#ff824d', rgb: [255, 130, 77],  glyph: 'hex'      },
    6: { id: 'violet',  name: 'Violet',  core: '#f4ebff', glow: '#a96cf5', beam: '#c28eff', rgb: [194, 142, 255], glyph: 'plus'     },
    7: { id: 'white',   name: 'Solis',   core: '#fffef5', glow: '#ffe18f', beam: '#fff4cf', rgb: [255, 244, 207], glyph: 'sun'      }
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
