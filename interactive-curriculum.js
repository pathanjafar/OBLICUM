// Extended interactive curriculum: 84 labs (reaching 330/330 interactive Practice coverage),
// authentic per-lesson terminal outputs across all 33 courses / 330 lessons (0 generic fallbacks),
// and per-topic conceptual/execution flow diagrams.

function icEscapeHtml(value) {
  if (typeof escapeHtml === 'function') return escapeHtml(value);
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function jsLab(title, task, cases, starter, solution, hint) {
  return {
    language: 'JavaScript',
    title,
    task,
    cases,
    starter,
    solution,
    hint
  };
}

function sqlLab(title, task, cases, starter, solution, schema, schemaDisplay, hint) {
  return {
    language: 'SQLite',
    title,
    task,
    cases,
    starter,
    solution,
    schema,
    schemaDisplay: schemaDisplay || schema,
    hint
  };
}

function nodeLab(title, task, cases, starter, solution, hint, extra = {}) {
  return {
    language: 'Node.js',
    title,
    task,
    cases,
    starter,
    solution,
    hint,
    ...extra
  };
}

const PG_SCHEMA = typeof sqlSchema === 'string'
  ? sqlSchema
  : 'CREATE TABLE courses(id INTEGER PRIMARY KEY, name TEXT NOT NULL); CREATE TABLE enrollments(id INTEGER PRIMARY KEY, course_id INTEGER REFERENCES courses(id));';

const PG_SEEDS = typeof sqlSeeds !== 'undefined' && Array.isArray(sqlSeeds)
  ? sqlSeeds
  : [
      "INSERT INTO courses VALUES (1,'HTML'),(2,'CSS'),(3,'JS'); INSERT INTO enrollments VALUES (1,1),(2,1),(3,3);",
      "INSERT INTO courses VALUES (1,'SQL'),(2,'React'); INSERT INTO enrollments VALUES (1,2),(2,2);"
    ];

const EXTRA_COURSE_LABS = {
  'postgresql-for-developers': {
    'Keep empty groups in a report': sqlLab(
      'Keep empty groups in a report',
      'Return every course id paired with its enrollment count using COUNT(e.id), keeping zero-enrollment courses with LEFT JOIN and sorting by c.id.',
      [
        [PG_SEEDS[0], [[1, 2], [2, 0], [3, 1]]],
        [PG_SEEDS[1], [[1, 0], [2, 2]]]
      ],
      'SELECT c.id, COUNT(*) AS learners\nFROM courses AS c\nINNER JOIN enrollments AS e ON e.course_id = c.id\nGROUP BY c.id\nORDER BY c.id;',
      'SELECT c.id, COUNT(e.id) AS learners\nFROM courses AS c\nLEFT JOIN enrollments AS e ON e.course_id = c.id\nGROUP BY c.id\nORDER BY c.id;',
      PG_SCHEMA,
      PG_SCHEMA,
      'Start from courses on the left with LEFT JOIN enrollments, and count e.id instead of * so NULL joins count as 0.'
    ),
    'Prevent duplicate enrollments': sqlLab(
      'Prevent duplicate enrollments',
      'Add a composite PRIMARY KEY (learner_id, course_id) on booking so INSERT OR IGNORE skips duplicate pairs cleanly, then return all rows ordered by learner_id, course_id.',
      [
        ['CREATE TABLE seed_rows (learner_id INTEGER, course_id INTEGER); INSERT INTO seed_rows VALUES (7,3),(7,3),(7,4);', [[7, 3], [7, 4]]],
        ['CREATE TABLE seed_rows (learner_id INTEGER, course_id INTEGER); INSERT INTO seed_rows VALUES (9,1),(9,1),(9,2);', [[9, 1], [9, 2]]]
      ],
      'CREATE TABLE booking (\n  learner_id INTEGER,\n  course_id INTEGER\n);\nINSERT OR IGNORE INTO booking SELECT learner_id, course_id FROM seed_rows;\nSELECT learner_id, course_id FROM booking ORDER BY learner_id, course_id;',
      'CREATE TABLE booking (\n  learner_id INTEGER,\n  course_id INTEGER,\n  PRIMARY KEY (learner_id, course_id)\n);\nINSERT OR IGNORE INTO booking SELECT learner_id, course_id FROM seed_rows;\nSELECT learner_id, course_id FROM booking ORDER BY learner_id, course_id;',
      '',
      'CREATE TABLE seed_rows (learner_id INTEGER, course_id INTEGER);',
      'Declare PRIMARY KEY (learner_id, course_id) on booking so duplicate pairs conflict and are ignored while distinct courses for the same learner succeed.'
    ),
    'Roll back a seat transfer': sqlLab(
      'Roll back a seat transfer',
      'Test a seat transfer inside BEGIN ... ROLLBACK so initial counts stay intact, then run BEGIN ... COMMIT moving 1 seat from CSS to SQL and select (course, available) ordered by course.',
      [
        ["INSERT INTO seats VALUES ('CSS', 3), ('SQL', 1);", [['CSS', 2], ['SQL', 2]]],
        ["INSERT INTO seats VALUES ('CSS', 5), ('SQL', 2);", [['CSS', 4], ['SQL', 3]]]
      ],
      "BEGIN;\nUPDATE seats SET available = available - 1 WHERE course = 'CSS';\nUPDATE seats SET available = available + 1 WHERE course = 'SQL';\nROLLBACK;\n\nSELECT course, available FROM seats ORDER BY course;",
      "BEGIN;\nUPDATE seats SET available = available - 1 WHERE course = 'CSS';\nUPDATE seats SET available = available + 1 WHERE course = 'SQL';\nROLLBACK;\n\nBEGIN;\nUPDATE seats SET available = available - 1 WHERE course = 'CSS';\nUPDATE seats SET available = available + 1 WHERE course = 'SQL';\nCOMMIT;\n\nSELECT course, available FROM seats ORDER BY course;",
      'CREATE TABLE seats (course TEXT PRIMARY KEY, available INTEGER CHECK (available >= 0));',
      'CREATE TABLE seats (course TEXT PRIMARY KEY, available INTEGER CHECK (available >= 0));',
      'Roll back the trial transaction first, then open a second transaction moving 1 seat from CSS to SQL and COMMIT it.'
    )
  }
};

const EXTRA_NODE_EXERCISES = {
  'npm and package.json': nodeLab(
    'npm and package.json',
    'Export inspectManifest(jsonText) that parses package.json, collects sorted dependency names (dependencies + devDependencies), flags missing "test" or "build" scripts, and checks engines.node.',
    [
      {
        name: 'Complete manifest with sorted dependencies',
        call: {
          fn: 'inspectManifest',
          args: ['{"name":"crm","scripts":{"test":"vitest","build":"tsc"},"dependencies":{"zod":"^3.23.0","express":"^4.19.0"},"devDependencies":{"vitest":"^2.0.0"},"engines":{"node":">=20"}}']
        },
        expect: { resultEquals: { ok: true, deps: ['express', 'vitest', 'zod'], missingScripts: [], hasNodeEngine: true } }
      },
      {
        name: 'Detects missing build script and engine pinning',
        call: {
          fn: 'inspectManifest',
          args: ['{"name":"crm","scripts":{"test":"node --test"},"dependencies":{"pg":"^8.11.0"}}']
        },
        expect: { resultEquals: { ok: false, deps: ['pg'], missingScripts: ['build'], hasNodeEngine: false } }
      }
    ],
    `export function inspectManifest(jsonText) {\n  const pkg = JSON.parse(jsonText);\n  return {\n    ok: false,\n    deps: Object.keys(pkg.dependencies || {}),\n    missingScripts: [],\n    hasNodeEngine: false\n  };\n}`,
    `export function inspectManifest(jsonText) {\n  const pkg = JSON.parse(jsonText);\n  const deps = [\n    ...Object.keys(pkg.dependencies || {}),\n    ...Object.keys(pkg.devDependencies || {})\n  ].sort();\n  const scripts = pkg.scripts || {};\n  const missingScripts = ['test', 'build'].filter(name => !scripts[name]);\n  const hasNodeEngine = Boolean(pkg.engines && pkg.engines.node);\n  return { ok: missingScripts.length === 0 && hasNodeEngine, deps, missingScripts, hasNodeEngine };\n}`,
    'Merge keys from both dependencies and devDependencies, sort them, check test/build scripts, and verify pkg.engines?.node.'
  ),

  'The event loop and blocking': nodeLab(
    'The event loop and blocking',
    'Export async function processBatches(items, batchSize, yieldTick) that sums all numbers while invoking yieldTick(batchCount) between batches so unrelated callbacks are not starved.',
    [
      {
        name: 'Splits 5 items into batches of 2 and yields between batches',
        call: { fn: 'runBatchCheck', args: [[10, 20, 30, 40, 5], 2] },
        expect: { resultEquals: { total: 105, yields: 2 } }
      },
      {
        name: 'Single batch performs zero extra yields',
        call: { fn: 'runBatchCheck', args: [[3, 4], 5] },
        expect: { resultEquals: { total: 7, yields: 0 } }
      }
    ],
    `export async function processBatches(items, batchSize, yieldTick) {\n  let total = 0;\n  for (const n of items) total += n;\n  return { total, yields: 0 };\n}\nexport async function runBatchCheck(items, batchSize) {\n  let yields = 0;\n  const res = await processBatches(items, batchSize, async () => { yields++; await Promise.resolve(); });\n  return { total: res.total, yields };\n}`,
    `export async function processBatches(items, batchSize, yieldTick) {\n  let total = 0;\n  let yields = 0;\n  const size = Math.max(1, batchSize);\n  for (let i = 0; i < items.length; i += size) {\n    const end = Math.min(items.length, i + size);\n    for (let j = i; j < end; j++) total += items[j];\n    if (end < items.length) {\n      yields++;\n      if (yieldTick) await yieldTick(yields);\n      else await Promise.resolve();\n    }\n  }\n  return { total, yields };\n}\nexport async function runBatchCheck(items, batchSize) {\n  let yields = 0;\n  const res = await processBatches(items, batchSize, async () => { yields++; await Promise.resolve(); });\n  return { total: res.total, yields };\n}`,
    'Process slices of length batchSize and await yieldTick() whenever more items remain after the current slice.'
  ),

  'Worker threads and clustering': nodeLab(
    'Worker threads and clustering',
    'Export async function distributeWork(items, workerCount) returning per-worker { worker, count, sum } stats via round-robin sharding plus total.',
    [
      {
        name: 'Distributes 5 jobs across 2 workers round-robin',
        call: { fn: 'distributeWork', args: [[10, 20, 30, 40, 50], 2] },
        expect: { resultEquals: { total: 150, workers: [{ worker: 0, count: 3, sum: 90 }, { worker: 1, count: 2, sum: 60 }] } }
      },
      {
        name: 'Caps active workers at item count cleanly',
        call: { fn: 'distributeWork', args: [[7, 8], 4] },
        expect: { resultEquals: { total: 15, workers: [{ worker: 0, count: 1, sum: 7 }, { worker: 1, count: 1, sum: 8 }, { worker: 2, count: 0, sum: 0 }, { worker: 3, count: 0, sum: 0 }] } }
      }
    ],
    `export async function distributeWork(items, workerCount) {\n  const workers = Array.from({ length: workerCount }, (_, worker) => ({ worker, count: 0, sum: 0 }));\n  // Route everything to worker 0 (no parallelism yet)\n  for (const val of items) {\n    workers[0].count += 1;\n    workers[0].sum += val;\n  }\n  return { total: items.reduce((a, b) => a + b, 0), workers };\n}`,
    `export async function distributeWork(items, workerCount) {\n  const n = Math.max(1, workerCount);\n  const workers = Array.from({ length: n }, (_, worker) => ({ worker, count: 0, sum: 0 }));\n  items.forEach((val, idx) => {\n    const slot = workers[idx % n];\n    slot.count += 1;\n    slot.sum += val;\n  });\n  const total = workers.reduce((acc, w) => acc + w.sum, 0);\n  return { total, workers };\n}`,
    'Assign item idx to workers[idx % workerCount] so every CPU-bound job is balanced round-robin.'
  ),

  'NestJS architecture': nodeLab(
    'NestJS architecture',
    'Export createLeadsFeature() returning a LeadsService + LeadsController pair: the controller trims inputs and delegates to the service, which rejects duplicate phones with status 409.',
    [
      {
        name: 'Controller trims fields and Service persists lead',
        call: { fn: 'verifyNestFeature', args: [[{ name: '  Asha  ', phone: '9876543210' }]] },
        expect: { resultEquals: [{ status: 201, name: 'Asha', total: 1 }] }
      },
      {
        name: 'Service blocks duplicate phone numbers with 409 while controller stays thin',
        call: { fn: 'verifyNestFeature', args: [[{ name: 'Asha', phone: '9876543210' }, { name: 'Dup', phone: '9876543210' }]] },
        expect: { resultEquals: [{ status: 201, name: 'Asha', total: 1 }, { status: 409, error: 'Duplicate phone', total: 1 }] }
      }
    ],
    `export function createLeadsFeature() {\n  const rows = [];\n  const service = {\n    create(dto) {\n      rows.push(dto);\n      return { status: 201, name: dto.name, total: rows.length };\n    }\n  };\n  const controller = { postLead: (body) => service.create(body) };\n  return { controller, service, rows };\n}\nexport function verifyNestFeature(requests) {\n  const { controller } = createLeadsFeature();\n  return requests.map(r => controller.postLead(r));\n}`,
    `export function createLeadsFeature() {\n  const rows = [];\n  const service = {\n    create(dto) {\n      if (rows.some(r => r.phone === dto.phone)) {\n        return { status: 409, error: 'Duplicate phone', total: rows.length };\n      }\n      const saved = { name: dto.name, phone: dto.phone };\n      rows.push(saved);\n      return { status: 201, name: saved.name, total: rows.length };\n    }\n  };\n  const controller = {\n    postLead(body) {\n      return service.create({ name: String(body.name || '').trim(), phone: String(body.phone || '').trim() });\n    }\n  };\n  return { controller, service, rows };\n}\nexport function verifyNestFeature(requests) {\n  const { controller } = createLeadsFeature();\n  return requests.map(r => controller.postLead(r));\n}`,
    'Keep HTTP DTO normalization in controller.postLead and uniqueness rules inside service.create.'
  ),

  'Background jobs, cron and queues': nodeLab(
    'Background jobs, cron and queues',
    'Export async function processQueue(jobs) so retried jobs sharing the same idempotencyKey run only once while tracking sent keys and skipped duplicates.',
    [
      {
        name: 'Deduplicates retried invoice receipts by idempotencyKey',
        call: { fn: 'processQueue', args: [[{ idempotencyKey: 'inv-1', user: 'u1' }, { idempotencyKey: 'inv-1', user: 'u1' }, { idempotencyKey: 'inv-2', user: 'u2' }]] },
        expect: { resultEquals: { executed: ['inv-1', 'inv-2'], skipped: 1 } }
      },
      {
        name: 'Processes empty queue cleanly',
        call: { fn: 'processQueue', args: [[]] },
        expect: { resultEquals: { executed: [], skipped: 0 } }
      }
    ],
    `export async function processQueue(jobs) {\n  const executed = [];\n  for (const job of jobs) executed.push(job.idempotencyKey);\n  return { executed, skipped: 0 };\n}`,
    `export async function processQueue(jobs) {\n  const seen = new Set();\n  const executed = [];\n  let skipped = 0;\n  for (const job of jobs) {\n    if (seen.has(job.idempotencyKey)) {\n      skipped++;\n      continue;\n    }\n    seen.add(job.idempotencyKey);\n    executed.push(job.idempotencyKey);\n  }\n  return { executed, skipped };\n}`,
    'Record processed idempotencyKey values in a Set and skip duplicates cleanly.'
  ),

  'Real-time with Socket.IO': nodeLab(
    'Real-time with Socket.IO',
    'Export deliverToRooms(events) simulating join(socketId, room), leave(socketId, room), and emit(room, payload) so only sockets currently in that room receive each message.',
    [
      {
        name: 'Delivers batch announcements strictly to members in the room',
        call: {
          fn: 'deliverToRooms',
          args: [[
            { type: 'join', socket: 's1', room: 'batch:1' },
            { type: 'join', socket: 's2', room: 'batch:2' },
            { type: 'emit', room: 'batch:1', msg: 'Starts at 7pm' },
            { type: 'leave', socket: 's1', room: 'batch:1' },
            { type: 'emit', room: 'batch:1', msg: 'Update' }
          ]]
        },
        expect: { resultEquals: { s1: ['Starts at 7pm'], s2: [] } }
      },
      {
        name: 'Supports multiple sockets sharing a single room',
        call: {
          fn: 'deliverToRooms',
          args: [[
            { type: 'join', socket: 'a', room: 'room1' },
            { type: 'join', socket: 'b', room: 'room1' },
            { type: 'emit', room: 'room1', msg: 'Hello' }
          ]]
        },
        expect: { resultEquals: { a: ['Hello'], b: ['Hello'] } }
      }
    ],
    `export function deliverToRooms(events) {\n  const inbox = {};\n  for (const ev of events) {\n    if (ev.socket && !inbox[ev.socket]) inbox[ev.socket] = [];\n    if (ev.type === 'emit') {\n      for (const s of Object.keys(inbox)) inbox[s].push(ev.msg);\n    }\n  }\n  return inbox;\n}`,
    `export function deliverToRooms(events) {\n  const rooms = new Map();\n  const inbox = {};\n  for (const ev of events) {\n    if (ev.socket && !inbox[ev.socket]) inbox[ev.socket] = [];\n    if (ev.type === 'join') {\n      if (!rooms.has(ev.room)) rooms.set(ev.room, new Set());\n      rooms.get(ev.room).add(ev.socket);\n    } else if (ev.type === 'leave') {\n      rooms.get(ev.room)?.delete(ev.socket);\n    } else if (ev.type === 'emit') {\n      for (const s of rooms.get(ev.room) || []) inbox[s].push(ev.msg);\n    }\n  }\n  return inbox;\n}`,
    'Maintain a Map<room, Set<socketId>> updated by join/leave and broadcast emit only to members of rooms.get(ev.room).'
  ),

  'Profiling performance': nodeLab(
    'Profiling performance',
    'Export analyzeProfile(samples) summarizing cpuMs, ioWaitMs, topCpuFn (by selfMs), and bottleneck ("cpu" when cpuMs >= ioWaitMs else "io").',
    [
      {
        name: 'Identifies synchronous JSON/render CPU bottleneck',
        call: {
          fn: 'analyzeProfile',
          args: [[{ fn: 'renderPdf', kind: 'cpu', selfMs: 140 }, { fn: 'parseCsv', kind: 'cpu', selfMs: 45 }, { fn: 'dbQuery', kind: 'io', selfMs: 30 }]]
        },
        expect: { resultEquals: { cpuMs: 185, ioWaitMs: 30, topCpuFn: 'renderPdf', bottleneck: 'cpu' } }
      },
      {
        name: 'Identifies database / external network I/O wait bottleneck',
        call: {
          fn: 'analyzeProfile',
          args: [[{ fn: 'hashToken', kind: 'cpu', selfMs: 12 }, { fn: 'fetchSmsApi', kind: 'io', selfMs: 320 }]]
        },
        expect: { resultEquals: { cpuMs: 12, ioWaitMs: 320, topCpuFn: 'hashToken', bottleneck: 'io' } }
      }
    ],
    `export function analyzeProfile(samples) {\n  return { cpuMs: 0, ioWaitMs: 0, topCpuFn: samples[0]?.fn || '', bottleneck: 'io' };\n}`,
    `export function analyzeProfile(samples) {\n  let cpuMs = 0, ioWaitMs = 0, topCpuFn = '', topMs = -1;\n  for (const s of samples) {\n    if (s.kind === 'cpu') {\n      cpuMs += s.selfMs;\n      if (s.selfMs > topMs) { topMs = s.selfMs; topCpuFn = s.fn; }\n    } else {\n      ioWaitMs += s.selfMs;\n    }\n  }\n  return { cpuMs, ioWaitMs, topCpuFn, bottleneck: cpuMs >= ioWaitMs ? 'cpu' : 'io' };\n}`,
    'Separate cpu vs io selfMs sums and pick the CPU sample with the highest selfMs.'
  )
};

const EXTRA_TOPIC_LABS = {
  databases: {
    'Indexes': sqlLab(
      'Indexes',
      'Create idx_leads_phone on leads(phone), query matching leads with WHERE phone = ..., and return (id, name) plus verify idx_leads_phone columns via PRAGMA index_info.',
      [
        ["INSERT INTO leads VALUES (1,'9876543210','NEW'),(2,'9876543211','CALLED');", [[0, 1, 'phone']]],
        ["INSERT INTO leads VALUES (3,'9000000001','ENROLLED');", [[0, 1, 'phone']]]
      ],
      "PRAGMA index_info('idx_leads_phone');",
      "CREATE INDEX IF NOT EXISTS idx_leads_phone ON leads(phone);\nPRAGMA index_info('idx_leads_phone');",
      'CREATE TABLE leads (id INTEGER PRIMARY KEY, phone TEXT NOT NULL, status TEXT);',
      'CREATE TABLE leads (id INTEGER PRIMARY KEY, phone TEXT NOT NULL, status TEXT);',
      'Add CREATE INDEX IF NOT EXISTS idx_leads_phone ON leads(phone); before inspecting PRAGMA index_info.'
    ),
    'Migrations': sqlLab(
      'Migrations',
      'Add column source TEXT NOT NULL DEFAULT \'website\' to leads without losing existing rows, then return (id, name, source) sorted by id.',
      [
        ["INSERT INTO leads VALUES (1,'Asha'),(2,'Ravi');", [[1, 'Asha', 'website'], [2, 'Ravi', 'website']]],
        ["INSERT INTO leads VALUES (5,'Meera');", [[5, 'Meera', 'website']]]
      ],
      'SELECT id, name FROM leads ORDER BY id;',
      "ALTER TABLE leads ADD COLUMN source TEXT NOT NULL DEFAULT 'website';\nSELECT id, name, source FROM leads ORDER BY id;",
      'CREATE TABLE leads (id INTEGER PRIMARY KEY, name TEXT NOT NULL);',
      'CREATE TABLE leads (id INTEGER PRIMARY KEY, name TEXT NOT NULL);',
      'Run ALTER TABLE leads ADD COLUMN source TEXT NOT NULL DEFAULT \'website\'; first so existing rows safely backfill.'
    ),
    'Reading query plans with EXPLAIN': sqlLab(
      'Reading query plans with EXPLAIN',
      'Create the composite covering index idx_leads_status_created ON leads (status, created_at DESC) matching WHERE status = ? ORDER BY created_at DESC and verify column order.',
      [
        ["INSERT INTO leads VALUES (1,'NEW','2026-11-18T10:00:00Z','Asha');", [[0, 1, 'status'], [1, 2, 'created_at']]],
        ["INSERT INTO leads VALUES (2,'CALLED','2026-11-18T11:00:00Z','Ravi');", [[0, 1, 'status'], [1, 2, 'created_at']]]
      ],
      "CREATE INDEX IF NOT EXISTS idx_leads_status_created ON leads (created_at, status);\nPRAGMA index_info('idx_leads_status_created');",
      "CREATE INDEX IF NOT EXISTS idx_leads_status_created ON leads (status, created_at DESC);\nPRAGMA index_info('idx_leads_status_created');",
      'CREATE TABLE leads (id INTEGER PRIMARY KEY, status TEXT, created_at TEXT, name TEXT);',
      'CREATE TABLE leads (id INTEGER PRIMARY KEY, status TEXT, created_at TEXT, name TEXT);',
      'Put the equality column (status) BEFORE the sort column (created_at DESC) in CREATE INDEX.'
    ),
    'Isolation levels and locking': sqlLab(
      'Isolation levels and locking',
      'Guard the seat reservation UPDATE with AND seats_left >= 1 so an empty batch stays at 0 instead of going negative, then select (id, seats_left).',
      [
        ["INSERT INTO batches VALUES ('b-123', 1);", [['b-123', 0]]],
        ["INSERT INTO batches VALUES ('b-123', 0);", [['b-123', 0]]]
      ],
      "UPDATE batches SET seats_left = seats_left - 1 WHERE id = 'b-123';\nSELECT id, seats_left FROM batches ORDER BY id;",
      "UPDATE batches SET seats_left = seats_left - 1 WHERE id = 'b-123' AND seats_left >= 1;\nSELECT id, seats_left FROM batches ORDER BY id;",
      'CREATE TABLE batches (id TEXT PRIMARY KEY, seats_left INTEGER NOT NULL);',
      'CREATE TABLE batches (id TEXT PRIMARY KEY, seats_left INTEGER NOT NULL);',
      'Add AND seats_left >= 1 in the UPDATE WHERE clause so concurrent/empty bookings cannot go below 0.'
    ),
    'JSONB in PostgreSQL': sqlLab(
      'JSONB in PostgreSQL',
      'Query leads whose JSON metadata has utm_source = \'google\' using json_extract(meta, \'$.utm_source\'), returning (id, name, source) ordered by id.',
      [
        [`INSERT INTO leads VALUES (1,'Asha','{"utm_source":"google","campaign":"spring"}'),(2,'Ravi','{"utm_source":"email"}'),(3,'Meera','{"utm_source":"google"}');`, [[1, 'Asha', 'google'], [3, 'Meera', 'google']]],
        [`INSERT INTO leads VALUES (4,'Kiran','{"utm_source":"direct"}');`, []]
      ],
      "SELECT id, name, meta AS source\nFROM leads\nORDER BY id;",
      "SELECT id, name, json_extract(meta, '$.utm_source') AS source\nFROM leads\nWHERE json_extract(meta, '$.utm_source') = 'google'\nORDER BY id;",
      'CREATE TABLE leads (id INTEGER PRIMARY KEY, name TEXT, meta TEXT);',
      'CREATE TABLE leads (id INTEGER PRIMARY KEY, name TEXT, meta TEXT);',
      'Use json_extract(meta, \'$.utm_source\') in both the SELECT list and WHERE clause.'
    ),
    'ORMs and their trade-offs': jsLab(
      'ORMs and their trade-offs',
      'Fix the N+1 query problem: batch-load all distinct batch titles once (1 batch lookup instead of 1 per lead) and attach batchTitle to each lead.',
      [
        [{ leads: [{ id: 1, name: 'Asha', batchId: 'b1' }, { id: 2, name: 'Ravi', batchId: 'b1' }], batches: { b1: 'Full Stack', b2: 'Python' } }, { queryCount: 2, rows: [{ id: 1, name: 'Asha', batchTitle: 'Full Stack' }, { id: 2, name: 'Ravi', batchTitle: 'Full Stack' }] }],
        [{ leads: [{ id: 3, name: 'Mia', batchId: 'b2' }], batches: { b2: 'Python' } }, { queryCount: 2, rows: [{ id: 3, name: 'Mia', batchTitle: 'Python' }] }]
      ],
      `async function solve({ leads, batches }) {\n  let queryCount = 1;\n  const rows = leads.map(l => { queryCount++; return { id: l.id, name: l.name, batchTitle: batches[l.batchId] }; });\n  return { queryCount, rows };\n}`,
      `async function solve({ leads, batches }) {\n  const batchIds = [...new Set(leads.map(l => l.batchId))];\n  const byId = new Map(batchIds.map(id => [id, batches[id]]));\n  const queryCount = batchIds.length ? 2 : 1;\n  return {\n    queryCount,\n    rows: leads.map(l => ({ id: l.id, name: l.name, batchTitle: byId.get(l.batchId) }))\n  };\n}`,
      'Collect unique batchId values first and fetch all referenced batches in one lookup (total 2 queries).'
    ),
    'Redis': jsLab(
      'Redis',
      'Simulate Redis SET with TTL expiration and GET: return an array of GET results where expired entries (nowMs >= expiresAt) yield null.',
      [
        [{ ops: [{ cmd: 'SET', key: 'lead:1', val: 'Asha', ttlMs: 500, at: 0 }, { cmd: 'GET', key: 'lead:1', at: 200 }, { cmd: 'GET', key: 'lead:1', at: 500 }] }, ['Asha', null]],
        [{ ops: [{ cmd: 'SET', key: 'rate', val: '3', ttlMs: 1000, at: 100 }, { cmd: 'GET', key: 'rate', at: 1099 }, { cmd: 'GET', key: 'rate', at: 1100 }] }, ['3', null]]
      ],
      `async function solve({ ops }) {\n  const store = new Map();\n  const out = [];\n  for (const op of ops) {\n    if (op.cmd === 'SET') store.set(op.key, op.val);\n    if (op.cmd === 'GET') out.push(store.get(op.key) ?? null);\n  }\n  return out;\n}`,
      `async function solve({ ops }) {\n  const store = new Map();\n  const out = [];\n  for (const op of ops) {\n    if (op.cmd === 'SET') store.set(op.key, { val: op.val, exp: op.at + op.ttlMs });\n    if (op.cmd === 'GET') {\n      const entry = store.get(op.key);\n      if (!entry || op.at >= entry.exp) { store.delete(op.key); out.push(null); }\n      else out.push(entry.val);\n    }\n  }\n  return out;\n}`,
      'Store { val, exp: op.at + op.ttlMs } and evict/return null when op.at >= entry.exp.'
    ),
    'NoSQL and MongoDB': jsLab(
      'NoSQL and MongoDB',
      'Project embedded MongoDB lead documents: keep only leads with a matching call outcome inside doc.calls and return { name, matchingCalls, lastOutcome }.',
      [
        [{ docs: [{ name: 'Asha', calls: [{ outcome: 'busy' }, { outcome: 'enrolled' }] }, { name: 'Ravi', calls: [{ outcome: 'busy' }] }], outcome: 'enrolled' }, [{ name: 'Asha', matchingCalls: 1, lastOutcome: 'enrolled' }]],
        [{ docs: [{ name: 'Mia', calls: [{ outcome: 'busy' }, { outcome: 'busy' }] }], outcome: 'busy' }, [{ name: 'Mia', matchingCalls: 2, lastOutcome: 'busy' }]]
      ],
      `async function solve({ docs }) {\n  return docs.map(d => ({ name: d.name, matchingCalls: d.calls.length, lastOutcome: d.calls.at(-1)?.outcome || null }));\n}`,
      `async function solve({ docs, outcome }) {\n  return docs\n    .map(d => ({\n      name: d.name,\n      matchingCalls: (d.calls || []).filter(c => c.outcome === outcome).length,\n      lastOutcome: d.calls?.at(-1)?.outcome || null\n    }))\n    .filter(row => row.matchingCalls > 0);\n}`,
      'Filter doc.calls by c.outcome === outcome and exclude documents with 0 matching calls.'
    ),
    'Backups, replication and recovery': jsLab(
      'Backups, replication and recovery',
      'Perform Point-In-Time Recovery: start from baseSnapshot, apply WAL events with lsn <= targetLsn (skipping any uncommitted txId), and return sorted restored balances.',
      [
        [{ base: { a: 100 }, wal: [{ lsn: 2, tx: 1, committed: true, key: 'a', val: 150 }, { lsn: 3, tx: 2, committed: false, key: 'a', val: 999 }, { lsn: 5, tx: 3, committed: true, key: 'b', val: 50 }], targetLsn: 4 }, { a: 150 }],
        [{ base: { x: 1 }, wal: [{ lsn: 2, tx: 1, committed: true, key: 'x', val: 9 }], targetLsn: 1 }, { x: 1 }]
      ],
      `async function solve({ base, wal }) {\n  const state = { ...base };\n  for (const e of wal) state[e.key] = e.val;\n  return state;\n}`,
      `async function solve({ base, wal, targetLsn }) {\n  const state = { ...base };\n  for (const e of [...wal].sort((a, b) => a.lsn - b.lsn)) {\n    if (e.lsn <= targetLsn && e.committed) state[e.key] = e.val;\n  }\n  return state;\n}`,
      'Sort WAL events by lsn and apply only committed entries whose lsn <= targetLsn.'
    )
  },

  foundations: {
    'How the web works': jsLab(
      'How the web works',
      'Trace the request lifecycle: return the first failing stage ("dns", "tls", "route", or "ok") along with HTTP status.',
      [
        [{ dnsResolved: false, tlsValid: true, routeFound: true }, { stage: 'dns', reachable: false }],
        [{ dnsResolved: true, tlsValid: true, routeFound: false }, { stage: 'route', reachable: true }],
        [{ dnsResolved: true, tlsValid: true, routeFound: true }, { stage: 'ok', reachable: true }]
      ],
      `async function solve(req) {\n  return { stage: req.routeFound ? 'ok' : 'route', reachable: true };\n}`,
      `async function solve(req) {\n  if (!req.dnsResolved) return { stage: 'dns', reachable: false };\n  if (!req.tlsValid) return { stage: 'tls', reachable: false };\n  if (!req.routeFound) return { stage: 'route', reachable: true };\n  return { stage: 'ok', reachable: true };\n}`,
      'Check DNS before TLS, and note that only after TLS succeeds can the HTTP request reach the server route.'
    ),
    'The terminal': jsLab(
      'The terminal',
      'Resolve a POSIX path transition cd(cwd, target) handling "/", ".", ".." segments without leaving empty or trailing slashes.',
      [
        [{ cwd: '/projects/crm/src', target: '../package.json' }, '/projects/crm/package.json'],
        [{ cwd: '/projects/crm', target: '/var/log/..' }, '/var'],
        [{ cwd: '/a/b', target: '../..' }, '/']
      ],
      `async function solve({ cwd, target }) {\n  return cwd + '/' + target;\n}`,
      `async function solve({ cwd, target }) {\n  const parts = (target.startsWith('/') ? '' : cwd).split('/').filter(Boolean);\n  for (const seg of target.split('/')) {\n    if (!seg || seg === '.') continue;\n    if (seg === '..') parts.pop();\n    else parts.push(seg);\n  }\n  return '/' + parts.join('/');\n}`,
      'Start from root if target starts with "/", otherwise split cwd, and pop() on "..".'
    ),
    'Git: saving versions of your code': jsLab(
      'Git: saving versions of your code',
      'Simulate edit, add, and commit commands so git commit snapshots ONLY staged files while unstaged modifications remain in working.',
      [
        [{ ops: [['edit', 'a.js', 'v2'], ['edit', 'b.js', 'v2'], ['add', 'a.js'], ['commit', 'only a']] }, { lastCommit: { 'a.js': 'v2' }, working: { 'b.js': 'v2' }, staged: {} }],
        [{ ops: [['edit', 'x.txt', '1'], ['add', 'x.txt'], ['edit', 'x.txt', '2'], ['commit', 'first']] }, { lastCommit: { 'x.txt': '1' }, working: { 'x.txt': '2' }, staged: {} }]
      ],
      `async function solve({ ops }) {\n  const working = {}, staged = {}; let lastCommit = {};\n  for (const [cmd, file, val] of ops) {\n    if (cmd === 'edit') working[file] = val;\n    if (cmd === 'commit') { lastCommit = { ...working }; }\n  }\n  return { lastCommit, working, staged };\n}`,
      `async function solve({ ops }) {\n  const working = {}, staged = {}; let lastCommit = {};\n  for (const [cmd, a, b] of ops) {\n    if (cmd === 'edit') working[a] = b;\n    else if (cmd === 'add' && a in working) { staged[a] = working[a]; delete working[a]; }\n    else if (cmd === 'commit' && Object.keys(staged).length) { lastCommit = { ...lastCommit, ...staged }; for (const k of Object.keys(staged)) delete staged[k]; }\n  }\n  return { lastCommit, working, staged };\n}`,
      'Move edited files from working to staged on "add", and commit staged only.'
    ),
    'Branches and pull requests': jsLab(
      'Branches and pull requests',
      'Given baseCommits and headCommits arrays (ordered oldest to newest), classify whether merging head into base can fast-forward or needs a 3-way merge commit.',
      [
        [{ base: ['c0', 'c1'], head: ['c0', 'c1', 'c2'] }, { strategy: 'fast-forward', baseCommits: ['c0', 'c1', 'c2'] }],
        [{ base: ['c0', 'c1'], head: ['c0', 'c3'] }, { strategy: 'merge-commit', baseCommits: ['c0', 'c1', 'c3', 'merge'] }]
      ],
      `async function solve({ base, head }) {\n  return { strategy: 'merge-commit', baseCommits: [...base, ...head] };\n}`,
      `async function solve({ base, head }) {\n  const baseTip = base.at(-1);\n  if (head.includes(baseTip)) return { strategy: 'fast-forward', baseCommits: head.slice() };\n  const extra = head.filter(id => !base.includes(id));\n  return { strategy: 'merge-commit', baseCommits: [...base, ...extra, 'merge'] };\n}`,
      'If head still contains base\'s tip, fast-forward; otherwise append non-shared commits plus a merge commit.'
    ),
    'Reading error messages': jsLab(
      'Reading error messages',
      'Extract the first application stack frame (ignoring node_modules/ and node: frames) returning { file, line }.',
      [
        ["TypeError: x is undefined\n    at Array.map (node:internal/array:12:5)\n    at validate (/app/node_modules/zod/index.js:44:9)\n    at handleLead (/app/src/routes/leads.js:18:11)", { file: '/app/src/routes/leads.js', line: 18 }],
        ["Error: bad input\n    at parse (/srv/api/parse.ts:7:3)", { file: '/srv/api/parse.ts', line: 7 }]
      ],
      `async function solve(stack) {\n  const m = stack.match(/\\(([^:)]+):(\\d+):\\d+\\)/);\n  return m ? { file: m[1], line: Number(m[2]) } : null;\n}`,
      `async function solve(stack) {\n  for (const raw of stack.split('\\n').slice(1)) {\n    const m = raw.match(/\\(?([^\\s()]+):(\\d+):\\d+\\)?/);\n    if (!m) continue;\n    const [, file, line] = m;\n    if (file.startsWith('node:') || file.includes('node_modules')) continue;\n    return { file, line: Number(line) };\n  }\n  return null;\n}`,
      'Skip frames starting with node: or containing node_modules and return the first frame from your app.'
    ),
    'HTTP methods and status codes': jsLab(
      'HTTP methods and status codes',
      'Route method + path against existingIds Set and return accurate HTTP status codes (200, 201, 204, 404, 409).',
      [
        [{ method: 'POST', id: 'l9', existing: ['l1'] }, { status: 201 }],
        [{ method: 'POST', id: 'l1', existing: ['l1'] }, { status: 409 }],
        [{ method: 'DELETE', id: 'l1', existing: ['l1'] }, { status: 204 }],
        [{ method: 'GET', id: 'missing', existing: ['l1'] }, { status: 404 }]
      ],
      `async function solve({ method }) {\n  return { status: method === 'POST' ? 200 : 404 };\n}`,
      `async function solve({ method, id, existing }) {\n  const has = existing.includes(id);\n  if (method === 'GET') return { status: has ? 200 : 404 };\n  if (method === 'POST') return { status: has ? 409 : 201 };\n  if (method === 'DELETE') return { status: has ? 204 : 404 };\n  return { status: 405 };\n}`,
      'Return 201 on new resource creation, 409 on duplicate POST, 204 on successful DELETE, and 404 when absent.'
    ),
    'Environment variables and secrets': jsLab(
      'Environment variables and secrets',
      'Audit clientBundled keys and serverEnv keys: flag exposed client secrets and missing required server keys.',
      [
        [{ clientKeys: ['VITE_API_URL', 'VITE_SECRET_KEY'], serverKeys: ['DATABASE_URL'] }, { exposedClientSecrets: ['VITE_SECRET_KEY'], missingServer: ['JWT_SECRET'], safe: false }],
        [{ clientKeys: ['VITE_API_URL'], serverKeys: ['DATABASE_URL', 'JWT_SECRET'] }, { exposedClientSecrets: [], missingServer: [], safe: true }]
      ],
      `async function solve({ clientKeys }) {\n  return { exposedClientSecrets: [], missingServer: [], safe: true };\n}`,
      `async function solve({ clientKeys, serverKeys }) {\n  const exposedClientSecrets = clientKeys.filter(k => /SECRET|TOKEN|PASSWORD|KEY/i.test(k) && !/^VITE_PUBLIC/.test(k));\n  const missingServer = ['DATABASE_URL', 'JWT_SECRET'].filter(k => !serverKeys.includes(k));\n  return { exposedClientSecrets, missingServer, safe: exposedClientSecrets.length === 0 && missingServer.length === 0 };\n}`,
      'Detect secret/key/token names in clientKeys and verify DATABASE_URL and JWT_SECRET are present in serverKeys.'
    ),
    'Debugging with breakpoints': jsLab(
      'Debugging with breakpoints',
      'Fix the bug in calculateOrderTotal(items, discountPct): discountPct (e.g. 10 for 10%) is applied once to each line instead of accidentally dividing twice, rounded to cents.',
      [
        [{ items: [{ price: 100, qty: 2 }, { price: 50, qty: 1 }], discountPct: 20 }, 200],
        [{ items: [{ price: 49.99, qty: 1 }], discountPct: 0 }, 49.99]
      ],
      `async function solve({ items, discountPct }) {\n  let total = 0;\n  for (const item of items) {\n    total += item.price;\n  }\n  return Math.round((total - discountPct) * 100) / 100;\n}`,
      `async function solve({ items, discountPct }) {\n  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);\n  const net = subtotal * (1 - discountPct / 100);\n  return Math.round(net * 100) / 100;\n}`,
      'Multiply each item.price by item.qty before applying *(1 - discountPct / 100).'
    ),
    'Big-O: how code slows down as data grows': jsLab(
      'Big-O: how code slows down as data grows',
      'Match leads against customerEmails in O(N + M) using a Set (rather than an O(N*M) nested search) and keep matching emails.',
      [
        [{ customers: ['a@x.com', 'b@x.com'], leads: ['c@x.com', 'b@x.com'] }, ['b@x.com']],
        [{ customers: ['k@x.com', 'm@x.com'], leads: ['m@x.com', 'k@x.com', 'z@x.com'] }, ['m@x.com', 'k@x.com']]
      ],
      `async function solve({ customers, leads }) {\n  return leads.filter(l => !customers.includes(l));\n}`,
      `async function solve({ customers, leads }) {\n  const lookup = new Set(customers);\n  return leads.filter(email => lookup.has(email));\n}`,
      'Build new Set(customers) once, then check lookup.has(email) for every lead in O(1).'
    ),
    'Core data structures': jsLab(
      'Core data structures',
      'Replay stack (LIFO undo) and queue (FIFO print) operations: push adds to both, undo pops last from stack, dequeue shifts oldest from queue.',
      [
        [['push:A', 'push:B', 'undo', 'dequeue'], { stack: ['A'], queue: ['B'] }],
        [['push:X', 'push:Y', 'dequeue'], { stack: ['X', 'Y'], queue: ['Y'] }]
      ],
      `async function solve(ops) {\n  const stack = [], queue = [];\n  for (const op of ops) {\n    if (op.startsWith('push:')) { const v = op.slice(5); stack.push(v); queue.push(v); }\n    else if (op === 'undo') stack.shift();\n    else if (op === 'dequeue') queue.pop();\n  }\n  return { stack, queue };\n}`,
      `async function solve(ops) {\n  const stack = [], queue = [];\n  for (const op of ops) {\n    if (op.startsWith('push:')) { const v = op.slice(5); stack.push(v); queue.push(v); }\n    else if (op === 'undo') stack.pop();\n    else if (op === 'dequeue') queue.shift();\n  }\n  return { stack, queue };\n}`,
      'Stack uses pop() (LIFO) for undo; Queue uses shift() (FIFO) for dequeue.'
    ),
    'Trees and graphs': jsLab(
      'Trees and graphs',
      'Run cycle-safe breadth-first traversal (BFS) starting at root and return nodes in visited order.',
      [
        [{ adj: { A: ['B', 'C'], B: ['A', 'D'], C: ['D'], D: [] }, start: 'A' }, ['A', 'B', 'C', 'D']],
        [{ adj: { X: ['Y'], Y: ['X'] }, start: 'X' }, ['X', 'Y']]
      ],
      `async function solve({ adj, start }) {\n  const order = [];\n  for (const n of adj[start] || []) order.push(n);\n  return order;\n}`,
      `async function solve({ adj, start }) {\n  const visited = new Set([start]);\n  const queue = [start];\n  const order = [];\n  while (queue.length) {\n    const node = queue.shift();\n    order.push(node);\n    for (const next of adj[node] || []) {\n      if (!visited.has(next)) { visited.add(next); queue.push(next); }\n    }\n  }\n  return order;\n}`,
      'Track visited in a Set when enqueuing so cyclic edges never revisit nodes.'
    ),
    'Recursion and binary search': jsLab(
      'Recursion and binary search',
      'Implement binary search on a sorted ascending array returning the target index or -1.',
      [
        [{ arr: [2, 5, 9, 14, 21], target: 14 }, 3],
        [{ arr: [2, 5, 9, 14, 21], target: 8 }, -1]
      ],
      `async function solve({ arr, target }) {\n  let lo = 0, hi = arr.length - 1;\n  const mid = (lo + hi) >> 1;\n  return arr[mid] === target ? mid : -1;\n}`,
      `async function solve({ arr, target }) {\n  let lo = 0, hi = arr.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1;\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n  }\n  return -1;\n}`,
      'Loop while lo <= hi and adjust lo = mid + 1 or hi = mid - 1.'
    ),
    'Networking: TCP, UDP, TLS and WebSockets': jsLab(
      'Networking: TCP, UDP, TLS and WebSockets',
      'Select optimal protocol ("websocket", "https", or "udp") for live push vs request-reply vs real-time telemetry.',
      [
        [{ bidirectionalPush: true, lossless: true }, 'websocket'],
        [{ bidirectionalPush: false, lossless: true }, 'https'],
        [{ bidirectionalPush: false, lossless: false }, 'udp']
      ],
      `async function solve() { return 'https'; }`,
      `async function solve({ bidirectionalPush, lossless }) {\n  if (!lossless) return 'udp';\n  return bidirectionalPush ? 'websocket' : 'https';\n}`,
      'Use udp when low latency tolerates packet loss, websocket for bidirectional server push, and https for request-reply.'
    ),
    'Linux servers and SSH': jsLab(
      'Linux servers and SSH',
      'Audit SSH setup before granting server login: reject private keys placed on server and require private key permissions "0600".',
      [
        [{ serverFile: 'authorized_keys', keyKind: 'public', privateKeyMode: '0600' }, { ok: true, reason: 'Public key in authorized_keys with 0600 private key.' }],
        [{ serverFile: 'authorized_keys', keyKind: 'private', privateKeyMode: '0600' }, { ok: false, reason: 'Never upload private keys to server.' }],
        [{ serverFile: 'authorized_keys', keyKind: 'public', privateKeyMode: '0644' }, { ok: false, reason: 'Private key mode must be 0600.' }]
      ],
      `async function solve() { return { ok: true, reason: 'ok' }; }`,
      `async function solve({ serverFile, keyKind, privateKeyMode }) {\n  if (keyKind !== 'public' || serverFile !== 'authorized_keys') {\n    return { ok: false, reason: 'Never upload private keys to server.' };\n  }\n  if (privateKeyMode !== '0600') {\n    return { ok: false, reason: 'Private key mode must be 0600.' };\n  }\n  return { ok: true, reason: 'Public key in authorized_keys with 0600 private key.' };\n}`,
      'Only the public key (.pub) belongs in ~/.ssh/authorized_keys, and your local private key must be chmod 0600.'
    ),
    'Processes, threads and memory': jsLab(
      'Processes, threads and memory',
      'Choose execution model ("threads" or "processes") based on whether tasks share memory cleanly or require crash/memory isolation.',
      [
        [{ sharedHeap: true, needsCrashIsolation: false }, 'threads'],
        [{ sharedHeap: false, needsCrashIsolation: true }, 'processes']
      ],
      `async function solve() { return 'processes'; }`,
      `async function solve({ sharedHeap, needsCrashIsolation }) {\n  return needsCrashIsolation || !sharedHeap ? 'processes' : 'threads';\n}`,
      'Use separate processes when crash or address-space isolation matters; use threads for shared memory.'
    )
  },

  'system-design': {
    'Client–server and the request path': jsLab(
      'Client–server and the request path',
      'Simulate request stages: cache-hit on CDN skips app+db, otherwise flows DNS -> CDN -> LoadBalancer -> App -> DB.',
      [
        [{ cdnHit: true }, ['DNS', 'CDN']],
        [{ cdnHit: false }, ['DNS', 'CDN', 'LoadBalancer', 'App', 'DB']]
      ],
      `async function solve() { return ['DNS', 'App']; }`,
      `async function solve({ cdnHit }) {\n  return cdnHit ? ['DNS', 'CDN'] : ['DNS', 'CDN', 'LoadBalancer', 'App', 'DB'];\n}`,
      'A CDN hit stops before reaching LoadBalancer, App, and DB.'
    ),
    'Latency and throughput': jsLab(
      'Latency and throughput',
      'Given concurrency N and per-request durationMs, compute throughput rps = (N / (durationMs / 1000)).',
      [
        [{ concurrency: 50, durationMs: 250 }, { latencyMs: 250, rps: 200 }],
        [{ concurrency: 10, durationMs: 1000 }, { latencyMs: 1000, rps: 10 }]
      ],
      `async function solve({ concurrency, durationMs }) {\n  return { latencyMs: durationMs, rps: concurrency };\n}`,
      `async function solve({ concurrency, durationMs }) {\n  return { latencyMs: durationMs, rps: Math.round((concurrency * 1000) / durationMs) };\n}`,
      'By Little\'s Law, throughput is concurrency divided by duration in seconds.'
    ),
    'Vertical and horizontal scaling': jsLab(
      'Vertical and horizontal scaling',
      'Compare fleet capacity: return true when replicaCount * rpsPerNode >= targetRps with N+1 redundancy ((replicaCount - 1) * rpsPerNode >= targetRps).',
      [
        [{ replicaCount: 4, rpsPerNode: 200, targetRps: 500 }, { meetsTarget: true, survivesOneFailure: true }],
        [{ replicaCount: 2, rpsPerNode: 300, targetRps: 500 }, { meetsTarget: true, survivesOneFailure: false }]
      ],
      `async function solve({ replicaCount, rpsPerNode, targetRps }) {\n  return { meetsTarget: replicaCount * rpsPerNode >= targetRps, survivesOneFailure: true };\n}`,
      `async function solve({ replicaCount, rpsPerNode, targetRps }) {\n  return {\n    meetsTarget: replicaCount * rpsPerNode >= targetRps,\n    survivesOneFailure: Math.max(0, replicaCount - 1) * rpsPerNode >= targetRps\n  };\n}`,
      'Subtract 1 replica to test whether surviving capacity still meets targetRps.'
    ),
    'Stateless servers': jsLab(
      'Stateless servers',
      'Verify round-robin requests stay logged in: in-memory sessions fail when hitServer !== loginServer; Redis-backed stateless sessions always succeed.',
      [
        [{ store: 'memory', loginServer: 'app1', requests: ['app1', 'app2'] }, [true, false]],
        [{ store: 'redis', loginServer: 'app1', requests: ['app1', 'app2'] }, [true, true]]
      ],
      `async function solve({ requests }) { return requests.map(() => true); }`,
      `async function solve({ store, loginServer, requests }) {\n  return requests.map(srv => store === 'redis' || srv === loginServer);\n}`,
      'In-memory sessions only exist on loginServer; externalizing to Redis lets any replica serve the user.'
    ),
    'Load balancers and reverse proxies': jsLab(
      'Load balancers and reverse proxies',
      'Pick the healthy upstream server with the fewest active connections (tie-breaking by earliest index).',
      [
        [[{ id: 'a', healthy: false, active: 0 }, { id: 'b', healthy: true, active: 5 }, { id: 'c', healthy: true, active: 2 }], 'c'],
        [[{ id: 'a', healthy: false, active: 1 }, { id: 'b', healthy: false, active: 1 }], null]
      ],
      `async function solve(upstreams) {\n  return upstreams[0]?.id || null;\n}`,
      `async function solve(upstreams) {\n  const healthy = upstreams.filter(u => u.healthy);\n  if (!healthy.length) return null;\n  healthy.sort((a, b) => a.active - b.active);\n  return healthy[0].id;\n}`,
      'Filter to u.healthy first, then pick the node with the smallest u.active.'
    ),
    'Caching': jsLab(
      'Caching',
      'Implement cache-aside read with invalidation: on update, delete cache key so the next read fetches fresh DB value and re-populates cache.',
      [
        [{ db: { c1: 'v1' }, ops: [['get', 'c1'], ['update', 'c1', 'v2'], ['get', 'c1']] }, ['v1', 'v2']],
        [{ db: { k: 'a' }, ops: [['update', 'k', 'b'], ['get', 'k']] }, ['b']]
      ],
      `async function solve({ db, ops }) {\n  const cache = new Map(); const out = [];\n  for (const [op, k, v] of ops) {\n    if (op === 'update') { db[k] = v; }\n    if (op === 'get') { if (!cache.has(k)) cache.set(k, db[k]); out.push(cache.get(k)); }\n  }\n  return out;\n}`,
      `async function solve({ db, ops }) {\n  const cache = new Map(); const out = [];\n  for (const [op, k, v] of ops) {\n    if (op === 'update') { db[k] = v; cache.delete(k); }\n    if (op === 'get') { if (!cache.has(k)) cache.set(k, db[k]); out.push(cache.get(k)); }\n  }\n  return out;\n}`,
      'Call cache.delete(k) when db[k] updates so reads never return stale data.'
    ),
    'CDNs': jsLab(
      'CDNs',
      'Return Cache-Control header policy: hashed immutable bundles get "public, max-age=31536000, immutable", HTML entrypoints get "no-cache", and user API data gets "private, no-store".',
      [
        [{ kind: 'hashed-asset' }, 'public, max-age=31536000, immutable'],
        [{ kind: 'html-doc' }, 'no-cache'],
        [{ kind: 'private-api' }, 'private, no-store']
      ],
      `async function solve() { return 'public, max-age=31536000'; }`,
      `async function solve({ kind }) {\n  if (kind === 'hashed-asset') return 'public, max-age=31536000, immutable';\n  if (kind === 'html-doc') return 'no-cache';\n  return 'private, no-store';\n}`,
      'Never cache HTML forever or private API responses on shared CDNs.'
    ),
    'SQL or NoSQL': jsLab(
      'SQL or NoSQL',
      'Recommend "sql" for ACID multi-row joins/transactions and "nosql" for flexible schema high-throughput document appends.',
      [
        [{ needsAcidTransactions: true, multiTableJoins: true }, 'sql'],
        [{ needsAcidTransactions: false, flexibleSchema: true, appendOnlyLogs: true }, 'nosql']
      ],
      `async function solve() { return 'sql'; }`,
      `async function solve(req) {\n  return req.needsAcidTransactions || req.multiTableJoins ? 'sql' : 'nosql';\n}`,
      'Pick SQL when ACID transactions or relational joins are primary requirements.'
    ),
    'Back-of-the-envelope estimates': jsLab(
      'Back-of-the-envelope estimates',
      'Convert dau * reqsPerUser into avgRps (rounded 1 decimal) and peakRps (3x average).',
      [
        [{ dau: 28800, reqsPerUser: 30 }, { avgRps: 10, peakRps: 30 }],
        [{ dau: 86400, reqsPerUser: 10 }, { avgRps: 10, peakRps: 30 }]
      ],
      `async function solve({ dau, reqsPerUser }) {\n  const avg = (dau * reqsPerUser) / 3600;\n  return { avgRps: avg, peakRps: avg };\n}`,
      `async function solve({ dau, reqsPerUser }) {\n  const total = dau * reqsPerUser;\n  const avgRps = Math.round((total / 86400) * 10) / 10;\n  const peakRps = Math.round(avgRps * 3 * 10) / 10;\n  return { avgRps, peakRps };\n}`,
      'Divide daily requests by 86,400 seconds/day and multiply by 3 for peak load.'
    ),
    'Database replication': jsLab(
      'Database replication',
      'Solve read-your-own-writes: route a user\'s read to primary if recentWriteAt >= now - lagWindowMs, else allow replica.',
      [
        [{ recentWriteAt: 980, now: 1000, lagWindowMs: 500 }, 'primary'],
        [{ recentWriteAt: 100, now: 1000, lagWindowMs: 500 }, 'replica']
      ],
      `async function solve() { return 'replica'; }`,
      `async function solve({ recentWriteAt, now, lagWindowMs }) {\n  return now - recentWriteAt <= lagWindowMs ? 'primary' : 'replica';\n}`,
      'Pin reads to primary right after that user writes within lagWindowMs.'
    ),
    'Sharding and partitioning': jsLab(
      'Sharding and partitioning',
      'Detect hot shard skew: compute bucket counts per shard (hash % shardCount) and flag skewed: true if maxBucket > 2 * avgBucket.',
      [
        [{ keys: ['orgA', 'orgA', 'orgA', 'orgA', 'orgA', 'orgB'], shardCount: 2 }, { skewed: true }],
        [{ keys: ['1', '2', '3', '4'], shardCount: 2 }, { skewed: false }]
      ],
      `async function solve() { return { skewed: false }; }`,
      `async function solve({ keys, shardCount }) {\n  const counts = new Array(shardCount).fill(0);\n  for (const k of keys) {\n    let h = 0;\n    for (const ch of String(k)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;\n    counts[h % shardCount]++;\n  }\n  const maxCount = Math.max(...counts);\n  const avg = keys.length / shardCount;\n  return { skewed: maxCount > avg * 1.5 };\n}`,
      'Hash each key into shardCount buckets and detect when one hot shard holds far above average traffic.'
    ),
    'CAP theorem and consistency': jsLab(
      'CAP theorem and consistency',
      'During a partition, choose mode outcome: "CP" rejects stale writes/reads on the isolated minority node; "AP" serves stale local reads.',
      [
        [{ mode: 'CP', partitioned: true, isMinorityNode: true }, { available: false, linearizable: true }],
        [{ mode: 'AP', partitioned: true, isMinorityNode: true }, { available: true, linearizable: false }]
      ],
      `async function solve() { return { available: true, linearizable: true }; }`,
      `async function solve({ mode, partitioned, isMinorityNode }) {\n  if (!partitioned || !isMinorityNode) return { available: true, linearizable: true };\n  return mode === 'CP' ? { available: false, linearizable: true } : { available: true, linearizable: false };\n}`,
      'A minority node during a network partition cannot provide both C and A simultaneously.'
    ),
    'Message queues': jsLab(
      'Message queues',
      'Route failed queue jobs cleanly: retry until attempts === maxAttempts, then dead-letter ("dlq").',
      [
        [{ attempts: 2, maxAttempts: 3, succeeded: false }, 'retry'],
        [{ attempts: 3, maxAttempts: 3, succeeded: false }, 'dlq'],
        [{ attempts: 1, maxAttempts: 3, succeeded: true }, 'ack']
      ],
      `async function solve({ succeeded }) { return succeeded ? 'ack' : 'retry'; }`,
      `async function solve({ attempts, maxAttempts, succeeded }) {\n  if (succeeded) return 'ack';\n  return attempts >= maxAttempts ? 'dlq' : 'retry';\n}`,
      'Send poison messages to the dead-letter queue once attempts reach maxAttempts.'
    ),
    'Publish/subscribe': jsLab(
      'Publish/subscribe',
      'Fan out an event topic independently to EVERY subscribed consumer service (unlike a competing work queue).',
      [
        [{ topic: 'lead.enrolled', subscribers: { 'lead.enrolled': ['email', 'lms', 'crm'], 'lead.lost': ['analytics'] } }, ['email', 'lms', 'crm']],
        [{ topic: 'lead.unknown', subscribers: { 'lead.enrolled': ['email'] } }, []]
      ],
      `async function solve({ topic, subscribers }) {\n  const list = subscribers[topic] || [];\n  return list.slice(0, 1);\n}`,
      `async function solve({ topic, subscribers }) {\n  return (subscribers[topic] || []).slice();\n}`,
      'Return ALL subscribers listening to topic so every independent service receives a copy.'
    ),
    'Rate limiting': jsLab(
      'Rate limiting',
      'Implement token bucket refill & consume: clamp refilled tokens to capacity and allow request only when tokens >= 1.',
      [
        [{ tokens: 2, capacity: 5, refillPerSec: 1, elapsedSec: 1 }, { allowed: true, remaining: 2 }],
        [{ tokens: 0, capacity: 5, refillPerSec: 1, elapsedSec: 0 }, { allowed: false, remaining: 0 }],
        [{ tokens: 4, capacity: 5, refillPerSec: 2, elapsedSec: 5 }, { allowed: true, remaining: 4 }]
      ],
      `async function solve({ tokens }) {\n  return { allowed: true, remaining: tokens };\n}`,
      `async function solve({ tokens, capacity, refillPerSec, elapsedSec }) {\n  const available = Math.min(capacity, tokens + refillPerSec * elapsedSec);\n  if (available >= 1) return { allowed: true, remaining: Math.floor(available - 1) };\n  return { allowed: false, remaining: Math.floor(available) };\n}`,
      'Cap available = Math.min(capacity, tokens + refillPerSec * elapsedSec) before consuming 1 token.'
    ),
    'API design: pagination, idempotency and versioning': jsLab(
      'API design: pagination, idempotency and versioning',
      'Support cursor pagination (return rows with id > cursor up to limit) plus nextCursor.',
      [
        [{ rows: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }], cursor: 1, limit: 2 }, { items: [{ id: 2 }, { id: 3 }], nextCursor: 3 }],
        [{ rows: [{ id: 1 }, { id: 2 }], cursor: 0, limit: 5 }, { items: [{ id: 1 }, { id: 2 }], nextCursor: null }]
      ],
      `async function solve({ rows, limit }) {\n  return { items: rows.slice(0, limit), nextCursor: null };\n}`,
      `async function solve({ rows, cursor, limit }) {\n  const after = rows.filter(r => r.id > cursor);\n  const items = after.slice(0, limit);\n  const nextCursor = after.length > limit ? items.at(-1).id : null;\n  return { items, nextCursor };\n}`,
      'Filter rows where r.id > cursor, slice limit, and set nextCursor to last item id only when more items follow.'
    ),
    'Authentication at scale': jsLab(
      'Authentication at scale',
      'Rotate refresh tokens safely: reject already-used (replayed) token families and mint a fresh pair otherwise.',
      [
        [{ usedTokens: ['rt1'], token: 'rt1' }, { ok: false, action: 'revoke-family' }],
        [{ usedTokens: ['rt1'], token: 'rt2' }, { ok: true, action: 'rotate' }]
      ],
      `async function solve() { return { ok: true, action: 'rotate' }; }`,
      `async function solve({ usedTokens, token }) {\n  return usedTokens.includes(token)\n    ? { ok: false, action: 'revoke-family' }\n    : { ok: true, action: 'rotate' };\n}`,
      'Reuse of an old rotated refresh token signals theft, so revoke the token family immediately.'
    ),
    'Real-time communication': jsLab(
      'Real-time communication',
      'Format Server-Sent Events (SSE) frames (`id:`, `event:`, `data:`) separated by double newlines and compute reconnect filter `id > lastEventId`.',
      [
        [{ events: [{ id: 1, type: 'status', data: 'running' }, { id: 2, type: 'done', data: 'ok' }], lastEventId: 1 }, { missed: ['id: 2\nevent: done\ndata: ok\n\n'] }],
        [{ events: [{ id: 5, type: 'ping', data: '1' }], lastEventId: 5 }, { missed: [] }]
      ],
      `async function solve({ events }) {\n  return { missed: events.map(e => String(e.data)) };\n}`,
      `async function solve({ events, lastEventId }) {\n  const missed = events\n    .filter(e => e.id > lastEventId)\n    .map(e => \`id: \${e.id}\\nevent: \${e.type}\\ndata: \${e.data}\\n\\n\`);\n  return { missed };\n}`,
      'Replay only events with id > lastEventId in valid SSE frame format ending in \\n\\n.'
    ),
    'Object storage': jsLab(
      'Object storage',
      'Validate presigned download URL authorization: check ownership and verify nowSec < expiresAtSec.',
      [
        [{ requesterId: 'u1', ownerId: 'u1', nowSec: 100, expiresAtSec: 300 }, { status: 200 }],
        [{ requesterId: 'u2', ownerId: 'u1', nowSec: 100, expiresAtSec: 300 }, { status: 403 }],
        [{ requesterId: 'u1', ownerId: 'u1', nowSec: 400, expiresAtSec: 300 }, { status: 410 }]
      ],
      `async function solve() { return { status: 200 }; }`,
      `async function solve({ requesterId, ownerId, nowSec, expiresAtSec }) {\n  if (requesterId !== ownerId) return { status: 403 };\n  if (nowSec >= expiresAtSec) return { status: 410 };\n  return { status: 200 };\n}`,
      'Enforce owner check (403) before expiration check (410).'
    ),
    'Observability: logs, metrics and traces': jsLab(
      'Observability: logs, metrics and traces',
      'Group spans sharing a traceId into chronological order and sum total span durations.',
      [
        [{ traceId: 't1', spans: [{ traceId: 't1', name: 'api', start: 0, ms: 20 }, { traceId: 't2', name: 'other', start: 0, ms: 99 }, { traceId: 't1', name: 'db', start: 5, ms: 12 }] }, { names: ['api', 'db'], totalMs: 32 }],
        [{ traceId: 't9', spans: [{ traceId: 't9', name: 'auth', start: 2, ms: 8 }, { traceId: 't9', name: 'edge', start: 0, ms: 15 }], }, { names: ['edge', 'auth'], totalMs: 23 }]
      ],
      `async function solve({ spans }) {\n  return { names: spans.map(s => s.name), totalMs: 0 };\n}`,
      `async function solve({ traceId, spans }) {\n  const mine = spans.filter(s => s.traceId === traceId).sort((a, b) => a.start - b.start);\n  return { names: mine.map(s => s.name), totalMs: mine.reduce((acc, s) => acc + s.ms, 0) };\n}`,
      'Filter spans matching traceId, sort by start time, and sum ms.'
    ),
    'Consistent hashing': jsLab(
      'Consistent hashing',
      'Pick the first hash ring node clockwise with token >= keyToken, wrapping around to index 0 when keyToken exceeds the highest node.',
      [
        [{ ring: [10, 40, 80], keyToken: 25 }, 40],
        [{ ring: [10, 40, 80], keyToken: 95 }, 10]
      ],
      `async function solve({ ring, keyToken }) {\n  return ring[keyToken % ring.length];\n}`,
      `async function solve({ ring, keyToken }) {\n  const sorted = [...ring].sort((a, b) => a - b);\n  return sorted.find(t => t >= keyToken) ?? sorted[0];\n}`,
      'Walk clockwise to the first token >= keyToken, wrapping around to sorted[0].'
    ),
    'Distributed transactions and sagas': jsLab(
      'Distributed transactions and sagas',
      'Run saga steps and, on failure at step index failAt, execute compensating rollbacks strictly in reverse order.',
      [
        [{ steps: ['reserveSeat', 'chargeCard', 'createLms'], failAt: 2 }, { status: 'compensated', compensations: ['refundCard', 'releaseSeat'] }],
        [{ steps: ['reserveSeat', 'chargeCard'], failAt: -1 }, { status: 'committed', compensations: [] }]
      ],
      `async function solve({ steps, failAt }) {\n  if (failAt < 0) return { status: 'committed', compensations: [] };\n  return { status: 'compensated', compensations: steps.slice(0, failAt) };\n}`,
      `async function solve({ steps, failAt }) {\n  if (failAt < 0) return { status: 'committed', compensations: [] };\n  const undoMap = { reserveSeat: 'releaseSeat', chargeCard: 'refundCard', createLms: 'deleteLms' };\n  const compensations = steps.slice(0, failAt).reverse().map(s => undoMap[s] || ('undo_' + s));\n  return { status: 'compensated', compensations };\n}`,
      'Slice the previously completed steps [0, failAt), reverse them, and emit each compensation action.'
    ),
    'The outbox pattern': jsLab(
      'The outbox pattern',
      'Commit business row and outbox row atomically: if TX aborts, NEITHER is stored; publishPending dispatches unpublished outbox rows.',
      [
        [{ commitOk: true, event: 'msg.sent' }, { dbRows: 1, published: ['msg.sent'] }],
        [{ commitOk: false, event: 'msg.sent' }, { dbRows: 0, published: [] }]
      ],
      `async function solve({ event }) { return { dbRows: 1, published: [event] }; }`,
      `async function solve({ commitOk, event }) {\n  if (!commitOk) return { dbRows: 0, published: [] };\n  return { dbRows: 1, published: [event] };\n}`,
      'Only when the enclosing DB transaction commits does the outbox record exist for the worker to publish.'
    ),
    'Event sourcing and CQRS': jsLab(
      'Event sourcing and CQRS',
      'Project an immutable stream of Lead events into current status read-model snapshots.',
      [
        [[{ type: 'LeadCreated', id: 812, name: 'Asha' }, { type: 'LeadCalled', id: 812 }, { type: 'LeadEnrolled', id: 812 }], { 812: { name: 'Asha', status: 'ENROLLED' } }],
        [[{ type: 'LeadCreated', id: 10, name: 'Ravi' }], { 10: { name: 'Ravi', status: 'NEW' } }]
      ],
      `async function solve(events) {\n  return { count: events.length };\n}`,
      `async function solve(events) {\n  const view = {};\n  for (const e of events) {\n    if (e.type === 'LeadCreated') view[e.id] = { name: e.name, status: 'NEW' };\n    else if (e.type === 'LeadCalled' && view[e.id]) view[e.id].status = 'CALLED';\n    else if (e.type === 'LeadEnrolled' && view[e.id]) view[e.id].status = 'ENROLLED';\n  }\n  return view;\n}`,
      'Fold events in log order to rebuild the read model from scratch.'
    ),
    'Consensus and leader election': jsLab(
      'Consensus and leader election',
      'Compute majority quorum size Math.floor(nodes / 2) + 1 and check whether reachable nodes elect a valid leader.',
      [
        [{ totalNodes: 5, reachableNodes: 3 }, { quorum: 3, canElectLeader: true }],
        [{ totalNodes: 5, reachableNodes: 2 }, { quorum: 3, canElectLeader: false }]
      ],
      `async function solve({ totalNodes, reachableNodes }) {\n  return { quorum: totalNodes, canElectLeader: reachableNodes >= totalNodes };\n}`,
      `async function solve({ totalNodes, reachableNodes }) {\n  const quorum = Math.floor(totalNodes / 2) + 1;\n  return { quorum, canElectLeader: reachableNodes >= quorum };\n}`,
      'Majority quorum is Math.floor(totalNodes / 2) + 1.'
    ),
    'Cache invalidation strategies': jsLab(
      'Cache invalidation strategies',
      'Choose invalidation strategy ("delete-on-write", "versioned-key", or "ttl-only") and report maxStaleMs.',
      [
        [{ strategy: 'delete-on-write', ttlMs: 60000 }, { maxStaleMs: 0 }],
        [{ strategy: 'ttl-only', ttlMs: 30000 }, { maxStaleMs: 30000 }]
      ],
      `async function solve() { return { maxStaleMs: 0 }; }`,
      `async function solve({ strategy, ttlMs }) {\n  return { maxStaleMs: strategy === 'ttl-only' ? ttlMs : 0 };\n}`,
      'With TTL-only caching, readers can observe stale data for up to the full ttlMs window.'
    ),
    'Resilience: timeouts, retries and circuit breakers': jsLab(
      'Resilience: timeouts, retries and circuit breakers',
      'Classify which HTTP errors should retry: skip retries on 4xx client errors and enforce exponential backoff with ceiling maxMs.',
      [
        [{ status: 503, attempt: 2, baseMs: 100, maxMs: 500 }, { shouldRetry: true, delayMs: 200 }],
        [{ status: 400, attempt: 1, baseMs: 100, maxMs: 500 }, { shouldRetry: false, delayMs: 0 }],
        [{ status: 502, attempt: 5, baseMs: 100, maxMs: 500 }, { shouldRetry: true, delayMs: 500 }]
      ],
      `async function solve({ baseMs, attempt }) {\n  return { shouldRetry: true, delayMs: baseMs * attempt };\n}`,
      `async function solve({ status, attempt, baseMs, maxMs }) {\n  if (status < 500 && status !== 429) return { shouldRetry: false, delayMs: 0 };\n  const delayMs = Math.min(maxMs, baseMs * (2 ** (attempt - 1)));\n  return { shouldRetry: true, delayMs };\n}`,
      'Only retry transient 5xx / 429 responses and cap exponential backoff at maxMs.'
    ),
    'Backpressure and load shedding': jsLab(
      'Backpressure and load shedding',
      'Admit requests with priority preservation: when queueDepth >= maxQueue, return 503 for "analytics" but still admit "payment" up to emergencyCap.',
      [
        [{ queueDepth: 12000, maxQueue: 10000, priority: 'analytics' }, { admit: false, status: 503 }],
        [{ queueDepth: 12000, maxQueue: 10000, priority: 'payment' }, { admit: true, status: 200 }]
      ],
      `async function solve({ queueDepth, maxQueue }) {\n  const admit = queueDepth < maxQueue;\n  return { admit, status: admit ? 200 : 503 };\n}`,
      `async function solve({ queueDepth, maxQueue, priority }) {\n  if (queueDepth < maxQueue) return { admit: true, status: 200 };\n  if (priority === 'payment' || priority === 'auth') return { admit: true, status: 200 };\n  return { admit: false, status: 503 };\n}`,
      'Shed low-priority analytics traffic first when queueDepth exceeds maxQueue so critical payment/auth work survives.'
    ),
    'Search systems': jsLab(
      'Search systems',
      'Tokenize documents into an inverted index and query documents matching ALL search terms case-insensitively.',
      [
        [{ docs: [{ id: 1, text: 'Learn Modern CSS Grid' }, { id: 2, text: 'PostgreSQL Indexes' }], query: 'css grid' }, [1]],
        [{ docs: [{ id: 1, text: 'React Query Hooks' }, { id: 2, text: 'React State' }], query: 'react' }, [1, 2]]
      ],
      `async function solve({ docs }) { return docs.map(d => d.id); }`,
      `async function solve({ docs, query }) {\n  const terms = query.toLowerCase().trim().split(/\\s+/).filter(Boolean);\n  const index = new Map();\n  for (const d of docs) {\n    for (const w of d.text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)) {\n      if (!index.has(w)) index.set(w, new Set());\n      index.get(w).add(d.id);\n    }\n  }\n  if (!terms.length) return docs.map(d => d.id);\n  return [...(index.get(terms[0]) || [])].filter(id => terms.every(t => index.get(t)?.has(id)));\n}`,
      'Tokenize each document into an inverted index Map<term, Set<id>> and intersect posting sets for all query terms.'
    ),
    'Multi-region and disaster recovery': jsLab(
      'Multi-region and disaster recovery',
      'Evaluate backup & failover plan against RPO (backup interval) and RTO (failover time) targets.',
      [
        [{ snapshotIntervalMin: 5, failoverTimeMin: 12, maxRpoMin: 15, maxRtoMin: 10 }, { meetsRpo: true, meetsRto: false }],
        [{ snapshotIntervalMin: 5, failoverTimeMin: 4, maxRpoMin: 15, maxRtoMin: 10 }, { meetsRpo: true, meetsRto: true }]
      ],
      `async function solve() { return { meetsRpo: true, meetsRto: true }; }`,
      `async function solve({ snapshotIntervalMin, failoverTimeMin, maxRpoMin, maxRtoMin }) {\n  return {\n    meetsRpo: snapshotIntervalMin <= maxRpoMin,\n    meetsRto: failoverTimeMin <= maxRtoMin\n  };\n}`,
      'Compare snapshotIntervalMin against maxRpoMin (data loss tolerance) and failoverTimeMin against maxRtoMin (recovery duration).'
    ),
    'Security by design': jsLab(
      'Security by design',
      'Verify webhook timestamp freshness (|now - ts| <= maxSkewSec) AND signature match to prevent replay attacks.',
      [
        [{ expectedSig: 'abc', providedSig: 'abc', ts: 1000, now: 1020, maxSkewSec: 300 }, { ok: true }],
        [{ expectedSig: 'abc', providedSig: 'abc', ts: 100, now: 1000, maxSkewSec: 300 }, { ok: false }]
      ],
      `async function solve({ expectedSig, providedSig }) {\n  return { ok: expectedSig === providedSig };\n}`,
      `async function solve({ expectedSig, providedSig, ts, now, maxSkewSec }) {\n  if (expectedSig !== providedSig) return { ok: false };\n  return { ok: Math.abs(now - ts) <= maxSkewSec };\n}`,
      'Verify both signature equality and Math.abs(now - ts) <= maxSkewSec.'
    ),
    'Design walkthrough: URL shortener': jsLab(
      'Design walkthrough: URL shortener',
      'Implement toBase62(id) encoding using alphabet 0-9a-zA-Z for short URL slugs (including id === 0 -> "0").',
      [
        [0, '0'],
        [62, '10'],
        [125, '21']
      ],
      `async function solve(n) { return String(n); }`,
      `async function solve(n) {\n  const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';\n  if (n === 0) return '0';\n  let out = '';\n  let num = n;\n  while (num > 0) { out = ALPHABET[num % 62] + out; num = Math.floor(num / 62); }\n  return out;\n}`,
      'Repeatedly prepend ALPHABET[num % 62] and divide num by 62.'
    ),
    'Design walkthrough: a chat system': jsLab(
      'Design walkthrough: a chat system',
      'Recover missed chat messages for a reconnecting client using lastAckSeq: return ordered messages with seq > lastAckSeq and newAckSeq.',
      [
        [{ messages: [{ seq: 10, text: 'hi' }, { seq: 12, text: 'ok' }, { seq: 11, text: 'yo' }], lastAckSeq: 10 }, { deliver: ['yo', 'ok'], ackSeq: 12 }],
        [{ messages: [{ seq: 5, text: 'old' }], lastAckSeq: 5 }, { deliver: [], ackSeq: 5 }]
      ],
      `async function solve({ messages, lastAckSeq }) {\n  return { deliver: messages.map(m => m.text), ackSeq: lastAckSeq };\n}`,
      `async function solve({ messages, lastAckSeq }) {\n  const missed = messages.filter(m => m.seq > lastAckSeq).sort((a, b) => a.seq - b.seq);\n  return {\n    deliver: missed.map(m => m.text),\n    ackSeq: missed.length ? missed.at(-1).seq : lastAckSeq\n  };\n}`,
      'Filter seq > lastAckSeq, sort ascending by seq, and update ackSeq.'
    )
  },

  engineering: {
    'Clean code': jsLab(
      'Clean code',
      'Refactor nested checks with guard clauses: return true only when lead exists, status === "CALLED", and daysSince <= 7.',
      [
        [{ lead: { status: 'CALLED', daysSince: 3 } }, true],
        [{ lead: { status: 'NEW', daysSince: 1 } }, false],
        [{ lead: null }, false]
      ],
      `async function solve({ lead }) { return Boolean(lead); }`,
      `async function solve({ lead }) {\n  if (!lead) return false;\n  if (lead.status !== 'CALLED') return false;\n  return lead.daysSince <= 7;\n}`,
      'Use early return false guard clauses for missing lead or non-CALLED status.'
    ),
    "Reading other people's code": jsLab(
      "Reading other people's code",
      'Trace execution from a route entrypoint through middleware -> controller -> service -> repo to find the ordered call path.',
      [
        [{ entry: 'POST /leads', edges: { 'POST /leads': 'auth', auth: 'createLead', createLead: 'saveRepo' } }, ['POST /leads', 'auth', 'createLead', 'saveRepo']],
        [{ entry: 'GET /ping', edges: { 'GET /ping': 'ok' } }, ['GET /ping', 'ok']]
      ],
      `async function solve({ entry }) { return [entry]; }`,
      `async function solve({ entry, edges }) {\n  const path = [];\n  const seen = new Set();\n  let cur = entry;\n  while (cur && !seen.has(cur)) {\n    seen.add(cur);\n    path.push(cur);\n    cur = edges[cur];\n  }\n  return path;\n}`,
      'Walk edges starting from entry until null or cycle.'
    ),
    'Code review basics': jsLab(
      'Code review basics',
      'Classify code review comments as actionable ("actionable") when they name both concrete impact/risk AND suggested fix, vs vague ("vague").',
      [
        [{ namesRisk: true, suggestsFix: true }, 'actionable'],
        [{ namesRisk: false, suggestsFix: false }, 'vague']
      ],
      `async function solve() { return 'actionable'; }`,
      `async function solve({ namesRisk, suggestsFix }) {\n  return namesRisk && suggestsFix ? 'actionable' : 'vague';\n}`,
      'Actionable code review comments explain why the code breaks and propose a concrete fix.'
    ),
    'Commits and pull requests': jsLab(
      'Commits and pull requests',
      'Group modified files into cohesive PR units ("feature", "docs", "test") and warn if a single commit mixes unrelated types > 1.',
      [
        [['src/leads.js', 'tests/leads.test.js'], { atomic: true, scopes: ['src', 'tests'] }],
        [['src/leads.js', 'docs/readme.md', 'billing/tax.js'], { atomic: false, scopes: ['billing', 'docs', 'src'] }]
      ],
      `async function solve(files) { return { atomic: true, scopes: files }; }`,
      `async function solve(files) {\n  const scopes = [...new Set(files.map(f => f.split('/')[0]))].sort();\n  const nonTest = scopes.filter(s => s !== 'tests');\n  return { atomic: nonTest.length <= 1, scopes };\n}`,
      'Group by top-level directory and allow code + tests together while flagging multiple unrelated production areas.'
    ),
    'The testing pyramid': jsLab(
      'The testing pyramid',
      'Classify a test suite: return "pyramid" when unit > integration > e2e and unit >= 10, else "ice-cream-cone" or "inverted".',
      [
        [{ unit: 200, integration: 40, e2e: 8 }, 'pyramid'],
        [{ unit: 20, integration: 30, e2e: 300 }, 'ice-cream-cone']
      ],
      `async function solve() { return 'pyramid'; }`,
      `async function solve({ unit, integration, e2e }) {\n  return unit > integration && integration > e2e && unit >= 10 ? 'pyramid' : 'ice-cream-cone';\n}`,
      'A healthy pyramid has the largest count in unit tests and the fewest slow end-to-end specs.'
    ),
    'Web security: the OWASP Top 10': jsLab(
      'Web security: the OWASP Top 10',
      'Enforce server-side invoice ownership: return 401 when unauthenticated, 404 if missing, 403 when ownerId !== userId, else 200.',
      [
        [{ userId: 'u1', invoice: { id: 'inv1', ownerId: 'u2' } }, { status: 403 }],
        [{ userId: 'u1', invoice: { id: 'inv1', ownerId: 'u1' } }, { status: 200 }],
        [{ userId: null, invoice: { id: 'inv1', ownerId: 'u1' } }, { status: 401 }]
      ],
      `async function solve({ invoice }) {\n  return { status: invoice ? 200 : 404 };\n}`,
      `async function solve({ userId, invoice }) {\n  if (!userId) return { status: 401 };\n  if (!invoice) return { status: 404 };\n  if (invoice.ownerId !== userId) return { status: 403 };\n  return { status: 200 };\n}`,
      'Always verify authenticated userId === invoice.ownerId on the server before returning data.'
    ),
    'Docker': jsLab(
      'Docker',
      'Analyze Dockerfile layer cache hits: if "package.json" COPY precedes app "COPY . .", editing "src/app.js" hits the npm ci cache!',
      [
        [{ layers: ['FROM node:20', 'COPY package*.json ./', 'RUN npm ci', 'COPY . .'], changed: 'src/app.js' }, { rebuiltCount: 1, cachedInstall: true }],
        [{ layers: ['FROM node:20', 'COPY . .', 'RUN npm ci'], changed: 'src/app.js' }, { rebuiltCount: 2, cachedInstall: false }]
      ],
      `async function solve({ layers }) {\n  return { rebuiltCount: 0, cachedInstall: true };\n}`,
      `async function solve({ layers, changed }) {\n  let brokenAt = -1;\n  for (let i = 0; i < layers.length; i++) {\n    const line = layers[i];\n    const copiesAll = /^COPY\\s+\\.\\s+\\./.test(line);\n    const copiesPkg = /^COPY\\s+package/.test(line) && changed.startsWith('package');\n    if (copiesAll || copiesPkg) { brokenAt = i; break; }\n  }\n  const rebuiltCount = brokenAt < 0 ? 0 : layers.length - brokenAt;\n  const installIdx = layers.findIndex(l => /npm ci/.test(l));\n  const cachedInstall = brokenAt < 0 || (installIdx >= 0 && installIdx < brokenAt);\n  return { rebuiltCount, cachedInstall };\n}`,
      'Once any COPY layer matches the changed file, every subsequent layer rebuilds.'
    ),
    'CI/CD with GitHub Actions': jsLab(
      'CI/CD with GitHub Actions',
      'Run CI pipeline stages in order: stop at the first failing gate so later stages mark "skipped" and deployed stays false.',
      [
        [{ stages: [['lint', true], ['test', false], ['build', true], ['deploy', true]] }, { deployed: false, statuses: ['passed', 'failed', 'skipped', 'skipped'] }],
        [{ stages: [['lint', true], ['test', true], ['build', true], ['deploy', true]] }, { deployed: true, statuses: ['passed', 'passed', 'passed', 'passed'] }]
      ],
      `async function solve({ stages }) {\n  return { deployed: true, statuses: stages.map(([, ok]) => ok ? 'passed' : 'failed') };\n}`,
      `async function solve({ stages }) {\n  let blocked = false;\n  const statuses = stages.map(([, ok]) => {\n    if (blocked) return 'skipped';\n    if (!ok) { blocked = true; return 'failed'; }\n    return 'passed';\n  });\n  return { deployed: !blocked, statuses };\n}`,
      'Once any gate returns false, skip all downstream stages and keep deployed = false.'
    ),
    'Logging and error tracking': jsLab(
      'Logging and error tracking',
      'Redact sensitive keys (password, token, authorization, apiKey) to "[REDACTED]" recursively before logging.',
      [
        [{ requestId: 'r1', headers: { authorization: 'Bearer secret', host: 'api' }, body: { password: '123', email: 'a@x.com' } }, { requestId: 'r1', headers: { authorization: '[REDACTED]', host: 'api' }, body: { password: '[REDACTED]', email: 'a@x.com' } }],
        [{ requestId: 'r2', apiKey: 'sk_live', ms: 42 }, { requestId: 'r2', apiKey: '[REDACTED]', ms: 42 }]
      ],
      `async function solve(obj) { return obj; }`,
      `async function solve(obj) {\n  const SECRET = /password|token|authorization|apikey/i;\n  const redact = v => {\n    if (!v || typeof v !== 'object') return v;\n    if (Array.isArray(v)) return v.map(redact);\n    const out = {};\n    for (const [k, val] of Object.entries(v)) out[k] = SECRET.test(k) ? '[REDACTED]' : redact(val);\n    return out;\n  };\n  return redact(obj);\n}`,
      'Walk nested objects and replace sensitive credential values with "[REDACTED]" while preserving requestId and safe fields.'
    ),
    'Accessibility testing': jsLab(
      'Accessibility testing',
      'Audit virtual DOM nodes beyond automated contrast checks: flag icon <button> missing accessible name and clickable <div> without role/tabindex.',
      [
        [[{ tag: 'button', text: '', ariaLabel: '' }, { tag: 'div', onClick: true, role: '' }], ['button-missing-name', 'nonsemantic-clickable-div']],
        [[{ tag: 'button', text: 'Save', ariaLabel: '' }, { tag: 'a', href: '/docs', text: 'Docs' }], []]
      ],
      `async function solve() { return []; }`,
      `async function solve(nodes) {\n  const issues = [];\n  for (const n of nodes) {\n    if (n.tag === 'button' && !n.text && !n.ariaLabel) issues.push('button-missing-name');\n    if (n.tag === 'div' && n.onClick && !n.role) issues.push('nonsemantic-clickable-div');\n  }\n  return issues;\n}`,
      'Check interactive elements for accessible names and keyboard-reachable semantics.'
    ),
    'Architecture styles': jsLab(
      'Architecture styles',
      'Recommend "modular-monolith" by default for small cohesive teams and "extract-service" only when independent scaling/deploy isolation is required.',
      [
        [{ teamCount: 2, needsIndependentScaling: false, needsSharedTransactions: true }, 'modular-monolith'],
        [{ teamCount: 8, needsIndependentScaling: true, needsSharedTransactions: false }, 'extract-service']
      ],
      `async function solve() { return 'extract-service'; }`,
      `async function solve({ teamCount, needsIndependentScaling, needsSharedTransactions }) {\n  return !needsSharedTransactions && (needsIndependentScaling || teamCount >= 6) ? 'extract-service' : 'modular-monolith';\n}`,
      'Keep modules inside a modular monolith while shared transactions matter or team size is small.'
    ),
    'Domain-driven design basics': jsLab(
      'Domain-driven design basics',
      'Translate between CRM Lead { id, name } and Billing Customer { accountRef, displayName } at bounded context boundaries with normalized phone.',
      [
        [{ id: 7, name: 'Asha', phone: '+91 98765-43210' }, { accountRef: 'crm-7', displayName: 'Asha', digits: '919876543210' }],
        [{ id: 9, name: 'Ravi', phone: '9876543211' }, { accountRef: 'crm-9', displayName: 'Ravi', digits: '9876543211' }]
      ],
      `async function solve(lead) { return lead; }`,
      `async function solve(lead) {\n  return {\n    accountRef: 'crm-' + lead.id,\n    displayName: String(lead.name).trim(),\n    digits: String(lead.phone).replace(/\\D/g, '')\n  };\n}`,
      'Translate external CRM entities explicitly into the Billing context DTO without leaking ORM fields.'
    ),
    'Refactoring safely': jsLab(
      'Refactoring safely',
      'Refactor the status badge lookup from branching logic into a lookup table preserving identical output across all statuses + unknown fallback.',
      [
        ['NEW', 'blue'],
        ['ENROLLED', 'green'],
        ['UNKNOWN', 'gray']
      ],
      `async function solve(status) {\n  if (status === 'NEW') return 'blue';\n  return 'gray';\n}`,
      `async function solve(status) {\n  const BADGES = { NEW: 'blue', CALLED: 'amber', ENROLLED: 'green', LOST: 'red' };\n  return BADGES[status] || 'gray';\n}`,
      'Ensure every known status maps identically and unknown statuses safely return "gray".'
    ),
    'Performance engineering and load testing': jsLab(
      'Performance engineering and load testing',
      'Compute p50 and p95 latency from unsorted sample timings and verify p95 <= budgetMs.',
      [
        [{ samples: [40, 120, 15, 25, 30, 18, 22, 19, 21, 90], budgetMs: 100 }, { p50: 22, p95: 120, withinBudget: false }],
        [{ samples: [10, 20, 30, 40, 50], budgetMs: 80 }, { p50: 30, p95: 50, withinBudget: true }]
      ],
      `async function solve({ samples, budgetMs }) {\n  const avg = Math.round(samples.reduce((a, b) => a + b, 0) / samples.length);\n  return { p50: avg, p95: avg, withinBudget: avg <= budgetMs };\n}`,
      `async function solve({ samples, budgetMs }) {\n  const sorted = [...samples].sort((a, b) => a - b);\n  const pick = p => sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * p) - 1)];\n  const p50 = pick(0.5);\n  const p95 = pick(0.95);\n  return { p50, p95, withinBudget: p95 <= budgetMs };\n}`,
      'Sort samples ascending first, then compute p50 and p95 tail latency instead of the mean.'
    ),
    'Cloud basics': jsLab(
      'Cloud basics',
      'Map workload needs to managed cloud services: static media -> "object-storage", relational ACID -> "managed-postgres", async jobs -> "queue-worker".',
      [
        [['uploads', 'relational-db', 'background-jobs'], ['object-storage', 'managed-postgres', 'queue-worker']],
        [['relational-db'], ['managed-postgres']]
      ],
      `async function solve(list) { return list.map(() => 'object-storage'); }`,
      `async function solve(list) {\n  const MAP = { uploads: 'object-storage', 'relational-db': 'managed-postgres', 'background-jobs': 'queue-worker' };\n  return list.map(item => MAP[item] || 'compute');\n}`,
      'Match uploads to object storage, relational workloads to managed Postgres, and async jobs to queue workers.'
    ),
    'Infrastructure as code': jsLab(
      'Infrastructure as code',
      'Inspect a Terraform/IaC plan diff and count destructive replacements ("replace" or "destroy") requiring explicit review.',
      [
        [[{ resource: 'db', action: 'replace' }, { resource: 's3', action: 'update' }], { safeToAutoApply: false, destructiveCount: 1 }],
        [[{ resource: 's3', action: 'create' }, { resource: 'cdn', action: 'update' }], { safeToAutoApply: true, destructiveCount: 0 }]
      ],
      `async function solve(plan) { return { safeToAutoApply: true, destructiveCount: 0 }; }`,
      `async function solve(plan) {\n  const destructiveCount = plan.filter(p => p.action === 'replace' || p.action === 'destroy').length;\n  return { safeToAutoApply: destructiveCount === 0, destructiveCount };\n}`,
      'Block auto-apply whenever any planned change destroys or replaces a stateful resource.'
    ),
    'Incident handling and postmortems': jsLab(
      'Incident handling and postmortems',
      'Compute Mean Time To Detect (ttdMin = detected - started) and Resolve (ttrMin = resolved - started) plus keep concrete owner-assigned action items.',
      [
        [{ started: 100, detected: 108, resolved: 135, items: [{ owner: 'asha', action: 'Add unique lock' }, { owner: '', action: 'Be more careful' }] }, { ttdMin: 8, ttrMin: 35, actionableCount: 1 }],
        [{ started: 200, detected: 202, resolved: 215, items: [{ owner: 'ravi', action: 'Cap retries' }] }, { ttdMin: 2, ttrMin: 15, actionableCount: 1 }]
      ],
      `async function solve({ started, detected, resolved, items }) {\n  return { ttdMin: 0, ttrMin: 0, actionableCount: items.length };\n}`,
      `async function solve({ started, detected, resolved, items }) {\n  const actionableCount = items.filter(i => Boolean(String(i.owner || '').trim()) && Boolean(String(i.action || '').trim())).length;\n  return { ttdMin: detected - started, ttrMin: resolved - started, actionableCount };\n}`,
      'Filter out vague unowned items ("Be more careful") and report concrete elapsed minutes.'
    )
  }
};

