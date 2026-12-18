// A topic has one home in Courses. Other branches can point at that same
// lesson. Stable IDs leave the numbered lesson sequence and certificates alone.
function buildCourseTopicIndex() {
  const references = new Map(), reverse = new Map(), byCourse = new Map();
  function connect(key, title, refs, context) {
    references.set(key, refs);
    for (const ref of refs) {
      if (!reverse.has(ref)) reverse.set(ref, []);
      reverse.get(ref).push({key, title, context});
    }
  }
  function addLesson(slug, group, id, record, key) {
    const lesson = {slug, group, id, key, guideKey:key.replace(/^full-stack#/,''), title:record.title, explanation:record.description,
      code:record.example || '', href:'?course=' + slug + '&topic=' + encodeURIComponent(id)};
    if (!byCourse.has(slug)) byCourse.set(slug, []);
    byCourse.get(slug).push(lesson);
    return slug + '#' + id;
  }

  // Existing lessons and practical exercises that teach the whole concept.
  const reuse = {
    dependencies:'roadmap-react#exercise-explore-effects',
    cleanup:'roadmap-react#exercise-explore-effects',
    useRef:'roadmap-react#exercise-explore-react-handle',
    useMemo:'roadmap-react#lesson-15', useCallback:'roadmap-react#lesson-15',
    '6-react-profiler':'react-advanced#lesson-2',
    '10-url-state':'browser-apis#lesson-0',
    '13-polling':'roadmap-system-design#lesson-17',
    '13-server-sent-events':'roadmap-system-design#lesson-17',
    '16-long-polling':'roadmap-system-design#lesson-17',
    '18-modular-monolith':'roadmap-engineering#lesson-10',
    '18-event-driven':'roadmap-engineering#lesson-10',
    '18-factory':'roadmap-javascript#exercise-factory',
    '18-strategy':'roadmap-javascript#lesson-25',
    '18-singleton':'roadmap-javascript#lesson-25',
    '22-function-calling':'roadmap-node#exercise-explore-agent',
    '23-testing':'roadmap-engineering#lesson-4'
  };
  const aliases = {
    '16-server-sent-events':'13-server-sent-events',
    '17-api-gateway':'13-api-gateway',
    '18-mvc':'12-mvc-architecture',
    '23-product-requirement-document-prd':'23-prd',
    '23-proof-of-concept-poc':'23-proof-of-concept',
    '24-webrtc':'16-webrtc',
    '24-micro-frontends':'18-micro-frontends',
    '24-serverless-computing':'18-serverless'
  };
  const home = {
    1:'roadmap-foundations', 2:'roadmap-javascript', 4:'roadmap-foundations',
    5:'roadmap-css', 6:'roadmap-react', 7:'roadmap-react', 8:'modern-web-development',
    9:'roadmap-html', 10:'roadmap-react', 11:'roadmap-node', 12:'roadmap-node',
    13:'roadmap-node', 14:'roadmap-databases', 15:'roadmap-node',
    16:'roadmap-system-design', 17:'roadmap-system-design', 18:'roadmap-engineering',
    19:'roadmap-engineering', 20:'roadmap-engineering', 21:'roadmap-system-design',
    22:'roadmap-node', 23:'roadmap-engineering', 24:'modern-web-development'
  };
  const records = new Map();
  function collect(category, topic) {
    records.set(topic.id, {category, topic});
    for (const child of fullStackDetails[topic.id] || []) collect(category, child);
  }
  for (const category of fullStackCategories) {
    for (const group of category.groups) for (const topic of group.topics) collect(category, topic);
  }
  for (const [id, {category, topic}] of records) {
    if (aliases[id]) continue;
    const key = 'full-stack#' + id;
    const refs = topic.source || [reuse[id] ||
      addLesson(home[category.id], category.title, 'topic-' + id, topic, key)];
    connect(key, topic.title, refs, category.title);
  }
  for (const [id, target] of Object.entries(aliases)) {
    connect('full-stack#' + id, records.get(id).topic.title, references.get('full-stack#' + target), records.get(id).category.title);
  }

  // Catalog concepts use course-local topic IDs. A null destination means
  // the course had an overview note but no lesson for this concept.
  const catalog = {
    'modern-web-development':['online-html#lesson-2',1,2,3],
    typescript:['roadmap-typescript#exercise-infer',0,1,2],
    react:['roadmap-react#lesson-0','roadmap-react#lesson-7','roadmap-react#exercise-explore-app-router',2],
    'react-advanced':[null,'roadmap-react#lesson-8',2,'roadmap-react#lesson-23'],
    angular:[null,0,1,null],
    vue:[null,null,0],
    svelte:[1,0,null,2],
    nodejs:['roadmap-node#lesson-2','roadmap-node#lesson-14',1,2],
    'postgresql-for-developers':[1,0,undefined,'roadmap-databases#lesson-10'],
    'angular-advanced':[0,2,1,null],
    solidjs:[0,0,1,null],
    lit:[0,2,'lit#exercise-theory-properties',1],
    'web-frameworks-seminar':[null,0,null,2]
  };
  for (const c of courses) {
    catalog[c.slug]?.forEach((target, i) => {
      if (target === undefined) return; // Already a lesson title in this course.
      const id = 'topic-' + i, key = c.slug + '#' + id, title = c.topics[i];
      const ref = target === null
        ? addLesson(c.slug, c.title, id, {title, description:c.topicNotes[title]}, key)
        : typeof target === 'number' ? c.slug + '#lesson-' + target : target;
      connect(key, title, [ref], c.title);
    });
  }
  const search = new Map();
  for (const [ref, links] of reverse) {
    const [slug] = ref.split('#');
    if (!search.has(slug)) search.set(slug, []);
    const items = search.get(slug);
    for (const {key,title} of links) {
      if (references.get(key)[0] !== ref || items.some(t => t.title === title)) continue;
      if (lessons[slug].some(l => l.title.toLowerCase() === title.toLowerCase())) continue;
      items.push({title, href:courseReferenceHref(ref,byCourse),
        group:ref.includes('#topic-') ? 'Topic lesson' : 'Course topic'});
    }
  }
  return {references, reverse, byCourse, search};
}

const courseTopicIndex = buildCourseTopicIndex();

function topicLessons(slug) {
  return courseTopicIndex.byCourse.get(slug) || [];
}

function topicLessonDone(lesson) {
  return readStorageItem(resolveStorage(), studyDoneKey(lesson.slug, lesson.id)) === 'passed';
}

function courseReferenceHref(ref, byCourse = courseTopicIndex.byCourse) {
  const [slug, id] = ref.split('#');
  if (id.startsWith('exercise-')) return studyUrl(slug, id.slice(9));
  if (id.startsWith('lesson-')) return '?course=' + slug + '&lesson=' + (Number(id.slice(7)) + 1);
  return byCourse.get(slug).find(item => item.id === id).href;
}

function topicBacklinks(slug, id) {
  const topics = courseTopicIndex.reverse.get(slug + '#' + id);
  if (!topics) return '';
  return `<details class="course-tree-links"><summary>Knowledge Tree · ${topics.length} ${topics.length === 1 ? 'topic' : 'topics'}</summary>
    ${topics.map(({key,title,context}) => {
      const [track, topic] = key.split('#');
      const label = topics.some(other => other.key !== key && other.title === title)
        ? title + ' · ' + context : title;
      return `<a href="?view=tree&amp;track=${encodeURIComponent(track)}&amp;topic=${encodeURIComponent(topic)}">${escapeHtml(label)} →</a>`;
    }).join('')}</details>`;
}

function linkedTopicNames(slug, id) {
  return (courseTopicIndex.reverse.get(slug+'#'+id) || []).map(t=>t.title).join(' ');
}

function courseTopicMatches(slug, words = []) {
  const entries = courseTopicIndex.search.get(slug) || [];
  return entries.filter(t => words.every(w => t.title.toLowerCase().includes(w)));
}

function topicLessonJump(c) {
  const total = topicLessons(c.slug).length;
  return total ? `<a class="study-text-link" href="#topic-lessons">Explore ${total} optional topic ${total === 1 ? 'lesson' : 'lessons'} ↓</a>` : '';
}

function topicLessonOutline(c, list = topicLessons(c.slug), expanded = false) {
  if (!list.length) return '';
  const groups = new Map();
  let completed = 0;
  for (const lesson of list) {
    if (!groups.has(lesson.group)) groups.set(lesson.group, []);
    const done = topicLessonDone(lesson);
    if (done) completed++;
    groups.get(lesson.group).push(`<li><a href="${escapeHtml(lesson.href)}">${escapeHtml(lesson.title)}
      <span>${done ? '✓ Complete' : '→'}</span></a></li>`);
  }
  return `<section class="topic-lessons" id="topic-lessons">
    <h2>Topic lessons</h2><p>${completed} of ${list.length} complete · Optional practice</p>
    ${[...groups].map(([group,rows]) => `<details${expanded || groups.size === 1 ? ' open' : ''}>
      <summary>${escapeHtml(group)} <small>${rows.length}</small></summary>
      <ul>${rows.join('')}</ul></details>`).join('')}
  </section>`;
}

function renderTopicLesson(c, id) {
  const list = topicLessons(c.slug);
  const index = list.findIndex(t => t.id === id);
  const lesson = list[index];
  const back = '?course=' + c.slug + '#topic-lessons';
  if (!lesson) {
    document.title = 'Topic unavailable · Orbit School';
    main.innerHTML = `<h1>Topic unavailable</h1>${backLink(escapeHtml(c.title),back)}`;
    return;
  }
  const key = lesson.guideKey;
  const node = {...lesson};
  attachTopicGuide(node, key);
  const [question, answer, alternative] = courseTopicChecks[key];
  const choices = [answer, alternative];
  if ([...key].reduce((n,ch) => n + ch.charCodeAt(0), 0) % 2) choices.reverse();
  const next = list[index+1];
  const esc = escapeHtml;
  document.title = lesson.title + ' · ' + c.title + ' · Orbit School';
  main.innerHTML = `<div class="study-page topic-reader">
    <div class="study-switch">${backLink(esc(c.title),back)}
      <span>Topic lesson ${index+1} of ${list.length}</span></div>
    <div class="study-layout concept-layout">
      <article><p class="study-eyebrow">${esc(lesson.group)}</p>
        <h1>${esc(lesson.title)}</h1>${roadmapParagraphs(lesson.explanation)}
        <div class="kt">${topicGuideMarkup(node)}</div>
      </article>
      <aside class="concept-work">
        <section class="concept-check">
          <p class="study-eyebrow" id="topic-state">${topicLessonDone(lesson) ? '✓ Complete · Try again' : 'Check your understanding'}</p>
          <fieldset class="choices"><legend>${esc(question)}</legend>
            ${choices.map((text,i) => `<button type="button" class="choice" aria-pressed="false"><b>${i?'B':'A'}</b><span>${esc(text)}</span></button>`).join('')}
          </fieldset>
          <p role="status" id="topic-feedback"></p>
          <div class="actions"><a class="secondary" href="${esc(next?.href || back)}">${next ? 'Next · ' + esc(next.title) + ' →' : 'Back to course'}</a></div>
        </section>
        ${topicBacklinks(c.slug,id)}
      </aside>
    </div>
    <dialog class="kt kt-dialog kt-diagram-dialog" aria-labelledby="kt-diagram-title"></dialog>
  </div>`;
  bindExampleCopy(main.querySelector('article'));
  main.querySelector('[data-action="diagram"]').onclick = () => openTopicDiagram(main.querySelector('dialog'),node);
  const buttons = main.querySelectorAll('.concept-check .choice');
  const state = main.querySelector('#topic-state');
  buttons.forEach((button,i) => {
    button.onclick = () => {
      const passed = choices[i] === answer;
      markAnswer(buttons,button,passed);
      main.querySelector('#topic-feedback').textContent = answerFeedback(passed,
        passed ? answer : 'Review the example and try again.');
      if (passed) {
        try {
          localStorage.setItem(studyDoneKey(c.slug,id),'passed');
          state.textContent = '✓ Complete';
        } catch { state.textContent = 'Complete · Could not save on this device'; }
      }
    };
  });
}
