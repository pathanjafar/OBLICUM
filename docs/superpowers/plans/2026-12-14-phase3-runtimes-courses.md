# Phase 3: Full Runtime Wiring, Simulators & All 8 Local Online Courses Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connect local TypeScript, React, SQLite, JS, Node, and Framework playgrounds across every catalog course and TS/React/HTML/CSS/DB roadmap topic, build ~18 interactive simulators across Foundations, Node.js, Databases, System Design, and Engineering Practices, and add the 5 missing Oblicum online courses locally.

**Architecture:** Extend `typescript-worker.js` with ambient `.d.ts` definitions and virtual module shims; add `ts-react-labs.js`, `framework-runners.js`, `node-runner.js`, and `simulators.js` wired cleanly through `lesson-teaching.js`, `roadmap.js`, `roadmap-labs.js`, and `player.js`; expand `sql-trace-worker.js` for `EXPLAIN QUERY PLAN`; and author the 5 missing local online courses mapped 1-to-1 with `onlineReferences`.

**Tech Stack:** Vanilla ES/Browser JS, Web Workers, `vendor/typescript`, `vendor/react`, `vendor/sql-js`, `vendor/acorn`, `vendor/parse5`, Node.js `v24.7.0` (`node:test`).

**Spec:** [docs/superpowers/specs/2026-12-14-orbit-school-a-to-d-design.md](../specs/2026-12-14-orbit-school-a-to-d-design.md)

## Global Constraints
- Keep `roadmap-content.js` snippets verbatim; inject hidden ambient `.d.ts` and runtime shims so the 4 intentional `// ✗` snippets in `roadmap-typescript` show their real compiler diagnostic while the remaining 10 compile cleanly.
- Enable `ts.createProgram` strict checking for `.tsx`/`.jsx` (`roadmap-react`) using bundled React + minimal DOM `.d.ts`.
- Keep all preview execution inside `sandbox="allow-scripts"` iframes with CSP or isolated Web Workers.
- Label simulated runtimes clearly (`Simulated Node sandbox`, `Simulated Vue/Svelte/Angular/Solid micro-runtime`, `SQLite equivalent`).
- Pure static output in `dist/`; zero external npm runtime downloads.

## Review Focus
1. **Intentional `// ✗` compile errors in `roadmap-typescript`:** Verbatim Theory snippets (`What TypeScript is and why`, `Interfaces and type aliases`, `Union, literal and optional types`, `Template literal types`) must emit specific TypeScript compiler diagnostics on first run and succeed once fixed—without failing on undeclared `Lead`, `fetch`, `Window`, or Nest decorators. (Pinned in Task 1 & Task 2)
2. **Non-exported or multi-import React snippets (`roadmap-react`):** All 21 `roadmap-react` Theory playgrounds (even fragments without `export default` or importing `react-router-dom`, `zustand`, `zod`, `@tanstack/react-query`, `@testing-library/react`, `./LeadCard`, `@/lib/db`) must compile and render without throwing `"Export a React component"` or `"This preview only includes React"`. (Pinned in Task 1 & Task 2)
3. **`node-runner.js` worker isolation and infinite loop / open-server timeout:** Simulated Node HTTP servers (`createServer`) or async loops must resolve test requests deterministically and terminate cleanly within timeout bounds without hanging the browser. (Pinned in Task 5)
4. **Online course 1-to-1 parity & catalog disambiguation:** `practical-javascript` stays mapped to `online: 'javascript'` while the 5 new courses (`online-html`, `online-accessibility`, `online-react`, `online-typescript`, `online-postgresql`) use distinct titles, complete `courseCheckpoints` + `lessonScenarios` entries, and appear on `?view=online` (which renders all 8 dedicated online courses). (Pinned in Task 7)
5. **SQLite `EXPLAIN QUERY PLAN` determinism:** Seeded index-comparison queries on 1,000+ rows must reliably report `SCAN` before index creation and `SEARCH ... USING INDEX` after index creation. (Pinned in Task 6)

---

### Task 1: TypeScript Ambient `.d.ts`, Virtual Module Shims & Strict TSX Checking

**Files:**
- Create: `ts-shims.js` (shared ambient `.d.ts` + runtime module shim registry loadable in `typescript-worker.js` and parent)
- Modify: `typescript-worker.js`, `code-recorder.js`, `build-site.mjs`
- Test: `tests/labs.test.mjs`

