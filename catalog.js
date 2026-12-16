const courses = [
  ['modern-web-development','Modern Web Development','5','Intermediate','Web','Learn the foundations of the modern web, from semantic HTML to progressive web apps.','HTML & CSS',[
    ['Accessible page structure', 'Use headings to describe the outline and landmarks to identify regions. Screen reader users can then jump to the main content or navigation without reading every link.'],
    ['Responsive layouts', 'Start with one column and let the layout grow with the available space. Allow grid items to wrap before text or controls get squeezed off screen.'],
    ['Asynchronous JavaScript', 'A request can finish while the user continues typing. Await the result, handle failures, and check that the response still belongs to the latest search before showing it.'],
    ['Offline application patterns', 'A service worker can return a cached response when a request fails. Choose which files must work offline and show users when the saved data was last refreshed.']
  ],'〈/〉'],
  ['typescript','TypeScript in Practice','3','Intermediate','Web','Model your data and write reliable JavaScript applications with TypeScript.','Type systems',[
    ['Types and inference', 'TypeScript infers types from values and their context. A list initialized with numbers usually needs no annotation, while an empty list may need one to say what belongs in it.'],
    ['Unions and narrowing', 'A union describes several possible shapes. Check a shared tag like result.ok before reading fields that exist only on one variant.'],
    ['Generics', 'A type parameter connects the input and output of a function. A generic lookup can preserve the type of the item it finds while accounting for a missing result.'],
    ['Typed application boundaries', 'A type annotation cannot verify incoming JSON. Start with an unknown value and validate its fields before passing it to the rest of the application.']
  ],'TS'],
  ['react','React (including Next.js)','5','Intermediate','Web','Build component-based interfaces and full-stack applications with React and Next.js.','UI development',[
    ['Component composition', 'Build a screen by nesting smaller components. A list can control layout while each row accepts a record and an event handler through props.'],
    ['State and effects', 'State holds information that must survive a render. Derive a filtered list while rendering and use an effect to synchronize with an external service or subscription.'],
    ['Next.js routing', 'In the App Router, folders define URL segments and a page supplies the UI. A dynamic folder such as [id] lets one page display many records.'],
    ['Server and client rendering', 'A server component can fetch data before sending the result to the browser. Put interactive state and event handlers in a client component that receives the data it needs.']
  ],'⚛'],
  ['react-advanced','React Advanced','3','Advanced','Web','Design reusable components and diagnose rendering bottlenecks in complex React applications.','React',[
    ['State architecture', 'Give each value one owner. If two controls share a selection, keep it in their nearest shared parent and pass the value and update handlers down.'],
    ['Reusable hooks', 'A custom hook packages stateful logic in a function whose name starts with use. Each component that calls it gets its own hook state.'],
    ['Profiling renders', 'Record a specific interaction in the profiler. Identify which rows took time to render and compare the same interaction after changing the props or adding memoization.'],
    ['Concurrency', 'React can pause less urgent rendering to handle more urgent input. Update the text field immediately and mark an expensive results update as a transition.']
  ],'R⁺'],
  ['angular','Modern Angular with Signals','4','Intermediate','Web','Create reactive applications with Angular components, routing, and signals.','Angular',[
    ['Standalone components', 'A standalone component declares the components, directives and pipes used by its template in its own imports. This keeps its dependencies close to the view that needs them.'],
    ['Signal state', 'Reading a signal in a template registers a dependency. Changing the signal lets Angular refresh the affected view, and a computed signal can derive a total from other signals.'],
    ['Forms', 'Connect each input to a value of the right type. Validate the value and place a helpful message beside the field that needs attention.'],
    ['Routing', 'A route maps a URL pattern to a component. The router displays it in an outlet and supplies parameters so the view can fetch the right record.']
  ],'A'],
  ['vue','Vue, Pinia and Router','4','Intermediate','Web','Compose reactive views, organize shared state, and connect screens with Vue Router.','Vue',[
    ['Composition API', 'Group the reactive state, computed values and actions for one behavior in setup code. Extract a composable when another component needs the same logic.'],
    ['Component communication', 'A parent passes values through props. A child emits an event describing an action, letting the parent decide how to update the shared data.'],
    ['Pinia stores', 'A Pinia store keeps data used by several components. Derive summaries with getters and group updates in actions so every view follows the same rules.'],
    ['Navigation']
  ],'V'],
  ['svelte','Svelte and SvelteKit','3','Intermediate','Web','Build reactive components and bring them together in a routed SvelteKit application.','Svelte',[
    ['Component state', 'A component can hold local values such as search text. Bind an input to the value so the display and the data stay in sync as the user types.'],
    ['Derived values', 'A derived value depends on other reactive values. Calculating a total from quantity and price keeps it current when either input changes.'],
    ['Page layouts', 'A layout wraps the pages beneath it in the route hierarchy. Put shared navigation there so each page can focus on its own content.'],
    ['Data loading', 'A load function reads route parameters and fetches data for a page. Return the values the page needs and handle missing records before rendering the detail view.']
  ],'S'],
  ['nodejs','Node.js in Practice','4','Intermediate','Web','Develop server-side JavaScript applications with asynchronous I/O and streams.','JavaScript',[
    ['Modules', 'A module groups related code and exports a public interface. Importing a parser into a file reader lets you test the parsing logic independently of the filesystem.'],
    ['Event loop', 'Node runs JavaScript callbacks on the event loop. A long synchronous calculation delays other callbacks, even when their I/O has already completed.'],
    ['Streams', 'A stream processes a file in chunks to limit memory use. Respect backpressure so the reader slows down when the destination falls behind.'],
    ['HTTP services', 'A handler reads the method, path and request data. Return a status and body that let the caller distinguish success, invalid input and a missing record.']
  ],'N'],
  ['postgresql-for-developers','PostgreSQL for Developers','3','Intermediate','Databases','Work with relational data, queries, and the database beneath a web application.','PostgreSQL',[
    ['Schema design', 'Decide what one row represents before adding columns. Primary keys identify rows, foreign keys connect tables and constraints enforce rules across all writers.'],
    ['SQL queries', 'Start with the rows a report must include. Choose joins that preserve them, filter at the appropriate stage and group records when each result summarizes several rows.'],
    ['Transactions'],
    ['Query planning', 'A query plan describes how the database expects to read and combine rows. Inspect scans, joins and row estimates before deciding whether an index would help.']
  ],'SQL'],
  ['angular-advanced','Advanced Angular with Signals','3','Advanced','Web','Explore advanced reactive patterns and performance techniques for Angular.','Angular',[
    ['Signal composition', 'A computed signal tracks the signals it reads during evaluation. When a condition changes, the active branch may read a different set of dependencies.'],
    ['State ownership', 'Keep the writable signal where changes can be validated consistently. Give consumers a read-only view and explicit operations for the changes they can request.'],
    ['Change detection', 'Angular checks template bindings to find view updates. Assigning a new array to a signal lets consumers see a list change that an in-place mutation could hide.'],
    ['Performance profiling', 'Record a slow interaction and identify which components spend time checking or rendering. Repeat that interaction after each change to measure its effect.']
  ],'A⁺'],
  ['solidjs','SolidJS','4','Intermediate','Web','Create interactive interfaces with fine-grained reactivity and composable primitives.','Solid',[
    ['Signals', 'A signal pairs a getter and a setter. Read the getter inside a reactive calculation or JSX expression so Solid can update that consumer when the value changes.'],
    ['Derived state', 'A memo calculates a value from reactive inputs and reuses it until a dependency changes. Read the inputs inside the memo to keep the result current.'],
    ['Control flow', 'Place the condition for an empty state inside a reactive expression. The view can then switch to the list as soon as its first item arrives.'],
    ['Async resources', 'A resource connects a reactive input to an asynchronous fetcher. Use its loading and error states to explain what is happening while the data is unavailable.']
  ],'S·'],
  ['lit','Lit and Web Components','5','Intermediate','Web','Create reusable custom elements with browser standards and Lit.','Components',[
    ['Custom elements', 'Register a class under a hyphenated tag name to create a reusable element. Its lifecycle callbacks run as instances connect to and disconnect from the document.'],
    ['Shadow DOM', 'A shadow root gives a component a separate tree for internal markup and styles. Expose CSS custom properties for styling choices the surrounding page should control.'],
    ['Reactive properties', 'A reactive property schedules a Lit update when its value changes. Assign a new object when editing structured data so the change can be detected by reference.'],
    ['Events', 'A custom event lets a component report an action to its parent. Put the relevant data in the event detail and decide whether the event should cross a shadow boundary.']
  ],'Li'],
  ['web-frameworks-seminar','Angular, React, Vue or Svelte?','½','Beginner','Web','Compare four approaches to component design and choose one for a project.','Frameworks',[
    ['Templates and JSX', 'Templates and JSX describe how the UI depends on data. Compare how each expresses the same list, conditional branch and event handler.'],
    ['State models', 'Follow one interaction from an event to the updated screen. Identify who owns the value, how the change is reported and which parts of the view recalculate.'],
    ['Routing choices', 'Compare how routers map URLs to screens, share layouts and expose parameters. Test direct visits and browser history as well as links inside the app.'],
    ['Project trade-offs', 'Evaluate each framework against the same feature and constraints. Record accessibility, performance and team familiarity, then explain which constraints drove the choice.']
  ],'{}']
].map(([slug,title,days,level,ecosystem,description,tag,topics,symbol], index) => ({
  slug,title,days,level,ecosystem,description,tag,topics:topics.map(([title]) => title),
  topicNotes:Object.fromEntries(topics),symbol,index
}));
