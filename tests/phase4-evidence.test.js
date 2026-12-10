'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { completionVerified, invalidInputVerified } = require('../scripts/phase4-evidence');
const {
  parseArgs,
  validatePhase4,
  isPathWithinRoot,
  PNG_SIGNATURE,
  REQUIRED_SCREENSHOTS
} = require('../scripts/validate-phase4');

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

assert.deepEqual(parseArgs([]), { mode: 'local' });
assert.deepEqual(parseArgs(['--ci']), { mode: 'ci' });
assert.deepEqual(parseArgs(['--mode=ci']), { mode: 'ci' });
assert.deepEqual(parseArgs(['--local']), { mode: 'local' });
assert.deepEqual(parseArgs(['--mode=local']), { mode: 'local' });
assert.throws(() => parseArgs(['--ci', '--local']), /Conflicting validation mode/);
assert.throws(() => parseArgs(['--bogus']), /Unknown validate-phase4 argument/);

// Cross-platform path containment (Windows & Linux, including filesystem roots).
assert.equal(isPathWithinRoot('D:\\Android\\Projects\\FunWorld', 'artifacts\\phase4\\a\\01.png', path.win32), true);
assert.equal(isPathWithinRoot('D:\\', 'D:\\artifacts\\phase4\\a\\01.png', path.win32), true);
assert.equal(isPathWithinRoot('D:\\Android\\Projects\\FunWorld', '..hidden.png', path.win32), true);
assert.equal(isPathWithinRoot('D:\\Android\\Projects\\FunWorld', 'D:\\Android\\Projects\\FunWorld', path.win32), false);
assert.equal(isPathWithinRoot('D:\\', 'D:\\', path.win32), false);
assert.equal(isPathWithinRoot('D:\\Android\\Projects\\FunWorld', 'D:\\Android\\Projects\\outside.png', path.win32), false);
assert.equal(isPathWithinRoot('D:\\Android\\Projects\\FunWorld', 'D:\\Android\\Projects\\FunWorld-other\\01.png', path.win32), false);
assert.equal(isPathWithinRoot('D:\\Android\\Projects\\FunWorld', 'C:\\outside\\01.png', path.win32), false);
assert.equal(isPathWithinRoot('D:\\', 'C:\\outside\\01.png', path.win32), false);

assert.equal(isPathWithinRoot('/home/runner/FunWorld', 'artifacts/phase4/a/01.png', path.posix), true);
assert.equal(isPathWithinRoot('/', '/artifacts/phase4/a/01.png', path.posix), true);
assert.equal(isPathWithinRoot('/home/runner/FunWorld', '..hidden.png', path.posix), true);
assert.equal(isPathWithinRoot('/home/runner/FunWorld', '/home/runner/FunWorld', path.posix), false);
assert.equal(isPathWithinRoot('/', '/', path.posix), false);
assert.equal(isPathWithinRoot('/home/runner/FunWorld', '/etc/passwd', path.posix), false);
assert.equal(isPathWithinRoot('/home/runner/FunWorld', '../outside.png', path.posix), false);
assert.equal(isPathWithinRoot('/home/runner/FunWorld', '/home/runner/FunWorld-other/01.png', path.posix), false);

