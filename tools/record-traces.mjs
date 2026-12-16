// Runs every predicted snippet for real and saves what each line did in lesson-traces.js.
// Run it after changing a question:  node tools/record-traces.mjs
// It needs Python with pandas and SQLAlchemy, a browser for the React lessons and JDK 21 or newer for the Java lessons.
// The tests fail when a saved recording no longer matches its snippet.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { traceNotes } from './trace-notes.mjs';
import { loadCurriculumContext, createBrowserStubs } from '../tests/helpers/load-site.mjs';

const ROOT = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, ROOT), 'utf8');
const MAX_FRAMES = 40;

// ---------------------------------------------------------------------------
// JavaScript
// ---------------------------------------------------------------------------
const tools = vm.createContext({ console });
vm.runInContext(read('vendor/acorn/acorn.js'), tools);
vm.runInContext(read('code-recorder.js') + ';globalThis.instrument=instrumentJavaScript;globalThis.bindingNames=traceBindingNames;globalThis.acorn=acorn;', tools);

async function recordJavaScript(code) {
  const steps = [], ids = new Map();
  let out = '', reading = false;
  // Names declared at the top of the snippet belong to the outer box, the rest to the running function.
  const ast = tools.acorn.parse(`async function solve(input){\n${code}\n}`, { ecmaVersion: 'latest', locations: true });
  const outer = new Set(), functions = [];
  const collect = (pattern, into) => { const set = new Set(); tools.bindingNames(pattern, set); set.forEach(n => into.add(n)); };
  ast.body[0].body.body.forEach(n => collect(n, outer));
  (function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(walk);
    if (/Function/.test(node.type || '')) { const own = new Set(); node.params.forEach(p => collect(p, own)); functions.push({ line: node.loc.start.line - 1, own }); }
    for (const key in node) if (key !== 'loc') walk(node[key]);
  })(ast.body[0].body);
  const show = v => {
    if (v === null || typeof v !== 'object') return typeof v === 'string' ? v : String(v);
    try { return JSON.stringify(v); } catch { return v.constructor?.name === 'Timeout' ? 'a timer' : 'an object'; }
  };
  function snapshot(readers) {
    const heap = {};
    function value(v, depth = 0) {
      if (typeof v === 'string') return JSON.stringify(v.length > 58 ? v.slice(0, 57) + '…' : v);
      if (typeof v === 'function') return 'a function';
      if (v === null || typeof v !== 'object') return String(v);
      const known = Object.prototype.toString.call(v).slice(8, -1);
      const tag = /^(Array|Object|Promise|RegExp|Date|Error|Generator|WeakMap|Map|Set|URL|URLSearchParams|Uint8Array)$/.test(known) ? known : 'Object';
      if (v.constructor?.name === 'Timeout') { if (!ids.has(v)) ids.set(v, ids.size + 1); return 'timer ' + [...ids.keys()].filter(x => x.constructor?.name === 'Timeout').indexOf(v).toString().replace(/\d+/, n => Number(n) + 1); }
      const name = Array.isArray(v) ? 'array' : tag === 'Object' ? (typeof v.constructor === 'function' && v.constructor.name !== 'Object' ? v.constructor.name : 'object') : tag;
      if (depth > 3 || ['Promise', 'RegExp', 'Date', 'Error', 'Generator', 'WeakMap'].includes(tag)) return tag === 'RegExp' ? String(v) : tag === 'Error' ? `${v.name}: ${v.message}` : tag === 'Promise' ? 'a promise' : tag === 'Generator' ? 'a paused generator' : 'a ' + name;
      if (!ids.has(v)) ids.set(v, ids.size + 1);
      const id = ids.get(v);
      if (!(id in heap)) {
        heap[id] = null;
        const items = Array.isArray(v) ? [...v].map(x => value(x, depth + 1))
          : tag === 'Map' ? [...v].map(([k, x]) => [value(k, depth + 1), value(x, depth + 1)])
          : tag === 'Set' ? [...v].map(x => value(x, depth + 1))
          : Object.keys(v).map(k => [k, value(v[k], depth + 1)]);
        heap[id] = [name, items.length > 8 ? [...items.slice(0, 8), '…'] : items];
      }
      return { r: id };
    }
    const names = [];
    for (const [name, get] of readers) {
      let v;
      try { v = get(); } catch { continue; }
      if (typeof v === 'function' || name === 'input') continue;
      names.push([name, value(v)]);
    }
    return { names, heap };
  }
  const events = { 'Function entered': 'enter', Returned: 'return', Threw: 'raise', Yielded: 'yield', 'Condition evaluated': 'test', 'Loop iteration': 'loop', 'Loop update': 'loop' };
  const hook = {
    root: {},
    note(token, line, scope, caption, readers, value) {
      const event = events[caption] || 'line';
      if (event === 'enter' && scope === 'solve') return value;
      if (steps.length < 200 && !reading) {
        reading = true;
        const { names, heap } = snapshot(readers);
        reading = false;
        const top = names.filter(([n]) => outer.has(n)), inner = names.filter(([n]) => !outer.has(n));
        const inside = scope !== 'top level' && scope !== 'solve';
        const stack = inside ? [['', top], [scope, inner]] : [['', names]];
        const given = event === 'enter' ? [...(functions.find(f => f.line === line && [...f.own].every(n => names.some(x => x[0] === n)))?.own || [])] : undefined;
        steps.push({ line, event, value: typeof value === 'function' ? 'a function' : event === 'enter' ? scope : event === 'line' || event === 'loop' ? null : show(value), stack, given, heap, out });
        out = '';
      }
      return value;
    }
  };
  const all = [];
  const log = (...args) => { const text = args.map(show).join(' '); all.push(text); out += text + '\n'; };
  const source = tools.instrument(`async function solve(input){'use strict';\n${code}\n}`, '__r', { offset: -1 });
  const context = vm.createContext({ __r: hook, console: { log }, setTimeout, clearTimeout, setInterval, clearInterval, structuredClone, URL, queueMicrotask, AbortController, EventTarget, Event });
  vm.runInContext(source + ';globalThis.finished = solve({});', context);
  await Promise.race([context.finished, new Promise(r => setTimeout(r, 1500))]).catch(() => {});
  await new Promise(r => setTimeout(r, 700));
  if (out && steps.length) steps.push({ ...steps.at(-1), event: 'line', value: null, out });
  return { steps, out: all };
}

