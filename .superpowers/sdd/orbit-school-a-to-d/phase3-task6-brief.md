# Phase 3 Task 6 Brief: SQL `EXPLAIN QUERY PLAN` & ~18 Core Interactive Simulators (`simulators.js`, `sql-trace-worker.js`)

## Goal
Upgrade `sql-trace-worker.js` to return `EXPLAIN QUERY PLAN` diagnostics when requested, build `simulators.js` with ~18 deterministic, accessible interactive simulators across `Foundations`, `Databases`, `System Design`, and `Engineering Practices`, and wire `topicSimulator(trackSlug, topicTitle)` cleanly into `roadmap.js` and `player.js`.

## Files
- Modify: `sql-trace-worker.js`, `roadmap-labs.js`, `roadmap.js`, `player.js`, `player.css`, `router.js`, `sw.js`, `build-site.mjs`, `tests/helpers/load-site.mjs`
- Create: `simulators.js`
- Modify Tests: `tests/labs.test.mjs`, `tests/curriculum.test.mjs`, `tests/core.test.mjs`

## Interfaces
- `sql-trace-worker.js`:
  - Existing `{ seed, source }` behavior MUST stay 100% backward-compatible.
  - When `explain: true` is passed in message (`{ seed, source, explain: true }`):
    - Also inspect `EXPLAIN QUERY PLAN` on query statements (`SELECT`/`WITH`) after running any preceding DDL/DML statements in `source` (like `CREATE INDEX`), returning `{ result, lines, plan }` where `plan` is an array of `{ statement, details: string[], usesIndex: boolean, scanType: 'INDEX' | 'SCAN' }`.
- `simulators.js`:
  - Pure deterministic state-machine/calculator functions (exported cleanly in global/VM scope for unit tests and interactive UI):
    1. **Foundations:**
       - `createGitSim()` / `stepGitSim(state, command)` (`edit`, `git add`, `git commit -m ...`, `git branch <name>`, `git switch <name>`, `git merge <name>`)
       - `createTerminalSim()` / `runTerminalCommand(state, command)` (`pwd`, `ls`, `cd`, `mkdir`, `touch`, `cat`)
       - `createDebuggerSim()` / `stepDebugger(state, action)` (`step-over`, `step-into`, `step-out`, `continue`, `toggle-bp`)
       - `simulateProtocolSequence(protocol, opts)` (`tcp`, `udp`, `tls`, `http`, `websocket`)
    2. **Databases:**
       - `buildExplainSeedSql(rowCount = 1200)` + `explainSqlInContext(db, createIndex)` (1,000+ rows seeded `leads` table showing `SCAN` before index -> `SEARCH ... USING INDEX` after `CREATE INDEX`)
       - `simulateTransactionSchedule(isolation, mode)` (`READ COMMITTED` vs `SERIALIZABLE`, interleaved/row-lock outcomes)
       - `createRedisSim(maxKeys, policy)` / `stepRedisCommand(state, cmd)` (`SET`, `GET`, `TTL`, `TICK`, eviction tracking)
       - `queryJsonbLeads(leads, query)` (relational vs JSONB `@>` / `->>` + GIN index lookup cost)
    3. **System Design (6 core engines):**
       - `estimateSystemCapacity({ dau, requestsPerUser, peakMultiplier, payloadBytes, retentionDays })` -> `{ avgQps, peakQps, bandwidthMbps, storageGb }`
       - `simulateRateLimit({ algorithm, capacity, refillPerSec, windowSec, arrivalsMs })` -> `{ allowedCount, rejectedCount, events }`
       - `simulateConsistentHash({ nodes, vnodes, keys, addNode, removeNode })` -> `{ movedKeys, movedFraction, moduloMovedFraction, ring }`
       - `simulateCacheStrategy({ strategy, ttlSec, events })` -> `{ hits, misses, staleReads, dbReads, timeline }`
       - `simulateQuorumAndPartition({ n, w, r, replicationLagMs, partitioned })` -> `{ strongConsistency: boolean, staleReadRisk: boolean, capOutcome }`
       - `simulateCircuitBreaker({ failureThreshold, resetAfterMs, events })` (`CLOSED`/`OPEN`/`HALF_OPEN`) & `simulateOutboxSaga({ failBroker, failStep2 })`
    4. **Engineering Practices:**
       - `analyzeDockerfileCache(lines, changedFile)` -> `{ totalLayers, invalidatedFromLine, cachedLayers, rebuiltLayers }`
       - `simulateCiPipeline({ failStage, cancelInProgress })` -> `{ deployAllowed, stageResults }`
       - `checkOwaspAccessFix(code)` -> `{ passed, issues }` (checks ownership check `ownerId` + `403`/rejection + no direct unsafe interpolation)
       - `evaluateTestingMix({ unit, integration, e2e })` & `verifySafeRefactor(code)`
  - UI & Routing API:
    - `topicSimulator(trackSlug, topicTitle)`: returns simulator config `{ id, title, description, kind, markup(), bind(container, options) }` for the ~18 covered topics across `foundations`, `databases`, `system-design`, and `engineering`, or `null` for purely conceptual/ops topics (which retain `ScenarioCheck` + reflection exercises per Option 1).
    - `simulatorMarkup(sim)`: accessible `<section class="sim-panel">` with `aria-live="polite"` status, controls (sliders/buttons/inputs), SVG/bar visualizers matching `player.css` tokens, and an interactive `"Verify challenge"` prompt.
    - `bindSimulator(sim, options = {})`: attaches listeners with `{ signal }` (`AbortSignal` cleanup!).
