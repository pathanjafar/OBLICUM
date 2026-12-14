// Executed inside the opaque preview. Only observations leave the frame.
function observePreview(runId,hook,makeRecorder,elements,styles){
  const emit=trace=>parent.postMessage({kind:'preview-trace',runId,trace},'*');
  const recorder=makeRecorder(emit,'example.html');globalThis[hook]=recorder;
  const known=new WeakMap(),state=new WeakMap();
  const label=el=>el.localName+(el.id?'#'+el.id:'');
  function observe(el,line,scope,caption,values){
    let token=state.get(el);if(!token){token={};state.set(el,token);}
    recorder.note(token,line,scope,caption,Object.entries(values).map(([key,value])=>[key,()=>value]));
  }
  function describe(el){
    const values={element:label(el)};
    if(el.children.length)values.children=el.children.length;
    const text=(el.textContent||'').trim().slice(0,140);
    if(text)values.text=text;
    if(el.matches('input,textarea,select'))values.value=el.value;
    if(el.matches('input[type=checkbox],input[type=radio]'))values.checked=el.checked;
    for(const attr of el.attributes)if(!attr.name.startsWith('on')&&attr.name!=='value')values['@'+attr.name]=attr.value.slice(0,140);
    return values;
  }
  function location(el){
    for(let node=el;node;node=node.parentElement)if(known.has(node))return known.get(node);
    return 1;
  }
  addEventListener('error',event=>{
    observe(document,recorder.line,'Script','Browser error',{message:event.message||'Script failed'});
  });
  addEventListener('DOMContentLoaded',()=>{
    const matchedStyles=[];
    for(const info of elements){
      const el=document.querySelector(info.path);
      if(!el)continue;
      known.set(el,info.line);
      observe(el,info.line,'HTML','Rendered '+label(el),describe(el));
    }
    function inspectRules(rules,sheet){
      for(const rule of rules){
        if(rule.selectorText&&rule.style){
          const compact=rule.selectorText.replace(/\s+/g,' ');
          const index=sheet.text.indexOf(compact,sheet.offset);
          if(index>=0)sheet.offset=index+compact.length;
          matchedStyles.push({rule,line:sheet.line+(index>=0?sheet.text.slice(0,index).split(/\r\n|\r|\n/).length-1:0)});
        }else if(rule.cssRules){
          if(rule.media&&!matchMedia(rule.conditionText).matches)continue;
          inspectRules(rule.cssRules,sheet);
        }
      }
    }
    for(const sheet of styles){
      const node=[...document.querySelectorAll('style')].find(s=>s.textContent===sheet.text);
      if(node?.sheet)inspectRules(node.sheet.cssRules,{...sheet,offset:0});
    }
    const cssHistory=new Map();
    function inspectCss(){
      for(const info of matchedStyles){
        let matches;try{matches=document.querySelectorAll(info.rule.selectorText);}catch{continue;}
        let previous=cssHistory.get(info);if(!previous){previous=new Map();cssHistory.set(info,previous);}
        const current=new Set(Array.from(matches).slice(0,6));
        for(const el of new Set([...previous.keys(),...current])){
          const computed=getComputedStyle(el),values={element:label(el),matches:current.has(el)};
          for(const prop of Array.from(info.rule.style).slice(0,8))values[prop]=computed.getPropertyValue(prop);
          const signature=JSON.stringify(values),last=previous.get(el);
          if(signature!==last?.signature){
            const token=last?.token||{};
            observe(token,info.line,'CSS','Computed styles for '+info.rule.selectorText,values);
            if(current.has(el))previous.set(el,{signature,token});else previous.delete(el);
          }
        }
      }
    }
    inspectCss();
    let scheduled=false;
    function scheduleCss(){if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;inspectCss();});}}
    const observer=new MutationObserver(records=>{
      const targets=new Set();
      for(const record of records){const el=record.target.nodeType===1?record.target:record.target.parentElement;if(el)targets.add(el);}
      for(const el of targets)observe(el,location(el),'DOM','Updated '+label(el),describe(el));
      scheduleCss();
    });
    if(document.body)observer.observe(document.body,{attributes:true,childList:true,characterData:true,subtree:true});
    for(const type of ['input','change','click','focusin','focusout','pointerover','pointerout','transitionend','animationend']){
      document.addEventListener(type,event=>{
        const el=event.target;
        if(el.nodeType!==1)return;
        if(['input','change','click'].includes(type))observe(el,location(el),'DOM',type+' on '+label(el),describe(el));
        scheduleCss();
      },true);
    }
    parent.postMessage({kind:'preview-ready',runId},'*');
  },{once:true});
}

async function tracedPreviewDocument(code,runId,checks){
  await Promise.all([loadTraceLibrary('acorn'),loadTraceLibrary('parse5')]);
  const tree=lessonHtmlParser.parse(code,{sourceCodeLocationInfo:true});
  const edits=[],elements=[],styles=[],hook=recorderName(code);
  function visit(node,path,inBody){
    const tag=node.tagName,loc=node.sourceCodeLocation;
    inBody=inBody||tag==='body';
    if(loc?.startTag){
      if(tag==='script'&&loc.endTag){
        const type=node.attrs.find(a=>a.name==='type')?.value.trim().toLowerCase();
        if(!type||['module','text/javascript','application/javascript'].includes(type)){
          const start=loc.startTag.endOffset,end=loc.endTag.startOffset;
          try{edits.push({start,end,text:instrumentJavaScript(code.slice(start,end),hook,{module:type==='module',offset:loc.startTag.endLine-1})});}
          catch{/* Let the browser report the original syntax error and keep the rest of the preview. */}
        }
      }else if(tag==='style'&&loc.endTag){
        styles.push({line:loc.startTag.endLine,text:code.slice(loc.startTag.endOffset,loc.endTag.startOffset)});
      }else if(inBody&&elements.length<150){
        elements.push({line:loc.startLine,path});
      }
    }
    const counts=new Map();
    for(const child of node.childNodes||[]){
      if(!child.tagName)continue;
      const name=child.tagName,n=(counts.get(name)||0)+1;counts.set(name,n);
      visit(child,(path?path+' > ':'')+CSS.escape(name)+':nth-of-type('+n+')',inBody);
    }
  }
  visit(tree,'',false);
  let updated=code;
  for(const {start,end,text} of edits.reverse())updated=updated.slice(0,start)+text+updated.slice(end);
  const args=[runId,hook].map(JSON.stringify).concat(createCodeRecorder.toString(),JSON.stringify(elements),JSON.stringify(styles));
  const bootstrap='('+observePreview.toString()+')('+args.join(',')+');';
  return previewDocument('<script>'+bootstrap.replace(/<\/script/gi,'<\\/script')+'<\/script>'+updated+checks);
}