**Interfaces:**
- Consumes: `vendor/typescript/typescript.js`, `vendor/typescript/standard-library.json`.
- Produces:
  - `TS_AMBIENT_LIB` (ambient `.d.ts` declarations for `console`, `fetch`/`Response`, `Window`, `ImportMetaEnv`, `Lead`, `LeadStatus`, `Course`, NestJS/TypeORM decorators, `req`/`res`, minimal DOM elements, and `react`/`react-dom`/shimmed module types)
  - `RUNTIME_MODULE_SHIMS` (runtime JS factories for `react-router-dom`, `@tanstack/react-query`, `zustand`, `zustand/middleware`, `zod`, `react-hook-form`, `@hookform/resolvers/zod`, `@testing-library/react`, `@testing-library/user-event`, `./LeadCard`, `./NewLeadForm`, `@/lib/db`, `@/components/ui/button`, `@/components/ui/dialog`, `@/components/ui/card`)
  - Updated `typescript-worker.js` accepting `{ source, jsx, hook, files?, ambientPreamble?, expectError? }` and running `ts.createProgram` for both `.ts` and `.tsx`.

- [ ] **Step 1: Write failing tests in `tests/labs.test.mjs` covering TS/TSX compilation with shims**

Write a Node helper `compileInTsWorkerHarness({ source, jsx, files, ambientPreamble })` invoking `vendor/typescript/typescript.js` + `ts-shims.js` via `vm` and assert:
1. All 4 intentional `// ✗` snippets in `roadmap-typescript` produce `error` containing an accurate TypeScript diagnostic (not missing-type noise for `Lead`!).
2. All 10 non-error `.ts` snippets in `roadmap-typescript` compile with zero pre-emit diagnostics (with ambient preamble when snippet references `Lead`, `LeadStatus`, `req`, `res`, or Nest decorators).
3. `tsconfig and strict mode` JSON parses cleanly as valid JSON.
4. All 21 `.tsx`/`.ts` snippets in `roadmap-react` compile cleanly under `ts.createProgram` with `jsx: ts.JsxEmit.React`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/labs.test.mjs`
Expected: FAIL (`ts-shims.js` not found).

- [ ] **Step 3: Create `ts-shims.js` and update `typescript-worker.js` + `code-recorder.js`**

1. Build `ts-shims.js` with `TS_AMBIENT_LIB` (valid TypeScript declarations for minimal DOM/fetch/React JSX/hooks + the shimmed packages + roadmap domain entities `Lead`/`LeadStatus`/`Course` + NestJS/TypeORM decorator signatures) and `RUNTIME_MODULE_SHIMS` (pure-JS runtime implementations of the shimmed packages, including an in-iframe `@testing-library/react` + `expect` runner that logs test results to `#typed-console`).
2. Update `typescript-worker.js` to import `ts-shims.js`, load `standard-library.json` + `TS_AMBIENT_LIB` + virtual `files` for **all** compiles (`.ts`, `.tsx`, `.jsx`), auto-wrap snippet-level `return ...` inside a helper when `allowTopLevelReturn` preamble is passed (such as the Zod snippet), and return `{ code, map, diagnostics }`.
3. Update `code-recorder.js` `typedFrameSrcdoc` / `bindTypedPlayground` to inject `RUNTIME_MODULE_SHIMS` into the sandboxed iframe `require(name)` resolver and handle `import type` / `export` auto-wrapping when a React snippet defines a component or JSX fragment without `export default`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/labs.test.mjs`
Expected: PASS.

---

### Task 2: Wire `workedSource()` & Theory Playgrounds Across All Catalog, TS & React Courses

**Files:**
- Modify: `lesson-teaching.js`, `player.js`, `code-recorder.js`, `roadmap.js`
- Test: `tests/curriculum.test.mjs`, `tests/labs.test.mjs`

**Interfaces:**
- Consumes: `sourceFile` (`player.js`), `typedPlaygroundMarkup`, `bindTypedPlayground` (`code-recorder.js`), `ts-shims.js`.
- Produces: `detectLanguage(course, unit, source)` returning normalized language ids (`'ts'`, `'tsx'`, `'jsx'`, `'sql'`, `'js'`, `'vue'`, `'svelte'`, `'html'`, `'json'`), plus `tsconfigCheckerMarkup(text)` for JSON tsconfig inspection.

- [ ] **Step 1: Write failing test checking Theory playground coverage**

In `tests/curriculum.test.mjs`, iterate over every lesson in `typescript`, `react`, `react-advanced`, `roadmap-typescript` (15), `roadmap-react` (21), `postgresql-for-developers`, `nodejs`, and the other catalog courses; assert `teachingStep(c, u, i, steps)` resolves a non-null interactive playground config (not plain static `Read the worked code` fallback) for each language supported by `vendor/` or `framework-runners.js`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/curriculum.test.mjs`
Expected: FAIL because `workedSource` checks `lang === 'tsx'` while `sourceFile` returns `'CourseView.jsx'` / `'example.ts'` / `'workshop.sql'`, and `roadmap-typescript` uses a partial regex.

