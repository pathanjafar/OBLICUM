// Every case runs from a fresh input or a freshly seeded database.
const jsExercises = {
  'Variables: let and const':['Bind the input record with const, set status to "ready", and return its status.',[[{id:1},'ready'],[{status:'new'},'ready']],'const lead = input;\n  lead.status = "ready";\n  return lead.status;'],
  'Data types':['Return the JavaScript type of the supplied value.',[[42,'number'],['42','string']],'return typeof input;'],
  'Operators and comparison':['Compare the two supplied values using strict equality.',[[[5,'5'],false],[[5,5],true]],'return input[0] === input[1];'],
  'Conditions':['Return "high" for scores of at least 80, "medium" for 50–79 and "low" otherwise.',[[80,'high'],[50,'medium'],[49,'low']],'if (input >= 80) return "high";\n  if (input >= 50) return "medium";\n  return "low";'],
  'Loops':['Sum the scores by visiting each value with a loop.',[[[8,2,5],15],[[],0]],'let total = 0;\n  for (const score of input) total += score;\n  return total;'],
  'Functions':['Return the price including a fixed fee of 3. Log the subtotal if you want to inspect it.',[[12,15],[0,3]],'return input + 3;'],
  'Arrays':['Return a new names array with the new lead appended.',[[{names:['Ada'],lead:'Kai'},['Ada','Kai']],[{names:[],lead:'Noor'},['Noor']]],'return [...input.names, input.lead];'],
  'Objects':['Read the property named by key from the supplied record.',[[{record:{city:'Pune'},key:'city'},'Pune'],[{record:{score:0},key:'score'},0]],'return input.record[input.key];'],
  'Scope and closures':['Create a counter factory. Call its first counter twice and a fresh counter once. Return the three readings. Each starts at input and increments before returning.',[[0,[1,2,1]],[4,[5,6,5]]],'function counter() { let n = input; return () => ++n; }\n  const a = counter(), b = counter();\n  return [a(), a(), b()];'],
  'this, call and bind':['Bind a method that returns this.name to the input record, then invoke the bound function.',[[{name:'Ada'},'Ada'],[{name:'Kai'},'Kai']],'function name() { return this.name; }\n  return name.bind(input)();'],
  'Destructuring, spread and rest':['Return a copy of record with the supplied city, preserving its other fields.',[[{record:{id:1,city:'Pune'},city:'Delhi'},{id:1,city:'Delhi'}],[{record:{id:2},city:'Goa'},{id:2,city:'Goa'}]],'return {...input.record, city:input.city};'],
  'Array methods: map, filter, reduce and friends':['Return names of leads with scores of at least 70, in input order.',[[[{name:'Ada',score:70},{name:'Kai',score:69}],['Ada']],[[],[]]],'return input.filter(lead => lead.score >= 70).map(lead => lead.name);'],
  'Optional chaining and nullish coalescing':['Return stats.count, using 10 only when the count is absent or null.',[[{stats:{count:0}},0],[{},10]],'return input.stats?.count ?? 10;'],
  'Modules: import and export':['Define a named export formatLead that adds "Lead: " to a name, then call it from solve. This runner executes your code as an ES module.',[['Ada','Lead: Ada'],['Kai','Lead: Kai']],'return formatLead(input);'],
  'Classes':['Define a Lead class whose constructor stores the name and whose label method returns it in uppercase. Return the label.',[['Ada','ADA'],['Kai','KAI']],'class Lead {\n    constructor(name) { this.name = name; }\n    label() { return this.name.toUpperCase(); }\n  }\n  return new Lead(input).label();'],
  'Promises':['Turn the numbers into promises of doubled values, then return their results in input order.',[[[3,1],[6,2]],[[],[]]],'return Promise.all(input.map(n => Promise.resolve(n * 2)));'],
  'async and await':['Start both independent reads before awaiting their combined result. Return the sum of their values.',[[[3,5],8],[[0,2],2]],'const reads = input.map(value => Promise.resolve(value));\n  const [a,b] = await Promise.all(reads);\n  return a + b;'],
  'fetch and JSON':['Use the supplied response fixture. Return its decoded title on success or its numeric status on failure.',[[{ok:true,status:200,body:'{"title":"Leads"}'},'Leads'],[{ok:false,status:404,body:'Missing'},404]],'if (!input.ok) return input.status;\n  return JSON.parse(input.body).title;'],
  'Error handling':['Try to parse the input as JSON. Return its value or the string "invalid" for malformed JSON.',[['{"id":2}',{id:2}],['broken','invalid']],'try { return JSON.parse(input); }\n  catch (error) { if (error instanceof SyntaxError) return "invalid"; throw error; }'],
  'The event loop':['Append "sync" immediately and the supplied label in a promise reaction. Await the reaction and return the observed sequence.',[['ready',['sync','ready']],['done',['sync','done']]],'const order = [];\n  const pending = Promise.resolve().then(() => order.push(input));\n  order.push("sync");\n  await pending;\n  return order;'],
  'Prototypes':['Create an object that inherits the supplied name. Return its name and whether name is an own property.',[['Ada',['Ada',false]],['Kai',['Kai',false]]],'const child = Object.create({name:input});\n  return [child.name, Object.hasOwn(child, "name")];'],
  'Iterators and generators':['Yield each input value doubled from a generator. Return the yielded values as an array.',[[[2,4],[4,8]],[[],[]]],'function* doubled() { for (const n of input) yield 2 * n; }\n  return [...doubled()];'],
  'Proxy and Reflect':['Wrap the record in a proxy that records property reads. Read city and return its value and the list of keys read.',[[{city:'Pune'},['Pune',['city']]],[{city:'Goa'},['Goa',['city']]]],'const seen = [];\n  const p = new Proxy(input, {get(t,k,r) { seen.push(k); return Reflect.get(t,k,r); }});\n  return [p.city, seen];'],
  'Memory and leaks':['Index the IDs in a Map, delete the completed ID, and return the remaining keys.',[[{ids:[1,2],done:1},[2]],[{ids:[],done:3},[]]],'const cache = new Map(input.ids.map(id => [id,true]));\n  cache.delete(input.done);\n  return [...cache.keys()];'],
  'Design patterns':['Use a strategy lookup: "double" doubles the value and "square" squares it.',[[{mode:'double',n:3},6],[{mode:'square',n:4},16]],'const strategies = {double:n => n * 2, square:n => n * n};\n  return strategies[input.mode](input.n);'],
  'Functional programming and immutability':['Return new records with status set to "done" only for the matching ID.',[[{items:[{id:1},{id:2}],id:2},[{id:1},{id:2,status:'done'}]],[{items:[],id:5},[]]],'return input.items.map(row => row.id === input.id ? {...row,status:"done"} : row);'],
  'Debounce and throttle':['Simulate trailing-edge debounce with a 100 ms delay. Given sorted input times, return firing times. An event strictly before the deadline resets it.',[[[0,40,80],[180]],[[0,200],[100,300]]],'const fires = [];\n  let due;\n  for (const t of input) { if (due !== undefined && due <= t) fires.push(due); due = t + 100; }\n  if (due !== undefined) fires.push(due);\n  return fires;'],
  'Regular expressions':['Accept only an entire code made of two uppercase letters followed by two digits.',[['AB12',true],['xAB12',false],['AB123',false]],'return /^[A-Z]{2}[0-9]{2}$/.test(input);']
};
const sqlSeeds=[
  "INSERT INTO courses VALUES (1,'HTML'),(2,'CSS'),(3,'JS'); INSERT INTO enrollments VALUES (1,1),(2,1),(3,3);",
  "INSERT INTO courses VALUES (1,'SQL'),(2,'React'); INSERT INTO enrollments VALUES (1,2),(2,2);"
];
const sqlSchema='CREATE TABLE courses(id INTEGER PRIMARY KEY, name TEXT NOT NULL); CREATE TABLE enrollments(id INTEGER PRIMARY KEY, course_id INTEGER REFERENCES courses(id));';
const sqlExercises={
  'Tables, rows, columns and keys':['Return each enrollment ID and its course name, ordered by enrollment ID.',[[[1,'HTML'],[2,'HTML'],[3,'JS']],[[1,'React'],[2,'React']]],'SELECT e.id, c.name FROM enrollments e JOIN courses c ON c.id=e.course_id ORDER BY e.id;'],
  'SELECT: reading data':['Return the first two course names in alphabetical order.',[[['CSS'],['HTML']],[['React'],['SQL']]],'SELECT name FROM courses ORDER BY name LIMIT 2;'],
  'INSERT, UPDATE and DELETE':['Rename only course 2 to Studio. Finish by selecting id and name for every course ordered by id.',[[[1,'HTML'],[2,'Studio'],[3,'JS']],[[1,'SQL'],[2,'Studio']]],"UPDATE courses SET name='Studio' WHERE id=2;\nSELECT id, name FROM courses ORDER BY id;"],
  'JOINs':['Return every course name and its enrollment count, including courses with zero enrollments. Sort by course ID.',[[['HTML',2],['CSS',0],['JS',1]],[['SQL',0],['React',2]]],'SELECT c.name, COUNT(e.id)\nFROM courses c LEFT JOIN enrollments e ON e.course_id = c.id\nGROUP BY c.id, c.name ORDER BY c.id;'],
  'GROUP BY and aggregates':['Return course IDs and counts for groups with at least two enrollments. Order by course ID.',[[[1,2]],[[2,2]]],'SELECT course_id, COUNT(*) FROM enrollments\nGROUP BY course_id HAVING COUNT(*) >= 2 ORDER BY course_id;'],
  'Transactions and ACID':['Begin a transaction, delete every enrollment and roll back. Return the restored enrollment count.',[[[3]],[[2]]],'BEGIN;\nDELETE FROM enrollments;\nROLLBACK;\nSELECT COUNT(*) FROM enrollments;'],
  'Normalisation':['Look up the name for each enrollment through its course ID. Return only the names in enrollment ID order.',[[['HTML'],['HTML'],['JS']],[['React'],['React']]],'SELECT c.name FROM enrollments e JOIN courses c ON e.course_id=c.id ORDER BY e.id;'],
  'CTEs and window functions':['Return each enrollment ID with the number of enrollments in its course. Keep each individual row, ordered by enrollment ID.',[[[1,2],[2,2],[3,1]],[[1,2],[2,2]]],'SELECT id, COUNT(*) OVER (PARTITION BY course_id) FROM enrollments ORDER BY id;']
};
function topicLab(track,title){
  if(track==='javascript'&&jsExercises[title]){
    const [task,cases,body]=jsExercises[title];
    const signature='async function solve(input) {';
    const moduleExample=title==='Modules: import and export';
    return {language:'JavaScript',task,cases,starter:(moduleExample?'// Define the named export here.\n':'')+signature+'\n  // Return the requested result here.\n}',solution:(moduleExample?'export function formatLead(name) { return "Lead: " + name; }\n':'')+signature+'\n  '+body+'\n}'};
  }
  if(track==='databases'&&sqlExercises[title]){
    const [task,output,solution]=sqlExercises[title];
    return {language:'SQLite',title,task,cases:sqlSeeds.map((seed,i)=>[seed,output[i]]),starter:'SELECT * FROM courses ORDER BY id;',solution};
  }
  if(track==='typescript'&&typeof tsExercises!=='undefined'&&tsExercises[title]){
    return tsExercises[title];
  }
  if(track==='react'&&typeof reactExercises!=='undefined'&&reactExercises[title]){
    return reactExercises[title];
  }
  if(track==='node'&&typeof nodeExercises!=='undefined'&&nodeExercises[title]){
    return nodeExercises[title];
  }
  if(track==='java')return javaLab(title);
  if(typeof extraTopicLab==='function'){
    const extra=extraTopicLab(track,title);
    if(extra)return extra;
  }
}

