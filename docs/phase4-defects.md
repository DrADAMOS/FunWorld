# FunWorld Phase 4 Defect Register

The defects below preserve the historical Phase 3 findings and record any confirmed Phase 4 retest observations separately.

## DFW-001 - Alphabet Safari missing raster artwork

- **Activity ID:** `alphabet-safari`
- **Severity:** High
- **Reproduction:** Launch through the normal route and inspect activity artwork.
- **Expected:** Essential assets load and gameplay remains usable.
- **Actual:** The retained failure reproduced `art/vehicles/rocket.webp` with `net::ERR_FILE_NOT_FOUND`. The alias pointed to a raster file that does not exist even though a rocket SVG fallback is implemented.
- **Evidence:** `artifacts/phase3/alphabet-safari.png`, `artifacts/phase3-network-failures.json`, `artifacts/phase4/alphabet-safari/run-2026-12-09T21-39-17-187Z/run.json`, `artifacts/phase4/alphabet-safari/run-2026-12-09T23-59-55-143Z/`
- **Root cause:** The `rocket`/`🚀` art aliases selected the absent `vehicles/rocket.webp` path instead of the existing deterministic SVG renderer.
- **Fix status:** Fixed by routing both aliases to the SVG fallback. TECNO KM7 gameplay passed with a visible rocket, completion, restart/back evidence, and no failed requests, exceptions, or console errors.
- **Regression test:** `tests/art-assets.test.js` verifies the rocket alias returns SVG rather than an `<img>`.

## DFW-002 - Memory Expedition missing artwork

- **Activity ID:** `memory-expedition`
- **Severity:** High
- **Reproduction:** Launch the activity and inspect card artwork.
- **Expected:** Cards and essential assets render.
- **Actual:** The retained failure reproduced `art/vehicles/plane.webp` with `net::ERR_FILE_NOT_FOUND`. The retest exercised the memory game after the alias was corrected.
- **Evidence:** `artifacts/phase3/memory-expedition.png`, `artifacts/phase3-network-failures.json`, `artifacts/phase4/memory-expedition/run-2026-12-09T20-51-45-720Z/run.json`, `artifacts/phase4/memory-expedition/run-2026-12-10T00-00-20-074Z/`
- **Root cause:** The `plane`/`✈️` aliases selected the absent `vehicles/plane.webp` path instead of the existing deterministic SVG renderer.
- **Fix status:** Fixed by routing both aliases to the SVG fallback. TECNO KM7 gameplay passed with completion, restart/back evidence, and no failed requests, exceptions, or console errors. A read-only CDP check on the installed APK confirmed the plane alias returns inline SVG rather than an image request.
- **Regression test:** `tests/art-assets.test.js` verifies the plane alias returns SVG rather than a raster request.

## DFW-003 - Letter Catcher missing artwork

- **Activity ID:** `fw_letter_catcher`
- **Severity:** High
- **Reproduction:** Launch Letter Catcher through the registry route.
- **Expected:** Letter-game artwork loads.
- **Actual:** Phase 3 recorded `net::ERR_FILE_NOT_FOUND`; the Phase 4 device run completed without failed resource requests.
- **Evidence:** `artifacts/phase3/fw_letter_catcher.png`, `artifacts/phase4/fw_letter_catcher/run-2026-12-09T21-39-28-349Z/`
- **Root cause:** The Phase 3 record did not capture the failing URL, so the precise missing asset was not established.
- **Fix status:** Phase 4 retest passed on TECNO KM7 with completion, restart, back navigation, seven screenshots, and zero failed requests, exceptions, or console errors. No activity-specific source fix was needed for the passing retest.
- **Regression test:** Existing Phase 4 device runner; `tests/art-assets.test.js` covers shared artwork fallback behavior.

## DFW-004 - Spot the Difference missing artwork

