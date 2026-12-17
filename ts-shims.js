// Ambient TypeScript declarations, compilation preparation, and runtime module shims
// for the TypeScript & React browser playgrounds.

const TS_AMBIENT_LIB = {
  'playground-dom.d.ts': `
declare const console: {
  log(...args: unknown[]): void;
  warn(...args: unknown[]): void;
  error(...args: unknown[]): void;
  info(...args: unknown[]): void;
};
declare function alert(message?: unknown): void;
declare function setTimeout(handler: (...args: any[]) => void, timeout?: number, ...args: any[]): number;
declare function clearTimeout(id?: number): void;
declare function setInterval(handler: (...args: any[]) => void, timeout?: number, ...args: any[]): number;
declare function clearInterval(id?: number): void;

interface Storage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  clear(): void;
}
declare const localStorage: Storage;

interface RequestInit {
  method?: string;
  headers?: Record<string, string>;
  body?: any;
}
interface Response {
  readonly ok: boolean;
  readonly status: number;
  json(): Promise<any>;
  text(): Promise<string>;
}
declare const Response: {
  new (body?: any, init?: any): Response;
  json(data: unknown, init?: any): Response;
};
declare function fetch(input: string | URL, init?: RequestInit): Promise<Response>;

interface HTMLElement {
  focus(): void;
  blur(): void;
  [key: string]: any;
}
interface HTMLDivElement extends HTMLElement {}
interface HTMLInputElement extends HTMLElement {
  value: string;
  name: string;
  checked: boolean;
}
interface HTMLFormElement extends HTMLElement {}
interface HTMLButtonElement extends HTMLElement {
  disabled: boolean;
}
interface Element {
  [key: string]: any;
}
interface Document {
  title: string;
  body: HTMLElement;
  querySelector(selector: string): HTMLElement | null;
  getElementById(id: string): HTMLElement | null;
}
declare const document: Document;
interface Window {
  [key: string]: unknown;
}
declare const window: Window;
interface URL {
  href: string;
  pathname: string;
  search: string;
}
declare var URL: {
  new (url: string, base?: string): URL;
  prototype: URL;
};
`.trim(),

  'playground-react.d.ts': `
declare namespace React {
  type ReactNode = string | number | boolean | null | undefined | JSX.Element | ReactNode[];
  type SetStateAction<S> = S | ((prevState: S) => S);
  type Dispatch<A> = (value: A) => void;
  interface SyntheticEvent<T = Element> {
    preventDefault(): void;
    stopPropagation(): void;
    target: T;
    currentTarget: T;
  }
  interface FormEvent<T = Element> extends SyntheticEvent<T> {}
  interface ChangeEvent<T = Element> extends SyntheticEvent<T> {
    target: T;
  }
  interface KeyboardEvent<T = Element> extends SyntheticEvent<T> {
    key: string;
    code: string;
  }
  interface MouseEvent<T = Element> extends SyntheticEvent<T> {
    button: number;
  }
  type ComponentType<P = any> = ((props: P) => any) | (new (props: P) => any);
  interface Context<T> {
    Provider: ComponentType<{ value: T; children?: ReactNode }>;
    Consumer: ComponentType<{ children: (value: T) => ReactNode }>;
  }
  interface RefObject<T> {
    current: T | null;
  }
  interface HTMLAttributes<T = HTMLElement> {
    id?: string;
    className?: string;
    role?: string;
    tabIndex?: number;
    children?: ReactNode;
    ref?: RefObject<T> | ((el: T | null) => void);
    onClick?: (e: MouseEvent<T>) => void;
    onKeyDown?: (e: KeyboardEvent<T>) => void;
    onChange?: (e: ChangeEvent<T>) => void;
    onSubmit?: (e: FormEvent<T>) => void;
    [prop: string]: any;
  }
  const Fragment: ComponentType<{ children?: ReactNode }>;
  function createElement(type: any, props?: any, ...children: any[]): JSX.Element;
  function useState<S>(initialState: S | (() => S)): [S, Dispatch<SetStateAction<S>>];
  function useState<S = undefined>(): [S | undefined, Dispatch<SetStateAction<S | undefined>>];
  function useId(): string;
  function useLayoutEffect(effect: () => void | (() => void), deps?: readonly any[]): void;
  function useSyncExternalStore<T>(subscribe: (notify: () => void) => () => void, getSnapshot: () => T, getServerSnapshot?: () => T): T;
  type Ref<T> = RefObject<T> | ((value: T | null) => void) | null;
  function useImperativeHandle<T, R extends T>(ref: Ref<T> | undefined, create: () => R, deps?: readonly any[]): void;
  function forwardRef<T, P = {}>(render: (props: P, ref: Ref<T>) => JSX.Element): ComponentType<P & { ref?: Ref<T> }>;
  function useEffect(effect: () => void | (() => void), deps?: readonly any[]): void;
  function useRef<T>(initialValue: T): { current: T };
  function useRef<T>(initialValue: T | null): RefObject<T>;
  function createContext<T>(defaultValue: T): Context<T>;
  function useContext<T>(context: Context<T>): T;
  function memo<T extends ComponentType<any>>(component: T): T;
  function useMemo<T>(factory: () => T, deps: readonly any[]): T;
  function useCallback<T extends (...args: any[]) => any>(callback: T, deps: readonly any[]): T;
  function lazy<T extends ComponentType<any>>(factory: () => Promise<{ default: T }>): T;
  const Suspense: ComponentType<{ fallback?: ReactNode; children?: ReactNode }>;
  class Component<P = {}, S = {}> {
    constructor(props: P);
    readonly props: P;
    state: S;
    setState(next: Partial<S> | ((prevState: S, props: P) => Partial<S> | null)): void;
    render(): ReactNode;
  }
  function useReducer<S, A>(reducer: (state: S, action: A) => S, initialState: S): [S, Dispatch<A>];
  function useReducer<S, A, I>(reducer: (state: S, action: A) => S, initialArg: I, init: (arg: I) => S): [S, Dispatch<A>];
  function startTransition(callback: () => void): void;
  function useTransition(): [boolean, (callback: () => void) => void];
  function useDeferredValue<T>(value: T): T;
  function useActionState<S>(action: (lastState: S, formData: FormData) => S | Promise<S>, initialState: S): [S, (formData: FormData) => void, boolean];
  function useOptimistic<S, V = S>(value: S, update?: (current: S, optimisticValue: V) => S): [S, (optimisticValue: V) => void];
  function use<T>(source: Promise<T> | Context<T>): T;
}

interface FormData {
  get(name: string): string | null;
  getAll(name: string): string[];
  has(name: string): boolean;
}

declare namespace JSX {
  interface Element {}
  interface IntrinsicAttributes {
    key?: string | number | null;
  }
  interface IntrinsicElements {
    input: React.HTMLAttributes<HTMLInputElement> & {
      name?: string;
      value?: string | number;
      type?: string;
      placeholder?: string;
      disabled?: boolean;
      checked?: boolean;
    };
    form: React.HTMLAttributes<HTMLFormElement> & {
      action?: string | ((formData: FormData) => void | Promise<void>);
    };
    button: React.HTMLAttributes<HTMLButtonElement> & {
      type?: 'button' | 'submit' | 'reset';
      disabled?: boolean;
    };
    label: React.HTMLAttributes<HTMLElement> & {
      htmlFor?: string;
    };
    div: React.HTMLAttributes<HTMLDivElement>;
    [elemName: string]: React.HTMLAttributes<any>;
  }
}
`.trim(),

  'playground-modules.d.ts': `
declare module "react" {
  export import ReactNode = React.ReactNode;
  export import FormEvent = React.FormEvent;
  export import ChangeEvent = React.ChangeEvent;
  export import KeyboardEvent = React.KeyboardEvent;
  export import MouseEvent = React.MouseEvent;
  export import ComponentType = React.ComponentType;
  export const Fragment: typeof React.Fragment;
  export const createElement: typeof React.createElement;
  export const useState: typeof React.useState;
  export const useId: typeof React.useId;
  export const useLayoutEffect: typeof React.useLayoutEffect;
  export const useImperativeHandle: typeof React.useImperativeHandle;
  export const useSyncExternalStore: typeof React.useSyncExternalStore;
  export const forwardRef: typeof React.forwardRef;
  export const useEffect: typeof React.useEffect;
  export const useRef: typeof React.useRef;
  export const createContext: typeof React.createContext;
  export const useContext: typeof React.useContext;
  export const memo: typeof React.memo;
  export const useMemo: typeof React.useMemo;
  export const useCallback: typeof React.useCallback;
  export const lazy: typeof React.lazy;
  export const Suspense: typeof React.Suspense;
  export import Component = React.Component;
  export const useReducer: typeof React.useReducer;
  export const startTransition: typeof React.startTransition;
  export const useTransition: typeof React.useTransition;
  export const useDeferredValue: typeof React.useDeferredValue;
  export const useActionState: typeof React.useActionState;
  export const useOptimistic: typeof React.useOptimistic;
  export const use: typeof React.use;
  export default React;
}

declare module "react-dom" {
  export function createPortal(children: React.ReactNode, container: any): JSX.Element;
  export function useFormStatus(): { pending: boolean; data: FormData | null };
}

declare module "react-dom/client" {
  export interface Root {
    render(children: React.ReactNode): void;
    unmount(): void;
  }
  export function createRoot(container: any): Root;
  export function hydrateRoot(container: any, initialChildren: React.ReactNode): Root;
}

declare module "react-router-dom" {
  export const BrowserRouter: React.ComponentType<{ children?: React.ReactNode }>;
  export const MemoryRouter: React.ComponentType<{ initialEntries?: string[]; children?: React.ReactNode }>;
  export const Routes: React.ComponentType<{ children?: React.ReactNode }>;
  export const Route: React.ComponentType<{ path?: string; element?: React.ReactNode; children?: React.ReactNode }>;
  export const Link: React.ComponentType<{ to: string; children?: React.ReactNode }>;
  export const Navigate: React.ComponentType<{ to: string; replace?: boolean }>;
  export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>(): T;
  export function useNavigate(): (to: string | number) => void;
}

declare module "@tanstack/react-query" {
  export class QueryClient {
    invalidateQueries(options?: { queryKey?: readonly unknown[] }): Promise<void>;
  }
  export const QueryClientProvider: React.ComponentType<{ client: QueryClient; children?: React.ReactNode }>;
  export function useQuery<TData = any>(options: {
    queryKey: readonly unknown[];
    queryFn: () => Promise<TData>;
    staleTime?: number;
  }): {
    data: TData;
    isLoading: boolean;
    error: unknown;
    refetch: () => void;
  };
  export function useMutation<TData = any, TVariables = any>(options: {
    mutationFn: (variables: TVariables) => Promise<TData>;
    onSuccess?: (data: TData) => void;
  }): {
    mutate: (variables: TVariables) => void;
    mutateAsync: (variables: TVariables) => Promise<TData>;
    isPending: boolean;
    error: unknown;
  };
  export function useQueryClient(): QueryClient;
}

declare module "zustand" {
  export type SetState<T> = (
    partial: Partial<T> | ((state: T) => Partial<T>),
    replace?: boolean
  ) => void;
  export type GetState<T> = () => T;
  export type StateCreator<T> = (set: SetState<T>, get: GetState<T>, api: any) => T;
  export interface UseBoundStore<T> {
    (): T;
    <U>(selector: (state: T) => U): U;
  }
  export function create<T>(): (creator: StateCreator<T>) => UseBoundStore<T>;
  export function create<T>(creator: StateCreator<T>): UseBoundStore<T>;
}

declare module "zustand/middleware" {
  import type { StateCreator } from "zustand";
  export function persist<T>(
    creator: StateCreator<T>,
    options: { name: string }
  ): StateCreator<T>;
}

declare module "zod" {
  export interface ZodIssue {
    message: string;
    path: (string | number)[];
  }
  export interface ZodError<T = any> {
    flatten(): {
      formErrors: string[];
      fieldErrors: Partial<Record<keyof T, string[]>>;
    };
    issues: ZodIssue[];
  }
  export interface ZodType<Output = any> {
    readonly _output: Output;
    optional(): ZodType<Output | undefined>;
    default(val: Output): ZodType<Output>;
    safeParse(data: unknown): { success: true; data: Output } | { success: false; error: ZodError<Output> };
    parse(data: unknown): Output;
  }
  export interface ZodString extends ZodType<string> {
    min(length: number, message?: string): ZodString;
    max(length: number, message?: string): ZodString;
    regex(re: RegExp, message?: string): ZodString;
    email(message?: string): ZodString;
  }
  export type InferShape<T extends Record<string, ZodType<any>>> = {
    [K in keyof T]: T[K]["_output"];
  };
  export const z: {
    string(): ZodString;
    number(): ZodType<number>;
    boolean(): ZodType<boolean>;
    enum<T extends readonly [string, ...string[]]>(values: T): ZodType<T[number]>;
    object<T extends Record<string, ZodType<any>>>(shape: T): ZodType<InferShape<T>>;
  };
  export namespace z {
    export type infer<T extends ZodType<any>> = T["_output"];
  }
}

declare module "react-hook-form" {
  export interface FieldError {
    message?: string;
    type?: string;
  }
  export interface UseFormReturn<TFieldValues extends Record<string, any> = Record<string, any>> {
    register(name: keyof TFieldValues | string): {
      name: string;
      onChange: (...args: any[]) => any;
      onBlur: (...args: any[]) => any;
      ref: (el: any) => void;
    };
    handleSubmit(onValid: (data: TFieldValues) => any): (e?: any) => Promise<void>;
    formState: {
      errors: Partial<Record<keyof TFieldValues, FieldError>>;
      isSubmitting: boolean;
    };
  }
  export function useForm<TFieldValues extends Record<string, any> = Record<string, any>>(options?: {
    resolver?: any;
    defaultValues?: Partial<TFieldValues>;
  }): UseFormReturn<TFieldValues>;
}

declare module "@hookform/resolvers/zod" {
  export function zodResolver(schema: any): any;
}

declare module "@testing-library/react" {
  export function render(ui: JSX.Element): { container: HTMLElement };
  export const screen: {
    getByLabelText(text: string | RegExp): HTMLElement;
    getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement;
    getByText(text: string | RegExp): HTMLElement;
  };
  export const fireEvent: {
    click(el: HTMLElement): void;
    change(el: HTMLElement, init?: any): void;
  };
  export function waitFor<T>(fn: () => T | Promise<T>): Promise<T>;
}

declare module "@testing-library/user-event" {
  const userEvent: {
    setup(): typeof userEvent;
    type(el: HTMLElement, text: string): Promise<void>;
    click(el: HTMLElement): Promise<void>;
  };
  export default userEvent;
}

declare module "@/lib/db" {
  export interface DbLead {
    id: number;
    name: string;
    phone: string;
    score: number;
    status: string;
  }
  export const db: {
    lead: {
      findMany(args?: { take?: number }): Promise<DbLead[]>;
    };
  };
}

declare module "@/components/ui/button" {
  export const Button: React.ComponentType<
    React.HTMLAttributes<HTMLButtonElement> & {
      variant?: string;
      size?: string;
      asChild?: boolean;
      disabled?: boolean;
    }
  >;
}

declare module "@/components/ui/dialog" {
  export const Dialog: React.ComponentType<{
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    children?: React.ReactNode;
  }>;
  export const DialogTrigger: React.ComponentType<{
    asChild?: boolean;
    children?: React.ReactNode;
  }>;
  export const DialogContent: React.ComponentType<{ children?: React.ReactNode }>;
  export const DialogHeader: React.ComponentType<{ children?: React.ReactNode }>;
  export const DialogTitle: React.ComponentType<{ children?: React.ReactNode }>;
}

declare module "@/components/ui/card" {
  export const Card: React.ComponentType<React.HTMLAttributes<HTMLDivElement>>;
  export const CardHeader: React.ComponentType<React.HTMLAttributes<HTMLDivElement>>;
  export const CardTitle: React.ComponentType<React.HTMLAttributes<HTMLDivElement>>;
  export const CardContent: React.ComponentType<React.HTMLAttributes<HTMLDivElement>>;
}
`.trim()
};

