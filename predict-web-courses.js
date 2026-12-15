// Marked questions and scenes for the short web courses. Same shape as predict-web.js.
// runs:'js' means the recorder runs the snippet like the JavaScript lessons.
predictQuestion('course-modern-web-development','Listen to a form without reloading the page',{
  code:`form.addEventListener("submit", () => {
  const query = new FormData(form).get("q");
  status.textContent = "Searching for " + query;
});`,
  ask:'Someone types CSS and presses Enter. What do they see?',
  answers:['The text flashes and the page loads again','"Searching for CSS"','Nothing, because Enter is not a click'],correct:0,
  why:['Submitting loads a page unless you stop it with event.preventDefault().',
    'It is set, but the browser then submits the form as usual and loads a new page.',
    'submit fires for Enter as well as for the button. That is why it is better than a click handler.'],
  scene:{title:'What submitting does',nodes:['Form','Your code','Browser'],frames:[
    {n:1,say:'Enter submits the form, and your function runs.',m:['Form','Your code','submit'],v:{Status:''}},
    {n:3,say:'The text is set.',m:['Your code','Your code','set text'],v:{Status:'Searching for CSS'}},
    {n:4,say:'Then the browser does what it always does: it loads the page again with ?q=CSS. The text is gone.',m:['Form','Browser','load /?q=CSS','bad'],v:{Status:''}},
    {n:1,say:'With event.preventDefault() the browser stays on the page.',m:['Your code','Browser','do not load'],v:{Status:'Searching for CSS'}}]}
});
predictQuestion('course-modern-web-development','Make search match every word',{
  code:`const titles = ["CSS for the Web", "Web APIs", "CSS Grid"];
const words = ["css", "web"];
const hits = titles.filter(title =>
  words.some(word => title.toLowerCase().includes(word)));
console.log(hits.length);`,runs:'js',
  ask:'The search is "css web". How many titles are found?',
  answers:['1','2','3'],correct:2,prints:['3'],
  why:['That needs every instead of some. Only "CSS for the Web" has both words.',
    'All three contain at least one of the words.',
    'some is true as soon as one word fits. For a search that gets narrower with each word, use every.']
});
predictQuestion('course-modern-web-development','Make result changes accessible',{
  code:`<label>Search <input type="search"></label>
<p id="count">3 matches</p>`,
  ask:'The text changes to "1 match" while a screen reader user types. What do they hear?',
  answers:['1 match','Nothing about it','The whole page again'],correct:1,
  why:['That needs role="status" on the paragraph, and it has to be there before the text changes.',
    'A screen reader follows the focus, and the focus is in the field. Other changes are silent.',
    'Only loading a new page would do that.'],
  scene:{title:'Who is told?',frames:[
    {n:1,say:'The focus is in the search field.',v:{'On the page':'3 matches','You hear':'Search, edit'}},
    {n:2,say:'The learner types "css". The count changes, but nothing is announced.',v:{'On the page':'1 match','You hear':'c, s, s'}},
    {n:2,say:'With role="status" the browser watches this paragraph.',v:{'On the page':'3 matches','You hear':'Search, edit'}},
    {n:2,say:'Now the change is read out as soon as the learner stops typing.',v:{'On the page':'1 match','You hear':'1 match'}}]}
});
predictQuestion('course-modern-web-development','Diagnose a CSS cascade bug',{
  code:`.card h2 { color: gray; }
.featured { color: magenta; }

<article class="card">
  <h2 class="featured">CSS Grid</h2>
</article>`,
  ask:'.featured comes last. What colour is the heading?',
  answers:['magenta','black','gray'],correct:2,
  why:['The order only decides when both are equally strong.',
    'Both rules match, so one of them sets the colour.',
    'A class and a tag beat a class alone. Write .card .featured to win without !important.'],
  scene:{title:'Compare the two selectors',base:'h2{font:700 24px sans-serif;margin:0}.card{border:2px solid #888;padding:12px 16px;max-width:260px}',html:'<article class="card"><h2 class="featured">CSS Grid</h2></article>',frames:[
    {n:1,say:'.card h2: one class and one tag.',css:'.card h2{color:gray}',v:{Winner:'.card h2'}},
    {n:2,say:'.featured: one class. It is weaker, so coming last does not help.',css:'.card h2{color:gray}.featured{color:magenta}',v:{Winner:'.card h2'}},
    {n:2,say:'.card .featured has two classes, and that is enough.',css:'.card h2{color:gray}.card .featured{color:magenta}',v:{Winner:'.card .featured'}}]},
  measure:[[1,"getComputedStyle($('h2')).color",'rgb(128, 128, 128)'],[2,"getComputedStyle($('h2')).color",'rgb(255, 0, 255)']]
});
predictQuestion('course-modern-web-development','Measure rendering work',{
  code:`for (let i = 0; i < 500; i++) {
  const item = document.createElement("li");
  list.append(item);
  console.log(list.offsetHeight);
}`,
  ask:'Line 4 asks for the height of the list. How often does the browser have to work out the layout?',
  answers:['Once, when the loop is done','Up to 500 times','Not at all until you scroll'],correct:1,
  why:['That is true without line 4. The browser normally waits until your code has finished.',
    'To answer, the browser needs the current layout. The list has just changed, so it calculates it every time.',
    'Asking for a height forces a layout right away.'],
  scene:{title:'A question that costs a lot',frames:[
    {n:3,say:'An item is added. The browser notes: the layout is out of date.',v:{Items:1,Layout:'out of date','Times calculated':0}},
    {n:4,say:'The code asks for the height. Now the layout has to be calculated.',v:{Layout:'up to date','Times calculated':1}},
    {n:3,say:'The next item makes it out of date again.',v:{Items:2,Layout:'out of date'}},
    {n:4,say:'And the next question calculates it again. This goes on 500 times.',v:{Items:500,Layout:'up to date','Times calculated':500}},
    {n:1,say:'Read the height once after the loop, and one calculation is enough.',v:{'Times calculated':1}}]}
});
predictQuestion('course-modern-web-development','Store a reading preference',{
  code:`localStorage.setItem("large", false);

if (localStorage.getItem("large")) {
  console.log("large text");
} else {
  console.log("normal text");
}`,
  ask:'false was stored. What is printed?',
  answers:['Nothing','normal text','large text'],correct:2,
  why:['One of the two branches always runs.',
    'You get the text "false" back, not the value false. Compare it: getItem("large") === "true".',
    'localStorage only stores text. "false" is text with five letters, and that counts as true.'],
  scene:{title:'What comes back',frames:[
    {n:1,say:'setItem turns every value into text.',v:{'You gave':'false',Stored:'"false"'}},
    {n:3,say:'getItem returns that text. Text that is not empty counts as true.',v:{'You get':'"false"'}},
    {n:4,say:'So the wrong branch runs.',o:['large text']},
    {n:3,say:'Compare with the text you stored, and it works.',v:{Test:'"false" === "true" is false'}}]}
});
predictQuestion('course-modern-web-development','Give a video a caption track',{
  file:'captions.vtt',
  code:`WEBVTT

00:01.000 --> 00:03.000
Welcome to the course.

00:04.000 --> 00:06.000
Open your editor.`,
  ask:'Captions are on. What do you see at 3.5 seconds?',
  answers:['Welcome to the course.','Open your editor.','No caption'],correct:2,
  why:['This caption ended at second 3.',
    'This one starts at second 4.',
    'Each caption is shown only between its two times. Gaps are normal when nobody speaks.'],
  scene:{title:'Play the video',frames:[
    {n:1,say:'The first line must be WEBVTT. Without it the browser ignores the whole file and tells nobody.',v:{Time:'0 s',Caption:'none'}},
    {n:3,say:'Second 2 lies between 1 and 3.',v:{Time:'2 s',Caption:'Welcome to the course.'}},
    {n:5,say:'At 3.5 seconds no caption is due.',v:{Time:'3.5 s',Caption:'none'}},
    {n:6,say:'The next one starts at 4.',v:{Time:'4 s',Caption:'Open your editor.'}}]}
});

