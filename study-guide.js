// Study guides extend the original lesson order. Extra practice never awards a course certificate.
// Keep the existing interactive code exercises first and retain their IDs.
const studySubjects = [...Object.keys(topicExercises), ...courses.map(c=>c.slug).filter(slug=>!topicExercises[slug])];
const studyUrl = (slug, id = '') => '?view=study&track=' + encodeURIComponent(slug) + (id ? '&exercise=' + encodeURIComponent(id) : '');
const studyDoneKey = (slug, id) => 'orbit.study.' + slug + '.' + id + '.check';

function theoryExtension(c, index) {
  const unit = lessons[c.slug][index];
  const row = theoryExtensions[c.slug]?.[unit.title];
  if (!row) return null;
  const [id, title, principle, code, walkthrough, goal, answer, alternative, reason] = row;
  return {kind:'theory', lesson:index+1, id:'theory-'+id, level:['Beginner','Intermediate','Advanced'][index],
    title, principle, code, walkthrough, goal, answer, alternative, reason};
}

function theoryNote(c, index) {
  return theoryNotesByCourse[c.slug]?.[lessons[c.slug][index].title] || theoryExtension(c,index)?.principle;
}

function lessonTheoryMarkup(c, index) {
  const extra = theoryExtension(c,index);
  const note = theoryNote(c,index);
  const links = investigations.filter(x=>x.slug===c.slug && (x.lesson===index+1 || x.also?.includes(index+1)));
  if (!note && !links.length) return '';
  const practice = links.map(x=>`<p><a href="${studyUrl(c.slug,x.id)}">Explore · ${escapeHtml(x.title)} →</a></p>`).join('');
  return `<section class="lesson-insight"><h3>${extra ? escapeHtml(extra.title) : 'A closer look'}</h3>
    ${note ? `<p>${escapeHtml(note)}</p>` : ''}${extra ? `<a href="${studyUrl(c.slug,extra.id)}">Explore the example &amp; try a question →</a>` : ''}
    ${links.length>3 ? `<details><summary>Explore ${links.length} related exercises</summary>${practice}</details>` : practice}</section>`;
}

function extensionOutline(c) {
  if (!theoryExtensions[c.slug]) return '';
  const rows = exercisesFor(c.slug).filter(x=>x.kind==='theory');
  return `<section class="theory-outline" aria-label="Extra theory lessons"><h2>Go deeper</h2>
    <p>Three optional theory lessons with worked examples. Try the question at the end of each one.</p>
    <ol>${rows.map(x=>`<li><a href="${studyUrl(c.slug,x.id)}"><small>${x.level} · ${x.done?'✓ Solved':'Theory'}</small>
      <strong>${escapeHtml(x.title)} →</strong></a></li>`).join('')}</ol></section>`;
}

// A case asks for the missing explanation between an input and an outcome.
// Both alternatives come from the lesson's paired scenarios.
function caseExercise(c,unit,index) {
  const pair = lessonScenarios.get(c.slug)?.get(unit.title);
  if (!pair) return null;
  const which = index % 2;
  const [start, middle, end] = pair[which], other = pair[1-which];
  const sameRule = middle === other[1];
  const id = 'case-' + unit.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
  return {kind:'case', lesson:index+1, id, title:unit.title+' · Explain the result',
    goal:sameRule ? 'Which result follows from this calculation?' : 'Which explanation connects the starting condition to the result?',
    code:start+'\n'+(sameRule ? middle : end), start, detail:sameRule ? middle : end,
    answer:sameRule ? end : middle, alternative:sameRule ? other[2] : other[1],
    principle:theoryNote(c,index), resultLabel:sameRule?'Calculation':'Result',
    reason:`${start} → ${middle} → ${end}`, contrast:other.join(' → ')};
}

function studyItems(slug) {
  const c = courses.find(course=>course.slug===slug);
  if (!c) return [];
  const items = topicExercises[slug]
    ? topicExercises[slug].map(([lesson,id,title,goal,code,answer,alternative,reason])=>({kind:'code',lesson,id,title,goal,code,answer,alternative,reason}))
    : lessons[slug].flatMap((unit,i)=>[caseExercise(c,unit,i),theoryExtension(c,i)].filter(Boolean));
  return items.concat(investigations.filter(x=>x.slug===slug));
}

