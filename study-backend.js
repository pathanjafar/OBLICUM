// The existing Node worker executes these fixtures on a fresh virtual runtime per run.
function nodeStudyCase(model) {
  const [code,output] = model.example(0);
  return {...model,code,output,variant:model.example,node:true};
}

const backendStudyExamples = {
  emitter: nodeStudyCase({
    aim:'Listen to two order events. Predict the order of the receipt, the audit log and the final line.',
    why:'A checkout can notify separate components without calling each directly. Here each listener logs immediately. A slow synchronous listener would delay every listener after it. In-process notification alone cannot guarantee delivery after a crash.',
    example(i) {
      return [`import { EventEmitter } from "node:events"
const bus = new EventEmitter()
bus.${i?'on':'once'}("order", id => console.log("receipt " + id))
bus.on("order", id => console.log("audit " + id))
bus.emit("order", 7)
bus.emit("order", 8)
console.log("done")`, 'receipt 7\naudit 7\n'+(i?'receipt 8\n':'')+'audit 8\ndone'];
    },
    options:['First receipt only','Receipt on each order'],
    lanes:['Event','Receipt listener','Log so far'],
    frames(i) {
      return [
        [3,'Register the receipt listener before the audit listener.','None',i?'Persistent':'Once','Empty'],
        [5,'The first listener runs before the audit callback.','7',i?'Attached':'Removed','receipt 7, audit 7'],
        [6,'Only listeners still registered can hear the second emission.','8',i?'Attached':'Removed',i?'receipt 7, audit 7, receipt 8, audit 8':'receipt 7, audit 7, audit 8'],
        [7,'Both emit calls returned before reaching the final statement.','Done',i?'Attached':'Removed',i?'Four entries then done':'Three entries then done']
      ];
    },
    compare:[['on','Keep listening until removed. Use a stable function reference with off.'],['once','Handle the next matching event once. Register again to hear another.']],
    mistake:'Adding listeners on each request to one long-lived bus can retain old request objects. Unsubscribe at the end of the intended lifetime.',
    interview:['Is emit a job queue?','No. It invokes listeners in the current process. Durable work requires a separate persistence and retry strategy.'],
    task:['Disable audit for the second order only.','Keep a reference to the audit callback.','Define const audit = id => console.log("audit " + id), register it with on and call bus.off("order", audit) after the first emission.'],
    source:'https://nodejs.org/api/events.html'
  }),
  bytes: nodeStudyCase({
    aim:'Write a short word, read raw bytes and decode them. Compare the byte count with the string length.',
    why:'An upload limit may count bytes even when the form shows characters. This lab uses fixed paths in a fresh virtual file system. The equivalent Node ES module would write a file on disk. Use a scratch directory when trying it outside the simulator.',
    example(i) {
      return [`import path from "node:path"
import { writeFile, readFile } from "node:fs/promises"
const file = path.join(".", "note.txt")
await writeFile(file, "${i?'cafe':'café'}")
const bytes = await readFile(file)
console.log(bytes.toString("hex"))
console.log(bytes.length + " bytes")
console.log(bytes.toString("utf8").length + " units")`,(i?'63616665\n4':'636166c3a9\n5')+' bytes\n4 units'];
    },
    options:['café · precomposed é','cafe · ASCII'],
    lanes:['Path','Raw byte count','Decoded length'],
    frames(i) {
      const bytes=i?'4':'5';
      return [
        [3,'Join the directory and filename with the path module.','note.txt','No file','Unknown'],
        [4,'Wait for the write before starting the read.','note.txt',bytes,'Unknown'],
        [6,i?'Each letter takes one byte.':'The final character takes the two bytes c3 a9.','note.txt',bytes,'Unknown'],
        [8,'Decode the complete sequence and count UTF-16 code units.','note.txt',bytes,'4']
      ];
    },
    compare:[['readFile(path)','Obtain raw bytes for binary or encoding-sensitive work.'],['readFile(path, "utf8")','Ask for decoded text. A whole-file read still needs memory for the file.']],
    mistake:'Decoding arbitrary chunks separately can split a multibyte sequence. For large text streams use a streaming decoder that carries incomplete sequences forward.',
    interview:['Can string length tell us the file size?','Only under additional assumptions such as plain ASCII stored in UTF-8 without a byte-order mark. Count the encoded bytes for storage.'],
    task:['Replace the word with two copies of é.','Each é is a single UTF-16 unit here.','Expect c3a9c3a9, four UTF-8 bytes and two UTF-16 units.'],
    source:'https://nodejs.org/api/buffer.html'
  }),
  pressure: nodeStudyCase({
    aim:'Write two ASCII chunks. Change the high-water mark and find the moment the producer has to wait.',
    why:'A fast export can accumulate queued data when storage is slower than the producer. The worker models a drain at a microtask checkpoint. It keeps the virtual file in memory, so this demonstrates the contract without measuring operating-system buffers.',
    example(i) {
      return [`import { createWriteStream } from "node:fs"
import { once } from "node:events"
const out = createWriteStream("export.txt", { highWaterMark: ${i?8:3} })
for (const chunk of ["abc", "de"]) {
  const ready = out.write(chunk)
  console.log(chunk + " " + ready)
  if (!ready) await once(out, "drain")
}
const finished = once(out, "finish")
out.end()
await finished
console.log("finished")`, 'abc '+(i?'true':'false')+'\nde true\nfinished'];
    },
    options:['Threshold · 3 bytes','Threshold · 8 bytes'],
    lanes:['Queued in model','Producer','Accepted data'],
    frames(i) {
      const result=[
        [3,'Set the threshold for the writable side.','0','Ready','Empty'],
        [5,'Write the first three bytes. The return value tells us whether to continue.','3',i?'Continue':'Pause','abc']
      ];
      if(!i)result.push([7,'Wait for drain before producing another chunk.','0','Resume','abc']);
      return [...result,[5,'Append the next chunk exactly once.',i?'5':'2','Continue','abcde'],
        [11,'The finish event signals completion of the writable stream.','0','Done','abcde']];
    },
    compare:[['Manual write loop','You handle flow control and failures. Useful when generating chunks on demand.'],['pipeline','Connects streams and coordinates error handling and backpressure. Prefer it for straightforward copies.']],
    mistake:'A high-water mark is a threshold, not a hard allocation limit. Handle error and premature close throughout a production transfer. This example models successful writes.',
    interview:['Does finish guarantee durable storage?','No. Stream completion and crash-safe persistence are different guarantees. Storage-specific synchronization may still be necessary.'],
    task:['Change the threshold to 5 bytes. Which write pauses?','The first chunk is three bytes and both together are five.','In this simulator the second write returns false. Wait for drain and end the stream without adding another copy of de.'],
    source:'https://nodejs.org/api/stream.html'
  }),
  layers: nodeStudyCase({
    aim:'Follow a catalog request from the path parameter through a service and back to a JSON response.',
    why:'The Express simulator dispatches a local request to the app. A map stands in for a database. A larger application might put the route, service and repository in separate modules and wire them together in app.js. Separate the responsibilities when a second caller needs the rule.',
    requests:i=>[{method:'GET',url:'/books/'+[7,8,9][i]}],
    example(i) {
      return [`import express from "express"
const app = express()
const books = new Map([
  ["7", { title: "Orbit", published: true }],
  ["8", { title: "Draft", published: false }]
])
function publicBook(repo, id) {
  const book = repo.get(id)
  return book?.published ? { title: book.title } : null
}
app.get("/books/:id", (req, res) => {
  const item = publicBook(books, req.params.id)
  if (!item) return res.status(404).json({ error: "Unavailable" })
  res.json(item)
})
app.listen(3000)`,i?'404 {"error":"Unavailable"}':'200 {"title":"Orbit"}'];
    },
    options:['GET /books/7','GET /books/8','GET /books/9'],
    lanes:['Parameter','Repository','Response'],
    frames(i) {
      const id=String(i+7), found=['Orbit','Draft','Missing'][i];
      return [
        [11,'Match a GET request and extract the path parameter.',id,'Waiting','Pending'],
        [8,'The service asks the injected repository for the record.',id,found,'Pending'],
        [9,i?'The service returns null for both private and absent data.':'Project only the public title.',id,found,i?'No public item':'Title only'],
        [i?13:14,'The controller translates the result into an HTTP status and body.',id,found,i?'404':'200']
      ];
    },
    compare:[['Direct route','A tiny endpoint may justify one handler and one lookup.'],['Injected repository','Replace the map with a test fixture without changing the publication rule. A real asynchronous repository also requires awaiting the result.']],
    mistake:'Returning an entire storage record can expose future internal fields. Map it to an explicit response shape before sending it.',
    interview:['Does Express require a repository layer?','No. Express dispatches handlers. Layering is a design choice to isolate changes, reuse policy and make tests smaller.'],
    task:['Make book 8 public without changing the controller.','Edit just the stored publication flag.','Set published to true for book 8, run GET /books/8 and verify a 200 with just the title Draft.'],
    source:'https://expressjs.com/en/guide/routing.html'
  }),
  cursor: nodeStudyCase({
    aim:'Look for open tickets. Follow the last ID into the next page and try an invalid cursor.',
    why:'Two requests can see different data. A cursor tied to a stable ordering avoids offset shifts when earlier rows disappear. For this tiny fixture the handler sorts in memory. On a large collection, apply the predicate, order and limit in an indexed database query.',
    requests:i=>[{method:'GET',url:'/tickets?after='+['0','7','bad'][i]}],
    example(i) {
      return [`import express from "express"
const app = express()
const tickets = [
  {id:9, open:true}, {id:2, open:true},
  {id:5, open:false}, {id:7, open:true}
]
app.get("/tickets", (req, res) => {
  const raw = req.query.after ?? "0"
  if (typeof raw !== "string" || !/^[0-9]+$/.test(raw)
      || !Number.isSafeInteger(Number(raw)))
    return res.status(400).json({ error: "Invalid cursor" })
  const ids = tickets.filter(t => t.open && t.id > Number(raw))
    .map(t => t.id).sort((a, b) => a - b)
  res.json(ids.slice(0, 2))
})
app.listen(3000)`,['200 [2,7]','200 [9]','400 {"error":"Invalid cursor"}'][i]];
    },
    options:['GET /tickets?after=0','GET /tickets?after=7','GET /tickets?after=bad'],
    lanes:['Cursor','Candidate IDs','Response'],
    frames(i) {
      const cursor=['0','7','bad'][i];
      const result=[
        [8,'Read the query value as an input string.',cursor,'Unfiltered','Pending'],
        [9,'Check the representation and safe integer range.',cursor,i===2?'Invalid':'Valid','Pending']
      ];
      if(i===2)return [...result,[11,'Do not silently return page one for a malformed cursor.',cursor,'Skipped','400']];
      return [...result,
        [12,'Exclude closed tickets and IDs at or below the cursor.',cursor,i?'9':'9, 2, 7','Pending'],
        [13,'Establish ascending numeric order before limiting.',cursor,i?'9':'2, 7, 9','Pending'],
        [14,'Return at most two IDs. The last returned ID is the continuation point.',cursor,i?'9':'2, 7, 9',i?'[9]':'[2,7]']];
    },
    compare:[['Offset','Convenient for a page number. Earlier insertions or removals can shift the window.'],['Cursor','Continues after a known key. It requires a stable order and does not provide a frozen snapshot by itself.']],
    mistake:'Sorting only by createdAt can skip rows with equal times. Order by a timestamp and a unique ID and encode both in the cursor.',
    interview:['How would you indicate that another page exists?','Fetch one more row than requested. If present, drop the extra row and derive the next cursor from the last row actually returned.'],
    task:['Insert an open ticket with ID 6 and fetch the first two pages.','The first page will now end before 7.','The pages are [2,6] then [7,9]. Send after=6 for the second request.'],
    source:'https://www.mongodb.com/docs/manual/reference/method/cursor.skip/'
  }),
  replace: nodeStudyCase({
    aim:'Repeat a write after a lost response. Read the collection to see how many resources exist.',
    why:'A network failure can hide a successful change. This fixture uses a single in-memory process, one public note representation and a final GET. Every run starts empty. A production API needs persistent storage and concurrency control.',
    requests(i) {
      const request=i?{method:'POST',url:'/notes'}:{method:'PUT',url:'/notes/7'};
      return [request,request,{method:'GET',url:'/notes'}];
    },
    example(i) {
      return [`import express from "express"
const app = express()
const notes = new Map()
app.put("/notes/:id", (req, res) => {
  const id = req.params.id
  const exists = notes.has(id)
  notes.set(id, "read")
  res.status(exists ? 200 : 201).json({ id })
})
app.post("/notes", (req, res) => {
  const id = String(notes.size + 1)
  notes.set(id, "read")
  res.status(201).json({ id })
})
app.get("/notes", (req, res) => res.json([...notes.keys()]))
app.listen(3000)`,i?'201 {"id":"1"}\n201 {"id":"2"}\n200 ["1","2"]':'201 {"id":"7"}\n200 {"id":"7"}\n200 ["7"]'];
    },
    options:['PUT /notes/7 twice, then GET /notes','POST /notes twice, then GET /notes'],
    lanes:['Attempt','Resource IDs','Response'],
    frames(i) {
      return [
        [3,'Start a fresh map for this request sequence.','None','Empty','Pending'],
        [i?12:7,'The first request succeeds. Imagine its response never reached the caller.','1',i?'1':'7','201'],
        [i?12:7,i?'The server allocates another ID.':'The second request writes the same value to the same key.','2',i?'1, 2':'7',i?'201':'200'],
        [15,'Read the keys to verify the final state.','GET',i?'1, 2':'7',i?'Two notes':'One note']
      ];
    },
    compare:[['PUT','The client specifies a target and a replacement state. This fixture always uses the value read.'],['POST','This endpoint allocates a new resource each time. Some APIs explicitly deduplicate retries by request key.']],
    mistake:'The size-based allocator here works only for this isolated, initially empty POST sequence. Use a database-generated unique ID in a real service.',
    interview:['Can every failed POST be retried safely?','No. Determine whether the operation was applied or the API supports a replay mechanism before repeating a mutation.'],
    task:['Design retries for POST /orders.','Distinguish a retry from a new order with the same contents.','Use a client operation key scoped to the caller, record a payload fingerprint and result atomically with creation, and replay the saved result only when the payload matches.'],
    source:'https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2'
  }),
  indexes: {
    aim:'Find the two highest scores for team A and then across both teams. Follow an illustrative ordered index scan.',
    why:'Assume four documents with distinct scores and simple string ordering. An index can provide an ordered stream when a query fixes the leading team key. The browser traces possible access paths. A live MongoDB planner can choose differently, especially for a tiny collection.',
    code:`// mongosh · scores A:90, A:70, B:99, B:80
db.scores.createIndex({ team: 1, score: -1 })
db.scores.find({ team: "A" })
  .sort({ score: -1 }).limit(2)
  .explain("executionStats")
db.scores.find({})
  .sort({ score: -1 }).limit(2)
  .explain("executionStats")`,
    output:'The two queries explain their plans. A matching ordered scan can supply 90, 70 for A. The global top two are 99, 90. Remove explain to see documents.',
    options:['Team A only','All teams'],
    lanes:['Index order','Scores considered','Top two'],
    frames(i) {
      return [
        [2,'The first field groups teams. Descending score breaks ties within each group.','A90 A70 B99 B80','None','Waiting'],
        [i?6:3,i?'The query spans both groups.':'Seek to the start of team A.','A90 A70 B99 B80',i?'All teams':'Only A','Waiting'],
        [i?7:4,i?'The first two keys omit 99. Compare all four scores in this model.':'The first two matching keys already satisfy the requested order.','A90 A70 B99 B80',i?'90 70 99 80':'90 70',i?'99, 90':'90, 70'],
        [i?8:5,'Inspect the winning plan, returned count, keys and documents examined. Check whether a separate sort was needed.','A90 A70 B99 B80',i?'4 in model':'2 in model',i?'99, 90':'90, 70']
      ];
    },
    compare:[['team then score','Supports team equality followed by a score ranking.'],['score first','Can supply a global ranking directly but has no leading team group. Additional indexes cost space and maintenance on writes.']],
    mistake:'A small result limit alone does not guarantee a cheap query. Look for work performed before that limit and compare plans with representative data.',
    interview:['What if scores tie?','For repeatable pagination add a deterministic tiebreaker such as _id to both the sort and a matching compound index.'],
    task:['Add B:100. Predict both rankings and propose an index for the global page.','The team A prefix has not changed.','A stays 90, 70. Global becomes 100, 99. Consider { score: -1, _id: 1 } with the corresponding sort and measure the write cost.'],
    source:'https://www.mongodb.com/docs/manual/core/indexes/index-types/index-compound/'
  },
  stock: {
    aim:'Trace two independent orders against a single item. Compare a conditional decrement with a stale check performed outside the write.',
    why:'A compact inventory subdocument keeps available and reserved together. This model begins with one unit and two requests for one unit each. It shows one possible order of operations. It assumes no retries or cancellations and does not connect to MongoDB.',
    code:`// Each buyer submits this update once in the guarded case
db.items.updateOne(
  { _id: "book", "stock.available": { $gte: 1 } },
  { $inc: { "stock.available": -1, "stock.reserved": 1 } }
)
// Unsafe comparison if both buyers read 1 before writing
db.items.updateOne(
  { _id: "book" },
  { $inc: { "stock.available": -1, "stock.reserved": 1 } }
)`,
    output:'Guarded writes match one document and then zero. The second buyer must handle the conflict. The unsafe comparison leaves available at −1.',
    options:['Conditional update','Check first, then unconditional updates','Start with two units'],
    lanes:['Available','Reserved','Result'],
    frames(i) {
      const unsafe=i===1, initial=i===2?2:1;
      let available=initial, reserved=0;
      const result=[[unsafe?6:2,'Both buyers want one unit. Each uses the same starting stock record.',String(initial),'0','Pending']];
      for (const buyer of ['A','B']) {
        const match=unsafe || available>=1;
        result.push([unsafe?8:3,unsafe?'The filter checks only the book ID.':'Check current availability inside the write filter.',String(available),String(reserved),buyer+(match?' matches':' blocked')]);
        if (match) {available--;reserved++;}
        result.push([match?(unsafe?9:4):3,match?'Apply both increments together on one document.':'No document matches. Do not confirm this reservation.',String(available),String(reserved),buyer+' matched '+Number(match)]);
      }
      return result;
    },
    compare:[['Embedded stock','A bounded set of counters changes together in one document.'],['Separate orders','When an order record and a stock change must commit together, evaluate a multi-document transaction or an explicit compensating workflow.']],
    mistake:'An acknowledged write can match zero records. Inspect matchedCount and distinguish a missing item from an exhausted item if the API needs that distinction.',
    interview:['Does this prevent duplicate reservations by a retrying buyer?','No. If two units exist, the same request can decrement twice. Add a unique operation identity and enforce deduplication with the stock change.'],
    task:['Allow a buyer to reserve q units.','Guard and update with the same quantity.','Validate q as a bounded positive integer, require available >= q and increment available by −q and reserved by q in the same update.'],
    source:'https://www.mongodb.com/docs/manual/core/write-operations-atomicity/'
  },
  jobs: studySequence({
    runtime:'node',
    aim:'Follow a receipt from an API handoff to a worker. Replay a lost acknowledgement and count distinct provider operations.',
    why:'If sending a receipt takes several seconds, checkout can return a job ID while a separate worker contacts the provider. A broker coordinates waiting jobs and delivery. Here an array models the queue and a Set models a provider that remembers operation keys. Neither survives a real process restart.',
    sections:[['Where can a duplicate appear?',
      'The worker can crash after the provider accepts the message but before the broker records completion. When a lease expires another worker may claim the job. Give both attempts the same operation key.',
      'In production, persist the job before promising acceptance. Use a provider with durable deduplication or reconcile ambiguous outcomes. A local Set cannot protect multiple processes.']],
    lanes:['Queue','Worker','Provider operations'],
    scenarios:[false,true].map(replay=>({
      name:replay?'Provider accepted · acknowledgement lost':'Normal completion',
      code:`const queue = ["receipt-42"]
const accepted = new Set()
let loseAck = ${replay}
console.log("202 accepted")
while (queue.length) {
  const key = queue.shift()
  if (!accepted.has(key)) {
    accepted.add(key)
    console.log("submit " + key)
  }
  if (loseAck) {
    loseAck = false
    queue.push(key)
    console.log("redeliver")
  } else console.log("complete")
}
console.log("operations " + accepted.size)`,
      output:'202 accepted\nsubmit receipt-42\n'+(replay?'redeliver\n':'')+'complete\noperations 1',
      steps:[
        ['Accept',4,'Return a tracking response after queueing the operation.','1 waiting','Idle','0'],
        ['Claim',6,'The worker receives the stable receipt key.','0 waiting','receipt-42','0'],
        ['Submit',8,'The provider records the first submission for this key.','0 waiting','Awaiting completion','1'],
        ...(replay?[
          ['Redeliver',13,'The model immediately requeues the unacknowledged job.','1 waiting','Interrupted','1'],
          ['Deduplicate',7,'A second claim uses the same key. Skip the repeated effect.','0 waiting','Replay','1']
        ]:[]),
        ['Acknowledge',15,'Record completion and remove the job from active work.','0 waiting','Complete','1']
      ]
    })),
    compare:[['Inline send','The request waits for the provider. Failure is visible immediately.'],['Queued send','The API can return sooner. Track pending and failed states after acceptance.']],
    mistake:'A new random key per attempt makes each retry appear to be a different operation. Derive the key from the business event, including the receipt version for a legitimate resend.',
    interview:['Would a queue alone guarantee exactly one email?','No. A broker cannot atomically acknowledge a job and deliver through an unrelated provider. Design for redelivery, deduplication and reconciliation.'],
    task:['Queue receipt-43 alongside receipt-42. Lose the first acknowledgement. How many provider operations remain?','Count distinct keys after the replay.','Start with both strings in the queue. The final count is two, because the repeated receipt-42 has already been accepted.'],
    source:'https://docs.bullmq.io/patterns/idempotent-jobs'
  }),
  retries: studySequence({
    runtime:'node',
    aim:'Change the response sequence. Predict the delay budget and identify the attempt that ends the job.',
    why:'This notification provider accepts a stable operation key. A temporary outage may clear. A malformed recipient needs correction. The worker uses a virtual clock and never sends a request. The zero-cost calls and exact delays make the arithmetic visible.',
    sections:[['Translating the policy to BullMQ',
      'With three total attempts and exponential backoff seeded at 100 ms, the first two failed attempts can add 100 and 200 ms. Actual scheduling can take longer. Distinguish permanent errors before retrying.',
      'Add a cap, random jitter and an overall deadline in a busy service. Honor provider retry guidance. Keep exhausted jobs available for diagnosis and controlled replay.']],
    lanes:['Attempt','Status','Simulated wait so far'],
    scenarios:[
      {name:'Recover on third attempt',codes:[503,503,200],end:'success'},
      {name:'Permanent input error',codes:[400],end:'invalid'},
      {name:'Exhaust the budget',codes:[503,503,503],end:'exhausted'}
    ].map(({name,codes,end})=>{
      const steps=[], output=[];
      let wait=0;
      codes.forEach((code,index)=>{
        const attempt=String(index+1);
        steps.push(['Try '+attempt,4,'Inspect the provider response for this attempt.',attempt,String(code),wait+' ms']);
        if (index===codes.length-1) {
          const [line,reason] = {
            success:[5,'The operation succeeded. Do not schedule another attempt.'],
            invalid:[6,'The same invalid input will fail again. Return it for correction.'],
            exhausted:[7,'The last allowed attempt failed. Keep the job for review.']
          }[end];
          steps.push(['Decide',line,reason,attempt,String(code),wait+' ms']);
        } else {
          const delay=index===0?100:200;
          wait+=delay;
          output.push('wait '+delay);
          steps.push(['Wait '+delay,10,'Advance the virtual clock before trying again.',attempt,'503',wait+' ms']);
        }
      });
      steps.push(['Report',12,'Log the outcome and delay separately from request duration.',String(codes.length),end,wait+' ms']);
      return {
        name,steps,output:[...output,end+' '+wait+'ms'].join('\n'),
        code:`const replies = ${JSON.stringify(codes)}
let elapsed = 0, result = ""
for (let attempt = 1; attempt <= 3; attempt++) {
  const status = replies[attempt - 1]
  if (status === 200) { result = "success"; break }
  if (status !== 503) { result = "invalid"; break }
  if (attempt === 3) { result = "exhausted"; break }
  const delay = 100 * 2 ** (attempt - 1)
  console.log("wait " + delay)
  elapsed += delay
}
console.log(result + " " + elapsed + "ms")`
      };
    }),
    compare:[['Fixed delay','Simple but many simultaneous failures can retry together.'],['Exponential delay with jitter','Spreads attempts and reduces pressure. Bound the total time the caller is willing to wait.']],
    mistake:'The fixture has just three possible statuses. Treating every production failure except 503 as a permanent input error would misclassify rate limits and network timeouts.',
    interview:['Why keep the same operation key on a timeout?','The provider may have committed before its response was lost. A stable key lets a supporting provider recognize a replay.'],
    task:['Make the first call fail and the second succeed. Double the base delay.','Use replies [503,200] and change 100 to 200.','The output is wait 200 followed by success 200ms. No third attempt runs.'],
    source:'https://docs.bullmq.io/guide/retrying-failing-jobs'
  }),
  cron: studySequence({
    runtime:'node',
    aim:'Compare three scheduled starts with the same seven-minute report. Decide what happens at the second tick.',
    why:'A report scheduled at */5 * * * * is due every five minutes in the configured time zone. If the previous export is still writing the same file, overlapping writers can race. This local schedule starts at 09:00 and models only the decisions at 09:00, 09:05 and 09:10.',
    sections:[['What a real scheduler adds','Kubernetes CronJob policies apply to Jobs of the same CronJob. Forbid skips a conflicting start. Missed schedules and deadlines can affect later catch-up. This tick model omits that reconciliation.','Use a stable key for each reporting period and specify the time zone explicitly. A second independent scheduler requires its own coordination.']],
    lanes:['Local time','Latest end','Decision'],
    scenarios:[true,false].map(forbid=>({
      name:forbid?'Forbid overlap':'Allow overlap',
      code:`const forbid = ${forbid}
let busyUntil = 0
for (const minute of [0, 5, 10]) {
  if (forbid && minute < busyUntil) {
    console.log(minute + " skip")
    continue
  }
  busyUntil = minute + 7
  console.log(minute + " start")
}`,
      output:'0 start\n5 '+(forbid?'skip':'start')+'\n10 start',
      steps:[
        ['First tick',8,'There is no previous run. Start the report.','09:00','09:07','Start'],
        ['Overlap',forbid?5:8,forbid?'The first report is active. Skip this tick.':'The second report starts while the first is active.','09:05',forbid?'09:07':'09:12',forbid?'Skip':'Start'],
        ['Third tick',8,forbid?'The first report finished three minutes ago.':'The last run is still active, but overlap is allowed.','09:10','09:17','Start']
      ]
    })),
    compare:[['Allow','Appropriate for independent windows if capacity permits.'],['Forbid','Prevents overlap for the same CronJob. A skipped period may need separate recovery.']],
    mistake:'Running the same in-process timer in every application replica can duplicate work. Use a coordinated scheduler or deduplicate by reporting window.',
    interview:['Is a cron expression a completion guarantee?','No. It expresses scheduled starts. Monitor completed windows and account for missed or repeated invocations.'],
    task:['Shorten the job to five minutes. What happens at minute 5?','The example considers a job finished at its exact end time.','The comparison 5 < 5 is false. Both policies start all three runs in this model.'],
    source:'https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/'
  }),
  shutdown: studySequence({
    aim:'Follow a termination signal from the listener to the last database user. Compare a clean drain and a blocked worker.',
    why:'During a rolling release an API and a background worker share a database pool. Closing that pool too early can interrupt both. This Linux service uses Node.js 22+ HTTP and a BullMQ worker. The process manager imposes a ten-second termination window.',
    notice:'Guided shutdown model · No signals, sockets or live processes are created.',
    sections:[['What owns the deadline?',
      'The signal handler marks the instance unready. Route handlers must honor the flag while the load balancer catches up. server.close stops new connections and waits for active HTTP work. Manage upgraded sockets separately.',
      'The TypeScript BullMQ worker stops claiming jobs on close and can wait indefinitely for active work. Give operations their own cancellation limits and leave time before the supervisor deadline. A forced stop can lead to a later replay.']],
    code:`// server, worker and pool are already running
let ready = true
process.once("SIGTERM", async () => {
  ready = false
  const httpDone = new Promise((resolve, reject) =>
    server.close(err => err ? reject(err) : resolve()))
  try {
    await Promise.all([httpDone, worker.close()])
    await pool.end()
  } catch (error) {
    console.error("Drain failed", error.message)
    process.exitCode = 1
  }
})`,
    lanes:['HTTP','Worker','Pool'],
    scenarios:[false,true].map(stuck=>({
      name:stuck?'Worker blocked past 10 s':'All work completes within 4 s',
      output:stuck?'Supervisor terminates the process before pool.end. Check the interrupted job for replay.':'HTTP drains at 2 s. Worker finishes at 4 s. Pool closes next.',
      steps:[
        ['Signal',4,'At 0 s the readiness endpoint begins reporting unavailable.','1 request','1 job','Open'],
        ['Stop intake',8,'Stop accepting connections and fetching new jobs. Wait for both owners.','Draining','Draining','Open'],
        ['HTTP done',8,'At 2 s the final HTTP response is complete. The job still needs the pool.','Closed','Active','Open'],
        [stuck?'Deadline':'Release',stuck?8:9,stuck?'The external deadline interrupts the unresolved wait at 10 s. Cleanup did not finish.':'At 4 s the worker has also closed. Release the pool and let Node exit once all handles close.','Closed',stuck?'Interrupted':'Closed',stuck?'No clean close':'Closed']
      ]
    })),
    compare:[['Immediate process exit','Can interrupt responses, log writes and acknowledgements.'],['Drain with a deadline','Allows ordinary work to finish and limits a deployment stall. Requires a replay plan.']],
    mistake:'Changing ready alone cannot stop traffic. Connect it to a readiness check and gate new application work. Include cleanup for failed shutdown paths in the service supervisor policy.',
    interview:['Why can shutdown hang after adding a signal listener?','The listener takes over normal signal handling on Linux. An active job or open socket can keep the event loop alive. Identify open handles and define a deadline.'],
    task:['A worker needs 12 seconds. The supervisor allows ten. Propose a change that preserves a two-second cleanup margin.','Budget time for the longest concurrent owner, then cleanup.','Allow at least 14 seconds plus scheduling margin, or split the job into shorter resumable units and stop at a checkpoint.'],
    source:'https://docs.bullmq.io/guide/workers/graceful-shutdown'
  }),
  bson: studySequence({
    aim:'Run the same ID through two driver filters. Inspect the query type before assuming the record was deleted.',
    why:'Route parameters arrive as text. A MongoDB collection can store _id as an ObjectId or a deliberately chosen string. Here the book has an ObjectId consisting of 12 bytes, displayed as 24 hexadecimal characters. The native driver uses the supplied BSON value.',
    notice:'MongoDB Node.js driver walkthrough · The examples assume an open books collection and the given fixture.',
    sections:[['A lookup at the HTTP boundary',
      'Check that a text parameter has exactly 24 hexadecimal digits before constructing an ObjectId. Keep a malformed identifier separate from a valid identifier that matched no document. Apply the same ownership filter as for any other lookup.']],
    lanes:['Input','BSON filter type','Lookup'],
    scenarios:[true,false].map(convert=>({
      name:convert?'Convert the route parameter':'Pass the string directly',
      code:`const id = "650000000000000000000007"
const key = ${convert?'new ObjectId(id)':'id'}
const book = await books.findOne({ _id: key })
return book?.title ?? "Missing"`,
      output:convert?'Orbit':'Missing',
      steps:[
        ['Read',1,'Read the route parameter as a string.','24 hex digits','Unset','Waiting'],
        ['Prepare',2,convert?'Construct the 12-byte identifier.':'Keep the text value unchanged.','24 hex digits',convert?'ObjectId':'String','Waiting'],
        ['Look up',3,'Compare against a document whose _id is stored as an ObjectId.','24 hex digits',convert?'ObjectId':'String',convert?'Match':'No match'],
        ['Return',4,'An absent result falls back to Missing.','24 hex digits',convert?'ObjectId':'String',convert?'Orbit':'Missing']
      ]
    })),
    compare:[['Native driver','Construct the intended BSON value explicitly.'],['Mongoose schema','A query on an ObjectId path can cast suitable strings at execution time.']],
    mistake:'Converting every ID to ObjectId breaks collections with string keys. Check the actual schema first.',
    interview:['Is a valid ObjectId proof that a record exists?','No. It only describes an identifier that can be represented in that format. You still need a scoped lookup.'],
    task:['Design a response for an invalid ID and a separate response for an absent book.','Validate syntax before the query.','Reject malformed text with 400. If a valid key has no visible record, return 404.'],
    source:'https://www.mongodb.com/docs/manual/reference/bson-types/'
  }),
  schema: studySequence({
    aim:'Check three writes to the same collection. Separate a type mismatch from a range error.',
    why:'Two services share inventory data. A form may send a string and an import may send a negative count. A collection rule protects the stored representation even when callers bypass a particular application model.',
    notice:'MongoDB driver model · Each scenario starts with a fresh test collection.',
    sections:[['Adding validation to an existing collection',
      'The example uses createCollection for a new fixture. For existing data, audit invalid documents first and plan a validator change with collMod. Adding a validator does not repair historical records.',
      'The required list enforces presence. The properties block checks a supplied value. Default strict validation with the error action rejects invalid ordinary inserts.']],
    lanes:['Input','Type check','Write'],
    scenarios:[
      ['Integer 4','4','Pass','Inserted'],
      ['Text "4"','"4"','Fail','Rejected'],
      ['Negative count','-1','Pass','Rejected']
    ].map(([name,value,type,result])=>({
      name,output: result==='Inserted'?'Inserted':'Rejected · document validation failure (121)',
      code:`await db.createCollection("inventory", {
  validator: { $jsonSchema: {
    bsonType: "object", required: ["available"],
    properties: {
      available: { bsonType: "int", minimum: 0 }
    }
  } }
})
await db.collection("inventory").insertOne({ available: ${value} })`,
      steps:[
        ['Require',3,'The available field is present in this example.',value,'Pending','Pending'],
        ['Check type',5,type==='Fail'?'Text fails the BSON int requirement.':'The driver encodes this small integer as an int.',value,type,'Pending'],
        ...(type==='Pass'?[['Check range',5,value==='-1'?'The count is below zero.':'The value meets the minimum.',value,type,value==='-1'?'Below minimum':'Valid']]:[]),
        ['Write',9,result==='Inserted'?'Store one new document.':'Return a validation error without inserting a document.',value,type,result]
      ]
    })),
    compare:[['Application rule','Can explain an error beside the field and normalize input before submission.'],['Collection validator','Applies a shared storage rule to writes from different clients.']],
    mistake:'Specifying minimum alone does not make the field required. Keep presence, type and range checks explicit.',
    interview:['Would validation alone ensure a reservation and its order commit together?','No. A validator inspects the proposed document. Group the two writes in a transaction if they must succeed together.'],
    task:['Allow zero stock but disallow stock over 500.','Minimum and maximum are inclusive here.','Keep minimum at zero and add maximum: 500. Check 0 and 500, then verify that 501 is rejected.'],
    source:'https://www.mongodb.com/docs/manual/core/schema-validation/specify-json-schema/'
  }),
  mongoose: studySequence({
    aim:'Follow a filter from a text field through casting and query execution. Distinguish invalid input from an empty result.',
    why:'A store receives a shelf number as text. The test catalog has one book, Orbit on shelf 7. A schema gives Mongoose a type for the shelf path. The model is compiled once on a connected database.',
    notice:'Mongoose 9 walkthrough · Each scenario uses a fresh model on an isolated test connection.',
    sections:[['Why call exec?',
      'A Mongoose query is a builder with a then method. Awaiting the query triggers execution. Calling exec returns a promise. If two callers need the same result, share that promise. Use a new query for a fresh read.',
      'The required option concerns document validation. It does not force every query to filter by that path. Validate the allowed query inputs at the HTTP boundary.']],
    lanes:['Filter','Execution','Result'],
    scenarios:[
      ['Numeric text','7','7','Orbit'],
      ['Uncastable value','west','Invalid','CastError'],
      ['No matching shelf','8','8','Missing']
    ].map(([name,raw,cast,output])=>({
      name,output,
      code:`const schema = new mongoose.Schema({
  title: String, shelf: { type: Number, required: true }
})
const Book = connection.model("Book", schema, "books")
const query = Book.findOne({ shelf: "${raw}" }).select("title")
const book = await query.exec()
return book?.title ?? "Missing"`,
      steps:[
        ['Compile',4,'Bind the schema to the books collection.','None','Model ready','Waiting'],
        ['Build',5,'Choose a filter and project the title. No read has executed yet.',JSON.stringify(raw),'Pending','Waiting'],
        ['Cast',6,cast==='Invalid'?'The string cannot be cast to a number. The query rejects before a database read.':'Cast the filter using the declared Number path.',cast,cast==='Invalid'?'Rejected':'Find one',cast==='Invalid'?'CastError':'Waiting'],
        ...(cast==='Invalid'?[]:[['Read',7,output==='Orbit'?'A matching document supplies the title.':'A valid query yields null. Use the fallback.',cast,'Complete',output]])
      ]
    })),
    compare:[['Cast failure','Reject invalid syntax or types before querying and handle cast failures.'],['Empty result','The database completed a valid query and found no matching document.']],
    mistake:'Awaiting the same query twice attempts to execute it again. Store const pending = query.exec() and await pending wherever that same read is needed.',
    interview:['Does a Mongoose model enforce its schema on native driver calls?','No. Those callers bypass the model. Use database validation for invariants that every writer must respect.'],
    task:['Return the shelf number with the title, and share the result between two consumers.','Change the projection and share the promise.','Use select("title shelf"), call exec once, and await that promise in both consumers.'],
    source:'https://mongoosejs.com/docs/queries.html'
  }),
  populate: studySequence({
    aim:'Follow a book reference to an author. Compare a successful lookup, a missing author and a related document filtered out by match.',
    why:'The books collection holds an author ObjectId. The Author model has a name and an active flag. The Book schema declares author with type Schema.Types.ObjectId and ref "Author". The fixture book Orbit references Mira, an inactive author.',
    notice:'Mongoose 9 walkthrough · The model shows one scalar reference. The missing-author scenario starts without Mira.',
    sections:[['Filtering children and parents',
      'The base query chooses the book first. Population then looks up related authors. The match condition filters the related results. If a report must omit books without active authors, design the parent query accordingly, for example with an aggregation and a post-lookup filter.']],
    lanes:['Parent','Author lookup','Displayed name'],
    scenarios:['Resolve author','Author removed','Match active authors only'].map((name,i)=>({
      name,output:i?'Orbit / Unavailable':'Orbit / Mira',
      code:`const book = await Book.findOne({ title: "Orbit" })
  .populate({
    path: "author", select: "name"${i===2?', match: { active: true }':''}
  }).exec()
if (!book) return "Missing book"
return book.title + " / " + (book.author?.name ?? "Unavailable")`,
      steps:[
        ['Find book',1,'Select the book by its own field.','Orbit','Stored ID','Pending'],
        ['Resolve',3,['The ID locates Mira.','The referenced author was removed.','Mira exists but does not satisfy active: true.'][i],'Orbit',i?'No match':'Mira','Pending'],
        ['Populate',4,'Replace the scalar reference in the returned result. The stored book remains unchanged.','Orbit',i?'null':'Author document','Pending'],
        ['Display',6,'Optional chaining handles the missing relationship safely.','Orbit',i?'null':'Author document',i?'Unavailable':'Mira']
      ]
    })),
    compare:[['Reference and populate','The author can change independently. Resolve the relationship when reading.'],['Embedded snapshot','Preserve historical attribution in the book. Decide how to propagate corrections.']],
    mistake:'Filtering the populated author does not remove the parent book. Test both a missing parent and a missing child.',
    interview:['Is populate the same as a MongoDB $lookup?','Populate resolves references through Mongoose queries. A $lookup runs in the database aggregation pipeline and can feed subsequent stages.'],
    task:['Hide the author name for inactive authors but keep the book.','Use a match on the populated path.','Add match: { active: true } to the population options. Keep the null fallback so Orbit remains visible.'],
    source:'https://mongoosejs.com/docs/populate.html'
  }),
  transaction: studySequence({
    aim:'Reserve the last book and record a new order. Trigger a duplicate order ID after the decrement and inspect both collections.',
    why:'A conditional stock update protects one document. It cannot also guarantee an order record exists. This example uses the MongoDB Node driver on a replica set, with one item and an orders collection. The order ID represents one business operation.',
    notice:'Transaction model · The browser shows staged and committed values. Each run begins from its own fixture.',
    sections:[['Session and failure boundaries',
      'Pass the same session to every operation that belongs to the transaction. Await the operations in sequence. The Node driver does not support running them in parallel inside a transaction.',
      'The convenient transaction API can retry a callback for certain transient errors. Keep email or payment calls outside that callback. A transactional outbox can record work to deliver later using a stable operation key.'],
      ['Choosing a boundary','A single-document change can often use a guarded update. Multi-document transactions require a replica set or sharded cluster. Keep them short and check business conditions such as a zero match explicitly.']],
    lanes:['Stock in transaction','Committed stock','Committed orders'],
    code:`return client.withSession(session =>
  session.withTransaction(async () => {
    const result = await items.updateOne(
      { _id: "book", available: { $gte: 1 } },
      { $inc: { available: -1 } }, { session })
    if (!result.matchedCount) throw Error("Sold out")
    await orders.insertOne(
      { _id: "order-7", item: "book" }, { session })
    return "Reserved"
  })
)`,
    scenarios:[
      {name:'Commit both writes',output:'Reserved · 0 available, 1 order',steps:[
        ['Begin',2,'The starting stock is one. The orders collection is empty.','1','1','0'],
        ['Reserve',5,'Stage the decrement in this session.','0','1','0'],
        ['Insert',8,'Stage order-7 in the same transaction. The commit has not happened yet.','0','1','0'],
        ['Commit',10,'After the callback succeeds, the driver commits both changes.','Closed','0','1']
      ]},
      {name:'Duplicate order ID',output:'Duplicate key (11000) · 1 available, 1 existing order',steps:[
        ['Begin',2,'In this fixture order-7 already exists.','1','1','1'],
        ['Reserve',5,'The stock predicate matches, so the decrement is staged.','0','1','1'],
        ['Conflict',8,'The unique _id rejects the second order-7. The error propagates.','Failed','1','1'],
        ['Abort',10,'The failed transaction leaves no committed decrement. The original order remains.','Closed','1','1']
      ]},
      {name:'No stock',output:'Sold out · 0 available, 0 orders',steps:[
        ['Begin',2,'This item starts with zero stock.','0','0','0'],
        ['Guard',4,'The available count fails the filter. No document is updated.','0','0','0'],
        ['Abort',6,'Throw on a zero match so no order can be inserted.','Closed','0','0']
      ]}
    ],
    compare:[['One guarded write','A single document can enforce its own availability condition.'],['Session transaction','Related changes to multiple documents commit or abort together. Account for retries and transaction overhead.']],
    mistake:'A write without the session can commit separately even inside the callback. Check every operation and test an error after the first write.',
    interview:['What if the same order ID is retried after an ambiguous response?','Look up the prior order within its ownership scope and verify that the operation matches. A duplicate key alone cannot prove the earlier request was equivalent.'],
    task:['Add a fulfilment record that must exist exactly when the new order commits.','Write an outbox entry in the transaction.','Before returning Reserved, await outbox.insertOne({ _id: "fulfil-order-7" }, { session }). Test a duplicate outbox key and check that neither stock nor orders changed.'],
    source:'https://www.mongodb.com/docs/drivers/node/current/fundamentals/transactions/'
  })
};
