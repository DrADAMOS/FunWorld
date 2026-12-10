'use strict';

const competitiveActivities = new Set([
  'cosmic-ttt', 'fw_royal_checkers', 'fw_connect_four', 'chess', 'backgammon'
]);

function invalidInputVerified(invalid) {
  const optionControls = Array.isArray(invalid?.after?.controls)
    ? invalid.after.controls.filter(control => control.className?.split(/\s+/).includes('qopt'))
    : [];
  const selectedControl = optionControls[invalid?.selectedIndex];
  const visibleRejection = invalid?.clicked === true &&
    Number.isInteger(invalid.selectedIndex) &&
    Number.isInteger(invalid.expectedIndex) &&
    invalid.selectedIndex !== invalid.expectedIndex &&
    invalid.after?.overlayVisible === false &&
    selectedControl?.className?.split(/\s+/).includes('wrong') === true;

  return !!(invalid && (
    (invalid.clicked === true && invalid.rejected === true &&
      invalid.selected !== undefined && invalid.selected !== null &&
      String(invalid.selected) !== String(invalid.expected)) ||
    (invalid.clicked === true && invalid.iconsDifferent === true &&
      invalid.recovered === true) ||
    (invalid.clicked === true && Number.isInteger(invalid.selectedIndex) &&
      Number.isInteger(invalid.expectedDifferentIndex) &&
      invalid.selectedIndex !== invalid.expectedDifferentIndex &&
      invalid.rejected === true) ||
    (invalid.clicked === true && invalid.firstChoice !== invalid.expectedFirst &&
      invalid.resetObserved === true) ||
    (invalid.clicked === true && Number.isInteger(invalid.selectedIndex) &&
      Number.isInteger(invalid.expectedIndex) &&
      invalid.selectedIndex !== invalid.expectedIndex &&
      invalid.rejected === true) ||
    (invalid.clicked === true && invalid.wrong !== null &&
      invalid.wrong !== invalid.correct &&
      invalid.rejected === true) ||
    visibleRejection
  ));
}

function backgammonCompletionVerified(completion, validInput) {
  const winner = completion?.winner;
  if (winner !== 'w' && winner !== 'b') return false;

  const checkerCount = validInput?.checkerCount;
  if (!Number.isInteger(checkerCount) || checkerCount < 1) return false;

  const winnerOff = winner === 'w' ? validInput.whiteOff : validInput.blackOff;
  const opponentOff = winner === 'w' ? validInput.blackOff : validInput.whiteOff;
  const statusPattern = winner === 'w' ? /White wins!|الأبيض فاز!/ : /Black wins!|الأسود فاز!/;
  const stateText = String(completion.state?.text || '');
  const offMarker = winner === 'w' ? '⚪' : '⚫';
  const offPattern = new RegExp(`${offMarker}\\s*(?:Off|خارج):\\s*${checkerCount}/${checkerCount}`);

  return completion.observed === true &&
    completion.state?.cur === 'backgammon' &&
    completion.state?.activeScreen === 'backgammon' &&
    statusPattern.test(completion.terminalStatus || '') &&
    statusPattern.test(stateText) &&
    offPattern.test(stateText) &&
    validInput.clicked === true &&
    Number.isInteger(validInput.movesPlayed) &&
    validInput.movesPlayed > 0 &&
    validInput.winner === winner &&
    winnerOff === checkerCount &&
    Number.isInteger(opponentOff) &&
    opponentOff < checkerCount;
}

function completionVerified(id, completion, validInput) {
  if (id === 'backgammon') return backgammonCompletionVerified(completion, validInput);
  return !!(completion?.observed === true &&
    completion.overlayTitle &&
    completion.overlayMessage &&
    (!competitiveActivities.has(id) || completion.success === true));
}

module.exports = { completionVerified, invalidInputVerified };
