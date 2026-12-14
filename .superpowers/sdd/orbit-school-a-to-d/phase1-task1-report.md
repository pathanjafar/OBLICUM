# Phase 1 Task 1 Report: Baseline Curriculum Integrity & Build Verification Harness

## Summary
- **Status:** DONE
- **Tests:** `7/7` passing (`0` failed, `0` skipped) via `node --test tests/curriculum.test.mjs`
- **Build:** `node build-site.mjs` succeeded with exit code `0` (`Static site ready in dist/`)

## Files Changed
1. **Created [`tests/helpers/load-site.mjs`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/helpers/load-site.mjs)**
   - [`ALL_CURRICULUM_FILES`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/helpers/load-site.mjs#L6-L30): Ordered 23-script manifest matching `index.html` from `catalog.js` through `learning-plan.js`.
   - [`createStorage`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/helpers/load-site.mjs#L32-L55) & [`createStubElement`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/helpers/load-site.mjs#L57-L117): Map-backed storage helper and lightweight cached-selector DOM element stub.
   - [`createBrowserStubs()`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/helpers/load-site.mjs#L119-L229): Minimal stubs for `window`, `document`, `localStorage`, `sessionStorage`, `location`, `history`, `matchMedia`, `URLSearchParams`, and `CSS`.
   - [`loadCurriculumContext(extraFiles, stubs)`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/helpers/load-site.mjs#L231-L257): Loads all curriculum scripts plus optional `extraFiles` in a `node:vm` context and returns `{ ctx, run(expr), stubs }`.

2. **Created [`tests/curriculum.test.mjs`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/curriculum.test.mjs)**
   - [Script order verification](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/curriculum.test.mjs#L20-L27) against `index.html`.
   - [`createBrowserStubs()` contract test](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/curriculum.test.mjs#L29-L60) covering Map-backed storage and browser APIs.
   - [27-course VM curriculum integrity test](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/curriculum.test.mjs#L62-L104) asserting `courses.length === 27`, unique course slugs, `lessons[c.slug].length > 0`, unique lesson titles per course, `itemsByCourse.get(c.slug)` presence for every lesson, and complete `coursePlans`.
   - [`extraFiles` VM execution test](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/curriculum.test.mjs#L106-L114) loading `player.js` and `app.js` cleanly with stubs.
   - [Asset manifest & `getBuildAssets` test](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/curriculum.test.mjs#L116-L160) verifying HTML `<script>`/`<link>` assets, the 4 workers, `code-recorder.js`, `vendor`, deduplication, subdirectory support, external URL exclusion, and future lazy/optional manifest hook support.
   - [Direct build execution & `dist/` verification test](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/curriculum.test.mjs#L162-L189) and [module import side-effect guard test](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/curriculum.test.mjs#L191-L198).

3. **Modified [`build-site.mjs`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/build-site.mjs)**
   - [`SITE_RUNTIME_ASSETS`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/build-site.mjs#L11-L18) & [`SITE_OPTIONAL_ASSETS`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/build-site.mjs#L21): Explicit runtime manifest and optional future lazy/manifest list.
   - [`normalizeLocalAsset` / `extractHtmlAssets`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/build-site.mjs#L23-L43): Extracts local `<script src>` and `<link href>` asset paths (including nested relative paths while skipping external/root-anchored URLs and query/hash suffixes).
   - [`getBuildAssets(html, hook)`](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/build-site.mjs#L49-L72): Returns deduplicated array of required runtime assets, HTML assets, and optional lazy/manifest entries (using `existsSync` only for optional entries).
   - [`buildSite()` & direct-run guard](file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/build-site.mjs#L74-L97): Copies all resolved assets into `dist/` and writes `dist/index.html` only when executed directly (`pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url`).

## TDD RED Output
Command:
```powershell
node --test tests/curriculum.test.mjs
```
Output (exit code `1`):
```text
node:internal/modules/esm/resolve:274
    throw new ERR_MODULE_NOT_FOUND(
          ^

Error [ERR_MODULE_NOT_FOUND]: Cannot find module 'C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\tests\helpers\load-site.mjs' imported from C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\tests\curriculum.test.mjs
    at finalizeResolution (node:internal/modules/esm/resolve:274:11)
...
  code: 'ERR_MODULE_NOT_FOUND',
  url: 'file:///C:/Users/Lenovo/OneDrive/Desktop/OBLICUM/tests/helpers/load-site.mjs'
}

Node.js v24.7.0
✖ tests\curriculum.test.mjs (54.6001ms)
ℹ tests 1
ℹ suites 0
ℹ pass 0
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.4252
```

## TDD GREEN & Build Output
Command:
```powershell
node --test tests/curriculum.test.mjs; $testCode = $LASTEXITCODE; if ($testCode -ne 0) { exit $testCode }; node build-site.mjs; exit $LASTEXITCODE
```
Output (exit code `0`):
```text
✔ ALL_CURRICULUM_FILES matches index.html script order up to learning-plan.js (3.2073ms)
✔ createBrowserStubs provides minimal Map-backed storage and browser APIs (0.4425ms)
✔ all 27 courses load cleanly in vm with unique lesson titles and itemsByCourse entries (17.5229ms)
✔ loadCurriculumContext accepts extraFiles without crashing on browser stubs (9.5255ms)
✔ SITE_RUNTIME_ASSETS and getBuildAssets include HTML assets, workers, code-recorder, vendor, and lazy hooks (2.0497ms)
✔ node build-site.mjs creates dist/ containing index.html and all expected assets (143.5018ms)
✔ importing build-site.mjs does not run buildSideEffects when imported as a module (37.791ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 276.0197
Static site ready in dist/
```

## Self-Review Notes
- **Cross-realm `node:vm` check:** Curriculum files declare top-level `const` bindings (`courses`, `lessons`, `itemsByCourse`, `coursePlans`) inside the VM lexical scope, and `new Map()` instances inside VM belong to the VM realm rather than host `globalThis.Map`. Using `run(...)` for lookup and duck-typed `has`/`get` checks in `curriculum.test.mjs` avoids false-negative cross-realm `instanceof` failures while accurately asserting Map behavior.
- **Direct-execution guard on Windows:** Using `existsSync(process.argv[1])` with `pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url` avoids drive-letter case mismatches and relative-path differences on Windows PowerShell while preventing side effects when `build-site.mjs` is imported.
- **Strict required-asset handling:** Only `SITE_OPTIONAL_ASSETS` / `options.optionalAssets` use `existsSync`; missing required files in `index.html` or `SITE_RUNTIME_ASSETS` continue to fail loudly during `buildSite()`.
- **Pure static output:** Zero new npm dependencies added; `dist/` excludes `tests/`, `build-site.mjs`, and research/evidence files.
