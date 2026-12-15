// Lead Tracker capstone workspace: multi-file starters for the 7 milestones, automated
// acceptance checks that run in the existing sandboxes (preview iframe, SQLite, Node and
// Pyodide workers), and a dependency-free ZIP writer for downloading each starter.

const CAPSTONE_LEADS_KEY = 'orbit.capstone.leads.v1';
const capstoneFilesKey = n => 'orbit.capstone.phase.' + n + '.files';

function capEscape(value) {
  if (typeof escapeHtml === 'function') return escapeHtml(value);
  return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

/* ------------------------------------------------------------------ */
/* ZIP (STORE method, CRC32, UTF-8 names)                              */
/* ------------------------------------------------------------------ */

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function dosDateTime(date) {
  const d = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date(2026, 0, 1);
  const year = Math.max(1980, d.getFullYear());
  return {
    time: (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2),
    date: ((year - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()
  };
}

function createZipArchive(files, options = {}) {
  const encoder = new TextEncoder();
  const { time, date } = dosDateTime(options.date);
  const entries = files.map(file => {
    const name = encoder.encode(String(file.name).replace(/^\/+/, ''));
    const data = file.content instanceof Uint8Array ? file.content : encoder.encode(String(file.content ?? ''));
    return { name, data, crc: crc32(data) };
  });
  const localSize = entries.reduce((s, e) => s + 30 + e.name.length + e.data.length, 0);
  const centralSize = entries.reduce((s, e) => s + 46 + e.name.length, 0);
  const out = new Uint8Array(localSize + centralSize + 22);
  const view = new DataView(out.buffer);
  let p = 0;
  const offsets = [];
  for (const e of entries) {
    offsets.push(p);
    view.setUint32(p, 0x04034b50, true); view.setUint16(p + 4, 20, true); view.setUint16(p + 6, 0x0800, true);
    view.setUint16(p + 8, 0, true); view.setUint16(p + 10, time, true); view.setUint16(p + 12, date, true);
    view.setUint32(p + 14, e.crc, true); view.setUint32(p + 18, e.data.length, true); view.setUint32(p + 22, e.data.length, true);
    view.setUint16(p + 26, e.name.length, true); view.setUint16(p + 28, 0, true);
    out.set(e.name, p + 30); out.set(e.data, p + 30 + e.name.length);
    p += 30 + e.name.length + e.data.length;
  }
  const centralStart = p;
  entries.forEach((e, i) => {
    view.setUint32(p, 0x02014b50, true); view.setUint16(p + 4, 20, true); view.setUint16(p + 6, 20, true);
    view.setUint16(p + 8, 0x0800, true); view.setUint16(p + 10, 0, true); view.setUint16(p + 12, time, true);
    view.setUint16(p + 14, date, true); view.setUint32(p + 16, e.crc, true); view.setUint32(p + 20, e.data.length, true);
    view.setUint32(p + 24, e.data.length, true); view.setUint16(p + 28, e.name.length, true);
    view.setUint16(p + 30, 0, true); view.setUint16(p + 32, 0, true); view.setUint16(p + 34, 0, true);
    view.setUint16(p + 36, 0, true); view.setUint32(p + 38, 0, true); view.setUint32(p + 42, offsets[i], true);
    out.set(e.name, p + 46);
    p += 46 + e.name.length;
  });
  view.setUint32(p, 0x06054b50, true); view.setUint16(p + 4, 0, true); view.setUint16(p + 6, 0, true);
  view.setUint16(p + 8, entries.length, true); view.setUint16(p + 10, entries.length, true);
  view.setUint32(p + 12, p - centralStart, true); view.setUint32(p + 16, centralStart, true); view.setUint16(p + 20, 0, true);
  return out;
}

/* ------------------------------------------------------------------ */
/* Phase kits                                                           */
/* ------------------------------------------------------------------ */

const CAPSTONE_LEADS_CSV = 'name,status\nAda,new\n,new\nNoor,contacted\n';
const CAPSTONE_SCHEMA_SQL = "CREATE TABLE leads (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  status TEXT NOT NULL DEFAULT 'new'\n);\nINSERT INTO leads (name, status) VALUES ('Ada', 'new'), ('Noor', 'new'), ('Kai', 'contacted');\n";

const CAPSTONE_PHASE_KITS = [
  {
    runner: 'browser', main: 'app.js',
    checks: ['The name field has a label', 'Submitting Ada adds one row', 'A blank name adds nothing', 'Names are inserted as text, not HTML', 'Focus returns to the name field', 'The page fits a 375px wide screen'],
    files: {
      'index.html': '<main>\n  <h1>Leads</h1>\n  <form id="lead-form">\n    <label for="lead-name">Lead name</label>\n    <input id="lead-name" autocomplete="off">\n    <button>Add lead</button>\n  </form>\n  <ul id="leads"></ul>\n</main>\n<script src="app.js"></script>\n',
      'app.js': "const form = document.querySelector('#lead-form');\nconst input = document.querySelector('#lead-name');\nconst list = document.querySelector('#leads');\n\nform.addEventListener('submit', event => {\n  event.preventDefault();\n  // TODO: trim the name, ignore blanks, append an <li> using textContent,\n  // clear the field and return focus to it.\n});\n",
      'styles.css': 'body { font: 16px system-ui; margin: 16px; }\nform { display: flex; gap: 8px; flex-wrap: wrap; }\ninput { flex: 1 1 12rem; min-width: 0; }\n'
    },
    reference: {
      'app.js': "const form = document.querySelector('#lead-form');\nconst input = document.querySelector('#lead-name');\nconst list = document.querySelector('#leads');\n\nform.addEventListener('submit', event => {\n  event.preventDefault();\n  const name = input.value.trim();\n  if (name) {\n    const item = document.createElement('li');\n    item.textContent = name;\n    list.append(item);\n  }\n  input.value = '';\n  input.focus();\n});\n"
    }
  },
  {
    runner: 'browser+sql', main: 'app.js',
    checks: ['filterLeads is a function', 'The new filter returns Ada and Noor', 'Filtering returns a new array and leaves the input unchanged', 'An empty list gives zero matches', 'query.sql returns the same names as filterLeads', 'leads.ts types id, name and a status union'],
    files: {
      'app.js': "const leads = [\n  { id: 1, name: 'Ada', status: 'new' },\n  { id: 2, name: 'Noor', status: 'new' },\n  { id: 3, name: 'Kai', status: 'contacted' }\n];\n\nfunction filterLeads(list, status) {\n  // TODO: return a new array with only the leads that have this status.\n  return list;\n}\n",
      'leads.ts': '// TODO: describe one lead record.\nexport type Lead = {\n  id: number;\n  name: string;\n};\n',
      'query.sql': '-- TODO: return the names of new leads, in id order.\nSELECT name FROM leads;\n',
      'schema.sql': CAPSTONE_SCHEMA_SQL
    },
    reference: {
      'app.js': "const leads = [\n  { id: 1, name: 'Ada', status: 'new' },\n  { id: 2, name: 'Noor', status: 'new' },\n  { id: 3, name: 'Kai', status: 'contacted' }\n];\n\nfunction filterLeads(list, status) {\n  return list.filter(lead => lead.status === status);\n}\n",
      'leads.ts': "export type LeadStatus = 'new' | 'contacted' | 'won' | 'lost';\n\nexport type Lead = {\n  id: number;\n  name: string;\n  status: LeadStatus;\n};\n",
      'query.sql': "SELECT name FROM leads WHERE status = 'new' ORDER BY id;\n"
    }
  },
  {
    runner: 'static', main: 'App.jsx',
    checks: ['LeadForm, LeadFilters and LeadList components exist', 'Rows use a stable key from lead.id', 'LeadList receives leads through props and keeps no list state', 'The filtered list is derived during render', 'The list shows an empty state'],
    files: {
      'App.jsx': 'import { useState } from "react";\n\nexport default function App() {\n  const [leads, setLeads] = useState([\n    { id: 1, name: "Ada", status: "new" },\n    { id: 2, name: "Kai", status: "contacted" }\n  ]);\n  // TODO: split into LeadForm, LeadFilters and LeadList.\n  return <ul>{leads.map((lead, index) => <li key={index}>{lead.name}</li>)}</ul>;\n}\n'
    },
    reference: {
      'App.jsx': 'import { useState } from "react";\n\nfunction LeadForm({ onAdd }) {\n  const [name, setName] = useState("");\n  return <form onSubmit={e => { e.preventDefault(); if (name.trim()) onAdd(name.trim()); setName(""); }}>\n    <label htmlFor="name">Lead name</label>\n    <input id="name" value={name} onChange={e => setName(e.target.value)} />\n    <button>Add lead</button>\n  </form>;\n}\n\nfunction LeadFilters({ status, onChange }) {\n  return <select aria-label="Status" value={status} onChange={e => onChange(e.target.value)}>\n    <option value="all">All</option><option value="new">New</option><option value="contacted">Contacted</option>\n  </select>;\n}\n\nfunction LeadList({ leads }) {\n  if (!leads.length) return <p>No leads match this filter.</p>;\n  return <ul>{leads.map(lead => <li key={lead.id}>{lead.name}</li>)}</ul>;\n}\n\nexport default function App() {\n  const [leads, setLeads] = useState([{ id: 1, name: "Ada", status: "new" }]);\n  const [status, setStatus] = useState("all");\n  const visible = status === "all" ? leads : leads.filter(l => l.status === status);\n  const add = name => setLeads(list => [...list, { id: Date.now(), name, status: "new" }]);\n  return <main>\n    <LeadForm onAdd={add} />\n    <LeadFilters status={status} onChange={setStatus} />\n    <LeadList leads={visible} />\n  </main>;\n}\n'
    }
  },
  {
    runner: 'node', main: 'server.js',
    checks: ['POST /leads with a name returns 201 and an id', 'GET /leads lists the created lead', 'POST /leads with a blank name returns 400', 'A rejected request creates no lead'],
    files: {
      'server.js': 'import express from "express";\n\nconst app = express();\napp.use(express.json());\nconst leads = [];\n\napp.get("/leads", (req, res) => {\n  res.json(leads);\n});\n\napp.post("/leads", (req, res) => {\n  // TODO: validate name, assign an id, store the lead and return 201.\n  res.status(501).json({ error: "Not implemented" });\n});\n\napp.listen(3000);\nexport { app };\n'
    },
    reference: {
      'server.js': 'import express from "express";\n\nconst app = express();\napp.use(express.json());\nconst leads = [];\nlet nextId = 1;\n\napp.get("/leads", (req, res) => {\n  res.json(leads);\n});\n\napp.post("/leads", (req, res) => {\n  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";\n  if (!name) return res.status(400).json({ error: "name is required" });\n  const lead = { id: nextId++, name, status: req.body.status || "new" };\n  leads.push(lead);\n  res.status(201).json(lead);\n});\n\napp.listen(3000);\nexport { app };\n'
    }
  },
  {
    runner: 'python', main: 'importer.py',
    checks: ['POST /preview returns 200 with 2 valid and 1 skipped rows', 'The preview makes no writes', 'Importing submits 2 leads with a timeout', 'A header-only file imports nothing'],
    files: {
      'importer.py': 'import csv\nimport requests\n\nAPI_URL = "http://localhost:3000/leads"\n\ndef read_rows(path):\n    """Return (valid_rows, skipped_count)."""\n    # TODO: read the CSV, keep rows whose name is not blank.\n    return [], 0\n\ndef import_csv(path, dry_run=True):\n    valid, skipped = read_rows(path)\n    # TODO: when dry_run is False, post each valid row with a timeout.\n    return {"accepted": len(valid), "skipped": skipped}\n',
      'app.py': 'from fastapi import FastAPI\nfrom importer import import_csv\n\napp = FastAPI()\n\n@app.post("/preview")\ndef preview():\n    return import_csv("leads.csv", dry_run=True)\n',
      'leads.csv': CAPSTONE_LEADS_CSV
    },
    reference: {
      'importer.py': 'import csv\nimport requests\n\nAPI_URL = "http://localhost:3000/leads"\n\ndef read_rows(path):\n    valid, skipped = [], 0\n    with open(path, newline="") as handle:\n        for row in csv.DictReader(handle):\n            name = (row.get("name") or "").strip()\n            if name:\n                valid.append({"name": name, "status": (row.get("status") or "new").strip()})\n            else:\n                skipped += 1\n    return valid, skipped\n\ndef import_csv(path, dry_run=True):\n    valid, skipped = read_rows(path)\n    if not dry_run:\n        for row in valid:\n            requests.post(API_URL, json=row, timeout=5)\n    return {"accepted": len(valid), "skipped": skipped}\n'
    }
  },
  {
    runner: 'static', main: 'Dockerfile',
    checks: ['Dependencies install before the source is copied', 'The image declares a health check against /ready', 'The server exposes /ready and reports 503 when the database is down', 'CI runs the API and importer tests', 'Deploy waits for the test job'],
    files: {
      'Dockerfile': 'FROM node:22-alpine\nWORKDIR /app\nCOPY . .\nRUN npm ci\nCMD ["node", "server.js"]\n',
      'server.js': 'import express from "express";\nimport { db } from "./db.js";\n\nconst app = express();\n// TODO: add GET /ready that checks the database connection.\napp.listen(process.env.PORT || 3000);\n',
      '.github/workflows/ci.yml': 'name: ci\non: [push]\njobs:\n  deploy:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: ./deploy.sh staging\n'
    },
    reference: {
      'Dockerfile': 'FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nHEALTHCHECK CMD wget -qO- http://localhost:3000/ready || exit 1\nCMD ["node", "server.js"]\n',
      'server.js': 'import express from "express";\nimport { db } from "./db.js";\n\nconst app = express();\napp.get("/ready", async (req, res) => {\n  try {\n    await db.query("SELECT 1");\n    res.json({ ready: true });\n  } catch {\n    res.status(503).json({ ready: false });\n  }\n});\napp.listen(process.env.PORT || 3000);\n',
      '.github/workflows/ci.yml': 'name: ci\non: [push]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci\n      - run: npm test\n      - run: pip install -r requirements.txt && pytest\n  deploy:\n    needs: test\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: ./deploy.sh staging\n'
    }
  },
  {
    runner: 'sql', main: 'index.sql',
    checks: ['The status query uses an index instead of a full scan', 'The restored table has the same row count', 'The restored table has the same sampled ids', 'The runbook covers backup, restore and verification with a measured time'],
    files: {
      'index.sql': '-- TODO: add an index that lets this query avoid a full scan:\n-- SELECT * FROM leads WHERE status = \'new\';\n',
      'backup.sql': '-- TODO: copy every lead into leads_restore.\nCREATE TABLE leads_restore (id INTEGER PRIMARY KEY, name TEXT, status TEXT);\n',
      'runbook.md': '# Lead tracker runbook\n\n## Backup\n\nTODO\n'
    },
    reference: {
      'index.sql': 'CREATE INDEX idx_leads_status ON leads(status);\n',
      'backup.sql': 'CREATE TABLE leads_restore (id INTEGER PRIMARY KEY, name TEXT, status TEXT);\nINSERT INTO leads_restore (id, name, status) SELECT id, name, status FROM leads;\n',
      'runbook.md': '# Lead tracker runbook\n\n## Backup\n\nRun backup.sql against staging.\n\n## Restore\n\nLoad the backup into a fresh database and point staging-2 at it. Last restore took 42 seconds.\n\n## Verify\n\nCompare row counts and three sampled ids between the original and restored data.\n'
    }
  }
];

/* ------------------------------------------------------------------ */
/* Pure check evaluators (shared by the browser and the tests)          */
/* ------------------------------------------------------------------ */

function capResult(name, pass, detail = '') { return { name, pass: Boolean(pass), detail: String(detail || '') }; }

function componentBody(source, name) {
  const re = new RegExp('(?:function\\s+' + name + '\\s*\\(|const\\s+' + name + '\\s*(?::[^=\\n]+)?=)');
  const m = re.exec(source);
  if (!m) return null;
  const rest = source.slice(m.index + m[0].length);
  const next = rest.search(/\n(?:export\s+)?(?:default\s+)?(?:function\s+[A-Z]|const\s+[A-Z]\w*\s*(?::[^=\n]+)?=)/);
  return next < 0 ? rest : rest.slice(0, next);
}

function extractParamHead(list) {
  const trimmed = String(list || '').trimStart();
  const start = trimmed.startsWith('(') ? 1 : 0;
  let depth = 1;
  for (let i = start; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (ch === '(') depth++;
    else if (ch === ')') {
      depth--;
      if (depth === 0) return trimmed.slice(start, i);
    } else if (!trimmed.startsWith('(') && trimmed.slice(i, i + 2) === '=>' && depth === 1) {
      return trimmed.slice(start, i);
    }
  }
  return '';
}

function receivesLeadsProp(list) {
  if (!list) return false;
  const head = extractParamHead(list).trim();
  if (/^\{[^}]*\bleads\b[^}]*\}(?:\s*:[\s\S]*)?$/.test(head)) return true;
  return /^props(?:\s*:[\s\S]*)?$/.test(head) && /\bprops\.leads\b/.test(list);
}

function reactStructureChecks(source) {
  const src = String(source || '');
  const names = ['LeadForm', 'LeadFilters', 'LeadList'];
  const missing = names.filter(n => componentBody(src, n) === null);
  const list = componentBody(src, 'LeadList') || '';
  const app = componentBody(src, 'App') || src;
  return [
    capResult('LeadForm, LeadFilters and LeadList components exist', !missing.length, missing.length ? 'Missing: ' + missing.join(', ') : ''),
    capResult('Rows use a stable key from lead.id', /key=\{\s*\w+\.id\s*\}/.test(src) && !/key=\{\s*(?:index|i|idx)\s*\}/.test(src), /key=\{\s*(?:index|i|idx)\s*\}/.test(src) ? 'An index key moves row state when the list is sorted.' : ''),
    capResult('LeadList receives leads through props and keeps no list state', receivesLeadsProp(list) && !/useState\(/.test(list), list ? '' : 'LeadList not found.'),
    capResult('The filtered list is derived during render', /\.filter\(/.test(app) && !/\[\s*(?:filtered|visible)\w*\s*,\s*set/i.test(src), /\[\s*(?:filtered|visible)\w*\s*,\s*set/i.test(src) ? 'Keep the filtered list out of state; compute it from leads and the filter.' : ''),
    capResult('The list shows an empty state', /\.length\s*(?:===\s*0|<\s*1)|!\s*\w+\.length/.test(list || src) && /No leads/i.test(src))
  ];
}

function releaseChecks(files) {
  const dockerfile = String(files['Dockerfile'] || '');
  const server = String(files['server.js'] || '');
  const ci = String(files['.github/workflows/ci.yml'] || '');
  let depsFirst = false, detail = '';
  if (typeof dockerCacheAnalysis === 'function') {
    const analysis = dockerCacheAnalysis(dockerfile, ['server.js']);
    const install = analysis.layers.find(l => /^RUN\s+npm\s+(ci|install)/i.test(l.text));
    depsFirst = Boolean(install && install.cached);
    detail = depsFirst ? '' : 'A source edit invalidates the npm install layer' + (analysis.firstInvalidLine ? ' (cache breaks at line ' + analysis.firstInvalidLine + ').' : '.');
  } else {
    const lines = dockerfile.split('\n');
    const install = lines.findIndex(l => /^RUN\s+npm\s+(ci|install)/i.test(l.trim()));
    const copyAll = lines.findIndex(l => /^COPY\s+\.\s+\.?/i.test(l.trim()));
    depsFirst = install >= 0 && copyAll > install;
  }
  const jobs = {};
  let current = null;
  for (const line of ci.split('\n')) {
    const job = line.match(/^ {2}([\w-]+):\s*$/);
    if (job) { current = job[1]; jobs[current] = ''; continue; }
    if (current) jobs[current] += line + '\n';
  }
  const testJob = Object.entries(jobs).find(([, body]) => /run:\s*.*\b(npm (run )?test|pytest|vitest|jest)\b/.test(body));
  const deployJob = Object.entries(jobs).find(([, body]) => /deploy/i.test(body));
  const needs = deployJob && testJob && new RegExp('needs:\\s*\\[?[^\\n]*\\b' + testJob[0] + '\\b').test(deployJob[1]);
  return [
    capResult('Dependencies install before the source is copied', depsFirst, detail),
    capResult('The image declares a health check against /ready', /^HEALTHCHECK\b[^\n]*\/ready/im.test(dockerfile)),
    capResult('The server exposes /ready and reports 503 when the database is down', /\.get\(\s*["'`]\/ready["'`]/.test(server) && /status\(\s*503\s*\)/.test(server)),
    capResult('CI runs the API and importer tests', Boolean(testJob) && /\bnpm (run )?test\b/.test(testJob?.[1] || '') && /\bpytest\b/.test(testJob?.[1] || '')),
    capResult('Deploy waits for the test job', Boolean(needs), deployJob && !needs ? 'Add needs: ' + (testJob?.[0] || 'test') + ' to the deploy job.' : '')
  ];
}

function runbookCheck(markdown) {
  const md = String(markdown || '');
  const sections = ['backup', 'restore', 'verify'].filter(s => new RegExp('^#{1,3}\\s*' + s, 'im').test(md));
  const timed = /\b\d+(?:\.\d+)?\s*(?:s|sec|secs|seconds|min|mins|minutes)\b/i.test(md);
  return capResult('The runbook covers backup, restore and verification with a measured time', sections.length === 3 && timed && !/\bTODO\b/.test(md),
    sections.length < 3 ? 'Missing sections: ' + ['backup', 'restore', 'verify'].filter(s => !sections.includes(s)).join(', ') : timed ? '' : 'Record how long the restore took.');
}

function leadsTypeCheck(source) {
  const src = String(source || '');
  return capResult('leads.ts types id, name and a status union', /\bid\s*:\s*number/.test(src) && /\bname\s*:\s*string/.test(src) && /\bstatus\s*:/.test(src) && /'new'\s*\||\|\s*'new'|"new"\s*\||\|\s*"new"/.test(src));
}

function gradeApiResponses(responses) {
  const json = r => (r?.json !== undefined ? r.json : (() => { try { return typeof r?.body === 'string' ? JSON.parse(r.body) : r?.body; } catch { return undefined; } })());
  const [created, list1, blank, list2] = responses || [];
  const lead = json(created);
  const listed = json(list1);
  const after = json(list2);
  return [
    capResult('POST /leads with a name returns 201 and an id', created?.status === 201 && lead && lead.id !== undefined, created ? 'Got ' + created.status : 'No response'),
    capResult('GET /leads lists the created lead', Array.isArray(listed) && listed.some(l => l && l.id === lead?.id && l.name === 'Ada')),
    capResult('POST /leads with a blank name returns 400', blank?.status === 400, blank ? 'Got ' + blank.status : 'No response'),
    capResult('A rejected request creates no lead', Array.isArray(listed) && listed.length > 0 && Array.isArray(after) && after.length === listed.length, Array.isArray(listed) && !listed.length ? 'Create a lead first so this check has something to compare.' : '')
  ];
}

const CAPSTONE_API_REQUESTS = [
  { method: 'POST', url: '/leads', body: { name: 'Ada' } },
  { method: 'GET', url: '/leads' },
  { method: 'POST', url: '/leads', body: { name: '   ' } },
  { method: 'GET', url: '/leads' }
];

/* ------------------------------------------------------------------ */
/* Python: FastAPI / requests shim + generated check program            */
/* ------------------------------------------------------------------ */

const PYODIDE_FASTAPI_SHIM = String.raw`
import sys, types, json as _json

class _Response:
    def __init__(self, status_code=200, data=None):
        self.status_code = status_code
        self._data = data
    def json(self):
        return self._data
    def raise_for_status(self):
        if self.status_code >= 400:
            raise RuntimeError(f"HTTP {self.status_code}")

_requests = types.ModuleType("requests")
_requests.sent = []
_requests.store = []
def _post(url, json=None, data=None, timeout=None, **kwargs):
    if timeout is None:
        raise RuntimeError("requests.post called without a timeout")
    _requests.sent.append({"url": url, "json": json, "timeout": timeout})
    lead = dict(json or {})
    lead["id"] = len(_requests.store) + 1
    _requests.store.append(lead)
    return _Response(201, lead)
def _get(url, timeout=None, **kwargs):
    return _Response(200, list(_requests.store))
_requests.post = _post
_requests.get = _get
_requests.Response = _Response
sys.modules["requests"] = _requests

_fastapi = types.ModuleType("fastapi")
class FastAPI:
    def __init__(self, **kwargs):
        self.routes = {}
    def _register(self, method, path):
        def decorator(fn):
            self.routes[(method, path)] = fn
            return fn
        return decorator
    def get(self, path, **kwargs):
        return self._register("GET", path)
    def post(self, path, **kwargs):
        return self._register("POST", path)
class HTTPException(Exception):
    def __init__(self, status_code, detail=None):
        super().__init__(detail)
        self.status_code = status_code
        self.detail = detail
_fastapi.FastAPI = FastAPI
_fastapi.HTTPException = HTTPException
sys.modules["fastapi"] = _fastapi

_testclient = types.ModuleType("fastapi.testclient")
class TestClient:
    def __init__(self, app):
        self.app = app
    def _call(self, method, path, json=None):
        fn = self.app.routes.get((method, path))
        if fn is None:
            return _Response(404, {"detail": "Not Found"})
        try:
            result = fn(json) if json is not None else fn()
        except HTTPException as error:
            return _Response(error.status_code, {"detail": error.detail})
        return _Response(200, result)
    def get(self, path):
        return self._call("GET", path)
    def post(self, path, json=None):
        return self._call("POST", path, json)
_testclient.TestClient = TestClient
_fastapi.testclient = _testclient
sys.modules["fastapi.testclient"] = _testclient
`;

function pythonCapstoneProgram(files, existingLeads = []) {
  const vfs = { ...files };
  const written = JSON.stringify(vfs);
  const prelude = 'import json as _cap_json, os as _cap_os, sys as _cap_sys, types as _cap_types\n' +
    '_cap_files = _cap_json.loads(' + JSON.stringify(written) + ')\n' +
    'for _name, _text in _cap_files.items():\n' +
    '    if _cap_os.path.dirname(_name):\n        _cap_os.makedirs(_cap_os.path.dirname(_name), exist_ok=True)\n' +
    '    with open(_name, "w", newline="") as _h:\n        _h.write(_text)\n' +
    'with open("header_only.csv", "w") as _h:\n    _h.write("name,status\\n")\n' +
    '_cap_sys.path.insert(0, ".")\n';
  // Load importer.py and app.py as real modules so "from importer import import_csv" works.
  const loader = '\nfor _mod in ("importer", "app"):\n    _cap_sys.modules.pop(_mod, None)\n' +
    'import importer\nimport app as _cap_app\nimport requests as _cap_requests\n' +
    '_cap_requests.store.extend(_cap_json.loads(' + JSON.stringify(JSON.stringify(existingLeads)) + '))\n' +
    'from fastapi.testclient import TestClient as _CapClient\n' +
    '_cap_preview = _CapClient(_cap_app.app).post("/preview")\n' +
    '_cap_preview_sent = len(_cap_requests.sent)\n' +
    '_cap_import = importer.import_csv("leads.csv", dry_run=False)\n' +
    '_cap_import_sent = list(_cap_requests.sent)\n' +
    '_cap_header = importer.import_csv("header_only.csv", dry_run=False)\n' +
    'print("CAPSTONE_STORE=" + _cap_json.dumps(_cap_requests.store))\n';
  const source = prelude + PYODIDE_FASTAPI_SHIM + loader;
  const tests = [
    'assert _cap_preview.status_code == 200 and _cap_preview.json() == {"accepted": 2, "skipped": 1}',
    'assert _cap_preview_sent == 0',
    'assert _cap_import["accepted"] == 2 and len(_cap_import_sent) == 2 and all(s["timeout"] for s in _cap_import_sent)',
    'assert _cap_header == {"accepted": 0, "skipped": 0}'
  ].join('\n');
  return { source, tests };
}

/* ------------------------------------------------------------------ */
/* Browser harness for phases 1 and 2                                   */
/* ------------------------------------------------------------------ */

function inlineCapstoneDocument(files) {
  let html = String(files['index.html'] || '<main></main>');
  const scripts = [];
  html = html.replace(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (_, src) => {
    scripts.push(src.trim().replace(/^(?:\.\/)+/, ''));
    return '';
  });
  html = html.replace(/<link\b[^>]*>/gi, '');
  if (!scripts.length && files['app.js']) scripts.push('app.js');
  const css = files['styles.css'] || '';
  const safe = text => String(text).replace(/<\/script/gi, '<\\/script');
  return { body: html, css, scripts: scripts.map(name => safe(files[name] || '')) };
}

function capstoneHarness(phaseIndex, runId) {
  const phase1 = `
    const form=document.querySelector('form'),input=document.querySelector('#lead-name')||form?.querySelector('input'),list=document.querySelector('#leads')||document.querySelector('ul,ol');
    ok('The name field has a label',input&&input.labels&&input.labels.length>0);
    if(!form||!input||!list)throw new Error('Expected a form, a name input and a list.');
    const submit=v=>{input.value=v;form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));};
    const rows=()=>list.querySelectorAll('li').length;
    submit('  Ada  ');ok('Submitting Ada adds one row',rows()===1&&list.querySelector('li')?.textContent.trim()==='Ada','Rows: '+rows());
    submit('   ');ok('A blank name adds nothing',rows()===1,'Rows: '+rows());
    submit('<b>Kai</b>');ok('Names are inserted as text, not HTML',rows()===2&&!list.querySelector('b'),list.querySelector('b')?'A <b> element was created.':'');
    ok('Focus returns to the name field',document.activeElement===input||window.__lastFocus===input);
    ok('The page fits a 375px wide screen',document.documentElement.scrollWidth<=380,'Page width '+document.documentElement.scrollWidth+'px');`;
  const phase2 = `
    ok('filterLeads is a function',typeof filterLeads==='function');
    const seed=[{id:1,name:'Ada',status:'new'},{id:2,name:'Noor',status:'new'},{id:3,name:'Kai',status:'contacted'}];
    const copy=JSON.stringify(seed);const result=filterLeads(seed,'new');
    ok('The new filter returns Ada and Noor',JSON.stringify((result||[]).map(l=>l.name))==='["Ada","Noor"]',JSON.stringify((result||[]).map(l=>l.name)));
    ok('Filtering returns a new array and leaves the input unchanged',result!==seed&&JSON.stringify(seed)===copy);
    const empty=filterLeads([],'new');ok('An empty list gives zero matches',Array.isArray(empty)&&empty.length===0);
    window.__names=(result||[]).map(l=>l.name);`;
  return `<script>
(function(){const R=[];const ok=(name,pass,detail)=>R.push({name,pass:!!pass,detail:detail||''});let errors=[];
addEventListener('error',e=>errors.push(e.message));
addEventListener('load',()=>setTimeout(()=>{try{if(errors.length)throw new Error(errors[0]);${phaseIndex === 0 ? phase1 : phase2}}catch(e){R.push({name:'The code runs without errors',pass:false,detail:String(e&&e.message||e)});}
parent.postMessage({capstoneRun:${JSON.stringify(runId)},results:R,names:window.__names||null},'*');},30));})();
<\/script>`;
}

function capstoneSrcdoc(phaseIndex, files, runId) {
  const { body, css, scripts } = inlineCapstoneDocument(files);
  const policy = "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'\">";
  // An unfocused frame does not move activeElement, so record focus() calls before the learner's code runs.
  const focusProbe = '<script>(function(){const f=HTMLElement.prototype.focus;HTMLElement.prototype.focus=function(){window.__lastFocus=this;return f.apply(this,arguments);};})();<\/script>';
  return policy + focusProbe + '<style>' + String(css).replace(/<\/style/gi, '') + '</style>' + body + scripts.map(s => '<script>' + s + '<\/script>').join('') + capstoneHarness(phaseIndex, runId);
}

/* ------------------------------------------------------------------ */
/* Runners                                                              */
/* ------------------------------------------------------------------ */

function runWorkerOnce(url, message, { timeoutMs = 20000, signal, accept = data => !data.trace && !data.ready } = {}) {
  return new Promise(resolve => {
    let worker;
    try { worker = new Worker(url); } catch (error) { resolve({ error: String(error?.message || error) }); return; }
    const finish = value => { clearTimeout(timer); worker.terminate(); resolve(value); };
    const timer = setTimeout(() => finish({ error: 'Timed out after ' + Math.round(timeoutMs / 1000) + ' s.' }), timeoutMs);
    signal?.addEventListener?.('abort', () => finish({ error: 'Stopped.' }), { once: true });
    worker.onerror = event => finish({ error: event?.message || 'Worker failed to start.' });
    worker.onmessage = ({ data }) => { if (accept(data)) finish(data); };
    worker.postMessage(message);
  });
}

function runCapstoneFrame(phaseIndex, files, frame, signal) {
  if (signal?.aborted) {
    return Promise.resolve({ results: [capResult('The page finished loading', false, 'Stopped.')] });
  }
  return new Promise(resolve => {
    const runId = 'cap-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    const addMsg = typeof window !== 'undefined' && typeof window.addEventListener === 'function' ? window.addEventListener.bind(window) : addEventListener;
    const removeMsg = typeof window !== 'undefined' && typeof window.removeEventListener === 'function' ? window.removeEventListener.bind(window) : removeEventListener;
    let settled = false;
    let timer = null;
    function finish(payload) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      timer = null;
      removeMsg('message', onMessage);
      signal?.removeEventListener?.('abort', onAbort);
      resolve(payload);
    }
    function onAbort() {
      finish({ results: [capResult('The page finished loading', false, 'Stopped.')] });
    }
    function onMessage(event) {
      if (event.source !== frame?.contentWindow || event.data?.capstoneRun !== runId) return;
      finish(event.data);
    }
    timer = setTimeout(() => {
      finish({ results: [capResult('The page finished loading', false, 'No result after 5 s. Check for an infinite loop.')] });
    }, 5000);
    addMsg('message', onMessage, signal ? { signal } : undefined);
    signal?.addEventListener?.('abort', onAbort, { once: true });
    if (frame) frame.srcdoc = capstoneSrcdoc(phaseIndex, files, runId);
  });
}

function readCapstoneLeads() {
  try { const v = JSON.parse(localStorage.getItem(CAPSTONE_LEADS_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
function writeCapstoneLeads(leads) {
  try { localStorage.setItem(CAPSTONE_LEADS_KEY, JSON.stringify(leads.slice(0, 500))); } catch {}
}

async function runPhaseAcceptanceChecks(phaseIndex, files, ctx = {}) {
  const kit = CAPSTONE_PHASE_KITS[phaseIndex];
  const signal = ctx.signal;
  if (!kit) return [];
  if (phaseIndex === 0) return (await runCapstoneFrame(0, files, ctx.frame, signal)).results;
  if (phaseIndex === 1) {
    const reply = await runCapstoneFrame(1, files, ctx.frame, signal);
    const sql = await runWorkerOnce('sql-trace-worker.js', { seed: files['schema.sql'] || CAPSTONE_SCHEMA_SQL, source: files['query.sql'] || '', quiet: true }, { signal });
    const rows = (sql.result || []).map(r => r[0]);
    const expected = reply.names || ['Ada', 'Noor'];
    return [...reply.results,
      capResult('query.sql returns the same names as filterLeads', !sql.error && JSON.stringify(rows) === JSON.stringify(expected), sql.error || 'Query returned ' + JSON.stringify(rows)),
      leadsTypeCheck(files['leads.ts'])];
  }
  if (phaseIndex === 2) return reactStructureChecks(files['App.jsx']);
  if (phaseIndex === 3) {
    const reply = await runWorkerOnce('node-worker.js', { source: files['server.js'] || '', testCase: { requests: CAPSTONE_API_REQUESTS }, execTimeoutMs: 4000 }, { signal });
    if (reply.error && !reply.responses?.length) return [capResult('The server starts', false, reply.error)];
    const results = gradeApiResponses(reply.responses);
    if (results.every(r => r.pass)) {
      const listed = reply.responses[1]?.json ?? JSON.parse(reply.responses[1]?.body || '[]');
      writeCapstoneLeads(listed);
    }
    return results;
  }
  if (phaseIndex === 4) {
    const { source, tests } = pythonCapstoneProgram(files, readCapstoneLeads());
    const reply = await runWorkerOnce('python-worker.js', { source, tests, sample: '', trace: false }, { signal, timeoutMs: 90000 });
    const lines = String(reply.text || reply.error || '').split('\n').filter(l => /^(Passed|Try again) · /.test(l));
    if (!lines.length) return [capResult('importer.py and app.py run in Python', false, String(reply.text || reply.error || 'No output').slice(0, 400))];
    const out = kit.checks.map((name, i) => capResult(name, /^Passed/.test(lines[i] || ''), (lines[i] || '').replace(/^(Passed|Try again) · /, '')));
    const store = String(reply.text || '').match(/^CAPSTONE_STORE=(.*)$/m);
    if (store && out.every(r => r.pass)) { try { writeCapstoneLeads(JSON.parse(store[1])); } catch {} }
    return out;
  }
  if (phaseIndex === 5) return releaseChecks(files);
  if (phaseIndex === 6) {
    const seed = (typeof LEADS_EXPLAIN_SEED === 'string' ? LEADS_EXPLAIN_SEED : CAPSTONE_SCHEMA_SQL);
    const plan = await runWorkerOnce('sql-trace-worker.js', { seed, source: (files['index.sql'] || '') + "\nSELECT * FROM leads WHERE status = 'new';", explain: true, quiet: true }, { signal });
    const restore = await runWorkerOnce('sql-trace-worker.js', { seed, source: (files['backup.sql'] || '') + '\nSELECT (SELECT count(*) FROM leads), (SELECT count(*) FROM leads_restore), (SELECT group_concat(id) FROM (SELECT id FROM leads_restore WHERE id IN (1, 500, 1000) ORDER BY id));', quiet: true }, { signal });
    const [count, restored, sample] = restore.result?.[0] || [];
    return [
      capResult('The status query uses an index instead of a full scan', (plan.plan || []).some(p => /USING (?:COVERING )?INDEX/.test(p)), plan.error || (plan.plan || []).join('; ')),
      capResult('The restored table has the same row count', !restore.error && count > 0 && count === restored, restore.error || `${restored ?? 0} of ${count ?? 0} rows restored`),
      capResult('The restored table has the same sampled ids', sample === '1,500,1000', sample ? 'Sampled ids: ' + sample : ''),
      runbookCheck(files['runbook.md'])
    ];
  }
  return [];
}

/* ------------------------------------------------------------------ */
/* Workspace UI                                                         */
/* ------------------------------------------------------------------ */

function loadCapstoneFiles(phaseIndex) {
  const kit = CAPSTONE_PHASE_KITS[phaseIndex];
  try {
    const saved = JSON.parse(localStorage.getItem(capstoneFilesKey(phaseIndex)) || 'null');
    if (saved && typeof saved === 'object') return { ...kit.files, ...saved };
  } catch {}
  return { ...kit.files };
}

function renderCapstoneWorkspace(phaseIndex) {
  const kit = CAPSTONE_PHASE_KITS[phaseIndex];
  if (!kit) return '';
  const names = Object.keys(kit.files);
  const id = 'cap-' + phaseIndex;
  return `<section class="capstone" data-capstone="${phaseIndex}" aria-labelledby="${id}-title">
    <div class="capstone-head"><h3 id="${id}-title">Workspace</h3><span class="capstone-runner">${{ browser: 'Runs in a sandboxed preview', 'browser+sql': 'Preview + SQLite', static: 'Structure checks', node: 'Simulated Node.js', python: 'Python (Pyodide)', sql: 'SQLite' }[kit.runner]}</span></div>
    <div class="capstone-tabs" role="tablist" aria-label="Project files">${names.map((name, i) => `<button type="button" role="tab" id="${id}-tab-${i}" aria-controls="${id}-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-cap-file="${capEscape(name)}">${capEscape(name)}</button>`).join('')}</div>
    <div id="${id}-panel" role="tabpanel" aria-labelledby="${id}-tab-0"><label class="visually-hidden" for="${id}-editor">Edit file</label><textarea id="${id}-editor" class="capstone-editor" spellcheck="false" rows="14"></textarea></div>
    <div class="actions capstone-actions"><button type="button" class="primary" data-cap-run>Run acceptance checks</button><button type="button" class="secondary" data-cap-zip>Download phase starter (.zip)</button><button type="button" class="secondary" data-cap-compare>Compare with reference</button><button type="button" class="secondary" data-cap-reset>Reset files</button></div>
    ${kit.runner.startsWith('browser') ? `<iframe class="capstone-frame" sandbox="allow-scripts allow-forms" title="Milestone ${phaseIndex + 1} preview at 375px"></iframe>` : ''}
    <ol class="capstone-results" aria-live="polite">${kit.checks.map(c => `<li class="pending"><span aria-hidden="true">○</span> ${capEscape(c)}</li>`).join('')}</ol>
    <p class="capstone-status" role="status"></p><div class="capstone-compare"></div></section>`;
}

function downloadBytes(bytes, filename, type) {
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function bindCapstoneWorkspace(root, phaseIndex, options = {}) {
  const kit = CAPSTONE_PHASE_KITS[phaseIndex];
  const signal = options?.signal ?? (typeof currentRouteSignal === 'function' ? currentRouteSignal() : undefined);
  if (!kit || !root || signal?.aborted) return;
  let files = loadCapstoneFiles(phaseIndex);
  let current = Object.keys(kit.files)[0];
  let editorApi = null;
  const editor = root.querySelector('.capstone-editor');
  const tabs = [...root.querySelectorAll('[data-cap-file]')];
  const status = root.querySelector('.capstone-status');
  const results = root.querySelector('.capstone-results');
  const save = () => { try { localStorage.setItem(capstoneFilesKey(phaseIndex), JSON.stringify(files)); } catch {} };
  const show = name => {
    current = name;
    editor.value = files[name] ?? '';
    for (const tab of tabs) {
      const on = tab.dataset.capFile === name;
      tab.setAttribute('aria-selected', String(on)); tab.tabIndex = on ? 0 : -1;
      if (on) root.querySelector('[role=tabpanel]').setAttribute('aria-labelledby', tab.id);
    }
    const compareBox = root.querySelector('.capstone-compare');
    if (compareBox) compareBox.innerHTML = '';
    editorApi?.clearError?.();
    editorApi?.updateGutter?.();
  };
  const on = (el, type, fn) => el?.addEventListener(type, fn, signal ? { signal } : undefined);
  tabs.forEach((tab, i) => {
    on(tab, 'click', () => show(tab.dataset.capFile));
    on(tab, 'keydown', e => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus(); show(next.dataset.capFile);
    });
  });
  on(editor, 'input', () => { files[current] = editor.value; save(); });
  show(current);
  if (typeof enhanceCodeEditor === 'function') {
    try { editorApi = enhanceCodeEditor(editor, { starter: kit.files[current], onRun: () => root.querySelector('[data-cap-run]').click(), statusEl: status, showReset: false, signal }); } catch {}
  }
  editorApi?.clearError?.();
  editorApi?.updateGutter?.();
  on(root.querySelector('[data-cap-reset]'), 'click', () => {
    files = { ...kit.files }; save(); show(current);
    editorApi?.clearError?.();
    editorApi?.updateGutter?.();
    status.textContent = 'Files reset to the milestone starter.';
  });
  on(root.querySelector('[data-cap-zip]'), 'click', () => {
    const zip = createZipArchive(Object.entries(files).map(([name, content]) => ({ name: 'lead-tracker-phase-' + (phaseIndex + 1) + '/' + name, content })), { date: new Date() });
    downloadBytes(zip, 'lead-tracker-phase-' + (phaseIndex + 1) + '.zip', 'application/zip');
    status.textContent = 'Downloaded ' + Object.keys(files).length + ' files.';
  });
  on(root.querySelector('[data-cap-compare]'), 'click', () => {
    const ref = kit.reference?.[current];
    const box = root.querySelector('.capstone-compare');
    if (!ref) { box.innerHTML = '<p class="sim-meta">This file has no reference version.</p>'; return; }
    box.innerHTML = typeof renderDiffMarkup === 'function' ? renderDiffMarkup(files[current], ref) : '<pre>' + capEscape(ref) + '</pre>';
    if (typeof bindDiffToggle === 'function') bindDiffToggle(box);
  });
  on(root.querySelector('[data-cap-run]'), 'click', async () => {
    const button = root.querySelector('[data-cap-run]');
    button.disabled = true;
    status.textContent = kit.runner === 'python' ? 'Starting Python… the first run downloads the runtime and can take a while.' : 'Running checks…';
    for (const li of results.children) li.className = 'running';
    try {
      const out = await runPhaseAcceptanceChecks(phaseIndex, files, { frame: root.querySelector('.capstone-frame'), signal });
      if (signal?.aborted) return;
      results.innerHTML = out.map(r => `<li class="${r.pass ? 'pass' : 'fail'}"><span aria-hidden="true">${r.pass ? '✓' : '✕'}</span> <span class="visually-hidden">${r.pass ? 'Passed:' : 'Failed:'}</span> ${capEscape(r.name)}${r.detail && !r.pass ? `<small>${capEscape(r.detail)}</small>` : ''}</li>`).join('');
      const passed = out.filter(r => r.pass).length;
      status.textContent = `${passed} of ${out.length} checks passed.` + (passed === out.length ? ' You can mark this milestone as verified.' : '');
      options.onResult?.(passed === out.length, out);
    } catch (error) {
      if (!signal?.aborted) status.textContent = 'Checks could not run: ' + (error?.message || error);
    } finally { if (!signal?.aborted) button.disabled = false; }
  });
}
