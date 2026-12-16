// The one place that says which course comes after which, and what each one builds on.
// It loads with the first page, before the roadmap lessons, so it keeps the titles and
// lesson counts of the roadmap tracks itself. A test compares them with the real lessons.

// routes run side by side. choose: pick one route. optional: the main path skips it.
const courseStages = [
  {
    id: 'start', title: 'How the web works',
    can: 'Explain what happens between typing an address and seeing a page, and save your work with Git.',
    routes: [{ courses: ['roadmap-foundations'] }]
  },
  {
    id: 'pages', title: 'Build pages',
    can: 'Build a page that adapts to any screen and works with a keyboard and a screen reader.',
    routes: [{ courses: ['online-html', 'roadmap-html', 'roadmap-css', 'modern-css', 'online-accessibility'] }]
  },
  {
    id: 'program', title: 'Program the browser',
    can: 'Load data, react to what people do, and ship a small app without a framework.',
    routes: [{ courses: ['roadmap-javascript', 'practical-javascript', 'browser-apis', 'modern-web-development'] }]
  },
  {
    id: 'types', title: 'Add types',
    can: 'Let the editor catch mistakes before the code runs.',
    routes: [{ courses: ['online-typescript', 'roadmap-typescript', 'typescript'] }]
  },
  {
    id: 'framework', title: 'Choose one framework', choose: true,
    can: 'Build screens out of components that update themselves when data changes.',
    lead: 'web-frameworks-seminar',
    routes: [
      { name: 'React', courses: ['online-react', 'roadmap-react', 'react', 'react-advanced'] },
      { name: 'Angular', courses: ['angular', 'angular-advanced'] },
      { name: 'Vue', courses: ['vue'] },
      { name: 'Svelte', courses: ['svelte'] },
      { name: 'Solid', courses: ['solidjs'] },
      { name: 'Lit', courses: ['lit'] }
    ]
  },
  {
    id: 'servers', title: 'Servers and data',
    can: 'Store data safely and serve it to a page through an API you have tested.',
    routes: [
      { name: 'Server', courses: ['roadmap-node', 'nodejs'] },
      { name: 'Database', courses: ['online-postgresql', 'roadmap-databases', 'postgresql-for-developers'] },
      { name: 'Python', optional: true, courses: ['roadmap-python'] },
      { name: 'Java', optional: true, courses: ['roadmap-java'] }
    ]
  },
  {
    id: 'ship', title: 'Design and ship',
    can: 'Release code a team can trust, and plan a system that copes with growth.',
    routes: [{ courses: ['roadmap-engineering', 'roadmap-system-design'] }]
  }
];

// core: how many lessons to finish before moving on. The rest can wait until they are useful.
const pathTracks = {
  'roadmap-foundations': { title: 'Foundations', lessons: 15, core: 5 },
  'roadmap-html': { title: 'HTML', lessons: 12, core: 8 },
  'roadmap-css': { title: 'CSS', lessons: 17, core: 12 },
  'roadmap-javascript': { title: 'JavaScript', lessons: 29, core: 20 },
  'roadmap-typescript': { title: 'TypeScript', lessons: 15, core: 11 },
  'roadmap-react': { title: 'React.js', lessons: 26, core: 14 },
  'roadmap-node': { title: 'Node.js', lessons: 22, core: 14 },
  'roadmap-python': { title: 'Python', lessons: 39, core: 14 },
  'roadmap-java': { title: 'Java', lessons: 16, core: 13 },
  'roadmap-databases': { title: 'Databases and SQL', lessons: 17, core: 10 },
  'roadmap-system-design': { title: 'System Design', lessons: 33, core: 20 },
  'roadmap-engineering': { title: 'Engineering Practices', lessons: 17, core: 10 }
};

