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
  try { localStorage.setItem(key, JSON.stringify([...values])); return true; } catch { return false; }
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
  query.delete('topic');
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
// Right and wrong answers must look different, and say so in words as well as colour.
function markAnswer(buttons,picked,passed) {
  for(const button of buttons){
    button.setAttribute('aria-pressed',String(button===picked));
    if(button===picked)button.dataset.result=passed?'right':'wrong';
    else delete button.dataset.result;
  }
}
function answerFeedback(passed,text='') {
  const detail=String(text);
  if(passed)return /^(correct|yes|exactly|right)\b/i.test(detail)?detail:'Correct. '+detail;
  return /^not quite\b/i.test(detail)?detail:'Not quite. '+detail;
}
function closeNavMenus() {
  const nav = document.querySelector('#main-nav');
  const toggle = document.querySelector('#nav-toggle');
  const more = document.querySelector('#nav-more');
  nav?.classList?.remove('is-open');
  toggle?.setAttribute?.('aria-expanded', 'false');
  if (more) more.open = false;
}
function updateNav() {
  saved = readSet(storageKey);
  document.querySelector('#saved-count').textContent=saved.size;
  document.querySelectorAll('header nav a, #sync-link').forEach(link=>link.removeAttribute('aria-current'));
  const view = params.get('view');
  const navByView = {
    all: 'catalog', study: 'catalog', online: 'catalog', saved: 'saved',
    plan: location.hash === '#project' ? 'project' : 'path', roadmap: 'path',
    review: 'review', dashboard: 'dashboard', portfolio: 'portfolio', sync: 'sync', tree: 'tree'
  };
  const active = course ? 'catalog' : Object.hasOwn(navByView, view) ? navByView[view] :
    params.get('path') === 'web' ? 'path' : '';
  if (active) document.querySelector('#'+active+'-link')?.setAttribute('aria-current','page');
  const more = document.querySelector('#nav-more');
  if (['saved','project','portfolio','sync'].includes(active)) more?.setAttribute('data-active','true');
  else more?.removeAttribute('data-active');
  closeNavMenus();
}
if (typeof document !== 'undefined') {
  const navToggleBtn = document.querySelector('#nav-toggle');
  const navEl = document.querySelector('#main-nav');
  const navMoreEl = document.querySelector('#nav-more');
  if (navToggleBtn && navEl) {
    navToggleBtn.addEventListener('click', () => {
      const opening = !navEl.classList.contains('is-open');
      navEl.classList.toggle('is-open', opening);
      navToggleBtn.setAttribute('aria-expanded', String(opening));
      if (navMoreEl) navMoreEl.open = opening;
    });
  }
  document.addEventListener('click', event => {
    if (!navMoreEl?.open) return;
    if (navEl?.classList?.contains('is-open')) return;
    if (!navMoreEl.contains(event.target)) navMoreEl.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (navMoreEl?.open || navEl?.classList?.contains('is-open')) {
      closeNavMenus();
    }
  });
}
function section(title,list,{numbered=false,words=[]}={}) {
  if (!list.length) return '';
  if (typeof renderCourseShowcaseCard === 'function') {
    return `<section class="course-group"><h2>${title}</h2><div class="showcase-list">${list.map(c=>renderCourseShowcaseCard(c,{
      numbered,
      words,
      idPrefix:'catalog-'
    })).join('')}</div></section>`;
  }
  return `<section class="course-group"><h2>${title}</h2><div class="grid">${list.map(c=>`<article class="card">
    ${numbered?`<span class="sequence" aria-label="Step ${c.index+1}">${c.index+1}</span>`:''}<div class="card-head">${mark(c)}${bookmark(c)}</div>
    <h3><a href="${linkTo(c)}">${c.title}</a></h3><p>${guides[c.slug][0]}</p>
    <div class="card-meta"><span>${c.level}</span><span>${lessons[c.slug].length} lessons</span></div>${typeof cardProgressMarkup==='function'?cardProgressMarkup(c.slug):''}</article>`).join('')}</div></section>`;
}
function updateList() {
  const words=(params.get('q')||'').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches=courses.filter(c=>{
    if(c.roadmap && !allView && !savedView)return false;
    const text=[c.title,c.description,c.tag,...c.topics,...lessons[c.slug].map(u=>u.title),...courseTopicMatches(c.slug).map(t=>t.title)].join(' ').toLowerCase();
    return (!savedView||saved.has(c.slug)) && (!params.get('eco')||c.ecosystem.toLowerCase()===params.get('eco')) &&
      (!params.get('level')||c.level.toLowerCase()===params.get('level')||c.roadmap?.topics.some(t=>roadmapLevels[t.level].toLowerCase()===params.get('level'))) && words.every(w=>text.includes(w));
  });
  document.querySelector('#count').textContent=matches.length+' '+(matches.length===1?'course':'courses');
  document.querySelectorAll('[data-filter]').forEach(button=>button.setAttribute('aria-pressed',(params.get(button.dataset.filter)||'')===button.value));
  document.querySelector('#clear').hidden=!['eco','q','level'].some(key=>params.get(key));
  let html;
  if (savedView) html=section('Your saved courses',matches,{words});
  else if (allView) html=['Web','Databases','Full-stack roadmap'].map(eco=>section(eco,byPathOrder(matches.filter(c=>c.ecosystem===eco)),{words})).join('');
  else html=section('Matching courses',byPathOrder(matches),{words});
  document.querySelector('#results').innerHTML=html||`<p class="empty">${savedView&&!saved.size?'Use the bookmark on a course to save it here.':'No courses match these filters.'} <a href="?view=all">See all courses</a></p>`;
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
// The route through all courses. Search and filters on this address still list matching courses.
function renderPath() {
  document.title='Learning path · Orbit School';
  main.innerHTML=`<div class="catalog path-page"><h1>Learning path</h1>
    <p class="lead">Build a working web app in seven stages. Start with how a browser loads a page. You can skip anything you already know.</p>
    ${pathMarkup()}
    </div>`;
}
function renderList() {
  if(!allView&&!savedView&&!['q','eco','level'].some(key=>params.get(key)))return renderPath();
  const title=savedView?'Saved courses':allView?'All courses':'Web courses';
  document.title=title+' · Orbit School';
  main.innerHTML=`<div class="catalog"><div class="trail">${allView?'':savedView?backLink('All courses','?view=all'):backLink('Learning path','?path=web')}</div>
    <h1>${title}</h1>
    ${allView?`<p class="lead">Find a course or search for a lesson. Each one includes a worked example and hands-on practice.</p><div class="course-directions"><a href="?path=web">New to coding? Follow the learning path →</a><a href="?view=online">Browse by subject</a><a href="?view=roadmap">Full-stack topics by level</a><a href="?view=saved">Saved courses (${saved.size})</a></div>`:`<p class="lead">${savedView?'Pick up a course you bookmarked.':'Web and database courses that match your search.'}</p>`}
    ${typeof resumeBannerMarkup==='function'?resumeBannerMarkup():''}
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
  const overview=courseOverviewSectionsMarkup(c,units);
  const companion=matchingCompanionCourse(c.slug);
  const trailLabel = c.online ? 'Courses by topic' : 'All courses';
  const trailHref = c.online ? '?view=online' : '?view=all';
  const companionItem = companion
    ? `<li><a href="${escapeHtml(linkTo(companion))}">Continue in Orbit School: ${escapeHtml(companion.title)} (${lessons[companion.slug].length} topics)</a></li>`
    : `<li><a href="?view=roadmap">Explore the Full-stack developer roadmap</a></li>`;
  document.title=c.title+' · Orbit School';
  main.innerHTML=`<div class="overview"><div class="band"><div class="trail">${backLink(trailLabel,trailHref)}</div>
    <div class="overview-mark">${mark(c,true)}<a class="eco" href="?view=all&eco=${c.ecosystem.toLowerCase()}">${c.ecosystem}</a></div>
    <h1>${c.index===0?'Learn Modern <br>Web Development':c.title}</h1><p class="subtitle">${subtitle}</p><p class="lead">${outcome}</p>
    <div class="actions"><a class="primary" href="${linkTo(c,Math.max(0,next))}">${completed.size?(next<0?'Review course':'Continue learning'):'Start the first lesson'}</a>${completed.size>=lessons[c.slug].length&&lessons[c.slug].length?`<a class="secondary" href="?view=portfolio&amp;cert=${escapeHtml(c.slug)}#certificates">Certificate</a>`:''}<a class="secondary" href="?view=study&amp;track=${c.slug}">Find a topic</a>${bookmark(c,true)}${typeof courseShareButtonMarkup==='function'?courseShareButtonMarkup():''}</div>
    ${overview.statsHtml}${topicLessonJump(c)}</div>
    ${beforeCourseMarkup(c)}
    <section class="outline outline-cards" id="outline">
      <div class="outline-head" id="lessons"><h2>Course modules</h2>${overview.jumpStripHtml}</div>
      ${overview.modulesHtml}
      ${topicLessonOutline(c)}
      ${extensionOutline(c)}
      ${nextCourseMarkup(c)}
      ${overview.howHtml}
      <dl class="facts"><div><dt id="prerequisites">Who it’s for</dt><dd>${audience}</dd></div><div><dt>Level</dt><dd>${c.level}</dd></div><div><dt>How it runs</dt><dd>${overview.runtimeHtml}</dd></div></dl>
      ${overview.nudgeHtml}
      <section class="outline-further" id="resources"><h3>More</h3><ul class="further-links">${companionItem}<li><a href="?view=online">Browse courses by topic</a></li><li><a href="${planUrl(courseGoal(c.slug))}">Study plan &amp; Lead Tracker project</a></li><li><a href="?view=portfolio">Completion portfolio &amp; progress summary</a></li><li><a href="?view=sync">Sync progress to another device</a></li><li><a href="${resource}" target="_blank" rel="noopener noreferrer">${tool} documentation</a></li>${exampleRepos[c.slug]?`<li><a href="https://github.com/rickbeerendonk/${exampleRepos[c.slug]}" target="_blank" rel="noopener noreferrer">Starter examples repository</a></li>`:''}</ul></section>
    </section></div>`;
  bindReadyCheck(c,main);
  if(typeof bindCourseShare==='function')bindCourseShare(main,typeof currentRouteSignal==='function'?currentRouteSignal():undefined);
}
function editor() {
  return '<textarea id="code" aria-label="Editable HTML" spellcheck="false"></textarea><div class="actions"><button id="run" class="primary">Run preview</button><button id="reset-code" class="secondary">Reset example</button><span id="run-status" role="status"></span></div><div class="output-label">Running example</div><iframe id="output" sandbox="allow-scripts allow-forms" title="Live exercise preview"></iframe>'+executionPlaybackMarkup('Browser');
}
function previewDocument(code) {
  const policy="<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'\">";
  const audit=typeof a11yAuditPrelude==='function'&&String(code).includes('auditAccessibility(')?a11yAuditPrelude():'';
  return policy+'<style>body{font:16px system-ui;padding:10px;color:#282830}input,button,select{font:inherit;padding:4px}label{display:block;margin-bottom:8px}</style>'+audit+code;
}
function bindEditor(text, draftKey, checkConfig=false, options={}) {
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
  if(checkConfig===true){
    const test=document.createElement('button');
    test.type='button';test.className='secondary';test.textContent='Test my search';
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
  }else if(checkConfig&&typeof checkConfig==='object'&&Array.isArray(checkConfig.checks)){
    const test=document.createElement('button');
    test.type='button';test.className='secondary';test.setAttribute('data-preview-check','');
    test.textContent=checkConfig.label||'Check preview';
    document.querySelector('#run').after(test);
    const report=document.createElement('p');
    report.id='project-report';report.setAttribute('role','status');frame.after(report);
    test.onclick=()=>{
      report.textContent='Checking preview…';
      run(previewCheckScript(checkConfig.checks));
    };
    window.addEventListener('message',event=>{
      if(signal?.aborted)return;
      if(event.source===frame.contentWindow && event.data?.kind==='orbit-preview-check' && Array.isArray(event.data.results)){
        const items=event.data.results;
        const passed=items.filter(item=>typeof item==='string'?!item.includes('check result'):Boolean(item?.passed)).length;
        const details=items.map(item=>typeof item==='string'?item:(item.name||'Check')+' — '+(item.passed?'passed':(item.detail||'failed')));
        report.textContent=passed+'/'+items.length+' passed · '+details.join(' · ');
      }
    },signal?{signal}:undefined);
  }
}
function previewCheckScript(checks) {
  const items=Array.isArray(checks)?checks:[];
  const serialized='['+items.map(item=>{
    const copy={};
    for(const [k,v] of Object.entries(item||{})){
      if(k!=='fn'&&v!==undefined)copy[k]=v;
    }
    const safeJson=JSON.stringify(copy).replace(/</g,'\\u003c');
    if(typeof item?.fn!=='function')return safeJson;
    const raw=item.fn.toString().trim().replace(/<\/script/gi,'<\\/script');
    const fnExpr=/^(?:async\s+)?(?:function\b|\(|[a-zA-Z_$][\w$]*\s*=>)/.test(raw)
      ?raw
      :(raw.startsWith('async ')?'async function '+raw.slice(6):'function '+raw);
    return (safeJson==='{}'?'{':safeJson.slice(0,-1)+',')+'"fn":'+fnExpr+'}';
  }).join(',')+']';
  return '<script>('+runPreviewCheckSuite.toString().replace(/<\/script/gi,'<\\/script')+')('+serialized+');</script>';
}
// Runs inside the isolated exercise preview to execute declarative DOM, style, ARIA, and event checks.
function runPreviewCheckSuite(checks) {
  const list=Array.isArray(checks)?checks:[];
  const namedColors={
    black:'rgb(0, 0, 0)',white:'rgb(255, 255, 255)',red:'rgb(255, 0, 0)',green:'rgb(0, 128, 0)',
    blue:'rgb(0, 0, 255)',gray:'rgb(128, 128, 128)',grey:'rgb(128, 128, 128)',magenta:'rgb(255, 0, 255)',
    teal:'rgb(0, 128, 128)',crimson:'rgb(220, 20, 60)',navy:'rgb(0, 0, 128)'
  };
  function normVal(v) {
    const s=String(v??'').trim().toLowerCase();
    if(Object.hasOwn(namedColors,s))return namedColors[s];
    if(/^#[0-9a-f]{3}$/.test(s)){
      return 'rgb('+parseInt(s[1]+s[1],16)+', '+parseInt(s[2]+s[2],16)+', '+parseInt(s[3]+s[3],16)+')';
    }
    if(/^#[0-9a-f]{6}$/.test(s)){
      return 'rgb('+parseInt(s.slice(1,3),16)+', '+parseInt(s.slice(3,5),16)+', '+parseInt(s.slice(5,7),16)+')';
    }
    return s.replace(/\s*,\s*/g,', ').replace(/\s+/g,' ');
  }
  function findOne(sel) {
    if(!sel)return null;
    const el=document.querySelector(sel);
    if(el)return el;
    if(sel==='html')return document.documentElement||null;
    return null;
  }
  function readStyle(el,prop) {
    const cs=typeof getComputedStyle==='function'?getComputedStyle(el):(el.style||{});
    if(typeof cs.getPropertyValue==='function'){
      const val=cs.getPropertyValue(prop);
      if(val!==''&&val!==undefined)return String(val);
    }
    const camel=String(prop).replace(/-([a-z])/g,(_,ch)=>ch.toUpperCase());
    return String(cs[prop]??cs[camel]??el.style?.[prop]??el.style?.[camel]??'');
  }
  function measureWidth(el) {
    if(typeof el.getBoundingClientRect==='function'){
      const rect=el.getBoundingClientRect();
      if(rect&&Number.isFinite(rect.width))return rect.width;
    }
    if(typeof el.offsetWidth==='number')return el.offsetWidth;
    return parseFloat(readStyle(el,'width'));
  }
  function runAction(check) {
    if(!check.action)return null;
    const actorSel=check.actionSelector||check.selector;
    const actor=findOne(actorSel);
    if(!actor)return 'Missing element for '+check.action+': '+actorSel;
    if(check.action==='click'){
      if(typeof actor.click==='function')actor.click();
      else actor.dispatchEvent?.(new Event('click',{bubbles:true,cancelable:true}));
      return null;
    }
    if(check.action==='input'||check.action==='type'){
      actor.value=String(check.value??'');
      actor.dispatchEvent?.(new Event('input',{bubbles:true}));
      return null;
    }
    if(check.action==='change'){
      if('checked' in check)actor.checked=Boolean(check.checked);
      if('value' in check)actor.value=String(check.value??'');
      actor.dispatchEvent?.(new Event('change',{bubbles:true}));
      return null;
    }
    if(check.action==='submit'){
      if(check.fields&&typeof check.fields==='object'){
        for(const [fSel,fVal] of Object.entries(check.fields)){
          const f=actor.querySelector?.(fSel)||findOne(fSel);
          if(f){
            f.value=String(fVal??'');
            f.dispatchEvent?.(new Event('input',{bubbles:true}));
          }
        }
      }else if('value' in check){
        const f=actor.querySelector?.('input,textarea,select');
        if(f)f.value=String(check.value??'');
      }
      const ev=new Event('submit',{bubbles:true,cancelable:true});
      const ok=actor.dispatchEvent?.(ev);
      if(check.prevented===true&&ok!==false&&!ev.defaultPrevented){
        return 'Expected submit handler to call event.preventDefault()';
      }
      return null;
    }
    if(check.action==='focus'){
      actor.focus?.();
      actor.dispatchEvent?.(new Event('focus',{bubbles:false}));
      return null;
    }
    return 'Unsupported action: '+check.action;
  }
  function evaluateSync(check) {
    const name=check.name||'Preview check';
    try{
      const actionErr=runAction(check);
      if(actionErr)return {name,passed:false,detail:actionErr};
      const targetSel=check.target||check.selector;
      if(typeof check.fn==='function'){
        const targetEl=targetSel?findOne(targetSel):null;
        const out=check.fn(document,targetEl);
        if(out&&typeof out.then==='function'){
          return out.then(resolved=>{
            if(resolved&&typeof resolved==='object')return {name,passed:Boolean(resolved.passed),detail:resolved.detail||''};
            return {name,passed:Boolean(resolved),detail:resolved?'':'Assertion returned false'};
          },err=>({name,passed:false,detail:err?.message||String(err)}));
        }
        if(out&&typeof out==='object')return {name,passed:Boolean(out.passed),detail:out.detail||''};
        return {name,passed:Boolean(out),detail:out?'':'Assertion returned false'};
      }
      if(check.count!==undefined||check.minCount!==undefined){
        const els=targetSel?document.querySelectorAll(targetSel):[];
        const n=els?els.length:0;
        if(check.count!==undefined&&n!==Number(check.count)){
          return {name,passed:false,detail:'Expected '+check.count+' of '+targetSel+', got '+n};
        }
        if(check.minCount!==undefined&&n<Number(check.minCount)){
          return {name,passed:false,detail:'Expected at least '+check.minCount+' of '+targetSel+', got '+n};
        }
        const needsElChecks=check.textIncludes!==undefined||check.exactText!==undefined||
          check.notIncludes!==undefined||check.attr!==undefined||check.style!==undefined||
          check.minWidth!==undefined||check.maxWidth!==undefined||check.role!==undefined;
        if(!needsElChecks)return {name,passed:true,detail:''};
      }
      const el=targetSel?findOne(targetSel):(check.role?findOne('[role="'+check.role+'"]'):null);
      const hasExpectation=check.textIncludes!==undefined||check.exactText!==undefined||
        check.notIncludes!==undefined||check.attr!==undefined||check.style!==undefined||
        check.minWidth!==undefined||check.maxWidth!==undefined||check.role!==undefined||
        check.notEquals!==undefined;
      if(!hasExpectation)return {name,passed:true,detail:''};
      if(!el)return {name,passed:false,detail:'Missing '+(targetSel||'[role="'+check.role+'"]')};
      if(check.role!==undefined){
        const explicitRole=el.getAttribute?.('role');
        const tag=String(el.localName||el.tagName||'').toLowerCase();
        const implicit={nav:'navigation',main:'main',header:'banner',footer:'contentinfo',aside:'complementary',form:'form',button:'button',table:'table',output:'status',a:el.hasAttribute?.('href')?'link':''};
        const actualRole=explicitRole||implicit[tag]||'';
        if(actualRole!==check.role){
          return {name,passed:false,detail:'Expected role "'+check.role+'", got "'+(actualRole||'none')+'"'};
        }
      }
      if(check.attr!==undefined){
        const hasAttr=el.hasAttribute?el.hasAttribute(check.attr):el.getAttribute?.(check.attr)!==null;
        const attrVal=el.getAttribute?el.getAttribute(check.attr):null;
        if(check.attrEquals!==undefined){
          if(check.attrEquals===null){
            if(hasAttr)return {name,passed:false,detail:'Expected attribute '+check.attr+' to be removed'};
          }else if(attrVal!==String(check.attrEquals)){
            return {name,passed:false,detail:'Expected '+check.attr+'="'+check.attrEquals+'", got '+JSON.stringify(attrVal)};
          }
        }else if(check.notEquals!==undefined){
          if(String(attrVal??'')===String(check.notEquals)){
            return {name,passed:false,detail:'Expected '+check.attr+' not to equal '+JSON.stringify(check.notEquals)};
          }
        }else if(!hasAttr){
          return {name,passed:false,detail:'Missing attribute '+check.attr};
        }
      }
      if(check.textIncludes!==undefined){
        const txt=String(el.textContent||'');
        if(!txt.includes(String(check.textIncludes))){
          return {name,passed:false,detail:'Expected text to include '+JSON.stringify(check.textIncludes)+', got '+JSON.stringify(txt)};
        }
      }
      if(check.exactText!==undefined){
        const txt=String(el.textContent||'');
        if(txt!==String(check.exactText)){
          return {name,passed:false,detail:'Expected exact text '+JSON.stringify(check.exactText)+', got '+JSON.stringify(txt)};
        }
      }
      if(check.notIncludes!==undefined){
        const txt=String(el.textContent||'');
        if(txt.includes(String(check.notIncludes))){
          return {name,passed:false,detail:'Expected text not to include '+JSON.stringify(check.notIncludes)};
        }
      }
      if(check.style!==undefined){
        const actualStyle=normVal(readStyle(el,check.style));
        if(check.styleEquals!==undefined){
          const expectedList=Array.isArray(check.styleEquals)?check.styleEquals:[check.styleEquals];
          if(!expectedList.some(exp=>actualStyle===normVal(exp))){
            return {name,passed:false,detail:'Expected '+check.style+' = '+JSON.stringify(check.styleEquals)+', got '+JSON.stringify(actualStyle)};
          }
        }
        if(check.notEquals!==undefined&&actualStyle===normVal(check.notEquals)){
          return {name,passed:false,detail:'Expected '+check.style+' not to equal '+JSON.stringify(check.notEquals)};
        }
      }else if(check.attr===undefined&&check.notEquals!==undefined){
        const txt=String(el.textContent||'').trim();
        if(txt===String(check.notEquals).trim()){
          return {name,passed:false,detail:'Expected text not to equal '+JSON.stringify(check.notEquals)};
        }
      }
      if(check.minWidth!==undefined){
        const w=measureWidth(el);
        if(!Number.isFinite(w)||w<Number(check.minWidth)){
          return {name,passed:false,detail:'Expected width >= '+check.minWidth+', got '+w};
        }
      }
      if(check.maxWidth!==undefined){
        const w=measureWidth(el);
        if(!Number.isFinite(w)||w>Number(check.maxWidth)){
          return {name,passed:false,detail:'Expected width <= '+check.maxWidth+', got '+w};
        }
      }
      return {name,passed:true,detail:''};
    }catch(err){
      return {name,passed:false,detail:err?.message||String(err)};
    }
  }
  const results=[];
  let idx=0;
  function finish() {
    const passed=results.length>0&&results.every(r=>r.passed);
    parent.postMessage({kind:'orbit-preview-check',passed,results},'*');
    return results;
  }
  function step() {
    while(idx<list.length){
      const res=evaluateSync(list[idx++]);
      if(res&&typeof res.then==='function'){
        return res.then(resolved=>{results.push(resolved);return step();});
      }
      results.push(res);
    }
    return finish();
  }
  return step();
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
let finderSelectedIdx = -1;
function setFinderSelection(links, nextIdx) {
  if (!links.length) { finderSelectedIdx = -1; return; }
  const wrapped = ((nextIdx % links.length) + links.length) % links.length;
  finderSelectedIdx = wrapped;
  links.forEach((a, i) => a.setAttribute?.('aria-selected', i === wrapped ? 'true' : 'false'));
  links[wrapped]?.scrollIntoView?.({ block: 'nearest' });
}
function searchSite() {
  const trimmed = query.value.trim();
  const terms=trimmed.toLowerCase().split(/\s+/);
  const found=[];
  for(const c of courses) {
    const courseText=[c.title,c.description,...c.topics,guides[c.slug][0]].join(' ').toLowerCase();
    if(terms.every(t=>courseText.includes(t)))found.push([c,undefined,c.title,c.roadmap?'Roadmap track':'Course overview']);
    if(trimmed)for(const t of courseTopicMatches(c.slug,terms)){
      found.push([c,undefined,t.title,c.title+' · '+t.group,t.href]);
    }
    if(trimmed)lessons[c.slug].forEach((u,i)=>{
      const lessonText=[c.title,u.section,u.title,u.introduction,theoryNote(c,i),u.task||u.challenge].join(' ').toLowerCase();
      if(terms.every(t=>lessonText.includes(t)))found.push([c,i,u.title,c.roadmap?'Roadmap · '+c.title:c.title]);
    });
  }
  if(trimmed && typeof studySubjects!=='undefined'){
    for(const slug of studySubjects){
      const subject=courses.find(c=>c.slug===slug);
      for(const x of studyItems(slug)){
        const text=[subject.title,x.title,x.goal,x.code,x.answer,x.alternative,x.reason,x.principle,x.walkthrough].join(' ').toLowerCase();
        if(terms.every(t=>text.includes(t)))found.push([subject,undefined,x.title,subject.title+(x.kind==='theory'?' · Extra theory':x.kind==='investigation'?' · Investigation':' · Quick exercise'),studyUrl(slug,x.id)]);
      }
    }
  }
  const shown = trimmed ? found : found.slice(0, 8);
  const listEl = document.querySelector('#find-list');
  const noteHtml = !trimmed && found.length > 8 ? `<p class="finder-note">Showing 8 featured courses · type to search all ${courses.length} courses &amp; lessons</p>` : '';
  const footHtml = shown.length ? '<div class="finder-foot"><span><kbd>↑</kbd><kbd>↓</kbd> select</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></div>' : '';
  listEl.innerHTML=(shown.length?noteHtml+shown.map(([c,i,title,context,href])=>`<a href="${escapeHtml(href||linkTo(c,i))}" role="option" aria-selected="false"><strong>${escapeHtml(title)}</strong><small>${escapeHtml(context)}</small></a>`).join('')+footHtml:'<p class="finder-note">No matching courses or lessons.</p>');
  const links = [...(listEl.querySelectorAll?.('a') || [])];
  finderSelectedIdx = -1;
  if (trimmed && links.length) setFinderSelection(links, 0);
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
query.addEventListener?.('keydown', e => {
  const listEl = document.querySelector('#find-list');
  const links = [...(listEl?.querySelectorAll?.('a') || [])];
  if (!links.length) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    setFinderSelection(links, finderSelectedIdx + 1);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    setFinderSelection(links, finderSelectedIdx <= 0 ? links.length - 1 : finderSelectedIdx - 1);
  } else if (e.key === 'Enter' && finderSelectedIdx >= 0 && links[finderSelectedIdx]) {
    e.preventDefault();
    const href = links[finderSelectedIdx].getAttribute('href');
    finder.close?.();
    if (href && typeof navigateTo === 'function') navigateTo(href);
  }
});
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
  const rawHash=typeof location!=='undefined'?(location.hash||''):'';
  const view=params.get('view')||(!params.has('course')&&rawHash.includes('sync-backup=')?'sync':null);
  const needsLazy=['course','q','level','eco'].some(key=>params.has(key))||['study','all','saved','online','plan','roadmap','sync','dashboard','review','portfolio','tree'].includes(view);
  const scripts=[...LAZY_CURRICULUM_SCRIPTS];
  const topicLesson=params.has('course') && params.has('topic');
  if(topicLesson)scripts.push('course-topic-checks.js');
  if(view==='tree'||topicLesson)scripts.push('knowledge-tree.js','tree-topic-guides.js','tree-diagrams.js');
  if(view==='tree' && params.get('track')==='full-stack')scripts.push('full-stack-map.js');
  if(view==='study' && params.get('exercise')?.startsWith('explore-')){
    scripts.push(studyPackFor(params.get('exercise')).file,'study-labs.js');
  }
  if(needsLazy&&typeof ensureScripts==='function'&&(typeof areScriptsLoaded!=='function'||!areScriptsLoaded(scripts))){
    // Show a loading state only when the lazy curriculum takes long enough to notice.
    const slow=setTimeout(()=>{
      if(signal?.aborted)return;
      main.classList.remove('player-wrap');main.setAttribute('aria-busy','true');
      main.innerHTML='<div class="route-loading" role="status"><span class="route-spinner" aria-hidden="true"></span>Loading lessons…</div>';
    },150);
    try{await ensureScripts(scripts);}
    catch{
      clearTimeout(slow);main.removeAttribute('aria-busy');
      if(signal?.aborted)return;
      main.classList.remove('player-wrap');
      main.innerHTML='<h1>Unable to load curriculum</h1><p>Check your connection and try reloading.</p>';
      return;
    }
    clearTimeout(slow);main.removeAttribute('aria-busy');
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
  if(view!=='tree' || course)window.orbitTutor?.route(course,view,params);
  if(course){
    const n=Number(params.get('lesson'));
    if(topicLesson)renderTopicLesson(course,params.get('topic'));
    else if(Number.isInteger(n)&&n>=1&&n<=lessons[course.slug].length)renderLesson(course,n-1,{signal});
    else if(course.roadmap)renderTrackOverview(course);
    else outline(course);
  }else if(params.has('course')){
    document.title='Course unavailable · Orbit School';
    main.innerHTML='<h1>Course unavailable</h1><a href="?view=all">Browse courses</a>';
  }else if(view==='study')renderStudyGuide();
  else if(view==='tree')renderKnowledgeTree({signal});
  else if(view==='online')renderOnline();
  else if(view==='plan')renderRoadmapPlan({signal});
  else if(view==='roadmap')renderRoadmapIndex();
  else if(view==='sync'&&typeof renderSyncView==='function')renderSyncView({signal});
  else if(view==='dashboard'&&typeof renderDashboard==='function')renderDashboard({signal});
  else if(view==='review'&&typeof renderReviewQueue==='function')renderReviewQueue({signal});
  else if(view==='portfolio'&&typeof renderPortfolioView==='function')renderPortfolioView({signal});
  else if(!savedView&&!['path','q','eco','level'].some(key=>params.has(key))&&!allView&&typeof renderHome==='function')renderHome({signal});
  else renderList();
  if(typeof updateReviewBadge==='function')updateReviewBadge();
  if(view==='plan'&&rawHash==='#project')document.getElementById?.('project')?.scrollIntoView?.();
  syncRouteKey?.();
}
renderRoute();
if (typeof registerServiceWorker === 'function') registerServiceWorker();
