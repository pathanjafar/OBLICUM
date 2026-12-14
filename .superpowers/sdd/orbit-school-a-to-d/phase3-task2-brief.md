# Phase 3 Task 2 Brief: Wire `workedSource()` & Theory Playgrounds Across Catalog, TS & React Courses

## Goal
Replace the fragile regex/raw-extension checks in `lesson-teaching.js` and `player.js` with a clean `detectSourceLang(source, course, unit)` dispatcher so all TypeScript, React, SQLite, HTML, and JSON (`tsconfig`) Theory steps open interactive playgrounds instead of falling back to static `"Read the worked code"`, and auto-mount unexported/async React components cleanly in `code-recorder.js`.

## Files
- Modify: `lesson-teaching.js`, `player.js`, `code-recorder.js`, `ts-shims.js`, `roadmap.js`, `player.css`
- Modify Tests: `tests/curriculum.test.mjs`, `tests/labs.test.mjs`

## Interfaces
- `lesson-teaching.js`:
  - `detectSourceLang(source, course = null, unit = null)`:
    - Distinguishes framework/runtime courses by `course?.slug` first when needed (`angular` / `angular-advanced` -> `'angular'`, `vue` -> `'vue'`, `svelte` -> `'svelte'`, `solidjs` -> `'solid'`, `lit` -> `'lit'`, `nodejs` -> `'node'`, `web-frameworks-seminar` -> `'framework'`), then normalizes `source?.lang` / `sourceFile(course, unit)` extensions (`.ts`/`ts`/`typescript` -> `'ts'`, `.tsx`/`.jsx`/`tsx`/`jsx` -> `'tsx'`, `.sql`/`sql` -> `'sql'`, `.html`/`html` -> `'html'`, `.js`/`js` -> `'js'`, `json` -> `'json'`).
  - `tsconfigCheckerMarkup(text)`:
    - Renders an interactive strictness & JSON inspector for `tsconfig.json` (`strict`, `noUncheckedIndexedAccess`, `target`, `paths`) with interactive toggles that explain which real bugs each compiler flag catches and validate live JSON syntax.
  - `bindTsconfigChecker(container, options = {})`:
    - Binds interactive flag toggles + JSON validation inside `renderLesson()` with `{ signal }`.
  - `workedSource(theory)`:
    - Uses `theory.sourceLang || detectSourceLang(theory.source)` cleanly:
      - `exampleLab` -> `labMarkup(exampleLab)`
      - `exampleHtml` -> `editor()`
      - `'tsx'` / `'jsx'` -> `typedPlaygroundMarkup(source.text, true)`
      - `'ts'` -> `typedPlaygroundMarkup(source.text, false)` (covers ALL 14 `.ts` topics in `roadmap-typescript` + all 3 `typescript` catalog lessons, removing the old `/\binterface\b|.../` regex!)
      - `'json'` (when `tsconfig` JSON) -> `tsconfigCheckerMarkup(source.text)`
      - `'sql'` -> interactive SQLite worked-example playground (`sqlPlaygroundMarkup(source.text)` or `labMarkup` backed by `sql-trace-worker.js`) so `postgresql-for-developers` and SQL `roadmap-databases` topics run SQL right on the Theory tab.
      - `'js'` -> interactive JS worked-example playground (when not a framework course) or `labMarkup`.
      - Fallback for shell/yaml/hcl/dockerfile/other non-runnable languages -> `roadmapMaterials([source])`.
- `player.js`:
  - `renderLesson` Theory binding:
    - Uses `detectSourceLang(theory.source, c, unit)` to bind `bindTypedPlayground` for `'ts'` and `'tsx'` (with `{ signal, autoWrapReact: lang === 'tsx' }`), `bindTsconfigChecker` for `'json'`, and `bindSqlPreview` / `bindTopicLab` for worked SQL/JS previews cleanly.
- `code-recorder.js` & `ts-shims.js`:
  - Address Task 1 minor note: in `typedFrameSrcdoc`, verify `typeof Component === 'function'` (fallback to first function export if default isn't a function), handle `async` React components (`AsyncFunction` -> await result and render) safely, and in `autoWrapReact` mode (when a React snippet defines an unexported PascalCase function like `SearchBox` or `LeadList` or `Modal` or trailing raw JSX like `<LeadCard ...>` or `<Dialog>...</Dialog>`), supply sensible default preview props (`{ leads: [...], onSearch: () => {}, onCreate: () => {}, isLoading: false, error: null, open: true, onClose: () => {}, title: 'Sample Modal', filter: '', children: 'Sample content' }`) and wrap/mount the component or JSX fragment so all 21 `roadmap-react` + `react` + `react-advanced` Theory playgrounds render live without throwing `"Export a React component"`.
- `roadmap.js`:
  - Expose `theory` metadata cleanly (`sourceLang` or pass `c` / `unit` in `teachingStep`).

## Requirements & TDD Steps
1. **RED:** Add tests in `tests/curriculum.test.mjs` and `tests/labs.test.mjs`:
   - In `tests/curriculum.test.mjs`: assert `detectSourceLang` normalizes `.ts`, `.tsx`, `.jsx`, `.sql`, `.html`, `.js`, `.vue`, `.svelte`, and framework slugs; assert `workedSource(teachingStep(c, u, i, steps))` returns an interactive playground (`typed-playground`, `tsconfig-checker`, `lab`, or `code-editor-shell` / `#code`, NOT `"Read the worked code"`) for every lesson in `typescript` (3), `react` (3), `react-advanced` (3), `roadmap-typescript` (15), `roadmap-react` (21), and `postgresql-for-developers` (3).
   - In `tests/labs.test.mjs`: test `autoWrapReact` compilation + `typedFrameSrcdoc` VM execution on previously unexported/fragment `roadmap-react` snippets (`Props`, `Handling events`, `Lists and keys`, `Accessibility in components`, `Next.js: App Router and server components`) and verify they mount without throwing `"Export a React component"`.
2. Run `node --test tests/curriculum.test.mjs tests/labs.test.mjs` and confirm it FAILS (`detectSourceLang is not defined`, `Read the worked code` returned for `CourseView.jsx`, `example.ts`, `Enums`, etc.).
3. **GREEN:** Implement `detectSourceLang`, `tsconfigCheckerMarkup`, `bindTsconfigChecker`, SQL Theory runner, updated `workedSource()` and `player.js` bindings, and `autoWrapReact` enhancement in `ts-shims.js` / `code-recorder.js`.
4. Run `node --test tests/curriculum.test.mjs tests/labs.test.mjs tests/core.test.mjs` and `node build-site.mjs` and verify ALL tests pass cleanly.

## Global Constraints
- Keep `roadmap-content.js` snippets verbatim.
- Keep all preview execution inside `sandbox="allow-scripts"` iframes with CSP or isolated Web Workers.
- Pure static output in `dist/`; zero external npm runtime downloads.
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/phase3-task2-report.md`.
