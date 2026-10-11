'use strict';

const fs = require('fs');
const vm = require('vm');

const engineSource = fs.readFileSync('app/src/main/assets/funworld-engine.js', 'utf8');
const ageSource = fs.readFileSync('app/src/main/assets/funworld-age.js', 'utf8');
const start = engineSource.indexOf('class ProgressionStore');
const end = engineSource.indexOf('const progression = new ProgressionStore();', start);
if (start < 0 || end < 0) throw new Error('ProgressionStore boundaries not found');

const classSource = engineSource.slice(start, end);
const storage = new Map();
global.localStorage = {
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
const window = {
    dispatchEvent: () => {},
    addEventListener: () => {}
};

const context = vm.createContext({
    localStorage: global.localStorage,
    window,
    document,
    CustomEvent: class CustomEvent {
        constructor(type, options = {}) {
            this.type = type;
            this.detail = options.detail;
        }
    },
    addStars: () => {},
    updateStars: () => {},
    console,
    Date,
    JSON,
    Math
});

// Load the real age system so the regression test checks its actual level caps.
vm.runInContext(ageSource, context, { filename: 'funworld-age.js' });
vm.runInContext(
    'const STORAGE_KEY = "funworld_progression_v1";\n' +
    classSource +
    '\nthis.ProgressionStore = ProgressionStore;',
    context,
    { filename: 'funworld-engine-progression.js' }
);

function assert(name, condition) {
    if (!condition) throw new Error('[FAIL] ' + name);
    console.log('[PASS] ' + name);
}

const age = context.window.FunWorldAge;
if (!age) throw new Error('FunWorldAge failed to initialize');

// Teen progression must preserve the full eight-level high-water mark.
age.setAge(14);
const teenStore = new context.ProgressionStore();
for (let level = 1; level <= 8; level++) {
    teenStore.recordLevelCompletion('teen-test', level, 3, 25);
}
const teen = teenStore.getActivityData('teen-test');
assert('teen progression reaches level 8', teen.unlockedLevel === 8);
assert('teen profile exposes eight playable levels', age.levelBounds('teen-test', 8).max === 8);

// Switching age groups must change playable bounds without erasing stored progress.
age.setAge(4);
assert('preschool profile caps playable levels at 3', age.levelBounds('teen-test', 8).max === 3);
assert('switching to preschool does not erase level 8', teen.unlockedLevel === 8);
age.setAge(14);
assert('returning to teen restores access through level 8', age.levelBounds('teen-test', 8).max === 8 && teen.unlockedLevel === 8);

// Completing school level 5 should preserve level 6 for a later teen-profile switch.
age.setAge(9);
const schoolStore = new context.ProgressionStore();
for (let level = 1; level <= 5; level++) {
    schoolStore.recordLevelCompletion('school-test', level, 3, 25);
}
const school = schoolStore.getActivityData('school-test');
assert('school level 5 completion preserves unlock for level 6', school.unlockedLevel === 6);
assert('school profile still caps playable levels at 5', age.levelBounds('school-test', 8).max === 5);
age.setAge(14);
assert('switching school player to teen exposes level 6', school.unlockedLevel === 6 && age.levelBounds('school-test', 8).max === 8);

console.log('AGE PROGRESSION REGRESSION TEST: PASS');
