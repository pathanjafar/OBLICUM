// Graded TypeScript (18) and React (27) practice labs and CSP-safe runners.

const tsExercises = {
  'What TypeScript is and why': {
    language: 'TypeScript',
    title: 'What TypeScript is and why',
    task: 'Fix the type mismatch so solve(input) binds a numeric score and returns "<name> (<score>)".',
    starter: 'function solve(input: { name: string; score: number }): string {\n  const score: number = "95";\n  return `${input.name} (${score})`;\n}',
    solution: 'function solve(input: { name: string; score: number }): string {\n  const score: number = input.score;\n  return `${input.name} (${score})`;\n}',
    cases: [
      [{ name: 'Asha', score: 95 }, 'Asha (95)'],
      [{ name: 'Vikram', score: 82 }, 'Vikram (82)']
    ],
    expectDiagnostic: 'not assignable',
    hint: 'Assign input.score (a number) instead of the string literal "95".'
  },
  'Basic types': {
    language: 'TypeScript',
    title: 'Basic types',
    task: 'Return { count, activeLabel } using input.tags.length and "open" or "closed" based on input.active.',
    starter: 'function solve(input: { tags: string[]; active: boolean }): { count: number; activeLabel: string } {\n  return { count: 0, activeLabel: "closed" };\n}',
    solution: 'function solve(input: { tags: string[]; active: boolean }): { count: number; activeLabel: string } {\n  return { count: input.tags.length, activeLabel: input.active ? "open" : "closed" };\n}',
    cases: [
      [{ tags: ['ts', 'react'], active: true }, { count: 2, activeLabel: 'open' }],
      [{ tags: [], active: false }, { count: 0, activeLabel: 'closed' }]
    ],
    hint: 'Read input.tags.length for count and check input.active with a ternary.'
  },
  'Interfaces and type aliases': {
    language: 'TypeScript',
    title: 'Interfaces and type aliases',
    task: 'Use the Lead interface with optional phone and return "<name> · <phone>" (defaulting missing phone to "none").',
    starter: 'interface Lead {\n  id: number;\n  name: string;\n  phone?: string;\n}\nfunction solve(input: Lead): string {\n  const required: { id: number; name: string; phone: string } = input;\n  return `${required.name} · ${required.phone}`;\n}',
    solution: 'interface Lead {\n  id: number;\n  name: string;\n  phone?: string;\n}\nfunction solve(input: Lead): string {\n  return `${input.name} · ${input.phone ?? "none"}`;\n}',
    cases: [
      [{ id: 1, name: 'Asha', phone: '9876' }, 'Asha · 9876'],
      [{ id: 2, name: 'Vikram' }, 'Vikram · none']
    ],
    expectDiagnostic: 'phone',
    hint: 'Read input.phone ?? "none" directly instead of assigning an optional property to a required field.'
  },
  'Union, literal and optional types': {
    language: 'TypeScript',
    title: 'Union, literal and optional types',
    task: 'Map LeadStatus ("NEW" | "CALLED" | "WON") to "call", "follow-up", or "archive".',
    starter: 'type LeadStatus = "NEW" | "CALLED" | "WON";\nfunction solve(input: LeadStatus): string {\n  const next: LeadStatus = "PENDING";\n  return next;\n}',
    solution: 'type LeadStatus = "NEW" | "CALLED" | "WON";\nfunction solve(input: LeadStatus): string {\n  if (input === "NEW") return "call";\n  if (input === "CALLED") return "follow-up";\n  return "archive";\n}',
    cases: [
      ['NEW', 'call'],
      ['CALLED', 'follow-up'],
      ['WON', 'archive']
    ],
    expectDiagnostic: 'LeadStatus',
    hint: 'Remove the invalid "PENDING" literal and branch on input === "NEW" and input === "CALLED".'
  },
  'Enums': {
    language: 'TypeScript',
    title: 'Enums',
    task: 'Map the numeric Priority enum (Low = 1, Medium = 2, High = 3) to "low", "medium", or "high".',
    starter: 'enum Priority {\n  Low = 1,\n  Medium = 2,\n  High = 3\n}\nfunction solve(input: Priority): string {\n  return "low";\n}',
    solution: 'enum Priority {\n  Low = 1,\n  Medium = 2,\n  High = 3\n}\nfunction solve(input: Priority): string {\n  if (input === Priority.High) return "high";\n  if (input === Priority.Medium) return "medium";\n  return "low";\n}',
    cases: [
      [1, 'low'],
      [2, 'medium'],
      [3, 'high']
    ],
    hint: 'Compare input against Priority.High and Priority.Medium.'
  },
  'Typing functions': {
    language: 'TypeScript',
    title: 'Typing functions',
    task: 'Return input.score + bonus where optional bonus defaults to 0.',
    starter: 'function solve(input: { score: number; bonus?: number }): number {\n  return input.score;\n}',
    solution: 'function solve(input: { score: number; bonus?: number }): number {\n  const bonus = input.bonus ?? 0;\n  return input.score + bonus;\n}',
    cases: [
      [{ score: 80, bonus: 5 }, 85],
      [{ score: 70 }, 70]
    ],
    hint: 'Use input.bonus ?? 0 before adding to input.score.'
  },
  'Generics': {
    language: 'TypeScript',
    title: 'Generics',
    task: 'Implement generic firstOrDefault<T>(items: T[], fallback: T): T so it returns items[0] when non-empty.',
    starter: 'function firstOrDefault<T>(items: T[], fallback: T): T {\n  return fallback;\n}\nfunction solve(input: { items: string[]; fallback: string }): string {\n  return firstOrDefault(input.items, input.fallback);\n}',
    solution: 'function firstOrDefault<T>(items: T[], fallback: T): T {\n  return items.length > 0 ? items[0] : fallback;\n}\nfunction solve(input: { items: string[]; fallback: string }): string {\n  return firstOrDefault(input.items, input.fallback);\n}',
    cases: [
      [{ items: ['CSS', 'HTML'], fallback: 'None' }, 'CSS'],
      [{ items: [], fallback: 'None' }, 'None']
    ],
    hint: 'Check items.length > 0 before returning items[0].'
  },
  'Narrowing': {
    language: 'TypeScript',
    title: 'Narrowing',
    task: 'Narrow string | number | null: trim strings, format numbers with toFixed(2), and return "empty" for null.',
    starter: 'function solve(input: string | number | null): string {\n  return String(input);\n}',
    solution: 'function solve(input: string | number | null): string {\n  if (input === null) return "empty";\n  if (typeof input === "string") return input.trim();\n  return input.toFixed(2);\n}',
    cases: [
      ['  TypeScript  ', 'TypeScript'],
      [7.5, '7.50'],
      [null, 'empty']
    ],
    hint: 'Check input === null first, then typeof input === "string", then call input.toFixed(2).'
  },
  'Utility types': {
    language: 'TypeScript',
    title: 'Utility types',
    task: 'Return a new Course object merging input.course with Partial<Course> patch.',
    starter: 'interface Course {\n  id: number;\n  title: string;\n  published: boolean;\n}\nfunction solve(input: { course: Course; patch: Partial<Course> }): Course {\n  return input.course;\n}',
    solution: 'interface Course {\n  id: number;\n  title: string;\n  published: boolean;\n}\nfunction solve(input: { course: Course; patch: Partial<Course> }): Course {\n  return { ...input.course, ...input.patch };\n}',
    cases: [
      [
        { course: { id: 1, title: 'CSS', published: false }, patch: { published: true } },
        { id: 1, title: 'CSS', published: true }
      ],
      [
        { course: { id: 2, title: 'TS', published: false }, patch: { title: 'TypeScript' } },
        { id: 2, title: 'TypeScript', published: false }
      ]
    ],
    hint: 'Spread both objects: { ...input.course, ...input.patch }.'
  },
  'Decorators': {
    language: 'TypeScript',
    title: 'Decorators',
    task: 'Update the @Sealed class decorator to set ctor.sealed = true and return [rec.name, sealed].',
    starter: 'function Sealed(ctor: Function) {\n  (ctor as any).sealed = false;\n}\n@Sealed\nclass LeadRecord {\n  constructor(public name: string) {}\n}\nfunction solve(input: string): [string, boolean] {\n  const rec = new LeadRecord(input);\n  return [rec.name, Boolean((LeadRecord as any).sealed)];\n}',
    solution: 'function Sealed(ctor: Function) {\n  (ctor as any).sealed = true;\n}\n@Sealed\nclass LeadRecord {\n  constructor(public name: string) {}\n}\nfunction solve(input: string): [string, boolean] {\n  const rec = new LeadRecord(input);\n  return [rec.name, Boolean((LeadRecord as any).sealed)];\n}',
    cases: [
      ['Asha', ['Asha', true]],
      ['Kai', ['Kai', true]]
    ],
    hint: 'Set (ctor as any).sealed = true inside Sealed.'
  },
  'tsconfig and strict mode': {
    language: 'TypeScript',
    mode: 'tsconfig',
    title: 'tsconfig and strict mode',
    task: 'Enable strict and noUncheckedIndexedAccess in tsconfig.json so null dereferences and unchecked array indexing are caught at compile time.',
    starter: '{\n  "compilerOptions": {\n    "target": "ES2022",\n    "strict": false,\n    "noUncheckedIndexedAccess": false\n  }\n}',
    solution: '{\n  "compilerOptions": {\n    "target": "ES2022",\n    "strict": true,\n    "noUncheckedIndexedAccess": true,\n    "baseUrl": ".",\n    "paths": {\n      "@/*": ["src/*"]\n    }\n  }\n}',
    cases: [
      [
        {
          requireFlags: ['strict', 'noUncheckedIndexedAccess'],
          probe: 'function firstUpper(items: string[]) { return items[0].toUpperCase(); }'
        },
        { validJson: true, strict: true, noUncheckedIndexedAccess: true, catchesHole: true }
      ],
      [
        {
          requireFlags: ['strict'],
          probe: 'function readUser(user: { name: string } | null) { return user.name; }'
        },
        { validJson: true, strict: true, catchesHole: true }
      ]
    ],
    hint: 'Set both "strict": true and "noUncheckedIndexedAccess": true inside compilerOptions.'
  },
  'Mapped and conditional types': {
    language: 'TypeScript',
    title: 'Mapped and conditional types',
    task: 'Use mapped type Flags<T> and return how many boolean flags in input are true.',
    starter: 'type Flags<T> = { [K in keyof T]: boolean };\nfunction solve(input: Flags<{ dark: boolean; compact: boolean; hints: boolean }>): number {\n  return 0;\n}',
    solution: 'type Flags<T> = { [K in keyof T]: boolean };\nfunction solve(input: Flags<{ dark: boolean; compact: boolean; hints: boolean }>): number {\n  return Object.values(input).filter(Boolean).length;\n}',
    cases: [
      [{ dark: true, compact: false, hints: true }, 2],
      [{ dark: false, compact: false, hints: false }, 0]
    ],
    hint: 'Count truthy values with Object.values(input).filter(Boolean).length.'
  },
  'Template literal types': {
    language: 'TypeScript',
    title: 'Template literal types',
    task: 'Return a valid EventKey `${Entity}:${Op}` from input instead of an invalid literal.',
    starter: 'type Entity = "lead" | "batch";\ntype Op = "create" | "assign";\ntype EventKey = `${Entity}:${Op}`;\nfunction solve(input: { entity: Entity; op: Op }): EventKey {\n  return "lead:archive";\n}',
    solution: 'type Entity = "lead" | "batch";\ntype Op = "create" | "assign";\ntype EventKey = `${Entity}:${Op}`;\nfunction solve(input: { entity: Entity; op: Op }): EventKey {\n  return `${input.entity}:${input.op}`;\n}',
    cases: [
      [{ entity: 'lead', op: 'create' }, 'lead:create'],
      [{ entity: 'batch', op: 'assign' }, 'batch:assign']
    ],
    expectDiagnostic: 'not assignable',
    hint: 'Construct `${input.entity}:${input.op}` so TypeScript verifies every combination against EventKey.'
  },
  'Declaration files': {
    language: 'TypeScript',
    title: 'Declaration files',
    task: 'Format the declared AppMeta interface as "<app>@<version>" matching FormattedMeta.',
    starter: 'interface AppMeta {\n  app: string;\n  version: string;\n}\ntype FormattedMeta = `${string}@${string}`;\nfunction solve(input: AppMeta): FormattedMeta {\n  return `${input.app}-v0`;\n}',
    solution: 'interface AppMeta {\n  app: string;\n  version: string;\n}\ntype FormattedMeta = `${string}@${string}`;\nfunction solve(input: AppMeta): FormattedMeta {\n  return `${input.app}@${input.version}`;\n}',
    cases: [
      [{ app: 'orbit', version: '2.1' }, 'orbit@2.1'],
      [{ app: 'crm', version: '1.0' }, 'crm@1.0']
    ],
    expectDiagnostic: 'not assignable',
    hint: 'Return `${input.app}@${input.version}` so it satisfies `${string}@${string}`.'
  },
  'Runtime validation with zod': {
    language: 'TypeScript',
    title: 'Runtime validation with zod',
    task: 'Use Schema.safeParse(input) to return { ok: true, name } on valid input or { ok: false } otherwise.',
    starter: 'import { z } from "zod";\nconst Schema = z.object({ name: z.string().min(2), score: z.number() });\nfunction solve(input: unknown): { ok: boolean; name?: string } {\n  return { ok: false };\n}',
    solution: 'import { z } from "zod";\nconst Schema = z.object({ name: z.string().min(2), score: z.number() });\nfunction solve(input: unknown): { ok: boolean; name?: string } {\n  const parsed = Schema.safeParse(input);\n  return parsed.success ? { ok: true, name: parsed.data.name } : { ok: false };\n}',
    cases: [
      [{ name: 'Asha', score: 95 }, { ok: true, name: 'Asha' }],
      [{ name: 'A', score: 95 }, { ok: false }]
    ],
    hint: 'Check parsed.success after Schema.safeParse(input).'
  },
  'Narrow a result before using it': {
    language: 'TypeScript',
    title: 'Narrow a result before using it',
    task: 'Check result.ok before accessing result.title or result.message: return uppercase title on success or message on failure.',
    starter: 'type Result =\n  | { ok: true; title: string }\n  | { ok: false; message: string };\n\nfunction solve(result: Result): string {\n  return result.title.toUpperCase();\n}',
    solution: 'type Result =\n  | { ok: true; title: string }\n  | { ok: false; message: string };\n\nfunction solve(result: Result): string {\n  if (result.ok === false) return result.message;\n  return result.title.toUpperCase();\n}',
    cases: [
      [{ ok: true, title: 'Grid' }, 'GRID'],
      [{ ok: false, message: 'Missing' }, 'Missing']
    ],
    expectDiagnostic: 'title',
    hint: 'Narrow with if (result.ok === false) return result.message; before reading result.title.'
  },
  'Preserve types through a lookup': {
    language: 'TypeScript',
    title: 'Preserve types through a lookup',
    task: 'Add a generic type parameter <T extends { id: string }> to byId so found?.title preserves its string type.',
    starter: 'function byId(items: { id: string }[], id: string) {\n  return items.find(item => item.id === id);\n}\nfunction solve(input: { items: { id: string; title: string }[]; id: string }): string {\n  const found = byId(input.items, input.id);\n  return found?.title ?? "missing";\n}',
    solution: 'function byId<T extends { id: string }>(items: T[], id: string): T | undefined {\n  return items.find(item => item.id === id);\n}\nfunction solve(input: { items: { id: string; title: string }[]; id: string }): string {\n  const found = byId(input.items, input.id);\n  return found?.title ?? "missing";\n}',
    cases: [
      [{ items: [{ id: 'css', title: 'Grid' }], id: 'css' }, 'Grid'],
      [{ items: [{ id: 'css', title: 'Grid' }], id: 'ts' }, 'missing']
    ],
    expectDiagnostic: 'title',
    hint: 'Change byId to function byId<T extends { id: string }>(items: T[], id: string): T | undefined.'
  },
  'Validate data at a boundary': {
    language: 'TypeScript',
    title: 'Validate data at a boundary',
    task: 'Implement the type guard isCourse(value: unknown): value is Course to safely accept only objects with a string title.',
    starter: 'type Course = { title: string };\nfunction isCourse(value: unknown): value is Course {\n  return false;\n}\nfunction solve(input: unknown): string {\n  return isCourse(input) ? input.title.toUpperCase() : "invalid";\n}',
    solution: 'type Course = { title: string };\nfunction isCourse(value: unknown): value is Course {\n  return typeof value === "object" && value !== null && "title" in value && typeof (value as { title: unknown }).title === "string";\n}\nfunction solve(input: unknown): string {\n  return isCourse(input) ? input.title.toUpperCase() : "invalid";\n}',
    cases: [
      [{ title: 'css' }, 'CSS'],
      [null, 'invalid'],
      [{ title: 42 }, 'invalid']
    ],
    hint: 'Check typeof value === "object" && value !== null && "title" in value && typeof value.title === "string".'
  }
};

