// SM-2-lite spaced repetition for recall checkpoints.
// State lives in orbit.srs.v1. Checkpoint answers saved before this queue existed
// (orbit.plan.<goal>.<slug>.<title>.check) are hydrated on first read.

const SRS_STORAGE_KEY = 'orbit.srs.v1';
const SRS_INTERVALS = [1, 3, 7, 14, 30];
const SRS_DAY_MS = 86400000;

function srsStore(storage) {
  if (storage) return storage;
  try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; }
}

function readSrsState(storage) {
  const store = srsStore(storage);
  try {
    const parsed = JSON.parse(store?.getItem(SRS_STORAGE_KEY) || 'null');
    if (parsed && parsed.version === 1 && parsed.items && typeof parsed.items === 'object') return parsed;
  } catch {}
  return { version: 1, items: {} };
}

function writeSrsState(state, storage) {
  try { srsStore(storage)?.setItem(SRS_STORAGE_KEY, JSON.stringify(state)); } catch {}
}

function isCheckpointStorageKey(key) {
  return typeof key === 'string' && key.startsWith('orbit.plan.') && key.endsWith('.check');
}

// Pull legacy pass/retry answers into the queue without touching entries that already exist.
function hydrateLegacyCheckpoints(storage, nowMs = Date.now()) {
  const store = srsStore(storage);
  const state = readSrsState(store);
  if (!store || typeof store.length !== 'number' || typeof store.key !== 'function') return state;
  let changed = false;
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i);
    if (!isCheckpointStorageKey(key) || Object.hasOwn(state.items, key)) continue;
    const value = store.getItem(key);
    if (value === 'retry') {
      state.items[key] = { stepIndex: 0, intervalDays: 0, nextDueAt: nowMs, misses: 1, passes: 0, lastResult: 'retry', lastReviewedAt: null };
      changed = true;
    } else if (value === 'passed') {
      state.items[key] = { stepIndex: 0, intervalDays: 1, nextDueAt: nowMs + SRS_DAY_MS, misses: 0, passes: 1, lastResult: 'passed', lastReviewedAt: null };
      changed = true;
    }
  }
  if (changed) writeSrsState(state, store);
  return state;
}

/**
 * Record a checkpoint answer.
 * pass on a new or missed item -> due in 1 day (step 0); pass when due -> next interval;
 * pass before due -> schedule unchanged; miss -> step 0, interval 0, due now.
 */
function recordCheckpointAttempt(checkpointKey, passed, nowMs = Date.now(), storage) {
  if (!checkpointKey) return null;
  const store = srsStore(storage);
  const state = hydrateLegacyCheckpoints(store, nowMs);
  const prev = state.items[checkpointKey];
  const entry = prev ? { ...prev } : { stepIndex: 0, intervalDays: 0, nextDueAt: nowMs, misses: 0, passes: 0, lastResult: null, lastReviewedAt: null };
  if (passed) {
    entry.passes += 1;
    if (!prev || entry.intervalDays === 0) {
      entry.stepIndex = 0;
      entry.intervalDays = SRS_INTERVALS[0];
      entry.nextDueAt = nowMs + entry.intervalDays * SRS_DAY_MS;
    } else if (nowMs >= entry.nextDueAt) {
      entry.stepIndex = Math.min(SRS_INTERVALS.length - 1, entry.stepIndex + 1);
      entry.intervalDays = SRS_INTERVALS[entry.stepIndex];
      entry.nextDueAt = nowMs + entry.intervalDays * SRS_DAY_MS;
    }
    entry.lastResult = 'passed';
  } else {
    entry.misses += 1;
    entry.stepIndex = 0;
    entry.intervalDays = 0;
    entry.nextDueAt = nowMs;
    entry.lastResult = 'retry';
  }
  entry.lastReviewedAt = nowMs;
  state.items[checkpointKey] = entry;
  writeSrsState(state, store);
  return entry;
}

