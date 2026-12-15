// Each frame is a moment in the same experiment. The parallel columns show
// which condition changed and let the reader compare the resulting behavior.
const workedStories = new Map();
function workedStory(titles, story) {
  for (const title of titles) workedStories.set(title, story);
}
workedStory(['Give a component memory'], {
  title:'One click on a seat counter', labels:['React state','Local variable'],
  phases:['First render','Click the button','After the click'],
  notes:[
    'Both buttons begin with one seat. At this point their screens look identical.',
    'Follow the click handler. The setter asks React to render with 2. Assigning a local variable also calculates 2, but sends no update to React.',
    'React calls the stateful component again and commits the new button text. The other button still shows the text from its previous render.'
  ],
  lanes:[['useState(1)','setSeats(n => n + 1)','Button shows Seats: 2'],['let seats = 1','seats = seats + 1','Button still shows Seats: 1']],
  values:[[[1],[1],[2]],[[1],[1],[1]]], figure:'seats'
});
function queuedStory(start) {
  return {
    title:'Two updates in one click', labels:['Updater functions','Replacement values'],
    phases:['Render snapshot','First update','Second update'],
    notes:['Both handlers see the same starting count. Follow the pending value as React processes each instruction.',
      'The first instruction in either queue raises the count by one.',
      'An updater receives the new pending value. The second replacement was already calculated from the original snapshot, so it requests the same number again.'],
    lanes:[['count = '+start,'n => n + 1','n => n + 1'],['count = '+start,'setCount('+(start+1)+')','setCount('+(start+1)+')']],
    values:[[[start],[start+1],[start+2]],[[start],[start+1],[start+1]]],figure:'count'
  };
}
workedStory(['State with useState'],queuedStory(0));
workedStory(['Compose queued state changes'],queuedStory(1));
workedStory(['Let a course grid wrap'], {
  title:'Where does the third card go?',labels:['440px container','439px container'],phases:['Place one card','Add a second','Try the third'],
  notes:['Each card needs at least 140 pixels.','Two cards and one gap need 290 pixels. Both containers have enough room.',
    'Three cards and two gaps need exactly 440 pixels. With one pixel less, Grid moves the third card to a second row.'],
  lanes:[['140px used','140 + 10 + 140 = 290px','3 × 140 + 2 × 10 = 440px'],['140px used','149px left after the two minimums and gap','440px needed, 439px available']],
  values:[[[1],[2],[3]],[[1],[2],[3]]],figure:'grid'
});
workedStory(['Data work with pandas'], {
  title:'Two East-region sales',labels:['Sum the amounts','Count the rows'],phases:['Read the table','Group by region','Aggregate'],
  notes:['The same two sales appear on both sides. Each row has a region and an amount.','Both rows have the East label, so they go into one group.',
    'Sum reads the amounts and adds 3 + 5. Counting the non-missing amounts adds one for each of the two records.'],
  lanes:[['(East, 3), (East, 5)','East → [3, 5]','East → 8 in sales'],['(East, 3), (East, 5)','East → [3, 5]','East → 2 records']]
});
workedStory(['Caching'], {
  title:'Read a customer after an edit',labels:['Invalidate on write','Keep the cached copy'],phases:['Before the edit','Save the new name','Read the customer'],
  notes:['The database and cache both say Ana. A cache hit lets the reader skip a database query.',
    'Both writes update the database to Mia. Only the first path removes the older copy from the cache.',
    'The first reader misses the cache and reloads Mia. The second reader hits the old copy and sees Ana until it expires or is replaced.'],
  lanes:[['Database: Ana, cache: Ana','Database: Mia, cache: empty','Reader sees Mia'],['Database: Ana, cache: Ana','Database: Mia, cache: Ana','Reader sees Ana']]
});
workedStory(['How the web works'], {
  title:'Follow a browser request',labels:['Known host, missing page','Unknown host'],phases:['Look up the name','Attempt the request','Read the outcome'],
  notes:['DNS translates the host name to an address. Only the known name returns an address in this example.',
    'Once connected, the browser can send a GET for a page. Without an address it cannot connect to that host.',
    'A 404 is an HTTP response: a server received the request. A failed DNS lookup produces no HTTP status.'],
  lanes:[['DNS → address found','Browser → server: GET /missing','Server → browser: 404'],['DNS → name unknown','No connection to host','Browser reports a DNS error']]
});
workedStory(['Lists and keys','Preserve identity when sorting a list'],{
  title:'Sort two rows with a draft',labels:['Key by course ID','Key by position'],phases:['Type a note','Sort the rows','Locate the draft'],
  notes:['Type “revise” in the Vue row while it is first. Both lists store that draft in the first row component.',
    'Sorting puts React first. React now matches each new row to an existing component using its key.',
    'With the course ID, the edited component moves with Vue. With position keys, the component at position zero keeps the draft and now displays React.'],
  lanes:[['Vue: revise, React: empty','Vue key moves to row 2','Vue: revise'],['Vue: revise, React: empty','Key 0 stays in row 1','React: revise']]
});
workedStory(['Rate limiting'],{
  title:'Spend a three-request allowance',labels:['Third request','Fourth request'],phases:['Available tokens','Apply the rule','Send the response'],
  notes:['The bucket starts with three tokens. Two earlier requests have already used two. Imagine the third and fourth requests arriving before any refill.',
    'A request consumes one token if one is available. The third request consumes the final token.',
    'The third request proceeds. The fourth finds no token and must wait for a refill or receive a rate-limit response.'],
  lanes:[['Before request 3: one token','Take the last token','Request 3 admitted'],['Before request 4: zero tokens','No token available','Request 4 limited']]
});
// Small tables for the SQL walkthroughs. Every walkthrough uses the same rows: HTML has two enrollments, CSS has none.
const storyTable=(name,columns,...rows)=>({name,columns,rows});
const coursesTable=storyTable('courses',['id','name'],[1,'HTML'],[2,'CSS']);
const enrollmentsTable=storyTable('enrollments',['id','course_id'],[1,1],[2,1]);
const leftJoinedRows=storyTable('joined rows',['name','e.id'],['HTML',1],['HTML',2],['CSS',null]);
workedStory(['JOINs','Keep empty groups in a report'],{
  title:'Report enrollments for an empty course',labels:['Inner join','Left join'],phases:['Read the same tables','Match course IDs','Count per course'],
  notes:['The courses table contains CSS. The enrollments table has no row for CSS.',
    'Both joins look for a matching enrollment. The left join preserves the course by producing a row with NULL on the right.',
    'The inner join has no CSS group to report. In the left join group, COUNT(e.id) is zero because the ID is NULL. COUNT(*) would count the placeholder row.'],
  lanes:[['CSS has no enrollments','No matching pair for CSS','CSS is missing'],['CSS has no enrollments','CSS pairs with NULL','CSS has 0 learners']],
  tables:[
    [[coursesTable,enrollmentsTable],[storyTable('joined rows',['name','e.id'],['HTML',1],['HTML',2])],[storyTable('result',['name','learners'],['HTML',2])]],
    [[coursesTable,enrollmentsTable],[leftJoinedRows],[storyTable('result',['name','learners'],['HTML',2],['CSS',0])]]
  ]
});
workedStory(['Combine tables with a JOIN'],{
  title:'What happens to a course with no match?',labels:['Inner join','Left join'],phases:['Read the same tables','Match course IDs','Return the rows'],
  notes:['Each enrollment points to a course through course_id. No enrollment points to CSS.',
    'HTML matches two enrollments, so it appears twice. CSS matches nothing.',
    'An inner join returns only matched pairs. A left join also keeps CSS and fills the missing enrollment with NULL.'],
  lanes:[['CSS has no enrollments','Keep matched pairs only','CSS is missing'],['CSS has no enrollments','Keep every course','CSS stays, with NULL']],
  tables:[
    [[coursesTable,enrollmentsTable],,[storyTable('result',['name','e.id'],['HTML',1],['HTML',2])]],
    [[coursesTable,enrollmentsTable],,[{...leftJoinedRows,name:'result'}]]
  ]
});
workedStory(['Summarise rows with GROUP BY'],{
  title:'Count a course nobody has joined',labels:['COUNT(e.id)','COUNT(*)'],phases:['Start from joined rows','Count each group','Read the report'],
  notes:['A left join has already kept CSS by giving it one row with a NULL enrollment.',
    'Both queries make one group per course. COUNT(e.id) skips NULL values. COUNT(*) counts rows, whatever they contain.',
    'Only COUNT(e.id) reports zero learners for CSS.'],
  lanes:[['CSS has one row, with NULL','Skip the NULL','CSS has 0 learners'],['CSS has one row, with NULL','Count the row itself','CSS wrongly shows 1']],
  tables:[
    [[leftJoinedRows],,[storyTable('result',['name','learners'],['HTML',2],['CSS',0])]],
    [[leftJoinedRows],,[storyTable('result',['name','learners'],['HTML',2],['CSS',1])]]
  ]
});
workedStory(['Filter rows with WHERE'],{
  title:'Keep only names that contain S',labels:['With WHERE','Without WHERE'],phases:['Read the same table','Test each row','Return the rows'],
  notes:['Both queries read the same three courses.',
    "WHERE name LIKE '%S%' runs once for each row. Without WHERE there is no test, so every row passes.",
    'A row that fails the test never reaches the result. The table itself does not change.'],
  lanes:[['Three courses','HTML fails the test','Two rows'],['Three courses','Nothing is tested','Three rows']],
  tables:[
    [[storyTable('courses',['id','name'],[1,'HTML'],[2,'CSS'],[3,'SQL'])],,[storyTable('result',['id','name'],[2,'CSS'],[3,'SQL'])]],
    [[storyTable('courses',['id','name'],[1,'HTML'],[2,'CSS'],[3,'SQL'])],,[storyTable('result',['id','name'],[1,'HTML'],[2,'CSS'],[3,'SQL'])]]
  ]
});
workedStory(['INSERT, UPDATE and DELETE'],{
  title:'Forget WHERE in an UPDATE',labels:['With WHERE id = 2','Without WHERE'],phases:['Start with the same table','Choose the rows','Write the new name'],
  notes:["Both statements run UPDATE courses SET name = 'Studio'.",
    'WHERE limits the update to matching rows. Without it, every row qualifies.',
    'The database reports success both times. Only the row count tells you that one statement changed too much.'],
  lanes:[['Two courses','Only row 2 matches','One row changed'],['Two courses','Every row matches','Both names overwritten']],
  tables:[
    [[coursesTable],,[storyTable('courses',['id','name'],[1,'HTML'],[2,'Studio'])]],
    [[coursesTable],,[storyTable('courses',['id','name'],[1,'Studio'],[2,'Studio'])]]
  ]
});
workedStory(['GROUP BY and aggregates'],{
  title:'Filter before or after grouping',labels:['HAVING COUNT(*) >= 2','WHERE active'],phases:['Start with the same rows','Filter and group','Read the counts'],
  notes:['Course 1 has two enrollments, one of them inactive. Course 2 has one.',
    'HAVING runs after the groups exist, so it can test their size. WHERE runs first, so inactive rows never join a group.',
    'The first query drops a whole group. The second keeps both groups, with a smaller count for course 1.'],
  lanes:[['Three enrollments','Group, then drop small groups','Only course 1'],['Three enrollments','Drop inactive rows, then group','Both courses, one each']],
  tables:[
    [[storyTable('enrollments',['course_id','active'],[1,'yes'],[1,'no'],[2,'yes'])],,[storyTable('result',['course','count'],[1,2])]],
    [[storyTable('enrollments',['course_id','active'],[1,'yes'],[1,'no'],[2,'yes'])],,[storyTable('result',['course','count'],[1,1],[2,1])]]
  ]
});

