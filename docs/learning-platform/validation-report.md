# Local validation · 17 December 2026

| Check | Baseline bea8436 | First 30 investigations |
|---|---|---|
| Production build | Passed | Passed |
| npm test | 129 passed | 131 passed, 0 failed, 0 skipped |
| npm run smoke | 101 of 101 HTTP checks and 16 views passed | 106 of 106 HTTP checks, 16 existing views and 30 investigation routes passed |
| Initial scripts | 14 files, 347,832 bytes | 14 files, 348,258 bytes |
| All top-level dist JS | 2,516,385 bytes | 2,625,278 bytes |
| Core lessons / independent exercises | 330 / 478 | 330 / 508 |

File totals use uncompressed local bytes. At the 30-exercise checkpoint, the two investigation scripts added 85,544 bytes (31,324 gzip) when opening an investigation. The searchable index then added 19,226 bytes (7,701 gzip) to lazy curriculum views. Three.js r180 adds 720,032 bytes of browser modules plus its license under vendor, loaded on demand by the live scene or an explicit offline download. The shell worker precaches the non-vendor scripts. Download size and JS execution on the initial page are distinct. No real-user performance measurement was collected.

## Subsequent checkpoints

| New investigations in total | npm test | HTTP | Chromium |
|---|---|---|---|
| 41 | 131 passed | 107 / 107 | 41 investigations and 16 existing views passed |
| 49 | 132 passed | 108 / 108 | 49 investigations and 16 existing views passed on rerun |
| 58 | 133 passed | 109 / 109 | 58 investigations and 16 existing views passed |
| 66 | 134 passed, 0 failed, 0 skipped | 110 / 110 | 66 investigations and 16 existing views passed |
| 75 | 135 passed, 0 failed, 0 skipped | 110 / 110 | 75 investigations and 16 existing views passed on rerun |

The 66-exercise production build passed. The 330 core lessons remain in place. There are 544 independent exercises and 1,124 tree records. All 883 comparison rows and the 66 checkpoint URLs passed the inventory check. The initial 14 scripts total 348,877 bytes, up 1,045 bytes (0.30%) from baseline. All 73 top-level JavaScript files in dist total 2,749,305 bytes. CSS totals 141,278 bytes across three files. The 41,737-byte index loads with the curriculum. An exercise loads the shared 13,193-byte renderer plus one matching pack of 20,708 to 76,293 bytes. The service worker also precaches the application shell independently of script execution.

The 49-exercise run exposed a transient fetch failure in the pre-existing React 19 solution check. Another run reached the Delivery label in a new iframe but timed out awaiting a click. The test now scrolls previews into view before interacting, allows 15 seconds for actions and logs failed vendor requests on a lab failure. No assertion was removed. Both tests passed together on subsequent runs. The cause of the original fetch failure remains unconfirmed.

- JavaScript follow-up covers 17 editable variants in eight exercises and three guided DOM or navigation examples.
- All eight new React previews compile under strict TSX. The browser checks measurements, form labels and focus, an imperative handle, paired store subscriptions, queued class updates, component composition, accordion state and transitions.
- Nine Next.js 16 walkthroughs include a streaming model with two adjustable delays. Isolated tests run the GET function against Request and Response, exercise localized metadata and rejection of unknown locales, and check authorization failure and write ordering with injected fixtures. There is no live Next.js deployment in this validation.

- The backend follow-up checks 14 published scenarios in six editable exercises in the virtual Node runtime and again through browser workers. These include listener order, bytes, backpressure, publication rules, cursors and repeated writes. MongoDB checks compare two illustrative rankings, verify conservation of guarded stock and show the unsafe negative count.
- A separate Chromium offline check installed orbit-shell-v14, disabled networking and opened five fresh deep links in the built site. Closures, copy, React layout, Next streaming and Express pagination each reached step two. This covered walkthroughs. Offline execution of uncached vendor runtimes was outside this test.
- `node --check` passed on 24 edited or new first-party scripts. `git diff --check` passed. The inventory generator was also checked separately after adding its read-only mode.

## Shared explanation system at 75 investigations

