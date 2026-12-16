// Marked questions and scenes for React and the other frameworks. Same shape as predict-questions.js.
// react: the recorder runs the snippet with real React in a browser and saves the page after each action.
//   steps: [line, action, sentence]. Actions: show, click:text, type:input number=text, wait:ms.
//   ends: the text on the page after the last action. prints: everything the snippet logs.
predictQuestion('react','Components and JSX',{
  code:`function badge() {
  return <b>Hot</b>;
}
function App() {
  return <p>Lead: <badge /></p>;
}`,
  ask:'The component name starts with a small letter. What does the page show?',
  answers:['Lead: Hot','Lead:','Nothing, because React stops with an error'],correct:1,
  why:['That needs <Badge />. The first letter decides whether React calls your function.',
    'A small letter means an HTML tag, so React creates an empty <badge> element and never calls the function.',
    'Unknown tags are allowed in HTML. React only warns in the console.'],
  react:{steps:[[4,'show','React calls App, because App starts with a capital letter. For <badge /> it creates an empty HTML tag instead, so Hot is missing.'],[1,'','badge() was never called. Rename it to Badge and use <Badge />.']],ends:'Lead:'}
});
predictQuestion('react','Props',{
  code:`function Row({ name, onCall }) {
  return <button onClick={onCall}>{name}</button>;
}
function App() {
  const [called, setCalled] = useState("nobody");
  return <div>
    <p>Called: {called}</p>
    <Row name="Asha" onCall={() => setCalled("Asha")} />
  </div>;
}`,
  ask:'You click the button inside Row. Which component’s state changes?',
  answers:['App','Row','Neither, because props cannot change'],correct:0,
  why:['App passed a function down. Calling it runs setCalled in App, and App renders again.',
    'Row has no state. It only calls the function it was given.',
    'Row cannot change its props, but it can call a function that asks the parent to change something.'],
  react:{steps:[[8,'show','App passes two props down: a name and a function.'],[2,'click:Asha','The click calls onCall, which is App’s function. App stores "Asha" and renders again, so the text above the button changes.']],ends:'Called: Asha Asha'}
});
predictQuestion('react','State with useState',{
  code:`function App() {
  const [count, setCount] = useState(0);
  function add() {
    setCount(count + 1);
    console.log(count);
  }
  return <button onClick={add}>Calls: {count}</button>;
}`,
  ask:'You click once. What does the console show?',
  answers:['1','0','undefined'],correct:1,prints:['0'],
  why:['setCount does not change the variable count. It asks React to call App again with a new value.',
    'count belongs to this render and stays 0. The next render gets a new count that is 1.',
    'count has had a value since the first render: the 0 given to useState.'],
  react:{steps:[[2,'show','First render. count is 0.'],[5,'click:Calls','setCount asks for a new render. The log runs before that, and count in this render is still 0. Then React calls App again, and the new count is 1.']],ends:'Calls: 1'}
});
predictQuestion('react','Handling events',{
  code:`function App() {
  function save(source) {
    console.log("saved by " + source);
  }
  return <button onClick={save("render")}>Save</button>;
}`,
  ask:'The page opens and nobody clicks. What happens?',
  answers:['Nothing until the button is clicked','It logs "saved by render" at once','React refuses the onClick value'],correct:1,prints:['saved by render'],
  why:['That needs onClick={() => save("render")}, which hands over a function instead of calling one.',
    'The brackets call save while the page is being drawn. Then onClick receives what save returned: undefined.',
    'undefined is accepted and simply means there is no handler.'],
  react:{steps:[[5,'show','While drawing, React has to work out the value of onClick. That calls save() right away.'],[5,'click:Save','Clicking does nothing. save() returned undefined, so the button has no handler.']],ends:'Save'}
});
predictQuestion('react','Lists and keys',{
  code:`function App() {
  const [names, setNames] = useState(["Asha", "Ravi"]);
  return <div>
    {names.map((name, i) =>
      <p key={i}>{name} <input /></p>)}
    <button onClick={() => setNames(["Ravi", "Asha"])}>
      Swap
    </button>
  </div>;
}`,
  ask:'You type "call back" next to Asha, then press Swap. Where is the note?',
  answers:['Next to Asha, on the second row','Next to Ravi, on the first row','It is gone'],correct:1,
  why:['That needs key={name}. The key has to belong to the person, not to the position.',
    'Key 0 stays on the first row, so React keeps that row’s input and only changes the name beside it.',
    'React reuses the inputs, so nothing is lost. The note ends up beside the wrong person.'],
  react:{steps:[[5,'show','Asha’s row has key 0 and Ravi’s has key 1.'],[5,'type:0=call back','A note is typed in Asha’s row. The input keeps it, React does not know about it.'],[6,'click:Swap','The order changes but the keys are still 0 and 1. React keeps both inputs where they are and only swaps the names. The note now belongs to Ravi.']],ends:'Ravi Asha Swap'}
});
predictQuestion('react','Conditional rendering',{
  code:`function App() {
  const leads = [];
  return <div>
    {leads.length && <p>You have leads</p>}
  </div>;
}`,
  ask:'The list is empty. What does the page show?',
  answers:['Nothing','0','false'],correct:1,
  why:['That needs leads.length > 0 && …, because React shows nothing for false.',
    '0 && … gives back 0. React skips false, null and undefined, but it shows numbers.',
    '&& returns the left value itself, which is 0 here. It does not turn it into false.'],
  react:{steps:[[2,'show','leads.length is 0. 0 && anything gives 0, and React prints the number 0 on the page.'],[4,'','Write leads.length > 0 && … so the left side is true or false.']],ends:'0'}
});
predictQuestion('react','Controlled forms',{
  code:`function App() {
  const [name, setName] = useState("Asha");
  return <input value={name} />;
}`,
  ask:'You type in the field. What happens?',
  answers:['The text stays "Asha"','The text changes as you type','The field becomes empty'],correct:0,
  why:['React puts the state’s value back after every key. Add onChange={e => setName(e.target.value)}.',
    'value ties the field to the state. The state has to change too, and nothing changes it here.',
    'React shows the value it was given, and that is still "Asha".'],
  react:{extra:'const Fixed=()=>{const [name,setName]=useState("Asha");return <input value={name} onChange={e=>setName(e.target.value)}/>};',
    steps:[[3,'show','value={name} means: always show what is in the state.'],[3,'type:0=Asha K','The learner types. No onChange updates the state, so React puts "Asha" back.'],[2,'','Add onChange={e => setName(e.target.value)} and the two stay in step.']]}
});
predictQuestion('react','useEffect',{
  code:`function App() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    console.log("start " + count);
    return () => console.log("stop " + count);
  }, [count]);
  return <button onClick={() => setCount(count + 1)}>
    {count}
  </button>;
}`,
  ask:'"start 0" was logged when the page opened. You click once. What is logged next?',
  answers:['start 1','start 1, stop 0','stop 0, start 1'],correct:2,
  prints:['start 0','stop 0','start 1'],shows:'stop 0, start 1',
  why:['The old effect is cleaned up as well. Without that, timers and listeners would pile up.',
    'The right two lines, but cleaning up comes first, so the old and new effect never overlap.',
    'React cleans up the old effect, which still remembers count as 0, and then runs the new one.'],
  react:{steps:[[4,'show','React draws the page first and then runs the effect.'],[5,'click:0','count is new, so the effect has to run again. First the old cleanup runs, then the new effect.']],ends:'1'}
});
predictQuestion('react','Custom hooks',{
  code:`function useCounter() {
  const [n, setN] = useState(0);
  return [n, () => setN(n + 1)];
}
function Counter({ label }) {
  const [n, add] = useCounter();
  return <button onClick={add}>{label}: {n}</button>;
}
function App() {
  return <p><Counter label="A" /> <Counter label="B" /></p>;
}`,
  ask:'You click A once. What do the two buttons show?',
  answers:['A: 1, B: 0','A: 1, B: 1','A: 0, B: 0'],correct:0,
  why:['Each call to useCounter creates its own state, so A and B count separately.',
    'A hook shares code, not data. To share the number, keep it in a common parent or a context.',
    'The click does call setN in A, and A renders again.'],
  react:{steps:[[10,'show','Two counters. Each one calls useCounter() and gets its own n.'],[3,'click:A','Only A’s n changes, so only A’s text changes.']],ends:'A: 1 B: 0'}
});
predictQuestion('react','Context',{
  code:`const User = createContext("guest");
function Name() {
  return <b>{useContext(User)}</b>;
}
function App() {
  return <div>
    <User.Provider value="Asha"><Name /></User.Provider>
    <Name />
  </div>;
}`,
  ask:'Name is used twice, once inside the Provider. What does the page show?',
  answers:['Asha and guest','Asha and Asha','Asha and an error'],correct:0,
  why:['The first Name finds the Provider above it. The second has none, so it gets the default value.',
    'The Provider only reaches components placed inside it.',
    'A missing Provider is not an error. useContext returns the default given to createContext.'],
  react:{steps:[[3,'show','Each Name looks upward for the nearest Provider. The first finds "Asha". The second finds none and uses the default, "guest".'],[7,'','Put the Provider around everything that needs the value, usually near the top of the app.']]}
});
predictQuestion('react','Routing with react-router',{
  code:`<Link to="/leads">Leads</Link>
<a href="/leads">Leads</a>`,
  file:'App.jsx',
  ask:'A half-written note is kept in React state. Which of the two loses it?',
  answers:['Link','a','Both'],correct:1,
  why:['Link changes the address and swaps the page content. Your program keeps running.',
    'A plain link makes the browser load a new page. Your program starts again and its state is gone.',
    'Link exists to avoid exactly this.'],
  scene:{title:'Follow both links',nodes:['Browser','React app','Server'],frames:[
    {n:1,say:'Click on Link. React Router stops the browser from loading a page.',m:['Browser','React app','click Link'],v:{Note:'call Asha',Address:'/'}},
    {n:1,say:'It changes the address and draws LeadsPage. The note is still there.',m:['React app','Browser','draw LeadsPage'],v:{Address:'/leads'}},
    {n:2,say:'Now a plain link. The browser asks the server for a whole new page.',m:['Browser','Server','GET /leads']},
    {n:2,say:'The server sends the page and the app starts from nothing. The note is lost.',m:['Server','Browser','index.html'],v:{Note:'empty'}},
    {n:2,say:'This also shows why the server must answer /leads: people open such addresses directly.',m:['Browser','React app','start again']}]}
});
predictQuestion('react','Server data with React Query',{
  code:`const [status, setStatus] = useState("NEW");
const { data } = useQuery({
  queryKey: ["leads"],
  queryFn: () => fetchLeads(status),
});`,
  ask:'The list shows NEW leads. You change status to "CALLED". What does the list show?',
  answers:['The CALLED leads','Nothing','Still the NEW leads'],correct:2,
  why:['That needs status in the key: ["leads", status].',
    'There is stored data under that key, so it is shown.',
    'The key is the label on the stored data. It did not change, so React Query hands back what it already has.'],
  scene:{title:'The key decides',nodes:['Component','Query cache','Server'],frames:[
    {n:3,say:'First render. There is nothing stored under ["leads"].',m:['Component','Query cache','["leads"]?'],v:{Stored:[]}},
    {n:4,say:'So the cache asks the server and keeps the answer.',m:['Query cache','Server','leads that are NEW'],v:{Stored:['["leads"] → NEW leads']}},
    {n:1,say:'status becomes "CALLED", but the key is the same. The cache sees no reason to ask again.',m:['Query cache','Component','NEW leads','bad']},
    {n:3,say:'With ["leads", status] the key changes as well.',m:['Component','Query cache','["leads", "CALLED"]?']},
    {n:4,say:'There is nothing under this key yet, so a request goes out.',m:['Query cache','Server','leads that are CALLED'],v:{Stored:['["leads", "NEW"]','["leads", "CALLED"]']}},
    {n:3,say:'Both lists are kept. Going back to NEW shows it at once.',m:['Query cache','Component','CALLED leads']}]}
});
predictQuestion('react','Forms with react-hook-form and zod',{
  code:`const schema = z.object({
  phone: z.string().regex(/^\\d{10}$/, "10 digits"),
});
const { register, handleSubmit, formState } =
  useForm({ resolver: zodResolver(schema) });

<form onSubmit={handleSubmit(save)}>`,
  ask:'Someone enters "12345" and presses Save. Is save called?',
  answers:['Yes, with the phone "12345"','Yes, with an error object','No'],correct:2,
  why:['handleSubmit checks the values first. Only valid data reaches save.',
    'Errors go to formState.errors. A second function can be given to handleSubmit to receive them.',
    'The check fails, so handleSubmit fills in the errors and moves the focus to the field.'],
  scene:{title:'What handleSubmit does',nodes:['Form','handleSubmit','save'],frames:[
    {n:7,say:'Pressing Save sends the values to handleSubmit, not to your function.',m:['Form','handleSubmit','phone: "12345"']},
    {n:2,say:'The schema needs 10 digits. This check fails.',m:['handleSubmit','handleSubmit','5 digits','bad']},
    {n:4,say:'The message goes back to the form. save is not called.',m:['handleSubmit','Form','errors.phone: 10 digits']},
    {n:7,say:'The learner corrects the number.',m:['Form','handleSubmit','phone: "5550100123"']},
    {n:7,say:'Now the check passes and save receives data it can trust.',m:['handleSubmit','save','{ phone }']}]}
});
predictQuestion('react','Component libraries: shadcn/ui and Radix',{
  code:`<Dialog>
  <DialogTrigger>New lead</DialogTrigger>
  <DialogContent>
    <DialogTitle>Create lead</DialogTitle>
    <input />
  </DialogContent>
</Dialog>`,
  ask:'You open this dialog and press Escape. Where is the keyboard focus?',
  answers:['At the top of the page','On the New lead button','Nowhere'],correct:1,
  why:['That is what happens with many home-made dialogs, and keyboard users lose their place.',
    'The library remembers what opened the dialog and puts the focus back there.',
    'Focus would fall back to the page only if nobody handled it. This library does.'],
  scene:{title:'Where the focus goes',frames:[
    {n:2,say:'The focus is on the button, and Enter opens the dialog.',v:{Focus:'New lead button',Dialog:'closed'}},
    {n:5,say:'The dialog opens and the focus moves inside it.',v:{Focus:'input',Dialog:'open'}},
    {n:3,say:'Tab stays inside the dialog. The page behind it cannot be reached.',v:{Focus:'close button'}},
    {n:2,say:'Escape closes it, and the focus returns to the button that opened it.',v:{Focus:'New lead button',Dialog:'closed'}}]}
});
predictQuestion('react','How rendering works',{
  code:`function Chart() {
  console.log("Chart");
  return <p>chart</p>;
}
function App() {
  const [n, setN] = useState(0);
  return <div>
    <button onClick={() => setN(n + 1)}>{n}</button>
    <Chart />
  </div>;
}`,
  ask:'Chart has no props and no state. You click the button once. How many times is "Chart" logged in total?',
  answers:['1','2','3'],correct:1,prints:['Chart','Chart'],shows:'2',
  why:['That is what memo(Chart) would give you. By default React calls every child again.',
    'Once at the start and once after the click. When a component renders, everything inside it renders too.',
    'One click causes one extra render, not two.'],
  react:{steps:[[9,'show','First render. React calls App, then Chart.'],[8,'click:0','App’s state changed, so React calls App again and Chart with it. On the page only the number is replaced, because Chart returned the same thing.']]}
});
predictQuestion('react','memo, useMemo and useCallback',{
  code:`const Row = memo(function Row({ onCall }) {
  console.log("Row");
  return <p onClick={onCall}>Asha</p>;
});
function App() {
  const [n, setN] = useState(0);
  return <div>
    <button onClick={() => setN(n + 1)}>{n}</button>
    <Row onCall={() => {}} />
  </div>;
}`,
  ask:'Row is wrapped in memo. You click the button once. Is Row called again?',
  answers:['No, because memo prevents it','Yes, because memo only works with state','Yes, because onCall is a new function'],correct:2,prints:['Row','Row'],shows:'Yes, because onCall is a new function',
  why:['memo skips the call only when every prop is the same as last time.',
    'memo compares props. State inside Row would work as usual.',
    'The arrow function is created anew in each render, so the prop is different. useCallback keeps the same one.'],
  react:{steps:[[9,'show','First render. Row receives a function.'],[9,'click:0','App runs again and creates a new function. memo compares it with the old one, sees a difference, and calls Row.']]}
});
predictQuestion('react','Global state with zustand',{
  code:`const useStore = create(() => ({ theme: "light", leads: 4 }));

function Count() {
  const { leads } = useStore();
  return <p>{leads}</p>;
}`,
  ask:'Only theme changes in the store. Does Count render again?',
  answers:['Yes, because it subscribes to the whole store','No, because it only uses leads','Yes, because every component renders again'],correct:0,
  why:['Use useStore(s => s.leads). Then only a change in leads causes a render.',
    'It uses only leads, but it asked for everything. useStore() without a selector returns the whole store.',
    'Only components that use the store are told, and only when the part they asked for changes.'],
  scene:{title:'Who gets told?',nodes:['Store','useStore()','useStore(s => s.leads)'],frames:[
    {n:4,say:'Two components listen. One asked for everything, the other for leads only.',v:{theme:'light',leads:4}},
    {n:1,say:'theme changes. The whole store is a new object.',v:{theme:'dark'}},
    {n:4,say:'The first component asked for the whole store, so it renders, although leads is still 4.',m:['Store','useStore()','changed']},
    {n:4,say:'The second compares 4 with 4 and does nothing.',m:['Store','Store','leads is still 4']},
    {n:1,say:'A new lead arrives. Now both have a reason to render.',m:['Store','useStore(s => s.leads)','leads: 5'],v:{leads:5}}]}
});
predictQuestion('react','Code splitting with lazy and Suspense',{
  code:`const Reports = lazy(() => import("./Reports"));

<Suspense fallback={<p>Loading…</p>}>
  {open && <Reports />}
</Suspense>`,
  ask:'open is false when the page loads. When is the Reports file downloaded?',
  answers:['When the page loads','When Reports is first shown','When lazy() runs'],correct:1,
  why:['That is what a normal import at the top of the file would do.',
    'React calls the import only when it has to draw Reports. Until then the visitor does not pay for it.',
    'lazy only stores the function. It does not call it.'],
  scene:{title:'Load it when it is needed',nodes:['Page','React','Server'],frames:[
    {n:1,say:'The page starts. lazy() keeps the import function for later.',m:['Page','React','open is false'],v:{Downloaded:['app.js'],Showing:'nothing yet'}},
    {n:4,say:'The learner opens the reports. React needs the component now.',m:['Page','React','open is true']},
    {n:1,say:'React calls the import, and the request goes out.',m:['React','Server','GET Reports.js']},
    {n:3,say:'While waiting, Suspense shows the fallback.',m:['React','Page','Loading…'],v:{Showing:'Loading…'}},
    {n:4,say:'The file is here. React replaces the fallback with the real page.',m:['Server','React','Reports.js'],v:{Downloaded:['app.js','Reports.js'],Showing:'Reports'}}]}
});
predictQuestion('react','Testing components',{
  code:`render(<SaveButton />);

screen.getByRole("button", { name: "Save" }).click();
expect(screen.getByText("Saved")).toBeVisible();`,
  ask:'You rename the state variable inside SaveButton. The page works as before. What does this test do?',
  answers:['It still passes','It fails, because the inside changed','It has to be rewritten'],correct:0,
  why:['It checks what a person sees and does. You can rearrange the inside freely.',
    'The test never looks inside. It uses the button’s name and the text on the page.',
    'You would rewrite it only if the label or the result changed for the user.'],
  scene:{title:'What the test can see',nodes:['Test','Page','Component'],frames:[
    {n:1,say:'render draws the component on a test page.',m:['Component','Page','[Save]']},
    {n:3,say:'The test looks for a button called Save, like a person would.',m:['Test','Page','button "Save"?']},
    {n:3,say:'It clicks. The component changes its state, and the test does not see how.',m:['Page','Component','click']},
    {n:4,say:'The page now says Saved, and that is all the test checks.',m:['Component','Page','Saved']},
    {n:4,say:'Rename the state or rewrite the component: if the page behaves the same, the test passes.',m:['Test','Page','"Saved"? ✓']}]}
});
predictQuestion('react','Next.js: App Router and server components',{
  file:'app/leads/page.jsx',
  code:`export default function Page() {
  const [open, setOpen] = useState(false);
  return <button onClick={() => setOpen(true)}>Open</button>;
}`,
  ask:'This file has no "use client" line. What happens?',
  answers:['The button works as usual','The button shows but does nothing','Next.js reports an error'],correct:2,
  why:['Files in app/ run on the server unless they say otherwise, and there are no clicks on a server.',
    'You never get that far. The build stops first.',
    'useState needs a browser. Next.js tells you to add "use client". Put it in a small file with just the button.'],
  scene:{title:'Where each part runs',nodes:['Server','Browser'],frames:[
    {n:1,say:'The page runs on the server. It can read the database directly.',m:['Server','Server','read leads, draw the page']},
    {n:2,say:'State and clicks need a browser, so useState here is an error.',m:['Server','Server','useState: not on the server','bad']},
    {n:3,say:'Move the button to its own file that starts with "use client". The page sends finished HTML.',m:['Server','Browser','HTML for the page and the button']},
    {n:3,say:'Only the button’s code is sent along.',m:['Server','Browser','OpenButton.js']},
    {n:3,say:'Now the click works, and the rest of the page needed no JavaScript.',m:['Browser','Browser','click: open']}]}
});
predictQuestion('react','Accessibility in components',{
  code:`function App() {
  const [open, setOpen] = useState(true);
  return open && <div role="dialog">
    <span onClick={() => setOpen(false)}>✕</span>
    <p>Create lead</p>
  </div>;
}`,
  ask:'Someone uses only the keyboard. Can they close this dialog with the ✕?',
  answers:['Yes, with Tab and Enter','Only with Escape','No'],correct:2,
  why:['A span cannot receive focus, so Tab skips it. A <button> gives you focus, Enter and Space for free.',
    'Nothing here listens for Escape. You have to add that yourself.',
    'Use <button aria-label="Close">✕</button>, and close on Escape as well.'],
  react:{extra:'const Good=()=>{const [open,setOpen]=useState(true);return open&&<div role="dialog"><button aria-label="Close" onClick={()=>setOpen(false)}>✕</button><p>Create lead</p></div>};',app:'Good',
    steps:[[4,'show','This is the corrected version, with a real button. Tab reaches it, and a screen reader says "Close, button".'],[4,'click:Close','Enter or Space presses it, and the dialog closes. The span in the code can do none of this.']]}
});
predictQuestion('react','useReducer',{
  code:`function reducer(state, action) {
  if (action.type === "added") {
    state.count = state.count + 1;
    return state;
  }
  return state;
}
function App() {
  const [state, dispatch] = useReducer(reducer, { count: 0 });
  return <button onClick={() => dispatch({ type: "added" })}>
    Calls: {state.count}
  </button>;
}`,
  ask:'You click the button once. What does it say?',
  answers:['Calls: 1','Calls: 0','Nothing, because React stops with an error'],correct:1,
  why:['The number in the object did change, but React was not told about it. Return { count: state.count + 1 } to get this.',
    'The reducer returned the same object. React sees no difference and leaves the page alone.',
    'Changing the old object is allowed by JavaScript. It fails silently, which makes it hard to find.'],
  react:{steps:[[9,'show','First render. The state is one object with count 0.'],[3,'click:Calls','The reducer writes 1 into the old object and returns that same object. React compares the two, finds no difference and keeps the page.'],[4,'','Return { count: state.count + 1 } instead. A new object tells React to draw again.']],ends:'Calls: 0'}
});
predictQuestion('react','Error boundaries and portals',{
  code:`class Boundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <p>No chart</p> : this.props.children;
  }
}
function Chart({ broken }) {
  if (broken) throw new Error("bad data");
  return <p>12 calls</p>;
}
function App() {
  const [broken, setBroken] = useState(false);
  return <main>
    <h1>Leads</h1>
    <Boundary><Chart broken={broken} /></Boundary>
    <button onClick={() => setBroken(true)}>Break</button>
  </main>;
}`,
  ask:'You click Break and Chart throws an error. What is left on the page?',
  answers:['The heading, “No chart” and the button','Only “No chart”','An empty page'],correct:0,
  why:['Only the part inside the boundary is replaced. The heading and the button are outside it.',
    'That happens when one boundary is around the whole app.',
    'That happens when there is no boundary at all. React then removes everything.'],
  react:{steps:[[16,'show','First render. Chart works, so the boundary shows its child.'],[9,'click:Break','Chart throws while rendering. React looks upward and finds Boundary, which switches to its fallback. The rest of the page stays.']],ends:'Leads No chart Break'}
});
predictQuestion('react','Concurrent rendering and transitions',{
  code:`function App() {
  const [text, setText] = useState("A");
  const later = useDeferredValue(text);
  console.log(text + " / " + later);
  return <div>
    <input value={text} onChange={e => setText(e.target.value)} />
    <p>Results for {later}</p>
  </div>;
}`,
  ask:'The first render logs "A / A". You change the text to "AB". What is logged next?',
  answers:['AB / AB','A / A, then AB / AB','AB / A, then AB / AB'],correct:2,prints:['A / A','AB / A','AB / AB'],shows:'AB / A, then AB / AB',
  why:['That is one render with both values. useDeferredValue splits it in two, so the input does not wait.',
    'The typed text is never held back. Only the deferred copy is late.',
    'React first renders with the new text and the old copy, so the input updates at once. Then it renders again with the new copy.'],
  react:{steps:[[4,'show','First render. Both values are "A".'],[4,'type:0=AB','App runs twice. The first run has the new text and the old copy, so the input is ready quickly. The second run brings the copy up to date.'],[3,'','If you type again before the second run ends, React drops it and starts over with the newest text.']]}
});
predictQuestion('react','Server rendering and hydration',{
  code:`const serverHtml = "<button>Save</button>";
function Save() {
  const [done, setDone] = useState(false);
  return <button onClick={() => setDone(true)}>{done ? "Saved" : "Save"}</button>;
}
function App() {
  const box = useRef(null);
  const hydrate = () => ReactDOM.hydrateRoot(box.current, <Save />);
  return <div>
    <div ref={box} dangerouslySetInnerHTML={{ __html: serverHtml }} />
    <button onClick={hydrate}>Load JavaScript</button>
  </div>;
}`,
  ask:'The first button came from the server. You click it before you click Load JavaScript. What does it say?',
  answers:['Saved','Save','Nothing, the button disappears'],correct:1,
  why:['For that, React must have connected setDone to the button. This happens during hydration.',
    'It is only HTML so far. Nobody is listening for the click.',
    'The server’s HTML stays. Hydration keeps it as well.'],
  react:{steps:[[10,'show','The server’s HTML is on the page. You can see the button, but it is only HTML.'],[1,'click:Save','Nothing happens. No click handler is connected yet.'],[8,'click:Load','hydrateRoot renders Save, finds the same button already there, keeps it and adds the click handler.'],[4,'click:Save','Now the click reaches React and the text changes.']],ends:'Saved Load JavaScript'}
});
predictQuestion('react','Actions and forms in React 19',{
  code:`const [leads, setLeads] = useState(["Asha"]);
const [shown, showEarly] = useOptimistic(leads, (now, name) => [...now, name]);

async function add(form) {
  const name = form.get("name");
  showEarly(name);
  const ok = await saveOnServer(name);
  if (ok) startTransition(() => setLeads(now => [...now, name]));
}

<form action={add}> … </form>
<ul>{shown.map(name => <li key={name}>{name}</li>)}</ul>`,
  file:'LeadBoard.jsx',
  ask:'You add Ravi, but the server refuses and ok is false. What does the list show in the end?',
  answers:['Only Asha','Asha and Ravi','Nothing'],correct:0,
  why:['The early value lasts only while the Action runs. After that the list shows leads again, and leads never changed.',
    'Ravi is visible for a moment. He stays only if setLeads adds him to the real list.',
    'leads still holds Asha. Nothing removed that entry.'],
  scene:{title:'An early result, then the real one',nodes:['Form','List','Server'],frames:[
    {n:11,say:'You press the button. React collects the fields and calls add.',m:['Form','Form','name: Ravi'],v:{leads:['Asha'],shown:['Asha']}},
    {n:6,say:'showEarly puts Ravi on the page before the server has answered.',m:['Form','List','Ravi'],v:{shown:['Asha','Ravi']}},
    {n:7,say:'The request is on its way. The Action is still running, so Ravi stays visible.',m:['Form','Server','save Ravi']},
    {n:7,say:'The server refuses. ok is false.',m:['Server','Form','refused','bad'],v:{ok:'false'}},
    {n:8,say:'The if is skipped, so the real list does not change. The Action ends here.',v:{leads:['Asha']}},
    {n:12,say:'React drops the early value and shows leads again. You wrote no code to undo it.',m:['Form','List','leads'],v:{shown:['Asha']}}]}
});