workedStory(['Variables: let and const'],{
  title:'Rename a customer stored in a const',labels:['Change a field','Replace the object'],phases:['Bind the name','Run the edit','Read the value'],
  notes:['Both runs start with const user pointing to the same kind of object. Track the name binding separately from the field inside the object.',
    'Changing a field writes into the existing object. Assigning a new object would make the const binding point somewhere else.',
    'The field edit succeeds. Reassignment throws before the new object can replace the old one.'],
  lanes:[['user → {name: "Ana"}','user.name = "Mia"','user.name is "Mia"'],['user → {name: "Ana"}','user = {name: "Mia"}','TypeError during assignment']]
});
workedStory(['Components and JSX'],{
  title:'Follow a tag from JSX to the screen',labels:['<LeadCard />','<leadcard />'],phases:['Read the tag','Resolve its name','Build the screen'],
  notes:['A component named LeadCard returns a heading containing the text New lead. Only the capitalization changes on the right.',
    'The JSX transform treats an uppercase name as a JavaScript identifier. A lowercase name becomes a string naming a host element.',
    'The first branch calls the component and gets its heading. The second creates an empty element and never calls LeadCard.'],
  lanes:[['<LeadCard />','Use the function LeadCard','Heading: New lead'],['<leadcard />','Use the element name "leadcard"','Empty element: no heading']]
});
workedStory(['What TypeScript is and why','Validate data at a boundary'],{
  title:'Where does a bad value get caught?',labels:['Known input in source','Incoming JSON'],phases:['Supply an age','Check the type','Use the number'],
  notes:['A function needs a numeric age. Both examples supply the text "18", but the application knows different things about the two inputs.',
    'The compiler can flag a literal string passed to a numeric parameter. For unknown JSON, the program needs to check the actual value when the data arrives.',
    'A diagnostic identifies the bad call in source. A runtime guard can reject the bad record before any arithmetic happens.'],
  lanes:[['Function expects number','Call with "18"','Compiler reports the mismatch'],['JSON contains {"age":"18"}','typeof age is "string"','Guard rejects the record']]
});
workedStory(['What Node.js is','Wait for a file before parsing it'],{
  title:'Read a file while another request arrives',labels:['Asynchronous read','Synchronous read'],phases:['Request A arrives','Wait for file data','Finish the response'],
  notes:['Both handlers need the contents of the same file. Consider what happens to request B during the wait.',
    'Awaiting the asynchronous operation suspends handler A and returns control to the event loop. A synchronous read keeps the JavaScript thread occupied.',
    'Both handlers can parse the file when the text is available. Only the asynchronous path allowed other callbacks to make progress during the wait.'],
  lanes:[['Ask for courses.json','A waits; B can run','A resumes and parses JSON'],['Ask for courses.json','A blocks; B waits','A parses JSON before B runs']]
});
workedStory(['Syntax refresh','Conditions'],{
  title:'Test the boundary of a passing score',labels:['Score of 50','Score of 49'],phases:['Assign a score','Compare with 50','Choose the branch'],
  notes:['Both runs use the same rule: a score of at least 50 passes. Only the input changes.',
    'The equal sign in the comparison includes 50. A score one point lower makes the condition false.',
    'Exactly one branch supplies the result for each input. Changing the threshold or removing equality changes which boundary value passes.'],
  lanes:[['score = 50','50 >= 50 → true','Output: pass'],['score = 49','49 >= 50 → false','Output: retry']]
});
workedStory(['Adding CSS and selectors'],{
  title:'Which cards receive the border?',labels:['Class selector .card','ID selector #card'],phases:['Create two cards','Match the selector','Apply the border'],
  notes:['Card A has both id="card" and class="card". Card B has only class="card". The stylesheet will add a border to every match.',
    'The dot asks for membership in a class. The hash asks for an exact ID. The word card alone does not decide which elements match.',
    'Changing just the selector changes how many cards get the border. Neither card’s HTML changed.'],
  lanes:[['A and B have class="card"','Matches A and B','A and B have borders'],['Only A has id="card"','Matches A','Only A has a border']]
});
workedStory(['Document structure'],{
  title:'From a document tree to an accessible page',labels:['English greeting','Hindi greeting'],phases:['Read the root','Read the body','Present the content'],
  notes:['The root element declares the document’s language. The browser can pass that metadata to assistive technology.',
    'A heading inside the body supplies both heading semantics and the visible words. The language attribute itself does not translate those words.',
    'Both pages have a heading. A screen reader with appropriate voices can use the declared language when pronouncing each one.'],
  lanes:[['<html lang="en">','<body><h1>Hello</h1></body>','Heading: Hello, language: English'],['<html lang="hi">','<body><h1>नमस्ते</h1></body>','Heading: नमस्ते, language: Hindi']]
});
workedStory(['Client–server and the request path'],{
  title:'Get the same course twice',labels:['Cold cache','Warm cache'],phases:['Send the request','Find the record','Reply to the client'],
  notes:['Both clients ask for course 7. The handler has to supply the same representation whichever path it follows.',
    'On a miss the handler reads the database and can save a copy. On a valid hit it can read the saved representation directly.',
    'The response body can be identical even though the first request visited the database and the second skipped that work.'],
  lanes:[['GET /courses/7','Cache → miss → database','200, title: CSS'],['GET /courses/7','Cache → hit','200, title: CSS']]
});
workedStory(['Clean code'],{
  title:'Review an invoice calculation',labels:['Unclear names','Names tied to the task'],phases:['Read the call','Inspect the calculation','Check the invoice'],
  notes:['Both functions are meant to calculate a total from unpaid invoices. Try to infer that requirement from the call alone.',
    'The calculation is the same. Naming the records and their amount gives a reviewer specific things to verify.',
    'Both versions return 30 for unpaid amounts of 10 and 20. The clearer version makes a future mistake, such as passing paid invoices, easier to spot.'],
  lanes:[['handleStuff(xs)','Add x.v for each x','Result: 30'],['totalUnpaid(unpaidInvoices)','Add each unpaid invoice amount','Unpaid total: 30']]
});