function exercisesFor(slug) {
  const items=studyItems(slug);
  const store = resolveStorage();
  return items.map(x=>({...x, done:readStorageItem(store,studyDoneKey(slug,x.id))==='passed'}));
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
      searchable: [c.title, unit.title, unit.introduction, theoryNote(c,index), linkedTopicNames(c.slug,'lesson-'+index),
        ...extras.flatMap(x => [linkedTopicNames(c.slug,'exercise-'+x.id),x.title, x.goal, x.code, x.answer, x.alternative, x.reason, x.principle, x.walkthrough])].join(' ').toLowerCase() };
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
        <p>${exercises.length ? 'Learn the idea, make a prediction or jump to practice. Quick exercises let you check your understanding and see why an answer works.' : 'Open a lesson for a worked example and a prediction, or jump straight to hands-on practice.'}</p>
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
    const extra = topicLessons(c.slug).filter(t => (!open.checked || !topicLessonDone(t)) &&
      words.every(w => (t.group+' '+linkedTopicNames(c.slug,t.id)).toLowerCase().includes(w)));
    const count = rows.length + extra.length;
    main.querySelector('#study-count').textContent = count + (count === 1 ? ' topic' : ' topics');
    list.innerHTML = rows.map(t => `<article class="study-topic" id="topic-${t.index+1}"${location.hash === '#topic-' + (t.index+1) ? ' aria-current="location"' : ''}>
      ${lessonRingSvg(t.index + 1, t.done ? 1 : 0, t.done ? 'completed' : '')}
      <div><small>${escapeHtml(t.unit.section || t.unit.level || c.level)}${t.done ? ' · Completed' : ''}</small>
      <h2><a href="${t.href}">${escapeHtml(t.unit.title)}</a></h2>
      <div class="study-links"><a href="${t.href}">Learn</a><a href="${t.href}&step=1">Predict</a>
      <a href="${t.href}&step=${t.practice}">Practice</a></div>
      ${t.extras.some(x=>!open.checked || !x.done) ? `<p class="mini-title">Quick exercises</p><ul aria-label="Quick exercises">${t.extras.filter(x => !open.checked || !x.done).map(x =>
        `<li><a href="${studyUrl(c.slug,x.id)}"><span>${x.kind==='theory'?x.level+' · ':''}${escapeHtml(x.title)}</span><small>${x.done ? '✓ Solved' : 'Try →'}</small></a></li>`).join('')}</ul>` : ''}
      </div></article>`).join('') + topicLessonOutline(c,extra,!!search.value) || '<p class="empty">No topics match. <button type="button" class="secondary" id="study-reset">Show all topics</button></p>';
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

