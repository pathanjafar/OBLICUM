// Each model returns ordered [line, explanation, ...laneValues] snapshots.
// Only authored inputs are used. The displayed source is never evaluated by this player.
const studyExamples = {
  closures: {
    aim:'Predict which counter changes when an event handler runs twice.',
    why:'Think of a locker key. Two people can carry copies of one key, or use separate lockers. In code the retained object is a binding, so a later read sees its current value. A factory gives each cart its own count without global state.',
    code:`function makeCounter() {
  let count = 0;
  return () => ++count;
}
const A = makeCounter();
const B = makeCounter();
console.log(A(), A(), B());`,
    output:'1 2 1',
    options:['Separate counters','Replace line 6 with const B = A'],
    lanes:['Execution context','Global bindings','Captured count','Console'],
    stages:shared=>['Call factory','Bind count','Return A',shared?'Alias A':'Create B','Call A','Call A again','Call B'],
    frames(shared) {
      const b = shared ? 'B → α' : 'B → β';
      return [
        [5,'The script calls the factory. Its local environment is new.','Global → makeCounter','makeCounter','α uninitialized',''],
        [2,'Initialize the mutable count binding for this call.','Global → makeCounter','makeCounter','α = 0',''],
        [3,'Return a function with lexical access to α. The factory frame leaves the stack.','Global','A → α','α = 0',''],
        [6,shared?'Copy the function reference. No new environment is created.':'Call the factory again to allocate a second binding.','Global','A → α, '+b,shared?'α = 0':'α = 0, β = 0',''],
        [7,'Arguments evaluate left to right. The first call increments before returning.','Global → A','A → α, '+b,shared?'α = 1':'α = 1, β = 0',''],
        [7,'The second call reads the updated value.','Global → A','A → α, '+b,shared?'α = 2':'α = 2, β = 0',''],
        [7,'B increments the binding it captured. The log now has all three values.','Global','A → α, '+b,shared?'α = 3':'α = 2, β = 1',shared?'1 2 3':'1 2 1']
      ];
    },
    compare:[['Factory per cart','Independent counts, one environment per cart'],['Shared function','One total across all callers']],
    mistake:'Creating the counter inside every click resets it to zero. Construct it once when mounting each cart. Release long-lived listeners on teardown so captured objects can become unreachable.',
    interview:['Does a closure keep an entire call stack alive?','No. The executing frame can return. Reachable functions still have access to captured bindings. Engine storage strategies can vary.'],
    task:['Add a reset method that affects only cart A. What should A, B report after one click each and an A reset?', 'Return two functions from one factory invocation.', 'Return { click: () => ++count, reset: () => { count = 0 }, read: () => count }. After A.reset(), A.read() is 0 and B.read() is 1.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures'
  },
  'browser-loop': {
    aim:'Explain why a zero-delay timer can run after a promise registered later.',
    why:'The browser can track a timer while the script runs. Think of the checkpoint as finishing a stack of follow-up notes before accepting another ticket. A follow-up can add more notes, so an unbounded chain can starve other work.',
    code:`console.log("start");
setTimeout(() => console.log("timer"), 0);
Promise.resolve().then(() => {
  console.log("promise");
});
console.log("end");`,
    output:'start → end → promise → timer',
    options:['One reaction','Queue a second microtask after line 4'],
    lanes:['Call stack','Web APIs','Task queue','Microtask queue','Console'],
    stages:extra=>['Start','Timer','Queue then','End script','Promise',...(extra?['Nested microtask']:[]),'Timer fires'],
    frames(extra) {
      const out = 'start · end · promise'+(extra?' · nested':'');
      return [
        [1,'The current task is running the script.','script','', '', '', 'start'],
        [2,'The timer API tracks eligibility. Zero is a minimum delay request.','script','timer pending','','','start'],
        [3,'Attaching then to a fulfilled promise enqueues a reaction.','script','timer pending','','then','start'],
        [6,'Assume the timer has become eligible by this point. The script still owns the stack.','script','','timer','then','start · end'],
        [4,'At the checkpoint, run the promise callback before selecting another task.','then','','timer',extra?'nested':'','start · end · promise'],
        ...(extra?[[4,'The added job runs during the same checkpoint.','nested','','timer','',out]]:[]),
        [2,'After the checkpoint the event loop can select the eligible timer task.','timer callback','','','',out+' · timer']
      ];
    },
    compare:[['Microtask','Finish a short follow-up before another task'],['Timer task','Yield to the host, with no exact deadline']],
    mistake:'A promise chain that processes an entire import can delay paint. Split the work across tasks or use a worker for CPU-heavy parsing. Inspect long tasks in a performance trace.',
    interview:['Does draining microtasks guarantee a paint?','No. The browser decides whether a rendering opportunity is due. Timers and input can also belong to different task sources.'],
    task:['Insert queueMicrotask(() => console.log("first")) before line 3. Predict the default run.', 'Compare when the two microtasks enter the queue.', 'start → end → first → promise → timer. The first microtask was already waiting when then registered its reaction.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide'
  },
  promises: {
    aim:'Follow a fulfillment and a rejection through an async function.',
    why:'A checkout can show a pending state while a price arrives. Like a receipt for an order, a promise lets the caller continue. It settles once. A handler added later still runs asynchronously.',
    code:`async function price(input) {
  try {
    const n = await input;
    return n * 2;
  } catch { return 0; }
}
price(Promise.resolve(4)).then(console.log);
console.log("pending");`,
    output:'pending → 8',
    options:['Resolve with 4','Reject instead on line 7'],
    lanes:['Running','Input','Returned promise','Console'],
    frames(fail) {
      const result = fail?'0':'8', state = fail?'rejected':'fulfilled (4)';
      return [
        [7,'Evaluate the argument and call price.','script → price',state,'pending',''],
        [3,'Even with a settled input, await queues a continuation and suspends price.','script',state,'pending',''],
        [8,'The caller attaches then and finishes its synchronous log.','script',state,'pending','pending'],
        [fail?5:4,fail?'Rejection throws at await. The catch returns a fallback.':'The continuation doubles the value. Returning settles the outer promise.','price',state,'fulfilled ('+result+')','pending'],
        [7,'The reaction receives the returned value in a later microtask.','then',state,'fulfilled ('+result+')','pending · '+result]
      ];
    },
    compare:[['then / catch','Compose a pipeline by returning each next result'],['async / await','Use local variables and ordinary try / catch']],
    mistake:'Dropping the return in a then handler makes the next handler receive undefined. Return the nested promise. Avoid turning a failed checkout into a free purchase. Use a tagged error for a real pricing failure.',
    interview:['How do you start independent requests together?','Create both promises before awaiting Promise.all. Results retain input order. One rejection rejects the aggregate and does not cancel the other work.'],
    task:['Propagate a rejected price so the caller prints unavailable.', 'Remove the fallback and handle the returned promise.', 'Use async function price(input) { return (await input) * 2 } and append .catch(() => console.log("unavailable")) after then. The caller prints pending first.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function'
  },
  effects: {
    aim:'Keep exactly one room subscription through updates and unmount.',
    why:'A subscription is like a room booking. Changing rooms requires releasing the previous one. Each setup owns its cleanup. The dependency array records reactive inputs, and every setup captures its own render’s values.',
    code:`function Room({ room }) {
  useEffect(() => {
    const channel = connect(room);
    return () => channel.close();
  }, [room]);
  return <p>{room}</p>;
}`,
    output:'React component with useEffect imported and a connect helper. Mount A → connect A. Switch to B → close A, connect B. Unmount → close B.',
    options:['Change A to B','Render A again','Development Strict Mode mount probe'],
    lanes:['Committed UI','Render attempts','Effect','Open channel'],
    frames(mode) {
      const same=mode===1, strict=mode===2, room=same?'A':'B';
      return [
        [6,'Render produces the room label. Effects wait for commit.','none',strict?'2':'1','pending',''],
        [3,'After commit, set up the external connection.','A',strict?'2':'1','setup A','A'],
        ...(strict?[[4,'Root Strict Mode can probe cleanup in development.','A','2','cleanup A',''],[3,'A fresh setup must leave just one live channel.','A','2','setup A','A']]:
          [[5,same?'Object.is matches the old dependency. Skip the effect.':'The new room commits. The old subscription still belongs to A.',room,'2',same?'skipped':'changed','A'],
          ...(!same?[[4,'Use the previous setup’s channel.','B','2','cleanup A',''],[3,'Connect the new room.','B','2','setup B','B']]:[])]),
        [4,'Unmount runs the last cleanup.','removed','2','cleanup '+(strict?'A':room),'']
      ];
    },
    compare:[['[room]','Synchronize when the room changes'],['[]','No reactive inputs. Unsuitable for this changing prop'],['No array','Run after every commit of this component']],
    mistake:'Omitting room leaves a stale connection. Include it and close the exact handle allocated in setup. Log setup and cleanup pairs. Keep computed labels in render to avoid a needless second render.',
    interview:['Does useEffect always run after paint?','It runs after commit on the client. Interaction timing can put it before paint. Measure layout in useLayoutEffect only when blocking paint is necessary.'],
    task:['Add an event listener for new messages and prevent duplicate notifications.', 'Use the same callback identity for subscribe and unsubscribe.', 'Within setup call channel.on("message", onMessage). In cleanup call channel.off("message", onMessage) before close. Include onMessage if it is a reactive prop.'],
    source:'https://react.dev/reference/react/useEffect'
  },
  reconcile: {
    aim:'Predict which row owns an unsaved edit after a sort.',
    why:'A key works like a coat-check ticket within one sibling group. React calls components to calculate the next UI, matches child identity, and applies host changes during commit. Render work can be restarted, so keep it pure.',
    code:`function List({ rows }) {
  return rows.map(row =>
    <Row key={row.id} name={row.name} />
  );
}
function Row({ name }) {
  const [draft, set] = useState(name);
  return <input value={draft}
    onChange={e => set(e.target.value)} />;
}`,
    output:'With useState imported and unique IDs A and B, editing A to Ada and reversing the rows displays B, Ada.',
    options:['Stable IDs','Replace row.id with the map index'],
    lanes:['Phase','Component tree','State by key','DOM input values'],
    stages:()=>['Mount','Edit A','Reorder','Match keys','Commit'],
    frames(index) {
      const keys = index?'0 → Ada, 1 → B':'A → Ada, B → B';
      return [
        [7,'Each Row initializes its own draft on mount.','commit','List → A, B',index?'0 → A, 1 → B':'A → A, B → B','A, B'],
        [9,'An input change queues state. The resulting commit shows Ada.','update','List → A, B',keys,'Ada, B'],
        [2,'The parent receives reversed data and calculates new descriptions.','render','List → B, A',keys,'Ada, B'],
        [3,index?'Index 0 now receives record B but retains its previous draft.':'The same child type and ID match each previous row.','reconcile during render','List → B, A',keys,'Ada, B'],
        [8,index?'The draft is now paired with the wrong record.':'React can move the existing rows and preserve their drafts.','commit','List → B, A',keys,index?'Ada, B':'B, Ada']
      ];
    },
    compare:[['Stable ID','Draft follows a reordered record'],['Index','State follows a slot. Suitable only for truly fixed positions']],
    mistake:'Generating a random key on every render remounts the input and loses focus. Check mount logs and the Profiler before adding memoization. A component rerender can leave DOM unchanged.',
    interview:['When is a changing key useful?','Use a different key to reset an edit form when switching accounts. Keep the parent stable if the draft should survive.'],
    task:['Delete the first record after editing it. Which draft should remain?', 'Follow the surviving key through the filter.', 'With IDs, B still owns B. With indices, the surviving slot 0 holds Ada. Filter by record ID and keep that ID as the key.'],
    source:'https://react.dev/learn/preserving-and-resetting-state'
  },
  rendering: {
    aim:'Compare when a product page becomes readable and when its controls work.',
    why:'A catalog can publish a snapshot ahead of time. A personalized order summary may need request-time data. Rendering and interactivity are separate decisions. This model assumes one round trip per fetch, a 40 ms client startup, serial loading, no streaming and a warm static cache.',
    code:`function milestones(network, server) {
  const js = network + 40;
  const csr = network + js + network + server;
  const ssr = network + server;
  return { CSR: [csr, csr], SSR: [ssr, ssr + js],
    SSG: [network, network + js],
    ISR: [network, network + js] };
}
console.log(JSON.stringify(milestones(80, 120)));`,
    output:'{"CSR":[400,400],"SSR":[200,320],"SSG":[80,200],"ISR":[80,200]}',
    options:['ISR page expired','ISR page fresh'],
    delays:true,
    lanes:['CSR','SSR','SSG','ISR'],
    stages:()=>['Request','Load data','Show content','Interact','Revisit'],
    frames(fresh,network=80,server=120) {
      const js=network+40, csr=network*2+js+server, ssr=network+server;
      return [
        [2,'Compare work by stage. Columns show strategies, not synchronized clocks.','Browser requests shell','Browser requests page','HTML built earlier from data','Saved HTML exists'],
        [3,'Where does the data come from?','Load JS, then call API → database','Server queries database → HTML','Static host returns HTML',fresh?'Serve current HTML':'Serve stale HTML and trigger server rebuild'],
        [4,'When is content visible? All times are simulated milliseconds.','Client renders at '+csr,'HTML at '+ssr,'HTML at '+network,(fresh?'Current':'Stale')+' HTML at '+network],
        [5,'For this React page, HTML strategies load JavaScript and hydrate controls. CSR mounts directly.','Interactive at '+csr,'Hydrated at '+(ssr+js),'Hydrated at '+(network+js),'Hydrated at '+(network+js)],
        [7,'A later request can see the regenerated snapshot only after a successful refresh.','Repeat API call','New server render','Same build artifact',fresh?'Same cached version':'Updated after rebuild']
      ];
    },
    compare:[['CSR','Useful for a private app with frequent local updates. More initial JS work'],['SSR','Fresh output, with per-request server cost'],['SSG','Cheap reads. Rebuild for changes'],['ISR','Bound rebuild frequency. Plan for stale responses']],
    mistake:'Reading the current time independently during hydration can produce different initial markup. Pass the serialized server value to the first client render. Measure actual network waterfalls and interaction readiness before selecting a strategy.',
    interview:['Is a Server Component the same as SSR?','No. Component execution location and HTML generation time are separate. In Next.js a Server Component can contribute to a static or dynamic route. Only interactive client boundaries need hydration.'],
    task:['Double network time to 160 ms with server time 120. Which strategy pays the largest visibility penalty?', 'Count round trips in each formula.', 'CSR reaches 640 ms, up 240. SSR reaches 280 ms and cached HTML 160 ms, each up 80. Parallel transfers or streaming change these estimates.'],
    source:'https://nextjs.org/docs/app/guides/incremental-static-regeneration'
  },
  rest: {
    aim:'Trace a fictional course creation through an Express-style service.',
    why:'A resource URL is a stable address. JSON is one representation of what lives there. Separating HTTP translation from domain rules lets a service enforce the same rules for web and mobile clients. This small in-memory model omits real storage and networking.',
    code:`const courses = [];
function create(title) {
  const course = { id: 7, title };
  courses.push(course);
  return course;
}
function post(body) {
  if (!body.title?.trim()) return { status: 400 };
  const row = create(body.title.trim());
  return { status: 201, location: "/courses/" + row.id };
}
console.log(JSON.stringify(post({ title: "CSS" })));`,
    output:'{"status":201,"location":"/courses/7"}',
    options:['POST a course','POST an empty title'],
    lanes:['Client / HTTP','Express pipeline','Database','Response'],
    stages:bad=>['Request','Parse',...(bad?['Reject']:['Validate','Create','Save','Respond'])],
    frames(bad) {
      const body=JSON.stringify({title:bad?'':'CSS'});
      return [
        [12,'The client supplies a JSON representation.','POST /courses · Content-Type: application/json', 'waiting','[]',''],
        [7,'Model express.json() parsing before the controller.',body,'middleware → controller','[]',''],
        [8,'Validate before calling the service.',body,bad?'rejected':'title accepted','[]',bad?'400 Bad Request':''],
        ...bad?[]:[[9,'The controller delegates creation to the service.',body,'create("CSS")','[]',''],
          [4,'This one-request fixture saves the record with an illustrative ID.',body,'service → storage','[{id:7, title:"CSS"}]',''],
          [10,'Expose the address of the new resource.',body,'controller','1 course','201 Created · Location: /courses/7']]
      ];
    },
    compare:[['POST /courses','Ask the server to allocate an ID. Retrying can duplicate work'],['PUT /courses/7','Replace a known resource. Repeating the same replacement is idempotent']],
    mistake:'Hard-coded IDs only work for one fixture. Generate unique IDs in durable storage. Validate body shape and field types before trimming. Use an idempotency key for retryable creation and commit its result with the write.',
    interview:['Does a JSON endpoint automatically satisfy REST?','No. REST also constrains interactions, including stateless requests, cache semantics, layers and a uniform interface with links to available actions. This example illustrates a subset.'],
    task:['Return the created row and its address from an Express controller.', 'Set status and Location before serializing the row.', 'After validation and one successful insert use res.status(201).location("/courses/" + row.id).json(row). Assert that invalid input performs zero writes.'],
    source:'https://expressjs.com/en/guide/using-middleware.html'
  },
  'node-loop': {
    aim:'Trace a timer and an immediate registered inside an I/O callback.',
    why:'Think of a single dispatcher coordinating several workers. Many file operations use a libuv worker pool. The JavaScript callback still needs its turn on the event loop. Since libuv 1.45 the normal loop runs timers after poll rather than on both sides of it.',
    code:`const fs = require("node:fs");
fs.readFile(__filename, error => {
  if (error) throw error;
  setTimeout(() => console.log("timer"), 0);
  setImmediate(() => console.log("check"));
  Promise.resolve().then(() => console.log("job"));
  process.nextTick(() => console.log("tick"));
});`,
    output:'Run as a readable CommonJS .cjs file. tick → job → check → timer',
    options:['Fast callback','Add 50 ms of synchronous work at the end'],
    lanes:['Phase / boundary','Pending callbacks','Added delay','Console'],
    frames(slow) {
      const delay=slow?'50 ms':'0 ms';
      return [
        [2,'Submit a file read. Other requests can progress while it runs.','I/O pending','read','0 ms',''],
        [4,'Inside the completed read, request a timer.','poll callback','timer','0 ms',''],
        [5,'An immediate scheduled inside the read targets check.','poll callback','timer, immediate','0 ms',''],
        [7,'The callback has queued a promise job and nextTick. Both must wait for it to return.','running JS','tick, job, immediate, timer',delay,''],
        [7,'At this callback boundary nextTick runs first.','nextTick','job, immediate, timer',delay,'tick'],
        [6,'Drain the queued promise reaction.','microtasks','immediate, timer',delay,'tick · job'],
        [5,'Check dispatches the immediate.','check','timer',delay,'tick · job · check'],
        [4,'The eligible timer gets its turn. Delay here models added CPU work only.','timer','',''+delay,'tick · job · check · timer']
      ];
    },
    compare:[['Async file read','Pool work with a completion callback'],['Worker thread','Separate JavaScript execution for CPU-heavy computation']],
    mistake:'Wrapping a long synchronous loop in async still blocks the event loop until it yields. Sample event loop delay under representative load and bound worker concurrency. A worker per request adds startup cost.',
    interview:['Why avoid predicting this order at module startup?','Timer eligibility depends on elapsed time before dispatch. Top-level module evaluation can also change microtask ordering. This prediction is scoped to an I/O callback.'],
    task:['Move expensive report generation away from the request callback. How would you check the improvement?', 'Compare unrelated requests during a large report.', 'Submit a bounded worker job, await its result and propagate errors. Compare event loop delay and p95 latency of small reads under the same report workload.'],
    source:'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick'
  },
  rag: {
    aim:'Build a grounded answer and recognize when the available documents do not support one.',
    why:'An open-book exam has two failure points. You can open the wrong page or misread the right one. A retriever ranks chunks of text. A generator receives selected evidence in its context window and predicts tokens. Here hand-assigned unit vectors and a scripted completion stand in for trained models.',
    code:`const docs = [
  ["A", "Returns close after 30 days.", [1, 0]],
  ["B", "Shipping takes 5 days.", [0, 1]]
];
function retrieve([x, y]) {
  const ranked = docs.map(([id, text, [a,b]]) =>
    ({ id, text, score: x*a + y*b }));
  return ranked.sort((a,b) => b.score - a.score)[0];
}
const hit = retrieve([1, 0]);
console.log(hit.score >= 0.8 ? hit.text : "Unknown");`,
    output:'Returns close after 30 days.',
    options:['How long to return an item?','When does shipping arrive?','Do you offer gift cards?'],
    lanes:['Stage','Input / context','Result','Evidence'],
    frames(mode) {
      const q=[[1,0],[0,1],[Math.SQRT1_2,Math.SQRT1_2]][mode];
      const docs=[['A','Returns close after 30 days.'],['B','Shipping takes 5 days.']];
      const best=q[0]>=q[1]?0:1;
      const [id,passage]=docs[best], ok=q[best]>=.8;
      const prompt=this.options[mode], answer=ok?passage+' ['+id+']':'Unknown';
      return [
        [1,'Ingest two fictional policy notes. Split at topic boundaries and keep source IDs.','Chunk','Policy notes','2 passages','A, B'],
        [3,'Represent each passage as a point on two illustrative axes. Store vectors with text.','Embed and index','Returns · shipping','A [1,0] · B [0,1]','A, B'],
        [10,'Split the prompt into toy word tokens. Real tokenizers can split words.','Tokenize',prompt,prompt.split(' ').join(' | '),''],
        [10,'Use the supplied query vector. Unit vectors make the dot product equal cosine similarity.','Retrieve',q.map(v=>v.toFixed(2)).join(', '),'A '+q[0].toFixed(2)+' · B '+q[1].toFixed(2),''],
        [11,ok?'The highest score passes the sample threshold.':'Neither result reaches 0.80. Withhold the passages.','Construct context',prompt,ok?passage:'No support',ok?id:''],
        ...answer.split(' ').map((_,i,words)=>[11,'Illustrative generation only. Stream the scripted answer one word at a time.','Generate',ok?'Question + passage':'Abstain',words.slice(0,i+1).join(' '),ok?id:''])
      ];
    },
    compare:[['RAG','Refresh evidence without changing model weights. Retrieval adds latency'],['Fine-tuning','Change model behavior through training. Updating facts can require more training']],
    mistake:'Always accepting the closest result can supply irrelevant evidence. Calibrate thresholds with answerable and unanswerable queries. Filter by document permissions before retrieval, track versions and verify cited text supports each claim.',
    interview:['How do you isolate a poor answer?','Check whether the expected passage reached the top results. Then supply it directly and evaluate the answer. Retrieval recall and answer faithfulness measure different failures.'],
    task:['Replace the return policy with 14 days and test an unrelated query.', 'Update both text and index. Check the reference as well as the number.', 'Replace A, remove its stale version and re-embed. Expect 14 days [A] for returns and Unknown for gift cards. Record unsupported answers as failures.'],
    source:'https://platform.openai.com/docs/guides/retrieval'
  },
  mcp: {
    aim:'Trace discovery, approval and a read-only tool result across the host, client and server.',
    why:'A catalog describes the tools a host could use. A client exchanges protocol messages with one server. The host mediates permissions and decides which results reach the model. This example uses selected JSON-RPC messages from the June 2025 specification after initialization.',
    code:`function request(approved) {
  const calls = [{ jsonrpc: "2.0", id: 1,
    method: "tools/list" }];
  if (approved) calls.push({ jsonrpc: "2.0", id: 2,
    method: "tools/call", params: {
      name: "course_hours", arguments: { id: 7 }
    } });
  return calls.map(call => call.method);
}
console.log(request(true).join(" → "));`,
    output:'tools/list → tools/call',
    options:['Approve the read','Decline the read'],
    lanes:['Sender','Receiver','Message','Host state'],
    frames(deny) {
      return [
        [10,'A learner asks the AI application about a fictional course.','User','AI host','Hours for course 7?','Question'],
        [2,'Assume a connected client with negotiated tool support.','Host','MCP client','Discover available tools','Waiting'],
        [3,'Send a discovery request.','MCP client','MCP server','tools/list · id 1','Waiting'],
        [4,'Review name, description and input schema. The host asks for approval.','MCP server','MCP client','course_hours · integer id','Review'],
        ...deny?[[4,'Stop here. No invocation or course data is sent.','Host','User','Read cancelled','Declined']]:
        [[5,'With approval and policy checks, the client submits a structured request.','MCP client','MCP server','tools/call · id 2 · course 7','Approved'],
         [6,'The server checks access and arguments and reads the fixture.','MCP server','MCP client','id 2 · text: 6 hours','Result'],
         [8,'The application presents a supported answer. Only the method names are logged by the code.','AI host','User','Course 7 takes 6 hours.','Done']]
      ];
    },
    compare:[['REST API','An application exposes resources using HTTP semantics'],['MCP','Clients discover capabilities and use a common protocol. A tool may itself call a REST API'],['Function calling','A model proposes structured arguments. The application chooses how and whether to execute']],
    mistake:'A tool description cannot grant permission. Check the intended scope and inputs before calling, enforce authorization at the server and treat returned text as data. Handle errors explicitly before presenting a result.',
    interview:['Can an application connect to two servers?','Yes. A host can manage separate clients and restrict each connection independently. Resources expose contextual data and prompts provide templates. Tools perform operations.'],
    task:['Add a decision for an unavailable tool. Which methods should appear in the log?', 'Check the listing before building the invocation.', 'Require both approval and a matching tool name and schema. With no match the log contains only tools/list. Report that hours are unavailable.'],
    source:'https://modelcontextprotocol.io/specification/2025-06-18/server/tools'
  },
  hoist: {
    aim:'Predict the earliest safe read of each local name.',
    why:'Scope setup is like reserving labeled drawers. Access depends on when each drawer is unlocked. Source text stays where it was written. An assignment still executes only when control reaches it.',
    code:`function demo() {
  console.log(label());
  console.log(total);
  var total = 3;
  function label() { return "Cart"; }
  console.log(total);
}
demo();`,
    output:'Cart → undefined → 3',
    options:['var total','Replace var with let','Replace var with const'],
    lanes:['Phase','label','total','Console'],
    frames(mode) {
      const value = mode?'uninitialized':'undefined';
      return [
        [8,'Calling demo creates a function execution context.','setup','function',value,''],
        [2,'The function declaration already supplies a callable value.','execute','function',value,'Cart'],
        [3,mode?'A temporal dead zone read throws. The assignment is never reached.':'The assignment has not run yet.','execute','function',value,mode?'Cart · ReferenceError':'Cart · undefined'],
        ...mode?[]:[[4,'The initializer assigns 3.','execute','function','3','Cart · undefined'],[6,'Now the value is available.','execute','function','3','Cart · undefined · 3']]
      ];
    },
    compare:[['var','Function-scoped, initialized to undefined'],['let','Block-scoped, assignable after initialization'],['const','Block-scoped, no reassignment after initialization']],
    mistake:'Reading a shadowed outer name before a local declaration throws. Move the declaration above its first use. Check the nearest enclosing block first.',
    interview:['Does typeof always avoid a ReferenceError?','No. It tolerates an undeclared name, but reading a lexical binding during its temporal dead zone still throws.'],
    task:['Replace label with a const arrow function below its call. What prints?', 'Evaluate arguments to the first log before calling it.', 'No log completes. Reading label throws on line 2. Initialize the arrow function first or retain the function declaration.'],
    source:'https://developer.mozilla.org/en-US/docs/Glossary/Hoisting'
  },
  hooks: {
    aim:'Separate a state update from a ref write, and identify what invalidates a memo.',
    why:'A cart badge displays a count while a ref records clicks for later reporting. The example assumes imported Hooks, a Currency context, a stable module-level save function and ordinary production updates without cache eviction. The dispatch and state setters are exposed to a test harness.',
    code:`function Cart() {
  const [qty, setQty] = useState(1);
  const [fee, addFee] = useReducer(n => n + 1, 0);
  const clicks = useRef(0);
  const currency = useContext(Currency);
  const total = useMemo(() => qty * 5 + fee, [qty, fee]);
  const send = useCallback(() => save(total), [total]);
  useEffect(() => { document.title = String(total); }, [total]);
  return <button onClick={send}>{currency} {total}</button>;
}`,
    output:'With currency USD, mount shows USD 5. Setting qty to 2 changes the button to USD 10 and the title to 10 after the effect.',
    options:['useState · setQty(2)','useReducer · addFee()','useRef · clicks.current++','useContext · change USD to EUR'],
    lanes:['Renders / effect runs','State and ref','Memo / callback','Committed button'],
    frames(mode) {
      const ref=mode===2, changed=mode<2, amount=[10,6,5,5][mode], text=(mode===3?'EUR ':'USD ')+amount;
      const state=['qty 2 · fee 0','qty 1 · fee 1','qty 1 · fee 0 · clicks 1','currency EUR'][mode];
      return [
        [6,'Calculate the initial total and create the callback.','1 / 0','qty 1 · fee 0','5 · send #1',''],
        [8,'After commit synchronize the title.','1 / 1','qty 1 · fee 0','5 · send #1','USD 5'],
        [mode+2,ref?'A handler writes the ref. There is no update request.':'The test harness triggers the selected update.','1 / 1',state,'5 · send #1','USD 5'],
        ...ref?[]:[[6,changed?'A numeric dependency changed. Recompute total.':'Context changed. The numeric dependencies are equal.','2 / 1',state,String(amount),'USD 5'],
          [7,changed?'A new callback captures the new total.':'Reuse the previous function identity.','2 / 1',state,changed?amount+' · send #2':'5 · send #1','USD 5'],
          [8,changed?'Commit and update the title.':'Commit the currency change. The effect dependencies match.','2 / '+(changed?'2':'1'),state,changed?amount+' · send #2':'5 · send #1',text]]
      ];
    },
    compare:[['useMemo','Caches a calculation result'],['useCallback','Caches a function reference'],['useState','Schedules updates for visible data'],['useRef','Keeps data without requesting updates']],
    mistake:'Leaving total out of the callback dependencies can save an older price. Keep all reactive inputs. Profile before caching because dependency checks and longer-lived values also have a cost.',
    interview:['Can a memoized component update when context changes?','Yes. Consumers subscribe to the nearest provider. Memoizing props does not block a context update.'],
    task:['Change only the currency. Should the title effect rerun?', 'Read the dependency on line 8.', 'The label becomes EUR 5. The title still contains 5. If it should include the currency, use both currency and total in the effect and dependency list.'],
    source:'https://react.dev/reference/react/useMemo'
  },
  'app-router': {
    aim:'Trace a URL into a nested page and distinguish a route parameter from a filter.',
    why:'A school can keep navigation in a shared layout while detail pages change. The example targets Next.js 16. Its request interception convention is proxy.ts with an exported proxy function. Older projects use middleware.ts. Keep request interception separate from page and data loading logic.',
    code:`// app/(school)/courses/[id]/page.tsx
type Props = { params: Promise<{ id: string }> };
export default async function Page({ params }: Props) {
  const { id } = await params;
  return <h1>Course {id}</h1>;
}`,
    output:'In the Next.js 16 App Router, visiting /courses/7 renders the heading Course 7.',
    options:['/courses/7','/courses/42?tab=notes','/courses without an index page'],
    lanes:['Request','Matching segment','Page input','Output'],
    frames(mode) {
      const url=this.options[mode], id=mode?'42':'7';
      return [
        [1,'The route group does not consume a path segment.',url,'(school)','',''],
        [1,'Match the literal courses segment.',url,'courses','',''],
        ...mode===2?[[1,'The required dynamic segment is absent. Assume no other matching route.',url,'[id] missing','','404']]:
        [[4,'Await the page parameters. Query values are separate search parameters.',url,'[id]','id = '+id,''],
        [5,'Render the page inside its parent layouts.',url,'page.tsx',id,'Course '+id]]
      ];
    },
    compare:[['page.tsx','UI for a route'],['layout.tsx','Shared UI across nested pages'],['route.ts','HTTP method handlers at a separate route']],
    mistake:'Adding the group name to public links produces an unmatched URL. Verify the folder convention and test the address with a cold navigation. Validate the ID before loading data.',
    interview:['Does a dynamic segment require rendering on every request?','No. A dynamic path can have known values generated ahead of time. Data and caching choices also affect rendering.'],
    task:['Add a course index and a nested lessons page.', 'Keep both under the same courses folder.', 'Use courses/page.tsx for /courses and courses/[id]/lessons/page.tsx for /courses/7/lessons. Put common navigation in courses/layout.tsx.'],
    source:'https://nextjs.org/docs/app/getting-started/layouts-and-pages'
  },
  middleware: {
    aim:'Find the first handler that stops a request and predict whether storage runs.',
    why:'In a course registration endpoint, malformed data should stop before any write. Middleware is an ordered chain. An early response ends the normal path. An error moves control to an error handler.',
    code:`app.use(express.json());
app.post("/courses", (req, res, next) => {
  if (typeof req.body?.title !== "string")
    return res.sendStatus(400);
  next();
}, async (req, res) => {
  const course = await store.create(req.body.title);
  res.status(201).json(course);
});
app.use((err, req, res, next) => {
  res.sendStatus(500);
});`,
    output:'Express 5 example with app and store provided. Valid JSON containing a string title reaches store.create and returns 201 on success.',
    options:['Valid title','Missing title','Store rejects'],
    lanes:['Request','Current handler','Writes committed','Response'],
    frames(mode) {
      const body=mode===1?'{}':'{"title":"CSS"}';
      return [
        [1,'Parse the JSON body for a matching Content-Type.',body,'express.json','0',''],
        [3,'The route checks the parsed field.',body,'validation','0',''],
        ...mode===1?[[4,'Return after sending the response. No later handler runs.',body,'validation','0','400']]:
          [[5,'Pass control to the next route handler.',body,'next()','0',''],
           [7,'Wait for the storage promise.',body,'controller','0',''],
           mode===2?[11,'Express 5 forwards the rejected handler promise to error middleware.',body,'error handler','0','500']:
             [8,'Send the created resource once.',body,'controller','1','201']]
      ];
    },
    compare:[['next()','Continue the normal chain'],['next(error)','Find matching error middleware'],['return res.sendStatus(400)','Send a response and leave the handler']],
    mistake:'Calling next after sending a response can trigger a second write or headers error. Return from the rejecting branch and test storage calls. The simplified catch-all here should preserve expected parser error statuses in a real app.',
    interview:['Why do error handlers declare four parameters?','Express recognizes the error middleware signature by arity. Register it after the routes it should cover.'],
    task:['Reject a blank title before writing.', 'A whitespace-only string passes typeof.', 'Extend the guard with || !req.body.title.trim(). Send 400 and assert store.create was never called.'],
    source:'https://expressjs.com/en/guide/using-middleware.html'
  },
  aggregate: {
    aim:'Compute a paid enrollment report and identify which stage can use a source index.',
    why:'Each enrollment references a course by ID. Grouping first reduces how many documents need a course lookup. An index on status can support a selective first match. The sort on a computed count must run after grouping.',
    code:`db.enrollments.aggregate([
  { $match: { status: "paid" } },
  { $group: { _id: "$course", count: { $sum: 1 } } },
  { $sort: { count: -1, _id: 1 } },
  { $lookup: { from: "courses", localField: "_id",
    foreignField: "_id", as: "info" } }
]);`,
    output:'Paid enrollments A, B, B and one pending A give B with count 2, then A with count 1. Each info field is an array of matching course documents.',
    options:['Paid · model index lookup','Paid · scan all documents','Pending · model index lookup'],
    lanes:['Stage','Input / access','Documents or groups','Result'],
    frames(mode) {
      const rows=[['A','paid'],['B','paid'],['B','paid'],['A','pending']];
      const status=mode===2?'pending':'paid';
      const ids=rows.filter(r=>r[1]===status).map(r=>r[0]);
      const counts=ids.reduce((out,id)=>{out[id]=(out[id]||0)+1;return out;},{});
      const sorted=Object.entries(counts).sort(([a,x],[b,y])=>y-x||a.localeCompare(b));
      const names={A:'HTML',B:'CSS'};
      return [
        [1,'Start with the enrollments collection. Courses A and B live separately.','read','enrollments','4','A paid · B paid · B paid · A pending'],
        [2,'The same filter can have different access costs. This is an illustrative plan.','$match',mode===1?'scan 4 documents':'status index → '+ids.length+' matches',String(ids.length),ids.join(', ')],
        [3,'Each matching record contributes one to its group.','$group',status,String(sorted.length),JSON.stringify(counts)],
        [4,'Sort highest count first. Use ID to break ties.','$sort','count ↓, ID ↑',String(sorted.length),sorted.map(([id,n])=>id+' × '+n).join(', ')],
        [6,'Match each group ID to the course collection.','$lookup','courses._id',String(sorted.length),sorted.map(([id,n])=>names[id]+' × '+n).join(', ')]
      ];
    },
    compare:[['Embed','Read related facts together. Duplicated facts can drift'],['Reference','One authoritative title. A lookup adds work']],
    mistake:'Assuming any index removes the sort overlooks that count does not exist in source documents. Inspect execution stats and compare documents examined versus returned before choosing an index.',
    interview:['Why put match first?','Filtering early can reduce memory and work downstream. Only predicates on original fields can run before the stages that derive other fields.'],
    task:['Count pending enrollments instead. What if course A is missing from courses?', 'Change the filter, then inspect the lookup array.', 'Match pending. A has count 1. A missing foreign document produces an empty info array. The group remains unless another stage removes it.'],
    source:'https://www.mongodb.com/docs/manual/core/aggregation-pipeline/'
  },
  narrow: {
    aim:'Explain why adding a third response type breaks a previously exhaustive function.',
    why:'The tag is like a label on a parcel. Read it before choosing how to unpack the contents. Type checks protect code compiled against the declared contract. Parse untrusted input separately before relying on that contract.',
    code:`type Result = { kind: "ok"; value: number }
  | { kind: "error"; message: string };
function describe(r: Result): string {
  if (r.kind === "ok") return String(r.value);
  if (r.kind === "error") return r.message;
  const remaining: never = r;
  return remaining;
}
console.log(describe({ kind: "ok", value: 0 }));`,
    output:'0',
    options:['Success with zero','Error with message','Add pending to Result'],
    lanes:['Stage','Possible cases','Selected field','Outcome'],
    frames(mode) {
      return [
        [3,'Start with all declared cases. This trace models static narrowing.','entry',mode===2?'ok | error | pending':'ok | error','',''],
        [4,'A literal equality check distinguishes success even when the value is zero.','first guard',mode===0?'ok':mode===1?'error':'error | pending',mode===0?'value':'',mode===0?'return "0"':'continue'],
        ...mode?[[5,'Check the error tag on the remaining path.','second guard',mode===1?'error':'pending',mode===1?'message':'',mode===1?'return message':'continue']]:
          [[4,'A return ends this path. Other guards are skipped.','exit','ok','number','string "0"']],
        ...mode===2?[[6,'A pending record is still possible. Compilation reports an assignment error.','exhaustiveness','pending','kind','pending cannot be assigned to never']]:[]
      ];
    },
    compare:[['unknown','Validate before accessing fields'],['any','Suppresses key checks'],['never','No possible value remains']],
    mistake:'A cast to Result can hide a malformed response. Validate the tag and field types at the boundary. Avoid checking the truthiness of a valid zero.',
    interview:['Why keep the never assignment after two returns?','It turns a future unhandled variant into a compiler error at this consumer. A generic default message could silently hide it.'],
    task:['Add a pending case and keep the function exhaustive.', 'Handle it before the never assignment.', 'Extend the union with {kind:"pending"} and return "Loading" for that tag. The remaining type is never again.'],
    source:'https://www.typescriptlang.org/docs/handbook/2/narrowing.html'
  },
  sessions: {
    aim:'Distinguish a missing session from a valid learner without editing rights.',
    why:'A library card identifies a member. Borrowing and staff-only catalog edits have different rules. This fictional policy model begins after login verification. It contains no credentials or real session identifiers.',
    code:`function status(active, role, action) {
  if (!active) return 401;
  if (action === "edit" && role !== "teacher") return 403;
  return 200;
}
console.log(status(true, "learner", "read"));`,
    output:'200',
    options:['Read, then sign out','Session expires','Request instructor edit'],
    lanes:['Browser','Server decision','Session record','Response'],
    frames(mode) {
      return [
        [1,'Fictional sign-in succeeds. The server creates a fresh session after verification.','Login','Identity verified','Active learner','Set session cookie'],
        [6,'A request presents the cookie. The server finds the current record.','Read course','Check permission','Active learner',''],
        [4,'Course reading is allowed.','Read course','Allow','Active learner','200'],
        mode===2?[3,'A protected edit requires a different role. The session is still valid.','Edit course','Deny edit','Active learner','403']:
          [2,mode?'The server enforces its time limit.':'Logout invalidates the server record and clears the cookie.',mode?'Wait':'Sign out','End session',mode?'Expired':'Revoked',''],
        [2,'A later protected read after session termination requires a new sign-in.',mode===2?'Sign out, then read':'Read again','Require login','Inactive','401']
      ];
    },
    compare:[['Authentication','Verify identity'],['Authorization','Check the requested action and resource']],
    mistake:'Hiding an edit button alone leaves the permission decision unresolved. Enforce it at the endpoint. Use HTTPS and appropriately scoped Secure, HttpOnly and SameSite cookies. Expire sessions on the server and avoid logging identifiers.',
    interview:['Why invalidate the record as well as clearing the cookie?','The server owns validity. A browser-only change does not terminate the stored session or enforce expiry.'],
    task:['Test read access before and after logout with the fictional function.', 'Keep role and action fixed.', 'Assert status(true, "learner", "read") is 200 and status(false, "learner", "read") is 401. Separately check a signed-in edit returns 403.'],
    source:'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html'
  },
  balance: {
    aim:'Estimate distribution under a traffic increase, a scale-out and a server outage.',
    why:'Like taking turns at service desks, rotation distributes counts evenly across a stable list. A 2 ms health check and a 2 s export still count as one request each. This model assumes fresh connections and a stable health snapshot per run.',
    code:`function assign(healthy, requests) {
  if (!healthy.length) return ["503"];
  return Array.from({ length: requests },
    (_, i) => healthy[i % healthy.length]);
}
console.log(assign(["A", "B"], 4).join(" "));`,
    output:'A B A B',
    options:['4 requests · A and B','8 requests · A and B','8 requests · add C','8 requests · B unavailable','No healthy servers'],
    lanes:['Incoming','Healthy pool','Selected','Request counts'],
    frames(mode) {
      const pool=[['A','B'],['A','B'],['A','B','C'],['A','C'],[]][mode];
      const count=mode?8:4, loads={A:0,B:0,C:0};
      const frames=[[1,'Take a snapshot of eligible servers.',String(count),pool.join(', '),'','']];
      if(!pool.length)return [...frames,[2,'There is no eligible target.','1','','','503'],[2,'Reject the remaining requests while the pool stays empty.','2–8','','','503']];
      for(let i=0;i<count;i++){
        const server=pool[i%pool.length];
        loads[server]++;
        frames.push([4,'Use the remainder of '+i+' divided by '+pool.length+' to select a server.',String(i+1),pool.join(', '),server,Object.entries(loads).map(([k,v])=>k+' '+v).join(' · ')]);
      }
      return frames;
    },
    compare:[['Round robin','Predictable distribution for similar jobs'],['Least connections','Responds to long-lived connections but needs live counts']],
    mistake:'Keeping private session state on one server makes a later request to another server lose context. Use shared state where appropriate and drain in-flight requests before taking a server out of rotation.',
    interview:['Does doubling servers always double throughput?','No. A shared database or connection pool can become the limiting resource. Measure saturation and tail latency.'],
    task:['Predict the distribution for eight requests with three healthy servers.', 'Count two full rotations and the remainder.', 'A gets 3, B gets 3, C gets 2. If B is unavailable before dispatch, A and C get 4 each.'],
    source:'https://nginx.org/en/docs/http/load_balancing.html'
  },
  cache: {
    aim:'Predict the value returned between a database write and cache expiry.',
    why:'A saved catalog price avoids repeated database work. That copy needs a freshness policy. This trace uses the existing local Redis model for reads and TTL. Removing the one fixture entry models explicit deletion.',
    code:`function read(key) {
  const cached = cache.get(key);
  if (cached !== null) return cached;
  const price = db.get(key);
  cache.set(key, price, 5);
  return price;
}`,
    output:'Synchronous cache-aside pseudocode. A read at t=0 stores 20. After a write to 25 at t=2, reads at t=3 and t=5 return 20 then 25 without invalidation.',
    options:['TTL only','Invalidate after writing'],
    lanes:['Simulated clock','Cache','Database price','Read result'],
    frames(invalidate) {
      const cache=createRedisModel();
      const out=[[2,'The first request misses.','0 s','empty','20','']];
      cache.set('price',20,5);
      out.push([5,'Read storage, then fill with a five-second TTL.','0 s','20 · TTL 5','20','20']);
      cache.advance(2);
      if(invalidate)cache.del('price');
      out.push([2,invalidate?'After the database write, delete the cached key.':'The write changes only the source.','2 s',invalidate?'empty':'20 · TTL 3','25','']);
      for(const t of [3,5]){
        cache.advance(t-cache.now);
        const hit=cache.get('price')!==null;
        if(!hit)cache.set('price',25,5);
        out.push([hit?3:5,hit?'Hit. Reuse the cached value.':'Miss. Read the updated price and restart the TTL.',t+' s',cache.get('price')+' · TTL '+cache.ttl('price'),'25',String(cache.get('price'))]);
      }
      return out;
    },
    compare:[['Expiry','Limits reuse duration with low coordination cost'],['Explicit invalidation','Can reduce staleness but needs a reliable write path']],
    mistake:'Treating a cached price as authoritative at checkout can charge yesterday’s amount. Recheck authoritative data when committing the order. Guard against concurrent misses refilling an older version.',
    interview:['Why stagger expiry times?','Many hot keys expiring together can flood storage. Small TTL variations spread refreshes. Coalescing concurrent reads can reduce duplicate work for one key.'],
    task:['Compare TTL at second five in each run.', 'Find when each cache entry was last filled.', 'Without deletion, refill at t=5 leaves 5 seconds. With deletion, refill at t=3 leaves 3 seconds. Both now return 25.'],
    source:'https://redis.io/docs/latest/commands/expire/'
  },
  socket: {
    aim:'Trace a gap in a two-user conversation and test application-level replay.',
    why:'A classroom chat can deliver a message in either direction while the connection stays open. A disconnect leaves a gap. A sequence number can act like a page marker if a server keeps the corresponding history.',
    code:`const history = [
  { seq: 1, text: "Hello" },
  { seq: 2, text: "Ready?" }
];
function replay(lastSeen) {
  return history.filter(m => m.seq > lastSeen);
}
console.log(replay(1)[0].text);`,
    output:'Ready?',
    options:['Reconnect with history','Reconnect without replay'],
    lanes:['Ada','Server','Bo','Bo’s last message'],
    frames(miss) {
      return [
        [1,'Two clients complete their handshakes. The snippet models retained events.','open','2 sockets','open',''],
        [2,'Ada sends a message. The server assigns a sequence and forwards it.','send Hello','store #1','receive #1','Hello'],
        [3,'Bo loses the connection before the next message.','send Ready?','store #2','offline','Hello'],
        [5,'Bo opens a new socket after a retry delay.','open','2 sockets','reconnected','Hello'],
        [6,miss?'The transport alone cannot recover a missed message.':'Bo requests events after 1. The server returns 2.','open',miss?'no cursor':'replay #2',miss?'waiting':'receive #2',miss?'Hello':'Ready?']
      ];
    },
    compare:[['WebSocket','Two-way messages on a live connection'],['SSE','Server events over HTTP with ordinary requests for writes']],
    mistake:'Blind retries can multiply duplicate events. Use bounded backoff with jitter and deduplicate by event ID. Check room membership before replay and bound outgoing buffers for slow clients.',
    interview:['How do several chat servers reach the same room?','A broker can fan out live events to the servers holding connections. Maintain a separate durable log if clients must recover missed events.'],
    task:['Replay after sequence 2 and handle the empty result.', 'Do not read the first element without checking it.', 'Use replay(2)[0]?.text ?? "Up to date". The cursor already includes the newest event.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API'
  },
  three: {
    aim:'Change projection, surface and world transforms independently.',
    why:'A camera frames the scene like a photographer. The mesh exists in world space even when it is outside the view. A lit material uses surface normals and lighting. A wireframe reveals triangle edges. The playground uses Three.js r180 with a WebGL 2 canvas.',
    code:`const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.z = 5;
const shape = new THREE.BoxGeometry();
const paint = new THREE.MeshStandardMaterial({ color: 0xda57bb });
const mesh = new THREE.Mesh(shape, paint);
scene.add(mesh, new THREE.HemisphereLight(0xffffff, 0x665577, 2));
renderer.render(scene, camera);`,
    output:'With THREE imported and a square WebGLRenderer supplied, a centered shaded cube appears. The live view also adds a key light and an initial tilt.',
    options:['Centered mesh','Move mesh to the right'],
    lanes:['Scene','Camera','Mesh position','Canvas'],
    frames(move) {
      return [
        [1,'Create the scene container.','empty','','',''],
        [3,'The camera looks along its local negative Z axis.','empty','z = 5','',''],
        [6,'Pair vertex data with a surface material.','mesh ready','z = 5','origin',''],
        [7,move?'Set mesh.position.x to 1 after adding it.':'Add the mesh and light to the scene.','mesh + light','z = 5',move?'x = 1':'origin',''],
        [8,'Project visible triangles and shade pixels.','mesh + light','z = 5',move?'x = 1':'origin',move?'right of center':'centered']
      ];
    },
    compare:[['Mesh scale','Resizes an object relative to its neighbors'],['Camera distance','Changes projected size and perspective for the scene']],
    mistake:'Replacing geometry on every frame wastes allocations and GPU memory. Reuse objects, dispose replaced geometry and materials when no longer shared, and stop animation when leaving the lesson.',
    interview:['Why update the projection matrix on resize?','The camera aspect ratio describes the viewing frustum. After changing it, recompute the matrix to keep a sphere round.'],
    task:['Double the scale, then double camera distance. Is the image identical?', 'Compare a point at the origin and one near the camera.', 'For an isolated centered mesh, scaling all vertex coordinates and camera distance together preserves projected proportions. Clipping or other stationary objects can reveal the difference.'],
    source:'https://threejs.org/manual/en/creating-a-scene.html'
  },
  generation: {
    aim:'Follow one decoding step from a probability table to a visible partial answer.',
    why:'A tokenizer maps text to units, often fragments of words. A transformer uses attention to combine information across context positions and produces scores for candidate tokens. This teaching model supplies fixed probabilities and a fixed draw. It neither trains nor calls a model.',
    code:`function sample(draw) {
  return draw < 0.7 ? "blue" : "green";
}
const stream = ["The", "sky", "is", sample(0.4)];
console.log(stream.join(" "));`,
    output:'The sky is blue',
    options:['Draw 0.4','Draw 0.9','Greedy choice'],
    lanes:['Operation','Context','Candidates','Streamed text'],
    frames(mode) {
      const chosen=mode===1?'green':'blue';
      return [
        [4,'The prompt is split into illustrative word units. Real token IDs depend on the model.','tokenize','Describe the sky','Describe | the | sky',''],
        [4,'Assume the first three words were generated one at a time.','prefix','Describe the sky + The sky is','next token','The sky is'],
        [2,'Illustrative probabilities sum to one. Higher likelihood alone cannot guarantee truth.','score','The sky is','blue 0.7 · green 0.3','The sky is'],
        [2,mode===2?'Greedy decoding picks the highest score.':'The first 70% of the interval selects blue.','select','The sky is',chosen,'The sky is'],
        [5,'Append the selected token, emit the text and stop at the example limit.','stream','The sky is '+chosen,'','The sky is '+chosen]
      ];
    },
    compare:[['Greedy selection','Pick the highest-scoring token at each step'],['Sampling','Allow alternatives according to their probabilities']],
    mistake:'Displaying a fluent answer as verified evidence can mislead learners. Check factual claims against trusted sources and track unsupported answers separately from time to first token.',
    interview:['Why might streaming feel faster without reducing total generation time?','Users can read the prefix while later tokens are still being generated. Measure time to first visible content and completion separately.'],
    task:['Change the draw to exactly 0.7 and predict the token.', 'Look at the strict inequality.', 'The first interval excludes its upper boundary. A draw of 0.7 selects green. Try several draws and compare the frequency with the supplied distribution.'],
    source:'https://developers.google.com/machine-learning/crash-course/llm/transformers'
  },
  agent: {
    aim:'Choose a fixed workflow or a bounded planner for a help-desk lookup.',
    why:'A course assistant can always search the handbook first. If the answer is missing, a planner may choose a different approved source. Here a deterministic fixture stands in for that choice. Every tool is a local read.',
    code:`function assist(results, budget = 2) {
  for (let i = 0; i < budget; i++) {
    const note = results[i];
    if (note) return note;
  }
  return "Ask a tutor";
}
console.log(assist(["", "Room 3"]));`,
    output:'Room 3',
    options:['Planner · second source answers','Planner · budget exhausted','Workflow · one lookup only'],
    lanes:['Decision','Observation','Calls left','Answer'],
    frames(mode) {
      const budget=mode===2?1:2;
      const out=[[1,'The host sets a maximum before planning.','read handbook','',String(budget),''],
        [3,'The handbook contains no room number.','lookup','no evidence',String(budget-1),'']];
      if(budget===2)out.push([3,'The simulated planner selects an approved timetable lookup.','read timetable',mode?'no evidence':'Room 3','0','']);
      out.push(mode?[6,'The host stops and asks for help.','stop','unresolved','0','Ask a tutor']:
        [4,'Return the observed result.','stop','timetable','0','Room 3']);
      return out;
    },
    compare:[['Workflow','Predictable control flow and cost'],['Agent','Can adapt to unusual requests but needs more evaluations and limits']],
    mistake:'Letting every empty response trigger an unrestricted retry can loop indefinitely. Enforce call and elapsed-time limits in the host. Require user approval before consequential side effects.',
    interview:['How would you evaluate a change to the planner?','Use fixed tasks with known outcomes. Measure supported resolutions, escalation quality, tool selection, latency and total calls. Include unavailable tools and missing evidence.'],
    task:['Add a rule to skip duplicate sources.', 'Track attempted source IDs outside the planner.', 'Check a Set before calling. Reject a repeated ID, keep a separate decision limit and escalate when no permitted new source remains.'],
    source:'https://www.anthropic.com/engineering/building-effective-agents'
  },
  traverse: {
    aim:'Compare the order of visiting the same directed, cyclic graph under two frontier policies.',
    why:'A course recommendation graph can contain loops. The frontier holds discovered work. This tiny graph has edges A → B, C and B → A, D. C and D have no outgoing edges. For this example use a FIFO queue or a LIFO stack.',
    code:`const graph = { A:["B","C"], B:["A","D"], C:[], D:[] };
const todo = ["A"], seen = new Set(todo), order = [];
while (todo.length) {
  const u = todo.shift();
  order.push(u);
  for (const v of graph[u]) {
    if (seen.has(v)) continue;
    seen.add(v);
    todo.push(v);
  }
}
console.log(order.join(" "));`,
    output:'A B C D',
    options:['BFS · queue','DFS · stack, push neighbors in reverse'],
    lanes:['Visit','Frontier','Discovered','Visit order'],
    frames(stack) {
      const graph={A:['B','C'],B:['A','D'],C:[],D:[]};
      const todo=['A'],seen=new Set(todo),order=[];
      const steps=[[2,'Mark the starting node before exploring.','', 'A','A','']];
      while(todo.length) {
        const u=stack?todo.pop():todo.shift();
        order.push(u);
        const neighbors=stack?[...graph[u]].reverse():graph[u];
        for(const v of neighbors)if(!seen.has(v)){seen.add(v);todo.push(v);}
        steps.push([neighbors.length?9:5,'Take '+u+' from the '+(stack?'right':'left')+'. Skip previously discovered neighbors and append new ones.',u,todo.join(' '),[...seen].join(' '),order.join(' ')]);
      }
      return steps;
    },
    compare:[['BFS','Expand by distance using a queue'],['Depth-first','Follow a branch before returning to siblings']],
    mistake:'Repeated shift can move many array elements. In production, advance a queue head index or use a deque. Mark discoveries once and account for the memory held by the visited set.',
    interview:['What is the cost with adjacency lists?','With constant-time queue operations and expected constant-time set checks, each reachable vertex and outgoing edge is processed once. Time is O(V + E) and auxiliary space is O(V).'],
    task:['Add D → A and record whether D can enqueue A.', 'Check the initial contents of seen.', 'A was marked before the loop, so D skips it. BFS still visits A B C D. For precise recursive DFS ordering on arbitrary graphs use explicit frames with a per-node neighbor cursor.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set'
  },
  presenter: {
    aim:'Move one display decision out of a browser-specific view.',
    why:'A course screen should explain when there are no enrollments. A presenter can request rows from a model and choose a view operation. This gives a small test boundary but adds an interface to maintain.',
    code:`function present(model, view) {
  const rows = model.list();
  if (!rows.length) return view.empty();
  view.show(rows);
}
present({ list: () => [] }, {
  empty: () => console.log("No courses"),
  show: rows => console.log(rows.length)
});`,
    output:'No courses',
    options:['Empty list','Two courses'],
    lanes:['Model','Presenter','View','Console'],
    frames(many) {
      const value=many?'2 rows':'0 rows';
      return [
        [6,'Supply collaborators when opening the view.','ready','present','waiting',''],
        [2,'Read the model through its list interface.',value,'read','waiting',''],
        [3,'Choose the display operation based on row count.',value,many?'show':'empty','waiting',''],
        [many?8:7,'The view owns the display mechanism.',value,'done',many?'list':'empty message',many?'2':'No courses']
      ];
    },
    compare:[['Passive view','Forwards user events and implements display operations'],['Presenter','Coordinates a model and chooses those operations']],
    mistake:'Importing document inside the presenter ties tests to a browser. Pass a narrow view object and verify its calls. Keep billing and eligibility rules in the domain model.',
    interview:['When is the extra layer worth keeping?','Complex presentation decisions or multiple views can benefit from isolated tests. A static one-line display may have little coordination logic to isolate.'],
    task:['Write a recording view that proves show never runs for zero rows.', 'Store method names in an array.', 'Use empty: () => calls.push("empty") and show: () => calls.push("show"). After present with an empty list, expect exactly ["empty"].'],
    source:'https://martinfowler.com/eaaDev/PassiveScreen.html'
  },
  product: {
    aim:'Choose the smallest end-to-end release that tests a booking hypothesis.',
    why:'A school needs to know if a live tutoring slot helps learners attend. Start with one time slot and manual confirmations. For this fictional pilot the team chooses a review threshold of six attendees from ten invited learners. That small sample motivates follow-up interviews, not a population claim.',
    code:`function pilot(invited, booked, attended) {
  if (!invited || !booked) return "Review access";
  if (attended / invited < 0.6) return "Interview learners";
  return "Test a second cohort";
}
console.log(pilot(10, 8, 6));`,
    output:'Test a second cohort',
    options:['6 attend · 8 book','3 attend · 8 book','No bookings'],
    lanes:['Invited','Booked','Attended','Decision'],
    frames(mode) {
      const booked=mode===2?'0':'8', attended=['6','3','0'][mode];
      return [
        [1,'Write the hypothesis and choose the invited cohort before collecting outcomes.','10','','',''],
        [2,'Separate inability to book from attendance after booking.','10',booked,'',mode===2?'Review access':'Check attendance'],
        [mode===2?2:3,'Use invited learners as the denominator. Record counts alongside percentages.','10',booked,attended,['60%','30%','Review access'][mode]],
        [mode===2?2:mode?3:4,'Choose the next investigation. No result here proves causation.','10',booked,attended,['Test a second cohort','Interview learners','Review access'][mode]]
      ];
    },
    compare:[['Proof of concept','Can the reminder system deliver a message?'],['Prototype','Can a learner find the booking control?'],['Product MVP','Will learners actually book and attend?']],
    mistake:'Measuring clicks alone hides problems after booking. Record attendance with minimal necessary information, define a time window and investigate drop-off before building automated scheduling.',
    interview:['How would you prioritize a calendar integration?','Look for evidence that missed appointments come from forgotten dates. Test a simple reminder first and compare attendance and support effort.'],
    task:['Eight people book but only four attend. Compare the two rates.', 'Use both invited learners and booked learners as denominators.', 'Attendance is 4/10 or 40% of invitees and 4/8 or 50% of bookings. Under the pilot rule, interview learners about barriers.'],
    source:'https://agilealliance.org/glossary/mvp/'
  },
  offline: {
    aim:'Predict which lesson a returning learner reads when connectivity changes.',
    why:'A controlled page can ask a service worker for a saved lesson. Cache-first favors availability. A network-first strategy tries a fresh response before falling back. This local model uses labels for response bodies and assumes a successful prior install.',
    code:`function read(saved, online) {
  if (saved) return saved;
  if (online) return "lesson v2";
  return "Offline copy unavailable";
}
console.log(read("lesson v1", false));`,
    output:'lesson v1',
    options:['Offline with a saved copy','Offline with no copy','Online with no copy','Online with a stale copy'],
    lanes:['Page','Worker','Cache storage','Response'],
    frames(mode) {
      const saved=mode===0||mode===3, online=mode>=2;
      return [
        [1,'A controlled reader requests a lesson.',online?'online':'offline','fetch event',saved?'v1':'empty',''],
        [2,'Check for a matching cached response.','GET lesson',saved?'hit':'miss',saved?'v1':'empty',''],
        [saved?2:online?3:4,saved?'The cache-first branch returns the stored version without a fresh request.':online?'Fetch the lesson from the origin.':'No response is available. Explain how to download it later.','reader',saved?'local':online?'network':'fallback',saved?'v1':'empty',saved?'lesson v1':online?'lesson v2':'Offline copy unavailable']
      ];
    },
    compare:[['Cache first','Fast saved reads with possible staleness'],['Network first','Fresh content when reachable, with a fallback delay']],
    mistake:'Assuming installation saved every lesson leads to empty offline screens. Verify downloads, provide a visible unavailable state and version caches. Avoid caching private responses in shared caches.',
    interview:['Why can a first visit behave differently?','An active service worker only intercepts requests from controlled clients. Registration, installation, activation and control are distinct lifecycle steps.'],
    task:['Add a network-first branch for online learners. What should happen on a fetch failure?', 'Keep the cached response until a replacement succeeds.', 'Attempt the fresh request first. If it fails, return a saved response or the explicit unavailable state. Check response status separately from network exceptions.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers'
  },
  canary: {
    aim:'Separate a small sample from evidence of a faulty release.',
    why:'A tutoring service tests a new scheduler on one traffic slice. This simplified policy uses fictional thresholds. A real gate also needs adequate sample size, latency checks and an incident plan.',
    code:`function decide(errors, requests, baseline) {
  if (requests < 100) return "hold";
  const rate = errors / requests;
  if (rate > baseline + 0.01) return "roll back";
  return "expand gradually";
}
console.log(decide(4, 200, 0.005));`,
    output:'roll back',
    options:['4 failures in 200','1 failure in 200','1 failure in 10'],
    lanes:['Control','Candidate','Gate','Decision'],
    frames(mode) {
      const n=mode===2?10:200, errors=mode?1:4;
      return [
        [1,'Observe both releases over the same window.','0.5% errors',errors+' / '+n,'sample',''],
        [2,'Check minimum exposure.','0.5%',String(n),'100 requests',n<100?'hold':'continue'],
        [[4,5,2][mode],n<100?'Collect more observations while monitoring harm.':'Compare error rates against a 1.5% ceiling.','0.5%',errors/n*100+'%','error rate',['roll back','expand gradually','hold'][mode]]
      ];
    },
    compare:[['Canary','Increase traffic in stages while watching service indicators'],['Blue-green','Maintain two environments and switch traffic between them']],
    mistake:'Global error counts can hide a failing minority. Segment by release and route. Keep stored data backward compatible so rollback remains viable.',
    interview:['Why monitor the control group?','Both releases can suffer from a shared dependency failure. Compare each group against its own healthy baseline too.'],
    task:['If 3 of 200 requests fail, does this rule roll back?', 'Check the strict comparison.', '3/200 is exactly 1.5%. Equality passes this rule. Review boundary behavior before rollout.'],
    source:'https://sre.google/workbook/canarying-releases/'
  },
  latency: {
    aim:'Explain how a slow minority affects latency percentiles.',
    why:'A search page can feel unreliable with a fast median. This fixture models twenty completed requests with a fast path and a slower storage path. All durations are simulated milliseconds.',
    code:`function p95(times) {
  if (!times.length) return null;
  const sorted = [...times].sort((a,b) => a - b);
  return sorted[Math.ceil(sorted.length * 0.95) - 1];
}
console.log(p95([...Array(19).fill(40), 900]));`,
    output:'40',
    options:['One slow request','Two slow requests','Five slow requests'],
    lanes:['Simulated samples','Slow share','Rank 19','p95 / max'],
    frames(mode) {
      const n=[1,2,5][mode], times=[...Array(20-n).fill(40),...Array(n).fill(900)];
      return [
        [6,'Some requests waited on storage.','20',n*5+'%','',''],
        [3,'Sort numerically to avoid treating times as strings.',(20-n)+' × 40 ms',n+' × 900 ms','',''],
        [4,'Convert rank 19 to index 18.','20',n*5+'%',times[18]+' ms',times[18]+' / 900 ms']
      ];
    },
    compare:[['Median','Describes the center of the observations'],['p95','Tracks a slower experience while excluding some extremes']],
    mistake:'Averaging server percentiles loses distribution information. Combine raw samples or compatible histograms. Report timeouts, throughput and load alongside successful latency.',
    interview:['Can p95 meet its target while some users wait too long?','Yes. Inspect later percentiles and break results down by endpoint and cohort.'],
    task:['Replace a slow response with a timeout. What should appear?', 'Successful durations now describe fewer attempts.', 'Count the timeout as a failure and label the latency population. A faster successful p95 alone cannot establish recovery.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/API/Performance/now'
  },
  'http-test': {
    aim:'Check a rejected enrollment request for unintended writes.',
    why:'An enrollment endpoint used to write an empty record before reporting a validation failure. This snippet models observations from a disposable fixture. A real integration test would send the request and query storage.',
    code:`function verify(before, after, status) {
  if (status !== 400) return "wrong status";
  if (after !== before) return "unexpected write";
  return "passed";
}
console.log(verify(2, 2, 400));`,
    output:'passed',
    options:['Correct rejection','Write before rejecting','Unexpected success'],
    lanes:['Before','HTTP','After','Assertion'],
    frames(mode) {
      const status=mode===2?'201':'400', after=mode?'3':'2';
      return [
        [6,'Arrange a fixture with two rows.','2','','',''],
        [2,'Send the invalid request. Check the response.','2',status,'',mode===2?'wrong status':'status passed'],
        [mode===2?2:3,'The count reveals writes even if the status looks right.','2',status,after,['passed','unexpected write','wrong status'][mode]]
      ];
    },
    compare:[['Unit','Check a validation rule directly'],['Integration','Run the request through middleware into storage'],['Smoke','Check a critical path after a build']],
    mistake:'Shared rows can change under parallel tests. Isolate fixtures and check record contents when counts could hide an update.',
    interview:['What should a mock leave out?','Replace unrelated external services. Keep the middleware and storage boundary real when it caused the original failure.'],
    task:['Check a successful creation.', 'Check both count and returned identity.', 'Require status 201, an increase of one and a successful read-back of the expected fields by ID.'],
    source:'https://nodejs.org/api/test.html'
  }
};
