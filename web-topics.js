function choice(challenge, answers, correct, feedback) {
  return {challenge, answers, correct, feedback};
}

// Each pair changes one expression or declaration so the comparison is reproducible.
function comparisonLesson({title, introduction, code, before, after, predict, observe, compare, practice, review}) {
  const modified = code.replace(before, () => after);
  return {
    title, introduction, code, challenge: predict.challenge, lab: 'html',
    task: practice,
    steps: [
      {kind:'Predict', heading:'Predict the first result', body:introduction, code, focus:before, quiz:predict},
      {kind:'Observe', heading:observe[0], body:observe[1], code, focus:before, run:true},
      {kind:'Compare', heading:compare[0], body:compare[1], code:modified, focus:after, run:true},
      {kind:'Practice', heading:'Try it in the editor', body:practice, code:modified, edit:true},
      {kind:'Review', heading:'Check your understanding', body:compare[1], code:modified, focus:after, quiz:review, review:true, run:true}
    ]
  };
}

function addWebTopic({slug,title,symbol,level,subtitle,audience,outcome,reading,online,units}) {
  courses.push({slug,title,symbol,level,ecosystem:'Web',description:outcome,tag:subtitle,
    topics:units.map(unit=>unit.title),index:courses.length,online});
  guides[slug]=[subtitle,audience,outcome,reading[0],reading[1]];
  lessons[slug]=units.map(comparisonLesson);
}

addWebTopic({
  slug:'modern-css',title:'Modern CSS',symbol:'CSS',level:'Intermediate',
  subtitle:'Container queries, cascade layers and design tokens',
  audience:'Developers who can read HTML and write a CSS selector.',
  outcome:'Make a component respond to its container, control which styles win, and change one component’s theme without affecting its neighbors.',
  reading:['MDN CSS reference','https://developer.mozilla.org/en-US/docs/Web/CSS'],online:'modern-css',
  units:[
    {
      title:'Respond to the width of a component',
      introduction:'A course card can appear in a narrow sidebar or a wide list on the same page. A container query lets the card use the width its parent actually gives it.',
      code:`<style>
  .slot { container-type: inline-size; width: 220px; max-width: 100%; }
  .card { display: grid; gap: 8px; padding: 12px; background: #e6f3fa; }
  @container (min-width: 240px) {
    .card { grid-template-columns: 1fr auto; }
  }
</style>
<div class="slot">
  <article class="card"><strong>CSS Grid</strong><span>3 lessons</span></article>
</div>`,
      before:'width: 220px;',after:'width: 260px;',
      predict:choice('In a wide preview, how does the 220px card display its two items?',['Side by side','On separate rows'],1,['The viewport is wide, but the query measures the slot.','Yes. The slot is below the 240px threshold, so each child occupies its own row.']),
      observe:['Inspect the narrow card','The title sits above the lesson count. The slot establishes an inline-size query container. The grid rule inside @container applies only when that slot is wide enough.'],
      compare:['Give the same card more room','The slot now requests 260px. With at least that much space in the preview, the title and count share a row. The viewport and the card markup are unchanged.'],
      practice:'Set the slot width to 239px and run the preview. Try 240px. Then add a second slot with an inline width of 180px. Check that the two cards can use different layouts at the same viewport width.',
      review:choice('Two cards share one viewport. Their slots are 180px and 260px wide. Which uses two columns?',['Both','Only the 260px slot','Only the 180px slot'],1,['Each slot is evaluated independently.','Correct. Only the wider slot satisfies min-width: 240px.','The query sets a minimum width, so 180px is too narrow.'])
    },
    {
      title:'Choose which cascade layer wins',
      introduction:'A detailed component selector can be difficult to override. Give the base and theme rules named layers and set their priority in one place.',
      code:`<style>
  @layer base, theme;
  @layer base  { #notice { color: navy; } }
  @layer theme { .notice { color: darkmagenta; } }
</style>
<p id="notice" class="notice">Enrollment is open.</p>`,
      before:'@layer base, theme;',after:'@layer theme, base;',
      predict:choice('Which color wins for these normal author declarations?',['Navy, because the selector has an ID','Dark magenta, because theme is the later layer'],1,['Layer ordering is resolved before selector specificity here.','Correct. The theme layer wins even with the class selector.']),
      observe:['Read the declared order','The text is dark magenta. Both selectors match, and both rules are normal author declarations. The first line orders the layers from lower to higher priority.'],
      compare:['Reverse the layer order','The text turns navy. Only the order statement changed. The rule blocks still appear in exactly the same positions.'],
      practice:'Add a third layer named overrides to the end of the order statement. Put p { color: green; } inside it. Run the example, then move overrides to the beginning of the order statement and compare.',
      review:choice('If base, theme, overrides are ordered in that sequence, which matching normal rule has the highest layer priority?',['A rule in base','A rule in overrides'],1,['The first named layer has the lowest priority for normal declarations.','Yes. Among these normal layered declarations, the last named layer wins.'])
    },
    {
      title:'Scope a design token to one card',
      introduction:'Use a custom property for a repeated value, then override that property on one branch of the document. Both course cards can share a single style rule.',
      code:`<style>
  :root { --accent: teal; }
  article { color: var(--accent); border-left: 4px solid; padding: 5px 10px; margin: 6px; }
  .featured { font-weight: bold; }
</style>
<article>HTML basics</article>
<article class="featured">CSS workshop</article>`,
      before:'.featured { font-weight: bold; }',after:'.featured { --accent: darkmagenta; font-weight: bold; }',
      predict:choice('Before adding a local token, which card is teal?',['Only the plain card','Both cards'],1,['The bold rule changes font weight only.','Yes. Both cards inherit --accent from the document root.']),
      observe:['Follow the inherited value','Both card titles and borders are teal. The border has no explicit color and follows the computed text color.'],
      compare:['Override one subtree','The featured card defines its own accent, so its title and border change together. The plain card still uses the root value.'],
      practice:'Put a small element inside the featured card. Give it color: var(--accent). Now remove the featured override and run the example again. Observe which ancestor supplies the token in each case.',
      review:choice('Changing the root token to navy while keeping the featured override changes which card?',['Only the plain card','Both cards'],0,['Correct. The featured card still resolves its local token.','The featured declaration supplies a closer value.'])
    }
  ]
});

