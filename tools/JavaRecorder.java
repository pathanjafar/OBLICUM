import com.sun.jdi.*;
import com.sun.jdi.connect.*;
import com.sun.jdi.event.*;
import com.sun.jdi.request.*;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;

/**
 * Runs a compiled Main class under the Java debugger and writes down what every line did.
 * record-java.mjs calls it:  java JavaRecorder.java <folder with Main.java and its classes>
 * It prints JSON with the same steps that record_python.py produces.
 */
public class JavaRecorder {
  static final int MAX_STEPS = 80;
  static List<String> source;
  static VirtualMachine vm;
  static ThreadReference thread;
  static final StringBuffer printed = new StringBuffer();
  static int shown = 0;

  static final List<Object> steps = new ArrayList<>();
  static final Map<Long, Integer> ids = new HashMap<>();
  /** The line that is still running in each method call, by depth. */
  static final TreeMap<Integer, Integer> running = new TreeMap<>();
  static int lastDepth = 0;

  public static void main(String[] args) throws Exception {
    Path folder = Path.of(args[0]);
    source = Files.readAllLines(folder.resolve("Main.java"));
    LaunchingConnector connector = Bootstrap.virtualMachineManager().defaultConnector();
    Map<String, Connector.Argument> options = connector.defaultArguments();
    options.get("main").setValue("Main");
    options.get("options").setValue("-cp \"" + folder + "\" -Dstdout.encoding=UTF-8");
    vm = connector.launch(options);
    Thread reader = new Thread(() -> collect(vm.process().getInputStream()));
    reader.start();

    EventRequestManager requests = vm.eventRequestManager();
    ClassPrepareRequest prepared = requests.createClassPrepareRequest();
    prepared.addClassFilter("Main");
    prepared.enable();
    for (boolean alive = true; alive; ) {
      EventSet events = vm.eventQueue().remove();
      for (Event event : events) {
        if (event instanceof ClassPrepareEvent e) {
          Method main = e.referenceType().methodsByName("main").get(0);
          requests.createBreakpointRequest(main.location()).enable();
        } else if (event instanceof BreakpointEvent e) {
          e.request().disable();
          thread = e.thread();
          watch(requests);
          stepped(e.location());
        } else if (event instanceof StepEvent e) {
          stepped(e.location());
        } else if (event instanceof MethodExitEvent e) {
          left(e);
        } else if (event instanceof ExceptionEvent e) {
          thrown(e);
        } else if (event instanceof VMDeathEvent || event instanceof VMDisconnectEvent) {
          alive = false;
        }
      }
      if (alive) events.resume();
    }
    try { vm.resume(); } catch (VMDisconnectedException ignored) { }
    reader.join(2000);
    Map<String, Object> result = new LinkedHashMap<>();
    result.put("steps", steps);
    result.put("out", printed.toString().lines().toList());
    System.out.write(json(result).getBytes(StandardCharsets.UTF_8));
    System.out.flush();
  }

  static void collect(InputStream in) {
    try {
      byte[] buffer = new byte[4096];
      for (int n; (n = in.read(buffer)) > 0; ) printed.append(new String(buffer, 0, n, StandardCharsets.UTF_8));
    } catch (Exception ignored) { }
  }

  static void watch(EventRequestManager requests) {
    StepRequest step = requests.createStepRequest(thread, StepRequest.STEP_LINE, StepRequest.STEP_INTO);
    MethodExitRequest exit = requests.createMethodExitRequest();
    for (String library : List.of("java.*", "javax.*", "jdk.*", "sun.*", "com.sun.*")) {
      step.addClassExclusionFilter(library);
      exit.addClassExclusionFilter(library);
    }
    exit.addThreadFilter(thread);
    step.enable();
    exit.enable();
    ExceptionRequest exception = requests.createExceptionRequest(null, true, true);
    exception.addThreadFilter(thread);
    exception.enable();
  }

  // --- Events ---------------------------------------------------------------

  static void stepped(Location at) throws Exception {
    if (isHidden(at.method())) return;
    List<StackFrame> frames = frames();
    if (frames == null) return;
    int depth = frames.size(), line = at.lineNumber();
    if (depth > lastDepth) {
      if (depth > 1) entered(frames, at);
      running.put(depth, line);
    } else {
      running.tailMap(depth, false).clear();
      Integer before = running.get(depth);
      // Coming back from a call lands in the middle of the line that made it.
      boolean sameLine = depth < lastDepth && before != null && before == line;
      if (!sameLine) {
        if (before != null) add(before, "line", null, null);
        running.put(depth, line);
      }
    }
    lastDepth = depth;
  }

