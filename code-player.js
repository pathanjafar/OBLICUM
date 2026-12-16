// Plays a lesson's example one step at a time. Every scene uses the same controls and
// draws only the parts its frames contain:
//   n line number, say sentence, o printed lines, s/h recorded variables and objects,
//   v named values, t tables, m message between two nodes, y types, d page HTML, css layout.
// A frame lists only what changed. Anything left out stays as it was in the frame before.
const SCENE_KEPT=['s','h','v','t','y','d','css','w'];

function unpackScene(scene) {
  let last={},printed=[];
  return scene.frames.map(frame=>{
    const full={...frame};
    for(const key of SCENE_KEPT)if(!(key in full)&&key in last)full[key]=last[key];
    if(frame.v&&last.v)full.v={...last.v,...frame.v};
    printed=frame.o?[...printed,...frame.o]:printed;
    full.printed=printed;
    full.fresh=frame.o?frame.o.length:0;
    return last=full;
  });
}

// --- Variables ------------------------------------------------------------
// Objects are drawn once. Every name that points at an object sits on the same box,
// so two names for one list look like two labels on one box, not like two lists.
function sceneState(frame,before) {
  const heap=frame.h||{},old=before?.h||{};
  const uses={};
  const count=v=>{
    if(typeof v==='string'||!v)return;
    uses[v.r]=(uses[v.r]||0)+1;
    if(uses[v.r]>1)return;
    for(const item of heap[v.r]?.[1]||[])Array.isArray(item)?item.forEach(count):count(item);
  };
  for(const [,names] of frame.s)for(const [,value] of names)count(value);
  const direct=new Set(frame.s.flatMap(([,names])=>names.map(([,v])=>v?.r)).filter(Boolean).map(String));
  const letters={};
  for(const [id,n] of Object.entries(uses))if(n>1&&!direct.has(id))letters[id]=String.fromCharCode(65+Object.keys(letters).length);
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  function value(v,was,open=[]) {
    if(typeof v==='string'||!v){
      const moved=typeof was==='string'&&was!==v;
      return `<span class="scene-value${moved||was===null?' is-changed':''}">${moved?`<del>${escapeHtml(was)}</del> `:''}${escapeHtml(String(v))}</span>`;
    }
    if(open.includes(v.r))return '<span class="scene-value">itself</span>';
    return box(v.r,[...open,v.r]);
  }
  function box(id,open) {
    const [type,items]=heap[id]||['object',[]],past=old[id]?.[1];
    const badge=letters[id]?`<b class="scene-badge" title="The same object">${letters[id]}</b>`:'';
    if(type==='table'){
      // Each row is a tuple that starts with its index.
      const [head,...rows]=items.map(row=>heap[row.r][1].map(v=>typeof v==='string'?v.replace(/^'(.*)'$/,'$1'):'…'));
      return badge+sceneTable(['',['index',...head.slice(1)],rows]);
    }
    if(!items.length)return `${badge}<span class="scene-empty">empty ${escapeHtml(type)}</span>`;
    const keyed=items.some(Array.isArray);
    const cells=items.map((item,i)=>{
      if(!Array.isArray(item))return `<li class="scene-cell${past&&!same(past[i],item)?' is-changed':''}" data-flip="${id}:${escapeHtml(JSON.stringify(item))}">${typeof item==='string'?escapeHtml(item):value(item,undefined,open)}</li>`;
      const prior=past?.find(p=>Array.isArray(p)&&same(p[0],item[0]));
      return `<li class="scene-pair"><span>${typeof item[0]==='string'?escapeHtml(item[0]):value(item[0],undefined,open)}</span>${value(item[1],past?prior?prior[1]:null:undefined,open)}</li>`;
    });
    return `${badge}<ul class="${keyed?'scene-fields':'scene-cells'}" aria-label="${escapeHtml(type)}">${cells.join('')}</ul>`;
  }
  return frame.s.map(([scope,names],at)=>{
    if(!names.length)return '';
    const past=before?.s?.[at]?.[0]===scope?new Map(before.s[at][1]):null;
    const groups=new Map();
    for(const [name,v] of names){
      const key=v?.r?'#'+v.r:name;
      if(!groups.has(key))groups.set(key,{names:[],v});
      groups.get(key).names.push(name);
    }
    const rows=[...groups.values()].map(g=>{
      const fresh=before&&g.names.some(n=>!past?.has(n));
      return `<div class="scene-var${fresh?' is-new':''}"><span class="scene-names">${g.names.map(n=>`<code>${escapeHtml(n)}</code>`).join('')}</span>${value(g.v,g.v?.r?undefined:past?.get(g.names[0]))}</div>`;
    }).join('');
    return `<div class="scene-scope">${scope?`<h4>Inside ${scope==='callback'?'the callback':scope==='lambda'?'the lambda':escapeHtml(scope)+'()'}</h4>`:''}${rows}</div>`;
  }).join('')||'<p class="scene-empty">No variables yet.</p>';
}

