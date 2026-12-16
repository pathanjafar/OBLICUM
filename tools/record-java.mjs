// Runs the Java examples, questions and exercises with a real JDK. Called by record-traces.mjs.
// Questions go to lesson-traces.js. Examples and every combination of exercise choices go to java-runs.js.
// It uses ORBIT_JDK or JAVA_HOME, or else the java on the PATH. It must be a JDK, version 21 or newer.
import { execFile, execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const home = process.env.ORBIT_JDK || process.env.JAVA_HOME;
const tool = name => home ? join(home, 'bin', name) : name;
const clean = text => text.replace(/\r\n/g, '\n').trimEnd();

async function compile(folder, code) {
  mkdirSync(folder);
  writeFileSync(join(folder, 'Main.java'), code);
  try {
    await exec(tool('javac'), ['-J-Duser.language=en', '-J-Dstderr.encoding=UTF-8', '-encoding', 'UTF-8', '-parameters', '-g', 'Main.java'], { cwd: folder });
  } catch (error) {
    // The first message is enough. The ones after it are often caused by the first.
    const lines = clean(error.stderr).split('\n');
    const next = lines.findIndex((line, i) => i && /^(Main\.java:\d+:|\d+ errors?)/.test(line));
    return lines.slice(0, next < 0 ? undefined : next).join('\n');
  }
}

function execute(folder) {
  return new Promise(resolve => {
    const child = spawn(tool('java'), ['-Duser.language=en', '-Dstdout.encoding=UTF-8', '-cp', folder, 'Main']);
    let out = '', err = '', stopped = false;
    child.stdout.on('data', data => { if (out.length < 5000) out += data; });
    child.stderr.on('data', data => { if (err.length < 5000) err += data; });
    const timer = setTimeout(() => { stopped = true; child.kill(); }, 2000);
    child.on('close', () => {
      clearTimeout(timer);
      const lines = clean(out).split('\n'), trace = clean(err).split('\n');
      const where = trace.find(line => /\(Main\.java:\d+\)/.test(line));
      resolve({
        out: stopped ? [...lines.slice(0, 5), '…'].join('\n') : lines.join('\n'),
        ...(stopped ? { stopped } : {}), ...(!stopped && trace[0] ? { crash: [trace[0].replace(/, please define.*$/, ''), where].filter(Boolean).join('\n') } : {})
      });
    });
  });
}

// print leaves its line open, so its text waits until the line is complete.
function wholeLines(steps) {
  let open = '';
  const last = steps.findLastIndex(step => step.out);
  steps.forEach((step, i) => {
    const text = open + step.out.replace(/\r/g, ''), end = i === last ? text.length : text.lastIndexOf('\n') + 1;
    step.out = text.slice(0, end);
    open = text.slice(end);
  });
  return steps;
}

export async function record(questions, traces, problems, { codeHash, root, run, keep }) {
  const found = (() => { try { return execFileSync(tool('javac'), ['-version'], { encoding: 'utf8' }).match(/\d+/)?.[0]; } catch { return 0; } })();
  if (Number(found) < 21) { problems.push('java: JDK 21 or newer is missing. Set ORBIT_JDK to its folder.'); return; }
  const temp = mkdtempSync(join(tmpdir(), 'orbit-java-'));
  let count = 0;
  const jobs = [];
  // A few at a time: each job starts its own compiler and program.
  const job = (code, use) => jobs.push(async () => {
    const folder = join(temp, 'p' + ++count);
    await use(folder, await compile(folder, code));
  });
  const course = JSON.parse(run(`JSON.stringify({
    examples: javaTrack.topics.map(t => [t.title, t.parts.find(p => p.kind === 'code').text]),
    exercises: Object.entries(javaExercises).map(([title, x]) => [title, { ...x, source: JSON.stringify([x.code, x.gaps]), runs: javaPicks(x).map(p => [p.join(''), javaFill(x, p)]) }])
  })`));
  const saved = { version: found, examples: {}, exercises: {} };

  for (const q of questions.filter(q => q.track === 'java')) job(q.code, async (folder, error) => {
    if (error) return problems.push(`java ${q.title}: ${error}`);
    const { stdout } = await exec(tool('java'), [fileURLToPath(new URL('tools/JavaRecorder.java', root)), folder], { maxBuffer: 64e6, encoding: 'utf8', timeout: 60000 });
    const { steps, out } = JSON.parse(stdout);
    results.set(q.title, () => keep(q, { steps: wholeLines(steps), out }));
  });
  const results = new Map();
  for (const [title, code] of course.examples) {
    saved.examples[title] = null;
    job(code, async (folder, error) => {
      const result = error ? { error } : await execute(folder);
      if (result.error || result.crash || result.stopped) problems.push(`java example ${title}: ${JSON.stringify(result)}`);
      saved.examples[title] = { hash: codeHash(code), out: result.out };
    });
  }
  for (const [title, x] of course.exercises) {
    const runs = {};
    saved.exercises[title] = { hash: codeHash(x.source), runs };
    for (const [picks, code] of x.runs) {
      runs[picks] = null;
      job(code, async (folder, error) => { runs[picks] = error ? { error } : await execute(folder); });
    }
  }
  await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await jobs.shift()(); }));
  for (const q of questions) results.get(q.track === 'java' ? q.title : '')?.();
  rmSync(temp, { recursive: true, force: true });

  const rows = part => Object.entries(saved[part]).map(([title, x]) => `${JSON.stringify(title)}:${JSON.stringify(x)}`).join(',\n');
  writeFileSync(new URL('java-runs.js', root), `// Made by tools/record-java.mjs from real runs. Do not edit by hand.\nconst javaRuns = {version:${JSON.stringify(found)},examples:{\n${rows('examples')}\n},exercises:{\n${rows('exercises')}\n}};\n`);
}