predictQuestion('course-react','Give a component memory',{
  code:`"use client";
import { useState } from "react";

export default function SeatCounter() {
  const [seats, setSeats] = useState(1);
  return <button onClick={() => setSeats(n => n + 1)}>
    Seats: {seats}
  </button>;
}`,
  react:{app:'SeatCounter',steps:[[5,'show','First render. useState(1) gives seats the value 1.'],[6,'click:Seats','The click asks React to add 1 to the stored value. React calls SeatCounter again, and this time useState returns 2.'],[6,'click:Seats','And once more. React remembers the value between calls. The component itself starts from the top each time.']],ends:'Seats: 3'}
});
predictQuestion('course-react','Derive a filtered list during render',{
  code:`function App() {
  const titles = ["React", "TypeScript", "CSS"];
  const [query, setQuery] = useState("");
  const [visible] = useState(titles.filter(t => t.includes(query)));
  return <div>
    <input value={query} onChange={e => setQuery(e.target.value)} />
    <p>{visible.join(", ")}</p>
  </div>;
}`,
  ask:'You type "Type". What does the list show?',
  answers:['TypeScript','React, TypeScript, CSS','Nothing'],correct:1,
  why:['That needs visible to be worked out in every render, without useState.',
    'useState uses its argument only in the first render, when query was empty. The list never changes after that.',
    'The stored list from the first render is still there.'],
  react:{steps:[[4,'show','First render. query is empty, so all three titles are stored.'],[4,'type:0=Type','query changes and App runs again, but useState returns the list it stored at the start.'],[4,'','Write const visible = titles.filter(…) instead. One state variable is enough.']],ends:'React, TypeScript, CSS'}
});
predictQuestion('course-react','Split a Next.js page at its interactive boundary',{
  file:'app/course/page.jsx',
  code:`"use client";
import Chart from "./BigChart";
import SaveButton from "./SaveButton";

export default function Page() {
  return <main><Chart /><SaveButton /></main>;
}`,
  ask:'Only SaveButton reacts to clicks. What does the first line cost?',
  answers:['Nothing, it is only a label','BigChart’s code is sent to the browser too','The page is no longer drawn on the server'],correct:1,
  why:['It marks a border. Everything this file imports ends up on the browser side.',
    'Move "use client" into SaveButton. Then the chart’s code stays on the server.',
    'Client components are drawn on the server for the first view as well. The cost is the extra download.'],
  scene:{title:'Move the border',nodes:['Server','Browser'],frames:[
    {n:1,say:'"use client" at the top: the page and everything it imports belong to the browser.',v:{'Sent to the browser':['page.js','BigChart.js','SaveButton.js']}},
    {n:6,say:'All of it is downloaded, although only one button needs it.',m:['Server','Browser','HTML and 3 files']},
    {n:3,say:'Move the line into SaveButton. The page and the chart now stay on the server.',v:{'Sent to the browser':['SaveButton.js']}},
    {n:6,say:'The visitor sees the same page and downloads much less.',m:['Server','Browser','HTML and 1 file']}]}
});
predictQuestion('course-react-advanced','Preserve identity when sorting a list',{
  code:`function App() {
  const [names, setNames] = useState(["Ravi", "Asha"]);
  return <div>
    {names.map(name =>
      <p key={name}>{name} <input /></p>)}
    <button onClick={() => setNames(["Asha", "Ravi"])}>
      Sort
    </button>
  </div>;
}`,
  react:{steps:[[5,'show','The key is the name, so it belongs to the person.'],[5,'type:0=call back','A note is typed next to Ravi.'],[6,'click:Sort','React finds the same keys in a new order and moves the whole row. The note stays with Ravi.']]}
});
predictQuestion('course-react-advanced','Compose queued state changes',{
  code:`function App() {
  const [count, setCount] = useState(0);
  function addTwo() {
    setCount(count + 1);
    setCount(count + 1);
  }
  return <button onClick={addTwo}>{count}</button>;
}`,
  ask:'You click once. What does the button show?',
  answers:['0','1','2'],correct:1,
  why:['The click does cause a new render.',
    'count is 0 in both lines, so both say "make it 1". setCount(c => c + 1) would use the waiting value.',
    'That needs the updater form, where the second call sees the result of the first.'],
  react:{steps:[[2,'show','count is 0 in this render.'],[4,'click:0','Both calls read the same count, 0. They both ask for 1, so the result is 1, not 2.'],[4,'','With setCount(c => c + 1) twice, the first gives 1 and the second gives 2.']],ends:'1'}
});
predictQuestion('course-react-advanced','Profile a list before memoizing it',{
  code:`function App() {
  const [dark, setDark] = useState(false);
  const [query] = useState("a");
  const visible = useMemo(() => {
    console.log("filter");
    return ["Asha", "Ravi"].filter(n => n.includes(query));
  }, [query]);
  return <button onClick={() => setDark(!dark)}>
    {dark ? "dark" : "light"} {visible.length}
  </button>;
}`,
  ask:'You switch the theme once. How many times is "filter" logged in total?',
  answers:['1','2','0'],correct:0,prints:['filter'],shows:'1',
  why:['The theme is not in [query], so React hands back the stored list.',
    'That is what happens without useMemo. Every render would filter again.',
    'The first render has to do the work once.'],
  react:{steps:[[5,'show','First render. The filter runs and its result is stored with query = "a".'],[7,'click:light','The theme changes and App runs again. query is still "a", so the stored list is used and nothing is logged.']],ends:'dark 2'}
});
predictQuestion('course-online-react','Render a component from data',{
  code:`function CourseCard({ title, lessons }) {
  return <article>
    <h2>{title}</h2>
    <p>{lessons} lessons</p>
  </article>;
}

export default function App() {
  return <CourseCard title="Modern CSS" lessons={3} />;
}`,
  react:{steps:[[9,'show','React calls App. App asks for a CourseCard with two props, so React calls CourseCard next.'],[3,'','{title} and {lessons} were replaced with the values that were passed in.']]}
});
predictQuestion('course-online-react','Update the screen with state',{
  code:`import { useState } from "react";

export default function Enroll() {
  const [seats, setSeats] = useState(0);
  return <button onClick={() => setSeats(seats + 1)}>
    Seats taken: {seats}
  </button>;
}`,
  react:{app:'Enroll',steps:[[4,'show','First render. seats is 0.'],[5,'click:Seats','setSeats(0 + 1) stores 1 and React calls Enroll again. Only the text in the button is replaced.'],[5,'click:Seats','This render’s seats is 1, so the next click stores 2.']],ends:'Seats taken: 2'}
});
predictQuestion('course-online-react','Render a list with stable keys',{
  code:`function CourseList() {
  const [courses, setCourses] = useState([
    { id: "css", title: "Modern CSS" },
    { id: "ts", title: "TypeScript" }
  ]);
  const add = () => setCourses([{ id: "js", title: "JavaScript" }, ...courses]);
  return <div><button onClick={add}>Add on top</button><ul>
    {courses.map(course => <li key={course.id}>{course.title}</li>)}
  </ul></div>;
}`,
  react:{app:'CourseList',steps:[[8,'show','One li per course. Each has a key that belongs to the course.'],[6,'click:Add','React compares the keys. css and ts are already there, so it only inserts one new li and leaves the others alone.']]}
});
