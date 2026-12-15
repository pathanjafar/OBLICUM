// The site ships TypeScript as a browser script, so load it as a script and hand out its global.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
vm.runInThisContext(readFileSync(new URL('../vendor/typescript/typescript.js', import.meta.url), 'utf8'));
export default globalThis.ts;
