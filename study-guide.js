// Study guides extend the original lesson order. Extra practice never awards a course certificate.
const studySubjects = ['roadmap-html', 'roadmap-css', 'roadmap-javascript', 'roadmap-typescript', 'roadmap-python'];
const studyUrl = (slug, id = '') => '?view=study&track=' + encodeURIComponent(slug) + (id ? '&exercise=' + encodeURIComponent(id) : '');
const studyDoneKey = (slug, id) => 'orbit.study.' + slug + '.' + id + '.check';

function exercisesFor(slug) {
  return (topicExercises[slug] || []).map(([lesson, id, title, goal, code, answer, alternative, reason]) => ({
    lesson, id, title, goal, code, answer, alternative, reason,
    done: readStorageItem(resolveStorage(), studyDoneKey(slug, id)) === 'passed'
  }));
}

function lessonStudyLinks(c, index) {
  const group = exercisesFor(c.slug).filter(x => x.lesson === index + 1);
  if (!group.length) return '';
  return `<section class="study-extras"><h3>Try it yourself</h3>
    ${group.map(x => `<a href="${studyUrl(c.slug, x.id)}">${escapeHtml(x.title)}<span>${x.done ? '✓ Solved' : 'Try →'}</span></a>`).join('')}</section>`;
}

function studyTopics(c) {
  const exercises = exercisesFor(c.slug);
  const units = lessons[c.slug];
  const done = readValidIndexSet(resolveStorage(), 'orbit-school.completed.' + c.slug, units.length);
  return units.map((unit, index) => {
    const activities = addLessonActivities(c, unit, lessonSteps(c, index, unit));
    const practice = activities.findIndex(a => a.kind === 'Practice') + 1;
    const extras = exercises.filter(x => x.lesson === index + 1);
    const href = '?course=' + encodeURIComponent(c.slug) + '&lesson=' + (index + 1);
    return { index, unit, href, practice, extras, done: done.has(index),
      searchable: [c.title, unit.title, unit.introduction, ...extras.flatMap(x => [x.title, x.goal, x.code, x.answer, x.alternative, x.reason])].join(' ').toLowerCase() };
  });
}

function renderStudyGuide() {
  const c = courses.find(item => item.slug === params.get('track')) || courses.find(item => item.slug === studySubjects[0]);
  const exercises = exercisesFor(c.slug);
  const active = exercises.find(x => x.id === params.get('exercise'));
  if (active) return renderStudyExercise(c, exercises, active);

  const topics = studyTopics(c);
  const completedCount = topics.filter(t => t.done).length;
  const solved = exercises.filter(x => x.done).length;
  const next = topics.find(t => !t.done);
  const nextExtra = exercises.find(x => !x.done);
  const title = escapeHtml(c.title);
  document.title = c.title + ' · Study by topic · Orbit School';
  main.innerHTML = `<div class="study-page">
    <div class="study-switch"><a class="back" href="?view=all">← All courses</a>
      <label>Change course <select id="study-course">${courses.map(item => `<option value="${item.slug}" ${item === c ? 'selected' : ''}>${escapeHtml(item.title)}</option>`).join('')}</select></label>
    </div>
    <div class="study-layout">
      <aside class="study-summary"><p class="study-eyebrow">Lessons and practice</p>
        <h1>${title}</h1>
        <p>${exercises.length ? 'Learn opens the full explanation. Predict lets you guess the result. Practice takes you to the editor. For a smaller task, pick a quick exercise.' : 'Open a lesson for a worked example and a prediction, or jump straight to hands-on practice.'}</p>
        <label>${completedCount} of ${topics.length} lessons complete<progress value="${completedCount}" max="${topics.length}"></progress></label>
        ${exercises.length ? `<label>${solved} of ${exercises.length} quick exercises solved<progress value="${solved}" max="${exercises.length}"></progress></label>` : ''}
        <div class="actions"><a class="primary" href="${(next || topics[0]).href}">${!next ? 'Review lessons' : completedCount ? 'Continue lessons' : 'Start first lesson'} →</a>
        ${nextExtra ? `<a class="secondary" href="${studyUrl(c.slug,nextExtra.id)}">${solved ? 'Continue quick exercises' : 'Try a quick exercise'}</a>` : ''}</div>
        <a class="study-text-link" href="?course=${c.slug}">Course overview</a>
      </aside>
      <section class="study-index" aria-label="Topic list">
        <label class="searchbar">⌕ <input type="search" id="study-search" aria-label="Find a topic in this course" placeholder="Find a topic in ${title}"></label>
        <div class="study-filters"><span role="status" id="study-count"></span><label><input type="checkbox" id="study-open"> Unfinished only</label></div>
        <div id="study-list"></div>
      </section>
    </div></div>`;
  const search = main.querySelector('#study-search');
  const open = main.querySelector('#study-open');
  const list = main.querySelector('#study-list');
  function update() {
    const words = search.value.toLowerCase().trim().split(/\s+/);
    const rows = topics.filter(t => (!open.checked || !t.done || t.extras.some(x => !x.done)) &&
      words.every(word => t.searchable.includes(word)));
    main.querySelector('#study-count').textContent = rows.length + (rows.length === 1 ? ' topic' : ' topics');
    list.innerHTML = rows.map(t => `<article class="study-topic" id="topic-${t.index+1}"${location.hash === '#topic-' + (t.index+1) ? ' aria-current="location"' : ''}>
      ${lessonRingSvg(t.index + 1, t.done ? 1 : 0, t.done ? 'completed' : '')}
      <div><small>${escapeHtml(t.unit.section || t.unit.level || c.level)}${t.done ? ' · Completed' : ''}</small>
      <h2><a href="${t.href}">${escapeHtml(t.unit.title)}</a></h2>
      <div class="study-links"><a href="${t.href}">Learn</a><a href="${t.href}&step=1">Predict</a>
      <a href="${t.href}&step=${t.practice}">Practice</a></div>
      ${t.extras.length ? `<p class="mini-title">Quick exercises</p><ul aria-label="Quick exercises">${t.extras.filter(x => !open.checked || !x.done).map(x =>
        `<li><a href="${studyUrl(c.slug,x.id)}"><span>${escapeHtml(x.title)}</span><small>${x.done ? '✓ Solved' : 'Try →'}</small></a></li>`).join('')}</ul>` : ''}
      </div></article>`).join('') || '<p class="empty">No topics match. <button type="button" class="secondary" id="study-reset">Show all topics</button></p>';
    const reset = list.querySelector('#study-reset');
    if (reset) reset.onclick = () => { search.value = ''; open.checked = false; update(); search.focus(); };
  }
  search.oninput = update;
  open.onchange = update;
  main.querySelector('#study-course').onchange = e => navigateTo(studyUrl(e.target.value));
  update();
  list.querySelector('[aria-current="location"]')?.scrollIntoView();
}

