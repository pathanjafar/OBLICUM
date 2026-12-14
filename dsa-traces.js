// A frame pairs the visible algorithm state with the Python statement responsible for it.
function traceRow(label, values, active = []) {
  return {label, values, active};
}

function traceFrame(caption, statement, ...rows) {
  return {caption, statement, rows};
}

function tracePanel(trace) {
  return `<section class="trace-panel" aria-labelledby="trace-title">
    <div class="trace-head"><h3 id="trace-title">${escapeHtml(trace.title)}</h3><span class="trace-count"></span></div>
    <form class="trace-edit"><label for="trace-input">${escapeHtml(trace.format)}</label><div>${trace.options?`<select id="trace-input">${trace.options.map((option,i)=>`<option value="${i}">${escapeHtml(option)}</option>`).join('')}</select>`:`<input id="trace-input" spellcheck="false" value="${escapeHtml(JSON.stringify(trace.initial))}">`}<button type="submit">Rebuild example</button></div><small role="status"></small></form>
    <div class="trace-board"></div>
    <div class="trace-reading"><code class="trace-statement"></code><p class="trace-caption" aria-live="polite" aria-atomic="true"></p></div>
    <div class="trace-progress" aria-hidden="true"></div>
    <div class="trace-question" hidden></div>
    <div class="trace-controls"><button type="button" class="primary" data-trace-play>Play</button>
    <button type="button" data-trace-prev>Previous frame</button><button type="button" data-trace-next>Next frame</button></div>
  </section>`;
}