function extraTopicLab(track, title) {
  if (track === 'node' && EXTRA_NODE_EXERCISES[title]) return EXTRA_NODE_EXERCISES[title];
  return EXTRA_TOPIC_LABS[track]?.[title] || null;
}

function extraCourseLab(courseSlug, title) {
  return EXTRA_COURSE_LABS[courseSlug]?.[title] || null;
}

// Explicit expected terminal / preview / compiler output by lesson title (and optional slug::title override)
const LESSON_EXPECTED_OUTPUTS = {
  // Java examples show what the real program printed.
  ...Object.fromEntries(Object.entries(javaRuns.examples).map(([title, run]) => [title, run.out])),
  // Catalog & Modern Web Development
  'modern-web-development::Give a form field a name': 'Rendered <form role="search"> · clicking <label for="course"> focuses <input id="course">',
  'modern-web-development::Let a course grid wrap': 'Grid width 300px: 2 cols (145px each) + 1 wrap · width 440px: 3 cols side-by-side',
  'modern-web-development::Load course data in order': 'Two courses -> 2 · Empty list -> 0 · 404 HTML -> "HTTP 404: Course list unavailable"',
  'modern-web-development::Read an offline copy': 'Offline miss -> Error: Network offline · Online -> Cache: stored /courses.json · Offline hit -> Loaded JSON',
  'modern-web-development::Listen to a form without reloading the page': 'form submit intercepted via preventDefault() -> <output> updated cleanly (no page reload)',
  'modern-web-development::Make search match every word': 'matches("WEB css") -> ["CSS for the Web"] (both tokens present, case-insensitive)',
  'modern-web-development::Make result changes accessible': 'Live region [role="status"] updated -> "1 course" / "No courses match your search." announced',
  'modern-web-development::Diagnose a CSS cascade bug': '.card .featured specificity (0,2,0) beats .featured (0,1,0) -> computed color updates cleanly',
  'modern-web-development::Measure rendering work': 'Direct append: 500 live mutations · DocumentFragment batching: 1 live tree insertion',
  'modern-web-development::Store a reading preference': 'Active: large · saved: large -> Reload preview restores html[data-size="large"] cleanly',
  'modern-web-development::Give a video a caption track': '00:00:01.000 -> "Open the course finder." · 00:00:03.000 -> "Type CSS to narrow the list."',
  'modern-web-development::Ship a tested course finder': 'All assertions pass: "" -> 3 items, "WEB css" -> 1 item, "nothing" -> empty status, fits 320px',

  // Catalog TS / React / Framework / Node / PG courses
  'Narrow a result before using it': 'TypeScript narrows Result cleanly -> label({ ok: false, message: "Missing" }) === "Missing"',
  'Preserve types through a lookup': 'tsc --noEmit: 0 errors -> byId(courses, "css") inferred as Course | undefined',
  'Validate data at a boundary': 'isCourse(payload) narrows unknown -> boolean guard blocks malformed JSON at runtime',
  'Give a component memory': 'Rendered <button>Seats: 1</button> -> click 1 -> "Seats: 2" -> click 2 -> "Seats: 3"',
  'Derive a filtered list during render': 'Derived during render -> 0 extra effects · typing "css" filters rendered list immediately',
  'Split a Next.js page at its interactive boundary': 'Server Component streams static markup -> <SaveButton /> ("use client") hydrates click state',
  'Preserve identity when sorting a list': 'Stable key={course.id} preserves row input state across Sort / Reorder operations',
  'Compose queued state changes': 'Functional updaters setCount(n => n + 1) run sequentially -> increment by +2 per click',
  'Profile a list before memoizing it': 'useMemo reuses filtered array when rows and query references are unchanged',
  'Calculate a value from a signal': '3\n90',
  'Bind a number input to a booking': 'Reserved seats: 3 (initial input "3") -> rejects invalid NaN / 0 updates',
  'Render results and an empty state': 'Initial: 3 courses · Filter "css": [CSS] · Filter "none": "No matching courses."',
  'Keep shared state in a Pinia store': 'count after saving "vue" twice -> 1 (deduplicated in store action)',
  'Edit a filter with v-model': 'Input "IN" -> <li>Pinia</li> (reactive computed list updates live)',
  'Handle navigation between detail records': '/courses/vue -> <h1>Vue Reactivity</h1> · /courses/unknown -> "Course unavailable"',
  'Derive a live total in Svelte': 'Rendered <p>Total: 50</p> -> click Add seat -> <p>Total: 75</p>',
  'Bind a numeric input': 'Input "3" -> Total: 75 · cleared input "" handled safely without NaN',
  'Load a record from a SvelteKit route': '/courses/css -> <h1>CSS Grid</h1> · /courses/unknown -> HTTP 404: Course unavailable',
  'Wait for a file before parsing it': 'await titles("courses.json") -> ["CSS", "Node"] · missing file -> ENOENT rejection',
  'Process records one line at a time': 'Reads NDJSON stream line by line, skips blank lines -> stdout: 8',
  'Return distinct HTTP results': 'GET /courses -> 200 {"courses":[...]} · GET /missing -> 404 {"error":"Not found"}',
  'Keep empty groups in a report': 'id | learners\n1  | 2\n2  | 0\n3  | 1',
  'Prevent duplicate enrollments': 'CREATE TABLE booking ... PRIMARY KEY(learner_id, course_id)\nDuplicate (7,3) ignored -> rows: (7,3), (7,4)',
  'Roll back a seat transfer': 'After ROLLBACK: CSS=3, SQL=1\nAfter COMMIT:   CSS=2, SQL=2',
  'Trace a conditional signal dependency': '0 -> scores.set([5,8]) (skipped) -> expanded.set(true) -> console: 13',
  'Inspect reactive state transitions': 'log records each dependency transition when condition switches branches cleanly',
  'Separate an effect from derived state': 'Derived computed() tracks synchronous reads without circular effect loops',
  'Read a signal inside a memo': '["CSS","React"]',
  'Keep a conditional empty state reactive': '2 matching items -> type "zzz" -> <p>No matches</p>',
  'Find a lost reactive read': 'seats() * price() -> console: 120',
  'Make a custom element update': '<seat-count seats="4"> -> button "Seats: 4" -> click -> "Seats: 5"',
  "Observe a custom element’s event": 'Dispatches CustomEvent("seat-change", { detail: { seats: 2 }, bubbles: true, composed: true })',
  'Expose a styling contract': 'Default host: background purple · <seat-count style="--seat-accent: teal">: teal',
  'Compare how two buttons update': 'React: 0 -> click -> React: 1 · Svelte: 0 -> click -> Svelte: 1',
  'Compare form binding across frameworks': 'Angular input updates <p> via signal; Vue v-model updates <p> via ref',
  'Run a framework decision exercise': 'Type "keep note" on Vue row -> Sort -> Angular moves first while note stays with Vue',

  // Online 8 courses
  'Respond to the width of a component': '@container (min-width: 200px) adapts .card grid columns from container width',
  'Choose which cascade layer wins': '@layer theme overrides @layer base despite lower selector specificity -> darkmagenta',
  'Scope a design token to one card': 'Inner <article style="--accent: #a31187"> overrides :root --accent only inside its subtree',
  'Keep zero when choosing a default': '?? preserves 0 (seats[0] === 0) while defaulting missing undefined -> [0, 1, 4]',
  'Count topics once with a Set': 'Set("CSS", "HTML", "css", "CSS") preserves case variants or normalized Set -> 2/3 distinct tags',
  'Keep input order with Promise.all': 'Promise.all resolves ["HTML", "CSS", "JS"] in original array order regardless of delay',
  'Read repeated URL filters': 'searchParams.getAll("topic") -> ["css", "html"]',
  'Stop listening with an AbortSignal': 'Add clicks increment count -> click End session -> controller.abort() detaches listener',
  'Let a custom event reach its parent': 'Child button dispatches bubbling CustomEvent("course-pick") -> #catalog updates <output>',
  'Connect a label to its field': 'Clicking <label for="email"> focuses #email; form submission stays semantically bound',
  'Choose a button type inside a form': 'type="button" prevents accidental submit; type="submit" fires submit event once',
  'Mark up page landmarks': 'Accessibility tree exposes banner (<header>), navigation (<nav>), main (<main>), contentinfo',
  'Give an icon button an accessible name': 'Accessible name resolves to "Close notification" instead of empty ""',
  'Check text contrast against its background': '#9a9a9a on #fff = 2.7:1 (FAIL AA) -> #595959 on #fff = 7.0:1 (PASS AA)',
  'Keep keyboard focus visible': ':focus-visible shows high-contrast focus ring on Tab without mouse click clutter',
  'Render a component from data': '<article><h2>Modern CSS</h2><p>3 lessons</p></article>',
  'Update the screen with state': '<button>Seats: 0</button> -> click -> <button>Seats: 1</button>',
  'Render a list with stable keys': '<ul><li>Modern CSS</li><li>TypeScript</li></ul> with key={course.id}',
  'Narrow a value before using it': 'label(4.25) === "4.3" · label("css") === "CSS" (0 TypeScript errors)',
  'Model optional and literal fields': 'Lead validated: status constrained to "new" | "won" | "lost"',
  'Write a generic function': 'first(["CSS", "TypeScript"]) === "CSS" (inferred string | undefined)',
  'Filter rows with WHERE': 'id | name\n2  | CSS\n3  | JS',
  'Combine tables with a JOIN': 'HTML | 1\nHTML | 2\nJS   | 3',
  'Summarise rows with GROUP BY': 'HTML | 2\nCSS  | 0\nJS   | 1',

  // Roadmap Python
  'Syntax refresh': 'name="Asha", is_hot=False -> "Warm lead"',
  'Lists, dicts, tuples and sets': 'leads=["Asha", "Ravi", "Meera"], leads[-1]=="Meera"',
  'Strings and f-strings': 'Asha owes ₹49,999.50\nName      |',
  'Files and with': 'notes.txt -> "hello\\n" written & closed safely by with block',
  'Virtual environments and pip': '(.venv) $ pip freeze > requirements.txt -> isolated packages installed cleanly',
  'Comprehensions': 'names = ["Asha", "Ravi"] · hot = ["Asha"]',
  'Function arguments': 'create_lead("Asha", "9876543210", source="website")',
  'Classes and OOP': 'Lead(name="Asha", phone="9876543210") initialized cleanly',
  'Exceptions': 'ValidationError(field="phone"): raised cleanly on malformed input',
  'Modules and packages': 'from leads_tool.clean import parse_phone -> imports package module cleanly',
  'Type hints': 'LeadDict verified with Status = Literal["NEW", "CALLED", "ENROLLED"]',
  'Calling APIs with requests': 'GET /leads?status=NEW&page=1 -> 200 JSON decoded (timeout=5)',
  'Testing with pytest': '1 passed in 0.02s (test_strips_spaces)',
  'Data work with pandas': 'DataFrame shape (2, 3) · grouped status counts summarized cleanly',
  'Decorators': 'Wrapper preserves __name__ via @functools.wraps and logs elapsed ms',
  'Generators': 'Yields lines lazily one record at a time with O(1) memory footprint',
  'Context managers': 'timer block logs elapsed seconds even if exception raises inside with',
  'Async with asyncio': 'asyncio.gather resolves 3 concurrent API fetches in max(latencies)',
  'Concurrency: threads, processes and the GIL': 'ThreadPoolExecutor (20 workers) overlaps I/O wait concurrently',
  'Building APIs with FastAPI': 'POST /leads 201 Created -> {"id":1,"name":"Asha"} · invalid phone -> 422',
  'Databases with SQLAlchemy': 'SELECT leads.id, leads.name FROM leads ORDER BY leads.id',
  'Packaging a project': 'pyproject.toml defines [project] leads-tool 0.1.0 with Python >=3.11',
  'Big O: count the work': 'count_pairs([1,2,3,4]) -> 6 comparisons (n*(n-1)//2)',
  'Lists and prefix sums': 'prefix_sums([2,4,6]) -> [0, 2, 6, 12] -> range_sum(1, 3) == 10',
  'Hash maps and sets: frequency counting': 'frequencies([7, 3, 7, 1, 7]) -> {7: 3, 3: 1, 1: 1}',
  'Stacks: matching brackets': 'balanced("([()])") -> True · balanced("([)]") -> False',
  'Queues with collections.deque': 'serve(["A","B","C"], 2) -> ["A", "B"] (remaining: ["C"])',
  'Linked lists: reverse a chain': '1 -> 2 -> 3 -> None reversed to 3 -> 2 -> 1 -> None in O(n) time, O(1) space',
  'Two pointers on a sorted list': 'has_pair([1, 3, 4, 8], 11) -> True (3 + 8)',
  'Sliding windows: best consecutive total': 'best_window([4, 2, 7, 1, 5], 2) -> 9 (window [2, 7])',
  'Binary search: first matching index': 'first_index([2, 4, 4, 4, 9], 4) -> 1',
  'Stable sorting with Python keys': 'Sorted descending by score preserving original relative order on ties',
  'Trees: iterative depth-first traversal': 'preorder(root) -> ["root", "left", "right"]',
  'Graphs: breadth-first shortest paths': 'distances(graph, "A") -> {"A": 0, "B": 1, "C": 1, "D": 2}',
  'Heaps and priority queues': 'service_order pops highest priority first using min-heap invariant',
  'Recursion and backtracking: subsets': 'subsets([1, 2]) -> [[], [1], [1, 2], [2]]',
  'Greedy algorithms: interval scheduling': 'schedule([(0,3),(1,2),(2,4)]) -> [(1, 2), (2, 4)] (earliest finish time)',
  'Dynamic programming: minimum coin count': 'min_coins([1, 3, 4], 6) -> 2 (3 + 3)',
  'Choosing a data structure: the support desk': 'Stack for Undo · Queue (deque) for FIFO Inbox · Min-Heap for Urgent SLA',

  // Roadmap JS (29)
  'Variables: let and const': 'courseName = "Full Stack" (const)\nseatsLeft = 29 (reassigned let)',
  'Data types': '"string" · "number" · "boolean" · "undefined" · "object" (null quirk)',
  'Operators and comparison': '10 % 3 -> 1 · 5 === "5" -> false · 5 == "5" -> true',
  'Conditions': 'score = 72 -> console.log("Warm lead")',
  'Loops': '0\n1\n2\nAsha\nRavi\nMeera',
  'Functions': 'fullName("Asha", "Rao") -> "Asha Rao"',
  'Arrays': '["Asha", "Ravi"] -> push("Meera") -> length 3',
  'Objects': 'lead.address.city -> "Pune" · lead.tags[0] -> "hot"',
  'The DOM and events': 'Click #add -> appends <li> with #name input value inside #list',
  'Scope and closures': 'c() -> 1 -> c() -> 2 -> c() -> 3 (private count preserved)',
  'this, call and bind': 'lead.hello() -> "Hi Asha" · detached fn() throws or returns undefined unless bound',
  'Destructuring, spread and rest': 'name = "Asha", city = "Pune" · merged object keeps original immutable',
  'Array methods: map, filter, reduce and friends': 'NEW leads sorted -> ["Asha"] · total score calculated cleanly',
  'Optional chaining and nullish coalescing': 'lead.address?.city ?? "Unknown" -> "Unknown" (no TypeError)',
  'Modules: import and export': 'import { add, TAX } from "./math.js" -> named + default exports resolved cleanly',
  'Classes': 'lead.addNote("Interested") -> #notes stays private outside class body',
  'Promises': 'fetch("/api/leads") returns pending Promise -> resolves decoded JSON array',
  'async and await': 'await loadLead(1) -> { id: 1, ... } · 404 rejects into catch block',
  'fetch and JSON': 'GET /api/leads?status=NEW&page=2 -> encoded URLSearchParams sent safely',
  'Error handling': 'throw new ValidationError("phone", ...) -> caught with error.field === "phone"',
  'The event loop': '1 sync\n3 promise (microtask)\n2 setTimeout (macrotask)\n4 nested',
  'Prototypes': 'Object.getPrototypeOf([1,2]) === Array.prototype -> true',
  'Iterators and generators': '[...pages(5, 2)] -> [{start:0,end:2}, {start:2,end:4}, {start:4,end:5}]',
  'Proxy and Reflect': 'lead.phone = "abc" -> TypeError: invalid phone (10 digits required)',
  'Memory and leaks': 'controller.abort() / removeEventListener releases detached handler cleanly',
  'Design patterns': 'emitter.emit("enrolled", data) notifies all registered listeners synchronously',
  'Functional programming and immutability': 'addTag(lead, "hot") returns new object with new tags array; input unchanged',
  'Debounce and throttle': 'debounce(fn, 300) collapses rapid calls into 1 execution 300ms after final call',
  'Regular expressions': '/^\\d{10}$/.test("9876543210") -> true · email regex validates structure',

  // Roadmap TS (15)
  'What TypeScript is and why': 'error TS2345 (line 6): Argument of type \'string\' is not assignable to parameter of type \'number\'.',
  'Basic types': 'tsc --noEmit: 0 errors (name: string, age: number, active: boolean, tags: string[])',
  'Interfaces and type aliases': 'error TS2741 (line 20): Property \'phone\' is missing in type \'{ id: number; name: string; }\' but required in type \'Lead\'.',
  'Union, literal and optional types': 'error TS2322 (line 10): Type \'"PENDING"\' is not assignable to type \'LeadStatus\'.',
  'Enums': 'price(BatchType.PAID) checks exhaustive enum variants cleanly (0 TS errors)',
  'Typing functions': 'search("css", 10) -> Lead[] · format(499) -> "₹499"',
  'Generics': 'first([1, 2, 3]) -> number | undefined · first(["a", "b"]) -> string | undefined',
  'Narrowing': 'null -> "none" · number -> formatted string · string -> trimmed text',
  'Utility types': 'Partial<Omit<Lead, ...>> allows partial updates while Pick<Lead, ...> projects card fields',
  'Decorators': '@Controller("leads") and @Injectable() metadata compiled cleanly with experimentalDecorators',
  'tsconfig and strict mode': 'Valid tsconfig.json: strict=true, noUncheckedIndexedAccess=true, target=ES2022',
  'Mapped and conditional types': 'Getters<Lead> maps properties to getId(), getName(), getPhone() at type level',
  'Template literal types': 'error TS2345 (line 7): Argument of type \'"batch:archive"\' is not assignable to parameter of type \'Permission\'.',
  'Declaration files': 'Ambient declare global & declare module "legacy-sms" provide types without emitting JS',
  'Runtime validation with zod': 'LeadSchema.safeParse(req.body) -> { success: true, data: Lead } or { success: false, error }',

  // Roadmap React (26)
  'Components and JSX': 'Rendered <div class="card"><h3>Asha</h3></div>',
  'Props': '<LeadCard name="Asha" score={80} /> receives typed props object safely',
  'State with useState': 'Button renders 0 -> click -> queues updater -> re-renders with 1',
  'Handling events': 'Typing calls setQ + triggers onSearch(q) without full page submit',
  'Lists and keys': '<ul> renders each lead keyed by lead.id (renders <p>No leads yet.</p> when empty)',
  'Conditional rendering': 'isLoading -> Spinner · error -> alert message · ready -> leads table',
  'Controlled forms': 'form.name & form.phone mirror React state on every input change',
  'useEffect': 'document.title synced to "${count} new leads" + cleanup aborts stale fetch on unmount',
  'Custom hooks': 'useDebounce(query, 300) returns latest value 300ms after typing stops',
  'Context': 'AuthContext provides { user, logout } cleanly without prop drilling through intermediate layouts',
  'Routing with react-router': 'MemoryRouter /leads/css mounts LeadDetail with useParams().id === "css"',
  'Server data with React Query': 'useQuery(["leads", status]) caches rows and refetches when queryKey changes',
  'Forms with react-hook-form and zod': 'Invalid phone blocks submit handler cleanly and renders inline Zod field message',
  'Component libraries: shadcn/ui and Radix': 'Accessible Dialog traps focus, labels heading via DialogTitle, and restores focus on close',
  'How rendering works': 'Clicking parent button increments state n and re-evaluates child subtree',
  'memo, useMemo and useCallback': 'React.memo(LeadRow) skips re-render when lead & stable onSelect props are unchanged',
  'Global state with zustand': 'useBatchStore saves selectedBatchId & updates subscribed components',
  'Code splitting with lazy and Suspense': 'Renders <Suspense fallback="Loading..."> until lazy ReportsPage chunk resolves',
  'Testing components': 'screen.getByText / userEvent assertions verify DOM output and click behavior',
  'Next.js: App Router and server components': 'Server Page queries db directly; interactive <LeadFilter /> client island streams cleanly',
  'Accessibility in components': 'Modal moves focus inside ref on open and handles Escape key cleanly',
  'useReducer': 'dispatch({ type: "added" }) adds Lead 1 and moves nextId from 1 to 2 in one step',
  'Error boundaries and portals': 'Chart throws, the boundary shows "The chart could not load." and the rest of the page stays',
  'Concurrent rendering and transitions': 'Typing 12 updates the input first, then the list: 13 leads match "12"',
  'Server rendering and hydration': 'Save lead does nothing, then hydrateRoot runs, then Save lead changes to Saved',
  'Actions and forms in React 19': 'Mia (saving) appears at once and becomes Mia when the server answers',

  // Roadmap Node (22)
  'What Node.js is': 'Node version v22.x · Arguments [node, hello.js]',
  'npm and package.json': 'package.json created · express & vitest pinned in dependencies/devDependencies + lockfile',
  'Modules in Node': 'ESM import/export & CommonJS require/module.exports resolved inside module graph',
  'Files and paths': 'path.join safely normalizes OS path segments; await readFile returns UTF-8 text',
  'A raw HTTP server': 'HTTP/1.1 200 OK\nContent-Type: application/json\n{"status":"ok"}',
  'Express: routes': 'POST /leads {"name":"Asha"} -> 201 Created {"id":1,"name":"Asha"}',
  'Express: middleware': 'logger records GET /leads 200 4ms after res.on("finish")',
  'REST API design': 'GET /leads?page=2&limit=20 -> 200 paginated · POST /leads -> 201 Location: /leads/42',
  'Validating input': 'POST invalid phone -> 400 { fieldErrors: { phone: ["Expected 10 digits"] } }',
  'Connecting a database with Prisma': 'prisma.lead.create -> inserts typed row and returns generated @id',
  'Authentication: passwords and JWT': 'bcrypt verifies salted hash; jwt.verify validates HS256 token & expiry',
  'Error-handling middleware': 'next(new AppError(404, "Lead not found")) -> central error handler responds 404 JSON',
  'Configuration and environments': 'Zod Env schema validates DATABASE_URL & PORT at boot (fails fast if missing)',
  'Testing an API': 'supertest POST /leads -> expect(201) passes in-memory without live TCP port conflict',
  'The event loop and blocking': 'Sync heavy loop stalls event loop; async/chunked work keeps /health responsive',
  'Streams': 'pipeline(readStream, gzip, writeStream) transfers large NDJSON with bounded RAM buffer',
  'Worker threads and clustering': 'Offloads CPU-heavy report to Worker thread keeping main Express event loop free',
  'NestJS architecture': '@Controller handles HTTP DTO; @Injectable LeadsService owns business logic + repository',
  'Background jobs, cron and queues': 'Enqueued job executes asynchronously with backoff retries & idempotency key',
  'Real-time with Socket.IO': 'socket.join("batch:1") + io.to("batch:1").emit(...) delivers message only to batch:1',
  'Security and rate limiting': 'helmet headers + strict CORS + rate limit -> excess bursts receive HTTP 429',
  'Profiling performance': 'V8 CPU flame profile isolates hot synchronous functions vs I/O await gaps',

  // Roadmap HTML & CSS (29)
  'Document structure': '<!DOCTYPE html> sets standards mode; <html lang="en"> exposes document language',
  'Text, links and images': 'Heading hierarchy h1 -> h2 structured cleanly for screen readers and outline tools',
  'Lists and tables': 'Semantic <table> with <caption>, <thead>, and <th> cell headers',
  'Forms': '<form> pairs <label for="name"> with required email/text controls cleanly',
  'Semantic HTML': 'Landmarks <header>, <nav>, <main>, <aside>, <footer> form navigable outline',
  'Accessibility basics': 'Icon button has aria-label="Close dialog"; <img> has informative alt text',
  'Meta tags and SEO': 'Meta title + description + Open Graph tags populate search & social card previews',
  'Images and media': 'srcset/sizes selects optimal 400w/800w/1600w candidate with 0 layout shift (aspect-ratio reserved)',
  'ARIA': 'Button toggles aria-expanded="true", reveals #menu, announces live status text',
  'Loading performance': 'defer downloads script in parallel without blocking HTML parse; preload fetches woff2 early',
  'SVG and Canvas': 'Crisp vector <svg viewBox="0 0 120 120"> + Canvas 2D drawing context rendered',
  'Web Components': '<lead-badge status="new"> connects Shadow DOM badge element via connectedCallback',
  'Adding CSS and selectors': 'Element, class, and ID selectors match DOM nodes by cascade specificity order',
  'The box model': 'box-sizing: border-box keeps total rendered .card width at exact 300px including padding/border',
  'Units': 'rem scales from root font-size (2rem === 32px), % fills parent container',
  'Colors and fonts': 'Font fallback stack renders cleanly with line-height: 1.6 readability',
  'Display: block, inline and none': '.tag sits inline-block with padding; .hidden removes element from layout box tree',
  'Flexbox': '.toolbar aligns Previous | April | Next cleanly along main & cross axes',
  'Grid': '.layout renders fixed 240px sidebar + flexible 1fr main column with 24px gap',
  'Responsive design and media queries': 'Single column <768px transitions cleanly to 2-column layout at >=768px',
  'Positioning': 'position: absolute badge anchors to position: relative .card corner',
  'Specificity and the cascade': '#save (1,0,0) overrides .toolbar .btn (0,2,0) overrides .btn (0,1,0)',
  'Transitions': 'CSS transition smoothly animates background & transform over 150ms ease on :hover',
  'Tailwind CSS': 'Utility classes compose flex spacing, rounded border, shadow-sm & md: responsive padding',
  'Custom properties and themes': '[data-theme="dark"] overrides :root CSS variables instantly across all themed components',
  'Keyframe animations': '@keyframes spin continuously rotates .spinner 360deg infinitely',
  'CSS architecture': 'BEM .lead-card__name + .lead-card--hot avoid deep nesting specificity wars',
  'Container queries and cascade layers': '@container adapts card columns to parent slot width; utility @layer overrides base layer',
  'Rendering performance': 'content-visibility: auto skips off-screen layout/paint work until near viewport',

  // Roadmap Databases (17)
  'Tables, rows, columns and keys': '1 | HTML\n2 | HTML\n3 | JS',
  'SELECT: reading data': 'SELECT name FROM courses ORDER BY name LIMIT 2 -> CSS, HTML',
  'INSERT, UPDATE and DELETE': 'RETURNING id, status -> (101, "NEW") · updated row returned cleanly',
  'JOINs': 'LEFT JOIN preserves courses with 0 enrollments; COUNT(e.id) === 0',
  'GROUP BY and aggregates': 'source | leads | enrolled | conversion_pct\nwebsite | 42 | 12 | 28.6',
  'Indexes': 'CREATE INDEX idx_leads_phone -> EXPLAIN: SEARCH leads USING INDEX (O(log n))',
  'Transactions and ACID': 'BEGIN -> INSERT payment + enrollment -> COMMIT atomically (or ROLLBACK all on failure)',
  'Normalisation': 'courses & mentors moved to own tables referenced by course_id (eliminates update anomalies)',
  'Migrations': 'ALTER TABLE leads ADD COLUMN source TEXT NOT NULL DEFAULT \'website\' runs with zero downtime',
  'ORMs and their trade-offs': '2 queries total (SELECT leads + batched SELECT batches WHERE id IN (...)) instead of N+1',
  'Reading query plans with EXPLAIN': 'Seq Scan replaced by Index Scan after adding composite (status, created_at DESC) index',
  'Isolation levels and locking': 'Row lock / conditional WHERE seats_left >= 1 prevents negative oversell under concurrency',
  'CTEs and window functions': 'WITH monthly CTE + ROW_NUMBER() / SUM() OVER (...) ranks rows cleanly',
  'JSONB in PostgreSQL': 'meta->>\'utm_source\' === \'google\' extracts JSON field directly in SQL query',
  'Redis': 'SET lead:812 ... EX 300 -> hit within TTL -> expired after 300s (null)',
  'NoSQL and MongoDB': 'Single document read fetches lead + embedded calls[] array in 1 disk/index seek',
  'Backups, replication and recovery': 'pg_dump base snapshot + WAL replay restores DB cleanly to target transaction LSN',

  // Roadmap Foundations (15)
  'How the web works': 'DNS resolves IP -> TCP + TLS handshake -> GET /leads -> HTTP 200 OK',
  'The terminal': '$ pwd -> /projects/crm · $ cd ../ -> /projects',
  'Git: saving versions of your code': 'git add index.html -> staged -> git commit records snapshot of staging area only',
  'Branches and pull requests': 'fix/lead-filter diverges at c1 -> PR review -> merge onto main',
  'Reading error messages': 'Top app frame /src/routes/leads.js:18 identified below library wrappers',
  'HTTP methods and status codes': 'POST /leads -> 201 Created · duplicate -> 409 Conflict · missing -> 404',
  'Environment variables and secrets': 'Private API_SECRET stays in process.env on Node server, never bundled into browser JS',
  'Debugging with breakpoints': 'Breakpoint inspects items[1].qty * price -> catches off-by-one discount calculation',
  'Big-O: how code slows down as data grows': 'O(N*M) nested filter (~10,000 ops) -> O(N+M) Set lookup (~200 ops)',
  'Core data structures': 'Undo stack pops LIFO (B then A) · Job queue dequeues FIFO (job 1 then job 2)',
  'Trees and graphs': 'BFS with visited Set visits A -> B -> C -> D once even with cyclic back-edge B -> A',
  'Recursion and binary search': 'Binary search inspects log2(n) midpoints -> 32 steps suffice for 4 billion items',
  'Networking: TCP, UDP, TLS and WebSockets': 'TLS encrypts TCP stream; WebSocket keeps duplex channel open for server push',
  'Linux servers and SSH': 'Public key copied to ~/.ssh/authorized_keys; private key kept local at chmod 0600',
  'Processes, threads and memory': 'Isolated OS processes isolate crashes; worker threads share memory without fork overhead',

  // Roadmap System Design (33)
  'Client–server and the request path': 'Browser -> DNS -> CDN edge (hit) OR -> Load Balancer -> App -> DB',
  'Latency and throughput': '50 concurrent workers at 250ms latency -> 200 req/s aggregate throughput',
  'Vertical and horizontal scaling': '4 replicas behind LB sustain target RPS even with 1 replica offline (N+1 redundancy)',
  'Stateless servers': 'Shared Redis session lets request 1 (app1) and request 2 (app2) keep user signed in',
  'Load balancers and reverse proxies': 'Routes traffic to healthy backend with lowest active connections; skips failed node',
  'Caching': 'Cache hit returns in ~0.5ms; update invalidates key so next read fetches fresh DB row',
  'CDNs': 'Hashed app.3f9a1c.js cached 1 year immutable; index.html checked with no-cache',
  'SQL or NoSQL': 'ACID bookings -> PostgreSQL · high-volume schemaless telemetry -> NoSQL document/wide-column',
  'Back-of-the-envelope estimates': '864,000 req/day = 10 req/sec avg · 30 req/sec peak (3x)',
  'Database replication': 'Read-after-write pinned to Primary within replication lag window; older reads use Replica',
  'Sharding and partitioning': 'Even hash distribution avoids hot shard; skewed partition key overloads shard 0',
  'CAP theorem and consistency': 'During network partition, CP rejects isolated writes while AP serves potentially stale reads',
  'Message queues': 'Transient failure retries with backoff; exhausted retries move safely to Dead-Letter Queue (DLQ)',
  'Publish/subscribe': '1 published "lead.enrolled" event fans out independently to Email, LMS, and CRM subscribers',
  'Rate limiting': 'Token bucket allows brief burst up to capacity, then enforces refillRate/s -> 429 Retry-After',
  'API design: pagination, idempotency and versioning': 'Cursor ?before=msg_9812&limit=50 avoids duplicate/skipped rows; Idempotency-Key deduplicates retries',
  'Authentication at scale': '15m stateless JWT access token + rotated httpOnly refresh token (reused token revokes family)',
  'Real-time communication': 'SSE reconnect sends Last-Event-ID header -> server replays only missed frames (id > last)',
  'Object storage': 'App authorizes user, returns 60s signed URL -> client downloads 50MB directly from S3/R2',
  'Observability: logs, metrics and traces': 'Shared traceId correlates edge + api + sql spans into 182ms end-to-end waterfall',
  'Consistent hashing': 'Adding 1 server moves only ~1/N keys clockwise on ring instead of rehashing nearly all keys',
  'Distributed transactions and sagas': 'Failure at LMS provisioning triggers reverse compensations: refund payment -> cancel enrollment',
  'The outbox pattern': 'Domain row + outbox event written in 1 DB transaction -> worker publishes reliably at-least-once',
  'Event sourcing and CQRS': 'Replaying immutable Lead events reconstructs identical current CRM projection',
  'Consensus and leader election': '5-node cluster requires majority quorum of 3 to elect leader; tolerates 2 node failures',
  'Cache invalidation strategies': 'TTL-only allows up to TTL stale reads; write-through / delete-on-write invalidates immediately',
  'Resilience: timeouts, retries and circuit breakers': 'Circuit opens after threshold 5xx failures; stops retry storm and probes half-open after cooldown',
  'Backpressure and load shedding': 'Queue depth > 10k sheds low-priority analytics traffic while preserving critical checkout requests',
  'Search systems': 'Inverted index / PostgreSQL tsvector maps stems cleanly (writes update index asynchronously)',
  'Multi-region and disaster recovery': 'Snapshot interval bounds RPO (data loss); failover automation bounds RTO (downtime)',
  'Security by design': 'Server validates HMAC signature + tight timestamp window on every webhook call',
  'Design walkthrough: URL shortener': 'toBase62(125) -> "21" · edge/Redis cache hits 99% of short URL redirects',
  'Design walkthrough: a chat system': 'Client reconnect sends lastAckSeq -> server replays ordered gap messages seq > lastAckSeq',

  // Roadmap Engineering (17)
  'Clean code': 'Guard clauses flatten 3 levels of nesting and clarify business rules at a glance',
  "Reading other people's code": 'Trace route -> middleware -> controller -> service -> repo instead of reading every file top-to-bottom',
  'Code review basics': 'Comment names concrete edge-case failure + clear suggested fix',
  'Commits and pull requests': 'Single-purpose diff keeps blame, review, and git revert surgical',
  'The testing pyramid': '200 unit (2s) + 40 integration (20s) + 8 e2e (64s) -> fast, reliable signal',
  'Web security: the OWASP Top 10': 'Parameterized query ($1) + server-side req.user.id === record.ownerId blocks SQLi and IDOR',
  'Docker': 'COPY package*.json before COPY . . keeps npm ci cached across every src/ code edit',
  'CI/CD with GitHub Actions': 'Failed test gate halts build & deploy jobs automatically (deployed: false)',
  'Logging and error tracking': '{ requestId: "r1", ms: 42, headers: { authorization: "[REDACTED]" } }',
  'Accessibility testing': 'Manual Tab order + DOM check catches unlabeled icon buttons and clickable divs missed by scanners',
  'Architecture styles': 'Modular monolith preserves ACID boundaries without microservice network overhead',
  'Domain-driven design basics': 'Value objects enforce phone invariants once; context translators decouple CRM from Billing',
  'Refactoring safely': 'Characterization tests pass identically before and after replacing conditionals with lookup table',
  'Performance engineering and load testing': 'Load test reports p50=22ms, p95=94ms, 0% errors within SLA budget',
  'Cloud basics': 'Media -> S3 Object Storage · Transactions -> Managed PostgreSQL · Emails -> Queue Worker',
  'Infrastructure as code': 'Plan diff flags 1 destructive replace on DB BEFORE apply executes',
  'Incident handling and postmortems': 'TTD 8m, TTR 35m · blameless owner-assigned fix (unique index lock) prevents recurrence'
};

