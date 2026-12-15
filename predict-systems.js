// Marked questions and scenes for Foundations, Engineering Practices and System Design.
// Same shape as predict-questions.js. Lessons with their own simulator only need a question.
predictQuestion('foundations','How the web works',{
  file:'in the browser',
  code:`https://orbit.example/leads

This site can't be reached
DNS_PROBE_FINISHED_NXDOMAIN`,
  ask:'You own this server. Will you find this visit in its log?',
  answers:['Yes, as an error 404','Yes, as an error 500','No'],correct:2,
  why:['404 is an answer from a server. This browser never reached one.',
    '500 would mean that your program ran and failed.',
    'The name could not be turned into an address, so no request was sent. Check the spelling and the DNS entry.'],
  scene:{title:'How far does it get?',nodes:['Browser','DNS','Server'],frames:[
    {n:1,say:'First the browser needs the address that belongs to the name.',m:['Browser','DNS','orbit.example?']},
    {n:4,say:'The name is not known. The trip ends here, and the server never hears of it.',m:['DNS','Browser','no such name','bad']},
    {n:1,say:'With the right name DNS returns a number.',m:['DNS','Browser','203.0.113.7']},
    {n:1,say:'The browser connects to it and both agree on a secret key.',m:['Browser','Server','connect, TLS']},
    {n:1,say:'Only now does the request go out.',m:['Browser','Server','GET /leads']},
    {n:1,say:'This one is in the log.',m:['Server','Browser','200 and the page']}]}
});
predictQuestion('foundations','The terminal',{
  file:'terminal',
  code:`$ pwd
/home/asha
$ mkdir shop
$ npm init -y`,
  ask:'Where is package.json created?',
  answers:['In /home/asha/shop','In both folders','In /home/asha'],correct:2,
  why:['mkdir creates a folder, but it does not take you there. cd shop does.',
    'npm init writes exactly one file.',
    'A command works in the folder you are in, and you never left it.']
});
predictQuestion('foundations','Git: saving versions of your code',{
  file:'terminal',
  code:`$ git add app.js        # app.js says "one"
$ echo "two" > app.js
$ git commit -m "Change app"`,
  ask:'What does app.js contain in the commit?',
  answers:['Nothing, the commit fails','two','one'],correct:2,
  why:['There is something to commit: the copy from git add.',
    'The later change is only in your folder. It was not added.',
    'git add took a copy at that moment. Run git add again to include the later change.']
});
predictQuestion('foundations','Branches and pull requests',{
  file:'terminal',
  code:`$ git switch -c search
$ git commit -m "Add search"
$ git switch main`,
  ask:'You are back on main. Where is the search code?',
  answers:['Still in your files','Only on the branch search','Lost'],correct:1,
  why:['Switching changes the files in your folder to what main has.',
    'The commit belongs to the branch. Merge it, or switch back, and you see it again.',
    'Commits are not lost when you switch.']
});
predictQuestion('foundations','Reading error messages',{
  file:'the error',
  code:`TypeError: Cannot read properties of undefined (reading 'name')
    at formatLead (src/leads.js:14:23)
    at Array.map (<anonymous>)
    at showList (src/list.js:8:30)`,
  ask:'Which line should you open first?',
  answers:['src/list.js line 8','src/leads.js line 14','The code of Array.map'],correct:1,
  why:['That is where the list is started. It called the function that failed.',
    'The first line of your own code in the list is where it happened. Something there is undefined, and its name was read.',
    'That belongs to JavaScript. The mistake is almost never there.'],
  scene:{title:'Read it from the top',frames:[
    {n:1,say:'What went wrong: something was undefined, and the code wanted its name.',v:{What:'undefined has no name'}},
    {n:2,say:'Where: the first line that is your own file. Open it at line 14, position 23.',v:{Where:'src/leads.js:14'}},
    {n:3,say:'This is not your code. Skip it.'},
    {n:4,say:'How you got there: showList called it. Look here for the list that has a hole in it.',v:{'Called from':'src/list.js:8'}}]}
});
predictQuestion('foundations','HTTP methods and status codes',{
  file:'browser and server',
  code:`POST /leads
{ "name": "" }

422 Unprocessable Content
{ "error": "name is empty" }`,
  ask:'Who has to change something so that this works?',
  answers:['The server','The sender','Nobody, it will work on the next try'],correct:1,
  why:['That is what codes from 500 up mean. The server did its job here.',
    'Codes from 400 to 499 mean: the request was not right. Sending the same again gives the same answer.',
    'Trying again helps with 503, for example. Here the name would still be empty.'],
  scene:{title:'What the first digit says',nodes:['Browser','Server'],frames:[
    {n:1,say:'The request arrives and is understood.',m:['Browser','Server','POST name: ""']},
    {n:4,say:'4xx: there is something wrong with the request.',m:['Server','Browser','422 name is empty','bad']},
    {n:1,say:'The sender corrects it.',m:['Browser','Server','POST name: "Asha"']},
    {n:4,say:'2xx: it worked. 201 means that something new was created.',m:['Server','Browser','201 Created']},
    {n:4,say:'5xx would mean: the request was fine, the server failed.',m:['Server','Browser','500 …','bad']}]}
});
predictQuestion('foundations','Environment variables and secrets',{
  file:'.env in a Vite project',
  code:`VITE_MAP_KEY=pk_123
PAYMENT_KEY=sk_999`,
  ask:'The browser code uses import.meta.env.VITE_MAP_KEY. Who can read that key?',
  answers:['Every visitor','Only you','Only people with access to the server'],correct:0,
  why:['Everything in browser code is public. VITE_ marks values that you agree to show. Never put it before a payment key.',
    'The file is private, but the value is copied into the JavaScript that everybody downloads.',
    'That is true for PAYMENT_KEY, as long as only server code uses it.'],
  scene:{title:'Where the keys end up',nodes:['.env','Build','Visitor'],frames:[
    {n:1,say:'The build looks for names that start with VITE_.',m:['.env','Build','VITE_MAP_KEY']},
    {n:1,say:'It writes the value into the JavaScript file.',m:['Build','Build','"pk_123" in app.js']},
    {n:1,say:'Every visitor downloads it. Anyone can search the file for it.',m:['Build','Visitor','app.js']},
    {n:2,say:'PAYMENT_KEY has no prefix, so it stays out. Only your server may use it.',m:['.env','.env','PAYMENT_KEY stays']}]}
});
predictQuestion('foundations','Debugging with breakpoints',{
  code:`let total = 0;
for (const item of [{ price: 5 }, { price: "7" }]) {
  total = total + item.price;
}
console.log(total);`,
  ask:'One price is text. What is printed?',
  answers:['57','12','NaN'],correct:0,prints:['57'],hand:true,
  why:['Number plus text joins them. With a breakpoint on line 3 you see "7" with quotation marks, and that is the clue.',
    'That needs Number(item.price).',
    'NaN comes from calculations such as 5 * "x". Plus with text simply joins.']
});
predictQuestion('foundations','Big-O: how code slows down as data grows',{
  code:`for (const lead of leads) {
  if (customers.includes(lead.phone)) {
    count++;
  }
}`,
  ask:'With 1,000 leads and 1,000 customers this is slow. Both lists get 10 times longer. How much more work is it?',
  answers:['10 times','20 times','100 times'],correct:2,
  why:['includes looks through the list as well, so there are two loops inside each other.',
    'The two do not add up. Each lead goes through all the customers.',
    '10 times more leads, and each one checks 10 times more customers. A Set makes it 10 times.'],
  scene:{title:'Count the comparisons',frames:[
    {n:2,say:'In the worst case each lead is compared with every customer.',v:{Leads:'1,000',Customers:'1,000',Comparisons:'1,000,000'}},
    {n:1,say:'Both lists are 10 times longer. The work is 100 times more.',v:{Leads:'10,000',Customers:'10,000',Comparisons:'100,000,000'}},
    {n:2,say:'With a Set each lead needs only one look.',v:{Comparisons:'10,000, after building the Set once'}}]}
});
predictQuestion('foundations','Core data structures',{
  code:`const list = [];
list.push("type A");
list.push("type B");
list.push("type C");
console.log(list.pop());
console.log(list.shift());`,runs:'js',
  ask:'One of the two is right for Undo. What do the two lines print?',
  answers:['type C, type A','type A, type C','type C, type B'],correct:0,prints:['type C','type A'],
  why:['pop takes the newest, as Undo needs. shift takes the oldest, as a waiting line needs.',
    'The other way round. pop works at the end, where push adds.',
    'The second line does not take from the end, but from the front.']
});
predictQuestion('foundations','Trees and graphs',{
  code:`const friends = { Asha: ["Ravi"], Ravi: ["Asha", "Mia"], Mia: [] };
const queue = ["Asha"], seen = new Set(["Asha"]);
while (queue.length) {
  const name = queue.shift();
  for (const next of friends[name]) {
    if (!seen.has(next)) { seen.add(next); queue.push(next); }
  }
}
console.log([...seen].join(" "));`,runs:'js',
  ask:'Asha and Ravi are each other’s friends. What would happen without seen?',
  answers:['Mia would be missing','It would never stop','Nothing would change'],correct:1,prints:['Asha Ravi Mia'],shows:'It would never stop',
  why:['Mia would be found, again and again.',
    'Asha leads to Ravi, Ravi leads back to Asha, and so on forever. seen breaks the circle.',
    'In a tree that would be true. Here there is a circle.']
});
predictQuestion('foundations','Recursion and binary search',{
  code:`const ids = [3, 8, 12, 20, 31];
let low = 0, high = ids.length - 1, steps = 0;
while (low <= high) {
  const mid = Math.floor((low + high) / 2);
  steps++;
  if (ids[mid] === 31) break;
  if (ids[mid] < 31) low = mid + 1;
  else high = mid - 1;
}
console.log(steps);`,runs:'js',
  ask:'The search looks for 31, the last number. How many numbers does it look at?',
  answers:['5','3','1'],correct:1,prints:['3'],
  why:['That is how many you need if you go from left to right.',
    '12, then 20, then 31. After each look, half of the rest can be ignored, because the list is sorted.',
    'It starts in the middle, and that is 12.']
});
predictQuestion('foundations','Networking: TCP, UDP, TLS and WebSockets',{
  file:'a video call',
  code:`picture 101  arrives
picture 102  lost
picture 103  arrives`,
  ask:'The call uses UDP. What happens to picture 102?',
  answers:['It is sent again, and 103 waits','It is skipped','The call ends'],correct:1,
  why:['That is TCP. Good for a file, bad for a call: everything would stop for an old picture.',
    'UDP does not ask for lost parts again. In a live call the next picture matters more than a late one.',
    'Losing a few pictures is normal in a call.']
});
predictQuestion('foundations','Linux servers and SSH',{
  file:'two files on your laptop',
  code:`~/.ssh/id_ed25519
~/.ssh/id_ed25519.pub`,
  ask:'You want access to a server. Which file do you give to its administrator?',
  answers:['id_ed25519','id_ed25519.pub','Both'],correct:1,
  why:['That is the private key. Whoever has it can log in as you.',
    'The public key is the lock. You may show it to anyone. Only your private key opens it.',
    'Giving away the private key means giving away your access.'],
  scene:{title:'How the server recognises you',nodes:['Laptop','Server'],frames:[
    {n:2,say:'The public key is stored on the server.',m:['Laptop','Server','id_ed25519.pub'],v:{'On the server':['public key'],'On the laptop':['private key']}},
    {n:1,say:'You want to log in. The server sends something to sign.',m:['Server','Laptop','sign this: 8391']},
    {n:1,say:'Your laptop signs it with the private key. The key itself never leaves.',m:['Laptop','Server','signature']},
    {n:2,say:'The server checks the signature with the public key. It fits, and you are in.',m:['Server','Laptop','welcome']}]}
});
predictQuestion('foundations','Processes, threads and memory',{
  file:'two threads, one variable',
  code:`count = 5

thread A: read count, add 1, write count
thread B: read count, add 1, write count`,
  ask:'Both threads run at the same time. What can count be at the end?',
  answers:['6 or 7','Always 7','Always 6'],correct:0,
  why:['Both can read 5 before either one writes. Then both write 6, and one step is lost.',
    'Only if one is completely finished before the other starts.',
    'If they happen to run one after the other, it is 7. That is why such errors appear only sometimes.'],
  scene:{title:'An unlucky order',frames:[
    {n:1,say:'Both threads use the same memory.',v:{count:5}},
    {n:3,say:'A reads 5.',v:{'A has':5}},
    {n:4,say:'B reads before A has written. It also gets 5.',v:{'B has':5}},
    {n:3,say:'A writes 6.',v:{count:6,'A has':'done'}},
    {n:4,say:'B writes 6 as well. One of the two steps is lost.',v:{'B has':'done'}},
    {n:1,say:'A lock lets only one thread in at a time. Two processes have separate memory and do not have this problem.',v:{count:'7 with a lock'}}]}
});

