'use strict';

const fs = require('fs');
const vm = require('vm');

const engineSource = fs.readFileSync('app/src/main/assets/funworld-engine.js', 'utf8');
const unifiedSource = fs.readFileSync('app/src/main/assets/funworld-age.js', 'utf8');
const start = engineSource.indexOf('class ProgressionStore');
const end = engineSource.indexOf('const progression = new ProgressionStore();', start);
if (start < 0 || end < 0) throw new Error('ProgressionStore boundaries not found');

const classSource = engineSource.slice(start, end);
const storage = new Map();
const localStorage = {
  getItem: key => storage.has(key) ? storage.get(key) : null,
  setItem: (key, value) => storage.set(key, String(value))
};
const document = {
  readyState: 'loading',
  documentElement: { dataset: {} },
  addEventListener: () => {},
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => []
};
const window = { dispatchEvent: () => {}, addEventListener: () => {} };
const context = vm.createContext({
  localStorage, window, document,
  CustomEvent: class CustomEvent { constructor(type, options = {}) { this.type = type; this.detail = options.detail; } },
  addStars: () => {}, updateStars: () => {}, console, Date, JSON, Math
});

vm.runInContext(unifiedSource, context, { filename: 'funworld-age.js' });
vm.runInContext(
  'const STORAGE_KEY = "funworld_progression_v1";\n' + classSource + '\nthis.ProgressionStore = ProgressionStore;',
  context,
  { filename: 'funworld-engine-progression.js' }
);

function assert(name, condition) {
  if (!condition) throw new Error('[FAIL] ' + name);
  console.log('[PASS] ' + name);
}

const compatibility = context.window.FunWorldAge;
context.window.FunWorld = { registry: { get: id => ({ 'legacy-game': { id, maxLevels: 5 }, 'ten-quest': { id, maxLevels: 8 }, 'clock-master': { id, maxLevels: 8 } })[id] || null } };
assert('only a unified profile is exposed', Object.keys(compatibility.profiles).join(',') === 'unified');
assert('no age is selected by default', compatibility.getAge() === null);
assert('all activity IDs are available', compatibility.isActivityAvailable('any-activity-id'));
assert('levels begin at level 1', compatibility.levelBounds('any-activity-id', 8).min === 1);
assert('all declared eight levels remain available', compatibility.levelBounds('any-activity-id', 8).max === 8);
assert('legacy five-level activity retains its declared bounds', compatibility.levelBounds('legacy-game', 5).max === 5);
assert('difficulty respects a game declared for five levels', compatibility.difficulty({ id: 'legacy-game', maxLevels: 5 }, 8).level === 5 && compatibility.difficulty({ id: 'legacy-game', maxLevels: 5 }, 8).maxLevels === 5);
assert('difficulty resolves registered activity bounds by ID', compatibility.difficulty('legacy-game', 8).level === 5 && compatibility.difficulty('legacy-game', 8).maxLevels === 5);
assert('five-level activity reaches full difficulty on level 5', compatibility.difficulty('legacy-game', 5).progress === 1);
assert('eight-level activity reaches full difficulty on level 8', compatibility.difficulty('ten-quest', 8).progress === 1);
assert('eight-level math activity uses all eight difficulty steps', compatibility.difficulty('ten-quest', 8).level === 8 && compatibility.difficulty('ten-quest', 8).maxLevels === 8);
assert('eight-level clock activity reaches minute precision', compatibility.difficulty('clock-master', 8).level === 8 && compatibility.difficulty('clock-master', 8).maxLevels === 8);
assert('age switching is disabled', compatibility.setAge(4) === null && compatibility.getAge() === null);
assert('unified profile provides language settings for legacy activities', compatibility.getProfile().language.wordLength === 18);
assert('difficulty increases with level', compatibility.difficulty('any-activity-id', 8).mathMax > compatibility.difficulty('any-activity-id', 1).mathMax);
assert('strategy board grows after level 3', compatibility.difficulty('cosmic-ttt', 1).board === 3 && compatibility.difficulty('cosmic-ttt', 4).board === 4);
assert('shared choice difficulty increases by level', compatibility.difficulty('fw_human_body', 1).choices === 3 && compatibility.difficulty('fw_human_body', 8).choices === 6);

const store = new context.ProgressionStore();
for (let level = 1; level <= 8; level++) store.recordLevelCompletion('unified-test', level, 3, 25);
const progress = store.getActivityData('unified-test');
assert('unified progression unlocks through level 8', progress.unlockedLevel === 8);
assert('stars persist for completed levels', progress.stars.length === 8 && progress.stars.every(n => n === 3));
assert('progress is unchanged by compatibility age calls', (compatibility.setAge(14), progress.unlockedLevel === 8));

console.log('UNIFIED DIFFICULTY REGRESSION TEST: PASS');
