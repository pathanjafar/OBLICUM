# Phase 3 Task 2 Report: Wire `workedSource()` & Theory Playgrounds Across Catalog, TS & React Courses

## Status
DONE

## Summary of Changes

### 1. `lesson-teaching.js`
- Lines 144-184: Added `COURSE_SOURCE_LANGS`, `inferCourseSourceFile(course, unit)`, and `detectSourceLang(source, course = null, unit = null)`. Distinguishes framework/runtime courses by `course?.slug` (`angular`, `angular-advanced` -> `'angular'`; `vue` -> `'vue'`; `svelte` -> `'svelte'`; `solidjs` -> `'solid'`; `lit` -> `'lit'`; `nodejs` -> `'node'`; `web-frameworks-seminar` -> `'framework'`), then normalizes extensions and raw language names (`.ts`/`ts`/`typescript` -> `'ts'`, `.tsx`/`.jsx`/`tsx`/`jsx` -> `'tsx'`, `.sql`/`sql` -> `'sql'`, `.html`/`htm`/`html` -> `'html'`, `.js`/`mjs`/`cjs`/`javascript` -> `'js'`, `json` -> `'json'`, `.vue`/`vue` -> `'vue'`, `.svelte`/`svelte` -> `'svelte'`).
- Lines 186-326: Added `isTsconfigJson(text)`, `TSCONFIG_FLAG_NOTES`, `tsconfigCheckerMarkup(text)`, and `bindTsconfigChecker(container, options = {})` with interactive toggles (`strict`, `noUncheckedIndexedAccess`, `paths`, `target`), bug explanations, live `JSON.parse` validation, draft persistence, and `{ signal }` listener cleanup.
- Lines 328-405: Added `WORKED_SQL_SEED`, `sqlPlaygroundMarkup(text)`, and `bindSqlPreview(text, key, options = {})` backed by `runSqlCase` (`sql-trace-worker.js`) with execution playback, error hints for PostgreSQL-specific syntax, snapshot sharing, and `{ signal }` cleanup.
- Lines 407-508: Added `jsPlaygroundMarkup(text)` and `bindJsPreview(text, key, options = {})` backed by `instrumentJavaScript` (`acorn`) and `typedFrameSrcdoc` inside a CSP-enforced `sandbox="allow-scripts"` iframe with execution playback and `{ signal }` cleanup.
- Lines 510-559: Updated `teachingStep(course, unit, index, steps)` to avoid promoting non-code roadmap exercise prompts into `example.js` sources and to expose `sourceLang`; updated `workedSource(theory)` to dispatch cleanly on `theory.sourceLang || detectSourceLang(source)` (removing the old `/\binterface\b|.../` regex).

### 2. `player.js`
- Lines 221-236: Updated `renderLesson` Theory binding to dispatch via `detectSourceLang(theory.source, c, unit)` for `'ts'` and `'tsx'` (`bindTypedPlayground(..., { signal, autoWrapReact: lang === 'tsx' })`), `'json'` (`bindTsconfigChecker`), `'sql'` (`bindSqlPreview`), `'html'` (`bindEditor`), and `'js'` (`bindJsPreview`).
- Lines 323-351: Extended snapshot loading (`#snapshot=`) to also recognize `#sql-code` and `#js-code` textareas on Theory steps.

### 3. `code-recorder.js` & `ts-shims.js`
- `ts-shims.js`:
  - Line 410-415: Fixed `isValueDeclared` to recognize array/object destructuring declarations (`const [count, setCount] = ...`).
  - Lines 491-526: Added ambient declarations for `CourseRow`, `courses`, `setCount`, `expensiveFilter`, `rows`, and `query` when referenced undeclared.
  - Lines 644-760: Added `hasTopLevelHookCall`, `autoWrapReactSource`, and wired `autoWrapReact` in `prepareTypeScriptCompilation` so trailing raw JSX expressions, unexported PascalCase React components, and top-level hook usage snippets compile cleanly as preview components.
