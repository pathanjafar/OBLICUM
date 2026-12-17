// Rebuild current machine-readable records without replacing the historical baseline.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { loadStudyContext } from '../tests/helpers/load-site.mjs';

const folder = new URL('../docs/learning-platform/',import.meta.url);
const {run,models:examples} = loadStudyContext(['player.js','knowledge-tree.js']);
const tree = run('buildKnowledgeTree');
const subjects = run('courses');
const nodes = new Map();
const ids = new Map();
const source = run('investigationLink');
for(const course of subjects) {
  const {order} = tree(course);
  for(const node of order) {
    const id = course.slug+'#'+node.id;
    assert.ok(!nodes.has(id),'Duplicate '+id);
    const entry = {
      id, parent:node.parent ? course.slug+'#'+node.parent.id : '',
      ecosystem:course.ecosystem, kind:node.kind, title:node.title, url:node.href
    };
    if(node.study) {
      const x=node.study;
      assert.ok(!ids.has(x.id) && examples[x.key],x.id);
      ids.set(x.id,node.href);
      entry.version=x.version;
      entry.minutes=x.minutes;
      entry.source=examples[x.key].source;
      for(const key of ['prerequisite','related','next'])entry[key]=source(x[key]).href;
    }
    nodes.set(id,entry);
  }
}
const urls = new Set([...nodes.values()].map(n=>n.url));
for(const node of nodes.values()) {
  if(node.parent)assert.ok(nodes.has(node.parent),node.id);
  for(const key of ['prerequisite','related','next'])if(node[key])assert.ok(urls.has(node[key]),node[key]);
}
const gap=await readFile(new URL('curriculum-gap-analysis.md',folder),'utf8');
const rows=gap.split(/\r?\n/).filter(l=>/^\| \d+\.\d+ /.test(l)).map(l=>{
  const cells=l.slice(2,-2).split(' | ');
  assert.equal(cells.length,10,l);
  if(cells[5]!=='—')assert.ok(nodes.has(cells[5]),cells[5]);
  const id=cells[9].match(/explore-[\w-]+/)?.[0];
  if(id)assert.ok(ids.has(id),id);
  return [...cells,id ? ids.get(id) : ''];
});
assert.equal(rows.length,883);
assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
const header=['ID','Category','Technology','Topic / subtopic','Current status','Original content ID','Missing explanation sections','Recommended improvement','Priority','Implementation status','Exercise URL'];
const csv=[header,...rows].map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\n');
const artifacts = new Map([
  ['curriculum-gap-analysis.csv', csv+'\n'],
  ['topic-inventory.json', JSON.stringify([...nodes.values()],null,2)+'\n']
]);
if (process.argv.includes('--check')) {
  for (const [file, expected] of artifacts) {
    const actual = await readFile(new URL(file,folder),'utf8');
    assert.ok(actual.replaceAll('\r\n','\n')===expected, file+' is out of date. Run node tools/learning-inventory.mjs');
  }
  const baseline=await readFile(new URL('topic-inventory.md',folder),'utf8');
  const original=new Set();
  let slug;
  for (const line of baseline.split(/\r?\n/)) {
    const heading=line.match(/^## .+ · ([\w-]+)$/);
    if (heading) slug=heading[1];
    const record=line.match(/^\s*- (Lesson|Exercise) · (.+) \(\x60([^\x60]+)\x60\)/);
    if (!record) continue;
    const [,kind,title,localId]=record;
    const id=slug+'#'+localId;
    const node=nodes.get(id);
    assert.equal(node?.kind,kind,'Missing baseline '+id);
    assert.equal(node.title,title,'Changed baseline title '+id);
    const url=kind==='Lesson'
      ? '?course='+slug+'&lesson='+(Number(localId.slice('lesson-'.length))+1)
      : '?view=study&track='+slug+'&exercise='+encodeURIComponent(localId.slice('exercise-'.length));
    assert.equal(node.url,url,'Changed baseline route '+id);
    original.add(id);
  }
  assert.equal(original.size,330+478,'Baseline lesson and exercise coverage');
  const progress = await readFile(new URL('implementation-progress.md',folder),'utf8');
  const links = [...progress.matchAll(/\x60(\?view=study&track=[^\x60\s]+)\x60/g)].map(match=>match[1]);
  assert.deepEqual(links.sort(),[...ids.values()].sort(),'Refresh the exercise links in implementation-progress.md');
  const pending = rows.filter(r=>r[9]==='Pending').length;
  assert.ok(progress.includes(pending+' have no implementation entry'), 'Refresh the progress count');
} else {
  for (const [file, content] of artifacts) await writeFile(new URL(file,folder),content);
}
console.log(nodes.size+' nodes, '+ids.size+' investigations, '+rows.length+' requested entries, '+rows.filter(r=>r[9]==='Pending').length+' pending');
