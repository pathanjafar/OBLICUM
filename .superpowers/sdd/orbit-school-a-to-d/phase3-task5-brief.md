# Phase 3 Task 5 Brief: Node.js Virtual Sandbox Worker (`node-worker.js` & `node-runner.js`)

## Goal
Build an isolated Web Worker (`node-worker.js`) and UI/sandbox engine (`node-runner.js`) simulating `node:fs`, `node:fs/promises`, `node:readline`, `node:path`, `node:http`, `express`, `@prisma/client`, `zod`, `bcrypt`, `jsonwebtoken`, `express-rate-limit`, `helmet`, `cors`, and `node:stream/promises`, with **18 graded Node.js labs** (3 `nodejs` catalog + 15 `roadmap-node` topics), interactive HTTP Request Tester UI, and hard worker/middleware timeout protection.

## Files
- Create: `node-worker.js`, `node-runner.js`
- Modify: `roadmap-labs.js`, `lesson-teaching.js`, `player.js`, `router.js`, `sw.js`, `build-site.mjs`, `tests/helpers/load-site.mjs`, `tests/labs.test.mjs`, `tests/curriculum.test.mjs`

## Interfaces
- `node-runner.js` (loadable in browser, `importScripts` inside `node-worker.js` when `typeof document === 'undefined'`, and Node `vm`):
  - `createVirtualNodeRuntime(options = {})`:
    - Accepts `{ files?: Record<string, string>, env?: Record<string, string>, argv?: string[], pathMode?: 'posix' | 'win32' }`.
    - Returns `{ files, process, requireModule(specifier), invokeRequest(method, url, { headers, body, timeoutMs }), getCreatedServer(), getExpressApp(), getPrisma(), logs }`.
    - Virtual modules:
      - `'node:fs'` / `'fs'`: `readFileSync`, `writeFileSync`, `existsSync`, `mkdirSync`, `createReadStream`, `createWriteStream` (supporting async iteration `for await`, `.write()` boolean backpressure + `once(stream, 'drain')`, `.end()`).
      - `'node:fs/promises'` / `'fs/promises'`: `readFile`, `writeFile`, `mkdir`, `readdir`.
      - `'node:readline'` / `'readline'`: `createInterface({ input })` yielding lines asynchronously (`for await (const line of lines)`).
      - `'node:path'` / `'path'`: `join`, `resolve`, `basename`, `dirname`, `extname`, `.posix`, `.win32` (respecting `pathMode`).
      - `'node:http'` / `'http'`: `createServer(handler)` capturing the handler without opening real sockets (`listen` invokes callback safely and resolves immediately). `invokeRequest(method, url, opts)` feeds mock `req`/`res` returning `{ status, headers, body, json }`.
      - `'express'`: callable `express()` with `Router()`, `express.json()`, `.use(...)`, `.get/.post/.put/.patch/.delete(...)`, param parsing (`/leads/:id` -> `req.params.id`), `req.query`, `req.body`, `req.headers`, `res.status(n).json(v)` / `res.json(v)` / `res.send(v)` / `res.setHeader(k, v)`, `next(err)` routing to 4-arg error middleware `(err, req, res, next)`. If middleware fails to call `next()` or end the response within `timeoutMs` (default 400ms in test/request mode), rejects/resolves cleanly with `{ status: 504, error: 'Middleware timed out: missing next() or response.' }`.
      - `'@prisma/client'`: `PrismaClient` with in-memory `lead`, `call`, `user` collections (`create`, `findMany` with `where`/`orderBy`/`take`/`skip`/`include`, `findUnique`, `update`, `delete`, `count`).
      - `'zod'`, `'bcrypt'`, `'jsonwebtoken'`, `'express-rate-limit'`, `'helmet'`, `'cors'`, `'dotenv/config'`, `'node:stream/promises'` (`pipeline`), `'node:zlib'` (`createGzip`), `'node:events'` (`once`), `'supertest'`.
  - `transformNodeSource(source)`: cleanly rewrites ESM `import` / `export` syntax into `__require(...)` / `__exports` assignments (handling named, default, namespace imports and `export default`/`export function`/`export const`) so learner ESM and CJS snippets run seamlessly in both worker and VM harness.
  - `executeNodeModule(source, testCaseOrRequests, options)`: runs `source` inside `createVirtualNodeRuntime` (with optional `evalInContext` function for Node VM tests or `AsyncFunction` inside `node-worker.js` — NEVER running learner code in the browser main/parent thread!), executes test harness (`run` callback, HTTP requests, or exported function call), enforces timeout, and returns `{ result, responses, logs, files, error, line }`.
  - `nodeExercises`: **18** graded labs covering:
    - `nodejs` catalog (3): `Wait for a file before parsing it`, `Process records one line at a time`, `Return distinct HTTP results`.
    - `roadmap-node` (15): `What Node.js is`, `Modules in Node`, `Files and paths`, `A raw HTTP server`, `Express: routes`, `Express: middleware`, `REST API design`, `Validating input`, `Connecting a database with Prisma`, `Authentication: passwords and JWT`, `Error-handling middleware`, `Configuration and environments`, `Testing an API`, `Streams`, `Security and rate limiting`.
  - `nodeLabMarkup(lab)` & `bindNodeLab(lab, key, options)`:
    - Displays `"Simulated Node.js sandbox"` label clearly.
    - For HTTP/Express/REST/Auth/Error/RateLimit labs (`lab.httpInteractive`), renders an interactive **Request tester** (`#node-req-method`, `#node-req-path`, `#node-req-body`, `#node-req-send`) alongside `#lab-code`, `#lab-run`, `#lab-test`, `#lab-stop` (terminating worker cleanly!), `#lab-log`, `executionPlaybackMarkup('Node.js')`, and `"Share code link"`.