// Scenes for lessons that already had a marked question.
predictQuestion('course-modern-web-development','Give a form field a name',{
  code:`<label for="course">Find a course</label>
<input id="course" type="search">`,
  scene:{title:'Click the words',base:'label{font:17px sans-serif;margin-right:8px}input{font:17px sans-serif;padding:8px;width:180px}',html:'<label>Find a course</label><input>',frames:[
    {n:1,say:'for and id have the same value, so the browser connects the two.',css:'',v:{'Name of the field':'Find a course'}},
    {n:1,say:'A click on the words puts the cursor into the field. That helps on small screens.',css:'label{background:#d9ecf8}input{outline:3px solid #0768a5}',v:{Focus:'the field'}},
    {n:2,say:'Change the id, and the connection is gone. The field has no name and the click does nothing.',css:'',v:{'Name of the field':'none',Focus:'nowhere'}}]}
});
predictQuestion('course-modern-web-development','Let a course grid wrap',{
  code:`.courses {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
}`,
  scene:{title:'Change the width',base:WEB_BOX+'.courses{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}',html:'<div class="courses"><div class="b" data-k="1">HTML</div><div class="b" data-k="2">CSS</div><div class="b" data-k="3">JavaScript</div></div>',frames:[
    {n:3,w:300,css:'',say:'300 px: two columns of 140 px and one gap fit. The 10 px left over are shared, so each is 145 px wide.',v:{Width:'300 px',Columns:2}},
    {n:3,w:440,say:'440 px: now a third column fits exactly, and JavaScript moves up.',v:{Width:'440 px',Columns:3}},
    {n:3,w:200,say:'200 px: only one column fits.',v:{Width:'200 px',Columns:1}}]},
  measure:[[0,"box('[data-k=\"1\"]').width",145],[1,"box('[data-k=\"3\"]').top===box('[data-k=\"1\"]').top",true],[2,"box('[data-k=\"2\"]').top>box('[data-k=\"1\"]').top",true]]
});
predictQuestion('course-modern-web-development','Load course data in order',{
  code:`const response = await fetch("/courses.json");
if (!response.ok) throw new Error("Load failed");
const courses = await response.json();
show(courses);`,
  scene:{title:'Two answers from the server',nodes:['Your code','Server'],frames:[
    {n:1,say:'The request goes out. Your code waits here, the page does not.',m:['Your code','Server','GET /courses.json']},
    {n:1,say:'An answer arrives. fetch is content with any answer, even an error page.',m:['Server','Your code','404 Missing','bad']},
    {n:2,say:'So you have to check. ok is false for 404, and the code stops with a clear message.',m:['Your code','Your code','Load failed']},
    {n:1,say:'The second try works.',m:['Server','Your code','200 ["HTML", "CSS"]']},
    {n:3,say:'Only now is it safe to read the JSON.',m:['Your code','Your code','show 2 courses']}]}
});
predictQuestion('course-modern-web-development','Read an offline copy',{
  code:`const saved = await cache.match("/courses.json");
if (saved) return saved.json();

const response = await fetch("/courses.json");
await cache.put("/courses.json", response.clone());
return response.json();`,
  scene:{title:'First visit, second visit',nodes:['Page','Cache','Server'],frames:[
    {n:1,say:'First visit. The cache is empty.',m:['Page','Cache','/courses.json?'],v:{Cache:[]}},
    {n:4,say:'So the server has to answer.',m:['Page','Server','GET /courses.json']},
    {n:5,say:'A copy goes into the cache. A body can be read only once, so clone() makes a second one.',m:['Page','Cache','save the copy'],v:{Cache:['/courses.json']}},
    {n:1,say:'Second visit, without a connection. The cache has the answer.',m:['Cache','Page','saved courses']},
    {n:2,say:'The server is not asked at all. That is fast, but the list may be old.',m:['Page','Page','show saved list']}]}
});
predictQuestion('course-modern-web-development','Ship a tested course finder',{
  code:`function matches(query) {
  const words = query.toLowerCase().trim().split(/\\s+/).filter(Boolean);
  return titles.filter(title =>
    words.every(word => title.toLowerCase().includes(word)));
}`,
  scene:{title:'Four searches worth testing',frames:[
    {n:2,say:'Capitals and the order of the words do not matter.',v:{Query:'"WEB css"',words:['web','css'],Result:['CSS for the Web']}},
    {n:2,say:'An empty search has no words. every is true for an empty list, so all titles stay.',v:{Query:'""',words:[],Result:['Web APIs','CSS for the Web','CSS Grid']}},
    {n:4,say:'Nothing fits. Show a helpful message instead of an empty page.',v:{Query:'"nothing"',words:['nothing'],Result:[]}},
    {n:2,say:'Extra spaces are removed by trim and filter.',v:{Query:'"  grid  "',words:['grid'],Result:['CSS Grid']}}]}
});

