"""Compare recorded frame gaps with browser tasks and the other route."""
import json
from pathlib import Path
from statistics import median

def sample(route):
    file = Path(f"data/{route}.jsonl")
    rows = [json.loads(line) for line in file.read_text().splitlines()]
    assert rows[-1]["finished"] and rows[-1]["errors"] == 0
    memory = Path(str(file)+".memory")
    rss = [round(json.loads(line)[1]/1e6) for line in memory.read_text().splitlines()] if memory.exists() else []
    spikes = [s for r in rows for s in r["spikes"]]
    tasks = [s for r in rows for s in r["tasks"]]
    timers = [s for r in rows for s in r["gaps"]]
    print(route, "seconds/km/transitions",round(rows[-1]["seconds"]),round(rows[-1]["distance"]/1000,2),rows[-1]["tiles"])
    print("median windows", [round(median(r[k] for r in rows[:-1]),2) for k in ("p50","p95","p99","cpu95")])
    print("spikes",len(spikes),"max",round(max(r["maxFrame"] for r in rows)), "task overlap",sum(any(t < s and t+l > s-d for t,l in tasks) for s,d,*_ in spikes),"timer overlap",sum(any(t-l < s and t > s-d for t,l in timers) for s,d,*_ in spikes))
    print("working set MB",rss)
    return spikes

if __name__=="__main__":
    sample("northprofile6solo")
    a,b=sample("northprofile6"),sample("eastprofile6")
    print("north stalls overlapping east",sum(any(t-l<s and t>s-d for t,l,*_ in b) for s,d,*_ in a))
