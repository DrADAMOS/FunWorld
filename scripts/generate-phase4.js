'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const CHECKLIST_SOURCE = path.join(ROOT, 'docs', 'phase3-game-checklist.md');
const PHASE3_RESULTS = path.join(ROOT, 'artifacts', 'phase3-results.json');
const OUTPUT_CHECKLIST = path.join(ROOT, 'docs', 'phase4-game-checklist.md');
const OUTPUT_RESULTS = path.join(ROOT, 'artifacts', 'phase4-results.json');
const OUTPUT_EVIDENCE = path.join(ROOT, 'artifacts', 'phase4');
const TESTED_AT = '2026-12-09T21:44:48.336+03:00';

const implementation = {
  puzzle:['Legacy','index.html / inline legacy shell','more.js'],match:['Legacy','index.html / inline legacy shell','more.js'],guess:['Legacy','index.html / inline legacy shell','more.js'],
  'world-explorer':['Unified','activities/geography.js','geography.js'],'alphabet-safari':['Unified','activities/language.js','language.js'],'word-crafter':['Unified','activities/language.js','language.js'],'maze-explorer':['Unified','activities/logic.js','logic.js'],'pattern-detective':['Unified','activities/logic.js','logic.js'],'ten-quest':['Unified','activities/math.js','math.js'],'num-builder':['Unified','activities/math.js','math.js'],'memory-expedition':['Unified','activities/memory.js','memory.js'],'cosmic-ttt':['Unified','activities/strategy.js','strategy.js'],'clock-master':['Unified','activities/time.js','time.js'],
  fw_math_factory:['G1','activities/g1-original.js','g1-original.js'],fw_letter_catcher:['G1','activities/g1-original.js','g1-original.js'],fw_shape_builder:['G1','activities/g1-original.js','g1-original.js'],fw_spot_difference:['G1','activities/g1-original.js','g1-original.js'],fw_color_detective:['G1','activities/g1-original.js','g1-original.js'],fw_world_explorer_2:['G1','activities/g1-original.js','g1-original.js'],fw_water_cycle:['G1','activities/g1-original.js','g1-original.js'],fw_royal_checkers:['G1','activities/g1-original.js','g1-original.js'],
  fw_math_bakery:['G2','activities/g2-original.js','g2-original.js'],fw_number_train:['G2','activities/g2-original.js','g2-original.js'],fw_equation_builder:['G2','activities/g2-original.js','g2-original.js'],fw_logic_locks:['G2','activities/g2-original.js','g2-original.js'],fw_word_detective:['G2','activities/g2-original.js','g2-original.js'],fw_sentence_builder:['G2','activities/g2-original.js','g2-original.js'],fw_sound_letter:['G2','activities/g2-original.js','g2-original.js'],fw_energy_lab:['G2','activities/g2-original.js','g2-original.js'],fw_eco_builder:['G2','activities/g2-original.js','g2-original.js'],fw_science_sorter:['G2','activities/g2-original.js','g2-original.js'],fw_map_explorer:['G2','activities/g2-original.js','g2-original.js'],fw_culture_quest:['G2','activities/g2-original.js','g2-original.js'],
  fw_pipe_flow:['G3','activities/g3-original.js','g3-original.js'],fw_shadow_match:['G3','activities/g3-original.js','g3-original.js'],fw_tangram_studio:['G3','activities/g3-original.js','g3-original.js'],fw_pixel_artist:['G3','activities/g3-original.js','g3-original.js'],fw_rhythm_memory:['G3','activities/g3-original.js','g3-original.js'],fw_traffic_controller:['G3','activities/g3-original.js','g3-original.js'],fw_bridge_builder:['G3','activities/g3-original.js','g3-original.js'],fw_magnet_lab:['G3','activities/g3-original.js','g3-original.js'],fw_waterworks:['G3','activities/g3-original.js','g3-original.js'],fw_space_landing:['G3','activities/g3-original.js','g3-original.js'],fw_roman_numbers:['G3','activities/g3-original.js','g3-original.js'],fw_connect_four:['G3','activities/g3-original.js','g3-original.js'],
  fw_color_mixer:['G4','activities/g4-original.js','g4-original.js'],fw_animal_habitat:['G4','activities/g4-original.js','g4-original.js'],fw_food_chain:['G4','activities/g4-original.js','g4-original.js'],fw_solar_system:['G4','activities/g4-original.js','g4-original.js'],fw_clock_workshop:['G4','activities/g4-original.js','g4-original.js'],fw_money_match:['G4','activities/g4-original.js','g4-original.js'],fw_fraction_pizza:['G4','activities/g4-original.js','g4-original.js'],fw_measure_lab:['G4','activities/g4-original.js','g4-original.js'],fw_direction_navigator:['G4','activities/g4-original.js','g4-original.js'],fw_find_intruder:['G4','activities/g4-original.js','g4-original.js'],fw_animal_facts:['G4','activities/g4-original.js','g4-original.js'],fw_pattern_orchestra:['G4','activities/g4-original.js','g4-original.js'],
  count:['More','more.js','more.js'],math:['More','more.js','more.js'],letters:['More','more.js','more.js'],odd:['More','more.js','more.js'],pattern:['More','more.js','more.js'],colors:['More','more.js','more.js'],order:['More','more.js','more.js'],memory:['More','more.js','more.js'],bubbles:['More','more.js','more.js'],
  sudoku:['Games2','games2.js','games2.js'],chess:['Games2','games2.js','games2.js'],backgammon:['Board','backgammon.js','backgammon.js']
};

