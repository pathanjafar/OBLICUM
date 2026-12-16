// A specific misconception for each lesson, in the order of the source curriculum.
const roadmapMisconceptions = {
  foundations: `A 404 means the browser never connected to a server.
The terminal always runs commands from the folder containing the active editor tab.
Committing always includes every modified tracked file.
Opening a pull request automatically merges the branch.
The deepest library frame always identifies the application code to fix.
Return 204 whenever the server creates a record with a response body.
Put the private API key in the frontend build environment so only the browser can use it.
A breakpoint after checkout finishes tells you the earlier value of each loop variable.
Scanning all customers for every lead takes the same work as building one lookup set.
Use the same last-in-first-out stack for undo history and the job queue.
Tracking the previous node alone prevents all cycles during graph traversal.
Binary search can discard half of an unsorted array after one comparison.
The server needs a separate HTTP request for every notification on an open WebSocket.
Copy the private key to the server and keep only the public key on the laptop.
Two processes share their normal heap in the same way as two threads.`,
  html: `Setting the charset tells the browser the page language and mobile viewport width.
Use the filename as alternative text for meaningful and decorative images alike.
Bold text inside a td identifies a column header to assistive technology.
An input id alone includes the field in FormData.
A collection of styled divs exposes the same landmarks as nav and main.
Clicking every field verifies keyboard navigation.
Changing the first paragraph changes the browser tab title.
Setting loading="lazy" reserves the image dimensions before download.
Adding role="button" to a native button gives it an additional keyboard interaction.
Lazy-load the large hero image that visitors see first to make it appear sooner.
Scale a small canvas bitmap indefinitely to get a crisp vector icon.
Registering a custom element automatically isolates every descendant style.`,
  css: `Use #card to style every element with class="card".
With content-box, added padding stays inside the specified width.
Use em when the size must always follow the root regardless of the parent.
If the first font is missing, the browser stops rendering the text.
visibility: hidden removes the space occupied by the element.
Use align-items to distribute the remaining horizontal space in a flex row.
Setting grid-template-rows defines three equal columns.
A fixed three-column grid automatically becomes one column on narrow screens.
An absolute badge is always positioned relative to its immediate parent.
Equal specificity makes the first declaration win in the same layer and origin.
Declaring a transition starts motion even when the property value stays fixed.
An unprefixed padding utility applies only on large screens.
Changing a custom property on the root changes only the selected card.
Every keyframe animation requires a hover state change to begin.
A global button selector keeps a single widget's button styles isolated.
A viewport media query distinguishes two differently sized cards on the same screen.
Animating left is guaranteed to avoid layout work.`,
  javascript: `const freezes the properties of the object.
A number and a numeric string always have the same typeof result.
Strict equality converts the string to a number before comparing.
Check the broadest qualifying tier first and stop at its first match.
for...in yields the values of an array directly.
Logging a computed value returns it to the caller.
Calling push on the original array leaves it unchanged.
record.key reads the property named by the value of the variable key.
An HTML parser is necessary to display a plain-text name.
All closures produced by a factory share a single local counter.
Passing an object method by itself preserves its receiver.
Place the old record spread after the updated city to keep the new value.
map alone removes the entries that fail the predicate.
Use logical OR to keep a legitimate zero while defaulting missing counts.
A named import automatically matches the filename even if the export name differs.
A derived constructor can use this before calling super().
Promise.all returns results in order of completion.
Independent requests must each finish before the next one starts.
fetch rejects its promise on every HTTP 404.
Put resource cleanup only at the end of the try block.
A zero-delay timer runs before already queued promise reactions.
An inherited value must also appear in Object.keys on the child.
An iterator signals completion only by returning null.
Read through the same proxy again inside its get trap.
Every entry in a growing Map is collectible even while the map retains it.
Adding a strategy requires modifying every caller's conditional branches.
Copying the array alone allows you to mutate nested objects without affecting the original.
Throttle guarantees a single search only after typing stops.
A pattern without anchors necessarily matches the whole input.`,
  typescript: `Compilation validates all incoming JSON at runtime.
Using any forces a type check before each property access.
Only a class can describe the shape of a record.
The type string restricts status to the three documented values.
Numeric enum values automatically retain meaningful names in serialized JSON.
A function returning void guarantees a boolean predicate.
A generic identity function must return a union of all supported types.
Checking a shared unrelated property narrows a discriminated union to one variant.
Partial keeps only the properties explicitly named by the caller.
A decorator always creates and starts a running framework service by itself.
Strict null checks automatically substitute defaults for missing values.
An index signature over string preserves exactly the original finite set of keys.
The type string enforces an event-name prefix at compile time.
A declaration file supplies the missing runtime function.
Casting invalid JSON to the desired type makes the payload valid.`,
  react: `A lowercase JSX tag always resolves to a component variable of the same name.
The child should assign directly to a prop to update the parent's state.
Two updates using the same captured count always increment twice.
Calling the handler in JSX defers execution until the click.
The current array index is a stable row identity after sorting.
An empty array is falsy in a JSX condition.
Set only defaultValue to keep later state changes synchronized with the input.
A window event listener is removed automatically whenever an effect reruns.
Two calls to a custom hook always refer to the same state instance.
Each intermediate component must forward every context value as a prop.
A browser refresh can only work on the application's root URL.
Filtering the network URL alone splits cached results that use the same query key.
Only the submit button can display validation feedback.
Correct dialog colors guarantee focus management and Escape handling.
Rendering is the right time to submit an order to the server.
A new object literal compares equal by reference if its contents match.
Subscribe to the whole store to avoid updates from unrelated fields.
The fallback waits until the lazy component has already loaded before appearing.
Checking internal state names proves a user can submit the form.
A server component can attach a browser click handler directly.
An icon's visual appearance automatically supplies an accessible button name.
A reducer should change the old state object and return it.
An error boundary also catches errors thrown in click handlers.
A transition makes a slow component run faster.
A server-rendered button reacts to clicks before the JavaScript has loaded.
useFormStatus works in the same component that renders the form.`,
  node: `The server pauses all other connections until each asynchronous file read returns.
Store a repeated npm task only in the package description.
Node always interprets every .js file as an ES module.
Hard-code the operating system's path separator for portable paths.
The response body alone supplies a meaningful status and content type for every response.
The route parameter is stored in req.query.id for /leads/:id.
Express automatically advances when a middleware function returns without a response.
A successful creation and a missing record should both return 200.
Validate request fields only after saving the record.
A missing database record must always produce a 500 response.
Decoding the token payload is sufficient to trust its claims.
Return the raw server stack trace to help an API client correct its request.
Start listening even when the required database connection string is missing.
One successful request proves the malformed-input path works.
Adding async to a CPU-heavy callback keeps its synchronous work off the event loop.
Keep writing after a stream signals backpressure until all input is consumed.
Switching a CPU-heavy calculation to promise syntax moves it onto another core.
Every domain rule belongs directly in the controller.
Retrying a completed job is always harmless without an idempotency check.
Broadcast the event to every connected client to reach one conversation.
A per-process counter always enforces a single global rate limit across replicas.
A slow response proves the handler spent the time on CPU.`,
  python: `Braces alone delimit the body of a Python if statement.
A list automatically removes duplicate tags on insertion.
Converting a price to str always produces two decimal places.
The file must still be manually closed after every successful with block.
A virtual environment isolates dependencies for all projects on the machine together.
Double every score before filtering and keep the original list length.
A default empty list is freshly created on every call.
A mutable class attribute creates a separate collection for each instance.
Catching every exception makes programming errors easier to identify.
Importing a module always runs code guarded by __name__ == "__main__".
Function annotations automatically raise an error for wrong argument types.
Omitting an explicit timeout guarantees a quick failure.
A test function with any arbitrary name is automatically discovered by default.
Sorting a DataFrame by region calculates each region's total.
A wrapper preserves the result simply by calling the wrapped function.
A generator constructs every output value before yielding the first one.
An exception bypasses a context manager's exit cleanup.
Awaiting each independent coroutine before starting the next overlaps their work.
Threads always run pure Python CPU-bound loops in parallel on a conventional GIL-enabled build.
A request type annotation is only a documentation string in a FastAPI request model.
Committing after each related update guarantees the whole operation is atomic.
Putting dependencies in a module docstring declares the project's build backend.`,
  java: `Java prints the first lines of a program and stops where it finds a spelling mistake.
Storing 7 / 2 in a double gives 3.5.
== tells you whether two strings hold the same text.
Java checks every condition in an else if chain and uses the last one that is true.
A for loop with i <= 3 that starts at 0 runs three times.
The last value of an array is at the position array.length.
A method can change the number in the caller's variable through its parameter.
A static field gives every object its own value.
A private list is safe even if a getter returns it.
A List removes duplicates by itself.
After an exception, Java continues with the next line of the try block.
The type of the variable decides which overridden method runs.
You can create an object directly from an interface with new.
Two records with the same values are the same object.
Optional.of(null) gives an empty Optional.
filter and map run at once, even without a last step.`,
  databases: `A foreign key uniquely identifies each row in the referencing table.
Without ORDER BY, every page is guaranteed to use insertion order.
A targeted UPDATE automatically affects only the first matching row.
An INNER JOIN retains courses with zero matching enrollments.
Use WHERE to filter groups by COUNT(*) after aggregation.
Adding an index always makes writes faster.
Commit each side of a transfer separately to make the pair atomic.
Duplicate the customer address in all orders so future corrections need only one write.
Remove the old column before any of the existing application instances have been upgraded.
One ORM method call always means one efficient SQL query.
EXPLAIN ANALYZE only estimates work and never executes the query.
Two independent reads of the last available seat guarantee only one reservation.
A window aggregate always collapses each partition into a single row.
JSONB is the best place for every field, including stable relationships with foreign keys.
A cached value stays valid for as long as its key exists.
Embed every growing child collection regardless of how it is read or updated.
A successful backup job proves the application can restore and use the data.`,
  'system-design': `The browser reads the application's private database directly on every page request.
More completed requests per second always means each request got faster.
Adding more replicas automatically shares process memory between them.
Instance-local sessions remain available on every replica without coordination.
A reverse proxy only stores static files and cannot route to healthy instances.
Writing a database row automatically updates every external cache.
Give frequently changing unversioned files a long immutable cache lifetime.
Choose a database type based only on the estimated number of users.
864,000 daily requests means the service averages 100 requests per second.
Acknowledging a primary write guarantees every asynchronous replica already serves it.
Every unique shard key distributes traffic evenly regardless of the access pattern.
A partitioned system can guarantee immediate strong consistency and availability for every request.
A missing acknowledgment proves that no database write occurred.
A single shared queue delivers every message to each independent subscriber.
A token bucket permits unlimited bursts whenever average traffic is low.
Generate a different idempotency key for each retry of the same operation.
A signed-in user is authorized to read every invoice by its identifier.
Every server-to-client notification feed requires a bidirectional socket.
A private download requires giving the client the storage account credentials.
Averages from one service identify each downstream span in a slow request.
Adding a server with simple modulo hashing moves only that server's assigned keys.
A compensation rolls back every committed remote transaction automatically.
Publishing the event after committing the database write makes the pair atomic.
Replaying events in arbitrary order always rebuilds the same read model.
Every isolated node can safely elect itself the sole authoritative writer.
A time-to-live guarantees fresh reads immediately after every write.
Retrying immediately without a limit reduces load during an outage.
Use an unbounded buffer to solve a sustained throughput mismatch.
Writing the primary row guarantees immediate visibility in an asynchronous search index.
RTO measures allowable data loss and RPO measures restoration duration.
Hiding the action in the client enforces authorization at the API.
Generate a fresh short key on every read before looking up the original URL.
Storing only the currently connected socket IDs recovers all missed chat messages.`,
  engineering: `Use a shorter name even when it obscures which business action takes place.
Read all files alphabetically before following a single request.
A review comment needs only a verdict with no reproducible scenario.
Combine unrelated changes in one commit to make individual reversals easier.
Use only end-to-end tests for both a small calculation and a full checkout.
Checking that an invoice ID exists proves the caller has permission to read it.
Copy the entire project before dependencies to preserve dependency caching after source edits.
Publish the release before running the required build and test jobs.
Log full authorization headers so each failure can be reproduced.
A clean automated accessibility scan proves keyboard navigation works.
Independent deployment always makes a tiny module cheaper to maintain.
A business term must use a single data model across all bounded contexts.
Change the public behavior first and capture its old behavior afterward.
Compare a warm low-load run with a cold high-load run to measure the effect of one change.
Object storage alone provides relational constraints for transactional records.
Apply infrastructure changes first to discover which existing resources they replace.
Naming the person who triggered the incident is enough to prevent recurrence.`
};
