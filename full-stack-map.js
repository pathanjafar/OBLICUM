// Each case is shared by the topics in one technology branch. These are
// teaching examples and thought experiments, never automatically executed.
const fullStackCases = {
  1: {
    "summary": "Trace a page load from a typed URL to visible pixels. Separate connection failures from HTTP errors.",
    "flow": [
      "DNS",
      "TLS",
      "HTTP",
      "Render"
    ],
    "example": "GET /catalog HTTP/1.1\nHost: learn.example\nAccept: application/json",
    "task": "The hostname resolves but the server returns 404. Which layer would you inspect first?",
    "answer": "Check the path and routing table. A server answered the HTTP request, so a missing DNS record cannot explain this response.",
    "question": "Can a fast response still paint slowly?",
    "reply": "Yes. Large scripts, layout work and blocking styles can delay display after bytes arrive."
  },
  2: {
    "summary": "Use types to describe values, then check real data where it enters the program.",
    "flow": [
      "Input",
      "Validate",
      "Transform",
      "Display"
    ],
    "example": "const names = rows.filter(r => typeof r.name === \"string\").map(r => r.name.trim())",
    "task": "Handle a null row, a missing name and a name made only of spaces.",
    "answer": "Guard r before reading its name, then filter the trimmed results. Test null, an empty object and a valid name together.",
    "question": "Why check data if TypeScript already describes it?",
    "reply": "A type annotation does not validate JSON arriving at runtime. Validate at the boundary before relying on the type."
  },
  3: {
    "summary": "Choose a representation that makes the repeated operation cheap. Compare memory use as well as running time.",
    "flow": [
      "Scan",
      "Remember",
      "Compare",
      "Return"
    ],
    "example": "const seen = new Set()\nfor (const id of ids) {\n  if (seen.has(id)) return id\n  seen.add(id)\n}",
    "task": "Find the first repeated ID in [5, 2, 3, 2, 5]. What extra storage does the scan use?",
    "answer": "The second 2 ends the scan. The set contains 5, 2 and 3. With no repeats it stores every distinct ID.",
    "question": "Why can a nested loop be worse here?",
    "reply": "Checking each item against all earlier items can require quadratic comparisons. A set trades extra space for fast membership tests."
  },
  4: {
    "summary": "Trace a change from a local branch through review to a named release.",
    "flow": [
      "Branch",
      "Commit",
      "Review",
      "Integrate"
    ],
    "example": "git switch -c feature/search\ngit diff --check\ngit log --oneline -5",
    "task": "A shared branch and your private branch changed the same function. Plan a safe integration.",
    "answer": "Fetch the latest history, integrate on your own branch, reconcile both intentions and run the affected tests before opening the review.",
    "question": "Why can two cleanly merged changes still break a feature?",
    "reply": "The edits can touch different files while relying on incompatible assumptions about one interface."
  },
  5: {
    "summary": "Build a search form whose meaning survives a narrow screen, missing CSS and keyboard-only navigation.",
    "flow": [
      "Landmarks",
      "Controls",
      "Layout",
      "Test"
    ],
    "example": "<form role=\"search\">\n  <label for=\"q\">Search lessons</label>\n  <input type=\"search\" id=\"q\" name=\"q\">\n  <button>Search</button>\n</form>",
    "task": "Make the form stack on a phone and share one row when room allows.",
    "answer": "Use a one-column grid as the base. Add a minimum-width query for a wider grid, then check long labels and keyboard order.",
    "question": "What breaks if the label is replaced with a placeholder?",
    "reply": "The hint disappears during input. A persistent label makes the purpose clear while reviewing a value."
  },
  6: {
    "summary": "Follow a render, decide where state belongs and clean up synchronization with external systems.",
    "flow": [
      "Render",
      "Commit",
      "Subscribe",
      "Cleanup"
    ],
    "example": "useEffect(() => {\n  const stop = subscribe(roomId)\n  return () => stop()\n}, [roomId])",
    "task": "Move from room A to B. Record subscription and cleanup calls, then unmount.",
    "answer": "The committed A subscription is released before B starts. Unmount releases B. Extra development setup and cleanup should also balance.",
    "question": "Should a filtered list be calculated in an effect?",
    "reply": "Usually calculate it during rendering. An effect for derived data adds an extra update and can temporarily show old results."
  },
  7: {
    "summary": "Design a product route with a reusable layout, dynamic detail page and a recovery path.",
    "flow": [
      "Request",
      "Match route",
      "Fetch",
      "Stream"
    ],
    "example": "app/products/layout.tsx\napp/products/[id]/page.tsx\napp/products/[id]/loading.tsx\napp/products/[id]/error.tsx",
    "task": "Decide where to load public descriptions and where to keep an interactive quantity selector.",
    "answer": "Fetch the description on the server. Send only required props to the client selector. Test an unknown ID and a slow upstream response separately.",
    "question": "Why keep the client boundary small?",
    "reply": "It limits browser JavaScript and keeps server-only dependencies out of the client bundle."
  },
  8: {
    "summary": "Choose rendering per region by asking when data becomes known and how long it stays valid.",
    "flow": [
      "Build",
      "Request",
      "Stream",
      "Hydrate"
    ],
    "example": "Catalog description → static HTML\nCurrent stock → request-time read\nCart interaction → client state",
    "task": "Plan rendering for an article, a private account menu and a live score.",
    "answer": "Prebuild the article, resolve the account under a private session and refresh the score on a live connection. Never put personalized HTML in a shared public cache.",
    "question": "Can server output still require JavaScript?",
    "reply": "Yes. Interactive client components need browser code to attach behavior to their initial HTML."
  },
  9: {
    "summary": "Build a scene, map a pointer to an object and measure the cost of repeating it.",
    "flow": [
      "Geometry",
      "Mesh",
      "Camera",
      "Frame"
    ],
    "example": "const mesh = new THREE.Mesh(\n  new THREE.BoxGeometry(),\n  new THREE.MeshNormalMaterial()\n)\nscene.add(mesh)\ncamera.position.z = 4\nrenderer.render(scene, camera)",
    "task": "Draw 100 identical cubes. Compare separate meshes with an instanced mesh using the same geometry and material.",
    "answer": "Set a distinct transform per instance. Compare renderer.info.render.calls and observed frame times using the same camera. Verify that all cubes remain visible.",
    "question": "Why might a visible mesh look black?",
    "reply": "A light-dependent material needs illumination. Check lighting, normals and exposure before changing geometry."
  },
  10: {
    "summary": "Give each piece of state a single owner based on who needs it and how long it should live.",
    "flow": [
      "URL",
      "Query key",
      "Cache",
      "View"
    ],
    "example": "const page = Number(params.get(\"page\") ?? 1)\nconst queryKey = [\"books\", genre, page]",
    "task": "A user changes genre on page 8. Prevent an empty page and stale results.",
    "answer": "Reset the page when the genre changes, include both values in the key and handle the empty state. Check Back restores the previous selection.",
    "question": "Why separate server data from UI state?",
    "reply": "Remote data has freshness and reconciliation concerns. A local dialog flag only needs to describe the interface."
  },
  11: {
    "summary": "Keep HTTP work responsive while handling files, background jobs and failures.",
    "flow": [
      "Request",
      "Schedule I/O",
      "Process",
      "Respond"
    ],
    "example": "const text = await readFile(path, \"utf8\")\nconst rows = JSON.parse(text)",
    "task": "A large file still causes slow requests after switching to asynchronous reads. Identify the remaining work.",
    "answer": "Parsing the complete string uses CPU on the main thread. Measure parsing time and consider incremental parsing or a worker for large inputs.",
    "question": "Does an async function always run on another thread?",
    "reply": "No. Synchronous work before and after an await still runs on the executing JavaScript thread."
  },
  12: {
    "summary": "Separate request checks, business decisions and storage. Follow the failure path as carefully as success.",
    "flow": [
      "Route",
      "Validate",
      "Service",
      "Response"
    ],
    "example": "app.get(\"/books\", validateQuery, async (req, res, next) => {\n  try { res.json(await books.list(req.filters)) }\n  catch (error) { next(error) }\n})",
    "task": "Reject an invalid page limit before the repository runs. Check how many responses are sent.",
    "answer": "Have validation return a 400 response and stop. Test that the service sees zero calls and that valid input reaches it once.",
    "question": "What does next(error) do?",
    "reply": "It forwards a failure to error-handling middleware so one place can format the response and log relevant context."
  },
  13: {
    "summary": "Specify how callers submit work, retry it and learn whether it succeeded.",
    "flow": [
      "Client",
      "Gateway",
      "Handler",
      "Result"
    ],
    "example": "POST /orders\nIdempotency-Key: demo-42\nContent-Type: application/json\n\n{\"item\":\"book\",\"quantity\":1}",
    "task": "A timeout hides a successful order response. Design a retry that cannot create a second order.",
    "answer": "Persist a unique operation key scoped to the caller with the result. Replay the same result for matching requests and reject a conflicting payload.",
    "question": "Why is an HTTP timeout ambiguous?",
    "reply": "The server may have committed the work even if the response never reached the client."
  },
  14: {
    "summary": "Choose storage from the reads, writes and consistency rules needed by a concrete feature.",
    "flow": [
      "Model",
      "Index",
      "Query",
      "Verify"
    ],
    "example": "SELECT id, created_at FROM orders\nWHERE account_id = 7\nORDER BY created_at DESC, id DESC\nLIMIT 20",
    "task": "Propose an index for this query and explain how to evaluate it.",
    "answer": "Start with account_id followed by created_at and id in sort order. Compare plans and timings on representative data and measure the extra write cost.",
    "question": "Does every index improve performance?",
    "reply": "No. Each adds storage and maintenance work, and the optimizer may prefer scanning a small table."
  },
  15: {
    "summary": "Separate identity from the decision to allow a specific operation on a specific record.",
    "flow": [
      "Identity",
      "Policy",
      "Scoped lookup",
      "Audit"
    ],
    "example": "Decision table\nOwner + view own invoice  → allow\nOther tenant + valid login → deny\nNo verified identity       → deny",
    "task": "Write acceptance tests for reading an invoice across two organizations.",
    "answer": "Use separate fixtures for each organization. Assert permitted access to the correct record and denial without data disclosure for every other case.",
    "question": "Why verify access on every request?",
    "reply": "Client state can be stale and roles can change. The server must evaluate the current permission for the requested operation."
  },
  16: {
    "summary": "Design a live feed that can recover after disconnection and handle duplicate messages.",
    "flow": [
      "Snapshot",
      "Subscribe",
      "Apply",
      "Resume"
    ],
    "example": "seen = 41\nreceived = [42, 42, 44]\nmissing = 43",
    "task": "Apply the incoming sequence without displaying a duplicate or silently skipping event 43.",
    "answer": "Apply 42 once. Pause at 44, request the missing range and replay in order, or refresh the snapshot if history expired.",
    "question": "Does a socket guarantee complete application history?",
    "reply": "No. After a disconnect the application needs a cursor, replay policy or fresh snapshot to recover missed updates."
  },
  17: {
    "summary": "Estimate demand and choose what should happen when a dependency slows down.",
    "flow": [
      "Traffic",
      "Cache",
      "Service",
      "Storage"
    ],
    "example": "1,000 requests/s × 0.2 cache misses = 200 reads/s\n200 reads/s × 0.05 s = 10 average reads in flight",
    "task": "Estimate database demand if the hit rate falls from 80% to 50% at the same request rate.",
    "answer": "The database receives 500 reads each second. At the same mean duration the average number of reads in flight becomes 25. Check the latency assumption under load.",
    "question": "Why measure tail latency?",
    "reply": "A mean can hide many slow requests. Fan-out can make a single slow dependency dominate a user request."
  },
  18: {
    "summary": "Choose boundaries that let a business rule change without replacing unrelated infrastructure.",
    "flow": [
      "Controller",
      "Use case",
      "Port",
      "Adapter"
    ],
    "example": "const makeLookup = repository => async id => {\n  const item = await repository.find(id)\n  return item?.title ?? \"Unknown\"\n}",
    "task": "Test a missing record without starting a database. Then explain which part changes when storage moves.",
    "answer": "Inject a repository whose find method returns null. Expect Unknown. Swap the repository implementation for storage changes while retaining the use case.",
    "question": "When is a modular monolith a reasonable starting point?",
    "reply": "When separate ownership is valuable but independent deployment does not yet justify distributed operations."
  },
  19: {
    "summary": "Build once, promote a tested artifact and watch user-visible signals during rollout.",
    "flow": [
      "Commit",
      "Build",
      "Canary",
      "Promote"
    ],
    "example": "Stable: 9,900 successes / 10,000 requests\nCanary: 940 successes / 1,000 requests",
    "task": "Would you promote this canary if the maximum allowed error rate is 2%?",
    "answer": "The canary fails at 6% compared with 1% for the stable version. Pause rollout, restore traffic to stable and isolate the failing request type.",
    "question": "Why promote the same artifact?",
    "reply": "A rebuild can introduce an untested dependency or configuration difference."
  },
  20: {
    "summary": "Choose the smallest test that exposes a failure and confirm performance in representative conditions.",
    "flow": [
      "Reproduce",
      "Measure",
      "Change",
      "Compare"
    ],
    "example": "await page.getByRole(\"button\", {name:\"Save\"}).click()\nawait expect(page.getByRole(\"status\")).toHaveText(\"Saved\")",
    "task": "A fixed one-second delay makes this test flaky. Which signal should the test wait for?",
    "answer": "Wait for the observable saved state under a bounded timeout. Test a failed response too so stale success text cannot satisfy the assertion.",
    "question": "How do regression tests differ from load tests?",
    "reply": "A regression test guards a known behavior. A load test measures behavior and resource use under a workload."
  },
  21: {
    "summary": "Ground an answer in retrieved course material and define how to measure whether it deserves trust.",
    "flow": [
      "Question",
      "Retrieve",
      "Rerank",
      "Answer",
      "Verify"
    ],
    "example": "Question: When is the lab due?\nPassage A: Submit by Friday.\nPassage B: Office hours run on Tuesday.\nExpected: Friday [A]",
    "task": "Remove passage A. What should the answer and evaluation do?",
    "answer": "The remaining evidence gives no deadline. Return an explicit unknown and score invented deadlines as unsupported. Track retrieval misses separately from synthesis errors.",
    "question": "Why might a larger context hurt an answer?",
    "reply": "Irrelevant passages compete for attention, add cost and can introduce conflicting evidence."
  },
  22: {
    "summary": "Coordinate a bounded assistant with explicit tools, review and an auditable result.",
    "flow": [
      "Goal",
      "Read",
      "Propose",
      "Approve",
      "Verify"
    ],
    "example": "{\"tool\":\"lookupLesson\",\"arguments\":{\"id\":\"intro\"}}\n{\"result\":{\"title\":\"Introduction\"}}",
    "task": "Plan a task that looks up a lesson and proposes an announcement. Prevent accidental publication.",
    "answer": "Expose a read-only lookup first. Show the draft and destination for review. Allow a separate send operation only after authorization and verify its result.",
    "question": "Why separate tool proposals from execution?",
    "reply": "The caller must validate arguments, permissions and consequences independently of what the model suggests."
  },
  23: {
    "summary": "Test one assumption about a user problem before expanding the scope of a product.",
    "flow": [
      "Problem",
      "Prototype",
      "MVP",
      "Measure",
      "Iterate"
    ],
    "example": "Baseline: 12 of 40 learners resume in a minute\nPilot: 21 of 42 learners resume in a minute",
    "task": "Calculate the observed improvement and propose a follow-up test.",
    "answer": "The proportions are 30% and 50%, a 20 percentage point difference. Compare similar cohorts with randomized assignment before attributing the change to the feature.",
    "question": "How does a prototype differ from an MVP?",
    "reply": "A prototype tests an interaction. A minimum viable product delivers a usable outcome to test a product assumption."
  },
  24: {
    "summary": "Choose where code and data should live when browsers go offline or users switch devices.",
    "flow": [
      "Local change",
      "Queue",
      "Sync",
      "Reconcile"
    ],
    "example": "{\"operation\":\"rename\",\"id\":\"note-7\",\"baseVersion\":3}\nServer version: 4",
    "task": "A disconnected client edits version 3 while another device saves version 4. Prevent silent loss.",
    "answer": "Detect the stale base version and reconcile the competing edits. Retain the local draft until the merged result is acknowledged and use an operation ID for retries.",
    "question": "Is a cached page a local-first application?",
    "reply": "A cache can serve an old page. Local-first editing additionally needs durable local writes and a synchronization policy."
  }
};