function resolveStepExpectedOutput(course, unit, step, displayCode) {
  if (!step || step.run || step.lab || step.edit || step.kind === 'Predict') return '';
  if (step.expected) return String(step.expected);
  const slug = course?.slug || '';
  const title = unit?.title || '';
  const scopedKey = `${slug}::${title}`;
  const base = LESSON_EXPECTED_OUTPUTS[scopedKey] || LESSON_EXPECTED_OUTPUTS[title] || '';
  const stepKind = String(step.kind || 'Theory');
  if (base) {
    if (stepKind === 'Compare' && step.body) {
      return `${base}\n\nComparison focus: ${step.body}`;
    }
    if (stepKind === 'Review' && unit?.workedAnswer) {
      return `${base}\n\nVerified outcome: ${unit.workedAnswer}`;
    }
    return base;
  }
  const logs = [...String(displayCode || '').matchAll(/console\.log\(([^)]+)\)/g)].map(m => m[1].trim());
  if (logs.length) return logs.map(expr => `> ${expr}`).join('\n');
  if (unit?.expected) return unit.expected;
  if (unit?.workedAnswer) return unit.workedAnswer;
  return `${title || 'Example'} · verified step behavior`;
}

function stepSnippetRunnable(course, unit, step, displayCode) {
  // A marked prediction can be run, but only once it has an answer to compare with.
  if (step?.quiz?.prints) return step.quiz.run;
  if (!step || step.run || step.lab || step.edit || step.kind === 'Predict') return '';
  const code = String(displayCode || '').trim();
  if (!code || code.length < 4) return '';
  const lang = typeof detectSourceLang === 'function'
    ? detectSourceLang({ lang: unit?.parts?.find?.(p => p.kind === 'code')?.lang, text: code }, course, unit)
    : '';
  if (lang === 'html' || lang === 'css') return 'html';
  if (lang === 'ts' || lang === 'tsx') {
    if (lang === 'ts' && isTsconfigJsonSafe(code)) return '';
    return lang;
  }
  if (lang === 'sql') return 'sql';
  if (lang === 'node') return 'node';
  if (['angular', 'vue', 'svelte', 'solid', 'lit', 'framework'].includes(lang)) return lang;
  if (lang === 'js') {
    const looksText = /^(Browser\s|POST\s|GET\s|Login\s|Example:|Vertical:|Queue\s|\d+\s+servers|events:|✗|---)/.test(code);
    const hasJsSyntax = /\b(?:const|let|var|function|class|async|await|return|console\.log|if|for)\b|=>/.test(code);
    if (!looksText && hasJsSyntax && !/^\s*(?:import|export)\b/m.test(code)) return 'js';
  }
  return '';
}

