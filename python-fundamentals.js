// Each exercise runs in a fresh virtual filesystem. Network and server lessons use local fixtures.
const pythonFundamentals = new Map();
function addPythonExercise(title,task,starter,solution,sample,tests,hint,packages=[]){
  pythonFundamentals.set(title,{language:'Python',title,task,starter,solution,sample,tests,hint,packages});
}
addPythonExercise('Syntax refresh','Classify scores as pass at 50 or above and retry below 50.',
  'def grade(score):\n    pass','def grade(score):\n    if score >= 50:\n        return "pass"\n    return "retry"',
  'print(grade(50))','assert grade(49) == "retry"\nassert grade(50) == "pass"','Include the boundary in the passing branch.');
addPythonExercise('Lists, dicts, tuples and sets','Return the sorted unique labels for a given ID. Missing IDs have no labels.',
  'def labels(records, key):\n    pass','def labels(records, key):\n    return sorted(set(records.get(key, [])))',
  'print(labels({7: ["new", "new", "active"]}, 7))','assert labels({1: ["b", "a", "b"]}, 1) == ["a", "b"]\nassert labels({}, 3) == []','Look up the ID, remove duplicates, then sort the values.');
addPythonExercise('Strings and f-strings','Format a named price to two decimal places.',
  'def price(name, amount):\n    pass','def price(name, amount):\n    return f"{name}: {amount:.2f}"',
  'print(price("Workshop", 9.5))','assert price("Tea", 2.5) == "Tea: 2.50"\nassert price("Trial", 0) == "Trial: 0.00"','Put the format specifier :.2f inside the braces.');
addPythonExercise('Files and with','Read a UTF-8 text file and return its nonempty, stripped lines.',
  'def read_names(path):\n    pass','def read_names(path):\n    with open(path, encoding="utf-8") as file:\n        return [line.strip() for line in file if line.strip()]',
  'from pathlib import Path\nPath("names.txt").write_text(" Ada \\n\\nNoor", encoding="utf-8")\nprint(read_names("names.txt"))',
  'from pathlib import Path\np = Path("names.txt")\np.write_text(" Zoe \\n\\nBo", encoding="utf-8")\nassert read_names(p) == ["Zoe", "Bo"]\np.write_text("")\nassert read_names(p) == []','Iterate inside the with block so the file is open while you read.');
addPythonExercise('Virtual environments and pip','Diagnose whether a Python process uses a virtual environment from its prefix and base_prefix.',
  'def isolated(prefix, base_prefix):\n    pass','def isolated(prefix, base_prefix):\n    return prefix != base_prefix',
  'print(isolated("/work/.venv", "/usr"))','assert isolated("/app/.venv", "/usr") is True\nassert isolated("/usr", "/usr") is False','An active virtual environment has its own prefix.');
addPythonExercise('Comprehensions','Keep positive scores and double them in one comprehension.',
  'def doubled(scores):\n    pass','def doubled(scores):\n    return [score * 2 for score in scores if score > 0]',
  'print(doubled([-1, 0, 3, 4]))','assert doubled([-2, 0, 5]) == [10]\nassert doubled([]) == []','Filter the original scores before emitting each result.');
addPythonExercise('Function arguments','Append a label, creating a fresh list when the caller omits it.',
  'def tag(name, tags=None):\n    pass','def tag(name, tags=None):\n    if tags is None:\n        tags = []\n    tags.append(name)\n    return tags',
  'print(tag("A"), tag("B"))','assert tag("A") == ["A"]\nassert tag("B") == ["B"]\nexisting = []\nassert tag("X", existing) is existing','Test for None explicitly so a caller-supplied empty list is reused.');
addPythonExercise('Classes and OOP','Create a Board whose add method updates only that instance.',
  'class Board:\n    def __init__(self):\n        pass\n\n    def add(self, name):\n        pass',
  'class Board:\n    def __init__(self):\n        self.names = []\n\n    def add(self, name):\n        self.names.append(name)',
  'board = Board()\nboard.add("Ada")\nprint(board.names)','a, b = Board(), Board()\na.add("A")\nassert a.names == ["A"]\nassert b.names == []','Initialize the mutable list on self in __init__.');
addPythonExercise('Exceptions','Parse a numeric string. Return None for malformed numeric text and let unrelated type errors propagate.',
  'def parse_id(text):\n    pass','def parse_id(text):\n    try:\n        return int(text)\n    except ValueError:\n        return None',
  'print(parse_id("007"), parse_id("seven"))','assert parse_id("07") == 7\nassert parse_id("unknown") is None\ntry:\n    parse_id([])\nexcept TypeError:\n    propagated = True\nelse:\n    propagated = False\nassert propagated','Catch ValueError around conversion. A TypeError has a different cause.');
