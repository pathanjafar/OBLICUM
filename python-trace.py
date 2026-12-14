"""Bounded, line-by-line snapshots for the two editable playground files."""
import dis
import inspect
import itertools
import json
import sys
import types
from collections import deque


def preview_value(value, depth=0, seen=()):
    """Avoid calling learner-defined formatting or consuming iterators."""
    kind = type(value)
    name = type.__getattribute__(kind, "__name__")
    if value is None or kind is bool or kind is float or kind is complex:
        return repr(value)
    if kind is int:
        return repr(value) if value.bit_length() < 400 else f"<integer: {value.bit_length()} bits>"
    if kind is str or kind is bytes:
        return repr(value[:80]) + ("…" if len(value) > 80 else "")
    if kind is types.FunctionType:
        return f"<function {value.__name__}>"
    if kind is type:
        return f"<class {value.__name__}>"
    if kind is types.ModuleType:
        return f"<module {vars(value).get('__name__', '')}>"
    if id(value) in seen:
        return "↩"
    if depth >= 3:
        return f"<{name}>"

    def child(item):
        return preview_value(item, depth + 1, (*seen, id(value)))[:100]

    pandas = sys.modules.get("pandas")
    numpy = sys.modules.get("numpy")
    if pandas and kind is vars(pandas).get("DataFrame"):
        rows, columns = value.shape
        headings = ", ".join(child(k) for k in value.columns[:3])
        sample = [", ".join(child(value.iat[r, c]) for c in range(min(3, columns)))
                  for r in range(min(3, rows))]
        result = f"DataFrame({rows}×{columns}) [{headings}] " + " / ".join(sample)
    elif pandas and kind is vars(pandas).get("Series"):
        result = f"Series({len(value)}) [" + ", ".join(child(v) for v in value.iloc[:5]) + "]"
    elif numpy and kind is vars(numpy).get("ndarray"):
        result = f"array{value.shape} [" + ", ".join(child(v) for v in itertools.islice(value.flat, 5)) + "]"
    elif numpy and any(kind is vars(numpy).get(n) for n in
                       ("int8", "int16", "int32", "int64", "uint8", "uint16", "uint32", "uint64",
                        "float16", "float32", "float64", "bool_", "str_")):
        result = child(value.item())
    elif any(kind is t for t in (list, tuple, set, frozenset, deque, dict)):
        if kind is dict:
            items = [child(k) + ": " + child(v) for k, v in itertools.islice(value.items(), 6)]
            left, right = "{", "}"
        else:
            items = [child(v) for v in itertools.islice(value, 6)]
            left, right = {list: ("[", "]"), tuple: ("(", ")"), set: ("{", "}"),
                           frozenset: ("frozenset({", "})"), deque: ("deque([", "])")}[kind]
            if kind is set and not items:
                return "set()"
            if kind is tuple and len(items) == 1:
                right = ",)"
        if len(value) > 6:
            items.append("…")
        result = left + ", ".join(items) + right
    elif kind is range:
        result = repr(value)
    elif type.__getattribute__(kind, "__module__") == "__main__":
        descriptor = inspect.getattr_static(value, "__dict__", None)
        if type(descriptor) is types.GetSetDescriptorType:
            fields = descriptor.__get__(value)
            items = [str(k) + "=" + child(v) for k, v in itertools.islice(fields.items(), 4)
                     if type(k) is str]
            result = name + "(" + ", ".join(items) + ")"
        else:
            result = f"<{name}>"
    else:
        result = f"<{name}>"
    return result if len(result) <= 180 else result[:179] + "…"


class LessonTrace:
    files = {"lesson.py", "experiment.py"}
    limit = 300

    def __init__(self, send, stream):
        self.send = send
        self.stream = stream
        self.output_position = 0
        self.pending = {}
        self.batch = []
        self.count = 0
        self.truncated = False

    def flush(self):
        if self.batch or self.truncated:
            self.send(json.dumps({"frames": self.batch, "truncated": self.truncated}))
            self.batch = []

    def snapshot(self, frame):
        local = frame.f_locals
        names = (n for n in local if type(n) is str and not n.startswith("__"))
        values = {}
        def add(label, value):
            try:
                values[label] = preview_value(value)
            except Exception:
                values[label] = "<value unavailable>"
        for name in itertools.islice(names, 17):
            if len(values) == 16:
                values["…"] = "More variables in this scope"
                break
            add(name, local[name])
        if local is not frame.f_globals:
            for name in frame.f_code.co_names:
                if name not in local and name in frame.f_globals and not name.startswith("__") and len(values) < 16:
                    add("global " + name, frame.f_globals[name])
        return values

    def record(self, frame, line, before, after, event, detail=""):
        if self.count >= self.limit:
            self.truncated = True
            self.flush()
            self.pending.clear()
            sys.settrace(None)
            return
        printed = self.stream.text[self.output_position:]
        self.output_position = len(self.stream.text)
        self.batch.append({"file": frame.f_code.co_filename, "line": line,
                           "scope": frame.f_code.co_name, "event": event, "detail": detail,
                           "output": printed if len(printed) <= 400 else printed[:399] + "…",
                           "values": after, "before": {k: v for k, v in before.items() if after.get(k) != v},
                           "added": [k for k in after if k not in before]})
        self.count += 1
        if self.count == 1 or len(self.batch) >= 12:
            self.flush()

    def trace(self, frame, event, arg):
        if frame.f_code.co_filename not in self.files or self.truncated:
            return None
        if event == "call":
            if frame.f_code.co_name != "<module>":
                values = self.snapshot(frame)
                self.record(frame, max(1, frame.f_lineno), values, values, "enter")
            return self.trace
        if event not in ("line", "return", "exception"):
            return self.trace
        values = self.snapshot(frame)
        previous = self.pending.pop(frame, None)
        if previous:
            line, before = previous
            label, detail = "line", ""
            if event == "exception":
                label, detail = "exception", arg[0].__name__
            elif event == "return" and frame.f_code.co_name != "<module>":
                opcode = dis.opname[frame.f_code.co_code[frame.f_lasti]]
                label = "yield" if opcode.startswith("YIELD") else "return"
                detail = preview_value(arg)
            self.record(frame, line, before, values, label, detail)
        if event == "line" and not self.truncated:
            self.pending[frame] = (frame.f_lineno, values)
        return self.trace
