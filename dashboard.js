// Learner dashboard (?view=dashboard), resume banner and course-card progress bars.
// Everything is derived from progress.js and the review queue at render time.

function dashEscape(value) {
  if (typeof escapeHtml === 'function') return escapeHtml(value);
  return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function cardProgressMarkup(slug, storage) {
  if (typeof getCourseProgress !== 'function') return '';
  const p = getCourseProgress(slug, storage);
  if (!p.totalLessons) return '';
  const label = `${p.completedCount} of ${p.totalLessons} completed`;
  return `<div class="card-progress${p.completedCount ? ' started' : ''}${p.completedCount === p.totalLessons ? ' done' : ''}"><progress value="${p.completedCount}" max="${p.totalLessons}" aria-label="${dashEscape(label)}"></progress><span>${p.completedCount ? label : 'Not started'}</span></div>`;
}

function dashboardSummaryData(storage) {
  const o = typeof getOverallProgress === 'function' ? getOverallProgress(storage) : null;
  const pct = (done, total) => (total ? Math.round((done / total) * 100) : 0);
  const categories = o ? [
    { id: 'web', label: 'Web courses', done: o.webCompleted, total: o.webTotal, unit: 'lessons', href: '?path=web' },
    { id: 'online', label: 'Online courses', done: o.onlineCompleted, total: o.onlineTotal, unit: 'lessons', href: '?view=online' },
    { id: 'roadmap', label: 'Full-stack roadmap', done: o.roadmapCompleted, total: o.roadmapTotal, unit: 'topics', href: '?view=roadmap' },
    { id: 'milestones', label: 'Lead tracker project', done: o.milestonesDone, total: o.milestonesTotal, unit: 'milestones', href: '?view=plan#project' }
  ].map(c => ({ ...c, percent: pct(c.done, c.total) })) : [];
  const done = categories.reduce((s, c) => s + c.done, 0);
  const total = categories.reduce((s, c) => s + c.total, 0);
  return {
    categories,
    overallPercent: pct(done, total),
    dueReviews: typeof getDueReviewCount === 'function' ? getDueReviewCount(storage) : 0,
    last: typeof getLastActivity === 'function' ? getLastActivity(storage) : null
  };
}

function resumeTarget(last) {
  if (!last) return null;
  const c = typeof courses !== 'undefined' ? courses.find(x => x.slug === last.courseSlug) : null;
  if (!c) return null;
  const q = new URLSearchParams({ goal: last.goal, course: last.courseSlug, lesson: String(last.lessonIndex + 1) });
  if (last.step) q.set('step', String(last.step));
  return { href: '?' + q, title: last.title, course: c.title, step: last.step };
}

function currentStudyTarget(storage) {
  const fallback = () => resumeTarget(typeof getLastActivity === 'function' ? getLastActivity(storage) : null);
  try {
    const store = resolveStorage(storage);
    const last = JSON.parse(readStorageItem(store,'orbit.study.resume'));
    if (!last || !pathOrder.includes(last.courseSlug)) return fallback();
    if (last.exercise && /^[a-z0-9-]+$/.test(last.exercise)) {
      const href = '?view=study&track='+last.courseSlug;
      const solved = readStorageItem(store,'orbit.study.'+last.courseSlug+'.'+last.exercise+'.check') === 'passed';
      const id = solved ? last.nextId : last.exercise;
      const kind = solved ? last.nextKind : last.kind;
      return {course:last.courseTitle, exercise:true, summary:kind==='theory'?'Extra theory':'Quick exercise', href:id ? href+'&exercise='+encodeURIComponent(id) : href,
        title:solved ? last.nextTitle || 'Review your exercises' : last.title,
        action:kind==='theory' ? (solved?'Start next theory lesson':'Continue theory lesson') : solved ? (id ? 'Start next exercise' : 'Open subject') : 'Continue exercise',
        prompt:solved ? 'Your last exercise is solved. Keep practicing or choose a different topic below.' : kind==='theory'?'Read the example, then apply the idea to a new question.':kind==='investigation'?'Compare the simulated steps, then answer the question.':kind==='case'?'Connect the starting condition to its outcome and compare the two cases.':'Choose the missing code, then change it and run the example.'};
    }
    if (!Number.isInteger(last.lessonIndex) || last.lessonIndex < 0 || !last.goal ||
        last.key !== readStorageItem(store,'orbit.plan.' + last.goal + '.last')) return fallback();
    const completed = readValidIndexSet(store,'orbit-school.completed.' + last.courseSlug,pathCourse(last.courseSlug).total);
    if (completed.has(last.lessonIndex) && last.atReview) {
      const info = pathCourse(last.courseSlug);
      if (last.goal === 'course-'+last.courseSlug && info.done === info.total) {
        const slug = nextCourse(last.courseSlug);
        return {href:slug ? pathHref(slug) : PATH_PROJECT.href, course:info.title, summary:'Course complete',
          title:slug ? pathCourse(slug).title : PATH_PROJECT.title, action:slug ? 'See next course' : 'Open project',
          prompt:'You completed every lesson in '+info.title+'. Your certificate is available in Portfolio.'};
      }
      const next = last.next;
      if (next && pathOrder.includes(next.slug) && !readValidIndexSet(store,'orbit-school.completed.'+next.slug,pathCourse(next.slug).total).has(next.index)) {
        return {href:'?'+new URLSearchParams({goal:last.goal,course:next.slug,lesson:next.index+1}),
          course:next.course,title:next.title,step:0,action:'Start next lesson',prompt:'Previous lesson complete. Continue with the next idea in your sequence.'};
      }
      return {href:'?view=plan&goal='+encodeURIComponent(last.goal),course:last.courseTitle,title:'Review your learning plan',summary:'Lesson complete',action:'Open plan',prompt:'Your lesson is complete. See what is still open or put your skills into practice.'};
    }
    return {href:'?'+new URLSearchParams({goal:last.goal,course:last.courseSlug,lesson:last.lessonIndex+1,step:last.step}),
      title:last.title,course:last.courseTitle,step:last.step||0,prompt:last.prompt};
  } catch { return fallback(); }
}

function resumeBannerMarkup(storage) {
  const target = currentStudyTarget(storage);
  const due = typeof getDueReviewCount === 'function' ? getDueReviewCount(storage) : 0;
  if (!target && !due) return '';
  return `<aside class="resume-banner" aria-label="Continue learning">
    ${target ? `<div><a href="${dashEscape(target.href)}"><strong>Continue: ${dashEscape(target.title)}</strong><small>${dashEscape(target.course)}${target.step ? ', step ' + (target.step + 1) : ''}</small></a></div>` : ''}
    ${due ? `<a class="resume-review" href="?view=review">${due} ${due === 1 ? 'checkpoint' : 'checkpoints'} to review</a>` : ''}
    <a class="resume-dash" href="?view=dashboard">Progress</a></aside>`;
}

function exerciseProgressMarkup() {
  const rows = studySubjects.map(slug=>{
    const items=exercisesFor(slug), next=items.find(x=>!x.done), count=items.filter(x=>x.done).length;
    return {count,total:items.length,html:`<a href="${studyUrl(slug,next?.id)}"><strong>${dashEscape(pathCourse(slug).title)}</strong><span>${count} / ${items.length} solved</span><progress aria-label="${dashEscape(pathCourse(slug).title)} exercises" value="${count}" max="${items.length}"></progress></a>`};
  });
  const started=rows.filter(r=>r.count), remaining=rows.filter(r=>!r.count);
  const visible=started.length?started:remaining.splice(0,5);
  return `<section class="exercise-progress"><h2>Quick exercises</h2>
    <p>${rows.reduce((n,x)=>n+x.count,0)} of ${rows.reduce((n,x)=>n+x.total,0)} solved, including extra theory questions.</p>
    <div>${visible.map(r=>r.html).join('')}</div>
    ${remaining.length?`<details><summary>Browse ${remaining.length} more courses</summary><div>${remaining.map(r=>r.html).join('')}</div></details>`:''}
  </section>`;
}

function renderDashboard(options = {}) {
  if (options?.signal?.aborted) return;
  document.title = 'Your progress · Orbit School';
  const data = dashboardSummaryData();
  const target = currentStudyTarget();
  const savedSlugs = (() => { try { const parsed = JSON.parse(localStorage.getItem('orbit-school.saved.v1') || '[]'); return Array.isArray(parsed) ? parsed : []; } catch { return []; } })();
  const inProgress = (typeof courses !== 'undefined' ? courses : [])
    .map(c => ({ c, p: getCourseProgress(c.slug) }))
    .filter(({ p }) => p.completedCount > 0 && p.completedCount < p.totalLessons)
    .sort((a, b) => b.p.percent - a.p.percent).slice(0, 6);
  const saved = (typeof courses !== 'undefined' ? courses : []).filter(c => savedSlugs.includes(c.slug)).slice(0, 6);
  const link = c => `<li><a href="${typeof linkTo === 'function' ? linkTo(c) : '?course=' + c.slug}"><strong>${dashEscape(c.title)}</strong>${cardProgressMarkup(c.slug)}</a></li>`;
  main.innerHTML = `<div class="catalog dashboard-home"><h1>Your progress</h1>
    <p class="lead">Lessons count when you pass the final check. Quick exercises have their own totals below. Progress stays in this browser unless you back it up.</p>
    ${target ? `<a class="resume-card" href="${dashEscape(target.href)}"><span class="kicker">${target.action || 'Continue where you left off'}</span><strong>${dashEscape(target.title)}</strong><small>${dashEscape(target.course)}${target.step ? ', step ' + (target.step + 1) : ''}</small><span aria-hidden="true" class="resume-arrow">→</span></a>` : `<a class="resume-card" href="?path=web"><span class="kicker">Get started</span><strong>Follow the learning path</strong><small>Start with how a browser loads a page.</small><span aria-hidden="true" class="resume-arrow">→</span></a>`}
    <section class="dash-grid" aria-label="Progress by area">${data.categories.map(c => `<a class="dash-stat" href="${c.href}" style="--p:${c.percent}">
      <span class="dash-ring" aria-hidden="true"><b>${c.percent}%</b></span><span><strong>${dashEscape(c.label)}</strong><small>${c.done} of ${c.total} ${c.unit}</small>
      <progress value="${c.done}" max="${c.total || 1}" aria-label="${dashEscape(c.label)}: ${c.done} of ${c.total} ${c.unit}"></progress></span></a>`).join('')}</section>
    <section class="dash-actions"><a class="primary" href="?view=review">Review queue${data.dueReviews ? ` · ${data.dueReviews} due` : ''}</a><a class="secondary" href="?view=portfolio">Export completion portfolio</a><a class="secondary" href="?view=sync">Back up progress</a></section>
    ${typeof studySubjects !== 'undefined' ? exerciseProgressMarkup() : ''}
    ${inProgress.length ? `<section><h2>In progress</h2><ul class="dash-list">${inProgress.map(({ c }) => link(c)).join('')}</ul></section>` : ''}
    ${saved.length ? `<section><h2>Saved courses</h2><ul class="dash-list">${saved.map(link).join('')}</ul></section>` : ''}</div>`;
}

const COMPANION_ROADMAP_MAP = {
  'online-html': 'roadmap-html',
  'modern-css': 'roadmap-css',
  'browser-apis': 'roadmap-javascript',
  'online-accessibility': 'roadmap-html',
  'practical-javascript': 'roadmap-javascript',
  'online-react': 'roadmap-react',
  'online-typescript': 'roadmap-typescript',
  'online-postgresql': 'roadmap-databases',
  'modern-web-development': 'roadmap-foundations',
  'typescript': 'roadmap-typescript',
  'react': 'roadmap-react',
  'react-advanced': 'roadmap-react',
  'nodejs': 'roadmap-node',
  'postgresql-for-developers': 'roadmap-databases'
};

const COMPANION_ONLINE_MAP = {
  'roadmap-html': 'online-html',
  'roadmap-css': 'modern-css',
  'roadmap-javascript': 'practical-javascript',
  'roadmap-react': 'online-react',
  'roadmap-typescript': 'online-typescript',
  'roadmap-databases': 'online-postgresql',
  'roadmap-foundations': 'modern-web-development',
  'roadmap-node': 'nodejs'
};

const CURATED_COURSE_MODULES = {
  'online-html': [
    { title: 'Forms that work', subtitle: 'Connect labels to fields and pick the right button type', range: [0, 2] },
    { title: 'Page structure', subtitle: 'Mark the regions of a page so people can jump between them', range: [2, 3] }
  ],
  'modern-css': [
    { title: 'Layout and cascade control', subtitle: 'Respond to a container’s width and decide which styles win', range: [0, 2] },
    { title: 'Design tokens', subtitle: 'Change one card’s theme without touching its neighbours', range: [2, 3] }
  ],
  'browser-apis': [
    { title: 'The URL and cancellation', subtitle: 'Read repeated filters from the address and stop listeners cleanly', range: [0, 2] },
    { title: 'Events between elements', subtitle: 'Let a parent hear an event from its child', range: [2, 3] }
  ],
  'online-accessibility': [
    { title: 'Names and contrast', subtitle: 'Name icon buttons and measure text against its background', range: [0, 2] },
    { title: 'Keyboard focus', subtitle: 'Keep the focus outline visible for keyboard users', range: [2, 3] }
  ],
  'practical-javascript': [
    { title: 'Values and collections', subtitle: 'Keep a real zero when choosing defaults, and count each topic once', range: [0, 2] },
    { title: 'Several promises at once', subtitle: 'Load things together and keep their order', range: [2, 3] }
  ],
  'online-react': [
    { title: 'Components and state', subtitle: 'Turn data into screens and update them when something changes', range: [0, 2] },
    { title: 'Lists that keep their place', subtitle: 'Use keys so each row keeps its own state', range: [2, 3] }
  ],
  'online-typescript': [
    { title: 'Precise types', subtitle: 'Narrow a value before using it, and describe optional and fixed fields', range: [0, 2] },
    { title: 'Reusable types', subtitle: 'Write one function that keeps the type it was given', range: [2, 3] }
  ],
  'online-postgresql': [
    { title: 'Choose and combine rows', subtitle: 'Filter with WHERE and join related tables', range: [0, 2] },
    { title: 'Summaries', subtitle: 'Count and total rows with GROUP BY', range: [2, 3] }
  ],
  'typescript': [
    { title: 'Safe results and lookups', subtitle: 'Handle success, failure and missing records without guessing', range: [0, 2] },
    { title: 'Data from outside', subtitle: 'Check incoming JSON before you trust it', range: [2, 3] }
  ],
  'react': [
    { title: 'State and derived lists', subtitle: 'Give a component memory, and filter a list without storing it twice', range: [0, 2] },
    { title: 'Next.js boundaries', subtitle: 'Decide what runs on the server and what needs the browser', range: [2, 3] }
  ],
  'react-advanced': [
    { title: 'Identity and updates', subtitle: 'Keep row state through a sort, and queue several updates correctly', range: [0, 2] },
    { title: 'Rendering cost', subtitle: 'Measure a slow list before you memoize it', range: [2, 3] }
  ],
  'angular': [
    { title: 'Signals and inputs', subtitle: 'Calculate from a signal and connect a number field to it', range: [0, 2] },
    { title: 'Results and empty states', subtitle: 'Show a list, or explain why there is none', range: [2, 3] }
  ],
  'angular-advanced': [
    { title: 'Tracing signals', subtitle: 'Find out why a view is stale and which signals it depends on', range: [0, 2] },
    { title: 'Who may change state', subtitle: 'Share data without letting everyone write to it', range: [2, 3] }
  ],
  'vue': [
    { title: 'Shared state and forms', subtitle: 'Keep state in a Pinia store and edit it with v-model', range: [0, 2] },
    { title: 'Navigation', subtitle: 'Move between detail pages without showing old data', range: [2, 3] }
  ],
  'svelte': [
    { title: 'Reactive values and inputs', subtitle: 'Calculate a live total and bind a number field', range: [0, 2] },
    { title: 'SvelteKit data', subtitle: 'Load a record before its page appears', range: [2, 3] }
  ],
  'solidjs': [
    { title: 'Reading signals', subtitle: 'Recalculate a value and switch to an empty state', range: [0, 2] },
    { title: 'Lost updates', subtitle: 'Find the read that stopped a component from updating', range: [2, 3] }
  ],
  'lit': [
    { title: 'Elements and events', subtitle: 'Build an element that updates and tells the page about changes', range: [0, 2] },
    { title: 'Styling from outside', subtitle: 'Choose what a page may restyle', range: [2, 3] }
  ],
  'web-frameworks-seminar': [
    { title: 'The same feature four ways', subtitle: 'Compare a button and a form field across frameworks', range: [0, 2] },
    { title: 'Your decision', subtitle: 'Score the options and write down why you chose one', range: [2, 3] }
  ],
  'nodejs': [
    { title: 'Files and streams', subtitle: 'Wait for a file, then process a large one line by line', range: [0, 2] },
    { title: 'HTTP answers', subtitle: 'Send the right status for each result', range: [2, 3] }
  ],
  'postgresql-for-developers': [
    { title: 'Reports and constraints', subtitle: 'Keep empty groups in a report and block duplicate rows', range: [0, 2] },
    { title: 'Transactions', subtitle: 'Undo a change that failed half-way', range: [2, 3] }
  ],
  'modern-web-development': [
    { title: 'Forms, grids and loading data', subtitle: 'Name a field, wrap a layout and wait for a response', range: [0, 3] },
    { title: 'Offline, submitting and search', subtitle: 'Save a copy, handle a form and match every word', range: [3, 6] },
    { title: 'Accessibility and debugging', subtitle: 'Announce changes, fix a cascade bug and measure layout work', range: [6, 9] },
    { title: 'Saved settings, video and the finished app', subtitle: 'Remember a preference, add captions and test the course finder', range: [9, 12] }
  ]
};

function matchingCompanionCourse(slug) {
  const all = [
    ...(typeof courses !== 'undefined' && Array.isArray(courses) ? courses : []),
    ...(typeof roadmapTracks !== 'undefined' && Array.isArray(roadmapTracks) ? roadmapTracks : [])
  ];
  const targetSlug = COMPANION_ROADMAP_MAP[slug] || COMPANION_ONLINE_MAP[slug] || '';
  if (!targetSlug) return null;
  return all.find(item => item && item.slug === targetSlug) || null;
}

function unitTotalSteps(c, unit, index) {
  if (typeof lessonSteps === 'function' && typeof addLessonActivities === 'function') {
    try {
      const activities = addLessonActivities(c, unit, lessonSteps(c, index, unit));
      if (Array.isArray(activities)) return 1 + activities.length;
    } catch {}
  }
  return Array.isArray(unit?.steps) ? 1 + unit.steps.length : 5;
}

function summarizeLessonText(raw, maxLen = 108) {
  const clean = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!clean) return 'Step through the explanation, inspect live execution, and test your understanding.';
  if (clean.length <= maxLen) return clean;
  // A whole first sentence reads better than one cut off part-way.
  const sentence = clean.match(/^.+?[.!?](?=\s+[A-Z])/)?.[0];
  if (sentence && sentence.length >= 30 && sentence.length <= 160) return sentence;
  const cut = clean.slice(0, maxLen - 1);
  const space = cut.lastIndexOf(' ');
  return (space > 40 ? cut.slice(0, space) : cut).trim() + '…';
}

