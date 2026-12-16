const traceLibraries=new Map();
function loadTraceLibrary(name){
  if(!traceLibraries.has(name)){
    const task=new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src='vendor/'+name+'/'+name+'.js';
      script.onload=resolve;script.onerror=()=>{traceLibraries.delete(name);reject(new Error('Could not load the '+name+' parser.'));};
      document.head.append(script);
    });
    traceLibraries.set(name,task);
  }
  return traceLibraries.get(name);
}

// This function also runs inside the isolated JS worker and browser preview.
function createCodeRecorder(send,file){
  const history=new WeakMap(),root={};
  let count=0;
  function show(value,depth=0,seen=new Set()){
    if(value===null||typeof value!=='object'){
      if(typeof value==='function')return '[function]';
      return typeof value==='string'?JSON.stringify(value.slice(0,120)):String(value).slice(0,140);
    }
    if(seen.has(value))return '↩';
    if(depth>=2)return '…';
    seen.add(value);
    try{
      if(typeof Element!=='undefined'&&value instanceof Element)return '<'+value.localName+(value.id?'#'+value.id:'')+'>';
      if(value instanceof Map||value instanceof Set){
        const pairs=[];
        const map=value instanceof Map;
        for(const entry of (map?Map.prototype.entries:Set.prototype.values).call(value)){
          if(pairs.length===5){pairs.push('…');break;}
          pairs.push(map?show(entry[0],depth+1,seen)+' → '+show(entry[1],depth+1,seen):show(entry,depth+1,seen));
        }
        return (map?'Map':'Set')+'{'+pairs.join(', ')+'}';
      }
      const list=Array.isArray(value),parts=[];
      for(const key in value){
        if(!Object.prototype.hasOwnProperty.call(value,key))continue;
        if(parts.length===6){parts.push('…');break;}
        const desc=Object.getOwnPropertyDescriptor(value,key);
        parts.push((list?'':key+': ')+(desc&&'value' in desc?show(desc.value,depth+1,seen):'[accessor]'));
      }
      return ((list?'[':'{')+parts.join(', ')+(list?']':'}')).slice(0,240);
    }catch{return '[object]';}finally{seen.delete(value);}
  }
  function note(id,line,scope,caption,readers,value){
    if(count>=300){if(count++===300)send({frames:[],truncated:true});return value;}
    const values=Object.create(null);
    for(const [name,read] of readers){
      try{values[name]=show(read());}catch{/* The binding is not initialized on this path. */}
    }
    const previous=history.get(id)||{},before=Object.create(null);
    for(const name of Object.keys(previous))if(previous[name]!==values[name])before[name]=previous[name];
    const added=Object.keys(values).filter(name=>!Object.hasOwn(previous,name));
    history.set(id,values);count++;
    send({frames:[{file,line,scope,caption,values,before,added,
      output:arguments.length===6?show(value):''}]});
    return value;
  }
  return {root,note,line:1};
}

function traceBindingNames(node,names){
  if(!node)return;
  switch(node.type){
    case 'Identifier':names.add(node.name);break;
    case 'AssignmentPattern':traceBindingNames(node.left,names);break;
    case 'RestElement':traceBindingNames(node.argument,names);break;
    case 'ArrayPattern':node.elements.forEach(p=>traceBindingNames(p,names));break;
    case 'ObjectPattern':node.properties.forEach(p=>traceBindingNames(p.value||p.argument,names));break;
    case 'VariableDeclaration':node.declarations.forEach(d=>traceBindingNames(d.id,names));break;
    case 'ClassDeclaration':case 'FunctionDeclaration':traceBindingNames(node.id,names);break;
    case 'ExportNamedDeclaration':traceBindingNames(node.declaration,names);break;
  }
}

