"""Summarize unchanged profile46 routes. Run from the repository root."""
from pathlib import Path
import json
import math


def quantile(values, q):
    return sorted(values)[math.ceil(len(values)*q)-1]


def triple(values):
    return "/".join(f"{quantile(values,q):.1f}" for q in (.5, .95, .99))


def table(header, rows):
    print("| " + " | ".join(header) + " |")
    print("|" + "---|"*len(header))
    for row in rows:
        print("| " + " | ".join(map(str,row)) + " |")
    print()


def report():
    times, stages, resources = [], [], []
    for tag in ("Before", "A", "B", "C"):
        d = json.loads(Path(f"data/east48{tag}-46.json").read_text())
        m, cold = d["m"], d["cold"]
        assert len(m["tile"]) == 136 and len(cold["tile"]) == 118
        assert d["stats"]["errors"] == 0
        for name, samples in (("cold", cold), ("warm", m)):
            frames = samples["frame"]
            times.append([tag,name,triple(samples["tile"]),triple(frames),
                          sum(t>50 for t in frames),sum(t>100 for t in frames)])
        start = d["milestones"]
        stages.append([tag,round(start["controls"]),round(start["visible"]),
                       d["summary"]["cold"],d["summary"]["spawnP95"],
                       round(max(cold["queue"])),round(max(cold["dispatchToMain"])),
                       round(max(cold["shader"],default=0),1)])
        metrics = d["stats"]
        resources.append([tag, d["network"], round(d["heap"]["usedSize"]/1e6,1),
                          round(max(cold["retained"]+m["retained"])/1e6,1),
                          round(quantile(m["meshBytes"],.95)/1e6,2),
                          metrics["geometries"], metrics["textures"], metrics["calls"], metrics["triangles"]])
    table(["Run","Segment","Tile ms","Frame ms",">50",">100"],times)
    table(["Run","Controls","Visible proxy","Ready","Spawn p95","Max queue","Max delivery","Max shader call"],stages)
    table(["Run","CDP bytes","Heap MB","Mesh cache MB","Mesh p95 MB","Geometries","Textures","Calls","Triangles"],resources)


if __name__ == "__main__":
    report()