function resolveCourseCompletedSet(slug, totalUnits, store) {
  const saved = typeof readValidIndexSet === 'function'
    ? readValidIndexSet(store, 'orbit-school.completed.' + slug, totalUnits)
    : new Set();
  if (
    typeof progressKey === 'string' &&
    progressKey === 'orbit-school.completed.' + slug &&
    typeof completed !== 'undefined' &&
    completed instanceof Set
  ) {
    for (const idx of completed) {
      if (Number.isInteger(idx) && idx >= 0 && idx < totalUnits) saved.add(idx);
    }
  }
  return saved;
}

function readSavedUnitStep(slug, title, totalSteps, store) {
  if (!store || !title) return 0;
  const goals = new Set(['course-' + slug, 'web', 'python', 'fullstack']);
  if (typeof courseGoal === 'function') {
    try { goals.add(courseGoal(slug)); } catch {}
  }
  let maxStep = 0;
  for (const goal of goals) {
    const raw = readStorageItem(store, 'orbit.plan.' + goal + '.' + slug + '.' + title + '.step');
    const num = raw !== null && raw !== '' ? Number(raw) : 0;
    if (Number.isInteger(num) && num > maxStep) maxStep = num;
  }
  const draftBase = 'orbit.work.' + slug + '.' + title;
  const hasDraft = Boolean(
    readStorageItem(store, draftBase) ||
    readStorageItem(store, draftBase + '.worked') ||
    readStorageItem(store, draftBase + '.lab') ||
    readStorageItem(store, draftBase + '.prediction') ||
    readStorageItem(store, draftBase + '.answer') ||
    readStorageItem(store, draftBase + '.observations') ||
    readStorageItem(store, draftBase + '.editor')
  );
  if (hasDraft && maxStep === 0) maxStep = 1;
  return Math.min(Math.max(maxStep, 0), Math.max(totalSteps - 1, 1));
}

