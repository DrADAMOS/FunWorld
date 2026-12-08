#!/usr/bin/env node
'use strict';
// Run: node tests/core-age.test.js — real age system/modules, DOM/timers stubbed.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
let checks = 0;
function check(value, message) { assert.ok(value, message); checks++; }
function equal(actual, expected, message) { assert.equal(actual, expected, message); checks++; }
function element(dataset = {}) {
    const classes = new Set();
    const children = new Map();
    return {
        dataset, style: {}, innerHTML: '', textContent: '', onclick: null,
        classList: { add: x => classes.add(x), remove: x => classes.delete(x), contains: x => classes.has(x) },
        closest() { return this; },
        querySelector(key) { if (!children.has(key)) children.set(key, element()); return children.get(key); },
        querySelectorAll() { return []; }, addEventListener() {}
    };
}
function harness(age) {
    const nodes = new Map(), timers = new Map(), activities = {}, victories = [], answers = [];
    let nextTimer = 0, seed = 9123;
    const node = key => { if (!nodes.has(key)) nodes.set(key, element()); return nodes.get(key); };
    const document = {
        readyState: 'loading', documentElement: element(), addEventListener() {},
        getElementById: id => id === 'fw-age-selector' ? null : node('#' + id),
        querySelector: key => node(key), querySelectorAll: () => []
    };
    const math = Object.create(Math);
    math.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const context = vm.createContext({
        console, document, Math: math, localStorage: { getItem: () => null, setItem() {} },
        CustomEvent: function(type, init) { this.type = type; this.detail = init.detail; },
        addEventListener() {}, dispatchEvent() {},
        setTimeout: fn => { const id = ++nextTimer; timers.set(id, fn); return id; },
        clearTimeout: id => timers.delete(id),
        FunWorld: {
            registry: { register(activity) { activities[activity.id] = activity; context.FunWorldAge.bindActivity(activity); } },
            sounds: { tap() {}, correct() {}, wrong() {} },
            art: { picture: (icon, label) => `<img alt="${label}" data-art="${icon}">` },
            ui: { recordAnswer: value => answers.push(value), showVictoryModal: (...args) => victories.push(args) }
        }
    });
    context.window = context;
    for (const file of ['funworld-age.js', ...['math', 'logic', 'memory', 'language', 'geography', 'time', 'strategy'].map(x => 'activities/' + x + '.js')]) {
        vm.runInContext(fs.readFileSync(path.join(root, 'app/src/main/assets', file), 'utf8'), context, { filename: file, timeout: 2000 });
    }
    context.FunWorldAge.setAge(age);
    function flush() {
        const pending = [...timers.entries()];
        for (const [id, fn] of pending) { if (timers.delete(id)) fn(); }
    }
    function start(id, level = 1) {
        const container = element();
        const activity = activities[id];
        activity.startLevel(level, container);
        equal(activity.currentLevel, level, id + ' keeps logical level');
        equal(activity.challengeLevel, context.FunWorldAge.challengeLevel(id, level), id + ' uses age tier');
        return { activity, container };
    }
    return { context, activities, answers, victories, node, start, flush, timers };
}
function reachable(maze) {
    const n = maze.gridSize, queue = [[0, 0]], seen = new Set(['0,0']);
    for (let i = 0; i < queue.length; i++) {
        const [r, c] = queue[i];
        if (r === n - 1 && c === n - 1) return true;
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nr = r + dr, nc = c + dc, key = nr + ',' + nc;
            if (nr >= 0 && nc >= 0 && nr < n && nc < n && maze.maze[nr][nc] === 0 && !seen.has(key)) {
                seen.add(key); queue.push([nr, nc]);
            }
        }
    }
    return false;
}
const samples = [];
for (const [age, profile, highest] of [[4, 'preschool', 3], [9, 'school', 5], [16, 'teen', 8]]) {
    const h = harness(age);
    for (const level of [1, highest]) {
        const tq = h.start('ten-quest', level).activity;
        const nb = h.start('num-builder', level).activity;
        const mem = h.start('memory-expedition', level).activity;
        const maze = h.start('maze-explorer', level).activity;
        const pt = h.start('pattern-detective', level).activity;
        const wc = h.start('word-crafter', level).activity;
        const geo = h.start('world-explorer', level).activity;
        const clk = h.start('clock-master', level).activity;
        const ai = h.start('cosmic-ttt', level).activity;
        check(tq.targetSum <= (profile === 'preschool' ? 10 : 5000), 'bounded arithmetic');
        equal(tq.gems.length, tq.totalCells, 'generated gems follow count');
        check(tq.gems.some((g, i) => tq.gems.some((o, j) => i !== j && g.value + o.value === tq.targetSum)), 'gem grid solvable');
        check(nb.sequence.length <= 10 && new Set(nb.sequence).size === nb.sequence.length, 'unique bounded number sequence');
        check(nb.sequence.every(n => n <= nb.ageDifficulty.mathMax && n <= nb.numberMax), 'numbers respect age cap');
        equal(mem.cards.length, mem.totalPairs * 2, 'card count matches pairs');
        check(mem.totalPairs <= (profile === 'preschool' ? 5 : profile === 'school' ? 10 : 12), 'memory cap');
        const icons = new Set(mem.cards.map(c => c.icon));
        check([...icons].every(icon => mem.cards.filter(c => c.icon === icon).length === 2), 'exact pairs');
        check(maze.gridSize <= 9 && maze.gridSize % 2 === 1 && reachable(maze), 'bounded reachable maze');
        equal(new Set(pt.options).size, pt.options.length, 'unique pattern options');
        equal(pt.options.filter(x => x === pt.answer).length, 1, 'one correct pattern option');
        if (pt.patternType === 'alternating-symbols') equal(pt.answer, pt.sequence[0], 'ABAB? must answer A, not B');
        if (pt.patternType === 'repeating-symbols') equal(pt.answer, pt.sequence[2], 'ABBAB? must answer B');
        if (!pt.patternType.includes('symbols')) {
            const visible = pt.sequence.slice(0, -1).map(Number), step = pt.challengeLevel - 1;
            const i = visible.length;
            const delta = pt.patternType === 'growing-steps' ? step + (i - 1) * 2 : pt.patternType === 'alternating-steps' ? step * (i % 2 === 1 ? 1 : 2) : step;
            equal(Number(pt.answer), visible.at(-1) + delta, 'numeric next term');
        }
        check(wc.currentWord.word.length >= wc.minWordLength && wc.currentWord.word.length <= wc.maxWordLength, 'age-scaled word length');
        equal(wc.letterOptions.length, wc.currentWord.word.length + wc.distractorCount, 'word options include distractors');
        check(wc.wordPool.every(w => w.word.length >= wc.minWordLength && w.word.length <= wc.maxWordLength), 'all word-pool lengths valid');
        equal(new Set(geo.options.map(o => o.id)).size, geo.options.length, 'unique geo options');
        equal(geo.options.filter(o => o.id === geo.targetItem.id).length, 1, 'one correct geography choice');
        check(geo.options.length <= 6 && geo.requiredScore <= 10, 'bounded geography');
        check(geo.questionPool.every(q => q.pool.some(a => a.id === q.answer.id)), 'all geography questions answerable');
        equal(clk.minuteStep, profile === 'preschool' ? 30 : profile === 'school' ? 5 : 1, 'clock minute precision');
        equal(clk.targetMinute % clk.minuteStep, 0, 'clock target reachable');
        if (clk.elapsedMinutes) equal(((clk.departureHour % 12) * 60 + clk.departureMinute + clk.elapsedMinutes) % 720, (clk.targetHour % 12) * 60 + clk.targetMinute, 'elapsed-time arithmetic');
        check(ai.gridSize <= 4 && ai.aiDepth <= 5, 'bounded strategy configuration');
        const oldBoard = [...ai.board]; ai.aiTurn();
        equal(ai.board.filter(Boolean).length, 1, 'AI makes one legal move');
        check(ai.aiNodes <= 6000 && oldBoard.every((v, i) => v === '' || ai.board[i] === v), 'bounded AI nodes and no search mutation');
        samples.push({ profile, level, tier: tq.challengeLevel, target: tq.targetSum, numbers: nb.sequence.length, numberMax: nb.numberMax, pairs: mem.totalPairs, maze: maze.gridSize, pattern: pt.patternType, word: wc.currentWord.word, runes: wc.letterOptions.length, geoPool: geo.questionPool.length, geoOptions: geo.options.length, minuteStep: clk.minuteStep, elapsed: clk.elapsedMinutes, aiDepth: ai.aiDepth, aiNodes: ai.aiNodes });
    }
    // Direct correct-answer taps cannot count one question twice.
    for (const [id, selector, data] of [['world-explorer', '#geo-map', 'id'], ['alphabet-safari', '.alf-opts', 'letter']]) {
        const { activity: a, container } = h.start(id, highest);
        const value = data === 'id' ? a.targetItem.id : a.currentQuestion.item[0];
        const tile = element({ [data]: value }), event = { target: tile };
        const before = h.answers.length;
        container.querySelector(selector).onclick(event); container.querySelector(selector).onclick(event);
        equal(a.score, 1, id + ' repeated answer tap guarded');
        equal(h.answers.length, before + 1, id + ' accuracy guarded');
        a.stop();
    }
    // Complete representative games and assert victory receives logical level.
    const { activity: pt, container: pc } = h.start('pattern-detective', highest);
    const correct = element({ val: pt.answer });
    pc.querySelector('.pt-opts').onclick({ target: correct });
    pc.querySelector('.pt-opts').onclick({ target: correct }); h.flush();
    equal(h.victories.at(-1)[1], highest, 'pattern victory logical level');
    const { activity: wc } = h.start('word-crafter', highest);
    for (const char of wc.currentWord.word) wc.handleRuneClick(element({ char }));
    h.flush(); equal(h.victories.at(-1)[1], highest, 'word victory logical level');
    const { activity: clk } = h.start('clock-master', highest);
    clk.currentHour = clk.targetHour; clk.currentMinute = clk.targetMinute;
    h.node('#clk-check-btn').onclick(); h.flush();
    equal(h.victories.at(-1)[1], highest, 'clock victory logical level');
    const { activity: nb } = h.start('num-builder', highest);
    for (const val of nb.sequence) nb.handleChipClick(element({ val: String(val) }));
    h.flush(); equal(h.victories.at(-1)[1], highest, 'number victory logical level');
    const { activity: tq } = h.start('ten-quest', highest);
    tq.score = tq.requiredMatches - 1;
    const first = tq.gems[0], second = tq.gems.find(g => g.id !== first.id && g.value + first.value === tq.targetSum);
    tq.handleGemClick(element({ id: String(first.id) })); tq.handleGemClick(element({ id: String(second.id) }));
    h.flush(); equal(h.victories.at(-1)[1], highest, 'gem victory logical level');
    const { activity: mem } = h.start('memory-expedition', highest);
    for (const icon of new Set(mem.cards.map(c => c.icon))) {
        for (const card of mem.cards.filter(c => c.icon === icon)) mem.flipCard(card.id, element());
    }
    h.flush(); equal(h.victories.at(-1)[1], highest, 'memory victory logical level');
    const { activity: geo, container: gc } = h.start('world-explorer', highest);
    const seenPrompts = new Set();
    for (let round = 0; round < geo.requiredScore; round++) {
        check(!seenPrompts.has(geo.currentQuestion.prompt), 'no repeated geography question in deck');
        seenPrompts.add(geo.currentQuestion.prompt);
        const event = { target: element({ id: geo.targetItem.id }) };
        gc.querySelector('#geo-map').onclick(event); gc.querySelector('#geo-map').onclick(event); h.flush();
        equal(geo.score, round + 1, 'one geography point per round');
    }
    equal(h.victories.at(-1)[1], highest, 'geography victory logical level');
}
equal(samples[0].target, 5, 'preschool level-one target');
equal(samples[2].target, 20, 'school level-one target');
equal(samples[4].target, 100, 'teen level-one target');
equal(samples[0].pairs, 3, 'preschool level-one pairs');
equal(samples[2].pairs, 4, 'school level-one pairs');
equal(samples[4].pairs, 6, 'teen level-one pairs');
equal(samples[0].maze, 3, 'preschool level-one maze');
equal(samples[2].maze, 5, 'school level-one maze');
equal(samples[4].maze, 7, 'teen level-one maze');
check(samples[4].aiDepth > samples[2].aiDepth && samples[2].aiDepth > samples[0].aiDepth, 'age changes actual AI depth');
check(samples[1].runes > samples[0].runes, 'preschool word progression changes length');
check(samples[5].target > samples[4].target && samples[5].maze > samples[4].maze && samples[5].runes > samples[4].runes, 'teen high tier actually harder');
// Repeated RNG values must not hang unique-number generation.
const deterministic = harness(16);
deterministic.context.Math.random = () => 0;
const bounded = deterministic.start('num-builder', 8).activity;
equal(new Set(bounded.sequence).size, bounded.sequence.length, 'bounded duplicate RNG fallback');
console.table(samples);
console.log(`PASS: ${checks} core-age assertions; no browser or external dependencies.`);
