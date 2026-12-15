// Marked questions and scenes for the TypeScript courses. Same shape as predict-questions.js.
// types: the recorder asks the real TypeScript compiler (strict mode) what it knows.
//   steps: [line, names whose type to show, sentence]. A compiler error on that line is added by itself.
// errors: the lines where the compiler must report an error. The tests check them.
predictQuestion('typescript','What TypeScript is and why',{
  code:`function total(price: number, qty: number) {
  return price * qty;
}
const saved = JSON.parse('{"price": "499"}');
const sum = total(saved.price, 2);`,
  ask:'price is text in the saved data. Does the compiler report it?',
  answers:['Yes, on the call to total','Yes, on the JSON.parse line','No, because JSON.parse returns any'],correct:2,errors:[],
  why:['It would for total("499", 2). Here it has no idea what saved.price is.',
    'The compiler does not read the text inside the string. It only sees that the result is any.',
    'any switches checking off, so the mistake gets through. Data from outside has to be checked while the program runs.'],
  types:[[1,['price','qty'],'Both parameters must be numbers.'],
    [4,['saved'],'JSON.parse returns any. The compiler stops checking this value here.'],
    [5,['sum'],'saved.price is any too, so the call is accepted. No error, although the data is text.']]
});
predictQuestion('typescript','Basic types',{
  code:`let a: any = 5;
let b: unknown = 5;
a.toUpperCase();
b.toUpperCase();`,
  ask:'Which line does the compiler reject?',
  answers:['Line 3','Line 4','Both lines'],correct:1,errors:[4],
  why:['any accepts everything. This line compiles and then fails when it runs.',
    'unknown means "could be anything, so check first". any means "do not check".',
    'Both would crash when run, but only unknown makes the compiler stop you.'],
  types:[[1,['a'],'any turns checking off for a.'],[2,['b'],'unknown keeps checking on. You must find out what b is before you use it.'],
    [3,['a'],'The compiler lets this through. It would crash when the program runs.'],[4,['b'],'The compiler stops you here, before anything runs.']]
});
predictQuestion('typescript','Interfaces and type aliases',{
  code:`interface Lead {
  id: number;
  name: string;
}
const row = { id: 1, name: "Asha", city: "Pune" };
const first: Lead = row;
const second: Lead = { id: 1, name: "Asha", city: "Pune" };`,
  ask:'Lead has no city. Which line is an error?',
  answers:['Line 6','Both lines','Line 7'],correct:2,errors:[7],
  why:['row has everything a Lead needs, so it fits. Extra fields on an existing object are fine.',
    'Only the object written in place is checked for extra fields.',
    'When you write the object right there, an unknown field is probably a typo, so the compiler reports it.'],
  types:[[5,['row'],'row has a city as well.'],[6,['first'],'row has an id and a name, so it can be used as a Lead.'],[7,['second'],'Written in place, the extra city is reported as a likely mistake.']]
});
predictQuestion('typescript','Union, literal and optional types',{
  code:`type Status = "NEW" | "CALLED";
let typed = "CALLED";
const fixed = "CALLED";
const one: Status = typed;
const two: Status = fixed;`,
  ask:'Both variables hold "CALLED". Which line is an error?',
  answers:['Line 4','Line 5','Neither line'],correct:0,errors:[4],
  why:['typed is a let, so it could become any text later. Its type is string, which is too wide for Status.',
    'A const never changes, so its type is exactly "CALLED", and that is allowed.',
    'The compiler looks at the type, not at the value the variable holds right now.'],
  types:[[2,['typed'],'let can be changed later, so the type is string.'],[3,['fixed'],'const cannot change, so the type is this one text.'],
    [4,['one','typed'],'Any string might be "lost" or "hello". That does not fit Status.'],[5,['two','fixed'],'"CALLED" is one of the two allowed values.']]
});
predictQuestion('typescript','Enums',{
  code:`enum Level { Low, High }
enum Kind { Free = "FREE", Paid = "PAID" }
console.log(Level.High);
console.log(Kind.Paid);`,
  ask:'What do the two lines print?',
  answers:['1, PAID','High, PAID','High, Paid'],correct:0,prints:['1','PAID'],errors:[],
  why:['Without values, an enum counts 0, 1, 2. In a log, "PAID" tells you far more than 1.',
    'Kind is right. Level has no values written, so TypeScript numbers them from 0.',
    'The names exist only in your code. What gets printed is the value behind the name.'],
  types:[[1,[],'No values given, so Low is 0 and High is 1.'],[2,[],'These members have text values.'],[3,[],'Prints 1. In a log you would have to look up what that means.'],[4,[],'Prints PAID, which explains itself.']]
});
predictQuestion('typescript','Typing functions',{
  code:`type OnSave = (id: number, name: string) => void;

const a: OnSave = (id) => console.log(id);
const b: OnSave = (id: number, name: string, city: string) => {};`,
  ask:'OnSave passes two arguments. Which function is not allowed?',
  answers:['b, because it expects a third argument','a, because it ignores name','Both, because neither takes exactly two'],correct:0,errors:[4],
  why:['Nobody will pass a city, so it would always be undefined. The compiler reports that.',
    'Ignoring an argument is harmless. You do it whenever you write items.map(x => …).',
    'Taking fewer is fine. Only asking for more than you will get is a problem.'],
  types:[[1,['OnSave'],'A function that gets an id and a name.'],[3,['a','id'],'a uses only the id. The name is passed and ignored, which is safe.'],[4,['b'],'b expects a third argument that will never arrive.']]
});
predictQuestion('typescript','Generics',{
  code:`function first<T>(items: T[]): T | undefined {
  return items[0];
}
const score = first([80, 95]);
const doubled = score * 2;`,
  ask:'What does the compiler say about the last line?',
  answers:['Error, because score could be undefined','It is fine, because score is a number','Error, because T is not known'],correct:0,errors:[5],
  why:['first([]) has nothing to return. The return type says so, and you have to handle it.',
    'Almost. T is number, but the function says it may also return undefined.',
    'The compiler works T out from the argument. An array of numbers makes T a number.'],
  types:[[1,['items'],'T is a placeholder. It is filled in at each call.'],[4,['score'],'The argument is number[], so T is number. The result can still be undefined.'],[5,['score','doubled'],'You cannot multiply undefined. Check score first, or use score ?? 0.']]
});
predictQuestion('typescript','Narrowing',{
  code:`function label(x: string | number | null) {
  if (!x) return "none";
  if (typeof x === "number") return x.toFixed(1);
  return x.toUpperCase();
}
console.log(label(0));`,
  ask:'x may be null, so the first line guards against it. What does label(0) print?',
  answers:['none','0.0','null'],correct:0,prints:['none'],errors:[],
  why:['0 counts as false, so !x is true and the function returns early. The types are right, but the logic is not.',
    'That needs x === null in the first test. !x also catches 0 and the empty text.',
    'null is never passed here, and the function only returns text.'],
  types:[[1,['x'],'Three possible types at the start.'],[3,['x@1'],'!x removed null. But it also sent 0 and "" away, and the type cannot show that.'],[4,['x'],'The number case has returned, so only string is left.'],[6,[],'label(0) stops at the first test and prints none. Use x === null to keep 0.']]
});
predictQuestion('typescript','Utility types',{
  code:`interface Lead {
  id: number;
  name: string;
  phone: string;
}
type Change = Partial<Omit<Lead, "id">>;
const a: Change = {};
const b: Change = { name: "Asha" };
const c: Change = { id: 2 };`,
  ask:'Which line is an error?',
  answers:['Line 9, because id was removed','Line 8, because phone is missing','Line 7, because it is empty'],correct:0,errors:[9],
  why:['Omit takes id away before Partial is applied. An update can no longer change the id.',
    'With Partial you may leave out any field you are not changing.',
    'Partial makes every field optional, so even an empty object fits.'],
  types:[[6,['Change'],'Omit removes id. Partial then makes the rest optional.'],[7,['a'],'Nothing is required, so this is fine.'],[8,['b'],'Changing only the name is fine.'],[9,['c'],'id does not exist in Change, so the compiler stops you.']]
});
predictQuestion('typescript','Decorators',{
  code:`function log(target: Function, context: ClassDecoratorContext) {
  console.log("decorating " + context.name);
}

@log
class Lead {
  constructor() { console.log("creating"); }
}
console.log("ready");`,
  ask:'No Lead is created. What prints?',
  answers:['decorating Lead, ready','ready','decorating Lead, creating, ready'],correct:0,prints:['decorating Lead','ready'],errors:[],
  why:['A framework uses this moment to note down routes and settings, before any object exists.',
    'The decorator is a function call. It runs when the class is defined.',
    'The constructor runs only for new Lead(), and nobody calls that.'],
  types:[[1,['target'],'A decorator is a function that receives the class and some facts about it.'],[5,[],'@log runs as soon as the class is defined. Prints decorating Lead.'],[7,[],'The constructor waits for new Lead(). It does not run.'],[9,[],'Prints ready.']]
});
predictQuestion('typescript','tsconfig and strict mode',{
  code:`const leads = ["Asha", "Ravi"];
const found = leads.find(name => name.startsWith("Z"));
console.log(found.length);`,
  ask:'What changes when you switch "strict" from false to true?',
  answers:['The compiler reports line 3','The program stops crashing','The compiler reports line 2'],correct:0,errors:[3],
  why:['find may return undefined. Without strict the compiler keeps quiet, and the program crashes instead.',
    'strict changes what is reported, not how the program runs. You still have to fix the line.',
    'Calling find is fine. Using the result without a check is the problem.'],
  types:[[1,['leads'],'A list of text.'],[2,['found'],'strict shows the truth: there may be no match.'],[3,['found'],'Reading length of undefined would crash, so the compiler stops you here. Use found?.length.']]
});
predictQuestion('typescript','Mapped and conditional types',{
  code:`type ElementOf<T> = T extends (infer U)[] ? U : never;

type A = ElementOf<string[]>;
type B = ElementOf<number>;`,
  ask:'What are A and B?',
  answers:['string and number','string[] and number','string and never'],correct:2,errors:[],
  why:['A is right. For number the test fails, and the type says never in that case.',
    'infer U picks out what is inside the array. The brackets are left behind.',
    'string[] matches the pattern, so U is string. number is not an array, so it takes the other branch.'],
  types:[[1,['ElementOf'],'Read it as a question: is T an array? If it is, call the element U.'],[3,['A'],'string[] is an array, and its elements are string.'],[4,['B'],'number is not an array. never means there is no such type.']]
});
predictQuestion('typescript','Template literal types',{
  code:`type Entity = "lead" | "batch";
type Action = "create" | "delete";
type Permission = \`\${Entity}:\${Action}\`;

const a: Permission = "batch:create";
const b: Permission = "create:batch";`,
  ask:'How many texts does Permission allow, and does b fit?',
  answers:['2 texts, and b fits','4 texts, and b fits','4 texts, and b does not fit'],correct:2,errors:[6],
  why:['Every entity is combined with every action, which makes 2 × 2.',
    'The count is right. The order inside the pattern matters too: entity first, then action.',
    'The pattern gives four exact texts. "create:batch" is not one of them.'],
  types:[[1,['Entity'],'Two entities.'],[2,['Action'],'Two actions.'],[3,['Permission'],'Every combination, always entity first.'],[5,['a'],'This is one of the four.'],[6,['b'],'The parts are the wrong way round, so it is not on the list.']]
});
predictQuestion('typescript','Declaration files',{
  code:`declare function sendSms(to: string): void;

sendSms("555-0100");`,
  ask:'sendSms is declared here but not written anywhere. What happens?',
  answers:['It compiles, then fails when it runs','The compiler reports line 3','It compiles, and the call does nothing'],correct:0,errors:[],
  why:['A declaration only describes. Without real code behind it you get: sendSms is not defined.',
    'declare tells the compiler to trust you. It believes the function exists.',
    'declare produces no JavaScript at all, not even an empty function.'],
  types:[[1,['sendSms'],'declare is a promise to the compiler: this function exists somewhere else.'],[3,['sendSms'],'The call matches the promise, so there is no error.'],[0,[],'The JavaScript that comes out contains only the call. Running it fails with "sendSms is not defined".']]
});
predictQuestion('typescript','Runtime validation with zod',{
  code:`const Lead = z.object({
  name: z.string(),
  score: z.number(),
});
const result = Lead.safeParse({ name: "Asha", score: "80" });
console.log(result.success);`,
  ask:'score arrives as the text "80". What happens?',
  answers:['It prints true, because "80" becomes 80','It throws an error','It prints false'],correct:2,
  why:['zod does not convert unless you ask for it with z.coerce.number().',
    'parse throws. safeParse always returns a result you can check.',
    'safeParse reports the problem in result.error and leaves the decision to you.'],
  scene:{title:'Check data at the door',nodes:['Request','Schema','Your code'],frames:[
    {n:5,say:'The data comes from outside. TypeScript has never seen it.',m:['Request','Schema','name: "Asha", score: "80"']},
    {n:2,say:'name must be text, and it is.',m:['Schema','Schema','name ✓']},
    {n:3,say:'score must be a number. "80" is text, so this field fails.',m:['Schema','Schema','score: expected number','bad']},
    {n:5,say:'safeParse does not throw. It returns success: false and a list of problems.',m:['Schema','Your code','success: false']},
    {n:6,say:'Your code looks at success before it uses the data, and can answer with a clear message.',m:['Your code','Request','400: score must be a number'],o:['false']}]}
});

