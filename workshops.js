// Project briefs, runnable starting points and worked solutions extend the course outlines.
function workshop(slug, title, introduction, code, task, expected, solution, reasoning, live = false, checks = null) {
  const unit = { title, introduction, code, task, expected, solution, reasoning, live, checks, workshop: true };
  lessons[slug].push(unit);
}

const guides = {
  'modern-web-development': ['HTML, CSS, JavaScript and progressive web apps','Developers who have written small programs and want to build for the browser.','Build a searchable course finder that works with a keyboard, adapts to a narrow screen and reports empty results.','Browser and DevTools','https://developer.mozilla.org/en-US/docs/Learn_web_development'],
  typescript: ['From uncertain input to reliable types','JavaScript developers familiar with objects, arrays and functions.','Build a typed course lookup that distinguishes success, missing data and invalid input.','TypeScript Playground','https://www.typescriptlang.org/play'],
  react: ['Components, state and Next.js routes','Developers familiar with JavaScript functions and HTML.','Build a searchable course list, then split a Next.js page into server and client responsibilities.','React learning guide','https://react.dev/learn'],
  'react-advanced':['Identity, update queues and rendering cost','React developers comfortable with hooks and component state.','Keep editable rows stable during sorting, batch updates correctly and investigate a slow list.','React reference','https://react.dev/reference/react'],
  angular:['Components and reactive data with signals','Developers who can read TypeScript and HTML templates.','Build a booking widget with computed pricing, typed input and an empty state.','Angular Playground','https://angular.dev/playground'],
  vue:['Reactive views, shared state and navigation','Developers familiar with JavaScript objects and HTML forms.','Build a saved-course library and navigate between course detail views.','Vue Playground','https://play.vuejs.org/'],
  svelte:['Reactive components and SvelteKit pages','Developers familiar with HTML and modern JavaScript.','Build a seat calculator, edit its inputs and load course data in a SvelteKit page.','Svelte Playground','https://svelte.dev/playground'],
  nodejs:['Files, streams and HTTP responses','JavaScript developers comfortable with promises and arrays.','Process course records from disk and expose a small read-only JSON service.','Node.js learning guide','https://nodejs.org/en/learn'],
  'postgresql-for-developers':['Relational reports, constraints and transactions','Developers familiar with tables and basic SELECT statements.','Produce an enrollment report, prevent duplicate bookings and roll back a failed change.','PostgreSQL tutorial','https://www.postgresql.org/docs/current/tutorial.html'],
  'angular-advanced':['Dependency tracking and state ownership','Angular developers who have built a component with signals.','Diagnose a stale reactive view and expose an immutable update interface.','Angular signals guide','https://angular.dev/guide/signals'],
  solidjs:['Signals, memoization and list rendering','JavaScript developers familiar with JSX.','Build a case-insensitive course filter with a count and an empty state.','Solid Playground','https://playground.solidjs.com/'],
  lit:['Reactive properties and custom-element contracts','Developers comfortable with DOM events and JavaScript classes.','Build a seat-count element that accepts attributes and communicates changes to its host.','Lit Playground','https://lit.dev/playground/'],
  'web-frameworks-seminar':['A practical comparison of four UI models','Developers evaluating a framework for their next interface.','Implement one interaction against a shared specification, then record a decision supported by evidence.','Framework comparison','https://component-party.dev/']
};

const web = 'modern-web-development';
// Use deterministic HTTP response fixtures so the async lesson also works offline.
lessons[web][2].lab = 'html';
lessons[web][2].code = `<label>Server response
  <select><option>Two courses</option><option>Empty list</option><option>404</option></select>
</label>
<button>Load courses</button> <output aria-live="polite"></output>
<script>
async function requestCourses(scenario) {
  await new Promise(resolve => setTimeout(resolve, 300));
  if (scenario === "404") return new Response("Missing", { status: 404 });
  return Response.json(scenario === "Empty list" ? [] : ["HTML", "CSS"]);
}
async function countCourses(scenario) {
  const response = await requestCourses(scenario);
  if (!response.ok) throw new Error("Course list unavailable");
  const courses = await response.json();
  return courses.length;
}
document.querySelector("button").onclick = async function () {
  const result = document.querySelector("output");
  this.disabled = true;
  result.textContent = "Loading…";
  try {
    result.textContent = (await countCourses(document.querySelector("select").value)) + " courses";
  } catch (error) {
    result.textContent = error.message;
  } finally {
    this.disabled = false;
  }
};
</script>`;
lessons[web][2].explanation = 'Select each response and click Load courses. The fixture returns real Response objects after a short delay, so you can see loading, success, empty and error states offline. Delete the response.ok check, run the preview again and choose 404. The JSON parser now receives “Missing” instead of JSON. Restore the check to report the HTTP error at the point where it occurs.';
const exampleRepos = {
  react:'react-examples','react-advanced':'react-examples',angular:'angular-examples',
  'angular-advanced':'angular-examples',vue:'vue-examples',svelte:'svelte-examples'
};
workshop('nodejs','Process records one line at a time',
  'A newline-delimited JSON file can be processed without holding the entire file in memory. Iterate over lines, decode each record and accumulate a count.',
  'import { createReadStream } from "node:fs";\nimport { createInterface } from "node:readline";\nconst lines = createInterface({ input: createReadStream("courses.ndjson"), crlfDelay: Infinity });',
  'Create courses.ndjson with one {"days":3} record and one {"days":5} record on separate lines. Add a blank line. Sum the days while skipping blank lines.',
  'The program prints 8 and does not try to parse the blank line.',
  'let days = 0;\nfor await (const line of lines) {\n  if (!line.trim()) continue;\n  days += JSON.parse(line).days;\n}\nconsole.log(days);',
  'Async iteration receives records as they become available. The accumulator grows by a number per line instead of retaining the full file.');
