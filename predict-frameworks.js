// Marked questions and scenes for Angular, Vue, Svelte, SolidJS, Lit and the comparison course.
// These frameworks are not part of the site's own files, so the scenes are written and checked by hand.
predictQuestion('course-angular','Calculate a value from a signal',{
  code:`const seats = signal(2);
const total = computed(() => seats() * 30);

seats.update(n => n + 1);
console.log(total());`,
  scene:{title:'How a computed value stays up to date',frames:[
    {n:1,say:'seats is a signal that holds 2.',v:{seats:2}},
    {n:2,say:'total is described, not calculated. Nothing has asked for it yet.',v:{total:'not calculated yet'}},
    {n:4,say:'seats becomes 3. total is still not calculated.',v:{seats:3}},
    {n:5,say:'Now total() is read. It calls seats(), gets 3, and remembers that it depends on seats.',v:{total:90},o:['90']}]}
});
predictQuestion('course-angular','Bind a number input to a booking',{
  code:`readonly seats = signal(1);

update(value: number) {
  this.seats.set(value);
}
// <input #field type="number" (input)="update(field.valueAsNumber)">
// <p>{{ seats() }}</p>`,
  ask:'You delete everything in the number field. What does the paragraph show?',
  answers:['NaN','1, because an empty field is ignored','0'],correct:0,
  why:['valueAsNumber returns NaN for an empty field. Check with Number.isInteger(value) before you store it.',
    'Emptying the field is an input event too, so update is called.',
    'An empty field is not zero. valueAsNumber has no number to give you.'],
  scene:{title:'Three values from one field',nodes:['Field','update()','seats'],frames:[
    {n:6,say:'The learner types 3. valueAsNumber gives the number 3.',m:['Field','update()','3']},
    {n:4,say:'seats is set and the paragraph follows.',m:['update()','seats','set(3)'],v:{Paragraph:'3'}},
    {n:6,say:'The field is emptied. There is no number to read.',m:['Field','update()','NaN','bad']},
    {n:4,say:'Without a check, NaN is stored and shown.',m:['update()','seats','set(NaN)','bad'],v:{Paragraph:'NaN'}},
    {n:4,say:'With if (Number.isInteger(value) && value > 0) the last good value stays.',m:['update()','update()','not a whole number: stop'],v:{Paragraph:'3'}}]}
});
predictQuestion('course-angular','Render results and an empty state',{
  code:`readonly visible = computed(() =>
  this.courses().filter(c => c.title.includes(this.query())));

// @for (course of visible(); track course.id) {
//   <li>{{ course.title }}</li>
// } @empty {
//   <li>No courses found</li>
// }`,
  ask:'The courses are Angular and CSS. The learner types "css". What is on the page?',
  answers:['CSS','No courses found','Angular and CSS'],correct:1,
  why:['includes looks at capital letters. "CSS" does not contain "css". Make both sides lower case.',
    'Nothing matches, so the list is empty and @empty shows its text.',
    'The filter runs again as soon as query changes.'],
  scene:{title:'From query to page',frames:[
    {n:1,say:'query is empty. Every title contains the empty text.',v:{query:'""',visible:['Angular','CSS'],Page:['Angular','CSS']}},
    {n:2,say:'The learner types css. "CSS".includes("css") is false, so nothing is left.',v:{query:'"css"',visible:[]}},
    {n:6,say:'The list is empty, so @empty is drawn.',v:{Page:['No courses found']}},
    {n:2,say:'With toLowerCase() on both sides, CSS is found.',v:{visible:['CSS'],Page:['CSS']}}]}
});
predictQuestion('course-angular-advanced','Trace a conditional signal dependency',{
  code:`const expanded = signal(false);
const scores = signal([2, 4]);
const sum = computed(() => expanded()
  ? scores().reduce((a, b) => a + b, 0)
  : 0);

sum();
scores.set([5, 8]);
expanded.set(true);
console.log(sum());`,
  scene:{title:'What sum depends on',frames:[
    {n:7,say:'First read. expanded is false, so the second part never runs. sum only knows about expanded.',v:{'sum depends on':['expanded'],sum:0}},
    {n:8,say:'scores changes. sum does not depend on it, so nothing has to be done.',v:{scores:[5,8]}},
    {n:9,say:'expanded changes. The stored result is out of date.',v:{expanded:'true',sum:'out of date'}},
    {n:10,say:'This read runs the other branch. Now scores is read as well, so it becomes a dependency.',v:{'sum depends on':['expanded','scores'],sum:13},o:['13']}]}
});
predictQuestion('course-angular-advanced','Diagnose a stale array update',{
  code:`const ids = signal(["css"]);
const count = computed(() => ids().length);
console.log(count());
ids().push("sql");
console.log(count());`,
  ask:'The array has two items at the end. What do the two lines print?',
  answers:['1, 2','2, 2','1, 1'],correct:2,
  why:['push changes the array, but the signal is never told. count keeps its stored result.',
    'The first line runs before push.',
    'Only set and update announce a change. Use ids.update(list => [...list, "sql"]).'],
  scene:{title:'A change nobody heard about',frames:[
    {n:3,say:'count is calculated and stored.',v:{ids:['css'],count:1},o:['1']},
    {n:4,say:'push adds to the same array. The signal does not notice.',v:{ids:['css','sql']}},
    {n:5,say:'count has not been told about a change, so it returns the stored 1.',o:['1']},
    {n:4,say:'ids.update(list => [...list, "sql"]) stores a new array and announces it.',v:{count:'out of date'}},
    {n:5,say:'Now count is calculated again.',v:{count:2}}]}
});
predictQuestion('course-angular-advanced','Choose who can write shared state',{
  code:`private readonly selected = signal<readonly string[]>([]);
readonly saved = this.selected.asReadonly();

save(slug: string) {
  this.selected.update(list => [...list, slug]);
}`,
  ask:'A component reads saved(). Then save("css") is called. What does saved() return now?',
  answers:['An empty list, because saved is read-only','["css"]','An error'],correct:1,
  why:['Read-only means this component cannot write. It still sees every change.',
    'saved is a window onto the same signal. Only the class itself can write to it.',
    'Reading is allowed. Calling saved.set(…) is what the compiler refuses.'],
  scene:{title:'One writer, many readers',nodes:['Component','saved','selected'],frames:[
    {n:2,say:'The component reads through saved.',m:['Component','saved','saved()'],v:{List:[]}},
    {n:4,say:'To change something it has to call save.',m:['Component','selected','save("css")'],v:{List:['css']}},
    {n:2,say:'saved shows the new list at once.',m:['saved','Component','["css"]']},
    {n:2,say:'saved has no set method, so nobody can change the list behind the class’s back.',m:['Component','saved','saved.set(…): not allowed','bad']}]}
});