function hasIdentifier(source, name) {
  return new RegExp(`\\b${name}\\b`).test(source);
}

function isTypeDeclared(source, name) {
  return new RegExp(`\\b(?:interface|type|enum|class)\\s+${name}\\b`).test(source);
}

function isValueDeclared(source, name) {
  const declRe = new RegExp(
    `\\b(?:function|class|const|let|var|enum)\\s+${name}\\b|\\b(?:const|let|var)\\s*(?:\\[[^\\]]*\\b${name}\\b[^\\]]*\\]|\\{[^}]*\\b${name}\\b[^}]*\\})|import\\s+(?:[^;{}]*\\b${name}\\b|\\{[^}]*\\b${name}\\b[^}]*\\})`
  );
  return declRe.test(source);
}

/**
 * Build an ambient `.d.ts` preamble tailored safely to `source` without colliding
 * with declarations inside `source` itself (such as local `interface Lead`).
 */
function buildAmbientPreamble(source, options = {}) {
  const src = String(source || '');
  const parts = [];
  if (options?.ambientPreamble) {
    parts.push(String(options.ambientPreamble));
  }

  const needsLead = hasIdentifier(src, 'Lead') && !isTypeDeclared(src, 'Lead');
  const needsLeadStatus = (hasIdentifier(src, 'LeadStatus') || needsLead) && !isTypeDeclared(src, 'LeadStatus');
  if (needsLeadStatus) {
    parts.push('type LeadStatus = "NEW" | "CALLED" | "ENROLLED" | "LOST";');
  }
  if (needsLead) {
    parts.push(
      'interface Lead { id: number; name: string; phone: string; score: number; status: LeadStatus; email?: string; assignedTo?: string | null; readonly createdAt: Date; }'
    );
  }

  if (hasIdentifier(src, 'req') && !isValueDeclared(src, 'req')) {
    parts.push('declare const req: { body: unknown; params: Record<string, string>; query: Record<string, string> };');
  }
  if (hasIdentifier(src, 'res') && !isValueDeclared(src, 'res')) {
    parts.push('declare const res: { status(code: number): typeof res; json(body: unknown): void; send(body?: unknown): void };');
  }

  if (/@(?:Controller|Get|Post|Put|Delete|UseGuards|Param)\b/.test(src)) {
    parts.push(
      'declare function Controller(prefix?: string): ClassDecorator;',
      'declare function Get(path?: string): MethodDecorator;',
      'declare function Post(path?: string): MethodDecorator;',
      'declare function UseGuards(...guards: any[]): ClassDecorator & MethodDecorator;',
      'declare function Param(name?: string): ParameterDecorator;',
      'declare class JwtAuthGuard {}',
      'declare class LeadsService { findOne(id: string): any; }'
    );
  }
  if (/@(?:Entity|PrimaryGeneratedColumn|Column)\b/.test(src)) {
    parts.push(
      'declare function Entity(name?: string): ClassDecorator;',
      'declare function PrimaryGeneratedColumn(): PropertyDecorator;',
      'declare function Column(options?: any): PropertyDecorator;'
    );
  }

  const reactHooks = ['useState', 'useEffect', 'useRef', 'createContext', 'useContext', 'memo', 'useMemo', 'useCallback', 'lazy', 'Suspense', 'useReducer', 'useTransition', 'startTransition', 'useDeferredValue', 'useActionState', 'useOptimistic'];
  for (const hook of reactHooks) {
    if (hasIdentifier(src, hook) && !isValueDeclared(src, hook)) {
      parts.push(`declare const ${hook}: typeof React.${hook};`);
    }
  }

  const routerSymbols = ['BrowserRouter', 'Routes', 'Route', 'Link', 'Navigate'];
  for (const sym of routerSymbols) {
    if (hasIdentifier(src, sym) && !isValueDeclared(src, sym)) {
      parts.push(`declare const ${sym}: React.ComponentType<any>;`);
    }
  }

  if (hasIdentifier(src, 'test') && !isValueDeclared(src, 'test')) {
    parts.push('declare function test(name: string, fn: () => void | Promise<void>): void;');
  }
  if (hasIdentifier(src, 'vi') && !isValueDeclared(src, 'vi')) {
    parts.push('declare const vi: { fn<T extends (...args: any[]) => any = (...args: any[]) => any>(impl?: T): T & { mock: { calls: any[][] } } };');
  }
  if (hasIdentifier(src, 'expect') && !isValueDeclared(src, 'expect')) {
    parts.push(
      'declare function expect(actual: unknown): { toBe(expected: unknown): void; toEqual(expected: unknown): void; toHaveBeenCalledWith(...args: unknown[]): void; toHaveBeenCalled(): void; toBeTruthy(): void };'
    );
  }

  const helperDecls = {
    Spinner: 'declare function Spinner(props?: any): JSX.Element;',
    EmptyState: 'declare function EmptyState(props?: any): JSX.Element;',
    LeadList: 'declare function LeadList(props: { leads: Lead[] }): JSX.Element;',
    LeadForm: 'declare function LeadForm(props?: any): JSX.Element;',
    ExpensiveChart: 'declare function ExpensiveChart(props?: any): JSX.Element;',
    LeadRow: 'declare function LeadRow(props: RowProps): JSX.Element;',
    CourseRow: 'declare function CourseRow(props?: any): JSX.Element;',
    LeadsPage: 'declare function LeadsPage(props?: any): JSX.Element;',
    LeadDetail: 'declare function LeadDetail(props?: any): JSX.Element;',
    NotFound: 'declare function NotFound(props?: any): JSX.Element;',
    Props: 'interface Props { isLoading?: boolean; error?: unknown; leads: Lead[]; filter: string; [key: string]: any; }',
    RowProps: 'interface RowProps { lead: Lead; onSelect: (id: number) => void; [key: string]: any; }',
    ModalProps: 'interface ModalProps { open: boolean; onClose: () => void; title: string; children?: React.ReactNode; }',
    User: 'interface User { id?: string | number; name: string; email?: string; }',
    NewLead: 'interface NewLead { name: string; phone: string; email?: string; }',
    api: 'declare const api: { get(url: string, config?: any): Promise<{ data: any }>; post(url: string, data?: any): Promise<{ data: any }> };',
    io: 'declare function io(url: any): { on(event: string, cb: (...args: any[]) => void): void; disconnect(): void };',
    count: 'declare const count: number;',
    refresh: 'declare function refresh(): void;',
    addLead: 'declare function addLead(lead?: any): void;',
    byScore: 'declare function byScore(a: Lead, b: Lead): number;',
    setSelected: 'declare function setSelected(id: number): void;',
    setCount: 'declare const setCount: React.Dispatch<React.SetStateAction<number>>;',
    expensiveFilter: 'declare function expensiveFilter(rows: any[], query: string): any[];',
    rows: 'declare const rows: any[];',
    query: 'declare const query: string;'
  };

  for (const [name, decl] of Object.entries(helperDecls)) {
    const typeOnly = name === 'Props' || name === 'RowProps' || name === 'ModalProps' || name === 'User' || name === 'NewLead';
    const declared = typeOnly ? isTypeDeclared(src, name) : isValueDeclared(src, name);
    if (hasIdentifier(src, name) && !declared) {
      parts.push(decl);
    }
  }
  if (hasIdentifier(src, 'courses') && !isValueDeclared(src, 'courses') && !/\{\s*courses\b/.test(src)) {
    parts.push('declare const courses: string[];');
  }

  // `db` may be imported in one virtual section (page.tsx) and used globally in another (route.ts).
  const virtualFiles = options?.virtualFiles || {};
  const virtualEntries = Object.values(virtualFiles);
  const dbNeededInAnyFile = virtualEntries.length
    ? virtualEntries.some(code => hasIdentifier(code, 'db') && !isValueDeclared(code, 'db'))
    : hasIdentifier(src, 'db') && !isValueDeclared(src, 'db');
  if (dbNeededInAnyFile) {
    parts.push('declare const db: { lead: { findMany(args?: { take?: number }): Promise<Lead[]> } };');
  }

  if (/\bdeclare\s+global\b/.test(src)) {
    for (const match of src.matchAll(/\bdeclare\s+module\s+["']([^"']+)["']/g)) {
      const modName = match[1];
      if (modName && !TS_AMBIENT_LIB['playground-modules.d.ts'].includes(`"${modName}"`)) {
        parts.push(`declare module "${modName}" {}`);
      }
    }
  }

  return parts.join('\n');
}

function splitMultiFileSnippet(source) {
  const lines = source.split(/\r?\n/);
  const headerRe = /^[ \t]*\/\/[ \t]*((?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+\.(?:tsx?|jsx?))(?:\s|$)/;
  const sections = [];
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(headerRe);
    if (match) {
      sections.push({ file: match[1], headerLine: i });
    }
  }
  if (sections.length < 2) return null;

  const virtualFiles = {};
  const fileLineOffsets = {};
  let mainFile = sections[0].file;

  for (let i = 0; i < sections.length; i++) {
    const start = sections[i].headerLine;
    const end = i + 1 < sections.length ? sections[i + 1].headerLine : lines.length;
    const body = lines.slice(start, end).join('\n');
    virtualFiles[sections[i].file] = body;
    fileLineOffsets[sections[i].file] = start;
    if (/\bexport\s+default\b/.test(body)) {
      mainFile = sections[i].file;
    }
  }

  return { mainFile, virtualFiles, fileLineOffsets };
}

function inspectTopLevelControlFlow(source, mainFile) {
  let hasTopLevelAwait = false;
  let hasTopLevelReturn = false;
  let hasModuleSyntax = false;
  let importEndLine = 0;

  if (typeof ts !== 'undefined') {
    const kind = /\.tsx$/i.test(mainFile)
      ? ts.ScriptKind.TSX
      : /\.jsx$/i.test(mainFile)
        ? ts.ScriptKind.JSX
        : /\.js$/i.test(mainFile)
          ? ts.ScriptKind.JS
          : ts.ScriptKind.TS;
    const sf = ts.createSourceFile(mainFile, source, ts.ScriptTarget.ES2022, true, kind);

    for (const stmt of sf.statements) {
      if (ts.isImportDeclaration(stmt) || ts.isImportEqualsDeclaration(stmt) || (ts.isExpressionStatement(stmt) && ts.isStringLiteral(stmt.expression))) {
        const endPos = stmt.getEnd();
        const line = sf.getLineAndCharacterOfPosition(endPos).line + 1;
        if (line > importEndLine) importEndLine = line;
      } else {
        break;
      }
    }

    function visit(node) {
      if (
        ts.isFunctionDeclaration(node) ||
        ts.isFunctionExpression(node) ||
        ts.isArrowFunction(node) ||
        ts.isMethodDeclaration(node) ||
        ts.isGetAccessorDeclaration(node) ||
        ts.isSetAccessorDeclaration(node) ||
        ts.isConstructorDeclaration(node)
      ) {
        return;
      }
      if (ts.isReturnStatement(node)) hasTopLevelReturn = true;
      if (ts.isAwaitExpression(node) || (ts.isForOfStatement(node) && node.awaitModifier)) hasTopLevelAwait = true;
      if (
        ts.isImportDeclaration(node) ||
        ts.isExportDeclaration(node) ||
        ts.isExportAssignment(node) ||
        (ts.canHaveModifiers(node) && (ts.getModifiers(node) || []).some(m => m.kind === ts.SyntaxKind.ExportKeyword))
      ) {
        hasModuleSyntax = true;
      }
      ts.forEachChild(node, visit);
    }
    ts.forEachChild(sf, visit);
  } else {
    hasTopLevelAwait = /(?:^|[\s=;])await\s+/m.test(source);
    hasTopLevelReturn = /^[ \t]*return\b/m.test(source);
    hasModuleSyntax = /^\s*(?:import|export)\b/m.test(source);
  }

  return { hasTopLevelAwait, hasTopLevelReturn, hasModuleSyntax, importEndLine };
}

function hasTopLevelHookCall(node) {
  let found = false;
  function walk(n) {
    if (found) return;
    if (ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n)) return;
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && /^use[A-Z]/.test(n.expression.text)) {
      found = true;
      return;
    }
    ts.forEachChild(n, walk);
  }
  walk(node);
  return found;
}

