// Marked questions and scenes for the Node.js courses. Same shape as predict-questions.js.
// runs:'js' means the recorder runs the snippet like the JavaScript lessons.
predictQuestion('node','What Node.js is',{
  code:`function query(name, ms) {
  setTimeout(() => console.log(name + " done"), ms);
}
query("Asha", 40);
query("Ravi", 10);
console.log("waiting");`,runs:'js',
  ask:'Two requests each wait for the database. One program, one thread. What prints?',
  answers:['Asha done, Ravi done, waiting','waiting, Asha done, Ravi done','waiting, Ravi done, Asha done'],correct:2,prints:['waiting','Ravi done','Asha done'],
  why:['Node does not stand still while it waits. It goes on with the next line.',
    'The answers are handled as they arrive. Ravi’s needs only 10 ms.',
    'Waiting costs Node nothing. It continues, and handles each answer when it arrives.']
});
predictQuestion('node','npm and package.json',{
  file:'package.json',
  code:`"dependencies": {
  "express": "^4.18.2"
}`,
  ask:'The lock file is missing. Which version may npm install bring in?',
  answers:['Only 4.18.2','4.19.0, but not 5.0.0','Any version, even 5.0.0'],correct:1,
  why:['That would be "4.18.2" without the ^.',
    '^ allows newer versions as long as the first number stays the same.',
    'A new first number means that something may break, so ^ stops there.'],
  scene:{title:'Which versions fit ^4.18.2?',frames:[
    {n:2,say:'These versions have been published.',v:{Published:['4.17.0','4.18.2','4.19.0','5.0.0']}},
    {n:2,say:'^ means: at least 4.18.2, and the first number stays 4.',v:{Allowed:['4.18.2','4.19.0']}},
    {n:2,say:'npm takes the newest one that is allowed. Your teammate who installed earlier has a different version.',v:{Installed:'4.19.0'}},
    {n:2,say:'package-lock.json writes down the exact version. With npm ci everybody gets the same.',v:{'package-lock.json':'4.18.2',Installed:'4.18.2'}}]}
});
predictQuestion('node','Modules in Node',{
  file:'math.js and app.js',
  code:`// math.js
export function add(a, b) { return a + b; }

// app.js
import { add } from "./math";
console.log(add(1, 2));`,
  ask:'package.json says "type": "module". What happens?',
  answers:['It cannot find ./math','It prints 3','It prints undefined'],correct:0,
  why:['With import, Node wants the full file name, including .js.',
    'With "./math.js" it would. Tools such as Vite add the ending for you, Node does not.',
    'The program stops before the first line runs.'],
  scene:{title:'Looking for the file',nodes:['app.js','Node','Folder'],frames:[
    {n:5,say:'Before anything runs, Node collects all imports.',m:['app.js','Node','./math']},
    {n:5,say:'It looks for a file with exactly this name.',m:['Node','Folder','is there "math"?']},
    {n:5,say:'There is only math.js. Node does not guess and stops.',m:['Folder','Node','not found','bad']},
    {n:5,say:'With "./math.js" the file is found.',m:['Node','Folder','is there "math.js"? ✓']},
    {n:6,say:'Now the program runs.',m:['Node','app.js','add'],o:['3']}]}
});
predictQuestion('node','Files and paths',{
  file:'/work/scripts/load.js',
  code:`import { readFile } from "node:fs/promises";
const text = await readFile("data.json", "utf8");`,
  ask:'data.json lies next to load.js. You are in /work and run: node scripts/load.js. Is the file found?',
  answers:['Yes, because it is next to the script','No, because Node looks in /work','Yes, because Node searches all folders'],correct:1,
  why:['Node does not care where the script is. It starts from where you are.',
    'A relative path starts in the folder where you ran the command. Use new URL("data.json", import.meta.url) to start at the script.',
    'Node looks in exactly one place.'],
  scene:{title:'From where does the path start?',frames:[
    {n:2,say:'You are in /work.',v:{'You are in':'/work','Node looks for':'/work/data.json',Result:'not found'}},
    {n:2,say:'Go to /work/scripts and run node load.js. The same program works now.',v:{'You are in':'/work/scripts','Node looks for':'/work/scripts/data.json',Result:'found'}},
    {n:2,say:'import.meta.url is the address of the script itself. A path built from it works from everywhere.',v:{'You are in':'/work','Node looks for':'/work/scripts/data.json'}}]}
});
predictQuestion('node','A raw HTTP server',{
  code:`http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.write("Hello");
}).listen(3000);`,
  ask:'You open the page. What happens?',
  answers:['The page keeps loading','It shows Hello and is finished','You get an error 500'],correct:0,
  why:['res.end() is missing. Until it is called, the answer is not finished.',
    'Hello may appear, but the browser does not know that nothing more will come.',
    'Nothing has failed. The answer is only never completed.'],
  scene:{title:'An answer without an end',nodes:['Browser','Server'],frames:[
    {n:1,say:'The browser asks.',m:['Browser','Server','GET /']},
    {n:2,say:'Status and headers go out first.',m:['Server','Browser','200, text/plain']},
    {n:3,say:'Then a part of the text.',m:['Server','Browser','Hello']},
    {n:3,say:'The browser waits for more. After some time it gives up.',m:['Browser','Browser','still loading','bad']},
    {n:3,say:'res.end() says: that was all.',m:['Server','Browser','end']}]}
});
predictQuestion('node','Express: routes',{
  code:`app.get("/leads/:id", (req, res) => res.send("lead " + req.params.id));
app.get("/leads/new", (req, res) => res.send("form"));`,
  ask:'What does GET /leads/new answer?',
  answers:['form','lead new','404'],correct:1,
  why:['The second route is never reached. Put the exact address before the one with :id.',
    'Express tries the routes from top to bottom. :id accepts any text, also "new".',
    'A route does match, just not the one you meant.'],
  scene:{title:'From top to bottom',nodes:['Request','/leads/:id','/leads/new'],frames:[
    {n:1,say:'GET /leads/new arrives at the first route.',m:['Request','/leads/:id','does it fit?']},
    {n:1,say:':id stands for any text. "new" fits, so this route answers.',m:['/leads/:id','Request','lead new','bad']},
    {n:2,say:'The second route is never asked.',m:['Request','/leads/new','','lost']},
    {n:2,say:'Swap the two lines. Now the exact address is tried first.',m:['/leads/new','Request','form']}]}
});
predictQuestion('node','Express: middleware',{
  code:`app.use((req, res, next) => {
  if (!req.headers.authorization) {
    res.status(401).send("log in first");
  }
  next();
});
app.get("/leads", (req, res) => res.send("all leads"));`,
  ask:'A request without a login arrives. Does the route for /leads run?',
  answers:['No, because the answer was sent','Yes','Only if there are leads'],correct:1,
  why:['Sending an answer does not leave the function. The next line still runs.',
    'return is missing before res.status(401). next() runs, the route runs, and Express reports that an answer was already sent.',
    'The route runs for every request that next() lets through.'],
  scene:{title:'Two answers to one request',nodes:['Browser','Middleware','/leads'],frames:[
    {n:1,say:'A request without a login.',m:['Browser','Middleware','GET /leads']},
    {n:3,say:'The middleware answers with 401.',m:['Middleware','Browser','401 log in first']},
    {n:5,say:'But the function goes on and calls next().',m:['Middleware','/leads','next()','bad']},
    {n:7,say:'The route does its work and tries to answer as well: "headers already sent".',m:['/leads','Browser','all leads','lost']},
    {n:3,say:'return res.status(401)… ends the function here.',m:['Middleware','Middleware','return']}]}
});
predictQuestion('node','REST API design',{
  file:'two requests',
  code:`PUT  /leads/42   { "name": "Asha", "status": "CALLED" }
POST /leads      { "name": "Asha", "status": "CALLED" }`,
  ask:'The connection is bad and each request arrives twice. What is in the database?',
  answers:['Nothing has doubled','One extra lead, from the POST','One extra lead, from the PUT'],correct:1,
  why:['PUT can safely arrive twice. POST cannot.',
    'PUT says "lead 42 should look like this", so the second time changes nothing. POST says "create one" each time.',
    'PUT names the lead it is about, so it cannot create another one.'],
  scene:{title:'Send everything twice',nodes:['Client','Server'],frames:[
    {n:1,say:'PUT describes the result you want.',m:['Client','Server','PUT /leads/42'],v:{Leads:['42 Asha']}},
    {n:1,say:'The second time, nothing changes.',m:['Client','Server','PUT /leads/42']},
    {n:2,say:'POST creates a new lead.',m:['Client','Server','POST /leads'],v:{Leads:['42 Asha','43 Asha']}},
    {n:2,say:'And another one.',m:['Client','Server','POST /leads','bad'],v:{Leads:['42 Asha','43 Asha','44 Asha']}}]}
});
predictQuestion('node','Validating input',{
  code:`app.patch("/leads/:id", async (req, res) => {
  const lead = await db.update(req.params.id, req.body);
  res.json(lead);
});`,
  ask:'The page only lets you change the name. Can someone change the owner of a lead?',
  answers:['No, because the page has no field for it','Only an administrator','Yes, by sending "owner" themselves'],correct:2,
  why:['Anyone can send a request without using your page.',
    'Nothing here checks who is asking.',
    'Everything in the body goes into the database. Pick the allowed fields with a schema.'],
  scene:{title:'What gets through',nodes:['Client','Server','Database'],frames:[
    {n:1,say:'The normal case from your page.',m:['Client','Server','name: "Asha K"']},
    {n:2,say:'Someone sends an extra field by hand.',m:['Client','Server','name, owner: 7','bad']},
    {n:2,say:'The server passes everything on.',m:['Server','Database','name, owner: 7','bad'],v:{Owner:'7'}},
    {n:2,say:'A schema knows only name. The extra field is dropped before it can do any harm.',m:['Server','Database','name'],v:{Owner:'unchanged'}}]}
});
predictQuestion('node','Connecting a database with Prisma',{
  code:`const lead = await prisma.lead.findUnique({ where: { id: 999 } });
res.json({ name: lead.name });
// inside an Express 5 route`,
  ask:'There is no lead 999. What does the visitor get?',
  answers:['500','An empty object','404'],correct:0,
  why:['findUnique returns null, and reading name of null throws. Without a check this becomes a server error.',
    'lead is null, not an empty object.',
    'You have to send 404 yourself: if (!lead) return res.status(404)…'],
  scene:{title:'Nothing found',nodes:['Browser','Server','Database'],frames:[
    {n:1,say:'The server asks for lead 999.',m:['Server','Database','id = 999?']},
    {n:1,say:'Not finding anything is not an error. Prisma returns null.',m:['Database','Server','null']},
    {n:2,say:'null has no name. The line throws.',m:['Server','Server','null.name','bad']},
    {n:2,say:'The visitor sees "server error", although only the number was wrong.',m:['Server','Browser','500','bad']},
    {n:2,say:'Check for null first, and answer honestly.',m:['Server','Browser','404 no such lead']}]}
});
predictQuestion('node','Authentication: passwords and JWT',{
  code:`const token = jwt.sign({ userId: 7, role: "sales" }, SECRET);
// the browser stores the token`,
  ask:'The user does not know SECRET. Can they read the role inside the token?',
  answers:['Yes','No, because it is encrypted','Only after the token has expired'],correct:0,
  why:['A JWT is signed, not encrypted. Anyone can read it, but changing it makes the signature wrong. Never put secrets inside.',
    'It only looks scrambled. The text is encoded, and every browser can decode it.',
    'The expiry date does not change what can be read.'],
  scene:{title:'Read and change a token',frames:[
    {n:1,say:'The server writes the content and signs it with SECRET.',v:{Content:'userId 7, role sales',Signature:'a91f…'}},
    {n:2,say:'The user decodes it. No secret is needed for that.',v:{'The user sees':'userId 7, role sales'}},
    {n:2,say:'They change sales to admin. They cannot make a fitting signature without SECRET.',v:{Content:'userId 7, role admin'}},
    {n:1,say:'The server calculates the signature again and compares.',v:{'Server expects':'77c0…',Result:'rejected'}}]}
});
predictQuestion('node','Error-handling middleware',{
  code:`app.get("/leads", (req, res) => {
  throw new Error("password for db is hunter2");
});
app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message });
});`,
  ask:'The handler at the end catches the error. What does the visitor see?',
  answers:['Only "Internal Server Error"','The text with the password','Nothing, because the server crashes'],correct:1,
  why:['That is what you should send. Here err.message goes out as it is.',
    'Messages from libraries often contain addresses or data. Write them to the log and send a general text.',
    'Express catches it and calls the function with four parameters.'],
  scene:{title:'One error, two readers',nodes:['Browser','Route','Error handler','Log'],frames:[
    {n:2,say:'The route throws.',m:['Route','Error handler','Error']},
    {n:5,say:'The handler sends the message to the visitor.',m:['Error handler','Browser','500 password for db …','bad']},
    {n:5,say:'Better: the details go into the log, with a number.',m:['Error handler','Log','details, id 8f2']},
    {n:5,say:'The visitor gets the number and can tell you about it.',m:['Error handler','Browser','500 Something went wrong, id 8f2']}]}
});
predictQuestion('node','Configuration and environments',{
  code:`// .env contains: DEBUG=false
if (process.env.DEBUG) {
  console.log("debug is on");
}`,
  ask:'DEBUG is set to false. Is the line printed?',
  answers:['Yes','No','Only in production'],correct:0,
  why:['"false" is text that is not empty, so it counts as true. Compare with the text "true", or check it with a schema.',
    'It would not be for the value false. But environment variables are always text.',
    'The code never asks for the environment.'],
  scene:{title:'From file to program',frames:[
    {n:1,say:'In the file it looks like the value false.',v:{'.env':'DEBUG=false'}},
    {n:2,say:'process.env only holds text.',v:{'process.env.DEBUG':'"false"'}},
    {n:3,say:'Text that is not empty counts as true.',o:['debug is on']},
    {n:2,say:'process.env.DEBUG === "true" does what you meant.',v:{Test:'"false" === "true" is false'}}]}
});
predictQuestion('node','Testing an API',{
  code:`it("creates a lead", async () => {
  const res = await request(app).post("/leads").send({ name: "Asha" });
  expect(res.status).toBe(201);
});
it("starts with an empty list", async () => {
  const res = await request(app).get("/leads");
  expect(res.body).toEqual([]);
});`,
  ask:'Both tests use the same database. Nothing is cleaned up. What happens to the second test?',
  answers:['It passes','It is skipped','It fails'],correct:2,
  why:['Alone it would. After the first test there is already a lead.',
    'A test runs, whatever the one before it did.',
    'Asha from the first test is still there. Empty the database before each test.'],
  scene:{title:'Leftovers',frames:[
    {n:2,say:'The first test creates a lead.',v:{Database:['Asha'],'Test 1':'passes'}},
    {n:6,say:'The second one finds it and expected nothing.',v:{'Test 2':'fails'}},
    {n:5,say:'Run alone, the second test passes. That makes such errors hard to find.',v:{Database:[],'Test 1':null,'Test 2':'passes'}},
    {n:1,say:'beforeEach(() => db.clear()) gives every test the same start.',v:{'Test 1':'passes'}}]}
});
predictQuestion('node','The event loop and blocking',{
  code:`setTimeout(() => console.log("answer Ravi"), 10);

const end = Date.now() + 60;
while (Date.now() < end) { /* a big calculation */ }
console.log("answer Asha");`,
  ask:'Ravi’s answer is ready after 10 ms. The calculation for Asha takes 60 ms. What prints?',
  answers:['answer Asha, answer Ravi','answer Ravi, answer Asha','Both at the same moment'],correct:0,prints:['answer Asha','answer Ravi'],hand:true,
  why:['There is one thread. While it calculates, all other requests wait, even if they are ready.',
    'Node cannot interrupt the calculation, however long it takes.',
    'One thread does one thing at a time.'],
  scene:{title:'Who has the thread?',frames:[
    {n:1,say:'Ravi’s answer is planned for 10 ms.',v:{Time:'0 ms',Thread:'planning',Waiting:[]}},
    {n:4,say:'The calculation starts and does not let go of the thread.',v:{Thread:'Asha’s calculation'}},
    {n:4,say:'After 10 ms Ravi’s answer is ready. It has to wait.',v:{Time:'10 ms',Waiting:['Ravi']}},
    {n:5,say:'At 60 ms the calculation is done.',v:{Time:'60 ms'},o:['answer Asha']},
    {n:1,say:'Only now is Ravi’s turn, 50 ms late. Move big calculations to a worker thread.',v:{Thread:'Ravi’s answer',Waiting:[]},o:['answer Ravi']}]}
});
predictQuestion('node','Streams',{
  code:`const all = await readFile("video.mp4");
res.end(all);

createReadStream("video.mp4").pipe(res);`,
  ask:'The video has 1 GB and 10 people load it at once. How much memory does the first version need?',
  answers:['About 10 GB','About 1 GB','A few MB'],correct:0,
  why:['readFile loads the whole file before it sends anything, once per request.',
    'Each request reads its own copy.',
    'That is the second version. It keeps only a small piece per visitor in memory.'],
  scene:{title:'What is in memory',frames:[
    {n:1,say:'One visitor: the whole file is loaded first. The visitor waits.',v:{Visitors:1,Memory:'1 GB',Sent:'nothing yet'}},
    {n:1,say:'Ten visitors: ten copies. The server may run out of memory.',v:{Visitors:10,Memory:'10 GB'}},
    {n:4,say:'A stream reads a small piece …',v:{Memory:'64 KB per visitor',Sent:'first piece'}},
    {n:4,say:'… sends it, and then reads the next one. If a visitor is slow, pipe waits.',v:{Sent:'piece after piece'}}]}
});
predictQuestion('node','Worker threads and clustering',{
  code:`let visits = 0;
app.get("/", (req, res) => res.send(String(++visits)));
// started 4 times with cluster, one process per CPU core`,
  ask:'Four processes share the visitors. 8 people visit. What does the last one see?',
  answers:['Probably 2','8','32'],correct:0,
  why:['Each process has its own memory and its own counter. With 8 visits spread evenly, each one counts to 2.',
    'That needs one shared counter, for example in Redis.',
    'Nothing is counted more than once.'],
  scene:{title:'Four counters',frames:[
    {n:1,say:'Each process starts with its own visits = 0.',v:{'Process 1':0,'Process 2':0,'Process 3':0,'Process 4':0}},
    {n:2,say:'The first four visitors each go to a different process.',v:{'Process 1':1,'Process 2':1,'Process 3':1,'Process 4':1}},
    {n:2,say:'The next four too. Everyone sees 2.',v:{'Process 1':2,'Process 2':2,'Process 3':2,'Process 4':2}},
    {n:1,say:'Keep shared numbers outside the processes.',v:{'Redis, shared':8}}]}
});
predictQuestion('node','NestJS architecture',{
  code:`@Controller("leads")
export class LeadsController {
  constructor(private leads: LeadsService) {}
  @Get(":id") one(@Param("id") id: string) {
    return this.leads.findOne(id);
  }
}`,
  ask:'Nobody writes new LeadsService(). Where does the object come from?',
  answers:['Nest creates it and passes it in','The controller creates it','It is undefined until the first request'],correct:0,
  why:['Nest reads the constructor, creates the service once and hands it over. In a test you can hand over a fake one.',
    'The controller only says what it needs.',
    'It is there before the first request arrives.'],
  scene:{title:'Who creates what?',nodes:['Nest','LeadsService','LeadsController'],frames:[
    {n:3,say:'At the start Nest reads what each class needs.',m:['Nest','LeadsController','what do you need?']},
    {n:3,say:'The answer is in the constructor.',m:['LeadsController','Nest','LeadsService']},
    {n:3,say:'So Nest creates the service first …',m:['Nest','LeadsService','new']},
    {n:3,say:'… and passes it to the controller.',m:['Nest','LeadsController','new, with the service']},
    {n:5,say:'A request arrives. The controller passes the work on.',m:['LeadsController','LeadsService','findOne("42")']}]}
});
predictQuestion('node','Background jobs, cron and queues',{
  code:`queue.process(async job => {
  await sendEmail(job.data.to);
  await markAsSent(job.data.id);
});
// a failed job is tried again`,
  ask:'The email goes out, then markAsSent fails. What does the customer get?',
  answers:['One email','Two emails','No email'],correct:1,
  why:['The queue does not know how far the job got. It starts from the top.',
    'The whole job runs again, including sendEmail. Check first whether this id was sent already.',
    'The first email has already left.'],
  scene:{title:'The second try',nodes:['Queue','Worker','Customer'],frames:[
    {n:1,say:'The worker takes the job.',m:['Queue','Worker','job 12']},
    {n:2,say:'The email goes out.',m:['Worker','Customer','email']},
    {n:3,say:'Then something fails. For the queue the whole job has failed.',m:['Worker','Queue','failed','bad']},
    {n:5,say:'It is tried again, from the beginning.',m:['Queue','Worker','job 12, second try']},
    {n:2,say:'The customer gets the email twice.',m:['Worker','Customer','email','bad']},
    {n:1,say:'Give each email a key and skip it if the key is known. Then a second try does no harm.',m:['Worker','Worker','already sent? skip']}]}
});
predictQuestion('node','Real-time with Socket.IO',{
  code:`socket.on("message", text => {
  io.emit("message", text);
});`,
  ask:'Asha writes to Ravi in a private chat. Who receives the text?',
  answers:['Only Ravi','Asha and Ravi','Everyone who is connected'],correct:2,
  why:['That needs a room: io.to(roomId).emit(…).',
    'Both get it, but so does everybody else.',
    'io.emit sends to every connection. Check who belongs to the chat and send to that room only.'],
  scene:{title:'Who is listening?',nodes:['Asha','Server','Ravi','Zoya'],frames:[
    {n:1,say:'Asha sends a private message.',m:['Asha','Server','call me']},
    {n:2,say:'io.emit sends it to everyone. Ravi gets it …',m:['Server','Ravi','call me']},
    {n:2,say:'… and so does Zoya, who has nothing to do with it.',m:['Server','Zoya','call me','bad']},
    {n:2,say:'With io.to("chat-5").emit only the members of this room receive it.',m:['Server','Ravi','call me']}]}
});
predictQuestion('node','Security and rate limiting',{
  code:`const limiter = rateLimit({ windowMs: 60_000, max: 10 });
app.use("/login", limiter);
// 3 copies of the server behind a load balancer`,
  ask:'Each copy counts in its own memory. How many logins per minute can an attacker try?',
  answers:['10','30','3'],correct:1,
  why:['That is true for one copy. Here each of the three has its own counter.',
    'Ten on each copy. Count in a shared place such as Redis if the limit is meant for the whole service.',
    'The limit is 10 per copy, not 1.'],
  scene:{title:'Three counters',frames:[
    {n:1,say:'Every copy allows 10 tries.',v:{'Copy 1':0,'Copy 2':0,'Copy 3':0,Allowed:0}},
    {n:3,say:'The load balancer spreads the tries over all three.',v:{'Copy 1':5,'Copy 2':5,'Copy 3':5,Allowed:15}},
    {n:3,say:'Each copy stops at its own 10. That makes 30.',v:{'Copy 1':10,'Copy 2':10,'Copy 3':10,Allowed:30}},
    {n:1,say:'With a shared counter it is 10 in total.',v:{'Copy 1':null,'Copy 2':null,'Copy 3':null,'Shared counter':10,Allowed:10}}]}
});
predictQuestion('node','Profiling performance',{
  file:'one slow request',
  code:`total time      900 ms
CPU time         20 ms
database        850 ms`,
  ask:'You rewrite the calculation so it runs twice as fast. How much time does the request take then?',
  answers:['About 450 ms','About 890 ms','About 20 ms'],correct:1,
  why:['Only if the calculation were the whole 900 ms.',
    'You save 10 of 20 ms. The time is spent waiting for the database, so look there first.',
    'The request still has to wait for the database.'],
  scene:{title:'Where the time goes',frames:[
    {n:1,say:'900 ms in total.',v:{Calculation:'20 ms',Database:'850 ms',Other:'30 ms',Total:'900 ms'}},
    {n:2,say:'The calculation gets twice as fast. Nobody will notice.',v:{Calculation:'10 ms',Total:'890 ms'}},
    {n:3,say:'An index makes the query faster. Now it is worth it.',v:{Database:'15 ms',Total:'55 ms'}}]}
});