predictQuestion('course-vue','Keep shared state in a Pinia store',{
  code:`export const useLibrary = defineStore("library", {
  state: () => ({ ids: [] }),
  getters: { count: state => state.ids.length },
  actions: {
    save(id) {
      if (!this.ids.includes(id)) this.ids.push(id);
    }
  }
});`,
  scene:{title:'Two components, one store',nodes:['Save button','Store','Badge'],frames:[
    {n:1,say:'Both components call useLibrary() and get the same store.',v:{ids:[],count:0}},
    {n:5,say:'The button calls the action.',m:['Save button','Store','save("vue")'],v:{ids:['vue']}},
    {n:3,say:'ids changed, so the getter is calculated again and the badge is redrawn.',m:['Store','Badge','count: 1'],v:{count:1}},
    {n:6,say:'A second click. "vue" is in the list already, so nothing changes and nothing is redrawn.',m:['Save button','Store','save("vue")']}]}
});
predictQuestion('course-vue','Edit a filter with v-model',{
  code:`const query = ref("");
const titles = ["Vue", "Pinia", "Router"];
const visible = titles.filter(t => t.includes(query.value));

// <input v-model="query">
// <li v-for="t in visible">{{ t }}</li>`,
  ask:'The learner types "Pinia". What does the list show?',
  answers:['Pinia','All three titles','Nothing'],correct:1,
  why:['That needs computed(() => titles.filter(…)), which runs again when query changes.',
    'This line runs once, when query is empty. visible is a plain list and never changes.',
    'The list from the first run is still there.'],
  scene:{title:'A line that runs once',frames:[
    {n:3,say:'setup runs once. query is empty, so every title passes.',v:{query:'""',visible:['Vue','Pinia','Router']}},
    {n:5,say:'v-model updates query while the learner types. Line 3 does not run again.',v:{query:'"Pinia"'}},
    {n:3,say:'With computed(() => …) Vue notes that the list depends on query and calculates it again.',v:{visible:['Pinia']}}]}
});
predictQuestion('course-vue','Handle navigation between detail records',{
  code:`const route = useRoute();
const course = courses.find(c => c.id === route.params.id);

// route: /courses/:id
// <h1>{{ course.title }}</h1>`,
  ask:'You go from /courses/vue to /courses/css through a link. What does the heading show?',
  answers:['Vue','CSS','Nothing'],correct:0,
  why:['Vue Router keeps the same component for both addresses, so this line does not run a second time.',
    'That needs computed(() => courses.find(…)). Then it follows route.params.id.',
    'The component stays on the page and keeps its old course.'],
  scene:{title:'The component stays',frames:[
    {n:2,say:'The page opens at /courses/vue. The component is created and finds its course.',v:{Address:'/courses/vue',course:'Vue',Heading:'Vue'}},
    {n:4,say:'The link changes the address. The route pattern is the same, so the component is kept.',v:{Address:'/courses/css'}},
    {n:2,say:'Line 2 ran when the component was created. It does not run again, and the heading is wrong.',v:{Heading:'Vue'}},
    {n:2,say:'With computed, course follows the address.',v:{course:'CSS',Heading:'CSS'}}]}
});