const COURSE_SOURCE_LANGS = {
  angular: 'angular',
  'angular-advanced': 'angular',
  vue: 'vue',
  svelte: 'svelte',
  solidjs: 'solid',
  lit: 'lit',
  nodejs: 'node',
  'web-frameworks-seminar': 'framework'
};

function inferCourseSourceFile(course, unit) {
  if (typeof sourceFile === 'function') return sourceFile(course, unit);
  if (unit?.live || unit?.lab || course?.slug === 'modern-web-development') return 'example.html';
  if (course?.slug?.includes('postgresql')) return 'workshop.sql';
  if (course?.slug?.includes('angular') || course?.slug?.includes('typescript')) return 'example.ts';
  if (course?.slug === 'vue') return 'CourseView.vue';
  if (course?.slug === 'svelte') return 'CourseView.svelte';
  if (course?.slug?.includes('react') || course?.slug === 'solidjs') return 'CourseView.jsx';
  return 'example.js';
}

function detectSourceLang(source, course = null, unit = null) {
  if (course?.slug && Object.hasOwn(COURSE_SOURCE_LANGS, course.slug)) {
    return COURSE_SOURCE_LANGS[course.slug];
  }
  const fallback = course && unit ? inferCourseSourceFile(course, unit) : '';
  const raw = String(source?.lang || fallback || '').trim().toLowerCase();
  if (!raw) return '';
  const ext = raw.includes('.') ? raw.slice(raw.lastIndexOf('.') + 1) : raw;
  if (ext === 'ts' || ext === 'typescript') return 'ts';
  if (ext === 'tsx' || ext === 'jsx') return 'tsx';
  if (ext === 'sql') return 'sql';
  if (ext === 'html' || ext === 'htm') return 'html';
  if (ext === 'js' || ext === 'mjs' || ext === 'cjs' || ext === 'javascript') return 'js';
  if (ext === 'json') return 'json';
  if (ext === 'vue') return 'vue';
  if (ext === 'svelte') return 'svelte';
  return ext;
}

