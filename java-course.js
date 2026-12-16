// The Java track: lessons, gap exercises and the exercise panel.
// A browser cannot run Java, so nothing here pretends to. tools/record-java.mjs runs every example
// and every combination of gap choices with a real JDK and saves what happened in java-runs.js.
// After changing code in this file or in predict-java.js:  node tools/record-traces.mjs

const inMain = body => `public class Main {
  public static void main(String[] args) {
${body.split('\n').map(line => line && '    ' + line).join('\n')}
  }
}`;

const javaTrack = {
  slug: 'java',
  title: 'Java',
  description: 'The Java language from the first program to streams: types, classes, collections, exceptions and modern Java.',
  topics: [
    {
      title: 'Your first Java program', level: 1,
      parts: [
        { kind: 'what', text: 'A Java program is made of **classes**. Java starts at the method called `main`. `System.out.println` prints a line of text.\n\nYou write the program in `Main.java`. Then two commands run it:\n- `javac Main.java` **compiles** it. This checks the code and creates `Main.class`.\n- `java Main` runs that file on the **JVM**, the Java Virtual Machine.' },
        { kind: 'why', text: 'The compiler checks the whole program before it starts, so many mistakes never reach a user. The compiled file runs on Windows, macOS and Linux without changes.' },
        { kind: 'code', lang: 'java', text: inMain(`System.out.println("Hello, Asha");
System.out.print("Seats: ");       // print stays on the same line
System.out.println(3);`) },
        { kind: 'mistake', text: 'The file name must match the public class. `public class Main` has to be in `Main.java`, with the same capital letter.' }
      ],
      exercise: 'A program has a typing mistake in its last line. Does Java still print the first lines?',
      answer: 'No. The compiler checks the whole file first. With an error there is no Main.class, so nothing runs.'
    },
    {
      title: 'Variables and primitive types', level: 1,
      parts: [
        { kind: 'what', text: 'Every variable has a type, and the type never changes.\n- `int` holds whole numbers and `double` holds decimals.\n- `boolean` is `true` or `false`. `char` is one character in single quotes.\n- `String` holds text in double quotes.\n- `var` lets the compiler work out the type from the value.' },
        { kind: 'why', text: 'The compiler stops you from putting text where a number belongs. One rule surprises almost everyone: dividing two `int` values drops the decimals, so `7 / 2` is `3`.' },
        { kind: 'code', lang: 'java', text: inMain(`int seats = 7;
double price = 19.5;
boolean open = true;
char row = 'B';
var total = seats * price;           // the compiler chooses double

System.out.println(total);
System.out.println(seats / 2);       // two ints: the decimals are dropped
System.out.println(seats / 2.0);     // one double is enough to keep them`) },
        { kind: 'mistake', text: '`double` is not exact: `0.1 + 0.2` prints `0.30000000000000004`. Store money in cents as `long`, or use `BigDecimal`.' }
      ],
      exercise: 'Why does (double) (7 / 2) give 3.0 and not 3.5?',
      answer: 'The brackets divide first, with two ints, which gives 3. Only then is 3 turned into 3.0. Convert one number before dividing: (double) 7 / 2.'
    },
    {
      title: 'Strings and equals', level: 1,
      parts: [
        { kind: 'what', text: 'A `String` is an object that never changes. Methods such as `toUpperCase()` and `trim()` return a **new** string.\n\nCompare text with `a.equals(b)`. For objects, `==` asks a different question: are these two names for the same object?' },
        { kind: 'why', text: 'Using `==` for text is a classic Java bug. It often works in a small test and then fails with text that came from a file or a form.' },
        { kind: 'code', lang: 'java', text: inMain(`String name = "asha";
name.toUpperCase();                         // the new string is thrown away
System.out.println(name);
name = name.toUpperCase();                  // keep it
System.out.println(name);

String typed = new String("ASHA");          // same text, another object
System.out.println(name == typed);
System.out.println(name.equals(typed));`) },
        { kind: 'mistake', text: '`name.equals("Asha")` fails when `name` is `null`. `"Asha".equals(name)` is safe and gives `false`.' }
      ],
      exercise: 'A password check uses typed == saved and refuses the right password. Why?',
      answer: 'The two strings hold the same text but are different objects, so == is false. equals compares the text.'
    },
    {
      title: 'if and switch', level: 1,
      parts: [
        { kind: 'what', text: '`if` runs a block when a condition is `true`. Java checks an `else if` chain from top to bottom and takes the first match.\n\n`switch` compares one value with several cases. With arrows (`->`) it runs only the matching case and can return a value.' },
        { kind: 'why', text: 'Order matters in a chain: put the highest limit first. The older switch with colons continues into the next case unless you write `break`, so prefer arrows.' },
        { kind: 'code', lang: 'java', text: inMain(`int score = 72;
if (score >= 80) {
  System.out.println("Hot");
} else if (score >= 50) {
  System.out.println("Warm");
} else {
  System.out.println("Cold");
}

String plan = "team";
int seats = switch (plan) {
  case "solo" -> 1;
  case "team" -> 10;
  default -> 0;
};
System.out.println(seats);`) },
        { kind: 'mistake', text: 'A condition must be a `boolean`. `if (score = 80)` does not compile in Java, because it assigns a number.' }
      ],
      exercise: 'A chain first tests score >= 50 and then score >= 80. What does a score of 90 get?',
      answer: 'The result for 50. It is the first true test, so the test for 80 is never reached.'
    },
    {
      title: 'for and while loops', level: 1,
      parts: [
        { kind: 'what', text: 'A `for` loop keeps its start, its test and its step on one line. A `while` loop only has a test.\n- `break` leaves the loop.\n- `continue` goes straight to the next round.' },
        { kind: 'why', text: 'Use `for` when you know how often to repeat. Use `while` when you wait for something to change. If the step never makes the test false, the loop runs forever.' },
        { kind: 'code', lang: 'java', text: inMain(`int total = 0;
for (int day = 1; day <= 3; day++) {
  total += day * 10;
}
System.out.println(total);

int left = 3;
while (left > 0) {
  System.out.println("Seats left: " + left);
  left--;
}`) },
        { kind: 'mistake', text: 'A semicolon right after the brackets, as in `for (...);`, is an empty loop body. The block below it then runs once.' }
      ],
      exercise: 'How many times does for (int i = 0; i <= 3; i++) run its body?',
      answer: 'Four times, for 0, 1, 2 and 3. With i < 3 it runs three times.'
    },
    {
      title: 'Arrays in Java', level: 1,
      parts: [
        { kind: 'what', text: 'An array holds a fixed number of values of one type. The first position is `0` and the last is `length - 1`. A new array starts filled with `0`, `false` or `null`.' },
        { kind: 'why', text: 'Arrays are fast and simple, but they cannot grow. When the number of items changes, use a `List`. Asking for a position that does not exist stops the program with an `ArrayIndexOutOfBoundsException`.' },
        { kind: 'code', lang: 'java', text: 'import java.util.Arrays;\n\n' + inMain(`int[] calls = {4, 9, 2};
calls[1] = 10;
System.out.println(calls[0] + " first, " + calls.length + " in total");

int[] week = new int[5];
System.out.println(Arrays.toString(week));

for (int count : calls) {            // one value at a time
  System.out.println(count);
}`) },
        { kind: 'mistake', text: 'Printing an array directly shows something like `[I@1b6d3586`. Use `Arrays.toString(array)`.' }
      ],
      exercise: 'An array has length 4. Which position holds the last value?',
      answer: 'Position 3. Counting starts at 0, so the last position is length - 1.'
    },
    {
      title: 'Methods and parameters', level: 1,
      parts: [
        { kind: 'what', text: 'A method has a return type, a name and parameters with types. `void` means that it returns nothing.\n\nJava always passes a **copy**. For a number, that is a copy of the number. For an object or an array, it is a copy of the arrow that points to it, so both sides see the same object.' },
        { kind: 'why', text: 'This tells you which changes the caller can see. A method can change the contents of an array it was given, but it cannot change the caller\'s number.' },
        { kind: 'code', lang: 'java', text: `public class Main {
  static int withFee(int price) {
    return price + 3;
  }

  static void addBonus(int[] scores) {
    scores[0] += 10;                 // changes the caller's array
  }

  public static void main(String[] args) {
    int price = 20;
    int total = withFee(price);
    System.out.println(price + " becomes " + total);

    int[] scores = {50, 60};
    addBonus(scores);
    System.out.println(scores[0]);
  }
}` },
        { kind: 'mistake', text: 'A method that promises an `int` must return one on every path. If one branch of an `if` has no `return`, the code does not compile.' }
      ],
      exercise: 'A method sets its parameter n to 0. What happens to the variable the caller passed in?',
      answer: 'Nothing. The method changed its own copy of the number.'
    },
    {
      title: 'Classes and objects', level: 2,
      parts: [
        { kind: 'what', text: 'A **class** describes what something has and can do. An **object** is one such thing, made with `new`. The **constructor** fills its fields.\n- `this` is the object the method was called on.\n- A `static` field belongs to the class, so all objects share it.' },
        { kind: 'why', text: 'Data and the code that works on it stay in one place. Each object has its own fields, so changing one lead does not touch another.' },
        { kind: 'code', lang: 'java', text: `class Lead {
  static int made = 0;               // one number for all leads
  String name;
  int score;

  Lead(String name, int score) {
    this.name = name;                // this.name is the field
    this.score = score;
    made++;
  }

  void raise(int points) {
    score += points;
  }
}

public class Main {
  public static void main(String[] args) {
    Lead asha = new Lead("Asha", 70);
    Lead omar = new Lead("Omar", 40);
    asha.raise(5);
    System.out.println(asha.score + " and " + omar.score);
    System.out.println(Lead.made + " leads");
  }
}` },
        { kind: 'mistake', text: 'As soon as you write a constructor with parameters, the empty one is gone. `new Lead()` then no longer compiles.' }
      ],
      exercise: 'Two counters share one number by accident. Which word in the class is the likely cause?',
      answer: 'static on the field. It makes one value for the whole class. Without it, every object has its own.'
    },
    {
      title: 'private fields and getters', level: 2,
      parts: [
        { kind: 'what', text: 'A `private` field can only be used inside its own class. Other code goes through methods, and those methods can refuse a bad value. This is called **encapsulation**.\n\n`final` means that the name cannot be pointed at something else. The object it points to can still change.' },
        { kind: 'why', text: 'If the balance can only change in `deposit` and `withdraw`, there are only two places to look when it is wrong. You can also change how it is stored without breaking other code.' },
        { kind: 'code', lang: 'java', text: `class Account {
  private int balance;

  void deposit(int amount) {
    if (amount <= 0) {
      System.out.println("Refused: " + amount);
      return;
    }
    balance += amount;
  }

  int getBalance() {
    return balance;
  }
}

public class Main {
  public static void main(String[] args) {
    Account account = new Account();
    account.deposit(100);
    account.deposit(-500);
    System.out.println(account.getBalance());
  }
}` },
        { kind: 'mistake', text: 'A getter and a setter for every field protects nothing. Offer methods that say what happens, such as `deposit`.' }
      ],
      exercise: 'A class has a private list and returns it from a getter. How can other code still change the list?',
      answer: 'It gets the same list object and can call add on it. Return List.copyOf(list) to hand out a copy that cannot be changed.'
    },
    {
      title: 'List, Set and Map', level: 2,
      parts: [
        { kind: 'what', text: 'Collections grow as you add to them.\n- A `List` keeps the order and allows the same value twice.\n- A `Set` keeps each value once.\n- A `Map` finds a value by its key.\n\nThe type in angle brackets says what goes inside: `List<String>`. Use `Integer` there instead of `int`.' },
        { kind: 'why', text: 'The right collection removes code. A `Set` drops duplicates without a loop, and a `Map` finds a lead by its id without searching.' },
        { kind: 'code', lang: 'java', text: 'import java.util.*;\n\n' + inMain(`List<String> calls = new ArrayList<>();
calls.add("Asha");
calls.add("Omar");
calls.add("Asha");

Set<String> people = new HashSet<>(calls);

Map<String, Integer> count = new HashMap<>();
for (String name : calls) {
  count.put(name, count.getOrDefault(name, 0) + 1);
}

System.out.println(calls.size() + " calls, " + people.size() + " people");
System.out.println("Asha: " + count.get("Asha"));`) },
        { kind: 'mistake', text: '`List.of(...)` makes a list that cannot change. `add` on it throws an `UnsupportedOperationException`. Use `new ArrayList<>(List.of(...))` when it has to grow.' }
      ],
      exercise: 'You have 10,000 email addresses and want each one once. Which collection fits?',
      answer: 'A Set. It ignores a value that is already there. Use LinkedHashSet if the order matters as well.'
    },
    {
      title: 'Exceptions and try', level: 2,
      parts: [
        { kind: 'what', text: 'When something goes wrong, Java throws an **exception**. The method stops, and the exception travels up to the callers until a `catch` takes it.\n- `finally` runs in every case.\n- **Checked** exceptions, such as `IOException`, must be caught or announced with `throws`. The compiler insists.\n- **Unchecked** ones, such as `IllegalArgumentException`, need no announcement. They usually point to a bug.' },
        { kind: 'why', text: 'The problem can be handled where you know what to do about it. The error message and its line numbers stay together until then.' },
        { kind: 'code', lang: 'java', text: `public class Main {
  static int parse(String text) {
    try {
      return Integer.parseInt(text);
    } catch (NumberFormatException e) {
      System.out.println("Not a number: " + text);
      return 0;
    } finally {
      System.out.println("Checked " + text);
    }
  }

  public static void main(String[] args) {
    System.out.println(parse("12") + parse("x"));
  }
}` },
        { kind: 'mistake', text: 'An empty `catch` block hides the problem. At least log the exception. For files and connections, write `try (var in = ...)`, which closes them for you.' }
      ],
      exercise: 'A method throws an exception and has no catch. What happens next?',
      answer: 'The method stops at once and its caller gets the exception. If nobody catches it, the program ends and prints the error with its line numbers.'
    },
    {
      title: 'Inheritance and overriding', level: 2,
      parts: [
        { kind: 'what', text: 'With `extends`, a class takes over the fields and methods of another class. It can **override** a method with its own version. `super` reaches the original.\n\nWhich version runs depends on the object, not on the type of the variable. This is called **polymorphism**.' },
        { kind: 'why', text: 'Code can work with the general type and still get the right behavior. The loop below never asks what kind of message it has.' },
        { kind: 'code', lang: 'java', text: `class Message {
  String text;
  Message(String text) { this.text = text; }
  String format() { return text; }
}

class Urgent extends Message {
  Urgent(String text) { super(text); }       // run the parent's constructor first

  @Override
  String format() { return "! " + super.format(); }
}

public class Main {
  public static void main(String[] args) {
    Message[] inbox = { new Message("See you at 5"), new Urgent("Call now") };
    for (Message message : inbox) {
      System.out.println(message.format());
    }
  }
}` },
        { kind: 'mistake', text: 'Leaving out `@Override`. With it, the compiler tells you when the name or the parameters do not match. Without it, you get a second method that nobody calls.' }
      ],
      exercise: 'Animal pet = new Dog(); Both classes have sound(). Which version does pet.sound() run?',
      answer: 'The one in Dog. The object decides. The variable type only decides which methods you are allowed to call.'
    },
    {
      title: 'Interfaces in Java', level: 2,
      parts: [
        { kind: 'what', text: 'An **interface** lists methods without saying how they work. A class that `implements` it promises to provide them. The compiler checks that promise.\n\nA class can extend only one class, but it can implement several interfaces. A `default` method brings its own code along.' },
        { kind: 'why', text: 'Code that only knows `Sender` works with email today and with another service tomorrow. In a test you can pass in a simple stand-in.' },
        { kind: 'code', lang: 'java', text: `import java.util.List;

interface Sender {
  void send(String text);
}

class Email implements Sender {
  public void send(String text) { System.out.println("Email: " + text); }
}

class Sms implements Sender {
  public void send(String text) { System.out.println("SMS: " + text); }
}

public class Main {
  public static void main(String[] args) {
    List<Sender> senders = List.of(new Email(), new Sms());
    for (Sender sender : senders) {
      sender.send("Class at 5");
    }
  }
}` },
        { kind: 'mistake', text: 'Methods of an interface are public. If the class leaves out the word `public`, the code does not compile.' }
      ],
      exercise: 'When do you choose an interface instead of a parent class?',
      answer: 'When classes can do the same thing but share no data or code. A class can also have several interfaces, but only one parent.'
    },
    {
      title: 'Records and enums', level: 3,
      parts: [
        { kind: 'what', text: 'A **record** is a class that only holds data. One line gives you the constructor, a method to read each field, `equals` and a readable `toString`. Its fields cannot change.\n\nAn **enum** is a type with a fixed list of values, such as `NEW`, `CALLED` and `WON`.' },
        { kind: 'why', text: 'A status stored as text can be misspelled. With an enum the compiler refuses a wrong name, and a `switch` without a `default` has to cover every value.' },
        { kind: 'code', lang: 'java', text: `enum Status { NEW, CALLED, WON }

record Lead(String name, Status status) {}

public class Main {
  public static void main(String[] args) {
    Lead first = new Lead("Asha", Status.NEW);
    Lead second = new Lead("Asha", Status.NEW);
    System.out.println(first);
    System.out.println(first.equals(second));

    Lead won = new Lead(first.name(), Status.WON);     // a changed copy
    System.out.println(won.status());
  }
}` },
        { kind: 'mistake', text: 'The method is called `name()`, not `getName()`. If a field is a list, the list itself can still change, so store `List.copyOf(list)`.' }
      ],
      exercise: 'Two records hold the same values. What do == and equals say?',
      answer: '== is false, because they are two objects. equals is true, because a record compares the values.'
    },
    {
      title: 'null and Optional', level: 3,
      parts: [
        { kind: 'what', text: '`null` means that there is no object. Calling a method on it throws a `NullPointerException`.\n\n`Optional<String>` is a box that holds a string or is empty. A method that returns one says openly: there may be no result.\n- `orElse(x)` gives the value or `x`.\n- `map(...)` changes the value if there is one.\n- `ifPresent(...)` runs code only if there is one.' },
        { kind: 'why', text: 'You cannot use the value by accident. The caller has to decide what happens when it is missing, and the compiler shows where.' },
        { kind: 'code', lang: 'java', text: `import java.util.Optional;

public class Main {
  static Optional<String> phoneOf(String name) {
    if (name.equals("Asha")) return Optional.of("555-0100");
    return Optional.empty();
  }

  public static void main(String[] args) {
    System.out.println(phoneOf("Asha").orElse("no phone"));
    System.out.println(phoneOf("Omar").orElse("no phone"));

    String note = null;
    System.out.println(note == null ? "no note" : note.trim());
  }
}` },
        { kind: 'mistake', text: '`Optional.get()` without a check only swaps one exception for another. Use `orElse` or `orElseThrow`. Never return `null` from a method that promises an `Optional`.' }
      ],
      exercise: 'A method looks up a user who may not exist. What should it return?',
      answer: 'An Optional<User>. The type tells the caller that the user may be missing. With null, that is easy to overlook.'
    },
    {
      title: 'Lambdas and streams', level: 3,
      parts: [
        { kind: 'what', text: 'A **lambda** is a short function you can pass along: `n -> n * 2`.\n\nA **stream** sends the items of a collection through steps:\n- `filter` keeps some items and `map` changes each one.\n- The last step asks for a result, such as `toList()`, `count()` or `sum()`.\n\nNothing runs until that last step. The original collection stays as it was.' },
        { kind: 'why', text: 'The code says what you want: the long names, in capitals, sorted. A loop for this needs an extra list, a condition and a sort call.' },
        { kind: 'code', lang: 'java', text: 'import java.util.List;\n\n' + inMain(`List<String> names = List.of("Omar", "Asha", "Al");

List<String> result = names.stream()
    .filter(name -> name.length() > 2)
    .map(name -> name.toUpperCase())
    .sorted()
    .toList();

System.out.println(result);
System.out.println(names);              // still the same

int total = List.of(3, 4, 5).stream().mapToInt(n -> n).sum();
System.out.println(total);`) },
        { kind: 'mistake', text: 'Changing an outside variable inside a lambda does not compile. Let the stream produce the result with `sum()`, `count()` or `toList()`.' }
      ],
      exercise: 'You call filter and map on a stream, but never toList or count. What happens?',
      answer: 'Nothing. These steps only describe the work. It starts when the last step asks for a result.'
    }
  ]
};
// Java sits next to Python, the other language that is not tied to the browser.
roadmapContent.splice(roadmapContent.findIndex(track => track.slug === 'python') + 1, 0, javaTrack);

