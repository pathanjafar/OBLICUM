# Phase 2: Progress Unification, Backup & Cross-Device Sync Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unify lesson completion and checkpoint state in a backward-compatible progress layer, and add offline JSON export/import backup, compressed URL-hash code snapshot sharing, and optional zero-backend GitHub Gist sync.

**Architecture:** Extract `localStorage` reading/aggregation into `progress.js` (leaving every existing `orbit.*` and `orbit-school.*` key name untouched) and implement portable serialization, compression, validation, merge logic, and Gist REST operations in `sync.js`, surfaced via a Sync/Offline modal or `?view=sync` route and playground `"Share code link"` buttons.

**Tech Stack:** Vanilla Browser JS, `CompressionStream` / `DecompressionStream` (with base64url fallback), Fetch API (`https://api.github.com/gists`), Node.js `v24.7.0` (`node:test`).

**Spec:** [docs/superpowers/specs/2026-12-14-orbit-school-a-to-d-design.md](../specs/2026-12-14-orbit-school-a-to-d-design.md)

## Global Constraints
- Zero backend server; deployments remain static `dist/`.
- Never alter or invalidate existing `localStorage` keys (`orbit-school.saved.v1`, `orbit-school.completed.<slug>`, `orbit.plan.*`, `orbit.roadmap.project.v1*`, `orbit.work.*`, `orbit-theme`).
- Never include any GitHub Personal Access Token inside exported JSON backups, URL snapshots, or Gist payloads; only store `orbit.`/`orbit-school.` keys on import (reject unknown prefixes to avoid prototype pollution or storage injection).
- Cap `#snapshot=` URL hash payloads at 16 KB so browsers and sharing links never break.

## Review Focus
1. **Malicious or malformed JSON import payload:** Importing a file missing `schema === "orbit-school.backup.v1"`, containing non-string values, `__proto__` keys, or non-`orbit.` prefixes must fail cleanly with a readable validation error without mutating `localStorage`. (Pinned in Task 2)
2. **Merge conflict resolution on JSON import / Gist pull:** Merging must union `orbit-school.saved.v1`, `orbit-school.completed.*`, and `orbit.roadmap.project.v1` sets, prefer `'passed'` over `'retry'` on checkpoints, and avoid overwriting a non-empty local draft with an empty imported draft. (Pinned in Task 2 & Task 4)
3. **Accidental overwrite when opening a `#snapshot=` shared link:** Loading a shared playground link must prompt/confirm before overwriting a non-empty local draft, while preserving the old draft in a one-step undo/backup key. (Pinned in Task 3)
4. **GitHub token hygiene:** Exported backups and uploaded Gists must explicitly exclude `orbit.sync.token` / `sessionStorage` PATs, and `"Disconnect & forget token"` must wipe both `localStorage` and `sessionStorage`. (Pinned in Task 4)
5. **Fallback when `CompressionStream` is absent:** Encoding and decoding snapshots must fall back cleanly to UTF-8 base64url encoding/decoding so older/minimal JS runtimes still round-trip snapshots. (Pinned in Task 3)

---

### Task 1: Unified Progress Aggregator (`progress.js`)

**Files:**
- Create: `progress.js`
- Modify: `index.html`, `app.js`, `player.js`, `learning-plan.js`, `build-site.mjs`
- Test: `tests/core.test.mjs`

**Interfaces:**
- Consumes: `courses`, `lessons`, `learningPaths`, `coursePlans`, `checkpointKeys`, `leadTrackerPhases`, `localStorage`.
- Produces:
  - `getCourseProgress(slug, storage?)` -> `{ completedCount, totalLessons, checkpointsPassed, checkpointsTotal, percent }`
  - `getOverallProgress(storage?)` -> `{ webCompleted, webTotal, onlineCompleted, onlineTotal, roadmapCompleted, roadmapTotal, milestonesDone, milestonesTotal }`
  - `getLastActivity(storage?)` -> `{ goal, courseSlug, lessonIndex, step, title } | null`

- [ ] **Step 1: Write failing tests for progress aggregation**