function resolveCourseActiveLesson(slug, units, completedSet, lastActivity) {
  if (
    lastActivity &&
    lastActivity.courseSlug === slug &&
    Number.isInteger(lastActivity.lessonIndex) &&
    lastActivity.lessonIndex >= 0 &&
    lastActivity.lessonIndex < units.length &&
    !completedSet.has(lastActivity.lessonIndex)
  ) {
    return lastActivity.lessonIndex;
  }
  const firstIncomplete = units.findIndex((_, idx) => !completedSet.has(idx));
  return firstIncomplete >= 0 ? firstIncomplete : 0;
}

function splitBalancedChunks(items) {
  const n = items.length;
  if (n <= 4) return [items];
  const groupCount = n <= 8 ? 2 : Math.ceil(n / 4);
  const baseSize = Math.floor(n / groupCount);
  const extra = n % groupCount;
  const chunks = [];
  let cursor = 0;
  for (let i = 0; i < groupCount; i++) {
    const size = baseSize + (i < extra ? 1 : 0);
    chunks.push(items.slice(cursor, cursor + size));
    cursor += size;
  }
  return chunks;
}

function buildCourseModules(c, units, options = {}) {
  const curated = CURATED_COURSE_MODULES[c.slug];
  if (Array.isArray(curated) && !options.sectioned) {
    return curated
      .map((mod, idx) => ({
        number: idx + 1,
        accent: idx % 6,
        title: mod.title,
        subtitle: mod.subtitle,
        sectionId: '',
        sectionLabel: '',
        items: units
          .map((unit, index) => ({ unit, index }))
          .slice(mod.range[0], mod.range[1])
      }))
      .filter(mod => mod.items.length > 0);
  }

  if (c.roadmap || options.sectioned) {
    const rows = units.map((unit, index) => ({ unit, index }));
    const levels = typeof roadmapLevels !== 'undefined' && Array.isArray(roadmapLevels)
      ? roadmapLevels.slice(1)
      : ['Beginner', 'Intermediate', 'Advanced'];
    const dsaLabel = typeof pythonDsaSection === 'string' ? pythonDsaSection : 'Data structures and algorithms';
    const sections = [];
    for (const levelName of levels) {
      const groupRows = rows.filter(row => !row.unit.section && row.unit.level === levelName);
      if (groupRows.length) {
        sections.push({ id: levelName.toLowerCase(), label: levelName, rows: groupRows });
      }
    }
    const dsaRows = rows.filter(row => row.unit.section === dsaLabel);
    if (dsaRows.length) {
      sections.push({ id: 'dsa', label: dsaLabel, rows: dsaRows });
    }
    if (!sections.length && rows.length) {
      sections.push({ id: 'lessons', label: 'Lessons', rows });
    }
    const modules = [];
    let moduleNum = 1;
    for (const sec of sections) {
      const chunks = splitBalancedChunks(sec.rows);
      chunks.forEach((chunk, chunkIdx) => {
        const partSuffix = chunks.length > 1 ? ` · Part ${chunkIdx + 1}` : '';
        const topicPreview = chunk.slice(0, 3).map(r => r.unit.title).join(', ');
        modules.push({
          number: moduleNum,
          accent: (moduleNum - 1) % 6,
          title: sec.label + partSuffix,
          subtitle: topicPreview + (chunk.length > 3 ? ` (+${chunk.length - 3} more)` : ''),
          sectionId: chunkIdx === 0 ? sec.id : '',
          sectionName: sec.label,
          items: chunk
        });
        moduleNum++;
      });
    }
    return modules;
  }

  const indexed = units.map((unit, index) => ({ unit, index }));
  const chunks = splitBalancedChunks(indexed);
  return chunks.map((chunk, idx) => ({
    number: idx + 1,
    accent: idx % 6,
    title: chunks.length === 1 ? c.title + ' Lessons' : `Module ${idx + 1}`,
    subtitle: chunk.slice(0, 2).map(r => r.unit.title).join(' · '),
    sectionId: '',
    sectionName: '',
    items: chunk
  }));
}

