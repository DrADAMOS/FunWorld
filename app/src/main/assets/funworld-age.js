/* FunWorld age profiles: catalog, real challenge settings, and persistent choice. */
'use strict';
(function () {
  const KEY = 'funworld_age_profile_v1';
  const PROFILES = {
    preschool: {
      id: 'preschool', min: 3, max: 5, labelAr: '3–5 سنوات', labelEn: 'Ages 3–5',
      difficultyAr: 'بداية سهلة', difficultyEn: 'Easy start',
      descriptionAr: 'ألعاب بصرية قصيرة، أرقام صغيرة، خيارات أقل ومساعدة أكثر.',
      descriptionEn: 'Short visual games, small numbers, fewer choices and more help.',
      maxLevels: 3, maxHints: 12, timePressure: false, challenge: [1, 2],
      math: { max: 10, operations: ['+', '−'], steps: 1 },
      memory: { pairs: [3, 4, 5], maxPairs: 5 },
      logic: { grid: 3, distractors: 2, steps: 1 },
      language: { wordLength: 4, choices: 3, steps: 1 },
      geography: { choices: 3, regions: 'local' },
      time: { granularity: 'hour-half-hour' },
      strategy: { board: 3, depth: 1 },
      visual: { maxItems: 6, largeTargets: true }
    },
    school: {
      id: 'school', min: 6, max: 13, labelAr: '6–13 سنة', labelEn: 'Ages 6–13',
      difficultyAr: 'تحدٍ متدرج', difficultyEn: 'Growing challenge',
      descriptionAr: 'حساب متنوع، تسلسلات أطول ولوحات متوسطة مع تدرج في المستويات.',
      descriptionEn: 'Varied arithmetic, longer sequences and medium boards with gradual levels.',
      maxLevels: 5, maxHints: 8, timePressure: true, challenge: [2, 6],
      math: { max: 1000, operations: ['+', '−', '×', '÷'], steps: 2 },
      memory: { pairs: [4, 5, 6, 8, 10], maxPairs: 10 },
      logic: { grid: 7, distractors: 5, steps: 3 },
      language: { wordLength: 10, choices: 4, steps: 2 },
      geography: { choices: 4, regions: 'world' },
      time: { granularity: '5-minutes' },
      strategy: { board: 8, depth: 3 },
      visual: { maxItems: 18, largeTargets: false }
    },
    teen: {
      id: 'teen', min: 14, max: 120, labelAr: '14+ سنة', labelEn: 'Ages 14+',
      difficultyAr: 'تحدٍ متقدم', difficultyEn: 'Advanced challenge',
      descriptionAr: 'مسائل أعمق، ذاكرة أكبر، سودوكو 9×9 وشطرنج كامل بخصم أصعب.',
      descriptionEn: 'Deeper problems, more memory cards, 9×9 Sudoku and full chess with stronger AI.',
      maxLevels: 8, maxHints: 5, timePressure: true, challenge: [5, 8],
      math: { max: 100000, operations: ['+', '−', '×', '÷', '^', '√'], steps: 4 },
      memory: { pairs: [6, 8, 10, 12, 15, 18, 21, 24], maxPairs: 24 },
      logic: { grid: 9, distractors: 10, steps: 6 },
      language: { wordLength: 18, choices: 6, steps: 4 },
      geography: { choices: 6, regions: 'world-plus' },
      time: { granularity: 'minute' },
      strategy: { board: 8, depth: 4 },
      visual: { maxItems: 40, largeTargets: false }
    }
  };
  const PRESCHOOL_IDS = new Set([
    'fw_letter_catcher', 'alphabet-safari', 'fw_shape_builder', 'fw_color_detective',
    'fw_spot_difference', 'fw_shadow_match', 'fw_pixel_artist', 'fw_tangram_studio',
    'maze-explorer', 'pattern-detective', 'memory-expedition',
    'fw_math_factory', 'fw_number_train', 'ten-quest', 'num-builder',
    'fw_animal_habitat', 'fw_animal_facts', 'fw_color_mixer', 'fw_water_cycle',
    'fw_waterworks', 'world-explorer', 'fw_world_explorer_2',
    'puzzle', 'match', 'guess', 'fw_find_intruder', 'fw_pattern_orchestra',
    'count', 'letters', 'colors', 'odd', 'pattern', 'order', 'memory', 'bubbles'
  ]);
  const TEEN_HIDDEN_IDS = new Set([
    'puzzle', 'match', 'guess', 'fw_letter_catcher', 'alphabet-safari',
    'fw_shape_builder', 'fw_color_detective', 'fw_spot_difference',
    'fw_shadow_match', 'fw_pixel_artist', 'fw_tangram_studio',
    'fw_animal_habitat', 'fw_animal_facts', 'fw_color_mixer', 'fw_water_cycle',
    'count', 'letters', 'colors', 'odd', 'pattern', 'order', 'bubbles'
  ]);
  const ACTIVITY_RULES = {
    sudoku: { preschool: { minLevel: 1, maxLevel: 3 }, school: { minLevel: 1, maxLevel: 5 }, teen: { minLevel: 6, maxLevel: 8 } },
    chess: { preschool: { available: false }, school: { minLevel: 1, maxLevel: 4 }, teen: { minLevel: 7, maxLevel: 8 } },
    backgammon: { preschool: { available: false }, school: { minLevel: 1, maxLevel: 5 }, teen: { minLevel: 1, maxLevel: 8 } },
    puzzle: { preschool: { minLevel: 1, maxLevel: 3 }, school: { minLevel: 1, maxLevel: 5 }, teen: { available: false } },
    match: { preschool: { minLevel: 1, maxLevel: 3 }, school: { minLevel: 1, maxLevel: 5 }, teen: { available: false } },
    guess: { preschool: { minLevel: 1, maxLevel: 3 }, school: { minLevel: 1, maxLevel: 5 }, teen: { available: false } }
  };
  const en = () => !!(window.FunWorldI18n && window.FunWorldI18n.language === 'en');
  function ageFor(value) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.max(3, Math.min(120, Math.round(n))) : 6;
  }
  function profileForAge(age) {
    const n = ageFor(age);
    return n <= 5 ? PROFILES.preschool : n <= 13 ? PROFILES.school : PROFILES.teen;
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const age = ageFor(JSON.parse(raw).age); return { age, profile: profileForAge(age) }; }
    } catch (error) {}
    return { age: 6, profile: PROFILES.school };
  }
  let state = load();
  let booted = false;
  function getProfile() { return state.profile; }
  function getAge() { return state.age; }
  function activityRule(activity) {
    const id = typeof activity === 'string' ? activity : activity && activity.id;
    const p = getProfile();
    const explicit = ACTIVITY_RULES[id] && ACTIVITY_RULES[id][p.id];
    if (explicit) return explicit;
    if (p.id === 'preschool' && !PRESCHOOL_IDS.has(id)) return { available: false };
    if (p.id === 'teen' && TEEN_HIDDEN_IDS.has(id)) return { available: false };
    return { minLevel: 1, maxLevel: p.maxLevels };
  }
  function isActivityAvailable(activity) {
    const id = typeof activity === 'string' ? activity : activity && activity.id;
    return !!id && activityRule(activity).available !== false;
  }
  function levelBounds(activity, declared) {
    const p = getProfile(), rule = activityRule(activity);
    const limit = Math.max(1, Math.floor(Number(declared) || p.maxLevels));
    const min = Math.max(1, Math.min(Number(rule.minLevel) || 1, limit));
    return { min, max: Math.max(min, Math.min(limit, p.maxLevels, Number(rule.maxLevel) || limit)) };
  }
  function challengeLevel(activity, level) {
    const p = getProfile();
    const logical = Math.max(1, Math.min(p.maxLevels, Number(level) || 1));
    const t = (logical - 1) / Math.max(1, p.maxLevels - 1);
    return Math.round(p.challenge[0] + t * (p.challenge[1] - p.challenge[0]));
  }
  function effectiveLevel(activity, level) { return challengeLevel(activity, level); }
  function bindActivity(activity) {
    if (!activity || activity.__fwAgeBound) return activity;
    activity.__fwAgeBound = true;
    activity._fwSelectedLevel = Math.max(1, Number(activity.currentLevel) || 1);
    Object.defineProperty(activity, 'effectiveCurrentLevel', {
      configurable: true,
      get() { return challengeLevel(this, this.currentLevel || this._fwSelectedLevel || 1); }
    });
    return activity;
  }
  function difficulty(activity, level) {
    const p = getProfile(), l = Math.max(1, Number(level) || 1);
    const t = Math.max(0, Math.min(1, (l - 1) / Math.max(1, p.maxLevels - 1)));
    const minimumMath = p.id === 'preschool' ? 5 : p.id === 'school' ? 20 : 100;
    return {
      profile: p.id, level: l, effectiveLevel: challengeLevel(activity, l), challengeLevel: challengeLevel(activity, l),
      progress: t, maxLevels: p.maxLevels,
      hints: Math.max(1, p.maxHints - Math.floor(t * p.maxHints * .5)),
      timePressure: p.timePressure && l >= 3,
      mathMax: Math.round(minimumMath + (p.math.max - minimumMath) * t),
      memoryPairs: p.memory.pairs[Math.min(p.memory.pairs.length - 1, Math.max(0, Math.floor(l) - 1))],
      logicGrid: p.id === 'preschool' ? 3 : p.id === 'school' ? 5 + Math.round(t) * 2 : 7 + Math.round(t) * 2,
      distractors: Math.max(1, Math.round(1 + (p.logic.distractors - 1) * t)),
      choices: p.language.choices, geographyChoices: p.geography.choices,
      wordLength: p.language.wordLength, steps: p.language.steps,
      timeGranularity: p.time.granularity, board: p.strategy.board,
      strategyDepth: Math.max(1, Math.round(p.strategy.depth * (.5 + .5 * t))),
      visualItems: Math.max(2, Math.round(p.visual.maxItems * (.35 + .65 * t))),
      sequenceLength: p.id === 'preschool' ? 3 + Math.round(t) : p.id === 'school' ? 4 + Math.round(t * 3) : 7 + Math.round(t * 3)
    };
  }
  function refreshCatalog() {
    const cards = document.querySelectorAll('.menu .mcard');
    cards.forEach(card => {
      const id = card.dataset.gameId || card.dataset.go;
      if (id && !card.dataset.gameId) card.dataset.gameId = id;
    });
    if (typeof window.applyGameCategoryFilter === 'function') {
      window.applyGameCategoryFilter(window.activeGameCategory || 'all');
    }
    refreshGameCount();
  }
  function setAge(value) {
    const age = ageFor(value);
    state = { age, profile: profileForAge(age) };
    try { localStorage.setItem(KEY, JSON.stringify({ age })); } catch (error) {}
    document.documentElement.dataset.fwAge = state.profile.id;
    window.dispatchEvent(new CustomEvent('funworld:agechange', { detail: { age, profile: state.profile } }));
    refreshButtons();
    refreshCatalog();
    return state.profile;
  }
  function describe(activity, level) {
    const p = getProfile();
    return (en() ? p.labelEn + ' · ' + p.difficultyEn : p.labelAr + ' • ' + p.difficultyAr) +
      (level ? (en() ? ' · Level ' : ' • المستوى ') + level : '');
  }
  function renderActivityInfo(id, level) {
    const screen = document.getElementById(id);
    if (!screen) return;
    let badge = screen.querySelector('.fw-age-difficulty');
    if (!badge) {
      badge = document.createElement('div'); badge.className = 'fw-age-difficulty';
      badge.style.cssText = 'text-align:center;font-weight:800;font-size:14px;padding:8px 12px;margin:6px auto 12px;background:#FFF6E5;border:2px solid #33305A;border-radius:14px;max-width:460px;';
      const bar = screen.querySelector('.levelbar');
      if (bar) bar.insertAdjacentElement('afterend', badge); else screen.insertBefore(badge, screen.firstChild);
    }
    badge.textContent = describe(id, level);
    badge.dataset.profile = getProfile().id;
    badge.dataset.challengeLevel = String(challengeLevel(id, level || 1));
  }
  function installUi() {
    if (document.getElementById('fw-age-selector')) return;
    const host = document.querySelector('#home .tagline') || document.getElementById('home');
    if (!host) return;
    const wrap = document.createElement('div'); wrap.id = 'fw-age-selector';
    wrap.style.cssText = 'margin:10px auto 18px;display:flex;flex-direction:column;gap:8px;align-items:center;text-align:center;';
    wrap.innerHTML = '<div data-age-label="title" style="font-weight:800;font-size:16px"></div>' +
      '<div style="display:flex;gap:7px;flex-wrap:wrap;justify-content:center">' +
      '<button data-age="4" data-age-button="preschool"></button>' +
      '<button data-age="9" data-age-button="school"></button>' +
      '<button data-age="14" data-age-button="teen"></button></div>' +
      '<div data-age-label="description" style="font-size:14px;max-width:450px;line-height:1.6"></div>' +
      '<div data-age-label="count" style="font-weight:800;font-size:14px"></div>';
    host.parentNode.insertBefore(wrap, host.nextSibling);
    wrap.querySelectorAll('button').forEach(button => {
      button.style.cssText = 'padding:8px 13px;border:3px solid #33305A;border-radius:14px;background:#fff;font:inherit;font-weight:800;cursor:pointer;min-height:48px;';
      button.addEventListener('click', () => setAge(button.dataset.age));
    });
  }
  function refreshButtons() {
    const wrap = document.getElementById('fw-age-selector');
    if (!wrap) return;
    const p = getProfile(), english = en();
    wrap.querySelector('[data-age-label="title"]').textContent = english ? 'Choose age group and difficulty' : 'اختر الفئة العمرية والصعوبة';
    wrap.querySelector('[data-age-label="description"]').textContent = english ? p.descriptionEn : p.descriptionAr;
    wrap.querySelectorAll('[data-age-button]').forEach(button => {
      const profile = PROFILES[button.dataset.ageButton], selected = profile.id === p.id;
      button.textContent = english ? profile.labelEn : profile.labelAr;
      button.style.background = selected ? '#FFD34D' : '#fff';
      button.setAttribute('aria-pressed', String(selected));
    });
    wrap.dir = english ? 'ltr' : 'rtl';
    document.documentElement.dataset.fwAge = p.id;
    refreshGameCount();
  }
  function refreshGameCount() {
    const wrap = document.getElementById('fw-age-selector');
    if (!wrap) return;
    const cards = [...document.querySelectorAll('.menu .mcard')];
    const available = cards.filter(card => isActivityAvailable(card.dataset.gameId || card.dataset.go)).length;
    const visible = cards.filter(card => !card.hidden && card.style.display !== 'none').length;
    wrap.querySelector('[data-age-label="count"]').textContent = en() ?
      'Available games: ' + available + ' · Shown: ' + visible :
      'ألعاب مناسبة للفئة: ' + available + ' • المعروضة: ' + visible;
    const total = document.querySelector('[data-fw-activity-count]');
    if (total) total.textContent = en() ? available + ' activities for this age' : available + ' نشاطًا لهذه الفئة';
  }
  function boot() {
    installUi(); refreshButtons(); refreshCatalog();
    if (booted) return;
    booted = true;
    window.addEventListener('funworld-language-change', () => { refreshButtons(); refreshCatalog(); });
    const menu = document.querySelector('.menu');
    if (menu) new MutationObserver(refreshGameCount).observe(menu, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'style']
    });
  }
  window.FunWorldAge = {
    profiles: PROFILES, activityRules: ACTIVITY_RULES, getAge, getProfile, setAge, difficulty,
    challengeLevel, maxLevels: (activity, declared) => levelBounds(activity, declared).max,
    minLevel: (activity, declared) => levelBounds(activity, declared).min,
    levelBounds, isActivityAvailable, profileForAge, effectiveLevel, bindActivity,
    describe, renderActivityInfo, refreshCatalog, refreshGameCount, boot
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})();
