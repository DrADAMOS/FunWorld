# Age-aware games and difficulty

The bundled Android web assets now use the selected age group to change both the available games and the generated challenges. The existing visual design and Android wrapper are retained.

## Age groups

| Selected group | Available games | General content |
| --- | ---: | --- |
| 3–5 years | 36 | Smaller boards, fewer options, short sequences and early-learning activities |
| 6–13 years | 69 | A broad educational catalog with progressively harder content |
| 14+ years | 47 | Richer shared activities, larger memory challenges, 9×9 Sudoku and full-board chess |

`app/src/main/assets/funworld-age.js` owns availability, playable level bounds and generation settings. Menu filtering and direct navigation both enforce these rules. Challenge tiers are separate from the logical level used for progress and rewards.

At the first logical level, shared memory activities use 3/4/6 pairs, maze activities use 3/5/7 cells per side, and Number Train uses 4/5/8 terms for the three groups. Preschool Puzzle uses 2×2 pieces versus 3×3 for school. School chess uses legal 5×5 learning/mini positions; teen chess uses 8×8 boards at logical levels 7–8. Teen Sudoku uses 9×9 boards at logical levels 6–8. School Backgammon uses seven checkers per player; teen Backgammon uses the standard fifteen.

The general logical level ceilings are 3/5/8, with activity-specific content windows where appropriate. Changing age regenerates an allowed active game, or returns Home when the active game is no longer available. Stale session callbacks cannot affect the regenerated game. The selected age survives reload, stored unlocked-level high-water marks are not reduced, and Sudoku/chess/Backgammon save state is separated by age profile as appropriate.

Related corrections include Pipe Flow rotation/route solvability, pattern answer indexing, repeated-answer guards, Backgammon turn and bearing-off rules, the localization module's invalid object keys, and safe real-SVG image fallback rendering.

## Validation

Run the six regression suites from the repository root with Node.js:

```bash
for test in tests/*.test.js; do node "$test" || exit 1; done
```

They read the actual files under `app/src/main/assets`, without browser dependencies. They cover age availability and generation settings, logical progression and legacy score migration, all 44 wave activities, the seven core modules, and classic/profile-specific board games.

Check bundled JavaScript syntax:

```bash
find app/src/main/assets -name '*.js' -print0 | xargs -0 -n1 node --check
```

The transferred assets are the same tested code used in the Manus preview. Browser validation passed 90 age-specific checks covering real age button handling, menu/category filtering, board sizes, pending callbacks, profile saves and reloads. High-water level-8 setup was explicitly synthetic; this does not claim manual completion of all game levels. A further 13 targeted browser checks passed after the localization/image-fallback corrections.

These results validate JavaScript gameplay and browser behavior, not installation of an APK, Android WebView behavior, or a completed native Android build. Unrelated findings from the earlier repository audit are not claimed to be fixed.

## Backgammon follow-up

Move-sequence lookahead now searches detached working arrays and restores the original board references even if search throws. This fixes false skipped turns and checkers disappearing from generated markup. Saved positions are validated for homogeneous point stacks, legal dice, valid players, and per-color checker conservation before loading. Invalid saves recover to the correct age opening without deleting other profiles.

The board uses 24 numbered triangular points in a fixed physical topology in both Arabic and English, with circular overlapping checkers and explicit stack counts. Blue sources, green destinations and automatic bar-entry highlights explain the next action. Native button clicks support mouse, touch, Enter and Space without duplicate pointer handlers. Focus is restored after rendering, the title is visible, and the decorative guide is hidden only during Backgammon to avoid covering game controls.

`tests/backgammon-rules.test.js` passes 20 checks: both colors' bar entry, hits, blocks, doubles, maximum dice use, higher-die priority, exact/overshoot bearing off, wins, profile persistence, malformed saves, reference stability and four deterministic complete 7/15-checker games. Rule edge cases use explicitly synthetic checker-conserving positions; complete games begin from normal openings. Backgammon remains local two-player, with White starting, and has no AI, networking or doubling cube.

