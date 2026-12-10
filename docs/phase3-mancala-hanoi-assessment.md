# Mancala and Tower of Hanoi - Phase 3 Assessment

## Mancala

- No Mancala implementation exists in the current audit branch or `4b91179`/`ebe9f17` source tree.
- The existing local stash `stash@{1}` does not contain `mancala-rules.js`, `new-games.js`, or Mancala test files.
- Its parent commits do not contain those implementation paths either.
- Historical reachable commit `d9846f1` contains a Mancala implementation inside `app/src/main/assets/activities/new-games.js`.
- That historical implementation includes:
  - 6-pit, 6-pit, and two-store board state
  - sowing and extra-turn handling
  - capture handling
  - end-game sweeping
  - a level-scaled minimax-style AI
  - Arabic/English UI text
  - registration as `fw_mancala`
- No historical Mancala-specific engine test or `mancala-rules.js` blob was found in the reachable objects searched.
- The file is therefore incomplete evidence: it demonstrates a historical prototype, not a verified current implementation.
- It should not be restored or merged automatically because the current audit branch was explicitly hardening a newer architecture and no Mancala-specific regression suite exists.

### Smallest safe integration path

1. Restore only `fw_mancala` and a dedicated Mancala rules module, not the unrelated historical `new-games.js` bundle.
2. Separate pure rules/state transitions from DOM and AI code.
3. Implement named regression tests for sowing, extra turns, captures, stores, end game, invalid pits, doubles, AI, save/load, and profile switching.
4. Add explicit age bounds and localStorage migration.
5. Register and localize the game through the existing `FunWorld.registry` pattern.
6. Add the card in the existing UI or confirm the intended catalog count.
7. Run unit, lint, debug-build, device launch, incorrect-input, restart, navigation, and persistence tests before adding it to the catalog.

## Tower of Hanoi

- No Tower of Hanoi implementation exists in the current audit branch.
- Historical commit `d9846f1` contains a Hanoi prototype in `app/src/main/assets/activities/new-games.js`.
- It registered as `fw_tower_of_hanoi` and used disk/peg state with move validation.
- It is not present in the current registry and no standalone engine or test suite was found in the current branch.
- The historical prototype should not be restored without separate rules/UI review.

### Smallest safe implementation plan

1. Add a standalone Hanoi engine with pure move validation and completion detection.
2. Add deterministic rule tests for disk size, source/destination pegs, illegal moves, move count, reset, and completion.
3. Add age-scaled disk counts using the existing age-profile bounds.
4. Add Arabic/English UI, touch controls, reset, hint, star award, persistence, and navigation behavior.
5. Register through `FunWorld.registry` only after tests pass.

## Scope Decision

Mancala and Tower of Hanoi belong to a separate feature implementation phase. They are absent from current source and should not be counted among the 69 present activities.
