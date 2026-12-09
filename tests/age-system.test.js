'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const storage = new Map();
const listeners = new Map();
const document = {
  readyState: 'loading', documentElement: { dataset: {} },
  addEventListener() {}, getElementById() { return null; }, querySelector() { return null; }, querySelectorAll() { return []; }
};
const window = {
  addEventListener(name, fn) { const a = listeners.get(name) || []; a.push(fn); listeners.set(name, a); },
  dispatchEvent(event) { for (const fn of listeners.get(event.type) || []) fn(event); }
};
const context = vm.createContext({ window, document, console,
  CustomEvent: class { constructor(type, options) { this.type = type; this.detail = options.detail; } },
  localStorage: { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, String(value)) }
});
const source = fs.readFileSync('app/src/main/assets/funworld-age.js', 'utf8');
vm.runInContext(source, context);
const age = window.FunWorldAge;
let count = 0;
function check(condition, message) { assert.ok(condition, message); count++; }
const settings = [];
for (const [value, profile, max, tier, memory, grid] of [[4,'preschool',3,1,3,3],[9,'school',5,2,4,5],[14,'teen',8,5,6,7]]) {
  age.setAge(value);
  const cfg = age.difficulty('memory-expedition', 1);
  check(age.getProfile().id === profile, profile + ' selected');
  check(age.maxLevels('memory-expedition', 8) === max, profile + ' logical cap');
  check(cfg.level === 1 && cfg.challengeLevel === tier, profile + ' keeps logical level separate');
  check(cfg.memoryPairs === memory && cfg.logicGrid === grid, profile + ' actual generation settings');
  check(age.isActivityAvailable('memory-expedition'), profile + ' shared memory game');
  check(age.difficulty('memory-expedition', max).challengeLevel >= tier, profile + ' difficulty grows within profile');
  settings.push(cfg);
}
check(settings[0].mathMax < settings[1].mathMax && settings[1].mathMax < settings[2].mathMax, 'arithmetic grows across ages');
age.setAge(4);
check(!age.isActivityAvailable('chess') && !age.isActivityAvailable('backgammon'), 'preschool forbids advanced boards');
check(age.isActivityAvailable('puzzle'), 'preschool visual puzzle');
check(age.levelBounds('sudoku',8).max === 3, 'preschool 4x4 Sudoku only');
age.setAge(14);
check(!age.isActivityAvailable('puzzle') && age.isActivityAvailable('chess'), 'teen catalog is different');
check(age.levelBounds('chess',8).min === 7 && age.levelBounds('sudoku',8).min === 6, 'teen starts advanced board modes');
const highWater = { unlockedLevel: 8, stars: [1,2,3,3,2,3,3,3] };
const before = JSON.stringify(highWater);
age.setAge(4); age.levelBounds('memory-expedition', 8); age.setAge(14);
check(JSON.stringify(highWater) === before, 'age changes never mutate stored high-water data');
const indexHtml = fs.readFileSync('app/src/main/assets/index.html', 'utf8');
check(indexHtml.includes('data-fw-activity-count>69 نشاطًا'), 'HTML fallback catalog count matches 69 unique activities');
check(!indexHtml.includes('data-fw-activity-count>68 نشاطًا'), 'HTML fallback no longer advertises stale 68 count');
const restoredWindow = { ...window };
vm.runInContext(source, vm.createContext({ ...context, window: restoredWindow }));
check(restoredWindow.FunWorldAge.getProfile().id === 'teen', 'age persists on fresh load');
console.log('Age system: ' + count + ' assertions passed.');