predictQuestion('course-svelte','Derive a live total in Svelte',{
  code:`<script>
  let seats = $state(2);
  let total = $derived(seats * 25);
</script>

<button onclick={() => seats += 1}>Add seat</button>
<p>Total: {total}</p>`,
  scene:{title:'From click to page',frames:[
    {n:3,say:'$derived keeps the formula, not just the result.',v:{seats:2,total:50},d:'<button>Add seat</button><p>Total: 50</p>'},
    {n:6,say:'A click adds one seat.',v:{seats:3}},
    {n:3,say:'total depends on seats, so it is calculated again.',v:{total:75}},
    {n:7,say:'Svelte knows which text uses total and changes only that.',d:'<button>Add seat</button><p class="hit">Total: 75</p>'}]}
});
predictQuestion('course-svelte','Bind a numeric input',{
  code:`<script>
  let seats = $state(1);
</script>

<input type="number" bind:value={seats}>
<p>{seats + 1}</p>`,
  ask:'You type 3. What does the paragraph show?',
  answers:['31','4','2'],correct:1,
  why:['In plain JavaScript an input gives you text, and "3" + 1 is "31". Svelte converts it here.',
    'For type="number", bind:value stores a real number. 3 + 1 is 4.',
    'The binding works in both directions, so seats follows the field.'],
  scene:{title:'Both directions',nodes:['Field','seats'],frames:[
    {n:2,say:'seats starts at 1 and fills the field.',m:['seats','Field','1'],v:{Paragraph:2}},
    {n:5,say:'You type 3. The field holds text, and Svelte turns it into a number first.',m:['Field','seats','"3" → 3']},
    {n:6,say:'The sum uses the number.',v:{Paragraph:4}},
    {n:5,say:'An emptied field holds no number. Use seats ?? 0 in your own calculations.',m:['Field','seats','no value']}]}
});
predictQuestion('course-svelte','Load a record from a SvelteKit route',{
  file:'src/routes/courses/[slug]/+page.js',
  code:`const catalog = { css: { title: "CSS Grid" } };

export function load({ params }) {
  return { course: catalog[params.slug] };
}
// +page.svelte: <h1>{data.course.title}</h1>`,
  ask:'Someone opens /courses/java. What do they get?',
  answers:['A page that says "not found"','A server error','An empty heading'],correct:1,
  why:['That needs error(404, "Course not found") in load. SvelteKit cannot know that undefined means missing.',
    'course is undefined, and reading title of it fails while the page is drawn. That gives status 500.',
    'The page is never finished, because reading title already fails.'],
  scene:{title:'The address decides',nodes:['Browser','load()','Page'],frames:[
    {n:4,say:'slug is css. The record exists.',m:['Browser','load()','/courses/css']},
    {n:6,say:'The page gets its data and draws the heading.',m:['load()','Page','{ course: CSS Grid }']},
    {n:4,say:'slug is java. The catalog has no such key.',m:['Browser','load()','/courses/java']},
    {n:6,say:'The page gets undefined, and reading title fails.',m:['load()','Page','{ course: undefined }','bad']},
    {n:6,say:'The visitor sees a server error.',m:['Page','Browser','500','bad']},
    {n:4,say:'With if (!course) error(404, …) load stops early and the answer is honest.',m:['load()','Browser','404 Course not found']}]}
});

