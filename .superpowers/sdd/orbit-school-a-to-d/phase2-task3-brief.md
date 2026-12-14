# Phase 2 Task 3 Brief: Compressed URL-Hash Code Snapshot Sharing (`sync.js`, Playgrounds, `player.js`)

## Goal
Add compressed URL-hash code snapshot encoding/decoding (`#snapshot=...`), `"Share code link"` buttons across all four playground types (HTML, TypeScript/React, JS/SQL, Python), and a non-blocking `"Load shared code into editor?"` confirmation banner in `player.js` that backs up the learner's prior draft before applying a snapshot.

## Files
- Modify: `sync.js`, `app.js`, `code-recorder.js`, `roadmap-labs.js`, `python-playground.js`, `player.js`, `player.css`, `tests/core.test.mjs`

## Interfaces
- `sync.js` produces:
  - `encodeCodeSnapshot({ course, lesson, step, code, input = '' }): Promise<string>`:
    - Serializes `{ course, lesson, step, code, input }` to UTF-8 JSON.
    - When `typeof CompressionStream === 'function'`, compresses with `CompressionStream('deflate-raw')` and returns `'v1:' + base64url`.
    - Otherwise falls back cleanly to `'raw:' + base64url(utf8Bytes)`.
    - Enforces a 16,384-byte (16 KB) maximum on the returned encoded string (`if (encoded.length > 16384) throw new Error(...)` with a descriptive size error).
  - `decodeCodeSnapshot(hashOrValue: string): Promise<{ course: string, lesson: number, step: number, code: string, input: string } | null>`:
    - Accepts `'#snapshot=...'` or raw `'v1:...'` / `'raw:...'`.
    - Decodes `'v1:'` via `DecompressionStream('deflate-raw')` (if available) and `'raw:'` via UTF-8 base64url decode.
    - Validates plain object with `typeof code === 'string'`; returns `null` safely on corrupt/unknown/empty inputs without throwing.
  - `attachSnapshotShareButton(container, getter, options = {})`:
    - Appends `<button type="button" class="secondary snapshot-share-btn">Share code link</button>` to `container` (skipping duplicate if already attached, and attaching listener with `{ signal }`).
    - On click: calls `getter()` -> `{ course, lesson, step, code, input }`, awaits `encodeCodeSnapshot(...)`, builds full share URL (`?course=...&lesson=...&step=...#snapshot=...`, preserving `goal` if present in `location.search`), attempts `navigator.clipboard.writeText(url)` and updates a polite `role="status"` output (or shows a selectable `<input class="snapshot-fallback-url" readonly>` if clipboard is unavailable or throws, or shows the 16 KB length error cleanly).
- Playgrounds:
  - `app.js` (`bindEditor`): attach `"Share code link"` in the `.actions` row beside `#reset-code`, reading `#code.value` + route params.
  - `code-recorder.js` (`bindTypedPlayground`): attach `"Share code link"` in `.typed-actions` (next to `[data-typed-run]`), reading `#typed-code.value` + route params.
  - `roadmap-labs.js` (`bindTopicLab`): attach `"Share code link"` in `.lab .actions`, reading `#lab-code.value` + route params.
  - `python-playground.js` (`bindPythonLab`): attach `"Share code link"` in `.lab .actions`, reading `#lab-code.value` + `#lab-input.value` + route params.
- `player.js` (`renderLesson`):
  - When `location.hash.startsWith('#snapshot=')`, decode via `decodeCodeSnapshot(location.hash)`.
  - If valid (and `!signal?.aborted`), render a non-blocking inline `.snapshot-banner` banner inside `.lesson-player`:
    - Text: `"Load shared code into editor? Your current saved draft will be backed up first."`
    - Buttons: `<button type="button" class="primary" id="snapshot-load">Load snapshot</button>` and `<button type="button" class="secondary" id="snapshot-dismiss">Dismiss</button>`.
    - Clicking **Load snapshot**: finds the active editor textarea (`#typed-code` || `#lab-code` || `#code`), saves `{ savedAt, key, code: currentValue, inputKey, inputValue }` into `localStorage` under `'orbit.snapshot.backup'` if a non-empty draft exists, sets the editor value to `snapshot.code` and dispatches `'input'` so `bindDraft` persists it (and if `#lab-input` is a `<textarea>` and `typeof snapshot.input === 'string'`, sets `#lab-input.value` and dispatches `'input'`), strips `#snapshot=...` via `history.replaceState` (wrapped in `try/catch`), and updates banner status (`"Shared code loaded. Previous draft backed up."`) while removing action buttons.
    - Clicking **Dismiss**: strips `#snapshot=...` via `history.replaceState` (wrapped in `try/catch`) and removes `.snapshot-banner`.
- `player.css`: Style `.snapshot-banner` and `.snapshot-fallback-url` using theme tokens (`--panel-soft`, `--line`, `--lesson-accent`, `--ink`, `--bg`).

## Requirements & TDD Steps
1. **RED:** Add tests in `tests/core.test.mjs`:
   - `encodeCodeSnapshot` -> `decodeCodeSnapshot` round-trips `{ course, lesson, step, code, input }` including Unicode (`"Ada — 5★"`), both with `CompressionStream` (`v1:`) and with `CompressionStream: undefined` (`raw:` fallback).
   - `encodeCodeSnapshot` throws a descriptive length error when encoded output exceeds 16,384 bytes (`> 16 KB`).
   - `decodeCodeSnapshot` returns `null` for malformed/corrupted payloads (`'v1:!!!'`, `'raw:not-json'`, `''`).
   - `attachSnapshotShareButton` attaches a button and writes `#snapshot=` URL cleanly (testing both clipboard success and fallback URL input when clipboard rejects).
   - `renderLesson` with `#snapshot=...` renders `#snapshot-load` / `#snapshot-dismiss` without immediately overwriting an existing draft, and clicking `#snapshot-load` backs up the old draft to `orbit.snapshot.backup` before applying the shared code.
2. Run `node --test tests/core.test.mjs` and confirm it FAILS (`encodeCodeSnapshot is not defined`).
3. **GREEN:** Implement snapshot functions in `sync.js` and wire playgrounds, `player.js`, and `player.css`. Also address Task 2 minor note in `sync.js` (defer `URL.revokeObjectURL`, clear stale `pendingPayload` when `!file`).
4. Run `node --test tests/core.test.mjs tests/curriculum.test.mjs` and `node build-site.mjs` and verify ALL tests pass cleanly.

## Global Constraints
- Zero backend server; pure static `dist/`; zero new npm dependencies.
- Cap `#snapshot=` encoded payload at 16,384 bytes (16 KB).
- Never silently overwrite a learner's local draft when opening `#snapshot=`; always prompt first and back up into `orbit.snapshot.backup`.
- Windows PowerShell 5.1; use `;` instead of `&&`.
- Write full report to `.superpowers/sdd/orbit-school-a-to-d/phase2-task3-report.md`.