function isTsconfigJson(text) {
  try {
    const parsed = JSON.parse(String(text || ''));
    return Boolean(parsed && typeof parsed === 'object' && !Array.isArray(parsed) && 'compilerOptions' in parsed);
  } catch {
    return false;
  }
}

const TSCONFIG_FLAG_NOTES = {
  strict: {
    label: 'strict',
    on: 'Catches null/undefined dereferences (user.name when user may be null) and rejects implicit any parameters.',
    off: 'Disabled: TypeScript allows implicit any parameters and unchecked null/undefined property access.'
  },
  noUncheckedIndexedAccess: {
    label: 'noUncheckedIndexedAccess',
    on: 'Types arr[0] and map[key] as T | undefined so missing-element crashes (leads[0].name) are caught at compile time.',
    off: 'Disabled: array and record indexing assumes values always exist, hiding undefined runtime crashes.'
  },
  paths: {
    label: 'paths (@/* → src/*)',
    on: 'Maps @/components/* cleanly to src/components/* using baseUrl so moving files never breaks relative imports.',
    off: 'Disabled: imports must use brittle relative paths such as ../../../lib/db.'
  }
};

function tsconfigCheckerMarkup(text) {
  let opts = {};
  try { opts = JSON.parse(String(text || '{}')).compilerOptions || {}; } catch {}
  const target = String(opts.target || 'ES2022');
  const strictOn = Boolean(opts.strict);
  const indexedOn = Boolean(opts.noUncheckedIndexedAccess);
  const pathsOn = Boolean(opts.paths && Object.keys(opts.paths).length);
  return `<section class="road-reading tsconfig-checker"><h3>tsconfig.json strictness inspector</h3>
    <div class="tsconfig-controls">
      <label class="tsconfig-toggle"><input type="checkbox" data-tsconfig-flag="strict" ${strictOn ? 'checked' : ''}><span><code>strict</code></span></label>
      <label class="tsconfig-toggle"><input type="checkbox" data-tsconfig-flag="noUncheckedIndexedAccess" ${indexedOn ? 'checked' : ''}><span><code>noUncheckedIndexedAccess</code></span></label>
      <label class="tsconfig-toggle"><input type="checkbox" data-tsconfig-flag="paths" ${pathsOn ? 'checked' : ''}><span><code>paths</code> (<code>@/*</code>)</span></label>
      <label class="tsconfig-target"><span><code>target</code></span>
        <select data-tsconfig-target aria-label="TypeScript target">
          ${['ES2022', 'ES2020', 'ES2017'].map(t => `<option value="${t}" ${t === target ? 'selected' : ''}>${t}</option>`).join('')}
        </select>
      </label>
    </div>
    <label for="tsconfig-json">Edit tsconfig.json</label>
    <textarea id="tsconfig-json" rows="10" spellcheck="false">${escapeHtml(text)}</textarea>
    <pre data-tsconfig-status role="status" aria-live="polite"></pre>
    <ul class="tsconfig-explain" data-tsconfig-explain></ul></section>`;
}

