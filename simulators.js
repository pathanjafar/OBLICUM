// Deterministic interactive simulators for conceptual roadmap topics.
// Every engine is a pure function or a small state machine so the same model
// powers the on-page controls and the Node test suite. Nothing here touches the
// DOM until bindSimulator() runs.

function simEscape(value) {
  if (typeof escapeHtml === 'function') return escapeHtml(value);
  return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

/* ------------------------------------------------------------------ */
/* Pure engines                                                        */
/* ------------------------------------------------------------------ */

function fnv1a(text) {
  let hash = 0x811c9dc5;
  for (const ch of String(text)) {
    hash ^= ch.codePointAt(0);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  // murmur3 finalizer spreads similar inputs (node#0, node#1) around the ring.
  hash ^= hash >>> 16; hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13; hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

// Git: working tree -> staging area -> commits on a DAG with branches.
function createGitModel() {
  const state = {
    commits: [{ id: 'c0', parents: [], message: 'Initial commit', files: {} }],
    branches: { main: 'c0' },
    head: 'main',
    working: {},
    staged: {}
  };
  let counter = 1;
  const tip = () => state.commits.find(c => c.id === state.branches[state.head]);
  const ancestors = id => {
    const seen = new Set();
    const stack = [id];
    while (stack.length) {
      const next = stack.pop();
      if (seen.has(next)) continue;
      seen.add(next);
      stack.push(...(state.commits.find(c => c.id === next)?.parents || []));
    }
    return seen;
  };
  return {
    state,
    edit(file, content = 'changed') { state.working[file] = content; return `Edited ${file} in the working tree.`; },
    stage(file) {
      if (!Object.hasOwn(state.working, file)) return { ok: false, message: `${file} has no unstaged changes.` };
      state.staged[file] = state.working[file];
      delete state.working[file];
      return { ok: true, message: `Staged ${file}.` };
    },
    commit(message) {
      const files = Object.keys(state.staged);
      if (!files.length) return { ok: false, message: 'Nothing staged. git commit records only the staging area.' };
      const parent = tip();
      const id = 'c' + counter++;
      state.commits.push({ id, parents: [parent.id], message, files: { ...parent.files, ...state.staged } });
      state.branches[state.head] = id;
      state.staged = {};
      return { ok: true, id, message: `Committed ${files.length} file(s) as ${id} on ${state.head}.` };
    },
    branch(name) {
      if (state.branches[name]) return { ok: false, message: `Branch ${name} already exists.` };
      state.branches[name] = state.branches[state.head];
      return { ok: true, message: `Created ${name} at ${state.branches[name]}.` };
    },
    checkout(name) {
      if (!state.branches[name]) return { ok: false, message: `No branch named ${name}.` };
      state.head = name;
      return { ok: true, message: `HEAD now points to ${name}.` };
    },
    merge(name) {
      const other = state.branches[name];
      if (!other) return { ok: false, message: `No branch named ${name}.` };
      const current = state.branches[state.head];
      if (ancestors(current).has(other)) return { ok: true, kind: 'up-to-date', message: 'Already up to date.' };
      if (ancestors(other).has(current)) {
        state.branches[state.head] = other;
        return { ok: true, kind: 'fast-forward', message: `Fast-forwarded ${state.head} to ${other}.` };
      }
      const a = state.commits.find(c => c.id === current), b = state.commits.find(c => c.id === other);
      const id = 'c' + counter++;
      state.commits.push({ id, parents: [current, other], message: `Merge ${name} into ${state.head}`, files: { ...a.files, ...b.files } });
      state.branches[state.head] = id;
      return { ok: true, kind: 'merge-commit', id, message: `Created merge commit ${id} with two parents.` };
    },
    log() {
      const order = [];
      const seen = new Set();
      const walk = id => {
        if (seen.has(id)) return;
        seen.add(id);
        const commit = state.commits.find(c => c.id === id);
        order.push(commit);
        for (const p of commit.parents) walk(p);
      };
      walk(state.branches[state.head]);
      return order;
    }
  };
}

// Terminal: a tiny virtual file tree with cd/ls/pwd/mkdir/touch.
function createTerminalModel() {
  const tree = { '/': ['home'], '/home': ['dev'], '/home/dev': ['orbit'], '/home/dev/orbit': ['src', 'package.json'], '/home/dev/orbit/src': ['server.js'] };
  const files = new Set(['/home/dev/orbit/package.json', '/home/dev/orbit/src/server.js']);
  let cwd = '/home/dev';
  const resolve = target => {
    if (!target || target === '~') return '/home/dev';
    const parts = (target.startsWith('/') ? [] : cwd.split('/').filter(Boolean));
    for (const piece of target.split('/').filter(Boolean)) {
      if (piece === '.') continue;
      if (piece === '..') parts.pop(); else parts.push(piece);
    }
    return '/' + parts.join('/');
  };
  return {
    get cwd() { return cwd; },
    run(line) {
      const [cmd, arg] = String(line).trim().split(/\s+/);
      if (cmd === 'pwd') return cwd;
      if (cmd === 'ls') {
        const dir = resolve(arg || '.');
        if (!tree[dir]) return `ls: cannot access '${arg}': No such file or directory`;
        return tree[dir].join('  ') || '(empty)';
      }
      if (cmd === 'cd') {
        const dir = resolve(arg);
        if (files.has(dir)) return `cd: ${arg}: Not a directory`;
        if (!tree[dir]) return `cd: ${arg}: No such file or directory`;
        cwd = dir;
        return '';
      }
      if (cmd === 'mkdir' || cmd === 'touch') {
        if (!arg) return `${cmd}: missing operand`;
        const path = resolve(arg);
        const parent = path.slice(0, path.lastIndexOf('/')) || '/';
        const name = path.slice(path.lastIndexOf('/') + 1);
        if (!tree[parent]) return `${cmd}: cannot create '${arg}': No such file or directory`;
        if (!tree[parent].includes(name)) tree[parent].push(name);
        if (cmd === 'mkdir') tree[path] = tree[path] || []; else files.add(path);
        return '';
      }
      return `${cmd}: command not found`;
    }
  };
}

// Call stack: a fixed program stepped frame by frame.
const CALL_STACK_FRAMES = [
  { line: 9, stack: ['main()'], note: 'main() starts and calls total([12, 30]).' },
  { line: 1, stack: ['main()', 'total(items)'], note: 'total() is pushed. items = [12, 30].' },
  { line: 2, stack: ['main()', 'total(items)', 'withTax(12)'], note: 'withTax(12) is pushed on top of total().' },
  { line: 6, stack: ['main()', 'total(items)'], note: 'withTax returns 14.4 and its frame is popped.' },
  { line: 2, stack: ['main()', 'total(items)', 'withTax(30)'], note: 'The loop calls withTax(30).' },
  { line: 6, stack: ['main()', 'total(items)'], note: 'withTax returns 36. sum = 50.4.' },
  { line: 10, stack: ['main()'], note: 'total() returns 50.4 to main().' }
];

// Networking: message sequences per protocol.
function networkSequence(protocol) {
  const tcp = [['client', 'SYN'], ['server', 'SYN-ACK'], ['client', 'ACK']];
  const tls = [['client', 'ClientHello (ciphers, key share)'], ['server', 'ServerHello + certificate + Finished'], ['client', 'Finished'], ['client', 'Encrypted HTTP request']];
  const http = [['client', 'GET /leads HTTP/1.1'], ['server', 'HTTP/1.1 200 OK']];
  const ws = [['client', 'GET /live Upgrade: websocket'], ['server', '101 Switching Protocols'], ['server', 'frame: {"lead":"new"}'], ['client', 'frame: ping']];
  const map = {
    udp: [['client', 'datagram #1'], ['client', 'datagram #2 (lost, no retry)'], ['client', 'datagram #3']],
    tcp: [...tcp, ...http],
    tls: [...tcp, ...tls, ['server', 'Encrypted HTTP response']],
    websocket: [...tcp, ...tls.slice(0, 3), ...ws]
  };
  return (map[protocol] || map.tcp).map(([from, label], i) => ({ step: i + 1, from, label }));
}

// Databases: EXPLAIN model mirrors SQLite plan strings.
function explainPlanModel({ hasIndex, rows = 1000, matching = 250 }) {
  return hasIndex
    ? { plan: 'SEARCH leads USING INDEX idx_leads_status (status=?)', rowsExamined: matching, kind: 'search' }
    : { plan: 'SCAN leads', rowsExamined: rows, kind: 'scan' };
}

const LEADS_EXPLAIN_SEED = "CREATE TABLE leads(id INTEGER PRIMARY KEY, name TEXT, status TEXT);\n" +
  "WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 1000)\n" +
  "INSERT INTO leads(name, status) SELECT 'Lead ' || i, CASE i % 4 WHEN 0 THEN 'new' WHEN 1 THEN 'won' WHEN 2 THEN 'lost' ELSE 'call' END FROM n;\n";

// Transaction isolation: two interleaved transactions and their anomalies.
function transactionInterleave(level) {
  const schedule = [
    ['T1', 'BEGIN'], ['T2', 'BEGIN'],
    ['T1', 'SELECT balance → 100'],
    ['T2', 'UPDATE balance = 50 (uncommitted)'],
    ['T1', 'SELECT balance → ?'],
    ['T2', 'COMMIT'],
    ['T1', 'SELECT balance → ?'],
    ['T1', 'COMMIT']
  ];
  const reads = {
    'read-uncommitted': [50, 50],
    'read-committed': [100, 50],
    'repeatable-read': [100, 100],
    serializable: [100, 100]
  }[level] || [100, 50];
  const anomaly = level === 'read-uncommitted' ? 'dirty read' : level === 'read-committed' ? 'non-repeatable read' : 'none';
  let r = 0;
  const steps = schedule.map(([tx, op]) => ({ tx, op: op.includes('?') ? op.replace('?', String(reads[r++])) : op }));
  if (level === 'serializable') steps.splice(3, 1, { tx: 'T2', op: 'UPDATE waits for T1 lock (or aborts on commit conflict)' });
  return { steps, anomaly };
}

// Redis: TTL expiry + LRU eviction with a fixed capacity.
function createRedisModel(capacity = 3) {
  const store = new Map();
  let now = 0;
  const evicted = [];
  const purge = () => { for (const [key, v] of store) if (v.expires !== null && v.expires <= now) store.delete(key); };
  return {
    get now() { return now; },
    evicted,
    set(key, value, ttlSeconds = null) {
      purge();
      if (store.has(key)) store.delete(key);
      else if (store.size >= capacity) {
        const lru = store.keys().next().value;
        store.delete(lru);
        evicted.push(lru);
      }
      store.set(key, { value, expires: ttlSeconds === null ? null : now + ttlSeconds });
      return 'OK';
    },
    get(key) {
      purge();
      if (!store.has(key)) return null;
      const v = store.get(key);
      store.delete(key); store.set(key, v);
      return v.value;
    },
    ttl(key) {
      purge();
      const v = store.get(key);
      if (!v) return -2;
      return v.expires === null ? -1 : v.expires - now;
    },
    advance(seconds) { now += seconds; purge(); },
    del(key) { purge(); return Number(store.delete(key)); },
    keys() { purge(); return [...store.keys()]; }
  };
}

// JSONB: -> / ->> path access and @> containment.
function jsonbGet(doc, path, asText = false) {
  let value = doc;
  for (const key of path) value = value == null ? null : value[key];
  if (value === undefined) value = null;
  return asText ? (value === null ? null : typeof value === 'string' ? value : JSON.stringify(value)) : value;
}
function jsonbContains(doc, sub) {
  if (sub === null || typeof sub !== 'object') return doc === sub;
  if (Array.isArray(sub)) return Array.isArray(doc) && sub.every(item => doc.some(d => jsonbContains(d, item)));
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) return false;
  return Object.keys(sub).every(key => Object.hasOwn(doc, key) && jsonbContains(doc[key], sub[key]));
}
const JSONB_ROWS = [
  { id: 1, data: { name: 'Mia', status: 'won', tags: ['vip', 'eu'], address: { city: 'Oslo' } } },
  { id: 2, data: { name: 'Zoe', status: 'new', tags: ['eu'], address: { city: 'Berlin' } } },
  { id: 3, data: { name: 'Bo', status: 'won', tags: ['us'], address: { city: 'Austin' } } }
];

// System design: back-of-the-envelope capacity numbers.
function estimateCapacity({ dau, requestsPerUser, peakFactor = 3, bytesPerRequest = 2000, writeRatio = 0.1, retentionDays = 365 }) {
  const perDay = dau * requestsPerUser;
  const avgQps = perDay / 86400;
  const peakQps = avgQps * peakFactor;
  const storageBytes = perDay * writeRatio * bytesPerRequest * retentionDays;
  return { perDay, avgQps, peakQps, storageBytes, bandwidthBps: peakQps * bytesPerRequest };
}
function formatBytes(bytes) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  let i = 0, n = bytes;
  while (n >= 1000 && i < units.length - 1) { n /= 1000; i++; }
  return (n >= 100 ? Math.round(n) : n.toFixed(1)) + ' ' + units[i];
}

// Rate limiting: token bucket and sliding-window log on timestamps in ms.
function simulateTokenBucket({ capacity, refillPerSecond }, timestamps) {
  let tokens = capacity, last = timestamps.length ? timestamps[0] : 0;
  return timestamps.map(t => {
    tokens = Math.min(capacity, tokens + ((t - last) / 1000) * refillPerSecond);
    last = t;
    if (tokens >= 1) { tokens -= 1; return { t, allowed: true, tokens: Math.round(tokens * 100) / 100 }; }
    return { t, allowed: false, tokens: Math.round(tokens * 100) / 100 };
  });
}
function simulateSlidingWindow({ limit, windowMs }, timestamps) {
  const log = [];
  return timestamps.map(t => {
    while (log.length && log[0] <= t - windowMs) log.shift();
    if (log.length < limit) { log.push(t); return { t, allowed: true, inWindow: log.length }; }
    return { t, allowed: false, inWindow: log.length };
  });
}

// Consistent hashing vs modulo placement.
function buildHashRing(nodes, vnodes = 64) {
  const points = [];
  for (const node of nodes) for (let v = 0; v < vnodes; v++) points.push({ hash: fnv1a(node + '#' + v), node });
  points.sort((a, b) => a.hash - b.hash);
  return {
    points,
    lookup(key) {
      const h = fnv1a(key);
      let lo = 0, hi = points.length;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (points[mid].hash < h) lo = mid + 1; else hi = mid; }
      return points[lo % points.length].node;
    }
  };
}
function movedFraction(keys, before, after, strategy = 'ring') {
  const place = nodes => {
    if (strategy === 'modulo') return key => nodes[fnv1a(key) % nodes.length];
    const ring = buildHashRing(nodes);
    return key => ring.lookup(key);
  };
  const a = place(before), b = place(after);
  const moved = keys.filter(key => a(key) !== b(key)).length;
  return moved / keys.length;
}

