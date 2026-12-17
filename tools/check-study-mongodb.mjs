// Optional local integration test. See docs/learning-platform/validation-report.md.
// Never reads a connection string or attaches to an existing service.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtempDisposable, readFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import mongoose from '../node_modules/.study-fixture/node_modules/mongoose/index.js';
import { loadStudyContext } from '../tests/helpers/load-site.mjs';

const {models}=loadStudyContext();
const {MongoClient,ObjectId}=mongoose.mongo;
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;

// Run only the authored driver fragments from the checked-out lesson pack.
async function exerciseDatabase(client) {
  const root=mongoose.createConnection().setClient(client);
  let count=0;
  for (const key of ['bson','schema','mongoose','populate','transaction']) {
    const model=models[key];
    for (const [i,name] of model.options.entries()) {
      const db=client.db('study_'+key+'_'+i);
      const [source,expected]=model.example(i);
      const connection=root.useDb(db.databaseName,{noListener:true});
      const books=db.collection('books'),items=db.collection('items'),orders=db.collection('orders');
      const author=new ObjectId();
      if (['bson','mongoose','populate'].includes(key)) {
        await books.insertOne({_id:new ObjectId('650000000000000000000007'),title:'Orbit',shelf:7,author});
      }
      let Book;
      if(key==='populate') {
        connection.model('Author',new mongoose.Schema({name:String,active:Boolean}),'authors');
        if(i!==1) await db.collection('authors').insertOne({_id:author,name:'Mira',active:false});
        Book=connection.model('Book',new mongoose.Schema({
          title:String,author:{type:mongoose.Schema.Types.ObjectId,ref:'Author'}
        }),'books');
      }
      if(key==='transaction'){
        await items.insertOne({_id:'book',available:i===2?0:1});
        await db.createCollection('orders');
        if(i===1) await orders.insertOne({_id:'order-7',item:'book'});
      }
      const scope={client,db,connection,mongoose,ObjectId,books,items,orders};
      if (Book) scope.Book=Book;
      const invoke=new AsyncFunction(...Object.keys(scope),source);
      let result;
      try {
        result=await invoke(...Object.values(scope));
      } catch(error) {
        if(key==='schema' && error.code===121) result='Rejected · document validation failure (121)';
        else if(key==='mongoose' && error.name==='CastError') result=error.name;
        else if(key==='transaction' && error.code===11000) result='Duplicate key (11000)';
        else if(key==='transaction' && error.message==='Sold out') result=error.message;
        else throw error;
      }
      if(key==='schema'){
        const inserted=await db.collection('inventory').countDocuments();
        assert.equal(inserted,i===0?1:0);
        if(inserted) result='Inserted';
      }
      if(key==='transaction'){
        const stock=await items.findOne({_id:'book'});
        const total=await orders.countDocuments();
        assert.equal(stock.available,i===1?1:0);
        assert.equal(total,i===2?0:1);
        result+=' · '+stock.available+' available, '+total+(i===1?' existing order':total?' order':' orders');
      }
      assert.equal(result,expected,key+' '+name);
      count++;
    }
    console.log(key,model.options.length,'passed');
  }
  console.log(count,'published database scenarios passed');
}

const socket=createServer();
socket.listen(0,'127.0.0.1');
await once(socket,'listening');
const {port}=socket.address();
await new Promise(resolve=>socket.close(resolve));
await using scratch=await mkdtempDisposable(join(tmpdir(),'oblicum-study-'));
const log=join(scratch.path,'local.log');
const setName='study'+port;
const server=spawn('mongod',['--dbpath',scratch.path,'--port',String(port),'--bind_ip','127.0.0.1',
  '--replSet',setName,'--logpath',log,'--oplogSize','50','--wiredTigerCacheSizeGB','0.25'],
  {windowsHide:true,stdio:'ignore'});
const stopped=new Promise(resolve=>server.once('close',resolve));
const client=new MongoClient('mongodb://127.0.0.1:'+port+'/?directConnection=true',{
  serverSelectionTimeoutMS:15000,connectTimeoutMS:3000
});
let owned=false;
try {
  await once(server,'spawn');
  await client.connect();
  const admin=client.db('admin');
  const {pid,version}=await admin.command({serverStatus:1});
  assert.equal(Number(pid),server.pid,'Refusing to use a different MongoDB process');
  owned=true;
  console.log('Local MongoDB',version,'Mongoose',mongoose.version);
  await admin.command({replSetInitiate:{_id:setName,members:[{_id:0,host:'localhost:'+port}]}});
  const deadline=Date.now()+20000;
  while(!(await admin.command({hello:1})).isWritablePrimary) {
    if(Date.now()>deadline) throw Error('Replica set did not elect a primary');
    await wait(200);
  }
  await exerciseDatabase(client);
} catch (error) {
  if (server.exitCode!==null) console.error((await readFile(log,'utf8').catch(()=>'' )).slice(-1000));
  throw error;
} finally {
  const timer=setTimeout(()=>server.kill(),10000);
  if(owned && server.exitCode===null) {
    await client.db('admin').command({shutdown:1,force:true,timeoutSecs:1}).catch(()=>{});
  } else if (server.pid) server.kill();
  await client.close();
  await stopped;
  clearTimeout(timer);
}
