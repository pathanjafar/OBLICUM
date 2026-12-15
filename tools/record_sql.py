"""Runs each SQL scene in a new SQLite database and saves the tables it names."""
import json
import sqlite3
import sys


def run(job):
    db = sqlite3.connect(":memory:", isolation_level=None)
    db.executescript(job["setup"])
    frames = []
    for line, sql, say, shows in job["steps"]:
        if sql.startswith("!"):
            try:
                db.execute(sql[1:])
            except sqlite3.IntegrityError:
                pass
            else:
                raise AssertionError("expected to fail: " + sql)
        elif sql:
            db.execute(sql)
        tables = []
        for show in shows:
            name, query = show if isinstance(show, list) else (show, f"SELECT * FROM {show}")
            rows = db.execute(query)
            tables.append([name, [c[0] for c in rows.description], [list(r) for r in rows]])
        frames.append({"n": line, "say": say, "t": tables})
    query, expected = job["check"]
    found = str(db.execute(query).fetchone()[0])
    if found != expected:
        raise AssertionError(f"check returned {found}, not {expected}")
    return frames


results = []
for job in json.load(sys.stdin):
    try:
        results.append(run(job))
    except (AssertionError, sqlite3.Error) as error:
        results.append({"error": str(error)})
print(json.dumps(results))
