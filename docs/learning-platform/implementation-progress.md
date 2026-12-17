# Learning platform checkpoint · 17 December 2026

Start with [the audit](project-analysis.md), [baseline inventory](topic-inventory.md), [current records](topic-inventory.json) and [comparison](curriculum-gap-analysis.md). Filter the [CSV](curriculum-gap-analysis.csv) by priority or implementation status. URLs are relative to the existing site.

## Checklist

- [x] P0. Read the application and release flow, run baseline checks and compare the 24 requested categories with the actual learner records.
- [x] P1. Preserve lesson IDs and checks. Add a lazy exercise renderer, assessment feedback, step controls, linked tree paths, progress labels, reset and ten reference exercises.
- [x] P2 first batch. Add hoisting, React render counts, Next.js route matching, Express control flow and MongoDB aggregation.
- [x] P3 first batch. Add narrowing, fictional sessions, load balancing, cache expiry and WebSocket recovery.
- [x] P4 first batch. Add token generation, bounded agents and a Three.js playground alongside retrieval and MCP.
- [x] P5 first batch. Add JavaScript traversal, offline reading, two meanings of MVP, staged releases, latency and API regression checks.
- [x] P2 follow-up. Add 11 JavaScript investigations with 17 runnable variations and three DOM or navigation walkthroughs. Correct the original coverage flags for deep copy, WeakMap and TypeScript never using the pre-existing short exercises.
- [x] P2 React follow-up. Add eight live strict TSX previews for effects, inputs, subscriptions, class updates, component patterns and scheduling.
- [x] P2 Next.js follow-up. Add nine guided Next.js 16 models with linked lessons and tests of HTTP input handling, metadata and mutation order.
- [x] P2 server and database follow-up. Add six editable Node.js and Express investigations with fourteen scenarios in the existing virtual worker. Add two MongoDB walkthroughs for compound indexes and conditional updates.
- [x] Reusable explanations. Share the pack lookup across the app and inventory, support named topic records, custom sections and scenario-specific steps, code and results. Add keyboard navigation through the flow on nine new topics and five existing examples.
- [x] P2 job processing and MongoDB follow-up. Add background work, retry budgets, overlapping cron schedules, graceful shutdown, BSON IDs, collection validation, Mongoose query casting, population and transactions. Check all 14 database cases with the local replica set fixture.
- [ ] Finish editorial review of every row. A related exercise can touch several requested skills without teaching all of them to mastery. Of 883 baseline rows, 318 now point to a correction or related exercise. 565 have no implementation entry. These are coverage pointers. No topic has been certified complete. Of 360 missing baseline entries, 121 now have a related exercise.
- [ ] Next cover P2 MongoDB CRUD, replica sets and sharding. Then address server logging, API rate limiting and file uploads. Reuse the topic and scenario format in [content guidelines](content-guidelines.md).
- [ ] Expand architecture, cloud, identity, product, agent evaluation and framework-specific examples per [roadmap](implementation-roadmap.md). Existing Python DSA visualizations cover structures and algorithms. JavaScript counterparts beyond graph traversal remain open.
- [ ] Extend the isolated test coverage beyond the 14 MongoDB and Mongoose scenarios to other framework and database examples where appropriate. No hosted service, production records or deployment were used. No migration is needed.

## Resume safely

Use `node tools/learning-inventory.mjs` after editing the comparison and investigations. It checks IDs and emits the current JSON and CSV. Keep the baseline Markdown inventory as the historical record. After updating this checklist and link table, run `node tools/learning-inventory.mjs --check` to verify the saved records. Run the [validation sequence](validation-report.md) without overlapping builds. There are now 553 independent study exercises and 330 core lessons. Search by title or open a URL below. The course-local parent IDs here are zero-based.

