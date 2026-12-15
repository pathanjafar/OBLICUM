# Orbit School: UI flow and motion

This document explains how a learner moves through Orbit School and how the interface animates along the way. It also records where the design came from.

## Where the design comes from

Orbit School is an original static site. It was **inspired by [Oblicum Training](https://oblicum.com/training/courses)**, and we studied part of that site with **REA** (reverse-engineering analysis). The two sources contributed different things.

**What REA reverse-engineered: catalog behaviour only.** The REA evidence (`rea-catalog-evidence.json`, summarised in `course-catalog-analysis.md`) covers Oblicum's course catalog logic:

- the URL parameters `path`, `eco`, `level` and `q`;
- path-ordered "Recommended" courses, followed by "Also for this path";
- exact ecosystem and level filters;
- whitespace-split, all-words search across several text fields;
- a 250 ms debounce before `q` is written to the URL;
- `replaceState` when a filter changes.

Orbit's catalog (`app.js`, `router.js`) follows those rules, so the same URLs filter the same way.

**What was only inspired, not reverse-engineered: layout, visual language and every animation.** The REA evidence contains no CSS, motion or component data. The editorial typography, the card grid, the restrained accent colour and the "learn by doing" lesson structure take Oblicum as a reference point. Everything below is our own implementation: the lesson player, simulators, capstone workspace, review queue, dashboard and all motion. No Oblicum code or assets are copied. The course page layout (stats row, four "how it works" cards, numbered module cards) is modelled on Oblicum's online course page, and the four card headings and the "On another device too?" link currently use the same wording as that page. The site contains no links to Oblicum; every course opens inside Orbit School.

## UI flow

```
Home (one live prediction) ──► Course catalog (?view=all, ?view=online, ?path=web&level=…&q=…)
      │                         │
      ▼                         ▼
Learning plan (?view=plan) ─► Course ─► Lesson player (?course=…&lesson=N&step=K)
      │                                   Theory → Predict → Observe → Compare → Practice → Review
      │                                        │                │
      │                                        │                └─ checkpoint answer ─► Review queue (?view=review)
      │                                        └─ simulator / trace / sandboxed preview
      ▼
Lead tracker project (7 milestones, each with a capstone workspace)
      │
      ▼
Dashboard (?view=dashboard) ─► Completion portfolio (?view=portfolio) ─► Print / PDF / .md
```

### 1. Arrive and choose a direction

- **Home** opens with a short piece of code and one question. Answering shows what the visitor predicted beside what happens, then runs the code. Three links below it lead to the web path, the roadmap and the courses by topic.
- The **catalog pages** use the rules described above. Each course is one compact row. Progress and a Continue link appear only once a course is started, and a search names the lessons it matched.
- The header has Courses, Learning plan, Roadmap, Progress and Review, plus a More menu (Courses by topic, Web path, Saved). A course and its lessons stay under Courses, or under Roadmap for roadmap tracks, however the learner reached them. The Review link carries a badge with the number of due checkpoints.
- At 1200 px and below, the nav collapses into a menu button and controls grow to at least 44 px high.
- If a lesson is in progress, a **resume banner** at the top of the list and plan pages links straight back to it.

### 2. Navigate without page loads

`router.js` intercepts internal links and updates the URL with `history.pushState`. It then re-renders `#main`, scrolls to the top and moves focus to `<main>`, so keyboard and screen-reader users land on the new content.

Curriculum-heavy views load 29 lazy scripts on first use. If loading takes more than 150 ms, a "Loading lessons…" status appears. Faster loads show nothing, to avoid flashing a spinner.

### 3. Learn a topic: the lesson player

Most lessons have five or six steps. A segmented progress bar sits above the step card.

| Step | What the learner does | What they see |
| --- | --- | --- |
| Theory | Reads the idea and a worked example | Text beside a diagram of two cases: one column per stage, one row per case. The cases share a box while they are identical, so the fork shows where they part. SQL row lessons draw real tables and highlight rows found in only one case. 25 lessons also have a diagram of their own |
| Predict | Chooses or writes a prediction before seeing anything run | Choices marked "Correct" or "Not quite", or a textarea. The first answer is saved locally as the prediction. In the JavaScript and Python roadmaps (`predict-questions.js`) the output and a Run button appear after the answer, and a test runs each snippet that prints something to confirm the marked option |
| Observe | Watches the behaviour | Execution trace, browser preview, or an **interactive simulator** (17 kinds: git, terminal, call stack, network/TLS, SQLite `EXPLAIN`, isolation levels, Redis TTL/LRU, JSONB, capacity estimates, rate limiting, consistent hashing, cache strategies, replication quorum, circuit breaker/saga, Docker layer cache, CI pipeline, OWASP checks, test pyramid) |
| Compare | Changes one input and explains the first difference | Side-by-side trace |
| Practice | Solves a lab | Editor, real runtime (JS, TS/React, SQLite, Node sandbox, Pyodide), three-tier hints, and a diff against one working solution (unified or side by side) |
| Review | Compares the saved prediction with what happens, then answers a new case | "You predicted" beside "What happens"; the checkpoint answer is scheduled for spaced review |

The last step has one main button, "Complete and continue", which records the lesson and opens the next one. "Skip for now" leaves without recording it.

HTML lessons run in a sandboxed iframe (`allow-scripts allow-forms`, no `allow-same-origin`). A strict CSP includes `form-action 'none'`, so form `submit` events fire but can never navigate away. The accessibility course injects an `auditAccessibility()` helper only when the lesson code calls it.

### 4. Keep it: review, dashboard, project, portfolio

- **Review queue.** Every checkpoint answer is recorded in `orbit.srs.v1`. A correct answer comes back after 1, 3, 7, 14 and then 30 days; a miss brings it back today. The queue can be filtered by course or "weakest first".
- **Dashboard.** Four progress rings (web path, online courses, roadmap, lead tracker), a "continue where you left off" card, and links to review, portfolio and sync.
- **Lead tracker project.** Seven milestones on the plan page, each with a **capstone workspace**. The workspace has:
  - file tabs and an editor;
  - "Run acceptance checks", which runs in the real sandboxes;
  - "Compare with reference", which shows a diff;
  - "Download phase starter (.zip)".

  Passing every check ticks the milestone and fills in its evidence.
- **Portfolio.** A printable summary of finished courses, checkpoints and milestones. It can be printed or saved as PDF through a dedicated print stylesheet, or downloaded as Markdown. All learner text is escaped.

## Visual rules

- **Colour has fixed meanings.** Magenta (`--accent`) is the brand and the learner's prediction. Blue (`--happened`) is what the code did. Green (`--right`) and red (`--wrong`) only mark answers, always with words beside them. Everything else is neutral.
- **Type:** five sizes, `--t1` to `--t5`, with nothing below 14 px except text inside SVG diagrams.
- **Corners:** 6 px for controls, 12 px for panels, and full pills for buttons.
- Labels use sentence case, and links and buttons carry no decorative arrows.

## Motion

Motion follows three rules:

1. It only confirms something the learner did or something that just changed.
2. It is short: up to 600 ms, ease-out or `cubic-bezier(.2,.7,.2,1)`.
3. It is switched off for anyone who prefers reduced motion. Every keyframe animation lives inside `@media (prefers-reduced-motion: no-preference)`, and the JavaScript animations check `matchMedia('(prefers-reduced-motion: reduce)')` first.

| Moment | Effect | Where |
| --- | --- | --- |
| New view rendered | No animation; content appears at once | `styles.css` |
| Slow lazy load | Spinner rotates; the status fades in after a 100 ms delay | `styles.css` |
| Hover on dashboard stats and lists | Border colour change only | `styles.css` |
| Course card progress | Bar width eases in over 600 ms | `styles.css` |
| Worked example | "Play walkthrough" reveals one stage at a time; later stages fade to 20% until reached (250 ms) | `player.css`, `lesson-teaching.js` |
| Python playback | Current row fades up 5 px (`worked-appear`) | `player.css`, `python-playback.js` |
| Data-structure traces | Cells slide from their old position to the new one (FLIP with the Web Animations API, 340 ms) | `dsa-traces.js` |
| Simulator output | Newest result fades up 6 px (`sim-enter`); meter bars cross-fade colour | `player.css` |
| Capstone checks | Results appear one by one, 40 ms apart (`cap-in`); the running marker spins | `player.css` |
| Buttons | 1 px press on `:active` | `player.css` |

Colour changes (borders, the diff highlight, dark theme) use plain transitions and are not treated as motion.

## Verification

- `node --test tests/*.test.mjs`: 116 tests pass. They cover:
  - the ZIP output, checked with Python's `zipfile`;
  - the Phase 5 importer, run under real Python 3;
  - the Phase 4 API, run in the Node sandbox;
  - portfolio XSS escaping;
  - the review scheduling rules.
- `node tests/e2e-smoke.mjs` builds `dist/`, serves it and checks that 78 URLs return 200. If Playwright is installed, it also opens the views in Chromium and checks the header at nine widths, the prediction and completion flow, and phone overflow.
- Manual browser pass:
  - dashboard, review, online, plan, simulators, diff, hints, capstone (all seven reference solutions pass, all starters fail) and portfolio;
  - light and dark themes;
  - 375 px width, with no horizontal page overflow;
  - an automated scan confirmed that no animation is outside a reduced-motion guard.