In `tests/core.test.mjs`, create a mock `Storage` map containing `orbit-school.completed.typescript: "[0,2]"`, `orbit.plan.course-typescript.typescript.Narrow a result before using it.check: "passed"`, `orbit.plan.goal: "web"`, `orbit.plan.web.last: "orbit.plan.web.roadmap-javascript.Functions"`, and assert exact values returned by `getCourseProgress('typescript', storage)`, `getOverallProgress(storage)`, and `getLastActivity(storage)`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/core.test.mjs`
Expected: FAIL (`getCourseProgress is not defined`).

- [ ] **Step 3: Implement `progress.js` and sync completion/recall hooks**

1. Implement `getCourseProgress`, `getOverallProgress`, and `getLastActivity` in `progress.js`.
2. In `player.js`: when both the lesson quiz (if any) and the recall checkpoint (`planRecallMarkup`) pass on the `Review` step, also mark the lesson completed (`completed.add(index); persist(progressKey, completed)`) while keeping the manual toggle button working for lessons without recall/quiz requirements.
3. Add `progress.js` to `index.html` and `build-site.mjs`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/core.test.mjs`
Expected: PASS.

---

### Task 2: Validated JSON Backup Export, Preview Diff & Smart Merge Import (`sync.js`)

**Files:**
- Create: `sync.js`
- Modify: `index.html`, `router.js`, `app.js`, `styles.css`, `build-site.mjs`
- Test: `tests/core.test.mjs`

**Interfaces:**
- Consumes: `progress.js`, `offlineCacheManager` (`offline-cache.js`), `localStorage`.
- Produces:
  - `exportProgressBackup(storage?)` -> `{ schema: 'orbit-school.backup.v1', exportedAt: string, data: Record<string, string> }`
  - `validateBackupPayload(raw)` -> `{ ok: true, payload } | { ok: false, error: string }`
  - `summarizeBackupDiff(payload, storage?)` -> `{ addedCompleted, addedCheckpoints, updatedDrafts, newKeys }`
  - `applyBackupImport(payload, mode: 'merge' | 'replace', storage?)` -> `{ appliedKeys: number }`

- [ ] **Step 1: Write failing tests for backup schema validation, sanitization, and merge semantics**

In `tests/core.test.mjs`:
1. Assert `exportProgressBackup` omits `orbit.sync.token` and non-Orbit keys.
2. Assert `validateBackupPayload` rejects invalid `schema`, non-object `data`, `__proto__` keys, and keys not starting with `orbit-school.` or `orbit.`.
3. Assert `applyBackupImport(..., 'merge')` unions `orbit-school.completed.*` and `orbit-school.saved.v1` JSON array sets, keeps `'passed'` over `'retry'` on `.check` keys, and keeps non-empty local drafts over empty imported drafts.
4. Assert `applyBackupImport(..., 'replace')` clears existing `orbit.`/`orbit-school.` keys (except `orbit.sync.token`) before writing imported keys.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/core.test.mjs`
Expected: FAIL (`exportProgressBackup is not defined`).

- [ ] **Step 3: Implement backup export/import + `?view=sync` UI in `sync.js` and wire nav/tools button**

1. Write pure serialization, validation, diff summary, and merge/replace helpers in `sync.js`.
2. Add `renderSyncView()` for `?view=sync` with:
   - **Export JSON** download button (`orbit-school-backup-YYYY-MM-DD.json`)
   - **Import JSON** file picker displaying `summarizeBackupDiff` before offering **Merge** or **Replace**
   - **Offline runtime cache controls** wired to `offlineCacheManager` (`offline-cache.js` from Phase 1).
3. Add a compact `"Sync"` link/button in the header `.tools` bar (`index.html`) and register `?view=sync` in `router.js` / `app.js`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/core.test.mjs`
Expected: PASS.

---

### Task 3: Compressed URL-Hash Code Snapshot Sharing (`sync.js`, Playgrounds)

**Files:**
- Modify: `sync.js`, `app.js`, `code-recorder.js`, `roadmap-labs.js`, `python-playground.js`, `player.js`, `player.css`
- Test: `tests/core.test.mjs`