// {{0}} is a gap. The first option is what the learner starts with. right holds the correct option of each gap.
// An exercise is solved when the recorded run prints exactly what the right choices print.
const javaExercises = {
  'Your first Java program': {
    task: 'Complete the program so that Java can find its starting point and print Ready.',
    code: `public class Main {
  public static void {{0}}(String[] args) {
    System.out.println("Ready"){{1}}
  }
}`,
    gaps: [['start', 'Main', 'main'], ['', ';']], right: [2, 1],
    hint: 'Java looks for one exact name, in small letters. Every statement ends with a semicolon.'
  },
  'Variables and primitive types': {
    task: 'Two people share 15 tickets. Print the exact average, 7.5.',
    code: inMain(`int total = 15;
int people = 2;
{{0}} average = {{1}};
System.out.println(average);`),
    gaps: [['int', 'double'], ['total / people', '(double) (total / people)', '(double) total / people']], right: [1, 2],
    hint: 'The variable must be able to hold decimals. One of the two numbers must become a double before the division.'
  },
  'Strings and equals': {
    task: 'Someone typed " Yes " with spaces around it. Remove the spaces and compare the text, so that the program prints Confirmed.',
    code: inMain(`String answer = " Yes ";
{{0}}
if ({{1}}) {
  System.out.println("Confirmed");
} else {
  System.out.println("Not confirmed: [" + answer + "]");
}`),
    gaps: [['answer.trim();', 'answer = answer.trim();'], ['answer == "Yes"', 'answer.equals("yes")', 'answer.equals("Yes")']], right: [1, 2],
    hint: 'trim() returns a new string, so store it. equals compares the text and also looks at capital letters.'
  },
  'if and switch': {
    task: 'Scores from 80 are Hot and scores from 50 are Warm. Everything else is Cold. Get the limits right for 49, 50 and 80.',
    code: inMain(`int[] scores = {49, 50, 80};
for (int score : scores) {
  String label = "Cold";
  if ({{0}}) label = "Hot";
  {{1}} if (score >= 50) label = "Warm";
  System.out.println(score + " " + label);
}`),
    gaps: [['score > 80', 'score = 80', 'score >= 80'], ['', 'else']], right: [2, 1],
    hint: '80 itself belongs to Hot. Without else, the second if also runs for 80 and replaces the label.'
  },
  'for and while loops': {
    task: 'Count down: print 3, 2, 1 and then Go.',
    code: inMain(`for (int n = 3; {{0}}; {{1}}) {
  System.out.println(n);
}
System.out.println("Go");`),
    gaps: [['n >= 0', 'n > 0', 'n < 0'], ['n++', 'n--']], right: [1, 1],
    hint: 'n has to get smaller. The loop should stop before it prints 0.'
  },
  'Arrays in Java': {
    task: 'Find the highest score. Look at every position, but not past the end.',
    code: inMain(`int[] scores = {40, 70, 90};
int best = scores[0];
for (int i = 1; {{0}}; i++) {
  if ({{1}}) best = scores[i];
}
System.out.println(best);`),
    gaps: [['i <= scores.length', 'i < scores.length - 1', 'i < scores.length'], ['scores[i] < best', 'scores[i] > best']], right: [2, 1],
    hint: 'The last position is length - 1. Replace best only when you find something higher.'
  },
  'Methods and parameters': {
    task: 'area must hand its result back, so that main can double it and print 24.',
    code: `public class Main {
  static {{0}} area(int width, int height) {
    {{1}}
  }

  public static void main(String[] args) {
    int size = area(3, 4);
    System.out.println(size * 2);
  }
}`,
    gaps: [['void', 'String', 'int'], ['System.out.println(width * height);', 'return width * height;']], right: [2, 1],
    hint: 'main stores the result in an int, so area must return one. Printing a value is not the same as returning it.'
  },
  'Classes and objects': {
    task: 'Each counter must keep its own number. The program should print 2 and 1.',
    code: `class Counter {
  {{0}}

  void add() {
    {{1}}
  }
}

public class Main {
  public static void main(String[] args) {
    Counter first = new Counter();
    Counter second = new Counter();
    first.add();
    first.add();
    second.add();
    System.out.println(first.count + " and " + second.count);
  }
}`,
    gaps: [['static int count = 0;', 'int count = 0;'], ['int count = 1;', 'count++;']], right: [1, 1],
    hint: 'static shares one number between all counters. A variable declared inside add() disappears when add() ends.'
  },
  'private fields and getters': {
    task: 'The balance starts at 100. Only the last withdrawal is allowed, so the program should print 70.',
    code: `class Account {
  {{0}} balance = 100;

  void withdraw(int amount) {
    if ({{1}}) {
      balance -= amount;
    }
  }

  int getBalance() {
    return balance;
  }
}

public class Main {
  public static void main(String[] args) {
    Account account = new Account();
    account.withdraw(500);
    account.withdraw(-20);
    account.withdraw(30);
    System.out.println(account.getBalance());
  }
}`,
    gaps: [['private final int', 'private int'], ['amount > 0', 'amount <= balance', 'amount > 0 && amount <= balance']], right: [1, 2],
    hint: 'The balance has to change, so it cannot be final. Refuse negative amounts and amounts above the balance.'
  },
  'List, Set and Map': {
    task: 'Two deliveries of pens arrive: 2 and then 3. The map should hold one entry with 5 pens.',
    code: 'import java.util.*;\n\n' + inMain(`Map<{{0}}> stock = new HashMap<>();
stock.put("pen", 2);
stock.put("pen", {{1}});
System.out.println(stock);`),
    gaps: [['String, int', 'String, Integer'], ['3', 'stock.get("pen") + 3']], right: [1, 1],
    hint: 'Collections hold objects, so use Integer. put replaces the old value, so add the new pens to what is there.'
  },
  'Exceptions and try': {
    task: 'book must refuse 0 seats with an exception, and main must catch it.',
    code: `public class Main {
  static void book(int seats) {
    if (seats < 1) {{0}} new IllegalArgumentException("Need a seat");
    System.out.println("Booked " + seats);
  }

  public static void main(String[] args) {
    try {
      book(2);
      book(0);
    } catch ({{1}} e) {
      System.out.println("Refused: " + e.getMessage());
    }
  }
}`,
    gaps: [['return', 'throw'], ['NullPointerException', 'IllegalArgumentException']], right: [1, 1],
    hint: 'throw sends an exception on its way. A catch only takes the type it names, or a more special one.'
  },
  'Inheritance and overriding': {
    task: 'A manager earns 50 more than other staff. Override pay so that the program prints 150.',
    code: `class Staff {
  int pay() { return 100; }
}

class Manager {{0}} Staff {
  @Override
  int {{1}} { return {{2}} + 50; }
}

public class Main {
  public static void main(String[] args) {
    Staff staff = new Manager();
    System.out.println(staff.pay());
  }
}`,
    gaps: [['implements', 'extends'], ['Pay()', 'pay()'], ['pay()', 'super.pay()']], right: [1, 1, 1],
    hint: 'A class extends a class. The name must match exactly. pay() would call itself again and again, but super.pay() calls the version in Staff.'
  },
  'Interfaces in Java': {
    task: 'Let Half keep the promise of Discount. The program should print 40.',
    code: `interface Discount {
  int apply(int price);
}

class Half implements Discount {
  {{0}} apply(int price) { return price / 2; }
}

public class Main {
  public static void main(String[] args) {
    Discount discount = new {{1}}();
    System.out.println(discount.apply(80));
  }
}`,
    gaps: [['int', 'private int', 'public int'], ['Discount', 'Half']], right: [2, 1],
    hint: 'Methods of an interface are public, and the class must keep them public. You can only create an object of a class that has the code.'
  },
  'Records and enums': {
    task: 'Cover every plan in the switch and read the name from the record. The program should print Asha 10.',
    code: `enum Plan { FREE, TEAM }

record Account(String name, Plan plan) {}

public class Main {
  static int seats(Plan plan) {
    return switch (plan) {
      case FREE -> 1;
      {{0}}
    };
  }

  public static void main(String[] args) {
    Account account = new Account("Asha", Plan.TEAM);
    System.out.println({{1}} + " " + seats(account.plan()));
  }
}`,
    gaps: [['', 'case TEAM -> 10;', 'case "TEAM" -> 10;'], ['account.getName()', 'account.name()']], right: [1, 1],
    hint: 'The compiler wants a result for every value of the enum. A record names its methods exactly like its fields.'
  },
  'null and Optional': {
    task: 'Omar has no score yet. Print 0 for him, without an exception.',
    code: `import java.util.*;

public class Main {
  static Optional<Integer> scoreOf(String name) {
    Map<String, Integer> scores = Map.of("Asha", 90);
    return {{0}}(scores.get(name));
  }

  public static void main(String[] args) {
    int score = scoreOf("Omar"){{1}};
    System.out.println(score);
  }
}`,
    gaps: [['Optional.of', 'Optional.ofNullable'], ['.get()', '.orElse(0)']], right: [1, 1],
    hint: 'get returns null for a missing key, and Optional.of does not accept null. Give the caller a value for the empty case.'
  },
  'Lambdas and streams': {
    task: 'Add up the prices of 10 and more. The program should print 35.',
    code: 'import java.util.List;\n\n' + inMain(`List<Integer> prices = List.of(10, 25, 5);
int total = prices.stream()
    .filter({{0}})
    .mapToInt(price -> price)
    .{{1}};
System.out.println(total);`),
    gaps: [['price > 10', 'price -> price > 10', 'price -> price >= 10'], ['count()', 'sum()']], right: [2, 1],
    hint: 'filter needs a lambda: a name, an arrow and a condition. count() tells you how many items there are, sum() adds them.'
  }
};

