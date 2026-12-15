const pythonExperiments={
  'Big O: count the work':'print(count_pairs([4, 7, 9]))',
  'Lists and prefix sums':'values = [3, -2, 5]\ntotals = prefix_sums(values)\nprint(totals)\nprint(range_sum(totals, 1, 3))',
  'Hash maps and sets: frequency counting':'print(frequencies(["A", "B", "A"]))',
  'Stacks: matching brackets':'print(balanced("([)]"))',
  'Queues with collections.deque':'print(serve(["A", "B", "C"], 2))',
  'Linked lists: reverse a chain':'head = reverse(Node("A", Node("B")))\nwhile head is not None:\n    print(head.value)\n    head = head.next',
  'Two pointers on a sorted list':'print(has_pair([1, 3, 4, 8], 7))',
  'Sliding windows: best consecutive total':'print(best_window([4, -2, 7, 1], 2))',
  'Binary search: first matching index':'print(first_index([2, 4, 4, 7], 4))',
  'Stable sorting with Python keys':'print(rank_leads([("Ada", 8), ("Kai", 9), ("Noor", 8)]))',
  'Trees: iterative depth-first traversal':'print(preorder(("A", ("B", None, None), ("C", None, None))))',
  'Graphs: breadth-first shortest paths':'print(distances({"A": ["B", "C"], "B": ["D"]}, "A"))',
  'Heaps and priority queues':'print(service_order([(2, "Ada"), (1, "Zoe"), (1, "Bo")]))',
  'Recursion and backtracking: subsets':'print(subsets(["A", "B"]))',
  'Greedy algorithms: interval scheduling':'print(schedule([(0, 5), (1, 2), (2, 3)]))',
  'Dynamic programming: minimum coin count':'print(min_coins([1, 3, 4], 6))',
  [structureCheckpointTitle]:'print(undo_two(["Mia", "Zoe", "Bo"]))'
};
// The editor and its experiment are saved separately so checking cases never edits learner code.
function pythonLab(title, solution, tests, hint) {
  const starter = title==='Binary search: first matching index'
    ? solution.replace('if values[mid] < target:', 'if values[mid] == target:\n            return mid\n        if values[mid] < target:')
    : solution.split('\n').reduce((lines,line)=>{
      if(line.startsWith('def '))lines.push(line,'    pass','');
      else if(/^(from |import )/.test(line))lines.push(line);
      return lines;
    },[]).join('\n').trimEnd();
  const nodeClass = solution.startsWith('class Node:') ? solution.slice(0,solution.indexOf('def reverse')) : '';
  return {language:'Python',title,starter:nodeClass+starter,solution,tests,hint,sample:pythonExperiments[title]};
}

function pythonLabMarkup(lab) {
  return `<section class="road-reading lab"><h3>Python playground</h3>
    <label for="lab-code">Your Python code</label><textarea id="lab-code" rows="7" spellcheck="false"></textarea>
    <label for="lab-input">Experiment · edit the input or print an expression</label><textarea id="lab-input" rows="3" spellcheck="false"></textarea>
    <div class="actions"><button id="lab-run" class="primary">Run Python</button><button id="lab-test" class="secondary">Check cases</button><button id="lab-stop" hidden>Stop</button></div>
    <pre id="lab-log" role="status" aria-live="polite"></pre>
    ${executionPlaybackMarkup()}
    <details><summary>Test cases</summary><pre>${escapeHtml(lab.tests)}</pre></details>
    <details><summary>Worked solution</summary><pre>${escapeHtml(lab.solution)}</pre></details></section>`;
}