  static void entered(List<StackFrame> frames, Location at) throws Exception {
    Method method = at.method();
    List<Object> given = new ArrayList<>();
    for (LocalVariable argument : method.arguments()) given.add(argument.name());
    int line = at.lineNumber();
    String name = method.isConstructor() ? simple(method.declaringType().name()) : method.name();
    // Point at the line with the name of the method, not at the first statement inside it.
    if (!name.startsWith("lambda$")) while (line > 1 && !source.get(line - 1).contains(name + "(")) line--;
    add(line, "enter", label(method), given);
  }

  static void left(MethodExitEvent event) throws Exception {
    if (isHidden(event.method())) return;
    List<StackFrame> frames = frames();
    if (frames == null) return;
    int depth = frames.size();
    Integer line = running.remove(depth);
    if (line != null) {
      boolean call = depth > 1 && !event.method().isConstructor();
      Value value = event.returnValue();
      if (!call) add(line, "line", null, null);
      else add(line, "return", value instanceof VoidValue ? "undefined" : oneLine(value), null);
    }
    lastDepth = depth - 1;
  }

  static void thrown(ExceptionEvent event) throws Exception {
    // Java also uses exceptions inside its own library. Those are not the learner's business.
    if (event.catchLocation() != null && isLibrary(event.catchLocation().declaringType().name())) return;
    List<StackFrame> frames = frames();
    if (frames == null || frames.isEmpty()) return;
    Integer line = running.remove(frames.size());
    if (line != null) add(line, "raise", text(event.exception()), null);
  }

  /** The calls of the learner's own code, outermost first. null while a class is being set up. */
  static List<StackFrame> frames() throws Exception {
    List<StackFrame> own = new ArrayList<>();
    for (StackFrame frame : thread.frames()) {
      Method method = frame.location().method();
      if (isLibrary(method.declaringType().name())) continue;
      if (method.name().equals("<clinit>")) return null;
      if (!isHidden(method)) own.add(0, frame);
    }
    return own;
  }

  static boolean isLibrary(String name) {
    return name.matches("(java|javax|jdk|sun|com\\.sun)\\..*") || name.contains("$$Lambda");
  }

  /** Code the compiler wrote itself, such as the constructor of a record or a class without one. */
  static boolean isHidden(Method method) {
    if (method.isBridge() || method.name().equals("<clinit>")) return true;
    if (method.isSynthetic() && !method.name().startsWith("lambda$")) return true;
    int line = method.location() == null ? -1 : method.location().lineNumber();
    return line < 1 || source.get(line - 1).strip().matches("(public |final |static |abstract )*(record|enum|class|interface) .*\\{?\\}?")
        && !source.get(line - 1).contains(method.name() + "(");
  }

  static String label(Method method) {
    String type = simple(method.declaringType().name());
    if (method.name().startsWith("lambda$")) return "lambda";
    if (method.isConstructor()) return type;
    return type.equals("Main") ? method.name() : type + "." + method.name();
  }

  static String simple(String name) {
    return name.substring(Math.max(name.lastIndexOf('.'), name.lastIndexOf('$')) + 1);
  }

  // --- Snapshots ------------------------------------------------------------

  static void add(int line, String event, String value, List<Object> given) throws Exception {
    if (steps.size() >= MAX_STEPS) return;
    // Read every variable first: calling a method in the program makes the frames invalid.
    List<Object[]> calls = new ArrayList<>();
    for (StackFrame frame : frames()) {
      List<Object[]> names = new ArrayList<>();
      ObjectReference self = frame.thisObject();
      Method method = frame.location().method();
      if (self != null) names.add(new Object[] {"this", self});
      for (LocalVariable variable : frame.visibleVariables()) {
        if (!(variable.name().equals("args") && method.name().equals("main"))) names.add(new Object[] {variable.name(), frame.getValue(variable)});
      }
      calls.add(new Object[] {label(method), names});
    }
    Map<String, Object> heap = new LinkedHashMap<>();
    List<Object> stack = new ArrayList<>();
    for (Object[] call : calls) {
      List<Object> names = new ArrayList<>();
      for (Object[] name : (List<Object[]>) call[1]) names.add(List.of(name[0], describe((Value) name[1], heap, 0)));
      stack.add(List.of(call[0], names));
    }
    if (line <= source.size() && source.get(line - 1).contains("System.out")) Thread.sleep(40);
    String all = printed.toString();
    Map<String, Object> step = new LinkedHashMap<>();
    step.put("line", line);
    step.put("event", event);
    step.put("value", value);
    step.put("stack", stack);
    step.put("heap", heap);
    step.put("out", all.substring(shown));
    if (given != null) step.put("given", given);
    shown = all.length();
    steps.add(step);
  }

