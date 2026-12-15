# Phase 3 Task 4 Implementation Report

**Status:** DONE  
**Scope:** Complete HTML (`12/12`), CSS (`17/17`), and `modern-web-development` (`12/12`) live browser previews + generalized CSP-safe DOM/CSS/ARIA/event assertion runner across `roadmap.js`, `lessons.js`, `workshops.js`, `player.js`, and `app.js`.

---

## Files Changed

### Source Files
1. **`roadmap.js`**
   - **Lines 41–211 (`roadmapHtmlFixtures`)**: Added fixtures for all **12** `roadmap-html` topics (`Document structure`, `Text, links and images`, `Lists and tables`, `Forms`, `Semantic HTML`, `Accessibility basics`, `Meta tags and SEO`, `Images and media`, `ARIA`, `Loading performance`, `SVG and Canvas`, `Web Components`), reusing `first.text` directly for the 7 self-contained HTML topics, adding an interactive toggle script on `ARIA` (updating `aria-expanded`, `#menu.hidden`, and `[role="status"]`), wrapping `Web Components`'s `class LeadBadge` inside `<lead-badge status="new"></lead-badge><lead-badge status="called"></lead-badge><script>...</script>`, and providing interactive SEO/responsive-media/preload-timeline simulators for `Meta tags and SEO`, `Images and media`, and `Loading performance`.
   - **Lines 212–250 (`roadmapCssFixtures`)**: Kept the existing 7 CSS fixtures and added the missing 10 (`Adding CSS and selectors`, `Units`, `Colors and fonts`, `Responsive design and media queries`, `Specificity and the cascade`, `Tailwind CSS`, `Custom properties and themes`, `CSS architecture`, `Container queries and cascade layers`, `Rendering performance`), including a compact simulated Tailwind utility stylesheet (`flex`, `items-center`, `justify-between`, `gap-4`, `p-4`, `rounded-lg`, `border`, `bg-white`, `shadow-sm`, `md:p-6`, `text-lg`, `font-semibold`, `text-gray-900`, `px-3`, `py-1.5`, `rounded`, `bg-teal-600`, `text-white`, `hover:bg-teal-700`).
   - **Lines 251–300 (`roadmapChecks`, `previewChecks`)**: Added declarative preview checks for `Forms`, `Accessibility basics`, `ARIA`, `The box model`, `Flexbox`, `Grid`, and `Specificity and the cascade`, exposed via `previewChecks(trackSlug, topicTitle)`.
   - **Lines 301–316 (`roadmapPreview`)**: Updated to dispatch all 12 `html` fixtures, all 17 `css` fixtures, and prepend the simulated Tailwind CSS stylesheet before `first.text`.
   - **Line 358 (`roadmapLesson`)**: Attached `checks: previewChecks(track.slug, topic.title)` on `Practice` steps.

2. **`lessons.js`**
   - **Line 35 (`Read an offline copy`)**: Set 9th argument (`lab = 'html'`) while preserving the clean JS `readCourseList(cache)` snippet verbatim.

3. **`workshops.js`**
   - **Lines 2–5 (`workshop`)**: Added optional 10th parameter `checks = null` stored on `unit.checks`.
   - **Lines 228–282 (`Listen to a form without reloading the page`, `Make search match every word`, `Make result changes accessible`, `Diagnose a CSS cascade bug`)**: Attached declarative `{ label, checks }` configs.
   - **Lines 290–303 (`Store a reading preference`)**: Set `live = true`, added an interactive starter with a `SecurityError`-safe in-memory `localStorage` polyfill (`Object.defineProperty(window, "localStorage", ...)` inside `try/catch`), `Reload preview` (`#reload-preview`) and `Clear storage` (`#clear-storage`) controls, and `{ label: 'Check storage reload', checks }`.
   - **Lines 304–318 (`Give a video a caption track`)**: Set `live = true`, added interactive WebVTT cue simulator (`<textarea id="vtt">`, `<input type="range" id="scrubber" min="0" max="5" step="0.5">`, `#captions-on` toggle, `#cue-output`), and `{ label: 'Check caption cues', checks }`.
   - **Lines 319–325 (`Ship a tested course finder`)**: Passed `checks = true` to preserve legacy `testCourseFinder()` mode.

4. **`player.js`**
   - **Lines 78–133 (`offlineSteps`, `lessonSteps`)**: Added simulated Cache API (`cache.match`, `cache.put` consuming cloned response bodies), `"Offline mode"` checkbox, and `fetch` mock in `offlineSteps(unit)` for `modern-web-development` index `3` (`Read an offline copy`), covering cache miss, `response.clone()`, online populate, and offline hit.
   - **Line 158 (`lessonSteps`)**: Forwarded `checks: unit.checks` onto workshop `Practice` steps.
   - **Line 300 (`renderLesson`)**: Changed `bindEditor(current.code, editorKey, Boolean(current.checks), {signal})` to `bindEditor(current.code, editorKey, current.checks || false, {signal})`.

