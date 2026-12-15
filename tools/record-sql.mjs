import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export function record(questions, traces, problems, { codeHash, packFrames }) {
  const jobs = questions.filter(q => q.sql);
  const results = JSON.parse(execFileSync('python', [fileURLToPath(new URL('record_sql.py', import.meta.url))], { input: JSON.stringify(jobs.map(q => q.sql)), encoding: 'utf8' }));
  jobs.forEach((q, i) => {
    if (results[i].error) problems.push(`${q.track} ${q.title}: ${results[i].error}`);
    else (traces[q.track] ||= {})[q.title] = { hash: codeHash(q.code), frames: packFrames(results[i]) };
  });
}