const reactExercises = {
  'Components and JSX': {
    language: 'React',
    title: 'Components and JSX',
    task: 'Render an <article> containing <h2>React</h2> and <p>UI components</p>.',
    starter: 'export default function CourseCard() {\n  return <article><h2>Draft</h2></article>;\n}',
    solution: 'export default function CourseCard() {\n  return <article className="card"><h2>React</h2><p>UI components</p></article>;\n}',
    assertions: [
      { expectText: { selector: 'h2', includes: 'React' } },
      { expectText: { selector: 'p', includes: 'UI components' } }
    ],
    hint: 'Replace Draft with React inside <h2> and add <p>UI components</p>.'
  },
  'Props': {
    language: 'React',
    title: 'Props',
    task: 'Render both title ("React") in <h3> and level ("Intermediate") in <span> using props defaults.',
    starter: 'export default function CourseBadge({ title = "React", level = "Intermediate" }: { title?: string; level?: string }) {\n  return <article><h3>{title}</h3></article>;\n}',
    solution: 'export default function CourseBadge({ title = "React", level = "Intermediate" }: { title?: string; level?: string }) {\n  return <article><h3>{title}</h3><span>{level}</span></article>;\n}',
    assertions: [
      { expectText: { selector: 'h3', includes: 'React' } },
      { expectText: { selector: 'span', includes: 'Intermediate' } }
    ],
    hint: 'Render <span>{level}</span> alongside <h3>{title}</h3>.'
  },
  'State with useState': {
    language: 'React',
    title: 'State with useState',
    task: 'Increment seats from 1 when the button is clicked.',
    starter: 'import { useState } from "react";\nexport default function SeatCounter() {\n  const [seats] = useState(1);\n  return <button type="button">Seats: {seats}</button>;\n}',
    solution: 'import { useState } from "react";\nexport default function SeatCounter() {\n  const [seats, setSeats] = useState(1);\n  return <button type="button" onClick={() => setSeats(n => n + 1)}>Seats: {seats}</button>;\n}',
    assertions: [
      { expectText: { selector: 'button', includes: 'Seats: 1' } },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'button', includes: 'Seats: 2' } }
    ],
    hint: 'Destructure setSeats from useState(1) and wire onClick={() => setSeats(n => n + 1)}.'
  },
  'Handling events': {
    language: 'React',
    title: 'Handling events',
    task: 'Toggle button text between "Save" and "Saved" and update aria-pressed on click.',
    starter: 'import { useState } from "react";\nexport default function QuickSave() {\n  const [saved] = useState(false);\n  return <button type="button">Save</button>;\n}',
    solution: 'import { useState } from "react";\nexport default function QuickSave() {\n  const [saved, setSaved] = useState(false);\n  return <button type="button" aria-pressed={saved} onClick={() => setSaved(s => !s)}>{saved ? "Saved" : "Save"}</button>;\n}',
    assertions: [
      { expectText: { selector: 'button', includes: 'Save' } },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'button', includes: 'Saved' } }
    ],
    hint: 'Use onClick={() => setSaved(s => !s)} and render {saved ? "Saved" : "Save"}.'
  },
  'Lists and keys': {
    language: 'React',
    title: 'Lists and keys',
    task: 'Render all three course titles as keyed <li> elements inside <ul>.',
    starter: 'export default function CourseList() {\n  const items = [{ id: 1, title: "CSS" }, { id: 2, title: "React" }, { id: 3, title: "TS" }];\n  return <ul><li>{items[0].title}</li></ul>;\n}',
    solution: 'export default function CourseList() {\n  const items = [{ id: 1, title: "CSS" }, { id: 2, title: "React" }, { id: 3, title: "TS" }];\n  return <ul>{items.map(c => <li key={c.id}>{c.title}</li>)}</ul>;\n}',
    assertions: [
      { expectCount: { selector: 'li', count: 3 } },
      { expectText: { selector: 'ul', includes: 'React' } }
    ],
    hint: 'Map over items with key={c.id}.'
  },
  'Conditional rendering': {
    language: 'React',
    title: 'Conditional rendering',
    task: 'Render "Closed" initially and "Seats available" after clicking Toggle.',
    starter: 'import { useState } from "react";\nexport default function StatusBanner() {\n  const [open, setOpen] = useState(false);\n  return <section><button type="button" onClick={() => setOpen(v => !v)}>Toggle</button><p>Closed</p></section>;\n}',
    solution: 'import { useState } from "react";\nexport default function StatusBanner() {\n  const [open, setOpen] = useState(false);\n  return <section><button type="button" onClick={() => setOpen(v => !v)}>Toggle</button>{open ? <p>Seats available</p> : <p>Closed</p>}</section>;\n}',
    assertions: [
      { expectText: { selector: 'p', includes: 'Closed' } },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'p', includes: 'Seats available' } }
    ],
    hint: 'Conditionally render {open ? <p>Seats available</p> : <p>Closed</p>}.'
  },
  'Controlled forms': {
    language: 'React',
    title: 'Controlled forms',
    task: 'Connect the controlled input onChange handler so typing updates "Query: <value>".',
    starter: 'import { useState } from "react";\nexport default function SearchField() {\n  const [query] = useState("");\n  return <div><input aria-label="Search" value={query} onChange={() => {}} /><p>Query: {query}</p></div>;\n}',
    solution: 'import { useState } from "react";\nexport default function SearchField() {\n  const [query, setQuery] = useState("");\n  return <div><input aria-label="Search" value={query} onChange={e => setQuery(e.target.value)} /><p>Query: {query}</p></div>;\n}',
    assertions: [
      { action: 'type', selector: 'input', value: 'React' },
      { expectText: { selector: 'p', includes: 'Query: React' } }
    ],
    hint: 'Update state with onChange={e => setQuery(e.target.value)}.'
  },
  'useEffect': {
    language: 'React',
    title: 'useEffect',
    task: 'Use useEffect on mount to transition status from "Pending" to "Synced".',
    starter: 'import { useEffect, useState } from "react";\nexport default function SyncStatus() {\n  const [ready] = useState(false);\n  return <p>{ready ? "Synced" : "Pending"}</p>;\n}',
    solution: 'import { useEffect, useState } from "react";\nexport default function SyncStatus() {\n  const [ready, setReady] = useState(false);\n  useEffect(() => { setReady(true); }, []);\n  return <p>{ready ? "Synced" : "Pending"}</p>;\n}',
    assertions: [
      { expectText: { selector: 'p', includes: 'Synced' } }
    ],
    hint: 'Call setReady(true) inside useEffect(() => { ... }, []).'
  },
  'Custom hooks': {
    language: 'React',
    title: 'Custom hooks',
    task: 'Make useCounter(initial) manage state so clicking the button increments Count: 1 to Count: 2.',
    starter: 'import { useState } from "react";\nfunction useCounter(initial = 0) {\n  const [count] = useState(initial);\n  return { count, inc: () => {} };\n}\nexport default function CounterDemo() {\n  const { count, inc } = useCounter(1);\n  return <button type="button" onClick={inc}>Count: {count}</button>;\n}',
    solution: 'import { useState } from "react";\nfunction useCounter(initial = 0) {\n  const [count, setCount] = useState(initial);\n  return { count, inc: () => setCount(c => c + 1) };\n}\nexport default function CounterDemo() {\n  const { count, inc } = useCounter(1);\n  return <button type="button" onClick={inc}>Count: {count}</button>;\n}',
    assertions: [
      { expectText: { selector: 'button', includes: 'Count: 1' } },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'button', includes: 'Count: 2' } }
    ],
    hint: 'Expose inc: () => setCount(c => c + 1) from useCounter.'
  },
  'Context': {
    language: 'React',
    title: 'Context',
    task: 'Read ThemeCtx inside Badge with useContext so it displays "Theme: dark".',
    starter: 'import { createContext, useContext } from "react";\nconst ThemeCtx = createContext("light");\nfunction Badge() {\n  return <span>Theme: light</span>;\n}\nexport default function App() {\n  return <ThemeCtx.Provider value="dark"><Badge /></ThemeCtx.Provider>;\n}',
    solution: 'import { createContext, useContext } from "react";\nconst ThemeCtx = createContext("light");\nfunction Badge() {\n  const theme = useContext(ThemeCtx);\n  return <span>Theme: {theme}</span>;\n}\nexport default function App() {\n  return <ThemeCtx.Provider value="dark"><Badge /></ThemeCtx.Provider>;\n}',
    assertions: [
      { expectText: { selector: 'span', includes: 'Theme: dark' } }
    ],
    hint: 'Call useContext(ThemeCtx) inside Badge.'
  },
  'Routing with react-router': {
    language: 'React',
    title: 'Routing with react-router',
    task: 'Render a <Link to="/courses">Courses</Link> and a <Route path="/" element={<p>Course Directory</p>} /> inside MemoryRouter.',
    starter: 'import { MemoryRouter } from "react-router-dom";\nexport default function Nav() {\n  return <MemoryRouter><span>Home</span></MemoryRouter>;\n}',
    solution: 'import { MemoryRouter, Routes, Route, Link } from "react-router-dom";\nexport default function Nav() {\n  return <MemoryRouter><nav><Link to="/courses">Courses</Link></nav><Routes><Route path="/" element={<p>Course Directory</p>} /></Routes></MemoryRouter>;\n}',
    assertions: [
      { expectText: { selector: 'a', includes: 'Courses' } },
      { expectText: { selector: 'p', includes: 'Course Directory' } }
    ],
    hint: 'Import Routes, Route, and Link from "react-router-dom".'
  },
  'Server data with React Query': {
    language: 'React',
    title: 'Server data with React Query',
    task: 'Provide a QueryClient and read useQuery inside LeadsPanel to display "Loaded leads: 2".',
    starter: 'export default function App() {\n  return <p>Not connected</p>;\n}',
    solution: 'import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";\nconst qc = new QueryClient();\nfunction LeadsPanel() {\n  const { isLoading } = useQuery({ queryKey: ["leads"], queryFn: async () => [] });\n  return <p>{isLoading ? "Loading" : "Loaded leads: 2"}</p>;\n}\nexport default function App() {\n  return <QueryClientProvider client={qc}><LeadsPanel /></QueryClientProvider>;\n}',
    assertions: [
      { expectText: { selector: 'p', includes: 'Loaded leads: 2' } }
    ],
    hint: 'Wrap LeadsPanel in <QueryClientProvider client={qc}> and call useQuery.'
  },
  'Forms with react-hook-form and zod': {
    language: 'React',
    title: 'Forms with react-hook-form and zod',
    task: 'Validate the name input with zod schema on submit, showing "Invalid name" when empty and "Valid: Asha" when valid.',
    starter: 'import { z } from "zod";\nconst schema = z.object({ name: z.string().min(2) });\nexport default function LeadForm() {\n  return <form><input aria-label="Name" /><button type="submit">Save</button><p>Unvalidated</p></form>;\n}',
    solution: 'import { z } from "zod";\nimport { useState } from "react";\nconst schema = z.object({ name: z.string().min(2) });\nexport default function LeadForm() {\n  const [name, setName] = useState("");\n  const [status, setStatus] = useState("Enter name");\n  function submit(e: React.FormEvent) {\n    e.preventDefault();\n    const res = schema.safeParse({ name });\n    setStatus(res.success ? "Valid: " + res.data.name : "Invalid name");\n  }\n  return <form onSubmit={submit}><input aria-label="Name" value={name} onChange={e => setName(e.target.value)} /><button type="submit">Save</button><p>{status}</p></form>;\n}',
    assertions: [
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'p', includes: 'Invalid name' } },
      { action: 'type', selector: 'input', value: 'Asha' },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'p', includes: 'Valid: Asha' } }
    ],
    hint: 'Call schema.safeParse({ name }) in onSubmit and update status.'
  },
  'Component libraries: shadcn/ui and Radix': {
    language: 'React',
    title: 'Component libraries: shadcn/ui and Radix',
    task: 'Compose Card, CardHeader, CardTitle ("Course Card"), CardContent, and Button ("Enroll").',
    starter: 'import { Button } from "@/components/ui/button";\nexport default function Toolbar() {\n  return <Button>Action</Button>;\n}',
    solution: 'import { Button } from "@/components/ui/button";\nimport { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";\nexport default function Toolbar() {\n  return <Card><CardHeader><CardTitle>Course Card</CardTitle></CardHeader><CardContent><Button>Enroll</Button></CardContent></Card>;\n}',
    assertions: [
      { expectText: { selector: 'h3', includes: 'Course Card' } },
      { expectText: { selector: 'button', includes: 'Enroll' } }
    ],
    hint: 'Wrap <CardTitle>Course Card</CardTitle> and <Button>Enroll</Button> inside Card.'
  },
  'How rendering works': {
    language: 'React',
    title: 'How rendering works',
    task: 'Replace the local count variable with useState so clicking triggers a new render.',
    starter: 'export default function RenderCounter() {\n  let count = 0;\n  return <button type="button" onClick={() => { count += 1; }}>Clicks: {count}</button>;\n}',
    solution: 'import { useState } from "react";\nexport default function RenderCounter() {\n  const [count, setCount] = useState(0);\n  return <button type="button" onClick={() => setCount(c => c + 1)}>Clicks: {count}</button>;\n}',
    assertions: [
      { expectText: { selector: 'button', includes: 'Clicks: 0' } },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'button', includes: 'Clicks: 1' } }
    ],
    hint: 'Local variables do not schedule a render; use useState(0).'
  },
  'memo, useMemo and useCallback': {
    language: 'React',
    title: 'memo, useMemo and useCallback',
    task: 'Memoize the filtered rows with useMemo([query]) and render matching <li> items.',
    starter: 'import { useState } from "react";\nexport default function FilteredRows() {\n  const [query, setQuery] = useState("");\n  return <div><input aria-label="Filter" value={query} onChange={e => setQuery(e.target.value)} /><ul></ul></div>;\n}',
    solution: 'import { useMemo, useState } from "react";\nexport default function FilteredRows() {\n  const [query, setQuery] = useState("");\n  const rows = ["CSS", "React", "TypeScript"];\n  const visible = useMemo(() => rows.filter(r => r.toLowerCase().includes(query.toLowerCase())), [query]);\n  return <div><input aria-label="Filter" value={query} onChange={e => setQuery(e.target.value)} /><ul>{visible.map(r => <li key={r}>{r}</li>)}</ul></div>;\n}',
    assertions: [
      { expectCount: { selector: 'li', count: 3 } },
      { action: 'type', selector: 'input', value: 'react' },
      { expectCount: { selector: 'li', count: 1 } },
      { expectText: { selector: 'li', includes: 'React' } }
    ],
    hint: 'Compute visible with useMemo(() => rows.filter(...), [query]) and map to <li>.'
  },
  'Global state with zustand': {
    language: 'React',
    title: 'Global state with zustand',
    task: 'Implement inc in the Zustand store so clicking the button increments Saved: 0 to Saved: 1.',
    starter: 'import { create } from "zustand";\nconst useCounterStore = create<{ count: number; inc: () => void }>(() => ({ count: 0, inc: () => {} }));\nexport default function StoreDemo() {\n  const count = useCounterStore(s => s.count);\n  const inc = useCounterStore(s => s.inc);\n  return <button type="button" onClick={inc}>Saved: {count}</button>;\n}',
    solution: 'import { create } from "zustand";\nimport { useState } from "react";\nconst useCounterStore = create<{ count: number; inc: () => void }>((set) => ({ count: 0, inc: () => set(s => ({ count: s.count + 1 })) }));\nexport default function StoreDemo() {\n  const [, tick] = useState(0);\n  const count = useCounterStore(s => s.count);\n  const inc = useCounterStore(s => s.inc);\n  return <button type="button" onClick={() => { inc(); tick(t => t + 1); }}>Saved: {count}</button>;\n}',
    assertions: [
      { expectText: { selector: 'button', includes: 'Saved: 0' } },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'button', includes: 'Saved: 1' } }
    ],
    hint: 'Use set(s => ({ count: s.count + 1 })) inside create(...).'
  },
  'Code splitting with lazy and Suspense': {
    language: 'React',
    title: 'Code splitting with lazy and Suspense',
    task: 'Render ReportsPanel ("Reports Ready") inside <Suspense fallback={<p>Loading...</p>}>.',
    starter: 'import { Suspense } from "react";\nexport default function ReportsShell() {\n  return <Suspense fallback={<p>Loading...</p>}><p>Loading...</p></Suspense>;\n}',
    solution: 'import { Suspense } from "react";\nfunction ReportsPanel() { return <section><h2>Reports Ready</h2></section>; }\nexport default function ReportsShell() {\n  return <Suspense fallback={<p>Loading...</p>}><ReportsPanel /></Suspense>;\n}',
    assertions: [
      { expectText: { selector: 'h2', includes: 'Reports Ready' } }
    ],
    hint: 'Render <ReportsPanel /> inside Suspense.'
  },
  'Testing components': {
    language: 'React',
    title: 'Testing components',
    task: 'Render <h2>Welcome, Asha</h2> and <p>Ready for testing</p> from Greeting.',
    starter: 'export default function Greeting({ name = "Asha" }: { name?: string }) {\n  return <p>Pending</p>;\n}',
    solution: 'export default function Greeting({ name = "Asha" }: { name?: string }) {\n  return <section><h2>Welcome, {name}</h2><p>Ready for testing</p></section>;\n}',
    assertions: [
      { expectText: { selector: 'h2', includes: 'Welcome, Asha' } },
      { expectText: { selector: 'p', includes: 'Ready for testing' } }
    ],
    hint: 'Include both the <h2> heading and the <p> status text.'
  },
  'Next.js: App Router and server components': {
    language: 'React',
    title: 'Next.js: App Router and server components',
    task: 'Await course rows in the async server component and render two <li> elements inside <ul>.',
    starter: 'export default async function CoursesPage() {\n  return <main><h1>Courses</h1><ul></ul></main>;\n}',
    solution: 'export default async function CoursesPage() {\n  const rows = await Promise.resolve([{ id: 1, name: "CSS" }, { id: 2, name: "TypeScript" }]);\n  return <main><h1>Courses</h1><ul>{rows.map(r => <li key={r.id}>{r.name}</li>)}</ul></main>;\n}',
    assertions: [
      { expectText: { selector: 'h1', includes: 'Courses' } },
      { expectCount: { selector: 'li', count: 2 } }
    ],
    hint: 'Await Promise.resolve([...]) and map rows to <li key={r.id}>{r.name}</li>.'
  },
  'Accessibility in components': {
    language: 'React',
    title: 'Accessibility in components',
    task: 'Connect <label htmlFor="course-input">Course</label> to <input id="course-input" aria-describedby="course-help" /> and render #course-help.',
    starter: 'export default function AccessibleField() {\n  return <div><span>Course</span><input /></div>;\n}',
    solution: 'export default function AccessibleField() {\n  return <div><label htmlFor="course-input">Course</label><input id="course-input" aria-describedby="course-help" /><p id="course-help">Enter a course name</p></div>;\n}',
    assertions: [
      { expectText: { selector: 'label', includes: 'Course' } },
      { expectText: { selector: '#course-help', includes: 'Enter a course name' } }
    ],
    hint: 'Use a real <label htmlFor="course-input"> and matching input id plus <p id="course-help">.'
  },
  'useReducer': {
    language: 'React',
    title: 'useReducer',
    task: 'Finish the reducer. "added" must raise open by 1. "closed" must lower open by 1 and raise done by 1. Return a new object each time.',
    starter: 'import { useReducer } from "react";\n\ntype State = { open: number; done: number };\ntype Action = { type: "added" } | { type: "closed" };\n\nfunction reducer(state: State, action: Action): State {\n  return state;\n}\n\nexport default function Tickets() {\n  const [state, dispatch] = useReducer(reducer, { open: 0, done: 0 });\n  return <div>\n    <p>Open: {state.open}, done: {state.done}</p>\n    <button id="add" onClick={() => dispatch({ type: "added" })}>Add</button>\n    <button id="close" onClick={() => dispatch({ type: "closed" })}>Close one</button>\n  </div>;\n}',
    solution: 'import { useReducer } from "react";\n\ntype State = { open: number; done: number };\ntype Action = { type: "added" } | { type: "closed" };\n\nfunction reducer(state: State, action: Action): State {\n  if (action.type === "added") return { ...state, open: state.open + 1 };\n  return { open: state.open - 1, done: state.done + 1 };\n}\n\nexport default function Tickets() {\n  const [state, dispatch] = useReducer(reducer, { open: 0, done: 0 });\n  return <div>\n    <p>Open: {state.open}, done: {state.done}</p>\n    <button id="add" onClick={() => dispatch({ type: "added" })}>Add</button>\n    <button id="close" onClick={() => dispatch({ type: "closed" })}>Close one</button>\n  </div>;\n}',
    assertions: [
      { expectText: { selector: 'p', includes: 'Open: 0, done: 0' } },
      { action: 'click', selector: '#add' },
      { action: 'click', selector: '#add' },
      { expectText: { selector: 'p', includes: 'Open: 2, done: 0' } },
      { action: 'click', selector: '#close' },
      { expectText: { selector: 'p', includes: 'Open: 1, done: 1' } }
    ],
    hint: 'Check action.type with an if. Copy the fields that do not change with ...state.'
  },
  'Error boundaries and portals': {
    language: 'React',
    title: 'Error boundaries and portals',
    task: 'Open the report and the whole page disappears. Finish the boundary so that only the report is replaced by "Report failed".',
    starter: 'import { Component, useState } from "react";\n\nclass Boundary extends Component<{ children?: React.ReactNode }, { failed: boolean }> {\n  state = { failed: false };\n  render() {\n    return this.props.children;\n  }\n}\n\nfunction Report(): JSX.Element {\n  throw new Error("No data");\n}\n\nexport default function Page() {\n  const [open, setOpen] = useState(false);\n  return <main>\n    <h1>Leads</h1>\n    <button onClick={() => setOpen(true)}>Open report</button>\n    <Boundary>{open && <Report />}</Boundary>\n  </main>;\n}',
    solution: 'import { Component, useState } from "react";\n\nclass Boundary extends Component<{ children?: React.ReactNode }, { failed: boolean }> {\n  state = { failed: false };\n  static getDerivedStateFromError() {\n    return { failed: true };\n  }\n  render() {\n    if (this.state.failed) return <p role="alert">Report failed</p>;\n    return this.props.children;\n  }\n}\n\nfunction Report(): JSX.Element {\n  throw new Error("No data");\n}\n\nexport default function Page() {\n  const [open, setOpen] = useState(false);\n  return <main>\n    <h1>Leads</h1>\n    <button onClick={() => setOpen(true)}>Open report</button>\n    <Boundary>{open && <Report />}</Boundary>\n  </main>;\n}',
    assertions: [
      { expectText: { selector: 'h1', includes: 'Leads' } },
      { action: 'click', selector: 'button' },
      { expectText: { selector: '[role="alert"]', includes: 'Report failed' } },
      { expectText: { selector: 'h1', includes: 'Leads' } }
    ],
    hint: 'Add static getDerivedStateFromError() and return { failed: true }. In render, show <p role="alert">Report failed</p> when failed is true.'
  },
  'Concurrent rendering and transitions': {
    language: 'React',
    title: 'Concurrent rendering and transitions',
    task: 'The list uses the typed text directly, so the input has to wait for it. Give the list a deferred value. The last line reports whether the input was shown first.',
    starter: 'import { useEffect, useState } from "react";\n\nconst names = ["Asha", "Mia", "Omar", "Amina"];\n\nexport default function Search() {\n  const [text, setText] = useState("");\n  const listText = text;\n\n  // Runs when the page showed new text while the list was still on the old text.\n  const [inputFirst, setInputFirst] = useState(false);\n  useEffect(() => {\n    if (text !== listText) setInputFirst(true);\n  }, [text, listText]);\n\n  return <div>\n    <input aria-label="Search" value={text} onChange={e => setText(e.target.value)} />\n    <ul>{names.filter(n => n.toLowerCase().includes(listText)).map(n => <li key={n}>{n}</li>)}</ul>\n    <p>{inputFirst ? "The input was shown first" : "Both were shown together"}</p>\n  </div>;\n}',
    solution: 'import { useDeferredValue, useEffect, useState } from "react";\n\nconst names = ["Asha", "Mia", "Omar", "Amina"];\n\nexport default function Search() {\n  const [text, setText] = useState("");\n  const listText = useDeferredValue(text);\n\n  // Runs when the page showed new text while the list was still on the old text.\n  const [inputFirst, setInputFirst] = useState(false);\n  useEffect(() => {\n    if (text !== listText) setInputFirst(true);\n  }, [text, listText]);\n\n  return <div>\n    <input aria-label="Search" value={text} onChange={e => setText(e.target.value)} />\n    <ul>{names.filter(n => n.toLowerCase().includes(listText)).map(n => <li key={n}>{n}</li>)}</ul>\n    <p>{inputFirst ? "The input was shown first" : "Both were shown together"}</p>\n  </div>;\n}',
    assertions: [
      { expectCount: { selector: 'li', count: 4 } },
      { action: 'type', selector: 'input', value: 'mi' },
      { expectCount: { selector: 'li', count: 2 } },
      { expectText: { selector: 'p', includes: 'The input was shown first' } }
    ],
    hint: 'Import useDeferredValue and wrap the text with it: const listText = useDeferredValue(text).'
  },
  'Server rendering and hydration': {
    language: 'React',
    title: 'Server rendering and hydration',
    task: 'The page already contains the server\'s button. createRoot throws that button away and makes a new one. Keep the existing button and connect it with hydrateRoot.',
    starter: 'import { useRef, useState } from "react";\nimport { createRoot } from "react-dom/client";\n\nfunction Enroll() {\n  const [done, setDone] = useState(false);\n  return <button id="enroll" onClick={() => setDone(true)}>{done ? "Enrolled" : "Enroll"}</button>;\n}\n\nconst serverHtml = \'<button id="enroll">Enroll</button>\';\n\nexport default function Page() {\n  const box = useRef<HTMLDivElement>(null);\n  const first = useRef<HTMLElement>(null);\n  const [answer, setAnswer] = useState("not checked");\n\n  function start() {\n    first.current = document.querySelector("#enroll");\n    createRoot(box.current).render(<Enroll />);\n  }\n  function compare() {\n    setAnswer(document.querySelector("#enroll") === first.current ? "the server\'s button" : "a new button");\n  }\n\n  return <div>\n    <div ref={box} dangerouslySetInnerHTML={{ __html: serverHtml }} />\n    <button id="start" onClick={start}>Start React</button>\n    <button id="compare" onClick={compare}>Compare</button>\n    <p>On the page: {answer}</p>\n  </div>;\n}',
    solution: 'import { useRef, useState } from "react";\nimport { hydrateRoot } from "react-dom/client";\n\nfunction Enroll() {\n  const [done, setDone] = useState(false);\n  return <button id="enroll" onClick={() => setDone(true)}>{done ? "Enrolled" : "Enroll"}</button>;\n}\n\nconst serverHtml = \'<button id="enroll">Enroll</button>\';\n\nexport default function Page() {\n  const box = useRef<HTMLDivElement>(null);\n  const first = useRef<HTMLElement>(null);\n  const [answer, setAnswer] = useState("not checked");\n\n  function start() {\n    first.current = document.querySelector("#enroll");\n    hydrateRoot(box.current, <Enroll />);\n  }\n  function compare() {\n    setAnswer(document.querySelector("#enroll") === first.current ? "the server\'s button" : "a new button");\n  }\n\n  return <div>\n    <div ref={box} dangerouslySetInnerHTML={{ __html: serverHtml }} />\n    <button id="start" onClick={start}>Start React</button>\n    <button id="compare" onClick={compare}>Compare</button>\n    <p>On the page: {answer}</p>\n  </div>;\n}',
    assertions: [
      { expectText: { selector: '#enroll', includes: 'Enroll' } },
      { action: 'click', selector: '#start' },
      { action: 'click', selector: '#compare' },
      { expectText: { selector: 'p', includes: 'the server\'s button' } },
      { action: 'click', selector: '#enroll' },
      { expectText: { selector: '#enroll', includes: 'Enrolled' } }
    ],
    hint: 'hydrateRoot takes the box and the component together: hydrateRoot(box.current, <Enroll />). There is no render call.'
  },
  'Actions and forms in React 19': {
    language: 'React',
    title: 'Actions and forms in React 19',
    task: 'The form has an empty Action. Connect it to save with useActionState. An empty name must show "Enter a name". Any other name must show "Saved" and the name.',
    starter: 'import { useActionState } from "react";\n\nasync function save(_last: string, form: FormData) {\n  const name = String(form.get("name") ?? "").trim();\n  return name;\n}\n\nexport default function NewLead() {\n  const message = "";\n  return <form action={() => {}}>\n    <input name="name" aria-label="Name" />\n    <button>Save</button>\n    <p role="status">{message}</p>\n  </form>;\n}',
    solution: 'import { useActionState } from "react";\n\nasync function save(_last: string, form: FormData) {\n  const name = String(form.get("name") ?? "").trim();\n  if (!name) return "Enter a name";\n  return "Saved " + name;\n}\n\nexport default function NewLead() {\n  const [message, saveLead] = useActionState(save, "");\n  return <form action={saveLead}>\n    <input name="name" aria-label="Name" />\n    <button>Save</button>\n    <p role="status">{message}</p>\n  </form>;\n}',
    assertions: [
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'p', includes: 'Enter a name' } },
      { action: 'type', selector: 'input', value: 'Mia' },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'p', includes: 'Saved Mia' } }
    ],
    hint: 'const [message, saveLead] = useActionState(save, ""), then <form action={saveLead}>. The text that save returns becomes message.'
  },
  'Give a component memory': {
    language: 'React',
    title: 'Give a component memory',
    task: 'Start at Seats: 1 using useState so two clicks display Seats: 3.',
    starter: 'export default function SeatCounter() {\n  let seats = 1;\n  return <button type="button" onClick={() => { seats += 1; }}>Seats: {seats}</button>;\n}',
    solution: 'import { useState } from "react";\nexport default function SeatCounter() {\n  const [seats, setSeats] = useState(1);\n  return <button type="button" onClick={() => setSeats(n => n + 1)}>Seats: {seats}</button>;\n}',
    assertions: [
      { expectText: { selector: 'button', includes: 'Seats: 1' } },
      { action: 'click', selector: 'button' },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'button', includes: 'Seats: 3' } }
    ],
    hint: 'Store seats with useState(1) and call setSeats(n => n + 1) on click.'
  },
  'Derive a filtered list during render': {
    language: 'React',
    title: 'Derive a filtered list during render',
    task: 'Filter courses directly during render using query: "script" shows TypeScript; clearing restores 3 items.',
    starter: 'import { useState } from "react";\nconst courses = ["React", "TypeScript", "CSS"];\nexport default function CourseSearch() {\n  const [query, setQuery] = useState("");\n  const visible = courses;\n  return <><label>Search <input value={query} onChange={e => setQuery(e.target.value)} /></label><ul>{visible.map(t => <li key={t}>{t}</li>)}</ul></>;\n}',
    solution: 'import { useState } from "react";\nconst courses = ["React", "TypeScript", "CSS"];\nexport default function CourseSearch() {\n  const [query, setQuery] = useState("");\n  const visible = courses.filter(t => t.toLowerCase().includes(query.toLowerCase()));\n  return <><label>Search <input value={query} onChange={e => setQuery(e.target.value)} /></label><ul>{visible.map(t => <li key={t}>{t}</li>)}</ul></>;\n}',
    assertions: [
      { expectCount: { selector: 'li', count: 3 } },
      { action: 'type', selector: 'input', value: 'script' },
      { expectCount: { selector: 'li', count: 1 } },
      { expectText: { selector: 'li', includes: 'TypeScript' } },
      { action: 'type', selector: 'input', value: '' },
      { expectCount: { selector: 'li', count: 3 } }
    ],
    hint: 'Compute visible = courses.filter(t => t.toLowerCase().includes(query.toLowerCase())).'
  },
  'Split a Next.js page at its interactive boundary': {
    language: 'React',
    title: 'Split a Next.js page at its interactive boundary',
    task: 'Keep the heading in Page and isolate interactive toggle state inside SaveButton (Save <-> Saved).',
    starter: 'export default function Page() {\n  return <main><h1>React</h1><button type="button">Save</button></main>;\n}',
    solution: 'import { useState } from "react";\nfunction SaveButton() {\n  const [saved, setSaved] = useState(false);\n  return <button type="button" aria-pressed={saved} onClick={() => setSaved(s => !s)}>{saved ? "Saved" : "Save"}</button>;\n}\nexport default function Page() {\n  return <main><h1>React</h1><SaveButton /></main>;\n}',
    assertions: [
      { expectText: { selector: 'h1', includes: 'React' } },
      { expectText: { selector: 'button', includes: 'Save' } },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'button', includes: 'Saved' } }
    ],
    hint: 'Extract SaveButton with useState(false) and aria-pressed={saved}.'
  },
  'Preserve identity when sorting a list': {
    language: 'React',
    title: 'Preserve identity when sorting a list',
    task: 'Key each Row by course.id (not array index) so sorting by title moves Angular first while keeping row identity.',
    starter: 'import { useState } from "react";\nfunction Row({ title }: { title: string }) {\n  const [note, setNote] = useState("");\n  return <li><span>{title}</span><input aria-label={title} value={note} onChange={e => setNote(e.target.value)} /></li>;\n}\nexport default function CourseList() {\n  const [items] = useState([{ id: 7, title: "Vue" }, { id: 3, title: "Angular" }]);\n  return <div><button type="button">Sort</button><ul>{items.map((c, index) => <Row key={index} title={c.title} />)}</ul></div>;\n}',
    solution: 'import { useState } from "react";\nfunction Row({ title }: { title: string }) {\n  const [note, setNote] = useState("");\n  return <li><span>{title}</span><input aria-label={title} value={note} onChange={e => setNote(e.target.value)} /></li>;\n}\nexport default function CourseList() {\n  const [items, setItems] = useState([{ id: 7, title: "Vue" }, { id: 3, title: "Angular" }]);\n  return <div><button type="button" onClick={() => setItems(xs => [...xs].sort((a, b) => a.title.localeCompare(b.title)))}>Sort</button><ul>{items.map(c => <Row key={c.id} title={c.title} />)}</ul></div>;\n}',
    assertions: [
      { expectCount: { selector: 'li', count: 2 } },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'li:first-child', includes: 'Angular' } }
    ],
    hint: 'Sort a copied array on click and pass key={c.id} to Row.'
  },
  'Compose queued state changes': {
    language: 'React',
    title: 'Compose queued state changes',
    task: 'Use updater functions inside addTwo so one click adds 2 (0 -> 2 -> 4).',
    starter: 'import { useState } from "react";\nexport default function QueuedCounter() {\n  const [count, setCount] = useState(0);\n  function addTwo() {\n    setCount(count + 1);\n    setCount(count + 1);\n  }\n  return <button type="button" onClick={addTwo}>Count: {count}</button>;\n}',
    solution: 'import { useState } from "react";\nexport default function QueuedCounter() {\n  const [count, setCount] = useState(0);\n  function addTwo() {\n    setCount(n => n + 1);\n    setCount(n => n + 1);\n  }\n  return <button type="button" onClick={addTwo}>Count: {count}</button>;\n}',
    assertions: [
      { expectText: { selector: 'button', includes: 'Count: 0' } },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'button', includes: 'Count: 2' } },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'button', includes: 'Count: 4' } }
    ],
    hint: 'Replace setCount(count + 1) with setCount(n => n + 1).'
  },
  'Profile a list before memoizing it': {
    language: 'React',
    title: 'Profile a list before memoizing it',
    task: 'Memoize filtered rows with useMemo([query]) so toggling theme keeps rows stable and typing "css" filters to 1 item.',
    starter: 'import { useState } from "react";\nexport default function MemoizedCourses() {\n  const [theme, setTheme] = useState("light");\n  return <section className={theme}><button type="button" onClick={() => setTheme(t => t === "light" ? "dark" : "light")}>Theme: {theme}</button><input aria-label="Query" /><ul></ul></section>;\n}',
    solution: 'import { useMemo, useState } from "react";\nconst rows = [{ id: 1, title: "CSS" }, { id: 2, title: "React" }];\nexport default function MemoizedCourses() {\n  const [theme, setTheme] = useState("light");\n  const [query, setQuery] = useState("");\n  const visible = useMemo(() => rows.filter(r => r.title.toLowerCase().includes(query.toLowerCase())), [query]);\n  return <section className={theme}><button type="button" onClick={() => setTheme(t => t === "light" ? "dark" : "light")}>Theme: {theme}</button><input aria-label="Query" value={query} onChange={e => setQuery(e.target.value)} /><ul>{visible.map(r => <li key={r.id}>{r.title}</li>)}</ul></section>;\n}',
    assertions: [
      { expectCount: { selector: 'li', count: 2 } },
      { action: 'click', selector: 'button' },
      { expectText: { selector: 'button', includes: 'Theme: dark' } },
      { action: 'type', selector: 'input', value: 'css' },
      { expectCount: { selector: 'li', count: 1 } }
    ],
    hint: 'Compute visible with useMemo(..., [query]) so theme changes reuse the filtered list.'
  }
};