// Edit only complete syntax nodes. In particular a return, condition or arrow
// body evaluates its original expression once and forwards that exact value.
function instrumentJavaScript(source,hook,{module=true,offset=0,mapLine=loc=>loc.line+offset}={}){
  const ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:module?'module':'script',locations:true});
  let counter=0;
  const base={token:hook+'.root',name:'top level',names:new Set()};
  function extend(ctx,nodes){
    const names=new Set(ctx.names);nodes.forEach(n=>traceBindingNames(n,names));
    return {...ctx,names};
  }
  function call(ctx,node,caption,value){
    const readers=Array.from(ctx.names,n=>'['+JSON.stringify(n)+',()=>'+n+']').join(',');
    const line=mapLine(node.loc.start);
    return hook+'.note('+ctx.token+','+line+','+JSON.stringify(ctx.name)+','+
      JSON.stringify(caption)+',['+readers+']'+(value===undefined?'':',('+hook+'.line='+line+',('+value+'))')+')';
  }
  function children(node){
    return Object.values(node).flatMap(v=>Array.isArray(v)?v:[v]).filter(n=>n&&typeof n.type==='string')
      .sort((a,b)=>a.start-b.start||b.end-a.end);
  }
  function render(node,ctx,parent=null,prelude=''){
    const fn=/^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/.test(node.type);
    if(fn){
      const local=extend(ctx,node.params);
      local.token=hook+'Scope'+(++counter);
      local.name=node.id?.name||parent?.id?.name||parent?.key?.name||'callback';
      const entry=';const '+local.token+'={};'+call(local,node,'Function entered')+';';
      if(node.body.type==='BlockStatement'){
        return source.slice(node.start,node.body.start)+render(node.body,local,node,entry);
      }
      const head=source.slice(node.start,node.body.start);
      // The last syntactic arrow before the body can be followed by comments
      // or parentheses. Locate its token rather than searching comment text.
      const tokenizer=acorn.tokenizer(head,{ecmaVersion:'latest'});
      let arrowEnd=0;
      for(const token of tokenizer)if(token.type.label==='=>')arrowEnd=token.end;
      return head.slice(0,arrowEnd)+'{'+entry+'return '+call(local,node.body,'Returned',head.slice(arrowEnd)+render(node.body,local,node)+source.slice(node.body.end,node.end))+';}';
    }
    if(node.type==='Program'||node.type==='BlockStatement')ctx=extend(ctx,node.body);
    if(node.type.startsWith('For'))ctx=extend(ctx,[node.left||node.init]);
    if(node.type==='CatchClause')ctx=extend(ctx,[node.param]);
    let result='',at=node.start;
    let entryPos=-1;
    if(prelude){
      entryPos=node.start+1;
      for(const stmt of node.body){if(!stmt.directive)break;entryPos=stmt.end;}
    }
    function gap(end){
      if(entryPos>=at&&entryPos<=end){result+=source.slice(at,entryPos)+prelude;at=entryPos;entryPos=-1;}
      result+=source.slice(at,end);at=end;
    }
    for(const child of children(node)){
      if(child.start<at)continue;
      gap(child.start);
      let part=render(child,ctx,node);
      if(child===node.test)part=call(ctx,child,'Condition evaluated',part);
      if(child===node.update&&node.type==='ForStatement')part=call(ctx,child,'Loop update',part);
      if(child===node.argument&&['ReturnStatement','ThrowStatement','YieldExpression'].includes(node.type)){
        part=call(ctx,node,{ReturnStatement:'Returned',ThrowStatement:'Threw',YieldExpression:'Yielded'}[node.type],part);
      }
      if(child===node.expression&&node.type==='ExpressionStatement'&&!node.directive){
        part=call(ctx,node,'Statement evaluated',part);
      }
      if(child===node.body&&['ForOfStatement','ForInStatement','ForStatement','WhileStatement','DoWhileStatement'].includes(node.type)){
        const enter=';'+call(ctx,node,'Loop iteration')+';';
        part=child.type==='BlockStatement'?'{'+enter+part.slice(1):'{'+enter+part+'\n}';
      }
      result+=part;at=child.end;
    }
    gap(node.end);
    if(node.type==='VariableDeclaration'&&!(parent?.type.startsWith('For')&&(parent.init===node||parent.left===node))){
      result+=';'+call(extend(ctx,[node]),node,'Variables assigned')+';';
      if(parent&&!['Program','BlockStatement','SwitchCase','ExportNamedDeclaration'].includes(parent.type))result='{'+result+'}';
    }
    if(node.type==='ReturnStatement'&&!node.argument)return 'return '+call(ctx,node,'Returned','void 0')+';';
    return result;
  }
  return render(ast,base);
}
function recorderName(source){
  let name='__lessonPlayback';
  while(source.includes(name))name+='_';
  return name;
}