workshop('nodejs','Return distinct HTTP results',
  'A successful empty list and an unknown route have different meanings to an HTTP client. Give a small service an explicit status and media type for each.',
  'import { createServer } from "node:http";\nconst server = createServer((req, res) => {\n  // Handle GET /courses and unknown paths.\n});\nserver.listen(3000, "127.0.0.1");',
  'Return an empty JSON array at GET /courses. Return a JSON error object with status 404 for a different path. Inspect both responses in the Network panel.',
  'The first request returns 200 and []. The second returns 404 and a readable message. Both declare application/json.',
  'const found = req.method === "GET" && req.url === "/courses";\nres.writeHead(found ? 200 : 404, { "Content-Type": "application/json" });\nres.end(JSON.stringify(found ? [] : { error: "Route unavailable" }));',
  'A status describes the request outcome independently of the number of records. A consistent JSON representation lets clients decode either response.');
workshop('postgresql-for-developers','Prevent duplicate enrollments',
  'A learner can attend many courses, and each course can have many learners. Encode the uniqueness of a pair in the database itself.',
  'CREATE TEMP TABLE booking (learner_id integer, course_id integer);\nINSERT INTO booking VALUES (7, 3);',
  'Add a composite primary key on the two columns. Try adding (7,3) again, then add (7,4). Query the final rows.',
  'The duplicate pair is rejected. The same learner can still book a different course.',
  'ALTER TABLE booking ADD PRIMARY KEY (learner_id, course_id);\nINSERT INTO booking VALUES (7,3) ON CONFLICT DO NOTHING;\nINSERT INTO booking VALUES (7,4);\nSELECT * FROM booking ORDER BY course_id;',
  'The key applies to the pair. ON CONFLICT DO NOTHING makes a repeated insert harmless when ignoring duplicates is the intended behavior.');
workshop('postgresql-for-developers','Roll back a seat transfer',
  'A transfer involves two updates that belong together. Explore transaction visibility using a temporary table and inspect its contents before and after rolling back.',
  'CREATE TEMP TABLE seats (course text PRIMARY KEY, available int CHECK (available >= 0));\nINSERT INTO seats VALUES (\'CSS\', 3), (\'SQL\', 1);',
  'Begin a transaction, subtract a seat from CSS and add it to SQL. Inspect the rows, roll back, then inspect them again. Repeat with COMMIT.',
  'Inside the transaction the values are 2 and 2. Rolling back restores 3 and 1. Committing the repeated transfer keeps 2 and 2.',
  'BEGIN;\nUPDATE seats SET available = available - 1 WHERE course = \'CSS\';\nUPDATE seats SET available = available + 1 WHERE course = \'SQL\';\nSELECT * FROM seats ORDER BY course;\nROLLBACK;\nSELECT * FROM seats ORDER BY course;',
  'The current transaction sees its own changes. Rolling back removes the whole transfer. A production transfer also needs to check that both target rows exist.');
workshop('angular-advanced','Diagnose a stale array update',
  'A computed count depends on a signal that holds an array. Mutating the array outside a signal update can leave the cached count stale.',
  'const ids = signal(["css"]);\nconst count = computed(() => ids().length);\nconsole.log(count());\nids().push("sql");\nconsole.log(count());',
  'Predict both reads. Replace the mutation with an immutable signal update. Run both versions from fresh state.',
  'The cached count remains 1 after the push. Updating the signal with a new array produces 2.',
  'ids.update(current => [...current, "sql"]);',
  'A push changes the object’s contents without writing to the signal. A new array reference through update notifies the reactive graph.');
workshop('angular-advanced','Choose who can write shared state',
  'A library service owns the list of saved slugs. Let readers observe it while concentrating deduplication in one command.',
  'private readonly selected = signal<readonly string[]>([]);\nreadonly saved = this.selected.asReadonly();',
  'Implement save(slug). Call it twice with css and once with vue, then read saved(). Try calling saved.set from a consumer in TypeScript.',
  'The result contains css and vue once each. Consumers see a read-only signal interface.',
  'save(slug: string) {\n  this.selected.update(ids => ids.includes(slug) ? ids : [...ids, slug]);\n}',
  'asReadonly hides the setter. The readonly array type and immutable update also discourage mutation of the array itself. A read-only signal does not deep-freeze its contents.');
