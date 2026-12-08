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

Run the five regression suites from the repository root with Node.js:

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