predictQuestion('course-typescript','Preserve types through a lookup',{
  code:`function byId(items: { id: string }[], id: string) {
  return items.find(item => item.id === id);
}
const courses = [{ id: "css", title: "Grid" }];
const found = byId(courses, "css");
console.log(found?.title);`,
  ask:'The object does have a title. What does the compiler say about the last line?',
  answers:['Nothing, because title exists','Error, because title is not in the returned type','Error, because found is never checked'],correct:1,errors:[6],
  why:['It exists in the data, but the function only promises to return something with an id.',
    'The parameter type forgets everything except id. A type parameter would remember the rest.',
    '?. already handles a missing result. The problem is the type of what was found.'],
  types:[[1,['items'],'The parameter only mentions id.'],[4,['courses'],'courses has an id and a title.'],[5,['found'],'The result is only known to have an id. title has been forgotten.'],[6,['found'],'The compiler cannot find title. Write byId<T extends { id: string }>(items: T[], …) to keep it.']]
});
predictQuestion('course-typescript','Validate data at a boundary',{
  code:`type Course = { title: string };
function isCourse(value: unknown): value is Course {
  return typeof value === "object";
}
const input: unknown = null;
if (isCourse(input)) {
  console.log(input.title);
}`,
  ask:'The guard checks for an object. What happens with null?',
  answers:['The if is skipped','It crashes on line 7','The compiler reports line 3'],correct:1,errors:[],
  why:['typeof null is "object", one of the oldest oddities in JavaScript. So the guard returns true.',
    'The guard lets null in, and null has no title. Check value !== null and the type of title too.',
    'The compiler trusts your guard completely. If the check is wrong, the types are wrong.'],
  types:[[5,['input'],'unknown: nothing is known about the value yet.'],[3,['value'],'typeof null is "object", so the guard returns true for null.'],[7,['input'],'The compiler now believes it is a Course. In reality it is null, and reading title crashes.']]
});

