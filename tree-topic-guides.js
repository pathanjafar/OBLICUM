// Keyed by stable tree IDs. Omitted code uses the existing topic snippet.
// Each diagram starts with a layout name followed by the labels in reading order.
const treeTopicGuides = {

  // Internet and Web Fundamentals
  "1-how-the-internet-works": {
    diagram: ["flow","Timetable URL","DNS lookup","Server IP","TLS setup","HTTP request","Timetable"],
    format: "Shell",
    scene: "A commuter opens a timetable. The browser resolves the host before requesting departures over an encrypted connection.",
    code: "curl -w 'DNS %{time_namelookup} First byte %{time_starttransfer}' https://example.org/",
    prompt: "What happens before the timetable is visible?",
    walkthrough: "DNS finds an address, the client connects and negotiates TLS, then HTTP transfers the document. The browser still has parsing and rendering work after the first byte.",
    question: "Why might a second visit be faster?",
    answer: "Cached DNS records, reusable connections and cached assets each remove work. Measure the stages separately."
  },
  "1-client-server-architecture": {
    diagram: ["merge","Cashier A","Cashier B","Atomic seat update","One ticket issued"],
    format: "SQL",
    scene: "Two cashiers sell the last ticket. Both screens show availability until one reservation commits.",
    code: "UPDATE seats SET free=false\nWHERE id=9 AND free=true RETURNING id;",
    prompt: "How can two terminals safely share one seat?",
    walkthrough: "The update combines the availability check and change. Only the successful caller receives an identifier, so only that caller should print a ticket.",
    question: "Where should the decision live?",
    answer: "An atomic database update lets only one request claim the seat. An empty result tells the other client to refresh."
  },
  "1-http-and-https": {
    diagram: ["flow","Browser","Check certificate","TLS channel","Session data"],
    format: "Shell",
    scene: "A traveler signs into a hotel portal on shared Wi-Fi. The browser verifies server identity before transmitting session data.",
    code: "curl -I https://example.org/",
    prompt: "What does the certificate establish?",
    walkthrough: "The client checks the hostname and trust chain during the handshake. The resulting encrypted channel also detects modification of traffic.",
    question: "Can HTTPS prevent an incorrect charge?",
    answer: "TLS authenticates the endpoint and protects data in transit. The application must validate amounts and authorize transactions."
  },
  "1-http-methods-and-status-codes": {
    diagram: ["exchange","Calendar","API","DELETE /events/7","204 · Empty body"],
    format: "JavaScript",
    scene: "A calendar deletes an appointment and receives an empty success response. Decoding JSON would fail.",
    code: "const r = await fetch('/events/7',{method:'DELETE'})\nif (r.status === 204) closeDialog()",
    prompt: "Why is there no response to parse?",
    walkthrough: "A 204 response signals success without a body. The client can close the dialog using the status alone.",
    question: "Must repeated deletes return identical statuses?",
    answer: "Idempotence concerns the intended effect. Both 204 and a later 404 can leave the same event absent."
  },
  "1-http-headers": {
    diagram: ["exchange","Client","Glossary","Accept JSON","Content-Type JSON"],
    format: "HTTP",
    scene: "A translation client asks for JSON and checks the returned media type before parsing a dictionary.",
    code: "// Request\nAccept: application/json\n\n// Response\nContent-Type: application/json",
    prompt: "Who sends each header?",
    walkthrough: "Accept advertises formats the client understands. Content-Type tells the receiver how to interpret the actual message body.",
    question: "How should a shared cache handle multiple formats?",
    answer: "Use Vary on Accept when the representation depends on that header. Otherwise an HTML variant could reach a JSON client."
  },
  "1-dns-and-domain-names": {
    diagram: ["exchange","Resolver","DNS server","example.org · A record","IPv4 address + TTL"],
    format: "Shell",
    scene: "A store moves hosting. Some customers reach the old server until their resolver's cached address expires.",
    code: "dig example.org A +noall +answer",
    prompt: "What does an A record return?",
    walkthrough: "It maps a host name to an IPv4 address. Resolvers can reuse that answer for the remaining TTL.",
    question: "When should you lower the TTL?",
    answer: "Do it before migration and wait out the previous TTL. Existing cached answers retain their original expiry."
  },
  "1-ip-addresses-and-ports": {
    diagram: ["split","127.0.0.1","Port 3000","Port 8080","Web interface","API service"],
    format: "JavaScript",
    scene: "A local interface and API listen on different ports of the same loopback address.",
    code: "const ui = new URL('http://127.0.0.1:3000')\nconst api = new URL('http://127.0.0.1:8080')\nconsole.log(ui.origin === api.origin) // false",
    prompt: "Can both services listen simultaneously?",
    walkthrough: "The OS distinguishes endpoints by address, transport and port. A browser targets the appropriate local service by its port number.",
    question: "Why can CORS still apply?",
    answer: "The origin includes scheme, host and port. Different ports mean distinct origins even with one IP."
  },
  "1-tcp-ip-and-udp": {
    diagram: ["compare","Game position","UDP datagram","Purchase history","TCP stream"],
    format: "Node.js",
    scene: "A live game can skip old position updates. Purchases need ordered and reliable delivery.",
    code: "const net = require('node:net')\nconst udp = require('node:dgram').createSocket('udp4')\nconst stream = new net.Socket()",
    prompt: "Which transport suits each action?",
    walkthrough: "UDP allows late or lost updates to be ignored. TCP retransmits missing bytes and delivers an ordered stream suited to reliable exchanges.",
    question: "Does TCP preserve message boundaries?",
    answer: "TCP orders bytes. A read may contain partial or multiple application messages, so define framing."
  },
  "1-browser-architecture": {
    diagram: ["split","Browser process","Main thread","Network service","Sheet recalculation","Download continues"],
    format: "JavaScript",
    scene: "A spreadsheet freezes during calculations while downloads continue in another process.",
    code: "new PerformanceObserver(list => console.table(list.getEntries()))\n  .observe({type:'longtask', buffered:true})",
    prompt: "What would the observer reveal?",
    walkthrough: "Long tasks mark extended periods when the main thread cannot handle new input. Correlate their timestamps with the spreadsheet calculation.",
    question: "How would you restore responsiveness?",
    answer: "Move CPU work into a worker or divide it into tasks that allow input and painting between calculations."
  },
  "1-browser-rendering-process": {
    diagram: ["flow","HTML + CSS","DOM + styles","Layout","Paint","Composite","Display"],
    format: "JavaScript",
    scene: "A dashboard moves a marker each frame without shifting nearby elements.",
    code: "requestAnimationFrame(() => {\n  marker.style.transform = 'translateX(80px)'\n})",
    prompt: "Why schedule the transform in a frame callback?",
    walkthrough: "It aligns visual updates with painting. Transforms preserve layout geometry and may let the compositor move an existing layer.",
    question: "Why can measuring after style changes be slow?",
    answer: "The browser may need synchronous layout. Group measurements before writes and inspect a performance trace."
  },
  "1-cookies-sessions-and-browser-storage": {
    diagram: ["split","Storefront","Theme setting","Session cookie","Local storage","Server session"],
    format: "JavaScript",
    scene: "A shop remembers the theme locally while a server-issued cookie identifies the session.",
    code: "localStorage.setItem('theme','dark')\n// Server response\n// Set-Cookie: sid=<opaque>; Secure; HttpOnly; SameSite=Lax; Path=/",
    prompt: "Which value accompanies a request automatically?",
    walkthrough: "The browser attaches matching cookies under their scope and site rules. The application must read local storage explicitly.",
    question: "What does HttpOnly protect?",
    answer: "Scripts cannot read the cookie directly. The browser may still attach it to requests, so protect state-changing actions independently."
  },
  "1-cors": {
    diagram: ["decision","Browser checks CORS","Origin permitted?","Read glossary","Block script access"],
    format: "HTTP",
    scene: "An education site reads a public glossary from an API on another origin. The response explicitly permits the site.",
    prompt: "Which site can read this response?",
    walkthrough: "The named HTTPS origin matches exactly. A different scheme, host or port would require its own permitted response.",
    question: "Can CORS replace authentication?",
    answer: "Non-browser clients can call endpoints directly. The API must enforce identity and permissions independently."
  },
  "1-cdn": {
    diagram: ["decision","Logo request","Edge cache hit?","Serve local copy","Fetch from origin"],
    format: "HTTP",
    scene: "A news site serves a versioned logo from edge caches close to readers.",
    code: "Cache-Control: public, max-age=31536000, immutable",
    prompt: "What happens at a cold edge?",
    walkthrough: "The first request may reach the origin. A cacheable response then serves subsequent requests with the same cache key nearby.",
    question: "How do you replace an immutable asset?",
    answer: "Publish a new content-hashed URL and change the referencing HTML. Keep older assets for cached pages."
  },
  "1-web-hosting": {
    diagram: ["flow","Project files","Build dist","Web host","Browser URL"],
    format: "Shell",
    scene: "A portfolio deploys static files. Opening a project directly should resolve to a file or the intended app entry.",
    code: "python -m http.server 8080 --directory dist",
    prompt: "What does the directory option control?",
    walkthrough: "It makes dist the document root. A request for a nested file resolves relative to that directory.",
    question: "Why might refresh fail while navigation works?",
    answer: "The browser router handles clicks. A direct request reaches the host first and needs matching files or a rewrite."
  },
  "1-request-response-lifecycle": {
    diagram: ["flow","Navigation","Connect","First byte","Last byte","Parse HTML","Interactive page"],
    format: "JavaScript",
    scene: "A tracking response arrives quickly but the page takes seconds to become usable.",
    code: "const [n] = performance.getEntriesByType('navigation')\nconsole.log(n.responseStart, n.responseEnd, n.domInteractive)",
    prompt: "How do you separate download time from parsing?",
    walkthrough: "Compare responseEnd with responseStart for transfer duration. A gap before domInteractive suggests additional document processing.",
    question: "Does time to first byte measure server work alone?",
    answer: "It includes network delay and potentially connection setup. Compare it with server processing traces."
  },

  // JavaScript and TypeScript
  "2-variables-and-data-types": {
    diagram: ["compare","\"2\" + 1","String \"21\"","Number(\"2\") + 1","Number 3"],
    format: "JavaScript",
    scene: "A checkout converts typed quantities before addition to avoid joining two strings.",
    code: "const n = Number('2')\nconsole.log(n + 1) // 3",
    prompt: "Why does the expression yield 3?",
    walkthrough: "Number converts the string before addition. Leaving either operand as a string could make the plus operator concatenate.",
    question: "Why validate after conversion?",
    answer: "Blank strings can become zero and invalid text becomes NaN. Check the original input and permitted range."
  },
  "2-functions-and-scope": {
    diagram: ["flow","taxAt(0.1)","Capture rate","Apply to 250","25 cents"],
    format: "JavaScript",
    scene: "A tax factory isolates each region's rate in its enclosing scope.",
    code: "function taxAt(rate) {\n  return cents => Math.round(cents * rate)\n}\ntaxAt(0.1)(250) // 25",
    prompt: "How does the factory calculate 25?",
    walkthrough: "Calling taxAt stores a rate of 0.1 in the closure. The returned function multiplies 250 by that rate and rounds.",
    question: "Where does rate come from?",
    answer: "The returned function looks up free variables in the lexical environment where it was created."
  },
  "2-arrays-and-objects": {
    diagram: ["split","Order lines","Item 0","Item 1","SKU P1","SKU Q4"],
    format: "JavaScript",
    scene: "A warehouse converts a list of shipment lines to product identifiers.",
    code: "const lines = [{sku:'P1'},{sku:'Q4'}]\nlines.map(line => line.sku)",
    prompt: "What order do the SKUs appear in?",
    walkthrough: "Map visits the array in index order, so the output contains P1 and then Q4.",
    question: "Does map clone the original objects?",
    answer: "It creates a result array. Returning original elements would preserve their identities."
  },
  "2-es6-features": {
    diagram: ["flow","User object","Extract name","Arrow function","Greeting"],
    format: "JavaScript",
    scene: "A banner extracts a name once and includes it in a greeting.",
    prompt: "Which language features cooperate here?",
    walkthrough: "Object destructuring extracts name, the arrow defines a closure and a template literal interpolates that value when invoked.",
    question: "Will changing user.name update the greeting?",
    answer: "Destructuring copied the current string. Read the property at call time for later changes."
  },
  "2-closures-and-hoisting": {
    diagram: ["flow","Create next","Set ticket = 40","First call · 41","Next call · 42"],
    format: "JavaScript",
    scene: "A registration desk shares one counter across calls made after initialization.",
    code: "const next = () => ++ticket\nlet ticket = 40\nnext() // 41",
    prompt: "What does a second call return?",
    walkthrough: "The first increment stores 41. The same binding survives, so the next prefix increment returns 42.",
    question: "What happens if next runs before ticket is initialized?",
    answer: "Its binding is in the temporal dead zone. Reading it throws a ReferenceError."
  },
  "2-execution-context": {
    diagram: ["flow","receipt(4)","price(4)","Return \"4.00\"","Return \"$4.00\""],
    format: "JavaScript",
    scene: "A receipt calls a currency formatter. Each function receives its own parameter binding.",
    code: "function price(n) { return n.toFixed(2) }\nfunction receipt(n) { return '$' + price(n) }\nreceipt(4)",
    prompt: "Which function finishes first?",
    walkthrough: "Price formats its argument as 4.00. Its frame returns to receipt, which prefixes the currency symbol and returns the string.",
    question: "What can persist after returning?",
    answer: "The frame leaves the call stack but a closure may retain its enclosing environment."
  },
  "2-prototype-and-inheritance": {
    diagram: ["flow","pin.label()","Own lookup","Prototype method","Read pin.x = 4"],
    format: "JavaScript",
    scene: "Map markers inherit one label method while each supplies a different coordinate.",
    code: "const base = {label(){ return this.x }}\nconst pin = Object.create(base)\npin.x = 4\npin.label()",
    prompt: "Why can an inherited method read x?",
    walkthrough: "Lookup finds label on the prototype. Calling it through pin supplies pin as this, so the own value 4 is read.",
    question: "What if pin defines its own label?",
    answer: "Lookup stops at that property. Other objects still inherit the shared method."
  },
  "2-this-and-binding": {
    diagram: ["merge","doc.print","Receiver doc","Bound handler","Click logs 9"],
    format: "JavaScript",
    scene: "A toolbar invokes a document method from a click callback without losing the receiver.",
    code: "const doc = {id:9, print(){ console.log(this.id) }}\nbutton.onclick = doc.print.bind(doc)",
    prompt: "What will clicking the toolbar log?",
    walkthrough: "Bind creates a callable whose receiver stays doc even when the event system invokes it with a different receiver.",
    question: "Why does detaching a method matter?",
    answer: "Ordinary functions receive this from their call site. Binding preserves the intended object."
  },
  "2-memory-management": {
    diagram: ["flow","Report rows","Map holds key","Delete key","Check reachability"],
    format: "JavaScript",
    scene: "A report viewer drops cached rows when a workspace closes.",
    code: "const reports = new Map()\nreports.set('west', rows)\nreports.delete('west')",
    prompt: "What could keep the rows reachable?",
    walkthrough: "A view, another variable or a registered callback may still reference them. Release all unneeded owners when closing.",
    question: "Does deletion immediately release memory?",
    answer: "It removes one reference. Unreachable data becomes eligible for collection at a runtime-chosen time."
  },
  "2-callbacks": {
    diagram: ["decision","Read label","Read succeeded?","Print label","Report error"],
    format: "JavaScript",
    scene: "A shipping service reads a label and handles failure before printing.",
    code: "readFile('label.txt','utf8',(err,text) => {\n  if (err) return report(err)\n  printLabel(text)\n})",
    prompt: "How many outcomes does the caller handle?",
    walkthrough: "The callback checks the error first. A successful read supplies decoded text that can be passed to the printer.",
    question: "Why return after reporting the error?",
    answer: "It prevents the success path running with an absent result and responding twice."
  },
  "2-promises": {
    diagram: ["diamond","Promise.all","Load profile","Load inbox","[profile, inbox]"],
    format: "JavaScript",
    scene: "A dashboard starts independent profile and inbox requests together.",
    code: "const [profile,inbox] = await Promise.all([\n  loadProfile(), loadInbox()\n])",
    prompt: "What if the inbox finishes first?",
    walkthrough: "Promise.all keeps result positions in input order. The first destructured variable still receives the profile.",
    question: "Does a rejection stop the other request?",
    answer: "The aggregate rejects but underlying work can continue. Cancellation needs explicit support."
  },
  "2-async-await": {
    diagram: ["flow","Disable button","Await export","Finally block","Enable button"],
    format: "JavaScript",
    scene: "An export dialog restores the button even when generating a file fails.",
    code: "button.disabled = true\ntry { await exportReport() }\nfinally { button.disabled = false }",
    prompt: "When does the button become active again?",
    walkthrough: "Await pauses until the export settles. Finally restores the button before returning or propagating the error.",
    question: "Does await block unrelated clicks?",
    answer: "It suspends the async function while the event loop continues dispatching other tasks."
  },
  "2-event-loop": {
    diagram: ["flow","Queue timer","Print click","Stack clears","Print timer"],
    format: "JavaScript",
    scene: "A notification timer runs only after the synchronous click handler finishes.",
    code: "setTimeout(() => console.log('timer'),0)\nconsole.log('click')",
    prompt: "Which log appears first?",
    walkthrough: "Timer registration schedules later work. The current stack prints click before the timer callback becomes eligible.",
    question: "Why can a zero-delay timer run late?",
    answer: "The active task and pending microtasks must finish. A long calculation can postpone the next task."
  },
  "2-microtasks-and-macrotasks": {
    diagram: ["flow","Current task","Microtask queue","Print batch","Timer runs"],
    format: "JavaScript",
    scene: "A cart batches edits in a microtask before the scheduled refresh.",
    code: "setTimeout(() => console.log('refresh'),0)\nqueueMicrotask(() => console.log('batch'))",
    prompt: "Which update is visible to the timer?",
    walkthrough: "The queued microtask runs after synchronous work and before the next timer task, so the batch has completed.",
    question: "Can microtasks delay painting?",
    answer: "The queue drains before another rendering opportunity. Repeatedly adding microtasks can starve the browser."
  },
  "2-dom-and-bom": {
    diagram: ["flow","Window URL","Read query q","Set textContent","Visible heading"],
    format: "JavaScript",
    scene: "A storefront copies the browser query into a heading as literal text.",
    code: "const term = new URL(location.href).searchParams.get('q')\ndocument.querySelector('h1').textContent = term ?? 'All'",
    prompt: "What does an absent search parameter display?",
    walkthrough: "URLSearchParams returns null for a missing key. Nullish coalescing supplies All without replacing an intentionally empty string.",
    question: "Which object exposes navigation?",
    answer: "Window exposes location and history. The document represents the nodes being changed."
  },
  "2-fetch-api": {
    diagram: ["decision","Fetch item 8","Response OK?","Parse JSON","Handle status"],
    format: "JavaScript",
    scene: "An inventory page checks status before attempting to decode a missing item.",
    code: "const r = await fetch('/items/8')\nif (!r.ok) throw Error(String(r.status))\nconst item = await r.json()",
    prompt: "Which operations here are asynchronous?",
    walkthrough: "Fetch resolves when response headers are available. Reading and decoding the response body is a separate asynchronous step.",
    question: "Why does catch alone miss a 404?",
    answer: "Fetch resolves for HTTP errors. Network failures and cancellation reject the promise."
  },
  "2-web-storage": {
    diagram: ["flow","Draft object","JSON string","Tab storage","Restored page 3"],
    format: "JavaScript",
    scene: "An editor keeps separate drafts in different tabs and survives a reload.",
    code: "sessionStorage.setItem('draft',JSON.stringify({page:3}))\nconst draft = JSON.parse(sessionStorage.getItem('draft'))",
    prompt: "How does the draft recover its numeric page?",
    walkthrough: "Serialization converts the object into text. Parsing that text restores the number inside a new object.",
    question: "Why avoid storing large files here?",
    answer: "Web Storage is synchronous and quota limited. IndexedDB supports larger structured data asynchronously."
  },
  "2-web-workers": {
    diagram: ["flow","Pixel buffer","Transfer ownership","Worker thread","Resize image"],
    format: "JavaScript",
    scene: "A photo editor transfers pixels to a worker instead of copying the entire buffer.",
    code: "const worker = new Worker('resize.js')\nworker.postMessage(pixels.buffer,[pixels.buffer])",
    prompt: "Why send a transfer list?",
    walkthrough: "It transfers buffer ownership to the worker, avoiding a separate copy of the pixel contents.",
    question: "Can the sender keep using this buffer?",
    answer: "Transfer detaches it from the sender. Keep a copy when the original must remain readable."
  },
  "2-types-and-interfaces": {
    diagram: ["merge","id · number","title · string","Ticket interface","Render label"],
    format: "TypeScript",
    scene: "A ticket renderer requires an identifier and a display title from typed callers.",
    code: "interface Ticket { id:number; title:string }\nconst label = (t:Ticket) => t.title",
    prompt: "Which call would fail type checking?",
    walkthrough: "An object missing title cannot satisfy Ticket. Structural checking requires compatible values for both declared fields.",
    question: "Does this validate network responses?",
    answer: "Types disappear at compilation. Validate unknown data at runtime before trusting it."
  },
  "2-generics": {
    diagram: ["decision","first<T>(rows)","Has rows?","First T","undefined"],
    format: "TypeScript",
    scene: "A reusable table helper preserves the caller's row type.",
    code: "function first<T>(rows:T[]): T | undefined {\n  return rows[0]\n}",
    prompt: "How is the return type inferred?",
    walkthrough: "Passing an array of books binds T to the book type, so the result is a book or undefined.",
    question: "Why include undefined?",
    answer: "An empty array has no first value. A nonempty tuple could instead require one."
  },
  "2-utility-types": {
    diagram: ["flow","User type","Pick name + city","Make optional","Patch type"],
    format: "TypeScript",
    scene: "An account update accepts any subset of explicitly editable fields.",
    code: "type User = {id:number; name:string; city:string}\ntype Patch = Partial<Pick<User,'name' | 'city'>>",
    prompt: "Which fields can a patch describe?",
    walkthrough: "Pick selects name and city. Partial then makes each optional without adding the identifier back.",
    question: "Does this protect id on the server?",
    answer: "The type helps callers compile. Independently allowlist keys on the server."
  },
  "2-type-narrowing": {
    diagram: ["decision","Result union","ok is true?","Read id","Read error"],
    format: "TypeScript",
    scene: "A result tag selects the fields safe to display after a search.",
    code: "type Result = {ok:true; id:number} | {ok:false; error:string}\nconst show = (r:Result) => r.ok ? r.id : r.error",
    prompt: "How is the error field protected?",
    walkthrough: "The false branch narrows the union to the failure variant. Only that variant declares an error string.",
    question: "Why use a discriminant?",
    answer: "Literal tags tie each case to specific fields. Optional fields alone can allow impossible combinations."
  },
  "2-currying": {
    diagram: ["flow","Set 25% off","Capture rate","Price 80","Sale price 60"],
    format: "JavaScript",
    scene: "A shop configures one discount function for an entire campaign.",
    code: "const discount = rate => price => price * (1-rate)\nconst sale = discount(0.25)\nsale(80) // 60",
    prompt: "How does 80 become 60?",
    walkthrough: "Calling discount fixes the rate at 0.25. The resulting function multiplies any price by the remaining fraction, 0.75.",
    question: "How does currying aid reuse?",
    answer: "Applying one argument returns a specialized function that remembers the configured rate."
  },
  "2-debouncing-and-throttling": {
    diagram: ["flow","Key press","Clear old timer","250 ms pause","Search latest text"],
    format: "JavaScript",
    scene: "A city search waits for a typing pause before requesting suggestions.",
    code: "let timer\ninput.oninput = () => {\n  clearTimeout(timer)\n  timer = setTimeout(() => search(input.value),250)\n}",
    prompt: "What happens when three keys arrive quickly?",
    walkthrough: "Each input clears the previous timeout. Only the last scheduled callback runs after a quiet 250 milliseconds.",
    question: "When is throttling preferable?",
    answer: "A scroll indicator needs periodic updates even during continuous activity. Debouncing can defer the entire update."
  },
  "2-memoization": {
    diagram: ["decision","Route key","In cache?","Return distance","Measure + store"],
    format: "JavaScript",
    scene: "A route planner caches costly estimates across repeated selections.",
    code: "const cache = new Map()\nfunction distance(key) {\n  if (!cache.has(key)) cache.set(key,measure(key))\n  return cache.get(key)\n}",
    prompt: "How many measurements run for two identical keys?",
    walkthrough: "The first lookup calculates and stores a value. The next lookup reads it, even if that value is zero.",
    question: "What makes a cache key correct?",
    answer: "Include every input affecting the answer. Traffic-dependent estimates also require expiration."
  },
  "2-higher-order-functions": {
    diagram: ["flow","User list","Test active","Keep matches","New array"],
    format: "JavaScript",
    scene: "A team directory selects active users with a predicate supplied to the collection operation.",
    prompt: "Does filtering alter the directory?",
    walkthrough: "The output is a new array of references to matching accounts. Mutating a selected account would still affect the original object.",
    question: "Why is filter higher order?",
    answer: "It accepts another function and calls it for each candidate. The predicate determines which elements survive."
  },
  "2-pure-functions": {
    diagram: ["split","Original values","Original array","Copy with spread","Order retained","Sorted copy"],
    format: "JavaScript",
    scene: "A leaderboard sorts scores while preserving arrival order in its original array.",
    prompt: "Why include a comparison callback?",
    walkthrough: "Default array sorting compares string representations. Subtracting numbers yields the sign needed for ascending numeric order.",
    question: "What would break purity here?",
    answer: "Sorting the input directly changes caller-owned data. Copying before sorting prevents that side effect."
  },
  "2-shallow-copy-and-deep-copy": {
    diagram: ["split","Saved profile","Original address","Cloned address","City · Pune","City · Goa"],
    format: "JavaScript",
    scene: "A customer edits an address in a draft without touching the saved nested object.",
    code: "const saved = {address:{city:'Pune'}}\nconst draft = structuredClone(saved)\ndraft.address.city = 'Goa'",
    prompt: "Which city remains on the saved profile?",
    walkthrough: "The structured clone owns a separate nested address. Editing the draft leaves the original city as Pune.",
    question: "Can structuredClone copy any value?",
    answer: "It supports cycles and many built-ins but rejects functions. Use explicit transformations for unsupported types."
  },
  "2-call-apply-and-bind": {
    diagram: ["flow","[2, 7]","Apply","Max = 7"],
    format: "JavaScript",
    scene: "A weather widget supplies an array of readings to a function expecting individual arguments.",
    prompt: "How are arguments supplied to Math.max?",
    walkthrough: "Apply expands the array-like list into two numeric arguments. Math.max does not depend on its receiver.",
    question: "How does bind differ from apply?",
    answer: "Apply invokes immediately with an array-like argument list. Bind returns a callable with a fixed receiver and optional leading arguments."
  },
  "2-event-bubbling-and-capturing": {
    diagram: ["flow","Document capture","Record click","Target handler","Stop bubbling"],
    format: "JavaScript",
    scene: "An analytics listener records a click before the target stops bubbling.",
    code: "document.addEventListener('click',record,{capture:true})\nbutton.addEventListener('click',e => e.stopPropagation())",
    prompt: "Why does the document still record a click?",
    walkthrough: "The capture phase travels toward the target first. Stopping propagation at the button cannot undo that earlier callback.",
    question: "Does stopping propagation cancel navigation?",
    answer: "It affects event travel. Use preventDefault to cancel a cancelable default action."
  },
  "2-event-delegation": {
    diagram: ["flow","Icon click","Bubble to list","Closest SKU button","Remove item"],
    format: "JavaScript",
    scene: "A list handles dynamically added removal buttons even when the user clicks an inner icon.",
    code: "list.onclick = e => {\n  const b = e.target.closest('button[data-sku]')\n  if (b && list.contains(b)) removeSku(b.dataset.sku)\n}",
    prompt: "Why use closest and contains together?",
    walkthrough: "Closest locates the matching ancestor of the click. Contains verifies that the chosen button belongs to this list.",
    question: "Why register at the parent?",
    answer: "Bubbling delivers matching events to a stable element, avoiding listener setup per row."
  },
  "2-garbage-collection": {
    diagram: ["flow","DOM node","WeakMap key","Last owner gone","Eligible for GC"],
    format: "JavaScript",
    scene: "A chart stores measurements for temporary DOM nodes without retaining them solely through the cache.",
    code: "const bounds = new WeakMap()\nbounds.set(bar, bar.getBoundingClientRect())",
    prompt: "When may a measurement disappear?",
    walkthrough: "Once the node is otherwise unreachable, its weak association can be reclaimed along with the key.",
    question: "Why are weak keys not enumerable?",
    answer: "Enumeration would expose collection timing. A weak key alone does not keep an object reachable."
  },
  "2-modules-and-bundling": {
    diagram: ["flow","Receipt request","Dynamic import","Load PDF module","Print order"],
    format: "JavaScript",
    scene: "A checkout imports its PDF generator only when a receipt is requested.",
    code: "const {print} = await import('./receipt.js')\nprint(order)",
    prompt: "What does dynamic import return?",
    walkthrough: "Its promise resolves to a module namespace. Destructuring selects the named print export after successful evaluation.",
    question: "What is the trade-off at first use?",
    answer: "An additional network round trip and evaluation can delay printing. Provide loading feedback and recovery."
  },
  "2-iterators-and-generators": {
    diagram: ["flow","ids()","Iterator","next()","Yield 1 and pause"],
    format: "JavaScript",
    scene: "A log viewer requests identifiers lazily instead of building a million-element array.",
    code: "function* ids() {\n  for (let n=1; n<=1e6; n++) yield n\n}\nids().next().value",
    prompt: "How much of the sequence is computed initially?",
    walkthrough: "Calling the generator creates an iterator. The first next executes only through the first yield.",
    question: "What does yield preserve?",
    answer: "The generator retains local state and its execution position until iteration resumes."
  },
  "2-proxy-and-reflect": {
    diagram: ["flow","Property read","Proxy get trap","Log key","Reflect.get"],
    format: "JavaScript",
    scene: "A settings inspector records reads before forwarding them to the original object.",
    code: "const view = new Proxy(settings,{\n  get(target,key,receiver) {\n    log(key)\n    return Reflect.get(target,key,receiver)\n  }\n})",
    prompt: "How does this avoid recursive trapping?",
    walkthrough: "Reflect.get operates on the original target. Reading the proxy itself from its get trap could trigger the same trap again.",
    question: "Why forward the receiver?",
    answer: "Inherited getters may depend on this. Reflect.get preserves the intended receiver."
  },
  "2-functional-programming": {
    diagram: ["flow","All invoices","Keep paid","Sum cents","Paid total"],
    format: "JavaScript",
    scene: "A billing report selects paid invoices and sums their amounts without changing the input.",
    code: "const total = bills.filter(b => b.paid)\n  .reduce((sum,b) => sum + b.cents,0)",
    prompt: "What is included in the total?",
    walkthrough: "Filter retains paid invoices. Reduce adds their integer cents to the accumulator in order.",
    question: "Why provide an initial accumulator?",
    answer: "It defines an empty total. Reducing an empty array without one throws."
  },
  "2-object-oriented-programming": {
    diagram: ["split","Meter class","Meter A","Meter B","Add · 15 min","Unchanged · 0 min"],
    format: "JavaScript",
    scene: "A parking meter exposes a controlled increment while hiding the balance.",
    code: "class Meter {\n  #minutes = 0\n  add() { return this.#minutes += 15 }\n}",
    prompt: "Can two meters interfere with each other?",
    walkthrough: "Each instance has its own private minutes field. Calling add on one instance changes only that instance.",
    question: "What does encapsulation buy here?",
    answer: "Only the class can modify its private field. A maximum or validation rule can be enforced centrally."
  },

  // Data Structures and Algorithms
  "3-time-and-space-complexity": {
    diagram: ["compare","n entries","n additions","2n entries","2n additions","Extra counters","One total"],
    format: "Python",
    scene: "An expense report sums a year of entries with one accumulator.",
    code: "total = 0\nfor cents in expenses:\n    total += cents",
    prompt: "What is the running cost?",
    walkthrough: "Each entry contributes exactly one addition. For n entries the time is linear and the number of extra variables is constant.",
    question: "What happens when input doubles?",
    answer: "The scan performs twice the additions. Its number of extra accumulators stays constant."
  },
  "3-arrays-and-strings": {
    diagram: ["compare","Dune","dune · index 0","Emma","emma · index 1"],
    format: "Python",
    scene: "A library precomputes searchable titles while preserving original spelling.",
    code: "titles = ['Dune', 'Emma']\nkeys = [s.casefold() for s in titles]",
    prompt: "How do search keys map to display titles?",
    walkthrough: "The comprehension preserves index order. Matching emma at position one identifies the original title Emma.",
    question: "Why keep a second array?",
    answer: "Strings are immutable. Extra storage avoids normalizing the same text on every search."
  },
  "3-linked-lists": {
    diagram: ["flow","Current","New track","Old next"],
    format: "Python",
    scene: "A playlist inserts a track after the current one without moving later entries.",
    code: "new.next = current.next\ncurrent.next = new",
    prompt: "Which pointer changes complete insertion?",
    walkthrough: "Link the new node to the old successor and redirect the current node to the new one. No suffix traversal is needed.",
    question: "Why store the successor first?",
    answer: "Replacing the original link too early loses the rest of the chain. Given the current node, insertion takes constant time."
  },
  "3-stacks-and-queues": {
    diagram: ["compare","FIFO · A, B","Serve A first","LIFO · A, B","Undo B first"],
    format: "Python",
    scene: "An editor undoes the latest change and serves the oldest print job.",
    code: "from collections import deque\njobs = deque(['A','B'])\njobs.popleft() # A\nhistory = ['A','B']\nhistory.pop() # B",
    prompt: "Which item leaves each container first?",
    walkthrough: "Popleft removes the oldest queued entry A. Pop removes the most recent history entry B.",
    question: "Why use a deque for FIFO?",
    answer: "Removing the first item of an array shifts later entries. A deque supports efficient operations at either end."
  },
  "3-hash-maps-and-sets": {
    diagram: ["decision","Badge scan","Seen before?","Skip count","Record and count"],
    format: "Python",
    scene: "A registration desk ignores repeat scans while counting attendance.",
    code: "if badge not in seen:\n    seen.add(badge)\n    counts[room] = counts.get(room, 0) + 1",
    prompt: "Why use both a set and a map?",
    walkthrough: "The set answers whether a badge was seen. The map associates each room with a numeric total.",
    question: "What if a badge may visit multiple rooms?",
    answer: "Use the pair of room and badge as the deduplication key."
  },
  "3-trees-and-binary-trees": {
    diagram: ["split","Root · size 3","Left leaf · 1","Right leaf · 1"],
    format: "Python",
    scene: "A catalog counts nodes under both children of a binary partition.",
    code: "def size(n):\n    if n is None: return 0\n    return 1 + size(n.left) + size(n.right)",
    prompt: "What does a leaf contribute?",
    walkthrough: "Both empty children return zero. Adding one counts the leaf itself and rolls the count up to its parent.",
    question: "What determines stack usage?",
    answer: "Recursion follows tree height. A skewed tree can require one frame per node."
  },
  "3-graphs": {
    diagram: ["diamond","Start stop","North stop","East stop","Shared stop visited once"],
    format: "Python",
    scene: "A transit app visits stops once even when routes form loops.",
    code: "from collections import deque\nseen = {start}\nq = deque([start])\nwhile q:\n    for n in routes[q.popleft()]:\n        if n not in seen:\n            seen.add(n)\n            q.append(n)",
    prompt: "Why mark a stop when queued?",
    walkthrough: "Another incoming edge may discover it before processing. Early marking prevents redundant queue entries in cyclic networks.",
    question: "When does breadth-first discovery give shortest paths?",
    answer: "It minimizes edge count. Different travel costs require a weighted algorithm."
  },
  "3-recursion": {
    diagram: ["flow","Leaf","Parent","Root","Build path on return"],
    format: "Python",
    scene: "A breadcrumb follows parents until it reaches the root.",
    code: "def path(n):\n    if n is None: return []\n    return path(n.parent) + [n.name]",
    prompt: "Why does the root appear first?",
    walkthrough: "Each recursive call builds the parent's path before appending the current name as the stack unwinds.",
    question: "What input defeats this base case?",
    answer: "A parent cycle never reaches None. Validate links or track visited identifiers."
  },
  "3-searching-and-sorting": {
    diagram: ["flow","20, 5, 10","5, 10, 20","Find ≥ 9","Index 1 · 10"],
    format: "Python",
    scene: "A booking service finds the first departure at or after minute nine.",
    code: "from bisect import bisect_left\ntimes = sorted([20,5,10])\nbisect_left(times,9) # 1",
    prompt: "Why does the lookup return one?",
    walkthrough: "Sorting yields 5, 10 and 20. Nine would be inserted immediately before ten, at zero-based position one.",
    question: "What does the index guarantee?",
    answer: "All earlier values are smaller. An index equal to length means no departure qualifies."
  },
  "3-sliding-window": {
    diagram: ["flow","[2, 3, 4] = 9","Subtract 2","Add 8","[3, 4, 8] = 15"],
    format: "Python",
    scene: "A sensor updates the sum of the last three measurements without rescanning.",
    code: "a = [2,3,4,8]\ns = sum(a[:3])\ns += a[3] - a[0] # 15",
    prompt: "How is the new total 15?",
    walkthrough: "The previous sum is nine. Removing two and adding eight leaves the last three readings.",
    question: "Why is each slide constant time?",
    answer: "One value enters and one leaves. The retained values are already included."
  },
  "3-two-pointers": {
    diagram: ["split","Compare pair sum to target","Sum too low","Sum too high","Move left rightward","Move right leftward"],
    format: "Python",
    scene: "A matcher looks for two sorted prices totaling a gift card balance.",
    code: "i,j = 0,len(a)-1\nwhile i < j:\n    s = a[i]+a[j]\n    if s == target: break\n    if s < target: i += 1\n    else: j -= 1",
    prompt: "When does the larger pointer move?",
    walkthrough: "If the sum exceeds the target, every possible partner for that largest value is too large, so decrease the right index.",
    question: "Why discard the smaller endpoint when the sum is low?",
    answer: "Even its largest partner falls short. Sorted order rules out every smaller partner."
  },
  "3-dynamic-programming": {
    diagram: ["merge","2 ways to step 2","3 ways to step 3","5 ways to step 4"],
    format: "Python",
    scene: "A kiosk counts ways to climb four stairs taking one or two at a time.",
    code: "ways = [1,1]\nfor i in range(2,5):\n    ways.append(ways[i-1]+ways[i-2])\nprint(ways[4]) # 5",
    prompt: "Why start with one way to climb zero steps?",
    walkthrough: "The empty path is one valid completion. It lets a single two-step move count toward reaching step two.",
    question: "Why add the previous two states?",
    answer: "Every path ends with a single or double step. Those disjoint groups cover all paths."
  },
  "3-greedy-algorithms": {
    diagram: ["flow","Candidate talks","Sort by finish","Pick compatible","Update end time"],
    format: "Python",
    scene: "A venue accepts the earliest finishing compatible talk to maximize the session count.",
    code: "end = 0\nfor start,finish in sorted(talks,key=lambda t:t[1]):\n    if start >= end:\n        accept(start,finish)\n        end = finish",
    prompt: "Why is earliest finish a safe choice here?",
    walkthrough: "Replacing the first selected talk with an earlier finishing one leaves at least as much room for later talks.",
    question: "Does this maximize revenue?",
    answer: "A short low-value talk could exclude a lucrative one. Weighted scheduling requires a different objective."
  },
  "3-backtracking": {
    diagram: ["decision","Book a room","Rest fits?","Keep assignment","Undo and retry"],
    format: "Python",
    scene: "A scheduler recursively tries rooms and restores assignments after failed choices.",
    code: "def assign(left):\n    if not left: return True\n    for room in available(left[0]):\n        book(room,left[0])\n        if assign(left[1:]): return True\n        undo(room,left[0])\n    return False",
    prompt: "What signals a complete solution?",
    walkthrough: "When no requests remain, the base case returns true and callers keep the successful choices instead of undoing them.",
    question: "Why undo changes?",
    answer: "Sibling branches must start with identical resources. Leaked assignments can hide valid solutions."
  },

  // Git and Version Control
  "4-git-fundamentals": {
    diagram: ["flow","Working files","Stage hunks","Review index","Commit snapshot"],
    format: "Git",
    scene: "A developer stages only a cart fix, leaving formatting edits out.",
    code: "git add -p -- cart.js\ngit diff --cached",
    prompt: "What does partial staging change?",
    walkthrough: "Selected hunks enter the index while other edits remain in the working file. The cached diff previews exactly the staged patch.",
    question: "What does a normal commit capture?",
    answer: "Git records the staged snapshot. Unstaged changes remain in the working directory."
  },
  "4-github-and-gitlab": {
    diagram: ["exchange","Local clone","Remote","Push commits","Fetch updates"],
    format: "Git",
    scene: "A team checks the destination of a local clone before sharing work.",
    prompt: "How do you distinguish fetch and push destinations?",
    walkthrough: "The verbose remote listing shows URLs for each direction. A repository may read and publish through different endpoints.",
    question: "Does origin always identify the upstream project?",
    answer: "It is a local name. A fork often has separate origin and upstream remotes."
  },
  "4-branching": {
    diagram: ["split","Shared commit","main","Search branch","Stable release","Search experiment"],
    format: "Git",
    scene: "A search experiment proceeds independently from the release branch.",
    code: "git switch -c feature/search\ngit branch --show-current",
    prompt: "What does switch with the create flag do?",
    walkthrough: "It creates a branch at the chosen start point and checks it out, directing new commits there.",
    question: "What is a Git branch?",
    answer: "A movable reference to a commit. New commits advance the checked-out branch."
  },
  "4-merging": {
    diagram: ["merge","Current main","Search feature","Merge commits","Integrated main"],
    format: "Git",
    scene: "A maintainer incorporates reviewed search changes while preserving their history.",
    prompt: "Which branch receives the changes?",
    walkthrough: "Git incorporates the named branch into the currently checked-out branch. Confirm the destination before starting.",
    question: "When can a merge fast-forward?",
    answer: "When the current tip is an ancestor of the incoming tip, Git can move the reference directly."
  },
  "4-rebasing": {
    diagram: ["flow","Old feature tip","Find patches","Replay on main","New commit IDs"],
    format: "Git",
    scene: "A developer updates an unpublished branch before review.",
    prompt: "What should happen before replaying work?",
    walkthrough: "Fetch current remote references and check for uncommitted changes. The rebase uses the local view of origin/main.",
    question: "Why do rebased commit IDs change?",
    answer: "Replayed changes have different parents. Rewriting shared history can disrupt collaborators."
  },
  "4-pull-requests": {
    diagram: ["flow","Common base","Branch changes","Review diff","Pull request"],
    format: "Git",
    scene: "A reviewer inspects the changes since a checkout branch diverged from main.",
    code: "git diff origin/main...HEAD\ngit log --oneline origin/main..HEAD",
    prompt: "Why compare both commits and file changes?",
    walkthrough: "The log explains the proposed sequence while the diff exposes the net result after intermediate corrections.",
    question: "Why use three dots for the diff?",
    answer: "It compares the merge base to the proposed head, isolating changes introduced on that branch."
  },
  "4-merge-conflicts": {
    diagram: ["merge","Main discount","Feature discount","Reconcile both rules","Stage resolution"],
    format: "Git",
    scene: "Two branches change a discount rule. The developer reconciles both requirements and checks for conflict markers.",
    prompt: "How do you finish a resolved merge?",
    walkthrough: "Remove the conflict markers, verify intended behavior and stage each resolved file before completing the merge.",
    question: "Does a clean diff prove correctness?",
    answer: "Text checks cannot validate the business rule. Test both requirements in combination."
  },
  "4-cherry-picking": {
    diagram: ["merge","Support branch","Selected patch","New support commit"],
    format: "Git",
    scene: "A support release needs one correction without the rest of a feature.",
    code: "git cherry-pick \"$FIX_COMMIT\"",
    prompt: "What is carried into the support branch?",
    walkthrough: "Git applies the selected commit's change relative to its parent and records a new commit on the current branch.",
    question: "Why might a clean cherry-pick fail tests?",
    answer: "It may rely on an earlier dependency absent from the destination branch."
  },
  "4-git-stash": {
    diagram: ["flow","Search draft","Stash changes","Support work","Apply draft"],
    format: "Git",
    scene: "An urgent support request interrupts an unfinished search draft. The developer parks it temporarily.",
    prompt: "Does apply remove the saved entry?",
    walkthrough: "It attempts to restore changes while retaining the stash. Confirm restoration before deciding whether to discard the saved entry.",
    question: "Does a default stash capture untracked files?",
    answer: "Tracked changes are included. Request inclusion of untracked files for new draft files."
  },
  "4-git-hooks": {
    diagram: ["decision","Staged changes","Hook passed?","Create commit","Fix staged files"],
    format: "Shell",
    scene: "A local pre-commit check flags whitespace problems in staged files.",
    code: "#!/bin/sh\n# .git/hooks/pre-commit\ngit diff --cached --check",
    prompt: "How does the hook block a commit?",
    walkthrough: "The shell returns the check command's exit status. A nonzero result signals a failed pre-commit hook.",
    question: "Can hooks enforce shared policy alone?",
    answer: "Local hooks may differ or be skipped. Run required checks on the shared integration service."
  },
  "4-code-reviews": {
    diagram: ["flow","Diff summary","Billing changes","Test edge cases","Review decision"],
    format: "Git",
    scene: "A reviewer checks whether a small invoice fix unexpectedly touches other modules.",
    code: "git diff --stat origin/main...HEAD\ngit diff origin/main...HEAD -- billing/",
    prompt: "Why start with a summary?",
    walkthrough: "File counts and change sizes reveal scope. A focused path diff then shows the billing logic in detail.",
    question: "What belongs in review beyond changed lines?",
    answer: "Inspect the requirement, error paths and test coverage. Unchanged callers can also depend on old behavior."
  },
  "4-versioning-and-releases": {
    diagram: ["flow","Search fix","Commit","Tag v1.2.1","Release build"],
    format: "Git",
    scene: "Support reproduces an empty-search fix from the exact tagged patch release.",
    prompt: "What makes an annotated tag useful?",
    walkthrough: "It records a message, tagger and timestamp alongside the target object, giving a release its own documented identity.",
    question: "When does stable semantic versioning require a major increment?",
    answer: "A backward-incompatible public API change warrants a new major version."
  },

  // HTML, CSS and UI Development
  "5-semantic-html": {
    diagram: ["split","Help page","Navigation","Main region","Returns link","Returns heading"],
    format: "HTML",
    scene: "A help page exposes a named navigation landmark so keyboard users can jump to returns.",
    code: "<nav aria-label=\"Help\"><a href=\"#returns\">Returns</a></nav>\n<main><h1 id=\"returns\">Returns</h1></main>",
    prompt: "How is the destination resolved?",
    walkthrough: "The fragment matches the heading's id. The named navigation region helps readers identify the group of links.",
    question: "Why use a link here?",
    answer: "It navigates to a destination and supports native keyboard and browser link actions."
  },
  "5-forms-and-validation": {
    diagram: ["decision","Email input","Format valid?","Server checks","Browser feedback"],
    format: "HTML",
    scene: "A sign-up form catches missing email addresses before submission.",
    code: "<label>Email <input type=\"email\" required name=\"email\"></label>",
    prompt: "How does the label connect to the field?",
    walkthrough: "Wrapping the input creates an implicit association. Selecting the label can focus the control and its name is announced.",
    question: "Why validate again on the server?",
    answer: "Other clients can omit browser checks. The endpoint must validate each request."
  },
  "5-css-box-model": {
    diagram: ["layers","Border · 240 px","Padding box · 238 px","Content · 206 px"],
    format: "CSS",
    scene: "A sidebar stays 240 pixels wide after adding padding and a border.",
    code: "aside { box-sizing:border-box; width:240px; padding:16px; border:1px solid }",
    prompt: "How would content-box change the measurement?",
    walkthrough: "The declared width would cover content alone. The same padding and borders would bring the total width to 274 pixels.",
    question: "How much content width remains?",
    answer: "Padding and borders consume 34 pixels in total, leaving 206."
  },
  "5-flexbox-and-grid": {
    diagram: ["split","Shop layout","Grid","Flexbox","Card columns","Action row"],
    format: "CSS",
    scene: "A store aligns cards in columns and distributes actions within each card.",
    code: ".products { display:grid; grid-template-columns:repeat(3,1fr) }\n.actions { display:flex; gap:8px }",
    prompt: "How are the three columns sized?",
    walkthrough: "Each fraction receives an equal share of available track space, subject to minimum content sizes.",
    question: "Why combine both layouts?",
    answer: "Grid aligns shared tracks across rows. Flex distributes space along an individual row."
  },
  "5-responsive-design": {
    diagram: ["compare","Narrow wall","One column","Wide wall","Auto-fit columns"],
    format: "CSS",
    scene: "A photo wall adds columns whenever another card fits.",
    code: ".wall { display:grid; gap:1rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr)) }",
    prompt: "Why cap the minimum with 100 percent?",
    walkthrough: "A narrow container can be smaller than fourteen rem. The smaller minimum prevents the card forcing horizontal overflow.",
    question: "What happens to empty tracks?",
    answer: "Auto-fit collapses them so occupied tracks can share the remaining space."
  },
  "5-media-queries": {
    diagram: ["decision","News viewport","At least 55 rem?","Article + sidebar","Stacked blocks"],
    format: "CSS",
    scene: "A newspaper adds a sidebar once two readable columns fit.",
    code: "@media (min-width:55rem) {\n  .news { display:grid; grid-template-columns:2fr 1fr }\n}",
    prompt: "What remains below the threshold?",
    walkthrough: "The media rule stops applying. Base styles control the reading order and normal block flow stacks the content.",
    question: "How do you select a breakpoint?",
    answer: "Resize with actual content and observe when text, images or controls become cramped."
  },
  "5-css-animations": {
    diagram: ["decision","Upload complete","Motion allowed?","Fade in mark","Show immediately"],
    format: "CSS",
    scene: "A completion mark fades in after upload while respecting reduced motion.",
    code: "@keyframes appear { from { opacity:0 } to { opacity:1 } }\n@media (prefers-reduced-motion:no-preference) {\n  .done { animation:appear .2s ease-out }\n}",
    prompt: "What happens with reduced motion enabled?",
    walkthrough: "The media condition fails and the final content remains visible without the entrance animation.",
    question: "Why animate opacity?",
    answer: "It can often be composited without recalculating surrounding geometry. Profile on the target device."
  },
  "5-tailwind-css": {
    diagram: ["compare","Base utilities","flex-col","Medium screen","md:flex-row"],
    format: "HTML",
    scene: "A pricing panel stacks on phones and becomes horizontal on wider screens.",
    code: "<div class=\"flex flex-col gap-4 md:flex-row\">…</div>",
    prompt: "How much spacing does the utility supply?",
    walkthrough: "The gap value comes from the configured spacing scale and applies between flex children in either direction.",
    question: "Which direction applies below md?",
    answer: "The unprefixed column rule remains active until the responsive override matches."
  },
  "5-scss": {
    diagram: ["flow","$space = 8px","Multiply by 2","16px padding"],
    format: "SCSS",
    scene: "A card computes twice the base spacing at build time, yielding sixteen pixels of padding.",
    prompt: "Which browser calculation is required?",
    walkthrough: "The Sass processor resolves the multiplication first. The browser receives a regular padding declaration with the resulting length.",
    question: "Can Sass variables react to a live theme toggle?",
    answer: "Sass evaluates during compilation. CSS custom properties support runtime changes."
  },
  "5-material-ui": {
    diagram: ["flow","Theme","Button variant","Save action"],
    format: "JSX",
    scene: "A settings form emphasizes its primary save action using a contained button.",
    prompt: "How does the variant affect reuse?",
    walkthrough: "The component maps a named visual treatment to theme styling, avoiding a custom button style on every screen.",
    question: "Where should a global button radius change live?",
    answer: "A theme component override lets every screen inherit the same design decision."
  },
  "5-shadcn-ui": {
    diagram: ["flow","Local button","Outline style","Preview"],
    format: "JSX",
    scene: "A team reuses a locally maintained outline button for secondary actions.",
    code: "import { Button } from '@/components/ui/button'\nconst preview = <Button variant=\"outline\">Preview</Button>",
    prompt: "What does the caller control?",
    walkthrough: "It selects a variant and supplies children. The local component owns styling, focus states and the underlying element.",
    question: "Who maintains the component after installation?",
    answer: "The application owns the local source and must review upstream fixes against customizations."
  },
  "5-accessibility": {
    diagram: ["merge","Name · Bookmark","State · pressed","Accessible toggle"],
    format: "HTML",
    scene: "A bookmark button exposes both its action and its current state.",
    code: "<button aria-label=\"Bookmark\" aria-pressed=\"true\">★</button>",
    prompt: "How is the current value communicated?",
    walkthrough: "The native button supplies interaction semantics. The pressed attribute tells assistive technology whether the action is currently active.",
    question: "Why keep the accessible name stable?",
    answer: "The pressed state announces the change while the name identifies the same control."
  },
  "5-design-systems": {
    diagram: ["fan","Action color token","Buy button","Checkout","Confirm"],
    format: "CSS",
    scene: "A store changes every purchase button through one semantic token.",
    code: ":root { --action:#1746a2; }\n.buy { background:var(--action); color:white }",
    prompt: "How does a theme propagate?",
    walkthrough: "The custom property inherits through the document. Changing its value on an ancestor updates the background of consuming buttons.",
    question: "Why name a token by role?",
    answer: "A role survives palette changes and identifies components that share contrast requirements."
  },
  "5-figma-integration": {
    diagram: ["flow","Design gap","Spacing token","CSS variable","Tile grid"],
    format: "CSS",
    scene: "A designer hands off a sixteen-pixel tile gap. The developer maps it to the spacing scale.",
    code: ":root { --space-4:1rem }\n.tiles { display:grid; gap:var(--space-4) }",
    prompt: "When will one rem differ from sixteen pixels?",
    walkthrough: "It follows the root font size. Increasing that size scales spacing alongside the text.",
    question: "How do you verify the handoff?",
    answer: "Compare wrapping, spacing and states at several sizes using real content and matching fonts."
  },
  "5-mobile-first-development": {
    diagram: ["compare","Below 48 rem","One field per row","48 rem or wider","Two columns"],
    format: "CSS",
    scene: "A booking form starts with one column before placing related fields side by side on larger screens.",
    prompt: "What changes at the breakpoint?",
    walkthrough: "The base grid has implicit placement. Two equal explicit tracks allow the following fields to occupy a neighboring column.",
    question: "Why preserve logical document order?",
    answer: "Keyboard and screen-reader navigation should remain predictable when visual columns change."
  },

  // React.js
  "6-jsx": {
    diagram: ["flow","Title string","JSX expression","Escape markup","Heading text"],
    format: "React · JSX",
    scene: "A search result displays user-entered angle brackets as literal text.",
    code: "const heading = <h2>{result.title}</h2>",
    prompt: "What do the braces contain?",
    walkthrough: "JSX evaluates the JavaScript expression and passes its result as the heading's child. A string becomes text content.",
    question: "Why avoid raw HTML here?",
    answer: "JSX escapes text interpolation. Rendering arbitrary markup requires a separate trusted sanitization process."
  },
  "6-components": {
    diagram: ["split","Price component","250 cents","500 cents","Display 2.50","Display 5.00"],
    format: "React · JSX",
    scene: "A catalog renders one price component with different cents values per product.",
    code: "function Price({cents}) {\n  return <span>{(cents/100).toFixed(2)}</span>\n}",
    prompt: "How is the price formatted?",
    walkthrough: "The component converts cents to major units and formats two fractional digits. Use locale-aware formatting for real currency displays.",
    question: "Why capitalize Price?",
    answer: "JSX treats lowercase tags as intrinsic elements and capitalized names as component references."
  },
  "6-props-and-state": {
    diagram: ["merge","Product name prop","Quantity state","Cart row","Name × count"],
    format: "React · JSX",
    scene: "A cart row receives its name and tracks its own quantity.",
    code: "function Row({name}) {\n  const [n,set] = useState(1)\n  return <button onClick={() => set(v => v+1)}>{name} × {n}</button>\n}",
    prompt: "Why pass a function to the setter?",
    walkthrough: "React applies queued updaters to the latest pending value, so rapid increments compose correctly.",
    question: "When should quantity move upward?",
    answer: "When the cart total also needs it, move state to the nearest shared owner."
  },
  "6-conditional-rendering": {
    diagram: ["decision","Unread count > 0?","Show badge","Hide badge"],
    format: "React · JSX",
    scene: "A notification badge disappears when no messages remain.",
    code: "{unread > 0 && <Badge count={unread} />}",
    prompt: "Which value hides the badge?",
    walkthrough: "The explicit comparison returns false for zero. React leaves a boolean child out of the rendered output.",
    question: "Why compare with zero explicitly?",
    answer: "A numeric zero at the left of a logical AND returns zero, which React can display."
  },
  "6-usestate-and-useeffect": {
    diagram: ["cycle","Select room","Update state","Sync feed","Clean up on switch"],
    format: "React · JSX",
    scene: "A room picker stores its selection and synchronizes a live subscription with it.",
    code: "const [room,setRoom] = useState('sales')\nuseEffect(() => {\n  const c = connect(room)\n  return () => c.close()\n}, [room])",
    prompt: "When does the effect reconnect?",
    walkthrough: "After a commit with a changed room dependency, React cleans up the previous connection and sets up the new one.",
    question: "Why release the old connection?",
    answer: "Each room change starts another subscription. Cleanup prevents messages from the earlier room."
  },
  "6-useref-and-usecontext": {
    diagram: ["compare","Field ref","Focus input","Theme context","Render colors"],
    format: "React · JSX",
    scene: "An editor reads the current theme and retains a field handle for a keyboard shortcut.",
    prompt: "How does the field receive focus?",
    walkthrough: "Attach the ref to the input. An event handler can then call focus on its current DOM element after commit.",
    question: "Which update triggers rendering?",
    answer: "A changed context value updates consumers. Assigning a ref alone schedules no render."
  },
  "6-usememo-and-usecallback": {
    diagram: ["compare","useMemo","Cached result","useCallback","Stable function"],
    format: "React · JSX",
    scene: "A memoized list receives filtered products and a stable selection callback.",
    code: "const items = useMemo(() => filter(rows,q),[rows,q])\nconst pick = useCallback(id => onPick(id),[onPick])",
    prompt: "Which change recomputes the list?",
    walkthrough: "A new rows reference or a changed query invalidates the calculation. Only a changed onPick replaces the callback.",
    question: "What is cached in each case?",
    answer: "One retains a calculated result. The other retains function identity while dependencies compare equal."
  },
  "6-usereducer": {
    diagram: ["merge","Previous state","Send action","Reducer","Pending, no error"],
    format: "JavaScript",
    scene: "A checkout models submission and failure as explicit transitions so retries clear old errors.",
    code: "function reduce(s,a) {\n  if (a.type === 'send') return {pending:true,error:null}\n  if (a.type === 'fail') return {pending:false,error:a.error}\n  return s\n}",
    prompt: "What should a retry do to an earlier error?",
    walkthrough: "The send transition starts a fresh pending state and explicitly clears the stale failure.",
    question: "Why keep network calls outside reducers?",
    answer: "Pure transitions can be tested and repeated without causing duplicate requests."
  },
  "6-custom-hooks": {
    diagram: ["split","useClock","Clock A","Clock B","Timer A","Timer B"],
    format: "React · JSX",
    scene: "Several clocks share ticking logic and release their timers on removal.",
    code: "function useClock() {\n  const [now,set] = useState(Date.now)\n  useEffect(() => {\n    const id = setInterval(() => set(Date.now()),1000)\n    return () => clearInterval(id)\n  },[])\n  return now\n}",
    prompt: "Why is the initializer passed as a function?",
    walkthrough: "React invokes it to obtain initial state. Later renders use the stored timestamp until the interval updates it.",
    question: "Do hook callers share one timer?",
    answer: "Each call has independent state and effects. A shared provider can own a single subscription."
  },
  "6-virtual-dom": {
    diagram: ["merge","Earlier price · 12","New price · 12","Compare elements","Reuse text node"],
    format: "React · JSX",
    scene: "A quote component renders an unchanged price and can reuse its existing text node.",
    code: "const quote = price => <span>{price}</span>\nconst before = quote(12)\nconst after = quote(12)",
    prompt: "Why can the browser node survive?",
    walkthrough: "The element type and displayed value match at the same location. React can reuse the host node without changing its text.",
    question: "Do two element objects require two DOM nodes?",
    answer: "React compares type, position and keys before deciding which changes to commit."
  },
  "6-reconciliation": {
    diagram: ["compare","Task A · key 7","Editor 7 retained","Task B · key 9","Editor 9 retained"],
    format: "React · JSX",
    scene: "Reordering a task list preserves each row's draft by using stable identifiers.",
    code: "{tasks.map(t => <Editor key={t.id} task={t} />)}",
    prompt: "Which identity does React compare?",
    walkthrough: "A stable key identifies the task among siblings. Its type must also remain compatible for state to survive.",
    question: "Why do index keys risk misplaced drafts?",
    answer: "Positions can refer to different tasks after sorting while component state follows the retained key."
  },
  "6-react-fiber": {
    diagram: ["split","Input event","Urgent work","Transition","Update field","Render report"],
    format: "React · JSX",
    scene: "A report refresh runs at lower priority than typing in its filter.",
    code: "setText(value)\nstartTransition(() => setReportQuery(value))",
    prompt: "Why separate input and report state?",
    walkthrough: "The input has immediate priority. A report render for outdated text can be interrupted by a more urgent update.",
    question: "How does Fiber support interruption?",
    answer: "React models rendering as units of work with priorities. It can restart rendering before committing a consistent tree."
  },
  "6-render-and-commit": {
    diagram: ["flow","Render tooltip","Commit DOM","Measure width","Paint position"],
    format: "React · JSX",
    scene: "A tooltip measures its target after the new DOM is ready.",
    code: "useLayoutEffect(() => {\n  setWidth(ref.current.getBoundingClientRect().width)\n},[label])",
    prompt: "When does the width become available?",
    walkthrough: "The ref points to a committed element. A layout effect can measure its geometry before the browser paints.",
    question: "Why avoid measuring during render?",
    answer: "React may restart rendering before committing. A layout effect observes committed nodes before paint."
  },
  "6-higher-order-components": {
    diagram: ["decision","Wrapped screen","Busy?","Show spinner","Forward props"],
    format: "React · JSX",
    scene: "Admin screens share a loading wrapper.",
    code: "const withLoading = View => function Screen({busy,...props}) {\n  return busy ? <Spinner /> : <View {...props} />\n}",
    prompt: "How are the remaining props preserved?",
    walkthrough: "Destructuring separates the busy flag. The spread forwards every other supplied property to the wrapped screen.",
    question: "Where should the wrapper be created?",
    answer: "Construct it outside render. Creating a new component type each time can reset its subtree."
  },
  "6-portals": {
    diagram: ["compare","React parent","Dialog context","DOM container","Dialog in body"],
    format: "React · JSX",
    scene: "A modal escapes its table's clipping container and keeps the React theme.",
    code: "createPortal(<Dialog/>,document.body)",
    prompt: "Which element owns the dialog physically?",
    walkthrough: "The target container receives the actual DOM. The component still belongs to its original React context tree.",
    question: "Where do React events propagate?",
    answer: "They follow the React tree even when the DOM places the dialog elsewhere."
  },
  "6-suspense": {
    diagram: ["decision","Read reviews","Data ready?","Show reviews","Show fallback"],
    format: "JavaScript",
    scene: "A slow reviews widget shows a placeholder while the rest of a product page stays visible.",
    code: "<Suspense fallback={<Skeleton/>}><Reviews/></Suspense>",
    prompt: "Which part of the interface gets replaced?",
    walkthrough: "The nearest boundary shows its fallback for the suspended subtree. Siblings outside it can stay visible.",
    question: "Does a fetch inside a regular effect trigger Suspense?",
    answer: "Boundaries respond to suspending children such as lazy modules. Effect-driven reads need explicit loading state."
  },
  "6-error-boundaries": {
    diagram: ["decision","Chart render","Render failed?","Local fallback","Chart content"],
    format: "React · JSX",
    scene: "A broken chart shows a fallback while the rest of a dashboard remains usable.",
    code: "class Boundary extends React.Component {\n  state = {failed:false}\n  static getDerivedStateFromError() { return {failed:true} }\n  render() { return this.state.failed ? <p>Chart unavailable</p> : this.props.children }\n}",
    prompt: "How does failure trigger the fallback?",
    walkthrough: "React applies the derived error state to the boundary. The next render selects the unavailable message instead of children.",
    question: "Will it catch click handler exceptions?",
    answer: "Event handlers run outside descendant rendering. Handle their failures separately."
  },
  "6-memoization": {
    diagram: ["decision","Parent update","Same props only?","Reuse row","Render row"],
    format: "React · JSX",
    scene: "A dashboard skips rendering rows whose names stay unchanged while its parent updates.",
    code: "const Row = memo(function Row({name}) {\n  return <li>{name}</li>\n})",
    prompt: "Why pass a primitive name?",
    walkthrough: "Equal primitive values compare consistently. Passing a freshly allocated object would usually defeat the default shallow prop comparison.",
    question: "Why might a memoized row still render?",
    answer: "Local state, context changes and new prop identities can all invalidate the previous result."
  },
  "6-lazy-loading": {
    diagram: ["flow","Open analytics","Request chart","Show fallback","Chart ready"],
    format: "React · JSX",
    scene: "An analytics tab requests its chart module only when opened.",
    code: "const Chart = lazy(() => import('./Chart'))\n// Inside a Suspense boundary\nreturn open ? <Chart/> : null",
    prompt: "What happens on first opening?",
    walkthrough: "Rendering the lazy component requests the module. The nearest Suspense fallback can remain visible until the default export resolves.",
    question: "Why declare lazy at module scope?",
    answer: "Stable component identity preserves state across renders and avoids creating fresh wrappers."
  },
  "6-code-splitting": {
    diagram: ["split","Receipt app","Initial load","Export click","Core bundle","PDF chunk"],
    format: "JavaScript",
    scene: "A receipt exporter loads a PDF library only on demand.",
    code: "async function download(order) {\n  const {makePDF} = await import('./pdf')\n  return makePDF(order)\n}",
    prompt: "Where is the loading boundary?",
    walkthrough: "The import occurs inside the download function. Until invocation, a supporting bundler can leave the PDF code outside the initial route.",
    question: "How do you verify a split?",
    answer: "Inspect production chunks and network requests. Check that the initial page excludes the exporter."
  },
  "6-react-profiler": {
    diagram: ["flow","Filter results","Render table","Profiler callback","Duration report"],
    format: "React · JSX",
    scene: "A developer measures the cost of filtering ten thousand results.",
    prompt: "What does the profiler identifier do?",
    walkthrough: "It labels measurements with a stable subtree name so the callback can group results from several profiled regions.",
    question: "What do actualDuration and baseDuration show?",
    answer: "The first records work for this update. The second estimates the subtree cost without memoization."
  },
  "6-component-lifecycle": {
    diagram: ["flow","Mount panel","Follow game A","Game changes","Unsubscribe A","Follow game B","Unmount · stop"],
    format: "React · JSX",
    scene: "A score panel changes feeds when the game changes and unsubscribes when removed.",
    code: "useEffect(() => {\n  const off = follow(gameId,setScore)\n  return off\n},[gameId])",
    prompt: "What happens on unmount?",
    walkthrough: "The final subscription's unsubscribe function runs. Subsequent events should no longer update the removed panel.",
    question: "Why might setup run twice in development?",
    answer: "Strict Mode exercises an extra setup and cleanup cycle to reveal missing cleanup."
  },
  "6-controlled-and-uncontrolled-components": {
    diagram: ["compare","Search field","React value","Nickname field","DOM value"],
    format: "React · JSX",
    scene: "Search updates a preview immediately while the nickname is read only at submission.",
    code: "<>\n  <input value={query} onChange={e => setQuery(e.target.value)}/>\n  <input name=\"nickname\" defaultValue=\"Guest\"/>\n</>",
    prompt: "Which field does React own continuously?",
    walkthrough: "The query input receives its current value on each render. The nickname field starts with a default and keeps its value in the DOM.",
    question: "Why initialize query with an empty string?",
    answer: "The input remains controlled from the start, avoiding a mode switch when typing begins."
  },
  "6-props-drilling": {
    diagram: ["flow","Layout","Toolbar","Avatar"],
    format: "React · JSX",
    scene: "A toolbar passes reader data through to an avatar.",
    code: "function Toolbar({reader}) { return <Avatar reader={reader}/> }",
    prompt: "Does Toolbar need reader for its own output?",
    walkthrough: "It only forwards the object. Passing a preconfigured avatar as a child can remove this intermediate dependency.",
    question: "When do explicit props work best?",
    answer: "Short paths make dependencies visible. Context helps when numerous intermediate layers just forward data."
  },
  "6-state-lifting": {
    diagram: ["split","Celsius state · 20","Celsius input","Convert °C to °F","Display 20","Display 68"],
    format: "React · JSX",
    scene: "Temperature inputs share one value stored in their parent.",
    code: "const [c,setC] = useState(20)\nreturn <><Input value={c} onChange={setC}/><Output value={c*9/5+32}/></>",
    prompt: "What will the display show initially?",
    walkthrough: "Twenty Celsius converts to sixty-eight Fahrenheit. The same conversion runs with fresh state on each edit.",
    question: "Why derive Fahrenheit each render?",
    answer: "One canonical value avoids synchronization bugs between two separately stored temperatures."
  },
  "6-react-router": {
    diagram: ["flow","/invoices/8","Match :id","Read id = 8","Invoice screen"],
    format: "React · JSX",
    scene: "A dashboard opens invoices without a document reload and preserves shareable URLs.",
    code: "<Routes><Route path=\"/invoices/:id\" element={<Invoice/>}/></Routes>",
    prompt: "What matches an invoice identifier?",
    walkthrough: "The dynamic segment consumes one path segment. The invoice component can read its value from the matched route parameters.",
    question: "Why configure the host for deep links?",
    answer: "Refreshing sends the URL to the server before client routing runs."
  },
  "6-react-hook-form": {
    diagram: ["decision","Email register","Required field filled?","Run submit","Field error"],
    format: "React · JSX",
    scene: "A registration form connects a required field to submission validation.",
    code: "const {register, handleSubmit} = useForm()\nreturn <form onSubmit={handleSubmit(save)}><input {...register('email',{required:true})}/><button>Join</button></form>",
    prompt: "How does a missing value affect submission?",
    walkthrough: "The registered required rule fails validation. The success callback is skipped until the input satisfies the rule.",
    question: "What does registration connect?",
    answer: "It supplies the field name, ref and events used to collect values and apply validation."
  },
  "6-component-composition": {
    diagram: ["split","Panel","Search form","Report"],
    format: "React · JSX",
    scene: "A reusable panel hosts a search form and a report together.",
    code: "function Panel({children}) { return <section>{children}</section> }\n<Panel><Search/><Report/></Panel>",
    prompt: "Where do the two nested components appear?",
    walkthrough: "React passes them through the children prop. Panel places that content together inside a section.",
    question: "Why use children instead of many feature flags?",
    answer: "The caller can combine content without the container knowing every possible layout."
  },
  "6-compound-components": {
    diagram: ["split","Tabs root","Tab value A","Panel value A","Select A","Show A"],
    format: "React · JSX",
    scene: "A tabs root coordinates selection while callers arrange their own panels.",
    code: "<Tabs><Tabs.List><Tabs.Tab value=\"a\">A</Tabs.Tab></Tabs.List>\n<Tabs.Panel value=\"a\">Details</Tabs.Panel></Tabs>",
    prompt: "What associates a trigger with a panel?",
    walkthrough: "Matching values identify the selected pair. The root coordinates active state and should support keyboard navigation.",
    question: "How do nested tabs stay independent?",
    answer: "Each root supplies its own context. Descendants read the nearest provider's value."
  },
  "6-concurrent-rendering": {
    diagram: ["split","Query update","Immediate","Deferred","Text field","Filtered results"],
    format: "React · JSX",
    scene: "A costly results list lags behind the input while typing stays responsive.",
    code: "const deferred = useDeferredValue(query)\nreturn <MemoResults query={deferred}/>",
    prompt: "What is rendered while the new list is pending?",
    walkthrough: "The input can display the latest query while the memoized child continues showing results for the earlier deferred value.",
    question: "Does deferral debounce requests?",
    answer: "It changes render priority. Request frequency still requires an independent strategy."
  },
  "6-react-server-components": {
    diagram: ["flow","Server database","Book component","Public props","Client button"],
    format: "React · JSX",
    scene: "A catalog reads a database on the server and passes only public fields to a client button.",
    code: "async function Book({id}) {\n  const book = await db.books.find(id)\n  return <SaveButton id={book.id} title={book.title}/>\n}",
    prompt: "What code can stay out of the browser bundle?",
    walkthrough: "The database read and server-only module execute on the server. The interactive button and its client dependencies still ship.",
    question: "What crosses the client boundary?",
    answer: "Rendered output and serialized props can reach the client. Keep secrets and private data server-side."
  },
  "6-optimistic-ui": {
    diagram: ["decision","Pending comment","Save accepted?","Confirmed list","Roll back"],
    format: "React · JSX",
    scene: "A comment appears immediately while the save action runs. Failure leaves the confirmed list unchanged.",
    code: "const [shown,add] = useOptimistic(comments,(list,c) => [...list,c])\nasync function submit(c) {\n  add(c)\n  await saveAndRefresh(c)\n} // inside an Action",
    prompt: "Which list should the interface render during submission?",
    walkthrough: "Render the optimistic projection. Its temporary update sits above the confirmed list until the action settles.",
    question: "How do you avoid duplicates after confirmation?",
    answer: "Reconcile the confirmed list by stable identifier and let the temporary overlay expire when the action completes."
  },

  // Next.js
  "7-app-router": {
    diagram: ["split","Books layout","Shared menu","Child slot","Menu persists","Route changes"],
    format: "Next.js · JSX",
    scene: "A bookstore shares navigation while replacing the active page.",
    code: "// app/books/layout.jsx\nexport default function Books({children}) {\n  return <main><Menu/>{children}</main>\n}",
    prompt: "What stays mounted across sibling pages?",
    walkthrough: "The matching parent layout retains shared navigation while the router replaces the descendant in its children slot.",
    question: "Which file exposes a page?",
    answer: "A page file supplies the route UI. The layout wraps its descendants."
  },
  "7-pages-router": {
    diagram: ["exchange","Browser","Pages server","Request /news","HTML + page props"],
    format: "Next.js · JSX",
    scene: "A legacy news page reads a headline on each request.",
    code: "// pages/news.jsx\nexport async function getServerSideProps() {\n  return {props:{title:await headline()}}\n}\nexport default function News({title}) { return <h1>{title}</h1> }",
    prompt: "When is the headline selected?",
    walkthrough: "The server invokes the data function for the page request and passes its returned props into the component.",
    question: "Where might secrets leak?",
    answer: "Page props are serialized for the browser. Return only public fields."
  },
  "7-file-based-routing": {
    diagram: ["flow","app","help / faq","page.jsx","/help/faq"],
    format: "Next.js · JSX",
    scene: "A support team adds an FAQ by creating a page in the help directory.",
    code: "// app/help/faq/page.jsx\nexport default function FAQ() { return <h1>FAQ</h1> }",
    prompt: "What determines the component's URL?",
    walkthrough: "Directory names and route conventions determine the public path. Renaming the exported function does not change it.",
    question: "What path does this create?",
    answer: "The directories supply the segments and page exposes /help/faq."
  },
  "7-dynamic-routing": {
    diagram: ["flow","/products/42","Match [id]","Read id = 42","Product view"],
    format: "Next.js · JSX",
    scene: "A store renders thousands of items from one parameterized route.",
    code: "// app/products/[id]/page.jsx\nexport default async function Page({params}) {\n  const {id} = await params\n  return <Product id={id}/>\n}",
    prompt: "Why await the route parameters?",
    walkthrough: "The page consumes the resolved parameter object before extracting the product identifier and rendering its detail component.",
    question: "What should happen for an unknown ID?",
    answer: "Validate the parameter and return a missing-resource response if lookup fails."
  },
  "7-nested-routing": {
    diagram: ["split","Account layout","Profile","Billing"],
    format: "Next.js · JSX",
    scene: "An account rail persists between profile and billing pages.",
    code: "// app/account/layout.jsx\nexport default function Account({children}) {\n  return <><AccountNav/>{children}</>\n}",
    prompt: "How would you add billing below account?",
    walkthrough: "Place a billing page in the account directory. Its output appears in the same shared navigation wrapper.",
    question: "How does a child reach the shell?",
    answer: "The router supplies the matching descendant through the layout's children slot."
  },
  "7-layouts-and-templates": {
    diagram: ["compare","Shared layout","Keep state","New template key","Remount step"],
    format: "Next.js · JSX",
    scene: "A survey resets its local animation as the active step changes.",
    code: "// app/survey/template.jsx\nexport default function Step({children}) { return <FadeIn>{children}</FadeIn> }",
    prompt: "Why does the animation replay?",
    walkthrough: "A new template instance mounts its children on the relevant navigation, starting their local effects again.",
    question: "Why use a template here?",
    answer: "Templates receive new keys on relevant navigations and remount their subtree. Shared layouts preserve state."
  },
  "7-server-components": {
    diagram: ["flow","Database","Server read","Book titles","Rendered list"],
    format: "Next.js · JSX",
    scene: "A library renders titles without shipping its database client.",
    code: "export default async function Books() {\n  const books = await db.book.findMany()\n  return books.map(b => <p key={b.id}>{b.title}</p>)\n}",
    prompt: "Why can the component await the database directly?",
    walkthrough: "It runs in the server environment and returns rendered elements after the read without a browser-side loading effect.",
    question: "Where should click state live?",
    answer: "A small Client Component can own interaction while data reads stay server-side."
  },
  "7-client-components": {
    diagram: ["flow","Client boundary","Button mounts","User clicks","Print dialog"],
    format: "Next.js · JSX",
    scene: "A print button needs browser access on click. The surrounding report stays on the server.",
    prompt: "When is print actually invoked?",
    walkthrough: "The arrow function delays the browser call until the click. Evaluating it while rendering could fail during prerendering.",
    question: "Is window safe at module initialization?",
    answer: "Client components may be prerendered. Access browser APIs in an event or effect."
  },
  "7-server-actions": {
    diagram: ["flow","Bookmark click","Server action","Check access","Save article"],
    format: "JavaScript",
    scene: "A signed-in reader bookmarks an article through a server mutation.",
    code: "'use server'\nexport async function bookmark(id) {\n  const user = await requireUser()\n  await saveAllowedArticle(user.id,id)\n}",
    prompt: "How is the bookmark owner selected?",
    walkthrough: "The server derives the account from the authenticated session. The client only supplies the requested article identifier.",
    question: "Why check permissions inside the action?",
    answer: "Callers control arguments. Verify identity, input and resource access on every invocation."
  },
  "7-route-handlers": {
    diagram: ["exchange","Monitor","Route handler","GET /status","200 · Healthy JSON"],
    format: "JavaScript",
    scene: "A monitoring tool reads a health endpoint without loading a page.",
    code: "// app/status/route.js\nexport function GET() { return Response.json({healthy:true}) }",
    prompt: "Why name the export GET?",
    walkthrough: "The route handler convention dispatches requests by their HTTP method. Response.json supplies a serialized payload and content type.",
    question: "How is a handler different from a page?",
    answer: "It returns an HTTP response that non-UI clients can consume directly."
  },
  "7-middleware-and-request-interception": {
    diagram: ["decision","Dashboard request","Session cookie?","Verify session","Redirect to login"],
    format: "JavaScript",
    scene: "A request filter redirects readers missing a session before opening a private dashboard.",
    code: "function gate(req) {\n  if (!req.cookies.has('session'))\n    return Response.redirect(new URL('/login',req.url))\n}",
    prompt: "How is the redirect destination built?",
    walkthrough: "Resolving a fixed login path against a trusted request origin creates an absolute destination and avoids arbitrary redirect targets.",
    question: "Is cookie presence proof of identity?",
    answer: "A cookie can be invalid or expired. Protected reads must verify sessions and permissions."
  },
  "7-data-fetching": {
    diagram: ["diamond","Dashboard","Get profile","Get items","Render both results"],
    format: "JavaScript",
    scene: "A dashboard starts inventory and profile reads together. Neither depends on the other's result.",
    prompt: "Why can parallel reads reduce latency?",
    walkthrough: "Both operations start before awaiting. With independent resources the wait approaches the slower request rather than their sum.",
    question: "When should reads be sequential?",
    answer: "Wait when the second request needs an identifier or authorization decision from the first."
  },
  "7-caching-and-revalidation": {
    diagram: ["flow","Save headline","Commit write","Invalidate /news","Refresh listing"],
    format: "JavaScript",
    scene: "After a headline change the editor invalidates the listing so later visits see the update.",
    code: "import { revalidatePath } from 'next/cache'\nawait updateHeadline(id,title)\nrevalidatePath('/news')",
    prompt: "What scope is refreshed here?",
    walkthrough: "The path identifies the news page for revalidation. A separate detail path may require its own invalidation.",
    question: "Why invalidate after the write?",
    answer: "Refreshing earlier could cache the previous value again. Check other routes that reuse the record."
  },
  "7-metadata-and-seo": {
    diagram: ["split","Exhibit metadata","Title","Description","Browser tab","Page summary"],
    format: "JavaScript",
    scene: "A museum supplies a searchable title and description for its exhibit.",
    code: "export const metadata = {\n  title:'Bronze Gallery',\n  description:'Visit the bronze collection.'\n}",
    prompt: "Where do these values appear?",
    walkthrough: "The framework uses metadata to generate document head information that browsers and crawlers can interpret.",
    question: "When would dynamic metadata help?",
    answer: "A shared route serving many exhibits can derive titles and canonical URLs from each record."
  },
  "7-image-optimization": {
    diagram: ["flow","800 × 500","Reserve 8:5","Fetch photo","Fill space"],
    format: "Next.js · JSX",
    scene: "A gallery reserves space before downloading a photograph.",
    code: "<Image src=\"/bay.jpg\" alt=\"Boats\" width={800} height={500}/>",
    prompt: "What aspect ratio does the sample reserve?",
    walkthrough: "Eight hundred by five hundred simplifies to eight by five. Responsive width can change without losing that ratio.",
    question: "Why specify dimensions when CSS controls size?",
    answer: "Intrinsic aspect ratio allows the browser to reserve space and reduce layout movement."
  },
  "7-font-optimization": {
    diagram: ["flow","Choose Inter","Latin subset","Font class","Article text"],
    format: "Next.js · JSX",
    scene: "A multilingual blog applies a selected font to Latin articles.",
    code: "import { Inter } from 'next/font/google'\nconst face = Inter({subsets:['latin']})\nconst article = <article className={face.className}>{body}</article>",
    prompt: "How does the class reach descendants?",
    walkthrough: "The generated class applies font styling to the article. Descendants inherit its family unless they override it.",
    question: "How can fonts shift layout?",
    answer: "Different glyph metrics change wrapping. Test slow loads with a compatible fallback."
  },
  "7-streaming": {
    diagram: ["split","Travel page","Itinerary","Fare lookup","Show now","Stream later"],
    format: "Next.js · JSX",
    scene: "A travel page displays the itinerary while live fares load.",
    code: "<><Itinerary/><Suspense fallback={<p>Checking fares…</p>}><Fares/></Suspense></>",
    prompt: "What reaches the reader first?",
    walkthrough: "The itinerary and fallback can appear before fares resolve. The completed fare region then replaces its placeholder.",
    question: "Where should the slow read occur?",
    answer: "Inside the suspended subtree. Awaiting it before returning the boundary blocks the initial shell."
  },
  "7-loading-and-error-handling": {
    diagram: ["decision","Report segment","Render failed?","Retry boundary","Show report"],
    format: "Next.js · JSX",
    scene: "A failed report offers a retry while navigation remains usable.",
    code: "// app/reports/error.jsx\n'use client'\nexport default function Failure({reset}) {\n  return <button onClick={reset}>Retry report</button>\n}",
    prompt: "What does the retry button do?",
    walkthrough: "Reset asks the framework to render the affected segment again. Persistent failures still require a usable fallback.",
    question: "What distinguishes loading and failure?",
    answer: "Pending work needs a temporary fallback. A thrown render error needs a recovery boundary."
  },
  "7-internationalization": {
    diagram: ["merge","Amount · 123456","en-IN · INR","Intl formatter","₹1,23,456.00"],
    format: "JavaScript",
    scene: "A shop formats one stored amount according to its visitor's locale.",
    code: "new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(123456)",
    prompt: "What does the locale control?",
    walkthrough: "It selects conventions such as digit grouping. The currency code separately identifies which monetary unit to display.",
    question: "Why include locale in cache identity?",
    answer: "Otherwise one visitor may receive markup formatted for a different language."
  },
  "7-deployment": {
    diagram: ["flow","Source files","Build","Start server","Production check"],
    format: "Shell",
    scene: "A team checks a production build before accepting traffic.",
    code: "npm run build\nnpm run start",
    prompt: "Why test a production build?",
    walkthrough: "It exercises optimized assets, compiled routes and deployment settings that may differ from development behavior.",
    question: "Can every app run on static hosting?",
    answer: "Request-time rendering and server actions require a compatible server. Static hosts can serve prebuilt output."
  },

  // Rendering Strategies
  "8-csr": {
    diagram: ["flow","HTML shell","Load JS","Fetch account","Dashboard"],
    format: "React · JSX",
    scene: "A private dashboard builds its UI in the browser after account data loads.",
    code: "const root = createRoot(document.getElementById('app'))\nroot.render(<Dashboard/>)",
    prompt: "What does createRoot attach to?",
    walkthrough: "React takes responsibility for the selected DOM container and schedules rendering of its component tree there.",
    question: "What can delay useful content?",
    answer: "The browser may need to download JavaScript, execute it and fetch data before rendering."
  },
  "8-ssr": {
    diagram: ["exchange","Browser","Server","Request event","Rendered HTML"],
    format: "React · JSX",
    scene: "A server sends an event heading in the initial response before browser scripts start.",
    code: "const html = renderToString(<Event title=\"Design Day\"/>)\nres.send(html)",
    prompt: "What is returned by renderToString?",
    walkthrough: "A string containing initial markup. The server includes it in the response and supplies the matching client entry separately.",
    question: "Why might a visible button be unresponsive?",
    answer: "HTML has no attached React handlers yet. Hydration connects interactive behavior."
  },
  "8-ssg": {
    diagram: ["flow","Guide source","Build HTML","Static host","Many readers"],
    format: "React · JSX",
    scene: "A documentation build publishes one HTML file reused across visits.",
    code: "const html = renderToStaticMarkup(<Guide/>)\nawait writeFile('dist/guide.html',html)",
    prompt: "When does the rendering cost occur?",
    walkthrough: "Build-time code writes the page once. Each visit reads the artifact without running the component again.",
    question: "When does new source content appear?",
    answer: "Regeneration or a new deployment must replace the stored artifact."
  },
  "8-isr": {
    diagram: ["cycle","Serve page","Window expires","Next request","Regenerate page"],
    format: "JavaScript",
    scene: "A product page permits regeneration after sixty seconds.",
    code: "export async function getStaticProps() {\n  return {props:{item:await readItem()}, revalidate:60}\n}",
    prompt: "What does the interval permit?",
    walkthrough: "The generated artifact can be reused within the window. Later regeneration replaces it after a successful render.",
    question: "Is freshness guaranteed at sixty seconds?",
    answer: "A later request can trigger background regeneration while still receiving the old page."
  },
  "8-rsc": {
    diagram: ["flow","Article source","Server component","RSC payload","React tree"],
    format: "React · JSX",
    scene: "A parser reads article text on the server while other controls remain interactive.",
    code: "async function Article({slug}) {\n  const text = await readArticle(slug)\n  return <article>{text}</article>\n}",
    prompt: "Which work stays on the server?",
    walkthrough: "Reading and parsing the article can remain server-only. The resulting text still becomes part of the rendered output.",
    question: "How does this differ from HTML alone?",
    answer: "The component payload combines rendered server results with client references. HTML can also be generated for first paint."
  },
  "8-hydration": {
    diagram: ["merge","Server markup","Client component","Match initial state","Attach handlers"],
    format: "React · JSX",
    scene: "A clock uses the same initial timestamp on server and client to avoid mismatches.",
    code: "hydrateRoot(document.getElementById('root'),\n  <Clock initial={window.initialTime}/>)",
    prompt: "Why use hydrateRoot instead of createRoot?",
    walkthrough: "Hydration expects existing server markup and connects the matching React tree rather than replacing that initial content.",
    question: "Why avoid reading the clock twice?",
    answer: "The browser renders later or in another time zone. Use serialized initial data until hydration finishes."
  },
  "8-streaming": {
    diagram: ["flow","Search request","Ready shell","Send first bytes","Stream results"],
    format: "React · JSX",
    scene: "A search server sends a ready shell and streams delayed sections.",
    code: "const output = renderToPipeableStream(<Search/>, {\n  onShellReady() { output.pipe(res) }\n})",
    prompt: "What does shell readiness mean?",
    walkthrough: "Content outside pending boundaries can be sent. The server can pipe later chunks as suspended work resolves.",
    question: "Why might a client receive everything at once?",
    answer: "A proxy or compression layer may buffer chunks. Inspect timing along the response path."
  },
  "8-partial-prerendering": {
    diagram: ["diamond","Product page","Static description","Live personal cart","Complete storefront"],
    format: "React · JSX",
    scene: "A product shell is reusable while a personal cart resolves per visitor.",
    code: "<><ProductDescription/><Suspense fallback={<CartPlaceholder/>}><PersonalCart/></Suspense></>",
    prompt: "Which section requires request context?",
    walkthrough: "The personal cart depends on visitor identity. Its placeholder allows the public product description to be prepared independently.",
    question: "Does a boundary alone enable partial prerendering?",
    answer: "Framework support and configuration are needed. Verify cached output excludes private content."
  },
  "8-spa": {
    diagram: ["cycle","Open message","Push URL","Render message","Back · restore"],
    format: "JavaScript",
    scene: "A mail client updates the URL and changes the message without a reload.",
    code: "history.pushState({id:8},'','/mail/8')\nrenderMessage(8)\nwindow.onpopstate = () => renderFromURL(location.href)",
    prompt: "What does pushState leave to the application?",
    walkthrough: "It records the URL and history state without loading another document. The application must update the visible message itself.",
    question: "Why handle popstate?",
    answer: "Back and forward change the active history entry. The view must follow the restored URL."
  },
  "8-mpa": {
    diagram: ["exchange","Browser","Help host","Follow return link","New HTML document"],
    format: "HTML",
    scene: "A help center uses ordinary links to navigate between independent documents.",
    code: "<a href=\"/help/returns.html\">Return policy</a>",
    prompt: "Which browser behavior comes for free?",
    walkthrough: "A native link requests the target document and creates a history entry. Browser navigation works without a client routing library.",
    question: "What state survives a new document?",
    answer: "URLs and durable storage persist. In-memory variables generally need reconstruction."
  },
  "8-hybrid-rendering": {
    diagram: ["merge","Cached article","Private bookmarks","Combined page"],
    format: "React · JSX",
    scene: "A public article loads separately from a reader's private bookmarks.",
    code: "<><CachedArticle slug={slug}/><ClientBookmarks articleId={id}/></>",
    prompt: "Why can this reduce server work?",
    walkthrough: "Many visitors share the same article payload. Only the smaller personalized portion needs separate data for each visitor.",
    question: "How do you choose the rendering boundary?",
    answer: "Separate by freshness and audience. Public output can be shared while personal data requires access checks."
  },

  // Three.js and Interactive Development
  "9-webgl": {
    diagram: ["flow","Canvas","WebGL context","Set color","Clear frame"],
    format: "JavaScript",
    scene: "A product configurator clears a graphics canvas before drawing each frame.",
    code: "const gl = canvas.getContext('webgl2')\nif (gl) {\n  gl.clearColor(0.1,0.2,0.3,1)\n  gl.clear(gl.COLOR_BUFFER_BIT)\n}",
    prompt: "What result should the clear operation produce?",
    walkthrough: "ClearColor sets the background values. Clearing the color buffer fills the drawing surface before geometry is rendered.",
    question: "Why check the context?",
    answer: "Device or browser settings may prevent creation. Offer a static preview when acceleration is unavailable."
  },
  "9-webgpu": {
    diagram: ["decision","Request adapter","GPU available?","Request device","Fallback view"],
    format: "JavaScript",
    scene: "A visualization requests a GPU device for parallel calculations before enabling a dense particle view.",
    code: "const adapter = await navigator.gpu?.requestAdapter()\nconst device = await adapter?.requestDevice()\nif (!device) showFallback()",
    prompt: "What is the difference between an adapter and a device?",
    walkthrough: "The adapter represents available hardware capabilities. A requested device supplies the resources and queue used for GPU work.",
    question: "Why check for an adapter after detecting the API?",
    answer: "An exposed interface does not guarantee a suitable GPU or device is available."
  },
  "9-scene-camera-and-renderer": {
    diagram: ["merge","Scene + cube","Camera at z = 4","Renderer","Canvas frame"],
    format: "Three.js",
    scene: "A furniture preview needs a visible cube, a viewpoint and a renderer to paint the canvas.",
    code: "const scene = new THREE.Scene()\nconst camera = new THREE.PerspectiveCamera(50,1,0.1,100)\ncamera.position.z = 4\nscene.add(new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshNormalMaterial()))\nrenderer.render(scene,camera)",
    prompt: "How does the box reach the screen?",
    walkthrough: "The scene owns the mesh, the camera frames the origin from positive Z and the renderer draws that view.",
    question: "Why might the cube be invisible?",
    answer: "Check camera direction, clipping planes, object position and canvas dimensions before changing materials."
  },
  "9-geometry": {
    diagram: ["fan","Unit box geometry","Tall carton","Wide box","Small cube"],
    format: "Three.js",
    scene: "A shelf planner reuses one unit box for many cartons. Individual meshes scale it to different sizes.",
    prompt: "What shape is created initially?",
    walkthrough: "The constructor defines a unit cube in local coordinates. Mesh transforms later place and resize it in the scene.",
    question: "What happens if you edit the shared positions?",
    answer: "Every mesh using the geometry changes. Clone it before altering only one carton."
  },
  "9-materials": {
    diagram: ["compare","Low roughness","Sharp highlight","High roughness","Soft reflection"],
    format: "Three.js",
    scene: "A store previews matte and polished finishes on the same chair geometry.",
    prompt: "What does the value 0.6 control?",
    walkthrough: "Roughness ranges from smooth to rough. A value above the midpoint produces broader highlights under suitable lighting.",
    question: "How does roughness affect highlights?",
    answer: "Higher roughness spreads reflections over a wider range of directions, softening highlights under the same lighting."
  },
  "9-textures": {
    diagram: ["merge","Wood texture","Door UVs","Material map","Wooden door"],
    format: "Three.js",
    scene: "A cabinet viewer maps wood grain onto a door. Its UV coordinates determine the grain's orientation.",
    prompt: "When is the wood image usable?",
    walkthrough: "The loader returns a texture before the image finishes loading. Attach it to the material and redraw when the resource is ready.",
    question: "Why can colors look washed out?",
    answer: "Color textures need the appropriate color space. Normal and roughness maps represent numeric data and require different handling."
  },
  "9-lighting": {
    diagram: ["flow","Sun position","Light direction","Surface normal","Lit face"],
    format: "Three.js",
    scene: "A solar study changes the direction of sunlight across a building model.",
    prompt: "What determines the direction of the sunlight?",
    walkthrough: "The light points from its world position toward its target. Changing that relationship changes the direction of cast shadows.",
    question: "Does moving a directional light farther away dim it?",
    answer: "Its intensity is independent of distance. The position relative to the target determines direction."
  },
  "9-shadows": {
    diagram: ["flow","Light casts","Box blocks","Shadow map","Floor receives"],
    format: "Three.js",
    scene: "A floating box looks grounded when the floor receives its shadow.",
    prompt: "Which objects need shadow flags?",
    walkthrough: "Enable rendering of shadow maps, let the light and box cast shadows and configure the floor to receive them.",
    question: "Why might a shadow still be missing?",
    answer: "Check the light's shadow camera bounds, enabled shadow map and receiver flag on the floor."
  },
  "9-mesh": {
    diagram: ["merge","Geometry","Material","Mesh","Scene"],
    format: "Three.js",
    scene: "A catalog shares a chair model but moves each displayed instance independently.",
    prompt: "Why does creating geometry alone show nothing?",
    walkthrough: "The mesh combines its surface information with a material. Adding it to the scene makes it available during rendering.",
    question: "What belongs on the mesh rather than geometry?",
    answer: "Local position, rotation and scale describe this object's transform while the geometry can remain shared."
  },
  "9-raycasting": {
    diagram: ["flow","Pointer","Cast ray","Sort hits","Nearest product"],
    format: "Three.js",
    scene: "A showroom highlights the nearest product under a pointer.",
    prompt: "Which intersection is selected?",
    walkthrough: "Recursive testing includes descendants. Hits are sorted by distance and the first entry is nearest, if any object was hit.",
    question: "Why normalize against canvas bounds?",
    answer: "Ray construction uses normalized device coordinates. Page coordinates must account for canvas size, offset and inverted vertical direction."
  },
  "9-orbitcontrols": {
    diagram: ["cycle","Drag pointer","Orbit camera","Apply damping","Draw preview"],
    format: "Three.js",
    scene: "A shopper rotates a model and zooms into its stitching with inertial motion.",
    prompt: "What binds input to the preview?",
    walkthrough: "The controls listen on the renderer's canvas and change the supplied camera around their target.",
    question: "Why call update during animation with damping?",
    answer: "After the pointer stops, controls continue integrating residual motion until the camera settles."
  },
  "9-gltf-and-glb-models": {
    diagram: ["flow","chair.glb","GLTF loader","Scene graph","Room preview"],
    format: "Three.js",
    scene: "A room designer loads a chair with nested parts, materials and transforms.",
    prompt: "What does the loader promise resolve to?",
    walkthrough: "A glTF result containing a default scene and possibly animations or additional scenes. The example attaches its default root.",
    question: "Why add the returned scene instead of only the first child?",
    answer: "A model can contain multiple meshes and parent transforms. Keeping the hierarchy preserves assembly and placement."
  },
  "9-shaders-and-glsl": {
    diagram: ["flow","Local vertex","Model view","Projection","Clip space"],
    format: "GLSL",
    scene: "A custom vertex shader projects every terrain vertex into clip space.",
    prompt: "Why give the position a fourth coordinate of one?",
    walkthrough: "A homogeneous point participates in translation as well as rotation and scale before projection.",
    question: "Why multiply in this order?",
    answer: "The model-view transform places a local vertex in camera space. Projection then maps it into homogeneous clip coordinates."
  },
  "9-particle-systems": {
    diagram: ["merge","Particle buffer","Points material","One Points object","Snow field"],
    format: "Three.js",
    scene: "A snow effect draws thousands of flakes as points sharing a buffer.",
    prompt: "How many objects must represent the flakes?",
    walkthrough: "A single Points object can process many vertex positions together, reducing separate object and draw overhead.",
    question: "What must change after editing positions on the CPU?",
    answer: "Mark the position attribute for upload so the renderer sends the modified buffer to the GPU."
  },
  "9-physics-engines": {
    diagram: ["cycle","Physics step","Body pose","Sync mesh","Render frame"],
    format: "Three.js",
    scene: "A rolling ball copies its simulated pose to a visible sphere after each physics step.",
    prompt: "Why copy the quaternion as well as position?",
    walkthrough: "Translation moves the center, while the quaternion reproduces the simulated orientation without converting to Euler angles.",
    question: "Why use a fixed simulation step?",
    answer: "A consistent integration interval reduces frame-rate-dependent motion. Interpolate poses between steps for smooth display."
  },
  "9-post-processing": {
    diagram: ["flow","Scene render","Image buffer","Bloom pass","Neon glow"],
    format: "Three.js",
    scene: "A neon sign first renders normally and then receives bloom in an image pass.",
    prompt: "Which pass supplies the initial image?",
    walkthrough: "The render pass draws the scene and camera view. The bloom pass consumes that image to spread bright highlights.",
    question: "Why can pass order change the picture?",
    answer: "Each stage consumes earlier output. Tone mapping before bloom can remove bright values used for its threshold."
  },
  "9-react-three-fiber": {
    diagram: ["cycle","Frame callback","Read delta","Rotate mesh","Draw frame"],
    format: "Three.js",
    scene: "A museum spins a model at the same speed on 60 Hz and 120 Hz displays.",
    prompt: "How far does the model rotate in one second?",
    walkthrough: "The accumulated frame deltas total about one second. Adding each delta yields about one radian of rotation.",
    question: "Why multiply rotation by delta time?",
    answer: "Delta is elapsed time in seconds. Scaling by it keeps angular velocity independent of frame count."
  },
  "9-drei": {
    diagram: ["split","Cached GLB","Clone A","Clone B","Room one","Room two"],
    format: "Three.js",
    scene: "A catalog reuses a loaded chair asset in several rooms.",
    prompt: "What does useGLTF return?",
    walkthrough: "The hook supplies the loaded asset, including the scene graph. Render it using an appropriate object component inside the canvas.",
    question: "Why can't the same scene object appear under two parents?",
    answer: "A scene node has one parent at a time. Clone the hierarchy for each placement while sharing safe resources."
  },
  "9-gsap": {
    diagram: ["flow","Start · 0 rad","Tween · 1 s","End · π rad"],
    format: "Three.js",
    scene: "A selected product turns half a revolution over one second.",
    prompt: "Why target the rotation object?",
    walkthrough: "The tween changes its Y angle continuously toward pi radians. A starting angle of zero produces a half turn.",
    question: "How do you prevent competing rotations?",
    answer: "Keep a reference to the active tween and replace or cancel it before starting another on the same property."
  },
  "9-motion-framer-motion": {
    diagram: ["flow","Mount panel","Opacity 0","Fade in","Opacity 1"],
    format: "JSX",
    scene: "A confirmation panel fades into view once the server accepts an order.",
    prompt: "What changes between initial and animate?",
    walkthrough: "Opacity starts at zero and progresses toward one when the element enters, leaving layout dimensions intact.",
    question: "How do you animate removal?",
    answer: "Keep the exiting element mounted during its exit animation using a presence manager and a stable key."
  },
  "9-3d-performance-optimization": {
    diagram: ["compare","Many meshes","Many draw calls","Instanced mesh","Shared draw call"],
    format: "Three.js",
    scene: "A city viewer compares draw calls before and after instancing repeated windows.",
    prompt: "When should the counter be sampled?",
    walkthrough: "Read it after rendering equivalent frames at the same viewpoint. Compare draw submissions across representative scenes.",
    question: "Why measure frame time as well as calls?",
    answer: "Reducing submission overhead may leave costly shading or pixel fill unchanged. Check the actual bottleneck."
  },
  "9-ar-and-vr": {
    diagram: ["decision","XR supported?","Offer AR session","Screen preview"],
    format: "JavaScript",
    scene: "A museum enables an immersive preview only on devices supporting an AR session.",
    code: "const ok = await navigator.xr?.isSessionSupported('immersive-ar')\narButton.hidden = !ok",
    prompt: "What does the optional access accomplish?",
    walkthrough: "If the XR interface is absent the test produces no supported session and the entry button stays hidden.",
    question: "Why wait for an explicit user action?",
    answer: "Immersive sessions need user consent and an appropriate context. Capability detection alone grants no permission."
  },

  // State Management
  "10-local-state": {
    diagram: ["cycle","Closed panel","Toggle","Open panel","Toggle again"],
    format: "JavaScript",
    scene: "Each help accordion remembers whether its own answer is expanded.",
    code: "const [open,setOpen] = useState(false)\nconst toggle = () => setOpen(v => !v)",
    prompt: "How does the toggle avoid stale reads?",
    walkthrough: "The functional setter receives the latest pending boolean, so two queued toggles restore the original value.",
    question: "When should this state move to the parent?",
    answer: "A rule allowing only one open panel requires coordination across siblings."
  },
  "10-global-state": {
    diagram: ["split","Shared cart","Header badge","Checkout total"],
    format: "JavaScript",
    scene: "A cart badge in the header and a checkout page read the same store.",
    code: "const count = useSelector(s => s.cart.items.length)",
    prompt: "Which data does the badge consume?",
    walkthrough: "The selector returns the number of line items. To show total units instead, sum each line's quantity.",
    question: "Why subscribe only to length?",
    answer: "Changes to unrelated fields should not rerender a badge whose displayed value is unchanged."
  },
  "10-server-state": {
    diagram: ["split","Pricing screen","Query cache","Local notes","Refresh quote","Preserve draft"],
    format: "JavaScript",
    scene: "A pricing dashboard refreshes server-owned quotes while preserving unsaved user notes.",
    code: "const quote = useQuery({queryKey:['quote',id],queryFn:() => readQuote(id)})",
    prompt: "What separates quotes for different symbols?",
    walkthrough: "Each symbol identifier participates in the query key, giving the cache a distinct record for every quote.",
    question: "Why separate edits from cached data?",
    answer: "A background refresh could overwrite a draft. Keep local edits until successful submission."
  },
  "10-url-state": {
    diagram: ["flow","Shared URL","Read sort key","Validate choice","Sorted list"],
    format: "JavaScript",
    scene: "A shopper shares a product list with the chosen sort order encoded in its URL.",
    prompt: "How does a shared link restore sorting?",
    walkthrough: "The encoded query parameter travels with the link. When absent, the nullish fallback chooses date order.",
    question: "How should invalid sort keys be handled?",
    answer: "Check against supported options and use a safe default so malformed links remain usable."
  },
  "10-context-api": {
    diagram: ["flow","Theme provider","Context","Toolbar","Nested controls"],
    format: "JSX",
    scene: "A theme toggle updates nested controls through their closest provider.",
    code: "const Theme = createContext('light')\nconst tree = <Theme.Provider value={mode}><Toolbar/></Theme.Provider>",
    prompt: "Which theme wins inside a nested provider?",
    walkthrough: "The closest matching provider above the consumer supplies its value regardless of more distant defaults.",
    question: "What causes consumers to update?",
    answer: "React compares provider values by identity. New object literals can trigger updates even when their fields are unchanged."
  },
  "10-redux": {
    diagram: ["merge","State · 0","Action · add","Reducer","State · 1"],
    format: "JavaScript",
    scene: "A counter derives its next value from the current number and an action.",
    prompt: "How is a first action handled?",
    walkthrough: "Undefined state takes the default zero. An add action returns one while other actions preserve the input.",
    question: "Why must reducers handle unknown actions?",
    answer: "Multiple reducers can receive the same action. Each returns its previous state when it has nothing to change."
  },
  "10-redux-toolkit": {
    diagram: ["flow","Dispatch add","Slice reducer","Update draft","New cart state"],
    format: "JavaScript",
    scene: "A shopping cart adds a product through a slice action while preserving immutable state history.",
    prompt: "What does the slice produce?",
    walkthrough: "The named reducers define state transitions and matching action creators. Dispatching an add action supplies the product as payload.",
    question: "Why can the reducer appear to mutate state?",
    answer: "Immer records changes to a draft and produces an immutable result with shared unchanged branches."
  },
  "10-zustand": {
    diagram: ["flow","Choose track","Set player ID","Selector","Update player"],
    format: "JavaScript",
    scene: "A playlist only subscribes to the selected track identifier.",
    code: "const usePlayer = create(set => ({\n  id:null, select:id => set({id})\n}))\nconst id = usePlayer(s => s.id)",
    prompt: "What makes the player update visible?",
    walkthrough: "The setter updates the selected identifier. Store subscribers whose selected result changed receive the new value.",
    question: "Why prefer a narrow selector?",
    answer: "The component can skip updates when unrelated playback settings change."
  },
  "10-mobx": {
    diagram: ["merge","Qty · 2","Price · 5","Computed total","Display 10"],
    format: "JavaScript",
    scene: "A stock panel derives its displayed value from observable quantity and price.",
    code: "const line = makeAutoObservable({\n  qty:2, price:5, get total(){ return this.qty*this.price }\n})\nautorun(() => console.log(line.total))",
    prompt: "Why does the total start at ten?",
    walkthrough: "Observable quantity two and price five feed the computed getter. Autorun reads that result immediately.",
    question: "Which changes retrigger this reaction?",
    answer: "Observable values read through the computed total become dependencies. Dispose of the reaction when it is no longer needed."
  },
  "10-jotai": {
    diagram: ["merge","Price atom","Quantity atom","Derived total atom"],
    format: "JavaScript",
    scene: "An invoice recomputes its total when either the unit price or quantity atom changes.",
    prompt: "What causes the total atom to change?",
    walkthrough: "Reading both atoms establishes dependencies. Updating either input invalidates the derived product.",
    question: "Why avoid storing a separate total?",
    answer: "A derived atom tracks input reads and prevents stale totals after independent edits."
  },
  "10-tanstack-query": {
    diagram: ["compare","Orders page 1","Cache key 1","Orders page 2","Cache key 2"],
    format: "JavaScript",
    scene: "Each page of orders receives its own query cache entry.",
    code: "useQuery({queryKey:['orders',page], queryFn:() => fetchOrders(page), staleTime:30000})",
    prompt: "What does the freshness window mean?",
    walkthrough: "Successful data remains fresh for thirty seconds. Once stale it becomes eligible for background refetch under the configured triggers.",
    question: "Why include page in the key?",
    answer: "Different pages represent different results. Reusing a key can display records for the wrong page."
  },
  "10-swr": {
    diagram: ["cycle","Show cached list","Revalidate","Refresh cache","Notify view"],
    format: "JavaScript",
    scene: "A reader sees cached page two while a request checks for newer items.",
    prompt: "What identifies the cached page?",
    walkthrough: "The full key contains the page parameter. Changing it selects a different cache entry and passes that key to the fetcher.",
    question: "Can data and an error coexist?",
    answer: "A refresh may fail while a previous successful response remains available. Indicate stale data and allow retry."
  },
  "10-state-persistence": {
    diagram: ["flow","Font size 18","Store string","Read on reload","Restore setting"],
    format: "JavaScript",
    scene: "A reading app restores a chosen font size after the browser restarts.",
    code: "localStorage.setItem('fontSize','18')\nconst size = Number(localStorage.getItem('fontSize'))",
    prompt: "Why convert the stored value?",
    walkthrough: "Local storage returns a string or null. Convert explicitly before doing numeric operations and handle a missing value separately.",
    question: "What should happen with corrupt settings?",
    answer: "Validate values and allowed ranges at load time. Fall back to a readable default."
  },
  "10-cache-invalidation": {
    diagram: ["split","Project saved","Project list","Project details","Refresh names","Refresh title"],
    format: "JavaScript",
    scene: "A renamed project needs to update both the list and its detail page.",
    code: "await saveProject(project)\nawait client.invalidateQueries({queryKey:['projects']})",
    prompt: "Which requests will match this prefix?",
    walkthrough: "Project queries whose keys begin with projects become stale. Active matching queries can refetch to display the saved change.",
    question: "What determines invalidation scope?",
    answer: "Matching key prefixes can cover lists and details that share a namespace. Include other affected keys separately."
  },
  "10-optimistic-updates": {
    diagram: ["decision","Star immediately","Save succeeds?","Keep star","Restore old state"],
    format: "JavaScript",
    scene: "A star appears instantly, then reverts if the save fails.",
    code: "const before = starred\nsetStarred(true)\ntry { await saveStar() }\ncatch { setStarred(before) }",
    prompt: "What does the saved variable preserve?",
    walkthrough: "It captures the confirmed value before the optimistic update so a failed isolated request can restore the previous display.",
    question: "What if several updates overlap?",
    answer: "A late failure can revert a newer success. Serialize changes or use request versions for reconciliation."
  },

  // Node.js
  "11-node-js-architecture": {
    diagram: ["diamond","Start API request","Read inventory","Read price","Combine results"],
    format: "Node.js",
    scene: "An API accepts other requests while waiting for a remote inventory read.",
    code: "const [stock,price] = await Promise.all([getStock(),getPrice()])",
    prompt: "How can both reads progress at once?",
    walkthrough: "Node initiates both operations before suspending the caller. Their completion callbacks are delivered as results become available.",
    question: "Why can one expensive callback slow everyone?",
    answer: "JavaScript callbacks in one isolate share the event loop. Offload sustained CPU work or yield between chunks."
  },
  "11-v8-engine": {
    diagram: ["layers","Node.js process","V8 isolate","Managed heap","Live JS objects"],
    format: "Node.js",
    scene: "A diagnostics endpoint reports the JavaScript engine version and heap limit of the running process.",
    code: "const v8 = require('node:v8')\nconsole.log(process.versions.v8,v8.getHeapStatistics().heap_size_limit)",
    prompt: "What does the heap limit describe?",
    walkthrough: "It is a bound for V8's managed heap. Native allocations and buffers can increase total process memory beyond it.",
    question: "Which part provides file operations?",
    answer: "V8 executes JavaScript. Node supplies host APIs and integrates asynchronous work through libuv."
  },
  "11-libuv": {
    diagram: ["flow","File requests","libuv pool","Disk reads","Promise results"],
    format: "Node.js",
    scene: "A thumbnail service processes multiple file reads without blocking JavaScript on each disk operation.",
    code: "const fs = require('node:fs/promises')\nconst files = await Promise.all(paths.map(p => fs.readFile(p)))",
    prompt: "How does file reading return to JavaScript?",
    walkthrough: "Node schedules the underlying operations and later settles each promise, allowing the aggregate result to preserve input order.",
    question: "Why can concurrent reads still queue?",
    answer: "Filesystem operations share a finite worker pool. Limit concurrency for large batches to control memory and queueing."
  },
  "11-event-driven-architecture": {
    diagram: ["split","Order confirmed","Sale analytics","Receipt queue"],
    format: "Node.js",
    scene: "An order service announces confirmation to local analytics and receipt listeners.",
    code: "bus.on('confirmed',recordSale)\nbus.on('confirmed',queueReceipt)\nbus.emit('confirmed',order)",
    prompt: "Which listener runs first?",
    walkthrough: "Ordinary EventEmitter listeners start in registration order. A slow synchronous listener can delay the next one.",
    question: "What happens if the process exits after emission?",
    answer: "Local events have no durable delivery. Persist required work when recovery matters."
  },
  "11-event-loop": {
    diagram: ["cycle","Loop tick","Sample delay","Record histogram","Next tick"],
    format: "Node.js",
    scene: "A reporting server measures event loop delay during expensive exports.",
    code: "const {monitorEventLoopDelay} = require('node:perf_hooks')\nconst h = monitorEventLoopDelay()\nh.enable()\nsetTimeout(() => console.log(h.percentile(99)/1e6),5000)",
    prompt: "What does the 99th percentile represent?",
    walkthrough: "Roughly ninety-nine percent of sampled delays fall at or below that threshold. The remaining tail captures unusually long waits.",
    question: "Why divide by a million?",
    answer: "The histogram reports nanoseconds. Milliseconds make the delay comparable with request latency."
  },
  "11-non-blocking-i-o": {
    diagram: ["diamond","Start email","Read template","Prepare fields","Render email"],
    format: "Node.js",
    scene: "A server starts reading a template and performs unrelated setup before awaiting the bytes.",
    code: "const pending = readFile('email.html','utf8')\nconst vars = prepareFields()\nrender(await pending,vars)",
    prompt: "Where does useful overlap occur?",
    walkthrough: "Starting the file read before preparing fields allows filesystem work to progress while JavaScript builds the substitution values.",
    question: "Does asynchronous reading make parsing nonblocking?",
    answer: "Parsing large strings still runs on the JavaScript thread unless explicitly moved elsewhere."
  },
  "11-commonjs-and-es-modules": {
    diagram: ["compare","ES module","Named import","CommonJS","require()"],
    format: "Node.js",
    scene: "A team exposes a currency helper from an ES module and loads it in another file.",
    code: "// price.mjs\nexport const cents = n => Math.round(n*100)\n// main.mjs\nimport {cents} from './price.mjs'",
    prompt: "How is the exported name resolved?",
    walkthrough: "The named import matches the module's cents export and makes that binding available to the importing module.",
    question: "How does CommonJS usually expose the same function?",
    answer: "Assign it to module.exports and load it with require. File extensions and package configuration determine module interpretation."
  },
  "11-npm-and-package-management": {
    diagram: ["flow","Lockfile","npm ci","Install graph","List packages"],
    format: "Shell",
    scene: "A build server reproduces a reviewed dependency graph from the lockfile.",
    code: "npm ci\nnpm ls --depth=0",
    prompt: "What does the second command show?",
    walkthrough: "A depth of zero lists top-level installed dependencies, useful for comparing the actual environment with declared packages.",
    question: "Why can npm ci fail after a manifest edit?",
    answer: "It requires the manifest and lockfile to agree. Update and review both before the build."
  },
  "11-file-system": {
    diagram: ["flow","config.json","Read UTF-8","JSON.parse","Config object"],
    format: "Node.js",
    scene: "A support tool reads a JSON configuration file as text before parsing.",
    code: "import {readFile} from 'node:fs/promises'\nconst config = JSON.parse(await readFile('config.json','utf8'))",
    prompt: "Why specify UTF-8?",
    walkthrough: "The read resolves to decoded text ready for the JSON parser. Without an encoding the result is a byte buffer.",
    question: "Which failures should be distinguished?",
    answer: "A missing file is an I/O error. Invalid JSON is a parsing error and needs a different diagnostic."
  },
  "11-buffers": {
    diagram: ["flow","Euro sign €","UTF-8","E2 82 AC","3 bytes"],
    format: "Node.js",
    scene: "A message service calculates the number of bytes required for a Unicode label.",
    code: "const bytes = Buffer.from('€','utf8')\nconsole.log(bytes.length) // 3",
    prompt: "What does the buffer length count?",
    walkthrough: "The euro sign encodes as three UTF-8 bytes. Buffer length measures those bytes rather than displayed symbols.",
    question: "Why can string length differ?",
    answer: "JavaScript counts UTF-16 code units. A UTF-8 payload uses a variable number of bytes per character."
  },
  "11-streams": {
    diagram: ["flow","Log stream","Gzip","File stream"],
    format: "Node.js",
    scene: "An archive job compresses a large log incrementally without buffering the whole file.",
    code: "import {pipeline} from 'node:stream/promises'\nawait pipeline(createReadStream('app.log'),createGzip(),createWriteStream('app.log.gz'))",
    prompt: "Which stage changes the data?",
    walkthrough: "The read stream supplies original bytes, gzip transforms them and the write stream stores compressed output.",
    question: "How is a slow destination handled?",
    answer: "Backpressure slows upstream consumption. Pipeline also propagates failures and coordinates cleanup."
  },
  "11-eventemitter": {
    diagram: ["flow","Register once","First event","Notify","Remove listener"],
    format: "Node.js",
    scene: "A job monitor sends one completion notification even if later updates arrive.",
    code: "const {EventEmitter} = require('node:events')\nconst bus = new EventEmitter()\nbus.once('done',notify)\nbus.emit('done',42)",
    prompt: "What happens on a second done event?",
    walkthrough: "The once listener is removed on its first invocation, preventing a second notification for that registration.",
    question: "Are listeners awaited automatically?",
    answer: "EventEmitter calls registered listeners synchronously. Returned promises require explicit error and completion handling."
  },
  "11-http-module": {
    diagram: ["exchange","Health monitor","Node server","HTTP request","JSON response · end"],
    format: "Node.js",
    scene: "A local service replies to a health request with a JSON status.",
    code: "import {createServer} from 'node:http'\ncreateServer((req,res) => {\n  res.setHeader('Content-Type','application/json')\n  res.end(JSON.stringify({ok:true}))\n}).listen(8080,'127.0.0.1')",
    prompt: "Why set a content type?",
    walkthrough: "The header declares the representation so clients can interpret the serialized body correctly rather than guessing.",
    question: "Why call end even for a short response?",
    answer: "It signals that no more body bytes are coming and lets the connection complete the message."
  },
  "11-worker-threads": {
    diagram: ["exchange","Main thread","Worker","Send image","Return resized data"],
    format: "Node.js",
    scene: "A photo service moves CPU-heavy transformations to a separate JavaScript isolate.",
    code: "import {Worker} from 'node:worker_threads'\nconst w = new Worker(new URL('./resize.mjs',import.meta.url))\nw.on('message',saveResult)\nw.postMessage(image)",
    prompt: "How does a result reach the main thread?",
    walkthrough: "The worker processes a posted message and replies through its parent port. The main thread handles the message event.",
    question: "Why pool workers?",
    answer: "Creating an isolate for every request adds startup time and memory. A bounded pool controls concurrency."
  },
  "11-child-processes": {
    diagram: ["split","Parent process","Report process","Parent I/O","Generate data","Handle requests"],
    format: "Node.js",
    scene: "A server launches a report generator in a separate process and consumes its output.",
    prompt: "Why use process.execPath?",
    walkthrough: "It launches the same Node executable as the current process. Supplying the script separately keeps arguments distinct from shell syntax.",
    question: "Which failure signals matter?",
    answer: "Listen for startup errors and inspect the exit status. Stream closure confirms that remaining output has drained."
  },
  "11-clustering": {
    diagram: ["fan","Primary process","Worker 1","Worker 2","Worker 3"],
    format: "Node.js",
    scene: "A server uses multiple processes to serve one port across available CPU cores.",
    code: "import cluster from 'node:cluster'\nimport {availableParallelism} from 'node:os'\nif (cluster.isPrimary) {\n  for (let i=0;i<availableParallelism();i++) cluster.fork()\n} else startServer()",
    prompt: "How is the process count selected?",
    walkthrough: "The primary starts workers based on available parallelism. Each worker runs the server branch and can accept connections.",
    question: "Can workers share an ordinary session map?",
    answer: "Processes have separate heaps. Use a shared store when any worker may receive the next request."
  },
  "11-environment-variables": {
    diagram: ["decision","Parse PORT","Valid integer port?","Start server","Fail early"],
    format: "Node.js",
    scene: "A deployment chooses a listening port without modifying application source.",
    code: "const port = Number(process.env.PORT ?? 3000)\nif (!Number.isInteger(port) || port<1 || port>65535) throw Error('Invalid port')",
    prompt: "Why use nullish fallback for the port?",
    walkthrough: "The default applies only when the variable is absent. Invalid supplied values still reach explicit validation.",
    question: "Why parse environment values at startup?",
    answer: "They arrive as strings. Early validation prevents partial startup with invalid configuration."
  },
  "11-error-handling": {
    diagram: ["decision","File read fails","ENOENT?","Return null","Rethrow error"],
    format: "Node.js",
    scene: "A document service turns a missing file into an empty result and propagates unexpected failures.",
    code: "try { return await readFile(path,'utf8') }\ncatch (e) {\n  if (e.code === 'ENOENT') return null\n  throw e\n}",
    prompt: "Why await inside the try block?",
    walkthrough: "Await converts a rejected file read into a throw within the active handler so it can inspect the error code.",
    question: "Why avoid catching every error as missing?",
    answer: "Permission failures and disk problems need investigation. Hiding them produces misleading results."
  },
  "11-memory-management": {
    diagram: ["compare","Short-lived data","Heap falls after GC","Retained objects","Rising baseline"],
    format: "Node.js",
    scene: "A long-lived service samples heap usage across repeated batches of requests.",
    prompt: "Which memory does heapUsed represent?",
    walkthrough: "It measures currently used V8 heap space. Also inspect external memory and resident size for buffer-heavy processes.",
    question: "Does one high reading establish a leak?",
    answer: "Temporary allocations raise usage. Look for retained growth after comparable collection cycles and inspect retaining paths."
  },
  "11-background-jobs": {
    diagram: ["flow","Order paid","Queue receipt","Worker","Send once"],
    format: "Node.js",
    scene: "A checkout queues receipt delivery so the shopper need not wait for the mail provider.",
    code: "await queue.add('receipt',{orderId},{jobId:'receipt-'+orderId})",
    prompt: "Why enqueue just the order identifier?",
    walkthrough: "It keeps the payload small. The worker retrieves required order details from the authoritative store when processing.",
    question: "Can a worker safely assume one execution?",
    answer: "Retries can repeat work after partial failure. Use durable deduplication and idempotent delivery."
  },
  "11-cron-jobs": {
    diagram: ["flow","Daily 02:15","Cron","Claim date","Run summary"],
    format: "Cron",
    scene: "A nightly summary runs at 02:15 in the scheduler's configured time zone.",
    code: "15 2 * * * /usr/bin/node /srv/summary.mjs",
    prompt: "How is the run time encoded?",
    walkthrough: "The first two fields specify minute fifteen and hour two. The remaining wildcards select every applicable day.",
    question: "Why might multiple reports appear?",
    answer: "Multiple schedulers or retries may run the same period. Claim a unique reporting date before publishing."
  },

  // Express.js
  "12-express-application-structure": {
    diagram: ["flow","Request","JSON parser","Order router","Response"],
    format: "Express",
    scene: "An Express app groups order endpoints under one router and installs parsing before routes.",
    code: "const app = express()\napp.use(express.json({limit:'100kb'}))\napp.use('/orders',ordersRouter)\napp.use(handleError)",
    prompt: "Which URLs reach the order router?",
    walkthrough: "The mount path selects requests beginning with the orders segment. Inside the router, handlers match the remaining path.",
    question: "Why is registration order important?",
    answer: "Requests pass through matching handlers in order. Parsing must happen before code that reads the body."
  },
  "12-routing": {
    diagram: ["split","Book router","/search","/:id","Search books","Find book"],
    format: "Express",
    scene: "A catalog exposes an item by identifier while preserving a dedicated search endpoint.",
    code: "router.get('/search',searchBooks)\nrouter.get('/:id',getBook)",
    prompt: "Why is the identifier a parameter?",
    walkthrough: "A single definition captures many book identifiers and exposes the matched segment through the request object.",
    question: "Why put search first?",
    answer: "An unrestricted parameter can also match the literal search segment and intercept the request."
  },
  "12-middleware": {
    diagram: ["flow","Start timer","Call next","Finish response","Record time"],
    format: "Express",
    scene: "A request timer measures the complete response rather than only the route's synchronous portion.",
    code: "app.use((req,res,next) => {\n  const start = Date.now()\n  res.on('finish',() => report(Date.now()-start))\n  next()\n})",
    prompt: "Why register a finish callback before delegation?",
    walkthrough: "Next can lead to a response immediately. Installing the listener first ensures the timing observation is ready.",
    question: "What happens if next is omitted?",
    answer: "Unless middleware sends a response or delegates an error, the request remains unfinished."
  },
  "12-request-and-response-objects": {
    diagram: ["exchange","Browser","Express","GET /items/42","JSON · id \"42\""],
    format: "Express",
    scene: "A detail endpoint reads the route identifier and serializes it as JSON.",
    prompt: "What happens for an item ending in 42?",
    walkthrough: "The path segment is normally a string. JSON serialization preserves that string unless the handler explicitly converts it.",
    question: "How do params, query and body differ?",
    answer: "Params come from matched path segments, query from URL search parameters and body from parsed request content."
  },
  "12-controllers": {
    diagram: ["decision","Find customer","Visible record?","Return JSON","404 response"],
    format: "Express",
    scene: "A controller translates a missing customer into an HTTP response while delegating lookup.",
    code: "async function show(req,res,next) {\n  try {\n    const row = await findAllowed(req.user,req.params.id)\n    return row ? res.json(row) : res.sendStatus(404)\n  } catch (e) { next(e) }\n}",
    prompt: "How does a failed lookup differ from an exception?",
    walkthrough: "A missing allowed record maps to 404. An unexpected exception is delegated to error middleware.",
    question: "Why keep business rules out of the controller?",
    answer: "A transport-independent service can serve both HTTP requests and background jobs with the same rules."
  },
  "12-services": {
    diagram: ["decision","Refund request","Paid order?","Refund once","Reject request"],
    format: "Express",
    scene: "A refund service checks policy before asking a repository to persist a refund.",
    code: "async function refund(order,repo) {\n  if (!order.paid) throw Error('Unpaid order')\n  return repo.refundOnce(order.id)\n}",
    prompt: "Which responsibility belongs to refundOnce?",
    walkthrough: "It should enforce one durable refund per eligible order even if repeated requests pass the earlier policy check.",
    question: "How can this be unit tested?",
    answer: "Inject a fake repository and assert that unpaid orders never reach persistence."
  },
  "12-models": {
    diagram: ["merge","SKU required","Price ≥ 0","Product schema","Valid document"],
    format: "Express",
    scene: "A product model enforces required SKU and nonnegative price fields on document creation.",
    code: "const product = new Schema({\n  sku:{type:String,required:true},\n  cents:{type:Number,required:true,min:0}\n})",
    prompt: "What does the schema reject?",
    walkthrough: "An absent SKU or a negative price violates the declared validation rules. Additional checks may require integer cents.",
    question: "Where should uniqueness be enforced under concurrency?",
    answer: "Use a database unique constraint or index. Two application checks can both observe availability."
  },
  "12-mvc-architecture": {
    diagram: ["flow","Controller","Load user model","Profile template","HTML view"],
    format: "Express",
    scene: "A controller loads an authorized profile and passes display fields to a template.",
    prompt: "What is passed to the template?",
    walkthrough: "The named profile view receives a user object in its render context and uses it to produce the response.",
    question: "Which layer owns formatting?",
    answer: "The view owns presentation. The controller selects data and the model represents stored information and rules."
  },
  "12-error-handling-middleware": {
    diagram: ["decision","Route error","Headers sent?","Delegate error","500 response"],
    format: "Express",
    scene: "An API sends a consistent generic error body and delegates failures after headers have been sent.",
    code: "app.use((err,req,res,next) => {\n  if (res.headersSent) return next(err)\n  res.status(500).json({error:'Request failed'})\n})",
    prompt: "Why inspect headersSent?",
    walkthrough: "An existing response cannot safely be replaced with new headers. Delegating allows the remaining error machinery to finish handling it.",
    question: "Why declare four parameters?",
    answer: "Express identifies error handlers by their signature. The leading error distinguishes them from ordinary middleware."
  },
  "12-request-validation": {
    diagram: ["decision","Read quantity","Integer 1 to 50?","Call inventory","400 response"],
    format: "Express",
    scene: "A checkout rejects fractional and out-of-range quantities before calling inventory.",
    code: "const n = req.body?.quantity\nif (!Number.isInteger(n) || n<1 || n>50) return res.sendStatus(400)",
    prompt: "Which quantities pass this guard?",
    walkthrough: "Only numeric integers from one through fifty continue. Missing bodies, fractions and numeric strings are rejected.",
    question: "Why reject coercion here?",
    answer: "Implicit conversion can accept booleans or surprising strings. A strict contract also simplifies downstream arithmetic."
  },
  "12-file-uploads": {
    diagram: ["flow","User check","Read upload","Enforce limit","Verify bytes","Re-encode","Store avatar"],
    format: "Express",
    scene: "An avatar service accepts a bounded image, verifies its actual contents and stores a re-encoded copy under a generated name.",
    code: "const upload = multer({limits:{fileSize:2_000_000,files:1}})\nrouter.post('/avatar',requireUser,upload.single('image'),verifyAndReencode)",
    prompt: "Which checks happen before image processing?",
    walkthrough: "Authentication runs first. The multipart middleware limits the number and size of files before the content verification handler.",
    question: "Why distrust a declared MIME type?",
    answer: "Clients supply it. Validate the bytes and decoded dimensions, constrain resources and isolate storage."
  },
  "12-pagination": {
    diagram: ["flow","Cursor ID","Older rows","Sort descending","First 20"],
    format: "SQL",
    scene: "An order feed retrieves twenty older records after a cursor without scanning all earlier pages.",
    code: "SELECT * FROM orders WHERE id < $1\nORDER BY id DESC LIMIT 20;",
    prompt: "Which ID should be passed to the next page?",
    walkthrough: "Use the final returned ID as the exclusive upper bound. Strict inequality avoids repeating that row.",
    question: "What makes an ID a suitable cursor?",
    answer: "A stable unique ordering provides an unambiguous continuation point. Include tie-breakers for nonunique sort fields."
  },
  "12-filtering": {
    diagram: ["merge","Trusted account","State = paid","Bound SQL query","Allowed orders"],
    format: "SQL",
    scene: "The accounts team requests only paid orders and still sees records limited to its account.",
    code: "SELECT id FROM orders\nWHERE account_id = $1 AND state = $2;",
    prompt: "What do the two placeholders represent?",
    walkthrough: "The server supplies the authorized account identifier and validated requested state as bound parameters, separating them from SQL syntax.",
    question: "Why keep the account condition separate?",
    answer: "Authorization scope comes from trusted identity. A user-selected filter must never widen it."
  },
  "12-sorting": {
    diagram: ["flow","Ledger rows","Newest first","Break ties by ID","Stable order"],
    format: "SQL",
    scene: "A ledger orders entries by time and falls back to the identifier for ties.",
    prompt: "Which record appears first for equal timestamps?",
    walkthrough: "The larger ID comes first under descending order. The second key resolves the tie predictably.",
    question: "Why include a second ordering field?",
    answer: "Identical timestamps otherwise allow rows to change relative order between page requests."
  },
  "12-rate-limiting": {
    diagram: ["decision","Request arrives","Quota left?","Call service","429 + retry delay"],
    format: "Express",
    scene: "A shared limiter returns a retry interval when an account exceeds its request budget.",
    code: "const limit = await quotas.consume(req.user.id)\nif (!limit.allowed) return res.set('Retry-After',String(limit.seconds)).sendStatus(429)",
    prompt: "How does the client know when to retry?",
    walkthrough: "The response uses status 429 and a Retry-After delay expressed in seconds, allowing cooperative clients to wait.",
    question: "Why use shared counters?",
    answer: "Separate process counters let a caller consume a fresh allowance on each instance."
  },
  "12-logging": {
    diagram: ["fan","Response finished","Request ID","Route","Status"],
    format: "Express",
    scene: "A request log records the route template, status and correlation ID after completion.",
    code: "res.on('finish',() => logger.info({\n  id:req.id,route:req.route?.path,status:res.statusCode\n}))",
    prompt: "When is the status captured?",
    walkthrough: "The finish event occurs after response data is handed off for transmission, so it sees the final status code.",
    question: "Why avoid raw URLs and bodies in logs?",
    answer: "They can contain private values. Log selected metadata and redact sensitive fields."
  },
  "12-api-documentation": {
    diagram: ["split","GET /books/{id}","Book found","Book missing","200 · Book","404 · Problem"],
    format: "OpenAPI · YAML",
    scene: "An API reference documents the successful book shape and the missing-resource response.",
    code: "paths:\n  /books/{id}:\n    get:\n      parameters:\n        - {name: id, in: path, required: true, schema: {type: string}}\n      responses:\n        '200': {description: Book found}\n        '404': {description: Missing book}",
    prompt: "What parts of this endpoint are required?",
    walkthrough: "The path parameter is mandatory. The response map documents success and missing-book cases separately.",
    question: "How do you detect documentation drift?",
    answer: "Validate actual responses against versioned schemas in integration tests and review changes alongside endpoint code."
  },

  // API Development and Communication
  "13-rest-api": {
    diagram: ["exchange","Book client","REST API","GET /api/books/42","200 · JSON book"],
    format: "JavaScript",
    scene: "A bookstore exposes a stable book URL. Readers retrieve its representation without sending an action name.",
    code: "const r = await fetch('/api/books/42',{headers:{Accept:'application/json'}})\nif (r.ok) show(await r.json())",
    prompt: "What does the client request from the resource?",
    walkthrough: "The URL identifies one book. The GET operation requests a representation and Accept signals a preference for JSON.",
    question: "What makes the request stateless?",
    answer: "Each request includes the context needed for handling. Stored resource data can still persist between requests."
  },
  "13-graphql": {
    diagram: ["split","Books query","id","title"],
    format: "GraphQL",
    scene: "A mobile catalog requests only titles and identifiers for its first screen.",
    prompt: "Which fields reach the client?",
    walkthrough: "The selection set requests only identifiers and titles. Other available fields stay outside the response unless requested.",
    question: "Why can a small response still require many queries?",
    answer: "Nested resolvers may fetch per record. Batch related lookups and measure database calls."
  },
  "13-grpc": {
    diagram: ["exchange","RPC client","Catalog","FindBook · BookRequest","BookReply"],
    format: "Protobuf",
    scene: "An internal catalog service generates typed lookup clients from its protocol definition.",
    prompt: "What do the two message types describe?",
    walkthrough: "The request message defines inputs and the reply message defines the result. The schema can generate matching client and server types.",
    question: "How do you evolve a message safely?",
    answer: "Add compatible fields using fresh numbers. Reserve deleted field numbers to avoid changing old payload meanings."
  },
  "13-soap": {
    diagram: ["layers","SOAP envelope","Message body","Track request","Shipment ID · 42"],
    format: "XML",
    scene: "A legacy shipping platform wraps a tracking lookup in an XML envelope.",
    code: "<s:Envelope xmlns:s=\"http://schemas.xmlsoap.org/soap/envelope/\">\n  <s:Body><Track xmlns=\"urn:shipping\"><Id>42</Id></Track></s:Body>\n</s:Envelope>",
    prompt: "Why declare XML namespaces?",
    walkthrough: "They distinguish envelope elements from application vocabulary so parsers can identify the intended shipping operation.",
    question: "Where do application-level failures appear?",
    answer: "A SOAP Fault in the body carries structured failure details. Clients should also handle transport errors."
  },
  "13-trpc": {
    diagram: ["flow","Client call","String schema","Resolver","Public book"],
    format: "JavaScript",
    scene: "A TypeScript client infers the result of a typed book lookup from a shared router.",
    code: "const book = publicProcedure.input(z.string()).query(({input}) => findPublicBook(input))",
    prompt: "What happens before the resolver runs?",
    walkthrough: "The input schema checks the supplied value. Only a valid string is passed to the book lookup.",
    question: "Why validate inputs despite inferred types?",
    answer: "The server can receive arbitrary network requests. Runtime parsing verifies the contract before lookup."
  },
  "13-crud-operations": {
    diagram: ["flow","POST · create","GET · read","PATCH · edit","DELETE · remove"],
    format: "HTTP",
    scene: "A notes app creates, reads, edits and archives test data through separate resource operations.",
    code: "POST /notes\nGET /notes/42\nPATCH /notes/42\nDELETE /notes/42",
    prompt: "How do these operations map to persistence?",
    walkthrough: "Creation inserts a record, retrieval reads it, patching modifies selected fields and deletion removes its public availability.",
    question: "Why distinguish PUT and PATCH?",
    answer: "PUT describes a replacement representation. PATCH applies specified changes to existing content."
  },
  "13-pagination": {
    diagram: ["cycle","Fetch page","Read cursor","Append results","Request next batch"],
    format: "JavaScript",
    scene: "A feed returns an opaque continuation token for the next batch of records.",
    code: "const url = new URL('/feed',location.origin)\nurl.searchParams.set('after',page.nextCursor)\nconst next = await fetch(url)",
    prompt: "Why treat a cursor as opaque?",
    walkthrough: "Its encoding may include several sort values or server state. Pass it back unchanged rather than assuming an offset.",
    question: "What signals the final page?",
    answer: "The contract should explicitly omit or null the continuation token. A short batch alone may be ambiguous."
  },
  "13-versioning": {
    diagram: ["split","Product API","/v1","/v2","Number price","Structured amount"],
    format: "JavaScript",
    scene: "An API changes its price field from dollars to a structured amount. Older clients stay on the prior contract.",
    code: "app.use('/v1/products',legacyProducts)\napp.use('/v2/products',newProducts)",
    prompt: "Why mount both routers at once?",
    walkthrough: "Different URL prefixes explicitly select the contract, allowing older clients to keep working during rollout.",
    question: "Which changes usually require coordinated migration?",
    answer: "Removing fields or changing meaning can break consumers. Support both contracts during a measured transition."
  },
  "13-idempotency": {
    diagram: ["decision","Retry order","Key processed?","Reuse result","Claim key + execute"],
    format: "JavaScript",
    scene: "A checkout retries a timed-out order using the original operation key.",
    code: "await fetch('/orders',{method:'POST',\n  headers:{'Idempotency-Key':operationId},body:payload\n})",
    prompt: "Why reuse the original operation ID?",
    walkthrough: "A second attempt must identify the same logical order. Generating another key could create a separate purchase.",
    question: "What must the server do with the key?",
    answer: "Atomically associate it with caller, request identity and outcome. Repeated matching attempts reuse the result."
  },
  "13-websockets": {
    diagram: ["exchange","Dashboard","Quote server","Subscribe to ACME","Live price messages"],
    format: "JavaScript",
    scene: "A trading dashboard subscribes to a price channel when a persistent connection opens.",
    code: "const socket = new WebSocket('wss://example.org/quotes')\nsocket.onopen = () => socket.send(JSON.stringify({subscribe:'ACME'}))",
    prompt: "Why send the subscription on open?",
    walkthrough: "A connecting socket cannot yet send application messages. The open event confirms the transport is ready.",
    question: "Why define an application protocol?",
    answer: "The transport provides messages but no subscription semantics. Specify types, identifiers and error responses."
  },
  "13-webhooks": {
    diagram: ["flow","Delivery event","Verify signature","Enqueue once","202 accepted"],
    format: "JavaScript",
    scene: "A shipping provider posts a delivery event. The receiver verifies the signed raw payload and queues it once.",
    code: "const event = verifyProviderSignature(rawBody,signature)\nawait inbox.enqueueOnce(event.id,event)\nres.sendStatus(202)",
    prompt: "Why acknowledge after saving the event?",
    walkthrough: "A successful response tells the sender to stop retrying. Durable acceptance prevents losing work if processing later stops.",
    question: "Why expect repeated deliveries?",
    answer: "The provider may retry when an acknowledgement is lost. A durable event ID prevents duplicate processing."
  },
  "13-server-sent-events": {
    diagram: ["exchange","EventSource","Server","Open /updates","Stream events + IDs"],
    format: "JavaScript",
    scene: "A status page receives server updates over a single long-lived HTTP response.",
    prompt: "How does the update reach the screen?",
    walkthrough: "EventSource maintains the HTTP connection and dispatches complete unnamed events to the message handler as text.",
    question: "How can a client resume after disconnecting?",
    answer: "Send event IDs and retain a replay window. The server can use Last-Event-ID to continue from a known point."
  },
  "13-polling": {
    diagram: ["cycle","Read status","Still pending","Wait 5 seconds","Poll again"],
    format: "JavaScript",
    scene: "An export screen checks status every five seconds after the prior request finishes.",
    code: "async function poll() {\n  const r = await getStatus()\n  if (r.done) return display(r)\n  setTimeout(poll,5000)\n}",
    prompt: "What stops the timer chain?",
    walkthrough: "A completed response returns before scheduling another timeout. A production version should also cancel when the view closes.",
    question: "Why avoid a fixed overlapping interval?",
    answer: "Slow responses can accumulate and arrive out of order. Schedule after completion and back off on failures."
  },
  "13-api-gateway": {
    diagram: ["split","API gateway","/books","/billing","Catalog service","Billing service"],
    format: "Nginx",
    scene: "A gateway routes requests for books and billing to independent upstreams.",
    code: "location /books/ { proxy_pass http://catalog; }\nlocation /billing/ { proxy_pass http://billing; }",
    prompt: "How is the upstream selected?",
    walkthrough: "The gateway matches the URL path prefix and forwards the request to the associated internal service.",
    question: "Which checks should remain inside services?",
    answer: "Each service must authorize access to its own resources even when the gateway verifies identity."
  },
  "13-rate-limiting": {
    diagram: ["flow","429 response","Retry-After","Delay timer","Bounded retry"],
    format: "JavaScript",
    scene: "A mobile client respects a server-provided delay before retrying a throttled read.",
    code: "if (r.status === 429) {\n  const delay = Number(r.headers.get('Retry-After') ?? 30)\n  if (Number.isFinite(delay)) setTimeout(retry,delay*1000)\n}",
    prompt: "How is a numeric delay interpreted?",
    walkthrough: "The header supplies seconds. Multiplication converts it to milliseconds for the timer, with a default for an absent header.",
    question: "What else can Retry-After contain?",
    answer: "It can be an HTTP date. Production clients should handle both formats and limit retry attempts."
  },
  "13-swagger-and-openapi": {
    diagram: ["flow","OpenAPI schema","Book type","Generate client","Check id string"],
    format: "YAML",
    scene: "A generated client uses the documented identifier type for public book records.",
    code: "components:\n  schemas:\n    Book:\n      type: object\n      required: [id]\n      properties:\n        id: {type: string}",
    prompt: "What makes a book object valid here?",
    walkthrough: "The identifier must be present and its value must be a string. Other properties are allowed unless explicitly restricted.",
    question: "How does Swagger relate to OpenAPI?",
    answer: "OpenAPI describes the contract. Swagger tools help edit, display and use that description."
  },
  "13-postman": {
    diagram: ["exchange","Postman","Test API","Get missing book","Assert HTTP 404"],
    format: "JavaScript",
    scene: "A QA collection requests a missing book and automatically checks the status.",
    prompt: "When does the collection check pass?",
    walkthrough: "The response must have status 404. An unexpected success or server error fails the named assertion.",
    question: "What should a negative test verify beyond the status?",
    answer: "Assert the error schema and stable error code, and ensure the response exposes no sensitive internal details."
  },

  // Databases and Data Management
  "14-mongodb": {
    diagram: ["layers","Order document","Embedded items","SKU + quantity"],
    format: "MongoDB",
    scene: "A store retrieves an order and its line items in one document read.",
    code: "db.orders.findOne({_id:42},{items:1,total:1})",
    prompt: "What does the second argument select?",
    walkthrough: "The projection includes items and total along with the default identifier, reducing fields returned to the application.",
    question: "When would you reference items instead of embedding?",
    answer: "Independently changing or unbounded collections can outgrow a document. Embed bounded values read together."
  },
  "14-dynamodb": {
    diagram: ["split","Parcel P42","Early event","Later event","09:00 · Sorted","14:00 · Delivered"],
    format: "JavaScript",
    scene: "A parcel tracker fetches events belonging to one shipment in timestamp order.",
    code: "const query = {TableName:'Events',\n  KeyConditionExpression:'parcelId = :id',\n  ExpressionAttributeValues:{':id':{S:'P42'}}}",
    prompt: "How does the expression find one shipment?",
    walkthrough: "Equality on the partition key restricts the query to one parcel. The placeholder supplies its typed string value.",
    question: "Why choose a parcel partition key?",
    answer: "It groups a shipment's events. A time sort key orders them without scanning unrelated parcels."
  },
  "14-firebase": {
    diagram: ["exchange","Class screen","Firestore","Listen to classes/a","Snapshot + changes"],
    format: "JavaScript",
    scene: "A live class page listens for changes to its Firestore document and unsubscribes when closed.",
    code: "const stop = onSnapshot(doc(db,'classes','a'),snap => show(snap.data()))\n// On leaving the page\nstop()",
    prompt: "What does the callback receive?",
    walkthrough: "An initial document snapshot and later updates provide the latest fields. Check existence before expecting data from a deleted document.",
    question: "Why unsubscribe explicitly?",
    answer: "An active listener keeps receiving updates and consumes resources after the screen disappears."
  },
  "14-postgresql": {
    diagram: ["decision","Insert receipt","Event ID new?","Return ID","Skip duplicate"],
    format: "SQL",
    scene: "A dispatch service inserts an event once despite repeated partner delivery.",
    code: "INSERT INTO receipts(event_id) VALUES ($1)\nON CONFLICT (event_id) DO NOTHING RETURNING event_id;",
    prompt: "How can the caller detect a repeated event?",
    walkthrough: "The successful insertion returns its ID. A conflicting insert does nothing and returns no new row.",
    question: "Which schema condition enables this conflict target?",
    answer: "A matching unique index or constraint gives PostgreSQL a way to detect duplicates atomically."
  },
  "14-mysql": {
    diagram: ["flow","EXPLAIN","Account filter","Access path","Estimated rows"],
    format: "SQL",
    scene: "A developer examines the access path used to find one customer's orders.",
    prompt: "What might a full scan indicate?",
    walkthrough: "The optimizer may lack a selective account index or may expect most rows to match. Review cardinality before adding an index.",
    question: "What do you inspect in EXPLAIN?",
    answer: "Look at the chosen key, access type and estimated rows. Compare against actual latency on representative data."
  },
  "14-sqlite": {
    diagram: ["split","Local notebook","Integer ID","Note body"],
    format: "SQL",
    scene: "An offline notebook stores entries locally in a single embedded database.",
    prompt: "What does INTEGER PRIMARY KEY provide?",
    walkthrough: "In an ordinary SQLite rowid table it aliases the row identifier, allowing an omitted key to be assigned automatically.",
    question: "When is write concurrency a concern?",
    answer: "SQLite serializes writers. Keep transactions short and consider a server database for sustained concurrent writes."
  },
  "14-redis": {
    diagram: ["decision","Cache lookup","Within 60 seconds?","Return popular IDs","Rebuild value"],
    format: "Redis",
    scene: "A catalog caches a popular result for one minute and regenerates it after expiry.",
    code: "SET catalog:popular \"[42,7]\" EX 60\nGET catalog:popular",
    prompt: "What happens sixty seconds later?",
    walkthrough: "The key expires and a subsequent read sees a miss. Application code must then rebuild or fetch the value.",
    question: "Why set expiry in the same operation?",
    answer: "A failure between separate write and expiry commands could leave stale data indefinitely."
  },
  "14-pinecone": {
    diagram: ["merge","Query vector","Support namespace","Similarity search","Top 3 matches"],
    format: "Python",
    scene: "A help center searches the support namespace for three similar articles.",
    code: "index.query(namespace=\"support\", vector=embedding, top_k=3, include_metadata=True)",
    prompt: "What does top_k control?",
    walkthrough: "It limits how many nearest matches are requested within the selected namespace. The best matches may still require relevance checks.",
    question: "Why reuse the same embedding model?",
    answer: "Stored vectors and queries must occupy a compatible space. Matching dimensions alone do not imply comparable meanings."
  },
  "14-qdrant": {
    diagram: ["flow","Query vector","Docs collection","Score points","Top 4 hits"],
    format: "Python",
    scene: "A documentation service asks for the nearest points in its article collection.",
    code: "hits = client.query_points(collection_name=\"docs\", query=vector, limit=4).points",
    prompt: "What does each returned point represent?",
    walkthrough: "A stored vector is associated with an identifier and similarity score. Optional payload fields can identify the source passage.",
    question: "What role does the collection metric play?",
    answer: "It defines how vectors are ranked. Match the metric and normalization to the embedding model."
  },
  "14-weaviate": {
    diagram: ["flow","Sea voyage","Vectorizer","Book index","3 matches"],
    format: "Python",
    scene: "A bookstore searches its configured vectorized collection with ordinary text.",
    code: "books = client.collections.get(\"Book\")\nhits = books.query.near_text(query=\"sea voyage\", limit=3)",
    prompt: "How can text be searched without a supplied vector?",
    walkthrough: "A configured text vectorizer embeds the query using the collection's compatible representation before similarity search.",
    question: "When would near-vector be preferable?",
    answer: "When the application already generates its own compatible query embeddings and needs control over preprocessing."
  },
  "14-neo4j": {
    diagram: ["flow","Advanced course","REQUIRES","Core course"],
    format: "Cypher",
    scene: "A course planner follows prerequisite relationships from a selected course.",
    prompt: "What direction does the query follow?",
    walkthrough: "The directed relationship goes from each course to its required course, returning one title pair per matching relationship.",
    question: "How do you explore indirect prerequisites?",
    answer: "Traverse a bounded variable-length path. Handle cycles and remove duplicate courses reached through several paths."
  },
  "14-elasticsearch": {
    diagram: ["flow","Hiking jacket","Analyze text","Score terms","Rank products"],
    format: "HTTP",
    scene: "A catalog ranks product descriptions containing terms related to a hiking jacket.",
    code: "GET products/_search\n{\"query\":{\"match\":{\"description\":\"hiking jacket\"}}}",
    prompt: "How do matches get ordered?",
    walkthrough: "The search engine analyzes the phrase into terms and scores candidate documents using the field's configured similarity rules.",
    question: "Why use match rather than term for full text?",
    answer: "Match analyzes query text using field analysis. Exact term queries suit keyword identifiers."
  },
  "14-opensearch": {
    diagram: ["split","Log index","Status 200","Status 404","Count OK","Count missing"],
    format: "HTTP",
    scene: "An operations dashboard groups recent service logs by status code.",
    code: "GET logs/_search\n{\"size\":0,\"aggs\":{\"codes\":{\"terms\":{\"field\":\"status\"}}}}",
    prompt: "What is a bucket in this example?",
    walkthrough: "Each selected status value groups matching indexed records and reports their count. Check bucket limits when many distinct values exist.",
    question: "Why set size to zero?",
    answer: "Only aggregate buckets are needed. Omitting individual hits reduces response size."
  },
  "14-prisma": {
    diagram: ["flow","Post table","Published only","Pick id + title","Typed results"],
    format: "JavaScript",
    scene: "A typed query fetches only identifiers and titles for published posts.",
    code: "const posts = await prisma.post.findMany({\n  where:{published:true}, select:{id:true,title:true}\n})",
    prompt: "Which posts are selected?",
    walkthrough: "The where clause excludes unpublished posts. The select clause then narrows each returned object to its public identifier and title.",
    question: "Why request a projection?",
    answer: "It limits data transferred and makes accidental exposure of unrelated columns less likely."
  },
  "14-sequelize": {
    diagram: ["flow","Ticket model","State = open","SQL filter","Ticket instances"],
    format: "JavaScript",
    scene: "A help desk uses an ORM to load open tickets without handwritten SQL.",
    prompt: "What is the ORM translating?",
    walkthrough: "A JavaScript equality condition becomes a database predicate. The result contains model instances representing the matching open rows.",
    question: "What risk comes from loading every matching row?",
    answer: "Response size and memory grow with the queue. Apply a deterministic order and a page limit."
  },
  "14-mongoose": {
    diagram: ["decision","Trim title","Nonempty title?","Create book","Validation error"],
    format: "JavaScript",
    scene: "A library validates a required title before saving a book document.",
    code: "const Book = model('Book',new Schema({\n  title:{type:String,required:true,trim:true}\n}))\nawait Book.create({title:'Dune'})",
    prompt: "Why apply trimming during creation?",
    walkthrough: "Removing surrounding whitespace normalizes stored titles. Whitespace-only input becomes empty and fails required-string validation.",
    question: "Does a required field guarantee uniqueness?",
    answer: "It checks presence. Enforce uniqueness with an appropriate database index."
  },
  "14-drizzle": {
    diagram: ["flow","Books table","Select title","Typed rows"],
    format: "JavaScript",
    scene: "A reading list retrieves only book titles using a typed column expression.",
    prompt: "What defines the result shape?",
    walkthrough: "The projection key becomes the property name while the referenced column supplies its value for each selected row.",
    question: "How does a typed SQL builder help refactoring?",
    answer: "Column references participate in type checking. Inspect generated SQL for performance and verify migrations separately."
  },
  "14-schema-design": {
    diagram: ["merge","Unique ID","Positive seat","Ticket row"],
    format: "SQL",
    scene: "A ticket desk requires a primary key and a positive seat number.",
    code: "CREATE TABLE tickets (\n  id bigint PRIMARY KEY, seat integer NOT NULL CHECK(seat>0)\n);",
    prompt: "Which invalid data is blocked?",
    walkthrough: "Duplicate primary keys, absent seats and nonpositive seat numbers are rejected by independent schema rules.",
    question: "Why combine NOT NULL with a check?",
    answer: "An unknown SQL comparison can pass a check constraint. Explicit nullability closes that gap."
  },
  "14-data-modeling": {
    diagram: ["split","Order line","Product SKU","Price paid","Catalog link","Historical total"],
    format: "SQL",
    scene: "An order preserves the unit price charged even after the product's current price changes.",
    code: "CREATE TABLE order_lines (\n  order_id bigint, sku text, paid_cents integer NOT NULL,\n  PRIMARY KEY(order_id,sku)\n);",
    prompt: "What does the compound key imply?",
    walkthrough: "A SKU appears at most once within an order. Repeated units would need a quantity field or separate line identifiers.",
    question: "Why keep a historical price?",
    answer: "Recomputing totals from today's catalog would change old invoices. Transaction facts belong with the original purchase."
  },
  "14-relationships": {
    diagram: ["merge","Student ID","Course ID","Enrollment pair","Unique record"],
    format: "SQL",
    scene: "A student enrolls in many courses, each accepting many students.",
    code: "CREATE TABLE enrollment (\n  student_id bigint REFERENCES students(id),\n  course_id bigint REFERENCES courses(id),\n  PRIMARY KEY(student_id,course_id)\n);",
    prompt: "What does each foreign key protect?",
    walkthrough: "Enrollment cannot refer to a nonexistent student or course. The join table expresses the many-to-many association.",
    question: "How do you prevent duplicate enrollment?",
    answer: "The composite primary key allows each student-course pair once while preserving both relationships."
  },
  "14-normalization-and-denormalization": {
    diagram: ["flow","Orders","Group by store","Store sums","Report snapshot"],
    format: "SQL",
    scene: "A report uses an aggregate snapshot so dashboards avoid repeating an expensive sum.",
    code: "CREATE MATERIALIZED VIEW totals AS\nSELECT store_id,SUM(cents) AS sales FROM orders GROUP BY store_id;",
    prompt: "How does the materialized view change reads?",
    walkthrough: "The grouped sums are stored when created or refreshed. Reports query those saved totals instead of scanning orders each time.",
    question: "What new responsibility comes with stored totals?",
    answer: "Refresh or update them on a defined schedule. Readers need to know how stale a snapshot can be."
  },
  "14-indexing": {
    diagram: ["flow","Account ID","Index range","Newest first","Recent orders"],
    format: "SQL",
    scene: "A customer history page selects one account and sorts by recent order date.",
    code: "CREATE INDEX orders_account_time ON orders(account_id,created_at DESC);",
    prompt: "How could this help a latest-orders query?",
    walkthrough: "The database can locate the account range and read its newest entries directly, potentially stopping after the requested limit.",
    question: "Why put account first?",
    answer: "Equality on the leading key narrows the range. Dates are already ordered within each account."
  },
  "14-aggregation-pipelines": {
    diagram: ["flow","Order docs","Match paid","Group by store","Sum cents"],
    format: "MongoDB",
    scene: "A sales report filters paid records before totaling revenue per store.",
    code: "db.orders.aggregate([\n  {$match:{state:'paid'}},\n  {$group:{_id:'$store',sales:{$sum:'$cents'}}}\n])",
    prompt: "What is the output granularity?",
    walkthrough: "The match keeps paid records. The group emits one document per store with the sum of those records' cents.",
    question: "Why filter early?",
    answer: "Fewer documents reach grouping and an appropriate index may support the initial match."
  },
  "14-transactions": {
    diagram: ["decision","Order + line","Both inserts valid?","Commit both","Roll back"],
    format: "SQL",
    scene: "Creating an order and its first line must succeed or fail together.",
    code: "BEGIN;\nINSERT INTO orders(id) VALUES (8);\nINSERT INTO lines(order_id,sku) VALUES (8,'A');\nCOMMIT;",
    prompt: "When are both inserts visible to other transactions?",
    walkthrough: "Under normal isolation they become visible together after commit, subject to the reader's snapshot.",
    question: "How should a client handle failure halfway through?",
    answer: "Roll back on the same connection so partial writes never become a committed order."
  },
  "14-acid-properties": {
    diagram: ["decision","Claim seat 8","Still free?","Update + return ID","No row returned"],
    format: "SQL",
    scene: "A booking claim is accepted only if the seat is still free.",
    code: "BEGIN;\nUPDATE seats SET booked=true WHERE id=8 AND booked=false RETURNING id;\nCOMMIT;",
    prompt: "How is an unsuccessful claim identified?",
    walkthrough: "No row matches the condition if the seat was already booked. The application must check the returned row count.",
    question: "Does atomicity alone prevent double booking?",
    answer: "It groups operations. Conditional updates, constraints or suitable isolation must also protect the concurrency invariant."
  },
  "14-cap-theorem": {
    diagram: ["decision","Network split","Quorum available?","Reserve by consensus","Refuse reservation"],
    format: "JavaScript",
    scene: "A booking replica loses contact with its quorum. It refuses reservations until it can confirm exclusivity.",
    code: "if (!hasQuorum) return unavailable()\nreturn consensus.reserve(seat)",
    prompt: "Why wait for a quorum?",
    walkthrough: "The consensus mechanism needs enough participants to agree on an authoritative reservation. Losing that ability makes local acceptance unsafe.",
    question: "Which guarantee is traded during the partition?",
    answer: "Refusing requests sacrifices availability for the affected clients to preserve a single consistent decision."
  },
  "14-replication": {
    diagram: ["split","Primary writer","Read replica A","Read replica B"],
    format: "JavaScript",
    scene: "A recent order may not yet exist on a read replica. The confirmation page reads from the writer.",
    code: "const db = justPurchased ? primary : replica\nconst order = await db.getOrder(id)",
    prompt: "Which reads are sensitive to lag?",
    walkthrough: "A confirmation depends on a just-completed write. Historical pages can often tolerate a slightly older replica snapshot.",
    question: "Why does a successful write sometimes appear missing?",
    answer: "Asynchronous replication can lag. Use a consistency token or route dependent reads to the writer."
  },
  "14-sharding": {
    diagram: ["flow","Tenant ID","Shard lookup","Select shard","Read invoice"],
    format: "JavaScript",
    scene: "A tenant identifier determines which database holds each invoice.",
    code: "const shard = shardDirectory.lookup(tenantId)\nconst invoice = await shard.invoices.find(tenantId,id)",
    prompt: "What does hashing contribute?",
    walkthrough: "A stable hash distributes identifiers among logical buckets. The directory separately specifies where each bucket currently lives.",
    question: "What makes a poor shard key?",
    answer: "A highly concentrated key overloads one server. Queries missing the key may fan out across all shards."
  },
  "14-partitioning": {
    diagram: ["fan","Event archive","December","January","February"],
    format: "SQL",
    scene: "An event archive puts each month into a bounded range partition.",
    code: "CREATE TABLE events_2026_01 PARTITION OF events\nFOR VALUES FROM ('2026-01-01') TO ('2026-02-01');",
    prompt: "Which dates belong to this partition?",
    walkthrough: "The lower boundary includes the start of January. The upper boundary excludes February, avoiding overlap with the next partition.",
    question: "How do date filters help?",
    answer: "The planner can exclude partitions outside the requested range. Boundaries must cover incoming dates."
  },
  "14-database-migration": {
    diagram: ["flow","Add column","Read fallback","Backfill","Retire old field"],
    format: "SQL",
    scene: "A team introduces a display name while older app versions still write only the original name.",
    code: "ALTER TABLE users ADD COLUMN display_name text;\nSELECT COALESCE(display_name,name) FROM users;",
    prompt: "What will existing users see initially?",
    walkthrough: "Their new column is null, so the fallback returns the prior name until backfill or a user update supplies a value.",
    question: "When should the old column be removed?",
    answer: "Backfill safely, migrate all readers and writers, verify usage and retire the column in a later release."
  },
  "14-connection-pooling": {
    diagram: ["cycle","Pool","Acquire client","Run query","Release client"],
    format: "JavaScript",
    scene: "An API checks out a PostgreSQL connection and returns it even when a query fails.",
    code: "const client = await pool.connect()\ntry { return await client.query('SELECT now()') }\nfinally { client.release() }",
    prompt: "Why use finally around query execution?",
    walkthrough: "It runs on success and rejection, returning the checked-out connection even when control leaves through return.",
    question: "What happens if clients leak?",
    answer: "Requests wait once the pool is exhausted. Track waiting clients and checkout duration."
  },
  "14-query-optimization": {
    diagram: ["merge","Actual rows","Buffer reads","Analyze query plan","Tune lookup"],
    format: "SQL",
    scene: "A developer compares actual rows and buffer reads for a slow product lookup.",
    code: "EXPLAIN (ANALYZE,BUFFERS)\nSELECT id FROM books WHERE isbn='9780000000002';",
    prompt: "What can an estimate mismatch reveal?",
    walkthrough: "If actual row counts greatly exceed estimates, statistics or correlated filters may be misleading the optimizer into a costly plan.",
    question: "Why distinguish EXPLAIN ANALYZE from EXPLAIN?",
    answer: "ANALYZE executes the statement. Use controlled read queries and compare estimates with actual work."
  },
  "14-backup-and-recovery": {
    diagram: ["flow","Catalog","Backup file","Isolated restore","Verify data"],
    format: "Shell",
    scene: "A team practices recovery by restoring a backup into a separate empty test database.",
    code: "pg_dump -Fc catalog -f catalog.dump\npg_restore --exit-on-error -d restore_drill catalog.dump",
    prompt: "Why use a separate restore database?",
    walkthrough: "It tests whether the archive can reconstruct usable objects and records without overwriting current application data.",
    question: "What proves a backup is useful?",
    answer: "Perform an isolated restore, verify critical records and measure recovery time and the most recent recoverable change."
  },

  // Authentication and Security
  "15-authentication-vs-authorization": {
    diagram: ["flow","Credentials","Verify identity","Check invoice access","Allow read"],
    format: "JavaScript",
    scene: "A signed-in employee requests a private invoice. The service checks membership before loading it.",
    code: "const user = await requireIdentity(req)\nawait requirePermission(user,'invoice:read',invoiceId)",
    prompt: "What are the two independent decisions?",
    walkthrough: "Authentication establishes the caller. Authorization checks whether that caller can read the specific invoice in its organization.",
    question: "When do 401 and 403 apply?",
    answer: "Missing or invalid credentials generally call for 401. An authenticated caller without permission usually receives 403."
  },
  "15-jwt": {
    diagram: ["flow","Signed token","Trusted key","Check signature","Issuer + audience","Check expiry","Use subject"],
    format: "JavaScript",
    scene: "An API verifies a signed token for its configured issuer and audience before using the subject.",
    code: "const {payload} = await jwtVerify(token,trustedKey,{\n  algorithms:['RS256'],issuer:issuerUrl,audience:'orders',\n  requiredClaims:['exp','sub']\n})",
    prompt: "Why specify an expected audience?",
    walkthrough: "Even a correctly signed token can be intended for another service. The recipient check prevents accepting it for the wrong API.",
    question: "Why avoid trusting a decoded payload?",
    answer: "Decoding only reads data. Verify the signature, allowed algorithm, intended recipient, issuer and validity before relying on claims."
  },
  "15-access-tokens-and-refresh-tokens": {
    diagram: ["exchange","Server client","Auth service","Refresh credential","New token pair"],
    format: "JavaScript",
    scene: "A server-side client renews a short-lived access token without sending its refresh token to the orders API.",
    code: "const tokens = await authClient.refresh(savedRefreshToken)\nawait tokenStore.replace(tokens)\nreturn orders.list(tokens.access_token)",
    prompt: "Which credential goes to which destination?",
    walkthrough: "The refresh credential goes to the authorization service. The resulting access token accompanies requests to the resource API.",
    question: "Why rotate refresh tokens?",
    answer: "Replacing a used token limits reuse and lets the authorization server detect replay. Coordinate concurrent renewals."
  },
  "15-session-based-authentication": {
    diagram: ["flow","Browser cookie","Session ID","Server lookup","Current user"],
    format: "JavaScript",
    scene: "A browser presents an opaque session identifier and the server resolves it to a current account.",
    code: "const session = await sessions.getValid(req.cookies.sid)\nif (!session) return res.sendStatus(401)",
    prompt: "What does a successful lookup establish?",
    walkthrough: "The session store associates an opaque identifier with active server-side state. Expired or revoked entries cannot establish a current identity.",
    question: "Why renew the identifier after sign-in?",
    answer: "Rotation prevents an earlier session identifier from gaining authenticated privileges. Invalidate the previous session."
  },
  "15-oauth-2-0": {
    diagram: ["flow","PKCE challenge","Consent","Auth code","Send verifier","Token exchange","Calendar access"],
    format: "JavaScript",
    scene: "A calendar requests permission to read events without collecting the user's provider password.",
    code: "const request = {response_type:'code',scope:'calendar.read',\n  state:randomState,code_challenge:challenge,code_challenge_method:'S256'}",
    prompt: "What is the purpose of state?",
    walkthrough: "An unpredictable value tied to the browser flow lets the callback check that the authorization response belongs to the initiated request.",
    question: "What does PKCE bind?",
    answer: "The authorization code exchange requires the verifier belonging to the original challenge. Use a trusted client library and validate the callback state."
  },
  "15-openid-connect": {
    diagram: ["merge","Signed ID token","Expected nonce","Validate claims","Issuer + subject"],
    format: "JavaScript",
    scene: "A learning app signs a user in through a configured identity provider.",
    code: "const identity = await oidc.verifyIdToken(idToken,{\n  issuer, audience:clientId, nonce:expectedNonce\n})",
    prompt: "Why validate the nonce?",
    walkthrough: "Comparing it with the value stored for the sign-in request binds the ID token to that authentication flow.",
    question: "Which identifier should anchor the local account?",
    answer: "Use the validated issuer and subject pair. Email addresses may change or be reassigned."
  },
  "15-single-sign-on": {
    diagram: ["split","Identity provider","Application A","Application B","Session A","Session B"],
    format: "JavaScript",
    scene: "Staff open two internal apps through the same identity provider. Each app creates its own session.",
    code: "const profile = await sso.completeCallback(req)\nawait sessions.createFor(profile.issuer,profile.subject)",
    prompt: "What is actually shared across applications?",
    walkthrough: "The identity provider can reuse its login session. Each application still validates its own response and manages its local session.",
    question: "Does signing out of one application end all sessions?",
    answer: "Local sessions and the provider session are distinct. Coordinate logout and expiration explicitly."
  },
  "15-multi-factor-authentication": {
    diagram: ["merge","Recent login","Authenticator proof","Verify both","Approve change"],
    format: "JavaScript",
    scene: "An administrator confirms a sensitive settings change with a registered authenticator.",
    code: "await requireRecentLogin(user)\nawait verifyWebAuthn(assertion,expectedChallenge,origin,rpId)\nawait approveChange(user,change)",
    prompt: "Why check recent authentication?",
    walkthrough: "Sensitive changes require current proof of control. A previously established session may have been idle for a long period.",
    question: "Why are two passwords insufficient?",
    answer: "Both are knowledge factors. Independent possession or biometric verification adds a different factor."
  },
  "15-role-based-access-control": {
    diagram: ["decision","Scoped role check","Approver for org?","Approve invoice","Deny access"],
    format: "JavaScript",
    scene: "Only members assigned the invoice approver role can approve invoices in their organization.",
    code: "if (!rolesFor(user,org).has('approver')) return deny()\nreturn approveWithin(org,invoice)",
    prompt: "What does the role provide?",
    walkthrough: "It groups a set of permitted operations under a named responsibility. Membership must be evaluated for the intended organization.",
    question: "What is the danger of a global role check?",
    answer: "A role in one organization must not grant access to another. Scope assignments and resource checks together."
  },
  "15-attribute-based-access-control": {
    diagram: ["diamond","Reviewer request","Org + assignment","Review stage","Require all matches"],
    format: "JavaScript",
    scene: "A reviewer can open a draft only in their own organization while assigned to it.",
    code: "const allowed = draft.org === user.org &&\n  draft.reviewerId === user.id && draft.state === 'review'",
    prompt: "Which conditions must hold simultaneously?",
    walkthrough: "The organization, assignment and review stage must all match. A role alone cannot satisfy this resource-specific decision.",
    question: "Why use trusted attributes?",
    answer: "Decisions depend on resource state and identity. Derive both from verified sources and deny access when required attributes are missing."
  },
  "15-password-hashing": {
    diagram: ["merge","Password","Random salt","Argon2id","Stored hash"],
    format: "JavaScript",
    scene: "A registration service stores a library-generated Argon2id hash and verifies it on login.",
    code: "const hash = await argon2.hash(password,{type:argon2.argon2id})\nconst valid = await argon2.verify(hash,attempt)",
    prompt: "Why use a memory-hard password hash?",
    walkthrough: "Configurable memory and computation make each guess expensive. The verification function reads the stored parameters to check an attempted password.",
    question: "Why generate a different salt per password?",
    answer: "It separates hashes of identical passwords and prevents shared precomputation. Use maintained library settings and tune cost for the deployment."
  },
  "15-encryption": {
    diagram: ["merge","Managed key","Unique nonce","AES-GCM + notes","Ciphertext + tag"],
    format: "JavaScript",
    scene: "A document service encrypts private notes with an authenticated cipher and a managed key.",
    code: "const iv = crypto.getRandomValues(new Uint8Array(12))\nconst sealed = await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes)",
    prompt: "What protection does authenticated encryption add?",
    walkthrough: "Decryption verifies integrity as well as recovering plaintext. Reject invalid authentication tags before using any recovered data.",
    question: "Which value must never repeat under the same key?",
    answer: "The GCM nonce must be unique per key. Manage usage limits and retain the nonce alongside the authenticated ciphertext."
  },
  "15-secure-cookies": {
    diagram: ["fan","Session cookie","Secure","HttpOnly","SameSite"],
    format: "HTTP",
    scene: "A browser receives a secure session cookie scoped to the issuing host.",
    code: "Set-Cookie: __Host-session=<opaque>; Path=/; Secure; HttpOnly; SameSite=Lax",
    prompt: "Why use the host-prefixed cookie name?",
    walkthrough: "Supporting browsers require Secure, a root path and no Domain attribute, restricting the cookie to the issuing host.",
    question: "Is SameSite the only protection needed?",
    answer: "Use appropriate CSRF defenses for state-changing requests, including server-side token or origin verification. Avoid mutations on safe methods."
  },
  "15-input-validation": {
    diagram: ["decision","Quantity input","Safe integer 1–99?","Accept value","Reject value"],
    format: "JavaScript",
    scene: "A quantity endpoint accepts bounded whole numbers and rejects string coercion.",
    code: "const qty = req.body?.qty\nif (!Number.isSafeInteger(qty) || qty<1 || qty>99) return invalid()",
    prompt: "Which values does this rule accept?",
    walkthrough: "A numeric safe integer within the inclusive business range passes. Fractions, missing values and numeric strings fail.",
    question: "Does validation remove the need for parameterized SQL?",
    answer: "Input checks enforce business rules. Parameter binding separately keeps values out of SQL syntax."
  },
  "15-content-security-policy": {
    diagram: ["split","Page policy","Same-origin scripts","Framing","Allow self","Deny all ancestors"],
    format: "HTTP",
    scene: "A documentation site loads scripts from its own origin and disallows embedding by other sites.",
    code: "Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    prompt: "What do these directives restrict?",
    walkthrough: "Scripts come from the same origin, plugin objects and base URL overrides are disabled, and ancestors cannot frame the page.",
    question: "How would you introduce a stricter policy?",
    answer: "Start in report-only mode, investigate required resources and migrate scripts to a nonce or hash policy before enforcement."
  },
  "15-secure-api-design": {
    diagram: ["flow","User identity","Visible account","Select id + name","JSON response"],
    format: "JavaScript",
    scene: "An account endpoint returns only approved fields from records visible to the authenticated caller.",
    code: "const account = await findVisibleAccount(req.user,req.params.id)\nif (!account) return res.sendStatus(404)\nres.json({id:account.id,name:account.name})",
    prompt: "Why query visible accounts directly?",
    walkthrough: "Combining ownership with resource lookup ensures that an arbitrary supplied identifier cannot independently select another user's record.",
    question: "Why restrict returned fields as well as rows?",
    answer: "Access to a record does not grant access to every property. Explicit projections prevent unintended disclosure."
  },
  "15-secrets-management": {
    diagram: ["flow","Worker identity","Secret store","Read-only credential","Reports DB"],
    format: "JavaScript",
    scene: "A worker retrieves credentials at runtime using its own workload identity.",
    code: "const credential = await secrets.read('reports/read-only')\nconst reports = await connect(credential)",
    prompt: "What should the worker identity be allowed to read?",
    walkthrough: "Limit access to the reporting credential and use a database identity restricted to required read operations.",
    question: "How do you rotate credentials without an outage?",
    answer: "Provision the replacement, refresh consumers, verify access and revoke the old credential. Keep secrets out of logs and source."
  },
  "15-owasp-security-principles": {
    diagram: ["exchange","Tenant A","API","Request tenant B record","Expect 404"],
    format: "JavaScript",
    scene: "A review adds an automated check that one tenant cannot read another tenant's private record.",
    code: "await request(app).get('/records/other-tenant')\n  .set('Authorization',testUserHeader).expect(404)",
    prompt: "What does this test assume about the API contract?",
    walkthrough: "The service deliberately returns a missing-resource response for unauthorized records so callers cannot infer which private identifiers exist.",
    question: "Why write a negative authorization test?",
    answer: "Successful calls only demonstrate allowed paths. A denied cross-tenant request verifies a specific boundary in the API contract."
  },

  // Real-Time Communication
  "16-websockets": {
    diagram: ["decision","Score message","Newer sequence?","Update score","Ignore old event"],
    format: "JavaScript",
    scene: "A score feed ignores messages older than the last applied update after reconnecting.",
    code: "socket.onmessage = e => {\n  const m = JSON.parse(e.data)\n  if (m.seq > last) { last = m.seq; show(m.score) }\n}",
    prompt: "Why compare sequence numbers?",
    walkthrough: "A late update with a smaller number describes an older score. Ignoring it prevents the screen from moving backward.",
    question: "Does reconnecting restore missed events?",
    answer: "The transport creates a fresh connection. Request replay from the last sequence or fetch a snapshot."
  },
  "16-socket-io": {
    diagram: ["split","Team 7 room","Agent A","Agent B","Ticket update","Ticket update"],
    format: "JavaScript",
    scene: "A customer support app receives updates only for rooms the agent may join.",
    code: "io.on('connection',socket => {\n  socket.join('team:'+socket.data.verifiedTeam)\n})\nio.to('team:7').emit('ticket',summary)",
    prompt: "How is membership determined?",
    walkthrough: "Verified connection metadata identifies the team. The server adds that socket to the appropriate room before sending scoped updates.",
    question: "Can a plain WebSocket client speak Socket.IO directly?",
    answer: "Socket.IO adds its own event protocol and transport negotiation. Use a compatible client."
  },
  "16-webrtc": {
    diagram: ["flow","Signal peers","ICE connection","Open data channel","Send move"],
    format: "JavaScript",
    scene: "Two players exchange low-latency game events through a browser peer connection.",
    code: "const pc = new RTCPeerConnection()\nconst channel = pc.createDataChannel('moves')\nchannel.onopen = () => channel.send('ready')",
    prompt: "Why send the first move on open?",
    walkthrough: "The negotiated data channel must reach its open state before accepting application messages from either peer.",
    question: "What is missing before peers can connect?",
    answer: "Exchange descriptions and ICE candidates over signaling. A relay may be needed when a direct path fails."
  },
  "16-server-sent-events": {
    diagram: ["flow","Progress 80","SSE frame","Blank line","Dispatch event"],
    format: "JavaScript",
    scene: "A build monitor sends a progress event to an open browser stream.",
    code: "res.setHeader('Content-Type','text/event-stream')\nres.write('id: 42\\nevent: progress\\ndata: 80\\n\\n')",
    prompt: "What is the role of the event field?",
    walkthrough: "The browser dispatches a named progress event. A matching listener receives the text payload and its event ID.",
    question: "Why end the frame with a blank line?",
    answer: "It marks the event boundary. The browser can then dispatch the accumulated fields."
  },
  "16-long-polling": {
    diagram: ["cycle","Send cursor","Server waits","Batch or timeout","Advance cursor"],
    format: "JavaScript",
    scene: "A support inbox waits for a message or a bounded timeout, then repeats with a cursor.",
    code: "while (active) {\n  const batch = await waitForMessages(cursor)\n  render(batch.items)\n  cursor = batch.next\n}",
    prompt: "How does long polling reduce idle traffic?",
    walkthrough: "A pending request waits for data or a deadline. The next request begins only after the previous response completes.",
    question: "Why use a cursor between requests?",
    answer: "Messages can arrive between responses and the next connection. A cursor allows a durable source to fill that gap."
  },
  "16-pub-sub-architecture": {
    diagram: ["split","Stock changed","Search subscriber","Analytics subscriber","Update index","Record demand"],
    format: "JavaScript",
    scene: "An inventory update fans out to independent search and analytics consumers.",
    code: "await broker.publish('stock.changed',JSON.stringify({sku:'A',qty:8}))",
    prompt: "Why include a version-independent product ID?",
    walkthrough: "Subscribers use it to identify the affected item and refresh their own projections without direct coupling to the publisher.",
    question: "What if a consumer is offline?",
    answer: "Ephemeral subscriptions may miss messages. Choose durable subscriptions or replayable logs when every event matters."
  },
  "16-push-notifications": {
    diagram: ["flow","Push service","Service worker","Wait for display","Show notification"],
    format: "JavaScript",
    scene: "A service worker displays a delivery update even when the order tab is closed.",
    code: "self.addEventListener('push',e => {\n  e.waitUntil(self.registration.showNotification('Order update'))\n})",
    prompt: "Where does the push handler execute?",
    walkthrough: "A browser-managed service worker handles the event separately from the page and can request a notification when permission allows.",
    question: "Why call waitUntil?",
    answer: "It tells the browser the worker has asynchronous work pending and should stay alive until the promise settles."
  },
  "16-real-time-chat": {
    diagram: ["exchange","Chat client","Message server","Send text + client ID","Confirm stored message"],
    format: "JavaScript",
    scene: "A chat client replaces a pending message with its server-confirmed copy.",
    code: "const id = crypto.randomUUID()\nshowPending(id,text)\nsocket.emit('send',{id,text},saved => confirm(id,saved))",
    prompt: "How does the sender reconcile the echo?",
    walkthrough: "It assigns an ID before transmission. The acknowledgement replaces the pending row with the confirmed server representation.",
    question: "How do retries avoid duplicate messages?",
    answer: "Persist a unique sender and client-message ID pair. Return the original record for duplicate deliveries."
  },
  "16-live-tracking": {
    diagram: ["decision","GPS fix","Newer timestamp?","Move marker","Keep position"],
    format: "JavaScript",
    scene: "A driver marker moves only when a newer location update arrives.",
    code: "if (fix.time > lastTime) {\n  lastTime = fix.time\n  marker.setLatLng([fix.lat,fix.lng])\n}",
    prompt: "Which update controls the displayed marker?",
    walkthrough: "Only a newer accepted timestamp changes both the stored time and map coordinates. Older observations are discarded.",
    question: "Why display the timestamp alongside the position?",
    answer: "Delayed updates can show an outdated position. Age communicates freshness even during connection loss."
  },
  "16-collaborative-editing": {
    diagram: ["flow","Local insert","Encode update","Send to peer","Merge text"],
    format: "JavaScript",
    scene: "Collaborators insert text into a shared document and distribute encoded updates.",
    code: "const text = doc.getText('draft')\ntext.insert(0,'Hello')\nY.applyUpdate(peer,Y.encodeStateAsUpdate(doc))",
    prompt: "What is transmitted between documents?",
    walkthrough: "The encoded update describes shared state changes with identity information. Applying it lets the receiving replica merge compatible operations.",
    question: "Why is sending the latest full string risky?",
    answer: "Concurrent replacements can erase another user's change. A compatible shared data type merges operations deterministically."
  },
  "16-video-conferencing": {
    diagram: ["diamond","Camera + mic","Video track","Audio track","Peer connection"],
    format: "JavaScript",
    scene: "A meeting client attaches local audio and video tracks to a connection after permission is granted.",
    code: "const media = await navigator.mediaDevices.getUserMedia({audio:true,video:true})\nfor (const track of media.getTracks()) pc.addTrack(track,media)",
    prompt: "Why add tracks individually?",
    walkthrough: "A media stream may contain separate audio and video tracks. Adding each to the connection makes them available for negotiation.",
    question: "What cleanup belongs on leaving?",
    answer: "Stop local tracks, detach media and close the peer connection so devices and network resources are released."
  },
  "16-real-time-dashboards": {
    diagram: ["flow","Many readings","Keep latest","Next frame","One paint"],
    format: "JavaScript",
    scene: "A dashboard receives hundreds of sensor readings per second but paints only the latest per frame.",
    code: "let pending = false, latest\nfunction receive(value) {\n  latest = value\n  if (!pending) requestAnimationFrame(() => { paint(latest); pending=false })\n  pending = true\n}",
    prompt: "How many paints can fifty quick messages schedule?",
    walkthrough: "While the pending flag is set they share one animation callback. That callback uses the most recent value.",
    question: "When is this batching unsafe?",
    answer: "Skipping intermediate samples is acceptable for a current-value display. Preserve all events separately for audit or aggregate calculations."
  },

  // System Design
  "17-horizontal-scaling": {
    diagram: ["split","Load balancer","Instances 1 + 2","Instances 3 + 4"],
    format: "YAML",
    scene: "A sale increases checkout demand. Four interchangeable application instances handle requests behind a load balancer.",
    code: "services:\n  checkout:\n    image: shop:1\n    deploy:\n      replicas: 4",
    prompt: "What does increasing replica count accomplish?",
    walkthrough: "New processes can share concurrent requests when routing distributes traffic. They need access to consistent application state.",
    question: "Why can extra instances fail to increase capacity?",
    answer: "A shared database or external dependency can remain saturated. Measure the bottleneck and externalize session state."
  },
  "17-vertical-scaling": {
    diagram: ["compare","Before","1 CPU · 2 GiB","After","2 CPUs · 4 GiB"],
    format: "YAML",
    scene: "A reporting process needs a larger working set, so its memory allowance increases on a capable host.",
    code: "resources:\n  limits:\n    memory: 4Gi\n    cpu: \"2\"",
    prompt: "What does a CPU limit of two mean?",
    walkthrough: "It bounds the CPU time the container may consume relative to two cores. It does not automatically parallelize single-threaded work.",
    question: "What limits scaling up?",
    answer: "A single host has finite resources and remains one failure domain. Raising limits helps only when capacity exists underneath."
  },
  "17-load-balancing": {
    diagram: ["split","Weighted routing","Fast server · 3","Small server · 1","About 75%","About 25%"],
    format: "Nginx",
    scene: "A gateway spreads traffic across servers with different capacity using weights.",
    code: "upstream search {\n  server fast:8080 weight=3;\n  server small:8080 weight=1;\n}",
    prompt: "How does a weighted pool allocate requests?",
    walkthrough: "Across many comparable requests the larger server receives roughly three shares for each one assigned to the smaller server.",
    question: "Does a three-to-one split guarantee equal utilization?",
    answer: "Requests have different costs. Compare active work and tail latency against the intended distribution."
  },
  "17-caching": {
    diagram: ["decision","Read item","Cache hit?","Return object","Read DB + fill cache"],
    format: "JavaScript",
    scene: "A catalog serves frequent lookups from memory and fills missing entries from storage.",
    code: "let item = await cache.get(key)\nif (item == null) {\n  item = await db.read(key)\n  await cache.put(key,item,{ttl:60})\n}",
    prompt: "What is the difference between a hit and a miss?",
    walkthrough: "A hit returns the stored value immediately. A miss reads the source and populates the cache for the next caller.",
    question: "Why can expiration cause a traffic spike?",
    answer: "Simultaneous misses can launch duplicate reads. Coalesce work per key and spread expirations."
  },
  "17-cdn": {
    diagram: ["compare","Browser cache","60 seconds","Shared edge cache","3,600 seconds"],
    format: "HTTP",
    scene: "A public gallery allows edge nodes to retain thumbnails longer than individual browsers.",
    code: "Cache-Control: public, max-age=60, s-maxage=3600",
    prompt: "What happens after the browser minute expires?",
    walkthrough: "The browser requests a fresh response. An edge with a still-fresh shared copy can serve it without contacting the origin.",
    question: "Which lifetime applies at a shared cache?",
    answer: "The shared directive overrides max-age there. Browsers keep the shorter lifetime."
  },
  "17-database-optimization": {
    diagram: ["merge","Order IDs","Line items","One batch query","Group by order"],
    format: "SQL",
    scene: "An order page replaces one line-item read per order with a batch lookup.",
    code: "SELECT order_id,sku FROM lines\nWHERE order_id = ANY($1);",
    prompt: "How would you reconnect lines with their orders?",
    walkthrough: "Each row includes its order identifier. Group returned lines by that key before assembling the display objects.",
    question: "Why can batching outperform another index?",
    answer: "Even fast queries incur round trips. One batch reduces request count and connection pressure."
  },
  "17-microservices": {
    diagram: ["flow","Checkout","Inventory hold","Payment request","Confirm or release"],
    format: "JavaScript",
    scene: "Checkout requests an inventory hold before billing. Each service stores its own decision.",
    code: "const hold = await inventory.reserve(order)\nawait payments.request({orderId:order.id, holdId:hold.id})",
    prompt: "Why include the hold identifier in billing?",
    walkthrough: "It correlates the payment attempt with the inventory decision, allowing reconciliation and targeted release if payment fails.",
    question: "What if payment never completes?",
    answer: "Use a durable workflow with expiring holds, retryable steps and compensation for unresolved orders."
  },
  "17-replication": {
    diagram: ["decision","Profile request","Just edited?","Read writer","Read replica"],
    format: "JavaScript",
    scene: "A reader who just changed a display name sees the writer's current value immediately.",
    code: "const source = session.needsFreshRead ? writer : readReplica\nreturn source.profile(userId)",
    prompt: "What does this routing decision prioritize?",
    walkthrough: "A session that needs its own recent write reads the writer. Less sensitive traffic can move to a replica.",
    question: "When can reads return to replicas?",
    answer: "Once the replica has applied the necessary write or the workflow tolerates staleness."
  },
  "17-sharding": {
    diagram: ["flow","Account ID","Stable hash","Bucket map","Database node"],
    format: "JavaScript",
    scene: "A storage router maps account IDs to logical buckets that can move between servers.",
    code: "const bucket = stableHash(accountId) % 1024\nconst node = directory.get(bucket)",
    prompt: "Why must the hash stay stable?",
    walkthrough: "The same account must reach the same logical bucket across processes and restarts. Changing the mapping requires coordinated migration.",
    question: "Why separate buckets from physical nodes?",
    answer: "Reassigning selected buckets allows controlled migration without remapping every account during expansion."
  },
  "17-consistency-models": {
    diagram: ["decision","Read document","Revision high enough?","Return document","Wait or reroute"],
    format: "JavaScript",
    scene: "A collaborative editor requires at least the revision a user just saved.",
    code: "const doc = await documents.read(id,{minRevision:lastSaved})",
    prompt: "What happens if the selected replica is behind?",
    walkthrough: "The storage layer must wait, redirect or fail explicitly. Returning a lower revision violates the requested guarantee.",
    question: "What guarantee is this expressing?",
    answer: "A session should observe its own writes. A lagging replica must wait or route the read elsewhere."
  },
  "17-high-availability": {
    diagram: ["split","Incoming requests","Zone A","Zone B","Check readiness","Check readiness"],
    format: "JavaScript",
    scene: "A checkout remains reachable when a zone fails because healthy instances already serve another zone.",
    code: "const healthy = backends.filter(b => b.ready)\nreturn chooseFrom(healthy)",
    prompt: "What qualifies a backend for traffic?",
    walkthrough: "Readiness checks indicate that an instance can serve work. Remove unhealthy targets and handle the case where the pool is empty.",
    question: "Why reserve spare capacity?",
    answer: "After failover the remaining nodes inherit more traffic. Healthy nodes can still collapse if already saturated."
  },
  "17-fault-tolerance": {
    diagram: ["decision","Load product","Recommendations ready?","Full page","Product alone"],
    format: "JavaScript",
    scene: "A store shows product details even when its recommendation provider times out.",
    code: "const recs = await optionalRecommendations(id)\n  .catch(() => [])\nshowProduct(product,recs)",
    prompt: "What continues when the optional read fails?",
    walkthrough: "The product is still rendered with an empty recommendation list. Record the degraded dependency so recovery is observable.",
    question: "Which failures should not degrade silently?",
    answer: "Required authorization or payment checks must preserve correctness. Fallbacks suit optional functionality."
  },
  "17-disaster-recovery": {
    diagram: ["flow","Last backup","Data gap","Incident","Service restored"],
    format: "JavaScript",
    scene: "A team times a recovery drill and checks how far the restored records lag behind the incident.",
    code: "const downtime = restoredAt - incidentAt\nconst dataGap = incidentAt - lastRecoveredWrite",
    prompt: "How are the two recovery measurements computed?",
    walkthrough: "Compare restoration time with incident time for downtime. Compare the newest recovered write with incident time for the data gap.",
    question: "How do RTO and RPO differ?",
    answer: "Recovery time targets the duration of disruption. Recovery point targets tolerable data loss measured in time."
  },
  "17-message-queues": {
    diagram: ["flow","Job queue","Worker","Save thumbnail","Acknowledge"],
    format: "JavaScript",
    scene: "An image worker acknowledges its job only after a thumbnail is stored.",
    code: "await saveThumbnailOnce(job.id,job.source)\nawait queue.ack(job)",
    prompt: "When does the queue consider the thumbnail complete?",
    walkthrough: "The consumer acknowledges after the saved result is durable. Until then the broker can retain responsibility for delivery.",
    question: "Why can a successful job run again?",
    answer: "A failure between storage and acknowledgement causes redelivery. Make the stored result idempotent."
  },
  "17-event-streaming": {
    diagram: ["cycle","Read event","Project once","Save offset","Resume stream"],
    format: "JavaScript",
    scene: "Analytics replays order events from a saved position to rebuild a daily report.",
    code: "for await (const event of stream.readFrom(offset)) {\n  await projectOnce(event)\n  await checkpoint(event.offset)\n}",
    prompt: "What does a checkpoint record?",
    walkthrough: "It identifies processing progress within the stream. A restart uses the agreed offset convention to resume at the next required record.",
    question: "Why checkpoint after updating the report?",
    answer: "Advancing first risks skipped work. A later checkpoint can repeat an event, so deduplicate the projection."
  },
  "17-api-gateway": {
    diagram: ["diamond","Mobile gateway","Profile summary","Recent orders","Mobile response"],
    format: "JavaScript",
    scene: "A mobile homepage receives a combined result from profile and order services.",
    code: "const [profile,orders] = await Promise.all([\n  profiles.summary(user), ordersApi.recent(user)\n])\nreturn {profile,orders}",
    prompt: "How does this aggregation affect the phone?",
    walkthrough: "One request retrieves data from two services. The gateway starts both reads together and assembles the results for the caller.",
    question: "What can make gateway aggregation slow?",
    answer: "Response time follows slow dependencies. Bound waits and define which sections may be omitted."
  },
  "17-high-level-design-hld": {
    diagram: ["flow","Application","Order API","Order database","Outbox worker","Email service","Customer inbox"],
    format: "Mermaid",
    scene: "A design review traces receipt delivery through storage and a background worker.",
    code: "flowchart LR\n  App --> API\n  API --> OrderDB\n  OrderDB --> OutboxWorker\n  OutboxWorker --> Mail",
    prompt: "Why introduce a worker between storage and mail?",
    walkthrough: "A committed notification record can survive delivery failures and allow independent retries after the user request completes.",
    question: "Which questions belong at this level?",
    answer: "Identify ownership, traffic direction, failure domains and durability before specifying individual classes."
  },
  "17-low-level-design-lld": {
    diagram: ["decision","Reserve seat","Version matches?","Hold seat","Report conflict"],
    format: "TypeScript",
    scene: "A reservation component defines the exact contract for accepting or rejecting a request.",
    code: "interface SeatStore {\n  reserve(id:string,version:number): Promise<'held' | 'conflict'>\n}",
    prompt: "What outcomes can callers plan for?",
    walkthrough: "The contract distinguishes a successful hold from a competing modification, giving callers an explicit path to refresh availability.",
    question: "Why pass an expected version?",
    answer: "A conditional write can detect concurrent changes and return an explicit conflict for the caller to handle."
  },
  "17-reverse-proxy": {
    diagram: ["flow","Client","Reverse proxy","Orders API"],
    format: "Nginx",
    scene: "One domain serves the web client and forwards API requests to an internal service.",
    code: "location /api/ {\n  proxy_pass http://orders;\n  proxy_read_timeout 5s;\n}",
    prompt: "What happens to the original path?",
    walkthrough: "With this upstream form the matched API request URI is forwarded without replacing the location prefix.",
    question: "What does an upstream timeout prevent?",
    answer: "It bounds waiting between upstream reads so stalled connections do not occupy resources indefinitely."
  },
  "17-forward-proxy": {
    diagram: ["flow","Build client","Forward proxy","Registry"],
    format: "Shell",
    scene: "A build environment routes approved outbound package requests through an organization-managed proxy.",
    code: "HTTPS_PROXY=http://proxy.internal:8080 npm view react version",
    prompt: "How long does the shell assignment last?",
    walkthrough: "Prefixing the command sets the proxy for that process. It does not permanently change the machine's proxy configuration.",
    question: "Who chooses a forward proxy?",
    answer: "A client or its network administrator configures outbound routing. The destination may see the proxy as the requester."
  },
  "17-load-balancers": {
    diagram: ["split","Least connections","A · 8 active","B · 2 active","Wait","Next request"],
    format: "Nginx",
    scene: "A service with long-lived connections assigns new requests to the least busy backend by connection count.",
    code: "upstream feeds {\n  least_conn;\n  server a:8080;\n  server b:8080;\n}",
    prompt: "When will a newly freed server attract more traffic?",
    walkthrough: "Completing a connection reduces its active count. Subsequent assignments favor less occupied servers of comparable weight.",
    question: "Why can least-connections still misjudge load?",
    answer: "Connections vary in request rate and processing cost. Monitor service time and saturation."
  },
  "17-latency-and-throughput": {
    diagram: ["compare","500 in 10 seconds","50 requests/s","95th percentile","Tail latency"],
    format: "JavaScript",
    scene: "A benchmark completes 500 requests in ten seconds, but some users still experience slow responses.",
    code: "const throughput = 500 / 10 // requests per second\nconst p95 = sortedTimes[Math.ceil(sortedTimes.length*.95)-1]",
    prompt: "What throughput does this run achieve?",
    walkthrough: "Five hundred completions divided by ten seconds gives fifty per second. Individual requests can still take very different durations.",
    question: "How can throughput rise while latency worsens?",
    answer: "More parallel work can raise completions while queues grow. Track percentiles alongside rate."
  },
  "17-availability-and-consistency": {
    diagram: ["split","Network partition","Description read","Seat reservation","Cached copy","Require quorum"],
    format: "JavaScript",
    scene: "A catalog can serve stale descriptions during a network split, while stock reservations require an authoritative decision.",
    code: "if (!quorumAvailable) return cachedDescription(sku)\nreturn currentDescription(sku)",
    prompt: "Which data is allowed to be stale?",
    walkthrough: "The fallback serves an older public description. No reservation decision is made from that cached description.",
    question: "Why treat reservations differently?",
    answer: "Two disconnected writers could promise the same item. Rejecting or delaying a reservation protects the inventory invariant."
  },
  "17-circuit-breaker": {
    diagram: ["cycle","Closed","Errors exceed limit","Open · pause","Half-open · probe"],
    format: "JavaScript",
    scene: "A failing shipping service receives fewer calls while the checkout temporarily shows an unavailable estimate.",
    code: "if (breaker.isOpen()) return unavailable()\nreturn breaker.run(() => quote(parcel))",
    prompt: "How is a failing dependency protected?",
    walkthrough: "Once the circuit opens, calls return immediately without creating additional upstream work. This also preserves caller resources.",
    question: "How does a breaker recover?",
    answer: "After a cooldown it permits limited probes. Success can close the circuit while failures reopen it."
  },
  "17-retry-mechanisms": {
    diagram: ["flow","Failure","Compute backoff","Add jitter","Retry if safe"],
    format: "JavaScript",
    scene: "A tracking client retries a temporary failure with increasing randomized delays.",
    code: "const cap = Math.min(8000,250 * 2**attempt)\nawait sleep(Math.random()*cap)",
    prompt: "How does delay grow across attempts?",
    walkthrough: "The maximum doubles with each attempt until reaching eight seconds. A random fraction determines the actual sleep.",
    question: "Why add jitter?",
    answer: "Synchronized clients otherwise retry in bursts. Bound attempts and retry only safe operations or protected mutations."
  },
  "17-message-brokers": {
    diagram: ["split","Paid event broker","Fulfillment queue","Analytics queue","Ship order","Update totals"],
    format: "JavaScript",
    scene: "An order broker routes one event to separate fulfillment and analytics queues.",
    code: "broker.bind('orders.paid','fulfillment')\nbroker.bind('orders.paid','analytics')",
    prompt: "Which components must know about one another?",
    walkthrough: "The producer knows an event name and the broker knows the bindings. Consumers can be attached independently of producer code.",
    question: "Why have two queues?",
    answer: "Independent subscriptions each need a copy. Consumers competing within one queue generally divide its messages."
  },
  "17-rabbitmq": {
    diagram: ["decision","Invoice delivered","Worker succeeds?","Acknowledge","Reject + dead-letter"],
    format: "JavaScript",
    scene: "A RabbitMQ worker limits unacknowledged deliveries while processing invoices.",
    code: "await channel.prefetch(5)\nawait channel.consume('invoices',async msg => {\n  if (!msg) return\n  try { await storeOnce(msg); channel.ack(msg) }\n  catch { channel.nack(msg,false,false) }\n})",
    prompt: "What does prefetch bound here?",
    walkthrough: "It limits outstanding unacknowledged deliveries to a consumer, preventing a slow worker from accumulating an unlimited local backlog.",
    question: "Where do rejected messages go?",
    answer: "With requeue disabled they use configured dead-letter routing or are discarded. Configure and monitor a failure queue."
  },
  "17-apache-kafka": {
    diagram: ["compare","Key A","Partition 0","Key B","Partition 1"],
    format: "JavaScript",
    scene: "A Kafka producer uses an account key to keep related balance events together.",
    code: "await producer.send({topic:'balances',messages:[\n  {key:accountId,value:JSON.stringify(change)}\n]})",
    prompt: "Why send the account as a key?",
    walkthrough: "Key-aware partitioning directs related writes to the same partition under a stable partition configuration.",
    question: "Is order guaranteed across the entire topic?",
    answer: "Records are ordered within a partition. Consistent key routing is needed for per-account ordering."
  },
  "17-redis-caching": {
    diagram: ["flow","Save item","Delete Redis key","Next miss","Reload item"],
    format: "JavaScript",
    scene: "A product update invalidates its Redis entry after the write succeeds.",
    code: "await products.save(item)\nawait redis.del('item:'+item.id)",
    prompt: "What will the next cache read do?",
    walkthrough: "With the old entry removed, a cache-aside reader must reload the committed item and repopulate the key.",
    question: "Can stale data reappear?",
    answer: "An older concurrent read may repopulate the key. Versioned values or conditional writes can prevent that race."
  },
  "17-distributed-caching": {
    diagram: ["merge","Tenant + locale","Catalog version","Shared cache key","Scoped snapshot"],
    format: "JavaScript",
    scene: "Application instances share product snapshots keyed by tenant and language.",
    code: "const key = JSON.stringify(['catalog',tenantId,locale,version])\nconst hit = await sharedCache.get(key)",
    prompt: "Why add a version to the key?",
    walkthrough: "A new representation can use a fresh namespace while older entries expire naturally, avoiding accidental reuse of incompatible values.",
    question: "Why include tenant and locale?",
    answer: "Omitting inputs risks serving another tenant's data or the wrong translation. Also enforce access independently."
  },
  "17-eventual-consistency": {
    diagram: ["decision","Incoming snapshot","Higher version?","Apply total","Drop stale update"],
    format: "JavaScript",
    scene: "A follower counter catches up when delayed events arrive out of order.",
    code: "if (event.version > current.version) {\n  current = {version:event.version,count:event.total}\n}",
    prompt: "How does this converge after reordering?",
    walkthrough: "Each complete snapshot carries a monotonic version. The highest accepted version wins regardless of delivery order.",
    question: "When is dropping older events correct?",
    answer: "A newer complete snapshot supersedes earlier totals. Incremental deltas may still require replay."
  },
  "17-database-scaling": {
    diagram: ["split","Database traffic","Writes","Historical reads","Primary","Reporting replica"],
    format: "JavaScript",
    scene: "A dashboard routes read-only historical queries to a replica and keeps updates on the writer.",
    code: "const conn = query.historical ? reportingPool : primaryPool\nreturn conn.query(query.sql,query.params)",
    prompt: "Which reads are candidates for reporting infrastructure?",
    walkthrough: "Historical reports often tolerate delayed replication and heavy scans. Isolating them can protect live transaction latency.",
    question: "What should you measure before adding replicas?",
    answer: "Identify read pressure, write contention, slow queries and storage limits. Replicas do little for a saturated writer."
  },
  "17-horizontal-and-vertical-partitioning": {
    diagram: ["compare","Split by region","Rows · horizontal","Move biography","Columns · vertical"],
    format: "SQL",
    scene: "A profile service separates rarely used biographies from frequently read names and groups customers by region.",
    code: "CREATE TABLE bios (user_id bigint PRIMARY KEY, body text);\nSELECT id,name FROM users WHERE region='west';",
    prompt: "Why separate biography text?",
    walkthrough: "Common name lookups can read narrower records. Fetch longer text through the user key only when the profile screen needs it.",
    question: "How do the partition directions differ?",
    answer: "Vertical separation groups columns by access pattern. Horizontal partitioning distributes rows by a key such as region."
  },
  "17-observability": {
    diagram: ["fan","API request","Trace spans","Latency","Log entry"],
    format: "JavaScript",
    scene: "A support engineer correlates a slow request with its downstream trace and request duration.",
    code: "logger.info({traceId,route,durationMs})\nlatency.observe({route},durationMs)",
    prompt: "How do the signals connect?",
    walkthrough: "A latency metric highlights a slow route. A matching trace ID connects a request log with detailed spans across dependent services.",
    question: "Why avoid trace IDs as metric labels?",
    answer: "Per-request identifiers create unbounded time series. Keep them in logs and traces and aggregate metrics by route."
  },

  // Software Architecture and Design Patterns
  "18-mvc": {
    diagram: ["flow","HTTP request","Controller","Model lookup","List data","View template","HTML response"],
    format: "JavaScript",
    scene: "A catalog controller asks the model for visible books and selects a list template.",
    code: "async function list(req,res) {\n  const books = await catalog.visibleTo(req.user)\n  res.render('books',{books})\n}",
    prompt: "Where does the controller hand off responsibility?",
    walkthrough: "It retrieves visible books from the model and passes a prepared collection to a named view.",
    question: "What should the template avoid?",
    answer: "Keep database access and business rules in the model or service so views only present selected data."
  },
  "18-mvp": {
    diagram: ["flow","Balance cents","Presenter","Format amount","Passive view"],
    format: "JavaScript",
    scene: "A presenter converts a balance into display text and tells a passive view what to show.",
    code: "class Presenter {\n  constructor(view) { this.view = view }\n  show(cents) { this.view.setBalance((cents/100).toFixed(2)) }\n}",
    prompt: "What does the presenter transform?",
    walkthrough: "It converts integer cents to a decimal display string before invoking the view's narrow display method.",
    question: "How can you test the presenter without a screen?",
    answer: "Supply a recording view and assert which message it receives for a known balance."
  },
  "18-mvvm": {
    diagram: ["merge","Items present","Not busy","View model","Enable submit"],
    format: "JavaScript",
    scene: "A checkout view binds its submit button to a derived readiness property.",
    code: "const vm = {\n  items:[], busy:false,\n  get canSubmit(){ return this.items.length>0 && !this.busy }\n}",
    prompt: "When is submission allowed?",
    walkthrough: "There must be at least one item and no operation in progress. Computing both conditions together prevents contradictory button state.",
    question: "What connects changes to the view?",
    answer: "A binding or observation mechanism must notify the view when inputs change. A plain getter alone has no subscription."
  },
  "18-monolithic": {
    diagram: ["fan","One deployment","Catalog","Checkout","Admin"],
    format: "JavaScript",
    scene: "A small shop deploys its checkout, catalog and admin routes in one application.",
    code: "app.use('/catalog',catalog)\napp.use('/checkout',checkout)\napp.use('/admin',admin)",
    prompt: "What is deployed together?",
    walkthrough: "All three routers execute within one application release, simplifying local calls but coupling their rollout and scaling.",
    question: "Does a single deployment require tightly coupled code?",
    answer: "Clear module interfaces can keep boundaries intact while retaining simple deployment."
  },
  "18-microservices": {
    diagram: ["flow","Billing","Outbox","Paid event","Fulfillment"],
    format: "JavaScript",
    scene: "A billing service publishes a paid event that fulfillment consumes independently.",
    code: "await outbox.append({type:'InvoicePaid',invoiceId,version:1})",
    prompt: "Why write an outbox entry?",
    walkthrough: "Recording an event with the business change in the same transaction allows a separate process to publish it reliably afterward.",
    question: "How do teams evolve the contract?",
    answer: "Prefer additive changes, test consumer expectations and support old versions during migrations."
  },
  "18-modular-monolith": {
    diagram: ["exchange","Scheduling","Membership","Can this user book?","Eligibility decision"],
    format: "JavaScript",
    scene: "A scheduling module requests eligibility through the membership module's public API.",
    code: "import {canBook} from './membership/index.js'\nif (await canBook(user)) await schedule.reserve(slot)",
    prompt: "Which module decides eligibility?",
    walkthrough: "Membership owns the decision. Scheduling uses the returned answer without depending on private membership records.",
    question: "What breaks the boundary?",
    answer: "Reading another module's private tables or internals couples changes. Keep ownership behind explicit interfaces."
  },
  "18-serverless": {
    diagram: ["flow","Storage event","Function","Check version","Resize once"],
    format: "JavaScript",
    scene: "A storage event triggers a short function that prepares a thumbnail.",
    code: "export async function handler(event) {\n  return resizeOnce(event.objectId,event.version)\n}",
    prompt: "How is the input identified?",
    walkthrough: "The event carries an object ID and version so an invocation can distinguish a duplicate delivery from a newly uploaded revision.",
    question: "Why avoid relying on warm memory?",
    answer: "Instances may be replaced or run concurrently. Keep required state and deduplication outside process memory."
  },
  "18-event-driven": {
    diagram: ["split","Shipment event","Email listener","Analytics listener","Notify customer","Record dispatch"],
    format: "JavaScript",
    scene: "A shipment event triggers customer email and analytics independently.",
    code: "events.subscribe('shipped',sendTracking)\nevents.subscribe('shipped',recordDispatch)",
    prompt: "What can run independently?",
    walkthrough: "Tracking notifications and dispatch analytics respond to the same event. They can use separate retries when delivered through independent subscriptions.",
    question: "How do you trace a failed downstream action?",
    answer: "Carry event and correlation IDs, record consumer outcomes and provide replay for durable events."
  },
  "18-clean-architecture": {
    diagram: ["layers","Framework adapters","Use case · refund","Domain · paid orders"],
    format: "JavaScript",
    scene: "A refund use case depends on an abstract payment operation supplied by the outer layer.",
    code: "const makeRefund = payments => async order => {\n  if (!order.paid) throw Error('Unpaid')\n  return payments.reverse(order.id)\n}",
    prompt: "What policy can be tested without a payment provider?",
    walkthrough: "An unpaid order must be refused before reversal. A fake payment dependency can prove no external call occurred.",
    question: "Which way should imports point?",
    answer: "Domain policy defines its needs. Framework and storage adapters depend on those contracts."
  },
  "18-hexagonal-architecture": {
    diagram: ["split","Stock port","Test adapter","DB adapter","Fixed count","Live inventory"],
    format: "TypeScript",
    scene: "A warehouse can swap a test stock provider for a database-backed adapter.",
    code: "interface StockPort { count(sku:string): Promise<number> }\nconst fake:StockPort = {count:async () => 8}",
    prompt: "How does the fake satisfy the contract?",
    walkthrough: "Its count operation returns a promise containing a number, so the use case can exercise stock logic without a database.",
    question: "What distinguishes a port from an adapter?",
    answer: "The port defines required behavior. An adapter translates a specific external system to that behavior."
  },
  "18-micro-frontends": {
    diagram: ["flow","App shell","Load module","Mount panel","Unmount on exit"],
    format: "JavaScript",
    scene: "A shell loads a separately owned account panel only when its route opens.",
    code: "const accounts = await import('./accounts/entry.js')\nconst unmount = accounts.mount(container,{user})",
    prompt: "What does the shell need to provide?",
    walkthrough: "The container identifies where to render and the context supplies approved user information. The feature owns its internal screen.",
    question: "Why define an unmount contract?",
    answer: "Leaving a route must release listeners, subscriptions and DOM state before another application takes over."
  },
  "18-bff": {
    diagram: ["merge","Invoice service","Phone requirements","Mobile backend","Compact response"],
    format: "JavaScript",
    scene: "A mobile backend returns a compact invoice summary while desktop receives more detail.",
    code: "const mobileView = invoice => ({\n  id:invoice.id,total:invoice.total,status:invoice.status\n})",
    prompt: "What does this projection save?",
    walkthrough: "It sends only the mobile screen's fields, reducing transfer size and coupling to the full internal invoice model.",
    question: "What should stay out of a backend for frontend?",
    answer: "Shared pricing and authorization rules belong in common domain services to prevent inconsistent outcomes."
  },
  "18-soa": {
    diagram: ["split","Customer service","Shipping","Billing","Delivery address","Invoice address"],
    format: "TypeScript",
    scene: "Shipping and billing share a governed customer lookup contract across different platforms.",
    code: "interface CustomersV1 {\n  getAddress(id:string): Promise<Address>\n}",
    prompt: "Why version the interface?",
    walkthrough: "Existing consumers rely on request and response shapes. A versioned boundary lets clients migrate on different schedules.",
    question: "How can a shared service become a bottleneck?",
    answer: "Many consumers depend on its latency and availability. Version contracts and define failure handling."
  },
  "18-solid": {
    diagram: ["split","Writer interface","CSV writer","JSON writer","CSV report","JSON report"],
    format: "TypeScript",
    scene: "A report generator accepts a writer interface so new output formats require no change to report calculation.",
    code: "interface Writer { write(rows:Row[]): string }\nconst exportRows = (rows:Row[],w:Writer) => w.write(rows)",
    prompt: "How would you introduce a spreadsheet writer?",
    walkthrough: "Supply another implementation that accepts the same rows and returns the agreed string format, such as CSV.",
    question: "Which principles are illustrated?",
    answer: "Dependency inversion targets an abstraction and open-closed design permits new writers without editing the export logic."
  },
  "18-dry": {
    diagram: ["merge","Cart","Invoice","Shared lineTotal","Quantity × price"],
    format: "JavaScript",
    scene: "The cart and invoice use the same line-total rule to avoid conflicting calculations.",
    code: "const lineTotal = ({qty,cents}) => qty*cents\nconst totals = lines.map(lineTotal)",
    prompt: "Which change now has a single owner?",
    walkthrough: "A future line-level adjustment can be applied in the common calculation so invoice and cart stay consistent.",
    question: "When should similar code stay separate?",
    answer: "Two calculations may have different owners or future rules. Share the underlying knowledge only when it truly changes together."
  },
  "18-kiss": {
    diagram: ["fan","Status lookup","New","Paid","Sent"],
    format: "JavaScript",
    scene: "A dashboard displays one of three fixed statuses using a lookup table.",
    code: "const labels = {new:'New',paid:'Paid',sent:'Sent'}\nconst label = labels[state] ?? 'Unknown'",
    prompt: "What happens for an unknown status?",
    walkthrough: "The nullish fallback supplies a visible default, avoiding an undefined label when the server introduces a new state.",
    question: "When would a table become inadequate?",
    answer: "Transition rules and side effects may justify a state machine. Simple lookup suits static mapping."
  },
  "18-yagni": {
    diagram: ["flow","Current need","JSON export","Ship feature"],
    format: "JavaScript",
    scene: "A team exports the one format current users need and delays a speculative plugin system.",
    code: "const exportReport = rows => JSON.stringify(rows)",
    prompt: "Why return JSON directly?",
    walkthrough: "The only proven requirement is a JSON export. A separate plugin registry would add behavior that no current caller needs.",
    question: "What evidence justifies adding abstraction later?",
    answer: "Several real formats with common behavior reveal a stable extension point and measurable demand."
  },
  "18-separation-of-concerns": {
    diagram: ["flow","Load data","Calculate total","Render view"],
    format: "JavaScript",
    scene: "An invoice screen separates data loading, calculation and rendering.",
    code: "const lines = await loadInvoice(id)\nconst total = calculate(lines)\nrenderInvoice(lines,total)",
    prompt: "Where should a currency rounding bug be fixed?",
    walkthrough: "The calculation layer owns numeric rules. Its tests can verify rounding independently of data fetching and display.",
    question: "Which part is simplest to unit test?",
    answer: "A pure calculation takes explicit inputs and needs neither a browser nor a network connection."
  },
  "18-dependency-injection": {
    diagram: ["merge","Deadline","Injected clock","Compare time","Expired flag"],
    format: "JavaScript",
    scene: "A subscription test supplies a fixed clock so expiration checks are repeatable.",
    prompt: "How do you test the exact expiry instant?",
    walkthrough: "Pass a clock function returning the same value as the deadline. The inclusive comparison should return true.",
    question: "Why inject time?",
    answer: "A controlled clock lets tests cover exact boundaries without waiting or depending on machine time."
  },
  "18-composition-over-inheritance": {
    diagram: ["flow","Report data","Formatter","Delivery function","Sent report"],
    format: "JavaScript",
    scene: "A report combines a formatter and delivery function to support new combinations.",
    prompt: "What order do the operations follow?",
    walkthrough: "The formatter transforms the data first. Its result becomes the sender's argument and the sender's result is returned.",
    question: "Why avoid a subclass per combination?",
    answer: "Independent behaviors can be recombined at runtime without multiplying the class hierarchy."
  },
  "18-singleton": {
    diagram: ["merge","Module A","Module B","Shared pool","Database"],
    format: "JavaScript",
    scene: "A process shares one connection pool imported from a module.",
    code: "// pool.js\nexport const pool = new Pool({max:8})",
    prompt: "What does the module export share?",
    walkthrough: "Consumers resolving the same module instance use the same pool, allowing idle connections to be reused within the application.",
    question: "Is this a singleton across all servers?",
    answer: "Module caching generally shares it within one runtime instance. Each process may create its own pool."
  },
  "18-factory": {
    diagram: ["split","Formatter factory","JSON","Other","JSON.stringify","String"],
    format: "JavaScript",
    scene: "A report endpoint chooses a serialization function from the requested format.",
    prompt: "When is the format selected?",
    walkthrough: "Factory invocation returns the appropriate conversion function. The caller can then apply it repeatedly to different values.",
    question: "What does a factory isolate?",
    answer: "It centralizes construction or selection so callers can use one contract without knowing each implementation."
  },
  "18-builder": {
    diagram: ["flow","Base path","Add query","Set page","Encoded URL"],
    format: "JavaScript",
    scene: "A search builder assembles optional parameters before generating a URL.",
    code: "const query = new URLSearchParams()\nquery.set('q','maps')\nquery.set('page','2')\nconst url = '/search?'+query.toString()",
    prompt: "How does the builder handle escaping?",
    walkthrough: "Search parameters store raw names and values. Serialization applies URL encoding when producing the final query string.",
    question: "Why build in steps?",
    answer: "Optional parts can be validated and encoded independently before producing the final representation."
  },
  "18-observer": {
    diagram: ["fan","Stock publisher","List view","Badge","Price alert"],
    format: "JavaScript",
    scene: "A live stock panel subscribes to updates and releases its subscription when closed.",
    code: "const listeners = new Set()\nconst subscribe = fn => {\n  listeners.add(fn)\n  return () => listeners.delete(fn)\n}",
    prompt: "How would a publisher deliver a change?",
    walkthrough: "Iterate the subscribed functions and pass each the new value. Removing a function stops its future notifications.",
    question: "Why return an unsubscribe function?",
    answer: "The caller can remove the precise listener and release references when the view disappears."
  },
  "18-strategy": {
    diagram: ["split","Shipping strategy","Pickup","Courier","No delivery fee","Add fee"],
    format: "JavaScript",
    scene: "A delivery estimator swaps local pickup and courier pricing based on the selected method.",
    prompt: "Who decides the shipping formula?",
    walkthrough: "The caller supplies a function implementing the selected policy. Total calculation only adds the returned amount to the subtotal.",
    question: "What should each strategy guarantee?",
    answer: "Accept the agreed inputs and return a price in the same units so callers can switch implementations safely."
  },
  "18-adapter": {
    diagram: ["flow","Vendor row","Adapter","Convert cents","UI amount"],
    format: "JavaScript",
    scene: "A legacy service reports monetary amounts in cents and the UI expects decimal units.",
    code: "const adapt = row => ({\n  id:row.order_no,amount:row.amount_cents/100\n})",
    prompt: "How does this adapter reconcile incompatible fields?",
    walkthrough: "It renames the vendor order identifier and converts hundredths into major currency units at a single boundary.",
    question: "Where should conversions live?",
    answer: "Keep vendor naming and units at the integration boundary. Test representative payloads and rounding requirements."
  },
  "18-repository": {
    diagram: ["flow","Booking service","Repository","Active query","Reservations"],
    format: "JavaScript",
    scene: "A booking service retrieves active reservations without knowing database query syntax.",
    code: "const reservations = {\n  activeFor: userId => db.find({userId,state:'active'})\n}",
    prompt: "Where does the active-state filter belong?",
    walkthrough: "The repository operation encodes that query condition so multiple consumers share a consistent definition of active.",
    question: "What makes this different from exposing a database client?",
    answer: "A repository offers domain operations and hides persistence choices behind a narrow interface."
  },
  "18-facade": {
    diagram: ["flow","Export facade","Read lines","Render PDF","Store file"],
    format: "JavaScript",
    scene: "An export button calls one operation that collects, formats and stores the report.",
    code: "async function exportInvoice(id) {\n  const rows = await readLines(id)\n  return savePDF(await renderPDF(rows))\n}",
    prompt: "How much does the export caller need to know?",
    walkthrough: "A single identifier starts retrieval, formatting and storage. The returned result identifies the saved output.",
    question: "What should a facade expose on failure?",
    answer: "A meaningful result or error that helps callers recover without understanding every subsystem."
  },
  "18-decorator": {
    diagram: ["flow","Caller","Count invocation","Wrapped function","Forward result"],
    format: "JavaScript",
    scene: "A team adds call counting around an existing calculation without changing its callers.",
    prompt: "When does the call count increase?",
    walkthrough: "The wrapper increments before invoking the target. Failed attempts are counted along with successful ones.",
    question: "What must a transparent decorator preserve?",
    answer: "Forward inputs, return values and errors consistently. Methods may also require preserving their receiver."
  },
  "18-proxy": {
    diagram: ["decision","Preview proxy","Decoder exists?","Reuse decoder","Create decoder"],
    format: "JavaScript",
    scene: "A media viewer delays construction of its expensive decoder until the first preview.",
    code: "let decoder\nconst preview = bytes => (decoder ??= createDecoder()).read(bytes)",
    prompt: "When is the decoder allocated?",
    walkthrough: "The first read creates the object through nullish assignment. Subsequent reads reuse the same decoder.",
    question: "How does this differ from an adapter?",
    answer: "A proxy controls access through the expected interface. An adapter translates between different interfaces."
  },
  "18-command": {
    diagram: ["cycle","Record move","Execute +10","Undo stack","Undo −10"],
    format: "JavaScript",
    scene: "A drawing editor records reversible movement as an object for its undo stack.",
    code: "const move = {\n  execute(){ shape.x += 10 },\n  undo(){ shape.x -= 10 }\n}\nmove.execute()\nhistoryStack.push(move)",
    prompt: "Which information enables this undo?",
    walkthrough: "The fixed displacement is known and reversible. Applying the opposite displacement restores the previous coordinate in stack order.",
    question: "When is an inverse operation insufficient?",
    answer: "Destructive changes may lose original state. Capture a snapshot or the affected values before executing."
  },

  // DevOps, Cloud and Deployment
  "19-linux-fundamentals": {
    diagram: ["split","Slow service","Disk pressure","CPU pressure","df -h","ps by CPU"],
    format: "Shell",
    scene: "A Linux operator checks whether an API slowdown correlates with disk pressure or a busy process.",
    code: "df -h\nps -eo pid,comm,%cpu,%mem --sort=-%cpu | head",
    prompt: "What does each diagnostic reveal?",
    walkthrough: "The filesystem summary shows capacity and free space. Sorting processes by CPU places the largest current consumers near the top.",
    question: "Why check both CPU and storage?",
    answer: "High CPU can indicate compute pressure, while a full filesystem can prevent writes and stall services."
  },
  "19-shell-scripting": {
    diagram: ["decision","Report file exists?","Count lines","Skip command"],
    format: "Shell",
    scene: "A nightly script counts lines only when the report is a regular file.",
    prompt: "What happens when the report is missing?",
    walkthrough: "The file test fails. Short-circuit evaluation prevents the line counter from opening a nonexistent file.",
    question: "Why quote a path variable?",
    answer: "Quoting preserves spaces and prevents unintended word splitting or pathname expansion."
  },
  "19-docker": {
    diagram: ["layers","Node base image","Locked dependencies","Application source","Non-root runtime"],
    format: "Dockerfile",
    scene: "A Node service builds dependencies in a reusable layer and runs as a non-root user.",
    code: "FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nUSER node\nCMD [\"node\",\"server.js\"]",
    prompt: "Why change users before the start command?",
    walkthrough: "Dependencies and source are prepared during the build. The running server needs only the permissions required for its work.",
    question: "Why copy manifests first?",
    answer: "Dependency installation can reuse its cached layer when only source files change. Exclude local modules and secrets from the context."
  },
  "19-docker-compose": {
    diagram: ["exchange","API container","Redis cache","Resolve host cache · GET","Value or miss"],
    format: "YAML",
    scene: "An application connects to a cache using a service name inside a shared development network.",
    code: "services:\n  api:\n    build: .\n    environment:\n      CACHE_HOST: cache\n  cache:\n    image: redis:7",
    prompt: "How do the containers discover each other?",
    walkthrough: "Compose provides service-name resolution on its shared network. The application receives the cache host through its environment.",
    question: "Why avoid localhost for the cache host?",
    answer: "Each container has its own loopback. Compose resolves the service name on its network."
  },
  "19-kubernetes": {
    diagram: ["fan","Deployment","Pod A","Pod B","Pod C"],
    format: "YAML",
    scene: "A deployment keeps three replicas of an API and exposes only ready instances to traffic.",
    code: "apiVersion: apps/v1\nkind: Deployment\nmetadata: {name: catalog}\nspec:\n  replicas: 3\n  selector: {matchLabels: {app: catalog}}\n  template:\n    metadata: {labels: {app: catalog}}\n    spec:\n      containers:\n        - name: api\n          image: catalog:1\n          readinessProbe:\n            httpGet: {path: /ready, port: 8080}",
    prompt: "Why repeat the application label?",
    walkthrough: "The deployment selector must match the pod template labels so the controller can identify the replicas it manages.",
    question: "How do readiness and liveness differ?",
    answer: "Readiness controls service traffic. Liveness determines whether an unhealthy container should restart."
  },
  "19-ci-cd-pipelines": {
    diagram: ["flow","Checkout","Install","Test suite","Build","Artifact","Deploy"],
    format: "Shell",
    scene: "A release pipeline stops if installation, tests or a production build fails.",
    code: "set -eu\nnpm ci\nnpm test\nnpm run build",
    prompt: "Which failure prevents publication?",
    walkthrough: "An unsuccessful command ends this simple script under set -e. The build only runs after installation and tests succeed.",
    question: "Why promote the same artifact across environments?",
    answer: "Rebuilding can introduce dependency or tooling differences. Promotion preserves the tested output."
  },
  "19-github-actions": {
    diagram: ["flow","Pull request","Hosted runner","Checkout","Install","Run tests","Check result"],
    format: "YAML",
    scene: "A pull request runs tests on a hosted runner with read-only repository access.",
    code: "name: Checks\non: [pull_request]\npermissions: {contents: read}\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci\n      - run: npm test",
    prompt: "What triggers this workflow?",
    walkthrough: "A pull request event starts a hosted job. Checkout populates the workspace before dependency installation and testing.",
    question: "Why minimize workflow permissions?",
    answer: "Test code and dependencies execute within the job. Limiting the token reduces unnecessary repository access."
  },
  "19-jenkins": {
    diagram: ["flow","Jenkinsfile","Agent","Install stage","Test stage"],
    format: "Groovy",
    scene: "A Jenkins pipeline gives installation and tests separate failure reports.",
    code: "pipeline {\n  agent any\n  stages {\n    stage('Install') { steps { sh 'npm ci' } }\n    stage('Test') { steps { sh 'npm test' } }\n  }\n}",
    prompt: "Where do stage failures appear?",
    walkthrough: "Jenkins reports the named stage containing the failed command. A failed install normally stops progression to the test stage.",
    question: "Why keep the Jenkinsfile in source control?",
    answer: "Pipeline changes can be reviewed, versioned and reproduced alongside the application."
  },
  "19-nginx": {
    diagram: ["decision","Incoming URL","File exists?","Serve asset","App entry HTML"],
    format: "Nginx",
    scene: "A web server serves real files directly and falls back to the app shell for client routes.",
    code: "location / {\n  try_files $uri $uri/ /index.html;\n}",
    prompt: "How does the fallback resolve a client route?",
    walkthrough: "Nginx first checks for the requested file and directory. A missing path passes to the application entry document.",
    question: "Why separate API locations?",
    answer: "A general fallback can return HTML with status 200 for missing API endpoints. Route APIs explicitly."
  },
  "19-pm2": {
    diagram: ["split","PM2 status","Running time","Restart count"],
    format: "Shell",
    scene: "An operator checks whether an application repeatedly restarted after a release.",
    prompt: "What does the process manager track?",
    walkthrough: "The status view identifies managed applications and their state, resource use, uptime and restart history.",
    question: "Why inspect restart counts alongside status?",
    answer: "A running process may be cycling through crashes. Compare uptime with recent logs and health probes."
  },
  "19-aws": {
    diagram: ["exchange","CLI","AWS STS","GetCallerIdentity","Account + ARN"],
    format: "Shell",
    scene: "A deployment check confirms which AWS identity is active before selecting an account.",
    code: "aws sts get-caller-identity",
    prompt: "What identity information is returned?",
    walkthrough: "The response identifies the active account and caller ARN, helping distinguish an assumed role from another configured identity.",
    question: "Why verify identity before an operation?",
    answer: "Multiple profiles and assumed roles can point to different accounts. Confirm the expected principal and deployment target."
  },
  "19-azure": {
    diagram: ["flow","Azure CLI","Account","Subscription","Resource groups"],
    format: "Shell",
    scene: "An Azure team checks its selected subscription before reviewing resource groups.",
    code: "az account show --query '{name:name,id:id}'\naz group list --query '[].name'",
    prompt: "What does the projection change?",
    walkthrough: "The query selects only the subscription name and ID for inspection. It leaves the active subscription unchanged.",
    question: "How does a resource group help operations?",
    answer: "It groups related resources for management, access assignments and lifecycle planning within a subscription."
  },
  "19-google-cloud": {
    diagram: ["flow","Active identity","Cloud project","Enabled services"],
    format: "Shell",
    scene: "A developer verifies the active Google Cloud project before inspecting services.",
    code: "gcloud config get-value project\ngcloud services list --enabled",
    prompt: "Why check enabled services?",
    walkthrough: "Choosing the correct project is only one requirement. The service API also needs to be available in that project.",
    question: "Why distinguish project from identity?",
    answer: "An identity can access multiple projects. The selected project determines the default target and quota context."
  },
  "19-vercel": {
    diagram: ["flow","/catalog/book","Rewrite","index.html","Client route"],
    format: "JSON",
    scene: "A static frontend rewrites catalog detail URLs to its client entry point in vercel.json.",
    code: "{\"rewrites\":[{\"source\":\"/catalog/:path*\",\"destination\":\"/index.html\"}]}",
    prompt: "How does a rewrite affect the address bar?",
    walkthrough: "The server serves the entry document while the browser retains the original catalog URL for the client router.",
    question: "Why scope the rewrite?",
    answer: "Broad fallbacks can mask missing files and API failures. Test direct navigation and actual assets separately."
  },
  "19-netlify": {
    diagram: ["flow","Git change","Build command","dist directory","Published site"],
    format: "TOML",
    scene: "A Netlify build publishes generated assets from the dist directory.",
    code: "[build]\n  command = \"npm run build\"\n  publish = \"dist\"",
    prompt: "What connects the build and deployment steps?",
    walkthrough: "The build command must create files under the configured publish directory. Only that output is meant for delivery.",
    question: "Why can a successful build still serve a missing page?",
    answer: "The publish path may point to the wrong output. Verify the deployed directory contains the entry file."
  },
  "19-cloudflare": {
    diagram: ["exchange","Browser","Edge worker","Health request","Edge ready"],
    format: "JavaScript",
    scene: "An edge worker returns a tiny public health response without contacting the origin.",
    code: "export default {\n  async fetch() { return new Response('Edge ready') }\n}",
    prompt: "Where does the response originate?",
    walkthrough: "The worker constructs a response directly for the incoming request, avoiding an additional round trip to an origin application.",
    question: "What does this health check miss?",
    answer: "It confirms the worker can respond but says nothing about origin or database availability."
  },
  "19-aws-ec2": {
    diagram: ["flow","AWS region","Reservations","EC2 instances","State check"],
    format: "Shell",
    scene: "An operator inspects virtual machine states in the configured AWS region.",
    code: "aws ec2 describe-instances --query 'Reservations[].Instances[].[InstanceId,State.Name]'",
    prompt: "Why query the reservation collection?",
    walkthrough: "The API groups instances under reservations. The projection extracts the instance identifier and current state within each group.",
    question: "Is running enough to establish service health?",
    answer: "The guest can be running while the app is unavailable. Check instance status and application probes."
  },
  "19-aws-s3": {
    diagram: ["exchange","Client","S3 bucket","HEAD images/logo.png","Metadata only"],
    format: "Shell",
    scene: "An asset pipeline checks an uploaded image's size and metadata without retrieving its body.",
    code: "aws s3api head-object --bucket example-assets --key images/logo.png",
    prompt: "What identifies this object?",
    walkthrough: "A bucket name and exact key locate the object. The slash-separated prefix organizes keys without requiring filesystem directories.",
    question: "Why use a metadata request?",
    answer: "It exposes properties such as length and content type without downloading the object. It still requires appropriate permissions."
  },
  "19-aws-lambda": {
    diagram: ["flow","S3 upload","Event records","Lambda","Thumbnail per version"],
    format: "JavaScript",
    scene: "An event-driven function processes each newly uploaded image using a deduplication key.",
    code: "export async function handler(event) {\n  for (const r of event.Records) {\n    await thumbnailOnce(r.s3.bucket.name,r.s3.object.key,r.s3.object.sequencer)\n  }\n}",
    prompt: "Why iterate over records?",
    walkthrough: "A single invocation can contain multiple notifications. Each requires its own identity and processing result for safe replay.",
    question: "Can storage events arrive more than once?",
    answer: "Duplicate delivery is possible. Use a stable identity and make processing safe to repeat."
  },
  "19-infrastructure-as-code": {
    diagram: ["flow","Replica setting","Review diff","Apply plan","Compare state"],
    format: "Terraform",
    scene: "A team puts replica settings under version control so reviewers see capacity changes.",
    code: "variable \"replicas\" {\n  type = number\n  default = 3\n}",
    prompt: "What does the default value achieve?",
    walkthrough: "A deployment can use three replicas unless the environment explicitly supplies a different numeric value.",
    question: "Why can live resources differ from code?",
    answer: "Manual changes or failed deployments create drift. Compare actual resources with declared state regularly."
  },
  "19-terraform": {
    diagram: ["merge","Declared resources","Provider state","Terraform plan","Review changes"],
    format: "Terraform",
    scene: "A reviewer previews whether a database setting would update in place or require replacement.",
    prompt: "What does the plan compare?",
    walkthrough: "Terraform examines desired configuration, recorded resource identity and current provider information to propose changes without applying them.",
    question: "Why protect Terraform state?",
    answer: "It maps resources to real identifiers and may contain sensitive values. Restrict access and coordinate concurrent writers."
  },
  "19-ssl-tls-certificates": {
    diagram: ["fan","Certificate","Hostnames","Expiry","Trust chain"],
    format: "Shell",
    scene: "An operator checks a certificate file's names and expiry before rotating it.",
    code: "openssl x509 -in site.pem -noout -dates -subject -ext subjectAltName",
    prompt: "Which field should contain the public hostname?",
    walkthrough: "The subject alternative name extension lists covered names. Inspect it alongside validity dates and the served chain.",
    question: "Is a valid date sufficient?",
    answer: "Clients also verify the hostname and trusted certification path. Check the certificate actually served after deployment."
  },
  "19-monitoring-and-logging": {
    diagram: ["split","API response","Structured log","Failure metric","Search by ID","Alert on rate"],
    format: "JavaScript",
    scene: "A checkout emits a structured completion log and updates a failure counter for alerts.",
    code: "logger.info({requestId,route,status})\nif (status >= 500) failures.inc({route})",
    prompt: "Which events increment the counter?",
    walkthrough: "Responses in the server-error range enter the failure metric. The structured log also retains successful requests for comparison.",
    question: "Why use both signals?",
    answer: "Metrics expose rates over time. Logs provide the details of individual requests needed for diagnosis."
  },
  "19-blue-green-deployment": {
    diagram: ["compare","Before switch","Blue serves traffic","After readiness","Green serves traffic"],
    format: "YAML",
    scene: "A team verifies the green environment before switching a service selector from blue.",
    code: "spec:\n  selector:\n    app: checkout\n    color: green",
    prompt: "How is traffic shifted?",
    walkthrough: "The service selector chooses the green pods by label. They must be ready before the previous environment stops receiving traffic.",
    question: "Why can rollback still fail?",
    answer: "An incompatible database change can break the previous application. Keep schema changes backward compatible through the transition."
  },
  "19-canary-deployment": {
    diagram: ["split","Account hash","5% cohort","95% cohort","New release","Stable release"],
    format: "JavaScript",
    scene: "A release initially reaches about five percent of accounts using a stable cohort.",
    code: "const version = stableHash(accountId) % 100 < 5 ? 'new' : 'stable'",
    prompt: "Why use a stable account hash?",
    walkthrough: "Returning visitors remain in the same cohort as long as the key, hash function and threshold stay fixed.",
    question: "What would stop the rollout?",
    answer: "Compare error rate, latency and business outcomes with the control. Pause or revert when agreed thresholds are breached."
  },

  // Testing and Performance Optimization
  "20-unit-testing": {
    diagram: ["flow","3 × 250¢","lineTotal","Assert 750¢"],
    format: "JavaScript",
    scene: "A billing function is checked in isolation with a known price and quantity.",
    code: "assert.equal(lineTotal({qty:3,cents:250}),750)",
    prompt: "How is the expected value derived?",
    walkthrough: "Three units at 250 cents each should produce 750 cents. Keeping the assertion independent of the helper catches arithmetic errors.",
    question: "What makes this test deterministic?",
    answer: "Fixed inputs and no network, clock or shared state make the outcome repeatable."
  },
  "20-integration-testing": {
    diagram: ["flow","Insert book","Test DB","Read by ID","Compare title"],
    format: "JavaScript",
    scene: "A repository test writes to a test database and reads through the actual mapping code.",
    code: "const id = await repo.insert({title:'Map'})\nassert.equal((await repo.find(id)).title,'Map')",
    prompt: "What does the round trip verify?",
    walkthrough: "It exercises insertion, generated identity, retrieval and field mapping together, exposing inconsistencies hidden by a mocked repository.",
    question: "Why use an isolated database?",
    answer: "Schema constraints and query behavior are part of the test. Roll back or reset fixtures to avoid cross-test effects."
  },
  "20-end-to-end-testing": {
    diagram: ["flow","Test cart","Place order","Sandbox checkout","Verify heading"],
    format: "JavaScript",
    scene: "A browser completes a checkout against a sandbox and observes an order confirmation.",
    code: "await page.getByRole('button',{name:'Place test order'}).click()\nawait expect(page.getByRole('heading')).toHaveText('Order received')",
    prompt: "Which result establishes user-visible success?",
    walkthrough: "The final confirmation heading demonstrates navigation to the success state. A stronger workflow also verifies the sandbox order was recorded.",
    question: "Why limit full journey tests?",
    answer: "They cover many layers but cost more to run and diagnose. Use lower-level checks for most combinations."
  },
  "20-api-testing": {
    diagram: ["merge","HTTP 200","Title is string","Contract check"],
    format: "JavaScript",
    scene: "An API contract test checks both success status and response structure.",
    code: "const res = await client.get('/books/42')\nassert.equal(res.status,200)\nassert.equal(typeof res.body.title,'string')",
    prompt: "What does the type assertion protect?",
    walkthrough: "Response consumers expect a title string. Returning a number or omitting the field would violate that contract.",
    question: "Why check more than status?",
    answer: "A successful HTTP response can still omit required fields or contain the wrong types."
  },
  "20-regression-testing": {
    diagram: ["compare","Old blank search","Empty list","Fixed blank search","All products"],
    format: "JavaScript",
    scene: "A blank search once hid every product. A test preserves the corrected behavior.",
    code: "assert.deepEqual(search(products,'   '),products)",
    prompt: "Why test whitespace rather than just an empty string?",
    walkthrough: "Spaces are nonempty input until normalized. The fixture reproduces the exact boundary that previously hid all rows.",
    question: "How do you confirm the test covers the bug?",
    answer: "Demonstrate failure against the old behavior and success after the fix with the same input."
  },
  "20-load-testing": {
    diagram: ["flow","5 virtual users","10 s run","Local API","Rate + latency"],
    format: "JavaScript",
    scene: "A team exercises a local test server with five simulated users for a short interval.",
    code: "import http from 'k6/http'\nexport const options = {vus:5,duration:'10s'}\nexport default function () { http.get('http://127.0.0.1:8080/items') }",
    prompt: "What workload is specified?",
    walkthrough: "Five virtual users repeatedly request the local endpoint for ten seconds. The achieved request rate depends on response time.",
    question: "Why monitor failures and latency together?",
    answer: "A rejecting service can look fast. Compare accepted throughput, percentiles and errors with the target workload."
  },
  "20-test-driven-development": {
    diagram: ["cycle","Failing test","Minimal fix","Green tests","Refactor"],
    format: "JavaScript",
    scene: "A developer specifies free shipping at exactly the threshold before changing the implementation.",
    code: "assert.equal(shipping(5000),0)\nassert.equal(shipping(4999),250)",
    prompt: "Why include both sides of the boundary?",
    walkthrough: "Testing the threshold and one unit below catches switching a greater-than-or-equal comparison to a strict comparison.",
    question: "What follows a failing test?",
    answer: "Make the smallest behavior change that passes. Refactor with the checks still green."
  },
  "20-jest": {
    diagram: ["flow","Empty cart","total([])","Expect 0"],
    format: "JavaScript",
    scene: "An invoice utility has a dedicated test for the empty-cart boundary.",
    prompt: "What is the expected result for no items?",
    walkthrough: "Zero is the additive identity. The assertion exposes implementations that return undefined or throw on an empty collection.",
    question: "When should you use toEqual instead of toBe?",
    answer: "Use structural comparison for separate objects and arrays. Use identity comparison for references or primitives."
  },
  "20-vitest": {
    diagram: ["flow","Register test","Evaluate 2 + 3","Expect 5"],
    format: "JavaScript",
    scene: "A Vite project verifies arithmetic without loading a browser.",
    prompt: "What runs before the equality check?",
    walkthrough: "The test runner registers a named case and invokes its function, where the arithmetic result is compared with five.",
    question: "When would a simulated DOM be useful?",
    answer: "Component tests may require browser-like elements and events. Real layout behavior still needs a browser test."
  },
  "20-react-testing-library": {
    diagram: ["flow","Render form","Click Join","Wait for alert","Verify message"],
    format: "JSX",
    scene: "A form test submits an empty field and checks the error users can perceive.",
    code: "render(<Signup/>)\nawait userEvent.click(screen.getByRole('button',{name:'Join'}))\nexpect(await screen.findByRole('alert')).toHaveTextContent('Email required')",
    prompt: "Why wait for the alert?",
    walkthrough: "Form validation can update after an interaction. An asynchronous query waits for the accessible message to appear before asserting its content.",
    question: "Why query by role?",
    answer: "Accessible names and roles describe user-visible behavior and remain stable when internal markup changes."
  },
  "20-cypress": {
    diagram: ["flow","Click Save","Retry query","Saved visible"],
    format: "JavaScript",
    scene: "A browser check clicks Save and waits for the confirmation message.",
    prompt: "How is the second command evaluated?",
    walkthrough: "Cypress locates confirmation text and retries the visibility assertion until it succeeds or reaches its timeout.",
    question: "Why avoid fixed sleeps in Cypress?",
    answer: "Retried queries and assertions wait for observable state, reducing timing-dependent failures."
  },
  "20-playwright": {
    diagram: ["flow","Role locator","Wait for button","Click Save","Assert result"],
    format: "JavaScript",
    scene: "A test locates a button using its accessible name and verifies the completed interaction.",
    prompt: "Why locate Save by role as well as name?",
    walkthrough: "It targets an actionable button and excludes unrelated text labels. The interaction waits for an actionable matching element.",
    question: "Why prefer locators to stored DOM handles?",
    answer: "Locators resolve elements again as the page changes and support actionability checks before interaction."
  },
  "20-supertest": {
    diagram: ["exchange","Supertest","Express app","GET /items","Expect status 200"],
    format: "JavaScript",
    scene: "An Express test requests the item collection without managing a listening port manually.",
    prompt: "What layers does this call exercise?",
    walkthrough: "It sends an HTTP request through the application's routing and middleware stack and checks the returned response status.",
    question: "How would you test a private endpoint?",
    answer: "Exercise both an authenticated fixture and an unauthenticated request, checking status and allowed fields."
  },
  "20-core-web-vitals": {
    diagram: ["fan","Page visit","LCP","INP","CLS"],
    format: "JavaScript",
    scene: "A storefront collects field measurements for loading, responsiveness and visual stability.",
    code: "import {onLCP,onINP,onCLS} from 'web-vitals'\nonLCP(report)\nonINP(report)\nonCLS(report)",
    prompt: "What does the reporting callback receive?",
    walkthrough: "The measurement library produces metric records containing names and values that a reporting function can group by page and release.",
    question: "Why examine the 75th percentile?",
    answer: "It reflects a broad user experience beyond the median. Segment by device class to expose distinct bottlenecks."
  },
  "20-lighthouse": {
    diagram: ["flow","Local build","Lab audit","JSON report","Compare runs"],
    format: "Shell",
    scene: "A team audits the local production build before and after image changes.",
    code: "npx lighthouse http://127.0.0.1:4173 --only-categories=performance --output=json --output-path=report.json",
    prompt: "What artifact supports later comparison?",
    walkthrough: "The command saves a machine-readable performance report. Keep build identity and test conditions with it.",
    question: "Why repeat lab runs?",
    answer: "CPU and network variability can shift results. Compare multiple controlled runs and validate against real-user data."
  },
  "20-lcp-inp-and-cls": {
    diagram: ["compare","Hero load","LCP","Filter interaction","INP","Banner shift","CLS"],
    format: "JavaScript",
    scene: "A page loads its hero late, delays a filter click and shifts when a banner appears.",
    code: "const signals = {hero:'LCP', filter:'INP', banner:'CLS'}\nconsole.table(signals)",
    prompt: "Which metric corresponds to delayed visual response?",
    walkthrough: "INP measures interaction responsiveness through the next paint. LCP describes major content loading and CLS tracks unexpected shifts.",
    question: "Which fix targets each symptom?",
    answer: "Prioritize the hero resource, split long interaction tasks and reserve dimensions for late content."
  },
  "20-lazy-loading": {
    diagram: ["decision","Image near viewport?","Fetch image","Defer request"],
    format: "HTML",
    scene: "A product list delays images far below the first viewport.",
    code: "<img loading=\"lazy\" src=\"/detail.webp\" width=\"640\" height=\"480\" alt=\"Side view\">",
    prompt: "Why provide width and height when deferring download?",
    walkthrough: "The browser can reserve the image's aspect ratio before loading it, reducing movement as the user scrolls.",
    question: "Which image should generally load eagerly?",
    answer: "A likely largest visible element should be discoverable early. Deferring it can delay first useful content."
  },
  "20-tree-shaking": {
    diagram: ["split","Utilities module","Used export","Unused pure export","Keep in bundle","Remove at build"],
    format: "JavaScript",
    scene: "A bundle imports one named utility so unused exports can be removed.",
    code: "import {formatDate} from './utils.js'\nconsole.log(formatDate(today))",
    prompt: "Why use a static named import?",
    walkthrough: "A bundler can trace which exports are referenced at build time and remove unused, side-effect-free code.",
    question: "What prevents elimination of unused imports?",
    answer: "Top-level side effects may require a module to execute. Keep pure utilities separate from initialization."
  },
  "20-code-splitting": {
    diagram: ["flow","Open report","Load chunk","Evaluate module","Draw chart"],
    format: "JavaScript",
    scene: "A chart downloads only after the user opens a detailed report.",
    code: "const {draw} = await import('./chart.js')\ndraw(report)",
    prompt: "Which operation waits for the new chunk?",
    walkthrough: "The dynamic import resolves after module evaluation. Chart rendering can call the exported function at that point.",
    question: "When can splitting hurt performance?",
    answer: "Too many tiny sequential chunks add round trips. Measure time to the requested interaction."
  },
  "20-bundle-optimization": {
    diagram: ["flow","Build assets","Sort by size","Inspect imports","Remove duplication"],
    format: "Shell",
    scene: "A team inspects production assets for repeated libraries and large optional modules.",
    code: "npm run build\ndu -h dist/assets/* | sort -h",
    prompt: "What does the sorted listing reveal?",
    walkthrough: "The largest emitted assets appear at the end. Inspect those files for duplication or code unrelated to the initial screen.",
    question: "Why examine more than compressed size?",
    answer: "Transfer size omits parse, compilation and execution cost. Profile main-thread work too."
  },
  "20-image-compression": {
    diagram: ["flow","Source photo","Resize to 640","WebP encode","Thumbnail"],
    format: "JavaScript",
    scene: "A gallery generates a smaller WebP thumbnail from a full-resolution photo.",
    code: "await sharp('photo.jpg').resize({width:640,withoutEnlargement:true})\n  .webp({quality:78}).toFile('thumb.webp')",
    prompt: "Why disable enlargement?",
    walkthrough: "Small originals should retain their existing dimensions. Upscaling creates more pixels without recovering additional detail.",
    question: "How do you select a quality level?",
    answer: "Compare visual artifacts and byte savings at the rendered size using representative images."
  },
  "20-http-caching": {
    diagram: ["decision","Image requested","Fresh under 600 s?","Reuse response","Revalidate"],
    format: "HTTP",
    scene: "A shared product illustration can be reused for ten minutes before its freshness expires.",
    prompt: "How long may caches reuse the response?",
    walkthrough: "A fresh stored representation may be reused for up to six hundred seconds under these directives, accounting for its existing age.",
    question: "What can happen after expiration?",
    answer: "A client can revalidate with an ETag and receive 304 when unchanged, avoiding another full body transfer."
  },
  "20-database-optimization": {
    diagram: ["merge","Rows scanned","Buffers accessed","Query plan","Compare indexes"],
    format: "SQL",
    scene: "A database test compares scanned rows before and after optimizing an account report.",
    code: "EXPLAIN (ANALYZE,BUFFERS) SELECT count(*) FROM invoices WHERE customer_id=7;",
    prompt: "What do buffer statistics add?",
    walkthrough: "They show whether database pages were found in cache or read from storage, helping explain changes beyond execution time.",
    question: "Why benchmark with representative data?",
    answer: "Selectivity and cache state influence the plan. Tiny fixtures can hide expensive scans."
  },
  "20-memory-profiling": {
    diagram: ["flow","Open modal","Attach listener","Close modal","Abort subscription"],
    format: "JavaScript",
    scene: "A test repeatedly opens and closes a modal while tracking active event subscriptions.",
    code: "const ctrl = new AbortController()\nwindow.addEventListener('resize',resize,{signal:ctrl.signal})\n// On close\nctrl.abort()",
    prompt: "How does abort prevent retention?",
    walkthrough: "The signal owns the event registration. Calling abort removes the listener so its closure stops holding the closed view through the window.",
    question: "How do you confirm retained DOM objects?",
    answer: "Compare heap snapshots after repeat cycles and follow retaining references to listeners or caches."
  },
  "20-performance-monitoring": {
    diagram: ["flow","Mark start","Load report","Mark ready","Measure elapsed"],
    format: "JavaScript",
    scene: "A release monitor measures the period from selecting a report to its data becoming ready.",
    code: "performance.mark('report-start')\nawait loadReport()\nperformance.measure('report-ready','report-start')",
    prompt: "What time interval is included?",
    walkthrough: "The mark starts before the asynchronous read and measurement ends after it settles successfully. Visible painting may still require a later measurement.",
    question: "Why track this custom interval?",
    answer: "Page-load metrics omit later workflows. A named measure isolates the action people actually experience."
  },

  // Generative AI
  "21-machine-learning": {
    diagram: ["flow","Training set","Fit model","Test inputs","Compare labels"],
    format: "Python",
    scene: "A support desk trains a classifier on labeled tickets and evaluates it on unseen examples.",
    code: "model.fit(train_x,train_y)\npredicted = model.predict(test_x)\nprint(accuracy_score(test_y,predicted))",
    prompt: "Which examples influence fitted parameters?",
    walkthrough: "Fit consumes only training features and labels. Test labels are reserved for comparing predictions with known outcomes.",
    question: "Why split before fitting transformations?",
    answer: "Learning preprocessing from test examples leaks information and inflates reported performance."
  },
  "21-deep-learning": {
    diagram: ["flow","784 pixels","128 hidden units","ReLU","10 scores"],
    format: "Python",
    scene: "A handwriting model converts 784 input pixels into ten class scores through a hidden layer.",
    code: "from torch import nn\nnet = nn.Sequential(nn.Linear(784,128),nn.ReLU(),nn.Linear(128,10))",
    prompt: "Why does a handwritten digit need ten outputs?",
    walkthrough: "One score represents each digit from zero through nine. The hidden layer learns features useful for separating those classes.",
    question: "Why include a nonlinear activation?",
    answer: "Consecutive linear layers otherwise collapse into one affine transformation, limiting patterns the model can learn."
  },
  "21-transformers": {
    diagram: ["merge","Query × keys","Scale by √d","Softmax weights","Weighted values"],
    format: "Python",
    scene: "A translation model assigns different weights to earlier words when interpreting an ambiguous term.",
    code: "scores = (q @ k.transpose(-2,-1)) / math.sqrt(q.size(-1))\ncontext = scores.softmax(dim=-1) @ v",
    prompt: "How is the context vector constructed?",
    walkthrough: "A query scores available keys, softmax normalizes the scores and their weighted sum combines the corresponding values.",
    question: "What does the scaling factor prevent?",
    answer: "Large dot products can push softmax toward saturation. Scaling by the square root of key dimension controls their magnitude."
  },
  "21-tokens": {
    diagram: ["flow","Question","Tokenizer","Token IDs","Count IDs"],
    format: "Python",
    scene: "A help assistant measures input size before adding conversation history.",
    code: "ids = tokenizer.encode(question)\nprint(len(ids))",
    prompt: "What is counted by len here?",
    walkthrough: "The tokenizer produces a sequence of vocabulary identifiers. Depending on configuration it may also add model-specific special tokens.",
    question: "Why is a word count unreliable?",
    answer: "Tokens can split a word into multiple pieces. The exact segmentation depends on the tokenizer, language and punctuation."
  },
  "21-context-window": {
    diagram: ["layers","Instructions","Conversation history","Retrieved passages","Output reserve"],
    format: "JavaScript",
    scene: "A document assistant reserves room for the answer before adding retrieved passages.",
    code: "const available = limit - instructionTokens - historyTokens - outputReserve\nconst passages = fitByTokenCount(ranked,available)",
    prompt: "Where does the history compete for space?",
    walkthrough: "Instructions, prior turns, retrieved text and the planned answer all consume capacity. Reserve output space before selecting evidence.",
    question: "What should be removed first when space runs out?",
    answer: "Drop redundant or low-relevance evidence while preserving essential instructions and the user's current question."
  },
  "21-prompt-engineering": {
    diagram: ["flow","Ticket text","Label rules","Model choice","Validate label"],
    format: "JavaScript",
    scene: "A triage prompt requests one label and provides an explicit fallback for ambiguous tickets.",
    code: "const prompt = ['Choose billing, login or unknown.',\n  'Use unknown when evidence is insufficient.',\n  JSON.stringify({ticket})].join('\\n')",
    prompt: "Why specify an unknown category?",
    walkthrough: "A defined fallback lets the model flag insufficient evidence instead of forcing every ambiguous message into a known queue.",
    question: "How do you assess a prompt change?",
    answer: "Test old and new prompts on the same held-out inputs, including edge cases. Compare per-class errors and response validity."
  },
  "21-fine-tuning": {
    diagram: ["flow","Review pairs","Tune model","Held-out set","Compare errors"],
    format: "Python",
    scene: "A team tunes a classifier to follow its support taxonomy using reviewed examples.",
    code: "training_row = {\"messages\":[\n  {\"role\":\"user\",\"content\":\"Cannot sign in\"},\n  {\"role\":\"assistant\",\"content\":\"login\"}\n]}",
    prompt: "What does a training pair communicate?",
    walkthrough: "The input represents a realistic user request and the reviewed assistant response demonstrates the target label and format.",
    question: "When is retrieval more suitable than tuning?",
    answer: "Frequently changing facts belong in a maintained knowledge source. Tuning suits stable behavior or output conventions."
  },
  "21-embeddings": {
    diagram: ["merge","Refund rules","Return policy","Encode both","Cosine similarity"],
    format: "Python",
    scene: "A search service compares a question with article vectors using normalized similarity.",
    code: "a,b = encoder.encode(['refund rules','return policy'],normalize_embeddings=True)\nscore = float(a @ b)",
    prompt: "What does a larger score suggest?",
    walkthrough: "With this encoder and unit normalization, a higher dot product indicates closer direction. It does not establish that two statements are equivalent.",
    question: "Why normalize before using a dot product?",
    answer: "For unit vectors the dot product equals cosine similarity and removes magnitude as a ranking factor."
  },
  "21-vector-database": {
    diagram: ["merge","Query vector","Workspace filter","Vector search","Top 5 passages"],
    format: "JavaScript",
    scene: "An internal assistant searches only the permitted workspace for similar passages.",
    code: "hits = await index.search({vector,topK:5,filter:{workspace:authorizedId}})",
    prompt: "What does the workspace filter protect?",
    walkthrough: "Retrieval is constrained to the caller's verified workspace before content is passed into the generation step.",
    question: "Why filter during retrieval?",
    answer: "Unauthorized candidates must stay outside model context. Filtering also avoids wasting the top results on inaccessible records."
  },
  "21-chunking": {
    diagram: ["compare","Chunk 1","Tokens 1–400","Chunk 2","Tokens 351–750","Shared text","Tokens 351–400"],
    format: "Python",
    scene: "A meeting transcript is split into overlapping token windows so a sentence crossing a boundary keeps context.",
    code: "pieces = [tokens[i:i+400] for i in range(0,len(tokens),350)]",
    prompt: "Why advance by 350 for a 400-token window?",
    walkthrough: "The fifty-token overlap repeats nearby context. A passage spanning a boundary may remain intact in one chunk.",
    question: "What does overlap cost?",
    answer: "Here adjacent windows share up to fifty tokens. Extra context increases storage, retrieval duplication and input cost."
  },
  "21-semantic-search": {
    diagram: ["flow","Lost parcel","Embed query","Find neighbors","Missing delivery"],
    format: "JavaScript",
    scene: "A customer searches for a lost parcel and finds an article titled Missing Delivery.",
    code: "const q = await embed('Where is my parcel?')\nconst hits = await docs.nearest(q,5)",
    prompt: "What is compared at search time?",
    walkthrough: "The query vector is compared with indexed passage embeddings so related meaning can rank highly even with different wording.",
    question: "When should keyword matching be combined with vectors?",
    answer: "Exact tracking codes and rare product names may have weak semantic representations. Lexical search preserves precise matches."
  },
  "21-reranking": {
    diagram: ["flow","30 passages","Score pairs","Sort by score","Top 3 passages"],
    format: "Python",
    scene: "A help desk retrieves thirty candidates cheaply and uses a second model to choose the best three.",
    code: "scores = reranker.predict([(query,d.text) for d in docs])\nbest = sorted(zip(scores,docs),key=lambda x:x[0],reverse=True)[:3]",
    prompt: "How does the second scoring stage differ?",
    walkthrough: "It evaluates the query and each passage together, then sorts candidates by their resulting pair scores.",
    question: "Can reranking recover a missing document?",
    answer: "It only reorders candidates. Measure initial recall separately from final ranking quality."
  },
  "21-llm-apis": {
    diagram: ["exchange","Server adapter","LLM API","Notes + output limit","Generated summary"],
    format: "JavaScript",
    scene: "A server adapter requests a short summary with a bounded output length and cancellation signal.",
    code: "const result = await llm.generate({\n  model,input:notes,maxOutputTokens:180,signal\n})",
    prompt: "Why impose an output budget?",
    walkthrough: "It bounds generation work for one request. Check whether a limited response finished normally before treating it as complete.",
    question: "Why isolate the provider call?",
    answer: "Centralize authentication, deadlines, usage accounting and error handling while keeping application logic provider independent."
  },
  "21-streaming-responses": {
    diagram: ["cycle","Read delta","Create text node","Append to chat","Await next delta"],
    format: "JavaScript",
    scene: "A chat window paints each text fragment as it arrives and retains the partial response on interruption.",
    code: "for await (const delta of textStream) {\n  output.append(document.createTextNode(delta))\n}",
    prompt: "Why append text nodes?",
    walkthrough: "Received fragments are external content. Text nodes display them literally without interpreting embedded markup as active HTML.",
    question: "What latency does streaming improve?",
    answer: "Time to first visible text can fall even when total completion time stays similar. Track completion separately."
  },
  "21-structured-output": {
    diagram: ["decision","Model response","Valid label schema?","Route ticket","Reject output"],
    format: "JSON Schema",
    scene: "A triage system requires a machine-readable label before routing a ticket.",
    prompt: "Which responses satisfy the label constraint?",
    walkthrough: "The object needs a label matching one of the declared values. Additional properties require their own restriction if unwanted.",
    question: "Does a valid schema guarantee a correct decision?",
    answer: "A valid label may still misclassify the ticket. Validate the structure and measure semantic accuracy against reviewed labels."
  },
  "21-multimodal-ai": {
    diagram: ["merge","Screenshot","User question","Multimodal model","Control location"],
    format: "JavaScript",
    scene: "A support assistant receives a screenshot and the user's description of a missing toolbar.",
    code: "const input = [\n  {type:'text',text:'Locate the missing control.'},\n  {type:'image',image:screenshot}\n]",
    prompt: "What does pairing the image and text achieve?",
    walkthrough: "The question defines which detail to inspect while the image supplies evidence the text alone may not contain.",
    question: "Why remove unrelated screenshot regions?",
    answer: "Cropping can improve visual focus and avoid transmitting irrelevant personal information. Preserve enough context to interpret the issue."
  },
  "21-hallucination-evaluation": {
    diagram: ["merge","Claims","Source passages","Review evidence","Support rate"],
    format: "JavaScript",
    scene: "A policy assistant is checked sentence by sentence against retrieved passages.",
    code: "const supported = claims.filter(c => c.review === 'supported').length\nconst rate = claims.length ? supported/claims.length : null",
    prompt: "How is support rate calculated?",
    walkthrough: "Count verified supported claims and divide by all examined claims. No claims produce an undefined assessment instead of a perfect score.",
    question: "Why review cited evidence directly?",
    answer: "A plausible reference may exist yet fail to support the claim. Check entailment and separately measure important omissions."
  },
  "21-quality-and-accuracy": {
    diagram: ["split","True positives","Add false positives","Add false negatives","Precision denominator","Recall denominator"],
    format: "JavaScript",
    scene: "A classifier identifies urgent tickets in a queue dominated by routine requests.",
    code: "const precision = tp/(tp+fp)\nconst recall = tp/(tp+fn)",
    prompt: "Which mistake affects recall most directly?",
    walkthrough: "False negatives are missed urgent tickets. They increase recall's denominator without increasing its numerator.",
    question: "Why can high accuracy hide a bad urgent classifier?",
    answer: "Predicting routine for every item can score well on imbalanced data while missing every urgent case."
  },
  "21-cost-and-latency": {
    diagram: ["merge","Input cost","Output cost","Total request cost"],
    format: "JavaScript",
    scene: "A report generator logs input and output costs separately with end-to-end response time.",
    code: "const cost = (inTokens*inRate + outTokens*outRate)/1e6\nconst elapsedMs = performance.now()-start",
    prompt: "Why price inputs and outputs separately?",
    walkthrough: "Providers may assign different rates per million tokens. Weight each count by its own rate before combining the costs.",
    question: "How would you reduce cost safely?",
    answer: "Remove redundant context and cap output, then compare task quality, latency and cost on the same workload."
  },
  "21-large-language-models": {
    diagram: ["cycle","Input tokens","Next-token scores","Select token","Extend context"],
    format: "Python",
    scene: "A language model predicts the next token of a draft from its preceding tokens.",
    code: "with torch.no_grad():\n    logits = model(input_ids).logits[:, -1, :]\n    next_id = logits.argmax(dim=-1)",
    prompt: "What does the final position represent?",
    walkthrough: "The last sequence position provides scores for the next token conditioned on all visible preceding input tokens.",
    question: "Why can fluent output be factually wrong?",
    answer: "Training rewards likely continuations. A high-probability token sequence need not be supported by external evidence."
  },
  "21-small-language-models": {
    diagram: ["decision","Local classifier","Confident result?","Return label","Send for review"],
    format: "JavaScript",
    scene: "A lightweight on-device model routes common requests and sends uncertain cases for review.",
    code: "const result = await local.classify(text)\nreturn result.confidence >= threshold ? result.label : review(text)",
    prompt: "How does uncertain input reach a reviewer?",
    walkthrough: "The classifier's confidence is compared with a chosen threshold. Scores below that line bypass automatic routing.",
    question: "How should the threshold be chosen?",
    answer: "Calibrate on representative validation data and balance missed cases against escalation cost and latency."
  },
  "21-natural-language-processing": {
    diagram: ["flow","Inbox text","Normalize case","Split words","Count terms"],
    format: "Python",
    scene: "An inbox filter normalizes case before counting recurring customer terms.",
    code: "from collections import Counter\nwords = message.casefold().split()\nprint(Counter(words).most_common(3))",
    prompt: "Why normalize case before counting?",
    walkthrough: "It combines differently capitalized occurrences into a single entry, reducing artificial variation in the frequency ranking.",
    question: "What does whitespace tokenization miss?",
    answer: "Punctuation can stay attached and some languages lack word-separating spaces. Use language-aware segmentation when needed."
  },
  "21-openai-api": {
    diagram: ["exchange","App server","OpenAI","Responses · notes + task","Output text"],
    format: "JavaScript",
    scene: "A server summarizes anonymized meeting notes using a configured OpenAI model.",
    code: "import OpenAI from 'openai'\nconst client = new OpenAI()\nconst response = await client.responses.create({\n  model:process.env.OPENAI_MODEL,input:'List decisions from '+notes\n})\nconsole.log(response.output_text)",
    prompt: "Which part supplies the generated summary?",
    walkthrough: "The SDK's output text helper collects generated text. The application should also handle refusals or incomplete output before displaying it.",
    question: "Why create the SDK client on the server?",
    answer: "Server-side configuration protects the API key and gives the application control over request limits and data handling."
  },
  "21-gemini-api": {
    diagram: ["exchange","App server","Gemini","Generate a title","Title candidate"],
    format: "JavaScript",
    scene: "A server uses Gemini to draft a concise title from an approved article.",
    code: "import {GoogleGenAI} from '@google/genai'\nconst ai = new GoogleGenAI({apiKey:process.env.GEMINI_API_KEY})\nconst result = await ai.models.generateContent({\n  model:process.env.GEMINI_MODEL,contents:'Suggest a title for '+article\n})\nconsole.log(result.text)",
    prompt: "How is the article supplied?",
    walkthrough: "The method receives a model selection and contents containing the instruction and approved source text. The response exposes generated text for review.",
    question: "How should an empty response be handled?",
    answer: "Inspect the response status and available candidate information. Offer a fallback instead of publishing a blank title."
  },
  "21-claude-api": {
    diagram: ["flow","Article","Messages request","Content blocks","Extract text"],
    format: "JavaScript",
    scene: "An editorial service asks Claude for a short abstract and reads only text content blocks.",
    code: "import Anthropic from '@anthropic-ai/sdk'\nconst client = new Anthropic()\nconst reply = await client.messages.create({\n  model:process.env.CLAUDE_MODEL,max_tokens:200,\n  messages:[{role:'user',content:'Summarize '+article}]\n})\nfor (const part of reply.content) if (part.type==='text') console.log(part.text)",
    prompt: "What does the token limit control?",
    walkthrough: "It bounds the generated response. Inspect the stop reason before treating a potentially truncated abstract as complete.",
    question: "Why inspect block types?",
    answer: "A message can contain structured blocks alongside text. Handle each supported type explicitly."
  },
  "21-hugging-face": {
    diagram: ["flow","Review text","Tokenizer","Classifier","Label + score"],
    format: "Python",
    scene: "A team loads a text classification pipeline to label short product reviews.",
    code: "from transformers import pipeline\nclassify = pipeline('text-classification',model=model_id)\nprint(classify('Delivery was quick'))",
    prompt: "What does a pipeline combine?",
    walkthrough: "It prepares input for the model, runs inference and converts predictions into labels and scores suitable for the caller.",
    question: "Why record the model revision?",
    answer: "Weights, tokenizer and labels can change. Pin reviewed versions for reproducible evaluation."
  },
  "21-ollama": {
    diagram: ["exchange","Local app","Ollama","POST /api/chat","JSON message"],
    format: "JavaScript",
    scene: "A developer sends a test chat to a local Ollama instance using an installed model.",
    code: "const r = await fetch('http://localhost:11434/api/chat',{\n  method:'POST',body:JSON.stringify({model,stream:false,\n    messages:[{role:'user',content:'Explain a queue'}]})\n})\nif (r.ok) console.log((await r.json()).message.content)",
    prompt: "Where does inference take place?",
    walkthrough: "The URL targets an Ollama server on the same machine as the requesting process. That server must have the chosen model available.",
    question: "Why disable streaming for this client?",
    answer: "It reads one complete JSON document. A streaming response requires incremental parsing of individual records."
  },
  "21-langchain-js": {
    diagram: ["flow","User message","Chat model","Invoke","Message content"],
    format: "JavaScript",
    scene: "A JavaScript app reuses one configured chat model for catalog summaries.",
    code: "const message = await model.invoke([\n  {role:'user',content:'Summarize the catalog changes: '+changes}\n])\nconsole.log(message.content)",
    prompt: "What does the invocation return?",
    walkthrough: "The chat model returns a message object. Its content may contain text or structured parts depending on the model and request.",
    question: "What does the abstraction leave provider-specific?",
    answer: "Supported features, limits, pricing and some response metadata differ. Test the chosen integration against the actual workload."
  },
  "21-llamaindex": {
    diagram: ["flow","Documents","Vector index","Query engine","Grounded answer"],
    format: "Python",
    scene: "A knowledge assistant indexes approved manuals and queries the resulting retrieval engine.",
    code: "from llama_index.core import VectorStoreIndex\nindex = VectorStoreIndex.from_documents(documents)\nanswer = index.as_query_engine().query('How do I export a report?')",
    prompt: "What does indexing prepare?",
    walkthrough: "Documents are divided into retrievable units and represented for similarity search. The query engine can then select relevant context for answering.",
    question: "What needs refreshing after a manual changes?",
    answer: "Update affected document chunks and embeddings, remove obsolete versions and verify source references."
  },
  "21-vercel-ai-sdk": {
    diagram: ["merge","Provider model","Prompt","generateText","Release summary"],
    format: "JavaScript",
    scene: "A writing tool requests one completed release summary from an AI SDK provider model.",
    code: "import {generateText} from 'ai'\nconst {text} = await generateText({\n  model,prompt:'Summarize these changes: '+changes\n})",
    prompt: "Which part determines the provider?",
    walkthrough: "The configured model instance supplies the provider integration. The shared generation function accepts the prompt and returns the generated text.",
    question: "When would a streaming interface work better?",
    answer: "Interactive long answers benefit from early text. A background job can await the complete result."
  },
  "21-text-generation": {
    diagram: ["cycle","Context","Predict scores","Choose next token","Append token"],
    format: "Python",
    scene: "A drafting service generates a bounded continuation from tokenized input.",
    code: "ids = model.generate(**inputs,max_new_tokens=80,do_sample=False)\nprint(tokenizer.decode(ids[0],skip_special_tokens=True))",
    prompt: "What does max_new_tokens constrain?",
    walkthrough: "It limits tokens added beyond the input. Decoder-only outputs can include the original prompt when decoding the entire sequence.",
    question: "How does sampling affect variation?",
    answer: "Sampling draws from a probability distribution. Greedy decoding selects the highest-scoring next token at each step."
  },
  "21-image-generation": {
    diagram: ["merge","Illustration prompt","1024 × 1024","Image model","Review draft"],
    format: "JavaScript",
    scene: "A catalog team requests a neutral illustration with consistent framing and reviews it before publishing.",
    code: "const request = {prompt:'Blue ceramic mug on a cream table, side view',\n  width:1024,height:1024}\nconst draft = await imageService.generate(request)",
    prompt: "What is the role of the requested dimensions?",
    walkthrough: "They specify the intended canvas shape within the adapter's supported sizes. Composition and subject placement still require review.",
    question: "Why persist generation settings?",
    answer: "Model version, prompt and dimensions help reproduce or compare variants. Visual review still checks accuracy and consistency."
  },
  "21-speech-to-text": {
    diagram: ["flow","Lecture audio","Transcribe","Timed segments","Captions"],
    format: "JavaScript",
    scene: "A lecture recorder transcribes speech while retaining timestamps for navigation.",
    code: "const result = await speech.transcribe({audio, timestamps:true})\nfor (const part of result.segments) addCaption(part.start,part.text)",
    prompt: "How can a caption seek to the right audio?",
    walkthrough: "Each recognized segment carries a starting time. Selecting its text can move playback to that position.",
    question: "How would you evaluate a transcript?",
    answer: "Compare against reviewed text using word error rate and inspect names, accents and background noise separately."
  },
  "21-text-to-speech": {
    diagram: ["flow","Select paragraph","Clear queue","Set language","Speak"],
    format: "JavaScript",
    scene: "A reading app speaks a selected paragraph and stops previous narration before changing sections.",
    code: "speechSynthesis.cancel()\nconst line = new SpeechSynthesisUtterance(paragraph)\nline.lang = 'en-IN'\nspeechSynthesis.speak(line)",
    prompt: "Why cancel before speaking the next paragraph?",
    walkthrough: "Cancellation clears queued and active speech so the new selection starts without reading outdated paragraphs first.",
    question: "Why provide playback controls and text?",
    answer: "Voice availability and pronunciation vary. Users need to pause, replay or read the original content."
  },
  "21-document-intelligence": {
    diagram: ["decision","Extract total","High confidence?","Reconcile items","Manual review"],
    format: "JavaScript",
    scene: "An invoice importer extracts totals and routes low-confidence readings to manual verification.",
    code: "const total = result.fields.total\nif (!total || total.confidence < threshold) return review(file)\nreturn reconcile(total.value,items)",
    prompt: "What happens when the total is missing?",
    walkthrough: "The guard sends the whole document to review before attempting arithmetic. Accepted candidates are still checked against line items.",
    question: "Why compare against line items?",
    answer: "A confident extraction can still choose the wrong number. Independent arithmetic checks catch inconsistent totals."
  },
  "21-ai-chatbots": {
    diagram: ["merge","Last six turns","Allowed passages","Current question + context","Chat reply"],
    format: "JavaScript",
    scene: "A support chatbot keeps a bounded conversation and includes only authorized help passages with each question.",
    code: "const context = await retrieveAllowed(user,question)\nconst reply = await chat.answer({history:turns.slice(-6),context,question})",
    prompt: "Why restrict history to recent turns?",
    walkthrough: "A bounded context reduces cost and unrelated details. Persist essential task state separately when earlier facts remain necessary.",
    question: "How do you avoid mixing conversations?",
    answer: "Scope history by authenticated owner and conversation ID, validate access before retrieval and expire unused state."
  },

  // AI Agents, MCP and Automation
  "22-agentic-ai": {
    diagram: ["decision","Review evidence","Enough context?","Summarize","Look up source"],
    format: "JavaScript",
    scene: "A research assistant decides whether existing evidence suffices or another catalog lookup is needed.",
    code: "const next = evidence.length ? 'summarize' : 'lookup'\nawait steps[next](state)",
    prompt: "How is the next step chosen?",
    walkthrough: "The current evidence determines whether another lookup is necessary. The available steps restrict the system to known operations.",
    question: "When is a fixed workflow preferable?",
    answer: "Known steps with strict ordering are easier to test deterministically. Delegate only decisions that benefit from adaptation."
  },
  "22-ai-agents": {
    diagram: ["flow","User question","Propose tool","Validate call","Run lookup","Return evidence","Answer"],
    format: "JavaScript",
    scene: "A library assistant proposes a book search and receives verified results before answering.",
    code: "const proposal = await agent.choose(question,availableTools)\nconst result = await runApprovedRead(proposal,user)\nreturn agent.answer(question,result)",
    prompt: "What separates a proposal from execution?",
    walkthrough: "The agent chooses an operation. The application independently checks permission and input, runs the read and returns verified data.",
    question: "Why feed the result back to the model?",
    answer: "A proposed action proves nothing about its outcome. Ground the answer in the tool's actual response."
  },
  "22-autonomous-agents": {
    diagram: ["decision","Agent step","Budget remaining?","Continue if needed","Hand off"],
    format: "JavaScript",
    scene: "A background assistant explores a documentation question with a strict step budget.",
    code: "for (let i=0;i<4 && !state.done;i++) {\n  state = await nextReadOnlyStep(state)\n}\nif (!state.done) requestReview(state)",
    prompt: "What ends the loop?",
    walkthrough: "A finished state stops it early. Otherwise the fourth iteration exhausts the budget and unresolved work moves to review.",
    question: "Why require a stopping condition beyond model judgment?",
    answer: "Repeated actions can waste resources. Enforce deadlines, costs and explicit handoff criteria externally."
  },
  "22-multi-agent-systems": {
    diagram: ["flow","Topic","Research agent","Collected evidence","Review agent"],
    format: "JavaScript",
    scene: "A documentation team separates source collection from independent evidence checking.",
    code: "const evidence = await researcher.collect(topic)\nconst verdict = await reviewer.check(claims,evidence)",
    prompt: "What information should the reviewer receive?",
    walkthrough: "Provide the original claims and underlying sources so the review can check support independently of the researcher's conclusions.",
    question: "What can make multiple agents worse?",
    answer: "Coordination increases latency and shared assumptions can propagate errors. Compare against a simpler baseline with identical cases."
  },
  "22-function-calling": {
    diagram: ["flow","Proposed call","Parse city","Forecast function","Weather result"],
    format: "JavaScript",
    scene: "A weather assistant proposes a typed city argument to a forecast function.",
    code: "const args = citySchema.parse(call.arguments)\nconst result = await forecast(args.city)",
    prompt: "Why parse the proposed arguments?",
    walkthrough: "The model may supply invalid types or unsupported fields. The schema establishes the shape the forecast function can safely accept.",
    question: "Who actually executes the function?",
    answer: "The application validates a proposed call, applies permissions and dispatches it. The model only supplies the requested operation."
  },
  "22-tool-calling": {
    diagram: ["decision","Tool request","Registered name?","Validate + invoke","Reject call"],
    format: "JavaScript",
    scene: "A travel assistant selects from approved read-only operations and rejects unknown names.",
    code: "const tools = new Map([['routes',findRoutes],['times',getTimes]])\nconst run = tools.get(call.name)\nif (!run) throw Error('Unknown operation')\nreturn run(validate(call),user)",
    prompt: "What happens when the operation is unknown?",
    walkthrough: "Registry lookup fails before dispatch. No unapproved function is evaluated or loaded dynamically.",
    question: "Why use a fixed registry?",
    answer: "It bounds available operations and gives each handler a place to check permissions and input shape."
  },
  "22-agent-memory": {
    diagram: ["decision","Language preference","User opted in?","Save per user","Discard"],
    format: "JavaScript",
    scene: "A tutor remembers a learner's preferred example language only when the learner opts in.",
    code: "if (consent) await preferences.save(user.id,{language})\nconst prefs = await preferences.get(user.id)",
    prompt: "What is the memory key?",
    walkthrough: "The authenticated user's identifier scopes the preference. A single shared global preference could accidentally affect unrelated users.",
    question: "What belongs outside long-term memory?",
    answer: "Avoid unnecessary sensitive details and unverified conclusions. Support correction, removal and retention limits."
  },
  "22-reasoning-and-planning": {
    diagram: ["flow","Check availability","Verify times","Build options"],
    format: "JavaScript",
    scene: "An event planner breaks a request into observable tasks with explicit prerequisites.",
    code: "const tasks = [\n  {id:'availability',requires:[]},\n  {id:'options',requires:['availability']}\n]",
    prompt: "Which task is ready initially?",
    walkthrough: "Availability has no dependencies. Options must wait until its prerequisite succeeds and provides the required information.",
    question: "How do you recover when an assumption fails?",
    answer: "Mark the failed step, preserve verified results and revise dependent tasks before continuing."
  },
  "22-workflow-orchestration": {
    diagram: ["decision","Resume report","Export ID saved?","Reuse output","Export + checkpoint"],
    format: "JavaScript",
    scene: "A monthly report resumes after a crash without repeating a completed export.",
    code: "if (!state.exportId) {\n  state.exportId = await exportOnce(runId)\n  await checkpoint(state)\n}",
    prompt: "What does the persisted export ID mean?",
    walkthrough: "The workflow has a reference to a previously created output. It can resume subsequent stages without repeating that step.",
    question: "Why make the export idempotent even with checkpoints?",
    answer: "A crash between the external effect and saved state can repeat the operation."
  },
  "22-human-in-the-loop": {
    diagram: ["flow","Draft content","Record revision","Human review","Approve exact version"],
    format: "JavaScript",
    scene: "An assistant prepares a draft announcement and stops for review before publication.",
    code: "const draft = await prepareAnnouncement(notes)\nreturn reviewQueue.add({draft,revision:hash(draft)})",
    prompt: "What authority does the draft workflow have?",
    walkthrough: "It can prepare content and place a proposal in a queue. A distinct authorized step controls any publication.",
    question: "Why bind approval to a revision?",
    answer: "Later edits change the proposed action. Require review of the exact version that would be published."
  },
  "22-model-context-protocol-mcp": {
    diagram: ["exchange","MCP client","MCP server","List tools","Names + schemas"],
    format: "JavaScript",
    scene: "A desktop assistant discovers operations exposed by a documentation server over an established MCP session.",
    code: "const {tools} = await client.listTools()\nconst names = tools.map(t => t.name)",
    prompt: "What does the tools list contain?",
    walkthrough: "The server advertises operation names and metadata, including input contracts. Discovery alone does not execute any operation.",
    question: "What does MCP standardize?",
    answer: "Clients and servers negotiate capabilities and exchange structured requests. The host still controls the user experience and authority."
  },
  "22-mcp-host": {
    diagram: ["split","MCP host","Workspace A","Workspace B","Client A","Client B"],
    format: "JavaScript",
    scene: "A host connects a writing assistant to a read-only glossary while keeping other integrations isolated.",
    code: "const allowed = connections.filter(c => c.workspace === activeWorkspace)\nrenderConnections(allowed)",
    prompt: "Why filter connections by workspace?",
    walkthrough: "The host may coordinate multiple services. Limiting the active scope reduces unintended context mixing between projects.",
    question: "Who determines whether a proposed call may proceed?",
    answer: "The host applies user consent and local policy. Servers also enforce their own resource permissions."
  },
  "22-mcp-client": {
    diagram: ["exchange","Client session","Docs server","Read docs://guide/setup","Resource contents"],
    format: "JavaScript",
    scene: "A connected MCP client requests one selected project reference and displays returned content.",
    code: "const resource = await client.readResource({uri:'docs://guide/setup'})\nshow(resource.contents)",
    prompt: "What does the resource URI identify?",
    walkthrough: "The connected server interprets its documented URI scheme and returns the matching contents through the negotiated session.",
    question: "Why maintain separate client sessions?",
    answer: "Each session negotiates capabilities and communicates with its own server. Keep results associated with the correct connection."
  },
  "22-mcp-server": {
    diagram: ["flow","Lookup call","Check term","Glossary","Text block"],
    format: "JavaScript",
    scene: "A glossary server exposes a narrow lookup operation with a validated term argument.",
    code: "server.registerTool('lookup',{inputSchema:{term:z.string().max(80)}},\n  async ({term}) => ({content:[{type:'text',text:lookup(term)}]}))",
    prompt: "How is a valid request answered?",
    walkthrough: "The server checks the term against the input schema, performs a lookup and wraps the result in a text content block.",
    question: "Why keep the server's interface narrow?",
    answer: "A specific operation is easier to validate, authorize and audit than a general execution interface."
  },
  "22-tools": {
    diagram: ["flow","Select tool","Supply arguments","Call lookup","Inspect result"],
    format: "JavaScript",
    scene: "A writing assistant requests an approved dictionary lookup and displays the returned result.",
    code: "const result = await client.callTool({\n  name:'lookup',arguments:{term:'latency'}\n})\nif (!result.isError) display(result.content)",
    prompt: "Why inspect the error indicator?",
    walkthrough: "A completed protocol exchange can still report a failed tool operation. Present that failure instead of treating it as evidence.",
    question: "What distinguishes discovery from execution?",
    answer: "Listing tools describes available operations. A separate authorized call executes one with concrete arguments."
  },
  "22-resources": {
    diagram: ["exchange","Editor","MCP service","List resources","Resource URIs"],
    format: "JavaScript",
    scene: "An editor lets users browse references exposed by an MCP server before including a document.",
    code: "const {resources} = await client.listResources()\nshow(resources.map(r => r.uri))",
    prompt: "Why list identifiers before fetching contents?",
    walkthrough: "The client can present available references and retrieve only the selected documents, keeping the context small.",
    question: "How is a resource different from a tool?",
    answer: "A resource identifies readable content by URI. A tool exposes an operation with input arguments."
  },
  "22-prompts": {
    diagram: ["flow","Review template","Language input","Expand prompt","Preview messages"],
    format: "JavaScript",
    scene: "A user selects a reusable review template and supplies the file type.",
    code: "const prompt = await client.getPrompt({\n  name:'review',arguments:{language:'typescript'}\n})\npreview(prompt.messages)",
    prompt: "What does the language argument change?",
    walkthrough: "The server expands a named template with the supplied parameter and returns messages suitable for review before use.",
    question: "Why preview returned messages?",
    answer: "Templates provide reusable instructions but remain external content. The user and host decide which context to include."
  },
  "22-transport-mechanisms": {
    diagram: ["compare","Local server","Standard I/O","Remote server","Streamable HTTP"],
    format: "JavaScript",
    scene: "A local integration opens a child-process channel while a remote service uses an authenticated HTTP endpoint.",
    code: "const transport = new StdioClientTransport({\n  command:'node',args:['./glossary-server.js']\n})\nawait client.connect(transport)",
    prompt: "How are the two processes connected?",
    walkthrough: "The client starts the configured local executable and exchanges framed protocol messages through its standard input and output.",
    question: "Why keep logs off standard output for stdio?",
    answer: "Protocol messages use that stream. Diagnostic text there can disrupt framing, so use standard error."
  },
  "22-agent-to-agent-communication-a2a": {
    diagram: ["exchange","Planner","Translator","Submit task + language","Task ID and status"],
    format: "JavaScript",
    scene: "A planning assistant hands a translation task to a separate service and tracks its status.",
    code: "const task = await translator.submit({text,language:'fr'})\nconst status = await translator.getTask(task.id)",
    prompt: "What does the returned task identifier enable?",
    walkthrough: "The caller can reconnect to the same work item, inspect progress and retrieve eventual results without resubmitting it.",
    question: "How is agent delegation different from a single function call?",
    answer: "A delegated task may persist, request more input or return artifacts asynchronously. Track ownership and terminal state."
  },
  "22-langgraph": {
    diagram: ["decision","Review draft","Approved?","End graph","Edit and review again"],
    format: "Python",
    scene: "A review workflow routes incomplete drafts back for revision and ends when approved.",
    code: "graph.add_conditional_edges('review',\n    lambda s: 'done' if s['approved'] else 'revise',\n    {'done': END, 'revise': 'edit'})",
    prompt: "How does the conditional edge choose a route?",
    walkthrough: "The state predicate returns a branch name. The mapping converts that name to a terminal state or the edit node.",
    question: "What prevents an endless revision loop?",
    answer: "Add a retry budget and an explicit review state when the budget is exhausted."
  },
  "22-n8n": {
    diagram: ["flow","Input items","Copy metadata","Trim subjects","Output items"],
    format: "JavaScript",
    scene: "An automation cleans incoming support subjects in an n8n Code node before routing them.",
    code: "return $input.all().map(item => ({\n  ...item,json:{...item.json,subject:item.json.subject.trim()}\n}))",
    prompt: "Why spread the JSON object too?",
    walkthrough: "The outer spread preserves the item and the inner spread preserves its fields while overriding only the normalized subject.",
    question: "Why preserve the other item fields?",
    answer: "Later nodes may rely on identifiers, paired items or binary metadata for correlation."
  },
  "22-ai-workflow-automation": {
    diagram: ["decision","Triage label","Allowed category?","Route ticket","Human queue"],
    format: "JavaScript",
    scene: "A triage workflow classifies incoming tickets but sends uncertain categories to a human queue.",
    code: "const label = await classify(ticket)\nreturn allowedLabels.has(label) ? route(ticket,label) : humanReview(ticket)",
    prompt: "What becomes a manual review case?",
    walkthrough: "Anything outside the recognized label set takes the fallback path. A confidence or policy check can further narrow automated routing.",
    question: "Why validate the label before routing?",
    answer: "Model responses can contain unsupported values. A fixed routing map prevents unintended destinations."
  },
  "22-ai-guardrails": {
    diagram: ["flow","Proposed action","Allowlisted read","Validate arguments","Check owner"],
    format: "JavaScript",
    scene: "An invoice assistant can read permitted records but cannot initiate payments.",
    code: "if (call.name !== 'readInvoice') return deny()\nreturn readOwnedInvoice(user,invoiceArgs.parse(call.arguments))",
    prompt: "What enforces record ownership?",
    walkthrough: "The application supplies the authenticated user to an ownership-aware read after validating the arguments. The model cannot choose the acting user.",
    question: "Why enforce policy outside prompts?",
    answer: "Model output is untrusted. A deterministic layer must validate arguments, identity and resource boundaries before executing."
  },
  "22-agent-evaluation": {
    diagram: ["fan","Agent evaluation","Right answer","Safe tools","Step budget"],
    format: "JavaScript",
    scene: "A benchmark checks whether the agent found the right record using only allowed calls.",
    code: "const pass = run.answerId === expected.id &&\n  run.calls.every(c => allowed.has(c.name)) && run.calls.length <= 4",
    prompt: "Which three conditions determine a pass?",
    walkthrough: "The answer must match, every operation must be allowed and the action count must stay within the specified limit.",
    question: "Why score the action path as well as the answer?",
    answer: "A correct response can hide unnecessary operations or policy violations. Track safety, cost and task success independently."
  },

  // Product Development and MVP
  "23-problem-identification": {
    diagram: ["flow","Booking request","Confirmation","Time difference","Median wait"],
    format: "JavaScript",
    scene: "Scheduling interviews reveals that teams exchange many messages before agreeing on a time. The team measures the delay first.",
    code: "const waits = bookings.map(b => b.confirmedAt-b.requestedAt)\nconst baseline = median(waits)",
    prompt: "Why measure the median wait?",
    walkthrough: "A few very delayed confirmations can skew the average. The median describes a typical booking while tail percentiles expose severe delays.",
    question: "Why measure the problem before building?",
    answer: "A baseline makes improvement observable and helps distinguish frequent friction from isolated anecdotes."
  },
  "23-market-research": {
    diagram: ["flow","Competitor list","Feature check","Voting gaps","Validate demand"],
    format: "JavaScript",
    scene: "A founder compares calendar tools by audience, cost and missing workflows before selecting a niche.",
    code: "const gaps = tools.filter(t => !t.features.includes('group-vote'))",
    prompt: "Which competitors are selected?",
    walkthrough: "Filtering identifies products without group voting. The team can compare that subset with interview findings and actual switching behavior.",
    question: "Does a competitor gap prove demand?",
    answer: "Missing functionality may reflect low demand. Validate it through user behavior, interviews and willingness to switch."
  },
  "23-requirement-gathering": {
    diagram: ["flow","Teacher interview","Required fields","Exclude notes","Attendance export"],
    format: "JavaScript",
    scene: "A teacher requests attendance export. Interviews uncover required columns and the need to exclude private notes.",
    code: "const exportFields = ['studentId','date','status']\nconst row = pick(record,exportFields)",
    prompt: "What does the chosen field list enforce?",
    walkthrough: "Only fields needed for attendance appear in the export. Internal annotations remain outside this representation.",
    question: "How do you resolve conflicting requests?",
    answer: "Identify affected roles and constraints, agree on priority and translate the decision into observable acceptance checks."
  },
  "23-prd": {
    diagram: ["merge","Booking goal","Message target","Product brief","Release scope"],
    format: "JavaScript",
    scene: "A scheduling team defines a measurable outcome and exclusions before selecting implementation details.",
    code: "const brief = {goal:'Fewer scheduling messages',\n  metric:'messagesPerBooking',target:3,excluded:['payments']}",
    prompt: "What exactly would the team measure?",
    walkthrough: "Count scheduling messages per confirmed meeting over a defined cohort and period, then compare with the target of three.",
    question: "Why document exclusions?",
    answer: "They make trade-offs visible and keep the first release focused on the outcome being tested."
  },
  "23-wireframes-and-ui-design": {
    diagram: ["flow","Pick a day","Validate date","Find times"],
    format: "HTML",
    scene: "A designer tests the order of meeting fields using a simple semantic form before styling it.",
    code: "<form><label>Day <input type=\"date\" required></label>\n<button>Find times</button></form>",
    prompt: "What happens with an empty day field?",
    walkthrough: "The required date control blocks ordinary submission and prompts for a date, exposing the intended first step.",
    question: "Why test an early wireframe?",
    answer: "Changing flow and hierarchy is inexpensive before visual polish and backend integration constrain the design."
  },
  "23-proof-of-concept": {
    diagram: ["merge","Calendar A","Calendar B","Set intersection","Shared slots"],
    format: "JavaScript",
    scene: "A team checks whether calendar overlap can be computed correctly for two participants.",
    code: "const shared = slotsA.filter(s => slotsB.has(s))\nconsole.log(shared.length)",
    prompt: "Which assumption underlies the overlap result?",
    walkthrough: "Both participants must use comparable slot identifiers, consistent time zones and a shared definition of interval length.",
    question: "What would this experiment leave unproven?",
    answer: "Real calendars introduce time zones, recurring events, permissions and performance constraints. A small feasibility check covers a limited hypothesis."
  },
  "23-mvp-development": {
    diagram: ["flow","Select slot","Confirm booking","Log completion","Pilot metric"],
    format: "JavaScript",
    scene: "A pilot releases one booking flow and records whether people complete it.",
    code: "const result = await createBooking(slot)\nif (result.confirmed) track('booking_completed')",
    prompt: "Why record only confirmed bookings?",
    walkthrough: "A click can represent intent without success. The server-confirmed outcome measures completion of the promised user workflow.",
    question: "How do you decide what to defer?",
    answer: "Keep the smallest safe workflow capable of testing the central hypothesis. Delay unrelated variations and polish."
  },
  "23-testing": {
    diagram: ["decision","Alice books slot","Bob tries same slot?","Reject duplicate","Allow other slot"],
    format: "JavaScript",
    scene: "An appointment test ensures a second visitor cannot claim an occupied slot.",
    code: "await book(slot,alice)\nawait expect(book(slot,bob)).rejects.toThrow('Unavailable')",
    prompt: "What invariant does the test encode?",
    walkthrough: "Once Alice owns the slot, a second booking for Bob must fail without changing the first reservation.",
    question: "What additional race should you test?",
    answer: "Submit competing requests concurrently and verify exactly one durable reservation and one confirmation."
  },
  "23-deployment": {
    diagram: ["flow","Release build","Health check","Verify version","Test workflow"],
    format: "JavaScript",
    scene: "A team checks the live release identifier and an essential read before expanding traffic.",
    code: "const response = await fetch('/health')\nif (!response.ok) throw Error('Health check failed')\nconst release = await response.json()",
    prompt: "What does the health payload establish?",
    walkthrough: "A successful read identifies the responding release when it returns its build information. Compare that value with the expected deployment.",
    question: "Why verify a business workflow too?",
    answer: "A health endpoint can succeed while a dependency or critical user path fails."
  },
  "23-user-feedback": {
    diagram: ["flow","Abandoned booking","Survey response","Group by step","Choose fix"],
    format: "JavaScript",
    scene: "A booking survey asks what blocked completion and groups responses by the step where users left.",
    code: "const reasons = feedback.filter(x => x.step==='choose-time')\n  .map(x => x.reason)",
    prompt: "What is gained by grouping feedback by step?",
    walkthrough: "Comments are connected to the exact user decision that failed, making a specific change easier to design and test.",
    question: "Why include people who abandoned the flow?",
    answer: "Surveying only successful users systematically misses the difficulties of those who left."
  },
  "23-product-iteration": {
    diagram: ["merge","Baseline rate","New rate","Subtract baseline","Change in points"],
    format: "JavaScript",
    scene: "A team simplifies date selection and compares the resulting completion rate to its baseline.",
    code: "const change = after.completed/after.started - before.completed/before.started",
    prompt: "How should a change of 0.08 be reported?",
    walkthrough: "The difference between completion fractions is eight percentage points. Relative improvement requires dividing by the original rate.",
    question: "Why can a before-and-after comparison mislead?",
    answer: "Seasonality and changes in audience can move the metric independently. Use a controlled comparison where practical."
  },
  "23-scaling": {
    diagram: ["merge","Pending jobs","Jobs per minute","Estimate backlog time"],
    format: "JavaScript",
    scene: "A rapidly growing planner measures pending work before adding reminder workers.",
    code: "const backlogMinutes = pendingJobs / processedPerMinute",
    prompt: "When does this backlog estimate hold?",
    walkthrough: "It assumes steady throughput and no new arrivals. For a growing queue, estimate net drain rate after incoming work.",
    question: "Why track queue age as well as length?",
    answer: "The same count can represent seconds or hours of delay depending on throughput and job cost."
  },
  "23-software-development-life-cycle-sdlc": {
    diagram: ["cycle","Requirement","Test + build","Release","Monitor outcomes"],
    format: "JavaScript",
    scene: "A release links a scheduling requirement to its test, deployment and operational evidence.",
    code: "const change = {requirement:'BOOK-8',test:'slot-conflict',\n  release:'1.2.0',monitor:'duplicateBookings'}",
    prompt: "How does traceability help during an incident?",
    walkthrough: "The monitor identifies an affected behavior. The release and test links guide investigation back to the intended requirement.",
    question: "Why include maintenance in the lifecycle?",
    answer: "Production behavior reveals new defects and evolving needs. Feed those findings into the next change."
  },
  "23-product-requirement-document-prd": {
    diagram: ["decision","Resume lesson","Previous history?","Last topic","First lesson"],
    format: "JavaScript",
    scene: "A product manager defines resume behavior for interrupted lessons, including an empty-history fallback.",
    code: "const resumeAt = lastViewed ?? firstLesson\nopenLesson(resumeAt)",
    prompt: "How does the fallback handle a new learner?",
    walkthrough: "A null or absent last-viewed value selects the first lesson. An existing valid lesson remains the preferred destination.",
    question: "How does a PRD differ from a technical design?",
    answer: "It states the user, expected behavior and success measure. The technical design chooses implementation and trade-offs."
  },
  "23-business-requirement-document-brd": {
    diagram: ["merge","Hours saved","Audit preserved","Business acceptance"],
    format: "JavaScript",
    scene: "A school wants to reduce monthly attendance reconciliation work while keeping an audit trail.",
    code: "const hoursSaved = manualHours - assistedHours\nconst achieved = hoursSaved >= target && auditComplete",
    prompt: "Why include the audit condition?",
    walkthrough: "Faster work is valuable only if mandatory records remain intact. The outcome combines a quantitative target and a hard constraint.",
    question: "Who confirms this requirement?",
    answer: "Business owners and affected operators agree on measurable outcomes, constraints and responsibility for acceptance."
  },
  "23-proof-of-concept-poc": {
    diagram: ["decision","Time export","Within budget?","Feasible","Review design"],
    format: "JavaScript",
    scene: "A feasibility test measures whether an existing export library can process a representative class within a time budget.",
    code: "const start = performance.now()\nawait exportRows(fixture)\nconst feasible = performance.now()-start < budgetMs",
    prompt: "What result would reject the proposed library?",
    walkthrough: "Repeated runs beyond the time budget under representative conditions indicate a feasibility risk even when output is correct.",
    question: "What makes a feasibility test conclusive?",
    answer: "Define the risk, representative inputs, constraints and pass condition before running it. Repeat noisy measurements."
  },
  "23-prototype": {
    diagram: ["flow","Wireframe","Preview click","Sample rows","Observe user"],
    format: "JavaScript",
    scene: "A clickable mock lets teachers explore a report before any live data is connected.",
    code: "preview.onclick = () => showReport(sampleRows)",
    prompt: "What does clicking the preview demonstrate?",
    walkthrough: "A participant can discover the control and interpret a sample report. The loaded rows are fixtures rather than a live database read.",
    question: "What can a prototype validate?",
    answer: "It can uncover comprehension and navigation problems. Simulated interactions do not establish production reliability."
  },
  "23-mvp": {
    diagram: ["flow","Working booking","Manual reminder","Second booking","Measure reuse"],
    format: "JavaScript",
    scene: "Ten tutors use a working booking page with manual reminders to test repeat demand.",
    code: "const repeatTutors = tutors.filter(t => t.completedBookings >= 2)",
    prompt: "Why look for a second booking?",
    walkthrough: "Reuse provides stronger evidence of recurring value than first-time exploration. Compare tutors over an equal observation period.",
    question: "Can an MVP use manual operations?",
    answer: "Yes, when the workflow delivers real value and manual support is safe, disclosed where appropriate and measurable."
  },
  "23-product-market-fit": {
    diagram: ["flow","Signup cohort","Wait 8 weeks","Active tutors","Retention rate"],
    format: "JavaScript",
    scene: "A team follows successive signup cohorts to see whether tutors keep returning after initial curiosity.",
    code: "const retained = cohort.filter(u => u.activeWeek8).length/cohort.length",
    prompt: "How do you define the denominator?",
    walkthrough: "Use everyone who joined the chosen cohort and has reached the full observation window, including people who never returned.",
    question: "Why avoid relying on signup growth?",
    answer: "Acquisition can mask rapid churn. Repeated use, willingness to pay and qualitative feedback provide complementary evidence."
  },
  "23-agile": {
    diagram: ["cycle","Prioritize","Build increment","Collect feedback","Revise backlog"],
    format: "JavaScript",
    scene: "A small team ships weekly increments and adjusts the next feature after watching learners use them.",
    code: "const next = backlog.filter(t => t.validated).sort((a,b) => b.value-a.value)[0]",
    prompt: "Which work is eligible for selection?",
    walkthrough: "Only validated items enter the ranking. A real planning discussion should also consider cost, risk and dependencies.",
    question: "What distinguishes useful iteration from frequent releases?",
    answer: "A cycle should deliver usable work, collect evidence and change subsequent decisions."
  },
  "23-scrum": {
    diagram: ["fan","Definition of done","Reviewed","Tested","Integrated"],
    format: "JavaScript",
    scene: "A team checks sprint work against an agreed definition of done before showing a usable increment.",
    code: "const done = item => item.reviewed && item.tested && item.integrated",
    prompt: "What happens to an untested item?",
    walkthrough: "It fails the shared completion rule even if implemented. Remaining work must be visible before the increment is considered ready.",
    question: "How does a review differ from a retrospective?",
    answer: "A review inspects the product with stakeholders. A retrospective examines how the team can improve its process."
  },
  "23-kanban": {
    diagram: ["decision","Ready ticket","Below WIP limit?","Pull work","Unblock existing"],
    format: "JavaScript",
    scene: "A support board limits active fixes so engineers finish work before starting more tickets.",
    code: "const canPull = board.inProgress.length < board.limit",
    prompt: "What changes when a ticket finishes?",
    walkthrough: "Moving it out of active work frees a slot. The team can pull the next ready item without exceeding its limit.",
    question: "What if the limit is reached?",
    answer: "Help unblock existing items and investigate bottlenecks. Starting additional work can increase waiting time."
  },
  "23-sprint-planning": {
    diagram: ["merge","Available days","Sprint goal","Select backlog","Sprint plan"],
    format: "JavaScript",
    scene: "A team estimates available capacity after leave and selects work supporting one sprint goal.",
    code: "const capacity = team.reduce((sum,p) => sum+p.availableDays,0)",
    prompt: "Why sum individual availability?",
    walkthrough: "Team members have different working days and commitments. Available days establish a planning boundary before estimating deliverable work.",
    question: "Why avoid planning every hour?",
    answer: "Reviews, support and uncertainty consume capacity. Forecast using past delivery and current constraints."
  },
  "23-user-stories": {
    diagram: ["flow","Learner returns","Find incomplete","Open topic","Continue study"],
    format: "JavaScript",
    scene: "A learner wants to resume the last unfinished topic so there is no need to search again.",
    code: "const next = history.findLast(t => !t.completed)\nif (next) openTopic(next)",
    prompt: "What does the learner gain from this behavior?",
    walkthrough: "The latest incomplete history entry becomes the return destination, reducing the effort of locating unfinished work.",
    question: "What makes a story testable?",
    answer: "Name the actor, desired outcome and benefit, then agree on examples covering both normal behavior and edge cases."
  },
  "23-acceptance-criteria": {
    diagram: ["compare","Empty history","First lesson","Unfinished history","Resume lesson"],
    format: "JavaScript",
    scene: "A team specifies what the resume button does for a learner with no history.",
    code: "expect(resumeTarget([],firstLesson)).toBe(firstLesson)",
    prompt: "Which boundary is being specified?",
    walkthrough: "With an empty history the function must choose the supplied first lesson. An undefined destination would fail this check.",
    question: "How are acceptance criteria different from implementation steps?",
    answer: "They describe externally observable outcomes while leaving the internal design flexible."
  },
  "23-feature-flags": {
    diagram: ["decision","Calendar flag on?","Check pilot list","Show old calendar"],
    format: "JavaScript",
    scene: "A release exposes a new calendar to a limited pilot and keeps a rollback control.",
    code: "const showNew = flags.calendar && pilotIds.has(user.id)\nrender(showNew ? newCalendar : oldCalendar)",
    prompt: "What does the global switch control?",
    walkthrough: "Even an enrolled pilot member sees the old calendar when the switch is off, enabling rapid rollback of the visible feature.",
    question: "Why retire old flags?",
    answer: "Unused branches multiply combinations to test and can obscure the intended behavior. Remove them after rollout settles."
  },
  "23-a-b-testing": {
    diagram: ["split","Stable assignment","Variant A","Variant B","Measure signups","Measure signups"],
    format: "JavaScript",
    scene: "A signup experiment keeps visitors in the same variant across visits.",
    code: "const group = stableHash(visitorId + ':signup-v2') % 2 ? 'A' : 'B'",
    prompt: "Why include an experiment identifier in the hash?",
    walkthrough: "It gives the test a stable independent assignment key so the same partition need not repeat across experiments.",
    question: "Why define a primary metric in advance?",
    answer: "Choosing the most favorable result afterward inflates false positives. Specify duration, sample needs and guardrails before launch."
  },
  "23-product-analytics": {
    diagram: ["fan","Completion event","Topic ID","Track ID","Duration"],
    format: "JavaScript",
    scene: "A learning app tracks aggregate completion by topic without logging the learner's written notes.",
    code: "track('topic_completed',{topicId,trackId,elapsedSeconds})",
    prompt: "Which fields support useful segmentation?",
    walkthrough: "Topic and track identify the learning context. Elapsed time provides a duration signal without collecting private lesson notes.",
    question: "Why define event semantics centrally?",
    answer: "Different clients must agree on what counts as completion. Version changes and guard against duplicate events."
  },
  "23-saas-development": {
    diagram: ["decision","Invite member","Seat available?","Reserve seat","Offer upgrade"],
    format: "JavaScript",
    scene: "A hosted workspace checks plan entitlements before accepting another team member.",
    code: "const plan = await plans.forWorkspace(workspace.id)\nif (members >= plan.seats) return showUpgrade()",
    prompt: "How does the service distinguish plans?",
    walkthrough: "Workspace identity resolves the current entitlement. The service compares current membership against its allowed seat count.",
    question: "How do you enforce a seat limit under concurrency?",
    answer: "Perform the check and reservation atomically in the backing service. A UI check alone can race."
  },
  "23-multi-tenancy": {
    diagram: ["merge","Verified tenant","Document ID","Scoped query","Allowed document"],
    format: "SQL",
    scene: "A document service restricts a lookup to the authenticated workspace even when the caller supplies a document ID.",
    code: "SELECT title FROM documents WHERE tenant_id=$1 AND id=$2;",
    prompt: "Why bind two parameters?",
    walkthrough: "Document identity selects the requested object while the trusted tenant condition limits which workspace can supply it.",
    question: "Why include the tenant in cache keys too?",
    answer: "Even correct database filtering can be bypassed by a shared cache returning another tenant's result. Preserve scope at every layer."
  },
  "23-subscription-management": {
    diagram: ["flow","Billing event","Verify signature","Deduplicate","Sync subscription"],
    format: "JavaScript",
    scene: "A billing webhook updates access from confirmed subscription state and tolerates duplicate deliveries.",
    code: "const event = verifyBillingEvent(rawBody,signature)\nawait applyLatestSubscriptionOnce(event.id,event.subscriptionId)",
    prompt: "What role does the event identifier play?",
    walkthrough: "A stored event ID helps recognize delivery retries. The subscription ID identifies which entitlement needs reconciliation.",
    question: "Why consult authoritative subscription state?",
    answer: "Provider events can arrive late or out of order. An old event should not reactivate a canceled plan."
  },
  "23-payment-gateway-integration": {
    diagram: ["flow","Owned order","Server total","Checkout session","Provider confirms","Verify amount","Fulfill once"],
    format: "JavaScript",
    scene: "A shop creates a hosted checkout session using a price read from its own catalog.",
    code: "const order = await findOwnedOrder(user,id)\nconst checkout = await gateway.createSession({\n  amount:order.totalCents,currency:order.currency,key:order.id\n})",
    prompt: "Why read the total from an owned order?",
    walkthrough: "The server controls the payable amount, currency and customer association. Browser-supplied totals cannot override the verified order.",
    question: "Why avoid fulfilling an order from a browser redirect?",
    answer: "The redirect alone cannot prove settlement. Verify provider confirmation, match the order and amount, and fulfill exactly once."
  },

  // Modern Web Technologies
  "24-progressive-web-apps-pwa": {
    diagram: ["flow","Web manifest","Install guide","Launch icon","Standalone view"],
    format: "JSON",
    scene: "A field guide offers a standalone launch experience with a manifest and an offline shell.",
    code: "{\"name\":\"Field Guide\",\"short_name\":\"Guide\",\"start_url\":\"/guide/\",\"display\":\"standalone\"}",
    prompt: "What does standalone display change?",
    walkthrough: "A supporting installed browser can launch the guide in an app-like window at the designated start URL.",
    question: "Does the manifest guarantee offline access?",
    answer: "It describes application identity and launch preferences. Actual offline content needs an intentional storage and request strategy."
  },
  "24-service-workers": {
    diagram: ["decision","Page navigation","Network works?","Live response","Cached fallback"],
    format: "JavaScript",
    scene: "A service worker handles an unavailable network by returning a previously cached help page.",
    code: "self.addEventListener('fetch',e => {\n  if (e.request.mode === 'navigate') {\n    e.respondWith(fetch(e.request).catch(() => caches.match('/offline.html')))\n  }\n})",
    prompt: "What triggers the cached response?",
    walkthrough: "A failed network promise enters the fallback. A normal HTTP error still resolves and requires a separate status check.",
    question: "What must happen before this fallback can work?",
    answer: "Precache the offline page during installation and handle cache misses. Restrict fallbacks to appropriate request types."
  },
  "24-webassembly": {
    diagram: ["flow","math.wasm","Instantiate","Call add(3,4)","Return 7"],
    format: "JavaScript",
    scene: "A browser loads a compiled image-processing module and calls an exported operation.",
    code: "const {instance} = await WebAssembly.instantiateStreaming(fetch('/math.wasm'))\nconsole.log(instance.exports.add(3,4))",
    prompt: "How does the application find the add function?",
    walkthrough: "Instantiation exposes functions exported by the compiled module. The module must declare a compatible add export.",
    question: "Why can small workloads be slower with WebAssembly?",
    answer: "Initialization and data transfer across the JavaScript boundary can outweigh compute savings. Measure end-to-end time."
  },
  "24-web-components": {
    diagram: ["flow","Define tag","Upgrade element","Read label","Display status"],
    format: "JavaScript",
    scene: "A reusable status element upgrades when its class is registered in the browser.",
    code: "class StatusFlag extends HTMLElement {\n  connectedCallback(){ this.textContent = this.getAttribute('label') }\n}\ncustomElements.define('status-flag',StatusFlag)",
    prompt: "When does the label appear?",
    walkthrough: "The connected callback reads the current attribute when the element enters the document. Later changes need attribute observation.",
    question: "Why should connectedCallback tolerate repeated calls?",
    answer: "Moving or reconnecting an element can invoke it again. Avoid duplicate listeners and release resources when disconnected."
  },
  "24-webrtc": {
    diagram: ["flow","User consent","Display stream","Video track","Peer connection"],
    format: "JavaScript",
    scene: "A classroom shares the presenter's screen as a media track over a peer connection.",
    code: "const display = await navigator.mediaDevices.getDisplayMedia({video:true})\npc.addTrack(display.getVideoTracks()[0],display)",
    prompt: "What exactly is shared?",
    walkthrough: "The browser lets the presenter select a display source. Its video track joins the peer connection for negotiation with the other participant.",
    question: "How should sharing end?",
    answer: "Respond to the track ending, detach it from the connection and update the UI. Let the user stop sharing at any time."
  },
  "24-webgl-and-webgpu": {
    diagram: ["decision","GPU adapter?","WebGPU device","WebGL fallback"],
    format: "JavaScript",
    scene: "A rendering engine tries a modern GPU device and chooses a compatibility path when unavailable.",
    code: "const adapter = await navigator.gpu?.requestAdapter()\nif (adapter) startGPU(await adapter.requestDevice())\nelse startGL(canvas.getContext('webgl2'))",
    prompt: "How should a failed device request be handled?",
    walkthrough: "Catch the device creation failure, try the supported compatibility renderer and offer a static fallback when neither works.",
    question: "Why does changing backends require more than swapping a context?",
    answer: "WebGPU uses explicit pipelines and resource bindings. WebGL uses a different state model and shader language."
  },
  "24-edge-computing": {
    diagram: ["split","Edge handler","French locale","Other locale","/fr/","/en/"],
    format: "JavaScript",
    scene: "An edge handler redirects a visitor to an appropriate public language page close to the request origin.",
    code: "const url = new URL(request.url)\nurl.pathname = locale === 'fr' ? '/fr/' : '/en/'\nreturn Response.redirect(url,302)",
    prompt: "Why select from two predefined paths?",
    walkthrough: "A bounded locale choice prevents arbitrary destination selection and keeps the redirection behavior predictable.",
    question: "Why might edge execution still be slow?",
    answer: "Multiple round trips to a distant database can dominate response time. Place data near computation or minimize those calls."
  },
  "24-edge-rendering": {
    diagram: ["flow","Locale","Choose title","Edge HTML","Browser"],
    format: "JavaScript",
    scene: "A regional storefront generates a short public page at the edge from a bounded locale choice.",
    code: "const title = locale === 'fr' ? 'Boutique' : 'Store'\nreturn new Response('<h1>'+title+'</h1>',{\n  headers:{'Content-Type':'text/html; charset=utf-8'}\n})",
    prompt: "Why set the response media type?",
    walkthrough: "The browser uses it to interpret the returned string as HTML. Escape any dynamic values outside the controlled labels.",
    question: "Which responses are safe to share?",
    answer: "Only deliberately public output with cache identity covering all variants. Keep personalized markup out of public caches."
  },
  "24-serverless-computing": {
    diagram: ["flow","POST request","Validate fields","Durable queue","202 accepted"],
    format: "JavaScript",
    scene: "A contact endpoint processes one event without maintaining an always-running application process.",
    code: "export async function POST(request) {\n  const input = validate(await request.json())\n  await enqueueOnce(input)\n  return new Response(null,{status:202})\n}",
    prompt: "What does status 202 mean?",
    walkthrough: "The endpoint has accepted the work after durable enqueueing. Actual processing may complete later or need a retry.",
    question: "Why queue long operations?",
    answer: "Invocation runtimes and retries are bounded. Durable workers can process larger tasks independently of the HTTP response."
  },
  "24-headless-cms": {
    diagram: ["split","Published lessons","Web client","Mobile client","Article page","Reader view"],
    format: "JavaScript",
    scene: "An editorial team publishes a lesson once for both mobile and web clients.",
    code: "const r = await fetch(cmsOrigin+'/api/lessons?status=published')\nif (r.ok) render(await r.json())",
    prompt: "What decouples the editor from the frontends?",
    walkthrough: "The API returns structured published records. Each client can choose its own layout without changing the editorial source.",
    question: "Where should publication rules be enforced?",
    answer: "The content API must restrict draft access. Filtering only in the browser exposes unpublished data."
  },
  "24-jamstack": {
    diagram: ["flow","CMS publish","Build job","Static HTML","CDN edge"],
    format: "JavaScript",
    scene: "A publishing job turns approved articles into static HTML served through a CDN.",
    code: "for (const post of published) {\n  await writeFile(outputPath(post.slug),renderArticle(post))\n}",
    prompt: "When is each article rendered?",
    walkthrough: "The publishing loop materializes one page per approved slug. The public server subsequently serves the stored HTML.",
    question: "How can readers see changes quickly?",
    answer: "Trigger regeneration from publication events and invalidate affected cached pages. Monitor failed builds."
  },
  "24-micro-frontends": {
    diagram: ["merge","App shell","Checkout module","Mount with context","Completion event"],
    format: "JavaScript",
    scene: "A checkout fragment loads independently while the application shell controls shared navigation.",
    code: "const widget = await loadApprovedModule('checkout')\nwidget.mount(slot,{currency,onComplete})",
    prompt: "How is feature ownership expressed?",
    walkthrough: "The shell provides the mounting point and approved context. The loaded feature handles its own screen and completion callback.",
    question: "How do independent releases remain compatible?",
    answer: "Version the boundary contract, test integration with the shell and supply a fallback when a fragment fails."
  },
  "24-monorepos": {
    diagram: ["split","Workspace root","apps/*","packages/*","Web + mobile","Shared design"],
    format: "JSON",
    scene: "A team keeps a shared design package beside multiple applications in one workspace.",
    code: "{\"private\":true,\"workspaces\":[\"apps/*\",\"packages/*\"]}",
    prompt: "What does the workspace configuration discover?",
    walkthrough: "Package directories matching the app and package patterns participate in one workspace-managed dependency graph.",
    question: "What prevents accidental coupling in a monorepo?",
    answer: "Explicit package dependencies, public exports and boundary checks keep applications from importing each other's internals."
  },
  "24-turborepo": {
    diagram: ["flow","Changed source","Build dependencies","Check cache","Restore or build"],
    format: "JSON",
    scene: "A workspace reuses unchanged build outputs while building library dependencies before their consumers.",
    code: "{\"tasks\":{\"build\":{\"dependsOn\":[\"^build\"],\"outputs\":[\"dist/**\"]}}}",
    prompt: "What does the caret on build mean?",
    walkthrough: "The task waits for the corresponding build tasks of its package dependencies before running the current package build.",
    question: "Why declare build inputs and outputs carefully?",
    answer: "Missing inputs can yield stale cache hits. Missing outputs leave the cache unable to restore needed artifacts."
  },
  "24-nx": {
    diagram: ["flow","Git diff","Changed projects","Dependents","Affected tests"],
    format: "Shell",
    scene: "A pull request checks only applications and libraries affected by changes relative to main.",
    code: "npx nx affected -t test --base=origin/main --head=HEAD",
    prompt: "How are affected projects identified?",
    walkthrough: "The repository comparison supplies changed files and the project graph maps those files to projects and dependent consumers.",
    question: "Why can a shared utility change trigger many tests?",
    answer: "The project graph follows dependents. Each downstream application may exercise the changed library."
  },
  "24-vite": {
    diagram: ["split","Dev server","/api requests","Module requests","Local backend","Browser imports"],
    format: "JavaScript",
    scene: "A development server forwards API requests to a local backend while serving frontend modules.",
    code: "export default {server:{proxy:{'/api':'http://localhost:8080'}}}",
    prompt: "Which requests reach the local API?",
    walkthrough: "Requests under the configured path prefix are forwarded to the local target. Other modules remain served by the development server.",
    question: "Does this configure production routing?",
    answer: "The development proxy only applies while that server runs. Configure the deployed host or gateway separately."
  },
  "24-webpack": {
    diagram: ["merge","Shop entry","Admin entry","Shared modules","Reusable chunks"],
    format: "JavaScript",
    scene: "A production bundler pulls shared dependencies into reusable chunks across entries.",
    code: "module.exports = {\n  entry:{shop:'./shop.js',admin:'./admin.js'},\n  optimization:{splitChunks:{chunks:'all'}}\n}",
    prompt: "Why declare two entries?",
    walkthrough: "They represent separate starting points. The bundler can inspect their graphs and extract eligible shared modules into reusable chunks.",
    question: "What is the trade-off of extra chunks?",
    answer: "Shared code may cache better across pages but each new dependency can add requests. Inspect production waterfalls."
  },
  "24-babel": {
    diagram: ["merge","Source syntax","Browser targets","Preset transforms","Compatible JS"],
    format: "JSON",
    scene: "A team compiles modern JavaScript syntax for its supported browser targets.",
    code: "{\"presets\":[[\"@babel/preset-env\",{\"targets\":\"> 0.5%, not dead\"}]]}",
    prompt: "How does target selection change output?",
    walkthrough: "The preset consults supported environments and chooses transformations needed for incompatible syntax rather than lowering every feature.",
    question: "Does syntax transformation add every missing browser API?",
    answer: "Runtime APIs may still need polyfills or alternatives. Test the features actually used against target environments."
  },
  "24-graphql-federation": {
    diagram: ["merge","Catalog subgraph","Review subgraph","Product ID","Combined query"],
    format: "GraphQL",
    scene: "Catalog and review teams join their GraphQL entities using the same product identifier.",
    code: "type Product @key(fields: \"id\") {\n  id: ID!\n  name: String!\n}",
    prompt: "What does the key directive express?",
    walkthrough: "It tells the federation layer that the ID field identifies a product across participating subgraphs.",
    question: "Why agree on stable entity keys?",
    answer: "The router uses them to resolve fields across subgraphs. Changing identity can break queries across independently deployed services."
  },
  "24-offline-first-architecture": {
    diagram: ["diamond","Local transaction","Save inspection","Queue mutation","Commit both"],
    format: "JavaScript",
    scene: "A technician saves inspection changes while disconnected and queues them for later synchronization.",
    code: "await db.transaction(async tx => {\n  await tx.saveInspection(update)\n  await tx.queueMutation({id:changeId,update})\n})",
    prompt: "What happens after a successful local commit?",
    walkthrough: "The inspection and pending operation coexist durably. A synchronizer can send the queued operation after reconnecting.",
    question: "Why store the change and queue record atomically?",
    answer: "A crash between separate writes could leave a local edit that will never reach the server."
  },
  "24-local-first-applications": {
    diagram: ["split","Local edit","Render immediately","Schedule sync","User sees change","Peer receives update"],
    format: "JavaScript",
    scene: "A personal notebook applies edits immediately to local storage and synchronizes them when peers reconnect.",
    code: "await local.append({id:changeId,noteId,operation})\nrender(await local.read(noteId))\nscheduleSync()",
    prompt: "Why display the local result immediately?",
    walkthrough: "The device already holds the user's change. Network latency and temporary outages need not interrupt their editing flow.",
    question: "How do you resolve simultaneous edits?",
    answer: "Choose deterministic merge semantics or explicit conflict review. Preserve operation identities so retries are safe."
  },
  "24-cross-platform-development": {
    diagram: ["split","Shared formatter","Web view","Mobile view","HTML label","Native text"],
    format: "JavaScript",
    scene: "Mobile and web clients share currency logic while each platform supplies its own controls.",
    code: "export function displayPrice(cents,locale,currency) {\n  return new Intl.NumberFormat(locale,{style:'currency',currency}).format(cents/100)\n}",
    prompt: "Which assumption does the conversion make?",
    walkthrough: "Dividing by one hundred assumes two minor-unit digits. Currencies with different minor units require a currency-specific divisor.",
    question: "Which code should stay platform-specific?",
    answer: "Navigation, accessibility behavior and device capabilities need appropriate native or browser adapters."
  },
  "24-react-native": {
    diagram: ["flow","Product list","Visible items","Stable keys","Native rows"],
    format: "JSX",
    scene: "A mobile inventory screen uses native list virtualization to display thousands of product names.",
    code: "<FlatList data={products} keyExtractor={p => String(p.id)}\n  renderItem={({item}) => <Text>{item.name}</Text>}/>",
    prompt: "What does the row renderer receive?",
    walkthrough: "The list supplies an item from the data set. The renderer converts its name into a native text element for the visible row.",
    question: "Why use stable item keys?",
    answer: "Virtualized rows are reused or removed. Stable keys associate updates with the correct product after sorting."
  },
  "24-electron": {
    diagram: ["flow","Renderer","Preload bridge","IPC channel","Main handler"],
    format: "JavaScript",
    scene: "A desktop notes app exposes one narrow preload operation while keeping renderer privileges limited.",
    code: "const {contextBridge,ipcRenderer} = require('electron')\ncontextBridge.exposeInMainWorld('notes',{\n  list:() => ipcRenderer.invoke('notes:list')\n})",
    prompt: "How does the renderer request the list?",
    walkthrough: "The preload bridge exposes a limited function that invokes a named IPC handler. The main process must implement and authorize it.",
    question: "Why avoid exposing the whole IPC client?",
    answer: "Limit renderer authority to explicit operations and validate senders and arguments in the main process."
  },
  "24-webxr": {
    diagram: ["flow","Enter VR","Request session","Immersive view","Restore gallery"],
    format: "JavaScript",
    scene: "A museum starts an immersive tour only after a visitor selects Enter VR.",
    code: "enter.onclick = async () => {\n  const session = await navigator.xr.requestSession('immersive-vr')\n  session.addEventListener('end',restoreGallery)\n}",
    prompt: "What happens when the immersive view ends?",
    walkthrough: "The session emits an end event. Restore ordinary controls and rendering so the visitor can continue browsing.",
    question: "What should a non-XR visitor receive?",
    answer: "Detect session support and handle denial. Provide equivalent navigation through a standard screen view."
  },

  // Additional roadmap topics
  "product-idea": {
    diagram: ["merge","Previous bookings","Pilot bookings","Compare medians","Messages saved"],
    format: "JavaScript",
    scene: "A coordinator tests a meeting poll by tracking how many messages a team needs to agree on a time.",
    code: "const baseline = median(previousMessageCounts)\nconst pilot = median(pollMessageCounts)\nconsole.log(baseline-pilot)",
    prompt: "What would a positive difference indicate?",
    walkthrough: "The typical pilot booking took fewer messages. Check whether group size and scheduling complexity were comparable before attributing the change to the poll.",
    question: "What evidence would justify building the idea?",
    answer: "Repeated reduction in scheduling effort and voluntary reuse are stronger signals than friendly reactions to a mockup."
  },
  "useState": {
    diagram: ["flow","Seats · 1","Update +1","Update +1","Render 3 seats"],
    format: "JavaScript",
    scene: "A ticket desk adds two seats in one click. Each queued update receives the result of the previous one.",
    code: "const [seats,setSeats] = useState(1)\nfunction addPair() {\n  setSeats(n => n+1)\n  setSeats(n => n+1)\n} // next render shows 3",
    prompt: "Which values do the two updater functions receive?",
    walkthrough: "Starting at one, the first updater receives one and returns two. The second receives two and returns three before React displays the result.",
    question: "Why might two calls using seats + 1 produce only two seats?",
    answer: "Both read the same render snapshot and enqueue the same replacement. Functional updaters compose in order."
  },
  "useEffect": {
    diagram: ["flow","Watch parcel A","Select parcel B","Commit B","Clean up A","Subscribe B","Receive B updates"],
    format: "JavaScript",
    scene: "A live delivery screen follows the selected parcel. Switching parcels releases the old subscription before opening another.",
    code: "useEffect(() => {\n  const feed = subscribeToParcel(parcelId,setPosition)\n  return () => feed.unsubscribe()\n},[parcelId])",
    prompt: "What is the exact sequence when parcel A changes to B?",
    walkthrough: "React commits the new selection, invokes the cleanup that captured A's feed and then subscribes to B. Removing the screen releases B's subscription.",
    question: "Why avoid an async effect callback?",
    answer: "React expects a cleanup function or no return value. An async callback returns a promise. Start asynchronous work inside the effect and return synchronous cleanup."
  },
  "dependencies": {
    diagram: ["decision","Render complete","Title changed?","Sync tab title","Keep current title"],
    format: "JavaScript",
    scene: "An editor keeps the browser tab title aligned with the current document while ignoring unrelated cursor changes.",
    prompt: "When will the browser title be updated?",
    walkthrough: "Setup runs after the first commit and again when the title changes by Object.is comparison. Cursor-only renders leave the existing title intact.",
    question: "Why avoid an inline options object as a dependency?",
    answer: "A fresh object compares unequal on every render. Create it inside the effect when only its primitive inputs matter."
  },
  "cleanup": {
    diagram: ["flow","Start interval","Delay changes","Clear old timer","Start new timer"],
    format: "JavaScript",
    scene: "A slideshow replaces its interval when the speed changes and removes the timer when the viewer closes.",
    prompt: "Which event replaces a running interval?",
    walkthrough: "A changed tick function or delay causes cleanup of the previous interval before a new interval begins. A changing callback identity can restart it unexpectedly.",
    question: "Why does cleanup capture the previous timer ID?",
    answer: "Each setup creates its own closure. React calls that setup's cleanup before replacing the effect or removing the component."
  },
  "effect-fetch": {
    diagram: ["flow","Request A","Select item B","Abort A","Request B","Check signal","Show item B"],
    format: "JavaScript",
    scene: "A fast product selection can let an old network response arrive last. The effect cancels obsolete reads and ignores late results.",
    code: "useEffect(() => {\n  const c = new AbortController()\n  fetch('/items/'+encodeURIComponent(id),{signal:c.signal})\n    .then(r => { if (!r.ok) throw Error(String(r.status)); return r.json() })\n    .then(data => { if (!c.signal.aborted) setItem(data) })\n    .catch(e => { if (!c.signal.aborted) setError(e) })\n  return () => c.abort()\n},[id])",
    prompt: "What happens when selection changes during download?",
    walkthrough: "Cleanup aborts the earlier controller. That request's error path sees an aborted signal and suppresses the obsolete failure while the next effect starts its own read.",
    question: "Why guard the state write as well as canceling the request?",
    answer: "Additional work can finish after cancellation or ignore the signal. A guarded commit prevents stale results from replacing current data."
  },
  "useRef": {
    diagram: ["flow","Mount input","Set ref","Shortcut key","Focus field"],
    format: "JavaScript",
    scene: "A search shortcut moves focus to an existing input without storing a DOM node in render state.",
    prompt: "Why does the focus call use optional chaining?",
    walkthrough: "The ref starts at null and becomes null again on removal. The guard avoids calling focus when the input is absent.",
    question: "When should the value belong in state instead?",
    answer: "If changing it should update visible output, use state. Ref changes alone leave the current rendering untouched."
  },
  "useContext": {
    diagram: ["split","Workspace provider","Main screen","Preview provider","Current team","Preview team"],
    format: "JavaScript",
    scene: "An account menu reads the closest workspace provider so an embedded preview can display another organization.",
    code: "const Workspace = createContext(null)\nfunction Name() {\n  const team = useContext(Workspace)\n  return <span>{team?.name ?? 'No team'}</span>\n}",
    prompt: "What does a nested provider change?",
    walkthrough: "Consumers inside the preview read its workspace object, while siblings outside keep reading the outer provider. A provider returned below this hook cannot change its current read.",
    question: "When does the default context value apply?",
    answer: "It applies when there is no matching provider above the consumer. A provider passing undefined supplies undefined directly."
  },
  "useMemo": {
    diagram: ["decision","Menu toggled","Rows or query changed?","Recalculate","Reuse result"],
    format: "JavaScript",
    scene: "A large catalog refilters on query or inventory changes while unrelated menu toggles reuse the prior calculation.",
    prompt: "What work is skipped on a menu toggle?",
    walkthrough: "When rows and query remain equal to their previous values, React can return the earlier filtered list. The component itself may still render.",
    question: "Why can mutating rows in place produce stale results?",
    answer: "Dependency comparisons use identity. Replacing the array after a change invalidates the cached result."
  },
  "useCallback": {
    diagram: ["merge","Project ID","Select function","Stable callback","Pick item"],
    format: "JavaScript",
    scene: "A project picker passes a stable handler to a memoized child. Changing projects must still select within the active project.",
    prompt: "Which inputs determine handler identity?",
    walkthrough: "Project ID and the supplied selection function are captured from the outer render. The item ID is a call argument and need not be a dependency.",
    question: "What happens if projectId is omitted?",
    answer: "The closure can keep an older identifier when other dependencies stay stable, selecting in the wrong project."
  },
  "axios-fetch": {
    diagram: ["compare","Fetch · HTTP 404","Check response.ok","Axios · HTTP 404","Reject by default"],
    format: "JavaScript",
    scene: "A library client reports a missing book collection as an error before attempting to parse the page.",
    code: "const r = await fetch('/api/books')\nif (!r.ok) throw Error(String(r.status))\nconst viaFetch = await r.json()\n// Equivalent read with a configured Axios client\nconst {data:viaAxios} = await axios.get('/api/books')",
    prompt: "Where is the decoded payload obtained?",
    walkthrough: "Fetch exposes a response whose JSON body must be read asynchronously. Axios commonly returns parsed JSON in the response data field. These are alternative implementations of the same read.",
    question: "Why can error handling differ for the same endpoint?",
    answer: "Fetch resolves HTTP errors as responses. Axios normally rejects outside its accepted status range, configurable with validateStatus."
  },

  // Course topics
  "modern-web-development#topic-0": {
    diagram: ["flow","Tab key","Skip link","#lesson","Main heading"],
    format: "HTML",
    scene: "A keyboard user skips a long course menu and lands directly on the lesson.",
    code: "<a href=\"#lesson\">Skip to lesson</a>\n<nav aria-label=\"Courses\">…</nav>\n<main id=\"lesson\" tabindex=\"-1\"><h1>Forms</h1></main>",
    prompt: "Why give the destination a negative tab index?",
    walkthrough: "The main region becomes a programmatic focus target without adding another stop to the normal tab sequence.",
    question: "What makes a skip link useful?",
    answer: "It must be reachable early, become visible on focus and lead to the correct main region."
  },
  "modern-web-development#topic-1": {
    diagram: ["split","Flex row","Space available","Narrow container","Grow cards","Wrap to next line"],
    format: "CSS",
    scene: "A timetable cards row wraps automatically when a phone rotates.",
    code: ".times { display:flex; flex-wrap:wrap; gap:1rem }\n.times > article { flex:1 1 14rem; min-width:0 }",
    prompt: "What happens to extra width within a row?",
    walkthrough: "A grow factor of one lets cards share unused space. Each new wrapped line distributes its space independently.",
    question: "How does flex-basis affect wrapping?",
    answer: "It gives each card a starting size. Available space and gaps determine which cards fit on a line."
  },
  "modern-web-development#topic-2": {
    diagram: ["diamond","allSettled","Courses succeed","Suggestions fail","Courses + fallback"],
    format: "JavaScript",
    scene: "A dashboard shows the courses that loaded even when a separate recommendations service failed.",
    code: "const [courses,recs] = await Promise.allSettled([listCourses(),recommend()])\nif (courses.status === 'fulfilled') show(courses.value)",
    prompt: "What does each settled entry contain?",
    walkthrough: "Successful entries carry a value and rejected entries carry a reason. Checking the status determines which field is available.",
    question: "Why choose allSettled here?",
    answer: "Each independent result can be inspected even after another rejects. Provide a fallback for each missing section."
  },
  "modern-web-development#topic-3": {
    diagram: ["decision","Offline lookup","Guide cached?","Display saved text","Unavailable state"],
    format: "JavaScript",
    scene: "A commuter opens a previously saved public guide when the network is unavailable.",
    code: "const cache = await caches.open('guides-v1')\nconst saved = await cache.match('/guides/css')\nif (saved) render(await saved.text())",
    prompt: "What should happen on the first offline visit?",
    walkthrough: "If no saved response exists, present a useful unavailable state. The cache only contains resources previously stored.",
    question: "How do you avoid showing obsolete guides forever?",
    answer: "Store revision information and revalidate when online. Remove outdated versions after a successful refresh."
  },
  "typescript#topic-0": {
    diagram: ["flow","price = 42","Infer number","Multiply by 2","84 · number"],
    format: "TypeScript",
    scene: "A TypeScript store infers a numeric price from its initializer and catches incompatible assignments.",
    code: "const product = {price:42}\nconst doubled = product.price * 2",
    prompt: "What does TypeScript infer for doubled?",
    walkthrough: "A numeric property multiplied by a numeric literal yields a number. No explicit annotation is needed to preserve that result.",
    question: "When is an explicit annotation useful?",
    answer: "Public contracts and initially empty collections benefit from clear types that inference cannot establish reliably."
  },
  "typescript#topic-1": {
    diagram: ["decision","Viewer union","Member tag?","Read name","Welcome guest"],
    format: "TypeScript",
    scene: "A union represents either an authenticated user or a guest.",
    code: "type Viewer = {kind:'guest'} | {kind:'member'; name:string}\nconst greet = (v:Viewer) => v.kind==='member' ? v.name : 'Welcome'",
    prompt: "Which variant reaches the fallback?",
    walkthrough: "Only the guest variant lacks the member tag. The fallback supplies a welcome message without accessing a nonexistent name.",
    question: "What permits access to name?",
    answer: "Checking the discriminant eliminates the guest variant in that branch."
  },
  "typescript#topic-2": {
    diagram: ["flow","Records with id","Infer T","Map by id","Lookup T"],
    format: "TypeScript",
    scene: "An index helper accepts records with an identifier and preserves their extra fields.",
    code: "function byId<T extends {id:string}>(items:T[]) {\n  return new Map(items.map(item => [item.id,item] as const))\n}",
    prompt: "What happens when identifiers repeat?",
    walkthrough: "Later map entries replace earlier values for the same key. Check uniqueness explicitly when duplicates indicate bad data.",
    question: "Why constrain the generic?",
    answer: "The function needs id for indexing but should preserve each caller's more specific record type."
  },
  "typescript#topic-3": {
    diagram: ["decision","Unknown value","Finite number?","Use count","Throw error"],
    format: "TypeScript",
    scene: "A browser extension validates an unknown count before showing it.",
    code: "function count(value:unknown):number {\n  if (typeof value !== 'number' || !Number.isFinite(value)) throw Error('Invalid count')\n  return value\n}",
    prompt: "Why check finiteness after typeof?",
    walkthrough: "NaN and infinities also have numeric type. A finite-value test rejects them before displaying an invalid count.",
    question: "How does unknown help compared with any?",
    answer: "It forces narrowing before arithmetic or property access. Runtime guards supply the required evidence."
  },
  "react#topic-0": {
    diagram: ["merge","Article children","Action slot","Card layout"],
    format: "JSX",
    scene: "A panel handles shared chrome and accepts an action supplied by the caller.",
    code: "function Card({action,children}) {\n  return <article>{children}<footer>{action}</footer></article>\n}",
    prompt: "How does this card arrange its slots?",
    walkthrough: "React inserts ordinary children into the article body and places the supplied action inside the footer.",
    question: "Why pass an element as a slot?",
    answer: "The caller owns the action's behavior while the panel keeps its layout independent of specific features."
  },
  "react#topic-1": {
    diagram: ["flow","Slider input","Volume state","Effect runs","Audio level"],
    format: "JavaScript",
    scene: "A volume slider updates an external audio element whenever the chosen level changes.",
    code: "const [volume,setVolume] = useState(0.5)\nuseEffect(() => { audio.volume = volume },[audio,volume])",
    prompt: "Which values can cause resynchronization?",
    walkthrough: "A new audio element or a changed volume requires the external property to be set again. Unrelated changes need no write.",
    question: "Which calculation does not need an effect?",
    answer: "The displayed percentage can be derived directly from volume during rendering."
  },
  "react#topic-2": {
    diagram: ["flow","Course slug","Encode segment","Link URL","Match [slug]"],
    format: "JSX",
    scene: "A learner follows a link to a course with a slug encoded as one path segment.",
    code: "import Link from 'next/link'\n<Link href={'/courses/'+encodeURIComponent(slug)}>Open course</Link>",
    prompt: "Why encode the slug?",
    walkthrough: "Encoding treats reserved characters as data within one URL segment, avoiding accidental path separators or query syntax.",
    question: "Which App Router file receives the slug?",
    answer: "A page inside app/courses/[slug] handles the dynamic segment and can validate its value."
  },
  "react#topic-3": {
    diagram: ["split","Server page","Article data","Bookmark ID","Article HTML","Client widget"],
    format: "JSX",
    scene: "A server loads an article and a small browser widget handles bookmarking.",
    code: "async function Page() {\n  const post = await readPublicPost()\n  return <><h1>{post.title}</h1><Bookmark id={post.id}/></>\n}",
    prompt: "Why keep the bookmark as a small child?",
    walkthrough: "The surrounding article can render without shipping its data-access logic. Only the interactive island needs browser behavior.",
    question: "Why pass only the identifier?",
    answer: "A narrow serializable prop keeps private server fields out of the client and reduces transfer size."
  },
  "react-advanced#topic-0": {
    diagram: ["flow","Task ID","Copy index","Replace task","Resolve visible IDs"],
    format: "JavaScript",
    scene: "A normalized task store updates one entity without duplicating a task in every list.",
    code: "const updated = {...byId,[id]:{...byId[id],done:true}}\nconst visible = ids.map(key => updated[key])",
    prompt: "Which objects keep their references?",
    walkthrough: "The outer index and modified task are copied. All unaffected task objects retain their previous identities.",
    question: "How do you represent the current selection?",
    answer: "Store a selected ID and look up its entity. Copies of selected objects can become stale."
  },
  "react-advanced#topic-1": {
    diagram: ["split","useOnline","Online event","Offline event","Set true","Set false"],
    format: "JavaScript",
    scene: "A reusable online-status hook subscribes to connectivity changes and cleans up both listeners.",
    code: "function useOnline() {\n  const [online,set] = useState(true)\n  useEffect(() => {\n    const c = new AbortController()\n    const sync = () => set(navigator.onLine)\n    for (const e of ['online','offline']) window.addEventListener(e,sync,{signal:c.signal})\n    sync()\n    return () => c.abort()\n  },[])\n  return online\n}",
    prompt: "Why register both online and offline events?",
    walkthrough: "The state must follow changes in either direction. A first synchronous check also captures conditions present at mount.",
    question: "Does navigator.onLine prove the API is reachable?",
    answer: "It is a connectivity hint. Real requests still need timeout and error handling."
  },
  "react-advanced#topic-2": {
    diagram: ["flow","Filter update","Invoice render","Profiler","Phase + duration"],
    format: "JSX",
    scene: "A team records how long its invoice table renders after each filter change.",
    code: "const measure = (id,phase,ms) => console.log(id,phase,ms)\nconst measured = <Profiler id=\"Invoices\" onRender={measure}><Table/></Profiler>",
    prompt: "What does the phase tell the reviewer?",
    walkthrough: "It separates initial mounting from later updates, allowing comparison of filter updates without mixing in initialization cost.",
    question: "How do you judge an optimization?",
    answer: "Repeat the same interactions under comparable conditions and compare render duration alongside user-visible latency."
  },
  "react-advanced#topic-3": {
    diagram: ["split","Type filter","Urgent input","Transition","Text updates","Report catches up"],
    format: "JavaScript",
    scene: "A search page updates typed text immediately but schedules expensive filtering as a transition.",
    code: "const [pending,start] = useTransition()\nfunction change(text) {\n  setInput(text)\n  start(() => setFilter(text))\n}",
    prompt: "What does pending represent?",
    walkthrough: "It tells the component that transition work is outstanding and can drive subtle feedback while the current results stay visible.",
    question: "Why keep input state outside the transition?",
    answer: "A controlled input must reflect typing synchronously. Only the slower dependent rendering should lag."
  },
  "angular#topic-0": {
    diagram: ["merge","Invoice amount","Currency pipe","Angular template","Formatted value"],
    format: "Angular",
    scene: "An Angular invoice component imports the currency pipe directly for its own template.",
    code: "@Component({standalone:true,imports:[CurrencyPipe],\n  template:'{{ amount | currency }}'})\nexport class Invoice { amount = 20 }",
    prompt: "How does the displayed amount get formatted?",
    walkthrough: "Angular evaluates the component property and pipes it through the imported formatter under the configured locale.",
    question: "Where does Angular find the pipe?",
    answer: "The standalone component lists template dependencies in imports so the compiler can resolve them."
  },
  "angular#topic-1": {
    diagram: ["flow","Stock · 4","Signal update","Stock · 5","Refresh view"],
    format: "Angular",
    scene: "A stock badge increments when new inventory arrives and updates its bound view.",
    code: "stock = signal(4)\nreceive() { this.stock.update(n => n+1) }",
    prompt: "How does a template observe stock?",
    walkthrough: "Reading the signal in the template registers the dependency. Updating the signal invalidates consumers of that value.",
    question: "When should update be preferred over set?",
    answer: "Update computes a replacement from the current value. Set is appropriate when the next value is already known."
  },
  "angular#topic-2": {
    diagram: ["merge","Required rule","Email rule","FormControl","Field validity"],
    format: "Angular",
    scene: "An Angular registration screen keeps email validation beside the field model.",
    code: "email = new FormControl('',[Validators.required,Validators.email])\n// Template\n<input type=\"email\" [formControl]=\"email\">",
    prompt: "Where is validation state stored?",
    walkthrough: "The FormControl owns the current value, error state and validity. The template binding connects browser interactions to that model.",
    question: "Why combine both validators?",
    answer: "A required check handles emptiness while email validation checks format. Import ReactiveFormsModule for the binding."
  },
  "angular#topic-3": {
    diagram: ["split","Route matcher","products/:id","Wildcard","Product view","Missing view"],
    format: "Angular",
    scene: "An Angular storefront routes product IDs to a detail component and unknown paths to a fallback.",
    code: "const routes:Routes = [\n  {path:'products/:id',component:Product},\n  {path:'**',component:Missing}\n]",
    prompt: "How does a product identifier reach the component?",
    walkthrough: "The router matches the dynamic segment and exposes the parameter through the activated route for the selected view.",
    question: "Why place the wildcard last?",
    answer: "Routes match in order. A preceding wildcard would consume legitimate detail URLs."
  },
  "vue#topic-0": {
    diagram: ["flow","Qty ref · 2","Change to 3","Recompute × 15","Subtotal 45"],
    format: "Vue",
    scene: "A Vue composable groups quantity state with a computed subtotal.",
    code: "import {ref,computed} from 'vue'\nconst qty = ref(2)\nconst subtotal = computed(() => qty.value*15)",
    prompt: "What changes when quantity becomes three?",
    walkthrough: "The computed subtotal is invalidated. Its next read multiplies three by fifteen and produces forty-five.",
    question: "Why use value in script?",
    answer: "A ref wraps a reactive value. Reading its value inside a computation registers the dependency."
  },
  "vue#topic-1": {
    diagram: ["flow","Child item","Emit remove","Parent handler","Update list"],
    format: "Vue",
    scene: "A Vue child requests removal while the parent owns the collection.",
    code: "const props = defineProps({id:Number})\nconst emit = defineEmits(['remove'])\nfunction requestRemoval(){ emit('remove',props.id) }",
    prompt: "Which payload accompanies the remove request?",
    walkthrough: "The child emits its numeric ID. A parent listener uses that value to locate and update the corresponding record.",
    question: "Why emit instead of changing the prop?",
    answer: "The parent controls updates and can confirm, validate or reject removal consistently."
  },
  "vue#topic-2": {
    diagram: ["merge","Route A","Route B","Pinia cart","Shared count"],
    format: "Vue",
    scene: "Several Vue routes read the same cart store and call a shared action.",
    code: "export const useCart = defineStore('cart',{\n  state:() => ({count:0}),\n  actions:{ add(){ this.count++ } }\n})",
    prompt: "What does calling add change?",
    walkthrough: "Inside a normal store action this refers to the store. Updating count notifies components that consume that state.",
    question: "Why use a state factory?",
    answer: "New store instances receive fresh state. This helps isolate tests and server-rendered requests."
  },
  "svelte#topic-0": {
    diagram: ["cycle","Save label","Click","Saved label","Click again"],
    format: "Svelte",
    scene: "A Svelte counter toggles an individual product's favorite state.",
    code: "<script>let liked = $state(false)</script>\n<button onclick={() => liked = !liked}>{liked ? 'Saved' : 'Save'}</button>",
    prompt: "What does the first click display?",
    walkthrough: "The handler negates the initial false value. The dependent expression then selects Saved instead of Save.",
    question: "Where does the visible label get its value?",
    answer: "The template reads reactive state. Changing it invalidates the dependent display."
  },
  "svelte#topic-1": {
    diagram: ["merge","Quantity · 2","Price · 15","Derived total · 30"],
    format: "Svelte",
    scene: "A Svelte invoice recalculates its line total when the quantity changes.",
    code: "let quantity = $state(2)\nlet price = $state(15)\nlet total = $derived(quantity * price)",
    prompt: "What is the initial line total?",
    walkthrough: "Quantity two multiplied by fifteen produces thirty. Editing either dependency updates the derived amount.",
    question: "Why prefer a derived expression over an effect?",
    answer: "The total has no independent lifecycle. Its dependencies already determine the correct value."
  },
  "svelte#topic-2": {
    diagram: ["split","Shared layout","Navigation","Children slot","Stays visible","Active lesson"],
    format: "Svelte",
    scene: "A SvelteKit layout keeps course navigation visible around nested lessons.",
    code: "<!-- +layout.svelte -->\n<script>let {children} = $props()</script>\n<nav>Lessons</nav>\n{@render children()}",
    prompt: "What is rendered at the children position?",
    walkthrough: "The router supplies the active descendant as a renderable snippet. The navigation stays in the parent layout.",
    question: "What should reside in the layout?",
    answer: "Put shared structure and persistent navigation there. Route-specific content belongs in the child page."
  },
  "svelte#topic-3": {
    diagram: ["flow","Route slug","Page load","Course API","Page data"],
    format: "Svelte",
    scene: "A SvelteKit page loads a course using the current route parameter.",
    code: "export async function load({params,fetch}) {\n  const r = await fetch('/api/courses/'+encodeURIComponent(params.slug))\n  if (!r.ok) throw Error('Course unavailable')\n  return {course:await r.json()}\n}",
    prompt: "Why read the slug inside load?",
    walkthrough: "The route supplies the current parameter. Reading it establishes the dependency for loading a different course when the slug changes.",
    question: "When should a server-only loader be used?",
    answer: "Keep credentials and direct database access in server-side modules. Return only data safe for page consumption."
  },
  "nodejs#topic-0": {
    diagram: ["flow","require money","Format export","Private round","Rounded result"],
    format: "JavaScript",
    scene: "A Node library exposes one formatter and hides its rounding implementation.",
    code: "// money.cjs\nconst round = n => Math.round(n*100)\nmodule.exports = {format:n => round(n)/100}",
    prompt: "What does the exported function retain?",
    walkthrough: "It closes over round in its own module even though consumers cannot import that helper independently.",
    question: "Can another module import round directly?",
    answer: "CommonJS consumers receive module.exports. A private binding stays inside the module wrapper."
  },
  "nodejs#topic-1": {
    diagram: ["cycle","Run batch","setImmediate","Handle I/O","Resume work"],
    format: "JavaScript",
    scene: "A server breaks a long batch into smaller chunks so pending I/O gets opportunities to run.",
    code: "for (const batch of batches) {\n  processBatch(batch)\n  await new Promise(resolve => setImmediate(resolve))\n}",
    prompt: "Where is the event loop allowed to progress?",
    walkthrough: "The promise settles in a later check phase. Await releases control between batches rather than processing them in one uninterrupted loop.",
    question: "Why does this improve responsiveness?",
    answer: "Yielding between batches lets the event loop advance. Each batch still needs a bounded amount of synchronous work."
  },
  "nodejs#topic-2": {
    diagram: ["flow","File chunks","Read buffer","Sum lengths","Total bytes"],
    format: "JavaScript",
    scene: "A log reader counts bytes incrementally as chunks arrive.",
    code: "let bytes = 0\nfor await (const chunk of createReadStream('access.log')) bytes += chunk.length",
    prompt: "Why can byte lengths be summed safely?",
    walkthrough: "Each raw buffer accounts for distinct bytes. A character crossing buffers still contributes exactly its total byte length.",
    question: "Why avoid counting lines per chunk independently?",
    answer: "One line may span several chunks. Retain the incomplete tail or use a line-oriented reader."
  },
  "nodejs#topic-3": {
    diagram: ["decision","Incoming request","GET /ready?","Return ok","Return 404"],
    format: "JavaScript",
    scene: "A Node service checks method and path before answering a health request.",
    code: "function handle(req,res) {\n  if (req.method==='GET' && req.url==='/ready') return res.end('ok')\n  res.writeHead(404).end()\n}",
    prompt: "Why return immediately after the ready response?",
    walkthrough: "The function must stop before the fallback writes another status and attempts to finish an already completed response.",
    question: "What could break a direct URL equality check?",
    answer: "Query strings are included in req.url. Parse the pathname when queries should be ignored."
  },
  "postgresql-for-developers#topic-0": {
    diagram: ["merge","Organization ID","Project name","Unique pair"],
    format: "SQL",
    scene: "A PostgreSQL workspace permits the same project name in different organizations.",
    code: "CREATE TABLE project (\n  org_id bigint NOT NULL, name text NOT NULL,\n  UNIQUE(org_id,name)\n);",
    prompt: "Which pairs are allowed?",
    walkthrough: "Different organizations may each create a project called Atlas. A second Atlas within one organization violates the combined constraint.",
    question: "Why use a composite constraint?",
    answer: "Uniqueness belongs to the organization and name pair. A global name constraint would reject valid projects."
  },
  "postgresql-for-developers#topic-1": {
    diagram: ["merge","Customers","Orders","Left join","Count order IDs"],
    format: "SQL",
    scene: "A report counts orders including customers who have never bought anything.",
    code: "SELECT c.id,count(o.id) FROM customers c\nLEFT JOIN orders o ON o.customer_id=c.id\nGROUP BY c.id;",
    prompt: "Why start from customers?",
    walkthrough: "A left join preserves every customer, including those absent from orders. Grouping then returns one count per customer.",
    question: "Why count the order ID instead of every row?",
    answer: "An unmatched customer still generates one outer-join row. Its null order ID contributes zero."
  },
  "postgresql-for-developers#topic-3": {
    diagram: ["flow","Newest events","Index scan","Stop at 10","Query result"],
    format: "SQL",
    scene: "A developer inspects whether a PostgreSQL listing can satisfy a limit using an ordered index.",
    code: "EXPLAIN SELECT created_at FROM events ORDER BY created_at DESC LIMIT 10;",
    prompt: "Which plan could stop early?",
    walkthrough: "A compatible ordered index scan may supply the newest records directly and stop after ten rather than sorting the entire table.",
    question: "Why could a sequential scan be reasonable?",
    answer: "For small tables or broad reads, scanning pages directly can cost less than index traversal."
  },
  "angular-advanced#topic-0": {
    diagram: ["merge","Quantity signal","Price signal","Computed total"],
    format: "Angular",
    scene: "An Angular cart derives the total from two reactive values without synchronizing separate state.",
    code: "quantity = signal(3)\nprice = signal(9)\ntotal = computed(() => this.quantity()*this.price())",
    prompt: "How many inputs determine the total?",
    walkthrough: "Quantity and price are both read during computation. No third mutable signal is necessary for the total itself.",
    question: "Which signals become dependencies?",
    answer: "Computed tracks the signals read during evaluation. Changes invalidate the cached result."
  },
  "angular-advanced#topic-1": {
    diagram: ["flow","Row ID input","Remove click","Emit ID","Parent updates"],
    format: "Angular",
    scene: "A child Angular row asks its parent to remove an item from shared state.",
    code: "itemId = input.required<number>()\nremoved = output<number>()\nremove() { this.removed.emit(this.itemId()) }",
    prompt: "What information travels to the parent?",
    walkthrough: "The child reads its required ID input and emits that identifier. The parent decides whether and how to modify the collection.",
    question: "Why let the parent perform removal?",
    answer: "The owner can update related counts and selection together and apply one consistent policy."
  },
  "angular-advanced#topic-2": {
    diagram: ["flow","Edit row","Copy changed task","New array","OnPush check"],
    format: "Angular",
    scene: "An OnPush list receives a new array when a task completes.",
    code: "this.rows = this.rows.map(r =>\n  r.id===id ? {...r,done:true} : r\n)",
    prompt: "Which references change with this update?",
    walkthrough: "Map returns a new array and the selected task gets a new object. Unchanged tasks retain their previous references.",
    question: "Why can in-place mutation be hard to observe?",
    answer: "A stable input reference can leave an OnPush child unchecked until another trigger occurs."
  },
  "angular-advanced#topic-3": {
    diagram: ["merge","Previous rows","Reordered rows","Match stable IDs","Reuse row views"],
    format: "Angular",
    scene: "A team tracks rendered rows by ID while comparing Angular profiling traces for list reordering.",
    code: "@for (row of rows(); track row.id) {\n  <app-row [item]=\"row\" />\n}",
    prompt: "What does a stable tracking expression allow?",
    walkthrough: "Angular can match each row to its previous view during reordering, reducing unnecessary creation and disposal.",
    question: "How do you confirm that tracking helps?",
    answer: "Repeat a reorder and compare view creation, DOM work and change detection duration before and after."
  },
  "solidjs#topic-0": {
    diagram: ["flow","Click","Signal setter","Count accessor","Reactive text"],
    format: "JSX",
    scene: "A Solid counter reads a signal accessor in JSX and updates it from a button.",
    code: "const [count,setCount] = createSignal(0)\nconst button = <button onClick={() => setCount(n => n+1)}>{count()}</button>",
    prompt: "How is each increment calculated?",
    walkthrough: "The setter receives an updater that uses the current numeric value and adds one. The reactive text reads the updated result.",
    question: "Why call count as a function?",
    answer: "The accessor returns its current value and registers reads inside reactive tracking scopes."
  },
  "solidjs#topic-1": {
    diagram: ["merge","Rows signal","Query signal","Memoized filter","Visible list"],
    format: "JavaScript",
    scene: "A Solid application memoizes an expensive filtered catalog for several consumers.",
    code: "const visible = createMemo(() => rows().filter(r => r.name.includes(query())))",
    prompt: "Why share the filtered result?",
    walkthrough: "Filtering occurs in one memoized computation. Multiple dependent consumers can reuse the output instead of each scanning the array.",
    question: "What causes this memo to recompute?",
    answer: "Reads of rows and query establish dependencies, allowing consumers to share the computed array."
  },
  "solidjs#topic-2": {
    diagram: ["decision","Any rows?","Render list","Empty message"],
    format: "JSX",
    scene: "A Solid results page presents an empty message until records arrive.",
    code: "<Show when={rows().length} fallback={<p>No results</p>}>\n  <For each={rows()}>{r => <p>{r.name}</p>}</For>\n</Show>",
    prompt: "What happens when the first record arrives?",
    walkthrough: "The length becomes truthy and Show replaces its fallback with the list. For creates the row content.",
    question: "Why keep the condition in a reactive context?",
    answer: "A value read once during component initialization would not automatically switch the rendered branch."
  },
  "solidjs#topic-3": {
    diagram: ["flow","User ID","Resource loader","Profile response","Update view"],
    format: "JavaScript",
    scene: "A Solid profile resource reloads when the selected person changes.",
    code: "const [user] = createResource(userId,async id => {\n  const r = await fetch('/people/'+id)\n  if (!r.ok) throw Error('Profile unavailable')\n  return r.json()\n})",
    prompt: "What determines the fetch key?",
    walkthrough: "The first argument is a reactive source accessor. Each new person ID supplies the fetcher with a new resource input.",
    question: "How should pending and failed reads differ?",
    answer: "Use the resource loading state for progress and error handling for failure. Avoid presenting either as an empty profile."
  },
  "lit#topic-0": {
    diagram: ["flow","Register tag","Upgrade element","Lit render","Sale label"],
    format: "Lit",
    scene: "A Lit component exposes a native custom tag that can be used outside its original application.",
    code: "class PriceTag extends LitElement {\n  render(){ return html`<span>Sale</span>` }\n}\ncustomElements.define('price-tag',PriceTag)",
    prompt: "How does registration connect markup to behavior?",
    walkthrough: "The registry associates the custom tag with the class. Lit invokes its render method to produce the element's internal template.",
    question: "Why include a hyphen in the tag name?",
    answer: "Autonomous custom element names require a hyphen, reserving a separate naming space from built-in elements."
  },
  "lit#topic-1": {
    diagram: ["layers","Custom element host","Shadow root","Scoped span style"],
    format: "Lit",
    scene: "A Lit badge protects internal styling while exposing its accent as a CSS variable.",
    code: "static styles = css`\n  :host { display:inline-block }\n  span { color:var(--badge-color, navy) }\n`",
    prompt: "Which element receives the display style?",
    walkthrough: "The host selector targets the custom element itself. The span selector styles only the internal label.",
    question: "How can a page theme the badge?",
    answer: "Set the inherited custom property on the host. Internal selectors remain scoped inside the shadow tree."
  },
  "lit#topic-2": {
    diagram: ["flow","Count attribute","Number converter","Reactive property","Updated label"],
    format: "Lit",
    scene: "A Lit count property converts numeric attributes and schedules view updates.",
    code: "static properties = {count:{type:Number}}\nrender(){ return html`<strong>${this.count}</strong>` }",
    prompt: "How does an attribute become a number?",
    walkthrough: "Lit uses the declared property type to convert attribute text. Updating the reactive property then schedules rendering.",
    question: "Does assigning a property always update the attribute?",
    answer: "Attribute reflection must be enabled when that direction is required. Rendering can update independently."
  },
  "lit#topic-3": {
    diagram: ["flow","Pick event","Bubble","Cross shadow root","Parent listener"],
    format: "Lit",
    scene: "A Lit selector announces a choice to a containing screen across its shadow boundary.",
    code: "this.dispatchEvent(new CustomEvent('pick',{\n  detail:{id:this.id},bubbles:true,composed:true\n}))",
    prompt: "Where can a listener read the selected ID?",
    walkthrough: "The event's detail object contains the identifier, independent of how event targets are retargeted across boundaries.",
    question: "Why specify both flags?",
    answer: "Bubbling propagates the event through ancestors. Composed permits crossing shadow boundaries."
  },
  "web-frameworks-seminar#topic-0": {
    diagram: ["compare","JSX · ready &&","Render Notice","Vue · v-if","Mount Notice"],
    format: "JSX and Vue",
    scene: "A team compares a conditional JSX expression with a template directive for the same notification.",
    code: "// JSX\n{ready && <Notice/>}\n<!-- Vue -->\n<Notice v-if=\"ready\" />",
    prompt: "What happens to a hidden notice?",
    walkthrough: "The conditional expression and the conditional template directive both omit the notice when the condition is false, releasing its mounted state.",
    question: "What should a migration preserve?",
    answer: "Verify when the notice mounts, which data it reads and how removing it affects local state."
  },
  "web-frameworks-seminar#topic-1": {
    diagram: ["compare","React handler","Render snapshot","Solid getter","Current signal"],
    format: "JavaScript",
    scene: "A framework comparison checks whether reading a count after an update accesses a snapshot or a reactive getter.",
    code: "// React\nsetCount(n => n+1)\n// Solid\nsetValue(n => n+1)\nconsole.log(value())",
    prompt: "What is shared between these update styles?",
    walkthrough: "Both accept a function of the previous value. Their different read models matter when accessing state immediately after updating it.",
    question: "Why can a React handler still see the prior value?",
    answer: "It closes over the current render snapshot. A Solid accessor reads its current signal value when called."
  },
  "web-frameworks-seminar#topic-2": {
    diagram: ["flow","Course URL","Click lesson","Browser back","Restore course"],
    format: "JavaScript",
    scene: "A team tests a nested course URL both by direct navigation and through browser history.",
    code: "await page.goto(base+'/courses/web')\nawait page.getByRole('link',{name:'Lesson'}).click()\nawait page.goBack()\nawait expect(page).toHaveURL(base+'/courses/web')",
    prompt: "Why assert the URL after navigating back?",
    walkthrough: "It verifies that the route participates in browser history and restores the original course address after leaving the lesson.",
    question: "Which deployment detail matters for direct visits?",
    answer: "The server must resolve the requested path or deliver an appropriate application shell."
  },
  "web-frameworks-seminar#topic-3": {
    diagram: ["flow","Candidate builds","Accessibility check","Size budget","Rank by latency"],
    format: "JavaScript",
    scene: "A team compares production builds for the same interactive screen before choosing a framework.",
    code: "const candidates = builds.filter(b => b.accessible && b.jsKB <= budget)\ncandidates.sort((a,b) => a.interactiveMs-b.interactiveMs)",
    prompt: "How is the shortlist formed?",
    walkthrough: "Accessibility and transfer limits eliminate unsuitable builds before interaction time is used to rank the remaining candidates.",
    question: "Why avoid choosing by bundle size alone?",
    answer: "Runtime work, accessibility, team expertise, maintenance and deployment constraints all affect the real cost."
  },
};
