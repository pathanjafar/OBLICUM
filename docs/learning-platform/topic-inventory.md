# Topic inventory · baseline bea8436

The baseline contains 33 courses, 30 sections, 124 modules, 330 lessons, 478 exercises, 13 overview groups and 50 additional catalog concepts. See [current records](topic-inventory.json) and the [new exercise index](implementation-progress.md) for the expanded tree.

Course slug plus node ID identifies each record. Lesson IDs start at zero. Add one for the public lesson number. Exercises are nested below their lesson and keep their study ID. Status is PARTIAL for full interview and production coverage unless separately flagged in the comparison. Containers group the records.

## Paths

- How the web works → roadmap-foundations
- Build pages → online-html, roadmap-html, roadmap-css, modern-css, online-accessibility
- Program the browser → roadmap-javascript, practical-javascript, browser-apis, modern-web-development
- Add types → online-typescript, roadmap-typescript, typescript
- Choose one framework → web-frameworks-seminar, online-react, roadmap-react, react, react-advanced, angular, angular-advanced, vue, svelte, solidjs, lit
- Servers and data → roadmap-node, nodejs, online-postgresql, roadmap-databases, postgresql-for-developers, roadmap-python, roadmap-java
- Design and ship → roadmap-engineering, roadmap-system-design
- Build for the web → modern-web-development#lesson-0 → modern-web-development#lesson-1 → roadmap-javascript#lesson-5 → roadmap-javascript#lesson-8 → roadmap-react#lesson-0 → react#lesson-0 → roadmap-react#lesson-4
- Python and algorithms → roadmap-python#lesson-0 → roadmap-python#lesson-6 → roadmap-python#lesson-1 → roadmap-python#lesson-22 → roadmap-python#lesson-23 → roadmap-python#lesson-25 → roadmap-python#lesson-26 → roadmap-python#lesson-30 → roadmap-python#lesson-34 → roadmap-python#lesson-38
- Connect a full-stack app → roadmap-foundations#lesson-0 → roadmap-html#lesson-3 → roadmap-node#lesson-5 → roadmap-node#lesson-8 → roadmap-databases#lesson-1 → roadmap-databases#lesson-6 → roadmap-node#lesson-13
- Lead Tracker → Build the lead list → Filter and summarize leads → Move the dashboard to React → Persist leads behind an API → Import a batch with Python → Package and release the service → Prove recovery and hand off

## Modern Web Development · modern-web-development

Web

