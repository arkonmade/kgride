from pathlib import Path
import gzip,json,math,sys,urllib.request
sys.path.insert(0,"data/libs")
from pmtiles.reader import Reader
import mapbox_vector_tile
url="https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com/tiles/2026-12-16.0/places.pmtiles"
def read(offset,length):
    f=Path(f"data/places-{offset}-{length}")
    if not f.exists():
        req=urllib.request.Request(url,headers={"Range":f"bytes={offset}-{offset+length-1}"})
        with urllib.request.urlopen(req,timeout=45) as res:
            assert res.status==206
            f.write_bytes(res.read())
    return f.read_bytes()
reader=Reader(read)
z=min(14,reader.header()["max_zoom"])
print(z,flush=True)
n=2**z
places=[]
for x in range(int(30.077/360*n+n/2),int(30.091/360*n+n/2)+1):
    for y in range(int((.5+1.948/360)*n),int((.5+1.963/360)*n)+1):
        raw=reader.get(z,x,y)
        if not raw: continue
        for layer in mapbox_vector_tile.decode(gzip.decompress(raw),default_options={"y_coord_down":True}).values():
            for feature in layer["features"]:
                p=feature["properties"]
                if not places: print(str(p)[:500])
                u,v=feature["geometry"]["coordinates"]
                lon=(x+u/layer["extent"])/n*360-180
                lat=math.degrees(math.atan(math.sinh(math.pi*(1-2*(y+v/layer["extent"])/n))))
                if 30.077<lon<30.091 and -1.962<lat<-1.948:
                    places.append([lon,lat,p.get("name",p.get("names",""))])
print(len(places))
Path("data/places.json").write_text(json.dumps(places))
