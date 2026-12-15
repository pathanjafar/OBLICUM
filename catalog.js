const courses = [
  ['modern-web-development','Modern Web Development','5','Intermediate','Web','Learn the foundations of the modern web, from semantic HTML to progressive web apps.','HTML & CSS','Accessible page structure|Responsive layouts|Asynchronous JavaScript|Offline application patterns','〈/〉'],
  ['typescript','TypeScript in Practice','3','Intermediate','Web','Model your data and write reliable JavaScript applications with TypeScript.','Type systems','Types and inference|Unions and narrowing|Generics|Typed application boundaries','TS'],
  ['react','React (including Next.js)','5','Intermediate','Web','Build component-based interfaces and full-stack applications with React and Next.js.','UI development','Component composition|State and effects|Next.js routing|Server and client rendering','⚛'],
  ['react-advanced','React Advanced','3','Advanced','Web','Design reusable components and diagnose rendering bottlenecks in complex React applications.','React','State architecture|Reusable hooks|Profiling renders|Concurrency','R⁺'],
  ['angular','Modern Angular with Signals','4','Intermediate','Web','Create reactive applications with Angular components, routing, and signals.','Angular','Standalone components|Signal state|Forms|Routing','A'],
  ['vue','Vue, Pinia and Router','4','Intermediate','Web','Compose reactive views, organize shared state, and connect screens with Vue Router.','Vue','Composition API|Component communication|Pinia stores|Navigation','V'],
  ['svelte','Svelte and SvelteKit','3','Intermediate','Web','Build reactive components and bring them together in a routed SvelteKit application.','Svelte','Component state|Derived values|Page layouts|Data loading','S'],
  ['nodejs','Node.js in Practice','4','Intermediate','Web','Develop server-side JavaScript applications with asynchronous I/O and streams.','JavaScript','Modules|Event loop|Streams|HTTP services','N'],
  ['postgresql-for-developers','PostgreSQL for Developers','3','Intermediate','Databases','Work with relational data, queries, and the database beneath a web application.','PostgreSQL','Schema design|SQL queries|Transactions|Query planning','SQL'],
  ['angular-advanced','Advanced Angular with Signals','3','Advanced','Web','Explore advanced reactive patterns and performance techniques for Angular.','Angular','Signal composition|State ownership|Change detection|Performance profiling','A⁺'],
  ['solidjs','SolidJS','4','Intermediate','Web','Create interactive interfaces with fine-grained reactivity and composable primitives.','Solid','Signals|Derived state|Control flow|Async resources','S·'],
  ['lit','Lit and Web Components','5','Intermediate','Web','Create reusable custom elements with browser standards and Lit.','Components','Custom elements|Shadow DOM|Reactive properties|Events','Li'],
  ['web-frameworks-seminar','Angular, React, Vue or Svelte?','½','Beginner','Web','Compare four approaches to component design and choose one for a project.','Frameworks','Templates and JSX|State models|Routing choices|Project trade-offs','{}']
].map(([slug,title,days,level,ecosystem,description,tag,topics,symbol], index) => ({
  slug,title,days,level,ecosystem,description,tag,topics:topics.split('|'),symbol,index
}));
