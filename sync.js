const BACKUP_SCHEMA = 'orbit-school.backup.v1';
const SYNC_TOKEN_KEY = 'orbit.sync.token';
const SYNC_GIST_ID_KEY = 'orbit.sync.gistId';
const SYNC_LAST_SYNCED_KEY = 'orbit.sync.lastSyncedAt';
const GIST_BACKUP_FILENAME = 'orbit-school-progress.json';
const GIST_API_URL = 'https://api.github.com/gists';
const FORBIDDEN_BACKUP_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const ESTIMATED_VENDOR_MB = 39.6;
const SNAPSHOT_MAX_BYTES = 16384;
const SNAPSHOT_BACKUP_KEY = 'orbit.snapshot.backup';

function syncEscapeHtml(value) {
  if (typeof escapeHtml === 'function') return escapeHtml(value);
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function syncResolveStorage(storage) {
  if (storage !== undefined) return storage;
  return typeof localStorage !== 'undefined' ? localStorage : null;
}

function syncResolveSessionStorage(session) {
  if (session !== undefined) return session;
  return typeof sessionStorage !== 'undefined' ? sessionStorage : null;
}

function syncReadStorageItem(storage, key) {
  if (!storage || typeof storage.getItem !== 'function') return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function syncWriteStorageItem(storage, key, value) {
  if (!storage || typeof storage.setItem !== 'function') return;
  try {
    storage.setItem(key, value);
  } catch {}
}

function syncRemoveStorageItem(storage, key) {
  if (!storage || typeof storage.removeItem !== 'function') return;
  try {
    storage.removeItem(key);
  } catch {}
}

function isAllowedOrbitKey(key) {
  return (
    typeof key === 'string' &&
    key !== SYNC_TOKEN_KEY &&
    !FORBIDDEN_BACKUP_KEYS.has(key) &&
    (key.startsWith('orbit-school.') || key.startsWith('orbit.'))
  );
}

function isPlainObjectSafe(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  if (Object.prototype.toString.call(val) !== '[object Object]') return false;
  const proto = Object.getPrototypeOf(val);
  return proto === null || (Object.getPrototypeOf(proto) === null && proto.constructor?.name === 'Object');
}

function isArraySetKey(key) {
  return (
    key.startsWith('orbit-school.completed.') ||
    key === 'orbit-school.saved.v1' ||
    key === 'orbit.knowledge-tree.reviewed.v1' ||
    key === 'orbit.roadmap.project.v1'
  );
}

function isCheckpointKey(key) {
  return key.endsWith('.check');
}

function isDraftKey(key) {
  return (
    key.startsWith('orbit.work.') ||
    key.startsWith('orbit.roadmap.project.v1.evidence.')
  );
}

function parseJsonArraySafe(raw) {
  if (typeof raw !== 'string') return { ok: false, items: [] };
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? { ok: true, items: parsed } : { ok: false, items: [] };
  } catch {
    return { ok: false, items: [] };
  }
}

/**
 * Export all Orbit School progress keys from storage, excluding orbit.sync.token and non-Orbit keys.
 * @param {Storage|object|null} [storage]
 */
function exportProgressBackup(storage, options = {}) {
  const store = syncResolveStorage(storage);
  const omitDrafts = Boolean(options?.omitDrafts);
  const data = {};
  if (store && typeof store.length === 'number' && typeof store.key === 'function') {
    const keys = [];
    for (let i = 0; i < store.length; i++) {
      let key = null;
      try {
        key = store.key(i);
      } catch {
        key = null;
      }
      if (isAllowedOrbitKey(key) && (!omitDrafts || !isDraftKey(key))) keys.push(key);
    }
    keys.sort();
    for (const key of keys) {
      const value = syncReadStorageItem(store, key);
      if (typeof value === 'string') {
        data[key] = value;
      }
    }
  }
  return {
    schema: BACKUP_SCHEMA,
    exportedAt: new Date().toISOString(),
    data
  };
}

/**
 * Validate a backup JSON string or parsed object against schema, prototype-pollution, and key allowlist rules.
 * @param {string|object} raw
 */
function validateBackupPayload(raw) {
  let parsed = raw;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { ok: false, error: 'Invalid JSON backup file.' };
    }
  }
  if (!isPlainObjectSafe(parsed)) {
    return { ok: false, error: 'Backup payload must be a plain JSON object.' };
  }
  for (const key of Object.getOwnPropertyNames(parsed)) {
    if (FORBIDDEN_BACKUP_KEYS.has(key)) {
      return { ok: false, error: 'Disallowed key in backup payload.' };
    }
  }
  if (parsed.schema !== BACKUP_SCHEMA) {
    return { ok: false, error: 'Unsupported backup schema.' };
  }
  if (!isPlainObjectSafe(parsed.data)) {
    return { ok: false, error: 'Backup data must be a plain object.' };
  }

  const cleanData = {};
  for (const key of Object.getOwnPropertyNames(parsed.data)) {
    if (FORBIDDEN_BACKUP_KEYS.has(key)) {
      return { ok: false, error: 'Disallowed key in backup data.' };
    }
    if (key === SYNC_TOKEN_KEY) {
      return { ok: false, error: 'Sync token cannot be imported.' };
    }
    if (!isAllowedOrbitKey(key)) {
      return { ok: false, error: 'Invalid backup key: ' + key };
    }
    const desc = Object.getOwnPropertyDescriptor(parsed.data, key);
    const value = desc ? desc.value : undefined;
    if (typeof value !== 'string') {
      return { ok: false, error: 'Backup values must be strings: ' + key };
    }
    cleanData[key] = value;
  }

  return {
    ok: true,
    payload: {
      schema: BACKUP_SCHEMA,
      exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : '',
      data: cleanData
    }
  };
}

/**
 * Compute preview diff counts before applying a validated backup payload against local storage.
 * @param {object} payload
 * @param {Storage|object|null} [storage]
 */
function summarizeBackupDiff(payload, storage) {
  const check = validateBackupPayload(payload);
  if (!check.ok) {
    throw new Error(check.error);
  }
  const store = syncResolveStorage(storage);
  let addedCompleted = 0;
  let addedCheckpoints = 0;
  let updatedDrafts = 0;
  let newKeys = 0;

  for (const [key, incomingVal] of Object.entries(check.payload.data)) {
    const localVal = syncReadStorageItem(store, key);
    if (localVal === null) newKeys++;

    if (key.startsWith('orbit-school.completed.')) {
      const localParsed = parseJsonArraySafe(localVal);
      const incomingParsed = parseJsonArraySafe(incomingVal);
      if (incomingParsed.ok) {
        const localSet = new Set(localParsed.items);
        const seenIncoming = new Set();
        for (const item of incomingParsed.items) {
          if (!localSet.has(item) && !seenIncoming.has(item)) {
            seenIncoming.add(item);
            addedCompleted++;
          }
        }
      }
    } else if (isCheckpointKey(key)) {
      if (incomingVal === 'passed' && localVal !== 'passed') {
        addedCheckpoints++;
      }
    } else if (isDraftKey(key)) {
      if (incomingVal.trim().length > 0 && incomingVal !== localVal) {
        updatedDrafts++;
      }
    }
  }

  return { addedCompleted, addedCheckpoints, updatedDrafts, newKeys };
}

/**
 * Apply a validated backup payload using 'merge' or 'replace' semantics, preserving orbit.sync.token.
 * @param {object} payload
 * @param {'merge'|'replace'} [mode]
 * @param {Storage|object|null} [storage]
 */