**Interfaces:**
- Consumes: Playground draft keys and editor controls (`editor-ui.js`).
- Produces:
  - `encodeCodeSnapshot({ course, lesson, step, code, input }): Promise<string>` (prefix `v1:` or `raw:`, max 16 KB check)
  - `decodeCodeSnapshot(hash: string): Promise<{ course, lesson, step, code, input } | null>`
  - `attachSnapshotShareButton(container, getter)` (adds `"Share code link"` to playgrounds)

- [ ] **Step 1: Write failing tests for snapshot encode/decode round-trip and 16 KB guard**

In `tests/core.test.mjs`:
1. Assert `encodeCodeSnapshot` -> `decodeCodeSnapshot` restores `{ course, lesson, step, code, input }` accurately including Unicode text.
2. Assert fallback path (`raw:` base64url when `CompressionStream` is undefined) round-trips identically.
3. Assert payloads exceeding 16 KB throw a descriptive length error instead of producing broken URLs.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/core.test.mjs`
Expected: FAIL (`encodeCodeSnapshot is not defined`).

- [ ] **Step 3: Implement snapshot encoding/decoding and prompt-before-overwrite UI**

1. Add `encodeCodeSnapshot` / `decodeCodeSnapshot` in `sync.js` (using `CompressionStream('deflate-raw')` when available, UTF-8 base64url fallback otherwise, enforcing 16,384-byte limit).
2. Add `"Share code link"` action to HTML (`app.js`), TS/React (`code-recorder.js`), JS/SQL (`roadmap-labs.js`), and Python (`python-playground.js`) editors copying `?course=...&lesson=...&step=...#snapshot=...` to clipboard (with fallback visible input).
3. In `renderLesson` (`player.js`), detect `location.hash.startsWith('#snapshot=')`; show an inline non-blocking banner *"Load shared code into editor?"* with **Load snapshot** (saves previous draft into `orbit.snapshot.backup` before applying) and **Dismiss** buttons.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/core.test.mjs`
Expected: PASS.

---

### Task 4: Optional Client-Side GitHub Gist Sync (`sync.js`)

**Files:**
- Modify: `sync.js`, `styles.css`
- Test: `tests/core.test.mjs`

**Interfaces:**
- Consumes: `exportProgressBackup`, `applyBackupImport`, `summarizeBackupDiff` (`sync.js`).
- Produces:
  - `gistSyncClient(fetchImpl)` returning `{ push({ token, gistId, storage }), pull({ token, gistId, storage }), storeToken(token, remember), clearToken() }`.

- [ ] **Step 1: Write failing tests with mocked `fetch` for GitHub Gist push, pull-merge, and token hygiene**

In `tests/core.test.mjs`:
1. Mock `fetch` for `POST https://api.github.com/gists` (first push without `gistId`): verify `Authorization: Bearer ...`, filename `orbit-school-progress.json`, `public: false`, returned `gistId` saved, and token NEVER appears inside the uploaded JSON content.
2. Mock `fetch` for `GET https://api.github.com/gists/:id` followed by `PATCH`: verify `pull` merges remote completed lessons with local ones without losing local-only lessons.
3. Verify `clearToken()` deletes token from both `localStorage` and `sessionStorage`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/core.test.mjs`
Expected: FAIL (`gistSyncClient is not defined`).

- [ ] **Step 3: Implement `gistSyncClient` and UI controls in `renderSyncView()`**

1. Implement `gistSyncClient(fetchImpl = fetch)` in `sync.js` with clear error messages for HTTP 401/403/404 and missing `orbit-school-progress.json` file in Gist.
2. Add the GitHub Gist Sync section to `renderSyncView()` with PAT password input, `"Remember token in this browser"` opt-in checkbox, Gist ID input, **Push & Create/Update Gist**, **Pull & Merge**, **Disconnect & forget token**, and `lastSyncedAt` timestamp.

- [ ] **Step 4: Run Phase 2 test suite & build**

Run: `node build-site.mjs` and `node --test tests/curriculum.test.mjs tests/core.test.mjs`
Expected: PASS; `dist/` includes `progress.js` and `sync.js`.
