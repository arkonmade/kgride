"""Summarize completed browser captures. Do not combine partial sessions."""

import json
from pathlib import Path
import statistics


def load(name):
    return [
        json.loads(line)
        for line in Path("data/" + name + "4.jsonl").read_text().splitlines()
    ]


def summarize(rows):
    summary = {}
    for field in (
        "calls",
        "triangles",
        "geometries",
        "textures",
        "heap",
        "tileP95",
        "maxFrame",
        "p95",
        "elapsed",
    ):
        if field not in rows[0]:
            continue
        values = sorted(r[field] for r in rows)
        summary[field] = [
            round(v, 2)
            for v in [
                min(values),
                statistics.median(values),
                values[int(0.95 * len(values))],
                max(values),
            ]
        ]
    return summary


def ride(name):
    rows = load(name)
    last = rows[-1]
    assert last["finished"] and last["seconds"] >= 1800 and last["minSpeed"] > 0
    assert all(not r["errors"] and r["count"] <= 25 for r in rows)
    assert all(a["distance"] < b["distance"] for a, b in zip(rows, rows[1:]))
    assert any(r["x"] < 730 for r in rows) and any(r["x"] > 750 for r in rows)
    assert last["turns"] >= 20
    result = {
        k: round(last[k], 3)
        for k in (
            "distance",
            "turns",
            "seconds",
            "frames",
            "tiles",
            "minSpeed",
            "requests",
            "hits",
            "errors",
            "assetCount",
            "assetBytes",
            "taskSeconds",
            "scriptSeconds",
            "maxError",
        )
        if k in last
    }
    result["Hz"] = round(last["frames"] / last["seconds"], 2)
    result["heapMedianFirstLast10"] = [
        round(statistics.median(r["heap"] for r in segment))
        for segment in [rows[:10], rows[-10:]]
    ]
    if "taskSeconds" in last:
        result["taskMsPerFrame"] = round(
            1000
            * (last["taskSeconds"] - rows[0]["taskSeconds"])
            / (last["frames"] - rows[0]["frames"]),
            2,
        )
    result["samples"] = summarize(rows)
    return result


sweep = load("sweep")
assert (
    len(set(r["center"] for r in sweep))
    == len(sweep)
    == json.loads(Path("public/city/quality.json").read_text())["tiles"]
)
assert all(r["ready"] and r["count"] <= 25 and not r["errors"] for r in sweep)
report = {
    "columns": ["min", "median", "p95", "max"],
    "sweep": summarize(sweep),
    "first": ride("city"),
    "final": ride("profile"),
}
print(json.dumps(report))
Path("data/results4.json").write_text(json.dumps(report, indent=2))
