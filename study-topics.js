// Small searchable records. Detailed examples and models load only for an open investigation.
function investigation(id, anchor, title, minutes, prerequisite, next, related, principle, goal, answer, alternative, reason) {
  const [track, number] = anchor.split('/');
  return { id:'explore-'+id, key:id, slug:track==='modern-web-development'?track:'roadmap-'+track, lesson:Number(number), title,
    kind:'investigation', version:1, minutes, prerequisite, next, related, principle, goal, answer, alternative, reason };
}

function browserInvestigation(...fields) {
  const x = investigation(...fields);
  return {...x, id:'explore-js-'+x.key};
}

function reactInvestigation(...fields) {
  const x = investigation(...fields);
  return {...x, id:'explore-react-'+x.key};
}

function nextInvestigation(...fields) {
  const x = investigation(...fields);
  return {...x, id:'explore-next-'+x.key};
}

function backendInvestigation(...fields) {
  const x = investigation(...fields);
  return {...x, id:'explore-backend-'+x.key};
}

// Named records keep curriculum links and the recall prompt searchable without loading the example.
function studyTopic({key, pack, anchor, title, minutes, prerequisite, related, next,
  principle, check, also = [], version = 1}) {
  const item = investigation(key,anchor,title,minutes,prerequisite,next,related,principle,
    check.question,check.answer,check.alternative,check.reason);
  return {...item,id:'explore-'+(pack?pack+'-':'')+key,also,version};
}

// Each step is [stage label, source line, explanation, ...lane values].
// Adapt authored scenarios to the existing timeline and the selected sandbox.
function studySequence({scenarios, runtime='guided', ...lesson}) {
  if (!['guided','node','javascript'].includes(runtime)) throw Error('Unknown study runtime '+runtime);
  const example = i => [scenarios[i].code ?? lesson.code,scenarios[i].output];
  const [code,output] = example(0);
  return {
    ...lesson,code,output,example,variant:example,
    node:runtime==='node',guided:runtime==='guided',
    options:scenarios.map(s=>s.name),
    frames:i=>scenarios[i].steps.map(step=>step.slice(1)),
    stages:i=>scenarios[i].steps.map(step=>step[0])
  };
}