const tmpRoot = fs.mkdtempSync(path.join(__dirname, '.tmp-validate-phase4-'));
const tmpOutside = fs.mkdtempSync(path.join(__dirname, '.tmp-outside-evidence-'));
let symlinkTested = false;
try {
  const docsDir = path.join(tmpRoot, 'docs');
  const artifactsDir = path.join(tmpRoot, 'artifacts');
  fs.mkdirSync(docsDir, { recursive: true });
  fs.mkdirSync(artifactsDir, { recursive: true });

  const runRelDir = 'artifacts/phase4/activity-01/run-2026-12-10T00-00-00-000Z';
  const evidencePaths = REQUIRED_SCREENSHOTS.map(name => `${runRelDir}/${name}`);

  const buildPassRecord = (overrides = {}) => ({
    id: 'activity-01',
    previousStatus: 'NOT TESTED',
    status: 'PASS',
    device: 'TECNO KM7',
    androidVersion: '15',
    testedAt: '2026-12-10T00:00:00.000Z',
    launch: { verified: true },
    interactions: [
      { type: 'invalid', result: visibleWrongChoice },
      { type: 'valid', result: { clicked: true } }
    ],
    completion: { observed: true, overlayTitle: 'Great', overlayMessage: 'Done' },
    restart: { overlayClosed: true, sameActivity: true, resetVerified: true },
    backNavigation: { returnedHome: true },
    evidence: evidencePaths,
    ...overrides
  });

  const writeFixture = (records, checklistOverrides = {}) => {
    const rows = records.map(r => {
      const status = checklistOverrides[r.id]?.status || r.status;
      const prev = checklistOverrides[r.id]?.previousStatus || r.previousStatus;
      return `| ${r.id} | Activity ${r.id} | ${prev} | ${status} | PASS | PASS | PASS | PASS | PASS | PASS | ${runRelDir} |`;
    });
    fs.writeFileSync(
      path.join(docsDir, 'phase4-game-checklist.md'),
      `| ID | Activity | Previous Status | Phase 4 Status | Launch | Gameplay | Correctness | Completion | Restart | Back | Evidence |\n|---|---|---|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`
    );
    fs.writeFileSync(path.join(artifactsDir, 'phase4-results.json'), JSON.stringify(records));
  };

  const baseRecords = Array.from({ length: 69 }, (_, idx) => {
    const id = `activity-${String(idx + 1).padStart(2, '0')}`;
    return idx === 0
      ? buildPassRecord({ id })
      : { id, previousStatus: 'NOT TESTED', status: 'NOT TESTED' };
  });

  writeFixture(baseRecords);

  const ciSummary = validatePhase4({ mode: 'ci', root: tmpRoot });
  assert.equal(ciSummary.mode, 'ci');
  assert.equal(ciSummary.total, 69);
  assert.equal(ciSummary.counts.PASS, 1);

  assert.throws(
    () => validatePhase4({ mode: 'local', root: tmpRoot }),
    /activity-01 local evidence check failed:.*\(missing\)/
  );

  // CI mode must still reject incomplete metadata or invalid evidence references.
  writeFixture([
    buildPassRecord({ evidence: evidencePaths.slice(0, 6) }),
    ...baseRecords.slice(1)
  ]);
  assert.throws(
    () => validatePhase4({ mode: 'ci', root: tmpRoot }),
    /PASS record activity-01 lacks mandatory execution evidence/
  );

  writeFixture([
    buildPassRecord({ evidence: [...evidencePaths.slice(0, 6), '../07-after-back.png'] }),
    ...baseRecords.slice(1)
  ]);
  assert.throws(
    () => validatePhase4({ mode: 'ci', root: tmpRoot }),
    /PASS record activity-01 lacks mandatory execution evidence/
  );

  writeFixture([
    buildPassRecord({ previousStatus: 'FAIL', postFixRetest: false }),
    ...baseRecords.slice(1)
  ]);
  assert.throws(
    () => validatePhase4({ mode: 'ci', root: tmpRoot }),
    /Historical FAIL activity-01 cannot become PASS without an explicit post-fix test/
  );

  writeFixture(baseRecords, { 'activity-01': { status: 'NOT TESTED' } });
  assert.throws(
    () => validatePhase4({ mode: 'ci', root: tmpRoot }),
    /Status mismatch for activity-01/
  );

  // Local mode passes once all 7 real PNG files (and optional JSON) exist, and rejects empty or corrupt PNGs.
  const evidenceWithJson = [...evidencePaths, `${runRelDir}/run.json`];
  writeFixture([
    buildPassRecord({ evidence: evidenceWithJson }),
    ...baseRecords.slice(1)
  ]);
  fs.mkdirSync(path.join(tmpRoot, runRelDir), { recursive: true });
  const validPngBytes = Buffer.concat([PNG_SIGNATURE, Buffer.from('IHDR')]);
  for (const rel of evidencePaths) {
    fs.writeFileSync(path.join(tmpRoot, rel), validPngBytes);
  }
  fs.writeFileSync(path.join(tmpRoot, `${runRelDir}/run.json`), Buffer.from('{}'));
  const localSummary = validatePhase4({ mode: 'local', root: tmpRoot });
  assert.equal(localSummary.mode, 'local');
  assert.equal(localSummary.counts.PASS, 1);

  fs.writeFileSync(path.join(tmpRoot, evidencePaths[0]), Buffer.from('NOT_A_PNG_FILE'));
  assert.throws(
    () => validatePhase4({ mode: 'local', root: tmpRoot }),
    /activity-01 local evidence check failed:.*\(invalid PNG signature\)/
  );

  fs.writeFileSync(path.join(tmpRoot, evidencePaths[0]), Buffer.from('PNG'));
  assert.throws(
    () => validatePhase4({ mode: 'local', root: tmpRoot }),
    /activity-01 local evidence check failed:.*\(invalid PNG signature\)/
  );

  fs.writeFileSync(path.join(tmpRoot, evidencePaths[0]), Buffer.alloc(0));
  assert.throws(
    () => validatePhase4({ mode: 'local', root: tmpRoot }),
    /activity-01 local evidence check failed:.*\(not a non-empty file\)/
  );

  // Symlink escape check: symlink inside workspace pointing outside workspace root must be rejected.
  const outsideDir = path.join(tmpOutside, 'escaped-run');
  fs.mkdirSync(outsideDir, { recursive: true });
  for (const name of REQUIRED_SCREENSHOTS) {
    fs.writeFileSync(path.join(outsideDir, name), validPngBytes);
  }
  fs.writeFileSync(path.join(outsideDir, 'run.json'), Buffer.from('{}'));

  const targetLinkFile = path.join(tmpRoot, evidencePaths[0]);
  fs.rmSync(targetLinkFile, { force: true });
  let symlinkCreated = false;
  try {
    fs.symlinkSync(path.join(outsideDir, REQUIRED_SCREENSHOTS[0]), targetLinkFile, 'file');
    symlinkCreated = true;
  } catch (err) {
    if (err && (err.code === 'EPERM' || err.code === 'EACCES' || err.code === 'ENOTSUP')) {
      console.log(`SKIP: symlink escape test skipped (${err.code}: symbolic links not permitted in this environment).`);
    } else {
      throw err;
    }
  }

  if (symlinkCreated) {
    assert.throws(
      () => validatePhase4({ mode: 'local', root: tmpRoot }),
      /activity-01 local evidence check failed:.*\(symlink escapes workspace root\)/
    );

    const runAbsDir = path.join(tmpRoot, runRelDir);
    fs.rmSync(runAbsDir, { recursive: true, force: true });
    fs.symlinkSync(outsideDir, runAbsDir, 'dir');
    assert.throws(
      () => validatePhase4({ mode: 'local', root: tmpRoot }),
      /activity-01 local evidence check failed:.*\(symlink escapes workspace root\)/
    );
    symlinkTested = true;
  }
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
  fs.rmSync(tmpOutside, { recursive: true, force: true });
}

if (symlinkTested) {
  console.log('Phase 4 completion, rejection, validator mode, and symlink containment assertions passed.');
} else {
  console.log('Phase 4 completion, rejection, and validator mode assertions passed (symlink containment test SKIPPED).');
}
