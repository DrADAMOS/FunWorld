'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { completionVerified, invalidInputVerified } = require('./phase4-evidence');

const ROOT = path.resolve(__dirname, '..');
const id = process.argv[2];
if (!id) throw new Error('Usage: node scripts/record-phase4-run.js <activity-id>');

const activityDir = path.join(ROOT, 'artifacts', 'phase4', id);
const runs = fs.readdirSync(activityDir, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && entry.name.startsWith('run-'))
  .map(entry => path.join(activityDir, entry.name))
  .sort()
  .reverse();
if (!runs.length) throw new Error(`No captured Phase 4 run exists for ${id}`);

const runDir = runs[0];
const runPath = path.join(runDir, 'run.json');
const run = JSON.parse(fs.readFileSync(runPath, 'utf8'));
if (run.id !== id) throw new Error(`Run activity mismatch: requested ${id}, found ${run.id}`);

const resultsPath = path.join(ROOT, 'artifacts', 'phase4-results.json');
const checklistPath = path.join(ROOT, 'docs', 'phase4-game-checklist.md');
const results = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
const record = results.find(item => item.id === id);
if (!record) throw new Error(`Activity ${id} is not in the Phase 4 baseline`);
if (Date.parse(run.testedAt) <= Date.parse(record.testedAt)) throw new Error(`Run timestamp is not newer than the existing result for ${id}`);

const failedResources = Array.isArray(run.failedRequests) ? run.failedRequests : [];
const exceptions = Array.isArray(run.exceptions) ? run.exceptions : [];
const consoleErrors = Array.isArray(run.consoleErrors) ? run.consoleErrors : [];
const logcatLines = String(run.logcat || '').split(/\r?\n/).filter(Boolean);
const logcatErrors = logcatLines.filter(line => /AndroidRuntime|FATAL EXCEPTION|E\/|Exception/i.test(line));
const visualDefects = Array.isArray(run.visualDefects) ? run.visualDefects : [];
const hasObservedDefect = failedResources.length > 0 || exceptions.length > 0 ||
  consoleErrors.length > 0 || logcatErrors.length > 0 || visualDefects.length > 0 ||
  (run.launch && run.launch.activeScreen !== id);
const invalidVerified = invalidInputVerified(run.invalidInput);
const validVerified = !!(run.validInput && (
  run.validInput.clicked === true ||
  (Number.isFinite(run.validInput.matchedPairs) &&
    run.validInput.matchedPairs === run.validInput.expectedPairs) ||
  run.validInput.differingCells === true ||
  run.validInput.clickedAllExpectedPlanets === true ||
  (run.validInput.allResolved === true && run.validInput.answers?.length > 0 &&
    run.validInput.answers.every(answer => answer.clicked === true))
));
const completionIsVerified = completionVerified(id, run.completion, run.validInput);
const restartVerified = !!(run.restart && run.restart.overlayClosed === true &&
  run.restart.sameActivity === true && run.restart.resetVerified === true);
const backVerified = !!(run.backNavigation && run.backNavigation.returnedHome === true);
const requiredEvidence = [
  '01-launch.png',
  '02-before-interaction.png',
  '03-after-invalid.png',
  '04-after-valid-input.png',
  '05-completion.png',
  '06-after-restart.png',
  '07-after-back.png'
];
const evidenceFilesExist = requiredEvidence.every(name =>
  fs.existsSync(path.join(runDir, name))
);

let status = 'NOT TESTED';
if (hasObservedDefect) status = 'FAIL';
else if (run.launch?.activeScreen === id && invalidVerified && validVerified &&
    completionIsVerified && restartVerified && backVerified && evidenceFilesExist) {
  status = 'PASS';
}

const evidence = [
  ...run.evidence.map(name => path.relative(ROOT, path.join(runDir, name)).replace(/\\/g, '/')),
  path.relative(ROOT, runPath).replace(/\\/g, '/')
];
const failureDetails = [
  ...failedResources.map(item => `${item.errorText}: ${item.url || 'resource URL unavailable'}`),
  ...exceptions.map(item => item.text),
  ...consoleErrors.map(item => item.text || `${item.level || item.type}: console error`),
  ...visualDefects,
  ...logcatErrors
];
if (run.launch?.activeScreen !== id) failureDetails.push(`Expected activity screen ${id}, observed ${run.launch?.activeScreen || 'none'}`);

record.status = status;
record.device = run.device || null;
record.androidVersion = run.androidVersion || null;
record.testedAt = run.testedAt;
record.launch = {
  verified: run.launch?.activeScreen === id,
  activeScreen: run.launch?.activeScreen || null,
  title: run.launch?.title || null,
  screenshot: evidence[0] || null
};
record.interactions = [
  { type: 'invalid', result: run.invalidInput || null },
  { type: 'valid', result: run.validInput || null }
];
record.validInput = run.validInput || 'UNVERIFIED';
record.invalidInput = run.invalidInput || 'UNVERIFIED';
record.completion = run.completion || { observed: false };
record.restart = run.restart || { verified: false };
record.backNavigation = run.backNavigation || { verified: false };
record.consoleErrors = consoleErrors;
record.logcatErrors = logcatErrors;
record.evidence = evidence;
record.failureReason = status === 'FAIL' ? failureDetails.join('; ') : null;
record.notes = `Live device test via ${run.method}; run: ${path.relative(ROOT, runPath).replace(/\\/g, '/')}.`;
if (record.previousStatus === 'FAIL' && status === 'PASS') record.postFixRetest = true;

const checklist = fs.readFileSync(checklistPath, 'utf8');
const lines = checklist.split(/\r?\n/);
const rowIndex = lines.findIndex(line => line.startsWith(`| ${id} |`));
if (rowIndex < 0) throw new Error(`Checklist row missing for ${id}`);
const columns = lines[rowIndex].split('|');
if (columns.length < 13) throw new Error(`Malformed checklist row for ${id}`);
columns[4] = ` ${status} `;
columns[5] = ` ${record.launch.verified ? 'PASS' : 'FAIL'} `;
columns[6] = ` ${validVerified ? 'PASS' : 'UNVERIFIED'} `;
columns[7] = ` ${invalidVerified ? 'PASS' : 'UNVERIFIED'} `;
columns[8] = ` ${completionIsVerified ? 'PASS' : 'UNVERIFIED'} `;
columns[9] = ` ${restartVerified ? 'PASS' : 'UNVERIFIED'} `;
columns[10] = ` ${backVerified ? 'PASS' : 'UNVERIFIED'} `;
columns[11] = ` ${path.relative(ROOT, runDir).replace(/\\/g, '/')} `;
lines[rowIndex] = columns.join('|');

fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2));
fs.writeFileSync(checklistPath, lines.join('\n'));

console.log(JSON.stringify({
  id,
  status,
  previousStatus: record.previousStatus,
  observedDefect: hasObservedDefect,
  failureReason: record.failureReason,
  strictPassCriteria: {
    invalidInput: invalidVerified,
    validInput: validVerified,
    completion: completionIsVerified,
    restart: restartVerified,
    backNavigation: backVerified,
    requiredEvidencePresent: evidenceFilesExist
  },
  run: path.relative(ROOT, runPath).replace(/\\/g, '/')
}, null, 2));
