'use strict';

const assert = require('node:assert/strict');
const { completionVerified, invalidInputVerified } = require('../scripts/phase4-evidence');

const backgammonCompletion = {
  observed: true,
  terminalStatus: '🏆 White wins!',
  winner: 'w',
  state: {
    cur: 'backgammon',
    activeScreen: 'backgammon',
    text: '🏆 White wins!\n⚪ Off: 7/7\n⚫ Off: 6/7'
  }
};
const backgammonInput = {
  clicked: true,
  movesPlayed: 45,
  checkerCount: 7,
  whiteOff: 7,
  blackOff: 6,
  winner: 'w'
};

assert.equal(completionVerified('backgammon', backgammonCompletion, backgammonInput), true);
assert.equal(completionVerified('backgammon', {
  ...backgammonCompletion,
  terminalStatus: '🏆 Black wins!'
}, backgammonInput), false);
assert.equal(completionVerified('backgammon', backgammonCompletion, {
  ...backgammonInput,
  whiteOff: 6
}), false);
assert.equal(completionVerified('backgammon', {
  ...backgammonCompletion,
  state: { ...backgammonCompletion.state, text: 'White wins!' }
}, backgammonInput), false);
assert.equal(completionVerified('backgammon', backgammonCompletion, {
  ...backgammonInput,
  movesPlayed: 0
}), false);
assert.equal(completionVerified('cosmic-ttt', {
  observed: true,
  overlayTitle: 'Draw',
  overlayMessage: 'Excellent draw! Try again.',
  success: false
}, {}), false);
assert.equal(completionVerified('chess', {
  observed: true,
  overlayTitle: 'Victory',
  overlayMessage: 'You won!',
  success: true
}, {}), true);

const visibleWrongChoice = {
  clicked: true,
  selectedIndex: 0,
  expectedIndex: 2,
  after: {
    overlayVisible: false,
    controls: [
      { className: 'qopt wrong' },
      { className: 'qopt' },
      { className: 'qopt' }
    ]
  }
};
assert.equal(invalidInputVerified(visibleWrongChoice), true);
assert.equal(invalidInputVerified({
  ...visibleWrongChoice,
  after: { ...visibleWrongChoice.after, overlayVisible: true }
}), false);
assert.equal(invalidInputVerified({
  ...visibleWrongChoice,
  after: {
    ...visibleWrongChoice.after,
    controls: [{ className: 'qopt' }, { className: 'qopt' }, { className: 'qopt' }]
  }
}), false);

console.log('Phase 4 completion and rejection evidence: 10 assertions passed.');