workshop('solidjs','Keep a conditional empty state reactive',
  'In Solid a component function sets up its reactive graph. Keep the conditional in JSX where signal reads are tracked.',
  'const [query, setQuery] = createSignal("");\nconst titles = ["CSS", "Solid"];\nconst matches = createMemo(() => titles.filter(t => t.toLowerCase().includes(query().toLowerCase())));',
  'In a component, bind a text input with onInput. Use Show for the empty state and For for the matching rows. Test a query with no matches and then clear it.',
  'A missing query displays a message. Clearing it restores both rows.',
  'return <><input aria-label="Search" onInput={e => setQuery(e.currentTarget.value)} />\n  <Show when={matches().length} fallback={<p>No matches</p>}>\n    <ul><For each={matches()}>{t => <li>{t}</li>}</For></ul>\n  </Show></>;',
  'Import Show and For from solid-js. Both control-flow components track the inputs supplied to them, so later edits can change the rendered branch.');
workshop('solidjs','Find a lost reactive read',
  'A signal accessor only establishes a dependency when a tracking context actually calls it. Moving the read outside the memo can freeze a calculation.',
  'const [seats, setSeats] = createSignal(2);\nconst snapshot = seats();\nconst total = createMemo(() => snapshot * 30);\nsetSeats(4);',
  'Inspect total(). Move the signal read into the memo and compare. Add a second signal for price and change it without changing seats.',
  'The original total stays at 60. The repaired total becomes 120. A reactive price change also updates it.',
  'const [price, setPrice] = createSignal(30);\nconst total = createMemo(() => seats() * price());',
  'The memo tracks accessors called while evaluating its callback. A primitive snapshot has no live link to the signal.');
workshop('lit','Observe a custom element’s event',
  'An element should be able to notify its host of a selection without knowing how the host stores it. Send the new value as event detail.',
  '// Inside a LitElement method invoked by a button:\nthis.seats += 1;\n// Tell listeners the new count.',
  'Dispatch a seat-change event from the custom element. Listen on a containing section. Click twice from a starting value of 1 and inspect event.detail.',
  'The section receives counts 2 and 3. It does not have to inspect the component’s internal button.',
  'this.dispatchEvent(new CustomEvent("seat-change", {\n  detail: { seats: this.seats }, bubbles: true, composed: true\n}));\n// Host: section.addEventListener("seat-change", e => console.log(e.detail.seats));',
  'Bubbling allows an ancestor to listen. The composed flag allows the event to cross a containing shadow boundary. Dispatching on the custom element keeps its public contract stable.');
workshop('lit','Expose a styling contract',
  'A shadow root isolates a component’s internal selectors. Offer a controlled theme input through an inherited CSS custom property.',
  'static styles = css\x60button { background: purple; color: white; }\x60;',
  'Import css from lit. Use a custom property with a fallback for the button background. Set that property on only the second of two seat-count elements.',
  'The first instance keeps its default color and the second receives the host’s color.',
  'static styles = css\x60button { background: var(--seat-accent, purple); color: white; }\x60;\n// Host markup:\n<seat-count></seat-count>\n<seat-count style="--seat-accent: teal"></seat-count>',
  'The internal rule consumes an inherited value. The host can customize the appearance without depending on the internal markup.');
workshop('web-frameworks-seminar','Compare form binding across frameworks',
  'Use one requirement to compare Angular and Vue. A field edits a course title and its value appears immediately in a preview. Examine both the read path and the write path.',
  '<!-- Angular template inside a component with title = signal("") -->\n<input #field [value]="title()" (input)="title.set(field.value)">\n<p>{{ title() }}</p>',
  'Write the same behavior in Vue with a ref and v-model. Try clearing the field in both versions. Identify the state owner, the DOM event and the value shown after each edit.',
  'Both show the current title on each keystroke. Angular shows the update explicitly here, while Vue’s directive expresses the paired binding.',
  '<script setup>\nimport { ref } from "vue";\nconst title = ref("");\n</script>\n<label>Title <input v-model="title"></label>\n<p>{{ title }}</p>',
  'On text inputs v-model coordinates the input value and edits. Compare behavior, accessibility and team readability when reviewing the two versions.');
workshop('web-frameworks-seminar','Run a framework decision exercise',
  'A team needs editable course rows, stable state after sorting, and a predictable empty state. Define acceptance checks before judging the implementations.',
  'Fixture: [{ id: 7, title: "Vue" }, { id: 3, title: "Angular" }]\nAction: type a note in the Vue row, then sort by title.',
  'Implement the same fixture in two candidate frameworks. Sort, clear both records, then restore them. Record outcomes and use a framework profiler or browser Performance recording for one measured interaction.',
  'The note follows Vue after sorting. Empty results have a visible message. A decision record names the tested versions, workload and one limitation of the comparison.',
  'Decision record\n1. Record the fixture and tested frameworks.\n2. Check note identity and empty state.\n3. Capture the same sort interaction in both builds.\n4. Record actual observations and team implementation effort.\n5. State one requirement the experiment did not test.',
  'A faster single sort cannot establish which framework is better for routing, accessibility or long-term maintenance. Keep the conclusion tied to your evidence.');
workshop('typescript','Preserve types through a lookup',
  'A shared helper should retain the exact record type supplied by its caller. Constrain its input to records with IDs while leaving their other fields intact.',
  'function byId(items: { id: string }[], id: string) {\n  return items.find(item => item.id === id);\n}\nconst found = byId([{ id: "css", title: "Grid" }], "css");',
  'In the TypeScript Playground with strict mode and ES2015 or later, give the function a type parameter. Read found?.title and test a missing ID. Try an array of records without IDs.',
  'Existing records retain their title type. A missing lookup can return undefined. Records without string IDs are rejected.',
  'function byId<T extends { id: string }>(items: T[], id: string): T | undefined {\n  return items.find(item => item.id === id);\n}',
  'The constraint lets the implementation compare IDs. Returning T preserves the caller’s additional fields. The union with undefined describes the empty lookup.');
