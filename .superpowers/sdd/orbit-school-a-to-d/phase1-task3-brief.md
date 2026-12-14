# Phase 1 Task 3 Brief: Accessible Enhanced Code Editor (`editor-ui.js`) & Universal Reset

## Goal
Build a zero-dependency accessible code editor enhancer (`editor-ui.js`) wrapping every playground `<textarea>` with synchronized line numbers, `Esc`-toggleable `Tab`/`Shift+Tab` indentation (zero keyboard traps!), `Ctrl/Cmd+Enter` run shortcut, clickable error-line jumping, and universal Reset starter code buttons across HTML, TS/React, JS, SQL, and Python playgrounds.

## Files
- Create: `editor-ui.js`
- Modify: `index.html`, `player.css`, `app.js`, `code-recorder.js`, `roadmap-labs.js`, `python-playground.js`, `build-site.mjs`, `tests/core.test.mjs`

## Interfaces
- `editor-ui.js` produces:
  - `lineNumbersText(source: string): string` -> 1-based line numbers separated by `\n` (minimum `"1"`).
  - `lineOffset(source: string, lineNumber: number): { start: number, end: number }` -> UTF-16 character offsets for 1-based `lineNumber` (clamped to valid line range).
  - `applyIndentEdit(value: string, selectionStart: number, selectionEnd: number, outdent?: boolean): { value: string, selectionStart: number, selectionEnd: number }` -> 2-space indent/outdent preserving multi-line selections cleanly.
  - `enhanceCodeEditor(textarea, { starter?, draftKey?, onRun?, statusEl?, showReset = true, signal? })` -> wraps `textarea` in `.code-editor-shell` with `.editor-toolbar` (`Tab` mode toggle button, keyboard hint, optional Reset button) and `.editor-gutter`, returning `{ updateGutter(), highlightLine(lineNumber), clearError(), focusLine(lineNumber), reset(), getTabMode(), destroy() }`.
- Consumers:
  - `app.js` (`bindEditor`): attach `enhanceCodeEditor` to `#code` with `{ starter: text, draftKey, onRun: () => document.querySelector('#run')?.click(), showReset: false }` (keeping existing `#reset-code` so only ONE Reset button renders, calling `editorApi.updateGutter()` when `#reset-code` runs!).
  - `code-recorder.js` (`bindTypedPlayground`): attach `enhanceCodeEditor` to `#typed-code` (`starter: source`, `draftKey: key + '.typed'`, `onRun: () => button.click()`, `statusEl: status`, `showReset: true`, `signal`), highlight/render clickable `[data-jump-line]` error button when `compiled.error` or `typed-error` has a line number, and also call `playback.finish()` cleanly on `compiled.error` / `catch`!
  - `roadmap-labs.js` (`bindTopicLab`): attach `enhanceCodeEditor` to `#lab-code` (`starter: lab.starter`, `draftKey: key + '.lab'`, `onRun: () => run.click()`, `statusEl: out`, `showReset: true`).
  - `python-playground.js` (`bindPythonLab`): attach `enhanceCodeEditor` to `#lab-code` (`starter: lab.starter`, `draftKey: key + '.lab'`, `onRun: () => run.click()`, `statusEl: out`, `showReset: true`; resetting can restore `lab.starter` and optionally expose sample reset or keep `#lab-input` clean).

## Requirements & TDD Steps
1. **RED:** Add tests in `tests/core.test.mjs` loading `editor-ui.js`:
   - `lineNumbersText("a\nb\nc")` -> `"1\n2\n3"`; `lineNumbersText("")` -> `"1"`.
   - `lineOffset("first\nsecond\nthird", 2)` -> `{ start: 6, end: 12 }`.
   - `applyIndentEdit("a\nb", 0, 0, false)` inserts `"  "` (`"  a\nb"`, selection `{2, 2}`); multi-line selection indents all touched lines; `outdent = true` removes up to 2 leading spaces per line without corrupting unindented lines.
   - `enhanceCodeEditor` in a DOM mock: starts with `tabMode === 'navigate'` (so pressing `Tab` does NOT preventDefault or trap keyboard focus!); pressing `Escape` toggles `tabMode` to `'indent'` (pressing `Tab` inserts 2 spaces and calls `preventDefault()`, pressing `Escape` again restores `'navigate'` so `Tab` leaves the editor!); `(ctrlKey || metaKey) && Enter` triggers `onRun`; `reset()` restores `starter`, dispatches `input`, updates gutter, and announces status; `focusLine(2)` highlights line 2 and selects that line.
2. Run `node --test tests/core.test.mjs` and confirm it FAILS (`editor-ui.js` / helpers missing).
3. **GREEN:**
   - Implement `editor-ui.js` cleanly (using `{ signal }` on listeners if provided, safe guarding `textarea == null`, keeping `textarea` directly in `.code-editor-body` beside `.editor-gutter` so existing `field.value` / `bindDraft` / `querySelector('#code')` keep working).
   - Add `.code-editor-shell`, `.editor-toolbar`, `.editor-body`, `.editor-gutter`, `.editor-error-line`, `.error-line-jump` styles in `player.css` using existing light/dark CSS tokens.
   - Integrate into `app.js`, `code-recorder.js`, `roadmap-labs.js`, `python-playground.js`, `index.html` (load `editor-ui.js` with `defer` before `code-recorder.js`), and `build-site.mjs` (ensure `editor-ui.js` is in `SITE_RUNTIME_ASSETS` or scraped from `index.html`).
4. Run `node --test tests/core.test.mjs tests/curriculum.test.mjs` and `node build-site.mjs` and verify ALL tests pass cleanly.

## Global Constraints
- Keyboard accessibility: `Tab` must NEVER trap keyboard users; `Esc` toggles `navigate` <-> `indent` mode cleanly (and starts in `navigate` mode or clearly toggleable with `Esc` so normal Tab navigation never unexpectedly traps focus!).
- Pure static `dist/`; zero new npm dependencies.
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/phase1-task3-report.md`.