// Cross-branch paths are navigable in either direction without adding parents.
const fullStackPaths = [
  ["1-how-the-internet-works","1-dns-and-domain-names","1-http-and-https","13-rest-api","12-routing","14-mongodb"],
  ["1-cors","2-fetch-api","2-async-await","2-promises","2-event-loop","11-event-loop"],
  ["1-cdn","17-cdn","17-caching","20-http-caching","7-caching-and-revalidation","8-isr"],
  ["1-browser-rendering-process","5-css-animations","20-core-web-vitals","7-image-optimization"],
  ["2-arrays-and-objects","3-arrays-and-strings","3-hash-maps-and-sets","14-indexing"],
  ["2-web-workers","11-worker-threads","17-message-queues","11-background-jobs"],
  ["2-debouncing-and-throttling","6-controlled-and-uncontrolled-components","10-url-state"],
  ["2-memoization","6-memoization","6-usememo-and-usecallback","2-closures-and-hoisting"],
  ["2-generics","13-trpc","2-type-narrowing","15-input-validation"],
  ["3-trees-and-binary-trees","6-virtual-dom","6-reconciliation"],
  ["4-pull-requests","4-code-reviews","19-github-actions","20-regression-testing"],
  ["5-responsive-design","20-lcp-inp-and-cls","5-css-box-model"],
  ["5-forms-and-validation","6-react-hook-form","12-request-validation","15-input-validation"],
  ["5-design-systems","6-component-composition","24-web-components"],
  ["6-usestate-and-useeffect","6-component-lifecycle","2-fetch-api","13-rest-api"],
  ["6-suspense","7-streaming","8-streaming","8-partial-prerendering"],
  ["6-react-server-components","7-server-components","8-rsc","7-client-components","8-hydration"],
  ["6-code-splitting","20-code-splitting","24-webpack","2-modules-and-bundling"],
  ["6-lazy-loading","20-lazy-loading","20-bundle-optimization"],
  ["6-optimistic-ui","10-optimistic-updates","7-server-actions"],
  ["6-usereducer","10-redux","10-redux-toolkit","2-pure-functions"],
  ["6-props-and-state","10-local-state","10-context-api","6-useref-and-usecontext"],
  ["7-route-handlers","13-rest-api","11-http-module","12-express-application-structure"],
  ["7-deployment","19-vercel","24-edge-rendering","7-data-fetching","10-server-state"],
  ["8-spa","6-react-router","7-app-router","8-hybrid-rendering"],
  ["9-webgpu","24-webgl-and-webgpu","9-webgl","9-scene-camera-and-renderer","9-mesh"],
  ["9-react-three-fiber","6-components","6-custom-hooks","2-functions-and-scope"],
  ["9-ar-and-vr","24-webxr","9-3d-performance-optimization","20-performance-monitoring"],
  ["10-cache-invalidation","17-distributed-caching","14-redis","17-redis-caching"],
  ["11-node-js-architecture","12-express-application-structure","12-controllers","18-mvc","12-mvc-architecture"],
  ["11-error-handling","12-error-handling-middleware","12-logging","17-observability"],
  ["11-memory-management","20-memory-profiling","2-garbage-collection"],
  ["12-pagination","13-pagination","14-query-optimization","17-database-optimization","20-database-optimization"],
  ["12-rate-limiting","13-rate-limiting","15-secure-api-design","13-api-gateway","17-api-gateway"],
  ["12-services","18-repository","12-models","14-mongoose"],
  ["12-api-documentation","13-swagger-and-openapi","20-api-testing"],
  ["13-graphql","24-graphql-federation","17-microservices","18-microservices"],
  ["13-websockets","16-websockets","16-socket-io"],
  ["13-server-sent-events","16-server-sent-events","21-streaming-responses"],
  ["13-idempotency","17-retry-mechanisms","11-background-jobs"],
  ["14-replication","17-replication","17-high-availability","19-monitoring-and-logging"],
  ["14-sharding","17-sharding","17-database-scaling","14-partitioning"],
  ["15-secure-cookies","1-cookies-sessions-and-browser-storage","15-session-based-authentication","15-authentication-vs-authorization"],
  ["15-secrets-management","11-environment-variables","19-ci-cd-pipelines"],
  ["16-webrtc","24-webrtc","16-video-conferencing"],
  ["16-real-time-chat","17-message-brokers","16-pub-sub-architecture"],
  ["18-micro-frontends","24-micro-frontends","24-monorepos"],
  ["18-serverless","24-serverless-computing","19-aws-lambda"],
  ["18-event-driven","11-event-driven-architecture","17-event-streaming"],
  ["19-nginx","17-reverse-proxy","1-http-and-https"],
  ["19-canary-deployment","23-feature-flags","20-performance-monitoring"],
  ["20-integration-testing","13-postman","20-api-testing"],
  ["21-embeddings","21-vector-database","14-qdrant","21-semantic-search","14-pinecone"],
  ["21-semantic-search","14-weaviate","21-reranking"],
  ["21-ai-chatbots","22-ai-agents","22-tool-calling","22-model-context-protocol-mcp"],
  ["21-llm-apis","22-function-calling","21-structured-output","12-request-validation"],
  ["22-ai-guardrails","15-attribute-based-access-control","23-multi-tenancy"],
  ["22-agent-evaluation","21-quality-and-accuracy","20-regression-testing"],
  ["23-mvp","23-mvp-development","23-testing","20-end-to-end-testing"],
  ["23-payment-gateway-integration","13-webhooks","13-idempotency"],
  ["23-deployment","19-ci-cd-pipelines","23-scaling","17-horizontal-scaling"],
  ["24-service-workers","1-request-response-lifecycle","24-offline-first-architecture"],
  ["24-local-first-applications","16-collaborative-editing","17-eventual-consistency"]
];