const investigations = [
  investigation('closures','javascript/10','Closures and lexical scope',12,'javascript/6','promises','javascript/25',
    'A closure pairs a function with access to its surrounding lexical environment. A counter can keep private state between calls because its function can still reach the original binding.',
    'Two calls to makeCounter create A and B. After A(), A(), what does B() return?', '1','3',
    'Each invocation creates its own binding. Two references to the same returned function would instead share a counter.'),
  investigation('browser-loop','javascript/21','Browser event loop and microtasks',14,'promises','node-loop','javascript/28',
    'A browser event loop coordinates tasks, microtask checkpoints and rendering opportunities. A ready timer must wait for running JavaScript and the microtask checkpoint to finish.',
    'A microtask adds another microtask. Which runs first, the new microtask or an already eligible timer task?', 'The new microtask','The timer task',
    'The checkpoint drains the queue, including jobs appended while it runs. A long chain can delay input and paint.'),
  investigation('promises','javascript/17','Promises and async/await',14,'javascript/6','javascript/19','browser-loop',
    'A promise represents a future outcome. An async function returns a promise, suspending its own execution at await while other code continues. Rejection resumes the function by throwing at the await.',
    'What happens when an awaited promise rejects inside a try block and the catch returns 0?', 'The async function fulfills with 0','The caller always gets a rejection',
    'Returning a fallback handles that failure. Throw again if the caller needs to distinguish failure from a real zero.'),
  investigation('effects','react/8','useEffect dependencies and cleanup',15,'react/3','reconcile','closures',
    'An effect keeps a committed component synchronized with an external system. React compares each dependency using Object.is. A changed room needs a new subscription and cleanup of the previous one.',
    'The room changes from A to B. Which room should the previous cleanup leave?', 'A','B',
    'The cleanup closes over the values from its own setup. The next setup connects B after A is released.'),
  investigation('reconcile','react/15','Virtual DOM and reconciliation',14,'react/5','rendering','react/16',
    'Virtual DOM is shorthand for descriptions of a desired UI. Reconciliation matches elements across renders. Type, key and position within a parent help React decide which state survives.',
    'A row with an edited draft moves within the same list. What keeps its state with the record?', 'A stable record ID as key','The new array index as key',
    'A stable key lets React match the same type of child under that parent after reordering. An index identifies a slot.'),
  investigation('rendering','react/25','CSR vs SSR vs SSG vs ISR',18,'react/20','system-design/7','reconcile',
    'Client-side rendering builds UI in the browser. Server-side rendering can produce HTML per request. Static site generation builds ahead of visits. Incremental static regeneration can refresh a saved page after deployment.',
    'A cached page may be slightly stale while a background rebuild runs. Which strategy models this?', 'Time-based ISR','Uncached per-request SSR',
    'On the first request after the freshness window, this ISR model serves the old page and triggers regeneration. A successful rebuild updates later visits.'),
  investigation('rest','node/8','REST API request lifecycle',15,'foundations/6','node/9','mcp',
    'Representational State Transfer organizes interactions around resources and representations. A request provides the context needed to handle it. A database can still hold durable resource state.',
    'A POST creates course 7. Which response communicates creation and a way to retrieve it?', '201 with Location /courses/7','204 with a JSON response body',
    '201 reports creation. Location can identify the new resource. A 204 response cannot contain a message body.'),
  investigation('node-loop','node/15','Node.js event loop and libuv',16,'node/4','node/17','browser-loop',
    'Node schedules JavaScript callbacks around I/O. libuv coordinates polling and timers. The check phase runs setImmediate callbacks. Long synchronous work on the event loop delays other clients even if I/O has finished.',
    'Inside a file read callback, schedule setImmediate and setTimeout with delay 0. Which normally runs first in Node?', 'The immediate','The timer',
    'Scheduling both during this I/O cycle lets the check phase run the immediate first. Do not infer the same order from top-level scheduling.'),
  investigation('rag','system-design/29','Generative AI and retrieval-augmented generation (RAG)',18,'system-design/29','mcp','databases/6',
    'A generative model predicts successive tokens given context. Retrieval-augmented generation supplies relevant passages at request time so an answer can cite current evidence. Embeddings represent meaning as vectors for similarity search.',
    'A policy changes today. What makes the new wording available to this retrieval system?', 'Replace stale chunks and refresh their embeddings','Increase the model temperature',
    'Sampling changes variation. Updating the searchable evidence changes which passages can reach the model. Check that the answer actually follows from them.'),
  investigation('mcp','node/8','Model Context Protocol (MCP) tools',16,'rest','rag','system-design/27',
    'MCP is a protocol for connecting AI applications to external capabilities. A host manages clients. Each client talks to a server that can expose tools, resources and prompts. Discovery describes a capability. The host still decides whether to use it.',
    'The host lists tools but the user declines the proposed action. What should this client do?', 'Stop before tools/call','Invoke the tool because discovery succeeded',
    'Listing gives the host a description and schema. Approval and application policy are separate decisions before invocation.'),
  investigation("hoist", "javascript/1", "Hoisting and the temporal dead zone", 10, "javascript/1", "closures", "javascript/10", "Hoisting describes behavior visible before a declaration executes. Scope setup creates bindings. A function declaration is initialized early, var starts as undefined and a let binding stays uninitialized until its declaration runs.", "What happens if you read a let binding before its declaration in the same block?", "A ReferenceError", "It evaluates to undefined", "The lexical binding exists in the temporal dead zone. An outer variable with the same name cannot supply the value."),
  investigation("hooks", "react/16", "React hooks and render counts", 18, "react/3", "effects", "reconcile", "State and reducers queue UI updates. A ref keeps mutable data across renders. Context supplies a value from a provider. Memoization can reuse work or a function identity when dependencies stay equal.", "Which operation by itself schedules no render?", "Changing ref.current in a click handler", "Updating a state count from 0 to 1", "A ref keeps its identity. React does not subscribe to assignments to current. Use state for values that must appear immediately."),
  investigation("app-router", "react/20", "Next.js App Router and dynamic segments", 12, "react/1", "rendering", "react/11", "In the App Router, nested folders describe URL segments. A page file makes a segment publicly accessible. A bracketed segment binds a value from the path. A route group organizes files without contributing a URL segment.", "What path opens app/(school)/courses/[id]/page.tsx for record 7?", "/courses/7", "/school/courses/7", "Parentheses group routes. The dynamic segment consumes exactly one value in this example."),
  investigation("middleware", "node/7", "Express middleware and control flow", 12, "node/6", "rest", "node/12", "An Express application runs a stack of matching handlers in registration order. A handler can end the response, call next to continue or pass an error to error middleware.", "What happens when a synchronous middleware returns without sending a response or calling next?", "The request can remain pending", "Express automatically advances", "Returning ends this function. Express still needs an explicit response or a transfer of control."),
  investigation("aggregate", "databases/16", "MongoDB collections and aggregation pipelines", 16, "databases/5", "databases/6", "rest", "An aggregation pipeline feeds each stage’s result into the next. Filtering, grouping, sorting and joining related documents produce a report without copying the entire collection into the application.", "What does a match on status before group change?", "Which source documents contribute to totals", "Only the order of the groups", "A match removes documents before accumulation. A later sort rearranges the results without removing them."),
  investigation("narrow", "typescript/8", "Type narrowing and exhaustive checks", 12, "typescript/4", "typescript/15", "rest", "A discriminated union gives each case a literal tag. TypeScript follows the checks in your control flow and removes impossible cases. The never type describes a point where no case should remain.", "After all tags are handled, which type should be assignable to the unreachable remainder?", "never", "unknown", "unknown can hold any value. An assignment to never fails as soon as a newly added case can reach that line."),
  investigation("sessions", "system-design/17", "Session lifecycle and authorized requests", 13, "foundations/6", "system-design/31", "rest", "A server session records a verified sign-in for a limited time. A browser sends its opaque session cookie on applicable requests. The server checks both current session validity and permission for each protected operation.", "A signed-in learner lacks instructor permissions. What should a course editing endpoint do?", "Deny the edit with 403", "Accept the edit because the session is active", "Authentication establishes identity. Authorization decides whether the operation is allowed for this resource."),
  investigation("balance", "system-design/5", "Round-robin load balancing", 12, "system-design/3", "system-design/4", "node-loop", "A load balancer selects a healthy backend for each request in this simplified pool. Round robin rotates through eligible servers. Adding capacity helps only if the work can be distributed.", "What does equal request count guarantee for two healthy servers?", "An even count over full rotations", "Equal CPU time and response latency", "The cost of individual requests can vary. Compare queue time and service time as well as counts."),
  investigation("cache", "databases/15", "Redis cache hits, expiry and invalidation", 12, "system-design/6", "system-design/26", "aggregate", "Cache-aside reads the cache first, fetches the database on a miss and saves a copy for later. A time to live (TTL) limits reuse of a copy. Invalidation can remove it sooner when a write changes the source.", "The source changes two seconds after a five-second cache fill. What can a read at second three return without invalidation?", "The earlier value", "Always the new value", "Database writes do not automatically change independent cache entries. Readers can observe stale data until invalidation or expiration."),
  investigation("socket", "system-design/18", "WebSocket connection and reconnection", 14, "foundations/13", "system-design/33", "node/20", "A WebSocket carries messages in both directions after connection setup. A server can relay a message to other connected users. Reconnecting creates a new connection and leaves message recovery to the application.", "A client reconnects after missing a message. What can restore the gap?", "Ask for retained messages after its last sequence number", "Assume the new connection replays everything", "A new socket has no built-in history of earlier messages. Recovery requires an application protocol and retained events."),
  investigation("three", "html/11", "Three.js scene and camera playground", 18, "javascript/8", "javascript/25", "css/17", "Three.js represents a world as a scene graph. A mesh pairs geometry with a material. A camera projects that world onto a flat view. A renderer draws the view into a canvas.", "Which change brings a centered object closer in the image while leaving its geometry unchanged?", "Move the camera closer within the clipping range", "Increase the directional light intensity", "A perspective projection makes a nearby object appear larger. Lighting affects surface shading."),
  investigation("generation", "system-design/29", "Generative AI tokens and streaming", 12, "javascript/7", "rag", "socket", "A language model predicts a distribution over possible next tokens given a context. A decoder selects a token, appends it and repeats. Streaming exposes partial output before the final token arrives.", "Why can the same prompt yield different text?", "Sampling may select different tokens from the distribution", "Streaming changes the training data", "Generation can involve random selection. Streaming changes when results reach the user."),
  investigation("agent", "node/19", "AI agents and deterministic workflows", 13, "mcp", "system-design/27", "rag", "A workflow follows a predefined sequence. An agent can choose its next action from observations and available tools. Both need explicit limits and a way to report uncertainty.", "A lookup repeatedly returns no evidence. What limits repeated calls?", "A host-enforced action budget and stop rule", "A longer prompt alone", "The host can count attempts and stop when a limit is reached even if a planner suggests another lookup."),
  investigation("traverse", "foundations/11", "BFS and DFS in JavaScript", 15, "foundations/10", "python/34", "python/33", "Breadth-first search visits a graph in distance layers using a queue. Depth-first traversal follows a branch using recursion or a stack. Marking discovered nodes prevents repeated work on cycles.", "Which search gives the fewest edges to a destination in an unweighted graph?", "Breadth-first search", "Any depth-first traversal", "The queue processes shallower discoveries before deeper ones. Weighted costs need a different argument."),
  investigation("presenter", "engineering/11", "MVP architecture · Model-View-Presenter", 13, "javascript/6", "engineering/13", "react/3", "In a passive-view form of Model-View-Presenter, the view forwards user events and displays results. The presenter coordinates decisions with a model. The model holds data and rules independently of display code.", "Where can you test the decision to show an empty state without rendering a DOM?", "In a presenter test with a recording view", "Only in the browser", "Injecting a view interface lets a test capture what the presenter asks to display."),
  investigation("product", "engineering/12", "Product MVP · Minimum Viable Product", 12, "system-design/32", "engineering/5", "presenter", "A minimum viable product is a small usable release designed to test a product assumption with real users. Choose the decision, target group and observable outcome before building.", "A prototype tests whether users understand the layout. What would a product MVP add here?", "A usable way to book and attend a session", "More polished screenshots alone", "This hypothesis concerns actual attendance. A real booking flow and measured attendance provide evidence about that behavior."),
  investigation("offline", "modern-web-development/4", "Service Workers and offline-first reading", 15, "javascript/19", "engineering/5", "cache", "A service worker can intercept a controlled page’s network request and return a cached response. An offline-first reader plans for a missing connection, missing copy and stale content.", "A visitor has no connection and never saved the page. What can a cache-only read return?", "A missing result that needs an offline fallback", "The latest page from the origin", "A cache can only supply entries that were stored and still exist. A first visit cannot depend on a prior download."),
  investigation("canary", "engineering/8", "Canary deployment and rollback", 14, "engineering/5", "engineering/17", "balance", "A canary exposes a new release to a limited share of requests alongside a comparison group. Compare representative traffic before expanding exposure.", "The canary has 2 failures in 10 requests. The control has 5 in 1000. Which has a higher observed failure rate?", "The canary", "The control", "2/10 is 20%. 5/1000 is 0.5%. Small samples are noisy and counts alone ignore exposure."),
  investigation("latency", "engineering/14", "Load testing and tail latency", 12, "system-design/2", "system-design/20", "balance", "A percentile describes a position in a sorted set of measurements. Nearest-rank p95 is the smallest duration reached by at least 95% of observations. A minority of slower requests can remain hidden.", "In 20 sorted observations which position gives nearest-rank p95?", "The nineteenth", "The twentieth", "Round 0.95 times 20 up to an integer. Here it is exactly 19. The maximum is rank 20."),
  investigation("http-test", "node/14", "API integration and regression tests", 12, "middleware", "engineering/5", "canary", "An integration test exercises parts together across their interface. A regression test records a failure already fixed. A smoke check quickly verifies essential behavior after a build.", "A rejected request returns 400 but creates a row. Which assertion catches this?", "Compare the row count before and after", "Check only the HTTP status", "The response status looks correct. A storage invariant catches the write."),
  browserInvestigation("contexts", "javascript/10",
    "Global and function execution contexts", 12, "javascript/6", "closures", "hoist",
    "An execution context holds information needed to run code. A classic browser script uses a global context. Each call creates a function context with local bindings and a link to its defining environment.",
    "A function reads an outer variable. A caller declares the same name locally. Which scope controls the read?", "The function’s defining scope", "The most recent caller’s local scope", "The call stack records who is running. The lexical environment chain determines which binding a name resolves to."),
  browserInvestigation("copy", "javascript/12",
    "Shallow copy, deep copy and shared references", 13, "javascript/8", "weak", "javascript/27",
    "A spread operation creates a new outer object. Nested objects can still be shared. structuredClone copies a supported graph, preserving repeated references within the clone.",
    "Two fields reference one object. After structuredClone, do those two fields inside the clone still refer to one object?", "Yes, the shared relationship survives", "No, every field gets an independent record", "The clone process tracks previously visited objects. Repeated references can still point to the same cloned object."),
  browserInvestigation("weak", "javascript/25",
    "WeakMap, WeakSet and object lifetime", 11, "copy", "memo", "closures",
    "WeakMap associates metadata with keys without keeping the keys alive by itself. WeakSet records membership under the same lifetime principle. This example uses objects as keys.",
    "Can a learner reliably count all live WeakMap keys?", "No, the keys cannot be enumerated", "Yes, read its size property", "Collection timing is deliberately unobservable through enumeration. Use a Map when you need to list or count entries."),
  browserInvestigation("memo", "javascript/27",
    "Memoization and cache keys", 12, "closures", "javascript/28", "cache",
    "Memoization stores the result of a calculation for a specific set of inputs. A later call can skip that work if its key captures every input affecting the answer.",
    "A pricing rule depends on amount and currency. Why is an amount-only key unsafe?", "A cached result can belong to a different currency", "Map always converts currency codes to numbers", "Cached work is reusable only when the relevant inputs match. A cache hit can otherwise return the wrong result."),
  browserInvestigation("compose", "javascript/27",
    "Currying and function composition", 12, "closures", "memo", "javascript/13",
    "Currying transforms a multiple-argument operation into a series of one-argument functions. Composition connects functions so the output of one becomes the input to another.",
    "If compose(f, g) means x => f(g(x)), which function receives the original input?", "g", "f", "The inner call g(x) supplies the argument to f. Reversing the order can change both data type and meaning."),
  browserInvestigation("cancel", "javascript/19",
    "Fetch cancellation with AbortController", 14, "promises", "effects", "browser-loop",
    "AbortController sends a one-way cancellation signal to cooperating APIs. Fetch can observe the signal during a request and while reading a response body. Each new operation needs a fresh controller if the previous one was aborted.",
    "Does aborting the client guarantee a server already handling the request undoes its work?", "No, the server may already have committed it", "Yes, abort is a database rollback", "Client cancellation limits waiting and consumption. Server-side transactions and retry behavior need their own design."),
  browserInvestigation("worker", "javascript/21",
    "Web Workers and transferable buffers", 14, "browser-loop", "javascript/25", "node-loop",
    "A dedicated worker runs code in another execution environment and exchanges messages with its creator. Structured cloning normally copies data. Transferring an ArrayBuffer moves ownership and detaches the sender’s buffer.",
    "After transferring an ordinary ArrayBuffer, what does the sender observe?", "A detached buffer with byteLength 0", "Two writable copies of the same buffer", "The receiver owns the transferred storage. Keep a copy beforehand if the sender still needs the bytes."),
  browserInvestigation("callbacks", "javascript/17",
    "Callback hell and promise composition", 12, "javascript/6", "promises", "browser-loop",
    "Callback hell describes nested control flow where errors, ordering and completion become hard to follow. A promise adapter can put an error-first callback behind a single fulfillment or rejection boundary.",
    "What should a promise adapter do when the callback reports an error?", "Reject with that error", "Return the error from the callback and leave the promise pending", "A return exits the callback. The promise settles only through its resolving functions or an appropriate synchronous throw."),
  browserInvestigation("events", "javascript/9",
    "Event capturing, bubbling and delegation", 13, "javascript/6", "observers", "javascript/10",
    "Events can travel through ancestors on the way to a target and bubble back afterward. Delegation lets one ancestor handle actions from many descendants. Capture and bubbling describe different phases.",
    "A child receives a non-bubbling event. Can an ancestor’s capture listener still run?", "Yes, capture can occur before the target", "No, non-bubbling disables the entire event path", "The bubbles flag governs the return phase. Capture can still reach ancestors along the event path."),
  browserInvestigation("observers", "javascript/9",
    "IntersectionObserver, MutationObserver and ResizeObserver", 15, "javascript/9", "javascript/28", "css/16",
    "An observer reports a specific kind of change. IntersectionObserver tracks intersection with a root. MutationObserver tracks requested DOM mutations. ResizeObserver reports element dimensions.",
    "A sidebar narrows when another panel opens without a window resize. Which API can report its new box size?", "ResizeObserver", "MutationObserver alone", "Computed dimensions can change without a matching DOM mutation. Observe the actual element box."),
  browserInvestigation("bom", "javascript/9",
    "Browser Object Model (BOM) and navigation", 10, "javascript/9", "javascript/19", "offline",
    "BOM is an informal term for browser-facing facilities such as window.location, history and navigator. The DOM represents the document tree. A URL change and a DOM update are separate operations.",
    "What event normally lets a single-page app restore UI after the user goes Back?", "popstate", "A click on the original navigation link", "History traversal changes the active entry. The application can read current location and state when popstate fires."),
  reactInvestigation("layout", "react/8",
    "useLayoutEffect and browser paint", 12, "effects", "reconcile", "react/21",
    "A layout effect runs after DOM mutations and before the browser repaints. It can measure the committed layout and schedule a correction before that paint. It also blocks painting while it runs.",
    "A tooltip must measure a real node before its first visible position. Which timing fits?", "A short layout effect", "A calculation during render that reads the future DOM", "React has committed the new DOM by the layout phase. Render can still be discarded and cannot count on that DOM."),
  reactInvestigation("ids", "react/21",
    "useId and accessible forms", 11, "react/7", "handle", "reconcile",
    "useId gives a mounted component an opaque identifier for accessibility relationships. Use that identifier to connect a label, input and help text, even when the form field appears twice.",
    "A list is reordered. Where should each row’s React key come from?", "The record’s stable identifier", "A useId call inside the map loop", "Keys identify data among siblings. A Hook belongs at the top level of a component and useId labels its DOM relationships."),
  reactInvestigation("handle", "react/21",
    "useImperativeHandle and uncontrolled inputs", 14, "react/7", "layout", "ids",
    "An uncontrolled input stores its current text in the DOM. A parent can ask a child for a limited capability, such as focusing that input, through an imperative handle. The child keeps the actual DOM ref private.",
    "A parent needs to move focus after validation. What is a small public interface?", "Expose a focus method", "Expose the child’s entire internal state", "A narrow handle expresses one supported operation. The child can replace its markup later."),
  reactInvestigation("external", "react/17",
    "useSyncExternalStore and immutable snapshots", 16, "react/10", "react/12", "hooks",
    "External stores can change independently of React. useSyncExternalStore lets a component subscribe and read a consistent snapshot. A store must tell React when a read may have changed.",
    "What should getSnapshot return during repeated reads when nothing has changed?", "The same value by Object.is", "A newly allocated wrapper on every call", "Returning a different object each time makes an unchanged store appear to be continually updating."),
  reactInvestigation("classes", "react/3",
    "Class components and queued state", 12, "react/2", "effects", "hooks",
    "A React class extends Component and returns UI from render. Calling setState schedules an update. When the next value depends on the previous one, updater functions allow multiple queued changes to compose.",
    "A click queues two increments using the same captured count of 0. Both objects contain count 1. What count is committed?", "1", "2", "Both object updates supply the same replacement for count. Functional updaters receive the result from the earlier updater."),
  reactInvestigation("patterns", "react/2",
    "Higher-order components and render props", 14, "react/2", "compound", "closures",
    "A higher-order component takes a component and returns an enhanced component. A render prop is a function a component calls to produce part of its output. They move different decisions across a component boundary.",
    "Why define the enhanced component outside the parent’s render?", "To keep the component type stable across renders", "To turn every child into a singleton", "Calling the wrapper factory on every render can produce a new component type and discard local child state."),
  reactInvestigation("compound", "react/10",
    "Compound components and shared context", 15, "react/10", "external", "patterns",
    "Compound components coordinate through a shared parent while callers decide how to arrange the parts. A context provider can keep each group independent without manually threading the same props through every child.",
    "Two panels have separate providers. Which one supplies the value for a nested toggle?", "The nearest matching provider above it", "Whichever provider mounted first", "A context read follows the current ancestry. Separate providers can expose separate state for each group."),
  reactInvestigation("fiber", "react/24",
    "React Fiber and interruptible rendering", 16, "reconcile", "react/16", "react/24",
    "Fiber is React’s internal representation of units of work and their relationships. React can prepare render work, pause it or start again before committing. These internals help explain transitions but are not a public scheduling contract.",
    "A lower-priority render is abandoned. Should it have sent a network mutation during rendering?", "No, render must be pure", "Yes, every render is guaranteed to commit", "Render can be repeated or discarded. Place user-triggered mutations in event handlers and synchronize committed state with effects."),
  nextInvestigation("routers", "react/20",
    "Next.js architecture · Pages Router to App Router", 12, "app-router", "lifetime", "rendering",
    "Both routers map files to URLs. A Pages Router page can load request data with getServerSideProps. In the App Router an async Server Component can read data directly and pass serializable props to small Client Components.",
    "Which file can replace pages/books/[id].tsx at the same URL?", "app/books/[id]/page.tsx", "app/books/page/[id].tsx",
    "The bracketed directory captures one segment. Remove the older route when moving that URL to avoid a conflict."),
  nextInvestigation("lifetime", "react/20",
    "Layouts, templates and state on navigation", 11, "routers", "slots", "reconcile",
    "A shared layout can keep a mounted Client Component alive between routes. Next.js gives a template a key that changes at its segment boundary. Remounting resets local state and runs effect cleanup.",
    "A search parameter changes while the segment stays the same. Does that alone give the template a new key?", "No", "Yes",
    "A query change can update page content without changing that template’s segment identity."),
  nextInvestigation("slots", "react/20",
    "Parallel routes and intercepting a photo link", 14, "lifetime", "handlers", "react/23",
    "Parallel routes let a layout render a named slot beside its children. An intercepting route can show a detail view over the feed during client navigation while a direct visit opens the full page.",
    "Does @modal add a literal /@modal part to the photo URL?", "No", "Yes",
    "Slots describe where to render content. Route segments determine the public path."),
  nextInvestigation("handlers", "react/20",
    "Route Handlers · HTTP dispatch and input errors", 13, "rest", "freshness", "middleware",
    "An App Router route.js file exposes functions named for HTTP methods. Next dispatches supported requests to those exports and the handler builds a Web Response. A request for a method without an applicable handler can fail before any application logic runs.",
    "Only GET is exported. Which status should a POST receive?", "405 Method Not Allowed", "400 Bad Request",
    "The route exists. POST has no handler. A malformed GET input would instead reach our validation code."),
  nextInvestigation("freshness", "react/26",
    "Server Actions, mutations and cache invalidation", 17, "cache", "stream", "handlers",
    "A Server Action can commit a change and then expire tagged cache entries. Next.js 16 distinguishes waiting for a fresh read with updateTag from allowing a stale read during background refresh with revalidateTag and the max profile.",
    "Which call should an action use when its next tagged read must reflect the committed edit?", "updateTag(tag)", "revalidateTag(tag, 'max')",
    "The max profile allows stale data on the first visit after invalidation. Expiration forces the next read to wait for a new value."),
  nextInvestigation("stream", "react/25",
    "Streaming and partial prerendering with Suspense", 16, "rendering", "locales", "react/18",
    "Streaming lets the server send ready parts of a response while other parts wait. With Next.js Cache Components enabled, partial prerendering can build a reusable shell around a request-time region marked by Suspense.",
    "Where should the request-dependent read happen to let a surrounding heading appear early?", "In a child below Suspense", "In the parent before returning Suspense",
    "The boundary can display its fallback only after the parent has returned it."),
  nextInvestigation("locales", "react/20",
    "Internationalization, metadata and search previews", 13, "app-router", "assets", "stream",
    "A locale segment lets each translation have a stable URL. generateMetadata can read that segment to produce a translated title, canonical URL and alternate language links for search engines.",
    "A translated Hindi page should be indexed separately. Which canonical path fits?", "/hi/books", "/en/books",
    "Each equivalent translation points to itself as canonical and lists the other translation as an alternate."),
  nextInvestigation("assets", "react/25",
    "Images, font delivery and initial rendering", 12, "rendering", "runtime", "latency",
    "next/image can offer multiple image sizes while explicit dimensions reserve space. next/font can serve a project font from the same origin. The browser still has to choose and load the resources it needs.",
    "A photo fills only half the desktop viewport. What describes that display width for image selection?", "A matching sizes rule", "The alt text",
    "The browser uses sizes with the available srcset candidates and screen density. Alternative text describes meaning."),
  nextInvestigation("runtime", "react/20",
    "Deployment · build variables, Node.js and Edge", 14, "handlers", "cache", "canary",
    "A direct reference to NEXT_PUBLIC_ in browser code is replaced with a value at build time. Dynamic server code can read the environment at request time. The deployment runtime also determines which server APIs are available.",
    "One browser bundle moves from preview to production unchanged. Will the inlined preview label update automatically?", "No", "Yes",
    "Changing server environment variables cannot rewrite a shipped JavaScript file. Rebuild or provide public runtime configuration explicitly."),
  backendInvestigation("emitter", "node/15",
    "EventEmitter and synchronous listeners", 10, "node-loop", "pressure", "events",
    "An event emitter keeps listeners by name. Calling emit invokes registered listeners synchronously in registration order. A listener can schedule later work, but emitting an event does not wait for the promise it returns.",
    "When does a once listener unregister?", "Before its first callback runs", "At the end of the process",
    "Removing it first prevents even a nested emission from running it twice."),
  backendInvestigation("bytes", "node/4",
    "Paths, file reads and UTF-8 buffers", 12, "node/3", "pressure", "emitter",
    "A path locates a file and a Buffer represents bytes. Decoding UTF-8 converts those bytes into JavaScript text. Its length counts UTF-16 code units, so the two lengths can differ.",
    "A file holds just é as one precomposed character. What is its UTF-8 byte length?", "2", "1",
    "U+00E9 uses two UTF-8 bytes, c3 and a9, and one UTF-16 code unit."),
  backendInvestigation("pressure", "node/16",
    "Writable streams and backpressure", 14, "bytes", "layers", "node-loop",
    "Backpressure is feedback from a slower consumer. On a healthy Node writable stream a false result from write means the chunk has been accepted and the producer should pause until drain.",
    "Should the producer repeat that chunk after drain?", "No, continue with the next chunk", "Yes, resend the same chunk",
    "The stream already accepted it. Retrying would duplicate part of the output."),
  backendInvestigation("layers", "node/6",
    "Express controllers, services and repositories", 14, "middleware", "cursor", "rest",
    "A route maps a method and path to a controller. The controller translates HTTP input and output. A service enforces application rules. A repository hides the details of retrieving records. Injecting the repository lets the same service run against a fixture.",
    "Where should the rule “only published books are visible” live so it also applies to a scheduled export?", "In a shared service or domain policy", "Only in an HTTP handler",
    "The export can reuse the service without constructing a request object."),
  backendInvestigation("cursor", "node/8",
    "Filtering, sorting and cursor pagination", 15, "layers", "indexes", "replace",
    "A cursor marks where a page ended in a deterministic ordering. For ascending unique integer IDs, filter to later IDs and the selected category, then sort and take a bounded slice.",
    "For ascending IDs 2, 7, 9 and a cursor of 7, which record is next?", "9", "7",
    "A strict comparison excludes the last item already returned."),
  backendInvestigation("replace", "node/8",
    "REST retries, PUT and idempotency", 15, "rest", "stock", "http-test",
    "A method is idempotent when repeating the same request has the same intended server effect as sending it once. A PUT can set a known resource to a chosen representation. Retrying a create-by-POST may allocate an extra resource.",
    "A successful PUT creates a record. Can a repeat return a different status and remain idempotent?", "Yes, if the intended resource state stays the same", "No, the response must be identical",
    "The first creation can return 201 and a later replacement 200. The stored state is what matters."),
  backendInvestigation("indexes", "databases/6",
    "MongoDB compound indexes and query plans", 15, "aggregate", "stock", "cursor",
    "A compound index orders keys first by its leading field and then by subsequent fields within each prefix. A query can use a fixed leading value and an ordered suffix to return a limited result without sorting all matches in memory.",
    "With { team: 1, score: -1 }, what is ordered by decreasing score?", "Rows within each team", "All teams combined",
    "Team is the first key. A score-only ranking across teams does not follow that global order."),
  backendInvestigation("stock", "databases/16",
    "MongoDB embedded stock and atomic updates", 14, "aggregate", "databases/7", "replace",
    "A MongoDB write is atomic at the single-document level. A conditional filter can protect an invariant by checking the remaining count as part of the update. Related fields embedded together can change in one operation.",
    "Two customers compete for the last unit. Which operation guards the count?", "Filter by available >= 1 and decrement in one update", "Read availability and then write an unconditional decrement",
    "The second update must still match the condition when it runs. Once the first consumes the last unit, the predicate fails."),
  studyTopic({
    key:'jobs', pack:'backend', anchor:'node/19', minutes:13,
    title:"Background jobs and message queues",
    prerequisite:'layers', next:'retries', related:'system-design/13',
    principle:"An API can hand work to a queue and respond once the job is accepted. A worker later claims the job, performs the task and reports the outcome. A crash between the effect and its acknowledgement can cause redelivery.",
    check:{
      question:"A receipt worker has accepted a job. Does a 202 response prove the customer has the email?",
      answer:"No, only acceptance is confirmed", alternative:"Yes, the provider has already delivered it",
      reason:"Acceptance, a provider accepting a send request and delivery to an inbox are three different events."
    }
  }),
  studyTopic({
    key:'retries', pack:'backend', anchor:'node/19', minutes:14,
    title:"Retry budgets and exponential backoff",
    prerequisite:'jobs', next:'cron', related:'replace',
    principle:"A retry policy decides which failures may be temporary, how long to wait and when to stop. Exponential backoff grows the delay after each failure so a struggling dependency has time to recover.",
    check:{
      question:"A job allows three total attempts. How many retries can it make after the first failure?",
      answer:"Two", alternative:"Three",
      reason:"The initial call consumes one attempt. A retry count and a total attempt count are different limits."
    }
  }),
  studyTopic({
    key:'cron', pack:'backend', anchor:'node/19', minutes:12,
    title:"Cron schedules and overlapping jobs",
    prerequisite:'jobs', next:'shutdown', related:'retries',
    principle:"A cron schedule describes when to start work. A concurrency policy describes what to do if the previous run is still active. The scheduled time, start time and finish time can all differ.",
    check:{
      question:"A run lasts seven minutes and starts every five minutes. Can the next scheduled time arrive before it finishes?",
      answer:"Yes, two minutes before completion", alternative:"No, the schedule waits for the last run",
      reason:"The next time is computed from the schedule. Overlap handling depends on the scheduler and policy."
    }
  }),
  studyTopic({
    key:'shutdown', pack:'backend', anchor:'node/5', also:[19], minutes:15,
    title:"Graceful shutdown for HTTP and workers",
    prerequisite:'jobs', next:'node/22', related:'node-loop',
    principle:"Graceful shutdown stops new work, gives active requests and jobs time to finish and releases shared resources last. A deadline sets a limit on how long the process can wait.",
    check:{
      question:"When should a shared database pool normally close during shutdown?",
      answer:"After its in-flight users finish", alternative:"Before stopping the HTTP listener",
      reason:"Closing the pool while a request or worker still needs it can turn a clean deployment into a failed write."
    }
  }),
  studyTopic({
    key:'bson', pack:'backend', anchor:'databases/16', minutes:12,
    title:"BSON types and ObjectId lookups",
    prerequisite:'databases/16', next:'schema', related:'indexes',
    principle:"BSON is MongoDB’s binary document format. It distinguishes strings, dates, ObjectIds and several numeric types. A hexadecimal string can display the same characters as an ObjectId while still being a different query value.",
    check:{
      question:"The Node driver queries an ObjectId field using its plain hexadecimal string. Will it match that ObjectId?",
      answer:"No, the BSON types differ", alternative:"Yes, the driver infers every 24-character ID",
      reason:"Use the type stored in the collection. A driver lookup does not perform Mongoose schema casting."
    }
  }),
  studyTopic({
    key:'schema', pack:'backend', anchor:'databases/16', minutes:14,
    title:"MongoDB collection schema validation",
    prerequisite:'bson', next:'mongoose', related:'stock',
    principle:"A collection validator checks writes at the database boundary. A JSON Schema rule can require fields, check BSON types and constrain values across applications that write the same collection.",
    check:{
      question:"A required field is present as the string \"4\". The validator asks for an int. What happens under strict error validation?",
      answer:"The write fails", alternative:"MongoDB stores the number 4",
      reason:"A validator checks the value it receives. Convert trusted input deliberately before the write."
    }
  }),
  studyTopic({
    key:'mongoose', pack:'backend', anchor:'databases/16', minutes:15,
    title:"Mongoose models, casting and query execution",
    prerequisite:'schema', next:'populate', related:'bson',
    principle:"A Mongoose schema describes paths and application rules. A compiled model uses it to construct documents and build queries. Query execution can cast a filter value into the type declared for a path.",
    check:{
      question:"Which call provides a promise for one execution of a Mongoose findOne query?",
      answer:"query.exec()", alternative:"query.select('title')",
      reason:"select configures the projection. Calling exec executes the query. Reuse the returned promise for the same result."
    }
  }),
  studyTopic({
    key:'populate', pack:'backend', anchor:'databases/16', minutes:14,
    title:"Mongoose populate and missing references",
    prerequisite:'mongoose', next:'transaction', related:'aggregate',
    principle:"Population resolves a stored reference by looking up another model and replacing the ID in the returned result. A missing related document can leave the parent intact with a null value for a single reference.",
    check:{
      question:"A book exists but its single author reference has no matching document. What does populate return for that field?",
      answer:"null", alternative:"The entire book disappears",
      reason:"A failed lookup on a single populated path leaves null. An array of references with no matches yields an empty array."
    }
  }),
  studyTopic({
    key:'transaction', pack:'backend', anchor:'databases/7', also:[16], minutes:18,
    title:"MongoDB transactions across documents",
    prerequisite:'stock', next:'databases/12', related:'retries',
    principle:"A transaction groups several database operations into a single commit or abort. Reserving stock and writing an order in different collections can require this boundary to avoid losing stock without a corresponding order.",
    check:{
      question:"An insert fails after a successful decrement. What prevents the decrement from committing by itself?",
      answer:"Both writes use the same transaction and the error aborts it", alternative:"Awaiting the writes in order without a session",
      reason:"Ordering determines which operation runs first. The shared session and abort determine whether either change survives."
    }
  })
];

// Related numbered lessons open a single exercise and progress record.
investigations.find(x=>x.key==='promises').also = [18];
investigations.find(x=>x.key==='hooks').also = [3,8,10,22];
investigations.find(x=>x.key==='copy').also = [27];
for (const item of investigations) {
  if (item.id.startsWith('explore-next-') && item.lesson!==20) item.also = [20];
}

function investigationLink(ref) {
  const x = investigations.find(row => row.key === ref);
  if (x) return { title:x.title, href:studyUrl(x.slug,x.id) };
  const [track, number] = ref.split('/');
  const slug = 'roadmap-' + track;
  const unit = lessons[slug]?.[Number(number)-1];
  if (!unit) throw new Error('Unknown study reference ' + ref);
  return { title:unit.title, href:'?course='+slug+'&lesson='+number };
}

function investigationLinks(x) {
  return [['Before',x.prerequisite],['Related',x.related],['Next',x.next]].map(([label,ref])=>{
    const link = investigationLink(ref);
    return `<p><strong>${label}</strong> <a href="${escapeHtml(link.href)}">${escapeHtml(link.title)}</a></p>`;
  }).join('');
}