function lessonRingSvg(displayNumber, fraction, status) {
  const radius = 13.5;
  const circ = 2 * Math.PI * radius;
  const clamped = status === 'completed' ? 1 : Math.max(0, Math.min(0.92, fraction || 0));
  const offset = (circ * (1 - clamped)).toFixed(2);
  const labelText = status === 'completed' ? '✓' : String(displayNumber);
  return `<span class="mod-ring${status === 'completed' ? ' is-done' : status === 'in-progress' ? ' is-started' : ''}" aria-hidden="true">
    <svg viewBox="0 0 32 32" width="32" height="32" focusable="false">
      <circle class="mod-ring-track" cx="16" cy="16" r="${radius}"></circle>
      ${clamped > 0 ? `<circle class="mod-ring-fill" cx="16" cy="16" r="${radius}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset}"></circle>` : ''}
    </svg>
    <span class="mod-ring-num">${labelText}</span>
  </span>`;
}

function courseSyncNudgeMarkup() {
  return `<p class="sync-nudge">Your progress is saved in this browser only. <a href="?view=sync">Copy it to another device</a></p>`;
}

function courseStatsMarkup(stats) {
  return `<dl class="course-stats" aria-label="Course statistics">
    ${stats.map(([label, value]) => `<div class="course-stat"><dt>${dashEscape(label)}</dt><dd>${dashEscape(String(value))}</dd></div>`).join('')}
  </dl>`;
}