predictQuestion('course-solidjs','Read a signal inside a memo',{
  code:`const [query, setQuery] = createSignal("");
const titles = ["HTML", "CSS", "React"];
const matches = createMemo(() =>
  titles.filter(t => t.toLowerCase().includes(query().toLowerCase()))
);
setQuery("c");
console.log(matches());`,
  scene:{title:'Who reads query?',frames:[
    {n:4,say:'The memo runs. It calls query(), so Solid notes that it depends on it.',v:{query:'""',matches:['HTML','CSS','React']}},
    {n:6,say:'setQuery stores "c" and tells everything that has read query.',v:{query:'"c"'}},
    {n:4,say:'The memo runs again. CSS and React contain a c.',v:{matches:['CSS','React']}},
    {n:7,say:'Reading matches() returns the stored result.',o:['CSS, React']}]}
});
predictQuestion('course-solidjs','Keep a conditional empty state reactive',{
  code:`function Results() {
  if (matches().length === 0) {
    return <p>No matches</p>;
  }
  return <For each={matches()}>{t => <li>{t}</li>}</For>;
}`,
  ask:'matches is empty at first and gets two items later. What does the page show then?',
  answers:['The two items','Both','Still "No matches"'],correct:2,
  why:['React would do that, because it calls the component again. Solid calls it only once.',
    'Only one of the two returns was ever used.',
    'The if ran once and chose its return. Use <Show when={matches().length} fallback={…}>.'],
  scene:{title:'A component runs once',frames:[
    {n:2,say:'Solid calls Results once. matches is empty.',v:{matches:[]}},
    {n:3,say:'The first return is taken. The choice is made for good.',d:'<p>No matches</p>'},
    {n:2,say:'Two items arrive. Nobody calls Results again, so the if is never checked again.',v:{matches:['CSS','Solid']}},
    {n:5,say:'<Show> is part of the page and watches matches itself, so it can switch.',d:'<ul class="hit"><li>CSS</li><li>Solid</li></ul>'}]}
});
predictQuestion('course-solidjs','Find a lost reactive read',{
  code:`const [seats, setSeats] = createSignal(2);
const snapshot = seats();
const total = createMemo(() => snapshot * 30);
setSeats(4);
console.log(total());`,
  ask:'What does the last line print?',
  answers:['120','NaN','60'],correct:2,
  why:['That needs seats() inside the memo.',
    'snapshot is the number 2, so the sum works. It is just out of date.',
    'snapshot is an ordinary number. The memo never reads the signal, so nothing tells it to run again.'],
  scene:{title:'Where the connection breaks',frames:[
    {n:2,say:'seats() is read outside the memo. snapshot is now just the number 2.',v:{seats:2,snapshot:2}},
    {n:3,say:'The memo uses snapshot. It has read no signal, so it depends on nothing.',v:{total:60,'total depends on':[]}},
    {n:4,say:'seats changes. Nobody is listening.',v:{seats:4}},
    {n:5,say:'The stored result is returned.',o:['60']},
    {n:3,say:'With seats() inside the memo, the connection is there.',v:{total:120,'total depends on':['seats']}}]}
});

