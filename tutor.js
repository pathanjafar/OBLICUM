// Keep the tutor outside the route outlet. Only questions explicitly submitted
// by the learner and curated lesson context go to the server.
(() => {
  const icon = d => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const bubble = icon('M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 9h8M8 13h5');
  const expandIcon = icon('M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5');
  const shrinkIcon = icon('M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5');
  const closeIcon = icon('M6 6l12 12M18 6 6 18');
  document.body.insertAdjacentHTML('beforeend', `
    <button id="tutor-open" aria-label="Ask Orbit Tutor" aria-controls="tutor" aria-expanded="false">${bubble}<span>Ask Tutor</span></button>
    <dialog id="tutor" aria-labelledby="tutor-title">
      <div class="tutor-bar">
        <span class="tutor-logo">${bubble}</span>
        <div><strong id="tutor-title">Orbit Tutor</strong><small id="tutor-topic"></small></div>
        <button type="button" data-dock title="Switch sides" aria-label="Switch sides">${icon('M3 12h18m-5-5 5 5-5 5M8 7l-5 5 5 5')}</button>
        <button type="button" data-clear title="Clear chat" aria-label="Clear chat">${icon('M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7')}</button>
        <button type="button" data-size title="Full screen" aria-label="Full screen">${expandIcon}</button>
        <button type="button" data-hide title="Minimize" aria-label="Minimize tutor">${icon('M5 12h14')}</button>
      </div>
      <div class="tutor-scroll">
        <div class="tutor-welcome">
          <h2>What would you like to understand?</h2>
          <p>Ask a question, paste a snippet or attach a screenshot.</p>
          <button type="button">Explain this topic simply</button>
          <button type="button">Show me a practical example</button>
          <button type="button">Quiz me on this topic</button>
        </div>
        <div class="tutor-log" aria-label="Messages" role="log" aria-live="off"></div>
      </div>
      <form>
        <select aria-label="Tutor model">
          <option value="nano">Nemotron 3 Nano Omni</option>
          <option value="minimax">MiniMax M3.1 Flash</option>
        </select>
        <p role="status"></p>
        <div class="tutor-image" hidden><img alt="Attached screenshot"><button type="button" aria-label="Remove screenshot">${closeIcon}</button></div>
        <div class="tutor-compose">
          <input type="file" accept="image/png,image/jpeg" hidden>
          <button type="button" data-attach aria-label="Attach screenshot" title="Attach PNG or JPEG up to 2 MB">${icon('M20 11 10 21a6 6 0 0 1-8-8L13 2a4 4 0 0 1 6 6L8 19a2 2 0 0 1-3-3l10-10')}</button>
          <textarea rows="1" maxlength="4000" aria-label="Ask a question" placeholder="Ask a question…"></textarea>
          <button type="submit" aria-label="Send question"></button>
        </div>
        <small class="tutor-note"></small>
      </form>
    </dialog>`);
  const launch = document.querySelector('#tutor-open');
  const panel = document.querySelector('#tutor');
  const get = selector => panel.querySelector(selector);
  const scroll = get('.tutor-scroll'), log = get('.tutor-log'), input = get('textarea');
  const status = get('[role=status]'), send = get('[type=submit]'), size = get('[data-size]');
  const file = get('input[type=file]'), preview = get('.tutor-image'), attach = get('[data-attach]');
  const endpoint = document.querySelector('meta[name=tutor-endpoint]')?.content;
  const staticHost = !endpoint && (location.protocol === 'file:' || location.hostname.endsWith('.github.io'));
  const sessions = new Map();
  let topic, session, active;

  function showTopic(key, title, reference = '', guide, code = '') {
    const context = [...new Set([title, reference, guide?.scene, guide?.walkthrough, code].filter(Boolean))].join('\n').slice(0,3500);
    topic = {key, title, context, reference, guide, code};
    get('#tutor-topic').textContent = title;
    get('#tutor-topic').title = title;
    if (session?.key === key) return;
    if (session) session.draft = input.value;
    if (active) active.abort();
    if (!sessions.has(key)) {
      if (sessions.size >= 15) sessions.delete(sessions.keys().next().value);
      sessions.set(key, {key, draft:'', turns:[]});
    }
    session = sessions.get(key);
    input.value = session.draft;
    setImage('');
    status.textContent = '';
    refresh();
  }

  window.orbitTutor = {
    route(course, view, params) {
      if (course) {
        const slug = course.slug;
        const lesson = params.has('topic') && topicLessons(slug).find(t => t.id === params.get('topic'));
        if (lesson) {
          const g = treeTopicGuides[lesson.guideKey];
          return showTopic(lesson.key,lesson.title,lesson.explanation,g,g.code || lesson.code);
        }
        const i = Number(params.get('lesson')) - 1, unit = lessons[slug][i];
        if (unit) return showTopic(slug+'#lesson-'+i,unit.title,
          [course.title, unit.introduction, unit.explanation, unit.task || unit.challenge].filter(Boolean).join('\n'),null,unit.code);
        return showTopic(slug,course.title,course.description);
      }
      if (view === 'study') {
        const slug = params.get('track'), c = courses.find(item => item.slug === slug);
        const x = c && studyItems(slug).find(t => t.id === params.get('exercise'));
        if (x) return showTopic(slug+'#exercise-'+x.id,x.title,x.principle || x.goal,null,x.code);
        if (c) return showTopic(slug,c.title,c.description);
      }
      showTopic('general','General study chat');
    },
    tree(slug, node) {
      const lesson = topicLessons(slug).find(t => t.id === node.id);
      const key = lesson?.key || slug+'#'+node.id;
      // Avoid sending private notes, saved code edits, or other page content.
      const guide = node.guide;
      showTopic(key,node.title,guide ? guide.scene : node.children.map(n=>n.title).join(', '),
        guide,guide?.code);
    }
  };

  function setImage(data) {
    preview.hidden = !data;
    if (data) get('img').src = data;
    else get('img').removeAttribute('src');
    file.value = '';
  }
  function readImage(image) {
    if (!image || active || staticHost) return;
    if (!['image/png','image/jpeg'].includes(image.type) || image.size > 2000000) {
      status.textContent = 'Choose a PNG or JPEG up to 2 MB.';
      return;
    }
    const owner = session;
    const reader = new FileReader();
    reader.onload = () => {
      if (owner !== session || active) return;
      setImage(reader.result);
      status.textContent = '';
      input.focus();
    };
    reader.onerror = () => { status.textContent = 'This image could not be read.'; };
    reader.readAsDataURL(image);
  }
  attach.onclick = () => file.click();
  file.onchange = () => readImage(file.files[0]);
  get('.tutor-image button').onclick = () => setImage('');
  input.onpaste = e => {
    if (e.clipboardData.files.length) {
      e.preventDefault();
      readImage(e.clipboardData.files[0]);
    }
  };

  function toggleFull(full) {
    panel.close();
    panel.classList.toggle('tutor-full',full);
    size.innerHTML = full ? shrinkIcon : expandIcon;
    size.title = full ? 'Restore size' : 'Full screen';
    size.setAttribute('aria-label',size.title);
    if (full) panel.showModal();
    else panel.show();
    input.focus({preventScroll:true});
  }
  launch.onclick = () => {
    launch.hidden = true;
    launch.setAttribute('aria-expanded','true');
    toggleFull(false);
    scroll.scrollTop = scroll.scrollHeight;
  };
  get('[data-dock]').onclick = () => panel.classList.toggle('tutor-swapped');
  size.onclick = () => toggleFull(!panel.classList.contains('tutor-full'));
  function hide() {
    panel.close();
    launch.hidden = false;
    launch.setAttribute('aria-expanded','false');
    launch.focus({preventScroll:true});
  }
  get('[data-hide]').onclick = hide;
  panel.oncancel = e => { e.preventDefault(); hide(); };
  panel.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); hide(); }
  });
  get('[data-clear]').onclick = () => {
    active?.abort();
    active = null;
    session.turns = [];
    input.value = '';
    setImage('');
    status.textContent = '';
    refresh();
    input.focus();
  };
  function addMessage(role, value) {
    const box = document.createElement('div');
    box.className = 'tutor-' + role;
    if (role === 'question') box.textContent = value;
    else {
      // Never insert model output as HTML. Only fenced code is formatted.
      value.split('```').forEach((part,i) => {
        if (i % 2 === 0) { box.append(part); return; }
        const pre = document.createElement('pre');
        pre.textContent = part.replace(/^[\w+#.-]*\n/,'');
        box.append(pre);
      });
    }
    log.append(box);
    return box;
  }
  function resize() {
    input.style.height = 'auto';
    input.style.height = Math.min(120,input.scrollHeight)+'px';
  }
  function refresh() {
    const busy = Boolean(active);
    input.disabled = attach.disabled = busy;
    attach.hidden = get('select').hidden = staticHost;
    get('select').disabled = busy;
    send.innerHTML = busy ? icon('M6 6h12v12H6z') : icon('M12 20V4m-7 7 7-7 7 7');
    send.title = busy ? 'Stop response' : 'Send question';
    send.setAttribute('aria-label',send.title);
    get('.tutor-note').textContent = staticHost ? 'Course guide only · Live chat needs the tutor server.' :
      'Questions, topic and images go to NVIDIA. Leave out secrets.';
    get('.tutor-welcome').hidden = session.turns.length > 0;
    log.replaceChildren();
    for (const t of session.turns) {
      addMessage('question',t.question + (t.hadImage ? '\n[Image attached]' : ''));
      t.box = addMessage('answer', t.answer || 'Thinking…');
    }
    resize();
    scroll.scrollTop = scroll.scrollHeight;
  }
  input.oninput = resize;
  input.onkeydown = e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      get('form').requestSubmit();
    }
  };
  for (const button of panel.querySelectorAll('.tutor-welcome button')) {
    button.onclick = () => {
      input.value = button.textContent;
      resize();
      input.focus();
    };
  }
  const failures = {
    configuration:'The tutor server needs a working NVIDIA key.',
    busy:'The tutor is busy. Try again in a minute.',
    size:'The attachment is too large.',
    invalid:'Check your question and attachment.',
    interrupted:'The connection ended early. Retry or switch models.',
    length:'The reply reached its limit. Ask a shorter question.',
    unavailable:'Live answers need the tutor server.',
    timeout:'The tutor took too long. Try again.',
    stopped:'Reply stopped.'
  };

  function guideAnswer(question) {
    const g = topic.guide;
    if (g && /quiz|interview/i.test(question)) return g.question + '\n\nAnswer\n' + g.answer;
    if (g && /example|code/i.test(question) && topic.code)
      return g.scene+'\n\n```\n'+topic.code+'\n```\n'+g.walkthrough;
    return [topic.reference,g?.walkthrough].filter(Boolean).join('\n\n') ||
      'Open a lesson or choose a Knowledge Tree topic to see its study notes.';
  }

  async function ask(data, signal, update) {
    const response = await fetch(endpoint || '/api/chat',{
      method:'POST', credentials:'omit', redirect:'error', referrerPolicy:'no-referrer', headers:{'Content-Type':'application/json'}, signal, body:JSON.stringify(data)
    });
    if (!response.headers.get('content-type')?.includes('application/x-ndjson'))
      throw Error('unavailable');
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = '';
    try {
      while (true) {
        const {done,value} = await reader.read();
        if (done) throw Error('interrupted');
        const lines = (buffer + value).split('\n');
        buffer = lines.pop();
        for (const line of lines) {
          if (!line) continue;
          const event = JSON.parse(line);
          if (event.error) throw Error(event.error);
          if (event.done) return;
          if (event.text) update(event.text);
        }
      }
    } finally { reader.cancel().catch(()=>{}); }
  }

  get('form').onsubmit = async e => {
    e.preventDefault();
    if (active) { active.abort(); return; }
    const image = preview.hidden ? undefined : get('img').src;
    const question = input.value.trim() || (image ? 'Explain this screenshot.' : '');
    if (!question) { input.focus(); return; }
    const owner = session;
    const data = {question, image, engine:get('select').value, context:topic.context,
      history:owner.turns.filter(t=>!t.error).slice(-4).map(t=>({question:t.question,answer:t.answer.slice(0,6000)}))};
    const turn = {question,hadImage:!!image,answer:''};
    owner.turns.push(turn);
    if (owner.turns.length > 25) owner.turns.shift();
    input.value = owner.draft = '';
    setImage('');
    if (staticHost) {
      turn.answer = 'From the course guide\n\n' + guideAnswer(question);
      refresh();
      return;
    }
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort('timeout'),150000);
    active = controller;
    status.textContent = 'Waiting for Orbit Tutor…';
    refresh();
    try {
      await ask(data, controller.signal, delta => {
        const follow = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 80;
        turn.answer += delta;
        turn.box.textContent = turn.answer;
        if (owner === session) {
          status.textContent = 'Answering…';
          if (follow) scroll.scrollTop = scroll.scrollHeight;
        }
      });
      if (owner === session) status.textContent = 'Reply complete.';
    } catch (error) {
      const reason = controller.signal.aborted ?
        (controller.signal.reason === 'timeout' ? 'timeout' : 'stopped') : error.message;
      turn.error = failures[reason] || 'Could not reach the tutor. Try again.';
      if (!turn.answer && owner.turns.includes(turn)) {
        owner.turns.pop();
        owner.draft = question;
        if (owner === session) {
          input.value = question;
          if (image) setImage(image);
        }
      } else if (turn.answer) turn.answer += '\n\n' + turn.error;
      if (owner === session) status.textContent = turn.error;
    } finally {
      clearTimeout(timeout);
      if (active === controller) {
        active = null;
        refresh();
        if (panel.open && owner === session) input.focus({preventScroll:true});
      }
    }
  };
  showTopic('general','General study chat');
})();
