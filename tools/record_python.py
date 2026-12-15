"""Runs each snippet and writes down what every line did. Used by record-traces.mjs."""
import contextlib
import dis
import io
import json
import os
import sys
import tempfile
import types

FILE = "example.py"
MAX_STEPS = 60


# How an object without visible contents is named to a learner.
PLAIN = {
    "WindowsPath": "a file path", "PosixPath": "a file path", "TextIOWrapper": "an open file", "generator": "a paused generator",
    "coroutine": "a call that has not started", "function": "a function", "Engine": "a database engine", "Connection": "an open connection",
    "ThreadPoolExecutor": "a pool of threads", "type": "a class",
}


class Heap:
    """Gives each list, dict or object one id, so two names for the same thing can be shown as one box."""

    def __init__(self):
        self.ids, self.boxes, self.keep = {}, {}, []

    def value(self, v, depth=0):
        kind = type(v)
        if v is None or kind in (bool, int, float, str, bytes, range):
            text = repr(v)
            return text if len(text) <= 60 else text[:59] + "…"
        box = self.describe(v, kind)
        if not box or depth > 3:
            return f"class {v.__name__}" if isinstance(v, type) else PLAIN.get(kind.__name__, f"a {kind.__name__}")
        if id(v) not in self.ids:
            self.ids[id(v)] = len(self.ids) + 1
            self.keep.append(v)
        key = self.ids[id(v)]
        if str(key) not in self.boxes:
            self.boxes[str(key)] = None
            name, items = box
            self.boxes[str(key)] = [name, [
                [self.value(i[0], depth + 1), self.value(i[1], depth + 1)] if isinstance(i, Pair) else self.value(i, depth + 1)
                for i in items[:8]] + (["…"] if len(items) > 8 else [])]
        return {"r": key}

    @staticmethod
    def describe(v, kind):
        name = kind.__name__
        if kind is dict:
            return "dict", [Pair(p) for p in v.items()]
        if kind in (list, tuple, set, frozenset) or name == "deque":
            return name, list(v)
        if name == "DataFrame":
            return "table", [tuple(["", *map(str, v.columns)])] + [tuple([i, *row]) for i, row in zip(v.index, v.values.tolist())]
        if isinstance(v, type) and v.__module__ == "__main__":
            data = [(k, x) for k, x in vars(v).items() if not k.startswith("__") and not callable(x)]
            return ("class " + v.__name__, [Pair((Name(k), x)) for k, x in data]) if data else None
        if kind.__module__ == "__main__" and hasattr(v, "__dict__"):
            return name, [Pair((Name(k), x)) for k, x in vars(v).items()]
        return None


class Pair(tuple):
    pass


class Name(str):
    def __repr__(self):
        return str(self)


# Attribute names are shown without quotes.
_plain = Heap.value
def _value(self, v, depth=0):
    return str(v) if type(v) is Name else _plain(self, v, depth)
Heap.value = _value


class Recorder:
    def __init__(self, stream):
        self.stream, self.position, self.steps, self.pending, self.ids = stream, 0, [], {}, {}
        self.keep = []

    def snapshot(self, frame):
        heap = Heap()
        heap.ids, heap.keep = self.ids, self.keep
        stack, at = [], frame
        while at:
            if at.f_code.co_filename == FILE and not at.f_code.co_name.startswith("<") or at.f_code.co_name == "<module>" and at.f_code.co_filename == FILE:
                names = []
                for name, v in list(at.f_locals.items()):
                    if name.startswith("__") or name.startswith(".") or isinstance(v, (types.ModuleType, types.FunctionType, types.BuiltinFunctionType)):
                        continue
                    if isinstance(v, type) and not Heap.describe(v, type(v)):
                        continue
                    names.append([name, heap.value(v)])
                stack.insert(0, ["" if at.f_code.co_name == "<module>" else at.f_code.co_name, names])
            at = at.f_back
        return stack, heap.boxes

    def add(self, frame, line, event, value=None):
        if len(self.steps) >= MAX_STEPS:
            return
        stack, heap = self.snapshot(frame)
        text = self.stream.getvalue()
        out, self.position = text[self.position:], len(text)
        self.steps.append({"line": line, "event": event, "value": value, "stack": stack, "heap": heap, "out": out})

    def trace(self, frame, event, arg):
        if frame.f_code.co_filename != FILE or frame.f_code.co_name in ("<listcomp>", "<genexpr>", "<dictcomp>", "<setcomp>", "<lambda>"):
            return None
        module = frame.f_code.co_name == "<module>"
        # The body of a class statement is not a call the learner makes.
        if not module and not frame.f_code.co_flags & 1:
            return None
        if event == "call":
            if not module:
                self.add(frame, frame.f_lineno, "enter", frame.f_code.co_name)
            return self.trace
        previous = self.pending.pop(frame, None)
        if previous:
            if event == "exception":
                self.add(frame, previous, "raise", arg[0].__name__)
            elif event == "return" and not module:
                op = dis.opname[frame.f_code.co_code[frame.f_lasti]]
                heap = Heap()
                heap.ids, heap.keep = self.ids, self.keep
                shown = heap.value(arg)
                self.add(frame, previous, "yield" if op.startswith("YIELD") else "return", shown if isinstance(shown, str) else repr(arg)[:80] if type(arg).__repr__ is not object.__repr__ else PLAIN.get(type(arg).__name__, "an object"))
            else:
                self.add(frame, previous, "line")
        if event == "line":
            self.pending[frame] = frame.f_lineno
        return self.trace


def record(code):
    stream = io.StringIO()
    recorder = Recorder(stream)
    program = compile(code, FILE, "exec")
    with contextlib.redirect_stdout(stream):
        sys.settrace(recorder.trace)
        try:
            exec(program, {"__name__": "__main__"})
        finally:
            sys.settrace(None)
    return {"steps": recorder.steps, "out": stream.getvalue().splitlines()}


if __name__ == "__main__":
    jobs = json.load(sys.stdin)
    os.chdir(tempfile.mkdtemp())
    results = []
    for job in jobs:
        try:
            results.append(record(job))
        except Exception as error:
            results.append({"error": f"{type(error).__name__}: {error}"})
    print(json.dumps(results))
