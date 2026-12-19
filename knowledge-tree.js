// Adapt the same module, theory and exercise records used by the course pages.
// IDs are course-local. Editing a label never changes a node's identity.
function buildKnowledgeTree(item, changes = []) {
  const nodes = new Map();
  function add(parent, id, kind, title, explanation, code = '', href = '') {
    const node = { id, kind, title, explanation, code, href, parent, children: [] };
    if (parent) parent.children.push(node);
    nodes.set(id, node);
    return node;
  }
  const paragraphs = parts => [...new Set(parts.filter(Boolean))].join('\n\n');
  const courseUrl = '?course=' + encodeURIComponent(item.slug);
  const root = add(null, 'course', 'Course', item.title,
    paragraphs([item.description, guides[item.slug]?.[2]]), '', courseUrl);
  const modules = buildCourseModules(item, lessons[item.slug]);
  const groupsBySection = new Map();
  const extras = exercisesFor(item.slug);
  const store = resolveStorage();
  const completed = readValidIndexSet(store, 'orbit-school.completed.'+item.slug, lessons[item.slug].length);
  const resume = readStorageItem(store,'orbit.study.resume');
  let activeExercise;
  try {
    const saved = JSON.parse(resume);
    if (saved?.courseSlug === item.slug) activeExercise = saved.exercise;
  } catch { /* A malformed resume record should not hide the tree. */ }

  for (const mod of modules) {
    let parent = root;
    if (mod.sectionName && modules.some(m => m !== mod && m.sectionName === mod.sectionName)) {
      if (!groupsBySection.has(mod.sectionName)) {
        const summary = modules.filter(m => m.sectionName === mod.sectionName).map(m => m.subtitle);
        groupsBySection.set(mod.sectionName, add(root, 'section-' + mod.sectionId, 'Section', mod.sectionName, paragraphs(summary)));
      }
      parent = groupsBySection.get(mod.sectionName);
    }
    const group = add(parent, 'module-' + mod.number, 'Module', mod.title, mod.subtitle);
    for (const { unit, index } of mod.items) {
      const steps = lessonSteps(item, index, unit);
      const theory = teachingStep(item, unit, index, steps);
      const parts = item.roadmap?.topics[index]?.parts || [];
      const samples = parts.filter(p => p.kind === 'code').map(p => p.text);
      // Keep the original headings for reading, and a single plain value for
      // search and editing. Some lessons repeat their introduction in a part.
      const sections = new Map();
      function section(heading, text) {
        if (text && !sections.has(text)) sections.set(text, heading);
      }
      section('', theory.definition);
      section(theory.contextTitle, theory.context);
      for (const part of parts) {
        if (part.kind !== 'code') section(roadmapLabels[part.kind], part.text);
      }
      section('Reasoning', unit.reasoning);
      section('Explanation', unit.explanation);
      section('A closer look', theoryNote(item,index));
      const explanation = paragraphs([...sections.keys(), theory.application?.answer]);
      const code = samples.length ? paragraphs(samples) :
        theory.source?.text || theory.exampleLab?.solution || unit.code || steps.find(s => s.code)?.code;
      const topic = add(group, 'lesson-' + index, 'Lesson', unit.title, explanation, code,
        courseUrl + '&lesson=' + (index + 1));
      topic.task = unit.task || unit.challenge;
      topic.answer = theory.application?.answer;
      topic.sections = sections;
      topic.examples = parts.filter(p => p.kind === 'code');
      topic.connections = extras.filter(x => x.also?.includes(index + 1));
      const started = readSavedUnitStep(item.slug,unit.title,steps.length+1,store)>0 ||
        readStorageItem(store,planProgressKey(courseGoal(item.slug),[item.slug,unit.title])+'.step')!==null;
      topic.progress = completed.has(index) ? 'Complete' : started ? 'In progress' : '';
      const next = lessons[item.slug][index+1];
      if (next) topic.next = { title:next.title, href:courseUrl+'&lesson='+(index+2) };
      for (const x of extras.filter(x => x.lesson === index + 1)) {
        const exercise = add(topic, 'exercise-' + x.id, 'Exercise', x.title, paragraphs([x.principle, x.walkthrough]) || x.goal,
          x.kind === 'case' ? '' : x.code, studyUrl(item.slug, x.id));
        exercise.exercise = x;
        exercise.progress = x.done ? 'Solved' : activeExercise===x.id ? 'In progress' : '';
        if (x.key) exercise.study = x;
      }
    }
  }

  // Some catalogs also list broad concepts separately from lesson titles.
  // Keep those searchable without repeating modules or lessons as leaves.
  const titles = new Set([...nodes.values()].map(n => n.title.toLowerCase()));
  let concepts;
  item.topics.forEach((title, index) => {
    if (titles.has(title.toLowerCase())) return;
    titles.add(title.toLowerCase());
    concepts ??= add(root, 'concepts', 'Overview', 'Course topics', guides[item.slug][0]);
    const context = item.topicNotes?.[title] || teachingNotes.get(title) || item.description;
    const topic = add(concepts, 'topic-' + index, 'Topic', title, context);
    const key = item.slug + '#' + topic.id;
    attachTopicGuide(topic, key);
    const [ref] = courseTopicIndex.references.get(key) || [];
    if (ref) topic.href = courseReferenceHref(ref);
  });

  // Extension lessons have stable addresses and their own check progress.
  // Catalog concepts above already occupy a node in this course.
  const extensions = new Map();
  for (const lesson of topicLessons(item.slug)) {
    if (nodes.has(lesson.id)) {
      if (topicLessonDone(lesson)) nodes.get(lesson.id).progress = 'Complete';
      continue;
    }
    if (!extensions.has(lesson.group)) {
      const group = add(root, 'extension-' + lesson.id, 'Topic group', lesson.group,
        topicLessons(item.slug).filter(t => t.group === lesson.group).map(t => t.title).join(' · '));
      extensions.set(lesson.group, group);
    }
    const topic = add(extensions.get(lesson.group), lesson.id, 'Topic lesson', lesson.title,
      lesson.explanation, lesson.code, lesson.href);
    attachTopicGuide(topic, lesson.guideKey);
    if (topicLessonDone(lesson)) topic.progress = 'Complete';
  }

  return indexKnowledgeTree(root, nodes, changes);
}

