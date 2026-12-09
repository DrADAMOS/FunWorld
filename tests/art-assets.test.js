'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const document = {
  documentElement: { classList: { add() {} } }
};
const window = { FunWorld: {} };
const FunWorld = window.FunWorld;
const context = vm.createContext({ window, FunWorld, document, console });

const source = fs.readFileSync('app/src/main/assets/funworld-art.js', 'utf8');
vm.runInContext(source, context);

const cat = window.FunWorld.art.picture('cat', 'Cat');
assert.match(cat, /<svg/);
assert.doesNotMatch(cat, /<img/);
assert.doesNotMatch(cat, /art\/animals\/cat\.webp/);

const apple = window.FunWorld.art.picture('apple', 'Apple');
assert.match(apple, /<img/);
assert.match(apple, /art\/fruits\/apple\.webp/);

console.log('Art asset fallback: 4 assertions passed.');
