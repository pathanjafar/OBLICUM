// Pyodide 0.27.7, loaded from the local project only when a learner runs Python.
importScripts('vendor/pyodide/pyodide.js');
self.onmessage = async ({data}) => {
  try {
    const runtime=await loadPyodide({indexURL:new URL('vendor/pyodide/',self.location.href).href});
    if(data.packages?.length)await runtime.loadPackage(data.packages);
    if(data.trace && data.tests===null){
      const response=await fetch('python-trace.py?v=1');
      if(!response.ok)throw new Error('Could not load the Python line recorder.');
      runtime.runPython(await response.text());
      runtime.globals.set('send_trace',payload=>self.postMessage({trace:JSON.parse(payload)}));
    }
    self.postMessage({ready:true});
    runtime.globals.set('request_json',JSON.stringify(data));
    const result=await runtime.runPythonAsync(`
import ast, contextlib, inspect, json, sys, traceback

class Output:
    encoding = "utf-8"
    def isatty(self):
        return False
    def __init__(self):
        self.text = ""
    def write(self, value):
        self.text += value[:max(0, 10000 - len(self.text))]
        return len(value)
    def flush(self):
        pass

def evaluate(node, env):
    return eval(compile(ast.Expression(node), "case.py", "eval"), env)

async def execute_code(tree, filename, env):
    value = eval(compile(tree, filename, "exec", flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT, dont_inherit=True), env)
    if inspect.isawaitable(value):
        await value

async def check_cases(source, env):
    messages, passed, total = [], 0, 0
    for node in ast.parse(source).body:
        if not isinstance(node, ast.Assert):
            await execute_code(ast.Module([node], []), "case.py", env)
            continue
        total += 1
        expr = node.test
        detail = ""
        try:
            if isinstance(expr, ast.Compare) and len(expr.ops)==1 and isinstance(expr.ops[0], ast.Eq):
                actual, expected = evaluate(expr.left, env), evaluate(expr.comparators[0], env)
                good = actual == expected
                if not good:
                    detail = f" · returned {actual!r}, expected {expected!r}"
            else:
                good = bool(evaluate(expr, env))
            passed += int(good)
        except Exception as error:
            good, detail = False, f" · {type(error).__name__}: {error}"
        messages.append(f"{'Passed' if good else 'Try again'} · {ast.unparse(expr)}{detail}")
    return f"{passed}/{total} cases passed\\n" + "\\n".join(messages), passed != total

async def run(request):
    stream, env = Output(), {"__name__": "__main__", "__lesson_source__": request["source"]}
    report, failed = "", False
    recorder = LessonTrace(send_trace, stream) if request.get("trace") and request["tests"] is None else None
    old_trace = sys.gettrace()
    try:
        with contextlib.redirect_stdout(stream), contextlib.redirect_stderr(stream):
            if recorder:
                sys.settrace(recorder.trace)
            await execute_code(request["source"], "lesson.py", env)
            if request["tests"] is None:
                await execute_code(request["sample"], "experiment.py", env)
            else:
                report, failed = await check_cases(request["tests"], env)
    except BaseException as error:
        report, failed = "".join(traceback.format_exception(type(error), error, error.__traceback__, limit=-3)), True
        if recorder and isinstance(error, SyntaxError) and error.filename in recorder.files:
            recorder.batch.append({"file": error.filename, "line": error.lineno or 1, "scope": "<module>",
                                   "event": "syntax", "detail": error.msg, "values": {}, "before": {}, "added": []})
    finally:
        if recorder:
            sys.settrace(old_trace)
            recorder.flush()
            recorder.pending.clear()
    return {"text": (stream.text + report).strip()[:16000] or "Finished with no output.", "failed": failed}

json.dumps(await run(json.loads(request_json)))
`);
    self.postMessage(JSON.parse(result));
  }catch(error){self.postMessage({text:String(error.message||error),failed:true});}
};
