const leadTrackerPhases = [
  {
    when:'Month 1', title:'Build the lead list', study:'Foundations, HTML, CSS and beginner JavaScript',
    links:[['foundations','How the web works'],['html','Forms'],['css','Responsive design and media queries'],['javascript','The DOM and events']],
    build:'Create index.html with a labelled name field, an Add lead button and a list. Handle submit, trim the name, append a list item using textContent, then return focus to the field.',
    check:'Submit Ada with the keyboard. One row appears. Submit spaces only and the row count stays at one. Try the page at phone width.',
    artifact:'A keyboard-accessible page that creates leads.'
  },{
    when:'Month 2', title:'Filter and summarize leads', study:'Intermediate JavaScript, beginner TypeScript and SQL',
    links:[['javascript','Array methods: map, filter, reduce and friends'],['typescript','Interfaces and type aliases'],['databases','SELECT: reading data']],
    build:'Give each lead an id, name and status. Extract filterLeads into a pure function. Add a status filter to the page and reproduce its result with a SQL query. Describe the shared record in TypeScript.',
    check:'Seed Ada and Noor as new and Kai as contacted. The new filter shows Ada and Noor. An empty list produces zero matches and preserves the original array.',
    artifact:'A filterable list, typed record and matching query.'
  },{
    when:'Months 3–4', title:'Move the dashboard to React', study:'Beginner and intermediate React, intermediate TypeScript',
    links:[['react','Components and JSX'],['react','Controlled forms'],['react','Lists and keys'],['typescript','Narrowing']],
    build:'Port the same list to LeadForm, LeadFilters and LeadList components. Keep one source of state in the parent. Carry IDs from the previous milestone into stable row keys.',
    check:'Type a new lead, change the filter and reorder rows. Edit one record and verify that the same ID keeps its edit after sorting. Check the empty state.',
    artifact:'A React dashboard that preserves the behavior of the first two milestones.'
  },{
    when:'Months 4–5', title:'Persist leads behind an API', study:'Node.js, intermediate databases, testing and security',
    links:[['node','Express: routes'],['node','Validating input'],['databases','Migrations'],['node','Testing an API']],
    build:'Create a leads table with a primary key. Implement GET /leads and POST /leads with server-side validation and bound query parameters. Replace the in-memory React list with these endpoints.',
    check:'Creating Ada returns 201 and an ID. Refresh the dashboard and find that ID. A blank name returns 400 and creates no row. Add an integration test for each request.',
    artifact:'A persistent dashboard with a tested API.'
  },{
    when:'Month 6', title:'Import a batch with Python', study:'Python fundamentals, pytest and FastAPI',
    links:[['python','Files and with'],['python','Calling APIs with requests'],['python','Testing with pytest'],['python','Building APIs with FastAPI']],
    build:'Write a Python CSV reader that validates name and status and submits valid records to the existing API with a timeout. Return counts for accepted and skipped rows. Expose a preview of those counts through FastAPI.',
    check:'Use a three-row file with two names and one blank. Preview shows two valid entries and makes no writes. Import adds two rows. Test a header-only file as well.',
    artifact:'A batch importer with a dry run and fixture-based tests.'
  },{
    when:'Months 6–7', title:'Package and release the service', study:'System design, Docker and continuous delivery',
    links:[['system-design','Client–server and the request path'],['engineering','Docker'],['engineering','CI/CD with GitHub Actions'],['system-design','Observability: logs, metrics and traces']],
    build:'Package the API, configure its database connection at runtime and expose a readiness endpoint. Add a CI job that runs the API and importer tests. Deploy to a local staging environment and trace a create request by ID.',
    check:'Start from a clean checkout and create one lead. Stop the database and observe readiness change. Introduce a failing assertion on a test branch and confirm CI blocks that build.',
    artifact:'A repeatable staging release with a health check and test gate.'
  },{
    when:'Months 8–9', title:'Prove recovery and hand off', study:'Advanced topics selected for the project',
    links:[['databases','Backups, replication and recovery'],['system-design','Multi-region and disaster recovery'],['engineering','Performance engineering and load testing'],['engineering','Incident handling and postmortems']],
    build:'Back up your staging records, restore into a fresh database, and point a separate staging instance to it. Record the restore time. Run the same list workload before and after an index change.',
    check:'Compare row counts and sampled IDs across the original and restored data. Record the workload, latency and errors for both runs. Have another person follow the runbook from a clean checkout.',
    artifact:'A working full-stack lead tracker with a tested recovery procedure and measured performance.'
  }
];