function javaFill(exercise, picks) {
  return exercise.code.replace(/\{\{(\d)\}\}/g, (_, gap) => exercise.gaps[gap][picks[gap]]);
}

// Every possible set of choices, as a list of option numbers.
function javaPicks(exercise) {
  return exercise.gaps.reduce((rows, options) => rows.flatMap(row => options.map((_, i) => [...row, i])), [[]]);
}

function javaLab(title) {
  const exercise = javaExercises[title];
  if (!exercise) return null;
  return {
    language: 'Java', title, task: exercise.task, hint: exercise.hint,
    starter: javaFill(exercise, exercise.gaps.map(() => 0)), solution: javaFill(exercise, exercise.right)
  };
}

function javaRunText(run) {
  if (run.error) return 'The compiler stops here:\n' + run.error;
  return [run.out, run.crash, run.stopped && 'Stopped after 2 seconds. The loop never ends.'].filter(Boolean).join('\n') || 'The program ran and printed nothing.';
}

function javaLabMarkup(lab) {
  const exercise = javaExercises[lab.title];
  const parts = exercise.code.split(/\{\{(\d)\}\}/).map((part, i) => i % 2
    ? `<select data-java-gap="${part}" aria-label="Gap ${Number(part) + 1}">${exercise.gaps[part].map((option, n) => `<option value="${n}">${escapeHtml(option || '(nothing)')}</option>`).join('')}</select>`
    : escapeHtml(part));
  return `<section class="road-reading lab java-lab" data-java-lab="${escapeHtml(lab.title)}"><h3>Java exercise</h3><p>${escapeHtml(lab.task)}</p>
    <p class="java-goal">It should print:</p><pre>${escapeHtml(javaRuns.exercises[lab.title].runs[exercise.right.join('')].out)}</pre>
    <div class="java-code" role="group" aria-label="Main.java with gaps to fill">${parts.join('')}</div>
    <div class="actions"><button type="button" class="primary" id="lab-run">Run</button></div>
    <pre id="lab-log" role="status" aria-live="polite"></pre>
    <p class="java-note">Java does not run in a browser. Every choice was run in advance with Java ${escapeHtml(javaRuns.version)}, and you see the recorded result.</p>
    <details><summary>Worked solution</summary><pre>${escapeHtml(lab.solution)}</pre></details></section>`;
}

