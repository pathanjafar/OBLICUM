// Deterministic sandboxed micro-runtimes and 21 graded labs for Angular, Vue, Svelte, SolidJS, Lit, and Frameworks Seminar.

const FRAMEWORK_LABELS = {
  angular: 'Simulated Angular micro-runtime',
  vue: 'Simulated Vue micro-runtime',
  svelte: 'Simulated Svelte micro-runtime',
  solid: 'Simulated SolidJS micro-runtime',
  lit: 'Simulated Lit micro-runtime',
  framework: 'Simulated Frameworks Seminar micro-runtime'
};

function fwEscapeHtml(value) {
  if (typeof escapeHtml === 'function') return escapeHtml(value);
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function frameworkRuntimeLabel(framework) {
  return FRAMEWORK_LABELS[framework] || 'Simulated Framework micro-runtime';
}

const frameworkExercises = {
  // Angular (3)
  'angular::Calculate a value from a signal': {
    language: 'Angular',
    framework: 'angular',
    title: 'Calculate a value from a signal',
    task: 'Compute total = computed(() => seats() * 30), increment seats from 2 to 3, and display/log 90.',
    starter: 'import { signal, computed } from "@angular/core";\n\nconst seats = signal(2);\nconst total = computed(() => seats() * 20);\nconsole.log(total());',
    solution: 'import { signal, computed } from "@angular/core";\n\nconst seats = signal(2);\nconst total = computed(() => seats() * 30);\nseats.update(n => n + 1);\nconsole.log(total());',
    assertions: [
      { expectText: { selector: '#fw-root', includes: '90' } }
    ],
    hint: 'Multiply seats() * 30 inside computed() and call seats.update(n => n + 1).'
  },
  'angular::Bind a number input to a booking': {
    language: 'Angular',
    framework: 'angular',
    title: 'Bind a number input to a booking',
    task: 'Implement update(value) to accept positive whole numbers only (>= 1) and render "Reserved seats: {{ seats() }}".',
    starter: 'readonly seats = signal(1);\nupdate(value: number) {\n  this.seats.set(value);\n}\n// Template:\n// <input #field type="number" min="1" (input)="update(field.valueAsNumber)">\n// <p>Reserved seats: {{ seats() }}</p>',
    solution: 'readonly seats = signal(1);\nupdate(value: number) {\n  if (Number.isInteger(value) && value >= 1) this.seats.set(value);\n}\n// Template:\n// <input #field type="number" min="1" (input)="update(field.valueAsNumber)">\n// <p>Reserved seats: {{ seats() }}</p>',
    interactions: [
      { action: 'type', selector: 'input', value: '3' },
      { action: 'type', selector: 'input', value: '0' },
      { action: 'type', selector: 'input', value: '' },
      { action: 'type', selector: 'input', value: '2.5' }
    ],
    assertions: [
      { action: 'type', selector: 'input', value: '3' },
      { expectText: { selector: 'p', includes: 'Reserved seats: 3' } },
      { action: 'type', selector: 'input', value: '0' },
      { expectText: { selector: 'p', includes: 'Reserved seats: 3' } },
      { action: 'type', selector: 'input', value: '2.5' },
      { expectText: { selector: 'p', includes: 'Reserved seats: 3' } }
    ],
    hint: 'Guard with if (Number.isInteger(value) && value >= 1) before calling this.seats.set(value).'
  },
  'angular::Render results and an empty state': {
    language: 'Angular',
    framework: 'angular',
    title: 'Render results and an empty state',
    task: 'Create a computed visible list with case-insensitive filtering and render it using @for with an @empty fallback.',
    starter: 'readonly courses = signal([{ id: 1, title: "Angular" }, { id: 2, title: "CSS" }]);\nreadonly query = signal("");\nreadonly visible = computed(() => this.courses());\n// Template:\n// <input #q (input)="query.set(q.value)">\n// @for (course of visible(); track course.id) {\n//   <p>{{ course.title }}</p>\n// }',
    solution: 'readonly courses = signal([{ id: 1, title: "Angular" }, { id: 2, title: "CSS" }]);\nreadonly query = signal("");\nreadonly visible = computed(() => this.courses().filter(c =>\n  c.title.toLowerCase().includes(this.query().toLowerCase())));\n// Template:\n// <input #q (input)="query.set(q.value)">\n// @for (course of visible(); track course.id) {\n//   <p>{{ course.title }}</p>\n// } @empty { <p>No matching courses.</p> }',
    interactions: [
      { action: 'type', selector: 'input', value: 'css' }
    ],
    assertions: [
      { action: 'type', selector: 'input', value: 'css' },
      { expectText: { selector: '#fw-root', includes: 'CSS' } },
      { action: 'type', selector: 'input', value: 'none' },
      { expectText: { selector: '#fw-root', includes: 'No matching courses.' } }
    ],
    hint: 'Filter this.courses() inside computed() and include @empty { <p>No matching courses.</p> }.'
  },

  // Angular Advanced (3)
  'angular-advanced::Trace a conditional signal dependency': {
    language: 'Angular',
    framework: 'angular',
    title: 'Trace a conditional signal dependency',
    task: 'Read sum() while expanded() is false (0), update scores to [5, 8], set expanded(true), and log sum() (13).',
    starter: 'const expanded = signal(false);\nconst scores = signal([2, 4]);\nconst sum = computed(() => 0);\nconsole.log(sum());',
    solution: 'const expanded = signal(false);\nconst scores = signal([2, 4]);\nconst sum = computed(() => expanded()\n  ? scores().reduce((a, b) => a + b, 0)\n  : 0);\n\nsum();\nscores.set([5, 8]);\nexpanded.set(true);\nconsole.log(sum());',
    assertions: [
      { expectText: { selector: '#fw-root', includes: '13' } }
    ],
    hint: 'Return scores().reduce(...) when expanded() is true.'
  },
  'angular-advanced::Diagnose a stale array update': {
    language: 'Angular',
    framework: 'angular',
    title: 'Diagnose a stale array update',
    task: 'Replace the in-place ids().push("sql") mutation with an immutable ids.update(...) so count() updates from 1 to 2.',
    starter: 'const ids = signal(["css"]);\nconst count = computed(() => ids().length);\nconsole.log(count());\nids().push("sql");\nconsole.log(count());',
    solution: 'const ids = signal(["css"]);\nconst count = computed(() => ids().length);\nconsole.log(count());\nids.update(current => [...current, "sql"]);\nconsole.log(count());',
    assertions: [
      { expectText: { selector: '#fw-root', includes: '2' } }
    ],
    hint: 'Use ids.update(current => [...current, "sql"]) instead of mutating with push.'
  },
  'angular-advanced::Choose who can write shared state': {
    language: 'Angular',
    framework: 'angular',
    title: 'Choose who can write shared state',
    task: 'Implement save(slug) using this.selected.update(...) without duplicates while keeping saved as a read-only signal.',
    starter: 'private readonly selected = signal<readonly string[]>([]);\nreadonly saved = this.selected.asReadonly();\nsave(slug: string) {}\nsave("css");\nsave("css");\nsave("vue");\nconsole.log(JSON.stringify(saved()));',
    solution: 'private readonly selected = signal<readonly string[]>([]);\nreadonly saved = this.selected.asReadonly();\nsave(slug: string) {\n  this.selected.update(ids => ids.includes(slug) ? ids : [...ids, slug]);\n}\nsave("css");\nsave("css");\nsave("vue");\nconsole.log(JSON.stringify(saved()));',
    assertions: [
      { expectText: { selector: '#fw-root', includes: '["css","vue"]' } }
    ],
    hint: 'Check ids.includes(slug) before appending [...ids, slug] in this.selected.update.'
  },

  // Vue (3)
  'vue::Keep shared state in a Pinia store': {
    language: 'Vue',
    framework: 'vue',
    title: 'Keep shared state in a Pinia store',
    task: 'Define the Pinia store with save(id) preventing duplicates so saving "vue" twice leaves count === 1.',
    starter: 'import { defineStore } from "pinia";\n\nexport const useLibrary = defineStore("library", {\n  state: () => ({ ids: [] }),\n  getters: { count: state => state.ids.length },\n  actions: {\n    save(id) { this.ids.push(id); }\n  }\n});\nconst library = useLibrary();\nlibrary.save("vue");\nlibrary.save("vue");\nconsole.log(library.count);',
    solution: 'import { defineStore } from "pinia";\n\nexport const useLibrary = defineStore("library", {\n  state: () => ({ ids: [] }),\n  getters: { count: state => state.ids.length },\n  actions: {\n    save(id) {\n      if (!this.ids.includes(id)) this.ids.push(id);\n    }\n  }\n});\nconst library = useLibrary();\nlibrary.save("vue");\nlibrary.save("vue");\nconsole.log(library.count);',
    assertions: [
      { expectText: { selector: '#fw-root', includes: '1' } }
    ],
    hint: 'Guard with if (!this.ids.includes(id)) before pushing.'
  },
  'vue::Edit a filter with v-model': {
    language: 'Vue',
    framework: 'vue',
    title: 'Edit a filter with v-model',
    task: 'Bind a labeled input with v-model="query" and render visible computed titles with v-for.',
    starter: '<script setup>\nimport { ref, computed } from "vue";\nconst query = ref("");\nconst titles = ["Vue", "Pinia", "Router"];\nconst visible = computed(() => titles);\n</script>\n<label>Search <input v-model="query"></label>\n<ul><li v-for="title in visible" :key="title">{{ title }}</li></ul>',
    solution: '<script setup>\nimport { ref, computed } from "vue";\nconst query = ref("");\nconst titles = ["Vue", "Pinia", "Router"];\nconst visible = computed(() => titles.filter(t => t.toLowerCase().includes(query.value.toLowerCase())));\n</script>\n<label>Search <input v-model="query"></label>\n<ul><li v-for="title in visible" :key="title">{{ title }}</li></ul>',
    interactions: [
      { action: 'type', selector: 'input', value: 'IN' }
    ],
    assertions: [
      { expectCount: { selector: 'li', count: 3 } },
      { action: 'type', selector: 'input', value: 'IN' },
      { expectCount: { selector: 'li', count: 1 } },
      { expectText: { selector: 'li', includes: 'Pinia' } },
      { action: 'type', selector: 'input', value: '' },
      { expectCount: { selector: 'li', count: 3 } }
    ],
    hint: 'Filter titles inside computed(() => titles.filter(... query.value.toLowerCase())).'
  },
  'vue::Handle navigation between detail records': {
    language: 'Vue',
    framework: 'vue',
    title: 'Handle navigation between detail records',
    task: 'Compute selected from route.params.id and render selected?.title ?? "Course unavailable".',
    starter: '<script setup>\nimport { computed } from "vue";\nconst courses = [{ id: "vue", title: "Vue" }, { id: "css", title: "CSS" }];\nconst route = useRoute();\nconst selected = computed(() => courses[0]);\n</script>\n<h1>{{ selected?.title ?? "Course unavailable" }}</h1>',
    solution: '<script setup>\nimport { computed } from "vue";\nconst courses = [{ id: "vue", title: "Vue" }, { id: "css", title: "CSS" }];\nconst route = useRoute();\nconst selected = computed(() => courses.find(c => c.id === route.params.id));\n</script>\n<h1>{{ selected?.title ?? "Course unavailable" }}</h1>',
    interactions: [
      { action: 'route', path: '/courses/css' }
    ],
    assertions: [
      { action: 'route', path: '/courses/vue' },
      { expectText: { selector: 'h1', includes: 'Vue' } },
      { action: 'route', path: '/courses/css' },
      { expectText: { selector: 'h1', includes: 'CSS' } },
      { action: 'route', path: '/courses/unknown' },
      { expectText: { selector: 'h1', includes: 'Course unavailable' } }
    ],
    hint: 'Use courses.find(c => c.id === route.params.id) inside computed().'
  },

  // Svelte (3)
  'svelte::Derive a live total in Svelte': {
    language: 'Svelte',
    framework: 'svelte',
    title: 'Derive a live total in Svelte',
    task: 'Use $state for seats and price, and $derived(seats * price) so clicking Add seat updates Total: 50 to Total: 75.',
    starter: '<script>\n  let seats = $state(2);\n  let price = $state(25);\n  let total = 50;\n</script>\n\n<button onclick={() => seats += 1}>Add seat</button>\n<p>Total: {total}</p>',
    solution: '<script>\n  let seats = $state(2);\n  let price = $state(25);\n  let total = $derived(seats * price);\n</script>\n\n<button onclick={() => seats += 1}>Add seat</button>\n<p>Total: {total}</p>',
    interactions: [
      { action: 'click', selector: 'button' }
    ],
    assertions: [
      { expectText: { selector: 'p', includes: 'Total: 50' } },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'p', includes: 'Total: 75' } }
    ],
    hint: 'Declare let total = $derived(seats * price); so Svelte recomputes it when seats or price changes.'
  },
  'svelte::Bind a numeric input': {
    language: 'Svelte',
    framework: 'svelte',
    title: 'Bind a numeric input',
    task: 'Add a $derived total using (seats ?? 0) * price so 3 renders 75 and clearing the field renders 0.',
    starter: '<script>\n  let seats = $state(1);\n  let price = $state(25);\n  let total = $derived(seats * price);\n</script>\n<label>Seats <input type="number" min="0" bind:value={seats}></label>\n<p>Total: {total}</p>',
    solution: '<script>\n  let seats = $state(1);\n  let price = $state(25);\n  let total = $derived((seats ?? 0) * price);\n</script>\n<label>Seats <input type="number" min="0" bind:value={seats}></label>\n<p>Total: {total}</p>',
    interactions: [
      { action: 'type', selector: 'input', value: '3' }
    ],
    assertions: [
      { action: 'type', selector: 'input', value: '3' },
      { expectText: { selector: 'p', includes: 'Total: 75' } },
      { action: 'type', selector: 'input', value: '' },
      { expectText: { selector: 'p', includes: 'Total: 0' } }
    ],
    hint: 'Coalesce null seats with (seats ?? 0) inside $derived.'
  },
  'svelte::Load a record from a SvelteKit route': {
    language: 'Svelte',
    framework: 'svelte',
    title: 'Load a record from a SvelteKit route',
    task: 'Implement load({ params }) returning { course } for "css" and throwing error(404, "Course unavailable") otherwise.',
    starter: '// src/routes/courses/[slug]/+page.js\nconst catalog = { css: { title: "CSS Grid" } };\nexport function load({ params }) {\n  return { course: { title: "Unknown" } };\n}\n// +page.svelte\n<script>let { data } = $props();</script>\n<h1>{data.course.title}</h1>',
    solution: '// src/routes/courses/[slug]/+page.js\nimport { error } from "@sveltejs/kit";\nconst catalog = { css: { title: "CSS Grid" } };\nexport function load({ params }) {\n  if (!Object.hasOwn(catalog, params.slug)) error(404, "Course unavailable");\n  return { course: catalog[params.slug] };\n}\n// +page.svelte\n<script>let { data } = $props();</script>\n<h1>{data.course.title}</h1>',
    interactions: [
      { action: 'route', path: '/courses/css' }
    ],
    assertions: [
      { action: 'route', path: '/courses/css' },
      { expectText: { selector: 'h1', includes: 'CSS Grid' } },
      { action: 'route', path: '/courses/unknown' },
      { expectText: { selector: '#fw-root', includes: '404' } }
    ],
    hint: 'Check Object.hasOwn(catalog, params.slug) and call error(404, "Course unavailable") when absent.'
  },

  // SolidJS (3)
  'solidjs::Read a signal inside a memo': {
    language: 'SolidJS',
    framework: 'solid',
    title: 'Read a signal inside a memo',
    task: 'Read query() inside createMemo so setQuery("c") produces ["CSS", "React"].',
    starter: 'const [query, setQuery] = createSignal("");\nconst titles = ["HTML", "CSS", "React"];\nconst current = query();\nconst matches = createMemo(() => titles.filter(t => t.toLowerCase().includes(current.toLowerCase())));\nsetQuery("c");\nconsole.log(JSON.stringify(matches()));',
    solution: 'const [query, setQuery] = createSignal("");\nconst titles = ["HTML", "CSS", "React"];\nconst matches = createMemo(() =>\n  titles.filter(t => t.toLowerCase().includes(query().toLowerCase()))\n);\nsetQuery("c");\nconsole.log(JSON.stringify(matches()));',
    assertions: [
      { expectText: { selector: '#fw-root', includes: '["CSS","React"]' } }
    ],
    hint: 'Call query() inside the createMemo callback instead of reading it once outside.'
  },
  'solidjs::Keep a conditional empty state reactive': {
    language: 'SolidJS',
    framework: 'solid',
    title: 'Keep a conditional empty state reactive',
    task: 'Bind onInput to setQuery, render <Show when={matches().length} fallback={<p>No matches</p>}>, and map rows with <For>.',
    starter: 'const [query, setQuery] = createSignal("");\nconst titles = ["CSS", "Solid"];\nconst matches = createMemo(() => titles.filter(t => t.toLowerCase().includes(query().toLowerCase())));\nreturn <><input aria-label="Search" /><ul><For each={matches()}>{t => <li>{t}</li>}</For></ul></>;',
    solution: 'const [query, setQuery] = createSignal("");\nconst titles = ["CSS", "Solid"];\nconst matches = createMemo(() => titles.filter(t => t.toLowerCase().includes(query().toLowerCase())));\nreturn <><input aria-label="Search" onInput={e => setQuery(e.currentTarget.value)} />\n  <Show when={matches().length} fallback={<p>No matches</p>}>\n    <ul><For each={matches()}>{t => <li>{t}</li>}</For></ul>\n  </Show></>;',
    interactions: [
      { action: 'type', selector: 'input', value: 'zzz' }
    ],
    assertions: [
      { expectCount: { selector: 'li', count: 2 } },
      { action: 'type', selector: 'input', value: 'zzz' },
      { expectText: { selector: 'p', includes: 'No matches' } },
      { action: 'type', selector: 'input', value: '' },
      { expectCount: { selector: 'li', count: 2 } }
    ],
    hint: 'Wrap <ul> in <Show when={matches().length} fallback={<p>No matches</p>}> and bind onInput.'
  },
  'solidjs::Find a lost reactive read': {
    language: 'SolidJS',
    framework: 'solid',
    title: 'Find a lost reactive read',
    task: 'Move the seats() read inside createMemo and add a price signal (30) so setSeats(4) updates total() from 60 to 120.',
    starter: 'const [seats, setSeats] = createSignal(2);\nconst snapshot = seats();\nconst total = createMemo(() => snapshot * 30);\nsetSeats(4);\nconsole.log(total());',
    solution: 'const [seats, setSeats] = createSignal(2);\nconst [price, setPrice] = createSignal(30);\nconst total = createMemo(() => seats() * price());\nsetSeats(4);\nconsole.log(total());',
    assertions: [
      { expectText: { selector: '#fw-root', includes: '120' } }
    ],
    hint: 'Read seats() * price() directly inside createMemo(() => ...).'
  },

  // Lit (3)
  'lit::Make a custom element update': {
    language: 'Lit',
    framework: 'lit',
    title: 'Make a custom element update',
    task: 'Start <seat-count seats="4"> so one click updates the rendered button text to "Seats: 5".',
    starter: 'import { LitElement, html } from "lit";\nclass SeatCount extends LitElement {\n  static properties = { seats: { type: Number } };\n  constructor() { super(); this.seats = 4; }\n  render() {\n    return html`<button>Seats: ${this.seats}</button>`;\n  }\n}\ncustomElements.define("seat-count", SeatCount);',
    solution: 'import { LitElement, html } from "lit";\nclass SeatCount extends LitElement {\n  static properties = { seats: { type: Number } };\n  constructor() { super(); this.seats = 4; }\n  render() {\n    return html`<button @click=${() => this.seats++}>Seats: ${this.seats}</button>`;\n  }\n}\ncustomElements.define("seat-count", SeatCount);',
    interactions: [
      { action: 'click', selector: 'button' }
    ],
    assertions: [
      { expectText: { selector: 'button', includes: 'Seats: 4' } },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'button', includes: 'Seats: 5' } }
    ],
    hint: 'Bind @click=${() => this.seats++} on the <button>.'
  },
  'lit::Observe a custom element\u2019s event': {
    language: 'Lit',
    framework: 'lit',
    title: 'Observe a custom element\u2019s event',
    task: 'Dispatch a bubbling, composed "seat-change" CustomEvent with detail: { seats: this.seats } when clicked.',
    starter: 'import { LitElement, html } from "lit";\nclass SeatCount extends LitElement {\n  static properties = { seats: { type: Number } };\n  constructor() { super(); this.seats = 1; }\n  increment() {\n    this.seats += 1;\n  }\n  render() {\n    return html`<button @click=${() => this.increment()}>Seats: ${this.seats}</button>`;\n  }\n}\ncustomElements.define("seat-count", SeatCount);',
    solution: 'import { LitElement, html } from "lit";\nclass SeatCount extends LitElement {\n  static properties = { seats: { type: Number } };\n  constructor() { super(); this.seats = 1; }\n  increment() {\n    this.seats += 1;\n    this.dispatchEvent(new CustomEvent("seat-change", {\n      detail: { seats: this.seats }, bubbles: true, composed: true\n    }));\n  }\n  render() {\n    return html`<button @click=${() => this.increment()}>Seats: ${this.seats}</button>`;\n  }\n}\ncustomElements.define("seat-count", SeatCount);',
    interactions: [
      { action: 'click', selector: 'button' },
      { action: 'click', selector: 'button' }
    ],
    assertions: [
      { action: 'click', selector: 'button' },
      { expectEvent: { type: 'seat-change', detail: { seats: 2 } } },
      { action: 'click', selector: 'button' },
      { expectEvent: { type: 'seat-change', detail: { seats: 3 } } }
    ],
    hint: 'Call this.dispatchEvent(new CustomEvent("seat-change", { detail: { seats: this.seats }, bubbles: true, composed: true })).'
  },
  'lit::Expose a styling contract': {
    language: 'Lit',
    framework: 'lit',
    title: 'Expose a styling contract',
    task: 'Use var(--seat-accent, purple) in static styles and pass style="--seat-accent: teal" on the second <seat-count>.',
    starter: 'import { LitElement, html, css } from "lit";\nclass SeatCount extends LitElement {\n  static styles = css`button { background: purple; color: white; }`;\n  render() { return html`<button>Seats: 1</button>`; }\n}\ncustomElements.define("seat-count", SeatCount);\n// Host markup:\n// <seat-count></seat-count>\n// <seat-count style="--seat-accent: teal"></seat-count>',
    solution: 'import { LitElement, html, css } from "lit";\nclass SeatCount extends LitElement {\n  static styles = css`button { background: var(--seat-accent, purple); color: white; }`;\n  render() { return html`<button>Seats: 1</button>`; }\n}\ncustomElements.define("seat-count", SeatCount);\n// Host markup:\n// <seat-count></seat-count>\n// <seat-count style="--seat-accent: teal"></seat-count>',
    assertions: [
      { expectCount: { selector: 'seat-count', count: 2 } },
      { expectText: { selector: '#fw-root', includes: 'purple' } },
      { expectText: { selector: '#fw-root', includes: 'teal' } }
    ],
    hint: 'Replace hardcoded purple with var(--seat-accent, purple) in static styles.'
  },

  // Web Frameworks Seminar (3)
  'web-frameworks-seminar::Compare how two buttons update': {
    language: 'Frameworks Seminar',
    framework: 'framework',
    title: 'Compare how two buttons update',
    task: 'Wire both the React counter and Svelte 5 $state counter so clicking either increments its own displayed count.',
    starter: '// mode: counters\n// React, inside a component\nconst reactInitial = 0;\nconst reactStep = 0;\n// Svelte 5 component\nconst svelteInitial = 0;\nconst svelteStep = 0;',
    solution: '// mode: counters\n// React, inside a component\nconst reactInitial = 0;\nconst reactStep = 1;\n// Svelte 5 component\nconst svelteInitial = 0;\nconst svelteStep = 1;',
    interactions: [
      { action: 'click', selector: '[data-framework="react"] button' },
      { action: 'click', selector: '[data-framework="svelte"] button' }
    ],
    assertions: [
      { expectText: { selector: '[data-framework="react"]', includes: 'React: 0' } },
      { expectText: { selector: '[data-framework="svelte"]', includes: 'Svelte: 0' } },
      { action: 'click', selector: '[data-framework="react"] button' },
      { action: 'click', selector: '[data-framework="svelte"] button' },
      { expectText: { selector: '[data-framework="react"]', includes: 'React: 1' } },
      { expectText: { selector: '[data-framework="svelte"]', includes: 'Svelte: 1' } }
    ],
    hint: 'Set both reactStep and svelteStep to 1.'
  },
  'web-frameworks-seminar::Compare form binding across frameworks': {
    language: 'Frameworks Seminar',
    framework: 'framework',
    title: 'Compare form binding across frameworks',
    task: 'Compare Angular signal input binding with Vue ref + v-model so typing or clearing updates both outputs.',
    starter: '// mode: binding\nconst initialTitle = "";\nconst mirrorVue = false;',
    solution: '// mode: binding\nconst initialTitle = "";\nconst mirrorVue = true;',
    interactions: [
      { action: 'type', selector: '[data-framework="angular"] input', value: 'Svelte' },
      { action: 'type', selector: '[data-framework="vue"] input', value: 'Vue' }
    ],
    assertions: [
      { action: 'type', selector: '[data-framework="angular"] input', value: 'Svelte' },
      { expectText: { selector: '[data-framework="angular"] p', includes: 'Svelte' } },
      { action: 'type', selector: '[data-framework="vue"] input', value: 'Vue' },
      { expectText: { selector: '[data-framework="vue"] p', includes: 'Vue' } }
    ],
    hint: 'Enable mirrorVue = true so Vue v-model updates its paired paragraph on input.'
  },
  'web-frameworks-seminar::Run a framework decision exercise': {
    language: 'Frameworks Seminar',
    framework: 'framework',
    title: 'Run a framework decision exercise',
    task: 'Key rows by stable ID rather than index so typing a note in the Vue row and sorting moves the note with Vue.',
    starter: '// mode: decision\nconst keyById = false;\nconst items = [{ id: 7, title: "Vue" }, { id: 3, title: "Angular" }];',
    solution: '// mode: decision\nconst keyById = true;\nconst items = [{ id: 7, title: "Vue" }, { id: 3, title: "Angular" }];',
    interactions: [
      { action: 'type', selector: 'input[data-row="Vue"]', value: 'keep note' },
      { action: 'click', selector: '[data-action="sort"]' }
    ],
    assertions: [
      { action: 'type', selector: 'input[data-row="Vue"]', value: 'keep note' },
      { action: 'click', selector: '[data-action="sort"]' },
      { expectText: { selector: 'li:first-child', includes: 'Angular' } },
      { expectText: { selector: 'li:last-child', includes: 'keep note' } }
    ],
    hint: 'Set keyById = true so sorting preserves row notes by id instead of array position.'
  }
};

