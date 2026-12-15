# Phase 3 Task 4 Brief: Complete HTML, CSS & Offline Web Previews + Generalized DOM Assertions

## Goal
Give all 12 `roadmap-html` topics, all 17 `roadmap-css` topics, and all 12 `modern-web-development` lessons working live browser previews (`edit: true` on Practice + `run: true` on Compare/Trace), including simulated offline Cache API, reloadable storage, and WebVTT cue timeline previews for `modern-web-development` lessons 4, 10, and 11, and generalize `bindEditor(..., checkConfig)` in `app.js` to run automated in-frame DOM/CSS/ARIA/event assertions across HTML, CSS, and ARIA workshops.

## Files
- Modify: `roadmap.js`, `lessons.js`, `workshops.js`, `player.js`, `app.js`
- Modify Tests: `tests/curriculum.test.mjs`, `tests/labs.test.mjs`

## Interfaces
- `roadmap.js`:
  - `roadmapHtmlFixtures`: entries for all **12** `roadmap-html` topics (`Document structure`, `Text, links and images`, `Lists and tables`, `Forms`, `Semantic HTML`, `Accessibility basics`, `Meta tags and SEO`, `Images and media`, `ARIA`, `Loading performance`, `SVG and Canvas`, `Web Components`):
    - Use `first.text` directly where it's already self-contained HTML (`Document structure`, `Text, links and images`, `Lists and tables`, `Forms`, `Semantic HTML`, `Accessibility basics`, `SVG and Canvas`), enhance `ARIA` with a small working toggle script so clicking `Filters` updates `aria-expanded`, `#menu.hidden`, and `[role="status"]`, render interactive SEO / responsive-media / preload-timeline previews for `Meta tags and SEO`, `Images and media`, and `Loading performance`, and wrap `Web Components`'s JS `class LeadBadge` inside `<lead-badge status="new"></lead-badge><lead-badge status="called"></lead-badge><script>...</script>`.
  - `roadmapCssFixtures`: entries for all **17** `roadmap-css` topics (keeping the existing 7 and adding the missing 10: `Adding CSS and selectors`, `Units`, `Colors and fonts`, `Responsive design and media queries`, `Specificity and the cascade`, `Tailwind CSS`, `Custom properties and themes`, `CSS architecture`, `Container queries and cascade layers`, `Rendering performance`).
    - Note for `Tailwind CSS`: its code block in `roadmap-content.js` has `lang: 'html'`. Update `roadmapPreview(track, topic, samples)` so `Tailwind CSS` prepends a compact simulated utility CSS stylesheet (`flex`, `items-center`, `justify-between`, `gap-4`, `p-4`, `rounded-lg`, `border`, `bg-white`, `shadow-sm`, `text-lg`, `font-semibold`, `text-gray-900`, `px-3`, `py-1.5`, `rounded`, `bg-teal-600`, `text-white`, `hover:bg-teal-700`) before `first.text`!
  - `roadmapChecks` / `previewChecks(trackSlug, topicTitle)`: attach declarative automated preview assertion specs (`checks`) to `Practice` steps for key HTML/CSS/ARIA topics (`Forms`, `Accessibility basics`, `ARIA`, `The box model`, `Flexbox`, `Grid`, `Specificity and the cascade`).
