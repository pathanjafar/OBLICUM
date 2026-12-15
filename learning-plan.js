// Each checkpoint asks the learner to transfer the lesson to a new input.
// The first answer in each record is correct. Display order is independent.
const learningPaths = {
  web:{
    title:'Build for the web', outcome:'Follow an interaction from an HTML field to a React screen that remembers what you did.',
    lessons:[
      ['modern-web-development','Give a form field a name','Click the label before typing. Watch which field receives focus.','Two fields have the same placeholder. Which change gives each a reliable accessible name?','Give each field a visible label linked to its unique ID.','Change the placeholder color on the second field.','The label names a specific input through the matching ID. Color cannot establish that relationship.'],
      ['modern-web-development','Let a course grid wrap','Shrink the container by one pixel at the three-card boundary.','Three 120px cards need two 12px gaps. Will all three fit in 383px?','No. They need 384px.','Yes. The cards use only 360px.','360px of cards plus 24px of gaps needs 384px. At 383px the third card wraps.'],
      ['roadmap-javascript','Functions','Follow one argument from the call to the return value.','A function prints 6 and reaches its end. What does its caller receive?','undefined','6','Printing writes to the console. A caller receives a value from return, or undefined when the function ends without one.'],
      ['roadmap-javascript','The DOM and events','Add a name and find the instruction that changes the list on screen.','A button handler creates a new list item but never attaches it. How many new rows appear?','Zero','One','Creating an element gives you a node in memory. Appending it to the live document makes it visible.'],
      ['roadmap-react','Components and JSX','Follow a component name from a JSX tag into its function.','You defined a function named Banner. Which tag invokes it?','<Banner />','<banner />','JSX resolves the capitalized name to the function. The lowercase name represents an element tag.'],
      ['react','Give a component memory','Compare the pending count with the number painted on the button.','A seat counter starts at 4. Two separate clicks each apply n => n + 1. What is displayed?','6','5','The first click advances 4 to 5. The second uses the updated value and advances 5 to 6.'],
      ['roadmap-react','Lists and keys','Sort a list while one row has an unfinished edit.','A filter removes the first row. Which key keeps a draft with the customer it belongs to?','The customer ID','The visible row number','Filtering changes row positions. A stable customer ID still identifies the same customer.']
    ]},
  python:{
    title:'Python and algorithms',outcome:'Trace actual Python, choose a data structure, and explain how an algorithm behaves on a new input.',
    lessons:[
      ['roadmap-python','Syntax refresh','Change a score to the threshold. Run Python and step through the comparison.','With a passing rule of score >= 60, what happens for exactly 60?','It passes.','It retries.','The equality part of >= includes the threshold itself.'],
      ['roadmap-python','Function arguments','Pause on function entry and match each argument to its parameter.','For def cost(price, count=2), what does cost(count=3, price=4) multiply?','4 × 3','4 × 2','Keyword arguments bind by name. Supplying count replaces its default.'],
      ['roadmap-python','Lists, dicts, tuples and sets','Inspect a collection before and after adding a duplicate.','What is the length of set(["red", "blue", "red"])?','2','3','The second red is equal to an existing member, so the set has two distinct members.'],
      ['roadmap-python','Big O: count the work','Add one item. Watch how many new comparisons it creates.','Going from five items to six adds how many new unordered pairs?','5','6','The new item pairs with each of the five earlier items, once each.'],
      ['roadmap-python','Lists and prefix sums','Change a middle value and find the first running total that changes.','For [2, 4, 3], boundary totals are [0, 2, 6, 9]. What is the sum from index 1 through index 2?','7','5','Subtract the total before index 1 from the total after index 2. That gives 9 − 2.'],
      ['roadmap-python','Stacks: matching brackets','Pause before a closing bracket. Inspect the most recent unmatched opener.','While scanning ([)], what first proves the brackets are invalid?','The ) meets [ at the top of the stack.','The string contains two kinds of opener.','The newest opener must close first. A ) cannot close an unmatched [.'],
      ['roadmap-python','Queues with collections.deque','Add two arrivals and watch which end serves the next item.','Bea and Ali arrive in that order, then Jo joins. Who leaves a FIFO queue first?','Bea','Jo','Appending Jo at the back preserves Bea’s place at the front.'],
      ['roadmap-python','Binary search: first matching index','Use repeated values and watch the interval after the first equality.','In [1, 3, 3, 3, 8] a midpoint matches 3 at index 2. Why keep searching left?','Index 1 may be an earlier match.','A sorted array cannot have equal neighbors.','Finding any match and finding the first match are different stopping conditions.'],
      ['roadmap-python','Heaps and priority queues','Compare two waiting items that have equal priority.','Two urgent tickets have equal rank. Which second tuple field serves the earliest one first?','An increasing arrival number','The length of the ticket name','Among equal ranks, the smaller arrival number identifies the earlier ticket.'],
      ['roadmap-python','Choosing a data structure: the support desk','Switch between arrival order, urgency and undo. Name the operation each needs.','You close A, B, then C. Two undo actions should reopen which tickets?','C, then B','A, then B','Undo removes the most recent action first. Popping the stack twice gives C and B.']
    ]},
  fullstack:{
    title:'Connect a full-stack app',outcome:'Follow a lead from a browser form through an API and database, then verify the behavior in the project.',
    lessons:[
      ['roadmap-foundations','How the web works','Track the request until the first response from an HTTP server.','A request receives HTTP 404. Which part of the trip definitely happened?','An HTTP server sent a response.','The browser failed to resolve the hostname.','A 404 comes from an HTTP server. DNS failure alone cannot produce an HTTP response.'],
      ['roadmap-html','Forms','Compare what the visitor sees with what the form submits.','An enabled input shows Ada but has no name attribute. Is its value included in normal form submission?','No','Yes','Form submission uses the control’s name as the key. The visible value alone does not provide that key.'],
      ['roadmap-node','Express: routes','Follow the method and path into the handler that receives the input.','A server only defines GET /leads. Does POST /leads use that handler?','No. The method must match too.','Yes. The path is identical.','A route matches both method and path. Creating a lead needs a handler for the POST request.'],
      ['roadmap-node','Validating input','Trace a blank name up to the point where storage would change.','The submitted name is three spaces. If a name is required, when should it be rejected?','After trimming and before inserting a row.','After inserting the row and sending success.','Normalization reveals an empty name. Validation before storage avoids creating an invalid record.'],
      ['roadmap-databases','SELECT: reading data','Change a filter and inspect which rows remain in the result.','A status filter matches zero stored leads. What does SELECT return?','An empty result set','A new row with empty values','A filter keeps matching rows. It cannot create a placeholder when no row matches.'],
      ['roadmap-databases','Transactions and ACID','Follow two related writes through a failure between them.','One transaction debits A then fails before crediting B. What should a rollback leave?','Both balances as they were.','Only the debit saved.','The debit and credit are parts of the same atomic change. Rolling it back discards the partial debit.'],
      ['roadmap-node','Testing an API','Inspect the stored rows as well as the response to an invalid request.','A create request returns 400. Which extra check catches an accidental write?','Verify the stored row count is unchanged.','Check that the error response has a body.','A correct error message does not prove the database stayed unchanged. Check the side effect separately.']
    ]}
};

