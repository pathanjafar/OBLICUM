// Each row describes two inputs, the mechanism each triggers, and the observable result.
const lessonScenarios = new Map();
registerScenarios('modern-web-development',`
Give a form field a name|Label for matches input ID|Browser forwards label activation|Input receives focus|Label references a missing ID|No matching label target exists|Input stays unfocused
Let a course grid wrap|440px available, three 140px cards and two 10px gaps|440px fits three columns exactly|Three cards on first row|439px available with same minimum widths|Three columns need one extra pixel|Third card wraps
Load course data in order|200 response with empty array|Parsing yields a valid list of length zero|Zero courses|404 with text body|Check status before decoding|Course-loading error
Read an offline copy|Offline request has a matching cached response|Worker retrieves the stored response|Saved page available|Offline request has no cached response|Network and cache both unavailable|Fallback needed
Listen to a form without reloading the page|Prevent default on submit|Handler takes control of the action|Page stays in place|Allow default submit|Browser navigates to the form target|Navigation occurs
Make search match every word|Query grid css against CSS Grid|Both normalized terms appear|Match|Query grid sql against CSS Grid|One required term is missing|Excluded
Make result changes accessible|Update a pre-existing polite status region|Assistive technology can receive the change|Result count announced|Change only visual color|No semantic update describes the count|Count change unannounced
Diagnose a CSS cascade bug|Later rule in same layer and specificity|Source order decides|Later declaration wins|Earlier selector has higher specificity in same layer|Specificity decides first|More specific rule wins
Measure rendering work|Read geometry between layout writes|Browser may flush pending layout repeatedly|More layout passes|Batch reads before writes|Fewer interleaved forced layouts|Reduced layout thrashing
Store a reading preference|Save dark preference then reload same origin|Read the saved value during startup|Dark preference restored|No saved preference|Use initial theme fallback|Default preference used
Give a video a caption track|Captions track includes matching language and cues|Player can display timed text|Caption option available|Only provide video pixels|No timed text track exists|No caption track to enable
Ship a tested course finder|Query CSS grid with all-words filter|Both tokens must match the course title|CSS Grid included|Query CSS SQL with same filter|No title includes both tokens|Empty-state message
`);
registerScenarios('typescript',`
Narrow a result before using it|result.ok is true|Narrow to the success variant|Title can be read|result.ok is false|Narrow to the error variant|Message can be read
Preserve types through a lookup|Lookup ID present|find returns the original typed record|Title accessible after guard|Lookup ID absent|find returns undefined|Missing-result guard needed
Validate data at a boundary|Payload has string id and title|Shape guard succeeds|Treat value as a Course|Payload lacks title|Guard fails|Reject value
`);
registerScenarios('react',`
Give a component memory|Update seats with a state setter|React schedules another render|Displayed count changes|Assign to a local variable|Render is not scheduled by assignment|Displayed count unchanged
Derive a filtered list during render|Query matches Grid|Filter includes matching row|Grid visible|Query has no matches|Filter returns empty array|Empty state visible
Split a Next.js page at its interactive boundary|Filter widget is a client component|State and click events run in browser|Interactive filter works|Put a browser click handler on a server-only component|Server boundary cannot serialize it as a client event|Boundary error
`);
registerScenarios('react-advanced',`
Preserve identity when sorting a list|Key rows by course ID|React retains entity identity after sort|Draft stays with course|Key rows by position|Positions now represent other entities|Draft can appear on wrong row
Compose queued state changes|Two functional updates from 1|Each reads the pending count|3|Two captured-value updates from 1|Each enqueues 2|2
Profile a list before memoizing it|Stable props on an expensive memoized row|Shallow comparison can skip render|Less row render work|New callback object on every parent render|Row props compare unequal|Memoized row still renders
`);
registerScenarios('angular',`
Calculate a value from a signal|seats=3 at 30 each|Computed total tracks seats|90|Update seats to 4|Computed value recalculates|120
Bind a number input to a booking|Parse input as number before adding one|Addition is arithmetic|2 becomes 3|Leave input value as text|Plus concatenates|2 becomes 21
Render results and an empty state|Filtered rows contain a match|Template renders the matching row|Results visible|Filtered rows are empty|Empty template branch matches|Empty message visible
`);
registerScenarios('vue',`
Keep shared state in a Pinia store|Save css once|Store inserts absent course ID|One saved course|Save css twice with membership check|Second insertion is skipped|Still one saved course
Edit a filter with v-model|Type Grid in bound input|Reactive query updates|Grid filter applied|Clear the bound input|Reactive query becomes empty|Full list visible
Handle navigation between detail records|Watch route ID and move from 1 to 2|Watcher requests the new detail|Record 2 displayed|Fetch only when mounted on a reused route component|No new mount takes place|Record 1 can remain
`);
registerScenarios('svelte',`
Derive a live total in Svelte|Two seats at 25 each|Derived expression multiplies current values|50|Add a third seat|Reactive dependency updates|75
Bind a numeric input|Bound number is 3|Multiply by price 10|30|Bound number is 0|Zero is a legitimate quantity|0
Load a record from a SvelteKit route|Route parameter matches a record|Load returns serializable page data|Detail page|No matching record|Load signals missing resource|404 page
`);
registerScenarios('nodejs',`
Wait for a file before parsing it|Await UTF-8 readFile first|Parser receives JSON text|Titles available|Pass pending Promise to JSON.parse|Promise is not the file contents|Parse error
Process records one line at a time|Skip a blank NDJSON line|Parser processes only records|Total continues|Parse the blank line as JSON|Parser sees no value|SyntaxError
Return distinct HTTP results|GET /courses on known route|Handler serializes the course list|200 JSON|GET /unknown|Handler selects missing-route response|404 JSON
`);
registerScenarios('postgresql-for-developers',`
Keep empty groups in a report|Left join and count enrollment ID|Null extended row contributes zero|Empty course count 0|Left join and count star|Extended row is still one row|Empty course count 1
Prevent duplicate enrollments|Unique constraint on student and course|Second identical enrollment conflicts|Duplicate blocked|Only check for existence in competing clients|Both clients can see no row|Duplicate possible
Roll back a seat transfer|Both updates in a single transaction|Failure rolls back both updates|Original balances restored|Commit debit before failed credit|First update already durable|Partial transfer remains
`);
registerScenarios('angular-advanced',`
Trace a conditional signal dependency|Read sum with expanded false|Conditional branch skips the detail signal|Collapsed result|Read sum after expanding|Branch reads the detail signal|Expanded result tracked
Diagnose a stale array update|Push directly into signal array|No new signal value is published|Dependent count can stay stale|Update signal with a new array|Dependents receive change|Count recomputes
Choose who can write shared state|Expose read-only signal publicly|Consumers can observe state|Writes stay in service|Expose writable signal|Consumer can call set|State writable outside service
`);
registerScenarios('solidjs',`
Read a signal inside a memo|Read query inside createMemo|Memo tracks the query dependency|Matches recompute|Capture query before creating memo|Memo sees a fixed snapshot|Matches can remain stale
Keep a conditional empty state reactive|Read result length inside reactive JSX|Length changes affect the branch|Empty message toggles|Compute once during setup|Initial condition is captured|Message stays at initial state
Find a lost reactive read|Read seats inside the price memo|Dependency tracks updates|Total follows seats|Read seats once into snapshot|Memo uses a plain value|Total uses initial seats
`);
registerScenarios('lit',`
Make a custom element update|Declare seats as a reactive property|Assignment schedules rendering|Seat count refreshes|Change only a plain field with no update request|Lit has no scheduled render|Old count remains visible
Observe a custom element’s event|Event both bubbles and is composed|Ancestor outside shadow root can observe it|Outer listener fires|Event stays inside shadow root|Shadow boundary contains it|Outer listener is silent
Expose a styling contract|Component reads a documented custom property|Consumer supplies a scoped value|Internal presentation changes|Outside selector targets private shadow node|Selector cannot cross the boundary|Private style persists
`);
registerScenarios('web-frameworks-seminar',`
Compare how two buttons update|Click a state-backed counter once|Framework publishes an updated value|Displayed count increases|Change only a disconnected local snapshot|Rendered state never changes|Displayed count stays fixed
Compare form binding across frameworks|Binding writes input changes to state|State reflects typed text|Filter follows input|Display value only with no setter|Model stays unchanged|Filter stays at old value
Run a framework decision exercise|Team needs server-rendered public pages|Rendering and hosting constraints enter evaluation|Compare SSR deployments|Team needs a reusable native custom element|Browser interoperability drives evaluation|Compare web component support
`);
registerScenarios('modern-css',`
Respond to the width of a component|Parent width is below card container threshold|Query does not match|Compact layout|Parent crosses threshold with same viewport|Container rule matches|Wide layout
Choose which cascade layer wins|Normal theme layer declared after base|Later layer wins over normal base styles|Theme color|Layer order is reversed|Base now has higher normal-layer precedence|Base color
Scope a design token to one card|Set token on selected card|Only descendants inherit that value|Local accent changes|Set token on document root|All inheriting cards receive value|Shared accent changes
`);
registerScenarios('practical-javascript',`
Keep zero when choosing a default|Count is zero with nullish fallback|Zero is defined|Return zero|Count is null with fallback 10|Fallback is selected|Return ten
Count topics once with a Set|Insert CSS then CSS|Set finds existing entry|Size 1|Insert CSS then SQL|Distinct keys are stored|Size 2
Keep input order with Promise.all|Second promise resolves first|Positions follow input ordering|First input still first|One promise rejects|Aggregate cannot supply all values|Aggregate rejects
`);
registerScenarios('browser-apis',`
Read repeated URL filters|getAll on topic=css and topic=sql|Collect each value for topic|Both filters returned|get on same query|Read first matching value|Only css returned
Stop listening with an AbortSignal|Abort the controller before the next click|Signal removes the listener|Next click ignored|Leave signal active|Handler stays registered|Next click handled
Let a custom event reach its parent|Event bubbles through ordinary DOM|Ancestor listener receives it|Parent notified|Event does not bubble and parent listens in bubble phase|Propagation never reaches parent listener|Parent stays silent
`);
registerScenarios('roadmap-node',`
What Node.js is|Wait for an asynchronous file read|The callback yields to the runtime|Other connections can progress|Run a long synchronous loop|The event loop stays occupied|Other callbacks wait
npm and package.json|Define scripts.test and run npm test|npm resolves the named script|Test command starts|Define only a description containing the command|No executable script is registered|Description is not a task
Modules in Node|Use import in an ES module|Node interprets the import syntax|Module can load|Use require in an ES module without creating require|CommonJS binding is absent|ReferenceError
Files and paths|Join parent and filename with path.join|Node uses platform path conventions|Portable joined path|Concatenate without a separator|Directory and filename run together|Incorrect path
A raw HTTP server|Set status 201 then end with JSON|Headers and body complete the response|Client receives created result|Write body without ending response|Stream stays open|Client may keep waiting
Express: routes|GET /leads/7 matches /leads/:id|Router captures the path segment|req.params.id equals 7 as text|GET /leads?id=7 on /leads|Query parser reads the search string|req.query.id holds 7
Express: middleware|Call next after logging|Express advances to the route|Handler runs|Return without next or response|No following middleware is invoked|Request hangs
REST API design|Create a valid record|New resource is stored|201 response|Request an absent ID|Lookup misses|404 response
Validating input|Reject empty name before insertion|Validation interrupts the handler|No row written|Validate after committing insertion|Bad row was already stored|Correction required
Connecting a database with Prisma|findUnique returns a record|Handler serializes its fields|200 result|findUnique returns null|Handler takes missing-record branch|404 result
Authentication: passwords and JWT|Token passes signature and required claims checks|Verified identity enters authorization checks|Continue to permission check|Token is expired|Time claim fails validation|Reject authentication
Error-handling middleware|Map unexpected error to generic message|Internal details go to private logs|Generic 500 response|Return stack in the public response|Implementation details reach client|Internal information disclosed
Configuration and environments|Required DB URL missing at startup|Configuration validation fails|Service stays unready|All required settings are valid|Startup continues|Service can initialize
Testing an API|POST valid fixture|Test expects created resource|201 assertion|POST malformed fixture|Test expects validation failure|400 assertion
The event loop and blocking|Large calculation on the request thread|Loop cannot service ready callbacks|Requests queue up|Offload calculation to a worker|Request thread can yield|Other callbacks can run
Streams|write returns false and producer waits for drain|Buffer can empty|Bounded pending writes|Producer continues writing after false|Buffered chunks accumulate|Memory demand increases
Worker threads and clustering|CPU transformation in worker thread|Worker has its own execution thread|Main loop stays responsive|CPU transformation inside a Promise callback on main|Work still runs on the event loop|Main loop stalls
NestJS architecture|Controller delegates pricing to a service|Transport and domain logic separate|Rule reusable outside HTTP|Controller embeds pricing calculations|Domain behavior depends on transport class|Reuse requires coupling
Background jobs, cron and queues|Retry uses a recorded operation key|Worker recognizes completed effect|One logical side effect|Retry repeats a blind insert|Duplicate effect is possible|Two records may appear
Real-time with Socket.IO|Emit to an authorized conversation room|Adapter selects its members|Room recipients only|Emit to the entire namespace|All connected sockets are selected|Unrelated clients receive event
Security and rate limiting|Instances share an atomic limiter store|Requests consume the same allowance|Global limit enforced|Every replica has its own allowance|Requests can consume distinct budgets|Aggregate limit can be exceeded
Profiling performance|CPU profile concentrates samples in a parser|Work is executing in that function|Investigate parser CPU cost|Trace spends time awaiting a query|Request waits outside active JS execution|Inspect database latency
`);
registerScenarios('roadmap-python',`
Syntax refresh|Score 50 with threshold >=50|Comparison enters the passing branch|pass|Score 49|Comparison enters the fallback branch|retry
Lists, dicts, tuples and sets|Look up labels for existing ID with repeated new tags|Dictionary lookup then set removes repetition|One new tag|Look up an absent ID with an empty default|No labels are available|Empty list
Strings and f-strings|Format 9.5 with .2f|Precision requests two decimal places|9.50|Format 9.5 with .0f|Value is rounded to a whole-number display|10
Files and with|Leave a with block normally|Context manager closes the file|File closed|Read another line inside the block|The file is still open at its current position|Next line readable
Virtual environments and pip|prefix=/app/.venv and base_prefix=/usr|Prefixes differ|Virtual environment active|Both prefixes equal /usr|Interpreter uses its base prefix|Base environment active
Comprehensions|Input score 3 in a positive-only doubling comprehension|3 passes the filter|6 emitted|Input score -2|Filter discards the value|No result emitted
Function arguments|Omit list and initialize it from None|Each call creates a list|Independent results|Reuse a list default argument|Function keeps the original default object|Earlier entries reappear
Classes and OOP|Create self.names in __init__|Each instance gets a new list|Separate board contents|Put names=[] on the class|Instances share lookup of the same list|Additions visible across boards
Exceptions|Convert the string seven with int|Conversion raises ValueError|ValueError handler runs|Convert a list with int|Conversion raises TypeError|ValueError handler does not catch it
Modules and packages|Run the entry file directly|__name__ is __main__|Guard calls main|Import the file as a module|__name__ is the module name|Guard skips main
Type hints|Annotate value as str without conversion|Python records the annotation|Runtime value stays unchanged|Explicitly call int on numeric text|Runtime performs a conversion|An integer is returned
Calling APIs with requests|Prepare params with page=2|Requests encodes the parameter in the URL|URL ends in ?page=2|Prepare with no params|No query string is added|URL ends in /leads
Testing with pytest|Name a function test_total in test_math.py|Default discovery recognizes the test|Test collected|Name it helper_total only|Default naming rules skip helper|No test collected for helper
Data work with pandas|Group East 3 and East 5 by region and sum|Both records contribute to East|East total 8|Group the same records and count|Aggregation counts rows|East count 2
Decorators|Wrapper returns fn result times two|Caller receives transformed result|Numeric result|Wrapper calls fn but omits return|Wrapper falls through|None
Generators|Call next on generator of squares starting at 2|Run until first yield|4 produced|Call next again with next input 3|Resume the previous generator frame|9 produced
Context managers|Body raises and cleanup lives in finally|Unwinding executes finally|Close event recorded|Cleanup follows yield without finally and error propagates|Execution exits before cleanup statement|Close event missing
Async with asyncio|Gather independent reads A and B|Both can progress while waiting|Results follow input order|Fully await A before creating B|No overlap between their waits|Sequential execution
Concurrency: threads, processes and the GIL|Pure Python CPU work on a conventional GIL build|Separate processes have separate interpreters|Process pool suits parallel CPU work|Blocking I/O work|Waiting threads can release the GIL|Thread pool suits overlapping waits
Building APIs with FastAPI|Name field contains text in the fixture|Handler normalizes whitespace|201 and normalized name|Name field is missing|Input fails required-name rule|422 and field error
Databases with SQLAlchemy|Both inserts succeed inside engine.begin|Context exits normally|Batch commits|Second insert violates constraint|Exception exits the transaction context|Earlier insert rolls back
Packaging a project|Read project.name from pyproject.toml|Project metadata table supplies the value|Distribution name|Read build-system.build-backend|Build-system table selects the builder|Backend import path
`);
registerScenarios('roadmap-databases',`
Tables, rows, columns and keys|Insert a new primary key|Uniqueness check passes|New row allowed|Reuse an existing primary key|Uniqueness constraint fails|Insert rejected
SELECT: reading data|ORDER BY score DESC, id before LIMIT|Tie breaker produces deterministic order|Stable ordering for unchanged data|LIMIT without ORDER BY|Planner has no required row order|Page order unspecified
INSERT, UPDATE and DELETE|UPDATE with WHERE id=2|Predicate restricts the target|Matching record updated|UPDATE with no predicate|All rows qualify|Every row updated
JOINs|Left join courses to enrollments|Unmatched course gets null enrollment columns|Empty course remains|Inner join the same tables|Only matching keys survive|Empty course disappears
GROUP BY and aggregates|HAVING COUNT(*) >= 2|Filter runs on aggregate groups|Groups with two or more retained|WHERE active before grouping|Filter runs on input records|Inactive rows excluded from counts
Indexes|Selective indexed equality lookup|Planner can locate matching keys directly|Fewer rows may be inspected|Insert into indexed table|Index structure also needs maintenance|Additional write cost
Transactions and ACID|Debit and credit commit in one transaction|Both changes become visible together|Transfer applied|Credit fails before commit|Transaction rolls back debit|Balances restored
Normalisation|One customer row referenced by orders|Address update changes one record|Reads see the corrected address|Current address duplicated in each order|Copies must be synchronized|Stale copies possible
Migrations|Add nullable column before new writers use it|Old readers can still use original columns|Compatible rollout|Drop old column while old readers still select it|Legacy query references absent column|Query fails
ORMs and their trade-offs|Load children separately for every parent|One initial query plus one per parent|N+1 query pattern|Batch the child lookup|Several parents share one child query|Fewer round trips
Reading query plans with EXPLAIN|EXPLAIN a SELECT|Planner describes estimated execution|Estimated rows and cost|EXPLAIN ANALYZE the SELECT|Database executes and measures it|Actual rows and timings
Isolation levels and locking|Reserve last seat with conditional atomic update|Only one update can consume the remaining seat|One reservation succeeds|Two readers independently read one seat before writing|Both can act on stale availability|Overselling possible
CTEs and window functions|COUNT(*) OVER(PARTITION BY course)|Attach group count to every input row|Enrollment rows preserved|GROUP BY course with COUNT(*)|Each group collapses|One row per course
JSONB in PostgreSQL|Flexible optional attributes in JSONB|Store varying keys per record|Sparse metadata supported|Use a foreign key for mandatory owner|Database checks referenced owner|Relationship enforced
Redis|Read cached value inside its TTL|Cache hit returns saved value|Database read avoided|Read after expiry|Key no longer supplies the value|Application reloads source data
NoSQL and MongoDB|Embed small bounded children read with parent|One document contains the data|Single document read|Unbounded independently updated children|Embedded document may grow continuously|Separate collection worth considering
Backups, replication and recovery|Restore into a fresh database and check sample rows|Recovery path is exercised|Evidence of usable backup|Only inspect job success flag|No restoration was attempted|Recoverability unverified
`);
registerScenarios('roadmap-system-design',`
Client–server and the request path|Lookup hits a valid application cache|Handler returns the cached representation|Database skipped|Lookup misses the cache|Handler reads the database|Database on the request path
Latency and throughput|Process 200 requests per second instead of 100 with same response time|More work finishes per interval|Throughput increases|Same requests per second with response time cut in half|Each request completes sooner|Latency decreases
Vertical and horizontal scaling|Add memory to one server|Existing instance has a larger capacity|Vertical scaling|Add another application instance|Traffic must be distributed|Horizontal scaling
Stateless servers|Session kept only on instance A, next request hits B|B has no local session|Session lookup misses|Session in shared storage|Both replicas can resolve it|Session survives replica switch
Load balancers and reverse proxies|Backend marked unhealthy|Balancer removes it from healthy rotation|Traffic goes to remaining backends|Backend passes recovery checks|Balancer restores it to rotation|Traffic can return
Caching|Write invalidates cached customer|Next read misses and reloads|Fresh record|Write leaves old cached copy|Next read may hit stale data|Old record visible
CDNs|New immutable asset gets a new URL|Client requests a different cache key|Updated asset fetched|Change bytes at a long-lived URL|Old cached response is still fresh|Previous asset may be served
SQL or NoSQL|Need cross-record constraints and joins|Relational integrity fits the access pattern|Relational model fits|Read one bounded nested aggregate by ID|Related fields can be stored together|Document model fits
Back-of-the-envelope estimates|864000 requests per day|Divide by 86400 seconds|10 requests per second average|86400 requests per day|Divide by 86400 seconds|1 request per second average
Database replication|Read from a lagging replica immediately after write|Replica has not replayed the change|Old value possible|Read committed write from its primary|Read sees that committed state absent later writes|New value available
Sharding and partitioning|Shard by a highly skewed tenant key|One tenant dominates a partition|Hot shard|Many evenly accessed keys distribute across partitions|Load spreads more evenly|Lower skew
CAP theorem and consistency|Partitioned replicas reject writes lacking quorum|Consistency rule blocks unsafe progress|Some requests unavailable|Partitioned replicas accept conflicting local writes|Both sides progress independently|Strong consistency may be lost
Message queues|Worker crashes after commit before acknowledgment|Broker may redeliver the job|Duplicate processing possible|Worker records processed key in same transaction|Redelivery finds existing key|Effect applied once
Publish/subscribe|Two independent subscriptions to one topic|Each gets its own delivery|Both subscribers receive event|Two workers compete for one queue entry|Broker assigns work to a consumer|One worker handles that delivery
Rate limiting|Bucket holds three tokens and receives three immediate requests|Each request consumes one token|All three admitted|Fourth request before refill|Bucket is empty|Request limited
API design: pagination, idempotency and versioning|Retry with same operation key and payload|Server finds stored outcome|Original result returned|Retry creation with a fresh operation key|Server sees another operation|Duplicate creation possible
Authentication at scale|Valid identity and invoice ownership|Authorization rule passes|Invoice accessible|Valid identity but unrelated invoice|Resource permission check fails|Access denied
Real-time communication|Only server pushes status events|One-way stream satisfies communication|SSE fits|Client and server both send frequent messages|Bidirectional channel needed|WebSocket fits
Object storage|Signed URL used within scope and expiry|Storage validates signature and time|Permitted object can be read|Same URL used after expiry|Time check fails|Download denied
Observability: logs, metrics and traces|Follow one slow request across services|Correlated spans expose time per hop|Trace identifies slow segment|Count errors per minute across the fleet|Aggregate time series summarizes rates|Metric shows error spike
Consistent hashing|Add a node to a hash ring|Keys in its assigned intervals change owners|Subset of keys moves|Change modulo divisor for partition mapping|Many results map to different remainders|Broad remapping
Distributed transactions and sagas|Payment succeeds but fulfillment fails|Coordinator issues a refund step|Compensating action|Fulfillment succeeds after payment|Saga can finish|Order completed
The outbox pattern|Commit business row and outbox row atomically|Publisher can retry recorded event|Publishable event retained|Publish separately after commit and crash in between|State exists without a recorded message|Event may be lost
Event sourcing and CQRS|Replay events in sequence from a known baseline|Projection applies domain transitions in order|Read model reconstructed|Skip an earlier state transition|Projection lacks a required change|Incorrect read model
Consensus and leader election|Majority agrees on a leader in a quorum protocol|Leader can commit with quorum|Authoritative progress possible|Minority partition acts alone|Cannot collect a quorum|No quorum commit
Cache invalidation strategies|TTL-only cache immediately after source update|Entry is still considered fresh|Stale read possible|Explicit invalidation succeeds on write|Old key is removed|Next read refreshes
Resilience: timeouts, retries and circuit breakers|All clients retry immediately under overload|Requests arrive in synchronized bursts|Load increases|Bound retries with backoff and jitter|Retry times spread out|Reduced retry pressure
Backpressure and load shedding|Producer honors consumer capacity|Production slows while queue drains|Bounded queue|Producer ignores sustained overload|Backlog grows|Latency and memory rise
Search systems|Query before asynchronous index refresh|Search view lacks latest document|New row missing from search|Query after index update|New terms are searchable|Document appears
Multi-region and disaster recovery|Recovery point is five minutes old|Writes since the backup may be missing|Five-minute data-loss window|Service restoration takes thirty minutes|Measure elapsed recovery time|Thirty-minute recovery duration
Security by design|Server verifies resource permissions before responding|Authorization enforced at trusted boundary|Only permitted data returned|Only hide the button in the UI|Server still lacks an authorization decision|Access control incomplete
Design walkthrough: URL shortener|Known unexpired key|Resolve destination in cache or storage|Redirect|Unknown key|Lookup fails|Missing-link response
Design walkthrough: a chat system|Reconnect with last acknowledged message ID|Server reads later durable messages|Missed messages replayed|Only socket IDs were stored|No durable message history exists|Offline messages unavailable
`);
registerScenarios('roadmap-engineering',`
Clean code|Name function calculateInvoiceTotal|Name identifies domain action and result|Intent visible at call site|Name function handleStuff|Caller cannot infer its responsibility|Implementation inspection needed
Reading other people's code|Trace a single POST from route to database|Follow the concrete calls and data changes|Request path reconstructed|Read unrelated files alphabetically|Execution sequence is not preserved|Call path remains unclear
Code review basics|Comment describes empty-list crash and suggests fixture|Author can reproduce the issue|Actionable change|Comment only says wrong|No failing condition is identified|Clarification needed
Commits and pull requests|Commit contains one independent fix|Reverting targets that change|Focused rollback|Commit mixes fix and feature|Reverting undoes both|Unrelated behavior rolled back
The testing pyramid|Test price calculation with isolated inputs|Small function runs without infrastructure|Fast unit check|Test checkout through browser and API|Multiple layers participate|End-to-end journey checked
Web security: the OWASP Top 10|Authorize the signed-in owner for this invoice|Identity and resource permissions match|Invoice returned|Signed-in caller lacks invoice permission|Authorization denies the request|Invoice withheld
Docker|Copy manifests and install before copying changed source|Dependency layer inputs are unchanged|Dependency cache reusable|Copy frequently changing source before install|Earlier layer changes|Dependency installation reruns
CI/CD with GitHub Actions|Required tests fail|Release job depends on a successful check|Release blocked|Tests and build succeed|Required dependencies are satisfied|Release job eligible
Logging and error tracking|Log request ID with error category|Records can be correlated across services|Request traceable|Log error text without request context|Similar failures are hard to distinguish|Correlation difficult
Accessibility testing|Tab through modal and restore focus on close|Manual check exercises keyboard flow|Focus behavior observed|Run only an automated scan|Keyboard journey was never performed|Focus restoration unverified
Architecture styles|One module needs an independent release cadence|Clear boundary supports separate deployment|Service split may help|Tiny modules always change together|Network boundaries add coordination cost|Single deployment may fit
Domain-driven design basics|Sales context models a lead|Terms describe acquisition workflow|Prospect status meaningful|Billing context models the same person|Terms describe payment obligations|Account balance meaningful
Refactoring safely|Capture current behavior then change internals|Checks compare observable outcomes|Regression detectable|Change behavior and expected output together|Old expectation disappears|Regression can be masked
Performance engineering and load testing|Use same workload before and after indexing|Comparable measurements isolate the change|Useful latency comparison|Compare peak traffic with an idle baseline|Multiple conditions changed|Effect remains ambiguous
Cloud basics|Store uploaded photos by object key|Object storage handles file blobs|Object URL or key returned|Store related invoice rows transactionally|Database enforces related writes|Relational transaction available
Infrastructure as code|Review planned resource replacement|Change set exposes destructive replacement|Reviewer can revise plan|Apply a reviewed additive change|Provider creates the declared resource|State reflects addition
Incident handling and postmortems|Timeline includes contributing conditions and actions with owners|Team can track remediation|Follow-up measurable|Report ends with a person to blame|Contributing system conditions persist|Recurrence risk remains
`);
registerScenarios('online-html',`
Connect a label to its field|Label for matches input id|Browser links the label to the control|Clicking text focuses field|Label for names a missing id|No control is associated|Clicking text does nothing
Choose a button type inside a form|Button without type inside a form|Default type is submit|Form submits|Button with type button|No default action|Only click handler runs
Mark up page landmarks|Content wrapped in main|Main landmark exposed|Screen reader can jump to it|Content wrapped in div|Generic container only|No main landmark
`);
registerScenarios('online-accessibility',`
Give an icon button an accessible name|Icon-only button with aria-hidden SVG|Nothing supplies a name|Announced as button only|Same button with aria-label|Label becomes the accessible name|Announced with its purpose
Check text contrast against its background|Grey #9a9a9a on white|Ratio about 2.8 to 1|Fails 4.5 to 1|Grey #595959 on white|Ratio about 7 to 1|Passes
Keep keyboard focus visible|Focus rule sets outline none|Default indicator removed|Keyboard position invisible|Focus-visible rule draws an outline|Indicator shown for keyboard focus|Position visible
`);
registerScenarios('online-react',`
Render a component from data|App passes title Modern CSS|JSX inserts the prop|Heading shows Modern CSS|App passes title TypeScript|Same component new prop value|Heading shows TypeScript
Update the screen with state|Click calls setSeats|React stores value and re-renders|Count increases|Click changes a let variable|Value resets on next render|Count stays the same
Render a list with stable keys|Rows keyed by id are sorted|Keys follow their items|Row state stays with item|Rows keyed by index are sorted|Keys follow positions|Row state moves to wrong item
`);
registerScenarios('online-typescript',`
Narrow a value before using it|typeof check for number|Branch type narrows to number|toFixed allowed|No check on string or number|Union still includes number|toUpperCase rejected
Model optional and literal fields|status set to won|Value is in literal union|Compiles|status set to pending|Value outside literal union|Compile error
Write a generic function|first called with strings|T inferred as string|String methods available|first called with numbers|T inferred as number|Number methods available
`);
registerScenarios('online-postgresql',`
Filter rows with WHERE|Condition true for a row|Row kept|Row in result|Condition false for a row|Row discarded|Row absent
Combine tables with a JOIN|Enrollment has matching course|Rows combined|Row returned|Course has no enrollment|No partner row in inner join|Course omitted
Summarise rows with GROUP BY|Course with two enrollments|Group counts two ids|students is 2|Course with no enrollments|LEFT JOIN yields NULL id|students is 0
`);
function registerScenarios(course, text){
  const entries=new Map();
  for(const line of text.trim().split('\n')){
    const [title,a,actionA,outcomeA,b,actionB,outcomeB]=line.split('|');
    entries.set(title,[[a,actionA,outcomeA],[b,actionB,outcomeB]]);
  }
  lessonScenarios.set(course,entries);
}
registerScenarios('roadmap-foundations',`
How the web works|Known host, missing route|DNS resolves and the server receives GET|HTTP 404|Unknown host|Name resolution stops before the connection|No HTTP response
The terminal|Run pwd in /app|The shell prints its current working directory|/app|Run pwd after cd src|cd changes the shell directory|/app/src
Git: saving versions of your code|Stage app.py only|The index contains the app.py changes|Only app.py enters the next commit|Stage both modified files|Both changes enter the index|Both files enter the next commit
Branches and pull requests|Open a pull request|The host presents a diff for review|Main still points to its old commit|Merge the approved pull request|The target branch incorporates the change|Main includes the feature
Reading error messages|Frame points to application line 12|Inspect the local input passed at line 12|A concrete caller to investigate|First listed frame is a library helper|Follow the stack to the nearest relevant application frame|The library location alone is insufficient
HTTP methods and status codes|Create a lead successfully|Server creates the record|201 Created|Look up an absent lead|No matching representation exists|404 Not Found
Environment variables and secrets|Read credential in a server process|The server makes the vendor request|Credential stays on the server|Embed credential in a browser bundle|The build emits its value into downloaded code|Visitors can read the credential
Debugging with breakpoints|Break before the second addition|Inspect subtotal before it changes|Previous running total visible|Step over the second addition|The sum now includes item two|Updated running total visible
Big-O: how code slows down as data grows|Double n in a linear scan|Each item is visited once|About twice as many visits|Double n in an n-by-n comparison|Both loop dimensions double|Four times as many comparisons
Core data structures|Append A then B and pop a stack|Remove the most recent entry|B first|Append A then B and dequeue|Remove the earliest entry|A first
Trees and graphs|Mark a vertex when enqueuing|A back edge finds an existing mark|Vertex queued once|Queue neighbors without visited tracking|A cycle sends traversal back to the start|Repeated visits
Recursion and binary search|Search sorted values|An ordered midpoint rules out one side|One half can be discarded|Search shuffled values|The midpoint gives no ordering guarantee|Discarding half may miss the target
Networking: TCP, UDP, TLS and WebSockets|Persistent WebSocket is open|Server sends a frame on the existing connection|Update arrives without polling|Ordinary completed HTTP exchange|No open response stream remains|Client needs another exchange
Linux servers and SSH|Install the public key on the server|Server can verify a proof made by the private key|Key authentication can proceed|Install an unrelated public key|The proof does not match the authorized key|Key authentication fails
Processes, threads and memory|Two threads in one process|They access the same process heap|Shared mutable object visible|Two independent processes|Each has its own address space|Ordinary heap writes remain local
`);
registerScenarios('roadmap-html',`
Document structure|html lang="en"|The root declares the document language|English language metadata|html lang="hi"|The root declares a different language|Hindi language metadata
Text, links and images|Decorative image with empty alt|The image contributes no alternative text|Decoration skipped by screen readers|Chart with meaningful alt text|The alternative identifies the information|Chart meaning available as text
Lists and tables|Column heading in th scope=col|The table exposes a column header|Cells have a header association|Bold text inside td|The cell remains a data cell|No column-header semantics
Forms|Enabled field has name=email|FormData includes the successful control|Email appears in payload|Enabled field only has id=email|The control has no submission name|Email omitted
Semantic HTML|Main links inside nav|The browser exposes a navigation landmark|Navigation identifiable|Same links inside a plain div|The wrapper has generic semantics|No navigation landmark
Accessibility basics|Native button with visible keyboard focus|Tab reaches it and Space activates it|Keyboard action succeeds|Plain div with click handler only|It is outside the default tab sequence|Keyboard action unavailable
Meta tags and SEO|Document title is Leads|Browser reads the title element|Tab displays Leads|Only the h1 changes to Reports|The document title still says Leads|Tab title stays Leads
Images and media|Image has intrinsic width and height|Browser computes the aspect ratio before download|Space reserved|Image lacks dimensions and sizing styles|Browser learns dimensions after loading|Layout may shift
ARIA|Native button labelled Save|Role and accessible name are present|Announced as Save button|Same button only gains role=button|Its existing role is repeated|Keyboard behavior stays the same
Loading performance|Offscreen gallery uses loading=lazy|Browser may defer distant images|Initial downloads reduced|Visible hero uses loading=eager|Browser can request it immediately|Hero eligible for early loading
SVG and Canvas|Enlarge a vector SVG|Shape geometry is rasterized at display size|Sharp outline|Stretch an existing small canvas bitmap|Old pixels are scaled|Blurred outline
Web Components|Attach styles inside a shadow root|Selectors are scoped to the shadow tree|Internal styling stays local|Append a global style to document head|Selectors match document elements|Unrelated elements may change
`);
registerScenarios('roadmap-css',`
Adding CSS and selectors|Selector .card|Class names are matched|All matching cards styled|Selector #card|The ID is matched|Element with that ID styled
The box model|200px content-box and 10px padding per side|Padding adds to specified width|220px outer width without borders|200px border-box with identical padding|Padding is inside the specified width|200px outer width
Units|2rem with 16px root|Multiply by root font size|32px|2rem with 20px root|Multiply by larger root size|40px
Colors and fonts|First listed font available|Font lookup succeeds immediately|First family used|First font unavailable|Browser tries the following available family|Fallback family used
Display: block, inline and none|display: none|Element generates no layout box|No space reserved|visibility: hidden|Layout box is still generated|Space remains
Flexbox|Row with justify-content: space-between|Free space is distributed between items|Outer items reach opposite edges|Row with justify-content: center|The group is centered on the main axis|Free space at both outer edges
Grid|repeat(3, 1fr) in 600px without gaps|Available space is split three ways|200px columns|repeat(2, 1fr) in the same grid|Available space is split twice|300px columns
Responsive design and media queries|Viewport 500px with max-width:600px rule|The one-column override matches|Cards stack|Viewport 800px with same rule|The override no longer matches|Base grid used
Positioning|Card is position: relative|It establishes the badge containing block|Badge follows card|No positioned ancestor or other containing block|Absolute offsets resolve against initial containing block|Badge can escape the card
Specificity and the cascade|Equal rules in one layer, red then blue|Later declaration wins|Blue text|Equal rules in one layer, blue then red|Source order reverses|Red text
Transitions|Opacity changes from 1 to 0 over 200ms|Computed values interpolate|Fade visible|Opacity stays at 1|No property change starts a transition|No fade
Tailwind CSS|p-2 md:p-6 below md|Only the base padding applies|Small padding|Same utilities at md|Responsive padding also matches|Larger padding
Custom properties and themes|Override --ink on one card|Descendants inherit the local token|Only that card changes|Override --ink at root|All inheriting components see the change|Theme changes broadly
Keyframe animations|Named keyframes with duration and animation-name|The timeline advances without user input|Animation starts|Only define the keyframes|No element references them|No animation starts
CSS architecture|Use .checkout .submit|Selector matches within checkout|Other screens unaffected|Use a broad button selector|Every matching button is selected|Other screens may change
Container queries and cascade layers|Card in a 260px container with min-width:320px query|Container misses the threshold|Compact card|Same viewport, card container is 400px|Container clears the threshold|Expanded card
Rendering performance|Move a layer with transform|Position can update through compositing|Layout may be avoided|Animate width in normal flow|Sibling geometry may change|Layout work may be required
`);
registerScenarios('roadmap-javascript',`
Variables: let and const|Set a property on a const object|The reference stays the same|Property changes|Reassign the const binding|The binding rejects replacement|TypeError
Data types|typeof 42|Operand is numeric|number|typeof "42"|Operand is text|string
Operators and comparison|5 === "5"|Strict comparison sees different types|false|5 === 5|Type and value match|true
Conditions|Score 85, check >=80 first|The high tier matches before the broad tier|High|Score 85, check >=50 first and return|The broad tier exits first|Medium
Loops|for…of over ["A","B"]|Iterate stored values|A then B|for…in over that plain array|Enumerate index keys|0 then 1 as strings
Functions|Function returns 7|Caller receives the value|7|Function only logs 7|Execution reaches the end|undefined
Arrays|Use spread to append B|Create a new array|Original length unchanged|Call push on original|Mutate the existing array|Original length increases
Objects|record[key] with key="city"|Evaluate the variable|Read city|record.key|Use the literal property name|Read key
The DOM and events|Assign a name with textContent|Browser creates text content|Characters displayed literally|Create an li but never append it|Node remains detached|List stays unchanged
Scope and closures|Call one counter twice|Both calls capture the same variable|1 then 2|Call two fresh counters once each|Each closure owns its counter|1 then 1
this, call and bind|Bind method to the user object|Receiver is preserved|User name available|Call strict method as a bare function|Receiver is undefined|Reading this.name throws
Destructuring, spread and rest|Spread old record before city override|Later property wins|New city retained|Spread old record after city override|Old city overwrites the new value|Old city retained
Array methods: map, filter, reduce and friends|Filter qualifying leads then map names|Filter removes low scores|Only qualifying names|Map every lead name|No records removed|All names
Optional chaining and nullish coalescing|0 ?? 10|Zero is a defined value|0|0 OR 10 using logical OR|Zero is falsy|10
Modules: import and export|Import an exported name|Binding resolves during linking|Module can run|Import a missing named export|Linking fails before evaluation|Module initialization fails
Classes|Call super before accessing this|Parent constructs the receiver|Instance fields accessible|Read this before super in a derived constructor|Receiver has not been initialized|ReferenceError
Promises|Both promises fulfill in reverse time order|Promise.all preserves input positions|Values in input order|One promise rejects|Aggregate rejects|Rejection delivered
async and await|Start both independent reads before awaiting|Requests can overlap|Combined wait near slower read|Await the first before starting the second|Second read starts later|Wait times accumulate
fetch and JSON|Check response.ok on a 404|Handle HTTP failure first|Status-specific error|Decode the HTML error body as JSON|JSON parser encounters markup|Parse error
Error handling|Put cleanup in finally|Finally runs through the thrown error|Resource released|Put cleanup only after a failing operation in try|The throw skips the following line|Cleanup skipped
The event loop|Queue a resolved promise and then a zero-delay timer|Microtask queue drains first|Promise callback first|Log synchronously before the stack clears|Synchronous code runs immediately|Synchronous log first
Prototypes|Inherited property only|Lookup continues on the prototype|Value found but not an own key|Set an own property with the same name|Lookup stops on the object|Own value returned
Iterators and generators|next after final yield completes|Iterator reports done=true|Loop stops|next reaches another yield|Iterator reports done=false|Another value available
Proxy and Reflect|Reflect.get on the target|Forward the original lookup|Value returned|Read the same key through the proxy inside get|The trap enters itself repeatedly|Recursion error
Memory and leaks|Keep a record in a long-lived Map|A strong reference remains|Record retained|Delete its last strong reference|Collection becomes possible|Record eligible for collection
Design patterns|Select double strategy for 3|Strategy multiplies by two|6|Select square strategy for 3|Strategy multiplies by itself|9
Functional programming and immutability|Copy array and changed record|Original record identity remains intact|Original fields preserved|Copy only array then mutate nested record|Both arrays reference that record|Original field changes
Debounce and throttle|Debounce a burst of typing|Reset the pending timer|One trailing search|Throttle continuous scrolling|Allow work at bounded intervals|Periodic updates
Regular expressions|Test AB12x against anchored two-letter two-digit pattern|Trailing character breaks full match|Rejected|Test AB12x with no end anchor|Prefix can match|Accepted
`);
registerScenarios('roadmap-typescript',`
What TypeScript is and why|Compile a call with a known wrong type|Checker sees the mismatch|Type diagnostic|Parse arbitrary JSON at runtime|Static types do not inspect the payload|Runtime validation needed
Basic types|Access a field on unknown directly|Type checker requires narrowing|Diagnostic|Check its shape before access|Narrowed type exposes the field|Access type-checks
Interfaces and type aliases|Assign an object with id and name|Both required fields match|Assignment accepted|Omit required name|Structural check fails|Missing-property diagnostic
Union, literal and optional types|Assign contacted to a matching status union|Literal is a member|Accepted|Assign archived to new or contacted|Literal falls outside the union|Diagnostic
Enums|Serialize string enum value pending|JSON emits the configured string|Readable status|Serialize numeric enum value 0|JSON emits the number|Numeric status
Typing functions|Pass n => n > 0 as numeric predicate|Return type is boolean|Signature matches|Pass n => n + 1|Return type is number|Predicate signature fails
Generics|identity called with a string|Input type propagates to return|String operations available|identity called with a number|Return type follows numeric input|Numeric operations available
Narrowing|Guard result.ok before reading success data|Discriminant selects success branch|Success field available|Read success-only field on whole union|Error variant lacks the field|Diagnostic
Utility types|Pick only id from Lead|The selected property remains required|Only id needed|Partial of Lead|All known properties become optional|Empty object allowed
Decorators|Controller route has metadata decorator|Framework reads route metadata during setup|Route discoverable|Plain method without route registration|No route metadata for the method|Method alone is not an endpoint
tsconfig and strict mode|strictNullChecks enabled for a nullable name|Dereference requires a guard|Possible-null diagnostic|Guard name before use|Control flow narrows to string|Access accepted
Mapped and conditional types|Map keyof Lead to optional properties|Only known keys are transformed|Finite key set preserved|Use a string index signature|Arbitrary string keys are permitted|Open-ended key set
Template literal types|Assign change:name for allowed field name|Prefix and field match|Accepted|Assign update:name to change-prefixed type|Prefix fails|Diagnostic
Declaration files|Load typings alongside working library code|Type and runtime symbols both exist|Call can execute|Supply only a declaration for a missing library|Type information has no implementation|Runtime loading fails
Runtime validation with zod|Input satisfies schema|safeParse returns success with data|Handler receives validated data|Invalid input type|safeParse returns issues|Validation branch handles error
`);
registerScenarios('roadmap-react',`
Components and JSX|Render <LeadCard />|Capitalized identifier resolves to the component|Component function used|Render <leadcard />|Lowercase name resolves to host element|Component variable unused
Props|Child calls parent's change callback|Parent sets its own state|New props arrive|Child only reassigns a local variable|No parent update is scheduled|Parent value persists
State with useState|Queue two n => n+1 updates starting at 0|Each updater reads the pending value|2|Queue two setCount(count+1) calls from the same render|Both request value 1|1
Handling events|Pass onClick={save}|React receives the callback|Save runs on click|Evaluate save() in JSX|Function runs during render|Save runs immediately
Lists and keys|Reorder rows keyed by stable ID|React matches the same entity|Draft follows its record|Reorder rows keyed by index|React matches by position|Draft may move to another record
Conditional rendering|Array has length 0 and check length===0|Empty branch matches|Empty-state message|Check only whether the empty array is truthy|Arrays are truthy|List branch
Controlled forms|Set value and update it in onChange|State supplies the next value|Typed text retained|Set value with no updating handler|Next render uses the old value|Field appears locked
useEffect|Return cleanup for a window listener|Unmount removes subscription|No listener remains|Remount repeatedly without cleanup|Old subscriptions remain|Duplicate callbacks possible
Custom hooks|Two components use a hook with local state|Each call has its own state slot|Independent counts|Two components subscribe to the same store|They observe shared external state|Updates can reach both
Context|Consumer below a matching provider|Nearest provider supplies value|Provided theme|Consumer without that provider|Default context value used|Default theme
Routing with react-router|Server serves app shell for /leads/7|Client router resolves the path|Detail view loads|Server lacks the direct-route fallback|Initial HTTP request misses|Refresh gives 404
Server data with React Query|Query key includes the selected filter|Cache distinguishes filtered results|Separate entries|Different filters reuse a single key|Cache identity collides|Wrong cached data possible
Forms with react-hook-form and zod|Email violates the schema|Resolver records the field issue|Email field can show feedback|Email satisfies the schema|No email issue is produced|Form can proceed
Component libraries: shadcn/ui and Radix|Dismiss dialog with focus restoration|Trigger regains focus|Keyboard flow resumes|Dismiss by removing focused element without restoration|Focus may fall back to the document|Keyboard position lost
How rendering works|Compute a label during render|Pure calculation may run again safely|Same result for same inputs|Submit an order during render|Repeated render can repeat the effect|Duplicate submission risk
memo, useMemo and useCallback|Pass same object reference to memoized child|Shallow comparison matches|Child may skip render|Allocate identical-looking object each render|Reference changes|Child renders again
Global state with zustand|Select only state.count|An unrelated theme update leaves selection equal|Count subscriber can skip update|Subscribe to the whole changing store object|Selection changes on theme update|Subscriber updates
Code splitting with lazy and Suspense|Lazy module is still loading|Suspense displays its fallback|Loading view|Module resolves|Boundary renders loaded child|Component view
Testing components|Click Save and observe confirmation|Test exercises the public interaction|User behavior verified|Check only an internal state name|Test does not exercise the click|Save flow unverified
Next.js: App Router and server components|Add click state inside a client boundary|Browser handles the interaction|Interactive control|Use a state hook directly in a server component|Boundary rules reject the hook|Build diagnostic
Accessibility in components|Icon button has an accessible name|Assistive technology can announce its purpose|Named action|Icon-only button lacks a text alternative|No name describes the action|Unlabelled control
useReducer|Reducer returns a new object with count + 1|React sees a different object|Page shows the new count|Reducer changes the old object and returns it|React sees the same object|Page keeps the old count
Error boundaries and portals|Chart throws while rendering inside a boundary|The nearest boundary above catches it|Only the chart is replaced|Click handler throws inside the same boundary|Boundaries only catch rendering errors|No fallback appears
Concurrent rendering and transitions|Defer the text passed to a slow list|React draws the input first and the list later|Typing feels quick|Use the same text for the input and the list|Both must be ready before anything is drawn|Typing waits for the list
Server rendering and hydration|Server and browser render the same HTML|React keeps the elements and adds the handlers|Page becomes clickable|Component prints the current time while rendering|The two results differ|Hydration mismatch
Actions and forms in React 19|Optimistic row and the server accepts|Real list now contains the row|Row stays|Optimistic row and the server refuses|Action ends and the real list is shown again|Row disappears
`);
registerScenarios('roadmap-java',`
Your first Java program|Every line is correct|javac creates Main.class and java runs it|Text appears|A semicolon is missing in the last line|javac reports an error and creates no file|Nothing runs
Variables and primitive types|Divide 15.0 by 2|One side is a double|7.5|Divide 15 by 2|Both sides are int, so the decimals are dropped|7
Strings and equals|Compare two separate strings with equals|equals looks at the text|true for the same text|Compare them with ==|== asks whether it is one object|false for the same text
if and switch|A case with an arrow matches|Only that case runs|One line printed|A case with a colon and no break matches|Java continues into the next case|Two lines printed
for and while loops|The step brings the test closer to false|The test fails at some point|Loop ends|The step moves away from the limit|The test stays true|Loop runs on and on
Arrays in Java|Read position length - 1|The position exists|Last value|Read position length|The position is one past the end|ArrayIndexOutOfBoundsException
Methods and parameters|A method changes the contents of an array|Both sides see the same array|Caller sees the change|A method sets its int parameter to 0|It only changes its own copy|Caller sees no change
Classes and objects|The field is a normal field|Every object has its own value|Counters differ|The field is static|The class holds one value|Counters share one number
private fields and getters|Main calls deposit(-500)|The method checks the amount first|Deposit refused|Main writes to the private field|The compiler does not allow access from outside|Does not compile
List, Set and Map|Add Asha twice to a List|A list keeps every entry|Size 2|Add Asha twice to a Set|A set keeps each value once|Size 1
Exceptions and try|The catch names the type that was thrown|The catch block takes it|Program continues|The catch names another type|The exception travels on to the caller|Program may end with an error
Inheritance and overriding|The child class has its own version|Java looks at the object|Child version runs|The child class has no version of its own|Java uses the one it inherited|Parent version runs
Interfaces in Java|The class has every method of the interface|The promise is kept|Compiles|One method is missing|The compiler names the missing method|Does not compile yet
Records and enums|Compare two equal records with equals|A record compares its values|Records are equal|Compare them with ==|There are two objects|Records are not the same
null and Optional|The Optional holds a phone number|orElse returns the value|Phone number shown|The Optional is empty|orElse returns the text you gave it|no phone shown
Lambdas and streams|The stream ends with toList()|The last step asks for the items|List is built|The stream ends with map|Nothing asks for a result|Lambda never runs
`);