function courseLab(courseSlug,title){
  if(typeof onlineCourseLab==='function'){
    const online=onlineCourseLab(courseSlug,title);
    if(online)return online;
  }
  if(courseSlug==='typescript'&&typeof tsExercises!=='undefined'&&tsExercises[title])return tsExercises[title];
  if((courseSlug==='react'||courseSlug==='react-advanced')&&typeof reactExercises!=='undefined'&&reactExercises[title])return reactExercises[title];
  if(courseSlug==='nodejs'&&typeof nodeExercises!=='undefined'&&nodeExercises[title])return nodeExercises[title];
  if(typeof extraCourseLab==='function'){
    const extraCourse=extraCourseLab(courseSlug,title);
    if(extraCourse)return extraCourse;
  }
  if(typeof frameworkLab==='function'){
    const fw=frameworkLab(courseSlug,title);
    if(fw)return fw;
  }
  return null;
}

function labMarkup(lab){
  if(lab.language==='Python')return pythonLabMarkup(lab);
  if(lab.language==='Java')return javaLabMarkup(lab);
  if(lab.language==='TypeScript'&&typeof tsLabMarkup==='function')return tsLabMarkup(lab);
  if(lab.language==='React'&&typeof reactLabMarkup==='function')return reactLabMarkup(lab);
  if(lab.language==='Node.js'&&typeof nodeLabMarkup==='function')return nodeLabMarkup(lab);
  if(lab.framework&&typeof frameworkLabMarkup==='function')return frameworkLabMarkup(lab);
  return `<section class="road-reading lab"><h3>${lab.language} playground</h3><p>${escapeHtml(lab.task)}</p>
    ${lab.language==='SQLite'?'<details open><summary>Table definitions</summary><pre>'+escapeHtml(lab.schemaDisplay??(typeof lab.schema==='string'?lab.schema:sqlSchema))+'</pre></details>':''}
    <label for="lab-case">Example input</label><select id="lab-case">${lab.cases.map((_,i)=>`<option value="${i}">Case ${i+1}</option>`).join('')}</select>
    <pre id="lab-input"></pre><label for="lab-code">Your ${lab.language==='SQLite'?'query':'function'}</label><textarea id="lab-code" spellcheck="false" rows="8"></textarea>
    <div class="actions"><button class="primary" id="lab-run">Run case</button><button class="secondary" id="lab-test">Check all cases</button></div>
    <pre id="lab-log" role="status" aria-live="polite"></pre>${executionPlaybackMarkup(lab.language)}<details><summary>Worked solution</summary><pre>${escapeHtml(lab.solution)}</pre></details></section>`;
}