addPythonExercise('Modules and packages','Guard the entry point so importing the module leaves its startup log empty.',
  'events = []\ndef main():\n    events.append("started")\n\n# Add the entry-point guard here.',
  'events = []\ndef main():\n    events.append("started")\n\nif __name__ == "__main__":\n    main()',
  'print(events)','from pathlib import Path\nimport runpy\np = Path("entry_fixture.py")\np.write_text(__lesson_source__)\nassert runpy.run_path(str(p), run_name="module")["events"] == []\nassert runpy.run_path(str(p), run_name="__main__")["events"] == ["started"]','__name__ is __main__ when the module is the entry point.');
addPythonExercise('Type hints','Annotate a string argument and integer result. Convert the argument inside the function.',
  'def read_score(value):\n    pass','def read_score(value: str) -> int:\n    return int(value)',
  'print(read_score("12"), read_score.__annotations__)','from typing import get_type_hints\nassert get_type_hints(read_score) == {"value": str, "return": int}\nassert read_score("12") == 12','Annotations describe the contract. int(value) performs the conversion.');
addPythonExercise('Calling APIs with requests','Prepare a GET request with a page query parameter. Inspect the prepared URL locally.',
  'import requests\n\ndef prepare_page(page):\n    pass','import requests\n\ndef prepare_page(page):\n    return requests.Request("GET", "https://example.test/leads", params={"page": page}).prepare()',
  'print(prepare_page(2).url)','assert prepare_page(2).method == "GET"\nassert prepare_page(3).url == "https://example.test/leads?page=3"','Pass query data via params when constructing the Request.',['requests']);
addPythonExercise('Testing with pytest','Write a parameterized pytest test of twice for zero and a negative number. Check cases runs pytest discovery on your file.',
  'import pytest\n\ndef twice(value):\n    return value * 2\n\n# Define a parametrized test here.',
  'import pytest\n\ndef twice(value):\n    return value * 2\n\n@pytest.mark.parametrize("value, expected", [(0, 0), (-3, -6)])\ndef test_twice(value, expected):\n    assert twice(value) == expected',
  'print(twice(-3))','from pathlib import Path\nimport pytest\np = Path("test_twice_lab.py")\np.write_text(__lesson_source__)\nclass Report:\n    def __init__(self): self.passed = 0\n    def pytest_runtest_logreport(self, report):\n        if report.when == "call" and report.passed: self.passed += 1\nreport = Report()\ncode = pytest.main(["-q", "-s", "--color=no", "-p", "no:cacheprovider", str(p)], plugins=[report])\nassert int(code) == 0\nassert report.passed >= 2','pytest discovers test_ functions. Each parameter set becomes a distinct test case.',['pytest']);
addPythonExercise('Data work with pandas','Sum sales per region and return a plain dictionary.',
  'import pandas as pd\n\ndef by_region(rows):\n    pass','import pandas as pd\n\ndef by_region(rows):\n    df = pd.DataFrame(rows, columns=["region", "sales"])\n    return df.groupby("region")["sales"].sum().to_dict()',
  'print(by_region([("East", 3), ("West", 2), ("East", 5)]))','assert by_region([("N", 2), ("S", 1), ("N", 4)]) == {"N": 6, "S": 1}\nassert by_region([]) == {}','Group by region before summing the sales column.',['pandas']);
addPythonExercise('Decorators','Write a decorator that doubles the wrapped function’s result and forwards its arguments.',
  'def double_result(fn):\n    pass','from functools import wraps\n\ndef double_result(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return 2 * fn(*args, **kwargs)\n    return wrapper',
  '@double_result\ndef add(x, y):\n    return x + y\nprint(add(3, y=2))','@double_result\ndef subtotal(x, y=1): return x + y\nassert subtotal(2) == 6\nassert subtotal(2, y=3) == 10','Both the decorator and the inner wrapper need a return.');
addPythonExercise('Generators','Yield the squares of the supplied values lazily.',
  'def squares(values):\n    pass','def squares(values):\n    for value in values:\n        yield value ** 2',
  'g = squares([2, 3, 4])\nprint(next(g), list(g))','g = squares([2, 3])\nassert iter(g) is g\nassert next(g) == 4\nassert list(g) == [9]','yield suspends the loop between items.');
