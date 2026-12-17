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
  const sections = new Map();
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
      if (!sections.has(mod.sectionName)) {
        const summary = modules.filter(m => m.sectionName === mod.sectionName).map(m => m.subtitle);
        sections.set(mod.sectionName, add(root, 'section-' + mod.sectionId, 'Section', mod.sectionName, paragraphs(summary)));
      }
      parent = sections.get(mod.sectionName);
    }
    const group = add(parent, 'module-' + mod.number, 'Module', mod.title, mod.subtitle);
    for (const { unit, index } of mod.items) {
      const steps = lessonSteps(item, index, unit);
      const theory = teachingStep(item, unit, index, steps);
      const parts = item.roadmap?.topics[index]?.parts || [];
      const samples = parts.filter(p => p.kind === 'code').map(p => p.text);
      const explanation = paragraphs([theory.definition, theory.context,
        ...parts.filter(p => p.kind !== 'code').map(p => p.text),
        unit.reasoning, unit.explanation, theory.application?.answer, theoryNote(item,index)]);
      const code = samples.length ? paragraphs(samples) :
        theory.source?.text || theory.exampleLab?.solution || unit.code || steps.find(s => s.code)?.code;
      const topic = add(group, 'lesson-' + index, 'Lesson', unit.title, explanation, code,
        courseUrl + '&lesson=' + (index + 1));
      const started = readSavedUnitStep(item.slug,unit.title,steps.length+1,store)>0 ||
        readStorageItem(store,planProgressKey(courseGoal(item.slug),[item.slug,unit.title])+'.step')!==null;
      topic.progress = completed.has(index) ? 'Complete' : started ? 'In progress' : '';
      const next = lessons[item.slug][index+1];
      if (next) topic.next = { title:next.title, href:courseUrl+'&lesson='+(index+2) };
      for (const x of extras.filter(x => x.lesson === index + 1)) {
        const exercise = add(topic, 'exercise-' + x.id, 'Exercise', x.title, paragraphs([x.principle, x.walkthrough, x.goal, x.reason, x.contrast]),
          x.code, studyUrl(item.slug, x.id));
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
    add(concepts, 'topic-' + index, 'Topic', title, context);
  });

  // Saved edits can override content, never the curriculum hierarchy.
  const fields = ['title', 'explanation', 'code'];
  for (const change of changes) {
    if (!change || typeof change.id !== 'string' ||
        fields.some(key => key in change && typeof change[key] !== 'string')) throw Error('Invalid topic');
    const node = nodes.get(change.id);
    if (!node) continue;
    for (const key of fields) if (key in change) node[key] = change[key];
  }

  const order = [];
  function visit(node, branch) {
    node.branch = branch;
    order.push(node);
    node.children.forEach((child, i) => visit(child, node === root ? i : branch));
  }
  visit(root, -1);
  return { root, nodes, order };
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
    const pos = { node, x: 0, y: depth * pitch };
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
    const overview = pos && !pos.node.parent && layout.positions.size === pos.node.children.length + 1;
    const showingChildren = pos && layout.positions.has(pos.node.children[0]?.id);
    const branchHeight = 2 * layout.nodeHeight + 104;
    const branchScale = showingChildren && !dock.offsetHeight ? (room - 32) / branchHeight : .74;
    scale = Math.max(fit ? 0 : overview ? .4 : Math.min(.74, branchScale), fitScale());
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
  dock.querySelector('[data-action="in"]').onclick = () => zoom(1.25);
  dock.querySelector('[data-action="out"]').onclick = () => zoom(.8);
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