// Lessons that already had a marked question get a scene of the same code.
predictQuestion('course-typescript','Narrow a result before using it',{
  code:`type Result =
  | { ok: true; title: string }
  | { ok: false; message: string };

function label(result: Result) {
  if (result.ok === false) return result.message;
  return result.title.toUpperCase();
}`,errors:[],
  types:[[5,['result'],'Two shapes are possible. Only ok exists in both.'],[6,['result','message'],'ok is false, so it must be the shape with a message.'],[7,['result','title'],'The failure case has returned. Only the shape with a title is left.']]
});
predictQuestion('course-online-typescript','Narrow a value before using it',{
  code:`function label(value: string | number) {
  if (typeof value === "number") return value.toFixed(1);
  return value.toUpperCase();
}

console.log(label(3));
console.log(label("css"));`,errors:[],prints:['3.0','CSS'],
  types:[[1,['value'],'Two possible types. Only methods that both have are allowed here.'],[3,['value'],'Numbers have already returned, so only string is left and toUpperCase is safe.'],[6,[],'3 goes through the number branch. Prints 3.0.'],[7,[],'"css" reaches the last line. Prints CSS.']]
});
predictQuestion('course-online-typescript','Model optional and literal fields',{
  code:`type Lead = {
  name: string;
  status: "new" | "won" | "lost";
  phone?: string;
};

const lead: Lead = { name: "Mia", status: "won" };
console.log(lead.phone ?? "no phone");`,errors:[],prints:['no phone'],
  types:[[3,['status'],'Only these three texts are allowed.'],[4,['phone'],'The question mark adds undefined: the field may be missing.'],[7,['lead'],'phone is left out, which is allowed.'],[8,['phone'],'phone may be undefined, so ?? supplies a fallback. Prints no phone.']]
});
predictQuestion('course-online-typescript','Write a generic function',{
  code:`function first<T>(items: T[]): T | undefined {
  return items[0];
}

const title = first(["CSS", "TypeScript"]);
const count = first([3, 5]);
console.log(title?.toUpperCase(), count?.toFixed(0));`,errors:[],prints:['CSS 3'],
  types:[[1,['items'],'T stands for whatever type the caller passes.'],[5,['title'],'A list of text makes T a string.'],[6,['count'],'A list of numbers makes T a number. Same function, different type.'],[7,['title','count'],'Each result keeps the methods of its own type. Prints CSS 3.']]
});
