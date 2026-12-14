importScripts('vendor/typescript/typescript.js','vendor/acorn/acorn.js','ts-shims.js','code-recorder.js');

let stdLibPromise=null;
function loadStandardLibrary(){
  if(!stdLibPromise){
    stdLibPromise=fetch('vendor/typescript/standard-library.json').then(async response=>{
      if(!response.ok)throw Error('The TypeScript standard library could not be loaded.');
      return response.json();
    }).catch(err=>{stdLibPromise=null;throw err;});
  }
  return stdLibPromise;
}

self.onmessage=async ({data})=>{
  try{
    const {source='',jsx=false,hook='__typedPlayback',files=null,ambientPreamble='',allowTopLevelReturn,compilerOptions}=data||{};
    const prep=prepareTypeScriptCompilation({source,jsx,files,allowTopLevelReturn});
    const {mainFile,virtualFiles,lineOffset,importEndLine,fileLineOffsets}=prep;
    const targetMap={ES2017:ts.ScriptTarget.ES2017,ES2020:ts.ScriptTarget.ES2020,ES2022:ts.ScriptTarget.ES2022,ESNEXT:ts.ScriptTarget.ESNext};
    const rawTarget=typeof compilerOptions?.target==='string'?targetMap[compilerOptions.target.toUpperCase()]:undefined;
    const options={
      target:ts.ScriptTarget.ES2022,
      module:ts.ModuleKind.CommonJS,
      jsx:ts.JsxEmit.React,
      allowJs:true,
      experimentalDecorators:true,
      strict:true,
      strictPropertyInitialization:!/\B@(?:Entity|Column|PrimaryGeneratedColumn)\b/.test(String(source||'')),
      sourceMap:true,
      skipLibCheck:true,
      types:[],
      ...(compilerOptions&&typeof compilerOptions==='object'?compilerOptions:{}),
      ...(rawTarget!==undefined?{target:rawTarget}:{})
    };

    function adjustLine(line1Based,fileName){
      const cleanName=String(fileName||'').replace(/^\//,'');
      if(cleanName===mainFile||!cleanName){
        if(!lineOffset)return Math.max(1,line1Based);
        if(importEndLine&&line1Based<=importEndLine)return line1Based;
        return Math.max(1,line1Based-lineOffset);
      }
      if(fileLineOffsets&&Object.prototype.hasOwnProperty.call(fileLineOffsets,cleanName)){
        return Math.max(1,line1Based+fileLineOffsets[cleanName]);
      }
      return Math.max(1,line1Based);
    }

    function issue(diagnostic){
      const rawLine=diagnostic.file?.getLineAndCharacterOfPosition(diagnostic.start||0).line??0;
      const line=adjustLine(rawLine+1,diagnostic.file?.fileName||mainFile);
      return {line,error:ts.flattenDiagnosticMessageText(diagnostic.messageText,'\n')};
    }

    const stdLib=await loadStandardLibrary();
    const programFiles=Object.assign({},stdLib,TS_AMBIENT_LIB,virtualFiles);
    programFiles['playground-ambient.d.ts']=buildAmbientPreamble(source,{jsx,ambientPreamble,virtualFiles});

    const read=f=>programFiles[f.replace(/^\//,'')];
    const host={
      getSourceFile:(f,version)=>read(f)===undefined?undefined:ts.createSourceFile(f,read(f),version),
      getDefaultLibFileName:()=>'lib.es2022.d.ts',
      writeFile(){},
      getCurrentDirectory:()=>'/',
      getDirectories:()=>[],
      fileExists:f=>read(f)!==undefined,
      readFile:read,
      useCaseSensitiveFileNames:()=>true,
      getCanonicalFileName:f=>f,
      getNewLine:()=>'\n'
    };

    const rootNames=[...Object.keys(virtualFiles),...Object.keys(TS_AMBIENT_LIB),'playground-ambient.d.ts'];
    const program=ts.createProgram(rootNames,options,host);
    const problems=ts.getPreEmitDiagnostics(program).filter(d=>d.category===ts.DiagnosticCategory.Error);
    if(problems.length){postMessage(issue(problems[0]));return;}

    const mainSource=virtualFiles[mainFile];
    const output=ts.transpileModule(mainSource,{compilerOptions:options,fileName:mainFile,reportDiagnostics:true});
    const error=output.diagnostics?.find(d=>d.category===ts.DiagnosticCategory.Error);
    if(error){postMessage(issue(error));return;}

    const mappings=JSON.parse(output.sourceMapText).mappings;
    const origMapLine=sourceLineMapper(mappings);
    const result=instrumentJavaScript(
      output.outputText.replace(/^\/\/# sourceMappingURL=.*$/m,''),
      hook,
      {module:false,mapLine:loc=>adjustLine(origMapLine(loc),mainFile)}
    );
    postMessage({code:result,map:mappings,diagnostics:[]});
  }catch(error){postMessage({error:error.message,line:1});}
};
