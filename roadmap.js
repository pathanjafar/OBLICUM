const roadmapLevels = ['', 'Beginner', 'Intermediate', 'Advanced'];
const roadmapSymbols = {
  foundations:'⌘', html:'5', css:'CSS', javascript:'JS', typescript:'TS',
  react:'⚛', node:'N', python:'Py', databases:'SQL', 'system-design':'⇄', engineering:'{}'
};
const roadmapLabels = {what:'The concept', why:'Why it matters', how:'How it works', mistake:'Common mistake', tip:'Remember', yours:'Project example from the roadmap',cost:'Time and space complexity'};
const roadmapTracks = [];

function plainRoadmap(text) {
  return text.replace(/\*\*(.+?)\*\*/g,'$1').replace(/`([^`]+)`/g,'$1');
}
function roadmapInline(text) {
  return text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/g).map(fragment=>{
    if(fragment.startsWith('`')&&fragment.endsWith('`'))return '<code>'+escapeHtml(fragment.slice(1,-1))+'</code>';
    if(fragment.startsWith('**')&&fragment.endsWith('**'))return '<strong>'+escapeHtml(fragment.slice(2,-2))+'</strong>';
    return escapeHtml(fragment);
  }).join('');
}
function roadmapParagraphs(text) {
  let html='', list=false;
  for(const line of text.split('\n')){
    if(line.startsWith('- ')){
      if(!list)html+='<ul>';
      list=true;
      html+='<li>'+roadmapInline(line.slice(2))+'</li>';
    }else{
      if(list)html+='</ul>';
      list=false;
      if(line.trim())html+='<p>'+roadmapInline(line)+'</p>';
    }
  }
  return html+(list?'</ul>':'');
}
function roadmapMaterials(parts) {
  return parts.map(part=>part.kind==='code'?
    `<section class="source-panel"><div class="source-header"><strong>${escapeHtml(part.lang||'Example')}</strong></div>${sourceMarkup(part.text,0)}</section>`:
    `<section class="road-reading"><h3>${roadmapLabels[part.kind]}</h3>${roadmapParagraphs(part.text)}</section>`).join('');
}

// Small, self-contained previews. Server, infrastructure and shell snippets are reading examples.
const roadmapHtmlFixtures = {
  'Document structure': first => first.text,
  'Text, links and images': first => first.text,
  'Lists and tables': first => first.text,
  'Forms': first => first.text,
  'Semantic HTML': first => first.text,
  'Accessibility basics': first => first.text,
  'Meta tags and SEO': first => `${first.text}
<section style="font-family:system-ui;max-width:520px;border:1px solid #d1d5db;border-radius:8px;padding:12px">
  <div style="display:flex;gap:8px;margin-bottom:10px">
    <button type="button" id="seo-search-btn">Search result</button>
    <button type="button" id="seo-social-btn">Social card</button>
  </div>
  <div id="seo-preview" role="region" aria-live="polite"></div>
</section>
<script>
(function () {
  const title = document.title || "Untitled page";
  const desc = document.querySelector('meta[name="description"]')?.content || "";
  const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href") || "";
  const ogTitle = document.querySelector('meta[property="og:title"]')?.content || title;
  const ogDesc = document.querySelector('meta[property="og:description"]')?.content || desc;
  const ogImg = document.querySelector('meta[property="og:image"]')?.content || "";
  const box = document.querySelector("#seo-preview");
  function show(mode) {
    box.replaceChildren();
    const cite = document.createElement("div");
    cite.style.cssText = "font-size:12px;color:#0f6e63;margin-bottom:4px";
    cite.textContent = canonical || "https://example.org";
    const heading = document.createElement("div");
    heading.style.cssText = "font-weight:700;font-size:18px;color:#1a0dab;margin-bottom:4px";
    heading.textContent = mode === "social" ? ogTitle : title;
    const body = document.createElement("p");
    body.style.cssText = "margin:0;color:#4b5563;font-size:14px";
    body.textContent = mode === "social" ? ogDesc : desc;
    if (mode === "social" && ogImg) {
      const badge = document.createElement("div");
      badge.style.cssText = "margin-top:8px;padding:8px;background:#eef6fa;border-radius:6px;font-size:12px";
      badge.textContent = "Preview image: " + ogImg;
      box.append(cite, heading, body, badge);
      return;
    }
    const meta = document.createElement("div");
    meta.style.cssText = "margin-top:8px;font-size:12px;color:#6b7280";
    meta.textContent = "Title: " + title.length + " chars · Description: " + desc.length + " chars";
    box.append(cite, heading, body, meta);
  }
  document.querySelector("#seo-search-btn").onclick = () => show("search");
  document.querySelector("#seo-social-btn").onclick = () => show("social");
  show("search");
})();
<\/script>`,
  'Images and media': first => `${first.text}