function bindTsconfigChecker(container, options = {}) {
  const signal = options?.signal ?? (typeof currentRouteSignal === 'function' ? currentRouteSignal() : undefined);
  if (signal?.aborted) return;
  const root = container?.querySelector?.('#tsconfig-json') ? container : document;
  const textarea = root.querySelector('#tsconfig-json');
  if (!textarea) return;
  const statusEl = root.querySelector('[data-tsconfig-status]');
  const explainEl = root.querySelector('[data-tsconfig-explain]');
  const strictBox = root.querySelector('[data-tsconfig-flag="strict"]');
  const indexedBox = root.querySelector('[data-tsconfig-flag="noUncheckedIndexedAccess"]');
  const pathsBox = root.querySelector('[data-tsconfig-flag="paths"]');
  const targetSelect = root.querySelector('[data-tsconfig-target]');
  const listenerOpts = signal ? { signal } : undefined;
  const starter = textarea.value;
  if (typeof bindDraft === 'function' && options.draftKey) {
    bindDraft(textarea, options.draftKey, { signal });
  }

  function renderInspector() {
    let parsed;
    try {
      parsed = JSON.parse(textarea.value);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Root tsconfig value must be a JSON object.');
      }
    } catch (err) {
      textarea.setAttribute('aria-invalid', 'true');
      if (statusEl) statusEl.textContent = 'Invalid JSON: ' + (err?.message || String(err));
      if (explainEl) explainEl.innerHTML = '<li>Fix the JSON syntax error above to inspect compiler options.</li>';
      return null;
    }

    textarea.removeAttribute('aria-invalid');
    const opts = parsed.compilerOptions && typeof parsed.compilerOptions === 'object' ? parsed.compilerOptions : {};
    const strictOn = Boolean(opts.strict);
    const indexedOn = Boolean(opts.noUncheckedIndexedAccess);
    const pathsOn = Boolean(opts.paths && Object.keys(opts.paths).length);
    const targetVal = String(opts.target || 'ES2022');

    if (strictBox) strictBox.checked = strictOn;
    if (indexedBox) indexedBox.checked = indexedOn;
    if (pathsBox) pathsBox.checked = pathsOn;
    if (targetSelect && [...targetSelect.options].some(o => o.value === targetVal)) {
      targetSelect.value = targetVal;
    }

    if (statusEl) {
      statusEl.textContent = `Valid JSON · strict: ${strictOn ? 'on' : 'off'} · noUncheckedIndexedAccess: ${indexedOn ? 'on' : 'off'} · target: ${targetVal} · paths: ${pathsOn ? 'configured' : 'off'}`;
    }
    if (explainEl) {
      const notes = [
        `<li><strong>${TSCONFIG_FLAG_NOTES.strict.label}:</strong> ${escapeHtml(strictOn ? TSCONFIG_FLAG_NOTES.strict.on : TSCONFIG_FLAG_NOTES.strict.off)}</li>`,
        `<li><strong>${TSCONFIG_FLAG_NOTES.noUncheckedIndexedAccess.label}:</strong> ${escapeHtml(indexedOn ? TSCONFIG_FLAG_NOTES.noUncheckedIndexedAccess.on : TSCONFIG_FLAG_NOTES.noUncheckedIndexedAccess.off)}</li>`,
        `<li><strong>target (${escapeHtml(targetVal)}):</strong> Emits ${escapeHtml(targetVal)} JavaScript syntax (such as <code>?.</code>, <code>??</code>, and native <code>async/await</code> in ES2022).</li>`,
        `<li><strong>${TSCONFIG_FLAG_NOTES.paths.label}:</strong> ${escapeHtml(pathsOn ? TSCONFIG_FLAG_NOTES.paths.on : TSCONFIG_FLAG_NOTES.paths.off)}</li>`
      ];
      explainEl.innerHTML = notes.join('');
    }
    return parsed;
  }

  function applyToggle(updater) {
    let parsed;
    try {
      parsed = JSON.parse(textarea.value);
    } catch {
      try { parsed = JSON.parse(starter); } catch { parsed = { compilerOptions: {} }; }
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) parsed = { compilerOptions: {} };
    if (!parsed.compilerOptions || typeof parsed.compilerOptions !== 'object') parsed.compilerOptions = {};
    updater(parsed.compilerOptions);
    textarea.value = JSON.stringify(parsed, null, 2);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }

  strictBox?.addEventListener('change', () => applyToggle(o => { o.strict = strictBox.checked; }), listenerOpts);
  indexedBox?.addEventListener('change', () => applyToggle(o => { o.noUncheckedIndexedAccess = indexedBox.checked; }), listenerOpts);
  pathsBox?.addEventListener('change', () => applyToggle(o => {
    if (pathsBox.checked) {
      o.baseUrl = o.baseUrl || '.';
      o.paths = { '@/*': ['src/*'] };
    } else {
      delete o.paths;
    }
  }), listenerOpts);
  targetSelect?.addEventListener('change', () => applyToggle(o => { o.target = targetSelect.value; }), listenerOpts);
  textarea.addEventListener('input', renderInspector, listenerOpts);
  renderInspector();
}

const WORKED_SQL_SEED = [
  "INSERT INTO courses VALUES (1,'HTML'),(2,'CSS'),(3,'JS');",
  "INSERT INTO enrollments VALUES (1,1),(2,1),(3,3);",
  "CREATE TABLE IF NOT EXISTS booking (learner_id INTEGER, course_id INTEGER);",
  "INSERT INTO booking VALUES (7, 3);",
  "CREATE TABLE IF NOT EXISTS seats (course TEXT PRIMARY KEY, available INTEGER CHECK (available >= 0));",
  "INSERT INTO seats VALUES ('CSS', 3), ('SQL', 1);",
  "CREATE TABLE IF NOT EXISTS leads (id INTEGER PRIMARY KEY, name TEXT, phone TEXT, status TEXT, created_at TEXT);",
  "INSERT INTO leads VALUES (812,'Asha','9876543210','NEW','2026-11-18T10:00:00Z'),(813,'Vikram','9876543211','CALLED','2026-11-18T11:00:00Z');",
  "CREATE TABLE IF NOT EXISTS batches (id TEXT PRIMARY KEY, seats_left INTEGER);",
  "INSERT INTO batches VALUES ('b-123', 5);"
].join('\n');

function sqlPlaygroundMarkup(text) {
  const playback = typeof executionPlaybackMarkup === 'function' ? executionPlaybackMarkup('SQLite') : '';
  return `<section class="road-reading lab sql-playground"><h3>SQLite worked example</h3>
    <details><summary>Sample database schema &amp; rows</summary><pre data-sql-schema>${escapeHtml((typeof sqlSchema === 'string' ? sqlSchema + '\n' : '') + WORKED_SQL_SEED)}</pre></details>
    <label for="sql-code">Edit and run SQL</label>
    <textarea id="sql-code" rows="8" spellcheck="false">${escapeHtml(text)}</textarea>
    <div class="actions"><button type="button" class="primary" data-sql-run>Run SQL</button><span role="status" data-sql-status></span></div>
    <pre data-sql-output role="status" aria-live="polite"></pre>${playback}</section>`;
}