- `code-recorder.js`:
  - Line 200: Forwarded `options?.autoWrapReact` in `compileTypedSource`.
  - Lines 263-305: Updated `typedFrameSrcdoc` `mountReact` to verify `typeof Component === "function"` (falling back to the first function export in `autoWrapReact` mode), supply default preview props (`__previewProps`), and await `async` React components (`AsyncFunction` / Promise-returning renders) cleanly. Also added `alert` stub inside the sandboxed frame.
  - Lines 414-431: Updated `bindTypedPlayground` to pass `autoWrapReact: options?.autoWrapReact ?? jsx` to both `compileTypedSource` and `typedFrameSrcdoc`.

### 4. `roadmap.js` & `player.css`
- `roadmap.js` lines 78, 89: Exposed `sourceLang: samples[0]?.lang || ''` on roadmap `unit` objects.
- `player.css` lines 8-13: Added `.tsconfig-checker`, `.tsconfig-controls`, `.tsconfig-toggle`, `.tsconfig-target`, `[data-tsconfig-status]`, and `.tsconfig-explain` styles using existing theme custom properties.

### 5. Tests (`tests/curriculum.test.mjs`, `tests/labs.test.mjs`)
- `tests/curriculum.test.mjs` lines 261-336: Added tests for `detectSourceLang` normalization/framework slugs and verified `workedSource(teachingStep(...))` returns interactive playgrounds (and never `"Read the worked code"`) across all lessons in `typescript` (3), `react` (3), `react-advanced` (3), `roadmap-typescript` (15), `roadmap-react` (21), and `postgresql-for-developers` (3).
- `tests/labs.test.mjs` lines 13, 42, 330-500: Forwarded `autoWrapReact` in `compileInTsWorkerHarness`, tested `autoWrapReact` compilation + `typedFrameSrcdoc` VM mounting on `Props`, `Handling events`, `Lists and keys`, `Accessibility in components`, and `Next.js: App Router and server components`, and tested `tsconfigCheckerMarkup` + `bindTsconfigChecker`.

## TDD RED Output
Command:
`node --test tests/curriculum.test.mjs tests/labs.test.mjs`

Result: 15 tests, 12 pass, 3 fail:
1. `detectSourceLang normalizes file extensions, raw langs, and framework course slugs`: `ReferenceError: detectSourceLang is not defined`
2. `workedSource returns interactive playgrounds for TS, React, Roadmap TS/React, and PostgreSQL Theory steps`: `AssertionError: typescript "Narrow a result before using it" fell back to static "Read the worked code"`
3. `autoWrapReact compiles and mounts unexported, fragment, and async roadmap-react snippets without throwing`: `AssertionError: "Handling events" must mount rendered content into #typed-root`

## TDD GREEN Output
Command:
`node --test tests/curriculum.test.mjs tests/labs.test.mjs tests/core.test.mjs`

Result: 44 tests, 44 pass, 0 fail (duration ~3.75s).

## Build Output
Command:
`node build-site.mjs`

Output:
`Static site ready in dist/`

## Self-Review Notes
- Verified `roadmap-content.js` remained completely untouched.
- Verified all interactive previews execute inside `sandbox="allow-scripts"` iframes with strict CSP (`typedFrameSrcdoc`, `tracedPreviewDocument`) or isolated Web Workers (`typescript-worker.js`, `sql-trace-worker.js`).
- Verified all new event listeners (`bindTsconfigChecker`, `bindSqlPreview`, `bindJsPreview`) accept and honor `{ signal }` for route-change cleanup.
- Checked `roadmap-react` #0-#20 in `autoWrapReact` mode: 19/20 JSX/TSX topics compile and mount cleanly with a simple lazy/eager React stub; #9 (`Context`) requires React's top-down Context propagation (present in the real `vendor/react/react.production.min.js` runtime) so `<AuthProvider>` sets `AuthContext` before `<__OrbitHookDemo />` calls `useAuth()`.
- Verified `sql-trace-worker.js` was not modified and all existing tests in `tests/core.test.mjs` continue passing.