async function runStudyCode(slug, source, signal, output) {
  if (slug === 'roadmap-html' || slug === 'roadmap-css') {
    const frame = document.createElement('iframe');
    frame.title = 'Your live preview';
    frame.setAttribute('sandbox', 'allow-scripts allow-forms');
    frame.srcdoc = previewDocument(source);
    output.replaceChildren(frame);
    return;
  }
  const show = text => { if (!signal.aborted) output.textContent = text; };
  show('Running…');
  try {
    if (slug === 'roadmap-python') {
      const result = await runPythonSnippet(source, [], signal, show);
      // Start with the actionable message, leaving out the interpreter's wrapper frames.
      const text = result.text || '';
      const line = text.match(/File "lesson\.py", line (\d+)/)?.[1];
      show(result.error || (result.failed ? (line ? 'Line ' + line + ' · ' : '') + text.trim().split('\n').at(-1) : text));
    } else if (slug === 'roadmap-typescript') {
      const result = await compileTypedSource(source, false, '__typedPlayback', { signal });
      show(result.error ? 'Line ' + result.line + ' · ' + result.error : 'Type check passed. No compiler errors.');
    } else {
      const result = await runJsCase('async function solve() {\n' + source + '\n}', null, null, signal);
      show([...(result.lines || []), result.error].filter(Boolean).join('\n') || 'Finished with no console output.');
    }
  } catch (error) {
    show(error.message || 'Could not start this example. Try again.');
  }
}