Focused Chromium browser acceptance passed 440/440 checks across eight scenarios: 360/390/412-pixel phone widths, 844×390 landscape and 1200×900 desktop, Arabic/English, and seven/fifteen-checker modes. It checks actual numbered-point geometry and checker containment, both players' opening moves, mouse/touch/Enter/Space input, disabled rerolls, legal highlights, profile switching and reloads, inactive controls, and malformed-save recovery, with no page errors. Hit, bar entry, blocked turn, win and maximum-stack scenarios use disclosed synthetic conserving fixtures. A short-screen regression also verifies that entering from a scrolled menu opens at the heading beneath the fixed HUD; the full board is vertically scrollable on landscape phones. All nine repository regression suites passed locally; this is not a claim of GitHub Actions or native Android execution.

## Standard opening view correction

The full board now matches the supplied reference from White's side, with White's home lower-right and Black's home upper-right. White starts with two checkers on point 24 and five on point 13. White also has three on point 8 and five on point 6. This is the conventional right-bearing-off view described by the [Backgammon Galore rules FAQ](https://www.bkgm.com/faq/BasicRules.html). The [UK Backgammon Federation introduction](https://ukbgf.com/wp-content/uploads/An-Introduction-to-Backgammon-September-2019-V2.1-final.pdf) confirms the opening counts and player-relative numbering.

This corrects the display, not the stored engine board: top internal indices are 11 through 0, bottom indices 12 through 23, and visible/ARIA point numbers are `24 - index`. White moves toward smaller displayed numbers. The fixed White-side numbering stays unchanged for Black's turn and in both interface languages. Home/outer-board labels make the viewpoint explicit. Internal move indices, saved positions, dice, turns, bar entry and bearing-off calculations remain unchanged; no save migration or reset is needed. The school profile retains its clearly titled seven-checker learning opening.

The Backgammon suite now passes 22/22 tests. Two new regressions fail against the previous version and pass with this correction; they assert exact physical colors/counts and continued rendering of an already-played position. A focused browser run passed 96/96 checks in six Arabic/English phone/desktop scenarios. Each scenario created a mid-turn save through actual controls running the previous `80286df` source, then loaded that save with the new source and confirmed the position was unchanged. New Game was checked separately for the exact fresh opening. All nine repository suites and bundled JavaScript syntax checks also passed locally. The earlier 440-check browser result belongs to the preceding UI/control fix, not the newly added exact-reference assertions.

## Preview rules and screen-orientation retest

There is no manual Rotate/Flip control or automatic turn-based board rotation. The circular-arrow control is New Game. The board retains White's viewpoint for either player's turn; resizing portrait/landscape and switching Arabic/English are responsive presentation changes, not manual board rotation.

The retest found a stale-save recovery gap: a shape-valid saved roll with no legal moves could reopen with Roll disabled. Startup now applies the existing forced-pass rule and persists the recovered turn only when it changes. Checker positions, bar/off counts and playable saved rolls remain untouched. The two new regressions cover both colors, both age profiles, and positions blocked on the bar or on a point; the recovered turn survives another reload without passing twice. Both regressions failed before the correction. The Backgammon suite now passes 24/24 tests, and all nine repository suites plus bundled JavaScript syntax pass locally.

After the recovery correction, 508/508 live-view browser checks passed across school/teen and Arabic/English scenarios. These exercise real moves for both players while changing between phone portrait, landscape and desktop widths, preserving selected moves, legal destinations, dice, turns and saved state. They also check bar entry and bearing off after resizing, plus repeated reloads of stale blocked-roll fixtures. No page errors occurred. A separate pre-correction rerun of the existing gameplay matrix passed 440/440 checks. These are Chromium Preview viewport tests, not native Android orientation-sensor tests.