workshop('typescript','Validate data at a boundary',
  'A TypeScript annotation cannot verify JSON arriving at runtime. Treat the parsed value as unknown until an explicit check proves its shape.',
  'type Course = { title: string };\nfunction isCourse(value: unknown): value is Course {\n  return false;\n}',
  'Implement the guard. Test null, an empty object, a numeric title and a valid string title. After a successful call, use value.title.toUpperCase().',
  'Only an object with a string title passes. Null is handled without a property access error.',
  'function isCourse(value: unknown): value is Course {\n  return typeof value === "object" && value !== null\n    && "title" in value && typeof value.title === "string";\n}',
  'The checks narrow from unknown to an object that contains title and finally to a string-valued title. A type assertion alone would skip each runtime check.');
workshop('react','Derive a filtered list during render',
  'A search box owns the query. The matching courses can be derived from the query and the existing collection on every render.',
  'const courses = ["React", "TypeScript", "CSS"];\n// Inside CourseSearch:\nconst [query, setQuery] = useState("");\nconst visible = courses;',
  'Create a CourseSearch component with a labeled input and the matching titles. Clear it to restore all items. Keep a single state variable.',
  '“script” shows TypeScript. Blank input shows three items. Filtering does not require an effect.',
  'function CourseSearch() {\n  const [query, setQuery] = useState("");\n  const visible = courses.filter(t => t.toLowerCase().includes(query.toLowerCase()));\n  return <><label>Search <input value={query} onChange={e => setQuery(e.target.value)} /></label>\n    <ul>{visible.map(t => <li key={t}>{t}</li>)}</ul></>;\n}',
  'Render output is a function of the current query. Storing a second copy of visible would create another value to synchronize.');
workshop('react','Split a Next.js page at its interactive boundary',
  'A course detail route can render its description on the server. The bookmark control needs client-side state. Move just that control into a client component.',
  '// app/course/page.jsx\nexport default function Page() {\n  return <main><h1>React</h1></main>;\n}',
  'In a Next.js App Router project, create SaveButton.jsx beside page.jsx. Give it toggle state and aria-pressed. Import it into the page and add it below the heading.',
  'The page displays the course heading. The bookmark toggles between Save and Saved and exposes its current state.',
  '// SaveButton.jsx\n"use client";\nimport { useState } from "react";\nexport default function SaveButton() {\n  const [saved, setSaved] = useState(false);\n  return <button aria-pressed={saved} onClick={() => setSaved(s => !s)}>{saved ? "Saved" : "Save"}</button>;\n}\n// In page.jsx: import SaveButton from "./SaveButton";\n// Place <SaveButton /> below the heading.',
  'The client boundary follows the component dependency graph. The surrounding page can remain a server component. Refreshing resets this local state unless persistence is added.');
workshop('react-advanced','Compose queued state changes',
  'A handler reads the state snapshot for its render. Two assignments based on the same snapshot can replace each other.',
  'const [count, setCount] = useState(0);\nfunction addTwo() {\n  setCount(count + 1);\n  setCount(count + 1);\n}',
  'Connect addTwo to a button. Predict the result of the first click, then replace the updates so each consumes the preceding pending value.',
  'The original handler shows 1 after one click. The revised handler shows 2 and then 4 after a second click.',
  'function addTwo() {\n  setCount(n => n + 1);\n  setCount(n => n + 1);\n}',
  'Updater functions are applied in queue order. The second receives the result of the first even though both updates were requested during one event.');
workshop('react-advanced','Profile a list before memoizing it',
  'A page with a theme toggle and a large filtered list is slow. Determine whether changing the theme needlessly recalculates the filter.',
  'const visible = expensiveFilter(rows, query);\nreturn <section className={theme}><Rows items={visible} /></section>;',
  'Record a theme toggle and a query change with React DevTools Profiler. Memoize the calculation, keeping rows stable across theme changes. Repeat the recording and compare update durations.',
  'A theme-only update can reuse the filtered array. Changing query still recomputes it. Timing gains depend on the workload.',
  'const visible = useMemo(() => expensiveFilter(rows, query), [rows, query]);',
  'The dependency list describes the inputs to the calculation. Creating rows anew on every render defeats reuse. Profile the list component separately if rendering still dominates.');
workshop('angular','Bind a number input to a booking',
  'Keep a numeric seat count in the component and validate the DOM value before changing that signal.',
  'readonly seats = signal(1);\n// In the template:\n// <input #field type="number" min="1" (input)="update(field.valueAsNumber)">',
  'Implement update(value). Accept positive whole numbers only. Bind a paragraph to seats(). Test 3, zero, an empty field, and 2.5.',
  'Entering 3 updates the paragraph. The remaining invalid values leave the last accepted count at 3.',
  'update(value: number) {\n  if (Number.isInteger(value) && value >= 1) this.seats.set(value);\n}\n// Template: <p>Reserved seats: {{ seats() }}</p>',
  'valueAsNumber returns NaN for an empty input. Number.isInteger rejects NaN and fractions. The HTML minimum and the state validation serve different parts of the interaction.');