- `lessons.js`, `workshops.js`, `player.js`:
  - Upgrade `modern-web-development` lessons 4 (`Read an offline copy`), 10 (`Store a reading preference`), and 11 (`Give a video a caption track`) so ALL 12 lessons of `modern-web-development` have working live previews (`live: true` or `lab: 'html'`) and runnable HTML/JS preview code:
    - Lesson 4 (`Read an offline copy`, `index === 3`): build simulated Cache API (`cache.match`, `cache.put`) + `"Offline mode"` checkbox + `fetch` mock inside `lessonSteps` (so `course.lessons` stays clean and editable in the preview!) allowing learners to inspect cache miss -> populate -> offline hit!
    - Lesson 10 (`Store a reading preference`, `index === 9`): set `live: true` (or attach simulated reloadable `localStorage` shim + `"Simulate reload"` button inside the preview starter/harness so opaque `sandbox="allow-scripts"` iframes don't throw `SecurityError` on `localStorage`!).
    - Lesson 11 (`Give a video a caption track`, `index === 10`): set `live: true` and provide an interactive WebVTT cue simulator (`<textarea id="vtt">` + `<input type="range" min="0" max="5" step="0.5">` time scrubber + `"Captions on"` toggle + live cue output) so learners test VTT cue timestamps live in the browser!
  - Attach `checks` configs to `modern-web-development` interactive workshops (`Listen to a form without reloading the page`, `Make search match every word`, `Make result changes accessible`, `Diagnose a CSS cascade bug`, `Store a reading preference`, `Give a video a caption track`, `Ship a tested course finder`).
- `app.js`:
  - Generalize `bindEditor(text, draftKey, checkConfig = false, options = {})`:
    - When `checkConfig === true`: preserve exact `"Test my search"` + `testCourseFinder` behavior (`orbit-search-check` message).
    - When `checkConfig` is an object `{ label, checks }` (where `checks` is a declarative array of `{ name, action?, selector?, textIncludes?, attr?, attrEquals?, style?, styleEquals?, notEquals?, count?, minCount?, minWidth?, role? }` OR `{ name, fn }`):
      - Render `<button type="button" class="secondary" data-preview-check>${escapeHtml(checkConfig.label || 'Check preview')}</button>` after `#run` and `<p id="project-report" role="status"></p>` after `#output`.
      - Run a generic, CSP-safe assertion runner (`runPreviewCheckSuite(checks)`) injected as `<script>` inside `run(...)` that executes DOM/style/input/submit/click/ARIA assertions and posts `{ kind: 'orbit-preview-check', results }` back to parent (`event.source === frame.contentWindow`), updating `#project-report` with pass/fail summary!
    - Note: Keep `player.js` passing `current.checks` (`Boolean(current.checks)` or `current.checks` object) into `bindEditor(current.code, editorKey, current.checks || false, { signal })`.
  - Address Task 3 minor item cleanly if helpful, or keep focused strictly on Task 4 files (`roadmap.js`, `lessons.js`, `workshops.js`, `player.js`, `app.js`).

## Requirements & TDD Steps
1. **RED:** Add tests in `tests/curriculum.test.mjs` and `tests/labs.test.mjs`:
   - In `tests/curriculum.test.mjs`:
     - Assert ALL 12 `roadmap-html` topics have `Practice.edit === true` and non-empty preview HTML (`Compare.run === true`).
     - Assert ALL 17 `roadmap-css` topics have `Practice.edit === true` and non-empty preview `<style>` + markup (`Compare.run === true`).
     - Assert ALL 12 `modern-web-development` lessons have interactive previews (`Practice.edit === true` or `Compare/Observe/Trace.run === true`), including lessons 4 (`Read an offline copy`), 10 (`Store a reading preference`), and 11 (`Give a video a caption track`).
     - Assert HTML/CSS/ARIA workshops and roadmap HTML/CSS practice steps include `checks` assertion configs.
   - In `tests/labs.test.mjs`:
     - Test generalized `bindEditor` + `runPreviewCheckSuite` in `EvalError`-enforced VM/DOM stub verifying `orbit-preview-check` messages and `#project-report` status updates for CSS cascade, ARIA status role, form submit, and `testCourseFinder` (`checkConfig === true`).
2. Run `node --test tests/curriculum.test.mjs tests/labs.test.mjs` and confirm it FAILS (`roadmap-html` has 4/12, `roadmap-css` has 7/17, `modern-web-development` has 9/12).
3. **GREEN:** Implement all fixtures, offline/storage/VTT previews, generalized `bindEditor` checks, and wiring in `roadmap.js`, `lessons.js`, `workshops.js`, `player.js`, `app.js`.
4. Run `node --test tests/curriculum.test.mjs tests/labs.test.mjs tests/core.test.mjs` and `node build-site.mjs` and verify ALL tests pass cleanly.

## Global Constraints
- Keep `roadmap-content.js` snippets verbatim.
- Keep all preview execution inside `sandbox="allow-scripts"` iframes with CSP (`default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'`); zero `new Function` or `eval`.
- Pure static output in `dist/`; zero external npm runtime downloads.
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/phase3-task4-report.md`.
