// Asks the TypeScript compiler for the type of each named value at each step.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from './typescript.mjs';

const library = JSON.parse(readFileSync(new URL('../vendor/typescript/standard-library.json', import.meta.url), 'utf8'));

export function checkTypes(code) {
  const files = { ...library, 'console.d.ts': 'declare var console: { log(...values: any[]): void };', 'example.ts': code };
  const options = { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None, strict: true, skipLibCheck: true, types: [] };
  const host = {
    getSourceFile: (name, target) => files[name.replace(/^\//, '')] === undefined ? undefined : ts.createSourceFile(name, files[name.replace(/^\//, '')], target, true),
    getDefaultLibFileName: () => 'lib.es2022.full.d.ts' in library ? 'lib.es2022.full.d.ts' : Object.keys(library)[0],
    writeFile() {}, getCurrentDirectory: () => '/', getDirectories: () => [], fileExists: f => files[f.replace(/^\//, '')] !== undefined,
    readFile: f => files[f.replace(/^\//, '')], getCanonicalFileName: f => f, useCaseSensitiveFileNames: () => true, getNewLine: () => '\n',
  };
  const program = ts.createProgram(['example.ts', 'console.d.ts', ...Object.keys(library)], options, host);
  const source = program.getSourceFile('example.ts'), checker = program.getTypeChecker();
  const lineOf = at => source.getLineAndCharacterOfPosition(at).line + 1;
  const errors = [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)]
    .map(d => ({ line: lineOf(d.start), text: ts.flattenDiagnosticMessageText(d.messageText, '\n').split('\n')[0] }));
  const found = [];
  (function walk(node) {
    if (ts.isIdentifier(node)) found.push({ name: node.text, line: lineOf(node.getStart()), node });
    ts.forEachChild(node, walk);
  })(source);
  function typeAt(name, line) {
    const [plain, nth] = name.split('@');
    const here = found.filter(f => f.name === plain && f.line === line);
    const hit = nth ? here[Number(nth) - 1] : here.at(-1);
    if (!hit) throw new Error(`no ${plain} on line ${line}`);
    const alias = ts.isTypeAliasDeclaration(hit.node.parent);
    const type = checker.getTypeAtLocation(hit.node);
    const flags = ts.TypeFormatFlags.NoTruncation | (alias || type.isUnion() || /Partial|Omit/.test(checker.typeToString(type)) ? ts.TypeFormatFlags.InTypeAlias : 0);
    return [plain, checker.typeToString(type, undefined, flags)];
  }
  return { errors, typeAt };
}

export function runTypes(code) {
  const js = ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText;
  const lines = [];
  vm.runInContext(js, vm.createContext({ console: { log: (...a) => lines.push(a.map(String).join(' ')) } }));
  return lines;
}

export function record(questions, traces, problems, { codeHash, packFrames }) {
  for (const q of questions.filter(q => q.types)) {
    const name = `${q.track} ${q.title}`;
    try {
      const { errors, typeAt } = checkTypes(q.code);
      if (JSON.stringify(errors.map(e => e.line)) !== JSON.stringify(q.errors)) { problems.push(`${name}: errors ${JSON.stringify(errors)}`); continue; }
      let left = q.prints ? runTypes(q.code) : [];
      if (q.prints && JSON.stringify(left) !== JSON.stringify(q.prints)) { problems.push(`${name}: printed ${JSON.stringify(left)}`); continue; }
      const frames = q.types.map(([line, names, say]) => {
        const problem = errors.find(e => e.line === line);
        const y = names.map(n => typeAt(n, line));
        if (problem) y.push(['Error', problem.text, 1]);
        const prints = q.prints && /Prints |decorating Lead\.|prints none/.test(say) ? left.splice(0, 1) : [];
        return { n: line, say, ...(y.length ? { y } : {}), ...(prints.length ? { o: prints } : {}) };
      });
      if (left.length) problems.push(`${name}: never shows ${left}`);
      (traces[q.track] ||= {})[q.title] = { hash: codeHash(q.code), frames: packFrames(frames) };
    } catch (error) { problems.push(`${name}: ${error.message}`); }
  }
}