// The offline inventory also builds trees without loading the reader assets.
// Apply defaults before indexing so the learner's saved edits always win.
function attachTopicGuide(node, key) {
  if (typeof treeTopicGuides === 'undefined') return;
  const guide = treeTopicGuides[key];
  if (!guide) return;
  node.guide = guide;
  if (guide.code) node.code = guide.code;
}

function indexKnowledgeTree(root, nodes, changes) {
  // Saved edits can override content, never the curriculum hierarchy.
  const fields = ['title', 'explanation', 'code'];
  for (const change of changes) {
    if (!change || typeof change.id !== 'string' ||
        fields.some(key => key in change && typeof change[key] !== 'string')) throw Error('Invalid topic');
    const node = nodes.get(change.id);
    if (!node) continue;
    for (const key of fields) if (key in change) node[key] = change[key];
    if ('code' in change) node.customCode = true;
    if ('explanation' in change) {
      delete node.sections;
      delete node.answer;
    }
  }

  const order = [];
  function visit(node, branch) {
    node.branch = branch;
    order.push(node);
    node.children.forEach((child, i) => visit(child, node === root ? i : branch));
  }
  visit(root, -1);
  summarizeTreeProgress(root);
  return { root, nodes, order };
}

// Lesson completion and optional practice have separate progress records.
function summarizeTreeProgress(node) {
  const totals = { lessons: 0, completed: 0, exercises: 0, solved: 0 };
  if (node.kind === 'Lesson') {
    totals.lessons++;
    if (node.progress === 'Complete') totals.completed++;
  }
  if (node.exercise) {
    totals.exercises++;
    if (node.exercise.done) totals.solved++;
  }
  for (const child of node.children) {
    const part = summarizeTreeProgress(child);
    for (const key of Object.keys(totals)) totals[key] += part[key];
  }
  node.totals = totals;
  return totals;
}

function treeMatches(order, query) {
  const words = query.toLowerCase().trim().split(/\s+/);
  if (!words[0]) return [];
  const exact = [], names = [], content = [];
  const phrase = words.join(' ');
  for (const node of order) {
    const title = node.title.toLowerCase();
    if (title === phrase) exact.push(node);
    else if (words.every(w => title.includes(w))) names.push(node);
    else {
      const g = node.guide;
      const text = [title, node.explanation, node.code, node.exercise?.goal, node.task,
        g?.scene, g?.prompt, g?.walkthrough, g?.question, g?.answer,
        g?.diagram?.slice(1).join(' ')].join(' ').toLowerCase();
      if (words.every(w => text.includes(w))) content.push(node);
    }
  }
  return exact.concat(names, content);
}

// Give each visible subtree a contiguous span of leaf slots. Siblings keep
// their source order at every depth, so their edges never have to cross.
function layoutKnowledgeTree(root, expanded, compact = false) {
  const width = compact ? 150 : 230, height = compact ? 196 : 124;
  const gap = compact ? 14 : 32, pitch = height + 104;
  const positions = new Map();
  let leaves = 0, bottom = 0;
  function place(node, depth) {
    const start = leaves;
    const pos = { node, x: 0, y: depth * pitch, depth };
    positions.set(node.id, pos);
    if (expanded.has(node.id) && node.children.length) {
      for (const child of node.children) place(child, depth + 1);
    } else leaves++;
    pos.x = (start + leaves - 1) * (width + gap) / 2;
    bottom = Math.max(bottom, pos.y + height);
  }
  place(root, 0);
  return { positions, width: leaves * (width + gap) - gap, height: bottom, nodeWidth: width, nodeHeight: height };
}

function knowledgeTreeStore(slug) {
  const key = 'orbit.knowledge-tree.v1.' + slug;
  let raw = null, changes = [], warning = '';
  try {
    raw = resolveStorage().getItem(key);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) throw Error();
      changes = parsed;
    }
  } catch {
    warning = 'Saved topics could not be read. Check browser storage and reload before editing.';
  }
  function save(current, fields) {
    const id = current.id;
    const previous = changes.find(row => row.id === id);
    const change = previous ? { ...previous } : { id };
    for (const [field, value] of Object.entries(fields)) {
      if (value !== current[field]) change[field] = value;
    }
    const next = previous ? changes.map(row => row === previous ? change : row) : [...changes, change];
    const value = JSON.stringify(next);
    const storage = resolveStorage();
    if (storage.getItem(key) !== raw) throw Error('changed');
    storage.setItem(key, value);
    raw = value;
    changes = next;
  }
  return { get changes() { return changes; }, warning, save };
}

function treeIcon(name) {
  const paths = {
    tree: 'M9 3h6v5H9z M12 8v4 M4 16v-4h16v4 M12 12v4 M2 16h4v5H2z M10 16h4v5h-4z M18 16h4v5h-4z',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    layers: 'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
    page: 'M5 2h9l5 5v15H5z M14 2v6h5 M9 12h6 M9 16h5',
    code: 'M7 7l-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16',
    search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0z M16 16l5 5',
    expand: 'M6 8l6-6 6 6 M6 16l6 6 6-6',
    collapse: 'M6 3l6 6 6-6 M6 21l6-6 6 6',
    fit: 'M3 9V4h5 M16 4h5v5 M21 15v5h-5 M8 20H3v-5 M9 9h6v6H9z',
    plus: 'M5 12h14 M12 5v14', minus: 'M5 12h14', down: 'M6 9l6 6 6-6',
    up: 'M6 15l6-6 6 6', close: 'M6 6l12 12 M6 18L18 6',
    edit: 'M4 16L17 3l4 4L8 20l-5 1z M14 6l4 4',
    outline: 'M3 5h3 M10 5h11 M3 5v14h3 M3 12h3 M10 12h11 M10 19h11',
    focus: 'M8 3H3v5 M16 3h5v5 M3 16v5h5 M16 21h5v-5 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    back: 'M4 12h16 M11 5l-7 7 7 7',
    copy: 'M9 9h12v12H9z M15 6V3H3v12h3',
    pan: 'M12 2v20 M2 12h20 M9 5l3-3 3 3 M9 19l3 3 3-3 M5 9l-3 3 3 3 M19 9l3 3-3 3'
  };
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}

