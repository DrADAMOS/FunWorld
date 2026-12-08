# FunWorld Technical Audit

Audit branch: `audit/stability-hardening-20261208`
Baseline: `age-v3-hardening` at `8c6d380ad5a99b21c711ddabc062495d267b1225`
Started: 2026-12-08

## Safety boundaries

- All audit changes are isolated on this branch.
- The existing `age-v3-hardening` branch is not modified.
- No pull request is merged as part of this audit.
- Keep the current open PR #1 untouched until its design decision is explicitly resolved.
- A change is not considered verified until GitHub Actions passes and the resulting APK has been installed and exercised on physical Android hardware.

## Initial findings

### Fixed in this branch

1. **CI did not validate the active development branch.** The main validation workflow only triggered for pushes and pull requests targeting `main`, while the repository's active base branch is `age-v3-hardening`. As a result, changes on the active branch and PRs targeting it could miss this workflow.
   - Added push triggers for `age-v3-hardening`, `audit/**`, and `fix/**`.
   - Added pull-request validation for `age-v3-hardening`.
2. **Important test suites were not included in main validation.** Added the age-profile regression suite and Backgammon rules/save-state suite to the workflow.
3. **README JavaScript validation paths were stale.** The documented paths pointed to root-level `activities/` and JS files, while the actual files are under `app/src/main/assets/`. Corrected the commands and added a recursive syntax-check example.
4. **Android SDK requirements were under-specified.** Documented the configured compileSdk 37, minSdk 28, targetSdk 37 alongside JDK 21.

## Findings requiring deeper verification

1. **Activity count consistency.** README, static catalog text, dynamically registered activities, and the visible count must be reconciled from the runtime registry. Do not change the advertised count until an automated catalog audit establishes the true number of unique playable activities.
2. **Age-profile direction.** `funworld-age.js` currently implements preschool/school/teen profiles. PR #1 proposes retiring age profiles and using unified level-based difficulty. This is a product/UX decision with progression and accessibility implications; do not merge or partially transplant it without confirming intended behavior and migration safety.
3. **WebView security and lifecycle.** Review file/content access, URL allowlisting, JavaScript exposure, back-dispatch callback lifecycle, saved-state restoration, pause/resume, and asset-origin assumptions. Preserve local bundled asset loading while reducing unnecessary privileges.
4. **Progression migration.** Verify migrations across `funworld_progression_v1`, `funworld_progress`, `funworld_p2`, Sudoku, Chess, and Backgammon storage. Confirm no saved levels/stars are lost or made inaccessible.
5. **Game correctness.** Run chess perft/AI tests, age-profile tests, progression tests, and Backgammon rule/save-resume tests. Add deterministic tests for Mancala and the newer activities where practical.
6. **Build and release configuration.** Verify Gradle/AGP/Kotlin compatibility, release shrinking/obfuscation, versionCode/versionName policy, target SDK behavior, signing separation, and reproducible AAB generation.
7. **Accessibility and localization.** Audit Arabic RTL and English LTR, dynamic game text, screen-reader labels, touch target sizes, font scaling, orientation, and small-screen layouts.
8. **Privacy and Play readiness.** Review backup/data extraction rules, child-directed audience obligations, consent requirements if ads are added, privacy disclosures, and whether any network permissions or SDKs are actually needed.

## Verification status

- CI updates committed; awaiting the new workflow run.
- README corrections committed.
- No Android build or physical-device QA has yet been run from this audit branch.
- No release-readiness claim is made at this stage.

## Acceptance gates before proposing merge

- All JavaScript syntax and game regression suites pass.
- Gradle unit tests and debug build pass on GitHub Actions.
- Activity catalog count is generated from unique runtime registry IDs and matches the UI.
- WebView security review is documented and any required fixes have tests.
- Progression is tested against representative existing saved data.
- APK is installed and smoke-tested on at least one current Android phone; tablet/small-screen checks are recorded where available.
- Product decision for age profiles versus unified difficulty is documented.
- PR remains unmerged until the repository owner explicitly approves after reviewing the evidence.