// These are the actual stages of a lesson, in order, so the numbering carries meaning.
function howItWorksMarkup() {
  const stages = [
    ['Read one idea', 'A short explanation and the code it describes, side by side.'],
    ['Predict the result', 'Choose or write what you think the code will do before you see it run.'],
    ['Watch what happens', 'Run the example or step through it, and compare it with your prediction.'],
    ['Write it yourself', 'Change the code, run the checks, then answer one new case from memory.']
  ];
  return `<section class="how-section" aria-labelledby="how-title"><h3 id="how-title">How each lesson works</h3><ol class="how-cards">${stages.map(([title, body]) => `<li class="how-card"><strong>${dashEscape(title)}</strong><p>${dashEscape(body)}</p></li>`).join('')}</ol></section>`;
}

function courseShareButtonMarkup() {
  return `<button type="button" id="share-course" class="secondary share-course-btn"><svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.6" d="M13.5 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-7 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm7 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM8.2 9.2l3.6-1.4m-3.6 3l3.6 1.4"/></svg><span>Share this course</span></button><span id="share-course-status" class="share-course-status" role="status"></span>`;
}

function bindCourseShare(root = document, signal = undefined) {
  const btn = root?.querySelector?.('#share-course') || document.querySelector('#share-course');
  const status = root?.querySelector?.('#share-course-status') || document.querySelector('#share-course-status');
  if (!btn || signal?.aborted) return;
  const onClick = async () => {
    const href = typeof location !== 'undefined' ? location.href : '';
    try {
      await navigator.clipboard.writeText(href);
      if (status) status.textContent = 'Course link copied.';
    } catch {
      if (status) status.textContent = href;
    }
  };
  btn.addEventListener('click', onClick, signal ? { signal } : undefined);
}

function moduleLessonRowMarkup(c, unit, index, localNumber, state) {
  const href = typeof linkTo === 'function' ? linkTo(c, index) : `?course=${encodeURIComponent(c.slug)}&lesson=${index + 1}`;
  const isDone = state.completedSet.has(index);
  const steps = unitTotalSteps(c, unit, index);
  const savedStep = isDone ? steps : readSavedUnitStep(c.slug, unit.title, steps, state.store);
  const inProgress = !isDone && (savedStep > 0 || (state.lastActivity?.courseSlug === c.slug && state.lastActivity?.lessonIndex === index));
  const status = isDone ? 'completed' : inProgress ? 'in-progress' : 'not-started';
  const fraction = isDone ? 1 : inProgress ? Math.max(0.22, (savedStep + 1) / Math.max(steps, 1)) : 0;
  const isActive = index === state.activeIndex;
  const levelLabel = unit.level || c.level || 'Core';
  const summary = summarizeLessonText(unit.introduction || unit.task || '');
  const pill = isDone
    ? '<span class="mod-pill mod-pill-done">Completed ✓</span>'
    : inProgress
      ? '<span class="mod-pill mod-pill-progress">In progress</span>'
      : '';
  return `<a class="mod-lesson${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}" href="${dashEscape(href)}"${isActive ? ' aria-current="true"' : ''}>
    ${lessonRingSvg(localNumber, fraction, status)}
    <span class="mod-lesson-body">
      <strong>${dashEscape(unit.title)}</strong>
      <span class="mod-lesson-desc">${dashEscape(summary)}</span>
    </span>
    <span class="mod-lesson-meta">
      <span>${steps} steps</span>
      <span>${dashEscape(levelLabel)}</span>
      ${pill}
    </span>
  </a>`;
}

function moduleCardsMarkup(c, units, modules, options = {}) {
  const store = resolveStorage();
  const completedSet = resolveCourseCompletedSet(c.slug, units.length, store);
  const lastActivity = typeof getLastActivity === 'function' ? getLastActivity(store) : null;
  const activeIndex = resolveCourseActiveLesson(c.slug, units, completedSet, lastActivity);
  const state = { store, completedSet, lastActivity, activeIndex };

  if (options.groupBySection && modules.some(m => m.sectionName)) {
    const groups = [];
    for (const mod of modules) {
      let group = groups.find(g => g.name === mod.sectionName);
      if (!group) {
        group = { id: mod.sectionId || mod.sectionName.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: mod.sectionName, modules: [] };
        groups.push(group);
      }
      group.modules.push(mod);
    }
    return groups.map(group => `<div class="mod-level-section" id="${dashEscape(group.id)}">
      <h3 class="mod-section-heading">${dashEscape(group.name)}</h3>
      <div class="mod-grid">${group.modules.map(mod => renderSingleModuleCard(c, mod, state)).join('')}</div>
    </div>`).join('');
  }

  return `<div class="mod-grid">${modules.map(mod => renderSingleModuleCard(c, mod, state)).join('')}</div>`;
}

function renderSingleModuleCard(c, mod, state) {
  const doneInMod = mod.items.filter(({ index }) => state.completedSet.has(index)).length;
  const hasProgressText = doneInMod ? `<span class="mod-count">${doneInMod}/${mod.items.length} done</span>` : `<span class="mod-count">${mod.items.length} ${mod.items.length === 1 ? 'lesson' : 'lessons'}</span>`;
  return `<article class="mod-card">
    <div class="mod-card-head">
      <span class="mod-num">${mod.number}</span>
      <div class="mod-title-group">
        <div class="mod-title-row"><h4>${dashEscape(mod.title)}</h4>${hasProgressText}</div>
        <p>${dashEscape(mod.subtitle)}</p>
      </div>
    </div>
    <div class="mod-lessons">
      ${mod.items.map(({ unit, index }, pos) => moduleLessonRowMarkup(c, unit, index, pos + 1, state)).join('')}
    </div>
  </article>`;
}