function frameworkLab(courseSlug, title) {
  const exactKey = `${courseSlug}::${title}`;
  if (Object.hasOwn(frameworkExercises, exactKey)) return frameworkExercises[exactKey];
  const normalizedTitle = String(title || '').replace(/[\u2018\u2019]/g, "'");
  for (const [k, v] of Object.entries(frameworkExercises)) {
    if (k.startsWith(courseSlug + '::') && k.slice(courseSlug.length + 2).replace(/[\u2018\u2019]/g, "'") === normalizedTitle) {
      return v;
    }
  }
  return null;
}

function stripTsSyntax(code) {
  return String(code || '')
    .replace(/^\s*import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, '')
    .replace(/\b(?:private|public|protected)\s+/g, '')
    .replace(/\breadonly\s+/g, '')
    .replace(/\b(signal|computed)\s*<[^>]+>\s*\(/g, '$1(')
    .replace(/(\w+)\s*:\s*(?:readonly\s+)?(?:string|number|boolean|unknown|any|void|never)(?:\[\])?/g, '$1')
    .replace(/\bexport\s+default\s+/g, '')
    .replace(/\bexport\s+(?=function|const|let|class)/g, '');
}

function transpileSimpleJsx(code) {
  const src = String(code || '');
  let i = 0;

  function skipWs() {
    while (i < src.length && /\s/.test(src[i])) i++;
  }

  function readQuoted(q) {
    let out = q;
    i++;
    while (i < src.length) {
      const ch = src[i++];
      out += ch;
      if (ch === '\\' && i < src.length) out += src[i++];
      else if (ch === q) break;
    }
    return out;
  }

  function readBracedExpr() {
    i++; // skip {
    let out = '';
    let depth = 1;
    while (i < src.length && depth > 0) {
      const ch = src[i];
      if (ch === '"' || ch === "'" || ch === '`') {
        out += readQuoted(ch);
      } else if (ch === '{') {
        depth++;
        out += ch;
        i++;
      } else if (ch === '}') {
        depth--;
        if (depth === 0) { i++; break; }
        out += ch;
        i++;
      } else if (ch === '<' && looksLikeJsxStart(i)) {
        out += readJsxElement();
      } else {
        out += ch;
        i++;
      }
    }
    return out.trim();
  }

  function looksLikeJsxStart(pos) {
    if (src[pos] !== '<') return false;
    const after = src.slice(pos + 1);
    if (/^>/.test(after)) return true;
    if (/^[A-Za-z_][\w.]*(?:\s|>|\/)/.test(after)) {
      let prevIdx = pos - 1;
      while (prevIdx >= 0 && /\s/.test(src[prevIdx])) prevIdx--;
      const prev = prevIdx >= 0 ? src[prevIdx] : '';
      const isArrow = prev === '>' && prevIdx > 0 && src[prevIdx - 1] === '=';
      if (!prev || isArrow || /[(,=:[!&|?{};\n]/.test(prev) || /\breturn$/.test(src.slice(0, prevIdx + 1))) {
        return true;
      }
    }
    return false;
  }

  function readJsxElement() {
    i++; // skip <
    if (src[i] === '>') {
      i++; // fragment <>
      const children = readJsxChildren('');
      return `__h("__fragment", null${children.length ? ', ' + children.join(', ') : ''})`;
    }
    const tagMatch = src.slice(i).match(/^([A-Za-z_][\w.-]*)/);
    if (!tagMatch) return '<';
    const tag = tagMatch[1];
    i += tag.length;

    const props = [];
    while (i < src.length) {
      skipWs();
      if (src[i] === '/' && src[i + 1] === '>') {
        i += 2;
        const tagExpr = /^[A-Z]/.test(tag) ? tag : JSON.stringify(tag);
        const propsExpr = props.length ? `{ ${props.join(', ')} }` : 'null';
        return `__h(${tagExpr}, ${propsExpr})`;
      }
      if (src[i] === '>') {
        i++;
        break;
      }
      const attrMatch = src.slice(i).match(/^([A-Za-z_][\w:-]*)/);
      if (!attrMatch) { i++; continue; }
      const attr = attrMatch[1];
      i += attr.length;
      skipWs();
      if (src[i] === '=') {
        i++;
        skipWs();
        if (src[i] === '"' || src[i] === "'") {
          props.push(`${JSON.stringify(attr)}: ${readQuoted(src[i])}`);
        } else if (src[i] === '{') {
          props.push(`${JSON.stringify(attr)}: ${readBracedExpr()}`);
        }
      } else {
        props.push(`${JSON.stringify(attr)}: true`);
      }
    }

    const children = readJsxChildren(tag);
    const tagExpr = /^[A-Z]/.test(tag) ? tag : JSON.stringify(tag);
    const propsExpr = props.length ? `{ ${props.join(', ')} }` : 'null';
    return `__h(${tagExpr}, ${propsExpr}${children.length ? ', ' + children.join(', ') : ''})`;
  }

  function readJsxChildren(closingTag) {
    const children = [];
    while (i < src.length) {
      if (closingTag === '' && src[i] === '<' && src[i + 1] === '/' && src[i + 2] === '>') {
        i += 3;
        break;
      }
      if (closingTag && src.slice(i, i + closingTag.length + 3) === `</${closingTag}>`) {
        i += closingTag.length + 3;
        break;
      }
      if (src[i] === '<' && src[i + 1] !== '/') {
        children.push(readJsxElement());
      } else if (src[i] === '{') {
        const expr = readBracedExpr();
        if (expr) children.push(expr);
      } else {
        let text = '';
        while (i < src.length && src[i] !== '<' && src[i] !== '{') {
          text += src[i++];
        }
        const cleaned = text.replace(/\s+/g, ' ');
        if (cleaned.trim()) children.push(JSON.stringify(cleaned.trim()));
      }
    }
    return children;
  }

  let out = '';
  while (i < src.length) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      out += readQuoted(ch);
    } else if (ch === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') out += src[i++];
    } else if (ch === '<' && looksLikeJsxStart(i)) {
      out += readJsxElement();
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

function transformFrameworkSource(framework, source) {
  const src = String(source || '');
  const label = frameworkRuntimeLabel(framework);

  if (framework === 'angular') {
    const templateLines = [];
    const codeLines = [];
    let braceDepth = 0;
    let inTemplateBlock = false;
    for (const line of src.split(/\r?\n/)) {
      const commentTemplate = line.match(/^\s*\/\/\s*(?:In the component template:|Template:)\s*(.*)$/i);
      if (commentTemplate) {
        if (commentTemplate[1].trim()) templateLines.push(commentTemplate[1].trim());
        continue;
      }
      const commentedMarkup = line.match(/^\s*\/\/\s*(<.*|@(?:for|if|empty|else)\b.*|\}.*)$/);
      if (commentedMarkup) {
        templateLines.push(commentedMarkup[1]);
        continue;
      }
      if (braceDepth === 0 && (inTemplateBlock || /^\s*(?:<(?!\/?(?:script|style)\b)[A-Za-z!]|@(?:if|for)\b)/.test(line))) {
        templateLines.push(line);
        if (/^\s*@(?:if|for|else|empty)\b/.test(line) && line.includes('{') && !line.includes('}')) inTemplateBlock = true;
        if (inTemplateBlock && line.includes('}')) inTemplateBlock = false;
        continue;
      }
      for (const ch of line) {
        if (ch === '{') braceDepth++;
        else if (ch === '}' && braceDepth > 0) braceDepth--;
      }
      codeLines.push(line);
    }
    let body = stripTsSyntax(codeLines.join('\n'));
    const declNames = [...body.matchAll(/\b(?:const|let|var|function)\s+(\w+)/g)].map(m => m[1]);
    const lines = body.split(/\r?\n/).map(line => {
      const fieldMatch = line.match(/^(\s*)([A-Za-z_]\w*)\s*=\s*(.+)$/);
      if (fieldMatch && !/^(?:const|let|var|return|if|else|for|while)\b/.test(fieldMatch[2]) && !declNames.includes(fieldMatch[2])) {
        declNames.push(fieldMatch[2]);
        return `${fieldMatch[1]}const ${fieldMatch[2]} = ${fieldMatch[3]}`;
      }
      const methodMatch = line.match(/^(\s*)([A-Za-z_]\w*)\s*\(([^)]*)\)\s*\{/);
      if (methodMatch && !/^(?:if|for|while|switch|catch|function)\b/.test(methodMatch[2])) {
        declNames.push(methodMatch[2]);
        return `${methodMatch[1]}function ${methodMatch[2]}(${methodMatch[3]}) {`;
      }
      return line;
    });
    body = lines.join('\n').replace(/\bthis\.([A-Za-z_]\w*)/g, '$1');
    const exposed = [...new Set(declNames)];
    const template = templateLines.join('\n');
    const scopeObj = `{ ${exposed.map(n => `${n}: typeof ${n} !== "undefined" ? ${n} : undefined`).join(', ')} }`;
    const code = `${body}\n__rt.renderAngular(${scopeObj}, ${JSON.stringify(template)});`;
    return { framework, label, code, template };
  }

  if (framework === 'vue') {
    const scriptMatch = src.match(/<script(?:\s+setup)?>([\s\S]*?)<\/script>/i);
    const tplMatch = src.match(/<template>([\s\S]*?)<\/template>/i);
    let scriptBody = '';
    let template = '';
    if (scriptMatch) {
      scriptBody = stripTsSyntax(scriptMatch[1]);
      template = tplMatch
        ? tplMatch[1].trim()
        : src.replace(scriptMatch[0], '').replace(/<\/?template>/gi, '').trim();
    } else {
      const lines = src.split(/\r?\n/);
      const codeOnly = [];
      const tplLines = [];
      let inTpl = false;
      for (const line of lines) {
        const tplMarker = line.match(/^\s*\/\/\s*(?:In the template:|Template:)\s*(.*)$/i);
        if (tplMarker) {
          inTpl = true;
          if (tplMarker[1].trim()) tplLines.push(tplMarker[1].trim());
          continue;
        }
        const tplComment = inTpl && line.match(/^\s*\/\/\s*(.*)$/);
        if (tplComment) {
          tplLines.push(tplComment[1]);
          continue;
        }
        inTpl = false;
        codeOnly.push(line);
      }
      scriptBody = stripTsSyntax(codeOnly.join('\n'));
      template = tplMatch ? tplMatch[1].trim() : tplLines.join('\n');
    }
    const declNames = [...scriptBody.matchAll(/\b(?:const|let|var|function)\s+(\w+)/g)].map(m => m[1]);
    const exposed = [...new Set(declNames)];
    const scopeObj = `{ ${exposed.map(n => `${n}: typeof ${n} !== "undefined" ? ${n} : undefined`).join(', ')} }`;
    const code = `${scriptBody}\n__rt.renderVue(${scopeObj}, ${JSON.stringify(template)});`;
    return { framework, label, code, template };
  }

  if (framework === 'svelte') {
    const routeSplit = src.match(/\/\/\s*\+page\.svelte\b/i);
    if (routeSplit) {
      const loaderPart = stripTsSyntax(src.slice(0, routeSplit.index)).replace(/\/\/[^\n]*/g, '');
      const pagePart = src.slice(routeSplit.index + routeSplit[0].length);
      const pageScriptMatch = pagePart.match(/<script>([\s\S]*?)<\/script>/i);
      const pageTemplate = pageScriptMatch ? pagePart.replace(pageScriptMatch[0], '').trim() : pagePart.trim();
      const code = `${loaderPart}\n__rt.renderSvelteRoute(typeof load === "function" ? load : null, ${JSON.stringify(pageTemplate)});`;
      return { framework, label, code, template: pageTemplate };
    }
    const scriptMatch = src.match(/<script>([\s\S]*?)<\/script>/i);
    let scriptBody = '';
    let template = '';
    if (scriptMatch) {
      scriptBody = scriptMatch[1];
      template = src.replace(scriptMatch[0], '').trim();
    } else {
      const svelteTplLines = [];
      const svelteCodeLines = [];
      for (const line of src.split(/\r?\n/)) {
        if (/^\s*</.test(line) || /^\s*\{\s*[#:/]/.test(line)) svelteTplLines.push(line);
        else svelteCodeLines.push(line);
      }
      scriptBody = svelteCodeLines.join('\n');
      template = svelteTplLines.join('\n');
    }
    const stateVars = [...scriptBody.matchAll(/\blet\s+(\w+)\s*=\s*\$state\s*\(/g)].map(m => m[1]);
    const derivedVars = [...scriptBody.matchAll(/\blet\s+(\w+)\s*=\s*\$derived(?:\.by)?\s*\(/g)].map(m => m[1]);
    const fnNames = [...scriptBody.matchAll(/\bfunction\s+(\w+)/g)].map(m => m[1]);
    const rewriteRuneCall = (text, kind, builder) => {
      let out = '', idx = 0;
      const re = new RegExp(`\\blet\\s+(\\w+)\\s*=\\s*\\$${kind}(?:\\.by)?\\s*\\(`, 'g');
      let m;
      while ((m = re.exec(text))) {
        out += text.slice(idx, m.index);
        let p = re.lastIndex, depth = 1;
        while (p < text.length && depth > 0) {
          const ch = text[p++];
          if (ch === '"' || ch === "'" || ch === '`') {
            while (p < text.length) {
              const qch = text[p++];
              if (qch === '\\') { p++; continue; }
              if (qch === ch) break;
            }
          } else if (ch === '(') depth++;
          else if (ch === ')') depth--;
        }
        const inner = text.slice(re.lastIndex, p - 1).trim();
        out += builder(m[1], inner);
        idx = p;
        if (text[idx] === ';') idx++;
        re.lastIndex = idx;
      }
      return out + text.slice(idx);
    };
    scriptBody = rewriteRuneCall(scriptBody, 'state', (name, inner) => `const __s_${name} = __rt.state(${inner});`);
    scriptBody = rewriteRuneCall(scriptBody, 'derived', (name, inner) => {
      let rewritten = inner;
      for (const sv of stateVars) rewritten = rewritten.replace(new RegExp(`\\b${sv}\\b`, 'g'), `__s_${sv}.value`);
      for (const dv of derivedVars) rewritten = rewritten.replace(new RegExp(`\\b${dv}\\b`, 'g'), `__d_${dv}.value`);
      return `const __d_${name} = __rt.derived(function(){ return (${rewritten}); });`;
    });
    for (const sv of stateVars) scriptBody = scriptBody.replace(new RegExp(`\\b${sv}\\b`, 'g'), `__s_${sv}.value`);
    const svelteFnsObj = `{ ${fnNames.map(n => `${JSON.stringify(n)}: typeof ${n} === "function" ? ${n} : undefined`).join(', ')} }`;
    const code = `${scriptBody}\n__rt.renderSvelte({ stateVars: { ${stateVars.map(v => `${JSON.stringify(v)}: __s_${v}`).join(', ')} }, derivedVars: { ${derivedVars.map(v => `${JSON.stringify(v)}: __d_${v}`).join(', ')} }, fns: ${svelteFnsObj} }, ${JSON.stringify(template)});`;
    return { framework, label, code, template };
  }

  if (framework === 'solid') {
    const stripped = stripTsSyntax(src);
    const hasReturnJsx = /\breturn\s*</.test(stripped);
    const transpiled = transpileSimpleJsx(stripped);
    const code = hasReturnJsx
      ? `__rt.renderSolid(function(){ ${transpiled} });`
      : `${transpiled}\n__rt.renderSolidLogs();`;
    return { framework, label, code, template: '' };
  }

  if (framework === 'lit') {
    const hostLines = [];
    const codeLines = [];
    let inHost = false;
    for (const line of src.split(/\r?\n/)) {
      if (/^\s*\/\/\s*Host markup:/i.test(line)) { inHost = true; continue; }
      if (inHost) {
        const m = line.match(/^\s*\/\/\s*(.*)$/);
        if (m) { hostLines.push(m[1]); continue; }
        inHost = false;
      }
      codeLines.push(line);
    }
    const body = stripTsSyntax(codeLines.join('\n'))
      .replace(/\bstatic\s+styles\s*=\s*css`[\s\S]*?`;?/g, '')
      .replace(/\bstatic\s+(\w+)\s*=\s*([^;]+);/g, '');
    const clsMatch = body.match(/class\s+(\w+)\s+extends\s+LitElement/);
    const defMatch = body.match(/customElements\.define\s*\(\s*["']([^"']+)["']\s*,\s*(\w+)/);
    const propsMatch = src.match(/static\s+properties\s*=\s*([\s\S]*?);/);
    const stylesMatch = src.match(/static\s+styles\s*=\s*css`([\s\S]*?)`;/);
    const tag = defMatch?.[1] || 'seat-count';
    const clsName = clsMatch?.[1] || defMatch?.[2] || 'SeatCount';
    const hostMarkup = hostLines.join('\n') || `<${tag}></${tag}>`;
    const code = `${body}
if (typeof ${clsName} === "function") {
  ${clsName}.properties = ${propsMatch ? propsMatch[1] : '{}'};
  ${clsName}.styles = ${stylesMatch ? JSON.stringify(stylesMatch[1]) : '""'};
  __rt.defineLit(${JSON.stringify(tag)}, ${clsName});
}
__rt.renderLit(${JSON.stringify(tag)}, ${JSON.stringify(hostMarkup)});`;
    return { framework, label, code, template: hostMarkup };
  }

  // Web Frameworks Seminar ('framework')
  const code = `${stripTsSyntax(src)}\n__rt.renderSeminar({ reactInitial: typeof reactInitial !== "undefined" ? reactInitial : 0, reactStep: typeof reactStep !== "undefined" ? reactStep : 1, svelteInitial: typeof svelteInitial !== "undefined" ? svelteInitial : 0, svelteStep: typeof svelteStep !== "undefined" ? svelteStep : 1, mirrorVue: typeof mirrorVue !== "undefined" ? mirrorVue : true, keyById: typeof keyById !== "undefined" ? keyById : true, items: typeof items !== "undefined" ? items : [{ id: 7, title: "Vue" }, { id: 3, title: "Angular" }] }, ${JSON.stringify(src)});`;
  return { framework, label, code, template: '' };
}

function createFrameworkMicroRuntime(framework, mountNode, logFn, eventSink) {
  var logs = [];
  var events = [];
  var currentTracker = null;
  var currentRoute = { params: { id: "vue", slug: "css" } };
  var currentRerender = function () {};

  function notifyLog(args) {
    var msg = args.map(function (a) { return typeof a === "string" ? a : JSON.stringify(a); }).join(" ");
    logs.push(msg);
    if (logFn) logFn(msg);
  }

  function escapeStr(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setOutput(htmlStr) {
    mountNode.innerHTML = htmlStr;
  }

  // --- Angular Signals ---
  function signal(initial) {
    var value = initial;
    var subs = new Set();
    function read() {
      if (currentTracker) currentTracker.add(read);
      return value;
    }
    read._subs = subs;
    read.set = function (next) {
      if (!Object.is(value, next)) {
        value = next;
        subs.forEach(function (fn) { fn(); });
        currentRerender();
      }
    };
    read.update = function (updater) {
      read.set(updater(value));
    };
    read.asReadonly = function () {
      return function readonlySignal() { return read(); };
    };
    return read;
  }

  function computed(fn) {
    var cached;
    var dirty = true;
    var tracked = new Set();
    function markDirty() { dirty = true; }
    function recompute() {
      tracked.forEach(function (sig) { if (sig._subs) sig._subs.delete(markDirty); });
      tracked.clear();
      var prev = currentTracker;
      currentTracker = tracked;
      try {
        cached = fn();
      } finally {
        currentTracker = prev;
      }
      tracked.forEach(function (sig) { if (sig._subs) sig._subs.add(markDirty); });
      dirty = false;
    }
    return function readComputed() {
      if (dirty) recompute();
      if (currentTracker) {
        tracked.forEach(function (sig) { currentTracker.add(sig); });
      }
      return cached;
    };
  }

  // --- Vue Reactivity & Pinia & Router ---
  function ref(initial) {
    var val = initial;
    return {
      __isRef: true,
      get value() { return val; },
      set value(next) { val = next; currentRerender(); }
    };
  }
  function vueComputed(fn) {
    return {
      __isRef: true,
      get value() { return fn(); }
    };
  }
  var piniaStores = new Map();
  function defineStore(id, opts) {
    return function useStore() {
      if (piniaStores.has(id)) return piniaStores.get(id);
      var stateObj = typeof opts.state === "function" ? opts.state() : {};
      var store = {};
      Object.keys(stateObj).forEach(function (k) {
        Object.defineProperty(store, k, {
          enumerable: true,
          get: function () { return stateObj[k]; },
          set: function (v) { stateObj[k] = v; }
        });
      });
      if (opts.getters) {
        Object.keys(opts.getters).forEach(function (gk) {
          Object.defineProperty(store, gk, {
            enumerable: true,
            get: function () { return opts.getters[gk](stateObj); }
          });
        });
      }
      if (opts.actions) {
        Object.keys(opts.actions).forEach(function (ak) {
          store[ak] = function () {
            var res = opts.actions[ak].apply(store, arguments);
            currentRerender();
            return res;
          };
        });
      }
      piniaStores.set(id, store);
      return store;
    };
  }
  function useRoute() {
    return currentRoute;
  }

  // --- Svelte 5 Runes ---
  function svelteState(init) {
    var val = init;
    return {
      get value() { return val; },
      set value(next) { val = next; currentRerender(); }
    };
  }
  function svelteDerived(fn) {
    return {
      get value() { return fn(); }
    };
  }
  function svelteError(status, message) {
    var err = new Error(status + ": " + message);
    err.status = status;
    err.body = { message: message };
    throw err;
  }

  // --- SolidJS Signals & JSX ---
  function createSignal(init) {
    var val = init;
    var subs = new Set();
    function get() {
      if (currentTracker) currentTracker.add(get);
      return val;
    }
    get._subs = subs;
    function set(next) {
      var resolved = typeof next === "function" ? next(val) : next;
      if (!Object.is(val, resolved)) {
        val = resolved;
        subs.forEach(function (fn) { fn(); });
        currentRerender();
      }
    }
    return [get, set];
  }
  var createMemo = computed;

  function h(type, props) {
    var children = [];
    for (var i = 2; i < arguments.length; i++) {
      var child = arguments[i];
      if (Array.isArray(child)) {
        for (var j = 0; j < child.length; j++) children.push(child[j]);
      } else {
        children.push(child);
      }
    }
    return { type: type, props: props || {}, children: children };
  }

  function Show(props) {
    var cond = typeof props.when === "function" ? props.when() : props.when;
    return cond ? props.children : (props.fallback || null);
  }

  function For(props) {
    var list = typeof props.each === "function" ? props.each() : (props.each || []);
    var fn = props.children && props.children[0];
    if (typeof fn !== "function") return null;
    return list.map(function (item, idx) { return fn(item, function () { return idx; }); });
  }

  function renderVNodeToHtml(node, handlers) {
    if (node == null || node === false || node === true) return "";
    if (Array.isArray(node)) return node.map(function (n) { return renderVNodeToHtml(n, handlers); }).join("");
    if (typeof node !== "object") return escapeStr(node);
    if (typeof node.type === "function") {
      var merged = Object.assign({}, node.props, { children: node.children });
      return renderVNodeToHtml(node.type(merged), handlers);
    }
    if (node.type === "__fragment") {
      return renderVNodeToHtml(node.children, handlers);
    }
    var tag = String(node.type);
    var attrs = [];
    Object.keys(node.props || {}).forEach(function (k) {
      var v = node.props[k];
      if (k === "onInput" && typeof v === "function") {
        var hid = "h" + handlers.length;
        handlers.push({ id: hid, event: "input", fn: v });
        attrs.push('data-fw-input="' + hid + '"');
      } else if (k === "onClick" && typeof v === "function") {
        var cid = "c" + handlers.length;
        handlers.push({ id: cid, event: "click", fn: v });
        attrs.push('data-fw-click="' + cid + '"');
      } else if (k !== "children" && v != null && v !== false) {
        attrs.push(escapeStr(k === "className" ? "class" : k) + '="' + escapeStr(v === true ? "" : v) + '"');
      }
    });
    var open = "<" + tag + (attrs.length ? " " + attrs.join(" ") : "") + ">";
    if (tag === "input") return open;
    return open + renderVNodeToHtml(node.children, handlers) + "</" + tag + ">";
  }

  // --- Lit Micro-runtime ---
  var litRegistry = new Map();
  function html(strings) {
    var values = [];
    for (var i = 1; i < arguments.length; i++) values.push(arguments[i]);
    return { strings: strings, values: values };
  }
  function css(strings) {
    var values = [];
    for (var i = 1; i < arguments.length; i++) values.push(arguments[i]);
    return strings.reduce(function (acc, s, i) { return acc + s + (i < values.length ? values[i] : ""); }, "");
  }
  function LitElement() {}
  LitElement.prototype.dispatchEvent = function (ev) {
    var rec = { type: ev.type, detail: ev.detail, bubbles: Boolean(ev.bubbles), composed: Boolean(ev.composed) };
    events.push(rec);
    if (eventSink) eventSink(rec);
    return true;
  };

  // --- Renderers for each framework ---
  function bindInteractiveDom(callbacks) {
    if (!mountNode._attachListeners) return;
    mountNode._attachListeners(callbacks);
  }

  // --- CSP-safe expression & template evaluator (zero eval / Function) ---
  function tokenizeExpr(src) {
    var tokens = [];
    var i = 0;
    while (i < src.length) {
      var ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '"' || ch === "'" || ch === '`') {
        var q = ch, s = ''; i++;
        while (i < src.length) {
          var c = src[i++];
          if (c === '\\' && i < src.length) {
            var esc = src[i++];
            s += esc === 'n' ? '\n' : esc === 't' ? '\t' : esc;
          } else if (c === q) break;
          else s += c;
        }
        tokens.push({ t: 'str', v: s }); continue;
      }
      if (/\d/.test(ch) || (ch === '.' && /\d/.test(src[i + 1] || ''))) {
        var numStr = '';
        while (i < src.length && /[\d.]/.test(src[i])) numStr += src[i++];
        tokens.push({ t: 'num', v: Number(numStr) }); continue;
      }
      if (/[A-Za-z_$]/.test(ch)) {
        var id = '';
        while (i < src.length && /[A-Za-z0-9_$]/.test(src[i])) id += src[i++];
        tokens.push({ t: 'id', v: id }); continue;
      }
      var three = src.slice(i, i + 3);
      if (three === '===' || three === '!==' || three === '...') {
        tokens.push({ t: 'op', v: three }); i += 3; continue;
      }
      var two = src.slice(i, i + 2);
      if (two === '&&' || two === '||' || two === '??' || two === '?.' || two === '<=' || two === '>=' || two === '==' || two === '!=' || two === '+=' || two === '-=' || two === '*=' || two === '++' || two === '--' || two === '=>') {
        tokens.push({ t: 'op', v: two }); i += 2; continue;
      }
      tokens.push({ t: 'op', v: ch }); i++;
    }
    return tokens;
  }

  function unwrapProxy(val) {
    return val && typeof val === 'object' && val.__isRef ? val.value : val;
  }

  function evalExpr(exprStr, env, opts) {
    var tokens = tokenizeExpr(String(exprStr || ''));
    if (!tokens.length) return undefined;
    var p = 0;
    var unwrap = Boolean(opts && opts.unwrapRefs);
    var peek = function () { return tokens[p] || null; };
    var take = function () { return tokens[p++] || null; };
    var matchOp = function (op) { var t = peek(); if (t && t.t === 'op' && t.v === op) { p++; return true; } return false; };

    function resolveIdent(name) {
      if (name === 'true') return true;
      if (name === 'false') return false;
      if (name === 'null') return null;
      if (name === 'undefined') return undefined;
      if (name === 'Math') return Math;
      if (name === 'Number') return Number;
      if (name === 'String') return String;
      if (name === 'Boolean') return Boolean;
      if (name === 'Array') return Array;
      if (name === 'Object') return Object;
      if (name === 'JSON') return JSON;
      if (env && Object.prototype.hasOwnProperty.call(env, name)) {
        var v = env[name];
        if (unwrap) return unwrapProxy(v);
        if (v && typeof v === 'object' && '__svelteRef' in v) return v.__svelteRef.value;
        return v;
      }
      return undefined;
    }

    function assignTarget(lhsSpec, op, rhs) {
      if (!lhsSpec) return rhs;
      if (lhsSpec.kind === 'var') {
        var holder = env && env[lhsSpec.name];
        if (holder && typeof holder === 'object' && ('__isRef' in holder || '__svelteRef' in holder)) {
          var targetRef = holder.__svelteRef || holder;
          var cur = targetRef.value;
          var next = op === '+=' ? cur + rhs : op === '-=' ? cur - rhs : op === '*=' ? cur * rhs : rhs;
          targetRef.value = next;
          return next;
        }
        var oldVal = env[lhsSpec.name];
        var nextVal = op === '+=' ? oldVal + rhs : op === '-=' ? oldVal - rhs : op === '*=' ? oldVal * rhs : rhs;
        env[lhsSpec.name] = nextVal;
        return nextVal;
      }
      if (lhsSpec.kind === 'member' && lhsSpec.obj != null) {
        var curM = lhsSpec.obj[lhsSpec.prop];
        var nextM = op === '+=' ? curM + rhs : op === '-=' ? curM - rhs : op === '*=' ? curM * rhs : rhs;
        lhsSpec.obj[lhsSpec.prop] = nextM;
        return nextM;
      }
      return rhs;
    }

    function parseSequence() {
      var last;
      while (p < tokens.length) {
        last = parseAssign();
        if (!matchOp(';')) break;
      }
      return last;
    }

    function parseArrowBody(paramNames, savedPos) {
      // Capture body tokens until ',' or ')' or ';' at balanced depth
      var bodyTokens = [];
      var d = 0;
      while (p < tokens.length) {
        var t = peek();
        if (d === 0 && t.t === 'op' && (t.v === ')' || t.v === ',' || t.v === ';')) break;
        if (t.t === 'op' && (t.v === '(' || t.v === '[' || t.v === '{')) d++;
        if (t.t === 'op' && (t.v === ')' || t.v === ']' || t.v === '}')) d--;
        bodyTokens.push(take());
      }
      var bodySrc = bodyTokens.map(function (tk) { return tk.t === 'str' ? JSON.stringify(tk.v) : String(tk.v); }).join(' ');
      return function () {
        var childEnv = Object.create(env || {});
        for (var k in env) if (Object.prototype.hasOwnProperty.call(env, k)) childEnv[k] = env[k];
        for (var i = 0; i < paramNames.length; i++) childEnv[paramNames[i]] = arguments[i];
        return evalExpr(bodySrc, childEnv, opts);
      };
    }

    function parseAssign() {
      var checkpoint = p;
      var t0 = peek();
      if (t0 && t0.t === 'id' && tokens[p + 1] && tokens[p + 1].t === 'op' && tokens[p + 1].v === '=>') {
        p += 2;
        return parseArrowBody([t0.v], checkpoint);
      }
      var left = parseTernary();
      var t = peek();
      if (t && t.t === 'op' && (t.v === '=' || t.v === '+=' || t.v === '-=' || t.v === '*=')) {
        var op = take().v;
        // Re-detect simple variable assignment target
        if (tokens[checkpoint] && tokens[checkpoint].t === 'id' && tokens[checkpoint + 1] === t) {
          return assignTarget({ kind: 'var', name: tokens[checkpoint].v }, op, parseAssign());
        }
        return parseAssign();
      }
      return left;
    }

    function parseTernary() {
      var cond = parseNullish();
      if (matchOp('?')) {
        var yes = parseAssign();
        matchOp(':');
        var no = parseAssign();
        return cond ? yes : no;
      }
      return cond;
    }

    function parseNullish() {
      var left = parseOr();
      while (matchOp('??')) {
        var right = parseOr();
        left = left !== null && left !== undefined ? left : right;
      }
      return left;
    }

    function parseOr() {
      var left = parseAnd();
      while (matchOp('||')) {
        var right = parseAnd();
        left = left || right;
      }
      return left;
    }

    function parseAnd() {
      var left = parseEq();
      while (matchOp('&&')) {
        var right = parseEq();
        left = left && right;
      }
      return left;
    }

    function parseEq() {
      var left = parseRel();
      var t;
      while ((t = peek()) && t.t === 'op' && (t.v === '===' || t.v === '!==' || t.v === '==' || t.v === '!=')) {
        var op = take().v;
        var right = parseRel();
        left = op === '===' ? left === right : op === '!==' ? left !== right : op === '==' ? left == right : left != right;
      }
      return left;
    }

    function parseRel() {
      var left = parseAdd();
      var t;
      while ((t = peek()) && t.t === 'op' && (t.v === '<' || t.v === '<=' || t.v === '>' || t.v === '>=')) {
        var op = take().v;
        var right = parseAdd();
        left = op === '<' ? left < right : op === '<=' ? left <= right : op === '>' ? left > right : left >= right;
      }
      return left;
    }

    function parseAdd() {
      var left = parseMul();
      var t;
      while ((t = peek()) && t.t === 'op' && (t.v === '+' || t.v === '-')) {
        var op = take().v;
        var right = parseMul();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseMul() {
      var left = parseUnary();
      var t;
      while ((t = peek()) && t.t === 'op' && (t.v === '*' || t.v === '/' || t.v === '%')) {
        var op = take().v;
        var right = parseUnary();
        left = op === '*' ? left * right : op === '/' ? left / right : left % right;
      }
      return left;
    }

    function parseUnary() {
      if (matchOp('!')) return !parseUnary();
      if (matchOp('-')) return -parseUnary();
      if (matchOp('+')) return +parseUnary();
      if (matchOp('++') || matchOp('--')) {
        var op = tokens[p - 1].v;
        var nxt = peek();
        if (nxt && nxt.t === 'id') {
          p++;
          return assignTarget({ kind: 'var', name: nxt.v }, op === '++' ? '+=' : '-=', 1);
        }
      }
      if (peek() && peek().t === 'id' && peek().v === 'typeof') { p++; return typeof parseUnary(); }
      return parsePostfix();
    }

    function parsePostfix() {
      var startPos = p;
      var val = parsePrimary();
      var parentObj = null;
      while (p < tokens.length) {
        if (matchOp('.') || matchOp('?.')) {
          var isOpt = tokens[p - 1].v === '?.';
          var prop = take();
          if (val == null && isOpt) {
            val = undefined; parentObj = null;
            // Skip remaining chained calls/props on nullish optional chain
            while (matchOp('(')) { var cd = 1; while (p < tokens.length && cd > 0) { var ct = take(); if (ct.v === '(') cd++; else if (ct.v === ')') cd--; } }
            continue;
          }
          parentObj = val;
          val = val == null ? undefined : val[prop ? prop.v : ''];
          if (unwrap) val = unwrapProxy(val);
        } else if (matchOp('[')) {
          var idxVal = parseAssign();
          matchOp(']');
          parentObj = val;
          val = val == null ? undefined : val[idxVal];
          if (unwrap) val = unwrapProxy(val);
        } else if (matchOp('(')) {
          var args = [];
          while (peek() && !(peek().t === 'op' && peek().v === ')')) {
            args.push(parseAssign());
            if (!matchOp(',')) break;
          }
          matchOp(')');
          val = typeof val === 'function' ? val.apply(parentObj, args) : undefined;
          parentObj = null;
        } else if (matchOp('++') || matchOp('--')) {
          var pop = tokens[p - 1].v;
          if (tokens[startPos] && tokens[startPos].t === 'id') {
            var cur = resolveIdent(tokens[startPos].v);
            assignTarget({ kind: 'var', name: tokens[startPos].v }, pop === '++' ? '+=' : '-=', 1);
            val = cur;
          }
        } else {
          break;
        }
      }
      return val;
    }

    function parsePrimary() {
      var t = peek();
      if (!t) return undefined;
      if (t.t === 'num' || t.t === 'str') { p++; return t.v; }
      if (t.t === 'id') { p++; return resolveIdent(t.v); }
      if (matchOp('(')) {
        // Check arrow function (a, b) => ...
        var save = p;
        var names = [];
        var maybeArrow = true;
        if (!(peek() && peek().v === ')')) {
          while (peek()) {
            var tk = take();
            if (tk.t !== 'id') { maybeArrow = false; break; }
            names.push(tk.v);
            if (matchOp(',')) continue;
            break;
          }
        }
        if (maybeArrow && matchOp(')') && matchOp('=>')) return parseArrowBody(names, save);
        p = save;
        var inner = parseAssign();
        matchOp(')');
        return inner;
      }
      if (matchOp('[')) {
        var arr = [];
        while (peek() && !(peek().t === 'op' && peek().v === ']')) {
          arr.push(parseAssign());
          if (!matchOp(',')) break;
        }
        matchOp(']');
        return arr;
      }
      p++;
      return undefined;
    }

    return parseSequence();
  }

  function renderAngular(scope, template) {
    function evalAngular(expr, extra) {
      var env = Object.assign({}, scope, extra || {});
      return evalExpr(expr, env);
    }
    function scanBalanced(str, start, openCh, closeCh) {
      var depth = 0, i = start;
      while (i < str.length) {
        var ch = str[i];
        if (ch === '"' || ch === "'" || ch === '`') {
          var q = ch; i++;
          while (i < str.length) {
            if (str[i] === '\\') i += 2;
            else if (str[i] === q) { i++; break; }
            else i++;
          }
          continue;
        }
        if (ch === openCh) depth++;
        else if (ch === closeCh) { depth--; if (depth === 0) return i; }
        i++;
      }
      return -1;
    }
    function splitTopLevelSemicolon(str) {
      var depth = 0;
      for (var i = 0; i < str.length; i++) {
        var ch = str[i];
        if (ch === '(' || ch === '[') depth++;
        else if (ch === ')' || ch === ']') depth--;
        else if (ch === ';' && depth === 0) return [str.slice(0, i), str.slice(i + 1)];
      }
      return [str, ''];
    }
    function expandAngularBlocks(tpl, extra) {
      var out = '', i = 0;
      while (i < tpl.length) {
        if (tpl.slice(i, i + 3) === '@if' && /^\s*\(/.test(tpl.slice(i + 3))) {
          var openP = tpl.indexOf('(', i + 3), closeP = scanBalanced(tpl, openP, '(', ')');
          if (closeP > openP) {
            var cond = tpl.slice(openP + 1, closeP);
            var openB = tpl.indexOf('{', closeP + 1);
            var closeB = openB > closeP ? scanBalanced(tpl, openB, '{', '}') : -1;
            if (closeB > openB) {
              var yesBody = tpl.slice(openB + 1, closeB), noBody = '', nextPos = closeB + 1;
              var afterYes = tpl.slice(nextPos).match(/^\s*@else\s*\{/);
              if (afterYes) {
                var eOpenB = nextPos + afterYes[0].length - 1;
                var eCloseB = scanBalanced(tpl, eOpenB, '{', '}');
                if (eCloseB > eOpenB) { noBody = tpl.slice(eOpenB + 1, eCloseB); nextPos = eCloseB + 1; }
              }
              out += evalAngular(cond, extra) ? expandAngularBlocks(yesBody, extra) : expandAngularBlocks(noBody, extra);
              i = nextPos;
              continue;
            }
          }
        }
        if (tpl.slice(i, i + 4) === '@for' && /^\s*\(/.test(tpl.slice(i + 4))) {
          var fOpenP = tpl.indexOf('(', i + 4), fCloseP = scanBalanced(tpl, fOpenP, '(', ')');
          if (fCloseP > fOpenP) {
            var header = splitTopLevelSemicolon(tpl.slice(fOpenP + 1, fCloseP))[0];
            var ofMatch = header.match(/^\s*(\w+)\s+of\s+([\s\S]+)$/);
            var fOpenB = tpl.indexOf('{', fCloseP + 1);
            var fCloseB = fOpenB > fCloseP ? scanBalanced(tpl, fOpenB, '{', '}') : -1;
            if (ofMatch && fCloseB > fOpenB) {
              var itemVar = ofMatch[1], listExpr = ofMatch[2].trim();
              var loopBody = tpl.slice(fOpenB + 1, fCloseB), emptyBody = '', nextFPos = fCloseB + 1;
              var afterFor = tpl.slice(nextFPos).match(/^\s*@empty\s*\{/);
              if (afterFor) {
                var emOpenB = nextFPos + afterFor[0].length - 1;
                var emCloseB = scanBalanced(tpl, emOpenB, '{', '}');
                if (emCloseB > emOpenB) { emptyBody = tpl.slice(emOpenB + 1, emCloseB); nextFPos = emCloseB + 1; }
              }
              var list = evalAngular(listExpr, extra);
              if (!Array.isArray(list)) list = [];
              if (!list.length) {
                out += emptyBody ? expandAngularBlocks(emptyBody, extra) : '';
              } else {
                out += list.map(function (item, idx) {
                  var child = Object.assign({}, extra || {});
                  child[itemVar] = item;
                  child.$index = idx;
                  return renderInterpolations(expandAngularBlocks(loopBody, child), child);
                }).join('');
              }
              i = nextFPos;
              continue;
            }
          }
        }
        out += tpl[i++];
      }
      return renderInterpolations(out, extra);
    }
    function renderInterpolations(tpl, extra) {
      return tpl.replace(/\{\{\s*([^}]+)\s*\}\}/g, function (_, expr) {
        var v = evalAngular(expr, extra);
        return v === undefined || v === null ? '' : escapeStr(v);
      });
    }
    function draw() {
      if (!template) {
        setOutput("<pre>" + escapeStr(logs.join("\n")) + "</pre>");
        return;
      }
      var clickHandlers = [];
      var inputHandlers = [];
      var htmlOut = expandAngularBlocks(template, {});
      htmlOut = htmlOut.replace(/<input([^>]*)>/gi, function (full, attrs) {
        var valExpr = attrs.match(/\[value\]\s*=\s*"([^"]+)"/i);
        var curVal = valExpr ? evalAngular(valExpr[1], {}) : (scope.query ? scope.query() : '');
        var inpExpr = attrs.match(/\(input\)\s*=\s*"([^"]+)"/i);
        var refMatch = attrs.match(/#(\w+)/);
        var idx = inputHandlers.length;
        inputHandlers.push({ stmt: inpExpr ? inpExpr[1] : null, refName: refMatch ? refMatch[1] : null });
        var cleaned = attrs.replace(/\[value\]\s*=\s*"[^"]+"/gi, '').replace(/\(input\)\s*=\s*"[^"]+"/gi, '').replace(/#\w+/g, '');
        if (!/\bvalue=/i.test(cleaned)) cleaned += ' value="' + escapeStr(curVal == null ? '' : curVal) + '"';
        return '<input' + cleaned + ' data-fw-angular-input="' + idx + '">';
      });
      htmlOut = htmlOut.replace(/<button([^>]*)>/gi, function (full, attrs) {
        var clickExpr = attrs.match(/\(click\)\s*=\s*"([^"]+)"/i);
        if (!clickExpr) return full;
        var cidx = clickHandlers.length;
        clickHandlers.push(clickExpr[1]);
        var cleaned = attrs.replace(/\(click\)\s*=\s*"[^"]+"/gi, '');
        return '<button' + cleaned + ' data-fw-click="' + cidx + '">';
      });
      setOutput(htmlOut);
      bindInteractiveDom({
        onClick: function (selector) {
          var m = String(selector || '').match(/data-fw-click="(\d+)"/);
          var idx = m ? Number(m[1]) : 0;
          if (clickHandlers[idx]) {
            evalAngular(clickHandlers[idx], {});
            draw();
          }
        },
        onInput: function (val, el) {
          var idxAttr = el && el.getAttribute && el.getAttribute('data-fw-angular-input');
          var entry = idxAttr != null ? inputHandlers[Number(idxAttr)] : inputHandlers[0];
          if (entry && entry.stmt) {
            var strVal = String(val == null ? '' : val);
            var numVal = strVal.trim() === '' ? NaN : Number(strVal);
            var eventObj = { target: { value: strVal, valueAsNumber: numVal } };
            var extra = { $event: eventObj };
            if (entry.refName) extra[entry.refName] = eventObj.target;
            evalAngular(entry.stmt, extra);
            draw();
          } else if (typeof scope.update === 'function') {
            scope.update(val === '' ? NaN : Number(val));
            draw();
          } else if (scope.query && typeof scope.query.set === 'function') {
            scope.query.set(String(val));
            draw();
          }
        }
      });
    }
    currentRerender = draw;
    draw();
  }

  function renderVue(scope, template) {
    function evalVue(expr, extra) {
      var env = Object.assign({}, scope, extra || {});
      return evalExpr(expr, env, { unwrapRefs: true });
    }
    function expandVue(tpl, extra) {
      var out = tpl;
      out = out.replace(/<(\w+)([^>]*)\bv-for\s*=\s*"\s*(?:\(\s*(\w+)\s*,\s*(\w+)\s*\)|(\w+))\s+in\s+([^"]+)\s*"([^>]*)>([\s\S]*?)<\/\1>/gi, function (_, tag, pre, itemA, idxVar, itemB, listExpr, post, inner) {
        var itemVar = itemA || itemB;
        var list = evalVue(listExpr, extra);
        if (!Array.isArray(list)) list = [];
        return list.map(function (item, idx) {
          var child = Object.assign({}, extra || {});
          child[itemVar] = item;
          if (idxVar) child[idxVar] = idx;
          return '<' + tag + pre + post + '>' + expandVue(inner, child) + '</' + tag + '>';
        }).join('');
      });
      out = out.replace(/<(\w+)([^>]*)\bv-if\s*=\s*"([^"]+)"([^>]*)>([\s\S]*?)<\/\1>(?:\s*<(\w+)([^>]*)\bv-else\b([^>]*)>([\s\S]*?)<\/\6>)?/gi, function (_, tag, pre, cond, post, inner, eTag, ePre, ePost, eInner) {
        if (evalVue(cond, extra)) return '<' + tag + pre + post + '>' + expandVue(inner, extra) + '</' + tag + '>';
        return eTag ? '<' + eTag + ePre + ePost + '>' + expandVue(eInner, extra) + '</' + eTag + '>' : '';
      });
      return out.replace(/\{\{\s*([^}]+)\s*\}\}/g, function (_, expr) {
        var val = evalVue(expr, extra);
        return val === undefined || val === null ? '' : escapeStr(val);
      });
    }
    function draw() {
      if (!template) {
        setOutput("<pre>" + escapeStr(logs.join("\n")) + "</pre>");
        return;
      }
      var clickHandlers = [];
      var htmlOut = expandVue(template, {});
      htmlOut = htmlOut.replace(/<input([^>]*)\bv-model\s*=\s*"(\w+)"([^>]*)>/gi, function (_, pre, modelKey, post) {
        var cur = scope[modelKey] && 'value' in scope[modelKey] ? scope[modelKey].value : '';
        return '<input' + pre + ' value="' + escapeStr(cur) + '" data-fw-model="' + modelKey + '"' + post + '>';
      });
      htmlOut = htmlOut.replace(/<(\w+)([^>]*)\s(?:@click|v-on:click)\s*=\s*"([^"]+)"([^>]*)>/gi, function (_, tag, pre, stmt, post) {
        var cid = clickHandlers.length;
        clickHandlers.push(stmt);
        return '<' + tag + pre + ' data-fw-click="' + cid + '"' + post + '>';
      });
      setOutput(htmlOut);
      bindInteractiveDom({
        onClick: function (selector) {
          var m = String(selector || '').match(/data-fw-click="(\d+)"/);
          var idx = m ? Number(m[1]) : 0;
          if (clickHandlers[idx]) {
            evalVue(clickHandlers[idx], {});
            draw();
          }
        },
        onInput: function (val, el) {
          var modelKey = (el && el.getAttribute && el.getAttribute('data-fw-model')) || Object.keys(scope).find(function (k) { return scope[k] && scope[k].__isRef; }) || 'query';
          if (scope[modelKey] && 'value' in scope[modelKey]) {
            scope[modelKey].value = String(val);
            draw();
          }
        },
        onRoute: function (path) {
          var seg = String(path || '').split('/').filter(Boolean).pop() || '';
          currentRoute.params.id = seg;
          currentRoute.params.slug = seg;
          draw();
        }
      });
    }
    currentRerender = draw;
    draw();
  }

  function renderSvelte(ctx, template) {
    var env = Object.assign({}, ctx.fns || {});
    Object.keys(ctx.stateVars || {}).forEach(function (k) {
      env[k] = { __svelteRef: ctx.stateVars[k] };
    });
    Object.keys(ctx.derivedVars || {}).forEach(function (k) {
      env[k] = { __svelteRef: ctx.derivedVars[k] };
    });
    function readVar(name) {
      if (ctx.stateVars[name]) return ctx.stateVars[name].value;
      if (ctx.derivedVars[name]) return ctx.derivedVars[name].value;
      return '';
    }
    function evalSvelte(expr, extra) {
      var localEnv = Object.assign({}, env, extra || {});
      return evalExpr(expr, localEnv);
    }
    function expandSvelte(tpl, extra) {
      var out = tpl;
      out = out.replace(/\{#each\s+([^\s}]+)\s+as\s+(\w+)(?:\s*,\s*(\w+))?\}([\s\S]*?)\{\/each\}/g, function (_, listExpr, itemVar, idxVar, inner) {
        var list = evalSvelte(listExpr, extra);
        if (!Array.isArray(list)) list = [];
        return list.map(function (item, idx) {
          var child = Object.assign({}, extra || {});
          child[itemVar] = item;
          if (idxVar) child[idxVar] = idx;
          return expandSvelte(inner, child);
        }).join('');
      });
      out = out.replace(/\{#if\s+([^}]+)\}([\s\S]*?)(?:\{:else\}([\s\S]*?))?\{\/if\}/g, function (_, cond, yes, no) {
        return evalSvelte(cond, extra) ? expandSvelte(yes, extra) : expandSvelte(no || '', extra);
      });
      return out;
    }
    function draw() {
      var clickHandlers = [];
      var htmlOut = expandSvelte(template, {});
      htmlOut = htmlOut.replace(/onclick\s*=\s*\{\s*(?:\(\)\s*=>\s*)?([\s\S]*?)\s*\}/g, function (_, stmt) {
        var cid = clickHandlers.length;
        clickHandlers.push(stmt.trim());
        return 'data-fw-click="' + cid + '"';
      });
      htmlOut = htmlOut.replace(/bind:value=\{(\w+)\}/g, function (_, name) {
        return 'data-fw-bind="' + name + '" value="' + escapeStr(readVar(name)) + '"';
      });
      htmlOut = htmlOut.replace(/\{([^}]+)\}/g, function (_, expr) {
        var trimmed = expr.trim();
        if (/^[#:\/]/.test(trimmed)) return '';
        var val = evalSvelte(trimmed, {});
        return val === undefined || val === null ? '' : escapeStr(val);
      });
      setOutput(htmlOut);
      bindInteractiveDom({
        onClick: function (selector) {
          var m = String(selector || '').match(/data-fw-click="(\d+)"/);
          var idx = m ? Number(m[1]) : 0;
          var stmt = clickHandlers[idx];
          if (stmt) {
            evalSvelte(/^[A-Za-z_]\w*$/.test(stmt) ? stmt + '()' : stmt, {});
            draw();
          }
        },
        onInput: function (val, el) {
          var varName = (el && el.getAttribute && el.getAttribute('data-fw-bind')) || Object.keys(ctx.stateVars)[0];
          if (varName && ctx.stateVars[varName]) {
            var prev = ctx.stateVars[varName].value;
            var isNum = typeof prev === 'number' || prev === undefined || (el && el.getAttribute && el.getAttribute('type') === 'number');
            var str = String(val == null ? '' : val);
            if (isNum) {
              var trimmed = str.trim();
              ctx.stateVars[varName].value = trimmed === '' ? undefined : Number(trimmed);
            } else {
              ctx.stateVars[varName].value = str;
            }
            draw();
          }
        }
      });
    }
    currentRerender = draw;
    draw();
  }

  function renderSvelteRoute(loadFn, template) {
    function draw() {
      if (!loadFn) {
        setOutput("<p>404: No load function</p>");
        return;
      }
      try {
        var data = loadFn({ params: { slug: currentRoute.params.slug || "css" } });
        var htmlOut = template.replace(/\{data\.course\.title\}/g, escapeStr(data && data.course ? data.course.title : ""));
        setOutput(htmlOut);
      } catch (err) {
        setOutput("<h1>" + escapeStr((err && err.status) || 404) + "</h1><p>" + escapeStr((err && err.body && err.body.message) || err.message) + "</p>");
      }
      bindInteractiveDom({
        onRoute: function (path) {
          var seg = String(path || "").split("/").filter(Boolean).pop() || "";
          currentRoute.params.slug = seg;
          currentRoute.params.id = seg;
          draw();
        }
      });
    }
    currentRerender = draw;
    draw();
  }

  function renderSolid(componentFn) {
    var handlers = [];
    function draw() {
      handlers = [];
      var vnode = componentFn();
      setOutput(renderVNodeToHtml(vnode, handlers));
      bindInteractiveDom({
        onInput: function (val) {
          handlers.forEach(function (item) {
            if (item.event === "input") {
              item.fn({ target: { value: val }, currentTarget: { value: val } });
            }
          });
        },
        onClick: function () {
          handlers.forEach(function (item) {
            if (item.event === "click") item.fn();
          });
        }
      });
    }
    currentRerender = draw;
    draw();
  }

  function renderSolidLogs() {
    setOutput("<pre>" + escapeStr(logs.join("\n")) + "</pre>");
  }

  function defineLit(tag, Cls) {
    litRegistry.set(tag, Cls);
  }

  function renderLit(tag, hostMarkup) {
    var Cls = litRegistry.get(tag);
    if (!Cls) {
      setOutput("<pre>" + escapeStr(logs.join("\n")) + "</pre>");
      return;
    }
    var hostMatches = Array.from(hostMarkup.matchAll(new RegExp("<" + tag + "([^>]*)>", "gi")));
    var instances = (hostMatches.length ? hostMatches : [["", ""]]).map(function (m) {
      var inst = new Cls();
      var attrStr = m[1] || "";
      var styleMatch = attrStr.match(/style\s*=\s*"([^"]*)"/i);
      var styleMap = {};
      if (styleMatch) {
        styleMatch[1].split(";").forEach(function (pair) {
          var parts = pair.split(":");
          if (parts.length === 2) styleMap[parts[0].trim()] = parts[1].trim();
        });
      }
      var seatsAttr = attrStr.match(/seats\s*=\s*"(\d+)"/i);
      if (seatsAttr) inst.seats = Number(seatsAttr[1]);
      return { inst: inst, styleMap: styleMap };
    });

    function resolveCss(stylesText, styleMap) {
      return String(stylesText || "").replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)/g, function (_, name, fb) {
        return styleMap[name] || (fb ? fb.trim() : "");
      });
    }

    function draw() {
      var clickHandlers = [];
      var parts = instances.map(function (entry, idx) {
        var tpl = entry.inst.render();
        var rendered = "";
        for (var i = 0; i < tpl.strings.length; i++) {
          var chunk = tpl.strings[i];
          if (i < tpl.values.length) {
            var val = tpl.values[i];
            if (typeof val === "function") {
              clickHandlers.push({ idx: idx, fn: val });
              chunk = chunk.replace(/@click=\s*$/, 'data-fw-lit-click="' + idx + '"');
            } else {
              rendered += chunk + escapeStr(val);
              continue;
            }
          }
          rendered += chunk;
        }
        var resolvedCss = resolveCss(Cls.styles, entry.styleMap);
        return "<" + tag + (resolvedCss ? ' data-computed-style="' + escapeStr(resolvedCss) + '"' : "") + ">" + rendered + (resolvedCss ? '<small class="lit-style">' + escapeStr(resolvedCss) + "</small>" : "") + "</" + tag + ">";
      });
      setOutput(parts.join(""));
      bindInteractiveDom({
        onClick: function (selector) {
          var m = String(selector || '').match(/data-fw-lit-click="(\d+)"/);
          var idx = m ? Number(m[1]) : 0;
          var target = clickHandlers[idx] || clickHandlers[0];
          if (target) {
            target.fn();
            draw();
          }
        }
      });
    }
    currentRerender = draw;
    draw();
  }

  function renderSeminar(cfg, rawSource) {
    var mode = /mode:\s*binding/i.test(rawSource)
      ? "binding"
      : /mode:\s*decision/i.test(rawSource)
        ? "decision"
        : "counters";
    if (mode === "counters") {
      var rCount = cfg.reactInitial || 0;
      var sCount = cfg.svelteInitial || 0;
      function drawCounters() {
        setOutput(
          '<div data-framework="react"><button type="button">React: ' + rCount + '</button></div>' +
          '<div data-framework="svelte"><button type="button">Svelte: ' + sCount + '</button></div>'
        );
        bindInteractiveDom({
          onClick: function (selector) {
            if (String(selector || "").indexOf("svelte") >= 0) sCount += (cfg.svelteStep || 0);
            else rCount += (cfg.reactStep || 0);
            drawCounters();
          }
        });
      }
      drawCounters();
      return;
    }
    if (mode === "binding") {
      var angVal = "";
      var vueVal = "";
      function drawBinding() {
        setOutput(
          '<div data-framework="angular"><input value="' + escapeStr(angVal) + '"><p>' + escapeStr(angVal) + '</p></div>' +
          '<div data-framework="vue"><input value="' + escapeStr(vueVal) + '"><p>' + escapeStr(vueVal) + '</p></div>'
        );
        bindInteractiveDom({
          onInput: function (val, _el, selector) {
            if (String(selector || "").indexOf("vue") >= 0) {
              if (cfg.mirrorVue !== false) vueVal = String(val);
            } else {
              angVal = String(val);
            }
            drawBinding();
          }
        });
      }
      drawBinding();
      return;
    }
    var list = (cfg.items || []).map(function (it) { return { id: it.id, title: it.title }; });
    var notesByKey = {};
    var cleared = false;
    function drawDecision() {
      var visible = cleared ? [] : list;
      var listHtml = visible.length
        ? "<ul>" + visible.map(function (row, idx) {
            var k = cfg.keyById ? String(row.id) : String(idx);
            var note = notesByKey[k] || "";
            return '<li><span>' + escapeStr(row.title) + '</span><input data-row="' + escapeStr(row.title) + '" value="' + escapeStr(note) + '">' + (note ? '<small>' + escapeStr(note) + '</small>' : "") + '</li>';
          }).join("") + "</ul>"
        : "<p>No rows visible.</p>";
      setOutput('<button type="button" data-action="sort">Sort</button><button type="button" data-action="clear">Clear</button><button type="button" data-action="restore">Restore</button>' + listHtml);
      bindInteractiveDom({
        onInput: function (val, _el, selector) {
          var titleMatch = String(selector || "").match(/data-row="([^"]+)"/);
          var idx = titleMatch ? list.findIndex(function (r) { return r.title === titleMatch[1]; }) : 0;
          if (idx >= 0) {
            var k = cfg.keyById ? String(list[idx].id) : String(idx);
            notesByKey[k] = String(val);
            drawDecision();
          }
        },
        onClick: function (selector) {
          if (String(selector || "").indexOf("clear") >= 0) cleared = true;
          else if (String(selector || "").indexOf("restore") >= 0) cleared = false;
          else list = list.slice().sort(function (a, b) { return a.title.localeCompare(b.title); });
          drawDecision();
        }
      });
    }
    drawDecision();
  }

  return {
    signal: signal,
    computed: computed,
    ref: ref,
    vueComputed: vueComputed,
    defineStore: defineStore,
    useRoute: useRoute,
    state: svelteState,
    derived: svelteDerived,
    error: svelteError,
    createSignal: createSignal,
    createMemo: createMemo,
    h: h,
    Show: Show,
    For: For,
    LitElement: LitElement,
    html: html,
    css: css,
    defineLit: defineLit,
    renderAngular: renderAngular,
    renderVue: renderVue,
    renderSvelte: renderSvelte,
    renderSvelteRoute: renderSvelteRoute,
    renderSolid: renderSolid,
    renderSolidLogs: renderSolidLogs,
    renderLit: renderLit,
    renderSeminar: renderSeminar,
    log: notifyLog,
    getLogs: function () { return logs.slice(); },
    getEvents: function () { return events.slice(); }
  };
}