// ---------------------------------------------------------------------------
// Turn raw steps into the frames a learner sees, each with one plain sentence.
// ---------------------------------------------------------------------------
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function plain(value, heap, seen = []) {
  if (typeof value === 'string') return value;
  if (seen.includes(value.r)) return 'itself';
  seen = [...seen, value.r];
  const box = heap[value.r];
  if (!box) return 'the same object';
  const [type, items] = box;
  if (type === 'table') return 'a table with ' + (items.length - 1) + ' rows';
  const inner = items.map(i => Array.isArray(i) ? i.map(x => plain(x, heap, seen)).join(': ') : plain(i, heap, seen)).join(', ');
  const text = ['array', 'list', 'deque'].includes(type) ? `[${inner}]` : type === 'tuple' ? `(${inner})` : ['dict', 'set', 'object', 'map'].includes(type) ? `{${inner}}` : `${type}(${inner})`;
  return text.length > 70 ? `a ${type} with ${items.length} items` : text;
}
// Objects can contain themselves, so a box already being read is only named.
function resolve(value, heap, seen = []) {
  if (typeof value === 'string') return value;
  if (seen.includes(value.r)) return '#' + value.r;
  const inside = [...seen, value.r];
  return JSON.stringify(heap[value.r]?.[1]?.map(i => Array.isArray(i) ? i.map(x => resolve(x, heap, inside)) : resolve(i, heap, inside)));
}
function changes(prev, step) {
  const top = step.stack.at(-1);
  const list = [];
  for (const [at, [scope, names]] of step.stack.entries()) {
    const old = prev?.stack[at]?.[0] === scope ? new Map(prev.stack[at][1]) : new Map();
    for (const [name, value] of names) {
      const before = old.get(name);
      if (before === undefined) { if (scope === top[0]) list.push({ name, now: plain(value, step.heap), isNew: true }); }
      else if (resolve(before, prev.heap) !== resolve(value, step.heap)) list.push({ name, was: plain(before, prev.heap), now: plain(value, step.heap) });
    }
  }
  return list;
}
const and = list => list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list.at(-1);
const called = name => name === 'callback' ? 'The callback' : name === 'lambda' ? 'The lambda' : name + '()';
export function framesFrom(steps, code = '', notes = {}) {
  const lines = code.split('\n');
  const frames = [], used = {};
  let prev = null, seen = {};
  for (const step of steps) {
    const scope0 = step.stack.at(-1)[0];
    // Coming back from another function is not news: compare with the last time this one was on screen.
    const reference = prev && prev.stack.at(-1)[0] !== scope0 && step.event !== 'enter' ? seen[scope0] || prev : prev;
    const diff = changes(reference, step);
    seen[scope0] = step;
    const printed = step.out.trimEnd().split('\n').filter(Boolean);
    // A loop marker or a repeated line that changes nothing has nothing to show.
    const source = (lines[step.line - 1] || '').trim();
    const defines = source.match(/^(?:async )?(?:def|function\*?|class) +(\w+)/)?.[1];
    let note = notes[step.line];
    if (Array.isArray(note)) note = step.event === 'line' ? note[used[step.line] = (used[step.line] ?? -1) + 1] : null;
    if (step.event === 'raise' && step.value === 'StopIteration') continue;
    if (!diff.length && !printed.length && (step.event === 'loop' || step.event === 'line' && !note && (!defines || prev?.line === step.line || used['def ' + step.line]))) continue;
    if (defines) used['def ' + step.line] = true;
    const scope = step.stack.at(-1)[0];
    const own = step.stack.at(-1)[1];
    const parts = [];
    if (step.event === 'enter') {
      const given = step.given ? own.filter(([n]) => step.given.includes(n)) : own;
      parts.push(given.length ? `${called(step.value)} starts with ${and(given.map(([n, v]) => `${n} = ${plain(v, step.heap)}`))}.` : `${called(step.value)} starts.`);
    }
    else {
      const made = diff.filter(d => d.isNew), moved = diff.filter(d => !d.isNew);
      if (made.length) parts.push(made.map(d => `${d.name} is ${d.now}.`).join(' '));
      // Two names for one object change together, so say it once.
      for (const key of new Set(moved.map(d => d.was + '\n' + d.now))) {
        const group = moved.filter(d => d.was + '\n' + d.now === key);
        parts.push(`${and(group.map(d => d.name))} ${group.length > 1 ? 'are the same object. It changes' : 'changes'} from ${group[0].was} to ${group[0].now}.`);
      }
    }
    if (step.event === 'test') parts.push(`The test gives ${step.value}.`);
    if (step.event === 'return') parts.push(step.value === 'None' || step.value === 'undefined' ? `${scope ? called(scope) : 'The code'} ends without returning a value.` : `${scope ? called(scope) : 'This line'} returns ${step.value}.`);
    if (step.event === 'yield') parts.push(`${called(scope)} hands over ${step.value} and pauses.`);
    if (step.event === 'raise') parts.push(`${/^\w+$/.test(step.value) ? `This line raises ${step.value}.` : `This line throws ${step.value}.`}`);
    if (printed.length) parts.push(`Prints ${printed.join(', then ')}.`);
    if (note && step.event === 'line') parts.unshift(note);
    if (!parts.length) parts.push(source.startsWith('class') ? `Defines the class ${defines}.` : `Defines ${defines}(). Nothing inside it runs yet.`);
    frames.push({ n: step.line, say: parts.join(' '), s: step.stack, h: step.heap, ...(printed.length ? { o: printed } : {}) });
    prev = step;
  }
  return frames;
}