// Keep all camera math in canvas coordinates, independent of the tree layout.
function bindTreeCamera(canvas, stage, dock, signal) {
  const readout = dock.querySelector('output');
  let x = 0, y = 0, scale = 1, layout, target;
  const pointers = new Map();
  function paint(smooth = true) {
    stage.classList.toggle('kt-moving', smooth);
    stage.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
    readout.value = Math.round(scale * 1000) / 10 + '%';
  }
  function fitScale() {
    return Math.min(1, (canvas.clientWidth - (canvas.clientWidth < 600 ? 16 : 42)) / layout.width,
      (canvas.clientHeight - 100) / layout.height);
  }
  function frame(next, id, fit = false, smooth = true) {
    layout = next;
    target = fit ? null : id;
    const pos = layout.positions.get(id);
    const room = Math.max(100, canvas.clientHeight - (dock.offsetHeight ? 60 : 0));
    const overview = pos && pos.y === 0 && layout.positions.size === pos.node.children.length + 1;
    const showingChildren = pos && layout.positions.has(pos.node.children[0]?.id);
    const branchHeight = 2 * layout.nodeHeight + 104;
    const branchScale = showingChildren ? (room - 32) / branchHeight : 1;
    const minimum = fit || overview ? 0 : Math.min(.86, branchScale);
    scale = Math.max(minimum, fitScale());
    const wide = scale * layout.width > canvas.clientWidth - 40;
    const tall = scale * layout.height > room - 40;
    const half = canvas.clientWidth / scale / 2;
    const cx = wide && pos ? Math.max(half - 18, Math.min(layout.width - half + 18, pos.x + layout.nodeWidth / 2)) : layout.width / 2;
    let cy = layout.height / 2;
    if (tall && pos) {
      cy = pos.y + layout.nodeHeight / 2;
      if (showingChildren) cy += Math.min((layout.nodeHeight + 104) / 2, Math.max(0, room / scale / 2 - layout.nodeHeight / 2 - 16));
      cy = Math.max(room / scale / 2 - 24, Math.min(cy, layout.height - room / scale / 2 + 36));
    }
    x = canvas.clientWidth / 2 - scale * cx;
    y = room / 2 - scale * cy;
    paint(smooth);
  }
  function zoom(factor, px = canvas.clientWidth / 2, py = canvas.clientHeight / 2, smooth = true) {
    const next = Math.min(3, Math.max(Math.min(.15, fitScale()), scale * factor));
    x = px - (px - x) * next / scale;
    y = py - (py - y) * next / scale;
    scale = next;
    paint(smooth);
  }
  // A whole roadmap can fit at less than 1%. Take larger steps at that scale.
  dock.querySelector('[data-action="in"]').onclick = () => zoom(scale < .2 ? 2 : 1.25);
  dock.querySelector('[data-action="out"]').onclick = () => zoom(scale < .25 ? .5 : .8);
  dock.querySelector('[data-action="fit"]').onclick = () => frame(layout, null, true);
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const box = canvas.getBoundingClientRect();
    zoom(Math.exp(-Math.sign(e.deltaY) * Math.min(.25, Math.abs(e.deltaY) * .003)),
      e.clientX - box.left, e.clientY - box.top, false);
  }, { passive: false, signal });

  let dragged = false;
  canvas.onpointerdown = e => {
    if (e.button !== 0) return;
    if (!pointers.size) dragged = false;
    pointers.set(e.pointerId, e);
    if (!e.target.closest('button')) canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = e => {
    const last = pointers.get(e.pointerId);
    if (!last) return;
    const dx = e.clientX - last.clientX, dy = e.clientY - last.clientY;
    if (!dragged && Math.hypot(dx, dy) < 4) return;
    dragged = true;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('kt-panning');
    pointers.set(e.pointerId, e);
    const other = [...pointers.values()].find(p => p.pointerId !== e.pointerId);
    if (other) {
      const box = canvas.getBoundingClientRect();
      const distance = p => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
      x += dx / 2;
      y += dy / 2;
      zoom(distance(e) / Math.max(1, distance(last)), (e.clientX + other.clientX) / 2 - box.left,
        (e.clientY + other.clientY) / 2 - box.top, false);
    } else {
      x += dx;
      y += dy;
      paint(false);
    }
  };
  canvas.onpointerup = canvas.onpointercancel = e => {
    pointers.delete(e.pointerId);
    if (!pointers.size) canvas.classList.remove('kt-panning');
  };
  canvas.addEventListener('click', e => {
    if (dragged && e.detail) e.stopImmediatePropagation();
  }, { capture: true, signal });
  canvas.onkeydown = e => {
    const delta = { ArrowLeft: [60,0], ArrowRight: [-60,0], ArrowUp: [0,60], ArrowDown: [0,-60] }[e.key];
    if (!delta) return;
    e.preventDefault();
    x += delta[0];
    y += delta[1];
    paint();
  };
  canvas.onfocusin = e => {
    const id = e.target.closest('[data-node]')?.dataset.node;
    if (id && e.target.matches(':focus-visible')) frame(layout, id);
  };
  const resize = new ResizeObserver(() => {
    if (layout && canvas.clientWidth) frame(layout, target, !target);
  });
  resize.observe(canvas);
  signal.addEventListener('abort', () => resize.disconnect(), { once: true });
  return frame;
}

function treeButton(action, icon, label, visible = false) {
  return `<button type="button" data-action="${action}" aria-label="${label}" title="${label}">${treeIcon(icon)}${visible ? label : ''}</button>`;
}

