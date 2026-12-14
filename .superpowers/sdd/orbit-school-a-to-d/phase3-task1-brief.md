# Phase 3 Task 1 Brief: TypeScript Ambient `.d.ts`, Virtual Module Shims & Strict TSX Checking

## Goal
Create `ts-shims.js` (ambient `.d.ts` declarations + runtime JS shims for React/TS libraries and domain components), upgrade `typescript-worker.js` to run `ts.createProgram` strict checking for `.ts` AND `.tsx`/`.jsx` with virtual `files` and smart snippet preambles, and upgrade `code-recorder.js` (`typedFrameSrcdoc` & `bindTypedPlayground`) so all `roadmap-typescript` and `roadmap-react` snippets compile and run inside the CSP-sandboxed iframe.

## Files
- Create: `ts-shims.js`
- Modify: `typescript-worker.js`, `code-recorder.js`, `sw.js`, `build-site.mjs`, `tests/helpers/load-site.mjs`
- Create/Update Test: `tests/labs.test.mjs`

## Critical Findings From `roadmap-content.js` Inspection
Keep `roadmap-content.js` snippets 100% verbatim. Your shims and compiler prep MUST account for these exact cases:
1. **4 intentional `// ✗` error snippets in `roadmap-typescript` (must produce `error` with accurate TS diagnostic line, NOT undeclared global noise):**
   - `What TypeScript is and why`: `total("499", 2)` -> Argument of type 'string' is not assignable to parameter of type 'number'.
   - `Interfaces and type aliases`: `showLead({ id: 1, name: "Asha" })` -> Property 'phone' is missing (NOTE: do NOT inject a conflicting global `interface Lead` into `Interfaces and type aliases` or `Union, literal and optional types`, because those two snippets define `interface Lead` themselves!).
   - `Union, literal and optional types`: `const t: LeadStatus = "called"` -> Type '"called"' is not assignable to type 'LeadStatus'.
   - `Template literal types`: `can("batch:archive")` -> Argument of type '"batch:archive"' is not assignable to parameter of type 'Permission'.
2. **10 valid `.ts` snippets in `roadmap-typescript` (plus `tsconfig` JSON which parses as JSON):**
   - `Typing functions`, `Generics`, `Narrowing`, `Utility types`, `Mapped and conditional types`: reference `Lead` / `LeadStatus` without declaring them -> supply them via optional ambient preamble (`ambientPreamble` or auto-detected missing domain symbols when `!hasLocalLeadDecl`) without breaking `i=2`/`i=3`.
   - `Generics` has top-level `await get<Paginated<Lead>>(...)` without `export` -> handle top-level `await` cleanly in compilation (e.g. wrap or compile as ES2022 module when `topLevelAwait` is needed) while preserving line numbers (`line >= 1`).
   - `Decorators` uses `@Controller`, `@Get`, `@UseGuards`, `JwtAuthGuard`, `@Param`, `@Entity`, `@PrimaryGeneratedColumn`, `@Column`, `LeadsService`.
   - `Declaration files` declares `declare global { interface Window { dataLayer: unknown[] } }`, `declare module "legacy-sms"`, `interface ImportMetaEnv` -> keep `window.dataLayer` and `ImportMetaEnv` OUT of base `TS_AMBIENT_LIB` so they don't clash, and pass `lib.dom.d.ts`-style minimal `Window` only cleanly via `interface Window` augmentability.
   - `Runtime validation with zod` imports `{ z } from "zod"` and uses `req.body`, `res.status(400).json(...)` with a top-level `return ...;` statement -> support `allowTopLevelReturn` (wrapping body cleanly or mapping lines) and provide `req`/`res` ambient types + `zod` module types/runtime.
3. **21 snippets in `roadmap-react` (all must compile with zero pre-emit errors under `ts.createProgram` with `jsx: ts.JsxEmit.React` and `strict: true`):**
   - Handle multi-section `Next.js: App Router and server components` (`// app/leads/LeadFilter.tsx` + `// app/api/leads/route.ts`) where `import { LeadFilter } from "./LeadFilter"` appears in the same snippet as `export function LeadFilter()` (split into virtual `files` or strip self-import conflict cleanly before `ts.createProgram`).
   - Provide ambient types for React 18 JSX (`JSX.IntrinsicElements`, `React.ReactNode`, `React.FormEvent`, `React.ChangeEvent`, hooks `useState`, `useEffect`, `useRef`, `createContext`, `useContext`, `memo`, `useMemo`, `useCallback`, `lazy`, `Suspense`), plus shimmed modules (`react`, `react-dom/client`, `react-router-dom`, `@tanstack/react-query`, `zustand`, `zustand/middleware`, `zod`, `react-hook-form`, `@hookform/resolvers/zod`, `@testing-library/react`, `@testing-library/user-event`, `./LeadCard`, `./NewLeadForm`, `./LeadFilter`, `./pages/ReportsPage`, `@/lib/db`, `@/components/ui/button`, `@/components/ui/dialog`, `@/components/ui/card`), and ambient test/snippet helpers (`test`, `vi`, `expect`, `Spinner`, `EmptyState`, `LeadList`, `LeadForm`, `ExpensiveChart`, `LeadRow`, `Props`, `RowProps`, `ModalProps`, `User`, `NewLead`, `api`, `io`, `URL`, `count`, `refresh`, `addLead`, `byScore`, `setSelected`).

