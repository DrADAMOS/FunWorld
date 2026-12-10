'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { completionVerified, invalidInputVerified } = require('./phase4-evidence');

const ROOT = path.resolve(__dirname, '..');
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const REQUIRED_SCREENSHOTS = [
  '01-launch.png',
  '02-before-interaction.png',
  '03-after-invalid.png',
  '04-after-valid-input.png',
  '05-completion.png',
  '06-after-restart.png',
  '07-after-back.png'
];

function parseArgs(argv) {
  let mode = null;
  for (const arg of argv) {
    let nextMode = null;
    if (arg === '--ci' || arg === '--mode=ci') nextMode = 'ci';
    else if (arg === '--local' || arg === '--mode=local') nextMode = 'local';
    else throw new Error(`Unknown validate-phase4 argument: ${arg}`);

    if (mode && mode !== nextMode) {
      throw new Error(`Conflicting validation mode flags: --${mode} and --${nextMode}`);
    }
    mode = nextMode;
  }
  return { mode: mode || 'local' };
}

function isValidEvidencePath(activityId, file) {
  if (typeof file !== 'string' || file.length === 0 || file.includes('\\')) return false;
  const normalized = path.posix.normalize(file);
  if (normalized !== file || normalized.startsWith('..') || path.posix.isAbsolute(normalized)) {
    return false;
  }
  const prefix = `artifacts/phase4/${activityId}/run-`;
  return normalized.startsWith(prefix) && normalized.slice(prefix.length).includes('/');
}

function isPathWithinRoot(root, targetPath, pathImpl = path) {
  const resolvedRoot = pathImpl.resolve(root);
  const resolvedTarget = pathImpl.resolve(resolvedRoot, targetPath);
  const rel = pathImpl.relative(resolvedRoot, resolvedTarget);
  if (rel === '' || pathImpl.isAbsolute(rel)) return false;
  return rel !== '..' && !rel.startsWith('..' + pathImpl.sep);
}

function hasValidPngSignature(filePath) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const header = Buffer.alloc(PNG_SIGNATURE.length);
    const bytesRead = fs.readSync(fd, header, 0, PNG_SIGNATURE.length, 0);
    return bytesRead === PNG_SIGNATURE.length && header.equals(PNG_SIGNATURE);
  } finally {
    fs.closeSync(fd);
  }
}

