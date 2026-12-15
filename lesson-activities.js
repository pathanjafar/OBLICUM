function scenarioTrace(title, cases){
  function build(selection){
    const [input,mechanism,outcome]=cases[selection];
    const alternative=cases[1-selection][2];
    const path=(labels,active)=>traceRow('Execution path',labels,[active]);
    const inspect=traceFrame(mechanism,'',path([input,mechanism],1));
    inspect.prediction={question:'What would you observe in this case?',correct:outcome,alternative,explanation:mechanism+'.'};
    return [
      traceFrame('Start with this case: '+input+'.','',path([input],0)),
      inspect,
      traceFrame(outcome+'. Change the case to compare what happens.','',path([input,mechanism,outcome],2))
    ];
  }
  return {title,format:'Change the example condition',options:cases.map(c=>c[0]),initial:0,build,frames:build(0)};
}

function addLessonActivities(c,unit,steps){
  steps=addMarkedPrediction(c.roadmap?c.roadmap.slug:'course-'+c.slug,unit.title,steps);
  const cases=lessonScenarios.get(c.slug)?.get(unit.title);
  if(!cases)return steps;
  const practice=steps.findIndex(s=>s.kind==='Practice');
  return steps.map((step,i)=>{
    if(i===1&&!step.animation&&!step.scene&&!step.simulator)return {...step,animation:scenarioTrace(unit.title,cases)};
    if(i===practice)return {...step,scenarioCheck:cases};
    return step;
  });
}

function scenarioCheckMarkup(cases){
  const options=cases.map(c=>c[2]).sort((a,b)=>a.localeCompare(b));
  return `<section class="road-reading scenario-check"><h3>Check both cases</h3><p>Choose the observable result for each input.</p>
    ${cases.map(([condition],i)=>`<label for="case-result-${i}">${escapeHtml(condition)}</label><select id="case-result-${i}"><option value="">Choose a result</option>${options.map(value=>`<option>${escapeHtml(value)}</option>`).join('')}</select><p class="case-feedback"></p>`).join('')}
    <button type="button" class="secondary">Check answers</button><p role="status"></p></section>`;
}
function bindScenarioCheck(cases,key){
  const panel=document.querySelector('.scenario-check');
  const fields=[...panel.querySelectorAll('select')],feedback=panel.querySelectorAll('.case-feedback'),status=panel.querySelector('[role=status]');
  fields.forEach((field,i)=>{
    bindDraft(field,key+'.case.'+i);
    field.addEventListener('change',()=>{feedback[i].textContent='';status.textContent='';});
  });
  panel.querySelector('button').onclick=()=>{
    let correct=0;
    fields.forEach((field,i)=>{
      const [,mechanism,outcome]=cases[i];
      if(!field.value){feedback[i].textContent='Choose a result first.';return;}
      const pass=field.value===outcome;
      if(pass)correct++;
      feedback[i].textContent=(pass?'Correct. ':'Try again. ')+mechanism+'.';
    });
    status.textContent=correct+' of '+cases.length+' correct.';
  };
}