predictQuestion('engineering','Clean code',{
  code:`function getLead(id) {
  const lead = db.find(id);
  lead.views++;
  db.save(lead);
  return lead;
}`,
  ask:'A colleague calls getLead twice in a report. What goes wrong?',
  answers:['The view count rises by 2','Nothing, it only reads','The second call is slower'],correct:0,
  why:['get promises that nothing changes. Call it openLeadAndCountView, or split it in two.',
    'The name says so, but the function also writes.',
    'That may be, but the changed data is the real problem.'],
  scene:{title:'What the name does not say',frames:[
    {n:1,say:'The colleague reads only the name: getLead.',v:{'What they expect':'read a lead',Views:10}},
    {n:3,say:'The function also counts a view.',v:{Views:11}},
    {n:3,say:'The report calls it again, and the number is wrong.',v:{Views:12}},
    {n:1,say:'Split it: getLead only reads, countView only counts. Now nobody is surprised.',v:{'What they expect':'read a lead',Views:'10, unchanged by the report'}}]}
});
predictQuestion('engineering',"Reading other people's code",{
  code:`app.post("/leads", createLead);

function createLead(req, res) {
  const lead = clean(req.body);
  save(lead);
  notify(lead);
  res.status(201).json(lead);
}`,
  ask:'Phone numbers are stored with spaces. 200 files. Where do you look first?',
  answers:['In clean, following one request from the route','In every file, from the top','In notify'],correct:0,
  why:['Start at the place where the data comes in and follow one real example. clean changes the data before it is saved.',
    'You would need days, and most of it has nothing to do with phone numbers.',
    'notify runs after the lead has been saved.'],
  scene:{title:'Follow one phone number',nodes:['Route','clean','save'],frames:[
    {n:1,say:'Start where the data comes in.',m:['Route','Route','"555 01 00"'],v:{phone:'"555 01 00"'}},
    {n:4,say:'clean should tidy it up. Look at what comes out.',m:['Route','clean','"555 01 00"']},
    {n:4,say:'It comes back unchanged. Here is the mistake.',m:['clean','Route','"555 01 00"','bad']},
    {n:5,say:'save only stores what it gets. You do not have to read it.',m:['Route','save','"555 01 00"']}]}
});
predictQuestion('engineering','Code review basics',{
  file:'two comments on the same line',
  code:`A: "This is bad."

B: "If leads is empty, this divides by 0 and shows NaN.
    Could we return 0 in that case?"`,
  ask:'The author reads only comment A. What will they probably do?',
  answers:['Fix the empty list','Nothing, because the code is fine','Ask what is meant, or guess'],correct:2,
  why:['They cannot know about the empty list. It is only in comment B.',
    'There is a real mistake. Comment A just does not say which.',
    'A costs another round. B names the case, what happens, and a way out.'],
  scene:{title:'How many rounds?',nodes:['Reviewer','Author'],frames:[
    {n:1,say:'Comment A.',m:['Reviewer','Author','This is bad.']},
    {n:1,say:'The author does not know what is meant.',m:['Author','Reviewer','What exactly?','bad']},
    {n:3,say:'Now the useful comment comes, one day later.',m:['Reviewer','Author','Empty list gives NaN']},
    {n:4,say:'With comment B the first answer is already the fix.',m:['Author','Reviewer','Fixed, with a test']}]}
});
predictQuestion('engineering','Commits and pull requests',{
  file:'git log',
  code:`a1f  Add export, rename files, fix login, new colours`,
  ask:'The export has a mistake and you undo this commit. What happens to the login fix?',
  answers:['It stays','Git asks you','It is undone as well'],correct:2,
  why:['Git knows only whole commits.',
    'Git cannot know that these are four different things.',
    'All four changes are in one commit, so they go together. One commit per change would keep the fix.'],
  scene:{title:'Undo the export',frames:[
    {n:1,say:'One commit holds four changes.',v:{Commits:['export + rename + login + colours'],'On the site':['export','rename','login fix','colours']}},
    {n:1,say:'git revert takes all of it back. The login is broken again.',v:{Commits:['export + rename + login + colours','undo'],'On the site':[]}},
    {n:1,say:'With four commits you undo exactly one.',v:{Commits:['export','rename','login','colours','undo export'],'On the site':['rename','login fix','colours']}}]}
});
predictQuestion('engineering','The testing pyramid',{
  file:'test results',
  code:`price()          200 tests     2 seconds   all pass
save()            30 tests    40 seconds   all pass
buy a course       0 tests`,
  ask:'All tests pass, but nobody can buy a course. How is that possible?',
  answers:['The tests are wrong','The parts work, but nobody tested them together','Too few tests for price()'],correct:1,
  why:['They can all be right about what they check.',
    'A button that calls nothing is found by no unit test. You need a few tests for the complete path.',
    '200 are plenty for a calculation. More of the same would not help.']
});
predictQuestion('engineering','Web security: the OWASP Top 10',{
  code:`app.get("/invoices/:id", mustBeLoggedIn, async (req, res) => {
  res.json(await db.invoices.find(req.params.id));
});`,
  ask:'Asha is logged in and owns invoice 7. She opens /invoices/8. What does she see?',
  answers:['Someone else’s invoice','An error, because it is not hers','Her own invoice'],correct:0,
  why:['The code asks "are you logged in?", but not "is this yours?". Add the owner to the query.',
    'Nothing here checks whose invoice it is.',
    'The number in the address decides, and that is 8.']
});
predictQuestion('engineering','Docker',{
  file:'Dockerfile',
  code:`FROM node:22
COPY . .
RUN npm ci
CMD ["node", "app.js"]`,
  ask:'You change one line in app.js and build again. Is npm ci run again?',
  answers:['Yes','No, the packages have not changed','Only if you delete the image'],correct:0,
  why:['When a step changes, all steps after it run again. Copy package*.json first, install, and then copy the rest.',
    'Docker does not look at that. It sees that the files copied in line 2 are different.',
    'A changed file is enough.']
});
predictQuestion('engineering','CI/CD with GitHub Actions',{
  file:'.github/workflows/ship.yml',
  code:`jobs:
  test:
    steps: [npm test]
  deploy:
    steps: [./deploy.sh]`,
  ask:'The tests fail. Is the new version put online?',
  answers:['Yes','No, deploy comes after test','It waits for you to decide'],correct:0,
  why:['Nothing connects the two. needs: test makes deploy wait, and it is skipped when the tests fail.',
    'The order in the file means nothing. Jobs start at the same time.',
    'Nobody is asked unless you set that up.']
});
predictQuestion('engineering','Logging and error tracking',{
  code:`log("payment failed");

log("payment failed", { requestId: "8f2", orderId: 41, reason: "card expired" });`,
  ask:'300 people pay at the same time and one payment fails. What does the first line tell you about it?',
  answers:['That something failed, but not what','Which order it was','The name of the customer'],correct:0,
  why:['The second line lets you find everything about request 8f2. Leave out card numbers and passwords.',
    'There is no order number in it.',
    'No. And names do not belong in a log without a good reason.'],
  scene:{title:'Search the log',frames:[
    {n:1,say:'Three lines from three requests, all mixed up.',v:{Log:['payment failed','saved','payment started']}},
    {n:1,say:'Which payment was it? You cannot tell.',v:{'What you know':'one of 300'}},
    {n:3,say:'With details each line belongs to a request.',v:{Log:['8f2 payment failed, card expired','77a saved','8f2 payment started, order 41']}},
    {n:3,say:'Search for 8f2, and you have the whole story.',v:{Log:['8f2 payment started, order 41','8f2 payment failed, card expired'],'What you know':'order 41, card expired'}}]}
});
predictQuestion('engineering','Accessibility testing',{
  code:`<button aria-label="button">🗑</button>

axe: 0 problems found`,
  ask:'The automatic check is happy. What does a screen reader user hear?',
  answers:['"button, button"','Delete','Nothing'],correct:0,
  why:['The button has a name, so the check passes. Whether the name makes sense, only a person can judge.',
    'Nobody told the browser that the picture means delete.',
    'There is a name, only a useless one.'],
  scene:{title:'What a tool can see',frames:[
    {n:1,say:'The tool asks: is there a name? Yes.',v:{'Tool says':'fine','You hear':'button, button'}},
    {n:1,say:'It does not ask whether you understand it.',v:{'A person says':'What does it do?'}},
    {n:1,say:'aria-label="Delete lead Asha" helps. Test by hand: use only the keyboard, and listen once.',v:{'You hear':'Delete lead Asha, button','A person says':'clear'}}]}
});
predictQuestion('engineering','Architecture styles',{
  file:'before and after',
  code:`one program:    createOrder() calls sendEmail()
two services:   orders  --network-->  email`,
  ask:'The email service is down for an hour. What is new compared with the single program?',
  answers:['Orders can arrive while emails cannot be sent','Nothing, it behaves the same','Both parts always fail together'],correct:0,
  why:['Now there is a half-working state, and you have to plan for it. That is the price of separate services.',
    'A function call does not disappear on the way. A network call can.',
    'That was true for the single program.'],
  scene:{title:'The email part fails',nodes:['Customer','Orders','Email'],frames:[
    {n:2,say:'A customer orders.',m:['Customer','Orders','order 41']},
    {n:2,say:'Orders calls the other service. It does not answer.',m:['Orders','Email','send email','lost']},
    {n:2,say:'What now? Refuse the order, or keep it without an email? One program never had to ask.',m:['Orders','Orders','decide','bad']},
    {n:2,say:'Often the order is kept and the email goes into a queue.',m:['Orders','Customer','order received']},
    {n:2,say:'It is sent when the service is back.',m:['Orders','Email','send email, later']}]}
});
predictQuestion('engineering','Domain-driven design basics',{
  file:'the word "lead" in two teams',
  code:`Sales:    { name, phone, lastCall }
Billing:  { name, taxNumber, address }`,
  ask:'You build one Lead class with all the fields for both teams. Billing makes taxNumber required. Who notices?',
  answers:['Only billing','Nobody','Sales, who can no longer save a new lead'],correct:2,
  why:['The class is shared, so the rule counts for both.',
    'Saving stops working, so it will be noticed quickly.',
    'A new lead has no tax number yet. Each team needs its own model, and only the id connects them.'],
  scene:{title:'One class for two teams',frames:[
    {n:1,say:'Sales saves a lead after the first call.',v:{Lead:['name','phone','lastCall'],'Sales can save':'yes'}},
    {n:2,say:'Billing adds its fields to the same class and makes one required.',v:{Lead:['name','phone','lastCall','taxNumber (required)','address'],'Sales can save':'no'}},
    {n:1,say:'Two models, each with its own rules. They share only the id.',v:{Lead:null,'Sales lead':['id','name','phone','lastCall'],'Billing customer':['id','name','taxNumber','address'],'Sales can save':'yes'}}]}
});
predictQuestion('engineering','Refactoring safely',{
  code:`// before
function price(seats) { return seats * 100; }

// after "tidying up"
function price(seats) { return (seats || 1) * 100; }`,
  ask:'Is this still a refactoring?',
  answers:['Yes, the code is just safer','No, because price(0) has changed','Yes, because the name is the same'],correct:1,
  why:['It may even be a good idea, but then it is a change and needs its own commit.',
    'price(0) was 0 and is now 100. Refactoring means: from the outside nothing changes. A test for 0 would have told you.',
    'The results have to be the same, not only the name.']
});
predictQuestion('engineering','Performance engineering and load testing',{
  file:'100 requests',
  code:`99 requests   100 ms each
 1 request  10 000 ms`,
  ask:'What is the average, and what does the slowest visitor experience?',
  answers:['About 200 ms, and 200 ms','About 200 ms, and 10 seconds','About 5 seconds, and 10 seconds'],correct:1,
  why:['The average is right. But nobody really waited 200 ms.',
    'The average hides the one who waited 10 seconds. Look at the slowest 1 percent as well, called p99.',
    'One slow request among 100 does not raise the average that much.'],
  scene:{title:'One number is not enough',frames:[
    {n:1,say:'99 visitors are happy.',v:{Average:'100 ms',Slowest:'100 ms'}},
    {n:2,say:'One visitor waits 10 seconds. The average still looks good.',v:{Average:'199 ms',Slowest:'10,000 ms'}},
    {n:2,say:'With 1,000 visitors a day, that happens to 10 people, every day.',v:{'Unhappy people per day':10}}]}
});
predictQuestion('engineering','Cloud basics',{
  file:'a small web app',
  code:`1 server, runs all the time
photos from users are saved on its disk`,
  ask:'There are many visitors, so you start a second server. What happens to the photos?',
  answers:['Both servers have all the photos','The cloud copies them automatically','Each server has only a part of them'],correct:2,
  why:['Each server has its own disk.',
    'Nobody copies them unless you set that up.',
    'A photo is on the server that received it. Put files into object storage, where all servers can reach them.'],
  scene:{title:'Where is the photo?',nodes:['Visitor','Server 1','Server 2','Storage'],frames:[
    {n:2,say:'A photo is uploaded and lands on server 1.',m:['Visitor','Server 1','cat.jpg']},
    {n:1,say:'The next request goes to server 2. It has never seen the photo.',m:['Visitor','Server 2','cat.jpg?']},
    {n:2,say:'Every second visitor sees a broken image.',m:['Server 2','Visitor','404','bad']},
    {n:2,say:'With object storage both servers use the same place.',m:['Server 1','Storage','cat.jpg']},
    {n:2,say:'Now it does not matter which server answers.',m:['Server 2','Storage','cat.jpg? ✓']}]}
});
predictQuestion('engineering','Infrastructure as code',{
  file:'terraform plan',
  code:`  # database.main must be replaced
-/+ name = "orbit" -> "orbit-prod"

Plan: 1 to add, 0 to change, 1 to destroy.`,
  ask:'You only wanted a new name. What happens if you apply this?',
  answers:['The database is deleted and an empty one is created','The database gets a new name','Nothing, names are only labels'],correct:0,
  why:['"1 to destroy" is the line to look for. The data would be gone. That is why you read the plan first.',
    'That is what you wanted. But this provider cannot change the name, as the first line says.',
    'For some resources the name is part of their identity.'],
  scene:{title:'Read the plan',frames:[
    {n:1,say:'"must be replaced" means: it cannot be changed in place.',v:{Database:['1,204 leads'],Plan:'not applied'}},
    {n:4,say:'1 to destroy. Stop here and ask why.',v:{Plan:'1 to add, 1 to destroy'}},
    {n:2,say:'If you applied it, the old one would be deleted …',v:{Database:[],Plan:'applied'}},
    {n:2,say:'… and the new one would start empty.',v:{Database:['0 leads']}}]}
});
predictQuestion('engineering','Incident handling and postmortems',{
  file:'the report',
  code:`Cause:   Ravi ran the wrong command.
Action:  Ravi should be more careful.`,
  ask:'Next month someone else is tired and runs the same command. What has this report changed?',
  answers:['The command is blocked','People are more careful now','Nothing'],correct:2,
  why:['That would be a good action, but it is not in the report.',
    'For a few days, perhaps. Being careful is not a plan.',
    'The same slip is still possible. Ask why one command could do so much harm, and change that.'],
  scene:{title:'Ask one more question',frames:[
    {n:1,say:'The data was deleted. Why?',v:{Why:['Ravi ran the wrong command']}},
    {n:1,say:'Why was that so easy?',v:{Why:['Ravi ran the wrong command','test and live look the same in the terminal']}},
    {n:1,say:'Why could it delete live data?',v:{Why:['Ravi ran the wrong command','test and live look the same in the terminal','everyone has full rights on live']}},
    {n:2,say:'Now there are actions that help the next person too. Each gets a name and a date.',v:{Actions:['red prompt for live: Mia, Friday','read-only rights by default: Ravi, 1 March']}}]}
});