predictQuestion('course-nodejs','Wait for a file before parsing it',{
  code:`async function titles(path) {
  const text = await readFile(path, "utf8");
  const records = JSON.parse(text);
  return records.map(r => r.title);
}`,
  scene:{title:'Each line needs the one before',nodes:['Your code','Disk'],frames:[
    {n:2,say:'The file is requested. This function stops here, the rest of the program goes on.',m:['Your code','Disk','read courses.json']},
    {n:2,say:'The text is there, and the function continues.',m:['Disk','Your code','text'],v:{text:'[{"title":"CSS"}]'}},
    {n:3,say:'Text becomes a list of objects. With broken JSON this line would throw.',v:{records:['{ title: CSS }']}},
    {n:4,say:'Only the titles are returned.',v:{result:['CSS']}},
    {n:3,say:'Without await, text would be a promise, and JSON.parse could not read it.',v:{text:'a promise',records:null,result:null}}]}
});
predictQuestion('course-nodejs','Process records one line at a time',{
  code:`const lines = ['{"days":3}', '', '{"days":5}'];
let total = 0;
for (const line of lines) {
  try {
    total += JSON.parse(line).days;
  } catch {
    console.log("bad line");
  }
}
console.log(total);`,runs:'js',
  ask:'The middle line is empty. What prints?',
  answers:['8','bad line, 8','bad line, 3'],correct:1,prints:['bad line','8'],
  why:['Parsing an empty text is an error. Skip it with if (!line) continue.',
    'The empty line throws and is caught inside the loop, so the loop goes on with the next line.',
    'The try is inside the loop, so one bad line does not stop the others.']
});
predictQuestion('course-nodejs','Return distinct HTTP results',{
  code:`createServer((req, res) => {
  if (req.url === "/courses") {
    res.end("[]");
  }
  res.statusCode = 404;
  res.end("Not found");
}).listen(3000);`,
  ask:'What happens to a request for /something?',
  answers:['404 with "Not found"','200 with an empty list','It never gets an answer'],correct:0,
  why:['This one works. /courses is the case to worry about: without return the code goes on after the first end.',
    'Only /courses gets the list.',
    'The last two lines run for every address.'],
  scene:{title:'Two addresses',nodes:['Browser','Server'],frames:[
    {n:5,say:'/something is not known. The if is skipped and the answer is 404.',m:['Browser','Server','GET /something']},
    {n:6,say:'That is correct.',m:['Server','Browser','404 Not found']},
    {n:3,say:'/courses gets its list.',m:['Server','Browser','200 []']},
    {n:5,say:'But the function runs on and tries to answer a second time.',m:['Server','Server','404 after the end','bad']},
    {n:3,say:'return res.end("[]") makes the two cases separate.',m:['Server','Server','return']}]}
});