// Courses that assume nothing are left out.
const courseNeeds = {
  'roadmap-html': ['online-html'],
  'roadmap-css': ['roadmap-html'],
  'modern-css': ['roadmap-css'],
  'online-accessibility': ['roadmap-html', 'roadmap-css'],
  'roadmap-javascript': ['online-html'],
  'practical-javascript': ['roadmap-javascript'],
  'browser-apis': ['roadmap-javascript'],
  'modern-web-development': ['roadmap-html', 'roadmap-css', 'roadmap-javascript'],
  'online-typescript': ['roadmap-javascript'],
  'roadmap-typescript': ['online-typescript'],
  'typescript': ['roadmap-typescript'],
  'web-frameworks-seminar': ['roadmap-html', 'roadmap-javascript'],
  'online-react': ['roadmap-javascript'],
  'roadmap-react': ['online-react'],
  'react': ['online-react'],
  'react-advanced': ['roadmap-react'],
  'angular': ['online-typescript'],
  'angular-advanced': ['angular'],
  'vue': ['roadmap-javascript'],
  'svelte': ['roadmap-javascript'],
  'solidjs': ['online-react'],
  'lit': ['browser-apis'],
  'roadmap-node': ['roadmap-javascript'],
  'nodejs': ['roadmap-node'],
  'roadmap-databases': ['online-postgresql'],
  'postgresql-for-developers': ['roadmap-databases'],
  'roadmap-engineering': ['roadmap-javascript'],
  'roadmap-system-design': ['roadmap-node', 'roadmap-databases']
};

// The three lessons that best show someone is ready to build on a course.
const readyLessons = {
  'online-html': ['Connect a label to its field', 'Choose a button type inside a form', 'Mark up page landmarks'],
  'roadmap-html': ['Forms', 'Semantic HTML', 'Accessibility basics'],
  'roadmap-css': ['The box model', 'Specificity and the cascade', 'Responsive design and media queries'],
  'roadmap-javascript': ['Functions', 'Array methods: map, filter, reduce and friends', 'async and await'],
  'browser-apis': ['Read repeated URL filters', 'Stop listening with an AbortSignal', 'Let a custom event reach its parent'],
  'online-typescript': ['Narrow a value before using it', 'Model optional and literal fields', 'Write a generic function'],
  'roadmap-typescript': ['Narrowing', 'Generics', 'Utility types'],
  'online-react': ['Render a component from data', 'Update the screen with state', 'Render a list with stable keys'],
  'roadmap-react': ['State with useState', 'Lists and keys', 'useEffect'],
  'angular': ['Calculate a value from a signal', 'Bind a number input to a booking', 'Render results and an empty state'],
  'roadmap-node': ['Express: routes', 'Validating input', 'A raw HTTP server'],
  'online-postgresql': ['Filter rows with WHERE', 'Combine tables with a JOIN', 'Summarise rows with GROUP BY'],
  'roadmap-databases': ['JOINs', 'Transactions and ACID', 'Indexes']
};

const PATH_PROJECT = { href: '?view=plan#project', title: 'Build the Lead Tracker project' };

function stageCourses(stage) {
  return [...(stage.lead ? [stage.lead] : []), ...stage.routes.flatMap(route => route.courses)];
}
const pathOrder = courseStages.flatMap(stageCourses);