function applyBackupImport(payload, mode = 'merge', storage) {
  const check = validateBackupPayload(payload);
  if (!check.ok) {
    throw new Error(check.error);
  }
  if (mode !== 'merge' && mode !== 'replace') {
    throw new Error('Invalid import mode: ' + mode);
  }
  const store = syncResolveStorage(storage);
  if (!store || typeof store.setItem !== 'function') {
    return { appliedKeys: 0 };
  }

  let appliedKeys = 0;
  const entries = Object.entries(check.payload.data);

  if (mode === 'replace') {
    if (
      typeof store.length === 'number' &&
      typeof store.key === 'function' &&
      typeof store.removeItem === 'function'
    ) {
      const toRemove = [];
      for (let i = 0; i < store.length; i++) {
        let key = null;
        try {
          key = store.key(i);
        } catch {
          key = null;
        }
        if (isAllowedOrbitKey(key)) toRemove.push(key);
      }
      for (const key of toRemove) {
        try {
          store.removeItem(key);
        } catch {}
      }
    }
    for (const [key, value] of entries) {
      if (!isAllowedOrbitKey(key)) continue;
      try {
        store.setItem(key, value);
        appliedKeys++;
      } catch {}
    }
    return { appliedKeys };
  }

  for (const [key, incomingVal] of entries) {
    if (!isAllowedOrbitKey(key)) continue;
    const localVal = syncReadStorageItem(store, key);

    if (isArraySetKey(key)) {
      const incomingParsed = parseJsonArraySafe(incomingVal);
      if (!incomingParsed.ok) continue;
      const localParsed = parseJsonArraySafe(localVal);
      const union = [...new Set([...localParsed.items, ...incomingParsed.items])];
      try {
        store.setItem(key, JSON.stringify(union));
        appliedKeys++;
      } catch {}
      continue;
    }

    if (isCheckpointKey(key)) {
      if (localVal === 'passed') continue;
      if (incomingVal === 'passed' || incomingVal === 'retry') {
        try {
          store.setItem(key, incomingVal);
          appliedKeys++;
        } catch {}
      }
      continue;
    }

    if (isDraftKey(key)) {
      if (localVal !== null && localVal.trim().length > 0 && incomingVal.trim().length === 0) {
        continue;
      }
      if (incomingVal.length > 0 || localVal === null) {
        try {
          store.setItem(key, incomingVal);
          appliedKeys++;
        } catch {}
      }
      continue;
    }

    if (incomingVal.length > 0 || localVal === null) {
      try {
        store.setItem(key, incomingVal);
        appliedKeys++;
      } catch {}
    }
  }

  return { appliedKeys };
}

function buildProgressSummaryMarkup() {
  const stats = typeof getOverallProgress === 'function' ? getOverallProgress() : null;
  if (!stats) return '';
  return `<div class="sync-stat"><dt>Web courses</dt><dd>${stats.webCompleted} / ${stats.webTotal}</dd></div>` +
    `<div class="sync-stat"><dt>Online courses</dt><dd>${stats.onlineCompleted} / ${stats.onlineTotal}</dd></div>` +
    `<div class="sync-stat"><dt>Roadmap</dt><dd>${stats.roadmapCompleted} / ${stats.roadmapTotal}</dd></div>` +
    `<div class="sync-stat"><dt>Milestones</dt><dd>${stats.milestonesDone} / ${stats.milestonesTotal}</dd></div>`;
}

function readBackupFileText(file) {
  if (!file) return Promise.resolve('');
  if (typeof file.text === 'function') return file.text();
  if (typeof FileReader !== 'undefined') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error || new Error('Unable to read file.'));
      reader.readAsText(file);
    });
  }
  return Promise.resolve('');
}

function sanitizeGistMessage(message, token) {
  const text = String(message || '').trim();
  if (!text) return '';
  return token ? text.split(token).join('[redacted]') : text;
}

async function buildGistHttpError(res, token) {
  const status = res?.status ?? 0;
  if (status === 401) {
    return new Error('GitHub authentication failed (401). Check your personal access token.');
  }
  if (status === 403) {
    return new Error('GitHub access denied (403). Ensure your token has the "gists" scope and has not hit rate limits.');
  }
  if (status === 404) {
    return new Error('GitHub Gist not found (404). Check the Gist ID or create a new Gist.');
  }
  let detail = '';
  try {
    if (typeof res?.text === 'function') {
      const raw = await res.text();
      if (raw) {
        try {
          const data = JSON.parse(raw);
          if (data && typeof data.message === 'string') {
            detail = sanitizeGistMessage(data.message, token);
          }
        } catch {
          detail = sanitizeGistMessage(raw, token);
        }
      }
    } else if (typeof res?.json === 'function') {
      const data = await res.json();
      if (data && typeof data.message === 'string') {
        detail = sanitizeGistMessage(data.message, token);
      }
    }
  } catch {}
  return new Error(`GitHub Gist request failed (${status || 'network'})${detail ? ': ' + detail : '.'}`);
}

