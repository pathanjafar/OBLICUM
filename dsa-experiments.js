// Bounded inputs keep every state small enough to display and step through.
const dsaTraces = {};
function requireInput(condition,message){if(!condition)throw new Error(message);}
function integer(value,min=-99,max=99){return Number.isInteger(value)&&value>=min&&value<=max;}
function numbers(value,minLength=1,maxLength=8){
  requireInput(Array.isArray(value)&&value.length>=minLength&&value.length<=maxLength&&value.every(n=>integer(n)),
    'Enter '+minLength+'–'+maxLength+' whole numbers between −99 and 99.');
  return value;
}
function names(value,max=7){
  requireInput(Array.isArray(value)&&value.length>=1&&value.length<=max&&value.every(s=>typeof s==='string'&&s.trim()&&s.length<=12),'Use 1–'+max+' short, nonempty names (up to 12 characters each).');
  return value;
}
function result(frames,question,correct,alternative,explanation){
  const prediction=frames[frames.length-2];
  prediction.prediction={question,correct:String(correct),alternative:correct===alternative?'No value is returned':String(alternative),explanation};
  return frames;
}
function experiment(lesson,title,format,initial,build){
  const key=typeof lesson==='string'?lesson:pythonDsaLessons[lesson].title;
  dsaTraces[key]={title,format,initial,build,frames:build(initial)};
}
const row=traceRow, frame=traceFrame;
experiment(0,'Count distinct pairs','List of 2–6 numbers',[4,7,9],values=>{
  numbers(values,2,6);
  const frames=[frame('Start with zero comparisons.','comparisons = 0',row('Items',values),row('Comparisons',[0]))];
  let count=0;
  for(let i=0;i<values.length;i++)for(let j=i+1;j<values.length;j++){
    count++;frames.push(frame('Compare positions '+i+' and '+j+'. Each pair is counted once.','comparisons += 1',row('Items',values,[i,j]),row('Comparisons',[count],[0])));
  }
  return result(frames,'What will the count be after the last pair?',count,count+1,'Only one new pair remains.');
});
experiment(1,'Build a prefix sum','Values · edit the middle number and rebuild',[3,-2,5],values=>{
  numbers(values,2,8);
  const prefix=[0],frames=[frame('Boundary 0 is the total before the first value.','totals = [0]',row('Values',values),row('Prefix totals',[0],[0]))];
  values.forEach((n,i)=>{
    const previous=prefix[i];prefix.push(previous+n);
    frames.push(frame('Boundary '+(i+1)+': '+previous+' + ('+n+') = '+prefix[i+1]+'. Earlier boundaries stay fixed.','totals.append',row('Values',values,[i]),row('Prefix totals',prefix.slice(),[i+1])));
  });
  const answer=prefix.at(-1)-prefix[1];
  frames.push(frame('Subtract the total at boundary 1 from the total at boundary '+values.length+': '+prefix.at(-1)+' − ('+prefix[1]+') = '+answer+'.','return totals[stop] - totals[start]',row('Values',values,values.slice(1).map((_,i)=>i+1)),row('Prefix totals',prefix,[1,values.length])));
  return result(frames,'What is the sum of values[1:'+values.length+']?',answer,answer+1,'Subtract the prefix before the slice from the prefix at its end.');
});
experiment(2,'Count repeated keys','List of names',['A','B','A'],items=>{
  names(items);
  const counts=new Map(),frames=[frame('Begin with an empty dictionary.','counts = {}',row('Batch',items),row('Counts',[]))];
  for(const [i,key] of items.entries()){
    counts.set(key,(counts.get(key)||0)+1);
    frames.push(frame('Read '+key+' and update only its entry.','counts[lead_id] =',row('Batch',items,[i]),row('Counts',[...counts].map(([k,v])=>k+' = '+v),[[...counts.keys()].indexOf(key)])));
  }
  const key=items.at(-1),n=counts.get(key);
  return result(frames,'What will the final count for '+key+' be?',n,n+1,'Each occurrence adds one, including the last item.');
});
experiment(3,'Match the top of the stack','Quoted bracket string, up to 12 characters','([)]',text=>{
  requireInput(typeof text==='string'&&/^[()[\]]{1,12}$/.test(text),'Enter a quoted string of 1–12 round or square brackets.');
  const chars=[...text],stack=[],frames=[frame('Check each closer against the top of the stack.','stack = []',row('Expression',chars),row('Stack',[]))];
  let valid=true;
  for(const [i,ch] of chars.entries()){
    const open='(['.includes(ch);
    if(open)stack.push(ch);else valid=stack.pop()===(ch===')'?'(':'[');
    frames.push(frame(open?'Push '+ch+' onto the top.':valid?'Pop the matching opener.':'The closer has no matching top. Return False.',open?'stack.append(char)':valid?'stack.pop()':'return False',row('Expression',chars,[i]),row('Stack',stack.slice(),stack.length?[stack.length-1]:[])));
    if(!valid)break;
  }
  if(valid)frames.push(frame(stack.length?'Unclosed brackets remain. Return False.':'The stack is empty. Return True.','return not stack',row('Expression',chars),row('Stack',stack.slice())));
  valid=valid&&!stack.length;
  return result(frames,'What does balanced return?',valid?'True':'False',valid?'False':'True','Every closer must match the top and no opener can remain.');
});
experiment(4,'Serve waiting jobs','Names in arrival order · serve up to two',['A','B','C'],items=>{
  names(items);const frames=[frame('The front is on the left. Serve up to two jobs.','queue = deque(waiting)',row('Waiting',items),row('Served',[]))];
  for(let i=0;i<Math.min(2,items.length);i++)frames.push(frame('Serve '+items[i]+' from the front.','served.append(queue.popleft())',row('Waiting',items.slice(i+1)),row('Served',items.slice(0,i+1),[i])));
  const n=Math.max(0,items.length-2);return result(frames,'How many jobs will still be waiting?',n,n+1,'Remove at most two from the original queue.');
});
experiment(5,'Reverse a linked chain','Node labels in chain order',['A','B','C'],items=>{
  names(items);
  const frames=Array.from({length:items.length+1},(_,i)=>frame(i?'Redirect '+items[i-1]+' to '+(i>1?items[i-2]:'None')+' and advance.':'Start at the first node with previous set to None.',i?'previous, head = head, following':'previous = None',row('Unprocessed chain',items.slice(i)),row('Reversed chain',items.slice(0,i).reverse(),i?[0]:[])));
  return result(frames,'Which value becomes the new head?',items.at(-1),'None','The last processed node is the head of the reversed chain.');
});
experiment(6,'Move two pointers','Sorted values and a target',{values:[1,3,4,8],target:7},input=>{
  const v=numbers(input?.values,2);requireInput(v.every((n,i)=>!i||n>=v[i-1])&&integer(input.target,-198,198),'Use sorted values and a whole-number target from −198 to 198.');
  let l=0,r=v.length-1,found=false;const frames=[];
  while(l<r){
    const total=v[l]+v[r];
    frames.push(frame('Pointers '+l+' and '+r+' give '+v[l]+' + '+v[r]+' = '+total+'. Target: '+input.target+'.','total = values[left] + values[right]',row('Sorted values',v,[l,r]),row('Pointers',['left = '+l,'right = '+r])));
    if(total===input.target){found=true;break;}
    if(total<input.target)l++;else r--;
  }
  frames.push(frame(found?'These positions form a valid pair.':'The pointers met without finding a pair.',found?'return True':'return False',row('Sorted values',v,[l,r]),row('Result',[String(found)])));
  return result(frames,'Does a pair exist?',found?'Yes':'No',found?'No':'Yes','Two distinct positions must reach the target sum.');
});
experiment(7,'Slide a fixed-width window','Values and window width',{values:[4,-2,7,1],width:2},input=>{
  const v=numbers(input?.values),w=input.width;requireInput(integer(w,1,v.length),'Width must be between 1 and the number of values.');
  let best=-Infinity;const frames=[];
  for(let i=0;i<=v.length-w;i++){
    const sum=v.slice(i,i+w).reduce((a,b)=>a+b,0);best=Math.max(best,sum);
    frames.push(frame('Window '+i+'…'+(i+w-1)+' sums to '+sum+'. Keep the largest total seen.',i?'best = max(best, total)':'best = total',row('Values',v,Array.from({length:w},(_,j)=>i+j)),row('Best',[best],[0])));
  }
  frames.push(frame('Return the best sum across all complete windows.','return best',row('Result',[best],[0])));
  return result(frames,'Which sum will the function return?',best,best-1,'The maximum includes only complete windows.');
});
experiment(8,'Find the first matching index','Sorted values and target',{values:[2,4,4,7],target:4},input=>{
  const v=numbers(input?.values);requireInput(v.every((n,i)=>!i||v[i-1]<=n)&&integer(input.target),'Enter sorted numbers and an integer target between −99 and 99.');
  let lo=0,hi=v.length;const frames=[];
  while(lo<hi){
    const mid=Math.floor((lo+hi)/2);
    frames.push(frame('Search ['+lo+', '+hi+'). Inspect index '+mid+' for target '+input.target+'.','mid = (lo + hi) // 2',row('Sorted values',v,[mid]),row('Bounds',['lo = '+lo,'mid = '+mid,'hi = '+hi])));
    if(v[mid]<input.target)lo=mid+1;else hi=mid;
  }
  const answer=v[lo]===input.target?lo:-1;
  frames.push(frame('The bounds meet at '+lo+'. '+(answer<0?'No match exists.':'This is the first matching position.'),'return lo if',row('Sorted values',v,answer<0?[]:[answer]),row('Result',[answer])));
  return result(frames,'Which index should first_index return?',answer,answer===-1?lo:answer+1,'Verify the value at the lower bound before returning its index.');
});