predictQuestion('course-lit','Make a custom element update',{
  code:`class SeatCount extends LitElement {
  static properties = { seats: { type: Number } };
  constructor() { super(); this.seats = 1; }
  render() {
    return html\`<button @click=\${() => this.seats++}>
      Seats: \${this.seats}
    </button>\`;
  }
}
customElements.define("seat-count", SeatCount);`,
  scene:{title:'From attribute to page',frames:[
    {n:3,say:'The browser meets <seat-count seats="4">. The constructor sets a default of 1.',v:{seats:1},d:''},
    {n:2,say:'The attribute is the text "4". type: Number turns it into a number and replaces the default.',v:{seats:4}},
    {n:6,say:'Lit calls render for the first time.',d:'<button>Seats: 4</button>'},
    {n:5,say:'A click adds 1. seats is a declared property, so Lit notices.',v:{seats:5}},
    {n:6,say:'Lit renders again and replaces only the changed text.',d:'<button class="hit">Seats: 5</button>'}]}
});
predictQuestion('course-lit','Observe a custom element’s event',{
  code:`// inside the seat-count element
this.dispatchEvent(
  new CustomEvent("seat-change", { detail: this.seats })
);

// on the page: <section><seat-count></seat-count></section>
section.addEventListener("seat-change", e => console.log(e.detail));`,
  ask:'The element sends its event. Does the listener on the section hear it?',
  answers:['Yes, because the element is inside the section','No, because the event name is not a standard one','No, because the event does not bubble'],correct:2,
  why:['Being inside is not enough. Custom events stay on their element unless you say otherwise.',
    'You can choose any name for a custom event.',
    'Add bubbles: true. Then the event travels up from the element to the section.'],
  scene:{title:'How far the event travels',nodes:['seat-count','section'],frames:[
    {n:2,say:'The element sends the event to itself.',m:['seat-count','seat-count','seat-change: 2']},
    {n:7,say:'Without bubbles it stops there. The section hears nothing.',m:['seat-count','section','seat-change','lost']},
    {n:3,say:'With bubbles: true it goes on to every parent.',m:['seat-count','section','seat-change: 2'],o:['2']},
    {n:3,say:'An event sent from deep inside the shadow root also needs composed: true to get out.',m:['seat-count','seat-count','composed: true']}]}
});
predictQuestion('course-lit','Expose a styling contract',{
  code:`/* inside the element */
button { background: var(--seat-color, purple); }

/* on the page */
button { background: gray; }
.second { --seat-color: teal; }`,
  ask:'The page has two seat-count elements. The second has class="second". What colours are their buttons?',
  answers:['gray and gray','gray and teal','purple and teal'],correct:2,
  why:['Page rules do not reach inside a shadow root, so the gray rule only affects other buttons.',
    'The second is right. The first is protected from the gray rule.',
    'Custom properties do get inside. The first has none and uses the fallback.'],
  scene:{title:'What gets into the element',html:'<div class="row"><button data-k="a" class="inner">First</button><button data-k="b" class="inner second">Second</button><button data-k="c" class="page">Page button</button></div>',
    base:'.row{display:flex;gap:12px;flex-wrap:wrap}button{font:16px sans-serif;padding:10px 16px;border:0;border-radius:6px;color:#fff;background:#8a8a8a}.inner{background:var(--seat-color,purple)}',frames:[
    {n:2,say:'No colour is given from outside, so both elements use the fallback, purple.',css:''},
    {n:5,say:'The page colours its buttons gray. Only the button that belongs to the page changes.',css:'.page{outline:3px solid #0768a5;outline-offset:2px}'},
    {n:6,say:'--seat-color is inherited, so it gets inside the second element.',css:'.second{--seat-color:teal;outline:3px solid #0768a5;outline-offset:2px}'}]}
});