const md = fs.readFileSync(CHECKLIST_SOURCE, 'utf8');
const rowRe = /^\| (\d+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| (PASS|FAIL|NOT TESTED|BLOCKED) \|/gm;
const rows = [];
let match;
while ((match = rowRe.exec(md))) {
  rows.push({ id: match[2].trim(), name: match[3].trim(), previousStatus: match[5].trim() });
}
if (rows.length !== 69) throw new Error(`Expected 69 Phase 3 rows, found ${rows.length}`);
if (new Set(rows.map(r => r.id)).size !== 69) throw new Error('Phase 3 contains duplicate activity IDs');

fs.mkdirSync(path.join(ROOT, 'artifacts'), { recursive: true });
fs.mkdirSync(OUTPUT_EVIDENCE, { recursive: true });

let checklist = `# FunWorld Phase 4 - 69 Activity Gameplay Verification Checklist\n\n`;
checklist += `Branch: \`audit/stability-hardening-20261208\`\n`;
checklist += `Tested commit: \`a39b3fe\`\n`;
checklist += `Status note: Phase 4 execution is BLOCKED by the absence of a connected physical Android device and an active CDP endpoint. No PASS is inferred from historical or static evidence.\n\n`;
checklist += `| ID | Activity | Previous Status | Phase 4 Status | Launch | Gameplay | Correctness | Completion | Restart | Back | Evidence |\n`;
checklist += `|---|---|---|---|---|---|---|---|---|---|---|\n`;

const results = [];
for (const row of rows) {
  const impl = implementation[row.id] || null;
  checklist += `| ${row.id} | ${row.name} | ${row.previousStatus} | BLOCKED | UNVERIFIED | UNVERIFIED | UNVERIFIED | UNVERIFIED | UNVERIFIED | UNVERIFIED | No device/CDP evidence captured |\n`;

  const evidenceDir = path.join(OUTPUT_EVIDENCE, row.id);
  fs.mkdirSync(evidenceDir, { recursive: true });
  fs.writeFileSync(path.join(evidenceDir, 'metadata.json'), JSON.stringify({
    id: row.id,
    name: row.name,
    previousStatus: row.previousStatus,
    status: 'BLOCKED',
    testedAt: TESTED_AT,
    device: null,
    androidVersion: null,
    reason: 'No physical Android device was connected and no CDP endpoint was available on 127.0.0.1:9222.',
    implementation: impl ? { category: impl[0], source: impl[1] } : null,
    screenshots: [],
    consoleErrors: [],
    logcatErrors: []
  }, null, 2));

  results.push({
    id: row.id,
    name: row.name,
    previousStatus: row.previousStatus,
    status: 'BLOCKED',
    device: null,
    androidVersion: null,
    testedAt: TESTED_AT,
    launch: 'UNVERIFIED',
    interactions: [],
    validInput: 'UNVERIFIED',
    invalidInput: 'UNVERIFIED',
    completion: 'UNVERIFIED',
    restart: 'UNVERIFIED',
    backNavigation: 'UNVERIFIED',
    consoleErrors: [],
    logcatErrors: [],
    evidence: [],
    failureReason: 'No physical Android device was connected and no CDP endpoint was available on 127.0.0.1:9222.',
    notes: impl ? `Category ${impl[0]}; implementation source ${impl[1]}.` : 'Implementation source unresolved.'
  });
}

fs.writeFileSync(OUTPUT_CHECKLIST, checklist);
fs.writeFileSync(OUTPUT_RESULTS, JSON.stringify(results, null, 2));

console.log(`Generated Phase 4 checklist and JSON for ${results.length} activities.`);