- [ ] **Step 3: Refactor `workedSource()` and `renderLesson()` dispatch**

1. Add `detectSourceLang(source, course, unit)` in `lesson-teaching.js` normalizing extensions (`.ts` -> `'ts'`, `.tsx` -> `'tsx'`, `.jsx` -> `'jsx'`, `.sql` -> `'sql'`, `.vue` -> `'vue'`, `.svelte` -> `'svelte'`, `.js` -> `'js'`) and removing the brittle TypeScript regex so all 14 `.ts` topics in `roadmap-typescript` + `typescript` catalog course open the TypeScript playground.
2. Give `tsconfig and strict mode` (`json`) an interactive strictness toggle widget showing which compiler flags catch `null`/`undefined` or indexed access bugs.
3. Pass `autoWrapReact: true` and topic-appropriate ambient preambles (`Lead`/`req`/`res` only when needed by `Theory` snippets) from `player.js` to `bindTypedPlayground`, ensuring every `roadmap-react` and `roadmap-typescript` `Theory` tab works cleanly.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/curriculum.test.mjs tests/labs.test.mjs`
Expected: PASS.

---

### Task 3: Graded Practice Labs for TypeScript, React & Frontend Frameworks (`ts-react-labs.js`, `framework-runners.js`)

**Files:**
- Create: `ts-react-labs.js`
- Create: `framework-runners.js`
- Modify: `roadmap-labs.js`, `roadmap.js`, `lesson-teaching.js`, `player.js`, `index.html`, `build-site.mjs`
- Test: `tests/labs.test.mjs`

**Interfaces:**
- Consumes: `typescript-worker.js`, `code-recorder.js`, `editor-ui.js`, `executionPlaybackMarkup`/`bindExecutionPlayback`.
- Produces:
  - `tsExercises` (15 `roadmap-typescript` + 3 `typescript` catalog graded labs with `{ starter, solution, cases, expectDiagnostic? }`)
  - `reactExercises` (21 `roadmap-react` + 6 `react`/`react-advanced` catalog graded labs with `{ starter, solution, assertions }`)
  - `frameworkExercises` + `renderFrameworkPlayground(framework, lab, key)` in `framework-runners.js` for `angular` (3), `angular-advanced` (3), `vue` (3), `svelte` (3), `solidjs` (3), `lit` (3), `web-frameworks-seminar` (3).

- [ ] **Step 1: Write failing tests for all TS, React, and Framework lab solutions**

In `tests/labs.test.mjs`:
1. Compile and execute every solution in `tsExercises` against its test cases; assert 100% pass (and verify starter code fails as expected).
2. Compile every solution in `reactExercises` and verify exported component/symbol compiles cleanly under strict TSX checking.
3. Run `framework-runners.js` transform/runtime evaluator on every lesson in `angular`, `angular-advanced`, `vue`, `svelte`, `solidjs`, `lit`, `web-frameworks-seminar` and verify expected outputs/DOM text.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/labs.test.mjs`
Expected: FAIL (`ts-react-labs.js` and `framework-runners.js` not found).

- [ ] **Step 3: Implement `ts-react-labs.js`, `framework-runners.js` and integrate into `topicLab` / `lessonSteps`**

1. Author `ts-react-labs.js`:
   - `tsExercises` for all 15 `roadmap-typescript` topics + 3 `typescript` catalog lessons (`runTsLabCase` compiles via `typescript-worker.js` and evaluates test cases + negative `@ts-expect-error` diagnostic probes).
   - `reactExercises` for all 21 `roadmap-react` topics + 6 `react`/`react-advanced` lessons (`runReactLabCase` renders in a `sandbox="allow-scripts"` iframe and executes interactive DOM/click/input assertions reporting pass/fail per case via `postMessage`).
