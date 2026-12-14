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
  document.title='Online courses · Orbit School';
  main.innerHTML=`<div class="online-home"><div class="kicker">Online learning</div><h1>Learn one running example at a time.</h1><p class="lead">Open a lesson, predict the result, then work through the code. Your practice drafts and completed lessons are saved in this browser.</p>
    <p class="actions"><a class="primary" href="?view=plan">Study plan and lead tracker project →</a></p>
    <h2>Orbit School lessons</h2><div class="grid">${courses.map(c=>`<article class="card"><div class="card-head">${mark(c)}<span class="kicker">${lessons[c.slug].length} lessons</span></div><h3><a href="${linkTo(c)}">${c.title}</a></h3><p>${guides[c.slug][2]}</p></article>`).join('')}</div>
    <section id="oblicum-online"><h2>Study with Oblicum</h2><p>Continue with Rick Beerendonk’s free, self-paced courses on Oblicum.</p>
    <ul class="reference-list">${onlineReferences.map(([name,desc,slug])=>`<li><a href="https://oblicum.com/training/online/${slug}"><strong>${name} ↗</strong><small>${desc}</small></a></li>`).join('')}</ul></section></div>`;
}
function sourceFile(c,unit){
  if(unit.live||unit.lab||c.slug==='modern-web-development')return 'example.html';
  if(c.slug.includes('postgresql'))return 'workshop.sql';
  if(c.slug.includes('angular')||c.slug==='typescript')return 'example.ts';
  if(c.slug==='vue')return 'CourseView.vue';
  if(c.slug==='svelte')return 'CourseView.svelte';
  if(c.slug.includes('react')||c.slug==='solidjs')return 'CourseView.jsx';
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
    {...quizStep(unit),kind:'Review',review:true}
  ];
}
function lessonSteps(c,index,unit) {
  if(unit.steps)return unit.steps;
  if(c.slug==='modern-web-development'&&index===0)return formSteps(unit);
  if(c.slug==='modern-web-development'&&unit.title==='Ship a tested course finder')return courseFinderSteps(unit);
  if(c.slug==='modern-web-development'&&index===1){
    const narrow=unit.code.replace('display: grid;', 'width: 300px;\n    display: grid;');
    const wide=narrow.replace('300px','440px');
    return [quizStep(unit),
      {kind:'Observe',heading:'Fit two cards in 300 pixels',body:'The gap uses 10 pixels. The remaining 290 pixels are divided between two columns. Inspect the output: the third card begins a new row.',code:narrow,focus:'width: 300px',run:true},
      {kind:'Compare',heading:'Make room for the third column',body:'The only changed line sets a width of 440 pixels. Three minimum-width cards plus two gaps fit exactly. On a narrow screen, scroll the preview horizontally to inspect the fixed-width example.',code:wide,focus:'width: 440px',run:true},
      {kind:'Practice',heading:'Find the breakpoint yourself',body:'Set the width to 439px, run the preview, then increase it to 440px. Change the gap to 16px. Calculate and test the new threshold for three cards.',code:unit.code,edit:true},
      {...quizStep(unit),kind:'Review',heading:'Check the column calculation',review:true}];
  }
  if(c.slug==='modern-web-development'&&index===2){
    const broken=unit.code.replace('if (!response.ok) throw new Error("Course list unavailable");','// Attempt JSON decoding even if the status is 404.');
    return [quizStep(unit),
      {kind:'Observe',heading:'Wait for the result',body:'Select Two courses, then Load courses. Watch Loading… change to 2 courses. Now choose Empty list. A successful request can return zero records.',code:unit.code,focus:'await response.json()',run:true},
      {kind:'Diagnose',heading:'Decode an error response',body:'This version omits the status check. Select 404, then load the courses. The response body contains plain text, so JSON parsing fails. Notice which part of the program produced the error.',code:broken,focus:'// Attempt JSON',run:true},
      {kind:'Fix',heading:'Handle the status before decoding',body:'The status check is back. Repeat the 404 request. The user now sees a course-loading error that explains the failed request.',code:unit.code,focus:'!response.ok',run:true},
      {kind:'Practice',heading:'Make the error message more specific',body:'Edit the error to include response.status. Run the preview and try 404. Verify that an empty but successful response still displays 0 courses.',code:unit.code,edit:true},
      {...quizStep(unit),kind:'Review',heading:'Separate an empty list from an error',review:true}];
  }
  const live=Boolean(unit.live||unit.lab);
  const lab=typeof courseLab==='function'?courseLab(c.slug,unit.title):null;
  if(unit.workshop)return [
    {kind:'Predict',heading:'Trace the starting point',body:unit.introduction,code:unit.code,prompt:'Before changing the code, record what the starter already does and what it still needs to do.'},
    {kind:'Investigate',heading:'Set up the experiment',body:unit.task,code:unit.code,run:live,workspace:!live},
    {kind:'Practice',heading:'Implement and check your changes',body:unit.expected,code:unit.code,edit:live,notes:!live,workspace:!live,lab},
    {kind:'Review',heading:'Compare with the worked solution',body:unit.reasoning,code:unit.solution,expected:unit.expected,review:true}
  ];
  return [
    quizStep(unit),
    {kind:'Trace',heading:'Follow the example',body:unit.explanation,code:unit.code,run:live,workspace:!live,expected:live?null:expectedTraces[c.slug]||'A matching cached response returns its saved JSON, even when the network is unavailable.'},
    {kind:'Practice',heading:live?'Change the input and run it again':'Trace a different input',body:live?'Change one value in the example. Predict the effect, run the page, and compare the result with your prediction.':unit.challenge,code:unit.code,edit:live,notes:!live,workspace:!live,lab},
    {kind:'Review',heading:'Check your reasoning',body:unit.explanation,code:unit.code,quiz:unit,review:true}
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
function renderLesson(c,index,options={}) {
  const signal=options?.signal??(typeof currentRouteSignal==='function'?currentRouteSignal():undefined);
  if(signal?.aborted)return;
  const units=lessons[c.slug], unit=units[index], activities=addLessonActivities(c,unit,lessonSteps(c,index,unit));
  const theory=teachingStep(c,unit,index,activities);
  const steps=[theory,...activities];
  const requested=Number(params.get('step'));
  // Existing numeric bookmarks point to the same activities. The opening lesson has its own URL.
  const pos=Number.isInteger(requested)&&requested>=1&&requested<=activities.length?requested:0;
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
  const draft='orbit.work.'+c.slug+'.'+unit.title;
  const practice=steps.find(s=>s.kind==='Practice');
  const newDomEditor=c.slug==='roadmap-javascript'&&unit.title==='The DOM and events';
  const editorKey=newDomEditor?draft+'.editor':draft;
  const practiceKey=practice?.edit&&c.roadmap&&!newDomEditor?draft+'.observations':draft;
  const codeReview=current.review&&practice?.lab?`<details><summary>Compare your code with the solution</summary><h3>Your code</h3><pre>${escapeHtml(reviewDraft(draft+'.lab',practice.lab.starter))}</pre><h3>One working solution</h3><pre>${escapeHtml(practice.lab.solution)}</pre></details>`:'';
  const file=c.roadmap?'HTML preview':sourceFile(c,unit), courseGuide=guides[c.slug];
  document.title=current.kind+' · '+unit.title+' · Orbit School';
  const q=current.quiz;
  const question=q?`<fieldset class="choices"><legend>${escapeHtml(q.challenge||current.heading)}</legend>${q.answers.map((a,i)=>`<button type="button" class="choice" data-choice="${i}" aria-pressed="false"><b>${String.fromCharCode(65+i)}</b><span>${escapeHtml(a)}</span></button>`).join('')}</fieldset><p id="choice-result" role="status"></p>`:'';
  const note=current.prompt||current.notes?`<label class="note-title" for="notes">${escapeHtml(current.prompt||'Your implementation and observations')}</label><textarea id="notes" rows="4" spellcheck="false"></textarea>`:'';
  const focus=current.focus?current.code.split('\n').findIndex(l=>l.includes(current.focus))+1:0;
  const output=current.kind==='Predict'?'Make a prediction, then continue to inspect the example.':current.expected||'Read the source alongside the explanation. Use the course workspace to run this example.';
  main.classList.add('player-wrap');
  main.innerHTML=`<div class="lesson-player"><div class="player-crumb"><a href="${linkTo(c)}">${c.title}</a><span>›</span>Lesson ${index+1} of ${units.length}</div>
    <h1>${escapeHtml(unit.title)}</h1>${pos?`<p class="player-intro">${escapeHtml(unit.introduction)}</p>`:''}
    <div class="player-meta">${unit.level||c.level} · ${c.roadmap?'Roadmap lesson':unit.workshop?'Guided lab':'Lesson'} · ${steps.length} steps</div>
    <div class="player-utilities"><button id="share-step">Copy step link</button><a href="${planUrl(goal)}">${escapeHtml(path.title)} plan</a>${pos?`<a href="${stepHref(0)}">Theory &amp; worked example</a>`:''}<a href="${linkTo(c)}#lessons">Lesson contents</a><span id="share-result" role="status"></span></div>
    ${pos===0?`<p class="plan-focus"><strong>What to watch</strong> ${escapeHtml(item[2])}</p>`:''}
    <div class="step-track" role="group" aria-label="Lesson steps">${steps.map((s,n)=>`<a href="${stepHref(n)}" title="${n+1}. ${escapeHtml(s.heading)}" aria-label="Step ${n+1}: ${escapeHtml(s.heading)}" ${n===pos?'aria-current="step"':''} class="${n<=pos?'reached':''}"><span></span><small>${escapeHtml(s.kind)}</small></a>`).join('')}</div>
    <div class="player-grid"><section class="step-card"><div class="step-caption"><strong>${current.kind}</strong><span>Step ${pos+1} of ${steps.length}</span></div>
    <h2>${escapeHtml(current.heading)}</h2>${current===theory?`<div class="theory-copy">${roadmapParagraphs(theory.definition)}${theory.context&&theory.context!==theory.definition?`<h3>${theory.contextTitle}</h3>${roadmapParagraphs(theory.context)}`:''}</div>`:`<p>${escapeHtml(current.body)}</p>`}${question}${note}
    ${current.workedAnswer?`<section class="review-record"><h3>Your prediction</h3><p>${escapeHtml(reviewDraft(draft+'.prediction','No prediction saved.'))}</p><h3>Your practice notes</h3><p>${escapeHtml(reviewDraft(practiceKey,'No observations saved.'))}</p>${codeReview}<details id="worked-answer"><summary>Worked answer</summary><p>${escapeHtml(current.workedAnswer)}</p></details></section>`:''}
    ${current.workspace?`<a class="workspace-link" href="${courseGuide[4]}">Open ${escapeHtml(courseGuide[3])} ↗</a>`:''}
    ${current.review?planRecallMarkup(item,pathIndex,stepHref(Math.max(0,steps.findIndex(s=>s!==theory&&s.animation)))):''}
    ${current.review?`<button class="primary" id="finish-step">${completed.has(index)?'Lesson completed ✓':'Mark lesson complete'}</button><p id="finish-result" role="status"></p>`:''}
    <div class="step-move">${pos?`<a class="secondary" href="${stepHref(pos-1)}">← Back</a>`:`<a class="secondary" href="${stepHref(theory.practiceIndex+1)}">Go to practice</a>`}
    ${pos+1<steps.length?`<a class="primary" href="${stepHref(pos+1)}">${steps[pos+1].animation?'Watch the animated explanation':'Next: '+steps[pos+1].kind} →</a>`:`<a class="primary" href="${afterLesson}">${path.lessons[pathIndex+1]?'Next in plan':'Review learning plan'} →</a>`}</div></section>
    <div class="example-stack">${current.story?workedExampleMarkup(current.story):''}${current.animation?tracePanel(current.animation):''}${current===theory?workedSource(theory):''}${current.trace?browserTrace(current.trace):''}${current.scenarioCheck&&!current.lab?scenarioCheckMarkup(current.scenarioCheck):''}${current.lab?labMarkup(current.lab):current.materials?roadmapMaterials(current.materials):`<section class="source-panel"><div class="source-header"><strong>${file}</strong><span>${current.edit?'Editable example':focus?'Highlighted line':'Source code'}</span></div>
    ${current.edit?editor():sourceMarkup(current.code,focus)}</section>`}
    ${current.lab||current.edit||(current.materials&&!current.run)?'':`<section class="step-output"><h3>${current.run?'Running example':current.kind==='Predict'?'Your prediction':current.expected?'Expected result':'Reading guide'}</h3>${current.run?'<iframe id="step-preview" sandbox="allow-scripts" title="Running example"></iframe>':`<p>${escapeHtml(output)}</p>`}</section>`}</div></div>
    <div class="lesson-nav">${backLink(index?'Previous lesson':'Course outline',index?linkTo(c,index-1):linkTo(c)+'#outline')}<span>${completed.size} of ${units.length} lessons completed</span></div>
    ${checkpointIndex>=0?`<p class="resource"><a href="${linkTo(c,checkpointIndex)}">Try the support desk checkpoint: stack, queue or heap? →</a></p>`:''}
    ${c.slug==='modern-web-development'&&index===1?'<p class="resource">Related lesson · <a href="?course=modern-css&amp;lesson=1">Respond to the width of a component →</a></p>':''}</div>`;
  function complete(){
    completed.add(index);persist(progressKey,completed);
    document.querySelector('#finish-step').textContent='Lesson completed ✓';
    document.querySelector('#finish-result').textContent='Progress saved.';
    document.querySelector('.lesson-nav > span').textContent=completed.size+' of '+units.length+' lessons completed';
  }
  if(current.run)document.querySelector('#step-preview').srcdoc=previewDocument(current.code);
  if(current.review){
    const box=document.querySelector('.plan-recall'),key=checkpointKeys.get(item);
    const saved=reviewDraft(key);
    function feedback(result){
      for(const button of box.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.recall===(result==='passed'?'pass':'retry')));
      box.querySelector('[role=status]').textContent=(result==='passed'?'Correct. ':'Try again. ')+item[6];
      box.querySelector('a').hidden=result==='passed';
    }
    if(saved)feedback(saved);
    for(const button of box.querySelectorAll('button'))button.onclick=()=>{
      const result=button.dataset.recall==='pass'?'passed':'retry';
      savePlanValue(key,result);feedback(result);
      if(result==='passed'){
        const finish=document.querySelector('#finish-step');
        if(!q||!finish?.disabled||completed.has(index))complete();
      }
    };
  }
  if(current.animation)bindTracePanel(current.animation,{signal});
  if(current.story)bindWorkedExample(current.story,{signal});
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
  if(current.scenarioCheck&&!current.lab)bindScenarioCheck(current.scenarioCheck,draft);
  if(current.edit)bindEditor(current.code,editorKey,Boolean(current.checks),{signal});
  if(current.prompt||current.notes)bindDraft(document.querySelector('#notes'),current.prompt?draft+'.prediction':practiceKey,{signal});
  if(current.review){
    const finish=document.querySelector('#finish-step');
    finish.disabled=Boolean(q)&&!completed.has(index);
    finish.onclick=complete;
  }
  if(q)document.querySelectorAll('[data-choice]').forEach(button=>button.onclick=()=>{
    const picked=Number(button.dataset.choice);
    document.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',b===button));
    document.querySelector('#choice-result').textContent=q.feedback[picked];
    if(current.review&&c.roadmap){
      document.querySelector('#finish-step').disabled=picked!==q.correct&&!completed.has(index);
      if(picked===q.correct)document.querySelector('#worked-answer').open=true;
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
            ?(current.exampleLab?draft+'.worked':draft)+'.lab'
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
            ?(current.exampleLab?.starter??current.lab?.starter??'')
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
