'use strict';
// Run with: node --test tests/classic-age.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..', 'app/src/main/assets');

function harness(file, expose = '') {
  const storage = new Map(), listeners = {}, ids = new Map();
  let ctx;
  class Element {
    constructor() { this.children = []; this.dataset = {}; this.style = {}; this.parts = new Map(); this.className = ''; this.classList = { add() {}, remove() {}, toggle() {}, contains() { return false; } }; }
    set innerHTML(s) { this.html = s; this.children = []; }
    get innerHTML() { return this.html || ''; }
    appendChild(el) { this.children.push(el); if (el.id) ids.set(el.id, el); return el; }
    addEventListener() {}
    querySelector(sel) {
      if (sel.startsWith('[data-game-id=')) { const id = sel.match(/"([^"]+)"/)[1]; return this.children.find(c => c.dataset.gameId === id) || null; }
      if (!this.parts.has(sel)) this.parts.set(sel, new Element());
      return this.parts.get(sel);
    }
    querySelectorAll() { return []; }
    getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 100 }; }
    remove() {}
  }
  const main = new Element(), menu = new Element();
  for (const id of ['againBtn', 'hudTitle']) ids.set(id, new Element());
  const document = { readyState: 'loading', head: new Element(), body: new Element(), documentElement: new Element(),
    createElement: () => new Element(), getElementById: id => ids.get(id) || null,
    querySelector: sel => sel === 'main' ? main : sel === '.menu' ? menu : sel === '.screen.active' ? ids.get(ctx.cur) || null : null,
    querySelectorAll: () => [], addEventListener: (name, fn) => { (listeners[name] ||= []).push(fn); } };
  const sandbox = { document, console, location: { search: '' }, cur: 'home', hudTitle: ids.get('hudTitle'),
    localStorage: { getItem: key => storage.get(key) || null, setItem: (key, val) => storage.set(key, val) },
    setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
    addEventListener: (name, fn) => { (listeners[name] ||= []).push(fn); },
    $: id => ids.get(id), shuffle: a => a, rnd: a => a[0],
    sPop() {}, sGood() {}, sBad() {}, say() {}, beep() {}, burst() {}, CHARS: [],
    FunWorld: { ui: {}, art: { picture: x => x } }, go: id => { sandbox.cur = id; },
  };
  sandbox.window = sandbox;
  ctx = vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, 'funworld-age.js'), 'utf8'), ctx);
  // Keep real authoritative rules/difficulty, suppress selector DOM unrelated to these tests.
  ctx.FunWorldAge.renderActivityInfo = () => {};
  ctx.FunWorldAge.refreshCatalog = () => {};
  function age(id) { ctx.localStorage.setItem('funworld_age_profile_v1', JSON.stringify({ age: id === 'preschool' ? 4 : id === 'school' ? 9 : 14 }));
    const source = fs.readFileSync(path.join(root, 'funworld-age.js'), 'utf8'); vm.runInContext(source, ctx);
    ctx.FunWorldAge.renderActivityInfo = () => {}; ctx.FunWorldAge.refreshCatalog = () => {};
  }
  let source = fs.readFileSync(path.join(root, file), 'utf8');
  if (expose) { const idx = source.lastIndexOf('})();'); source = source.slice(0, idx) + expose + '\n' + source.slice(idx); }
  vm.runInContext(source, ctx);
  return { ctx, storage, menu, ids, age, fire: name => (listeners[name] || []).forEach(fn => fn()), Element };
}

const gameExpose = 'window.__classic = { sudokuGame, chessGame, createSudokuEngine, createChessEngine, initGames2 };';
test('Sudoku content windows and highwater remain separate from challenge tiers', () => {
  const h = harness('games2.js', gameExpose), g = h.ctx.__classic.sudokuGame;
  g.el = new h.Element(); g.renderUI = () => {}; g.startTimer = () => {};
  for (const [profile, min, max, size] of [['preschool', 1, 3, 4], ['school', 1, 5, 6], ['teen', 6, 8, 9]]) {
    g.stop(); h.age(profile);
    h.storage.set('funworld_p3_sudoku', JSON.stringify({ ...g.pData, u: 8, d: [] }));
    g.lv = max; g.start();
    assert.equal(g.getN(), size);
    assert.equal(g.el.querySelector('.levelbar').children.length, max - min + 1);
    assert.equal(g.pData.u, 8);
    assert.equal(g.el.querySelector('.levelbar').children[0].disabled, undefined);
  }
});

test('legacy higher Sudoku save survives preschool and restores its exact board', () => {
  const h = harness('games2.js', gameExpose), g = h.ctx.__classic.sudokuGame;
  const solution = Array.from({ length: 81 }, (_, i) => (Math.floor(i / 9) * 3 + Math.floor(i / 27) + i % 9) % 9 + 1);
  const board = [...solution]; board[0] = 0;
  h.storage.set('funworld_p3_sudoku', JSON.stringify({ u: 8, d: [], savedPuzzle: { lv: 7, boardState: board, solutionState: solution, givenState: board.map(Boolean), notesState: board.map(() => []), seconds: 37, hintsLeft: 2 } }));
  g.el = new h.Element(); g.renderUI = () => {}; g.startTimer = () => {};
  h.age('preschool'); g.start(true); assert.equal(g.lv, 3);
  assert.ok(g.pData.savedPuzzles.teen[7]);
  h.age('teen'); g.start(true); assert.equal(g.lv, 7);
  assert.deepEqual(Array.from(g.boardState), board); assert.equal(g.seconds, 37);
  g.stop(); g.lv = 8; g.start();
  assert.deepEqual(Array.from(g.pData.savedPuzzles.teen[7].boardState), board);
  assert.equal(g.pData.savedPuzzles.teen[7].boardState.length, 81);
});

