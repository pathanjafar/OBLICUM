# Phase 2 Task 1 Brief: Unified Progress Aggregator (`progress.js`)

## Goal
Create `progress.js` to compute per-course/track progress, overall category progress across Web Path, Online courses, Full-Stack Roadmap, and Lead Tracker milestones, and last-active resume location without altering any existing `localStorage` key names, and sync passing recall checkpoints on the lesson Review step with lesson completion.

## Files
- Create: `progress.js`
- Modify: `index.html`, `player.js`, `build-site.mjs`, `tests/helpers/load-site.mjs`, `tests/core.test.mjs`

## Interfaces
- `progress.js` consumes: `courses`, `lessons`, `learningPaths`, `coursePlans`, `checkpointKeys`, `itemsByCourse`, `roadmapTracks`, `leadTrackerPhases`, `localStorage` (guarding safely if lazy roadmap/plan globals are not yet loaded).
- `progress.js` produces:
  - `getCourseProgress(slug: string, storage = localStorage)` -> `{ completedCount: number, totalLessons: number, checkpointsPassed: number, checkpointsTotal: number, percent: number }` (uses `orbit-school.completed.<slug>` deduplicated against valid lesson indexes `0..totalLessons-1`, plus checkpoint `.check === 'passed'` statuses via `itemsByCourse` + `checkpointKeys` or fallback scan if needed; `percent` rounded 0..100 based on completed lessons when `totalLessons > 0`).
  - `getOverallProgress(storage = localStorage)` -> `{ webCompleted, webTotal, onlineCompleted, onlineTotal, roadmapCompleted, roadmapTotal, milestonesDone, milestonesTotal }` computed dynamically from `courses` (`!c.roadmap && !c.online` -> Web Path lessons, `c.online` -> Online lessons, `c.roadmap` -> Roadmap lessons) and `leadTrackerPhases.length` (from `orbit.roadmap.project.v1` JSON array set of valid milestone indices).
  - `getLastActivity(storage = localStorage)` -> `{ goal: string, courseSlug: string, lessonIndex: number, step: number, title: string } | null` reading `orbit.plan.goal` and `orbit.plan.<goal>.last`, matching against `activePlan(goal)?.lessons` (never blindly splitting on `.` because titles like `'Node.js'` contain dots!) and reading `orbit.plan.<goal>.<slug>.<title>.step`.
- `player.js`:
  - In `renderLesson` Review recall handler (`planRecallMarkup`): when `result === 'passed'` AND (`!q` OR the Review quiz is already passed / completed), call `complete()` so passing the Review transfer checkpoint keeps lesson completion synchronized (while leaving the manual `#finish-step` button intact).

## Requirements & TDD Steps
1. **RED:** Add tests in `tests/core.test.mjs` loading `progress.js` alongside curriculum globals:
   - Populate a mock `Storage` with `orbit-school.completed.typescript: "[0,2]"`, `orbit.plan.course-typescript.typescript.Narrow a result before using it.check: "passed"`, `orbit.roadmap.project.v1: "[0,1]"`, `orbit.plan.goal: "web"`, `orbit.plan.web.last: "orbit.plan.web.roadmap-javascript.Functions"`, `orbit.plan.web.roadmap-javascript.Functions.step: "3"`.
   - Assert exact return values of `getCourseProgress('typescript', storage)` (`completedCount: 2, totalLessons: 3, checkpointsPassed: 1, checkpointsTotal: 3, percent: 67`), `getOverallProgress(storage)` (`milestonesDone: 2, milestonesTotal: 7`, exact dynamic totals matching `courses`), and `getLastActivity(storage)` (`goal: 'web', courseSlug: 'roadmap-javascript', lessonIndex: 5, step: 3, title: 'Functions'`).
   - Also test dot-containing lesson titles (e.g. `roadmap-node` / `Next.js: App Router and server components`) in `getLastActivity` and out-of-range/corrupted JSON storage entries (never throwing, ignoring invalid indexes).
   - Test `player.js` recall checkpoint passing marks lesson complete (`orbit-school.completed.<slug>`) when no blocking quiz prevents completion.
2. Run `node --test tests/core.test.mjs` and confirm it FAILS (`getCourseProgress is not defined`).
3. **GREEN:**
   - Implement `progress.js` cleanly with safe JSON parsing (`try/catch`), index bounds clamping, and dynamic course/track totals.
   - Update `player.js` recall click handler cleanly.
   - Load `<script src="progress.js" defer></script>` in `index.html` (before `app.js`), add `'progress.js'` to `build-site.mjs` and `tests/helpers/load-site.mjs` (`ALL_CURRICULUM_FILES`).
4. Run `node --test tests/core.test.mjs tests/curriculum.test.mjs` and `node build-site.mjs` and verify ALL tests pass cleanly.

## Global Constraints
- Zero backend server; deployments remain static `dist/`.
- Never alter existing `localStorage` key names (`orbit-school.saved.v1`, `orbit-school.completed.<slug>`, `orbit.plan.*`, `orbit.roadmap.project.v1*`, `orbit.work.*`, `orbit-theme`).
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/phase2-task1-report.md`.