predictQuestion('course-web-frameworks-seminar','Compare how two buttons update',{
  code:`// React
const [n, setN] = useState(0);
return <button onClick={() => setN(v => v + 1)}>{n}</button>;

// Svelte
let n = $state(0);
<button onclick={() => n += 1}>{n}</button>`,
  scene:{title:'The same click, two ways',nodes:['Click','React','Svelte','Page'],frames:[
    {n:3,say:'In React the click asks for a new state.',m:['Click','React','setN']},
    {n:2,say:'React calls the whole component again and compares the result with the old one.',m:['React','React','run component, compare']},
    {n:3,say:'It changes the text that is different.',m:['React','Page','0 → 1']},
    {n:7,say:'In Svelte the click changes n directly.',m:['Click','Svelte','n += 1']},
    {n:7,say:'Svelte already knows which text uses n. The rest of the component does not run.',m:['Svelte','Page','0 → 1']},
    {n:7,say:'The visitor sees the same thing. The difference is how much code runs, and how you write it.',m:['Page','Page','1']}]}
});
predictQuestion('course-web-frameworks-seminar','Compare form binding across frameworks',{
  code:`// React, title is state
<input value={title} />

// Angular, title is a signal
<input [value]="title()">`,
  ask:'Neither field has an event handler. title is "". You type "x". What is in the two fields?',
  answers:['React: nothing, Angular: x','Nothing in either','x in both'],correct:0,
  why:['React keeps the field equal to the state. Angular leaves the x there, although title is still empty.',
    'React takes the x away again. Angular only writes to the field when title changes.',
    'React does not allow that. The field always shows the state.'],
  scene:{title:'Who owns the text?',nodes:['Field','State'],frames:[
    {n:2,say:'React: you type x.',m:['Field','State','"x", but no handler','lost'],v:{Field:'x',State:'""'}},
    {n:2,say:'React puts the state back into the field. The x disappears.',m:['State','Field','""'],v:{Field:'""'}},
    {n:5,say:'Angular: you type x.',m:['Field','State','"x", but no handler','lost'],v:{Field:'x'}},
    {n:5,say:'title has not changed, so Angular does nothing. Field and state now disagree.',m:['State','State','no change']},
    {n:5,say:'In both, a handler that writes to the state solves it. Vue’s v-model is short for exactly that pair.',m:['Field','State','(input) → set'],v:{State:'x'}}]}
});
predictQuestion('course-web-frameworks-seminar','Run a framework decision exercise',{
  code:`<!-- Candidate A, Angular -->
@for (row of rows(); track $index) { <li>{{ row.title }} <input></li> }

<!-- Candidate B, Vue -->
<li v-for="row in rows" :key="row.id">{{ row.title }} <input></li>`,
  ask:'You type a note beside "Vue" and sort by title, so Angular comes first. Where is the note?',
  answers:['Beside Vue in both','A: beside Angular, B: beside Vue','A: beside Vue, B: beside Angular'],correct:1,
  why:['A tracks rows by position, so its inputs do not move.',
    'A follows the position, B follows the id. This is how the code was written, not which framework is better.',
    'The other way round. An id belongs to the row, an index belongs to the place.'],
  scene:{title:'A fair test needs fair code',frames:[
    {say:'Both start the same. The note is beside Vue.',v:{'A, by position':['Vue + note','Angular'],'B, by id':['Vue + note','Angular']}},
    {say:'Sort by title. A keeps its inputs in place and swaps only the titles.',n:2,v:{'A, by position':['Angular + note','Vue']}},
    {say:'B moves the whole row, with its input.',n:5,v:{'B, by id':['Angular','Vue + note']}},
    {say:'Change A to track row.id and both behave the same. Now you can compare the frameworks.',n:2,v:{'A, by position':null,'A, by id':['Angular','Vue + note']}}]}
});