workshop('angular','Render results and an empty state',
  'Use a stable tracking key in a control-flow block. Give an empty result a visible message so a blank screen has a clear meaning.',
  'readonly courses = signal([{ id: 1, title: "Angular" }, { id: 2, title: "CSS" }]);\nreadonly query = signal("");',
  'Create a computed visible list using a case-insensitive filter. Render it with @for and add @empty. Set query to “css” and then “none”.',
  'CSS appears for the first value. The second value produces a helpful empty message.',
  'readonly visible = computed(() => this.courses().filter(c =>\n  c.title.toLowerCase().includes(this.query().toLowerCase())));\n// In the component template:\n@for (course of visible(); track course.id) {\n  <p>{{ course.title }}</p>\n} @empty { <p>No matching courses.</p> }',
  'The computed list tracks both inputs. A stable course ID lets Angular associate DOM rows with records as membership changes.');
workshop('vue','Edit a filter with v-model',
  'Keep the search text in a ref and express the matching list as a computed value. Vue tracks the reads inside the getter.',
  'const query = ref("");\nconst titles = ["Vue", "Pinia", "Router"];',
  'In a Vue single-file component, import ref and computed. Bind a labeled input with v-model and render each matching title with v-for.',
  '“IN” finds Pinia, clearing the field restores all three titles, and the original array stays in order.',
  'const visible = computed(() => titles.filter(t => t.toLowerCase().includes(query.value.toLowerCase())));\n// In the template:\n<label>Search <input v-model="query"></label>\n<ul><li v-for="title in visible" :key="title">{{ title }}</li></ul>',
  'In script, .value reads the ref. Vue templates unwrap top-level refs. Filtering produces a derived array without mutating the source.');
workshop('vue','Handle navigation between detail records',
  'Vue Router can reuse one component when only a route parameter changes. Derive the selected course from the current route so navigation updates the view.',
  'const courses = [{ id: "vue", title: "Vue" }, { id: "css", title: "CSS" }];\nconst route = useRoute();',
  'In a project with Vue Router, map /courses/:id to a detail component. Compute its selected record. Navigate from /courses/vue to /courses/css, then try an unknown ID.',
  'The heading switches from Vue to CSS without a reload. An unknown ID displays a fallback.',
  'const selected = computed(() => courses.find(c => c.id === route.params.id));\n// Template:\n<h1>{{ selected?.title ?? "Course unavailable" }}</h1>',
  'The computed getter reads the reactive route parameter. A one-time lookup during setup would keep showing the original record.');
workshop('svelte','Bind a numeric input',
  'A Svelte numeric binding converts the input into a number and can produce undefined when the field is cleared. Decide what an empty field means before calculating.',
  '<script>\n  let seats = $state(1);\n  let price = $state(25);\n</script>\n<label>Seats <input type="number" min="0" bind:value={seats}></label>',
  'Add a derived total that treats a cleared field as zero. Display the total in the template. Test 3 and an empty input.',
  'Three seats display 75. Clearing the field displays zero.',
  'let total = $derived((seats ?? 0) * price);\n// Below the input:\n<p>Total: {total}</p>',
  'The nullish fallback handles the unfilled number before multiplication. The derived value also tracks changes to price.');
workshop('svelte','Load a record from a SvelteKit route',
  'Move the lookup for a course page into its route loader. Give the route a clear failure for a missing record.',
  '// src/routes/courses/[slug]/+page.js\nconst catalog = { css: { title: "CSS Grid" } };',
  'Implement load using params.slug. Return a course for css and a 404 for other values. Read the returned data inside +page.svelte.',
  '/courses/css renders CSS Grid. An unknown slug reaches the error page.',
  'import { error } from "@sveltejs/kit";\nexport function load({ params }) {\n  if (!Object.hasOwn(catalog, params.slug)) error(404, "Course unavailable");\n  return { course: catalog[params.slug] };\n}\n// +page.svelte\n<script>let { data } = $props();</script>\n<h1>{data.course.title}</h1>',
  'Routing supplies params, the loader validates the record, and the page consumes the result. Object.hasOwn restricts the lookup to actual catalog entries.');
workshop(web,'Listen to a form without reloading the page',
  'A form’s submit event covers both clicking its submit button and pressing Enter in its input. Build an interaction that supports both and keeps the result on screen.',
  '<form><label>Course <input name="q" required></label> <button>Find</button></form>\n<p role="status"></p>\n<script>\nconst form = document.querySelector("form");\nform.addEventListener("submit", event => {\n  event.preventDefault();\n  const query = new FormData(form).get("q");\n  // Display the trimmed query in the status paragraph.\n});\n</script>',
  'Show the trimmed query in the status paragraph. Try “  CSS  ” with the button, then “Grid” with Enter. Submit an empty field to observe native validation.',
  'The status reads CSS and then Grid. An empty field shows the browser’s required-field prompt.',
  'document.querySelector("[role=status]").textContent = query.trim();',
  'Handle submit on the form so keyboard and pointer users follow one path. preventDefault keeps the previous document alive. textContent displays the query as ordinary text.',true,{
    label:'Check form submit',
    checks:[
      {name:'Submit prevents reload and displays query',action:'submit',selector:'form',fields:{'input[name="q"]':'  CSS  '},prevented:true,target:'[role="status"]',textIncludes:'CSS'},
      {name:'Displayed query is trimmed',selector:'[role="status"]',exactText:'CSS'},
      {name:'Second submission updates status to Grid',action:'submit',selector:'form',fields:{'input[name="q"]':'Grid'},prevented:true,target:'[role="status"]',exactText:'Grid'}
    ]
  });
