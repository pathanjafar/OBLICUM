# Phase 3 Task 3 Brief: Graded Practice Labs for TypeScript, React & Frontend Frameworks (`ts-react-labs.js`, `framework-runners.js`)

## Goal
Create `ts-react-labs.js` (18 graded TypeScript labs + 27 graded React labs) and `framework-runners.js` (deterministic sandboxed micro-runtimes + 21 graded labs for `angular`, `angular-advanced`, `vue`, `svelte`, `solidjs`, `lit`, `web-frameworks-seminar`), and wire them cleanly into `roadmap-labs.js`, `lesson-teaching.js`, `player.js`, `router.js`, `sw.js`, `build-site.mjs`, and `tests/helpers/load-site.mjs`.

## Files
- Create: `ts-react-labs.js`, `framework-runners.js`
- Modify: `roadmap-labs.js`, `roadmap.js`, `lesson-teaching.js`, `player.js`, `code-recorder.js`, `router.js`, `sw.js`, `build-site.mjs`, `tests/helpers/load-site.mjs`, `tests/labs.test.mjs`, `tests/curriculum.test.mjs`

## Interfaces
- `ts-react-labs.js`:
  - `tsExercises`: Record keyed by exact title for all **15** `roadmap-typescript` topics + all **3** `typescript` catalog lessons (`Narrow a result before using it`, `Preserve types through a lookup`, `Validate data at a boundary`), totaling **18** graded TypeScript labs.
    - Each lab object: `{ language: 'TypeScript', title, task, starter, solution, cases: Array<[input, expected]>, expectDiagnostic?: string, hint }` (for `tsconfig and strict mode`, `cases` validates JSON strict flags and catches null/indexed-access holes via TS compiler diagnostics or JSON validation!).
  - `reactExercises`: Record keyed by exact title for all **21** `roadmap-react` topics + all **6** `react` / `react-advanced` catalog lessons, totaling **27** graded React labs.
    - Each lab object: `{ language: 'React', title, task, starter, solution, assertions: Array<Assertion>, hint }` where assertions exercise rendered text, element counts, clicks, and typing events (e.g. `{ action: 'click', selector: 'button' }`, `{ action: 'type', selector: 'input', value: 'script' }`, `{ expectText: { selector: '...', includes: '...' } }`, `{ expectCount: { selector: 'li', count: 3 } }`).
  - `runTsLabCase(source, input, expected, options)` & `runReactLabCase(source, assertions, options)`: execute inside `sandbox="allow-scripts"` CSP iframes / `typescript-worker.js` using `ts-shims.js`, plus pure Node-testable helpers `runTsSolutionCheck` / `buildReactAssertionRunnerScript`.
  - `bindTsLab` / `bindReactLab` integrated seamlessly when `bindTopicLab` is called with `lab.language === 'TypeScript'` or `lab.language === 'React'`.
- `framework-runners.js`:
  - `frameworkExercises`: Record keyed by `${slug}::${title}` (or title lookup helper `frameworkLab(courseSlug, title)`) covering all **21** lessons across `angular` (3), `angular-advanced` (3), `vue` (3), `svelte` (3), `solidjs` (3), `lit` (3), and `web-frameworks-seminar` (3).
  - Pure-JS deterministic micro-runtime transforms/evaluators clearly labeled `"Simulated <Framework> micro-runtime"` (Angular signals/`@for`/`@empty`, Vue `ref`/`computed`/`defineStore`/`v-model`/`v-for`/`useRoute`, Svelte 5 `$state`/`$derived`/`bind:value`/`onclick`/route `load`, SolidJS `createSignal`/`createMemo`/`Show`/`For`, Lit `LitElement`/`html`/`css`/`CustomEvent`, and Web Frameworks Seminar side-by-side comparison).
  - `evaluateFrameworkInFrameHtml({ framework, source, interactions })` (running inside `sandbox="allow-scripts"` + strict CSP without `unsafe-eval`, minting/running code cleanly via CSP-safe `<script>` or Blob, never `new Function`!) and a Node-testable `simulateFrameworkDom` / `transformFrameworkSource` evaluator.
  - `bindFrameworkLab(lab, key, options)` integrated via `bindTopicLab` (`roadmap-labs.js`) and Theory `workedSource` (`lesson-teaching.js` + `player.js`) for `'angular'`, `'vue'`, `'svelte'`, `'solid'`, `'lit'`, and `'framework'`.