function treeCodeBlock(source, label = 'Code example') {
  return `<div class="kt-sample"><div><h3>${escapeHtml(label)}</h3>${treeButton('copy','copy','Copy code')}</div>
    <pre tabindex="0"><code>${highlightCodeMarkup(source).trimEnd()}</code></pre></div>`;
}

function topicGuideMarkup(node) {
  const g = node.guide;
  const qa = (question, answer, expanded) => `<details class="kt-extra"${expanded ? ' open' : ''}>
    <summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`;
  return `<section class="kt-topic-guide">
    <h3>Real-world example</h3>
    <p>${escapeHtml(g.scene)}</p>
    ${topicDiagramMarkup(node)}
    ${node.code ? treeCodeBlock(node.code, node.customCode ? 'Your code' : g.format + ' snippet') : ''}
    <h3>Interview questions</h3>
    ${qa(g.prompt, g.walkthrough, !node.customCode)}
    ${qa(g.question, g.answer, false)}
  </section>`;
}

function bindExampleCopy(container) {
  container.onclick = async event => {
    const copy = event.target.closest('[data-action="copy"]');
    if (!copy) return;
    const code = copy.closest('.kt-sample').querySelector('code');
    try {
      await navigator.clipboard.writeText(code.textContent);
      copy.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      copy.textContent = 'Selected';
    }
  };
}

async function renderTreeExamples(host, node, signal) {
  const x = node.exercise || node.study;
  bindExampleCopy(host.parentElement);
  if (x?.kind === 'case') {
    host.innerHTML = `<dl class="kt-case"><dt>Starting condition</dt><dd>${escapeHtml(x.start)}</dd>
      <dt>${escapeHtml(x.resultLabel)}</dt><dd>${escapeHtml(x.detail)}</dd></dl>`;
  }
  if (node.guide) {
    host.innerHTML = topicGuideMarkup(node);
  } else if (node.examples?.length && !node.customCode) {
    host.innerHTML = node.examples.map(sample => treeCodeBlock(sample.text, sample.lang || 'Code example')).join('');
  } else if (node.code) {
    host.insertAdjacentHTML('beforeend', treeCodeBlock(x?.kind === 'code' ? node.code.replaceAll('§','____') : node.code));
  }
  if (!node.study) return;
  // Fetch only this investigation's existing pack. Never append stale results
  // after a course switch, another selection, or closing the reader.
  const extra = document.createElement('div');
  extra.textContent = 'Loading worked example…';
  host.append(extra);
  try {
    const pack = studyPackFor(x.id);
    await ensureScripts([pack.file]);
    if (signal.aborted || !host.isConnected) return;
    const model = pack.read()[x.key];
    extra.innerHTML = `<h3>Why it matters</h3><p>${escapeHtml(model.why)}</p>
      ${model.notice ? `<p class="kt-note">${escapeHtml(model.notice)}</p>` : ''}
      ${node.customCode ? '' : `${treeCodeBlock(model.code, 'Worked example')}
        <details class="kt-extra"><summary>Expected output</summary><pre>${escapeHtml(model.output)}</pre></details>`}
      <details class="kt-extra"><summary>Common mistake and fix</summary><p>${escapeHtml(model.mistake)}</p></details>
      <details class="kt-extra"><summary>Practice challenge</summary><p>${escapeHtml(model.task[0])}</p>
        <details><summary>Hint</summary><p>${escapeHtml(model.task[1])}</p></details>
        <details><summary>One solution</summary><p>${escapeHtml(model.task[2])}</p></details>
      </details>`;
  } catch {
    extra.innerHTML = 'Could not load this example. <button type="button">Retry</button>';
    extra.querySelector('button').onclick = () => {
      host.replaceChildren();
      renderTreeExamples(host, node, signal);
    };
  }
}