const fullStackPhases = [
  ['Core Foundations', 1, 4, 'Follow a request through a browser, reason about the code that handles it and keep changes reviewable.'],
  ['Frontend Development', 5, 10, 'Build an accessible interface, choose where to render it and decide which component or service should own each value.'],
  ['Backend Development', 11, 16, 'Connect request handling to storage, identity checks and live updates. Trace both successful and failed calls.'],
  ['Architecture and Infrastructure', 17, 20, 'Design the boundaries of a service, plan for failure and release a measurable change.'],
  ['Advanced Technologies', 21, 24, 'Connect models and tools to a usable product. Validate the output, control side effects and learn from user feedback.']
];

// The roadmap groups several hooks together. Give each a separate destination
// and connect the effect lifecycle to the existing interactive examples.
const fullStackDetails = {
  '23-problem-identification': [
    { id:'product-idea', title:'Product idea', description:'Describe a user, a recurring problem and one outcome you could measure. Before building a scheduling tool, observe how a team currently books meetings and count the messages needed to agree on a time.' }
  ],
  '6-usestate-and-useeffect': [
    { id:'useState', title:'useState', source:['roadmap-react#lesson-2'] },
    { id:'useEffect', title:'useEffect', source:['roadmap-react#exercise-explore-effects','roadmap-react#lesson-7'],
      description:'Use an effect to synchronize a committed component with an external system. React runs setup after commit. When a dependency changes, React runs the previous cleanup before the new setup. Cleanup also runs on unmount. Keep calculations that need no external system in the render itself.' }
  ],
  useEffect: [
    { id:'dependencies', title:'Dependency array', description:'Include each reactive value read by the effect. React compares dependency values using Object.is. Omitting the list schedules the effect after every commit. An empty list suits setup that reads no changing props or state.',
      example:'useEffect(() => { document.title = title }, [title])' },
    { id:'cleanup', title:'Cleanup function', description:'Return a function that releases the resources acquired by this setup. The function closes over the original subscription, so a later change can release the right resource.',
      example:'useEffect(() => {\n  const id = setInterval(tick, delay)\n  return () => clearInterval(id)\n}, [tick, delay])' },
    { id:'effect-fetch', title:'API fetching', source:['roadmap-javascript#exercise-explore-js-cancel'],
      description:'A second request may finish before the first. Cancel stale work and guard state updates when the key changes. Prefer the framework data layer when it already manages caching and server rendering.' }
  ],
  '6-useref-and-usecontext': [
    { id:'useRef', title:'useRef', description:'Keep a DOM handle or another mutable value between renders without causing a re-render. Use state if the value is displayed.', example:'const input = useRef(null)\nconst focus = () => input.current?.focus()' },
    { id:'useContext', title:'useContext', source:['roadmap-react#lesson-9'],
      description:'Call useContext at the top level of a component to read the closest matching provider above it. React subscribes that component to the context. When the provider value changes, consumers receive the new value even if an intermediate parent is memoized. Keep frequently changing values separate from stable settings to limit unnecessary updates.' }
  ],
  '6-usememo-and-usecallback': [
    { id:'useMemo', title:'useMemo', description:'Cache a computed value between renders while its dependencies stay equal. Measure expensive calculations before introducing caching.', example:'const visible = useMemo(() => filter(rows, query), [rows, query])' },
    { id:'useCallback', title:'useCallback', description:'Cache a function identity while dependencies stay equal. A stable callback can avoid invalidating a memoized child. Keep captured values in the dependency list.', example:'const choose = useCallback(id => select(projectId, id), [projectId, select])' }
  ],
  '2-fetch-api': [
    { id:'axios-fetch', title:'Axios and Fetch', description:'Fetch resolves for HTTP error responses, so inspect response.ok. Axios normally rejects responses outside the successful status range. Normalize errors at the client boundary and handle cancellations separately.', example:'const res = await fetch("/api/books")\nif (!res.ok) throw Error(String(res.status))\nconst books = await res.json()' }
  ]
};