- `roadmap-labs.js`, `lesson-teaching.js`, `player.js`, `code-recorder.js`:
  - `topicLab(track, title)` returns `tsExercises[title]` for `'typescript'` and `reactExercises[title]` for `'react'`.
  - `player.js` (`lessonSteps`): for catalog courses (`typescript`, `react`, `react-advanced`, `angular`, `angular-advanced`, `vue`, `svelte`, `solidjs`, `lit`, `web-frameworks-seminar`), attach `practice.lab = courseLab(c.slug, unit.title)` on the `Practice` step (while preserving existing quiz/challenge/expected flow!) and bind framework playgrounds on Theory & Practice cleanly.
  - Address Task 2 minor items:
    - `code-recorder.js`: add `courses: [{ id: 1, title: "CSS" }, { id: 2, title: "React" }]` to `__previewProps` and `__def` stubs for `CourseRow`, `expensiveFilter`, `rows`, `query` so `react-advanced` snippets run without ReferenceError/TypeError.
    - `lesson-teaching.js`: guard `&& source` on `tsx`/`ts` branches in `workedSource`, and check `if (!signal?.aborted)` in `bindJsPreview` `finally`.
- Asset manifests:
  - Add `'ts-react-labs.js'` and `'framework-runners.js'` (before `roadmap-labs.js` and `player.js`) in `router.js` (`LAZY_CURRICULUM_SCRIPTS` & `SCRIPT_LOADED_PROBES`), `sw.js` (`SHELL_ASSETS`), `build-site.mjs` (`SITE_RUNTIME_ASSETS`), and `tests/helpers/load-site.mjs` (`ALL_CURRICULUM_FILES`).

## Requirements & TDD Steps
1. **RED:** Add tests in `tests/labs.test.mjs` and `tests/curriculum.test.mjs`:
   - `tests/labs.test.mjs`:
     - Verify `Object.keys(tsExercises).length === 18` (all 15 `roadmap-typescript` + 3 `typescript` catalog). Compile every `tsExercises` solution via `compileInTsWorkerHarness` and execute its cases in Node `vm` asserting 100% pass; also assert starter fails at least one case or expected diagnostic!
     - Verify `Object.keys(reactExercises).length === 27` (all 21 `roadmap-react` + 6 `react`/`react-advanced` catalog). Compile every `reactExercises` solution under strict TSX checking with zero pre-emit errors, and verify DOM assertion runner script runs cleanly in an `EvalError`-enforced VM!
     - Verify `frameworkExercises` covers all 21 lessons across the 7 framework courses, and run `evaluateFrameworkSnippet` / `transformFrameworkSource` on all 21 solutions asserting expected DOM/state outputs (including Angular `90`, `3`, `CSS` / `No matching courses.`; Vue Pinia count `1`, `v-model` filter; Svelte `75`, `CSS Grid` / `404`; SolidJS `["CSS","React"]`, `120`; Lit `Seats: 5`, `seat-change`; Seminar both counters & Vue sort).
   - `tests/curriculum.test.mjs`: assert `workedSource` on Theory AND `Practice` step `.lab` exist for all 7 framework courses, `typescript`, `react`, `react-advanced`, `roadmap-typescript`, and `roadmap-react`.
2. Run `node --test tests/labs.test.mjs tests/curriculum.test.mjs` and confirm it FAILS (`tsExercises is not defined`, `frameworkExercises is not defined`).
3. **GREEN:** Implement `ts-react-labs.js` and `framework-runners.js`, wire into `roadmap-labs.js`, `lesson-teaching.js`, `player.js`, `code-recorder.js`, `router.js`, `sw.js`, `build-site.mjs`, `tests/helpers/load-site.mjs`.
4. Run `node --test tests/labs.test.mjs tests/curriculum.test.mjs tests/core.test.mjs` and `node build-site.mjs` and verify ALL tests pass cleanly.

## Global Constraints
- Keep all preview execution inside `sandbox="allow-scripts"` iframes with CSP (`default-src 'none'; script-src 'unsafe-inline' blob:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'`) or isolated Web Workers; NEVER use `new Function` or `eval` inside CSP iframes.
- Label simulated framework runtimes clearly (`Simulated <Framework> micro-runtime`).
- Pure static output in `dist/`; zero external npm runtime downloads.
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/phase3-task3-report.md`.
