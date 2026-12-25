"""Check the pilot against the local v0.1 checkpoint without modifying files."""
import json
from pathlib import Path
import subprocess


def original(name):
    return subprocess.check_output(["git", "show", f"8c50021:public/world/{name}.json"])


def current(name):
    return Path(f"public/world/{name}.json").read_bytes()


old = json.loads(original("map"))
new = json.loads(current("map"))
assert all(old[k] == new[k] for k in ["spawn", "places", "trees"])
roads = set()
before, after = len(original("map")), len(current("map")) + len(current("skyline"))
pilot = [f"{x}_{z}" for x in range(-3, 3) for z in range(-3, 3)]
for key in pilot + new["background"]:
    i, j = map(int, key.split("_"))
    raw = current(key)
    tile = json.loads(raw)
    if key in pilot:
        baseline = original(key)
        assert json.loads(baseline) == [b[:3] for b in tile["buildings"]]
        if i <= 1 and j >= -2:
            before += len(baseline)
            after += len(raw)
    roads.update(map(tuple, tile["roads"]))
    for k, y in enumerate(tile["relief"]):
        index = 60 + 10*i + k%11 + (60 + 10*j + k//11)*121
        assert abs(1400 + y/100 - old["grid"][index]) < .0001
assert roads == set(map(tuple, old["roads"]))
print(len(roads), "unique roads preserved. Spawn world bytes", before, "->", after)
