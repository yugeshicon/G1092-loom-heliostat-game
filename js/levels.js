/* ============================================================================
   LOOM HELIOSTAT — 8 Handcrafted Campaign Stages & Atelier Sandbox Presets
   Every stage's hintAngle / hintPos is mathematically verified by tests/verify_levels.py.
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;

  function mirrorAngle(inDeg, outDeg) {
    // Tangent angle of a flat mirror that reflects inDeg -> outDeg
    return ((inDeg + outDeg) / 2 + 360) % 180;
  }

  function degBetween(x1, y1, x2, y2) {
    return (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  }

  // Exact geometry helpers so stages are mathematically spotless
  const S4_RAD = 25 * Math.PI / 180;
  const S4_DX = Math.cos(S4_RAD);
  const S4_DY = Math.sin(S4_RAD);

  const S5_RAD = 26 * Math.PI / 180;
  const S5_DX = Math.cos(S5_RAD);
  const S5_DY = Math.sin(S5_RAD);
  const S5_T = 300;
  const S5_M1X = Math.round(360 + S5_DX * S5_T); // ~630
  const S5_M1Y = Math.round(400 - S5_DY * S5_T); // ~268
  const S5_M2X = Math.round(360 + S5_DX * S5_T); // ~630
  const S5_M2Y = Math.round(400 + S5_DY * S5_T); // ~532
  const S5_JADE_X = 910;
  const S5_JADE_Y = 400;

  const S8_RAD = 24 * Math.PI / 180;
  const S8_DX = Math.cos(S8_RAD);
  const S8_DY = Math.sin(S8_RAD);
  const S8_T = 310;
  const S8_M1X = Math.round(340 + S8_DX * S8_T); // Amber upper mirror ~623
  const S8_M1Y = Math.round(400 - S8_DY * S8_T); // ~274
  const S8_M2X = Math.round(340 + S8_DX * S8_T); // Cyan lower mirror ~623
  const S8_M2Y = Math.round(400 + S8_DY * S8_T); // ~526
  const S8_TARGET_X = 930;
  const S8_TARGET_Y = 400;

  const STAGES = [
    /* ----------------------------------------------------------------------
       STAGE 1: The First Solar Loom (Chapter I — Phase 09)
       Two interacting heliostats, adjustable sun dial, moving weft collector,
       zero tangled warp threads, beginner-friendly medium introduction.
       ---------------------------------------------------------------------- */
    {
      id: 'first-light',
      chapter: 'Chapter I',
      title: 'The First Solar Loom',
      difficulty: 'Medium',
      hasTangledThreads: false,
      dailyIllumGoal: 100,
      timeLimitSec: 180,
      parMoves: 5,
      parTime: 40,
      objective: 'Tip: Drag M1 (upper) to 45° to hit M2, then turn M2 to 45° so sunlight illuminates both warp collectors!',
      tutorialSteps: [
        '1. Drag M1 to redirect sunlight straight down into M2.',
        '2. Drag M2 to send the beam East through both glowing spools.',
        '3. Press T to toggle Solar Tracking or Space to hold the moving collector.'
      ],
      tapestryLines: [
        [200, 210, 540, 210], [540, 210, 540, 500], [540, 500, 1010, 500],
        [370, 210, 540, 355], [540, 355, 780, 500], [780, 280, 1010, 500]
      ],
      suns: [
        { id: 'sun1', x: 200, y: 210, angle: 0, color: 'white', adjustable: true, minAngle: -16, maxAngle: 16, hintAngle: 0 }
      ],
      optics: [
        { id: 'm1', type: 'mirror', x: 540, y: 210, angle: 12, hintAngle: 45, rotatable: true },
        { id: 'm2', type: 'mirror', x: 540, y: 500, angle: 16, hintAngle: 45, rotatable: true }
      ],
      nodes: [
        { id: 'n1', x: 780, y: 500, color: 'white' },
        { id: 'n2', x: 1010, y: 500, color: 'white', collectorMotion: { axis: 'y', amp: 12, speed: 0.95 } }
      ]
    },

    /* ----------------------------------------------------------------------
       STAGE 2: The Tangled Weaving Loft (Chapter I — Phase 11)
       3 Mirrors + 1 Splitter, Extended Rail, Moving Collectors & Active
       Tangled Warp Threads guarding the central loom lanes.
       ---------------------------------------------------------------------- */
    {
      id: 'shuttle-fold',
      chapter: 'Chapter I',
      title: 'The Tangled Weaving Loft',
      difficulty: 'Challenging',
      hasTangledThreads: true,
      empEnabled: true,
      rapidReposition: true,
      dailyIllumGoal: 100,
      timeLimitSec: 165,
      parMoves: 10,
      parTime: 80,
      objective: 'Track drifting sunlight past tangled warp threads, chain 3 mirrors + splitter, and adapt to EMP switch locks!',
      tapestryLines: [
        [170, 195, 540, 195], [540, 195, 540, 560], [540, 560, 220, 560],
        [220, 560, 220, 355], [340, 195, 340, 560], [680, 360, 880, 290]
      ],
      suns: [
        {
          id: 'sun1', x: 170, y: 195, angle: 0, color: 'white',
          adjustable: true, minAngle: -16, maxAngle: 16, hintAngle: 0,
          drift: { minAngle: -10, maxAngle: 10, speed: 3.8 }
        }
      ],
      tangledThreads: [
        { id: 'tw1', x1: 440, y1: 280, x2: 440, y2: 475, swayAmp: 6, speed: 1.7, phase: 0.0 },
        { id: 'tw2', x1: 720, y1: 490, x2: 960, y2: 490, swayAxis: 'y', swayAmp: 5, speed: 1.4, phase: 1.2 }
      ],
      optics: [
        { id: 's1', type: 'splitter', x: 340, y: 195, angle: 8, hintAngle: 45, rotatable: true },
        { id: 'm1', type: 'mirror', x: 540, y: 195, angle: 12, hintAngle: 45, rotatable: true },
        {
          id: 'm2', type: 'mirror', x: 540, y: 560, angle: 95,
          hintX: 540, hintY: 560, hintAngle: 135, rotatable: true,
          rail: { x1: 450, y1: 560, x2: 670, y2: 560 }
        },
        { id: 'm3', type: 'mirror', x: 220, y: 560, angle: 14, hintAngle: 45, rotatable: true },
        { id: 'p1', type: 'pillar', x: 680, y: 360, radius: 34, rotatable: false },
        { id: 'p2', type: 'pillar', x: 880, y: 290, radius: 34, rotatable: false }
      ],
      nodes: [
        { id: 'n1', x: 540, y: 350, color: 'white', collectorMotion: { axis: 'y', amp: 10, speed: 1.0 } },
        { id: 'n2', x: 340, y: 560, color: 'white' },
        { id: 'n3', x: 220, y: 355, color: 'white', collectorMotion: { axis: 'x', amp: 11, speed: 1.15 } },
        { id: 'n4', x: 340, y: 390, color: 'white' }
      ]
    },

    /* ----------------------------------------------------------------------
       STAGE 3: Split Thread (Chapter II) — Dichroic Splitter + 2 Mirrors
       ---------------------------------------------------------------------- */
    {
      id: 'split-thread',
      chapter: 'Chapter II',
      title: 'Split Thread',
      parMoves: 7,
      parTime: 55,
      objective: 'Use the Dichroic Splitter to reflect and transmit sunlight simultaneously across both loom tiers.',
      tapestryLines: [
        [170, 400, 960, 400], [500, 400, 500, 190], [500, 190, 920, 190],
        [960, 400, 960, 620], [500, 190, 960, 620]
      ],
      suns: [
        { id: 'sun1', x: 170, y: 400, angle: 0, color: 'white', adjustable: false }
      ],
      optics: [
        { id: 's1', type: 'splitter', x: 500, y: 400, angle: 98, hintAngle: 135, rotatable: true },
        { id: 'm1', type: 'mirror', x: 500, y: 190, angle: 168, hintAngle: 135, rotatable: true },
        { id: 'm2', type: 'mirror', x: 960, y: 400, angle: 112, hintAngle: 45, rotatable: true }
      ],
      nodes: [
        { id: 'n1', x: 740, y: 400, color: 'white' },
        { id: 'n2', x: 720, y: 190, color: 'white' },
        { id: 'n3', x: 920, y: 190, color: 'white' },
        { id: 'n4', x: 960, y: 605, color: 'white' }
      ]
    },

    /* ----------------------------------------------------------------------
       STAGE 4: First Prism (Chapter II) — Spectral Prism Split (Amber & Cyan)
       ---------------------------------------------------------------------- */
    {
      id: 'first-prism',
      chapter: 'Chapter II',
      title: 'First Prism',
      parMoves: 5,
      parTime: 45,
      objective: 'Rotate the Spectral Prism to split white light into Amber and Cyan threads matching each spool.',
      tapestryLines: [
        [170, 400, 430, 400],
        [430, 400, Math.round(430 + S4_DX * 560), Math.round(400 - S4_DY * 560)],
        [430, 400, Math.round(430 + S4_DX * 560), Math.round(400 + S4_DY * 560)],
        [Math.round(430 + S4_DX * 320), Math.round(400 - S4_DY * 320), Math.round(430 + S4_DX * 320), Math.round(400 + S4_DY * 320)],
        [Math.round(430 + S4_DX * 560), Math.round(400 - S4_DY * 560), Math.round(430 + S4_DX * 560), Math.round(400 + S4_DY * 560)]
      ],
      suns: [
        { id: 'sun1', x: 170, y: 400, angle: 0, color: 'white', adjustable: false }
      ],
      optics: [
        { id: 'pr1', type: 'prism', x: 430, y: 400, angle: 58, hintAngle: 0, splitMode: 'ac', spreadDeg: 25, rotatable: true },
        { id: 'p1', type: 'pillar', x: 790, y: 400, radius: 42, rotatable: false }
      ],
      nodes: [
        { id: 'n1', x: Math.round(430 + S4_DX * 320), y: Math.round(400 - S4_DY * 320), color: 'amber' },
        { id: 'n2', x: Math.round(430 + S4_DX * 560), y: Math.round(400 - S4_DY * 560), color: 'amber' },
        { id: 'n3', x: Math.round(430 + S4_DX * 320), y: Math.round(400 + S4_DY * 320), color: 'cyan' },
        { id: 'n4', x: Math.round(430 + S4_DX * 560), y: Math.round(400 + S4_DY * 560), color: 'cyan' }
      ]
    },

    /* ----------------------------------------------------------------------
       STAGE 5: Jade Weave (Chapter III) — Color Mixing Amber + Cyan = Emerald
       ---------------------------------------------------------------------- */
    {
      id: 'jade-weave',
      chapter: 'Chapter III',
      title: 'Jade Weave',
      parMoves: 7,
      parTime: 65,
      objective: 'Recombine the Amber and Cyan prism threads inside the center spool to weave Emerald Jade light.',
      tapestryLines: [
        [160, 400, 360, 400],
        [360, 400, S5_M1X, S5_M1Y], [S5_M1X, S5_M1Y, S5_JADE_X, S5_JADE_Y],
        [360, 400, S5_M2X, S5_M2Y], [S5_M2X, S5_M2Y, S5_JADE_X, S5_JADE_Y],
        [S5_M1X, S5_M1Y, S5_M2X, S5_M2Y]
      ],
      suns: [
        { id: 'sun1', x: 160, y: 400, angle: 0, color: 'white', adjustable: false }
      ],
      optics: [
        { id: 'pr1', type: 'prism', x: 360, y: 400, angle: -42, hintAngle: 0, splitMode: 'ac', spreadDeg: 26, rotatable: true },
        {
          id: 'm1', type: 'mirror', x: S5_M1X, y: S5_M1Y, angle: 65,
          hintAngle: mirrorAngle(-26, degBetween(S5_M1X, S5_M1Y, S5_JADE_X, S5_JADE_Y)),
          rotatable: true
        },
        {
          id: 'm2', type: 'mirror', x: S5_M2X, y: S5_M2Y, angle: 120,
          hintAngle: mirrorAngle(26, degBetween(S5_M2X, S5_M2Y, S5_JADE_X, S5_JADE_Y)),
          rotatable: true
        },
        { id: 'p1', type: 'pillar', x: 630, y: 400, radius: 34, rotatable: false }
      ],
      nodes: [
        { id: 'n1', x: Math.round(360 + S5_DX * 155), y: Math.round(400 - S5_DY * 155), color: 'amber' },
        { id: 'n2', x: Math.round(360 + S5_DX * 155), y: Math.round(400 + S5_DY * 155), color: 'cyan' },
        { id: 'n_jade', x: S5_JADE_X, y: S5_JADE_Y, color: 'emerald', radius: 28 }
      ]
    },

    /* ----------------------------------------------------------------------
       STAGE 6: The Brass Rail (Chapter III) — Slide Rail + Rose Filter
       ---------------------------------------------------------------------- */
    {
      id: 'brass-rail',
      chapter: 'Chapter III',
      title: 'The Brass Rail',
      parMoves: 7,
      parTime: 65,
      objective: 'Slide the rail heliostat below the obsidian wall, tint the beam Rose, and thread both spools.',
      tapestryLines: [
        [200, 150, 200, 540], [200, 540, 920, 540], [920, 540, 920, 220],
        [460, 540, 920, 220]
      ],
      suns: [
        { id: 'sun1', x: 200, y: 150, angle: 90, color: 'white', adjustable: false }
      ],
      optics: [
        {
          id: 'm1', type: 'mirror', x: 200, y: 310, angle: 12,
          hintX: 200, hintY: 540, hintAngle: 45,
          rotatable: true,
          rail: { x1: 200, y1: 230, x2: 200, y2: 610 }
        },
        { id: 'f1', type: 'filter', x: 480, y: 540, filterColor: 'rose', angle: 28, hintAngle: 90, rotatable: true },
        { id: 'm2', type: 'mirror', x: 920, y: 540, angle: 80, hintAngle: 135, rotatable: true },
        { id: 'p1', type: 'pillar', x: 480, y: 310, radius: 40, rotatable: false },
        { id: 'p2', type: 'pillar', x: 640, y: 360, radius: 40, rotatable: false }
      ],
      nodes: [
        { id: 'n1', x: 710, y: 540, color: 'rose' },
        { id: 'n2', x: 920, y: 390, color: 'rose' },
        { id: 'n3', x: 920, y: 235, color: 'rose' }
      ]
    },

    /* ----------------------------------------------------------------------
       STAGE 7: Meridian Drift (Chapter IV) — Slow Sun Arc + Hold Sun
       ---------------------------------------------------------------------- */
    {
      id: 'meridian-drift',
      chapter: 'Chapter IV',
      title: 'Meridian Drift',
      parMoves: 9,
      parTime: 85,
      objective: 'Hold or drag the drifting Sun Dial to center, then split its vertical beam across both wings.',
      tapestryLines: [
        [640, 120, 640, 630], [640, 265, 1000, 265], [1000, 265, 1000, 580],
        [640, 420, 280, 420], [280, 420, 280, 200],
        [280, 200, 640, 120], [1000, 265, 640, 120]
      ],
      suns: [
        {
          id: 'sun1', x: 640, y: 120, angle: 90, color: 'white',
          adjustable: true, minAngle: 64, maxAngle: 116,
          drift: { minAngle: 76, maxAngle: 104, speed: 5.5 },
          hintAngle: 90
        }
      ],
      optics: [
        { id: 's2', type: 'splitter', x: 640, y: 265, angle: 8, hintAngle: 45, rotatable: true },
        { id: 's1', type: 'splitter', x: 640, y: 420, angle: 92, hintAngle: 135, rotatable: true },
        {
          id: 'm1', type: 'mirror', x: 390, y: 420, angle: 165,
          hintX: 280, hintY: 420, hintAngle: 45,
          rotatable: true,
          rail: { x1: 220, y1: 420, x2: 470, y2: 420 }
        },
        { id: 'm2', type: 'mirror', x: 1000, y: 265, angle: 8, hintAngle: 45, rotatable: true }
      ],
      nodes: [
        { id: 'n1', x: 640, y: 615, color: 'white' },
        { id: 'n2', x: 280, y: 215, color: 'white' },
        { id: 'n3', x: 1000, y: 580, color: 'white' },
        { id: 'n4', x: 830, y: 265, color: 'white' }
      ]
    },

    /* ----------------------------------------------------------------------
       STAGE 8: Jacquard Mandala (Chapter IV — Finale)
       3-Way Spectral Prism + Dual Recombine + Amber, Cyan, Rose & Emerald
       ---------------------------------------------------------------------- */
    {
      id: 'jacquard-mandala',
      chapter: 'Chapter IV',
      title: 'Jacquard Mandala',
      parMoves: 10,
      parTime: 100,
      objective: 'Split Solis daylight into all three threads and braid Amber + Cyan inside the Emerald heart.',
      tapestryLines: [
        [150, 400, 340, 400],
        [340, 400, S8_M1X, S8_M1Y], [S8_M1X, S8_M1Y, S8_TARGET_X, S8_TARGET_Y],
        [340, 400, S8_M2X, S8_M2Y], [S8_M2X, S8_M2Y, S8_TARGET_X, S8_TARGET_Y],
        [340, 400, 735, 400], [735, 400, 735, 175], [735, 175, 975, 175],
        [S8_M1X, S8_M1Y, S8_M2X, S8_M2Y],
        [S8_TARGET_X, S8_TARGET_Y, 1080, 400]
      ],
      suns: [
        { id: 'sun1', x: 150, y: 400, angle: 0, color: 'white', adjustable: false }
      ],
      optics: [
        { id: 'pr1', type: 'prism', x: 340, y: 400, angle: 44, hintAngle: 0, splitMode: 'all', spreadDeg: 24, rotatable: true },
        {
          id: 'm1', type: 'mirror', x: S8_M1X, y: S8_M1Y, angle: 64,
          hintAngle: mirrorAngle(-24, degBetween(S8_M1X, S8_M1Y, S8_TARGET_X, S8_TARGET_Y)),
          rotatable: true
        },
        {
          id: 'm2', type: 'mirror', x: S8_M2X, y: S8_M2Y, angle: 120,
          hintAngle: mirrorAngle(24, degBetween(S8_M2X, S8_M2Y, S8_TARGET_X, S8_TARGET_Y)),
          rotatable: true
        },
        // Positioned at x=735 cleanly past m1/m2 blades so Rose rises unobstructed to the crown mirror!
        { id: 's_rose', type: 'mirror', x: 735, y: 400, angle: 100, hintAngle: 135, rotatable: true },
        { id: 'm_crown', type: 'mirror', x: 735, y: 175, angle: 10, hintAngle: 135, rotatable: true }
      ],
      nodes: [
        { id: 'n_amber', x: Math.round(340 + S8_DX * 160), y: Math.round(400 - S8_DY * 160), color: 'amber' },
        { id: 'n_cyan', x: Math.round(340 + S8_DX * 160), y: Math.round(400 + S8_DY * 160), color: 'cyan' },
        { id: 'n_rose1', x: 500, y: 400, color: 'rose' },
        { id: 'n_rose2', x: 955, y: 175, color: 'rose' },
        { id: 'n_heart', x: S8_TARGET_X, y: S8_TARGET_Y, color: 'emerald', radius: 30 }
      ]
    }
  ];

  // Animated background stage used live behind the Title Screen!
  const TITLE_DEMO = {
    id: 'title-demo',
    suns: [
      { id: 'sun1', x: 180, y: 400, angle: 0, color: 'white', adjustable: false }
    ],
    optics: [
      { id: 'pr1', type: 'prism', x: 420, y: 400, angle: 0, splitMode: 'all', spreadDeg: 24, rotatable: false },
      { id: 'm1', type: 'mirror', x: 820, y: 222, angle: 24, rotatable: false },
      { id: 'm2', type: 'mirror', x: 820, y: 578, angle: 156, rotatable: false },
      { id: 's1', type: 'splitter', x: 680, y: 400, angle: 135, rotatable: false }
    ],
    nodes: [
      { id: 'dn1', x: 640, y: 302, color: 'amber' },
      { id: 'dn2', x: 640, y: 498, color: 'cyan' },
      { id: 'dn3', x: 980, y: 400, color: 'rose' }
    ],
    tapestryLines: [
      [180, 400, 420, 400], [420, 400, 820, 222], [420, 400, 820, 578],
      [820, 222, 1080, 400], [820, 578, 1080, 400], [420, 400, 1080, 400]
    ]
  };

  // Free-Loom Atelier Sandbox Presets
  const SANDBOX_PRESETS = {
    starburst: {
      suns: [
        { id: 'sb_s1', x: 180, y: 400, angle: 0, color: 'white', adjustable: true, minAngle: -50, maxAngle: 50 }
      ],
      optics: [
        { id: 'sb_pr', type: 'prism', x: 420, y: 400, angle: 0, splitMode: 'all', spreadDeg: 25, rotatable: true },
        { id: 'sb_sp1', type: 'splitter', x: 700, y: 275, angle: 130, rotatable: true },
        { id: 'sb_sp2', type: 'splitter', x: 700, y: 525, angle: 50, rotatable: true },
        { id: 'sb_m1', type: 'mirror', x: 940, y: 400, angle: 90, rotatable: true }
      ],
      nodes: [
        { id: 'sb_n1', x: 700, y: 400, color: 'rose' },
        { id: 'sb_n2', x: 920, y: 220, color: 'amber' },
        { id: 'sb_n3', x: 920, y: 580, color: 'cyan' }
      ]
    },
    tricolor: {
      suns: [
        { id: 'tc_s1', x: 200, y: 220, angle: 18, color: 'amber', adjustable: true, minAngle: -30, maxAngle: 70 },
        { id: 'tc_s2', x: 200, y: 400, angle: 0, color: 'rose', adjustable: true, minAngle: -40, maxAngle: 40 },
        { id: 'tc_s3', x: 200, y: 580, angle: -18, color: 'cyan', adjustable: true, minAngle: -70, maxAngle: 30 }
      ],
      optics: [
        { id: 'tc_sp', type: 'splitter', x: 640, y: 400, angle: 45, rotatable: true },
        { id: 'tc_m1', type: 'mirror', x: 940, y: 260, angle: 120, rotatable: true },
        { id: 'tc_m2', type: 'mirror', x: 940, y: 540, angle: 60, rotatable: true }
      ],
      nodes: [
        { id: 'tc_n1', x: 640, y: 400, color: 'white' },
        { id: 'tc_n2', x: 900, y: 400, color: 'emerald' }
      ]
    },
    cathedral: {
      suns: [
        { id: 'ct_s1', x: 640, y: 120, angle: 90, color: 'white', adjustable: true, minAngle: 50, maxAngle: 130 }
      ],
      optics: [
        { id: 'ct_pr', type: 'prism', x: 640, y: 310, angle: 90, splitMode: 'all', spreadDeg: 32, rotatable: true },
        { id: 'ct_m1', type: 'mirror', x: 440, y: 630, angle: 15, rotatable: true },
        { id: 'ct_m2', type: 'mirror', x: 840, y: 630, angle: 165, rotatable: true },
        { id: 'ct_sp', type: 'splitter', x: 640, y: 520, angle: 0, rotatable: true }
      ],
      nodes: [
        { id: 'ct_n1', x: 640, y: 460, color: 'rose' },
        { id: 'ct_n2', x: 320, y: 400, color: 'amber' },
        { id: 'ct_n3', x: 960, y: 400, color: 'cyan' }
      ]
    }
  };

  function cloneStage(stage) {
    return {
      id: stage.id,
      chapter: stage.chapter,
      title: stage.title,
      parMoves: stage.parMoves,
      parTime: stage.parTime,
      timeLimitSec: stage.timeLimitSec || 180,
      empEnabled: !!stage.empEnabled,
      objective: stage.objective,
      tutorialSteps: stage.tutorialSteps ? stage.tutorialSteps.slice() : null,
      tangledThreads: (stage.tangledThreads || []).map(function (t) { return Object.assign({}, t); }),
      tapestryLines: (stage.tapestryLines || []).map(function (l) { return l.slice(); }),
      suns: (stage.suns || []).map(function (s) {
        return Object.assign({}, s, s.drift ? { drift: Object.assign({}, s.drift) } : {});
      }),
      optics: (stage.optics || []).map(function (o) {
        return Object.assign({}, o, o.rail ? { rail: Object.assign({}, o.rail) } : {});
      }),
      nodes: (stage.nodes || []).map(function (n) { return Object.assign({}, n); })
    };
  }

  LH.Levels = {
    STAGES,
    TITLE_DEMO,
    SANDBOX_PRESETS,
    cloneStage
  };
})(window);
