"""Build only changed tiles. Never overwrite the pilot."""

import json, sys, math, hashlib
from pathlib import Path
from extract import config, project
from PIL import Image

read = lambda p: json.loads(Path(p).read_bytes())
src = read("data/central.json")
assert src["config"] == config
out = Path("public/city")
out.mkdir(exist_ok=True)
changed = 0


def save(p, obj):
    global changed
    raw = json.dumps(obj, separators=(",", ":"), allow_nan=False).encode()
    if not p.exists() or p.read_bytes() != raw:
        p.write_bytes(raw)
        changed += 1


pilot = read("public/world/map.json")
dem = Image.open("data/terrain.png")


north_dem = Image.open("data/terrain-2069.png")


def altitude(x, z):
    lat = math.radians(config["origin"][1] - z / config["scale"][1])
    u = (
        (config["origin"][0] + x / config["scale"][0]) / 360 * 4096 + 2048 - 2390
    ) * 256 - 0.5
    v = (2048 - math.asinh(math.tan(lat)) * 2048 / math.pi - 2070) * 256 - 0.5
    assert 0 <= u < 255 and -256 <= v < 255
    total = 0
    for i in (int(u), int(u) + 1):
        for j in (math.floor(v), math.floor(v) + 1):
            r, g, b = (dem if j >= 0 else north_dem).getpixel((i, j % 256))
            total += (
                (r * 256 + g + b / 256 - 32768) * (1 - abs(i - u)) * (1 - abs(j - v))
            )
    return round((round(total, 2) - 1400) * 100)


A, B, C, D = config["terrain"]
grid = {
    (i, j): altitude(i * 25, j * 25)
    for j in range(B * 10, D * 10 + 1)
    for i in range(A * 10, C * 10 + 1)
}


def tiles(box):
    a, b, c, d = box
    return {(i, j) for i in range(a, c) for j in range(b, d)}


base = tiles(config["regions"][0]["box"])
alltiles = set.union(*(tiles(r["box"]) for r in config["regions"]))
assert alltiles <= tiles(config["terrain"])
seen = set(base)
while True:
    added = {
        (i + u, j + v) for i, j in seen for u, v in [(0, 1), (0, -1), (1, 0), (-1, 0)]
    } & alltiles - seen
    if not added:
        break
    seen.update(added)
assert seen == alltiles


