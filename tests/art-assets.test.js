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

const art = window.FunWorld.art;
assert.equal(art.resolve('rocket'), 'fallback:rocket');
const rocket = art.picture('rocket', 'Rocket');
assert.match(rocket, /<svg/);
assert.doesNotMatch(rocket, /<img/);
assert.equal(art.resolve('plane'), 'fallback:plane');
assert.match(art.picture('plane', 'Plane'), /<svg/);
assert.equal(art.resolve('key'), 'objects/key');
assert.match(art.picture('key', 'Key'), /src="art\/objects\/key\.webp"/);
const translatedLion = art.renderChoice('lion', value => value === 'lion' ? 'أسد' : value);
assert.match(translatedLion, /alt="lion"/);
assert.doesNotMatch(translatedLion, /أسد/);
assert.equal(art.renderChoice('ordinary text', value => `translated:${value}`), 'translated:ordinary text');

const patternSymbols = ['🔴', '🟡', '🔵', '🟢', '🟣', '🟠', '⭐', '❤️'];
const renderedPattern = art.renderTextSequence(patternSymbols.join(' '));
assert.equal((renderedPattern.match(/<svg /g) || []).length, patternSymbols.length);
for (const symbol of patternSymbols) {
  assert.ok(renderedPattern.includes(`aria-label="${symbol}"`), `Missing artwork for ${symbol}`);
}
for (const color of ['#E8483F', '#FFD34D', '#2E86D6', '#62B85A', '#9B7BFF', '#FF9F43']) {
  assert.ok(renderedPattern.includes(`fill="${color}"`), `Missing distinct pattern color ${color}`);
}
assert.equal((renderedPattern.match(/<\/svg> /g) || []).length, patternSymbols.length - 1);

console.log('Art asset fallback and prompt sequence checks passed.');
