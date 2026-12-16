# Orbit School: UI flow and motion

This document explains how a learner moves through Orbit School and how the interface animates along the way. It also records where the design came from.

## Where the design comes from

Orbit School is an original static site. It was **inspired by [Oblicum Training](https://oblicum.com/training/courses)**, and we studied part of that site with **REA** (reverse-engineering analysis). The two sources contributed different things.

**What REA reverse-engineered: catalog behaviour only.** The REA evidence (`rea-catalog-evidence.json`, summarised in `course-catalog-analysis.md`) covers Oblicum's course catalog logic:

- the URL parameters `path`, `eco`, `level` and `q`;
- path-ordered "Recommended" courses (Orbit has since replaced this list with its own course path);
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

- **Home** introduces coding with a JavaScript prediction and a toggle that changes text into a number. Start leads directly to Foundations. Five subject guides and the full catalog give experienced learners shortcuts. Returning learners get a resume action instead of repeating the demo. See [the learner journey](learner-journey.md) for the audit and route decisions.
- The **course path** (`?path=web`) is one route through all 33 courses in seven stages. It marks finished courses and where you are, and branches where you choose a framework. The order, what each course builds on and how many lessons are enough to move on live in `course-path.js`. Nothing is locked. Adding a search or filter to the address lists matching courses instead.
- A **course page** says what to know first, offers three questions to check it, and names the next course. Finishing the last lesson, or enough lessons to move on, shows the next course in the lesson itself.
- The **catalog pages** use the rules described above. Each course is one compact row. Progress and a Continue link appear only once a course is started, and a search names the lessons it matched.
- The header has Courses, Learning path, Review and Progress. More contains Saved courses, Build a project, Portfolio and Sync & offline. Review shows a count of questions due today.
- At 1200 px and below, the nav collapses into a menu button and controls grow to at least 44 px high.
- Home, the catalog and Progress share a resume target. The learning plan uses the selected goal and opens the next unfinished lesson.

### 2. Navigate without page loads

`router.js` intercepts internal links and updates the URL with `history.pushState`. It then re-renders `#main`, scrolls to the top and moves focus to `<main>`, so keyboard and screen-reader users land on the new content.

Curriculum-heavy views load 45 lazy scripts on first use. If loading takes more than 150 ms, a "Loading lessons…" status appears. Faster loads show nothing, to avoid flashing a spinner.

Before a release that changes scripts, raise the number in `SHELL_CACHE` in `sw.js`. Pages opened with the old version then reload once, so they never mix old and new files.

### 3. Learn a topic: the lesson player

The 330 core lessons include a topic-specific explanation in the Theory step. The 20 short courses also offer three optional lessons each in **Go deeper**. Each includes a principle, a worked example, a walkthrough and a question with feedback. See `theory-extensions.js` for the authored material.

The guide offers 200 runnable code exercises, 218 questions drawn from pairs of lesson scenarios and 60 extra theory questions. The latter two formats use answer choices and feedback. Only the code exercises open a live editor. All three formats use the same exercise progress keys and leave the core completion and review schedule unchanged.

Most lessons have five or six steps. A segmented progress bar sits above the step card.

| Step | What the learner does | What they see |
| --- | --- | --- |
| Theory | Reads the idea and a worked example | Text beside a diagram of two cases: one column per stage, one row per case. The cases share a box while they are identical, so the fork shows where they part. SQL row lessons draw real tables and highlight rows found in only one case. 25 lessons also have a diagram of their own |
| Predict | Chooses a prediction before seeing anything run | Choices marked "Correct" or "Not quite", with a reason for each option. All 330 core lessons have one. The first answer is saved locally as the prediction. The questions are in the `predict-*.js` files. Where a snippet can run on the page, its output and a Run button appear after the answer |
| Observe | Watches the code they just predicted, one step at a time | A **scene** (265 lessons, see below), a data-structure animation (17 lessons), or an **interactive simulator** (17 kinds: git, terminal, call stack, network/TLS, SQLite `EXPLAIN`, isolation levels, Redis TTL/LRU, JSONB, capacity estimates, rate limiting, consistent hashing, cache strategies, replication quorum, circuit breaker/saga, Docker layer cache, CI pipeline, OWASP checks, test pyramid) |
| Compare | Changes one input and explains the first difference | Side-by-side trace |
| Practice | Solves a lab | Editor, real runtime (JS, TS/React, SQLite, Node sandbox, Pyodide) or gaps with recorded runs (Java), hints, and a diff against one working solution (unified or side by side) |
| Review | Answers a new question and can expand earlier work | Feedback, a chance to try again and a link to the example |

A correct answer completes the lesson. “Skip for now” leaves an unfinished lesson open. The same question can also be passed later from Review. Quick exercises are recorded separately.

**Scenes.** `code-player.js` draws every scene with the same controls: Play, Back, Next, a slider and the arrow keys. A frame holds only what changed. The parts are:

| Part | Shows | Used by |
| --- | --- | --- |
| Variables | Each variable and object. Two names for one object sit on the same box | JavaScript, Python |
| Tables | Rows arriving and leaving | Databases, PostgreSQL |
| Types | The possible types of a value at this line | TypeScript |
| Page | The page after each action, with the changed part marked | React and other frameworks |
| Layout | Real boxes with real CSS, in a shadow root | HTML, CSS |
| Messages | What each part of a system sends to the others, including what gets lost | Node.js, System Design, Engineering |

Some recorded scenes stop once and ask what a variable will be next. Both options are values the program really had.

JavaScript, Python, SQL, TypeScript, React and Java scenes are recorded from real runs into `lesson-traces.js`. After changing one of those questions, run `node tools/record-traces.mjs`. It needs Python with pandas and SQLAlchemy, and a browser. It also measures the layout scenes in that browser. Angular, Vue, Svelte, SolidJS, Lit and server scenes are written by hand.

Java cannot run in a browser. The same command runs every Java example and every combination of gap choices with a real JDK (21 or newer, from `ORBIT_JDK`, `JAVA_HOME` or the PATH) and saves the results in `java-runs.js`. Run it after changing `java-course.js` or `predict-java.js`.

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
| Data-structure traces | Cells slide from their old position to the new one (FLIP with the Web Animations API, 340 ms). Starts only when the learner presses Play | `dsa-traces.js` |
| Lesson scenes | Changed values, table rows and layout boxes move from their old place to the new one (420 ms); a message's arrow grows in its direction (550 ms). Starts only when the learner presses Play | `code-player.js`, `player.css` |
| Simulator output | Newest result fades up 6 px (`sim-enter`); meter bars cross-fade colour | `player.css` |
| Capstone checks | Results appear one by one, 40 ms apart (`cap-in`); the running marker spins | `player.css` |
| Buttons | 1 px press on `:active` | `player.css` |

Colour changes (borders, the diff highlight, dark theme) use plain transitions and are not treated as motion.

## Verification

- `node --test tests/*.test.mjs`: 123 tests pass. They cover:
  - every lesson: a marked question, something to watch, and correct answers spread over the positions;
  - the marked answers: JavaScript, Python, SQL and TypeScript snippets are run or compiled, and 144 questions that cannot be run are listed as checked by hand;
  - every scene: real line numbers, known parts, and recordings that still match their snippet;
  - the ZIP output, checked with Python's `zipfile`;
  - the Phase 5 importer, run under real Python 3;
  - the Phase 4 API, run in the Node sandbox;
  - portfolio XSS escaping;
  - the review scheduling rules.
- `node tests/e2e-smoke.mjs` builds `dist/`, serves it and checks that 90 URLs return 200. If Playwright is installed, it also opens the views in Chromium and checks the header at nine widths, the prediction and completion flow, and phone overflow.
- Manual browser pass:
  - dashboard, review, online, plan, simulators, diff, hints, capstone (all seven reference solutions pass, all starters fail) and portfolio;
  - light and dark themes;
  - 375 px width, with no horizontal page overflow;
  - an automated scan confirmed that no animation is outside a reduced-motion guard.