- **Activity ID:** `fw_spot_difference`
- **Severity:** High
- **Reproduction:** Launch and compare both boards.
- **Expected:** Both boards render complete essential artwork.
- **Actual:** Six Phase 3 resource failures were recorded; none recurred in the Phase 4 device run.
- **Evidence:** `artifacts/phase3/fw_spot_difference.png`, `artifacts/phase4/fw_spot_difference/run-2026-12-09T21-15-52-066Z/`
- **Root cause:** The Phase 3 record did not identify the failing URLs, so the exact assets were not established.
- **Fix status:** Phase 4 retest passed on TECNO KM7 with completion, restart, back navigation, seven screenshots, and zero failed requests, exceptions, or console errors. No activity-specific source fix was needed for the passing retest.
- **Regression test:** Existing Phase 4 device runner; `tests/art-assets.test.js` covers shared artwork fallback behavior.

## DFW-005 - Word Detective missing artwork

- **Activity ID:** `fw_word_detective`
- **Severity:** High
- **Reproduction:** Launch Word Detective.
- **Expected:** Essential word-detection artwork loads.
- **Actual:** Phase 3 recorded `net::ERR_FILE_NOT_FOUND`; the Phase 4 device run completed without failed resource requests.
- **Evidence:** `artifacts/phase3/fw_word_detective.png`, `artifacts/phase4/fw_word_detective/run-2026-12-09T21-39-36-094Z/`
- **Root cause:** The Phase 3 record did not capture the failing URL, so the precise missing asset was not established.
- **Fix status:** Phase 4 retest passed on TECNO KM7 with completion, restart, back navigation, seven screenshots, and zero failed requests, exceptions, or console errors. No activity-specific source fix was needed for the passing retest.
- **Regression test:** Existing Phase 4 device runner; `tests/art-assets.test.js` covers shared artwork fallback behavior.

## DFW-006 - Sound and Letter Hunt missing artwork

- **Activity ID:** `fw_sound_letter`
- **Severity:** High
- **Reproduction:** Launch the activity and inspect visual choices.
- **Expected:** Sound-letter artwork loads without resource errors.
- **Actual:** The retained failure reproduced `art/tools/key.webp` with `net::ERR_FILE_NOT_FOUND`; the intended key asset exists at `art/objects/key.webp`.
- **Evidence:** `artifacts/phase3/fw_sound_letter.png`, `artifacts/phase4/fw_sound_letter/run-2026-12-09T21-43-35-021Z/run.json`, `artifacts/phase4/fw_sound_letter/run-2026-12-10T00-00-40-421Z/`
- **Root cause:** The key aliases referenced the wrong artwork directory.
- **Fix status:** Fixed by pointing the semantic and emoji aliases to `objects/key`. TECNO KM7 gameplay passed and loaded `art/objects/key.webp` with no failed requests, exceptions, or console errors.
- **Regression test:** `tests/art-assets.test.js` checks the resolved key path and emitted image URL.

## DFW-007 - Solar System missing artwork

- **Activity ID:** `fw_solar_system`
- **Severity:** High
- **Reproduction:** Launch Solar System.
- **Expected:** Planet and essential space assets render.
- **Actual:** Two Phase 3 missing-resource failures were recorded; neither recurred in the Phase 4 device run.
- **Evidence:** `artifacts/phase3/fw_solar_system.png`, `artifacts/phase4/fw_solar_system/run-2026-12-09T21-43-43-333Z/`
- **Root cause:** The Phase 3 record did not identify the failing URLs, so the exact assets were not established.
- **Fix status:** Phase 4 retest passed on TECNO KM7 with completion, restart, back navigation, seven screenshots, and zero failed requests, exceptions, or console errors. No activity-specific source fix was needed for the passing retest.
- **Regression test:** Existing Phase 4 device runner; `tests/art-assets.test.js` covers shared artwork fallback behavior.

## DFW-008 - Measure Lab missing artwork