// Values written by hand for a scene: a list becomes cells, anything else is one value.
function sceneValues(values,before) {
  return Object.entries(values).filter(([,v])=>v!==null).map(([name,v])=>{
    const was=before?.[name];
    const list=Array.isArray(v);
    const old=list&&Array.isArray(was)?was:null;
    const body=list
      ?v.length?`<ul class="scene-cells">${v.map(item=>`<li class="scene-cell${old&&!old.includes(item)?' is-changed':''}" data-flip="${escapeHtml(String(item))}">${escapeHtml(String(item))}</li>`).join('')}</ul>`:'<span class="scene-empty">empty</span>'
      :`<span class="scene-value${before&&was!==v?' is-changed':''}">${before&&was!==undefined&&was!==null&&!Array.isArray(was)&&was!==v?`<del>${escapeHtml(String(was))}</del> `:''}${escapeHtml(String(v))}</span>`;
    return `<div class="scene-var${before&&(was===undefined||was===null)?' is-new':''}"><span class="scene-names is-plain">${escapeHtml(name)}</span>${body}</div>`;
  }).join('');
}

// --- Tables ---------------------------------------------------------------
function sceneTable([name,columns,rows],before) {
  const past=before&&new Set(before[2].map(r=>JSON.stringify(r))),now=new Set(rows.map(r=>JSON.stringify(r)));
  const same=before&&JSON.stringify(before[1])===JSON.stringify(columns);
  const cell=v=>v===null?'<td class="is-null">NULL</td>':`<td>${escapeHtml(String(v))}</td>`;
  const row=(r,state)=>`<tr${state?` class="${state}"`:''} data-flip="${escapeHtml(name+JSON.stringify(r))}">${r.map(cell).join('')}${state==='is-leaving'?'<td class="scene-mark">removed</td>':state?'<td class="scene-mark">new</td>':''}</tr>`;
  const left=same?before[2].filter(r=>!now.has(JSON.stringify(r))):[];
  return `<div class="scene-table-wrap"><table class="scene-table">${name?`<caption>${escapeHtml(name)}</caption>`:''}<thead><tr>${columns.map(c=>`<th scope="col">${escapeHtml(String(c))}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r=>row(r,same&&!past.has(JSON.stringify(r))?'is-arriving':'')).join('')}${left.map(r=>row(r,'is-leaving')).join('')}${!rows.length&&!left.length?`<tr><td class="scene-empty" colspan="${columns.length}">No rows</td></tr>`:''}</tbody></table></div>`;
}

// --- Messages -------------------------------------------------------------
// One column per part of the system. Messages stay on screen, so the whole trip can be read at the end.
function sceneTrip(nodes,frames,index) {
  const rows=frames.slice(0,index+1).map((frame,i)=>{
    if(!frame.m)return '';
    const [from,to,text,kind='']=frame.m;
    const a=nodes.indexOf(from),b=nodes.indexOf(to);
    const state=`${kind?' is-'+kind:''}${i===index?' is-current':''}`;
    if(a===b)return `<li class="trip-note${state}" style="--from:${a+1};--span:1"><span>${escapeHtml(text)}</span></li>`;
    return `<li class="trip-message${b<a?' is-back':''}${state}" style="--from:${Math.min(a,b)+1};--span:${Math.abs(b-a)+1};--steps:${Math.abs(b-a)+1}"><span>${escapeHtml(text)}</span><i aria-hidden="true"></i><em class="visually-hidden">${escapeHtml(from)} to ${escapeHtml(to)}${kind==='lost'?', never arrives':''}</em></li>`;
  }).join('');
  return `<div class="scene-trip" style="--nodes:${nodes.length}"><div class="trip-nodes">${nodes.map(n=>`<strong>${escapeHtml(n)}</strong>`).join('')}</div><ol>${rows}</ol></div>`;
}

// --- Types ----------------------------------------------------------------
function sceneTypes(types,before) {
  const parts=text=>text.split(/ \| (?![^{(<]*[})>])/);
  return types.map(([name,type,bad])=>{
    const old=before?.find(t=>t[0]===name),now=bad?[type]:parts(type);
    const all=old&&!bad?[...new Set([...parts(old[1]),...now])]:now;
    const narrowed=old&&now.every(p=>parts(old[1]).includes(p));
    const shown=narrowed?all:now;
    return `<div class="scene-var${bad?' is-bad':''}"><span class="scene-names"><code>${escapeHtml(name)}</code></span><ul class="scene-cells scene-types">${shown.map(p=>`<li class="scene-cell${now.includes(p)?'':' is-ruled-out'}">${now.includes(p)?'':'<span class="visually-hidden">ruled out: </span>'}${escapeHtml(p)}</li>`).join('')}</ul></div>`;
  }).join('');
}

function sceneKinds(scene) {
  const has=key=>scene.frames.some(f=>key in f);
  return {state:has('s')||has('v'),tables:has('t'),types:has('y'),trip:has('m'),page:has('d'),layout:Boolean(scene.html),output:has('o')};
}

function sceneMarkup(scene) {
  const kinds=sceneKinds(scene),last=scene.frames.length-1;
  const code=scene.code?`<ol class="scene-code" aria-label="Code" tabindex="0">${scene.code.split('\n').map((line,i)=>`<li data-line="${i+1}"><code>${escapeHtml(line)||' '}</code></li>`).join('')}</ol>`:'';
  const part=(name,title,on)=>on?`<section class="scene-part" data-part="${name}">${title?`<h4>${title}</h4>`:''}<div data-view="${name}"${name==='page'?' inert':''}></div></section>`:'';
  return `<section class="scene" aria-labelledby="scene-title">
    <header><h3 id="scene-title">${escapeHtml(scene.title||'Watch it run')}</h3><span class="scene-count"></span></header>
    <div class="scene-body${code&&Object.values(kinds).some(Boolean)?' has-code':''}">${code}<div class="scene-views">
      ${part('layout','',kinds.layout)}${part('page',scene.pageTitle||'On the page',kinds.page)}${part('trip','',kinds.trip)}${part('types','Type at this line',kinds.types)}
      ${part('state',scene.frames.some(f=>f.s)?'Variables':'',kinds.state)}${part('tables','',kinds.tables)}${part('output',scene.outTitle||'Printed',kinds.output)}</div></div>
    <p class="scene-say" aria-live="polite"></p>
    <div class="scene-pause" hidden></div>
    <div class="scene-controls"><button type="button" data-scene="back">Back</button><button type="button" class="primary" data-scene="play">Play</button><button type="button" data-scene="next">Next</button>
      <input type="range" min="0" max="${last}" value="0" aria-label="Step"></div></section>`;
}

function bindScene(scene,panel,{signal}={}) {
  if(!panel||signal?.aborted)return;
  const frames=unpackScene(scene),last=frames.length-1,kinds=sceneKinds(scene),pause=scene.pause;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const $=q=>panel.querySelector(q),view=name=>$(`[data-view="${name}"]`);
  const [back,play,next]=['back','play','next'].map(n=>$(`[data-scene="${n}"]`));
  const slider=$('input[type=range]'),say=$('.scene-say'),ask=$('.scene-pause'),lines=[...panel.querySelectorAll('[data-line]')];
  let index=0,timer=null,answered=!pause;
  let root=null;
  if(kinds.layout){
    root=view('layout');
    root=root.attachShadow?root.attachShadow({mode:'open'}):root;
  }
  const flips=()=>kinds.layout?[...root.querySelectorAll?.('[data-k]')||[]]:[...panel.querySelectorAll('.scene-views [data-flip]')];
  const waiting=()=>!answered&&pause.at===index;
  function stop(){clearTimeout(timer);timer=null;}
  function controls(){
    back.disabled=index===0;next.disabled=index===last;
    play.textContent=timer!==null?'Pause':index===last?'Play again':'Play';
    play.disabled=waiting()&&timer===null;
  }
  function draw(from=index){
    const frame=frames[index],before=index?frames[index-1]:null;
    // Only a forward step shows what changed. Jumping around just shows the state.
    const past=from===index-1||from===index?before:null;
    const places=new Map(flips().map(el=>[el.dataset.flip||el.dataset.k,el.getBoundingClientRect()]));
    if(kinds.state)view('state').innerHTML=frame.s?sceneState(frame,past):frame.v?sceneValues(frame.v,past?.v):'';
    if(kinds.tables)view('tables').innerHTML=(frame.t||[]).map(t=>sceneTable(t,past?.t?.find(x=>x[0]===t[0]))).join('');
    if(kinds.types)view('types').innerHTML=sceneTypes(frame.y||[],past?.y);
    if(kinds.trip)view('trip').innerHTML=sceneTrip(scene.nodes,frames,index);
    if(kinds.page)view('page').innerHTML=frame.d||'<span class="scene-empty">The page is empty</span>';
    if(kinds.layout){
      root.innerHTML=`<style>:host{display:block}*{box-sizing:border-box}${scene.base||''}${frame.css||''}</style>${frame.html||scene.html}`;
      if(root.host)root.host.style.maxWidth=frame.w?frame.w+'px':'';
    }
    if(kinds.output)view('output').innerHTML=frame.printed.length?`<pre>${frame.printed.map((line,i)=>`<span${i>=frame.printed.length-frame.fresh?' class="is-changed"':''}>${escapeHtml(line)}</span>`).join('\n')}</pre>`:'<span class="scene-empty">Nothing yet</span>';
    for(const line of lines){
      const here=Number(line.dataset.line)===frame.n;
      line.classList.toggle('is-now',here);line.setAttribute('aria-current',here?'step':'false');
    }
    const active=lines.find(l=>Number(l.dataset.line)===frame.n);
    if(active&&active.parentElement.scrollHeight>active.parentElement.clientHeight)active.parentElement.scrollTop=active.offsetTop-active.parentElement.clientHeight/2;
    say.textContent=frame.say;
    $('.scene-count').textContent=`Step ${index+1} of ${frames.length}`;
    slider.value=index;slider.setAttribute('aria-valuetext',`Step ${index+1} of ${frames.length}`);
    if(!reduced.matches&&past&&from!==index){
      for(const el of flips()){
        const was=places.get(el.dataset.flip||el.dataset.k);
        if(!was||!el.animate)continue;
        const now=el.getBoundingClientRect(),x=was.left-now.left,y=was.top-now.top;
        if(Math.abs(x)+Math.abs(y)<1&&Math.abs(was.width-now.width)<1&&Math.abs(was.height-now.height)<1)continue;
        const size=kinds.layout&&now.width&&now.height?` scale(${was.width/now.width},${was.height/now.height})`:'';
        el.animate([{transformOrigin:'0 0',transform:`translate(${x}px,${y}px)${size}`},{transformOrigin:'0 0',transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
      }
      panel.classList.remove('is-moving');void panel.offsetWidth;panel.classList.add('is-moving');
    }else panel.classList.remove('is-moving');
    drawPause();controls();
  }
  function drawPause(){
    ask.hidden=!pause||pause.at!==index;
    if(ask.hidden){ask.replaceChildren();return;}
    const options=[pause.right,pause.wrong].sort();
    ask.innerHTML=`<fieldset class="choices"><legend>${escapeHtml(pause.ask)}</legend>${options.map((text,i)=>`<button type="button" class="choice" data-pause="${i}"><span>${escapeHtml(text)}</span></button>`).join('')}</fieldset><p role="status"></p>`;
    const buttons=[...ask.querySelectorAll('button')];
    buttons.forEach((button,i)=>button.onclick=()=>{
      const right=options[i]===pause.right;
      markAnswer(buttons,button,right);
      ask.querySelector('p').textContent=(right?'Correct. ':'Not quite. ')+(pause.why||'')+' Press Play or Next to see it happen.';
      answered=true;controls();
    });
  }
  function go(to){const from=index;index=Math.min(last,Math.max(0,to));draw(from);}
  function schedule(){
    if(signal?.aborted||index===last||waiting()){stop();controls();return;}
    timer=setTimeout(()=>{go(index+1);schedule();},Math.max(1700,frames[index].say.split(/\s+/).length*260));
    controls();
  }
  back.onclick=()=>{stop();go(index-1);};
  next.onclick=()=>{stop();answered=answered||waiting();go(index+1);};
  play.onclick=()=>{
    if(timer!==null){stop();controls();return;}
    if(index===last){answered=!pause;go(0);}
    // The learner pressed Play, so something should happen now, not after a delay.
    if(!waiting())go(index+1);
    schedule();
  };
  slider.oninput=()=>{stop();go(Number(slider.value));};
  const opts=signal?{signal}:undefined;
  panel.addEventListener('keydown',event=>{
    if(event.target===slider||event.target.closest?.('.scene-code')){event.stopPropagation();return;}
    if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
    event.preventDefault();event.stopPropagation();stop();go(index+(event.key==='ArrowRight'?1:-1));
  },opts);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();controls();}},opts);
  signal?.addEventListener('abort',stop,{once:true});
  window.addEventListener('pagehide',stop,signal?{once:true,signal}:{once:true});
  draw();
}

// The scene for a lesson: one written for it, or the recorded run of the code it asked about.
function lessonScene(track,title) {
  const question=predictQuestions.get(track)?.get(title);
  if(question?.scene){
    const recorded=lessonTraces[track]?.[title];
    return {code:question.code,...recorded,...question.scene};
  }
  const trace=lessonTraces[track]?.[title];
  return trace&&question?{title:'Watch your code run',code:question.code,frames:trace.frames,pause:trace.pause}:null;
}

// Replaces a lesson's unmarked prediction with a marked one and gives Observe the matching scene.
function addMarkedPrediction(track,title,steps) {
  const question=predictQuestions.get(track)?.get(title);
  if(!question)return steps;
  const scene=lessonScene(track,title),at=steps.findIndex(s=>s.kind==='Predict');
  return steps.map((step,i)=>{
    if(i===at&&question.answers){
      const {code,ask,answers,correct,prints,why,file,packages,canRun}=question;
      return {kind:'Predict',heading:code?'What will this code do?':'What do you expect?',body:(code?'Read the code and choose before you run anything.':'Choose before you see it happen.')+' Your first answer is kept, so you can compare it later.',
        code,file,expected:prints?.join('\n'),
        quiz:{challenge:ask,answers,correct,feedback:why,prints,packages,run:prints&&canRun!==false?predictLanguages[track]||'':''}};
    }
    if(i===at+1&&scene&&!dsaTraces[title])return {...step,heading:scene.heading||(scene.code?'Watch it one line at a time':'Watch it one step at a time'),
      body:scene.body||'Press Play, or use Next to go at your own pace. Compare each step with what you predicted.',scene,animation:undefined};
    return step;
  });
}