function tsLabValue(value) {
  if (Array.isArray(value)) return value.map(tsLabValue);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, tsLabValue(value[key])]));
  }
  return value;
}

async function runTsSolutionCheck(sourceOrCompiledJs, cases = [], options = {}) {
  if (options?.mode === 'tsconfig') {
    let parsed;
    try {
      parsed = JSON.parse(String(sourceOrCompiledJs || ''));
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Root tsconfig.json must be a JSON object.');
      }
    } catch (err) {
      return { passed: false, error: 'Invalid JSON: ' + (err?.message || String(err)), results: [] };
    }
    const opts = parsed.compilerOptions && typeof parsed.compilerOptions === 'object' ? parsed.compilerOptions : {};
    const results = [];
    for (let i = 0; i < cases.length; i++) {
      const [input, expected] = cases[i];
      const reqFlags = Array.isArray(input?.requireFlags) ? input.requireFlags : [];
      const flagsOk = reqFlags.every(flag => Boolean(opts[flag]));
      let catchesHole = true;
      let probeDiag = '';
      if (input?.probe && typeof options?.compileProbe === 'function') {
        const probeRes = await options.compileProbe(input.probe, opts);
        probeDiag = probeRes?.error || '';
        catchesHole = expected?.catchesHole ? Boolean(probeRes?.error) : !probeRes?.error;
      }
      const pass = flagsOk && catchesHole;
      results.push({
        index: i,
        passed: pass,
        flagsOk,
        catchesHole,
        diagnostic: probeDiag,
        actual: {
          validJson: true,
          strict: Boolean(opts.strict),
          noUncheckedIndexedAccess: Boolean(opts.noUncheckedIndexedAccess),
          catchesHole
        },
        expected
      });
    }
    return { passed: results.length > 0 && results.every(r => r.passed), results };
  }

  let solveFn;
  try {
    solveFn = typeof options?.evaluate === 'function' ? options.evaluate(sourceOrCompiledJs) : null;
  } catch (err) {
    return { passed: false, error: err?.message || String(err), results: [] };
  }
  if (typeof solveFn !== 'function') {
    return { passed: false, error: 'Define a solve(input) function to run test cases.', results: [] };
  }

  const results = [];
  for (let i = 0; i < cases.length; i++) {
    const [input, expected] = cases[i];
    try {
      const clonedInput = typeof structuredClone === 'function'
        ? structuredClone(input)
        : (input === undefined ? undefined : JSON.parse(JSON.stringify(input)));
      const actual = await solveFn(clonedInput);
      const pass = JSON.stringify(tsLabValue(actual)) === JSON.stringify(tsLabValue(expected));
      results.push({ index: i, passed: pass, actual, expected });
    } catch (err) {
      results.push({ index: i, passed: false, error: err?.message || String(err), expected });
    }
  }
  return { passed: results.length > 0 && results.every(r => r.passed), results };
}

