'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { completionVerified, invalidInputVerified } = require('./phase4-evidence');

const ROOT = path.resolve(__dirname, '..');
const checklistPath = path.join(ROOT, 'docs', 'phase4-game-checklist.md');
const resultsPath = path.join(ROOT, 'artifacts', 'phase4-results.json');

const checklist = fs.readFileSync(checklistPath, 'utf8');
const results = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));

if (!Array.isArray(results) || results.length !== 69) throw new Error(`JSON must contain exactly 69 records; found ${results.length}`);
const ids = results.map(r => r.id);
if (new Set(ids).size !== 69) throw new Error('JSON contains duplicate activity IDs');

const rowRe = /^\| ([A-Za-z0-9_-]+) \| ([^|]+) \| (PASS|FAIL|NOT TESTED|BLOCKED) \| (PASS|FAIL|NOT TESTED|BLOCKED) \|/gm;
const checklistRows = [];
let match;
while ((match = rowRe.exec(checklist))) checklistRows.push({ id: match[1], previousStatus: match[3], status: match[4] });
if (checklistRows.length !== 69) throw new Error(`Checklist must contain exactly 69 rows; found ${checklistRows.length}`);

const checklistIds = new Set(checklistRows.map(r => r.id));
for (const id of ids) if (!checklistIds.has(id)) throw new Error(`Checklist missing activity ${id}`);
for (const row of checklistRows) if (!ids.includes(row.id)) throw new Error(`JSON missing activity ${row.id}`);

for (const record of results) {
  const row = checklistRows.find(r => r.id === record.id);
  if (!row) throw new Error(`No checklist row for ${record.id}`);
  if (row.status !== record.status) throw new Error(`Status mismatch for ${record.id}: checklist=${row.status}, JSON=${record.status}`);
  if (row.previousStatus !== record.previousStatus) throw new Error(`Previous status mismatch for ${record.id}`);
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
    const screenshots = [
      '01-launch.png',
      '02-before-interaction.png',
      '03-after-invalid.png',
      '04-after-valid-input.png',
      '05-completion.png',
      '06-after-restart.png',
      '07-after-back.png'
    ];
    const evidenceFilesExist = Array.isArray(record.evidence) &&
      record.evidence.every(file => fs.existsSync(path.resolve(ROOT, file))) &&
      screenshots.every(name => record.evidence.some(file => path.basename(file) === name));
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
      evidenceFilesExist
    );
    if (!evidenceComplete) {
      throw new Error(`PASS record ${record.id} lacks mandatory execution evidence`);
    }
  }
  if (record.status === 'PASS' && record.previousStatus === 'FAIL' && record.postFixRetest !== true) {
    throw new Error(`Historical FAIL ${record.id} cannot become PASS without an explicit post-fix test`);
  }
}

console.log('Phase 4 validation passed: 69 unique rows and 69 JSON records are consistent.');