<section style="font-family:system-ui;border:1px solid #d1d5db;border-radius:8px;padding:12px;margin-top:10px">
  <label>Simulated viewport width <input type="range" id="vw" min="320" max="1280" step="20" value="500"> <span id="vw-val">500px</span></label>
  <label>Device pixel ratio <select id="dpr"><option value="1">1x</option><option value="2">2x</option></select></label>
  <label><input type="checkbox" id="reserve" checked> Reserve width/height (aspect-ratio: 16/9)</label>
  <div id="media-frame" style="margin:8px 0;background:#e3f1fc;display:flex;align-items:center;justify-content:center;border-radius:6px;transition:height 150ms"></div>
  <p role="status" id="media-status" style="margin:0;font-size:14px"></p>
</section>
<script>
(function () {
  const img = document.querySelector("img");
  const vw = document.querySelector("#vw");
  const dpr = document.querySelector("#dpr");
  const reserve = document.querySelector("#reserve");
  const frame = document.querySelector("#media-frame");
  const status = document.querySelector("#media-status");
  function parseCandidates() {
    const raw = img?.getAttribute("srcset") || "hero-400.jpg 400w, hero-800.jpg 800w, hero-1600.jpg 1600w";
    return raw.split(",").map(part => {
      const [url, desc] = part.trim().split(/\\s+/);
      return { url, w: parseInt(desc, 10) || 800 };
    }).sort((a, b) => a.w - b.w);
  }
  function update() {
    const width = Number(vw.value);
    const ratio = Number(dpr.value);
    document.querySelector("#vw-val").textContent = width + "px";
    const slotPx = width <= 600 ? width : 800;
    const needed = slotPx * ratio;
    const list = parseCandidates();
    const chosen = list.find(c => c.w >= needed) || list[list.length - 1];
    frame.style.width = Math.min(width, 460) + "px";
    frame.style.height = reserve.checked ? Math.round(Math.min(width, 460) * 9 / 16) + "px" : "auto";
    frame.textContent = chosen.url + " (" + chosen.w + "w) · alt: " + (img?.alt || "");
    status.textContent = "sizes slot: " + slotPx + "px · target: " + needed + "px -> selected " + chosen.url + (reserve.checked ? " · space reserved (0 CLS)" : " · unreserved (layout may shift)");
  }
  vw.oninput = update;
  dpr.onchange = update;
  reserve.onchange = update;
  update();
})();
<\/script>`,
  'ARIA': first => `${first.text}
<script>
(function () {
  const btn = document.querySelector('[aria-controls="menu"]');
  const menu = document.querySelector('#menu');
  const status = document.querySelector('[role="status"]');
  if (!btn || !menu || !status) return;
  btn.onclick = () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    status.textContent = open ? 'Filters open' : 'Filters closed';
  };
})();
<\/script>`,
  'Loading performance': first => `${first.text}
<section style="font-family:system-ui;border:1px solid #d1d5db;border-radius:8px;padding:12px">
  <label>Script loading <select id="script-mode"><option value="blocking">blocking &lt;script&gt;</option><option value="defer" selected>&lt;script defer&gt;</option><option value="async">&lt;script async&gt;</option></select></label>
  <label><input type="checkbox" id="preload-font" checked> &lt;link rel="preload" as="font"&gt;</label>
  <label><input type="checkbox" id="eager-hero" checked> Hero image loading="eager"</label>
  <div id="timeline" role="status" style="display:grid;gap:6px;margin-top:8px"></div>