function records(value) {
  requireInput(Array.isArray(value)&&value.length&&value.length<=6&&value.every(r=>Array.isArray(r)&&r.length===2&&typeof r[0]==='string'&&r[0].trim()&&r[0].length<=12&&integer(r[1])),'Use 1–6 [name, integer] pairs.');
  requireInput(new Set(value.map(r=>r[0])).size===value.length,'Give each record a distinct name.');
  return value;
}
experiment(9,'Keep equal scores in arrival order','Records as [name, score]',[['Ada',8],['Kai',9],['Noor',8]],input=>{
  const v=records(input),sorted=v.slice().sort((a,b)=>b[1]-a[1]),labels=rs=>rs.map(([k,n])=>k+' · '+n);
  const frames=[frame('Read the records in arrival order. Rank by descending score and preserve arrival order on ties.','return sorted',row('Records',labels(v))),frame('The highest score comes first. Equal scores retain their initial order.','return sorted',row('Records',labels(sorted),[0]))];
  return result(frames,'Who appears first in the ranked list?',sorted[0][0],sorted[1]?.[0]||'Nobody','Compare scores first, then use original order for a tie.');
});

// Nodes have fixed positions across frames. Only the current node and visited labels change.
function diagram(nodes,edges,current,visited=[]) {return {nodes,edges,current,visited};}
experiment(10,'Traverse a binary tree','Level-order labels; null means an empty child',['A','B','C',null,'D'],input=>{
  requireInput(Array.isArray(input)&&input.length>=1&&input.length<=7&&input[0]!==null,'Use a root and up to six child slots.');
  const labels=input.filter(v=>v!==null);names(labels);
  requireInput(new Set(labels).size===labels.length&&input.every((v,i)=>v===null||!i||input[Math.floor((i-1)/2)]!=null),'Labels must be unique and each node must have a parent.');
  const xs=[50,25,75,12.5,37.5,62.5,87.5];
  const nodes=input.flatMap((name,i)=>name===null?[]:[{name,x:xs[i],y:i===0?12:i<3?49:87}]);
  const edges=input.flatMap((name,i)=>i&&name!==null?[[input[Math.floor((i-1)/2)],name]]:[]);
  const stack=[0],visited=[],frames=[];
  function add(caption,line,current){frames.push({...frame(caption,line,row('Stack',stack.map(i=>input[i])),row('Visited',visited.slice())),diagram:diagram(nodes,edges,current,visited.slice())});}
  add('Push the root. Explore the left branch first.','result, stack = [], [root]',input[0]);
  while(stack.length){
    const i=stack.pop();visited.push(input[i]);
    for(const child of [2*i+2,2*i+1])if(input[child]!=null)stack.push(child);
    add('Visit '+input[i]+'. Push existing right and left children in that order.','stack.extend([right, left])',input[i]);
  }
  return result(frames,'Which node will be visited last?',visited.at(-1),visited[0]===visited.at(-1)?'None':visited[0],'The most recently pushed pending node is visited next.');
});
experiment(11,'Explore an unweighted graph','Adjacency list · first named vertex is the start',{A:['B','C'],B:['A','D'],C:['D'],D:[],X:[]},input=>{
  requireInput(input&&typeof input==='object'&&!Array.isArray(input),'Enter a JSON object containing adjacency lists.');
  const keys=names(Object.keys(input));requireInput(keys.every(k=>Array.isArray(input[k])&&input[k].length<=7&&input[k].every(n=>keys.includes(n))),'List every vertex as a key and use those names in the neighbor lists.');
  const nodes=keys.map((name,i)=>({name,x:50+36*Math.cos(i*2*Math.PI/keys.length-Math.PI/2),y:50+37*Math.sin(i*2*Math.PI/keys.length-Math.PI/2)}));
  const edges=keys.flatMap(k=>input[k].map(n=>[k,n]));
  const q=[keys[0]],dist=new Map([[keys[0],0]]),frames=[];
  function add(caption,line,current){frames.push({...frame(caption,line,row('Queue',q.slice()),row('Distances',[...dist].map(([k,v])=>k+' = '+v))),diagram:{...diagram(nodes,edges,current,[...dist.keys()]),directed:true}});}
  add('Start with '+keys[0]+' at distance zero.','distance = {start: 0}',keys[0]);
  while(q.length){
    const node=q.shift(),newNodes=[];
    for(const n of input[node])if(!dist.has(n)){dist.set(n,dist.get(node)+1);q.push(n);newNodes.push(n);}
    add('Expand '+node+'. '+(newNodes.length?'Discover '+newNodes.join(', ')+'.':'No new neighbors.'),'for neighbor in graph.get',node);
  }
  return result(frames,'How many vertices are reachable from '+keys[0]+'?',dist.size,dist.size+1,'Count each distinct reachable vertex once.');
});
function priorityFrames(input,checkpoint=false){
  const jobs=records(input).map(([name,priority],arrival)=>({name,priority,arrival}));
  const heap=[],served=[],frames=[];
  const before=(a,b)=>a.priority<b.priority||a.priority===b.priority&&a.arrival<b.arrival;
  // Bottom-up heap construction matches heapq.heapify; arrival numbers make all keys distinct.
  function sink(i){
    for(;;){
      let root=i;
      for(const j of [2*i+1,2*i+2])if(j<heap.length&&before(heap[j],heap[root]))root=j;
      if(root===i)return;
      [heap[i],heap[root]]=[heap[root],heap[i]];i=root;
    }
  }
  if(checkpoint){
    for(const job of jobs){
      heap.push(job);
      let i=heap.length-1;
      while(i>0){
        const parent=Math.floor((i-1)/2);
        if(!before(heap[i],heap[parent]))break;
        [heap[parent],heap[i]]=[heap[i],heap[parent]];i=parent;
      }
    }
  }else{
    heap.push(...jobs);for(let i=Math.floor(heap.length/2)-1;i>=0;i--)sink(i);
  }
  const xs=[50,25,75,12,38,62,88];
  function add(caption,line){frames.push({...frame(caption,line,row('Served',served.slice())),diagram:diagram(heap.map((j,i)=>({name:j.name+' · '+j.priority,x:xs[i],y:i===0?12:i<3?49:87})),heap.slice(1).map((j,i)=>[heap[Math.floor(i/2)].name+' · '+heap[Math.floor(i/2)].priority,j.name+' · '+j.priority]),heap.length?heap[0].name+' · '+heap[0].priority:null)});}
  add('The smallest rank is at the root. Arrival order breaks ties.',checkpoint?'heappush(waiting':'heapq.heapify(heap)');
  while(heap.length){const job=heap[0],last=heap.pop();if(heap.length){heap[0]=last;sink(0);}served.push(job.name);add('Serve '+job.name+' (rank '+job.priority+', arrival '+(job.arrival+1)+').',checkpoint?'heappop(waiting)':'heapq.heappop(heap)');}
  return result(frames,'Which job leaves the heap last?',served.at(-1),served[0]===served.at(-1)?'None':served[0],'Smaller ranks leave first; equal ranks retain arrival order.');
}
experiment(12,'Pop the smallest priority','Jobs in arrival order as [name, rank]',[['Ada',2],['Kai',1],['Noor',1]],input=>priorityFrames(input));
experiment(structureCheckpointTitle,'Dispatch the waiting tickets','Tickets as [name, rank] · 0 is urgent',[['Mia',1],['Zoe',0],['Bo',0]],input=>priorityFrames(input,true));
experiment(13,'Explore skip and take branches','Distinct choices · up to three',['A','B'],input=>{
  const v=names(input,3);requireInput(new Set(v).size===v.length,'Use distinct choices.');
  const saved=[],frames=[frame('Begin with an empty path. Explore skip before take.','visit(0)',row('Decisions',[]),row('Saved',[]))];
  function visit(i,path,choices){
    if(i===v.length){saved.push('['+path.join(', ')+']');frames.push(frame('At this leaf, copy the current path.','result.append(chosen.copy())',row('Decisions',choices),row('Saved',saved.slice(),[saved.length-1])));return;}
    visit(i+1,path,[...choices,'Skip '+v[i]]);visit(i+1,[...path,v[i]],[...choices,'Take '+v[i]]);
  }
  visit(0,[],[]);return result(frames,'How many snapshots will be saved?',saved.length,saved.length+1,'Each distinct item doubles the number of skip/take paths.');
});
experiment(14,'Choose compatible meetings','Meetings as [start, end] · hours 0–24',[[0,5],[1,2],[2,3]],input=>{
  requireInput(Array.isArray(input)&&input.length>=1&&input.length<=6&&input.every(v=>Array.isArray(v)&&v.length===2&&integer(v[0],0,23)&&integer(v[1],1,24)&&v[0]<v[1]),'Enter 1–6 meetings with 0 ≤ start < end ≤ 24.');
  const meetings=input.slice().sort((a,b)=>a[1]-b[1]),status=meetings.map(()=> 'Waiting'),frames=[];
  let lastEnd=null;
  function add(caption,line){frames.push({...frame(caption,line),timeline:meetings.map(([start,end],i)=>({start,end,status:status[i]}))});}
  add('Use the shared time axis to compare meeting spans. Test them by earliest finish time.','for start, end in sorted');
  for(const [i,[start,end]] of meetings.entries()){
    status[i]='Considering';add('Consider '+start+'–'+end+'. '+(lastEnd===null?'No meeting has been chosen yet.':'The last chosen meeting ends at '+lastEnd+'.'),'if not chosen or');
    const fits=lastEnd===null||start>=lastEnd;
    if(i===meetings.length-1)frames.at(-1).prediction={question:'Can '+start+'–'+end+' fit in the schedule?',correct:fits?'Yes':'No',alternative:fits?'No':'Yes',explanation:fits?'Its start is free. Touching endpoints are compatible.':'It begins before the last chosen meeting ends.'};
    status[i]=fits?'Chosen':'Skipped';if(fits)lastEnd=end;
    add((fits?'Choose ':'Skip ')+start+'–'+end+'. '+(fits?'It fits after the chosen meetings.':'Its bar overlaps chosen time.'),fits?'chosen.append':'if not chosen or');
  }
  return frames;
});
experiment(15,'Fill the minimum-coin table','Positive coin values and a target up to 12',{coins:[1,3,4],amount:6},input=>{
  const coins=numbers(input?.coins,1,6),a=input.amount;requireInput(coins.every(n=>n>0)&&integer(a,1,12),'Use positive coins and a target from 1 to 12.');
  const values=Array.from({length:a+1},(_,i)=>i),best=Array(a+1).fill(a+1);best[0]=0;
  const frames=[frame('Zero needs no coins. Other amounts start unreachable.','best = [0]',row('Amount',values),row('Fewest coins',best.map(n=>n>a?'–':n),[0]))];
  for(let total=1;total<=a;total++){
    const candidates=coins.filter(c=>c<=total);
    for(const coin of candidates)best[total]=Math.min(best[total],best[total-coin]+1);
    frames.push(frame('For amount '+total+', inspect '+(candidates.length?'the highlighted predecessor amounts.':'no smaller feasible predecessor.')+' '+(best[total]>a?'It remains unreachable.':'The lowest reachable count is '+best[total]+'.'),'best[total] = min',row('Amount',values,candidates.map(c=>total-c)),row('Fewest coins',best.map(n=>n>a?'–':n),[total])));
  }
  const n=best[a]>a?-1:best[a];return result(frames,'What will min_coins return for amount '+a+'?',n,n<0?0:n+1,'Compare all reachable final-coin choices. An unreachable target returns −1.');
});
