// Marked questions for the Predict step, keyed by roadmap track and lesson title.
// The code must not give its own answer away, so these snippets carry no result comments.
// prints holds the real console output. The tests run every snippet and compare it.
// why explains each option in the same order as answers.
// canRun:false hides the Run button for code the browser cannot run, such as threads.
const predictQuestions = new Map();
const predictLanguages = {javascript:'js',python:'python'};
function predictQuestion(track, title, question) {
  if(!predictQuestions.has(track))predictQuestions.set(track,new Map());
  predictQuestions.get(track).set(title,question);
}

predictQuestion('javascript','Variables: let and const',{
  code:`const lead = { name: "Asha" };
const copy = lead;
copy.name = "Mia";
console.log(lead.name);`,
  ask:'Both names are const. What is lead.name after copy.name changes?',
  answers:['Asha','Mia','Nothing: changing a const object throws'],correct:1,prints:['Mia'],
  why:['That would need two objects. const copy = lead gives the same object a second name.',
    'lead and copy name the same object, so a change through one shows through the other.',
    'const stops you pointing the name at something else. Fields inside the object can still change.']
});
predictQuestion('javascript','Data types',{
  code:`console.log("10" - 1);
console.log("10" + 1);`,
  ask:'What do "10" - 1 and "10" + 1 print?',
  answers:['9, 11','NaN, 101','9, 101'],correct:2,prints:['9','101'],
  why:['The minus line is right. Plus behaves differently when one side is a string: it joins text.',
    'The plus line is right. Minus only works on numbers, so JavaScript converts "10" to 10 first.',
    'Minus converts the text to a number. Plus sees a string and joins the two values as text.']
});
predictQuestion('javascript','Operators and comparison',{
  code:`const seats = 0;
console.log(seats && "open");`,
  ask:'seats is 0. What does seats && "open" print?',
  answers:['0','false','open'],correct:0,prints:['0'],
  why:['&& returns one of its two values. The left side counts as false, so it returns 0 and stops.',
    '0 counts as false, but && does not convert it. It hands back the original value.',
    'That happens when the left side counts as true. 0 does not.']
});
predictQuestion('javascript','Conditions',{
  code:`const score = 85;

if (score >= 50) {
  console.log("Warm lead");
} else if (score >= 80) {
  console.log("Hot lead");
}`,
  ask:'The score is 85. What does this print?',
  answers:['Hot lead','Warm lead','Warm lead, Hot lead'],correct:1,prints:['Warm lead'],
  why:['85 does pass that test, but the program never reaches it. The first test already passed.',
    'The first condition that passes wins, and the rest are skipped. The stricter test should come first.',
    'An if / else if chain runs one branch at most. Two separate if statements would print both.']
});
predictQuestion('javascript','Loops',{
  code:`for (const n of [1, 2, 3, 4]) {
  if (n % 2 === 0) continue;
  if (n > 2) break;
  console.log(n);
}`,
  ask:'Which numbers does this loop print?',
  answers:['1, 3','1','1, 2'],correct:1,prints:['1'],
  why:['3 gets past continue because it is odd. Then 3 > 2 is true, and break ends the loop before the print.',
    '1 prints. 2 is skipped by continue. 3 reaches break, which ends the loop.',
    '2 is even, so continue skips the rest of that turn, including the print.']
});
predictQuestion('javascript','Functions',{
  code:`const total = (a, b) => { a + b };
console.log(total(2, 3));`,
  ask:'What does total(2, 3) give back here?',
  answers:['5','It throws an error','undefined'],correct:2,prints:['undefined'],
  why:['Arrow functions return automatically only without braces. With braces you must write return.',
    'The code is valid. It calculates 5 and then throws the result away.',
    'The braces start a function body, and that body has no return, so the caller gets undefined.']
});
predictQuestion('javascript','Arrays',{
  code:`const leads = ["Asha", "Ravi"];
const result = leads.push("Meera");
console.log(result);`,
  ask:'What does push give back?',
  answers:['3','The array with Meera added','undefined'],correct:0,prints:['3'],
  why:['push changes the array itself and returns the new length.',
    'leads does now contain Meera, but that is not the return value. Writing leads = leads.push(...) is a common bug.',
    'push does return something. It is the new length, not the array.']
});
predictQuestion('javascript','Objects',{
  code:`const key = "city";
const lead = { city: "Pune", key: "L-812" };
console.log(lead.key);
console.log(lead[key]);`,
  ask:'What do lead.key and lead[key] print?',
  answers:['Pune, Pune','L-812, Pune','Pune, L-812'],correct:1,prints:['L-812','Pune'],
  why:['lead.key does not look at the variable. It reads a property literally named key.',
    'A dot uses the name exactly as written. Square brackets evaluate the variable first, giving "city".',
    'These are swapped. Brackets use the variable, and a dot uses the literal name.']
});
predictQuestion('javascript','The DOM and events',{
  file:'page.html',
  code:`<ul id="list"></ul>
<script>
  const item = document.createElement("li");
  item.textContent = "<b>Asha</b>";
  document.querySelector("#list").append(item);
</script>`,
  ask:'What does the visitor see in the list?',
  answers:['Asha, in bold','An empty bullet','<b>Asha</b>, tags included'],correct:2,
  why:['innerHTML would do that. textContent never creates tags from text.',
    'The item was added to the page, and its text is visible.',
    'textContent shows every character as plain text. That is why it is safe for names typed by visitors.'],
  scene:{title:'From text to page',frames:[
    {n:1,say:'The list is empty.',d:'<ul></ul>'},
    {n:3,say:'A new li is made. It is not on the page yet.',v:{item:'an empty li, not on the page'}},
    {n:4,say:'textContent stores every character as text. No b element is made.',v:{item:'li with the text <b>Asha</b>'}},
    {n:5,say:'append puts it on the page. The visitor sees the tags as ordinary text.',d:'<ul><li class="hit">&lt;b&gt;Asha&lt;/b&gt;</li></ul>',v:{item:'on the page'}},
    {n:4,say:'For comparison: innerHTML would read the text as HTML. With text from a visitor that is dangerous.',d:'<ul><li class="hit"><b>Asha</b></li></ul>'}]}
});
predictQuestion('javascript','Scope and closures',{
  code:`function makeCounter() {
  let count = 0;
  return () => ++count;
}
const a = makeCounter();
const b = a;
a();
console.log(b());`,
  ask:'a was called once. What does b() print?',
  answers:['1','2','undefined'],correct:1,prints:['2'],
  why:['That would need a second call to makeCounter. b = a copies nothing: it is the same function.',
    'b is another name for the same function, so both calls raise the same count.',
    'The arrow function returns ++count, which is a number.']
});
predictQuestion('javascript','this, call and bind',{
  code:`const lead = {
  name: "Asha",
  hello() { return "Hi " + this.name; },
};
const other = { name: "Mia", hello: lead.hello };
console.log(other.hello());`,
  ask:'The method was written inside lead. What does other.hello() print?',
  answers:['Hi Asha','Hi undefined','Hi Mia'],correct:2,prints:['Hi Mia'],
  why:['this does not remember where the method was written. bind would be needed for that.',
    'That happens when there is no object before the dot. Here there is one: other.',
    'this is the object before the dot at the moment of the call, and that is other.']
});
predictQuestion('javascript','Destructuring, spread and rest',{
  code:`const lead = { name: "Asha", address: { city: "Pune" } };
const copy = { ...lead };
copy.address.city = "Mumbai";
console.log(lead.address.city);`,
  ask:'The copy moved to Mumbai. Which city does the original lead have?',
  answers:['Mumbai','Pune','undefined'],correct:0,prints:['Mumbai'],
  why:['Spread copies one level. Both objects still share the same address object.',
    'That is what people expect from a copy, but the nested address was shared, not copied.',
    'lead still has its address. Nothing was removed.']
});
predictQuestion('javascript','Array methods: map, filter, reduce and friends',{
  code:`const scores = [40, 80, 95];
console.log(scores.find(score => score > 50));`,
  ask:'Two scores are above 50. What does find return?',
  answers:['80 and 95 in an array','80','95'],correct:1,prints:['80'],
  why:['filter returns every match in an array. find returns one item.',
    'find stops at the first item that passes the test and returns the item itself.',
    '95 passes too, but find has already stopped at 80. It does not look for the best match.']
});
predictQuestion('javascript','Optional chaining and nullish coalescing',{
  code:`const lead = { name: "Asha", address: null };
console.log(lead.address?.city);`,
  ask:'address is null. What does lead.address?.city print?',
  answers:['null','It throws a TypeError','undefined'],correct:2,prints:['undefined'],
  why:['The chain does stop at null, but the result of a stopped chain is always undefined.',
    'lead.address.city would throw. The ?. is there to prevent that.',
    'When the value before ?. is null or undefined, the whole expression becomes undefined.']
});
predictQuestion('javascript','Modules: import and export',{
  file:'two files',
  code:`// counter.js
export let count = 0;
export function add() { count++; }

// app.js
import { count, add } from "./counter.js";
add();
console.log(count);`,
  ask:'app.js imports count and then calls add(). What does it print?',
  answers:['1','0','It throws, because imports are read-only'],correct:0,
  why:['An import is a live view of the exported variable, so app.js sees the new value.',
    'An import is not a copy taken at the start. It follows the variable in counter.js.',
    'app.js cannot assign to count itself. Here counter.js changes its own variable, which is allowed.'],
  scene:{title:'One variable, two files',nodes:['app.js','counter.js'],frames:[
    {n:6,say:'Before app.js runs, counter.js is loaded and run once.',m:['app.js','counter.js','import']},
    {n:2,say:'count starts at 0. app.js gets a view of it, not a copy.',m:['counter.js','app.js','count, add'],v:{'count in counter.js':0,'count seen by app.js':0}},
    {n:7,say:'app.js calls add.',m:['app.js','counter.js','add()']},
    {n:3,say:'counter.js changes its own variable. app.js sees the new value at once.',m:['counter.js','counter.js','count++'],v:{'count in counter.js':1,'count seen by app.js':1}},
    {n:8,say:'So 1 is printed.',m:['app.js','app.js','log count'],o:['1']}]}
});
predictQuestion('javascript','Classes',{
  code:`class Lead {
  constructor() { this.label = this.describe(); }
  describe() { return "Lead"; }
}
class HotLead extends Lead {
  describe() { return "Hot lead"; }
}
console.log(new HotLead().label);`,
  ask:'The parent constructor calls describe(). Which version runs?',
  answers:['Neither: HotLead needs its own constructor','Hot lead','Lead'],correct:1,prints:['Hot lead'],
  why:['A child class without a constructor gets one that calls the parent automatically.',
    'this is the new HotLead even while the parent constructor runs, so its own describe is found first.',
    'The call is written in Lead, but the method is looked up on the actual object, a HotLead.']
});
predictQuestion('javascript','Promises',{
  code:`Promise.reject(new Error("offline"))
  .catch(() => "saved copy")
  .then(value => console.log("Got " + value));`,
  ask:'The promise fails. What does this print?',
  answers:['Nothing: then is skipped after a failure','Got offline','Got saved copy'],correct:2,prints:['Got saved copy'],
  why:['then is skipped only until a catch handles the failure. This one comes after the catch.',
    'The catch ignores the error and returns a different value.',
    'catch handles the failure, and whatever it returns becomes the value for the next then.']
});
predictQuestion('javascript','async and await',{
  code:`async function load() {
  console.log("start");
  await null;
  console.log("loaded");
}
load();
console.log("after");`,
  ask:'In which order do the three words print?',
  answers:['start, loaded, after','start, after, loaded','after, start, loaded'],correct:1,prints:['start','after','loaded'],
  why:['await pauses load, not the code that called it. Nobody waited for load().',
    'load runs until its first await. The caller then continues, and load finishes afterwards.',
    'An async function starts running straight away. It is not postponed until later.']
});
predictQuestion('javascript','fetch and JSON',{
  code:`const lead = { name: "Asha", phone: undefined, score: null };
console.log(JSON.stringify(lead));`,
  ask:'What text would be sent to the server?',
  answers:['{"name":"Asha","score":null}','{"name":"Asha","phone":undefined,"score":null}','{"name":"Asha"}'],correct:0,prints:['{"name":"Asha","score":null}'],
  why:['JSON has null but no undefined, so stringify leaves the phone field out.',
    'undefined is not valid JSON. The field disappears instead.',
    'null is a real JSON value, so score stays.']
});
predictQuestion('javascript','Error handling',{
  code:`function load() {
  try {
    return "data";
  } finally {
    console.log("cleanup");
  }
}
console.log(load());`,
  ask:'The function returns inside try. What prints, and in which order?',
  answers:['data','data, cleanup','cleanup, data'],correct:2,prints:['cleanup','data'],
  why:['return does not skip finally. It runs whichever way the try block ends.',
    'Both lines do print. finally runs before the caller receives the value, so cleanup comes first.',
    'finally runs on the way out of the function. The caller gets "data" after that.']
});
predictQuestion('javascript','The event loop',{
  code:`setTimeout(() => console.log("timer"), 0);

Promise.resolve().then(() => {
  console.log("first");
  Promise.resolve().then(() => console.log("second"));
});`,
  ask:'A promise callback queues another promise callback. When does the timer print?',
  answers:['first, timer, second','first, second, timer','timer, first, second'],correct:1,prints:['first','second','timer'],
  why:['The timer does not get a turn in between. Callbacks added to the promise queue run in the same round.',
    'JavaScript empties the whole promise queue, including callbacks added on the way, before it runs a timer.',
    'A delay of 0 still means waiting until the current code and all promise callbacks are done.']
});
predictQuestion('javascript','Prototypes',{
  code:`function Lead(name) { this.name = name; }
Lead.prototype.status = "NEW";

const asha = new Lead("Asha");
const ravi = new Lead("Ravi");
asha.status = "CALLED";
console.log(ravi.status);`,
  ask:'status lives on the prototype. What is ravi.status after asha.status changes?',
  answers:['NEW','CALLED','undefined'],correct:0,prints:['NEW'],
  why:['Assigning creates a status on asha only. ravi still reads the one on the prototype.',
    'Reading goes up to the prototype, but assigning does not. It writes on the object itself.',
    'ravi has no status of its own, so the lookup continues to the prototype and finds one.']
});
predictQuestion('javascript','Iterators and generators',{
  code:`function* steps() {
  console.log("started");
  yield 1;
}
const run = steps();
console.log("created");
run.next();`,
  ask:'In which order do the two words print?',
  answers:['started, created','created','created, started'],correct:2,prints:['created','started'],
  why:['That is how a normal function behaves. Calling a generator runs none of its code yet.',
    'started does print, as soon as next() asks for the first value.',
    'Calling steps() only creates the iterator. Its code starts at the first next().']
});
predictQuestion('javascript','Proxy and Reflect',{
  code:`const target = { name: "Asha" };
const lead = new Proxy(target, {
  get(object, key) {
    return key in object ? object[key] : "missing";
  },
});
console.log(lead.phone);
console.log(target.phone);`,
  ask:'Neither object has a phone. What do the two lines print?',
  answers:['missing, missing','missing, undefined','undefined, undefined'],correct:1,prints:['missing','undefined'],
  why:['The trap belongs to the proxy. Reading target directly goes around it.',
    'Only reads through the proxy reach the get trap. The original object behaves as usual.',
    'The first read goes through the proxy, so the trap supplies "missing".']
});
predictQuestion('javascript','Memory and leaks',{
  code:`const cache = new Map();
let lead = { name: "Asha" };
cache.set("asha", lead);
lead = null;
console.log(cache.get("asha")?.name);`,
  ask:'lead is set to null. What does the cache still hold?',
  answers:['undefined','null','Asha'],correct:2,prints:['Asha'],
  why:['Setting a variable to null does not delete the object. The Map still points to it.',
    'The Map stored the object, not the variable, so changing the variable does not reach it.',
    'The Map keeps the object alive. That is how a cache leaks memory when nothing is ever deleted.']
});
predictQuestion('javascript','Design patterns',{
  code:`const handlers = [];
const on = fn => handlers.push(fn);
const emit = name => handlers.forEach(fn => fn(name));

emit("Asha");
on(name => console.log("email " + name));
emit("Ravi");`,
  ask:'The listener is added between two events. What prints?',
  answers:['email Ravi','email Asha, email Ravi','Nothing'],correct:0,prints:['email Ravi'],
  why:['Only listeners registered at that moment receive an event. The first one had none.',
    'Past events are not stored or replayed. This emitter forgets them at once.',
    'The second event comes after the listener was added, so it arrives.']
});
predictQuestion('javascript','Functional programming and immutability',{
  code:`const scores = [30, 10, 20];
const sorted = scores.sort();
console.log(scores.join(" "));`,
  ask:'The sorted result went into a new variable. What does scores contain now?',
  answers:['30 10 20','10 20 30','30 20 10'],correct:1,prints:['10 20 30'],
  why:['sort does not make a copy. toSorted() would leave scores alone.',
    'sort changes the original array and returns that same array. Both names show the sorted order.',
    'The order is ascending, and the original array did change.']
});
predictQuestion('javascript','Debounce and throttle',{
  code:`function debounce(fn, ms) {
  let timer;
  return value => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(value), ms);
  };
}
const search = debounce(text => console.log(text), 50);
search("r");
search("re");
search("react");`,
  ask:'Three quick calls go through debounce. What prints?',
  answers:['r','r, re, react','react'],correct:2,prints:['react'],
  why:['The first call is cancelled by the second. Keeping the first call is closer to throttle.',
    'That is what happens without debounce. Each new call cancels the waiting one.',
    'Every call clears the previous timer, so only the last one survives the pause.']
});
predictQuestion('javascript','Regular expressions',{
  code:`const phone = /\\d{10}/;
console.log(phone.test("98765432101234"));`,
  ask:'The text has 14 digits. Does the 10-digit pattern accept it?',
  answers:['false','true','9876543210'],correct:1,prints:['true'],
  why:['Nothing in the pattern says the text must end after 10 digits. That needs ^ and $.',
    'Without ^ and $, the pattern only has to match somewhere in the text.',
    'match would return the digits it found. test answers only true or false.']
});