function buildFullStackMap(changes = []) {
  const nodes = new Map(), sources = new Map();
  const reviewed = readSet(fullStackReviewKey);
  function add(parent, id, kind, title, explanation) {
    if (nodes.has(id)) throw Error('Repeated map ID ' + id);
    const node = { id, kind, title, explanation, code:'', parent, children:[], related:new Set() };
    nodes.set(id, node);
    if (parent) parent.children.push(node);
    return node;
  }
  // Resolve only referenced courses. Each canonical lesson remains owned by
  // its course and keeps its original URL, edits and completion records.
  function resolve(ref) {
    const [slug, id] = ref.split('#');
    if (!sources.has(slug)) {
      const course = courses.find(c => c.slug === slug);
      const store = knowledgeTreeStore(slug);
      let data;
      try { data = buildKnowledgeTree(course, store.changes); }
      catch { data = buildKnowledgeTree(course); }
      sources.set(slug, data.nodes);
    }
    const node = sources.get(slug).get(id);
    if (!node) throw Error('Unknown curriculum reference ' + ref);
    return node;
  }

  function addTopic(parent, record, category, before) {
    const references = (record.source || []).map(resolve);
    const first = references[0];
    const node = add(parent, record.id, 'Topic', record.title, record.description || first.explanation);
    node.references = references;
    node.previous = before;
    node.caseStudy = fullStackCases[category.id];
    node.category = category.title;
    node.categoryId = category.id;
    node.code = record.example || first?.code || '';
    attachTopicGuide(node, record.id);
    if (!record.description && first) {
      node.sections = first.sections;
      node.task = first.task;
      node.answer = first.answer;
    }
    if (!node.guide && !record.example && !first?.customCode) node.examples = first?.examples;
    node.study = first?.study;
    node.progress = reviewed.has(node.id) ? 'Reviewed' : '';
    for (const detail of fullStackDetails[record.id] || []) addTopic(node, detail, category, node);
    return node;
  }

  const root = add(null,'full-stack','Domain','Full-Stack Development',
    'Explore a full-stack application from the first browser request to deployment and AI-assisted features. Choose a phase or search for a technology. Use Focus branch to study one part of the map.');
  for (const [title,start,end,summary] of fullStackPhases) {
    const phase = add(root, 'phase-' + start, 'Phase', title, summary);
    for (const category of fullStackCategories.filter(c => c.id >= start && c.id <= end)) {
      const study = fullStackCases[category.id];
      const tech = add(phase,'category-' + category.id,'Technology',category.title,study.summary);
      tech.caseStudy = study;
      let before;
      for (const group of category.groups) {
        const section = add(tech, 'group-' + group.topics[0].id, 'Topic group',group.title,
          group.topics.map(t => t.title).join(' · '));
        section.caseStudy = study;
        for (const record of group.topics) {
          const entry = addTopic(section, record, category, before);
          if (before) before.following = entry;
          before = entry;
        }
      }
    }
  }
  const connect = (a,b) => {
    if (!a || !b) throw Error('Invalid topic connection');
    a.related.add(b);
    b.related.add(a);
  };
  for (const path of [...fullStackPaths,
    ['useState','useEffect','6-component-lifecycle','cleanup','dependencies','2-closures-and-hoisting'],
    ['useEffect','effect-fetch','axios-fetch','13-rest-api'],
    ['effect-fetch','2-async-await'], ['effect-fetch','13-rest-api','12-routing','11-node-js-architecture','14-mongodb'],
    ['useRef','2-dom-and-bom'], ['useContext','10-context-api'],
    ['useMemo','2-memoization','useCallback']]) {
    for (let i=1;i<path.length;i++) connect(nodes.get(path[i-1]), nodes.get(path[i]));
  }
  // Topic-specific routes take precedence over a broader companion category.
  const companion = {1:13, 2:6, 3:2, 4:19, 5:6, 6:10, 7:8, 8:7, 9:24, 10:6,
    11:12, 12:13, 13:12, 14:17, 15:13, 16:17, 17:14, 18:12, 19:17, 20:19,
    21:22, 22:21, 23:20, 24:5};
  const preparation = {
    3:'2-arrays-and-objects', 5:'1-browser-rendering-process', 6:'2-functions-and-scope',
    7:'6-components', 8:'1-browser-rendering-process', 9:'2-modules-and-bundling',
    10:'6-props-and-state', 11:'2-event-loop', 12:'11-http-module', 13:'1-http-methods-and-status-codes',
    14:'2-arrays-and-objects', 15:'1-http-and-https', 16:'1-client-server-architecture',
    17:'1-client-server-architecture', 18:'2-modules-and-bundling', 19:'4-git-fundamentals',
    20:'2-functions-and-scope', 21:'13-rest-api', 22:'21-llm-apis', 24:'1-browser-architecture'
  };
  for (const topic of nodes.values()) {
    if (topic.kind !== 'Topic') continue;
    const tech = nodes.get('category-' + topic.categoryId);
    topic.preparation = nodes.get(preparation[topic.categoryId]);
    let linked = false;
    for (const other of topic.related) {
      if (topic.category !== other.category) {
        tech.related.add(other);
        linked = true;
      }
    }
    if (!linked) topic.related.add(nodes.get('category-' + companion[topic.categoryId]));
  }
  root.routes = fullStackRoutes.map(([title, rows]) => [title, rows.map(([label, ...ids]) =>
    [label, ids.map(id => nodes.get(id))])]);
  return indexKnowledgeTree(root, nodes, changes);
}