function autoWrapReactSource(source, mainFile) {
  if (typeof ts === 'undefined') return source;
  const sf = ts.createSourceFile(mainFile, source, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
  const stmts = sf.statements;
  if (!stmts.length) return source;

  const hasModifier = (node, kind) =>
    Boolean(ts.canHaveModifiers && ts.canHaveModifiers(node) && (ts.getModifiers(node) || []).some(m => m.kind === kind));

  for (const stmt of stmts) {
    if (ts.isExportAssignment(stmt)) return source;
    if (hasModifier(stmt, ts.SyntaxKind.ExportKeyword) && hasModifier(stmt, ts.SyntaxKind.DefaultKeyword)) {
      return source;
    }
  }

  const lastStmt = stmts[stmts.length - 1];
  if (ts.isExpressionStatement(lastStmt)) {
    let expr = lastStmt.expression;
    while (ts.isParenthesizedExpression(expr)) expr = expr.expression;
    if (ts.isJsxElement(expr) || ts.isJsxSelfClosingElement(expr) || ts.isJsxFragment(expr)) {
      const prefix = source.slice(0, lastStmt.getStart(sf));
      const jsxText = source.slice(expr.getStart(sf), expr.end);
      return `${prefix}export default function __OrbitPreview() {\n  return (\n${jsxText}\n  );\n}`;
    }
  }

  const components = [];
  let firstHookIdx = -1;
  for (let i = 0; i < stmts.length; i++) {
    const stmt = stmts[i];
    if (ts.isFunctionDeclaration(stmt) && stmt.name && /^[A-Z]/.test(stmt.name.text)) {
      components.push(stmt.name.text);
      continue;
    }
    if (ts.isVariableStatement(stmt)) {
      const decls = stmt.declarationList.declarations;
      const isPascalComponent = decls.some(d => ts.isIdentifier(d.name) && /^[A-Z]/.test(d.name.text));
      if (isPascalComponent) {
        for (const d of decls) {
          if (ts.isIdentifier(d.name) && /^[A-Z]/.test(d.name.text)) components.push(d.name.text);
        }
        continue;
      }
      if (firstHookIdx < 0 && hasTopLevelHookCall(stmt)) {
        firstHookIdx = i;
      }
      continue;
    }
    if (firstHookIdx < 0 && ts.isExpressionStatement(stmt) && hasTopLevelHookCall(stmt)) {
      firstHookIdx = i;
    }
  }

  if (firstHookIdx >= 0) {
    const splitPos = stmts[firstHookIdx].getStart(sf);
    const prefix = source.slice(0, splitPos);
    const trailing = source.slice(splitPos);
    const provider = components.find(name => /Provider$/.test(name));
    if (provider) {
      return `${prefix}function __OrbitHookDemo() {\n${trailing}\n  return React.createElement("div", null, "Context ready");\n}\nexport default function __OrbitPreview() {\n  return React.createElement(${provider}, null, React.createElement(__OrbitHookDemo));\n}`;
    }
    return `${prefix}export default function __OrbitPreview() {\n${trailing}\n  return React.createElement("div", null, "Hook preview ready");\n}`;
  }

  if (components.length > 0) {
    const primary = components.find(name => !new RegExp(`<${name}\\b`).test(source)) || components[components.length - 1];
    return `${source}\nexport default ${primary};`;
  }

  return source;
}

/**
 * Prepare virtual files, multi-file splits, and safe top-level wrappers for TypeScript compilation.
 */
function prepareTypeScriptCompilation({ source = '', jsx = false, files = null, allowTopLevelReturn, autoWrapReact } = {}) {
  const src = String(source || '');
  const split = splitMultiFileSnippet(src);
  const virtualFiles = Object.assign({}, files || {});
  const fileLineOffsets = {};
  let mainFile = jsx ? 'component.tsx' : 'example.ts';
  let lineOffset = 0;
  let importEndLine = 0;

  if (split) {
    Object.assign(virtualFiles, split.virtualFiles);
    Object.assign(fileLineOffsets, split.fileLineOffsets);
    mainFile = split.mainFile;
  } else {
    let prepared = src;
    if (jsx && autoWrapReact !== false) {
      prepared = autoWrapReactSource(prepared, mainFile);
    }
    const flow = inspectTopLevelControlFlow(prepared, mainFile);
    importEndLine = flow.importEndLine;

    const shouldWrapAsync = flow.hasTopLevelAwait && !flow.hasModuleSyntax;
    const shouldWrapSync = !shouldWrapAsync && (Boolean(allowTopLevelReturn) || flow.hasTopLevelReturn);

    if (shouldWrapAsync || shouldWrapSync) {
      const opener = shouldWrapAsync ? '(async function () {' : '(function () {';
      const lines = prepared.split(/\r?\n/);
      if (importEndLine > 0 && importEndLine < lines.length) {
        lines.splice(importEndLine, 0, opener);
        lines.push('})();');
        prepared = lines.join('\n');
      } else {
        importEndLine = 0;
        prepared = opener + '\n' + prepared + '\n})();';
      }
      lineOffset = 1;
    } else if (/\bdeclare\s+global\b/.test(prepared) && !flow.hasModuleSyntax) {
      prepared = prepared + '\nexport {};';
    }

    virtualFiles[mainFile] = prepared;
  }

  // Provide virtual module files for relative imports referenced by playground snippets when not defined locally.
  const stubRelativeModules = {
    'LeadCard.tsx': 'export function LeadCard(_props: any): JSX.Element { return null as any; }\n',
    'NewLeadForm.tsx': 'export function NewLeadForm(_props: { onCreate?: (lead: any) => void }): JSX.Element { return null as any; }\n',
    'LeadFilter.tsx': 'export function LeadFilter(): JSX.Element { return null as any; }\n',
    'pages/ReportsPage.tsx': 'export default function ReportsPage(): JSX.Element { return null as any; }\n'
  };
  for (const [relPath, stubCode] of Object.entries(stubRelativeModules)) {
    const stem = relPath.replace(/\.\w+$/, '');
    const alreadyProvided = Object.keys(virtualFiles).some(k => k.replace(/\.\w+$/, '') === stem);
    if (!alreadyProvided && src.includes('./' + stem)) {
      virtualFiles[relPath] = stubCode;
    }
  }

  return { mainFile, virtualFiles, lineOffset, importEndLine, fileLineOffsets };
}

/**
 * Factory creating runtime module shims for CommonJS `require(name)` inside the
 * CSP-sandboxed preview iframe. Must stay free of `eval`, `new Function`, and `</script`.
 */
function createRuntimeModuleShims(React, ReactDOM, helpers) {
  const h = helpers || {};
  const R = React || {
    Fragment: 'Fragment',
    createElement: function (type, props) {
      return { type: type, props: props || {} };
    }
  };
  const createEl = R.createElement || function (type, props) { return { type: type, props: props || {} }; };
  const Fragment = R.Fragment || 'Fragment';

  function passThrough(name) {
    return function ShimComponent(props) {
      const p = props || {};
      return createEl(Fragment, null, p.children || (p.element !== undefined ? p.element : null));
    };
  }

  function simpleTag(tag, defaultProps) {
    return function TagShim(props) {
      const merged = Object.assign({}, defaultProps || {}, props || {});
      return createEl(tag, merged, merged.children);
    };
  }

  function makeZodSchema(validator) {
    const schema = {
      _optional: false,
      _hasDefault: false,
      _defaultVal: undefined,
      optional: function () {
        const next = makeZodSchema(validator);
        next._optional = true;
        return next;
      },
      default: function (val) {
        const next = makeZodSchema(validator);
        next._hasDefault = true;
        next._defaultVal = val;
        return next;
      },
      safeParse: function (data) {
        if (data === undefined && schema._hasDefault) {
          return { success: true, data: schema._defaultVal };
        }
        if (data === undefined && schema._optional) {
          return { success: true, data: undefined };
        }
        return validator(data);
      },
      parse: function (data) {
        const res = schema.safeParse(data);
        if (!res.success) {
          const msg = (res.error && res.error.issues && res.error.issues[0] && res.error.issues[0].message) || 'Validation failed';
          throw new Error(msg);
        }
        return res.data;
      }
    };
    return schema;
  }

  const z = {
    string: function () {
      const checks = [];
      const api = makeZodSchema(function (val) {
        if (typeof val !== 'string') {
          return { success: false, error: { flatten: function () { return { formErrors: [], fieldErrors: {} }; }, issues: [{ message: 'Expected string', path: [] }] } };
        }
        for (let i = 0; i < checks.length; i++) {
          const msg = checks[i](val);
          if (msg) {
            return { success: false, error: { flatten: function () { return { formErrors: [], fieldErrors: {} }; }, issues: [{ message: msg, path: [] }] } };
          }
        }
        return { success: true, data: val };
      });
      api.min = function (n, msg) { checks.push(function (v) { return v.length < n ? (msg || 'Too short') : null; }); return api; };
      api.max = function (n, msg) { checks.push(function (v) { return v.length > n ? (msg || 'Too long') : null; }); return api; };
      api.regex = function (re, msg) { checks.push(function (v) { return !re.test(v) ? (msg || 'Invalid format') : null; }); return api; };
      api.email = function (msg) { checks.push(function (v) { return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? (msg || 'Invalid email') : null; }); return api; };
      return api;
    },
    number: function () {
      return makeZodSchema(function (val) {
        return typeof val === 'number' && !Number.isNaN(val)
          ? { success: true, data: val }
          : { success: false, error: { flatten: function () { return { formErrors: [], fieldErrors: {} }; }, issues: [{ message: 'Expected number', path: [] }] } };
      });
    },
    boolean: function () {
      return makeZodSchema(function (val) {
        return typeof val === 'boolean'
          ? { success: true, data: val }
          : { success: false, error: { flatten: function () { return { formErrors: [], fieldErrors: {} }; }, issues: [{ message: 'Expected boolean', path: [] }] } };
      });
    },
    enum: function (values) {
      return makeZodSchema(function (val) {
        return values.indexOf(val) >= 0
          ? { success: true, data: val }
          : { success: false, error: { flatten: function () { return { formErrors: [], fieldErrors: {} }; }, issues: [{ message: 'Invalid enum value', path: [] }] } };
      });
    },
    object: function (shape) {
      return makeZodSchema(function (val) {
        const input = val && typeof val === 'object' ? val : {};
        const out = {};
        const fieldErrors = {};
        const issues = [];
        const keys = Object.keys(shape || {});
        for (let i = 0; i < keys.length; i++) {
          const k = keys[i];
          const res = shape[k].safeParse(input[k]);
          if (res.success) {
            if (res.data !== undefined) out[k] = res.data;
          } else {
            const firstMsg = (res.error && res.error.issues && res.error.issues[0] && res.error.issues[0].message) || 'Invalid value';
            fieldErrors[k] = [firstMsg];
            issues.push({ message: firstMsg, path: [k] });
          }
        }
        if (issues.length) {
          return {
            success: false,
            error: {
              flatten: function () { return { formErrors: [], fieldErrors: fieldErrors }; },
              issues: issues
            }
          };
        }
        return { success: true, data: out };
      });
    }
  };

  function createZustand(creator) {
    if (typeof creator !== 'function') {
      return function (innerCreator) {
        return createZustand(innerCreator);
      };
    }
    let state;
    const listeners = new Set();
    const set = function (partial) {
      const next = typeof partial === 'function' ? partial(state) : partial;
      state = Object.assign({}, state, next);
      listeners.forEach(function (listener) { listener(state); });
    };
    const get = function () { return state; };
    state = creator(set, get, { setState: set, getState: get });
    return function useStore(selector) {
      return typeof selector === 'function' ? selector(state) : state;
    };
  }

  function persistZustand(creator, options) {
    return function (set, get, api) {
      const initial = creator(function (partial) {
        set(partial);
        try {
          if (typeof localStorage !== 'undefined' && options && options.name) {
            localStorage.setItem(options.name, JSON.stringify(get()));
          }
        } catch {}
      }, get, api);
      return initial;
    };
  }

  function QueryClient() {
    this.invalidateQueries = function () { return Promise.resolve(); };
  }

  const memoryDom = new Map();
  const formState = { onCreate: null, values: {} };
  function getNode(key) {
    if (!memoryDom.has(key)) memoryDom.set(key, { key: key, value: '' });
    return memoryDom.get(key);
  }

  const userEventApi = {
    setup: function () { return userEventApi; },
    type: async function (el, text) {
      const val = String(text || '');
      if (el) {
        el.value = val;
        if (typeof el.key === 'string' && el.key.indexOf('label:') === 0) {
          formState.values[el.key.slice(6).toLowerCase()] = val;
        }
      }
    },
    click: async function (el) {
      if (typeof formState.onCreate === 'function' && (!el || /save/i.test(String(el.key || '')))) {
        formState.onCreate(Object.assign({}, formState.values));
      }
    }
  };

  // The vendored runtime is React 18. These stand-ins give lessons the React 19 form features.
  function withReact19(base) {
    if (typeof base.useState !== 'function') return { react: base, useFormStatus: function () { return { pending: false, data: null }; } };
    const idle = { pending: false, data: null };
    const FormStatus = base.createContext(idle);
    const isPromise = function (value) { return Boolean(value) && typeof value.then === 'function'; };
    let running = 0;
    let undo = [];

    // Runs an Action. Optimistic values last until the last running Action has settled.
    function runAction(action, done, failed) {
      running++;
      const settle = function (next) {
        running--;
        base.startTransition(function () {
          next();
          if (running === 0) undo.splice(0).forEach(function (clear) { clear(); });
        });
      };
      const onError = function (error) { settle(function () { failed(error); }); };
      let result;
      try { result = action(); } catch (error) { onError(error); return undefined; }
      if (isPromise(result)) return result.then(function (value) { settle(function () { done(value); }); }, onError);
      settle(function () { done(result); });
      return undefined;
    }

    function useActionState(action, initialState) {
      const view = base.useState({ value: initialState });
      const waiting = base.useState(0);
      const latest = base.useRef({ value: initialState, queue: null });
      latest.current.action = action;
      if (view[0].failed) throw view[0].error;
      const dispatch = base.useCallback(function (payload) {
        const box = latest.current;
        waiting[1](function (n) { return n + 1; });
        const start = function () {
          return runAction(function () { return box.action(box.value, payload); }, function (value) {
            box.value = value;
            view[1]({ value: value });
            waiting[1](function (n) { return n - 1; });
          }, function (error) { view[1]({ failed: true, error: error }); });
        };
        // Calls run one after another, each with the result of the one before.
        const turn = box.queue ? box.queue.then(start) : start();
        const queue = isPromise(turn) ? turn.then(function () { if (box.queue === queue) box.queue = null; }) : null;
        box.queue = queue;
        return queue || undefined;
      }, []);
      return [view[0].value, dispatch, waiting[0] > 0];
    }

    function useOptimistic(value, update) {
      const early = base.useState([]);
      const add = base.useCallback(function (next) {
        if (!running) return;
        undo.push(function () { early[1]([]); });
        early[1](function (list) { return list.concat([next]); });
      }, []);
      const shown = early[0].reduce(function (now, next) {
        return update ? update(now, next) : typeof next === 'function' ? next(now) : next;
      }, value);
      return [shown, add];
    }

    function use(source) {
      if (!isPromise(source)) return base.useContext(source);
      if (!source.status) {
        source.status = 'pending';
        source.then(function (value) { source.status = 'fulfilled'; source.value = value; },
          function (error) { source.status = 'rejected'; source.reason = error; });
      }
      if (source.status === 'fulfilled') return source.value;
      throw source.status === 'rejected' ? source.reason : source;
    }

    const ActionForm = base.forwardRef && base.forwardRef(function ActionForm(props, ref) {
      const status = base.useState(idle);
      if (status[0].failed) throw status[0].error;
      const rest = Object.assign({}, props, {
        ref: ref,
        action: undefined,
        onSubmit: function (event) {
          if (props.onSubmit) props.onSubmit(event);
          if (event.defaultPrevented) return;
          event.preventDefault();
          const form = event.currentTarget;
          const data = new FormData(form);
          status[1]({ pending: true, data: data });
          runAction(function () { return props.action(data); },
            function () { status[1](idle); form.reset(); },
            function (error) { status[1]({ failed: true, error: error }); });
        }
      });
      return base.createElement(FormStatus.Provider, { value: status[0] }, base.createElement('form', rest));
    });

    return {
      react: Object.assign({}, base, {
        use: use,
        useActionState: useActionState,
        useOptimistic: useOptimistic,
        createElement: function (type, props) {
          const args = Array.prototype.slice.call(arguments);
          if (type === 'form' && props && typeof props.action === 'function' && ActionForm) args[0] = ActionForm;
          return base.createElement.apply(base, args);
        }
      }),
      useFormStatus: function () { return base.useContext(FormStatus); }
    };
  }
  const react19 = withReact19(R);

  return {
    react: react19.react,
    'react-dom': {
      createPortal: function (children, container) {
        return ReactDOM && ReactDOM.createPortal ? ReactDOM.createPortal(children, container) : null;
      },
      useFormStatus: react19.useFormStatus
    },
    'react-dom/client': {
      hydrateRoot: function (el, children) {
        if (ReactDOM && typeof ReactDOM.hydrateRoot === 'function') {
          return ReactDOM.hydrateRoot(el, children);
        }
        return { render: function () {}, unmount: function () {} };
      },
      createRoot: function (el) {
        if (ReactDOM && typeof ReactDOM.createRoot === 'function') {
          return ReactDOM.createRoot(el);
        }
        return { render: function () {}, unmount: function () {} };
      }
    },
    'react-router-dom': {
      BrowserRouter: passThrough('BrowserRouter'),
      MemoryRouter: passThrough('MemoryRouter'),
      Routes: passThrough('Routes'),
      Route: passThrough('Route'),
      Link: function Link(props) {
        const p = props || {};
        return createEl('a', { href: p.to || '#' }, p.children);
      },
      Navigate: function Navigate() { return null; },
      useParams: function () { return { id: '42' }; },
      useNavigate: function () { return function () {}; }
    },
    '@tanstack/react-query': {
      QueryClient: QueryClient,
      QueryClientProvider: passThrough('QueryClientProvider'),
      useQuery: function () {
        return { data: [], isLoading: false, error: null, refetch: function () {} };
      },
      useMutation: function (opts) {
        const cfg = opts || {};
        return {
          mutate: function (vars) {
            return Promise.resolve(cfg.mutationFn ? cfg.mutationFn(vars) : undefined).then(function (data) {
              if (cfg.onSuccess) cfg.onSuccess(data);
            });
          },
          mutateAsync: async function (vars) {
            const data = cfg.mutationFn ? await cfg.mutationFn(vars) : undefined;
            if (cfg.onSuccess) cfg.onSuccess(data);
            return data;
          },
          isPending: false,
          error: null
        };
      },
      useQueryClient: function () {
        return new QueryClient();
      }
    },
    zustand: {
      create: createZustand
    },
    'zustand/middleware': {
      persist: persistZustand
    },
    zod: { z: z },
    'react-hook-form': {
      useForm: function (opts) {
        const defaults = (opts && opts.defaultValues) || {};
        return {
          register: function (name) {
            return { name: String(name), onChange: function () {}, onBlur: function () {}, ref: function () {} };
          },
          handleSubmit: function (onValid) {
            return async function (e) {
              if (e && typeof e.preventDefault === 'function') e.preventDefault();
              return onValid(defaults);
            };
          },
          formState: { errors: {}, isSubmitting: false }
        };
      }
    },
    '@hookform/resolvers/zod': {
      zodResolver: function (schema) {
        return function (values) { return schema.safeParse(values); };
      }
    },
    '@testing-library/react': {
      render: function (ui) {
        if (ui && typeof ui.type === 'function') {
          try { ui.type(ui.props || {}); } catch {}
        }
        if (typeof h.onRender === 'function') h.onRender(ui);
        return { container: { ui: ui } };
      },
      screen: {
        getByLabelText: function (label) { return getNode('label:' + String(label)); },
        getByRole: function (role, opts) { return getNode('role:' + String(role) + ':' + String((opts && opts.name) || '')); },
        getByText: function (text) { return getNode('text:' + String(text)); }
      },
      fireEvent: {
        click: function () {},
        change: function () {}
      },
      waitFor: async function (fn) {
        return fn();
      }
    },
    '@testing-library/user-event': {
      default: userEventApi,
      setup: userEventApi.setup,
      type: userEventApi.type,
      click: userEventApi.click
    },
    './LeadCard': {
      LeadCard: function LeadCard(props) {
        const p = props || {};
        return createEl('div', { className: 'card' }, createEl('h3', null, p.name || 'Asha'), p.children);
      }
    },
    './NewLeadForm': {
      NewLeadForm: function NewLeadForm(props) {
        if (props && typeof props.onCreate === 'function') {
          formState.onCreate = props.onCreate;
          formState.values = {};
        }
        return createEl('form', null, 'NewLeadForm');
      }
    },
    './LeadFilter': {
      LeadFilter: function LeadFilter() {
        return createEl('input', { placeholder: 'Filter leads' });
      }
    },
    './pages/ReportsPage': {
      default: function ReportsPage() {
        return createEl('section', null, 'ReportsPage');
      }
    },
    '@/lib/db': {
      db: {
        lead: {
          findMany: async function () {
            return [{ id: 1, name: 'Asha', phone: '9876543210', score: 95, status: 'NEW' }];
          }
        }
      }
    },
    '@/components/ui/button': {
      Button: simpleTag('button', { type: 'button' })
    },
    '@/components/ui/dialog': {
      Dialog: passThrough('Dialog'),
      DialogTrigger: passThrough('DialogTrigger'),
      DialogContent: simpleTag('div', { role: 'dialog' }),
      DialogHeader: simpleTag('div', {}),
      DialogTitle: simpleTag('h2', {})
    },
    '@/components/ui/card': {
      Card: simpleTag('div', { className: 'card' }),
      CardHeader: simpleTag('div', {}),
      CardTitle: simpleTag('h3', {}),
      CardContent: simpleTag('div', {})
    }
  };
}

const RUNTIME_MODULE_SHIMS = createRuntimeModuleShims(
  typeof React !== 'undefined' ? React : null,
  typeof ReactDOM !== 'undefined' ? ReactDOM : null,
  null
);
