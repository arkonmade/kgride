"""Compare the corridor release with the approved local geography."""
import json
import math
from pathlib import Path
import subprocess


root = Path("public/world")
baseline = "4cd87d9"
names = subprocess.check_output(
    ["git", "ls-tree", "-r", "--name-only", baseline, "public/world"],
    text=True,
).splitlines()
assert sorted(p.as_posix() for p in root.rglob("*.json")) == sorted(names)
segments = set()
enriched = 0
for name in names:
    raw = Path(name).read_bytes()
    if name not in ("public/world/-1_-1.json", "public/world/-1_0.json"):
        continue
    before = json.loads(subprocess.check_output(["git", "show", f"{baseline}:{name}"]))
    tile = json.loads(raw)
    for building in tile["buildings"]:
        if len(building) == 5:
            tags = building.pop()
            assert tags and tags.keys() <= {"name", "building:levels", "roof:shape"}
            enriched += 1
    assert tile == before, name
    for x, z, X, Z, _, street, *_ in tile["roads"]:
        if street == "KG 2 Avenue" and -208.03 <= z < Z <= 195.99:
            segments.add(((x, z), (X, Z)))

others = [n for n in names if n not in ("public/world/-1_-1.json", "public/world/-1_0.json")]
subprocess.run(["git", "diff", "--exit-code", "--quiet", baseline, "--", *others], check=True)
route = sorted(segments, key=lambda pair: pair[0][1])
assert len(route) == 14 and enriched == 13
assert all(a[1] == b[0] for a, b in zip(route, route[1:]))
length = sum(math.dist(a, b) for a, b in route)
assert 300 <= length <= 500
print(f"{length:.2f} m, {len(route)} connected segments, {enriched} tagged buildings")
