const main = document.querySelector('main');
const storageKey = 'orbit-school.saved.v1';
let params = parseRouteParams(location.search, location.hash, location.protocol);
let savedView = false;
let allView = false;
let course = null;
function readSet(key) {
  try { const list=JSON.parse(localStorage.getItem(key)); return new Set(Array.isArray(list)?list:[]); }
  catch { return new Set(); }
}
function persist(key, values) {
  try { localStorage.setItem(key, JSON.stringify([...values])); } catch {}
}
let saved = readSet(storageKey);
let progressKey = '';
let completed = new Set();
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function linkTo(target, index) {
  const query = new URLSearchParams(params);
  query.delete('lesson');
  query.delete('step');
  query.delete('goal');
  if (target) query.set('course',target.slug);
  else query.delete('course');
  if (index !== undefined) query.set('lesson',index+1);
  return '?' + query;
}
function backLink(label, href) {
  return `<a class="back" href="${href}"><span aria-hidden="true">←</span> ${label}</a>`;
}
function mark(c,large=false) {
  const symbol = c.index===0 ? '<span class="shield">5</span>' : escapeHtml(c.symbol);
  return `<span aria-hidden="true" class="tech ${large?'large':''}">${symbol}</span>`;
}
function bookmark(c,withText=false) {
  const active=saved.has(c.slug);
  return `<button class="save" data-save="${c.slug}" aria-pressed="${active}" aria-label="Bookmark ${escapeHtml(c.title)}"><svg viewBox="0 0 24 24" width="18" height="18" fill="${active?'currentColor':'none'}" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4z"/></svg>${withText?(active?'Saved':'Save course'):''}</button>`;
}
function updateNav() {
  saved = readSet(storageKey);
  document.querySelector('#saved-count').textContent=saved.size;
  document.querySelectorAll('header nav a, #sync-link').forEach(link=>link.removeAttribute('aria-current'));
  const syncView = !course && params.get('view')==='sync';
  const online = params.get('view')==='online' || (course && params.has('lesson'));
  const roadmap = course?.roadmap || (!course && ['roadmap','plan'].includes(params.get('view')));
  const planView=(!course&&params.get('view')==='plan')||Boolean(typeof activePlan==='function'&&activePlan(params.get('goal'))&&course);
  document.querySelector(syncView?'#sync-link':planView?'#plan-link':roadmap?'#roadmap-link':online?'#online-link':savedView?'#saved-link':allView||course?'#catalog-link':'#path-link')?.setAttribute('aria-current','page');
}
function section(title,list,numbered=false) {
  if (!list.length) return '';
  return `<section class="course-group"><h2>${title}</h2><div class="grid">${list.map(c=>`<article class="card">
    ${numbered?`<span class="sequence" aria-label="Step ${c.index+1}">${c.index+1}</span>`:''}<div class="card-head">${mark(c)}${bookmark(c)}</div>
    <h3><a href="${linkTo(c)}">${c.title}</a></h3><p>${guides[c.slug][0]}</p>
    <div class="card-meta"><span>${c.level}</span><span>${lessons[c.slug].length} lessons</span></div></article>`).join('')}</div></section>`;
}
function updateList() {
  const words=(params.get('q')||'').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches=courses.filter(c=>{
    if(c.roadmap && !allView && !savedView)return false;
    const text=[c.title,c.description,c.tag,...c.topics,...lessons[c.slug].map(u=>u.title)].join(' ').toLowerCase();
    return (!savedView||saved.has(c.slug)) && (!params.get('eco')||c.ecosystem.toLowerCase()===params.get('eco')) &&
      (!params.get('level')||c.level.toLowerCase()===params.get('level')||c.roadmap?.topics.some(t=>roadmapLevels[t.level].toLowerCase()===params.get('level'))) && words.every(w=>text.includes(w));
  });
  document.querySelector('#count').textContent=matches.length+' '+(matches.length===1?'course':'courses');
  document.querySelectorAll('[data-filter]').forEach(button=>button.setAttribute('aria-pressed',(params.get(button.dataset.filter)||'')===button.value));
  document.querySelector('#clear').hidden=!['eco','q','level'].some(key=>params.get(key));
  let html;
  if (savedView) html=section('Your saved courses',matches);
  else if (allView) html=['Web','Databases','Full-stack roadmap'].map(eco=>section(eco,matches.filter(c=>c.ecosystem===eco))).join('');
  else html=section('Recommended sequence',matches.filter(c=>c.index<9),true)+section('Also for this path',matches.filter(c=>c.index>=9&&!c.online))+section('Explore the web platform',matches.filter(c=>c.online));
  document.querySelector('#results').innerHTML=html||`<p class="empty">${savedView&&!saved.size?'Use the bookmark on a course to save it here.':'No courses match these filters.'} <a href="?path=web">Browse the web path →</a></p>`;
}
function filterRow(key,name,values) {
  return `<div class="pills" role="group" aria-label="${name}">${values.map(([value,label])=>`<button data-filter="${key}" value="${value}">${label}</button>`).join('')}</div>`;
}
function saveFilters() {
  if (typeof replaceQueryState === 'function') replaceQueryState(params);
  else {
    try { history.replaceState(null,'','?'+params); }
    catch { history.replaceState(null,'','#filters='+encodeURIComponent(params.toString())); }
  }
  updateList();
}
function renderList() {
  const title=savedView?'Saved courses':allView?'All courses':'I build for the web';
  document.title=title+' · Orbit School';
  main.innerHTML=`<div class="catalog"><div class="trail">${backLink(allView?'Web learning path':'All courses',allView?'?path=web':'?view=all')}</div>
    <div class="path-title"><span class="path-mark" aria-hidden="true"><span class="shield">5</span></span><div><h1>${title}</h1>
    <p>${savedView?'Pick up a course you bookmarked.':allView?'Browse the school’s web and database courses. Open a course to see its outline, examples and labs.':'Start with the web platform, choose a framework, then practice the advanced patterns behind production applications.'}</p></div></div>
    ${savedView?'':'<p class="actions"><a class="primary" href="?view=plan">Open your learning plan →</a></p>'}
    <label class="searchbar"><span aria-hidden="true">⌕</span><input id="q" aria-label="Search courses" type="search" placeholder="Search HTML, React, signals, databases…"></label>
    ${filterRow('eco','Ecosystem',[['','All ecosystems'],['web','Web'],['databases','Databases'],...(allView||savedView?[['full-stack roadmap','Full-stack roadmap']]:[])])}
    ${filterRow('level','Level',[['','Any level'],['beginner','Beginner'],['intermediate','Intermediate'],['advanced','Advanced']])}
    <div class="counts"><span id="count" role="status"></span><button id="clear">Clear filters</button></div><div id="results"></div></div>`;
  const field=document.querySelector('#q');
  field.value=params.get('q')||'';
  field.oninput=()=>{ if(field.value)params.set('q',field.value);else params.delete('q');saveFilters(); };
  document.querySelectorAll('[data-filter]').forEach(button=>button.onclick=()=>{
    if(button.value) params.set(button.dataset.filter,button.value); else params.delete(button.dataset.filter);
    saveFilters();
  });
  document.querySelector('#clear').onclick=()=>{for(const key of ['q','level','eco'])params.delete(key);field.value='';saveFilters();field.focus();};
  updateList();
}
function outline(c) {
  const units=lessons[c.slug], [subtitle,audience,outcome,tool,resource]=guides[c.slug];
  const next=units.findIndex((_,i)=>!completed.has(i));
  const coursework = c.online ? units.length+' interactive lessons' : units.length+' lessons · '+units.filter(u=>u.workshop).length+' guided labs';
  const reference = c.online ? `<a href="https://oblicum.com/training/online/${c.online}">Oblicum’s online ${c.title} course ↗</a>` : `<a href="https://oblicum.com/training/courses/${c.slug}">Oblicum’s instructor-led course ↗</a>`;
  document.title=c.title+' · Orbit School';
  main.innerHTML=`<div class="overview"><div class="band"><div class="trail">${backLink('Courses',linkTo())}</div>
    <div class="overview-mark">${mark(c,true)}<a class="eco" href="?view=all&eco=${c.ecosystem.toLowerCase()}">${c.ecosystem}</a></div>
    <h1>${c.index===0?'Learn Modern <br>Web Development':c.title}</h1><p class="subtitle">${subtitle}</p><p class="lead">${outcome}</p>
    <dl class="facts"><div><dt>Format</dt><dd>Self-paced</dd></div><div><dt>Level</dt><dd>${c.level}</dd></div><div><dt>For</dt><dd>${audience}</dd></div><div><dt>Coursework</dt><dd>${coursework}</dd></div></dl>
    <div class="actions"><a class="primary" href="${linkTo(c,Math.max(0,next))}">${completed.size?(next<0?'Review course':'Continue learning'):'Start learning'} →</a><a class="secondary" href="${planUrl(courseGoal(c.slug))}">Course learning plan</a><a href="#outline">Read the outline</a>${bookmark(c,true)}</div></div>
    <section class="outline" id="outline"><h2>Course outline</h2><div class="outline-layout"><aside class="contents"><h3>Contents</h3><a href="#prerequisites">Prerequisites</a><a href="#project">Workshop project</a><a href="#lessons">Lessons and labs</a><a href="#resources">Further study</a></aside>
    <div class="outline-copy"><h3 id="prerequisites">Prerequisites</h3><p>${audience} ${c.index===0||c.online?'You can run the browser exercises directly on the lesson page.':'The lab pages include starting code, expected behavior and a worked solution.'}</p>
    <h3 id="project">Workshop project</h3><p>${outcome}</p><h3 id="lessons">Lessons and labs</h3>
    <ol class="module-list">${units.map((u,i)=>`<li><a href="${linkTo(c,i)}"><span class="module-number">${String(i+1).padStart(2,'0')}</span><span><strong>${u.title}</strong><small>${u.workshop?'Guided lab':u.lab?'Interactive example':'Worked example'}${completed.has(i)?' · Completed':''}</small></span><span aria-hidden="true">→</span></a></li>`).join('')}</ol>
    <h3 id="resources">Further study</h3><ul><li><a href="${resource}">${tool} ↗</a></li>${exampleRepos[c.slug]?`<li><a href="https://github.com/rickbeerendonk/${exampleRepos[c.slug]}">Rick Beerendonk’s public examples ↗</a></li>`:''}<li>${reference}</li></ul></div></div></section></div>`;
}
function editor() {
  return '<textarea id="code" aria-label="Editable HTML" spellcheck="false"></textarea><div class="actions"><button id="run" class="primary">Run preview</button><button id="reset-code" class="secondary">Reset example</button><span id="run-status" role="status"></span></div><div class="output-label">Running example</div><iframe id="output" sandbox="allow-scripts" title="Live exercise preview"></iframe>'+executionPlaybackMarkup('Browser');
}
function previewDocument(code) {
  const policy="<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'\">";
  return policy+'<style>body{font:16px system-ui;padding:10px;color:#282830}input,button,select{font:inherit;padding:4px}label{display:block;margin-bottom:8px}</style>'+code;
}
function bindEditor(text, draftKey, checkProject=false, options={}) {
  const signal=options?.signal??(typeof currentRouteSignal==='function'?currentRouteSignal():undefined);
  if(signal?.aborted)return;
  const field=document.querySelector('#code'), frame=document.querySelector('#output');
  field.value=text;field.rows=Math.min(16,text.split('\n').length+1);
  bindDraft(field,draftKey,{signal});
  const editorApi=enhanceCodeEditor(field,{starter:text,draftKey,onRun:()=>document.querySelector('#run')?.click(),showReset:false,signal});
  const playback=bindExecutionPlayback(field,null,'example.html',{signal});
  const actions=field?.closest?.('.source-panel')?.querySelector?.('.actions')||document.querySelector('#reset-code')?.closest?.('.actions')||document.querySelector('#reset-code')?.parentElement;
  if(actions&&typeof attachSnapshotShareButton==='function'){
    attachSnapshotShareButton(actions,()=>({...(typeof readSnapshotRouteParams==='function'?readSnapshotRouteParams():{course:'',lesson:0,step:0}),code:field.value,input:''}),{signal});
  }
  let runId=0;
  window.addEventListener('message',event=>{
    if(signal?.aborted||event.source!==frame.contentWindow||event.data?.runId!==runId)return;
    if(event.data.kind==='preview-trace')playback.append(event.data.trace);
    if(event.data.kind==='preview-ready')playback.finish();
  },signal?{signal}:undefined);
  async function run(checks='') {
    if(signal?.aborted)return;
    const id=++runId,source=field.value;
    playback.reset(true);
    const report=document.querySelector('#project-report');
    if(report && !checks)report.textContent='';
    try{
      const doc=await tracedPreviewDocument(source,id,checks);
      if(id===runId&&!signal?.aborted)frame.srcdoc=doc;
    }catch(error){
      if(id!==runId||signal?.aborted)return;
      frame.srcdoc=previewDocument(source+checks);playback.finish();
      document.querySelector('#run-status').textContent='Preview ready. Trace unavailable: '+error.message;
    }
  }
  run();
  document.querySelector('#run').onclick=()=>{run();document.querySelector('#run-status').textContent='Preview updated.';};
  document.querySelector('#reset-code').onclick=()=>{editorApi.clearError();field.value=text;field.dispatchEvent(new Event('input'));editorApi.updateGutter();run();document.querySelector('#run-status').textContent='Example restored.';};
  if(checkProject){
    const test=document.createElement('button');
    test.className='secondary';test.textContent='Test my search';
    document.querySelector('#run').after(test);
    const report=document.createElement('p');
    report.id='project-report';report.setAttribute('role','status');frame.after(report);
    test.onclick=()=>{
      report.textContent='Testing the current editor contents…';
      run('<script>('+testCourseFinder.toString()+')();</script>');
    };
    window.addEventListener('message',event=>{
      if(signal?.aborted)return;
      if(event.source===frame.contentWindow && event.data?.kind==='orbit-search-check' && Array.isArray(event.data.results)){
        report.textContent=event.data.results.join(' · ');
      }
    },signal?{signal}:undefined);
  }
}
// Runs inside the isolated exercise preview, using the same controls as a visitor.
function testCourseFinder() {
  const results=[];
  try {
    const input=document.querySelector('input[type=search]');
    for(const [query,expected] of [['',3],[' WEB css ',1],['nothing',0]]){
      input.value=query;
      input.dispatchEvent(new Event('input',{bubbles:true}));
      const rows=[...document.querySelectorAll('ul li')];
      const status=document.querySelector('[role=status]')?.textContent.trim();
      const correct=rows.length===expected && (expected!==1||rows[0].textContent==='CSS for the Web') &&
        (expected!==0||/no|zero|0/i.test(status||''));
      results.push((query.trim()||'Blank input')+' — '+(correct?'passed':'check result'));
    }
  }catch{results.push('Check that your search field, status and result list are still present.');}
  parent.postMessage({kind:'orbit-search-check',results},'*');
}
function bindDraft(field,key,options={}) {
  const signal=options?.signal;
  try {field.value=localStorage.getItem(key)??field.value;} catch {}
  field.addEventListener('input',()=>{try{localStorage.setItem(key,field.value);}catch{}},signal?{signal}:undefined);
}
main.addEventListener('click',event=>{
  const button=event.target.closest('[data-save]');
  if(!button)return;
  const id=button.dataset.save;
  if(saved.has(id))saved.delete(id);else saved.add(id);
  persist(storageKey,saved);updateNav();
  if(course){button.outerHTML=bookmark(course,true);main.querySelector('[data-save]').focus();}
  else {updateList();(main.querySelector('[data-save="'+id+'"]')||main.querySelector('#q'))?.focus();}
});
const finder=document.querySelector('#finder'), query=document.querySelector('#find-query');
function searchSite() {
  const terms=query.value.trim().toLowerCase().split(/\s+/);
  const found=[];
  for(const c of courses) {
    const courseText=[c.title,c.description,...c.topics,guides[c.slug][0]].join(' ').toLowerCase();
    if(terms.every(t=>courseText.includes(t)))found.push([c,undefined,c.title,c.roadmap?'Roadmap track':'Course overview']);
    if(query.value.trim())lessons[c.slug].forEach((u,i)=>{
      const lessonText=[c.title,u.section,u.title,u.introduction,u.task||u.challenge].join(' ').toLowerCase();
      if(terms.every(t=>lessonText.includes(t)))found.push([c,i,u.title,c.roadmap?'Roadmap · '+c.title:c.title]);
    });
  }
  document.querySelector('#find-list').innerHTML=found.length?found.map(([c,i,title,context])=>`<a href="${linkTo(c,i)}"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(context)}</small></a>`).join(''):'<p>No matching courses or lessons.</p>';
}
async function openFinder(){
  query.value='';
  if(!finder.open)finder.showModal();
  query.focus();
  if(typeof ensureScripts==='function'){
    if(typeof areScriptsLoaded!=='function'||!areScriptsLoaded(LAZY_CURRICULUM_SCRIPTS)){
      document.querySelector('#find-list').innerHTML='<p>Loading courses…</p>';
    }
    try{await ensureScripts(LAZY_CURRICULUM_SCRIPTS);}catch{}
  }
  searchSite();
}
document.querySelector('#search-open').onclick=openFinder;
document.querySelector('#close-search').onclick=()=>finder.close();
query.oninput=async()=>{
  if(typeof ensureScripts==='function'&&(typeof areScriptsLoaded!=='function'||!areScriptsLoaded(LAZY_CURRICULUM_SCRIPTS))){
    try{await ensureScripts(LAZY_CURRICULUM_SCRIPTS);}catch{}
  }
  searchSite();
};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!finder.open)openFinder();}});
function setTheme(dark) {
  document.documentElement.dataset.theme=dark?'dark':'light';
  const button=document.querySelector('#theme');button.setAttribute('aria-pressed',dark);button.textContent=dark?'☀':'☾';
}
let dark=false;
try {dark=localStorage.getItem('orbit-theme')==='dark';} catch {}
setTheme(dark);
document.querySelector('#theme').onclick=()=>{dark=!dark;setTheme(dark);try{localStorage.setItem('orbit-theme',dark?'dark':'light');}catch{}};
window.addEventListener('pageshow',e=>{if(e.persisted)renderRoute();});
window.addEventListener('storage',e=>{
  if(e.key==='orbit-theme'){dark=localStorage.getItem('orbit-theme')==='dark';setTheme(dark);}
  else if(e.key===storageKey||e.key===progressKey)renderRoute();
});
async function renderRoute() {
  const signal=typeof nextRouteSignal==='function'?nextRouteSignal():undefined;
  if(finder?.open)finder.close();
  params=parseRouteParams(location.search,location.hash,location.protocol);
  const view=params.get('view');
  const needsLazy=params.has('course')||['all','saved','online','plan','roadmap','sync'].includes(view);
  if(needsLazy&&typeof ensureScripts==='function'&&(typeof areScriptsLoaded!=='function'||!areScriptsLoaded(LAZY_CURRICULUM_SCRIPTS))){
    try{await ensureScripts(LAZY_CURRICULUM_SCRIPTS);}
    catch{
      if(signal?.aborted)return;
      main.classList.remove('player-wrap');
      main.innerHTML='<h1>Unable to load curriculum</h1><p>Check your connection and try reloading.</p>';
      return;
    }
    if(signal?.aborted)return;
  }
  savedView=view==='saved';
  allView=view==='all';
  course=courses.find(c=>c.slug===params.get('course'))||null;
  progressKey=course?'orbit-school.completed.'+course.slug:'';
  completed=readSet(progressKey);
  saved=readSet(storageKey);
  main.classList.remove('player-wrap');
  updateNav();
  if(course){
    const n=Number(params.get('lesson'));
    if(Number.isInteger(n)&&n>=1&&n<=lessons[course.slug].length)renderLesson(course,n-1,{signal});
    else if(course.roadmap)renderTrackOverview(course);
    else outline(course);
  }else if(params.has('course')){
    document.title='Course unavailable · Orbit School';
    main.innerHTML='<h1>Course unavailable</h1><a href="?view=all">Browse courses →</a>';
  }else if(view==='online')renderOnline();
  else if(view==='plan')renderRoadmapPlan();
  else if(view==='roadmap')renderRoadmapIndex();
  else if(view==='sync'&&typeof renderSyncView==='function')renderSyncView({signal});
  else renderList();
  syncRouteKey?.();
}
renderRoute();
if (typeof registerServiceWorker === 'function') registerServiceWorker();
