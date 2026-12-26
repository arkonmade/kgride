"""Summarize a district without merging separate ride attempts."""

from pathlib import Path
import statistics, json, sys

stage = sys.argv[1]
assert stage in ("north", "east", "west")


def load(file):
    return [
        json.loads(s) for s in Path("data/" + file + ".jsonl").read_text().splitlines()
    ]


ride = load(stage + "profile4")
film = load(stage + "video4")
sweep = load("sweep" + stage)
last = ride[-1]
assert (
    last["finished"]
    and last["seconds"] >= 900
    and last["tiles"] >= 10
    and last["minSpeed"] > 0
)
assert film[-1]["finished"] and film[-1]["tiles"] > 0
assert all(a["distance"] < b["distance"] for a, b in zip(ride, ride[1:]))
assert all(not r["errors"] and r["count"] <= 25 for r in ride + sweep + film)
assert len(set(r["center"] for r in sweep)) == len(sweep)
assert all(r["ready"] for r in sweep)
print(stage, len(sweep), "centres", round(film[-1]["distance"]), "m film")
print(
    {
        k: round(last[k], 2)
        for k in [
            "seconds",
            "distance",
            "turns",
            "tiles",
            "suspended",
            "assetBytes",
            "errors",
            "longTasks",
            "tileP95",
        ]
    }
)
for label, rows in [("ride", ride), ("sweep", sweep)]:
    print(
        label,
        "median/max",
        {
            k: [
                round(statistics.median(r[k] for r in rows), 2),
                round(max(r[k] for r in rows), 2),
            ]
            for k in (
                "p95",
                "p99",
                "maxFrame",
                "tileP95",
                "calls",
                "triangles",
                "geometries",
                "textures",
                "heap",
            )
            if k in rows[0]
        },
    )
