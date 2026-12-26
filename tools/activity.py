"""Compile a motor graph only where a published street matches the OSM extract."""
import gzip
import json
from pathlib import Path
from math import floor

read = lambda p: json.loads(Path(p).read_bytes())
osm = read("data/central.json")
city = read("src/city.json")
assert osm["config"] == city
assert osm["sha256"] == "c8b6cc663fc7ed9ee0f113203fe06f864e7c3c505ce4c23d5999dec27d5b48e8"
tiles = {}
for region in city["regions"]:
    a,b,c,d = region["box"]
    for i in range(a,c):
        for j in range(b,d):
            tiles.setdefault((i,j),"world" if region["id"]=="pilot" else "city")
assert len(tiles)==400
roads = {}
for (i,j),folder in tiles.items():
    for x,z,u,v,w,name in read(f"public/{folder}/{i}_{j}.json")["roads"]:
        roads[x,z,u,v] = roads[u,v,x,z] = w

def inside(p):
    return tuple(floor(x/250) for x in p) in tiles

edges=[]
for way,pts,t in osm["ways"]:
    if t.get("highway","").removesuffix("_link") not in {"residential","primary","secondary","tertiary","trunk","unclassified","living_street"}:
        continue
    access = next((t[k] for k in ("motor_vehicle","vehicle","access") if k in t),"yes")
    if access not in ("yes","permissive","designated","public") or t.get("area")=="yes":
        continue
    circle = t.get("junction")=="roundabout"
    direction = t.get("oneway","yes" if circle else "no")
    if direction not in ("yes","1","true","-1","no","0","false"):
        continue
    flags = int(direction in ("yes","1","true","-1")) + 2*circle
    if t.get("foot") not in ("no","private") and t.get("sidewalk") not in ("no","none") and not t["highway"].startswith("trunk"):
        flags |= 4
    if t.get("sidewalk")=="both":
        flags |= 8
    for a,b in zip(pts,pts[1:]):
        w=roads.get((*a,*b),0)
        if w<4 or a==b or not inside(a) or not inside(b):
            continue
        if direction=="-1":
            a,b=b,a
        edges.append([*a,*b,w,flags,way])
nodes=[[x,z,t["highway"],i] for i,(x,z),t in osm["nodes"] if inside((x,z)) and t.get("highway") in ("traffic_signals","bus_stop","crossing","mini_roundabout")]
assert any(e[6]==392346899 for e in edges) and not any(e[6]==554690139 for e in edges)
raw=json.dumps(dict(edges=edges,nodes=nodes),separators=(",",":")).encode()
payload=gzip.compress(raw,mtime=0)
Path("public/activity.bin").write_bytes(payload)
print(len(edges),len(nodes),len(payload))