function renderStudyExercise(c, exercises, x) {
  const position = exercises.indexOf(x);
  const next = exercises.slice(position + 1).find(item=>!item.done) || exercises.slice(0,position).find(item=>!item.done);
  const related = lessons[c.slug][x.lesson - 1];
  savePlanValue('orbit.study.resume', JSON.stringify({courseSlug:c.slug, courseTitle:c.title,
    exercise:x.id,title:x.title,nextId:next?.id,nextTitle:next?.title}));
  const courseUrl = studyUrl(c.slug);
  const title = escapeHtml(x.title);
  const choices = [x.answer, x.alternative];
  // Keep choices stable on retries, without always putting the answer first.
  if ([...x.id].reduce((n,ch) => n + ch.charCodeAt(0), 0) % 2) choices.reverse();
  const preview = ['roadmap-html', 'roadmap-css'].includes(c.slug);
  const check = c.slug === 'roadmap-typescript';
  document.title = x.title + ' · ' + c.title + ' · Orbit School';
  main.innerHTML = `<div class="study-page">
    <div class="study-switch"><a class="back" href="${courseUrl}#topic-${x.lesson}">← ${escapeHtml(c.title)} topics</a>
    <span>Quick exercise ${position+1} of ${exercises.length}</span></div>
    <div class="study-layout study-challenge">
      <section><p class="study-eyebrow" id="study-state">${x.done ? '✓ Solved · Try again' : 'Fill the gap'}</p>
      <h1>${title}</h1>
      <fieldset class="choices"><legend>${escapeHtml(x.goal)}</legend>
        ${choices.map((choice,i) => `<button type="button" class="choice" data-snippet="${i}" aria-pressed="false"><b>${i ? 'B' : 'A'}</b><code>${escapeHtml(choice)}</code></button>`).join('')}
      </fieldset>
      <details class="study-help"><summary>Explain the concept first</summary><p>${escapeHtml(x.reason)}</p></details>
      <div id="study-feedback" role="status"></div>
      <div class="actions">
        ${next ? `<a id="study-next" class="secondary" href="${studyUrl(c.slug,next.id)}">Next exercise →</a>` : `<a class="primary" href="${courseUrl}">Review progress →</a>`}
      </div>
      <a class="study-text-link" href="?course=${c.slug}&lesson=${x.lesson}">Full lesson · ${escapeHtml(related.title)}</a>
      </section>
      <section class="study-work"><div class="study-editor"><div class="study-file"><label for="study-code">${escapeHtml(c.title)} example</label><button type="button" id="study-restart">Reset</button></div>
        <textarea id="study-code" spellcheck="false" readonly aria-describedby="study-help" rows="${Math.max(3, x.code.split('\n').length+1)}"></textarea>
        <div class="study-controls"><span id="study-help">Choose A or B to fill the gap.</span>
        <button class="primary" id="study-run" disabled>${preview ? 'Preview' : check ? 'Check types' : 'Run code'}</button></div></div>
        <div class="study-result"><h2>${preview ? 'Live preview' : check ? 'Compiler' : 'Output'}</h2>
        <div id="study-output" role="status"></div></div>
      </section>
    </div></div>`;

  const code = main.querySelector('#study-code');
  const output = main.querySelector('#study-output');
  const feedback = main.querySelector('#study-feedback');
  const explanation = main.querySelector('.study-help');
  const help = main.querySelector('#study-help');
  const run = main.querySelector('#study-run');
  const buttons = [...main.querySelectorAll('[data-snippet]')];
  const state = main.querySelector('#study-state');
  const advance = main.querySelector('#study-next');
  let execution;
  currentRouteSignal().addEventListener('abort', () => execution?.abort(), {once:true});
  function reset() {
    execution?.abort();
    code.value = x.code.replaceAll('§', '____');
    code.readOnly = true;
    run.disabled = true;
    help.textContent = 'Choose A or B to fill the gap.';
    output.textContent = 'Waiting for your choice.';
    feedback.textContent = '';
    explanation.hidden = false;
    explanation.open = false;
    state.textContent = x.done ? '✓ Solved · Try again' : 'Fill the gap';
    markAnswer(buttons, null, false);
  }
  function execute() {
    execution?.abort();
    execution = new AbortController();
    runStudyCode(c.slug, code.value, execution.signal, output);
  }
  buttons.forEach((button, i) => button.onclick = () => {
    const correct = choices[i] === x.answer;
    markAnswer(buttons, button, correct);
    code.value = x.code.replaceAll('§', () => choices[i]);
    code.readOnly = false;
    run.disabled = false;
    help.textContent = 'Edit the code and try another version.';
    explanation.hidden = true;
    feedback.dataset.result = correct ? 'right' : 'wrong';
    feedback.textContent = (correct ? 'Correct. ' : 'Not quite. ') + x.reason;
    if (correct) {
      try {
        localStorage.setItem(studyDoneKey(c.slug,x.id), 'passed');
        x.done = true;
        state.textContent = '✓ Solved';
      } catch { state.textContent = 'Solved · Could not save on this device'; }
      if (advance) advance.className = 'primary';
    }
    execute();
  });
  code.oninput = () => {
    execution?.abort();
    output.textContent = 'Code changed. Run again to see the result.';
  };
  run.onclick = execute;
  main.querySelector('#study-restart').onclick = reset;
  reset();
}