let tsShimsPromise=null;
function loadTsShims(){
  if(typeof createRuntimeModuleShims==='function')return Promise.resolve();
  if(!tsShimsPromise){
    tsShimsPromise=new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src='ts-shims.js';
      script.onload=resolve;script.onerror=()=>{tsShimsPromise=null;reject(new Error('TypeScript shims unavailable.'));};
      document.head.append(script);
    });
  }
  return tsShimsPromise;
}

function compileTypedSource(source,jsx=false,hook='__typedPlayback',options={}){
  return new Promise((resolve)=>{
    const signal=options?.signal;
    if(signal?.aborted){resolve({error:'Compilation aborted.',line:1});return;}
    const worker=new Worker('typescript-worker.js?v=2');
    let settled=false;
    const timer=setTimeout(()=>finish({error:'Compilation timed out.',line:1}),20000);
    function onAbort(){finish({error:'Compilation aborted.',line:1});}
    function finish(result){
      if(settled)return;
      settled=true;
      clearTimeout(timer);
      signal?.removeEventListener?.('abort',onAbort);
      worker.terminate();
      resolve(result);
    }
    signal?.addEventListener?.('abort',onAbort,{once:true});
    worker.onerror=e=>finish({error:e.message||'Compiler unavailable.',line:1});
    worker.onmessage=e=>finish(e.data);
    const payload={source,jsx,hook};
    if(options?.files)payload.files=options.files;
    if(options?.ambientPreamble)payload.ambientPreamble=options.ambientPreamble;
    if(options?.allowTopLevelReturn!==undefined)payload.allowTopLevelReturn=options.allowTopLevelReturn;
    if(options?.expectError!==undefined)payload.expectError=options.expectError;
    if(options?.autoWrapReact!==undefined)payload.autoWrapReact=options.autoWrapReact;
    if(options?.compilerOptions)payload.compilerOptions=options.compilerOptions;
    worker.postMessage(payload);
  });
}

// Read the generated-to-original positions in a standard VLQ source map.
function sourceLineMapper(mappings){
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let original=0;
  const rows=mappings.split(';').map(line=>{
    let column=0;const row=[];
    for(const segment of line.split(',')){
      if(!segment)continue;
      const values=[];let bits=0,shift=0;
      for(const char of segment){
        const digit=alphabet.indexOf(char);bits|=(digit&31)<<shift;
        if(digit&32){shift+=5;continue;}
        values.push((bits&1?-1:1)*(bits>>>1));bits=shift=0;
      }
      column+=values[0];
      if(values.length>=4){original+=values[2];row.push([column,original+1]);}
    }
    return row;
  });
  return loc=>{
    const row=rows[loc.line-1]||[];
    return (row.findLast(p=>p[0]<=loc.column)||row[0])?.[1]||1;
  };
}

function typedPlaygroundMarkup(source,jsx){
  return `<section class="road-reading typed-playground"><h3>${jsx?'React':'TypeScript'} playground</h3>
    <label for="typed-code">Your ${jsx?'React component':'TypeScript code'}</label>
    <textarea id="typed-code" rows="12" spellcheck="false" aria-label="Your ${jsx?'React component':'TypeScript code'}">${escapeHtml(source)}</textarea>
    <div class="actions"><button type="button" class="primary" data-typed-run>Compile and run</button><span role="status" data-typed-status></span></div>
    <pre data-typed-output role="status"></pre><div data-typed-runner hidden></div>${jsx?'<div class="typed-result" data-typed-result></div>':''}
    ${executionPlaybackMarkup(jsx?'React':'TypeScript')}</section>`;
}