const fullStackReviewKey = 'orbit.knowledge-tree.reviewed.v1';

const fullStackRoutes = [
  ['Recommended study order', [
    ['1–4 · Language and rendering', 'group-2-closures-and-hoisting','group-2-types-and-interfaces','category-6','category-7','category-8'],
    ['5–8 · Backend and data', 'category-11','category-13','category-14','category-15'],
    ['9–11 · Architecture and delivery', 'category-17','category-18','category-19'],
    ['12–16 · AI, quality and product', 'category-21','category-22','category-20','category-9','category-23']
  ]],
  ['Trace an AI application', [
    ['Render the interface', '7-app-router','6-components','9-scene-camera-and-renderer','8-hybrid-rendering'],
    ['Route a request or stream updates', '13-api-gateway','11-node-js-architecture','12-routing','16-websockets'],
    ['Authorize purchases and store data', '15-authentication-vs-authorization','23-payment-gateway-integration','14-mongodb','14-redis'],
    ['Retrieve context and call tools', '21-vector-database','21-llm-apis','22-ai-agents','22-mcp-client','22-mcp-server','22-tools'],
    ['Send updates asynchronously', '17-message-queues','11-background-jobs','16-push-notifications'],
    ['Deploy and monitor', '19-docker','19-ci-cd-pipelines','17-observability']
  ]]
];