// Python. Code that needs a bundled package names it in packages, so Run can load it.
predictQuestion('python','Syntax refresh',{
  code:`for i in range(3):
    pass

print(i)`,
  ask:'The loop has finished. What does print(i) show?',
  answers:['3','It fails: i only exists inside the loop','2'],correct:2,prints:['2'],
  why:['range(3) gives 0, 1 and 2. It stops before 3.',
    'Python loops do not create their own scope. The variable stays after the loop.',
    'i keeps the last value it was given, and range(3) ends at 2.']
});
predictQuestion('python','Lists, dicts, tuples and sets',{
  code:`leads = ["Asha", "Ravi", "Meera"]
print(leads[1:2])`,
  ask:'What does the slice leads[1:2] contain?',
  answers:["['Ravi']","['Ravi', 'Meera']",'Ravi'],correct:0,prints:["['Ravi']"],
  why:['A slice starts at the first number and stops before the second, so only index 1 is included.',
    'The end number is not included. leads[1:3] would give both names.',
    'leads[1] gives the name itself. A slice always gives a list, even with one item.']
});
predictQuestion('python','Strings and f-strings',{
  code:`name = "asha"
name.upper()
print(name)`,
  ask:'name.upper() ran on the line before. What does this print?',
  answers:['ASHA','asha','None'],correct:1,prints:['asha'],
  why:['upper() returns a new string, and this code never stores it. name = name.upper() would work.',
    'Strings never change. The capital version was created and then thrown away.',
    'name was not reassigned, so it still holds the original text.']
});
predictQuestion('python','Files and with',{
  code:`from pathlib import Path

path = Path("notes.txt")
path.write_text("first\\n")

with open(path, "w") as file:
    file.write("second\\n")

print(path.read_text().strip())`,
  ask:'The file already holds one line. What does it hold after the with block?',
  answers:['second','first, second','first'],correct:0,prints:['second'],
  why:['Mode "w" empties the file as soon as it opens, so only the new text remains.',
    'Mode "a" adds to the end. Mode "w" starts again from an empty file.',
    'The write did succeed. It replaced the old content.']
});
predictQuestion('python','Virtual environments and pip',{
  file:'terminal',
  code:`python -m venv .venv
.venv\\Scripts\\activate
pip install requests
deactivate
python -c "import requests"`,
  ask:'requests was never installed outside .venv. What happens on the last line?',
  answers:['It works, because pip installs for the whole computer','It works until you close the terminal','ModuleNotFoundError'],correct:2,
  why:['With the environment active, pip installs into .venv only.',
    'deactivate switches back to the main Python at once. Closing the terminal changes nothing.',
    'After deactivate you are using the main Python again, and requests lives only inside .venv.'],
  scene:{title:'Where does the package go?',frames:[
    {n:1,say:'A new folder gets its own Python with its own packages.',v:{'python is':'the main Python','Packages in .venv':[],'Main packages':[]}},
    {n:2,say:'activate makes python and pip mean the ones inside .venv.',v:{'python is':'.venv'}},
    {n:3,say:'pip installs into the active environment.',v:{'Packages in .venv':['requests']}},
    {n:4,say:'deactivate switches back. The package stays in .venv.',v:{'python is':'the main Python'}},
    {n:5,say:'The main Python looks in its own packages and finds nothing.',o:["ModuleNotFoundError: No module named 'requests'"]}]}
});
predictQuestion('python','Comprehensions',{
  code:`numbers = [1, 2, 3, 4]
print([n * 10 for n in numbers if n % 2])`,
  ask:'What does this list contain?',
  answers:['[20, 40]','[10, 30]','[1, 3]'],correct:1,prints:['[10, 30]'],
  why:['n % 2 is 0 for even numbers, and 0 counts as false, so they are left out.',
    'n % 2 is 1 for odd numbers, and 1 counts as true. Those are kept and multiplied.',
    'Those numbers do pass the test, but each one is multiplied by 10 before it goes into the list.']
});
predictQuestion('python','Function arguments',{
  code:`def add_tag(tag, tags=[]):
    tags.append(tag)
    return tags

add_tag("hot")
print(add_tag("new"))`,
  ask:'Neither call passes a list. What does the second call return?',
  answers:["['new']","['new', 'hot']","['hot', 'new']"],correct:2,prints:["['hot', 'new']"],
  why:['That would need a fresh list for each call. Use tags=None and create the list inside.',
    'It is one shared list, but append adds to the end, so hot comes first.',
    'The default list is created once, when def runs. Every call without a list shares it.']
});
predictQuestion('python','Classes and OOP',{
  code:`class Lead:
    count = 0

    def __init__(self):
        self.count += 1

Lead()
Lead()
print(Lead.count)`,
  ask:'Two leads were created. What is Lead.count?',
  answers:['0','2','1'],correct:0,prints:['0'],
  why:['self.count += 1 reads the class value, then stores the result on the object. The class stays at 0.',
    'Lead.count += 1 would do that. self.count creates a separate value on each object.',
    'Each object does have its own count of 1, but this line asks the class.']
});
predictQuestion('python','Exceptions',{
  code:`try:
    print("start")
    int("seven")
    print("converted")
except ValueError:
    print("bad number")
else:
    print("all good")`,
  ask:'int("seven") raises a ValueError. What prints?',
  answers:['start, converted, bad number','start, bad number','start, bad number, all good'],correct:1,prints:['start','bad number'],
  why:['Python leaves the try block at the line that fails, so converted never prints.',
    'The error jumps straight to except. else runs only when nothing went wrong.',
    'else is for the case without an error. finally is the part that always runs.']
});
predictQuestion('python','Modules and packages',{
  file:'two files',
  code:`# report.py
print("loading report")

# main.py
import report
import report
print("ready")`,
  ask:'main.py imports the same module twice. What prints when you run it?',
  answers:['loading report, loading report, ready','ready','loading report, ready'],correct:2,
  why:['Python remembers loaded modules. The second import reuses the first one.',
    'Importing a module runs its top-level code, and that includes the print.',
    'The file runs once, on the first import. After that Python hands back the stored module.'],
  scene:{title:'Import it twice',nodes:['main.py','Python','report.py'],frames:[
    {n:5,say:'main.py asks for report.',m:['main.py','Python','import report'],v:{'Loaded modules':[]}},
    {n:2,say:'Python has not loaded it yet, so it runs the file from top to bottom.',m:['Python','report.py','run the file'],o:['loading report']},
    {n:5,say:'It remembers the result.',m:['report.py','Python','module report'],v:{'Loaded modules':['report']}},
    {n:6,say:'The second import finds report in the list. The file does not run again.',m:['main.py','Python','import report']},
    {n:7,say:'The program goes on.',m:['main.py','main.py','print'],o:['ready']}]}
});
predictQuestion('python','Type hints',{
  code:`def double(n: int) -> int:
    return n * 2

print(double("ab"))`,
  ask:'The hint says int, but the call passes text. What happens?',
  answers:['A TypeError when double is called','An error before anything runs','abab'],correct:2,prints:['abab'],
  why:['Python does not check hints during a call. The function runs with whatever it receives.',
    'A separate checker such as mypy would report it. Python itself starts normally.',
    'Hints are notes for people and tools. Text times 2 is valid Python and repeats the text.']
});
predictQuestion('python','Calling APIs with requests',{
  code:`import requests

response = requests.get("https://api.example.com/leads/999", timeout=10)
print("done")`,
  ask:'The server answers 404 Not Found. What does requests.get do?',
  answers:['Raises an exception, so done never prints','Returns the response, and done prints','Returns None, and done prints'],correct:1,
  why:['It raises for network problems and timeouts. A 404 is still an answer. Call raise_for_status() to raise for it.',
    'Any answer from the server counts as a completed request. You must check the status yourself.',
    'You get a normal Response object. Its status_code is 404.'],
  scene:{title:'An answer is an answer',nodes:['Your code','Server'],frames:[
    {n:3,say:'The request goes out. The program waits here, at most 10 seconds for each reply.',m:['Your code','Server','GET /leads/999']},
    {n:3,say:'The server answers that it has no such lead.',m:['Server','Your code','404 Not Found']},
    {n:3,say:'For requests this worked: an answer came back. You get a normal Response.',m:['Your code','Your code','status_code is 404'],v:{response:'<Response [404]>'}},
    {n:4,say:'So the program goes on.',m:['Your code','Your code','print'],o:['done']},
    {n:3,say:'response.raise_for_status() after line 3 would turn the 404 into an exception.',m:['Your code','Your code','raise_for_status()']}]}
});
predictQuestion('python','Testing with pytest',{
  file:'test_leads.py',
  code:`import pytest

@pytest.fixture
def leads():
    return ["Asha"]

def test_add(leads):
    leads.append("Ravi")
    assert len(leads) == 2

def test_count(leads):
    assert len(leads) == 1`,
  ask:'test_add changes the list. What does pytest report for the two tests?',
  answers:['2 passed','1 passed, 1 failed','2 failed'],correct:0,
  why:['pytest calls the fixture again for every test, so each one starts with a fresh list.',
    'That would happen if both tests shared one list. By default a fixture is created again for each test.',
    'Both start with one name. test_add adds a second, exactly as it expects.'],
  scene:{title:'A fresh list for each test',frames:[
    {n:7,say:'test_add has a parameter called leads. pytest looks for a fixture with that name.',v:{'Test 1':'running'}},
    {n:5,say:'The fixture runs and returns a list.',v:{leads:['Asha']}},
    {n:8,say:'The test adds a name.',v:{leads:['Asha','Ravi']}},
    {n:9,say:'Two names. The test passes, and its list is thrown away.',v:{'Test 1':'passed'}},
    {n:5,say:'For the second test the fixture runs again and makes a new list.',v:{'Test 2':'running',leads:['Asha']}},
    {n:12,say:'One name, as expected.',v:{'Test 2':'passed'},o:['2 passed']}]}
});
predictQuestion('python','Data work with pandas',{
  packages:['pandas'],
  code:`import pandas as pd

leads = pd.DataFrame({
    "name": ["Asha", "Ravi", "Meera"],
    "score": [80, 40, 95],
})
hot = leads[leads["score"] >= 80]
print(list(hot.index))`,
  ask:'Filtering keeps Asha and Meera. What are their row labels now?',
  answers:['[0, 1]','[0, 2]',"['Asha', 'Meera']"],correct:1,prints:['[0, 2]'],
  why:['Filtering does not renumber rows. reset_index(drop=True) would give 0 and 1.',
    'Each row keeps the label it had in the original table, and Meera was row 2.',
    'Names are an ordinary column here. Labels are numbers unless you set another index.']
});
predictQuestion('python','Decorators',{
  code:`def announce(fn):
    print("decorating")
    return fn

@announce
def greet():
    print("hello")

print("ready")`,
  ask:'greet is never called. What prints?',
  answers:['ready','ready, decorating','decorating, ready'],correct:2,prints:['decorating','ready'],
  why:['The body of greet does not run, but the decorator itself does.',
    'The decorator does not wait for a call. It runs at the @ line, before ready.',
    '@announce runs as soon as Python defines greet, whether or not greet is ever called.']
});
predictQuestion('python','Generators',{
  code:`squares = (n * n for n in [1, 2, 3])
print(sum(squares))
print(sum(squares))`,
  ask:'The same generator is summed twice. What prints?',
  answers:['14, 0','14, 14','14, then an error'],correct:0,prints:['14','0'],
  why:['The first sum uses up every value. The second finds nothing left, and the sum of nothing is 0.',
    'A list would do that. A generator gives each value once.',
    'An empty generator is not an error. It ends at once, which makes this bug easy to miss.']
});
predictQuestion('python','Context managers',{
  code:`class Door:
    def __enter__(self):
        print("open")

    def __exit__(self, *error):
        print("close")
        return True

with Door():
    raise ValueError("stuck")
print("after")`,
  ask:'The block raises an error, and __exit__ returns True. What prints?',
  answers:['open, then the program stops with ValueError','open, close, after','open, close, then the program stops with ValueError'],correct:1,prints:['open','close','after'],
  why:['__exit__ runs even when the block fails, so close prints too.',
    'Returning True tells Python the error has been dealt with, so the program continues.',
    'That happens when __exit__ returns nothing or False. True hides the error.']
});
predictQuestion('python','Async with asyncio',{
  code:`import asyncio

async def load():
    print("loading")

async def main():
    job = load()
    print("waiting")
    await job

asyncio.run(main())`,
  ask:'load() is called before the print. What prints, and in which order?',
  answers:['loading, waiting','waiting','waiting, loading'],correct:2,prints:['waiting','loading'],
  why:['A normal function would do that. Calling an async function does not start its code.',
    'The last line of main awaits the job, so it does run.',
    'load() only creates a coroutine. Its code starts when you await it.']
});
predictQuestion('python','Concurrency: threads, processes and the GIL',{
  canRun:false,
  code:`import time
from concurrent.futures import ThreadPoolExecutor

def wait(seconds):
    time.sleep(seconds)
    return seconds

with ThreadPoolExecutor() as pool:
    print(list(pool.map(wait, [0.3, 0.1, 0.2])))`,
  ask:'The second job finishes first. In what order does map return the results?',
  answers:['[0.1, 0.2, 0.3]','[0.3, 0.1, 0.2]','A different order on every run'],correct:1,prints:['[0.3, 0.1, 0.2]'],
  why:['That is the order in which they finish. as_completed() gives results that way.',
    'map returns results in the order of the inputs, however long each job takes.',
    'The jobs overlap, but map puts the results back in input order every time.']
});
predictQuestion('python','Building APIs with FastAPI',{
  code:`from fastapi import FastAPI

app = FastAPI()

@app.get("/leads/{lead_id}")
def get_lead(lead_id: int):
    return {"id": lead_id}`,
  ask:'A client requests /leads/abc. What does it get back?',
  answers:['{"id": "abc"}','A 500 server error','A 422 error, and get_lead never runs'],correct:2,
  why:['FastAPI uses the int hint. It converts the value or rejects it, and never passes the text through.',
    'A 500 means your own code crashed. The request is rejected before it reaches your function.',
    'FastAPI checks the value against the int hint first and explains the problem to the client.'],
  scene:{title:'Before your function runs',nodes:['Client','FastAPI','get_lead'],frames:[
    {n:5,say:'A request with a number.',m:['Client','FastAPI','GET /leads/7']},
    {n:6,say:'The hint says int, so the text "7" becomes the number 7.',m:['FastAPI','get_lead','lead_id = 7']},
    {n:7,say:'Your function answers.',m:['get_lead','Client','200 {"id": 7}']},
    {n:5,say:'Now a request with letters.',m:['Client','FastAPI','GET /leads/abc']},
    {n:6,say:'"abc" cannot become an int. FastAPI answers itself, and get_lead never runs.',m:['FastAPI','Client','422 not a valid integer','bad']}]}
});
predictQuestion('python','Databases with SQLAlchemy',{
  packages:['sqlite3','sqlalchemy'],
  code:`from sqlalchemy import create_engine, text

engine = create_engine("sqlite://")
with engine.connect() as db:
    db.execute(text("CREATE TABLE leads (name TEXT)"))
    db.commit()
    db.execute(text("INSERT INTO leads VALUES ('Asha')"))

with engine.connect() as db:
    print(db.execute(text("SELECT COUNT(*) FROM leads")).scalar())`,
  ask:'There is no commit after the INSERT. How many rows does the second block count?',
  answers:['0','1','None'],correct:0,prints:['0'],
  why:['Leaving the block without a commit rolls the INSERT back. engine.begin() would commit for you.',
    'The INSERT ran without an error, but uncommitted work is undone when the block ends.',
    'COUNT(*) always returns a number. For an empty table it is 0.']
});
predictQuestion('python','Packaging a project',{
  file:'pyproject.toml',
  code:`[project]
name = "leads-tool"
version = "0.1.0"

[project.scripts]
leads-report = "leads_tool.report:main"`,
  ask:'The package is installed. What happens when you type leads-report?',
  answers:['Python runs a file called leads-report.py','It calls main() in leads_tool/report.py','Nothing: you must type python first'],correct:1,
  why:['No such file is needed. The name on the left is only the command.',
    'The part before the colon is the module, and the part after it is the function to call.',
    'pip creates a real command for each entry in project.scripts.'],
  scene:{title:'From command to function',nodes:['Terminal','leads-report','leads_tool/report.py'],frames:[
    {n:6,say:'When the package is installed, pip reads this line and creates a small program called leads-report.',m:['leads-report','leads-report','created by pip']},
    {n:6,say:'You type the name.',m:['Terminal','leads-report','leads-report']},
    {n:6,say:'The part before the colon says which module to import.',m:['leads-report','leads_tool/report.py','import leads_tool.report']},
    {n:6,say:'The part after it says which function to call.',m:['leads-report','leads_tool/report.py','main()']}]}
});
predictQuestion('python','Big O: count the work',{
  code:`def count_pairs(items):
    comparisons = 0
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            comparisons += 1
    return comparisons

print(count_pairs(range(20)))`,
  ask:'10 items need 45 comparisons. How many do 20 items need?',
  answers:['90','450','190'],correct:2,prints:['190'],
  why:['That would be true if the work grew in step with the list. Here every new item is compared with all the others.',
    'Ten times the work is too much. Doubling the list multiplies these pairs by about four.',
    'Twice the items means about four times the pairs: 20 × 19 / 2.']
});
predictQuestion('python','Lists and prefix sums',{
  code:`def prefix_sums(values):
    totals = [0]
    for value in values:
        totals.append(totals[-1] + value)
    return totals

totals = prefix_sums([2, 5, 1, 4])
print(totals[3] - totals[1])`,
  ask:'The values are [2, 5, 1, 4]. What is totals[3] - totals[1]?',
  answers:['6','10','8'],correct:0,prints:['6'],
  why:['It adds indexes 1 and 2, which are 5 and 1. Like a slice, it stops before index 3.',
    'That also includes the 4 at index 3. totals[3] covers only the first three values.',
    'That starts from the beginning. Subtracting totals[1] removes the first value, 2.']
});
predictQuestion('python','Hash maps and sets: frequency counting',{
  code:`ids = [7, 3, 7, 7]
print(len(ids) - len(set(ids)))`,
  ask:'7 appears three times. What does this subtraction give?',
  answers:['3','2','1'],correct:1,prints:['2'],
  why:['That is how often 7 appears. One of those three is the original, not a repeat.',
    'The list has 4 items and the set has 2 different ones, so 2 items are repeats.',
    'Only one value repeats, but it repeats twice. The subtraction counts extra items, not values.']
});
predictQuestion('python','Stacks: matching brackets',{
  code:`def balanced(text):
    stack = []
    matching = {")": "(", "]": "["}
    for char in text:
        if char in "([":
            stack.append(char)
        elif char in matching:
            if not stack or stack.pop() != matching[char]:
                return False
    return not stack

print(balanced("([)]"))`,
  ask:'Every bracket in "([)]" has a partner. What does balanced return?',
  answers:['True','It fails with an IndexError','False'],correct:2,prints:['False'],
  why:['Counting partners is not enough. They must also close in the right order.',
    'The not stack test comes before pop, so it never pops from an empty list.',
    'The first closing bracket is ), but the last one opened was [. The order is wrong.']
});
predictQuestion('python','Queues with collections.deque',{
  code:`from collections import deque

queue = deque(["Mia", "Zoe"])
queue.append("Bo")
queue.popleft()
queue.appendleft("Ana")
print(list(queue))`,
  ask:'Who is in the queue at the end, from front to back?',
  answers:["['Ana', 'Zoe', 'Bo']","['Zoe', 'Bo', 'Ana']","['Ana', 'Mia', 'Zoe']"],correct:0,prints:["['Ana', 'Zoe', 'Bo']"],
  why:['Bo joins the back, Mia leaves from the front, and Ana goes in at the front.',
    'append would put Ana at the back. appendleft puts the name at the front.',
    'popleft removes the first name, Mia. pop would have removed Bo.']
});
predictQuestion('python','Linked lists: reverse a chain',{
  code:`class Node:
    def __init__(self, value, next_node=None):
        self.value = value
        self.next = next_node

def reverse(head):
    previous = None
    while head is not None:
        following = head.next
        head.next = previous
        previous, head = head, following
    return previous

first = Node("A", Node("B", Node("C")))
reverse(first)
print(first.value, first.next)`,
  ask:'The result of reverse was not stored. What does first look like now?',
  answers:['C, with B after it','A None','A, with B after it'],correct:1,prints:['A None'],
  why:['first still names the A node. The new start of the chain is what reverse returned.',
    'A is now the last node, so nothing follows it. Without the returned value you have lost B and C.',
    'reverse changes the nodes themselves, so the link from A to B is gone.']
});
predictQuestion('python','Two pointers on a sorted list',{
  code:`def has_pair(values, target):
    left, right = 0, len(values) - 1
    while left < right:
        total = values[left] + values[right]
        if total == target:
            return True
        if total < target:
            left += 1
        else:
            right -= 1
    return False

print(has_pair([8, 1, 3], 4))`,
  ask:'1 + 3 makes 4, but the list is not sorted. What does has_pair return?',
  answers:['True','It fails with an error','False'],correct:2,prints:['False'],
  why:['The pair exists, but the pointers never land on it. The method relies on sorted order.',
    'Nothing checks the order, so there is no error. You get a wrong answer instead.',
    '8 + 3 and 8 + 1 are both too big, so right moves down until the search ends without trying 1 + 3.']
});
predictQuestion('python','Sliding windows: best consecutive total',{
  code:`def best_window(values, width):
    total = sum(values[:width])
    best = total
    for i in range(width, len(values)):
        total += values[i] - values[i - width]
        best = max(best, total)
    return best

print(best_window([-5, -2, -9], 2))`,
  ask:'Every number is negative. What is the best total of two neighbours?',
  answers:['-7','0','-2'],correct:0,prints:['-7'],
  why:['-5 + -2 is -7, and -2 + -9 is -11. The larger of the two is -7.',
    'That would happen if best started at 0. It starts with the first real window.',
    '-2 is the best single number, but a window here always holds two.']
});
predictQuestion('python','Binary search: first matching index',{
  code:`def first_index(values, target):
    lo, hi = 0, len(values)
    while lo < hi:
        mid = (lo + hi) // 2
        if values[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo

print(first_index([2, 4, 4, 4, 9], 4))`,
  ask:'The first midpoint is index 2, and it holds a 4. Which index is returned?',
  answers:['2','1','3'],correct:1,prints:['1'],
  why:['The code does not stop at a match. It keeps looking to the left for an earlier one.',
    'On a match hi moves to mid, so the search continues left and ends at the first 4.',
    'That is the last 4. The search moves left on a match, not right.']
});
predictQuestion('python','Stable sorting with Python keys',{
  code:`leads = [("Asha", 80), ("Ravi", 95), ("Mia", 80)]
ranked = sorted(leads, key=lambda lead: lead[1], reverse=True)
print([name for name, score in ranked])`,
  ask:'Asha and Mia both have 80. What is the order with reverse=True?',
  answers:["['Ravi', 'Mia', 'Asha']","['Asha', 'Mia', 'Ravi']","['Ravi', 'Asha', 'Mia']"],correct:2,prints:["['Ravi', 'Asha', 'Mia']"],
  why:['reverse=True flips the comparison, not the ties. Equal items keep their original order.',
    'That is the order from lowest to highest. reverse=True puts 95 first.',
    'Ravi has the highest score. The tie keeps its original order, and Asha came before Mia.']
});
predictQuestion('python','Trees: iterative depth-first traversal',{
  code:`def walk(root):
    result, stack = [], [root]
    while stack:
        node = stack.pop()
        if node is None:
            continue
        value, left, right = node
        result.append(value)
        stack.extend([left, right])
    return result

tree = ("A", ("B", None, None), ("C", None, None))
print(" ".join(walk(tree)))`,
  ask:'This version pushes the left child first. In which order are the nodes visited?',
  answers:['A C B','A B C','B A C'],correct:0,prints:['A C B'],
  why:['A stack returns the last item pushed. Right went in last, so C comes out before B.',
    'Pushing left first does not mean visiting it first. For A B C, push the right child first.',
    'Each node is added to the result before its children, so A is always first.']
});
predictQuestion('python','Graphs: breadth-first shortest paths',{
  code:`from collections import deque

def distances(graph, start):
    queue = deque([start])
    distance = {start: 0}
    while queue:
        node = queue.popleft()
        for neighbor in graph[node]:
            if neighbor not in distance:
                distance[neighbor] = distance[node] + 1
                queue.append(neighbor)
    return distance

graph = {"A": ["B", "D"], "B": ["C"], "C": ["D"], "D": []}
print(distances(graph, "A")["D"])`,
  ask:'D can be reached as A, B, C, D or directly from A. What distance is stored?',
  answers:['3','1','2'],correct:1,prints:['1'],
  why:['That is the long way round. The search finds D from A first and never replaces that value.',
    'The search visits everything one step away before going further, so the shortest route is found first.',
    'No route to D takes exactly two steps in this graph.']
});
predictQuestion('python','Heaps and priority queues',{
  code:`import heapq

waiting = []
heapq.heappush(waiting, (1, "Zoe"))
heapq.heappush(waiting, (1, "Bo"))
print(heapq.heappop(waiting)[1])`,
  ask:'Zoe arrived first, and both have priority 1. Who is served first?',
  answers:['Zoe','It fails, because the priorities are equal','Bo'],correct:2,prints:['Bo'],
  why:['A heap does not remember arrival order. Store an arrival number next to the priority to keep it.',
    'Equal priorities are fine. Python goes on to compare the next value in each pair.',
    'The priorities tie, so Python compares the names, and "Bo" comes before "Zoe".']
});
predictQuestion('python','Recursion and backtracking: subsets',{
  code:`def subsets(items):
    result, chosen = [], []

    def visit(i):
        if i == len(items):
            result.append(chosen)
            return
        visit(i + 1)
        chosen.append(items[i])
        visit(i + 1)
        chosen.pop()

    visit(0)
    return result

print(subsets(["a", "b"]))`,
  ask:'This version appends chosen without .copy(). What is returned?',
  answers:['[[], [], [], []]',"[[], ['b'], ['a'], ['a', 'b']]","[['a', 'b'], ['a', 'b'], ['a', 'b'], ['a', 'b']]"],correct:0,prints:['[[], [], [], []]'],
  why:['All four entries are the same list, and the pops have emptied it by the end.',
    'That is the result with .copy(), which saves the list as it is at that moment.',
    'The entries are indeed all the same list, but pop has removed everything by the end.']
});
predictQuestion('python','Greedy algorithms: interval scheduling',{
  code:`def schedule(meetings):
    chosen = []
    for start, end in sorted(meetings):
        if not chosen or start >= chosen[-1][1]:
            chosen.append((start, end))
    return chosen

print(len(schedule([(1, 9), (2, 3), (4, 5)])))`,
  ask:'This version sorts by start time, not end time. How many meetings does it choose?',
  answers:['2','1','3'],correct:1,prints:['1'],
  why:['Two would fit, with (2, 3) and (4, 5). Sorting by end time finds them.',
    'The meeting from 1 to 9 starts first, gets picked, and blocks the two short ones.',
    'The long meeting overlaps both of the others, so all three can never fit.']
});
predictQuestion('python','Dynamic programming: minimum coin count',{
  code:`def min_coins(coins, amount):
    unreachable = amount + 1
    best = [0] + [unreachable] * amount
    for total in range(1, amount + 1):
        for coin in coins:
            if coin <= total:
                best[total] = min(best[total], best[total - coin] + 1)
    return -1 if best[amount] == unreachable else best[amount]

print(min_coins([4, 5], 8))`,
  ask:'The coins are 4 and 5. How many are needed to make 8?',
  answers:['-1','3','2'],correct:2,prints:['2'],
  why:['Taking the biggest coin first leaves 3, which cannot be paid. This method also tries the other coin.',
    'Three coins make at least 12 here, which is more than 8.',
    'best[8] builds on best[4], which is 1, so 4 + 4 needs two coins.']
});