test('school chess uses legal learning/mini positions; teen uses bounded full-board AI', () => {
  const h = harness('games2.js', gameExpose), g = h.ctx.__classic.chessGame;
  g.el = new h.Element(); g.renderUI = () => {}; g.updateStatus = () => {};
  h.age('school'); g.lv = 1; g.start(); assert.equal(g.board.length, 5);
  assert.equal(g.board.flat().filter(Boolean).length, 8);
  assert.ok(g.engine.getLegalMoves(g.board, 'w', { castling: g.castling, enPassant: null }).length > 0);
  const saved = JSON.stringify(g.board); g.stop();
  h.age('teen'); g.start(true); assert.equal(g.lv, 7); assert.equal(g.board.length, 8);
  assert.ok(g.getAiDepth() <= 3); g.stop();
  h.age('school'); g.start(true); assert.equal(JSON.stringify(g.board), saved);
});

test('classic wrapper rejects preschool chess before calling any game start', () => {
  const h = harness('games2.js', gameExpose); h.ctx.__classic.initGames2(); h.age('preschool');
  let starts = 0; h.ctx.__classic.chessGame.start = () => { starts++; };
  h.ctx.go('chess'); assert.equal(h.ctx.cur, 'home'); assert.equal(starts, 0);
  assert.ok(h.menu.children.every(card => card.dataset.gameId));
});

test('legacy generation changes actual ranges, options, patterns, and memory span', () => {
  const h = harness('more.js', 'window.__more = { gens, challenge, GAMES };');
  h.age('preschool'); const p = h.ctx.__more.challenge('count', 3), q = h.ctx.__more.gens.count(3);
  assert.equal(q.d.length + 1, 3); assert.ok(Number(q.a) <= 6);
  h.age('teen'); const t = h.ctx.__more.challenge('count', 6), tq = h.ctx.__more.gens.count(6);
  assert.equal(tq.d.length + 1, 6); assert.ok(Number(tq.a) > 6);
  assert.ok(t.mathMax > p.mathMax); assert.ok(t.memorySpan > p.memorySpan);
  assert.notEqual(h.ctx.__more.gens.pattern(6).q, q.q);
  assert.ok(h.menu.children.every(card => card.dataset.gameId));
});

test('backgammon profile boards have seven versus fifteen checkers and survive switching', () => {
  const h = harness('backgammon.js'), bg = h.ctx.FunWorldBackgammon;
  h.age('school'); bg.start(); assert.equal(bg.state.checkerCount, 7);
  assert.equal(bg.state.points.flat().filter(c => c === 'w').length, 7);
  bg.state.turn = 'b'; bg.stop();
  h.age('teen'); bg.start(); assert.equal(bg.state.checkerCount, 15);
  assert.equal(bg.state.points.flat().filter(c => c === 'w').length, 15);
  h.age('school'); bg.start(); assert.equal(bg.state.turn, 'b');
});

test('backgammon overshoot bears off the furthest checker in either direction', () => {
  const h = harness('backgammon.js'), bg = h.ctx.FunWorldBackgammon; h.age('school'); bg.start();
  bg.state.points = Array.from({ length: 24 }, () => []); bg.state.points[18] = ['w']; bg.state.points[23] = ['w']; bg.state.dice = [6];
  assert.ok(bg.legalDestinations(18).some(x => x.to === null)); assert.ok(!bg.legalDestinations(23).some(x => x.to === null));
  bg.state.points = Array.from({ length: 24 }, () => []); bg.state.points[0] = ['b']; bg.state.points[5] = ['b']; bg.state.turn = 'b'; bg.state.dice = [6];
  assert.ok(bg.legalDestinations(5).some(x => x.to === null)); assert.ok(!bg.legalDestinations(0).some(x => x.to === null));
});

test('backgammon blocked follow-up changes turn once; winning seven does not change turn', () => {
  const h = harness('backgammon.js'), bg = h.ctx.FunWorldBackgammon; h.age('school'); bg.start();
  bg.state.points = Array.from({ length: 24 }, () => []); bg.state.points[10] = ['w']; bg.state.points[12] = ['b', 'b']; bg.state.turn = 'w'; bg.state.dice = [1, 1];
  bg.move(10, 11, 1); assert.equal(bg.state.turn, 'b'); assert.equal(bg.state.dice.length, 0);
  bg.state.points = Array.from({ length: 24 }, () => []); bg.state.points[23] = ['w']; bg.state.turn = 'w'; bg.state.off.w = 6; bg.state.dice = [1];
  bg.move(23, null, 1); assert.equal(bg.state.off.w, 7); assert.equal(bg.state.turn, 'w'); assert.equal(bg.state.dice.length, 0);
});