function buildReactAssertionRunnerScript(assertions = [], options = {}) {
  const runId = Number.isFinite(Number(options?.runId)) ? Number(options.runId) : 1;
  const serializedAssertions = JSON.stringify(assertions || []).replace(/</g, '\\u003c');
  return `(async function () {
    var __assertions = ${serializedAssertions};
    var __results = [];
    var __wait = function () { return new Promise(function (resolve) { setTimeout(resolve, 20); }); };
    var __setInputValue = function (el, val) {
      var str = String(val == null ? "" : val);
      var proto = el.tagName === "TEXTAREA"
        ? (globalThis.HTMLTextAreaElement && globalThis.HTMLTextAreaElement.prototype)
        : (globalThis.HTMLInputElement && globalThis.HTMLInputElement.prototype);
      var desc = proto && Object.getOwnPropertyDescriptor(proto, "value");
      if (desc && typeof desc.set === "function") desc.set.call(el, str);
      else el.value = str;
      if (typeof el.dispatchEvent === "function") {
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }
    };
    await __wait();
    var root = document.querySelector("#typed-root");
    for (var i = 0; i < __assertions.length; i++) {
      var step = __assertions[i] || {};
      try {
        if (step.action === "click") {
          var target = root && root.querySelector ? root.querySelector(step.selector) : null;
          if (!target) throw Error("Missing element for click: " + step.selector);
          if (typeof target.click === "function") target.click();
          else if (typeof target.dispatchEvent === "function") target.dispatchEvent(new Event("click", { bubbles: true }));
          await __wait();
          __results.push({ index: i, passed: true, detail: "Clicked " + step.selector });
        } else if (step.action === "type") {
          var inputEl = root && root.querySelector ? root.querySelector(step.selector) : null;
          if (!inputEl) throw Error("Missing element for type: " + step.selector);
          __setInputValue(inputEl, step.value);
          await __wait();
          __results.push({ index: i, passed: true, detail: "Typed " + JSON.stringify(step.value) + " into " + step.selector });
        } else if (step.expectText) {
          var textEl = root && root.querySelector ? root.querySelector(step.expectText.selector) : null;
          var actualText = textEl ? String(textEl.textContent || "") : "";
          var ok = actualText.indexOf(String(step.expectText.includes || "")) >= 0;
          __results.push({
            index: i,
            passed: ok,
            detail: ok
              ? step.expectText.selector + " includes " + JSON.stringify(step.expectText.includes)
              : "Expected " + step.expectText.selector + " to include " + JSON.stringify(step.expectText.includes) + ", got " + JSON.stringify(actualText)
          });
        } else if (step.expectCount) {
          var list = root && root.querySelectorAll ? root.querySelectorAll(step.expectCount.selector) : [];
          var count = list ? list.length : 0;
          var countOk = count === Number(step.expectCount.count);
          __results.push({
            index: i,
            passed: countOk,
            detail: countOk
              ? step.expectCount.selector + " count is " + count
              : "Expected " + step.expectCount.count + " of " + step.expectCount.selector + ", got " + count
          });
        }
      } catch (err) {
        __results.push({ index: i, passed: false, detail: String(err && err.message ? err.message : err) });
      }
    }
    var allPassed = __results.length > 0 && __results.every(function (r) { return r.passed; });
    parent.postMessage({ kind: "react-assertions", id: ${JSON.stringify(runId)}, passed: allPassed, results: __results }, "*");
  })();`;
}