function renderConceptExercise(c, x, next, related) {
  const lab = x.kind === 'investigation';
  const extended = x.kind === 'theory';
  const title = escapeHtml(x.title);
  const choices = [x.answer,x.alternative];
  if ([...x.id].reduce((n,ch)=>n+ch.charCodeAt(0),0)%2) choices.reverse();
  document.title = x.title+' · '+c.title+' · Orbit School';
  main.innerHTML = `<div class="study-page concept-page">
    <div class="study-switch"><a class="back" href="${studyUrl(c.slug)}#topic-${x.lesson}">← ${escapeHtml(c.title)} topics</a>
      <span>${lab ? escapeHtml(c.title)+' · '+escapeHtml(related.level||c.level)+' · '+x.minutes+' min' : extended ? x.level+' · Theory' : 'Quick exercise'}</span></div>
    <div class="study-layout concept-layout${lab ? ' investigation' : ''}">
      <article>
        <h1>${title}</h1>
        ${topicBacklinks(c.slug,'exercise-'+x.id)}
        ${lab ? studyReading(x) : extended ? `<p>${escapeHtml(x.principle)}</p><h2>Worked example</h2>
          <pre><code>${escapeHtml(x.code)}</code></pre><p>${escapeHtml(x.walkthrough)}</p>` :
          `<dl><dt>Starting condition</dt><dd>${escapeHtml(x.start)}</dd>
            <dt>${x.resultLabel}</dt><dd>${escapeHtml(x.detail)}</dd></dl>
            <details class="study-help"><summary>Explain the idea first</summary><p>${escapeHtml(x.principle)}</p></details>`}
        <a class="study-text-link" href="?course=${c.slug}&amp;lesson=${x.lesson}">Core lesson · ${escapeHtml(related.title)}</a>
      </article>
      <div class="concept-work">${lab ? studyLabMarkup(x) : ''}<section class="concept-check">
        <p class="study-eyebrow" id="study-state">${x.done?'✓ Solved · Try again':'Check your understanding'}</p>
        <fieldset class="choices"><legend>${escapeHtml(x.goal)}</legend>
          ${choices.map((a,i)=>`<button class="choice" type="button" data-snippet="${i}" aria-pressed="false"><b>${i?'B':'A'}</b><span>${escapeHtml(a)}</span></button>`).join('')}
        </fieldset>
        <div id="study-feedback" role="status"></div>
        <div class="actions"><button type="button" id="study-restart" class="secondary" hidden>Try again</button>
        ${next?`<a id="study-next" class="secondary" href="${studyUrl(c.slug,next.id)}">${next.kind==='theory'?'Next theory lesson':'Next exercise'} →</a>`:
          `<a class="secondary" href="${studyUrl(c.slug)}">Review progress →</a>`}</div>
      </section></div>
    </div></div>`;
  if (lab) bindStudyLab(main.querySelector('.study-lab'),x,currentRouteSignal());
  const buttons = [...main.querySelectorAll('[data-snippet]')];
  const state = main.querySelector('#study-state'), feedback = main.querySelector('#study-feedback');
  const advance = main.querySelector('#study-next');
  const reset = main.querySelector('#study-restart');
  buttons.forEach((button,i)=>button.onclick=()=>{
    const correct = choices[i]===x.answer;
    markAnswer(buttons,button,correct);
    feedback.dataset.result = correct?'right':'wrong';
    feedback.innerHTML = `<strong>${correct?'Correct.':'Not quite. Try again.'}</strong> ${escapeHtml(x.reason)}
      ${x.contrast ? `<p><strong>Compare the other case</strong><br>${escapeHtml(x.contrast)}</p>` : ''}`;
    reset.hidden = false;
    if (correct) recordStudySuccess(c,x,state,advance);
  });
  reset.onclick=()=>{
    reset.hidden=true;
    feedback.textContent='';
    markAnswer(buttons,null,false);
    state.textContent=x.done?'✓ Solved · Try again':'Check your understanding';
    buttons[0].focus();
  };
}

function recordStudySuccess(c,x,state,advance) {
  try {
    localStorage.setItem(studyDoneKey(c.slug,x.id),'passed');
    x.done = true;
    state.textContent = '✓ Solved';
  } catch { state.textContent = 'Solved · Could not save on this device'; }
  if (advance) advance.className = 'primary';
}

function renderStudyExercise(c, exercises, x) {
  const position = exercises.indexOf(x);
  const remaining = [...exercises.slice(position+1), ...exercises.slice(0,position)].filter(item=>!item.done);
  const next = remaining.find(item=>item.kind===x.kind) || remaining[0];
  const related = lessons[c.slug][x.lesson - 1];
  savePlanValue('orbit.study.resume', JSON.stringify({courseSlug:c.slug, courseTitle:c.title,
    exercise:x.id,kind:x.kind,title:x.title,nextId:next?.id,nextKind:next?.kind,nextTitle:next?.title}));
  if (x.kind !== 'code') return renderConceptExercise(c,x,next,related);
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
      ${topicBacklinks(c.slug,'exercise-'+x.id)}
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
    if (correct) recordStudySuccess(c,x,state,advance);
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