</section>
<script>
(function () {
  const mode = document.querySelector("#script-mode");
  const preload = document.querySelector("#preload-font");
  const hero = document.querySelector("#eager-hero");
  const timeline = document.querySelector("#timeline");
  const scriptEl = document.querySelector('script[src]');
  if (scriptEl) {
    mode.value = scriptEl.hasAttribute('async') ? 'async' : scriptEl.hasAttribute('defer') ? 'defer' : 'blocking';
  }
  preload.checked = Boolean(document.querySelector('link[rel="preload"]'));
  function render() {
    const rows = [
      mode.value === "blocking"
        ? "0–180ms: HTML parse PAUSED while /app.js downloads and executes"
        : mode.value === "defer"
          ? "0–90ms: HTML parses uninterrupted while /app.js downloads in parallel; runs after parse"
          : "0–110ms: /app.js downloads in parallel and interrupts HTML parse as soon as ready",
      preload.checked
        ? "10–80ms: /fonts/plex.woff2 discovered early via preload (avoids late font swap)"
        : "95–175ms: Font discovered late after CSSOM parse (visible text delay)",
      hero.checked
        ? "20–100ms: Hero image requested immediately (faster LCP)"
        : "160–240ms: Hero image deferred by loading=lazy (delays LCP)"
    ];
    timeline.replaceChildren(...rows.map(text => {
      const p = document.createElement("div");
      p.style.cssText = "padding:6px 8px;background:#eef6fa;border-radius:6px;font-size:13px";
      p.textContent = text;
      return p;
    }));
  }
  mode.onchange = render;
  preload.onchange = render;
  hero.onchange = render;
  render();
})();
<\/script>`,
  'SVG and Canvas': first => first.text,
  'Web Components': first => `<lead-badge status="new"></lead-badge>\n<lead-badge status="called"></lead-badge>\n<script>\n${first.text}\n<\/script>`
};
const roadmapCssFixtures = {
  'Adding CSS and selectors':'<main id="main"><nav class="nav"><a href="#leads">Leads</a> <a href="#batches">Batches</a></nav><h1>Leads</h1><article class="card"><p>Track every new inquiry.</p><ul class="list"><li>Asha</li><li>Ravi</li></ul><label>Filter <input placeholder="Search"></label> <button type="button">Add lead</button></article></main>',
  'The box model':'<article class="card">Inspect the card width, padding and border.</article>',
  'Units':'<div class="container"><section class="hero" style="background:#eef6fa;padding:16px;border-radius:8px"><h1>Responsive units</h1><p>Heading uses 2rem (32px), container uses 90% up to 70rem, and hero requests min-height: 60vh.</p></section></div>',
  'Colors and fonts':'<article style="padding:12px;border-radius:8px;border:1px solid #ddd"><h2>Lead status <span class="badge" style="padding:2px 8px;border-radius:999px">Active</span></h2><p>Readable body text with line-height: 1.6.</p><p class="muted">Last contacted 2 hours ago (60% opacity black).</p></article>',
  'Display: block, inline and none':'<span class="tag">HTML</span><span class="tag">CSS</span><p class="hidden">Hidden text</p>',
  'Flexbox':'<div class="toolbar"><button>Previous</button><b>April</b><button>Next</button></div>',
  'Grid':'<div class="layout"><aside>Tracks</aside><main>Current lesson</main></div>',
  'Responsive design and media queries':'<div class="layout" style="gap:12px"><aside style="padding:12px;background:#e3f1fc">Sidebar (1fr narrow, 240px at >=768px)</aside><main style="padding:12px;background:#f5f5f7">Main content</main></div>',
  'Positioning':'<article class="card" style="height:70px">Course <span class="badge">New</span></article>',
  'Specificity and the cascade':'<button class="btn" style="background:#0f6e63">Outside .btn</button> <div class="toolbar" style="display:flex;gap:8px;background:#ddd;padding:10px;margin-top:8px"><button class="btn">Inside .toolbar .btn</button><button id="save" class="btn">ID #save</button></div><p>Paragraph text: later p rule wins (black).</p>',
  'Transitions':'<button class="btn">Hover over this button</button>',
  'Tailwind CSS':`<style>
  .flex { display: flex; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .gap-4 { gap: 1rem; }
  .p-4 { padding: 1rem; }
  .rounded-lg { border-radius: 0.5rem; }
  .border { border: 1px solid #e5e7eb; }
  .bg-white { background-color: #ffffff; }
  .shadow-sm { box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06); }
  @media (min-width: 768px) { .md\\:p-6 { padding: 1.5rem; } }
  .text-lg { font-size: 1.125rem; margin: 0; }
  .font-semibold { font-weight: 600; }
  .text-gray-900 { color: #111827; }
  .px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
  .py-1\\.5 { padding-top: 0.375rem; padding-bottom: 0.375rem; }
  .rounded { border-radius: 0.25rem; }
  .bg-teal-600 { background-color: #0d9488; border: 0; cursor: pointer; }
  .text-white { color: #ffffff; }
  .hover\\:bg-teal-700:hover { background-color: #0f766e; }
</style>`,
  'Custom properties and themes':'<article class="card" style="border:1px solid #ccc;border-radius:var(--radius)"><h3>Themeable card</h3><button class="btn" type="button" style="color:#fff;border:0;padding:8px 12px" onclick="const r=document.documentElement;r.dataset.theme=r.dataset.theme===\'dark\'?\'light\':\'dark\'">Toggle dark theme</button></article>',
  'Keyframe animations':'<div class="spinner" aria-label="Loading"></div>',
  'CSS architecture':'<article class="lead-card" style="border-style:solid;border-width:2px;border-color:#cbd5e1;padding:10px;margin-bottom:8px"><span class="lead-card__name">Asha</span> — Standard</article><article class="lead-card lead-card--hot" style="border-style:solid;border-width:2px;padding:10px"><span class="lead-card__name">Ravi</span> — Hot lead</article>',
  'Container queries and cascade layers':'<div class="card-wrap" style="border:1px dashed #94a3b8;padding:10px;margin-bottom:10px"><article class="card" style="gap:10px;background:#eef6fa;padding:10px"><strong>Container &ge;500px</strong><span>Switches to 2 columns when .card-wrap is at least 500px wide.</span></article></div><button class="btn">Component .btn (8px 12px)</button> <button class="btn p-0">Utility .p-0 wins</button>',
  'Rendering performance':'<section class="long-section" style="padding:12px;border:1px solid #cbd5e1;margin-bottom:8px"><h3>Section 1 (above fold)</h3><p>Browser renders visible sections immediately.</p></section><section class="long-section" style="padding:12px;border:1px solid #cbd5e1;margin-top:900px"><h3>Off-screen section</h3><p>Skipped until scrolled near viewport; <code>contain-intrinsic-size: 800px</code> reserves height.</p></section>'
};
const roadmapChecks = {
  html: {
    'Forms': {
      label: 'Check form controls',
      checks: [
        { name: 'Label "for" matches #name input', selector: 'label[for="name"]', attr: 'for', attrEquals: 'name' },
        { name: 'Name input declares name="name"', selector: 'input#name', attr: 'name', attrEquals: 'name' },
        { name: 'Email field uses type="email"', selector: 'input[name="email"]', attr: 'type', attrEquals: 'email' },
        { name: 'Form includes submit button', selector: 'form button[type="submit"]', textIncludes: 'Save lead' }
      ]
    },
    'Accessibility basics': {
      label: 'Check accessibility',
      checks: [
        { name: 'Icon button has accessible aria-label', selector: 'button', attr: 'aria-label', attrEquals: 'Close dialog' },
        { name: 'Native button role preserved', selector: 'button', role: 'button' },
        { name: 'Image provides descriptive alt text', selector: 'img', attr: 'alt', notEquals: '' }
      ]
    },
    'ARIA': {
      label: 'Check ARIA state',
      checks: [
        { name: 'Toggle button starts with aria-expanded="false"', selector: 'button[aria-controls="menu"]', attr: 'aria-expanded', attrEquals: 'false' },
        { name: 'Clicking Filters sets aria-expanded="true"', action: 'click', selector: 'button[aria-controls="menu"]', attr: 'aria-expanded', attrEquals: 'true' },
        { name: 'Menu is revealed when expanded', selector: '#menu', attr: 'hidden', attrEquals: null },
        { name: 'Live status announces state change', selector: '[role="status"]', role: 'status', notEquals: 'Lead saved' }
      ]
    }
  },
  css: {
    'The box model': {
      label: 'Check box model',
      checks: [
        { name: '.card uses border-box sizing', selector: '.card', style: 'box-sizing', styleEquals: 'border-box' },
        { name: '.card keeps 300px outer width', selector: '.card', minWidth: 300, maxWidth: 300 }
      ]
    },
    'Flexbox': {
      label: 'Check flex layout',
      checks: [
        { name: '.toolbar uses display: flex', selector: '.toolbar', style: 'display', styleEquals: 'flex' },
        { name: 'Main axis uses space-between', selector: '.toolbar', style: 'justify-content', styleEquals: 'space-between' },
        { name: 'Cross axis aligns items center', selector: '.toolbar', style: 'align-items', styleEquals: 'center' }
      ]
    },
    'Grid': {
      label: 'Check grid layout',
      checks: [
        { name: '.layout uses display: grid', selector: '.layout', style: 'display', styleEquals: 'grid' },
        { name: 'Two columns defined on .layout', selector: '.layout', style: 'grid-template-columns', notEquals: 'none' },
        { name: 'Sidebar track stays at least 240px', selector: '.layout aside', minWidth: 240 }
      ]
    },
    'Specificity and the cascade': {
      label: 'Check cascade winners',
      checks: [
        { name: '.toolbar .btn outweighs .btn (black)', selector: '.toolbar .btn:not(#save)', style: 'color', styleEquals: '#000000' },
        { name: '#save outweighs .toolbar .btn (red)', selector: '#save', style: 'color', styleEquals: 'red' },
        { name: 'Later p declaration wins (black)', selector: 'p', style: 'color', styleEquals: 'black' }
      ]
    }
  }
};
function previewChecks(trackSlug, topicTitle) {
  const slug = String(trackSlug || '').replace(/^roadmap-/, '');
  return roadmapChecks[slug]?.[topicTitle] || null;
}
function roadmapPreview(track,topic,samples) {
  if(track.slug==='javascript'&&topic.title==='The DOM and events')return '<label>Name <input id="name"></label>\n<button id="add">Add lead</button><ul id="list"></ul>\n<script>\ndocument.querySelector("#add").onclick = () => {\n  const item = document.createElement("li");\n  item.textContent = document.querySelector("#name").value;\n  document.querySelector("#list").append(item);\n};\n<\/script>';
  const first=samples[0];
  if(!first)return '';
  if(track.slug==='html'){
    const entry=roadmapHtmlFixtures[topic.title];
    if(typeof entry==='function')return entry(first);
    return typeof entry==='string'?entry:'';
  }
  if(track.slug==='css'){
    if(topic.title==='Tailwind CSS')return roadmapCssFixtures['Tailwind CSS']+'\n'+first.text;
    const fixture=roadmapCssFixtures[topic.title];
    return fixture?'<style>\n'+first.text+'\n</style>\n'+fixture:'';
  }
  return '';
}
function roadmapLesson(track,topic,index) {
  if(topic.steps){
    if(topic.title===structureCheckpointTitle){
      topic.steps[1].animation=dsaTraces[topic.title];
      topic.steps[3].lab=pythonLab(topic.title,'def undo_two(closed):\n    return [closed.pop() for _ in range(min(2, len(closed)))]',
        'assert undo_two(["Mia", "Zoe", "Bo"]) == ["Bo", "Zoe"]\nassert undo_two(["Mia"]) == ["Mia"]\nassert undo_two([]) == []','Remove up to two items from the right of the stack.');
      topic.steps[3].body+=' Implement undo_two(closed) to return up to two reopened names, newest first.';
    }
    return {title:topic.title,section:topic.section,level:roadmapLevels[topic.level],
      introduction:topic.introduction,task:topic.exercise,steps:topic.steps};
  }
  const parts=topic.parts;
  const select=(...kinds)=>parts.filter(part=>kinds.includes(part.kind));
  const foundation=select('what');
  const context=select('why','how');
  const samples=select('code');
  const cautions=select('mistake','tip','yours','cost');
  const introduction=plainRoadmap(foundation[0].text.split('\n')[0]);
  const preview=roadmapPreview(track,topic,samples);
  const code=samples[0]?.text||topic.exercise;
  const sourceLang=samples[0]?.lang||'';
  const claim=topic.claim??roadmapMisconceptions[track.slug].split('\n')[index];
  const lab=track.slug==='python'?pythonFundamentals.get(topic.title):topicLab(track.slug,topic.title);
  const correct=(Array.from(topic.title).reduce((sum,ch)=>sum+ch.charCodeAt(0),0)%2);
  const answers=[claim,claim],feedback=[];
  answers[correct]=topic.answer;
  feedback[correct]='Correct. '+topic.answer;
  feedback[1-correct]='Revisit the proposed explanation. '+topic.answer;
  const quiz={challenge:topic.exercise,answers,correct,feedback};
  // All source sections are represented, including topics that contain several code samples.
  const unit={
    title:topic.title, section:topic.section, level:roadmapLevels[topic.level], introduction, code, sourceLang, task:topic.exercise,
    steps:[
      {kind:'Predict',heading:topic.exercise,body:'Record your first answer. You can compare it with the worked answer in Review.',code,
       prompt:'Your prediction',materials:foundation},
      {kind:'Observe',heading:'Study the example',body:context.length?'Trace the example alongside the explanation.':'Identify the relevant inputs, decisions and result in the reference material.',code,
       materials:[...context,...samples,...(!context.length&&!samples.length?foundation:[])]},
      {kind:'Compare',heading:cautions.length?'Consider the trade-offs':'Connect the example to the concept',
       body:cautions.length?'Use the roadmap notes to check the assumptions in your first answer.':topic.exercise,
       code:preview||code,materials:cautions.length?cautions:context.length?context:foundation,run:Boolean(preview)},
      {kind:'Practice',heading:lab?'Test your implementation':'Test a teammate’s claim',body:lab?'Predict what the second input will return. Run your implementation on each case, then record what you changed and why.':'A teammate says, “'+claim+'” '+(preview?'Edit the example to test the claim.':'Describe a case in which that advice gives the wrong result.')+' Record the evidence and the correction.',
       code:preview||code,edit:Boolean(preview),notes:true,lab,checks:previewChecks(track.slug,topic.title),materials:preview||lab?undefined:samples.length?samples:foundation},
      {kind:'Review',heading:'Check your reasoning',body:'Choose the explanation you would use in a code review. Compare it with your earlier prediction.',code,quiz,workedAnswer:topic.answer,materials:samples.length?samples:foundation,review:true}
    ]
  };
  if(lab&&(lab.language==='Python'||lab.language==='React'||lab.mode==='tsconfig'))unit.steps[3].body=lab.task;
  if(topic.tests){
    const [,observe,compare,practice,review]=unit.steps;
    observe.heading='Trace the Python example';
    observe.animation=dsaTraces[topic.title];
    compare.heading='Check the cost and assumptions';
    compare.body='A teammate says, “'+claim+'” Use the trace and the complexity analysis to test that claim.';
    practice.heading='Solve and check the problem';
    practice.body=topic.practice+' Run your own input, then check the supplied cases.';
    const reference=topic.practiceAnswer?'def count_pairs(items):\n    n = len(items)\n    return n * (n - 1) // 2':code;
    practice.lab=pythonLab(topic.title,reference,topic.tests,topic.answer);
    practice.materials=[{kind:'code',lang:'Python checks',text:topic.tests}];
    if(topic.practiceAnswer)review.workedAnswer+=' '+topic.practiceAnswer;
  }
  if(track.slug==='foundations'&&index===0){
    const [predict,observe,compare,practice,review]=unit.steps;
    Object.assign(predict,{heading:'What happens when you open /leads?',body:'Predict the first three events and the evidence you would expect if the server received the request.'});
    Object.assign(observe,{heading:'Trace a successful GET /leads',body:'Read the simulated browser trace in order. Find the first HTTP line and the response body.',trace:'success'});
    Object.assign(compare,{heading:'Where did the request stop?',body:'Switch between the DNS failure and the missing route. Identify the earliest line that differs.',trace:'dns'});
    Object.assign(practice,{heading:'Which request reached the server?',body:'Compare the DNS failure with the missing route. Record the one that reached the server, cite a line of evidence and name the first thing you would inspect in each case.',trace:'missing'});
    const answer='Only the missing-route request reached the HTTP server. Its GET received HTTP 404. The DNS failure returned no address, so the browser never sent an HTTP request. Inspect the hostname or DNS record for the first failure and the registered route for the second.';
    Object.assign(review,{workedAnswer:answer,quiz:{challenge:'Which failure proves an HTTP server received the request?',answers:['DNS failure, because the browser displayed an error.','The 404 response, because a server replied to GET.','Both failures, because the user opened a URL.'],correct:1,feedback:['DNS stops before the HTTP request can be sent.',answer,'Opening a URL starts resolution. An HTTP response is the evidence of a server reply.']}});
  }
  const question=typeof predictQuestions==='undefined'?null:predictQuestions.get(track.slug)?.get(topic.title);
  if(question){
    const {code:snippet,ask,answers,correct,prints,why,file,packages,canRun}=question;
    unit.steps[0]={kind:'Predict',heading:'What will this code do?',body:'Read the code and choose before you run anything. Your first answer is kept, so you can compare it later.',
      code:snippet,file,expected:prints?.join('\n'),
      quiz:{challenge:ask,answers,correct,feedback:why,prints,packages,run:prints&&canRun!==false?predictLanguages[track.slug]:''}};
  }
  // Conceptual topics with a deterministic model get an interactive simulator on Observe.
  const simulator=typeof topicSimulator==='function'?topicSimulator(track.slug,topic.title):null;
  if(simulator&&!unit.steps[1].trace&&!unit.steps[1].animation)unit.steps[1].simulator=simulator;
  return unit;
}
for(const track of roadmapContent){
  const slug='roadmap-'+track.slug;
  const units=track.topics.map((topic,index)=>roadmapLesson(track,topic,index));
  const record={slug,title:track.title,symbol:roadmapSymbols[track.slug],ecosystem:'Full-stack roadmap',level:'Beginner–Advanced',
    description:track.description,tag:track.title,topics:units.map(u=>u.title),index:courses.length,roadmap:track};
  courses.push(record);
  roadmapTracks.push(record);
  lessons[slug]=units;
  guides[slug]=[track.description,'',track.description];
}

function roadmapTopics(c,items) {
  if(typeof renderRoadmapInlineModuleRows==='function')return renderRoadmapInlineModuleRows(c,items);
  return `<ol class="module-list">${items.map(({unit,index})=>`<li><a href="${linkTo(c,index)}"><span class="module-number">${String(index+1).padStart(2,'0')}</span><span><strong>${escapeHtml(unit.title)}</strong><small>${unit.level}</small></span><span aria-hidden="true">→</span></a></li>`).join('')}</ol>`;
}
function renderTrackOverview(c) {
  const units=lessons[c.slug];
  const next=units.findIndex((u,i)=>!completed.has(i));
  const overview=courseOverviewSectionsMarkup(c,units,{sectioned:true,groupBySection:true});
  const companion=typeof matchingCompanionCourse==='function'?matchingCompanionCourse(c.slug):null;
  document.title=c.title+' · Full-stack roadmap';
  main.innerHTML=`<div class="overview"><div class="band"><div class="trail">${backLink('Full-stack roadmap','?view=roadmap')}</div>
    ${mark(c,true)}<h1>${escapeHtml(c.title)}</h1><p class="lead">${escapeHtml(c.description)}</p>
    <div class="actions roadmap-actions"><a class="primary" href="${linkTo(c,Math.max(next,0))}">${completed.size?(next<0?'Review lessons':'Continue learning'):'Start the first lesson'}</a><a class="secondary" href="${planUrl(courseGoal(c.slug))}">Course plan</a>${bookmark(c,true)}${typeof courseShareButtonMarkup==='function'?courseShareButtonMarkup():''}</div>
    ${overview.statsHtml}</div>
    <section id="outline" class="outline outline-cards">
      <div class="outline-head" id="lessons"><h2>Track modules</h2>${overview.jumpStripHtml}</div>
      ${overview.modulesHtml}
      ${overview.howHtml}
      <dl class="facts"><div><dt>How it runs</dt><dd>${overview.runtimeHtml}</dd></div></dl>
      ${overview.nudgeHtml}
      <section class="outline-further" id="resources"><h3>Where to go next</h3><ul class="further-links">${companion?`<li><a href="${escapeHtml(linkTo(companion))}">Companion online course: ${escapeHtml(companion.title)}</a></li>`:''}<li><a href="?view=roadmap">All 11 full-stack roadmap tracks</a></li><li><a href="${planUrl(courseGoal(c.slug))}">Study plan &amp; Lead Tracker capstone</a></li><li><a href="?view=portfolio">Completion portfolio &amp; progress summary</a></li><li><a href="?view=sync">Sync progress to another device</a></li></ul></section>
    </section></div>`;
  if(typeof bindCourseShare==='function')bindCourseShare(main,typeof currentRouteSignal==='function'?currentRouteSignal():undefined);
}
function renderRoadmapIndex(){
  document.title='Full-stack developer roadmap · Orbit School';
  const totalTopics=roadmapTracks.reduce((s,t)=>s+lessons[t.slug].length,0);
  main.innerHTML=`<div class="catalog roadmap-home"><h1>Full-stack developer roadmap</h1>
    <p class="lead">${roadmapTracks.length} tracks and ${totalTopics} topics, in the order they build on each other. Work through them, or search for the one you need.</p>
    <div class="actions roadmap-actions"><a class="primary" href="?view=roadmap&amp;course=roadmap-foundations&amp;lesson=1">Start the first lesson</a><a class="secondary" href="?view=plan">Open your learning plan</a></div>
    <label class="searchbar"><span aria-hidden="true">⌕</span><input type="search" id="road-query" aria-label="Find a roadmap topic" placeholder="Find a track or topic…"></label>
    ${filterRow('road-level','Level',[['','All levels'],...roadmapLevels.slice(1).map(l=>[l.toLowerCase(),l])])}
    <p id="road-count" role="status" class="counts"></p><div id="road-tracks"></div></div>`;
  let level=roadmapLevels.find(l=>l.toLowerCase()===params.get('level'))||'';
  const search=document.querySelector('#road-query');
  search.value=params.get('q')||'';
  function display() {
    const words=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count=0,groups=0;
    const html=roadmapTracks.map((c,n)=>{
      const entries=lessons[c.slug].map((unit,index)=>({unit,index})).filter(({unit})=>{
        const text=[c.title,unit.section,unit.title,unit.introduction].join(' ').toLowerCase();
        return (!level||unit.level===level)&&words.every(w=>text.includes(w));
      });
      if(!entries.length)return '';
      count+=entries.length;groups++;
      return `<details class="road-track" ${words.length||level?'open':''}><summary><span class="module-number">${String(n+1).padStart(2,'0')}</span><strong>${escapeHtml(c.title)}</strong><small>${entries.length} ${entries.length===1?'topic':'topics'}</small></summary>
        ${typeof cardProgressMarkup==='function'?cardProgressMarkup(c.slug):''}<p>${escapeHtml(c.description)} <a href="${linkTo(c)}">Track overview</a></p>${roadmapTopics(c,entries)}</details>`;
    }).join('');
    document.querySelector('#road-tracks').innerHTML=html||'<p class="empty">No topics match your search.</p>';
    document.querySelector('#road-count').textContent=count+' '+(count===1?'topic':'topics')+' in '+groups+' '+(groups===1?'track':'tracks');
    document.querySelectorAll('[data-filter="road-level"]').forEach(b=>b.setAttribute('aria-pressed',b.value===level.toLowerCase()));
  }
  function change() {
    for(const [key,value] of [['level',level.toLowerCase()],['q',search.value]]){
      if(value)params.set(key,value);else params.delete(key);
    }
    if(typeof replaceQueryState==='function')replaceQueryState(params);
    else{
      try{history.replaceState(null,'','?'+params);}catch{history.replaceState(null,'','#filters='+encodeURIComponent(params.toString()));}
    }
    display();
  }
  search.oninput=change;
  document.querySelectorAll('[data-filter="road-level"]').forEach(b=>b.onclick=()=>{level=roadmapLevels.find(l=>l.toLowerCase()===b.value)||'';change();});
  display();
}