function timelineMarkup(meetings){
  const max=Math.max(...meetings.map(m=>m.end)),ticks=[...new Set([0,...meetings.flatMap(m=>[m.start,m.end])])].sort((a,b)=>a-b);
  return `<div class="meeting-timeline" aria-label="Meeting timeline"><div class="time-axis">${ticks.map(t=>`<span style="left:${100*t/max}%">${t}</span>`).join('')}</div>
    ${meetings.map(m=>`<div class="time-row"><div class="time-rail"><i class="time-bar time-${m.status.toLowerCase()}" style="left:${100*m.start/max}%;width:${100*(m.end-m.start)/max}%"></i></div><span>${m.start}–${m.end} · <strong>${m.status}</strong></span></div>`).join('')}</div>`;
}
function topologyMarkup({nodes,edges,current,visited=[],directed}){
  if(!nodes.length)return '<p>Heap empty</p>';
  const points=new Map(nodes.map(n=>[n.name,{x:35+n.x*3.7,y:13+n.y*1.65}]));
  const paths=edges.map(([a,b])=>{
    const start=points.get(a),end=points.get(b);
    if(a===b)return `<path d="M ${start.x-10} ${start.y-7} q -12 -25 14 -12" fill="none" marker-end="url(#edge-arrow)"/>`;
    const dx=end.x-start.x,dy=end.y-start.y,length=Math.hypot(dx,dy);
    return `<line x1="${start.x+dx/length*16}" y1="${start.y+dy/length*16}" x2="${end.x-dx/length*19}" y2="${end.y-dy/length*19}" ${directed?'marker-end="url(#edge-arrow)"':''}/>`;
  });
  return `<svg class="dsa-topology" viewBox="0 0 440 195" role="img" aria-label="${escapeHtml('Connections: '+edges.map(e=>e.join(' to ')).join(', ')+'. Current: '+(current||'none'))}"><defs><marker id="edge-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L8 4 L0 8" fill="currentColor"/></marker></defs><g class="dsa-edges">${paths.join('')}</g>
    ${nodes.map(({name})=>{const {x,y}=points.get(name);return `<g class="dsa-node ${current===name?'current':visited.includes(name)?'visited':''}"><rect x="${x-Math.max(18,name.length*3.7+5)}" y="${y-13}" width="${Math.max(36,name.length*7.4+10)}" height="26" rx="10"/><text x="${x}" y="${y+4}">${escapeHtml(name)}</text></g>`;}).join('')}</svg>`;
}
function bindTracePanel(trace, options = {}) {
  const signal = options?.signal ?? (typeof currentRouteSignal === 'function' ? currentRouteSignal() : undefined);
  if (signal?.aborted) return;
  const panel = document.querySelector('.trace-panel');
  const board = panel.querySelector('.trace-board');
  const caption = panel.querySelector('.trace-caption');
  const play = panel.querySelector('[data-trace-play]');
  const previous = panel.querySelector('[data-trace-prev]');
  const next = panel.querySelector('[data-trace-next]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const lines = [...((panel.parentElement || panel.parentNode)?.querySelectorAll('.source-lines li') || [])];
  const progress = panel.querySelector('.trace-progress');
  const form=panel.querySelector('.trace-edit'),input=form.querySelector('#trace-input'),message=form.querySelector('small');
  const question=panel.querySelector('.trace-question');
  let frames=trace.frames,values=trace.initial;
  const answered=new Map();
  const setProgress=()=>progress.replaceChildren(...frames.map(()=>document.createElement('span')));
  setProgress();
  let index = 0;
  let timer = null;
  const waiting=()=>Boolean(frames[index].prediction)&&!answered.has(index);
  function controls() {
    previous.disabled = index === 0;
    next.disabled = index === frames.length - 1 || waiting();
    play.disabled=waiting();
    play.textContent = timer !== null ? 'Pause' : index===frames.length-1 ? 'Replay' : 'Play';
    caption.setAttribute('aria-live',timer === null ? 'polite' : 'off');
  }
  function stop() {
    clearTimeout(timer);
    timer = null;
    controls();
  }
  function draw() {
    const frame = frames[index];
    const old = new Map([...board.querySelectorAll('[data-cell]')].map(cell=>[cell.dataset.cell,cell.getBoundingClientRect()]));
    board.replaceChildren(...frame.rows.map(({label,values,active})=>{
      const group = document.createElement('div');
      group.className = 'trace-row';
      if(label==='Execution path')group.classList.add('scenario-path');
      if(['Stack','Chosen'].includes(label)&&trace.title.includes('stack'))group.classList.add('vertical-stack');
      if(label.includes('chain')||label==='Decisions')group.classList.add('linked-cells');
      if(label==='Values'&&trace.title.includes('window'))group.classList.add('window-cells');
      const name = document.createElement('strong');
      name.textContent = label;
      const cells = document.createElement('div');
      cells.className = 'trace-cells';
      const occurrences = new Map();
      values.forEach((value,i)=>{
        const cell = document.createElement('span');
        const occurrence = occurrences.get(value) || 0;
        occurrences.set(value,occurrence+1);
        cell.dataset.cell = JSON.stringify([label,value,occurrence]);
        cell.className = 'trace-cell';
        if(active.includes(i)) cell.classList.add('trace-active');
        cell.textContent = String(value);
        if(['Values','Prefix totals','Sorted values'].includes(label)) {
          const offset = document.createElement('small');
          offset.textContent = '['+i+']';
          cell.prepend(offset);
        }
        if(label==='Sorted values'){
          const pointers=frame.rows.find(r=>r.label==='Pointers'||r.label==='Bounds');
          const tags=(pointers?.values||[]).filter(s=>Number(s.split(' = ')[1])===i).map(s=>s.split(' = ')[0]);
          if(tags.length){
            const marker=document.createElement('small');marker.textContent=tags.join(' / ');cell.append(marker);
          }
        }
        cells.append(cell);
      });
      if(!values.length){cells.textContent='Empty';cells.classList.add('trace-empty');}
      group.append(name,cells);
      return group;
    }));
    if(frame.timeline)board.insertAdjacentHTML('afterbegin',timelineMarkup(frame.timeline));
    if(frame.diagram)board.insertAdjacentHTML('afterbegin',topologyMarkup(frame.diagram));
    if(!reduced.matches && old.size) {
      for(const cell of board.querySelectorAll('[data-cell]')) {
        if(!cell.animate) continue;
        const before = old.get(cell.dataset.cell);
        const after = cell.getBoundingClientRect();
        if(before && before.left === after.left && before.top === after.top) continue;
        const from = before ? {transform:`translate(${before.left-after.left}px,${before.top-after.top}px)`} : {opacity:0,transform:'translateY(6px)'};
        cell.animate([from,{opacity:1,transform:'none'}],{duration:340,easing:'ease-out'});
      }
    }
    const line = frame.statement ? lines.find(el=>el.textContent.includes(frame.statement)) : null;
    for(const item of lines)item.classList.toggle('focused-line',item===line);
    panel.querySelector('.trace-statement').textContent=line?.textContent.trim()||frame.statement;
    panel.querySelector('.trace-count').textContent='Frame '+(index+1)+' of '+frames.length;
    [...progress.children].forEach((part,i)=>part.classList.toggle('trace-reached',i<=index));
    caption.textContent = frame.caption;
    question.hidden=!frame.prediction;
    question.replaceChildren();
    if(frame.prediction){
      const p=frame.prediction,options=[p.correct,p.alternative].sort((a,b)=>a.localeCompare(b));
      question.innerHTML=`<fieldset><legend>${escapeHtml(p.question)}</legend>${options.map((answer,i)=>`<button type="button" data-pick="${i}" aria-pressed="${answered.get(index)===answer}">${escapeHtml(answer)}</button>`).join('')}</fieldset><p role="status"></p>`;
      const feedback=question.querySelector('p');
      function explain(answer){feedback.textContent=(answer===p.correct?'Correct. ':'Answer: '+p.correct+'. ')+p.explanation;}
      if(answered.has(index))explain(answered.get(index));
      for(const button of question.querySelectorAll('button'))button.onclick=()=>{
        const answer=options[Number(button.dataset.pick)];answered.set(index,answer);
        for(const b of question.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));
        explain(answer);controls();
      };
    }
    controls();
  }
  function schedule() {
    if(signal?.aborted||waiting()||index===frames.length-1){stop();return;}
    // Leave longer captions on screen long enough to read.
    const delay = Math.max(3200,frames[index].caption.split(/\s+/).length*270);
    timer = setTimeout(()=>{
      if(signal?.aborted){stop();return;}
      index++;
      if(index === frames.length-1 || waiting()) stop();
      else schedule();
      draw();
    },delay);
    controls();
  }
  previous.onclick = ()=>{stop();index--;draw();};
  next.onclick = ()=>{stop();index++;draw();};
  play.onclick = ()=>{
    if(timer !== null){stop();return;}
    if(index === frames.length-1){index=0;answered.clear();draw();}
    schedule();
  };
  let autoStart = !reduced.matches;
  form.onfocusin=()=>{autoStart=false;stop();};
  form.onsubmit=event=>{
    event.preventDefault();autoStart=false;stop();
    try{
      requireInput(input.value.length<=1100,'Use a smaller example.');
      let updated;
      try{updated=JSON.parse(input.value);}catch{throw new Error('Enter valid JSON. Put names in double quotes.');}
      const rebuilt=trace.build(updated);
      let start=0;
      if(trace.title==='Build a prefix sum'){
        while(start<Math.min(values.length,updated.length)&&values[start]===updated[start])start++;
        if(start===updated.length&&start===values.length)start=0;
      }
      frames=rebuilt;values=updated;index=start;answered.clear();setProgress();draw();
      message.textContent=start?'Rebuilt from boundary '+start+'. Earlier totals stay fixed.':'Example rebuilt. Step through the new input.';
      input.removeAttribute('aria-invalid');
    }catch(error){message.textContent=error.message;input.setAttribute('aria-invalid','true');}
  };
  const observer = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(entries=>{
        if(signal?.aborted)return;
        if(!entries[0].isIntersecting){stop();return;}
        if(autoStart && !document.hidden){autoStart=false;schedule();}
      },{threshold:0.25})
    : null;
  // An explicit control interaction takes precedence over the first visible autoplay.
  const listenerOpts = signal ? { signal } : undefined;
  panel.addEventListener('click',()=>{autoStart=false;},listenerOpts);
  observer?.observe(panel);
  document.addEventListener('visibilitychange',()=>{if(!signal?.aborted&&document.hidden)stop();},listenerOpts);
  reduced.addEventListener('change',()=>{if(!signal?.aborted&&reduced.matches){autoStart=false;stop();}},listenerOpts);
  function cleanup(){autoStart=false;clearTimeout(timer);timer=null;observer?.disconnect();}
  window.addEventListener('pagehide',cleanup,signal?{once:true,signal}:{once:true});
  signal?.addEventListener('abort',cleanup,{once:true});
  draw();
}