predictQuestion('system-design','Client–server and the request path',{
  file:'one page load',
  code:`browser -> server      80 ms there and back
server  -> database     2 ms there and back`,
  ask:'A page needs 5 values. You can fetch them with 5 requests from the browser, one after another, or with 1 request and 5 queries on the server. How long do the two take?',
  answers:['About 400 ms and about 90 ms','About the same','About 80 ms and about 10 ms'],correct:0,
  why:['5 × 80 ms against 80 + 5 × 2 ms. Make the long trip once.',
    'The long way is travelled 5 times in one case and once in the other.',
    'Every browser request needs the full 80 ms, and here they are made one after another.'],
  scene:{title:'Five trips or one',nodes:['Browser','Server','Database'],frames:[
    {n:1,say:'The first value from the browser.',m:['Browser','Server','value 1'],v:{Time:'82 ms'}},
    {n:1,say:'Four more trips follow.',m:['Browser','Server','values 2 to 5, one by one','bad'],v:{Time:'410 ms'}},
    {n:1,say:'Now one request for the whole page.',m:['Browser','Server','the page'],v:{Time:'40 ms'}},
    {n:2,say:'The server makes the five short trips.',m:['Server','Database','5 queries'],v:{Time:'50 ms'}},
    {n:1,say:'And sends everything at once.',m:['Server','Browser','all 5 values'],v:{Time:'90 ms'}}]}
});
predictQuestion('system-design','Latency and throughput',{
  file:'a copy shop',
  code:`1 printer: a job takes 10 seconds
you buy a second printer`,
  ask:'What gets better for a customer with one job and an empty shop?',
  answers:['The job takes 5 seconds','Nothing','The job takes 20 seconds'],correct:1,
  why:['One job runs on one printer. The second one stands still.',
    'Each job still takes 10 seconds (latency). Only the number of jobs per minute doubles (throughput).',
    'The second printer does not make anything slower.'],
  scene:{title:'More printers',frames:[
    {n:1,say:'One printer, one job.',v:{'One job takes':'10 s','Jobs per minute':6}},
    {n:2,say:'Two printers. One job still takes 10 seconds.',v:{'Jobs per minute':12}},
    {n:2,say:'It only helps when people are waiting. More servers work the same way.',v:{'With a queue of 12':'done in 60 s, not 120 s'}}]}
});
predictQuestion('system-design','Vertical and horizontal scaling',{
  file:'two ways to grow',
  code:`A: one server, twice as big
B: two servers of the old size`,
  ask:'One machine breaks. Where do visitors still get an answer?',
  answers:['A','B','Both'],correct:1,
  why:['There is only one machine, however big it is.',
    'The other server carries on, more slowly. In return you have to keep shared data outside the servers.',
    'A has nothing left.'],
  scene:{title:'Pull a plug',frames:[
    {n:1,say:'A: one big server. Simple, nothing has to be shared.',v:{A:['big server'],B:['server 1','server 2'],'Requests per second':'200 in both'}},
    {n:1,say:'It breaks. A is offline.',v:{A:[],'Requests per second':'A: 0, B: 200'}},
    {n:2,say:'B loses one of two and keeps half its power.',v:{B:['server 2'],'Requests per second':'A: 0, B: 100'}}]}
});
predictQuestion('system-design','Stateless servers',{
  code:`const sessions = {};
app.post("/login", (req, res) => { sessions[req.id] = req.user; });
// 2 copies behind a load balancer that takes turns`,
  ask:'You log in and then open your profile. What happens?',
  answers:['You see your profile','You are asked to log in again','You see someone else’s profile'],correct:1,
  why:['Only if both requests reach the same copy.',
    'The login is in the memory of copy 1, and the next request goes to copy 2. Keep sessions in a shared place.',
    'Copy 2 does not mix people up. It does not know you at all.'],
  scene:{title:'Two copies, two memories',nodes:['You','Copy 1','Copy 2','Redis'],frames:[
    {n:2,say:'The login goes to copy 1 and is kept in its memory.',m:['You','Copy 1','log in']},
    {n:3,say:'The next request goes to copy 2.',m:['You','Copy 2','my profile']},
    {n:3,say:'It has never heard of you.',m:['Copy 2','You','please log in','bad']},
    {n:1,say:'Store the session in Redis instead.',m:['Copy 1','Redis','session']},
    {n:1,say:'Every copy can look there. You can add or remove copies at any time.',m:['Copy 2','Redis','session? ✓']}]}
});
predictQuestion('system-design','Load balancers and reverse proxies',{
  file:'load balancer',
  code:`server 1: answers
server 2: answers "500" to everything, very fast
rule: send to the server with the fewest open requests`,
  ask:'There is no health check. Where do most requests go?',
  answers:['Server 1','Server 2','Half and half'],correct:1,
  why:['It is busy with real work, so it always has more open requests.',
    'Failing is fast, so server 2 always looks free and attracts everything. A health check takes it out.',
    'The rule looks at open requests, and those are not equal.'],
  scene:{title:'The broken one looks fast',nodes:['Balancer','Server 1','Server 2'],frames:[
    {n:3,say:'Both are free. The first request goes to server 1, which works on it.',m:['Balancer','Server 1','request'],v:{'Open on 1':1,'Open on 2':0}},
    {n:2,say:'Server 2 is free, gets the next one and fails at once.',m:['Server 2','Balancer','500','bad']},
    {n:3,say:'It is free again already, so it gets the next one too. And the next.',m:['Balancer','Server 2','3 more requests','bad']},
    {n:3,say:'A health check asks every few seconds: are you well?',m:['Balancer','Server 2','GET /health']},
    {n:1,say:'The answer is 500, so server 2 gets no more requests.',m:['Balancer','Server 1','all requests'],v:{'Open on 1':4}}]}
});
predictQuestion('system-design','Caching',{
  file:'the cache keeps a value for 60 seconds',
  code:`12:00:00  price is read: 100, kept in the cache
12:00:10  the price in the database becomes 80
12:00:30  a visitor opens the page`,
  ask:'What price does the visitor see?',
  answers:['100','80','No price'],correct:0,
  why:['The copy is valid until 12:01:00. Delete it when the price changes, if that matters.',
    'The database has it, but nobody asks the database.',
    'There is a copy, and it is used.']
});
predictQuestion('system-design','CDNs',{
  file:'on the CDN for one year',
  code:`/app.js
/app.8f3a1c.js`,
  ask:'You publish a new version of the program. With which name do visitors get it at once?',
  answers:['app.8f3a1c.js, because the new file gets a new name','app.js','Both'],correct:0,
  why:['New content means a new name, and nobody has an old copy of that name. The page itself must not be cached for long.',
    'The CDN and the browser keep the old copy for up to a year.',
    'Under the same name the old file is still there.'],
  scene:{title:'Publish a new version',nodes:['Visitor','CDN','Your server'],frames:[
    {n:1,say:'The first visitor. The CDN fetches app.js and keeps it.',m:['CDN','Your server','app.js'],v:{'On the CDN':['app.js, old']}},
    {n:1,say:'You publish. The CDN does not know and gives out the old one.',m:['CDN','Visitor','app.js, old','bad']},
    {n:2,say:'With a name made from the content, the page asks for a different file.',m:['Visitor','CDN','app.b77e02.js']},
    {n:2,say:'The CDN does not have it and fetches it.',m:['CDN','Your server','app.b77e02.js'],v:{'On the CDN':['app.8f3a1c.js','app.b77e02.js']}}]}
});
predictQuestion('system-design','SQL or NoSQL',{
  file:'what the app does',
  code:`move a seat from course A to course B
never lose a seat, never sell one twice
about 50 bookings per minute`,
  ask:'Which fits this better?',
  answers:['A relational database','A document store, because it can grow further','It makes no difference'],correct:0,
  why:['Two changes have to happen together, and rules must hold. Transactions and constraints are made for that.',
    '50 per minute is very little. You would give up safety for a size you do not need.',
    'It does: one of them does the hard part for you.'],
  scene:{title:'Ask in this order',frames:[
    {n:1,say:'Which data has to change together? Two courses at once.',v:{Needs:['transactions']}},
    {n:2,say:'Which rules must always hold? Never below 0 seats.',v:{Needs:['transactions','rules in the database']}},
    {n:3,say:'How much is it? One ordinary server handles thousands per second.',v:{Needs:['transactions','rules in the database','little load'],Choice:'relational'}},
    {n:3,say:'A million sensor values per minute that nobody changes would give a different answer.',v:{Needs:['huge number of writes','no connections'],Choice:'wide-column or time series'}}]}
});
predictQuestion('system-design','Back-of-the-envelope estimates',{
  file:'an estimate',
  code:`1 000 000 photos per day
        2 MB per photo`,
  ask:'How much storage does that need per year, roughly?',
  answers:['7 TB','70 TB','700 TB'],correct:2,
  why:['That is about 3 to 4 days.',
    'That is a little more than a month.',
    '2 TB per day × 365 is 730 TB. For such a decision you only need the number of zeros.']
});
predictQuestion('system-design','Database replication',{
  file:'reads go to the replica, writes to the main database',
  code:`0 ms     you save your new name
5 ms     the page reloads and reads your name
200 ms   the replica receives the change`,
  ask:'What name do you see after the page reloads?',
  answers:['The new one','An error','The old one'],correct:2,
  why:['It is saved, but only in the main database.',
    'The replica answers normally. It just does not know the change yet.',
    'The replica is 200 ms behind. Read from the main database right after someone has changed something.']
});
predictQuestion('system-design','Sharding and partitioning',{
  file:'4 databases, divided by country',
  code:`shard 1: India        shard 2: Nepal
shard 3: Sri Lanka    shard 4: Bhutan`,
  ask:'Nine out of ten users are in India. How much does a fifth database for Japan help?',
  answers:['Hardly at all','It takes a fifth of the load','It doubles the speed'],correct:0,
  why:['Shard 1 still does 90 percent of the work. Divide by a key that spreads evenly, such as the user id.',
    'Only if the load were spread evenly.',
    'The full shard stays full.'],
  scene:{title:'Share the work',frames:[
    {n:1,say:'Divided by country. One shard does almost everything.',v:{'Shard 1':'90 %','Shard 2':'5 %','Shard 3':'4 %','Shard 4':'1 %'}},
    {n:1,say:'A fifth shard for a new country. Shard 1 does not notice.',v:{'Shard 5':'0 %'}},
    {n:1,say:'Divided by user id, each one gets about the same.',v:{'Shard 1':'25 %','Shard 2':'25 %','Shard 3':'25 %','Shard 4':'25 %','Shard 5':null}},
    {n:1,say:'The price: "all users in India" now has to ask all four.',v:{'Query by country':['shard 1','shard 2','shard 3','shard 4']}}]}
});
predictQuestion('system-design','CAP theorem and consistency',{
  file:'the connection between two data centres is cut',
  code:`Mumbai:     1 ticket left
Singapore:  1 ticket left

a buyer in each city`,
  ask:'You never want to sell the ticket twice. What must at least one side do?',
  answers:['Refuse to sell until the connection is back','Sell, and sort it out later','Ask the other side'],correct:0,
  why:['Without a connection you can be right or always answer, not both. Here being right matters more.',
    'That is the other choice: always answer, and accept that the ticket may be sold twice.',
    'That is exactly what does not work at the moment.']
});
predictQuestion('system-design','Message queues',{
  file:'a worker',
  code:`1. take the message "charge order 41"
2. charge the card
3. tell the queue: done`,
  ask:'The worker crashes between 2 and 3. What does the queue do?',
  answers:['It deletes the message','It waits for this worker forever','It gives the message to another worker'],correct:2,
  why:['It only does that after step 3.',
    'After some time it assumes that the worker is gone.',
    'From the queue’s view the work was not finished. So the card may be charged twice, unless you check the order number first.']
});
predictQuestion('system-design','Publish/subscribe',{
  file:'the event "order paid"',
  code:`email service      wants every order
statistics         wants every order
2 workers pack the parcels`,
  ask:'One paid order. How many of the four should receive the message?',
  answers:['1','3','4'],correct:1,
  why:['Then the email or the statistics would be missing.',
    'Email and statistics each get a copy. The two packers share one, or the parcel would be packed twice.',
    'Then both packers would pack the same order.'],
  scene:{title:'A copy for each task',nodes:['Order','Email','Statistics','Packer 1','Packer 2'],frames:[
    {n:1,say:'Email gets a copy.',m:['Order','Email','41 paid']},
    {n:2,say:'Statistics gets its own.',m:['Order','Statistics','41 paid']},
    {n:3,say:'The packers are one group. One of them gets it.',m:['Order','Packer 1','41 paid']},
    {n:3,say:'The next order goes to the other one.',m:['Order','Packer 2','42 paid']}]}
});
predictQuestion('system-design','Rate limiting',{
  file:'token bucket',
  code:`the bucket holds 10 tokens and is full
1 new token per second
each request takes 1 token`,
  ask:'Someone sends 15 requests at the same moment. How many are accepted?',
  answers:['1','10','15'],correct:1,
  why:['One per second is the long-term speed. The full bucket allows more at first.',
    'The bucket is empty after 10. The other 5 are refused, and one second later one more is possible.',
    'There are only 10 tokens.']
});
predictQuestion('system-design','API design: pagination, idempotency and versioning',{
  file:'newest first, 2 per page',
  code:`GET /leads?offset=0    ->  E, D
                           a new lead F arrives
GET /leads?offset=2    ->  ?`,
  ask:'The list was E, D, C, B, A. What does the second page show?',
  answers:['C, B','B, A','D, C'],correct:2,
  why:['That would be right without F.',
    'You would have to skip 4 of the new list for that.',
    'F pushed everything down by one, so D appears again. Ask for "after D" instead of "skip 2".'],
  scene:{title:'The list moves',frames:[
    {n:1,say:'Page 1: skip nothing, take 2.',v:{List:['E','D','C','B','A'],'Page shows':['E','D']}},
    {n:2,say:'A new lead arrives at the top.',v:{List:['F','E','D','C','B','A']}},
    {n:3,say:'Page 2: skip 2, take 2. That is D and C. You see D twice.',v:{'Page shows':['D','C']}},
    {n:3,say:'With "the next 2 after D" the place stays right, whatever happens above it.',v:{'Page shows':['C','B']}}]}
});
predictQuestion('system-design','Authentication at scale',{
  file:'a token',
  code:`{ "userId": 7, "role": "admin", "expires": "in 24 hours" }
every service checks only the signature`,
  ask:'At noon you take away the admin role from user 7. When can they no longer use it?',
  answers:['When the token expires','At once','At the next login, whenever that is'],correct:0,
  why:['The token still says admin. Use short times, such as 15 minutes, and check important actions again.',
    'The services read the role from the token. Nobody looks into the database.',
    'The token ends by itself, even without a new login.'],
  scene:{title:'An old promise',nodes:['User 7','Service','Login'],frames:[
    {n:1,say:'In the morning the user gets a token. It says admin.',m:['Login','User 7','token: admin, 24 h'],v:{'In the database':'admin'}},
    {n:2,say:'At noon you change the role.',m:['Login','Login','role: sales'],v:{'In the database':'sales'}},
    {n:2,say:'The service checks the signature. It is valid, so the old role counts.',m:['User 7','Service','token: admin','bad']},
    {n:1,say:'With 15 minutes the user soon needs a new token, and that one is right.',m:['Login','User 7','token: sales, 15 min']}]}
});
predictQuestion('system-design','Real-time communication',{
  file:'a page with live scores',
  code:`10 000 viewers
the score changes about once per minute
the page asks every second`,
  ask:'How many requests does the server get per minute, and how many of them bring news?',
  answers:['600,000, and about 10,000 are useful','10,000, and all are useful','600,000, and all are useful'],correct:0,
  why:['60 questions per viewer, and 59 of them hear "nothing new". With server-sent events the server speaks only when there is news.',
    'That is what you get when the server sends the news itself.',
    'The score changes only once per minute.'],
  scene:{title:'Ask, or be told',nodes:['Viewer','Server'],frames:[
    {n:3,say:'Anything new?',m:['Viewer','Server','score?']},
    {n:2,say:'No. One second later the same again.',m:['Server','Viewer','nothing new','bad']},
    {n:2,say:'This goes on 59 times.',m:['Viewer','Server','score? × 58','bad']},
    {n:1,say:'With server-sent events the viewer opens one connection.',m:['Viewer','Server','open a stream']},
    {n:2,say:'The server speaks when the score changes.',m:['Server','Viewer','2 : 1']}]}
});
predictQuestion('system-design','Object storage',{
  file:'a private file',
  code:`https://files.example/cv-asha.pdf
  ?expires=12:05&signature=9c1f…`,
  ask:'Asha sends this link to a friend at 12:03. The friend opens it at 12:04 and again at 12:10. What happens?',
  answers:['It works only the first time','It works both times','It never works, because the friend is not logged in'],correct:0,
  why:['The link itself is the key, for anyone who has it, until it expires. That is why it should be short-lived.',
    'After 12:05 the storage refuses it.',
    'The storage does not ask who you are. It only checks the signature and the time.'],
  scene:{title:'A key with a time limit',nodes:['Asha','Your server','Storage','Friend'],frames:[
    {n:1,say:'Asha asks. Your server checks that she may have the file.',m:['Asha','Your server','my CV, please']},
    {n:2,say:'It signs a link that is valid for a few minutes.',m:['Your server','Asha','link until 12:05']},
    {n:2,say:'12:04, the friend opens it. The signature is right.',m:['Friend','Storage','link ✓']},
    {n:2,say:'12:10. Too late.',m:['Storage','Friend','403 expired','bad']}]}
});
predictQuestion('system-design','Observability: logs, metrics and traces',{
  file:'one slow request through four services',
  code:`gateway      900 ms
  orders     880 ms
    stock     30 ms
    prices   820 ms`,
  ask:'The inner lines are part of the outer ones. Which service is slow?',
  answers:['gateway','orders','prices'],correct:2,
  why:['It waits for orders almost all the time. Its own work is 20 ms.',
    '880 minus 30 minus 820 leaves 30 ms for its own work.',
    '820 ms, and nothing inside it. Here is where to look.'],
  scene:{title:'Subtract what is inside',frames:[
    {n:1,say:'The gateway is open for 900 ms, but 880 of them belong to orders.',v:{'gateway itself':'20 ms'}},
    {n:2,say:'orders waits for the two below it.',v:{'orders itself':'30 ms'}},
    {n:3,say:'stock is quick.',v:{'stock itself':'30 ms'}},
    {n:4,say:'prices has nothing inside it. All of the 820 ms are its own.',v:{'prices itself':'820 ms'}}]}
});
predictQuestion('system-design','Consistent hashing',{
  file:'which server holds a key?',
  code:`server = hash(key) % 4
a fifth server is added:
server = hash(key) % 5`,
  ask:'How many of the keys now belong to a different server?',
  answers:['About 20 percent','About 80 percent','None'],correct:1,
  why:['That would be ideal: only the share of the new server. Consistent hashing gets close to it.',
    'The remainder changes for almost every number. A cache would suddenly be nearly empty.',
    'The new server would then have nothing to do.']
});
predictQuestion('system-design','Distributed transactions and sagas',{
  file:'three services',
  code:`1. flight booked     ✓
2. hotel booked      ✓
3. payment failed    ✗`,
  ask:'Each service has already saved its part. How do you get back to the start?',
  answers:['With ROLLBACK in the database','By cancelling the hotel and the flight','Not at all'],correct:1,
  why:['There are three databases, and two of them have already committed.',
    'Each step needs a step that undoes it. They run in reverse order. This is called a saga.',
    'You can undo it, but with new actions.']
});
predictQuestion('system-design','The outbox pattern',{
  code:`await db.saveOrder(order);
await queue.send("order paid", order.id);`,
  ask:'The program crashes between the two lines. What is left?',
  answers:['Neither of them','A message without an order','An order that nobody hears about'],correct:2,
  why:['The order has already been saved.',
    'That would happen with the two lines swapped. Neither order is safe.',
    'Write the message into the same database, in the same transaction. A second program sends it later.']
});
predictQuestion('system-design','Event sourcing and CQRS',{
  code:`const events = [
  { type: "added", seats: 5 },
  { type: "booked", seats: 2 },
  { type: "cancelled", seats: 1 }
];
let free = 0;
for (const e of events) {
  if (e.type === "booked") free -= e.seats;
  else free += e.seats;
}
console.log(free);`,runs:'js',
  ask:'Only the events are stored, not the number of free seats. How many seats are free?',
  answers:['5','4','3'],correct:1,prints:['4'],
  why:['That was the number after the first event.',
    '5 − 2 + 1. You get the number by going through the events, and you can also see how it came about.',
    'The cancelled seat is free again.']
});
predictQuestion('system-design','Consensus and leader election',{
  file:'5 servers, the network splits',
  code:`group X:  server 1, server 2
group Y:  server 3, server 4, server 5`,
  ask:'A leader needs the votes of a majority of all 5. Which group can elect one?',
  answers:['Both, one each','Neither','Only Y'],correct:2,
  why:['Then two leaders would accept different changes. The majority rule prevents exactly that.',
    'Y has 3 votes, and that is enough.',
    '3 of 5 is a majority, 2 of 5 is not. X stops accepting changes until the network is back.'],
  scene:{title:'Count the votes',frames:[
    {n:1,say:'Five servers, and server 1 is the leader.',v:{Together:['1 leader','2','3','4','5']}},
    {n:1,say:'The network splits. Neither side can see the other.',v:{Together:null,'Group X':['1 leader','2'],'Group Y':['3','4','5']}},
    {n:2,say:'Y holds a vote. 3 of 5 is a majority.',v:{'Group Y':['3 leader','4','5']}},
    {n:1,say:'X has only 2 votes. Server 1 has to step down and accepts no more changes.',v:{'Group X':['1','2']}},
    {n:1,say:'The network is back. X takes over what Y has decided.',v:{'Group X':null,'Group Y':null,Together:['1','2','3 leader','4','5']}}]}
});
predictQuestion('system-design','Cache invalidation strategies',{
  file:'the order matters',
  code:`1. delete the price from the cache
2. write the new price to the database`,
  ask:'Someone reads the price between 1 and 2. What is in the cache afterwards?',
  answers:['The new price','The old price','Nothing'],correct:1,
  why:['The new price does not exist yet at that moment.',
    'The reader finds the cache empty, loads the old price and stores it. Write first, then delete.',
    'The reader fills it again.']
});
predictQuestion('system-design','Resilience: timeouts, retries and circuit breakers',{
  file:'a chain of services, each tries 3 times',
  code:`A  ->  B  ->  C  ->  D (down)`,
  ask:'A, B and C each try 3 times. One request reaches A. How often is D called?',
  answers:['3 times','9 times','27 times'],correct:2,
  why:['That is C alone.',
    'That is B and C. A multiplies it once more.',
    '3 × 3 × 3. A service in trouble gets 27 times the load. Retry in one place only, and stop when it keeps failing.']
});
predictQuestion('system-design','Backpressure and load shedding',{
  file:'a queue',
  code:`100 jobs per second arrive
 80 jobs per second are done
the queue has no limit`,
  ask:'After one hour, how long does a new job wait?',
  answers:['Less than a second','About 15 minutes','Forever'],correct:1,
  why:['Only if the workers could keep up.',
    '20 jobs too many per second make 72,000 after an hour. At 80 per second that is 15 minutes, and it keeps growing.',
    'It does get its turn, but later and later.'],
  scene:{title:'A queue that only grows',frames:[
    {n:1,say:'After one second 20 jobs are left over.',v:{Waiting:'20','A new job waits':'0.25 s'}},
    {n:3,say:'After a minute it is 1,200.',v:{Waiting:'1,200','A new job waits':'15 s'}},
    {n:3,say:'After an hour 72,000. Most people have given up long ago, but the work is still done.',v:{Waiting:'72,000','A new job waits':'15 min'}},
    {n:3,say:'With a limit of 400 jobs, 20 people per second hear "try again later" at once, and the others are served in 5 seconds.',v:{Waiting:'400','A new job waits':'5 s','Turned away':'20 per second'}}]}
});
predictQuestion('system-design','Search systems',{
  file:'two entries',
  code:`1: "Running shoes"
2: "Shoe rack"

search: "shoe"`,
  ask:'The index stores whole words in lower case and does nothing else. What is found?',
  answers:['Only 2','Both','Nothing'],correct:0,
  why:['The index has "shoe" for entry 2 and "shoes" for entry 1. These are two different words to it.',
    'For that the index has to reduce "shoes" to "shoe". This is called stemming.',
    '"Shoe" was stored as "shoe", and that fits.'],
  scene:{title:'Build the index',frames:[
    {n:1,say:'Entry 1 is cut into words.',v:{running:['1'],shoes:['1']}},
    {n:2,say:'Then entry 2.',v:{shoe:['2'],rack:['2']}},
    {n:4,say:'The search does not read the entries. It looks up one word.',v:{Found:['2']}},
    {n:1,say:'With stemming, "shoes" and "shoe" become the same word.',v:{shoes:null,shoe:['1','2'],Found:['1','2']}}]}
});
predictQuestion('system-design','Multi-region and disaster recovery',{
  file:'a bad day',
  code:`02:00  backup
09:00  the data centre burns down
11:00  the backup runs in another region`,
  ask:'How much data is lost, and how long was the service away?',
  answers:['2 hours, and 7 hours','7 hours, and 2 hours','9 hours, and 2 hours'],correct:1,
  why:['The other way round.',
    'Lost: everything since the backup (RPO). Away: until it runs again (RTO). More frequent backups help only with the first.',
    'Data until 02:00 is safe. 7 hours are missing.'],
  scene:{title:'Two different times',frames:[
    {n:1,say:'The last backup.',v:{'Safe data':'up to 02:00'}},
    {n:2,say:'The fire. Everything since 02:00 is gone.',v:{'Data lost (RPO)':'7 hours'}},
    {n:3,say:'Two hours later visitors can use it again.',v:{'Away (RTO)':'2 hours'}},
    {n:1,say:'A backup every hour would lose at most one hour. The time away would stay the same.',v:{'Data lost (RPO)':'at most 1 hour'}}]}
});
predictQuestion('system-design','Security by design',{
  file:'the page hides the button',
  code:`{user.isAdmin && <button>Delete course</button>}

app.delete("/courses/:id", deleteCourse);`,
  ask:'A user who is not an admin sends DELETE /courses/5 by hand. What happens?',
  answers:['Nothing, because they have no button','They are asked for a password','The course is deleted'],correct:2,
  why:['The button is only a convenience. A request can be sent without it.',
    'Nothing in the code asks for one.',
    'The server does not check who is asking. Hiding something in the page is never protection.'],
  scene:{title:'Go around the page',nodes:['User','Page','Server'],frames:[
    {n:1,say:'The page hides the button.',m:['Page','User','no button']},
    {n:3,say:'The user does not need the page. They send the request themselves.',m:['User','Server','DELETE /courses/5','bad']},
    {n:3,say:'The server does what it is told.',m:['Server','User','200 deleted','bad']},
    {n:3,say:'With a check on the server the same request gets nowhere.',m:['Server','User','403 not allowed']}]}
});
predictQuestion('system-design','Design walkthrough: URL shortener',{
  file:'the answer of the shortener',
  code:`301  moved permanently
302  found, for now`,
  ask:'You want to count every click on a short link. Which one do you send?',
  answers:['301','Either','302'],correct:2,
  why:['Browsers remember a 301 and go straight to the target next time. You never hear of that click.',
    'The first click looks the same. The second one does not.',
    'With 302 the browser asks you every time, so you can count and also change the target.'],
  scene:{title:'The second click',nodes:['Browser','Shortener','Target'],frames:[
    {n:1,say:'The first click, with 301.',m:['Browser','Shortener','/a8K'],v:{Counted:1}},
    {n:1,say:'The browser is sent on and remembers it.',m:['Shortener','Browser','301 → target']},
    {n:1,say:'The second click goes straight there. You do not see it.',m:['Browser','Target','from memory','bad']},
    {n:2,say:'With 302 it comes to you first again.',m:['Browser','Shortener','/a8K'],v:{Counted:2}},
    {n:2,say:'A cache in front of the database keeps this fast.',m:['Shortener','Browser','302 → target']}]}
});
predictQuestion('system-design','Design walkthrough: a chat system',{
  file:'Ravi’s phone',
  code:`last message received: 17
offline for an hour
online again`,
  ask:'Messages are numbered. What should the phone ask for?',
  answers:['All messages','Everything after 17','The messages of the last hour'],correct:1,
  why:['That works, but a long chat would be loaded again every time.',
    'The number says exactly where the gap starts. Nothing is missing and nothing comes twice.',
    'The clocks of phone and server may differ, and then a message at the edge is lost.'],
  scene:{title:'Fill the gap',nodes:['Asha','Server','Ravi'],frames:[
    {n:1,say:'Message 17 arrives.',m:['Server','Ravi','17: hello'],v:{'On Ravi’s phone':['17']}},
    {n:2,say:'Ravi is offline. The server stores what Asha writes.',m:['Asha','Server','18, 19'],v:{'On the server':['17','18','19']}},
    {n:2,say:'It cannot be delivered.',m:['Server','Ravi','18, 19','lost']},
    {n:3,say:'Back online, the phone says what it has.',m:['Ravi','Server','after 17, please']},
    {n:3,say:'It gets exactly what is missing.',m:['Server','Ravi','18, 19'],v:{'On Ravi’s phone':['17','18','19']}}]}
});