// orbit.plan.<goal>.<slug>.<title>.check — goal and slug never contain dots.
function parseCheckpointKey(key) {
  if (!isCheckpointStorageKey(key)) return null;
  const inner = key.slice('orbit.plan.'.length, -'.check'.length);
  const first = inner.indexOf('.'), second = inner.indexOf('.', first + 1);
  if (first < 0 || second < 0) return null;
  return { goal: inner.slice(0, first), slug: inner.slice(first + 1, second), title: inner.slice(second + 1) };
}

function checkpointItemForKey(key) {
  if (typeof checkpointKeys !== 'undefined' && checkpointKeys instanceof Map) {
    for (const [item, k] of checkpointKeys) if (k === key) return item;
  }
  return null;
}

// Keys left behind by renamed or removed lessons cannot be shown, so they must not count as due.
let knownCheckpointKeys = null;
function isKnownCheckpointKey(key) {
  if (typeof checkpointKeys === 'undefined' || !(checkpointKeys instanceof Map) || !checkpointKeys.size) return true;
  if (!knownCheckpointKeys || knownCheckpointKeys.size !== checkpointKeys.size) knownCheckpointKeys = new Set(checkpointKeys.values());
  return knownCheckpointKeys.has(key);
}

function getDueCheckpoints({ filter = 'all', nowMs = Date.now(), storage } = {}) {
  const state = hydrateLegacyCheckpoints(storage, nowMs);
  let due = Object.entries(state.items)
    .filter(([, entry]) => entry.nextDueAt <= nowMs)
    .map(([key, entry]) => ({ key, entry, ...parseCheckpointKey(key) }))
    .filter(row => row.slug && isKnownCheckpointKey(row.key));
  if (filter === 'weak') due = due.filter(row => row.entry.misses > 0 || row.entry.lastResult === 'retry');
  else if (filter && filter !== 'all') due = due.filter(row => row.slug === filter);
  // Most-missed first, then the longest overdue.
  due.sort((a, b) => (b.entry.misses - a.entry.misses) || (a.entry.nextDueAt - b.entry.nextDueAt) || a.key.localeCompare(b.key));
  return due;
}

function getDueReviewCount(storage, nowMs = Date.now()) {
  return getDueCheckpoints({ storage, nowMs }).length;
}

function updateReviewBadge(storage) {
  if (typeof document === 'undefined') return;
  const badge = document.querySelector('#review-count');
  if (!badge) return;
  const n = getDueReviewCount(storage);
  badge.textContent = String(n);
  badge.hidden = n === 0;
  const link = document.querySelector('#review-link');
  link?.setAttribute?.('aria-label', n ? `Review, ${n} due` : 'Review');
}

