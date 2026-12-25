"""Run from the repository root. X east, Z south, metres."""
import json, math, sys, urllib.request
from pathlib import Path
import xml.etree.ElementTree as ET
sys.path.insert(0,"data/libs")
from PIL import Image

cache=Path("data")
cache.mkdir(exist_ok=True)
out=Path("public/world")
out.mkdir(parents=True,exist_ok=True)
def source(name,url):
    f=cache/name
    if not f.exists():
        with urllib.request.urlopen(url,timeout=90) as r:
            f.write_bytes(r.read())
    return f

root=ET.parse(source("map.osm","https://api.openstreetmap.org/api/0.6/map?bbox=30.077,-1.962,30.091,-1.948")).getroot()
dem=Image.open(source("terrain.png","https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/2390/2070.png")).convert("RGB")
def project(lon,lat):
    return [round((lon-30.084)*111255,2),round((-1.955-lat)*110575,2)]

def altitude(x,z):
    lat=math.radians(-1.955-z/110575)
    u=((30.084+x/111255)/360*4096+2048-2390)*256-.5
    v=(2048-math.asinh(math.tan(lat))*2048/math.pi-2070)*256-.5
    total=0
    for i in (int(u),int(u)+1):
        for j in (int(v),int(v)+1):
            r,g,b=dem.getpixel((i,j))
            total+=(r*256+g+b/256-32768)*(1-abs(i-u))*(1-abs(j-v))
    return round(total,2)

grid=[altitude(x,z) for z in range(-1500,1501,25) for x in range(-1500,1501,25)]
assert 900<min(grid)<max(grid)<2200
nodes={n.get("id"):project(float(n.get("lon")),float(n.get("lat"))) for n in root.findall("node")}
tiles={f"{i}_{j}":[] for i in range(-3,3) for j in range(-3,3)}
roads=[]
starts=[]
trees=[]
boundaries=[]
gates=[]
for n in root.findall("node"):
    if any(t.get("k")=="barrier" and t.get("v") in {"gate","lift_gate"} for t in n.findall("tag")):
        gates.append(nodes[n.get("id")])
    if n.find("tag[@v='tree']") is not None: trees.append(nodes[n.get("id")])
for w in root.findall("way"):
    t={a.get("k"):a.get("v") for a in w.findall("tag")}
    pts=[nodes[n.get("ref")] for n in w.findall("nd")]
    if t.get("barrier") in {"fence","wall","retaining_wall"}:
        for first,last in zip(pts,pts[1:]):
            if first!=last: boundaries.append([*first,*last,t["barrier"]])
    if "building" in t and len(pts)>=4 and pts[0]==pts[-1]:
        pts.pop()
        x,z=[sum(a)/len(a) for a in zip(*pts)]
        key=f"{int(x//250)}_{int(z//250)}"
        if key not in tiles: continue
        seed=int(w.get("id"))%97
        try: h=float(t["height"].rstrip(" m")) if "height" in t else 3.3*float(t.get("building:levels",1+seed%3))
        except ValueError: h=5
        record=[pts,round(max(3,min(90,h)),1),seed,t["building"]]
        if -210<x<30 and -245<z<225 and any(field in t for field in ("name","roof:shape","building:levels")):
            record.append({field:t[field] for field in ("name","roof:shape","building:levels") if field in t})
        tiles[key].append(record)
    kind=t.get("highway")
    if not kind or kind=="steps": continue
    width={"primary":10,"trunk":10,"secondary":8,"residential":6,"footway":2,"path":2,"cycleway":2}.get(kind,4)
    name=t.get("name","")
    for a,b in zip(pts,pts[1:]):
        if a==b or max(map(abs,a+b))>1400: continue
        roads.append([*a,*b,width,name])
        x,z=[(i+j)/2 for i,j in zip(a,b)]
        if name and width>=6 and math.dist(a,b)>25:
            starts.append((math.hypot(x,z),x,z,math.atan2(a[0]-b[0],a[1]-b[1]),name))
_,x,z,yaw,name=min(starts)
places=[]
if (cache/"places.json").exists():
    places=[[*project(lon,lat),json.loads(label)["primary"] if label.startswith("{") else label] for lon,lat,label in json.loads((cache/"places.json").read_text()) if label]
def save(key,obj):
    (out/(key+".json")).write_text(json.dumps(obj,separators=(",",":"),allow_nan=False))
# Preserve roads already present beyond the ride boundary as background only.
background=[]
for k in (f"{i}_{j}" for i in range(-6,6) for j in range(-6,6)):
    v=tiles.get(k,[])
    i,j=map(int,k.split("_"))
    a,b=i*250,j*250
    local=[r for r in roads if min(r[0],r[2])<a+270 and max(r[0],r[2])>a-20
           and min(r[1],r[3])<b+270 and max(r[1],r[3])>b-20]
    if k not in tiles:
        if not local: continue
        background.append(k)
    start=(60+j*10)*121+60+i*10
    relief=[round((grid[start+row*121+col]-1400)*100) for row in range(11) for col in range(11)]
    barriers=[r for r in boundaries if min(r[0],r[2])<a+260 and max(r[0],r[2])>a-10
              and min(r[1],r[3])<b+260 and max(r[1],r[3])>b-10]
    entrances=[p for p in gates if a-10<=p[0]<a+260 and b-10<=p[1]<b+260]
    payload=dict(buildings=v,roads=local,relief=relief)
    if barriers: payload["barriers"]=barriers
    if entrances: payload["gates"]=entrances
    save(k,payload)
assert len(roads)>100 and sum(map(len,tiles.values()))>500
save("map",dict(background=background,grid=[round((y-1400)*100) for k,y in enumerate(grid) if k%121%2==0 and k//121%2==0],edges=[round((y-1400)*100) for k,y in enumerate(grid) if k%121%10==0 or k//121%10==0],spawn=[x,z,yaw],trees=trees,places=places))
print(min(grid),max(grid),len(roads),sum(map(len,tiles.values())),len(trees),len(places),name,x,z)


# Visual skyline only. Keep all physics on the unmodified Terrarium grid.
dsm=Image.open(source("dem.tif","https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_S02_00_E030_00_DEM/Copernicus_DSM_COG_10_S02_00_E030_00_DEM.tif"))
assert dsm.size==(3600,3600)
rings=[]
for inner,outer in [(4500,9000),(2100,4500),(900,2100)]:
    ring=[]
    for k in range(512):
        angle=math.tau*k/512
        samples=[]
        for distance in range(inner,outer,40):
            col=round((.084+math.sin(angle)*distance/111255)*3600)
            row=round((.955+math.cos(angle)*distance/110575)*3600)
            if not (0<=col<3600 and 0<=row<3600): break
            y=round(dsm.getpixel((col,row)))
            samples.append(((y-1467)/distance,y,distance))
        _,peak,radius=max(samples)
        ring.append([peak,radius])
    rings.append(ring)
save("skyline",rings)
