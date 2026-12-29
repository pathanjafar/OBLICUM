# Orbit School

A free coding school that runs in your browser. Predict what a program will do, run it, then change the code to see why it works.

**[Open Orbit School](https://pathanjafar.github.io/OBLICUM/)** (no sign-up needed)

## What you can do

* Take 33 courses covering web development, databases, Python, Java, system design and more
* Run Python, SQL, TypeScript, React and simulated Node.js code on the page
* Step through a program line by line and watch its variables change
* Follow a guided path from your first web page to a full-stack project
* Explore topics in the Knowledge Tree and review them with spaced repetition
* Ask the AI tutor for help with the current topic
* Keep learning offline, and sync your progress through a GitHub Gist

## How it works

| Part | Built with |
|---|---|
| Python | Pyodide (WebAssembly) |
| SQL | sql.js (SQLite in WebAssembly) |
| TypeScript and React | The TypeScript compiler API and Acorn |
| Isolation | Learner code runs in Web Workers |
| Offline use | A service worker caches the app |
| Tutor | A small Python function, separate from the static site |

The lessons are a static site. Only the tutor needs a server.

## Run it locally

You need Node.js and Python.

```bash
npm install
npm run build
npm run serve
```

Then open http://127.0.0.1:4173.

To run the tutor as well, follow [docs/orbit-tutor.md](docs/orbit-tutor.md).

## Tests

```bash
npm test
npm run smoke
```

`npm test` covers the curriculum, core logic and labs. `npm run smoke` checks the app in a real browser with Playwright.

## Author

Built by [Pathan Jafar](https://pathanjafar-61.vercel.app).