const ONLINE_HUB_SECTIONS = [
  {
    id: 'web-platform',
    tocTitle: 'WEB PLATFORM',
    title: 'Web platform',
    subtitle: 'Pages that work for everyone and look right in light and dark themes, running live HTML, CSS and ARIA checks in the lesson.',
    entries: [
      { slug: 'online-html', badge: 'Modern HTML', shortTitle: 'HTML Foundations', shortDesc: 'Forms, labels, buttons and semantic landmarks' },
      { slug: 'modern-css', badge: 'Modern CSS', shortTitle: 'Modern CSS', shortDesc: 'Container queries, cascade layers and design tokens' },
      { slug: 'browser-apis', badge: 'Web APIs', shortTitle: 'Browser APIs', shortDesc: 'URL filters, cancelled listeners and custom events' },
      { slug: 'online-accessibility', badge: 'WCAG 2.2 AA', shortTitle: 'Accessibility', shortDesc: 'Accessible names, 4.5:1 contrast and focus rings' }
    ]
  },
  {
    id: 'programming-frameworks',
    tocTitle: 'PROGRAMMING & FRAMEWORKS',
    title: 'Programming & frameworks',
    subtitle: 'Languages, component models and algorithms. The examples run real JavaScript, React, TypeScript or Python beside their code.',
    entries: [
      { slug: 'practical-javascript', badge: 'JavaScript', shortTitle: 'Practical JavaScript', shortDesc: 'Safe defaults, unique values and ordered async results' },
      { slug: 'online-react', badge: 'React JSX', shortTitle: 'React Essentials', shortDesc: 'Components, state updates and stable list keys' },
      { slug: 'online-typescript', badge: 'TypeScript', shortTitle: 'TypeScript Essentials', shortDesc: 'Narrowing unions, literals and generics' },
      { slug: 'roadmap-python', badge: 'Python 3.12 + DSA', shortTitle: 'Python & DSA', shortDesc: 'Pyodide runtime, pytest checks & algorithm tracers' },
      { slug: 'roadmap-java', badge: 'Java 21', shortTitle: 'Java', shortDesc: 'Classes, collections, records and streams' },
      { slug: 'web-frameworks-seminar', badge: 'Frameworks', shortTitle: 'Angular, React, Vue or Svelte?', shortDesc: 'Compare component models side-by-side live' }
    ]
  },
  {
    id: 'systems-databases-backend',
    tocTitle: 'SYSTEMS, DATABASES & BACKEND',
    title: 'Systems, databases & backend',
    subtitle: 'Relational SQL queries, virtual Node.js HTTP routing, system architecture simulators and OWASP security fixes.',
    entries: [
      { slug: 'online-postgresql', badge: 'PostgreSQL / SQL', shortTitle: 'PostgreSQL Essentials', shortDesc: 'WHERE filters, JOINs and GROUP BY queries' },
      { slug: 'roadmap-node', badge: 'Node.js Sandbox', shortTitle: 'Node.js Backend', shortDesc: 'Async fs, streams, HTTP servers & Express routes' },
      { slug: 'roadmap-system-design', badge: 'System Design', shortTitle: 'System Design', shortDesc: 'Rate limiters, consistent hashing, caches & CAP' },
      { slug: 'roadmap-engineering', badge: 'Engineering & Security', shortTitle: 'Engineering Practices', shortDesc: 'Docker layers, CI gates & OWASP fixes' }
    ]
  },
  {
    id: 'fullstack-capstone',
    tocTitle: 'FULL-STACK & CAPSTONE',
    title: 'Full-stack foundations & capstone',
    subtitle: 'End-to-end engineering combining browser fundamentals, Git graphs and the full 12-lesson web workshop.',
    entries: [
      { slug: 'modern-web-development', badge: '12-Lesson Workshop', shortTitle: 'Modern Web Development', shortDesc: 'Accessible forms to offline PWAs & tested search' },
      { slug: 'roadmap-foundations', badge: 'Web & Git Basics', shortTitle: 'Foundations', shortDesc: 'Browser request lifecycle, Git DAG & terminal lab' }
    ]
  }
];

function findCourseBySlug(slug) {
  const base = typeof courses !== 'undefined' && Array.isArray(courses) ? courses : [];
  const tracks = typeof roadmapTracks !== 'undefined' && Array.isArray(roadmapTracks) ? roadmapTracks : [];
  return base.find(item => item && item.slug === slug) || tracks.find(item => item && item.slug === slug) || null;
}

function courseRuntimeDetail(c) {
  if (!c) return 'Interactive browser runner';
  const slug = c.slug || '';
  if (slug === 'roadmap-java') return 'Shows recorded results from a real Java 21 compiler and runtime';
  if (slug.includes('python')) return 'Runs live via Pyodide Python 3.12 + pytest in WebAssembly';
  if (slug.includes('typescript') || slug === 'online-react' || slug.includes('react')) return 'Compiles strict TypeScript & React JSX inside isolated browser sandboxes';
  if (slug.includes('postgresql') || slug.includes('database')) return 'Executes live SQL queries & query plans inside in-browser SQLite WebAssembly';
  if (slug.includes('node')) return 'Runs HTTP, Express & fs handlers inside an isolated Node worker sandbox';
  if (slug.includes('system-design') || slug.includes('engineering') || slug.includes('foundations')) return 'Runs deterministic visual simulators, Git DAG & code-check labs locally';
  if (slug.includes('accessibility')) return 'Runs live DOM previews with built-in WCAG 2.2 accessibility & contrast audits';
  if (['angular', 'angular-advanced', 'vue', 'svelte', 'solidjs', 'lit', 'web-frameworks-seminar'].includes(slug)) return 'Compares and executes framework components inside sandboxed browser runtimes';
  return 'Runs HTML, CSS and JavaScript live in your browser, and can step through the code line by line';
}

function courseOverviewSectionsMarkup(c, units, options = {}) {
  const modules = buildCourseModules(c, units, options);
  const totalSteps = units.reduce((sum, u, i) => sum + unitTotalSteps(c, u, i), 0);
  const totalMinutes = Math.round(totalSteps * 2.5);
  const timeStat = totalMinutes >= 60
    ? ['Hours', String(Math.max(1, Math.round((totalMinutes / 60) * 2) / 2))]
    : ['Minutes', String(Math.max(15, Math.round(totalMinutes / 5) * 5))];
  const store = resolveStorage();
  const completedSet = resolveCourseCompletedSet(c.slug, units.length, store);
  const stats = [
    ['Modules', modules.length],
    ['Lessons', units.length],
    ['Steps', totalSteps],
    timeStat
  ];
  if (completedSet.size > 0) {
    stats.push(['Completed', `${completedSet.size}/${units.length}`]);
  }
  const uniqueSections = [];
  for (const mod of modules) {
    if (mod.sectionId && mod.sectionName && !uniqueSections.some(s => s.id === mod.sectionId)) {
      uniqueSections.push({ id: mod.sectionId, label: mod.sectionName });
    }
  }
  const jumpStrip = uniqueSections.length > 1
    ? `<nav class="level-pills" aria-label="Module sections">${uniqueSections.map(s => `<a href="#${dashEscape(s.id)}">${dashEscape(s.label)}</a>`).join('')}<a href="#resources">Further study</a></nav>`
    : '';

  return {
    runtimeHtml: dashEscape(courseRuntimeDetail(c)) + '.',
    nudgeHtml: courseSyncNudgeMarkup(),
    statsHtml: courseStatsMarkup(stats),
    howHtml: howItWorksMarkup(),
    jumpStripHtml: jumpStrip,
    modulesHtml: moduleCardsMarkup(c, units, modules, { groupBySection: Boolean(options.groupBySection || c.roadmap) }),
    moduleCount: modules.length,
    totalSteps
  };
}