function buildGistHeaders(token, includeContentType = false) {
  const headers = {
    Authorization: 'Bearer ' + token,
    Accept: 'application/vnd.github+json'
  };
  if (includeContentType) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

function buildGistRequestPayload(backup) {
  return JSON.stringify({
    description: 'Orbit School Progress Backup',
    public: false,
    files: {
      [GIST_BACKUP_FILENAME]: {
        content: JSON.stringify(backup, null, 2)
      }
    }
  });
}

async function gistFetchOrThrow(fetchImpl, url, init, token) {
  if (typeof fetchImpl !== 'function') {
    throw new Error('Fetch API is unavailable in this browser.');
  }
  let res;
  try {
    res = await fetchImpl(url, init);
  } catch (err) {
    const msg = sanitizeGistMessage(err?.message, token);
    throw new Error(msg ? `GitHub Gist network error: ${msg}` : 'GitHub Gist network error.');
  }
  if (!res?.ok) {
    throw await buildGistHttpError(res, token);
  }
  return res;
}

/**
 * Create a client-side GitHub Gist sync helper with strict token hygiene and merge-on-pull semantics.
 * @param {typeof fetch} [fetchImpl]
 */
function gistSyncClient(fetchImpl = typeof fetch === 'function' ? fetch : null) {
  function storeToken(token, remember = false, storage = syncResolveStorage(), session = syncResolveSessionStorage()) {
    const cleanToken = typeof token === 'string' ? token.trim() : '';
    const store = syncResolveStorage(storage);
    const sess = syncResolveSessionStorage(session);
    if (!cleanToken) {
      syncRemoveStorageItem(store, SYNC_TOKEN_KEY);
      syncRemoveStorageItem(sess, SYNC_TOKEN_KEY);
      return;
    }
    if (remember === true) {
      syncWriteStorageItem(store, SYNC_TOKEN_KEY, cleanToken);
      syncRemoveStorageItem(sess, SYNC_TOKEN_KEY);
    } else {
      syncWriteStorageItem(sess, SYNC_TOKEN_KEY, cleanToken);
      syncRemoveStorageItem(store, SYNC_TOKEN_KEY);
    }
  }

  function loadToken(storage = syncResolveStorage(), session = syncResolveSessionStorage()) {
    const store = syncResolveStorage(storage);
    const sess = syncResolveSessionStorage(session);
    const sessionVal = syncReadStorageItem(sess, SYNC_TOKEN_KEY);
    if (typeof sessionVal === 'string' && sessionVal.trim()) {
      return { token: sessionVal.trim(), remembered: false };
    }
    const localVal = syncReadStorageItem(store, SYNC_TOKEN_KEY);
    if (typeof localVal === 'string' && localVal.trim()) {
      return { token: localVal.trim(), remembered: true };
    }
    return { token: '', remembered: false };
  }

  function clearToken(storage = syncResolveStorage(), session = syncResolveSessionStorage()) {
    const store = syncResolveStorage(storage);
    const sess = syncResolveSessionStorage(session);
    syncRemoveStorageItem(store, SYNC_TOKEN_KEY);
    syncRemoveStorageItem(sess, SYNC_TOKEN_KEY);
  }

  async function push({ token, gistId = '', storage = syncResolveStorage() } = {}) {
    const cleanToken = typeof token === 'string' ? token.trim() : '';
    if (!cleanToken) {
      throw new Error('GitHub personal access token is required.');
    }
    const cleanGistId = typeof gistId === 'string' ? gistId.trim() : '';
    const store = syncResolveStorage(storage);
    const backup = exportProgressBackup(store);
    const url = cleanGistId ? `${GIST_API_URL}/${encodeURIComponent(cleanGistId)}` : GIST_API_URL;
    const method = cleanGistId ? 'PATCH' : 'POST';

    const res = await gistFetchOrThrow(
      fetchImpl,
      url,
      {
        method,
        headers: buildGistHeaders(cleanToken, true),
        body: buildGistRequestPayload(backup)
      },
      cleanToken
    );

    const resData = await res.json();
    const resolvedGistId = typeof resData?.id === 'string' && resData.id.trim() ? resData.id.trim() : cleanGistId;
    if (!resolvedGistId) {
      throw new Error('GitHub Gist response did not include a Gist ID.');
    }
    const syncedAt = new Date().toISOString();
    syncWriteStorageItem(store, SYNC_GIST_ID_KEY, resolvedGistId);
    syncWriteStorageItem(store, SYNC_LAST_SYNCED_KEY, syncedAt);
    return {
      gistId: resolvedGistId,
      syncedAt,
      dataKeys: Object.keys(backup.data).length
    };
  }

  async function pull({ token, gistId, storage = syncResolveStorage() } = {}) {
    const cleanToken = typeof token === 'string' ? token.trim() : '';
    if (!cleanToken) {
      throw new Error('GitHub personal access token is required.');
    }
    const cleanGistId = typeof gistId === 'string' ? gistId.trim() : '';
    if (!cleanGistId) {
      throw new Error('GitHub Gist ID is required to pull.');
    }
    const store = syncResolveStorage(storage);
    const gistUrl = `${GIST_API_URL}/${encodeURIComponent(cleanGistId)}`;

    const getRes = await gistFetchOrThrow(
      fetchImpl,
      gistUrl,
      {
        method: 'GET',
        headers: buildGistHeaders(cleanToken, false)
      },
      cleanToken
    );
    const gistData = await getRes.json();
    const fileEntry = gistData?.files?.[GIST_BACKUP_FILENAME];
    if (!fileEntry) {
      throw new Error(`Gist is missing "${GIST_BACKUP_FILENAME}".`);
    }

    let rawContent = typeof fileEntry.content === 'string' ? fileEntry.content : '';
    if (fileEntry.truncated && typeof fileEntry.raw_url === 'string' && fileEntry.raw_url) {
      const rawRes = await gistFetchOrThrow(fetchImpl, fileEntry.raw_url, { method: 'GET' }, cleanToken);
      rawContent = await rawRes.text();
    }

    const validation = validateBackupPayload(rawContent);
    if (!validation.ok) {
      throw new Error(validation.error || 'Invalid Gist backup payload.');
    }

    const diff = summarizeBackupDiff(validation.payload, store);
    const { appliedKeys } = applyBackupImport(validation.payload, 'merge', store);
    const mergedBackup = exportProgressBackup(store);

    await gistFetchOrThrow(
      fetchImpl,
      gistUrl,
      {
        method: 'PATCH',
        headers: buildGistHeaders(cleanToken, true),
        body: buildGistRequestPayload(mergedBackup)
      },
      cleanToken
    );

    const resolvedGistId = typeof gistData?.id === 'string' && gistData.id.trim() ? gistData.id.trim() : cleanGistId;
    const syncedAt = new Date().toISOString();
    syncWriteStorageItem(store, SYNC_GIST_ID_KEY, resolvedGistId);
    syncWriteStorageItem(store, SYNC_LAST_SYNCED_KEY, syncedAt);
    return {
      gistId: resolvedGistId,
      syncedAt,
      diff,
      appliedKeys
    };
  }

  return { push, pull, storeToken, loadToken, clearToken };
}

function triggerJsonDownload(filename, payload) {
  if (typeof Blob !== 'function' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    return false;
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body?.append?.(link);
  link.click?.();
  link.remove?.();
  setTimeout(() => URL.revokeObjectURL?.(href), 1000);
  return true;
}

/**
 * Render the ?view=sync backup, import diff/merge, and offline runtime cache workspace.
 * @param {object} [options]
 */
function renderSyncView(options = {}) {
  const mainEl = document.querySelector('#main') || document.querySelector('main');
  if (!mainEl) return;
  const signal = options?.signal;
  if (signal?.aborted) return;

  document.title = 'Sync & offline · Orbit School';
  const trailHtml = typeof backLink === 'function'
    ? backLink('Course path', '?path=web')
    : '<a class="back" href="?path=web"><span aria-hidden="true">←</span> Course path</a>';

  mainEl.innerHTML = `<div class="sync-view">
    <div class="trail">${trailHtml}</div>
    <h1>Sync &amp; offline</h1>
    <p class="lead">Export or restore your Orbit School progress as JSON, and manage cached browser runtimes for offline study.</p>
    <dl id="sync-progress-summary" class="sync-summary">${buildProgressSummaryMarkup()}</dl>
    <div class="sync-grid">
      <section id="sync-export-panel" class="sync-panel">
        <h2>Export backup</h2>
        <p>Download your completed lessons, checkpoints, saved courses, drafts, and milestone evidence as a portable JSON file.</p>
        <div class="actions"><button type="button" id="sync-export-btn" class="primary">Download JSON backup</button></div>
        <p id="sync-export-status" class="sync-status" role="status"></p>
      </section>
      <section id="sync-import-panel" class="sync-panel">
        <h2>Import backup</h2>
        <p>Select a backup JSON file or paste a transfer link / <code>#sync-backup=</code> code to preview changes before merging or replacing.</p>
        <label for="sync-import-file">Backup JSON file</label>
        <input id="sync-import-file" type="file" accept=".json,application/json">
        <div class="sync-paste-row">
          <input id="sync-paste-link" type="text" aria-label="Paste transfer link or #sync-backup code" placeholder="Paste ?view=sync#sync-backup=… link">
          <button type="button" id="sync-paste-btn" class="secondary">Load link</button>
        </div>
        <div id="sync-import-preview" class="sync-diff" hidden></div>
        <div id="sync-import-actions" class="actions" hidden>
          <button type="button" id="sync-merge-btn" class="secondary">Merge</button>
          <button type="button" id="sync-replace-btn" class="secondary">Replace</button>
        </div>
        <p id="sync-import-status" class="sync-status" role="status"></p>
      </section>
      <section id="sync-qr-panel" class="sync-panel sync-panel-wide">
        <h2>Zero-token device transfer (QR &amp; link)</h2>
        <p class="sync-note">Move your completed lessons, checkpoints, study plans, and milestones between phones and laptops without any account or GitHub token (credentials are always stripped).</p>
        <label class="sync-check" for="sync-qr-omit-drafts">
          <input id="sync-qr-omit-drafts" type="checkbox" checked>
          <span>Omit bulky editor drafts to keep QR code compact</span>
        </label>
        <div class="actions">
          <button type="button" id="sync-qr-btn" class="secondary">Generate QR &amp; transfer link</button>
          <button type="button" id="sync-qr-copy" class="secondary" hidden>Copy transfer link</button>
          <button type="button" id="sync-qr-download" class="secondary" hidden>Download QR (.svg)</button>
        </div>
        <div id="sync-qr-output" class="sync-qr-wrap" hidden></div>
        <p id="sync-qr-status" class="sync-status" role="status"></p>
      </section>
      <section id="sync-offline-panel" class="sync-panel">
        <h2>Offline runtimes</h2>
        <p>Pre-cache browser runtimes (Python, TypeScript, React, Acorn, SQLite) for offline lessons.</p>
        <p id="sync-offline-summary" role="status">Checking offline runtime cache…</p>
        <progress id="sync-offline-progress" max="100" value="0" hidden></progress>
        <div class="actions">
          <button type="button" id="sync-offline-download" class="secondary">Download all runtimes for offline</button>
          <button type="button" id="sync-offline-clear" class="secondary">Clear runtime cache</button>
        </div>
        <p id="sync-offline-status" class="sync-status" role="status"></p>
      </section>
      <section class="sync-panel sync-panel-wide" id="gist-sync-panel">
        <h2>GitHub Gist sync</h2>
        <p class="sync-note">Optional cross-device sync via a private GitHub Gist. Use a fine-grained personal access token with <code>gists</code> scope only — it stays in browser storage (session-only unless remembered) and is never included in exported JSON or Gist payloads.</p>
        <div class="sync-fields">
          <div class="sync-field">
            <label for="gist-token">Personal access token</label>
            <input id="gist-token" type="password" autocomplete="off" placeholder="github_pat_...">
          </div>
          <div class="sync-field">
            <label for="gist-id">Gist ID</label>
            <input id="gist-id" type="text" placeholder="Auto-created on first push">
          </div>
        </div>
        <label class="sync-check" for="gist-remember">
          <input id="gist-remember" type="checkbox">
          <span>Remember token in this browser</span>
        </label>
        <p id="gist-last-sync" class="sync-meta"></p>
        <div class="actions">
          <button type="button" id="gist-push" class="secondary">Push &amp; Create/Update Gist</button>
          <button type="button" id="gist-pull" class="secondary">Pull &amp; Merge</button>
          <button type="button" id="gist-disconnect" class="secondary">Disconnect &amp; forget token</button>
        </div>
        <p id="gist-status" class="sync-status" role="status"></p>
      </section>
    </div>
  </div>`;

  const progressSummaryEl = document.querySelector('#sync-progress-summary');
  const exportBtn = document.querySelector('#sync-export-btn');
  const exportStatusEl = document.querySelector('#sync-export-status');
  const fileInput = document.querySelector('#sync-import-file');
  const pasteInput = document.querySelector('#sync-paste-link');
  const pasteBtn = document.querySelector('#sync-paste-btn');
  const previewEl = document.querySelector('#sync-import-preview');
  const actionsEl = document.querySelector('#sync-import-actions');
  const mergeBtn = document.querySelector('#sync-merge-btn');
  const replaceBtn = document.querySelector('#sync-replace-btn');
  const importStatusEl = document.querySelector('#sync-import-status');
  const qrBtn = document.querySelector('#sync-qr-btn');
  const qrOmitDraftsEl = document.querySelector('#sync-qr-omit-drafts');
  const qrCopyBtn = document.querySelector('#sync-qr-copy');
  const qrDownloadBtn = document.querySelector('#sync-qr-download');
  const qrOutputEl = document.querySelector('#sync-qr-output');
  const qrStatusEl = document.querySelector('#sync-qr-status');
  const offlineSummaryEl = document.querySelector('#sync-offline-summary');
  const offlineProgressEl = document.querySelector('#sync-offline-progress');
  const offlineDownloadBtn = document.querySelector('#sync-offline-download');
  const offlineClearBtn = document.querySelector('#sync-offline-clear');
  const offlineStatusEl = document.querySelector('#sync-offline-status');

  let pendingPayload = null;

  function refreshProgressUi() {
    if (progressSummaryEl) {
      progressSummaryEl.innerHTML = buildProgressSummaryMarkup();
    }
    if (typeof updateNav === 'function') {
      updateNav();
    }
  }

  const listenerOpts = signal ? { signal } : undefined;

  exportBtn?.addEventListener('click', () => {
    const payload = exportProgressBackup();
    const dateStamp = new Date().toISOString().slice(0, 10);
    const filename = `orbit-school-backup-${dateStamp}.json`;
    const keyCount = Object.keys(payload.data).length;
    triggerJsonDownload(filename, payload);
    if (exportStatusEl) {
      exportStatusEl.textContent = `Exported ${keyCount} progress keys to ${filename}.`;
    }
  }, listenerOpts);

  fileInput?.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) {
      pendingPayload = null;
      if (previewEl) {
        previewEl.hidden = true;
        previewEl.innerHTML = '';
      }
      if (actionsEl) actionsEl.hidden = true;
      if (importStatusEl) importStatusEl.textContent = '';
      return;
    }
    let rawText = '';
    try {
      rawText = await readBackupFileText(file);
    } catch {
      if (signal?.aborted) return;
      pendingPayload = null;
      if (previewEl) previewEl.hidden = true;
      if (actionsEl) actionsEl.hidden = true;
      if (importStatusEl) importStatusEl.textContent = 'Could not read the selected file.';
      return;
    }
    if (signal?.aborted) return;

    const validation = validateBackupPayload(rawText);
    if (!validation.ok) {
      pendingPayload = null;
      if (previewEl) {
        previewEl.hidden = true;
        previewEl.innerHTML = '';
      }
      if (actionsEl) actionsEl.hidden = true;
      if (importStatusEl) importStatusEl.textContent = validation.error;
      return;
    }

    pendingPayload = validation.payload;
    showImportPreview(pendingPayload);
  }, listenerOpts);

  function showImportPreview(payload, sourceLabel = 'backup') {
    pendingPayload = payload;
    const diff = summarizeBackupDiff(pendingPayload);
    if (previewEl) {
      previewEl.innerHTML = `<strong>${syncEscapeHtml(sourceLabel)} preview</strong><ul>` +
        `<li>+${syncEscapeHtml(diff.addedCompleted)} completed lessons</li>` +
        `<li>+${syncEscapeHtml(diff.addedCheckpoints)} checkpoints</li>` +
        `<li>${syncEscapeHtml(diff.updatedDrafts)} updated drafts</li>` +
        `<li>${syncEscapeHtml(diff.newKeys)} new keys</li></ul>`;
      previewEl.hidden = false;
    }
    if (actionsEl) actionsEl.hidden = false;
    if (importStatusEl) {
      importStatusEl.textContent = `Ready to import: ${diff.addedCompleted} completed, ${diff.addedCheckpoints} checkpoints, ${diff.updatedDrafts} drafts, ${diff.newKeys} new keys (zero tokens included).`;
    }
  }

  async function loadTransferHashOrUrl(rawValue, label = 'Transfer link') {
    const res = await decodeBackupShareHash(rawValue);
    if (signal?.aborted) return;
    if (!res.ok) {
      pendingPayload = null;
      if (previewEl) { previewEl.hidden = true; previewEl.innerHTML = ''; }
      if (actionsEl) actionsEl.hidden = true;
      if (importStatusEl) importStatusEl.textContent = res.error || 'Could not decode transfer link.';
      return;
    }
    showImportPreview(res.payload, label);
  }

  pasteBtn?.addEventListener('click', () => {
    const val = pasteInput?.value || '';
    if (!val.trim()) {
      if (importStatusEl) importStatusEl.textContent = 'Paste a ?view=sync#sync-backup= link first.';
      return;
    }
    loadTransferHashOrUrl(val, 'Transfer link');
  }, listenerOpts);

  if (typeof location !== 'undefined' && typeof location.hash === 'string' && location.hash.includes('sync-backup=')) {
    loadTransferHashOrUrl(location.hash, 'Incoming QR / link transfer');
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('hashchange', () => {
      if (signal?.aborted) return;
      if (typeof location !== 'undefined' && typeof location.hash === 'string' && location.hash.includes('sync-backup=')) {
        loadTransferHashOrUrl(location.hash, 'Incoming QR / link transfer');
      }
    }, listenerOpts);
  }

  let latestQrSvg = '';
  let latestTransferUrl = '';

  qrBtn?.addEventListener('click', async () => {
    if (signal?.aborted) return;
    if (qrStatusEl) qrStatusEl.textContent = 'Encoding backup QR code…';
    try {
      const omitDrafts = Boolean(qrOmitDraftsEl?.checked);
      const { url, encoded, omittedDrafts } = await buildBackupShareUrl({ omitDrafts });
      if (signal?.aborted) return;
      latestTransferUrl = url;
      const qr = renderQrSvg(url);
      latestQrSvg = qr ? qr.svg : '';
      if (qrCopyBtn) qrCopyBtn.hidden = false;
      if (qrDownloadBtn) qrDownloadBtn.hidden = !qr;
      if (qrOutputEl) {
        qrOutputEl.hidden = false;
        qrOutputEl.innerHTML = `${qr ? qr.svg : ''}
          <div class="sync-qr-meta">
            <strong>${qr ? `QR v${qr.version} · ${qr.size}×${qr.size} modules` : 'Payload too large for v20 QR (use transfer link or Omit drafts)'}</strong>
            <input id="sync-transfer-url" type="text" readonly aria-label="Zero-token backup transfer URL" value="${syncEscapeHtml(url)}">
            <small>${encoded.length} compressed chars · 0 tokens/secrets included${omittedDrafts ? ' · editor drafts omitted' : ''}</small>
          </div>`;
      }
      if (qrStatusEl) {
        qrStatusEl.textContent = qr
          ? `Ready to scan (QR v${qr.version}, ${encoded.length} chars) — zero tokens transferred.`
          : `Transfer link ready (${encoded.length} chars). Enable "Omit bulky editor drafts" or copy the link.`;
      }
    } catch (err) {
      if (!signal?.aborted && qrStatusEl) {
        qrStatusEl.textContent = err?.message || 'Could not generate transfer QR code.';
      }
    }
  }, listenerOpts);

  qrCopyBtn?.addEventListener('click', async () => {
    if (!latestTransferUrl) return;
    const writeText = typeof navigator !== 'undefined' ? navigator?.clipboard?.writeText : null;
    if (typeof writeText === 'function') {
      try {
        await writeText.call(navigator.clipboard, latestTransferUrl);
        if (qrStatusEl) qrStatusEl.textContent = 'Transfer link copied (zero tokens included).';
        return;
      } catch {}
    }
    const urlInput = document.querySelector('#sync-transfer-url');
    urlInput?.focus?.();
    urlInput?.select?.();
    if (qrStatusEl) qrStatusEl.textContent = 'Copy the transfer link shown above.';
  }, listenerOpts);

  qrDownloadBtn?.addEventListener('click', () => {
    if (!latestQrSvg || typeof Blob !== 'function' || typeof URL?.createObjectURL !== 'function') return;
    const blob = new Blob([latestQrSvg], { type: 'image/svg+xml' });
    const href = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = href;
    a.download = 'orbit-sync-qr.svg';
    document.body?.append?.(a);
    a.click?.();
    a.remove?.();
    setTimeout(() => URL.revokeObjectURL?.(href), 1000);
    if (qrStatusEl) qrStatusEl.textContent = 'QR SVG downloaded.';
  }, listenerOpts);

  mergeBtn?.addEventListener('click', () => {
    if (!pendingPayload) return;
    const res = applyBackupImport(pendingPayload, 'merge');
    pendingPayload = null;
    if (actionsEl) actionsEl.hidden = true;
    refreshProgressUi();
    if (importStatusEl) {
      importStatusEl.textContent = `Merged backup (${res.appliedKeys} keys updated).`;
    }
  }, listenerOpts);

  replaceBtn?.addEventListener('click', () => {
    if (!pendingPayload) return;
    const res = applyBackupImport(pendingPayload, 'replace');
    pendingPayload = null;
    if (actionsEl) actionsEl.hidden = true;
    refreshProgressUi();
    if (importStatusEl) {
      importStatusEl.textContent = `Replaced local progress (${res.appliedKeys} keys applied).`;
    }
  }, listenerOpts);

  const offlineMgr = options.offlineManager || (typeof offlineCacheManager === 'function' ? offlineCacheManager() : null);

  async function refreshOfflineUi() {
    if (!offlineMgr) {
      if (offlineSummaryEl) offlineSummaryEl.textContent = 'Offline runtime caching unavailable.';
      if (offlineDownloadBtn) offlineDownloadBtn.disabled = true;
      if (offlineClearBtn) offlineClearBtn.disabled = true;
      return;
    }
    const status = await offlineMgr.getOfflineStatus();
    if (signal?.aborted) return;

    if (!status.supported) {
      if (offlineSummaryEl) {
        offlineSummaryEl.textContent = 'Offline runtime caching requires http(s) with Service Worker & Cache Storage support.';
      }
      if (offlineDownloadBtn) offlineDownloadBtn.disabled = true;
      if (offlineClearBtn) offlineClearBtn.disabled = true;
      return;
    }

    const estMb = status.total > 0
      ? ((status.cached / status.total) * ESTIMATED_VENDOR_MB).toFixed(1)
      : '0.0';
    if (offlineSummaryEl) {
      offlineSummaryEl.textContent = `${status.cached} / ${status.total} runtime files cached (~${estMb} MB of ~${ESTIMATED_VENDOR_MB.toFixed(1)} MB)`;
    }
    if (offlineDownloadBtn) offlineDownloadBtn.disabled = false;
    if (offlineClearBtn) offlineClearBtn.disabled = status.cached === 0;
  }

  refreshOfflineUi();

  offlineDownloadBtn?.addEventListener('click', async () => {
    if (!offlineMgr) return;
    offlineDownloadBtn.disabled = true;
    if (offlineClearBtn) offlineClearBtn.disabled = true;
    if (offlineProgressEl) {
      offlineProgressEl.hidden = false;
      offlineProgressEl.max = 100;
      offlineProgressEl.value = 0;
    }
    if (offlineStatusEl) offlineStatusEl.textContent = 'Downloading offline runtimes…';

    const summary = await offlineMgr.precacheAllVendorAssets(progress => {
      if (signal?.aborted) return;
      if (offlineProgressEl) offlineProgressEl.value = progress.percent ?? 0;
      if (offlineStatusEl) {
        offlineStatusEl.textContent = `Caching runtimes: ${progress.completed}/${progress.total} (${progress.percent}%)`;
      }
    });
    if (signal?.aborted) return;

    await refreshOfflineUi();
    if (signal?.aborted) return;
    if (offlineStatusEl) {
      offlineStatusEl.textContent = summary.ready
        ? `All ${summary.total} offline runtime files cached.`
        : `Cached ${summary.cached} of ${summary.total} runtime files (${summary.failed} failed).`;
    }
  }, listenerOpts);

  offlineClearBtn?.addEventListener('click', async () => {
    if (!offlineMgr) return;
    const cleared = await offlineMgr.clearRuntimeCache();
    if (signal?.aborted) return;
    if (offlineProgressEl) {
      offlineProgressEl.hidden = true;
      offlineProgressEl.value = 0;
    }
    await refreshOfflineUi();
    if (signal?.aborted) return;
    if (offlineStatusEl) {
      offlineStatusEl.textContent = cleared
        ? 'Runtime cache cleared.'
        : 'Runtime cache could not be cleared.';
    }
  }, listenerOpts);

  const gistClient = options.gistClient || gistSyncClient(options.fetch);
  const gistTokenEl = document.querySelector('#gist-token');
  const gistRememberEl = document.querySelector('#gist-remember');
  const gistIdEl = document.querySelector('#gist-id');
  const gistPushBtn = document.querySelector('#gist-push');
  const gistPullBtn = document.querySelector('#gist-pull');
  const gistDisconnectBtn = document.querySelector('#gist-disconnect');
  const gistLastSyncEl = document.querySelector('#gist-last-sync');
  const gistStatusEl = document.querySelector('#gist-status');

  function updateGistLastSyncText(timestamp) {
    if (!gistLastSyncEl) return;
    gistLastSyncEl.textContent = timestamp ? `Last synced: ${timestamp}` : 'Not synced yet';
  }

  function persistGistToken() {
    const token = (gistTokenEl?.value || '').trim();
    const remember = Boolean(gistRememberEl?.checked);
    gistClient.storeToken(token, remember);
    return { token, remember };
  }

  function setGistBusy(busy) {
    if (gistPushBtn) gistPushBtn.disabled = busy;
    if (gistPullBtn) gistPullBtn.disabled = busy;
  }

  const storedToken = gistClient.loadToken();
  if (gistTokenEl) gistTokenEl.value = storedToken.token;
  if (gistRememberEl) gistRememberEl.checked = storedToken.remembered;
  if (gistIdEl) gistIdEl.value = syncReadStorageItem(syncResolveStorage(), SYNC_GIST_ID_KEY) || '';
  updateGistLastSyncText(syncReadStorageItem(syncResolveStorage(), SYNC_LAST_SYNCED_KEY) || '');

  gistTokenEl?.addEventListener('change', persistGistToken, listenerOpts);
  gistRememberEl?.addEventListener('change', persistGistToken, listenerOpts);

  async function runGistAction(pendingText, fallbackError, action) {
    const { token } = persistGistToken();
    const gistId = (gistIdEl?.value || '').trim();
    setGistBusy(true);
    if (gistStatusEl) gistStatusEl.textContent = pendingText;
    try {
      const res = await action({ token, gistId });
      if (signal?.aborted) return null;
      if (gistIdEl) gistIdEl.value = res.gistId;
      updateGistLastSyncText(res.syncedAt);
      return res;
    } catch (err) {
      if (!signal?.aborted && gistStatusEl) {
        gistStatusEl.textContent = err?.message || fallbackError;
      }
      return null;
    } finally {
      if (!signal?.aborted) setGistBusy(false);
    }
  }

  gistPushBtn?.addEventListener('click', async () => {
    const res = await runGistAction(
      'Pushing progress to GitHub Gist…',
      'GitHub Gist push failed.',
      ({ token, gistId }) => gistClient.push({ token, gistId })
    );
    if (res && gistStatusEl) {
      gistStatusEl.textContent = `Pushed ${res.dataKeys} progress keys to Gist ${res.gistId}.`;
    }
  }, listenerOpts);

  gistPullBtn?.addEventListener('click', async () => {
    const res = await runGistAction(
      'Pulling and merging from GitHub Gist…',
      'GitHub Gist pull failed.',
      ({ token, gistId }) => gistClient.pull({ token, gistId })
    );
    if (!res) return;
    refreshProgressUi();
    if (gistStatusEl) {
      gistStatusEl.textContent = `Merged Gist ${res.gistId} (+${res.diff.addedCompleted} completed, +${res.diff.addedCheckpoints} checkpoints, ${res.diff.updatedDrafts} drafts).`;
    }
  }, listenerOpts);

  gistDisconnectBtn?.addEventListener('click', () => {
    gistClient.clearToken();
    if (gistTokenEl) gistTokenEl.value = '';
    if (gistRememberEl) gistRememberEl.checked = false;
    if (gistStatusEl) {
      gistStatusEl.textContent = 'Disconnected and forgot token from browser storage.';
    }
  }, listenerOpts);
}