function validatePhase4(options = {}) {
  const mode = options.mode || 'local';
  if (mode !== 'ci' && mode !== 'local') {
    throw new Error(`Unsupported validation mode: ${mode}`);
  }

  const root = path.resolve(options.root || ROOT);
  const realRoot = mode === 'local' ? fs.realpathSync(root) : null;
  const checklistPath = options.checklistPath || path.join(root, 'docs', 'phase4-game-checklist.md');
  const resultsPath = options.resultsPath || path.join(root, 'artifacts', 'phase4-results.json');

  const checklist = fs.readFileSync(checklistPath, 'utf8');
  const results = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));

  if (!Array.isArray(results) || results.length !== 69) {
    throw new Error(`JSON must contain exactly 69 records; found ${results.length}`);
  }
  const ids = results.map(r => r.id);
  if (new Set(ids).size !== 69) throw new Error('JSON contains duplicate activity IDs');

  const rowRe = /^\| ([A-Za-z0-9_-]+) \| ([^|]+) \| (PASS|FAIL|NOT TESTED|BLOCKED) \| (PASS|FAIL|NOT TESTED|BLOCKED) \|/gm;
  const checklistRows = [];
  let match;
  while ((match = rowRe.exec(checklist))) {
    checklistRows.push({ id: match[1], previousStatus: match[3], status: match[4] });
  }
  if (checklistRows.length !== 69) {
    throw new Error(`Checklist must contain exactly 69 rows; found ${checklistRows.length}`);
  }

  const checklistIds = new Set(checklistRows.map(r => r.id));
  for (const id of ids) if (!checklistIds.has(id)) throw new Error(`Checklist missing activity ${id}`);
  for (const row of checklistRows) if (!ids.includes(row.id)) throw new Error(`JSON missing activity ${row.id}`);

  const counts = { PASS: 0, FAIL: 0, 'NOT TESTED': 0, BLOCKED: 0 };

  for (const record of results) {
    const row = checklistRows.find(r => r.id === record.id);
    if (!row) throw new Error(`No checklist row for ${record.id}`);
    if (row.status !== record.status) {
      throw new Error(`Status mismatch for ${record.id}: checklist=${row.status}, JSON=${record.status}`);
    }
    if (row.previousStatus !== record.previousStatus) {
      throw new Error(`Previous status mismatch for ${record.id}`);
    }
    if (Object.prototype.hasOwnProperty.call(counts, record.status)) {
      counts[record.status] += 1;
    }

    if (record.status === 'PASS') {
      const invalid = record.interactions?.find(item => item.type === 'invalid')?.result;
      const valid = record.interactions?.find(item => item.type === 'valid')?.result;
      const invalidVerified = invalidInputVerified(invalid);
      const validVerified = !!(valid && (
        valid.clicked === true ||
        (Number.isFinite(valid.matchedPairs) && valid.matchedPairs === valid.expectedPairs) ||
        (valid.clicked === true && valid.differingCells === true) ||
        valid.clickedAllExpectedPlanets === true ||
        (valid.allResolved === true && valid.answers?.length > 0 &&
          valid.answers.every(answer => answer.clicked === true))
      ));
      const evidenceMetadataValid = Array.isArray(record.evidence) &&
        record.evidence.length > 0 &&
        record.evidence.every(file => isValidEvidencePath(record.id, file)) &&
        REQUIRED_SCREENSHOTS.every(name =>
          record.evidence.some(file => path.posix.basename(file) === name)
        );
      const evidenceComplete = !!(
        record.device &&
        record.androidVersion &&
        record.testedAt &&
        record.launch?.verified === true &&
        invalidVerified &&
        validVerified &&
        completionVerified(record.id, record.completion, record.validInput) &&
        record.restart?.overlayClosed === true &&
        record.restart?.sameActivity === true &&
        record.restart?.resetVerified === true &&
        record.backNavigation?.returnedHome === true &&
        evidenceMetadataValid
      );
      if (!evidenceComplete) {
        throw new Error(`PASS record ${record.id} lacks mandatory execution evidence`);
      }

      if (mode === 'local') {
        const missingOrInvalid = [];
        for (const file of record.evidence) {
          const resolved = path.resolve(root, file);
          if (!isPathWithinRoot(root, resolved)) {
            missingOrInvalid.push(`${file} (outside workspace root)`);
            continue;
          }
          if (!fs.existsSync(resolved)) {
            missingOrInvalid.push(`${file} (missing)`);
            continue;
          }
          const realResolved = fs.realpathSync(resolved);
          if (!isPathWithinRoot(realRoot, realResolved)) {
            missingOrInvalid.push(`${file} (symlink escapes workspace root)`);
            continue;
          }
          const stat = fs.statSync(realResolved);
          if (!stat.isFile() || stat.size <= 0) {
            missingOrInvalid.push(`${file} (not a non-empty file)`);
            continue;
          }
          if (path.posix.extname(file).toLowerCase() === '.png' && !hasValidPngSignature(realResolved)) {
            missingOrInvalid.push(`${file} (invalid PNG signature)`);
          }
        }
        if (missingOrInvalid.length > 0) {
          throw new Error(
            `PASS record ${record.id} local evidence check failed: ${missingOrInvalid.join(', ')}`
          );
        }
      }
    }
    if (record.status === 'PASS' && record.previousStatus === 'FAIL' && record.postFixRetest !== true) {
      throw new Error(`Historical FAIL ${record.id} cannot become PASS without an explicit post-fix test`);
    }
  }

  return { mode, total: results.length, counts };
}

if (require.main === module) {
  const { mode } = parseArgs(process.argv.slice(2));
  const summary = validatePhase4({ mode });
  console.log(
    `Phase 4 validation passed (${summary.mode} mode): ${summary.total} unique rows and ${summary.total} JSON records are consistent.`
  );
}

module.exports = {
  parseArgs,
  validatePhase4,
  isPathWithinRoot,
  hasValidPngSignature,
  PNG_SIGNATURE,
  REQUIRED_SCREENSHOTS
};