// Caching: how long readers see stale data after a write.
function cacheStaleWindow({ strategy, ttl, writeAt, cachedAt = 0, readTimes }) {
  const expiresAt = cachedAt + ttl;
  const staleUntil = strategy === 'write-through' || strategy === 'invalidate-on-write' ? writeAt
    : strategy === 'ttl-only' ? Math.max(writeAt, expiresAt) : writeAt;
  const reads = readTimes.map(t => ({ t, stale: t >= writeAt && t < staleUntil, source: t < expiresAt && !(t >= writeAt && strategy !== 'ttl-only') ? 'cache' : 'database' }));
  return { staleWindow: Math.max(0, staleUntil - writeAt), staleReads: reads.filter(r => r.stale).length, reads };
}

// Replication: quorum overlap and partition behaviour.
function quorum(n, w, r) {
  return {
    overlap: w + r > n,
    readsSeeLatestWrite: w + r > n,
    writeFailuresTolerated: Math.max(0, n - w),
    readFailuresTolerated: Math.max(0, n - r)
  };
}
function partitionChoice(mode) {
  return mode === 'CP'
    ? { acceptsWrites: false, consistent: true, note: 'The minority side refuses writes until the partition heals.' }
    : { acceptsWrites: true, consistent: false, note: 'Both sides accept writes; replicas diverge and must reconcile later.' };
}

