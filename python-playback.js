function executionPlaybackMarkup(language='Python'){
  const unit=language==='Python'?'line':'step';
  return `<section class="python-playback" aria-label="${language} execution trace" hidden>
    <h4>Your execution trace</h4>
    <p class="trace-stale" hidden>The code or input has changed. Run it again to trace your edits.</p>
    <div class="py-frame-header"><strong data-py-location></strong><span data-py-step></span></div>
    <ol class="py-executed-source" aria-label="Source from this run"></ol>
    <p class="py-event"></p>
    <dl class="py-variables" aria-label="Variables after this step"></dl>
    <pre class="py-printed" aria-label="Output added at this step" hidden></pre>
    <div class="py-navigation"><button type="button" data-py-back>Previous ${unit}</button><button type="button" data-py-play>Play trace</button><button type="button" data-py-next>Next ${unit}</button></div>
    <label>Trace position <input type="range" min="1" value="1" max="1" data-py-position></label>
    <p class="py-limit" hidden>Showing the first 300 execution steps. Use a smaller input to see a later iteration.</p>
  </section>`;
}

function bindExecutionPlayback(code,sample,filename='lesson.py',options={}){
  const signal=options?.signal??(typeof currentRouteSignal==='function'?currentRouteSignal():undefined);
  const panel=document.querySelector('.python-playback'),source=panel.querySelector('.py-executed-source');
  const locationLabel=panel.querySelector('[data-py-location]'),step=panel.querySelector('[data-py-step]');
  const description=panel.querySelector('.py-event'),variables=panel.querySelector('.py-variables');
  const printed=panel.querySelector('.py-printed');
  const back=panel.querySelector('[data-py-back]'),next=panel.querySelector('[data-py-next]');
  const play=panel.querySelector('[data-py-play]'),slider=panel.querySelector('[data-py-position]');
  const stale=panel.querySelector('.trace-stale'),limit=panel.querySelector('.py-limit');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let files={},frames=[],position=0,timer=null,running=false,auto=false;
  let renderedFile='',activeLine=null;

  function controls(){
    const last=position>=frames.length-1;
    back.disabled=position===0;
    next.disabled=last;
    play.disabled=frames.length<2&&!running;
    play.textContent=timer!==null?'Pause trace':last&&!running?'Replay trace':'Play trace';
    slider.max=String(Math.max(1,frames.length));slider.value=String(position+1);
    step.textContent='Step '+(position+1)+' of '+frames.length;
  }
  function pause(){
    clearInterval(timer);timer=null;auto=false;
    if(frames.length)controls();
  }
  function showSource(frame){
    if(renderedFile!==frame.file){
      renderedFile=frame.file;activeLine=null;
      const rows=files[frame.file].split(/\r\n|\r|\n/).map((line,i)=>{
        const row=document.createElement('li'),number=document.createElement('span'),text=document.createElement('code');
        number.textContent=i+1;number.setAttribute('aria-hidden','true');text.textContent=line||' ';
        row.append(number,text);return row;
      });
      const fragment=document.createDocumentFragment();
      for(const row of rows)fragment.append(row);
      source.replaceChildren(fragment);
    }
    activeLine?.removeAttribute('aria-current');
    activeLine=source.children[frame.line-1];
    if(!activeLine)return;
    activeLine.setAttribute('aria-current','step');
    const top=activeLine.offsetTop,bottom=top+activeLine.offsetHeight;
    if(top<source.scrollTop||bottom>source.scrollTop+source.clientHeight){
      source.scrollTop=Math.max(0,top-source.clientHeight/3);
    }
  }
  function draw(){
    const f=frames[position];
    locationLabel.textContent=(f.file==='experiment.py'?'Experiment':'Your code')+' · line '+f.line+(f.scope?' · '+(f.scope==='<module>'?'top level':f.scope):'');
    showSource(f);
    const eventLabels={enter:'Entering '+f.scope+' with these arguments.',return:'Returned '+f.detail,
      yield:'Yielded '+f.detail,exception:'Raised '+f.detail,syntax:'Syntax error: '+f.detail};
    description.textContent=f.caption || eventLabels[f.event] || 'Values after this line ran';
    printed.hidden=!f.output;printed.textContent=f.output?'Output at this step\n'+f.output:'';
    const names=new Set([...Object.keys(f.values),...Object.keys(f.before)]);
    const rows=Array.from(names,name=>{
      const row=document.createElement('div'),term=document.createElement('dt'),value=document.createElement('dd');
      term.textContent=name;
      const changed=Object.hasOwn(f.before,name),added=f.added.includes(name);
      if(changed||added)row.className='py-changed';
      const current=Object.hasOwn(f.values,name)?f.values[name]:'(removed)';
      value.textContent=changed?f.before[name]+' → '+current:added?'(new) → '+current:current;
      row.append(term,value);return row;
    });
    variables.replaceChildren(...rows);
    if(!rows.length)variables.textContent=f.event==='syntax'?'Execution stopped before this line ran.':'';
    controls();
  }
  function start(){
    if(timer!==null)return;
    timer=setInterval(()=>{
      if(position<frames.length-1){position++;draw();}
      if(position===frames.length-1&&!running)pause();
    },1050);
    controls();
  }
  function seek(index){pause();position=index;draw();}
  back.onclick=()=>seek(Math.max(0,position-1));
  next.onclick=()=>seek(Math.min(frames.length-1,position+1));
  slider.oninput=()=>seek(Number(slider.value)-1);
  play.onclick=()=>{
    if(timer!==null){pause();return;}
    if(position===frames.length-1&&!running){position=0;draw();}
    start();
  };
  function flagEdits(){
    stale.hidden=code.value===files[filename]&&(!sample||sample.value===files['experiment.py']);
    if(!stale.hidden)pause();
  }
  const listenerOpts=signal?{signal}:undefined;
  code.addEventListener('input',flagEdits,listenerOpts);sample?.addEventListener('input',flagEdits,listenerOpts);sample?.addEventListener('change',flagEdits,listenerOpts);
  motion.addEventListener('change',()=>{if(!signal?.aborted&&motion.matches)pause();},listenerOpts);
  document.addEventListener('visibilitychange',()=>{if(!signal?.aborted&&document.hidden)pause();},listenerOpts);
  window.addEventListener('pagehide',pause,signal?{once:true,signal}:{once:true});
  signal?.addEventListener('abort',()=>{clearInterval(timer);timer=null;auto=false;},{once:true});
  return {
    reset(recording){
      pause();frames=[];position=0;renderedFile='';activeLine=null;
      files={[filename]:code.value,'experiment.py':sample?.value};
      running=recording;auto=recording&&!motion.matches&&!document.hidden;
      panel.hidden=stale.hidden=limit.hidden=true;
    },
    append(batch){
      const first=frames.length===0;
      frames.push(...batch.frames);
      if(batch.truncated)limit.hidden=false;
      if(!frames.length)return;
      panel.hidden=false;
      if(first){draw();if(auto)start();}else controls();
    },
    finish(){running=false;if(frames.length&&position===frames.length-1)pause();else if(frames.length)controls();}
  };
}