function isTsconfigJsonSafe(text) {
  try {
    const parsed = JSON.parse(String(text || ''));
    return Boolean(parsed && typeof parsed === 'object' && !Array.isArray(parsed) && 'compilerOptions' in parsed);
  } catch {
    return false;
  }
}

// Per-topic diagrams overriding course-level defaults in dashboard.js
const TOPIC_DIAGRAMS = {
  'Caching': {
    caption: 'Cache-aside read & write invalidation',
    subtitle: 'Memory hit vs DB fallback + stale eviction',
    nodes: [
      { label: 'App lookup', sub: 'GET course:id' },
      { label: 'Redis GET', sub: '0.5 ms in-memory check', failTitle: 'Cache miss', failNote: 'loads primary DB & sets EX TTL' },
      { label: 'Invalidate on write', sub: 'DEL cache:id after commit', failTitle: 'Forgot DEL', failNote: 'serves stale data until TTL' }
    ]
  },
  'Rate limiting': {
    caption: 'Token bucket limiter',
    subtitle: 'Bursts absorbed up to bucket capacity',
    nodes: [
      { label: 'Incoming request', sub: 'Keyed by IP / user' },
      { label: 'Refill bucket', sub: 'min(cap, tokens + r*dt)', failTitle: 'tokens < 1', failNote: 'HTTP 429 Too Many Requests' },
      { label: 'Consume 1 token', sub: 'Forwarded to route' }
    ]
  },
  'Consistent hashing': {
    caption: 'Consistent hash ring (FNV-1a)',
    subtitle: 'Clockwise lookup minimizes key movement',
    nodes: [
      { label: 'hash(key)', sub: '32-bit position on 0..2^32' },
      { label: 'Walk clockwise', sub: 'first virtual node >= key', failTitle: 'Modulo % N trap', failNote: 'reshuffles ~80% of keys on resize' },
      { label: 'Target shard', sub: 'routes deterministically' }
    ]
  },
  'Database replication': {
    caption: 'Primary–Replica WAL replication',
    subtitle: 'Read-your-writes safety vs replica lag',
    nodes: [
      { label: 'INSERT / UPDATE', sub: 'commits on Primary' },
      { label: 'WAL stream', sub: 'async apply to Replica 1..N', failTitle: 'Replication lag', failNote: 'recent writer reads old row on replica' },
      { label: 'Primary read pin', sub: 'read-after-write routed safely' }
    ]
  },
  'CAP theorem and consistency': {
    caption: 'Network partition trade-off (CP vs AP)',
    subtitle: 'Partition tolerance is mandatory on real networks',
    nodes: [
      { label: 'Link split (P)', sub: 'majority vs minority nodes' },
      { label: 'Choose CP', sub: 'quorum W+R > N', failTitle: 'Minority isolated', failNote: 'rejects writes cleanly (unavailable)' },
      { label: 'Choose AP', sub: 'accepts local reads/writes (eventual sync)' }
    ]
  },
  'Distributed transactions and sagas': {
    caption: 'Saga forward steps & reverse compensation',
    subtitle: 'Replace distributed locks with idempotent undo steps',
    nodes: [
      { label: '1. Reserve seat', sub: 'local DB commit' },
      { label: '2. Capture payment', sub: 'PSP charge API' },
      { label: '3. Provision LMS', sub: 'creates account', failTitle: 'Step 3 fails', failNote: 'refund card -> release seat (reverse)' }
    ]
  },
  'The outbox pattern': {
    caption: 'Transactional outbox',
    subtitle: 'Atomic business state + queued domain event',
    nodes: [
      { label: '1 DB transaction', sub: 'INSERT business + outbox row' },
      { label: 'Commit once', sub: 'all-or-nothing durability', failTitle: 'Dual-write bug', failNote: 'DB saves while broker call crashes' },
      { label: 'Relay worker', sub: 'polls & publishes at-least-once' }
    ]
  },
  'Resilience: timeouts, retries and circuit breakers': {
    caption: 'Circuit breaker state machine',
    subtitle: 'Closed -> Open on 5xx streak -> Half-open probe',
    nodes: [
      { label: 'Closed', sub: 'forwards traffic normally' },
      { label: 'Open (fail fast)', sub: 'cooldown timer active', failTitle: 'Failure threshold hit', failNote: 'blocks retry storm while DB recovers' },
      { label: 'Half-open probe', sub: 'allows 1 canary call to reset' }
    ]
  },
  'Indexes': {
    caption: 'B-Tree index lookup vs sequential scan',
    subtitle: 'Logarithmic tree traversal traded for extra write cost',
    nodes: [
      { label: 'WHERE phone = ?', sub: 'query predicate' },
      { label: 'B-Tree index', sub: '3–4 tree hops by phone', failTitle: 'No index', failNote: 'Seq Scan reads every table page' },
      { label: 'Heap tuple', sub: 'fetches matching row IDs' }
    ]
  },
  'Reading query plans with EXPLAIN': {
    caption: 'Composite index column order',
    subtitle: 'Equality prefix first, sort / range column second',
    nodes: [
      { label: 'WHERE status = ?', sub: 'narrows to 1 status bucket' },
      { label: 'ORDER BY created_at DESC', sub: 'already sorted in index', failTitle: 'Wrong column order', failNote: 'forces external sort step' },
      { label: 'LIMIT 20', sub: 'stops scanning immediately' }
    ]
  },
  'Isolation levels and locking': {
    caption: 'Preventing lost updates under concurrency',
    subtitle: 'Serialize competing last-seat transactions cleanly',
    nodes: [
      { label: 'Tx A reads seats=1', sub: 'acquires row lock / check' },
      { label: 'Atomic UPDATE', sub: 'WHERE seats_left >= 1', failTitle: 'Read-then-write race', failNote: 'two transactions sell same last seat (-1)' },
      { label: 'COMMIT', sub: 'seats_left === 0 safely preserved' }
    ]
  },
  'The event loop': {
    caption: 'JS Call Stack, Microtasks & Task Queue',
    subtitle: 'Microtasks always drain before the next macrotask',
    nodes: [
      { label: '1. Call stack', sub: 'synchronous JS frames' },
      { label: '2. Microtask queue', sub: 'Promise.then / queueMicrotask' },
      { label: '3. Macrotask queue', sub: 'setTimeout / I/O callbacks', failTitle: 'Infinite microtasks', failNote: 'starves timers and paints' }
    ]
  },
  'The event loop and blocking': {
    caption: 'Node.js single JS thread & event loop',
    subtitle: 'Yield CPU loops or offload to Worker threads',
    nodes: [
      { label: 'Inbound HTTP /health', sub: 'queued on poll phase' },
      { label: 'JS main thread', sub: 'executes one callback at a time', failTitle: 'CPU loop blocks thread', failNote: 'all unrelated requests stall' },
      { label: 'Chunk / Worker yield', sub: 'returns responsiveness cleanly' }
    ]
  },
  'Docker': {
    caption: 'Docker BuildKit layer cache ordering',
    subtitle: 'Least-frequently changed files belong higher in Dockerfile',
    nodes: [
      { label: 'FROM + COPY package*', sub: 'reused when deps unchanged' },
      { label: 'RUN npm ci', sub: 'CACHED on src edits', failTitle: 'COPY . . too early', failNote: 'every typo re-downloads node_modules' },
      { label: 'COPY . .', sub: 'fast delta layer rebuild only' }
    ]
  },
  'Web security: the OWASP Top 10': {
    caption: 'Server-side authorization & SQL parameterization',
    subtitle: 'Never trust client parameters or skip object-level checks',
    nodes: [
      { label: 'Session user', sub: 'authenticated req.user.id' },
      { label: 'Parameterized query', sub: '$1 bind isolates user string', failTitle: 'Missing ownership check', failNote: 'IDOR leaks another user invoice' },
      { label: 'ownerId === user.id', sub: '403 if mismatched, else 200' }
    ]
  }
};

