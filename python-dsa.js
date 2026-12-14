// Keep the original Python lessons first: their numeric URLs also identify saved progress.
const pythonDsaSection = 'Data structures and algorithms (DSA)';
const structureCheckpointTitle = 'Choosing a data structure: the support desk';
const pythonDsaLessons = [
  {
    title:'Big O: count the work', level:1,
    concept:'Time complexity describes how the amount of work grows with input size. Counting comparisons makes that growth visible without relying on a timer.',
    trace:'To compare every distinct pair in [4, 7, 9], index 0 pairs with 1 and 2, then index 1 pairs with 2. That makes three comparisons. The loop never compares a value with itself.',
    solution:`def count_pairs(items):
    comparisons = 0
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            comparisons += 1
    return comparisons`,
    cost:'The loop visits n(n−1)/2 pairs. Its time is O(n²) and its extra space is O(1).',
    question:'Adding a fifth item to a four-item list creates how many extra pairs?',
    answer:'Four. The new item pairs once with each existing item, taking the total from six to ten.',
    claim:'Doubling the number of items always doubles the number of distinct pairs.',
    task:'Implement count_pairs without a loop using integer arithmetic. Explain why the result is zero for an empty or one-item list.',
    tests:`assert count_pairs([]) == 0
assert count_pairs([8]) == 0
assert count_pairs([1, 2, 3, 4, 5]) == 10`,
    practiceAnswer:'Use n = len(items) and return n * (n - 1) // 2. For n equal to zero or one the product is zero.'
  },{
    title:'Lists and prefix sums', level:1,
    concept:'A prefix array stores the running total before each boundary. Two lookups and a subtraction give the sum of any half-open range.',
    trace:'For [3, −2, 5], the prefix array is [0, 3, 1, 6]. The range from index 1 up to index 3 sums to 6 − 3 = 3.',
    solution:`def prefix_sums(values):
    totals = [0]
    for value in values:
        totals.append(totals[-1] + value)
    return totals

def range_sum(totals, start, stop):
    return totals[stop] - totals[start]`,
    cost:'Building the array takes O(n) time and space. Each range query takes O(1) time when the underlying values stay fixed.',
    question:'Why start the prefix array with a zero?',
    answer:'It represents the sum before index zero, so the same subtraction handles the first range and empty ranges.',
    claim:'The end boundary must be included in both the slice and its prefix subtraction.',
    task:'Implement both functions. Test an empty range, the entire range and a range containing a negative number.',
    tests:`p = prefix_sums([3, -2, 5])
assert range_sum(p, 1, 1) == 0
assert range_sum(p, 0, 3) == 6
assert range_sum(p, 1, 3) == 3`
  },{
    title:'Hash maps and sets: frequency counting', level:1,
    concept:'A dictionary associates a key with a value. Counting IDs with a dictionary keeps the number of occurrences as well as the set of distinct IDs.',
    trace:'Reading A, B, A changes the count for A from one to two. The count for B stays at one.',
    solution:`def frequencies(ids):
    counts = {}
    for lead_id in ids:
        counts[lead_id] = counts.get(lead_id, 0) + 1
    return counts`,
    cost:'With typical hash behavior, counting n items takes O(n) time and O(k) space for k distinct keys.',
    question:'Can a set of imported IDs tell you which ID appeared three times?',
    answer:'A set records membership. Keep a count per ID to distinguish one occurrence from three.',
    claim:'Converting the batch to a set first preserves enough information to count duplicates.',
    task:'Count the ID frequencies in an import batch. Preserve counts when every ID is identical and return an empty dictionary for an empty batch.',
    tests:`assert frequencies(["A", "B", "A"]) == {"A": 2, "B": 1}
assert frequencies([7, 7, 7]) == {7: 3}
assert frequencies([]) == {}`
  },{
    title:'Stacks: matching brackets', level:1,
    concept:'A stack returns the most recently added item first. For nested brackets, the next closer must match the most recent unmatched opener.',
    trace:'In ([)], the stack holds ( then [. Reading ) requires a matching (, but [ is on top. Equal numbers of openers and closers do not guarantee valid nesting.',
    solution:`def balanced(text):
    stack = []
    matching = {")": "(", "]": "["}
    for char in text:
        if char in "([":
            stack.append(char)
        elif char in matching:
            if not stack or stack.pop() != matching[char]:
                return False
    return not stack`,
    cost:'Each character is processed once. Time is O(n) and the stack can grow to O(n) entries.',
    question:'Why must the stack also be empty after reading the last character?',
    answer:'Any remaining opener still needs a closer. A string can end with no mismatched closer and still be incomplete.',
    claim:'Equal totals of opening and closing brackets guarantee valid nesting.',
    task:'Validate round and square brackets, ignoring other characters. Check a valid expression, crossed brackets and a trailing opener.',
    tests:`assert balanced("x[(y)]")
assert not balanced("([)]")
assert not balanced("(")
assert not balanced("]")`
  },{
    title:'Queues with collections.deque', level:1,
    concept:'A FIFO queue serves the oldest waiting item first. A deque supports adding on the right and removing on the left.',
    trace:'Queue A, B, C and serve two items. Removing from the left returns A and B in order, leaving C waiting.',
    solution:`from collections import deque

def serve(waiting, limit):
    queue = deque(waiting)
    served = []
    while queue and len(served) < limit:
        served.append(queue.popleft())
    return served, list(queue)`,
    cost:'Each removal from the left of a deque takes O(1) time. Copying the input and producing both output lists make this whole function O(n).',
    question:'Which removal preserves arrival order when new jobs are appended on the right?',
    answer:'popleft removes the oldest job on the left. A right-side pop would serve the newest job first.',
    claim:'Using pop on the right still serves the oldest waiting job.',
    task:'Return the served and remaining jobs. Handle a zero limit and a limit larger than the queue.',
    tests:`assert serve(["A", "B", "C"], 2) == (["A", "B"], ["C"])
assert serve(["A"], 0) == ([], ["A"])
assert serve(["A"], 4) == (["A"], [])`
  },{
    title:'Linked lists: reverse a chain', level:2,
    concept:'A singly linked node points to its successor. Reversing a chain changes each next pointer while keeping a reference to the unprocessed tail.',
    trace:'For A → B → C, save B before setting A.next to None. Then move the previous and current pointers forward. After three iterations, C is the new head.',
    solution:`class Node:
    def __init__(self, value, next_node=None):
        self.value = value
        self.next = next_node

def reverse(head):
    previous = None
    while head is not None:
        following = head.next
        head.next = previous
        previous, head = head, following
    return previous`,
    cost:'An acyclic chain of n nodes takes O(n) time to reverse. The three local references use O(1) extra space.',
    question:'Which reference must survive before you redirect the current node?',
    answer:'Save its original next node. Otherwise you lose the path to the unprocessed part of the chain.',
    claim:'After assigning head.next to previous, the old successor can still be reached through head.next.',
    task:'Reverse an empty chain and a two-node chain. Use identity checks to prove you reused the original nodes.',
    tests:`assert reverse(None) is None
b = Node("B")
a = Node("A", b)
assert reverse(a) is b
assert b.next is a and a.next is None`
  },{
    title:'Two pointers on a sorted list', level:2,
    concept:'On sorted values, the smallest and largest remaining elements bound the pair sums. A comparison lets you eliminate one end of the search.',
    trace:'For [1, 3, 4, 8] and target 7, 1 + 8 is too large, then 1 + 4 is too small. Moving the left pointer finds 3 + 4.',
    solution:`def has_pair(values, target):
    left, right = 0, len(values) - 1
    while left < right:
        total = values[left] + values[right]
        if total == target:
            return True
        if total < target:
            left += 1
        else:
            right -= 1
    return False`,
    cost:'For already sorted input, time is O(n) and extra space is O(1). Sorting an unsorted list adds its own cost.',
    question:'Why move the left pointer when the sum is too small?',
    answer:'Even the largest remaining partner is too small for that left value. Only a larger left value can increase the sum.',
    claim:'The same pointer movements are justified even if the input is unsorted.',
    task:'Find whether two distinct positions sum to a target in sorted input. Handle duplicate values and a single-item list.',
    tests:`assert has_pair([1, 3, 4, 8], 7)
assert has_pair([4, 4], 8)
assert not has_pair([4], 8)`
  },{
    title:'Sliding windows: best consecutive total', level:2,
    concept:'A fixed-width sliding window updates a total by adding the incoming value and subtracting the outgoing one.',
    trace:'With [4, −2, 7, 1] and width 2, the totals are 2, 5 and 8. Only two values change when the window shifts.',
    solution:`def best_window(values, width):
    if not 1 <= width <= len(values):
        raise ValueError("invalid width")
    total = sum(values[i] for i in range(width))
    best = total
    for i in range(width, len(values)):
        total += values[i] - values[i - width]
        best = max(best, total)
    return best`,
    cost:'The first window costs O(width) time. Each remaining shift costs O(1), for O(n) total time and O(1) extra space.',
    question:'Why initialize best from the first window?',
    answer:'The best valid window may be negative. Starting at zero would allow an impossible empty window to win.',
    claim:'Starting the best score at zero always works even when exactly width items must be selected.',
    task:'Find the greatest sum of exactly width consecutive values. Check an all-negative input and a window covering the entire list.',
    tests:`assert best_window([4, -2, 7, 1], 2) == 8
assert best_window([-5, -2, -7], 2) == -7
assert best_window([2, 1], 2) == 3`
  },{
    title:'Binary search: first matching index', level:2,
    concept:'Lower-bound binary search finds the first position whose value is at least the target in sorted data. Checking that position distinguishes a match from an insertion point.',
    trace:'For [2, 4, 4, 7] and target 4, equality at index 2 still leaves a possible earlier match. Keep searching the left half to reach index 1.',
    solution:`def first_index(values, target):
    lo, hi = 0, len(values)
    while lo < hi:
        mid = (lo + hi) // 2
        if values[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo if lo < len(values) and values[lo] == target else -1`,
    cost:'Halving the search interval gives O(log n) time on a sorted Python list, using O(1) extra space.',
    question:'Can you return immediately when the midpoint equals the target?',
    answer:'An earlier duplicate may exist. Keep the midpoint as an upper boundary while searching to its left.',
    claim:'The first equal midpoint always identifies the first occurrence.',
    task:'Find the first occurrence or return −1. Include repeated values and an absent target greater than every item.',
    tests:`assert first_index([2, 4, 4, 7], 4) == 1
assert first_index([], 1) == -1
assert first_index([2, 4], 8) == -1`
  },{
    title:'Stable sorting with Python keys', level:2,
    concept:'Python sorting is stable. Records with equal sort keys keep their relative input order.',
    trace:'Sorting Ada 8, Kai 9, Noor 8 by descending score moves Kai first. Ada stays ahead of Noor because their scores tie.',
    solution:`def rank_leads(records):
    return sorted(records, key=lambda row: row[1], reverse=True)`,
    cost:'Sorting takes O(n log n) time in the worst case. sorted returns a new list, leaving the input order intact.',
    question:'When two leads tie on score, which comes first in this ranking?',
    answer:'The one that appeared earlier in the input. Stability preserves relative order even when sorting in descending order.',
    claim:'Sorting in reverse order automatically reverses every group of tied scores.',
    task:'Rank by descending score while preserving arrival order for ties. Check that the input list stays in its original order.',
    tests:`rows = [("Ada", 8), ("Kai", 9), ("Noor", 8)]
assert rank_leads(rows) == [("Kai", 9), ("Ada", 8), ("Noor", 8)]
assert rows[0] == ("Ada", 8)
assert rank_leads([]) == []`
  },{
    title:'Trees: iterative depth-first traversal', level:2,
    concept:'Depth-first traversal explores one branch before its siblings. A stack lets you choose which node to visit next without recursive calls.',
    trace:'Represent a binary tree as (value, left, right), with None for an empty child. Push the right child before the left so the left child is popped first.',
    solution:`def preorder(root):
    result, stack = [], [root]
    while stack:
        node = stack.pop()
        if node is None:
            continue
        value, left, right = node
        result.append(value)
        stack.extend([right, left])
    return result`,
    cost:'Traversal visits every node in O(n) time. The auxiliary stack uses O(h) space for tree height h, in addition to the output list.',
    question:'Why push the right child first for a root-left-right traversal?',
    answer:'The stack is last in, first out. Pushing left last makes it the next child visited.',
    claim:'Pushing children left then right onto this stack visits the left child first.',
    task:'Produce preorder for an empty tree and a tree whose left child has a child of its own.',
    tests:`assert preorder(None) == []
tree = ("A", ("B", None, ("D", None, None)), ("C", None, None))
assert preorder(tree) == ["A", "B", "D", "C"]`
  },{
    title:'Graphs: breadth-first shortest paths', level:2,
    concept:'Breadth-first search explores an unweighted graph in layers. The first discovery of a vertex gives its minimum number of edges from the start.',
    trace:'If A links to B and C, both receive distance 1. When B discovers D, D gets distance 2. An edge back to A cannot add A to the queue again.',
    solution:`from collections import deque

def distances(graph, start):
    queue = deque([start])
    distance = {start: 0}
    while queue:
        node = queue.popleft()
        for neighbor in graph.get(node, []):
            if neighbor not in distance:
                distance[neighbor] = distance[node] + 1
                queue.append(neighbor)
    return distance`,
    cost:'Using adjacency lists, time is O(V + E) for reachable vertices and their outgoing edges. Additional space is O(V).',
    question:'When should a newly discovered vertex be marked visited?',
    answer:'Mark it when enqueuing it. That records its shortest unweighted distance and prevents other parents from enqueuing it again.',
    claim:'The route with the fewest edges always has the lowest total cost even when edges have different weights.',
    task:'Return the distances to reachable vertices. Include a cycle, an isolated vertex and a vertex mentioned only as a neighbor.',
    tests:`g = {"A": ["B", "C"], "B": ["A", "D"], "C": ["D"], "X": []}
assert distances(g, "A") == {"A": 0, "B": 1, "C": 1, "D": 2}
assert distances(g, "X") == {"X": 0}`
  },{
    title:'Heaps and priority queues', level:3,
    concept:'A min-heap keeps the smallest priority at its root. A sequence number breaks priority ties in arrival order.',
    trace:'Add (2, 0, Ada), (1, 1, Kai), (1, 2, Noor). The two priority-1 entries leave first, in arrival order, followed by Ada.',
    solution:`import heapq

def service_order(jobs):
    heap = [(priority, i, name) for i, (priority, name) in enumerate(jobs)]
    heapq.heapify(heap)
    return [heapq.heappop(heap)[2] for _ in range(len(heap))]`,
    cost:'Heap construction takes O(n). Each pop takes O(log n), so draining the heap takes O(n log n) time and O(n) space.',
    question:'Why include the sequence number ahead of the name?',
    answer:'Tuple comparison reaches the sequence number on a priority tie. This preserves arrival order instead of ordering tied jobs by name.',
    claim:'Using (priority, name) always serves equal-priority jobs in arrival order.',
    task:'Return names in priority order, smallest number first. Give two tied jobs names whose alphabetical order differs from arrival order.',
    tests:`assert service_order([(2, "Ada"), (1, "Zoe"), (1, "Bo")]) == ["Zoe", "Bo", "Ada"]
assert service_order([]) == []`
  },{
    title:'Recursion and backtracking: subsets', level:3,
    concept:'A backtracking search builds a partial choice, explores it, and undoes the choice before visiting its sibling branch.',
    trace:'For [A, B], each item can be skipped or taken. The leaves contain [], [B], [A] and [A, B]. Save a copy at each leaf because the active path will change.',
    solution:`def subsets(items):
    result, chosen = [], []

    def visit(i):
        if i == len(items):
            result.append(chosen.copy())
            return
        visit(i + 1)
        chosen.append(items[i])
        visit(i + 1)
        chosen.pop()

    visit(0)
    return result`,
    cost:'For n distinct items there are 2ⁿ subsets. Materializing them takes O(n·2ⁿ) time and output space, plus O(n) working depth.',
    question:'What happens if you append chosen itself at every leaf?',
    answer:'The saved entries refer to the same mutable list. Later pops change what every entry shows.',
    claim:'Appending the active list stores an independent snapshot of it at that moment.',
    task:'Generate all subsets of distinct values. Verify that empty input has one subset and that no returned subset shares the active list.',
    tests:`assert subsets([]) == [[]]
result = subsets(["A", "B"])
assert sorted(map(tuple, result)) == [(), ("A",), ("A", "B"), ("B",)]
assert len({id(row) for row in result}) == 4`
  },{
    title:'Greedy algorithms: interval scheduling', level:3,
    concept:'To maximize the count of non-overlapping appointments with equal value, choose the compatible appointment that finishes earliest.',
    trace:'For (0, 5), (1, 2), (2, 3), the earliest-start choice blocks two short appointments. Choosing by end time leaves room for both.',
    solution:`def schedule(intervals):
    chosen = []
    for start, end in sorted(intervals, key=lambda pair: pair[1]):
        if not chosen or start >= chosen[-1][1]:
            chosen.append((start, end))
    return chosen`,
    cost:'Sorting costs O(n log n), then a single O(n) scan selects intervals. Endpoints may touch because the intervals are half-open.',
    question:'Why can an earliest-finishing appointment replace the first one in an optimal schedule?',
    answer:'It ends no later, so every later compatible appointment still fits. Replacing the first appointment preserves the achievable count.',
    claim:'Selecting the earliest starting appointment always maximizes the number scheduled.',
    task:'Select the largest possible number of meetings with positive duration. Test touching endpoints and a long meeting that blocks two shorter ones.',
    tests:`assert schedule([(0, 5), (1, 2), (2, 3)]) == [(1, 2), (2, 3)]
assert schedule([(4, 5), (2, 4)]) == [(2, 4), (4, 5)]
assert schedule([]) == []`
  },{
    title:'Dynamic programming: minimum coin count', level:3,
    concept:'Dynamic programming stores the best solution to each smaller amount. Each last coin connects the current amount to one previously computed subproblem.',
    trace:'With positive coin values [1, 3, 4], amount 6 can use 4 + 1 + 1 or 3 + 3. Comparing the subproblems finds the two-coin solution.',
    solution:`def min_coins(coins, amount):
    unreachable = amount + 1
    best = [0] + [unreachable] * amount
    for total in range(1, amount + 1):
        for coin in coins:
            if coin <= total:
                best[total] = min(best[total], best[total - coin] + 1)
    return -1 if best[amount] == unreachable else best[amount]`,
    cost:'For nonnegative target A and k positive coin values with unlimited supply, the table takes O(A·k) time and O(A) space.',
    question:'Why does choosing the largest available coin fail for amount 6 with [1, 3, 4]?',
    answer:'Choosing 4 needs two more coins. Two coins of value 3 reach the same amount with fewer coins.',
    claim:'Starting with the largest coin always gives the minimum number of coins for any set of denominations.',
    task:'Compute the minimum count for an exact target. Return −1 for an unreachable amount and zero for target zero.',
    tests:`assert min_coins([1, 3, 4], 6) == 2
assert min_coins([2, 4], 3) == -1
assert min_coins([], 0) == 0`
  }
];