// Runs one snippet from start to finish, without the editor, cases or line recorder.
function runPythonSnippet(source,packages=[],signal,onStatus=()=>{}) {
  return new Promise(resolve=>{
    let worker,timer;
    const finish=result=>{
      clearTimeout(timer);worker?.terminate();
      signal?.removeEventListener('abort',stop);
      resolve(result);
    };
    const stop=()=>finish({error:'Execution stopped.'});
    if(signal?.aborted)return stop();
    signal?.addEventListener('abort',stop,{once:true});
    try{
      worker=new Worker('python-worker.js?v=3');
      onStatus('Loading Python. The first run can take a few seconds.');
      timer=setTimeout(()=>finish({error:'Python took too long to load.'}),45000);
      worker.onmessage=({data})=>{
        if(data.ready){
          clearTimeout(timer);timer=setTimeout(()=>finish({error:'Stopped after 8 seconds.'}),8000);
          onStatus('Running…');
        }else if('text' in data)finish(data);
      };
      worker.onerror=()=>finish({error:'Python could not start.'});
      worker.postMessage({source,sample:'',tests:null,packages});
    }catch(error){finish({error:'Python could not start: '+error.message});}
  });
}

function bindPythonLab(lab,key,options={}) {
  const signal=options?.signal??(typeof currentRouteSignal==='function'?currentRouteSignal():undefined);
  if(signal?.aborted)return;
  const code=document.querySelector('#lab-code'),sample=document.querySelector('#lab-input');
  code.value=lab.starter;sample.value=lab.sample;
  bindDraft(code,key+'.lab',{signal});bindDraft(sample,key+'.python-input',{signal});
  const out=document.querySelector('#lab-log'),run=document.querySelector('#lab-run'),check=document.querySelector('#lab-test'),stop=document.querySelector('#lab-stop');
  const editorApi=enhanceCodeEditor(code,{starter:lab.starter,draftKey:key+'.lab',onRun:()=>run.click(),statusEl:out,showReset:true,signal});
  const playback=bindExecutionPlayback(code,sample,'lesson.py',{signal});
  const actions=run?.closest?.('.actions')||code?.closest?.('.lab')?.querySelector?.('.actions')||run?.parentElement;
  if(actions&&typeof attachSnapshotShareButton==='function'){
    attachSnapshotShareButton(actions,()=>({...(typeof readSnapshotRouteParams==='function'?readSnapshotRouteParams():{course:'',lesson:0,step:0}),code:code.value,input:sample?.value??''}),{signal});
  }
  let worker=null,timer;
  function teardown() {
    clearTimeout(timer);
    worker?.terminate();worker=null;
  }
  function finish(message,failed=false) {
    teardown();
    if(signal?.aborted)return;
    run.disabled=check.disabled=false;stop.hidden=true;
    const match=failed&&String(message).match(/File "lesson\.py", line (\d+)/);
    if(match){
      const line=Number(match[1]);
      editorApi.highlightLine(line);
      out.replaceChildren(createErrorJumpButton(line,editorApi),document.createTextNode('\n'+message));
    }else{
      out.textContent=message;
    }
    playback.finish();
  }
  function execute(checking) {
    if(worker||signal?.aborted)return;
    try {
      editorApi.clearError();
      playback.reset(!checking);
      worker=new Worker('python-worker.js?v=3');
      run.disabled=check.disabled=true;stop.hidden=false;out.textContent='Loading Python…';
      timer=setTimeout(()=>finish('Python took too long to load. Retry from the local HTTP preview.'),45000);
      worker.onmessage=({data})=>{
        if(signal?.aborted)return;
        if(data.trace){playback.append(data.trace);return;}
        if(data.ready){
          clearTimeout(timer);timer=setTimeout(()=>finish('Execution stopped after 8 seconds. Check your loop or recursion and try again.'),8000);
          out.textContent=checking?'Checking cases…':'Running Python…';return;
        }
        finish(data.text+(checking&&data.failed?'\nHint: '+lab.hint:''),Boolean(data.failed));
      };
      worker.onerror=()=>finish('Python could not start. Open the local HTTP preview and retry.');
      worker.postMessage({source:code.value,sample:sample.value,tests:checking?lab.tests:null,trace:!checking,packages:lab.packages||[]});
    }catch(error){finish('Python could not start: '+error.message);}
  }
  run.onclick=()=>execute(false);check.onclick=()=>execute(true);
  stop.onclick=()=>finish('Execution stopped.');
  window.addEventListener('pagehide',()=>finish('Execution stopped.'),signal?{once:true,signal}:{once:true});
  signal?.addEventListener('abort',teardown,{once:true});
}
