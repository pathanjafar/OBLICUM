const roadmapLevels = ['', 'Beginner', 'Intermediate', 'Advanced'];
const roadmapSymbols = {
  foundations:'⌘', html:'5', css:'CSS', javascript:'JS', typescript:'TS',
  react:'⚛', node:'N', python:'Py', databases:'SQL', 'system-design':'⇄', engineering:'{}'
};
const roadmapLabels = {what:'The concept', why:'Why it matters', how:'How it works', mistake:'Common mistake', tip:'Remember', yours:'Project example from the roadmap',cost:'Time and space complexity'};
const roadmapTracks = [];

function plainRoadmap(text) {
  return text.replace(/\*\*(.+?)\*\*/g,'$1').replace(/`([^`]+)`/g,'$1');
}
function roadmapInline(text) {
  return text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g).map(fragment=>{
    if(fragment.startsWith('`')&&fragment.endsWith('`'))return '<code>'+escapeHtml(fragment.slice(1,-1))+'</code>';
    if(fragment.startsWith('**')&&fragment.endsWith('**'))return '<strong>'+escapeHtml(fragment.slice(2,-2))+'</strong>';
    return escapeHtml(fragment);
  }).join('');
}
function roadmapParagraphs(text) {
  let html='', list=false;
  for(const line of text.split('\n')){
    if(line.startsWith('- ')){
      if(!list)html+='<ul>';
      list=true;
      html+='<li>'+roadmapInline(line.slice(2))+'</li>';
    }else{
      if(list)html+='</ul>';
      list=false;
      if(line.trim())html+='<p>'+roadmapInline(line)+'</p>';
    }
  }
  return html+(list?'</ul>':'');
}
function roadmapMaterials(parts) {
  return parts.map(part=>part.kind==='code'?
    `<section class="source-panel"><div class="source-header"><strong>${escapeHtml(part.lang||'Example')}</strong></div>${sourceMarkup(part.text,0)}</section>`:
    `<section class="road-reading"><h3>${roadmapLabels[part.kind]}</h3>${roadmapParagraphs(part.text)}</section>`).join('');
}

// Small, self-contained previews. Server, infrastructure and shell snippets are reading examples.
const roadmapCssFixtures = {
  'The box model':'<article class="card">Inspect the card width, padding and border.</article>',
  'Flexbox':'<div class="toolbar"><button>Previous</button><b>April</b><button>Next</button></div>',
  'Grid':'<div class="layout"><aside>Tracks</aside><main>Current lesson</main></div>',
  'Transitions':'<button class="btn">Hover over this button</button>',
  'Keyframe animations':'<div class="spinner" aria-label="Loading"></div>',
  'Positioning':'<article class="card" style="height:70px">Course <span class="badge">New</span></article>',
  'Display: block, inline and none':'<span class="tag">HTML</span><span class="tag">CSS</span><p class="hidden">Hidden text</p>'
};
function roadmapPreview(track,topic,samples) {
  if(track.slug==='javascript'&&topic.title==='The DOM and events')return '<label>Name <input id="name"></label>\n<button id="add">Add lead</button><ul id="list"></ul>\n<script>\ndocument.querySelector("#add").onclick = () => {\n  const item = document.createElement("li");\n  item.textContent = document.querySelector("#name").value;\n  document.querySelector("#list").append(item);\n};\n<\/script>';
  const first=samples[0];
  if(!first)return '';
  if(track.slug==='html'&&['Document structure','Lists and tables','Forms','Accessibility basics'].includes(topic.title)&&first.lang==='html')return first.text;
  const fixture=track.slug==='css'&&roadmapCssFixtures[topic.title];
  return fixture?'<style>\n'+first.text+'\n</style>\n'+fixture:'';
}
function roadmapLesson(track,topic,index) {
  if(topic.steps){
    if(topic.title===structureCheckpointTitle){
      topic.steps[1].animation=dsaTraces[topic.title];
      topic.steps[3].lab=pythonLab(topic.title,'def undo_two(closed):\n    return [closed.pop() for _ in range(min(2, len(closed)))]',
        'assert undo_two(["Mia", "Zoe", "Bo"]) == ["Bo", "Zoe"]\nassert undo_two(["Mia"]) == ["Mia"]\nassert undo_two([]) == []','Remove up to two items from the right of the stack.');
      topic.steps[3].body+=' Implement undo_two(closed) to return up to two reopened names, newest first.';
    }
    return {title:topic.title,section:topic.section,level:roadmapLevels[topic.level],
      introduction:topic.introduction,task:topic.exercise,steps:topic.steps};
  }
  const parts=topic.parts;
  const select=(...kinds)=>parts.filter(part=>kinds.includes(part.kind));
  const foundation=select('what');
  const context=select('why','how');
  const samples=select('code');
  const cautions=select('mistake','tip','yours','cost');
  const introduction=plainRoadmap(foundation[0].text.split('\n')[0]);
  const preview=roadmapPreview(track,topic,samples);
  const code=samples[0]?.text||topic.exercise;
  const sourceLang=samples[0]?.lang||'';
  const claim=topic.claim??roadmapMisconceptions[track.slug].split('\n')[index];
  const lab=track.slug==='python'?pythonFundamentals.get(topic.title):topicLab(track.slug,topic.title);
  const correct=(Array.from(topic.title).reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%2);
  const answers=[claim,claim],feedback=[];
  answers[correct]=topic.answer;
  feedback[correct]='Correct. '+topic.answer;
  feedback[1-correct]='Revisit the proposed explanation. '+topic.answer;
  const quiz={challenge:topic.exercise,answers,correct,feedback};
  // All source sections are represented, including topics that contain several code samples.
  const unit={
    title:topic.title, section:topic.section, level:roadmapLevels[topic.level], introduction, code, sourceLang, task:topic.exercise,
    steps:[
      {kind:'Predict',heading:topic.exercise,body:'Record your first answer. You can compare it with the worked answer in Review.',code,
       prompt:'Your prediction',materials:foundation},
      {kind:'Observe',heading:'Study the example',body:context.length?'Trace the example alongside the explanation.':'Identify the relevant inputs, decisions and result in the reference material.',code,
       materials:[...context,...samples,...(!context.length&&!samples.length?foundation:[])]},
      {kind:'Compare',heading:cautions.length?'Consider the trade-offs':'Connect the example to the concept',
       body:cautions.length?'Use the roadmap notes to check the assumptions in your first answer.':topic.exercise,
       code:preview||code,materials:cautions.length?cautions:context.length?context:foundation,run:Boolean(preview)},
      {kind:'Practice',heading:lab?'Test your implementation':'Test a teammate’s claim',body:lab?'Predict what the second input will return. Run your implementation on each case, then record what you changed and why.':'A teammate says, “'+claim+'” '+(preview?'Edit the example to test the claim.':'Describe a case in which that advice gives the wrong result.')+' Record the evidence and the correction.',
       code:preview||code,edit:Boolean(preview),notes:true,lab,materials:preview||lab?undefined:samples.length?samples:foundation},
      {kind:'Review',heading:'Check your reasoning',body:'Choose the explanation you would use in a code review. Compare it with your earlier prediction.',code,quiz,workedAnswer:topic.answer,materials:samples.length?samples:foundation,review:true}
    ]
  };
  if(lab&&(lab.language==='Python'||lab.language==='React'||lab.mode==='tsconfig'))unit.steps[3].body=lab.task;
  if(topic.tests){
    const [,observe,compare,practice,review]=unit.steps;
    observe.heading='Trace the Python example';
    observe.animation=dsaTraces[topic.title];
    compare.heading='Check the cost and assumptions';
    compare.body='A teammate says, “'+claim+'” Use the trace and the complexity analysis to test that claim.';
    practice.heading='Solve and check the problem';
    practice.body=topic.practice+' Run your own input, then check the supplied cases.';
    const reference=topic.practiceAnswer?'def count_pairs(items):\n    n = len(items)\n    return n * (n - 1) // 2':code;
    practice.lab=pythonLab(topic.title,reference,topic.tests,topic.answer);
    practice.materials=[{kind:'code',lang:'Python checks',text:topic.tests}];
    if(topic.practiceAnswer)review.workedAnswer+=' '+topic.practiceAnswer;
  }
  if(track.slug==='foundations'&&index===0){
    const [predict,observe,compare,practice,review]=unit.steps;
    Object.assign(predict,{heading:'What happens when you open /leads?',body:'Predict the first three events and the evidence you would expect if the server received the request.'});
    Object.assign(observe,{heading:'Trace a successful GET /leads',body:'Read the simulated browser trace in order. Find the first HTTP line and the response body.',trace:'success'});
    Object.assign(compare,{heading:'Where did the request stop?',body:'Switch between the DNS failure and the missing route. Identify the earliest line that differs.',trace:'dns'});
    Object.assign(practice,{heading:'Which request reached the server?',body:'Compare the DNS failure with the missing route. Record the one that reached the server, cite a line of evidence and name the first thing you would inspect in each case.',trace:'missing'});
    const answer='Only the missing-route request reached the HTTP server. Its GET received HTTP 404. The DNS failure returned no address, so the browser never sent an HTTP request. Inspect the hostname or DNS record for the first failure and the registered route for the second.';
    Object.assign(review,{workedAnswer:answer,quiz:{challenge:'Which failure proves an HTTP server received the request?',answers:['DNS failure, because the browser displayed an error.','The 404 response, because a server replied to GET.','Both failures, because the user opened a URL.'],correct:1,feedback:['DNS stops before the HTTP request can be sent.',answer,'Opening a URL starts resolution. An HTTP response is the evidence of a server reply.']}});
  }
  return unit;
}
for(const track of roadmapContent){
  const slug='roadmap-'+track.slug;
  const units=track.topics.map((topic,index)=>roadmapLesson(track,topic,index));
  const record={slug,title:track.title,symbol:roadmapSymbols[track.slug],ecosystem:'Full-stack roadmap',level:'Beginner–Advanced',
    description:track.description,tag:track.title,topics:units.map(u=>u.title),index:courses.length,roadmap:track};
  courses.push(record);
  roadmapTracks.push(record);
  lessons[slug]=units;
  guides[slug]=[track.description,'',track.description];
}

function roadmapTopics(c,items) {
  return `<ol class="module-list">${items.map(({unit,index})=>`<li><a href="${linkTo(c,index)}"><span class="module-number">${String(index+1).padStart(2,'0')}</span><span><strong>${escapeHtml(unit.title)}</strong><small>${unit.level}</small></span><span aria-hidden="true">→</span></a></li>`).join('')}</ol>`;
}
function renderTrackOverview(c) {
  const units=lessons[c.slug];
  const next=units.findIndex((u,i)=>!completed.has(i));
  const rows=units.map((unit,index)=>({unit,index}));
  const dsa=rows.filter(({unit})=>unit.section===pythonDsaSection);
  document.title=c.title+' · Full-stack roadmap';
  main.innerHTML=`<div class="overview"><div class="band"><div class="trail">${backLink('Full-stack roadmap','?view=roadmap')}</div>
    ${mark(c,true)}<h1>${escapeHtml(c.title)}</h1><p class="subtitle">Full-stack developer roadmap</p><p class="lead">${escapeHtml(c.description)}</p>
    <div class="actions roadmap-actions"><a class="primary" href="${linkTo(c,Math.max(next,0))}">${completed.size?(next<0?'Review lessons':'Continue learning'):'Start learning'} →</a><a class="secondary" href="${planUrl(courseGoal(c.slug))}">Course learning plan</a><a href="#lessons">${units.length} topics</a>${bookmark(c,true)}</div></div>
    <section id="outline" class="outline"><h2 id="lessons">Track outline</h2><div class="outline-layout"><aside class="contents"><h3>Contents</h3>${roadmapLevels.slice(1).map(l=>`<a href="#${l.toLowerCase()}">${l}</a>`).join('')}${dsa.length?'<a href="#dsa">Data structures and algorithms</a>':''}</aside><div class="outline-copy">
    ${roadmapLevels.slice(1).map(l=>`<h3 id="${l.toLowerCase()}">${l}</h3>${roadmapTopics(c,rows.filter(row=>!row.unit.section && row.unit.level===l))}`).join('')}
    ${dsa.length?`<h3 id="dsa">${pythonDsaSection}</h3>${roadmapTopics(c,dsa)}`:''}</div></div></section></div>`;
}
function renderRoadmapIndex(){
  document.title='Full-stack developer roadmap · Orbit School';
  main.innerHTML=`<div class="catalog roadmap-home"><div class="trail">${backLink('Course catalog','?view=all')}</div><h1>Full-stack developer roadmap</h1>
    <p class="lead">Follow the tracks in order or find a topic to practice. Each track progresses from beginner to advanced.</p>
    <div class="actions roadmap-actions"><a class="primary" href="?view=plan">Study plan and lead tracker project →</a><a class="secondary" href="?view=roadmap&amp;course=roadmap-foundations&amp;lesson=1">Start the first lesson →</a></div>
    <label class="searchbar"><span aria-hidden="true">⌕</span><input type="search" id="road-query" aria-label="Find a roadmap topic" placeholder="Find a track or topic…"></label>
    ${filterRow('road-level','Level',[['','All levels'],...roadmapLevels.slice(1).map(l=>[l.toLowerCase(),l])])}
    <p id="road-count" role="status" class="counts"></p><div id="road-tracks"></div></div>`;
  let level=roadmapLevels.find(l=>l.toLowerCase()===params.get('level'))||'';
  const search=document.querySelector('#road-query');
  search.value=params.get('q')||'';
  function display() {
    const words=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count=0,groups=0;
    const html=roadmapTracks.map((c,n)=>{
      const entries=lessons[c.slug].map((unit,index)=>({unit,index})).filter(({unit})=>{
        const text=[c.title,unit.section,unit.title,unit.introduction].join(' ').toLowerCase();
        return (!level||unit.level===level)&&words.every(w=>text.includes(w));
      });
      if(!entries.length)return '';
      count+=entries.length;groups++;
      return `<details class="road-track" ${words.length||level?'open':''}><summary><span class="module-number">${String(n+1).padStart(2,'0')}</span><strong>${escapeHtml(c.title)}</strong><small>${entries.length} ${entries.length===1?'topic':'topics'}</small></summary>
        <p>${escapeHtml(c.description)} <a href="${linkTo(c)}">Track overview →</a></p>${roadmapTopics(c,entries)}</details>`;
    }).join('');
    document.querySelector('#road-tracks').innerHTML=html||'<p class="empty">No topics match your search.</p>';
    document.querySelector('#road-count').textContent=count+' '+(count===1?'topic':'topics')+' in '+groups+' '+(groups===1?'track':'tracks');
    document.querySelectorAll('[data-filter="road-level"]').forEach(b=>b.setAttribute('aria-pressed',b.value===level.toLowerCase()));
  }
  function change() {
    for(const [key,value] of [['level',level.toLowerCase()],['q',search.value]]){
      if(value)params.set(key,value);else params.delete(key);
    }
    if(typeof replaceQueryState==='function')replaceQueryState(params);
    else{
      try{history.replaceState(null,'','?'+params);}catch{history.replaceState(null,'','#filters='+encodeURIComponent(params.toString()));}
    }
    display();
  }
  search.oninput=change;
  document.querySelectorAll('[data-filter="road-level"]').forEach(b=>b.onclick=()=>{level=roadmapLevels.find(l=>l.toLowerCase()===b.value)||'';change();});
  display();
}
