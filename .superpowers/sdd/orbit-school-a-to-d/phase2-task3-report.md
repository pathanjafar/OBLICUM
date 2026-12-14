# Phase 2 Task 3 Report: Compressed URL-Hash Code Snapshot Sharing

## Status
DONE

## Files Changed (with Line Numbers)
- `sync.js`:
  - L5-L6: Added `SNAPSHOT_MAX_BYTES = 16384` and `SNAPSHOT_BACKUP_KEY = 'orbit.snapshot.backup'`.
  - L355: Deferred `URL.revokeObjectURL?.(href)` via `setTimeout(() => URL.revokeObjectURL?.(href), 1000)` in `triggerJsonDownload` (Task 2 minor note).
  - L452-L462: Cleared `pendingPayload`, hid `#sync-import-preview` and `#sync-import-actions`, and cleared `#sync-import-status` when `!file` in `fileInput` change handler (Task 2 minor note).
  - L604-L712: Added UTF-8/base64url/stream helpers and `encodeCodeSnapshot({ course, lesson, step, code, input = '' })` using `CompressionStream('deflate-raw')` (`v1:`) with `raw:` UTF-8 base64url fallback and strict 16,384-byte max check.
  - L715-L762: Added `decodeCodeSnapshot(hashOrValue)` supporting `#snapshot=`, `v1:`, `raw:`, and percent-encoded `v1%3A`/`raw%3A`, returning `null` safely on corrupt/unknown/empty/non-object inputs.
  - L764-L885: Added `readSnapshotRouteParams()`, `buildSnapshotShareUrl()`, `findDirectChildWithClass()`, and `attachSnapshotShareButton(container, getter, options = {})` (appends `button.secondary.snapshot-share-btn`, skips duplicates, respects `{ signal }`, preserves `goal` in URL query, writes to `navigator.clipboard.writeText`, updates polite `role="status"` output, shows selectable `<input class="snapshot-fallback-url" readonly>` on clipboard error/unavailability, and displays 16 KB errors cleanly).
- `app.js`:
  - L139-L142: Wired `attachSnapshotShareButton` in `bindEditor` to `.source-panel .actions` beside `#reset-code`, reading `#code.value` + route params.
- `code-recorder.js`:
  - L280-L283: Wired `attachSnapshotShareButton` in `bindTypedPlayground` to `.typed-playground .actions` next to `[data-typed-run]`, reading `#typed-code.value` + route params.
- `roadmap-labs.js`:
  - L181-L184: Wired `attachSnapshotShareButton` in `bindTopicLab` to `.lab .actions`, reading `#lab-code.value` + route params.
- `python-playground.js`:
  - L53-L56: Wired `attachSnapshotShareButton` in `bindPythonLab` to `.lab .actions`, reading `#lab-code.value` + `#lab-input.value` + route params.
- `player.js`:
  - L125-L138: Added `findSnapshotTextarea` and `stripSnapshotHash` helpers.
  - L263-L361: In `renderLesson`, when `location.hash.startsWith('#snapshot=')`, decodes via `decodeCodeSnapshot(location.hash)` and renders inline `.snapshot-banner` with `#snapshot-load` (`Load snapshot`) and `#snapshot-dismiss` (`Dismiss`). Clicking `#snapshot-load` backs up any non-empty draft `{ savedAt, key, code, inputKey, inputValue }` to `localStorage['orbit.snapshot.backup']`, writes `snapshot.code` (and `snapshot.input` when `#lab-input` is a `<textarea>`) and dispatches `'input'`, strips `#snapshot=...` via `history.replaceState`, removes action buttons, and updates status (`"Shared code loaded. Previous draft backed up."`). Clicking `#snapshot-dismiss` strips `#snapshot=...` and removes `.snapshot-banner`.
- `player.css`:
  - L207-L213: Added wrapping for `.source-panel .actions, .typed-playground .actions`, plus `.snapshot-share-status`, `.snapshot-banner`, `.snapshot-banner-message`, `.snapshot-banner-actions`, `.snapshot-banner .primary`, and `.snapshot-fallback-url` using theme tokens (`--panel-soft`, `--line`, `--lesson-accent`, `--ink`, `--bg`, `--muted`).
- `tests/helpers/load-site.mjs`:
  - L262-L269: Forwarded `TextEncoder`, `TextDecoder`, `btoa`, `atob`, `CompressionStream`, `DecompressionStream`, `Blob`, `Response` into `vm.createContext` before `...stubs` so tests can run both native Node 24 globals and `CompressionStream: undefined` overrides.
- `tests/core.test.mjs`:
  - L2668-L2976: Added three tests covering `encodeCodeSnapshot`/`decodeCodeSnapshot` (Unicode, `v1:` + `raw:` fallback, >16 KB rejection, corrupt payloads), `attachSnapshotShareButton` (`goal` preservation, clipboard copy, fallback input on rejection, `AbortSignal`), all four playground attachments, and `renderLesson` `#snapshot=` prompt, `orbit.snapshot.backup` persistence, and dismiss behavior.

## TDD RED Output
Command: `node --test tests/core.test.mjs`
Result: Exit code 1 (23 pass, 3 fail)
Key failing assertions:
- `sync.js encodeCodeSnapshot and decodeCodeSnapshot round-trip Unicode, enforce 16 KB limit, and handle raw fallback + corrupt inputs`: `ReferenceError: encodeCodeSnapshot is not defined`
- `sync.js attachSnapshotShareButton copies #snapshot= URL, preserves goal, shows fallback input on clipboard rejection, and respects AbortSignal`: `ReferenceError: attachSnapshotShareButton is not defined`
- `All four playgrounds attach Share code link button and player.js prompts before backing up and loading #snapshot=`: `AssertionError [ERR_ASSERTION]: HTML playground should have Share code link`

## TDD GREEN Output & Build Output
Command: `node --test tests/core.test.mjs tests/curriculum.test.mjs; if ($LASTEXITCODE -eq 0) { node build-site.mjs }`
Result: Exit code 0
- `tests/core.test.mjs`: 26/26 passed
- `tests/curriculum.test.mjs`: 7/7 passed
- Total: 33/33 passed (0 failed, 0 skipped) in `904.2506ms`
- Build output: `Static site ready in dist/`

## Self-Review Notes
- In `code-recorder.js`, `typedPlaygroundMarkup` uses `<div class="actions">` inside `.typed-playground` (not `.typed-actions`); `bindTypedPlayground` locates `button?.closest?.('.actions') || code?.closest?.('.typed-playground')?.querySelector?.('.actions') || button?.parentElement`.
- In `tests/helpers/load-site.mjs` and `tests/core.test.mjs`, `createStubElement().querySelector` and `createDomStubsForEditor().document.querySelector` return fallback `div` stubs when selectors don't match. `sync.js` (`findDirectChildWithClass`) verifies class membership before skipping duplicate attaches, and `player.js` (`findSnapshotTextarea`) verifies `localName === 'textarea'` so `#lab-input` is only written when it is a `<textarea>` (Python labs) and never when it is a `<pre>` (JS/SQL labs) or a stub `div`.
- `stripSnapshotHash()` passes `location.search || '?'` to `history.replaceState` so both real browsers and `load-site.mjs`'s `history.replaceState` stub clear `location.hash` cleanly while preserving query parameters.
- Cross-realm `Uint8Array` handling in `sync.js` avoids `instanceof Uint8Array` and uses index loops and `Uint8Array.prototype.set`, with concurrent `Promise.all` stream read/write in `runStreamTransform` to prevent backpressure deadlocks.
