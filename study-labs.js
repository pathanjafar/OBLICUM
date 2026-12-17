function studyModel(x) {
  return studyPackFor(x.id).read()[x.key];
}

function studyReading(x) {
  const d = studyModel(x), esc = escapeHtml;
  const [prompt,hint,solution] = d.task;
  const [question,answer] = d.interview;
  return `<p>${esc(x.principle)}</p>
    <h2>What to watch for</h2><p>${esc(d.aim)}</p><p>${esc(d.why)}</p>
    ${(d.sections || []).map(([heading,...paragraphs])=>`<details class="study-depth">
      <summary>${esc(heading)}</summary>${paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}
    </details>`).join('')}
    <details><summary>Compare approaches</summary>
      <table><thead><tr><th>Choice</th><th>Consequence</th></tr></thead>
      <tbody>${d.compare.map(([a,b])=>`<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>
    </details>
    <details><summary>Common mistake and fix</summary><p>${esc(d.mistake)}</p></details>
    <details><summary>Interview question</summary><p>${esc(question)}</p>
      <details><summary>Check your answer</summary><p>${esc(answer)}</p></details>
    </details>
    <details><summary>Practice challenge</summary><p>${esc(prompt)}</p>
      <details><summary>Hint</summary><p>${esc(hint)}</p></details>
      <details><summary>One solution</summary><p>${esc(solution)}</p></details>
    </details>
    <details><summary>Revision checklist</summary>
      ${[d.aim,question,prompt].map(t=>`<label><input type="checkbox"> ${esc(t)}</label>`).join('')}
    </details>
    <h2>Learning path</h2>${investigationLinks(x)}
    <a href="${esc(d.source)}">Read the reference ↗</a>`;
}

function studyCodeLines(source) {
  return source.split('\n').map((s,i)=>`<span class="lab-line" data-line="${i+1}">${highlightCodeMarkup(s)}</span>`).join('\n');
}

function studyLabMarkup(x) {
  const d = studyModel(x);
  return `<section class="study-lab" aria-label="Conceptual simulation">
    ${x.key==='three'?'<div class="study-scene">Loading the live 3D view…</div>':''}
    ${x.id.startsWith('explore-next-') ? '<p>Next.js 16 · Guided model with illustrative file excerpts. No Next.js server runs here.</p>' : ''}
    ${d.notice ? `<p>${escapeHtml(d.notice)}</p>` : ''}
    ${d.node ? '<p>Node.js simulator · Each run uses fresh virtual files and local request fixtures. No server port is opened.</p>' : ''}
    <div class="lab-top"><h2>Step through the example</h2><button data-copy>Copy code</button></div>
    <pre tabindex="0"><code>${studyCodeLines(d.code)}</code></pre>
    <details><summary>Expected output${d.variant?'':' · original example'}</summary><p data-expected>${escapeHtml(d.output)}</p></details>
    <label>Simulated scenario<select data-scenario>${d.options.map(t=>`<option>${escapeHtml(t)}</option>`).join('')}</select></label>
    ${d.delays ? ['Network','Server'].map((label,i)=>`<label>${label} delay · simulated <output></output><input type="range" min="0" max="500" step="10" value="${i?120:80}"></label>`).join('') : ''}
    ${x.id.startsWith('explore-react-') ? `<div class="study-react">
      <button data-mount>Run React preview</button>
      <p role="status">React 18.3.1 · Preview the original code independently of the simulation.</p>
    </div>` : ''}
    ${d.variant&&!d.dom&&!d.guided ? `<details class="study-sandbox">
      <summary>Edit and run this scenario</summary>
      <label>JavaScript<textarea spellcheck="false" rows="8"></textarea></label>
      <div class="lab-controls"><button data-run>Run code</button><button data-restore>Restore example</button></div>
      <pre role="status" data-result-log>Runs locally in a sandbox. The walkthrough follows the published code.</pre>
    </details>` : ''}
    ${d.stages ? '<ol class="lab-flow" aria-label="Jump to a step"></ol>' : ''}
    <div class="lab-controls">
      <button data-back>Back</button><button data-play>Play</button><button data-forward>Next</button><button data-reset>Reset</button>
      <select data-speed aria-label="Playback speed"><option value="3200">0.5×</option><option value="1600" selected>1×</option><option value="800">2×</option></select>
    </div>
    <progress aria-label="Simulation step"></progress>
    <div class="lab-frame" aria-live="polite" aria-atomic="true"></div>
  </section>`;
}

function nodeStudyOutput(reply) {
  if (reply.error) return reply.error;
  const lines = [...(reply.logs || [])];
  for (const response of reply.responses || []) {
    lines.push(response.status+' '+(response.error || response.body || ''));
  }
  return lines.join('\n') || 'Finished with no console output.';
}

function runNodeStudy(source,testCase,signal) {
  return new Promise(resolve=>{
    if (signal.aborted) return resolve('');
    let worker, timer;
    const cancel=()=>finish('');
    function finish(text) {
      clearTimeout(timer);
      signal.removeEventListener('abort',cancel);
      worker?.terminate();
      resolve(text);
    }
    try {
      worker=new Worker('node-worker.js?v=1');
      signal.addEventListener('abort',cancel,{once:true});
      timer=setTimeout(()=>finish('Execution timed out.'),5000);
      worker.onmessage=({data})=>finish(nodeStudyOutput(data));
      worker.onerror=()=>finish('Could not run this example in the Node simulator.');
      worker.postMessage({source,testCase});
    } catch (error) {
      finish(error.message);
    }
  });
}

function bindStudyLab(root,x,signal) {
  const d = studyModel(x);
  const get = selector => root.querySelector(selector);
  const scenario = get('[data-scenario]'), play = get('[data-play]'), speed = get('[data-speed]');
  const back = get('[data-back]'), forward = get('[data-forward]'), progress = get('progress');
  const ranges = [...root.querySelectorAll('input[type=range]')];
  const flow = get('.lab-flow');
  const mount = get('[data-mount]');
  if (mount) mount.onclick = async () => {
    const status=get('.study-react p');
    mount.disabled=true;
    status.textContent='Compiling TSX…';
    get('.study-react iframe')?.remove();
    try {
      const result=await runReactLabCase(d.code,[],{signal});
      if(signal.aborted)return;
      if(result.error)throw new Error(result.error);
      const frame=document.createElement('iframe');
      frame.title='Live React example';
      frame.setAttribute('sandbox','allow-scripts');
      frame.srcdoc=result.html;
      get('.study-react').append(frame);
      status.textContent='React 18.3.1 · '+d.tryIt;
      mount.textContent='Restart preview';
    } catch (error) {
      if(!signal.aborted) status.textContent='Preview unavailable. '+error.message;
    } finally {
      mount.disabled=false;
    }
  };
  if (x.key==='three') mountStudyScene(get('.study-scene'),signal);
  let index = 0, frames, timer, source=d.code, run;
  const editor = get('.study-sandbox textarea');
  const drafts = new Map();
  const log = get('[data-result-log]');
  function resetEditor() {
    run?.abort();
    if (!editor) return;
    editor.value = drafts.get(scenario.selectedIndex) ?? source;
    log.textContent = 'Runs locally in a sandbox. The walkthrough follows the published code.';
    get('[data-run]').disabled=false;
  }
  if (editor) {
    editor.oninput = () => drafts.set(scenario.selectedIndex,editor.value);
    get('[data-restore]').onclick = () => {
      drafts.delete(scenario.selectedIndex);
      resetEditor();
    };
    get('[data-run]').onclick = async () => {
      stop();
      run?.abort();
      const active = new AbortController();
      run = active;
      get('[data-run]').disabled = true;
      if (d.node) {
        log.textContent = 'Running…';
        const output = await runNodeStudy(editor.value,d.requests?.(scenario.selectedIndex),active.signal);
        if (!active.signal.aborted) log.textContent = output;
      } else {
        await runStudyCode('roadmap-javascript',editor.value,active.signal,log);
      }
      if (!active.signal.aborted) get('[data-run]').disabled = false;
    };
    signal.addEventListener('abort',()=>run?.abort(),{once:true});
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = 'Play';
  }
  function draw() {
    const [line,caption,...values] = frames[index];
    back.disabled = index === 0;
    forward.disabled = index === frames.length-1;
    if (forward.disabled) stop();
    progress.max = frames.length;
    progress.value = index + 1;
    flow?.querySelectorAll('button').forEach((button,i)=>{
      if (i===index) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
    root.querySelectorAll('.lab-line').forEach(el=>el.classList.toggle('lab-current',Number(el.dataset.line)===line));
    get('.lab-frame').innerHTML = `<strong>Step ${index+1} of ${frames.length} · Line ${line}</strong>
      <p>${escapeHtml(caption)}</p><dl>${d.lanes.map((label,i)=>{
        const changed = index>0 && frames[index-1][i+2]!==values[i];
        return `<div${changed?' class="lab-changed"':''}><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(values[i]||'—')}</dd></div>`;
      }).join('')}</dl>`;
  }
  function restart() {
    stop();
    index = 0;
    const delays = ranges.map(el=>{
      el.previousElementSibling.value = el.value+' ms';
      return Number(el.value);
    });
    frames = d.frames(scenario.selectedIndex,...delays);
    draw();
  }
  function start() {
    stop();
    if (index===frames.length-1) index=0;
    draw();
    play.textContent = 'Pause';
    timer = setInterval(()=>{ index++; draw(); },Number(speed.value));
  }
  if (flow) flow.onclick = event=>{
    const button=event.target.closest('button[data-jump]');
    if (!button) return;
    stop();
    index=Number(button.dataset.jump);
    draw();
  };
  function selectScenario() {
    const mode=scenario.selectedIndex;
    if (flow) {
      flow.innerHTML=d.stages(mode).map((stage,i)=>
        `<li><button type="button" data-jump="${i}"><span>${i+1}</span> ${escapeHtml(stage)}</button></li>`
      ).join('');
    }
    if (d.variant) {
      const example=mode?d.variant(mode):[d.code,d.output];
      source=example[0];
      get('pre code').innerHTML=studyCodeLines(source);
      get('[data-expected]').textContent=example[1];
      get('[data-copy]').textContent='Copy code';
      resetEditor();
    }
    restart();
  }
  scenario.onchange = selectScenario;
  ranges.forEach(el=>el.oninput=restart);
  speed.onchange = ()=>{ if (timer) start(); };
  back.onclick = ()=>{ stop(); index--; draw(); };
  forward.onclick = ()=>{ stop(); index++; draw(); };
  play.onclick = ()=>timer ? stop() : start();
  get('[data-reset]').onclick = restart;
  get('[data-copy]').onclick = async event=>{
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(source);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Select code to copy';
    }
  };
  signal.addEventListener('abort',stop,{once:true});
  selectScenario();
}

// Imported only for the graphics exercise. The trace remains available without WebGL.
async function mountStudyScene(host,signal) {
  const fail = () => {
    host.textContent = 'Live 3D requires WebGL 2 and the local Three.js modules over HTTP. The camera trace below works independently.';
  };
  if(location.protocol==='file:') return fail();
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2',{antialias:true});
  if (!context) return fail();
  let THREE;
  try {
    THREE = await import('./vendor/three-r180/three.module.min.js');
  } catch { return fail(); }
  if(signal.aborted) return;
  const renderer = new THREE.WebGLRenderer({canvas,context,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setClearColor(0x222133);
  canvas.setAttribute('aria-label','Live 3D model. Use the labeled controls to change the view.');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45,1,0.1,100);
  const light = new THREE.DirectionalLight(0xfff8ed,3);
  light.position.set(3,4,4);
  const material = new THREE.MeshStandardMaterial({color:0xda57bb,roughness:.38});
  const box = () => new THREE.BoxGeometry(1.65,1.65,1.65);
  const mesh = new THREE.Mesh(box(),material);
  scene.add(mesh,light,new THREE.HemisphereLight(0xffffff,0x665577,1.6));
  const controls = [
    ['Camera distance',3,10,5,.1], ['Key light',0,6,3,.1],
    ['Rotation (°)',0,360,35,1], ['Position X',-2,2,0,.1],
    ['Scale',.5,2,1,.1], ['Speed (°/s)',0,120,0,5]
  ];
  host.innerHTML = `<form class="scene-options">
    <label>Geometry<select name="geometry"><option>Cube</option><option>Sphere</option><option>Torus</option></select></label>
    <label>Material<select name="surface"><option>Matte</option><option>Polished</option><option>Wireframe</option></select></label>
    ${controls.map(([name,min,max,value,step])=>`<label>${name} <output>${value}</output><input type="range" min="${min}" max="${max}" value="${value}" step="${step}"></label>`).join('')}
    <button type="reset">Reset scene</button></form>`;
  host.prepend(canvas);
  const form = host.querySelector('form');
  const ranges = [...form.querySelectorAll('input')];
  let last = 0, frame, shape='Cube';
  function render(now) {
    if (signal.aborted) return;
    const speed = ranges[5].valueAsNumber;
    if (last && speed) mesh.rotation.y += THREE.MathUtils.degToRad(speed)*Math.min(100,now-last)/1000;
    last = now;
    renderer.render(scene,camera);
    if (speed) frame = requestAnimationFrame(render);
  }
  function update(event) {
    const values = ranges.map(el=>{
      el.previousElementSibling.value = el.value;
      return el.valueAsNumber;
    });
    const next = form.elements.geometry.value;
    if (shape!==next) {
      shape=next;
      mesh.geometry.dispose();
      mesh.geometry = shape==='Cube'?box():shape==='Sphere'?new THREE.SphereGeometry(1,32,24):new THREE.TorusGeometry(.85,.31,20,48);
    }
    material.wireframe=form.elements.surface.value==='Wireframe';
    material.roughness=form.elements.surface.value==='Polished' ? .12 : .7;
    camera.position.z=values[0];
    light.intensity=values[1];
    if (!event || event.target===ranges[2]) mesh.rotation.set(.38,THREE.MathUtils.degToRad(values[2]),0);
    mesh.position.x=values[3];
    mesh.scale.setScalar(values[4]);
    cancelAnimationFrame(frame);
    last=0;
    render(performance.now());
  }
  function resize() {
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w || !h)return;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  form.oninput=update;
  form.onreset=()=>queueMicrotask(()=>{ if(!signal.aborted)update(); });
  signal.addEventListener('abort',()=>{
    cancelAnimationFrame(frame);
    observer.disconnect();
    mesh.geometry.dispose();
    material.dispose();
    renderer.dispose();
  },{once:true});
  update();
  resize();
}