- Course · Modern Web Development (`course`)
  - Module · Forms, grids and loading data (`module-1`)
    - Lesson · Give a form field a name (`lesson-0`) — Predict → Observe → Connect → Practice → Review
      - Exercise · Give a form field a name · Explain the result (`exercise-case-give-a-form-field-a-name`)
    - Lesson · Let a course grid wrap (`lesson-1`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Let a course grid wrap · Explain the result (`exercise-case-let-a-course-grid-wrap`)
    - Lesson · Load course data in order (`lesson-2`) — Predict → Observe → Diagnose → Fix → Practice → Review
      - Exercise · Load course data in order · Explain the result (`exercise-case-load-course-data-in-order`)
  - Module · Offline, submitting and search (`module-2`)
    - Lesson · Read an offline copy (`lesson-3`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Read an offline copy · Explain the result (`exercise-case-read-an-offline-copy`)
    - Lesson · Listen to a form without reloading the page (`lesson-4`) — Predict → Investigate → Practice → Review
      - Exercise · Listen to a form without reloading the page · Explain the result (`exercise-case-listen-to-a-form-without-reloading-the-page`)
    - Lesson · Make search match every word (`lesson-5`) — Predict → Investigate → Practice → Review
      - Exercise · Make search match every word · Explain the result (`exercise-case-make-search-match-every-word`)
  - Module · Accessibility and debugging (`module-3`)
    - Lesson · Make result changes accessible (`lesson-6`) — Predict → Investigate → Practice → Review
      - Exercise · Make result changes accessible · Explain the result (`exercise-case-make-result-changes-accessible`)
    - Lesson · Diagnose a CSS cascade bug (`lesson-7`) — Predict → Investigate → Practice → Review
      - Exercise · Diagnose a CSS cascade bug · Explain the result (`exercise-case-diagnose-a-css-cascade-bug`)
    - Lesson · Measure rendering work (`lesson-8`) — Predict → Investigate → Practice → Review
      - Exercise · Measure rendering work · Explain the result (`exercise-case-measure-rendering-work`)
  - Module · Saved settings, video and the finished app (`module-4`)
    - Lesson · Store a reading preference (`lesson-9`) — Predict → Investigate → Practice → Review
      - Exercise · Store a reading preference · Explain the result (`exercise-case-store-a-reading-preference`)
    - Lesson · Give a video a caption track (`lesson-10`) — Predict → Investigate → Practice → Review
      - Exercise · Give a video a caption track · Explain the result (`exercise-case-give-a-video-a-caption-track`)
    - Lesson · Ship a tested course finder (`lesson-11`) — Predict → Observe → Change → Compare → Practice → Review
      - Exercise · Ship a tested course finder · Explain the result (`exercise-case-ship-a-tested-course-finder`)
  - Overview · Course topics (`concepts`)
    - Topic · Accessible page structure (`topic-0`)
    - Topic · Responsive layouts (`topic-1`)
    - Topic · Asynchronous JavaScript (`topic-2`)
    - Topic · Offline application patterns (`topic-3`)

## TypeScript in Practice · typescript

Web

- Course · TypeScript in Practice (`course`)
  - Module · Safe results and lookups (`module-1`)
    - Lesson · Narrow a result before using it (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Narrow a result before using it · Explain the result (`exercise-case-narrow-a-result-before-using-it`)
      - Exercise · Reading a union safely (`exercise-theory-unions`)
    - Lesson · Preserve types through a lookup (`lesson-1`) — Predict → Investigate → Practice → Review
      - Exercise · Preserve types through a lookup · Explain the result (`exercise-case-preserve-types-through-a-lookup`)
      - Exercise · Keep a key tied to its value (`exercise-theory-keys`)
  - Module · Data from outside (`module-2`)
    - Lesson · Validate data at a boundary (`lesson-2`) — Predict → Investigate → Practice → Review
      - Exercise · Validate data at a boundary · Explain the result (`exercise-case-validate-data-at-a-boundary`)
      - Exercise · When a type guard promises too much (`exercise-theory-guards`)
  - Overview · Course topics (`concepts`)
    - Topic · Types and inference (`topic-0`)
    - Topic · Unions and narrowing (`topic-1`)
    - Topic · Generics (`topic-2`)
    - Topic · Typed application boundaries (`topic-3`)

## React (including Next.js) · react

Web

- Course · React (including Next.js) (`course`)
  - Module · State and derived lists (`module-1`)
    - Lesson · Give a component memory (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Give a component memory · Explain the result (`exercise-case-give-a-component-memory`)
      - Exercise · What an event handler remembers (`exercise-theory-snapshot`)
    - Lesson · Derive a filtered list during render (`lesson-1`) — Predict → Investigate → Practice → Review
      - Exercise · Derive a filtered list during render · Explain the result (`exercise-case-derive-a-filtered-list-during-render`)
      - Exercise · Protect the source array (`exercise-theory-pure`)
  - Module · Next.js boundaries (`module-2`)
    - Lesson · Split a Next.js page at its interactive boundary (`lesson-2`) — Predict → Investigate → Practice → Review
      - Exercise · Split a Next.js page at its interactive boundary · Explain the result (`exercise-case-split-a-next-js-page-at-its-interactive-boundary`)
      - Exercise · Design data for a client component (`exercise-theory-boundary`)
  - Overview · Course topics (`concepts`)
    - Topic · Component composition (`topic-0`)
    - Topic · State and effects (`topic-1`)
    - Topic · Next.js routing (`topic-2`)
    - Topic · Server and client rendering (`topic-3`)

## React Advanced · react-advanced

Web

- Course · React Advanced (`course`)
  - Module · Identity and updates (`module-1`)
    - Lesson · Preserve identity when sorting a list (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Preserve identity when sorting a list · Explain the result (`exercise-case-preserve-identity-when-sorting-a-list`)
      - Exercise · Reset just one part of a screen (`exercise-theory-reset`)
    - Lesson · Compose queued state changes (`lesson-1`) — Predict → Investigate → Practice → Review
      - Exercise · Compose queued state changes · Explain the result (`exercise-case-compose-queued-state-changes`)
      - Exercise · Mix replacement and updater actions (`exercise-theory-queue`)
  - Module · Rendering cost (`module-2`)
    - Lesson · Profile a list before memoizing it (`lesson-2`) — Predict → Investigate → Practice → Review
      - Exercise · Profile a list before memoizing it · Explain the result (`exercise-case-profile-a-list-before-memoizing-it`)
      - Exercise · Measure the cost of prop identity (`exercise-theory-memo`)
  - Overview · Course topics (`concepts`)
    - Topic · State architecture (`topic-0`)
    - Topic · Reusable hooks (`topic-1`)
    - Topic · Profiling renders (`topic-2`)
    - Topic · Concurrency (`topic-3`)

## Modern Angular with Signals · angular

Web

- Course · Modern Angular with Signals (`course`)
  - Module · Signals and inputs (`module-1`)
    - Lesson · Calculate a value from a signal (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Calculate a value from a signal · Explain the result (`exercise-case-calculate-a-value-from-a-signal`)
      - Exercise · Separate stored and calculated values (`exercise-theory-computed`)
    - Lesson · Bind a number input to a booking (`lesson-1`) — Predict → Investigate → Practice → Review
      - Exercise · Bind a number input to a booking · Explain the result (`exercise-case-bind-a-number-input-to-a-booking`)
      - Exercise · Treat an empty number field explicitly (`exercise-theory-empty`)
  - Module · Results and empty states (`module-2`)
    - Lesson · Render results and an empty state (`lesson-2`) — Predict → Investigate → Practice → Review
      - Exercise · Render results and an empty state · Explain the result (`exercise-case-render-results-and-an-empty-state`)
      - Exercise · Track rows through a refresh (`exercise-theory-tracking`)
  - Overview · Course topics (`concepts`)
    - Topic · Standalone components (`topic-0`)
    - Topic · Signal state (`topic-1`)
    - Topic · Forms (`topic-2`)
    - Topic · Routing (`topic-3`)

## Vue, Pinia and Router · vue

Web

- Course · Vue, Pinia and Router (`course`)
  - Module · Shared state and forms (`module-1`)
    - Lesson · Keep shared state in a Pinia store (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Keep shared state in a Pinia store · Explain the result (`exercise-case-keep-shared-state-in-a-pinia-store`)
      - Exercise · Keep a store property reactive (`exercise-theory-refs`)
    - Lesson · Edit a filter with v-model (`lesson-1`) — Predict → Investigate → Practice → Review
      - Exercise · Edit a filter with v-model · Explain the result (`exercise-case-edit-a-filter-with-v-model`)
      - Exercise · Make two-way binding explicit (`exercise-theory-model`)
  - Module · Navigation (`module-2`)
    - Lesson · Handle navigation between detail records (`lesson-2`) — Predict → Investigate → Practice → Review
      - Exercise · Handle navigation between detail records · Explain the result (`exercise-case-handle-navigation-between-detail-records`)
      - Exercise · Avoid stale route data (`exercise-theory-stale`)
  - Overview · Course topics (`concepts`)
    - Topic · Composition API (`topic-0`)
    - Topic · Component communication (`topic-1`)
    - Topic · Pinia stores (`topic-2`)

## Svelte and SvelteKit · svelte

Web

- Course · Svelte and SvelteKit (`course`)
  - Module · Reactive values and inputs (`module-1`)
    - Lesson · Derive a live total in Svelte (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Derive a live total in Svelte · Explain the result (`exercise-case-derive-a-live-total-in-svelte`)
      - Exercise · Choose the source of truth (`exercise-theory-derived`)
    - Lesson · Bind a numeric input (`lesson-1`) — Predict → Investigate → Practice → Review
      - Exercise · Bind a numeric input · Explain the result (`exercise-case-bind-a-numeric-input`)
      - Exercise · Distinguish editing from committing (`exercise-theory-draft`)
  - Module · SvelteKit data (`module-2`)
    - Lesson · Load a record from a SvelteKit route (`lesson-2`) — Predict → Investigate → Practice → Review
      - Exercise · Load a record from a SvelteKit route · Explain the result (`exercise-case-load-a-record-from-a-sveltekit-route`)
      - Exercise · Connect a route to the data it reads (`exercise-theory-route`)
  - Overview · Course topics (`concepts`)
    - Topic · Component state (`topic-0`)
    - Topic · Derived values (`topic-1`)
    - Topic · Page layouts (`topic-2`)
    - Topic · Data loading (`topic-3`)

## Node.js in Practice · nodejs

Web

- Course · Node.js in Practice (`course`)
  - Module · Files and streams (`module-1`)
    - Lesson · Wait for a file before parsing it (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Wait for a file before parsing it · Explain the result (`exercise-case-wait-for-a-file-before-parsing-it`)
      - Exercise · Separate reading from parsing (`exercise-theory-parse`)
    - Lesson · Process records one line at a time (`lesson-1`) — Predict → Investigate → Practice → Review
      - Exercise · Process records one line at a time · Explain the result (`exercise-case-process-records-one-line-at-a-time`)
      - Exercise · Respect a slow consumer (`exercise-theory-pressure`)
  - Module · HTTP answers (`module-2`)
    - Lesson · Return distinct HTTP results (`lesson-2`) — Predict → Investigate → Practice → Review
      - Exercise · Return distinct HTTP results · Explain the result (`exercise-case-return-distinct-http-results`)
      - Exercise · Finish an HTTP request once (`exercise-theory-response`)
  - Overview · Course topics (`concepts`)
    - Topic · Modules (`topic-0`)
    - Topic · Event loop (`topic-1`)
    - Topic · Streams (`topic-2`)
    - Topic · HTTP services (`topic-3`)

## PostgreSQL for Developers · postgresql-for-developers

Databases

- Course · PostgreSQL for Developers (`course`)
  - Module · Reports and constraints (`module-1`)
    - Lesson · Keep empty groups in a report (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Keep empty groups in a report · Explain the result (`exercise-case-keep-empty-groups-in-a-report`)
      - Exercise · Count matches after an outer join (`exercise-theory-counts`)
    - Lesson · Prevent duplicate enrollments (`lesson-1`) — Predict → Investigate → Practice → Review
      - Exercise · Prevent duplicate enrollments · Explain the result (`exercise-case-prevent-duplicate-enrollments`)
      - Exercise · Define uniqueness at the right scale (`exercise-theory-unique`)
  - Module · Transactions (`module-2`)
    - Lesson · Roll back a seat transfer (`lesson-2`) — Predict → Investigate → Practice → Review
      - Exercise · Roll back a seat transfer · Explain the result (`exercise-case-roll-back-a-seat-transfer`)
      - Exercise · Make a conditional update atomic (`exercise-theory-atomic`)
  - Overview · Course topics (`concepts`)
    - Topic · Schema design (`topic-0`)
    - Topic · SQL queries (`topic-1`)
    - Topic · Query planning (`topic-3`)

## Advanced Angular with Signals · angular-advanced

Web

- Course · Advanced Angular with Signals (`course`)
  - Module · Tracing signals (`module-1`)
    - Lesson · Trace a conditional signal dependency (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Trace a conditional signal dependency · Explain the result (`exercise-case-trace-a-conditional-signal-dependency`)
      - Exercise · Read dependencies along the active branch (`exercise-theory-branch`)
    - Lesson · Diagnose a stale array update (`lesson-1`) — Predict → Investigate → Practice → Review
      - Exercise · Diagnose a stale array update · Explain the result (`exercise-case-diagnose-a-stale-array-update`)
      - Exercise · Use immutable updates at the changed level (`exercise-theory-copy`)
  - Module · Who may change state (`module-2`)
    - Lesson · Choose who can write shared state (`lesson-2`) — Predict → Investigate → Practice → Review
      - Exercise · Choose who can write shared state · Explain the result (`exercise-case-choose-who-can-write-shared-state`)
      - Exercise · Separate permission to read from permission to update (`exercise-theory-ownership`)
  - Overview · Course topics (`concepts`)
    - Topic · Signal composition (`topic-0`)
    - Topic · State ownership (`topic-1`)
    - Topic · Change detection (`topic-2`)
    - Topic · Performance profiling (`topic-3`)

## SolidJS · solidjs

Web

- Course · SolidJS (`course`)
  - Module · Reading signals (`module-1`)
    - Lesson · Read a signal inside a memo (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Read a signal inside a memo · Explain the result (`exercise-case-read-a-signal-inside-a-memo`)
      - Exercise · Tell a getter from its current value (`exercise-theory-accessor`)
    - Lesson · Keep a conditional empty state reactive (`lesson-1`) — Predict → Investigate → Practice → Review
      - Exercise · Keep a conditional empty state reactive · Explain the result (`exercise-case-keep-a-conditional-empty-state-reactive`)
      - Exercise · Model loading and empty results separately (`exercise-theory-empty`)
  - Module · Lost updates (`module-2`)
    - Lesson · Find a lost reactive read (`lesson-2`) — Predict → Investigate → Practice → Review
      - Exercise · Find a lost reactive read · Explain the result (`exercise-case-find-a-lost-reactive-read`)
      - Exercise · Control which reads trigger an effect (`exercise-theory-tracking`)
  - Overview · Course topics (`concepts`)
    - Topic · Signals (`topic-0`)
    - Topic · Derived state (`topic-1`)
    - Topic · Control flow (`topic-2`)
    - Topic · Async resources (`topic-3`)

## Lit and Web Components · lit

Web

- Course · Lit and Web Components (`course`)
  - Module · Elements and events (`module-1`)
    - Lesson · Make a custom element update (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Make a custom element update · Explain the result (`exercise-case-make-a-custom-element-update`)
      - Exercise · Connect properties to attributes (`exercise-theory-properties`)
    - Lesson · Observe a custom element’s event (`lesson-1`) — Predict → Investigate → Practice → Review
      - Exercise · Observe a custom element’s event · Explain the result (`exercise-case-observe-a-custom-element-s-event`)
      - Exercise · Send a small event payload (`exercise-theory-events`)
  - Module · Styling from outside (`module-2`)
    - Lesson · Expose a styling contract (`lesson-2`) — Predict → Investigate → Practice → Review
      - Exercise · Expose a styling contract · Explain the result (`exercise-case-expose-a-styling-contract`)
      - Exercise · Read the DOM after an update (`exercise-theory-updates`)
  - Overview · Course topics (`concepts`)
    - Topic · Custom elements (`topic-0`)
    - Topic · Shadow DOM (`topic-1`)
    - Topic · Reactive properties (`topic-2`)
    - Topic · Events (`topic-3`)

## Angular, React, Vue or Svelte? · web-frameworks-seminar

Web

- Course · Angular, React, Vue or Svelte? (`course`)
  - Module · The same feature four ways (`module-1`)
    - Lesson · Compare how two buttons update (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Compare how two buttons update · Explain the result (`exercise-case-compare-how-two-buttons-update`)
      - Exercise · Compare observable behavior first (`exercise-theory-state`)
    - Lesson · Compare form binding across frameworks (`lesson-1`) — Predict → Investigate → Practice → Review
      - Exercise · Compare form binding across frameworks · Explain the result (`exercise-case-compare-form-binding-across-frameworks`)
      - Exercise · Map the direction of form data (`exercise-theory-binding`)
  - Module · Your decision (`module-2`)
    - Lesson · Run a framework decision exercise (`lesson-2`) — Predict → Investigate → Practice → Review
      - Exercise · Run a framework decision exercise · Explain the result (`exercise-case-run-a-framework-decision-exercise`)
      - Exercise · Evaluate trade-offs with a small trial (`exercise-theory-decision`)
  - Overview · Course topics (`concepts`)
    - Topic · Templates and JSX (`topic-0`)
    - Topic · State models (`topic-1`)
    - Topic · Routing choices (`topic-2`)
    - Topic · Project trade-offs (`topic-3`)

## Modern CSS · modern-css

Web

- Course · Modern CSS (`course`)
  - Module · Layout and cascade control (`module-1`)
    - Lesson · Respond to the width of a component (`lesson-0`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Respond to the width of a component · Explain the result (`exercise-case-respond-to-the-width-of-a-component`)
      - Exercise · Select the right measurement (`exercise-theory-container`)
    - Lesson · Choose which cascade layer wins (`lesson-1`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Choose which cascade layer wins · Explain the result (`exercise-case-choose-which-cascade-layer-wins`)
      - Exercise · Separate layer order from selector weight (`exercise-theory-layers`)
  - Module · Design tokens (`module-2`)
    - Lesson · Scope a design token to one card (`lesson-2`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Scope a design token to one card · Explain the result (`exercise-case-scope-a-design-token-to-one-card`)
      - Exercise · Understand where a custom property resolves (`exercise-theory-tokens`)

## Practical JavaScript · practical-javascript

Web

- Course · Practical JavaScript (`course`)
  - Module · Values and collections (`module-1`)
    - Lesson · Keep zero when choosing a default (`lesson-0`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Keep zero when choosing a default · Explain the result (`exercise-case-keep-zero-when-choosing-a-default`)
      - Exercise · Decide what counts as missing (`exercise-theory-defaults`)
    - Lesson · Count topics once with a Set (`lesson-1`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Count topics once with a Set · Explain the result (`exercise-case-count-topics-once-with-a-set`)
      - Exercise · Define what a duplicate means (`exercise-theory-identity`)
  - Module · Several promises at once (`module-2`)
    - Lesson · Keep input order with Promise.all (`lesson-2`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Keep input order with Promise.all · Explain the result (`exercise-case-keep-input-order-with-promise-all`)
      - Exercise · Choose a failure policy for concurrent work (`exercise-theory-aggregate`)

## Browser APIs · browser-apis

Web

- Course · Browser APIs (`course`)
  - Module · The URL and cancellation (`module-1`)
    - Lesson · Read repeated URL filters (`lesson-0`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Read repeated URL filters · Explain the result (`exercise-case-read-repeated-url-filters`)
      - Exercise · Preserve repeated query parameters (`exercise-theory-parameters`)
    - Lesson · Stop listening with an AbortSignal (`lesson-1`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Stop listening with an AbortSignal · Explain the result (`exercise-case-stop-listening-with-an-abortsignal`)
      - Exercise · Group listeners by lifetime (`exercise-theory-lifetime`)
  - Module · Events between elements (`module-2`)
    - Lesson · Let a custom event reach its parent (`lesson-2`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Let a custom event reach its parent · Explain the result (`exercise-case-let-a-custom-event-reach-its-parent`)
      - Exercise · Handle events from dynamic children (`exercise-theory-delegation`)

## HTML Foundations · online-html

Web

- Course · HTML Foundations (`course`)
  - Module · Forms that work (`module-1`)
    - Lesson · Connect a label to its field (`lesson-0`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Connect a label to its field · Explain the result (`exercise-case-connect-a-label-to-its-field`)
      - Exercise · Connect form labels and submitted values (`exercise-theory-names`)
    - Lesson · Choose a button type inside a form (`lesson-1`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Choose a button type inside a form · Explain the result (`exercise-case-choose-a-button-type-inside-a-form`)
      - Exercise · Give submit buttons distinct meanings (`exercise-theory-submit`)
  - Module · Page structure (`module-2`)
    - Lesson · Mark up page landmarks (`lesson-2`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Mark up page landmarks · Explain the result (`exercise-case-mark-up-page-landmarks`)
      - Exercise · Distinguish repeated navigation regions (`exercise-theory-regions`)

## Accessibility · online-accessibility

Web

- Course · Accessibility (`course`)
  - Module · Names and contrast (`module-1`)
    - Lesson · Give an icon button an accessible name (`lesson-0`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Give an icon button an accessible name · Explain the result (`exercise-case-give-an-icon-button-an-accessible-name`)
      - Exercise · Communicate a toggle’s state (`exercise-theory-toggle`)
    - Lesson · Check text contrast against its background (`lesson-1`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Check text contrast against its background · Explain the result (`exercise-case-check-text-contrast-against-its-background`)
      - Exercise · Evaluate the color pair users actually see (`exercise-theory-contrast`)
  - Module · Keyboard focus (`module-2`)
    - Lesson · Keep keyboard focus visible (`lesson-2`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Keep keyboard focus visible · Explain the result (`exercise-case-keep-keyboard-focus-visible`)
      - Exercise · Return focus after closing a dialog (`exercise-theory-dialog`)

## React Essentials · online-react

Web

- Course · React Essentials (`course`)
  - Module · Components and state (`module-1`)
    - Lesson · Render a component from data (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Render a component from data · Explain the result (`exercise-case-render-a-component-from-data`)
      - Exercise · Separate a component from its instances (`exercise-theory-props`)
    - Lesson · Update the screen with state (`lesson-1`) — Predict → Trace → Practice → Review
      - Exercise · Update the screen with state · Explain the result (`exercise-case-update-the-screen-with-state`)
      - Exercise · Coordinate siblings through a parent (`exercise-theory-lift`)
  - Module · Lists that keep their place (`module-2`)
    - Lesson · Render a list with stable keys (`lesson-2`) — Predict → Trace → Practice → Review
      - Exercise · Render a list with stable keys · Explain the result (`exercise-case-render-a-list-with-stable-keys`)
      - Exercise · Preserve identity across filtered lists (`exercise-theory-keys`)

## TypeScript Essentials · online-typescript

Web

- Course · TypeScript Essentials (`course`)
  - Module · Precise types (`module-1`)
    - Lesson · Narrow a value before using it (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Narrow a value before using it · Explain the result (`exercise-case-narrow-a-value-before-using-it`)
      - Exercise · Inspect unknown values safely (`exercise-theory-unknown`)
    - Lesson · Model optional and literal fields (`lesson-1`) — Predict → Trace → Practice → Review
      - Exercise · Model optional and literal fields · Explain the result (`exercise-case-model-optional-and-literal-fields`)
      - Exercise · Represent valid combinations of fields (`exercise-theory-variants`)
  - Module · Reusable types (`module-2`)
    - Lesson · Write a generic function (`lesson-2`) — Predict → Trace → Practice → Review
      - Exercise · Write a generic function · Explain the result (`exercise-case-write-a-generic-function`)
      - Exercise · Express a nonempty sequence (`exercise-theory-nonempty`)

## PostgreSQL Essentials · online-postgresql

Databases

- Course · PostgreSQL Essentials (`course`)
  - Module · Choose and combine rows (`module-1`)
    - Lesson · Filter rows with WHERE (`lesson-0`) — Predict → Trace → Practice → Review
      - Exercise · Filter rows with WHERE · Explain the result (`exercise-case-filter-rows-with-where`)
      - Exercise · Understand why a row disappears (`exercise-theory-nulls`)
    - Lesson · Combine tables with a JOIN (`lesson-1`) — Predict → Trace → Practice → Review
      - Exercise · Combine tables with a JOIN · Explain the result (`exercise-case-combine-tables-with-a-join`)
      - Exercise · Predict the size of a join (`exercise-theory-join-size`)
  - Module · Summaries (`module-2`)
    - Lesson · Summarise rows with GROUP BY (`lesson-2`) — Predict → Trace → Practice → Review
      - Exercise · Summarise rows with GROUP BY · Explain the result (`exercise-case-summarise-rows-with-group-by`)
      - Exercise · Filter rows and groups at different stages (`exercise-theory-having`)

## Foundations · roadmap-foundations

Full-stack roadmap

- Course · Foundations (`course`)
  - Section · Beginner (`section-beginner`)
    - Module · Beginner · Part 1 (`module-1`)
      - Lesson · How the web works (`lesson-0`) — Predict → Observe → Compare → Practice → Review
        - Exercise · How the web works · Explain the result (`exercise-case-how-the-web-works`)
      - Lesson · The terminal (`lesson-1`) — Predict → Observe → Compare → Practice → Review
        - Exercise · The terminal · Explain the result (`exercise-case-the-terminal`)
      - Lesson · Git: saving versions of your code (`lesson-2`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Git: saving versions of your code · Explain the result (`exercise-case-git-saving-versions-of-your-code`)
    - Module · Beginner · Part 2 (`module-2`)
      - Lesson · Branches and pull requests (`lesson-3`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Branches and pull requests · Explain the result (`exercise-case-branches-and-pull-requests`)
      - Lesson · Reading error messages (`lesson-4`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Reading error messages · Explain the result (`exercise-case-reading-error-messages`)
  - Section · Intermediate (`section-intermediate`)
    - Module · Intermediate · Part 1 (`module-3`)
      - Lesson · HTTP methods and status codes (`lesson-5`) — Predict → Observe → Compare → Practice → Review
        - Exercise · HTTP methods and status codes · Explain the result (`exercise-case-http-methods-and-status-codes`)
      - Lesson · Environment variables and secrets (`lesson-6`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Environment variables and secrets · Explain the result (`exercise-case-environment-variables-and-secrets`)
      - Lesson · Debugging with breakpoints (`lesson-7`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Debugging with breakpoints · Explain the result (`exercise-case-debugging-with-breakpoints`)
    - Module · Intermediate · Part 2 (`module-4`)
      - Lesson · Big-O: how code slows down as data grows (`lesson-8`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Big-O: how code slows down as data grows · Explain the result (`exercise-case-big-o-how-code-slows-down-as-data-grows`)
      - Lesson · Core data structures (`lesson-9`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Core data structures · Explain the result (`exercise-case-core-data-structures`)
  - Section · Advanced (`section-advanced`)
    - Module · Advanced · Part 1 (`module-5`)
      - Lesson · Trees and graphs (`lesson-10`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Trees and graphs · Explain the result (`exercise-case-trees-and-graphs`)
      - Lesson · Recursion and binary search (`lesson-11`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Recursion and binary search · Explain the result (`exercise-case-recursion-and-binary-search`)
      - Lesson · Networking: TCP, UDP, TLS and WebSockets (`lesson-12`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Networking: TCP, UDP, TLS and WebSockets · Explain the result (`exercise-case-networking-tcp-udp-tls-and-websockets`)
    - Module · Advanced · Part 2 (`module-6`)
      - Lesson · Linux servers and SSH (`lesson-13`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Linux servers and SSH · Explain the result (`exercise-case-linux-servers-and-ssh`)
      - Lesson · Processes, threads and memory (`lesson-14`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Processes, threads and memory · Explain the result (`exercise-case-processes-threads-and-memory`)

## HTML · roadmap-html

Full-stack roadmap

- Course · HTML (`course`)
  - Module · Beginner (`module-1`)
    - Lesson · Document structure (`lesson-0`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Your first heading (`exercise-first-page`)
      - Exercise · Comments and source code (`exercise-comments`)
      - Exercise · Language attributes (`exercise-attributes`)
      - Exercise · Reserved characters and entities (`exercise-entities`)
    - Lesson · Text, links and images (`lesson-1`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Jump links and IDs (`exercise-fragments`)
      - Exercise · Semantic text (`exercise-emphasis`)
      - Exercise · Alternative text (`exercise-alt`)
      - Exercise · Relative links (`exercise-relative-url`)
    - Lesson · Lists and tables (`lesson-2`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Ordered instructions (`exercise-ordered`)
      - Exercise · Table heading scope (`exercise-table`)
      - Exercise · Description lists (`exercise-definitions`)
    - Lesson · Forms (`lesson-3`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Connect form labels (`exercise-labels`)
      - Exercise · Native form validation (`exercise-validation`)
      - Exercise · Radio groups (`exercise-radio`)
      - Exercise · Group related controls (`exercise-fieldset`)
      - Exercise · Select menus (`exercise-options`)
      - Exercise · Multiline text (`exercise-textarea`)
      - Exercise · Numeric constraints (`exercise-limits`)
  - Module · Intermediate (`module-2`)
    - Lesson · Semantic HTML (`lesson-4`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Main content landmarks (`exercise-landmark`)
      - Exercise · Native disclosure controls (`exercise-details`)
      - Exercise · Progress and measurements (`exercise-progress`)
    - Lesson · Accessibility basics (`lesson-5`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Keyboard accessibility (`exercise-focus`)
    - Lesson · Meta tags and SEO (`lesson-6`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Machine-readable dates (`exercise-dates`)
    - Lesson · Images and media (`lesson-7`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Illustrations and captions (`exercise-captions`)
      - Exercise · Native media controls (`exercise-audio`)
  - Module · Advanced (`module-3`)
    - Lesson · ARIA (`lesson-8`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Announce status updates (`exercise-status`)
    - Lesson · Loading performance (`lesson-9`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Defer an offscreen frame (`exercise-loading`)
    - Lesson · SVG and Canvas (`lesson-10`) — Predict → Observe → Compare → Practice → Review
      - Exercise · SVG coordinates (`exercise-svg`)
    - Lesson · Web Components (`lesson-11`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Inert template content (`exercise-template`)

## CSS · roadmap-css

Full-stack roadmap

- Course · CSS (`course`)
  - Section · Beginner (`section-beginner`)
    - Module · Beginner · Part 1 (`module-1`)
      - Lesson · Adding CSS and selectors (`lesson-0`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Write your first style rule (`exercise-rules`)
        - Exercise · Attribute selectors (`exercise-attributes`)
        - Exercise · Child and descendant selectors (`exercise-combinators`)
        - Exercise · Pseudo-elements (`exercise-pseudo`)
      - Lesson · The box model (`lesson-1`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Border box sizing (`exercise-sizing`)
        - Exercise · Spacing inside a box (`exercise-margin`)
      - Lesson · Units (`lesson-2`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Relative font sizes (`exercise-em`)
        - Exercise · Fluid sizes with clamp (`exercise-clamp`)
        - Exercise · Mix lengths with calc (`exercise-calc`)
    - Module · Beginner · Part 2 (`module-2`)
      - Lesson · Colors and fonts (`lesson-3`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Color and opacity (`exercise-color`)
        - Exercise · Line height (`exercise-type`)
      - Lesson · Display: block, inline and none (`lesson-4`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Hide content and keep its space (`exercise-visibility`)
        - Exercise · Scrolling and overflow (`exercise-overflow`)
  - Section · Intermediate (`section-intermediate`)
    - Module · Intermediate · Part 1 (`module-3`)
      - Lesson · Flexbox (`lesson-5`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Flexbox axes (`exercise-axis`)
        - Exercise · Flexible rows (`exercise-wrap`)
        - Exercise · Flex shrinking (`exercise-shrink`)
      - Lesson · Grid (`lesson-6`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Grid fractions (`exercise-fractions`)
        - Exercise · Grid placement (`exercise-span`)
        - Exercise · Responsive grid tracks (`exercise-auto-fit`)
      - Lesson · Responsive design and media queries (`lesson-7`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Media query boundaries (`exercise-media`)
        - Exercise · Aspect ratios (`exercise-ratio`)
      - Lesson · Positioning (`lesson-8`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Containing blocks (`exercise-position`)
        - Exercise · Overlapping layers (`exercise-stack`)
    - Module · Intermediate · Part 2 (`module-4`)
      - Lesson · Specificity and the cascade (`lesson-9`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Selector specificity (`exercise-specificity`)
        - Exercise · Inheritance (`exercise-inherit`)
      - Lesson · Transitions (`lesson-10`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Focus styles and transitions (`exercise-focus`)
      - Lesson · Tailwind CSS (`lesson-11`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Compose utility classes (`exercise-utilities`)
  - Section · Advanced (`section-advanced`)
    - Module · Advanced · Part 1 (`module-5`)
      - Lesson · Custom properties and themes (`lesson-12`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Custom property fallbacks (`exercise-variables`)
      - Lesson · Keyframe animations (`lesson-13`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Keep the last animation frame (`exercise-animation`)
        - Exercise · Reduced motion preferences (`exercise-motion`)
      - Lesson · CSS architecture (`lesson-14`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Scope component styles (`exercise-scope`)
    - Module · Advanced · Part 2 (`module-6`)
      - Lesson · Container queries and cascade layers (`lesson-15`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Container query units (`exercise-container`)
      - Lesson · Rendering performance (`lesson-16`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Visual movement and layout (`exercise-transform`)

## JavaScript · roadmap-javascript

Full-stack roadmap

- Course · JavaScript (`course`)
  - Section · Beginner (`section-beginner`)
    - Module · Beginner · Part 1 (`module-1`)
      - Lesson · Variables: let and const (`lesson-0`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Your first console message (`exercise-first-output`)
        - Exercise · Reassign a variable (`exercise-bindings`)
      - Lesson · Data types (`lesson-1`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Template literals (`exercise-strings`)
        - Exercise · Big integers (`exercise-bigint`)
        - Exercise · Converting text to numbers (`exercise-numbers`)
        - Exercise · Symbols as unique keys (`exercise-symbols`)
        - Exercise · Dates and time zones (`exercise-dates`)
      - Lesson · Operators and comparison (`lesson-2`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Strict equality and coercion (`exercise-equality`)
        - Exercise · Recognize NaN (`exercise-nan`)
        - Exercise · Rounding and Math (`exercise-rounding`)
    - Module · Beginner · Part 2 (`module-2`)
      - Lesson · Conditions (`lesson-3`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Truthiness and empty arrays (`exercise-truthy`)
        - Exercise · Switch statements and fallthrough (`exercise-switch`)
      - Lesson · Loops (`lesson-4`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Loop over values (`exercise-for-of`)
      - Lesson · Functions (`lesson-5`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Default parameters (`exercise-default-params`)
        - Exercise · Arrow functions returning objects (`exercise-arrow-return`)
        - Exercise · Recursive functions (`exercise-recursion`)
    - Module · Beginner · Part 3 (`module-3`)
      - Lesson · Arrays (`lesson-6`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Sort numbers (`exercise-sorting`)
        - Exercise · Remove duplicates with Set (`exercise-sets`)
      - Lesson · Objects (`lesson-7`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Map keys and identity (`exercise-maps`)
        - Exercise · Object keys and entries (`exercise-entries`)
      - Lesson · The DOM and events (`lesson-8`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Run a listener once (`exercise-events`)
  - Section · Intermediate (`section-intermediate`)
    - Module · Intermediate · Part 1 (`module-4`)
      - Lesson · Scope and closures (`lesson-9`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Hoisting and the temporal dead zone (`exercise-hoisting`)
      - Lesson · this, call and bind (`lesson-10`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Preserve the receiver (`exercise-receiver`)
      - Lesson · Destructuring, spread and rest (`lesson-11`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Shallow and deep copies (`exercise-shallow`)
      - Lesson · Array methods: map, filter, reduce and friends (`lesson-12`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Test a collection (`exercise-some-every`)
        - Exercise · Search an array (`exercise-find`)
    - Module · Intermediate · Part 2 (`module-5`)
      - Lesson · Optional chaining and nullish coalescing (`lesson-13`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Keep valid falsy values (`exercise-defaults`)
      - Lesson · Modules: import and export (`lesson-14`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Named and default exports (`exercise-exports`)
      - Lesson · Classes (`lesson-15`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Private class fields (`exercise-private`)
      - Lesson · Promises (`lesson-16`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Independent promise failures (`exercise-settled`)
    - Module · Intermediate · Part 3 (`module-6`)
      - Lesson · async and await (`lesson-17`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Wait for async map results (`exercise-async-loop`)
      - Lesson · fetch and JSON (`lesson-18`) — Predict → Observe → Compare → Practice → Review
        - Exercise · JSON serialization (`exercise-json`)
        - Exercise · Encode URL parameters (`exercise-urls`)
      - Lesson · Error handling (`lesson-19`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Cleanup on failure (`exercise-finally`)
  - Section · Advanced (`section-advanced`)
    - Module · Advanced · Part 1 (`module-7`)
      - Lesson · The event loop (`lesson-20`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Microtasks and timers (`exercise-microtasks`)
      - Lesson · Prototypes (`lesson-21`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Own and inherited properties (`exercise-ownership`)
      - Lesson · Iterators and generators (`lesson-22`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Pause a generator (`exercise-generator`)
    - Module · Advanced · Part 2 (`module-8`)
      - Lesson · Proxy and Reflect (`lesson-23`) — Predict → Observe → Compare → Practice → Review
        - Exercise · A default for missing properties (`exercise-proxy`)
      - Lesson · Memory and leaks (`lesson-24`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Object metadata with WeakMap (`exercise-weakmap`)
      - Lesson · Design patterns (`lesson-25`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Independent factory state (`exercise-factory`)
    - Module · Advanced · Part 3 (`module-9`)
      - Lesson · Functional programming and immutability (`lesson-26`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Avoid mutating an argument (`exercise-pure`)
      - Lesson · Debounce and throttle (`lesson-27`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Cancel pending work (`exercise-cancel`)
      - Lesson · Regular expressions (`lesson-28`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Match the whole string (`exercise-regex`)

## TypeScript · roadmap-typescript

Full-stack roadmap

- Course · TypeScript (`course`)
  - Section · Beginner (`section-beginner`)
    - Module · Beginner · Part 1 (`module-1`)
      - Lesson · What TypeScript is and why (`lesson-0`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Type inference (`exercise-infer`)
        - Exercise · Assertions versus conversion (`exercise-assertion`)
      - Lesson · Basic types (`lesson-1`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Typed arrays (`exercise-arrays`)
        - Exercise · Named tuples (`exercise-tuples`)
        - Exercise · Handle unknown input (`exercise-unknown`)
        - Exercise · Strict null checks (`exercise-nullable`)
        - Exercise · Void return types (`exercise-void`)
      - Lesson · Interfaces and type aliases (`lesson-2`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Readonly properties (`exercise-readonly`)
        - Exercise · Structural typing (`exercise-structural`)
        - Exercise · Intersection types (`exercise-intersection`)
        - Exercise · Interface inheritance (`exercise-extends`)
    - Module · Beginner · Part 2 (`module-2`)
      - Lesson · Union, literal and optional types (`lesson-3`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Preserve literal values (`exercise-literal`)
        - Exercise · Discriminated unions (`exercise-tags`)
      - Lesson · Enums (`lesson-4`) — Predict → Observe → Compare → Practice → Review
        - Exercise · String enums (`exercise-enum`)
      - Lesson · Typing functions (`lesson-5`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Function overloads (`exercise-overloads`)
        - Exercise · Callback return types (`exercise-callback`)
        - Exercise · Optional parameters (`exercise-optional`)
  - Section · Intermediate (`section-intermediate`)
    - Module · Intermediate · Part 1 (`module-3`)
      - Lesson · Generics (`lesson-6`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Constrain generic keys with keyof (`exercise-keyof`)
        - Exercise · Indexed access types (`exercise-index`)
        - Exercise · Default generic types (`exercise-defaults`)
      - Lesson · Narrowing (`lesson-7`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Type predicates (`exercise-predicate`)
        - Exercise · Exhaustive branches and never (`exercise-never`)
      - Lesson · Utility types (`lesson-8`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Partial updates (`exercise-partial`)
        - Exercise · Dictionaries with Record (`exercise-record`)
        - Exercise · Select fields with Pick and Omit (`exercise-pick`)
        - Exercise · Unwrap promised values (`exercise-awaited`)
    - Module · Intermediate · Part 2 (`module-4`)
      - Lesson · Decorators (`lesson-9`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Class initialization (`exercise-classes`)
      - Lesson · tsconfig and strict mode (`lesson-10`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Validate shapes with satisfies (`exercise-satisfies`)
  - Module · Advanced (`module-5`)
    - Lesson · Mapped and conditional types (`lesson-11`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Mapped types (`exercise-mapped`)
      - Exercise · Extract an element type with infer (`exercise-infer-type`)
    - Lesson · Template literal types (`lesson-12`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Template literal keys (`exercise-template`)
    - Lesson · Declaration files (`lesson-13`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Ambient declarations (`exercise-declare`)
    - Lesson · Runtime validation with zod (`lesson-14`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Validate external data (`exercise-guard`)

## React.js · roadmap-react

Full-stack roadmap

- Course · React.js (`course`)
  - Section · Beginner (`section-beginner`)
    - Module · Beginner · Part 1 (`module-1`)
      - Lesson · Components and JSX (`lesson-0`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Components and JSX · Explain the result (`exercise-case-components-and-jsx`)
      - Lesson · Props (`lesson-1`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Props · Explain the result (`exercise-case-props`)
      - Lesson · State with useState (`lesson-2`) — Predict → Observe → Compare → Practice → Review
        - Exercise · State with useState · Explain the result (`exercise-case-state-with-usestate`)
      - Lesson · Handling events (`lesson-3`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Handling events · Explain the result (`exercise-case-handling-events`)
    - Module · Beginner · Part 2 (`module-2`)
      - Lesson · Lists and keys (`lesson-4`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Lists and keys · Explain the result (`exercise-case-lists-and-keys`)
      - Lesson · Conditional rendering (`lesson-5`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Conditional rendering · Explain the result (`exercise-case-conditional-rendering`)
      - Lesson · Controlled forms (`lesson-6`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Controlled forms · Explain the result (`exercise-case-controlled-forms`)
  - Section · Intermediate (`section-intermediate`)
    - Module · Intermediate · Part 1 (`module-3`)
      - Lesson · useEffect (`lesson-7`) — Predict → Observe → Compare → Practice → Review
        - Exercise · useEffect · Explain the result (`exercise-case-useeffect`)
      - Lesson · Custom hooks (`lesson-8`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Custom hooks · Explain the result (`exercise-case-custom-hooks`)
      - Lesson · Context (`lesson-9`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Context · Explain the result (`exercise-case-context`)
      - Lesson · Routing with react-router (`lesson-10`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Routing with react-router · Explain the result (`exercise-case-routing-with-react-router`)
    - Module · Intermediate · Part 2 (`module-4`)
      - Lesson · Server data with React Query (`lesson-11`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Server data with React Query · Explain the result (`exercise-case-server-data-with-react-query`)
      - Lesson · Forms with react-hook-form and zod (`lesson-12`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Forms with react-hook-form and zod · Explain the result (`exercise-case-forms-with-react-hook-form-and-zod`)
      - Lesson · Component libraries: shadcn/ui and Radix (`lesson-13`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Component libraries: shadcn/ui and Radix · Explain the result (`exercise-case-component-libraries-shadcn-ui-and-radix`)
      - Lesson · useReducer (`lesson-21`) — Predict → Observe → Compare → Practice → Review
        - Exercise · useReducer · Explain the result (`exercise-case-usereducer`)
  - Section · Advanced (`section-advanced`)
    - Module · Advanced · Part 1 (`module-5`)
      - Lesson · How rendering works (`lesson-14`) — Predict → Observe → Compare → Practice → Review
        - Exercise · How rendering works · Explain the result (`exercise-case-how-rendering-works`)
      - Lesson · memo, useMemo and useCallback (`lesson-15`) — Predict → Observe → Compare → Practice → Review
        - Exercise · memo, useMemo and useCallback · Explain the result (`exercise-case-memo-usememo-and-usecallback`)
      - Lesson · Global state with zustand (`lesson-16`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Global state with zustand · Explain the result (`exercise-case-global-state-with-zustand`)
      - Lesson · Code splitting with lazy and Suspense (`lesson-17`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Code splitting with lazy and Suspense · Explain the result (`exercise-case-code-splitting-with-lazy-and-suspense`)
    - Module · Advanced · Part 2 (`module-6`)
      - Lesson · Testing components (`lesson-18`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Testing components · Explain the result (`exercise-case-testing-components`)
      - Lesson · Next.js: App Router and server components (`lesson-19`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Next.js: App Router and server components · Explain the result (`exercise-case-next-js-app-router-and-server-components`)
      - Lesson · Accessibility in components (`lesson-20`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Accessibility in components · Explain the result (`exercise-case-accessibility-in-components`)
      - Lesson · Error boundaries and portals (`lesson-22`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Error boundaries and portals · Explain the result (`exercise-case-error-boundaries-and-portals`)
    - Module · Advanced · Part 3 (`module-7`)
      - Lesson · Concurrent rendering and transitions (`lesson-23`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Concurrent rendering and transitions · Explain the result (`exercise-case-concurrent-rendering-and-transitions`)
      - Lesson · Server rendering and hydration (`lesson-24`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Server rendering and hydration · Explain the result (`exercise-case-server-rendering-and-hydration`)
      - Lesson · Actions and forms in React 19 (`lesson-25`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Actions and forms in React 19 · Explain the result (`exercise-case-actions-and-forms-in-react-19`)

## Node.js · roadmap-node

Full-stack roadmap

- Course · Node.js (`course`)
  - Section · Beginner (`section-beginner`)
    - Module · Beginner · Part 1 (`module-1`)
      - Lesson · What Node.js is (`lesson-0`) — Predict → Observe → Compare → Practice → Review
        - Exercise · What Node.js is · Explain the result (`exercise-case-what-node-js-is`)
      - Lesson · npm and package.json (`lesson-1`) — Predict → Observe → Compare → Practice → Review
        - Exercise · npm and package.json · Explain the result (`exercise-case-npm-and-package-json`)
      - Lesson · Modules in Node (`lesson-2`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Modules in Node · Explain the result (`exercise-case-modules-in-node`)
    - Module · Beginner · Part 2 (`module-2`)
      - Lesson · Files and paths (`lesson-3`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Files and paths · Explain the result (`exercise-case-files-and-paths`)
      - Lesson · A raw HTTP server (`lesson-4`) — Predict → Observe → Compare → Practice → Review
        - Exercise · A raw HTTP server · Explain the result (`exercise-case-a-raw-http-server`)
  - Section · Intermediate (`section-intermediate`)
    - Module · Intermediate · Part 1 (`module-3`)
      - Lesson · Express: routes (`lesson-5`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Express: routes · Explain the result (`exercise-case-express-routes`)
      - Lesson · Express: middleware (`lesson-6`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Express: middleware · Explain the result (`exercise-case-express-middleware`)
      - Lesson · REST API design (`lesson-7`) — Predict → Observe → Compare → Practice → Review
        - Exercise · REST API design · Explain the result (`exercise-case-rest-api-design`)
    - Module · Intermediate · Part 2 (`module-4`)
      - Lesson · Validating input (`lesson-8`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Validating input · Explain the result (`exercise-case-validating-input`)
      - Lesson · Connecting a database with Prisma (`lesson-9`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Connecting a database with Prisma · Explain the result (`exercise-case-connecting-a-database-with-prisma`)
      - Lesson · Authentication: passwords and JWT (`lesson-10`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Authentication: passwords and JWT · Explain the result (`exercise-case-authentication-passwords-and-jwt`)
    - Module · Intermediate · Part 3 (`module-5`)
      - Lesson · Error-handling middleware (`lesson-11`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Error-handling middleware · Explain the result (`exercise-case-error-handling-middleware`)
      - Lesson · Configuration and environments (`lesson-12`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Configuration and environments · Explain the result (`exercise-case-configuration-and-environments`)
      - Lesson · Testing an API (`lesson-13`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Testing an API · Explain the result (`exercise-case-testing-an-api`)
  - Section · Advanced (`section-advanced`)
    - Module · Advanced · Part 1 (`module-6`)
      - Lesson · The event loop and blocking (`lesson-14`) — Predict → Observe → Compare → Practice → Review
        - Exercise · The event loop and blocking · Explain the result (`exercise-case-the-event-loop-and-blocking`)
      - Lesson · Streams (`lesson-15`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Streams · Explain the result (`exercise-case-streams`)
      - Lesson · Worker threads and clustering (`lesson-16`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Worker threads and clustering · Explain the result (`exercise-case-worker-threads-and-clustering`)
      - Lesson · NestJS architecture (`lesson-17`) — Predict → Observe → Compare → Practice → Review
        - Exercise · NestJS architecture · Explain the result (`exercise-case-nestjs-architecture`)
    - Module · Advanced · Part 2 (`module-7`)
      - Lesson · Background jobs, cron and queues (`lesson-18`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Background jobs, cron and queues · Explain the result (`exercise-case-background-jobs-cron-and-queues`)
      - Lesson · Real-time with Socket.IO (`lesson-19`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Real-time with Socket.IO · Explain the result (`exercise-case-real-time-with-socket-io`)
      - Lesson · Security and rate limiting (`lesson-20`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Security and rate limiting · Explain the result (`exercise-case-security-and-rate-limiting`)
      - Lesson · Profiling performance (`lesson-21`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Profiling performance · Explain the result (`exercise-case-profiling-performance`)

## Python · roadmap-python

Full-stack roadmap

- Course · Python (`course`)
  - Section · Beginner (`section-beginner`)
    - Module · Beginner · Part 1 (`module-1`)
      - Lesson · Syntax refresh (`lesson-0`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Your first Python program (`exercise-print`)
        - Exercise · Unpacking and swaps (`exercise-unpack`)
        - Exercise · Variables and assignment (`exercise-names`)
        - Exercise · Strings and integers (`exercise-convert`)
        - Exercise · Division and remainders (`exercise-divide`)
        - Exercise · Decisions and indentation (`exercise-conditions`)
        - Exercise · Combine conditions (`exercise-boolean`)
        - Exercise · For loops and range (`exercise-loops`)
        - Exercise · While loops (`exercise-while`)
        - Exercise · Break and continue (`exercise-continue`)
        - Exercise · Write a function (`exercise-functions`)
      - Lesson · Lists, dicts, tuples and sets (`lesson-1`) — Predict → Observe → Compare → Practice → Review
        - Exercise · List indexes and slices (`exercise-slice`)
        - Exercise · Add items to a list (`exercise-append`)
        - Exercise · One-item tuples (`exercise-tuple`)
        - Exercise · Dictionary lookups (`exercise-dict`)
        - Exercise · Set intersections (`exercise-sets`)
        - Exercise · Mutable values and references (`exercise-alias`)
      - Lesson · Strings and f-strings (`lesson-2`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Clean and split text (`exercise-split`)
        - Exercise · Format a decimal price (`exercise-format`)
        - Exercise · Reverse a sequence (`exercise-negative-step`)
    - Module · Beginner · Part 2 (`module-2`)
      - Lesson · Files and with (`lesson-3`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Reading JSON text (`exercise-json`)
        - Exercise · CSV and quoted fields (`exercise-csv`)
      - Lesson · Virtual environments and pip (`lesson-4`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Inspect the Python version (`exercise-versions`)
  - Section · Intermediate (`section-intermediate`)
    - Module · Intermediate · Part 1 (`module-3`)
      - Lesson · Comprehensions (`lesson-5`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Filter a comprehension (`exercise-filter`)
        - Exercise · Pair columns with zip (`exercise-zip`)
      - Lesson · Function arguments (`lesson-6`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Default arguments and shared state (`exercise-mutable-default`)
        - Exercise · Collect extra arguments (`exercise-args`)
        - Exercise · Lambda expressions (`exercise-lambda`)
      - Lesson · Classes and OOP (`lesson-7`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Data classes (`exercise-dataclass`)
        - Exercise · Inheritance and super (`exercise-inheritance`)
        - Exercise · Computed properties (`exercise-properties`)
    - Module · Intermediate · Part 2 (`module-4`)
      - Lesson · Exceptions (`lesson-8`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Handle conversion errors (`exercise-errors`)
      - Lesson · Modules and packages (`lesson-9`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Module aliases (`exercise-imports`)
      - Lesson · Type hints (`lesson-10`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Annotations at runtime (`exercise-typing`)
    - Module · Intermediate · Part 3 (`module-5`)
      - Lesson · Calling APIs with requests (`lesson-11`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Encoding API query parameters (`exercise-query`)
      - Lesson · Testing with pytest (`lesson-12`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Test a boundary (`exercise-assert`)
      - Lesson · Data work with pandas (`lesson-13`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Aggregate rows by category (`exercise-grouping`)
  - Section · Advanced (`section-advanced`)
    - Module · Advanced · Part 1 (`module-6`)
      - Lesson · Decorators (`lesson-14`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Preserve decorated function names (`exercise-wraps`)
      - Lesson · Generators (`lesson-15`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Lazy iteration (`exercise-lazy`)
      - Lesson · Context managers (`lesson-16`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Automatic cleanup (`exercise-context`)
      - Lesson · Async with asyncio (`lesson-17`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Gather coroutine results (`exercise-async`)
    - Module · Advanced · Part 2 (`module-7`)
      - Lesson · Concurrency: threads, processes and the GIL (`lesson-18`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Shared mutable state (`exercise-isolation`)
      - Lesson · Building APIs with FastAPI (`lesson-19`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Check an API field (`exercise-validation`)
      - Lesson · Databases with SQLAlchemy (`lesson-20`) — Predict → Observe → Compare → Practice → Review
        - Exercise · One result or many (`exercise-rows`)
      - Lesson · Packaging a project (`lesson-21`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Portable file paths (`exercise-paths`)
  - Section · Data structures and algorithms (DSA) (`section-dsa`)
    - Module · Data structures and algorithms (DSA) · Part 1 (`module-8`)
      - Lesson · Big O: count the work (`lesson-22`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Count nested loop operations (`exercise-growth`)
      - Lesson · Lists and prefix sums (`lesson-23`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Range sums (`exercise-prefix`)
      - Lesson · Hash maps and sets: frequency counting (`lesson-24`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Count repeated keys (`exercise-counts`)
      - Lesson · Stacks: matching brackets (`lesson-25`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Last in, first out (`exercise-lifo`)
    - Module · Data structures and algorithms (DSA) · Part 2 (`module-9`)
      - Lesson · Queues with collections.deque (`lesson-26`) — Predict → Observe → Compare → Practice → Review
        - Exercise · First in, first out (`exercise-fifo`)
      - Lesson · Linked lists: reverse a chain (`lesson-27`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Preserve the next link (`exercise-links`)
      - Lesson · Two pointers on a sorted list (`lesson-28`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Move a pointer in sorted data (`exercise-pointers`)
      - Lesson · Sliding windows: best consecutive total (`lesson-29`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Slide a fixed window (`exercise-window`)
    - Module · Data structures and algorithms (DSA) · Part 3 (`module-10`)
      - Lesson · Binary search: first matching index (`lesson-30`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Shrink a binary search (`exercise-search`)
      - Lesson · Stable sorting with Python keys (`lesson-31`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Keep ties stable (`exercise-stable`)
      - Lesson · Trees: iterative depth-first traversal (`lesson-32`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Choose tree traversal order (`exercise-dfs`)
    - Module · Data structures and algorithms (DSA) · Part 4 (`module-11`)
      - Lesson · Graphs: breadth-first shortest paths (`lesson-33`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Avoid revisiting graph nodes (`exercise-bfs`)
      - Lesson · Heaps and priority queues (`lesson-34`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Priority queues (`exercise-heap`)
      - Lesson · Recursion and backtracking: subsets (`lesson-35`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Choose a base case (`exercise-recursion`)
    - Module · Data structures and algorithms (DSA) · Part 5 (`module-12`)
      - Lesson · Greedy algorithms: interval scheduling (`lesson-36`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Schedule the earliest finish (`exercise-greedy`)
      - Lesson · Dynamic programming: minimum coin count (`lesson-37`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Build on smaller answers (`exercise-dp`)
      - Lesson · Choosing a data structure: the support desk (`lesson-38`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Select a support queue (`exercise-desk`)

## Java · roadmap-java

Full-stack roadmap

- Course · Java (`course`)
  - Section · Beginner (`section-beginner`)
    - Module · Beginner · Part 1 (`module-1`)
      - Lesson · Your first Java program (`lesson-0`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Your first Java program · Explain the result (`exercise-case-your-first-java-program`)
      - Lesson · Variables and primitive types (`lesson-1`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Variables and primitive types · Explain the result (`exercise-case-variables-and-primitive-types`)
      - Lesson · Strings and equals (`lesson-2`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Strings and equals · Explain the result (`exercise-case-strings-and-equals`)
      - Lesson · if and switch (`lesson-3`) — Predict → Observe → Compare → Practice → Review
        - Exercise · if and switch · Explain the result (`exercise-case-if-and-switch`)
    - Module · Beginner · Part 2 (`module-2`)
      - Lesson · for and while loops (`lesson-4`) — Predict → Observe → Compare → Practice → Review
        - Exercise · for and while loops · Explain the result (`exercise-case-for-and-while-loops`)
      - Lesson · Arrays in Java (`lesson-5`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Arrays in Java · Explain the result (`exercise-case-arrays-in-java`)
      - Lesson · Methods and parameters (`lesson-6`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Methods and parameters · Explain the result (`exercise-case-methods-and-parameters`)
  - Section · Intermediate (`section-intermediate`)
    - Module · Intermediate · Part 1 (`module-3`)
      - Lesson · Classes and objects (`lesson-7`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Classes and objects · Explain the result (`exercise-case-classes-and-objects`)
      - Lesson · private fields and getters (`lesson-8`) — Predict → Observe → Compare → Practice → Review
        - Exercise · private fields and getters · Explain the result (`exercise-case-private-fields-and-getters`)
      - Lesson · List, Set and Map (`lesson-9`) — Predict → Observe → Compare → Practice → Review
        - Exercise · List, Set and Map · Explain the result (`exercise-case-list-set-and-map`)
    - Module · Intermediate · Part 2 (`module-4`)
      - Lesson · Exceptions and try (`lesson-10`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Exceptions and try · Explain the result (`exercise-case-exceptions-and-try`)
      - Lesson · Inheritance and overriding (`lesson-11`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Inheritance and overriding · Explain the result (`exercise-case-inheritance-and-overriding`)
      - Lesson · Interfaces in Java (`lesson-12`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Interfaces in Java · Explain the result (`exercise-case-interfaces-in-java`)
  - Module · Advanced (`module-5`)
    - Lesson · Records and enums (`lesson-13`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Records and enums · Explain the result (`exercise-case-records-and-enums`)
    - Lesson · null and Optional (`lesson-14`) — Predict → Observe → Compare → Practice → Review
      - Exercise · null and Optional · Explain the result (`exercise-case-null-and-optional`)
    - Lesson · Lambdas and streams (`lesson-15`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Lambdas and streams · Explain the result (`exercise-case-lambdas-and-streams`)

## Databases and SQL · roadmap-databases

Full-stack roadmap

- Course · Databases and SQL (`course`)
  - Module · Beginner (`module-1`)
    - Lesson · Tables, rows, columns and keys (`lesson-0`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Tables, rows, columns and keys · Explain the result (`exercise-case-tables-rows-columns-and-keys`)
    - Lesson · SELECT: reading data (`lesson-1`) — Predict → Observe → Compare → Practice → Review
      - Exercise · SELECT: reading data · Explain the result (`exercise-case-select-reading-data`)
    - Lesson · INSERT, UPDATE and DELETE (`lesson-2`) — Predict → Observe → Compare → Practice → Review
      - Exercise · INSERT, UPDATE and DELETE · Explain the result (`exercise-case-insert-update-and-delete`)
  - Section · Intermediate (`section-intermediate`)
    - Module · Intermediate · Part 1 (`module-2`)
      - Lesson · JOINs (`lesson-3`) — Predict → Observe → Compare → Practice → Review
        - Exercise · JOINs · Explain the result (`exercise-case-joins`)
      - Lesson · GROUP BY and aggregates (`lesson-4`) — Predict → Observe → Compare → Practice → Review
        - Exercise · GROUP BY and aggregates · Explain the result (`exercise-case-group-by-and-aggregates`)
      - Lesson · Indexes (`lesson-5`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Indexes · Explain the result (`exercise-case-indexes`)
      - Lesson · Transactions and ACID (`lesson-6`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Transactions and ACID · Explain the result (`exercise-case-transactions-and-acid`)
    - Module · Intermediate · Part 2 (`module-3`)
      - Lesson · Normalisation (`lesson-7`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Normalisation · Explain the result (`exercise-case-normalisation`)
      - Lesson · Migrations (`lesson-8`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Migrations · Explain the result (`exercise-case-migrations`)
      - Lesson · ORMs and their trade-offs (`lesson-9`) — Predict → Observe → Compare → Practice → Review
        - Exercise · ORMs and their trade-offs · Explain the result (`exercise-case-orms-and-their-trade-offs`)
  - Section · Advanced (`section-advanced`)
    - Module · Advanced · Part 1 (`module-4`)
      - Lesson · Reading query plans with EXPLAIN (`lesson-10`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Reading query plans with EXPLAIN · Explain the result (`exercise-case-reading-query-plans-with-explain`)
      - Lesson · Isolation levels and locking (`lesson-11`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Isolation levels and locking · Explain the result (`exercise-case-isolation-levels-and-locking`)
      - Lesson · CTEs and window functions (`lesson-12`) — Predict → Observe → Compare → Practice → Review
        - Exercise · CTEs and window functions · Explain the result (`exercise-case-ctes-and-window-functions`)
      - Lesson · JSONB in PostgreSQL (`lesson-13`) — Predict → Observe → Compare → Practice → Review
        - Exercise · JSONB in PostgreSQL · Explain the result (`exercise-case-jsonb-in-postgresql`)
    - Module · Advanced · Part 2 (`module-5`)
      - Lesson · Redis (`lesson-14`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Redis · Explain the result (`exercise-case-redis`)
      - Lesson · NoSQL and MongoDB (`lesson-15`) — Predict → Observe → Compare → Practice → Review
        - Exercise · NoSQL and MongoDB · Explain the result (`exercise-case-nosql-and-mongodb`)
      - Lesson · Backups, replication and recovery (`lesson-16`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Backups, replication and recovery · Explain the result (`exercise-case-backups-replication-and-recovery`)

## System Design · roadmap-system-design

Full-stack roadmap

- Course · System Design (`course`)
  - Section · Beginner (`section-beginner`)
    - Module · Beginner · Part 1 (`module-1`)
      - Lesson · Client–server and the request path (`lesson-0`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Client–server and the request path · Explain the result (`exercise-case-client-server-and-the-request-path`)
      - Lesson · Latency and throughput (`lesson-1`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Latency and throughput · Explain the result (`exercise-case-latency-and-throughput`)
      - Lesson · Vertical and horizontal scaling (`lesson-2`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Vertical and horizontal scaling · Explain the result (`exercise-case-vertical-and-horizontal-scaling`)
    - Module · Beginner · Part 2 (`module-2`)
      - Lesson · Stateless servers (`lesson-3`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Stateless servers · Explain the result (`exercise-case-stateless-servers`)
      - Lesson · Load balancers and reverse proxies (`lesson-4`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Load balancers and reverse proxies · Explain the result (`exercise-case-load-balancers-and-reverse-proxies`)
      - Lesson · Caching (`lesson-5`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Caching · Explain the result (`exercise-case-caching`)
    - Module · Beginner · Part 3 (`module-3`)
      - Lesson · CDNs (`lesson-6`) — Predict → Observe → Compare → Practice → Review
        - Exercise · CDNs · Explain the result (`exercise-case-cdns`)
      - Lesson · SQL or NoSQL (`lesson-7`) — Predict → Observe → Compare → Practice → Review
        - Exercise · SQL or NoSQL · Explain the result (`exercise-case-sql-or-nosql`)
      - Lesson · Back-of-the-envelope estimates (`lesson-8`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Back-of-the-envelope estimates · Explain the result (`exercise-case-back-of-the-envelope-estimates`)
  - Section · Intermediate (`section-intermediate`)
    - Module · Intermediate · Part 1 (`module-4`)
      - Lesson · Database replication (`lesson-9`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Database replication · Explain the result (`exercise-case-database-replication`)
      - Lesson · Sharding and partitioning (`lesson-10`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Sharding and partitioning · Explain the result (`exercise-case-sharding-and-partitioning`)
      - Lesson · CAP theorem and consistency (`lesson-11`) — Predict → Observe → Compare → Practice → Review
        - Exercise · CAP theorem and consistency · Explain the result (`exercise-case-cap-theorem-and-consistency`)
      - Lesson · Message queues (`lesson-12`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Message queues · Explain the result (`exercise-case-message-queues`)
    - Module · Intermediate · Part 2 (`module-5`)
      - Lesson · Publish/subscribe (`lesson-13`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Publish/subscribe · Explain the result (`exercise-case-publish-subscribe`)
      - Lesson · Rate limiting (`lesson-14`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Rate limiting · Explain the result (`exercise-case-rate-limiting`)
      - Lesson · API design: pagination, idempotency and versioning (`lesson-15`) — Predict → Observe → Compare → Practice → Review
        - Exercise · API design: pagination, idempotency and versioning · Explain the result (`exercise-case-api-design-pagination-idempotency-and-versioning`)
      - Lesson · Authentication at scale (`lesson-16`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Authentication at scale · Explain the result (`exercise-case-authentication-at-scale`)
    - Module · Intermediate · Part 3 (`module-6`)
      - Lesson · Real-time communication (`lesson-17`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Real-time communication · Explain the result (`exercise-case-real-time-communication`)
      - Lesson · Object storage (`lesson-18`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Object storage · Explain the result (`exercise-case-object-storage`)
      - Lesson · Observability: logs, metrics and traces (`lesson-19`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Observability: logs, metrics and traces · Explain the result (`exercise-case-observability-logs-metrics-and-traces`)
  - Section · Advanced (`section-advanced`)
    - Module · Advanced · Part 1 (`module-7`)
      - Lesson · Consistent hashing (`lesson-20`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Consistent hashing · Explain the result (`exercise-case-consistent-hashing`)
      - Lesson · Distributed transactions and sagas (`lesson-21`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Distributed transactions and sagas · Explain the result (`exercise-case-distributed-transactions-and-sagas`)
      - Lesson · The outbox pattern (`lesson-22`) — Predict → Observe → Compare → Practice → Review
        - Exercise · The outbox pattern · Explain the result (`exercise-case-the-outbox-pattern`)
      - Lesson · Event sourcing and CQRS (`lesson-23`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Event sourcing and CQRS · Explain the result (`exercise-case-event-sourcing-and-cqrs`)
    - Module · Advanced · Part 2 (`module-8`)
      - Lesson · Consensus and leader election (`lesson-24`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Consensus and leader election · Explain the result (`exercise-case-consensus-and-leader-election`)
      - Lesson · Cache invalidation strategies (`lesson-25`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Cache invalidation strategies · Explain the result (`exercise-case-cache-invalidation-strategies`)
      - Lesson · Resilience: timeouts, retries and circuit breakers (`lesson-26`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Resilience: timeouts, retries and circuit breakers · Explain the result (`exercise-case-resilience-timeouts-retries-and-circuit-breakers`)
    - Module · Advanced · Part 3 (`module-9`)
      - Lesson · Backpressure and load shedding (`lesson-27`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Backpressure and load shedding · Explain the result (`exercise-case-backpressure-and-load-shedding`)
      - Lesson · Search systems (`lesson-28`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Search systems · Explain the result (`exercise-case-search-systems`)
      - Lesson · Multi-region and disaster recovery (`lesson-29`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Multi-region and disaster recovery · Explain the result (`exercise-case-multi-region-and-disaster-recovery`)
    - Module · Advanced · Part 4 (`module-10`)
      - Lesson · Security by design (`lesson-30`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Security by design · Explain the result (`exercise-case-security-by-design`)
      - Lesson · Design walkthrough: URL shortener (`lesson-31`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Design walkthrough: URL shortener · Explain the result (`exercise-case-design-walkthrough-url-shortener`)
      - Lesson · Design walkthrough: a chat system (`lesson-32`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Design walkthrough: a chat system · Explain the result (`exercise-case-design-walkthrough-a-chat-system`)

## Engineering Practices · roadmap-engineering

Full-stack roadmap

- Course · Engineering Practices (`course`)
  - Module · Beginner (`module-1`)
    - Lesson · Clean code (`lesson-0`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Clean code · Explain the result (`exercise-case-clean-code`)
    - Lesson · Reading other people's code (`lesson-1`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Reading other people's code · Explain the result (`exercise-case-reading-other-people-s-code`)
    - Lesson · Code review basics (`lesson-2`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Code review basics · Explain the result (`exercise-case-code-review-basics`)
    - Lesson · Commits and pull requests (`lesson-3`) — Predict → Observe → Compare → Practice → Review
      - Exercise · Commits and pull requests · Explain the result (`exercise-case-commits-and-pull-requests`)
  - Section · Intermediate (`section-intermediate`)
    - Module · Intermediate · Part 1 (`module-2`)
      - Lesson · The testing pyramid (`lesson-4`) — Predict → Observe → Compare → Practice → Review
        - Exercise · The testing pyramid · Explain the result (`exercise-case-the-testing-pyramid`)
      - Lesson · Web security: the OWASP Top 10 (`lesson-5`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Web security: the OWASP Top 10 · Explain the result (`exercise-case-web-security-the-owasp-top-10`)
      - Lesson · Docker (`lesson-6`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Docker · Explain the result (`exercise-case-docker`)
    - Module · Intermediate · Part 2 (`module-3`)
      - Lesson · CI/CD with GitHub Actions (`lesson-7`) — Predict → Observe → Compare → Practice → Review
        - Exercise · CI/CD with GitHub Actions · Explain the result (`exercise-case-ci-cd-with-github-actions`)
      - Lesson · Logging and error tracking (`lesson-8`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Logging and error tracking · Explain the result (`exercise-case-logging-and-error-tracking`)
      - Lesson · Accessibility testing (`lesson-9`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Accessibility testing · Explain the result (`exercise-case-accessibility-testing`)
  - Section · Advanced (`section-advanced`)
    - Module · Advanced · Part 1 (`module-4`)
      - Lesson · Architecture styles (`lesson-10`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Architecture styles · Explain the result (`exercise-case-architecture-styles`)
      - Lesson · Domain-driven design basics (`lesson-11`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Domain-driven design basics · Explain the result (`exercise-case-domain-driven-design-basics`)
      - Lesson · Refactoring safely (`lesson-12`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Refactoring safely · Explain the result (`exercise-case-refactoring-safely`)
      - Lesson · Performance engineering and load testing (`lesson-13`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Performance engineering and load testing · Explain the result (`exercise-case-performance-engineering-and-load-testing`)
    - Module · Advanced · Part 2 (`module-5`)
      - Lesson · Cloud basics (`lesson-14`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Cloud basics · Explain the result (`exercise-case-cloud-basics`)
      - Lesson · Infrastructure as code (`lesson-15`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Infrastructure as code · Explain the result (`exercise-case-infrastructure-as-code`)
      - Lesson · Incident handling and postmortems (`lesson-16`) — Predict → Observe → Compare → Practice → Review
        - Exercise · Incident handling and postmortems · Explain the result (`exercise-case-incident-handling-and-postmortems`)