function bindSqlPreview(text, key, options = {}) {
  const signal = options?.signal ?? (typeof currentRouteSignal === 'function' ? currentRouteSignal() : undefined);
  if (signal?.aborted) return;
  const code = document.querySelector('#sql-code');
  const out = document.querySelector('[data-sql-output]');
  const runBtn = document.querySelector('[data-sql-run]');
  const statusEl = document.querySelector('[data-sql-status]');
  if (!code || !runBtn) return;
  code.value = text;
  if (typeof bindDraft === 'function') bindDraft(code, key + '.sql', { signal });
  const editorApi = typeof enhanceCodeEditor === 'function'
    ? enhanceCodeEditor(code, { starter: text, draftKey: key + '.sql', onRun: () => runBtn.click(), statusEl, showReset: true, signal })
    : { clearError() {}, highlightLine() {} };
  const playback = typeof bindExecutionPlayback === 'function'
    ? bindExecutionPlayback(code, null, 'example.sql', { signal })
    : { reset() {}, append() {}, finish() {} };
  const actions = runBtn?.closest?.('.actions') || code?.closest?.('.sql-playground')?.querySelector?.('.actions') || runBtn?.parentElement;
  if (actions && typeof attachSnapshotShareButton === 'function') {
    attachSnapshotShareButton(actions, () => ({ ...(typeof readSnapshotRouteParams === 'function' ? readSnapshotRouteParams() : { course: '', lesson: 0, step: 0 }), code: code.value, input: '' }), { signal });
  }

  runBtn.onclick = async () => {
    if (signal?.aborted) return;
    runBtn.disabled = true;
    editorApi.clearError();
    if (statusEl) statusEl.textContent = 'Running SQLite query…';
    if (out) out.textContent = '';
    playback.reset(true);
    try {
      const reply = await runSqlCase(code.value, WORKED_SQL_SEED, batch => playback.append(batch), signal);
      if (signal?.aborted) return;
      if (reply.error) {
        const pgHint = /\b(?:PRIMARY|ANALYZE|FOR\s+UPDATE|JSONB|STORED|tsvector|ON\s+CONFLICT)\b/i.test(code.value)
          ? '\nTip: Browser previews execute SQLite. Edit PostgreSQL-specific syntax (such as EXPLAIN ANALYZE, FOR UPDATE, JSONB, or ALTER TABLE ADD PRIMARY KEY) to SQLite syntax (e.g. EXPLAIN QUERY PLAN or SELECT) to run.'
          : '';
        if (out) out.textContent = 'SQLite error: ' + reply.error + pgHint;
        if (statusEl) statusEl.textContent = 'Query stopped with a SQLite error.';
      } else {
        const lines = [...(reply.lines || [])];
        if (Array.isArray(reply.result) && reply.result.length) {
          for (const row of reply.result) lines.push(JSON.stringify(row));
        } else {
          lines.push('Statement executed (0 rows returned).');
        }
        if (out) out.textContent = lines.join('\n');
        if (statusEl) statusEl.textContent = 'Query complete. Step through the execution trace below.';
      }
    } catch (err) {
      if (!signal?.aborted && out) out.textContent = err?.message || String(err);
    } finally {
      if (!signal?.aborted) {
        runBtn.disabled = false;
        playback.finish();
      }
    }
  };
}

function jsPlaygroundMarkup(text) {
  const playback = typeof executionPlaybackMarkup === 'function' ? executionPlaybackMarkup('JavaScript') : '';
  return `<section class="road-reading lab js-playground"><h3>JavaScript worked example</h3>
    <label for="js-code">Edit and run JavaScript</label>
    <textarea id="js-code" rows="10" spellcheck="false">${escapeHtml(text)}</textarea>
    <div class="actions"><button type="button" class="primary" data-js-run>Run JavaScript</button><span role="status" data-js-status></span></div>
    <pre data-js-output role="status" aria-live="polite"></pre><div data-js-runner hidden></div>${playback}</section>`;
}

function bindJsPreview(text, key, options = {}) {
  const signal = options?.signal ?? (typeof currentRouteSignal === 'function' ? currentRouteSignal() : undefined);
  if (signal?.aborted) return;
  const code = document.querySelector('#js-code');
  const out = document.querySelector('[data-js-output]');
  const runBtn = document.querySelector('[data-js-run]');
  const statusEl = document.querySelector('[data-js-status]');
  const runner = document.querySelector('[data-js-runner]');
  if (!code || !runBtn) return;
  code.value = text;
  if (typeof bindDraft === 'function') bindDraft(code, key + '.js', { signal });
  const editorApi = typeof enhanceCodeEditor === 'function'
    ? enhanceCodeEditor(code, { starter: text, draftKey: key + '.js', onRun: () => runBtn.click(), statusEl, showReset: true, signal })
    : { clearError() {}, highlightLine() {} };
  const playback = typeof bindExecutionPlayback === 'function'
    ? bindExecutionPlayback(code, null, 'example.js', { signal })
    : { reset() {}, append() {}, finish() {} };
  const actions = runBtn?.closest?.('.actions') || code?.closest?.('.js-playground')?.querySelector?.('.actions') || runBtn?.parentElement;
  if (actions && typeof attachSnapshotShareButton === 'function') {
    attachSnapshotShareButton(actions, () => ({ ...(typeof readSnapshotRouteParams === 'function' ? readSnapshotRouteParams() : { course: '', lesson: 0, step: 0 }), code: code.value, input: '' }), { signal });
  }

  let frame, runId = 0;
  runBtn.onclick = async () => {
    frame?.remove();
    const id = ++runId;
    runBtn.disabled = true;
    editorApi.clearError();
    if (out) out.textContent = '';
    if (statusEl) statusEl.textContent = 'Preparing JavaScript trace…';
    playback.reset(true);
    try {
      await loadTraceLibrary('acorn');
      if (id !== runId || signal?.aborted) return;
      const raw = code.value;
      if (/^\s*(?:import|export)\b/m.test(raw)) {
        if (out) out.textContent = 'Note: Snippets importing external Node or test modules cannot run directly in the browser sandbox. Replace imports with inline values to trace execution.';
        if (statusEl) statusEl.textContent = 'Edit external imports to run in the browser.';
        playback.finish();
        return;
      }
      const hook = recorderName(raw);
      const needsAsync = /(?:^|[\s=;])await\s+/m.test(raw);
      const wrapped = needsAsync ? `(async function () {\n${raw}\n})();` : raw;
      let instrumented;
      try {
        instrumented = instrumentJavaScript(wrapped, hook, {
          module: false,
          mapLine: loc => Math.max(1, loc.line - (needsAsync ? 1 : 0))
        });
      } catch (syntaxErr) {
        const line = syntaxErr?.loc?.line ? Math.max(1, syntaxErr.loc.line - (needsAsync ? 1 : 0)) : 1;
        if (typeof showTypedLineError === 'function') showTypedLineError(out, editorApi, line, syntaxErr.message);
        else if (out) out.textContent = 'Line ' + line + ': ' + syntaxErr.message;
        playback.append({ frames: [{ file: 'example.js', line, event: 'syntax', detail: syntaxErr.message, scope: '', values: {}, before: {}, added: [] }] });
        playback.finish();
        if (statusEl) statusEl.textContent = 'Fix the JavaScript syntax error and run again.';
        return;
      }
      frame = document.createElement('iframe');
      frame.className = 'typed-frame';
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.title = 'JavaScript execution';
      (runner || document.body).append(frame);
      frame.srcdoc = typedFrameSrcdoc({ js: instrumented, jsx: false, hook, runId: id });
      if (statusEl) statusEl.textContent = 'Running JavaScript. Follow the highlighted source below.';
    } catch (err) {
      if (out) out.textContent = err?.message || String(err);
      if (statusEl) statusEl.textContent = 'Could not run this example.';
      playback.finish();
    } finally {
      if (!signal?.aborted) runBtn.disabled = false;
    }
  };

  window.addEventListener('message', event => {
    if (signal?.aborted || event.source !== frame?.contentWindow || event.data?.id !== runId) return;
    if (event.data.kind === 'typed-trace') playback.append(event.data.trace);
    if (event.data.kind === 'typed-console' && out) out.textContent += (out.textContent ? '\n' : '') + event.data.text;
    if (event.data.kind === 'typed-error') {
      const errLine = Number(event.data.line) || 1;
      playback.append({ frames: [{ file: 'example.js', line: errLine, event: 'exception', detail: event.data.error, scope: '', values: {}, before: {}, added: [] }] });
      if (typeof showTypedLineError === 'function') showTypedLineError(out, editorApi, event.data.line, event.data.error);
      else if (out) out.textContent = event.data.error;
      if (statusEl) statusEl.textContent = 'The run stopped with an error.';
      playback.finish();
    }
    if (event.data.kind === 'typed-done') {
      if (statusEl) statusEl.textContent = 'Run complete. Step through what changed.';
      playback.finish();
    }
  }, signal ? { signal } : undefined);
}