workshop(web,'Make search match every word',
  'A useful filter should accept “web css” as well as “css web”. Normalize the input once, split it into words, then test each title against every word.',
  '<label>Filter <input value="css web"></label>\n<ul></ul>\n<script>\nconst titles = ["CSS for the Web", "Web APIs", "CSS Grid"];\nconst field = document.querySelector("input");\nfunction render() {\n  const words = field.value.toLowerCase().trim().split(/\\s+/).filter(Boolean);\n  const hits = titles.filter(title => true); // Replace the predicate.\n  document.querySelector("ul").replaceChildren(...hits.map(title => {\n    const li = document.createElement("li"); li.textContent = title; return li;\n  }));\n}\nfield.oninput = render; render();\n</script>',
  'Replace the always-true predicate. Test reversed terms, uppercase text, extra spaces, and an empty search.',
  '“ WEB   css ” matches only CSS for the Web. Clearing the input restores all three titles.',
  'const hits = titles.filter(title =>\n  words.every(word => title.toLowerCase().includes(word))\n);',
  'every applies an AND across words. It also returns true for an empty list of words, which naturally restores the full catalog.',true,{
    label:'Check word filter',
    checks:[
      {name:'" WEB   css " matches 1 title',action:'input',actionSelector:'input',value:' WEB   css ',selector:'ul li',count:1},
      {name:'Matching title is CSS for the Web',selector:'ul li',textIncludes:'CSS for the Web'},
      {name:'Blank input restores all 3 titles',action:'input',actionSelector:'input',value:'',selector:'ul li',count:3}
    ]
  });
workshop(web,'Make result changes accessible',
  'Someone using a screen reader can keep typing in a search box while the list changes below. Give the result count a persistent status region and update its contents without moving focus.',
  '<label>Search courses <input type="search"></label>\n<p id="count"></p>\n<ul id="list"></ul>\n<script>\nconst field = document.querySelector("input");\nfunction search() {\n  const hits = ["HTML", "CSS", "JavaScript"].filter(t => t.toLowerCase().includes(field.value.toLowerCase()));\n  document.querySelector("#count").textContent = hits.length + " matches";\n  document.querySelector("#list").replaceChildren(...hits.map(t => {\n    const li = document.createElement("li"); li.textContent = t; return li;\n  }));\n}\nfield.oninput = search; search();\n</script>',
  'Give the count a status role before any searches occur. Use Tab to reach the input, type “css”, then “xyz”. Inspect the count in your browser’s accessibility tree.',
  'The input keeps focus. The count changes to 1 and then 0. The accessibility tree exposes the count as a status region.',
  '<p id="count" role="status"></p>',
  'Keeping the region in the document lets assistive technology observe its text changes. Moving focus to the results on every keystroke would interrupt typing.',true,{
    label:'Check accessible status',
    checks:[
      {name:'#count exposes role="status"',selector:'#count',role:'status'},
      {name:'Typing "css" updates count to 1',action:'input',actionSelector:'input',value:'css',selector:'#count',textIncludes:'1'},
      {name:'Typing "xyz" updates count to 0',action:'input',actionSelector:'input',value:'xyz',selector:'#count',textIncludes:'0'}
    ]
  });
workshop(web,'Diagnose a CSS cascade bug',
  'A course title refuses to adopt its accent color. Reproduce the bug and inspect the winning declaration before changing selector order.',
  '<style>\n  .card h2 { color: #555; }\n  .featured { color: #a31383; }\n</style>\n<article class="card"><h2 class="featured">CSS Grid</h2></article>',
  'Use DevTools to identify the crossed-out rule. Make only featured titles inside cards magenta without using !important. Add a second ordinary title to check your fix.',
  'The featured title is magenta. An ordinary h2 in the same card stays gray.',
  '.card .featured { color: #a31383; }',
  'Both original selectors include one class, but the first also includes a type selector. Two classes outweigh a class plus a type within the same cascade origin and layer.',true,{
    label:'Check cascade fix',
    checks:[
      {name:'.featured heading is magenta (#a31383)',selector:'.card h2.featured',style:'color',styleEquals:'#a31383'},
      {name:'Ordinary h2 inside .card stays #555',selector:'.card h2:not(.featured)',style:'color',styleEquals:'#555'}
    ]
  });