| Investigation | Parent | Deep link |
|---|---|---|
| Service Workers and offline-first reading | modern-web-development#lesson-3 | `?view=study&track=modern-web-development&exercise=explore-offline` |
| BFS and DFS in JavaScript | roadmap-foundations#lesson-10 | `?view=study&track=roadmap-foundations&exercise=explore-traverse` |
| Three.js scene and camera playground | roadmap-html#lesson-10 | `?view=study&track=roadmap-html&exercise=explore-three` |
| Hoisting and the temporal dead zone | roadmap-javascript#lesson-0 | `?view=study&track=roadmap-javascript&exercise=explore-hoist` |
| Event capturing, bubbling and delegation | roadmap-javascript#lesson-8 | `?view=study&track=roadmap-javascript&exercise=explore-js-events` |
| IntersectionObserver, MutationObserver and ResizeObserver | roadmap-javascript#lesson-8 | `?view=study&track=roadmap-javascript&exercise=explore-js-observers` |
| Browser Object Model (BOM) and navigation | roadmap-javascript#lesson-8 | `?view=study&track=roadmap-javascript&exercise=explore-js-bom` |
| Closures and lexical scope | roadmap-javascript#lesson-9 | `?view=study&track=roadmap-javascript&exercise=explore-closures` |
| Global and function execution contexts | roadmap-javascript#lesson-9 | `?view=study&track=roadmap-javascript&exercise=explore-js-contexts` |
| Shallow copy, deep copy and shared references | roadmap-javascript#lesson-11 | `?view=study&track=roadmap-javascript&exercise=explore-js-copy` |
| Promises and async/await | roadmap-javascript#lesson-16 | `?view=study&track=roadmap-javascript&exercise=explore-promises` |
| Callback hell and promise composition | roadmap-javascript#lesson-16 | `?view=study&track=roadmap-javascript&exercise=explore-js-callbacks` |
| Fetch cancellation with AbortController | roadmap-javascript#lesson-18 | `?view=study&track=roadmap-javascript&exercise=explore-js-cancel` |
| Browser event loop and microtasks | roadmap-javascript#lesson-20 | `?view=study&track=roadmap-javascript&exercise=explore-browser-loop` |
| Web Workers and transferable buffers | roadmap-javascript#lesson-20 | `?view=study&track=roadmap-javascript&exercise=explore-js-worker` |
| WeakMap, WeakSet and object lifetime | roadmap-javascript#lesson-24 | `?view=study&track=roadmap-javascript&exercise=explore-js-weak` |
| Memoization and cache keys | roadmap-javascript#lesson-26 | `?view=study&track=roadmap-javascript&exercise=explore-js-memo` |
| Currying and function composition | roadmap-javascript#lesson-26 | `?view=study&track=roadmap-javascript&exercise=explore-js-compose` |
| Type narrowing and exhaustive checks | roadmap-typescript#lesson-7 | `?view=study&track=roadmap-typescript&exercise=explore-narrow` |
| Higher-order components and render props | roadmap-react#lesson-1 | `?view=study&track=roadmap-react&exercise=explore-react-patterns` |
| Class components and queued state | roadmap-react#lesson-2 | `?view=study&track=roadmap-react&exercise=explore-react-classes` |
| useEffect dependencies and cleanup | roadmap-react#lesson-7 | `?view=study&track=roadmap-react&exercise=explore-effects` |
| useLayoutEffect and browser paint | roadmap-react#lesson-7 | `?view=study&track=roadmap-react&exercise=explore-react-layout` |
| Compound components and shared context | roadmap-react#lesson-9 | `?view=study&track=roadmap-react&exercise=explore-react-compound` |
| Virtual DOM and reconciliation | roadmap-react#lesson-14 | `?view=study&track=roadmap-react&exercise=explore-reconcile` |
| React hooks and render counts | roadmap-react#lesson-15 | `?view=study&track=roadmap-react&exercise=explore-hooks` |
| useSyncExternalStore and immutable snapshots | roadmap-react#lesson-16 | `?view=study&track=roadmap-react&exercise=explore-react-external` |
| Next.js App Router and dynamic segments | roadmap-react#lesson-19 | `?view=study&track=roadmap-react&exercise=explore-app-router` |
| Next.js architecture · Pages Router to App Router | roadmap-react#lesson-19 | `?view=study&track=roadmap-react&exercise=explore-next-routers` |
| Layouts, templates and state on navigation | roadmap-react#lesson-19 | `?view=study&track=roadmap-react&exercise=explore-next-lifetime` |
| Parallel routes and intercepting a photo link | roadmap-react#lesson-19 | `?view=study&track=roadmap-react&exercise=explore-next-slots` |
| Route Handlers · HTTP dispatch and input errors | roadmap-react#lesson-19 | `?view=study&track=roadmap-react&exercise=explore-next-handlers` |
| Internationalization, metadata and search previews | roadmap-react#lesson-19 | `?view=study&track=roadmap-react&exercise=explore-next-locales` |
| Deployment · build variables, Node.js and Edge | roadmap-react#lesson-19 | `?view=study&track=roadmap-react&exercise=explore-next-runtime` |
| useId and accessible forms | roadmap-react#lesson-20 | `?view=study&track=roadmap-react&exercise=explore-react-ids` |
| useImperativeHandle and uncontrolled inputs | roadmap-react#lesson-20 | `?view=study&track=roadmap-react&exercise=explore-react-handle` |
| React Fiber and interruptible rendering | roadmap-react#lesson-23 | `?view=study&track=roadmap-react&exercise=explore-react-fiber` |
| CSR vs SSR vs SSG vs ISR | roadmap-react#lesson-24 | `?view=study&track=roadmap-react&exercise=explore-rendering` |
| Streaming and partial prerendering with Suspense | roadmap-react#lesson-24 | `?view=study&track=roadmap-react&exercise=explore-next-stream` |
| Images, font delivery and initial rendering | roadmap-react#lesson-24 | `?view=study&track=roadmap-react&exercise=explore-next-assets` |
| Server Actions, mutations and cache invalidation | roadmap-react#lesson-25 | `?view=study&track=roadmap-react&exercise=explore-next-freshness` |
| Paths, file reads and UTF-8 buffers | roadmap-node#lesson-3 | `?view=study&track=roadmap-node&exercise=explore-backend-bytes` |
| Graceful shutdown for HTTP and workers | roadmap-node#lesson-4 | `?view=study&track=roadmap-node&exercise=explore-backend-shutdown` |
| Express controllers, services and repositories | roadmap-node#lesson-5 | `?view=study&track=roadmap-node&exercise=explore-backend-layers` |
| Express middleware and control flow | roadmap-node#lesson-6 | `?view=study&track=roadmap-node&exercise=explore-middleware` |
| REST API request lifecycle | roadmap-node#lesson-7 | `?view=study&track=roadmap-node&exercise=explore-rest` |
| Model Context Protocol (MCP) tools | roadmap-node#lesson-7 | `?view=study&track=roadmap-node&exercise=explore-mcp` |
| Filtering, sorting and cursor pagination | roadmap-node#lesson-7 | `?view=study&track=roadmap-node&exercise=explore-backend-cursor` |
| REST retries, PUT and idempotency | roadmap-node#lesson-7 | `?view=study&track=roadmap-node&exercise=explore-backend-replace` |
| API integration and regression tests | roadmap-node#lesson-13 | `?view=study&track=roadmap-node&exercise=explore-http-test` |
| Node.js event loop and libuv | roadmap-node#lesson-14 | `?view=study&track=roadmap-node&exercise=explore-node-loop` |
| EventEmitter and synchronous listeners | roadmap-node#lesson-14 | `?view=study&track=roadmap-node&exercise=explore-backend-emitter` |
| Writable streams and backpressure | roadmap-node#lesson-15 | `?view=study&track=roadmap-node&exercise=explore-backend-pressure` |
| AI agents and deterministic workflows | roadmap-node#lesson-18 | `?view=study&track=roadmap-node&exercise=explore-agent` |
| Background jobs and message queues | roadmap-node#lesson-18 | `?view=study&track=roadmap-node&exercise=explore-backend-jobs` |
| Retry budgets and exponential backoff | roadmap-node#lesson-18 | `?view=study&track=roadmap-node&exercise=explore-backend-retries` |
| Cron schedules and overlapping jobs | roadmap-node#lesson-18 | `?view=study&track=roadmap-node&exercise=explore-backend-cron` |
| MongoDB compound indexes and query plans | roadmap-databases#lesson-5 | `?view=study&track=roadmap-databases&exercise=explore-backend-indexes` |
| MongoDB transactions across documents | roadmap-databases#lesson-6 | `?view=study&track=roadmap-databases&exercise=explore-backend-transaction` |
| Redis cache hits, expiry and invalidation | roadmap-databases#lesson-14 | `?view=study&track=roadmap-databases&exercise=explore-cache` |
| MongoDB collections and aggregation pipelines | roadmap-databases#lesson-15 | `?view=study&track=roadmap-databases&exercise=explore-aggregate` |
| MongoDB embedded stock and atomic updates | roadmap-databases#lesson-15 | `?view=study&track=roadmap-databases&exercise=explore-backend-stock` |
| BSON types and ObjectId lookups | roadmap-databases#lesson-15 | `?view=study&track=roadmap-databases&exercise=explore-backend-bson` |
| MongoDB collection schema validation | roadmap-databases#lesson-15 | `?view=study&track=roadmap-databases&exercise=explore-backend-schema` |
| Mongoose models, casting and query execution | roadmap-databases#lesson-15 | `?view=study&track=roadmap-databases&exercise=explore-backend-mongoose` |
| Mongoose populate and missing references | roadmap-databases#lesson-15 | `?view=study&track=roadmap-databases&exercise=explore-backend-populate` |
| Round-robin load balancing | roadmap-system-design#lesson-4 | `?view=study&track=roadmap-system-design&exercise=explore-balance` |
| Session lifecycle and authorized requests | roadmap-system-design#lesson-16 | `?view=study&track=roadmap-system-design&exercise=explore-sessions` |
| WebSocket connection and reconnection | roadmap-system-design#lesson-17 | `?view=study&track=roadmap-system-design&exercise=explore-socket` |
| Generative AI and retrieval-augmented generation (RAG) | roadmap-system-design#lesson-28 | `?view=study&track=roadmap-system-design&exercise=explore-rag` |
| Generative AI tokens and streaming | roadmap-system-design#lesson-28 | `?view=study&track=roadmap-system-design&exercise=explore-generation` |
| Canary deployment and rollback | roadmap-engineering#lesson-7 | `?view=study&track=roadmap-engineering&exercise=explore-canary` |
| MVP architecture · Model-View-Presenter | roadmap-engineering#lesson-10 | `?view=study&track=roadmap-engineering&exercise=explore-presenter` |
| Product MVP · Minimum Viable Product | roadmap-engineering#lesson-11 | `?view=study&track=roadmap-engineering&exercise=explore-product` |
| Load testing and tail latency | roadmap-engineering#lesson-13 | `?view=study&track=roadmap-engineering&exercise=explore-latency` |
