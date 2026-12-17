// Curriculum extracted from Full-Stack Developer Roadmap.html.
const roadmapContent = [
  {
    "slug": "foundations",
    "title": "Foundations",
    "description": "How the internet, your computer and your tools work. Every other track sits on top of this.",
    "topics": [
      {
        "title": "How the web works",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "When you type a web address, your browser (the **client**) asks a **server** somewhere for a page, and the server sends it back. This ask-and-answer pair is a **request** and a **response**, and they follow a set of rules called **HTTP**."
          },
          {
            "kind": "how",
            "text": "Step by step, when you open `https://crm.example.com/leads`:\n- **DNS lookup:** the browser asks DNS, the internet's phone book, \"what is the IP address of crm.example.com?\" and gets back something like `203.0.113.10`.\n- **Connect:** it opens a connection to that IP on port 443 (HTTPS) and sets up encryption (TLS).\n- **Request:** it sends `GET /leads` plus headers (cookies, browser type).\n- **Response:** the server sends a status code (`200 OK`), headers and a body (HTML, or JSON for APIs).\n- **Render:** the browser draws the HTML, then downloads the CSS, JavaScript and images it mentions."
          },
          {
            "kind": "why",
            "text": "Every bug you will ever debug in a web app happens at one of these steps. Knowing them lets you ask \"did the request even reach the server?\" instead of guessing."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "Browser ──DNS──► \"crm.example.com is 203.0.113.10\"\nBrowser ──GET /leads──────────────► Server (nginx → Node app → database)\nBrowser ◄──200 OK + JSON──────────── Server"
          },
          {
            "kind": "tip",
            "text": "Open Chrome DevTools (F12) → Network tab, reload any site, and click a request. You will see the method, status, headers and response: the whole lesson in front of you."
          }
        ],
        "exercise": "A page never reaches the server. Name two steps to inspect before debugging the route.",
        "answer": "Check DNS resolution and the connection or TLS handshake before looking at request handling."
      },
      {
        "title": "The terminal",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "The terminal (command line) is a text way to control your computer. Developers use it to run programs, install packages, use git and connect to servers."
          },
          {
            "kind": "why",
            "text": "Most developer tools have no buttons. `npm install`, `git commit`, `node app.js` and `ssh` all run in a terminal."
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "pwd                  # print where you are\nls                   # list files (dir on old Windows cmd)\ncd projects/crm      # move into a folder\ncd ..                # go up one folder\nmkdir notes          # make a folder\ntouch notes/a.txt    # make an empty file (Git Bash / Mac / Linux)\ncat notes/a.txt      # print a file\nnode -v              # check a program is installed and its version"
          },
          {
            "kind": "mistake",
            "text": "Running a command in the wrong folder. Most \"file not found\" or \"no package.json\" errors mean you forgot to `cd` into the project. Check with `pwd` first."
          },
          {
            "kind": "tip",
            "text": "Press Tab to autocomplete file names, and the Up arrow to repeat the last command."
          }
        ],
        "exercise": "You ran a package command in the wrong folder. How can you verify your working directory and its contents?",
        "answer": "Use pwd and list the files. Look for the intended project manifest before running the command again."
      },
      {
        "title": "Git: saving versions of your code",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Git records snapshots (\"commits\") of your project, so you can see what changed, when, by whom, and go back if something breaks."
          },
          {
            "kind": "why",
            "text": "Every team uses it. It is how you share code, review changes and undo mistakes safely."
          },
          {
            "kind": "how",
            "text": "Three places a change moves through: your **working folder** (you edit), the **staging area** (you choose what goes in the next snapshot), and the **repository** (saved commits)."
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "git init                         # start tracking this folder\ngit status                       # what changed?\ngit add index.html               # stage one file (git add . = everything)\ngit commit -m \"Add lead list page\"   # save a snapshot with a message\ngit log --oneline                # list commits, newest first\ngit diff                         # see unstaged changes line by line"
          },
          {
            "kind": "mistake",
            "text": "Committing secrets (`.env` files with passwords). Add them to `.gitignore` before your first commit. Once pushed, assume the secret is leaked and change it."
          },
          {
            "kind": "tip",
            "text": "Write commit messages that say what changed and why: \"Fix lead filter ignoring status\" beats \"fix\"."
          }
        ],
        "exercise": "You edited two files but want to commit only one. Which state transition matters?",
        "answer": "Stage the intended file and inspect the staged diff before committing."
      },
      {
        "title": "Branches and pull requests",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "A **branch** is a separate line of work. You make changes on your branch without touching `main`. A **pull request (PR)** on GitHub asks a teammate to review your branch and merge it into `main`."
          },
          {
            "kind": "why",
            "text": "`main` is usually what runs in production. Branches keep half-done work away from it, and PRs make sure a second person reads every change."
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "git switch -c fix/lead-filter     # create and move to a new branch\n# ...edit files...\ngit add .\ngit commit -m \"Fix lead filter ignoring status\"\ngit push -u origin fix/lead-filter   # send the branch to GitHub\n# then open a Pull Request on GitHub and ask for review\n\ngit switch main                   # go back to main\ngit pull                          # get the latest changes from GitHub"
          },
          {
            "kind": "yours",
            "text": "At AcceleratorX, pushing to `main` of some repos deploys straight to production. That is why you always work on a branch."
          }
        ],
        "exercise": "A teammate needs to review an isolated change. Outline the route from a new branch to a merge.",
        "answer": "Create a branch, commit the change, push it and open a pull request against the intended base."
      },
      {
        "title": "Reading error messages",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "An error message tells you **what** went wrong and a **stack trace** tells you **where**: a list of function calls, the newest on top, each with a file and line number."
          },
          {
            "kind": "why",
            "text": "Beginners skip errors and guess. Reading the first lines of the error solves most problems in minutes."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "TypeError: Cannot read properties of undefined (reading 'name')\n    at renderLead (src/pages/Leads.tsx:42:18)      ← your code: start here\n    at Array.map (<anonymous>)\n    at LeadsPage (src/pages/Leads.tsx:30:12)"
          },
          {
            "kind": "how",
            "text": "Read it like this:\n- **Type:** `TypeError`, something was the wrong kind of value.\n- **Message:** you tried `something.name`, but `something` was `undefined`.\n- **Location:** the first line in **your** files (skip library files in `node_modules`).\n- Go to `Leads.tsx` line 42 and ask \"why is this value undefined here?\""
          },
          {
            "kind": "tip",
            "text": "Copy the message part (not your file paths) into a search engine. Someone has almost always hit it before."
          }
        ],
        "exercise": "A stack trace has a long list of library frames. Where would you look first?",
        "answer": "Read the exception message and find the nearest relevant application frame with a file and line number."
      },
      {
        "title": "HTTP methods and status codes",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Every request has a **method** (what you want to do) and every response has a **status code** (what happened).\n- `GET` read data · `POST` create · `PUT` replace · `PATCH` update part · `DELETE` remove\n- `2xx` success: `200 OK`, `201 Created`, `204 No Content`\n- `3xx` redirect: `301 Moved`, `304 Not Modified` (use your cached copy)\n- `4xx` **you** (the client) did something wrong: `400 Bad Request`, `401 Unauthorized` (not logged in), `403 Forbidden` (logged in, not allowed), `404 Not Found`, `409 Conflict`, `429 Too Many Requests`\n- `5xx` the **server** broke: `500 Internal Server Error`, `502 Bad Gateway` (server behind the proxy is down), `503 Unavailable`, `504 Timeout`"
          },
          {
            "kind": "why",
            "text": "The status code tells you immediately whether to look at the frontend (4xx) or the backend (5xx)."
          },
          {
            "kind": "code",
            "lang": "http",
            "text": "POST /leads HTTP/1.1\nHost: api.example.com\nContent-Type: application/json\nAuthorization: Bearer eyJhbGciOi...\n\n{ \"name\": \"Asha\", \"phone\": \"9876543210\" }\n\nHTTP/1.1 201 Created\nContent-Type: application/json\n\n{ \"id\": 812, \"name\": \"Asha\", \"status\": \"NEW\" }"
          },
          {
            "kind": "how",
            "text": "**Headers** carry extra information: `Content-Type` (format of the body), `Authorization` (who you are), `Cookie`, `Cache-Control`. **CORS** is a browser rule: a page on site A may only call an API on site B if B's response says it allows A."
          },
          {
            "kind": "mistake",
            "text": "Treating every non-200 as \"the server is broken\". A 401 means log in again; a 400 means your input is wrong; only 5xx is a server bug."
          }
        ],
        "exercise": "A resource was created successfully. Pick a response code and explain it.",
        "answer": "201 signals successful creation. The response can also identify the new resource."
      },
      {
        "title": "Environment variables and secrets",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Environment variables are settings given to a program from outside its code, like the database address or an API key. Locally they usually live in a `.env` file."
          },
          {
            "kind": "why",
            "text": "The same code runs on your laptop, staging and production, each with different settings. And secrets must never be written in code, because everyone with access to the repo (and its history) could read them."
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "# .env  (listed in .gitignore, never committed)\nDATABASE_URL=postgres://user:pass@localhost:5432/crm\nJWT_SECRET=change-me"
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// Node.js reads them from process.env\nimport \"dotenv/config\";\nconst dbUrl = process.env.DATABASE_URL;\nif (!dbUrl) throw new Error(\"DATABASE_URL is not set\");"
          },
          {
            "kind": "mistake",
            "text": "Putting a real key in code \"just for now\". It ends up in git history forever. If it happens: remove it, then **rotate** (replace) the key at the provider, because deleting the line does not un-leak it."
          },
          {
            "kind": "yours",
            "text": "The CRM frontend reads `VITE_API_URL`, which is why the same code talks to local, staging or production servers."
          }
        ],
        "exercise": "A frontend needs to call a paid API using a private key. Where should the key live?",
        "answer": "Keep the key on a server and expose an appropriately authorized application endpoint."
      },
      {
        "title": "Debugging with breakpoints",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "A **breakpoint** pauses your program on a chosen line so you can inspect every variable at that moment, then step forward one line at a time."
          },
          {
            "kind": "why",
            "text": "Much faster than adding `console.log` everywhere and guessing. You see the real values."
          },
          {
            "kind": "how",
            "text": "In the browser:\n- F12 → **Sources** tab → open your file → click a line number (blue marker appears).\n- Do the action in the page. Execution stops there.\n- Hover variables or read the **Scope** panel. Use **Step over** (F10) to go line by line, **Resume** (F8) to continue.\n- In VS Code for Node: click left of a line number, then Run → Start Debugging (F5)."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "function total(items) {\n  let sum = 0;\n  for (const item of items) {\n    debugger;            // also pauses here when DevTools is open\n    sum += item.price * item.qty;\n  }\n  return sum;\n}"
          },
          {
            "kind": "tip",
            "text": "Before debugging, write down what you **expect** the value to be. The bug is where expectation and reality first differ."
          }
        ],
        "exercise": "An order total is wrong for the second item. Where would you pause and what would you inspect?",
        "answer": "Break inside the loop and inspect the current item, its numeric values and the running total on each iteration."
      },
      {
        "title": "Big-O: how code slows down as data grows",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Big-O describes how the work a piece of code does grows when the input grows. It ignores exact seconds and looks at the shape.\n- `O(1)` constant: same time for 10 or 10 million items (reading `obj[key]`).\n- `O(log n)` logarithmic: halves the problem each step (binary search).\n- `O(n)` linear: looks at every item once (one loop).\n- `O(n log n)`: good sorting.\n- `O(n²)` quadratic: a loop inside a loop. Fine for 100 items, painful for 100,000."
          },
          {
            "kind": "why",
            "text": "Code that is fast on your 20 test rows can freeze with real data. Big-O lets you spot that before it ships."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// O(n²): for each lead, scan all customers  → 10k × 10k = 100 million checks\nconst matched = leads.filter(l => customers.some(c => c.phone === l.phone));\n\n// O(n): build a Set once, then each lookup is O(1)  → about 20k steps\nconst phones = new Set(customers.map(c => c.phone));\nconst matched2 = leads.filter(l => phones.has(l.phone));"
          },
          {
            "kind": "tip",
            "text": "The fix for most slow code is the one above: replace a search inside a loop with a `Map` or `Set` lookup."
          }
        ],
        "exercise": "Compare scanning a customer array for every lead with building a lookup set first.",
        "answer": "Repeated scanning can be quadratic in the two collection sizes. A set costs memory and one build pass, then supports average constant-time membership checks."
      },
      {
        "title": "Core data structures",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Ways of organising data, each good at different operations.\n- **Array / list:** ordered items, fast to read by position (`arr[3]`), slow to search by value.\n- **Hash map** (`Map`, JS object, Python `dict`): key → value, very fast lookup by key.\n- **Set:** unique values, fast \"is it in here?\".\n- **Stack:** last in, first out (undo history, function calls). `push` / `pop`.\n- **Queue:** first in, first out (jobs waiting to run). `push` / `shift`."
          },
          {
            "kind": "why",
            "text": "Choosing the right one is usually the difference between simple, fast code and messy, slow code."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "const leadsById = new Map();          // hash map\nleadsById.set(812, { name: \"Asha\" });\nleadsById.get(812);                   // { name: \"Asha\" }\n\nconst seen = new Set([\"a@x.com\"]);\nseen.has(\"a@x.com\");                  // true\n\nconst undo = []; undo.push(\"edit1\"); undo.pop();     // stack\nconst jobs = []; jobs.push(\"email\"); jobs.shift();   // queue"
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "leads_by_id = {812: {\"name\": \"Asha\"}}   # dict = hash map\nseen = {\"a@x.com\"}                      # set"
          }
        ],
        "exercise": "Choose structures for undo history and a first-in-first-out job list.",
        "answer": "A stack serves the last edit first. A queue serves jobs in arrival order."
      },
      {
        "title": "Trees and graphs",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "A **tree** is items with parent–child links and one root (folders, the HTML DOM, an org chart). A **graph** is items (nodes) connected by links (edges) in any pattern (road maps, \"who referred whom\", service dependencies)."
          },
          {
            "kind": "why",
            "text": "Many real problems are secretly trees or graphs: menus, comment threads, permissions, finding the shortest route."
          },
          {
            "kind": "how",
            "text": "Two ways to visit every node:\n- **BFS (breadth-first):** level by level, using a queue. Finds the shortest path in unweighted graphs.\n- **DFS (depth-first):** go deep first, using recursion or a stack. Good for \"visit everything\", detecting cycles."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "const graph = { A: [\"B\", \"C\"], B: [\"D\"], C: [\"D\"], D: [] };\n\nfunction bfs(start) {\n  const seen = new Set([start]), queue = [start], order = [];\n  while (queue.length) {\n    const node = queue.shift();\n    order.push(node);\n    for (const next of graph[node]) {\n      if (!seen.has(next)) { seen.add(next); queue.push(next); }\n    }\n  }\n  return order;          // [\"A\", \"B\", \"C\", \"D\"]\n}"
          },
          {
            "kind": "mistake",
            "text": "Forgetting the `seen` set. In a graph with a cycle, the loop never ends."
          }
        ],
        "exercise": "A graph contains a cycle. What prevents breadth-first traversal from repeatedly visiting the same nodes?",
        "answer": "Track visited nodes and mark each one when enqueuing it."
      },
      {
        "title": "Recursion and binary search",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**Recursion** is a function that calls itself on a smaller piece of the problem until it reaches a simple **base case**. **Binary search** finds a value in a **sorted** list by repeatedly checking the middle and throwing away half."
          },
          {
            "kind": "why",
            "text": "Recursion fits tree-shaped data (nested comments, folder sizes). Binary search finds one item among a million in about 20 steps."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// Recursion: total size of a folder tree\nfunction size(folder) {\n  if (!folder.children) return folder.bytes;           // base case\n  return folder.children.reduce((s, c) => s + size(c), 0);\n}\n\n// Binary search: index of target in a sorted array, or -1\nfunction binarySearch(arr, target) {\n  let lo = 0, hi = arr.length - 1;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) lo = mid + 1; else hi = mid - 1;\n  }\n  return -1;\n}"
          },
          {
            "kind": "mistake",
            "text": "A recursive function with no base case, or one that never gets smaller, runs until \"Maximum call stack size exceeded\"."
          }
        ],
        "exercise": "What condition must hold before binary search can discard half an array?",
        "answer": "The data must be sorted by the comparison key."
      },
      {
        "title": "Networking: TCP, UDP, TLS and WebSockets",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "\n- **TCP:** reliable connection. An ordered byte stream with retransmission. Delivery can still fail. HTTP/1.1 and HTTP/2 typically use TCP. HTTP/3 uses QUIC over UDP.\n- **UDP:** datagrams with no built-in guarantee of arrival or order. Used for video calls and games.\n- **TLS:** the encryption that turns HTTP into HTTPS. Uses certificates to prove the server is who it claims.\n- **WebSocket:** starts as HTTP, then \"upgrades\" to a connection that stays open so **the server can send messages any time**, not only in reply."
          },
          {
            "kind": "why",
            "text": "A single HTTP response can stream updates via SSE. WebSockets suit conversations where either side sends messages independently."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// browser\nconst ws = new WebSocket(\"wss://chat.example.com\");\nws.onmessage = (e) => console.log(\"server says\", e.data);\nws.onopen = () => ws.send(\"hello\");"
          },
          {
            "kind": "yours",
            "text": "The CMS chat uses Socket.IO, a library with its own protocol and multiple transports that adds reconnects and \"rooms\" (one per channel)."
          }
        ],
        "exercise": "Why can an established WebSocket deliver a notification without a new client request?",
        "answer": "It keeps a bidirectional connection open after the initial handshake."
      },
      {
        "title": "Linux servers and SSH",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Most servers run Linux. **SSH** lets you log into one from your terminal and run commands as if you were sitting at it."
          },
          {
            "kind": "why",
            "text": "Reading logs, restarting an app or checking disk space on a server all happen over SSH."
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "ssh deploy@203.0.113.10           # log in (uses your SSH key)\npm2 list                          # Node apps managed by pm2\npm2 logs crm-backend --lines 100  # last 100 log lines\ndf -h                             # disk space\nfree -m                           # memory\ntop                               # live CPU / memory per process\nsudo systemctl status nginx       # is nginx running?\ntail -f /var/log/nginx/error.log  # watch a log live (Ctrl+C to stop)"
          },
          {
            "kind": "mistake",
            "text": "Running commands you don't understand on a production server, especially `rm -rf`, `sudo`, or anything that restarts services. Read first, change only with a plan."
          }
        ],
        "exercise": "A teammate wants server access. Which half of an SSH key pair belongs on the server?",
        "answer": "Install the public key for the authorized account. Keep the private key on its owner’s machine."
      },
      {
        "title": "Processes, threads and memory",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "A **process** is a running program with its own memory. A **thread** is a line of execution inside a process; threads share the process's memory. **Memory (RAM)** holds what a program is working on; when it runs out, the program crashes or the OS kills it."
          },
          {
            "kind": "why",
            "text": "Explains real problems: why one slow function freezes a Node server (one main thread), why a leak slowly eats RAM until a restart, why \"it uses 100% CPU\" matters."
          },
          {
            "kind": "how",
            "text": "Node.js and browsers run your JavaScript on **one main thread** with an event loop. Python has threads but a lock (the GIL) means one thread runs Python code at a time; it uses multiple **processes** for CPU-heavy work."
          },
          {
            "kind": "tip",
            "text": "On a server, `top` shows each process's CPU and memory. A process whose memory only ever grows has a leak."
          }
        ],
        "exercise": "Compare two processes with two threads in one process.",
        "answer": "Processes normally have separate address spaces. Threads in a process share memory and need coordination around mutable state."
      }
    ]
  },
  {
    "slug": "html",
    "title": "HTML",
    "description": "The structure and meaning of every web page. Browsers read HTML first, then style it with CSS and make it interactive with JavaScript.",
    "topics": [
      {
        "title": "Document structure",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "An HTML file is a tree of **elements**. Each element is an opening tag, content, and a closing tag: `<p>Hello</p>`. Tags can have **attributes** that give extra information: `<a href=\"/leads\">`."
          },
          {
            "kind": "why",
            "text": "The browser needs this skeleton to know what is the page title, what is content, and which language it is in."
          },
          {
            "kind": "code",
            "lang": "html",
            "text": "<!DOCTYPE html>                      <!-- use modern HTML rules -->\n<html lang=\"en\">                     <!-- root element, page language -->\n  <head>                             <!-- info about the page, not shown -->\n    <meta charset=\"utf-8\">           <!-- supports all characters -->\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n    <title>Lead Tracker</title>      <!-- browser tab text -->\n    <link rel=\"stylesheet\" href=\"styles.css\">\n  </head>\n  <body>                             <!-- everything visible -->\n    <h1>Leads</h1>\n    <p>Welcome back.</p>\n    <script src=\"app.js\"></script>\n  </body>\n</html>"
          },
          {
            "kind": "mistake",
            "text": "Forgetting the `viewport` meta tag. Without it, phones show the desktop layout zoomed out and tiny."
          },
          {
            "kind": "tip",
            "text": "Some elements are \"void\" and have no closing tag: `<img>`, `<input>`, `<br>`, `<meta>`, `<link>`."
          }
        ],
        "exercise": "Which document settings help a browser render a mobile page and expose its language?",
        "answer": "Set the document language, viewport metadata, character encoding and a meaningful title in the document skeleton."
      },
      {
        "title": "Text, links and images",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "The everyday tags for content.\n- `<h1>` to `<h6>`: headings, `h1` is the main title (one per page).\n- `<p>`: paragraph. `<strong>`: important (bold). `<em>`: emphasis (italic).\n- `<a href=\"...\">`: link. `<img src=\"...\" alt=\"...\">`: image.\n- `<br>`: line break (use rarely; prefer separate paragraphs)."
          },
          {
            "kind": "code",
            "lang": "html",
            "text": "<h1>Batch: Full Stack March</h1>\n<h2>Schedule</h2>\n<p>Classes run <strong>Monday to Friday</strong>, 7–9 pm.</p>\n\n<a href=\"/batches/42\">Open batch</a>\n<a href=\"https://react.dev\" target=\"_blank\" rel=\"noopener\">React docs</a>\n\n<img src=\"/img/logo.png\" alt=\"AcceleratorX logo\" width=\"120\" height=\"40\">"
          },
          {
            "kind": "why",
            "text": "Correct tags tell search engines and screen readers what each piece is. A heading made with `<h2>` is a heading; big bold text in a `<div>` is just big text."
          },
          {
            "kind": "mistake",
            "text": "Missing `alt` on images. Screen readers announce the file name instead. For purely decorative images use `alt=\"\"`."
          }
        ],
        "exercise": "Write an image description for a meaningful chart and choose an alt value for a decorative flourish.",
        "answer": "Describe the chart’s relevant information. Use an empty alt attribute for a purely decorative image."
      },
      {
        "title": "Lists and tables",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "`<ul>` is a bulleted (unordered) list, `<ol>` a numbered list, each item in `<li>`. `<table>` shows data in rows (`<tr>`) of header cells (`<th>`) and data cells (`<td>`)."
          },
          {
            "kind": "why",
            "text": "Use tables for real tabular data (leads, payments). Use lists for any group of similar items, including navigation menus."
          },
          {
            "kind": "code",
            "lang": "html",
            "text": "<ol>\n  <li>Call the lead</li>\n  <li>Send brochure</li>\n</ol>\n\n<table>\n  <caption>Today's leads</caption>\n  <thead>\n    <tr><th>Name</th><th>Phone</th><th>Status</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>Asha</td><td>98765 43210</td><td>New</td></tr>\n    <tr><td>Ravi</td><td>91234 56789</td><td>Called</td></tr>\n  </tbody>\n</table>"
          },
          {
            "kind": "mistake",
            "text": "Using tables to lay out a page (columns, sidebars). That was 1999. Layout is CSS's job (flexbox and grid)."
          }
        ],
        "exercise": "Model a schedule with named columns. What identifies a header cell?",
        "answer": "Use th elements and appropriate scope values so headers can be associated with data cells."
      },
      {
        "title": "Forms",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Forms collect input. Each `<input>` needs a `<label>`; the `for` attribute on the label matches the input's `id`. The `type` changes the keyboard and validation."
          },
          {
            "kind": "why",
            "text": "Login, search, create lead, payment: all forms. Built-in types give free validation and the right phone keyboard."
          },
          {
            "kind": "code",
            "lang": "html",
            "text": "<form action=\"/leads\" method=\"post\">\n  <label for=\"name\">Full name</label>\n  <input id=\"name\" name=\"name\" type=\"text\" required minlength=\"2\">\n\n  <label for=\"email\">Email</label>\n  <input id=\"email\" name=\"email\" type=\"email\">\n\n  <label for=\"phone\">Phone</label>\n  <input id=\"phone\" name=\"phone\" type=\"tel\" pattern=\"[0-9]{10}\">\n\n  <label for=\"course\">Course</label>\n  <select id=\"course\" name=\"course\">\n    <option value=\"fs\">Full Stack</option>\n    <option value=\"ds\">Data Science</option>\n  </select>\n\n  <label><input type=\"checkbox\" name=\"consent\" required> I agree to be contacted</label>\n\n  <textarea name=\"notes\" rows=\"3\"></textarea>\n  <button type=\"submit\">Save lead</button>\n</form>"
          },
          {
            "kind": "how",
            "text": "`name` is the key sent to the server. `required`, `minlength`, `pattern`, `type=\"email\"` make the browser block bad input before sending. In React apps, JavaScript usually stops the normal submit and sends the data with `fetch`."
          },
          {
            "kind": "mistake",
            "text": "Trusting browser validation alone. Anyone can bypass it; the server must validate again."
          }
        ],
        "exercise": "A field looks correct but never appears in FormData. Which attribute would you inspect?",
        "answer": "Check the name attribute and ensure the field is enabled and associated with the form."
      },
      {
        "title": "Semantic HTML",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Tags that describe the **role** of a section: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`, `<button>`."
          },
          {
            "kind": "why",
            "text": "Screen readers let users jump straight to `<main>` or `<nav>`; search engines understand the page better; your code is easier to read than a wall of `<div>`s."
          },
          {
            "kind": "code",
            "lang": "html",
            "text": "<body>\n  <header>\n    <nav>\n      <a href=\"/\">Dashboard</a>\n      <a href=\"/leads\">Leads</a>\n    </nav>\n  </header>\n  <main>\n    <h1>Leads</h1>\n    <section aria-labelledby=\"new-h\">\n      <h2 id=\"new-h\">New today</h2>\n      <article>…one lead card…</article>\n    </section>\n  </main>\n  <footer>© AcceleratorX</footer>\n</body>"
          },
          {
            "kind": "mistake",
            "text": "`<div onclick=\"...\">` as a button. It can't be reached with Tab or pressed with Enter. Use `<button>`: keyboard support comes free."
          }
        ],
        "exercise": "Choose elements for primary navigation, page content and a standalone article.",
        "answer": "Use nav, main and article for their respective roles."
      },
      {
        "title": "Accessibility basics",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Making pages usable by everyone, including people using screen readers, keyboards only, or zoomed-in text."
          },
          {
            "kind": "why",
            "text": "It's the right thing, often a legal requirement, and it makes the page better for all users.\n- Every input has a label; every image has `alt`.\n- Everything clickable works with the keyboard (Tab to reach, Enter/Space to press).\n- Headings go in order (`h1` → `h2` → `h3`) without skipping.\n- Text has enough contrast with its background.\n- Focus is visible (don't remove the outline without replacing it)."
          },
          {
            "kind": "code",
            "lang": "html",
            "text": "<button type=\"button\" aria-label=\"Close dialog\">✕</button>   <!-- icon-only button needs a name -->\n<img src=\"chart.png\" alt=\"Leads rose from 120 to 340 in March\">"
          },
          {
            "kind": "tip",
            "text": "Unplug your mouse and use your page with only Tab, Shift+Tab, Enter and Escape. Whatever you can't do, a keyboard user can't either."
          }
        ],
        "exercise": "How would you test a form without a mouse?",
        "answer": "Tab through it, check labels and visible focus, and submit with the keyboard."
      },
      {
        "title": "Meta tags and SEO",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Tags in `<head>` that describe the page to search engines and social apps."
          },
          {
            "kind": "why",
            "text": "They control what shows in Google results and in the preview card when someone shares your link on WhatsApp or LinkedIn."
          },
          {
            "kind": "code",
            "lang": "html",
            "text": "<head>\n  <title>Full Stack Course – AcceleratorX</title>\n  <meta name=\"description\" content=\"12-week live full stack course with mentors and placement support.\">\n  <link rel=\"canonical\" href=\"https://acceleratorx.org/courses/full-stack\">\n  <!-- Open Graph: link preview cards -->\n  <meta property=\"og:title\" content=\"Full Stack Course\">\n  <meta property=\"og:description\" content=\"12-week live course with mentors.\">\n  <meta property=\"og:image\" content=\"https://acceleratorx.org/og/full-stack.png\">\n</head>"
          },
          {
            "kind": "mistake",
            "text": "The same title and description on every page. Each page should describe itself."
          }
        ],
        "exercise": "A page is shared with an unhelpful tab title. Which document information should change?",
        "answer": "Set a descriptive title; review the description and sharing metadata separately."
      },
      {
        "title": "Images and media",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "`<video>` and `<audio>` play media; `srcset` and `<picture>` let the browser pick the right image size for the screen."
          },
          {
            "kind": "why",
            "text": "Sending a 3000 px photo to a phone wastes data and slows the page."
          },
          {
            "kind": "code",
            "lang": "html",
            "text": "<img\n  src=\"hero-800.jpg\"\n  srcset=\"hero-400.jpg 400w, hero-800.jpg 800w, hero-1600.jpg 1600w\"\n  sizes=\"(max-width: 600px) 100vw, 800px\"\n  alt=\"Learners in a live class\"\n  loading=\"lazy\">\n\n<video controls width=\"640\" poster=\"thumb.jpg\">\n  <source src=\"intro.mp4\" type=\"video/mp4\">\n</video>"
          },
          {
            "kind": "tip",
            "text": "Always set `width` and `height` (or CSS `aspect-ratio`) on images, so the page doesn't jump when they load."
          }
        ],
        "exercise": "How can you reserve space before an image loads?",
        "answer": "Provide its intrinsic width and height or a matching aspect ratio."
      },
      {
        "title": "ARIA",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "ARIA attributes add accessibility information when HTML has no suitable element: `role`, `aria-label`, `aria-expanded`, `aria-live`, `aria-hidden`."
          },
          {
            "kind": "why",
            "text": "Custom widgets (tabs, dropdowns, toasts) need to tell screen readers their state."
          },
          {
            "kind": "code",
            "lang": "html",
            "text": "<button aria-expanded=\"false\" aria-controls=\"menu\">Filters</button>\n<ul id=\"menu\" hidden>…</ul>\n\n<div role=\"status\" aria-live=\"polite\">Lead saved</div>   <!-- read out when it changes -->"
          },
          {
            "kind": "mistake",
            "text": "Using ARIA instead of the right element. The first rule of ARIA: if a native element (`<button>`, `<select>`, `<dialog>`) does the job, use it. Wrong ARIA is worse than none."
          }
        ],
        "exercise": "A native button already has an accessible role. What does adding role=button achieve?",
        "answer": "It is redundant. Give the button a useful accessible name and preserve its native behavior."
      },
      {
        "title": "Loading performance",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Controlling when the browser downloads and runs things.\n- `<script defer>`: download in parallel, run after the HTML is parsed (use this by default).\n- `<script async>`: run as soon as downloaded, any order (analytics).\n- `loading=\"lazy\"` on images below the fold.\n- `<link rel=\"preload\">` for a critical font or image."
          },
          {
            "kind": "why",
            "text": "A script in `<head>` without `defer` stops the page from rendering until it downloads and runs."
          },
          {
            "kind": "code",
            "lang": "html",
            "text": "<head>\n  <link rel=\"preload\" href=\"/fonts/plex.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>\n  <script src=\"/app.js\" defer></script>\n</head>"
          },
          {
            "kind": "tip",
            "text": "Chrome DevTools → Lighthouse → \"Analyze page load\" tells you exactly what's slowing a page."
          }
        ],
        "exercise": "Which images are good candidates for lazy loading?",
        "answer": "Prefer below-the-fold images; a prominent first-screen image often benefits from early loading."
      },
      {
        "title": "SVG and Canvas",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Two ways to draw graphics. **SVG** is shapes written as HTML-like tags; they stay sharp at any size and can be styled with CSS. **Canvas** is a pixel surface you paint with JavaScript."
          },
          {
            "kind": "why",
            "text": "SVG for icons, logos, simple charts. Canvas for thousands of moving points, games, image editing."
          },
          {
            "kind": "code",
            "lang": "html",
            "text": "<svg width=\"120\" height=\"120\" viewBox=\"0 0 120 120\">\n  <circle cx=\"60\" cy=\"60\" r=\"50\" fill=\"none\" stroke=\"teal\" stroke-width=\"10\"/>\n  <text x=\"60\" y=\"66\" text-anchor=\"middle\">75%</text>\n</svg>\n\n<canvas id=\"c\" width=\"200\" height=\"100\"></canvas>\n<script>\n  const ctx = document.getElementById(\"c\").getContext(\"2d\");\n  ctx.fillStyle = \"teal\";\n  ctx.fillRect(10, 10, 80, 60);\n</script>"
          }
        ],
        "exercise": "Which drawing method suits an icon that stays crisp at different sizes?",
        "answer": "Use SVG for a vector shape. Canvas is useful for repeated pixel-oriented redraws."
      },
      {
        "title": "Web Components",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Your own HTML tags, built with JavaScript: **custom elements** (`<lead-card>`), **shadow DOM** (styles that don't leak in or out) and **templates**."
          },
          {
            "kind": "why",
            "text": "Reusable widgets that work in any framework or none. Less common than React components in app code, but used in design systems and embeddable widgets."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "class LeadBadge extends HTMLElement {\n  connectedCallback() {\n    const status = this.getAttribute(\"status\") || \"new\";\n    this.attachShadow({ mode: \"open\" }).innerHTML =\n      `<style>span{padding:2px 8px;border-radius:9px;background:#e0f2f1}</style>\n       <span>${status}</span>`;\n  }\n}\ncustomElements.define(\"lead-badge\", LeadBadge);\n// usage in HTML: <lead-badge status=\"called\"></lead-badge>"
          },
          {
            "kind": "mistake",
            "text": "Custom element names must contain a hyphen (`lead-badge`, not `leadbadge`)."
          }
        ],
        "exercise": "What lets two custom elements isolate their internal styles from the rest of the page?",
        "answer": "A shadow root provides an encapsulated subtree for each element."
      }
    ]
  },
  {
    "slug": "css",
    "title": "CSS",
    "description": "How pages look: colors, spacing, layout, and adapting to every screen size.",
    "topics": [
      {
        "title": "Adding CSS and selectors",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "CSS is a list of **rules**. Each rule has a **selector** (which elements) and **declarations** (`property: value;`)."
          },
          {
            "kind": "why",
            "text": "Keeps style separate from content, so you can restyle a whole site from one file."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": "/* element selector: every <p> */\np { color: #333; line-height: 1.6; }\n\n/* class selector: elements with class=\"card\" (use these most) */\n.card { padding: 16px; border: 1px solid #ddd; }\n\n/* id selector: the one element with id=\"main\" (avoid for styling) */\n#main { max-width: 900px; }\n\n/* descendant: <a> anywhere inside .nav */\n.nav a { text-decoration: none; }\n\n/* direct child, several selectors, states */\n.list > li { margin-bottom: 4px; }\nh1, h2 { font-family: Georgia, serif; }\nbutton:hover { background: teal; }\ninput:focus { outline: 2px solid teal; }\nli:first-child { font-weight: bold; }"
          },
          {
            "kind": "how",
            "text": "Put CSS in a file and link it: `<link rel=\"stylesheet\" href=\"styles.css\">` inside `<head>`. You can also use a `<style>` block or a `style=\"...\"` attribute, but files are easiest to maintain."
          },
          {
            "kind": "mistake",
            "text": "Styling with ids and long chains like `#page div ul li a`. They're hard to override later. Prefer one class per thing."
          }
        ],
        "exercise": "Two rules target the same element. Which selector would target only elements with a particular class?",
        "answer": "A class selector such as .notice matches elements carrying that class."
      },
      {
        "title": "The box model",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Every element is a box made of four layers, inside to outside: **content**, **padding** (space inside the border), **border**, **margin** (space outside, between boxes)."
          },
          {
            "kind": "why",
            "text": "Every spacing question (\"why is there a gap?\", \"why is this wider than 300px?\") is a box-model question."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": "* { box-sizing: border-box; }   /* width now includes padding and border: always add this */\n\n.card {\n  width: 300px;\n  padding: 16px;            /* all sides */\n  padding: 8px 16px;        /* top-bottom, left-right */\n  border: 1px solid #ccc;\n  margin: 0 auto;           /* 0 top-bottom, auto left-right = centred horizontally */\n}"
          },
          {
            "kind": "mistake",
            "text": "Without `box-sizing: border-box`, a `width: 300px` box with 16px padding is actually 334px wide."
          },
          {
            "kind": "tip",
            "text": "DevTools → Elements → select an element → the box diagram in the Styles/Computed panel shows each layer's size."
          }
        ],
        "exercise": "A 200px box has padding and a border. How can its outer width remain 200px?",
        "answer": "Use box-sizing: border-box so those dimensions count toward its specified width."
      },
      {
        "title": "Units",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "How you measure sizes.\n- `px`: fixed pixels. Borders, small details.\n- `rem`: relative to the root font size (usually 16px). Use for font sizes and spacing so the page scales when users enlarge text.\n- `em`: relative to the current element's font size.\n- `%`: relative to the parent.\n- `vw` / `vh`: 1% of the viewport width / height.\n- `fr`: a share of free space (grid only)."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": "html { font-size: 100%; }        /* 16px by default */\nh1 { font-size: 2rem; }          /* 32px */\n.container { width: 90%; max-width: 70rem; }\n.hero { min-height: 60vh; }"
          },
          {
            "kind": "mistake",
            "text": "`height: 100vh` on mobile, where browser toolbars change the visible height. Prefer `min-height` and the newer `100dvh`."
          }
        ],
        "exercise": "Choose a unit for text that should scale with the root font size.",
        "answer": "Use rem, whose value is based on the root element’s font size."
      },
      {
        "title": "Colors and fonts",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Color formats: names (`teal`), hex (`#0f6e63`), `rgb(15 110 99)`, `hsl(173 76% 25%)`. Font properties: `font-family`, `font-size`, `font-weight`, `line-height`."
          },
          {
            "kind": "why",
            "text": "Readable text is mostly three things: a good size (16px+), comfortable line height (1.5–1.7) and enough contrast."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": "body {\n  font-family: \"IBM Plex Sans\", \"Segoe UI\", system-ui, sans-serif;  /* fallbacks in order */\n  font-size: 1rem;\n  line-height: 1.6;\n  color: #1a1a1a;\n  background: #f7f7f7;\n}\n.muted { color: rgb(0 0 0 / 60%); }        /* 60% opacity black */\n.badge { background: hsl(173 60% 92%); }"
          },
          {
            "kind": "tip",
            "text": "Load web fonts from Google Fonts with a `<link>` and always list a fallback stack."
          }
        ],
        "exercise": "What happens if a visitor cannot load the first font in the font-family list?",
        "answer": "The browser tries subsequent families and ends with the specified generic fallback."
      },
      {
        "title": "Display: block, inline and none",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "`display` decides how an element sits in the flow.\n- `block`: full width, starts on a new line (`div`, `p`, `h1`).\n- `inline`: sits inside text, width/height ignored (`span`, `a`, `strong`).\n- `inline-block`: inline, but accepts width/height/padding.\n- `none`: removed from the page entirely.\n- `flex` / `grid`: turn the element into a layout container (next level)."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": ".tag { display: inline-block; padding: 2px 8px; }\n.hidden { display: none; }"
          },
          {
            "kind": "mistake",
            "text": "Setting `width` on a `<span>` and wondering why nothing happens. It's inline; make it `inline-block` or `block`."
          }
        ],
        "exercise": "Which display value removes an element from layout entirely?",
        "answer": "display: none removes its box; visibility: hidden normally preserves its space."
      },
      {
        "title": "Flexbox",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "A layout mode for arranging items in **one direction**: a row or a column. Set `display: flex` on the parent; the children become flex items."
          },
          {
            "kind": "why",
            "text": "Navbars, toolbars, centring things, card rows, putting a button at the far right. It's the layout tool you'll use most."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": ".toolbar {\n  display: flex;\n  flex-direction: row;          /* or column */\n  justify-content: space-between; /* main axis: start | center | end | space-between */\n  align-items: center;          /* cross axis: stretch | start | center | end */\n  gap: 12px;                    /* space between items */\n  flex-wrap: wrap;              /* allow new lines on small screens */\n}\n.toolbar .search { flex: 1; }   /* take all leftover space */\n\n/* perfectly centre anything */\n.center { display: flex; justify-content: center; align-items: center; }"
          },
          {
            "kind": "how",
            "text": "`justify-content` works along the direction (`row` = horizontal); `align-items` works across it. With `flex-direction: column` they swap."
          },
          {
            "kind": "mistake",
            "text": "Using margins between every item. Use `gap` on the parent instead."
          }
        ],
        "exercise": "Arrange items along a row with space between the first and last. Which axis is involved?",
        "answer": "With flex-direction: row, justify-content distributes space along the main axis."
      },
      {
        "title": "Grid",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "A layout mode for **two dimensions**: rows and columns at once."
          },
          {
            "kind": "why",
            "text": "Page layouts (sidebar + content), dashboards, card galleries that reflow automatically."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": ".layout {\n  display: grid;\n  grid-template-columns: 240px 1fr;   /* fixed sidebar, rest for content */\n  gap: 24px;\n}\n\n/* responsive cards: as many 220px+ columns as fit, no media query needed */\n.cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 16px;\n}\n\n.wide { grid-column: span 2; }        /* one item spans two columns */"
          },
          {
            "kind": "tip",
            "text": "Flexbox for a line of things, grid for a page or a grid of things."
          }
        ],
        "exercise": "A dashboard needs both column and row alignment. How would you define three equal columns?",
        "answer": "Use display: grid and grid-template-columns: repeat(3, minmax(0, 1fr))."
      },
      {
        "title": "Responsive design and media queries",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Making one page work on phones, tablets and desktops. **Media queries** apply CSS only when a condition is true, usually a screen width."
          },
          {
            "kind": "why",
            "text": "Over half of traffic is mobile."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": "/* mobile-first: base styles are for phones */\n.layout { display: grid; grid-template-columns: 1fr; }\n\n/* then add for larger screens */\n@media (min-width: 768px) {\n  .layout { grid-template-columns: 240px 1fr; }\n}\n\n@media (prefers-color-scheme: dark) {\n  body { background: #111; color: #eee; }\n}"
          },
          {
            "kind": "mistake",
            "text": "Designing for desktop and squeezing it down later. Start with the phone layout; it's easier to add space than to remove it."
          }
        ],
        "exercise": "How would you make cards stack at narrow viewport widths?",
        "answer": "Use a narrow-screen media query or a mobile-first grid that gains columns at a wider breakpoint."
      },
      {
        "title": "Positioning",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "`position` takes elements out of the normal flow.\n- `relative`: nudge from its normal spot; also becomes the reference for absolute children.\n- `absolute`: placed relative to the nearest positioned ancestor (a badge on a card corner).\n- `fixed`: stays put on screen while scrolling (a chat button).\n- `sticky`: normal until you scroll past, then sticks (table headers, side menus).\n- `z-index`: which overlaps on top (only on positioned elements)."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": ".card { position: relative; }\n.card .badge { position: absolute; top: 8px; right: 8px; }\n\n.chat-btn { position: fixed; bottom: 20px; right: 20px; z-index: 50; }\n\nth { position: sticky; top: 0; background: white; }"
          },
          {
            "kind": "mistake",
            "text": "Using `absolute` for whole layouts. Things overlap as soon as content changes size. Use flex/grid for layout, positioning for small overlays."
          }
        ],
        "exercise": "What establishes a positioning reference for an absolutely positioned badge?",
        "answer": "A positioned ancestor, commonly the containing card with position: relative."
      },
      {
        "title": "Specificity and the cascade",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "When two rules set the same property on the same element, CSS picks a winner: `!important` > inline style > **id** > **class / attribute / :pseudo-class** > **element**. If equal, the **later** rule wins."
          },
          {
            "kind": "why",
            "text": "Explains every \"why isn't my style applying?\" moment."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": ".btn { color: white; }           /* (0,1,0) */\n.toolbar .btn { color: black; }  /* (0,2,0) wins: more classes */\n#save { color: red; }            /* (1,0,0) wins over both */\n\np { color: gray; }\np { color: black; }              /* same weight, later wins → black */"
          },
          {
            "kind": "tip",
            "text": "DevTools → Elements → Styles shows every rule that matched, with the losing ones crossed out. Look there before adding `!important`."
          }
        ],
        "exercise": "Two comparable declarations have equal specificity. Which one usually wins?",
        "answer": "Within the same origin, importance and layer, the later declaration wins."
      },
      {
        "title": "Transitions",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Smoothly animate a property change over time instead of switching instantly."
          },
          {
            "kind": "why",
            "text": "Small motion on hover or open/close makes interfaces feel responsive and shows what changed."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": ".btn {\n  background: teal;\n  transition: background 150ms ease, transform 150ms ease;\n}\n.btn:hover { background: #0b5a51; transform: translateY(-1px); }\n\n@media (prefers-reduced-motion: reduce) {\n  * { transition: none !important; }\n}"
          },
          {
            "kind": "mistake",
            "text": "Animating `width`, `height` or `top`. They force the browser to redo layout. Animate `transform` and `opacity` instead."
          }
        ],
        "exercise": "What must happen for a transition to become visible?",
        "answer": "A property with an interpolable change must move between values while a duration is set."
      },
      {
        "title": "Tailwind CSS",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "A **utility-first** CSS framework: instead of writing `.card { padding: 16px }` in a CSS file, you put small ready-made classes straight in the HTML: `class=\"p-4\"`."
          },
          {
            "kind": "why",
            "text": "Fast to build, consistent spacing and colors, no naming of classes, and unused styles are removed at build time."
          },
          {
            "kind": "code",
            "lang": "html",
            "text": "<div class=\"flex items-center justify-between gap-4 p-4 rounded-lg border bg-white shadow-sm md:p-6\">\n  <h2 class=\"text-lg font-semibold text-gray-900\">Leads</h2>\n  <button class=\"px-3 py-1.5 rounded bg-teal-600 text-white hover:bg-teal-700\">Add lead</button>\n</div>"
          },
          {
            "kind": "how",
            "text": "Read the classes as CSS: `flex` = display flex, `items-center` = align-items center, `p-4` = padding 1rem (16px), `gap-4` = gap 1rem, `md:p-6` = padding 1.5rem from the medium breakpoint (768px) up, `hover:` = only on hover."
          },
          {
            "kind": "yours",
            "text": "The CRM, LMS and CMS frontends all use Tailwind, plus `cn()` from `lib/utils` to merge class lists conditionally."
          }
        ],
        "exercise": "How would you apply extra padding only from a larger breakpoint in Tailwind?",
        "answer": "Add a responsive variant such as md:p-6 alongside a smaller base padding."
      },
      {
        "title": "Custom properties and themes",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "CSS variables: define once with `--name`, use with `var(--name)`. They can change per element or per theme."
          },
          {
            "kind": "why",
            "text": "One place to change a brand color; dark mode becomes \"swap the variables\"."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": ":root {\n  --bg: #ffffff;\n  --text: #1a1a1a;\n  --accent: #0f6e63;\n  --radius: 8px;\n}\n[data-theme=\"dark\"] {\n  --bg: #121212;\n  --text: #eeeeee;\n  --accent: #4fc2b2;\n}\nbody { background: var(--bg); color: var(--text); }\n.btn { background: var(--accent); border-radius: var(--radius); }\n.card { padding: var(--space, 16px); }   /* 16px if --space is not set */"
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "document.documentElement.dataset.theme = \"dark\";   // switch theme from JS"
          }
        ],
        "exercise": "Change the theme of a single card without duplicating all its rules.",
        "answer": "Override an inherited CSS custom property on that card and consume it with var()."
      },
      {
        "title": "Keyframe animations",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Multi-step animations defined with `@keyframes` and applied with `animation`."
          },
          {
            "kind": "why",
            "text": "Loading spinners, skeleton shimmer, attention pulses."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": "@keyframes spin { to { transform: rotate(360deg); } }\n.spinner {\n  width: 24px; height: 24px;\n  border: 3px solid #ddd; border-top-color: teal; border-radius: 50%;\n  animation: spin 800ms linear infinite;\n}\n\n@keyframes fade-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; } }\n.toast { animation: fade-in 200ms ease-out; }"
          },
          {
            "kind": "mistake",
            "text": "Ignoring users who get motion sickness. Wrap big motion in `@media (prefers-reduced-motion: no-preference) { ... }`."
          }
        ],
        "exercise": "How does an animation differ from a transition between two states?",
        "answer": "Keyframes can specify multiple points on a timeline and run without a new state change."
      },
      {
        "title": "CSS architecture",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Ways to keep CSS manageable in big apps.\n- **BEM:** naming convention `.block__element--modifier` (`.card__title--large`).\n- **CSS Modules:** each component's classes get unique names automatically, so they can't clash.\n- **Utility-first (Tailwind):** almost no custom CSS at all.\n- **Design tokens:** colors, spacing and fonts as variables shared by every component."
          },
          {
            "kind": "why",
            "text": "Without a system, CSS grows forever because nobody dares delete anything."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": "/* BEM */\n.lead-card { }\n.lead-card__name { font-weight: 600; }\n.lead-card--hot { border-color: crimson; }"
          }
        ],
        "exercise": "How could you keep a component’s styles from accidentally affecting unrelated screens?",
        "answer": "Scope selectors to the component and use a consistent naming or module convention."
      },
      {
        "title": "Container queries and cascade layers",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**Container queries** style a component based on the size of **its container**, not the whole screen. **Cascade layers** (`@layer`) let you decide which group of styles wins, regardless of specificity."
          },
          {
            "kind": "why",
            "text": "A card can switch to a horizontal layout when it's in a wide column and vertical in a narrow sidebar, on the same screen."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": ".card-wrap { container-type: inline-size; }\n@container (min-width: 500px) {\n  .card { display: grid; grid-template-columns: 120px 1fr; }\n}\n\n@layer reset, base, components, utilities;   /* later layers win */\n@layer components { .btn { padding: 8px 12px; } }\n@layer utilities  { .p-0 { padding: 0; } }  /* wins even with lower specificity */"
          }
        ],
        "exercise": "Two cards share a viewport but have different parent widths. Which query can distinguish them?",
        "answer": "A size container query can respond independently to each eligible container."
      },
      {
        "title": "Rendering performance",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "When CSS or the DOM changes, the browser may redo **layout** (sizes and positions), **paint** (pixels) and **composite** (stack layers). Measure the work on the target device. A large paint can also dominate a frame."
          },
          {
            "kind": "why",
            "text": "Janky scrolling and stuttering animations come from forcing layout too often.\n- Prefer `transform` and `opacity` when possible. Composited animations can avoid repeated layout and paint.\n- Avoid reading layout (`offsetHeight`) and writing styles in the same loop (\"layout thrashing\").\n- `will-change: transform` hints the browser to prepare, but use sparingly.\n- `content-visibility: auto` skips rendering off-screen sections of long pages."
          },
          {
            "kind": "code",
            "lang": "css",
            "text": ".long-section { content-visibility: auto; contain-intrinsic-size: 800px; }"
          },
          {
            "kind": "tip",
            "text": "DevTools → Performance → record while scrolling. Purple bars are layout, green are paint."
          }
        ],
        "exercise": "Which change would you measure first for a costly moving element?",
        "answer": "Compare animating a transform with a layout-changing property and verify the difference in a performance recording."
      }
    ]
  },
  {
    "slug": "javascript",
    "title": "JavaScript",
    "description": "The language of the browser and, through Node.js, of servers too. Everything interactive on a web page is JavaScript.",
    "topics": [
      {
        "title": "Variables: let and const",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "A variable is a named box holding a value. `const` makes a box you can't reassign; `let` makes one you can. (`var` is the old way; don't use it.)"
          },
          {
            "kind": "why",
            "text": "Names make code readable, and `const` prevents reassignment of a binding. An object held there can still change."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "const courseName = \"Full Stack\";    // can't be reassigned\nlet seatsLeft = 30;                 // will change\nseatsLeft = seatsLeft - 1;          // OK\n// courseName = \"Data\";             // TypeError: Assignment to constant variable\n\nconst lead = { name: \"Asha\" };\nlead.name = \"Asha K\";               // OK! const stops reassigning the box, not changing what's inside"
          },
          {
            "kind": "mistake",
            "text": "Thinking `const` objects are frozen. You can still change their properties; you just can't point the variable at a different object."
          },
          {
            "kind": "tip",
            "text": "Use `const` by default. Switch to `let` only when you actually reassign."
          }
        ],
        "exercise": "Can an object bound with const acquire a new property?",
        "answer": "Yes. const prevents rebinding the variable; it does not freeze the object."
      },
      {
        "title": "Data types",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "JavaScript has a few basic (**primitive**) types and one structured type.\n- `string`: text, `\"hi\"`, `'hi'` or `` `hi` ``\n- `number`: integers and decimals, `42`, `3.14` (also `NaN`, \"not a number\")\n- `boolean`: `true` / `false`\n- `undefined`: a variable with no value yet\n- `null`: \"intentionally empty\"\n- `bigint`: huge integers, `123n`\n- `object`: everything else: objects, arrays, functions, dates"
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "typeof \"hi\";        // \"string\"\ntypeof 42;          // \"number\"\ntypeof true;        // \"boolean\"\ntypeof undefined;   // \"undefined\"\ntypeof null;        // \"object\"  ← a famous old bug in the language\ntypeof [];          // \"object\"  (use Array.isArray([]) → true)\n\nconst price = \"499\";\nprice + 1;          // \"4991\"   string joined, not added!\nNumber(price) + 1;  // 500"
          },
          {
            "kind": "mistake",
            "text": "Mixing strings and numbers. Values from forms and URLs are always strings; convert with `Number()` before maths."
          }
        ],
        "exercise": "How can you distinguish a number from a numeric string?",
        "answer": "Check the type or validate and explicitly convert the value before arithmetic."
      },
      {
        "title": "Operators and comparison",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Symbols that compute or compare values.\n- Maths: `+ - * / %` (remainder) `**` (power)\n- Compare: `===` (equal, same type) `!==` `<` `>` `<=` `>=`\n- Logic: `&&` (and) `||` (or) `!` (not)"
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "10 % 3;             // 1\n2 ** 3;             // 8\n\n5 === 5;            // true\n5 === \"5\";          // false  (different types)\n5 == \"5\";           // true   (loose: converts types; avoid)\n\nconst isAdmin = true, isActive = false;\nisAdmin && isActive;   // false\nisAdmin || isActive;   // true\n!isActive;             // true"
          },
          {
            "kind": "how",
            "text": "**Truthy and falsy:** in conditions, these count as false: `false`, `0`, `\"\"`, `null`, `undefined`, `NaN`. Everything else is true, including `\"0\"`, `[]` and `{}`."
          },
          {
            "kind": "mistake",
            "text": "Using `==`. Always use `===` and `!==`."
          }
        ],
        "exercise": "Predict the result of strict equality between 5 and the string \"5\".",
        "answer": "It is false because the operands have different types."
      },
      {
        "title": "Conditions",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Run different code depending on a condition: `if / else if / else`, the **ternary** `cond ? a : b`, and `switch`."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "const score = 72;\n\nif (score >= 80) {\n  console.log(\"Hot lead\");\n} else if (score >= 50) {\n  console.log(\"Warm lead\");\n} else {\n  console.log(\"Cold lead\");\n}\n\nconst label = score >= 50 ? \"Follow up\" : \"Nurture\";   // ternary: an if that gives a value\n\nswitch (status) {\n  case \"NEW\":      color = \"blue\";  break;\n  case \"CALLED\":   color = \"amber\"; break;\n  case \"ENROLLED\": color = \"green\"; break;\n  default:         color = \"gray\";\n}"
          },
          {
            "kind": "mistake",
            "text": "Forgetting `break` in `switch`; execution \"falls through\" into the next case."
          }
        ],
        "exercise": "A score qualifies for several tiers. In what order should overlapping conditions be evaluated?",
        "answer": "Check the most restrictive threshold first, or use mutually exclusive ranges."
      },
      {
        "title": "Loops",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Repeat code. `for` with a counter, `for...of` over each item of an array, `while` until a condition is false."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "for (let i = 0; i < 3; i++) {\n  console.log(i);              // 0, 1, 2\n}\n\nconst names = [\"Asha\", \"Ravi\", \"Meera\"];\nfor (const name of names) {\n  console.log(name);           // each name\n}\n\nconst lead = { name: \"Asha\", city: \"Pune\" };\nfor (const [key, value] of Object.entries(lead)) {\n  console.log(key, value);     // name Asha, city Pune\n}\n\nlet attempts = 0;\nwhile (attempts < 3) { attempts++; }\n\nfor (const n of [1, 2, 3, 4]) {\n  if (n === 2) continue;       // skip this one\n  if (n === 4) break;          // stop the loop\n}"
          },
          {
            "kind": "tip",
            "text": "In modern code you'll use array methods (`map`, `filter`, Intermediate level) more often than raw loops."
          }
        ],
        "exercise": "Choose a loop for reading array values in order.",
        "answer": "for...of iterates over the values without using property keys."
      },
      {
        "title": "Functions",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "A reusable block of code with inputs (**parameters**) and an output (**return value**)."
          },
          {
            "kind": "why",
            "text": "Name a piece of logic once, use it everywhere, test it alone."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// function declaration\nfunction fullName(first, last) {\n  return `${first} ${last}`;\n}\n\n// arrow function (same idea, shorter; very common)\nconst fullName2 = (first, last) => `${first} ${last}`;   // one expression = auto return\n\n// default parameter\nfunction greet(name = \"there\") {\n  return \"Hi \" + name;\n}\n\ngreet();          // \"Hi there\"\ngreet(\"Asha\");    // \"Hi Asha\"\n\n// a function can take another function (callback)\nfunction repeat(times, fn) { for (let i = 0; i < times; i++) fn(i); }\nrepeat(3, (i) => console.log(\"call\", i));"
          },
          {
            "kind": "mistake",
            "text": "Forgetting `return`. A function without it returns `undefined`. Arrow functions with `{ }` braces need an explicit `return` too."
          }
        ],
        "exercise": "A function computes a value but its caller receives undefined. What is likely missing?",
        "answer": "Check whether the relevant branch returns the value."
      },
      {
        "title": "Arrays",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "An ordered list of values, counted from 0."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "const leads = [\"Asha\", \"Ravi\"];\nleads[0];               // \"Asha\"\nleads.length;           // 2\n\nleads.push(\"Meera\");    // add to end\nleads.pop();            // remove from end\nleads.unshift(\"Zoya\");  // add to start\nleads.shift();          // remove from start\n\nleads.includes(\"Ravi\"); // true\nleads.indexOf(\"Ravi\");  // 1\nleads.slice(0, 1);      // [\"Asha\"]  copy of a part, original unchanged\nleads.splice(1, 1);     // removes 1 item at index 1, CHANGES the array\nleads.join(\", \");       // \"Asha\""
          },
          {
            "kind": "mistake",
            "text": "Mixing up `slice` (copies, safe) and `splice` (changes the original)."
          }
        ],
        "exercise": "How would you append an item without changing the original array?",
        "answer": "Build a new array with spread syntax or concat."
      },
      {
        "title": "Objects",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "A collection of **key: value** pairs describing one thing."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "const lead = {\n  id: 812,\n  name: \"Asha\",\n  phone: \"9876543210\",\n  tags: [\"hot\", \"fs-course\"],\n  address: { city: \"Pune\" },\n  greet() { return \"Hi \" + this.name; },      // a method\n};\n\nlead.name;                // \"Asha\"\nlead[\"phone\"];            // \"9876543210\"  (bracket form, for dynamic keys)\nlead.address.city;        // \"Pune\"\nlead.status = \"NEW\";      // add a key\ndelete lead.tags;         // remove a key\n\nObject.keys(lead);        // [\"id\", \"name\", \"phone\", ...]\nObject.values(lead);\n\"name\" in lead;           // true\n\nconst key = \"phone\";\nlead[key];                // read a key stored in a variable"
          },
          {
            "kind": "why",
            "text": "Almost all data from APIs arrives as objects and arrays of objects (JSON)."
          }
        ],
        "exercise": "How do you read an object property when its key is held in a variable?",
        "answer": "Use bracket notation with the variable, for example lead[key]."
      },
      {
        "title": "The DOM and events",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "The **DOM** is the browser's live tree of the page. JavaScript can find elements, change them, and react to **events** (clicks, typing, submitting)."
          },
          {
            "kind": "why",
            "text": "This is how plain JavaScript makes a page interactive. React does the same thing underneath."
          },
          {
            "kind": "code",
            "lang": "html",
            "text": "<input id=\"name\" placeholder=\"Lead name\">\n<button id=\"add\">Add</button>\n<ul id=\"list\"></ul>"
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "const input = document.querySelector(\"#name\");\nconst list = document.querySelector(\"#list\");\n\ndocument.querySelector(\"#add\").addEventListener(\"click\", () => {\n  const text = input.value.trim();\n  if (!text) return;\n  const li = document.createElement(\"li\");\n  li.textContent = text;          // textContent is safe; never put user input in innerHTML\n  list.appendChild(li);\n  input.value = \"\";\n});\n\n// event delegation: one listener for all items, even future ones\nlist.addEventListener(\"click\", (e) => {\n  if (e.target.tagName === \"LI\") e.target.remove();\n});"
          },
          {
            "kind": "mistake",
            "text": "Use textContent when displaying user input. Assigning untrusted text to innerHTML allows it to be interpreted as markup."
          }
        ],
        "exercise": "Display a user-entered name as plain text in a list item.",
        "answer": "Create the element and assign its textContent before appending it."
      },
      {
        "title": "Scope and closures",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**Scope** is where a variable can be seen. `let`/`const` live inside the nearest `{ }` block. A **closure** is a function that remembers the variables around it when it was created, even after that outer function has finished."
          },
          {
            "kind": "why",
            "text": "Closures power callbacks, event handlers, React hooks and private state."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "function makeCounter() {\n  let count = 0;                 // private: nothing outside can touch it\n  return () => {\n    count++;\n    return count;\n  };\n}\n\nconst next = makeCounter();\nnext();   // 1\nnext();   // 2   ← count was remembered between calls\nconst other = makeCounter();\nother();  // 1   ← each closure has its own count"
          },
          {
            "kind": "mistake",
            "text": "Expecting a variable created inside an `if` or loop block to exist outside it. With `let`/`const`, it doesn't."
          }
        ],
        "exercise": "Two counters are created by separate calls to a factory. Why can they advance independently?",
        "answer": "Each call creates its own captured lexical environment."
      },
      {
        "title": "this, call and bind",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "`this` is the object a function was **called on**. It is decided at call time, not where the function is written. Arrow functions don't have their own `this`; they use the surrounding one."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "const lead = {\n  name: \"Asha\",\n  hello() { return \"Hi \" + this.name; },\n};\nlead.hello();                  // \"Hi Asha\"  (called on lead)\n\nconst fn = lead.hello;\nfn();                          // \"Hi undefined\"  (called on nothing)\n\nconst bound = lead.hello.bind(lead);\nbound();                       // \"Hi Asha\"  (bind fixes this)\n\nlead.hello.call({ name: \"Ravi\" });   // \"Hi Ravi\"  (call sets this once)"
          },
          {
            "kind": "why",
            "text": "You'll meet `this` in classes (`this.leadsService` in NestJS) and when passing methods as callbacks."
          },
          {
            "kind": "tip",
            "text": "Inside class methods used as callbacks, arrow functions avoid most `this` surprises."
          }
        ],
        "exercise": "You pass a method as a callback and it loses its receiver. How can you preserve the receiver?",
        "answer": "Bind the method to its object or call it through a wrapper that retains the receiver."
      },
      {
        "title": "Destructuring, spread and rest",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Short syntax to pull values out of objects/arrays (**destructuring**), copy and merge them (**spread** `...`), and collect \"the rest\" (**rest** `...`)."
          },
          {
            "kind": "why",
            "text": "Used on nearly every line of modern code: function arguments, React props, API data."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "const lead = { id: 1, name: \"Asha\", city: \"Pune\", score: 80 };\n\nconst { name, city } = lead;                  // name = \"Asha\", city = \"Pune\"\nconst { score: points = 0 } = lead;           // rename + default\nconst { id, ...rest } = lead;                 // rest = { name, city, score }\n\nconst [first, second] = [\"a\", \"b\", \"c\"];      // first = \"a\", second = \"b\"\n\nconst updated = { ...lead, city: \"Mumbai\" };  // copy, then override one key\nconst all = [...oldLeads, ...newLeads];       // merge arrays\n\nfunction sum(...nums) { return nums.reduce((a, b) => a + b, 0); }\nsum(1, 2, 3);                                 // 6\n\nfunction show({ name, city = \"Unknown\" }) {   // destructure right in the parameters\n  return `${name} from ${city}`;\n}"
          },
          {
            "kind": "yours",
            "text": "The CRM service does `const { search, page = 1, limit = 10 } = query;` to read filters, and `{ ...createBatchDto, Id: id }` to build a record."
          }
        ],
        "exercise": "How would you create a copy of a record with only its city changed?",
        "answer": "Spread the original record into a new object, then set city after the spread."
      },
      {
        "title": "Array methods: map, filter, reduce and friends",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Built-in methods that loop for you and return a new result, without changing the original array.\n- `map(fn)`: transform each item → new array, same length\n- `filter(fn)`: keep items where `fn` returns true\n- `find(fn)`: first matching item (or `undefined`)\n- `some(fn)` / `every(fn)`: does any / every item match?\n- `reduce(fn, start)`: combine all items into one value\n- `sort(fn)`: sorts **in place**; `toSorted(fn)` returns a copy"
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "const leads = [\n  { name: \"Asha\", score: 80, status: \"NEW\" },\n  { name: \"Ravi\", score: 40, status: \"CALLED\" },\n  { name: \"Meera\", score: 95, status: \"NEW\" },\n];\n\nleads.map(l => l.name);                         // [\"Asha\", \"Ravi\", \"Meera\"]\nleads.filter(l => l.status === \"NEW\");          // Asha, Meera\nleads.find(l => l.score > 90);                  // Meera\nleads.some(l => l.score < 50);                  // true\nleads.reduce((sum, l) => sum + l.score, 0);     // 215\n\n// chain them\nconst hotNames = leads\n  .filter(l => l.score >= 80)\n  .toSorted((a, b) => b.score - a.score)        // highest first\n  .map(l => l.name);                            // [\"Meera\", \"Asha\"]\n\n// group by status\nconst byStatus = leads.reduce((acc, l) => {\n  (acc[l.status] ||= []).push(l);\n  return acc;\n}, {});"
          },
          {
            "kind": "mistake",
            "text": "Using `map` when you only want to loop (no new array needed). Use `forEach` or `for...of` for that."
          }
        ],
        "exercise": "Return the names of only the high-scoring leads without mutating the list.",
        "answer": "Filter the records by score, then map the retained records to names."
      },
      {
        "title": "Optional chaining and nullish coalescing",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "`a?.b` reads `b` only if `a` isn't `null`/`undefined` (otherwise gives `undefined` instead of crashing). `a ?? b` gives `b` only when `a` is `null`/`undefined`."
          },
          {
            "kind": "why",
            "text": "API data often has missing parts. These two remove most \"Cannot read properties of undefined\" crashes."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "const lead = { name: \"Asha\", address: null };\n\nlead.address.city;             // TypeError: crash\nlead.address?.city;            // undefined: safe\nlead.getScore?.();             // call only if the method exists\nleads?.[0]?.name;              // safe array access\n\nconst page = query.page ?? 1;  // 1 only if page is null/undefined\nconst count = 0;\ncount || 10;                   // 10  (|| treats 0 as empty!)\ncount ?? 10;                   // 0   (?? keeps 0)"
          },
          {
            "kind": "mistake",
            "text": "Using `||` for defaults when `0` or `\"\"` are valid values. Use `??`."
          }
        ],
        "exercise": "A valid count of zero must survive defaulting. Which operator should supply the fallback?",
        "answer": "Use nullish coalescing so only null or undefined triggers the fallback."
      },
      {
        "title": "Modules: import and export",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Each file is a module. You `export` what other files may use and `import` it where needed."
          },
          {
            "kind": "why",
            "text": "Splits big programs into small files with clear connections."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// math.js\nexport function add(a, b) { return a + b; }       // named export\nexport const TAX = 0.18;\nexport default function format(n) {                // one default export per file\n  return \"₹\" + n.toFixed(2);\n}\n\n// app.js\nimport format, { add, TAX } from \"./math.js\";     // default + named\nimport * as math from \"./math.js\";                // everything as an object\nconsole.log(format(add(100, 100 * TAX)));          // \"₹118.00\""
          },
          {
            "kind": "mistake",
            "text": "Wrong import style: `import add from \"./math.js\"` gets the **default** export, not `add`. Named exports need braces."
          }
        ],
        "exercise": "What must match when importing a named export?",
        "answer": "Use the exported name, optionally aliasing it locally with as."
      },
      {
        "title": "Classes",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "A template for creating objects that share methods. `constructor` runs when you call `new`. `extends` inherits from another class."
          },
          {
            "kind": "why",
            "text": "Backend frameworks like NestJS are built around classes (controllers, services)."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "class Lead {\n  #notes = [];                            // private field (only this class can see it)\n\n  constructor(name, phone) {\n    this.name = name;\n    this.phone = phone;\n    this.status = \"NEW\";\n  }\n\n  call() {\n    this.status = \"CALLED\";\n    return this;                          // allows chaining\n  }\n\n  addNote(text) { this.#notes.push(text); }\n  get noteCount() { return this.#notes.length; }   // getter: used like a property\n\n  static fromJSON(obj) { return new Lead(obj.name, obj.phone); }   // on the class itself\n}\n\nclass HotLead extends Lead {\n  constructor(name, phone, score) {\n    super(name, phone);                   // run the parent constructor first\n    this.score = score;\n  }\n}\n\nconst l = new HotLead(\"Asha\", \"98…\", 90);\nl.call().status;     // \"CALLED\""
          }
        ],
        "exercise": "What does super() do in a derived constructor?",
        "answer": "It calls the parent constructor and initializes this before the derived instance uses it."
      },
      {
        "title": "Promises",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "A **Promise** is a placeholder for a value that will arrive later (a network response, a database row). It ends up **fulfilled** (with a value) or **rejected** (with an error)."
          },
          {
            "kind": "why",
            "text": "JavaScript doesn't wait for slow operations; it carries on and handles the result when it's ready. Promises are how you say \"when it's ready, do this\"."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "const p = fetch(\"/api/leads\");                 // returns a Promise immediately\n\np.then(res => res.json())                       // when it arrives, parse\n .then(leads => console.log(leads.length))\n .catch(err => console.error(\"Failed\", err))    // any error above lands here\n .finally(() => console.log(\"done\"));\n\n// run several at once and wait for all\nconst [leads, batches] = await Promise.all([\n  fetch(\"/api/leads\").then(r => r.json()),\n  fetch(\"/api/batches\").then(r => r.json()),\n]);\n\n// make your own\nconst wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));"
          },
          {
            "kind": "mistake",
            "text": "Forgetting to handle rejection. Browsers can report an `unhandledrejection` event. In Node an unhandled rejection can end the process. Handle failures where you can recover or report them."
          }
        ],
        "exercise": "When does Promise.all deliver its array of fulfilled results?",
        "answer": "When all inputs fulfill; the values follow input order."
      },
      {
        "title": "async and await",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Nicer syntax for promises. Mark a function `async`, then `await` a promise to pause **that function** until it settles. Use `try/catch` for errors."
          },
          {
            "kind": "why",
            "text": "Reads top to bottom like normal code. All three AcceleratorX backends use it everywhere."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "async function loadLead(id) {\n  try {\n    const res = await fetch(`/api/leads/${id}`);\n    if (!res.ok) throw new Error(`HTTP ${res.status}`);\n    const lead = await res.json();\n    return lead;\n  } catch (err) {\n    console.error(\"Could not load lead\", err);\n    return null;\n  }\n}\n\n// sequential (slow: second waits for first)\nconst a = await getLeads();\nconst b = await getBatches();\n\n// parallel (fast: both start at once)\nconst [c, d] = await Promise.all([getLeads(), getBatches()]);"
          },
          {
            "kind": "how",
            "text": "An `async` function **always** returns a Promise. A caller can await it, return it to its own caller, or chain handlers with `.then()` and `.catch()`."
          },
          {
            "kind": "mistake",
            "text": "Forgetting `await`: `const lead = loadLead(1)` gives you a Promise, not the lead. And `await` inside `forEach` doesn't wait; use `for...of` or `Promise.all`."
          }
        ],
        "exercise": "Which awaits can run concurrently in a page load?",
        "answer": "Independent operations can start together. Preserve sequencing for operations that depend on earlier results."
      },
      {
        "title": "fetch and JSON",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "`fetch` sends HTTP requests from the browser (and Node 18+). **JSON** is the text format APIs use: `JSON.stringify` turns objects into JSON text, `JSON.parse` turns it back."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// GET with query parameters\nconst params = new URLSearchParams({ status: \"NEW\", page: \"2\" });\nconst res = await fetch(`/api/leads?${params}`);\nconst data = await res.json();\n\n// POST JSON\nconst created = await fetch(\"/api/leads\", {\n  method: \"POST\",\n  headers: { \"Content-Type\": \"application/json\", Authorization: `Bearer ${token}` },\n  body: JSON.stringify({ name: \"Asha\", phone: \"9876543210\" }),\n}).then(r => r.json());\n\nJSON.stringify({ a: 1 });     // '{\"a\":1}'\nJSON.parse('{\"a\":1}').a;      // 1"
          },
          {
            "kind": "mistake",
            "text": "`fetch` does **not** throw on 404 or 500. Check `res.ok` (true for 200–299) yourself."
          },
          {
            "kind": "yours",
            "text": "The CRM, LMS and CMS use **axios**, a library over this: `api.get(\"/batches\", { params })`. It throws on 4xx/5xx and parses JSON for you."
          }
        ],
        "exercise": "A request returns 404 with an HTML body. What should happen before JSON decoding?",
        "answer": "Check response.ok and handle the HTTP failure before reading the body as JSON."
      },
      {
        "title": "Error handling",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "`throw` stops normal execution with an error; `try/catch` catches it; `finally` always runs. You can create your own error classes."
          },
          {
            "kind": "why",
            "text": "Good errors say what went wrong and where, so the next person (often you) can fix it fast."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "class ValidationError extends Error {\n  constructor(field, message) {\n    super(message);\n    this.name = \"ValidationError\";\n    this.field = field;\n  }\n}\n\nfunction createLead(data) {\n  if (!data.phone) throw new ValidationError(\"phone\", \"Phone is required\");\n  return { ...data, status: \"NEW\" };\n}\n\ntry {\n  createLead({ name: \"Asha\" });\n} catch (err) {\n  if (err instanceof ValidationError) showFieldError(err.field, err.message);\n  else throw err;          // unknown error: don't swallow it\n} finally {\n  hideSpinner();\n}"
          },
          {
            "kind": "mistake",
            "text": "Empty `catch {}` blocks. The error disappears and the bug becomes invisible."
          }
        ],
        "exercise": "How would you release a resource whether an operation succeeds or throws?",
        "answer": "Put the cleanup in finally or the resource’s appropriate scoped cleanup mechanism."
      },
      {
        "title": "The event loop",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "On a browser main thread, the current script runs to completion. At a **microtask checkpoint** the browser drains queued work including promise reactions and `await` continuations, even microtasks added during the drain. It may render before choosing another eligible task such as a timer or click. Workers have their own event loops."
          },
          {
            "kind": "why",
            "text": "Explains the order of logs, why a long loop freezes the whole page or server, and why `setTimeout(fn, 0)` isn't instant."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "console.log(\"1 sync\");\nsetTimeout(() => console.log(\"4 timeout (macrotask)\"), 0);\nPromise.resolve().then(() => console.log(\"3 promise (microtask)\"));\nconsole.log(\"2 sync\");\n// prints 1, 2, 3, 4"
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// This blocks everything (clicks, other requests on a server) for seconds:\nfor (let i = 0; i < 5e9; i++) {}"
          },
          {
            "kind": "tip",
            "text": "Heavy CPU work belongs in a Web Worker (browser) or worker thread (Node), not on the main thread."
          }
        ],
        "exercise": "Compare a queued promise callback and a zero-delay timer after synchronous code finishes.",
        "answer": "Microtasks queued for the current turn run before the next timer task."
      },
      {
        "title": "Prototypes",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "An object’s **prototype** is another object or `null`, which ends the chain. If a property isn't on the object, JavaScript looks up the prototype chain. Classes are a friendlier syntax over this."
          },
          {
            "kind": "why",
            "text": "Explains how `[].map` exists on every array, and what `class` really does."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "const arr = [1, 2];\nObject.getPrototypeOf(arr) === Array.prototype;   // true: map, filter live there\n\nfunction Lead(name) { this.name = name; }          // pre-class style\nLead.prototype.hello = function () { return \"Hi \" + this.name; };\nnew Lead(\"Asha\").hello();                          // \"Hi Asha\""
          },
          {
            "kind": "mistake",
            "text": "Adding methods to built-in prototypes (`Array.prototype.myThing = ...`). It can break libraries."
          }
        ],
        "exercise": "An object lacks an own property but reading it returns a value. Where else can it come from?",
        "answer": "Property lookup follows the object’s prototype chain."
      },
      {
        "title": "Iterators and generators",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "An **iterator** produces values one at a time (`for...of` uses them). A **generator** (`function*`) is an easy way to write one: `yield` hands out a value and pauses until the next one is requested."
          },
          {
            "kind": "why",
            "text": "Process huge or endless sequences lazily: paging through an API, reading rows in batches."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "function* pages(total, size) {\n  for (let start = 0; start < total; start += size) {\n    yield { start, end: Math.min(start + size, total) };\n  }\n}\nfor (const p of pages(25, 10)) console.log(p);   // {0,10} {10,20} {20,25}\n\n// async generator: fetch page after page until empty\nasync function* allLeads() {\n  let page = 1;\n  while (true) {\n    const rows = await fetch(`/api/leads?page=${page++}`).then(r => r.json());\n    if (rows.length === 0) return;\n    yield* rows;\n  }\n}\nfor await (const lead of allLeads()) { /* one lead at a time */ }"
          }
        ],
        "exercise": "What should an iterator return when iteration is finished?",
        "answer": "A result object with done set to true."
      },
      {
        "title": "Proxy and Reflect",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "A **Proxy** wraps an object and intercepts operations on it (reading, writing, deleting properties). **Reflect** performs the default operation."
          },
          {
            "kind": "why",
            "text": "Used inside libraries for validation, change tracking and reactive state (Vue, MobX). Rare in app code, but good to recognise."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "const lead = new Proxy({}, {\n  set(target, key, value) {\n    if (key === \"phone\" && !/^\\d{10}$/.test(value)) throw new Error(\"Bad phone\");\n    return Reflect.set(target, key, value);\n  },\n});\nlead.phone = \"9876543210\";   // ok\nlead.phone = \"12\";           // Error: Bad phone"
          }
        ],
        "exercise": "How can you observe property reads without changing the object’s normal lookup behavior?",
        "answer": "Use a Proxy get trap and delegate ordinary access through Reflect.get."
      },
      {
        "title": "Memory and leaks",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "A value becomes eligible for **garbage collection** when it is unreachable from live roots, even if objects in an unreachable cycle still refer to each other. A **leak** is memory you no longer need but still refer to, so it's never freed."
          },
          {
            "kind": "why",
            "text": "Leaks make long-running pages and servers slower and slower until they crash and restart.\n- Event listeners never removed.\n- Timers (`setInterval`) never cleared.\n- Caches (objects/Maps) that only grow.\n- Closures holding big objects."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// A fresh wrapper on each call would accumulate without cleanup.\nfunction watchSize(onResize) {\n  const listener = () => onResize(window.innerWidth);\n  window.addEventListener(\"resize\", listener);\n  return () => window.removeEventListener(\"resize\", listener);\n}\n\n// cache that can't grow forever\nconst cache = new Map();\nfunction remember(key, value) {\n  if (!cache.has(key) && cache.size >= 1000) cache.delete(cache.keys().next().value);   // drop oldest\n  cache.set(key, value);\n}"
          },
          {
            "kind": "tip",
            "text": "Chrome DevTools → Memory → take two heap snapshots and compare to find what keeps growing."
          }
        ],
        "exercise": "A cache keeps growing after work finishes. What would you inspect?",
        "answer": "Check retention paths, key lifetime, eviction limits and whether listeners or timers keep entries reachable."
      },
      {
        "title": "Design patterns",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Proven shapes for common problems.\n- **Module:** hide details, export a small API.\n- **Factory:** a function that builds and returns objects.\n- **Singleton:** exactly one shared instance (a DB connection, a config).\n- **Observer / pub-sub:** things subscribe to events and get notified.\n- **Strategy:** swap an algorithm by passing a different function/object."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// Observer\nfunction createEmitter() {\n  const handlers = {};\n  return {\n    on(evt, fn) { (handlers[evt] ||= []).push(fn); return () => this.off(evt, fn); },\n    off(evt, fn) { handlers[evt] = (handlers[evt] || []).filter(h => h !== fn); },\n    emit(evt, data) { (handlers[evt] || []).forEach(fn => fn(data)); },\n  };\n}\nconst bus = createEmitter();\nbus.on(\"lead:created\", lead => console.log(\"notify sales\", lead.name));\nbus.emit(\"lead:created\", { name: \"Asha\" });\n\n// Strategy\nconst scorers = { simple: l => l.calls * 10, weighted: l => l.calls * 5 + l.visits * 20 };\nconst score = (lead, how = \"simple\") => scorers[how](lead);"
          },
          {
            "kind": "yours",
            "text": "Socket.IO's `socket.on(...)` / `emit(...)` in the CMS is the observer pattern across the network. NestJS services are singletons."
          }
        ],
        "exercise": "An application must select between scoring algorithms. What would a strategy interface give you?",
        "answer": "A common callable shape allows the caller to choose an algorithm without embedding all variants in its main control flow."
      },
      {
        "title": "Functional programming and immutability",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Write small **pure functions** (same input → same output, no side effects) and never change data in place; create new copies instead."
          },
          {
            "kind": "why",
            "text": "Pure, immutable code is easy to test and reason about. React depends on it: it detects changes by checking whether the object is a **new** one."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// impure: changes the input\nfunction addTagBad(lead, tag) { lead.tags.push(tag); return lead; }\n\n// pure: returns a new object\nconst addTag = (lead, tag) => ({ ...lead, tags: [...lead.tags, tag] });\n\n// immutable updates\nconst next = leads.map(l => l.id === 7 ? { ...l, status: \"CALLED\" } : l);\nconst without = leads.filter(l => l.id !== 7);\n\nconst copy = structuredClone(deepObject);   // deep copy\n\n// composition\nconst pipe = (...fns) => (x) => fns.reduce((v, f) => f(v), x);\nconst clean = pipe(s => s.trim(), s => s.toLowerCase());\nclean(\"  ASHA@X.COM \");   // \"asha@x.com\""
          },
          {
            "kind": "mistake",
            "text": "`const copy = { ...obj }` is a **shallow** copy; nested objects are still shared."
          }
        ],
        "exercise": "How would you update one array entry without modifying the original records?",
        "answer": "Map to a new array and create a new object for the entry that changes."
      },
      {
        "title": "Debounce and throttle",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**Debounce** waits until calls stop for N ms, then runs once (search boxes). **Throttle** runs at most once every N ms (scroll handlers)."
          },
          {
            "kind": "why",
            "text": "Typing \"asha\" in a search box shouldn't send four API requests."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "function debounce(fn, ms) {\n  let timer;\n  return (...args) => {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), ms);\n  };\n}\nconst search = debounce((q) => fetch(`/api/leads?search=${encodeURIComponent(q)}`), 300);\ninput.addEventListener(\"input\", (e) => search(e.target.value));\n\nfunction throttle(fn, ms) {\n  let last = 0;\n  return (...args) => {\n    const now = Date.now();\n    if (now - last >= ms) { last = now; fn(...args); }\n  };\n}"
          },
          {
            "kind": "yours",
            "text": "The CRM frontend has a `useDebounce` hook in `src/hooks/useDebounce.ts` for exactly this."
          }
        ],
        "exercise": "Choose debounce or throttle for searching after typing pauses.",
        "answer": "Debounce waits for a quiet period. Throttle limits how frequently an action runs during continuous input."
      },
      {
        "title": "Regular expressions",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Patterns for matching text. Written between slashes: `/pattern/flags`.\n- `\\d` digit, `\\w` letter/digit/_, `\\s` space, `.` any char\n- `+` one or more, `*` zero or more, `?` optional, `{10}` exactly 10\n- `^` start, `$` end, `[abc]` one of, `( )` group, `|` or\n- flags: `i` ignore case, `g` all matches"
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "/^\\d{10}$/.test(\"9876543210\");                // true: exactly 10 digits\n/^[\\w.+-]+@[\\w-]+\\.[\\w.]+$/.test(\"a@x.com\");  // simple email check\n\n\"98765 43210\".replace(/\\s/g, \"\");             // \"9876543210\"\n\"Call +91-98765-43210\".match(/\\d+/g);         // [\"91\", \"98765\", \"43210\"]\n\nconst m = \"INV-2026-0042\".match(/^INV-(\\d{4})-(\\d+)$/);\nm[1];  // \"2026\"   m[2]; // \"0042\""
          },
          {
            "kind": "tip",
            "text": "Test patterns on regex101.com, which explains each part. Don't try to validate everything with one giant regex."
          }
        ],
        "exercise": "What do start and end anchors change in a validation pattern?",
        "answer": "They require the match to span the intended string boundaries instead of matching a substring."
      }
    ]
  },
  {
    "slug": "typescript",
    "title": "TypeScript",
    "description": "JavaScript plus types. The editor checks your code before it runs. The CRM, LMS and CMS are all written in it.",
    "topics": [
      {
        "title": "What TypeScript is and why",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "TypeScript adds **type annotations** to JavaScript: you say what kind of value each variable, parameter and return holds. A compiler checks them and then strips them away, producing plain JavaScript."
          },
          {
            "kind": "why",
            "text": "It catches mistakes while you type (\"this can be undefined\", \"you misspelled `phone`\", \"this function needs 2 arguments\"). Editors also get perfect autocomplete. Big codebases are almost impossible to change safely without it."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "function total(price: number, qty: number): number {\n  return price * qty;\n}\n\ntotal(499, 2);        // ok\ntotal(\"499\", 2);      // ✗ error: Argument of type 'string' is not assignable to 'number'"
          },
          {
            "kind": "how",
            "text": "Run a file with `npx tsx app.ts`, or check a whole project with `npx tsc --noEmit`. Types don't exist at runtime; they never slow your code down and never validate data coming from outside."
          }
        ],
        "exercise": "What confidence does compiling a TypeScript file give, and what still needs validation?",
        "answer": "Static checks examine typed code. Values arriving from files, users or the network still need runtime validation."
      },
      {
        "title": "Basic types",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Annotate with `: type`."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "let name: string = \"Asha\";\nlet age: number = 24;\nlet active: boolean = true;\nlet tags: string[] = [\"hot\", \"fs\"];          // array of strings\nlet scores: Array<number> = [80, 95];        // same thing, generic form\nlet pair: [string, number] = [\"Asha\", 80];   // tuple: fixed length and types\n\nlet anything: any = 5;      // turns checking OFF for this value: avoid\nlet unknownVal: unknown;    // \"could be anything, check before use\": safer than any\n\nfunction log(msg: string): void { console.log(msg); }   // void: returns nothing"
          },
          {
            "kind": "how",
            "text": "You rarely need annotations on simple variables; TypeScript **infers** them: `let n = 5` is already `number`. Annotate function parameters and return types."
          },
          {
            "kind": "mistake",
            "text": "Using `any` to silence errors. It hides exactly the bugs TypeScript is there to catch."
          }
        ],
        "exercise": "Which is safer for an incoming value you have not checked: unknown or any?",
        "answer": "unknown requires narrowing before most operations. any opts out of those checks."
      },
      {
        "title": "Interfaces and type aliases",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Describe the **shape** of an object once and reuse it. `interface` and `type` are almost interchangeable for objects."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "interface Lead {\n  id: number;\n  name: string;\n  phone: string;\n  email?: string;              // optional: may be missing\n  readonly createdAt: Date;    // can't be changed after creation\n}\n\ntype Batch = {\n  id: string;\n  name: string;\n  startDate: string;\n};\n\nfunction showLead(lead: Lead) {\n  return `${lead.name} (${lead.phone})`;\n}\n\nshowLead({ id: 1, name: \"Asha\", phone: \"98…\", createdAt: new Date() });  // ok\nshowLead({ id: 1, name: \"Asha\" });   // ✗ Property 'phone' is missing"
          },
          {
            "kind": "tip",
            "text": "Convention: `interface` for object shapes, `type` for unions and everything else."
          }
        ],
        "exercise": "Model a record with an ID and a display name. Which type construct can describe it?",
        "answer": "Either an interface or an object type alias can describe the required fields and their types."
      },
      {
        "title": "Union, literal and optional types",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "A **union** `A | B` means \"either\". A **literal** type allows only exact values. `?` makes a property optional, which really means `type | undefined`."
          },
          {
            "kind": "why",
            "text": "Model real data exactly: a status can only be one of four words; an email may be missing."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "type LeadStatus = \"NEW\" | \"CALLED\" | \"ENROLLED\" | \"LOST\";   // only these strings\n\ninterface Lead {\n  status: LeadStatus;\n  email?: string;              // string | undefined\n  assignedTo: string | null;   // explicitly \"nobody yet\"\n}\n\nconst s: LeadStatus = \"CALLED\";   // ok\nconst t: LeadStatus = \"called\";   // ✗ not one of the allowed values\n\nfunction idOf(x: number | string) {\n  return typeof x === \"number\" ? x.toFixed(0) : x.trim();\n}"
          }
        ],
        "exercise": "Represent a status that can be only new, contacted or enrolled.",
        "answer": "Use a union of the three string literal types."
      },
      {
        "title": "Enums",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "A named set of constant values."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "enum BatchType {\n  TEST = \"TEST\",\n  FREE = \"FREE\",\n  PAID = \"PAID\",\n}\n\nfunction price(type: BatchType) {\n  return type === BatchType.FREE ? 0 : 4999;\n}\nprice(BatchType.PAID);"
          },
          {
            "kind": "how",
            "text": "Many teams prefer a union of strings (`type BatchType = \"TEST\" | \"FREE\" | \"PAID\"`) because it needs no import and produces no extra JavaScript. Both are fine; follow the codebase."
          },
          {
            "kind": "yours",
            "text": "The CRM's batch entity has `export enum BatchTypeEnum { TEST, FREE, PAID }`."
          }
        ],
        "exercise": "Why choose string values for an enum that appears in logs?",
        "answer": "String values make serialized and logged values readable and explicit."
      },
      {
        "title": "Typing functions",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Annotate parameters and the return type; describe callback shapes with function types."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "function search(q: string, limit = 10): Lead[] { /* ... */ return []; }\n\nconst format = (n: number): string => `₹${n}`;\n\ntype OnSave = (lead: Lead) => void;          // a function type\nfunction onSaveButton(cb: OnSave) { /* ... */ }\n\nasync function loadLead(id: number): Promise<Lead | null> {   // async → Promise<...>\n  const res = await fetch(`/api/leads/${id}`);\n  return res.ok ? res.json() : null;\n}"
          }
        ],
        "exercise": "Type a callback that receives a number and returns a boolean.",
        "answer": "Use a function type such as (score: number) => boolean."
      },
      {
        "title": "Generics",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Types with a **parameter**, written `<T>`. The function or type works for any `T`, and TypeScript keeps track of which `T` you used."
          },
          {
            "kind": "why",
            "text": "Write one `get<T>()` API helper or one `Paginated<T>` type instead of a copy per entity."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "function first<T>(items: T[]): T | undefined {\n  return items[0];\n}\nfirst([1, 2, 3]);          // number | undefined\nfirst([\"a\", \"b\"]);         // string | undefined\n\ninterface Paginated<T> {\n  data: T[];\n  total: number;\n  page: number;\n}\n\nasync function get<T>(url: string): Promise<T> {\n  const res = await fetch(url);\n  return res.json() as Promise<T>;\n}\nconst page = await get<Paginated<Lead>>(\"/api/leads?page=1\");\npage.data[0].phone;        // fully typed"
          },
          {
            "kind": "yours",
            "text": "`Repository<Batch>` in the CRM backend and `api.get<BatchesResponse>(...)` in the CRM frontend are generics."
          }
        ],
        "exercise": "What should a generic identity function return for a string input?",
        "answer": "Return the same type parameter accepted as input, preserving the string type."
      },
      {
        "title": "Narrowing",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Inside an `if`, TypeScript **narrows** a union to the specific type you checked for."
          },
          {
            "kind": "why",
            "text": "Lets you safely handle values that might be `null`, a string-or-number, or one of several shapes."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "function label(x: string | number | null) {\n  if (x === null) return \"none\";              // x: null\n  if (typeof x === \"number\") return x.toFixed(2);   // x: number\n  return x.toUpperCase();                     // x: string\n}\n\n// discriminated union: a shared \"kind\" field picks the shape\ntype Result =\n  | { ok: true; lead: Lead }\n  | { ok: false; error: string };\n\nfunction show(r: Result) {\n  if (r.ok) return r.lead.name;               // TS knows lead exists\n  return \"Error: \" + r.error;                 // TS knows error exists\n}\n\n// custom type guard\nfunction isLead(x: unknown): x is Lead {\n  return typeof x === \"object\" && x !== null && \"phone\" in x;\n}"
          }
        ],
        "exercise": "How can a check on one field make another field available to TypeScript?",
        "answer": "Checking a discriminant narrows the union to the matching variant."
      },
      {
        "title": "Utility types",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Built-in helpers that make new types from existing ones.\n- `Partial<T>`: every property optional (update payloads)\n- `Required<T>`: every property required\n- `Pick<T, \"a\" | \"b\">`: only those keys\n- `Omit<T, \"a\">`: everything except those keys\n- `Record<K, V>`: object with keys `K` and values `V`\n- `ReturnType<typeof fn>`: the type a function returns"
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "type LeadUpdate = Partial<Omit<Lead, \"id\" | \"createdAt\">>;   // any subset of editable fields\ntype LeadCard = Pick<Lead, \"name\" | \"phone\">;\ntype CountByStatus = Record<LeadStatus, number>;\n\nconst counts: CountByStatus = { NEW: 4, CALLED: 2, ENROLLED: 1, LOST: 0 };"
          },
          {
            "kind": "yours",
            "text": "In NestJS, `UpdateBatchDto` is usually `PartialType(CreateBatchDto)`: the same idea as `Partial`."
          }
        ],
        "exercise": "Which utility constructs a type with only selected properties?",
        "answer": "Pick selects named keys; Omit removes named keys."
      },
      {
        "title": "Decorators",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "A decorator is a function written as `@name(...)` above a class, method, property or parameter. It attaches behaviour or metadata that a framework reads later."
          },
          {
            "kind": "why",
            "text": "NestJS and TypeORM are built on them; you'll read them on every backend file."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "@Controller(\"leads\")                     // this class handles /leads routes\nexport class LeadsController {\n  constructor(private readonly leads: LeadsService) {}   // injected by Nest\n\n  @Get(\":id\")                            // GET /leads/:id\n  @UseGuards(JwtAuthGuard)               // must be logged in\n  findOne(@Param(\"id\") id: string) {     // take id from the URL\n    return this.leads.findOne(id);\n  }\n}\n\n@Entity(\"leads\")                         // TypeORM: this class is a table\nexport class LeadEntity {\n  @PrimaryGeneratedColumn() id: number;\n  @Column() name: string;\n}"
          },
          {
            "kind": "how",
            "text": "`constructor(private readonly leads: LeadsService)` is a TypeScript shortcut: it declares a property `this.leads` and assigns the argument in one line."
          }
        ],
        "exercise": "What is a decorator used for in a framework such as NestJS?",
        "answer": "It can associate metadata or behavior with a class or member for the framework to consume."
      },
      {
        "title": "tsconfig and strict mode",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "`tsconfig.json` configures the compiler. `\"strict\": true` turns on the checks that matter most, especially `strictNullChecks` (you must handle `null`/`undefined`)."
          },
          {
            "kind": "code",
            "lang": "json",
            "text": "{\n  \"compilerOptions\": {\n    \"target\": \"ES2022\",\n    \"module\": \"ESNext\",\n    \"strict\": true,\n    \"noUncheckedIndexedAccess\": true,\n    \"baseUrl\": \".\",\n    \"paths\": { \"@/*\": [\"src/*\"] }\n  }\n}"
          },
          {
            "kind": "how",
            "text": "The `paths` setting is why imports like `import api from \"@/api/axios\"` work in the CRM frontend: `@/` means `src/`."
          },
          {
            "kind": "tip",
            "text": "The non-null assertion `value!` tells TypeScript \"trust me, it's not null\". Every `!` is a place a crash can hide; prefer a real check."
          }
        ],
        "exercise": "Why would enabling strict null checks reveal new errors?",
        "answer": "Possibly missing values must be handled before operations that require a definite value."
      },
      {
        "title": "Mapped and conditional types",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**Mapped types** build a new type by looping over keys of another. **Conditional types** pick a type based on a test: `T extends U ? X : Y`."
          },
          {
            "kind": "why",
            "text": "This is how `Partial`, `Pick` and friends are made. Useful for typed forms, API clients and libraries."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "type Optional<T> = { [K in keyof T]?: T[K] };                 // = Partial<T>\ntype Getters<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] };\n// Getters<{ name: string }> → { getName: () => string }\n\ntype ElementOf<T> = T extends (infer U)[] ? U : never;\ntype X = ElementOf<Lead[]>;                                   // Lead\n\ntype Awaited2<T> = T extends Promise<infer V> ? V : T;"
          }
        ],
        "exercise": "Build a type that makes each key of another type optional. What construct iterates the keys?",
        "answer": "A mapped type iterates keyof T and applies the optional modifier to each property."
      },
      {
        "title": "Template literal types",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "String types built from other types with backtick syntax."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "type Entity = \"lead\" | \"batch\";\ntype Action = \"create\" | \"update\" | \"delete\";\ntype Permission = `${Entity}:${Action}`;   // \"lead:create\" | \"lead:update\" | ... 6 total\n\nfunction can(p: Permission) { /* ... */ }\ncan(\"batch:create\");    // ok\ncan(\"batch:archive\");   // ✗ error"
          },
          {
            "kind": "yours",
            "text": "CRM permissions look exactly like this: `@Features(\"batches:create\")`."
          }
        ],
        "exercise": "How can a type restrict a string to an event prefix followed by a known field name?",
        "answer": "Use a template literal type combined with a union of allowed field names."
      },
      {
        "title": "Declaration files",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "`.d.ts` files contain only types, no code. They describe JavaScript libraries that weren't written in TypeScript, or add types to globals."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "// src/types/global.d.ts\ndeclare global {\n  interface Window { dataLayer: unknown[] }\n}\n\n// types for an untyped package\ndeclare module \"legacy-sms\" {\n  export function send(to: string, text: string): Promise<void>;\n}\n\n// tell TS about env vars in Vite\ninterface ImportMetaEnv { readonly VITE_API_URL: string }"
          },
          {
            "kind": "tip",
            "text": "Most libraries ship types or have them on npm as `@types/package-name`."
          }
        ],
        "exercise": "Does writing a declaration file create the JavaScript implementation?",
        "answer": "No. A declaration describes the type surface of an implementation supplied elsewhere."
      },
      {
        "title": "Runtime validation with zod",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "TypeScript types vanish at runtime, so they can't check data from a form or an API. **zod** describes the shape as a runtime schema, validates real data, and gives you the TypeScript type from the same definition."
          },
          {
            "kind": "why",
            "text": "One definition for both the check and the type: they can never drift apart."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "import { z } from \"zod\";\n\nconst LeadSchema = z.object({\n  name: z.string().min(2, \"Name is too short\"),\n  phone: z.string().regex(/^\\d{10}$/, \"10 digits\"),\n  email: z.string().email().optional(),\n  status: z.enum([\"NEW\", \"CALLED\", \"ENROLLED\", \"LOST\"]).default(\"NEW\"),\n});\n\ntype Lead = z.infer<typeof LeadSchema>;      // the TS type, generated\n\nconst result = LeadSchema.safeParse(req.body);\nif (!result.success) {\n  return res.status(400).json(result.error.flatten());\n}\nconst lead: Lead = result.data;              // validated and typed"
          },
          {
            "kind": "yours",
            "text": "The CMS backend validates every request with zod schemas in `src/validators/index.ts`; the CRM frontend uses zod with react-hook-form."
          }
        ],
        "exercise": "When parsing a JSON object with a schema fails, what should the handler do?",
        "answer": "Use the validation error to reject or handle the input before passing it to typed business logic."
      }
    ]
  },
  {
    "slug": "react",
    "title": "React.js",
    "description": "A library for building screens out of components. Every AcceleratorX frontend is React.",
    "topics": [
      {
        "title": "Components and JSX",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "A **component** is a JavaScript function that returns what to show. The HTML-like syntax it returns is **JSX**; a build tool (Vite) turns it into normal JavaScript."
          },
          {
            "kind": "why",
            "text": "You build the UI from small, reusable pieces (`<LeadCard>`, `<StatusBadge>`) instead of one giant page."
          },
          {
            "kind": "code",
            "lang": "jsx",
            "text": "// LeadCard.jsx\nexport function LeadCard() {\n  const name = \"Asha\";\n  return (\n    <div className=\"card\">            {/* class → className in JSX */}\n      <h3>{name}</h3>                 {/* { } = JavaScript inside JSX */}\n      <p>Score: {40 + 40}</p>\n    </div>\n  );\n}\n\n// App.jsx\nimport { LeadCard } from \"./LeadCard\";\nexport default function App() {\n  return (\n    <main>\n      <LeadCard />\n      <LeadCard />\n    </main>\n  );\n}"
          },
          {
            "kind": "how",
            "text": "Rules of JSX: return **one** parent element (or a fragment `<>...</>`), close every tag (`<img />`), `className` not `class`, `htmlFor` not `for`, styles are objects: `style={{ color: \"red\" }}`. Component names start with a capital letter."
          },
          {
            "kind": "tip",
            "text": "Start a project with `npm create vite@latest my-app -- --template react-ts`, then `npm install` and `npm run dev`."
          }
        ],
        "exercise": "What distinguishes a component reference from a built-in HTML tag in JSX?",
        "answer": "Components are normally capitalized, while lowercase JSX names refer to host elements."
      },
      {
        "title": "Props",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "**Props** are a component's inputs, passed like HTML attributes. They are read-only."
          },
          {
            "kind": "why",
            "text": "The same `<LeadCard>` can show any lead."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "type LeadCardProps = {\n  name: string;\n  score: number;\n  onCall?: () => void;          // a function prop (callback)\n  children?: React.ReactNode;   // whatever is put between the tags\n};\n\nexport function LeadCard({ name, score, onCall, children }: LeadCardProps) {\n  return (\n    <div className=\"card\">\n      <h3>{name}</h3>\n      <p>Score: {score}</p>\n      {children}\n      <button onClick={onCall}>Call</button>\n    </div>\n  );\n}\n\n<LeadCard name=\"Asha\" score={80} onCall={() => alert(\"calling\")}>\n  <em>Interested in Full Stack</em>\n</LeadCard>"
          },
          {
            "kind": "mistake",
            "text": "Changing a prop inside the child (`props.score = 90`). Data flows **down**; to change it, the parent passes a function the child calls."
          }
        ],
        "exercise": "How does a child ask its parent to change a value received in props?",
        "answer": "The parent can pass a callback that the child invokes."
      },
      {
        "title": "State with useState",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "**State** is data a component remembers between renders. `useState` returns the current value and a setter. Calling the setter makes React re-render the component with the new value."
          },
          {
            "kind": "why",
            "text": "Anything that changes on screen (a counter, an open menu, typed text) lives in state."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "import { useState } from \"react\";\n\nexport default function Counter() {\n  const [count, setCount] = useState(0);\n  const [tags, setTags] = useState<string[]>([]);\n\n  return (\n    <main>\n      <p>Calls today: {count}</p>\n      <button onClick={() => setCount(value => value + 1)}>+1</button>\n      <button onClick={() => setCount(value => value - 1)}>-1</button>\n      <button onClick={() => setTags([...tags, \"hot\"])}>Add a tag</button>\n      <p>Tags: {tags.join(\", \") || \"none\"}</p>\n    </main>\n  );\n}"
          },
          {
            "kind": "mistake",
            "text": "`lead.name = \"Asha\"; setLead(lead);` React compares the old and new object; it's the same object, so nothing re-renders. Always copy."
          },
          {
            "kind": "how",
            "text": "Call Hooks like `useState` and `useEffect` at the top level of a component or custom Hook, before early returns. React 19’s `use` API is a special case that allows conditions and loops."
          }
        ],
        "exercise": "A counter needs to increment based on its previous value. What state update form is appropriate?",
        "answer": "Pass an updater function that computes the next value from the pending previous value."
      },
      {
        "title": "Handling events",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Pass a function to `onClick`, `onChange`, `onSubmit` and so on. React gives it an event object."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "function SearchBox({ onSearch }: { onSearch: (q: string) => void }) {\n  const [q, setQ] = useState(\"\");\n\n  function handleSubmit(e: React.FormEvent) {\n    e.preventDefault();                // stop the browser reloading the page\n    onSearch(q.trim());\n  }\n\n  return (\n    <form onSubmit={handleSubmit}>\n      <input value={q} onChange={(e) => setQ(e.target.value)} />\n      <button type=\"submit\">Search</button>\n    </form>\n  );\n}"
          },
          {
            "kind": "mistake",
            "text": "`onClick={handleClick()}` calls the function immediately during render. Pass it: `onClick={handleClick}` or `onClick={() => handleClick(id)}`."
          }
        ],
        "exercise": "Why does passing a function to onClick differ from calling the function during render?",
        "answer": "Passing the function defers work until the event. Calling it runs immediately."
      },
      {
        "title": "Lists and keys",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Render arrays with `map`. Each item needs a unique, stable `key` so React can tell which item is which between renders."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "function LeadList({ leads }: { leads: Lead[] }) {\n  if (leads.length === 0) return <p>No leads yet.</p>;\n  return (\n    <ul>\n      {leads.map((lead) => (\n        <li key={lead.id}>\n          {lead.name} – {lead.status}\n        </li>\n      ))}\n    </ul>\n  );\n}"
          },
          {
            "kind": "mistake",
            "text": "`key={index}`. If items are reordered or deleted, React mixes up their state (an input's text jumps to the wrong row). Use the item's id."
          }
        ],
        "exercise": "A sorted list contains editable rows. What makes a suitable key?",
        "answer": "Use a stable unique record ID so component state follows the record."
      },
      {
        "title": "Conditional rendering",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Show different things depending on state, with `if`/early `return`, the ternary `? :`, or `&&`."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "function LeadsPanel({ isLoading, error, leads }: Props) {\n  if (isLoading) return <Spinner />;\n  if (error) return <p className=\"error\">Could not load leads.</p>;\n\n  return (\n    <section>\n      {leads.length > 0 ? <LeadList leads={leads} /> : <EmptyState />}\n      {leads.some(l => l.score > 90) && <p>🔥 You have hot leads</p>}\n    </section>\n  );\n}"
          },
          {
            "kind": "mistake",
            "text": "`{count && <Badge />}` shows a literal `0` when count is 0. Use `{count > 0 && <Badge />}`."
          }
        ],
        "exercise": "How would you render an empty-state message when an array is empty?",
        "answer": "Branch on its length and render the message instead of the list."
      },
      {
        "title": "Controlled forms",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "A **controlled** input's value comes from state, and every keystroke updates state. React is the single source of truth."
          },
          {
            "kind": "why",
            "text": "You can validate as the user types, disable the submit button, and reset the form easily."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "function NewLeadForm({ onCreate }: { onCreate: (l: { name: string; phone: string }) => void }) {\n  const [form, setForm] = useState({ name: \"\", phone: \"\" });\n  const valid = form.name.length >= 2 && /^\\d{10}$/.test(form.phone);\n\n  const update = (e: React.ChangeEvent<HTMLInputElement>) =>\n    setForm({ ...form, [e.target.name]: e.target.value });   // one handler for all fields\n\n  return (\n    <form onSubmit={(e) => { e.preventDefault(); onCreate(form); setForm({ name: \"\", phone: \"\" }); }}>\n      <label htmlFor=\"name\">Name</label>\n      <input id=\"name\" name=\"name\" value={form.name} onChange={update} />\n      <label htmlFor=\"phone\">Phone</label>\n      <input id=\"phone\" name=\"phone\" value={form.phone} onChange={update} />\n      <button disabled={!valid}>Save</button>\n    </form>\n  );\n}"
          }
        ],
        "exercise": "What two things connect a text input to component state?",
        "answer": "Bind its value to state and update state in the change handler."
      },
      {
        "title": "useEffect",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "`useEffect` synchronizes external systems after a React **commit**. Browser paint may happen before or after the effect. Examples include talking to things outside React (timers, subscriptions, the document title, sockets). The **dependency array** says when to re-run it; the returned function is the **cleanup**."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "useEffect(() => {\n  document.title = `${count} new leads`;\n}, [count]);                     // re-run only when count changes\n\nuseEffect(() => {\n  const id = setInterval(refresh, 30_000);\n  return () => clearInterval(id);   // cleanup: runs before re-run and on unmount\n}, []);                          // [] = once, after first render\n\nuseEffect(() => {\n  const socket = io(URL);\n  socket.on(\"lead:new\", addLead);\n  return () => socket.disconnect();\n}, []);"
          },
          {
            "kind": "mistake",
            "text": "Fetching data with `useEffect` + `useState` by hand in a real app. It's easy to get race conditions and no caching. Use React Query (lesson below). Also: a missing dependency means the effect uses stale values; let the ESLint rule tell you."
          },
          {
            "kind": "tip",
            "text": "If something can be calculated from props/state during render, it doesn't need an effect at all: `const total = items.reduce(...)`."
          }
        ],
        "exercise": "What cleanup should an effect provide after adding a window listener?",
        "answer": "Return a cleanup function that removes the same listener."
      },
      {
        "title": "Custom hooks",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Your own function starting with `use` that calls other hooks. It packages reusable stateful logic."
          },
          {
            "kind": "why",
            "text": "Share logic (debouncing, fetching, local storage) between components without copy-paste."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "function useDebounce<T>(value: T, ms = 300): T {\n  const [debounced, setDebounced] = useState(value);\n  useEffect(() => {\n    const t = setTimeout(() => setDebounced(value), ms);\n    return () => clearTimeout(t);\n  }, [value, ms]);\n  return debounced;\n}\n\nfunction useLocalStorage<T>(key: string, initial: T) {\n  const [value, setValue] = useState<T>(() => {\n    try { return JSON.parse(localStorage.getItem(key) ?? \"\") as T; } catch { return initial; }\n  });\n  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);\n  return [value, setValue] as const;\n}\n\n// usage\nconst [search, setSearch] = useState(\"\");\nconst q = useDebounce(search, 400);       // only changes 400ms after typing stops"
          },
          {
            "kind": "yours",
            "text": "The CRM's `src/hooks/` folder has over 100 custom hooks, such as `useBatches` and `useDebounce`."
          }
        ],
        "exercise": "Two components call the same custom hook. Do they necessarily share state?",
        "answer": "No. Hooks reuse logic; each call may have its own local state."
      },
      {
        "title": "Context",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**Context** passes a value to every component below a provider, without threading props through each level."
          },
          {
            "kind": "why",
            "text": "For truly app-wide things: the logged-in user, theme, language."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "const AuthContext = createContext<{ user: User | null; logout: () => void } | null>(null);\n\nexport function AuthProvider({ children }: { children: React.ReactNode }) {\n  const [user, setUser] = useState<User | null>(null);\n  const logout = () => setUser(null);\n  return <AuthContext.Provider value={{ user, logout }}>{children}</AuthContext.Provider>;\n}\n\nexport function useAuth() {\n  const ctx = useContext(AuthContext);\n  if (!ctx) throw new Error(\"useAuth must be inside AuthProvider\");\n  return ctx;\n}\n\n// anywhere below:\nconst { user, logout } = useAuth();"
          },
          {
            "kind": "mistake",
            "text": "Putting fast-changing data in one big context. Every consumer re-renders on every change. Use a store (zustand) for that."
          }
        ],
        "exercise": "When does context help reduce prop drilling?",
        "answer": "When several descendants need a value provided by a common ancestor."
      },
      {
        "title": "Routing with react-router",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Maps URLs to page components, so a single-page app has real URLs, back button support and links."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "import { BrowserRouter, Routes, Route, Link, useParams, useNavigate, Navigate } from \"react-router-dom\";\n\nfunction App() {\n  return (\n    <BrowserRouter>\n      <nav><Link to=\"/leads\">Leads</Link></nav>\n      <Routes>\n        <Route path=\"/\" element={<Navigate to=\"/leads\" />} />\n        <Route path=\"/leads\" element={<LeadsPage />} />\n        <Route path=\"/leads/:id\" element={<LeadDetail />} />\n        <Route path=\"*\" element={<NotFound />} />\n      </Routes>\n    </BrowserRouter>\n  );\n}\n\nfunction LeadDetail() {\n  const { id } = useParams();           // \"/leads/42\" → id = \"42\"\n  const navigate = useNavigate();\n  return <button onClick={() => navigate(\"/leads\")}>Back</button>;\n}"
          },
          {
            "kind": "how",
            "text": "**Protected routes** wrap pages in a component that checks login and redirects to `/login` if needed."
          }
        ],
        "exercise": "What should happen when a user navigates directly to a client-side route?",
        "answer": "The application must load and match the location, often with a host fallback for client-side routing."
      },
      {
        "title": "Server data with React Query",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**TanStack React Query** fetches, caches, and keeps server data fresh. `useQuery` for reading, `useMutation` for writing."
          },
          {
            "kind": "why",
            "text": "It handles loading/error states, caching, de-duplicating requests, refetching and retries, which is a lot of tricky code you don't write."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "import { useQuery, useMutation, useQueryClient } from \"@tanstack/react-query\";\n\nfunction useLeads(status: string) {\n  return useQuery({\n    queryKey: [\"leads\", status],                       // cache label: changes → refetch\n    queryFn: () => api.get(\"/leads\", { params: { status } }).then(r => r.data),\n    staleTime: 60_000,                                 // fresh for 1 minute\n  });\n}\n\nfunction useCreateLead() {\n  const qc = useQueryClient();\n  return useMutation({\n    mutationFn: (lead: NewLead) => api.post(\"/leads\", lead),\n    onSuccess: () => qc.invalidateQueries({ queryKey: [\"leads\"] }),  // refresh lists\n  });\n}\n\nfunction LeadsPage() {\n  const { data, isLoading, error } = useLeads(\"NEW\");\n  const create = useCreateLead();\n  if (isLoading) return <Spinner />;\n  if (error) return <p>Failed to load</p>;\n  return (\n    <>\n      <button disabled={create.isPending} onClick={() => create.mutate({ name: \"Asha\", phone: \"98…\" })}>Add</button>\n      <LeadList leads={data} />\n    </>\n  );\n}"
          },
          {
            "kind": "yours",
            "text": "This is the exact pattern in the CRM's `hooks/useBatches.ts`, and React Query is also used in the LMS and CMS."
          }
        ],
        "exercise": "Why include a filter value in a query key?",
        "answer": "It distinguishes cached results for different inputs."
      },
      {
        "title": "Forms with react-hook-form and zod",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**react-hook-form** manages form state with very few re-renders; **zod** defines the validation rules; a resolver connects them."
          },
          {
            "kind": "why",
            "text": "Real forms have many fields, errors per field, and async submit. This keeps them short."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "import { useForm } from \"react-hook-form\";\nimport { zodResolver } from \"@hookform/resolvers/zod\";\nimport { z } from \"zod\";\n\nconst schema = z.object({\n  name: z.string().min(2, \"At least 2 letters\"),\n  phone: z.string().regex(/^\\d{10}$/, \"10 digits\"),\n});\ntype FormValues = z.infer<typeof schema>;\n\nfunction LeadForm() {\n  const { register, handleSubmit, formState: { errors, isSubmitting } } =\n    useForm<FormValues>({ resolver: zodResolver(schema) });\n\n  const onSubmit = async (values: FormValues) => { await api.post(\"/leads\", values); };\n\n  return (\n    <form onSubmit={handleSubmit(onSubmit)}>\n      <input {...register(\"name\")} placeholder=\"Name\" />\n      {errors.name && <p>{errors.name.message}</p>}\n      <input {...register(\"phone\")} placeholder=\"Phone\" />\n      {errors.phone && <p>{errors.phone.message}</p>}\n      <button disabled={isSubmitting}>Save</button>\n    </form>\n  );\n}"
          }
        ],
        "exercise": "Where can a schema-based form validator improve a form’s feedback?",
        "answer": "Validate field values against the schema and associate understandable errors with the corresponding controls."
      },
      {
        "title": "Component libraries: shadcn/ui and Radix",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**Radix** provides unstyled, accessible building blocks (dialogs, dropdowns, tabs) with keyboard support built in. **shadcn/ui** is a collection of those, styled with Tailwind, copied into your project (`src/components/ui`) so you own the code."
          },
          {
            "kind": "why",
            "text": "Accessible dialogs and menus are very hard to build correctly; reuse ones that are."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "import { Button } from \"@/components/ui/button\";\nimport { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from \"@/components/ui/dialog\";\n\n<Dialog>\n  <DialogTrigger asChild><Button variant=\"outline\">New lead</Button></DialogTrigger>\n  <DialogContent>\n    <DialogHeader><DialogTitle>Create lead</DialogTitle></DialogHeader>\n    <LeadForm />\n  </DialogContent>\n</Dialog>"
          },
          {
            "kind": "yours",
            "text": "The CRM and LMS both have `components.json` (shadcn config) and many `@radix-ui/*` packages."
          }
        ],
        "exercise": "A styled dialog uses a component primitive. What interactions should you verify?",
        "answer": "Check focus entry, keyboard operation, Escape dismissal and focus restoration."
      },
      {
        "title": "How rendering works",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "When state changes, React calls the component function again (**render**), compares the new JSX with the old (**reconciliation**), and updates only the DOM nodes that changed (**commit**). A component re-renders when its state changes, its parent re-renders, or a context it uses changes."
          },
          {
            "kind": "why",
            "text": "Knowing what triggers renders is the key to fixing slow screens."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "function Parent() {\n  const [n, setN] = useState(0);\n  return (\n    <>\n      <button onClick={() => setN(n + 1)}>{n}</button>\n      <ExpensiveChart />     {/* re-renders every click, though it has no props! */}\n    </>\n  );\n}"
          },
          {
            "kind": "how",
            "text": "Fixes, in order of preference: move state down into the component that needs it; pass static parts as `children`; then use `memo` (next lesson)."
          },
          {
            "kind": "tip",
            "text": "React DevTools → Profiler → \"Highlight updates when components render\" shows exactly what re-renders."
          }
        ],
        "exercise": "What must a component’s render logic avoid doing directly?",
        "answer": "Avoid observable side effects during render. Compute UI from the current inputs."
      },
      {
        "title": "memo, useMemo and useCallback",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Tools to skip unnecessary work.\n- `memo(Component)`: skip re-rendering if props are the same.\n- `useMemo(() => value, deps)`: remember an expensive calculation.\n- `useCallback(fn, deps)`: remember a function, so `memo` children don't see a \"new\" prop every render."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "const LeadRow = memo(function LeadRow({ lead, onSelect }: RowProps) {\n  return <tr onClick={() => onSelect(lead.id)}><td>{lead.name}</td></tr>;\n});\n\nfunction LeadTable({ leads, filter }: Props) {\n  const visible = useMemo(\n    () => leads.filter(l => l.name.includes(filter)).sort(byScore),\n    [leads, filter]                     // recompute only when these change\n  );\n  const onSelect = useCallback((id: number) => setSelected(id), []);\n  return <table><tbody>{visible.map(l => <LeadRow key={l.id} lead={l} onSelect={onSelect} />)}</tbody></table>;\n}"
          },
          {
            "kind": "mistake",
            "text": "Wrapping everything in these \"just in case\". They have a cost too. Measure first; use them where the Profiler shows a real problem."
          }
        ],
        "exercise": "Why might a memoized child still rerender after a parent update?",
        "answer": "New object or function references can change props even when their contents look equivalent."
      },
      {
        "title": "Global state with zustand",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**zustand** is a tiny store: state plus actions in one hook, usable from any component, and components re-render only for the slice they select."
          },
          {
            "kind": "why",
            "text": "For client state shared across distant components (selected batch, cart, auth user, open sidebar). Server data still belongs in React Query."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "import { create } from \"zustand\";\nimport { persist } from \"zustand/middleware\";\n\ntype BatchState = {\n  selectedBatchId: string | null;\n  selectBatch: (id: string | null) => void;\n};\n\nexport const useBatchStore = create<BatchState>()(\n  persist(\n    (set) => ({\n      selectedBatchId: null,\n      selectBatch: (id) => set({ selectedBatchId: id }),\n    }),\n    { name: \"batch-store\" }          // saved in localStorage\n  )\n);\n\n// in any component: re-renders only when selectedBatchId changes\nconst selected = useBatchStore((s) => s.selectedBatchId);\nconst selectBatch = useBatchStore((s) => s.selectBatch);"
          },
          {
            "kind": "yours",
            "text": "The LMS has `store/batch.store.ts` (this exact pattern) and the CMS has `messageStore`, `authStore` and others."
          }
        ],
        "exercise": "How can a component subscribe to only part of a global store?",
        "answer": "Use a selector for the relevant slice and avoid subscribing to unrelated state."
      },
      {
        "title": "Code splitting with lazy and Suspense",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "`lazy()` loads a component's code only when it's first shown; `<Suspense>` shows a fallback while it downloads."
          },
          {
            "kind": "why",
            "text": "Users downloading the whole admin panel just to see the login page is slow. Split big pages."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "import { lazy, Suspense } from \"react\";\nconst ReportsPage = lazy(() => import(\"./pages/ReportsPage\"));\n\n<Route\n  path=\"/reports\"\n  element={\n    <Suspense fallback={<Spinner />}>\n      <ReportsPage />\n    </Suspense>\n  }\n/>"
          }
        ],
        "exercise": "What does a Suspense fallback display during lazy component loading?",
        "answer": "It supplies temporary UI while the requested component code is pending."
      },
      {
        "title": "Testing components",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**React Testing Library** renders a component and lets you interact with it the way a user would (find by label/text, click, type). **Vitest** or Jest runs the tests."
          },
          {
            "kind": "why",
            "text": "Catch broken screens before users do, and refactor without fear."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "import { render, screen } from \"@testing-library/react\";\nimport userEvent from \"@testing-library/user-event\";\nimport { NewLeadForm } from \"./NewLeadForm\";\n\ntest(\"submits a valid lead\", async () => {\n  const onCreate = vi.fn();\n  render(<NewLeadForm onCreate={onCreate} />);\n\n  await userEvent.type(screen.getByLabelText(\"Name\"), \"Asha\");\n  await userEvent.type(screen.getByLabelText(\"Phone\"), \"9876543210\");\n  await userEvent.click(screen.getByRole(\"button\", { name: \"Save\" }));\n\n  expect(onCreate).toHaveBeenCalledWith({ name: \"Asha\", phone: \"9876543210\" });\n});"
          },
          {
            "kind": "tip",
            "text": "Query by what the user sees (`getByRole`, `getByLabelText`), not by CSS classes. If a test is hard to write that way, the UI is probably hard to use too."
          }
        ],
        "exercise": "Which behavior would you assert in a component test for a save button?",
        "answer": "Trigger it through its accessible role and verify the visible saved state or expected callback."
      },
      {
        "title": "Next.js: App Router and server components",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**Next.js** is a React framework that adds file-based routing, server rendering and backend endpoints. In the App Router, components are **server components** by default: they run on the server, can read the database directly, and produce a React Server Component payload. On the initial visit Next.js also uses that payload and Client Components to prerender HTML. Add `\"use client\"` for components that need state or browser events."
          },
          {
            "kind": "why",
            "text": "Faster first load, better SEO, and less JavaScript sent to the browser."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "// app/leads/page.tsx  → URL /leads  (server component)\nimport { db } from \"@/lib/db\";\nimport { LeadFilter } from \"./LeadFilter\";\n\nexport default async function LeadsPage() {\n  const leads = await db.lead.findMany({ take: 50 });     // runs on the server\n  return (\n    <main>\n      <h1>Leads</h1>\n      <LeadFilter />\n      <ul>{leads.map(l => <li key={l.id}>{l.name}</li>)}</ul>\n    </main>\n  );\n}\n\n// app/leads/LeadFilter.tsx\n\"use client\";                                             // runs in the browser\nimport { useState } from \"react\";\nexport function LeadFilter() {\n  const [q, setQ] = useState(\"\");\n  return <input value={q} onChange={e => setQ(e.target.value)} />;\n}\n\n// app/api/leads/route.ts  → GET /api/leads\nexport async function GET() {\n  return Response.json(await db.lead.findMany());\n}"
          },
          {
            "kind": "how",
            "text": "Folder = URL segment, `page.tsx` = the page, `layout.tsx` = shared wrapper, `[id]` folder = URL parameter, `loading.tsx` / `error.tsx` = automatic states."
          },
          {
            "kind": "yours",
            "text": "The CRM, LMS and CMS frontends are React + Vite, not Next.js. Everything in this track applies to both."
          }
        ],
        "exercise": "Which part of a Next.js page needs a client boundary for local click state?",
        "answer": "Place the component using state and event handlers within a client component boundary."
      },
      {
        "title": "Accessibility in components",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Making custom components work for keyboard and screen-reader users: focus management, labels, announcing changes.\n- Dialogs: move focus inside on open, trap it, return it on close, close on Escape.\n- Icon-only buttons need `aria-label`.\n- Announce async results with an `aria-live` region (toasts).\n- Never remove focus outlines without a visible replacement."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "function Modal({ open, onClose, title, children }: ModalProps) {\n  const ref = useRef<HTMLDivElement>(null);\n  useEffect(() => { if (open) ref.current?.focus(); }, [open]);\n  if (!open) return null;\n  return (\n    <div role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"modal-title\" tabIndex={-1} ref={ref}\n         onKeyDown={(e) => e.key === \"Escape\" && onClose()}>\n      <h2 id=\"modal-title\">{title}</h2>\n      {children}\n      <button onClick={onClose} aria-label=\"Close\">✕</button>\n    </div>\n  );\n}"
          },
          {
            "kind": "tip",
            "text": "Use Radix/shadcn dialogs and menus; they do all of this for you."
          }
        ],
        "exercise": "How should an icon-only control communicate its purpose?",
        "answer": "Use a native control with an accessible name, plus keyboard operation and visible focus."
      },
      {
        "title": "useReducer",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "`useReducer` keeps related state in one place and moves the update rules into one function, the **reducer**. A component **dispatches** an action that says what happened, and the reducer returns the next state."
          },
          {
            "kind": "why",
            "text": "When one click must change several values together, separate `useState` setters are easy to get out of step. A reducer handles them in one place, and you can test it as a plain function without React."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "import { useReducer } from \"react\";\n\ntype Call = { id: number; name: string };\ntype State = { calls: Call[]; nextId: number };\ntype Action =\n  | { type: \"added\"; name: string }\n  | { type: \"done\"; id: number };\n\nfunction reducer(state: State, action: Action): State {\n  switch (action.type) {\n    case \"added\":\n      return {\n        calls: [...state.calls, { id: state.nextId, name: action.name }],\n        nextId: state.nextId + 1,        // both values change together\n      };\n    case \"done\":\n      return { ...state, calls: state.calls.filter(c => c.id !== action.id) };\n  }\n}\n\nexport default function CallQueue() {\n  const [state, dispatch] = useReducer(reducer, { calls: [], nextId: 1 });\n  return (\n    <section>\n      <button onClick={() => dispatch({ type: \"added\", name: \"Lead \" + state.nextId })}>Add a call</button>\n      <ul>\n        {state.calls.map(c => (\n          <li key={c.id}>\n            {c.name} <button onClick={() => dispatch({ type: \"done\", id: c.id })}>Done</button>\n          </li>\n        ))}\n      </ul>\n    </section>\n  );\n}"
          },
          {
            "kind": "how",
            "text": "- Name actions after what happened (`\"added\"`), not after the setter (`\"setCalls\"`).\n- Keep the reducer **pure**: no requests, timers or random values inside. React may call it more than once.\n- `dispatch` stays the same function between renders, so it is safe to pass to children or put in context.\n- For one independent value, `useState` is shorter and fine."
          },
          {
            "kind": "mistake",
            "text": "`state.calls.push(call); return state;` changes the old object and returns it. React sees the same object and keeps the page as it was. Return a new object."
          }
        ],
        "exercise": "Adding an item must also raise a counter. Why is one dispatched action safer than two setters in every handler?",
        "answer": "The reducer changes both values in one place, so no handler can update one and forget the other."
      },
      {
        "title": "Error boundaries and portals",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "An **error boundary** is a component that shows a fallback when something inside it fails while rendering. A **portal** draws a child somewhere else in the page, such as at the end of `<body>`, while it still belongs to its parent in React.\n- A boundary catches errors thrown while rendering. It does not catch errors in click handlers, timers or code after an `await`. Use `try/catch` there.\n- A boundary has to be a class. There is no hook for it."
          },
          {
            "kind": "why",
            "text": "Without a boundary, one broken chart removes the whole app from the screen. Without a portal, a dialog inside a card with `overflow: hidden` gets cut off."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "import { Component, useState } from \"react\";\nimport { createPortal } from \"react-dom\";\n\ntype BoundaryProps = { fallback: React.ReactNode; children?: React.ReactNode };\n\nclass ErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {\n  state = { failed: false };\n  static getDerivedStateFromError() {\n    return { failed: true };                      // show the fallback\n  }\n  componentDidCatch(error: Error) {\n    console.log(\"Report:\", error.message);        // tell your error tracker\n  }\n  render() {\n    return this.state.failed ? this.props.fallback : this.props.children;\n  }\n}\n\nfunction Chart({ broken }: { broken: boolean }) {\n  if (broken) throw new Error(\"Bad chart data\");\n  return <p>Calls this week: 12</p>;\n}\n\n// Drawn at the end of <body>, so no parent can cut it off.\nfunction Toast({ text }: { text: string }) {\n  return createPortal(<div role=\"status\">{text}</div>, document.body);\n}\n\nexport default function Dashboard() {\n  const [broken, setBroken] = useState(false);\n  return (\n    <main>\n      <h1>Leads</h1>\n      <ErrorBoundary fallback={<p role=\"alert\">The chart could not load.</p>}>\n        <Chart broken={broken} />\n      </ErrorBoundary>\n      <button onClick={() => setBroken(true)}>Break the chart</button>\n      {broken && <Toast text=\"We were told about the problem.\" />}\n    </main>\n  );\n}"
          },
          {
            "kind": "how",
            "text": "- A boundary has to be a class, because there is no hook for this. Many teams use the `react-error-boundary` package instead of writing one.\n- It does **not** catch errors in click handlers, in timers or after an `await`. Use `try/catch` there and put the error in state.\n- Put one boundary around each part that can fail alone, and one around the whole app.\n- Events from a portal still bubble to its React parent, even though its HTML is elsewhere. Context works too."
          },
          {
            "kind": "mistake",
            "text": "One boundary around the whole app only. Then a broken chart replaces every menu and form with the fallback."
          }
        ],
        "exercise": "A save button fails inside its click handler. Will the error boundary around it show the fallback?",
        "answer": "No. Boundaries catch errors while rendering. Catch this one with try/catch and store an error message in state."
      },
      {
        "title": "Concurrent rendering and transitions",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "React can prepare a slow update in the background and stop when something more urgent arrives. **Fiber** makes this possible: React keeps a small record, a fiber, for each component, so it can pause between two components and continue later. You choose what can wait with `useTransition` and `useDeferredValue`."
          },
          {
            "kind": "why",
            "text": "Filtering a long list on every letter can make the search box feel stuck. With a transition the letter appears at once and the list follows."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "import { memo, useDeferredValue, useState, useTransition } from \"react\";\n\nconst names = Array.from({ length: 300 }, (_, i) => \"Lead \" + (i + 1));\n\nconst Results = memo(function Results({ text }: { text: string }) {\n  const found = names.filter(name => name.includes(text));\n  return <p>{found.length} leads match \"{text}\"</p>;\n});\n\nexport default function Search() {\n  const [text, setText] = useState(\"\");\n  const laterText = useDeferredValue(text);          // may lag behind while you type\n\n  const [tab, setTab] = useState(\"list\");\n  const [isPending, startTransition] = useTransition();\n\n  return (\n    <main>\n      <input aria-label=\"Search\" value={text} onChange={e => setText(e.target.value)} />\n      <Results text={laterText} />\n      <button onClick={() => startTransition(() => setTab(\"report\"))}>Open report</button>\n      <p>{isPending ? \"Opening…\" : \"Tab: \" + tab}</p>\n    </main>\n  );\n}"
          },
          {
            "kind": "how",
            "text": "- You own the setter: wrap it in `startTransition`. You only receive the value: use `useDeferredValue`.\n- Work has two phases. React can pause or restart the **render** phase. The **commit** phase changes the page in one go and is never paused.\n- React may start a render and throw it away, so components must not change anything outside themselves while rendering.\n- The slow child needs `memo`. Otherwise it renders again with the urgent update anyway."
          },
          {
            "kind": "mistake",
            "text": "Putting the text of a controlled input in a transition. The input has to update immediately, so keep `setText` urgent and defer the list."
          },
          {
            "kind": "tip",
            "text": "A transition does not make code faster. React can only pause between components, so one component that loops for half a second still blocks the page."
          }
        ],
        "exercise": "A search box filters a slow list. Which update is urgent and which one can wait?",
        "answer": "The text in the box is urgent. The filtered list can follow with useDeferredValue or a transition."
      },
      {
        "title": "Server rendering and hydration",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "A server can send finished HTML, so visitors see the page before any JavaScript runs. **Hydration** is the next step in the browser: React goes through that HTML, keeps it, and connects state and click handlers. `createRoot` fills an empty box. `hydrateRoot` takes over HTML that is already there.\n\nThe HTML can be made at different times:\n- **Static:** once, when the site is built. Good for a page that is the same for everyone.\n- **Dynamic:** for every request. Good for a page that needs the signed-in user or fresh data."
          },
          {
            "kind": "why",
            "text": "Visitors and search engines get content sooner. It also explains two common puzzles: a button that is visible but does nothing yet, and the \"hydration mismatch\" error. A mismatch means the server and the browser rendered different HTML, for example because a component printed the current time."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "import { useRef, useState } from \"react\";\nimport { hydrateRoot } from \"react-dom/client\";\n\nfunction SaveButton() {\n  const [saved, setSaved] = useState(false);\n  return <button onClick={() => setSaved(true)}>{saved ? \"Saved\" : \"Save lead\"}</button>;\n}\n\n// What a server would send: the finished HTML, but nothing that reacts to clicks.\nconst serverHtml = \"<button>Save lead</button>\";\n\nexport default function Demo() {\n  const box = useRef<HTMLDivElement>(null);\n  const [ready, setReady] = useState(false);\n  function hydrate() {\n    hydrateRoot(box.current, <SaveButton />);   // keeps the button, adds the click\n    setReady(true);\n  }\n  return (\n    <main>\n      <div ref={box} dangerouslySetInnerHTML={{ __html: serverHtml }} />\n      <button disabled={ready} onClick={hydrate}>Load the JavaScript</button>\n    </main>\n  );\n}"
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "import { createRoot, hydrateRoot } from \"react-dom/client\";\nimport App from \"./App\";\n\nconst root = document.getElementById(\"root\");\n\n// Vite app: the page arrives empty, so React creates everything.\ncreateRoot(root).render(<App />);\n\n// Server-rendered app: the HTML is already there. Use this line instead.\nhydrateRoot(root, <App />);"
          },
          {
            "kind": "how",
            "text": "When is the HTML made?\n- **Static:** once, when you build the site. Fast and easy to cache. Good for a course page that is the same for everyone.\n- **Dynamic:** for every request. Good for a page that needs the signed-in user or fresh data.\n- **In the browser only:** the server sends an empty page. Fine for an internal tool behind a login.\n\nBy default, Next.js makes a route static unless it uses something from the request, such as cookies. With `<Suspense>` the server can send the page first and the slow parts later."
          },
          {
            "kind": "mistake",
            "text": "Using the time, `Math.random()` or `window` while rendering. The server and the browser then produce different HTML, which is a mismatch. Render the same thing first and change it in `useEffect`."
          }
        ],
        "exercise": "A server-rendered button is visible, but a click does nothing for the first second. What is the browser still waiting for?",
        "answer": "It is waiting for the JavaScript to load and for hydration to connect the click handler."
      },
      {
        "title": "Actions and forms in React 19",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "In React 19 a form can take a function: `<form action={save}>`. React calls it with the form's data and keeps track of it until it has finished. Such a function is called an **Action**.\n- `useActionState` gives you what the last run returned, and whether one is running.\n- `useFormStatus` tells a component inside the form that the form is being sent.\n- `useOptimistic` shows the expected result while the server is still working.\n- `use(promise)` waits for a promise while rendering. The nearest `<Suspense>` shows its fallback until then. `use(SomeContext)` reads a context."
          },
          {
            "kind": "why",
            "text": "You write less code by hand: no `preventDefault`, no separate loading and error state, and no clearing of the fields afterwards."
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "// React 19 code. This site runs React 18 with small stand-ins for these features.\nimport { startTransition, useActionState, useOptimistic, useState } from \"react\";\nimport { useFormStatus } from \"react-dom\";\n\nconst saveOnServer = (name: string) =>\n  new Promise<string>(done => setTimeout(() => done(name), 800));\n\nfunction AddButton() {\n  const { pending } = useFormStatus();              // looks at the form around it\n  return <button disabled={pending}>{pending ? \"Saving…\" : \"Add lead\"}</button>;\n}\n\nexport default function LeadBoard() {\n  const [leads, setLeads] = useState([\"Asha\"]);\n  const [shown, showEarly] = useOptimistic(\n    leads,\n    (now: string[], name: string) => [...now, name + \" (saving)\"]\n  );\n\n  const [error, addLead] = useActionState(async (_last: string, form: FormData) => {\n    const name = String(form.get(\"name\") ?? \"\").trim();\n    if (name.length < 2) return \"Enter at least 2 letters.\";\n    showEarly(name);                                // on screen right away\n    const saved = await saveOnServer(name);\n    startTransition(() => setLeads(now => [...now, saved]));\n    return \"\";\n  }, \"\");\n\n  return (\n    <form action={addLead}>\n      <input name=\"name\" aria-label=\"Name\" />\n      <AddButton />\n      {error && <p role=\"alert\">{error}</p>}\n      <ul>{shown.map(name => <li key={name}>{name}</li>)}</ul>\n    </form>\n  );\n}"
          },
          {
            "kind": "code",
            "lang": "tsx",
            "text": "import { Suspense, use } from \"react\";\n\ntype Lead = { name: string };\n\n// Start the request once, outside the component.\nconst request: Promise<Lead> = fetch(\"/api/leads/7\").then(r => r.json());\n\nfunction LeadName() {\n  const lead = use(request);                        // waits here; Suspense shows the fallback\n  return <h2>{lead.name}</h2>;\n}\n\nexport default function Page() {\n  return <Suspense fallback={<p>Loading…</p>}><LeadName /></Suspense>;\n}"
          },
          {
            "kind": "how",
            "text": "- Fields are found by their `name`, so every input needs one.\n- `useActionState` passes the last result first and the form data second.\n- If the server fails, `useOptimistic` goes back to the real value by itself.\n- After an `await`, wrap the next state change in `startTransition`, so it appears together with the end of the Action.\n- React clears the fields when the Action ends, also when it returned an error message. To keep the text, return it and pass it as `defaultValue`.\n- In Next.js an Action can also run on the server. Mark that function with `\"use server\"` and check its input there, because anyone can call it."
          },
          {
            "kind": "mistake",
            "text": "Calling `useFormStatus` in the component that renders the `<form>`. It only looks at a form **above** it, so `pending` stays `false`. Put the button in its own component."
          },
          {
            "kind": "tip",
            "text": "This site runs React 18 with small stand-ins for the React 19 features in this lesson. In your own project, install React 19."
          }
        ],
        "exercise": "A list should show a new comment at once and remove it if saving fails. Which React 19 hook fits?",
        "answer": "useOptimistic. It shows the expected list while the Action runs and returns to the real list afterwards."
      }
    ]
  },
  {
    "slug": "node",
    "title": "Node.js",
    "description": "JavaScript on the server: APIs, background jobs, real-time chat, scripts. The CRM and CMS backends run on Node.",
    "topics": [
      {
        "title": "What Node.js is",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Node.js runs JavaScript outside the browser, using Chrome's V8 engine. Instead of the DOM it gives you access to files, the network, processes and the operating system."
          },
          {
            "kind": "why",
            "text": "One language for frontend and backend. Node is excellent at handling many simultaneous network requests (APIs, chat), because it never sits idle waiting for I/O."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// hello.js   → run with: node hello.js\nconsole.log(\"Node version\", process.version);\nconsole.log(\"Arguments\", process.argv.slice(2));    // node hello.js a b → [\"a\", \"b\"]\nconsole.log(\"Env\", process.env.NODE_ENV);"
          },
          {
            "kind": "how",
            "text": "Node runs your code on **one main thread** with an event loop. Slow operations (disk, database, HTTP) happen in the background and call you back when done, so one process can serve thousands of users, as long as you never block the main thread with heavy CPU work."
          }
        ],
        "exercise": "Why can a server keep handling connections while one request waits on I/O?",
        "answer": "Nonblocking operations yield while the runtime waits for completion."
      },
      {
        "title": "npm and package.json",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "**npm** installs packages (libraries) from the npm registry. **package.json** lists your project's name, scripts and dependencies. **package-lock.json** pins exact versions so everyone installs the same thing."
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "npm init -y                     # create package.json\nnpm install express             # add a dependency\nnpm install -D vitest           # add a dev-only dependency\nnpm install                     # install everything listed (after cloning a repo)\nnpm run dev                     # run the \"dev\" script\nnpx tsx app.ts                  # run a package's command without installing globally\nnpm outdated                    # what has newer versions"
          },
          {
            "kind": "code",
            "lang": "json",
            "text": "{\n  \"name\": \"leads-api\",\n  \"type\": \"module\",\n  \"scripts\": {\n    \"dev\": \"tsx watch src/index.ts\",\n    \"test\": \"vitest\",\n    \"build\": \"tsc\"\n  },\n  \"dependencies\": { \"express\": \"^4.19.2\" },\n  \"devDependencies\": { \"vitest\": \"^1.6.0\" }\n}"
          },
          {
            "kind": "how",
            "text": "`^4.19.2` means \"4.19.2 or any newer 4.x\". The lock file records the exact one installed."
          },
          {
            "kind": "mistake",
            "text": "Committing `node_modules`. It's huge and rebuilt by `npm install`; it belongs in `.gitignore`. Do commit `package-lock.json`."
          }
        ],
        "exercise": "What belongs in package.json to make a repeated project task easy to run?",
        "answer": "A named script and the dependencies needed by that task."
      },
      {
        "title": "Modules in Node",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Two module systems exist. **CommonJS** (`require` / `module.exports`) is the old Node default. **ES modules** (`import` / `export`) are the modern standard; enable with `\"type\": \"module\"` in package.json or the `.mjs` extension."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// CommonJS\nconst fs = require(\"fs\");\nmodule.exports = { add };\n\n// ES modules\nimport fs from \"node:fs/promises\";\nimport { add } from \"./math.js\";     // note: .js extension required in ESM\nexport function add(a, b) { return a + b; }"
          },
          {
            "kind": "mistake",
            "text": "Mixing them in one file. \"require is not defined in ES module scope\" means the file is ESM; use `import`."
          }
        ],
        "exercise": "Why might an import work in one Node project but fail in another?",
        "answer": "Check the module format, package type, file extension and export conventions."
      },
      {
        "title": "Files and paths",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "The `fs` module reads and writes files; `path` builds file paths that work on Windows and Linux."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "import { readFile, writeFile, mkdir } from \"node:fs/promises\";\nimport path from \"node:path\";\n\nconst file = path.join(\"data\", \"leads.json\");          // data/leads.json or data\\leads.json\nawait mkdir(\"data\", { recursive: true });\nawait writeFile(file, JSON.stringify([{ name: \"Asha\" }], null, 2));\n\nconst leads = JSON.parse(await readFile(file, \"utf8\"));\nconsole.log(leads.length);"
          },
          {
            "kind": "mistake",
            "text": "Using sync versions (`readFileSync`) inside a server request handler. They block every other user while the disk reads."
          }
        ],
        "exercise": "How should a cross-platform program combine directory and file names?",
        "answer": "Use the path utilities rather than hardcoding a platform-specific separator."
      },
      {
        "title": "A raw HTTP server",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Node can serve HTTP with the built-in `http` module, no framework."
          },
          {
            "kind": "why",
            "text": "Seeing it once shows what Express does for you: parsing URLs, routing, sending JSON."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "import http from \"node:http\";\n\nconst server = http.createServer((req, res) => {\n  if (req.method === \"GET\" && req.url === \"/health\") {\n    res.writeHead(200, { \"Content-Type\": \"application/json\" });\n    return res.end(JSON.stringify({ ok: true }));\n  }\n  res.writeHead(404);\n  res.end(\"Not found\");\n});\n\nserver.listen(3000, () => console.log(\"http://localhost:3000\"));"
          }
        ],
        "exercise": "What does an HTTP server need to send besides a body?",
        "answer": "A response status and relevant headers, including the content type."
      },
      {
        "title": "Express: routes",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**Express** is the most common minimal web framework for Node. You define routes: a method, a path and a handler that receives `req` (the request) and `res` (the response)."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "import express from \"express\";\nconst app = express();\napp.use(express.json());                     // parse JSON bodies into req.body\n\nconst leads = [];\n\napp.get(\"/leads\", (req, res) => {\n  const { status } = req.query;              // /leads?status=NEW\n  res.json(status ? leads.filter(l => l.status === status) : leads);\n});\n\napp.get(\"/leads/:id\", (req, res) => {\n  const lead = leads.find(l => l.id === Number(req.params.id));\n  if (!lead) return res.status(404).json({ message: \"Lead not found\" });\n  res.json(lead);\n});\n\napp.post(\"/leads\", (req, res) => {\n  const lead = { id: leads.length + 1, status: \"NEW\", ...req.body };\n  leads.push(lead);\n  res.status(201).json(lead);\n});\n\napp.listen(3000);"
          },
          {
            "kind": "how",
            "text": "`req.params` = URL parts (`:id`), `req.query` = `?key=value`, `req.body` = JSON sent by the client, `req.headers` = headers."
          },
          {
            "kind": "yours",
            "text": "The CMS backend is Express: its routes are in `src/routes/index.ts`."
          }
        ],
        "exercise": "Where would you read the identifier from a route such as /leads/:id?",
        "answer": "Read the matched path parameter and validate it before using it."
      },
      {
        "title": "Express: middleware",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**Middleware** is a function `(req, res, next)` that runs before your route. It can read or change the request, end the response, or call `next()` to pass control on. They run in the order you `use` them."
          },
          {
            "kind": "why",
            "text": "Logging, authentication, rate limiting, parsing and error handling are all middleware, written once and applied to many routes."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "function logger(req, res, next) {\n  const start = Date.now();\n  res.on(\"finish\", () => console.log(req.method, req.url, res.statusCode, Date.now() - start + \"ms\"));\n  next();\n}\n\nfunction requireRole(role) {                  // a middleware factory\n  return (req, res, next) => {\n    if (req.user?.role !== role) return res.status(403).json({ message: \"Forbidden\" });\n    next();\n  };\n}\n\napp.use(logger);                              // every route\napp.use(\"/admin\", authenticate, requireRole(\"admin\"));   // only /admin routes\napp.delete(\"/leads/:id\", authenticate, requireRole(\"admin\"), deleteLead);"
          },
          {
            "kind": "mistake",
            "text": "Forgetting to call `next()` (or send a response). The request hangs until the client times out."
          },
          {
            "kind": "yours",
            "text": "The CMS does `router.use(authenticate)` and `requireRole(\"admin\")` exactly like this."
          }
        ],
        "exercise": "A middleware function neither sends a response nor calls next. What happens?",
        "answer": "The request can remain unfinished because control never reaches the next handler."
      },
      {
        "title": "REST API design",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**REST** is an architectural style. Its constraints include client and server separation, stateless requests, cacheability, a uniform interface, layers and optional code on demand. HTTP APIs can represent **resources** with URLs and manipulate them through standard methods."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "GET    /leads                 list (with ?page=2&limit=20&status=NEW&sort=-createdAt)\nGET    /leads/42              one lead\nPOST   /leads                 create            → 201 + the new lead\nPATCH  /leads/42              update some fields → 200 + updated lead\nDELETE /leads/42              delete            → 204 no body\nGET    /leads/42/calls        a lead's calls (nested resource)\nPOST   /leads/42/assign       an action that isn't plain CRUD"
          },
          {
            "kind": "why",
            "text": "Predictable APIs are easy to use, document and cache.\n- Use nouns, not verbs: `/leads`, not `/getLeads`.\n- Paginate potentially large lists. A next cursor can avoid an expensive total count.\n- Return consistent error bodies: `{ \"message\": \"...\", \"errors\": {...} }`.\n- Version when you must break clients: `/v2/leads`."
          }
        ],
        "exercise": "Choose different responses for a successful creation and a missing record.",
        "answer": "201 describes creation; 404 describes a missing resource."
      },
      {
        "title": "Validating input",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Never trust `req.body`, `req.query` or `req.params`. Check their shape and reject bad input with a `400` before using it."
          },
          {
            "kind": "why",
            "text": "Prevents crashes, corrupt data and security holes."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "import { z } from \"zod\";\n\nconst CreateLead = z.object({\n  name: z.string().trim().min(2),\n  phone: z.string().regex(/^\\d{10}$/),\n  source: z.enum([\"website\", \"ads\", \"referral\"]).default(\"website\"),\n});\n\napp.post(\"/leads\", (req, res, next) => {\n  const parsed = CreateLead.safeParse(req.body);\n  if (!parsed.success) return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });\n  // parsed.data is clean and typed\n  next();\n});"
          },
          {
            "kind": "yours",
            "text": "CMS uses zod (`validators/index.ts`); CRM (NestJS) uses DTO classes with `class-validator` decorators. Same job."
          }
        ],
        "exercise": "Where should the API reject a malformed request body?",
        "answer": "Validate at the request boundary before calling business or database logic."
      },
      {
        "title": "Connecting a database with Prisma",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "An **ORM** maps database tables to code objects. **Prisma** defines models in `schema.prisma`, creates migrations from them, and generates a fully typed client."
          },
          {
            "kind": "code",
            "lang": "prisma",
            "text": "// prisma/schema.prisma\nmodel Lead {\n  id        Int      @id @default(autoincrement())\n  name      String\n  phone     String   @unique\n  status    String   @default(\"NEW\")\n  calls     Call[]\n  createdAt DateTime @default(now())\n}\nmodel Call {\n  id     Int  @id @default(autoincrement())\n  lead   Lead @relation(fields: [leadId], references: [id])\n  leadId Int\n}"
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "import { PrismaClient } from \"@prisma/client\";\nconst prisma = new PrismaClient();\n\nconst lead = await prisma.lead.create({ data: { name: \"Asha\", phone: \"9876543210\" } });\nconst newLeads = await prisma.lead.findMany({\n  where: { status: \"NEW\" },\n  orderBy: { createdAt: \"desc\" },\n  take: 20, skip: 0,\n  include: { calls: true },               // like a JOIN\n});\nawait prisma.lead.update({ where: { id: lead.id }, data: { status: \"CALLED\" } });"
          },
          {
            "kind": "how",
            "text": "`npx prisma migrate dev --name add_lead` creates and applies a migration locally."
          },
          {
            "kind": "yours",
            "text": "The CMS uses Prisma. The CRM uses **TypeORM**, which does the same job with decorated entity classes instead of a schema file."
          }
        ],
        "exercise": "What should a database-backed handler return if a lookup finds no record?",
        "answer": "Handle the empty result explicitly and produce the API’s documented missing-resource response."
      },
      {
        "title": "Authentication: passwords and JWT",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Store passwords only as **hashes** (bcrypt). On login, compare the hash, then give the client a signed **JWT** (JSON Web Token) proving who they are. The client sends it back in the `Authorization` header (or a cookie) on every request."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "import bcrypt from \"bcrypt\";\nimport jwt from \"jsonwebtoken\";\n\n// sign up\nconst hash = await bcrypt.hash(password, 12);           // never store the plain password\nawait prisma.user.create({ data: { email, password: hash } });\n\n// log in\nconst user = await prisma.user.findUnique({ where: { email } });\nif (!user || !(await bcrypt.compare(password, user.password))) {\n  return res.status(401).json({ message: \"Wrong email or password\" });   // don't say which\n}\nconst token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: \"15m\" });\nres.json({ token });\n\n// middleware for protected routes\nfunction authenticate(req, res, next) {\n  const token = req.headers.authorization?.replace(\"Bearer \", \"\");\n  try {\n    req.user = jwt.verify(token, process.env.JWT_SECRET);\n    next();\n  } catch {\n    res.status(401).json({ message: \"Please log in\" });\n  }\n}"
          },
          {
            "kind": "how",
            "text": "A JWT is three base64 parts: header, payload (`{ sub, role, exp }`) and a signature. Anyone can **read** the payload; only the server with the secret can **create** a valid one. So never put secrets in it."
          },
          {
            "kind": "yours",
            "text": "The CRM frontend sends `Authorization: Bearer <token>` from an axios interceptor and refreshes the token on 401."
          }
        ],
        "exercise": "After verifying a password, what should you check before trusting a later bearer token?",
        "answer": "Verify its signature, expiry and applicable issuer, audience and authorization context."
      },
      {
        "title": "Error-handling middleware",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Express treats a middleware with **four** arguments `(err, req, res, next)` as the error handler. Pass errors to it with `next(err)`."
          },
          {
            "kind": "why",
            "text": "One place decides how errors become responses and get logged, instead of try/catch formatting in every route."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "class AppError extends Error {\n  constructor(status, message) { super(message); this.status = status; }\n}\n\napp.get(\"/leads/:id\", async (req, res, next) => {\n  try {\n    const lead = await prisma.lead.findUnique({ where: { id: Number(req.params.id) } });\n    if (!lead) throw new AppError(404, \"Lead not found\");\n    res.json(lead);\n  } catch (err) {\n    next(err);                        // hand it to the error handler\n  }\n});\n\n// registered LAST\napp.use((err, req, res, next) => {\n  const status = err.status ?? 500;\n  if (status >= 500) console.error(err);           // log real bugs\n  res.status(status).json({ message: status >= 500 ? \"Something went wrong\" : err.message });\n});"
          },
          {
            "kind": "mistake",
            "text": "Sending the raw error message or stack trace to the client on 500s. It can leak internals."
          },
          {
            "kind": "yours",
            "text": "The CMS controllers end with `catch (err) { next(err); }` and `middlewares/errorHandler.ts` formats the reply."
          }
        ],
        "exercise": "How can a centralized error handler avoid disclosing internals?",
        "answer": "Log diagnostic detail internally and send a bounded, appropriate error response to the caller."
      },
      {
        "title": "Configuration and environments",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Read settings from environment variables, validate them at startup, and fail fast if one is missing."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "import \"dotenv/config\";\nimport { z } from \"zod\";\n\nconst Env = z.object({\n  NODE_ENV: z.enum([\"development\", \"production\", \"test\"]).default(\"development\"),\n  PORT: z.coerce.number().default(3000),\n  DATABASE_URL: z.string().url(),\n  JWT_SECRET: z.string().min(32),\n});\nexport const env = Env.parse(process.env);   // crashes at boot with a clear message if wrong"
          },
          {
            "kind": "mistake",
            "text": "Default values for secrets (`process.env.JWT_SECRET || \"secret\"`). In production a missing variable silently becomes a guessable secret."
          }
        ],
        "exercise": "What should startup do when a required configuration value is absent?",
        "answer": "Fail early with a clear configuration error rather than continuing with a broken service."
      },
      {
        "title": "Testing an API",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**Unit tests** check one function alone. **Integration tests** call real routes (often with a test database) using **supertest**."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "import request from \"supertest\";\nimport { describe, it, expect } from \"vitest\";\nimport { app } from \"../src/app.js\";\n\ndescribe(\"POST /leads\", () => {\n  it(\"creates a lead\", async () => {\n    const res = await request(app).post(\"/leads\").send({ name: \"Asha\", phone: \"9876543210\" });\n    expect(res.status).toBe(201);\n    expect(res.body).toMatchObject({ name: \"Asha\", status: \"NEW\" });\n  });\n\n  it(\"rejects a bad phone\", async () => {\n    const res = await request(app).post(\"/leads\").send({ name: \"Asha\", phone: \"12\" });\n    expect(res.status).toBe(400);\n  });\n});"
          },
          {
            "kind": "mistake",
            "text": "Running integration tests against a shared or production database. Tests create and delete data."
          }
        ],
        "exercise": "Name one success case and one failure case for an API endpoint test.",
        "answer": "Exercise a valid request and a defined failure such as validation rejection or missing authorization."
      },
      {
        "title": "The event loop and blocking",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Node uses libuv to coordinate phases including poll (I/O), check (`setImmediate`), close callbacks and timers. It processes next-tick and promise queues at callback boundaries. Many asynchronous filesystem operations and `dns.lookup` use the worker pool. `dns.resolve` uses asynchronous network queries. Socket I/O generally uses OS readiness or completion notifications."
          },
          {
            "kind": "why",
            "text": "One CPU-heavy request (a big loop, parsing a huge JSON, synchronous crypto) blocks **every** user, because the main thread is busy."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// blocks everyone for seconds\napp.get(\"/report\", (req, res) => {\n  const result = heavyCalculation(millionRows);   // CPU-bound, synchronous\n  res.json(result);\n});\n\n// better: move CPU work off the main thread (next lesson), stream it,\n// or do it in the database with SQL aggregates"
          },
          {
            "kind": "tip",
            "text": "Measure event loop delay with `perf_hooks.monitorEventLoopDelay()`; spikes mean something is blocking."
          }
        ],
        "exercise": "What happens to unrelated requests during a long CPU-bound callback?",
        "answer": "They can be delayed because the event loop cannot dispatch their callbacks."
      },
      {
        "title": "Streams",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "A **stream** processes data in chunks as it flows, instead of loading it all into memory. Readable → (transform) → writable, connected with `pipeline`."
          },
          {
            "kind": "why",
            "text": "Export a 2 GB CSV or upload a big file without running out of memory."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "import { createReadStream, createWriteStream } from \"node:fs\";\nimport { pipeline } from \"node:stream/promises\";\nimport { createGzip } from \"node:zlib\";\n\nawait pipeline(\n  createReadStream(\"leads.csv\"),\n  createGzip(),\n  createWriteStream(\"leads.csv.gz\")\n);\n\n// stream rows to an HTTP client\napp.get(\"/export\", async (req, res) => {\n  res.setHeader(\"Content-Type\", \"text/csv\");\n  res.write(\"name,phone\\n\");\n  for await (const lead of streamLeadsFromDb()) {\n    if (!res.write(`${lead.name},${lead.phone}\\n`)) await once(res, \"drain\");   // respect backpressure\n  }\n  res.end();\n});"
          }
        ],
        "exercise": "Why respect a writable stream’s backpressure signal?",
        "answer": "It prevents a fast producer from buffering unbounded data behind a slower consumer."
      },
      {
        "title": "Worker threads and clustering",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**Worker threads** run JavaScript in parallel threads, for CPU-heavy work. **Cluster** (or pm2 cluster mode) runs several copies of your server, one per CPU core, sharing the same port."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// main.js\nimport { Worker } from \"node:worker_threads\";\nfunction runReport(data) {\n  return new Promise((resolve, reject) => {\n    const w = new Worker(new URL(\"./report-worker.js\", import.meta.url), { workerData: data });\n    w.once(\"message\", resolve);\n    w.once(\"error\", reject);\n  });\n}\n\n// report-worker.js\nimport { parentPort, workerData } from \"node:worker_threads\";\nparentPort.postMessage(heavyCalculation(workerData));"
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "pm2 start dist/main.js -i max     # one process per CPU core"
          },
          {
            "kind": "how",
            "text": "Separate processes don't share memory: in-memory caches and sessions must move to Redis when you scale out."
          }
        ],
        "exercise": "Choose worker threads or nonblocking file reads for a CPU-heavy transformation.",
        "answer": "Worker threads can offload CPU work; asynchronous reads alone do not parallelize that computation."
      },
      {
        "title": "NestJS architecture",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**NestJS** is a structured framework on top of Express. Code is organised into **modules**; each has **controllers** (routes), **providers/services** (logic) and imports other modules. Nest creates objects and passes them where needed (**dependency injection**)."
          },
          {
            "kind": "why",
            "text": "Big teams get a consistent structure; guards, pipes and interceptors give clean places for auth, validation and logging."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "@Module({\n  imports: [TypeOrmModule.forFeature([Lead])],\n  controllers: [LeadsController],\n  providers: [LeadsService],\n  exports: [LeadsService],\n})\nexport class LeadsModule {}\n\n@Injectable()\nexport class LeadsService {\n  constructor(@InjectRepository(Lead) private repo: Repository<Lead>) {}\n  findAll(status?: string) { return this.repo.find({ where: status ? { status } : {} }); }\n}\n\n@Controller(\"leads\")\n@UseGuards(JwtAuthGuard)\nexport class LeadsController {\n  constructor(private readonly leads: LeadsService) {}\n  @Get() findAll(@Query(\"status\") status?: string) { return this.leads.findAll(status); }\n  @Post() create(@Body() dto: CreateLeadDto) { return this.leads.create(dto); }\n}"
          },
          {
            "kind": "how",
            "text": "Request path in Nest: **middleware → guards** (allowed?) **→ interceptors** (before) **→ pipes** (validate/transform) **→ controller → service → interceptors** (after) **→ exception filters** (on error)."
          },
          {
            "kind": "yours",
            "text": "The CRM backend is NestJS: about 130 modules in `src/`, each with this exact shape."
          }
        ],
        "exercise": "Separate route handling from business rules in a NestJS feature.",
        "answer": "Use a controller for the HTTP boundary and inject a service for the domain work."
      },
      {
        "title": "Background jobs, cron and queues",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Work that shouldn't happen during a user's request: sending emails, syncing data, nightly reports. **Cron** runs code on a schedule. A **job queue** (BullMQ on Redis) stores jobs so workers process them with retries."
          },
          {
            "kind": "why",
            "text": "The user gets a fast response; slow or flaky work happens reliably in the background."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "// NestJS cron\n@Injectable()\nexport class RemindersService {\n  @Cron(\"0 9 * * *\", { timeZone: \"Asia/Kolkata\" })   // every day at 09:00\n  async sendDailyReminders() { /* ... */ }\n}\n\n// BullMQ queue\nimport { Queue, Worker } from \"bullmq\";\nconst emails = new Queue(\"emails\", { connection });\nawait emails.add(\"welcome\", { to: \"a@x.com\" }, { attempts: 5, backoff: { type: \"exponential\", delay: 1000 } });\n\nnew Worker(\"emails\", async (job) => { await sendEmail(job.data.to); }, { connection });"
          },
          {
            "kind": "how",
            "text": "Cron syntax `m h dom mon dow`: `*/5 * * * *` = every 5 minutes, `0 9 * * 1` = Mondays 9 am."
          },
          {
            "kind": "mistake",
            "text": "Cron jobs that crash the whole process on one error. Wrap each run in try/catch and log."
          },
          {
            "kind": "yours",
            "text": "The CRM uses `@nestjs/schedule` cron jobs (lead reminders, payment status checks)."
          }
        ],
        "exercise": "If a queue retries a job, what property helps prevent duplicate side effects?",
        "answer": "Make processing idempotent, often with a stable job or operation key."
      },
      {
        "title": "Real-time with Socket.IO",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**Socket.IO** keeps a two-way connection between browser and server (often HTTP long polling upgraded to WebSocket, with automatic reconnection for unexpected transport loss). Both sides `emit` named events and listen with `on`. **Rooms** group sockets so you can broadcast to just one channel."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// server\nimport { Server } from \"socket.io\";\nconst io = new Server(httpServer, { cors: { origin: \"https://app.example.com\" } });\n\nio.use(authenticateSocket);                         // check the token on connect\nio.on(\"connection\", (socket) => {\n  socket.on(\"join_channel\", (channelId) => socket.join(`channel:${channelId}`));\n  socket.on(\"send_message\", async (msg) => {\n    const saved = await saveMessage(socket.data.user.id, msg);\n    io.to(`channel:${msg.channelId}`).emit(\"receive_message\", saved);   // everyone in the room\n  });\n});\n\n// browser\nimport { io } from \"socket.io-client\";\nconst socket = io(\"https://chat.example.com\", { auth: { token } });\nsocket.emit(\"join_channel\", \"abc\");\nsocket.on(\"receive_message\", (m) => addToChat(m));"
          },
          {
            "kind": "how",
            "text": "With several server processes, a **Redis adapter** relays events between them so a message sent on server A reaches users connected to server B."
          },
          {
            "kind": "yours",
            "text": "This is the CMS: `sockets/index.ts`, the Redis adapter in `index.ts`, and `receive_message` handled in the frontend's `useSocket.ts`."
          }
        ],
        "exercise": "How can an application deliver a message only to members of one conversation?",
        "answer": "Authorize membership and target the appropriate room on the server."
      },
      {
        "title": "Security and rate limiting",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Protecting an API from abuse and common attacks.\n- **Rate limiting:** cap requests per IP/user per minute (stops brute-force login and scraping).\n- **Helmet:** sets safe HTTP headers.\n- **CORS:** allow only your own frontends.\n- **Parameterised queries / ORM:** never build SQL with string concatenation.\n- **Validate everything**, limit body size, check file uploads' type and size.\n- **Least privilege:** check permission on every route, not just \"is logged in\"."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "import rateLimit from \"express-rate-limit\";\nimport helmet from \"helmet\";\nimport cors from \"cors\";\n\napp.use(helmet());\napp.use(cors({ origin: [\"https://crm.example.com\"], credentials: true }));\napp.use(express.json({ limit: \"1mb\" }));\napp.use(\"/auth/login\", rateLimit({ windowMs: 15 * 60_000, max: 10 }));   // 10 tries / 15 min"
          },
          {
            "kind": "yours",
            "text": "The CRM uses `@nestjs/throttler`; the CMS has `rateLimiter` and `authRateLimiter` middleware."
          }
        ],
        "exercise": "Where should a rate limit be enforced when multiple instances serve the same API?",
        "answer": "Use coordinated state or a shared gateway when the quota must apply across instances."
      },
      {
        "title": "Profiling performance",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Finding where time and memory actually go instead of guessing."
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "node --inspect dist/main.js        # then open chrome://inspect → Performance / Memory tabs\nnode --prof app.js                 # V8 CPU profile\nnpx autocannon -c 50 -d 20 http://localhost:3000/leads   # load test: 50 users for 20s"
          },
          {
            "kind": "how",
            "text": "Typical findings: N+1 database queries (one query per row in a loop), missing indexes, huge JSON responses, synchronous work on the main thread, logging too much."
          },
          {
            "kind": "tip",
            "text": "Log how long each request takes (the CRM has a `TimingInterceptor` for this) so slow endpoints show up on their own."
          }
        ],
        "exercise": "Latency rose after a release. What evidence helps distinguish CPU time from waiting?",
        "answer": "Compare CPU profiles and event-loop measurements with database, network and other I/O timings."
      }
    ]
  },
  {
    "slug": "python",
    "title": "Python",
    "description": "Scripts, automation, data work, AI and backends. You already know the basics, so the Beginner part is a fast refresh.",
    "topics": [
      {
        "title": "Syntax refresh",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Python uses **indentation** (4 spaces) instead of braces to group code. No semicolons, no `let`/`const`."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "name = \"Asha\"            # variables: just assign\nscore = 72\nis_hot = score >= 80     # True / False (capital letters)\n\nif score >= 80:\n    label = \"hot\"\nelif score >= 50:\n    label = \"warm\"\nelse:\n    label = \"cold\"\n\nfor i in range(3):       # 0, 1, 2\n    print(i)\n\ncount = 0\nwhile count < 3:\n    count += 1\n\ndef full_name(first, last=\"Unknown\"):\n    return f\"{first} {last}\"\n\nprint(full_name(\"Asha\", \"K\"))"
          },
          {
            "kind": "how",
            "text": "Comparing with JavaScript: `and`/`or`/`not` instead of `&&`/`||`/`!`; `None` instead of `null`; `==` already compares values (no `===`); `elif` not `else if`."
          },
          {
            "kind": "mistake",
            "text": "Mixing tabs and spaces. Configure your editor to insert 4 spaces."
          }
        ],
        "exercise": "What determines the body of a Python if statement?",
        "answer": "Indentation defines the block after the colon."
      },
      {
        "title": "Lists, dicts, tuples and sets",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "The four built-in collections.\n- **list** `[1, 2]`: ordered, changeable (like a JS array)\n- **dict** `{\"a\": 1}`: key → value (like a JS object / Map)\n- **tuple** `(1, 2)`: ordered, **can't** change (fixed records, dict keys)\n- **set** `{1, 2}`: unique values, fast membership test"
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "leads = [\"Asha\", \"Ravi\"]\nleads.append(\"Meera\")\nleads[0]            # \"Asha\"\nleads[-1]           # \"Meera\" (negative = from the end)\nleads[0:2]          # [\"Asha\", \"Ravi\"]  slicing\nlen(leads)          # 3\n\"Ravi\" in leads     # True\n\nlead = {\"name\": \"Asha\", \"score\": 80}\nlead[\"city\"] = \"Pune\"\nlead.get(\"email\")            # None, no error if missing\nlead.get(\"email\", \"n/a\")     # default\nfor key, value in lead.items():\n    print(key, value)\n\npoint = (10, 20)\nx, y = point                 # unpacking\n\nemails = {\"a@x.com\", \"b@x.com\"}\nemails.add(\"a@x.com\")        # still 2 items"
          },
          {
            "kind": "mistake",
            "text": "`lead[\"email\"]` on a missing key raises `KeyError`. Use `.get()` when the key may not exist."
          }
        ],
        "exercise": "Choose a collection for unique tags and another for lookup by ID.",
        "answer": "Use a set for unique tags and a dictionary for keyed lookup."
      },
      {
        "title": "Strings and f-strings",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Text. f-strings put values inside `{ }`; format specs after `:` control decimals, padding and commas."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "name, fee = \"Asha\", 49999.5\nf\"{name} owes ₹{fee:,.2f}\"        # 'Asha owes ₹49,999.50'\nf\"{'Name':<10}|\"                  # left-align in 10 chars\n\ns = \"  Asha@Example.COM \"\ns.strip().lower()                 # 'asha@example.com'\n\"a,b,c\".split(\",\")                # ['a', 'b', 'c']\n\", \".join([\"a\", \"b\"])             # 'a, b'\n\"98765 43210\".replace(\" \", \"\")    # '9876543210'\n\"Full Stack\".startswith(\"Full\")   # True\n\"abc\"[::-1]                       # 'cba'  reversed"
          }
        ],
        "exercise": "How can a price appear with two fractional digits inside a message?",
        "answer": "Use an f-string with a numeric format specification such as .2f."
      },
      {
        "title": "Files and with",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "`open()` reads and writes files. The `with` block closes the file automatically, even if an error happens."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "from pathlib import Path\nimport csv, json\n\n# text\nPath(\"notes.txt\").write_text(\"hello\\n\", encoding=\"utf-8\")\ntext = Path(\"notes.txt\").read_text(encoding=\"utf-8\")\n\n# CSV\nwith open(\"leads.csv\", newline=\"\", encoding=\"utf-8\") as f:\n    for row in csv.DictReader(f):          # each row is a dict by header\n        print(row[\"name\"], row[\"phone\"])\n\nwith open(\"clean.csv\", \"w\", newline=\"\", encoding=\"utf-8\") as f:\n    writer = csv.DictWriter(f, fieldnames=[\"name\", \"phone\"])\n    writer.writeheader()\n    writer.writerow({\"name\": \"Asha\", \"phone\": \"9876543210\"})\n\n# JSON\ndata = json.loads(Path(\"leads.json\").read_text())\nPath(\"out.json\").write_text(json.dumps(data, indent=2))"
          },
          {
            "kind": "mistake",
            "text": "Forgetting `encoding=\"utf-8\"` on Windows; names with non-English characters come out garbled."
          }
        ],
        "exercise": "Why open a file with a with block?",
        "answer": "The context manager closes it on exit, including when an error occurs."
      },
      {
        "title": "Virtual environments and pip",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "A **virtual environment** is a private folder of packages for one project, so projects don't fight over versions. **pip** installs packages."
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "python -m venv .venv                 # create\n.venv\\Scripts\\activate               # Windows   (source .venv/bin/activate on Mac/Linux)\npip install requests pandas          # install\npip freeze > requirements.txt        # record versions\npip install -r requirements.txt      # recreate on another machine\ndeactivate"
          },
          {
            "kind": "mistake",
            "text": "Installing everything globally. Sooner or later two projects need different versions and one breaks."
          }
        ],
        "exercise": "What problem does a virtual environment solve?",
        "answer": "It isolates a project’s Python packages from other projects and the system environment."
      },
      {
        "title": "Comprehensions",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "A one-line way to build a list, dict or set from another collection, with optional filtering."
          },
          {
            "kind": "why",
            "text": "Shorter and usually faster than a loop with `append`; the Python equivalent of JS `map` + `filter`."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "leads = [{\"name\": \"Asha\", \"score\": 80}, {\"name\": \"Ravi\", \"score\": 40}]\n\nnames = [l[\"name\"] for l in leads]                          # map\nhot = [l for l in leads if l[\"score\"] >= 80]                # filter\nby_name = {l[\"name\"]: l[\"score\"] for l in leads}            # dict comprehension\ncities = {l.get(\"city\", \"?\") for l in leads}                # set comprehension\ntotal = sum(l[\"score\"] for l in leads)                      # generator expression"
          },
          {
            "kind": "mistake",
            "text": "Nesting three comprehensions in one line. If it doesn't read easily, use a normal loop."
          }
        ],
        "exercise": "Build a list containing only positive scores doubled.",
        "answer": "Use a comprehension such as [n * 2 for n in scores if n > 0]."
      },
      {
        "title": "Function arguments",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Python functions accept positional args, keyword args, defaults, `*args` (extra positional, as a tuple) and `**kwargs` (extra keyword, as a dict)."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "def create_lead(name, phone, *, source=\"website\", **extra):\n    # the * means: everything after must be passed by keyword\n    return {\"name\": name, \"phone\": phone, \"source\": source, **extra}\n\ncreate_lead(\"Asha\", \"98…\", source=\"ads\", city=\"Pune\")\n# {'name': 'Asha', 'phone': '98…', 'source': 'ads', 'city': 'Pune'}\n\ndef total(*nums):\n    return sum(nums)\ntotal(1, 2, 3)        # 6\n\nargs = (\"Asha\", \"98…\")\nopts = {\"source\": \"referral\"}\ncreate_lead(*args, **opts)     # unpack into a call"
          },
          {
            "kind": "mistake",
            "text": "Mutable default arguments: `def f(items=[])`. The same list is shared by every call. Use `items=None` then `items = items or []`."
          }
        ],
        "exercise": "Why use None instead of an empty list as a default argument for a new collection?",
        "answer": "A mutable default can be shared between calls. Allocate a new list inside the function."
      },
      {
        "title": "Classes and OOP",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Classes bundle data and behaviour. `__init__` sets up a new object; `self` is the object itself. **Dunder** methods (`__repr__`, `__eq__`) customise built-in behaviour. **dataclasses** remove boilerplate."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "from dataclasses import dataclass, field\n\nclass Lead:\n    def __init__(self, name, phone):\n        self.name = name\n        self.phone = phone\n        self.status = \"NEW\"\n\n    def call(self):\n        self.status = \"CALLED\"\n\n    def __repr__(self):\n        return f\"Lead({self.name!r}, {self.status})\"\n\nclass HotLead(Lead):                 # inheritance\n    def __init__(self, name, phone, score):\n        super().__init__(name, phone)\n        self.score = score\n\n@dataclass\nclass Batch:                         # __init__, __repr__, __eq__ generated for you\n    name: str\n    seats: int = 30\n    tags: list[str] = field(default_factory=list)\n\nb = Batch(\"FS March\")\nprint(b)                             # Batch(name='FS March', seats=30, tags=[])"
          }
        ],
        "exercise": "Where does instance-specific state usually belong in a Python class?",
        "answer": "Assign it on self, commonly during initialization."
      },
      {
        "title": "Exceptions",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Errors are raised with `raise` and handled with `try / except / else / finally`. Make your own by subclassing `Exception`."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "class ValidationError(Exception):\n    def __init__(self, field, message):\n        super().__init__(message)\n        self.field = field\n\ndef parse_phone(raw: str) -> str:\n    digits = \"\".join(ch for ch in raw if ch.isdigit())\n    if len(digits) != 10:\n        raise ValidationError(\"phone\", f\"Expected 10 digits, got {len(digits)}\")\n    return digits\n\ntry:\n    phone = parse_phone(\"98765\")\nexcept ValidationError as e:\n    print(e.field, e)\nexcept (TypeError, ValueError):\n    print(\"bad input type\")\nelse:\n    print(\"ok\", phone)          # runs only if no exception\nfinally:\n    print(\"always runs\")"
          },
          {
            "kind": "mistake",
            "text": "Bare `except:` or `except Exception: pass`. It hides real bugs, even typos."
          }
        ],
        "exercise": "Why catch a specific exception rather than every exception?",
        "answer": "It handles the anticipated failure while letting unrelated defects surface."
      },
      {
        "title": "Modules and packages",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Every `.py` file is a module. A folder with `__init__.py` is a package. `import` loads them. The `if __name__ == \"__main__\":` block runs only when the file is executed directly, not when imported."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "leads_tool/\n├── leads_tool/\n│   ├── __init__.py\n│   ├── clean.py\n│   └── report.py\n└── main.py"
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "# main.py\nfrom leads_tool.clean import clean_phone\nfrom leads_tool import report\nimport datetime as dt\n\ndef main():\n    print(clean_phone(\"98765 43210\"), dt.date.today())\n\nif __name__ == \"__main__\":\n    main()"
          }
        ],
        "exercise": "How does importing a module differ from running it as the main program?",
        "answer": "An imported module has its module name; the main entry point has __name__ equal to __main__."
      },
      {
        "title": "Type hints",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Optional annotations that describe types. Python ignores them at runtime, but editors and **mypy** check them, just like TypeScript."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "from typing import Optional, TypedDict, Literal\n\nStatus = Literal[\"NEW\", \"CALLED\", \"ENROLLED\"]\n\nclass LeadDict(TypedDict):\n    name: str\n    phone: str\n    status: Status\n\ndef find_lead(leads: list[LeadDict], phone: str) -> Optional[LeadDict]:\n    return next((l for l in leads if l[\"phone\"] == phone), None)\n\ndef score(calls: int, visits: int = 0) -> float: ..."
          },
          {
            "kind": "how",
            "text": "Run `pip install mypy` then `mypy .` to check. `X | None` is the modern spelling of `Optional[X]`."
          }
        ],
        "exercise": "Do type hints automatically reject wrong values at runtime?",
        "answer": "No. They inform type checkers and readers unless runtime validation is added."
      },
      {
        "title": "Calling APIs with requests",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**requests** (or the async-capable **httpx**) sends HTTP requests from Python."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "import requests\n\nr = requests.get(\n    \"https://api.example.com/leads\",\n    params={\"status\": \"NEW\", \"page\": 1},\n    headers={\"Authorization\": f\"Bearer {token}\"},\n    timeout=10,                       # always set a timeout\n)\nr.raise_for_status()                  # raise on 4xx/5xx\nleads = r.json()\n\ncreated = requests.post(\"https://api.example.com/leads\", json={\"name\": \"Asha\"}, timeout=10).json()"
          },
          {
            "kind": "mistake",
            "text": "No `timeout`. A hung server makes your script wait forever."
          }
        ],
        "exercise": "Why set a timeout on an outgoing API call?",
        "answer": "It bounds how long the caller can wait and allows a defined failure path."
      },
      {
        "title": "Testing with pytest",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**pytest** finds functions named `test_*` in files named `test_*.py` and runs them. Plain `assert` statements; **fixtures** provide reusable setup."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "# test_clean.py\nimport pytest\nfrom leads_tool.clean import parse_phone, ValidationError\n\ndef test_strips_spaces():\n    assert parse_phone(\"98765 43210\") == \"9876543210\"\n\ndef test_rejects_short():\n    with pytest.raises(ValidationError):\n        parse_phone(\"123\")\n\n@pytest.mark.parametrize(\"raw\", [\"+91 98765 43210\", \"98765-43210\"])\ndef test_formats(raw):\n    assert parse_phone(raw)[-10:] == \"9876543210\"\n\n@pytest.fixture\ndef sample_leads():\n    return [{\"name\": \"Asha\", \"score\": 80}]\n\ndef test_hot(sample_leads):\n    assert len([l for l in sample_leads if l[\"score\"] >= 80]) == 1"
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "pytest -q"
          }
        ],
        "exercise": "How does pytest discover a basic test function?",
        "answer": "Use a test module and a function following pytest’s naming conventions, typically test_ prefixes."
      },
      {
        "title": "Data work with pandas",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**pandas** loads tables (CSV, Excel, SQL) into a **DataFrame** you can filter, group and export in a few lines."
          },
          {
            "kind": "why",
            "text": "The fastest way to answer business questions from exports: \"how many leads per source this month?\""
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "import pandas as pd\n\ndf = pd.read_csv(\"leads.csv\", parse_dates=[\"created_at\"])\ndf.head()                                    # first rows\ndf.info()                                    # columns and types\n\njuly = df[df[\"created_at\"].dt.month == 7]\nby_source = july.groupby(\"source\").agg(leads=(\"id\", \"count\"), enrolled=(\"enrolled\", \"sum\"))\nby_source[\"conversion_%\"] = (by_source[\"enrolled\"] / by_source[\"leads\"] * 100).round(1)\n\nby_source.sort_values(\"leads\", ascending=False).to_excel(\"july_report.xlsx\")\ndf.drop_duplicates(subset=\"phone\").to_csv(\"unique_leads.csv\", index=False)"
          }
        ],
        "exercise": "How would you summarize sales by region from a DataFrame?",
        "answer": "Group by the region column and aggregate the sales column with the intended function."
      },
      {
        "title": "Decorators",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "A decorator is a function that takes a function and returns a new one that adds behaviour. `@name` above a function applies it."
          },
          {
            "kind": "why",
            "text": "Logging, timing, retries, caching, permission checks; and frameworks like FastAPI use them for routes."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "import time, functools\n\ndef timed(fn):\n    @functools.wraps(fn)                    # keep the original name/docstring\n    def wrapper(*args, **kwargs):\n        start = time.perf_counter()\n        try:\n            return fn(*args, **kwargs)\n        finally:\n            print(f\"{fn.__name__} took {time.perf_counter() - start:.3f}s\")\n    return wrapper\n\ndef retry(times=3):                         # a decorator that takes arguments\n    def deco(fn):\n        @functools.wraps(fn)\n        def wrapper(*a, **kw):\n            for attempt in range(times):\n                try: return fn(*a, **kw)\n                except Exception:\n                    if attempt == times - 1: raise\n        return wrapper\n    return deco\n\n@timed\n@retry(times=5)\ndef sync_leads(): ...\n\n@functools.lru_cache(maxsize=256)           # built-in caching decorator\ndef course_price(course_id: int) -> int: ..."
          }
        ],
        "exercise": "What must a wrapper return to preserve a decorated function’s result?",
        "answer": "Return the result of invoking the wrapped function with the forwarded arguments."
      },
      {
        "title": "Generators",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "A function with `yield` returns a **generator**: it produces values one at a time, pausing between them, and uses almost no memory."
          },
          {
            "kind": "why",
            "text": "Process a 5 GB log file or page through an API without loading everything."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "def read_large(path):\n    with open(path, encoding=\"utf-8\") as f:\n        for line in f:                 # files are already lazy iterators\n            yield line.rstrip(\"\\n\")\n\ndef chunks(items, size):\n    for i in range(0, len(items), size):\n        yield items[i:i + size]\n\nerrors = (l for l in read_large(\"app.log\") if \"ERROR\" in l)   # nothing read yet\nfor line in errors:\n    print(line)\n\nfor batch in chunks(all_ids, 500):\n    send_batch(batch)"
          }
        ],
        "exercise": "Why can a generator process a large stream with limited memory?",
        "answer": "It yields values incrementally instead of building the entire result collection."
      },
      {
        "title": "Context managers",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Objects used with `with` that set something up and **guarantee** cleanup: files, DB transactions, locks, timers."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "from contextlib import contextmanager\nimport time\n\n@contextmanager\ndef timer(label):\n    start = time.perf_counter()\n    try:\n        yield                                  # the with-block runs here\n    finally:\n        print(f\"{label}: {time.perf_counter() - start:.2f}s\")\n\nwith timer(\"export\"):\n    export_report()\n\n# class form\nclass Transaction:\n    def __init__(self, conn): self.conn = conn\n    def __enter__(self): self.conn.begin(); return self.conn\n    def __exit__(self, exc_type, exc, tb):\n        if exc_type: self.conn.rollback()      # error → undo\n        else: self.conn.commit()\n        return False                           # don't swallow the exception"
          }
        ],
        "exercise": "What should a context manager do if work in its block raises an exception?",
        "answer": "Run its cleanup and allow the error to propagate unless suppression is intentional."
      },
      {
        "title": "Async with asyncio",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "`async def` functions and `await` let one thread juggle many waiting tasks (network calls), like JavaScript's async/await."
          },
          {
            "kind": "why",
            "text": "Calling 100 APIs one after another takes 100× as long as calling them concurrently."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "import asyncio, httpx\n\nasync def fetch_lead(client, lead_id):\n    r = await client.get(f\"https://api.example.com/leads/{lead_id}\", timeout=10)\n    return r.json()\n\nasync def main():\n    async with httpx.AsyncClient() as client:\n        leads = await asyncio.gather(*(fetch_lead(client, i) for i in range(1, 101)))\n    print(len(leads))\n\nasyncio.run(main())"
          },
          {
            "kind": "mistake",
            "text": "Calling blocking code (`requests.get`, `time.sleep`) inside async functions. It freezes all tasks. Use async libraries (`httpx`, `asyncio.sleep`)."
          }
        ],
        "exercise": "How would you await multiple independent asynchronous operations together?",
        "answer": "Gather their awaitables using asyncio.gather or structure them in a task group."
      },
      {
        "title": "Concurrency: threads, processes and the GIL",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "CPython has a **GIL** (global interpreter lock): only one thread runs Python bytecode at a time.\n- **I/O-bound** work (network, disk): threads or asyncio work well, because the GIL is released while waiting.\n- **CPU-bound** work (number crunching): use **processes** to use multiple cores."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor\n\nwith ThreadPoolExecutor(max_workers=20) as pool:          # I/O: download many URLs\n    pages = list(pool.map(download, urls))\n\nwith ProcessPoolExecutor() as pool:                        # CPU: one process per core\n    results = list(pool.map(score_lead, leads, chunksize=500))"
          },
          {
            "kind": "how",
            "text": "Python 3.13 added an optional free-threaded build without the GIL, but most code and libraries still assume it."
          }
        ],
        "exercise": "Choose threads or processes for parallel Python CPU work on a conventional GIL-enabled build.",
        "answer": "Processes can use multiple cores for pure Python CPU work; threads are often appropriate for I/O."
      },
      {
        "title": "Building APIs with FastAPI",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**FastAPI** builds web APIs from type-hinted functions. It validates input with **Pydantic** models, generates interactive docs at `/docs`, and supports async."
          },
          {
            "kind": "why",
            "text": "The quickest way to a correct, documented Python API. Django is the alternative when you want a full framework with admin panel and ORM."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "from fastapi import FastAPI, HTTPException, Depends, Query\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\n\nclass LeadIn(BaseModel):\n    name: str = Field(min_length=2)\n    phone: str = Field(pattern=r\"^\\d{10}$\")\n\nclass LeadOut(LeadIn):\n    id: int\n    status: str = \"NEW\"\n\nDB: dict[int, LeadOut] = {}\n\n@app.post(\"/leads\", response_model=LeadOut, status_code=201)\ndef create_lead(lead: LeadIn):                 # body validated automatically → 422 if bad\n    new = LeadOut(id=len(DB) + 1, **lead.model_dump())\n    DB[new.id] = new\n    return new\n\n@app.get(\"/leads/{lead_id}\", response_model=LeadOut)\ndef get_lead(lead_id: int):\n    if lead_id not in DB:\n        raise HTTPException(status_code=404, detail=\"Lead not found\")\n    return DB[lead_id]\n\n@app.get(\"/leads\")\ndef list_leads(page: int = Query(1, ge=1), limit: int = Query(20, le=100)):\n    items = list(DB.values())\n    return items[(page - 1) * limit : page * limit]"
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "pip install \"fastapi[standard]\"\nfastapi dev main.py          # then open http://127.0.0.1:8000/docs"
          }
        ],
        "exercise": "How does a typed request model help a FastAPI handler?",
        "answer": "It defines the input shape and enables validation and structured error reporting."
      },
      {
        "title": "Databases with SQLAlchemy",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**SQLAlchemy** is Python's main ORM and SQL toolkit; **Alembic** handles migrations for it."
          },
          {
            "kind": "code",
            "lang": "python",
            "text": "from sqlalchemy import create_engine, String, select, ForeignKey\nfrom sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, Session, relationship\n\nclass Base(DeclarativeBase): pass\n\nclass Lead(Base):\n    __tablename__ = \"leads\"\n    id: Mapped[int] = mapped_column(primary_key=True)\n    name: Mapped[str] = mapped_column(String(100))\n    phone: Mapped[str] = mapped_column(String(15), unique=True)\n    status: Mapped[str] = mapped_column(default=\"NEW\")\n\nengine = create_engine(\"postgresql+psycopg://user:pass@localhost/crm\")\nBase.metadata.create_all(engine)                    # for experiments; use Alembic in real projects\n\nwith Session(engine) as s:\n    s.add(Lead(name=\"Asha\", phone=\"9876543210\"))\n    s.commit()\n    new_leads = s.scalars(select(Lead).where(Lead.status == \"NEW\").limit(20)).all()"
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "alembic revision --autogenerate -m \"add leads\"\nalembic upgrade head"
          }
        ],
        "exercise": "Why define a transaction boundary around related SQLAlchemy updates?",
        "answer": "They should commit or roll back together to preserve consistency."
      },
      {
        "title": "Packaging a project",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**pyproject.toml** describes your project: name, version, dependencies, and command-line entry points. Tools like `pip`, `uv` or `poetry` read it."
          },
          {
            "kind": "code",
            "lang": "toml",
            "text": "[project]\nname = \"leads-tool\"\nversion = \"0.1.0\"\nrequires-python = \">=3.11\"\ndependencies = [\"requests>=2.31\", \"pandas>=2.2\"]\n\n[project.scripts]\nleads-report = \"leads_tool.report:main\"     # creates a `leads-report` command\n\n[build-system]\nrequires = [\"hatchling\"]\nbuild-backend = \"hatchling.build\""
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "pip install -e .          # install your project in editable mode\nleads-report --month 7"
          },
          {
            "kind": "tip",
            "text": "**uv** (`pip install uv`) is a much faster replacement for pip + venv: `uv venv`, `uv pip install -r requirements.txt`."
          }
        ],
        "exercise": "Which project file can declare Python package metadata and its build backend?",
        "answer": "pyproject.toml can declare the project metadata and build-system configuration."
      }
    ]
  },
  {
    "slug": "databases",
    "title": "Databases and SQL",
    "description": "Where all the data lives. Most slow pages and many bugs end up being database questions.",
    "topics": [
      {
        "title": "Tables, rows, columns and keys",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "A relational database stores data in **tables**. Each **row** is one record (one lead); each **column** is one field with a type (`name TEXT`). A **primary key** uniquely identifies each row. A **foreign key** is a column that points to another table's primary key, linking them."
          },
          {
            "kind": "why",
            "text": "Splitting data into linked tables avoids duplication: a course's name is stored once, and 500 enrollments just point to it."
          },
          {
            "kind": "code",
            "lang": "sql",
            "text": "CREATE TABLE courses (\n  id    SERIAL PRIMARY KEY,\n  name  TEXT NOT NULL,\n  fee   NUMERIC(10,2) NOT NULL CHECK (fee >= 0)\n);\n\nCREATE TABLE leads (\n  id          SERIAL PRIMARY KEY,\n  name        TEXT NOT NULL,\n  phone       VARCHAR(15) UNIQUE NOT NULL,\n  status      TEXT NOT NULL DEFAULT 'NEW',\n  course_id   INT REFERENCES courses(id),       -- foreign key\n  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()\n);"
          },
          {
            "kind": "how",
            "text": "Common PostgreSQL types: `INT`/`BIGINT`, `NUMERIC` (money; never `FLOAT`), `TEXT`/`VARCHAR(n)`, `BOOLEAN`, `DATE`, `TIMESTAMPTZ` (time with zone), `UUID`, `JSONB`."
          },
          {
            "kind": "yours",
            "text": "The CRM's tables live in schemas like `\"Organisation\".\"Batches\"`; the quotes are needed because the names use capital letters."
          }
        ],
        "exercise": "Distinguish a row’s primary key from a foreign key.",
        "answer": "The primary key identifies a row; a foreign key references a key in another or the same table."
      },
      {
        "title": "SELECT: reading data",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "`SELECT` reads rows. `WHERE` filters, `ORDER BY` sorts, `LIMIT`/`OFFSET` page."
          },
          {
            "kind": "code",
            "lang": "sql",
            "text": "SELECT name, phone, status\nFROM leads\nWHERE status = 'NEW'\n  AND created_at >= '2026-07-01'\n  AND name ILIKE '%asha%'            -- case-insensitive \"contains\"\nORDER BY created_at DESC\nLIMIT 20 OFFSET 40;                  -- page 3 of 20\n\nSELECT * FROM leads WHERE course_id IN (1, 2, 3);\nSELECT * FROM leads WHERE email IS NULL;          -- not \"= NULL\"\nSELECT DISTINCT status FROM leads;\nSELECT COUNT(*) FROM leads WHERE status = 'ENROLLED';"
          },
          {
            "kind": "mistake",
            "text": "`WHERE email = NULL` is never true. Use `IS NULL` / `IS NOT NULL`."
          }
        ],
        "exercise": "Why add an ORDER BY when fetching a page of records?",
        "answer": "Without an explicit order the database does not guarantee a stable sequence."
      },
      {
        "title": "INSERT, UPDATE and DELETE",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Add, change and remove rows."
          },
          {
            "kind": "code",
            "lang": "sql",
            "text": "INSERT INTO leads (name, phone) VALUES ('Asha', '9876543210')\nRETURNING id, status;                          -- get the new row back\n\nINSERT INTO leads (name, phone) VALUES ('Ravi', '9123456789')\nON CONFLICT (phone) DO UPDATE SET name = EXCLUDED.name;   -- \"upsert\"\n\nUPDATE leads SET status = 'CALLED' WHERE id = 812;\n\nDELETE FROM leads WHERE id = 812;"
          },
          {
            "kind": "mistake",
            "text": "`UPDATE` or `DELETE` **without `WHERE`** changes every row in the table. Run the same `WHERE` as a `SELECT` first and check the count."
          },
          {
            "kind": "tip",
            "text": "Many apps \"soft delete\": set `deleted = true` instead of removing the row, so it can be restored and history is kept."
          }
        ],
        "exercise": "Before a targeted UPDATE, what should you verify about its predicate?",
        "answer": "Confirm it matches exactly the intended rows, for example by inspecting an equivalent SELECT."
      },
      {
        "title": "JOINs",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Combine rows from two tables using a matching column.\n- `INNER JOIN`: only rows that match in both tables.\n- `LEFT JOIN`: every row from the left table, with matches or `NULL`s from the right."
          },
          {
            "kind": "code",
            "lang": "sql",
            "text": "-- each enrollment with its learner's and batch's names\nSELECT c.name AS learner, b.name AS batch, e.enrolled_at\nFROM enrollments e\nJOIN customers c ON c.id = e.customer_id\nJOIN batches   b ON b.id = e.batch_id\nWHERE b.active = true;\n\n-- every batch, even those with zero enrollments\nSELECT b.name, COUNT(e.id) AS learners\nFROM batches b\nLEFT JOIN enrollments e ON e.batch_id = b.id\nGROUP BY b.name;"
          },
          {
            "kind": "mistake",
            "text": "Using `INNER JOIN` when you need \"including those with none\". Batches with no learners silently disappear from the report."
          }
        ],
        "exercise": "Which join keeps courses that have no enrollments?",
        "answer": "A LEFT JOIN from courses preserves unmatched course rows."
      },
      {
        "title": "GROUP BY and aggregates",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "`GROUP BY` collapses rows into groups; aggregate functions summarise each group: `COUNT`, `SUM`, `AVG`, `MIN`, `MAX`. `HAVING` filters groups (like `WHERE`, but after grouping)."
          },
          {
            "kind": "code",
            "lang": "sql",
            "text": "SELECT source,\n       COUNT(*)                                   AS leads,\n       COUNT(*) FILTER (WHERE status = 'ENROLLED') AS enrolled,\n       ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'ENROLLED') / COUNT(*), 1) AS conversion_pct\nFROM leads\nWHERE created_at >= date_trunc('month', now())\nGROUP BY source\nHAVING COUNT(*) >= 10\nORDER BY leads DESC;"
          },
          {
            "kind": "mistake",
            "text": "Selecting a column that's neither grouped nor aggregated. The database can't know which row's value to show."
          }
        ],
        "exercise": "Find groups with more than five rows. Which clause applies to the aggregate?",
        "answer": "Group the records and filter the aggregate with HAVING."
      },
      {
        "title": "Indexes",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "An **index** is a sorted lookup structure on one or more columns, like a book's index. The database jumps straight to matching rows instead of reading the whole table."
          },
          {
            "kind": "why",
            "text": "The difference between 2 ms and 20 seconds on a big table."
          },
          {
            "kind": "code",
            "lang": "sql",
            "text": "CREATE INDEX idx_leads_status_created ON leads (status, created_at DESC);\nCREATE UNIQUE INDEX idx_leads_phone ON leads (phone);\nCREATE INDEX idx_leads_name_lower ON leads (lower(name));   -- for WHERE lower(name) = ..."
          },
          {
            "kind": "how",
            "text": "Index columns you filter, join or sort on often. A multi-column index works for queries that use its **leftmost** columns (`status`, or `status + created_at`, but not `created_at` alone)."
          },
          {
            "kind": "mistake",
            "text": "Indexing every column. Each index slows down inserts/updates and uses disk. Add them for real slow queries, checked with `EXPLAIN`."
          }
        ],
        "exercise": "What does a useful index trade for faster reads?",
        "answer": "Additional storage and maintenance cost on writes."
      },
      {
        "title": "Transactions and ACID",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "A **transaction** groups statements so they all succeed or all fail. **ACID**: Atomic (all or nothing), Consistent (rules hold), Isolated (others don't see half-done work), Durable (once committed, it survives a crash)."
          },
          {
            "kind": "why",
            "text": "Money and enrollments: \"payment saved but enrollment not created\" must be impossible."
          },
          {
            "kind": "code",
            "lang": "sql",
            "text": "BEGIN;\n  INSERT INTO payments (customer_id, amount) VALUES (42, 49999);\n  INSERT INTO enrollments (customer_id, batch_id) VALUES (42, 'b-123');\n  UPDATE batches SET seats_left = seats_left - 1 WHERE id = 'b-123' AND seats_left > 0;\nCOMMIT;      -- or ROLLBACK; to undo everything since BEGIN"
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "// Prisma\nawait prisma.$transaction(async (tx) => {\n  await tx.payment.create({ data: { customerId: 42, amount: 49999 } });\n  await tx.enrollment.create({ data: { customerId: 42, batchId: \"b-123\" } });\n});"
          },
          {
            "kind": "yours",
            "text": "The CMS saves a message, its recipients and its attachments inside one `prisma.$transaction`."
          }
        ],
        "exercise": "Why put debit and credit operations in one transaction?",
        "answer": "Atomicity ensures both changes commit together or neither does."
      },
      {
        "title": "Normalisation",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Organising tables so each fact is stored **once**. In practice: no repeating groups in a column (1NF), every column depends on the whole key (2NF), and non-key columns don't depend on each other (3NF)."
          },
          {
            "kind": "why",
            "text": "Duplicated data drifts apart: change a course name in one place, and 300 old rows still show the old one."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "✗ leads(id, name, course_name, course_fee, mentor_name, mentor_phone)\n   → course and mentor details copied into every lead\n\n✓ leads(id, name, course_id)\n  courses(id, name, fee, mentor_id)\n  mentors(id, name, phone)"
          },
          {
            "kind": "how",
            "text": "**Denormalising** (deliberately copying data) is fine for speed, like storing a `message_count` on a channel, as long as you know you must keep it in sync."
          }
        ],
        "exercise": "Why store a customer once and reference its ID from orders?",
        "answer": "It reduces duplication and avoids inconsistent copies of the same customer data."
      },
      {
        "title": "Migrations",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "A **migration** is a versioned file that changes the schema (add a column, create a table), applied in order on every environment."
          },
          {
            "kind": "why",
            "text": "Every developer's database, staging and production end up with exactly the same structure, and changes are reviewed like code."
          },
          {
            "kind": "code",
            "lang": "sql",
            "text": "-- 20261118_add_lead_source.sql\nALTER TABLE leads ADD COLUMN source TEXT NOT NULL DEFAULT 'website';\nCREATE INDEX idx_leads_source ON leads (source);"
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "npx prisma migrate dev --name add_lead_source      # Prisma (CMS)\nnpm run typeorm migration:generate                  # TypeORM (CRM style)\nalembic revision --autogenerate -m \"add source\"     # SQLAlchemy"
          },
          {
            "kind": "mistake",
            "text": "Renaming or dropping a column that running code still uses. Do it in steps: add new → deploy code using both → backfill → remove old."
          }
        ],
        "exercise": "How could a schema migration be rolled out while older code is still running?",
        "answer": "Use compatible additive changes, migrate data and callers, then remove obsolete structures later."
      },
      {
        "title": "ORMs and their trade-offs",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "An ORM lets you query with code objects instead of SQL strings. Examples: **TypeORM** (CRM), **Prisma** (CMS), **SQLAlchemy** (Python)."
          },
          {
            "kind": "why",
            "text": "Type safety, less boilerplate, protection from SQL injection, portable migrations."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "// TypeORM query builder (CRM style)\nconst rows = await repo.createQueryBuilder(\"b\")\n  .where(\"b.Active = :active\", { active: true })\n  .andWhere(\"b.Course ILIKE :q\", { q: `%${search}%` })\n  .orderBy(\"b.StartDate\", \"DESC\")\n  .take(10).skip(0)\n  .getMany();"
          },
          {
            "kind": "mistake",
            "text": "The **N+1 problem**: load 100 leads, then run one query per lead for its calls = 101 queries. Use a join/`include`/`relations` to fetch in one or two queries."
          },
          {
            "kind": "tip",
            "text": "When an ORM query gets complicated or slow, write plain SQL (with parameters). That's normal, not a failure."
          }
        ],
        "exercise": "Why inspect the SQL produced by an ORM?",
        "answer": "It exposes excessive queries, unwanted joins and inefficient access patterns."
      },
      {
        "title": "Reading query plans with EXPLAIN",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "`EXPLAIN ANALYZE` runs a query and shows how the database executed it: which indexes it used, how many rows each step touched, and how long each took."
          },
          {
            "kind": "why",
            "text": "The only reliable way to know why a query is slow."
          },
          {
            "kind": "code",
            "lang": "sql",
            "text": "EXPLAIN ANALYZE\nSELECT * FROM leads WHERE status = 'NEW' ORDER BY created_at DESC LIMIT 20;\n\n-- bad sign:\n--   Seq Scan on leads  (rows=1200000)  actual time=0.01..850.2   ← reads the whole table\n-- good sign after adding the index:\n--   Index Scan using idx_leads_status_created on leads  actual time=0.03..0.12"
          },
          {
            "kind": "how",
            "text": "Look for `Seq Scan` on big tables, big gaps between estimated and actual rows (run `ANALYZE leads;`), and `Sort` steps on many rows."
          },
          {
            "kind": "mistake",
            "text": "`EXPLAIN ANALYZE` really runs the statement. On an `UPDATE`/`DELETE`, wrap it in `BEGIN; ... ROLLBACK;`."
          }
        ],
        "exercise": "What does EXPLAIN ANALYZE add to estimated query plans?",
        "answer": "It executes the statement and reports observed timing and row counts. Choose a safe query for analysis."
      },
      {
        "title": "Isolation levels and locking",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "When transactions run at the same time, the **isolation level** decides what they see of each other. PostgreSQL defaults to **Read Committed**; stricter levels are **Repeatable Read** and **Serializable**. Rows being changed are **locked** until commit."
          },
          {
            "kind": "why",
            "text": "Prevents \"two people booked the last seat\" bugs."
          },
          {
            "kind": "code",
            "lang": "sql",
            "text": "-- reserve a seat safely: lock the row so a parallel request waits\nBEGIN;\nSELECT seats_left FROM batches WHERE id = 'b-123' FOR UPDATE;\nUPDATE batches SET seats_left = seats_left - 1 WHERE id = 'b-123' AND seats_left > 0;\nCOMMIT;\n\n-- or do it in one atomic statement and check the affected row count\nUPDATE batches SET seats_left = seats_left - 1\nWHERE id = 'b-123' AND seats_left > 0\nRETURNING seats_left;"
          },
          {
            "kind": "how",
            "text": "A **deadlock** happens when two transactions each wait for a row the other has locked. Postgres kills one; your code should retry. Always lock rows in the same order."
          }
        ],
        "exercise": "Two transactions reserve the last seat. What must the implementation coordinate?",
        "answer": "Protect the availability check and update, using an atomic condition, locking or suitable isolation."
      },
      {
        "title": "CTEs and window functions",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "A **CTE** (`WITH name AS (...)`) names a sub-query so complex SQL reads step by step. **Window functions** compute across related rows without collapsing them: rankings, running totals, \"previous value\"."
          },
          {
            "kind": "code",
            "lang": "sql",
            "text": "WITH monthly AS (\n  SELECT date_trunc('month', created_at) AS month, source, COUNT(*) AS leads\n  FROM leads\n  GROUP BY 1, 2\n)\nSELECT month, source, leads,\n       RANK() OVER (PARTITION BY month ORDER BY leads DESC)       AS rank_in_month,\n       leads - LAG(leads) OVER (PARTITION BY source ORDER BY month) AS change_vs_last_month,\n       SUM(leads) OVER (PARTITION BY source ORDER BY month)        AS running_total\nFROM monthly\nORDER BY month, rank_in_month;\n\n-- latest call per lead\nSELECT * FROM (\n  SELECT c.*, ROW_NUMBER() OVER (PARTITION BY lead_id ORDER BY called_at DESC) AS rn\n  FROM calls c\n) x WHERE rn = 1;"
          }
        ],
        "exercise": "How does a window aggregate differ from grouping rows into one result?",
        "answer": "A window calculation can preserve each original row while annotating it with an aggregate."
      },
      {
        "title": "JSONB in PostgreSQL",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "`JSONB` stores JSON documents in a column, with operators to query inside them and indexes to make that fast."
          },
          {
            "kind": "why",
            "text": "Flexible extra data (form answers, webhook payloads, settings) without a column per field."
          },
          {
            "kind": "code",
            "lang": "sql",
            "text": "ALTER TABLE leads ADD COLUMN meta JSONB NOT NULL DEFAULT '{}';\n\nUPDATE leads SET meta = meta || '{\"utm_source\": \"instagram\"}' WHERE id = 812;\n\nSELECT name, meta->>'utm_source' AS utm FROM leads WHERE meta->>'utm_source' = 'instagram';\nSELECT * FROM leads WHERE meta @> '{\"interested\": true}';    -- contains\n\nCREATE INDEX idx_leads_meta ON leads USING GIN (meta);"
          },
          {
            "kind": "mistake",
            "text": "Putting core, frequently-filtered fields in JSON to avoid a migration. They lose types, constraints and easy indexing."
          }
        ],
        "exercise": "When can a JSONB column be useful in a relational schema?",
        "answer": "For flexible or sparsely structured attributes while keeping core relationships and constraints explicit."
      },
      {
        "title": "Redis",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "An in-memory key-value store: extremely fast, data can expire automatically. Used for caching, sessions, rate limits, queues, pub/sub and \"who's online\"."
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "SET lead:812 '{\"name\":\"Asha\"}' EX 300     # cache for 5 minutes\nGET lead:812\nINCR rate:login:203.0.113.10              # count attempts\nEXPIRE rate:login:203.0.113.10 900\nPUBLISH channel:abc \"new message\"         # pub/sub"
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "// cache-aside pattern\nasync function getLead(id: number) {\n  const hit = await redis.get(`lead:${id}`);\n  if (hit) return JSON.parse(hit);\n  const lead = await db.lead.findUnique({ where: { id } });\n  await redis.set(`lead:${id}`, JSON.stringify(lead), \"EX\", 300);\n  return lead;\n}"
          },
          {
            "kind": "yours",
            "text": "The CRM has a Redis-backed cache (`@keyv/redis`, `ioredis`); the CMS uses Redis for the Socket.IO adapter, presence and rate limiting."
          }
        ],
        "exercise": "Why does a cache entry need an expiration or invalidation strategy?",
        "answer": "Without one, stale values can persist and memory use can grow."
      },
      {
        "title": "NoSQL and MongoDB",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**Document databases** like MongoDB store JSON-like documents in collections, without a fixed schema or joins by default. Other NoSQL kinds: key-value (Redis), wide-column (Cassandra), graph (Neo4j)."
          },
          {
            "kind": "why",
            "text": "Good when data is naturally nested and read as a whole (a product with variants), the shape varies a lot, or you need easy horizontal scaling."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "db.leads.insertOne({ name: \"Asha\", phone: \"9876543210\", calls: [{ at: new Date(), outcome: \"busy\" }] });\ndb.leads.find({ status: \"NEW\", \"calls.outcome\": \"busy\" }).sort({ createdAt: -1 }).limit(20);\ndb.leads.updateOne({ phone: \"9876543210\" }, { $set: { status: \"CALLED\" }, $push: { calls: { at: new Date() } } });\ndb.leads.createIndex({ status: 1, createdAt: -1 });"
          },
          {
            "kind": "how",
            "text": "Choosing: if your data has many relationships and needs transactions across them (payments, enrollments), a relational database like PostgreSQL is usually the right default."
          }
        ],
        "exercise": "What access pattern can favor embedding related data in a document?",
        "answer": "Embedding can help when the data is typically read together and its size and update behavior are manageable."
      },
      {
        "title": "Backups, replication and recovery",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**Backups** are copies you can restore. **Replication** keeps live copies on other servers (**replicas**) that follow the primary. **Point-in-time recovery (PITR)** replays the write-ahead log to restore to any moment, such as \"one minute before someone ran a bad DELETE\"."
          },
          {
            "kind": "why",
            "text": "Hardware dies and people make mistakes. A backup you've never restored is a hope, not a backup."
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "pg_dump -Fc -d crm -f crm_2026-11-18.dump        # logical backup\npg_restore -d crm_restore crm_2026-11-18.dump     # restore into a new database to test it"
          },
          {
            "kind": "how",
            "text": "Read replicas also spread load: send heavy reports to a replica, keep writes on the primary. Replicas may lag a little behind (eventual consistency)."
          }
        ],
        "exercise": "How do you know a backup can actually be used during an outage?",
        "answer": "Restore it into an isolated environment and verify integrity and recovery time."
      }
    ]
  },
  {
    "slug": "system-design",
    "title": "System Design",
    "description": "How to build systems that stay fast, correct and available as users and data grow. Learn the vocabulary first, then the trade-offs.",
    "topics": [
      {
        "title": "Client–server and the request path",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Users' devices (**clients**) send requests to **servers**, which apply business logic and read/write **data stores**. In real systems several layers sit in between."
          },
          {
            "kind": "why",
            "text": "Every design discussion starts by drawing this path and asking \"where does it break or slow down?\""
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "Browser / mobile app\n   │  HTTPS\n   ▼\nDNS → CDN (static files)\n   │\n   ▼\nLoad balancer / reverse proxy (nginx)\n   │\n   ▼\nApp servers (Node / Python)  ──►  Cache (Redis)\n   │                         ──►  Queue → Workers (emails, reports)\n   ▼\nDatabase (PostgreSQL primary + replicas)      Object storage (S3: files, images)"
          },
          {
            "kind": "yours",
            "text": "The CRM: React app → nginx → NestJS backend → PostgreSQL (two databases) + Redis + S3, with cron jobs inside the backend."
          }
        ],
        "exercise": "Trace one read from a browser to stored data and back.",
        "answer": "Identify the client, network boundary, application handler, database query and returned representation."
      },
      {
        "title": "Latency and throughput",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "**Latency** is how long one request takes (ms). **Throughput** is how many requests per second the system handles. **Percentiles** describe latency honestly: p50 = typical user, p99 = the slowest 1%."
          },
          {
            "kind": "why",
            "text": "An average of 200 ms can hide that 1 in 100 users waits 8 seconds. Targets are written as \"p99 < 500 ms at 300 req/s\"."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "Rough numbers every engineer should know\n  Read from memory (RAM)               ~0.0001 ms\n  Redis GET over local network         ~0.5 ms\n  Simple indexed DB query              ~1–5 ms\n  Read 1 MB from SSD                   ~1 ms\n  Round trip Mumbai ↔ Singapore         ~60 ms\n  Round trip India ↔ US East            ~200 ms"
          },
          {
            "kind": "tip",
            "text": "Most latency comes from network round trips and database queries, not from your code's loops. Count the round trips first."
          }
        ],
        "exercise": "A service handles more requests per second but individual responses still take a second. Which metric improved?",
        "answer": "Throughput improved. End-to-end latency can remain unchanged."
      },
      {
        "title": "Vertical and horizontal scaling",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "**Vertical** scaling = a bigger machine (more CPU/RAM). **Horizontal** scaling = more machines sharing the work."
          },
          {
            "kind": "why",
            "text": "Vertical is simple but has a ceiling and a single point of failure. Horizontal can grow almost without limit and survives one machine dying, but needs stateless servers and a load balancer."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "Vertical:    [ 4 CPU ] → [ 32 CPU ]                       simple, has a limit\nHorizontal:  [app] → [app][app][app] behind a load balancer  needs stateless design"
          },
          {
            "kind": "how",
            "text": "Start vertical (it's usually enough for a long time), design so you **can** go horizontal later."
          }
        ],
        "exercise": "What operational challenge does adding application replicas introduce?",
        "answer": "Traffic distribution and shared state must work across multiple instances."
      },
      {
        "title": "Stateless servers",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "A **stateless** server keeps nothing about a user between requests in its own memory. Sessions, uploads and caches live in shared stores (database, Redis, S3)."
          },
          {
            "kind": "why",
            "text": "Then any server can answer any request, so you can add, remove or restart servers freely."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "✗ Stateful:  user's session in server A's memory → if the next request hits server B, they're logged out\n✓ Stateless: JWT in the request, or session in Redis → any server works"
          },
          {
            "kind": "mistake",
            "text": "Saving uploaded files to the server's local disk. With two servers, half the requests can't find the file. Use object storage."
          }
        ],
        "exercise": "Why can instance-local session data break after adding a load balancer?",
        "answer": "A later request can reach a different instance that lacks the local session."
      },
      {
        "title": "Load balancers and reverse proxies",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "A **load balancer** spreads incoming requests across several servers and stops sending traffic to unhealthy ones. A **reverse proxy** (nginx) sits in front of your app: TLS/HTTPS, compression, caching, routing by path."
          },
          {
            "kind": "how",
            "text": "Common strategies: **round robin** (take turns), **least connections**, **IP hash** (same user → same server). **Health checks** ping `/health` and remove dead servers."
          },
          {
            "kind": "code",
            "lang": "nginx",
            "text": "upstream crm_api {\n  least_conn;\n  server 10.0.0.11:3000;\n  server 10.0.0.12:3000;\n}\nserver {\n  listen 443 ssl;\n  server_name api.example.com;\n  location / {\n    proxy_pass http://crm_api;\n    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n  }\n}"
          },
          {
            "kind": "yours",
            "text": "The CRM backend runs behind nginx (there's an nginx config in the repo, and `main.ts` sets `trust proxy` so it sees real client IPs)."
          }
        ],
        "exercise": "What makes a reverse proxy useful in front of multiple app instances?",
        "answer": "It can present one public endpoint and route requests to healthy backends."
      },
      {
        "title": "Caching",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Keeping a copy of data somewhere faster so you don't recompute or refetch it. Layers: **browser** cache, **CDN**, **application** cache (Redis / memory), **database** cache."
          },
          {
            "kind": "why",
            "text": "The cheapest request is the one that never reaches your database."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "// cache-aside: check cache, else load and store with an expiry (TTL)\nasync function getCourse(id: string) {\n  const key = `course:${id}`;\n  const cached = await redis.get(key);\n  if (cached) return JSON.parse(cached);\n  const course = await db.course.findUnique({ where: { id } });\n  await redis.set(key, JSON.stringify(course), \"EX\", 600);\n  return course;\n}\n// when the course changes:\nawait redis.del(`course:${id}`);"
          },
          {
            "kind": "mistake",
            "text": "Caching without a plan for **invalidation**: users see stale prices or permissions. Always set a TTL and delete on update."
          },
          {
            "kind": "yours",
            "text": "On the frontend, React Query is a cache too: the CRM keeps data fresh for 2 minutes (`staleTime`)."
          }
        ],
        "exercise": "A cached record changes in the database. How can the reader eventually see the update?",
        "answer": "Invalidate or update the cache on writes, or use bounded expiration according to the consistency requirement."
      },
      {
        "title": "CDNs",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "A **Content Delivery Network** is servers around the world that store copies of your static files (JS, CSS, images, videos) close to users."
          },
          {
            "kind": "why",
            "text": "A learner in Chennai downloads the app bundle from a nearby server instead of one in another country. Less latency and less load on your servers."
          },
          {
            "kind": "code",
            "lang": "http",
            "text": "Cache-Control: public, max-age=31536000, immutable     # hashed files like app.3f9a1c.js\nCache-Control: no-cache                                # index.html: always check for new version"
          },
          {
            "kind": "how",
            "text": "Build tools put a content hash in file names (`app.3f9a1c.js`), so files can be cached \"forever\"; a new deploy produces new names."
          }
        ],
        "exercise": "Which assets benefit most readily from long-lived CDN caching?",
        "answer": "Immutable versioned assets can be cached near readers with predictable invalidation through new URLs."
      },
      {
        "title": "SQL or NoSQL",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Choosing a database by data shape and access pattern.\n- **Relational (PostgreSQL, MySQL):** structured data with relationships, transactions, flexible queries. The default choice.\n- **Document (MongoDB):** nested, varied documents read as a whole.\n- **Key-value (Redis, DynamoDB):** lookups by key at huge scale.\n- **Search (Elasticsearch):** full-text search, relevance ranking.\n- **Time-series / analytics (ClickHouse):** metrics, events, big aggregations."
          },
          {
            "kind": "why",
            "text": "Most products end up with several: Postgres as the source of truth, Redis for cache, a search index, an analytics store."
          },
          {
            "kind": "tip",
            "text": "In interviews and real designs, say *why*: \"Enrollments and payments need transactions across tables, so PostgreSQL.\""
          }
        ],
        "exercise": "What question should precede choosing SQL or NoSQL?",
        "answer": "Identify the required relationships, consistency guarantees and dominant read/write access patterns."
      },
      {
        "title": "Back-of-the-envelope estimates",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Quick rough maths to size a system before designing it: users → requests per second → storage → bandwidth."
          },
          {
            "kind": "why",
            "text": "Tells you whether one server is fine or you need sharding, and stops over-engineering."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "Example: chat for 20,000 daily active learners\n  messages per user per day    ≈ 30           → 600,000 messages/day\n  per second (average)         ≈ 600,000 / 86,400 ≈ 7 msg/s\n  peak (×10 during classes)    ≈ 70 msg/s       → one Postgres handles this easily\n  size per message             ≈ 500 bytes      → 300 MB/day ≈ 110 GB/year\n  conclusion: single primary DB + read replica + index on (channel_id, created_at) is plenty"
          },
          {
            "kind": "tip",
            "text": "1 day ≈ 86,400 seconds ≈ 10⁵. 1 million requests/day ≈ 12 per second."
          }
        ],
        "exercise": "Convert 864,000 requests per day to average requests per second.",
        "answer": "Divide by 86,400 seconds per day to get 10 requests per second. Estimate peak load separately."
      },
      {
        "title": "Database replication",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "A **primary** database takes all writes and streams changes to one or more **replicas**, which serve reads."
          },
          {
            "kind": "why",
            "text": "Spreads read load (reports, dashboards) and gives a standby copy if the primary dies (**failover**)."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "          writes                    replicates (async)\nApp ───────────► Primary  ───────────────────────────►  Replica 1  ◄── reports\n                    │                                   Replica 2  ◄── read-heavy APIs"
          },
          {
            "kind": "how",
            "text": "**Replication lag**: a replica may be a second behind. After a user saves something, read it back from the primary (\"read your own writes\"), or they'll think it didn't save."
          }
        ],
        "exercise": "A write succeeds but a replica read shows the old value. Why?",
        "answer": "Asynchronous replication can lag. Use an appropriate read-after-write strategy when needed."
      },
      {
        "title": "Sharding and partitioning",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**Partitioning** splits one big table into pieces (by date, by tenant). **Sharding** puts those pieces on **different database servers**, each holding a subset of the data, chosen by a **shard key**."
          },
          {
            "kind": "why",
            "text": "When data or write load outgrows the biggest single machine."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "shard = hash(organisation_id) % 4\n  org A → shard 0     org B → shard 3     org C → shard 1 ..."
          },
          {
            "kind": "code",
            "lang": "sql",
            "text": "-- PostgreSQL native partitioning on one server\nCREATE TABLE events (id BIGINT, created_at TIMESTAMPTZ, data JSONB) PARTITION BY RANGE (created_at);\nCREATE TABLE events_2026_11 PARTITION OF events FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');"
          },
          {
            "kind": "mistake",
            "text": "Sharding too early. It makes joins, transactions and reports much harder. Indexes, caching, replicas and bigger machines come first."
          },
          {
            "kind": "how",
            "text": "Pick a shard key that spreads load evenly and keeps related data together (tenant/organisation id is a common good choice)."
          }
        ],
        "exercise": "How can a poor shard key create a hot partition?",
        "answer": "A skewed key distribution concentrates traffic or storage in a small subset of shards."
      },
      {
        "title": "CAP theorem and consistency",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "In a distributed system, during a **network partition** (servers can't talk to each other) you must choose between **Consistency** (everyone sees the latest data, or gets an error) and **Availability** (everyone gets an answer, maybe stale). That's CAP.\n- **Strong consistency:** after a write, every read sees it. Needed for money, seat counts, permissions.\n- **Eventual consistency:** reads may be stale briefly, then catch up. Fine for likes, view counts, feeds, search indexes."
          },
          {
            "kind": "why",
            "text": "Lets you decide per feature how much staleness is acceptable instead of paying the cost of strong consistency everywhere."
          }
        ],
        "exercise": "During a network partition, what trade-off does the CAP model describe?",
        "answer": "A distributed system cannot guarantee both linearizable consistency and availability for all requests under the partition."
      },
      {
        "title": "Message queues",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "A **queue** (RabbitMQ, SQS, BullMQ on Redis, Kafka) stores tasks/messages so **producers** add work and **consumers** process it later, independently."
          },
          {
            "kind": "why",
            "text": "Decouples services, absorbs traffic spikes, retries failures, and keeps user requests fast."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "POST /enroll ──► save enrollment ──► queue: \"send-welcome-email\", \"create-lms-account\", \"notify-mentor\"\n     ◄── 201 in 80 ms                       │\n                                            ▼\n                                    workers process with retries; if the email provider is down,\n                                    the job waits and retries instead of failing the enrollment"
          },
          {
            "kind": "how",
            "text": "Consumers must be **idempotent**: processing the same message twice must be safe, because queues usually deliver \"at least once\"."
          }
        ],
        "exercise": "A worker crashes after writing to the database but before acknowledging its message. What should you design for?",
        "answer": "The message can be redelivered, so processing must tolerate duplicates."
      },
      {
        "title": "Publish/subscribe",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "In **pub/sub**, a publisher sends an event to a **topic** and every subscriber of that topic receives a copy. The publisher doesn't know who's listening."
          },
          {
            "kind": "why",
            "text": "One event (\"lead enrolled\") can trigger many independent reactions (email, LMS access, analytics, chat channel) without the enrollment code knowing about any of them."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "// Redis pub/sub\nawait redis.publish(\"lead.enrolled\", JSON.stringify({ leadId: 812, batchId: \"b-123\" }));\n\nsub.subscribe(\"lead.enrolled\");\nsub.on(\"message\", (_channel, raw) => addToBatchChat(JSON.parse(raw)));"
          },
          {
            "kind": "yours",
            "text": "The CMS's Socket.IO Redis adapter is pub/sub: a message sent to server A is published so servers B and C deliver it to their connected users too."
          }
        ],
        "exercise": "When would publish/subscribe suit an event better than one shared work queue?",
        "answer": "Use fan-out when multiple independent subscribers each need the event."
      },
      {
        "title": "Rate limiting",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Capping how many requests a client can make in a time window. Algorithms:\n- **Fixed window:** 100 per minute, counter resets each minute (simple, allows bursts at the edges).\n- **Sliding window:** counts over the last 60 seconds at any moment (smoother).\n- **Token bucket:** a bucket refills N tokens/second; each request takes one; allows short bursts up to the bucket size."
          },
          {
            "kind": "why",
            "text": "Stops brute-force logins, scraping, runaway scripts and one customer hurting everyone else."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "// fixed window with Redis\nasync function allow(key: string, limit = 100, windowSec = 60) {\n  const k = `rl:${key}:${Math.floor(Date.now() / 1000 / windowSec)}`;\n  const n = await redis.incr(k);\n  if (n === 1) await redis.expire(k, windowSec);\n  return n <= limit;      // false → respond 429 Too Many Requests with Retry-After\n}"
          },
          {
            "kind": "yours",
            "text": "CRM uses `@nestjs/throttler`; CMS has its own `rateLimiter` and a stricter `authRateLimiter` for login."
          }
        ],
        "exercise": "How does a token bucket allow a short burst while enforcing an average rate?",
        "answer": "Tokens accrue up to a capacity and each operation consumes tokens."
      },
      {
        "title": "API design: pagination, idempotency and versioning",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Rules that keep APIs fast and safe as they grow.\n- **Pagination:** never return unbounded lists. **Offset** (`?page=3&limit=20`) is simple but slow deep down; **cursor** (`?after=<last_id>`) is fast and stable while new rows arrive.\n- **Idempotency:** retrying a request must not do the action twice. Clients send an `Idempotency-Key`; the server remembers the result per key.\n- **Versioning:** `/v2/...` or a header, so old mobile apps keep working."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "GET /messages?channel=abc&before=msg_9812&limit=50     cursor pagination (chat history)\n\nPOST /payments\nIdempotency-Key: 7f3c2a90-...                          same key retried → same result, charged once"
          },
          {
            "kind": "yours",
            "text": "The CMS orders messages with a per-channel `seq_id` and has an \"idempotent send\" path so a retried send doesn't duplicate a message."
          }
        ],
        "exercise": "A mobile client retries a create request after losing the response. How can duplication be prevented?",
        "answer": "Associate retries with a stable idempotency key and return the stored outcome for the same operation."
      },
      {
        "title": "Authentication at scale",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Ways to know who's calling.\n- **Server sessions:** a random session id in a cookie; data in Redis/DB. Easy to revoke.\n- **JWT:** signed token carrying the user id and role; servers verify without a DB lookup. Hard to revoke early, so keep them short-lived with a **refresh token**.\n- **OAuth 2.0** delegates access. **OpenID Connect** adds an identity layer for sign-in.\n- **SSO:** one login for many apps in an organisation.\n- **Service-to-service:** API keys, mTLS, or signed requests (HMAC)."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "Login ─► access token (15 min) + refresh token (30 days, httpOnly cookie)\nAPI call with expired access token ─► 401 ─► client calls /refresh ─► new access token ─► retry"
          },
          {
            "kind": "yours",
            "text": "The CRM frontend's axios interceptor does exactly this refresh-on-401 flow. The LMS supports Google and Apple sign-in and signs app requests with HMAC."
          }
        ],
        "exercise": "Why is successful authentication insufficient for reading a particular invoice?",
        "answer": "The service must also authorize access to that invoice for the authenticated principal."
      },
      {
        "title": "Real-time communication",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Ways for the server to get fresh data to clients:\n- **Polling:** ask every N seconds. Simple; wasteful and laggy.\n- **Long polling:** request stays open until there's news. Better, still heavy.\n- **Server-Sent Events (SSE):** one-way stream server → client over HTTP. Great for notifications and progress.\n- **WebSockets:** two-way, always open. Chat, live classes, collaborative editing."
          },
          {
            "kind": "why",
            "text": "Picking the simplest one that fits saves a lot of complexity. A dashboard refreshed every 30 s doesn't need WebSockets."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "// SSE in Express\napp.get(\"/events\", (req, res) => {\n  res.set({ \"Content-Type\": \"text/event-stream\", \"Cache-Control\": \"no-cache\" });\n  const send = (data: unknown) => res.write(`data: ${JSON.stringify(data)}\\n\\n`);\n  const off = bus.on(\"lead:new\", send);\n  req.on(\"close\", off);\n});\n// browser: new EventSource(\"/events\").onmessage = e => console.log(JSON.parse(e.data));"
          }
        ],
        "exercise": "What makes server-sent events suitable for a read-only update stream?",
        "answer": "A persistent server-to-client stream is sufficient when the client does not need a bidirectional message channel."
      },
      {
        "title": "Object storage",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Services like **Amazon S3** store files (\"objects\") by key, with practically unlimited space, high durability and pay-per-use."
          },
          {
            "kind": "why",
            "text": "App servers stay stateless and small; files survive server replacement."
          },
          {
            "kind": "how",
            "text": "**Pre-signed URLs**: your server creates a short-lived signed URL, and the browser uploads or downloads directly from S3, so big files never pass through your backend."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "import { PutObjectCommand, S3Client } from \"@aws-sdk/client-s3\";\nimport { getSignedUrl } from \"@aws-sdk/s3-request-presigner\";\n\nconst url = await getSignedUrl(\n  s3,\n  new PutObjectCommand({ Bucket: \"crm-uploads\", Key: `receipts/${leadId}.pdf`, ContentType: \"application/pdf\" }),\n  { expiresIn: 300 }\n);\n// send url to the browser → browser does PUT url with the file"
          },
          {
            "kind": "yours",
            "text": "The CRM uses `@aws-sdk/client-s3` and `s3-request-presigner`: this exact pattern."
          }
        ],
        "exercise": "Why use a short-lived signed download URL for a private object?",
        "answer": "It can grant limited, time-bound access without exposing permanent storage credentials."
      },
      {
        "title": "Observability: logs, metrics and traces",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Knowing what your system is doing in production.\n- **Logs:** individual events (\"payment 812 failed: card declined\"). Make them structured (JSON) with a request id.\n- **Metrics:** numbers over time (requests/sec, error rate, p99 latency, queue length, CPU).\n- **Traces:** one request followed across services, with time spent in each.\n- **Alerts:** notify a human when a metric crosses a threshold that matters to users."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "logger.info({ requestId, userId, route: \"/payments\", ms: 182, status: 201 }, \"payment created\");"
          },
          {
            "kind": "how",
            "text": "Start with the four **golden signals**: latency, traffic, errors, saturation. Alert on user-facing symptoms (\"error rate > 2% for 5 min\"), not on every CPU spike."
          }
        ],
        "exercise": "Which signal best reconstructs a slow request across several services?",
        "answer": "A distributed trace links spans; correlated logs and metrics provide additional context."
      },
      {
        "title": "Consistent hashing",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "A way to map keys to servers so that adding or removing a server moves only a small share of keys. Servers and keys are placed on a ring by hash; each key belongs to the next server clockwise."
          },
          {
            "kind": "why",
            "text": "With plain `hash(key) % N`, changing N from 4 to 5 remaps about 80% of keys, so a cache cluster would suddenly miss almost everything."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "            ┌──── server A ────┐\n     key k1 ●                  ● server B\n            │      hash ring    │\n   server D ●                  ● key k2 → goes to next server clockwise\n            └──── server C ────┘\nAdd server E between A and B → only keys in that arc move from B to E."
          },
          {
            "kind": "how",
            "text": "Real systems give each server many **virtual nodes** on the ring so load spreads evenly. Used in distributed caches, Cassandra, DynamoDB, load balancers."
          }
        ],
        "exercise": "What is the attraction of consistent hashing when servers are added?",
        "answer": "It can limit how many keys need reassignment compared with a simple modulo scheme."
      },
      {
        "title": "Distributed transactions and sagas",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "When one business action spans several services or databases, you can't use one DB transaction. Options:\n- **Two-phase commit (2PC):** a coordinator asks all to \"prepare\", then \"commit\". Correct but slow and fragile; rare in web apps.\n- **Saga:** a sequence of local transactions; if a step fails, run **compensating** actions to undo earlier steps."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "Enroll saga\n  1. CRM: create enrollment (PENDING)          compensate: cancel enrollment\n  2. Payments: capture ₹49,999                 compensate: refund\n  3. LMS: grant course access                  compensate: revoke access\n  4. CMS: add to batch channel                 compensate: remove from channel\n  5. CRM: mark enrollment ACTIVE\n  If step 3 fails → refund (2) → cancel (1) → tell the user"
          },
          {
            "kind": "why",
            "text": "Keeps data across systems consistent without one giant lock."
          }
        ],
        "exercise": "A paid order cannot be fulfilled after a downstream failure. What is a saga compensation?",
        "answer": "A domain action such as releasing inventory or issuing a refund offsets an already committed step."
      },
      {
        "title": "The outbox pattern",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "To reliably \"save data **and** publish an event\", write the event into an **outbox table in the same database transaction** as the data. A separate relay process reads the outbox and publishes events, marking them sent."
          },
          {
            "kind": "why",
            "text": "Without it, the app can save the data and crash before publishing (event lost), or publish and then fail to save (phantom event)."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "await prisma.$transaction(async (tx) => {\n  const msg = await tx.message.create({ data: { channelId, senderId, content } });\n  await tx.outbox.create({ data: { type: \"message.created\", payload: msg } });   // same transaction\n});\n\n// relay (runs continuously)\nsetInterval(async () => {\n  const events = await prisma.outbox.findMany({ where: { sentAt: null }, take: 100, orderBy: { id: \"asc\" } });\n  for (const e of events) {\n    await publish(e.type, e.payload);                       // may run twice → consumers must be idempotent\n    await prisma.outbox.update({ where: { id: e.id }, data: { sentAt: new Date() } });\n  }\n}, 500);"
          },
          {
            "kind": "yours",
            "text": "The CMS backend has `services/outbox.service.ts` and starts an outbox relay at boot: this pattern, used for message events."
          }
        ],
        "exercise": "Why insert an outbox record in the same database transaction as the business change?",
        "answer": "It prevents committing state without recording the corresponding event for later publication."
      },
      {
        "title": "Event sourcing and CQRS",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**Event sourcing** stores every change as an immutable event (`LeadCreated`, `LeadCalled`, `LeadEnrolled`) and computes current state by replaying them. **CQRS** (Command Query Responsibility Segregation) uses separate models for writing (commands) and reading (queries), often with read-optimised copies."
          },
          {
            "kind": "why",
            "text": "Complete audit history and the ability to rebuild views; read models tuned for each screen. The cost is much more complexity, so use it only where history is the product (ledgers, audit trails)."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "events:  LeadCreated(812) → LeadAssigned(812, agent=7) → LeadCalled(812) → LeadEnrolled(812, batch=b-123)\nstate:   replay → { id: 812, agent: 7, status: ENROLLED, batch: b-123 }\nread model \"agent_dashboard\": updated by each event, queried directly by the dashboard"
          }
        ],
        "exercise": "What would rebuilding a read model from an event log require?",
        "answer": "Replay the relevant events in the correct order with deterministic handlers and a defined starting state."
      },
      {
        "title": "Consensus and leader election",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "How several servers agree on one value (who is the leader, what's the latest committed log entry) even if some crash. **Raft** is the most readable algorithm: servers elect a leader by majority vote; the leader replicates a log; an entry is committed once a **majority** has it."
          },
          {
            "kind": "why",
            "text": "Underpins etcd (Kubernetes), Consul, database failover, distributed locks. You'll rarely implement it, but you'll rely on systems that do."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "5 servers → majority = 3 → the cluster keeps working with up to 2 failed servers\nLeader dies → followers time out → one becomes candidate → wins 3 votes → new leader"
          },
          {
            "kind": "how",
            "text": "In app code, the practical version is \"only one instance should run this cron job\": use a database lock or a Redis lock with expiry, so duplicate servers don't send the same reminder twice."
          }
        ],
        "exercise": "Why must a leader-election algorithm handle network partitions?",
        "answer": "Nodes can disagree about reachability. Coordination must prevent conflicting authoritative writes."
      },
      {
        "title": "Cache invalidation strategies",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Ways to keep caches correct:\n- **TTL:** entries expire after N seconds. Simple; staleness bounded by N.\n- **Cache-aside + delete on write:** update DB, then delete the cache key.\n- **Write-through:** write to cache and DB together.\n- **Write-back:** write to cache, flush to DB later (fast, risk of loss).\n- **Versioned keys:** `course:42:v7`; bump the version on change."
          },
          {
            "kind": "why",
            "text": "\"There are only two hard things in computer science: cache invalidation and naming things.\" Stale permissions or prices cause real incidents."
          },
          {
            "kind": "mistake",
            "text": "**Cache stampede**: a hot key expires and 1,000 requests hit the DB at once. Fixes: a lock so one request refills it, random jitter on TTLs, or refreshing before expiry."
          }
        ],
        "exercise": "Which stale-read window can remain with a TTL-only cache?",
        "answer": "A value may stay stale from an update until its cached copy expires."
      },
      {
        "title": "Resilience: timeouts, retries and circuit breakers",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Patterns that stop one slow or failing dependency from taking everything down.\n- **Timeouts** on every network call.\n- **Retries** with **exponential backoff and jitter** (wait 0.2s, 0.4s, 0.8s… plus randomness), only for safe/idempotent operations.\n- **Circuit breaker:** after many failures, stop calling the dependency for a while and fail fast (or use a fallback), then test it again.\n- **Bulkheads:** separate pools so one slow dependency can't use up all connections."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "async function withRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {\n  for (let i = 0; ; i++) {\n    try { return await fn(); }\n    catch (err) {\n      if (i >= tries - 1) throw err;\n      const delay = 200 * 2 ** i + Math.random() * 100;\n      await new Promise(r => setTimeout(r, delay));\n    }\n  }\n}\nconst lms = await withRetry(() => axios.get(`${LMS_URL}/batches/${id}`, { timeout: 3000 }));"
          },
          {
            "kind": "mistake",
            "text": "Retrying immediately and forever. When a service is struggling, synchronized retries from every client finish it off."
          }
        ],
        "exercise": "When can automatic retries make an outage worse?",
        "answer": "Unbounded or synchronized retries add load. Bound attempts, use backoff and apply timeouts."
      },
      {
        "title": "Backpressure and load shedding",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "**Backpressure** means a slow consumer signals producers to slow down (bounded queues, stream `drain`). **Load shedding** means deliberately rejecting some requests (`503`) when overloaded, so the rest still succeed."
          },
          {
            "kind": "why",
            "text": "A system at 120% capacity that accepts everything gets slower for everyone until it collapses. Rejecting 20% keeps 80% working."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "Queue length > 10,000 → stop accepting low-priority jobs (analytics), keep payments and logins\nCPU > 90% for 1 min   → return 503 + Retry-After for report exports"
          }
        ],
        "exercise": "What should a producer do when a consumer cannot keep up?",
        "answer": "Respect capacity signals, bound queues and define an overload policy such as rejection or load shedding."
      },
      {
        "title": "Search systems",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Full-text search uses an **inverted index**: a map from each word to the documents that contain it, plus relevance scoring (BM25). Elasticsearch/OpenSearch, Meilisearch and Typesense are search engines; Postgres has built-in full-text search for smaller needs."
          },
          {
            "kind": "why",
            "text": "`LIKE '%term%'` can't use normal indexes, doesn't rank results and doesn't handle typos or word forms."
          },
          {
            "kind": "code",
            "lang": "sql",
            "text": "-- PostgreSQL full-text search\nALTER TABLE courses ADD COLUMN search tsvector\n  GENERATED ALWAYS AS (to_tsvector('english', name || ' ' || coalesce(description, ''))) STORED;\nCREATE INDEX idx_courses_search ON courses USING GIN (search);\n\nSELECT name FROM courses\nWHERE search @@ websearch_to_tsquery('english', 'react node')\nORDER BY ts_rank(search, websearch_to_tsquery('english', 'react node')) DESC;"
          },
          {
            "kind": "how",
            "text": "Search indexes are usually **eventually consistent** copies of the main database, updated from events."
          }
        ],
        "exercise": "Why can a newly saved record be missing briefly from search results?",
        "answer": "The search index may update asynchronously after the primary database transaction."
      },
      {
        "title": "Multi-region and disaster recovery",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Running in more than one geographic region so a whole data-centre outage doesn't take you down. Two key targets: **RPO** (how much data you can afford to lose) and **RTO** (how long you can afford to be down).\n- **Backup & restore:** cheapest, hours of downtime.\n- **Warm standby:** a smaller copy running in another region, scaled up on failover.\n- **Active–active:** both regions serve traffic; hardest (data conflicts)."
          },
          {
            "kind": "why",
            "text": "Decide based on business cost of downtime. Most products start with backups tested regularly plus a documented restore runbook."
          }
        ],
        "exercise": "Distinguish RPO from RTO for a regional outage.",
        "answer": "RPO expresses tolerable data loss in time; RTO expresses the target time to restore service."
      },
      {
        "title": "Security by design",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Building security into the architecture, not bolting it on.\n- **Least privilege:** each service and person gets only the access it needs.\n- **Zero trust:** don't trust the internal network; authenticate every call.\n- **Secrets management:** keys in a secrets manager or environment, never in code; rotate them.\n- **Defence in depth:** validation, auth, rate limits, encryption in transit (TLS) and at rest.\n- **Audit logs:** who did what, when.\n- **Request signing (HMAC):** both sides share a secret; the sender signs method + path + body + timestamp; the receiver recomputes and compares, and rejects old timestamps (stops replays)."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "import crypto from \"node:crypto\";\nconst ts = Date.now().toString();\nconst sig = crypto.createHmac(\"sha256\", SECRET).update(`${ts}.POST./enroll.${body}`).digest(\"hex\");\n// headers: X-Timestamp: ts, X-Signature: sig"
          },
          {
            "kind": "yours",
            "text": "The LMS frontend signs requests with HMAC, the CRM's internal routes check an internal auth guard, and the CRM has an `audit` module."
          }
        ],
        "exercise": "Where must a service verify an incoming request’s authorization?",
        "answer": "At the trusted server boundary, against the requested action and resource."
      },
      {
        "title": "Design walkthrough: URL shortener",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "A classic practice problem that uses most basics: turn a long URL into `ax.link/k3Xp9`."
          },
          {
            "kind": "how",
            "text": "Follow the same steps for any design:\n- **Requirements:** create short link; redirect fast; links never collide; optional expiry and click counts. Scale: 1M new links/month, 100M redirects/month (read-heavy, 100:1).\n- **Estimates:** ~40 redirects/s average, ~400 peak; 12M links/year × 500 B ≈ 6 GB/year. Small.\n- **API:** `POST /links {url}` → `{code}`; `GET /:code` → `301/302` redirect.\n- **ID generation:** auto-increment id → base62 (`0-9a-zA-Z`); 7 characters = 3.5 trillion codes.\n- **Storage:** `links(code PK, url, created_at, expires_at)` in Postgres.\n- **Read path:** CDN/edge → cache (Redis, code → url) → DB on miss. 99% served from cache.\n- **Analytics:** don't update a counter in the redirect path; push click events to a queue and aggregate later."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "const ALPHABET = \"0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ\";\nfunction toBase62(n: number) {\n  let s = \"\";\n  do { s = ALPHABET[n % 62] + s; n = Math.floor(n / 62); } while (n > 0);\n  return s;\n}\ntoBase62(125_000_000);   // \"8sPgu\""
          }
        ],
        "exercise": "Design the critical read path of a URL shortener.",
        "answer": "Resolve the short key from cache or storage and redirect; define behavior for missing or expired keys."
      },
      {
        "title": "Design walkthrough: a chat system",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Designing something like the CMS: channels per batch, DMs, read receipts, push notifications."
          },
          {
            "kind": "how",
            "text": "\n- **Requirements:** send/receive in real time; history with infinite scroll; unread counts; delivered/read ticks; push when offline; moderation.\n- **Connections:** WebSocket servers (Socket.IO) behind a load balancer with sticky sessions; a Redis adapter (pub/sub) relays events between servers.\n- **Send path:** client → `POST /messages` (or socket event) → validate + check membership → DB transaction (message + per-channel sequence number + recipients + outbox row) → relay publishes → every server emits to the channel room → offline users get FCM push.\n- **Ordering:** a per-channel sequence number, not timestamps (clocks differ between servers).\n- **History:** cursor pagination by sequence number with index `(channel_id, seq_id DESC)`.\n- **Receipts:** clients emit \"delivered\"/\"read\" with message ids; store per user, update counters; batch these updates, they are very frequent.\n- **Scale points:** fan-out to huge channels (send to the room once, not per user), presence in Redis with TTLs, rate limits per user, retention job to purge old deleted messages."
          },
          {
            "kind": "yours",
            "text": "This is close to how the CMS works: `seq_id` per channel with a unique index, outbox relay, Redis adapter, FCM push, receipt counters on each message, and a purge job for deleted messages."
          }
        ],
        "exercise": "An offline chat recipient reconnects. What state enables recovery of missed messages?",
        "answer": "Durably store messages with stable identifiers and retrieve those following the recipient’s acknowledged position."
      }
    ]
  },
  {
    "slug": "engineering",
    "title": "Engineering Practices",
    "description": "The habits that turn code that works into code a team can trust, change and run in production.",
    "topics": [
      {
        "title": "Clean code",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Code written so the next reader understands it quickly.\n- **Names say what, not how:** `unpaidInvoices`, not `list2`; `isEligibleForRefund()`, not `check()`.\n- **Small functions** that do one thing.\n- **No magic numbers:** `MIN_ATTENDANCE_PERCENT = 75`, not `75` scattered around.\n- **Early returns** instead of deep nesting.\n- **Delete dead code**; git remembers it."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "// before\nfunction p(l) {\n  if (l) { if (l.s === 3) { if (Date.now() - l.d < 604800000) { return true; } } }\n  return false;\n}\n\n// after\nconst ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;\nfunction isRecentlyEnrolled(lead: Lead): boolean {\n  if (!lead || lead.status !== LeadStatus.ENROLLED) return false;\n  return Date.now() - lead.enrolledAt.getTime() < ONE_WEEK_MS;\n}"
          },
          {
            "kind": "tip",
            "text": "Comments should explain **why** (a business rule, a workaround), because the code already says what."
          }
        ],
        "exercise": "What makes a function name useful during debugging?",
        "answer": "It describes the domain action or returned value clearly enough to predict the function’s purpose."
      },
      {
        "title": "Reading other people's code",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "A method for understanding an unfamiliar codebase without reading every file."
          },
          {
            "kind": "how",
            "text": "\n- Read the README and any architecture docs.\n- Find the **entry point** (`main.ts`, `index.ts`, `App.tsx`) and the **routes** list.\n- Pick **one feature** and trace it end to end: button → API call → route → service → database.\n- Use editor navigation: Ctrl+Click (go to definition), Shift+F12 (find all references), Ctrl+Shift+F (search everywhere).\n- Read the **tests** for a module: they show how it's meant to be used.\n- Use `git log -p <file>` and `git blame` to see why lines were written.\n- Write down what you learn as you go."
          },
          {
            "kind": "tip",
            "text": "Don't try to understand everything. Understand the path you need, deeply."
          }
        ],
        "exercise": "How would you trace unfamiliar code without reading the entire repository first?",
        "answer": "Start at a concrete entry point and follow one real input through its calls and data changes."
      },
      {
        "title": "Code review basics",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Reading a teammate's change before it merges, to catch bugs, share knowledge and keep the codebase consistent."
          },
          {
            "kind": "how",
            "text": "A checklist, roughly in order of importance:\n- **Purpose:** does the change do what the PR says? Is it the right approach?\n- **Correctness:** edge cases: empty lists, `null`, zero, duplicates, time zones, concurrent requests.\n- **Security:** permission checks on new routes, input validation, no secrets, no SQL built from strings.\n- **Data:** migrations safe? Backwards compatible with running code?\n- **Errors:** failures handled and logged, not swallowed?\n- **Tests:** new logic tested?\n- **Readability:** names, size, duplication."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "✗ \"This is wrong.\"\n✓ \"If `batchId` is undefined here, this query returns every batch. Should we return 400 instead?\"\n✓ \"Question: why do we retry this 3 times? Is the underlying data inconsistent?\"\n✓ \"Nit: could rename `d` to `enrolledAt`.\" (nit = small, optional)"
          },
          {
            "kind": "tip",
            "text": "Ask questions rather than give orders. You learn more, and the author explains their reasoning."
          }
        ],
        "exercise": "In a review, which comment is more actionable than “this is wrong”?",
        "answer": "Describe the failing scenario, its consequence and a concrete change or test."
      },
      {
        "title": "Commits and pull requests",
        "level": 1,
        "parts": [
          {
            "kind": "what",
            "text": "Small, focused commits with clear messages, grouped into a PR with a description a reviewer can follow."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "Commit message:\n  Fix lead filter ignoring status on page 2\n\n  The status param was dropped when building the next-page URL,\n  so page 2 showed all leads. Pass all active filters through.\n\nPR description:\n  ## What\n  Pagination keeps the status filter.\n  ## Why\n  Sales saw unfiltered leads after page 1 (reported by Ops).\n  ## How to test\n  1. Filter leads by \"Called\". 2. Go to page 2. 3. All rows show \"Called\".\n  ## Risk\n  Low, frontend only."
          },
          {
            "kind": "mistake",
            "text": "One giant PR mixing a feature, a refactor and formatting changes. Nobody can review it properly. Split them."
          }
        ],
        "exercise": "Why keep a commit focused on one logical change?",
        "answer": "It makes review, investigation and reversal easier."
      },
      {
        "title": "The testing pyramid",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Three layers of automated tests:\n- **Unit** (many, fast): one function or class, dependencies faked.\n- **Integration** (some): several parts together, such as an API route with a real test database.\n- **End-to-end** (few, slow): a real browser clicking through the real app (Playwright, Cypress)."
          },
          {
            "kind": "why",
            "text": "Fast unit tests catch most logic bugs in seconds; a few E2E tests make sure the critical journeys (login, enroll, pay) actually work."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "// unit test (Vitest/Jest)\nimport { describe, it, expect } from \"vitest\";\nimport { isEligibleForCertificate } from \"./certificates\";\n\ndescribe(\"isEligibleForCertificate\", () => {\n  it(\"needs 75% attendance\", () => {\n    expect(isEligibleForCertificate({ attended: 30, total: 40 })).toBe(true);   // 75%\n    expect(isEligibleForCertificate({ attended: 29, total: 40 })).toBe(false);\n  });\n  it(\"handles a batch with no classes\", () => {\n    expect(isEligibleForCertificate({ attended: 0, total: 0 })).toBe(false);\n  });\n});"
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "// end-to-end (Playwright)\ntest(\"learner can log in and see their batch\", async ({ page }) => {\n  await page.goto(\"/login\");\n  await page.getByLabel(\"Email\").fill(\"test@example.com\");\n  await page.getByLabel(\"Password\").fill(process.env.TEST_PASSWORD!);\n  await page.getByRole(\"button\", { name: \"Log in\" }).click();\n  await expect(page.getByText(\"Full Stack March\")).toBeVisible();\n});"
          },
          {
            "kind": "tip",
            "text": "When you fix a bug, first write a test that fails because of it. Then fix. The bug can never silently return."
          }
        ],
        "exercise": "Which tests would you use for a calculation and for a full checkout journey?",
        "answer": "Use fast unit tests for the calculation and a small number of end-to-end checks for the full journey."
      },
      {
        "title": "Web security: the OWASP Top 10",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "The most common serious web vulnerabilities, and the standard defences.\n- **Injection (SQL):** attacker input becomes part of a query. Defence: parameterised queries / ORM, never string concatenation.\n- **XSS:** attacker input becomes script in someone's page. Defence: frameworks escape by default; never use `innerHTML` / `dangerouslySetInnerHTML` with user data.\n- **Broken access control:** user A can read user B's data by changing an id in the URL. Defence: check ownership/permission on **every** request, server side.\n- **Broken authentication:** weak passwords, no rate limit, tokens that never expire. Defence: bcrypt, rate limiting, short-lived tokens, MFA.\n- **CSRF:** another site makes the user's browser send a request with their cookies. Defence: `SameSite` cookies, CSRF tokens.\n- **Sensitive data exposure:** secrets in code, passwords in logs, no HTTPS.\n- **Vulnerable dependencies:** run `npm audit`, keep packages updated."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "// Parameterized search\nawait db.query(\"SELECT * FROM leads WHERE name = $1\", [search]);\n\n// Check invoice ownership\napp.get(\"/invoices/:id\", auth, async (req, res) => {\n  const inv = await getInvoice(req.params.id);\n  if (!inv || inv.customerId !== req.user.id) return res.status(404).end();\n  res.json(inv);\n});"
          },
          {
            "kind": "yours",
            "text": "The CMS has a `csrf` middleware; the CRM checks permissions per route with `FeaturesGuard`."
          }
        ],
        "exercise": "A handler reads an invoice for a signed-in user. Which two server-side checks belong in the implementation?",
        "answer": "Authenticate the caller and verify ownership or another applicable permission for the specific invoice."
      },
      {
        "title": "Docker",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**Docker** packages an app with everything it needs (runtime, libraries, config) into an **image**. A running image is a **container**. **docker-compose** runs several containers together (app + database + Redis)."
          },
          {
            "kind": "why",
            "text": "\"Works on my machine\" becomes \"works on every machine\": dev, CI and production run the same image."
          },
          {
            "kind": "code",
            "lang": "dockerfile",
            "text": "# Dockerfile\nFROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY dist ./dist\nENV NODE_ENV=production\nEXPOSE 3000\nCMD [\"node\", \"dist/main.js\"]"
          },
          {
            "kind": "code",
            "lang": "yaml",
            "text": "# docker-compose.yml\nservices:\n  api:\n    build: .\n    ports: [\"3000:3000\"]\n    env_file: .env\n    depends_on: [db, redis]\n  db:\n    image: postgres:16\n    environment: { POSTGRES_PASSWORD: dev }\n    volumes: [\"pgdata:/var/lib/postgresql/data\"]\n  redis:\n    image: redis:7\nvolumes:\n  pgdata:"
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "docker compose up -d        # start everything in the background\ndocker compose logs -f api  # follow the app's logs\ndocker compose down         # stop"
          },
          {
            "kind": "yours",
            "text": "The LMS backend runs in Docker in production, and the CRM repo has `docker-compose.dev.yml` for local databases."
          }
        ],
        "exercise": "Why pin a runtime image and copy dependency manifests before application files?",
        "answer": "A defined runtime improves reproducibility; ordering layers can allow dependency cache reuse."
      },
      {
        "title": "CI/CD with GitHub Actions",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**Continuous Integration**: every push automatically installs, lints, type-checks and tests the code. **Continuous Delivery/Deployment**: passing code on the main branch is automatically deployed."
          },
          {
            "kind": "why",
            "text": "Broken code is caught minutes after it's pushed, not by users."
          },
          {
            "kind": "code",
            "lang": "yaml",
            "text": "# .github/workflows/ci.yml\nname: CI\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with: { node-version: 20, cache: npm }\n      - run: npm ci\n      - run: npm run lint\n      - run: npx tsc --noEmit\n      - run: npm test"
          },
          {
            "kind": "yours",
            "text": "The LMS backend has a workflow that deploys production on every push to `main`. That's why changes go through branches and reviewed PRs."
          }
        ],
        "exercise": "Which jobs should run before a new build is released?",
        "answer": "Use the project’s required checks, such as tests and a successful build, before the authorized release step."
      },
      {
        "title": "Logging and error tracking",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "**Logs** record what happened; **error tracking** (Sentry and similar) groups exceptions, shows the stack trace, the user and the release, and alerts you."
          },
          {
            "kind": "how",
            "text": "Good logs are **structured** (JSON fields), include a **request id** to follow one request, use **levels** (`debug` < `info` < `warn` < `error`), and never contain passwords, tokens or full card numbers."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "logger.info({ requestId, userId, leadId, ms: 42 }, \"lead assigned\");\nlogger.warn({ requestId, provider: \"zoom\", status: 429 }, \"zoom rate limited, retrying\");\nlogger.error({ requestId, err }, \"payment webhook failed\");"
          },
          {
            "kind": "mistake",
            "text": "`console.log(\"here\")`, `console.log(data)` everywhere. Useless in production and may leak personal data."
          }
        ],
        "exercise": "How can logs help investigate failures without exposing secrets?",
        "answer": "Record structured context and a correlation ID while excluding credentials and sensitive payload fields."
      },
      {
        "title": "Accessibility testing",
        "level": 2,
        "parts": [
          {
            "kind": "what",
            "text": "Checking that people using keyboards, screen readers or zoom can use the app."
          },
          {
            "kind": "how",
            "text": "\n- Automated: Lighthouse (Chrome DevTools) and axe DevTools find missing labels, low contrast and bad headings.\n- Manual: navigate with Tab only; zoom to 200%; try a screen reader (NVDA on Windows, VoiceOver on Mac) on key flows.\n- In tests: query by role and label (`getByRole(\"button\", { name: \"Save\" })`), which fails if the UI isn't accessible."
          },
          {
            "kind": "tip",
            "text": "Automated tools catch roughly a third of issues. The keyboard test catches many of the rest in five minutes."
          }
        ],
        "exercise": "An automated accessibility scan reports no errors. Which manual checks still matter?",
        "answer": "Try keyboard navigation, visible focus, accessible names and meaningful announcements with assistive technology."
      },
      {
        "title": "Architecture styles",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Ways to structure a whole system.\n- **Monolith:** one deployable app. Simple to build, test and deploy. Can become tangled.\n- **Modular monolith:** one app, but strict modules with clear boundaries and APIs between them. Usually the best starting point.\n- **Microservices:** many small services, each with its own database, deployed independently. Teams move independently, but you pay in network calls, distributed data, and operational complexity.\n- **Event-driven:** services communicate mostly through events/queues."
          },
          {
            "kind": "why",
            "text": "Choose based on team size and needs, not fashion. Microservices solve organisational scaling problems; they don't make a small team faster."
          },
          {
            "kind": "yours",
            "text": "AcceleratorX is a few connected services (CRM, LMS, CMS, website backend), each a monolith with modules, sharing some data through `master_db` and internal APIs."
          }
        ],
        "exercise": "What would justify splitting a module into an independently deployed service?",
        "answer": "A clear boundary with an operational or scaling benefit that outweighs distributed-system complexity."
      },
      {
        "title": "Domain-driven design basics",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Organising code around the **business domain** and its language.\n- **Ubiquitous language:** code uses the same words as the business: `Batch`, `Enrollment`, `Lead`, `Disposition`.\n- **Bounded contexts:** a word can mean different things in different areas (\"Customer\" in sales vs in billing); each context owns its own model.\n- **Entities** (have identity: a Lead), **value objects** (defined by value: a Money amount, a PhoneNumber), **aggregates** (a cluster changed together through one root: an Order and its lines)."
          },
          {
            "kind": "why",
            "text": "When code mirrors how the business talks, conversations with managers translate directly into code, and changes land in one obvious place."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "class PhoneNumber {                              // value object: validated once, used everywhere\n  private constructor(readonly value: string) {}\n  static parse(raw: string): PhoneNumber {\n    const digits = raw.replace(/\\D/g, \"\").slice(-10);\n    if (digits.length !== 10) throw new Error(\"Invalid phone\");\n    return new PhoneNumber(digits);\n  }\n}"
          }
        ],
        "exercise": "Why can two bounded contexts use different definitions of the same term?",
        "answer": "Each context models the term for its own domain rules and responsibilities."
      },
      {
        "title": "Refactoring safely",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Changing the structure of code without changing what it does."
          },
          {
            "kind": "how",
            "text": "\n- Make sure tests cover the behaviour first (add them if missing).\n- Change in **small steps**, running tests after each.\n- Separate refactoring commits from behaviour changes.\n- Common moves: extract function, rename, move to the right module, replace conditionals with a lookup table, remove duplication.\n- For risky changes in production systems: **strangler pattern** (build the new path beside the old, move traffic gradually) and **feature flags** (turn new code on for some users first)."
          },
          {
            "kind": "code",
            "lang": "ts",
            "text": "// replace a growing if/else chain with a lookup table\nconst STATUS_COLOR: Record<LeadStatus, string> = {\n  NEW: \"blue\", CALLED: \"amber\", ENROLLED: \"green\", LOST: \"gray\",\n};\nconst color = STATUS_COLOR[lead.status] ?? \"gray\";"
          }
        ],
        "exercise": "How would you change internal structure while preserving external behavior?",
        "answer": "Capture existing behavior with focused checks, make small changes and rerun them at each step."
      },
      {
        "title": "Performance engineering and load testing",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Measuring how a system behaves under realistic load, finding the bottleneck, fixing it, measuring again."
          },
          {
            "kind": "code",
            "lang": "js",
            "text": "// k6 load test: 50 virtual users for 1 minute\nimport http from \"k6/http\";\nimport { check, sleep } from \"k6\";\nexport const options = { vus: 50, duration: \"1m\", thresholds: { http_req_duration: [\"p(95)<500\"] } };\nexport default function () {\n  const res = http.get(\"https://staging.example.com/api/leads?page=1\");\n  check(res, { \"status 200\": (r) => r.status === 200 });\n  sleep(1);\n}"
          },
          {
            "kind": "how",
            "text": "Typical order of fixes: add the missing index → remove N+1 queries → cache hot reads → paginate/limit payloads → move slow work to background jobs → scale out."
          },
          {
            "kind": "mistake",
            "text": "Load testing production, or optimising without measuring first."
          }
        ],
        "exercise": "Which measurements are needed before claiming an optimization helped?",
        "answer": "Use the same representative workload and compare baseline and revised latency, throughput and errors."
      },
      {
        "title": "Cloud basics",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Renting computing from a provider (AWS, Google Cloud, Azure) instead of owning servers. Core building blocks:\n- **Compute:** virtual machines (EC2), containers (ECS, Cloud Run, Kubernetes), functions (Lambda).\n- **Storage:** object (S3), block disks, managed databases (RDS, Cloud SQL).\n- **Networking:** VPCs, subnets, security groups (firewalls), load balancers, DNS.\n- **IAM:** who (people and services) can do what to which resource."
          },
          {
            "kind": "why",
            "text": "Scale up and down on demand, managed backups and failover, global regions."
          },
          {
            "kind": "mistake",
            "text": "Over-permissive IAM (giving everything admin access) and public storage buckets: two of the most common causes of real data leaks."
          }
        ],
        "exercise": "Which cloud service category fits static uploads and which fits relational transactions?",
        "answer": "Use object storage for files and a relational database service for transactional rows."
      },
      {
        "title": "Infrastructure as code",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "Describing servers, databases, DNS and permissions in code files (Terraform, Pulumi, CloudFormation) instead of clicking in a console."
          },
          {
            "kind": "why",
            "text": "Infrastructure is reviewed in PRs, reproducible in a new region, and documented by itself."
          },
          {
            "kind": "code",
            "lang": "hcl",
            "text": "resource \"aws_s3_bucket\" \"uploads\" {\n  bucket = \"crm-uploads-prod\"\n}\n\nresource \"aws_s3_bucket_public_access_block\" \"uploads\" {\n  bucket                  = aws_s3_bucket.uploads.id\n  block_public_acls       = true\n  block_public_policy     = true\n  ignore_public_acls      = true\n  restrict_public_buckets = true\n}"
          },
          {
            "kind": "code",
            "lang": "bash",
            "text": "terraform plan     # show what would change\nterraform apply    # make it so"
          }
        ],
        "exercise": "Why review an infrastructure plan before applying it?",
        "answer": "It exposes intended resource changes, including replacements and deletions, before execution."
      },
      {
        "title": "Incident handling and postmortems",
        "level": 3,
        "parts": [
          {
            "kind": "what",
            "text": "A structured way to respond when production breaks, and to learn from it afterwards."
          },
          {
            "kind": "how",
            "text": "\n- **Detect:** alerts or user reports.\n- **Assign roles:** one incident lead coordinates; others investigate; one person updates stakeholders.\n- **Mitigate first:** roll back, switch a feature flag off, scale up. Fixing the root cause can wait until users are OK.\n- **Communicate:** regular short updates (\"Payments failing for ~20% of users since 14:05. Rolled back at 14:20, monitoring.\").\n- **Postmortem (blameless):** timeline, impact, root cause, what went well, what didn't, and action items with owners."
          },
          {
            "kind": "code",
            "lang": "text",
            "text": "Example postmortem (made-up): duplicate reminder emails\n  Impact:      ~3,000 learners got the same class reminder twice on one morning.\n  Root cause:  two server instances both ran the reminder cron job; nothing stopped the second.\n  Fix:         a database lock so only one instance runs the job; a \"sent\" flag per reminder.\n  Actions:     alert when one job runs twice (owner: backend), test with two instances in staging."
          },
          {
            "kind": "tip",
            "text": "\"Blameless\" doesn't mean nobody is responsible. It means asking \"how did the system let this happen?\" rather than \"who messed up?\", so people report problems honestly."
          }
        ],
        "exercise": "After restoring service, what makes the incident analysis actionable?",
        "answer": "Reconstruct the timeline and contributing conditions, then assign concrete follow-up measures with owners."
      }
    ]
  }
];