- Integration:
  - `roadmap.js`: attach `simulator = topicSimulator(track.slug, topic.title)` on `Observe`/`Compare` (or `Practice` when `lab` is absent) in `roadmapLesson()`.
  - `player.js`: render `simulatorMarkup(current.simulator)` inside `.example-stack` and bind `bindSimulator(current.simulator, { signal })` in `renderLesson()`.
  - `player.css`: add responsive, theme-token-aware styles (`.sim-panel`, `.sim-controls`, `.sim-visual`, `.sim-bars`, `.sim-ring`, `.sim-layers`, `.sim-status`) supporting light and dark themes.
  - Register `'simulators.js'` in `router.js` (`LAZY_CURRICULUM_SCRIPTS` + `SCRIPT_LOADED_PROBES`), `sw.js` (`SHELL_ASSETS`), `build-site.mjs` (`SITE_RUNTIME_ASSETS`), `tests/helpers/load-site.mjs` (`ALL_CURRICULUM_FILES`), and update `tests/core.test.mjs` `LAZY_CURRICULUM_SCRIPTS.length` expectation cleanly.

## Requirements & TDD Steps
1. **RED:** Add tests in `tests/labs.test.mjs` and `tests/curriculum.test.mjs`:
   - In `tests/labs.test.mjs`:
     - Load `vendor/sql-js/worker.sql-asm.js` in Node (`require` / asm module) to run `EXPLAIN QUERY PLAN SELECT * FROM leads WHERE status = 'NEW'` on a 1,200-row `leads` table before and after `CREATE INDEX idx_leads_status ON leads(status)`, asserting `SCAN` before index creation and `SEARCH ... USING INDEX` after index creation! Also verify `sql-trace-worker.js` handles `{ explain: true }` in a mocked worker harness cleanly.
     - Test ALL pure simulator engines in `simulators.js`: Git DAG (`git add`/`commit`/`branch`/`switch`/`merge`), Terminal CWD (`cd`/`mkdir`/`pwd`), Debugger breakpoints, Protocol sequence, Transaction isolation, Redis LRU/TTL eviction, JSONB query, Scale estimator, Token Bucket & Sliding Window rate limiter, Consistent Hashing (`movedFraction < moduloMovedFraction`), Cache invalidation stale-read window, Quorum (`W + R > N`), Circuit Breaker (`CLOSED` -> `OPEN` -> `HALF_OPEN`) + Outbox/Saga, Dockerfile cache layer invalidation line, CI/CD gate failure, OWASP broken access control fix (starter fails, fixed passes), and Testing pyramid / safe refactor.
     - Test `bindSimulator` DOM rendering and `AbortSignal` cleanup.
   - In `tests/curriculum.test.mjs`:
     - Verify `topicSimulator` returns interactive simulator configs across the ~18 covered topics in `foundations`, `databases`, `system-design`, and `engineering`, while purely conceptual topics (`Linux servers and SSH`, `Processes, threads and memory`, `NoSQL and MongoDB`, `Domain-driven design basics`, `Infrastructure as code`, `Incident handling and postmortems`) keep `ScenarioCheck` + reflection Practice without breaking.
2. Run `node --test tests/labs.test.mjs tests/curriculum.test.mjs` and confirm it FAILS (`simulators.js` / `topicSimulator` not defined).
3. **GREEN:** Implement `simulators.js`, upgrade `sql-trace-worker.js`, wire `roadmap.js`, `player.js`, `player.css`, `router.js`, `sw.js`, `build-site.mjs`, `tests/helpers/load-site.mjs`.
4. Run `node --test tests/labs.test.mjs tests/curriculum.test.mjs tests/core.test.mjs` and `node build-site.mjs` and verify ALL pass cleanly.

## Global Constraints
- Pure static output in `dist/`; zero external npm runtime downloads.
- Never alter `roadmap-content.js`.
- Label SQLite / simulated runtimes honestly (`SQLite equivalent` / `Simulated ...`).
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/phase3-task6-report.md`.