function pathText(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function pathHref(slug, lesson) {
  return (slug.startsWith('roadmap-') ? '?view=roadmap&course=' : '?course=') + encodeURIComponent(slug) + (lesson ? '&lesson=' + lesson : '');
}
function byPathOrder(list) {
  return [...list].sort((a, b) => pathOrder.indexOf(a.slug) - pathOrder.indexOf(b.slug));
}

// Title, size and progress of one course, whether or not its lessons have loaded.
function pathCourse(slug) {
  const track = pathTracks[slug];
  const loaded = courses.find(c => c.slug === slug);
  const total = track ? track.lessons : (lessons[slug] || []).length;
  const core = track ? track.core : total;
  let done = [];
  try { done = JSON.parse(localStorage.getItem('orbit-school.completed.' + slug)) || []; } catch {}
  done = new Set((Array.isArray(done) ? done : []).filter(i => Number.isInteger(i) && i >= 0 && i < total));
  let coreDone = 0;
  for (const i of done) if (i < core) coreDone++;
  return {
    slug, title: track?.title || loaded?.title || slug, total, core, done: done.size, coreDone,
    enough: total > 0 && coreDone >= core, href: pathHref(slug)
  };
}

function courseStage(slug) {
  return courseStages.find(stage => stageCourses(stage).includes(slug)) || null;
}
// In a stage where you choose, the chosen route is the one with progress. React is the default.
function chosenRoute(stage) {
  return stage.routes.find(route => route.courses.some(slug => pathCourse(slug).done)) || stage.routes[0];
}
function mainCourses(stage) {
  if (stage.choose) return [stage.lead, ...chosenRoute(stage).courses];
  return stage.routes.filter(route => !route.optional).flatMap(route => route.courses);
}
function nextCourse(slug) {
  const at = courseStages.findIndex(stage => stageCourses(stage).includes(slug));
  if (at < 0) return null;
  const stage = courseStages[at];
  if (slug === stage.lead) return chosenRoute(stage).courses[0];
  const routeAt = stage.routes.findIndex(route => route.courses.includes(slug));
  const route = stage.routes[routeAt];
  const later = route.courses[route.courses.indexOf(slug) + 1];
  if (later) return later;
  if (!stage.choose) {
    const nextRoute = stage.routes.slice(routeAt + 1).find(r => !r.optional);
    if (nextRoute) return nextRoute.courses[0];
  }
  const nextStage = courseStages[at + 1];
  return nextStage ? nextStage.lead || nextStage.routes[0].courses[0] : null;
}
// The first course on the main path that still has lessons to finish.
function pathPosition() {
  for (const stage of courseStages) {
    for (const slug of mainCourses(stage)) if (!pathCourse(slug).enough) return slug;
  }
  return null;
}
function firstOpenLesson(slug) {
  const { total } = pathCourse(slug);
  let done = [];
  try { done = JSON.parse(localStorage.getItem('orbit-school.completed.' + slug)) || []; } catch {}
  for (let i = 0; i < total; i++) if (!done.includes?.(i)) return i + 1;
  return 1;
}

function pathProgressText(info) {
  const lessonsText = info.total + (info.total === 1 ? ' lesson' : ' lessons');
  if (info.done >= info.total) return 'All ' + lessonsText + ' done';
  if (info.enough) return info.done + ' of ' + info.total + ' done, enough to move on';
  if (info.done) return info.done + ' of ' + info.total + ' done';
  return info.core < info.total ? `${lessonsText}, do the first ${info.core}` : lessonsText;
}
function pathStopMarkup(slug, here) {
  const info = pathCourse(slug);
  const state = info.enough ? 'done' : info.done ? 'started' : 'ahead';
  return `<li class="path-stop" data-state="${state}"${slug === here ? ' data-here="true"' : ''}><a href="${pathText(info.href)}"${slug === here ? ' aria-current="step"' : ''}>${pathText(info.title)}</a><small>${pathText(pathProgressText(info))}</small>${slug === here ? '<span class="path-here">You are here</span>' : ''}</li>`;
}
function pathMarkup() {
  const here = pathPosition();
  const hereStage = here ? courseStages.indexOf(courseStage(here)) : courseStages.length;
  const started = pathOrder.some(slug => pathCourse(slug).done);
  const target = here ? pathCourse(here) : null;
  const action = target
    ? `<a class="primary" href="${pathText(pathHref(here, firstOpenLesson(here)))}">${started ? 'Continue: ' + pathText(target.title) : 'Start the first lesson'}</a>`
    : `<a class="primary" href="${PATH_PROJECT.href}">${PATH_PROJECT.title}</a>`;
  return `<div class="actions">${action}<a class="secondary" href="?view=plan">Choose a shorter plan</a><a href="?view=plan#project" class="path-project">View the project</a></div>
    <ol class="path-map">${courseStages.map((stage, i) => `<li class="path-stage" data-state="${i < hereStage ? 'done' : i === hereStage ? 'here' : 'ahead'}">
      <div class="path-stage-head"><h2><span class="path-number">${i + 1}</span>${pathText(stage.title)}</h2><p>${pathText(stage.can)}</p></div>
      ${stage.lead ? `<div class="path-line"><ol class="path-stops">${pathStopMarkup(stage.lead, here)}</ol></div>` : ''}
      ${stage.routes.map(route => `<div class="path-line${route.name ? ' path-branch' : ''}">${route.name ? `<h3>${pathText(route.name)}${route.optional ? ' <small>optional</small>' : ''}</h3>` : ''}<ol class="path-stops">${route.courses.map(slug => pathStopMarkup(slug, here)).join('')}</ol></div>`).join('')}
    </li>`).join('')}</ol>`;
}

// ---------------------------------------------------------------------------
// Course pages: what to know first, a short check, and one next step.
// ---------------------------------------------------------------------------
function beforeCourseMarkup(c) {
  const needs = (courseNeeds[c.slug] || []).map(pathCourse);
  if (!needs.length) return '<section class="before-course" aria-labelledby="before-title"><h2 id="before-title">Before this course</h2><p>You don’t need to know anything first. You can start here.</p></section>';
  const ready = needs.every(info => info.enough);
  return `<section class="before-course" aria-labelledby="before-title"><h2 id="before-title">Before this course</h2>
    <p>${ready ? 'You have finished what this course builds on.' : needs.length > 1 ? 'This course builds on these:' : 'This course builds on:'}</p>
    <ul>${needs.map(info => `<li data-state="${info.enough ? 'done' : 'ahead'}"><a href="${pathText(info.href)}">${pathText(info.title)}</a> <span>${pathText(pathProgressText(info))}</span></li>`).join('')}</ul>
    ${ready ? '' : readyCheckMarkup(c)}</section>`;
}

// Three questions from the courses this one builds on, reusing their lesson checkpoints.
function readyQuestions(slug) {
  const needs = courseNeeds[slug] || [];
  const picks = [];
  for (let i = 0; i < 3; i++) for (const need of needs) {
    const title = readyLessons[need]?.[i];
    const item = title && typeof itemsByCourse !== 'undefined' ? itemsByCourse.get(need)?.get(title) : null;
    const index = (lessons[need] || []).findIndex(unit => unit.title === title);
    if (item && index >= 0 && picks.length < 3) picks.push({ need, title, index, ask: item[3], right: item[4], wrong: item[5], why: item[6] });
  }
  return picks;
}
function readyCheckMarkup(c) {
  const questions = readyQuestions(c.slug);
  if (!questions.length) return '';
  return `<details class="ready-check" data-ready="${pathText(c.slug)}"><summary>Already know this? Try ${questions.length} questions</summary>
    ${questions.map((q, n) => {
      const answers = n % 2 ? [[0, q.wrong], [1, q.right]] : [[1, q.right], [0, q.wrong]];
      return `<fieldset class="choices" data-ready-question="${n}"><legend>${pathText(q.ask)}</legend>${answers.map(([right, text]) => `<button type="button" class="choice" data-ready-answer="${right}" aria-pressed="false"><span>${pathText(text)}</span></button>`).join('')}<p class="ready-why" role="status"></p></fieldset>`;
    }).join('')}<p class="ready-result" role="status"></p></details>`;
}
function bindReadyCheck(c, root) {
  const box = root?.querySelector?.('.ready-check');
  if (!box) return;
  const questions = readyQuestions(c.slug);
  const key = 'orbit.ready.' + c.slug;
  let answers = {};
  try { answers = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  const show = (field, n) => {
    const q = questions[n], right = answers[n];
    if (right !== 0 && right !== 1) return;
    const buttons = [...field.querySelectorAll('[data-ready-answer]')];
    markAnswer(buttons, buttons.find(b => Number(b.dataset.readyAnswer) === right), right === 1);
    field.querySelector('.ready-why').innerHTML = pathText(answerFeedback(right === 1, q.why)) +
      (right ? '' : ` <a href="${pathText(pathHref(q.need, q.index + 1))}">Open the lesson: ${pathText(q.title)}</a>`);
  };
  const total = () => {
    if (questions.some((_, n) => answers[n] === undefined)) return;
    const right = questions.filter((_, n) => answers[n] === 1).length;
    box.querySelector('.ready-result').textContent = right === questions.length
      ? `${right} of ${questions.length}. You know enough to start.`
      : `${right} of ${questions.length}. Open the ${questions.length - right === 1 ? 'lesson' : 'lessons'} linked above first, then start.`;
  };
  box.querySelectorAll('[data-ready-question]').forEach(field => {
    const n = Number(field.dataset.readyQuestion);
    show(field, n);
    field.querySelectorAll('[data-ready-answer]').forEach(button => {
      button.onclick = () => {
        answers[n] = Number(button.dataset.readyAnswer);
        try { localStorage.setItem(key, JSON.stringify(answers)); } catch {}
        show(field, n);
        total();
      };
    });
  });
  total();
}

function courseSummary(slug) {
  const text = (typeof guides !== 'undefined' && guides[slug]?.[0]) || '';
  // Roadmap descriptions run to several sentences. The first one says what the course is.
  return pathTracks[slug] ? text.match(/^.+?[.!?](?=\s|$)/)?.[0] || text : text;
}
function nextCourseMarkup(c) {
  const slug = nextCourse(c.slug);
  const stage = courseStage(c.slug);
  if (!slug) return `<section class="next-course" id="next-course" aria-labelledby="next-title"><h2 id="next-title">Next: ${pathText(PATH_PROJECT.title)}</h2><p>This is the last course on the path. The project uses all of it.</p><div class="actions"><a class="primary" href="${PATH_PROJECT.href}">Open the project</a><a class="secondary" href="?path=web">See the whole path</a></div></section>`;
  const info = pathCourse(slug);
  const others = stage?.lead === c.slug ? stage.routes.filter(route => !route.courses.includes(slug)) : [];
  return `<section class="next-course" id="next-course" aria-labelledby="next-title"><h2 id="next-title">Next course: ${pathText(info.title)}</h2><p>${pathText(courseSummary(slug))}</p>
    ${others.length ? `<p>Or choose another framework: ${others.map(route => `<a href="${pathText(pathHref(route.courses[0]))}">${pathText(route.name)}</a>`).join(', ')}</p>` : ''}
    <div class="actions"><a class="primary" href="${pathText(info.href)}">Open ${pathText(info.title)}</a><a class="secondary" href="?path=web">See the whole path</a></div></section>`;
}

// Shown in place of the step buttons when a learner finishes a course, or enough of one to move on.
function courseFinishMarkup(c, index) {
  const info = pathCourse(c.slug);
  const last = index === info.total - 1;
  if (!last && !(index === info.core - 1 && info.enough)) return '';
  const slug = nextCourse(c.slug), next = slug ? pathCourse(slug) : null;
  const nextLink = next ? `<a class="primary" href="${pathText(next.href)}">Next course: ${pathText(next.title)}</a>` : `<a class="primary" href="${PATH_PROJECT.href}">${PATH_PROJECT.title}</a>`;
  if (!last) return `<section class="course-finish" tabindex="-1"><h2>You know enough ${pathText(info.title)} to move on</h2>
    <p>The ${info.total - info.core} lessons left in this course are more advanced. Do them now, or come back when you need them.</p>
    <div class="actions">${nextLink}<a class="secondary" href="${pathText(pathHref(c.slug, index + 2))}">Keep going here</a></div></section>`;
  const open = info.total - info.done;
  // A roadmap track is one part of its stage, so its promise only holds once the whole stage is done.
  const stage = courseStage(c.slug);
  const can = !c.roadmap ? guides[c.slug]?.[2] : stage && mainCourses(stage).every(s => pathCourse(s).enough) ? stage.can : '';
  if (open) return `<section class="course-finish" tabindex="-1"><h2>That was the last lesson</h2>
    <p>${open === 1 ? 'One earlier lesson is' : open + ' earlier lessons are'} still open in ${pathText(info.title)}.</p>
    <div class="actions"><a class="primary" href="${pathText(pathHref(c.slug, firstOpenLesson(c.slug)))}">Go to the open lesson</a>${nextLink.replace('class="primary"', 'class="secondary"')}</div></section>`;
  return `<section class="course-finish" tabindex="-1"><h2>You finished ${pathText(info.title)}</h2>
    ${can ? `<p><strong>What you can do now:</strong> ${pathText(can)}</p>` : ''}
    <div class="actions">${nextLink}<a class="secondary" href="?view=portfolio&amp;cert=${encodeURIComponent(c.slug)}#certificates">Get your certificate</a></div></section>`;
}
