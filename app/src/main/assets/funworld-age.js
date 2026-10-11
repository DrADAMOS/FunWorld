/* FunWorld unified difficulty compatibility layer.
 * Age-based profiles and age-based activity/level restrictions are retired.
 * Keep the legacy API names temporarily so existing activities continue to work.
 */
'use strict';
(function () {
  const MAX_LEVELS = 8;

  function declaredBounds(activity, declared) {
    const n = Number(declared);
    const max = Number.isFinite(n) && n > 0 ? Math.min(MAX_LEVELS, Math.floor(n)) : MAX_LEVELS;
    return { min: 1, max: Math.max(1, max) };
  }

  function refreshGameCount() {
    const cards = Array.from(document.querySelectorAll('.menu .mcard[data-game-id]'));
    const count = cards.length;
    const catalog = document.querySelector('[data-fw-activity-count]');
    if (catalog) {
      const en = window.FunWorldI18n && window.FunWorldI18n.language === 'en';
      catalog.textContent = en ? count + ' activities' : count + ' نشاطًا';
    }
  }

  const api = {
    // Compatibility only: no selected age, profiles, or age-dependent behavior.
    profiles: Object.freeze({}),
    activityRules: Object.freeze({}),
    getAge: () => null,
    getProfile: () => null,
    setAge: () => null,
    profileForAge: () => null,
    effectiveLevel: (activity, level) => Math.max(1, Number(level) || 1),
    bindActivity: activity => activity,
    difficulty: (activity, level) => {
      const bounds = declaredBounds(activity, MAX_LEVELS);
      const current = Math.max(1, Math.min(bounds.max, Number(level) || 1));
      return { level: current, effectiveLevel: current, progress: (current - 1) / Math.max(1, bounds.max - 1), maxLevels: bounds.max };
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
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', api.boot, { once: true });
  } else {
    api.boot();
  }
  window.addEventListener('funworld-language-change', refreshGameCount);
  const menu = document.querySelector('.menu');
  if (menu && typeof MutationObserver !== 'undefined') {
    new MutationObserver(refreshGameCount).observe(menu, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ['hidden', 'style']
    });
  }
})();