function bindJavaLab(lab, key, options = {}) {
  const signal = options.signal;
  const panel = document.querySelector('.java-lab'), exercise = javaExercises[lab.title];
  if (!panel || signal?.aborted) return;
  const gaps = [...panel.querySelectorAll('[data-java-gap]')], out = panel.querySelector('#lab-log');
  const picks = () => gaps.map(gap => Number(gap.value));
  // The draft is the whole program, like in the other labs, so Review can compare it with the solution.
  let saved = lab.starter;
  try { saved = localStorage.getItem(key + '.lab') ?? saved; } catch {}
  const start = javaPicks(exercise).find(row => javaFill(exercise, row) === saved) || exercise.gaps.map(() => 0);
  gaps.forEach((gap, i) => {
    gap.value = String(start[i]);
    gap.addEventListener('change', () => {
      out.textContent = '';
      try { localStorage.setItem(key + '.lab', javaFill(exercise, picks())); } catch {}
    }, signal ? { signal } : undefined);
  });
  panel.querySelector('#lab-run').addEventListener('click', () => {
    const { runs } = javaRuns.exercises[lab.title], run = runs[picks().join('')];
    out.textContent = javaRunText(run) + '\n\n' + (javaRunText(run) === runs[exercise.right.join('')].out ? 'Correct.' : 'Not yet. Change a gap and run it again.');
  }, signal ? { signal } : undefined);
}