function renderOnlineOverviewCards(localRefs) {
  const shown = new Set();
  const groups = ONLINE_HUB_SECTIONS.map(section => ({
    ...section,
    items: section.entries.map(entry => ({ course: findCourseBySlug(entry.slug), summary: entry.shortDesc })).filter(item => item.course)
  })).filter(group => group.items.length);
  for (const group of groups) for (const item of group.items) shown.add(item.course.slug);
  for (const ref of localRefs || []) {
    if (!ref?.course || shown.has(ref.course.slug)) continue;
    shown.add(ref.course.slug);
    groups[0]?.items.push({ course: ref.course, summary: ref.desc });
  }
  return {
    nudgeHtml: courseSyncNudgeMarkup(),
    cardsHtml: groups.map(group => `<section class="course-group" id="sec-${dashEscape(group.id)}" aria-labelledby="heading-${dashEscape(group.id)}">
    <h2 id="heading-${dashEscape(group.id)}">${dashEscape(group.title)}</h2><p class="course-group-note">${dashEscape(group.subtitle)}</p>
    <div class="showcase-list">${group.items.map(item => renderCourseShowcaseCard(item.course, { summary: item.summary })).join('')}</div>
  </section>`).join('')
  };
}

// One compact row per course: what it is, how long it is, and where you are in it.
function renderCourseShowcaseCard(c, options = {}) {
  const store = resolveStorage();
  const lastActivity = typeof getLastActivity === 'function' ? getLastActivity(store) : null;
  const units = (typeof lessons !== 'undefined' && lessons[c.slug]) || [];
  const completedSet = resolveCourseCompletedSet(c.slug, units.length, store);
  const done = completedSet.size;
  const started = done > 0 || units.some((unit, i) => readSavedUnitStep(c.slug, unit.title, unitTotalSteps(c, unit, i), store) > 0);
  const href = index => (typeof linkTo === 'function' ? linkTo(c, index) : `?course=${encodeURIComponent(c.slug)}${index === undefined ? '' : '&lesson=' + (index + 1)}`);
  const guide = typeof guides !== 'undefined' ? guides[c.slug] : null;
  const summary = options.summary || guide?.[0] || c.description || '';
  const level = c.roadmap ? 'All levels' : c.level || '';
  const words = options.words || [];
  // When the search matches lesson titles, name those lessons so the result explains itself.
  const hits = words.length
    ? units.map((unit, index) => ({ unit, index })).filter(({ unit }) => words.every(w => unit.title.toLowerCase().includes(w))).slice(0, 3)
    : [];
  const related = words.length && typeof courseTopicMatches === 'function' ? courseTopicMatches(c.slug,words).slice(0,3) : [];
  const status = units.length && done >= units.length
    ? '<span class="mod-pill mod-pill-done">Completed</span>'
    : started ? `<a class="course-row-continue" href="${dashEscape(href(resolveCourseActiveLesson(c.slug, units, completedSet, lastActivity)))}" aria-label="Continue ${dashEscape(c.title)}">Continue</a>` : '';
  const symbol = options.numbered && Number.isInteger(c.index) ? String(c.index + 1) : c.index === 0 ? '<>' : c.symbol || c.title.slice(0, 2);
  return `<article class="course-row" id="${dashEscape((options.idPrefix || 'card-') + c.slug)}">
    <span class="course-row-mark" aria-hidden="true">${dashEscape(symbol)}</span>
    <div class="course-row-copy"><h3><a href="${dashEscape(href())}">${dashEscape(c.title)}</a></h3><p>${dashEscape(summary)}</p>
      ${hits.length ? `<p class="course-row-hits">Lessons: ${hits.map(({ unit, index }) => `<a href="${dashEscape(href(index))}">${dashEscape(unit.title)}</a>`).join(', ')}</p>` : ''}
      ${related.length ? `<p class="course-row-hits">Topics · ${related.map(t => `<a href="${dashEscape(t.href)}">${dashEscape(t.title)}</a>`).join(', ')}</p>` : ''}</div>
    <div class="course-row-meta"><span>${units.length} ${units.length === 1 ? 'lesson' : 'lessons'}</span><span>${dashEscape(level)}</span></div>
    <div class="course-row-state">${started ? cardProgressMarkup(c.slug, store) : ''}${status}</div>
    ${typeof bookmark === 'function' ? bookmark(c) : ''}
  </article>`;
}

// ---------------------------------------------------------------------------
// Home is available before the lesson scripts load.
const HOME_QUESTION = {
  ask: 'What will the console print?',
  answers: ['2', '11', 'An error'],
  correct: 1
};

function subjectChoices() {
  const subjects = [
    ['html', 'HTML', '&lt;/&gt;', 'Structure a page'],
    ['css', 'CSS', '#', 'Style a layout'],
    ['javascript', 'JavaScript', 'JS', 'Add interactions'],
    ['typescript', 'TypeScript', 'TS', 'Catch type errors'],
    ['python', 'Python', 'Py', 'Write your first script']
  ];
  return `<section class="study-start" id="subjects" aria-labelledby="study-start-title">
    <div class="section-heading"><h2 id="study-start-title">Pick a subject</h2><a href="?view=all">All 33 courses →</a></div>
    <p>Follow the lessons in order or try a quick exercise.</p>
    <div class="subject-list">${subjects.map(([slug,name,icon,goal]) => `<a data-subject="${slug}" href="?view=study&amp;track=roadmap-${slug}">
      <b aria-hidden="true">${icon}</b><strong>${name}</strong><small>${goal}</small><span aria-hidden="true">↗</span>
    </a>`).join('')}</div>
  </section>`;
}

