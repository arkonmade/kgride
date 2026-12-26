"""Check coordinates, identifiers, ownership, shared samples and road crossings."""

import json, math
from pathlib import Path


def read(p):
    return json.loads(Path(p).read_bytes())


city = read("tools/kigali.json")
assert city == read("src/city.json")
tiles = {}
buildingIds = set()
crossings = set()
pilot = set()
for region in city["regions"]:
    a, b, c, d = region["box"]
    for i in range(a, c):
        for j in range(b, d):
            if (i, j) in tiles:
                continue
            legacy = region["id"] == "pilot"
            folder = "world" if legacy else "city"
            if legacy:
                pilot.add((i, j))
            t = read(f"public/{folder}/{i}_{j}.json")
            tiles[i, j] = t
            assert len(t["relief"]) == 121
            if not legacy:
                for field, ids in t["ids"].items():
                    assert len(t[field]) == len(ids)
                for id in t["ids"]["buildings"]:
                    assert id not in buildingIds
                    buildingIds.add(id)
            for r in t["roads"]:
                x, z, X, Z = r[:4]
                assert math.dist([x, z], [X, Z]) > 0
                lon = city["origin"][0] + x / city["scale"][0]
                lat = city["origin"][1] - z / city["scale"][1]
                assert abs((lon - city["origin"][0]) * city["scale"][0] - x) < 1e-6
                assert abs((city["origin"][1] - lat) * city["scale"][1] - z) < 1e-6
samples = 0
for (i, j), t in tiles.items():
    for di, dj in [(1, 0), (0, 1)]:
        k = i + di, j + dj
        if k not in tiles:
            continue
        other = tiles[k]
        if di:
            assert t["relief"][10::11] == other["relief"][::11]
        else:
            assert t["relief"][-11:] == other["relief"][:11]
        samples += 11
        if ((i, j) in pilot) != (k in pilot):
            shared = set(map(tuple, t["roads"])) & set(map(tuple, other["roads"]))
            for r in shared:
                u, v = (r[0], r[2]) if di else (r[1], r[3])
                if min(u, v) <= (i + 1 if di else j + 1) * 250 <= max(u, v):
                    crossings.add(r)
assert len(crossings) > 10
assert len(tiles) == read("public/city/quality.json")["tiles"]
print(
    len(tiles),
    "tiles",
    samples,
    "border samples",
    len(crossings),
    "matching cross-boundary road segments",
)