async function runTsLabCase(source, input, expected, options = {}) {
  const signal = options?.signal;
  if (signal?.aborted) return { error: 'Execution stopped.' };
  if (options?.mode === 'tsconfig') {
    const check = await runTsSolutionCheck(source, [[input, expected]], {
      mode: 'tsconfig',
      compileProbe: (probe, compilerOptions) => compileTypedSource(probe, false, '__tsconfigProbe', { signal, compilerOptions })
    });
    const first = check.results[0];
    return {
      result: first?.actual ?? null,
      passed: Boolean(check.passed),
      error: check.error || (!check.passed && first?.diagnostic ? 'Probe diagnostic: ' + first.diagnostic : undefined),
      lines: first?.diagnostic ? ['TS diagnostic: ' + first.diagnostic] : []
    };
  }

  const hook = typeof recorderName === 'function' ? recorderName(source) : '__typedPlayback';
  const compiled = await compileTypedSource(source, false, hook, { signal });
  if (signal?.aborted) return { error: 'Execution stopped.' };
  if (compiled.error) {
    return { error: 'TypeScript line ' + compiled.line + ': ' + compiled.error, line: compiled.line, passed: false };
  }
  if (typeof loadTsShims === 'function') await loadTsShims();
  if (signal?.aborted) return { error: 'Execution stopped.' };

  const wrappedJs = `${compiled.code}\nconst __solveFn = typeof solve === "function" ? solve : (module.exports.solve || module.exports.default);\nif (typeof __solveFn !== "function") throw Error("Define a solve(input) function.");\nPromise.resolve(__solveFn(${JSON.stringify(input).replace(/</g, '\\u003c')})).then(function(val){ parent.postMessage({ kind: "ts-lab-result", id: 1, result: val }, "*"); }, function(err){ parent.postMessage({ kind: "typed-error", id: 1, line: globalThis[${JSON.stringify(hook)}]?.line || 1, error: String(err && err.message ? err.message : err) }, "*"); });`;
  const html = typedFrameSrcdoc({ js: wrappedJs, jsx: false, hook, runId: 1 });

  return new Promise(resolve => {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.title = 'TypeScript exercise runner';
    let settled = false;
    const lines = [];
    const finish = data => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      window.removeEventListener('message', listen);
      signal?.removeEventListener?.('abort', onAbort);
      frame.remove();
      resolve(data);
    };
    const onAbort = () => finish({ error: 'Execution stopped.' });
    const listen = e => {
      if (signal?.aborted || e.source !== frame.contentWindow) return;
      if (e.data?.kind === 'typed-trace') { options?.onTrace?.(e.data.trace); return; }
      if (e.data?.kind === 'typed-console') { lines.push(e.data.text); return; }
      if (e.data?.kind === 'ts-lab-result') { finish({ result: e.data.result, lines }); return; }
      if (e.data?.kind === 'typed-error') { finish({ error: e.data.error, line: e.data.line, lines }); }
    };
    const timer = setTimeout(() => finish({ error: 'TypeScript runner timed out.', lines }), 5500);
    window.addEventListener('message', listen, signal ? { signal } : undefined);
    signal?.addEventListener?.('abort', onAbort, { once: true });
    frame.srcdoc = html;
    document.body.append(frame);
  });
}