function createFrameworkMicroRuntimeSource() {
  return createFrameworkMicroRuntime.toString();
}

function createSimDomContainer() {
  let html = '';
  let callbacks = {};

  function stripTags(raw) {
    return String(raw || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function countSelector(sel) {
    const clean = String(sel || '').trim().toLowerCase();
    if (/^[a-z][\w-]*$/.test(clean)) {
      const re = new RegExp(`<${clean}\\b`, 'gi');
      return (html.match(re) || []).length;
    }
    return 0;
  }

  function querySelectorText(sel) {
    const clean = String(sel || '').trim();
    if (!clean || clean === '#fw-root') return stripTags(html);
    if (clean === 'li:first-child') {
      const m = html.match(/<li\b[^>]*>([\s\S]*?)<\/li>/i);
      return m ? stripTags(m[1]) : '';
    }
    if (clean === 'li:last-child') {
      const all = [...html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)];
      return all.length ? stripTags(all[all.length - 1][1]) : '';
    }
    const dfMatch = clean.match(/^\[data-framework="([^"]+)"\]\s*(.*)$/);
    if (dfMatch) {
      const blockRe = new RegExp(`<div\\s+data-framework="${dfMatch[1]}"[^>]*>([\\s\\S]*?)<\\/div>`, 'i');
      const block = html.match(blockRe)?.[1] || '';
      if (!dfMatch[2]) return stripTags(block);
      const innerRe = new RegExp(`<${dfMatch[2]}\\b[^>]*>([\\s\\S]*?)<\\/${dfMatch[2]}>`, 'i');
      return stripTags(block.match(innerRe)?.[1] || block);
    }
    if (/^[a-z][\w-]*$/i.test(clean)) {
      const all = [...html.matchAll(new RegExp(`<${clean}\\b[^>]*>([\\s\\S]*?)<\\/${clean}>`, 'gi'))];
      return all.map(m => stripTags(m[1])).join(' ');
    }
    return stripTags(html);
  }

  return {
    get innerHTML() { return html; },
    set innerHTML(v) { html = String(v || ''); },
    get textContent() { return stripTags(html); },
    _attachListeners(next) { callbacks = next || {}; },
    runInteraction(step) {
      if (!step) return;
      if (step.action === 'click' && typeof callbacks.onClick === 'function') {
        callbacks.onClick(step.selector);
      } else if (step.action === 'type' && typeof callbacks.onInput === 'function') {
        callbacks.onInput(step.value, null, step.selector);
      } else if (step.action === 'route' && typeof callbacks.onRoute === 'function') {
        callbacks.onRoute(step.path);
      }
    },
    countSelector,
    querySelectorText
  };
}

function evaluateFrameworkSnippet({ framework, source, interactions = [], assertions = [], evaluate } = {}) {
  const transformed = transformFrameworkSource(framework, source);
  const label = transformed.label;
  const dom = createSimDomContainer();
  const logs = [];
  const events = [];

  if (typeof evaluate !== 'function') {
    return {
      label,
      html: '',
      text: '',
      logs,
      events,
      error: 'No evaluator provided for synchronous Node simulation.'
    };
  }

  const runtimeSource = createFrameworkMicroRuntimeSource();
  const program = `
(function () {
  ${runtimeSource}
  var __mount = globalThis.__fwMount;
  var __rt = createFrameworkMicroRuntime(${JSON.stringify(framework)}, __mount, function(m){ globalThis.__fwLogs.push(m); }, function(ev){ globalThis.__fwEvents.push(ev); });
  var signal = __rt.signal;
  var computed = ${framework === 'vue' ? '__rt.vueComputed' : '__rt.computed'};
  var ref = __rt.ref;
  var defineStore = __rt.defineStore;
  var useRoute = __rt.useRoute;
  var error = __rt.error;
  var createSignal = __rt.createSignal;
  var createMemo = __rt.createMemo;
  var __h = __rt.h;
  var Show = __rt.Show;
  var For = __rt.For;
  var LitElement = __rt.LitElement;
  var html = __rt.html;
  var css = __rt.css;
  var customElements = { define: __rt.defineLit };
  var console = { log: function () { __rt.log(Array.prototype.slice.call(arguments)); } };
  ${transformed.code}
  globalThis.__fwMount = __mount;
})()`;

  try {
    // Pass mount + log collectors through evaluate wrapper using temporary global bindings on the evaluator's scope
    const prelude = `
      globalThis.__fwLogs = [];
      globalThis.__fwEvents = [];
    `;
    const combined = `
      globalThis.__fwLogs = [];
      globalThis.__fwEvents = [];
      globalThis.__fwMount = ${JSON.stringify('')};
    `;
    void prelude;
    void combined;

    // Evaluate with a lightweight virtual mount bridged via function call returned from evaluate
    const runnerFactory = evaluate(`
      (function (__mount) {
        globalThis.__fwLogs = [];
        globalThis.__fwEvents = [];
        globalThis.__fwMount = __mount;
        ${program};
        return {
          getLogs: function () { return globalThis.__fwLogs.slice(); },
          getEvents: function () { return globalThis.__fwEvents.slice(); }
        };
      })
    `);
    const out = runnerFactory(dom);

    const assertionResults = [];
    if (Array.isArray(assertions) && assertions.length) {
      for (let i = 0; i < assertions.length; i++) {
        const step = assertions[i];
        if (step.action) {
          dom.runInteraction(step);
          assertionResults.push({ index: i, passed: true, detail: `${step.action} ${step.selector || step.path || ''}` });
        } else if (step.expectText) {
          const actual = dom.querySelectorText(step.expectText.selector);
          const ok = actual.includes(step.expectText.includes);
          assertionResults.push({ index: i, passed: ok, detail: ok ? `matched ${step.expectText.includes}` : `expected ${step.expectText.includes}, got ${actual}` });
        } else if (step.expectCount) {
          const count = dom.countSelector(step.expectCount.selector);
          const ok = count === step.expectCount.count;
          assertionResults.push({ index: i, passed: ok, detail: `count=${count}` });
        } else if (step.expectEvent) {
          const curEvents = out.getEvents();
          const ok = curEvents.some(e => e.type === step.expectEvent.type && (!step.expectEvent.detail || JSON.stringify(e.detail) === JSON.stringify(step.expectEvent.detail)));
          assertionResults.push({ index: i, passed: ok, detail: `event=${step.expectEvent.type}` });
        }
      }
    } else {
      for (const step of (interactions || [])) {
        dom.runInteraction(step);
      }
    }

    logs.push(...(out?.getLogs ? out.getLogs() : []));
    events.push(...(out?.getEvents ? out.getEvents() : []));

    const text = [dom.textContent, ...logs].filter(Boolean).join('\n');
    return {
      label,
      html: dom.innerHTML,
      text,
      logs,
      events,
      assertionResults,
      passed: assertionResults.length ? assertionResults.every(r => r.passed) : true
    };
  } catch (err) {
    return {
      label,
      html: dom.innerHTML,
      text: dom.textContent,
      logs,
      events,
      error: err?.message || String(err),
      passed: false
    };
  }
}

function evaluateFrameworkInFrameHtml({ framework, source, interactions = [], assertions = [], runId = 1 } = {}) {
  const transformed = transformFrameworkSource(framework, source);
  const label = transformed.label;
  const csp = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' blob:; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">';
  const runtimeSource = createFrameworkMicroRuntimeSource();

  const payloadJs = `
${runtimeSource}
(function () {
  try {
  var __mountRaw = document.querySelector("#fw-root");
  var __callbacks = {};
  var __mountProxy = {
    get innerHTML() { return __mountRaw.innerHTML; },
    set innerHTML(v) {
      __mountRaw.innerHTML = String(v || "");
      var inputs = __mountRaw.querySelectorAll("input");
      inputs.forEach(function (inp) {
        inp.addEventListener("input", function () {
          if (typeof __callbacks.onInput === "function") {
            __callbacks.onInput(inp.value, inp, inp.getAttribute("data-row") ? 'input[data-row="' + inp.getAttribute("data-row") + '"]' : "input");
          }
        });
      });
      var btns = __mountRaw.querySelectorAll("button");
      btns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (typeof __callbacks.onClick === "function") {
            var fwParent = btn.closest && btn.closest("[data-framework]");
            var sel = btn.getAttribute("data-action")
              ? '[data-action="' + btn.getAttribute("data-action") + '"]'
              : (fwParent ? '[data-framework="' + fwParent.getAttribute("data-framework") + '"] button' : "button");
            __callbacks.onClick(sel);
          }
        });
      });
    },
    get textContent() { return __mountRaw.textContent; },
    _attachListeners: function (next) { __callbacks = next || {}; },
    runInteraction: function (step) {
      if (!step) return;
      if (step.action === "click" && typeof __callbacks.onClick === "function") __callbacks.onClick(step.selector);
      else if (step.action === "type" && typeof __callbacks.onInput === "function") __callbacks.onInput(step.value, __mountRaw.querySelector(step.selector), step.selector);
      else if (step.action === "route" && typeof __callbacks.onRoute === "function") __callbacks.onRoute(step.path);
    }
  };
  var __logs = [];
  var __events = [];
  var __rt = createFrameworkMicroRuntime(${JSON.stringify(framework)}, __mountProxy, function (m) {
    __logs.push(m);
    var con = document.querySelector("#fw-console");
    if (con) con.textContent += m + "\\n";
  }, function (ev) {
    __events.push(ev);
  });
  var signal = __rt.signal;
  var computed = ${framework === 'vue' ? '__rt.vueComputed' : '__rt.computed'};
  var ref = __rt.ref;
  var defineStore = __rt.defineStore;
  var useRoute = __rt.useRoute;
  var error = __rt.error;
  var createSignal = __rt.createSignal;
  var createMemo = __rt.createMemo;
  var __h = __rt.h;
  var Show = __rt.Show;
  var For = __rt.For;
  var LitElement = __rt.LitElement;
  var html = __rt.html;
  var css = __rt.css;
  var customElements = { define: __rt.defineLit };
  var console = { log: function () { __rt.log(Array.prototype.slice.call(arguments)); } };
  ${transformed.code}

  var __steps = ${JSON.stringify(assertions.length ? assertions : interactions).replace(/</g, '\\u003c')};
  var __results = [];
  for (var i = 0; i < __steps.length; i++) {
    var st = __steps[i] || {};
    if (st.action) {
      __mountProxy.runInteraction(st);
      if (${JSON.stringify(assertions.length > 0)}) __results.push({ index: i, passed: true, detail: st.action + " " + (st.selector || st.path || "") });
    } else if (st.expectText) {
      var target = st.expectText.selector === "#fw-root" ? __mountRaw : __mountRaw.querySelector(st.expectText.selector);
      var txt = (target ? target.textContent : "") + (__logs.length ? " " + __logs.join(" ") : "");
      var ok = txt.indexOf(st.expectText.includes) >= 0;
      __results.push({ index: i, passed: ok, detail: ok ? "PASS: " + st.expectText.selector + " includes " + st.expectText.includes : "FAIL: expected " + st.expectText.includes + ", got " + txt });
    } else if (st.expectCount) {
      var cnt = __mountRaw.querySelectorAll(st.expectCount.selector).length;
      var cok = cnt === st.expectCount.count;
      __results.push({ index: i, passed: cok, detail: (cok ? "PASS: " : "FAIL: ") + st.expectCount.selector + " count=" + cnt });
    } else if (st.expectEvent) {
      var eok = __events.some(function (e) { return e.type === st.expectEvent.type && (!st.expectEvent.detail || JSON.stringify(e.detail) === JSON.stringify(st.expectEvent.detail)); });
      __results.push({ index: i, passed: eok, detail: (eok ? "PASS: " : "FAIL: ") + "event " + st.expectEvent.type });
    }
  }
  parent.postMessage({
    kind: "fw-done",
    id: ${JSON.stringify(runId)},
    label: ${JSON.stringify(label)},
    text: (__mountRaw.textContent || "") + (__logs.length ? "\\n" + __logs.join("\\n") : ""),
    logs: __logs,
    events: __events,
    passed: __results.length ? __results.every(function (r) { return r.passed; }) : true,
    results: __results
  }, "*");
  } catch (err) {
    parent.postMessage({ kind: "fw-error", id: ${JSON.stringify(runId)}, error: String(err && err.message ? err.message : err) }, "*");
  }
})();
`;

  const bootstrap = `
(function () {
  try {
    var blob = new Blob([${JSON.stringify(payloadJs).replace(/</g, '\\u003c')}], { type: "text/javascript" });
    var url = URL.createObjectURL(blob);
    var script = document.createElement("script");
    var syntaxError = null;
    var onSyntax = function (e) {
      if (!syntaxError) syntaxError = (e && (e.error || e.message)) || "Syntax error in framework snippet.";
    };
    globalThis.addEventListener && globalThis.addEventListener("error", onSyntax);
    var cleanup = function () {
      URL.revokeObjectURL(url);
      globalThis.removeEventListener && globalThis.removeEventListener("error", onSyntax);
    };
    script.src = url;
    script.onload = function () {
      cleanup();
      if (syntaxError) {
        parent.postMessage({ kind: "fw-error", id: ${JSON.stringify(runId)}, error: String(syntaxError && syntaxError.message ? syntaxError.message : syntaxError) }, "*");
      }
    };
    script.onerror = function () {
      cleanup();
      parent.postMessage({ kind: "fw-error", id: ${JSON.stringify(runId)}, error: String(syntaxError && syntaxError.message ? syntaxError.message : (syntaxError || "Could not execute simulated micro-runtime.")) }, "*");
    };
    document.head.append(script);
  } catch (err) {
    parent.postMessage({ kind: "fw-error", id: ${JSON.stringify(runId)}, error: String(err && err.message ? err.message : err) }, "*");
  }
})();
`;

  return '<meta charset="utf-8">' + csp +
    '<style>body{font:14px system-ui;padding:10px}.fw-badge{font-size:12px;color:#555;margin:0 0 8px}#fw-console{white-space:pre-wrap}</style>' +
    '<p class="fw-badge">' + fwEscapeHtml(label) + '</p>' +
    '<div id="fw-root"></div><pre id="fw-console"></pre>' +
    '<script>' + bootstrap.replace(/<\/script/gi, '<\\/script') + '<\/script>';
}

function frameworkLabMarkup(lab) {
  const framework = lab.framework || 'framework';
  const label = frameworkRuntimeLabel(framework);
  return `<section class="road-reading lab framework-lab"><h3>${fwEscapeHtml(lab.language || 'Framework')} playground</h3>
    <p class="fw-runtime-label"><strong>${fwEscapeHtml(label)}</strong></p>
    <p>${fwEscapeHtml(lab.task || 'Edit and run the example inside the simulated micro-runtime.')}</p>
    <label for="lab-code">Your ${fwEscapeHtml(lab.language || 'framework')} code</label>
    <textarea id="lab-code" spellcheck="false" rows="10">${fwEscapeHtml(lab.starter || '')}</textarea>
    <div class="actions"><button type="button" class="primary" id="lab-run">Run preview</button>${Array.isArray(lab.assertions) && lab.assertions.length ? '<button type="button" class="secondary" id="lab-test">Check assertions</button>' : ''}</div>
    <pre id="lab-log" role="status" aria-live="polite"></pre>
    <div class="typed-result" data-fw-preview></div>
    ${lab.solution ? `<details><summary>Worked solution</summary><pre>${fwEscapeHtml(lab.solution)}</pre></details>` : ''}</section>`;
}

function bindFrameworkLab(lab, key, options = {}) {
  const signal = options?.signal ?? (typeof currentRouteSignal === 'function' ? currentRouteSignal() : undefined);
  if (signal?.aborted) return;
  const code = document.querySelector('#lab-code');
  const out = document.querySelector('#lab-log');
  const run = document.querySelector('#lab-run');
  const testBtn = document.querySelector('#lab-test');
  const preview = document.querySelector('[data-fw-preview]');
  if (!code || !run) return;

  code.value = lab.starter || '';
  if (typeof bindDraft === 'function') bindDraft(code, key + '.lab', { signal });

  const editorApi = typeof enhanceCodeEditor === 'function'
    ? enhanceCodeEditor(code, { starter: lab.starter || '', draftKey: key + '.lab', onRun: () => run.click(), statusEl: out, showReset: true, signal })
    : { clearError() {}, highlightLine() {} };
  const actions = run?.closest?.('.actions') || code?.closest?.('.lab')?.querySelector?.('.actions') || run?.parentElement;
  if (actions && typeof attachSnapshotShareButton === 'function') {
    attachSnapshotShareButton(actions, () => ({ ...(typeof readSnapshotRouteParams === 'function' ? readSnapshotRouteParams() : { course: '', lesson: 0, step: 0 }), code: code.value, input: '' }), { signal });
  }

  let frame = null;
  let runId = 0;

  function execute(verifyAssertions) {
    if (signal?.aborted) return;
    frame?.remove();
    const id = ++runId;
    editorApi.clearError();
    if (out) out.textContent = verifyAssertions ? 'Checking assertions…' : `Running ${frameworkRuntimeLabel(lab.framework)}…`;
    frame = document.createElement('iframe');
    frame.className = 'typed-frame';
    frame.setAttribute('sandbox', 'allow-scripts allow-forms');
    frame.title = `${lab.language || 'Framework'} micro-runtime preview`;
    (preview || document.body).append(frame);
    frame.srcdoc = evaluateFrameworkInFrameHtml({
      framework: lab.framework,
      source: code.value,
      interactions: verifyAssertions ? [] : (lab.interactions || []),
      assertions: verifyAssertions ? (lab.assertions || []) : [],
      runId: id
    });
  }

  window.addEventListener('message', event => {
    if (signal?.aborted || event.source !== frame?.contentWindow) return;
    if (event.data?.kind === 'fw-error') {
      if (out) out.textContent = event.data.error;
    }
    if (event.data?.kind === 'fw-done') {
      if (Array.isArray(event.data.results) && event.data.results.length) {
        const lines = event.data.results.map(r => r.detail);
        if (out) out.textContent = (event.data.passed ? 'All assertions passed.\n' : 'Some assertions failed.\n') + lines.join('\n') + (!event.data.passed && lab.hint ? '\nHint: ' + lab.hint : '');
      } else if (out) {
        out.textContent = `${event.data.label}\n${event.data.text || 'Rendered cleanly.'}`;
      }
    }
  }, signal ? { signal } : undefined);

  run.onclick = () => execute(false);
  if (testBtn) testBtn.onclick = () => execute(true);
}