function renderRoadmapPlan(options={}){
  const signal=options?.signal??(typeof currentRouteSignal==='function'?currentRouteSignal():undefined);
  if(signal?.aborted)return;
  document.title='Your learning plan · Orbit School';
  const selected=params.get('goal')||reviewDraft('orbit.plan.goal');
  const goal=activePlan(selected)?selected:'web';
  savePlanValue('orbit.plan.goal',goal);
  const key='orbit.roadmap.project.v1';
  const finished=readSet(key);
  main.innerHTML=`<div class="catalog roadmap-home"><div class="trail">${backLink('Full-stack roadmap','?view=roadmap')}</div>
    ${typeof resumeBannerMarkup==='function'?resumeBannerMarkup():''}${learningPlanMarkup(goal)}
    <h2 id="project">Build a lead tracker</h2><p class="lead">Each milestone adds a working feature to the same application. Keep the project and your evidence as you work through the roadmap.</p><p class="actions"><a class="secondary" href="?view=portfolio">Export completion portfolio</a><a class="secondary" href="?view=dashboard">Dashboard</a></p>
    <details class="road-track"><summary><strong>Study routine and tools</strong></summary><div class="plan-body">
    <p>Read the lesson, type the example, predict one change, then run it. Compare the result with your prediction. Move on when you can explain the result without the notes.</p>
    <ul><li>Open HTML and CSS examples in a browser. Use the lesson console for JavaScript exercises.</li>
    <li>Run Node.js files with <code>node app.js</code> and TypeScript with <code>npx tsx app.ts</code> in your project.</li>
    <li>Use a React development project for JSX. In Python lessons, choose Run Python to trace your own code and inspect variables after each line. Use a virtual environment for your standalone project.</li>
    <li>Use the SQLite playground for relational exercises and PostgreSQL for PostgreSQL-specific lessons.</li></ul></div></details>
    <p id="phase-count" class="counts" role="status"></p>${leadTrackerPhases.map((p,i)=>`<details class="road-track" ${i===0?'open':''}><summary><span class="module-number">${i+1}</span><strong>${p.title}</strong><small>${p.when}</small></summary>
    <section class="plan-body"><h3>Study</h3><p>${p.study}</p><ul>${p.links.map(([track,title])=>{
      const c=roadmapTracks.find(item=>item.roadmap.slug===track);
      const n=c.roadmap.topics.findIndex(t=>t.title===title);
      return `<li><a href="?view=roadmap&amp;course=${c.slug}&amp;lesson=${n+1}">${escapeHtml(title)}</a></li>`;
    }).join('')}</ul><h3>Build</h3><p>${p.build}</p><h3>Acceptance check</h3><p>${p.check}</p>${typeof renderCapstoneWorkspace==='function'?renderCapstoneWorkspace(i):''}<h3>Deliverable</h3><p>${p.artifact}</p>
    <label class="note-title" for="phase-${i}">Evidence or project link</label><textarea id="phase-${i}" rows="2"></textarea>
    <label><input type="checkbox" data-phase="${i}" ${finished.has(i)?'checked':''}> I verified this milestone</label></section></details>`).join('')}</div>`;
  function count(){const el=document.querySelector('#phase-count');if(el)el.textContent=finished.size+' of '+leadTrackerPhases.length+' milestones verified';}
  count();
  main.querySelectorAll('[data-phase]').forEach(box=>{
    const n=Number(box.dataset.phase);
    bindDraft(document.querySelector('#phase-'+n),key+'.evidence.'+n,{signal});
    box.onchange=()=>{if(signal?.aborted)return;if(box.checked)finished.add(n);else finished.delete(n);persist(key,finished);count();};
    // Passing every automated check verifies the milestone and records the evidence.
    const workspace=main.querySelector('[data-capstone="'+n+'"]');
    if(workspace&&typeof bindCapstoneWorkspace==='function')bindCapstoneWorkspace(workspace,n,{signal,onResult:passed=>{
      if(signal?.aborted||!passed)return;
      const evidence=document.querySelector('#phase-'+n);
      if(evidence&&!evidence.value.trim()){evidence.value='Automated acceptance checks passed on '+new Date().toISOString().slice(0,10)+'.';evidence.dispatchEvent(new Event('input',{bubbles:true}));}
      if(!box.checked){box.checked=true;box.onchange();}
    }});
  });
}
