/* ============================================================================
   LOOM HELIOSTAT — Safe localStorage Persistence
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  const STORAGE_KEY = 'loom_heliostat_save_v1';

  const DEFAULT_DATA = {
    unlockedStage: 0,
    stages: {}, // stageId -> { stars, bestTime, bestMoves, completed }
    achievements: {}, // achievementId -> true
    settings: {
      volume: 0.7,
      muted: false,
      ambient: true,
      snap: true,
      glyphs: true,
      highContrast: false,
      quality: 'high',
      guides: true
    }
  };

  function cloneDefaults() {
    return {
      unlockedStage: DEFAULT_DATA.unlockedStage,
      stages: {},
      achievements: {},
      settings: Object.assign({}, DEFAULT_DATA.settings)
    };
  }

  function load() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefaults();
      const parsed = JSON.parse(raw);
      return {
        unlockedStage: typeof parsed.unlockedStage === 'number' ? parsed.unlockedStage : 0,
        stages: parsed.stages && typeof parsed.stages === 'object' ? parsed.stages : {},
        achievements: parsed.achievements && typeof parsed.achievements === 'object' ? parsed.achievements : {},
        settings: Object.assign({}, DEFAULT_DATA.settings, parsed.settings || {})
      };
    } catch (_err) {
      return cloneDefaults();
    }
  }

  function save(data) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      }
    } catch (_err) {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }

  function clear() {
    const fresh = cloneDefaults();
    save(fresh);
    return fresh;
  }

  function recordStageWin(data, stageIndex, stageId, stars, timeSec, moves) {
    const prev = data.stages[stageId] || { stars: 0, bestTime: Infinity, bestMoves: Infinity, completed: false };
    data.stages[stageId] = {
      stars: Math.max(prev.stars || 0, stars),
      bestTime: Math.min(prev.bestTime || Infinity, timeSec),
      bestMoves: Math.min(prev.bestMoves || Infinity, moves),
      completed: true
    };
    if (stageIndex + 1 > data.unlockedStage) {
      data.unlockedStage = stageIndex + 1;
    }
    save(data);
    return data.stages[stageId];
  }

  LH.Storage = { load, save, clear, recordStageWin, DEFAULT_DATA };
})(window);