2. Author `framework-runners.js`:
   - Deterministic pure-JS sandboxed micro-runtimes clearly labeled `"Simulated <Framework> micro-runtime"`: Angular (`signal`/`computed`/`@for`/`@empty`/event binding), Vue (`ref`/`computed`/`defineStore`/`v-model`/`v-for`), Svelte 5 (`$state`/`$derived`/`bind:value`/`onclick`/route `load` tester), SolidJS (`createSignal`/`createMemo`/`Show`/`For`), Lit (native Custom Elements + `html`/`css` reactive properties & events), and Web Frameworks Seminar (side-by-side live comparison).
3. Wire `ts-react-labs.js` and `framework-runners.js` into `roadmap-labs.js` (`topicLab`), `player.js` (`lessonSteps` for catalog courses), `index.html`, and `build-site.mjs`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/labs.test.mjs tests/curriculum.test.mjs`
Expected: PASS.

---

### Task 4: Complete HTML, CSS & Offline Web Previews + DOM Assertions

**Files:**
- Modify: `roadmap.js:40-58`, `workshops.js`, `lessons.js`, `app.js:128-193`
- Test: `tests/curriculum.test.mjs`, `tests/labs.test.mjs`

**Interfaces:**
- Consumes: `preview-recorder.js`, `bindEditor` (`app.js`).
- Produces: `roadmapHtmlFixtures` (covering all 12 `roadmap-html` topics), expanded `roadmapCssFixtures` (covering all 17 `roadmap-css` topics), offline simulated Cache API / `localStorage` / WebVTT preview fixtures for `modern-web-development` lessons 4, 10, 11, and generalized `checkPreviewAssertions(checks)` inside `bindEditor`.

- [ ] **Step 1: Write failing tests verifying 100% live preview coverage on HTML, CSS & `modern-web-development`**

In `tests/curriculum.test.mjs`, assert:
- All 12 `roadmap-html` topics have `edit: true` on `Practice` and non-empty preview HTML.
- All 17 `roadmap-css` topics have `edit: true` on `Practice` and non-empty preview `<style>` + fixture markup.
- All 12 lessons of `modern-web-development` have interactive previews (`live` or `lab: 'html'`) and automated assertion definitions on core HTML/CSS/ARIA workshops.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/curriculum.test.mjs`
Expected: FAIL (`roadmap-html` has 4/12, `roadmap-css` has 7/17, `modern-web-development` has 9/12).

- [ ] **Step 3: Add missing HTML/CSS fixtures, simulated Cache/Storage/WebVTT previews, and generalized preview checks**

1. Populate `roadmapHtmlFixtures` and `roadmapCssFixtures` in `roadmap.js` for all remaining 8 HTML and 10 CSS topics (with realistic preview snippets for semantic landmarks, SEO `<title>` simulator, `<img>` dimensions, ARIA live region, SVG/Canvas, Shadow DOM, units, typography, responsive container/media toggle, cascade layers, CSS variables, Tailwind-like utility demo).
2. Add simulated in-iframe Cache API fixture for `modern-web-development` lesson 4 (`Read an offline copy` with an `"Offline mode"` checkbox), simulated reloadable storage harness for lesson 10 (`Store a reading preference`), and SVG/HTML timeline cue simulator for lesson 11 (`Give a video a caption track`).
3. Generalize `bindEditor(..., checkConfig)` in `app.js` so automated in-frame assertions (DOM queries, `getComputedStyle`, keyboard/focus checks, ARIA attributes) run on HTML/CSS/ARIA workshops via `postMessage`, not just `testCourseFinder`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/curriculum.test.mjs tests/labs.test.mjs`
Expected: PASS.

---

### Task 5: Node.js Virtual Sandbox Worker (`node-runner.js` & `node-worker.js`)

**Files:**
- Create: `node-worker.js`
- Create: `node-runner.js`
- Modify: `roadmap-labs.js`, `roadmap.js`, `player.js`, `index.html`, `build-site.mjs`
- Test: `tests/labs.test.mjs`

**Interfaces:**
- Consumes: `acorn` (`vendor/acorn/acorn.js`), `code-recorder.js`, `executionPlaybackMarkup`/`bindExecutionPlayback`.
- Produces:
  - `node-worker.js`: isolated Web Worker providing virtual modules `node:fs`, `node:fs/promises`, `node:readline`, `node:path`, `node:http` (`createServer` capturing handler so tests can invoke `await request(method, url, { body, headers })`), mini `express` (`Router`, `app.get/post/use`, `next`, `req.params/query/body`, `res.status/json/send`), and in-memory `prisma` client.
  - `nodeExercises`: graded labs for `nodejs` catalog (3 lessons) + core `roadmap-node` topics (`What Node.js is`, `Modules in Node`, `Files and paths`, `A raw HTTP server`, `Express: routes`, `Express: middleware`, `REST API design`, `Validating input`, `Connecting a database with Prisma`, `Authentication: passwords and JWT`, `Error-handling middleware`, `Configuration and environments`, `Testing an API`, `Streams`, `Security and rate limiting`).

- [ ] **Step 1: Write failing tests for Node virtual modules & all `nodeExercises` solutions**

In `tests/labs.test.mjs`, test `executeNodeModule(source, testHarness)` on every solution in `nodeExercises` (plus negative checks like hanging middleware missing `next()` timing out gracefully and path joining across POSIX/win32), verifying exact HTTP status codes, JSON bodies, stream totals, and `prisma` CRUD state.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/labs.test.mjs`
Expected: FAIL (`node-runner.js` not found).