let reactScriptSourcesPromise=null;
function loadReactScriptSources(){
  if(!reactScriptSourcesPromise){
    reactScriptSourcesPromise=Promise.all([
      'vendor/react/react.production.min.js',
      'vendor/react/react-dom.production.min.js'
    ].map(async path=>{
      const response=await fetch(path);
      if(response.ok===false)throw new Error('React runtime unavailable');
      return response.text();
    })).catch(error=>{reactScriptSourcesPromise=null;throw error;});
  }
  return reactScriptSourcesPromise;
}

function typedFrameSrcdoc({js,jsx,hook='__typedPlayback',runId=1,componentName='default',reactSources=[],autoWrapReact=false}){
  const safeHook=/^[A-Za-z_$][\w$]*$/.test(String(hook||''))?String(hook):'__typedPlayback';
  const execKey=safeHook+'_fn';
  const csp='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' blob:; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">';
  const serializedJs=JSON.stringify(js??'').replace(/</g,'\\u003c');
  const loadReact=jsx?`for(const src of ${JSON.stringify(reactSources||[]).replace(/</g,'\\u003c')})await runBlob(src,"React runtime unavailable");`:'';
  const shimsFactory=typeof createRuntimeModuleShims==='function'
    ?`(${createRuntimeModuleShims.toString()})`
    :`(function(R,D){return {react:R,"react-dom/client":{createRoot:D&&D.createRoot}};})`;
  const mountReact=jsx?`const __autoWrap=${Boolean(autoWrapReact)};
    const __previewProps={
      leads:[
        {id:1,name:"Asha",phone:"9876543210",score:95,status:"NEW"},
        {id:2,name:"Vikram",phone:"9876543211",score:82,status:"CALLED"}
      ],
      courses:[
        {id:1,title:"CSS"},
        {id:2,title:"React"}
      ],
      onSearch:function(){},
      onCreate:function(){},
      isLoading:false,
      error:null,
      open:true,
      onClose:function(){},
      title:"Sample Modal",
      filter:"",
      children:"Sample content"
    };
    let Component=typeof module.exports.default==="function"
      ?module.exports.default
      :(typeof module.exports[${JSON.stringify(componentName||'default')}]=="function"?module.exports[${JSON.stringify(componentName||'default')}]:null);
    if(!Component&&__autoWrap){
      Component=Object.values(module.exports).find(function(v){return typeof v==="function";})||null;
    }
    if(typeof Component==="function"){
      const rootNode=document.querySelector("#typed-root");
      const propsArg=__autoWrap?__previewProps:undefined;
      const isAsync=Component.constructor&&Component.constructor.name==="AsyncFunction";
      if(isAsync){
        const asyncElement=await Component(propsArg||{});
        ReactDOM.createRoot(rootNode).render(asyncElement);
      }else{
        const renderedNode=React.createElement(Component,propsArg);
        if(renderedNode&&typeof renderedNode.then==="function"){
          ReactDOM.createRoot(rootNode).render(await renderedNode);
        }else{
          ReactDOM.createRoot(rootNode).render(renderedNode);
        }
      }
    }else if(__autoWrap){
      if(__testPromises.length){await Promise.allSettled(__testPromises);}
      if(__testResults.length){
        const passed=__testResults.filter(function(r){return r.ok;}).length;
        const summary=__testResults.map(function(r){return (r.ok?"PASS: ":"FAIL: ")+r.name+(r.error?" ("+r.error+")":"");}).join("\\n");
        log(summary);
        const rootNode=document.querySelector("#typed-root");
        if(rootNode&&globalThis.ReactDOM&&globalThis.React){
          ReactDOM.createRoot(rootNode).render(React.createElement("pre",null,passed+"/"+__testResults.length+" tests passed\\n"+summary));
        }
      }
    }else{
      throw Error("Export a React component to display the result.");
    }`:'await Promise.resolve();';
  const bootstrap=`globalThis[${JSON.stringify(safeHook)}]=(${createCodeRecorder.toString()})(trace=>parent.postMessage({kind:"typed-trace",id:${JSON.stringify(runId)},trace},"*"),"example.ts");
    (async()=>{
    const runBlob=(code,label="Script load failed")=>new Promise((resolve,reject)=>{
      const url=URL.createObjectURL(new Blob([code],{type:"text/javascript"}));
      const s=document.createElement("script");
      const cleanup=()=>URL.revokeObjectURL(url);
      s.src=url;
      s.onload=()=>{cleanup();resolve();};
      s.onerror=()=>{cleanup();reject(Error(label));};
      document.head.append(s);
    });
    try{
    const log=(...values)=>{const text=values.map(v=>typeof v==="string"?v:JSON.stringify(v)).join(" ");const pre=document.querySelector("#typed-console");pre.textContent+=text+"\\n";parent.postMessage({kind:"typed-console",id:${JSON.stringify(runId)},text},"*");};
    ${loadReact}
    const __testPromises=[];
    const __testResults=[];
    const __shims=(${shimsFactory})(globalThis.React,globalThis.ReactDOM,{log});
    const module={exports:{}},require=name=>{
      if(Object.prototype.hasOwnProperty.call(__shims,name))return __shims[name];
      if(name==="react"&&globalThis.React)return globalThis.React;
      if(name==="react-dom/client"&&globalThis.ReactDOM)return {createRoot:globalThis.ReactDOM.createRoot};
      throw Error("Module not found: "+name);
    };
    const __def=(k,v)=>{if(typeof globalThis[k]==="undefined")globalThis[k]=v;};
    if(globalThis.React){
      const __react=__shims.react||globalThis.React;
      for(const hk of ["useState","useEffect","useRef","createContext","useContext","memo","useMemo","useCallback","lazy","Suspense","useReducer","useTransition","startTransition","useDeferredValue","useActionState","useOptimistic"]){
        if(__react[hk])__def(hk,__react[hk]);
      }
      const __el=(t,p,...c)=>globalThis.React.createElement(t,p,...c);
      __def("Spinner",()=>__el("p",null,"Loading..."));
      __def("EmptyState",()=>__el("p",null,"No items yet."));
      __def("LeadList",props=>__el("ul",null,((props&&props.leads)||[]).map(l=>__el("li",{key:l.id},l.name))));
      __def("LeadForm",()=>__el("form",null,"LeadForm"));
      __def("ExpensiveChart",()=>__el("div",null,"Chart"));
      __def("LeadRow",props=>__el("tr",null,__el("td",null,props&&props.lead&&props.lead.name)));
      __def("CourseRow",props=>__el("div",null,props&&props.course&&props.course.title));
      __def("Rows",props=>__el("ul",null,((props&&props.items)||[]).map((r,i)=>__el("li",{key:(r&&r.id)||i},(r&&(r.title||r.name))||String(r)))));
      __def("LeadsPage",()=>__el("div",null,"LeadsPage"));
      __def("LeadDetail",()=>__el("div",null,"LeadDetail"));
      __def("NotFound",()=>__el("p",null,"Not Found"));
      for(const rk of ["BrowserRouter","Routes","Route","Link","Navigate"]){
        if(__shims["react-router-dom"]&&__shims["react-router-dom"][rk])__def(rk,__shims["react-router-dom"][rk]);
      }
    }
    __def("test",(name,fn)=>{const p=Promise.resolve().then(()=>fn()).then(()=>{__testResults.push({name,ok:true});},err=>{__testResults.push({name,ok:false,error:err&&err.message?err.message:String(err)});});__testPromises.push(p);});
    __def("vi",{fn:(impl)=>{const mockFn=(...args)=>{mockFn.mock.calls.push(args);return impl?impl(...args):undefined;};mockFn.mock={calls:[]};return mockFn;}});
    __def("expect",actual=>({toBe:exp=>{if(actual!==exp)throw Error("Expected "+JSON.stringify(exp)+" but got "+JSON.stringify(actual));},toEqual:exp=>{if(JSON.stringify(actual)!==JSON.stringify(exp))throw Error("Expected "+JSON.stringify(exp));},toHaveBeenCalledWith:(...exp)=>{const calls=(actual&&actual.mock&&actual.mock.calls)||[];if(!calls.some(c=>JSON.stringify(c)===JSON.stringify(exp)))throw Error("Expected mock call with "+JSON.stringify(exp));},toHaveBeenCalled:()=>{const calls=(actual&&actual.mock&&actual.mock.calls)||[];if(!calls.length)throw Error("Expected mock to be called");},toBeTruthy:()=>{if(!actual)throw Error("Expected truthy value");}}));
    __def("api",{get:async()=>({data:[]}),post:async()=>({data:{}})});
    __def("io",()=>({on:()=>{},disconnect:()=>{}}));
    __def("count",0);
    __def("refresh",()=>{});
    __def("addLead",()=>{});
    __def("byScore",(a,b)=>(b.score||0)-(a.score||0));
    __def("setSelected",()=>{});
    __def("expensiveFilter",(items,q)=>(items||[]).filter(r=>String((r&&(r.title||r.name))||"").toLowerCase().includes(String(q||"").toLowerCase())));
    __def("rows",[{id:1,title:"CSS"},{id:2,title:"React"}]);
    __def("query","");
    __def("theme","light");
    __def("alert",(...args)=>log("[alert]",...args));
    __def("db",__shims["@/lib/db"]&&__shims["@/lib/db"].db);
    __def("req",{body:{},params:{},query:{}});
    __def("res",{status:()=>globalThis.res,json:b=>log(b),send:b=>log(b)});
    const execKey=${JSON.stringify(execKey)};
    let syntaxError=null;
    const onSyntax=e=>{if(!syntaxError)syntaxError=e.error||e.message||"Syntax error in compiled code.";};
    globalThis.addEventListener?.("error",onSyntax);
    try{await runBlob("globalThis["+JSON.stringify(execKey)+"]=function(require,module,exports,React,console,"+${JSON.stringify(safeHook)}+"){\\n"+${serializedJs}+"\\n};");}
    finally{globalThis.removeEventListener?.("error",onSyntax);}
    const runCompiled=globalThis[execKey];
    delete globalThis[execKey];
    if(typeof runCompiled!=="function")throw syntaxError instanceof Error?syntaxError:Error(String(syntaxError||"Could not run compiled code."));
    runCompiled(require,module,module.exports,__shims.react||globalThis.React,{log},globalThis[${JSON.stringify(safeHook)}]);
    ${mountReact}
    parent.postMessage({kind:"typed-done",id:${JSON.stringify(runId)}},"*");
    }catch(error){parent.postMessage({kind:"typed-error",id:${JSON.stringify(runId)},line:globalThis[${JSON.stringify(safeHook)}]?.line||1,error:String(error&&error.message!=null?error.message:error)},"*")}})();`;
  return '<meta charset="utf-8">'+csp+'<style>body{font:14px system-ui;padding:10px}#typed-console{white-space:pre-wrap}</style><div id="typed-root"></div><pre id="typed-console"></pre><script>'+bootstrap.replace(/<\/script/gi,'<\\/script')+'<\/script>';
}

