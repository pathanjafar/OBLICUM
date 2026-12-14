importScripts('vendor/sql-js/worker.sql-asm.js');

// SQLite's prepared-statement iterator handles comments, quoted semicolons and
// triggers. Run each statement once on the same connection, including rollbacks.
self.onmessage=async ({data:{seed,source}})=>{
  let db,statements,line=1,endLine=1,count=0,previous={};
  function record(caption,values){
    if(count>=300){if(count++===300)postMessage({trace:{frames:[],truncated:true}});return;}
    count++;
    const before=Object.fromEntries(Object.entries(previous).filter(([k,v])=>values[k]!==v));
    const added=Object.keys(values).filter(k=>!Object.hasOwn(previous,k));
    postMessage({trace:{frames:[{file:'example.sql',line,endLine,scope:'SQLite',caption,values,before,added}]}});
    previous=values;
  }
  function tables(){
    const state=Object.create(null);
    const names=db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name LIMIT 8")[0]?.values||[];
    for(const [name] of names){
      const rows=db.exec('SELECT * FROM "'+name.replaceAll('"','""')+'" LIMIT 6')[0];
      state['Table '+name]=rows?JSON.stringify(rows.values.slice(0,5)).slice(0,360)+(rows.values.length>5?' …':''):'[]';
    }
    return state;
  }
  try{
    const SQL=await sqlModuleReady;
    db=new SQL.Database();db.exec(seed);
    let state=tables(),offset=0,result=[],columns=[];
    record('Database before your statements ran',state);
    statements=db.iterateStatements(source);
    while(true){
      line=source.slice(0,offset).split(/\r\n|\r|\n/).length;
      const item=statements.next();if(item.done)break;
      const stmt=item.value,sql=stmt.getSQL();
      const start=source.indexOf(sql,offset),prefix=start<0?offset:start;
      const leading=sql.match(/^\s*/)[0].length;
      line=source.slice(0,prefix+leading).split(/\r\n|\r|\n/).length;
      endLine=line+sql.trim().split(/\r\n|\r|\n/).length-1;
      offset=prefix+sql.length;
      const names=stmt.getColumnNames(),rows=[];
      while(stmt.step()){
        const row=stmt.get();rows.push(row);
        if(count<=300)record('Produced row '+rows.length,{...state,'Result columns':JSON.stringify(names),'Current row':JSON.stringify(row).slice(0,360)});
      }
      // Match sql.js exec: its result array includes statements producing rows.
      if(rows.length){result=rows;columns=names;}
      if(count<=300){
        state=tables();
        record(names.length?'Statement finished · '+rows.length+' rows returned':'Statement executed',state);
      }
    }
    postMessage({result,lines:columns.length?[columns.join(' | ')]:[]});
  }catch(error){
    record('SQLite error: '+error.message,previous);
    postMessage({error:error.message});
  }finally{statements?.free();db?.close();}
};