- [ ] **Step 3: Implement `node-worker.js`, `node-runner.js` and wire into `topicLab` + `nodejs` catalog**

1. Implement virtual `node:*`, `express`, and `prisma` shims inside `node-worker.js`, rewriting ES `import` / CJS `require` cleanly (supporting `async`/`await`, `for await`, and Acorn execution trace recording via `code-recorder.js`).
2. Add `nodeExercises` and UI runner (`Simulated Node.js sandbox`) in `node-runner.js` with Request Tester (method, path, JSON body) for HTTP/Express topics and `"Check cases"` grading.
3. Wire into `topicLab` (`roadmap-labs.js`), `nodejs` catalog lessons (`player.js`), `index.html`, and `build-site.mjs`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/labs.test.mjs`
Expected: PASS.

---

### Task 6: SQL `EXPLAIN QUERY PLAN` + Core Interactive Simulators (`simulators.js`, `sql-trace-worker.js`)

**Files:**
- Modify: `sql-trace-worker.js`, `roadmap-labs.js`
- Create: `simulators.js`
- Modify: `roadmap.js`, `player.js`, `player.css`, `index.html`, `build-site.mjs`
- Test: `tests/labs.test.mjs`

**Interfaces:**
- Consumes: `tracePanel` / `bindTracePanel` (`dsa-traces.js`), `vendor/sql-js/worker.sql-asm.js`, `roadmapContent`.
- Produces:
  - Extended `sql-trace-worker.js` returning `queryPlan` (`EXPLAIN QUERY PLAN`) + row scan counters when requested.
  - `topicSimulator(trackSlug, topicTitle)` in `simulators.js` returning interactive simulator configs (`markup`, `bind(container)`, `trace?`) for:
    - **Foundations:** Git DAG & Staging Explorer, Terminal CWD Navigator, Call-Stack Breakpoint Stepper, TCP/TLS/HTTP/WebSocket Sequence
    - **Databases:** `EXPLAIN` Index vs. Full-Scan Lab (1,000-row seeded table), Transaction Isolation/Lock Interleaver, Redis TTL/Eviction Simulator, JSONB Query Lab
    - **System Design (6 engines):** Back-of-the-Envelope Estimator, Token Bucket & Sliding Window Rate Limiter, Consistent Hashing Ring, Cache-Aside/Write-Through/TTL Simulator, Replication Lag / Quorum / CAP Partition Simulator, Queue / Outbox / Saga / Circuit Breaker State Machine
    - **Engineering:** Dockerfile Layer Cache Analyzer, CI/CD Gate Simulator, OWASP Broken Access Control Fixer, Testing Pyramid / Safe-Refactoring Diff Check

- [ ] **Step 1: Write failing tests for all deterministic simulator state engines and SQL `EXPLAIN` behavior**

In `tests/labs.test.mjs`:
1. Execute `EXPLAIN QUERY PLAN` via `vendor/sql-js/worker.sql-asm.js` in Node on a 1,000-row `leads` table before and after `CREATE INDEX idx_leads_status ON leads(status)`, asserting `SCAN` -> `SEARCH ... USING INDEX`.
2. Test every pure simulator model function in `simulators.js`: Git DAG (`stage`/`commit`/`branch`/`merge`), Token Bucket (`allow`/`reject` bursts), Consistent Hashing (fraction of keys moved when adding a node < modulo hashing), Cache Invalidation stale window, Quorum (`W + R > N`), Dockerfile cache layer invalidation line, and OWASP auth fix check.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/labs.test.mjs`
Expected: FAIL (`simulators.js` not found).