function outputExample(program) {
  return '<pre><output></output></pre>\n<script>\n'+program.trim()+'\n</script>';
}

addWebTopic({
  slug:'practical-javascript',title:'Practical JavaScript',symbol:'JS',level:'Beginner',
  subtitle:'Defaults, unique collections and concurrent promises',
  audience:'Developers familiar with variables, functions and arrays.',
  outcome:'Choose defaults for missing values, count unique topics, and combine asynchronous results without losing their original order.',
  reading:['MDN JavaScript guide','https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide'],online:'javascript',
  units:[
    {
      title:'Keep zero when choosing a default',
      introduction:'A booking with zero remaining seats is valid. The expression that supplies a fallback must distinguish a missing count from a real zero.',
      code:outputExample(`const bookings = [{ seats: 0 }, {}, { seats: 4 }];
const counts = bookings.map(booking => booking.seats || 10);
document.querySelector("output").textContent = counts.join(", ");`),
      before:'booking.seats || 10',after:'booking.seats ?? 10',
      predict:choice('What appears for the first booking?',['0','10'],1,['Zero is falsy, so the right operand of || is used.','Yes. The original expression treats zero as a reason to use the fallback.']),
      observe:['Trace a falsy value','The output is 10, 10, 4. The first booking has a zero, while the second has no seats property. The original expression produces the same result for both.'],
      compare:['Default only missing counts','The output becomes 0, 10, 4. Nullish coalescing supplies 10 only when the left side is null or undefined.'],
      practice:'Add { seats: null } and { seats: 1 } to the array. Predict all five outputs and run them. Then replace ?? with || and identify exactly which entry changes.',
      review:choice('When seats is null, what does seats ?? 10 produce?',['null','0','10'],2,['A null value triggers the fallback.','There is no conversion to zero here.','Correct. Both null and undefined select the fallback.'])
    },
    {
      title:'Count topics once with a Set',
      introduction:'Learners can enroll in courses tagged with the same topic. Count distinct tags while preserving the order in which the catalog introduces them.',
      code:outputExample(`const tags = ["CSS", "HTML", "css", "CSS"];
const unique = new Set(tags);
document.querySelector("output").textContent =
  [...unique].join(" · ") + " (" + unique.size + ")";`),
      before:'new Set(tags)',after:'new Set(tags.map(tag => tag.toLowerCase()))',
      predict:choice('How many entries does the initial Set contain?',['2','3','4'],1,['CSS and css are different strings in this version.','Yes. Only the second exact occurrence of CSS is removed.','An exact duplicate is kept only once.']),
      observe:['Compare exact strings','The output is CSS · HTML · css (3). A Set keeps the first occurrence of each distinct value in insertion order. It does not normalize text.'],
      compare:['Normalize before collecting','Lowercasing before constructing the Set produces css · html (2). The normalization defines what counts as the same topic.'],
      practice:'Append " CSS " to the array. Observe the new count. Add trim() before toLowerCase(), run it again, and confirm the tag with surrounding spaces joins the existing CSS group.',
      review:choice('How do you merge " HTML " and "html" into one entry?',['Normalize both strings before inserting them','Read size twice after insertion'],0,['Correct. Trim and lowercase each string so both insertions use the same value.','Reading size only reports the current number of entries.'])
    },
    {
      title:'Keep input order with Promise.all',
      introduction:'Two local timers simulate independent course lookups. One completes first, but the order in which you collect results depends on how you assemble them.',
      code:outputExample(`const completed = [];
function lookup(title, delay) {
  return new Promise(resolve => setTimeout(() => {
    completed.push(title);
    resolve(title);
  }, delay));
}
async function show() {
  const pending = [lookup("CSS", 160), lookup("HTML", 10)];
  const results = await Promise.all(pending);
  document.querySelector("output").textContent = completed.join(", ");
}
show();`),
      before:'= completed.join(", ");',after:'= results.join(", ");',
      predict:choice('With the timers scheduled as shown, which title is appended to completed first?',['CSS','HTML'],1,['CSS starts first but has the longer delay.','Yes. The shorter HTML timer resolves first.']),
      observe:['Read completion order','The output is HTML, CSS. Each lookup appends its title when its timer fires. Both lookups were started before the await.'],
      compare:['Read the aggregate result','The output is CSS, HTML. Promise.all preserves the positions of the promises in its input array, even when they settle in a different order.'],
      practice:'Reverse the two entries in pending without changing their delays. Run the example. Print both completed and results on separate lines, and compare their orders.',
      review:choice('If pending is [slow, fast], where will the value from slow appear in the fulfilled results array?',['At index 0','At index 1'],0,['Correct. A fulfilled result keeps its original input index.','Finishing later does not move an item to a later index.'])
    }
  ]
});

