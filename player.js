const onlineReferences = [
  ['HTML','Forms, document structure, interactive elements and components.','html'],
  ['Modern CSS','Selectors, design tokens, grid and responsive components.','modern-css'],
  ['Web APIs','Events, fetch, browser storage, workers and offline applications.','web-apis'],
  ['Accessibility','Keyboard focus, accessible forms, contrast and assistive technology.','accessibility'],
  ['JavaScript','Language fundamentals, modules, promises and async functions.','javascript'],
  ['React','Rendering, component state, effects and hooks.','react'],
  ['TypeScript','Type narrowing, functions, generics and runtime data.','typescript'],
  ['PostgreSQL','SQL, JSON and search with PostgreSQL.','postgresql']
];
function renderOnline(){
  document.title='Courses by topic · Orbit School';
  const local=onlineReferences.map(([name,desc,slug])=>({name,desc,slug,course:courses.find(c=>c.online===slug)})).filter(r=>r.course);
  const overview=renderOnlineOverviewCards(local);
  main.innerHTML=`<div class="catalog online-home"><h1>Courses by topic</h1><p class="lead">The same short lessons, grouped by what you want to build. Each one asks what the code will do before it runs, and it all runs in this browser.</p>
    ${overview.nudgeHtml}
    <div class="online-modules" id="lessons">${overview.cardsHtml}</div>
    <p class="catalog-more"><a href="?view=all">Browse all ${courses.length} courses</a> or <a href="?view=roadmap">follow the full-stack roadmap</a>.</p></div>`;
}
function sourceFile(c,unit){
  const slug=String(c?.slug||'');
  const lang=String(unit?.lab?.language||unit?.parts?.find?.(p=>p.kind==='code')?.lang||'').toLowerCase();
  if(slug.includes('python')||lang==='python'||lang==='py')return 'example.py';
  if(slug.includes('postgresql')||slug==='roadmap-databases'||lang==='sql')return 'workshop.sql';
  if(slug.includes('angular')||slug.includes('typescript')||lang==='ts'||lang==='typescript')return 'example.ts';
  if(slug==='vue'||lang==='vue')return 'CourseView.vue';
  if(slug==='svelte'||lang==='svelte')return 'CourseView.svelte';
  if(slug.includes('react')||slug==='solidjs'||lang==='tsx'||lang==='jsx')return 'CourseView.jsx';
  if(slug==='nodejs'||slug==='roadmap-node'||lang==='node')return 'server.mjs';
  if(unit?.live||slug==='modern-web-development'||slug.includes('html')||slug.includes('accessibility')||slug.includes('css')||lang==='html')return 'example.html';
  return 'example.js';
}
function sourceMarkup(code,line){
  const lines=code.split('\n');
  return `<ol class="source-lines" aria-label="Example source code">${lines.map((row,n)=>{
    const colored=row.split(/(\/\/.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:const|let|function|async|await|return|if|else|throw|import|from|class|SELECT|FROM|WHERE)\b)/g);
    return `<li ${n+1===line?'class="focused-line"':''}><code>${colored.map((s,i)=>i%2?`<b class="${s.startsWith('//')?'comment':/^["']/.test(s)?'literal':'keyword'}">${escapeHtml(s)}</b>`:escapeHtml(s)).join('')||' '}</code></li>`;
  }).join('')}</ol>`;
}
function quizStep(unit) {
  return {kind:'Predict',heading:'Predict the behavior',body:'Read the example and choose what you expect. Use your prediction to check your reasoning on the next step.',code:unit.code,quiz:unit};
}
const expectedTraces = {
  typescript:'For { ok: true, title: "Grid" }, label returns "GRID". For { ok: false, message: "Missing" }, it returns "Missing".',
  react:'The first render shows Seats: 1. After two clicks, the button shows Seats: 3.',
  'react-advanced':'A note entered on the Vue row stays with Vue after sorting by title, even when Vue moves to a different position.',
  angular:'Starting with two seats, update adds one. The next read of total() returns 90.',
  vue:'Starting with an empty Pinia store, save("vue") followed by save("vue") leaves one ID and a count of 1.',
  svelte:'Initial total: 50. After clicking Add seat: 75.',
  nodejs:'Given [{"title":"CSS"}] in a UTF-8 JSON file, awaiting titles(path) yields ["CSS"].',
  'postgresql-for-developers':'A course with no enrollments produces a report row with learners = 0.',
  'angular-advanced':'The first sum() returns 0. After expanding the view, the next read of sum() returns 13.',
  solidjs:'With query set to "c", matches() contains ["CSS", "React"].',
  lit:'With seats="4", the first render shows Seats: 4. One click changes the text to Seats: 5.',
  'web-frameworks-seminar':'Both components start at 0. Each click adds one to the displayed value.'
};
function courseFinderSteps(unit) {
  const starter=unit.code;
  const exact='return titles.filter(title => title === query);';
  const normalize='return titles.filter(title => title.toLowerCase().includes(query.trim().toLowerCase()));';
  const terms='const words = query.trim().toLowerCase().split(/\\s+/).filter(Boolean);\n  return titles.filter(title => words.every(word => title.toLowerCase().includes(word)));';
  const withFilter = implementation => starter.replace('return titles;',implementation).replace('// Return all titles matching every word.','// Return matching titles.');
  const finished='<style>\n  ul { display: grid; gap: 10px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 140px), 1fr)); padding: 0; }\n  li { list-style: none; padding: 12px; background: #e3f1fc; border-radius: 8px; }\n</style>\n'+withFilter(terms).replace('found.length + " courses"','found.length ? found.length + (found.length === 1 ? " course" : " courses") : "No courses match your search."');
  return [
    {kind:'Predict',heading:'What does the starter actually filter?',body:'The input already fires an event and the list redraws. Trace the value returned by matches before assuming the search works.',code:starter,focus:'return titles;',quiz:{answers:['Only titles containing CSS','All three titles, even after typing CSS','An empty list until Enter is pressed'],correct:1,feedback:['The query reaches matches, but where is it used?','Yes. The function returns the entire collection every time.','The input handler runs on each edit. Look at the returned array.']}},
    {kind:'Observe',heading:'Try an exact match',body:'Type CSS Grid in the output. Then delete Grid. The first input finds a title and the second loses it. Equality compares the complete strings.',code:withFilter(exact),focus:exact,run:true},
    {kind:'Change',heading:'Match part of a title',body:'Try css and then CSS. Lowercasing both operands makes these equivalent. Now try web css. A single substring still requires the words to be adjacent and in the same order.',code:withFilter(normalize),focus:normalize,run:true},
    {kind:'Compare',heading:'Match each word independently',body:'Try “ WEB   css ”, then “css web”. Splitting first gives two words. every keeps a title only when both occur. Clearing the input creates an empty array of words, so every title passes.',code:withFilter(terms),focus:'words.every',run:true},
    {kind:'Practice',heading:'Build and test your version',body:unit.task,code:starter,edit:true,checks:true},
    {kind:'Review',heading:'Inspect the complete course finder',body:'Use Tab to focus the search box, enter an unmatched word, then clear it. The status identifies the empty result while focus stays in the input. Resize the window to see the course cards wrap.',code:finished,focus:'No courses match',run:true,review:true}
  ];
}
function formSteps(unit){
  const broken=unit.code.replace('for="course"','for="old-course"');
  return [
    {kind:'Predict',heading:'Can this label focus the input?',body:'The label and field look related. Follow the target named in the label through the source.',code:broken,focus:'for="old-course"',quiz:{answers:['Yes, because the label sits directly above it.','No, because its target does not exist.'],correct:1,feedback:['Nearby elements do not automatically become a label and its control.','Exactly. The browser looks for an id matching old-course.']}},
    {kind:'Observe',heading:'Try the disconnected label',body:'Click the words “Find a course” in the running page. Then type a letter. The click did not focus the input. Clicking the input itself still works.',code:broken,focus:'for="old-course"',run:true},
    {kind:'Connect',heading:'Point the label at the field',body:'The label now names course, which is the field’s id. Click the label and type again. The browser sends the keystrokes to the field.',code:unit.code,focus:'for="course"',run:true},
    {kind:'Practice',heading:'Rename the field and keep the connection',body:'Change the input id to topic. Change the matching attribute on the label, run the preview, and verify that clicking the label still focuses the field.',code:unit.code,edit:true},
    {kind:'Review',heading:'Review the label connection',body:unit.explanation,code:unit.code,focus:'for="course"',review:true}
  ];
}
function offlineSteps(unit){
  const wrap=fnCode=>`<label><input type="checkbox" id="offline"> Offline mode</label>
<div style="display:flex;gap:8px;margin-bottom:8px">
  <button type="button" id="load">Read courses</button>
  <button type="button" id="clear-cache">Clear cache</button>
</div>
<p role="status" id="cache-status">Cache: empty</p>
<output id="cache-result"></output>
<script>
const __cacheStore = new Map();
const cache = {
  async match(url) {
    return __cacheStore.has(url) ? __cacheStore.get(url).clone() : undefined;
  },
  async put(url, res) {
    const body = await res.text();
    __cacheStore.set(url, new Response(body, { status: res.status, headers: res.headers }));
    document.querySelector("#cache-status").textContent = "Cache: stored " + url;
  }
};
async function fetch(url) {
  if (document.querySelector("#offline").checked) throw new TypeError("Network offline");
  return new Response(JSON.stringify(["HTML", "CSS", "Offline Apps"]), {
    status: 200,
    headers: { "Content-Type": "application/json" }
  });
}
${fnCode}
document.querySelector("#load").onclick = async () => {
  const out = document.querySelector("#cache-result");
  try {
    const courses = await readCourseList(cache);
    out.textContent = "Loaded: " + courses.join(", ");
  } catch (err) {
    out.textContent = "Error: " + err.message;
  }
};
document.querySelector("#clear-cache").onclick = () => {
  __cacheStore.clear();
  document.querySelector("#cache-status").textContent = "Cache: empty";
  document.querySelector("#cache-result").textContent = "";
};
<\/script>`;
  const working=wrap(unit.code);
  const noClone=wrap(unit.code.replace('response.clone()','response'));
  return [quizStep(unit),
    {kind:'Observe',heading:'Trace cache miss, populate, and offline hit',body:'Click Read courses while online to populate the cache. Then check Offline mode and click Read courses again: the cached response loads offline. Clear cache while offline to see a miss fail.',code:working,focus:'cache.match',run:true},
    {kind:'Compare',heading:'See why response.clone() is required',body:'This version passes response directly into cache.put without cloning. Click Read courses online: cache.put consumes the stream, so response.json() throws because the body can be read only once.',code:noClone,focus:'cache.put',run:true},
    {kind:'Practice',heading:'Test offline fallback and cache updates',body:'Click Read courses online, switch on Offline mode, and confirm the saved list still loads. Then edit readCourseList to catch an offline miss and return ["Offline fallback"] after clicking Clear cache.',code:working,edit:true},
    {kind:'Review',heading:'Review cache-first behavior',body:unit.explanation,code:working,focus:'cache.match',review:true}];
}
function lessonSteps(c,index,unit) {
  if(unit.steps)return unit.steps;
  if(c.slug==='modern-web-development'&&index===0)return formSteps(unit);
  if(c.slug==='modern-web-development'&&unit.title==='Ship a tested course finder')return courseFinderSteps(unit);
  if(c.slug==='modern-web-development'&&index===3)return offlineSteps(unit);
  if(c.slug==='modern-web-development'&&index===1){
    const narrow=unit.code.replace('display: grid;', 'width: 300px;\n    display: grid;');
    const wide=narrow.replace('300px','440px');
    return [quizStep(unit),
      {kind:'Observe',heading:'Fit two cards in 300 pixels',body:'The gap uses 10 pixels. The remaining 290 pixels are divided between two columns. Inspect the output: the third card begins a new row.',code:narrow,focus:'width: 300px',run:true},
      {kind:'Compare',heading:'Make room for the third column',body:'The only changed line sets a width of 440 pixels. Three minimum-width cards plus two gaps fit exactly. On a narrow screen, scroll the preview horizontally to inspect the fixed-width example.',code:wide,focus:'width: 440px',run:true},
      {kind:'Practice',heading:'Find the breakpoint yourself',body:'Set the width to 439px, run the preview, then increase it to 440px. Change the gap to 16px. Calculate and test the new threshold for three cards.',code:unit.code,edit:true},
      {kind:'Review',heading:'Check the column calculation',body:unit.explanation,code:wide,focus:'width: 440px',review:true}];
  }
  if(c.slug==='modern-web-development'&&index===2){
    const broken=unit.code.replace('if (!response.ok) throw new Error("Course list unavailable");','// Attempt JSON decoding even if the status is 404.');
    return [quizStep(unit),
      {kind:'Observe',heading:'Wait for the result',body:'Select Two courses, then Load courses. Watch Loading… change to 2 courses. Now choose Empty list. A successful request can return zero records.',code:unit.code,focus:'await response.json()',run:true},
      {kind:'Diagnose',heading:'Decode an error response',body:'This version omits the status check. Select 404, then load the courses. The response body contains plain text, so JSON parsing fails. Notice which part of the program produced the error.',code:broken,focus:'// Attempt JSON',run:true},
      {kind:'Fix',heading:'Handle the status before decoding',body:'The status check is back. Repeat the 404 request. The user now sees a course-loading error that explains the failed request.',code:unit.code,focus:'!response.ok',run:true},
      {kind:'Practice',heading:'Make the error message more specific',body:'Edit the error to include response.status. Run the preview and try 404. Verify that an empty but successful response still displays 0 courses.',code:unit.code,edit:true},
      {kind:'Review',heading:'Separate an empty list from an error',body:unit.explanation,code:unit.code,focus:'!response.ok',review:true}];
  }
  const live=Boolean(unit.live||unit.lab);
  const lab=typeof courseLab==='function'?courseLab(c.slug,unit.title):null;
  if(unit.workshop)return [
    {kind:'Predict',heading:'Trace the starting point',body:unit.introduction,code:unit.code,prompt:'Before changing the code, record what the starter already does and what it still needs to do.'},
    {kind:'Investigate',heading:'Set up the experiment',body:unit.task,code:unit.code,run:live,workspace:!live},
    {kind:'Practice',heading:'Implement and check your changes',body:unit.expected,code:unit.code,edit:live,notes:!live,workspace:!live,lab,checks:unit.checks},
    {kind:'Review',heading:'Compare with the worked solution',body:unit.reasoning,code:unit.solution,expected:unit.expected,review:true}
  ];
  return [
    quizStep(unit),
    {kind:'Trace',heading:'Follow the example',body:unit.explanation,code:unit.code,run:live,workspace:!live,expected:live?null:unit.expected||expectedTraces[c.slug]||'A matching cached response returns its saved JSON, even when the network is unavailable.'},
    {kind:'Practice',heading:lab?'Write it yourself':live?'Change the input and run it again':'Trace a different input',body:lab?'Edit the code in the playground until it does what its task asks, then run the checks. Your edits are saved in this browser.':live?'Change one value in the example. Predict the effect, run the page, and compare the result with your prediction.':unit.challenge,code:unit.code,edit:live,notes:!live,workspace:!live,lab},
    {kind:'Review',heading:'Compare with your prediction',body:'Set what you expected beside what the code does. Then answer one new case without looking back.',code:unit.code,expected:live?null:unit.expected||expectedTraces[c.slug],review:true}
  ];
}
const browserTraces={
  success:['Successful route','DNS   crm.example.test → 192.0.2.10','TLS   Connection established','HTTP  GET /leads','HTTP  200 OK · text/html','Body  <h1>Leads</h1>'],
  dns:['DNS failure','DNS   crn.example.test → name not found','TLS   No connection','HTTP  No request sent','Body  No response'],
  missing:['Missing route','DNS   crm.example.test → 192.0.2.10','TLS   Connection established','HTTP  GET /lead','HTTP  404 Not Found · text/plain','Body  Route unavailable']
};
function browserTrace(selected){
  return `<section class="road-reading lab"><h3>Simulated browser trace</h3><label for="trace-case">Request outcome</label><select id="trace-case">${Object.entries(browserTraces).map(([key,[label]])=>`<option value="${key}" ${key===selected?'selected':''}>${label}</option>`).join('')}</select><pre id="trace-output" role="status"></pre></section>`;
}
function reviewDraft(key,fallback=''){
  try{return localStorage.getItem(key)||fallback;}catch{return fallback;}
}
function findSnapshotTextarea(root,id){
  const inRoot=root?.querySelector?.('#'+id);
  if(inRoot&&inRoot.localName==='textarea')return inRoot;
  const inDoc=document.querySelector('#'+id);
  if(inDoc&&inDoc.localName==='textarea')return inDoc;
  return null;
}
function stripSnapshotHash(){
  try{
    if(typeof history!=='undefined'&&typeof history.replaceState==='function'&&typeof location!=='undefined'){
      history.replaceState(history.state,'',location.search||'?');
    }
  }catch{}
}
// The first answer is the prediction. Later attempts give feedback but do not replace it.
function readPrediction(draft,quiz){
  const saved=reviewDraft(draft+'.answer');
  const picked=saved===''?NaN:Number(saved);
  return Array.isArray(quiz?.answers)&&Number.isInteger(picked)&&picked>=0&&picked<quiz.answers.length?picked:-1;
}
function predictionMarkup({quiz,question,code,prompt,picked,note,review,predictHref}){
  if(quiz){
    if(picked<0)return review?`<p class="prediction-none">You haven’t made a prediction for this lesson. <a href="${predictHref}">Make one now</a></p>`:'';
    const right=picked===quiz.correct;
    return `${question?`<p class="prediction-question">${escapeHtml(question)}</p>`:''}<dl class="prediction" data-result="${right?'right':'wrong'}"><div class="prediction-said"><dt>You predicted</dt><dd>${escapeHtml(quiz.answers[picked])}</dd></div><div class="prediction-happened"><dt>What happens</dt><dd>${right?'Just as you said':escapeHtml(quiz.answers[quiz.correct])}</dd></div></dl>${code?`<details class="prediction-code"><summary>Show the code you predicted</summary><pre>${escapeHtml(code)}</pre></details>`:''}`;
  }
  if(!prompt)return '';
  if(!note)return review?`<p class="prediction-none">You haven’t written a prediction for this lesson. <a href="${predictHref}">Write one now</a></p>`:'';
  return `<dl class="prediction"><div class="prediction-said"><dt>You predicted</dt><dd>${escapeHtml(note)}</dd></div></dl>`;
}
function renderLesson(c,index,options={}) {
  const signal=options?.signal??(typeof currentRouteSignal==='function'?currentRouteSignal():undefined);
  if(signal?.aborted)return;
  const units=lessons[c.slug], unit=units[index], activities=addLessonActivities(c,unit,lessonSteps(c,index,unit));
  const theory=teachingStep(c,unit,index,activities);
  const steps=[theory,...activities];
  const requested=Number(params.get('step'));
  // Existing numeric bookmarks point to the same activities; out-of-range steps clamp to Review.
  const pos=Number.isInteger(requested)&&requested>=1?Math.min(requested,activities.length):0;
  const current=steps[pos];
  const checkpointIndex=current.review&&c.slug==='roadmap-python'&&['Stacks: matching brackets','Queues with collections.deque','Heaps and priority queues'].includes(unit.title)
    ?units.findIndex(item=>item.title===structureCheckpointTitle):-1;
  const requestedGoal=params.get('goal'),requestedPath=activePlan(requestedGoal);
  const inRequestedPath=requestedPath?.lessons.some(([slug,title])=>slug===c.slug&&title===unit.title);
  const goal=inRequestedPath?requestedGoal:courseGoal(c.slug),path=activePlan(goal);
  const pathIndex=path.lessons.findIndex(([slug,title])=>slug===c.slug&&title===unit.title);
  const item=path.lessons[pathIndex];
  const stepHref=n=>planLessonUrl(goal,item,n);
  const afterLesson=path.lessons[pathIndex+1]?planLessonUrl(goal,path.lessons[pathIndex+1]):planUrl(goal);
  const key=planProgressKey(goal,item);
  savePlanValue('orbit.plan.goal',goal);savePlanValue('orbit.plan.'+goal+'.last',key);savePlanValue(key+'.step',pos);
  savePlanValue('orbit.study.resume',JSON.stringify({key,goal,courseSlug:c.slug,courseTitle:c.title,lessonIndex:index,title:unit.title,step:pos}));
  const draft='orbit.work.'+c.slug+'.'+unit.title;
  const practice=steps.find(s=>s.kind==='Practice');
  const newDomEditor=c.slug==='roadmap-javascript'&&unit.title==='The DOM and events';
  const editorKey=newDomEditor?draft+'.editor':draft;
  const practiceKey=practice?.edit&&c.roadmap&&!newDomEditor?draft+'.observations':draft;
  const codeReview=current.review&&practice?.lab?`<details><summary>Compare your code with the solution</summary>${typeof renderDiffMarkup==='function'?renderDiffMarkup(reviewDraft(draft+'.lab',practice.lab.starter),practice.lab.solution):`<h3>Your code</h3><pre>${escapeHtml(reviewDraft(draft+'.lab',practice.lab.starter))}</pre><h3>One working solution</h3><pre>${escapeHtml(practice.lab.solution)}</pre>`}</details>`:'';
  const file=sourceFile(c,unit), courseGuide=guides[c.slug];
  document.title=current.kind+' · '+unit.title+' · Orbit School';
  const q=current.review&&!c.roadmap&&item?null:current.quiz;
  const question=q?`<fieldset class="choices"><legend>${escapeHtml(q.challenge||current.heading)}</legend>${q.answers.map((a,i)=>`<button type="button" class="choice" data-choice="${i}" aria-pressed="false"><b>${String.fromCharCode(65+i)}</b><span>${escapeHtml(a)}</span></button>`).join('')}</fieldset><p id="choice-result" role="status"></p>`:'';
  const hasNoteBox=Boolean((current.prompt||current.notes)&&!current.lab&&!current.edit);
  const predictPos=steps.findIndex(s=>s.kind==='Predict'),predictStep=steps[predictPos];
  const predicted=readPrediction(draft,predictStep?.quiz);
  // Roadmap reviews show a written prediction inside their review record instead.
  const prediction=predictStep&&pos>predictPos&&(predictStep.quiz||!current.workedAnswer)?predictionMarkup({code:predictStep.code!==current.code?predictStep.code:'',quiz:predictStep.quiz,question:predictStep.quiz?.challenge||predictStep.heading,prompt:predictStep.prompt,picked:predicted,note:reviewDraft(draft+'.prediction').trim(),review:current.review,predictHref:stepHref(predictPos)}):'';
  const isDone=completed.has(index),nextItem=path.lessons[pathIndex+1];
  const nextLabel=nextItem?'Next lesson: '+nextItem[1]:'Back to learning plan';
  const note=hasNoteBox?`<label class="note-title" for="notes">${escapeHtml(current.prompt||'Your implementation and observations')}</label><textarea id="notes" rows="4" spellcheck="false"></textarea>`:'';
  const focus=current.focus?current.code.split('\n').findIndex(l=>l.includes(current.focus))+1:0;
  const displayCode=current.code||(current===theory?(theory.source?.text||(typeof theory.exampleHtml==='string'?theory.exampleHtml:'')):'')||unit.code||'';
  const resolvedOutput=typeof resolveStepExpectedOutput==='function'?resolveStepExpectedOutput(c,unit,current,displayCode):(current.expected||unit.expected||unit.workedAnswer||unit.title+' output');
  const output=current.expected||resolvedOutput;
  const runKind=typeof stepSnippetRunnable==='function'?stepSnippetRunnable(c,unit,current,displayCode):'';
  const estMinutes=Math.max(4,Math.round(steps.length*1.5));
  const useCodeIo=!current.lab&&!current.edit&&(!current.materials||Boolean(displayCode));
  const outputHead=runKind?`<div class="terminal-head"><h3>Output</h3><button type="button" class="secondary step-run-btn" data-step-run="${escapeHtml(runKind)}">▶ Run</button></div>`:'<h3>Output</h3>';
  // Predict shows the code alone. Where the code can run, its output appears after the learner has answered.
  const codePanelHtml=useCodeIo?`<div class="code-io-grid"><section class="source-panel"><div class="source-header"><strong>${escapeHtml(current.file||file)}</strong><span>${focus?'changed in this step':'source code'}</span></div>${sourceMarkup(displayCode,focus)}</section>${current.kind==='Predict'&&!current.run&&!q?.prints?'':`<section class="step-output${current.run?'':' output-terminal'}"${q?.prints&&current===predictStep?' hidden':''}>${current.run?'<h3>Running example</h3><iframe id="step-preview" sandbox="allow-scripts allow-forms" title="Running example"></iframe>':`${outputHead}<pre class="terminal-out">${escapeHtml(output)}</pre><div class="step-live-host" hidden></div>`}</section>`}</div>`:'';
  const diagramHtml=typeof lessonFlowDiagramMarkup==='function'&&current===theory?lessonFlowDiagramMarkup(c,unit,current,file):'';
  main.classList.add('player-wrap');
  main.innerHTML=`<div class="lesson-player"><div class="player-crumb"><a href="${linkTo(c)}">${c.title}</a><span>›</span>Lesson ${index+1} of ${units.length}</div>
    <h1>${escapeHtml(unit.title)}</h1><p class="player-intro">${escapeHtml(unit.introduction)}</p>
    <p class="player-meta">About ${estMinutes} minutes, ${steps.length} steps, ${escapeHtml(String(unit.level||c.level).toLowerCase())} level</p>
    <div class="player-utilities"><button id="share-step" class="secondary share-step-btn">Share this step</button><a href="${planUrl(goal)}">${escapeHtml(path.title)} plan</a>${pos?`<a href="${stepHref(0)}">Theory &amp; worked example</a>`:''}<a href="${linkTo(c)}#lessons">Lesson contents</a><a href="?view=study&amp;track=${c.slug}#topic-${index+1}">Study by topic</a><span id="share-result" role="status"></span></div>
    ${pos===0?`<p class="plan-focus"><strong>What to watch</strong> ${escapeHtml(item[2])}</p>`:''}
    <div class="step-track" role="group" aria-label="Lesson steps">${steps.map((s,n)=>`<a href="${stepHref(n)}" title="${n+1}. ${escapeHtml(s.heading)}" aria-label="Step ${n+1}: ${escapeHtml(s.heading)}" ${n===pos?'aria-current="step"':''} class="${n<=pos?'reached':''}"><span></span><small>${escapeHtml(s.kind)}</small></a>`).join('')}</div>
    <div class="player-grid"><div class="player-left"><section class="step-card" data-step-kind="${escapeHtml(current.kind.toLowerCase())}"><div class="step-caption"><span class="step-pill-badge">${escapeHtml(current.kind)}</span><span>Step ${pos+1} of ${steps.length}</span></div>
    <h2>${escapeHtml(current.heading)}</h2>${current===theory?`<div class="theory-copy"><div class="explain-grid"><section class="explain-block"><h3>Core idea</h3>${roadmapParagraphs(theory.definition)}</section><section class="explain-block"><h3>${escapeHtml(theory.context&&theory.context!==theory.definition?theory.contextTitle:'Why it works')}</h3>${roadmapParagraphs(theory.context&&theory.context!==theory.definition?theory.context:'Follow the worked comparison beside this explanation, predict how the code reacts before running it, and test your solution in the browser sandbox.')}</section></div></div>`:`<p class="step-body-copy">${escapeHtml(current.body)}</p>`}${prediction}${question}${note}
    ${current.workedAnswer?`<section class="review-record">${predictStep?.quiz&&!reviewDraft(draft+'.prediction')?'':`<h3>Your prediction</h3><p>${escapeHtml(reviewDraft(draft+'.prediction','No prediction saved.'))}</p>`}<h3>Your practice notes</h3><p>${escapeHtml(reviewDraft(practiceKey,'No observations saved.'))}</p>${codeReview}<details id="worked-answer"><summary>Worked answer</summary><p>${escapeHtml(current.workedAnswer)}</p></details></section>`:(codeReview?`<section class="review-record">${codeReview}</section>`:'')}
    ${current.workspace?`<a class="workspace-link" href="${courseGuide[4]}">Open ${escapeHtml(courseGuide[3])}</a>`:''}
    ${current.review?planRecallMarkup(item,pathIndex,stepHref(Math.max(0,steps.findIndex(s=>s!==theory&&(s.scene||s.animation))))):''}
    ${current.review?'<p id="finish-result" role="status"></p>':''}
    ${current.review&&isDone&&goal===courseGoal(c.slug)?courseFinishMarkup(c,index):''}
    <div class="step-move">${pos?`<a class="secondary" href="${stepHref(pos-1)}">← Back</a>`:`<a class="secondary" href="${stepHref(theory.practiceIndex+1)}">Go to practice</a>`}
    ${pos+1<steps.length?`<a class="primary" href="${stepHref(pos+1)}">Next: ${escapeHtml(steps[pos+1].kind)}</a>`:`<a id="next-lesson" class="${isDone?'primary':'secondary'}" href="${afterLesson}">${isDone?escapeHtml(nextLabel):'Skip for now'}</a><button type="button" class="${isDone?'secondary':'primary'}" id="finish-step">${isDone?'Lesson completed ✓':nextItem?'Complete and continue':'Complete lesson'}</button>`}</div>
    <div class="step-key-hint" aria-hidden="true"><kbd>←</kbd><kbd>→</kbd><span>move between steps</span></div></section>
    ${(current===theory||current.review)&&typeof lessonStudyLinks==='function'?lessonStudyLinks(c,index):''}
    ${current===theory&&typeof lessonLearnCardMarkup==='function'?lessonLearnCardMarkup(c,unit,steps):''}</div>
    <div class="player-resizer" role="separator" aria-orientation="vertical" aria-label="Resize explanation and workspace panels" aria-valuemin="30" aria-valuemax="65" aria-valuenow="41" tabindex="0"></div>
    <div class="example-stack">${diagramHtml}${current.story?workedExampleMarkup(current.story):''}${current.scene?sceneMarkup(current.scene):''}${current.animation?tracePanel(current.animation):''}${current===theory?workedSource(theory):''}${current.trace?browserTrace(current.trace):''}${current.simulator&&typeof simulatorMarkup==='function'?simulatorMarkup(current.simulator):''}${current.lab?labMarkup(current.lab)+(typeof progressiveHintMarkup==='function'?progressiveHintMarkup(current.lab):''):current.edit?`<section class="source-panel"><div class="source-header"><strong>${escapeHtml(file)}</strong><span>Editable example</span></div>${editor()}</section>${!current.lab&&unit.solution&&typeof progressiveHintMarkup==='function'?progressiveHintMarkup({task:current.body,solution:unit.solution,hint:unit.expected}):''}`:current.materials&&!displayCode?roadmapMaterials(current.materials):codePanelHtml}${current.scenarioCheck&&!current.lab?scenarioCheckMarkup(current.scenarioCheck):''}</div></div>
    <div class="lesson-nav">${backLink(index?'Previous lesson':'Course outline',index?linkTo(c,index-1):linkTo(c)+'#outline')}<span>${completed.size} of ${units.length} lessons completed</span></div>
    ${checkpointIndex>=0?`<p class="resource"><a href="${linkTo(c,checkpointIndex)}">Try the support desk checkpoint: stack, queue or heap?</a></p>`:''}
    ${c.slug==='modern-web-development'&&index===1?'<p class="resource">Related lesson · <a href="?course=modern-css&amp;lesson=1">Respond to the width of a component</a></p>':''}</div>`;
  function complete(){
    completed.add(index);persist(progressKey,completed);
    const finishButton=document.querySelector('#finish-step'),nextLink=document.querySelector('#next-lesson');
    finishButton.textContent='Lesson completed ✓';finishButton.className='secondary';finishButton.disabled=true;
    if(nextLink){nextLink.className='primary';nextLink.textContent=nextLabel;}
    document.querySelector('#finish-result').textContent='Progress saved.';
    document.querySelector('.lesson-nav > span').textContent=completed.size+' of '+units.length+' lessons completed';
    // At the end of a course the next step is another course, so say that instead of "next lesson".
    const ending=goal===courseGoal(c.slug)&&!document.querySelector('.course-finish')?courseFinishMarkup(c,index):'';
    if(!ending)return false;
    document.querySelector('.step-move').insertAdjacentHTML('beforebegin',ending);
    document.querySelector('.course-finish').focus?.();
    return true;
  }
  if(current.run&&document.querySelector('#step-preview'))document.querySelector('#step-preview').srcdoc=previewDocument(current.code);
  if(current.review){
    const box=document.querySelector('.plan-recall'),key=checkpointKeys.get(item);
    const saved=reviewDraft(key);
    function feedback(result){
      const buttons=[...box.querySelectorAll('button')],picked=buttons.find(button=>button.dataset.recall===(result==='passed'?'pass':'retry'));
      if(picked)markAnswer(buttons,picked,result==='passed');
      box.querySelector('[role=status]').textContent=answerFeedback(result==='passed',item[6]);
      box.querySelector('a').hidden=result==='passed';
    }
    if(saved)feedback(saved);
    for(const button of box.querySelectorAll('button'))button.onclick=()=>{
      const result=button.dataset.recall==='pass'?'passed':'retry';
      feedback(result);
      if(typeof recordCheckpointAttempt==='function')recordCheckpointAttempt(key,result==='passed');
      savePlanValue(key,result);updateReviewBadge?.();
      if(result==='passed'){
        const finish=document.querySelector('#finish-step');
        if(!q||!finish?.disabled||completed.has(index))complete();
        else {
          const finishResult=document.querySelector('#finish-result');
          if(finishResult)finishResult.textContent='Answer the check question above to mark this lesson complete.';
        }
      }
    };
  }
  if(current.scene)bindScene(current.scene,main.querySelector('.scene'),{signal});
  if(current.animation)bindTracePanel(current.animation,{signal});
  if(current.simulator&&typeof bindSimulator==='function')bindSimulator(current.simulator,main.querySelector('.sim-panel'),{signal});
  if(current.story)bindWorkedExample(current.story,{signal});
  if(typeof bindLessonFlowDiagram==='function')bindLessonFlowDiagram(main,signal);
  const stepRunBtn=main.querySelector?.('[data-step-run]');
  if(stepRunBtn){
    stepRunBtn.addEventListener?.('click',async()=>{
      if(signal?.aborted)return;
      const outEl=main.querySelector('.output-terminal .terminal-out');
      const liveHost=main.querySelector('.output-terminal .step-live-host');
      const kind=stepRunBtn.getAttribute('data-step-run')||'';
      stepRunBtn.disabled=true;
      if(outEl)outEl.textContent='Running…';
      try{
        if(kind==='html'){
          if(liveHost){
            liveHost.hidden=false;
            liveHost.replaceChildren();
            const frame=document.createElement('iframe');
            frame.className='step-inline-frame';
            frame.setAttribute('sandbox','allow-scripts allow-forms');
            frame.title='Live HTML preview';
            frame.srcdoc=previewDocument(displayCode);
            liveHost.append(frame);
          }
          if(outEl)outEl.textContent='Rendered live HTML/CSS preview below.';
        }else if(kind==='sql'){
          const reply=await runSqlCase(displayCode,typeof WORKED_SQL_SEED==='string'?WORKED_SQL_SEED:'',null,signal);
          if(signal?.aborted)return;
          if(reply.error&&outEl){
            outEl.textContent='SQLite note: '+reply.error+'\n\nExpected output:\n'+output;
          }else if(outEl){
            const lines=[...(reply.lines||[]),...(reply.result||[]).map(r=>JSON.stringify(r))];
            outEl.textContent=lines.length?lines.join('\n'):output;
          }
        }else if(kind==='python'){
          const reply=await runPythonSnippet(displayCode,current.quiz?.packages,signal,text=>{if(outEl)outEl.textContent=text;});
          if(signal?.aborted)return;
          if(outEl)outEl.textContent=reply.error?reply.error+'\n\nExpected output:\n'+output:reply.text;
        }else if(kind==='ts'||kind==='tsx'){
          const compiled=typeof compileTypedSource==='function'?await compileTypedSource(displayCode,kind==='tsx',signal):{error:'TypeScript worker unavailable.'};
          if(signal?.aborted)return;
          if(outEl){
            outEl.textContent=compiled.error?`TS diagnostic line ${compiled.line||1}: ${compiled.error}`:`✓ TypeScript (${kind.toUpperCase()}) compiled with 0 errors.\n\nExpected runtime output:\n${output}`;
          }
        }else if(['angular','vue','svelte','solid','lit','framework'].includes(kind)&&typeof evaluateFrameworkSnippet==='function'){
          const res=evaluateFrameworkSnippet({framework:kind,source:displayCode});
          if(outEl)outEl.textContent=res.error?`Error: ${res.error}`:[...(res.logs||[]),res.text||output].filter(Boolean).join('\n');
        }else{
          const wrapped='async function solve(){ try{\n'+displayCode+'\n}catch(e){console.log("Error:",e.message);} await new Promise(done=>setTimeout(done,150)); return true; }';
          const reply=typeof runJsCase==='function'?await runJsCase(wrapped,null,null,signal):{lines:[]};
          if(signal?.aborted)return;
          if(outEl){
            if(reply.lines?.length)outEl.textContent=reply.lines.join('\n');
            else if(reply.error)outEl.textContent='Sandbox note: '+reply.error+'\n\n'+output;
            else outEl.textContent=output;
          }
        }
      }catch(err){
        if(!signal?.aborted&&outEl)outEl.textContent='Run note: '+(err?.message||err)+'\n\n'+output;
      }finally{
        if(!signal?.aborted)stepRunBtn.disabled=false;
      }
    },signal?{signal}:undefined);
  }
  const splitHandle=main.querySelector?.('.player-resizer'),splitGrid=main.querySelector?.('.player-grid');
  if(splitHandle&&splitGrid){
    let pct=41;
    try{const savedSplit=Number(localStorage.getItem('orbit.ui.split'));if(Number.isFinite(savedSplit)&&savedSplit>=30&&savedSplit<=65)pct=savedSplit;}catch{}
    const applySplit=next=>{
      pct=Math.max(30,Math.min(65,Math.round(next)));
      if(splitGrid.style?.setProperty)splitGrid.style.setProperty('--player-split',pct+'%');
      else if(splitGrid.style)splitGrid.style['--player-split']=pct+'%';
      splitHandle.setAttribute('aria-valuenow',String(pct));
      try{localStorage.setItem('orbit.ui.split',String(pct));}catch{}
    };
    if(splitGrid.style?.setProperty)splitGrid.style.setProperty('--player-split',pct+'%');
    else if(splitGrid.style)splitGrid.style['--player-split']=pct+'%';
    splitHandle.setAttribute('aria-valuenow',String(pct));
    splitHandle.addEventListener?.('keydown',ev=>{
      if(ev.key==='ArrowLeft'){ev.preventDefault();applySplit(pct-2);}
      else if(ev.key==='ArrowRight'){ev.preventDefault();applySplit(pct+2);}
    },signal?{signal}:undefined);
    splitHandle.addEventListener?.('pointerdown',down=>{
      if(down.button&&down.button!==0)return;
      down.preventDefault();
      splitHandle.classList?.add('is-dragging');
      const move=ev=>{
        const rect=splitGrid.getBoundingClientRect?.();
        if(!rect||!rect.width)return;
        applySplit(((ev.clientX-rect.left)/rect.width)*100);
      };
      const up=()=>{
        splitHandle.classList?.remove('is-dragging');
        window.removeEventListener?.('pointermove',move);
        window.removeEventListener?.('pointerup',up);
      };
      window.addEventListener?.('pointermove',move,signal?{signal}:undefined);
      window.addEventListener?.('pointerup',up,signal?{signal,once:true}:{once:true});
    },signal?{signal}:undefined);
  }
  if(current.exampleLab)bindTopicLab(current.exampleLab,draft+'.worked',{signal});
  if(current.exampleHtml)bindEditor(current.exampleHtml,draft+'.worked-html',false,{signal});
  if(current===theory&&!current.exampleLab&&!current.exampleHtml&&theory.source){
    const lang=detectSourceLang(theory.source,c,unit);
    if(lang==='ts'||lang==='tsx'){
      bindTypedPlayground(theory.source.text,lang==='tsx',draft+'.worked',{signal,autoWrapReact:lang==='tsx'});
    }else if(['angular','vue','svelte','solid','lit','framework'].includes(lang)&&typeof bindFrameworkLab==='function'){
      bindFrameworkLab({framework:lang,language:lang,starter:theory.source.text},draft+'.worked',{signal});
    }else if(lang==='json'&&isTsconfigJson(theory.source.text)){
      bindTsconfigChecker(main.querySelector('.tsconfig-checker'),{signal,draftKey:draft+'.worked.tsconfig'});
    }else if(lang==='sql'){
      bindSqlPreview(theory.source.text,draft+'.worked',{signal});
    }else if(lang==='node'&&typeof bindNodeLab==='function'){
      bindNodeLab({language:'Node.js',title:unit.title,task:'Edit and run this worked example inside the simulated Node.js sandbox.',starter:theory.source.text,solution:theory.source.text,cases:[],httpInteractive:/express|createServer/.test(theory.source.text)},draft+'.worked',{signal});
    }else if(lang==='html'){
      bindEditor(theory.source.text,draft+'.worked-html',false,{signal});
    }else if(lang==='js'){
      bindJsPreview(theory.source.text,draft+'.worked',{signal});
    }
  }
  if(current.trace){
    const choices=document.querySelector('#trace-case');
    const show=()=>{document.querySelector('#trace-output').textContent=browserTraces[choices.value].slice(1).join('\n');};
    choices.onchange=show;show();
  }
  if(current.lab)bindTopicLab(current.lab,draft,{signal});
  if(typeof bindProgressiveHints==='function')bindProgressiveHints(main);
  if(typeof bindDiffToggle==='function')bindDiffToggle(main);
  if(current.scenarioCheck&&!current.lab)bindScenarioCheck(current.scenarioCheck,draft);
  if(current.edit)bindEditor(current.code,editorKey,current.checks||false,{signal});
  const notesField=hasNoteBox?document.querySelector('#notes'):null;
  if(notesField)bindDraft(notesField,current.prompt?draft+'.prediction':practiceKey,{signal});
  if(current.review){
    const finish=document.querySelector('#finish-step');
    const finishResult=document.querySelector('#finish-result');
    finish.disabled=Boolean(q)||completed.has(index);
    if(finish.disabled&&!completed.has(index)&&finishResult)finishResult.textContent='Answer the check question above to unlock completion.';
    finish.onclick=()=>{
      if(complete())return;
      if(typeof navigateTo==='function')navigateTo(afterLesson);else location.href=afterLesson;
    };
  }
  function showChoice(button){
    const picked=Number(button.dataset.choice);
    markAnswer([...document.querySelectorAll('[data-choice]')],button,picked===q.correct);
    document.querySelector('#choice-result').textContent=answerFeedback(picked===q.correct,q.feedback[picked]);
    if(q.prints&&current===predictStep){const panel=document.querySelector('.step-output');if(panel)panel.hidden=false;}
    return picked;
  }
  if(q&&current===predictStep&&predicted>=0){
    const saved=[...document.querySelectorAll('[data-choice]')].find(b=>Number(b.dataset.choice)===predicted);
    if(saved)showChoice(saved);
  }
  if(q)document.querySelectorAll('[data-choice]').forEach(button=>button.onclick=()=>{
    const picked=showChoice(button);
    if(current===predictStep&&readPrediction(draft,q)<0)savePlanValue(draft+'.answer',picked);
    if(current.review&&c.roadmap){
      const finish=document.querySelector('#finish-step');
      const finishResult=document.querySelector('#finish-result');
      finish.disabled=picked!==q.correct||completed.has(index);
      if(picked===q.correct){
        document.querySelector('#worked-answer').open=true;
        if(finishResult&&!completed.has(index))finishResult.textContent='Check passed. You can complete the lesson now.';
      }
    }else if(current.review&&picked===q.correct){document.querySelector('#finish-step').disabled=false;complete();}
  });
  document.querySelector('#share-step').onclick=async()=>{
    const href=new URL(stepHref(pos),location.href).href;
    try{await navigator.clipboard.writeText(href);document.querySelector('#share-result').textContent='Link copied.';}
    catch{document.querySelector('#share-result').textContent=href;}
  };
  document.addEventListener('keydown',e=>{
    if(signal?.aborted)return;
    if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented||document.querySelector('dialog[open]')||e.target?.closest?.('input,textarea,select,button,[contenteditable=true]'))return;
    const next=pos+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0);
    if(next!==pos&&next>=0&&next<steps.length){
      e.preventDefault();
      if(typeof navigateTo==='function')navigateTo(stepHref(next));
      else location.href=stepHref(next);
    }
  },signal?{signal}:undefined);

  const rawHash=typeof location!=='undefined'?(location.hash||''):'';
  if(rawHash.startsWith('#snapshot=')&&typeof decodeCodeSnapshot==='function'){
    Promise.resolve(decodeCodeSnapshot(rawHash)).then(snapshot=>{
      if(!snapshot||signal?.aborted)return;
      const playerEl=main.querySelector?.('.lesson-player')||document.querySelector('.lesson-player')||main;
      if(!playerEl)return;
      const staleBanner=playerEl.querySelector?.('.snapshot-banner');
      if(staleBanner&&staleBanner.classList?.contains?.('snapshot-banner'))staleBanner.remove?.();

      const banner=document.createElement('div');
      banner.className='snapshot-banner';
      banner.setAttribute('role','region');
      banner.setAttribute('aria-label','Shared code snapshot');

      const msg=document.createElement('p');
      msg.className='snapshot-banner-message';
      msg.setAttribute('role','status');
      msg.textContent='Load shared code into editor? Your current saved draft will be backed up first.';

      const actionsRow=document.createElement('div');
      actionsRow.className='snapshot-banner-actions';

      const loadBtn=document.createElement('button');
      loadBtn.type='button';
      loadBtn.className='primary';
      loadBtn.id='snapshot-load';
      loadBtn.textContent='Load snapshot';

      const dismissBtn=document.createElement('button');
      dismissBtn.type='button';
      dismissBtn.className='secondary';
      dismissBtn.id='snapshot-dismiss';
      dismissBtn.textContent='Dismiss';

      actionsRow.append(loadBtn,dismissBtn);
      banner.append(msg,actionsRow);

      const grid=playerEl.querySelector?.('.player-grid');
      if(grid&&grid.classList?.contains?.('player-grid')&&typeof grid.before==='function'){
        grid.before(banner);
      }else{
        playerEl.prepend?.(banner);
      }

      const listenerOpts=signal?{signal}:undefined;
      loadBtn.addEventListener('click',()=>{
        if(signal?.aborted)return;
        const typedEl=findSnapshotTextarea(main,'typed-code');
        const labEl=findSnapshotTextarea(main,'lab-code');
        const sqlEl=findSnapshotTextarea(main,'sql-code');
        const jsEl=findSnapshotTextarea(main,'js-code');
        const htmlEl=findSnapshotTextarea(main,'code');
        const editorEl=typedEl||labEl||sqlEl||jsEl||htmlEl;
        if(!editorEl){
          stripSnapshotHash();
          actionsRow.remove();
          msg.textContent='Open an editable practice step in this lesson to load shared code.';
          return;
        }
        const inputEl=editorEl===labEl?findSnapshotTextarea(main,'lab-input'):null;
        const key=typedEl
          ?draft+'.worked.typed'
          :labEl
            ?(current.exampleLab||current===theory?draft+'.worked':draft)+'.lab'
            :sqlEl
              ?draft+'.worked.sql'
              :jsEl
                ?draft+'.worked.js'
                :((current.exampleHtml||current===theory)?draft+'.worked-html':editorKey);
        const inputKey=inputEl
          ?(current.exampleLab?draft+'.worked':draft)+'.python-input'
          :null;
        const starterCode=(typedEl||sqlEl||jsEl)
          ?(theory?.source?.text??'')
          :labEl
            ?(current.exampleLab?.starter??current.lab?.starter??theory?.source?.text??'')
            :(current.exampleHtml??(current===theory?theory?.source?.text:current.code)??'');

        const savedCode=key?reviewDraft(key,''):'';
        const savedInput=inputKey?reviewDraft(inputKey,''):'';
        const currentValue=String(editorEl.value??'');
        const inputValue=inputEl?String(inputEl.value??''):null;
        const hasDraft=
          savedCode.trim().length>0||
          savedInput.trim().length>0||
          (currentValue.trim().length>0&&currentValue!==starterCode);

        let backedUp=false;
        if(hasDraft){
          try{
            localStorage.setItem('orbit.snapshot.backup',JSON.stringify({
              savedAt:new Date().toISOString(),
              key,
              code:currentValue,
              inputKey,
              inputValue
            }));
            backedUp=true;
          }catch{}
        }

        editorEl.value=snapshot.code;
        editorEl.dispatchEvent(new Event('input',{bubbles:true}));
        if(inputEl&&typeof snapshot.input==='string'){
          inputEl.value=snapshot.input;
          inputEl.dispatchEvent(new Event('input',{bubbles:true}));
        }
        stripSnapshotHash();
        actionsRow.remove();
        msg.textContent=backedUp
          ?'Shared code loaded. Previous draft backed up.'
          :'Shared code loaded.';
      },listenerOpts);

      dismissBtn.addEventListener('click',()=>{
        if(signal?.aborted)return;
        stripSnapshotHash();
        banner.remove();
      },listenerOpts);
    }).catch(()=>{});
  }
}
