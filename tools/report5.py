"""Summarize Phase 5 local evidence without combining independent rides."""
import json, sys
import statistics
from pathlib import Path


def ride(route):
    rows = [json.loads(line) for line in Path(f"data/{route}profile{sys.argv[1] if len(sys.argv)>1 else 5}.jsonl").read_text().splitlines()]
    last = rows[-1]
    assert last["finished"] and last["seconds"] >= 1800
    assert last["tiles"] >= 10 and last["minSpeed"] > 0
    assert all(row["errors"] == 0 and row["count"] <= 25 for row in rows)
    assert all(row["activity"]["cars"] <= 12 and row["activity"]["people"] <= 17 for row in rows)
    assert last["activity"]["moves"] and last["activity"]["walks"]
    windows = rows[:60]
    assert len(windows) == 60
    med = statistics.median
    print(route, {key:round(last[key],2) for key in ("seconds","distance","tiles","suspended","stalls","over50","longTasks","tileP95","errors","frames")})
    print("medians", {key:round(med(row[key] for row in windows),2) for key in ("p50","p95","p99","cpu95")})
    print("tile medians", [round(med(r["tileWindow"][i] for r in windows if r["tileWindow"][0]),2) for i in (1,2,3)])
    print("peaks", {key:round(max(row[key] for row in rows),2) for key in ("calls","triangles","geometries","textures","heap","cpu95","maxFrame","tileP95")})
    print("activity peaks", {key:max(row["activity"][key] for row in rows) for key in ("cars","people","parked","stops","crossings")})
    print("heap lows by 10 min", [min(r["heap"] for r in windows[i:i+20]) for i in (0,20,40)])


if __name__ == "__main__":
    for name in ("north","east"):
        ride(name)