function snapshotUtf8Encode(text) {
  if (typeof TextEncoder === 'function') {
    return new TextEncoder().encode(text);
  }
  const encoded = unescape(encodeURIComponent(text));
  const bytes = new Uint8Array(encoded.length);
  for (let i = 0; i < encoded.length; i++) bytes[i] = encoded.charCodeAt(i);
  return bytes;
}

function snapshotUtf8Decode(bytes) {
  if (typeof TextDecoder === 'function') {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  }
  const chars = new Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) chars[i] = String.fromCharCode(bytes[i]);
  return decodeURIComponent(escape(chars.join('')));
}

function bytesToBase64Url(bytes) {
  const chars = new Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    chars[i] = String.fromCharCode(bytes[i]);
  }
  return btoa(chars.join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(str) {
  if (typeof str !== 'string' || !str || !/^[A-Za-z0-9\-_]+={0,2}$/.test(str)) {
    return null;
  }
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function readStreamBytes(readable) {
  const reader = readable.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value && value.length) {
      chunks.push(value);
      total += value.length;
    }
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

async function runStreamTransform(StreamCtor, format, bytes) {
  const stream = new StreamCtor(format);
  const writer = stream.writable.getWriter();
  const writeTask = writer.write(bytes).then(() => writer.close()).catch(err => {
    stream.readable.cancel?.(err).catch(() => {});
    throw err;
  });
  const readTask = readStreamBytes(stream.readable);
  const [, output] = await Promise.all([writeTask, readTask]);
  return output;
}

/**
 * Serialize and compress (deflate-raw via CompressionStream when available, else raw UTF-8 base64url)
 * a playground code snapshot for #snapshot= URL-hash sharing, enforcing a 16,384-byte limit.
 */
async function encodeCodeSnapshot({ course, lesson, step, code, input = '' } = {}) {
  const payload = {
    course: String(course ?? ''),
    lesson: Number.isFinite(Number(lesson)) ? Number(lesson) : 0,
    step: Number.isFinite(Number(step)) ? Number(step) : 0,
    code: typeof code === 'string' ? code : String(code ?? ''),
    input: typeof input === 'string' ? input : String(input ?? '')
  };
  const utf8 = snapshotUtf8Encode(JSON.stringify(payload));
  let encoded;
  if (typeof CompressionStream === 'function') {
    const compressed = await runStreamTransform(CompressionStream, 'deflate-raw', utf8);
    encoded = 'v1:' + bytesToBase64Url(compressed);
  } else {
    encoded = 'raw:' + bytesToBase64Url(utf8);
  }
  if (encoded.length > SNAPSHOT_MAX_BYTES) {
    throw new Error(
      `Code snapshot exceeds the 16 KB (${SNAPSHOT_MAX_BYTES} bytes) URL limit (${encoded.length} bytes). Shorten the code before sharing.`
    );
  }
  return encoded;
}

/**
 * Decode a #snapshot= hash or v1:/raw: snapshot string, returning null safely on invalid/corrupt payloads.
 */
async function decodeCodeSnapshot(hashOrValue) {
  if (typeof hashOrValue !== 'string') return null;
  let raw = hashOrValue.trim();
  if (!raw) return null;
  if (raw.startsWith('#')) raw = raw.slice(1);
  if (raw.startsWith('snapshot=')) raw = raw.slice('snapshot='.length);
  if (/^(?:v1|raw)%3A/i.test(raw)) {
    try {
      raw = decodeURIComponent(raw);
    } catch {
      return null;
    }
  }

  let bytes;
  if (raw.startsWith('v1:')) {
    if (typeof DecompressionStream !== 'function') return null;
    const compressed = base64UrlToBytes(raw.slice(3));
    if (!compressed) return null;
    try {
      bytes = await runStreamTransform(DecompressionStream, 'deflate-raw', compressed);
    } catch {
      return null;
    }
  } else if (raw.startsWith('raw:')) {
    bytes = base64UrlToBytes(raw.slice(4));
    if (!bytes) return null;
  } else {
    return null;
  }

  let parsed;
  try {
    parsed = JSON.parse(snapshotUtf8Decode(bytes));
  } catch {
    return null;
  }
  if (!isPlainObjectSafe(parsed) || typeof parsed.code !== 'string') {
    return null;
  }
  return {
    course: typeof parsed.course === 'string' ? parsed.course : '',
    lesson: Number.isFinite(Number(parsed.lesson)) ? Number(parsed.lesson) : 0,
    step: Number.isFinite(Number(parsed.step)) ? Number(parsed.step) : 0,
    code: parsed.code,
    input: typeof parsed.input === 'string' ? parsed.input : ''
  };
}

function readSnapshotRouteParams() {
  const search = typeof location !== 'undefined' ? (location.search || '') : '';
  const hash = typeof location !== 'undefined' ? (location.hash || '') : '';
  const protocol = typeof location !== 'undefined' ? (location.protocol || '') : '';
  const p = typeof parseRouteParams === 'function'
    ? parseRouteParams(search, hash, protocol)
    : new URLSearchParams(search);
  const lessonNum = Number(p.get('lesson'));
  const stepNum = Number(p.get('step'));
  return {
    course: p.get('course') || '',
    lesson: Number.isFinite(lessonNum) && lessonNum > 0 ? lessonNum : 0,
    step: Number.isFinite(stepNum) && stepNum >= 0 ? stepNum : 0
  };
}

function buildSnapshotShareUrl(snapshot, encoded) {
  const baseHref = typeof location !== 'undefined' && location.href ? location.href : 'https://orbit.school/';
  const url = new URL(baseHref);
  const currentSearch = new URLSearchParams(typeof location !== 'undefined' ? (location.search || '') : '');
  const shareQuery = new URLSearchParams();
  const goal = currentSearch.get('goal');
  if (goal) shareQuery.set('goal', goal);
  if (snapshot?.course) shareQuery.set('course', String(snapshot.course));
  if (snapshot?.lesson !== undefined && snapshot?.lesson !== null && snapshot?.lesson !== '') {
    shareQuery.set('lesson', String(snapshot.lesson));
  }
  if (snapshot?.step !== undefined && snapshot?.step !== null && snapshot?.step !== '') {
    shareQuery.set('step', String(snapshot.step));
  }
  const qs = shareQuery.toString();
  url.search = qs ? '?' + qs : '';
  url.hash = '#snapshot=' + encoded;
  return url.href;
}

function findDirectChildWithClass(container, className) {
  const queried = container.querySelector?.('.' + className);
  if (queried && (queried.classList?.contains?.(className) || String(queried.className || '').split(/\s+/).includes(className))) {
    return queried;
  }
  return null;
}

/**
 * Append a "Share code link" button to a playground's action bar and wire compressed #snapshot= copying.
 */
function attachSnapshotShareButton(container, getter, options = {}) {
  if (!container || typeof getter !== 'function') return null;
  const existing = findDirectChildWithClass(container, 'snapshot-share-btn');
  if (existing) return existing;

  const signal = options?.signal;
  if (signal?.aborted) return null;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary snapshot-share-btn';
  button.textContent = 'Share code link';
  container.append(button);

  let statusEl = options?.statusEl || findDirectChildWithClass(container, 'snapshot-share-status');
  if (!statusEl) {
    statusEl = document.createElement('span');
    statusEl.className = 'snapshot-share-status';
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');
    container.append(statusEl);
  }

  function clearFallbackInput() {
    findDirectChildWithClass(container, 'snapshot-fallback-url')?.remove?.();
  }

  function showFallbackInput(url) {
    let input = findDirectChildWithClass(container, 'snapshot-fallback-url');
    if (!input) {
      input = document.createElement('input');
      input.type = 'text';
      input.className = 'snapshot-fallback-url';
      input.readOnly = true;
      input.setAttribute('readonly', '');
      input.setAttribute('aria-label', 'Shareable code link');
      input.addEventListener('focus', () => input.select?.(), signal ? { signal } : undefined);
      container.append(input);
    }
    input.value = url;
    input.select?.();
  }

  button.addEventListener('click', async () => {
    if (signal?.aborted) return;
    let url = '';
    try {
      const snapshot = getter() || {};
      const encoded = await encodeCodeSnapshot(snapshot);
      if (signal?.aborted) return;
      url = buildSnapshotShareUrl(snapshot, encoded);
    } catch (error) {
      if (signal?.aborted) return;
      clearFallbackInput();
      statusEl.textContent = error?.message || 'Could not create share link.';
      return;
    }

    const writeText = typeof navigator !== 'undefined' ? navigator?.clipboard?.writeText : null;
    if (typeof writeText === 'function') {
      try {
        await writeText.call(navigator.clipboard, url);
        if (signal?.aborted) return;
        clearFallbackInput();
        statusEl.textContent = 'Share link copied.';
        return;
      } catch {}
    }
    if (signal?.aborted) return;
    statusEl.textContent = 'Copy this share link:';
    showFallbackInput(url);
  }, signal ? { signal } : undefined);

  return button;
}

// ============================================================================
// Pure-JS Zero-Token #sync-backup= URL Encoder + ISO 18004 Byte-Mode QR Code
// ============================================================================

async function encodeBackupShareHash(options = {}, storage) {
  const store = syncResolveStorage(storage);
  let omitDrafts = Boolean(options?.omitDrafts);
  let payload = exportProgressBackup(store, { omitDrafts });
  const encodePayload = async obj => {
    const utf8 = snapshotUtf8Encode(JSON.stringify(obj));
    if (typeof CompressionStream === 'function') {
      const compressed = await runStreamTransform(CompressionStream, 'deflate-raw', utf8);
      return 'v1:' + bytesToBase64Url(compressed);
    }
    return 'raw:' + bytesToBase64Url(utf8);
  };
  let encoded = await encodePayload(payload);
  // If drafts push payload over QR Version 20 Level L capacity (~780 bytes URL budget), compact automatically if omitDrafts wasn't explicitly false
  if (!omitDrafts && options?.omitDrafts === undefined && encoded.length > 720) {
    const compactPayload = exportProgressBackup(store, { omitDrafts: true });
    const compactEncoded = await encodePayload(compactPayload);
    if (compactEncoded.length < encoded.length) {
      payload = compactPayload;
      encoded = compactEncoded;
      omitDrafts = true;
    }
  }
  return { encoded, payload, omittedDrafts: omitDrafts };
}

async function buildBackupShareUrl(options = {}, storage) {
  const { encoded, payload, omittedDrafts } = await encodeBackupShareHash(options, storage);
  const baseHref = typeof location !== 'undefined' && location.href ? location.href : 'https://orbit.school/';
  const url = new URL(baseHref);
  url.search = '?view=sync';
  url.hash = '#sync-backup=' + encoded;
  return { url: url.href, encoded, payload, omittedDrafts };
}

async function decodeBackupShareHash(hashOrUrl) {
  if (typeof hashOrUrl !== 'string' || !hashOrUrl.trim()) {
    return { ok: false, error: 'Empty transfer link.' };
  }
  let raw = hashOrUrl.trim();
  const hashIdx = raw.indexOf('#');
  if (hashIdx >= 0) raw = raw.slice(hashIdx + 1);
  if (raw.startsWith('sync-backup=')) raw = raw.slice('sync-backup='.length);
  if (/^(?:v1|raw)%3A/i.test(raw)) {
    try { raw = decodeURIComponent(raw); } catch { return { ok: false, error: 'Malformed transfer link encoding.' }; }
  }

  let bytes;
  if (raw.startsWith('v1:')) {
    if (typeof DecompressionStream !== 'function') {
      return { ok: false, error: 'Compressed transfer links require DecompressionStream support.' };
    }
    const compressed = base64UrlToBytes(raw.slice(3));
    if (!compressed) return { ok: false, error: 'Corrupted compressed transfer payload.' };
    try {
      bytes = await runStreamTransform(DecompressionStream, 'deflate-raw', compressed);
    } catch {
      return { ok: false, error: 'Could not decompress transfer link.' };
    }
  } else if (raw.startsWith('raw:')) {
    bytes = base64UrlToBytes(raw.slice(4));
    if (!bytes) return { ok: false, error: 'Corrupted raw transfer payload.' };
  } else {
    return { ok: false, error: 'Unsupported transfer link prefix (expected #sync-backup=v1:... or raw:...).' };
  }

  let text;
  try {
    text = snapshotUtf8Decode(bytes);
  } catch {
    return { ok: false, error: 'Transfer payload contains invalid UTF-8.' };
  }
  return validateBackupPayload(text);
}

// ISO/IEC 18004 Level-L Error Correction specs for Versions 1..20:
// [eccPerBlock, group1Blocks, group1DataBytes, group2Blocks, group2DataBytes]
const QR_LEVEL_L = [
  null,
  [7, 1, 19, 0, 0],
  [10, 1, 34, 0, 0],
  [15, 1, 55, 0, 0],
  [20, 1, 80, 0, 0],
  [26, 1, 108, 0, 0],
  [18, 2, 68, 0, 0],
  [20, 2, 78, 0, 0],
  [24, 2, 97, 0, 0],
  [30, 2, 116, 0, 0],
  [18, 2, 68, 2, 69],
  [20, 4, 81, 0, 0],
  [24, 2, 92, 2, 93],
  [26, 4, 107, 0, 0],
  [30, 3, 115, 1, 116],
  [22, 5, 87, 1, 88],
  [24, 5, 98, 1, 99],
  [28, 1, 107, 5, 108],
  [30, 5, 120, 1, 121],
  [28, 3, 113, 4, 114],
  [28, 3, 107, 5, 108]
];

function qrGfMul(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}

function qrRsDivisor(degree) {
  const result = new Uint8Array(degree);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = qrGfMul(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = qrGfMul(root, 0x02);
  }
  return result;
}

function qrRsRemainder(data, divisor) {
  const rem = new Uint8Array(divisor.length);
  for (const b of data) {
    const factor = b ^ rem[0];
    rem.copyWithin(0, 1);
    rem[rem.length - 1] = 0;
    for (let i = 0; i < divisor.length; i++) {
      rem[i] ^= qrGfMul(divisor[i], factor);
    }
  }
  return rem;
}

function qrAlignmentPositions(version) {
  if (version === 1) return [];
  const numAlign = Math.floor(version / 7) + 2;
  const step = Math.floor((version * 8 + numAlign * 3 + 5) / (numAlign * 4 - 4)) * 2;
  const result = [6];
  for (let pos = version * 4 + 10; result.length < numAlign; pos -= step) {
    result.splice(1, 0, pos);
  }
  return result;
}

function encodeQrMatrix(text) {
  const dataBytes = snapshotUtf8Encode(String(text ?? ''));
  let version = -1;
  for (let v = 1; v < QR_LEVEL_L.length; v++) {
    const [, g1, d1, g2, d2] = QR_LEVEL_L[v];
    const totalData = g1 * d1 + g2 * d2;
    const cciBits = v <= 9 ? 8 : 16;
    const neededBits = 4 + cciBits + dataBytes.length * 8;
    if (neededBits <= totalData * 8) {
      version = v;
      break;
    }
  }
  if (version < 0) return null;

  const [eccLen, g1Blocks, g1Data, g2Blocks, g2Data] = QR_LEVEL_L[version];
  const totalDataBytes = g1Blocks * g1Data + g2Blocks * g2Data;
  const bitBuf = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bitBuf.push((val >>> i) & 1);
  };
  pushBits(0b0100, 4); // Byte mode
  pushBits(dataBytes.length, version <= 9 ? 8 : 16);
  for (const b of dataBytes) pushBits(b, 8);
  const termLen = Math.min(4, totalDataBytes * 8 - bitBuf.length);
  pushBits(0, termLen);
  while (bitBuf.length % 8 !== 0) bitBuf.push(0);
  const codewords = new Uint8Array(totalDataBytes);
  for (let i = 0; i < bitBuf.length / 8; i++) {
    let val = 0;
    for (let b = 0; b < 8; b++) val = (val << 1) | bitBuf[i * 8 + b];
    codewords[i] = val;
  }
  for (let i = bitBuf.length / 8, toggle = 0; i < totalDataBytes; i++, toggle ^= 1) {
    codewords[i] = toggle === 0 ? 0xec : 0x11;
  }

  // Split into RS blocks & compute ECC
  const rsDiv = qrRsDivisor(eccLen);
  const blocks = [];
  let offset = 0;
  const numBlocks = g1Blocks + g2Blocks;
  for (let b = 0; b < numBlocks; b++) {
    const len = b < g1Blocks ? g1Data : g2Data;
    const slice = codewords.slice(offset, offset + len);
    offset += len;
    blocks.push({ dat: slice, ecc: qrRsRemainder(slice, rsDiv) });
  }

  // Interleave bytes
  const interleaved = [];
  const maxDataLen = Math.max(g1Data, g2Data || g1Data);
  for (let i = 0; i < maxDataLen; i++) {
    for (const b of blocks) if (i < b.dat.length) interleaved.push(b.dat[i]);
  }
  for (let i = 0; i < eccLen; i++) {
    for (const b of blocks) interleaved.push(b.ecc[i]);
  }

  const size = 17 + 4 * version;
  const grid = Array.from({ length: size }, () => new Uint8Array(size));
  const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

  const setFunc = (x, y, dark) => {
    grid[y][x] = dark ? 1 : 0;
    isFunc[y][x] = 1;
  };

  // Timing patterns
  for (let i = 0; i < size; i++) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  // Finder patterns + separators
  const drawFinder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const xx = cx + dx, yy = cy + dy;
        if (xx < 0 || xx >= size || yy < 0 || yy >= size) continue;
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        setFunc(xx, yy, dist !== 2 && dist !== 4);
      }
    }
  };
  drawFinder(3, 3);
  drawFinder(size - 4, 3);
  drawFinder(3, size - 4);

  // Alignment patterns
  const alignPos = qrAlignmentPositions(version);
  for (let i = 0; i < alignPos.length; i++) {
    for (let j = 0; j < alignPos.length; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === alignPos.length - 1) || (i === alignPos.length - 1 && j === 0)) continue;
      const cx = alignPos[i], cy = alignPos[j];
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setFunc(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }
  }

  // Reserve format info + dark module
  const drawFormatBits = mask => {
    const data = (0b01 << 3) | mask; // ECC Level L = 01
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bits = ((data << 10) | rem) ^ 0x5412;
    for (let i = 0; i <= 5; i++) setFunc(8, i, ((bits >>> i) & 1) !== 0);
    setFunc(8, 7, ((bits >>> 6) & 1) !== 0);
    setFunc(8, 8, ((bits >>> 7) & 1) !== 0);
    setFunc(7, 8, ((bits >>> 8) & 1) !== 0);
    for (let i = 9; i < 15; i++) setFunc(14 - i, 8, ((bits >>> i) & 1) !== 0);
    for (let i = 0; i < 8; i++) setFunc(size - 1 - i, 8, ((bits >>> i) & 1) !== 0);
    for (let i = 8; i < 15; i++) setFunc(8, size - 15 + i, ((bits >>> i) & 1) !== 0);
    setFunc(8, size - 8, true);
  };
  drawFormatBits(0);

  // Version info for >= 7
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = ((bits >>> i) & 1) !== 0;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFunc(a, b, bit);
      setFunc(b, a, bit);
    }
  }

  // Place codeword bits in zig-zag order
  let bitIdx = 0;
  const totalBits = interleaved.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!isFunc[y][x] && bitIdx < totalBits) {
          const byteVal = interleaved[bitIdx >>> 3];
          grid[y][x] = (byteVal >>> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
      }
    }
  }

  // Evaluate 8 mask patterns and select lowest penalty
  const maskPredicates = [
    (x, y) => (x + y) % 2 === 0,
    (_x, y) => y % 2 === 0,
    (x, _y) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
    (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
  ];

  const applyMask = m => {
    const pred = maskPredicates[m];
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!isFunc[y][x] && pred(x, y)) grid[y][x] ^= 1;
      }
    }
  };

  const penaltyScore = () => {
    let score = 0, darkCount = 0;
    for (let y = 0; y < size; y++) {
      let runCol = grid[y][0], runLen = 1;
      for (let x = 1; x < size; x++) {
        if (grid[y][x] === runCol) {
          runLen++;
          if (runLen === 5) score += 3;
          else if (runLen > 5) score++;
        } else { runCol = grid[y][x]; runLen = 1; }
      }
      for (let x = 0; x < size; x++) if (grid[y][x]) darkCount++;
    }
    for (let x = 0; x < size; x++) {
      let runCol = grid[0][x], runLen = 1;
      for (let y = 1; y < size; y++) {
        if (grid[y][x] === runCol) {
          runLen++;
          if (runLen === 5) score += 3;
          else if (runLen > 5) score++;
        } else { runCol = grid[y][x]; runLen = 1; }
      }
    }
    for (let y = 0; y < size - 1; y++) {
      for (let x = 0; x < size - 1; x++) {
        const c = grid[y][x];
        if (c === grid[y][x + 1] && c === grid[y + 1][x] && c === grid[y + 1][x + 1]) score += 3;
      }
    }
    const hasFinderLike = seq => {
      for (let i = 0; i <= seq.length - 7; i++) {
        if (seq[i] === 1 && seq[i + 1] === 0 && seq[i + 2] === 1 && seq[i + 3] === 1 && seq[i + 4] === 1 && seq[i + 5] === 0 && seq[i + 6] === 1) {
          const leftLight = i >= 4 && seq[i - 1] === 0 && seq[i - 2] === 0 && seq[i - 3] === 0 && seq[i - 4] === 0;
          const rightLight = i + 10 < seq.length && seq[i + 7] === 0 && seq[i + 8] === 0 && seq[i + 9] === 0 && seq[i + 10] === 0;
          if (leftLight || rightLight) return true;
        }
      }
      return false;
    };
    for (let y = 0; y < size; y++) if (hasFinderLike(grid[y])) score += 40;
    const colBuf = new Uint8Array(size);
    for (let x = 0; x < size; x++) {
      for (let y = 0; y < size; y++) colBuf[y] = grid[y][x];
      if (hasFinderLike(colBuf)) score += 40;
    }
    const pctDiff = Math.abs(darkCount * 20 - size * size * 10);
    score += Math.floor(pctDiff / (size * size)) * 10;
    return score;
  };

  let bestMask = 0;
  let bestScore = Infinity;
  for (let m = 0; m < 8; m++) {
    applyMask(m);
    drawFormatBits(m);
    const p = penaltyScore();
    if (p < bestScore) { bestScore = p; bestMask = m; }
    applyMask(m);
  }
  applyMask(bestMask);
  drawFormatBits(bestMask);
  return { version, size, mask: bestMask, modules: grid };
}

function renderQrSvg(text, options = {}) {
  const qr = encodeQrMatrix(text);
  if (!qr) return null;
  const border = Number.isInteger(options.border) ? options.border : 3;
  const dim = qr.size + border * 2;
  const paths = [];
  for (let y = 0; y < qr.size; y++) {
    for (let x = 0; x < qr.size; x++) {
      if (qr.modules[y][x]) paths.push(`M${x + border},${y + border}h1v1h-1z`);
    }
  }
  const svg = `<svg class="sync-qr-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges" role="img" aria-label="Orbit School zero-token backup QR code"><rect width="100%" height="100%" fill="#ffffff"/><path d="${paths.join('')}" fill="#111827"/></svg>`;
  return { ...qr, svg };
}