- [ ] **Step 3: Implement `simulators.js`, upgrade `sql-trace-worker.js`, and wire into `roadmap.js` & `player.js`**

1. Upgrade `sql-trace-worker.js` to capture `EXPLAIN QUERY PLAN` rows when `explain: true` and return `{ result, lines, plan }` without altering existing SQLite lab behavior.
2. Implement the ~18 deterministic simulator engines + interactive controls in `simulators.js` with `aria-live` status updates, SVG/bar visualizations matching `player.css` tokens, and interactive verification prompts on `Observe` / `Compare` / `Practice` steps.
3. Wire `topicSimulator(track.slug, topic.title)` into `roadmapLesson()` (`roadmap.js`), `renderLesson()` (`player.js`), `index.html`, and `build-site.mjs`, while leaving remaining conceptual/ops topics cleanly on `ScenarioCheck` + reflection exercises.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/labs.test.mjs tests/curriculum.test.mjs`
Expected: PASS.

---

### Task 7: Author the 5 Missing Oblicum Online Courses Locally (`online-courses.js`)

**Files:**
- Create: `online-courses.js`
- Modify: `web-topics.js`, `player.js:1-18`, `course-checkpoints.js`, `lesson-scenarios.js`, `teaching-notes.js`, `index.html`, `build-site.mjs`
- Test: `tests/curriculum.test.mjs`, `tests/labs.test.mjs`

**Interfaces:**
- Consumes: `addWebTopic` (`web-topics.js`), `comparisonLesson` (`web-topics.js`), `ts-react-labs.js`, `roadmap-labs.js`.
- Produces:
  - 5 new local courses (`online-html` *"HTML Foundations"*, `online-accessibility` *"Accessibility"*, `online-react` *"React Essentials"*, `online-typescript` *"TypeScript Essentials"*, `online-postgresql` *"PostgreSQL Essentials"*) mapped 1-to-1 with `onlineReferences` alongside existing `modern-css`, `practical-javascript` (`online: 'javascript'`), and `browser-apis` (`online: 'web-apis'`).
  - Updated `renderOnline()` (`?view=online` in `player.js`) displaying the 8 local online courses prominently with a link to `?view=all` and embedded DOM accessibility auditor inside `online-accessibility` previews.

- [ ] **Step 1: Write failing tests for 8-course online parity and zero title/checkpoint gaps**

In `tests/curriculum.test.mjs`:
1. Assert `courses.filter(c => c.online).length === 8` and every `slug` in `onlineReferences` (`html`, `modern-css`, `web-apis`, `accessibility`, `javascript`, `react`, `typescript`, `postgresql`) matches exactly one course's `c.online`.
2. Assert all 8 online courses have distinct `c.title` values (no collisions with `catalog.js`), 3–4 lessons each, and 100% entries in `itemsByCourse` (`courseCheckpoints`), `lessonScenarios`, and `teachingNotes`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/curriculum.test.mjs`
Expected: FAIL (`courses.filter(c => c.online).length === 3`).

- [ ] **Step 3: Author `online-courses.js`, Accessibility auditor, checkpoints/scenarios, and update `renderOnline()`**

1. Write `online-courses.js` using `addWebTopic` + interactive labs (`html`, `tsx`, `ts`, `sql`) for `online-html`, `online-accessibility` (including an embedded DOM contrast/focus/ARIA-name/landmark audit helper inside the preview), `online-react`, `online-typescript`, and `online-postgresql`.
2. Add corresponding checkpoints in `course-checkpoints.js`, scenarios in `lesson-scenarios.js`, and teaching notes in `teaching-notes.js`.
3. Update `renderOnline()` in `player.js` so each of the 8 `onlineReferences` cards opens `?course=<localSlug>` directly (displaying the 8 local online courses cleanly + `"Browse all 32 courses →"`), while `outline()` retains `"Oblicum's online ... course ↗"` under `Further study`.
4. Add `online-courses.js` to `index.html` and `build-site.mjs`.

- [ ] **Step 4: Run full Phase 3 verification**

Run: `node build-site.mjs` and `node --test tests/curriculum.test.mjs tests/labs.test.mjs tests/core.test.mjs`
Expected: PASS across all tests and `dist/` build.
