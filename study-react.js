// Strict TSX for the same isolated preview and local React runtime as course labs.
// Each timeline describes one illustrative interaction, independent of the live component.
const reactStudyExamples = {
  layout: {
    aim:'Follow the two passes needed to display a measurement before paint.',
    why:'A popover may need the measured width of a label to choose a position. Render creates a proposal. After React writes the node, the layout effect can read its width and correct the UI before paint. Keep this work short.',
    code:`export default function Measure() {
  const element = React.useRef<HTMLDivElement>(null);
  const [wide, toggle] = React.useState(false);
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    setWidth(element.current!.getBoundingClientRect().width);
  }, [wide]);
  return <div>
    <div ref={element} style={{width: wide ? 160 : 80, background:"#efddec"}}>{width}px</div>
    <button onClick={() => toggle(v => !v)}>Resize</button>
  </div>;
}`,
    output:'The bar starts at 80px. Resize changes both the bar and its text to 160px.',
    tryIt:'Resize the bar. Check that the label follows the new width.',
    options:['First mount','Click Resize after mount'],
    lanes:['Phase','Box width','State','Visible label'],
    frames(wide) {
      const start=wide?'80':'0', final=wide?'160':'80';
      return [
        [9,'Calculate the proposed label using the current state.','render',wide?'80':'none',start,wide?'80px':''],
        [9,'Commit the node with its new CSS width. The browser has not painted this update.','DOM commit',final,start,wide?'80px':''],
        [6,'Read the box and queue its measured width.','layout effect',final,start+' → '+final,wide?'80px':''],
        [9,'The second render supplies the corrected label before repaint.','paint',final,final,final+'px']
      ];
    },
    compare:[['useLayoutEffect','Read layout and make pre-paint corrections'],['useEffect','Synchronize external work that need not block paint']],
    mistake:'Reading layout repeatedly while writing styles can force extra layout calculations. Group reads and writes. The dependency here tracks the button only. Observe the box if other changes can resize it.',
    interview:['Can a layout effect measure during server rendering?','There is no browser layout on the server. Render a useful fallback and measure after a client commit if necessary.'],
    task:['Change the wide width to 180. Which dependency needs to change when the width comes from a prop?', 'The effect must respond to every reactive input that can change the measurement.', 'Include the width prop as well as wide. If external CSS determines the size, use a ResizeObserver and disconnect on cleanup.'],
    source:'https://react.dev/reference/react/useLayoutEffect'
  },
  ids: {
    aim:'Connect two repeated labels to the correct form controls.',
    why:'A page may render billing and delivery fields together. A hard-coded ID can connect both labels to the first field. A per-instance ID keeps accessible names and descriptions paired with the right input.',
    code:`function Field({ label }: {label: string}) {
  const id = React.useId();
  return <div>
    <label htmlFor={id}>{label}</label>
    <input id={id} aria-describedby={id + "-hint"} />
    <small id={id + "-hint"}> Include city</small>
  </div>;
}
export default function Addresses() {
  return <><Field label="Billing" /><Field label="Delivery" /></>;
}`,
    output:'Clicking Billing focuses the first input. Clicking Delivery focuses the second. Each input has its own help text.',
    tryIt:'Click each label and watch which input receives focus.',
    options:['Two useId calls','Reuse the same hard-coded ID'],
    lanes:['Instance','Label target','Input ID','Click Delivery'],
    frames(shared) {
      const next=shared?'A':'B';
      return [
        [10,'Mount two separate Field instances. A and B stand for opaque IDs.','both','','',''],
        [4,'Connect the first label.','Billing','A','A',''],
        [5,shared?'A duplicate ID makes the association ambiguous.':'The second instance has its own ID.','Delivery',next,next,''],
        [4,'A label resolves its for attribute against document IDs.','Delivery',next,next,shared?'first field':'second field']
      ];
    },
    compare:[['useId','Connect elements in a rendered interface'],['Data key','Identify sibling records during reconciliation']],
    mistake:'Random IDs created during every render can disagree during hydration. Keep the same component tree on server and client. Avoid depending on the exact generated characters.',
    interview:['Can one ID label several related fields?', 'Use one generated prefix with distinct suffixes for each unique element. The related attributes must refer to the resulting IDs.'],
    task:['Add a second help message for each field.', 'aria-describedby accepts space-separated IDs.', 'Add a second small with id + "-format". Reference both generated IDs separated by a space. Verify each instance resolves to its own descriptions.'],
    source:'https://react.dev/reference/react/useId'
  },
  handle: {
    aim:'Give a parent a focus operation without exposing the input node.',
    why:'A checkout form needs to focus its first incomplete field. Keep typing local to the browser while supporting that specific command. This React 18 example uses forwardRef. In React 19 a function component can receive ref as a prop.',
    code:`type Handle = { focus(): void };
const Field = React.forwardRef<Handle>((props, ref) => {
  const input = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => ({
    focus: () => input.current?.focus()
  }), []);
  return <input aria-label="Course" ref={input} defaultValue="CSS" />;
});
export default function Form() {
  const field = React.useRef<Handle>(null);
  return <><Field ref={field} />
    <button onClick={() => field.current?.focus()}>Focus course</button></>;
}`,
    output:'Edit CSS and press Focus course. Your typed text remains and the input receives focus.',
    tryIt:'Type a course name and select Focus course.',
    options:['Mounted field','Field removed before parent command'],
    lanes:['Child','Public handle','Input value','Focus'],
    frames(removed) {
      return [
        [7,'The browser initializes the uncontrolled input once.','mounted','pending','CSS',''],
        [4,'Publish just the method defined in the handle.','mounted','focus()','CSS',''],
        [7,'Typing updates the DOM without a controlled value prop.','mounted','focus()','React','input'],
        [12,removed?'Unmount clears the ref. Optional chaining prevents a method call.':'The parent calls the exposed method.',removed?'removed':'mounted',removed?'null':'focus()',removed?'':'React',removed?'button':'input']
      ];
    },
    compare:[['defaultValue','Sets the starting value of an uncontrolled input'],['value with onChange','React state supplies each new value']],
    mistake:'A handle with an empty dependency list can capture obsolete props. Include any reactive inputs used to construct the handle. Express declarative state such as visibility with props.',
    interview:['Does changing a ref force a render?', 'No. A ref is mutable storage. Use state when the component needs to display a value as it changes.'],
    task:['Expose a second method for reading the current text.', 'Read the element when the method runs.', 'Add read(): string to Handle and read: () => input.current?.value ?? "" to the returned object. A form submission can also read named inputs using FormData.'],
    source:'https://react.dev/reference/react/useImperativeHandle'
  },
  external: {
    aim:'Inspect the subscription, read and notification steps for a shared seat counter.',
    why:'A non-React data source can live outside the component tree. Subscribers need an unsubscribe function and a stable view of current data. Two counters here read the same numeric snapshot, so equality is straightforward.',
    code:`let seats = 3;
const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
const read = () => seats;
function Count() {
  const n = React.useSyncExternalStore(subscribe, read);
  return <span>{n} seats </span>;
}
export default function Desk() {
  function reserve() {
    seats = Math.max(0, seats - 1);
    listeners.forEach(fn => fn());
  }
  return <><Count /><Count /><button onClick={reserve}>Reserve</button></>;
}`,
    output:'Both counters start at 3. Each reservation decreases both counts until they reach zero.',
    tryIt:'Reserve a seat and compare both subscribers.',
    options:['Reserve from 3','Reserve from 0'],
    lanes:['Store','Subscribers','Snapshot comparison','UI'],
    frames(empty) {
      const before=empty?'0':'3', after=empty?'0':'2';
      return [
        [9,'Both counters read the current snapshot.',before,'mounting','initial',before+' / '+before],
        [4,'Register a listener for each mounted counter.',before,'2','',''+before+' / '+before],
        [14,'The external store applies the reservation rule.',after,'2','pending',before+' / '+before],
        [15,'Notify listeners so React can check the snapshot.',after,'2',empty?'equal':'changed',before+' / '+before],
        [10,empty?'A stable snapshot requires no visible update.':'Both counters display the new value.',after,'2',empty?'equal':'changed',after+' / '+after]
      ];
    },
    compare:[['Component state','React owns the data and updates'],['External store','A separate owner exposes subscribe and getSnapshot']],
    mistake:'Returning a fresh object on every read creates an unstable snapshot. Cache immutable snapshots until data changes. Keep subscribe stable to avoid unnecessary resubscriptions.',
    interview:['What about server rendering?', 'Supply getServerSnapshot when rendering this subscription on the server. Transfer equivalent initial data for hydration. Keep request-specific server state separate.'],
    task:['Remove one Count. How many active subscriptions should remain after cleanup?', 'Follow the returned function from subscribe.', 'One. The removed subscriber deletes only its callback from the Set. Unmounting the last Count should leave an empty Set.'],
    source:'https://react.dev/reference/react/useSyncExternalStore'
  },
  classes: {
    aim:'Compare object updates with functional updates in a React class.',
    why:'An existing dashboard may contain class components. A class instance stores this.state and React calls render to calculate its UI. Two increments in one click need to compose against queued state. For new code React recommends function components.',
    code:`export default class Counter extends React.Component<{}, {n: number}> {
  state = { n: 0 };
  increment = () => {
    this.setState(s => ({ n: s.n + 1 }));
    this.setState(s => ({ n: s.n + 1 }));
  };
  render() {
    return <button onClick={this.increment}>Count {this.state.n}</button>;
  }
}`,
    output:'The button starts at Count 0 and moves to Count 2 on the first click.',
    tryIt:'Click the counter twice to reach 4.',
    options:['Functional updates','Both objects use the same count'],
    lanes:['Event','Queued work','Computed count','Button'],
    frames(objects) {
      const op=objects?'set 1':'add 1';
      return [
        [8,'Mount the initial instance.','mount','','0','Count 0'],
        [4,'The handler queues its first update.','click',op,'0','Count 0'],
        [5,'Both updates are queued before this handler returns.','click',op+', '+op,'0','Count 0'],
        [4,'Apply the first update.','process',op,'1','Count 0'],
        [5,objects?'The second object still assigns 1.':'The second updater receives the previous result.','process','',objects?'1':'2','Count 0'],
        [8,'Render and commit the resulting value.','commit','',objects?'1':'2',objects?'Count 1':'Count 2']
      ];
    },
    compare:[['Class setState','Shallowly merges a partial state object'],['useState setter','Replaces the stored value. Copy any sibling fields you need']],
    mistake:'Calling the handler while rendering can cause an update loop. Pass the handler itself to onClick. Use pure updater functions so React can retry work safely.',
    interview:['Which class methods own an external subscription?', 'Subscribe in componentDidMount. Adjust it in componentDidUpdate when inputs change and release it in componentWillUnmount.'],
    task:['Translate the click into a function component.', 'Use the functional setter twice.', 'Create const [n, setN] = React.useState(0). In the click handler call setN(v => v + 1) twice. The first click produces 2.'],
    source:'https://react.dev/reference/react/Component'
  },
  patterns: {
    aim:'Trace how a wrapper supplies data and a render prop chooses its presentation.',
    why:'An existing component library can inject course data into a reusable view. A wrapper decides where the data comes from. The render callback decides what to show. This example uses a fixed title so you can inspect those roles separately.',
    code:`type Props = { title: string };
function withCourse(View: React.ComponentType<Props>) {
  return function Course() { return <View title="React" />; };
}
function Panel({ draw }: {draw: () => React.ReactNode}) {
  const [open, set] = React.useState(false);
  return <div><button onClick={() => set(v => !v)}>Details</button>
    {open && draw()}</div>;
}
function Card({ title }: Props) {
  return <Panel draw={() => <strong>{title}</strong>} />;
}
export default withCourse(Card);`,
    output:'Initially the panel shows Details. Opening the panel renders React in bold.',
    tryIt:'Open and close the panel using Details.',
    options:['Open the panel','Close an open panel'],
    lanes:['Wrapper','Panel state','Render callback','Screen'],
    frames(close) {
      return [
        [13,'The wrapper factory creates a component type once.','Course','','',''],
        [3,'The enhanced component injects a title into Card.','title = React',close?'open':'closed','available',close?'Details React':'Details'],
        [7,'A click queues a toggle.','title = React',close?'closing':'opening','pending','Details'],
        [8,close?'Short circuit skips draw.':'Render calls draw to obtain the title element.','title = React',close?'closed':'open',close?'skipped':'draw() called',close?'Details':'Details React']
      ];
    },
    compare:[['Higher-order component','Wrap a component type and inject behavior'],['Render prop','Call a function to customize part of the output'],['Custom Hook','Share logic directly between function components']],
    mistake:'Building withCourse(Card) inside a parent render creates a new type on every render. Define it at module scope and verify that panel state survives unrelated parent updates.',
    interview:['Can the render callback call Hooks?', 'An ordinary callback is not a component. Return an element for a separate component if the custom content needs Hooks.'],
    task:['Keep the same wrapper and draw the title as emphasized text.', 'Change only the callback passed to Panel.', 'Use draw={() => <em>{title}</em>}. The toggle still lives inside Panel and the wrapper still owns the title.'],
    source:'https://react.dev/reference/react/cloneElement'
  },
  compound: {
    aim:'Let a trigger and a body cooperate without forcing one fixed layout.',
    why:'An FAQ can expose a parent, a button and a content region. Each group owns its open state. Context passes that value through optional structural wrappers. A real disclosure should also expose its expanded state to assistive technology.',
    code:`const Panel = React.createContext({open:false, toggle:()=>{}});
function Trigger() {
  const p = React.useContext(Panel);
  return <button aria-expanded={p.open} onClick={p.toggle}>Hint</button>;
}
function Body() {
  return React.useContext(Panel).open ? <p>Trace the queue.</p> : null;
}
function Group() {
  const [open, set] = React.useState(false);
  return <Panel.Provider value={{open, toggle:()=>set(v=>!v)}}>
    <Trigger /><div><Body /></div>
  </Panel.Provider>;
}
export default function Page() { return <><Group /><Group /></>; }`,
    output:'Two independent hints appear. Expanding one changes only that group’s body and aria-expanded value.',
    tryIt:'Open one hint and check that the other stays closed.',
    options:['Click the first hint','Click the second hint'],
    lanes:['Provider A','Provider B','Trigger state','Visible body'],
    frames(second) {
      return [
        [15,'Each group creates its own state.','closed','closed','false / false',''],
        [4,'The button reads the nearest provider.','closed','closed',second?'click B':'click A',''],
        [11,'Only the chosen provider changes its value.',second?'closed':'open',second?'open':'closed',second?'false / true':'true / false',''],
        [7,'The subscribed Body reads the new value.',second?'closed':'open',second?'open':'closed',second?'false / true':'true / false',second?'B':'A']
      ];
    },
    compare:[['Explicit props','Data dependencies are easy to see at the call site'],['Compound components','Flexible nesting and local coordination through context']],
    mistake:'A silent default toggle can hide a missing provider. In a reusable library use a nullable default and throw an informative error when a component is used outside its group.',
    interview:['Why might both panels rerender despite independent state?', 'A shared ancestor rendering can rerun children. A new provider value object can also notify subscribers. Measure the actual cause before optimizing.'],
    task:['Require exactly one hint to be open.', 'Who can see both groups?', 'Lift the selected group ID to Page. Each provider derives open by comparing its own ID with the shared selected ID.'],
    source:'https://react.dev/reference/react/useContext'
  },
  fiber: {
    aim:'Distinguish an urgent input from a list update that can wait.',
    why:'A course filter should reflect each keystroke immediately. The list can catch up. Fiber lets React organize work by component and priority. This timeline illustrates one possible schedule. A small list can finish without showing a pending state.',
    code:`export default function Search() {
  const [text, setText] = React.useState("");
  const [filter, setFilter] = React.useState("");
  const [pending, start] = React.useTransition();
  const rows = ["React","Redis","CSS"].filter(x => x.startsWith(filter));
  return <div><input aria-label="Filter" value={text} onChange={e => {
    const value = e.target.value;
    setText(value);
    start(() => setFilter(value));
  }} /><p>{pending ? "Updating" : rows.join(", ")}</p></div>;
}`,
    output:'Typing R eventually displays React, Redis. Typing Rea narrows the list to React.',
    tryIt:'Type R and then Rea. The small list may update immediately.',
    options:['Type R','Type Rea before the first transition finishes'],
    lanes:['Input','Render work','Priority','Committed result'],
    frames(again) {
      return [
        [8,'Queue the controlled input update outside the transition.','R','text R','urgent','React, Redis, CSS'],
        [9,'The callback runs immediately. The filter update is marked as a transition.','R','filter R','transition','Updating'],
        ...again?[[8,'New urgent input can supersede unfinished render work.','Rea','restart with Rea','urgent','Updating'],
          [9,'Queue the latest filter.','Rea','filter Rea','transition','Updating']]:[],
        [5,'Compute the matching rows during render.',again?'Rea':'R','calculate rows','transition','Updating'],
        [10,'Commit only the prepared result. Abandoned proposals have no DOM commit.',again?'Rea':'R','complete','commit',again?'React':'React, Redis']
      ];
    },
    compare:[['useTransition','Mark updates you schedule and observe pending status'],['useDeferredValue','Defer using a value received from elsewhere']],
    mistake:'Putting controlled input state inside a transition can break editing. Keep the input urgent. A large synchronous sort inside one component still blocks the thread. Partition expensive work or move it to a worker.',
    interview:['Does a transition run JavaScript on a second thread?', 'No. React can schedule and interrupt eligible render work. The transition callback itself runs on the current thread.'],
    task:['Replace the filter with a case-insensitive match.', 'Normalize both values consistently.', 'Use x.toLowerCase().startsWith(filter.toLowerCase()). Typing rea now returns React. Measure large-list performance separately.'],
    source:'https://react.dev/reference/react/useTransition'
  }
};