// Resilience: circuit breaker and saga compensation.
function simulateCircuitBreaker({ failureThreshold = 3, cooldownMs = 5000 }, events) {
  let state = 'closed', failures = 0, openedAt = 0;
  return events.map(({ t, ok }) => {
    if (state === 'open') {
      if (t - openedAt >= cooldownMs) state = 'half-open';
      else return { t, state, result: 'rejected fast' };
    }
    if (ok) { failures = 0; state = 'closed'; return { t, state, result: 'success' }; }
    failures++;
    if (state === 'half-open' || failures >= failureThreshold) { state = 'open'; openedAt = t; }
    return { t, state, result: 'failure' };
  });
}
function runSaga(steps, failAt = -1) {
  const log = [];
  for (let i = 0; i < steps.length; i++) {
    if (i === failAt) {
      log.push({ step: steps[i].name, status: 'failed' });
      for (let j = i - 1; j >= 0; j--) log.push({ step: steps[j].compensate, status: 'compensated' });
      return { committed: false, log };
    }
    log.push({ step: steps[i].name, status: 'done' });
  }
  return { committed: true, log };
}
const SAGA_STEPS = [
  { name: 'Reserve seat', compensate: 'Release seat' },
  { name: 'Charge card', compensate: 'Refund card' },
  { name: 'Send confirmation', compensate: 'Send cancellation' }
];