// Reuse the original checkpoints and their saved results when a topic belongs
// to both a starter path and a course. Each sequence keeps its own resume point.
const checkpointKeys=new Map();
const itemsByCourse=new Map();
function registerPlanItem(goal,item){
  const [slug,title]=item;
  if(!itemsByCourse.has(slug))itemsByCourse.set(slug,new Map());
  itemsByCourse.get(slug).set(title,item);
  checkpointKeys.set(item,planProgressKey(goal,item)+'.check');
}
for(const [goal,path] of Object.entries(learningPaths)){
  for(const item of path.lessons)registerPlanItem(goal,item);
}
function courseGoal(slug){return 'course-'+slug;}
for(const [slug,rows] of Object.entries(courseCheckpoints)){
  for(const row of rows)registerPlanItem(courseGoal(slug),[slug,...row]);
}
const coursePlans=new Map(courses.map(c=>[courseGoal(c.slug),{
  title:c.title,outcome:guides[c.slug][2],
  lessons:lessons[c.slug].map(unit=>itemsByCourse.get(c.slug).get(unit.title))
}]));

function planLessonUrl(goal, item, step=0) {
  const [slug,title]=item;
  const index=lessons[slug].findIndex(u=>u.title===title);
  const query=new URLSearchParams({goal,course:slug,lesson:index+1});
  if(step)query.set('step',step);
  return '?'+query;
}
function activePlan(goal){
  return Object.hasOwn(learningPaths,goal)?learningPaths[goal]:coursePlans.get(goal)||null;
}
function planProgressKey(goal,item){return 'orbit.plan.'+goal+'.'+item[0]+'.'+item[1];}
function savePlanValue(key,value){try{localStorage.setItem(key,value);}catch{}}
function planUrl(goal){return '?view=plan&goal='+encodeURIComponent(goal);}