function reviewEscape(value) {
  if (typeof escapeHtml === 'function') return escapeHtml(value);
  return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function formatDueIn(ms) {
  const days = Math.max(0, Math.round(ms / SRS_DAY_MS));
  return days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`;
}

function renderReviewQueue(options = {}) {
  const signal = options?.signal;
  if (signal?.aborted) return;
  document.title = 'Review queue · Orbit School';
  const filter = (typeof params !== 'undefined' && params.get('filter')) || 'all';
  const all = getDueCheckpoints({ filter: 'all' }).filter(row => checkpointItemForKey(row.key));
  const rows = getDueCheckpoints({ filter });
  const renderable = rows.map(row => ({ row, item: checkpointItemForKey(row.key) })).filter(entry => entry.item);
  const state = readSrsState();
  const upcoming = Object.values(state.items).filter(e => e.nextDueAt > Date.now()).sort((a, b) => a.nextDueAt - b.nextDueAt);
  const slugs = [...new Set(all.map(r => r.slug))];
  const titleOf = slug => (typeof courses !== 'undefined' && courses.find(c => c.slug === slug)?.title) || slug;
  const chip = (value, label) => `<a class="chip" href="?view=review${value === 'all' ? '' : '&amp;filter=' + encodeURIComponent(value)}" aria-pressed="${filter === value}" ${filter === value ? 'aria-current="page"' : ''}>${reviewEscape(label)}</a>`;
  const cards = renderable.map(({ row, item }, n) => {
    const answers = (n + row.entry.misses) % 2 ? [item[5], item[4]] : [item[4], item[5]];
    const url = typeof planLessonUrl === 'function' ? planLessonUrl(row.goal, item) : '?course=' + encodeURIComponent(row.slug);
    return `<article class="review-card" data-review-key="${reviewEscape(row.key)}">
      <div class="review-meta"><span>${reviewEscape(titleOf(row.slug))}</span>${row.entry.misses ? `<span class="review-weak">Missed ${row.entry.misses}×</span>` : ''}</div>
      <h3>${reviewEscape(item[1])}</h3><p class="review-observe">${reviewEscape(item[2])}</p>
      <fieldset class="choices"><legend>${reviewEscape(item[3])}</legend>${answers.map(a => `<button type="button" class="choice" data-review-answer="${a === item[4] ? 'pass' : 'retry'}">${reviewEscape(a)}</button>`).join('')}</fieldset>
      <p class="review-feedback" role="status" aria-live="polite"></p>
      <a class="review-revisit" href="${reviewEscape(url)}">Revisit the lesson</a></article>`;
  }).join('');
  main.innerHTML = `<div class="catalog review-home"><div class="trail">${typeof backLink === 'function' ? backLink('Your progress', '?view=dashboard') : ''}</div>
    <h1>Review queue</h1><p class="lead">Practice the final questions from your lessons. Missed questions return today. Correct answers come back after 1, 3, 7, 14 and 30 days.</p>
    ${all.length?`<nav class="toolbar review-filters" aria-label="Filter the review queue">${chip('all', `All due (${all.length})`)}${chip('weak', 'Weakest first')}${slugs.map(s => chip(s, titleOf(s))).join('')}</nav>`:''}
    <p class="counts" role="status">${renderable.length} ${renderable.length === 1 ? 'checkpoint' : 'checkpoints'} due${upcoming.length ? ` · next one ${formatDueIn(upcoming[0].nextDueAt - Date.now())}` : ''}</p>
    <div class="review-list">${cards || `<article class="review-card">
      <h3>Nothing is due right now</h3>
      <p class="review-observe">Answer a lesson’s final question to add it here.</p>
      <div class="actions"><a class="primary" href="?view=dashboard">Go to your progress</a><a class="secondary" href="?path=web">Explore the learning path</a></div>
    </article>`}</div></div>`;
  for (const card of main.querySelectorAll('[data-review-key]')) {
    const key = card.dataset.reviewKey;
    const item = checkpointItemForKey(key);
    for (const button of card.querySelectorAll('[data-review-answer]')) {
      button.addEventListener('click', () => {
        const passed = button.dataset.reviewAnswer === 'pass';
        const entry = recordCheckpointAttempt(key, passed);
        if (typeof savePlanValue === 'function') savePlanValue(key, passed ? 'passed' : 'retry');
        let completedNow = false;
        if (passed && item) {
          const [slug,title] = item;
          const index = lessons[slug].findIndex(unit => unit.title === title);
          const progressKey = 'orbit-school.completed.' + slug;
          const done = readSet(progressKey);
          if (index >= 0 && !done.has(index)) completedNow = persist(progressKey, done.add(index));
          for (const b of card.querySelectorAll('[data-review-answer]')) b.disabled = true;
          card.classList.remove('reviewed-retry');
          const count = main.querySelector('.counts');
          if (count) count.textContent = getDueReviewCount() + ' due';
          const chip = main.querySelector('.review-filters a');
          if (chip) chip.textContent = 'All due (' + getDueReviewCount() + ')';
        }
        if (typeof markAnswer === 'function') markAnswer([...card.querySelectorAll('[data-review-answer]')], button, passed);
        card.classList.add(passed ? 'reviewed-pass' : 'reviewed-retry');
        card.querySelector('.review-feedback').textContent = (passed ? (completedNow ? 'Correct. Lesson complete. ' : 'Correct. ') + 'Next review ' + formatDueIn(entry.nextDueAt - Date.now()) + '. ' : 'Not quite. Try again or revisit the lesson. ') + (item?.[6] || '');
        updateReviewBadge();
      }, signal ? { signal } : undefined);
    }
  }
  updateReviewBadge();
}