function renderKnowledgeTree({ signal }) {
  document.title = 'Knowledge Tree · Orbit School';
  const item = courses.find(c => c.slug === params.get('track')) || courses[0];
  if (!item) {
    main.innerHTML = '<h1>Knowledge Tree</h1><p class="empty">There are no courses to explore yet.</p>';
    return;
  }
  const store = knowledgeTreeStore(item.slug);
  let tree;
  try {
    tree = buildKnowledgeTree(item, store.changes);
  } catch {
    store.warning = 'Saved topics are invalid. Restore a backup to edit this course.';
    tree = buildKnowledgeTree(item);
  }
  const options = courses.map(c => `<option value="${escapeHtml(c.slug)}" ${item === c ? 'selected' : ''}>${escapeHtml(c === item ? tree.root.title : c.title)}</option>`);
  main.innerHTML = `<section class="kt" aria-label="Knowledge Tree">
    <div class="kt-heading">
      <h1>Knowledge Tree</h1>
      <label class="kt-picker">${treeIcon('book')}<select aria-label="Main topic">${options.join('')}</select>${treeIcon('down')}</label>
    </div>
    ${store.warning ? `<p class="kt-warning" role="alert">${store.warning}</p>` : ''}
    <div class="kt-workspace">
      <div class="kt-toolbar">
        <div class="kt-search">${treeIcon('search')}
          <input type="search" placeholder="Search topics" aria-label="Search topics">
          <span role="status"></span>
          <div hidden>${treeButton('prev','up','Previous match')}${treeButton('next','down','Next match')}</div>
        </div>
        <div class="kt-tools">${treeButton('expand','expand','Expand all',true)}${treeButton('collapse','collapse','Collapse all',true)}</div>
      </div>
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
        <aside class="kt-panel" aria-label="Topic details" hidden></aside>
      </div>
    </div>
    <dialog class="kt-dialog" aria-labelledby="kt-form-title"></dialog>
  </section>`;

  const find = selector => main.querySelector(selector);
  const stage = find('.kt-stage'), lines = find('.kt-lines'), panel = find('.kt-panel');
  const search = find('.kt-search input'), picker = find('.kt-picker select');
  const dialog = find('.kt-dialog');
  const frame = bindTreeCamera(find('.kt-canvas'), stage, find('.kt-dock'), signal);
  const expanded = new Set([tree.root.id]);
  const elements = new Map();
  const compact = matchMedia('(max-width: 600px)');
  compact.addEventListener('change', () => draw(), { signal });
  let selected = null, matches = [], cursor = 0, beforeSearch = null;
  picker.onchange = () => navigateTo('?view=tree&track=' + encodeURIComponent(picker.value));

  function draw(focus = selected || tree.root.id, fit = false, initial = false) {
    const layout = layoutKnowledgeTree(tree.root, expanded, compact.matches);
    const { positions, nodeWidth, nodeHeight } = layout;
    stage.style.setProperty('--node-width', nodeWidth + 'px');
    stage.style.setProperty('--node-height', nodeHeight + 'px');
    for (const [id, elementsForNode] of elements) {
      if (positions.has(id)) continue;
      for (const el of Object.values(elementsForNode)) {
        el.inert = true;
        el.classList.add('kt-exit');
        setTimeout(() => el.remove(), 180);
      }
      elements.delete(id);
    }
    const highlighted = new Set(matches);
    for (const [id, { node, x, y }] of positions) {
      const { parent, kind, title, children, branch } = node;
      const count = children.length;
      const open = expanded.has(id);
      const tone = 'kt-tone-' + (branch % 5);
      if (!elements.has(id)) {
        const card = document.createElement('div');
        card.dataset.node = id;
        card.className = 'kt-card ' + (parent ? tone : 'kt-root');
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
      if (line) {
        const from = positions.get(parent.id);
        const a = from.x + nodeWidth / 2, b = from.y + nodeHeight, end = x + nodeWidth / 2;
        const mid = (b + y) / 2;
        line.setAttribute('d', `M${a} ${b} C${a} ${mid + 16} ${end} ${mid - 16} ${end} ${y}`);
      }
      card.style.transform = `translate(${x}px,${y}px)`;
      card.classList.toggle('kt-selected', id === selected);
      card.classList.toggle('kt-match', highlighted.has(node));
      card.classList.toggle('kt-current', matches[cursor] === node);
      const symbol = { Course: 'tree', Module: 'layers', Section: 'layers', Lesson: 'book', Exercise: 'code', Overview: 'book' }[kind] || 'page';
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

  function showDetails(node) {
    selected = node.id;
    const path = [];
    for (let p=node.parent; p; p=p.parent) path.unshift(p);
    panel.hidden = false;
    panel.innerHTML = `<div class="kt-panel-head"><span>${escapeHtml(node.kind)}</span>${treeButton('close','close','Close details')}</div>
      ${path.length ? `<nav class="kt-path" aria-label="Topic path">${path.map(p=>`<button data-related="${escapeHtml(p.id)}">${escapeHtml(p.title)}</button>`).join(' / ')}</nav>` : ''}
      <h2>${escapeHtml(node.title)}</h2>
      ${node.href ? `<a class="kt-source" href="${escapeHtml(node.href)}">Open ${node.kind.toLowerCase()} →</a>` : ''}
      ${node.study ? `<div class="kt-links">${investigationLinks(node.study)}</div>` : ''}
      ${node.next ? `<div class="kt-links">Next lesson · <a href="${escapeHtml(node.next.href)}">${escapeHtml(node.next.title)}</a></div>` : ''}
      ${store.warning ? '' : `<div class="kt-actions">${treeButton('edit','edit','Edit',true)}</div>`}
      <div class="kt-explanation">${roadmapParagraphs(node.explanation) || '<p>No explanation yet.</p>'}</div>
      ${node.code ? `<h3>Code example</h3><pre tabindex="0"><code>${escapeHtml(node.code)}</code></pre>` : ''}
      ${node.children.length ? `<h3>Related subtopics (${node.children.length})</h3>` : ''}
      ${node.children.map(child => `<button class="kt-related" data-related="${escapeHtml(child.id)}">${escapeHtml(child.title)} ${treeIcon('down')}</button>`).join('')}`;
    panel.scrollTop = 0;
    panel.querySelector('[data-action="close"]').onclick = () => closeDetails(true);
    if (!store.warning) {
      panel.querySelector('[data-action="edit"]').onclick = () => editTopic(node);
    }
    panel.querySelectorAll('[data-related]').forEach(button => {
      button.onclick = () => {
        const child = tree.nodes.get(button.dataset.related);
        expanded.add(node.id);
        expanded.add(child.id);
        showDetails(child);
        draw();
      };
    });
  }

  function closeDetails(restoreFocus = false) {
    const card = elements.get(selected)?.card;
    selected = null;
    panel.hidden = true;
    panel.replaceChildren();
    card?.classList.remove('kt-selected');
    if (restoreFocus) card?.querySelector('.kt-topic').focus({ preventScroll: true });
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
      tree = buildKnowledgeTree(item, store.changes);
      picker.selectedOptions[0].textContent = tree.root.title;
      resetSearch();
      showDetails(tree.nodes.get(node.id));
      draw();
    };
    dialog.showModal();
  }

  stage.onclick = event => {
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
      if (event.detail === 0) panel.querySelector('button').focus({ preventScroll: true });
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
    if (matches.length) {
      cursor = (cursor + step + matches.length) % matches.length;
      for (const match of matches) {
        for (let p = match.parent; p; p = p.parent) expanded.add(p.id);
      }
    }
    updateMatches();
    draw(matches[cursor]?.id);
  }
  search.oninput = () => {
    const query = search.value.trim().toLowerCase();
    if (selected) closeDetails();
    // A broad first keystroke should not leave every matching branch open.
    if (!beforeSearch) beforeSearch = new Set(expanded);
    expanded.clear();
    beforeSearch.forEach(id => expanded.add(id));
    if (!query) beforeSearch = null;
    matches = query ? tree.order.filter(n => n.title.toLowerCase().includes(query)) : [];
    cursor = 0;
    revealMatch(0);
  };
  search.onkeydown = e => {
    if (e.key === 'Enter') revealMatch(e.shiftKey ? -1 : 1);
  };
  find('[data-action="prev"]').onclick = () => revealMatch(-1);
  find('[data-action="next"]').onclick = () => revealMatch(1);
  find('[data-action="reset"]').onclick = () => {
    closeDetails();
    resetSearch();
    expanded.clear();
    expanded.add(tree.root.id);
    draw(tree.root.id);
  };
  find('[data-action="expand"]').onclick = () => {
    closeDetails();
    resetSearch();
    tree.order.forEach(n => { if (n.children.length) expanded.add(n.id); });
    draw(tree.root.id, true);
  };
  find('[data-action="collapse"]').onclick = () => {
    closeDetails();
    resetSearch();
    expanded.clear();
    draw();
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]') && selected) closeDetails(true);
  }, { signal });
  draw(tree.root.id, false, true);
}