const pythonTrack = roadmapContent.find(track=>track.slug==='python');
pythonTrack.description += ' Study data structures and algorithms (DSA) in Python with worked examples and practice problems.';
for(const lesson of pythonDsaLessons){
  pythonTrack.topics.push({
    title:lesson.title,level:lesson.level,section:pythonDsaSection,claim:lesson.claim,
    exercise:lesson.question,answer:lesson.answer,practice:lesson.task,tests:lesson.tests,practiceAnswer:lesson.practiceAnswer,
    parts:[
      {kind:'what',text:lesson.concept},{kind:'how',text:lesson.trace},
      {kind:'code',lang:'Python',text:lesson.solution},{kind:'cost',text:lesson.cost}
    ]
  });
}

// The transfer exercise has its own lesson URL so its title and neighbors do not give away the answer.
const ticketArrivals = {kind:'code',lang:'Ticket arrivals',text:
  'Arrival    Ticket    Priority\n   1       Mia       Routine\n   2       Zoe       Urgent\n   3       Bo        Urgent'};
const ticketStructures = ['Stack','FIFO queue','Priority queue backed by a heap'];
const ticketScenario = 'Mia arrives first with a routine ticket. Zoe and Bo arrive next with urgent tickets, in that order. All three are waiting when the agent becomes available.';
pythonTrack.topics.push({
  title:structureCheckpointTitle,level:2,section:pythonDsaSection,
  introduction:'Choose a collection by the order in which a support desk needs to retrieve its next ticket.',
  exercise:'Choose among a stack, queue and heap, then explain how ties should be resolved.',
  steps:[
    {kind:'Predict',heading:'Which ticket should the agent take next?',
      body:ticketScenario+' Urgent tickets go first. Within the same priority, serve the earliest arrival. Write your prediction before picking a structure.',
      prompt:'Your predicted order and why', materials:[ticketArrivals],
      quiz:{challenge:'Which structure fits both rules as new tickets arrive?',answers:ticketStructures,correct:2,feedback:[
        'A stack pops Bo first because Bo arrived last. Which urgent ticket has waited longer?',
        'A FIFO queue serves Mia first. That would leave both urgent tickets waiting.',
        'A heap can pop the smallest (priority rank, arrival number) pair. Zoe is urgent and arrived before Bo.'
      ]}},
    {kind:'Observe',heading:'Trace the first removal',body:'Give urgent tickets rank 0 and routine tickets rank 1. Python compares tuple fields from left to right. Follow the first two fields to see why Zoe comes out first.',
      materials:[{kind:'code',lang:'Python',text:`from heapq import heappush, heappop

waiting = []
for arrival, (name, rank) in enumerate([("Mia", 1), ("Zoe", 0), ("Bo", 0)]):
    heappush(waiting, (rank, arrival, name))

print(heappop(waiting))  # (0, 1, 'Zoe')
print(heappop(waiting))  # (0, 2, 'Bo')
print(heappop(waiting))  # (1, 0, 'Mia')`}]},
    {kind:'Compare',heading:'Change the service rule',body:'The desk temporarily serves everyone strictly by arrival. Mia, Zoe and Bo are still waiting in the same order.',
      materials:[ticketArrivals],quiz:{challenge:'Which structure directly implements this policy with constant-time removal from the front?',answers:ticketStructures,correct:1,feedback:[
        'Removing the newest ticket would serve Bo before Mia. Look for the oldest waiting entry.',
        'A FIFO queue serves Mia, Zoe, then Bo. In Python, append to a deque and call popleft().',
        'A heap keyed by arrival can produce the same order, but popping costs O(log n). A deque directly supports O(1) removal from the front.'
      ]}},
    {kind:'Practice',heading:'Add undo to the support desk',body:'The agent closes Mia, then Zoe, then Bo. Undo must reopen the most recently closed ticket. Record what two consecutive undo operations should return. Then explain why the original dispatcher needed an arrival number as well as a priority.',
      notes:true,materials:[{kind:'code',lang:'Closed tickets',text:'First closed    Mia\nSecond closed   Zoe\nLast closed     Bo'}],
      quiz:{challenge:'Which structure would you use for undo?',answers:ticketStructures,correct:0,feedback:[
        'A stack pops Bo and then Zoe. Appending and popping at the end of a Python list provides that order.',
        'FIFO would reopen Mia first. Undo needs the most recent close operation.',
        'You could encode recency as a priority, but a stack already returns the last closed ticket directly.'
      ]}},
    {kind:'Review',heading:'Dispatch a fresh batch',body:'A routine ticket from Lea arrives first. Urgent tickets from Zuri and Ari follow, in that order. Choose the implementation that will keep working for future names and arrivals.',
      materials:[{kind:'code',lang:'Dispatch requirements',text:'1. Urgent before routine.\n2. Earlier arrival first within each priority.\n3. New tickets can arrive between removals.'}],
      quiz:{challenge:'Which implementation serves Zuri, Ari, then Lea for the right reason?',correct:2,answers:[
        'Use a FIFO queue and remove from the front.',
        'Put (priority rank, ticket name) in a min-heap.',
        'Put (priority rank, increasing arrival number, ticket name) in a min-heap.',
        'Use a stack and pop the most recent arrival.'
      ],feedback:[
        'FIFO would take Lea first even though urgent tickets are waiting.',
        'This breaks urgent ties alphabetically and puts Ari before Zuri. Which field records who waited longer?',
        'Correct. The priority rank puts urgent tickets first. Zuri has the smaller arrival number, so Zuri wins the tie.',
        'A stack would serve Ari first because Ari arrived last.'
      ]},review:true,workedAnswer:'Use a min-heap with urgent rank 0 and routine rank 1. Zuri and Ari tie at rank 0. Zuri’s smaller arrival number wins regardless of spelling. A FIFO queue suits strict arrival order, and a stack suits undo.'}
  ]
});