// The opaque frame owns the worker. Its CSP prevents network calls and the parent can cancel a stalled run.
function jsLabBridge(){
  onmessage=function(event){
    if(event.source!==parent)return;
    const {source,input,setup,hook}=event.data;
    const moduleUrl='data:text/javascript;charset=utf-8,'+encodeURIComponent(source+'\nexport default solve;');
    const workerCode=`${setup||''}
      const lines = [];
      const show = value => value !== null && typeof value === 'object' ? JSON.stringify(value) : String(value);
      console.log = (...args) => { if(lines.length<30) lines.push(args.map(show).join(' ').slice(0,1000)); };
      onmessage = async ({data}) => {
        try { const {default:solve} = await import(${JSON.stringify(moduleUrl)}); const result = await solve(data); postMessage({result,lines}); }
        catch(error) { postMessage({error:String(error.message || error),line:globalThis[${JSON.stringify(hook||'')}]?.line,lines}); }
      };`;
    const url=URL.createObjectURL(new Blob([workerCode],{type:'text/javascript'}));
    const worker=new Worker(url);
    function done(message){worker.terminate();URL.revokeObjectURL(url);parent.postMessage(message,'*');}
    worker.onmessage=e=>e.data.trace?parent.postMessage({trace:e.data.trace},'*'):done(e.data);
    worker.onerror=e=>done({error:e.message||'Check the JavaScript syntax.'});
    setTimeout(()=>done({error:'Stopped after three seconds. Check loops and pending promises.'}),3000);
    worker.postMessage(input);
  };
}
async function runJsCase(source,input,onTrace,signal){
  if(signal?.aborted)return {error:'Execution stopped.'};
  let setup='',hook='';
  if(onTrace){
    await loadTraceLibrary('acorn');
    if(signal?.aborted)return {error:'Execution stopped.'};
    hook=recorderName(source);
    try{source=instrumentJavaScript(source,hook);}
    catch(error){
      const line=error.loc?.line||1;
      onTrace({frames:[{file:'example.js',line,event:'syntax',detail:error.message,scope:'',values:{},before:{},added:[]}]});
      return {error:error.message,line};
    }
    setup='globalThis.'+hook+'=('+createCodeRecorder.toString()+')(trace=>postMessage({trace}),"example.js");';
  }
  return new Promise(resolve=>{
    const frame=document.createElement('iframe');
    frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');frame.title='JavaScript exercise runner';
    let settled=false;
    const onAbort=()=>finish({error:'Execution stopped.'});
    const finish=data=>{
      if(settled)return;
      settled=true;
      clearTimeout(timer);
      window.removeEventListener('message',listen);
      signal?.removeEventListener('abort',onAbort);
      frame.remove();
      resolve(data);
    };
    const listen=e=>{
      if(signal?.aborted||e.source!==frame.contentWindow)return;
      if(e.data?.trace){onTrace?.(e.data.trace);return;}
      if(onTrace&&e.data?.error&&e.data.line)onTrace({frames:[{file:'example.js',line:e.data.line,scope:'',caption:e.data.error,values:{},before:{},added:[]}]});
      finish(e.data||{});
    };
    const timer=setTimeout(()=>finish({error:'The runner timed out. Check the loop or promise.'}),5500);
    window.addEventListener('message',listen,signal?{signal}:undefined);
    signal?.addEventListener('abort',onAbort,{once:true});
    frame.onload=()=>frame.contentWindow.postMessage({source,input,setup,hook},'*');
    frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' blob: data:; worker-src blob:; connect-src \'none\'"><script>('+jsLabBridge.toString()+')()<\/script>';
    document.body.append(frame);
  });
}
function runSqlCase(source,seed,onTrace,signal,customSchema){
  if(signal?.aborted)return Promise.resolve({error:'Execution stopped.'});
  const baseSchema=typeof customSchema==='string'?customSchema:sqlSchema;
  return new Promise(resolve=>{
    const worker=new Worker(onTrace?'sql-trace-worker.js':'vendor/sql-js/worker.sql-asm.js');
    let settled=false;
    const onAbort=()=>finish({error:'Execution stopped.'});
    const timer=setTimeout(()=>finish({error:'Query timed out. Check the join conditions or recursion.'}),6500);
    function finish(data){
      if(settled)return;
      settled=true;
      clearTimeout(timer);
      signal?.removeEventListener('abort',onAbort);
      worker.terminate();
      resolve(data);
    }
    signal?.addEventListener('abort',onAbort,{once:true});
    worker.onerror=()=>finish({error:'Could not start SQLite. Open the site using the local HTTP preview.'});
    worker.onmessage=({data})=>{
      if(signal?.aborted)return;
      if(data.trace){onTrace?.(data.trace);return;}
      if(onTrace){finish(data);return;}
      if(data.error){finish({error:data.error});return;}
      if(data.id==='seed'){worker.postMessage({action:'exec',id:'query',sql:source});return;}
      const last=data.results.at(-1);
      finish({result:last?.values||[],lines:last?[last.columns.join(' | ')]:[]});
    };
    worker.postMessage(onTrace?{seed:baseSchema+seed,source}:{action:'exec',id:'seed',sql:baseSchema+seed});
  });
}
function labValue(value){
  if(Array.isArray(value))return value.map(labValue);
  if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(key=>[key,labValue(value[key])]));
  return value;
}
function bindTopicLab(lab,key,options={}){
  const signal=options?.signal??(typeof currentRouteSignal==='function'?currentRouteSignal():undefined);
  if(lab.language==='Python')return bindPythonLab(lab,key,{signal});
  if(lab.language==='Java')return bindJavaLab(lab,key,{signal});
  if(lab.language==='TypeScript'&&typeof bindTsLab==='function')return bindTsLab(lab,key,{signal});
  if(lab.language==='React'&&typeof bindReactLab==='function')return bindReactLab(lab,key,{signal});
  if(lab.language==='Node.js'&&typeof bindNodeLab==='function')return bindNodeLab(lab,key,{signal});
  if(lab.framework&&typeof bindFrameworkLab==='function')return bindFrameworkLab(lab,key,{signal});
  if(signal?.aborted)return;
  const code=document.querySelector('#lab-code'),select=document.querySelector('#lab-case'),out=document.querySelector('#lab-log');
  code.value=lab.starter;bindDraft(code,key+'.lab',{signal});
  function displayCase(){const [input,expected]=lab.cases[Number(select.value)];document.querySelector('#lab-input').textContent=(lab.language==='SQLite'?input:JSON.stringify(input))+'\nExpected: '+JSON.stringify(expected);}
  displayCase();select.onchange=displayCase;
  const run=document.querySelector('#lab-run'),test=document.querySelector('#lab-test');
  const editorApi=enhanceCodeEditor(code,{starter:lab.starter,draftKey:key+'.lab',onRun:()=>run.click(),statusEl:out,showReset:true,signal});
  const playback=bindExecutionPlayback(code,select,lab.language==='SQLite'?'example.sql':'example.js',{signal});
  const actions=run?.closest?.('.actions')||code?.closest?.('.lab')?.querySelector?.('.actions')||run?.parentElement;
  if(actions&&typeof attachSnapshotShareButton==='function'){
    attachSnapshotShareButton(actions,()=>({...(typeof readSnapshotRouteParams==='function'?readSnapshotRouteParams():{course:'',lesson:0,step:0}),code:code.value,input:''}),{signal});
  }
  async function execute(indices){
    if(signal?.aborted)return;
    run.disabled=test.disabled=true;editorApi.clearError();out.textContent='Running…';
    const text=code.value,report=[],tracing=indices.length===1;
    let firstErrorLine=0,lastTraceLine=0;
    playback.reset(tracing);
    try{
      for(const i of indices){
        if(signal?.aborted)return;
        const [input,expected]=lab.cases[i];
        const trace=tracing?batch=>{
          const lastFrame=batch?.frames?.at?.(-1);
          if(lastFrame?.line)lastTraceLine=Number(lastFrame.line)||lastTraceLine;
          playback.append(batch);
        }:undefined;
        const reply=lab.language==='SQLite'?await runSqlCase(text,input,trace,signal,lab.schema):await runJsCase(text,input,trace,signal);
        if(signal?.aborted)return;
        const json=JSON.stringify(labValue(reply.result));
        const pass=!reply.error&&json===JSON.stringify(labValue(expected));
        if(reply.error&&!firstErrorLine)firstErrorLine=Number(reply.line)||lastTraceLine||0;
        report.push('Case '+(i+1)+' · '+(pass?'Passed':'Try again'),...(reply.lines||[]));
        if(reply.error)report.push(String(reply.error));
        else report.push('Returned: '+(json??'undefined'));
        if(!pass){
          report.push('Expected: '+JSON.stringify(expected));
          if(lab.title==='JOINs'&&Array.isArray(reply.result)){
            const emptyCourse=expected.find(([,count])=>count===0)[0];
            const row=reply.result.find(r=>r[0]===emptyCourse);
            report.push(!row?emptyCourse+' disappeared. Start with courses on the left of a LEFT JOIN to keep unmatched rows.':
              row[1]!==0?emptyCourse+' has no enrollment. COUNT(*) counts its joined row; COUNT(e.id) counts only non-null enrollment IDs.':'Check the counts and sort by course ID.');
          }else if(!reply.error){
            report.push(lab.language==='SQLite'?'Compare each column, row and sort order with the expected output.':'Trace the input through solve and inspect the value you return.');
          }
        }
      }
      if(signal?.aborted)return;
      if(firstErrorLine>0){
        editorApi.highlightLine(firstErrorLine);
        out.replaceChildren(createErrorJumpButton(firstErrorLine,editorApi),document.createTextNode('\n'+report.join('\n')));
      }else{
        out.textContent=report.join('\n');
      }
    }catch(error){if(!signal?.aborted)out.textContent='Runner error: '+error.message;}
    finally{if(!signal?.aborted){run.disabled=test.disabled=false;playback.finish();}}
  }
  run.onclick=()=>execute([Number(select.value)]);
  test.onclick=()=>execute(lab.cases.map((_,i)=>i));
}