function showTypedLineError(out,editorApi,line,message){
  const num=Number(line),row=document.createElement('span');
  row.textContent=String(message);
  if(Number.isInteger(num)&&num>0){
    editorApi.highlightLine(num);
    out.replaceChildren(createErrorJumpButton(num,editorApi),' ',row);
  }else{
    out.replaceChildren(row);
  }
}

function bindTypedPlayground(source,jsx,key,options={}){
  const code=document.querySelector('#typed-code'),out=document.querySelector('[data-typed-output]');
  const button=document.querySelector('[data-typed-run]'),status=document.querySelector('[data-typed-status]');
  const result=document.querySelector('[data-typed-result]'),runner=document.querySelector('[data-typed-runner]');
  const signal=options?.signal??(typeof currentRouteSignal==='function'?currentRouteSignal():undefined);
  if(signal?.aborted)return;
  bindDraft(code,key+'.typed',{signal});
  const editorApi=enhanceCodeEditor(code,{starter:source,draftKey:key+'.typed',onRun:()=>button.click(),statusEl:status,showReset:true,signal});
  const playback=bindExecutionPlayback(code,null,'example.ts',{signal});
  const actions=button?.closest?.('.actions')||code?.closest?.('.typed-playground')?.querySelector?.('.actions')||button?.parentElement;
  if(actions&&typeof attachSnapshotShareButton==='function'){
    attachSnapshotShareButton(actions,()=>({...(typeof readSnapshotRouteParams==='function'?readSnapshotRouteParams():{course:'',lesson:0,step:0}),code:code.value,input:''}),{signal});
  }
  let frame,runId=0;
  button.onclick=async()=>{
    frame?.remove();const id=++runId;button.disabled=true;status.textContent='Checking types and compiling…';
    editorApi.clearError();out.textContent='';playback.reset(true);
    try{
      const autoWrapReact=options?.autoWrapReact??jsx;
      const hook=recorderName(code.value),compiled=await compileTypedSource(code.value,jsx,hook,{signal,autoWrapReact});
      if(id!==runId||signal?.aborted)return;
      if(compiled.error){
        const errLine=Number(compiled.line)||1;
        showTypedLineError(out,editorApi,compiled.line,'TypeScript line '+compiled.line+': '+compiled.error);
        playback.append({frames:[{file:'example.ts',line:errLine,event:'syntax',detail:compiled.error,scope:'',values:{},before:{},added:[]}]});
        playback.finish();
        status.textContent='Fix the reported TypeScript issue and run again.';return;
      }
      await loadTsShims();
      const reactSources=jsx?await loadReactScriptSources():[];
      if(id!==runId||signal?.aborted)return;
      const js=compiled.code;
      const componentName=code.value.match(/export\s+(?:default\s+)?(?:function|class|const|let|var)\s+(\w+)/)?.[1]||code.value.match(/export\s*\{\s*(\w+)/)?.[1]||'default';
      frame=document.createElement('iframe');frame.className='typed-frame';frame.setAttribute('sandbox','allow-scripts allow-forms');frame.title=jsx?'React output':'TypeScript execution';
      (jsx?result:runner).append(frame);
      frame.srcdoc=typedFrameSrcdoc({js,jsx,hook,runId:id,componentName,reactSources,autoWrapReact});
      status.textContent=jsx?'Compiled. Your component is running below.':'Compiled. Follow the highlighted source and variable changes.';
    }catch(error){out.textContent=error?.message??String(error);status.textContent='Could not compile this example.';playback.finish();}
    finally{button.disabled=false;}
  };
  window.addEventListener('message',event=>{
    if(signal?.aborted||event.source!==frame?.contentWindow||event.data?.id!==runId)return;
    if(event.data.kind==='typed-trace')playback.append(event.data.trace);
    if(event.data.kind==='typed-console')out.textContent+=(out.textContent?'\n':'')+event.data.text;
    if(event.data.kind==='typed-error'){
      const errLine=Number(event.data.line)||1;
      playback.append({frames:[{file:'example.ts',line:errLine,event:'exception',detail:event.data.error,scope:'',values:{},before:{},added:[]}]});
      showTypedLineError(out,editorApi,event.data.line,event.data.error);
      status.textContent='The run stopped with an error.';
      playback.finish();
    }
    if(event.data.kind==='typed-done'){
      status.textContent='Run complete. Step through what changed.';
      playback.finish();
    }
  },signal?{signal}:undefined);
}