- The production build and 135 tests passed. The 330 core lessons and 478 original exercises still match the baseline titles, IDs and URLs. The current inventory has 553 independent exercises, 1,133 tree records and 75 investigation links. The comparison has 318 related exercise or correction entries and 565 pending rows.
- The 14 initial scripts weigh 349,029 bytes, up 152 bytes since the previous checkpoint. Top-level dist JavaScript totals 2,787,144 bytes. Three CSS files total 142,082 bytes. The curriculum index is 49,818 bytes. The 14,970-byte renderer loads beside the selected pack, including the 49,140-byte backend pack when needed.
- Chromium exercised all 75 routes, including 14 diagrams with keyboard selection, pause, reset and branch changes. A separate offline check installed orbit-shell-v15, disabled networking, opened all nine new routes and reached the final stage on each. This offline run exercised navigation through the walkthroughs. It did not execute uncached worker dependencies.
- Inspected the duplicate-order rollback view on a 1,320 px light desktop and 375 px dark mobile screen. The narrower layout wrapped the steps over two rows and kept the current stage, state values and playback controls available.
- On the first 75-exercise smoke run, the existing Review check missed the saved prediction after navigation. Three isolated checks saw the stored value and the correct rendered prediction. The smoke test now verifies the stored answer, waits for Review to render and compares the actual answer text and outcome. The precise timing of the initial failure could not be reproduced. A separate run hit the 5-second setup limit for an empty React test page. That setup now uses the same 15-second limit as the rest of the investigation suite. The subsequent full smoke run passed including the stronger Review assertions. All 25 first-party scripts changed since baseline passed syntax checks and the Git whitespace check passed.

## Job processing and database checks

The browser models queue operations with local data and simulated time. Seven executable job, retry and schedule cases use the existing virtual Node worker. The two shutdown paths illustrate draining and an external deadline. No running service receives a real termination signal from a lesson.

The five database topics are guided in the browser. The separate integration check ran the published code for all 14 scenarios on MongoDB 8.2.6 with Mongoose 9.13.6. It verified ObjectId type matching, validation error 121, query casting, an uncastable shelf, an absent document, missing or filtered authors, commit, duplicate-key rollback and no-stock abort. During development a fixture scope collision was corrected. Reusing one connection removed listener warnings. The final rerun passed without warnings. The fixture used a single local replica set member, so these checks do not establish failover behavior.

### Optional integration reproduction

Use Node 24.7 or later and a local `mongod` executable on PATH. These commands put the driver in an ignored test folder and leave the project manifest and lockfile unchanged.

```powershell
npm install --prefix ./node_modules/.study-fixture --no-save --no-package-lock --ignore-scripts --no-fund --no-audit mongoose@9.13.6
node tools/check-study-mongodb.mjs
```

The tool binds a fresh local server to loopback on an ephemeral port, verifies the child PID before replica set initialization, and uses disposable storage. It accepts no database URI. It closes the child and disposes of the fixture when finished. The normal browser application and unit suite have no MongoDB installation requirement.

## Reproduction

Run `npm run build`, `npm test`, then `npm run smoke` sequentially. Both test suites can rebuild dist. Run `node tools/learning-inventory.mjs` to refresh the current records and check document anchors. Run `node tools/learning-inventory.mjs --check` to detect stale JSON, CSV or progress links and compare all 808 original lesson and exercise titles, IDs and URLs against the baseline without writing files. No lint or application TypeScript script is defined. Used node --check on new scripts and the existing vendored TypeScript compiler for typed examples. The local Windows sandbox needed LOCALAPPDATA pointed at the user's AppData/Local to discover installed Chromium 1234. One overlapping smoke run timed out waiting for Sync. Separate runs passed. The original assumption that every exercise in a coding subject has a blank was narrowed to the existing 200 coding exercises, with separate tests for investigations.

## Scope

- The 10, 15, 21 and 30 exercise checkpoints passed Chromium and the 16-view suite. Playwright tested 375 px overflow, reduced motion, dark theme, scenario changes, next/back, play/pause, reset, delay controls, solved and unsolved progress, navigation from Theory, tree search and independent progress after reload. The existing suite also exercises lesson advancement, header breakpoints and edited tree records.
- The suite checked actual React cleanup on A → A → B → unmount, a keyed draft after reorder, and initial cart title, label and callback. It exercised a live WebGL 2 scene, switching geometry, material, speed and reset. Manual screenshot inspection covered light desktop and dark phone layouts. An additional local browser check confirmed keyboard finder, MCP decline, speed, autoplay stopping, Back and lazy loading. No page or console errors were reported by the investigation checks.
- Verified 20 standalone JavaScript snippets, a Node CommonJS I/O order example, TypeScript success and the intended exhaustiveness error. Model checks cover every option, line bounds, lane counts, unique identifiers and prerequisite cycles. At the 30-exercise checkpoint the JSON generator verified 1,088 records and all 883 baseline mapping rows.
- Express uses the existing virtual worker or a guided trace. MongoDB, Redis, authentication, AI, MCP, delivery and timing traces are local pedagogical models. A separate local fixture checked the database fragments at the 75-exercise checkpoint. No deployed Next.js application, identity provider, Gist, LLM or remote MCP server was used. No production write, deployment, push or migration was performed. These checks do not certify factual completeness of every entry, screen reader behavior, every browser, or all offline states.