addWebTopic({
  slug:'browser-apis',title:'Browser APIs',symbol:'API',level:'Intermediate',
  subtitle:'URL parameters, cancellation and DOM events',
  audience:'Developers comfortable with JavaScript functions and DOM elements.',
  outcome:'Read repeated URL filters, cancel a pending interaction, and let a parent element respond to a child event.',
  reading:['MDN Web APIs','https://developer.mozilla.org/en-US/docs/Web/API'],online:'web-apis',
  units:[
    {
      title:'Read repeated URL filters',
      introduction:'A shared catalog link can carry more than one topic. Read its query string without dropping the second selection.',
      code:outputExample(`const url = new URL("https://example.org/courses?topic=css&topic=html");
const values = url.searchParams.get("topic");
document.querySelector("output").textContent = JSON.stringify(values);`),
      before:'searchParams.get("topic")',after:'searchParams.getAll("topic")',
      predict:choice('What does get("topic") return for this link?',['"css"','"html"','["css","html"]'],0,['Yes. get reads the first matching value.','The second value is present, but get returns the first.','Use getAll to collect the matching values into an array.']),
      observe:['Read one selection','The preview shows "css". Constructing this URL only parses text locally. It does not visit the address.'],
      compare:['Keep every selected topic','getAll returns ["css","html"] in query-string order. The surrounding brackets in the output show that the result is now an array.'],
      practice:'Append &topic=web+apis to the URL. Run the preview and inspect the space in the decoded value. Change the requested key to missing and check the shape of its result.',
      review:choice('What does getAll("missing") return if the key is absent?',['null','An empty array','An array containing an empty string'],1,['get returns null for a missing key, but getAll always returns an array.','Correct. Zero matching values produce [].','An empty string is a value of a present parameter, such as ?missing=.'])
    },
    {
      title:'Stop listening with an AbortSignal',
      introduction:'A temporary control should stop responding when its task ends. Connect a listener to a signal, then observe what happens when its controller is aborted.',
      code:`<button id="add">Count a click</button>
<button id="stop">End session</button>
<p><output>0</output></p>
<script>
const controller = new AbortController();
let count = 0;
function add() {
  document.querySelector("output").textContent = ++count;
}
document.querySelector("#add").addEventListener("click", add);
document.querySelector("#stop").onclick = () => controller.abort();
</script>`,
      before:'addEventListener("click", add)',after:'addEventListener("click", add, { signal: controller.signal })',
      predict:choice('Click Count once, End session, then Count again. What does the starter display?',['1','2'],1,['The controller is not connected to this listener yet.','Yes. Calling abort has no effect on a listener registered without the signal.']),
      observe:['End a session without a connection','Click Count, End session, and Count. The output reaches 2. The listener and the controller currently have no relationship.'],
      compare:['Tie listener lifetime to the signal','Repeat the same three clicks in this fresh preview. The count stays at 1. Aborting removes the registered listener from the button.'],
      practice:'Attach a second listener on a different button using the same signal. Confirm that both buttons work before End session and both stop after it. Run the preview again to start a fresh session.',
      review:choice('How can a new session register listeners after the original controller was aborted?',['Set signal.aborted back to false','Create a new AbortController and use its signal'],1,['An aborted signal cannot be reset.','Correct. Each independently cancellable session needs a fresh controller.'])
    },
    {
      title:'Let a custom event reach its parent',
      introduction:'A course picker sends a selection from a nested control. Watch how event bubbling lets a parent listen for selections from its children.',
      code:`<section id="catalog"><button>Select CSS</button></section>
<p><output>No selection received</output></p>
<script>
const catalog = document.querySelector("#catalog");
const button = catalog.querySelector("button");
catalog.addEventListener("course-pick", event => {
  document.querySelector("output").textContent = event.detail.title;
});
button.onclick = () => button.dispatchEvent(new CustomEvent("course-pick", {
  detail: { title: "CSS" }, bubbles: false
}));
</script>`,
      before:'bubbles: false',after:'bubbles: true',
      predict:choice('What does the parent’s output show after clicking Select CSS in the starter?',['CSS','No selection received'],1,['The selection event is dispatched on the child and does not bubble to the parent listener.','Correct. The parent registered a normal bubbling-phase listener.']),
      observe:['Send the event from the button','Click Select CSS. The button dispatches course-pick. With bubbling disabled, the enclosing section’s listener does not receive it.'],
      compare:['Allow the event to bubble','Click again in the revised preview. The parent now receives course-pick and reads the course title from event.detail.'],
      practice:'Change the title in detail to "Grid". Run the preview and click. Rename just the listener’s event type to "course-open". Explain why bubbling alone no longer produces output.',
      review:choice('The event bubbles, but its name is course-pick and the parent listens for course-open. What happens?',['The listener still fires because detail matches','The listener does not fire'],1,['Matching payloads do not determine which event handlers run.','Correct. The event type must match the registered listener.'])
    }
  ]
});