async function runReactLabCase(source, assertions = [], options = {}) {
  const signal = options?.signal;
  if (signal?.aborted) return { error: 'Execution stopped.', passed: false, results: [] };
  const hook = typeof recorderName === 'function' ? recorderName(source) : '__typedPlayback';
  const compiled = await compileTypedSource(source, true, hook, { signal, autoWrapReact: true });
  if (signal?.aborted) return { error: 'Execution stopped.', passed: false, results: [] };
  if (compiled.error) {
    return { error: 'TypeScript line ' + compiled.line + ': ' + compiled.error, line: compiled.line, passed: false, results: [] };
  }
  if (typeof loadTsShims === 'function') await loadTsShims();
  const reactSources = typeof loadReactScriptSources === 'function' ? await loadReactScriptSources() : [];
  if (signal?.aborted) return { error: 'Execution stopped.', passed: false, results: [] };

  const componentName = source.match(/export\s+(?:default\s+)?(?:function|class|const|let|var)\s+(\w+)/)?.[1] || 'default';
  const runnerScript = options?.verifyAssertions ? buildReactAssertionRunnerScript(assertions, { runId: 1 }) : '';
  const combinedJs = runnerScript ? `${compiled.code}\n;setTimeout(function(){ ${runnerScript} }, 0);` : compiled.code;
  const html = typedFrameSrcdoc({ js: combinedJs, jsx: true, hook, runId: 1, componentName, reactSources, autoWrapReact: true });

  return { html, compiled, hook };
}