addPythonExercise('Context managers','Build a context manager that records opening and closing, even if its body raises.',
  'from contextlib import contextmanager\n\n@contextmanager\ndef session(log):\n    pass','from contextlib import contextmanager\n\n@contextmanager\ndef session(log):\n    log.append("open")\n    try:\n        yield\n    finally:\n        log.append("close")',
  'events = []\nwith session(events):\n    events.append("work")\nprint(events)','log = []\ntry:\n    with session(log): raise ValueError("stop")\nexcept ValueError: pass\nassert log == ["open", "close"]\nwith session(log): pass\nassert log == ["open", "close", "open", "close"]','Place cleanup in a finally block around yield.');
addPythonExercise('Async with asyncio','Await independent coroutines together and return their values in input order.',
  'import asyncio\n\nasync def collect(tasks):\n    pass','import asyncio\n\nasync def collect(tasks):\n    return await asyncio.gather(*tasks)',
  'print(await collect([asyncio.sleep(0, result="A"), asyncio.sleep(0, result="B")]))','async def item(value):\n    await asyncio.sleep(0)\n    return value\nvalues = await collect([item(2), item(1)])\nassert values == [2, 1]\nempty = await collect([])\nassert empty == []','Gather accepts separate awaitables and preserves their input order.');
addPythonExercise('Concurrency: threads, processes and the GIL','Plan a worker pool for a conventional GIL-enabled CPython service. Return its executor class name for CPU work or blocking I/O. This exercise models selection without spawning OS workers.',
  'def executor_for(work):\n    pass','def executor_for(work):\n    return {"cpu": "ProcessPoolExecutor", "blocking_io": "ThreadPoolExecutor"}[work]',
  'print(executor_for("cpu"))','assert executor_for("cpu") == "ProcessPoolExecutor"\nassert executor_for("blocking_io") == "ThreadPoolExecutor"','Separate processes can parallelize pure Python CPU work. Threads can overlap blocking I/O.');
addPythonExercise('Building APIs with FastAPI','Implement the business function for a create-lead endpoint. Use a request-body fixture and return (status, body); the HTTP boundary is simulated.',
  'def create_lead(body):\n    pass','def create_lead(body):\n    name = body.get("name")\n    if not isinstance(name, str) or not name.strip():\n        return 422, {"error": "name required"}\n    return 201, {"name": name.strip()}',
  'print(create_lead({"name": " Ada "}))','assert create_lead({"name": " Kai "}) == (201, {"name": "Kai"})\nassert create_lead({})[0] == 422\nassert create_lead({"name": 5})[0] == 422','Validate the incoming field before constructing the response.');
addPythonExercise('Databases with SQLAlchemy','Insert a batch in a single transaction using SQLAlchemy and an in-memory SQLite engine.',
  'from sqlalchemy import text\n\ndef add_batch(engine, names):\n    pass','from sqlalchemy import text\n\ndef add_batch(engine, names):\n    with engine.begin() as conn:\n        for name in names:\n            conn.execute(text("INSERT INTO leads VALUES (:name)"), {"name": name})',
  'from sqlalchemy import create_engine\ne = create_engine("sqlite://")\nwith e.begin() as c: c.execute(text("CREATE TABLE leads(name TEXT UNIQUE)"))\nadd_batch(e, ["Ada"])\nwith e.connect() as c: print(c.execute(text("SELECT * FROM leads")).all())','from sqlalchemy import create_engine\nfrom sqlalchemy.exc import IntegrityError\ne = create_engine("sqlite://")\nwith e.begin() as c: c.execute(text("CREATE TABLE leads(name TEXT UNIQUE)"))\nadd_batch(e, ["Ada"])\ntry: add_batch(e, ["Bo", "Ada"])\nexcept IntegrityError: pass\nwith e.connect() as c: count = c.execute(text("SELECT COUNT(*) FROM leads")).scalar_one()\nassert count == 1','Open one engine.begin() scope around the entire batch.',['sqlalchemy']);
addPythonExercise('Packaging a project','Read a pyproject.toml fixture and return its project name and build backend.',
  'import tomllib\n\ndef metadata(source):\n    pass','import tomllib\n\ndef metadata(source):\n    doc = tomllib.loads(source)\n    return doc["project"]["name"], doc["build-system"]["build-backend"]',
  'print(metadata(\'[project]\\nname="leads"\\n[build-system]\\nbuild-backend="hatchling.build"\'))','assert metadata(\'[project]\\nname="demo"\\n[build-system]\\nbuild-backend="hatchling.build"\') == ("demo", "hatchling.build")\nassert metadata(\'[project]\\nname="other"\\n[build-system]\\nbuild-backend="setuptools.build_meta"\')[0] == "other"','Read the project and build-system tables separately.');