- `node-worker.js`:
  - `importScripts('vendor/acorn/acorn.js', 'code-recorder.js', 'node-runner.js')`.
  - Shadows `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` inside the worker to prevent network calls from learner code.
  - Executes learner code via `executeNodeModule` (instrumented with `instrumentJavaScript` when `trace: true`), posts `{ trace }` batches and final `{ result, responses, logs, files, error, line }`.
- Integration:
  - `roadmap-labs.js`: `topicLab('node', title)` returns `nodeExercises[title]`; `courseLab('nodejs', title)` returns `nodeExercises[title]`; `labMarkup` & `bindTopicLab` route `lab.language === 'Node.js'` to `nodeLabMarkup` / `bindNodeLab`.
  - `lesson-teaching.js` & `player.js`: `workedSource` renders interactive Node sandbox / `nodeLabMarkup` when `detectSourceLang` is `'node'`, and `player.js` binds `bindNodeLab` cleanly on Theory & Practice steps.
  - Add `'node-runner.js'` to `router.js` (`LAZY_CURRICULUM_SCRIPTS` + `SCRIPT_LOADED_PROBES`), `sw.js` (`SHELL_ASSETS`, along with `'node-worker.js'`), `build-site.mjs` (`SITE_RUNTIME_ASSETS`, along with `'node-worker.js'`), and `tests/helpers/load-site.mjs` (`ALL_CURRICULUM_FILES`).

## Requirements & TDD Steps
1. **RED:** Add tests in `tests/labs.test.mjs` and `tests/curriculum.test.mjs`:
   - In `tests/labs.test.mjs`:
     - Verify `Object.keys(nodeExercises).length === 18`.
     - Run `executeNodeModule` in Node `vm` on ALL 18 `nodeExercises` solutions and verify 100% pass (exact HTTP status codes `200`/`201`/`400`/`401`/`404`/`429`, JSON bodies, `prisma` CRUD state, stream sums, POSIX vs Win32 path joining, and starter failures on key exercises).
     - Verify negative checks: hanging middleware missing `next()` resolves/rejects cleanly with timeout error (no hang!), and `createServer` does not leave open handles.
   - In `tests/curriculum.test.mjs`: assert all 3 `nodejs` catalog lessons and all 15 covered `roadmap-node` topics expose interactive `Node.js` Practice labs.
2. Run `node --test tests/labs.test.mjs tests/curriculum.test.mjs` and confirm it FAILS (`nodeExercises is not defined`).
3. **GREEN:** Implement `node-runner.js`, `node-worker.js`, and wire into `roadmap-labs.js`, `lesson-teaching.js`, `player.js`, `router.js`, `sw.js`, `build-site.mjs`, `tests/helpers/load-site.mjs`.
4. Run `node --test tests/labs.test.mjs tests/curriculum.test.mjs tests/core.test.mjs` and `node build-site.mjs` and verify ALL tests pass cleanly (`dist/` includes `node-runner.js` and `node-worker.js`).

## Global Constraints
- Never execute learner code on the browser parent/main thread (`node-worker.js` Web Worker only in browser!).
- Label simulated runtime clearly (`Simulated Node.js sandbox`).
- Pure static output in `dist/`; zero external npm runtime downloads.
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/phase3-task5-report.md`.
