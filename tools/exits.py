"""Find candidate continuity checks for future imports using only compiled roads."""

from collections import defaultdict
from pathlib import Path
import json

cfg = json.loads(Path("src/city.json").read_bytes())
roads = set()
cells = set()
for region in cfg["regions"]:
    a, b, c, d = region["box"]
    for i in range(a, c):
        for j in range(b, d):
            if (i, j) in cells:
                continue
            cells.add((i, j))
            directory = "world" if region["id"] == "pilot" else "city"
            tile = json.loads(Path(f"public/{directory}/{i}_{j}.json").read_bytes())
            roads.update(tuple(r) for r in tile["roads"] if r[4] >= 4)

# Undirected endpoint connectivity only. Ignore exterior shortcuts.
graph = defaultdict(set)


def owns(p):
    return (int(p[0] // 250), int(p[1] // 250)) in cells


for r in roads:
    p, q = r[:2], r[2:4]
    if owns(p) and owns(q):
        graph[p].add(q)
        graph[q].add(p)
seed = min(
    (r[:2] for r in roads if r[5] == "KG 2 Avenue"),
    key=lambda p: (abs(p[0] + 129.55) + abs(p[1] - 22.365), p),
)
stack = [seed]
seen = set()
while stack:
    p = stack.pop()
    if p in seen:
        continue
    seen.add(p)
    stack.extend(graph[p] - seen)
a, b, c, d = cfg["regions"][-1]["box"]
result = {}
for direction, axis, limit in [
    ("north", 1, b),
    ("east", 0, c),
    ("west", 0, a),
    ("south", 1, d),
]:
    candidates = []
    for r in sorted(roads):
        if r[4] < 6 or not r[5]:
            continue
        p, q = r[:2], r[2:4]
        if p not in seen and q not in seen:
            continue
        delta = q[axis] - p[axis]
        if not delta:
            continue
        t = (limit * 250 - p[axis]) / delta
        if 0 <= t <= 1:
            candidates.append(
                dict(
                    name=r[5],
                    point=[round(x + t * (y - x), 2) for x, y in zip(p, q)],
                    segment=r[:4],
                )
            )
    assert candidates, direction
    result[direction] = candidates
    print(direction, len(candidates), sorted({r["name"] for r in candidates}))
Path("tools/exits.json").write_text(json.dumps(result, indent=2) + "\n")