- **Activity ID:** `fw_measure_lab`
- **Severity:** High
- **Reproduction:** Launch Measure Lab.
- **Expected:** Measurement objects and visual assets load.
- **Actual:** Phase 3 recorded missing-resource failures; none recurred in the Phase 4 device run.
- **Evidence:** `artifacts/phase3/fw_measure_lab.png`, `artifacts/phase4/fw_measure_lab/run-2026-12-09T21-15-33-772Z/`
- **Root cause:** The Phase 3 record did not identify the failing URLs, so the exact assets were not established.
- **Fix status:** Phase 4 retest passed on TECNO KM7 with completion, restart, back navigation, seven screenshots, and zero failed requests, exceptions, or console errors. No activity-specific source fix was needed for the passing retest.
- **Regression test:** Existing Phase 4 device runner; `tests/art-assets.test.js` covers shared artwork fallback behavior.

## DFW-009 - Direction Navigator missing artwork

- **Activity ID:** `fw_direction_navigator`
- **Severity:** High
- **Reproduction:** Launch Direction Navigator.
- **Expected:** Direction and map visuals render.
- **Actual:** Four Phase 3 missing-resource failures were recorded; none recurred in the Phase 4 device run.
- **Evidence:** `artifacts/phase3/fw_direction_navigator.png`, `artifacts/phase4/fw_direction_navigator/run-2026-12-09T21-49-41-357Z/`
- **Root cause:** The Phase 3 record did not identify the failing URLs, so the exact assets were not established.
- **Fix status:** Phase 4 retest passed on TECNO KM7 with completion, restart, back navigation, seven screenshots, and zero failed requests, exceptions, or console errors. No activity-specific source fix was needed for the passing retest.
- **Regression test:** Existing Phase 4 device runner; `tests/art-assets.test.js` covers shared artwork fallback behavior.

## DFW-010 - Find the Intruder missing artwork

- **Activity ID:** `fw_find_intruder`
- **Severity:** High
- **Reproduction:** Launch Find the Intruder.
- **Expected:** Intruder-choice assets render.
- **Actual:** Three Phase 3 missing-resource failures were recorded; none recurred in the Phase 4 device run.
- **Evidence:** `artifacts/phase3/fw_find_intruder.png`, `artifacts/phase4/fw_find_intruder/run-2026-12-09T21-49-50-685Z/`
- **Root cause:** The Phase 3 record did not identify the failing URLs, so the exact assets were not established.
- **Fix status:** Phase 4 retest passed on TECNO KM7 with completion, restart, back navigation, seven screenshots, and zero failed requests, exceptions, or console errors. No activity-specific source fix was needed for the passing retest.
- **Regression test:** Existing Phase 4 device runner; `tests/art-assets.test.js` covers shared artwork fallback behavior.

## DFW-011 - Animal Facts missing artwork

- **Activity ID:** `fw_animal_facts`
- **Severity:** High
- **Reproduction:** Launch Animal Facts.
- **Expected:** Animal artwork loads.
- **Actual:** Two Phase 3 missing-resource failures were recorded; neither recurred in the Phase 4 device run.
- **Evidence:** `artifacts/phase3/fw_animal_facts.png`, `artifacts/phase4/fw_animal_facts/run-2026-12-09T21-49-58-731Z/`
- **Root cause:** The Phase 3 record did not identify the failing URLs, so the exact assets were not established.
- **Fix status:** Phase 4 retest passed on TECNO KM7 with completion, restart, back navigation, seven screenshots, and zero failed requests, exceptions, or console errors. No activity-specific source fix was needed for the passing retest.
- **Regression test:** Existing Phase 4 device runner; `tests/art-assets.test.js` covers shared artwork fallback behavior.

## DFW-012 - Pattern Orchestra missing artwork