function tsLabMarkup(lab) {
  return `<section class="road-reading lab ts-lab"><h3>TypeScript playground</h3><p>${escapeHtml(lab.task)}</p>
    <label for="lab-case">Example case</label><select id="lab-case">${lab.cases.map((_, i) => `<option value="${i}">Case ${i + 1}</option>`).join('')}</select>
    <pre id="lab-input"></pre><label for="lab-code">${lab.mode === 'tsconfig' ? 'Your tsconfig.json' : 'Your TypeScript code'}</label><textarea id="lab-code" spellcheck="false" rows="10"></textarea>
    <div class="actions"><button type="button" class="primary" id="lab-run">Run case</button><button type="button" class="secondary" id="lab-test">Check all cases</button></div>
    <pre id="lab-log" role="status" aria-live="polite"></pre>${typeof executionPlaybackMarkup === 'function' ? executionPlaybackMarkup('TypeScript') : ''}<details><summary>Worked solution</summary><pre>${escapeHtml(lab.solution)}</pre></details></section>`;
}

function reactLabMarkup(lab) {
  const checksSummary = (lab.assertions || []).map((a, i) => {
    if (a.action) return `${i + 1}. ${a.action} ${a.selector}${a.value !== undefined ? ' -> ' + JSON.stringify(a.value) : ''}`;
    if (a.expectText) return `${i + 1}. expect ${a.expectText.selector} includes ${JSON.stringify(a.expectText.includes)}`;
    if (a.expectCount) return `${i + 1}. expect ${a.expectCount.count} ${a.expectCount.selector} element(s)`;
    return `${i + 1}. check`;
  }).join('\n');
  return `<section class="road-reading lab react-lab"><h3>React playground</h3><p>${escapeHtml(lab.task)}</p>
    <label for="lab-code">Your React component</label><textarea id="lab-code" spellcheck="false" rows="11"></textarea>
    <div class="actions"><button type="button" class="primary" id="lab-run">Run preview</button><button type="button" class="secondary" id="lab-test">Check assertions</button></div>
    <pre id="lab-log" role="status" aria-live="polite"></pre><div class="typed-result" data-react-lab-preview></div>
    ${typeof executionPlaybackMarkup === 'function' ? executionPlaybackMarkup('React') : ''}
    <details><summary>Assertion checks</summary><pre>${escapeHtml(checksSummary)}</pre></details>
    <details><summary>Worked solution</summary><pre>${escapeHtml(lab.solution)}</pre></details></section>`;
}

