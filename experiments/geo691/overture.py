from pathlib import Path
import gzip,math,sys,urllib.request
sys.path.insert(0,"data/libs")
from pmtiles.reader import Reader
import mapbox_vector_tile
url="https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com/tiles/2026-12-16.0/buildings.pmtiles"
def read(offset,length):
    f=Path(f"data/buildings691-{offset}-{length}")
    if not f.exists():
        req=urllib.request.Request(url,headers={"Range":f"bytes={offset}-{offset+length-1}"})
        with urllib.request.urlopen(req,timeout=40) as res:
            assert res.status==206 and res.headers.get("Content-Range","").startswith(f"bytes {offset}-{offset+length-1}/")
            f.write_bytes(res.read())
    return f.read_bytes()
reader=Reader(read)
z=reader.header()["max_zoom"]
n=2**z
for lon,lat in [(30.0619,-1.9441),(30.11546,-1.95318),(30.0939,-1.95464)]:
    x=int(lon/360*n+n/2)
    y=int((.5-math.asinh(math.tan(math.radians(lat)))/(2*math.pi))*n)
    raw=reader.get(z,x,y)
    print(lon,z,x,y,flush=True)
    if raw:
        for name,layer in mapbox_vector_tile.decode(gzip.decompress(raw)).items():
            rows=layer["features"]
            print(name,len(rows),sum("height" in f["properties"] for f in rows),sorted(set().union(*(f["properties"].keys() for f in rows))),flush=True)