workshop(web,'Measure rendering work',
  'Measure a change before optimizing it. Use performance marks around DOM construction, inspect the output and repeat on the same device. This measures JavaScript work through insertion, not the final paint.',
  '<button>Build list</button><output></output><ul></ul>\n<script>\ndocument.querySelector("button").onclick = () => {\n  const list = document.querySelector("ul"); list.replaceChildren();\n  performance.mark("start");\n  for (let i = 0; i < 500; i++) {\n    const item = document.createElement("li"); item.textContent = "Course " + i;\n    list.append(item);\n  }\n  performance.mark("end");\n  const run = performance.measure("list", "start", "end");\n  document.querySelector("output").textContent = run.duration.toFixed(2) + " ms";\n};\n</script>',
  'Collect three timings. Create a document fragment before the loop, append each item to it, and attach the fragment once after the loop. Run it three more times and compare the ranges.',
  'Both implementations create 500 items. Timings vary. A small or inconsistent difference is a valid result.',
  'const batch = document.createDocumentFragment();\n// Inside the loop, replace list.append(item) with:\nbatch.append(item);\n// After the loop, before the end mark:\nlist.append(batch);',
  'A fragment changes the number of live-tree insertions. Use a Performance recording to investigate layout and paint separately before attributing a speedup to either.',true);
workshop(web,'Store a reading preference',
  'A reader should be able to leave and return with the same preferred text size. Store the choice as a string and validate it when you read it back.',
  '<label>Text size <select><option>normal</option><option>large</option></select></label>\n<p>Workshop notes</p>\n<style>html[data-size="large"] { font-size: 125%; }</style>\n<button type="button" id="reload-preview">Reload preview</button>\n<button type="button" id="clear-storage">Clear storage</button>\n<p role="status"></p>\n<script>\nconst __store = new Map();\ntry { window.localStorage.getItem("__probe"); } catch {\n  Object.defineProperty(window, "localStorage", {\n    configurable: true, writable: true,\n    value: {\n      getItem: k => __store.has(String(k)) ? __store.get(String(k)) : null,\n      setItem: (k, v) => __store.set(String(k), String(v)),\n      removeItem: k => __store.delete(String(k)),\n      clear: () => __store.clear()\n    }\n  });\n}\nfunction bootPreference() {\n  const field = document.querySelector("select");\n  function apply(value) {\n    const size = value === "large" ? "large" : "normal";\n    document.documentElement.dataset.size = size;\n    field.value = size;\n    document.querySelector("[role=status]").textContent = "Active: " + size + " · saved: " + (localStorage.getItem("reading-size") ?? "none");\n  }\n  apply("normal"); // Replace with localStorage.getItem("reading-size").\n  field.onchange = () => {\n    apply(field.value);\n    // Save field.value under "reading-size" in localStorage.\n  };\n}\nbootPreference();\ndocument.querySelector("#reload-preview").onclick = () => {\n  delete document.documentElement.dataset.size;\n  document.querySelector("select").value = "normal";\n  bootPreference();\n};\ndocument.querySelector("#clear-storage").onclick = () => {\n  localStorage.removeItem("reading-size");\n  delete document.documentElement.dataset.size;\n  document.querySelector("select").value = "normal";\n  bootPreference();\n};\n</script>',
  'Add the localStorage.getItem and localStorage.setItem calls in bootPreference. Choose large, click Reload preview to verify restoration, then click Clear storage to confirm the default.',
  'Choosing large enlarges the notes and survives Reload preview. Clear storage or an unrecognized value selects normal.',
  'const field = document.querySelector("select");\nfunction apply(value) {\n  const size = value === "large" ? "large" : "normal";\n  document.documentElement.dataset.size = size;\n  field.value = size;\n}\napply(localStorage.getItem("reading-size"));\nfield.onchange = () => { apply(field.value); localStorage.setItem("reading-size", field.value); };',
  'Put the script after the elements. Storage persists strings for an origin. Validating before applying the value also handles a preference left behind by an older version.',true,{
    label:'Check storage reload',
    checks:[
      {name:'Choosing large sets html[data-size="large"]',action:'change',actionSelector:'select',value:'large',selector:'html',attr:'data-size',attrEquals:'large'},
      {name:'Reload preview restores large preference',action:'click',actionSelector:'#reload-preview',selector:'html',attr:'data-size',attrEquals:'large'},
      {name:'Clear storage resets preference to normal',action:'click',actionSelector:'#clear-storage',selector:'html',attr:'data-size',attrEquals:'normal'}
    ]
  });
