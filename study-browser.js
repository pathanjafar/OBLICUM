// Browser and advanced JavaScript. Each variation has its own copyable code and expected output.
const browserExamples = {
  contexts: {
    aim:'Separate the running call stack from the chain used to look up a name.',
    why:'A support agent can call another team without handing over their notebook. Similarly, a function can call a helper without exposing its own locals. In a classic script the outer name is global. The isolated editor wraps the same snippet in a function, so its outer binding is local to that wrapper.',
    code:`const rate = 2;
function price(n) { return n * rate; }
function quote() {
  const rate = 5;
  return price(3);
}
console.log(quote());`,
    output:'6',
    options:['Outer rate is 2','Outer rate is 4'],
    variant() {return [this.code.replace('rate = 2','rate = 4'),'12'];},
    lanes:['Active context','Stack, oldest first','Name lookup','Console'],
    frames(mode) {
      const rate=mode?4:2;
      return [
        [1,'Script setup creates declarations. This statement initializes the outer primitive.','global','global','rate = '+rate,''],
        [7,'Evaluate the argument before calling console.log.','quote','global → quote','local rate uninitialized',''],
        [4,'Initialize the binding in the quote function context.','quote','global → quote','local rate = 5',''],
        [5,'Calling price creates another context with a fresh parameter binding.','price','global → quote → price','n = 3',''],
        [2,'Look outside price at its definition site. The quote local is outside this lexical chain.','price','global → quote → price','3 × '+rate,''],
        [7,'Both functions return. Their frames leave the stack in reverse order.','global','global','rate = '+rate,String(rate*3)]
      ];
    },
    compare:[['Stack','Dynamic chain of active calls'],['Lexical environment','Bindings visible at the function’s definition site']],
    mistake:'Expecting a caller’s local discount to override the module rate silently changes totals. Pass the rate explicitly or construct a pricing function with a closure. Inspect scopes at the multiplication line.',
    interview:['Does removing a frame necessarily destroy its locals?','A closure may still reach its environment after the call returns. Stack lifetime and object reachability answer different questions.'],
    task:['Make the quote use the local rate while leaving the outer value unchanged.','Add a second parameter.','Use function price(n, rate) { return n * rate } and call price(3, rate) from quote. The result becomes 15.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model'
  },
  copy: {
    aim:'Predict which cart changes when a draft edits a nested quantity.',
    why:'An object reference is like an address. Copying an address still points at the same location. A spread creates a fresh outer record, while a structured clone can create new nested records too.',
    code:`const item = { qty: 1 };
const cart = { first: item, again: item };
const draft = { ...cart };
draft.first.qty++;
console.log(cart.first.qty, draft.again.qty);`,
    output:'2 2',
    options:['Spread only','structuredClone','Copy only the edited path'],
    variant(mode) {
      return [this.code.replace('{ ...cart }',mode===1?'structuredClone(cart)':'{ ...cart, first: { ...item } }'),mode===1?'1 2':'1 1'];
    },
    lanes:['Original fields','Draft fields','Quantities','Console'],
    frames(mode) {
      const refs=['A, A','B, B','B, A'][mode];
      return [
        [1,'Allocate one object labeled A.','', '', 'A = 1',''],
        [2,'Both cart fields hold references to A.','A, A','','A = 1',''],
        [3,'Trace each field separately. B represents a new item.','A, A',refs,mode?'A = 1 · B = 1':'A = 1',''],
        [4,'Only the object behind draft.first is mutated.','A, A',refs,mode?'A = 1 · B = 2':'A = 2',''],
        [5,'Read the original first field and the second draft field.','A, A',refs,mode?'A = 1 · B = 2':'A = 2',['2 2','1 2','1 1'][mode]]
      ];
    },
    compare:[['Spread','Cheap outer copy. Descendants retain identity'],['structuredClone','Copies supported graphs, including cycles. Functions cannot be cloned'],['Path copy','Shares untouched branches but can break intentional aliases']],
    mistake:'JSON round trips can lose dates, undefined values and aliases or fail on cycles. Choose a copy policy based on required identity and supported types. Check reference equality as well as printed values.',
    interview:['Why avoid deep cloning a large state tree on every keystroke?','Copying the entire graph allocates extra objects and changes identities of untouched branches. Selective copying can preserve useful reference equality.'],
    task:['Check whether the two draft references remain identical in each mode.','Use strict equality on the fields.','Log draft.first === draft.again. Spread and structuredClone print true. Copying only first prints false.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone'
  },
  weak: {
    aim:'Attach row metadata without turning an identity lookup into permanent ownership.',
    why:'A table may annotate many temporary objects. A WeakMap can hold per-object labels and a WeakSet can track which rows were measured. Neither collection alone keeps object keys alive. Two equal-looking rows can still have separate identities.',
    code:`const labels = new WeakMap();
const measured = new WeakSet();
let row = { id: 7 };
labels.set(row, "ready");
measured.add(row);
const target = row;
console.log(labels.get(target), measured.has(target));
row = null;`,
    output:'ready true',
    options:['Keep a reference to the row','Look up another row with id 7'],
    variant() {return [this.code.replace('target = row','target = { id: 7 }'),'undefined false'];},
    lanes:['Strong references','Metadata','Membership','Console'],
    frames(mode) {
      const value=mode?'undefined false':'ready true';
      return [
        [3,'Create object A and store a strong reference in row.','row → A','','',''],
        [4,'Attach a value to the identity of A.','row → A','A → ready','',''],
        [5,'Record membership separately.','row → A','A → ready','A',''],
        [6,mode?'Create distinct object B with the same fields.':'Copy the reference to A.',mode?'row → A, target → B':'row and target → A','A → ready','A',''],
        [7,'Look up target by identity.','target → '+(mode?'B':'A'),'A → ready','A',value],
        [8,mode?'A can now be collected. No collection time can be predicted.':'The target binding still reaches A.',mode?'target → B':'target → A',mode?'eligible for release':'reachable',mode?'weak only':'A',value]
      ];
    },
    compare:[['WeakSet','Membership without enumeration'],['WeakMap','Metadata for an identity'],['Map','Strong keys and iterable entries. Provide a deletion policy']],
    mistake:'A separate array of every observed row keeps strong references even with a WeakMap. Review retainers in a heap snapshot and release listeners and caches independently.',
    interview:['Can you use a WeakMap as a bounded LRU cache?','It has no iteration or size API. Use a Map with explicit eviction for a predictable capacity.'],
    task:['Replace the lookup target with another object carrying the same id. What stays accessible?', 'Compare target === row before nulling row.', 'The new identity has no metadata. A Map keyed by row.id can give logical identity across reloads, but needs explicit eviction.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap'
  },
  memo: {
    aim:'Trace cache hits when two customers request the same amount in different currencies.',
    why:'Reusing a quote avoids repeated calculations. The cache key is a claim that two requests are interchangeable. This tiny example returns a display label and counts computations. Real pricing may also depend on region and rule version.',
    code:`const cache = new Map();
let work = 0;
function label(n, currency) {
  const key = JSON.stringify([n, currency]);
  if (cache.has(key)) return cache.get(key);
  work++;
  cache.set(key, currency + " " + n);
  return cache.get(key);
}
console.log(label(5,"USD"), label(5,"EUR"), label(5,"USD"), work);`,
    output:'USD 5 EUR 5 USD 5 2',
    options:['Include both inputs','Use only the amount'],
    variant() {return [this.code.replace('JSON.stringify([n, currency])','n'),'USD 5 USD 5 USD 5 1'];},
    lanes:['Request','Key','Cache decision','Computations'],
    frames(broken) {
      const frames=[[1,'Begin with an empty Map.','','','empty','0']];
      const cache=new Map();
      for(const c of ['USD','EUR','USD']){
        const key=broken?'5':JSON.stringify([5,c]), hit=cache.has(key);
        frames.push([4,'Build a key for this call.',c,key,'lookup',String(cache.size)]);
        if(!hit)cache.set(key,c+' 5');
        frames.push([hit?5:7,broken&&c==='EUR'?'A false hit returns a USD label for EUR.':hit?'Reuse the previous label.':'Calculate and store the new label.',c,key,(hit?'hit → ':'miss → ')+cache.get(key),String(cache.size)]);
      }
      return frames;
    },
    compare:[['Memoization','Trades memory for repeated pure work'],['Recompute','Avoids invalidation and storage for cheap one-off calculations']],
    mistake:'Checking if (cache.get(key)) misses valid zeros. Use has. Bound long-lived caches and invalidate when rules change. Serializing arbitrary objects is not a universal key strategy.',
    interview:['Can a high hit rate hide a bug?','Yes. Omitting relevant inputs can inflate hits while returning stale or incorrect answers. Test output equivalence against the uncached calculation.'],
    task:['Add a fourth request for EUR 5. Predict work for the correct key.', 'Count distinct input pairs.', 'There are still only two keys, so the fourth call returns EUR 5 without increasing work beyond 2.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map'
  },
  compose: {
    aim:'Build a reusable adjustment and predict the effect of changing pipeline order.',
    why:'A configurable pipeline lets a reporting tool select a fixed service charge and a multiplier once. A curried function captures configuration. Composition passes the current result to the next function. Use integers here to keep rounding outside the example.',
    code:`const add = fee => n => n + fee;
const twice = n => n * 2;
const compose = (f, g) => x => f(g(x));
const charge = add(3);
const adjust = compose(twice, charge);
console.log(adjust(5));`,
    output:'16',
    options:['Add 3 before doubling','Double before adding 3'],
    variant() {return [this.code.replace('twice, charge','charge, twice'),'13'];},
    lanes:['Captured fee','Inner function','Outer function','Result'],
    frames(mode) {
      const a=mode?'twice':'charge', b=mode?'charge':'twice';
      return [
        [4,'add returns another function with fee bound to 3.','3','','',''],
        [5,'Composition creates a function. No input has been processed yet.','3',a,b,''],
        [3,'On calling adjust, evaluate g(5) first.','3',a,b,mode?'10':'8'],
        [6,'Pass the intermediate result to f.','3',a,b,mode?'13':'16']
      ];
    },
    compare:[['Currying','Change the way arguments are supplied'],['Composition','Connect output to input'],['Partial application','Fix some arguments up front']],
    mistake:'Reordering operations can change a total. Test intermediate values with an input for which the two orders differ. Name the business steps explicitly.',
    interview:['Is every closure a curried function?','No. Closures remember surrounding bindings. Currying describes how a multi-argument function is represented as a sequence of unary calls.'],
    task:['Create add(0) and compare the two orders.', 'Adding zero leaves any number unchanged.', 'Both print 10. This test alone would miss the ordering bug that the fee of 3 revealed.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures'
  },
  cancel: {
    aim:'Handle superseded searches without hiding unrelated failures.',
    why:'A rapid second query can make a previous result obsolete. Pass the signal to fetch(url, { signal }) and check response.ok before using the body. This offline example uses a cancellable timer in place of a network. Its rejection travels through the same catch boundary.',
    code:`const controller = new AbortController();
const { signal } = controller;
const search = new Promise((resolve, reject) => {
  const timer = setTimeout(() => resolve("result"), 30);
  signal.addEventListener("abort", () => {
    clearTimeout(timer);
    reject(signal.reason);
  }, { once: true });
});
controller.abort();
try { console.log(await search); }
catch (e) { console.log(e.name); }`,
    output:'AbortError',
    options:['Cancel before completion','Let the response finish'],
    variant() {return [this.code.replace('controller.abort();','// allow completion'),'result'];},
    lanes:['Signal','Timer','Promise','Console'],
    frames(mode) {
      return [
        [1,'Create a fresh signal before starting the operation.','active','','',''],
        [4,'Start the simulated request.','active','scheduled','pending',''],
        [5,'Register the cancellation handler.','active','scheduled','pending',''],
        ...mode?[[11,'The timer resolves the promise. Await resumes with its value.','active','finished','fulfilled','result']]:
          [[10,'Signal listeners run during abort.','aborted','scheduled','pending',''],
           [6,'Prevent the timer from resolving later.','aborted','cleared','pending',''],
           [7,'Reject with the default cancellation reason.','aborted','cleared','rejected',''],
           [12,'The catch observes the rejection.','aborted','cleared','handled','AbortError']]
      ];
    },
    compare:[['Abort signal','Ask cooperating work to stop'],['Request generation ID','Ignore obsolete results even if work cannot stop']],
    mistake:'Reusing an aborted signal causes immediate failures. Create a controller per operation. A general helper should check signal.throwIfAborted() before starting and remove listeners on normal completion. Log unexpected errors separately.',
    interview:['How can an old result still win after abort?', 'If the operation already completed or further processing ignores the signal, an older continuation may update the screen. Check a request ID before committing state.'],
    task:['Handle a user cancellation differently from a parsing failure.', 'Classify the specific rejection reason.', 'For this operation, compare the error with signal.reason when signal.aborted is true. Ignore the expected cancellation and rethrow other failures.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal'
  },
  worker: {
    aim:'Observe who owns binary input after a message crosses a worker boundary.',
    why:'An image pipeline can offload byte processing to a dedicated worker. Workers cannot update the page DOM directly. They send results back as messages. This example creates a short-lived worker for clarity. Repeated jobs can share a bounded pool.',
    code:`const source = "onmessage = e => postMessage(e.data[0] * 2)";
const url = URL.createObjectURL(new Blob([source], {type:"text/javascript"}));
const worker = new Worker(url);
const bytes = new Uint8Array([7]);
try {
  const reply = new Promise((resolve, reject) => {
    worker.onmessage = e => resolve(e.data);
    worker.onerror = () => reject(Error("Worker failed"));
  });
  worker.postMessage(bytes, [bytes.buffer]);
  console.log(bytes.byteLength, await reply);
} finally {
  worker.terminate();
  URL.revokeObjectURL(url);
}`,
    output:'0 14',
    options:['Transfer the buffer','Copy the bytes'],
    variant() {return [this.code.replace('bytes, [bytes.buffer]','bytes'),'1 14'];},
    lanes:['Sender','Message','Worker','Console'],
    frames(mode) {
      const left=mode?'1 byte':'detached';
      return [
        [3,'Start the dedicated worker from the local script.','ready','','starting',''],
        [4,'Create a one-byte typed array.','1 byte','','ready',''],
        [10,mode?'Structured cloning copies the data.':'The transfer list moves ownership of the buffer.',left,'[7]','receives bytes',''],
        [1,'The worker doubles the first byte and posts a number.',left,'14','computed',''],
        [11,'The sender resumes when the reply arrives.',left,'delivered','idle',mode?'1 14':'0 14'],
        [13,'Terminate the worker and release its temporary URL.',left,'','closed',mode?'1 14':'0 14']
      ];
    },
    compare:[['Structured clone','Sender retains usable bytes. Copying costs time and memory'],['Transfer','Sender loses access. Useful for large disposable input']],
    mistake:'Transferring a buffer detaches every view of that buffer in the sender. Check shared views and transfer only storage whose ownership you can give up. Clean up workers on errors too.',
    interview:['Will a worker always reduce total latency?','Startup, message overhead and serialization can dominate small jobs. Measure input responsiveness separately from completion time.'],
    task:['Change the input byte to 9. Compare the console in both modes.', 'Only ownership affects the first number.', 'Transfer prints 0 18. Copy prints 1 18. The computation sees the same original bytes in both runs.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers'
  },
  callbacks: {
    aim:'Turn a callback boundary into a promise and keep dependent operations in order.',
    why:'Suppose one callback reads a lesson ID and another loads its title. Repeating success and failure branches inside each callback makes it easy to skip a path. Wrapping the callback once lets callers compose operations and handle failure centrally.',
    code:`function read(key, done) {
  const data = { latest: "id7", id7: "CSS" };
  queueMicrotask(() => Object.hasOwn(data, key)
    ? done(null, data[key]) : done(Error("missing")));
}
function get(key) {
  return new Promise((resolve, reject) => {
    read(key, (err, value) => err ? reject(err) : resolve(value));
  });
}
try { console.log(await get(await get("latest"))); }
catch (err) { console.log(err.message); }`,
    output:'CSS',
    options:['Read the latest lesson','Request a missing key'],
    variant() {return [this.code.replace('get("latest")','get("old")'),'missing'];},
    lanes:['Lookup','Callback','Caller','Console'],
    frames(mode) {
      return [
        [11,'Start the inner lookup first.',mode?'old':'latest','queued','awaiting ID',''],
        [4,'The callback supplies an error or a value.',mode?'old':'latest',mode?'Error':'id7','awaiting ID',''],
        [8,'The adapter settles the promise once.','first lookup',mode?'reject':'resolve','resume later',''],
        ...mode?[[12,'Rejection skips the dependent lookup.','stopped','handled','catch','missing']]:
          [[11,'Start the title lookup with the resolved ID.','id7','queued','awaiting title',''],
           [11,'The second lookup succeeds.','id7','resolve CSS','log','CSS']]
      ];
    },
    compare:[['Nested callbacks','Control passes into each callback and failures need explicit routing'],['Promise composition','Return each dependent operation and handle rejection at the boundary']],
    mistake:'Throwing from a later callback can bypass the surrounding synchronous try block. Reject the adapter promise on error. Handle multiple-event APIs with listeners instead of a one-shot promise.',
    interview:['Can these two reads use Promise.all?', 'The title key depends on the first result. Independent lookups can run concurrently, but this pair has a data dependency.'],
    task:['Rewrite the nested await using named intermediate values.', 'Separate the ID and title.', 'Use const id = await get("latest") followed by const title = await get(id). Keep both calls inside the same try block.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises'
  },
  events: {
    dom:true,
    aim:'Predict listener order when a learner clicks a course button.',
    why:'A list can attach one handler to its container. A click travels down to its target, then normally bubbles up to the container. The event target identifies the origin. The current target identifies the node running the listener.',
    code:`const list = document.createElement("div");
const button = document.createElement("button");
list.append(button);
list.addEventListener("pick", () => console.log("capture"), true);
button.addEventListener("pick", () => console.log("target"));
list.addEventListener("pick", () => console.log("bubble"));
button.dispatchEvent(new Event("pick", { bubbles: true }));`,
    output:'capture → target → bubble',
    options:['Capture and bubble','Non-bubbling event'],
    variant() {return [this.code.replace('bubbles: true','bubbles: false'),'capture → target'];},
    lanes:['Phase','Target','Current target','Console'],
    frames(mode) {
      return [
        [7,'Dispatch from the button inside the list.','dispatch','button','',''],
        [4,'The ancestor capture listener runs on the way down.','capture','button','list','capture'],
        [5,'The target listener handles the event.','target','button','button','capture · target'],
        [mode?7:6,mode?'The event ends without an ancestor bubble phase.':'The ancestor bubble listener can delegate by inspecting the target.',mode?'end':'bubble','button',mode?'':'list',mode?'capture · target':'capture · target · bubble']
      ];
    },
    compare:[['Capture','Observe before the event reaches the target'],['Bubble','Delegate many child actions to a stable container']],
    mistake:'An icon nested inside the button can become the target. Resolve the nearest matching button with closest and confirm the container owns it. Use native buttons so keyboard activation also works.',
    interview:['Does preventDefault suppress propagation?', 'No. It requests cancellation of a cancelable default action. stopPropagation stops further travel along the path.'],
    task:['Move stopPropagation into the target listener. Which messages remain?', 'The capture listener ran earlier.', 'Log target, then call event.stopPropagation(). The output is capture and target even for the bubbling event.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener'
  },
  observers: {
    dom:true,
    aim:'Choose an observer by the signal a lesson card actually needs.',
    why:'A course card may load a preview near the viewport, respond to a narrow sidebar or announce newly inserted items. These are three distinct changes. This trace isolates one signal at a time after any initial notifications. Actual browsers can batch notifications.',
    code:`const card = document.querySelector("article");
const observer = new IntersectionObserver(entries => {
  for (const e of entries) console.log(e.isIntersecting);
});
observer.observe(card);
// On teardown call observer.disconnect()`,
    output:'For a mounted card, the initial notification reports its intersection. Moving from fully outside to inside the viewport can change false to true.',
    options:['Enter the viewport','Insert a child','Resize the card'],
    variant(mode) {
      if (mode===1) return [this.code.replace('IntersectionObserver','MutationObserver').replace('e.isIntersecting','e.addedNodes.length').replace('observe(card)','observe(card, { childList: true })'),'Appending one child produces a record with addedNodes.length equal to 1.'];
      return [this.code.replace('IntersectionObserver','ResizeObserver').replace('e.isIntersecting','e.contentRect.width'),'A content width of 320 CSS pixels produces 320.'];
    },
    lanes:['Trigger','Observer','Record','Reported value'],
    frames(mode) {
      const label=['Intersection','Mutation','Resize'][mode], event=['scroll card into view','append one child','width becomes 320'][mode];
      return [
        [1,'Select the existing card.','article',label,'',''],
        [5,'Subscribe the observer to this specific element.','observe',label,'waiting',''],
        [2,'The browser delivers relevant records in a callback.',event,label,['intersection entry','childList','content rectangle'][mode],''],
        [3,'Read the field corresponding to the chosen API.',event,label,['isIntersecting','addedNodes.length','contentRect.width'][mode],['true','1','320'][mode]]
      ];
    },
    compare:[['IntersectionObserver','Crossing configured intersection thresholds'],['MutationObserver','Requested DOM changes such as added children'],['ResizeObserver','Changes in the observed box']],
    mistake:'Continuously resizing the same element inside its resize callback can create feedback loops. Avoid redundant writes and disconnect obsolete observers when removing the view.',
    interview:['Does intersecting mean a learner actually read a lesson?', 'No. Geometric intersection alone cannot establish attention, comprehension or even an unobstructed view.'],
    task:['Stop observing a preview after its first successful load.', 'Remove just one target if other cards still need updates.', 'Call observer.unobserve(entry.target) after that card loads. Use disconnect when disposing the entire list.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API'
  },
  bom: {
    dom:true,
    aim:'Separate a browser history change from a document update.',
    why:'A course finder stores its filter in the address so someone can return to it. pushState creates an entry without loading a new document. The app must still update the visible list. This model starts on a fictional same-origin page at /courses.',
    code:`const url = new URL(location.href);
url.searchParams.set("topic", "css");
history.pushState({ topic: "css" }, "", url);
console.log(location.search);
window.addEventListener("popstate", () => {
  console.log(location.search || "all");
});`,
    output:'Starting at /courses, the first log is ?topic=css. Navigating back to the previous entry later logs all.',
    options:['Push a filter then go Back','Replace the current entry'],
    variant() {return [this.code.replace('history.pushState','history.replaceState'),'The first log is ?topic=css. The previous unfiltered entry has been replaced.'];},
    lanes:['Operation','History entries','Location','Console'],
    frames(mode) {
      const stack=mode?'CSS':'all → CSS';
      return [
        [1,'Read the current browser address into a separate URL object.','read','all','/courses',''],
        [2,'Changing the URL object alone leaves the address bar alone.','edit URL','all','/courses',''],
        [3,'Update the active history entry. Neither operation emits popstate directly.',mode?'replace':'push',stack,'?topic=css',''],
        [4,'Read the new query. Render matching results separately.','log',stack,'?topic=css','?topic=css'],
        ...mode?[]:[[6,'Going Back restores the previous location and fires popstate here.','Back',stack,'/courses','all']]
      ];
    },
    compare:[['pushState','Create a meaningful step that Back can revisit'],['replaceState','Update the current step without growing history']],
    mistake:'Pushing a history entry for every typed character makes Back tedious. Replace transient input and push committed filters. Restore both UI and focus on navigation.',
    interview:['Is the History API part of the DOM tree?', 'No. History manages navigation entries for a browsing context. DOM nodes describe document structure. A router coordinates both.'],
    task:['Preserve an existing page query when changing topic.', 'Start from the current URL.', 'If the initial query is ?page=2, setting topic to css on that URL yields ?page=2&topic=css. Constructing a fresh query would discard page.'],
    source:'https://developer.mozilla.org/en-US/docs/Web/API/History_API'
  }
};