predictQuestion('course-modern-css','Respond to the width of a component',{
  code:`.slot { container-type: inline-size; }
.card { display: grid; }

@container (min-width: 240px) {
  .card { grid-template-columns: 1fr auto; }
}`,
  scene:{title:'Pull the slot wider',base:WEB_BOX+'.slot{container-type:inline-size;border:2px dashed #888}.card{display:grid;gap:6px}@container (min-width:240px){.card{grid-template-columns:1fr auto}}',html:'<div class="slot"><div class="card"><div class="b" data-k="1">CSS Grid</div><div class="b" data-k="2">3 lessons</div></div></div>',frames:[
    {n:2,css:'.slot{width:220px}',say:'220 px: the query is false, so the parts are below each other.',v:{Slot:'220 px'}},
    {n:4,css:'.slot{width:256px}',say:'256 px: the query is true. The window has not changed, only the slot.',v:{Slot:'256 px'}}]},
  measure:[[0,"box('[data-k=\"2\"]').top>box('[data-k=\"1\"]').top",true],[1,"box('[data-k=\"2\"]').top===box('[data-k=\"1\"]').top",true]]
});
predictQuestion('course-modern-css','Choose which cascade layer wins',{
  code:`@layer base, theme;
@layer base  { #notice { color: navy; } }
@layer theme { .notice { color: darkmagenta; } }

<p id="notice" class="notice">Enrollment is open.</p>`,
  scene:{title:'Layers first, strength second',base:'p{font:700 20px sans-serif;margin:4px 0}',html:'<p id="notice" class="notice">Enrollment is open.</p>',frames:[
    {n:2,say:'base sets navy with an id, a very strong selector.',css:'@layer base{#notice{color:navy}}'},
    {n:1,say:'But theme was named later, so every rule in it beats every rule in base.',css:'@layer base,theme;@layer base{#notice{color:navy}}@layer theme{.notice{color:darkmagenta}}'},
    {n:1,say:'Name them the other way round, and base wins.',css:'@layer theme,base;@layer base{#notice{color:navy}}@layer theme{.notice{color:darkmagenta}}'}]},
  measure:[[1,"getComputedStyle($('p')).color",'rgb(139, 0, 139)'],[2,"getComputedStyle($('p')).color",'rgb(0, 0, 128)']]
});
predictQuestion('course-modern-css','Scope a design token to one card',{
  code:`:root { --accent: teal; }
article { color: var(--accent); border-left: 4px solid; }
.featured { --accent: magenta; }`,
  scene:{title:'One value, one card',base:':host{--accent:teal}article{font:17px sans-serif;color:var(--accent);border-left:4px solid;padding:5px 10px;margin:6px 0}',html:'<article>HTML basics</article><article class="featured">CSS workshop</article>',frames:[
    {n:2,say:'Both cards find teal at the root. The border takes the text colour.',css:''},
    {n:3,say:'One line changes everything that uses --accent inside this card.',css:'.featured{--accent:magenta}'}]},
  measure:[[1,"getComputedStyle($('.featured')).color",'rgb(255, 0, 255)']]
});
predictQuestion('course-practical-javascript','Keep zero when choosing a default',{
  code:`const bookings = [{ seats: 0 }, {}, { seats: 4 }];
for (const booking of bookings) {
  const withOr = booking.seats || 10;
  const withNullish = booking.seats ?? 10;
  console.log(withOr + " " + withNullish);
}`,runs:'js',prints:['10 0','10 10','4 4']
});
predictQuestion('course-practical-javascript','Count topics once with a Set',{
  code:`const tags = ["CSS", "HTML", "css"];
const unique = new Set();
for (const tag of tags) {
  unique.add(tag.toLowerCase());
}
console.log(unique.size);`,runs:'js',prints:['2']
});
predictQuestion('course-practical-javascript','Keep input order with Promise.all',{
  code:`const completed = [];
function lookup(title, delay) {
  return new Promise(resolve => setTimeout(() => {
    completed.push(title);
    resolve(title);
  }, delay));
}
const pending = [lookup("CSS", 60), lookup("HTML", 10)];
Promise.all(pending).then(results => {
  console.log("finished: " + completed);
  console.log("results: " + results);
});`,runs:'js',prints:['finished: HTML,CSS','results: CSS,HTML']
});
predictQuestion('course-browser-apis','Read repeated URL filters',{
  code:`const url = new URL("https://example.org/courses?topic=css&topic=html");
const first = url.searchParams.get("topic");
const all = url.searchParams.getAll("topic");
console.log(first);
console.log(all.length);`,runs:'js',prints:['css','2']
});
predictQuestion('course-browser-apis','Stop listening with an AbortSignal',{
  code:`let count = 0;
const button = new EventTarget();
const controller = new AbortController();
button.addEventListener("click", () => { count++; },
  { signal: controller.signal });

button.dispatchEvent(new Event("click"));
controller.abort();
button.dispatchEvent(new Event("click"));
console.log(count);`,runs:'js',prints:['1']
});
predictQuestion('course-browser-apis','Let a custom event reach its parent',{
  code:`catalog.addEventListener("course-pick", event => {
  output.textContent = event.detail.title;
});
button.dispatchEvent(new CustomEvent("course-pick", {
  detail: { title: "CSS" }, bubbles: true
}));`,
  scene:{title:'Follow the event upward',nodes:['button','section'],frames:[
    {n:1,say:'The section listens. The button is inside it.',m:['section','section','waiting for course-pick'],v:{Output:'No selection received'}},
    {n:4,say:'With bubbles: false the event stays on the button.',m:['button','section','course-pick','lost']},
    {n:5,say:'With bubbles: true it goes on to the parent.',m:['button','section','course-pick']},
    {n:2,say:'detail carries your data along.',m:['section','section','detail.title is CSS'],v:{Output:'CSS'}}]}
});
predictQuestion('course-online-html','Connect a label to its field',{
  code:`<label for="email">Email address</label>
<input id="email" type="email">`,
  scene:{title:'for and id',base:'label{font:17px sans-serif;margin-right:8px}input{font:17px sans-serif;padding:8px;width:180px}',html:'<label>Email address</label><input>',frames:[
    {n:1,say:'Without for, the words only stand next to the field.',css:'',v:{'Labels of the field':0}},
    {n:1,say:'for="email" points at the field with id="email". Now they belong together.',css:'label{background:#d9ecf8}input{border:3px solid #0768a5}',v:{'Labels of the field':1}},
    {n:2,say:'A click on the words now moves into the field, and a screen reader says the name.',css:'label{background:#d9ecf8}input{outline:4px solid #0768a5}',v:{'You hear':'Email address, edit'}}]}
});
predictQuestion('course-online-html','Choose a button type inside a form',{
  code:`<form>
  <input value="Mia">
  <button>Preview</button>
  <button type="submit">Sign up</button>
</form>`,
  scene:{title:'Click Preview',nodes:['Preview','Form','Server'],frames:[
    {n:3,say:'A button in a form without a type is a submit button.',m:['Preview','Form','click'],v:{'Times submitted':0}},
    {n:3,say:'So Preview signs the learner up, which nobody wanted.',m:['Form','Server','submit','bad'],v:{'Times submitted':1}},
    {n:3,say:'With type="button" a click only does what your code says.',m:['Preview','Preview','show preview']}]}
});
predictQuestion('course-online-html','Mark up page landmarks',{
  code:`<header>Orbit School</header>
<nav aria-label="Main">…</nav>
<main>
  <h1>Courses</h1>
</main>
<footer>© Orbit School</footer>`,
  scene:{title:'Places to jump to',base:WEB_BOX+'.b{margin-bottom:6px}',html:'<div class="b" data-k="1">header</div><div class="b" data-k="2">nav</div><div class="b" data-k="3">main</div><div class="b" data-k="4">footer</div>',frames:[
    {n:1,say:'header becomes the banner of the page.',css:'.b:nth-of-type(1){background:#ffe9a8}',v:{Landmarks:['banner']}},
    {n:2,say:'nav becomes the navigation, with the name Main.',css:'.b:nth-of-type(2){background:#ffe9a8}',v:{Landmarks:['banner','Main navigation']}},
    {n:3,say:'main is the part people come for. One key press goes straight there.',css:'.b:nth-of-type(3){background:#ffe9a8}',v:{Landmarks:['banner','Main navigation','main']}},
    {n:6,say:'And the footer at the end.',css:'.b:nth-of-type(4){background:#ffe9a8}',v:{Landmarks:['banner','Main navigation','main','content info']}}]}
});
predictQuestion('course-online-accessibility','Give an icon button an accessible name',{
  code:`<button class="icon">
  <svg aria-hidden="true">…</svg>
</button>`,
  scene:{title:'What is this button called?',base:'button{font:22px sans-serif;width:52px;height:52px}',html:'<button>✕</button>',frames:[
    {n:1,say:'You see a cross. The icon is hidden from screen readers, so nothing is left to read.',css:'',v:{Name:'none','You hear':'button'}},
    {n:1,say:'aria-label="Dismiss message" gives it a name. Nothing changes on the screen.',v:{Name:'Dismiss message','You hear':'Dismiss message, button'}},
    {n:1,say:'Hidden text inside the button works as well, and translation tools find it more easily.',v:{Name:'Dismiss message'}}]}
});
predictQuestion('course-online-accessibility','Check text contrast against its background',{
  code:`.note {
  color: #9a9a9a;
  background: #ffffff;
}`,
  scene:{title:'Make the text darker',base:'.note{font:18px sans-serif;background:#fff;padding:10px;margin:0}',html:'<p class="note">Enrollment closes on Friday.</p>',frames:[
    {n:2,say:'#9a9a9a on white. Normal text needs at least 4.5 to 1, so this fails.',css:'.note{color:#9a9a9a}',v:{Contrast:'2.8 to 1',Result:'too weak'}},
    {n:2,say:'#767676 is just dark enough.',css:'.note{color:#767676}',v:{Contrast:'4.5 to 1',Result:'passes'}},
    {n:2,say:'#595959 leaves room, for example for a background that is not quite white.',css:'.note{color:#595959}',v:{Contrast:'7.0 to 1',Result:'passes easily'}}]}
});
predictQuestion('course-online-accessibility','Keep keyboard focus visible',{
  code:`button:focus { outline: none; }

<button>Save course</button>
<button>Share course</button>`,
  scene:{title:'Where am I?',base:'button{font:16px sans-serif;padding:10px 16px;margin:6px}',html:'<button>Save course</button><button>Share course</button>',frames:[
    {n:1,say:'Press Tab twice. With outline: none you cannot see which button is active.',css:'',v:{Focus:'Share course','You see':'no difference'}},
    {n:1,say:'Without that rule the browser draws its own frame.',css:'button:nth-of-type(2){outline:2px solid #111;outline-offset:1px}',v:{'You see':'a thin frame'}},
    {n:1,say:'button:focus-visible { outline: 3px solid } is clearer, and mouse users do not see it.',css:'button:nth-of-type(2){outline:4px solid #0768a5;outline-offset:3px}',v:{'You see':'a clear frame'}}]}
});
