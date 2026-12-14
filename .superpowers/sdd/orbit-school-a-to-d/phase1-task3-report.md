# Phase 1 Task 3 Report: Accessible Enhanced Code Editor (`editor-ui.js`) & Universal Reset

## Status
DONE

## Files Changed
- Created `C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\editor-ui.js` (lines `1-383`):
  - `lineNumbersText(source)` (`6-11`): returns 1-based `\n`-separated line numbers (minimum `"1"`), handling `\r\n`, `\r`, and `\n`.
  - `lineOffset(source, lineNumber)` (`19-36`): computes UTF-16 `{ start, end }` offsets for 1-based `lineNumber` clamped to `[1, lineCount]`.
  - `applyIndentEdit(value, selectionStart, selectionEnd, outdent = false)` (`46-114`): 2-space indent/outdent supporting collapsed cursors and multi-line selections while clamping and preserving selection bounds without corrupting unindented lines.
  - `createErrorJumpButton(lineNumber, editorApi)` (`122-131`): builds `.error-line-jump[data-jump-line]` buttons calling `editorApi.focusLine(line)`.
  - `enhanceCodeEditor(textarea, { starter, draftKey, onRun, statusEl, showReset = true, signal })` (`149-383`): guards `textarea == null` and pre-aborted `signal` (`createNoopEditorApi`, `133-143`), wraps `textarea` in `.code-editor-shell` with `.editor-toolbar` (`Tab` mode toggle, `Ctrl/Cmd+Enter · Esc toggles Tab` hint, optional Reset button, polite `aria-live` status) and `.editor-body` (`.editor-gutter` beside `textarea`), starts in `tabMode === 'navigate'` (no Tab trap), toggles `navigate` <-> `indent` on `Escape` or toggle button click, handles `Ctrl/Cmd+Enter` run, syncs gutter/scroll/errors, implements `{ updateGutter, highlightLine, clearError, focusLine, reset, getTabMode, destroy }`, and detaches listeners via internal `AbortController` linked to `signal`.
- Modified `C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\index.html` (line `19`): added `<script src="editor-ui.js" defer></script>` before `code-recorder.js`.
- Modified `C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\build-site.mjs` (line `17`): added `'editor-ui.js'` to `SITE_RUNTIME_ASSETS`.
- Modified `C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\player.css` (lines `187-206`): added light/dark-token styles for `.code-editor-shell`, `.editor-toolbar`, `.editor-body`, `.editor-gutter`, `.editor-gutter-line`, `.editor-error-line`, and `.error-line-jump` with fallback CSS tokens so classic `.lesson` and `.lesson-player` views render cleanly.
- Modified `C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\app.js` (lines `136, 160`): attached `enhanceCodeEditor` to `#code` with `showReset: false`, called `editorApi.clearError()` and `editorApi.updateGutter()` in `#reset-code.onclick` so only one Reset button renders.
- Modified `C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\code-recorder.js` (lines `260-320`): added `showTypedLineError` (`260-269`), wired `enhanceCodeEditor` onto `#typed-code` with `starter: source`, `draftKey: key + '.typed'`, `onRun: () => button.click()`, `statusEl: status`, `showReset: true`, `signal` (`277`), added clickable `[data-jump-line]` buttons + gutter highlighting on `compiled.error` and `typed-error`, consolidated duplicate `typed-error` checks, removed unused `panel`/`lines` locals, and added `playback.finish()` on `compiled.error` (`290`) and `catch` (`301`).
- Modified `C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\roadmap-labs.js` (lines `102, 152-194`): included `line` in `runJsCase` Acorn syntax errors (`102`), wired `enhanceCodeEditor` onto `#lab-code` (`152`), and added error-line highlighting + clickable `[data-jump-line]` button rendering on case errors (`157-191`).
- Modified `C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\python-playground.js` (lines `49-85`): wired `enhanceCodeEditor` onto `#lab-code` (`49`, keeping `#lab-input` clean), cleared errors on execution (`69`), and highlighted/rendered clickable `[data-jump-line]` buttons for `File "lesson.py", line N` errors (`56-63`).
- Modified `C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\tests\helpers\load-site.mjs` (line `16`): added `'editor-ui.js'` before `'code-recorder.js'` in `ALL_CURRICULUM_FILES` to mirror `index.html` script order enforced by `tests/curriculum.test.mjs`.
- Modified `C:\Users\Lenovo\OneDrive\Desktop\OBLICUM\tests\core.test.mjs` (lines `412-1103`): added `createDomStubsForEditor`, `mountMockPlayback`, and 3 comprehensive unit/integration tests for `editor-ui.js` helpers, `enhanceCodeEditor` accessibility/shortcuts/reset/focusLine/signal cleanup, and all 4 playground integrations.