def key(x, z):
    return int(x // 250), int(z // 250)


def relief(i, j):
    return [grid[i * 10 + x, j * 10 + z] for z in range(11) for x in range(11)]


for i, j in base:
    assert relief(i, j) == read(f"public/world/{i}_{j}.json")["relief"]
payload = {
    k: dict(
        roads=[],
        buildings=[],
        barriers=[],
        gates=[],
        cover=[],
        ids=dict(roads=[], buildings=[], barriers=[], gates=[], cover=[]),
    )
    for k in sorted(alltiles - base)
}


def add(k, field, item, id):
    if k in payload:
        payload[k][field].append(item)
        payload[k]["ids"][field].append(id)


def distribute(pts, field, item, id):
    xs, zs = zip(*pts)
    a, b = key(min(xs) - 20, min(zs) - 20)
    c, d = key(max(xs) + 20, max(zs) + 20)
    for i in range(max(A, a), min(C, c + 1)):
        for j in range(max(B, b), min(D, d + 1)):
            add((i, j), field, item, id)


trees = pilot["trees"].copy()
places = pilot["places"].copy()
treeIds = []
placeIds = []
for id, p, t in src["nodes"]:
    if key(*p) not in payload:
        continue
    if t.get("natural") == "tree" and p not in trees:
        trees.append(p)
        treeIds.append(id)
    if t.get("barrier") in ("gate", "lift_gate"):
        add(key(*p), "gates", p, id)
restrictions = {}
for id, pts, t in src["ways"]:
    closed = len(pts) > 3 and pts[0] == pts[-1]
    if closed and ("building" in t or id == 1231375013):
        ring = pts[:-1]
        x, z = [sum(a) / len(a) for a in zip(*ring)]
        try:
            h = (
                float(t["height"].rstrip(" m"))
                if "height" in t
                else 3.3 * float(t.get("building:levels", 1 + id % 3))
            )
        except ValueError:
            h = 5
        tags = {k: t[k] for k in ["name", "roof:shape", "building:levels"] if k in t}
        if z < -1500 or x >= 2000:
            tags["district"] = (
                "arena" if x >= 3000 else "garden" if x >= 900 else "civic"
            )
        if id in (454634582, 472371264, 715821982, 1231375013):
            tags["osm"] = str(id)
        add(
            key(x, z),
            "buildings",
            [
                ring,
                round(max(3, min(90, h)), 1),
                id % 97,
                t.get("building", "stadium"),
                tags,
            ],
            id,
        )
    kind = t.get("highway")
    if kind and kind not in ("steps", "construction", "proposed"):
        access = t.get("bicycle", t.get("vehicle", t.get("access", "")))
        if access in ("no", "private", "use_sidepath", "dismount") or kind in (
            "motorway",
            "motorway_link",
        ):
            # Preserve closed corridors separately, excluding the public junction mouth.
            for a, b in zip(pts, pts[1:]):
                if a == b:
                    continue
                if not any(key(*p) in alltiles for p in (a, b)):
                    continue
                restrictions.setdefault(id, []).append([*a, *b])
            continue
        w = {
            "primary": 10,
            "trunk": 10,
            "secondary": 8,
            "tertiary": 7,
            "residential": 6,
            "footway": 2,
            "path": 2,
            "cycleway": 2,
        }.get(kind, 4)
        for a, b in zip(pts, pts[1:]):
            if a != b:
                distribute([a, b], "roads", [*a, *b, w, t.get("name", "")], id)
    if t.get("barrier") in ("fence", "wall", "retaining_wall"):
        for a, b in zip(pts, pts[1:]):
            if a != b:
                distribute([a, b], "barriers", [*a, *b, t["barrier"]], id)
    cover = t.get("golf") or t.get("landuse") or t.get("natural") or t.get("leisure")
    if (cover and closed) or "waterway" in t:
        distribute(pts, "cover", ["stream" if "waterway" in t else cover, pts], id)
licenses = set()
for lon, lat, id, sources, label in read("data/central-places.json"):
    p = project(lon, lat)
    if key(*p) not in payload or not label:
        continue
    name = json.loads(label)["primary"] if label.startswith("{") else label
    if [*p, name] in places:
        continue
    places.append([*p, name])
    placeIds.append([id, [[s.get("provider"), s.get("record_id")] for s in sources]])
    licenses.update((str(s.get("provider")), str(s.get("license"))) for s in sources)
for (i, j), tile in payload.items():
    tile["relief"] = relief(i, j)
    save(out / f"{i}_{j}.json", tile)
save(out / "access.json", restrictions)
save(
    out / "map.json",
    dict(
        background=[],
        grid=[v for (x, z), v in grid.items() if not x % 2 and not z % 2],
        edges=[v for (x, z), v in grid.items() if not x % 10 or not z % 10],
        spawn=pilot["spawn"],
        trees=trees,
        places=places,
    ),
)
save(
    out / "sources.json",
    dict(
        treeIds=treeIds,
        placeIds=placeIds,
        licenses=sorted(licenses),
        osm=src["sha256"],
        date=src["timestamp"],
        overture="2026-12-16.0",
        northTerrain=hashlib.sha256(
            Path("data/terrain-2069.png").read_bytes()
        ).hexdigest(),
        terrain=hashlib.sha256(Path("data/terrain.png").read_bytes()).hexdigest(),
    ),
)
report = dict(
    tiles=len(alltiles),
    restrictedWays=len(restrictions),
    km2=len(alltiles) / 16,
    additionalTiles=len(payload),
    newTrees=len(treeIds),
    newPlaces=len(placeIds),
    newBuildings=sum(len(t["buildings"]) for t in payload.values()),
    newSegments=len({tuple(r) for t in payload.values() for r in t["roads"]}),
    coverWays=len({id for t in payload.values() for id in t["ids"]["cover"]}),
    elevation=[1400 + f(grid.values()) / 100 for f in (min, max)],
)
save(out / "quality.json", report)
if not Path("src/city.json").exists() or read("src/city.json") != config:
    save(Path("src/city.json"), config)
print(report, changed, "files updated", sorted(licenses))

# A single lossless bootstrap saves a second round trip and repeated JSON key bytes.
import gzip

bundle = read(out / "map.json")
bundle["restricted"] = [r for segments in restrictions.values() for r in segments]
raw = json.dumps(bundle, separators=(",", ":"), allow_nan=False).encode()
packed = gzip.compress(raw, compresslevel=6, mtime=0)
assert gzip.decompress(packed) == raw
target = out / "bootstrap.bin"
if not target.exists() or target.read_bytes() != packed:
    target.write_bytes(packed)
print("Bootstrap", len(raw), "to", len(packed))