workshop(web,'Give a video a caption track',
  'Timed captions pair a media timeline with readable cues. A separate WebVTT file can be edited and translated without re-encoding the video.',
  '<div style="background:#18181b;color:#fff;padding:12px;border-radius:8px;max-width:340px;margin-bottom:8px">\n  <div style="font-size:12px;opacity:0.8">Track: English (captions.vtt) · <span id="time-readout">00:00:01.000</span></div>\n  <output id="cue-output" role="status" aria-live="polite" style="display:block;min-height:24px;margin-top:8px;font-weight:600"></output>\n</div>\n<label>Playback time <input type="range" id="scrubber" min="0" max="5" step="0.5" value="1"></label>\n<label><input type="checkbox" id="captions-on" checked> Captions on</label>\n<label for="vtt">WebVTT cues</label>\n<textarea id="vtt" rows="8" style="width:100%;font-family:monospace" spellcheck="false">WEBVTT\n\n00:00:00.000 --> 00:00:02.000\nOpen the course finder.\n\n00:00:02.000 --> 00:00:04.000\nType CSS to narrow the list.</textarea>\n<script>\nfunction parseTime(str) {\n  const parts = str.trim().split(":").map(Number);\n  if (parts.some(Number.isNaN)) return NaN;\n  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];\n  if (parts.length === 2) return parts[0] * 60 + parts[1];\n  return NaN;\n}\nfunction parseVtt(raw) {\n  const text = raw.replace(/\\r\\n?/g, "\\n").trim();\n  if (!/^WEBVTT\\b/.test(text)) return { error: "WebVTT must begin with WEBVTT", cues: [] };\n  const cues = [];\n  for (const block of text.split(/\\n{2,}/).slice(1)) {\n    const lines = block.split("\\n").map(l => l.trim()).filter(Boolean);\n    const idx = lines.findIndex(l => l.includes("-->"));\n    if (idx < 0) continue;\n    const [a, b] = lines[idx].split("-->");\n    const start = parseTime(a), end = parseTime(b.trim().split(/\\s+/)[0]);\n    const body = lines.slice(idx + 1).join(" ");\n    if (Number.isFinite(start) && Number.isFinite(end) && body) cues.push({ start, end, text: body });\n  }\n  return { error: "", cues };\n}\nfunction updateCue() {\n  const t = Number(document.querySelector("#scrubber").value);\n  const sec = String(Math.floor(t)).padStart(2, "0");\n  const ms = String(Math.round((t % 1) * 1000)).padStart(3, "0");\n  document.querySelector("#time-readout").textContent = "00:00:" + sec + "." + ms;\n  const out = document.querySelector("#cue-output");\n  if (!document.querySelector("#captions-on").checked) { out.textContent = "Captions off"; return; }\n  const { error, cues } = parseVtt(document.querySelector("#vtt").value);\n  if (error) { out.textContent = error; return; }\n  const active = cues.find(c => t >= c.start && t < c.end);\n  out.textContent = active ? active.text : "";\n}\ndocument.querySelector("#scrubber").oninput = updateCue;\ndocument.querySelector("#scrubber").onchange = updateCue;\ndocument.querySelector("#captions-on").onchange = updateCue;\ndocument.querySelector("#vtt").oninput = updateCue;\nupdateCue();\n</script>',
  'Scrub the playback slider across 0–5 seconds, toggle Captions on, and edit or add cues in the WebVTT track (keep the WEBVTT header).',
  'During the first four seconds, the two captions appear in order. Turning Captions on off hides the active cue.',
  '<!-- Inside video -->\n<track kind="captions" src="captions.vtt" srclang="en" label="English" default>\n\n<!-- In captions.vtt, begin with WEBVTT (omit this comment): -->\nWEBVTT\n\n00:00:00.000 --> 00:00:02.000\nOpen the course finder.\n\n00:00:02.000 --> 00:00:04.000\nType CSS to narrow the list.',
  'Serve both files from the same local site. The timestamps select when each cue appears. Use captions that accurately describe the spoken words and relevant sounds in your own clip.',true,{
    label:'Check caption cues',
    checks:[
      {name:'VTT starts with WEBVTT',selector:'#vtt',fn:doc=>/^WEBVTT\b/.test(String(doc.querySelector('#vtt')?.value||'').trim())},
      {name:'Cue 1 displays at 1.0s',action:'input',actionSelector:'#scrubber',value:'1',selector:'#cue-output',textIncludes:'Open the course finder.'},
      {name:'Cue 2 displays at 3.0s',action:'input',actionSelector:'#scrubber',value:'3',selector:'#cue-output',textIncludes:'Type CSS'},
      {name:'Captions toggle hides active cue',action:'change',actionSelector:'#captions-on',checked:false,selector:'#cue-output',notIncludes:'Type CSS'}
    ]
  });
workshop(web,'Ship a tested course finder',
  'Bring the earlier lessons together. Build a keyboard-usable filter with a live count, an empty state and a layout that holds up on a phone. Keep the data and filtering logic separate so you can test the behavior without rendering.',
  '<label for="query">Search courses</label> <input id="query" type="search">\n<p role="status"></p><ul></ul>\n<script>\nconst titles = ["Web APIs", "CSS for the Web", "CSS Grid"];\nfunction matches(query) {\n  // Return all titles matching every word.\n  return titles;\n}\nfunction render() {\n  const found = matches(document.querySelector("input").value);\n  document.querySelector("ul").replaceChildren(...found.map(t => {\n    const li = document.createElement("li"); li.textContent = t; return li;\n  }));\n  document.querySelector("[role=status]").textContent = found.length + " courses";\n}\ndocument.querySelector("input").oninput = render; render();\n</script>',
  'Implement matches. Give zero matches a helpful message. Add a responsive grid from lesson two. Test blank input, “WEB css”, “nothing”, and a 320-pixel viewport. Check each result before changing the next piece.',
  'Blank input shows three items. “WEB css” shows CSS for the Web. “nothing” leaves an empty list with a visible message. The page fits at 320 pixels.',
  'function matches(query) {\n  const words = query.trim().toLowerCase().split(/\\s+/).filter(Boolean);\n  return titles.filter(t => words.every(w => t.toLowerCase().includes(w)));\n}\n// Inside render, set the status after calculating found:\n// found.length ? found.length + " courses" : "No courses match your search."\n// CSS: ul { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr)); gap:10px; }',
  'The pure function can be checked with fixed inputs, while keyboard and viewport checks exercise the actual interface. A passing search test alone cannot tell you whether someone can operate the page.',true,true);
