"""Verify district records, access and the actual route polylines."""

import json
import gzip
from pathlib import Path


def read(name):
    return json.loads(Path(name).read_bytes())


city = read("src/city.json")
all_roads = set()
ids = set()
covers = {}
blocks = {}
for f in Path("public/city").glob("*_*.json"):
    data = read(f)
    ids.update(data["ids"]["roads"])
    for way, road in zip(data["ids"]["roads"], data["roads"]):
        all_roads.add(tuple(road[:4]))
    covers.update(zip(data["ids"]["cover"], data["cover"]))
    blocks.update(zip(data["ids"]["buildings"], data["buildings"]))
assert covers[106464594][0] == "water"
assert covers[214643896][0] == "golf_course"
denied = read("public/city/access.json")
assert not set(map(int, denied)).intersection(ids)
for district in (
    r["id"] for r in city["regions"] if r["id"] in ("north", "east", "west")
):
    pts = read("tools/" + district + ".json")
    for a, b in zip(pts, pts[1:]):
        assert tuple(a + b) in all_roads or tuple(b + a) in all_roads, (a, b)
    if district == "north":
        assert pts[0][1] < -1500 < pts[-1][1]
    if district == "east":
        assert pts[0][0] < 3000 < pts[-1][0]
    print(district, len(pts) - 1, "connected route sections")
print(len(covers), "land-use/water features", len(denied), "excluded ways")

if any(r["id"] == "east" for r in city["regions"]):
    assert blocks[1231375013][4]["name"] == "Amahoro National Stadium"
    assert blocks[715821982][4]["name"] == "BK Arena"
assert "554690139" in denied
bootstrap = json.loads(gzip.decompress(Path("public/city/bootstrap.bin").read_bytes()))
assert bootstrap.pop("restricted") == [r for v in denied.values() for r in v]
assert bootstrap == read("public/city/map.json")