function fullStackReading(node) {
  const scene = node.caseStudy;
  const esc = escapeHtml;
  if (node.routes) return node.routes.map(([title, rows]) => `<details class="kt-extra kt-study">
    <summary>${esc(title)}</summary><ol class="kt-flow">${rows.map(([label, targets]) =>
      `<li><strong>${esc(label)}</strong><div>${targets.map(target =>
        `<button data-related="${esc(target.id)}">${esc(target.title)}</button>`).join('')}</div></li>`).join('')}</ol></details>`).join('');
  if (!scene) return '';
  const references = node.references || [];
  const connections = [...node.related].filter(other =>
    other !== node.previous && other !== node.following && other !== node.parent &&
    other.parent !== node && other !== node.preparation);
  const jump = (target, label) => `<button class="kt-reference" data-related="${esc(target.id)}"><small>${esc(label)}</small>${esc(target.title)}</button>`;
  return `<div class="kt-study">
    ${references.length ? `<h3>In the curriculum</h3>${references.map(ref =>
      `<a href="${esc(ref.href)}">${esc(ref.title)} ↗${ref.progress ? ' · ' + esc(ref.progress) : ''}</a>`).join('')}` : ''}
    <details class="kt-extra">
      <summary>${node.guide ? 'Category practice' : 'Applied example'}${node.category ? ' · ' + esc(node.category) : ''}</summary>
      ${node.explanation !== scene.summary ? `<p>${esc(scene.summary)}</p>` : ''}
      <ol class="kt-flow">${scene.flow.map(stage=>`<li>${esc(stage)}</li>`).join('')}</ol>
      ${treeCodeBlock(scene.example,'Example')}
      <h3>Practice</h3><p>${esc(scene.task)}</p>
      <details><summary>Check your reasoning</summary><p>${esc(scene.answer)}</p></details>
      <h3>Interview question</h3><p>${esc(scene.question)}</p>
      <details><summary>Reveal answer</summary><p>${esc(scene.reply)}</p></details>
    </details>
    ${node.preparation ? jump(node.preparation,'Background reading') : ''}
    ${node.previous && node.previous !== node.parent ? jump(node.previous,'Previous topic') : ''}
    ${node.following ? jump(node.following,'Continue with') : ''}
    ${connections.length ? '<h3>Explore connections</h3>' : ''}
    ${connections.map(other=>jump(other,other.category || 'Related branch')).join('')}
  </div>`;
}
