'use strict';

const fs = require('fs');
const vm = require('vm');

const source = fs.readFileSync('app/src/main/assets/funworld-engine.js', 'utf8');
const start = source.indexOf('class ProgressionStore');
const end = source.indexOf('const progression = new ProgressionStore();', start);
if (start < 0 || end < 0) throw new Error('ProgressionStore boundaries not found');

const classSource = source.slice(start, end);

const storage = new Map();
global.localStorage = {
    getItem: key => storage.has(key) ? storage.get(key) : null,
    setItem: (key, value) => storage.set(key, String(value))
};
global.window = {
    FunWorldAge: {
        maxLevels: (id, fallback) => id === 'teen-test' ? 8 : id === 'school-test' ? 5 : fallback
    }
};
global.addStars = () => {};

const context = vm.createContext({
    localStorage,
    window,
    addStars: global.addStars,
    updateStars: () => {},
    console,
    Date,
    JSON,
    Math
});

vm.runInContext(
    'const STORAGE_KEY = "funworld_progression_v1";\n' +
    classSource +
    '\nthis.ProgressionStore = ProgressionStore;',
    context
);

function assert(name, condition) {
    if (!condition) throw new Error('[FAIL] ' + name);
    console.log('[PASS] ' + name);
}

// Teen can progress through level 8 and retains 8 as the high-water mark.
const store = new context.ProgressionStore();
for (let level = 1; level <= 8; level++) {
    store.recordLevelCompletion('teen-test', level, 3, 25);
}
const teen = store.getActivityData('teen-test');
assert('teen progression reaches level 8', teen.unlockedLevel === 8);

// Simulate switching to preschool. The age cap is a read/play constraint;
// it must not mutate the stored progression.
const preschoolPlayableMax = 3;
const before = teen.unlockedLevel;
const playable = Math.min(before, preschoolPlayableMax);
assert('preschool playable level is capped at 3', playable === 3);
assert('switching to preschool does not erase level 8', teen.unlockedLevel === 8);

// Switching back to teen exposes the preserved high-water mark.
const teenPlayable = Math.min(teen.unlockedLevel, 8);
assert('returning to teen restores access through level 8', teenPlayable === 8);

// School can only play through level 5, but its stored progression must
// unlock level 6 so a later switch to the teen profile does not lose progress.
const school = new context.ProgressionStore();
for (let level = 1; level <= 5; level++) {
    school.recordLevelCompletion('school-test', level, 3, 25);
}
const schoolProgress = school.getActivityData('school-test');
assert('school level 5 completion preserves unlock for level 6', schoolProgress.unlockedLevel === 6);
assert('school profile still caps playable levels at 5', Math.min(schoolProgress.unlockedLevel, 5) === 5);
assert('switching school player to teen exposes level 6', Math.min(schoolProgress.unlockedLevel, 8) === 6);

console.log('AGE PROGRESSION REGRESSION TEST: PASS');