// One pause before a value changes. Both answers are values the program really had.
export function pauseFor(frames, code = '') {
  const lines = code.split('\n');
  let found = null;
  for (let i = frames.length - 1; i > 0; i--) {
    const was = frames[i - 1], now = frames[i];
    if (was.s.length !== now.s.length || was.s.at(-1)[0] !== now.s.at(-1)[0]) continue;
    const old = new Map(was.s.at(-1)[1]);
    if (now.n === was.n) continue;
    for (const [name, value] of now.s.at(-1)[1]) {
      if (!old.has(name)) continue;
      const a = plain(old.get(name), was.h), b = plain(value, now.h);
      if (a !== b && a.length < 40 && b.length < 40 && !/items$|rows$/.test(a + b)) {
        const pause = { at: i - 1, ask: `Line ${now.n} runs next. What will ${name} be?`, right: b, wrong: a };
        // A change to a name the line never mentions is the one worth asking about.
        if (!new RegExp(`\\b${name}\\b`).test(lines[now.n - 1])) return pause;
        found ||= pause;
      }
    }
  }
  return found;
}

export function codeHash(text) {
  let h = 5381;
  for (const ch of text) h = (h * 33 ^ ch.codePointAt(0)) >>> 0;
  return h.toString(36);
}

// Frames repeat most of their state, so each one keeps only the parts that differ from the last.
export function packFrames(frames, kept = ['s', 'h', 't', 'y', 'd']) {
  let last = {};
  return frames.map(f => {
    const row = { ...f };
    for (const key of kept) if (key in row && same(last[key], f[key])) delete row[key];
    last = f;
    return row;
  });
}