function learningPlanMarkup(goal){
  const path=activePlan(goal);
  // Lesson completion is shared by course plans, shorter goals and Progress.
  const statuses=path.lessons.map(item=>{
    const [slug,title]=item;
    const index=lessons[slug].findIndex(unit=>unit.title===title);
    const done=readValidIndexSet(resolveStorage(),'orbit-school.completed.'+slug,lessons[slug].length);
    return done.has(index)?'passed':reviewDraft(checkpointKeys.get(item))==='retry'?'retry':'';
  });
  const passed=statuses.filter(s=>s==='passed').length;
  const last=path.lessons.findIndex(item=>planProgressKey(goal,item)===reviewDraft('orbit.plan.'+goal+'.last'));
  const unfinished=statuses.findIndex(s=>s!=='passed');
  const pick=last>=0&&statuses[last]!=='passed'?last:unfinished;
  const current=path.lessons[pick];
  const step=current?Number(reviewDraft(planProgressKey(goal,current)+'.step',0)):0;
  return `<section class="study-path"><h1>Your learning plan</h1>
    <nav class="study-goals" aria-label="Learning goals">${Object.entries(learningPaths).map(([id,p])=>`<a href="${planUrl(id)}" ${id===goal?'aria-current="page"':''}>${escapeHtml(p.title)}</a>`).join('')}</nav>
    <form method="get" class="course-plan-picker"><input type="hidden" name="view" value="plan"><label for="course-goal">Study a complete course</label>
      <select name="goal" id="course-goal" required><option value="" disabled ${coursePlans.has(goal)?'':'selected'}>Choose a course</option>
      ${courseStages.map((stage,i)=>`<optgroup label="${i+1}. ${escapeHtml(stage.title)}">${stageCourses(stage).map(slug=>courses.find(c=>c.slug===slug)).filter(Boolean).map(c=>`<option value="${courseGoal(c.slug)}" ${goal===courseGoal(c.slug)?'selected':''}>${escapeHtml(c.title)} · ${lessons[c.slug].length} lessons</option>`).join('')}</optgroup>`).join('')}</select>
      <button class="secondary" type="submit">Open course plan</button></form>
    <h2>${escapeHtml(path.title)}</h2><p class="lead">${escapeHtml(path.outcome)}</p>
    <p>Try the example and answer one final question to complete each lesson. You can skip ahead and come back later.</p>
    <div class="actions">${current?`<a class="primary" href="${planLessonUrl(goal,current,step)}">${last===pick?'Resume':'Start'} · ${escapeHtml(current[1])}</a>`:'<a class="primary" href="#project">Apply it to the project</a>'}<span>${passed} of ${path.lessons.length} lessons completed</span></div>
    <ol class="study-list">${path.lessons.map((item,i)=>`<li><a href="${planLessonUrl(goal,item)}"><strong>${escapeHtml(item[1])}</strong><small>${escapeHtml(item[2])}</small></a>${statuses[i]?`<span>${statuses[i]==='passed'?'Completed ✓':'Try again'}</span>`:''}</li>`).join('')}</ol></section>`;
}

function planRecallMarkup(item,position,traceUrl){
  const answers=position%2?[item[5],item[4]]:[item[4],item[5]];
  return `<section class="road-reading plan-recall"><fieldset class="choices"><legend>${escapeHtml(item[3])}</legend>${answers.map(a=>`<button type="button" class="choice" data-recall="${a===item[4]?'pass':'retry'}">${escapeHtml(a)}</button>`).join('')}</fieldset><p role="status"></p><a href="${escapeHtml(traceUrl)}" hidden>Revisit the example</a></section>`;
}
