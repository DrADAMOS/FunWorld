'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const values = new Map();
const localStorage = { getItem: key => values.get(key) || null, setItem: (key, value) => values.set(key, String(value)) };
const context = vm.createContext({ localStorage, console, window: {},
  document: { readyState:'loading', documentElement:{dataset:{}}, addEventListener(){}, getElementById(){return null;},querySelector(){return null;},querySelectorAll(){return [];} },
  CustomEvent: class { constructor(type, options){this.type=type;this.detail=options.detail;} }
});
context.window.addEventListener = () => {};
context.window.dispatchEvent = () => {};
vm.runInContext(fs.readFileSync('app/src/main/assets/funworld-age.js','utf8'), context);
const engine = fs.readFileSync('app/src/main/assets/funworld-engine.js','utf8');
const a = engine.indexOf('    class ProgressionStore {');
const b = engine.indexOf('    const progression = new ProgressionStore();', a);
assert.ok(a >= 0 && b > a, 'production store boundaries');
vm.runInContext('const STORAGE_KEY="funworld_progression_v1";\n'+engine.slice(a,b)+'\nthis.Store=ProgressionStore;', context);
const age = context.window.FunWorldAge;
const store = new context.Store();
age.setAge(14);
for(let level=1;level<=8;level++) store.recordLevelCompletion('memory-expedition',level,3);
assert.equal(store.getActivityData('memory-expedition').unlockedLevel,8);
const completed = JSON.stringify(store.getActivityData('memory-expedition'));
age.setAge(4);
assert.equal(age.maxLevels('memory-expedition',8),3);
store.recordLevelCompletion('memory-expedition',1,3);
assert.equal(JSON.stringify(store.getActivityData('memory-expedition')),completed);
age.setAge(14);
assert.equal(store.getActivityData('memory-expedition').unlockedLevel,8);
store.recordLevelCompletion('match',1,1);
localStorage.setItem('funworld_progress',JSON.stringify({match:2,matchDone:[1]}));
const reloaded = new context.Store();
assert.equal(reloaded.getActivityData('match').stars[0],1,'legacy completion cannot fabricate three stars');
const starsBefore = reloaded.state.stars, coinsBefore = reloaded.state.coins;
reloaded.recordLevelCompletion('match',1,3);
assert.equal(reloaded.state.stars,starsBefore+2);
assert.equal(reloaded.state.coins,coinsBefore+10);
console.log('Progression across ages and reload: PASS');