function bindTsLab(lab, key, options = {}) {
  const signal = options?.signal ?? (typeof currentRouteSignal === 'function' ? currentRouteSignal() : undefined);
  if (signal?.aborted) return;
  const code = document.querySelector('#lab-code');
  const select = document.querySelector('#lab-case');
  const out = document.querySelector('#lab-log');
  const run = document.querySelector('#lab-run');
  const testBtn = document.querySelector('#lab-test');
  if (!code || !run || !testBtn) return;

  code.value = lab.starter;
  if (typeof bindDraft === 'function') bindDraft(code, key + '.lab', { signal });

  function displayCase() {
    const idx = Number(select?.value || 0);
    const [input, expected] = lab.cases[idx];
    const inputEl = document.querySelector('#lab-input');
    if (inputEl) inputEl.textContent = JSON.stringify(input) + '\nExpected: ' + JSON.stringify(expected);
  }
  displayCase();
  if (select) select.onchange = displayCase;

  const editorApi = typeof enhanceCodeEditor === 'function'
    ? enhanceCodeEditor(code, { starter: lab.starter, draftKey: key + '.lab', onRun: () => run.click(), statusEl: out, showReset: true, signal })
    : { clearError() {}, highlightLine() {} };
  const playback = typeof bindExecutionPlayback === 'function'
    ? bindExecutionPlayback(code, select, 'example.ts', { signal })
    : { reset() {}, append() {}, finish() {} };
  const actions = run?.closest?.('.actions') || code?.closest?.('.lab')?.querySelector?.('.actions') || run?.parentElement;
  if (actions && typeof attachSnapshotShareButton === 'function') {
    attachSnapshotShareButton(actions, () => ({ ...(typeof readSnapshotRouteParams === 'function' ? readSnapshotRouteParams() : { course: '', lesson: 0, step: 0 }), code: code.value, input: '' }), { signal });
  }

  async function execute(indices) {
    if (signal?.aborted) return;
    run.disabled = testBtn.disabled = true;
    editorApi.clearError();
    if (out) out.textContent = 'Checking TypeScript…';
    const text = code.value;
    const report = [];
    let firstErrorLine = 0;
    playback.reset(indices.length === 1);
    try {
      for (const i of indices) {
        if (signal?.aborted) return;
        const [input, expected] = lab.cases[i];
        const reply = await runTsLabCase(text, input, expected, {
          signal,
          mode: lab.mode,
          onTrace: indices.length === 1 ? batch => playback.append(batch) : undefined
        });
        if (signal?.aborted) return;
        const pass = lab.mode === 'tsconfig'
          ? Boolean(reply.passed)
          : (!reply.error && JSON.stringify(tsLabValue(reply.result)) === JSON.stringify(tsLabValue(expected)));
        if (reply.error && !firstErrorLine && reply.line) firstErrorLine = Number(reply.line) || 0;
        report.push(`Case ${i + 1} · ${pass ? 'Passed' : 'Try again'}`, ...(reply.lines || []));
        if (reply.error) report.push(String(reply.error));
        else report.push('Returned: ' + (JSON.stringify(tsLabValue(reply.result)) ?? 'undefined'));
        if (!pass) {
          report.push('Expected: ' + JSON.stringify(expected));
          if (lab.hint) report.push('Hint: ' + lab.hint);
        }
      }
      if (signal?.aborted) return;
      if (firstErrorLine > 0 && typeof createErrorJumpButton === 'function') {
        editorApi.highlightLine(firstErrorLine);
        out.replaceChildren(createErrorJumpButton(firstErrorLine, editorApi), document.createTextNode('\n' + report.join('\n')));
      } else if (out) {
        out.textContent = report.join('\n');
      }
    } catch (err) {
      if (!signal?.aborted && out) out.textContent = 'Runner error: ' + (err?.message || String(err));
    } finally {
      if (!signal?.aborted) {
        run.disabled = testBtn.disabled = false;
        playback.finish();
      }
    }
  }

  run.onclick = () => execute([Number(select?.value || 0)]);
  testBtn.onclick = () => execute(lab.cases.map((_, i) => i));
}

function bindReactLab(lab, key, options = {}) {
  const signal = options?.signal ?? (typeof currentRouteSignal === 'function' ? currentRouteSignal() : undefined);
  if (signal?.aborted) return;
  const code = document.querySelector('#lab-code');
  const out = document.querySelector('#lab-log');
  const run = document.querySelector('#lab-run');
  const testBtn = document.querySelector('#lab-test');
  const preview = document.querySelector('[data-react-lab-preview]');
  if (!code || !run || !testBtn) return;

  code.value = lab.starter;
  if (typeof bindDraft === 'function') bindDraft(code, key + '.lab', { signal });

  const editorApi = typeof enhanceCodeEditor === 'function'
    ? enhanceCodeEditor(code, { starter: lab.starter, draftKey: key + '.lab', onRun: () => run.click(), statusEl: out, showReset: true, signal })
    : { clearError() {}, highlightLine() {} };
  const playback = typeof bindExecutionPlayback === 'function'
    ? bindExecutionPlayback(code, null, 'CourseView.tsx', { signal })
    : { reset() {}, append() {}, finish() {} };
  const actions = run?.closest?.('.actions') || code?.closest?.('.lab')?.querySelector?.('.actions') || run?.parentElement;
  if (actions && typeof attachSnapshotShareButton === 'function') {
    attachSnapshotShareButton(actions, () => ({ ...(typeof readSnapshotRouteParams === 'function' ? readSnapshotRouteParams() : { course: '', lesson: 0, step: 0 }), code: code.value, input: '' }), { signal });
  }

  let frame = null;
  let runId = 0;

  async function execute(verifyAssertions) {
    if (signal?.aborted) return;
    frame?.remove();
    const id = ++runId;
    run.disabled = testBtn.disabled = true;
    editorApi.clearError();
    if (out) out.textContent = verifyAssertions ? 'Checking React assertions…' : 'Compiling and rendering React…';
    playback.reset(!verifyAssertions);
    try {
      const prepared = await runReactLabCase(code.value, lab.assertions || [], { signal, verifyAssertions });
      if (id !== runId || signal?.aborted) return;
      if (prepared.error) {
        if (prepared.line && typeof showTypedLineError === 'function') showTypedLineError(out, editorApi, prepared.line, prepared.error);
        else if (out) out.textContent = prepared.error;
        playback.finish();
        return;
      }
      frame = document.createElement('iframe');
      frame.className = 'typed-frame';
      frame.setAttribute('sandbox', 'allow-scripts allow-forms');
      frame.title = 'React lab preview';
      (preview || document.body).append(frame);
      frame.srcdoc = prepared.html;
    } catch (err) {
      if (!signal?.aborted && out) out.textContent = err?.message || String(err);
      playback.finish();
    } finally {
      if (!signal?.aborted) run.disabled = testBtn.disabled = false;
    }
  }

  window.addEventListener('message', event => {
    if (signal?.aborted || event.source !== frame?.contentWindow) return;
    if (event.data?.kind === 'typed-trace') playback.append(event.data.trace);
    if (event.data?.kind === 'typed-console' && out) out.textContent += (out.textContent ? '\n' : '') + event.data.text;
    if (event.data?.kind === 'typed-error') {
      if (typeof showTypedLineError === 'function') showTypedLineError(out, editorApi, event.data.line, event.data.error);
      else if (out) out.textContent = event.data.error;
      playback.finish();
    }
    if (event.data?.kind === 'typed-done') {
      if (out && !out.textContent) out.textContent = 'Component mounted. Click "Check assertions" to grade your solution.';
      playback.finish();
    }
    if (event.data?.kind === 'react-assertions') {
      const summary = (event.data.results || []).map(r => `${r.passed ? 'PASS' : 'FAIL'}: ${r.detail}`).join('\n');
      if (out) out.textContent = (event.data.passed ? 'All assertions passed.\n' : 'Some assertions failed.\n') + summary + (!event.data.passed && lab.hint ? '\nHint: ' + lab.hint : '');
      playback.finish();
    }
  }, signal ? { signal } : undefined);

  run.onclick = () => execute(false);
  testBtn.onclick = () => execute(true);
}