- **Activity ID:** `fw_pattern_orchestra`
- **Severity:** High
- **Reproduction:** Launch Pattern Orchestra.
- **Expected:** Instruments and pattern artwork load.
- **Actual:** Six Phase 3 missing-resource failures were recorded; none recurred in the Phase 4 device run.
- **Evidence:** `artifacts/phase3/fw_pattern_orchestra.png`, `artifacts/phase4/fw_pattern_orchestra/run-2026-12-09T21-50-07-833Z/`
- **Root cause:** The Phase 3 record did not identify the failing URLs, so the exact assets were not established.
- **Fix status:** Phase 4 retest passed on TECNO KM7 with completion, restart, back navigation, seven screenshots, and zero failed requests, exceptions, or console errors. No activity-specific source fix was needed for the passing retest.
- **Regression test:** Existing Phase 4 device runner; `tests/art-assets.test.js` covers shared artwork fallback behavior.

## DFW-013 - Letters missing artwork

- **Activity ID:** `letters`
- **Severity:** High
- **Reproduction:** Launch Letters.
- **Expected:** Letter/visual assets render.
- **Actual:** The retained failure reproduced `art/vehicles/rocket.webp` with `net::ERR_FILE_NOT_FOUND`.
- **Evidence:** `artifacts/phase3/letters.png`, `artifacts/phase4/letters/run-2026-12-09T21-26-32-407Z/run.json`, `artifacts/phase4/letters/run-2026-12-10T00-00-58-983Z/`
- **Root cause:** The `rocket`/`🚀` aliases selected the absent raster path rather than the implemented SVG fallback.
- **Fix status:** Fixed with the shared rocket fallback. TECNO KM7 gameplay passed, including an actual rocket prompt, completion, restart/back evidence, and clean diagnostics.
- **Regression test:** `tests/art-assets.test.js` covers the semantic fallback and sequence artwork.

## DFW-014 - Odd One Out missing artwork

- **Activity ID:** `odd`
- **Severity:** High
- **Reproduction:** Launch Odd One Out.
- **Expected:** Choice artwork renders.
- **Actual:** The retained failure reproduced `art/vehicles/plane.webp`. The first post-alias retest exposed a second issue: localization changed semantic artwork IDs before rendering, turning some choices into plain text.
- **Evidence:** `artifacts/phase3/odd.png`, `artifacts/phase4/odd/run-2026-12-09T21-38-15-848Z/run.json`, `artifacts/phase4/odd/run-2026-12-10T00-02-18-211Z/run.json`, `artifacts/phase4/odd/run-2026-12-10T00-07-13-546Z/`
- **Root cause:** The plane alias targeted a missing raster, and quiz localization transformed semantic art IDs before visual rendering.
- **Fix status:** Fixed the alias and preserved semantic IDs through choice rendering. TECNO KM7 gameplay passed with distinct image choices, completion, restart/back evidence, and clean diagnostics.
- **Regression test:** `tests/art-assets.test.js` verifies fallback artwork and that translated semantic art IDs remain illustrations.

## DFW-015 - Pattern missing artwork

- **Activity ID:** `pattern`
- **Severity:** High
- **Reproduction:** Launch Pattern.
- **Expected:** Pattern visuals render.
- **Actual:** The retained screenshot showed a multi-symbol prompt collapsed into one generic fallback. The prompt regex used `\\s` inside a negated character class, so spaces were consumed as part of the art token; the star symbol was also outside the recognized emoji ranges.
- **Evidence:** `artifacts/phase3/pattern.png`, `artifacts/phase3-network-failures.json`, `artifacts/phase4/pattern/run-2026-12-09T21-38-27-480Z/02-before-interaction.png`, `artifacts/phase4/pattern/run-2026-12-10T00-07-39-875Z/`
- **Root cause:** Incorrect whitespace tokenization plus incomplete mapping of the pattern's colored circles, star, and heart to distinct artwork.
- **Fix status:** Fixed with whitespace-preserving token rendering and distinct inline SVG artwork. TECNO KM7 gameplay passed with all eight prompt symbols visible, completion, restart/back evidence, and clean diagnostics.
- **Regression test:** `tests/art-assets.test.js` verifies all eight symbols render separately with their expected colors and labels.
