// Runs each React snippet in a browser and saves the page after every action.
// The same page measures the HTML and CSS scenes, so their answers come from a real browser too.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from './typescript.mjs';

const require = createRequire(import.meta.url);

export async function record(questions, traces, problems, { codeHash, packFrames }) {
  const { chromium } = require('playwright');
  const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }));
  const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
  const libraries = [read('../vendor/react/react.production.min.js'), read('../vendor/react/react-dom.production.min.js')];

  for (const q of questions.filter(q => q.react)) {
    const name = `${q.track} ${q.title}`;
    const page = await browser.newPage();
    const crashes = [];
    page.on('pageerror', e => crashes.push(e.message));
    await page.setContent('<!doctype html><title>Lead list</title><div id="root"></div>');
    for (const content of libraries) await page.addScriptTag({ content });
    const js = ts.transpileModule(q.code.replace(/^(import .*|"use client";)$/gm, '').replace(/export default /g, '') + '\n' + (q.react.extra || ''), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None, jsx: ts.JsxEmit.React } }).outputText;
    await page.addScriptTag({ content: `
      window.logs=[];console.log=(...a)=>logs.push(a.map(String).join(' '));
      const {useState,useEffect,useRef,useMemo,useCallback,memo,createContext,useContext,useReducer,useDeferredValue}=React;
      ${js}
      window.show=()=>{ReactDOM.createRoot(document.querySelector('#root')).render(React.createElement(${q.react.app || 'App'}));};` });
    const frames = [];
    for (const [line, action, say] of q.react.steps) {
      const result = await page.evaluate(async action => {
        const root = document.querySelector('#root');
        const touched = new Set();
        const first = !root.childNodes.length;
        const watcher = new MutationObserver(list => list.forEach(m => {
          for (const n of m.addedNodes) touched.add(n.nodeType === 1 ? n : n.parentElement);
          if (m.type !== 'childList') touched.add(m.target.nodeType === 1 ? m.target : m.target.parentElement);
          else if (!m.addedNodes.length) touched.add(m.target);
        }));
        watcher.observe(root, { childList: true, subtree: true, characterData: true, attributes: true });
        const [kind, ...rest] = action.split(':'), arg = rest.join(':');
        if (kind === 'show') show();
        if (kind === 'click') [...root.querySelectorAll('button')].find(b => b.textContent.includes(arg) || b.getAttribute('aria-label') === arg).click();
        if (kind === 'type') {
          const [where, text] = arg.split('='), input = root.querySelectorAll('input')[Number(where)];
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, text);
          input.dispatchEvent(new Event('input', { bubbles: true }));
          touched.add(input);
        }
        if (kind === 'wait') await new Promise(r => setTimeout(r, Number(arg)));
        await new Promise(r => setTimeout(r, 60));
        watcher.disconnect();
        const all = [...root.querySelectorAll('*')];
        const copy = root.cloneNode(true), copies = [...copy.querySelectorAll('*')];
        all.forEach((el, i) => {
          if (el.matches('input')) copies[i].setAttribute('value', el.value);
          if (!first && touched.has(el) && !all.some(x => x !== el && touched.has(x) && el.contains(x))) copies[i].classList.add('hit');
        });
        return { html: copy.innerHTML.replace(/ class=""/g, ''), logs: window.logs.splice(0), text: root.innerText };
      }, action).catch(error => ({ error: error.message }));
      if (result.error) { problems.push(`${name}: ${result.error}`); break; }
      frames.push({ n: line, say, d: result.html, ...(result.logs.length ? { o: result.logs } : {}), text: result.text });
    }
    const logs = frames.flatMap(f => f.o || []), ends = frames.at(-1)?.text.replace(/\s+/g, ' ').trim();
    if (crashes.length) problems.push(`${name}: ${crashes[0]}`);
    else if (q.prints && JSON.stringify(logs) !== JSON.stringify(q.prints)) problems.push(`${name}: logged ${JSON.stringify(logs)}`);
    else if (q.react.ends !== undefined && q.react.ends !== ends) problems.push(`${name}: the page ends with ${JSON.stringify(ends)}`);
    else (traces[q.track] ||= {})[q.title] = { hash: codeHash(q.code), frames: packFrames(frames.map(({ text, ...f }) => f), ['d']) };
    await page.close();
  }

  // HTML and CSS scenes: check the measurements that the answers rely on.
  const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
  for (const q of questions.filter(q => q.measure)) {
    const { scene } = q;
    for (const [at, script, expected] of q.measure) {
      let css = '', html = scene.html, width;
      scene.frames.slice(0, at + 1).forEach(f => { css = f.css ?? css; html = f.html ?? html; width = f.w ?? width; });
      await page.setContent(`<!doctype html><style>body{margin:0}*{box-sizing:border-box}</style><div id="stage" style="width:${width || 640}px"></div>`);
      const found = await page.evaluate(([css, html, script]) => {
        const root = document.querySelector('#stage').attachShadow({ mode: 'open' });
        root.innerHTML = `<style>:host{display:block}*{box-sizing:border-box}${css}</style>${html}`;
        const $ = s => root.querySelector(s), box = s => $(s).getBoundingClientRect(), css_ = (s, p) => getComputedStyle($(s))[p];
        return String(new Function('$', 'box', 'css', 'return ' + script)($, box, css_));
      }, [(scene.base || '') + css, html, script]).catch(error => error.message);
      if (found !== String(expected)) problems.push(`${q.track} ${q.title}: frame ${at}, ${script} is ${found}, not ${expected}`);
    }
  }
  await browser.close();
}
