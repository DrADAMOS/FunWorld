/* FunWorld unified difficulty compatibility layer.
 * Age-based profiles and age-based activity/level restrictions are retired.
 * Keep legacy API names temporarily so existing activities continue to work.
 */
'use strict';
(function () {
  const MAX_LEVELS = 8;
  const UNIFIED_PROFILE = Object.freeze({
    id: 'unified', min: 1, max: 120, maxLevels: MAX_LEVELS,
    maxHints: 8, timePressure: true,
    math: { max: 100000, operations: ['+', '−', '×', '÷', '^', '√'], steps: 4 },
    memory: { pairs: [4, 5, 6, 8, 10, 12, 15, 18], maxPairs: 18 },
    logic: { grid: 9, distractors: 10, steps: 6 },
    language: { wordLength: 18, choices: 6, steps: 4 },
    geography: { choices: 6, regions: 'world' },
    time: { granularity: 'minute' },
    strategy: { board: 8, depth: 6 },
    visual: { maxItems: 40, largeTargets: false }
  });

  function declaredBounds(activity, declared) {
    const n = Number(declared);
    const max = Number.isFinite(n) && n > 0 ? Math.min(MAX_LEVELS, Math.floor(n)) : MAX_LEVELS;
    return { min: 1, max: Math.max(1, max) };
  }

  function refreshGameCount() {
    const cards = Array.from(document.querySelectorAll('.menu .mcard[data-game-id]'));
    const catalog = document.querySelector('[data-fw-activity-count]');
    if (catalog) {
      const en = window.FunWorldI18n && window.FunWorldI18n.language === 'en';
      catalog.textContent = en ? cards.length + ' activities' : cards.length + ' نشاطًا';
    }
  }

  const api = {
    profiles: Object.freeze({ unified: UNIFIED_PROFILE }),
    activityRules: Object.freeze({}),
    getAge: () => null,
    getProfile: () => UNIFIED_PROFILE,
    setAge: () => null,
    profileForAge: () => UNIFIED_PROFILE,
    effectiveLevel: (activity, level) => Math.max(1, Number(level) || 1),
    bindActivity: activity => activity,
    difficulty: (activity, level) => {
      const definition = activity && typeof activity === 'object'
        ? activity
        : (window.FunWorld && window.FunWorld.registry && typeof window.FunWorld.registry.get === 'function'
          ? window.FunWorld.registry.get(activity)
          : null);
      const bounds = declaredBounds(definition || activity, definition && definition.maxLevels);
      const current = Math.max(1, Math.min(bounds.max, Number(level) || 1));
      const progress = (current - 1) / Math.max(1, bounds.max - 1);
      return {
        profile: 'unified', level: current, effectiveLevel: current, progress,
        maxLevels: bounds.max,
        hints: Math.max(2, UNIFIED_PROFILE.maxHints - Math.floor(progress * 4)),
        timePressure: current >= 5,
        mathMax: Math.round(UNIFIED_PROFILE.math.max * (0.05 + 0.95 * progress)),
        memoryPairs: UNIFIED_PROFILE.memory.pairs[Math.min(UNIFIED_PROFILE.memory.pairs.length - 1, current - 1)],
        logicGrid: Math.max(2, Math.round(UNIFIED_PROFILE.logic.grid * (0.4 + 0.6 * progress))),
        distractors: Math.round(UNIFIED_PROFILE.logic.distractors * progress),
        choices: Math.min(6, 3 + Math.floor(progress * 3)),
        timeGranularity: UNIFIED_PROFILE.time.granularity,
        board: current <= 3 ? 3 : 4,
        strategyDepth: Math.max(1, Math.round(UNIFIED_PROFILE.strategy.depth * (0.35 + 0.65 * progress))),
        visualItems: Math.max(2, Math.round(UNIFIED_PROFILE.visual.maxItems * (0.25 + 0.75 * progress)))
      };
    },
    maxLevels: (activity, declared) => declaredBounds(activity, declared).max,
    minLevel: () => 1,
    levelBounds: declaredBounds,
    isActivityAvailable: () => true,
    refreshGameCount,
    boot: () => {
      delete document.documentElement.dataset.fwAge;
      refreshGameCount();
    }
  };

  window.FunWorldAge = api;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', api.boot, { once: true });
  else api.boot();
  window.addEventListener('funworld-language-change', refreshGameCount);
  const menu = document.querySelector('.menu');
  if (menu && typeof MutationObserver !== 'undefined') {
    new MutationObserver(refreshGameCount).observe(menu, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ['hidden', 'style']
    });
  }
})();