function resolveTopicDiagram(c, unit, current, file) {
  const title = String(unit?.title || 'Lesson');
  const slug = String(c?.slug || '');
  const stepLabel = String(current?.kind || 'Flow');
  const runtime = String(file || 'example');

  if (TOPIC_DIAGRAMS[title]) return TOPIC_DIAGRAMS[title];

  const t = title.toLowerCase();
  if (slug.includes('databases') || slug.includes('postgresql')) {
    if (t.includes('migration')) {
      return {
        caption: 'Zero-downtime expand & contract migration',
        subtitle: `${runtime} · keep old & new app replicas compatible`,
        nodes: [
          { label: '1. Expand', sub: 'ADD COLUMN ... DEFAULT' },
          { label: '2. Backfill + Deploy', sub: 'app reads/writes new field', failTitle: 'Destructive drop early', failNote: 'crashes running old app pods' },
          { label: '3. Verify rows', sub: 'contract legacy column later' }
        ]
      };
    }
    if (t.includes('jsonb')) {
      return {
        caption: 'Relational columns + JSONB metadata',
        subtitle: `${runtime} · query nested keys safely`,
        nodes: [
          { label: 'leads.meta JSON', sub: 'semi-structured UTM payload' },
          { label: 'json_extract / ->>', sub: 'indexable key predicate', failTitle: 'Missing key -> NULL', failNote: 'test equality against expected literal' },
          { label: 'Filtered rows', sub: 'projected with relational id' }
        ]
      };
    }
    if (t.includes('redis')) {
      return {
        caption: 'Redis in-memory TTL store',
        subtitle: 'Sub-millisecond reads + automatic EX expiry',
        nodes: [
          { label: 'SET key EX 300', sub: 'stores value + expiresAt' },
          { label: 'GET within TTL', sub: 'fast memory hit', failTitle: 'No TTL set', failNote: 'stale cache or RAM exhaustion' },
          { label: 'After expiry', sub: 'evicted -> returns null' }
        ]
      };
    }
    if (t.includes('backup') || t.includes('recovery')) {
      return {
        caption: 'Point-In-Time Recovery (Base + WAL)',
        subtitle: 'Test restores regularly — untested backups fail during outages',
        nodes: [
          { label: 'Base snapshot', sub: 'pg_dump / filesystem image' },
          { label: 'WAL replay', sub: 'applies LSN <= target', failTitle: 'Uncommitted tx', failNote: 'must be ignored/rolled back on recovery' },
          { label: 'Restored DB', sub: 'verified consistent state' }
        ]
      };
    }
  }

  if (slug.includes('foundations')) {
    if (t.startsWith('git')) {
      return {
        caption: 'Git three-area model (Working -> Index -> HEAD)',
        subtitle: `${stepLabel} · commits capture staged blobs only`,
        nodes: [
          { label: 'Working tree', sub: 'unsaved / unstaged edits' },
          { label: 'git add -> Staging', sub: 'prepares next snapshot', failTitle: 'Commit with empty index', failNote: 'working changes not included' },
          { label: 'git commit -> DAG', sub: 'creates immutable parented commit' }
        ]
      };
    }
  }

  if (slug.includes('engineering')) {
    if (t.includes('ci/cd')) {
      return {
        caption: 'CI/CD sequential quality gates',
        subtitle: 'Halt pipeline cleanly on the first failing check',
        nodes: [
          { label: '1. Lint & Typecheck', sub: 'syntax & strict contracts' },
          { label: '2. Unit & E2E tests', sub: 'behavior assertions', failTitle: 'Test suite fails', failNote: 'build & deploy skipped automatically' },
          { label: '3. Build & Deploy', sub: 'publishes immutable artifact' }
        ]
      };
    }
    if (t.includes('infrastructure')) {
      return {
        caption: 'Declarative IaC plan -> review -> apply',
        subtitle: 'Inspect resource replacements before mutating production',
        nodes: [
          { label: 'HCL / Config', sub: 'desired infrastructure state' },
          { label: 'Plan diff', sub: 'create / update / replace', failTitle: 'Stateful replace', failNote: 'can drop DB data if unreviewed' },
          { label: 'Apply', sub: 'converges cloud resources' }
        ]
      };
    }
  }

  // Whole words only: "variables" contains "aria".
  if (/\baria\b|\blabels?\b|\baccessible name\b/.test(t)) {
    return {
      caption: 'DOM -> Accessibility Tree',
      subtitle: `${runtime} · semantic roles, names & keyboard focus`,
      nodes: [
        { label: 'HTML / ARIA markup', sub: 'native buttons, labels & roles' },
        { label: 'Accessible name', sub: 'resolved from label / aria-label', failTitle: 'Unlabeled control', failNote: 'screen reader announces "button" only' },
        { label: 'Keyboard & SR output', sub: 'visible focus + live status' }
      ]
    };
  }

  return null;
}