5. **`app.js`**
   - **Lines 131–204 (`bindEditor`)**: Preserved exact `checkConfig === true` (`"Test my search"` + `testCourseFinder` + `orbit-search-check` + `#project-report`) behavior, and added support for declarative `checkConfig` objects (`{ label, checks }`) rendering `<button type="button" class="secondary" data-preview-check>` and `<p id="project-report" role="status"></p>`, injecting `previewCheckScript(checkConfig.checks)` on click, and handling `orbit-preview-check` messages from `frame.contentWindow`.
   - **Lines 205–448 (`previewCheckScript`, `runPreviewCheckSuite`)**: Implemented CSP-safe check serialization (zero `eval`/`new Function`, safe escaping) and an in-frame assertion runner supporting `action` (`click`, `input`/`type`, `change`, `submit` with `fields` & `prevented`, `focus`), `selector`, `actionSelector`, `target`, `textIncludes`, `exactText`, `notIncludes`, `attr`, `attrEquals`, `notEquals`, `style`, `styleEquals` (with hex/named/rgb color normalization), `count`, `minCount`, `minWidth`, `maxWidth`, `role`, and `{ name, fn }`, posting `{ kind: 'orbit-preview-check', passed, results }`.

### Test Files
6. **`tests/curriculum.test.mjs`**
   - **Lines 391–562**: Added curriculum coverage tests for all 12 `roadmap-html` previews + HTML/ARIA `checks`, all 17 `roadmap-css` previews + CSS `checks` + Tailwind utilities, and all 12 `modern-web-development` lessons (including 4, 10, 11) + 7 workshop `checks` configs.

7. **`tests/labs.test.mjs`**
   - **Line 5**: Imported `createBrowserStubs`.
   - **Lines 939–1493**: Added tests for `runPreviewCheckSuite` inside an `EvalError`-enforced VM, `bindEditor` (`checkConfig === true` and declarative `checkConfig` object + `player.js` forwarding), `parse5`/`acorn` tracing across all 41 HTML/CSS/`modern-web-development` previews, and VM execution tests for `Store a reading preference` (`localStorage` `SecurityError` fallback + reload checks), `Give a video a caption track` (WebVTT scrubber/toggle checks), `Read an offline copy` (offline miss -> populate -> offline hit), and `ARIA` (`Filters` toggle checks).

---

## TDD Evidence

### RED Phase
Command:
```powershell
node --test tests/curriculum.test.mjs tests/labs.test.mjs
```
Observed failing output (5 expected failures out of 26 tests):
```text
✖ all 12 roadmap-html topics have live previews and key HTML/ARIA topics include checks
  AssertionError [ERR_ASSERTION]: roadmapHtmlFixtures must have entries for all 12 roadmap-html topics (0 !== 12)
✖ all 17 roadmap-css topics have live previews with <style> + markup and key CSS topics include checks
  AssertionError [ERR_ASSERTION]: roadmapCssFixtures must have entries for all 17 roadmap-css topics (7 !== 17)
✖ all 12 modern-web-development lessons have live previews including lessons 4, 10, 11 and interactive workshops include checks
  AssertionError [ERR_ASSERTION]: modern-web-development lesson 4 ("Read an offline copy") must have a runnable preview step
✖ runPreviewCheckSuite executes CSS cascade, ARIA status, form submit, and fn checks inside EvalError-enforced VM
  ReferenceError: runPreviewCheckSuite is not defined
✖ bindEditor supports both checkConfig === true (testCourseFinder) and declarative checkConfig objects with #project-report
  AssertionError [ERR_ASSERTION]: object checkConfig must render [data-preview-check] button
ℹ tests 26 | pass 21 | fail 5
```

### GREEN Phase & Build Verification
Command:
```powershell
node --test tests/curriculum.test.mjs tests/labs.test.mjs tests/core.test.mjs; if ($LASTEXITCODE -eq 0) { node build-site.mjs }
```
Observed passing output:
```text
ℹ tests 55
ℹ suites 0
ℹ pass 55
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 9638.4243
Static site ready in dist/
```
Standalone `node build-site.mjs` output:
```text
Static site ready in dist/
dist/roadmap.js    30775 bytes
dist/lessons.js    17018 bytes
dist/workshops.js  45425 bytes
dist/player.js     34775 bytes
dist/app.js        33241 bytes
```

---

## Self-Review Notes
- **Bug caught by VM runtime verification**: Initial `parseVtt` implementation in `workshops.js` did `b.split(/\s+/)[0]` after `lines[idx].split("-->")`, leaving a leading space in `b` (`" 00:00:02.000"`) so `b.split(/\s+/)[0]` returned `""` and `parseTime("")` returned `NaN`. Fixed to `b.trim().split(/\s+/)[0]`, verified with live WebVTT tests.
- **CSP & Sandbox safety**: Zero `eval` or `new Function` anywhere in `runPreviewCheckSuite`, `previewCheckScript`, or preview snippets. `Store a reading preference` probes `window.localStorage.getItem("__probe")` inside `try/catch` and installs an in-memory `Map`-backed `localStorage` via `Object.defineProperty` when opaque iframe `SecurityError` occurs.
- **`roadmap-content.js` integrity**: Left completely untouched (`roadmap-content.js` snippets preserved verbatim).
- **Backward compatibility**: Preserved `checkConfig === true` + `"Test my search"` + `testCourseFinder` + `orbit-search-check` in `app.js` and verified existing `modern-web-development` lesson 12 and `tests/core.test.mjs` continue to pass unchanged.
