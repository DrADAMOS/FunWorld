'use strict';

const fs = require('node:fs');
const results = require('../artifacts/phase3-results.json');
let markdown = fs.readFileSync('docs/phase3-game-checklist.md', 'utf8');

for (const result of results) {
  const hasFailure = !!(result.errors?.length || result.launch?.exception || result.interaction?.exception || result.restartBack?.exception);
  const completed = !!(result.interaction?.clicked && result.interaction?.overlay && result.restartBack?.restart && result.restartBack?.backActive);
  const status = hasFailure ? 'FAIL' : (completed ? 'PASS' : 'NOT TESTED');

  let evidence;
  if (status === 'PASS') {
    evidence = 'Live CDP: launched; correct choice produced victory overlay; restart and back passed; no runtime errors.';
  } else if (status === 'FAIL') {
    const detail = result.errors?.length
      ? result.errors.join('; ')
      : String(result.launch?.exception || result.interaction?.exception || result.restartBack?.exception || 'runtime defect');
    evidence = 'Live CDP failure: ' + detail + '; screenshot artifacts/phase3/' + result.id + '.png';
  } else {
    evidence = 'Live CDP: activity launched, but no completion overlay or no enabled gameplay control was observed; not counted as complete gameplay.';
  }

  const lines = markdown.split('\n');
  markdown = lines.map(line => {
    if (!line.includes('| ' + result.id + ' |')) return line;
    const columns = line.split('|');
    if (columns.length < 7) return line;
    columns[5] = ' ' + status + ' ';
    columns[6] = ' ' + evidence + ' ';
    return columns.join('|');
  }).join('\n');
}

fs.writeFileSync('docs/phase3-game-checklist.md', markdown);