  static Object describe(Value value, Map<String, Object> heap, int depth) throws Exception {
    String text = text(value);
    if (text != null) return text;
    ObjectReference object = (ObjectReference) value;
    int id = ids.computeIfAbsent(object.uniqueID(), key -> ids.size() + 1);
    if (depth > 3) return "an object";
    if (heap.containsKey("" + id)) return Map.of("r", id);
    heap.put("" + id, "");
    ClassType type = object.referenceType() instanceof ClassType c ? c : null;
    List<Object> items = new ArrayList<>();
    String name;
    if (object instanceof ArrayReference array) {
      name = "array";
      for (Value item : array.getValues()) items.add(describe(item, heap, depth + 1));
    } else if (is(type, "java.util.Map")) {
      name = "map";
      for (Value entry : list(call(object, "entrySet", "()Ljava/util/Set;"))) {
        ObjectReference pair = (ObjectReference) entry;
        items.add(List.of(describe(call(pair, "getKey", "()Ljava/lang/Object;"), heap, depth + 1), describe(call(pair, "getValue", "()Ljava/lang/Object;"), heap, depth + 1)));
      }
    } else if (is(type, "java.util.Collection")) {
      name = is(type, "java.util.Set") ? "set" : "list";
      for (Value item : list(object)) items.add(describe(item, heap, depth + 1));
    } else {
      name = simple(type.name());
      for (Field field : type.allFields()) {
        if (!field.isStatic() && !field.isSynthetic()) items.add(List.of(field.name(), describe(object.getValue(field), heap, depth + 1)));
      }
    }
    if (items.size() > 8) items = new ArrayList<>(items.subList(0, 8)) {{ add("…"); }};
    heap.put("" + id, List.of(name, items));
    return Map.of("r", id);
  }

  /** Values that fit on one line. null means: draw it as a box. */
  static String text(Value value) throws Exception {
    if (value == null) return "null";
    if (value instanceof CharValue c) return "'" + c.value() + "'";
    if (value instanceof PrimitiveValue) return value.toString();
    if (value instanceof StringReference s) {
      String text = s.value();
      return '"' + (text.length() > 58 ? text.substring(0, 57) + "…" : text) + '"';
    }
    if (value instanceof ArrayReference) return null;
    ObjectReference object = (ObjectReference) value;
    ClassType type = (ClassType) object.referenceType();
    if (type.name().contains("$$Lambda")) return "a lambda";
    if (type.name().matches("java\\.lang\\.(Integer|Long|Double|Boolean|Character)")) return text(object.getValue(type.fieldByName("value")));
    if (is(type, "java.lang.Throwable")) {
      Value message = call(object, "getMessage", "()Ljava/lang/String;");
      return simple(type.name()) + (message == null ? "" : ": " + ((StringReference) message).value());
    }
    if (type.isEnum()) return ((StringReference) object.getValue(type.fieldByName("name"))).value();
    if (is(type, "java.util.Map") || is(type, "java.util.Collection")) return null;
    if (isLibrary(type.name())) return "a " + simple(type.name());
    return type.allFields().stream().anyMatch(f -> !f.isStatic()) ? null : "a " + simple(type.name());
  }

  static String oneLine(Value value) throws Exception {
    String text = text(value);
    if (text != null) return text;
    return value instanceof ArrayReference ? "an array" : is((ClassType) value.type(), "java.util.Collection") ? "the list" : "the " + simple(value.type().name());
  }

  static boolean is(ClassType type, String name) {
    for (ClassType t = type; t != null; t = t.superclass()) if (t.name().equals(name)) return true;
    return type != null && type.allInterfaces().stream().anyMatch(i -> i.name().equals(name));
  }

  static List<Value> list(Value collection) throws Exception {
    return ((ArrayReference) call((ObjectReference) collection, "toArray", "()[Ljava/lang/Object;")).getValues();
  }

  static Value call(ObjectReference object, String name, String signature) throws Exception {
    Method method = ((ClassType) object.referenceType()).concreteMethodByName(name, signature);
    if (method == null) method = object.referenceType().methodsByName(name, signature).get(0);
    return object.invokeMethod(thread, method, List.of(), ObjectReference.INVOKE_SINGLE_THREADED);
  }

  // --- JSON -----------------------------------------------------------------

  static String json(Object value) {
    if (value == null) return "null";
    if (value instanceof Number) return value.toString();
    if (value instanceof Map<?, ?> map) {
      StringJoiner out = new StringJoiner(",", "{", "}");
      map.forEach((key, item) -> out.add(json(String.valueOf(key)) + ":" + json(item)));
      return out.toString();
    }
    if (value instanceof List<?> list) {
      StringJoiner out = new StringJoiner(",", "[", "]");
      list.forEach(item -> out.add(json(item)));
      return out.toString();
    }
    StringBuilder out = new StringBuilder("\"");
    for (char c : value.toString().toCharArray()) {
      if (c == '"' || c == '\\') out.append('\\').append(c);
      else if (c < 32) out.append(String.format("\\u%04x", (int) c));
      else out.append(c);
    }
    return out.append('"').toString();
  }
}