function renderHome(options = {}) {
  if (options.signal?.aborted) return;
  const q = HOME_QUESTION;
  const target = currentStudyTarget();
  const due = typeof getDueReviewCount === 'function' ? getDueReviewCount() : 0;
  document.title = 'Orbit School · Learn to code in your browser';
  main.innerHTML = `<div class="home">
    <div class="home-hero">
      ${target ? `<div class="home-pitch resume-home">
        <p class="home-label">${dashEscape(target.course)} · ${dashEscape(target.summary || (target.exercise ? 'Quick exercise' : 'Step ' + (target.step+1)))}</p>
        <h1>${dashEscape(target.title)}</h1>
        <p class="lead">${dashEscape(target.prompt || 'Pick up where you left off. Your work is saved in this browser.')}</p>
        <div class="actions"><a class="primary" href="${dashEscape(target.href)}">${target.action || 'Continue learning'} →</a>
          <a class="secondary" href="${due ? '?view=review' : '?view=dashboard'}">${due ? 'Review ('+due+' due)' : 'See progress'}</a></div>
        </div>` : `<div class="home-pitch">
        <p class="home-label">Free lessons · No sign-up</p>
        <h1>Learn to code<br>by <em>trying it.</em></h1>
        <p class="lead">Predict what a program will do, run it in your browser, then change the code to see why it works.</p>
        <div class="actions"><a class="primary" href="${dashEscape(pathHref(pathOrder[0], 1))}">Start the first lesson →</a>
          <a class="secondary" href="#subjects">Choose a subject</a></div>
        <p class="home-terms">Up first · How the web works · 9 min</p>
      </div>`}
      ${target ? `<section class="return-path"><h2>What’s next?</h2>
        <a href="?path=web"><strong>Learning path</strong><small>See which course comes next</small></a>
        <a href="?view=plan#project"><strong>Build a project</strong><small>Put your skills to work in Lead Tracker</small></a>
        <a href="?view=sync"><strong>Back up your work</strong><small>Keep a copy or move to another device</small></a></section>` :
      `<section class="home-try" aria-labelledby="home-ask">
        <div class="demo-file"><span>Try it now</span><span>JavaScript</span></div>
        <pre class="home-code"><code><i>1</i> <b>let</b> seats = <mark id="demo-value">"1"</mark>;
<i>2</i> seats = seats + <mark>1</mark>;
<i>3</i> console.log(seats);</code></pre>
        <fieldset class="choices"><legend id="home-ask">${q.ask}</legend>
        ${q.answers.map((answer,i) => `<button type="button" class="choice" data-home-choice="${i}" aria-pressed="false"><span>${answer}</span></button>`).join('')}</fieldset>
        <div id="home-result" role="status">Choose an answer to run the code.</div>
        <button id="demo-toggle" hidden type="button"></button>
      </section>`}
    </div>
    ${subjectChoices()}
    ${target ? '' : `<section class="home-route"><div><h2>Want a guided route?</h2><p>Go from your first web page to a full-stack project in seven stages.</p></div>
    <a href="?path=web" class="secondary">Explore the learning path →</a></section>`}
  </div>`;
  if (target) return;
  const result = document.querySelector('#home-result');
  const toggle = document.querySelector('#demo-toggle');
  const buttons = [...document.querySelectorAll('[data-home-choice]')];
  let asText = true;
  function runExample() {
    const seats = asText ? '1' : 1;
    document.querySelector('#demo-value').textContent = asText ? '"1"' : '1';
    result.innerHTML = `<strong>${buttons.some(b=>b.dataset.result==='right')?'Correct. ':buttons.some(b=>b.dataset.result==='wrong')?'Not quite. ':''}Output · ${seats + 1}</strong> ${asText ? 'The quotes make “1” text. The + joins the two digits.' : 'Without quotes both values are numbers, so + adds them.'}`;
    toggle.hidden = false;
    toggle.textContent = asText ? 'Remove the quotes and run again →' : 'Put the quotes back →';
  }
  for (const button of buttons) button.onclick = () => {
    markAnswer(buttons, button, Number(button.dataset.homeChoice) === (asText ? q.correct : 0));
    runExample();
  };
  if (toggle) toggle.onclick = () => {
    asText = !asText;
    markAnswer(buttons, null, false);
    runExample();
  };
}

// Only topics with a diagram of their own get one. Other lessons draw their two worked cases instead.
function lessonDiagramSpec(c, unit, current, file) {
  return typeof resolveTopicDiagram === 'function' ? resolveTopicDiagram(c, unit, current, file) : null;
}

function lessonFlowDiagramMarkup(c, unit, current, file) {
  const spec = lessonDiagramSpec(c, unit, current, file);
  if (!spec) return '';
  const text = value => dashEscape(value).replace(/-&gt;|->/g, '→');
  return `<section class="diagram-card" aria-label="How this topic fits together">
    <div class="diagram-head">
      <div><strong>${text(spec.caption)}</strong><small>${text(spec.subtitle)}</small></div>
      <button type="button" class="secondary diagram-replay" data-diagram-replay>Play</button>
    </div>
    <div class="diagram-flow">
      ${spec.nodes.map((node, i) => `
        ${i > 0 ? '<span class="diagram-arrow" aria-hidden="true">→</span>' : ''}
        <div class="diagram-col" data-diagram-step="${i}">
          <div class="diagram-box${i === 2 ? ' is-primary' : i === 1 ? ' is-tint' : ''}">
            <strong>${text(node.label)}</strong>
            <span>${text(node.sub)}</span>
          </div>
          ${node.failTitle ? `<div class="diagram-branch"><span class="diagram-down" aria-hidden="true">↓</span><div class="diagram-fail"><strong>${text(node.failTitle)}</strong><span>${text(node.failNote)}</span></div></div>` : ''}
        </div>
      `).join('')}
    </div>
  </section>`;
}

function bindLessonFlowDiagram(root = document, signal = undefined) {
  const card = root?.querySelector?.('.diagram-card') || document.querySelector('.diagram-card');
  if (!card || signal?.aborted) return;
  const cols = [...card.querySelectorAll('[data-diagram-step]')];
  const replayBtn = card.querySelector('[data-diagram-replay]');
  let timers = [];
  function clearTimers() {
    for (const id of timers) clearTimeout(id);
    timers = [];
  }
  function activate(stepIdx) {
    cols.forEach((col, i) => col.classList.toggle('is-diagram-active', i === stepIdx));
  }
  function play() {
    clearTimers();
    if (!cols.length) return;
    activate(0);
    for (let i = 1; i < cols.length; i++) {
      timers.push(setTimeout(() => {
        if (!signal?.aborted) activate(i);
      }, i * 650));
    }
    timers.push(setTimeout(() => {
      if (!signal?.aborted) cols.forEach(col => col.classList.remove('is-diagram-active'));
    }, cols.length * 650 + 400));
  }
  if (replayBtn) {
    replayBtn.addEventListener('click', play, signal ? { signal } : undefined);
  }
  signal?.addEventListener('abort', clearTimers, { once: true });
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('pagehide', clearTimers, signal ? { once: true, signal } : { once: true });
  }
}

function renderRoadmapInlineModuleRows(c, entries) {
  const store = resolveStorage();
  const units = (typeof lessons !== 'undefined' && lessons[c.slug]) || [];
  const completedSet = resolveCourseCompletedSet(c.slug, units.length, store);
  const lastActivity = typeof getLastActivity === 'function' ? getLastActivity(store) : null;
  const activeIndex = resolveCourseActiveLesson(c.slug, units, completedSet, lastActivity);
  const state = { store, completedSet, lastActivity, activeIndex };
  return `<div class="mod-lessons mod-lessons-inline">${entries.map(({ unit, index }, pos) => moduleLessonRowMarkup(c, unit, index, pos + 1, state)).join('')}</div>`;
}