## TDD RED Output
Command: `node --test tests/core.test.mjs`
```text
✔ typedFrameSrcdoc emits strict CSP, escapes </script, avoids unsafe-eval, and executes in EvalError-enforced VM (38.2863ms)
✔ typedFrameSrcdoc with jsx: true mints in-frame blob: URLs from reactSources and executes without unsafe-eval (14.1002ms)
✔ typedFrameSrcdoc uses collision-free hook parameter so const __typedPlayback does not collide (30.8374ms)
✔ loadReactScriptSources fetches vendor/react texts into cached Promise and clears cache on rejection (16.7052ms)
✔ bindTypedPlayground sets sandbox="allow-scripts", embeds reactSources for JSX, and aborts message listener via AbortSignal (16.5782ms)
✖ editor-ui pure helpers: lineNumbersText, lineOffset, and applyIndentEdit (7.1962ms)
✖ enhanceCodeEditor enforces non-trapping Tab/Esc accessibility, Ctrl/Cmd+Enter run, reset, and focusLine (8.4728ms)
✖ playgrounds integrate enhanceCodeEditor, single Reset button, and clickable [data-jump-line] errors (8.0632ms)
ℹ tests 8
ℹ suites 0
ℹ pass 5
ℹ fail 3
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 233.7573

ReferenceError: lineNumbersText is not defined
ReferenceError: enhanceCodeEditor is not defined
AssertionError [ERR_ASSERTION]: typed playground must mount .code-editor-shell
```

## TDD GREEN Output & Build Output
Command: `node --test tests/core.test.mjs tests/curriculum.test.mjs; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; node build-site.mjs`
```text
✔ typedFrameSrcdoc emits strict CSP, escapes </script, avoids unsafe-eval, and executes in EvalError-enforced VM (38.1951ms)
✔ typedFrameSrcdoc with jsx: true mints in-frame blob: URLs from reactSources and executes without unsafe-eval (14.6889ms)
✔ typedFrameSrcdoc uses collision-free hook parameter so const __typedPlayback does not collide (30.9109ms)
✔ loadReactScriptSources fetches vendor/react texts into cached Promise and clears cache on rejection (20.1391ms)
✔ bindTypedPlayground sets sandbox="allow-scripts", embeds reactSources for JSX, and aborts message listener via AbortSignal (18.5671ms)
✔ editor-ui pure helpers: lineNumbersText, lineOffset, and applyIndentEdit (8.6997ms)
✔ enhanceCodeEditor enforces non-trapping Tab/Esc accessibility, Ctrl/Cmd+Enter run, reset, and focusLine (12.0864ms)
✔ playgrounds integrate enhanceCodeEditor, single Reset button, and clickable [data-jump-line] errors (63.9887ms)
✔ ALL_CURRICULUM_FILES matches index.html script order up to learning-plan.js (3.4038ms)
✔ createBrowserStubs provides minimal Map-backed storage and browser APIs (0.446ms)
✔ all 27 courses load cleanly in vm with unique lesson titles and itemsByCourse entries (18.1637ms)
✔ loadCurriculumContext accepts extraFiles without crashing on browser stubs (9.9164ms)
✔ SITE_RUNTIME_ASSETS and getBuildAssets include HTML assets, workers, code-recorder, vendor, and lazy hooks (2.0685ms)
✔ node build-site.mjs creates dist/ containing index.html and all expected assets (160.8203ms)
✔ importing build-site.mjs does not run buildSideEffects when imported as a module (35.0373ms)
ℹ tests 15
ℹ suites 0
ℹ pass 15
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 296.7134
Static site ready in dist/
```