// Engineering: Dockerfile layer cache.
function globToRegex(glob) {
  return new RegExp('^' + glob.replace(/^\.\//, '').replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*') + '$');
}
function dockerCacheAnalysis(dockerfile, changedFiles) {
  const lines = String(dockerfile).split(/\r?\n/);
  const layers = [];
  let invalid = false, firstInvalidLine = null;
  lines.forEach((raw, i) => {
    const text = raw.trim();
    if (!text || text.startsWith('#')) return;
    const [instr, ...rest] = text.split(/\s+/);
    const upper = instr.toUpperCase();
    if (!invalid && (upper === 'COPY' || upper === 'ADD')) {
      const sources = rest.filter(a => !a.startsWith('--')).slice(0, -1);
      const touched = sources.some(src => src === '.' || src === './' ? changedFiles.length > 0
        : changedFiles.some(file => globToRegex(src.replace(/\/$/, '') + (src.endsWith('/') ? '/*' : '')).test(file) || file.startsWith(src.replace(/^\.\//, '').replace(/\/?$/, '/'))));
      if (touched) { invalid = true; firstInvalidLine = i + 1; }
    }
    layers.push({ line: i + 1, instruction: upper, text, cached: !invalid });
  });
  return { firstInvalidLine, layers, rebuilt: layers.filter(l => !l.cached).length };
}

// Engineering: does a handler enforce ownership (OWASP A01)?
function checkAccessControl(code) {
  const source = String(code);
  const usesUser = /req\.user(?:\?)?\.id/.test(source);
  const comparesOwner = /(ownerId|userId|owner_id|user_id)\s*(?:!==|!=|===|==)\s*req\.user(?:\?)?\.id|req\.user(?:\?)?\.id\s*(?:!==|!=|===|==)\s*\w+(?:\?)?\.(ownerId|userId|owner_id|user_id)/.test(source);
  const scopedQuery = /(ownerId|userId|owner_id|user_id)\s*:\s*req\.user(?:\?)?\.id/.test(source);
  const denies = /status\(\s*(403|404)\s*\)/.test(source);
  const fixed = usesUser && ((comparesOwner && denies) || scopedQuery);
  const reasons = [];
  if (!usesUser) reasons.push('The handler never reads req.user.id, so any signed-in user can load any lead.');
  else if (!comparesOwner && !scopedQuery) reasons.push('req.user.id is read but never compared with the lead owner.');
  else if (comparesOwner && !denies && !scopedQuery) reasons.push('The ownership check exists but does not stop the request with 403 or 404.');
  return { fixed, reasons };
}

// Engineering: CI gates and the testing pyramid.
function ciPipeline(stages) {
  const out = [];
  let blocked = false;
  for (const stage of stages) {
    if (blocked) { out.push({ name: stage.name, status: 'skipped' }); continue; }
    out.push({ name: stage.name, status: stage.pass ? 'passed' : 'failed' });
    if (!stage.pass) blocked = true;
  }
  return { deployed: !blocked, stages: out };
}
function testingPyramidShape({ unit, integration, e2e }) {
  if (unit > integration && integration > e2e) return 'pyramid';
  if (e2e > integration && integration > unit) return 'ice-cream cone';
  if (unit > integration && e2e > integration) return 'hourglass';
  return 'unbalanced';
}

/* ------------------------------------------------------------------ */
/* Interactive panels                                                  */
/* ------------------------------------------------------------------ */

function simBar(label, value, max, tone = '') {
  const pct = max ? Math.max(2, Math.min(100, (value / max) * 100)) : 0;
  return `<div class="sim-bar ${tone}"><span>${simEscape(label)}</span><i style="--w:${pct.toFixed(1)}%"></i><b>${simEscape(value)}</b></div>`;
}
function simButtons(items) {
  return items.map(([action, label, extra = '']) => `<button type="button" class="sim-btn" data-sim-action="${action}" ${extra}>${simEscape(label)}</button>`).join('');
}

const SIMULATOR_DEFS = {
  git: {
    title: 'Git staging & DAG explorer',
    intro: 'Edit a file, stage it, commit, branch and merge. Watch where HEAD and each branch point.',
    check: ['You edit app.js and run git commit without git add. What is recorded?', 'Nothing. A commit records the staging area, which is empty, so Git reports nothing to commit.'],
    controls: () => simButtons([['edit', 'Edit app.js'], ['stage', 'git add app.js'], ['commit', 'git commit'], ['branch', 'git branch feature'], ['checkout-feature', 'checkout feature'], ['checkout-main', 'checkout main'], ['merge', 'git merge feature']]),
    create: () => createGitModel(),
    act(model, action) {
      if (action === 'edit') return model.edit('app.js', 'v' + model.state.commits.length);
      if (action === 'stage') return model.stage('app.js').message;
      if (action === 'commit') return model.commit('Update app.js').message;
      if (action === 'branch') return model.branch('feature').message;
      if (action === 'checkout-feature') return model.checkout('feature').message;
      if (action === 'checkout-main') return model.checkout('main').message;
      if (action === 'merge') return model.merge(model.state.head === 'main' ? 'feature' : 'main').message;
      return '';
    },
    view(model) {
      const s = model.state;
      const labels = id => Object.entries(s.branches).filter(([, c]) => c === id).map(([b]) => `<span class="sim-tag${b === s.head ? ' head' : ''}">${b === s.head ? 'HEAD → ' : ''}${simEscape(b)}</span>`).join('');
      return `<div class="sim-columns"><div><h4>Working tree</h4><p>${Object.keys(s.working).map(simEscape).join(', ') || 'clean'}</p></div><div><h4>Staging area</h4><p>${Object.keys(s.staged).map(simEscape).join(', ') || 'empty'}</p></div></div>
        <ol class="sim-dag">${s.commits.slice().reverse().map(c => `<li class="sim-enter"><code>${c.id}</code> ${simEscape(c.message)}${c.parents.length > 1 ? ' <small>(2 parents)</small>' : ''} ${labels(c.id)}</li>`).join('')}</ol>`;
    }
  },
  terminal: {
    title: 'Terminal working-directory navigator',
    intro: 'Type pwd, ls, cd, mkdir or touch. Relative paths resolve against the current directory.',
    check: ['From /home/dev/orbit/src, where does cd ../.. take you?', '/home/dev. Each .. moves up one directory.'],
    controls: () => `<form class="sim-form" data-sim-form><label>Command <input name="cmd" autocomplete="off" spellcheck="false" placeholder="cd orbit"></label><button class="sim-btn">Run</button></form>`,
    create: () => ({ term: createTerminalModel(), history: [] }),
    submit(model, data) {
      const line = data.get('cmd') || '';
      const out = model.term.run(line);
      model.history.push({ prompt: model.term.cwd, line, out });
      return out || `Now in ${model.term.cwd}`;
    },
    view(model) {
      return `<pre class="sim-terminal">${model.history.slice(-8).map(h => `$ ${simEscape(h.line)}${h.out ? '\n' + simEscape(h.out) : ''}`).join('\n') || '$ '}</pre><p class="sim-meta">cwd: <code>${simEscape(model.term.cwd)}</code></p>`;
    }
  },
  callstack: {
    title: 'Call-stack breakpoint stepper',
    intro: 'Step through the program like a debugger paused on a breakpoint. The top frame is the function running now.',
    check: ['When withTax(30) is running, how many frames are on the stack?', 'Three: main(), total(items) and withTax(30).'],
    controls: () => simButtons([['prev', '◀ Step back'], ['next', 'Step over ▶'], ['reset', 'Restart']]),
    create: () => ({ i: 0 }),
    act(model, action) {
      if (action === 'next') model.i = Math.min(CALL_STACK_FRAMES.length - 1, model.i + 1);
      if (action === 'prev') model.i = Math.max(0, model.i - 1);
      if (action === 'reset') model.i = 0;
      return CALL_STACK_FRAMES[model.i].note;
    },
    view(model) {
      const frame = CALL_STACK_FRAMES[model.i];
      const code = ['function total(items) {', '  let sum = 0; for (const n of items) sum += withTax(n);', '  return sum;', '}', 'function withTax(n) {', '  return n * 1.2;', '}', '', 'function main() {', '  console.log(total([12, 30]));', '}'];
      return `<div class="sim-columns"><pre class="sim-code">${code.map((l, i) => `<span class="${i + 1 === frame.line ? 'on' : ''}">${String(i + 1).padStart(2)}  ${simEscape(l)}</span>`).join('\n')}</pre>
        <div><h4>Call stack</h4><ol class="sim-stack" reversed>${frame.stack.slice().reverse().map((f, i) => `<li class="${i === 0 ? 'top sim-enter' : ''}">${simEscape(f)}</li>`).join('')}</ol><p class="sim-meta">Step ${model.i + 1} of ${CALL_STACK_FRAMES.length}</p></div></div>`;
    }
  },
  network: {
    title: 'TCP / UDP / TLS / WebSocket sequence',
    intro: 'Pick a protocol and step through the messages between client and server.',
    check: ['How many round trips happen before a TLS 1.3 client can send its encrypted request on a new connection?', 'Two: one for the TCP handshake and one for the TLS handshake.'],
    controls: () => `<label>Protocol <select data-sim-select="protocol"><option value="tcp">TCP + HTTP</option><option value="udp">UDP</option><option value="tls">TLS 1.3 + HTTP</option><option value="websocket">WebSocket over TLS</option></select></label>${simButtons([['next', 'Next message ▶'], ['all', 'Show all']])}`,
    create: () => ({ protocol: 'tcp', shown: 1 }),
    select(model, name, value) { model.protocol = value; model.shown = 1; return `${value.toUpperCase()} selected.`; },
    act(model, action) {
      const total = networkSequence(model.protocol).length;
      model.shown = action === 'all' ? total : Math.min(total, model.shown + 1);
      const msg = networkSequence(model.protocol)[model.shown - 1];
      return `Step ${msg.step}: ${msg.from} sends ${msg.label}.`;
    },
    view(model) {
      const seq = networkSequence(model.protocol).slice(0, model.shown);
      return `<ol class="sim-sequence">${seq.map(m => `<li class="from-${m.from} sim-enter"><span>${m.from === 'client' ? 'Client → Server' : 'Server → Client'}</span><b>${simEscape(m.label)}</b></li>`).join('')}</ol>`;
    }
  },
  explain: {
    title: 'EXPLAIN: index vs full scan (1,000 leads)',
    intro: 'Run EXPLAIN QUERY PLAN against a real SQLite table with 1,000 seeded rows, before and after creating an index.',
    check: ['Why does SQLite switch from SCAN to SEARCH after CREATE INDEX idx_leads_status?', 'The index stores status values in sorted order, so SQLite jumps to the matching entries instead of reading all 1,000 rows.'],
    controls: () => `<label><input type="checkbox" data-sim-toggle="hasIndex"> CREATE INDEX idx_leads_status ON leads(status)</label>${simButtons([['run', 'Run EXPLAIN QUERY PLAN']])}`,
    create: () => ({ hasIndex: false, result: null, pending: false }),
    toggle(model, name, checked) { model[name] = checked; model.result = null; return checked ? 'Index will be created before the query.' : 'No index on status.'; },
    async act(model, action, ctx) {
      if (action !== 'run') return '';
      const source = (model.hasIndex ? 'CREATE INDEX idx_leads_status ON leads(status);\n' : '') + "SELECT id, name FROM leads WHERE status = 'won';";
      model.source = source;
      const reply = await runExplainQuery(LEADS_EXPLAIN_SEED, source, ctx);
      const fallback = explainPlanModel({ hasIndex: model.hasIndex });
      model.result = reply && reply.plan ? { plan: reply.plan.join('; '), rowsExamined: reply.rowsExamined ?? fallback.rowsExamined, returned: reply.result?.length ?? 250, real: true } : { ...fallback, returned: 250, real: false };
      return `${model.result.plan} · ${model.result.rowsExamined} rows examined`;
    },
    view(model) {
      const r = model.result;
      return `<pre class="sim-code">${simEscape(model.source || "SELECT id, name FROM leads WHERE status = 'won';")}</pre>${r ? `<p class="sim-plan"><code>${simEscape(r.plan)}</code>${r.real ? '' : ' <small>(model)</small>'}</p>${simBar('Rows examined', r.rowsExamined, 1000, r.rowsExamined >= 1000 ? 'warn' : 'good')}${simBar('Rows returned', r.returned, 1000)}` : '<p class="sim-meta">Run the plan to compare.</p>'}`;
    }
  },
  isolation: {
    title: 'Transaction isolation interleaver',
    intro: 'Two transactions run at the same time. Change the isolation level and see which value T1 reads.',
    check: ['Under READ COMMITTED, T1 reads 100 and then 50 inside one transaction. What is this anomaly called?', 'A non-repeatable read: the same row returns different committed values within one transaction.'],
    controls: () => `<label>Isolation level <select data-sim-select="level"><option value="read-uncommitted">READ UNCOMMITTED</option><option value="read-committed" selected>READ COMMITTED</option><option value="repeatable-read">REPEATABLE READ</option><option value="serializable">SERIALIZABLE</option></select></label>`,
    create: () => ({ level: 'read-committed' }),
    select(model, name, value) { model.level = value; return 'Anomaly: ' + transactionInterleave(value).anomaly + '.'; },
    view(model) {
      const run = transactionInterleave(model.level);
      return `<table class="sim-table"><thead><tr><th>T1</th><th>T2</th></tr></thead><tbody>${run.steps.map(s => `<tr>${s.tx === 'T1' ? `<td>${simEscape(s.op)}</td><td></td>` : `<td></td><td>${simEscape(s.op)}</td>`}</tr>`).join('')}</tbody></table><p class="sim-meta">Anomaly: <strong>${run.anomaly}</strong></p>`;
    }
  },
  redis: {
    title: 'Redis TTL & LRU eviction',
    intro: 'A cache with room for three keys. Set keys with a TTL, advance the clock, and watch expiry and least-recently-used eviction.',
    check: ['The cache holds a, b, c. You GET a, then SET d. Which key is evicted?', 'b. Reading a made it recently used, so b is now the least recently used key.'],
    controls: () => `<form class="sim-form" data-sim-form><label>Key <input name="key" value="session:1" size="10"></label><label>TTL s <input name="ttl" type="number" min="0" value="10" size="4"></label><button class="sim-btn" name="op" value="set">SET</button><button class="sim-btn" name="op" value="get">GET</button></form>${simButtons([['tick', 'Advance 5 s']])}`,
    create: () => ({ redis: createRedisModel(3), last: '' }),
    submit(model, data, submitter) {
      const key = String(data.get('key') || '').trim() || 'key';
      if (submitter?.value === 'get') { const v = model.redis.get(key); return `GET ${key} → ${v === null ? '(nil)' : v}`; }
      const ttl = Number(data.get('ttl'));
      model.redis.set(key, 'v' + model.redis.now, ttl > 0 ? ttl : null);
      return `SET ${key}${ttl > 0 ? ' EX ' + ttl : ''} → OK`;
    },
    act(model, action) { if (action === 'tick') { model.redis.advance(5); return `Clock at ${model.redis.now} s.`; } return ''; },
    view(model) {
      const keys = model.redis.keys();
      return `<ul class="sim-slots">${[0, 1, 2].map(i => keys[i] ? `<li class="sim-enter"><code>${simEscape(keys[i])}</code><small>TTL ${model.redis.ttl(keys[i])}</small></li>` : '<li class="empty">free</li>').join('')}</ul><p class="sim-meta">Clock ${model.redis.now} s · Evicted: ${model.redis.evicted.map(simEscape).join(', ') || 'none'} · Order is least → most recently used.</p>`;
    }
  },
  jsonb: {
    title: 'JSONB query lab',
    intro: 'Query a leads table whose data column is JSONB. Choose an operator and see which rows match.',
    check: ["What is the difference between data->'address' and data->>'status'?", '-> returns JSONB (here an object), ->> returns text, so ->> is what you compare with a string.'],
    controls: () => `<label>Query <select data-sim-select="query">
      <option value="status">WHERE data->>'status' = 'won'</option>
      <option value="city">WHERE data->'address'->>'city' = 'Oslo'</option>
      <option value="contains">WHERE data @> '{"tags":["eu"]}'</option>
      <option value="arrow">SELECT data->'address'</option></select></label>`,
    create: () => ({ query: 'status' }),
    select(model, name, value) { model.query = value; return `${jsonbResults(value).length} row(s) matched.`; },
    view(model) {
      const rows = jsonbResults(model.query);
      return `<table class="sim-table"><thead><tr><th>id</th><th>result</th></tr></thead><tbody>${rows.map(r => `<tr class="sim-enter"><td>${r.id}</td><td><code>${simEscape(r.value)}</code></td></tr>`).join('') || '<tr><td colspan="2">No rows</td></tr>'}</tbody></table>`;
    }
  },
  estimate: {
    title: 'Back-of-the-envelope estimator',
    intro: 'Adjust daily users and requests per user. The estimator derives average and peak QPS, bandwidth and yearly storage.',
    check: ['1 million DAU making 10 requests each is roughly how many requests per second on average?', 'About 116 QPS: 10 million requests ÷ 86,400 seconds.'],
    controls: () => `<form class="sim-form" data-sim-form data-sim-live><label>DAU <input name="dau" type="number" min="1" value="1000000"></label><label>Requests/user/day <input name="req" type="number" min="1" value="10"></label><label>Peak × <input name="peak" type="number" min="1" value="3"></label><label>Bytes/request <input name="bytes" type="number" min="1" value="2000"></label></form>`,
    create: () => ({ dau: 1e6, req: 10, peak: 3, bytes: 2000 }),
    submit(model, data) {
      for (const [k, d] of [['dau', 1e6], ['req', 10], ['peak', 3], ['bytes', 2000]]) model[k] = Math.max(1, Number(data.get(k)) || d);
      const e = estimateCapacity({ dau: model.dau, requestsPerUser: model.req, peakFactor: model.peak, bytesPerRequest: model.bytes });
      return `Average ${Math.round(e.avgQps)} QPS, peak ${Math.round(e.peakQps)} QPS.`;
    },
    view(model) {
      const e = estimateCapacity({ dau: model.dau, requestsPerUser: model.req, peakFactor: model.peak, bytesPerRequest: model.bytes });
      return `<dl class="sim-stats"><div><dt>Requests/day</dt><dd>${Math.round(e.perDay).toLocaleString('en')}</dd></div><div><dt>Average QPS</dt><dd>${Math.round(e.avgQps).toLocaleString('en')}</dd></div><div><dt>Peak QPS</dt><dd>${Math.round(e.peakQps).toLocaleString('en')}</dd></div><div><dt>Peak bandwidth</dt><dd>${formatBytes(e.bandwidthBps)}/s</dd></div><div><dt>Storage/year (10% writes)</dt><dd>${formatBytes(e.storageBytes)}</dd></div></dl>`;
    }
  },
  ratelimit: {
    title: 'Token bucket vs sliding window',
    intro: 'Send a burst of requests. The token bucket (capacity 5, refill 1/s) absorbs bursts; the sliding window (5 per 10 s) counts a moving log.',
    check: ['A token bucket with capacity 5 receives 8 requests in the same millisecond. How many pass?', 'Five. The bucket holds 5 tokens; the remaining 3 are rejected until tokens refill.'],
    controls: () => simButtons([['burst', 'Burst of 8'], ['steady', 'One request per second ×8'], ['reset', 'Reset']]),
    create: () => ({ times: [] }),
    act(model, action) {
      const start = model.times.length ? model.times[model.times.length - 1] + 1000 : 0;
      if (action === 'reset') model.times = [];
      if (action === 'burst') model.times.push(...Array.from({ length: 8 }, (_, i) => start + i));
      if (action === 'steady') model.times.push(...Array.from({ length: 8 }, (_, i) => start + i * 1000));
      const tb = simulateTokenBucket({ capacity: 5, refillPerSecond: 1 }, model.times);
      return `${tb.filter(r => r.allowed).length} of ${model.times.length} allowed by the token bucket.`;
    },
    view(model) {
      const tb = simulateTokenBucket({ capacity: 5, refillPerSecond: 1 }, model.times);
      const sw = simulateSlidingWindow({ limit: 5, windowMs: 10000 }, model.times);
      const row = (label, results) => `<div class="sim-lane"><span>${label}</span><ol>${results.map(r => `<li class="${r.allowed ? 'ok' : 'no'} sim-enter" title="t=${r.t} ms">${r.allowed ? '✓' : '✕'}</li>`).join('')}</ol></div>`;
      return model.times.length ? row('Token bucket', tb) + row('Sliding window', sw) : '<p class="sim-meta">Send requests to compare the algorithms.</p>';
    }
  },
  hashing: {
    title: 'Consistent hashing ring',
    intro: 'Place 1,000 keys on servers, then add a server. Compare how many keys move with a hash ring versus hash mod N.',
    check: ['Why does hash(key) mod N move most keys when N changes from 3 to 4?', 'Almost every key\'s remainder changes when the divisor changes; a ring only moves the keys in the new node\'s arcs (about 1/4).'],
    controls: () => simButtons([['add', 'Add a server'], ['remove', 'Remove a server']]),
    create: () => ({ nodes: ['cache-a', 'cache-b', 'cache-c'], last: null }),
    act(model, action) {
      const before = model.nodes.slice();
      if (action === 'add') model.nodes.push('cache-' + String.fromCharCode(97 + model.nodes.length));
      if (action === 'remove' && model.nodes.length > 2) model.nodes.pop();
      const keys = Array.from({ length: 1000 }, (_, i) => 'lead:' + i);
      model.last = { ring: movedFraction(keys, before, model.nodes, 'ring'), modulo: movedFraction(keys, before, model.nodes, 'modulo') };
      return `Ring moved ${(model.last.ring * 100).toFixed(1)}% of keys; modulo moved ${(model.last.modulo * 100).toFixed(1)}%.`;
    },
    view(model) {
      const ring = buildHashRing(model.nodes, 8);
      const dots = ring.points.map(p => { const a = (p.hash / 2 ** 32) * Math.PI * 2; return `<circle cx="${(60 + 48 * Math.cos(a)).toFixed(1)}" cy="${(60 + 48 * Math.sin(a)).toFixed(1)}" r="3.5" class="n${model.nodes.indexOf(p.node) % 6}"><title>${p.node}</title></circle>`; }).join('');
      return `<div class="sim-columns"><svg class="sim-ring" viewBox="0 0 120 120" role="img" aria-label="Hash ring with ${model.nodes.length} servers"><circle cx="60" cy="60" r="48" class="track"/>${dots}</svg><div><p class="sim-meta">${model.nodes.map(simEscape).join(', ')}</p>${model.last ? simBar('Ring: keys moved', Math.round(model.last.ring * 1000), 1000, 'good') + simBar('Modulo: keys moved', Math.round(model.last.modulo * 1000), 1000, 'warn') : ''}</div></div>`;
    }
  },
  cache: {
    title: 'Cache-aside, write-through & TTL',
    intro: 'A value is cached at t=0 with a 60 s TTL and updated in the database at t=10 s. Readers check at 5, 15, 30, 65 s.',
    check: ['With TTL-only caching (no invalidation), how long can readers see the old value after the write?', 'Until the cached entry expires: 50 seconds here (written at 10 s, expires at 60 s).'],
    controls: () => `<label>Strategy <select data-sim-select="strategy"><option value="ttl-only">Cache-aside, TTL only</option><option value="invalidate-on-write">Cache-aside, delete on write</option><option value="write-through">Write-through</option></select></label>`,
    create: () => ({ strategy: 'ttl-only' }),
    select(model, name, value) { model.strategy = value; const r = cacheStaleWindow({ strategy: value, ttl: 60, writeAt: 10, readTimes: [5, 15, 30, 65] }); return `Stale window ${r.staleWindow} s, ${r.staleReads} stale read(s).`; },
    view(model) {
      const r = cacheStaleWindow({ strategy: model.strategy, ttl: 60, writeAt: 10, readTimes: [5, 15, 30, 65] });
      return `<ol class="sim-timeline">${r.reads.map(x => `<li class="${x.stale ? 'no' : 'ok'} sim-enter"><b>t=${x.t}s</b> ${x.stale ? 'stale value' : 'fresh value'} <small>from ${x.source}</small></li>`).join('')}</ol>${simBar('Stale window (s)', r.staleWindow, 60, r.staleWindow ? 'warn' : 'good')}`;
    }
  },
  replication: {
    title: 'Quorum, lag & partitions',
    intro: 'Set replicas N, write quorum W and read quorum R. Then choose how the system behaves during a network partition.',
    check: ['With N=3, W=1, R=1, can a read miss the latest write?', 'Yes. W + R = 2 is not greater than N = 3, so the read replica may not be the one that took the write.'],
    controls: () => `<form class="sim-form" data-sim-form data-sim-live><label>N <input name="n" type="number" min="1" max="7" value="3"></label><label>W <input name="w" type="number" min="1" max="7" value="2"></label><label>R <input name="r" type="number" min="1" max="7" value="2"></label><label>Partition <select name="mode"><option value="CP">Prefer consistency (CP)</option><option value="AP">Prefer availability (AP)</option></select></label></form>`,
    create: () => ({ n: 3, w: 2, r: 2, mode: 'CP' }),
    submit(model, data) {
      model.n = Math.max(1, Number(data.get('n')) || 3);
      model.w = Math.min(model.n, Math.max(1, Number(data.get('w')) || 1));
      model.r = Math.min(model.n, Math.max(1, Number(data.get('r')) || 1));
      model.mode = data.get('mode') === 'AP' ? 'AP' : 'CP';
      return quorum(model.n, model.w, model.r).overlap ? 'W + R > N: every read overlaps the latest write.' : 'W + R ≤ N: reads can be stale.';
    },
    view(model) {
      const q = quorum(model.n, model.w, model.r), p = partitionChoice(model.mode);
      return `<ul class="sim-replicas">${Array.from({ length: model.n }, (_, i) => `<li class="${i < model.w ? 'w' : ''} ${i >= model.n - model.r ? 'r' : ''}">R${i + 1}</li>`).join('')}</ul>
        <dl class="sim-stats"><div><dt>Overlap</dt><dd>${q.overlap ? 'yes' : 'no'}</dd></div><div><dt>Write failures tolerated</dt><dd>${q.writeFailuresTolerated}</dd></div><div><dt>Read failures tolerated</dt><dd>${q.readFailuresTolerated}</dd></div></dl><p class="sim-meta">${simEscape(p.note)}</p>`;
    }
  },
  resilience: {
    title: 'Circuit breaker & saga state machine',
    intro: 'Send successes and failures through a breaker (opens after 3 failures, 5 s cooldown). Run a saga that fails at a chosen step.',
    check: ['A saga reserves a seat, charges the card, then fails sending the confirmation. What runs next?', 'Compensations in reverse order: refund the card, then release the seat.'],
    controls: () => simButtons([['ok', 'Call succeeds'], ['fail', 'Call fails'], ['wait', 'Wait 5 s'], ['saga', 'Run saga (fail at step 3)'], ['saga-ok', 'Run saga (all succeed)']]),
    create: () => ({ t: 0, events: [], saga: null }),
    act(model, action) {
      if (action === 'wait') { model.t += 5000; return 'Clock advanced 5 s.'; }
      if (action === 'saga' || action === 'saga-ok') { model.saga = runSaga(SAGA_STEPS, action === 'saga' ? 2 : -1); return model.saga.committed ? 'Saga committed.' : 'Saga compensated.'; }
      model.t += 100;
      model.events.push({ t: model.t, ok: action === 'ok' });
      const states = simulateCircuitBreaker({ failureThreshold: 3, cooldownMs: 5000 }, model.events);
      const last = states[states.length - 1];
      return `Breaker ${last.state}: ${last.result}.`;
    },
    view(model) {
      const states = simulateCircuitBreaker({ failureThreshold: 3, cooldownMs: 5000 }, model.events);
      const current = states.length ? states[states.length - 1].state : 'closed';
      return `<p class="sim-breaker ${current}"><span>closed</span><span>open</span><span>half-open</span></p><ol class="sim-timeline">${states.slice(-6).map(s => `<li class="${s.result === 'success' ? 'ok' : 'no'} sim-enter">${simEscape(s.result)} <small>${s.state}</small></li>`).join('')}</ol>${model.saga ? `<ol class="sim-timeline">${model.saga.log.map(s => `<li class="${s.status === 'done' ? 'ok' : 'no'} sim-enter">${simEscape(s.step)} <small>${s.status}</small></li>`).join('')}</ol>` : ''}`;
    }
  },
  docker: {
    title: 'Dockerfile layer cache analyzer',
    intro: 'Choose which file changed. Every layer from the first invalidated COPY onwards is rebuilt.',
    check: ['Why copy package*.json and run npm ci before COPY . . ?', 'Source edits then invalidate only the final COPY layer; the dependency install layer stays cached.'],
    controls: () => `<label>Changed file <select data-sim-select="changed"><option value="src/server.js">src/server.js</option><option value="package.json">package.json</option><option value="">nothing</option></select></label><label>Dockerfile <select data-sim-select="order"><option value="good">deps first</option><option value="bad">COPY . . first</option></select></label>`,
    create: () => ({ changed: 'src/server.js', order: 'good' }),
    select(model, name, value) { model[name] = value; const r = dockerCacheAnalysis(dockerfileFor(model.order), model.changed ? [model.changed] : []); return r.firstInvalidLine ? `Cache breaks at line ${r.firstInvalidLine}; ${r.rebuilt} layer(s) rebuilt.` : 'Every layer cached.'; },
    view(model) {
      const r = dockerCacheAnalysis(dockerfileFor(model.order), model.changed ? [model.changed] : []);
      return `<ol class="sim-layers">${r.layers.map(l => `<li class="${l.cached ? 'ok' : 'no'}"><code>${simEscape(l.text)}</code><small>${l.cached ? 'CACHED' : 'rebuilt'}</small></li>`).join('')}</ol>`;
    }
  },
  cicd: {
    title: 'CI/CD gate simulator',
    intro: 'Toggle which checks pass. A failed gate stops the pipeline before deploy.',
    check: ['Lint passes, tests fail. Does the build or deploy job run?', 'No. The pipeline stops at the first failed gate; later jobs are skipped.'],
    controls: () => ['lint', 'test', 'build', 'deploy'].map(n => `<label><input type="checkbox" data-sim-toggle="${n}" checked> ${n} passes</label>`).join(''),
    create: () => ({ lint: true, test: true, build: true, deploy: true }),
    toggle(model, name, checked) { model[name] = checked; const r = ciPipeline(['lint', 'test', 'build', 'deploy'].map(n => ({ name: n, pass: model[n] }))); return r.deployed ? 'Deployed.' : 'Pipeline blocked.'; },
    view(model) {
      const r = ciPipeline(['lint', 'test', 'build', 'deploy'].map(n => ({ name: n, pass: model[n] })));
      return `<ol class="sim-pipeline">${r.stages.map(s => `<li class="${s.status}">${s.name}<small>${s.status}</small></li>`).join('')}</ol><p class="sim-meta">${r.deployed ? 'Release reached production.' : 'Nothing deployed.'}</p>`;
    }
  },
  owasp: {
    title: 'Broken access control fixer',
    intro: 'Any signed-in user can read any lead by changing the id. Edit the handler so only the owner can load it, then check.',
    check: ['Is hiding the lead id in the UI a fix for broken access control?', 'No. The server must check that req.user.id owns the record on every request.'],
    controls: () => `<form class="sim-form sim-form-code" data-sim-form><label for="sim-owasp-code">Handler</label><textarea id="sim-owasp-code" name="code" rows="8" spellcheck="false">app.get('/leads/:id', async (req, res) => {
  const lead = await db.lead.findUnique({ where: { id: req.params.id } });
  if (!lead) return res.status(404).end();
  res.json(lead);
});</textarea><button class="sim-btn">Check handler</button></form>`,
    create: () => ({ result: null }),
    submit(model, data) { model.result = checkAccessControl(data.get('code')); return model.result.fixed ? 'Fixed: the handler enforces ownership.' : model.result.reasons[0]; },
    view(model) {
      if (!model.result) return '<p class="sim-meta">Hint: compare lead.ownerId with req.user.id, or scope the query to the user.</p>';
      return model.result.fixed ? '<p class="sim-pass">✓ Ownership is enforced on the server.</p>' : `<p class="sim-fail">✕ ${simEscape(model.result.reasons[0])}</p>`;
    }
  },
  pyramid: {
    title: 'Testing pyramid balance',
    intro: 'Set how many tests you have at each level. Fast unit tests at the base keep feedback quick.',
    check: ['A suite has 300 end-to-end tests and 20 unit tests. What shape is it and why is that a problem?', 'An ice-cream cone: slow, flaky end-to-end tests dominate and failures are hard to localise.'],
    controls: () => `<form class="sim-form" data-sim-form data-sim-live><label>Unit <input name="unit" type="number" min="0" value="200"></label><label>Integration <input name="integration" type="number" min="0" value="40"></label><label>End-to-end <input name="e2e" type="number" min="0" value="8"></label></form>`,
    create: () => ({ unit: 200, integration: 40, e2e: 8 }),
    submit(model, data) { for (const k of ['unit', 'integration', 'e2e']) model[k] = Math.max(0, Number(data.get(k)) || 0); return 'Shape: ' + testingPyramidShape(model) + '.'; },
    view(model) {
      const max = Math.max(model.unit, model.integration, model.e2e, 1);
      const seconds = model.unit * 0.01 + model.integration * 0.5 + model.e2e * 8;
      return `<div class="sim-pyramid">${simBar('End-to-end', model.e2e, max, 'warn')}${simBar('Integration', model.integration, max)}${simBar('Unit', model.unit, max, 'good')}</div><p class="sim-meta">Shape: <strong>${testingPyramidShape(model)}</strong> · Estimated suite time ${Math.round(seconds)} s</p>`;
    }
  }
};

function dockerfileFor(order) {
  return order === 'bad'
    ? 'FROM node:22-alpine\nWORKDIR /app\nCOPY . .\nRUN npm ci\nCMD ["node", "src/server.js"]'
    : 'FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nCMD ["node", "src/server.js"]';
}
function jsonbResults(query) {
  if (query === 'status') return JSONB_ROWS.filter(r => jsonbGet(r.data, ['status'], true) === 'won').map(r => ({ id: r.id, value: JSON.stringify(r.data) }));
  if (query === 'city') return JSONB_ROWS.filter(r => jsonbGet(r.data, ['address', 'city'], true) === 'Oslo').map(r => ({ id: r.id, value: JSON.stringify(r.data) }));
  if (query === 'contains') return JSONB_ROWS.filter(r => jsonbContains(r.data, { tags: ['eu'] })).map(r => ({ id: r.id, value: JSON.stringify(r.data) }));
  return JSONB_ROWS.map(r => ({ id: r.id, value: JSON.stringify(jsonbGet(r.data, ['address'])) }));
}

const SIMULATOR_TOPICS = {
  foundations: {
    'The terminal': 'terminal',
    'Git: saving versions of your code': 'git',
    'Branches and pull requests': 'git',
    'Debugging with breakpoints': 'callstack',
    'Networking: TCP, UDP, TLS and WebSockets': 'network'
  },
  databases: {
    'Indexes': 'explain',
    'Reading query plans with EXPLAIN': 'explain',
    'Transactions and ACID': 'isolation',
    'Isolation levels and locking': 'isolation',
    'Redis': 'redis',
    'JSONB in PostgreSQL': 'jsonb'
  },
  'system-design': {
    'Back-of-the-envelope estimates': 'estimate',
    'Rate limiting': 'ratelimit',
    'Consistent hashing': 'hashing',
    'Caching': 'cache',
    'Cache invalidation strategies': 'cache',
    'Database replication': 'replication',
    'CAP theorem and consistency': 'replication',
    'Message queues': 'resilience',
    'Distributed transactions and sagas': 'resilience',
    'The outbox pattern': 'resilience',
    'Resilience: timeouts, retries and circuit breakers': 'resilience'
  },
  engineering: {
    'Docker': 'docker',
    'CI/CD with GitHub Actions': 'cicd',
    'Web security: the OWASP Top 10': 'owasp',
    'The testing pyramid': 'pyramid',
    'Refactoring safely': 'pyramid'
  }
};

function topicSimulator(trackSlug, topicTitle) {
  const id = SIMULATOR_TOPICS[trackSlug]?.[topicTitle];
  if (!id || !SIMULATOR_DEFS[id]) return null;
  return { id, title: SIMULATOR_DEFS[id].title, track: trackSlug, topic: topicTitle };
}

function simulatorMarkup(sim) {
  const def = SIMULATOR_DEFS[sim?.id];
  if (!def) return '';
  return `<section class="sim-panel" data-sim="${sim.id}" aria-labelledby="sim-title-${sim.id}">
    <header><h3 id="sim-title-${sim.id}">${simEscape(def.title)}</h3><p>${simEscape(def.intro)}</p></header>
    <div class="sim-controls">${def.controls()}</div>
    <div class="sim-view"></div>
    <p class="sim-status" role="status" aria-live="polite"></p>
    <details class="sim-check"><summary>Check yourself: ${simEscape(def.check[0])}</summary><p>${simEscape(def.check[1])}</p></details>
  </section>`;
}

function bindSimulator(sim, root, options = {}) {
  const def = SIMULATOR_DEFS[sim?.id];
  const signal = options?.signal ?? (typeof currentRouteSignal === 'function' ? currentRouteSignal() : undefined);
  if (!def || !root || signal?.aborted) return null;
  const model = def.create();
  const view = root.querySelector('.sim-view');
  const status = root.querySelector('.sim-status');
  const ctx = { signal };
  const render = message => {
    if (signal?.aborted) return;
    view.innerHTML = def.view(model);
    if (message) status.textContent = message;
  };
  const handle = async (fn, ...args) => {
    try { render(await fn.call(def, model, ...args, ctx)); }
    catch (error) { status.textContent = 'Simulator error: ' + (error?.message ?? error); }
  };
  const listen = (el, type, fn) => el.addEventListener(type, fn, signal ? { signal } : undefined);
  for (const button of root.querySelectorAll('[data-sim-action]')) listen(button, 'click', () => handle(def.act, button.dataset.simAction));
  for (const select of root.querySelectorAll('[data-sim-select]')) listen(select, 'change', () => handle(def.select, select.dataset.simSelect, select.value));
  for (const box of root.querySelectorAll('[data-sim-toggle]')) listen(box, 'change', () => handle(def.toggle, box.dataset.simToggle, box.checked));
  for (const form of root.querySelectorAll('[data-sim-form]')) {
    listen(form, 'submit', event => { event.preventDefault(); handle(def.submit, new FormData(form), event.submitter); });
    if (form.hasAttribute('data-sim-live')) listen(form, 'input', () => handle(def.submit, new FormData(form)));
  }
  render('');
  return model;
}

// Runs EXPLAIN QUERY PLAN through the existing SQLite trace worker.
function runExplainQuery(seed, source, ctx = {}) {
  if (typeof Worker !== 'function') return Promise.resolve(null);
  return new Promise(resolve => {
    let worker;
    try { worker = new Worker('sql-trace-worker.js'); } catch { resolve(null); return; }
    const finish = value => { clearTimeout(timer); worker.terminate(); resolve(value); };
    const timer = setTimeout(() => finish(null), 15000);
    ctx.signal?.addEventListener?.('abort', () => finish(null), { once: true });
    worker.onerror = () => finish(null);
    worker.onmessage = ({ data }) => { if (data.trace) return; finish(data.error ? null : data); };
    worker.postMessage({ seed, source, explain: true, quiet: true });
  });
}