function teachingStep(course, unit, index, steps) {
  const topic=course.roadmap?.topics[index];
  const part=kind=>topic?.parts?.find(p=>p.kind===kind)?.text;
  const definition=teachingNotes.get(unit.title) || part('what') || unit.introduction;
  const context=part('why') || part('how') || (part('what')!==definition && part('what')) ||
    unit.reasoning || unit.explanation || (unit.introduction!==definition && unit.introduction) || steps[1].body;
  const cases=lessonScenarios.get(course.slug)?.get(unit.title);
  const story=workedStories.get(unit.title);
  const practiceIndex=steps.findIndex(s=>s.kind==='Practice');
  const practice=steps[practiceIndex];
  const lab=practice.lab;
  const runnable=steps.find(s=>s.run&&s.code);
  const codePart=topic?.parts?.find(p=>p.kind==='code') || null;
  const source=codePart || (!topic && (unit.solution||unit.code)
    ? {kind:'code',lang:inferCourseSourceFile(course,unit),text:unit.solution||unit.code}
    : null);
  const sourceLang=source?detectSourceLang(source,course,unit):'';
  return {
    kind:'Theory',heading:'The idea',body:'',definition,context,
    contextTitle:context===part('why')?'Why it matters':'How it works',
    story:story || (cases && {title:'What changes the result',phases:['Start','What happens','Result'],lanes:cases}),
    animation:!cases&&!story?steps[1].animation:undefined,
    materials:[],
    exampleLab:lab?{...lab,starter:lab.solution}:null,
    exampleHtml:!lab && (runnable?.code || (practice.edit && practice.code)),
    source,
    sourceLang,
    application:topic?.answer?{question:topic.exercise,answer:topic.answer}:null,
    practiceIndex
  };
}

function workedSource(theory) {
  const {exampleLab,exampleHtml,source,application}=theory;
  const lang=theory.sourceLang||(source?detectSourceLang(source):'');
  let example='';
  if(exampleLab) example=`<details class="worked-source"><summary>Run the worked ${escapeHtml(exampleLab.language)} example</summary>${labMarkup(exampleLab)}</details>`;
  else if(exampleHtml) example=`<details class="worked-source"><summary>Edit and run the browser example</summary>${editor()}</details>`;
  else if(lang==='tsx'&&source) example=`<details class="worked-source"><summary>Edit and run the React example</summary>${typedPlaygroundMarkup(source.text,true)}</details>`;
  else if(lang==='ts'&&source) example=`<details class="worked-source"><summary>Edit and run the TypeScript example</summary>${typedPlaygroundMarkup(source.text,false)}</details>`;
  else if(['angular','vue','svelte','solid','lit','framework'].includes(lang)&&source&&typeof frameworkLabMarkup==='function') example=`<details class="worked-source"><summary>Run the worked ${escapeHtml(lang)} example</summary>${frameworkLabMarkup({framework:lang,language:lang,starter:source.text,task:'Edit and run this worked example inside the simulated micro-runtime.'})}</details>`;
  else if(lang==='json'&&source&&isTsconfigJson(source.text)) example=`<details class="worked-source"><summary>Inspect tsconfig.json compiler flags</summary>${tsconfigCheckerMarkup(source.text)}</details>`;
  else if(lang==='sql'&&source) example=`<details class="worked-source"><summary>Run the worked SQLite example</summary>${sqlPlaygroundMarkup(source.text)}</details>`;
  else if(lang==='node'&&source&&typeof nodeLabMarkup==='function') example=`<details class="worked-source"><summary>Run the worked Node.js example</summary>${nodeLabMarkup({language:'Node.js',title:'Worked Node.js example',task:'Edit and run this worked example inside the simulated Node.js sandbox.',starter:source.text,solution:source.text,cases:[],httpInteractive:/express|createServer/.test(source.text)})}</details>`;
  else if(lang==='html'&&source) example=`<details class="worked-source"><summary>Edit and run the browser example</summary>${editor()}</details>`;
  else if(lang==='js'&&source) example=`<details class="worked-source"><summary>Edit and run the JavaScript example</summary>${jsPlaygroundMarkup(source.text)}</details>`;
  else if(source) example=`<details class="worked-source"><summary>Read the worked code</summary>${roadmapMaterials([source])}</details>`;
  if(application) example+=`<details class="worked-source"><summary>${escapeHtml(application.question)}</summary>${roadmapParagraphs(application.answer)}</details>`;
  return example;
}