## Self-Review Notes
- Verified `code-recorder.js` parses cleanly inside a bare worker-like `node:vm` context (`worker-parse-ok`) without browser `document` or `editor-ui.js` globals.
- Verified `dist/editor-ui.js` exists after `node build-site.mjs` and `dist/index.html` loads `editor-ui.js` with `defer` on line 19 immediately before `code-recorder.js` on line 20.
- Updated `ALL_CURRICULUM_FILES` in `tests/helpers/load-site.mjs` alongside `index.html` so `tests/curriculum.test.mjs`'s script-order invariant remains exact.
- Used CSS variable fallbacks (`var(--example-bg, var(--surface))`, `var(--example-ink, var(--ink))`, `var(--example-line, var(--line))`, `var(--lesson-accent, var(--accent))`, `var(--highlight, var(--wash))`) in `player.css` so `.code-editor-shell` renders consistently in both `.lesson-player` roadmap views and classic `.lesson` HTML courses across light and dark themes.

---

## Fix Round 1 Report

### Findings Addressed
1. **Fixed `.editor-body` CSS Grid sizing and `.editor-gutter` height constraint (`player.css:197-202`):**
   Changed `.editor-body` from `display: flex; align-items: stretch;` to `display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: stretch;` and updated `.editor-gutter` to `height: 0; min-height: 100%; box-sizing: border-box; overflow: hidden;` with matching `font: 13px/1.6 var(--mono)` and `padding: 12px 0`, removing `flex: 1 1 auto;` from `.code-editor-shell .editor-body textarea`. Now `<textarea>` controls container height (`rows` and vertical `resize`), while `.editor-gutter` tracks the exact grid height and scrolls smoothly via `syncScroll()`. Also added explicit light/dark background fallbacks and `color-mix` highlights on `.editor-gutter-line.editor-error-line` (`player.css:200-201`).
2. **Added `bindTopicLab` JS and SQL `Run case` error-line & `[data-jump-line]` tests (`tests/core.test.mjs:3,1034-1128`):**
   Added tests driving `bindTopicLab` for both JavaScript (`runJsCase` instrumented via `vendor/acorn/acorn.js` returning `{ error, line: 2 }`) and SQLite (`SqlErrorWorker` emitting trace frame line 2 + `{ error }`), asserting `firstErrorLine` resolution, `.editor-error-line` highlighting on gutter line 2, `[data-jump-line="2"]` rendering in `#lab-log`, and `#lab-code` focus + line-2 selection (`30..50` JS, `10..28` SQL) on click.

### Verification Command & Output
Command: `node --test tests/core.test.mjs tests/curriculum.test.mjs; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; node build-site.mjs`
```text
✔ typedFrameSrcdoc emits strict CSP, escapes </script, avoids unsafe-eval, and executes in EvalError-enforced VM (33.0019ms)
✔ typedFrameSrcdoc with jsx: true mints in-frame blob: URLs from reactSources and executes without unsafe-eval (29.8522ms)
✔ typedFrameSrcdoc uses collision-free hook parameter so const __typedPlayback does not collide (30.6784ms)
✔ loadReactScriptSources fetches vendor/react texts into cached Promise and clears cache on rejection (16.7498ms)
✔ bindTypedPlayground sets sandbox="allow-scripts", embeds reactSources for JSX, and aborts message listener via AbortSignal (20.1486ms)
✔ editor-ui pure helpers: lineNumbersText, lineOffset, and applyIndentEdit (8.7412ms)
✔ enhanceCodeEditor enforces non-trapping Tab/Esc accessibility, Ctrl/Cmd+Enter run, reset, and focusLine (14.0499ms)
✔ playgrounds integrate enhanceCodeEditor, single Reset button, and clickable [data-jump-line] errors (80.9743ms)
✔ ALL_CURRICULUM_FILES matches index.html script order up to learning-plan.js (3.5194ms)
✔ createBrowserStubs provides minimal Map-backed storage and browser APIs (0.4876ms)
✔ all 27 courses load cleanly in vm with unique lesson titles and itemsByCourse entries (19.0757ms)
✔ loadCurriculumContext accepts extraFiles without crashing on browser stubs (11.454ms)
✔ SITE_RUNTIME_ASSETS and getBuildAssets include HTML assets, workers, code-recorder, vendor, and lazy hooks (2.1362ms)
✔ node build-site.mjs creates dist/ containing index.html and all expected assets (168.9361ms)
✔ importing build-site.mjs does not run buildSideEffects when imported as a module (41.5204ms)
ℹ tests 15
ℹ suites 0
ℹ pass 15
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 355.1346
Static site ready in dist/
```