## Interfaces
- `ts-shims.js` (loadable both in browser/worker via `importScripts` and in Node `vm`):
  - `TS_AMBIENT_LIB`: Record<string, string> of virtual `.d.ts` files (`playground-dom.d.ts`, `playground-modules.d.ts`, `playground-react.d.ts`).
  - `buildAmbientPreamble(source, options)`: returns virtual `.d.ts` string tailored safely to `source` (adding `Lead`/`LeadStatus` only if not declared in `source`, adding `req`/`res`/Nest/TypeORM decorators/React snippet globals when needed).
  - `prepareTypeScriptCompilation({ source, jsx, files })`: handles multi-file `Next.js` virtual file splits, top-level `return` / top-level `await` safe wrapping with `lineOffset` adjustment, and returns `{ mainFile, virtualFiles, lineOffset }`.
  - `RUNTIME_MODULE_SHIMS`: object/factory string injectable into `typedFrameSrcdoc` providing `require(name)` resolution for all shimmed modules above (including `BrowserRouter`/`MemoryRouter`, `QueryClient`/`useQuery`/`useMutation`, `zustand` `create`/`persist`, `zod` `z`, `react-hook-form` `useForm`, `@testing-library/react` `render`/`screen`, `userEvent`, `test`/`vi`/`expect`, `./LeadCard`, `./NewLeadForm`, `./LeadFilter`, `@/lib/db`, `@/components/ui/button`, `@/components/ui/dialog`).
- `typescript-worker.js`:
  - Accepts `{ source, jsx, hook, files?, ambientPreamble?, allowTopLevelReturn?, expectError? }`.
  - Runs `ts.createProgram` for BOTH `.ts` and `.tsx`/`.jsx` (`jsx: ts.JsxEmit.React, strict: true, experimentalDecorators: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, skipLibCheck: true, types: []`), using `standard-library.json` + `TS_AMBIENT_LIB` + `buildAmbientPreamble` + virtual `files`.
  - Returns `{ code, map, diagnostics }` on success, or `{ line, error }` on first `DiagnosticCategory.Error` (adjusting `line` for any wrapper `lineOffset`).
- `code-recorder.js`:
  - `typedFrameSrcdoc({ js, jsx, hook, runId, componentName, reactSources, autoWrapReact })`: injects `RUNTIME_MODULE_SHIMS` + snippet helper globals (`useState`, `useEffect`, etc. and React test runner) into the CSP-sandboxed iframe `require(name)` resolver, and if `autoWrapReact` is true and no component is exported, mounts detected component/fragment or renders test summary (`PASS`/`FAIL`) cleanly in `#typed-root` / `#typed-console`.
  - `compileTypedSource(source, jsx, hook, options = {})`: forwards optional `{ files, ambientPreamble, signal }` and terminates worker if `signal` aborts.
  - `sw.js` (`SHELL_ASSETS`), `build-site.mjs` (`SITE_RUNTIME_ASSETS`), `tests/helpers/load-site.mjs`: add `'ts-shims.js'`.

## Requirements & TDD Steps
1. **RED:** Create `tests/labs.test.mjs` with a Node `vm` helper `compileInTsWorkerHarness({ source, jsx, files, ambientPreamble })` loading `vendor/typescript/typescript.js`, `vendor/typescript/standard-library.json`, `vendor/acorn/acorn.js`, `code-recorder.js`, and `ts-shims.js` (matching `typescript-worker.js` logic):
   - Assert all 4 intentional `// ✗` snippets in `roadmap-typescript` produce `{ error, line }` with an accurate TypeScript diagnostic (not missing `Lead` or `console` errors).
   - Assert all 10 non-error `.ts` snippets in `roadmap-typescript` compile with zero pre-emit diagnostics and valid instrumented JS.
   - Assert `tsconfig and strict mode` JSON parses cleanly (`JSON.parse`).
   - Assert all 21 snippets in `roadmap-react` compile with zero pre-emit diagnostics under `ts.createProgram` (`jsx: ts.JsxEmit.React`, `strict: true`).
   - Assert `typedFrameSrcdoc` resolves shimmed `require('react-router-dom')`, `require('zod')`, `require('zustand')`, `require('@testing-library/react')` inside an `EvalError`-enforced VM without throwing `"This preview only includes React and React DOM."`.
2. Run `node --test tests/labs.test.mjs` and confirm it FAILS (`ts-shims.js` not found).
3. **GREEN:** Implement `ts-shims.js`, update `typescript-worker.js`, `code-recorder.js`, `sw.js`, `build-site.mjs`, `tests/helpers/load-site.mjs`.
4. Run `node --test tests/labs.test.mjs tests/core.test.mjs tests/curriculum.test.mjs` and `node build-site.mjs` and verify ALL pass cleanly.

## Global Constraints
- Keep `roadmap-content.js` snippets verbatim.
- Keep all preview execution inside `sandbox="allow-scripts"` iframes with CSP or isolated Web Workers.
- Pure static output in `dist/`; zero external npm runtime downloads.
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/phase3-task1-report.md`.