function bindTreePractice(host, item, node, onSolved) {
  const x = node.exercise;
  const options = [x.answer, x.alternative];
  if ([...x.id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 2) options.reverse();
  const fill = x.kind === 'code';
  host.innerHTML = `<h3>${fill ? 'Fill the gap' : 'Check your understanding'}</h3>
    <fieldset><legend>${node.explanation === x.goal ? 'Choose the missing code' : escapeHtml(x.goal)}</legend>
      ${options.map(option => `<button type="button" aria-pressed="false">${escapeHtml(option)}</button>`).join('')}
    </fieldset>
    <p role="status"></p><small>${x.done ? '✓ Solved' : ''}</small>`;
  const buttons = [...host.querySelectorAll('button')];
  const status = host.querySelector('[role="status"]');
  buttons.forEach((button, i) => button.onclick = () => {
    const correct = options[i] === x.answer;
    markAnswer(buttons, button, correct);
    status.textContent = answerFeedback(correct, x.reason) + (x.contrast ? ' Compare with ' + x.contrast : '');
    if (fill && !node.customCode) {
      const code = host.parentElement.querySelector('.kt-sample code');
      code.innerHTML = highlightCodeMarkup(x.code.replaceAll('§', () => options[i])).trimEnd();
    }
    if (correct && !x.done) {
      recordStudySuccess(item, x, host.querySelector('small'));
      if (x.done) onSolved();
    }
  });
}

function renderKnowledgeTree({ signal }) {
  document.title = 'Knowledge Tree · Orbit School';
  const master = params.get('track') === 'full-stack';
  const item = master ? { slug:'full-stack', title:'Full-Stack Development' } :
    courses.find(c => c.slug === params.get('track')) || courses[0];
  if (!item) {
    main.innerHTML = '<h1>Knowledge Tree</h1><p class="empty">There are no courses to explore yet.</p>';
    return;
  }
  const store = knowledgeTreeStore(item.slug);
  const build = changes => master ? buildFullStackMap(changes) : buildKnowledgeTree(item, changes);
  let tree;
  try {
    tree = build(store.changes);
  } catch {
    store.warning = 'Saved topics are invalid. Restore a backup to edit this course.';
    tree = build();
  }
  const options = courses.map(c => `<option value="${escapeHtml(c.slug)}" ${item === c ? 'selected' : ''}>${escapeHtml(c === item ? tree.root.title : c.title)}</option>`);
  main.innerHTML = `<section class="kt" aria-label="Knowledge Tree">
    <div class="kt-heading">
      <div><h1>Knowledge Tree</h1><p class="kt-progress"></p></div>
      <div class="kt-tracks">
        ${master ? '' : `<a class="kt-master" href="?view=tree&amp;track=full-stack">${treeIcon('tree')} Full-stack map</a>`}
        <label class="kt-picker">${treeIcon('book')}<select aria-label="Main topic">
          <option value="full-stack" ${master ? 'selected' : ''}>${master ? escapeHtml(tree.root.title) : 'Full-Stack Development'}</option>
          ${options.join('')}</select>${treeIcon('down')}</label>
      </div>
    </div>
    ${store.warning ? `<p class="kt-warning" role="alert">${store.warning}</p>` : ''}
    <div class="kt-workspace">
      <div class="kt-toolbar">
        <div class="kt-search">${treeIcon('search')}
          <input type="search" placeholder="Search topics, notes and code" aria-label="Search topics" enterkeyhint="go">
          <span role="status"></span>
          <div hidden>${treeButton('prev','up','Previous match')}${treeButton('next','down','Next match')}</div>
        </div>
        <div class="kt-tools">
          <div class="kt-switch" role="group" aria-label="Tree view">${treeButton('map','tree','Map',true)}${treeButton('outline','outline','Outline',true)}</div>
          ${treeButton('expand','expand','Expand all',true)}${treeButton('collapse','collapse','Collapse all',true)}
        </div>
      </div>
      <div class="kt-scope" hidden>${treeButton('full','back','Full tree',true)}<strong></strong></div>
      <div class="kt-board">
        <div class="kt-map">
          <div class="kt-canvas" tabindex="0" role="region" aria-label="Topic map. Use arrow keys to pan.">
            <div class="kt-stage"><svg class="kt-lines" width="1" height="1" aria-hidden="true"></svg></div>
          </div>
          <div class="kt-dock">
            ${treeButton('out','minus','Zoom out')}<output aria-label="Zoom">100%</output>${treeButton('in','plus','Zoom in')}
            ${treeButton('reset','tree','Reset view')}${treeButton('fit','fit','Fit entire tree')}
          </div>
          <span class="kt-guide">${treeIcon('pan')} Drag to pan · Scroll to zoom</span>
        </div>
        <div class="kt-outline" aria-label="Course outline" role="region" hidden></div>
        <aside class="kt-panel" aria-label="Topic details" hidden></aside>
      </div>
    </div>
    <dialog class="kt-dialog" aria-labelledby="kt-form-title"></dialog>
    <dialog class="kt-dialog kt-diagram-dialog" aria-labelledby="kt-diagram-title"></dialog>
  </section>`;

  const find = selector => main.querySelector(selector);
  const stage = find('.kt-stage'), lines = find('.kt-lines'), panel = find('.kt-panel');
  const search = find('.kt-search input'), picker = find('.kt-picker select');
  const dialog = find('.kt-dialog');
  const map = find('.kt-map'), outline = find('.kt-outline'), scope = find('.kt-scope');
  const progress = find('.kt-progress');
  let branchRoot = tree.root, listing = params.get('mode') === 'outline';
  const frame = bindTreeCamera(find('.kt-canvas'), stage, find('.kt-dock'), signal);
  const expanded = new Set([tree.root.id]);
  const elements = new Map();
  const compact = matchMedia('(max-width: 600px)');
  compact.addEventListener('change', () => draw(), { signal });
  let selected = null, matches = [], cursor = 0, beforeSearch = null;
  picker.onchange = () => navigateTo('?view=tree&track=' + encodeURIComponent(picker.value) + (listing ? '&mode=outline' : ''));

  function syncTreeUrl() {
    const route = new URLSearchParams({ view:'tree', track:item.slug });
    if (selected) route.set('topic', selected);
    if (branchRoot !== tree.root) route.set('branch', branchRoot.id);
    if (listing) route.set('mode','outline');
    if (route.toString() !== location.search.slice(1)) replaceQueryState(route);
  }

  function reveal(node) {
    for (let p = node.parent; p; p = p.parent) expanded.add(p.id);
  }

  function setView(asList) {
    listing = asList;
    draw(selected || matches[cursor]?.id || branchRoot.id);
  }
  find('[data-action="map"]').onclick = () => setView(false);
  find('[data-action="outline"]').onclick = () => setView(true);
  find('[data-action="full"]').onclick = () => {
    const previous = branchRoot;
    branchRoot = tree.root;
    reveal(previous);
    draw(selected || previous.id);
  };

  function drawOutline(positions, focus, highlighted) {
    const rows = document.createDocumentFragment();
    const oldFocus = outline.contains(document.activeElement) && document.activeElement.dataset.action;
    let target;
    for (const [id, { node, depth }] of positions) {
      const row = document.createElement('div');
      row.dataset.node = id;
      row.className = 'kt-row kt-tone-' + (node.branch % 5);
      row.style.setProperty('--level', depth);
      row.classList.toggle('kt-selected', id === selected);
      row.classList.toggle('kt-match', highlighted.has(node));
      row.classList.toggle('kt-current', matches[cursor] === node);
      const count = node.children.length, open = expanded.has(id);
      const text = [node.kind, node.progress, count ? count + (count === 1 ? ' subtopic' : ' subtopics') : ''].filter(Boolean).join(' · ');
      row.innerHTML = `${count ? `<button class="kt-toggle" data-action="toggle" aria-expanded="${open}" aria-label="${open ? 'Collapse' : 'Expand'} ${escapeHtml(node.title)}">${treeIcon('down')}</button>` : '<i></i>'}
        <button class="kt-row-title" data-action="read"><span>${escapeHtml(node.title)}</span><small>${escapeHtml(text)}</small></button>`;
      rows.append(row);
      if (id === focus) target = row;
    }
    outline.replaceChildren(rows);
    if (target) {
      if (oldFocus) target.querySelector('[data-action="'+oldFocus+'"]')?.focus({ preventScroll:true });
      const top = target.getBoundingClientRect().top - outline.getBoundingClientRect().top;
      if (top < 0 || top + target.offsetHeight > outline.clientHeight) outline.scrollTop += top - 12;
    }
  }

  function draw(focus = selected || branchRoot.id, fit = false, initial = false) {
    if (!initial) syncTreeUrl();
    const stats = tree.root.totals;
    if (master) {
      const topics = tree.order.filter(n=>n.kind==='Topic');
      progress.textContent = `${tree.root.children.length} phases · ${fullStackCategories.length} categories · ${topics.filter(n=>n.progress).length} of ${topics.length} topics reviewed`;
    } else {
      progress.textContent = `${stats.completed} of ${stats.lessons} lessons complete · ${stats.solved} of ${stats.exercises} exercises solved`;
    }
    map.hidden = listing;
    outline.hidden = !listing;
    scope.hidden = branchRoot === tree.root;
    scope.querySelector('strong').textContent = branchRoot.title;
    find('[data-action="map"]').setAttribute('aria-pressed', String(!listing));
    find('[data-action="outline"]').setAttribute('aria-pressed', String(listing));
    const layout = layoutKnowledgeTree(branchRoot, expanded, compact.matches);
    const { positions, nodeWidth, nodeHeight } = layout;
    const highlighted = new Set(matches);
    if (listing) {
      if (elements.size) {
        stage.replaceChildren(lines);
        lines.replaceChildren();
        elements.clear();
      }
      return drawOutline(positions, focus, highlighted);
    }
    outline.replaceChildren();
    const trail = new Set();
    for (let p = tree.nodes.get(selected || matches[cursor]?.id); p; p = p.parent) trail.add(p.id);
    stage.style.setProperty('--node-width', nodeWidth + 'px');
    stage.style.setProperty('--node-height', nodeHeight + 'px');
    const exiting = [];
    for (const [id, elementsForNode] of elements) {
      if (positions.has(id)) continue;
      for (const el of Object.values(elementsForNode)) {
        el.inert = true;
        el.classList.add('kt-exit');
        exiting.push(el);
      }
      elements.delete(id);
    }
    if (exiting.length) setTimeout(() => exiting.forEach(el => el.remove()), 180);
    for (const [id, { node, x, y }] of positions) {
      const { kind, title, children, branch } = node;
      const parent = node === branchRoot ? null : node.parent;
      const count = children.length;
      const open = expanded.has(id);
      const tone = 'kt-tone-' + (branch % 5);
      // A focused branch becomes a root and loses its incoming edge.
      const existing = elements.get(id);
      if (existing && Boolean(existing.line) !== Boolean(parent)) {
        existing.card.remove();
        existing.line?.remove();
        elements.delete(id);
      }
      if (!elements.has(id)) {
        const card = document.createElement('div');
        card.dataset.node = id;
        card.className = 'kt-card';
        stage.append(card);
        const entry = { card };
        if (parent) {
          entry.line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          entry.line.setAttribute('class', tone);
          lines.append(entry.line);
        }
        elements.set(id, entry);
      }
      const { card, line } = elements.get(id);
      card.className = 'kt-card ' + (parent ? tone : 'kt-root');
      if (line) {
        line.classList.toggle('kt-traced', trail.has(id));
        const from = positions.get(parent.id);
        const a = from.x + nodeWidth / 2, b = from.y + nodeHeight, end = x + nodeWidth / 2;
        const mid = (b + y) / 2;
        line.setAttribute('d', `M${a} ${b} C${a} ${mid + 16} ${end} ${mid - 16} ${end} ${y}`);
      }
      card.style.transform = `translate(${x}px,${y}px)`;
      card.classList.toggle('kt-selected', id === selected);
      card.classList.toggle('kt-ancestor', trail.has(id) && parent && id !== selected);
      card.classList.toggle('kt-match', highlighted.has(node));
      card.classList.toggle('kt-current', matches[cursor] === node);
      const symbol = { Course: 'tree', Domain: 'tree', Phase: 'layers', Technology: 'book', 'Topic group': 'layers',
        Module: 'layers', Section: 'layers', Lesson: 'book', Exercise: 'code', Overview: 'book' }[kind] || 'page';
      const label = count ? count + (count === 1 ? ' subtopic' : ' subtopics') : kind;
      const toggle = (open ? 'Collapse ' : 'Expand ') + title;
      const markup = `<button class="kt-topic" title="${escapeHtml(title)}" ${count ? `aria-expanded="${open}"` : ''}>
        <span class="kt-kind">${treeIcon(symbol)} ${kind}${node.progress ? ' · '+node.progress : ''}${parent && !parent.parent && kind !== 'Overview' ? ' ' + String(branch + 1).padStart(2, '0') : ''}</span>
        <strong>${escapeHtml(title)}</strong>
        ${count ? `<span class="kt-count">${label}</span>` : ''}
      </button>
      ${count ? `<button class="kt-toggle" aria-expanded="${open}" aria-label="${escapeHtml(toggle)}" title="${escapeHtml(toggle)}">${treeIcon(open ? 'up' : 'down')}</button>` : ''}`;
      if (card._markup !== markup) {
        const active = card.contains(document.activeElement) && document.activeElement.className;
        card.innerHTML = card._markup = markup;
        if (active) card.querySelector('.' + active)?.focus({ preventScroll: true });
      }
    }
    frame(layout, focus, fit, !initial);
  }

  function openTopic(node, expand = true) {
    if (!isInBranch(node)) branchRoot = tree.root;
    reveal(node);
    if (expand && node.children.length) expanded.add(node.id);
    showDetails(node);
    draw();
  }

  function isInBranch(node) {
    for (let p = node; p; p = p.parent) if (p === branchRoot) return true;
    return false;
  }

  function showDetails(node) {
    selected = node.id;
    window.orbitTutor?.tree(item.slug,node);
    const path = [];
    for (let p = node.parent; p; p = p.parent) path.unshift(p);
    const x = node.exercise;
    const type = { case:'Worked scenario', theory:'Theory', code:'Code practice', investigation:'Investigation' }[x?.kind] || node.kind;
    const stats = node.totals;
    const canFocus = node !== branchRoot && node.children.length;
    const related = child => `<button class="kt-related" data-related="${escapeHtml(child.id)}">
      <span>${escapeHtml(child.title)}<small>${escapeHtml(child.progress || child.kind)}${child.children.length ? ' · ' + child.children.length + (child.children.length === 1 ? ' subtopic' : ' subtopics') : ''}</small></span>
      ${treeIcon('down')}</button>`;
    panel.hidden = false;
    panel.innerHTML = `<div class="kt-panel-head">
        <span>${type}${x?.minutes ? ' · ' + x.minutes + ' min' : ''}</span>
        ${store.warning ? '' : treeButton('edit','edit','Edit')}
        ${treeButton('reader','expand','Expand reader')}
        ${treeButton('close','close','Close details')}
      </div>
      ${path.length ? `<nav class="kt-path" aria-label="Topic path">${path.map(p=>`<button data-related="${escapeHtml(p.id)}">${escapeHtml(p.title)}</button>`).join(' / ')}</nav>` : ''}
      <h2>${escapeHtml(node.title)}</h2>
      <div class="kt-actions">
        ${node.href ? `<a class="kt-source" href="${escapeHtml(node.href)}">Open ${node.kind === 'Topic' ? 'in Courses' : node.kind.toLowerCase()} →</a>` : ''}
        ${canFocus ? treeButton('focus','focus','Focus branch',true) : ''}
        ${master && node.kind === 'Topic' ? `<button type="button" data-action="review" aria-pressed="${!!node.progress}">${node.progress ? '✓ Reviewed' : 'Mark reviewed'}</button>` : ''}
      </div>
      ${stats.lessons > 1 ? `<div class="kt-summary">${stats.completed} of ${stats.lessons} lessons complete<progress max="${stats.lessons}" value="${stats.completed}"></progress></div>` : ''}
      <div class="kt-explanation">${node.sections ? [...node.sections].map(([text, heading]) =>
        (heading ? '<h3>' + escapeHtml(heading) + '</h3>' : '') + roadmapParagraphs(text)).join('') :
        roadmapParagraphs(node.explanation)}</div>
      <div class="kt-examples"></div>
      ${node.task ? `<details class="kt-extra"><summary>Try it yourself</summary>${roadmapParagraphs(node.task)}
        ${node.answer ? `<details><summary>Check your reasoning</summary>${roadmapParagraphs(node.answer)}</details>` : ''}</details>` : ''}
      ${x ? '<div class="kt-practice"></div>' : ''}
      ${node.children.length ? `<h3>Related subtopics (${node.children.length})</h3>` : ''}
      ${node.children.map(related).join('')}
      ${master ? fullStackReading(node) : ''}
      ${node.connections?.length ? `<h3>Also covered in</h3>${node.connections.map(other => related(tree.nodes.get('exercise-' + other.id))).join('')}` : ''}
      ${node.study ? `<div class="kt-links">${investigationLinks(node.study)}</div>` : ''}
      ${node.next ? `<div class="kt-links">Next lesson · <a href="${escapeHtml(node.next.href)}">${escapeHtml(node.next.title)}</a></div>` : ''}`;
    panel.scrollTop = 0;
    panel.querySelector('[data-action="close"]').onclick = () => closeDetails(true);
    const reader = panel.querySelector('[data-action="reader"]');
    function updateReader() {
      const full = panel.classList.contains('kt-reading');
      map.inert = outline.inert = full;
      reader.title = full ? 'Shrink reader' : 'Expand reader';
      reader.setAttribute('aria-label',reader.title);
      reader.innerHTML = treeIcon(full ? 'collapse' : 'expand');
    }
    updateReader();
    reader.onclick = () => { panel.classList.toggle('kt-reading'); updateReader(); };
    if (!store.warning) panel.querySelector('[data-action="edit"]').onclick = () => editTopic(node);
    const review = panel.querySelector('[data-action="review"]');
    if (review) review.onclick = () => {
      const done = readSet(fullStackReviewKey);
      if (node.progress) done.delete(node.id);
      else done.add(node.id);
      if (!persist(fullStackReviewKey,done)) {
        review.textContent = 'Could not save · Retry';
        return;
      }
      node.progress = done.has(node.id) ? 'Reviewed' : '';
      review.textContent = node.progress ? '✓ Reviewed' : 'Mark reviewed';
      review.setAttribute('aria-pressed',String(!!node.progress));
      draw();
    };
    if (canFocus) panel.querySelector('[data-action="focus"]').onclick = () => {
      branchRoot = node;
      expanded.add(node.id);
      closeDetails();
      resetSearch();
      draw();
    };
    panel.querySelectorAll('[data-related]').forEach(button => {
      button.onclick = () => openTopic(tree.nodes.get(button.dataset.related));
    });
    renderTreeExamples(panel.querySelector('.kt-examples'), node, signal);
    const enlarge = panel.querySelector('[data-action="diagram"]');
    if (enlarge) enlarge.onclick = () => openTopicDiagram(find('.kt-diagram-dialog'), node);
    if (x) bindTreePractice(panel.querySelector('.kt-practice'), item, node, () => {
      node.progress = 'Solved';
      summarizeTreeProgress(tree.root);
      draw();
    });
  }

  function closeDetails(restoreFocus = false) {
    const card = listing ? outline.querySelector('.kt-selected') : elements.get(selected)?.card;
    selected = null;
    window.orbitTutor?.tree(item.slug,tree.root);
    panel.hidden = true;
    map.inert = outline.inert = false;
    panel.classList.remove('kt-reading');
    panel.replaceChildren();
    card?.classList.remove('kt-selected');
    stage.querySelectorAll('.kt-traced,.kt-ancestor').forEach(el => el.classList.remove('kt-traced','kt-ancestor'));
    if (restoreFocus) {
      syncTreeUrl();
      card?.querySelector('.kt-topic,.kt-row-title').focus({ preventScroll: true });
    }
  }

  function editTopic(node) {
    dialog.innerHTML = `<form>
      <h2 id="kt-form-title">Edit topic</h2>
      <p>Saved in this browser for Knowledge Tree.</p>
      <label>Topic name<input name="title" required autofocus value="${escapeHtml(node.title)}"></label>
      <label>Explanation<textarea name="explanation" rows="5" required>${escapeHtml(node.explanation)}</textarea></label>
      <label>Code example (optional)<textarea name="code" rows="4" spellcheck="false">${escapeHtml(node.code)}</textarea></label>
      <p role="alert"></p>
      <div class="actions"><button class="primary" type="submit">Save changes</button>
      <button class="secondary" type="button">Cancel</button></div>
    </form>`;
    dialog.querySelector('.secondary').onclick = () => dialog.close();
    dialog.querySelector('form').onsubmit = event => {
      event.preventDefault();
      const fields = Object.fromEntries(new FormData(event.currentTarget));
      fields.title = fields.title.trim();
      fields.explanation = fields.explanation.trim();
      const error = dialog.querySelector('[role="alert"]');
      if (!fields.title || !fields.explanation) {
        error.textContent = 'Enter a name and explanation.';
        return;
      }
      if (node.parent?.children.some(child => child !== node && child.title.toLowerCase() === fields.title.toLowerCase())) {
        error.textContent = 'This branch already has a subtopic with that name.';
        return;
      }
      try {
        store.save(node, fields);
      } catch (e) {
        error.textContent = e.message === 'changed' ? 'This tree changed in another tab. Reload before saving.' :
          'Could not save. Check that browser storage is enabled and has free space.';
        return;
      }
      dialog.close();
      tree = build(store.changes);
      branchRoot = tree.nodes.get(branchRoot.id);
      picker.selectedOptions[0].textContent = tree.root.title;
      resetSearch();
      showDetails(tree.nodes.get(node.id));
      draw();
    };
    dialog.showModal();
  }

  stage.onclick = outline.onclick = event => {
    const card = event.target.closest('[data-node]');
    if (!card || card.inert) return;
    const node = tree.nodes.get(card.dataset.node);
    const toggle = event.target.closest('.kt-toggle');
    if (node.children.length) {
      if (expanded.has(node.id)) expanded.delete(node.id);
      else expanded.add(node.id);
    }
    if (!toggle) {
      showDetails(node);
      if (event.detail === 0) panel.querySelector('[data-action="close"]').focus({ preventScroll: true });
    } else {
      for (let p = tree.nodes.get(selected)?.parent; p; p = p.parent) {
        if (p === node) closeDetails();
      }
    }
    draw(node.id);
  };

  function updateMatches() {
    const status = find('.kt-search [role="status"]');
    status.textContent = !search.value.trim() ? '' : matches.length ? `${cursor + 1} / ${matches.length}` : 'No matches';
    find('.kt-search div').hidden = matches.length < 2;
  }
  function resetSearch() {
    beforeSearch = null;
    matches = [];
    cursor = 0;
    search.value = '';
    updateMatches();
  }
  function revealMatch(step) {
    if (selected) closeDetails();
    if (matches.length) {
      cursor = (cursor + step + matches.length) % matches.length;
      // A short query can match nearly every branch of the full curriculum.
      if (master) reveal(matches[cursor]);
      else for (const match of matches) reveal(match);
    }
    updateMatches();
    draw(matches[cursor]?.id);
  }
  search.oninput = () => {
    const query = search.value.trim().toLowerCase();
    if (selected) closeDetails();
    // A broad first keystroke should not leave every matching branch open.
    if (!beforeSearch) beforeSearch = { expanded: new Set(expanded), branchRoot };
    expanded.clear();
    beforeSearch.expanded.forEach(id => expanded.add(id));
    branchRoot = query ? tree.root : beforeSearch.branchRoot;
    if (!query) beforeSearch = null;
    matches = treeMatches(tree.order, query);
    cursor = 0;
    revealMatch(0);
  };
  search.onkeydown = e => {
    if (e.key === 'Enter' && matches.length) {
      e.preventDefault();
      openTopic(matches[cursor]);
      panel.querySelector('[data-action="close"]').focus({ preventScroll:true });
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      revealMatch(e.key === 'ArrowDown' ? 1 : -1);
    }
  };
  find('[data-action="prev"]').onclick = () => revealMatch(-1);
  find('[data-action="next"]').onclick = () => revealMatch(1);
  find('[data-action="reset"]').onclick = () => {
    closeDetails();
    resetSearch();
    branchRoot = tree.root;
    expanded.clear();
    expanded.add(tree.root.id);
    draw(tree.root.id);
  };
  find('[data-action="expand"]').onclick = () => {
    closeDetails();
    resetSearch();
    tree.order.forEach(n => { if (n.children.length && isInBranch(n)) expanded.add(n.id); });
    draw(branchRoot.id, true);
  };
  find('[data-action="collapse"]').onclick = () => {
    closeDetails();
    resetSearch();
    tree.order.forEach(n => { if (isInBranch(n)) expanded.delete(n.id); });
    draw();
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]') && selected) closeDetails(true);
  }, { signal });
  const requested = tree.nodes.get(params.get('branch'));
  if (requested?.children.length) {
    branchRoot = requested;
    expanded.add(branchRoot.id);
  }
  const topic = tree.nodes.get(params.get('topic'));
  if (topic && isInBranch(topic)) {
    reveal(topic);
    if (topic.children.length) expanded.add(topic.id);
    showDetails(topic);
  }
  if (!selected) window.orbitTutor?.tree(item.slug,branchRoot);
  draw(selected || branchRoot.id, false, true);
}
