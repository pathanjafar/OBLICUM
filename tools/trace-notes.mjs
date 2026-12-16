// Sentences for lines where something happens that the variables do not show.
// Each entry is a line number in the snippet and what that line did.
export const traceNotes = {
  javascript: {
    'Functions': { 4: 'Calls total(2, 3).' },
    'Promises': { 1: 'The promise is already resolved. Its .then callbacks wait until the rest of the script has finished.' },
    'async and await': { 3: 'The waiting is over, so load() carries on from here.', 6: 'load() reached await and handed control back here.' },
    'The event loop': {
      1: 'Hands the timer to the browser. Its callback waits in the timer queue.',
      3: 'Puts this callback in the promise queue.',
      5: 'Puts this callback in the promise queue, behind the first one.'
    },
    'Debounce and throttle': { 4: 'Cancels the timer from the previous call, if there was one.', 11: 'All three calls are done. Only the last timer is still waiting.' },
    'Scope and closures': { 5: 'next is the inner function. It still has access to count.' }
  },
  java: {
    'Your first Java program': { 3: 'Writes A. The line stays open.', 4: 'Continues the same line and then ends it.', 5: 'Starts on a new line.' },
    'Variables and primitive types': { 5: '7 / 2 divides two ints and gives 3. Storing it in a double makes it 3.0.' },
    'Strings and equals': { 4: 'new makes a second object with the same text.', 5: '== compares the two objects.', 6: 'equals compares the text.' },
    'if and switch': { 5: 'Case 1 matches. It has no break, so Java goes on with the next line.', 6: 'This line belongs to case 2, but Java is already inside the switch. Then break ends it.' },
    'for and while loops': { 5: ['', 'i is 1, so continue skips the rest of this round.', ''] },
    'Arrays in Java': { 4: 'No copy is made. b is a second name for the same array.' },
    'Methods and parameters': { 9: 'The copy n is gone. seats never changed.' },
    'Classes and objects': { 5: 'name means the parameter on both sides, so it gets its own value again. The field this.name is still null.' },
    'List, Set and Map': { 6: '1 is an int, so it means position 1.' },
    'Exceptions and try': { 8: 'Java leaves the try block and jumps here. B is never printed.', 11: 'finally runs in every case.' },
    'Records and enums': { 7: 'a and b are two objects.', 8: 'The values are the same.' },
    'null and Optional': { 6: 'The key is missing, so get returns null.' },
    'Lambdas and streams': { 6: 'Describes what map should do. No last step asks for a result, so the lambda does not run.' }
  },
  python: {
    'Syntax refresh': { 2: 'Adds the lambda. It keeps the variable i, not the number i holds now.' },
    'Strings and f-strings': { 2: 'Builds \'Asha\' and throws it away. name still holds \'asha\'.' },
    'Files and with': { 4: 'Writes "first" to the file.', 7: 'Opens the file in "w" mode, which empties it, then writes "second".' },
    'Context managers': { 9: ['with has called __enter__(), so the door is open.', '__exit__() returned True, so the error stops here.'] },
    'Async with asyncio': { 7: 'load() does not start here. Calling it only makes a coroutine.', 9: 'await starts the coroutine and waits for it.' },
    'Decorators': { 5: ['Python runs the decorator as part of defining greet.', 'greet now names whatever the decorator returned.'] },
    'Databases with SQLAlchemy': {
      5: 'Creates the table.', 6: 'Adds a row inside an open transaction.', 4: ['Opens a connection.', 'The block ends without commit(), so the row is rolled back.'], 9: ['Opens a new connection.', 'Closes the connection.']
    },
    'Data work with pandas': { 7: 'Keeps the rows that match. Each one keeps its original index.' },
    'Concurrency: threads, processes and the GIL': { 9: 'map() returns results in the order you asked for them, not the order they finished.' }
  }
};