function storyTableMarkup(table, other) {
  const seen=new Set((other?.rows||[]).map(row=>JSON.stringify(row)));
  const cell=value=>value===null?'<td class="is-null">NULL</td>':`<td>${escapeHtml(String(value))}</td>`;
  return `<table class="flow-table"><caption>${escapeHtml(table.name)}</caption><thead><tr>${table.columns.map(name=>`<th scope="col">${escapeHtml(name)}</th>`).join('')}</tr></thead>
    <tbody>${table.rows.map(row=>`<tr${other&&!seen.has(JSON.stringify(row))?' class="differs"':''}>${row.map(cell).join('')}</tr>`).join('')}</tbody></table>`;
}

function storyFigureMarkup(story, lane, phase) {
  const value=story.values?.[lane]?.[phase]?.[0];
  if(!story.figure||value===undefined)return '';
  if(story.figure==='grid')return `<div class="flow-cards" style="--columns:${lane===0?3:2}">${Array.from({length:value},(_,n)=>`<span>Card ${n+1}</span>`).join('')}</div>`;
  return `<b class="flow-value">${story.figure==='seats'?'On screen':'Pending count'}: ${value}</b>`;
}

// The walkthrough is a diagram: one column per stage, one row per case.
// While both cases are still identical they share one box, so the fork marks where they part.
function workedExampleMarkup(story) {
  const count=story.phases.length,last=count-1;
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const cellMarkup=(lane,phase,shared)=>{
    const tables=story.tables?.[lane]?.[phase]||[],others=shared?[]:story.tables?.[1-lane]?.[phase]||[];
    const name=shared?'Both cases':story.labels?.[lane]||(lane?'Second case':'First case');
    return `<div class="flow-cell${shared?' is-shared':''}${phase===last?' is-result':''}" data-cell-phase="${phase}" style="--p:${phase+1};--l:${lane+1}"><p><span class="visually-hidden">${escapeHtml(name)}: </span>${escapeHtml(story.lanes[lane][phase])}</p>${
      tables.length?`<div class="flow-tables">${tables.map((table,i)=>storyTableMarkup(table,others[i])).join('')}</div>`:''}${storyFigureMarkup(story,lane,phase)}</div>`;
  };
  return `<section class="worked-demo" aria-labelledby="worked-title"><header><h3 id="worked-title">${escapeHtml(story.title)}</h3><button type="button" class="secondary" data-work-play>Play walkthrough</button></header>
    <div class="worked-flow${story.labels?' has-labels':''}" style="--count:${count}">${(story.labels||[]).map((label,i)=>`<strong class="flow-label" aria-hidden="true" style="--l:${i+1}">${escapeHtml(label)}</strong>`).join('')}${
      story.phases.map((phase,p)=>{
        const shared=story.lanes[0][p]===story.lanes[1][p]&&same(story.tables?.[0]?.[p],story.tables?.[1]?.[p])&&storyFigureMarkup(story,0,p)===storyFigureMarkup(story,1,p);
        return `<button type="button" class="flow-phase" data-phase-index="${p}" style="--p:${p+1}">${p+1}. ${escapeHtml(phase)}</button>${shared?cellMarkup(0,p,true):cellMarkup(0,p)+cellMarkup(1,p)}`;
      }).join('')}</div>
    <p class="worked-caption" aria-live="polite"></p></section>`;
}

function bindWorkedExample(story, options={}) {
  const signal=options?.signal??(typeof currentRouteSignal==='function'?currentRouteSignal():undefined);
  if(signal?.aborted)return;
  const panel=document.querySelector('.worked-demo');
  const phases=[...panel.querySelectorAll('[data-phase-index]')],cells=[...panel.querySelectorAll('[data-cell-phase]')];
  const caption=panel.querySelector('.worked-caption'),play=panel.querySelector('[data-work-play]');
  const last=phases.length-1;
  let phase=0,timer=null;
  function stop(){clearTimeout(timer);timer=null;}
  function draw(){
    const playing=timer!==null;
    phases.forEach((node,i)=>node.setAttribute('aria-current',i===phase?'step':'false'));
    cells.forEach(cell=>{
      const own=Number(cell.dataset.cellPhase);
      cell.classList.toggle('is-current',own===phase);
      cell.classList.toggle('is-ahead',playing&&own>phase);
    });
    caption.textContent=story.notes?.[phase] || '';
    play.textContent=playing?'Pause':phase===last?'Play again':'Play walkthrough';
  }
  function advance(){
    if(signal?.aborted){stop();return;}
    const note=story.notes?.[phase];
    timer=setTimeout(()=>{
      if(signal?.aborted){stop();return;}
      phase++;
      if(phase<last)advance();else stop();
      draw();
    },note?Math.max(3500,note.split(/\s+/).length*290):1600);
  }
  phases.forEach((button,i)=>button.onclick=()=>{stop();phase=i;draw();});
  play.onclick=()=>{if(timer!==null)stop();else{if(phase===last)phase=0;advance();}draw();};
  document.addEventListener('visibilitychange',()=>{if(!signal?.aborted&&document.hidden){stop();draw();}},signal?{signal}:undefined);
  window.addEventListener('pagehide',stop,signal?{once:true,signal}:{once:true});
  signal?.addEventListener('abort',stop,{once:true});
  draw();
}
