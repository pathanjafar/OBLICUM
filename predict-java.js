// Marked questions for Java. Same shape as predict-questions.js.
// tools/record-java.mjs runs each program with a real JDK, checks prints and records every line.
predictQuestion('java','Your first Java program',{
  code:inMain(`System.out.print("A");
System.out.println("B");
System.out.print("C");`),
  ask:'What appears? A comma in the answers means a new line.',
  answers:['AB, C','A, BC','ABC'],correct:0,prints:['AB','C'],
  why:['print writes A and stays on the line. println adds B and then starts a new line for C.',
    'println ends the line after its text, not before it.',
    'That would need print three times. println ends the line after B.']
});
predictQuestion('java','Variables and primitive types',{
  code:inMain(`int sum = 7;
int count = 2;
double average = sum / count;
System.out.println(average);`),
  ask:'average is a double. What is printed?',
  answers:['3.5','3.0','3'],correct:1,prints:['3.0'],
  why:['For this, one of the two numbers has to be a double before the division.',
    'sum / count divides two ints and gives 3. Storing it in a double turns it into 3.0.',
    'The value was dropped to 3, but average is a double, and a double is printed with a decimal point.']
});
predictQuestion('java','Strings and equals',{
  code:inMain(`String a = "hi";
String b = new String("hi");
System.out.println(a == b);
System.out.println(a.equals(b));`),
  ask:'Both strings hold the text hi. What is printed?',
  answers:['false, true','true, true','false, false'],correct:0,prints:['false','true'],
  why:['There are two objects, so == is false. Their text is the same, so equals is true.',
    '== does not look at the text. It asks whether both names point at one object.',
    'equals compares the text, and the text is the same.']
});
predictQuestion('java','if and switch',{
  code:inMain(`int day = 1;
switch (day) {
  case 1: System.out.println("Mon");
  case 2: System.out.println("Tue"); break;
  default: System.out.println("Other");
}`),
  ask:'This is the older switch with colons. What is printed for day 1?',
  answers:['Mon','Mon, Other','Mon, Tue'],correct:2,prints:['Mon','Tue'],
  why:['That needs a break after Mon, or the newer form with an arrow.',
    'The break after Tue leaves the switch, so default is not reached.',
    'Case 1 has no break, so Java simply continues with the next line, which belongs to case 2.']
});
predictQuestion('java','for and while loops',{
  code:inMain(`int sum = 0;
for (int i = 0; i < 3; i++) {
  if (i == 1) continue;
  sum += i;
}
System.out.println(sum);`),
  ask:'What is the sum at the end?',
  answers:['2','3','0'],correct:0,prints:['2'],
  why:['i is 0, 1 and 2. continue skips the addition for 1, so 0 + 2 is left.',
    'That is the sum without the continue line.',
    'continue only skips the rest of this round. With break the loop would end there, and the sum would be 0.']
});
predictQuestion('java','Arrays in Java',{
  code:inMain(`int[] a = {1, 2};
int[] b = a;
b[0] = 9;
System.out.println(a[0]);`),
  ask:'Only b was changed. What is a[0]?',
  answers:['1','9','An error'],correct:1,prints:['9'],
  why:['That needs a copy, for example int[] b = a.clone().',
    'b = a does not copy the array. It gives the same array a second name.',
    'Both names are valid and position 0 exists, so nothing goes wrong.']
});
predictQuestion('java','Methods and parameters',{
  code:`public class Main {
  static void reset(int n) {
    n = 0;
  }

  public static void main(String[] args) {
    int seats = 5;
    reset(seats);
    System.out.println(seats);
  }
}`,
  ask:'reset sets its parameter to 0. What is printed?',
  answers:['5','0','An error'],correct:0,prints:['5'],
  why:['reset works on its own copy of the number. The copy is gone when the method ends.',
    'For that, reset has to return 0 and the caller has to write seats = reset(seats).',
    'A method may change its parameters. The caller just does not see it.']
});
predictQuestion('java','Classes and objects',{
  code:`class Lead {
  String name;

  Lead(String name) {
    name = name;
  }
}

public class Main {
  public static void main(String[] args) {
    Lead lead = new Lead("Asha");
    System.out.println(lead.name);
  }
}`,
  ask:'Look closely at the constructor. What is printed?',
  answers:['Asha','An error','null'],correct:2,prints:['null'],
  why:['That needs this.name = name. this.name is the field, and name alone is the parameter.',
    'The code compiles. Some editors show a warning for this line.',
    'name = name gives the parameter its own value. The field is never set, so it keeps its start value, null.']
});
predictQuestion('java','private fields and getters',{
  code:`import java.util.*;

class Team {
  private final List<String> names = new ArrayList<>();

  List<String> getNames() { return names; }
  int size() { return names.size(); }
}

public class Main {
  public static void main(String[] args) {
    Team team = new Team();
    team.getNames().add("Asha");
    System.out.println(team.size());
  }
}`,
  ask:'names is private and final. What is printed?',
  answers:['0','1','An error'],correct:1,prints:['1'],
  why:['For this, getNames would have to return a copy, such as List.copyOf(names). Then add would fail.',
    'getNames hands out the real list. private protects the name, not the object, and final only stops you from pointing names at another list.',
    'Main never uses the field itself. It calls getNames, which is allowed.']
});
predictQuestion('java','List, Set and Map',{
  code:'import java.util.*;\n\n'+inMain(`List<Integer> numbers = new ArrayList<>(List.of(3, 2, 1));
numbers.remove(1);
System.out.println(numbers);`),
  ask:'What does remove(1) take out?',
  answers:['The 2, so [3, 1] is left','The 1, so [3, 2] is left','Nothing, [3, 2, 1] is left'],correct:0,prints:['[3, 1]'],shows:'The 2, so [3, 1] is left',
  why:['With an int, remove means the position. Position 1 holds the 2.',
    'To remove the value 1, write numbers.remove(Integer.valueOf(1)).',
    'This list was made with new ArrayList, so it can change. A list made only with List.of cannot.']
});
predictQuestion('java','Exceptions and try',{
  code:inMain(`int people = 0;
try {
  System.out.println("A");
  int share = 10 / people;
  System.out.println("B");
} catch (ArithmeticException e) {
  System.out.println("C");
} finally {
  System.out.println("D");
}`),
  ask:'Dividing by zero throws an exception. What is printed?',
  answers:['A, B, C, D','A, C','A, C, D'],correct:2,prints:['A','C','D'],
  why:['The exception leaves the try block at once. Java does not come back to print B.',
    'finally always runs, whether there was an exception or not.',
    'A is printed, the division fails, catch prints C, and finally runs at the end.']
});
predictQuestion('java','Inheritance and overriding',{
  code:`class Animal {
  String sound() { return "?"; }
}

class Dog extends Animal {
  @Override
  String sound() { return "Woof"; }
}

public class Main {
  public static void main(String[] args) {
    Animal pet = new Dog();
    System.out.println(pet.sound());
  }
}`,
  ask:'The variable has the type Animal. What is printed?',
  answers:['?','Woof','An error'],correct:1,prints:['Woof'],
  why:['The type of the variable does not choose the version. The object does.',
    'The object is a Dog, so Java runs the version in Dog.',
    'Every Dog is an Animal, so the assignment is fine.']
});
predictQuestion('java','Interfaces in Java',{
  code:`interface Greeter {
  String name();
  default String greet() { return "Hello " + name(); }
}

class Guest implements Greeter {
  public String name() { return "guest"; }
}

public class Main {
  public static void main(String[] args) {
    Greeter greeter = new Guest();
    System.out.println(greeter.greet());
  }
}`,
  ask:'Guest only has the method name(). What is printed?',
  answers:['Hello guest','Hello','An error, because Guest has no greet()'],correct:0,prints:['Hello guest'],
  why:['greet comes with the interface. It calls name(), and that runs the version in Guest.',
    'name() is called on the Guest object, so it returns a text.',
    'A default method brings its own code, so the class does not have to write it.']
});
predictQuestion('java','Records and enums',{
  code:`record Point(int x, int y) {}

public class Main {
  public static void main(String[] args) {
    Point a = new Point(1, 2);
    Point b = new Point(1, 2);
    System.out.println(a == b);
    System.out.println(a.equals(b));
  }
}`,
  ask:'Both points hold 1 and 2. What is printed?',
  answers:['true, true','false, false','false, true'],correct:2,prints:['false','true'],
  why:['new creates a separate object each time, so == is false.',
    'A normal class without its own equals would give this. A record compares its values.',
    'They are two objects with the same values. == compares the objects, and a record’s equals compares the values.']
});
predictQuestion('java','null and Optional',{
  code:'import java.util.*;\n\n'+inMain(`Map<String, Integer> scores = Map.of("Asha", 90);
Integer score = scores.get("Omar");
System.out.println(score);`),
  ask:'Omar is not in the map. What is printed?',
  answers:['0','null','An error'],correct:1,prints:['null'],
  why:['Java does not invent a number. getOrDefault("Omar", 0) gives you a 0.',
    'get returns null when the key is missing, and Integer is an object type, so it can hold null.',
    'It would fail with int score, because null cannot be turned into a number. Integer can hold null.']
});
predictQuestion('java','Lambdas and streams',{
  code:'import java.util.List;\n\n'+inMain(`List<Integer> numbers = List.of(1, 2, 3);
numbers.stream().map(n -> {
  System.out.println("saw " + n);
  return n * 2;
});
System.out.println("done");`),
  ask:'What is printed?',
  answers:['saw 1, saw 2, saw 3, done','done, saw 1, saw 2, saw 3','done'],correct:2,prints:['done'],
  why:['That happens when the stream ends with a step such as toList() or sum().',
    'A stream does not start later on its own. Without a last step it never starts.',
    'map only describes the work. No last step asks for a result, so the lambda is never called.']
});