async function main() {
  const { run } = loadCurriculumContext(['router.js', 'player.js', 'app.js'], createBrowserStubs());
  const questions = JSON.parse(run(`JSON.stringify([...predictQuestions].flatMap(([track, topics]) => [...topics].map(([title, q]) => ({ track, title, ...q, hasOwn: typeof dsaTraces !== 'undefined' && Boolean(dsaTraces[title]) }))))`));
  const traces = {};
  const problems = [];
  const keep = (q, result) => {
    if (result.error) { problems.push(`${q.track} ${q.title}: ${result.error}`); return; }
    if (q.prints && !same(result.out, q.prints)) { problems.push(`${q.track} ${q.title}: printed ${JSON.stringify(result.out)}`); return; }
    const frames = framesFrom(result.steps, q.code, traceNotes[q.track]?.[q.title]);
    if (frames.length < 2) { problems.push(`${q.track} ${q.title}: only ${frames.length} frames`); }
    if (frames.length > MAX_FRAMES) { problems.push(`${q.track} ${q.title}: ${frames.length} frames is too long to watch`); return; }
    const pause = pauseFor(frames, q.code);
    (traces[q.track] ||= {})[q.title] = { hash: codeHash(q.code), frames: packFrames(frames), ...(pause ? { pause } : {}) };
  };

  const recordable = questions.filter(q => q.prints && !q.scene && !q.hasOwn);
  for (const q of recordable.filter(q => q.track === 'javascript' || q.runs === 'js')) keep(q, await recordJavaScript(q.code).catch(error => ({ error: error.message })));
  const python = recordable.filter(q => q.track === 'python');
  const reply = JSON.parse(execFileSync('python', [new URL('tools/record_python.py', ROOT).pathname.replace(/^\/([A-Z]:)/i, '$1')], { input: JSON.stringify(python.map(q => q.code)), encoding: 'utf8', maxBuffer: 64e6 }));
  python.forEach((q, i) => keep(q, reply[i]));

  for (const extra of ['record-sql.mjs', 'record-types.mjs', 'record-react.mjs', 'record-java.mjs']) {
    if (!existsSync(new URL(extra, import.meta.url))) continue;
    const { record } = await import(new URL(extra, import.meta.url));
    await record(questions, traces, problems, { codeHash, packFrames, root: ROOT, tools, run, keep });
  }

  const body = Object.entries(traces).map(([track, topics]) => `${JSON.stringify(track)}:{\n${Object.entries(topics).map(([title, t]) => `${JSON.stringify(title)}:${JSON.stringify(t)}`).join(',\n')}\n}`).join(',\n');
  writeFileSync(new URL('lesson-traces.js', ROOT), `// Made by tools/record-traces.mjs from real runs. Do not edit by hand.\nconst lessonTraces = {\n${body}\n};\n`);
  console.log(Object.entries(traces).map(([t, x]) => `${t} ${Object.keys(x).length}`).join(', '));
  if (problems.length) { console.log('Not recorded:\n  ' + problems.join('\n  ')); process.exitCode = 1; }
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) await main();
